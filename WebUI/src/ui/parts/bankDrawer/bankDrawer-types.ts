// ABDAxionikVS — src/ui/parts/bankDrawer/bankDrawer-types.ts
// Tipos e interfaz de opciones del BankDrawer.

export interface BankModelEntry {
  slot: number;
  name: string;
  folderName: string;
  zoneCount: number;
  parameterSet: number;
  complexity: number;
  sourceCount: number;
  modelPath?: string;
  files?: Map<string, ArrayBuffer>;
}

export interface BankPresetEntry {
  slot: number;
  name: string;
  category: string;
  modelIndex: number;
  r2ModelIndex?: number;
  r1Switch?: boolean;
  r2Switch?: boolean;
  parameterCount: number;
  soundPath?: string;
  files?: Map<string, ArrayBuffer>;
}

export interface BankSummary {
  folderName: string;
  models: BankModelEntry[];
  presets: BankPresetEntry[];
}

export interface BankDrawerHandlers {
  onSelectModel: (slot: number, resynator: 1 | 2) => void;
  onSelectExpandedModel?: (entry: import('@abdsynths/shared/contracts/axionikExpandedModel').AxionikDbModelEntry, resynator: 1 | 2) => void;
  onSelectPreset: (slot: number, name: string) => void;
  onSelectAxionikPreset?: (preset: import('./PresetModel.js').AxionikPreset) => void;
  onConfigureNeuronDbFolder?: () => void;
  onConfigureAxionikDbFolder?: () => void;
  onClearModels?: () => void;
}

export { PARAM_SET_NAMES, PARAMETER_SETS };
