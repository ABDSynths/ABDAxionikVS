// ABDAxionikVS — src/ui/parts/envelopeDrawer/envelopeDrawer-free.ts
// Renderizado de la pestaña FREE (Free ADSR + Destinations) para EnvelopeDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { pillSelectorHtml, bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { Knob } from '@abdsynths/shared/components';
import { MultiStageShaperPad } from '../../../ui/MultiStageShaperPad.js';
import { renderKnobCell, adsrToShaperState, initKnob, type KnobInitResult } from './envelopeDrawer-html.js';
import { PRIMARY_FREE_DESTINATIONS } from './envelopeDrawer-constants.js';

export function renderFreeTab(
  stageHost: HTMLElement,
  activeShaper: 1 | 2,
  isR1: boolean,
  rLabel: string,
  g: (idx: number, def: number) => number,
  initKnob: (
    container: ParentNode,
    mountId: string,
    label: string,
    initVal: number,
    min: number,
    max: number,
    paramId: number,
    valId: string,
    isBipolar?: boolean,
    onAfterChange?: (val: number) => void,
    size?: number
  ) => KnobInitResult,
  root: HTMLElement
): void {
  const pA = isR1 ? ParamIdx.R1FreeEnvA : ParamIdx.R2FreeEnvA;
  const pD = isR1 ? ParamIdx.R1FreeEnvD : ParamIdx.R2FreeEnvD;
  const pS = isR1 ? ParamIdx.R1FreeEnvS : ParamIdx.R2FreeEnvS;
  const pR = isR1 ? ParamIdx.R1FreeEnvR : ParamIdx.R2FreeEnvR;
  const pMode = isR1 ? ParamIdx.R1FreeEnvMode : ParamIdx.R2FreeEnvMode;
  const pDepth = isR1 ? ParamIdx.R1FreeEnvDepth : ParamIdx.R2FreeEnvDepth;
  const pVel = isR1 ? ParamIdx.FreeADSR1VelocityDepth : ParamIdx.FreeADSR2VelocityDepth;

  const pR1Pitch = isR1 ? ParamIdx.R1FreeADSR1PitchDepth : ParamIdx.R1FreeADSR2PitchDepth;
  const pR2Pitch = isR1 ? ParamIdx.R2FreeADSR1PitchDepth : ParamIdx.R2FreeADSR2PitchDepth;
  const pBlender = isR1 ? ParamIdx.BlenderFreeADSR1Depth : ParamIdx.BlenderFreeADSR2Depth;

  let vA = g(pA, 32);
  let vD = g(pD, 68);
  let vS = g(pS, 54);
  let vR = g(pR, 72);
  const curMode = g(pMode, 0);
  const curDest = Math.max(0, Math.min(5, g(ParamIdx.ShaperResySelect, 0)));

  const modeHtml = pillSelectorHtml(
    [
      { id: '0', label: 'Normal (One-Shot)' },
      { id: '1', label: 'Repeat (Loop)' },
    ],
    String(curMode),
    { id: 'free-mode-pills', size: 'xs', attrName: 'data-mode' }
  );

  stageHost.innerHTML = `
    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-2);">
        <div>
          <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">1. SHAPER ${activeShaper} FREE ADSR CURVE ([${pA}..${pVel}])</div>
          <div style="font-size: 11px; color: var(--color-text-muted);">Assignable auxiliary envelope controlled when SHAPER ${activeShaper} is in FREE mode.</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span class="hud-label" style="font-size: 9px;">CYCLE:</span>
          ${modeHtml}
        </div>
      </div>

      <div id="free-adsr-curve-mount"></div>

      <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: var(--space-2); justify-items: center; padding: var(--space-2) 0;">
        ${renderKnobCell('free-a-m', 'free-a-v', vA, 'ATTACK')}
        ${renderKnobCell('free-d-m', 'free-d-v', vD, 'DECAY')}
        ${renderKnobCell('free-s-m', 'free-s-v', vS, 'SUSTAIN')}
        ${renderKnobCell('free-r-m', 'free-r-v', vR, 'RELEASE')}
        ${renderKnobCell('free-dep-m', 'free-dep-v', g(pDepth, 64), `MASTER DEPTH [${pDepth}]`)}
        ${renderKnobCell('free-vel-m', 'free-vel-v', g(pVel, 0), `VELOCITY [${pVel}]`)}
      </div>
    </div>

    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div>
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">2. PRIMARY TARGET DESTINATION ([255])</div>
        <div style="font-size: 11px; color: var(--color-text-muted);">Choose which synth section receives modulation from MASTER DEPTH [${pDepth}]:</div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-2);" id="free-dest-grid">
        ${PRIMARY_FREE_DESTINATIONS.map((d) => `
          <button type="button" class="btn ${curDest === d.id ? 'btn-primary active' : 'btn-outline'}" data-free-dest="${d.id}" style="display: flex; flex-direction: column; align-items: flex-start; padding: 8px 10px; height: auto; text-align: left; gap: 3px;">
            <span style="font-weight: 700; font-size: 11px;">${d.id + 1}. ${d.name}</span>
            <span style="font-size: 9.5px; opacity: 0.78; white-space: normal; line-height: 1.2;">${d.desc}</span>
          </button>
        `).join('')}
      </div>
    </div>

    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div>
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">3. DIRECT PITCH & BLENDER SENDS (SHAPER ${activeShaper} FREE ENV)</div>
        <div style="font-size: 11px; color: var(--color-text-muted);">Independent bipolar modulation sends from Shaper ${activeShaper} Free ADSR to Pitch and Blender (active simultaneously with Primary Target):</div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3); justify-items: center; padding: var(--space-2) 0;">
        ${renderKnobCell('free-r1p-m', 'free-r1p-v', g(pR1Pitch, 0), `R1 PITCH DEPTH [${pR1Pitch}]`)}
        ${renderKnobCell('free-r2p-m', 'free-r2p-v', g(pR2Pitch, 0), `R2 PITCH DEPTH [${pR2Pitch}]`)}
        ${renderKnobCell('free-bld-m', 'free-bld-v', g(pBlender, 0), `BLENDER DEPTH [${pBlender}]`)}
      </div>
    </div>
  `;

  const curveMount = stageHost.querySelector('#free-adsr-curve-mount') as HTMLElement | null;
  let adsrPad: MultiStageShaperPad | null = null;
  if (curveMount) {
    adsrPad = new MultiStageShaperPad(curveMount, {
      bipolar: false,
      bare: true,
      editable: false,
      viewBoxHeight: 96,
      stageLabels: ['START', 'ATTACK', 'DECAY', 'SUSTAIN', 'RELEASE'],
      ...adsrToShaperState(vA, vD, vS, vR),
    });
  }
  const syncAdsrCurve = () => adsrPad?.setValue(adsrToShaperState(vA, vD, vS, vR), false);

  initKnob(stageHost, 'free-a-m', 'ATTACK', vA, 0, 127, pA, 'free-a-v', false, (v) => { vA = v; syncAdsrCurve(); }, 42);
  initKnob(stageHost, 'free-d-m', 'DECAY', vD, 0, 127, pD, 'free-d-v', false, (v) => { vD = v; syncAdsrCurve(); }, 42);
  initKnob(stageHost, 'free-s-m', 'SUSTAIN', vS, 0, 127, pS, 'free-s-v', false, (v) => { vS = v; syncAdsrCurve(); }, 42);
  initKnob(stageHost, 'free-r-m', 'RELEASE', vR, 0, 127, pR, 'free-r-v', false, (v) => { vR = v; syncAdsrCurve(); }, 42);
  initKnob(stageHost, 'free-dep-m', 'DEPTH', g(pDepth, 64), -64, 63, pDepth, 'free-dep-v', true, undefined, 42);
  initKnob(stageHost, 'free-vel-m', 'VELOCITY', g(pVel, 0), 0, 127, pVel, 'free-vel-v', false, undefined, 42);

  initKnob(stageHost, 'free-r1p-m', 'R1 PITCH', g(pR1Pitch, 0), -64, 63, pR1Pitch, 'free-r1p-v', true, undefined, 42);
  initKnob(stageHost, 'free-r2p-m', 'R2 PITCH', g(pR2Pitch, 0), -64, 63, pR2Pitch, 'free-r2p-v', true, undefined, 42);
  initKnob(stageHost, 'free-bld-m', 'BLENDER', g(pBlender, 0), -64, 63, pBlender, 'free-bld-v', true, undefined, 42);

  const modeEl = stageHost.querySelector('#free-mode-pills') as HTMLElement | null;
  if (modeEl) {
    bindPillSelector(modeEl, (id, btn) => {
      modeEl.querySelectorAll('.abd-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      WebBridge.setParam(pMode, parseInt(id || '0', 10));
    }, 'data-mode');
  }

  stageHost.querySelectorAll('button[data-free-dest]').forEach((btnEl) => {
    const btn = btnEl as HTMLButtonElement;
    btn.addEventListener('click', () => {
      const destId = parseInt(btn.getAttribute('data-free-dest') || '0', 10);
      WebBridge.setParam(ParamIdx.ShaperResySelect, destId);
      stageHost.querySelectorAll('button[data-free-dest]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('btn-primary', active);
        b.classList.toggle('active', active);
        b.classList.toggle('btn-outline', !active);
      });
    });
  });
}
