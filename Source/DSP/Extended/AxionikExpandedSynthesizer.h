// ============================================================================
// ABDAxionikVS — Source/DSP/Extended/AxionikExpandedSynthesizer.h
// Fase B (11.5.6): C++20 Pure (JUCE-free, RT-Safe) Expanded Synthesizer Engine
// ============================================================================

#pragma once

#include "AxionikExpandedModel.h"
#include "Synth/ExpandedSynthesizerDispatch.h"
#include "Synth/ExpandedSynthesizerLoop.h"
#include "Synth/ExpandedSynthesizerRender.h"

#include <algorithm>
#include <array>
#include <cmath>
#include <cstddef>
#include <cstdint>

namespace abd::axionik::extended {

class AxionikExpandedSynthesizer {
public:
    AxionikExpandedSynthesizer() = default;

    void prepare(double sampleRate, size_t /*maxBlockSize*/) noexcept {
        sampleRate_ = std::max(8000.0, sampleRate);
        invSampleRate_ = static_cast<float>(1.0 / sampleRate_);
        barkAlpha0_ = std::clamp(kTwoPi * 500.0f * invSampleRate_, 0.0001f, 0.95f);
        barkAlpha1_ = std::clamp(kTwoPi * 1500.0f * invSampleRate_, 0.0001f, 0.95f);
        barkAlpha2_ = std::clamp(kTwoPi * 4500.0f * invSampleRate_, 0.0001f, 0.95f);
        reset();
    }

    void reset() noexcept {
        for (auto& v : voices_) {
            v.active = false;
            v.releasing = false;
            v.envLevel = 0.0f;
            v.noteAge = 0;
            v.lpStateL = v.lpStateR = 0.0f;
            v.barkFilterL.fill(0.0f);
            v.barkFilterR.fill(0.0f);
            v.loopPos = 0.0f;
            v.loopDir = 1;
            v.loopInit = false;
        }
        rrCounter_ = 0;
        rrGroupKeys_.fill({});
        rrGroupCounters_.fill(0);
        decorrelDelayIdx_ = 0;
        decorrelLineL_.fill(0.0f);
        decorrelLineR_.fill(0.0f);
        filterLpL_ = filterLpR_ = 0.0f;
    }

    void loadModel(const AxionikExpandedModelDoc& doc) {
        model_ = doc;
        hasModel_ = true;
        reset();
    }

    void clearModel() noexcept {
        hasModel_ = false;
        reset();
    }

    [[nodiscard]] bool hasLoadedModel() const noexcept { return hasModel_; }
    [[nodiscard]] const AxionikExpandedModelDoc& getLoadedModel() const noexcept { return model_; }
    [[nodiscard]] AxionikResonatorShapers getActiveShapers() const noexcept { return resolveActiveShapers(); }

    bool setActiveShapers(const AxionikResonatorShapers& shapers) noexcept {
        if (!hasModel_) return false;
        for (auto& resynator : model_.resynators) {
            if (!resynator.skippedByAdaptation) {
                resynator.shapers = shapers;
                return true;
            }
        }
        return false;
    }

    void setTransientGain(float g) noexcept { transientGain_ = std::clamp(g, 0.0f, 4.0f); }
    [[nodiscard]] float getTransientGain() const noexcept { return transientGain_; }

    [[nodiscard]] const AxionikSpectralSurfaceNode* evaluateUnifiedSpectralSurface(int note, int vel127) const noexcept {
        return findNearestSurfaceNode(note, vel127);
    }

    void setHostBpm(float bpm) noexcept { hostBpm_ = std::clamp(bpm, 20.0f, 300.0f); }

    void noteOn(uint8_t note, float velocityNorm) noexcept {
        if (!hasModel_) return;
        const int vel127 = std::clamp(static_cast<int>(std::lround(velocityNorm * 127.0f)), 1, 127);
        const bool anyActive = anyVoiceActive();
        int matchedRegionIdx = -1;
        if (!anyActive) matchedRegionIdx = dispatchRegion(note, vel127, "first");
        if (matchedRegionIdx < 0 && anyActive) matchedRegionIdx = dispatchRegion(note, vel127, "legato");
        if (matchedRegionIdx < 0) matchedRegionIdx = dispatchRegion(note, vel127, "attack");
        if (matchedRegionIdx < 0 && !model_.regions.empty()) matchedRegionIdx = 0;
        startVoice(note, velocityNorm, matchedRegionIdx);
    }

