// ============================================================================
// ABDAxionikVS — DspEngineFacade.cpp
// ============================================================================

#include "DspEngineFacade.h"
#include "AxionikParamIndices.h"
#include "Generated/MidiMapping.gen.h"
#include "NeuronTranslatorCurves.h"
#include <algorithm>
#include <chrono>
#include <cmath>
#include <fstream>
#include <sstream>

namespace abd::axionik {
DspEngineFacade::DspEngineFacade() {
  bridge_ = std::make_unique<ParameterEngineBridge>(store_);
  // Conectar los Resynators v2 (modo expanded) a la entrada de voces del BlockRenderer
  // para que pasen por Blender -> Slicer -> Silver (Filtros + FreqFX + TimeFX) -> Master FX
  blockRenderer_.setExpandedVoiceRenderCallback(
      [this](float* leftAcc, float* rightAcc, size_t blockSize,
             float blenderAmount, int blenderType) {
        const bool exp0 = expandedSynths_[0].hasLoadedModel();
        const bool exp1 = expandedSynths_[1].hasLoadedModel();
        if (!exp0 && !exp1) return;

        using namespace abd::axionik::ParamIdx;
        const float* p = bridge_ ? bridge_->getEffectiveSlots() : nullptr;
        const bool r1On = getSlotRaw(p, SlotIdx::R1Switch, R1Switch) > 0.5f;
        const bool r2On = getSlotRaw(p, SlotIdx::R2Switch, R2Switch) > 0.5f;

        const float morphX1 = getSlotNorm(p, SlotIdx::R1L1Scape1Value, R1L1Scape1Value);
        const float morphY1 = getSlotNorm(p, SlotIdx::R1L1Sphere1Value, R1L1Sphere1Value);
        const float morphX2 = getSlotNorm(p, SlotIdx::R2L1Scape1Value, R2L1Scape1Value);
        const float morphY2 = getSlotNorm(p, SlotIdx::R2L1Sphere1Value, R2L1Sphere1Value);

        // Modulación cruzada espectral cuando ambos Resynators están activos
        if (exp0 && exp1 && r1On && r2On && blenderType == 1 && blockSize <= 128) {
          // Ring Modulation / Cross Modulation: (1-b)*R1 + b*(R1 * R2 * 2.0)
          alignas(16) std::array<float, 128> buf1L{}, buf1R{}, buf2L{}, buf2R{};
          expandedSynths_[0].processStereoAdd(buf1L.data(), buf1R.data(), blockSize, morphX1, morphY1, 1.0f);
          expandedSynths_[1].processStereoAdd(buf2L.data(), buf2R.data(), blockSize, morphX2, morphY2, 1.0f);

          const float b = std::clamp(blenderAmount, 0.0f, 1.0f);
          const float dryGain = 1.0f - b;
          const float crossGain = b * 2.0f;
          for (size_t i = 0; i < blockSize; ++i) {
            leftAcc[i]  += buf1L[i] * dryGain + (buf1L[i] * buf2L[i]) * crossGain;
            rightAcc[i] += buf1R[i] * dryGain + (buf1R[i] * buf2R[i]) * crossGain;
          }
          return;
        }

        // Stereo Split: R1 paneado a la izquierda, R2 paneado a la derecha
        if (exp0 && exp1 && r1On && r2On && blenderType == 2 && blockSize <= 128) {
          alignas(16) std::array<float, 128> buf1L{}, buf1R{}, buf2L{}, buf2R{};
          expandedSynths_[0].processStereoAdd(buf1L.data(), buf1R.data(), blockSize, morphX1, morphY1, 1.0f);
          expandedSynths_[1].processStereoAdd(buf2L.data(), buf2R.data(), blockSize, morphX2, morphY2, 1.0f);

          const float b = std::clamp(blenderAmount, 0.0f, 1.0f);
          const float gain1 = 1.0f - b * 0.5f;
          const float gain2 = 0.5f + b * 0.5f;
          for (size_t i = 0; i < blockSize; ++i) {
            leftAcc[i]  += (buf1L[i] + buf1R[i]) * 0.5f * gain1;
            rightAcc[i] += (buf2L[i] + buf2R[i]) * 0.5f * gain2;
          }
          return;
        }

        // Crossfade lineal estándar (blenderType == 0 o fallback)
        float gainR1 = 1.0f;
        float gainR2 = 1.0f;
        if (exp0 && exp1) {
          gainR1 = 1.0f - std::clamp(blenderAmount, 0.0f, 1.0f);
          gainR2 = std::clamp(blenderAmount, 0.0f, 1.0f);
        }

        if (exp0 && r1On && gainR1 > 1e-5f) {
          expandedSynths_[0].processStereoAdd(leftAcc, rightAcc, blockSize,
                                              morphX1, morphY1, gainR1);
        }
        if (exp1 && r2On && gainR2 > 1e-5f) {
          expandedSynths_[1].processStereoAdd(leftAcc, rightAcc, blockSize,
                                              morphX2, morphY2, gainR2);
        }
      });

  // Inicializar con preset 000 de librería o embebido 000 InitSound y modelo
  // 511 (sinew)
  if (!bankAdapter_.loadPresetBySlot(0, currentPreset_)) {
    currentPreset_ = NeuronSound::getEmbeddedInitPreset();
  }
  bankAdapter_.initDefaultModelsAndPresets(bridge_->getEngineState(), store_);
  applyPreset(currentPreset_);
  const bool isPlus = (engineProfile_.generation == "plus" || engineProfile_.generation == "classic-enhanced");
  const bool isExpanded = (engineProfile_.generation == "expanded" || engineProfile_.generation == "extended");
  voicePool_.setUsePlusFilter(isPlus);
  blockRenderer_.setUsePlusRack(isPlus);
  blockRenderer_.setUseExpandedRack(isExpanded);
}

DspEngineFacade::~DspEngineFacade() = default;

void DspEngineFacade::prepare(double sampleRate, size_t maxBlockSize) {
  sampleRate_ = sampleRate > 0.0 ? sampleRate : kLegacyBaseSampleRate;
  maxBlockSize_ = maxBlockSize > 0 ? maxBlockSize : 512;
  antiPopTotalSamples_ = std::max(
      size_t(1), static_cast<size_t>(
                     sampleRate_ * kAntiPopRampSeconds)); // 2ms rampa anti-pops
  voicePool_.setSampleRate(sampleRate_);
  blockRenderer_.prepare(sampleRate_, maxBlockSize_);
  const bool isPlus = (engineProfile_.generation == "plus" || engineProfile_.generation == "classic-enhanced");
  const bool isExpanded = (engineProfile_.generation == "expanded" || engineProfile_.generation == "extended");
  voicePool_.setUsePlusFilter(isPlus);
  blockRenderer_.setUsePlusRack(isPlus);
  blockRenderer_.setUseExpandedRack(isExpanded);
  stickPlayer_.prepare(sampleRate_);
  stickPlayer_.setControlMapping({
      ParamIdx::R1L1Scape1Value, ParamIdx::R1L1Scape2Value,
      ParamIdx::R1L1Sphere1Value, ParamIdx::R1L1Sphere2Value,
      ParamIdx::R2L1Scape1Value, ParamIdx::R2L1Scape2Value,
      ParamIdx::R2L1Sphere1Value, ParamIdx::R2L1Sphere2Value
  });
  expandedSynths_[0].prepare(sampleRate_, maxBlockSize_);
  expandedSynths_[1].prepare(sampleRate_, maxBlockSize_);
  syncCalibrationToSubsystems();
}

void DspEngineFacade::reset() {
  voicePool_.reset();
  blockRenderer_.reset();
  stickPlayer_.reset();
  expandedSynths_[0].reset();
  expandedSynths_[1].reset();
  activeVoices_ = 0;
}

void DspEngineFacade::noteOn(uint8_t note, float velocity) {
  sustainedNotes_[note] = false;
  const bool exp0 = expandedSynths_[0].hasLoadedModel();
  const bool exp1 = expandedSynths_[1].hasLoadedModel();

  if (exp0) {
    expandedSynths_[0].noteOn(note, velocity);
  }
  if (exp1) {
    expandedSynths_[1].noteOn(note, velocity);
  }
  if (!exp0 || !exp1) {
    const float *p = bridge_ ? bridge_->getEffectiveSlots() : nullptr;
    updateEnvelopes(p);
    const auto &r1Zone = bankAdapter_.getZone(0, note);
    const auto &r2Zone = bankAdapter_.getZone(1, note);
    voicePool_.noteOn(note, velocity, r1Zone, r2Zone, 1.0f);
  }

  activeVoices_ = voicePool_.getActiveVoiceCount() +
                  expandedSynths_[0].getActiveVoiceCount() +
                  expandedSynths_[1].getActiveVoiceCount();

  if (stickPlayer_.hasEvents() &&
      (!stickPlayer_.isPlaying() || activeVoices_ <= 1)) {
    stickPlayer_.trigger();
  }
}

void DspEngineFacade::noteOff(uint8_t note) {
  if (sustainPedalDown_) {
    sustainedNotes_[note] = true;
    return;
  }
  voicePool_.noteOff(note);
  expandedSynths_[0].noteOff(note);
  expandedSynths_[1].noteOff(note);
  activeVoices_ = voicePool_.getActiveVoiceCount() +
                  expandedSynths_[0].getActiveVoiceCount() +
                  expandedSynths_[1].getActiveVoiceCount();
}

void DspEngineFacade::setSustainPedal(bool isDown) {
  if (sustainPedalDown_ == isDown) return;
  sustainPedalDown_ = isDown;
  if (!sustainPedalDown_) {
    for (size_t n = 0; n < 128; ++n) {
      if (sustainedNotes_[n]) {
        voicePool_.noteOff(static_cast<uint8_t>(n));
        expandedSynths_[0].noteOff(static_cast<uint8_t>(n));
        expandedSynths_[1].noteOff(static_cast<uint8_t>(n));
        sustainedNotes_[n] = false;
      }
    }
    activeVoices_ = voicePool_.getActiveVoiceCount() +
                    expandedSynths_[0].getActiveVoiceCount() +
                    expandedSynths_[1].getActiveVoiceCount();
  }
}

void DspEngineFacade::handleFootSwitch(bool down) {
  if (!down) return;
  using namespace abd::axionik::ParamIdx;
  int dest = static_cast<int>(store_.getRawValue(FootSwitchDest));
  switch (dest) {
    case 1: store_.setRawValue(LFOSwitch, store_.getRawValue(LFOSwitch) > 0.5f ? 0.0f : 1.0f); break;
    case 2: store_.setRawValue(R1Switch, store_.getRawValue(R1Switch) > 0.5f ? 0.0f : 1.0f); break;
    case 3: store_.setRawValue(R2Switch, store_.getRawValue(R2Switch) > 0.5f ? 0.0f : 1.0f); break;
    case 4: store_.setRawValue(SilverSwitch, store_.getRawValue(SilverSwitch) > 0.5f ? 0.0f : 1.0f); break;
    case 5: store_.setRawValue(FreqFXSwitch, store_.getRawValue(FreqFXSwitch) > 0.5f ? 0.0f : 1.0f); break;
    case 6: store_.setRawValue(TimeFXSwitch, store_.getRawValue(TimeFXSwitch) > 0.5f ? 0.0f : 1.0f); break;
    case 7: store_.setRawValue(SoundMFXSwitch, store_.getRawValue(SoundMFXSwitch) > 0.5f ? 0.0f : 1.0f); break;
    case 8: store_.setRawValue(SoundMFXDelaySwitch, store_.getRawValue(SoundMFXDelaySwitch) > 0.5f ? 0.0f : 1.0f); break;
    case 9: store_.setRawValue(SoundMFXReverbSwitch, store_.getRawValue(SoundMFXReverbSwitch) > 0.5f ? 0.0f : 1.0f); break;
    default: break;
  }
}

void DspEngineFacade::allNotesOff() {
  sustainPedalDown_ = false;
  sustainedNotes_.fill(false);
  voicePool_.allNotesOff();
  expandedSynths_[0].allNotesOff();
  expandedSynths_[1].allNotesOff();
  stickPlayer_.stop();
  activeVoices_ = 0;
}

void DspEngineFacade::setParam(uint32_t index, float rawValue) {
  store_.setRawValue(index, rawValue);
}

void DspEngineFacade::setParamNormalized(uint32_t index,
                                         float normalizedValue) {
  store_.setNormalizedValue(index, normalizedValue);
}
void DspEngineFacade::setModulationSource(int sourceIndex, float normalizedVal) noexcept {
  if (sourceIndex >= 0 && sourceIndex < 6) {
    float clamped = std::clamp(normalizedVal, 0.0f, 1.0f);
    modControllers_[sourceIndex] = clamped;
    if (bridge_) bridge_->setModulationSource(static_cast<size_t>(sourceIndex), clamped);
  }
}

void DspEngineFacade::setPitchBend(float normalizedBipolar) noexcept {
  pitchBendWheel_ = std::clamp(normalizedBipolar, -1.0f, 1.0f);
}

void DspEngineFacade::setOracleClipToZeroMode(bool enabled) noexcept {
  calibration_.oracleClipToZeroMode = enabled ? 1.0f : 0.0f;
  blockRenderer_.setOracleClipToZeroMode(enabled);
}

void DspEngineFacade::setMasterVolume(float vol) noexcept {
  masterVolume_ = std::clamp(vol, 0.0f, 2.0f);
  calibration_.masterVolume = masterVolume_;
}

bool DspEngineFacade::setCalibrationParam(std::string_view id, float value) noexcept {
  if (!calibration_.setValue(id, value)) return false;
  syncCalibrationToSubsystems();
  return true;
}

bool DspEngineFacade::resetCalibrationParam(std::string_view id) noexcept {
  if (!calibration_.resetParam(id)) return false;
  syncCalibrationToSubsystems();
  return true;
}

void DspEngineFacade::resetAllCalibrationParams() noexcept {
  calibration_.resetAll();
  syncCalibrationToSubsystems();
}

void DspEngineFacade::syncCalibrationToSubsystems() noexcept {
  masterVolume_ = std::clamp(calibration_.masterVolume, 0.0f, 2.0f);
  antiPopTotalSamples_ = static_cast<size_t>(
      std::max(0.0, sampleRate_ * static_cast<double>(calibration_.antiPopRampMs) * 0.001));
  voicePool_.setCalibrationConfig(calibration_);
  blockRenderer_.setCalibrationConfig(calibration_);
}

} // namespace abd::axionik
