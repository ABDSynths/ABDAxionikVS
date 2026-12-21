// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-html-block-filter.ts
// Generación de HTML del bloque 1: Filtro y Envolvente de Filtro para WebUI EffectsDrawer.

import { ParamIdx } from '../../../constants/paramIndices.js';
import { renderKnobCell } from './effectsDrawer-html.js';

export const renderFilterBlockHtml = (
  curFtype: number,
  curCutoff: number,
  curReso: number,
  curFilterLfo: number,
  curFilterKt: number,
  curFilterVel: number,
  curFEnvA: number,
  curFEnvD: number,
  curFEnvS: number,
  curFEnvR: number,
  curFEnvMode: number,
  curFEnvDepth: number,
  curFEnvTrigVel: number,
  filterEnvModeHtml: string,
  filterTypeHtml: string,
): string => {
  return `
    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-2);">
        <div style="display: flex; align-items: center; gap: var(--space-2);">
          <span class="panel-badge">MULTIMODE FILTER</span>
          <span class="panel-caption" style="color: var(--color-accent); font-weight: 700;">FILTER CUTOFF, RESONANCE & MODULATION ([273..278, 360])</span>
        </div>
        ${filterTypeHtml}
      </div>

      <div style="display: grid; grid-template-columns: repeat(6, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
        ${renderKnobCell('silver-cut-mount', 'silver-cut-val', curCutoff, '', ParamIdx.FilterFreq)}
        ${renderKnobCell('silver-res-mount', 'silver-res-val', curReso, '', ParamIdx.FilterReso)}
        ${renderKnobCell('silver-envd-mount', 'silver-envd-val', curFEnvDepth, '', ParamIdx.FilterEnvDepth)}
        ${renderKnobCell('silver-lfo-mount', 'silver-lfo-val', curFilterLfo, '', ParamIdx.FilterLfoDepth)}
        ${renderKnobCell('silver-kt-mount', 'silver-kt-val', curFilterKt, '', ParamIdx.FilterKeyTrack)}
        ${renderKnobCell('silver-vel-mount', 'silver-vel-val', curFilterVel, '', ParamIdx.FilterCutoffVelocityDepth)}
      </div>
    </div>

    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-2);">
        <div>
          <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">SHAPER 3 — FILTER CUTOFF ENVELOPE ([355..361])</div>
          <div style="font-size: 11px; color: var(--color-text-muted);">Dedicated ADSR contour for Silver Filter Cutoff when SHAPER 3 is in FILTER mode.</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span class="hud-label" style="font-size: 9px;">CYCLE:</span>
          ${filterEnvModeHtml}
        </div>
      </div>

      <div id="fenv-adsr-curve-mount"></div>

      <div style="display: grid; grid-template-columns: repeat(5, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
        ${renderKnobCell('fenv-a-mount', 'fenv-a-val', curFEnvA)}
        ${renderKnobCell('fenv-d-mount', 'fenv-d-val', curFEnvD)}
        ${renderKnobCell('fenv-s-mount', 'fenv-s-val', curFEnvS)}
        ${renderKnobCell('fenv-r-mount', 'fenv-r-val', curFEnvR)}
        ${renderKnobCell('fenv-tvel-mount', 'fenv-tvel-val', curFEnvTrigVel)}
      </div>
    </div>
  `;
};
