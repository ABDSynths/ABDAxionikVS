// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-wiring.ts
// Clase EffectsDrawer con cableado de eventos y coordinación.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { Knob } from '@abdsynths/shared/components';
import { pillSelectorHtml, bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { mountAxionikKnob } from '../../../ui/axionikUnitKit.js';
import { ICONS } from '../../../ui/icons.js';
import { renderKnobCell } from './effectsDrawer-html.js';
import { buildEffectsDrawerHtml } from './effectsDrawer-html-main.js';
import type { EffectsDrawerOptions } from './effectsDrawer-types.js';

export class EffectsDrawer {
  static createContent(options: EffectsDrawerOptions): HTMLElement {
    const html = buildEffectsDrawerHtml(options);
    const wrapper = document.createElement('div');
    wrapper.className = 'effects-drawer-view';
    wrapper.innerHTML = html;
    return wrapper;
  }
}
