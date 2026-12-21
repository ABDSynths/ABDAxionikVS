// ABDAxionikVS — src/app/main-app-models.ts
// Lógica de modelos y presets para main.ts.

import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { PARAM_DEFINITIONS } from '../generated/parameters.gen.js';
import { getCanonicalModelName } from '../ui/NeuronCatalogMetadata.js';
import { getCanonicalPresetInfo } from '../ui/presetCategories.js';
import { createExtendedStateForSave } from '../ui/PresetModel.js';
import type { AxionikExtendedState, AxionikPreset } from '../ui/PresetModel.js';
import type { ResynatorModelIdentity } from '../ui/ResynatorModelIdentity.js';
import { findExpandedModelCatalogEntry } from '../ui/ResynatorModelIdentity.js';
import { applyPresetExtendedState } from './applyPresetExtendedState.js';
import { downloadPresetFile } from '../ui/PresetModel.js';

export interface AppStateForModels {
  currentPresetName: string;
  currentR1ModelName: string;
  currentR2ModelName: string;
  currentR1ParameterSet: number;
  currentR2ParameterSet: number;
  targetResynatorForModelPick: 1 | 2;
  r1ScapeStick: any;
  r1SphereStick: any;
  r2ScapeStick: any;
  r2SphereStick: any;
  shapersPanel: any;
  nukeDrawer: any;
  topLcdBar: any;
  bankDrawer: any;
  navbar: any;
  hardwareDumpsDrawer: any;
  updateResynatorModelUI: (
    resynator: 1 | 2,
    slot: number,
    name?: string,
    parameterSet?: number,
  ) => ResynatorModelIdentity;
  updateResySwitchButton: (resy: 1 | 2, enabled: boolean) => void;
  applyAllParamsToUI: (values: number[]) => void;
}

export const applyPresetEngineMode = (
  preset: AxionikPreset,
  webBridge: typeof WebBridge,
  navbar: any,
  bankDrawer: any,
): void => {
  if (!preset.engineMode) return;
  let uiMode: 'classic' | 'plus' | 'expanded';
  if (preset.engineMode === 'classic') {
    uiMode = 'classic';
  } else if (preset.engineMode === 'plus') {
    uiMode = 'plus';
  } else if (preset.engineMode === 'extended') {
    uiMode = 'expanded';
  } else {
    uiMode = 'classic';
  }
  WebBridge.setEngineMode(uiMode);
  navbar?.setEngineMode(uiMode);
  bankDrawer?.setEngineMode(uiMode);
};

export const applyAxionikPreset = (
  state: AppStateForModels,
  preset: AxionikPreset,
): void => {
  const WebBridge = (window as any).WebBridge;
  applyPresetEngineMode(preset, WebBridge, state.navbar, state.bankDrawer);
  const r1Id = preset.models?.resynator1?.id ?? 511;
  const r2Id = preset.models?.resynator2?.id ?? 511;
  const r1Name = preset.models?.resynator1?.name || getCanonicalModelName(r1Id);
  const r2Name = preset.models?.resynator2?.name || getCanonicalModelName(r2Id);

  state.updateResynatorModelUI(1, r1Id, r1Name);
  state.updateResynatorModelUI(2, r2Id, r2Name);
  state.navbar?.setModelName(1, `#${String(r1Id).padStart(3, '0')} ${r1Name}`);
  navbar?.setModelName(2, `#${String(r2Id).padStart(3, '0')} ${r2Name}`);

  const r1Meta = (window as any).MODEL_METADATA[r1Id];
  const r1ParSet = r1Meta ? r1Meta[0] : (r1Id % 10);
  state.r1ScapeStick?.setAllLayerLabels(getParameterSetStickLabels(r1ParSet, 'scape'));
  state.r1SphereStick?.setAllLayerLabels(getParameterSetStickLabels(r1ParSet, 'sphere'));

  const r2Meta = (window as any).MODEL_METADATA[r2Id];
  const r2ParSet = r2Meta ? r2Meta[0] : (r2Id % 10);
  state.r2ScapeStick?.setAllLayerLabels(getParameterSetStickLabels(r2ParSet, 'scape'));
  state.r2SphereStick?.setAllLayerLabels(getParameterSetStickLabels(r2ParSet, 'sphere'));

  for (const [idxStr, val] of Object.entries(preset.parameters || {})) {
    const idx = parseInt(idxStr, 10);
    if (!isNaN(idx)) {
      WebBridge.setParam(idx, val);
    }
  }

  state.navbar?.setPresetName(preset.meta.name);
  state.topLcdBar?.setPresetInfo(0, preset.meta.name);
  applyPresetExtendedState(preset);
  state.shapersPanel?.syncAll();
  state.nukeDrawer?.syncAll();
  state.topLcdBar?.refreshAll();
  console.log(`[ABDAxionikVS] Preset "${preset.meta.name}" cargado con éxito`);
};
