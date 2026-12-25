#pragma once

#include "ExpandedSynthesizerLoop.h"

#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>

namespace abd::axionik::extended::detail {

struct ExpandedVoiceState {
    bool active{false};
    bool releasing{false};
    uint8_t note{60};
    float velocityNorm{0.8f};
    int regionIndex{0};
    float regionCrossfadeGain{1.0f};
    float elapsedSec{0.0f};
    float releaseElapsedSec{0.0f};
    float releaseStartLevel{0.0f};
    float envLevel{0.0f};
    float lpStateL{0.0f};
    float lpStateR{0.0f};
    std::array<float, 3> barkFilterL{0.0f, 0.0f, 0.0f};
    std::array<float, 3> barkFilterR{0.0f, 0.0f, 0.0f};
    float loopPos{0.0f};
    int loopDir{1};
    bool loopInit{false};
    uint64_t noteAge{0};
    std::array<float, kMaxPartialsPerVoice> phases{};
};

inline float computeRegionCrossfadeGain(const AxionikRegion& r, uint8_t note, int vel127) noexcept {
    float keyGain = 1.0f;
    if (r.keyFadeIn > 0 && note < r.lowKey + r.keyFadeIn) {
        keyGain = static_cast<float>(note - r.lowKey) / static_cast<float>(std::max(1, r.keyFadeIn));
    } else if (r.keyFadeOut > 0 && note > r.highKey - r.keyFadeOut) {
        keyGain = static_cast<float>(r.highKey - note) / static_cast<float>(std::max(1, r.keyFadeOut));
    }
    float velGain = 1.0f;
    if (r.velFadeIn > 0 && vel127 < r.lowVel + r.velFadeIn) {
        velGain = static_cast<float>(vel127 - r.lowVel) / static_cast<float>(std::max(1, r.velFadeIn));
    } else if (r.velFadeOut > 0 && vel127 > r.highVel - r.velFadeOut) {
        velGain = static_cast<float>(r.highVel - vel127) / static_cast<float>(std::max(1, r.velFadeOut));
    }
    float g = std::clamp(keyGain, 0.0f, 1.0f) * std::clamp(velGain, 0.0f, 1.0f);
    if (r.fadeCurve == "equal-power") {
        g = std::sin(g * 1.57079632679f);
    }
    return g;
}

inline float evaluateDahdsrVoice(ExpandedVoiceState& v, const AxionikDahdsr& env) noexcept {
    if (!v.releasing) {
        float t = v.elapsedSec;
        if (t < env.delay) { v.envLevel = 0.0f; return 0.0f; }
        t -= env.delay;
        const float att = std::max(0.001f, env.attack);
        if (t < att) { v.envLevel = t / att; return v.envLevel; }
        t -= att;
        if (t < env.hold) { v.envLevel = 1.0f; return 1.0f; }
        t -= env.hold;
        const float dec = std::max(0.001f, env.decay);
        if (t < dec) {
            v.envLevel = 1.0f + (std::clamp(env.sustain, 0.0f, 1.0f) - 1.0f) * (t / dec);
            return v.envLevel;
        }
        v.envLevel = std::clamp(env.sustain, 0.0f, 1.0f);
        return v.envLevel;
    }
    const float rel = std::max(0.002f, env.release);
    if (v.releaseElapsedSec >= rel) {
        v.active = false;
        v.envLevel = 0.0f;
        return 0.0f;
    }
    v.envLevel = v.releaseStartLevel * (1.0f - (v.releaseElapsedSec / rel));
    return v.envLevel;
}

inline float advanceVoiceFramePos(
    ExpandedVoiceState& v,
    const AxionikRegion* reg,
    size_t nFrames,
    float rateScale,
    float morphX,
    float invSampleRate
) noexcept {
    const float lastFrame = static_cast<float>(nFrames > 1 ? nFrames - 1 : 0);
    const float basePos = std::clamp(
        (v.elapsedSec * rateScale * kExpandedFramesPerSec) + morphX * lastFrame,
        0.0f, lastFrame);
    const AxionikRegion fallbackReg{};
    const AxionikRegion& rr = reg ? *reg : fallbackReg;
    const RegionLoopBounds lb = regionLoopBoundsFrames(rr, nFrames);
    if (!lb.hasLoop) return basePos;

    if (!v.loopInit) {
        v.loopDir = (rr.loopMode == "loop_backward") ? -1 : 1;
        v.loopPos = (v.loopDir < 0) ? lb.end : std::clamp(basePos, lb.start, lb.end);
        v.loopInit = true;
    }
    v.loopPos += rateScale * kExpandedFramesPerSec * invSampleRate * static_cast<float>(v.loopDir);
    const RegionLoopStep st = wrapRegionLoopPos(v.loopPos, lb.start, lb.end, rr.loopMode, v.loopDir);
    v.loopPos = st.pos;
    v.loopDir = st.dir;
    if (st.finished) {
        v.releasing = true;
        v.releaseStartLevel = v.envLevel;
        v.releaseElapsedSec = 0.0f;
    }
    return v.loopPos;
}

struct ExpandedRenderParams {
    double sampleRate;
    float invSampleRate;
    float hostBpm;
    float transientGain;
    float barkAlpha0;
    float barkAlpha1;
    float barkAlpha2;
    uint32_t& noiseRng;
};

inline float nextWhiteNoiseRng(uint32_t& rng) noexcept {
    rng = rng * 1664525u + 1013904223u;
    return (static_cast<float>(rng >> 8) * (1.0f / 8388608.0f)) - 1.0f;
}

inline void renderVoiceSampleQuadImpl(
    ExpandedVoiceState& v,
    const AxionikExpandedModelDoc& model,
    const AxionikSpectralModel* spec,
    const AxionikRegion* reg,
    const AxionikResonatorShapers& shapers,
    float morphX,
    float morphY,
    ExpandedRenderParams& rp,
    float& outFL,
    float& outFR,
    float& outRL,
    float& outRR
) noexcept {
    const AxionikDahdsr& envCfg = (reg && reg->hasAmpEnvOverride) ? reg->ampEnvOverride : model.articulation.ampEnv;
    const float env = evaluateDahdsrVoice(v, envCfg);
    v.elapsedSec += rp.invSampleRate;
    if (v.releasing) v.releaseElapsedSec += rp.invSampleRate;
    if (!v.active || env <= 1e-6f || !spec || spec->frames.empty()) return;

    float rateScale = 1.0f;
    if (model.unifiedSurface.present && model.unifiedSurface.tempoSync.enabled) {
        rateScale = rp.hostBpm / std::max(20.0f, model.unifiedSurface.tempoSync.sourceBpm);
    }

    const size_t nFrames = spec->frames.size();
    const float framePos = advanceVoiceFramePos(v, reg, nFrames, rateScale, morphX, rp.invSampleRate);
    const size_t idx0 = static_cast<size_t>(framePos);
    const size_t idx1 = std::min(idx0 + 1, nFrames - 1);
    const float frac = framePos - static_cast<float>(idx0);
    const auto& f0 = spec->frames[idx0];
    const auto& f1 = spec->frames[idx1];

    const int rootKey = reg ? reg->rootKey : 60;
    const float keytrack = reg ? (reg->pitchKeytrack * 0.01f) : 1.0f;
    const float detuneSemi = reg ? (reg->detuneCents * 0.01f) : 0.0f;
    const float noteOffsetSemi = (static_cast<float>(v.note) - static_cast<float>(rootKey)) * keytrack + detuneSemi;
    const float baseFreqHz = 440.0f * std::pow(2.0f, (static_cast<float>(rootKey) - 69.0f + noteOffsetSemi) / 12.0f);

    const size_t nPartials = std::min({ spec->partialCount, f0.amps.size(), kMaxPartialsPerVoice });
    const float B = std::max(0.0f, shapers.inharmonicityB);
    const float parity = std::clamp(shapers.parity, -1.0f, 1.0f);
    const float shiftHz = shapers.spectralShiftHz;
    const float entropyRough = std::clamp(shapers.entropyRoughness, -1.0f, 1.0f);
    const float totalFormantShiftSt = std::clamp(shapers.formantShiftSt + (morphY - 0.5f) * 12.0f, -36.0f, 36.0f);
    const float formantShiftRatio = std::pow(2.0f, totalFormantShiftSt / 12.0f);
    const float effectiveHfRollOff = std::clamp(shapers.hfRollOffDbPerOct + (morphY - 0.5f) * 6.0f, -36.0f, 0.0f);
    const float formantPreserve = std::clamp(shapers.formantPreserve, 0.0f, 1.0f);
    const float nyquist = static_cast<float>(rp.sampleRate * 0.48);

    float harmonicSum = 0.0f;
    for (size_t p = 0; p < nPartials; ++p) {
        const size_t fIdx = static_cast<size_t>(std::clamp(
            static_cast<float>(p) / std::max(0.25f, formantShiftRatio), 0.0f, static_cast<float>(f0.amps.size() - 1)));
        const float rawA0 = f0.amps[p];
        const float rawAmp = rawA0 + (((p < f1.amps.size()) ? f1.amps[p] : rawA0) - rawA0) * frac;
        const float formAmp0 = f0.amps[fIdx];
        const float formAmp = formAmp0 + (((fIdx < f1.amps.size()) ? f1.amps[fIdx] : formAmp0) - formAmp0) * frac;
        float amp = rawAmp * (1.0f - formantPreserve) + formAmp * formantPreserve;
        if (amp <= 1e-6f) continue;

        const bool isEven = ((p + 1) % 2) == 0;
        if (parity < 0.0f && isEven) amp *= (1.0f + parity);
        else if (parity > 0.0f && !isEven) amp *= (1.0f - parity);

        const float n = static_cast<float>(p + 1);
        const float extraRollDb = (effectiveHfRollOff + 6.0f) * std::log2(n);
        if (std::abs(extraRollDb) > 0.05f) amp *= std::pow(10.0f, std::clamp(extraRollDb, -48.0f, 18.0f) * 0.05f);

        if (entropyRough > 0.001f) {
            const float bw = (p < f0.bandwidths.size()) ? f0.bandwidths[p] : 0.15f;
            amp *= (1.0f + nextWhiteNoiseRng(rp.noiseRng) * entropyRough * std::clamp(bw, 0.05f, 1.0f) * 0.45f);
        } else if (entropyRough < -0.001f) {
            const float notch = 0.5f * (1.0f + std::cos(static_cast<float>(p) * 1.5707963f));
            amp *= (1.0f + entropyRough * (1.0f - notch) * 0.75f);
        }

        const float stiff = (B > 0.0f) ? std::sqrt(1.0f + B * n * n) : 1.0f;
        const float off0 = (p < f0.offsets.size()) ? f0.offsets[p] : 0.0f;
        const float off1 = (p < f1.offsets.size()) ? f1.offsets[p] : off0;
        const float partialHz = baseFreqHz * n * stiff + (off0 + (off1 - off0) * frac) + shiftHz;
        if (partialHz <= 10.0f || partialHz >= nyquist) continue;

        v.phases[p] += kTwoPi * partialHz * rp.invSampleRate;
        if (v.phases[p] >= kTwoPi) v.phases[p] -= kTwoPi;
        harmonicSum += amp * std::sin(v.phases[p]);
    }

    float transientSignal = 0.0f;
    if (reg && reg->hybridTransient.enabled) {
        const float durSec = std::max(0.005f, reg->hybridTransient.durationMs * 0.001f);
        if (v.elapsedSec < durSec) {
            const float dbGain = std::pow(10.0f, reg->hybridTransient.gainDb * 0.05f);
            transientSignal = nextWhiteNoiseRng(rp.noiseRng) * (1.0f - (v.elapsedSec / durSec)) * 0.15f * dbGain * rp.transientGain;
        }
    }

    const float resMix = std::clamp(shapers.residualMix, 0.0f, 1.0f);
    float residualSignal = 0.0f;
    if (resMix > 1e-4f) {
        std::array<float, 4> barkGains{1.0f, 1.0f, 1.0f, 1.0f};
        if (!f0.residualBandsDb.empty()) {
            const auto avgGain = [&](size_t sB, size_t eB) noexcept -> float {
                float sumDb = 0.0f; size_t count = 0;
                for (size_t b = sB; b <= eB && b < f0.residualBandsDb.size(); ++b) {
                    const float db0 = f0.residualBandsDb[b];
                    sumDb += db0 + (((b < f1.residualBandsDb.size()) ? f1.residualBandsDb[b] : db0) - db0) * frac;
                    ++count;
                }
                return count == 0 ? 1.0f : std::pow(10.0f, std::clamp(sumDb / static_cast<float>(count), -60.0f, 12.0f) * 0.05f);
            };
            barkGains = { avgGain(0, 5), avgGain(6, 11), avgGain(12, 17), avgGain(18, 23) };
        }
        const float w = nextWhiteNoiseRng(rp.noiseRng);
        v.barkFilterL[0] += rp.barkAlpha0 * (w - v.barkFilterL[0]);
        v.barkFilterL[1] += rp.barkAlpha1 * (w - v.barkFilterL[1]);
        v.barkFilterL[2] += rp.barkAlpha2 * (w - v.barkFilterL[2]);
        const float shapedNoise = v.barkFilterL[0] * barkGains[0] + (v.barkFilterL[1] - v.barkFilterL[0]) * barkGains[1]
            + (v.barkFilterL[2] - v.barkFilterL[1]) * barkGains[2] + (w - v.barkFilterL[2]) * barkGains[3];
        residualSignal = shapedNoise * 0.05f * resMix;
    }

    const float combined = ((1.0f - 0.5f * resMix) * harmonicSum + residualSignal + transientSignal)
        * env * v.velocityNorm * v.regionCrossfadeGain * 0.2f;
    const float spread = std::clamp(shapers.spatialSpread, 0.0f, 1.0f);
    outFL += combined * f0.spatialQuad[0];
    outFR += combined * f0.spatialQuad[1];
    outRL += combined * f0.spatialQuad[2] * spread;
    outRR += combined * f0.spatialQuad[3] * spread;
}

} // namespace abd::axionik::extended::detail
