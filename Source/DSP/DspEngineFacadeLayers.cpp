// ============================================================================
// ABDAxionikVS — DspEngineFacadeLayers.cpp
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
void DspEngineFacade::processVectorSticks(size_t numSamples) {
  stickPlayer_.processBlock(numSamples,
                            [this](uint32_t paramIdx, float rawVal) {
                              store_.setRawValue(paramIdx, rawVal);
                              if (onStickParamChanged_) {
                                onStickParamChanged_(paramIdx, rawVal);
                              }
                            });
}

float DspEngineFacade::updateModulationAndPitch(const float *p,
                                                size_t numSamples) {
  using namespace abd::axionik::ParamIdx;

  // Pitch Bend: clamp semitones to [-48, +48] to avoid exponential overflow
  float pbRange = getSlotRaw(p, SlotIdx::PitchBendRange, PitchBendRange);
  if (pbRange <= 0.0f)
    pbRange = 2.0f;
  float semitones = std::clamp(pitchBendWheel_ * pbRange, -48.0f, 48.0f);
  float pbFactor = std::pow(2.0f, semitones / 12.0f);
  voicePool_.updatePitchBendFactor(pbFactor);

  // Voice allocation and master sound routing
  float rawVoices = store_.getRawValue(SoundNumVoices);
  size_t maxVoices = static_cast<size_t>(
      std::clamp(rawVoices, 1.0f, calibration_.maxPolyphonyVoices));
  voicePool_.setMaxActiveVoices(maxVoices);

  float soundPan = getSlotNorm(p, SlotIdx::SoundPan, SoundPan);
  float soundPanKt = getSlotNorm(p, SlotIdx::SoundPanKeyTrack, SoundPanKeyTrack);
  voicePool_.updateVoicePan(soundPan, soundPanKt);

  float r1VelSw =
      getSlotRaw(p, SlotIdx::R1ModelVelocitySwitch, R1ModelVelocitySwitch) /
      127.0f;
  float r2VelSw =
      getSlotRaw(p, SlotIdx::R2ModelVelocitySwitch, R2ModelVelocitySwitch) /
      127.0f;
  voicePool_.setVelocitySwitchThresholds(r1VelSw, r2VelSw);

  // Resynator enables (si hay un modelo v2 cargado en expandedSynths_[slot], silenciar la ranura v1 en voicePool_ para evitar doble disparo)
  bool r1On = getSlotRaw(p, SlotIdx::R1Switch, R1Switch) > 0.5f;
  bool r2On = getSlotRaw(p, SlotIdx::R2Switch, R2Switch) > 0.5f;
  voicePool_.updateResynatorEnabled(0, r1On && !expandedSynths_[0].hasLoadedModel());
  voicePool_.updateResynatorEnabled(1, r2On && !expandedSynths_[1].hasLoadedModel());

  // Global LFO calculation with symbolic table size
  constexpr auto kNeuronLfoTableSize =
      static_cast<abd::synth::PhaseReal>(abd::dsp::DspNeuronLfoTables::kTableSize);
  bool lfoOn = getSlotRaw(p, SlotIdx::LFOSwitch, LFOSwitch) > 0.5f;
  float globalLfoSignal = 0.0f;
  if (lfoOn) {
    float lfoDepth = getSlotNorm(p, SlotIdx::LFODepth, LFODepth);
    float lfoRateNorm = getSlotNorm(p, SlotIdx::LFORate, LFORate);
    float lfoRateHz = calibration_.lfoMinRateHz + std::clamp(lfoRateNorm, 0.0f, 1.0f) * calibration_.lfoMaxRateSpanHz;
    int lfoWave =
        static_cast<int>(getSlotRaw(p, SlotIdx::LFOWaveForm, LFOWaveForm));
    globalLfoPhase_ += static_cast<abd::synth::PhaseReal>(lfoRateHz) *
                       (kNeuronLfoTableSize / static_cast<abd::synth::PhaseReal>(sampleRate_)) *
                       static_cast<abd::synth::PhaseReal>(numSamples);
    while (globalLfoPhase_ >= kNeuronLfoTableSize) {
      globalLfoPhase_ -= kNeuronLfoTableSize;
    }
    globalLfoSignal = abd::dsp::DspNeuronLfoTables::readInterpolated(
                          lfoWave, static_cast<double>(globalLfoPhase_)) *
                      lfoDepth;
  }
  return globalLfoSignal;
}

