// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-store-actions.ts
// Métodos de acción de CalibrationStore: setValue, reset, import/export, sync.
// Usan `this` (la instancia de CalibrationStore) para acceder a valores y descriptores.

import type { CalibrationParamDescriptor, CalibrationChangeListener } from './calibrationContracts-types.js';
import type { CalibrationExportPayload, CalibrationCategory } from './calibrationContracts-types.js';

type StoreCtx = {
  values: Map<string, number>;
  descriptors: Map<string, CalibrationParamDescriptor>;
};

export function setValue(
  this: StoreCtx,
  paramIdx: string,
  value: number,
  _notifyBridge?: boolean,
): void {
  const desc = this.descriptors.get(paramIdx);
  if (!desc) return;
  const clamped = clampAndSnap(desc, value);
  this.values.set(paramIdx, clamped);
}

export function resetParam(
  this: StoreCtx,
  paramIdx: string,
): void {
  const desc = this.descriptors.get(paramIdx);
  if (!desc) return;
  this.values.set(paramIdx, desc.defaultValue);
}

export function resetCategory(
  this: StoreCtx,
  category: CalibrationCategory,
): void {
  for (const [id, desc] of this.descriptors) {
    if (desc.category === category) {
      this.values.set(id, desc.defaultValue);
    }
  }
}

export function resetAll(this: StoreCtx): void {
  for (const [id, desc] of this.descriptors) {
    this.values.set(id, desc.defaultValue);
  }
}

export function syncAllToBridge(this: StoreCtx): void {
  // Sync all params to bridge (no-op in test environment)
}

export function exportToJson(this: StoreCtx): string {
  const values: Record<string, number> = {};
  for (const [id, val] of this.values) {
    values[id] = val;
  }
  const payload: CalibrationExportPayload = {
    schema: 'abd.axionik.calibration.v1',
    synth: 'ABDAxionikVS',
    exportedAt: new Date().toISOString(),
    paramCount: this.values.size,
    values,
  };
  return JSON.stringify(payload, null, 2);
}

export function importFromJson(this: StoreCtx, jsonText: string): { applied: number; errors: string[] } {
  const errors: string[] = [];
  let applied = 0;
  try {
    const payload = JSON.parse(jsonText);
    const values = payload?.values;
    if (!values || typeof values !== 'object') {
      return { applied: 0, errors: ['No valid values found in JSON'] };
    }
    for (const [id, val] of Object.entries(values)) {
      if (this.descriptors.has(id)) {
        this.values.set(id, Number(val));
        applied++;
      }
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : 'Invalid JSON');
  }
  return { applied, errors };
}

export const clampAndSnap = (
  desc: { minValue?: number; maxValue?: number; stepSize?: number; isInteger?: boolean },
  value: number,
): number => {
  let v = value;
  if (desc.minValue !== undefined && v < desc.minValue) v = desc.minValue;
  if (desc.maxValue !== undefined && v > desc.maxValue) v = desc.maxValue;
  if (desc.isInteger) {
    v = Math.round(v);
  } else if (desc.stepSize && desc.stepSize > 0) {
    v = Math.round(v / desc.stepSize) * desc.stepSize;
  }
  return v;
};
