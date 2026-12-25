#pragma once

#include <cstddef>
#include <cstdint>
#include <cstdlib>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

namespace abd::axionik::extended::detail {

struct JsonVal {
    enum class Kind : uint8_t { Null, Bool, Number, String, Array, Object };
    Kind kind{Kind::Null};
    bool boolVal{false};
    double numVal{0.0};
    std::string strVal{};
    std::vector<JsonVal> arrVal{};
    std::vector<std::pair<std::string, JsonVal>> objVal{};

    [[nodiscard]] bool isObject() const noexcept { return kind == Kind::Object; }
    [[nodiscard]] bool isArray() const noexcept { return kind == Kind::Array; }
    [[nodiscard]] bool isString() const noexcept { return kind == Kind::String; }
    [[nodiscard]] bool isNumber() const noexcept { return kind == Kind::Number; }
    [[nodiscard]] bool isBool() const noexcept { return kind == Kind::Bool; }

    [[nodiscard]] const JsonVal* find(std::string_view key) const noexcept {
        if (kind != Kind::Object) return nullptr;
        for (const auto& kv : objVal) {
            if (kv.first == key) return &kv.second;
        }
        return nullptr;
    }

    [[nodiscard]] std::string getString(std::string_view key, std::string_view def = "") const {
        const auto* v = find(key);
        return (v && v->isString()) ? v->strVal : std::string(def);
    }

    [[nodiscard]] double getNumber(std::string_view key, double def = 0.0) const noexcept {
        const auto* v = find(key);
        return (v && v->isNumber()) ? v->numVal : def;
    }

    [[nodiscard]] bool getBool(std::string_view key, bool def = false) const noexcept {
        const auto* v = find(key);
        return (v && v->isBool()) ? v->boolVal : def;
    }
};

class JsonParser {
public:
    explicit JsonParser(std::string_view src) : src_(src) {}

    bool parseRoot(JsonVal& out) {
        skipWs();
        if (!parseValue(out)) return false;
        skipWs();
        return pos_ == src_.size();
    }

private:
    std::string_view src_;
    size_t pos_{0};

    void skipWs() noexcept {
        while (pos_ < src_.size()) {
            char c = src_[pos_];
            if (c == ' ' || c == '\t' || c == '\r' || c == '\n') ++pos_;
            else break;
        }
    }

    bool parseValue(JsonVal& out) {
        skipWs();
        if (pos_ >= src_.size()) return false;
        char c = src_[pos_];
        if (c == '{') return parseObject(out);
        if (c == '[') return parseArray(out);
        if (c == '"') {
            out.kind = JsonVal::Kind::String;
            return parseString(out.strVal);
        }
        if (c == 't' || c == 'f') return parseBool(out);
        if (c == 'n') return parseNull(out);
        if (c == '-' || (c >= '0' && c <= '9')) return parseNumber(out);
        return false;
    }

    bool parseObject(JsonVal& out) {
        out.kind = JsonVal::Kind::Object;
        out.objVal.clear();
        ++pos_;
        skipWs();
        if (pos_ < src_.size() && src_[pos_] == '}') {
            ++pos_;
            return true;
        }
        while (pos_ < src_.size()) {
            skipWs();
            if (pos_ >= src_.size() || src_[pos_] != '"') return false;
            std::string key;
            if (!parseString(key)) return false;
            skipWs();
            if (pos_ >= src_.size() || src_[pos_] != ':') return false;
            ++pos_;
            JsonVal val;
            if (!parseValue(val)) return false;
            out.objVal.emplace_back(std::move(key), std::move(val));
            skipWs();
            if (pos_ < src_.size() && src_[pos_] == ',') {
                ++pos_;
                continue;
            }
            if (pos_ < src_.size() && src_[pos_] == '}') {
                ++pos_;
                return true;
            }
            return false;
        }
        return false;
    }