void DspEngineFacade::updateResynatorLayers(const float *p,
                                            float globalLfoSignal) {
  using namespace abd::axionik::ParamIdx;

  auto applyLfo = [p, globalLfoSignal, this](float baseVal, size_t lfoSlot, uint32_t lfoParam) noexcept {
    float depth = p ? p[lfoSlot] : (store_.getRawValue(lfoParam) / 64.0f);
    return std::clamp(baseVal + globalLfoSignal * depth * 0.5f, 0.0f, 1.0f);
  };

  // Resynator 1: Layers L1, L2, L3 (con modulación LFO por eje [47,48,57,58,67,68,77,78,87,88,97,98])
  float r1_sc1 = applyLfo(getSlotNorm(p, SlotIdx::R1L1Scape1Value, R1L1Scape1Value), SlotIdx::R1L1Scape1LfoDepth, R1L1Scape1LfoDepth);
  float r1_sc2 = applyLfo(getSlotNorm(p, SlotIdx::R1L1Scape2Value, R1L1Scape2Value), SlotIdx::R1L1Scape2LfoDepth, R1L1Scape2LfoDepth);
  float r1_sp1 = applyLfo(getSlotNorm(p, SlotIdx::R1L1Sphere1Value, R1L1Sphere1Value), SlotIdx::R1L1Sphere1LfoDepth, R1L1Sphere1LfoDepth);
  float r1_sp2 = applyLfo(getSlotNorm(p, SlotIdx::R1L1Sphere2Value, R1L1Sphere2Value), SlotIdx::R1L1Sphere2LfoDepth, R1L1Sphere2LfoDepth);
  voicePool_.updateVoiceLayerParams(0, 0, r1_sc1, r1_sc2, r1_sp1, r1_sp2, 1.0f);

  float r1_l2_sc1 = applyLfo(getSlotNorm(p, SlotIdx::R1L2Scape1Value, R1L2Scape1Value), SlotIdx::R1L2Scape1LfoDepth, R1L2Scape1LfoDepth);
  float r1_l2_sc2 = applyLfo(getSlotNorm(p, SlotIdx::R1L2Scape2Value, R1L2Scape2Value), SlotIdx::R1L2Scape2LfoDepth, R1L2Scape2LfoDepth);
  float r1_l2_sp1 = applyLfo(getSlotNorm(p, SlotIdx::R1L2Sphere1Value, R1L2Sphere1Value), SlotIdx::R1L2Sphere1LfoDepth, R1L2Sphere1LfoDepth);
  float r1_l2_sp2 = applyLfo(getSlotNorm(p, SlotIdx::R1L2Sphere2Value, R1L2Sphere2Value), SlotIdx::R1L2Sphere2LfoDepth, R1L2Sphere2LfoDepth);
  voicePool_.updateVoiceLayerParams(0, 1, r1_l2_sc1, r1_l2_sc2, r1_l2_sp1,
                                    r1_l2_sp2, calibration_.layer2BaseLevel);

  float r1_l3_sc1 = applyLfo(getSlotNorm(p, SlotIdx::R1L3Scape1Value, R1L3Scape1Value), SlotIdx::R1L3Scape1LfoDepth, R1L3Scape1LfoDepth);
  float r1_l3_sc2 = applyLfo(getSlotNorm(p, SlotIdx::R1L3Scape2Value, R1L3Scape2Value), SlotIdx::R1L3Scape2LfoDepth, R1L3Scape2LfoDepth);
  float r1_l3_sp1 = applyLfo(getSlotNorm(p, SlotIdx::R1L3Sphere1Value, R1L3Sphere1Value), SlotIdx::R1L3Sphere1LfoDepth, R1L3Sphere1LfoDepth);
  float r1_l3_sp2 = applyLfo(getSlotNorm(p, SlotIdx::R1L3Sphere2Value, R1L3Sphere2Value), SlotIdx::R1L3Sphere2LfoDepth, R1L3Sphere2LfoDepth);
  voicePool_.updateVoiceLayerParams(0, 2, r1_l3_sc1, r1_l3_sc2, r1_l3_sp1,
                                    r1_l3_sp2, calibration_.layer3BaseLevel);

  // Resynator 2: Layers L1, L2, L3 (con modulación LFO por eje [127,128,137,138,147,148,157,158,167,168,177,178])
  float r2_sc1 = applyLfo(getSlotNorm(p, SlotIdx::R2L1Scape1Value, R2L1Scape1Value), SlotIdx::R2L1Scape1LfoDepth, R2L1Scape1LfoDepth);
  float r2_sc2 = applyLfo(getSlotNorm(p, SlotIdx::R2L1Scape2Value, R2L1Scape2Value), SlotIdx::R2L1Scape2LfoDepth, R2L1Scape2LfoDepth);
  float r2_sp1 = applyLfo(getSlotNorm(p, SlotIdx::R2L1Sphere1Value, R2L1Sphere1Value), SlotIdx::R2L1Sphere1LfoDepth, R2L1Sphere1LfoDepth);
  float r2_sp2 = applyLfo(getSlotNorm(p, SlotIdx::R2L1Sphere2Value, R2L1Sphere2Value), SlotIdx::R2L1Sphere2LfoDepth, R2L1Sphere2LfoDepth);
  voicePool_.updateVoiceLayerParams(1, 0, r2_sc1, r2_sc2, r2_sp1, r2_sp2, 1.0f);

  float r2_l2_sc1 = applyLfo(getSlotNorm(p, SlotIdx::R2L2Scape1Value, R2L2Scape1Value), SlotIdx::R2L2Scape1LfoDepth, R2L2Scape1LfoDepth);
  float r2_l2_sc2 = applyLfo(getSlotNorm(p, SlotIdx::R2L2Scape2Value, R2L2Scape2Value), SlotIdx::R2L2Scape2LfoDepth, R2L2Scape2LfoDepth);
  float r2_l2_sp1 = applyLfo(getSlotNorm(p, SlotIdx::R2L2Sphere1Value, R2L2Sphere1Value), SlotIdx::R2L2Sphere1LfoDepth, R2L2Sphere1LfoDepth);
  float r2_l2_sp2 = applyLfo(getSlotNorm(p, SlotIdx::R2L2Sphere2Value, R2L2Sphere2Value), SlotIdx::R2L2Sphere2LfoDepth, R2L2Sphere2LfoDepth);
  voicePool_.updateVoiceLayerParams(1, 1, r2_l2_sc1, r2_l2_sc2, r2_l2_sp1,
                                    r2_l2_sp2, calibration_.layer2BaseLevel);

  float r2_l3_sc1 = applyLfo(getSlotNorm(p, SlotIdx::R2L3Scape1Value, R2L3Scape1Value), SlotIdx::R2L3Scape1LfoDepth, R2L3Scape1LfoDepth);
  float r2_l3_sc2 = applyLfo(getSlotNorm(p, SlotIdx::R2L3Scape2Value, R2L3Scape2Value), SlotIdx::R2L3Scape2LfoDepth, R2L3Scape2LfoDepth);
  float r2_l3_sp1 = applyLfo(getSlotNorm(p, SlotIdx::R2L3Sphere1Value, R2L3Sphere1Value), SlotIdx::R2L3Sphere1LfoDepth, R2L3Sphere1LfoDepth);
  float r2_l3_sp2 = applyLfo(getSlotNorm(p, SlotIdx::R2L3Sphere2Value, R2L3Sphere2Value), SlotIdx::R2L3Sphere2LfoDepth, R2L3Sphere2LfoDepth);
  voicePool_.updateVoiceLayerParams(1, 2, r2_l3_sc1, r2_l3_sc2, r2_l3_sp1,
                                    r2_l3_sp2, calibration_.layer3BaseLevel);

  // Parset algorithms (desacoplados de R1Type/R2Type UI selector)
  voicePool_.updateVoiceParset(0, r1Parset_);
  voicePool_.updateVoiceParset(1, r2Parset_);

  // Tuning and volume (+ ModelSizeOffset [32], [112], quadratic v^2 volume law [27, 107])
  auto getBipolar = [p, this](size_t slot, uint32_t paramIdx) noexcept -> float {
    return p ? p[slot] : NeuronTranslatorCurves::bipolarRawToUnit(store_.getRawValue(paramIdx));
  };

  int r1Oct = static_cast<int>(getSlotRaw(p, SlotIdx::R1Octave, R1Octave));
  int r1Semi =
      static_cast<int>(std::round(getSlotRaw(p, SlotIdx::R1Semi, R1Semi)));
  float r1PitchLfo = getBipolar(SlotIdx::R1PitchLfoDepth, R1PitchLfoDepth);
  float r1SizeOff = getBipolar(SlotIdx::R1ModelSizeOffset, R1ModelSizeOffset);
  float r1Cents = getSlotRaw(p, SlotIdx::R1Cents, R1Cents) +
                  globalLfoSignal * r1PitchLfo * calibration_.pitchLfoMaxCents +
                  r1SizeOff * calibration_.modelSizeOffsetCents;
  voicePool_.updateVoiceTuning(0, r1Oct, r1Semi, r1Cents);

  float r1AmpLfo = getBipolar(SlotIdx::R1AmpLfoDepth, R1AmpLfoDepth);
  float r1VelDepth = getBipolar(SlotIdx::R1VolumeVelocityDepth, R1VolumeVelocityDepth);
  float r1AmpKt = getBipolar(SlotIdx::R1AmpKeyTrack, R1AmpKeyTrack);
  float r1VolBase = NeuronTranslatorCurves::volumeGainSquared(
      getSlotNorm(p, SlotIdx::R1Volume, R1Volume));
  float r1Vol = std::clamp(r1VolBase * (1.0f + globalLfoSignal * r1AmpLfo * 0.5f),
                           0.0f, 1.5f);
  voicePool_.updateVoiceVolume(0, r1Vol, r1VelDepth, r1AmpKt);

  int r2Oct = static_cast<int>(getSlotRaw(p, SlotIdx::R2Octave, R2Octave));
  int r2Semi =
      static_cast<int>(std::round(getSlotRaw(p, SlotIdx::R2Semi, R2Semi)));
  float r2PitchLfo = getBipolar(SlotIdx::R2PitchLfoDepth, R2PitchLfoDepth);
  float r2SizeOff = getBipolar(SlotIdx::R2ModelSizeOffset, R2ModelSizeOffset);
  float r2Cents = getSlotRaw(p, SlotIdx::R2Cents, R2Cents) +
                  globalLfoSignal * r2PitchLfo * calibration_.pitchLfoMaxCents +
                  r2SizeOff * calibration_.modelSizeOffsetCents;
  voicePool_.updateVoiceTuning(1, r2Oct, r2Semi, r2Cents);

  float r2AmpLfo = getBipolar(SlotIdx::R2AmpLfoDepth, R2AmpLfoDepth);
  float r2VelDepth = getBipolar(SlotIdx::R2VolumeVelocityDepth, R2VolumeVelocityDepth);
  float r2AmpKt = getBipolar(SlotIdx::R2AmpKeyTrack, R2AmpKeyTrack);
  float r2VolBase = NeuronTranslatorCurves::volumeGainSquared(
      getSlotNorm(p, SlotIdx::R2Volume, R2Volume));
  float r2Vol = std::clamp(r2VolBase * (1.0f + globalLfoSignal * r2AmpLfo * 0.5f),
                           0.0f, 1.5f);
  voicePool_.updateVoiceVolume(1, r2Vol, r2VelDepth, r2AmpKt);
}

