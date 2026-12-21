// ABDAxionikVS — src/ui/parts/silverPanel/silverPanel-engine.ts
// Cambio de modo de motor (classic/plus/expanded) para SilverPanel.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { getFreqAlgoList, getTimeAlgoList } from './silverPanel-html.js';
import { updateStickLabelsForCurrentLevel } from './silverPanel-stick.js';
import type { StickLabels } from '../../../ui/TrajectoryStick2D.js';

export function setEngineModeFn(
  mode: 'classic' | 'plus' | 'expanded',
  rootEl: HTMLElement | null,
  silverStick: { setLayerLabels: (layer: number, labels: StickLabels) => void; setLabels: (labels: StickLabels) => void } | null,
  currentSilverLevel: number,
  onFreqAlgoUi: () => void,
  onTimeAlgoUi: () => void,
  onUpdateSilver: () => void
): 'classic' | 'plus' | 'expanded' {
  const freqList = getFreqAlgoList(mode);
  const timeList = getTimeAlgoList(mode);
  const freqMount = rootEl?.querySelector('#silver-freq-pills');
  if (freqMount) {
    const curFreqParam = mode === 'expanded' ? ParamIdx.Exp_FreqFXAlg : ParamIdx.CurFreqFX;
    const curFreqIdx = Math.max(0, Math.min(freqList.length - 1, Math.round(WebBridge.getParam(curFreqParam, 2))));
    freqMount.innerHTML = freqList.map((name, idx) => {
      const isCur = idx === curFreqIdx;
      return `<button type="button" class="btn btn-xs ${isCur ? 'btn-primary active' : 'btn-outline'}" data-freq-idx="${idx}" title="Select Frequency FX: ${name}">${name}</button>`;
    }).join('');
    freqMount.querySelectorAll('button[data-freq-idx]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const idx = parseInt(target.getAttribute('data-freq-idx') || '0', 10);
        // The actual selectFreqAlgo is called from the class; this just re-renders UI
      });
    });
  }
  const timeMount = rootEl?.querySelector('#silver-time-pills');
  if (timeMount) {
    const curTimeParam = mode === 'expanded' ? ParamIdx.Exp_TimeFXAlg : ParamIdx.CurTimeFX;
    const curTimeIdx = Math.max(0, Math.min(timeList.length - 1, Math.round(WebBridge.getParam(curTimeParam, 4))));
    timeMount.innerHTML = timeList.map((name, idx) => {
      const isCur = idx === curTimeIdx;
      return `<button type="button" class="btn btn-xs ${isCur ? 'btn-primary active' : 'btn-outline'}" data-time-idx="${idx}" title="Select Time FX: ${name}">${name}</button>`;
    }).join('');
    timeMount.querySelectorAll('button[data-time-idx]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const idx = parseInt(target.getAttribute('data-time-idx') || '0', 10);
      });
    });
  }
  updateStickLabelsForCurrentLevel(currentSilverLevel, mode, silverStick);
  onFreqAlgoUi();
  onTimeAlgoUi();
  onUpdateSilver();
  return mode;
}
