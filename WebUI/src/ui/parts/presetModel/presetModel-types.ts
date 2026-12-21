// ABDAxionikVS — src/ui/parts/presetModel/presetModel-types.ts
// Interfaces y tipos del esquema de preset v2.

export interface AxionikPresetMeta {
  name: string;
  category?: string;
  author?: string;
  date?: string;
  comment?: string;
}

export interface AxionikPresetModelRef {
  id: number;
  name: string;
}

export interface AxionikResynatorShapersState {
  inharmonicityB: number;
  parity: number;
  entropyRoughness: number;
  spectralShiftHz: number;
  hfRollOffDbPerOct: number;
  formantShiftSt: number;
  formantPreserve: number;
  residualMix: number;
  spatialSpread: number;
}

export interface AxionikExpandedFxState {
  freqFxAlg: number;
  freqFxMacros: [number, number, number, number];
  timeFxAlg: number;
  timeFxMacros: [number, number, number, number];
  masterDelayAlg: number;
  masterRevAlg: number;
  masterFxMacros: [number, number, number, number];
}

export interface AxionikTempoSyncState {
  enabled: boolean;
  sourceBpm: number;
  targetBpm: number;
  barCount: number;
  grooveMode?: string;
}

export interface AxionikExtendedState {
  schemaVersion: '2.0.0';
  r1ModelSlug?: string;
  r2ModelSlug?: string;
  r1ModelName?: string;
  r2ModelName?: string;
  r1Shapers?: Partial<AxionikResynatorShapersState>;
  r2Shapers?: Partial<AxionikResynatorShapersState>;
  tempoSync?: AxionikTempoSyncState;
  embeddedModel?: {
    r1?: Record<string, unknown> | null;
    r2?: Record<string, unknown> | null;
  };
  expandedFx?: AxionikExpandedFxState;
  extra?: Record<string, unknown>;
}

export interface ExtendedStateSaveInput {
  r1ModelName?: string;
  r2ModelName?: string;
  r1ModelSlug?: string;
  r2ModelSlug?: string;
  r1Shapers?: Partial<AxionikResynatorShapersState> | null;
  r2Shapers?: Partial<AxionikResynatorShapersState> | null;
  embeddedModel?: {
    r1?: Record<string, unknown> | null;
    r2?: Record<string, unknown> | null;
  };
  expandedFx?: AxionikExpandedFxState | null;
}

export interface AxionikPreset {
  formatVersion: 2;
  meta: AxionikPresetMeta;
  engineMode?: 'classic' | 'plus' | 'extended' | 'legacy';
  models: {
    resynator1: AxionikPresetModelRef;
    resynator2: AxionikPresetModelRef;
  };
  parameters: Record<number, number>;
  extendedState?: AxionikExtendedState;
}
