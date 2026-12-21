// ABDAxionikVS — src/ui/parts/envelopeDrawer/envelopeDrawer-html.ts
// Generación de HTML y helpers para EnvelopeDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { pillSelectorHtml, bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { Knob } from '@abdsynths/shared/components';
import { gestureFor, gestureForGroup } from '../../../ui/paramGesture.js';
import { MultiStageShaperPad } from '../../../ui/MultiStageShaperPad.js';
import { ICONS } from '../../../ui/icons.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import type { EnvelopeDrawerTab } from './envelopeDrawer-types.js';

export const renderKnobCell = (mountId: string, valId: string, initialVal: number, label: string, unit = '') => `
  <div class="synth-knob-cell">
    <div id="${mountId}"></div>
    <span class="synth-knob-num stat-num" id="${valId}">${initialVal}${unit ? ' ' + unit : ''}</span>
    <span class="synth-knob-title">${label}</span>
  </div>
`;

export const adsrToShaperState = (a: number, d: number, s: number, r: number) => ({
  times: [
    Math.max(0.04, a / 127),
    Math.max(0.04, d / 127),
    0.25,
    Math.max(0.04, r / 127),
  ],
  levels: [1.0, s / 127, s / 127, 0.0],
});

export interface KnobInitResult {
  knob: Knob | null;
  mount: HTMLElement | null;
  valEl: HTMLElement | null;
}

export function initKnob(
  container: ParentNode,
  mountId: string,
  label: string,
  initVal: number,
  min: number,
  max: number,
  paramId: number,
  valId: string,
  isBipolar = false,
  onAfterChange?: (val: number) => void,
  size = 42
): KnobInitResult {
  const mount = container.querySelector(`#${mountId}`) as HTMLElement | null;
  if (!mount) return { knob: null, mount: null, valEl: null };
  mount.innerHTML = '';
  mount.setAttribute('data-param-index', String(paramId));
  const range = max - min;
  const normInit = range > 0 ? (initVal - min) / range : 0;
  const valEl = container.querySelector(`#${valId}`);

  const knob = new Knob(mount, {
    size,
    label,
    value: normInit,
    bipolar: isBipolar,
    ...gestureFor(paramId),
    onChange: (normVal: number) => {
      const actualVal = Math.round(min + normVal * range);
      WebBridge.setParam(paramId, actualVal);
      if (valEl) {
        valEl.textContent = isBipolar && actualVal > 0 ? `+${actualVal}` : String(actualVal);
      }
      onAfterChange?.(actualVal);
    },
  });

  return { knob, mount, valEl };
}

export function buildEnvelopeDrawerHtml(options: EnvelopeDrawerOptions): string {
  let activeShaper: 1 | 2 = options.initialShaper ?? 1;
  let activeTab: EnvelopeDrawerTab =
    options.initialTab === 'amp' || options.initialTab === 'res' || options.initialTab === 'free' || options.initialTab === '4l4t'
      ? options.initialTab
      : '4l4t';

  const shaperSelectorHtml = pillSelectorHtml(
    [
      { id: '1', label: 'SHAPER 1 (R1)' },
      { id: '2', label: 'SHAPER 2 (R2)' },
    ],
    String(activeShaper),
    { id: 'env-drawer-shaper-pills', size: 'sm', attrName: 'data-shaper' }
  );

  const tabSelectorHtml = pillSelectorHtml(
    [
      { id: 'amp', label: '1. AMP (Volume & Velo)' },
      { id: 'res', label: '2. RES (Scape & Sphere Depths)' },
      { id: 'free', label: '3. FREE (Assign Destinations)' },
      { id: '4l4t', label: '4. 4L/4T Master Curve' },
    ],
    activeTab,
    { id: 'env-drawer-tab-pills', size: 'sm', attrName: 'data-tab' }
  );

  return `
    <div class="drawer-header ndb-modal-header" style="flex-wrap: wrap; gap: var(--space-2);">
      <div class="drawer-title ndb-header-title" style="flex: 1; min-width: 240px;">
        <span class="drawer-icon">${ICONS.layers}</span>
        <span class="ndb-title-text" id="env-drawer-main-title">SHAPER ${activeShaper} (R${activeShaper}) — ENVELOPE EDITOR</span>
        <span class="panel-badge ndb-badge" id="env-drawer-badge">R${activeShaper}</span>
      </div>
      <div class="drawer-header-actions" style="display: flex; align-items: center; gap: var(--space-2);">
        ${shaperSelectorHtml}
        <button type="button" class="btn btn-close-drawer ndb-close-btn" id="btn-close-env-drawer" title="Close (Esc)">${ICONS.close}</button>
      </div>
    </div>

    <div style="display: flex; gap: var(--space-2); padding: var(--space-2) var(--space-4); background: var(--color-panel-header); border-bottom: 1px solid var(--color-panel-border-dim); align-items: center; justify-content: space-between; flex-wrap: wrap;">
      <div style="display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap;">
        <span class="hud-label" style="font-size: 10px; margin-right: 4px;">ENVELOPE MODE:</span>
        ${tabSelectorHtml}
      </div>
    </div>

    <div class="drawer-scrollable-content" id="env-scroll-body" style="flex: 1; overflow-y: auto; padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-4);">
      <div id="env-focused-stage" style="display: flex; flex-direction: column; gap: var(--space-4);"></div>
    </div>
  `;
}
