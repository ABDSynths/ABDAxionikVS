// ABDAxionikVS — src/ui/parts/shapersPanel/shapersPanel-sync.ts
// Sincronización global de modos para ShapersPanel.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';

export function syncAll(panel: {
  s1Mode: 'amp' | 'res' | 'free';
  s2Mode: 'amp' | 'res' | 'free';
  s3Mode: 'filter' | 'efx';
  updateS1LabelsAndSync: () => void;
  updateS2LabelsAndSync: () => void;
  updateS3LabelsAndSync: () => void;
}): void {
  const s12Status = Math.round(WebBridge.getParam(ParamIdx.Shaper12Status, 1));
  const s12Mode = s12Status === 0 ? 'res' : (s12Status === 1 ? 'amp' : 'free');
  panel.s1Mode = s12Mode;
  panel.s2Mode = s12Mode;

  const s3Status = Math.round(WebBridge.getParam(ParamIdx.Shaper3Status, 1));
  panel.s3Mode = s3Status === 0 ? 'efx' : 'filter';

  panel.updateS1LabelsAndSync();
  panel.updateS2LabelsAndSync();
  panel.updateS3LabelsAndSync();
}
