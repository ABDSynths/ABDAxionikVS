// ABDAxionikVS — src/ui/parts/matrixDrawer/matrixDrawer-wiring.ts
// Cableado de eventos, montado de knobs y filtrado por pestañas del MatrixDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { PARAM_DEFINITIONS } from '../../../generated/parameters.gen.js';
import { Knob } from '@abdsynths/shared/components';
import { pillSelectorHtml, bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { gestureFor } from '../../../ui/paramGesture.js';
import { buildMatrixDrawerHtml } from './matrixDrawer-html-assembly.js';
import { MOD_SOURCES, FREE_CONTROLLER_GROUPS, MACRO_DEFAULTS } from './matrixDrawer-constants.js';
import { resolveParamIndexFromModDest } from './matrixDrawer-resolve.js';
import { formatSignedDepth } from './matrixDrawer-html.js';
import type { MatrixDrawerOptions, MatrixTabId } from './matrixDrawer-state.js';

export class MatrixDrawer {
  static createContent(options: MatrixDrawerOptions): HTMLElement {
    const root = buildMatrixDrawerHtml(options);

    root.querySelector('#btn-close-matrix-drawer')?.addEventListener('click', () => {
      options.onClose();
    });

    const macroKnobs: (Knob | null)[] = [null, null, null, null];
    const syncMacroKnobCard = (k: number) => {
      const selectParamId = 425 + k;
      const curDestId = Math.max(0, Math.min(62, Math.round(WebBridge.getParam(selectParamId, MACRO_DEFAULTS[k]))));
      const targetParamIdx = resolveParamIndexFromModDest(curDestId);
      const mountEl = root.querySelector(`#matrix-macro-knob-mount-${k}`) as HTMLElement | null;
      mountEl?.setAttribute('data-param-index', String(targetParamIdx));
      const def = PARAM_DEFINITIONS[targetParamIdx];
      const min = def ? def.min : 0;
      const max = def ? def.max : 127;
      const defVal = def ? def.defaultValue : 64;
      const curVal = Math.round(WebBridge.getParam(targetParamIdx, defVal));
      const norm = max > min ? Math.max(0, Math.min(1, (curVal - min) / (max - min))) : 0.5;
      macroKnobs[k]?.setValue(norm, false);
      const valEl = root.querySelector(`#matrix-macro-val-${k}`);
      if (valEl) valEl.textContent = String(curVal);
    };

    for (let k = 0; k < 4; ++k) {
      const knobNum = k + 1;
      const selectParamId = 425 + k;
      const mountEl = root.querySelector(`#matrix-macro-knob-mount-${k}`) as HTMLElement | null;
      const selectEl = root.querySelector(`#matrix-macro-select-${k}`) as HTMLSelectElement | null;

      if (mountEl) {
        let gestureParam = -1;
        macroKnobs[k] = new Knob(mountEl, {
          size: 38,
          value: 0.5,
          label: `KNOB ${knobNum}`,
          onDragStart: () => {
            const destId = Math.max(0, Math.min(62, Math.round(WebBridge.getParam(selectParamId, MACRO_DEFAULTS[k]))));
            gestureParam = resolveParamIndexFromModDest(destId);
            WebBridge.beginGesture(gestureParam);
          },
          onDragEnd: () => {
            if (gestureParam >= 0) WebBridge.endGesture(gestureParam);
          },
          onChange: (normVal: number) => {
            const curDestId = Math.max(0, Math.min(62, Math.round(WebBridge.getParam(selectParamId, MACRO_DEFAULTS[k]))));
            const targetParamIdx = resolveParamIndexFromModDest(curDestId);
            const def = PARAM_DEFINITIONS[targetParamIdx];
            const min = def ? def.min : 0;
            const max = def ? def.max : 127;
            const rawVal = Math.round(min + normVal * (max - min));
            const valEl = root.querySelector(`#matrix-macro-val-${k}`);
            if (valEl) valEl.textContent = String(rawVal);
            WebBridge.setParam(targetParamIdx, rawVal);
          },
        });
        syncMacroKnobCard(k);
      }

      if (selectEl) {
        selectEl.addEventListener('change', () => {
          const newDestId = parseInt(selectEl.value || '0', 10);
          WebBridge.setParam(selectParamId, newDestId);
          syncMacroKnobCard(k);
        });
      }
    }

    MOD_SOURCES.forEach((src, idx) => {
      const mountEl = root.querySelector(`#matrix-ctrl-knob-mount-${idx}`) as HTMLElement | null;
      const valEl = root.querySelector(`#matrix-ctrl-depth-val-${idx}`) as HTMLElement | null;
      if (mountEl) {
        mountEl.setAttribute('data-param-index', String(src.depthParam));
        const initDepth = Math.max(-64, Math.min(63, Math.round(WebBridge.getParam(src.depthParam, src.defaultDepth))));
        const initNorm = Math.max(0, Math.min(1, (initDepth + 64) / 127.0));
        new Knob(mountEl, {
          size: 38,
          value: initNorm,
          bipolar: true,
          ...gestureFor(src.depthParam),
          onChange: (normVal: number) => {
            const rawDepth = Math.max(-64, Math.min(63, Math.round(normVal * 127.0 - 64.0)));
            if (valEl) valEl.textContent = formatSignedDepth(rawDepth);
            WebBridge.setParam(src.depthParam, rawDepth);
          },
        });
      }
    });

    FREE_CONTROLLER_GROUPS.forEach((grp, gIdx) => {
      for (let s = 0; s < 4; ++s) {
        const dpIdx = grp.baseDepth + s;
        const mountEl = root.querySelector(`#matrix-free-knob-mount-${gIdx}-${s}`) as HTMLElement | null;
        const valEl = root.querySelector(`#matrix-free-depth-val-${gIdx}-${s}`) as HTMLElement | null;
        if (mountEl) {
          mountEl.setAttribute('data-param-index', String(dpIdx));
          const initDepth = Math.max(-64, Math.min(63, Math.round(WebBridge.getParam(dpIdx, 0))));
          const initNorm = Math.max(0, Math.min(1, (initDepth + 64) / 127.0));
          new Knob(mountEl, {
            size: 38,
            value: initNorm,
            bipolar: true,
            ...gestureFor(dpIdx),
            onChange: (normVal: number) => {
              const rawDepth = Math.max(-64, Math.min(63, Math.round(normVal * 127.0 - 64.0)));
              if (valEl) valEl.textContent = formatSignedDepth(rawDepth);
              WebBridge.setParam(dpIdx, rawDepth);
            },
          });
        }
      }
    });

    root.querySelectorAll('.src-dest-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const target = e.currentTarget as HTMLSelectElement;
        const paramId = parseInt(target.getAttribute('data-param') || '0', 10);
        const destId = parseInt(target.value, 10);
        WebBridge.setParam(paramId, destId);
      });
    });

    const blockMidi = root.querySelector('#block-midi-controls') as HTMLElement | null;
    const blockMacros = root.querySelector('#block-macro-knobs') as HTMLElement | null;
    const blockFree = root.querySelector('#block-free-controllers') as HTMLElement | null;
    const viewSectionContainer = root.querySelector('#matrix-view-section-pills') as HTMLElement | null;
    const scrollContainer = root.querySelector('#matrix-scroll-body') as HTMLElement | null;

    const setFilter = (mode: MatrixTabId, doScroll = false) => {
      const viewPills = viewSectionContainer?.querySelectorAll('[data-view]');
      viewPills?.forEach((p) => p.classList.toggle('active', p.getAttribute('data-view') === mode));
      if (mode === 'all') {
        if (blockMacros) blockMacros.style.display = 'flex';
        if (blockMidi) blockMidi.style.display = 'flex';
        if (blockFree) blockFree.style.display = 'flex';
      } else if (mode === 'macros') {
        if (blockMacros) blockMacros.style.display = 'flex';
        if (blockMidi) blockMidi.style.display = 'flex';
        if (blockFree) blockFree.style.display = 'none';
      } else if (mode === 'controllers') {
        if (blockMacros) blockMacros.style.display = 'none';
        if (blockMidi) blockMidi.style.display = 'flex';
        if (blockFree) blockFree.style.display = 'flex';
      } else if (mode === 'free') {
        if (blockMacros) blockMacros.style.display = 'none';
        if (blockMidi) blockMidi.style.display = 'none';
        if (blockFree) blockFree.style.display = 'flex';
      }
      if (doScroll && scrollContainer) {
        scrollContainer.scrollTop = 0;
      }
    };

    if (viewSectionContainer) {
      bindPillSelector(viewSectionContainer, (viewId) => {
        setFilter(viewId as MatrixTabId, viewId !== 'all');
      }, 'data-view');
    }

    if (options.initialTab) {
      setFilter(options.initialTab, true);
    }

    return root;
  }
}
