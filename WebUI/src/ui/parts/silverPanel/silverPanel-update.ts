// ABDAxionikVS — src/ui/parts/silverPanel/silverPanel-update.ts
// Lógica de actualización del estado Silver (toggle, readouts, posición del stick).

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';

export function updateSilverFn(panel: {
  rootEl: HTMLElement | null;
  silverStick: { setReadout: (text: string) => void; setPosition: (layer: number, x: number, y: number, animate: boolean) => void } | null;
  currentSilverLevel: number;
  updateFreqAlgoUi(idx: number): void;
  updateTimeAlgoUi(idx: number): void;
  updateSilverToggle(isOn: boolean): void;
}): void {
  const isSilverOn = Math.round(WebBridge.getParam(ParamIdx.SilverSwitch, 1)) === 1;
  panel.updateSilverToggle(isSilverOn);
  const curFreqIdx = Math.max(0, Math.min(4, Math.round(WebBridge.getParam(ParamIdx.CurFreqFX, 2))));
  const curTimeIdx = Math.max(0, Math.min(4, Math.round(WebBridge.getParam(ParamIdx.CurTimeFX, 4))));
  panel.updateFreqAlgoUi(curFreqIdx);
  panel.updateTimeAlgoUi(curTimeIdx);
  const stickMount = panel.rootEl?.querySelector('#silver-stick-mount');
  if (panel.currentSilverLevel === 0) {
    stickMount?.setAttribute('data-param-x', String(ParamIdx.FilterFreq));
    stickMount?.setAttribute('data-param-y', String(ParamIdx.FilterReso));
    const cut = Math.round(WebBridge.getParam(ParamIdx.FilterFreq, 100));
    const res = Math.round(WebBridge.getParam(ParamIdx.FilterReso, 25));
    const normX = cut / 127.0;
    const normY = res / 127.0;
    panel.silverStick?.setReadout(`X: ${normX.toFixed(2)} | Y: ${normY.toFixed(2)}`);
    if (panel.silverStick && !(panel.silverStick as any).isRecording && !(panel.silverStick as any).isDragging) {
      panel.silverStick.setPosition(0, normX, normY, false);
    }
  } else if (panel.currentSilverLevel === 1) {
    let valX = 64, valY = 64;
    if (curFreqIdx === 2) {
      stickMount?.setAttribute('data-param-x', '314');
      stickMount?.setAttribute('data-param-y', '310');
      valX = Math.round(WebBridge.getParam(314, 64));
      valY = Math.round(WebBridge.getParam(310, 64));
    } else if (curFreqIdx === 1) {
      stickMount?.setAttribute('data-param-x', '306');
      stickMount?.setAttribute('data-param-y', '307');
      valX = Math.round(WebBridge.getParam(306, 64));
      valY = Math.round(WebBridge.getParam(307, 64));
    } else if (curFreqIdx === 3) {
      stickMount?.setAttribute('data-param-x', '325');
      stickMount?.setAttribute('data-param-y', '324');
      valX = Math.round(WebBridge.getParam(325, 16));
      valY = Math.round(WebBridge.getParam(324, 64));
    }
    const normX = valX / 127.0;
    const normY = valY / 127.0;
    panel.silverStick?.setReadout(`X: ${normX.toFixed(2)} | Y: ${normY.toFixed(2)}`);
    if (panel.silverStick && !(panel.silverStick as any).isRecording && !(panel.silverStick as any).isDragging) {
      panel.silverStick.setPosition(1, normX, normY, false);
    }
  } else if (panel.currentSilverLevel === 2) {
    let valX = 64, valY = 64;
    if (curTimeIdx === 1) {
      stickMount?.setAttribute('data-param-x', '333');
      stickMount?.setAttribute('data-param-y', '336');
      valX = Math.round(WebBridge.getParam(333, 50));
      valY = Math.round(WebBridge.getParam(336, 40));
    } else if (curTimeIdx === 4) {
      stickMount?.setAttribute('data-param-x', '352');
      stickMount?.setAttribute('data-param-y', '353');
      valX = Math.round(WebBridge.getParam(352, 64));
      valY = Math.round(WebBridge.getParam(353, 64));
    }
    const normX = valX / 127.0;
    const normY = valY / 127.0;
    panel.silverStick?.setReadout(`X: ${normX.toFixed(2)} | Y: ${normY.toFixed(2)}`);
    if (panel.silverStick && !(panel.silverStick as any).isRecording && !(panel.silverStick as any).isDragging) {
      panel.silverStick.setPosition(2, normX, normY, false);
    }
  }
}
