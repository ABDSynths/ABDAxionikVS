// ABDAxionikVS — ui/parts/blender-drawer-structure.ts
// Estructura HTML del cajón de Blender y Slicer.

import { ICONS } from '../icons.js';
import {
  BLENDER_ALGORITHMS,
  SLICER_WAVEFORMS,
} from './blender-drawer-data.js';

export function buildDrawerStructure(
  curBlenderType: number,
  curAmount: number,
  curLfoDepth: number,
  curAdsr1: number,
  curAdsr2: number,
  cur4l4t: number,
  curSlicerType: number,
  curSlicerDepth: number,
  curSlicerRate: number,
  curSlicerWave: number,
  algoPillsHtml: string,
  slicerTypeHtml: string,
  wavePillsHtml: string,
): string {
  return `
    <div class="drawer-header">
      <div style="display: flex; align-items: center; gap: var(--space-2);">
        <span class="panel-badge">BLENDER & SLICER</span>
        <span class="panel-caption">Resynator 1 & 2 Fusion Engine [261..270]</span>
      </div>
      <button type="button" class="btn btn-close-drawer ndb-close-btn" id="btn-close-blender-drawer" title="Close (Esc)">✕</button>
    </div>

    <div class="drawer-scroll-body" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: var(--space-4); padding-right: 4px;">
      <div class="synth-panel-card" style="padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: var(--space-2);">
            <span class="panel-badge">FUSION ALGORITHM</span>
            <span class="panel-caption" id="blender-algo-desc">${BLENDER_ALGORITHMS[curBlenderType]?.desc || ''}</span>
          </div>
          <span class="hud-pill stat-num">Param 261</span>
        </div>

        ${algoPillsHtml}

        <div style="display: grid; grid-template-columns: repeat(5, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-3) 0 var(--space-1) 0; background: var(--color-panel-surface); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border-dim);">
          <div class="synth-knob-cell">
            <div id="b-amount-mount"></div>
            <span class="synth-knob-num stat-num" id="b-amount-val">${curAmount}</span>
            <span class="synth-knob-title" data-knob-title-for="b-amount-mount">R1 ◀ ▶ R2</span>
          </div>
          <div class="synth-knob-cell">
            <div id="b-lfo-depth-mount"></div>
            <span class="synth-knob-num stat-num" id="b-lfo-depth-val">${curLfoDepth}</span>
          </div>
          <div class="synth-knob-cell">
            <div id="b-adsr1-depth-mount"></div>
            <span class="synth-knob-num stat-num" id="b-adsr1-depth-val">${curAdsr1}</span>
          </div>
          <div class="synth-knob-cell">
            <div id="b-adsr2-depth-mount"></div>
            <span class="synth-knob-num stat-num" id="b-adsr2-depth-val">${curAdsr2}</span>
          </div>
          <div class="synth-knob-cell">
            <div id="b-4l4t-depth-mount"></div>
            <span class="synth-knob-num stat-num" id="b-4l4t-depth-val">${cur4l4t}</span>
          </div>
        </div>
      </div>

      <div class="synth-panel-card" style="padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: var(--space-2);">
            <span class="panel-badge">SLICER ENGINE</span>
            <span class="panel-caption">Rhythmic Chopper & Spatial Modulator [267..270]</span>
          </div>
          ${slicerTypeHtml}
        </div>

        <div style="display: grid; grid-template-columns: repeat(2, 1fr); justify-items: center; align-items: start; gap: var(--space-4); max-width: 280px; margin: 0 auto; padding: var(--space-3) 0 var(--space-1) 0; background: var(--color-panel-surface); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border-dim); width: 100%;">
          <div class="synth-knob-cell">
            <div id="s-rate-mount"></div>
            <span class="synth-knob-num stat-num" id="s-rate-val">${curSlicerRate}</span>
          </div>
          <div class="synth-knob-cell">
            <div id="s-depth-mount"></div>
            <span class="synth-knob-num stat-num" id="s-depth-val">${curSlicerDepth}</span>
          </div>
        </div>

        <div>
          <div class="hud-label" style="margin-bottom: 6px;">LFO WAVEFORM [270]:</div>
          ${wavePillsHtml}
        </div>
      </div>
    </div>
  `;
}
