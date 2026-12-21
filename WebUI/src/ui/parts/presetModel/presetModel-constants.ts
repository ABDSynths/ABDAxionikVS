// ABDAxionikVS — src/ui/parts/presetModel/presetModel-constants.ts
// Contadores de parámetros y valores por defecto para PresetModel.

export const AXIONIK_PARAMETER_COUNT = 445;
export const AXIONIK_EXPANDED_PARAMETER_COUNT = 479;
const MAX_PARAMETER_INDEX = AXIONIK_PARAMETER_COUNT - 1;
const MAX_EXPANDED_PARAMETER_INDEX = AXIONIK_EXPANDED_PARAMETER_COUNT - 1;

export const AXIONIK_RESYNATOR_SHAPERS_DEFAULTS: Readonly<AxionikResynatorShapersState> = Object.freeze({
  inharmonicityB: 0,
  parity: 0,
  entropyRoughness: 0,
  spectralShiftHz: 0,
  hfRollOffDbPerOct: -6,
  formantShiftSt: 0,
  formantPreserve: 0.85,
  residualMix: 0.15,
  spatialSpread: 0.5,
});

export const AXIONIK_EXPANDED_FX_DEFAULTS: Readonly<AxionikExpandedFxState> = Object.freeze({
  freqFxAlg: 0,
  freqFxMacros: [0.5, 0.5, 0.5, 0.5],
  timeFxAlg: 0,
  timeFxMacros: [0.5, 0.5, 0.5, 0.5],
  masterDelayAlg: 0,
  masterRevAlg: 0,
  masterFxMacros: [0.5, 0.5, 0.5, 0.5],
});

export { MAX_PARAMETER_INDEX, MAX_EXPANDED_PARAMETER_INDEX };
