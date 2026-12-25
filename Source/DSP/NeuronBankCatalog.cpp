// ============================================================================
// ABDAxionikVS — NeuronBankCatalog.cpp
// Escaneo de catálogo JSON (Models/, Sounds/ y AxionikDB) para WebUI
// ============================================================================

#include "NeuronBankAdapter.h"

#include <algorithm>
#include <cstdio>
#include <fstream>
#include <iterator>
#include <vector>

namespace abd::axionik {

std::string NeuronBankAdapter::escapeJson(const std::string& in) {
    std::string out;
    out.reserve(in.size() + 4);
    for (char c : in) {
        if (c == '"') out += "\\\"";
        else if (c == '\\') out += "\\\\";
        else if (c == '\r' || c == '\n' || c == '\t') out += ' ';
        else out += c;
    }
    return out;
}

std::string NeuronBankAdapter::scanCatalogJson() {
    if (cachedNeuronDbPath_.empty()) {
        discoverNeuronDbPath();
    }
    if (cachedNeuronDbPath_.empty()) {
        return R"({"type":"BANK_CATALOG_SYNC","folderName":"No NeuronDB Found","models":[],"presets":[]})";
    }

    std::ostringstream ss;
    ss << R"({"type":"BANK_CATALOG_SYNC","folderName":")";
    for (char c : cachedNeuronDbPath_.string()) {
        if (c == '\\') ss << "\\\\";
        else if (c == '"') ss << "\\\"";
        else ss << c;
    }
    ss << R"(","models":[)";

    std::unordered_map<int, std::string> modelNamesCache;
    auto mnFile = cachedNeuronDbPath_ / "ModelNames";
    if (std::filesystem::exists(mnFile)) {
        std::ifstream in(mnFile);
        std::string line;
        while (std::getline(in, line)) {
            if (line.empty()) continue;
            std::istringstream iss(line);
            int slot = -1;
            std::string name;
            if (iss >> slot) {
                std::getline(iss, name);
                while (!name.empty() && (name.front() == '\t' || name.front() == ' ')) name.erase(name.begin());
                while (!name.empty() && (name.back() == '\r' || name.back() == ' ')) name.pop_back();
                if (!name.empty()) {
                    modelNamesCache[slot] = name;
                }
            }
        }
    }

