// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-freq-dec.ts
// Algoritmo 3: Decimator + Algoritmo 4: Spectral Warp.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { renderKnobCell } from './effectsDrawer-html.js';

export const renderFreqAlgDec = (
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  host.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
      ${renderKnobCell('dc-m-mount', 'dc-m-val', g(324, 64))}
      ${renderKnobCell('dc-sh-mount', 'dc-sh-val', g(325, 16))}
      ${renderKnobCell('dc-pf-mount', 'dc-pf-val', g(326, 80))}
    </div>
  `;
  initKnob(host, 'dc-m-mount', 'MIX [324]', g(324, 64), 0, 127, 324, 'dc-m-val');
  initKnob(host, 'dc-sh-mount', 'S&H FACTOR [325]', g(325, 16), 0, 127, 325, 'dc-sh-val');
  initKnob(host, 'dc-pf-mount', 'PRE-FILTER [326]', g(326, 80), 0, 127, 326, 'dc-pf-val');
};

export const renderFreqAlgSw = (
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  host.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(6, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
      ${renderKnobCell('sw-m-mount', 'sw-m-val', g(318, 64))}
      ${renderKnobCell('sw-f-mount', 'sw-f-val', g(319, 64))}
      ${renderKnobCell('sw-t-mount', 'sw-t-val', g(320, 64))}
      ${renderKnobCell('sw-dm-mount', 'sw-dm-val', g(321, 32))}
      ${renderKnobCell('sw-sp-mount', 'sw-sp-val', g(322, 40))}
      ${renderKnobCell('sw-dp-mount', 'sw-dp-val', g(323, 32))}
    </div>
  `;
  initKnob(host, 'sw-m-mount', 'MIX [318]', g(318, 64), 0, 127, 318, 'sw-m-val');
  initKnob(host, 'sw-f-mount', 'FREQUENCY [319]', g(319, 64), 0, 127, 319, 'sw-f-val');
  initKnob(host, 'sw-t-mount', 'TILT [320]', g(320, 64), 0, 127, 320, 'sw-t-val');
  initKnob(host, 'sw-dm-mount', 'DAMPING [321]', g(321, 32), 0, 127, 321, 'sw-dm-val');
  initKnob(host, 'sw-sp-mount', 'LFO SPEED [322]', g(322, 40), 0, 200, 322, 'sw-sp-val');
  initKnob(host, 'sw-dp-mount', 'LFO DEPTH [323]', g(323, 32), 0, 127, 323, 'sw-dp-val');
  bindAllSlidersAndToggles(host);
};
