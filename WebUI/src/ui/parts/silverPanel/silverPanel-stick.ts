// ABDAxionikVS — src/ui/parts/silverPanel/silverPanel-stick.ts
// Lógica del TrajectoryStick2D para SilverPanel (capas FILT / FREQ / TIME).

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { gestureForGroup } from '../../../ui/paramGesture.js';
import type { StickLabels, StickCoordinate } from '../../../ui/TrajectoryStick2D.js';
import { getFreqAlgoList, getTimeAlgoList } from './silverPanel-html.js';

export function getFreqStickLabels(engineMode: 'classic' | 'plus' | 'expanded'): StickLabels {
  const isExp = engineMode === 'expanded';
  const curFreqFx = isExp
    ? Math.round(WebBridge.getParam(ParamIdx.Exp_FreqFXAlg, 0))
    : Math.round(WebBridge.getParam(ParamIdx.CurFreqFX, 0));

  if (curFreqFx === 2) return { north: '▲ MIX +', south: '▼ MIX -', west: '◀ FREQ -', east: 'FREQ + ▶' };
  if (curFreqFx === 1) return { north: '▲ PRE +', south: '▼ PRE -', west: '◀ DRV -', east: 'DRV + ▶' };
  if (curFreqFx === 3) return { north: '▲ MIX +', south: '▼ MIX -', west: '◀ S&H -', east: 'S&H + ▶' };
  if (curFreqFx === 5) return { north: '▲ MIX +', south: '▼ MIX -', west: '◀ FORM -', east: 'FORM + ▶' };
  if (curFreqFx === 6) return { north: '▲ RESO +', south: '▼ RESO -', west: '◀ FREQ -', east: 'FREQ + ▶' };
  if (curFreqFx === 7) return { north: '▲ RESO +', south: '▼ RESO -', west: '◀ CUT -', east: 'CUT + ▶' };
  return { north: '▲ PAR 2 +', south: '▼ PAR 2 -', west: '◀ PAR 1 -', east: 'PAR 1 + ▶' };
}

export function getTimeStickLabels(engineMode: 'classic' | 'plus' | 'expanded'): StickLabels {
  const isExp = engineMode === 'expanded';
  const curTimeFx = isExp
    ? Math.round(WebBridge.getParam(ParamIdx.Exp_TimeFXAlg, 0))
    : Math.round(WebBridge.getParam(ParamIdx.CurTimeFX, 0));

  if (curTimeFx === 1) return { north: '▲ FDBK +', south: '▼ FDBK -', west: '◀ TIME -', east: 'TIME + ▶' };
  if (curTimeFx === 4) return { north: '▲ DEP +', south: '▼ DEP -', west: '◀ MIX -', east: 'MIX + ▶' };
  if (curTimeFx === 5) return { north: '▲ DEP +', south: '▼ DEP -', west: '◀ RATE -', east: 'RATE + ▶' };
  if (curTimeFx === 6) return { north: '▲ BAL +', south: '▼ BAL -', west: '◀ SPD -', east: 'SPD + ▶' };
  if (curTimeFx === 7) return { north: '▲ PITCH +', south: '▼ PITCH -', west: '◀ DENS -', east: 'DENS + ▶' };
  return { north: '▲ PAR 2 +', south: '▼ PAR 2 -', west: '◀ PAR 1 -', east: 'PAR 1 + ▶' };
}

export function resolveSilverStickParams(
  layerIdx: number,
  engineMode: 'classic' | 'plus' | 'expanded'
): [number, number] | null {
  if (layerIdx === 0) return [ParamIdx.FilterFreq, ParamIdx.FilterReso];
  if (layerIdx === 1) {
    const isExp = engineMode === 'expanded';
    const curFreqFx = isExp
      ? Math.round(WebBridge.getParam(ParamIdx.Exp_FreqFXAlg, 0))
      : Math.round(WebBridge.getParam(ParamIdx.CurFreqFX, 0));
    if (curFreqFx === 2) return [314, 310];
    if (curFreqFx === 1) return [306, 307];
    if (curFreqFx === 3) return [325, 324];
    if (curFreqFx === 5) return [ParamIdx.Exp_FreqFXMacro1, ParamIdx.Exp_FreqFXMacro4];
    if (curFreqFx === 6) return [ParamIdx.Exp_FreqFXMacro1, ParamIdx.Exp_FreqFXMacro2];
    if (curFreqFx === 7) return [ParamIdx.Exp_FreqFXMacro1, ParamIdx.Exp_FreqFXMacro2];
    return null;
  }
  const isExp = engineMode === 'expanded';
  const curTimeFx = isExp
    ? Math.round(WebBridge.getParam(ParamIdx.Exp_TimeFXAlg, 0))
    : Math.round(WebBridge.getParam(ParamIdx.CurTimeFX, 0));
  if (curTimeFx === 1) return [333, 336];
  if (curTimeFx === 4) return [352, 353];
  if (curTimeFx === 5) return [ParamIdx.Exp_TimeFXMacro1, ParamIdx.Exp_TimeFXMacro2];
  if (curTimeFx === 6) return [ParamIdx.Exp_TimeFXMacro1, ParamIdx.Exp_TimeFXMacro2];
  if (curTimeFx === 7) return [ParamIdx.Exp_TimeFXMacro2, ParamIdx.Exp_TimeFXMacro3];
  return null;
}

export function dispatchSilverStick(
  coord: StickCoordinate,
  layerIdx: number,
  engineMode: 'classic' | 'plus' | 'expanded',
  silverStick: { setReadout: (text: string) => void } | null
): void {
  const params = resolveSilverStickParams(layerIdx, engineMode);
  if (params) {
    WebBridge.setParam(params[0], Math.round(coord.x * 127.0));
    WebBridge.setParam(params[1], Math.round(coord.y * 127.0));
  }
  silverStick?.setReadout(`X: ${coord.x.toFixed(2)} | Y: ${coord.y.toFixed(2)}`);
}

export function updateStickLabelsForCurrentLevel(
  currentSilverLevel: number,
  engineMode: 'classic' | 'plus' | 'expanded',
  silverStick: { setLabels: (labels: StickLabels) => void; setLayerLabels: (layer: number, labels: StickLabels) => void } | null
): void {
  if (!silverStick) return;
  if (currentSilverLevel === 0) {
    silverStick.setLabels({ north: '▲ RESO +', south: '▼ RESO -', west: '◀ CUT -', east: 'CUT + ▶' });
  } else if (currentSilverLevel === 1) {
    silverStick.setLayerLabels(1, getFreqStickLabels(engineMode));
    silverStick.setLabels(getFreqStickLabels(engineMode));
  } else if (currentSilverLevel === 2) {
    silverStick.setLayerLabels(2, getTimeStickLabels(engineMode));
    silverStick.setLabels(getTimeStickLabels(engineMode));
  }
}
