// ============================================================================
// ABDAxionikVS — DspEngineFacadeEnvelopes.cpp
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
void DspEngineFacade::updateEnvelopes(const float *p) {
  using namespace abd::axionik::ParamIdx;

  auto getBipolar = [p, this](size_t slot, uint32_t paramIdx) noexcept -> float {
    return p ? p[slot] : NeuronTranslatorCurves::bipolarRawToUnit(store_.getRawValue(paramIdx));
  };
  auto shaperGate = [p, this](size_t slot, uint32_t paramIdx) noexcept -> float {
    return NeuronTranslatorCurves::contourShaperGate(getSlotRaw(p, slot, paramIdx));
  };

  float r1aNorm = getSlotNorm(p, SlotIdx::R1AmpEnvA, R1AmpEnvA);
  float r1dNorm = getSlotNorm(p, SlotIdx::R1AmpEnvD, R1AmpEnvD);
  float r1sLvl = getSlotNorm(p, SlotIdx::R1AmpEnvS, R1AmpEnvS);
  float r1rNorm = getSlotNorm(p, SlotIdx::R1AmpEnvR, R1AmpEnvR);
  bool r1AmpRep = getSlotRaw(p, SlotIdx::R1AmpEnvMode, R1AmpEnvMode) > 0.5f;
  voicePool_.updateAmpEnvelope(0, r1aNorm, r1dNorm, r1sLvl, r1rNorm, r1AmpRep);

  float r2aNorm = getSlotNorm(p, SlotIdx::R2AmpEnvA, R2AmpEnvA);
  float r2dNorm = getSlotNorm(p, SlotIdx::R2AmpEnvD, R2AmpEnvD);
  float r2sLvl = getSlotNorm(p, SlotIdx::R2AmpEnvS, R2AmpEnvS);
  float r2rNorm = getSlotNorm(p, SlotIdx::R2AmpEnvR, R2AmpEnvR);
  bool r2AmpRep = getSlotRaw(p, SlotIdx::R2AmpEnvMode, R2AmpEnvMode) > 0.5f;
  voicePool_.updateAmpEnvelope(1, r2aNorm, r2dNorm, r2sLvl, r2rNorm, r2AmpRep);

  float faNorm = getSlotNorm(p, SlotIdx::FilterEnvA, FilterEnvA);
  float fdNorm = getSlotNorm(p, SlotIdx::FilterEnvD, FilterEnvD);
  float fsLvl = getSlotNorm(p, SlotIdx::FilterEnvS, FilterEnvS);
  float frNorm = getSlotNorm(p, SlotIdx::FilterEnvR, FilterEnvR);
  bool fEnvRep = getSlotRaw(p, SlotIdx::FilterEnvMode, FilterEnvMode) > 0.5f;
  voicePool_.updateFilterEnvelope(faNorm, fdNorm, fsLvl, frNorm, fEnvRep);
  float fEnvVel = getBipolar(SlotIdx::FilterEnvVelocityDepth, FilterEnvVelocityDepth);
  voicePool_.updateFilterEnvVelocityDepth(fEnvVel);

  // R1 ResEnv / R2 ResEnv & ParaEnv Depths ([187..199], [217..229]) gated by Contour == 1 ("Shaper")
  float r1Ra = getSlotNorm(p, SlotIdx::R1ResEnvA, R1ResEnvA);
  float r1Rd = getSlotNorm(p, SlotIdx::R1ResEnvD, R1ResEnvD);
  float r1Rs = getSlotNorm(p, SlotIdx::R1ResEnvS, R1ResEnvS);
  float r1Rr = getSlotNorm(p, SlotIdx::R1ResEnvR, R1ResEnvR);
  bool r1ResRep = getSlotRaw(p, SlotIdx::R1ResEnvMode, R1ResEnvMode) > 0.5f;
  voicePool_.updateResEnvelopes(0, r1Ra, r1Rd, r1Rs, r1Rr, r1ResRep);

  const float r1ParaVel = getBipolar(SlotIdx::R1ParaEnvVelocityDepth, R1ParaEnvVelocityDepth);
  const float r1L1ScGate = shaperGate(SlotIdx::R1L1ContourScape, R1L1ContourScape);
  const float r1L1SpGate = shaperGate(SlotIdx::R1L1ContourSphere, R1L1ContourSphere);
  voicePool_.updateResEnvLayerModDepths(
      0, 0,
      getBipolar(SlotIdx::R1L1Scape1EnvDepth, R1L1Scape1EnvDepth) * r1L1ScGate,
      getBipolar(SlotIdx::R1L1Scape2EnvDepth, R1L1Scape2EnvDepth) * r1L1ScGate,
      getBipolar(SlotIdx::R1L1Sphere1EnvDepth, R1L1Sphere1EnvDepth) * r1L1SpGate,
      getBipolar(SlotIdx::R1L1Sphere2EnvDepth, R1L1Sphere2EnvDepth) * r1L1SpGate,
      r1ParaVel);

  const float r1L2ScGate = shaperGate(SlotIdx::R1L2ContourScape, R1L2ContourScape);
  const float r1L2SpGate = shaperGate(SlotIdx::R1L2ContourSphere, R1L2ContourSphere);
  voicePool_.updateResEnvLayerModDepths(
      0, 1,
      getBipolar(SlotIdx::R1L2Scape1EnvDepth, R1L2Scape1EnvDepth) * r1L2ScGate,
      getBipolar(SlotIdx::R1L2Scape2EnvDepth, R1L2Scape2EnvDepth) * r1L2ScGate,
      getBipolar(SlotIdx::R1L2Sphere1EnvDepth, R1L2Sphere1EnvDepth) * r1L2SpGate,
      getBipolar(SlotIdx::R1L2Sphere2EnvDepth, R1L2Sphere2EnvDepth) * r1L2SpGate,
      r1ParaVel);

  const float r1L3ScGate = shaperGate(SlotIdx::R1L3ContourScape, R1L3ContourScape);
  const float r1L3SpGate = shaperGate(SlotIdx::R1L3ContourSphere, R1L3ContourSphere);
  voicePool_.updateResEnvLayerModDepths(
      0, 2,
      getBipolar(SlotIdx::R1L3Scape1EnvDepth, R1L3Scape1EnvDepth) * r1L3ScGate,
      getBipolar(SlotIdx::R1L3Scape2EnvDepth, R1L3Scape2EnvDepth) * r1L3ScGate,
      getBipolar(SlotIdx::R1L3Sphere1EnvDepth, R1L3Sphere1EnvDepth) * r1L3SpGate,
      getBipolar(SlotIdx::R1L3Sphere2EnvDepth, R1L3Sphere2EnvDepth) * r1L3SpGate,
      r1ParaVel);

  float r2Ra = getSlotNorm(p, SlotIdx::R2ResEnvA, R2ResEnvA);
  float r2Rd = getSlotNorm(p, SlotIdx::R2ResEnvD, R2ResEnvD);
  float r2Rs = getSlotNorm(p, SlotIdx::R2ResEnvS, R2ResEnvS);
  float r2Rr = getSlotNorm(p, SlotIdx::R2ResEnvR, R2ResEnvR);
  bool r2ResRep = getSlotRaw(p, SlotIdx::R2ResEnvMode, R2ResEnvMode) > 0.5f;
  voicePool_.updateResEnvelopes(1, r2Ra, r2Rd, r2Rs, r2Rr, r2ResRep);

  const float r2ParaVel = getBipolar(SlotIdx::R2ParaEnvVelocityDepth, R2ParaEnvVelocityDepth);
  const float r2L1ScGate = shaperGate(SlotIdx::R2L1ContourScape, R2L1ContourScape);
  const float r2L1SpGate = shaperGate(SlotIdx::R2L1ContourSphere, R2L1ContourSphere);
  voicePool_.updateResEnvLayerModDepths(
      1, 0,
      getBipolar(SlotIdx::R2L1Scape1EnvDepth, R2L1Scape1EnvDepth) * r2L1ScGate,
      getBipolar(SlotIdx::R2L1Scape2EnvDepth, R2L1Scape2EnvDepth) * r2L1ScGate,
      getBipolar(SlotIdx::R2L1Sphere1EnvDepth, R2L1Sphere1EnvDepth) * r2L1SpGate,
      getBipolar(SlotIdx::R2L1Sphere2EnvDepth, R2L1Sphere2EnvDepth) * r2L1SpGate,
      r2ParaVel);

  const float r2L2ScGate = shaperGate(SlotIdx::R2L2ContourScape, R2L2ContourScape);
  const float r2L2SpGate = shaperGate(SlotIdx::R2L2ContourSphere, R2L2ContourSphere);
  voicePool_.updateResEnvLayerModDepths(
      1, 1,
      getBipolar(SlotIdx::R2L2Scape1EnvDepth, R2L2Scape1EnvDepth) * r2L2ScGate,
      getBipolar(SlotIdx::R2L2Scape2EnvDepth, R2L2Scape2EnvDepth) * r2L2ScGate,
      getBipolar(SlotIdx::R2L2Sphere1EnvDepth, R2L2Sphere1EnvDepth) * r2L2SpGate,
      getBipolar(SlotIdx::R2L2Sphere2EnvDepth, R2L2Sphere2EnvDepth) * r2L2SpGate,
      r2ParaVel);

  const float r2L3ScGate = shaperGate(SlotIdx::R2L3ContourScape, R2L3ContourScape);
  const float r2L3SpGate = shaperGate(SlotIdx::R2L3ContourSphere, R2L3ContourSphere);
  voicePool_.updateResEnvLayerModDepths(
      1, 2,
      getBipolar(SlotIdx::R2L3Scape1EnvDepth, R2L3Scape1EnvDepth) * r2L3ScGate,
      getBipolar(SlotIdx::R2L3Scape2EnvDepth, R2L3Scape2EnvDepth) * r2L3ScGate,
      getBipolar(SlotIdx::R2L3Sphere1EnvDepth, R2L3Sphere1EnvDepth) * r2L3SpGate,
      getBipolar(SlotIdx::R2L3Sphere2EnvDepth, R2L3Sphere2EnvDepth) * r2L3SpGate,
      r2ParaVel);

  // R1 FreeEnv [205..211] / R2 FreeEnv [235..241] / 4L4T [242..255] + Pitch/Blender Free Depths
  float r1Fa = getSlotNorm(p, SlotIdx::R1FreeEnvA, R1FreeEnvA);
  float r1Fd = getSlotNorm(p, SlotIdx::R1FreeEnvD, R1FreeEnvD);
  float r1Fs = getSlotNorm(p, SlotIdx::R1FreeEnvS, R1FreeEnvS);
  float r1Fr = getSlotNorm(p, SlotIdx::R1FreeEnvR, R1FreeEnvR);
  bool r1FreeRep = getSlotRaw(p, SlotIdx::R1FreeEnvMode, R1FreeEnvMode) > 0.5f;
  voicePool_.updateFreeAdsrParameters(0, r1Fa, r1Fd, r1Fs, r1Fr, r1FreeRep);

  float r2Fa = getSlotNorm(p, SlotIdx::R2FreeEnvA, R2FreeEnvA);
  float r2Fd = getSlotNorm(p, SlotIdx::R2FreeEnvD, R2FreeEnvD);
  float r2Fs = getSlotNorm(p, SlotIdx::R2FreeEnvS, R2FreeEnvS);
  float r2Fr = getSlotNorm(p, SlotIdx::R2FreeEnvR, R2FreeEnvR);
  bool r2FreeRep = getSlotRaw(p, SlotIdx::R2FreeEnvMode, R2FreeEnvMode) > 0.5f;
  voicePool_.updateFreeAdsrParameters(1, r2Fa, r2Fd, r2Fs, r2Fr, r2FreeRep);

  const float lvl1 = getBipolar(SlotIdx::FreeEnvLevel1, FreeEnvLevel1);
  const float lvl2 = getBipolar(SlotIdx::FreeEnvLevel2, FreeEnvLevel2);
  const float lvl3 = getBipolar(SlotIdx::FreeEnvLevel3, FreeEnvLevel3);
  const float lvl4 = getBipolar(SlotIdx::FreeEnvLevel4, FreeEnvLevel4);
  const float t1 = getSlotNorm(p, SlotIdx::FreeEnvTime1, FreeEnvTime1);
  const float t2 = getSlotNorm(p, SlotIdx::FreeEnvTime2, FreeEnvTime2);
  const float t3 = getSlotNorm(p, SlotIdx::FreeEnvTime3, FreeEnvTime3);
  const float t4 = getSlotNorm(p, SlotIdx::FreeEnvTime4, FreeEnvTime4);
  const bool tlRep = getSlotRaw(p, SlotIdx::TLFreeEnvMode, TLFreeEnvMode) > 0.5f;
  voicePool_.updateFree4L4TEnvelope(lvl1, lvl2, lvl3, lvl4, t1, t2, t3, t4, tlRep);

  abd::dsp::neuron::FreeEnvRoutingConfig freeCfg{};
  freeCfg.freeEnvType = (getSlotRaw(p, SlotIdx::FreeEnvType, FreeEnvType) > 0.5f) ? 1 : 0;
  freeCfg.dest = static_cast<int>(store_.getRawValue(ShaperResySelect));
  freeCfg.r1AdsrDepth = getSlotNorm(p, SlotIdx::R1FreeEnvDepth, R1FreeEnvDepth);
  freeCfg.r2AdsrDepth = getSlotNorm(p, SlotIdx::R2FreeEnvDepth, R2FreeEnvDepth);
  freeCfg.tl4L4TDepth = getSlotNorm(p, SlotIdx::TLFreeEnvDepth, TLFreeEnvDepth);
  freeCfg.adsr1VelDepth = getBipolar(SlotIdx::FreeADSR1VelocityDepth, FreeADSR1VelocityDepth);
  freeCfg.adsr2VelDepth = getBipolar(SlotIdx::FreeADSR2VelocityDepth, FreeADSR2VelocityDepth);
  freeCfg.tl4L4TVelDepth = getBipolar(SlotIdx::Free4Level4TimeVelocityDepth, Free4Level4TimeVelocityDepth);
  freeCfg.r1Adsr1PitchDepth = getBipolar(SlotIdx::R1FreeADSR1PitchDepth, R1FreeADSR1PitchDepth);
  freeCfg.r1Adsr2PitchDepth = getBipolar(SlotIdx::R1FreeADSR2PitchDepth, R1FreeADSR2PitchDepth);
  freeCfg.r1Free4L4TPitchDepth = getSlotNorm(p, SlotIdx::R1Free4L4TPitchDepth, R1Free4L4TPitchDepth);
  freeCfg.r2Adsr1PitchDepth = getBipolar(SlotIdx::R2FreeADSR1PitchDepth, R2FreeADSR1PitchDepth);
  freeCfg.r2Adsr2PitchDepth = getBipolar(SlotIdx::R2FreeADSR2PitchDepth, R2FreeADSR2PitchDepth);
  freeCfg.r2Free4L4TPitchDepth = getSlotNorm(p, SlotIdx::R2Free4L4TPitchDepth, R2Free4L4TPitchDepth);
  freeCfg.blenderAdsr1Depth = getBipolar(SlotIdx::BlenderFreeADSR1Depth, BlenderFreeADSR1Depth);
  freeCfg.blenderAdsr2Depth = getBipolar(SlotIdx::BlenderFreeADSR2Depth, BlenderFreeADSR2Depth);
  freeCfg.blender4L4TDepth = getSlotNorm(p, SlotIdx::BlenderFree4L4TDepth, BlenderFree4L4TDepth);
  voicePool_.updateFreeEnvRoutingConfig(freeCfg);
}

void DspEngineFacade::resetModulationPhase() noexcept {
    globalLfoPhase_ = 0.0;
    blockRenderer_.getMasterModFX().reset();
}

} // namespace abd::axionik