    void noteOff(uint8_t note) noexcept {
        float relVel = 0.5f;
        for (auto& v : voices_) {
            if (v.active && !v.releasing && v.note == note) {
                relVel = v.velocityNorm;
                v.releasing = true;
                v.releaseStartLevel = v.envLevel;
                v.releaseElapsedSec = 0.0f;
            }
        }
        const int vel127 = std::clamp(static_cast<int>(std::lround(relVel * 127.0f)), 1, 127);
        const int matchedRegionIdx = dispatchRegion(note, vel127, "release");
        if (matchedRegionIdx >= 0) startVoice(note, relVel, matchedRegionIdx);
    }

    [[nodiscard]] int getVoiceRegionIndex(size_t voiceIdx) const noexcept {
        if (voiceIdx >= voices_.size()) return -1;
        return voices_[voiceIdx].active ? voices_[voiceIdx].regionIndex : -1;
    }

    [[nodiscard]] bool isVoiceReleasing(size_t voiceIdx) const noexcept {
        return voiceIdx < voices_.size() && voices_[voiceIdx].active && voices_[voiceIdx].releasing;
    }

    [[nodiscard]] bool anyVoiceActive() const noexcept {
        for (const auto& v : voices_) if (v.active) return true;
        return false;
    }

    void startVoice(uint8_t note, float velocityNorm, int matchedRegionIdx) noexcept {
        if (matchedRegionIdx < 0 || static_cast<size_t>(matchedRegionIdx) >= model_.regions.size()) return;
        const int vel127 = std::clamp(static_cast<int>(std::lround(velocityNorm * 127.0f)), 1, 127);
        size_t voiceIdx = 0;
        uint64_t maxAge = 0;
        bool foundFree = false;
        const size_t polyLimit = std::clamp<size_t>(static_cast<size_t>(model_.articulation.polyphony), 1, kMaxExpandedVoices);

        for (size_t i = 0; i < polyLimit; ++i) {
            if (!voices_[i].active) { voiceIdx = i; foundFree = true; break; }
            if (voices_[i].noteAge >= maxAge) { maxAge = voices_[i].noteAge; voiceIdx = i; }
        }
        if (!foundFree && polyLimit > 0 && voiceIdx >= polyLimit) voiceIdx = 0;

        auto& v = voices_[voiceIdx];
        v.active = true;
        v.releasing = false;
        v.note = note;
        v.velocityNorm = std::clamp(velocityNorm, 0.0f, 1.0f);
        v.regionIndex = matchedRegionIdx;
        v.elapsedSec = v.releaseElapsedSec = v.envLevel = 0.0f;
        v.noteAge = ++globalNoteCounter_;
        v.lpStateL = v.lpStateR = 0.0f;
        v.barkFilterL.fill(0.0f);
        v.barkFilterR.fill(0.0f);
        v.loopPos = 0.0f;
        v.loopDir = 1;
        v.loopInit = false;
        v.regionCrossfadeGain = detail::computeRegionCrossfadeGain(model_.regions[static_cast<size_t>(matchedRegionIdx)], note, vel127);

        v.phases.fill(0.0f);
        const auto* spec = resolveSpectrumForRegion(matchedRegionIdx, note, vel127);
        if (spec && !spec->frames.empty()) {
            size_t spliceIdx = 0;
            if (model_.regions[static_cast<size_t>(matchedRegionIdx)].hybridTransient.enabled) {
                spliceIdx = std::min(model_.regions[static_cast<size_t>(matchedRegionIdx)].hybridTransient.spliceFrameIndex, spec->frames.size() - 1);
            }
            const auto& f0Frame = spec->frames[spliceIdx];
            const size_t nPhases = std::min(f0Frame.phases.size(), kMaxPartialsPerVoice);
            for (size_t p = 0; p < nPhases; ++p) v.phases[p] = f0Frame.phases[p];
        }

        const int mg = model_.regions[static_cast<size_t>(matchedRegionIdx)].muteGroup;
        if (mg != 0) {
            for (size_t i = 0; i < voices_.size(); ++i) {
                if (i == voiceIdx) continue;
                auto& o = voices_[i];
                if (!o.active || o.releasing || o.regionIndex < 0 || static_cast<size_t>(o.regionIndex) >= model_.regions.size()) continue;
                if (model_.regions[static_cast<size_t>(o.regionIndex)].muteGroup == mg) {
                    o.releasing = true;
                    o.releaseStartLevel = o.envLevel;
                    o.releaseElapsedSec = 0.0f;
                }
            }
        }
    }

    void allNotesOff() noexcept {
        for (auto& v : voices_) { v.active = false; v.releasing = false; v.envLevel = 0.0f; }
    }

    [[nodiscard]] uint32_t getActiveVoiceCount() const noexcept {
        uint32_t c = 0;
        for (const auto& v : voices_) if (v.active) ++c;
        return c;
    }

