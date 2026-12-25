// ============================================================================
// ABDAxionikVS — DspEngineFacade.h
// Fachada desacoplada del motor DSP de ABDAxionikVS (JUCE-free, C++20)
// ============================================================================

#pragma once

#include <cstdint>
#include <cstddef>
#include <memory>
#include <filesystem>
#include <functional>
#include "DspTypes.h"
#include "DspEngineFacadeTypes.h"
#include "AxionikCalibrationConfig.h"
#include "State/SndDatStore.h"
#include "ParameterEngineBridge.h"
#include "NeuronBankAdapter.h"
#include "VoicePool.h"
#include "BlockRenderer.h"
#include <SynthCore/EngineTypes.h>
#include "FlatParamStore.h"
#include "Extended/AxionikExpandedSynthesizer.h"
#ifndef ABDAXIONIKVS_FX_PROFILE
#ifdef AXIONIK_TARGET_MODEL
#define ABDAXIONIKVS_FX_PROFILE AXIONIK_TARGET_MODEL
#else
#define ABDAXIONIKVS_FX_PROFILE 2
#endif
#endif
#ifndef ABDAXIONIKVS_DISABLE_SCOPE
#include <Scope/Source/Core/ScopeTap.h>
#endif

namespace abd::axionik {

class DspEngineFacade {
public:
    DspEngineFacade();
    ~DspEngineFacade();

    DspEngineFacade(const DspEngineFacade&) = delete;
    DspEngineFacade& operator=(const DspEngineFacade&) = delete;

    void prepare(double sampleRate, size_t maxBlockSize);
    void reset();
    void resetModulationPhase() noexcept;

    void noteOn(uint8_t note, float velocity);
    void noteOff(uint8_t note);
    void allNotesOff();

    void setSustainPedal(bool isDown);
    [[nodiscard]] bool isSustainPedalDown() const noexcept { return sustainPedalDown_; }
    void handleFootSwitch(bool down);

    void setResynatorParset(int slot, int parset) noexcept {
        if (slot == 0) r1Parset_ = std::clamp(parset, 0, 9);
        else if (slot == 1) r2Parset_ = std::clamp(parset, 0, 9);
    }
    [[nodiscard]] int getResynatorParset(int slot) const noexcept {
        if (slot == 0) return r1Parset_;
        if (slot == 1) return r2Parset_;
        return 0;
    }

    void setParam(uint32_t index, float rawValue);
    void setParamNormalized(uint32_t index, float normalizedValue);

    bool loadModel(int slot, const std::filesystem::path& modelFolder);
    bool loadModelBySlot(int slot, int modelIndex);

    void setEngineCapabilityProfile(const extended::AxionikEngineCapabilityProfile& profile) noexcept {
        engineProfile_ = profile;
    }
    [[nodiscard]] const extended::AxionikEngineCapabilityProfile& getEngineCapabilityProfile() const noexcept {
        return engineProfile_;
    }

    [[nodiscard]] static constexpr std::string_view getCompileTargetMode() noexcept {
#if AXIONIK_TARGET_MODEL == 0
        return "classic";
#elif AXIONIK_TARGET_MODEL == 1
        return "plus";
#else
        return "expanded";
#endif
    }

    bool setEngineMode(std::string_view modeStr) noexcept;
    [[nodiscard]] std::string_view getEngineMode() const noexcept { return engineProfile_.generation; }

    bool loadExpandedModelFromJson(int slot, std::string_view jsonText, extended::AxionikExpandedPreflightReport* outReport = nullptr);
    bool loadExpandedModelFromLegacyNmModelJson(int slot, std::string_view nmmodelJson, std::string_view extendedMapJson = {}, extended::AxionikExpandedPreflightReport* outReport = nullptr);
    bool loadExpandedModelFolder(int slot, const std::filesystem::path& folderOrCapsulePath, extended::AxionikExpandedPreflightReport* outReport = nullptr);
    bool loadExpandedModelBySlug(int slot, const std::string& slug, extended::AxionikExpandedPreflightReport* outReport = nullptr);

    void setNeuronDbPath(const std::filesystem::path& path) { bankAdapter_.setNeuronDbPath(path); }
    void setAxionikDbPath(const std::filesystem::path& path) { bankAdapter_.setAxionikDbPath(path); }