    bool parseArray(JsonVal& out) {
        out.kind = JsonVal::Kind::Array;
        out.arrVal.clear();
        ++pos_;
        skipWs();
        if (pos_ < src_.size() && src_[pos_] == ']') {
            ++pos_;
            return true;
        }
        while (pos_ < src_.size()) {
            JsonVal elem;
            if (!parseValue(elem)) return false;
            out.arrVal.push_back(std::move(elem));
            skipWs();
            if (pos_ < src_.size() && src_[pos_] == ',') {
                ++pos_;
                continue;
            }
            if (pos_ < src_.size() && src_[pos_] == ']') {
                ++pos_;
                return true;
            }
            return false;
        }
        return false;
    }

    bool parseString(std::string& out) {
        out.clear();
        if (pos_ >= src_.size() || src_[pos_] != '"') return false;
        ++pos_;
        while (pos_ < src_.size()) {
            char c = src_[pos_++];
            if (c == '"') return true;
            if (c == '\\') {
                if (pos_ >= src_.size()) return false;
                char esc = src_[pos_++];
                switch (esc) {
                    case '"': out.push_back('"'); break;
                    case '\\': out.push_back('\\'); break;
                    case '/': out.push_back('/'); break;
                    case 'b': out.push_back('\b'); break;
                    case 'f': out.push_back('\f'); break;
                    case 'n': out.push_back('\n'); break;
                    case 'r': out.push_back('\r'); break;
                    case 't': out.push_back('\t'); break;
                    case 'u': {
                        if (pos_ + 4 > src_.size()) return false;
                        pos_ += 4;
                        out.push_back('?');
                        break;
                    }
                    default: return false;
                }
            } else {
                out.push_back(c);
            }
        }
        return false;
    }

    bool parseBool(JsonVal& out) {
        if (src_.substr(pos_, 4) == "true") {
            out.kind = JsonVal::Kind::Bool;
            out.boolVal = true;
            pos_ += 4;
            return true;
        }
        if (src_.substr(pos_, 5) == "false") {
            out.kind = JsonVal::Kind::Bool;
            out.boolVal = false;
            pos_ += 5;
            return true;
        }
        return false;
    }

    bool parseNull(JsonVal& out) {
        if (src_.substr(pos_, 4) == "null") {
            out.kind = JsonVal::Kind::Null;
            pos_ += 4;
            return true;
        }
        return false;
    }

    bool parseNumber(JsonVal& out) {
        size_t start = pos_;
        if (src_[pos_] == '-') ++pos_;
        if (pos_ >= src_.size()) return false;
        if (src_[pos_] == '0') {
            ++pos_;
        } else if (src_[pos_] >= '1' && src_[pos_] <= '9') {
            while (pos_ < src_.size() && src_[pos_] >= '0' && src_[pos_] <= '9') ++pos_;
        } else {
            return false;
        }
        if (pos_ < src_.size() && src_[pos_] == '.') {
            ++pos_;
            if (pos_ >= src_.size() || src_[pos_] < '0' || src_[pos_] > '9') return false;
            while (pos_ < src_.size() && src_[pos_] >= '0' && src_[pos_] <= '9') ++pos_;
        }
        if (pos_ < src_.size() && (src_[pos_] == 'e' || src_[pos_] == 'E')) {
            ++pos_;
            if (pos_ < src_.size() && (src_[pos_] == '+' || src_[pos_] == '-')) ++pos_;
            if (pos_ >= src_.size() || src_[pos_] < '0' || src_[pos_] > '9') return false;
            while (pos_ < src_.size() && src_[pos_] >= '0' && src_[pos_] <= '9') ++pos_;
        }
        std::string token(src_.substr(start, pos_ - start));
        char* endPtr = nullptr;
        double val = std::strtod(token.c_str(), &endPtr);
        if (!endPtr || endPtr == token.c_str()) return false;
        out.kind = JsonVal::Kind::Number;
        out.numVal = val;
        return true;
    }
};

} // namespace abd::axionik::extended::detail
