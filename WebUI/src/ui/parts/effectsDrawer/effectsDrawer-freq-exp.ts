// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-freq-exp.ts
// Algoritmo 5: Vocoder + Algoritmo 6: Modal Resonator + Algoritmo 7: Mood Filter.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { renderKnobCell } from './effectsDrawer-html.js';

export const renderFreqAlgVoc = (
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  host.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
      ${renderKnobCell('voc-f-mount', 'voc-f-val', g(ParamIdx.Exp_FreqFXMacro1, 64))}
      ${renderKnobCell('voc-ar-mount', 'voc-ar-val', g(ParamIdx.Exp_FreqFXMacro2, 50))}
      ${renderKnobCell('voc-b-mount', 'voc-b-val', g(ParamIdx.Exp_FreqFXMacro3, 75))}
      ${renderKnobCell('voc-m-mount', 'voc-m-val', g(ParamIdx.Exp_FreqFXMacro4, 100))}
    </div>
  `;
  initKnob(host, 'voc-f-mount', 'FORMANT SHIFT [464]', g(ParamIdx.Exp_FreqFXMacro1, 64), 0, 127, ParamIdx.Exp_FreqFXMacro1, 'voc-f-val');
  initKnob(host, 'voc-ar-mount', 'ATTACK/RELEASE [465]', g(ParamIdx.Exp_FreqFXMacro2, 50), 0, 127, ParamIdx.Exp_FreqFXMacro2, 'voc-ar-val');
  initKnob(host, 'voc-b-mount', 'BAND COUNT [466]', g(ParamIdx.Exp_FreqFXMacro3, 75), 0, 127, ParamIdx.Exp_FreqFXMacro3, 'voc-b-val');
  initKnob(host, 'voc-m-mount', 'WET MIX [467]', g(ParamIdx.Exp_FreqFXMacro4, 100), 0, 127, ParamIdx.Exp_FreqFXMacro4, 'voc-m-val');
  bindAllSlidersAndToggles(host);
};

export const renderFreqAlgRes = (
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  host.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
      ${renderKnobCell('res-f-mount', 'res-f-val', g(ParamIdx.Exp_FreqFXMacro1, 64))}
      ${renderKnobCell('res-q-mount', 'res-q-val', g(ParamIdx.Exp_FreqFXMacro2, 70))}
      ${renderKnobCell('res-d-mount', 'res-d-val', g(ParamIdx.Exp_FreqFXMacro3, 40))}
      ${renderKnobCell('res-m-mount', 'res-m-val', g(ParamIdx.Exp_FreqFXMacro4, 80))}
    </div>
  `;
  initKnob(host, 'res-f-mount', 'FREQUENCY [464]', g(ParamIdx.Exp_FreqFXMacro1, 64), 0, 127, ParamIdx.Exp_FreqFXMacro1, 'res-f-val');
  initKnob(host, 'res-q-mount', 'RESONANCE Q [465]', g(ParamIdx.Exp_FreqFXMacro2, 70), 0, 127, ParamIdx.Exp_FreqFXMacro2, 'res-q-val');
  initKnob(host, 'res-d-mount', 'DAMPING [466]', g(ParamIdx.Exp_FreqFXMacro3, 40), 0, 127, ParamIdx.Exp_FreqFXMacro3, 'res-d-val');
  initKnob(host, 'res-m-mount', 'MIX [467]', g(ParamIdx.Exp_FreqFXMacro4, 80), 0, 127, ParamIdx.Exp_FreqFXMacro4, 'res-m-val');
  bindAllSlidersAndToggles(host);
};

export const renderFreqAlgMf = (
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  host.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(4, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
      ${renderKnobCell('mf-c-mount', 'mf-c-val', g(ParamIdx.Exp_FreqFXMacro1, 80))}
      ${renderKnobCell('mf-r-mount', 'mf-r-val', g(ParamIdx.Exp_FreqFXMacro2, 60))}
      ${renderKnobCell('mf-d-mount', 'mf-d-val', g(ParamIdx.Exp_FreqFXMacro3, 30))}
      ${renderKnobCell('mf-m-mount', 'mf-m-val', g(ParamIdx.Exp_FreqFXMacro4, 50))}
    </div>
  `;
  initKnob(host, 'mf-c-mount', 'CUTOFF [464]', g(ParamIdx.Exp_FreqFXMacro1, 80), 0, 127, ParamIdx.Exp_FreqFXMacro1, 'mf-c-val');
  initKnob(host, 'mf-r-mount', 'RESONANCE [465]', g(ParamIdx.Exp_FreqFXMacro2, 60), 0, 127, ParamIdx.Exp_FreqFXMacro2, 'mf-r-val');
  initKnob(host, 'mf-d-mount', 'OVERDRIVE [466]', g(ParamIdx.Exp_FreqFXMacro3, 30), 0, 127, ParamIdx.Exp_FreqFXMacro3, 'mf-d-val');
  initKnob(host, 'mf-m-mount', 'LFO/ENV MOD [467]', g(ParamIdx.Exp_FreqFXMacro4, 50), 0, 127, ParamIdx.Exp_FreqFXMacro4, 'mf-m-val');
  bindAllSlidersAndToggles(host);
};
