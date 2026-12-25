#pragma once

#include "../AxionikExpandedModel.h"

#include <algorithm>
#include <cmath>
#include <cstddef>
#include <string>

namespace abd::axionik::extended {

#ifndef AXIONIK_MAX_EXPANDED_VOICES
#define AXIONIK_MAX_EXPANDED_VOICES 16
#endif
#ifndef AXIONIK_MAX_EXPANDED_PARTIALS
#define AXIONIK_MAX_EXPANDED_PARTIALS 512
#endif
inline constexpr size_t kMaxExpandedVoices    = AXIONIK_MAX_EXPANDED_VOICES;
inline constexpr size_t kMaxPartialsPerVoice  = AXIONIK_MAX_EXPANDED_PARTIALS;
inline constexpr float  kTwoPi                = 6.28318530717958647692f;
inline constexpr float  kExpandedFramesPerSec = 8.0f;

/** Loop bounds in spectral-frame units. `hasLoop` false = legacy clamp. */
struct RegionLoopBounds { float start{0.0f}; float end{0.0f}; bool hasLoop{false}; };

inline RegionLoopBounds regionLoopBoundsFrames(const AxionikRegion& reg, size_t nFrames) noexcept {
    RegionLoopBounds out;
    if (nFrames < 2) return out;
    const float last = static_cast<float>(nFrames - 1);
    const float rate = reg.sampleRate > 0.0f ? reg.sampleRate : 44100.0f;
    const float a = std::clamp((static_cast<float>(reg.loopStartFrame) / rate) * kExpandedFramesPerSec, 0.0f, last);
    const float b = std::clamp((static_cast<float>(reg.loopEndFrame) / rate) * kExpandedFramesPerSec, 0.0f, last);
    const bool loopable = reg.loopMode == "loop_continuous" || reg.loopMode == "loop_sustain" ||
        reg.loopMode == "ping_pong" || reg.loopMode == "loop_backward" || reg.loopMode == "one_shot";
    if (!loopable || b <= a) return out;
    out.start = a;
    out.end = b;
    out.hasLoop = true;
    return out;
}

struct RegionLoopStep { float pos; int dir; bool finished; };

inline RegionLoopStep wrapRegionLoopPos(float pos, float a, float b, const std::string& mode, int dir) noexcept {
    const float span = b - a;
    if (span <= 0.0f) return {b, 1, mode == "one_shot"};
    if (mode == "ping_pong") {
        int d = (dir >= 0) ? 1 : -1;
        float p = pos;
        for (int i = 0; i < 2 && (p > b || p < a); ++i) {
            if (p > b) { p = b - (p - b); d = -1; }
            else if (p < a) { p = a + (a - p); d = 1; }
        }
        return {std::clamp(p, a, b), d, false};
    }
    if (mode == "loop_backward") {
        float p = pos;
        while (p < a) p += span;
        while (p > b) p -= span;
        return {p, -1, false};
    }
    if (mode == "one_shot") {
        if (pos >= b) return {b, 1, true};
        if (pos < a) return {a, 1, false};
        return {pos, 1, false};
    }
    float p = a + std::fmod(pos - a, span);
    if (p < a) p += span;
    return {p, 1, false};
}

} // namespace abd::axionik::extended
