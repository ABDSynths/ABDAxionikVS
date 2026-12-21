// ABDAxionikVS — src/ui/parts/envelopeDrawer/envelopeDrawer-wiring.ts
// Clase EnvelopeDrawer con cableado de eventos y dispatch de vistas.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { Knob } from '@abdsynths/shared/components';
import { bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { gestureFor, gestureForGroup } from '../../../ui/paramGesture.js';
import { buildEnvelopeDrawerHtml, renderKnobCell, adsrToShaperState, initKnob, type KnobInitResult } from './envelopeDrawer-html.js';
import { renderAmpTab } from './envelopeDrawer-amp.js';
import { renderResTab } from './envelopeDrawer-res.js';
import { renderFreeTab } from './envelopeDrawer-free.js';
import { render4l4tTab } from './envelopeDrawer-4l4t.js';
import type { EnvelopeDrawerOptions, EnvelopeDrawerTab } from './envelopeDrawer-types.js';

export class EnvelopeDrawer {
  static createContent(options: EnvelopeDrawerOptions): HTMLElement {
    const g = (idx: number, def: number) => Math.round(WebBridge.getParam(idx, def));

    let activeShaper: 1 | 2 = options.initialShaper ?? 1;
    let activeTab: EnvelopeDrawerTab =
      options.initialTab === 'amp' || options.initialTab === 'res' || options.initialTab === 'free' || options.initialTab === '4l4t'
        ? options.initialTab
        : '4l4t';

    const root = document.createElement('div');
    root.className = 'envelope-drawer-view';
    root.style.cssText = 'display: flex; flex-direction: column; height: 100%; box-sizing: border-box;';
    root.innerHTML = buildEnvelopeDrawerHtml(options);

    const initKnob = (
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
    ): KnobInitResult => {
      const mount = container.querySelector(`#${mountId}`) as HTMLElement | null;
      if (!mount) return { knob: null, mount: null, valEl: null };
      mount.innerHTML = '';
      mount.setAttribute('data-param-index', String(paramId));
      const range = max - min;
      const normInit = range > 0 ? (initVal - min) / range : 0;
      const valEl = container.querySelector(`#${valId}`);

      return new Knob(mount, {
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
    };

    const stageHost = root.querySelector('#env-focused-stage') as HTMLElement;
    const titleEl = root.querySelector('#env-drawer-main-title') as HTMLElement;
    const badgeEl = root.querySelector('#env-drawer-badge') as HTMLElement;

    const renderFocusedView = () => {
      if (!stageHost) return;
      const isR1 = activeShaper === 1;
      const rLabel = isR1 ? 'R1' : 'R2';

      if (titleEl) {
        if (activeTab === '4l4t') {
          titleEl.textContent = 'ENVELOPES & SHAPERS MASTER — 4L/4T CONTOUR';
        } else {
          const modeLabel = activeTab === 'amp' ? 'AMP ENVELOPE' : activeTab === 'res' ? 'RES CONTOUR ENVELOPE' : 'FREE MODULATION ENVELOPE';
          titleEl.textContent = `SHAPER ${activeShaper} (${rLabel}) — ${modeLabel}`;
        }
      }
      if (badgeEl) {
        badgeEl.textContent = activeTab === '4l4t' ? '4L/4T [242..252]' : `${rLabel} ${activeTab.toUpperCase()}`;
      }

      if (activeTab === 'amp') {
        renderAmpTab(stageHost, activeShaper, isR1, rLabel, g, initKnob, root);
        return;
      }
      if (activeTab === 'res') {
        renderResTab(stageHost, activeShaper, isR1, rLabel, g, initKnob, root);
        return;
      }
      if (activeTab === 'free') {
        renderFreeTab(stageHost, activeShaper, isR1, rLabel, g, initKnob, root);
        return;
      }
      render4l4tTab(stageHost, g, initKnob, root);
    };

    const shaperPills = root.querySelector('#env-drawer-shaper-pills') as HTMLElement | null;
    if (shaperPills) {
      bindPillSelector(shaperPills, (shaperStr, btn) => {
        shaperPills.querySelectorAll('.abd-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeShaper = parseInt(shaperStr || '1', 10) === 2 ? 2 : 1;
        renderFocusedView();
      }, 'data-shaper');
    }

    const tabPills = root.querySelector('#env-drawer-tab-pills') as HTMLElement | null;
    if (tabPills) {
      bindPillSelector(tabPills, (tabId, btn) => {
        tabPills.querySelectorAll('.abd-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = (tabId as EnvelopeDrawerTab) || 'amp';
        renderFocusedView();
      }, 'data-tab');
    }

    root.querySelector('#btn-close-env-drawer')?.addEventListener('click', () => options.onClose());

    renderFocusedView();

    return root;
  }
}
