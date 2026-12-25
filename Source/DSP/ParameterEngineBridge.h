// ============================================================================
// ABDAxionikVS — ParameterEngineBridge.h
// Componente 'params' (11.484 bytes = 0x2CDC) y observadores
// Traduce cambios en SndDatStore (445 parámetros) y las 6 fuentes de modulación
// a los 340 slots de p[0..334] e invoca al Traductor (translateParametersToEngine)
// ============================================================================

#pragma once

#include <cstdint>
#include <array>
#include <vector>
#include <algorithm>
#include <cmath>
#include "State/SndDatStore.h"
#include "Translator.h"

namespace abd::axionik {

inline constexpr size_t kNumModSources = 6;
inline constexpr size_t kNumFreeGroups = 6;
inline constexpr size_t kNumFreeSlotsPerGroup = 4;
inline constexpr size_t kNumModDests = 63;
inline constexpr size_t kNumFreeDests = 131;
inline constexpr size_t kNumEffectiveSlots = 400;

struct ObserverContext {
    uint32_t group{0};
    int32_t slot{-1};
    int32_t modDestIdx{-1};
    float minValue{0.0f};
    float maxValue{1.0f};
};

class ParameterEngineBridge {
public:
    explicit ParameterEngineBridge(SndDatStore& store)
        : store_(store)
    {
        initEngineState();
        initModulationRouting();
        bindStoreObservers();
    }

    static float remap(float value, float srcLo, float srcHi, float dstLo, float dstHi) noexcept;

    [[nodiscard]] uint32_t* getEngineState() noexcept { return engineState_.data(); }
    [[nodiscard]] const uint32_t* getEngineState() const noexcept { return engineState_.data(); }
    [[nodiscard]] const float* getEffectiveSlots() const noexcept { return effectiveSlots_.data(); }

    void setLegacyEngineSyncEnabled(bool enabled) noexcept {
        legacyEngineSyncEnabled_ = enabled;
        if (legacyEngineSyncEnabled_) syncEngineStateNow();
    }
    [[nodiscard]] bool isLegacyEngineSyncEnabled() const noexcept { return legacyEngineSyncEnabled_; }
    void syncEngineStateNow() noexcept {
        translateParametersToEngine(engineState_.data(), effectiveSlots_.data());
    }

    [[nodiscard]] float getBaseValue(size_t destIdx) const noexcept {
        return (destIdx < kNumModDests) ? modBaseValues_[destIdx] : 0.0f;
    }
    [[nodiscard]] int32_t getControlDestination(size_t sourceIndex) const noexcept {
        return (sourceIndex < kNumModSources) ? modSourceDests_[sourceIndex] : -1;
    }
    [[nodiscard]] float getControlDepth(size_t sourceIndex) const noexcept {
        return (sourceIndex < kNumModSources) ? modSourceDepths_[sourceIndex] : 0.0f;
    }
    [[nodiscard]] float getControlValue(size_t sourceIndex) const noexcept {
        return (sourceIndex < kNumModSources) ? modSourceValues_[sourceIndex] : 0.0f;
    }
    [[nodiscard]] int32_t getDestSlot(size_t destIdx) const noexcept {
        return (destIdx < kNumModDests) ? kModDestToSlot[destIdx] : -1;
    }
    [[nodiscard]] int32_t getFreeDestination(size_t group, size_t slot) const noexcept {
        return (group < kNumFreeGroups && slot < kNumFreeSlotsPerGroup) ? freeSlotDests_[group][slot] : 0;
    }
    [[nodiscard]] float getFreeDepth(size_t group, size_t slot) const noexcept {
        return (group < kNumFreeGroups && slot < kNumFreeSlotsPerGroup) ? freeSlotDepths_[group][slot] : 0.0f;
    }

    static const int32_t kFreeDestToParamId[kNumFreeDests];

    void setUnhookedDestination(int32_t destIdx) noexcept {
        unhookedDestIdx_ = (destIdx >= 0 && destIdx < static_cast<int32_t>(kNumModDests)) ? destIdx : -1;
    }
    [[nodiscard]] int32_t getUnhookedDestination() const noexcept { return unhookedDestIdx_; }

    void setModulationSource(size_t sourceIndex, float value);
    void setModulationDestination(size_t sourceIndex, int32_t destIdx);
    void setModulationDepth(size_t sourceIndex, float depth);
    void recalculateModulation(int32_t targetDestIdx = -1);
    void handleParamChange(uint32_t paramId, float rawValue);

private:
    void initEngineState();
    void initModulationRouting();
    void bindStoreObservers();

    struct Range { float min; float max; };
    static const int32_t kModDestToSlot[kNumModDests];
    static const Range kModDestRanges[kNumModDests];

    SndDatStore& store_;
    std::array<uint32_t, kEngineStateNumDwords> engineState_;
    std::array<float, kNumEffectiveSlots> effectiveSlots_;
    std::array<float, kNumModSources> modSourceValues_;
    std::array<float, kNumModSources> modSourceDepths_;
    std::array<int32_t, kNumModSources> modSourceDests_;
    std::array<std::array<int32_t, kNumFreeSlotsPerGroup>, kNumFreeGroups> freeSlotDests_;
    std::array<std::array<float, kNumFreeSlotsPerGroup>, kNumFreeGroups> freeSlotDepths_;
    std::array<float, kNumModDests> modBaseValues_;
    std::array<ObserverContext, kNumTotalParameters> observerMap_;
    int32_t unhookedDestIdx_{-1};
    bool legacyEngineSyncEnabled_{false};
};

} // namespace abd::axionik
