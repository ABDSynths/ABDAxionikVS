// ============================================================================
// ABDAxionikVS — Tests/TestSynthEngineCorePure.cpp
// Prueba de humo C++20 pura (0 JUCE) para SynthEngineCore + FlatParamStore
// Verifica perfil Desktop (PhaseReal=8, 32v) y perfil Embebido (PhaseReal=4, 4v)
// ============================================================================

#include "DSP/DspEngineFacade.h"
#include "DSP/FlatParamStore.h"
#include "DSP/AxionikParamIndices.h"
#include <SynthCore/EngineTypes.h>

#include <cmath>
#include <cstdio>
#include <memory>
#include <vector>

#ifdef ABD_EMBEDDED_FLOAT32
static_assert(sizeof(abd::synth::PhaseReal) == 4, "Embedded build must use 32-bit PhaseReal");
#else
static_assert(sizeof(abd::synth::PhaseReal) == 8, "Desktop/Pi build must preserve 64-bit PhaseReal");
#endif

#ifdef ABD_EMBEDDED_STATIC
static_assert(abd::dsp::neuron::kMaxSynthVoices == 4, "Embedded static profile must cap Neuron voices to 4");
#endif

int main() {
    using namespace abd::axionik;

    static_assert(FlatParamStore::kNumParams == 479, "FlatParamStore must cover all 479 parameters [0..478]");

    auto flatStore = std::make_unique<FlatParamStore>();
    flatStore->setRaw(ParamIdx::SoundNumVoices, 4.0f);
    flatStore->setRaw(ParamIdx::FilterFreq, 110.0f);

    auto engine = std::make_unique<SynthEngineCore>();
    engine->bindFlatParamStore(flatStore.get(), true);
    engine->prepare(44100.0, 256);

    constexpr int kBlockSize = 256;
    std::vector<float> left(kBlockSize, 0.0f);
    std::vector<float> right(kBlockSize, 0.0f);

    // 1. Bloque en reposo: debe ser finito y silencioso
    {
        abd::synth::AudioBlockView view(left.data(), right.data(), kBlockSize);
        engine->processBlock(view, nullptr, 0);
        float maxAbs = 0.0f;
        for (int i = 0; i < kBlockSize; ++i) {
            if (!std::isfinite(left[i]) || !std::isfinite(right[i])) {
                std::fprintf(stderr, "FAIL: non-finite sample in idle block\n");
                return 1;
            }
            maxAbs = std::max(maxAbs, std::max(std::abs(left[i]), std::abs(right[i])));
        }
        if (maxAbs > 1e-5f) {
            std::fprintf(stderr, "FAIL: idle block not silent (maxAbs=%.6f)\n", static_cast<double>(maxAbs));
            return 2;
        }
    }

    // 2. Disparo NoteOn + ModWheel + actualización delta desde FlatParamStore
    double energy = 0.0;
    size_t totalSamples = 0;
    int renderedBlocks = 0;

    {
        abd::synth::MidiEvent events[2] = {
            abd::synth::MidiEvent::noteOn(1, 60, 0.85f, 0),
            abd::synth::MidiEvent::controller(1, 1, 64, 0)
        };
        std::fill(left.begin(), left.end(), 0.0f);
        std::fill(right.begin(), right.end(), 0.0f);
        abd::synth::AudioBlockView view(left.data(), right.data(), kBlockSize);
        engine->processBlock(view, events, 2);
        ++renderedBlocks;
        for (int i = 0; i < kBlockSize; ++i) {
            if (!std::isfinite(left[i]) || !std::isfinite(right[i])) {
                std::fprintf(stderr, "FAIL: non-finite sample in attack block\n");
                return 3;
            }
            energy += static_cast<double>(left[i]) * static_cast<double>(left[i])
                    + static_cast<double>(right[i]) * static_cast<double>(right[i]);
        }
        totalSamples += static_cast<size_t>(kBlockSize) * 2;
    }

    for (int b = 0; b < 15; ++b) {
        if (b == 5) {
            flatStore->setRaw(ParamIdx::FilterFreq, 96.0f);
            flatStore->setRaw(ParamIdx::BlenderAmount, 80.0f);
        }
        std::fill(left.begin(), left.end(), 0.0f);
        std::fill(right.begin(), right.end(), 0.0f);
        abd::synth::AudioBlockView view(left.data(), right.data(), kBlockSize);
        engine->processBlock(view, nullptr, 0);
        ++renderedBlocks;
        for (int i = 0; i < kBlockSize; ++i) {
            if (!std::isfinite(left[i]) || !std::isfinite(right[i])) {
                std::fprintf(stderr, "FAIL: non-finite sample in sustain block %d\n", b);
                return 4;
            }
            energy += static_cast<double>(left[i]) * static_cast<double>(left[i])
                    + static_cast<double>(right[i]) * static_cast<double>(right[i]);
        }
        totalSamples += static_cast<size_t>(kBlockSize) * 2;
    }

    const double rms = std::sqrt(energy / static_cast<double>(totalSamples));
    if (!(rms > 1e-4)) {
        std::fprintf(stderr, "FAIL: rendered RMS too low (rms=%.8f)\n", rms);
        return 5;
    }

    // 3. Liberación NoteOff
    {
        abd::synth::MidiEvent offEv = abd::synth::MidiEvent::noteOff(1, 60, 0.0f, 0);
        for (int b = 0; b < 4; ++b) {
            std::fill(left.begin(), left.end(), 0.0f);
            std::fill(right.begin(), right.end(), 0.0f);
            abd::synth::AudioBlockView view(left.data(), right.data(), kBlockSize);
            engine->processBlock(view, (b == 0) ? &offEv : nullptr, (b == 0) ? 1 : 0);
            ++renderedBlocks;
            for (int i = 0; i < kBlockSize; ++i) {
                if (!std::isfinite(left[i]) || !std::isfinite(right[i])) {
                    std::fprintf(stderr, "FAIL: non-finite sample in release block %d\n", b);
                    return 6;
                }
            }
        }
    }

#ifdef ABDAXIONIKVS_DISABLE_SCOPE
    constexpr int scopeEnabled = 0;
#else
    constexpr int scopeEnabled = 1;
#endif

    std::printf(
        "PASS: fx_profile=%d max_voices=%zu sizeof(PhaseReal)=%zu scope=%d sizeof(SynthEngineCore)=%zu rms=%.6f blocks=%d\n",
        static_cast<int>(ABDAXIONIKVS_FX_PROFILE),
        abd::dsp::neuron::kMaxSynthVoices,
        sizeof(abd::synth::PhaseReal),
        scopeEnabled,
        sizeof(SynthEngineCore),
        rms,
        renderedBlocks
    );
    return 0;
}
