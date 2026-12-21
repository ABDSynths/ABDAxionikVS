// ABDAxionikVS — src/ui/parts/topLcdBar/topLcdBar-state.ts
// Estado, refrescos y helpers de TopLcdBar.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { formatGraphEditorValue } from './topLcdBar-adsr.js';

export const BLENDER_SHORT_NAMES = [
  'Mix', 'Chromo', 'TransSph', 'CrossMrp', 'InterMrp',
  'DynTrans', 'DynCross', 'VelCross', 'VelChrom', 'RingBlnd',
];

export function composeCenterIdleLines(paramMap: Map<number, any>): [string, string] {
  const bldType = Math.max(
    0,
    Math.min(BLENDER_SHORT_NAMES.length - 1, Math.round(WebBridge.getParam(ParamIdx.BlenderType, 0)))
  );
  const bldAmt = Math.round(WebBridge.getParam(ParamIdx.BlenderAmount, 0));
  const line0 = `Preset BLD:${BLENDER_SHORT_NAMES[bldType].slice(0, 5)} ${formatGraphEditorValue(bldAmt, -64, 63)}`;
  return [line0, `NEURON VS · VOX 00/12`];
}

export function formatEditingItem(item: any, paramMap: Map<number, any>): string {
  if (!item || !item.paramId) return '';
  const idx = Number(item.paramId);
  if (!Number.isFinite(idx)) return item.label ?? '';
  const def = paramMap.get(idx);
  if (!def) return '';
  const val = WebBridge.getParam(idx, def.defaultValue);
  const formatted = formatGraphEditorValue(val, def.min, def.max, item.choices);
  const nrpnMsb = (idx >> 7) & 0x7f;
  const nrpnLsb = idx & 0x7f;
  return `${formatted} [N:${String(nrpnMsb).padStart(2, '0')}:${String(nrpnLsb).padStart(3, '0')}]`;
}

export function nudgeParameter(
  paramIdx: number,
  delta: number,
  paramMap: Map<number, any>
): void {
  const def = paramMap.get(paramIdx);
  if (!def) return;
  const cur = WebBridge.getParam(paramIdx, def.defaultValue);
  const step = def.step || 1;
  const next = Math.max(def.min, Math.min(def.max, Math.round(cur + delta * step)));
  if (next !== cur) {
    WebBridge.setParam(paramIdx, next);
  }
}
