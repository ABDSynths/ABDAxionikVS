// ABDAxionikVS — src/constants/parts/paramIndices/paramIndices-envelope.ts
// Free Envelope parameters [211..254] including Shaper.

export const ParamIdxEnvelope = {
  // Free Env (4 levels / 4 times, Shaper)
  FreeADSR1VelocityDepth: 211,
  FreeADSR2VelocityDepth: 241,
  FreeEnvLevel1: 242,
  FreeEnvLevel2: 243,
  FreeEnvLevel3: 244,
  FreeEnvLevel4: 245,
  FreeEnvTime1: 246,
  FreeEnvTime2: 247,
  FreeEnvTime3: 248,
  FreeEnvTime4: 249,
  TLFreeEnvMode: 250,
  TLFreeEnvDepth: 251,
  Free4Level4TimeVelocityDepth: 252,
  Shaper12Status: 253,
  FreeEnvType: 254,
  ShaperResySelect: 255,
} as const;
