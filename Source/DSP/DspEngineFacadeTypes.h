#pragma once

#include <array>
#include <SynthCore/StickPlayer.h>

namespace abd::axionik {

using StickPlayer = abdsynth::core::StickPlayer;

struct ExpandedFxParams {
    int freqFxAlg{0};
    int timeFxAlg{0};
    int masterDelayAlg{0};
    int masterRevAlg{0};
    std::array<float, 4> freqFxMacros{0.5f, 0.5f, 0.5f, 0.5f};
    std::array<float, 4> timeFxMacros{0.5f, 0.5f, 0.5f, 0.5f};
    std::array<float, 4> masterFxMacros{0.5f, 0.5f, 0.5f, 0.5f};
};

struct FacadeRenderBlockParams {
    float blenderNorm{0.5f};
    int blenderType{0};
    int slicerType{0};
    float slicerDepth{0.0f};
    float slicerRateHz{4.0f};
    int slicerWave{0};
    int filterType{0};
    float cutoffHz{2500.0f};
    float resonance{0.2f};
    float filterEnvDepth{0.0f};
    float filterKeyTrack{0.0f};
    float filterVelDepth{0.0f};
};

enum class FacadeDiagnosticTonePoint {
    Disabled = 0,
    PostMaster = 1,
    PreFilter = 2,
    OscillatorDirect = 3
};

} // namespace abd::axionik
