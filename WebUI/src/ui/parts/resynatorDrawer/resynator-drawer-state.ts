// ABDAxionikVS — src/ui/parts/resynatorDrawer/resynator-drawer-state.ts
// Interfaz de opciones, estado estático y helpers del ResynatorDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { PARAM_SET_NAMES } from '../../parts/paramSet-resolve.js';

export const resynatorShapersPanels = new WeakMap<HTMLElement, import('../ResynatorShapersPanel.js').ResynatorShapersPanel>();
export const activeResynatorDrawers = new Map<1 | 2, HTMLElement>();
export { PARAM_SET_NAMES };

export interface ResynatorDrawerProps {
  resynator: 1 | 2;
  modelName: string;
  parameterSet?: number;
  onClose: () => void;
  onSelectModel?: (resynator: 1 | 2) => void;
}

export const LFO_WAVEFORM_ITEMS = [
  { id: '0', label: '0: Sine' },
  { id: '1', label: '1: Triangle' },
  { id: '2', label: '2: Saw Up' },
  { id: '3', label: '3: Saw Down' },
  { id: '4', label: '4: Square' },
  { id: '5', label: '5: Pos Tri' },
  { id: '6', label: '6: Pos Sin' },
  { id: '7', label: '7: Pos Sqr' },
  { id: '8', label: '8: Step 4' },
  { id: '9', label: '9: Step 8' },
  { id: '10', label: '10: S&H' },
  { id: '11', label: '11: Random' },
];

export function parameterSetCaption(parameterSet: number): string {
  return `PARAMETER SET DEL MODELO${
    parameterSet >= 0 ? ` (${parameterSet}: ${PARAM_SET_NAMES[parameterSet] ?? `Set ${parameterSet}`})` : ' (sin metadato)'
  }`;
}

export function g(idx: number, def: number): number {
  return Math.round(WebBridge.getParam(idx, def));
}

export function gatherResynatorParams(resynator: 1 | 2, props: ResynatorDrawerProps) {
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

  const curSw = g(pSwitch, 1) > 0;
  const parSet =
    typeof props.parameterSet === 'number' && props.parameterSet >= 0 && props.parameterSet <= 9
      ? props.parameterSet
      : -1;
  const curVol = g(pVol, 100);
  const curAmpLfo = g(pAmpLfo, 0);
  const curSizeKt = g(pSizeKt, 0);
  const curSizeOff = g(pSizeOff, 0);
  const curOct = g(pOct, 2);
  const curSemi = g(pSemi, 0);
  const curCents = g(pCents, 0);
  const curPitchLfo = g(pPitchLfo, 0);
  const curPitchKt = g(pPitchKt, 63);
  const curVelSw = g(pVelSw, 64);

  const baseAdsrParam = isR1 ? ParamIdx.R1AmpEnvA : ParamIdx.R2AmpEnvA;
  const curAdsrA = g(baseAdsrParam, 10);
  const curAdsrD = g(baseAdsrParam + 1, 45);
  const curAdsrS = g(baseAdsrParam + 2, 100);
  const curAdsrR = g(baseAdsrParam + 3, 35);

  const baseResEnvParam = isR1 ? ParamIdx.R1ResEnvA : ParamIdx.R2ResEnvA;
  const curResA = g(baseResEnvParam, 15);
  const curResD = g(baseResEnvParam + 1, 50);
  const curResS = g(baseResEnvParam + 2, 90);
  const curResR = g(baseResEnvParam + 3, 40);

  const lfoOn = g(ParamIdx.LFOSwitch, 0) > 0;
  const lfoDepth = g(ParamIdx.LFODepth, 64);
  const lfoRate = g(ParamIdx.LFORate, 150);
  const lfoDelay = g(ParamIdx.LFODelay, 0);
  const lfoWave = g(ParamIdx.LFOWaveForm, 0);

  const curShaperTimes = [
    WebBridge.getParam(ParamIdx.FreeEnvTime1, 25) / 127 || 0.2,
    WebBridge.getParam(ParamIdx.FreeEnvTime2, 51) / 127 || 0.4,
    WebBridge.getParam(ParamIdx.FreeEnvTime3, 38) / 127 || 0.3,
    WebBridge.getParam(ParamIdx.FreeEnvTime4, 64) / 127 || 0.5,
  ];
  const curShaperLevels = [
    WebBridge.getParam(ParamIdx.FreeEnvLevel1, 50) / 63 || 0.8,
    WebBridge.getParam(ParamIdx.FreeEnvLevel2, -25) / 63 || -0.4,
    WebBridge.getParam(ParamIdx.FreeEnvLevel3, 32) / 63 || 0.5,
    WebBridge.getParam(ParamIdx.FreeEnvLevel4, 0) / 63 || 0.0,
  ];
  const curShaperMode = g(ParamIdx.TLFreeEnvMode, 0) + 1;

  return {
    isR1,
    rPrefix: isR1 ? 'R1' : 'R2',
    pSwitch,
    pVol,
    pAmpLfo,
    pSizeKt,
    pSizeOff,
    pOct,
    pSemi,
    pCents,
    pPitchLfo,
    pPitchKt,
    pVelSw,
    curSw,
    parSet,
    curVol,
    curAmpLfo,
    curSizeKt,
    curSizeOff,
    curOct,
    curSemi,
    curCents,
    curPitchLfo,
    curPitchKt,
    curVelSw,
    baseAdsrParam,
    curAdsrA,
    curAdsrD,
    curAdsrS,
    curAdsrR,
    baseResEnvParam,
    curResA,
    curResD,
    curResS,
    curResR,
    lfoOn,
    lfoDepth,
    lfoRate,
    lfoDelay,
    lfoWave,
    curShaperTimes,
    curShaperLevels,
    curShaperMode,
  };
}