    [[nodiscard]] const extended::AxionikExpandedPreflightReport& getLastExpandedPreflightReport(int slot) const noexcept {
        return lastExpandedReports_[(slot == 1) ? 1 : 0];
    }
    [[nodiscard]] bool hasExpandedModelLoaded(int slot) const noexcept;
    [[nodiscard]] const extended::AxionikExpandedModelDoc* getExpandedModelDoc(int slot) const noexcept;
    [[nodiscard]] extended::AxionikResonatorShapers getActiveResonatorShapers(int slot) const noexcept;
    bool setActiveResonatorShapers(int slot, const extended::AxionikResonatorShapers& shapers) noexcept;

    using ExpandedFxParams = abd::axionik::ExpandedFxParams;
    [[nodiscard]] const ExpandedFxParams& getExpandedFxParams() const noexcept { return expFxParams_; }

    [[nodiscard]] int getExpandedVoiceRegionIndex(int slot, size_t voiceIdx) const noexcept;
    [[nodiscard]] bool isExpandedVoiceReleasing(int slot, size_t voiceIdx) const noexcept;
    [[nodiscard]] uint32_t getActiveVoices() const noexcept { return voicePool_.getActiveVoiceCount(); }

    bool loadPreset(const std::filesystem::path& soundFolder);
    bool loadPresetFromScript(const std::string& scriptText);
    bool loadPresetBySlot(int slot);
    bool applyPreset(const SoundPreset& preset);

    [[nodiscard]] const SoundPreset& getCurrentPreset() const noexcept { return currentPreset_; }
    void bindFlatParamStore(FlatParamStore* store, bool syncImmediately = true);

    void processBlock(abd::synth::AudioBlockView audio, const abd::synth::MidiEvent* midiEvents, int numMidiEvents);
    void process(float* leftChannel, float* rightChannel, size_t numSamples);

    using DiagnosticTonePoint = abd::axionik::FacadeDiagnosticTonePoint;
    void setDiagnosticTone(int point, float freqHz = 440.0f, float level = 0.25f) noexcept;
    [[nodiscard]] int getDiagnosticTonePoint() const noexcept;

#ifndef ABDAXIONIKVS_DISABLE_SCOPE
    [[nodiscard]] abd::scope::ScopeTap& getScopeTapMaster() noexcept { return scopeTapMaster_; }
    [[nodiscard]] const abd::scope::ScopeTap& getScopeTapMaster() const noexcept { return scopeTapMaster_; }
#endif

    [[nodiscard]] Telemetry getTelemetry() const noexcept;
    [[nodiscard]] SndDatStore& getStore() noexcept { return store_; }
    [[nodiscard]] const SndDatStore& getStore() const noexcept { return store_; }
    [[nodiscard]] NeuronBankAdapter& getBankAdapter() noexcept { return bankAdapter_; }

    void setOnStickParamChanged(std::function<void(uint32_t, float)> callback) {
        onStickParamChanged_ = std::move(callback);
    }
    [[nodiscard]] StickPlayer& getStickPlayer() noexcept { return stickPlayer_; }
    [[nodiscard]] const StickPlayer& getStickPlayer() const noexcept { return stickPlayer_; }

    [[nodiscard]] uint32_t* getEngineState() noexcept { return bridge_ ? bridge_->getEngineState() : nullptr; }
    [[nodiscard]] const uint32_t* getEngineState() const noexcept { return bridge_ ? bridge_->getEngineState() : nullptr; }
    [[nodiscard]] ParameterEngineBridge* getBridge() noexcept { return bridge_.get(); }
    [[nodiscard]] const ParameterEngineBridge* getBridge() const noexcept { return bridge_.get(); }

    void setModulationSource(int sourceIndex, float normalizedVal) noexcept;
    void setPitchBend(float normalizedBipolar) noexcept;
    void setOracleClipToZeroMode(bool enabled) noexcept;
    void setMasterVolume(float vol) noexcept;
    [[nodiscard]] float getMasterVolume() const noexcept { return masterVolume_; }

