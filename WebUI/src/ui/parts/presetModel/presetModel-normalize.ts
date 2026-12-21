// ABDAxionikVS — src/ui/parts/presetModel/presetModel-normalize.ts
// Funciones de normalización y sanitización para PresetModel.

import { MAX_PARAMETER_INDEX, MAX_EXPANDED_PARAMETER_INDEX } from './presetModel-constants.js';
import { createAxionikPresetV2 } from './presetModel-constructors.js';
import type { AxionikResynatorShapersState, AxionikExpandedFxState, AxionikTempoSyncState, AxionikExtendedState, AxionikPreset, AxionikPresetMeta } from './presetModel-types.js';

const SHAPER_KEYS: ReadonlyArray<keyof AxionikResynatorShapersState> = [
  'inharmonicityB',
  'parity',
  'entropyRoughness',
  'spectralShiftHz',
  'hfRollOffDbPerOct',
  'formantShiftSt',
  'formantPreserve',
  'residualMix',
  'spatialSpread',
];

export function normalizeParameters(payload: unknown, allowExpanded = false): Record<number, number> {
  const params = payload as Record<string, unknown> | undefined;
  const raw = params?.parameters ?? payload;
  const maxIdx = allowExpanded ? MAX_EXPANDED_PARAMETER_INDEX : MAX_PARAMETER_INDEX;

  if (raw === undefined || raw === null) return {};

  if (Array.isArray(raw)) {
    const out: Record<number, number> = {};
    for (let i = 0; i < raw.length && i <= maxIdx; i++) {
      const v = raw[i];
      if (typeof v === 'number' && Number.isFinite(v)) out[i] = v;
    }
    return out;
  }

  if (typeof raw === 'object') {
    const out: Record<number, number> = {};
    for (const [k, v] of Object.entries(raw)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && idx >= 0 && idx <= maxIdx && Number.isFinite(v as number)) {
        out[idx] = v as number;
      }
    }
    return out;
  }

  return {};
}

export function sanitizeResynatorShapers(value: unknown): Partial<AxionikResynatorShapersState> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  const out: Partial<AxionikResynatorShapersState> = {};
  for (const key of SHAPER_KEYS) {
    const n = raw[key];
    if (typeof n === 'number' && Number.isFinite(n)) out[key] = n;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function sanitizeExpandedFx(value: unknown): AxionikExpandedFxState | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;

  function safeAlg(v: unknown, max: number): number | undefined {
    if (typeof v !== 'number' || !Number.isFinite(v)) return undefined;
    const n = Math.trunc(v);
    return n >= 0 && n <= max ? n : undefined;
  }

  function safeMacroTuple(v: unknown): [number, number, number, number] | undefined {
    if (!Array.isArray(v) || v.length !== 4) return undefined;
    const result = v.map((x) => (typeof x === 'number' && Number.isFinite(x) ? x : 0.5));
    return result as [number, number, number, number];
  }

  const freqFxAlg = safeAlg(raw.freqFxAlg, 7);
  const timeFxAlg = safeAlg(raw.timeFxAlg, 7);
  const masterDelayAlg = safeAlg(raw.masterDelayAlg, 2);
  const masterRevAlg = safeAlg(raw.masterRevAlg, 1);

  if (freqFxAlg === undefined || timeFxAlg === undefined || masterDelayAlg === undefined || masterRevAlg === undefined) {
    return undefined;
  }

  return {
    freqFxAlg,
    freqFxMacros: safeMacroTuple(raw.freqFxMacros) ?? [0.5, 0.5, 0.5, 0.5],
    timeFxAlg,
    timeFxMacros: safeMacroTuple(raw.timeFxMacros) ?? [0.5, 0.5, 0.5, 0.5],
    masterDelayAlg,
    masterRevAlg,
    masterFxMacros: safeMacroTuple(raw.masterFxMacros) ?? [0.5, 0.5, 0.5, 0.5],
  };
}

