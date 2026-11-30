/**
 * ABDAxionikVS — BlenderPanel.ts
 * Dedicated 1-unit hardware panel for Blender (Resynator 1 & 2 Fusion Engine).
 * Occupies col-span-1 in the bottom row.
 * 100% tokenized with @abdsynths/shared design tokens and Knob components.
 */

import { UnitBindingScope } from '@abdsynths/shared/components/unit-kit';
import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { BLENDER_ALGORITHMS } from './BlenderDrawer.js';
import { mountAxionikKnob } from './axionikUnitKit.js';

export interface BlenderPanelOptions {
  onEdit?: () => void;
}

const ALGO_SHORT_NAMES = [
  'Mix', 'Chromo', 'Trans', 'Crossfade', 'Interfere',
  'Dyn Trans', 'Dyn Cross', 'Vel Cross', 'Vel Chromo', 'Ring Mod'
];

export class BlenderPanel {
  private container: HTMLElement;
  private options: BlenderPanelOptions;
  private rootEl: HTMLElement | null = null;

  private scope = new UnitBindingScope();
  private valEls = new Map<number, HTMLElement>();

  // Elements
  private curAlgoIdx: number = 0;
  private amountSlider: HTMLInputElement | null = null;
  private amountDisplay: HTMLElement | null = null;

  constructor(container: HTMLElement, options: BlenderPanelOptions = {}) {
    this.container = container;
    this.options = options;
    this.render();
  }

