// ============================================================================
// ABDAxionikVS — DspEngineFacadeSilverFxA.cpp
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
DspEngineFacade::RenderBlockParams
DspEngineFacade::updateSilverAndMasterFx(const float *p,
                                         float globalLfoSignal) {
  using namespace abd::axionik::ParamIdx;
  RenderBlockParams params;

  // Blender & Slicer routing
  float blenderLfoMod = p ? p[SlotIdx::BlenderLfoDepth]
                          : (store_.getRawValue(BlenderLfoDepth) / 64.0f);
  // BlenderAmount es SymBipolar [-64..63]: su centro fisico (raw 0) tiene que caer
  // en 0.5 exacto. Con (raw + 64) / 127 el centro quedaba en 64/127 = 0.50394, que
  // desplaza el blender media muesca y no coincide con lo que el host automatiza
  // (PluginProcessor usa rawToNormalized). Se usa la misma curva SymBipolar del
  // diccionario: cada mitad recorre medio rango contra su propio extremo.
  float blenderBase =
      p ? p[SlotIdx::BlenderAmount]
        : rawToNormalized(BlenderAmount, store_.getRawValue(BlenderAmount));
  params.blenderNorm = std::clamp(
      blenderBase + globalLfoSignal * blenderLfoMod * 0.5f, 0.0f, 1.0f);
  params.blenderType =
      static_cast<int>(getSlotRaw(p, SlotIdx::BlenderType, BlenderType));

  params.slicerType = static_cast<int>(
      getSlotRaw(p, SlotIdx::SlicerSwitchType, SlicerSwitchType));
  params.slicerDepth =
      p ? p[SlotIdx::SlicerDepth]
        : std::clamp(store_.getRawValue(SlicerDepth) / 127.0f, 0.0f, 1.0f);
  float slicerRateNorm =
      p ? p[SlotIdx::SlicerRate]
        : std::clamp(store_.getRawValue(SlicerRate) / 200.0f, 0.0f, 1.0f);
  params.slicerRateHz = std::clamp(slicerRateNorm * 20.0f, 0.05f, 20.0f);
  params.slicerWave =
      static_cast<int>(getSlotRaw(p, SlotIdx::SlicerWaveForm, SlicerWaveForm));

  // Silver Rack: Filter section
  float filterLfoMod = p ? p[SlotIdx::FilterLfoDepth]
                         : (store_.getRawValue(FilterLfoDepth) / 64.0f);
  float filterFreqBase =
      p ? p[SlotIdx::FilterFreq]
        : std::clamp(store_.getRawValue(FilterFreq) / 127.0f, 0.0f, 1.0f);
  float filterFreqNorm = std::clamp(
      filterFreqBase + globalLfoSignal * filterLfoMod * 0.5f, 0.0f, 1.0f);
  params.cutoffHz =
      std::clamp(calibration_.filterMinCutoffHz * std::pow(calibration_.filterCutoffExpRatio, filterFreqNorm), 5.0f, 20000.0f);

  float filterResoNorm =
      p ? p[SlotIdx::FilterReso]
        : std::clamp(store_.getRawValue(FilterReso) / 127.0f, 0.0f, 1.0f);
  params.resonance = std::clamp(filterResoNorm * calibration_.filterMaxResonance, 0.0f, 1.0f);

  bool silverSwitchOn =
      getSlotRaw(p, SlotIdx::SilverSwitch, SilverSwitch) > 0.5f;
  params.filterType =
      silverSwitchOn
          ? static_cast<int>(getSlotRaw(p, SlotIdx::FilterType, FilterType))
          : -1;

  const float silverL1Gate = NeuronTranslatorCurves::contourShaperGate(
      getSlotRaw(p, SlotIdx::SilverL1Contour, SilverL1Contour));
  const float rawFilterEnvDepth = p
      ? p[SlotIdx::FilterEnvDepth]
      : NeuronTranslatorCurves::bipolarRawToUnit(store_.getRawValue(FilterEnvDepth));
  params.filterEnvDepth = rawFilterEnvDepth * silverL1Gate;
  params.filterKeyTrack =
      (p ? p[SlotIdx::FilterKeyTrack]
         : NeuronTranslatorCurves::bipolarRawToUnit(store_.getRawValue(FilterKeyTrack))) *
      64.0f;
  params.filterVelDepth =
      (p ? p[SlotIdx::FilterCutoffVelocityDepth]
         : NeuronTranslatorCurves::bipolarRawToUnit(store_.getRawValue(FilterCutoffVelocityDepth))) *
      64.0f;

  auto &silver = blockRenderer_.getSilverRack();
#if ABDAXIONIKVS_FX_PROFILE >= 1
  auto &plus = blockRenderer_.getPlusRack();
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
  auto &expRack = blockRenderer_.getExpandedRack();
  const bool isExpanded = (engineProfile_.generation == "expanded" || engineProfile_.generation == "extended");

  // Expanded Multi-FX parameters (Ola 4 & Ola 5 contract [463..478])
  expFxParams_.freqFxAlg = static_cast<int>(store_.getRawValue(Exp_FreqFXAlg));
  expFxParams_.freqFxMacros[0] = store_.getRawValue(Exp_FreqFXMacro1);
  expFxParams_.freqFxMacros[1] = store_.getRawValue(Exp_FreqFXMacro2);
  expFxParams_.freqFxMacros[2] = store_.getRawValue(Exp_FreqFXMacro3);
  expFxParams_.freqFxMacros[3] = store_.getRawValue(Exp_FreqFXMacro4);

  expFxParams_.timeFxAlg = static_cast<int>(store_.getRawValue(Exp_TimeFXAlg));
  expFxParams_.timeFxMacros[0] = store_.getRawValue(Exp_TimeFXMacro1);
  expFxParams_.timeFxMacros[1] = store_.getRawValue(Exp_TimeFXMacro2);
  expFxParams_.timeFxMacros[2] = store_.getRawValue(Exp_TimeFXMacro3);
  expFxParams_.timeFxMacros[3] = store_.getRawValue(Exp_TimeFXMacro4);

  expFxParams_.masterDelayAlg = static_cast<int>(store_.getRawValue(Exp_MasterDelayAlg));
  expFxParams_.masterRevAlg = static_cast<int>(store_.getRawValue(Exp_MasterRevAlg));
  expFxParams_.masterFxMacros[0] = store_.getRawValue(Exp_MasterFXMacro1);
  expFxParams_.masterFxMacros[1] = store_.getRawValue(Exp_MasterFXMacro2);
  expFxParams_.masterFxMacros[2] = store_.getRawValue(Exp_MasterFXMacro3);
  expFxParams_.masterFxMacros[3] = store_.getRawValue(Exp_MasterFXMacro4);
#endif

  // FreqFX
  bool freqFxOn = silverSwitchOn &&
                  (getSlotRaw(p, SlotIdx::FreqFXSwitch, FreqFXSwitch) > 0.5f);
  silver.getFreqFX().setEnabled(freqFxOn);
  int freqFxAlgo =
      static_cast<int>(getSlotRaw(p, SlotIdx::CurFreqFX, CurFreqFX));
  silver.getFreqFX().setAlgorithm(freqFxAlgo);
#if ABDAXIONIKVS_FX_PROFILE >= 1
  plus.getFreqFX().setEnabled(freqFxOn);
  plus.getFreqFX().setAlgorithm(freqFxAlgo);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
  expRack.getFreqFX().setEnabled(freqFxOn);
  int activeExpFreqAlgo = isExpanded ? expFxParams_.freqFxAlg : freqFxAlgo;
  expRack.getFreqFX().setAlgorithm(activeExpFreqAlgo);
  expRack.getFreqFX().setExpandedMacros(
      expFxParams_.freqFxMacros[0],
      expFxParams_.freqFxMacros[1],
      expFxParams_.freqFxMacros[2],
      expFxParams_.freqFxMacros[3]);
#endif

  if (freqFxAlgo == 0) { // EQ 4-Band & Compressor
    silver.getFreqFX().setEQParams(
        store_.getRawValue(EQ_Switch) > 0.5f,
        store_.getRawValue(EQ_LowShelfSwitch) > 0.5f,
        store_.getRawValue(EQ_LowShelfGain),
        store_.getNormalizedValue(EQ_LowShelfFreq),
        store_.getNormalizedValue(EQ_LowShelfSlope),
        store_.getRawValue(EQ_Band1Switch) > 0.5f,
        store_.getRawValue(EQ_Band1Gain),
        store_.getNormalizedValue(EQ_Band1Freq),
        store_.getNormalizedValue(EQ_Band1Q),
        store_.getRawValue(EQ_Band2Switch) > 0.5f,
        store_.getRawValue(EQ_Band2Gain),
        store_.getNormalizedValue(EQ_Band2Freq),
        store_.getNormalizedValue(EQ_Band2Q),
        store_.getRawValue(EQ_HighShelfSwitch) > 0.5f,
        store_.getRawValue(EQ_HighShelfGain),
        store_.getNormalizedValue(EQ_HighShelfFreq),
        store_.getNormalizedValue(EQ_HighShelfSlope));
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getFreqFX().setEQParams(
        store_.getRawValue(EQ_Switch) > 0.5f,
        store_.getRawValue(EQ_LowShelfSwitch) > 0.5f,
        store_.getRawValue(EQ_LowShelfGain),
        store_.getNormalizedValue(EQ_LowShelfFreq),
        store_.getNormalizedValue(EQ_LowShelfSlope),
        store_.getRawValue(EQ_Band1Switch) > 0.5f,
        store_.getRawValue(EQ_Band1Gain),
        store_.getNormalizedValue(EQ_Band1Freq),
        store_.getNormalizedValue(EQ_Band1Q),
        store_.getRawValue(EQ_Band2Switch) > 0.5f,
        store_.getRawValue(EQ_Band2Gain),
        store_.getNormalizedValue(EQ_Band2Freq),
        store_.getNormalizedValue(EQ_Band2Q),
        store_.getRawValue(EQ_HighShelfSwitch) > 0.5f,
        store_.getRawValue(EQ_HighShelfGain),
        store_.getNormalizedValue(EQ_HighShelfFreq),
        store_.getNormalizedValue(EQ_HighShelfSlope));
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getFreqFX().getPlusFreqFX().setEQParams(
        store_.getRawValue(EQ_Switch) > 0.5f,
        store_.getRawValue(EQ_LowShelfSwitch) > 0.5f,
        store_.getRawValue(EQ_LowShelfGain),
        store_.getNormalizedValue(EQ_LowShelfFreq),
        store_.getNormalizedValue(EQ_LowShelfSlope),
        store_.getRawValue(EQ_Band1Switch) > 0.5f,
        store_.getRawValue(EQ_Band1Gain),
        store_.getNormalizedValue(EQ_Band1Freq),
        store_.getNormalizedValue(EQ_Band1Q),
        store_.getRawValue(EQ_Band2Switch) > 0.5f,
        store_.getRawValue(EQ_Band2Gain),
        store_.getNormalizedValue(EQ_Band2Freq),
        store_.getNormalizedValue(EQ_Band2Q),
        store_.getRawValue(EQ_HighShelfSwitch) > 0.5f,
        store_.getRawValue(EQ_HighShelfGain),
        store_.getNormalizedValue(EQ_HighShelfFreq),
        store_.getNormalizedValue(EQ_HighShelfSlope));
#endif
    silver.getFreqFX().setCompressorParams(
        store_.getRawValue(CR_Switch) > 0.5f, store_.getRawValue(CR_Threshold),
        store_.getRawValue(CR_OutGain),
        store_.getNormalizedValue(CR_Responsiveness));
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getFreqFX().setCompressorParams(
        store_.getRawValue(CR_Switch) > 0.5f, store_.getRawValue(CR_Threshold),
        store_.getRawValue(CR_OutGain),
        store_.getNormalizedValue(CR_Responsiveness));
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getFreqFX().getPlusFreqFX().setCompressorParams(
        store_.getRawValue(CR_Switch) > 0.5f, store_.getRawValue(CR_Threshold),
        store_.getRawValue(CR_OutGain),
        store_.getNormalizedValue(CR_Responsiveness));
#endif
  } else if (freqFxAlgo == 1) { // Distortion
    float inGain = getSlotNorm(p, SlotIdx::DS_InGain, DS_InGain);
    float preFilt = getSlotNorm(p, SlotIdx::DS_PreFilter, DS_PreFilter);
    int curve = static_cast<int>(getSlotRaw(p, SlotIdx::DS_ClipCurveType, DS_ClipCurveType));
    float outGain = getSlotNorm(p, SlotIdx::DS_OutGain, DS_OutGain);
    silver.getFreqFX().setDistortionParams(inGain, preFilt, curve, outGain);
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getFreqFX().setDistortionParams(inGain, preFilt, curve, outGain);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getFreqFX().getPlusFreqFX().setDistortionParams(inGain, preFilt, curve, outGain);
#endif
  } else if (freqFxAlgo == 2) { // Ring Modulator
    float mix = getSlotNorm(p, SlotIdx::RM_Mix, RM_Mix);
    float speed = 0.1f + getSlotNorm(p, SlotIdx::RM_Speed, RM_Speed) * 19.9f;
    float depth = getSlotNorm(p, SlotIdx::RM_Depth, RM_Depth);
    int wave = static_cast<int>(getSlotRaw(p, SlotIdx::RM_WaveForm, RM_WaveForm));
    float modFreq = 20.0f + getSlotNorm(p, SlotIdx::RM_ModFreq, RM_ModFreq) * 3000.0f;
    float xoDel = getSlotNorm(p, SlotIdx::RM_XoverDelay, RM_XoverDelay) *
                  getSlotNorm(p, SlotIdx::RM_XoverTime, RM_XoverTime);
    float xoFb = getSlotRaw(p, SlotIdx::RM_XoverDelayFeedback, RM_XoverDelayFeedback) / 64.0f;
    silver.getFreqFX().setRingModParams(mix, speed, depth, wave, modFreq, xoDel,
                                        xoFb);
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getFreqFX().setRingModParams(mix, speed, depth, wave, modFreq, xoDel,
                                      xoFb);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getFreqFX().getPlusFreqFX().setRingModParams(mix, speed, depth, wave, modFreq, xoDel,
                                                        xoFb);
#endif
  } else if (freqFxAlgo == 3) { // Decimator
    float mix = getSlotNorm(p, SlotIdx::DC_Mix, DC_Mix);
    int sh =
        1 + static_cast<int>(getSlotNorm(p, SlotIdx::DC_SHFactor, DC_SHFactor) * 31.0f);
    float cut = getSlotNorm(p, SlotIdx::DC_PreFilterCutoff, DC_PreFilterCutoff);
    silver.getFreqFX().setDecimatorParams(mix, sh, cut);
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getFreqFX().setDecimatorParams(mix, sh, cut);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getFreqFX().getPlusFreqFX().setDecimatorParams(mix, sh, cut);
#endif
  } else if (freqFxAlgo == 4) { // Spectral Warp
    float mix = getSlotNorm(p, SlotIdx::SW_Mix, SW_Mix);
    float freq = getSlotNorm(p, SlotIdx::SW_Frequency, SW_Frequency);
    float tilt = getSlotNorm(p, SlotIdx::SW_Tilt, SW_Tilt);
    float damp = getSlotNorm(p, SlotIdx::SW_Damping, SW_Damping);
    float speed = 0.1f + getSlotNorm(p, SlotIdx::SW_Speed, SW_Speed) * 19.9f;
    float depth = getSlotNorm(p, SlotIdx::SW_Depth, SW_Depth);
    silver.getFreqFX().setSpWarpParams(mix, freq, tilt, damp, speed, depth);
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getFreqFX().setSpWarpParams(mix, freq, tilt, damp, speed, depth);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getFreqFX().getPlusFreqFX().setSpWarpParams(mix, freq, tilt, damp, speed, depth);
#endif
  }

  updateTimeAndMasterFx(p, silverSwitchOn);
  return params;
}
} // namespace abd::axionik
