// ABDAxionikVS — src/ui/parts/bankDrawer/bankDrawer-storage.ts
// Persistencia en localStorage y evaluación/normalización de catálogos de modelos y presets.

import type { AxionikDbModelEntry } from '@abdsynths/shared/contracts/axionikExpandedModel';
import { PARAM_SET_NAMES } from '../../AxionikParameterSet.js';
import {
  STORAGE_FOLDER_KEY,
  STORAGE_BANK_KEY,
  STORAGE_AXIONIK_BANK_KEY,
} from './bankDrawer-constants.js';
import type { BankSummary } from './bankDrawer-types.js';

export interface RestoredBankState {
  currentBank?: BankSummary;
  axionikModels?: AxionikDbModelEntry[];
  axionikFolderName?: string;
}

export function restoreBankState(): RestoredBankState {
  const result: RestoredBankState = {};
  if (typeof window === 'undefined' || !window.localStorage) return result;
  try {
    const storedBank = window.localStorage.getItem(STORAGE_BANK_KEY);
    if (storedBank) {
      const parsed = JSON.parse(storedBank);
      if (parsed) result.currentBank = parsed;
    }
    const storedAxModels = window.localStorage.getItem(STORAGE_AXIONIK_BANK_KEY);
    if (storedAxModels) {
      const parsed = JSON.parse(storedAxModels);
      if (parsed) result.axionikModels = parsed;
    }
    const storedFolder = window.localStorage.getItem(STORAGE_FOLDER_KEY);
    if (storedFolder) result.axionikFolderName = storedFolder;
  } catch {
    // Ignore corrupt storage
  }
  return result;
}

export function persistBankState(
  currentBank: BankSummary,
  axionikModels: AxionikDbModelEntry[],
  axionikFolderName: string
): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_BANK_KEY, JSON.stringify(currentBank));
    window.localStorage.setItem(STORAGE_AXIONIK_BANK_KEY, JSON.stringify(axionikModels));
    window.localStorage.setItem(STORAGE_FOLDER_KEY, axionikFolderName);
  } catch {
    // Ignore quota errors
  }
}

export function evaluateBankSummary(bank: BankSummary): {
  bank: BankSummary;
  evaluation: { inUseModelCount: number };
} {
  const models = bank.models.map((m) => ({
    ...m,
    parameterSet: m.parameterSet ?? 0,
    complexity: m.complexity ?? 5,
  }));
  const presets = bank.presets.map((p) => ({
    ...p,
    modelIndex: p.modelIndex ?? p.slot,
    r2ModelIndex: p.r2ModelIndex ?? 511,
    category: p.category || 'General',
  }));
  return {
    bank: { ...bank, models, presets },
    evaluation: { inUseModelCount: models.length },
  };
}

export function normalizeBankLibrary(
  bank: BankSummary,
  modelMetadata: Record<number, [number, number]>,
  presetMetadata: Record<number, [number, string]>,
  presetR2Models: Record<number, number>
): BankSummary {
  const models = bank.models.map((m) => {
    const meta = modelMetadata[m.slot];
    return {
      ...m,
      parameterSet: meta ? meta[0] : (m.parameterSet ?? 0),
      complexity: meta ? meta[1] : (m.complexity ?? 5),
    };
  });

  const presets = bank.presets.map((p) => {
    const pMeta = presetMetadata[p.slot];
    const mIdx = pMeta ? pMeta[0] : (p.modelIndex ?? p.slot);
    const r2Idx = p.r2ModelIndex ?? presetR2Models[p.slot] ?? 511;
    const rawCat = pMeta
      ? pMeta[1]
      : (p.category && p.category !== 'Sound' && p.category !== 'General'
        ? p.category
        : (PARAM_SET_NAMES[mIdx % 10] || 'General'));
    return {
      ...p,
      modelIndex: mIdx,
      r2ModelIndex: r2Idx,
      category: rawCat,
    };
  });

  return { ...bank, models, presets };
}
