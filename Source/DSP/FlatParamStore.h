// ============================================================================
// ABDAxionikVS — Source/DSP/FlatParamStore.h
// Almacén atómico plano para los 479 parámetros [0..478] (C++20 puro, 0 JUCE)
// Compatible con entornos embebidos, WASM, Raspberry Pi y wrapper JUCE.
// ============================================================================

#pragma once

#include <algorithm>
#include <array>
#include <atomic>
#include <cmath>
#include <cstddef>
#include <cstdint>

#include "Generated/Conversion.gen.h"
#include "Generated/ParameterRegistry.gen.h"
#include "State/SndDatStore.h"

namespace abd::axionik {

class FlatParamStore {
public:
    static constexpr size_t kNumParams = kNumTotalParameters;

    FlatParamStore() noexcept {
        resetToDefaults();
    }

    FlatParamStore(const FlatParamStore&) = delete;
    FlatParamStore& operator=(const FlatParamStore&) = delete;

    void resetToDefaults() noexcept {
        for (size_t i = 0; i < kNumParams; ++i) {
            const auto& desc = kParameterDescriptors[i];
            const float clamped = std::clamp(desc.defaultValue, desc.min, desc.max);
            values_[i].store(clamped, std::memory_order_relaxed);
        }
    }

    void setRaw(uint32_t index, float raw) noexcept {
        if (index >= kNumParams) return;
        const auto& desc = kParameterDescriptors[index];
        const float clamped = std::clamp(raw, desc.min, desc.max);
        values_[index].store(clamped, std::memory_order_relaxed);
    }

    void setNormalized(uint32_t index, float norm) noexcept {
        if (index >= kNumParams) return;
        const float clampedNorm = std::clamp(norm, 0.0f, 1.0f);
        const float raw = normalizedToRaw(index, clampedNorm);
        setRaw(index, raw);
    }

    [[nodiscard]] float getRaw(uint32_t index) const noexcept {
        if (index >= kNumParams) return 0.0f;
        return values_[index].load(std::memory_order_relaxed);
    }

    [[nodiscard]] float getNormalized(uint32_t index) const noexcept {
        if (index >= kNumParams) return 0.0f;
        return rawToNormalized(index, getRaw(index));
    }

    [[nodiscard]] std::atomic<float>* getRawPtr(uint32_t index) noexcept {
        if (index >= kNumParams) return nullptr;
        return &values_[index];
    }

    [[nodiscard]] const std::atomic<float>* getRawPtr(uint32_t index) const noexcept {
        if (index >= kNumParams) return nullptr;
        return &values_[index];
    }

    void applyTo(SndDatStore& store, bool notify = true) const {
        for (uint32_t i = 0; i < kNumParams; ++i) {
            store.setRawValue(i, values_[i].load(std::memory_order_relaxed), false);
        }
        if (notify) {
            store.notifyAll();
        }
    }

    void captureFrom(const SndDatStore& store) noexcept {
        for (uint32_t i = 0; i < kNumParams; ++i) {
            values_[i].store(store.getRawValue(i), std::memory_order_relaxed);
        }
    }

    void syncChangedTo(SndDatStore& store, std::array<float, kNumParams>& lastApplied) const {
        for (uint32_t i = 0; i < kNumParams; ++i) {
            const float v = values_[i].load(std::memory_order_relaxed);
            if (std::abs(v - lastApplied[i]) > 1e-6f) {
                lastApplied[i] = v;
                store.setRawValue(i, v, true);
            }
        }
    }

private:
    std::array<std::atomic<float>, kNumParams> values_{};
};

} // namespace abd::axionik
