// ============================================================================
// ABDAxionikVS — DspEngineFacadeSilverFxB.cpp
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
void DspEngineFacade::updateTimeAndMasterFx(const float* p, bool silverSwitchOn) {
  using namespace abd::axionik::ParamIdx;
  auto& silver = blockRenderer_.getSilverRack();
#if ABDAXIONIKVS_FX_PROFILE >= 1
  auto& plus = blockRenderer_.getPlusRack();
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
  auto& expRack = blockRenderer_.getExpandedRack();
  const bool isExpanded = (engineProfile_.generation == "expanded" || engineProfile_.generation == "extended");
#endif
  // TimeFX
  bool timeFxOn = silverSwitchOn &&
                  (getSlotRaw(p, SlotIdx::TimeFXSwitch, TimeFXSwitch) > 0.5f);
  silver.getTimeFX().setEnabled(timeFxOn);
  int timeFxAlgo =
      static_cast<int>(getSlotRaw(p, SlotIdx::CurTimeFX, CurTimeFX));
  silver.getTimeFX().setAlgorithm(timeFxAlgo);
#if ABDAXIONIKVS_FX_PROFILE >= 1
  plus.getTimeFX().setEnabled(timeFxOn);
  plus.getTimeFX().setAlgorithm(timeFxAlgo);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
  expRack.getTimeFX().setEnabled(timeFxOn);
  int activeExpTimeAlgo = isExpanded ? expFxParams_.timeFxAlg : timeFxAlgo;
  expRack.getTimeFX().setAlgorithm(activeExpTimeAlgo);
  expRack.getTimeFX().setExpandedMacros(
      expFxParams_.timeFxMacros[0],
      expFxParams_.timeFxMacros[1],
      expFxParams_.timeFxMacros[2],
      expFxParams_.timeFxMacros[3]);
#endif

  if (timeFxAlgo == 0) { // Stereo Spread
    float delay = getSlotRaw(p, SlotIdx::SS_ChanDelay, SS_ChanDelay);
    float fdbk = getSlotRaw(p, SlotIdx::SS_Feedback, SS_Feedback) / 64.0f;
    silver.getTimeFX().setStereoSpreadParams(delay, fdbk);
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getTimeFX().setStereoSpreadParams(delay, fdbk);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getTimeFX().getPlusTimeFX().setStereoSpreadParams(delay, fdbk);
#endif
  } else if (timeFxAlgo == 1) { // L/R Delay
    float mix = getSlotNorm(p, SlotIdx::LRD_Mix, LRD_Mix);
    float timeMs = getSlotRaw(p, SlotIdx::LRD_Time, LRD_Time);
    float fdbk = getSlotRaw(p, SlotIdx::LRD_Feedback, LRD_Feedback) / 64.0f;
    silver.getTimeFX().setLRDelayParams(mix, timeMs, fdbk);
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getTimeFX().setLRDelayParams(mix, timeMs, fdbk);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getTimeFX().getPlusTimeFX().setLRDelayParams(mix, timeMs, fdbk);
#endif
  } else if (timeFxAlgo == 2) { // Flanger
    float mix = getSlotNorm(p, SlotIdx::FL_Mix, FL_Mix);
    float depth = getSlotNorm(p, SlotIdx::FL_Depth, FL_Depth);
    float speed = 0.1f + getSlotNorm(p, SlotIdx::FL_Speed, FL_Speed) * 15.0f;
    int wave = static_cast<int>(getSlotRaw(p, SlotIdx::FL_WaveForm, FL_WaveForm));
    float fdbk = getSlotRaw(p, SlotIdx::FL_Feedback, FL_Feedback) / 64.0f;
    float stPhase = getSlotNorm(p, SlotIdx::FL_StereoPhase, FL_StereoPhase);
    silver.getTimeFX().setModulationParams(mix, depth, speed, fdbk, wave,
                                           stPhase, 0.0f);
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getTimeFX().setModulationParams(mix, depth, speed, fdbk, wave,
                                         stPhase, 0.0f);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getTimeFX().getPlusTimeFX().setModulationParams(mix, depth, speed, fdbk, wave,
                                                           stPhase, 0.0f);
#endif
  } else if (timeFxAlgo == 3) { // Phaser
    float mix = getSlotNorm(p, SlotIdx::PH_Mix, PH_Mix);
    float depth = getSlotNorm(p, SlotIdx::PH_Depth, PH_Depth);
    float speed = 0.1f + getSlotNorm(p, SlotIdx::PH_Speed, PH_Speed) * 15.0f;
    int wave = static_cast<int>(getSlotRaw(p, SlotIdx::PH_WaveForm, PH_WaveForm));
    float fdbk = getSlotRaw(p, SlotIdx::PH_Feedback, PH_Feedback) / 64.0f;
    float stPhase = getSlotNorm(p, SlotIdx::PH_StereoPhase, PH_StereoPhase);
    silver.getTimeFX().setModulationParams(mix, depth, speed, fdbk, wave,
                                           stPhase, 0.0f);
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getTimeFX().setModulationParams(mix, depth, speed, fdbk, wave,
                                         stPhase, 0.0f);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getTimeFX().getPlusTimeFX().setModulationParams(mix, depth, speed, fdbk, wave,
                                                           stPhase, 0.0f);
#endif
  } else if (timeFxAlgo == 4) { // Chorus
    float mix = getSlotNorm(p, SlotIdx::CH_Mix, CH_Mix);
    float depth = getSlotNorm(p, SlotIdx::CH_Depth, CH_Depth);
    float speed = 0.1f + getSlotNorm(p, SlotIdx::CH_Speed, CH_Speed) * 15.0f;
    int wave = static_cast<int>(getSlotRaw(p, SlotIdx::CH_WaveForm, CH_WaveForm));
    float fdbk = getSlotRaw(p, SlotIdx::CH_Feedback, CH_Feedback) / 64.0f;
    float preDel = getSlotNorm(p, SlotIdx::CH_PreDelay, CH_PreDelay);
    float stPhase = getSlotNorm(p, SlotIdx::CH_StereoPhase, CH_StereoPhase);
    silver.getTimeFX().setModulationParams(mix, depth, speed, fdbk, wave,
                                           stPhase, preDel);
#if ABDAXIONIKVS_FX_PROFILE >= 1
    plus.getTimeFX().setModulationParams(mix, depth, speed, fdbk, wave,
                                         stPhase, preDel);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
    expRack.getTimeFX().getPlusTimeFX().setModulationParams(mix, depth, speed, fdbk, wave,
                                                           stPhase, preDel);
#endif
  }

  // Master FX
  bool mfxMasterOn = getSlotRaw(p, SlotIdx::SoundMFXSwitch, SoundMFXSwitch) > 0.5f;
  auto &mTime = blockRenderer_.getMasterTimeFX();
  mTime.setMasterEnabled(mfxMasterOn);
#if ABDAXIONIKVS_FX_PROFILE >= 1
  auto &plusMTime = blockRenderer_.getPlusMasterFX();
  plusMTime.setMasterEnabled(mfxMasterOn);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
  auto &expMaster = expRack.getMasterFX();
  expMaster.setMasterEnabled(mfxMasterOn);
#endif

  bool delOn = getSlotRaw(p, SlotIdx::SoundMFXDelaySwitch, SoundMFXDelaySwitch) > 0.5f;
  mTime.setDelayEnabled(delOn);
#if ABDAXIONIKVS_FX_PROFILE >= 1
  plusMTime.setDelayEnabled(delOn);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
  expMaster.setDelayEnabled(delOn);
#endif

  bool revOn = getSlotRaw(p, SlotIdx::SoundMFXReverbSwitch, SoundMFXReverbSwitch) > 0.5f;
  mTime.setReverbEnabled(revOn);
#if ABDAXIONIKVS_FX_PROFILE >= 1
  plusMTime.setReverbEnabled(revOn);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
  expMaster.setReverbEnabled(revOn);
#endif

  float dMix = getSlotNorm(p, SlotIdx::SoundMFXDelayMix, SoundMFXDelayMix);
  float dL = getSlotRaw(p, SlotIdx::SoundMFXDelayLTime, SoundMFXDelayLTime);
  float dR = getSlotRaw(p, SlotIdx::SoundMFXDelayRTime, SoundMFXDelayRTime);
  float dFb = getSlotRaw(p, SlotIdx::SoundMFXDelayFeedback, SoundMFXDelayFeedback) / 64.0f;
  float dDamp = getSlotNorm(p, SlotIdx::SoundMFXDelayFdbkDamp, SoundMFXDelayFdbkDamp);
  mTime.setDelayParameters(dMix, dL, dR, dFb, dDamp);
#if ABDAXIONIKVS_FX_PROFILE >= 1
  plusMTime.setDelayParameters(dMix, dL, dR, dFb, dDamp);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
  expMaster.setClassicDelayParameters(dMix, dL, dR, dFb, dDamp);
#endif

  float rMix = getSlotNorm(p, SlotIdx::SoundMFXReverbMix, SoundMFXReverbMix);
  int rRoom = static_cast<int>(getSlotRaw(p, SlotIdx::SoundMFXReverbRoom, SoundMFXReverbRoom));
  float rDecay = getSlotNorm(p, SlotIdx::SoundMFXRevDecayTime, SoundMFXRevDecayTime);
  float rDiff = getSlotNorm(p, SlotIdx::SoundMFXRevDiffusion, SoundMFXRevDiffusion);
  float rDamp = getSlotNorm(p, SlotIdx::SoundMFXRevHFDamp, SoundMFXRevHFDamp);
  mTime.setReverbParameters(rMix, rRoom, rDecay, rDiff, rDamp);
#if ABDAXIONIKVS_FX_PROFILE >= 1
  plusMTime.setReverbParameters(rMix, rRoom, rDecay, rDiff, rDamp);
#endif
#if ABDAXIONIKVS_FX_PROFILE >= 2
  expMaster.setClassicReverbParameters(rMix, rRoom, rDecay, rDiff, rDamp);

  expMaster.setMasterDelayAlgorithm(expFxParams_.masterDelayAlg);
  expMaster.setMasterReverbAlgorithm(expFxParams_.masterRevAlg);
  expMaster.setExpandedMasterMacros(
      expFxParams_.masterFxMacros[0],
      expFxParams_.masterFxMacros[1],
      expFxParams_.masterFxMacros[2],
      expFxParams_.masterFxMacros[3]);
#endif

  auto &mMod = blockRenderer_.getMasterModFX();
  mMod.setEnabled(mfxMasterOn);
  float rDetune = getSlotNorm(p, SlotIdx::SoundMFXRevDetune, SoundMFXRevDetune);
  float rSpeed = getSlotNorm(p, SlotIdx::SoundMFXRevSpeed, SoundMFXRevSpeed);
  mMod.setParameters(rDetune * 0.35f, 0.2f + rSpeed * 2.5f, 0.5f);

}
} // namespace abd::axionik
