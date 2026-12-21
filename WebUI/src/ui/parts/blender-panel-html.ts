// ABDAxionikVS — ui/parts/blender-panel-html.ts
// Generación de string HTML del panel de Blender.

import { WebBridge } from '../../bridge/WebBridge.js';
import { ParamIdx } from '../../constants/paramIndices.js';
import {
  BLENDER_ALGORITHMS,
} from './blender-drawer-data.js';
import type { BlenderPanelCtx } from './blender-panel-state.js';
import { ALGO_SHORT_NAMES } from './blender-panel-state.js';

export function renderHtml(ctx: BlenderPanelCtx): string {
  ctx.curAlgoIdx = Math.max(0, Math.min(BLENDER_ALGORITHMS.length - 1, Math.round(WebBridge.getParam(ParamIdx.BlenderType, 0))));
  const initAmount = Math.round(WebBridge.getParam(ParamIdx.BlenderAmount, 0));
  const initLfo = Math.round(WebBridge.getParam(ParamIdx.BlenderLfoDepth, 0));
  const initAdsr1 = Math.round(WebBridge.getParam(ParamIdx.BlenderFreeADSR1Depth, 0));
  const initAdsr2 = Math.round(WebBridge.getParam(ParamIdx.BlenderFreeADSR2Depth, 0));
  const init4L4T = Math.round(WebBridge.getParam(ParamIdx.BlenderFree4L4TDepth, 0));

  // Columna 1 de algoritmos (0..4)
  const col1Html = BLENDER_ALGORITHMS.slice(0, 5).map((algo) => {
    const isCur = algo.id === ctx.curAlgoIdx;
    const shortName = ALGO_SHORT_NAMES[algo.id] || algo.name;
    return `<button type="button" class="btn btn-xs ${isCur ? 'btn-primary active' : 'btn-outline'}" data-algo-id="${algo.id}" title="${algo.name}: ${algo.desc}">${shortName}</button>`;
  }).join('');

  // Columna 2 de algoritmos (5..9)
  const col2Html = BLENDER_ALGORITHMS.slice(5, 10).map((algo) => {
    const isCur = algo.id === ctx.curAlgoIdx;
    const shortName = ALGO_SHORT_NAMES[algo.id] || algo.name;
    return `<button type="button" class="btn btn-xs ${isCur ? 'btn-primary active' : 'btn-outline'}" data-algo-id="${algo.id}" title="${algo.name}: ${algo.desc}">${shortName}</button>`;
  }).join('');

  return `
      <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; padding-bottom: 4px; border-bottom: 1px solid var(--color-panel-border-dim, rgba(255,255,255,0.08));">
        <div style="display: flex; align-items: center; gap: var(--space-2);">
          <span class="stick-label">BLENDER</span>
          <span class="panel-caption" style="font-size: 9.5px;">Resynator 1 &amp; 2 Spectral Fusion Engine</span>
        </div>
        <div class="panel-actions" style="display: flex; align-items: center; gap: 4px;">
          <button type="button" class="btn btn-xs btn-outline" id="btn-edit-blender-panel" title="Open Expanded Blender & Slicer [261..270]">Edit</button>
          <button type="button" class="btn btn-xs btn-outline btn-collapse-row" data-row="row-bottom" title="Colapsar / Descolapsar fila">▾</button>
        </div>
      </div>

      <div class="panel-body blender-panel-body" data-collapse-body>
        <div class="blender-left-controls">
          <div class="blender-crossfade-box">
            <span class="blender-xfade-label">R1</span>
            <div class="blender-slider-wrapper" data-param-index="${ParamIdx.BlenderAmount}">
              <input type="range" id="blender-crossfade-slider" class="abd-slider blender-crossfade-slider" min="-64" max="63" value="${initAmount}" step="1" title="Blender Amount: R1 (-64) to R2 (+63) [262]" />
            </div>
            <span class="blender-xfade-label">R2</span>
            <span class="hud-pill stat-num blender-amount-num" id="blender-amount-display">${initAmount > 0 ? '+' + initAmount : initAmount}</span>
          </div>

          <div class="blender-knobs-row">
            <div class="synth-knob-cell">
              <div id="blender-knob-lfo" data-param-index="${ParamIdx.BlenderLfoDepth}"></div>
              <span class="synth-knob-num stat-num" id="blender-val-lfo">${initLfo}</span>
              <span class="synth-knob-title">LFO DEPTH</span>
            </div>
            <div class="synth-knob-cell">
              <div id="blender-knob-adsr1" data-param-index="${ParamIdx.BlenderFreeADSR1Depth}"></div>
              <span class="synth-knob-num stat-num" id="blender-val-adsr1">${initAdsr1}</span>
              <span class="synth-knob-title">ADSR 1</span>
            </div>
            <div class="synth-knob-cell">
              <div id="blender-knob-adsr2" data-param-index="${ParamIdx.BlenderFreeADSR2Depth}"></div>
              <span class="synth-knob-num stat-num" id="blender-val-adsr2">${initAdsr2}</span>
              <span class="synth-knob-title">ADSR 2</span>
            </div>
            <div class="synth-knob-cell">
              <div id="blender-knob-4l4t" data-param-index="${ParamIdx.BlenderFree4L4TDepth}"></div>
              <span class="synth-knob-num stat-num" id="blender-val-4l4t">${init4L4T}</span>
              <span class="synth-knob-title">4L / 4T</span>
            </div>
          </div>
        </div>

        <aside class="silver-fx-column blender-fusion-col">
          <span class="silver-fx-col-title">FUSION MODE</span>
          <div class="blender-columns-wrapper">
            <div class="silver-pills-stack">
              ${col1Html}
            </div>
            <div class="silver-pills-stack">
              ${col2Html}
            </div>
          </div>
        </aside>
      </div>
    `;
}
