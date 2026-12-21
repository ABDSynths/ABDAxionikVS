// ABDAxionikVS — src/ui/parts/envelopeDrawer/envelopeDrawer-4l4t.ts
// Renderizado de la pestaña 4L/4T (Master Multi-Segment Envelope) para EnvelopeDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { pillSelectorHtml, bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { Knob } from '@abdsynths/shared/components';
import { MultiStageShaperPad } from '../../../ui/MultiStageShaperPad.js';
import { renderKnobCell, initKnob, type KnobInitResult } from './envelopeDrawer-html.js';
import { gestureForGroup } from '../../../ui/paramGesture.js';

export function render4l4tTab(
  stageHost: HTMLElement,
  g: (idx: number, def: number) => number,
  initKnob: (container: ParentNode, mountId: string, label: string, initVal: number, min: number, max: number, paramId: number, valId: string, isBipolar?: boolean, onAfterChange?: (val: number) => void, size?: number) => KnobInitResult,
  root: HTMLElement
): void {
  let l1 = g(ParamIdx.FreeEnvLevel1, 63);
  let t1 = g(ParamIdx.FreeEnvTime1, 20);
  let l2 = g(ParamIdx.FreeEnvLevel2, 30);
  let t2 = g(ParamIdx.FreeEnvTime2, 40);
  let l3 = g(ParamIdx.FreeEnvLevel3, 10);
  let t3 = g(ParamIdx.FreeEnvTime3, 60);
  let l4 = g(ParamIdx.FreeEnvLevel4, 0);
  let t4 = g(ParamIdx.FreeEnvTime4, 80);

  const curType = g(ParamIdx.FreeEnvType, 0);
  const curMode = g(ParamIdx.TLFreeEnvMode, 0);

  const typeHtml = pillSelectorHtml(
    [
      { id: '0', label: '2× Free ADSR' },
      { id: '1', label: 'Combined 4L/4T' },
    ],
    String(curType),
    { id: 'env4l4t-type-pills', size: 'xs', attrName: 'data-type' }
  );

  const modeHtml = pillSelectorHtml(
    [
      { id: '0', label: 'Normal' },
      { id: '1', label: 'Repeat' },
    ],
    String(curMode),
    { id: 'env4l4t-mode-pills', size: 'xs', attrName: 'data-mode' }
  );

  stageHost.innerHTML = `
    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-2);">
        <div>
          <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">4-LEVEL / 4-TIME (4L/4T) BIPOLAR ENVELOPE</div>
          <div style="font-size: 11px; color: var(--color-text-muted);">Multi-segment bipolar contour ([242..252]) controlled from the ENV MST panel. Drag nodes or turn knobs.</div>
        </div>
        <div style="display: flex; align-items: center; gap: var(--space-2);">
          ${typeHtml}
          ${modeHtml}
        </div>
      </div>

      <div id="env-4l4t-pad-mount"></div>

      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-3); background: rgba(0,0,0,0.18); padding: var(--space-3); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border-dim);">
        <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; border-right: 1px solid var(--color-panel-border-dim);">
          <span class="hud-label" style="color: var(--color-accent); font-weight: 700;">STAGE 1</span>
          <div style="display: flex; gap: var(--space-2);">
            ${renderKnobCell('m-l1', 'v-l1', l1, 'LEVEL 1')}
            ${renderKnobCell('m-t1', 'v-t1', t1, 'TIME 1')}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; border-right: 1px solid var(--color-panel-border-dim);">
          <span class="hud-label" style="color: var(--color-accent); font-weight: 700;">STAGE 2</span>
          <div style="display: flex; gap: var(--space-2);">
            ${renderKnobCell('m-l2', 'v-l2', l2, 'LEVEL 2')}
            ${renderKnobCell('m-t2', 'v-t2', t2, 'TIME 2')}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 6px; border-right: 1px solid var(--color-panel-border-dim);">
          <span class="hud-label" style="color: var(--color-accent); font-weight: 700;">STAGE 3</span>
          <div style="display: flex; gap: var(--space-2);">
            ${renderKnobCell('m-l3', 'v-l3', l3, 'LEVEL 3')}
            ${renderKnobCell('m-t3', 'v-t3', t3, 'TIME 3')}
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: center; gap: 6px;">
          <span class="hud-label" style="color: var(--color-accent); font-weight: 700;">STAGE 4 (REL)</span>
          <div style="display: flex; gap: var(--space-2);">
            ${renderKnobCell('m-l4', 'v-l4', l4, 'LEVEL 4')}
            ${renderKnobCell('m-t4', 'v-t4', t4, 'TIME 4')}
          </div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--space-2); justify-items: center; padding-top: var(--space-2); border-top: 1px solid var(--color-panel-border-dim);">
        ${renderKnobCell('m-4l-dep', 'v-4l-dep', g(ParamIdx.TLFreeEnvDepth, 127), 'MASTER DEPTH [251]')}
        ${renderKnobCell('m-4l-vel', 'v-4l-vel', g(ParamIdx.Free4Level4TimeVelocityDepth, 0), 'VELOCITY [252]')}
        ${renderKnobCell('m-4l-r1p', 'v-4l-r1p', g(ParamIdx.R1Free4L4TPitchDepth, 0), 'R1 PITCH [40]')}
        ${renderKnobCell('m-4l-r2p', 'v-4l-r2p', g(ParamIdx.R2Free4L4TPitchDepth, 0), 'R2 PITCH [120]')}
        ${renderKnobCell('m-4l-bld', 'v-4l-bld', g(ParamIdx.BlenderFree4L4TDepth, 0), 'BLENDER [266]')}
      </div>
    </div>
  `;

  let shaperPad: MultiStageShaperPad | null = null;
  const syncPadFromKnobs = () => {
    shaperPad?.setValue({
      times: [t1 / 127, t2 / 127, t3 / 127, t4 / 127],
      levels: [l1 / 64, l2 / 64, l3 / 64, l4 / 64],
    }, false);
  };

  const kL1 = initKnob(stageHost, 'm-l1', 'LEVEL 1', l1, -64, 63, ParamIdx.FreeEnvLevel1, 'v-l1', true, (v) => { l1 = v; syncPadFromKnobs(); }, 38);
  const kT1 = initKnob(stageHost, 'm-t1', 'TIME 1', t1, 0, 127, ParamIdx.FreeEnvTime1, 'v-t1', false, (v) => { t1 = v; syncPadFromKnobs(); }, 38);
  const kL2 = initKnob(stageHost, 'm-l2', 'LEVEL 2', l2, -64, 63, ParamIdx.FreeEnvLevel2, 'v-l2', true, (v) => { l2 = v; syncPadFromKnobs(); }, 38);
  const kT2 = initKnob(stageHost, 'm-t2', 'TIME 2', t2, 0, 127, ParamIdx.FreeEnvTime2, 'v-t2', false, (v) => { t2 = v; syncPadFromKnobs(); }, 38);
  const kL3 = initKnob(stageHost, 'm-l3', 'LEVEL 3', l3, -64, 63, ParamIdx.FreeEnvLevel3, 'v-l3', true, (v) => { l3 = v; syncPadFromKnobs(); }, 38);
  const kT3 = initKnob(stageHost, 'm-t3', 'TIME 3', t3, 0, 127, ParamIdx.FreeEnvTime3, 'v-t3', false, (v) => { t3 = v; syncPadFromKnobs(); }, 38);
  const kL4 = initKnob(stageHost, 'm-l4', 'LEVEL 4', l4, -64, 63, ParamIdx.FreeEnvLevel4, 'v-l4', true, (v) => { l4 = v; syncPadFromKnobs(); }, 38);
  const kT4 = initKnob(stageHost, 'm-t4', 'TIME 4', t4, 0, 127, ParamIdx.FreeEnvTime4, 'v-t4', false, (v) => { t4 = v; syncPadFromKnobs(); }, 38);

  const padMount = stageHost.querySelector('#env-4l4t-pad-mount') as HTMLElement | null;
  if (padMount) {
    shaperPad = new MultiStageShaperPad(padMount, {
      bipolar: true,
      bare: true,
      editable: true,
      viewBoxHeight: 130,
      times: [t1 / 127, t2 / 127, t3 / 127, t4 / 127],
      levels: [l1 / 64, l2 / 64, l3 / 64, l4 / 64],
      mode: curMode + 1,
      ...gestureForGroup([
        ParamIdx.FreeEnvTime1, ParamIdx.FreeEnvTime2, ParamIdx.FreeEnvTime3, ParamIdx.FreeEnvTime4,
        ParamIdx.FreeEnvLevel1, ParamIdx.FreeEnvLevel2, ParamIdx.FreeEnvLevel3, ParamIdx.FreeEnvLevel4,
      ]),
      onChange: (st) => {
        const nextT = st.times.map((t) => Math.round(Math.max(0, Math.min(1, t)) * 127));
        const nextL = st.levels.map((l) => Math.round(Math.max(-64, Math.min(63, l * 63))));
        [t1, t2, t3, t4] = nextT;
        [l1, l2, l3, l4] = nextL;

        WebBridge.setParam(ParamIdx.FreeEnvTime1, t1);
        WebBridge.setParam(ParamIdx.FreeEnvTime2, t2);
        WebBridge.setParam(ParamIdx.FreeEnvTime3, t3);
        WebBridge.setParam(ParamIdx.FreeEnvTime4, t4);
        WebBridge.setParam(ParamIdx.FreeEnvLevel1, l1);
        WebBridge.setParam(ParamIdx.FreeEnvLevel2, l2);
        WebBridge.setParam(ParamIdx.FreeEnvLevel3, l3);
        WebBridge.setParam(ParamIdx.FreeEnvLevel4, l4);

        kT1?.setValue(t1 / 127);
        kT2?.setValue(t2 / 127);
        kT3?.setValue(t3 / 127);
        kT4?.setValue(t4 / 127);
        kL1?.setValue((l1 + 64) / 127);
        kL2?.setValue((l2 + 64) / 127);
        kL3?.setValue((l3 + 64) / 127);
        kL4?.setValue((l4 + 64) / 127);

        const setTxt = (id: string, val: number, bip = false) => {
          const el = stageHost.querySelector(`#${id}`);
          if (el) el.textContent = bip && val > 0 ? `+${val}` : String(val);
        };
        setTxt('v-t1', t1); setTxt('v-t2', t2); setTxt('v-t3', t3); setTxt('v-t4', t4);
        setTxt('v-l1', l1, true); setTxt('v-l2', l2, true); setTxt('v-l3', l3, true); setTxt('v-l4', l4, true);
      },
    });
  }

  initKnob(stageHost, 'm-4l-dep', 'DEPTH', g(ParamIdx.TLFreeEnvDepth, 127), -64, 63, ParamIdx.TLFreeEnvDepth, 'v-4l-dep', true, undefined, 40);
  initKnob(stageHost, 'm-4l-vel', 'VELOCITY', g(ParamIdx.Free4Level4TimeVelocityDepth, 0), 0, 127, ParamIdx.Free4Level4TimeVelocityDepth, 'v-4l-vel', false, undefined, 40);
  initKnob(stageHost, 'm-4l-r1p', 'R1 PITCH', g(ParamIdx.R1Free4L4TPitchDepth, 0), -64, 63, ParamIdx.R1Free4L4TPitchDepth, 'v-4l-r1p', true, undefined, 40);
  initKnob(stageHost, 'm-4l-r2p', 'R2 PITCH', g(ParamIdx.R2Free4L4TPitchDepth, 0), -64, 63, ParamIdx.R2Free4L4TPitchDepth, 'v-4l-r2p', true, undefined, 40);
  initKnob(stageHost, 'm-4l-bld', 'BLENDER', g(ParamIdx.BlenderFree4L4TDepth, 0), -64, 63, ParamIdx.BlenderFree4L4TDepth, 'v-4l-bld', true, undefined, 40);

  const typeEl = stageHost.querySelector('#env4l4t-type-pills') as HTMLElement | null;
  if (typeEl) {
    bindPillSelector(typeEl, (id, btn) => {
      typeEl.querySelectorAll('.abd-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      WebBridge.setParam(ParamIdx.FreeEnvType, parseInt(id || '0', 10));
    }, 'data-type');
  }

  const modeEl = stageHost.querySelector('#env4l4t-mode-pills') as HTMLElement | null;
  if (modeEl) {
    bindPillSelector(modeEl, (id, btn) => {
      modeEl.querySelectorAll('.abd-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      WebBridge.setParam(ParamIdx.TLFreeEnvMode, parseInt(id || '0', 10));
    }, 'data-mode');
  }
}
