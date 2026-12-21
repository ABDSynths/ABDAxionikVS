// ABDAxionikVS — src/ui/parts/shapersPanel/shapersPanel-updateParam.ts
// Manejo de actualización de parámetros para ShapersPanel.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { getActiveParamForS1, getActiveParamForS2, getActiveParamForS3 } from './shapersPanel-state.js';

export function updateParam(
  panel: {
    s1Mode: 'amp' | 'res' | 'free';
    s2Mode: 'amp' | 'res' | 'free';
    s3Mode: 'filter' | 'efx';
    s1Slots: any[];
    s2Slots: any[];
    s3Slots: any[];
    updateS1LabelsAndSync: () => void;
    updateS2LabelsAndSync: () => void;
    updateS3LabelsAndSync: () => void;
  },
  idx: number,
  val: number
): void {
  if (idx === ParamIdx.Shaper12Status) {
    const s12Mode = val === 0 ? 'res' : (val === 1 ? 'amp' : 'free');
    panel.s1Mode = s12Mode;
    panel.s2Mode = s12Mode;
    panel.updateS1LabelsAndSync();
    panel.updateS2LabelsAndSync();
    return;
  }
  if (idx === ParamIdx.ShaperResySelect) {
    panel.updateS1LabelsAndSync();
    panel.updateS2LabelsAndSync();
    return;
  }
  if (idx === ParamIdx.Shaper3Status) {
    panel.s3Mode = val === 0 ? 'efx' : 'filter';
    panel.updateS3LabelsAndSync();
    return;
  }
  if (idx === ParamIdx.R1AmpEnvMode || idx === ParamIdx.R1ResEnvMode || idx === ParamIdx.R1FreeEnvMode) {
    panel.updateS1LabelsAndSync();
    return;
  }
  if (idx === ParamIdx.R2AmpEnvMode || idx === ParamIdx.R2ResEnvMode || idx === ParamIdx.R2FreeEnvMode) {
    panel.updateS2LabelsAndSync();
    return;
  }
  if (idx === ParamIdx.FilterEnvMode) {
    panel.updateS3LabelsAndSync();
    return;
  }

  for (let i = 0; i < 4; i++) {
    if (getActiveParamForS1(panel.s1Mode, i) === idx) {
      const slot = panel.s1Slots[i];
      if (slot) {
        const norm = Math.max(0, Math.min(1, val / 127.0));
        slot.wheel.setValue(val, false);
        slot.ladder.setValue(norm);
        slot.readoutEl.textContent = String(Math.round(val));
      }
      return;
    }
  }

  for (let i = 0; i < 4; i++) {
    if (getActiveParamForS2(panel.s2Mode, i) === idx) {
      const slot = panel.s2Slots[i];
      if (slot) {
        const norm = Math.max(0, Math.min(1, val / 127.0));
        slot.wheel.setValue(val, false);
        slot.ladder.setValue(norm);
        slot.readoutEl.textContent = String(Math.round(val));
      }
      return;
    }
  }

  for (let i = 0; i < 4; i++) {
    if (getActiveParamForS3(panel.s3Mode, i) === idx) {
      const slot = panel.s3Slots[i];
      if (slot) {
        const maxVal = panel.s3Mode === 'efx' && (i === 0 || i === 1 || i === 2) ? 100 : 127;
        const norm = Math.max(0, Math.min(1, val / maxVal));
        slot.wheel.setValue(val, false);
        slot.ladder.setValue(norm);
        slot.readoutEl.textContent = String(Math.round(val));
      }
      return;
    }
  }
}
