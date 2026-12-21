// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-time.ts
// Renderizado del subpanel de TimeFX para EffectsDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { renderKnobCell } from './effectsDrawer-html.js';

export const renderTimeSubpanel = (
  algo: number,
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  if (algo === 0) {
    // Stereo Spread [331..332]
    host.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
        ${renderKnobCell('ss-d-mount', 'ss-d-val', g(331, 12), 'ms')}
        ${renderKnobCell('ss-fb-mount', 'ss-fb-val', g(332, 16))}
      </div>
    `;
    initKnob(host, 'ss-d-mount', 'DELAY [331]', g(331, 12), -64, 63, 331, 'ss-d-val', true, 'ms');
    initKnob(host, 'ss-fb-mount', 'FEEDBACK [332]', g(332, 16), -64, 63, 332, 'ss-fb-val', true);
  } else if (algo === 1) {
    // L/R Delay [333..335]
    host.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
        ${renderKnobCell('lrd-m-mount', 'lrd-m-val', g(333, 50))}
        ${renderKnobCell('lrd-t-mount', 'lrd-t-val', g(334, 350), 'ms')}
        ${renderKnobCell('lrd-fb-mount', 'lrd-fb-val', g(335, 25))}
      </div>
    `;
    initKnob(host, 'lrd-m-mount', 'MIX [333]', g(333, 50), 0, 127, 333, 'lrd-m-val');
    initKnob(host, 'lrd-t-mount', 'DELAY TIME [334]', g(334, 350), 0, 1000, 334, 'lrd-t-val', false, 'ms');
    initKnob(host, 'lrd-fb-mount', 'FEEDBACK [335]', g(335, 25), -64, 63, 335, 'lrd-fb-val', true);
  } else if (algo >= 2 && algo <= 4) {
    // Flanger (2: [336..341]), Phaser (3: [342..347]), Chorus (4: [348..354])
    const base = algo === 2 ? 336 : (algo === 3 ? 342 : 348);
    const isChorus = algo === 4;
    const cols = isChorus ? 7 : 6;
    const preDelayCell = isChorus ? renderKnobCell('tfx-pd-mount', 'tfx-pd-val', g(354, 25)) : '';

    host.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(${cols}, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
        ${renderKnobCell('tfx-m-mount', 'tfx-m-val', g(base, 64))}
        ${renderKnobCell('tfx-d-mount', 'tfx-d-val', g(base + 1, 64))}
        ${renderKnobCell('tfx-s-mount', 'tfx-s-val', g(base + 2, 40))}
        ${renderKnobCell('tfx-w-mount', 'tfx-w-val', g(base + 3, 0))}
        ${renderKnobCell('tfx-fb-mount', 'tfx-fb-val', g(base + 4, 20))}
        ${renderKnobCell('tfx-ph-mount', 'tfx-ph-val', g(base + 5, 0))}
        ${preDelayCell}
      </div>
    `;

    initKnob(host, 'tfx-m-mount', `MIX [${base}]`, g(base, 64), 0, 127, base, 'tfx-m-val');
    initKnob(host, 'tfx-d-mount', `DEPTH [${base + 1}]`, g(base + 1, 64), 0, 127, base + 1, 'tfx-d-val');
    initKnob(host, 'tfx-s-mount', `SPEED [${base + 2}]`, g(base + 2, 40), 0, 200, base + 2, 'tfx-s-val');
    initKnob(host, 'tfx-w-mount', `WAVEFORM [${base + 3}]`, g(base + 3, 0), 0, 11, base + 3, 'tfx-w-val');
    initKnob(host, 'tfx-fb-mount', `FEEDBACK [${base + 4}]`, g(base + 4, 20), -64, 63, base + 4, 'tfx-fb-val', true);
    initKnob(host, 'tfx-ph-mount', `STEREO PHASE [${base + 5}]`, g(base + 5, 0), -64, 63, base + 5, 'tfx-ph-val', true);
    if (isChorus) {
      initKnob(host, 'tfx-pd-mount', 'PRE-DELAY [354]', g(354, 25), 0, 127, 354, 'tfx-pd-val');
    }
  } else if (algo === 5) {
    // Solina Ensemble [469..472]
    host.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
        ${renderKnobCell('sol-r-mount', 'sol-r-val', g(ParamIdx.Exp_TimeFXMacro1, 50))}
        ${renderKnobCell('sol-d-mount', 'sol-d-val', g(ParamIdx.Exp_TimeFXMacro2, 64))}
        ${renderKnobCell('sol-s-mount', 'sol-s-val', g(ParamIdx.Exp_TimeFXMacro3, 75))}
        ${renderKnobCell('sol-m-mount', 'sol-m-val', g(ParamIdx.Exp_TimeFXMacro4, 64))}
      </div>
    `;
    initKnob(host, 'sol-r-mount', 'LFO RATE [469]', g(ParamIdx.Exp_TimeFXMacro1, 50), 0, 127, ParamIdx.Exp_TimeFXMacro1, 'sol-r-val');
    initKnob(host, 'sol-d-mount', 'DEPTH [470]', g(ParamIdx.Exp_TimeFXMacro2, 64), 0, 127, ParamIdx.Exp_TimeFXMacro2, 'sol-d-val');
    initKnob(host, 'sol-s-mount', 'SPREAD [471]', g(ParamIdx.Exp_TimeFXMacro3, 75), 0, 127, ParamIdx.Exp_TimeFXMacro3, 'sol-s-val');
    initKnob(host, 'sol-m-mount', 'MIX [472]', g(ParamIdx.Exp_TimeFXMacro4, 64), 0, 127, ParamIdx.Exp_TimeFXMacro4, 'sol-m-val');
  } else if (algo === 6) {
    // Rotary Speaker Leslie 122 [469..472]
    host.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
        ${renderKnobCell('rot-s-mount', 'rot-s-val', g(ParamIdx.Exp_TimeFXMacro1, 0))}
        ${renderKnobCell('rot-b-mount', 'rot-b-val', g(ParamIdx.Exp_TimeFXMacro2, 64))}
        ${renderKnobCell('rot-d-mount', 'rot-d-val', g(ParamIdx.Exp_TimeFXMacro3, 50))}
        ${renderKnobCell('rot-a-mount', 'rot-a-val', g(ParamIdx.Exp_TimeFXMacro4, 64))}
      </div>
    `;
    initKnob(host, 'rot-s-mount', 'SPEED (SLOW/FAST) [469]', g(ParamIdx.Exp_TimeFXMacro1, 0), 0, 127, ParamIdx.Exp_TimeFXMacro1, 'rot-s-val');
    initKnob(host, 'rot-b-mount', 'HORN/ROTOR BAL [470]', g(ParamIdx.Exp_TimeFXMacro2, 64), 0, 127, ParamIdx.Exp_TimeFXMacro2, 'rot-b-val');
    initKnob(host, 'rot-d-mount', 'MIC DISTANCE [471]', g(ParamIdx.Exp_TimeFXMacro3, 50), 0, 127, ParamIdx.Exp_TimeFXMacro3, 'rot-d-val');
    initKnob(host, 'rot-a-mount', 'ACCELERATION [472]', g(ParamIdx.Exp_TimeFXMacro4, 64), 0, 127, ParamIdx.Exp_TimeFXMacro4, 'rot-a-val');
  } else if (algo === 7) {
    // Nimbus Granular Cloud [469..472]
    host.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
        ${renderKnobCell('nim-s-mount', 'nim-s-val', g(ParamIdx.Exp_TimeFXMacro1, 64))}
        ${renderKnobCell('nim-d-mount', 'nim-d-val', g(ParamIdx.Exp_TimeFXMacro2, 70))}
        ${renderKnobCell('nim-p-mount', 'nim-p-val', g(ParamIdx.Exp_TimeFXMacro3, 64))}
        ${renderKnobCell('nim-m-mount', 'nim-m-val', g(ParamIdx.Exp_TimeFXMacro4, 64))}
      </div>
    `;
    initKnob(host, 'nim-s-mount', 'GRAIN SIZE [469]', g(ParamIdx.Exp_TimeFXMacro1, 64), 0, 127, ParamIdx.Exp_TimeFXMacro1, 'nim-s-val');
    initKnob(host, 'nim-d-mount', 'DENSITY [470]', g(ParamIdx.Exp_TimeFXMacro2, 70), 0, 127, ParamIdx.Exp_TimeFXMacro2, 'nim-d-val');
    initKnob(host, 'nim-p-mount', 'PITCH SHIFT [471]', g(ParamIdx.Exp_TimeFXMacro3, 64), 0, 127, ParamIdx.Exp_TimeFXMacro3, 'nim-p-val');
    initKnob(host, 'nim-m-mount', 'MIX/FEEDBACK [472]', g(ParamIdx.Exp_TimeFXMacro4, 64), 0, 127, ParamIdx.Exp_TimeFXMacro4, 'nim-m-val');
  }
  bindAllSlidersAndToggles(host);
};