function sanitizeTempoSync(value: unknown): AxionikTempoSyncState | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  const sourceBpm = raw.sourceBpm;
  if (typeof sourceBpm !== 'number' || !Number.isFinite(sourceBpm) || sourceBpm <= 0) return undefined;

  const targetRaw = raw.targetBpm;
  const targetBpm =
    typeof targetRaw === 'number' && Number.isFinite(targetRaw) && targetRaw > 0 ? targetRaw : sourceBpm;
  const barRaw = raw.barCount;
  const barCount =
    typeof barRaw === 'number' && Number.isFinite(barRaw) ? Math.max(1, Math.trunc(barRaw)) : 1;

  return {
    enabled: raw.enabled === true,
    sourceBpm,
    targetBpm,
    barCount,
    ...(typeof raw.grooveMode === 'string' ? { grooveMode: raw.grooveMode } : {}),
  };
}

export function sanitizeExtendedState(value: unknown): AxionikExtendedState | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  const state: AxionikExtendedState = { schemaVersion: '2.0.0' };

  if (typeof raw.r1ModelSlug === 'string' && raw.r1ModelSlug.trim()) state.r1ModelSlug = raw.r1ModelSlug.trim();
  if (typeof raw.r2ModelSlug === 'string' && raw.r2ModelSlug.trim()) state.r2ModelSlug = raw.r2ModelSlug.trim();
  if (typeof raw.r1ModelName === 'string') state.r1ModelName = raw.r1ModelName;
  if (typeof raw.r2ModelName === 'string') state.r2ModelName = raw.r2ModelName;

  const r1Shapers = sanitizeResynatorShapers(raw.r1Shapers);
  if (r1Shapers) state.r1Shapers = r1Shapers;
  const r2Shapers = sanitizeResynatorShapers(raw.r2Shapers);
  if (r2Shapers) state.r2Shapers = r2Shapers;

  const tempoSync = sanitizeTempoSync(raw.tempoSync);
  if (tempoSync) state.tempoSync = tempoSync;

  const expandedFx = sanitizeExpandedFx(raw.expandedFx);
  if (expandedFx) state.expandedFx = expandedFx;

  if (typeof raw.extra === 'object' && raw.extra !== null && !Array.isArray(raw.extra)) {
    state.extra = raw.extra as Record<string, unknown>;
  }

  return state;
}

function sanitizeAxionikPreset(v: Record<string, unknown>): AxionikPreset {
  const isExtended = v.engineMode === 'extended' || v.engineMode === 'expanded';
  const params = normalizeParameters(v, isExtended);
  const metaVal = v.meta as Record<string, unknown> | undefined;
  const meta: AxionikPresetMeta = {
    name: typeof metaVal?.name === 'string' ? metaVal.name : 'Untitled',
    category: typeof metaVal?.category === 'string' ? metaVal.category : undefined,
    author: typeof metaVal?.author === 'string' ? metaVal.author : undefined,
    date: typeof metaVal?.date === 'string' ? metaVal.date : undefined,
    comment: typeof metaVal?.comment === 'string' ? metaVal.comment : undefined,
  };

  const models = v.models as Record<string, unknown> | undefined;
  const res1 = models?.resynator1 as Record<string, unknown> | undefined;
  const res2 = models?.resynator2 as Record<string, unknown> | undefined;

  if (!res1 || typeof res1.id !== 'number' || !res2 || typeof res2.id !== 'number') {
    return createAxionikPresetV2({
      params,
      r1ModelId: 511,
      r1ModelName: 'Unknown',
      r2ModelId: 511,
      r2ModelName: 'Unknown',
      engineMode: 'extended',
      meta,
      extendedState: sanitizeExtendedState(v.extendedState),
    });
  }

  return createAxionikPresetV2({
    params,
    r1ModelId: res1.id,
    r1ModelName: typeof res1.name === 'string' ? res1.name : 'Unknown',
    r2ModelId: res2.id,
    r2ModelName: typeof res2.name === 'string' ? res2.name : 'Unknown',
    engineMode: v.engineMode === 'expanded' ? 'extended' : (v.engineMode === 'classic' || v.engineMode === 'plus' || v.engineMode === 'extended' || v.engineMode === 'legacy' ? v.engineMode : 'legacy'),
    meta,
    extendedState: sanitizeExtendedState(v.extendedState),
  });
}

export { sanitizeAxionikPreset };
