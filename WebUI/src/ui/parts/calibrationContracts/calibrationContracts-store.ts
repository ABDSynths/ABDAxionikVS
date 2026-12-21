// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-store.ts
// Clase CalibrationStore: estado reactivo de calibración DSP con persistencia localStorage.

import {
  CALIBRATION_REGISTRY,
} from './calibrationContracts-registry.js';
import { CALIBRATION_STORAGE_KEY } from './calibrationContracts-i18n.js';
import type { CalibrationParamDescriptor, CalibrationChangeListener } from './calibrationContracts-types.js';
import type { CalibrationCategory } from './calibrationContracts-types.js';
import {
  setValue as setValueFn,
  resetParam as resetParamFn,
  resetCategory as resetCategoryFn,
  resetAll as resetAllFn,
  syncAllToBridge as syncAllToBridgeFn,
  exportToJson as exportToJsonFn,
  importFromJson as importFromJsonFn,
} from './calibrationContracts-store-actions.js';

export class CalibrationStore {
  private values: Map<string, number> = new Map();
  private descriptors: Map<string, CalibrationParamDescriptor> = new Map();
  private listeners: Set<CalibrationChangeListener> = new Set();

  constructor() {
    for (const desc of CALIBRATION_REGISTRY) {
      this.descriptors.set(desc.id, desc);
      this.values.set(desc.id, desc.defaultValue);
    }
    this.loadFromStorage();
  }

  public getDescriptor(id: string): CalibrationParamDescriptor | undefined {
    return this.descriptors.get(id);
  }

  public getAllDescriptors(): readonly CalibrationParamDescriptor[] {
    return CALIBRATION_REGISTRY;
  }

  public getValue(id: string): number {
    const desc = this.descriptors.get(id);
    if (!desc) return 0;
    return this.values.has(id) ? (this.values.get(id) as number) : desc.defaultValue;
  }

  public clampAndSnap(desc: CalibrationParamDescriptor, rawValue: number): number {
    if (!Number.isFinite(rawValue)) return desc.defaultValue;
    let clamped = Math.max(desc.minValue, Math.min(desc.maxValue, rawValue));
    if (desc.isInteger) {
      clamped = Math.round(clamped);
    } else if (desc.stepSize > 0) {
      const decimals = this.getStepDecimals(desc.stepSize);
      clamped = Number(clamped.toFixed(decimals));
    }
    return clamped;
  }

  public getStepDecimals(step: number): number {
    const str = String(step);
    const dot = str.indexOf('.');
    return dot === -1 ? 0 : str.length - dot - 1;
  }

  public formatValue(id: string, val?: number): string {
    const desc = this.descriptors.get(id);
    if (!desc) return String(val ?? 0);
    const v = val !== undefined ? val : this.getValue(id);
    if (desc.isInteger) return String(Math.round(v));
    const decimals = Math.max(1, this.getStepDecimals(desc.stepSize));
    return v.toFixed(decimals);
  }

  public isModified(id: string): boolean {
    const desc = this.descriptors.get(id);
    if (!desc) return false;
    const current = this.getValue(id);
    return Math.abs(current - desc.defaultValue) > 1e-6;
  }

  public getModifiedCount(): number {
    let count = 0;
    for (const desc of CALIBRATION_REGISTRY) {
      if (this.isModified(desc.id)) count++;
    }
    return count;
  }

  public getCategoryModifiedCount(category: CalibrationCategory): number {
    let count = 0;
    for (const desc of CALIBRATION_REGISTRY) {
      if (desc.category === category && this.isModified(desc.id)) count++;
    }
    return count;
  }

  public onChange(listener: CalibrationChangeListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(id: string, value: number): void {
    for (const listener of this.listeners) {
      try {
        listener(id, value);
      } catch (err) {
        console.error('[CalibrationStore Listener Error]', err);
      }
    }
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const raw = window.localStorage.getItem(CALIBRATION_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const map = parsed?.values && typeof parsed.values === 'object' ? parsed.values : parsed;
      if (!map || typeof map !== 'object') return;
      for (const desc of CALIBRATION_REGISTRY) {
        if (Object.prototype.hasOwnProperty.call(map, desc.id)) {
          const v = Number(map[desc.id]);
          if (Number.isFinite(v)) {
            this.values.set(desc.id, this.clampAndSnap(desc, v));
          }
        }
      }
    } catch {
      // Ignore corrupt storage
    }
  }

  private saveToStorage(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const valuesObj: Record<string, number> = {};
      for (const desc of CALIBRATION_REGISTRY) {
        valuesObj[desc.id] = this.getValue(desc.id);
      }
      window.localStorage.setItem(CALIBRATION_STORAGE_KEY, JSON.stringify({ values: valuesObj }));
    } catch {
      // Ignore quota errors
    }
  }
}

// Mezclar métodos de acción en el prototype
Object.assign(CalibrationStore.prototype, {
  setValue: setValueFn as any,
  resetParam: resetParamFn as any,
  resetCategory: resetCategoryFn as any,
  resetAll: resetAllFn as any,
  syncAllToBridge: syncAllToBridgeFn as any,
  exportToJson: exportToJsonFn as any,
  importFromJson: importFromJsonFn as any,
});

export const calibrationStore = new CalibrationStore();
