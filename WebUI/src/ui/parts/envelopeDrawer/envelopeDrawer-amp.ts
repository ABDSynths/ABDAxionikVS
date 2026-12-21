// ABDAxionikVS — src/ui/parts/envelopeDrawer/envelopeDrawer-amp.ts
// Renderizado de la pestaña AMP (Amplifier ADSR Envelope) para EnvelopeDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { pillSelectorHtml, bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { Knob } from '@abdsynths/shared/components';
import { MultiStageShaperPad } from '../../../ui/MultiStageShaperPad.js';
import { renderKnobCell, adsrToShaperState, initKnob, type KnobInitResult } from './envelopeDrawer-html.js';

export function renderAmpTab(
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
  const pA = isR1 ? ParamIdx.R1AmpEnvA : ParamIdx.R2AmpEnvA;
  const pD = isR1 ? ParamIdx.R1AmpEnvD : ParamIdx.R2AmpEnvD;
  const pS = isR1 ? ParamIdx.R1AmpEnvS : ParamIdx.R2AmpEnvS;
  const pR = isR1 ? ParamIdx.R1AmpEnvR : ParamIdx.R2AmpEnvR;
  const pMode = isR1 ? ParamIdx.R1AmpEnvMode : ParamIdx.R2AmpEnvMode;
  const pVelo = isR1 ? ParamIdx.R1VolumeVelocityDepth : ParamIdx.R2VolumeVelocityDepth;
  const pKeyT = isR1 ? ParamIdx.R1AmpKeyTrack : ParamIdx.R2AmpKeyTrack;
  const pVol = isR1 ? ParamIdx.R1Volume : ParamIdx.R2Volume;
  const pLfo = isR1 ? ParamIdx.R1AmpLfoDepth : ParamIdx.R2AmpLfoDepth;

  let vA = g(pA, 10);
  let vD = g(pD, 45);
  let vS = g(pS, 100);
  let vR = g(pR, 35);
  const curMode = g(pMode, 0);
  const modeHtml = pillSelectorHtml(
    [
      { id: '0', label: 'Normal (One-Shot)' },
      { id: '1', label: 'Repeat (Loop)' },
    ],
    String(curMode),
    { id: 'amp-mode-pills', size: 'xs', attrName: 'data-mode' }
  );

  stageHost.innerHTML = `
    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-2);">
        <div>
          <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${rLabel} AMPLIFIER ADSR ENVELOPE ([${pA}..${pMode}])</div>
          <div style="font-size: 11px; color: var(--color-text-muted);">Shapes the output volume contour of Resynator ${activeShaper} on every note trigger.</div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span class="hud-label" style="font-size: 9px;">CYCLE:</span>
          ${modeHtml}
        </div>
      </div>

      <div id="amp-adsr-curve-mount"></div>

      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-3); justify-items: center; padding: var(--space-2) 0;">
        ${renderKnobCell('amp-a-m', 'amp-a-v', vA, 'ATTACK')}
        ${renderKnobCell('amp-d-m', 'amp-d-v', vD, 'DECAY')}
        ${renderKnobCell('amp-s-m', 'amp-s-v', vS, 'SUSTAIN')}
        ${renderKnobCell('amp-r-m', 'amp-r-v', vR, 'RELEASE')}
      </div>
    </div>

    <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
      <div>
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${rLabel} AMPLIFIER LEVEL & VELOCITY DYNAMICS</div>
        <div style="font-size: 11px; color: var(--color-text-muted);">Controls how keyboard velocity, note pitch (keytrack), and the global LFO modulate ${rLabel} volume.</div>
      </div>
      <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-3); justify-items: center; padding: var(--space-2) 0;">
        ${renderKnobCell('amp-vol-m', 'amp-vol-v', g(pVol, 100), `MASTER VOL [${pVol}]`)}
        ${renderKnobCell('amp-vel-m', 'amp-vel-v', g(pVelo, 0), `VELOCITY > VOLUME [${pVelo}]`)}
        ${renderKnobCell('amp-kt-m', 'amp-kt-v', g(pKeyT, 0), `AMP KEYTRACK [${pKeyT}]`)}
        ${renderKnobCell('amp-lfo-m', 'amp-lfo-v', g(pLfo, 0), `AMP LFO DEPTH [${pLfo}]`)}
      </div>
    </div>
  `;

  const curveMount = stageHost.querySelector('#amp-adsr-curve-mount') as HTMLElement | null;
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

  initKnob(stageHost, 'amp-a-m', 'ATTACK', vA, 0, 127, pA, 'amp-a-v', false, (v) => { vA = v; syncAdsrCurve(); }, 46);
  initKnob(stageHost, 'amp-d-m', 'DECAY', vD, 0, 127, pD, 'amp-d-v', false, (v) => { vD = v; syncAdsrCurve(); }, 46);
  initKnob(stageHost, 'amp-s-m', 'SUSTAIN', vS, 0, 127, pS, 'amp-s-v', false, (v) => { vS = v; syncAdsrCurve(); }, 46);
  initKnob(stageHost, 'amp-r-m', 'RELEASE', vR, 0, 127, pR, 'amp-r-v', false, (v) => { vR = v; syncAdsrCurve(); }, 46);

  initKnob(stageHost, 'amp-vol-m', 'VOLUME', g(pVol, 100), 0, 127, pVol, 'amp-vol-v', false, undefined, 42);
  initKnob(stageHost, 'amp-vel-m', 'VEL > VOL', g(pVelo, 0), -64, 63, pVelo, 'amp-vel-v', true, undefined, 42);
  initKnob(stageHost, 'amp-kt-m', 'KEYTRACK', g(pKeyT, 0), -64, 63, pKeyT, 'amp-kt-v', true, undefined, 42);
  initKnob(stageHost, 'amp-lfo-m', 'LFO DEPTH', g(pLfo, 0), -64, 63, pLfo, 'amp-lfo-v', true, undefined, 42);

  const modeEl = stageHost.querySelector('#amp-mode-pills') as HTMLElement | null;
  if (modeEl) {
    bindPillSelector(modeEl, (id, btn) => {
      modeEl.querySelectorAll('.abd-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      WebBridge.setParam(pMode, parseInt(id || '0', 10));
    }, 'data-mode');
  }
}