    auto modelsDir = cachedNeuronDbPath_ / "Models";
    bool firstM = true;
    if (std::filesystem::exists(modelsDir) && std::filesystem::is_directory(modelsDir)) {
        std::vector<std::pair<int, std::filesystem::path>> foundModels;
        for (const auto& entry : std::filesystem::directory_iterator(modelsDir)) {
            if (!entry.is_directory()) continue;
            auto filename = entry.path().filename().string();
            if (filename.size() >= 7 && filename.ends_with(".model")) {
                try {
                    int slot = std::stoi(filename.substr(0, filename.size() - 6));
                    foundModels.push_back({slot, entry.path()});
                } catch (...) {}
            }
        }
        std::sort(foundModels.begin(), foundModels.end(), [](const auto& a, const auto& b) {
            return a.first < b.first;
        });

        for (const auto& item : foundModels) {
            int slot = item.first;
            const auto& path = item.second;
            std::string name;
            auto mnameFile = path / "mname";
            if (std::filesystem::exists(mnameFile)) {
                std::ifstream in(mnameFile);
                std::getline(in, name);
                while (!name.empty() && (name.back() == '\r' || name.back() == ' ')) name.pop_back();
            }
            if (name.empty()) {
                auto it = modelNamesCache.find(slot);
                if (it != modelNamesCache.end()) {
                    name = it->second;
                } else {
                    char buf[32];
                    std::snprintf(buf, sizeof(buf), "Model #%03d", slot);
                    name = buf;
                }
            }

            int pSet = slot % 10;
            int complexity = 5;

            if (!firstM) ss << ",";
            firstM = false;
            ss << R"({"slot":)" << slot
               << R"(,"name":")" << escapeJson(name)
               << R"(","folderName":")" << path.filename().string()
               << R"(","zoneCount":1,"parameterSet":)" << pSet
               << R"(,"complexity":)" << complexity
               << R"(,"sourceCount":1})";
        }
    }
    ss << R"(],"presets":[)";

    auto soundsDir = cachedNeuronDbPath_ / "Sounds";
    bool firstP = true;
    if (std::filesystem::exists(soundsDir) && std::filesystem::is_directory(soundsDir)) {
        std::vector<std::pair<int, std::filesystem::path>> foundSounds;
        for (const auto& entry : std::filesystem::directory_iterator(soundsDir)) {
            if (!entry.is_directory()) continue;
            auto filename = entry.path().filename().string();
            if (filename.size() >= 7 && filename.ends_with(".sound")) {
                try {
                    int slot = std::stoi(filename.substr(0, filename.size() - 6));
                    foundSounds.push_back({slot, entry.path()});
                } catch (...) {}
            }
        }
        std::sort(foundSounds.begin(), foundSounds.end(), [](const auto& a, const auto& b) {
            return a.first < b.first;
        });

        for (const auto& item : foundSounds) {
            int slot = item.first;
            const auto& path = item.second;
            SoundPreset sp;
            std::string presetName;
            int r1 = 511, r2 = 511;
            if (NeuronSound::loadSoundFolder(path, sp)) {
                presetName = sp.name;
                r1 = sp.r1ModelIndex;
                r2 = sp.r2ModelIndex;
            } else {
                char buf[32];
                std::snprintf(buf, sizeof(buf), "Sound #%03d", slot);
                presetName = buf;
            }

            if (!firstP) ss << ",";
            firstP = false;
            ss << R"({"slot":)" << slot
               << R"(,"name":")" << escapeJson(presetName)
               << R"(","category":"General","modelIndex":)" << r1
               << R"(,"r2Model":)" << r2
               << R"(,"parameterCount":445})";
        }
    }
    ss << R"(],"axionikFolderName":")" << escapeJson(cachedAxionikDbPath_.empty() ? "AxionikDB" : cachedAxionikDbPath_.string())
       << R"(","axionikModels":[)";
    appendAxionikModelsJson(ss);
    ss << R"(]})";
    return ss.str();
}

std::string NeuronBankAdapter::extractSimpleJsonField(const std::string& json, const std::string& key) {
    std::string needle = "\"" + key + "\"";
    auto pos = json.find(needle);
    if (pos == std::string::npos) return {};
    auto colon = json.find(':', pos + needle.size());
    if (colon == std::string::npos) return {};
    auto q1 = json.find('"', colon + 1);
    if (q1 == std::string::npos) return {};
    auto q2 = json.find('"', q1 + 1);
    if (q2 == std::string::npos) return {};
    return json.substr(q1 + 1, q2 - q1 - 1);
}

int NeuronBankAdapter::extractSimpleJsonIntField(const std::string& json, const std::string& key, int fallback) {
    std::string needle = "\"" + key + "\"";
    auto pos = json.find(needle);
    if (pos == std::string::npos) return fallback;
    auto colon = json.find(':', pos + needle.size());
    if (colon == std::string::npos) return fallback;
    auto valueStart = json.find_first_not_of(" \t\r\n", colon + 1);
    if (valueStart == std::string::npos) return fallback;
    try {
        size_t parsed = 0;
        const int value = std::stoi(json.substr(valueStart), &parsed);
        return parsed > 0 ? value : fallback;
    } catch (...) {
        return fallback;
    }
}

