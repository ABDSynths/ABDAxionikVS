// ABDAxionikVS — ui/parts/blender-panel-state.ts
// Contexto mutable y constantes del panel de Blender.

import { UnitBindingScope } from '@abdsynths/shared/components/unit-kit';
import { WebBridge } from '../../bridge/WebBridge.js';
import { ParamIdx } from '../../constants/paramIndices.js';
import type { BlenderPanelOptions } from '../BlenderPanel.js';

export const ALGO_SHORT_NAMES = [
  'Mix', 'Chromo', 'Trans', 'Crossfade', 'Interfere',
  'Dyn Trans', 'Dyn Cross', 'Vel Cross', 'Vel Chromo', 'Ring Mod'
];

export interface BlenderPanelCtx {
  container: HTMLElement;
  options: BlenderPanelOptions;
  rootEl: HTMLElement | null;
  scope: UnitBindingScope;
  valEls: Map<number, HTMLElement>;
  curAlgoIdx: number;
  amountSlider: HTMLInputElement | null;
  amountDisplay: HTMLElement | null;
}

export function createBlenderPanelCtx(
  container: HTMLElement,
  options: BlenderPanelOptions,
): BlenderPanelCtx {
  return {
    container,
    options,
    rootEl: null,
    scope: new UnitBindingScope(),
    valEls: new Map(),
    curAlgoIdx: 0,
    amountSlider: null,
    amountDisplay: null,
  };
}