  private render(): void {
    this.curAlgoIdx = Math.max(0, Math.min(BLENDER_ALGORITHMS.length - 1, Math.round(WebBridge.getParam(ParamIdx.BlenderType, 0))));
    const initAmount = Math.round(WebBridge.getParam(ParamIdx.BlenderAmount, 0));
    const initLfo = Math.round(WebBridge.getParam(ParamIdx.BlenderLfoDepth, 0));
    const initAdsr1 = Math.round(WebBridge.getParam(ParamIdx.BlenderFreeADSR1Depth, 0));
    const initAdsr2 = Math.round(WebBridge.getParam(ParamIdx.BlenderFreeADSR2Depth, 0));
    const init4L4T = Math.round(WebBridge.getParam(ParamIdx.BlenderFree4L4TDepth, 0));

    // Columna 1 de algoritmos (0..4)
    const col1Html = BLENDER_ALGORITHMS.slice(0, 5).map((algo) => {
      const isCur = algo.id === this.curAlgoIdx;
      const shortName = ALGO_SHORT_NAMES[algo.id] || algo.name;
      return `<button type="button" class="btn btn-xs ${isCur ? 'btn-primary active' : 'btn-outline'}" data-algo-id="${algo.id}" title="${algo.name}: ${algo.desc}">${shortName}</button>`;
    }).join('');

    // Columna 2 de algoritmos (5..9)
    const col2Html = BLENDER_ALGORITHMS.slice(5, 10).map((algo) => {
      const isCur = algo.id === this.curAlgoIdx;
      const shortName = ALGO_SHORT_NAMES[algo.id] || algo.name;
      return `<button type="button" class="btn btn-xs ${isCur ? 'btn-primary active' : 'btn-outline'}" data-algo-id="${algo.id}" title="${algo.name}: ${algo.desc}">${shortName}</button>`;
    }).join('');

    this.rootEl = document.createElement('section');
    this.rootEl.className = 'synth-panel-card blender-panel-card';
    this.rootEl.innerHTML = `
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
        <!-- Bloque izquierdo: Barra de Crossfade R1/R2 arriba + Fila de 4 Knobs de modulación abajo -->
        <div class="blender-left-controls">
          <!-- Bipolar Crossfade R1 ◄► R2 -->
          <div class="blender-crossfade-box">
            <span class="blender-xfade-label">R1</span>
            <div class="blender-slider-wrapper" data-param-index="${ParamIdx.BlenderAmount}">
              <input type="range" id="blender-crossfade-slider" class="abd-slider blender-crossfade-slider" min="-64" max="63" value="${initAmount}" step="1" title="Blender Amount: R1 (-64) to R2 (+63) [262]" />
            </div>
            <span class="blender-xfade-label">R2</span>
            <span class="hud-pill stat-num blender-amount-num" id="blender-amount-display">${initAmount > 0 ? '+' + initAmount : initAmount}</span>
          </div>

          <!-- 4 Knobs de modulación en fila horizontal (1x4) -->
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

        <!-- Bloque derecho: Matriz 2x5 de algoritmos de fusión (mismos estilos que Silver) -->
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

    this.container.appendChild(this.rootEl);

    // Cache elements
    this.amountSlider = this.rootEl.querySelector('#blender-crossfade-slider');
    this.amountDisplay = this.rootEl.querySelector('#blender-amount-display');

    // Attach listeners
    this.rootEl.querySelector('#btn-edit-blender-panel')?.addEventListener('click', () => {
      this.options.onEdit?.();
    });

    // Algoritmos buttons
    this.rootEl.querySelectorAll('button[data-algo-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const id = parseInt(target.getAttribute('data-algo-id') || '0', 10);
        this.selectAlgo(id);
      });
    });

    // Crossfade amount slider
    this.amountSlider?.addEventListener('input', () => {
      if (!this.amountSlider) return;
      const val = parseInt(this.amountSlider.value, 10);
      WebBridge.setParam(ParamIdx.BlenderAmount, val);
      if (this.amountDisplay) this.amountDisplay.textContent = val > 0 ? `+${val}` : String(val);
    });

    // Init Knobs via UnitKit
    this.initKnobs(initLfo, initAdsr1, initAdsr2, init4L4T);
  }

  private initKnobs(initLfo: number, initAdsr1: number, initAdsr2: number, init4L4T: number): void {
    const defs: Array<[string, string, number, number]> = [
      ['#blender-knob-lfo', '#blender-val-lfo', ParamIdx.BlenderLfoDepth, initLfo],
      ['#blender-knob-adsr1', '#blender-val-adsr1', ParamIdx.BlenderFreeADSR1Depth, initAdsr1],
      ['#blender-knob-adsr2', '#blender-val-adsr2', ParamIdx.BlenderFreeADSR2Depth, initAdsr2],
      ['#blender-knob-4l4t', '#blender-val-4l4t', ParamIdx.BlenderFree4L4TDepth, init4L4T],
    ];
    for (const [mountSel, valSel, paramIdx, initVal] of defs) {
      const mount = this.rootEl?.querySelector(mountSel) as HTMLElement | null;
      const valEl = this.rootEl?.querySelector(valSel) as HTMLElement | null;
      if (valEl) this.valEls.set(paramIdx, valEl);
      if (!mount) continue;
      mountAxionikKnob(
        mount,
        this.scope,
        paramIdx,
        { label: '', min: 0, max: 127, intStep: true, defaultValue: initVal },
        { showValue: false, onParamInput: (_k: string, wire: number) => { if (valEl) valEl.textContent = String(Math.round(wire)); } },
      );
    }
  }

  public selectAlgo(id: number): void {
    this.curAlgoIdx = Math.max(0, Math.min(BLENDER_ALGORITHMS.length - 1, id));
    WebBridge.setParam(ParamIdx.BlenderType, this.curAlgoIdx);
    this.updateAlgoUi(this.curAlgoIdx);
  }

  public updateAlgoUi(id: number): void {
    this.curAlgoIdx = Math.max(0, Math.min(BLENDER_ALGORITHMS.length - 1, id));
    this.rootEl?.querySelectorAll('button[data-algo-id]').forEach((btn) => {
      const btnId = parseInt(btn.getAttribute('data-algo-id') || '0', 10);
      const isCur = btnId === this.curAlgoIdx;
      btn.classList.toggle('active', isCur);
      btn.classList.toggle('btn-primary', isCur);
      btn.classList.toggle('btn-outline', !isCur);
    });
  }

  public updateParam(idx: number, val: number): void {
    if (idx === ParamIdx.BlenderType) {
      this.updateAlgoUi(Math.round(val));
      return;
    }
    if (idx === ParamIdx.BlenderAmount) {
      const rounded = Math.round(val);
      if (this.amountSlider) this.amountSlider.value = String(rounded);
      if (this.amountDisplay) this.amountDisplay.textContent = rounded > 0 ? `+${rounded}` : String(rounded);
      return;
    }
    if (this.valEls.has(idx)) {
      this.scope.setParamVisual(String(idx), val);
      const vEl = this.valEls.get(idx);
      if (vEl) vEl.textContent = String(Math.round(val));
    }
  }

  public updateAll(values: number[]): void {
    if (!Array.isArray(values) || values.length === 0) return;
    this.updateParam(ParamIdx.BlenderType, values[ParamIdx.BlenderType] ?? 0);
    this.updateParam(ParamIdx.BlenderAmount, values[ParamIdx.BlenderAmount] ?? 0);
    this.updateParam(ParamIdx.BlenderLfoDepth, values[ParamIdx.BlenderLfoDepth] ?? 0);
    this.updateParam(ParamIdx.BlenderFreeADSR1Depth, values[ParamIdx.BlenderFreeADSR1Depth] ?? 0);
    this.updateParam(ParamIdx.BlenderFreeADSR2Depth, values[ParamIdx.BlenderFreeADSR2Depth] ?? 0);
    this.updateParam(ParamIdx.BlenderFree4L4TDepth, values[ParamIdx.BlenderFree4L4TDepth] ?? 0);
  }

  public destroy(): void {
    this.scope.destroy();
    this.rootEl?.remove();
    this.rootEl = null;
  }
}