    void processStereoAdd(
        float* leftOut, float* rightOut, size_t numSamples,
        float stickMorphX = 0.5f, float stickMorphY = 0.5f, float masterGain = 1.0f
    ) noexcept {
        if (!hasModel_ || numSamples == 0) return;
        const AxionikResonatorShapers shapers = resolveActiveShapers();
        const float cutoffHz = resolveActiveFilterCutoffHz();
        detail::ExpandedRenderParams rp{
            sampleRate_, invSampleRate_, hostBpm_, transientGain_,
            barkAlpha0_, barkAlpha1_, barkAlpha2_, noiseRng_
        };

        for (size_t s = 0; s < numSamples; ++s) {
            float busFL = 0.0f, busFR = 0.0f, busRL = 0.0f, busRR = 0.0f;
            for (auto& v : voices_) {
                if (!v.active) continue;
                const int vel127 = std::clamp(static_cast<int>(std::lround(v.velocityNorm * 127.0f)), 1, 127);
                const bool hasReg = v.regionIndex >= 0 && static_cast<size_t>(v.regionIndex) < model_.regions.size();
                const AxionikRegion* reg = hasReg ? &model_.regions[static_cast<size_t>(v.regionIndex)] : nullptr;
                const AxionikSpectralModel* spec = resolveSpectrumForRegion(v.regionIndex, v.note, vel127);
                detail::renderVoiceSampleQuadImpl(v, model_, spec, reg, shapers, stickMorphX, stickMorphY, rp, busFL, busFR, busRL, busRR);
            }

            const float rearMid = 0.5f * (busRL + busRR);
            const float rearSide = 0.5f * (busRL - busRR);
            decorrelLineL_[decorrelDelayIdx_] = busRL;
            decorrelLineR_[decorrelDelayIdx_] = busRR;
            const size_t readIdx = (decorrelDelayIdx_ + 1) % decorrelLineL_.size();
            decorrelDelayIdx_ = readIdx;

            float stL = busFL + 0.62f * decorrelLineL_[readIdx] + 0.18f * (rearMid + rearSide);
            float stR = busFR + 0.62f * decorrelLineR_[readIdx] + 0.18f * (rearMid - rearSide);

            if (cutoffHz < 19500.0f) {
                const float g = std::clamp(kTwoPi * cutoffHz * invSampleRate_, 0.005f, 0.95f);
                filterLpL_ += g * (stL - filterLpL_);
                filterLpR_ += g * (stR - filterLpR_);
                stL = filterLpL_;
                stR = filterLpR_;
            }

            leftOut[s]  += stL * masterGain;
            rightOut[s] += stR * masterGain;
        }
    }

private:
    double sampleRate_{44100.0};
    float invSampleRate_{1.0f / 44100.0f};
    float hostBpm_{120.0f};
    bool hasModel_{false};
    float transientGain_{1.0f};
    float barkAlpha0_{0.07f}, barkAlpha1_{0.20f}, barkAlpha2_{0.50f};
    uint64_t globalNoteCounter_{0};
    uint32_t rrCounter_{0};
    std::array<std::string, 16> rrGroupKeys_{};
    std::array<uint32_t, 16> rrGroupCounters_{};
    uint32_t noiseRng_{0x13579BDFu};
    float filterLpL_{0.0f}, filterLpR_{0.0f};
    size_t decorrelDelayIdx_{0};
    std::array<float, 320> decorrelLineL_{};
    std::array<float, 320> decorrelLineR_{};
    std::array<detail::ExpandedVoiceState, kMaxExpandedVoices> voices_{};
    AxionikExpandedModelDoc model_{};

    [[nodiscard]] AxionikResonatorShapers resolveActiveShapers() const noexcept {
        for (const auto& r : model_.resynators) if (!r.skippedByAdaptation) return r.shapers;
        return AxionikResonatorShapers{};
    }

    [[nodiscard]] float resolveActiveFilterCutoffHz() const noexcept {
        for (const auto& f : model_.articulation.filters) if (!f.bypass) return std::clamp(f.cutoffHz, 40.0f, 20000.0f);
        return 20000.0f;
    }

    [[nodiscard]] int dispatchRegion(uint8_t note, int vel127, std::string_view triggerMode) noexcept {
        return detail::dispatchRegionImpl(model_, note, vel127, triggerMode, rrGroupKeys_, rrGroupCounters_, rrCounter_);
    }

    [[nodiscard]] const AxionikSpectralSurfaceNode* findNearestSurfaceNode(int note, int vel127) const noexcept {
        return detail::findNearestSurfaceNodeImpl(model_, note, vel127);
    }

    [[nodiscard]] const AxionikSpectralModel* resolveSpectrumForRegion(int regionIdx, int note = 60, int vel127 = 100) const noexcept {
        return detail::resolveSpectrumForRegionImpl(model_, regionIdx, note, vel127);
    }
};

} // namespace abd::axionik::extended
