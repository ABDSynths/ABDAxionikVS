// ABDAxionikVS — src/ui/parts/topLcdBar/topLcdBar-refresh.ts
// Métodos de refresco de pantallas LCD para TopLcdBar.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { formatGraphEditorValue } from './topLcdBar-adsr.js';

export function refreshR1Screen(
  r1Screen: any,
  r1ModelSlot: number,
  r1ModelName: string
): void {
  if (!r1Screen) return;
  const r1On = WebBridge.getParam(ParamIdx.R1Switch, 1) >= 0.5;
  const r1Type = Math.round(WebBridge.getParam(ParamIdx.R1Type, 0)) === 0 ? 'SPH' : 'SCP';
  const r1Lvl = Math.max(0, Math.min(2, Math.round(WebBridge.getParam(ParamIdx.R1ParamLevel, 0))));
  const xIdx =
    r1Type === 'SPH'
      ? r1Lvl === 0 ? ParamIdx.R1L1Sphere1Value
      : r1Lvl === 1 ? ParamIdx.R1L2Sphere1Value
      : ParamIdx.R1L3Sphere1Value
      : r1Lvl === 0 ? ParamIdx.R1L1Scape1Value
      : r1Lvl === 1 ? ParamIdx.R1L2Scape1Value
      : ParamIdx.R1L3Scape1Value;
  const yIdx = xIdx + 1;
  const xVal = formatGraphEditorValue(WebBridge.getParam(xIdx, 64), 0, 127);
  const yVal = formatGraphEditorValue(WebBridge.getParam(yIdx, 64), 0, 127);
  const volVal = formatGraphEditorValue(WebBridge.getParam(ParamIdx.R1Volume, 100), 0, 127);
  const semiVal = formatGraphEditorValue(WebBridge.getParam(ParamIdx.R1Semi, 0), -24, 24);
  const slotStr = `#${String(r1ModelSlot).padStart(3, '0')}`;
  const cleanName = r1ModelName.replace(/^#\d+\s*/, '').slice(0, 11);
  const l0 = r1On
    ? `R1 ${slotStr} ${cleanName.padEnd(11, ' ')} ${r1Type} L${r1Lvl + 1}`
    : `R1 [OFF] ${slotStr} ${cleanName.padEnd(9, ' ')}`;
  const l1 = `X:${xVal} Y:${yVal} VOL:${volVal} S:${semiVal}`;
  r1Screen.setLine(0, l0);
  r1Screen.setLine(1, l1);
}

export function refreshR2Screen(
  r2Screen: any,
  r2ModelSlot: number,
  r2ModelName: string
): void {
  if (!r2Screen) return;
  const r2On = WebBridge.getParam(ParamIdx.R2Switch, 1) >= 0.5;
  const r2Type = Math.round(WebBridge.getParam(ParamIdx.R2Type, 0)) === 0 ? 'SPH' : 'SCP';
  const r2Lvl = Math.max(0, Math.min(2, Math.round(WebBridge.getParam(ParamIdx.R2ParamLevel, 0))));
  const xIdx =
    r2Type === 'SPH'
      ? r2Lvl === 0 ? ParamIdx.R2L1Sphere1Value
      : r2Lvl === 1 ? ParamIdx.R2L2Sphere1Value
      : ParamIdx.R2L3Sphere1Value
      : r2Lvl === 0 ? ParamIdx.R2L1Scape1Value
      : r2Lvl === 1 ? ParamIdx.R2L2Scape1Value
      : ParamIdx.R2L3Scape1Value;
  const yIdx = xIdx + 1;
  const xVal = formatGraphEditorValue(WebBridge.getParam(xIdx, 64), 0, 127);
  const yVal = formatGraphEditorValue(WebBridge.getParam(yIdx, 64), 0, 127);
  const volVal = formatGraphEditorValue(WebBridge.getParam(ParamIdx.R2Volume, 100), 0, 127);
  const semiVal = formatGraphEditorValue(WebBridge.getParam(ParamIdx.R2Semi, 0), -24, 24);
  const slotStr = `#${String(r2ModelSlot).padStart(3, '0')}`;
  const cleanName = r2ModelName.replace(/^#\d+\s*/, '').slice(0, 11);
  const l0 = r2On
    ? `R2 ${slotStr} ${cleanName.padEnd(11, ' ')} ${r2Type} L${r2Lvl + 1}`
    : `R2 [OFF] ${slotStr} ${cleanName.padEnd(9, ' ')}`;
  const l1 = `X:${xVal} Y:${yVal} VOL:${volVal} S:${semiVal}`;
  r2Screen.setLine(0, l0);
  r2Screen.setLine(1, l1);
}

export function refreshSilverScreen(
  silverScreen: any
): void {
  if (!silverScreen) return;
  const fCurveIdx = Math.max(0, Math.min(4, Math.round(WebBridge.getParam(ParamIdx.FilterType, 0))));
  const fCurve = ['24LP', '12LP', '06LP', 'BP  ', 'HP  '][fCurveIdx] ?? '24LP';
  const cut = formatGraphEditorValue(WebBridge.getParam(ParamIdx.FilterFreq, 127), 0, 127);
  const res = formatGraphEditorValue(WebBridge.getParam(ParamIdx.FilterReso, 0), 0, 127);
  const l0 = `FLT:${fCurve} C:${cut} R:${res}`;
  const ffxOn = WebBridge.getParam(ParamIdx.FreqFXSwitch, 0) >= 0.5;
  const tfxOn = WebBridge.getParam(ParamIdx.TimeFXSwitch, 0) >= 0.5;
  const ffxIdx = Math.max(0, Math.min(4, Math.round(WebBridge.getParam(ParamIdx.CurFreqFX, 0))));
  const tfxIdx = Math.max(0, Math.min(4, Math.round(WebBridge.getParam(ParamIdx.CurTimeFX, 0))));
  const ffxLabel = ffxOn ? ['EQ/CMP', 'DIST', 'RINGMD', 'DECIM', 'SPWARP'][ffxIdx] : 'OFF';
  const tfxLabel = tfxOn ? ['SPREAD', 'LR DLY', 'FLANGR', 'PHASER', 'CHORUS'][tfxIdx] : 'OFF';
  const l1 = `F:${ffxLabel.padEnd(6, ' ')} T:${tfxLabel.padEnd(6, ' ')}`;
  silverScreen.setLine(0, l0);
  silverScreen.setLine(1, l1);
}

export function refreshMiniAdsrDisplays(
  miniAdsrDisplays: any[]
): void {
  for (const ref of miniAdsrDisplays) {
    const [defA, defD, defS, defR] = ref.defaultAdsr;
    const aRaw = WebBridge.getParam(ref.baseParamIdx, defA);
    const dRaw = WebBridge.getParam(ref.baseParamIdx + 1, defD);
    const sRaw = WebBridge.getParam(ref.baseParamIdx + 2, defS);
    const rRaw = WebBridge.getParam(ref.baseParamIdx + 3, defR);
    const isRepeat = WebBridge.getParam(ref.baseParamIdx + 4, 0) >= 0.5;
    const pts = computeMiniAdsrPoints(aRaw / 127, dRaw / 127, sRaw / 127, rRaw / 127, isRepeat);
    ref.halo?.setAttribute('points', pts);
    ref.core?.setAttribute('points', pts);
    const labelEl = ref.boxEl?.querySelector<HTMLElement>('.top-lcd-adsr-box__label');
    if (labelEl) {
      labelEl.textContent = isRepeat ? `${ref.label} ↻` : ref.label;
    }
    if (ref.valText) {
      const aStr = formatGraphEditorValue(aRaw, 0, 127);
      const dStr = formatGraphEditorValue(dRaw, 0, 127);
      const sStr = formatGraphEditorValue(sRaw, 0, 127);
      const rStr = formatGraphEditorValue(rRaw, 0, 127);
      ref.valText.textContent = `${aStr}·${dStr}·${sStr}·${rStr}`;
    }
  }
}

import { computeMiniAdsrPoints } from './topLcdBar-adsr.js';
