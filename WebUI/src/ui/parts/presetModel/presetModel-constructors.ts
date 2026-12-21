// ABDAxionikVS — src/ui/parts/presetModel/presetModel-constructors.ts
// Constructores y funciones de creación de presets.

import {
  AXIONIK_RESYNATOR_SHAPERS_DEFAULTS,
  AXIONIK_EXPANDED_FX_DEFAULTS,
} from './presetModel-constants.js';
import type {
  AxionikResynatorShapersState,
  AxionikExpandedFxState,
  AxionikExtendedState,
  AxionikPreset,
  AxionikPresetMeta,
  ExtendedStateSaveInput,
} from './presetModel-types.js';

export function createDefaultResynatorShapers(): AxionikResynatorShapersState {
  return { ...AXIONIK_RESYNATOR_SHAPERS_DEFAULTS };
}

export function createExtendedStateForSave({
  r1ModelName,
  r2ModelName,
  r1ModelSlug,
  r2ModelSlug,
  r1Shapers,
  r2Shapers,
  embeddedModel,
  expandedFx,
}: ExtendedStateSaveInput): AxionikExtendedState {
  return {
    schemaVersion: '2.0.0',
    ...(typeof r1ModelName === 'string' ? { r1ModelName } : {}),
    ...(typeof r2ModelName === 'string' ? { r2ModelName } : {}),
    ...(r1ModelSlug ? { r1ModelSlug } : {}),
    ...(r2ModelSlug ? { r2ModelSlug } : {}),
    r1Shapers: { ...createDefaultResynatorShapers(), ...(r1Shapers ?? {}) },
    r2Shapers: { ...createDefaultResynatorShapers(), ...(r2Shapers ?? {}) },
    ...(embeddedModel ? { embeddedModel } : {}),
    expandedFx: expandedFx ?? { ...AXIONIK_EXPANDED_FX_DEFAULTS, freqFxMacros: [...AXIONIK_EXPANDED_FX_DEFAULTS.freqFxMacros], timeFxMacros: [...AXIONIK_EXPANDED_FX_DEFAULTS.timeFxMacros], masterFxMacros: [...AXIONIK_EXPANDED_FX_DEFAULTS.masterFxMacros] },
  };
}

export function createAxionikPresetV2({
  params,
  r1ModelId,
  r1ModelName,
  r2ModelId,
  r2ModelName,
  engineMode = 'legacy',
  meta,
  extendedState,
}: {
  params: Record<number, number>;
  r1ModelId: number;
  r1ModelName: string;
  r2ModelId: number;
  r2ModelName: string;
  engineMode?: 'classic' | 'plus' | 'extended' | 'legacy';
  meta?: Partial<AxionikPresetMeta>;
  extendedState?: AxionikExtendedState;
}): AxionikPreset {
  return {
    formatVersion: 2,
    meta: {
      name: (meta?.name ?? 'Untitled').toString(),
      category: meta?.category ?? 'User',
      author: meta?.author ?? 'User',
      date: meta?.date ?? new Date().toISOString(),
      comment: meta?.comment,
    },
    engineMode,
    models: {
      resynator1: { id: Math.trunc(Number(r1ModelId) || 0), name: r1ModelName },
      resynator2: { id: Math.trunc(Number(r2ModelId) || 0), name: r2ModelName },
    },
    parameters: params,
    extendedState,
  };
}

export function isAxionikPreset(value: unknown): value is AxionikPreset {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    v.formatVersion === 2 &&
    typeof v.meta === 'object' &&
    typeof (v.meta as Record<string, unknown>).name === 'string' &&
    Array.isArray((v.parameters as unknown)) === false &&
    (typeof (v.parameters as Record<number, number>) === 'object' || typeof (v.parameters as unknown) === 'object')
  );
}
