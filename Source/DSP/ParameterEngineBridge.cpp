// ============================================================================
// ABDAxionikVS — ParameterEngineBridge.cpp
// Remapeo, combinador de modulación y despacho de observadores
// ============================================================================

#include "ParameterEngineBridge.h"

namespace abd::axionik {

void initObserverMapPartA(std::array<ObserverContext, kNumTotalParameters>& observerMap_);
void initObserverMapPartB(std::array<ObserverContext, kNumTotalParameters>& observerMap_);

float ParameterEngineBridge::remap(float value, float srcLo, float srcHi, float dstLo, float dstHi) noexcept {
    const double v = value, slo = srcLo, shi = srcHi, dlo = dstLo, dhi = dstHi;
    constexpr double kZero = 0.0;
    if (slo == dlo && shi == dhi) return value;

    double srcScale = kZero;
    if (shi <= slo || kZero <= slo || shi <= kZero) {
        if (shi < slo && shi < kZero && kZero < slo) srcScale = v < kZero ? shi : slo;
    } else {
        srcScale = v < kZero ? slo : shi;
    }

    double dstScale = kZero;
    if (!(dhi <= dlo || kZero <= dlo || dhi <= kZero)) dstScale = v < kZero ? dlo : dhi;
    else if (dlo <= dhi || kZero <= dhi || dlo <= kZero) dstScale = kZero;
    else dstScale = v < kZero ? dhi : dlo;

    if (srcScale != kZero && dstScale != kZero) return static_cast<float>(v / srcScale * dstScale);
    if (slo == shi) return static_cast<float>(dlo);
    return static_cast<float>((dhi - dlo) * ((v - slo) / (shi - slo)) + dlo);
}

void ParameterEngineBridge::setModulationSource(size_t sourceIndex, float value) {
    if (sourceIndex >= kNumModSources) return;
    modSourceValues_[sourceIndex] = value;
    recalculateModulation(-1);
}

void ParameterEngineBridge::setModulationDestination(size_t sourceIndex, int32_t destIdx) {
    if (sourceIndex >= kNumModSources) return;
    if (destIdx < 0 || destIdx >= static_cast<int32_t>(kNumModDests)) return;
    int32_t oldDest = modSourceDests_[sourceIndex];
    modSourceDests_[sourceIndex] = destIdx;
    if (oldDest >= 0) recalculateModulation(oldDest);
    recalculateModulation(destIdx);
}

void ParameterEngineBridge::setModulationDepth(size_t sourceIndex, float depth) {
    if (sourceIndex >= kNumModSources) return;
    modSourceDepths_[sourceIndex] = std::clamp(depth, -1.0f, 1.0f);
    recalculateModulation(-1);
}

void ParameterEngineBridge::recalculateModulation(int32_t targetDestIdx) {
    auto getFreeGroupSourceValue = [this](size_t group) noexcept -> float {
        switch (group) {
            case 0: return modSourceValues_[0];
            case 1: return std::max(0.0f, modSourceValues_[1]);
            case 2: return modSourceValues_[1] < 0.0f ? -modSourceValues_[1] : std::max(0.0f, modSourceValues_[2]);
            case 3: return modSourceValues_[3];
            case 4: return modSourceValues_[4];
            case 5: return modSourceValues_[5];
            default: return 0.0f;
        }
    };

    auto applyDest = [this, &getFreeGroupSourceValue](size_t destIdx) {
        if (destIdx >= kNumModDests) return;
        double acc = static_cast<double>(modBaseValues_[destIdx]);

        for (size_t s = 0; s < kNumModSources; ++s) {
            if (modSourceDests_[s] == static_cast<int32_t>(destIdx)) {
                acc += static_cast<double>(modSourceDepths_[s]) * static_cast<double>(modSourceValues_[s]);
            }
        }
        for (size_t g = 0; g < kNumFreeGroups; ++g) {
            const double srcVal = static_cast<double>(getFreeGroupSourceValue(g));
            for (size_t slot = 0; slot < kNumFreeSlotsPerGroup; ++slot) {
                int32_t fd = freeSlotDests_[g][slot];
                if (fd >= 1 && fd <= 130) {
                    int32_t pId = kFreeDestToParamId[fd];
                    if (pId >= 0 && pId < static_cast<int32_t>(kNumTotalParameters) &&
                        observerMap_[pId].modDestIdx == static_cast<int32_t>(destIdx)) {
                        acc += static_cast<double>(freeSlotDepths_[g][slot]) * srcVal;
                    }
                }
            }
        }

        int32_t slot = kModDestToSlot[destIdx];
        if (slot >= 0 && slot < static_cast<int32_t>(kNumEffectiveSlots)) {
            effectiveSlots_[slot] = std::clamp(static_cast<float>(acc), kModDestRanges[destIdx].min, kModDestRanges[destIdx].max);
        }
    };

    if (targetDestIdx >= 0 && targetDestIdx < static_cast<int32_t>(kNumModDests)) {
        applyDest(static_cast<size_t>(targetDestIdx));
    } else {
        for (size_t d = 0; d < kNumModDests; ++d) applyDest(d);
    }

    for (size_t g = 0; g < kNumFreeGroups; ++g) {
        for (size_t slot = 0; slot < kNumFreeSlotsPerGroup; ++slot) {
            int32_t fd = freeSlotDests_[g][slot];
            if (fd < 1 || fd > 130) continue;
            int32_t pId = kFreeDestToParamId[fd];
            if (pId < 0 || pId >= static_cast<int32_t>(kNumTotalParameters)) continue;
            const auto& ctx = observerMap_[pId];
            if (ctx.slot < 0 || ctx.slot >= static_cast<int32_t>(kNumEffectiveSlots)) continue;
            if (ctx.modDestIdx >= 0 && ctx.modDestIdx < static_cast<int32_t>(kNumModDests)) continue;

            const auto& desc = kParameterDescriptors[pId];
            float baseVal = remap(store_.getRawValue(pId), desc.min, desc.max, ctx.minValue, ctx.maxValue);
            double acc = static_cast<double>(baseVal);
            double span = static_cast<double>(ctx.maxValue - ctx.minValue);
            for (size_t g2 = 0; g2 < kNumFreeGroups; ++g2) {
                const double srcVal = static_cast<double>(getFreeGroupSourceValue(g2));
                for (size_t s2 = 0; s2 < kNumFreeSlotsPerGroup; ++s2) {
                    if (freeSlotDests_[g2][s2] == fd) acc += static_cast<double>(freeSlotDepths_[g2][s2]) * srcVal * span;
                }
            }
            effectiveSlots_[ctx.slot] = std::clamp(static_cast<float>(acc), ctx.minValue, ctx.maxValue);
        }
    }

    if (legacyEngineSyncEnabled_) {
        translateParametersToEngine(engineState_.data(), effectiveSlots_.data());
    }
}

void ParameterEngineBridge::handleParamChange(uint32_t paramId, float rawValue) {
    if (paramId >= kNumTotalParameters) return;
    const auto& desc = kParameterDescriptors[paramId];

    if (paramId >= 413 && paramId <= 424) {
        size_t ctrlIdx = (paramId - 413) / 2;
        if (((paramId - 413) & 1) == 0) {
            setModulationDestination(ctrlIdx, static_cast<int32_t>(rawValue));
        } else {
            setModulationDepth(ctrlIdx, remap(rawValue, desc.min, desc.max, -1.0f, 1.0f));
        }
        return;
    }

    if (paramId >= 363 && paramId <= 410) {
        size_t rel = paramId - 363;
        size_t group = rel / 8;
        size_t offset = rel % 8;
        if (group < kNumFreeGroups) {
            if (offset < kNumFreeSlotsPerGroup) {
                int32_t rawInt = static_cast<int32_t>(std::lround(rawValue));
                int32_t newDest = (rawInt >= 3001 && rawInt <= 3130) ? (rawInt - 3000)
                                : ((rawInt >= 1 && rawInt <= 130) ? rawInt : 0);
                freeSlotDests_[group][offset] = newDest;
                recalculateModulation(-1);
            } else {
                size_t slot = offset - kNumFreeSlotsPerGroup;
                freeSlotDepths_[group][slot] = std::clamp(remap(rawValue, desc.min, desc.max, -1.0f, 1.0f), -1.0f, 1.0f);
                recalculateModulation(-1);
            }
        }
        return;
    }

    const auto& ctx = observerMap_[paramId];
    if (ctx.slot < 0 || ctx.slot >= static_cast<int32_t>(kNumEffectiveSlots)) return;
    float remappedVal = remap(rawValue, desc.min, desc.max, ctx.minValue, ctx.maxValue);

    if (ctx.modDestIdx >= 0 && ctx.modDestIdx < static_cast<int32_t>(kNumModDests)) {
        if (ctx.modDestIdx == unhookedDestIdx_) {
            effectiveSlots_[ctx.slot] = remappedVal;
            if (legacyEngineSyncEnabled_) translateParametersToEngine(engineState_.data(), effectiveSlots_.data());
        } else {
            modBaseValues_[ctx.modDestIdx] = remappedVal;
            recalculateModulation(ctx.modDestIdx);
        }
    } else {
        effectiveSlots_[ctx.slot] = std::clamp(remappedVal, ctx.minValue, ctx.maxValue);
        if (legacyEngineSyncEnabled_) translateParametersToEngine(engineState_.data(), effectiveSlots_.data());
    }
}

void ParameterEngineBridge::initEngineState() {
    engineState_.fill(0);
    reinterpret_cast<uint8_t*>(engineState_.data())[0xD98] = 1;
    effectiveSlots_.fill(0.0f);
    modSourceValues_.fill(0.0f);
    modSourceDepths_.fill(0.0f);
    for (size_t c = 0; c < kNumModSources; ++c) modSourceDests_[c] = static_cast<int32_t>(c);
    for (size_t g = 0; g < kNumFreeGroups; ++g) {
        for (size_t s = 0; s < kNumFreeSlotsPerGroup; ++s) {
            freeSlotDests_[g][s] = 0;
            freeSlotDepths_[g][s] = 0.0f;
        }
    }
    modBaseValues_.fill(0.0f);
}

void ParameterEngineBridge::initModulationRouting() {
    observerMap_.fill(ObserverContext{});
    initObserverMapPartA(observerMap_);
    initObserverMapPartB(observerMap_);
}

void ParameterEngineBridge::bindStoreObservers() {
    for (uint32_t i = 0; i < kNumTotalParameters; ++i) {
        store_.addObserver(i, [this](uint32_t paramId, float rawVal) {
            handleParamChange(paramId, rawVal);
        });
    }
}

} // namespace abd::axionik
