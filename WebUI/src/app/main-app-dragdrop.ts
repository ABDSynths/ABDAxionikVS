// ABDAxionikVS — src/app/main-app-dragdrop.ts
// Drag & Drop handler para main.ts.

import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';

export interface AppStateForDragDrop {
  state: any;
  bankDrawer: any;
  navbar: any;
  r1ScapeStick: any;
  r1SphereStick: any;
  r2ScapeStick: any;
  r2SphereStick: any;
  getParameterSetStickLabels: any;
}

export const createDragDropHandler = (state: AppStateForDragDrop): any => {
  const onDropModel = async (file: File, targetR: 1 | 2): Promise<void> => {
    const lower = file.name.toLowerCase();
    if (lower.endsWith('.json') || lower.endsWith('.nmmodel')) {
      if (state.state.engineMode !== 'expanded') {
        state.dragDropHandler?.showToast(
          '[MODE MISMATCH] Classic/Plus mode only supports .model v1. Switch to EXPANDED for Resynator v2 models.',
          4200
        );
        return;
      }
      try {
        const text = await file.text();
        WebBridge.loadExpandedModelJson(targetR, text);
      } catch (_err) {
        state.dragDropHandler?.showToast(`[PREFLIGHT ERROR] Could not read "${file.name}"`);
      }
      return;
    }
    const match = file.name.match(/^(\d{1,4})/);
    const slot = match ? parseInt(match[1], 10) : (targetR === 1 ? 42 : 511);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    state.navbar.setModelName(targetR, `#${String(slot).padStart(3, '0')} ${cleanName}`);
    state.updateResynatorModelUI(targetR, slot, cleanName);

    const parSet = slot % 10;
    if (targetR === 1) {
      state.r1ScapeStick?.setAllLayerLabels(getParameterSetStickLabels(parSet, 'scape'));
      state.r1SphereStick?.setAllLayerLabels(getParameterSetStickLabels(parSet, 'scape'));
      WebBridge.setParam(ParamIdx.R1ModellIndex, slot);
    } else {
      state.r2ScapeStick?.setAllLayerLabels(getParameterSetStickLabels(parSet, 'scape'));
      state.r2SphereStick?.setAllLayerLabels(getParameterSetStickLabels(parSet, 'sphere'));
      WebBridge.setParam(ParamIdx.R2ModellIndex, slot);
    }
    WebBridge.loadModelSlot(slot, targetR);
    console.log(`[ABDAxionikVS] DragDrop: Loaded model "${file.name}" to R${targetR} (Slot ${slot}, ParSet ${parSet})`);
  };

  const onDropPreset = async (file: File): Promise<void> => {
    let presetName = file.name.replace(/\.[^/.]+$/, '');
    try {
      const text = await file.text();
      WebBridge.loadPresetScript(text);
      const lines = text.split('\n');
      for (const line of lines.slice(0, 30)) {
        const m = line.match(/(?:soundname|name|preset)\s*[:=]?\s*["']?([^"'\r\n]+)["']?/i);
        if (m && m[1].trim()) {
          presetName = m[1].trim();
          break;
        }
      }
    } catch (_err) {
      // En caso de preset binario / fxp, mantener nombre de fichero
    }
    state.navbar.setPresetName(presetName);
    console.log(`[ABDAxionikVS] DragDrop: Loaded preset "${presetName}"`);
  };

  const onDropZip = (file: File): void => {
    console.log(`[ABDAxionikVS] DragDrop: Model package dropped "${file.name}"`);
  };

  return {
    onDropModel,
    onDropPreset,
    onDropZip,
  };
};