void NeuronBankAdapter::appendAxionikModelsJson(std::ostringstream& ss) {
#ifndef __EMSCRIPTEN__
    if (cachedAxionikDbPath_.empty()) {
        discoverAxionikDbPath();
    }
    if (cachedAxionikDbPath_.empty() || !std::filesystem::exists(cachedAxionikDbPath_)) return;

    bool firstAx = true;
    int ordCounter = 1;

    std::error_code ec;
    for (const auto& entry : std::filesystem::recursive_directory_iterator(cachedAxionikDbPath_, std::filesystem::directory_options::skip_permission_denied, ec)) {
        if (ec) break;
        if (!entry.is_regular_file()) continue;
        const auto filename = entry.path().filename().string();
        if (filename != "axionik-expanded.json" && filename != "manifest.json") continue;

        auto modelFolder = entry.path().parent_path();
        if (modelFolder.filename().string() == "05_extended_model") {
            modelFolder = modelFolder.parent_path();
        }

        auto v2File = modelFolder / "axionik-expanded.json";
        if (!std::filesystem::exists(v2File)) {
            v2File = modelFolder / "05_extended_model" / "axionik-expanded.json";
        }
        if (filename == "manifest.json" && std::filesystem::exists(v2File)) {
            continue;
        }

        std::string slug = modelFolder.filename().string();
        std::string name = slug;
        std::string category = "Synth & Neutral";
        std::string sublib = "Default";

        try {
            auto rel = std::filesystem::relative(modelFolder, cachedAxionikDbPath_);
            auto it = rel.begin();
            if (it != rel.end()) {
                auto firstComp = it->string();
                if (firstComp == "Models" || firstComp == "Banks") {
                    ++it;
                }
                if (it != rel.end() && it != --rel.end()) {
                    sublib = it->string();
                }
            }
        } catch (...) {}

        auto manifestPath = modelFolder / "manifest.json";
        int parameterSet = -1;
        std::error_code fileEc;
        if (std::filesystem::exists(v2File, fileEc) && !fileEc) {
            const auto sz = std::filesystem::file_size(v2File, fileEc);
            if (fileEc || sz == 0 || sz > 16 * 1024 * 1024) continue;
            std::ifstream vf(v2File);
            std::string vfText((std::istreambuf_iterator<char>(vf)), std::istreambuf_iterator<char>());
            auto eName = extractSimpleJsonField(vfText, "expandedName");
            if (eName.empty()) eName = extractSimpleJsonField(vfText, "modelName");
            if (!eName.empty()) name = eName;
            auto cat = extractSimpleJsonField(vfText, "category");
            if (!cat.empty()) category = cat;
            parameterSet = extractSimpleJsonIntField(vfText, "parameterSet", -1);
        } else if (std::filesystem::exists(manifestPath, fileEc) && !fileEc) {
            const auto sz = std::filesystem::file_size(manifestPath, fileEc);
            if (fileEc || sz == 0 || sz > 16 * 1024 * 1024) continue;
            std::ifstream mf(manifestPath);
            std::string mfText((std::istreambuf_iterator<char>(mf)), std::istreambuf_iterator<char>());
            auto mName = extractSimpleJsonField(mfText, "modelName");
            if (!mName.empty()) name = mName;
            auto cat = extractSimpleJsonField(mfText, "category");
            if (!cat.empty()) category = cat;
            parameterSet = extractSimpleJsonIntField(mfText, "parameterSet", -1);
        }

        bool hasCover = std::filesystem::exists(modelFolder / "cover.webp") ||
                        std::filesystem::exists(modelFolder / "05_extended_model" / "cover.webp");

        if (!firstAx) ss << ",";
        firstAx = false;
        ss << R"({"slug":")" << escapeJson(slug)
           << R"(","name":")" << escapeJson(name)
           << R"(","category":")" << escapeJson(category)
           << R"(","parameterSet":)" << parameterSet
           << R"(,"zoneCount":1,"complexity":8,"hasCover":)" << (hasCover ? "true" : "false")
           << R"(,"hasExpandedV2":true)"
           << R"(,"sublibrary":")" << escapeJson(sublib)
           << R"(","sublibraryOrdinal":)" << ordCounter++
           << R"(,"folderPath":")" << escapeJson(modelFolder.string()) << R"("})";
    }
#else
    (void)ss;
#endif
}

} // namespace abd::axionik
