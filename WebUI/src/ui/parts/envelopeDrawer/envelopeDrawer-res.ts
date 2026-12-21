// ABDAxionikVS — src/ui/parts/envelopeDrawer/envelopeDrawer-res.ts
// Renderizado de la pestaña RES (Resynator Contour ADSR) para EnvelopeDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { pillSelectorHtml, bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { Knob } from '@abdsynths/shared/components';
import { MultiStageShaperPad } from '../../../ui/MultiStageShaperPad.js';
import { renderKnobCell, adsrToShaperState, initKnob, type KnobInitResult } from './envelopeDrawer-html.js';

export function renderResTab(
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
  const pA = isR1 ? ParamIdx.R1ResEnvA : ParamIdx.R2ResEnvA;
  const pD = isR1 ? ParamIdx.R1ResEnvD : ParamIdx.R2ResEnvD;
  const pS = isR1 ? ParamIdx.R1ResEnvS : ParamIdx.R2ResEnvS;
  const pR = isR1 ? ParamIdx.R1ResEnvR : ParamIdx.R2ResEnvR;
  const pMode = isR1 ? ParamIdx.R1ResEnvMode : ParamIdx.R2ResEnvMode;
  const pVelo = isR1 ? ParamIdx.R1ParaEnvVelocityDepth : ParamIdx.R2ParaEnvVelocityDepth;
  const baseDepth = isR1 ? ParamIdx.R1L1Sphere1EnvDepth : ParamIdx.R2L1Sphere1EnvDepth;

  let vA = g(pA, 20);
  let vD = g(pD, 50);
  let vS = g(pS, 64);
  let vR = g(pR, 40);
  const curMode = g(pMode, 0);
  const modeHtml = pillSelectorHtml(
    [
      { id: '0', label: 'Normal (One-Shot)' },
      { id: '1', label: 'Repeat (Loop)' },
    ],
    String(curMode),
    { id: 'res-mode-pills', size: 'xs', attrName: 'data-mode' }
  );

  stageHost.innerHTML = `
    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-2);">
        <div>
          <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${rLabel} RESYNATOR CONTOUR ADSR ([${pA}..${pVelo}])</div>
          <div style="font-size: 11px; color: var(--color-text-muted);">Dedicated envelope that animates ${rLabel} Scape & Sphere X/Y axes over time.</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span class="hud-label" style="font-size: 9px;">CYCLE:</span>
          ${modeHtml}
        </div>
      </div>

      <div id="res-adsr-curve-mount"></div>

      <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--space-2); justify-items: center; padding: var(--space-2) 0;">
        ${renderKnobCell('res-a-m', 'res-a-v', vA, 'ATTACK')}
        ${renderKnobCell('res-d-m', 'res-d-v', vD, 'DECAY')}
        ${renderKnobCell('res-s-m', 'res-s-v', vS, 'SUSTAIN')}
        ${renderKnobCell('res-r-m', 'res-r-v', vR, 'RELEASE')}
        ${renderKnobCell('res-vel-m', 'res-vel-v', g(pVelo, 0), 'VELOCITY SENS')}
      </div>
    </div>

    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div>
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${rLabel} SCAPE & SPHERE ENVELOPE DEPTHS ([${baseDepth}..${baseDepth + 11}])</div>
        <div style="font-size: 11px; color: var(--color-text-muted);">Sets how much the ${rLabel} RES Envelope sweeps each X/Y axis of Sphere and Scape across Levels 1, 2, and 3.</div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3);">
        ${[1, 2, 3].map((lvl) => {
          const off = baseDepth + (lvl - 1) * 4;
          return `
            <div style="background: rgba(0,0,0,0.22); border: 1px solid var(--color-panel-border-dim); border-radius: var(--radius-sm); padding: var(--space-2); display: flex; flex-direction: column; gap: var(--space-2);">
              <div class="hud-label" style="color: var(--color-accent); font-weight: 700; text-align: center; border-bottom: 1px solid var(--color-panel-border-dim); padding-bottom: 4px;">LEVEL ${lvl} (L${lvl})</div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-2); justify-items: center;">
                ${renderKnobCell(`res-l${lvl}-sph1-m`, `res-l${lvl}-sph1-v`, g(off, 0), `SPHERE X [${off}]`)}
                ${renderKnobCell(`res-l${lvl}-sph2-m`, `res-l${lvl}-sph2-v`, g(off + 1, 0), `SPHERE Y [${off + 1}]`)}
                ${renderKnobCell(`res-l${lvl}-scp1-m`, `res-l${lvl}-scp1-v`, g(off + 2, 0), `SCAPE X [${off + 2}]`)}
                ${renderKnobCell(`res-l${lvl}-scp2-m`, `res-l${lvl}-scp2-v`, g(off + 3, 0), `SCAPE Y [${off + 3}]`)}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  const curveMount = stageHost.querySelector('#res-adsr-curve-mount') as HTMLElement | null;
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

  initKnob(stageHost, 'res-a-m', 'ATTACK', vA, 0, 127, pA, 'res-a-v', false, (v) => { vA = v; syncAdsrCurve(); }, 44);
  initKnob(stageHost, 'res-d-m', 'DECAY', vD, 0, 127, pD, 'res-d-v', false, (v) => { vD = v; syncAdsrCurve(); }, 44);
  initKnob(stageHost, 'res-s-m', 'SUSTAIN', vS, 0, 127, pS, 'res-s-v', false, (v) => { vS = v; syncAdsrCurve(); }, 44);
  initKnob(stageHost, 'res-r-m', 'RELEASE', vR, 0, 127, pR, 'res-r-v', false, (v) => { vR = v; syncAdsrCurve(); }, 44);
  initKnob(stageHost, 'res-vel-m', 'VELOCITY', g(pVelo, 0), 0, 127, pVelo, 'res-vel-v', false, undefined, 44);

  for (let lvl = 1; lvl <= 3; lvl++) {
    const off = baseDepth + (lvl - 1) * 4;
    initKnob(stageHost, `res-l${lvl}-sph1-m`, `L${lvl} SPH X`, g(off, 0), -64, 63, off, `res-l${lvl}-sph1-v`, true, undefined, 36);
    initKnob(stageHost, `res-l${lvl}-sph2-m`, `L${lvl} SPH Y`, g(off + 1, 0), -64, 63, off + 1, `res-l${lvl}-sph2-v`, true, undefined, 36);
    initKnob(stageHost, `res-l${lvl}-scp1-m`, `L${lvl} SCP X`, g(off + 2, 0), -64, 63, off + 2, `res-l${lvl}-scp1-v`, true, undefined, 36);
    initKnob(stageHost, `res-l${lvl}-scp2-m`, `L${lvl} SCP Y`, g(off + 3, 0), -64, 63, off + 3, `res-l${lvl}-scp2-v`, true, undefined, 36);
  }

  const modeEl = stageHost.querySelector('#res-mode-pills') as HTMLElement | null;
  if (modeEl) {
    bindPillSelector(modeEl, (id, btn) => {
      modeEl.querySelectorAll('.abd-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      WebBridge.setParam(pMode, parseInt(id || '0', 10));
    }, 'data-mode');
  }
}
