// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-freq-dist.ts
// Algoritmo 1: Distortion + Algoritmo 2: Ring Mod.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { renderKnobCell } from './effectsDrawer-html.js';

export const renderFreqAlgDist = (
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  host.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
      ${renderKnobCell('ds-in-mount', 'ds-in-val', g(306, 64))}
      ${renderKnobCell('ds-pf-mount', 'ds-pf-val', g(307, 64))}
      ${renderKnobCell('ds-cv-mount', 'ds-cv-val', g(308, 1))}
      ${renderKnobCell('ds-out-mount', 'ds-out-val', g(309, 64))}
    </div>
  `;
  initKnob(host, 'ds-in-mount', 'IN GAIN [306]', g(306, 64), 0, 127, 306, 'ds-in-val');
  initKnob(host, 'ds-pf-mount', 'PRE-FILTER [307]', g(307, 64), 0, 127, 307, 'ds-pf-val');
  initKnob(host, 'ds-cv-mount', 'CURVE [308]', g(308, 1), 0, 5, 308, 'ds-cv-val');
  initKnob(host, 'ds-out-mount', 'OUT GAIN [309]', g(309, 64), 0, 127, 309, 'ds-out-val');
};

export const renderFreqAlgRing = (
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  const rmXoverActive = Math.round(g(315, 0)) > 0;
  host.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: var(--space-2);">
      <div style="display: grid; grid-template-columns: repeat(7, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
        ${renderKnobCell('rm-m-mount', 'rm-m-val', g(310, 64))}
        ${renderKnobCell('rm-f-mount', 'rm-f-val', g(314, 40))}
        ${renderKnobCell('rm-w-mount', 'rm-w-val', g(313, 0))}
        ${renderKnobCell('rm-s-mount', 'rm-s-val', g(311, 50))}
        ${renderKnobCell('rm-d-mount', 'rm-d-val', g(312, 32))}
        ${renderKnobCell('rm-xt-mount', 'rm-xt-val', g(316, 0), 'ms')}
        ${renderKnobCell('rm-fb-mount', 'rm-fb-val', g(317, 0))}
      </div>
      <div style="display: flex; justify-content: center; align-items: center; gap: 8px;">
        <span class="hud-label" style="font-size: 10px;">XOVER DELAY [315]:</span>
        <button type="button" class="btn btn-xs ${rmXoverActive ? 'btn-primary active' : 'btn-outline'}" data-param-toggle="315">
          ${rmXoverActive ? 'Active (1)' : 'Bypass (0)'}
        </button>
      </div>
    </div>
  `;
  initKnob(host, 'rm-m-mount', 'MIX [310]', g(310, 64), 0, 127, 310, 'rm-m-val');
  initKnob(host, 'rm-f-mount', 'MOD FREQ [314]', g(314, 40), 0, 127, 314, 'rm-f-val');
  initKnob(host, 'rm-w-mount', 'WAVE [313]', g(313, 0), 0, 11, 313, 'rm-w-val');
  initKnob(host, 'rm-s-mount', 'LFO SPEED [311]', g(311, 50), 0, 200, 311, 'rm-s-val');
  initKnob(host, 'rm-d-mount', 'LFO DEPTH [312]', g(312, 32), 0, 127, 312, 'rm-d-val');
  initKnob(host, 'rm-xt-mount', 'XOVER TIME [316]', g(316, 0), 0, 1000, 316, 'rm-xt-val', false, 'ms');
  initKnob(host, 'rm-fb-mount', 'XOVER FDBK [317]', g(317, 0), -64, 63, 317, 'rm-fb-val', true);
  bindAllSlidersAndToggles(host);
};
