// ABDAxionikVS — src/app/main-app-panels.ts
// Montaje del workspace, paneles DSP, sticks 2D, teclado y BankDrawer.
// Strictly < 185 lines. 0 #hex/rgb/rgba literals.

import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { BankDrawer } from '../ui/BankDrawer.js';
import { KeyboardStrip } from '../ui/KeyboardStrip.js';
import { ControllersPanel } from '../ui/ControllersPanel.js';
import { ShapersPanel } from '../ui/ShapersPanel.js';
import { SilverPanel } from '../ui/SilverPanel.js';
import { BlenderPanel } from '../ui/BlenderPanel.js';
import { FilterPanel } from '../ui/FilterPanel.js';
import { EnvelopeMasterPanel } from '../ui/EnvelopeMasterPanel.js';
import { MasterOutputPanel } from '../ui/MasterOutputPanel.js';
import { TopLcdBar } from '../ui/TopLcdBar.js';
import { TrajectoryStick2D } from '../ui/TrajectoryStick2D.js';
import { gestureForGroup, type ParamGestureHandlers } from '../ui/paramGesture.js';
import { getParameterSetStickLabels } from '../ui/stickLabels.js';

function stickGesture(mount: HTMLElement) {
  let open: ParamGestureHandlers | null = null;
  return {
    onDragStart: () => {
      const params = ['data-param-x', 'data-param-y']
        .map((attr) => Number(mount.getAttribute(attr)))
        .filter((idx) => Number.isInteger(idx) && idx >= 0);
      if (!params.length) return;
      open = gestureForGroup(params);
      open.onDragStart();
    },
    onDragEnd: () => { open?.onDragEnd(); open = null; },
  };
}

function createStick(mountId: string, label: string, resynator: 1 | 2, domain: 'scape' | 'sphere', ids: number[][]) {
  const mount = document.getElementById(mountId);
  if (!mount) return null;
  mount.setAttribute('data-param-x', String(ids[0][0]));
  mount.setAttribute('data-param-y', String(ids[0][1]));
  return new TrajectoryStick2D(mount, {
    label, resynator, domain,
    labelsPerLayer: getParameterSetStickLabels(0, domain),
    onLayerChange: (layerIdx) => {
      const pair = ids[layerIdx] || ids[0];
      mount.setAttribute('data-param-x', String(pair[0]));
      mount.setAttribute('data-param-y', String(pair[1]));
    },
    onPositionChange: (layerIdx, coord) => {
      const pair = ids[layerIdx] || ids[0];
      WebBridge.setParam(pair[0], Math.round(coord.x * 127));
      WebBridge.setParam(pair[1], Math.round(coord.y * 127));
    },
    ...stickGesture(mount),
  });
}

function resynatorColumnHtml(r: 1 | 2): string {
  const sw = r === 1 ? 23 : 103;
  return `<section class="synth-panel-card resynator-column col-span-2" id="r${r}-panel">
    <div class="panel-header" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;padding-bottom:4px;border-bottom:1px solid var(--color-panel-border-dim);gap:6px;">
      <div style="display:flex;align-items:center;gap:var(--space-2);min-width:0;">
        <span class="stick-label">RESYNATOR ${r}</span>
        <button type="button" class="btn btn-xs btn-primary active" id="btn-toggle-r${r}" title="Enable / Mute Resynator ${r} [${sw}]">R${r} ON</button>
        <span class="panel-caption resynator-model-caption" id="r${r}-model-caption" title="Loaded Model Name">511 sinew</span>
      </div>
      <div class="panel-actions" style="display:flex;align-items:center;gap:4px;">
        <button type="button" class="btn btn-xs btn-outline" id="btn-select-model-r${r}">MODEL: <strong id="r${r}-model-slot">#511</strong></button>
        <button type="button" class="btn btn-xs btn-outline" id="btn-edit-r${r}">Edit</button>
        <button type="button" class="btn btn-xs btn-outline btn-collapse-row" data-row="row-top">▾</button>
      </div>
    </div>
    <div class="panel-body r${r}-body" data-collapse-body style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-2);flex:1;">
      <div id="r${r}-scape-mount"></div><div id="r${r}-sphere-mount"></div>
    </div>
  </section>`;
}

