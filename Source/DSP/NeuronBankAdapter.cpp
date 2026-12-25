// ============================================================================
// ABDAxionikVS — NeuronBankAdapter.cpp
// Descubrimiento de rutas, carga de modelos/presets y volcado de zonas al motor
// ============================================================================

#include "NeuronBankAdapter.h"

#include <cstdio>
#include <fstream>
#include <iterator>
#include <vector>

namespace abd::axionik {

NeuronBankAdapter::NeuronBankAdapter() {
    discoverNeuronDbPath();
    discoverAxionikDbPath();
}

std::filesystem::path NeuronBankAdapter::discoverAxionikDbPath() {
#ifdef __EMSCRIPTEN__
    return {};
#else
    if (!cachedAxionikDbPath_.empty() && std::filesystem::exists(cachedAxionikDbPath_)) {
        return cachedAxionikDbPath_;
    }

    const std::vector<std::filesystem::path> searchCandidates = {
        R"(D:\desarrollos\ABDSynths\ABDAxionikVS\AxionikDB)",
        R"(D:\desarrollos\ABDSynths\AxionikDB)",
        R"(D:\desarrollos\ABDSynths\ABDNeuModMakr\AxionikDB)",
        "./AxionikDB",
        "../AxionikDB",
        "../../AxionikDB",
        "../../../AxionikDB",
        "../../../../AxionikDB"
    };

    for (const auto& path : searchCandidates) {
        if (std::filesystem::exists(path) && std::filesystem::is_directory(path)) {
            cachedAxionikDbPath_ = path;
            axionikCanonicalIndex_.clear();
            axionikCanonicalIndexBuilt_ = false;
            return cachedAxionikDbPath_;
        }
    }

    return {};
#endif
}

void NeuronBankAdapter::setAxionikDbPath(const std::filesystem::path& path) {
    if (std::filesystem::exists(path) && std::filesystem::is_directory(path)) {
        cachedAxionikDbPath_ = path;
        axionikCanonicalIndex_.clear();
        axionikCanonicalIndexBuilt_ = false;
    }
}

std::filesystem::path NeuronBankAdapter::resolveAxionikModelFolder(const std::string& slug) {
#ifdef __EMSCRIPTEN__
    (void)slug;
    return {};
#else
    if (slug.empty()) return {};
    if (cachedAxionikDbPath_.empty()) {
        discoverAxionikDbPath();
    }
    if (cachedAxionikDbPath_.empty()) return {};

    auto directModels = cachedAxionikDbPath_ / "Models" / slug;
    if (std::filesystem::exists(directModels) && std::filesystem::is_directory(directModels)) {
        return directModels;
    }
    auto directRoot = cachedAxionikDbPath_ / slug;
    if (std::filesystem::exists(directRoot) && std::filesystem::is_directory(directRoot)) {
        return directRoot;
    }

    std::error_code ec;
    for (const auto& entry : std::filesystem::recursive_directory_iterator(cachedAxionikDbPath_, std::filesystem::directory_options::skip_permission_denied, ec)) {
        if (ec) break;
        if (!entry.is_directory()) continue;
        if (entry.path().filename().string() == slug) {
            if (std::filesystem::exists(entry.path() / "axionik-expanded.json") ||
                std::filesystem::exists(entry.path() / "05_extended_model" / "axionik-expanded.json") ||
                std::filesystem::exists(entry.path() / "manifest.json")) {
                return entry.path();
            }
        }
    }

    if (!axionikCanonicalIndexBuilt_) {
        axionikCanonicalIndexBuilt_ = true;
        std::error_code slugEc;
        for (const auto& entry : std::filesystem::recursive_directory_iterator(cachedAxionikDbPath_, std::filesystem::directory_options::skip_permission_denied, slugEc)) {
            if (slugEc) break;
            if (!entry.is_directory()) continue;
            auto folder = entry.path();
            if (folder.filename().string() == "05_extended_model") continue;

            auto jsonFile = folder / "axionik-expanded.json";
            if (!std::filesystem::exists(jsonFile)) {
                jsonFile = folder / "05_extended_model" / "axionik-expanded.json";
            }
            if (!std::filesystem::exists(jsonFile)) {
                jsonFile = folder / "manifest.json";
            }
            if (!std::filesystem::exists(jsonFile)) continue;

            std::error_code szEc;
            const auto sz = std::filesystem::file_size(jsonFile, szEc);
            if (szEc || sz == 0 || sz > 16 * 1024 * 1024) continue;

            std::ifstream in(jsonFile);
            if (!in.is_open()) continue;
            const std::string text((std::istreambuf_iterator<char>(in)), std::istreambuf_iterator<char>());
            const auto identitySlug = extractSimpleJsonField(text, "slug");
            if (!identitySlug.empty()) {
                axionikCanonicalIndex_.emplace(identitySlug, folder);
            }
        }
    }

    const auto canonical = axionikCanonicalIndex_.find(slug);
    return canonical == axionikCanonicalIndex_.end() ? std::filesystem::path{} : canonical->second;
#endif
}

std::filesystem::path NeuronBankAdapter::discoverNeuronDbPath() {
#ifdef __EMSCRIPTEN__
    return {};
#else
    if (!cachedNeuronDbPath_.empty() && std::filesystem::exists(cachedNeuronDbPath_)) {
        return cachedNeuronDbPath_;
    }

    const std::vector<std::filesystem::path> searchCandidates = {
        R"(D:\desarrollos\ABDSynths\ABDAxionikVS\NeuronDB)",
        R"(C:\Users\ajaba\Downloads\neuron\NeuronVS-db\NeuronDB)",
        "./NeuronDB",
        "../NeuronDB",
        "../../NeuronDB",
        "../../../NeuronDB",
        "../../../../NeuronDB",
        R"(C:\Users\ajaba\Downloads\neuron\Hartmann Music\NeuronVS\NeuronDB)"
    };

    for (const auto& path : searchCandidates) {
        if (std::filesystem::exists(path) &&
            std::filesystem::is_directory(path / "Models") &&
            std::filesystem::is_directory(path / "Sounds") &&
            std::filesystem::exists(path / "Models" / "000.model")) {
            cachedNeuronDbPath_ = path;
            return cachedNeuronDbPath_;
        }
    }

    return {};
#endif
}

void NeuronBankAdapter::setNeuronDbPath(const std::filesystem::path& path) {
    if (std::filesystem::exists(path) && std::filesystem::is_directory(path / "Models")) {
        cachedNeuronDbPath_ = path;
    }
}

bool NeuronBankAdapter::loadModel(int slot, const std::filesystem::path& modelFolder, uint32_t* engineState) {
    if (slot < 0 || slot > 1 || engineState == nullptr) return false;

    auto model = std::make_unique<NeuronModel>();
    if (!model->loadFromFolder(modelFolder)) {
        return false;
    }

    if (slot == 0) {
        r1Model_ = std::move(model);
        applyModelToEngine(0, *r1Model_, engineState);
    } else {
        r2Model_ = std::move(model);
        applyModelToEngine(1, *r2Model_, engineState);
    }

    return true;
}

void NeuronBankAdapter::applyModelToEngine(int slot, const NeuronModel& model, uint32_t* engineState) {
    if (slot < 0 || slot > 1 || engineState == nullptr) return;

    const auto& keyZones = model.getKeyZones();
    for (int key = 0; key < 128; ++key) {
        const auto& z = keyZones[key];
        writeEngineZoneEntry(
            engineState, slot, key, z.rootKey,
            reinterpret_cast<uintptr_t>(z.scapeLo), reinterpret_cast<uintptr_t>(z.scapeHi),
            reinterpret_cast<uintptr_t>(z.sphereLo), reinterpret_cast<uintptr_t>(z.sphereHi),
            z.detune, f32_raw(z.volumeGain)
        );
    }
}

void NeuronBankAdapter::writeEngineZoneEntry(
    uint32_t* engineState, int slot, int key, int rootKey,
    uintptr_t scapeLo, uintptr_t scapeHi, uintptr_t sphereLo, uintptr_t sphereHi,
    int detune, uint32_t volumeGainRawBits
) {
    if (engineState == nullptr || slot < 0 || slot > 1 || key < 0 || key >= 128) return;

    uint8_t* stateBytes = reinterpret_cast<uint8_t*>(engineState);
    stateBytes[0xD99] = 0;

    size_t baseOffset = (slot == 0) ? 0xDB0 : 0x2200;
    size_t entryOffset = baseOffset + static_cast<size_t>(key) * 0x28;

    EngineZoneEntry* entry = reinterpret_cast<EngineZoneEntry*>(stateBytes + entryOffset);
    entry->flag = 0;
    entry->rootKey = rootKey;
    entry->scapeLo = static_cast<uint32_t>(scapeLo);
    entry->sphereLo = static_cast<uint32_t>(sphereLo);
    entry->scapeHi = static_cast<uint32_t>(scapeHi);
    entry->sphereHi = static_cast<uint32_t>(sphereHi);
    entry->zero18 = 0;
    entry->detune = detune;
    entry->volumeGain = volumeGainRawBits;
    entry->zero24 = 0;
}

const ModelZoneRecord& NeuronBankAdapter::getZone(int slot, uint8_t key) const noexcept {
    static const ModelZoneRecord kDefaultZone{
        0, 127, 60, 0, 0, nullptr, 0, nullptr, 0, nullptr, 0, nullptr, 0, 0, 1.0f, 0.0f
    };
    const auto* m = getModel(slot);
    if (m && key < 128) {
        return m->getKeyZones()[key];
    }
    return kDefaultZone;
}

} // namespace abd::axionik