void DspEngineFacade::updateExpandedResynators(const float* /*p*/) {
  using namespace abd::axionik::ParamIdx;
  if (expandedSynths_[0].hasLoadedModel()) {
    auto shapers1 = expandedSynths_[0].getActiveShapers();
    shapers1.inharmonicityB = store_.getRawValue(R1V2_Stiffness);
    shapers1.entropyRoughness = std::clamp(store_.getRawValue(R1V2_CombNotch), -1.0f, 1.0f);
    shapers1.parity = std::clamp(store_.getRawValue(R1V2_EvenOdd), -1.0f, 1.0f);
    shapers1.hfRollOffDbPerOct = std::clamp(store_.getRawValue(R1V2_SpectralTilt), -24.0f, 0.0f);
    shapers1.formantShiftSt = std::clamp(store_.getRawValue(R1V2_FormantShift), -24.0f, 24.0f);
    shapers1.spectralShiftHz = std::clamp(store_.getRawValue(R1V2_Warp), 0.0f, 1.0f) * 1000.0f;
    shapers1.formantPreserve = std::clamp(store_.getRawValue(R1V2_Purity), 0.0f, 1.0f);
    shapers1.residualMix = std::clamp(store_.getRawValue(R1V2_ResidualScale), 0.0f, 1.0f);
    expandedSynths_[0].setActiveShapers(shapers1);
    expandedSynths_[0].setTransientGain(store_.getRawValue(R1V2_TransientGain));
  }
  if (expandedSynths_[1].hasLoadedModel()) {
    auto shapers2 = expandedSynths_[1].getActiveShapers();
    shapers2.inharmonicityB = store_.getRawValue(R2V2_Stiffness);
    shapers2.entropyRoughness = std::clamp(store_.getRawValue(R2V2_CombNotch), -1.0f, 1.0f);
    shapers2.parity = std::clamp(store_.getRawValue(R2V2_EvenOdd), -1.0f, 1.0f);
    shapers2.hfRollOffDbPerOct = std::clamp(store_.getRawValue(R2V2_SpectralTilt), -24.0f, 0.0f);
    shapers2.formantShiftSt = std::clamp(store_.getRawValue(R2V2_FormantShift), -24.0f, 24.0f);
    shapers2.spectralShiftHz = std::clamp(store_.getRawValue(R2V2_Warp), 0.0f, 1.0f) * 1000.0f;
    shapers2.formantPreserve = std::clamp(store_.getRawValue(R2V2_Purity), 0.0f, 1.0f);
    shapers2.residualMix = std::clamp(store_.getRawValue(R2V2_ResidualScale), 0.0f, 1.0f);
    expandedSynths_[1].setActiveShapers(shapers2);
    expandedSynths_[1].setTransientGain(store_.getRawValue(R2V2_TransientGain));
  }
}

} // namespace abd::axionik
