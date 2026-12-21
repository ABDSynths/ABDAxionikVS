// ABDAxionikVS — ui/parts/shapers-panel-state.ts
// Contexto mutable compartido del panel de shapers de Resynator v2.

import { Knob } from '@abdsynths/shared/components';
import { WebBridge } from '../../bridge/WebBridge.js';
import {
  createDefaultResynatorShapers,
  type AxionikResynatorShapersState,
} from '../PresetModel.js';
import {
  RESYNATOR_SHAPER_CONTROLS,
  type ResynatorShaperControl,
} from '../resynatorShapersModel.js';

export const FLUSH_INTERVAL_MS = 33;

export interface ShapersPanelCtx {
  root: HTMLElement;
  resynator: 1 | 2;
  knobs: Map<keyof AxionikResynatorShapersState, Knob>;
  values: AxionikResynatorShapersState;
  editable: boolean;
  flushTimer: ReturnType<typeof setTimeout> | null;
  dragging: boolean;
  deferredHostState: AxionikResynatorShapersState | null;
  hasDeferredHostState: boolean;
  unsubscribe: (() => void) | null;
  destroyed: boolean;
  controls: readonly ResynatorShaperControl[];
}

export function createShapersPanelCtx(
  container: HTMLElement,
  resynator: 1 | 2,
): ShapersPanelCtx {
  const active = WebBridge.getActiveResonatorShapers(resynator);
  const editable = active !== undefined;
  const values = active ?? createDefaultResynatorShapers();

  const root = document.createElement('div');
  root.className = 'resynator-shapers-panel';
  container.appendChild(root);

  return {
    root,
    resynator,
    knobs: new Map(),
    values,
    editable,
    flushTimer: null,
    dragging: false,
    deferredHostState: null,
    hasDeferredHostState: false,
    unsubscribe: null,
    destroyed: false,
    controls: RESYNATOR_SHAPER_CONTROLS,
  };
}
