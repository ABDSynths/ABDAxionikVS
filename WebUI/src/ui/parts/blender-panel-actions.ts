// ABDAxionikVS — ui/parts/blender-panel-actions.ts
// Acciones del panel de Blender: selección de algoritmo y actualización de parámetros.

import { WebBridge } from '../../bridge/WebBridge.js';
import { ParamIdx } from '../../constants/paramIndices.js';
import {
  BLENDER_ALGORITHMS,
} from './blender-drawer-data.js';
import type { BlenderPanelCtx } from './blender-panel-state.js';

export function selectAlgo(ctx: BlenderPanelCtx, id: number): void {
  ctx.curAlgoIdx = Math.max(0, Math.min(BLENDER_ALGORITHMS.length - 1, id));
  WebBridge.setParam(ParamIdx.BlenderType, ctx.curAlgoIdx);
  updateAlgoUi(ctx, ctx.curAlgoIdx);
}

export function updateAlgoUi(ctx: BlenderPanelCtx, id: number): void {
  ctx.curAlgoIdx = Math.max(0, Math.min(BLENDER_ALGORITHMS.length - 1, id));
  ctx.rootEl?.querySelectorAll('button[data-algo-id]').forEach((btn) => {
    const btnId = parseInt(btn.getAttribute('data-algo-id') || '0', 10);
    const isCur = btnId === ctx.curAlgoIdx;
    btn.classList.toggle('active', isCur);
    btn.classList.toggle('btn-primary', isCur);
    btn.classList.toggle('btn-outline', !isCur);
  });
}

export function updateParam(ctx: BlenderPanelCtx, idx: number, val: number): void {
  if (idx === ParamIdx.BlenderType) {
    updateAlgoUi(ctx, Math.round(val));
    return;
  }
  if (idx === ParamIdx.BlenderAmount) {
    const rounded = Math.round(val);
    if (ctx.amountSlider) ctx.amountSlider.value = String(rounded);
    if (ctx.amountDisplay) ctx.amountDisplay.textContent = rounded > 0 ? `+${rounded}` : String(rounded);
    return;
  }
  if (ctx.valEls.has(idx)) {
    ctx.scope.setParamVisual(String(idx), val);
    const vEl = ctx.valEls.get(idx);
    if (vEl) vEl.textContent = String(Math.round(val));
  }
}

export function updateAll(ctx: BlenderPanelCtx, values: number[]): void {
  if (!Array.isArray(values) || values.length === 0) return;
  updateParam(ctx, ParamIdx.BlenderType, values[ParamIdx.BlenderType] ?? 0);
  updateParam(ctx, ParamIdx.BlenderAmount, values[ParamIdx.BlenderAmount] ?? 0);
  updateParam(ctx, ParamIdx.BlenderLfoDepth, values[ParamIdx.BlenderLfoDepth] ?? 0);
  updateParam(ctx, ParamIdx.BlenderFreeADSR1Depth, values[ParamIdx.BlenderFreeADSR1Depth] ?? 0);
  updateParam(ctx, ParamIdx.BlenderFreeADSR2Depth, values[ParamIdx.BlenderFreeADSR2Depth] ?? 0);
  updateParam(ctx, ParamIdx.BlenderFree4L4TDepth, values[ParamIdx.BlenderFree4L4TDepth] ?? 0);
}