export function mountAxionikWorkspace(state: any, actions: any): void {
  state.lcdBarContainer.id = 'top-lcd-bar';
  state.workspace.className = 'workspace-canvas';
  state.workspace.innerHTML = `<div class="workspace-layout">
    <div class="synth-row" id="row-top" data-row-id="row-top">${resynatorColumnHtml(1)}${resynatorColumnHtml(2)}<div id="silver-mount" class="col-span-2"></div></div>
    <div class="synth-row" id="row-middle" data-row-id="row-middle"><div id="shapers-mount" style="grid-column:1/-1;display:contents;"></div></div>
    <div class="synth-row" id="row-bottom" data-row-id="row-bottom">
      <div id="filter-mount" class="col-span-half"></div><div id="envelope-master-mount" class="col-span-half"></div>
      <div id="blender-mount" class="col-span-blender"></div><div id="controllers-mount" class="col-span-2"></div>
      <div id="master-mount" class="col-span-half"></div>
    </div>
  </div>`;
  state.keyboardSection.className = 'keyboard-container keyboard-section';

  state.topLcdBar = new TopLcdBar(state.lcdBarContainer, {
    onOpenBankPresets: () => state.bankDrawer?.open('presets', 'global'),
    onOpenBankModels: (r: 1 | 2) => { state.targetResynatorForModelPick = r; state.bankDrawer?.open('models', r === 1 ? 'r1' : 'r2'); },
    onOpenR1Drawer: actions.openR1, onOpenR2Drawer: actions.openR2,
    onOpenSilverDrawer: actions.openSilver, onOpenMatrixDrawer: actions.openMatrix,
  });

  state.silverPanel = new SilverPanel(document.getElementById('silver-mount')!, { onEdit: actions.openSilver });
  state.blenderPanel = new BlenderPanel(document.getElementById('blender-mount')!, { onEdit: actions.openBlender });
  state.filterPanel = new FilterPanel(document.getElementById('filter-mount')!, { onEdit: actions.openFilter });
  state.envelopeMasterPanel = new EnvelopeMasterPanel(document.getElementById('envelope-master-mount')!, { onEdit: () => actions.openEnvelope('4l4t', 1) });
  const masterMount = document.getElementById('master-mount');
  if (masterMount) new MasterOutputPanel(masterMount);
  state.controllersPanel = new ControllersPanel(document.getElementById('controllers-mount')!, { onEditMatrix: actions.openMatrix });
  state.shapersPanel = new ShapersPanel(document.getElementById('shapers-mount')!, {
    onEditR1: actions.openR1, onEditR2: actions.openR2, onEditSilver: actions.openSilver,
    onEditFreeEnv: () => actions.openEnvelope('free', 1),
    onEditShaper: (s: 1 | 2 | 3, mode: any) => actions.openEnvelope(mode, s),
    onEditShaper3: (mode: string) => actions.openEffects(mode === 'efx' ? 'master' : 'filter'),
  });

  new KeyboardStrip(state.keyboardSection, {
    onNotePress: (n, v) => WebBridge.noteOn(n, v ?? 0.85),
    onNoteRelease: (n) => { WebBridge.noteOff(n); state.controllersPanel?.setAftertouchLevel(0); },
    onPitchBend: (v) => WebBridge.pitchBend(v), onModWheel: (v) => WebBridge.modWheel(v),
    onAftertouch: (v) => { const norm = v > 1 ? v / 127 : v; state.controllersPanel?.setAftertouchLevel(norm); WebBridge.channelPressure(Math.round(norm * 127)); },
    onPanic: () => { state.controllersPanel?.setAftertouchLevel(0); WebBridge.allNotesOff(); },
    onSustainChange: (active) => { const raw = active ? 127 : 0; state.controllersPanel?.setPedalLevel(active ? 1 : 0); WebBridge.sendMidiCC(64, raw); WebBridge.sendMidiCC(4, raw); },
  });

  state.bankDrawer = new BankDrawer(state.app, {
    onSelectPreset: (idx: number) => WebBridge.loadPreset(idx),
    onSelectModel: (r: 1 | 2, slot: number) => WebBridge.setParam(r === 1 ? ParamIdx.R1ModellIndex : ParamIdx.R2ModellIndex, slot),
    onSelectExpandedModel: (r: 1 | 2, entry: any) => WebBridge.loadExpandedModelJson(r, JSON.stringify(entry)),
    getTargetResynator: () => state.targetResynatorForModelPick,
  });

  state.r1ScapeStick = createStick('r1-scape-mount', 'SCAPE 1', 1, 'scape', [[ParamIdx.R1L1Scape1Value, ParamIdx.R1L1Scape2Value], [ParamIdx.R1L2Scape1Value, ParamIdx.R1L2Scape2Value], [ParamIdx.R1L3Scape1Value, ParamIdx.R1L3Scape2Value]]);
  state.r1SphereStick = createStick('r1-sphere-mount', 'SPHERE 1', 1, 'sphere', [[ParamIdx.R1L1Sphere1Value, ParamIdx.R1L1Sphere2Value], [ParamIdx.R1L2Sphere1Value, ParamIdx.R1L2Sphere2Value], [ParamIdx.R1L3Sphere1Value, ParamIdx.R1L3Sphere2Value]]);
  state.r2ScapeStick = createStick('r2-scape-mount', 'SCAPE 2', 2, 'scape', [[ParamIdx.R2L1Scape1Value, ParamIdx.R2L1Scape2Value], [ParamIdx.R2L2Scape1Value, ParamIdx.R2L2Scape2Value], [ParamIdx.R2L3Scape1Value, ParamIdx.R2L3Scape2Value]]);
  state.r2SphereStick = createStick('r2-sphere-mount', 'SPHERE 2', 2, 'sphere', [[ParamIdx.R2L1Sphere1Value, ParamIdx.R2L1Sphere2Value], [ParamIdx.R2L2Sphere1Value, ParamIdx.R2L2Sphere2Value], [ParamIdx.R2L3Sphere1Value, ParamIdx.R2L3Sphere2Value]]);
}
