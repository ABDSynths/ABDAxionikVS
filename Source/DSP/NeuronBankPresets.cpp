// ============================================================================
// ABDAxionikVS — NeuronBankPresets.cpp
// Carga de modelos/presets por slot y fallbacks sintéticos embebidos
// ============================================================================

#include "NeuronBankAdapter.h"

#include <cstdio>

namespace abd::axionik {

bool NeuronBankAdapter::loadModelBySlot(int resynatorSlot, int modelSlotNumber, uint32_t* engineState) {
    if (cachedNeuronDbPath_.empty()) {
        discoverNeuronDbPath();
    }
    if (!cachedNeuronDbPath_.empty()) {
        char folderName[32];
        std::snprintf(folderName, sizeof(folderName), "%03d.model", modelSlotNumber);
        auto modelPath = cachedNeuronDbPath_ / "Models" / folderName;
        if (loadModel(resynatorSlot, modelPath, engineState)) {
            return true;
        }
    }

    return loadEmbeddedSyntheticModel(resynatorSlot, modelSlotNumber, engineState);
}

bool NeuronBankAdapter::loadEmbeddedSyntheticModel(int slot, int modelSlotNumber, uint32_t* engineState) {
    if (slot < 0 || slot > 1 || engineState == nullptr) return false;

    auto model = std::make_unique<NeuronModel>();
    if (!model->loadEmbeddedSyntheticModel(modelSlotNumber)) {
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

bool NeuronBankAdapter::loadPresetBySlot(int presetSlotNumber, SoundPreset& outPreset) {
    if (cachedNeuronDbPath_.empty()) {
        discoverNeuronDbPath();
    }
    if (!cachedNeuronDbPath_.empty()) {
        char folderName[32];
        std::snprintf(folderName, sizeof(folderName), "%03d.sound", presetSlotNumber);
        auto soundPath = cachedNeuronDbPath_ / "Sounds" / folderName;

        if (std::filesystem::exists(soundPath)) {
            return NeuronSound::loadSoundFolder(soundPath, outPreset);
        }
    }

    return loadEmbeddedSyntheticPreset(presetSlotNumber, outPreset);
}

bool NeuronBankAdapter::loadEmbeddedSyntheticPreset(int presetSlotNumber, SoundPreset& outPreset) {
    outPreset = NeuronSound::getEmbeddedInitPreset();

    int r1Idx = (presetSlotNumber == 0) ? 511 : (presetSlotNumber % 340);
    int r2Idx = (presetSlotNumber == 0) ? 511 : ((presetSlotNumber * 7 + 13) % 340);
    outPreset.r1ModelIndex = r1Idx;
    outPreset.r2ModelIndex = r2Idx;
    outPreset.r1Switch = true;
    outPreset.r2Switch = (presetSlotNumber % 2 == 1);

    outPreset.values[22] = static_cast<float>(r1Idx);
    outPreset.values[23] = outPreset.r1Switch ? 1.0f : 0.0f;
    outPreset.values[102] = static_cast<float>(r2Idx);
    outPreset.values[103] = outPreset.r2Switch ? 1.0f : 0.0f;

    uint32_t seed = static_cast<uint32_t>(presetSlotNumber * 1103515245 + 12345);
    outPreset.values[274] = 30.0f + static_cast<float>((seed >> 4) % 95);
    outPreset.values[275] = 10.0f + static_cast<float>((seed >> 8) % 85);
    outPreset.values[200] = static_cast<float>((seed >> 2) % 80);
    outPreset.values[201] = 20.0f + static_cast<float>((seed >> 6) % 90);
    outPreset.values[202] = 30.0f + static_cast<float>((seed >> 10) % 95);
    outPreset.values[203] = 15.0f + static_cast<float>((seed >> 14) % 85);
    outPreset.values[262] = static_cast<float>(-50 + static_cast<int>((seed >> 12) % 101));

    char nameBuf[32];
    std::snprintf(nameBuf, sizeof(nameBuf), "Sound #%03d", presetSlotNumber);
    outPreset.name = nameBuf;
    NeuronSound::encodeSoundName(outPreset.values, outPreset.name);
    return true;
}

void NeuronBankAdapter::initDefaultModelsAndPresets(uint32_t* engineState, SndDatStore& store) {
    SoundPreset preset;
    if (!loadPresetBySlot(0, preset)) {
        preset = NeuronSound::getEmbeddedInitPreset();
    }

    for (size_t i = 0; i < kNumTotalParameters; ++i) {
        store.setRawValue(static_cast<uint32_t>(i), preset.values[i], false);
    }

    loadModelBySlot(0, preset.r1ModelIndex >= 0 ? preset.r1ModelIndex : 511, engineState);
    loadModelBySlot(1, preset.r2ModelIndex >= 0 ? preset.r2ModelIndex : 511, engineState);
}

} // namespace abd::axionik
