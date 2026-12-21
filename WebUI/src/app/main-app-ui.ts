// ABDAxionikVS — src/app/main-app-ui.ts
// Lógica de UI para main.ts.

import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { getParameterSetStickLabels } from '../ui/stickLabels.js';

export interface AppStateForUI {
  state: any;
  updateResynatorModelUI: any;
  updateResySwitchButton: any;
  applyAllParamsToUI: any;
  refreshI18n: () => void;
}

export const updateResynatorModelUI = (
  state: AppStateForUI,
  resynator: 1 | 2,
  slot: number,
  name?: string,
  parameterSet?: number,
): ResynatorModelIdentity => {
  const WebBridge = (window as any).WebBridge;
  const isR1 = resynator === 1;
  const captionEl = document.getElementById(isR1 ? 'r1-model-caption' : 'r2-model-caption');
  const slotEl = document.getElementById(isR1 ? 'r1-model-slot' : 'r2-model-slot');

  if (slotEl) {
    slotEl.textContent = `#${String(slot).padStart(3, '0')}`;
  }

  const identity = resolveResynatorModelIdentity({
    slot,
    name,
    parameterSet,
    catalog: state.bankDrawer?.getBank().models,
  });
  const modelName = identity.name;

  if (isR1) {
    state.currentR1ModelName = modelName;
    state.currentR1ParameterSet = identity.parameterSet;
  } else {
    state.currentR2ModelName = modelName;
    state.currentR2ParameterSet = identity.parameterSet;
  }

  if (captionEl) {
    captionEl.textContent = modelName;
    captionEl.title = `Model #${slot}: ${modelName}`;
  }
  state.topLcdBar?.setModelInfo(resynator, slot, modelName);
  ResynatorDrawer.syncModelInfo(resynator, modelName, identity.parameterSet);
  return identity;
};

import { ResynatorModelIdentity } from '../ui/ResynatorModelIdentity.js';
import { resolveResynatorModelIdentity } from '../ui/ResynatorModelIdentity.js';
