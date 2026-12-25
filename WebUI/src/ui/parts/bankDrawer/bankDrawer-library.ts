// ABDAxionikVS — src/ui/parts/bankDrawer/bankDrawer-library.ts
// Lógica de refresco, sincronización de catálogo y evaluación de biblioteca.

import { WebBridge } from '../../../bridge/WebBridge.js';
import type { createBankShell } from '@abdsynths/shared/components/bank/bankShell.js';
import type { AxionikDbModelEntry } from '@abdsynths/shared/contracts/axionikExpandedModel';
import { resolveAxionikParameterSet } from '../../AxionikParameterSet.js';
import type { BankModelEntry, BankPresetEntry, BankSummary } from './bankDrawer-types.js';
import { normalizeBankLibrary } from './bankDrawer-storage.js';

declare function createCanonicalBank(): BankSummary;
declare const MODEL_METADATA: Record<number, [number, number]>;
declare const PRESET_METADATA: Record<number, [number, string]>;
declare const PRESET_R2_MODELS: Record<number, number>;

export interface CatalogSyncPayload {
  folderName?: string;
  models?: BankModelEntry[];
  presets?: BankPresetEntry[];
  axionikFolderName?: string;
  axionikModels?: AxionikDbModelEntry[];
}

export function applyCatalogSync(
  currentBank: BankSummary,
  axionikFolderName: string,
  axionikModels: AxionikDbModelEntry[],
  data: CatalogSyncPayload
): { currentBank: BankSummary; axionikFolderName: string; axionikModels: AxionikDbModelEntry[]; bankChanged: boolean } {
  let nextBank = currentBank;
  let nextAxFolder = axionikFolderName;
  let nextAxModels = axionikModels;
  let bankChanged = false;

  if (Array.isArray(data.axionikModels)) {
    nextAxFolder = data.axionikFolderName || 'AxionikDB';
    nextAxModels = data.axionikModels.map((m) => ({
      ...m,
      parameterSet: resolveAxionikParameterSet(m.category || '', m.parameterSet),
    }));
  }

  if (Array.isArray(data.models) && Array.isArray(data.presets) && (data.models.length > 0 || data.presets.length > 0)) {
    nextBank = {
      folderName: data.folderName || 'NeuronDB (Disk Sync)',
      models: data.models,
      presets: data.presets,
    };
    bankChanged = true;
  }

  return { currentBank: nextBank, axionikFolderName: nextAxFolder, axionikModels: nextAxModels, bankChanged };
}

export function buildRefreshedLibrary(currentBank: BankSummary): BankSummary {
  let nextBank = currentBank;
  if (nextBank.models.length === 0 && typeof createCanonicalBank === 'function') {
    const canonical = createCanonicalBank();
    nextBank = { folderName: canonical.folderName, models: canonical.models, presets: canonical.presets };
  }
  return normalizeBankLibrary(
    nextBank,
    typeof MODEL_METADATA !== 'undefined' ? MODEL_METADATA : {},
    typeof PRESET_METADATA !== 'undefined' ? PRESET_METADATA : {},
    typeof PRESET_R2_MODELS !== 'undefined' ? PRESET_R2_MODELS : {}
  );
}

export function runRefreshBankTask(
  shell: ReturnType<typeof createBankShell>,
  onRefreshLibrary: () => BankSummary
): void {
  shell.setFooterStatus('Refreshing library…');
  shell.flashStatus('Refreshing library…', 'working');
  shell.setBusy('refresh', true);
  window.setTimeout(() => {
    try {
      WebBridge.scanBank();
      const bank = onRefreshLibrary();
      shell.flashStatus(`Library refreshed · ${bank.models.length} models, ${bank.presets.length} presets`, 'ok');
    } catch (err) {
      const message = `Refresh failed: ${err instanceof Error ? err.message : String(err)}`;
      shell.setFooterStatus(message);
      shell.flashStatus(message, 'error');
    } finally {
      shell.setBusy('refresh', false);
    }
  }, 60);
}
