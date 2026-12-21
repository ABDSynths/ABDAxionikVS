// ABDAxionikVS — src/ui/parts/silverPanel/silverPanel-html.ts
// Generación de HTML del SilverPanel.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { FREQ_ALGO_NAMES, TIME_ALGO_NAMES, EXPANDED_FREQ_ALGO_NAMES, EXPANDED_TIME_ALGO_NAMES } from './silverPanel-constants.js';

export function getFreqAlgoList(engineMode: 'classic' | 'plus' | 'expanded'): readonly string[] {
  return engineMode === 'expanded' ? EXPANDED_FREQ_ALGO_NAMES : FREQ_ALGO_NAMES;
}

export function getTimeAlgoList(engineMode: 'classic' | 'plus' | 'expanded'): readonly string[] {
  return engineMode === 'expanded' ? EXPANDED_TIME_ALGO_NAMES : TIME_ALGO_NAMES;
}

export function buildSilverPanelHtml(
  engineMode: 'classic' | 'plus' | 'expanded',
  curSilverLevel: number,
  curSlicerMode: number,
  onEditSilver: () => void,
  onEditSlicer: () => void
): string {
  const freqList = getFreqAlgoList(engineMode);
  const timeList = getTimeAlgoList(engineMode);
  const curFreqParam = engineMode === 'expanded' ? ParamIdx.Exp_FreqFXAlg : ParamIdx.CurFreqFX;
  const curTimeParam = engineMode === 'expanded' ? ParamIdx.Exp_TimeFXAlg : ParamIdx.CurTimeFX;
  const curFreqIdx = Math.max(0, Math.min(freqList.length - 1, Math.round(WebBridge.getParam(curFreqParam, 2))));
  const curTimeIdx = Math.max(0, Math.min(timeList.length - 1, Math.round(WebBridge.getParam(curTimeParam, 4))));

  const freqPillsHtml = freqList.map((name, idx) => {
    const isCur = idx === curFreqIdx;
    return `<button type="button" class="btn btn-xs ${isCur ? 'btn-primary active' : 'btn-outline'}" data-freq-idx="${idx}" title="Select Frequency FX: ${name}">${name}</button>`;
  }).join('');

  const timePillsHtml = timeList.map((name, idx) => {
    const isCur = idx === curTimeIdx;
    return `<button type="button" class="btn btn-xs ${isCur ? 'btn-primary active' : 'btn-outline'}" data-time-idx="${idx}" title="Select Time FX: ${name}">${name}</button>`;
  }).join('');

  return `
    <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; padding-bottom: 4px; border-bottom: 1px solid var(--color-panel-border-dim, rgba(255,255,255,0.08)); gap: 6px;">
      <div style="display: flex; align-items: center; gap: var(--space-2); min-width: 0;">
        <span class="stick-label">SILVER</span>
        <button type="button" class="btn btn-xs btn-primary active" id="btn-toggle-silver" title="Silver Filter & FX On / Off [271]">ON</button>
      </div>
      <div class="panel-actions" style="display: flex; align-items: center; gap: 4px;">
        <button type="button" class="btn btn-xs btn-outline" id="btn-edit-silver" title="Silver & Multi-FX Rack (Ctrl+F)">Edit</button>
        <button type="button" class="btn btn-xs btn-outline btn-collapse-row" data-row="row-top" title="Colapsar / Descolapsar fila">▾</button>
      </div>
    </div>

    <div class="panel-body silver-body" data-collapse-body>
      <aside class="silver-fx-column silver-freq-col">
        <span class="silver-fx-col-title">FREQ FX</span>
        <div class="silver-pills-stack" id="silver-freq-pills">
          ${freqPillsHtml}
        </div>
      </aside>

      <div id="silver-stick-mount" data-param-x="${ParamIdx.FilterFreq}" data-param-y="${ParamIdx.FilterReso}"></div>

      <aside class="silver-fx-column silver-time-col">
        <span class="silver-fx-col-title">TIME FX</span>
        <div class="silver-pills-stack" id="silver-time-pills">
          ${timePillsHtml}
        </div>
      </aside>

      <aside class="silver-fx-column slicer-hardware-col" id="slicer-col">
        <div class="slicer-header-line" id="slicer-header-edit" title="Open Slicer & Blender Settings">
          <span class="slicer-status-dot" id="slicer-dot"></span>
          <span class="silver-fx-col-title" style="border: none; padding: 0;">SLICER</span>
        </div>
        <div class="slicer-mode-section">
          <div class="slicer-leds-stack">
            <div class="slicer-led" id="slicer-led-1d" title="1D Vertical Oscillation">
              <span class="slicer-led-pip"></span>
              <span class="slicer-led-label">1D</span>
            </div>
            <div class="slicer-led" id="slicer-led-3d" title="3D Spatial Modulation">
              <span class="slicer-led-pip"></span>
              <span class="slicer-led-label">3D</span>
            </div>
          </div>
          <button type="button" class="btn btn-xs btn-outline slicer-mode-btn" id="btn-slicer-mode" title="Toggle Slicer Mode: Off -> 1D -> 3D">MODE</button>
        </div>
        <div class="synth-knob-cell">
          <div id="slicer-depth-mount" data-param-index="${ParamIdx.SlicerDepth}"></div>
          <span class="synth-knob-num stat-num" id="slicer-depth-sublabel">0</span>
          <span class="synth-knob-title" id="slicer-depth-title">${curSlicerMode === 2 ? 'SPREAD' : 'DEPTH'}</span>
        </div>
        <div class="synth-knob-cell">
          <div id="slicer-rate-mount" data-param-index="${ParamIdx.SlicerRate}"></div>
          <span class="synth-knob-num stat-num" id="slicer-rate-sublabel">6.6 Hz</span>
          <span class="synth-knob-title">RATE</span>
        </div>
      </aside>
    </div>
  `;
}
