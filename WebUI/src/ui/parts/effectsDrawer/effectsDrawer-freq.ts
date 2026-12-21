// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-freq.ts
// Dispatcher de subpaneles de FreqFX para EffectsDrawer.

import { renderFreqAlgEq } from './effectsDrawer-freq-eq.js';
import { renderFreqAlgDist } from './effectsDrawer-freq-dist.js';
import { renderFreqAlgDec } from './effectsDrawer-freq-dec.js';
import { renderFreqAlgVoc } from './effectsDrawer-freq-exp.js';
import { renderFreqAlgRes } from './effectsDrawer-freq-exp.js';
import { renderFreqAlgMf } from './effectsDrawer-freq-exp.js';

export const renderFreqSubpanel = (
  algo: number,
  host: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: any,
  bindAllSlidersAndToggles: (host: HTMLElement) => void
) => {
  switch (algo) {
    case 0:
      renderFreqAlgEq(host, g, initKnob, bindAllSlidersAndToggles);
      break;
    case 1:
      renderFreqAlgDist(host, g, initKnob, bindAllSlidersAndToggles);
      break;
    case 2:
      renderFreqAlgDist(host, g, initKnob, bindAllSlidersAndToggles);
      break;
    case 3:
      renderFreqAlgDec(host, g, initKnob, bindAllSlidersAndToggles);
      break;
    case 4:
      renderFreqAlgDec(host, g, initKnob, bindAllSlidersAndToggles);
      break;
    case 5:
      renderFreqAlgVoc(host, g, initKnob, bindAllSlidersAndToggles);
      break;
    case 6:
      renderFreqAlgRes(host, g, initKnob, bindAllSlidersAndToggles);
      break;
    case 7:
      renderFreqAlgMf(host, g, initKnob, bindAllSlidersAndToggles);
      break;
    default:
      host.innerHTML = '';
  }
};
