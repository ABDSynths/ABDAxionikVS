// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-freq-eq.ts
// Algoritmo 0: EQ 4-Band + Compressor.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { renderKnobCell } from './effectsDrawer-html.js';

export const renderFreqAlgEq = (
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  const eqOn = g(285, 1) > 0;
  const compOn = g(302, 0) > 0;
  const lsOn = g(286, 1) > 0;
  const b1On = g(290, 1) > 0;
  const b2On = g(294, 1) > 0;
  const hsOn = g(298, 1) > 0;

  host.innerHTML = `
    <div style="display: flex; flex-direction: column; gap: var(--space-3);">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--color-panel-border-dim); padding-bottom: 4px;">
        <span class="panel-caption" style="font-weight: 600; font-size: var(--text-xs); color: var(--color-text-main);">4-BAND PARAMETRIC EQ [285]</span>
        <button type="button" class="btn btn-xs ${eqOn ? 'btn-primary active' : 'btn-outline'}" data-param-toggle="285">
          ${eqOn ? 'Active' : 'Bypass'}
        </button>
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-2); background: var(--color-bg-base); padding: var(--space-2); border-radius: var(--radius-sm);">
        <div style="display: flex; flex-direction: column; gap: 6px; align-items: center; background: var(--color-panel-surface); padding: var(--space-2); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border-dim);">
          <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
            <span class="hud-label" style="font-size: 10px; font-weight: 700; color: var(--color-accent);">LOW SHELF</span>
            <button type="button" class="btn btn-xs ${lsOn ? 'btn-primary active' : 'btn-outline'}" data-param-toggle="286">${lsOn ? 'Active' : 'Bypass'}</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; justify-items: center; width: 100%;">
            ${renderKnobCell('eq-ls-g-mount', 'eq-ls-g-val', g(287, 0), 'dB')}
            ${renderKnobCell('eq-ls-f-mount', 'eq-ls-f-val', g(288, 75))}
            ${renderKnobCell('eq-ls-s-mount', 'eq-ls-s-val', g(289, 50))}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px; align-items: center; background: var(--color-panel-surface); padding: var(--space-2); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border-dim);">
          <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
            <span class="hud-label" style="font-size: 10px; font-weight: 700; color: var(--color-accent);">BAND 1</span>
            <button type="button" class="btn btn-xs ${b1On ? 'btn-primary active' : 'btn-outline'}" data-param-toggle="290">${b1On ? 'Active' : 'Bypass'}</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; justify-items: center; width: 100%;">
            ${renderKnobCell('eq-b1-g-mount', 'eq-b1-g-val', g(291, 0), 'dB')}
            ${renderKnobCell('eq-b1-f-mount', 'eq-b1-f-val', g(292, 75))}
            ${renderKnobCell('eq-b1-q-mount', 'eq-b1-q-val', g(293, 50))}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px; align-items: center; background: var(--color-panel-surface); padding: var(--space-2); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border-dim);">
          <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
            <span class="hud-label" style="font-size: 10px; font-weight: 700; color: var(--color-accent);">BAND 2</span>
            <button type="button" class="btn btn-xs ${b2On ? 'btn-primary active' : 'btn-outline'}" data-param-toggle="294">${b2On ? 'Active' : 'Bypass'}</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; justify-items: center; width: 100%;">
            ${renderKnobCell('eq-b2-g-mount', 'eq-b2-g-val', g(295, 0), 'dB')}
            ${renderKnobCell('eq-b2-f-mount', 'eq-b2-f-val', g(296, 75))}
            ${renderKnobCell('eq-b2-q-mount', 'eq-b2-q-val', g(297, 50))}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; gap: 6px; align-items: center; background: var(--color-panel-surface); padding: var(--space-2); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border-dim);">
          <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
            <span class="hud-label" style="font-size: 10px; font-weight: 700; color: var(--color-accent);">HIGH SHELF</span>
            <button type="button" class="btn btn-xs ${hsOn ? 'btn-primary active' : 'btn-outline'}" data-param-toggle="298">${hsOn ? 'Active' : 'Bypass'}</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; justify-items: center; width: 100%;">
            ${renderKnobCell('eq-hs-g-mount', 'eq-hs-g-val', g(299, 0), 'dB')}
            ${renderKnobCell('eq-hs-f-mount', 'eq-hs-f-val', g(300, 75))}
            ${renderKnobCell('eq-hs-s-mount', 'eq-hs-s-val', g(301, 50))}
          </div>
        </div>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--color-panel-border-dim); padding-bottom: 4px; margin-top: 4px;">
        <span class="panel-caption" style="font-weight: 600; font-size: var(--text-xs); color: var(--color-text-main);">COMPRESSOR [302]</span>
        <button type="button" class="btn btn-xs ${compOn ? 'btn-primary active' : 'btn-outline'}" data-param-toggle="302">
          ${compOn ? 'Active' : 'Bypass'}
        </button>
      </div>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-1) 0;">
        ${renderKnobCell('cr-th-mount', 'cr-th-val', g(303, -12), 'dB')}
        ${renderKnobCell('cr-og-mount', 'cr-og-val', g(304, 20))}
        ${renderKnobCell('cr-rs-mount', 'cr-rs-val', g(305, 64))}
      </div>
    </div>
  `;
  initKnob(host, 'eq-ls-g-mount', 'GAIN [287]', g(287, 0), -48, 48, 287, 'eq-ls-g-val', true, 'dB');
  initKnob(host, 'eq-ls-f-mount', 'FREQ [288]', g(288, 75), 0, 127, 288, 'eq-ls-f-val');
  initKnob(host, 'eq-ls-s-mount', 'SLOPE [289]', g(289, 50), 1, 100, 289, 'eq-ls-s-val');
  initKnob(host, 'eq-b1-g-mount', 'GAIN [291]', g(291, 0), -48, 48, 291, 'eq-b1-g-val', true, 'dB');
  initKnob(host, 'eq-b1-f-mount', 'FREQ [292]', g(292, 75), 0, 127, 292, 'eq-b1-f-val');
  initKnob(host, 'eq-b1-q-mount', 'Q [293]', g(293, 50), 1, 100, 293, 'eq-b1-q-val');
  initKnob(host, 'eq-b2-g-mount', 'GAIN [295]', g(295, 0), -48, 48, 295, 'eq-b2-g-val', true, 'dB');
  initKnob(host, 'eq-b2-f-mount', 'FREQ [296]', g(296, 75), 0, 127, 296, 'eq-b2-f-val');
  initKnob(host, 'eq-b2-q-mount', 'Q [297]', g(297, 50), 1, 100, 297, 'eq-b2-q-val');
  initKnob(host, 'eq-hs-g-mount', 'GAIN [299]', g(299, 0), -48, 48, 299, 'eq-hs-g-val', true, 'dB');
  initKnob(host, 'eq-hs-f-mount', 'FREQ [300]', g(300, 75), 0, 127, 300, 'eq-hs-f-val');
  initKnob(host, 'eq-hs-s-mount', 'SLOPE [301]', g(301, 50), 1, 100, 301, 'eq-hs-s-val');
  initKnob(host, 'cr-th-mount', 'THRESH [303]', g(303, -12), -48, 0, 303, 'cr-th-val', false, 'dB');
  initKnob(host, 'cr-og-mount', 'OUT GAIN [304]', g(304, 20), 0, 120, 304, 'cr-og-val');
  initKnob(host, 'cr-rs-mount', 'RESPONSIVENESS [305]', g(305, 64), 0, 127, 305, 'cr-rs-val');
  bindAllSlidersAndToggles(host);
};
