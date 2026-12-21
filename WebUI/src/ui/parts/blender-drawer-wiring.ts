// ABDAxionikVS — ui/parts/blender-drawer-wiring.ts
// Conexión de eventos (pill selectors, knobs) del cajón de Blender y Slicer.

import { WebBridge } from '../../bridge/WebBridge.js';
import { ParamIdx } from '../../constants/paramIndices.js';
import { pillSelectorHtml, bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { Knob } from '@abdsynths/shared/components';
import { gestureFor } from '../paramGesture.js';
import {
  BLENDER_ALGORITHMS,
  SLICER_WAVEFORMS,
} from './blender-drawer-data.js';

export function wireDrawer(
  root: HTMLElement,
  options: { onClose: () => void },
  curBlenderType: number,
  curAmount: number,
  curLfoDepth: number,
  curAdsr1: number,
  curAdsr2: number,
  cur4l4t: number,
  curSlicerType: number,
  curSlicerDepth: number,
  curSlicerRate: number,
  curSlicerWave: number,
): void {
  // Events
  root.querySelector('#btn-close-blender-drawer')?.addEventListener('click', () => {
    options.onClose();
  });

  // Blender algorithm buttons
  const algoItems = BLENDER_ALGORITHMS.map((a) => ({
    id: String(a.id),
    label: `${a.id}: ${a.name}`,
    title: a.desc,
  }));
  const algoPillsHtml = pillSelectorHtml(algoItems, String(curBlenderType), {
    id: 'blender-algo-group',
    size: 'xs',
    attrName: 'data-algo',
  });

  const slicerTypeItems = [
    { id: '0', label: '0: Off' },
    { id: '1', label: '1: 2D Vertical' },
    { id: '2', label: '2: 3D Spatial' },
  ];
  const slicerTypeHtml = pillSelectorHtml(slicerTypeItems, String(curSlicerType), {
    id: 'slicer-type-group',
    size: 'xs',
    attrName: 'data-type',
  });

  const waveItems = SLICER_WAVEFORMS.map((w, idx) => ({
    id: String(idx),
    label: w,
  }));
  const wavePillsHtml = pillSelectorHtml(waveItems, String(curSlicerWave), {
    id: 'slicer-wave-group',
    size: 'xs',
    attrName: 'data-wave',
  });

  // Inject pill HTML into the DOM placeholders
  const algoContainer = root.querySelector('#blender-algo-group');
  if (algoContainer) algoContainer.innerHTML = algoPillsHtml;
  const slicerTypeContainer = root.querySelector('#slicer-type-group');
  if (slicerTypeContainer) slicerTypeContainer.innerHTML = slicerTypeHtml;
  const slicerWaveContainer = root.querySelector('#slicer-wave-group');
  if (slicerWaveContainer) slicerWaveContainer.innerHTML = wavePillsHtml;

  // Blender algorithm buttons
  const blenderAlgoContainer = root.querySelector('#blender-algo-group') as HTMLElement | null;
  if (blenderAlgoContainer) {
    bindPillSelector(blenderAlgoContainer, (algoStr, btn) => {
      const algo = parseInt(algoStr || '0', 10);
      WebBridge.setParam(ParamIdx.BlenderType, algo);
      blenderAlgoContainer.querySelectorAll('.abd-pill, .ndb-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const descEl = root.querySelector('#blender-algo-desc');
      if (descEl) descEl.textContent = BLENDER_ALGORITHMS[algo]?.desc || '';
    }, 'data-algo');
  }

  // Slicer mode buttons
  const stc = root.querySelector('#slicer-type-group') as HTMLElement | null;
  if (stc) {
    bindPillSelector(stc, (typeStr, btn) => {
      const type = parseInt(typeStr || '0', 10);
      WebBridge.setParam(ParamIdx.SlicerSwitchType, type);
      stc.querySelectorAll('.abd-pill, .ndb-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    }, 'data-type');
  }

  // Slicer wave buttons
  const swc = root.querySelector('#slicer-wave-group') as HTMLElement | null;
  if (swc) {
    bindPillSelector(swc, (waveStr, btn) => {
      const wave = parseInt(waveStr || '0', 10);
      WebBridge.setParam(ParamIdx.SlicerWaveForm, wave);
      swc.querySelectorAll('.abd-pill, .ndb-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    }, 'data-wave');
  }

  // Helper para inicialización de Knobs
  const initKnob = (
    mountId: string,
    label: string,
    initVal: number,
    min: number,
    max: number,
    paramId: number,
    valId: string,
    isBipolar = false,
    unit = ''
  ) => {
    const mount = root.querySelector(`#${mountId}`);
    if (!mount) return;
    (mount as HTMLElement).setAttribute('data-param-index', String(paramId));
    const range = max - min;
    const normInit = range > 0 ? (initVal - min) / range : 0;
    const valEl = root.querySelector(`#${valId}`);
    const titleEl = root.querySelector(`[data-knob-title-for="${mountId}"]`);
    if (titleEl && !titleEl.textContent) {
      titleEl.textContent = label;
    }

    new Knob(mount as HTMLElement, {
      size: 38,
      label,
      value: normInit,
      bipolar: isBipolar,
      ...gestureFor(paramId),
      onChange: (normVal: number) => {
        const actualVal = Math.round(min + normVal * range);
        WebBridge.setParam(paramId, actualVal);
        if (valEl) valEl.textContent = `${actualVal}${unit ? ' ' + unit : ''}`;
      },
    });
  };

  // Card 1 Knobs: Blender Fusion
  initKnob('b-amount-mount', 'AMOUNT [262]', curAmount, -64, 63, ParamIdx.BlenderAmount, 'b-amount-val', true);
  initKnob('b-lfo-depth-mount', 'LFO DEP [263]', curLfoDepth, -64, 63, ParamIdx.BlenderLfoDepth, 'b-lfo-depth-val', true);
  initKnob('b-adsr1-depth-mount', 'ADSR 1 [264]', curAdsr1, -64, 63, ParamIdx.BlenderFreeADSR1Depth, 'b-adsr1-depth-val', true);
  initKnob('b-adsr2-depth-mount', 'ADSR 2 [265]', curAdsr2, -64, 63, ParamIdx.BlenderFreeADSR2Depth, 'b-adsr2-depth-val', true);
  initKnob('b-4l4t-depth-mount', '4L4T [266]', cur4l4t, 0, 127, ParamIdx.BlenderFree4L4TDepth, 'b-4l4t-depth-val', false);

  // Card 2 Knobs: Slicer Engine
  initKnob('s-rate-mount', 'RATE [269]', curSlicerRate, 0, 200, ParamIdx.SlicerRate, 's-rate-val', false);
  initKnob('s-depth-mount', 'DEPTH [268]', curSlicerDepth, 0, 127, ParamIdx.SlicerDepth, 's-depth-val', false);
}
