// ABDAxionikVS — ui/parts/blender-drawer-html.ts
// Generación de HTML del cajón de Blender y Slicer.

import { ICONS } from '../ui/icons.js';
import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { pillSelectorHtml } from '@abdsynths/shared/components/pillSelector.js';
import {
  BLENDER_ALGORITHMS,
  SLICER_WAVEFORMS,
} from './blender-drawer-data.js';

export function renderKnobCell(
  mountId: string,
  valId: string,
  initialVal: number,
  unit = '',
  subLabel = '',
): string {
  return `
    <div class="synth-knob-cell">
      <div id="${mountId}"></div>
      <span class="synth-knob-num stat-num" id="${valId}">${initialVal}${unit ? ' ' + unit : ''}</span>
      <span class="synth-knob-title" data-knob-title-for="${mountId}">${subLabel}</span>
    </div>
  `;
}

export function buildDrawerShell(onClose: () => void): string {
  return `
    <div class="drawer-header">
      <div style="display: flex; align-items: center; gap: var(--space-2);">
        <span class="panel-badge">BLENDER & SLICER</span>
        <span class="panel-caption">Resynator 1 & 2 Fusion Engine [261..270]</span>
      </div>
      <button type="button" class="btn btn-close-drawer ndb-close-btn" id="btn-close-blender-drawer" title="Close (Esc)">${ICONS.close}</button>
    </div>

    <div class="drawer-scroll-body" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: var(--space-4); padding-right: 4px;">
      <!-- Card 1: Blender Fusion Engine -->
      <div class="synth-panel-card" style="padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: var(--space-2);">
            <span class="panel-badge">FUSION ALGORITHM</span>
            <span class="panel-caption" id="blender-algo-desc"></span>
          </div>
          <span class="hud-pill stat-num">Param 261</span>
        </div>

        <!-- Algo pills injected by caller -->

        <!-- Blender Amount & Modulations Knobs -->
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-3) 0 var(--space-1) 0; background: var(--color-panel-surface); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border-dim);">
          <!-- Knobs injected by caller -->
        </div>
      </div>

      <!-- Card 2: Slicer Engine -->
      <div class="synth-panel-card" style="padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: var(--space-2);">
            <span class="panel-badge">SLICER ENGINE</span>
            <span class="panel-caption">Rhythmic Chopper & Spatial Modulator [267..270]</span>
          </div>
          <!-- Slicer type pills injected by caller -->
        </div>

        <!-- Slicer Knobs: Rate [269] y Depth [268] -->
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); justify-items: center; align-items: start; gap: var(--space-4); max-width: 280px; margin: 0 auto; padding: var(--space-3) 0 var(--space-1) 0; background: var(--color-panel-surface); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border-dim); width: 100%;">
          <!-- Slicer knobs injected by caller -->
        </div>

        <div>
          <div class="hud-label" style="margin-bottom: 6px;">LFO WAVEFORM [270]:</div>
          <!-- Wave pills injected by caller -->
        </div>
      </div>
    </div>
  `;
}
