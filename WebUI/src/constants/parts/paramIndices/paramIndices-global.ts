// ABDAxionikVS — src/constants/parts/paramIndices/paramIndices-global.ts
// Global / LFO / Silver / Filter / FX parameters [256..361].

export const ParamIdxGlobal = {
  LFOSwitch: 256,
  LFODepth: 257,
  LFORate: 258,
  LFODelay: 259,
  LFOWaveForm: 260,
  BlenderType: 261,
  BlenderAmount: 262,
  BlenderLfoDepth: 263,
  BlenderFreeADSR1Depth: 264,
  BlenderFreeADSR2Depth: 265,
  BlenderFree4L4TDepth: 266,
  SlicerSwitchType: 267,
  SlicerDepth: 268,
  SlicerRate: 269,
  SlicerWaveForm: 270,

  SilverSwitch: 271,
  SilverParamLevel: 272,
  FilterType: 273,
  FilterFreq: 274,
  FilterReso: 275,
  FilterLfoDepth: 276,
  FilterKeyTrack: 277,
  FilterCutoffVelocityDepth: 278,

  FreqFXSwitch: 281,
  CurFreqFX: 282,

  TimeFXSwitch: 327,
  CurTimeFX: 328,

  FilterEnvA: 355,
  FilterEnvD: 356,
  FilterEnvS: 357,
  FilterEnvR: 358,
  FilterEnvMode: 359,
  FilterEnvDepth: 360,
  FilterEnvVelocityDepth: 361,
  Shaper3Status: 362,
} as const;
