// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-html.ts
// Generación de HTML y helpers para EffectsDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';

export const renderKnobCell = (
  mountId: string,
  valId: string,
  initialVal: number,
  unit = '',
  dataParamIndex?: number,
) => `
  <div class="synth-knob-cell">
    <div id="${mountId}"></div>
    <span class="synth-knob-num stat-num" id="${valId}"${dataParamIndex !== undefined ? ` data-param-index="${dataParamIndex}"` : ''}>${initialVal}${unit ? ' ' + unit : ''}</span>
    <span class="synth-knob-title" data-knob-title-for="${mountId}"></span>
  </div>
`;
