// ABDAxionikVS — src/ui/parts/resynatorDrawer/resynator-drawer-knobs.ts
// Inicialización de knobs del ResynatorDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { Knob } from '@abdsynths/shared/components';
import { gestureFor } from '../../../ui/paramGesture.js';
import type { ResynatorDrawerProps } from './resynator-drawer-state.js';

export function initResynatorKnobs(
  el: HTMLElement,
  props: ResynatorDrawerProps,
  curOct: number,
  curSemi: number,
  curCents: number,
  curVol: number,
  curVelSw: number,
  curPitchKt: number,
  curPitchLfo: number,
  curAmpLfo: number,
  curSizeOff: number,
  curSizeKt: number,
  curAdsrA: number,
  curAdsrD: number,
  curAdsrS: number,
  curAdsrR: number,
  curResA: number,
  curResD: number,
  curResS: number,
  curResR: number,
  lfoDepth: number,
  lfoRate: number,
  lfoDelay: number,
  resynator: 1 | 2,
): void {
  const isR1 = resynator === 1;
  const pSwitch = isR1 ? ParamIdx.R1Switch : ParamIdx.R2Switch;
  const pVol = isR1 ? ParamIdx.R1Volume : ParamIdx.R2Volume;
  const pAmpLfo = isR1 ? ParamIdx.R1AmpLfoDepth : ParamIdx.R2AmpLfoDepth;
  const pSizeKt = isR1 ? ParamIdx.R1ModelSizeKeyTrack : ParamIdx.R2ModelSizeKeyTrack;
  const pSizeOff = isR1 ? ParamIdx.R1ModelSizeOffset : ParamIdx.R2ModelSizeOffset;
  const pOct = isR1 ? ParamIdx.R1Octave : ParamIdx.R2Octave;
  const pSemi = isR1 ? ParamIdx.R1Semi : ParamIdx.R2Semi;
  const pCents = isR1 ? ParamIdx.R1Cents : ParamIdx.R2Cents;
  const pPitchLfo = isR1 ? ParamIdx.R1PitchLfoDepth : ParamIdx.R2PitchLfoDepth;
  const pPitchKt = isR1 ? ParamIdx.R1PitchKeyTrack : ParamIdx.R2PitchKeyTrack;
  const pVelSw = isR1 ? ParamIdx.R1ModelVelocitySwitch : ParamIdx.R2ModelVelocitySwitch;

  const baseAdsrParam = isR1 ? ParamIdx.R1AmpEnvA : ParamIdx.R2AmpEnvA;
  const baseResEnvParam = isR1 ? ParamIdx.R1ResEnvA : ParamIdx.R2ResEnvA;

  const initKnob = (
    mountId: string,
    label: string,
    initVal: number,
    min: number,
    max: number,
    paramId: number,
    valId: string,
    isBipolar = false,
    formatter?: (v: number) => string,
  ) => {
    const mount = el.querySelector(`#${mountId}`) as HTMLElement | null;
    if (!mount) return;
    mount.setAttribute('data-param-index', String(paramId));
    const range = max - min;
    const normInit = range > 0 ? (initVal - min) / range : 0;
    const valEl = el.querySelector(`#${valId}`);

    new Knob(mount, {
      size: 38,
      label,
      value: normInit,
      bipolar: isBipolar,
      ...gestureFor(paramId),
      onChange: (normVal: number) => {
        const actualVal = Math.round(min + normVal * range);
        WebBridge.setParam(paramId, actualVal);
        if (valEl) {
          valEl.textContent = formatter ? formatter(actualVal) : String(actualVal);
        }
      },
    });
  };

  // Knobs: Tuning, Size, Level & Modulation
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-oct-m`, 'OCTAVE', curOct, 0, 3, pOct, `${resynator === 1 ? 'R1' : 'R2'}-oct-v`, false);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-semi-m`, 'SEMITONES', curSemi, -24, 24, pSemi, `${resynator === 1 ? 'R1' : 'R2'}-semi-v`, true);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-cents-m`, 'FINE CENTS', curCents, -99, 99, pCents, `${resynator === 1 ? 'R1' : 'R2'}-cents-v`, true);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-vol-m`, 'VOLUME', curVol, 0, 127, pVol, `${resynator === 1 ? 'R1' : 'R2'}-vol-v`, false);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-vsw-m`, 'VEL SWITCH', curVelSw, 1, 127, pVelSw, `${resynator === 1 ? 'R1' : 'R2'}-vsw-v`, false);

  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-pkt-m`, 'PITCH KEYTRK', curPitchKt, -64, 63, pPitchKt, `${resynator === 1 ? 'R1' : 'R2'}-pkt-v`, true);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-plfo-m`, 'PITCH LFO', curPitchLfo, -64, 63, pPitchLfo, `${resynator === 1 ? 'R1' : 'R2'}-plfo-v`, true);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-alfo-m`, 'AMP LFO', curAmpLfo, -64, 63, pAmpLfo, `${resynator === 1 ? 'R1' : 'R2'}-alfo-v`, true);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-szoff-m`, 'SIZE OFFSET', curSizeOff, -64, 63, pSizeOff, `${resynator === 1 ? 'R1' : 'R2'}-szoff-v`, true);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-szkt-m`, 'SIZE KEYTRK', curSizeKt, -64, 63, pSizeKt, `${resynator === 1 ? 'R1' : 'R2'}-szkt-v`, true);

  // Knobs: Amplitude ADSR & Resonator ADSR
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-amp-a-m`, 'AMP A', curAdsrA, 0, 127, baseAdsrParam, `${resynator === 1 ? 'R1' : 'R2'}-amp-a-v`, false);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-amp-d-m`, 'AMP D', curAdsrD, 0, 127, baseAdsrParam + 1, `${resynator === 1 ? 'R1' : 'R2'}-amp-d-v`, false);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-amp-s-m`, 'AMP S', curAdsrS, 0, 127, baseAdsrParam + 2, `${resynator === 1 ? 'R1' : 'R2'}-amp-s-v`, false);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-amp-r-m`, 'AMP R', curAdsrR, 0, 127, baseAdsrParam + 3, `${resynator === 1 ? 'R1' : 'R2'}-amp-r-v`, false);

  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-res-a-m`, 'RES A', curResA, 0, 127, baseResEnvParam, `${resynator === 1 ? 'R1' : 'R2'}-res-a-v`, false);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-res-d-m`, 'RES D', curResD, 0, 127, baseResEnvParam + 1, `${resynator === 1 ? 'R1' : 'R2'}-res-d-v`, false);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-res-s-m`, 'RES S', curResS, 0, 127, baseResEnvParam + 2, `${resynator === 1 ? 'R1' : 'R2'}-res-s-v`, false);
  initKnob(`${resynator === 1 ? 'R1' : 'R2'}-res-r-m`, 'RES R', curResR, 0, 127, baseResEnvParam + 3, `${resynator === 1 ? 'R1' : 'R2'}-res-r-v`, false);

  // Knobs: Global LFO
  initKnob('glfo-d-m', 'DEPTH', lfoDepth, 0, 127, ParamIdx.LFODepth, 'glfo-d-v', false);
  initKnob('glfo-r-m', 'RATE', lfoRate, 0, 1000, ParamIdx.LFORate, 'glfo-r-v', false);
  initKnob('glfo-dl-m', 'DELAY', lfoDelay, -64, 63, ParamIdx.LFODelay, 'glfo-dl-v', true);
}
