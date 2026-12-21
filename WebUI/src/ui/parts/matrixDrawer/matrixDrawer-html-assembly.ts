// ABDAxionikVS — src/ui/parts/matrixDrawer/matrixDrawer-html-assembly.ts
// Ensamblado del HTML del MatrixDrawer (root element + innerHTML).

import { ICONS } from '../../icons.js';
import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { PARAM_DEFINITIONS } from '../../../generated/parameters.gen.js';
import { pillSelectorHtml } from '@abdsynths/shared/components/pillSelector.js';
import { MACRO_DEFAULTS, FREE_CONTROLLER_GROUPS, ALL_63_MOD_DESTINATIONS, ALL_131_FREE_DESTINATIONS } from './matrixDrawer-constants.js';
import { buildCleanDestOptions, buildFreeDestOptions, formatSignedDepth } from './matrixDrawer-html.js';
import { resolveParamIndexFromModDest } from './matrixDrawer-resolve.js';
import type { MatrixDrawerOptions } from './matrixDrawer-state.js';

export function buildMatrixDrawerHtml(options: MatrixDrawerOptions): HTMLElement {
  const root = document.createElement('div');
  root.className = 'drawer-view-content';
  root.style.cssText = 'display: flex; flex-direction: column; height: 100%; box-sizing: border-box;';

  let knobsHtml = '';
  for (let k = 0; k < 4; ++k) {
    const knobNum = k + 1;
    const selectParamId = 425 + k;
    const curTargetDest = Math.max(0, Math.min(62, Math.round(WebBridge.getParam(selectParamId, MACRO_DEFAULTS[k]))));
    const targetParamIdx = resolveParamIndexFromModDest(curTargetDest);
    const def = PARAM_DEFINITIONS[targetParamIdx];
    const defVal = def ? def.defaultValue : 64;
    const curVal = Math.round(WebBridge.getParam(targetParamIdx, defVal));
    knobsHtml += `
      <div class="synth-panel-card nuke-ctrl-card" data-matrix-macro="${k}" style="padding: var(--space-2); display: flex; flex-direction: column; align-items: center; gap: 6px;">
        <div class="nuke-ctrl-header" style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
          <span class="stick-label" style="font-size: 10px;">MACRO KNOB ${knobNum}</span>
          <span class="hud-pill stat-num" style="font-size: 8.5px;">[${selectParamId}]</span>
        </div>
        <div class="synth-knob-cell">
          <div id="matrix-macro-knob-mount-${k}"></div>
          <span class="synth-knob-num stat-num" id="matrix-macro-val-${k}">${curVal}</span>
          <span class="synth-knob-title">KNOB ${knobNum}</span>
        </div>
        <select class="btn btn-xs btn-outline abd-select__field matrix-macro-select" id="matrix-macro-select-${k}" data-macro-idx="${k}" data-param="${selectParamId}" style="width: 100%; height: 22px;" title="Macro Knob ${knobNum} Target Parameter [${selectParamId}]">
          ${buildCleanDestOptions(curTargetDest)}
        </select>
      </div>
    `;
  }

  let sourcesHtml = '';
  FREE_CONTROLLER_GROUPS.forEach((src, idx) => {
    const curDest = Math.max(0, Math.min(62, Math.round(WebBridge.getParam(src.destParam, src.defaultDest))));
    const curDepth = Math.max(-64, Math.min(63, Math.round(WebBridge.getParam(src.depthParam, src.defaultDepth))));
    sourcesHtml += `
      <div class="synth-panel-card nuke-ctrl-card" data-matrix-ctrl="${idx}" style="padding: var(--space-2); display: flex; flex-direction: column; align-items: center; gap: 6px;">
        <div class="nuke-ctrl-header" style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
          <span class="stick-label" style="font-size: 10px;" title="${src.name}">${src.shortName}</span>
          <span class="hud-pill stat-num" style="font-size: 8.5px;" title="${src.subLabel}">${src.subLabel}</span>
        </div>
        <div class="synth-knob-cell">
          <div id="matrix-ctrl-knob-mount-${idx}"></div>
          <span class="synth-knob-num stat-num" id="matrix-ctrl-depth-val-${idx}">${formatSignedDepth(curDepth)}</span>
          <span class="synth-knob-title">DEPTH</span>
        </div>
        <select class="btn btn-xs btn-outline abd-select__field src-dest-select" id="matrix-ctrl-dest-${idx}" data-ctrl-idx="${idx}" data-param="${src.destParam}" style="width: 100%; height: 22px;" title="${src.name} Destination [${src.destParam}]">
          ${buildCleanDestOptions(curDest)}
        </select>
      </div>
    `;
  });

  let freeCtrlHtml = '';
  FREE_CONTROLLER_GROUPS.forEach((grp, gIdx) => {
    let slotsHtml = '';
    for (let s = 0; s < 4; ++s) {
      const destIdx = grp.baseDest + s;
      const dpIdx = grp.baseDepth + s;
      const curDestVal = Math.round(WebBridge.getParam(destIdx, 3000));
      const curDp = Math.max(-64, Math.min(63, Math.round(WebBridge.getParam(dpIdx, 0))));
      slotsHtml += `
        <div class="synth-panel-card nuke-ctrl-card" data-free-slot="${gIdx}-${s}" style="padding: var(--space-2); display: flex; flex-direction: column; align-items: center; gap: 6px;">
          <div class="nuke-ctrl-header" style="width: 100%; display: flex; justify-content: space-between; align-items: center;">
            <span class="stick-label" style="font-size: 10px;">SLOT ${s + 1}</span>
            <span class="hud-pill stat-num" style="font-size: 8.5px;">[${destIdx}/${dpIdx}]</span>
          </div>
          <div class="synth-knob-cell">
            <div id="matrix-free-knob-mount-${gIdx}-${s}"></div>
            <span class="synth-knob-num stat-num" id="matrix-free-depth-val-${gIdx}-${s}">${formatSignedDepth(curDp)}</span>
            <span class="synth-knob-title">DEPTH</span>
          </div>
          <select class="btn btn-xs btn-outline abd-select__field src-dest-select" data-param="${destIdx}" style="width: 100%; height: 22px;" title="${grp.name} · Slot ${s + 1} Destination [${destIdx}]">
            ${buildFreeDestOptions(curDestVal)}
          </select>
        </div>
      `;
    }
    freeCtrlHtml += `
      <div class="synth-panel-card" style="padding: var(--space-2) var(--space-3); display: flex; flex-direction: column; gap: var(--space-2);">
        <span class="panel-caption" style="font-size: 10px; color: var(--color-accent); font-weight: 700;">${grp.name}</span>
        <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-2);">
          ${slotsHtml}
        </div>
      </div>
    `;
  });

  const viewSectionItems = [
    { id: 'all', label: 'All Matrix' },
    { id: 'macros', label: '1. <NUKE> Macros & Controllers' },
    { id: 'controllers', label: '2. Controllers & Free Matrix' },
    { id: 'free', label: '3. Free Matrix 6×4' },
  ];
  const viewSectionHtml = pillSelectorHtml(viewSectionItems, options.initialTab || 'all', {
    id: 'matrix-view-section-pills',
    size: 'sm',
    attrName: 'data-view',
  });

  root.innerHTML = `
    <div class="drawer-header ndb-modal-header" style="flex-wrap: wrap; gap: var(--space-2);">
      <div class="drawer-title ndb-header-title" style="flex: 1; min-width: 240px;">
        <span class="drawer-icon">${ICONS.matrix}</span>
        <span class="ndb-title-text">&lt;NUKE&gt; MACROS, CONTROLLERS &amp; MODULATION MATRIX</span>
        <span class="panel-badge ndb-badge">[363..428]</span>
      </div>
      <button type="button" class="btn btn-close-drawer ndb-close-btn" id="btn-close-matrix-drawer" title="Close (Esc)">${ICONS.close}</button>
    </div>

    <div style="padding: var(--space-2) var(--space-4); border-bottom: 1px solid var(--color-panel-border-dim); background: var(--color-panel-surface); display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); flex-wrap: wrap;">
      <div style="display: flex; align-items: center; gap: var(--space-2);">
        <span class="hud-label" style="font-size: 11px;">VIEW SECTION:</span>
        ${viewSectionHtml}
      </div>
      <span class="hud-pill" style="font-size: 9px; opacity: 0.7;">63 MOD DESTINATIONS</span>
    </div>

    <div class="drawer-scroll-body" id="matrix-scroll-body" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-3) var(--space-4);">
      <section id="block-macro-knobs" style="display: flex; flex-direction: column; gap: var(--space-2);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 4px;">
          <span class="panel-caption" style="color: var(--color-accent); font-weight: 700; font-size: 11px; letter-spacing: 0.5px;">
            1. &lt;NUKE&gt; REMOTE — 4 ASSIGNABLE MACRO KNOBS ([425..428])
          </span>
          <span class="hud-label" style="font-size: 9.5px; opacity: 0.85;">
            Direct rotary control &amp; target parameter assignment (KNOB 1..4 in &lt;NUKE&gt;)
          </span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--space-2);">
          ${knobsHtml}
        </div>
      </section>

      <section id="block-midi-controls" style="display: flex; flex-direction: column; gap: var(--space-2);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 4px;">
          <span class="panel-caption" style="color: var(--color-accent); font-weight: 700; font-size: 11px; letter-spacing: 0.5px;">
            2. REAL-TIME PERFORMANCE CONTROLLERS — &lt;NUKE&gt; &amp; PANEL CONTROL 1..3 ([413..424])
          </span>
          <span class="hud-label" style="font-size: 9.5px; opacity: 0.85;">
            Bipolar modulation depth (-64..+63) &amp; target destination (0..62)
          </span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-2);">
          ${sourcesHtml}
        </div>
      </section>

      <section id="block-free-controllers" style="display: flex; flex-direction: column; gap: var(--space-2);">
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700; font-size: 11px; letter-spacing: 0.5px;">
          3. FREE CONTROLLERS MODULATION MATRIX (6 × 4 SLOTS, [363..410])
        </div>
        <div style="display: flex; flex-direction: column; gap: var(--space-2);">
          ${freeCtrlHtml}
        </div>
      </section>
    </div>
  `;

  return root;
}