    [[nodiscard]] const ::axionik::dsp::AxionikCalibrationConfig& getCalibrationConfig() const noexcept { return calibration_; }
    bool setCalibrationParam(std::string_view id, float value) noexcept;
    bool resetCalibrationParam(std::string_view id) noexcept;
    void resetAllCalibrationParams() noexcept;

private:
    [[nodiscard]] inline float getSlotRaw(const float* p, size_t slotIdx, uint32_t paramIdx) const noexcept {
        return p ? p[slotIdx] : store_.getRawValue(paramIdx);
    }
    [[nodiscard]] inline float getSlotNorm(const float* p, size_t slotIdx, uint32_t paramIdx) const noexcept {
        return p ? p[slotIdx] : store_.getNormalizedValue(paramIdx);
    }

    using RenderBlockParams = abd::axionik::FacadeRenderBlockParams;

    void processVectorSticks(size_t numSamples);
    float updateModulationAndPitch(const float* p, size_t numSamples);
    void updateResynatorLayers(const float* p, float globalLfoSignal);
    void updateExpandedResynators(const float* p);
    void updateEnvelopes(const float* p);
    RenderBlockParams updateSilverAndMasterFx(const float* p, float globalLfoSignal);
    void updateTimeAndMasterFx(const float* p, bool silverSwitchOn);
    void applyAntiPop(float* leftChannel, float* rightChannel, size_t numSamples);
    void updatePeaksAndTelemetry(const float* leftChannel, const float* rightChannel, size_t numSamples, float instantLoad);
    void syncCalibrationToSubsystems() noexcept;

    ::axionik::dsp::AxionikCalibrationConfig calibration_{};
    double sampleRate_{kLegacyBaseSampleRate};
    size_t maxBlockSize_{512};
    uint32_t activeVoices_{0};
    float cpuUsage_{0.0f};
    float peakL_{0.0f}, peakR_{0.0f};
    abd::synth::PhaseReal globalLfoPhase_{static_cast<abd::synth::PhaseReal>(0.0)};
    float masterVolume_{0.85f};
    std::array<float, 6> modControllers_{};
    float pitchBendWheel_{0.0f};
    bool sustainPedalDown_{false};
    std::array<bool, 128> sustainedNotes_{};
    int r1Parset_{0}, r2Parset_{0};
    size_t antiPopTotalSamples_{kDefaultAntiPopSamples};
    size_t antiPopRemaining_{0};

    SndDatStore store_;
    SoundPreset currentPreset_;
    StickPlayer stickPlayer_;
    std::function<void(uint32_t, float)> onStickParamChanged_;
    std::unique_ptr<ParameterEngineBridge> bridge_;
    NeuronBankAdapter bankAdapter_;
    VoicePool voicePool_;
    BlockRenderer blockRenderer_;

    FlatParamStore* boundFlatStore_{nullptr};
    std::array<float, kNumTotalParameters> flatStoreLastApplied_{};

#if ABDAXIONIKVS_FX_PROFILE == 0
    extended::AxionikEngineCapabilityProfile engineProfile_{extended::AxionikEngineCapabilityProfile::makeClassic()};
#elif ABDAXIONIKVS_FX_PROFILE == 1
    extended::AxionikEngineCapabilityProfile engineProfile_{extended::AxionikEngineCapabilityProfile::makePlus()};
#else
    extended::AxionikEngineCapabilityProfile engineProfile_{extended::AxionikEngineCapabilityProfile::makeForCompileTarget()};
#endif
    std::array<extended::AxionikExpandedSynthesizer, 2> expandedSynths_{};
    std::array<extended::AxionikExpandedPreflightReport, 2> lastExpandedReports_{};
    ExpandedFxParams expFxParams_{};

    std::atomic<DiagnosticTonePoint> diagTonePoint_{DiagnosticTonePoint::Disabled};
    std::atomic<float> diagToneFreq_{440.0f};
    std::atomic<float> diagToneLevel_{0.25f};
    abd::synth::PhaseReal diagTonePhase_{static_cast<abd::synth::PhaseReal>(0.0)};

#ifndef ABDAXIONIKVS_DISABLE_SCOPE
    abd::scope::ScopeTap scopeTapMaster_{"Master Output", abd::scope::ScopeTapType::StereoAudio, 4096, "master_output"};
#endif
};

using SynthEngineCore = DspEngineFacade;

} // namespace abd::axionik
