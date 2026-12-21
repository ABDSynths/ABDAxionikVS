// ABDAxionikVS — ui/parts/blender-panel-mount.ts
// Montaje DOM, event listeners e inicialización de knobs del panel de Blender.

import { mountAxionikKnob } from '../axionikUnitKit.js';
import { WebBridge } from '../../bridge/WebBridge.js';
import { ParamIdx } from '../../constants/paramIndices.js';
import { renderHtml } from './blender-panel-html.js';
import type { BlenderPanelCtx } from './blender-panel-state.js';
import { selectAlgo } from './blender-panel-actions.js';

export function render(ctx: BlenderPanelCtx): void {
  ctx.curAlgoIdx = Math.max(0, Math.min(9, Math.round(WebBridge.getParam(ParamIdx.BlenderType, 0))));
  const initAmount = Math.round(WebBridge.getParam(ParamIdx.BlenderAmount, 0));
  const initLfo = Math.round(WebBridge.getParam(ParamIdx.BlenderLfoDepth, 0));
  const initAdsr1 = Math.round(WebBridge.getParam(ParamIdx.BlenderFreeADSR1Depth, 0));
  const initAdsr2 = Math.round(WebBridge.getParam(ParamIdx.BlenderFreeADSR2Depth, 0));
  const init4L4T = Math.round(WebBridge.getParam(ParamIdx.BlenderFree4L4TDepth, 0));

  ctx.rootEl = document.createElement('section');
  ctx.rootEl.className = 'synth-panel-card blender-panel-card';
  ctx.rootEl.innerHTML = renderHtml(ctx);

  ctx.container.appendChild(ctx.rootEl);

  // Cache elements
  ctx.amountSlider = ctx.rootEl.querySelector('#blender-crossfade-slider');
  ctx.amountDisplay = ctx.rootEl.querySelector('#blender-amount-display');

  // Attach listeners
  ctx.rootEl.querySelector('#btn-edit-blender-panel')?.addEventListener('click', () => {
    ctx.options.onEdit?.();
  });

  // Algoritmos buttons
  ctx.rootEl.querySelectorAll('button[data-algo-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget as HTMLElement;
      const id = parseInt(target.getAttribute('data-algo-id') || '0', 10);
      selectAlgo(ctx, id);
    });
  });

  // Crossfade amount slider
  ctx.amountSlider?.addEventListener('input', () => {
    if (!ctx.amountSlider) return;
    const val = parseInt(ctx.amountSlider.value, 10);
    WebBridge.setParam(ParamIdx.BlenderAmount, val);
    if (ctx.amountDisplay) ctx.amountDisplay.textContent = val > 0 ? `+${val}` : String(val);
  });

  // Init Knobs via UnitKit
  initKnobs(ctx, initLfo, initAdsr1, initAdsr2, init4L4T);
}

export function initKnobs(
  ctx: BlenderPanelCtx,
  initLfo: number,
  initAdsr1: number,
  initAdsr2: number,
  init4L4T: number,
): void {
  const defs: Array<[string, string, number, number]> = [
    ['#blender-knob-lfo', '#blender-val-lfo', ParamIdx.BlenderLfoDepth, initLfo],
    ['#blender-knob-adsr1', '#blender-val-adsr1', ParamIdx.BlenderFreeADSR1Depth, initAdsr1],
    ['#blender-knob-adsr2', '#blender-val-adsr2', ParamIdx.BlenderFreeADSR2Depth, initAdsr2],
    ['#blender-knob-4l4t', '#blender-val-4l4t', ParamIdx.BlenderFree4L4TDepth, init4L4T],
  ];
  for (const [mountSel, valSel, paramIdx, initVal] of defs) {
    const mount = ctx.rootEl?.querySelector(mountSel) as HTMLElement | null;
    const valEl = ctx.rootEl?.querySelector(valSel) as HTMLElement | null;
    if (valEl) ctx.valEls.set(paramIdx, valEl);
    if (!mount) continue;
    mountAxionikKnob(
      mount,
      ctx.scope,
      paramIdx,
      { label: '', min: 0, max: 127, intStep: true, defaultValue: initVal },
      { showValue: false, onParamInput: (_k: string, wire: number) => { if (valEl) valEl.textContent = String(Math.round(wire)); } },
    );
  }
}
