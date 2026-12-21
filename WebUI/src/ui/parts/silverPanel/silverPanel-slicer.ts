// ABDAxionikVS — src/ui/parts/silverPanel/silverPanel-slicer.ts
// Lógica del Slicer hardware para SilverPanel.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { gestureFor } from '../../../ui/paramGesture.js';
import { Knob } from '@abdsynths/shared/components';

export function initSlicer(
  rootEl: HTMLElement,
  curSlicerMode: number,
  onEditSlicer: () => void,
  depthKnobRef: { current: Knob | null },
  rateKnobRef: { current: Knob | null }
): void {
  const modeBtn = rootEl.querySelector('#btn-slicer-mode');
  modeBtn?.addEventListener('click', () => {
    const nextMode = (curSlicerMode + 1) % 3;
    WebBridge.setParam(ParamIdx.SlicerSwitchType, nextMode);
    updateSlicerModeUi(rootEl, nextMode);
  });

  const headerEdit = rootEl.querySelector('#slicer-header-edit');
  headerEdit?.addEventListener('click', () => {
    onEditSlicer();
  });

  const depthMount = rootEl.querySelector('#slicer-depth-mount') as HTMLElement | null;
  const depthSub = rootEl.querySelector('#slicer-depth-sublabel');
  const initDepth = Math.round(WebBridge.getParam(ParamIdx.SlicerDepth, 0));
  if (depthMount) {
    depthKnobRef.current = new Knob(depthMount, {
      size: 38,
      value: initDepth / 127.0,
      label: curSlicerMode === 2 ? 'SPREAD' : 'DEPTH',
      ...gestureFor(ParamIdx.SlicerDepth),
      onChange: (normVal: number) => {
        const val = Math.round(normVal * 127.0);
        WebBridge.setParam(ParamIdx.SlicerDepth, val);
        if (depthSub) depthSub.textContent = String(val);
      },
    });
    if (depthSub) depthSub.textContent = String(initDepth);
  }

  const rateMount = rootEl.querySelector('#slicer-rate-mount') as HTMLElement | null;
  const rateSub = rootEl.querySelector('#slicer-rate-sublabel');
  const initRate = Math.round(WebBridge.getParam(ParamIdx.SlicerRate, 66));
  if (rateMount) {
    rateKnobRef.current = new Knob(rateMount, {
      size: 38,
      value: initRate / 200.0,
      label: 'RATE',
      ...gestureFor(ParamIdx.SlicerRate),
      onChange: (normVal: number) => {
        const val = Math.round(normVal * 200.0);
        WebBridge.setParam(ParamIdx.SlicerRate, val);
        if (rateSub) rateSub.textContent = `${(val / 10).toFixed(1)} Hz`;
      },
    });
    if (rateSub) rateSub.textContent = `${(initRate / 10).toFixed(1)} Hz`;
  }

  const initMode = Math.round(WebBridge.getParam(ParamIdx.SlicerSwitchType, 0));
  updateSlicerModeUi(rootEl, initMode);
}

export function updateSlicerModeUi(rootEl: HTMLElement, mode: number): number {
  const curSlicerMode = Math.max(0, Math.min(2, mode));
  const dot = rootEl.querySelector('#slicer-dot');
  const led1d = rootEl.querySelector('#slicer-led-1d');
  const led3d = rootEl.querySelector('#slicer-led-3d');
  const modeBtn = rootEl.querySelector('#btn-slicer-mode');
  const depthTitle = rootEl.querySelector('#slicer-depth-title');

  if (dot) dot.classList.toggle('active', curSlicerMode > 0);
  if (led1d) led1d.classList.toggle('active-1d', curSlicerMode === 1);
  if (led3d) led3d.classList.toggle('active-3d', curSlicerMode === 2);
  if (depthTitle) depthTitle.textContent = curSlicerMode === 2 ? 'SPREAD' : 'DEPTH';

  if (modeBtn) {
    modeBtn.textContent = curSlicerMode === 0 ? 'OFF' : (curSlicerMode === 1 ? '1D' : '3D');
    modeBtn.classList.toggle('btn-primary', curSlicerMode > 0);
    modeBtn.classList.toggle('active', curSlicerMode > 0);
    modeBtn.classList.toggle('btn-outline', curSlicerMode === 0);
  }
  return curSlicerMode;
}

export function updateParamFromSlicer(
  idx: number,
  val: number,
  rootEl: HTMLElement,
  depthKnob: Knob | null,
  rateKnob: Knob | null
): void {
  if (idx === ParamIdx.SlicerSwitchType) {
    updateSlicerModeUi(rootEl, Math.round(val));
    return;
  }
  if (idx === ParamIdx.SlicerDepth) {
    depthKnob?.setValue(val / 127.0, false);
    const sub = rootEl.querySelector('#slicer-depth-sublabel');
    if (sub) sub.textContent = String(Math.round(val));
    return;
  }
  if (idx === ParamIdx.SlicerRate) {
    rateKnob?.setValue(val / 200.0, false);
    const sub = rootEl.querySelector('#slicer-rate-sublabel');
    if (sub) sub.textContent = `${(val / 10).toFixed(1)} Hz`;
    return;
  }
}
