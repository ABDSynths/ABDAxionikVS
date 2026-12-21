// ABDAxionikVS — src/ui/parts/silverPanel/silverPanel-wiring.ts
// Clase SilverPanel con cableado de eventos y delegado a submódulos.

import { TrajectoryStick2D, type StickCoordinate, type StickLabels } from '../../../ui/TrajectoryStick2D.js';
import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { Knob } from '@abdsynths/shared/components';
import { gestureFor } from '../../../ui/paramGesture.js';
import { buildSilverPanelHtml, getFreqAlgoList, getTimeAlgoList } from './silverPanel-html.js';
import { getFreqStickLabels, getTimeStickLabels, resolveSilverStickParams, dispatchSilverStick, updateStickLabelsForCurrentLevel } from './silverPanel-stick.js';
import { initSlicer, updateSlicerModeUi, updateParamFromSlicer } from './silverPanel-slicer.js';
import { initSilverStick } from './silverPanel-init.js';
import { setEngineModeFn } from './silverPanel-engine.js';
import { updateSilverFn } from './silverPanel-update.js';
import type { SilverPanelOptions } from './silverPanel-types.js';

export class SilverPanel {
  private container: HTMLElement;
  private options: SilverPanelOptions;
  private rootEl: HTMLElement | null = null;
  private silverStick: TrajectoryStick2D | null = null;
  private silverStickGesture: { onDragStart: () => void; onDragEnd: () => void } | null = null;
  private currentSilverLevel: number = 0;
  private engineMode: 'classic' | 'plus' | 'expanded' = 'expanded';
  private depthKnob: Knob | null = null;
  private rateKnob: Knob | null = null;
  private curSlicerMode: number = 0;

  constructor(container: HTMLElement, options: SilverPanelOptions = {}) {
    this.container = container;
    this.options = options;
    this.rootEl = document.createElement('div');
    this.rootEl.className = 'synth-panel-card silver-hardware-panel';
    this.rootEl.innerHTML = buildSilverPanelHtml(
      this.engineMode,
      this.currentSilverLevel,
      this.curSlicerMode,
      options.onEditSilver ?? (() => {}),
      options.onEditSlicer ?? (() => {})
    );
    this.container.appendChild(this.rootEl);
    initSilverStick(this);
    initSlicer(this.rootEl, this.curSlicerMode, options.onEditSlicer ?? (() => {}), { current: null }, { current: null });
    this.wireEvents();
  }

  private wireEvents(): void {
    this.rootEl?.querySelector('#btn-edit-silver')?.addEventListener('click', () => {
      this.options.onEditSilver?.();
    });
    const silverBtn = this.rootEl?.querySelector('#btn-toggle-silver');
    silverBtn?.addEventListener('click', () => {
      const isCurrentlyOn = silverBtn.classList.contains('active');
      const nextState = !isCurrentlyOn;
      WebBridge.setParam(ParamIdx.SilverSwitch, nextState ? 1 : 0);
      this.updateSilverToggle(nextState);
    });
    this.rootEl?.querySelectorAll('#silver-freq-pills button[data-freq-idx]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const idx = parseInt(target.getAttribute('data-freq-idx') || '0', 10);
        this.selectFreqAlgo(idx);
      });
    });
    this.rootEl?.querySelectorAll('#silver-time-pills button[data-time-idx]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = e.currentTarget as HTMLElement;
        const idx = parseInt(target.getAttribute('data-time-idx') || '0', 10);
        this.selectTimeAlgo(idx);
      });
    });
  }

  public setEngineMode(mode: 'classic' | 'plus' | 'expanded'): void {
    this.engineMode = setEngineModeFn(
      mode, this.rootEl, this.silverStick, this.currentSilverLevel,
      () => this.updateFreqAlgoUi(0), () => this.updateTimeAlgoUi(0), () => this.updateSilver()
    );
  }

  public selectFreqAlgo(idx: number): void {
    const list = getFreqAlgoList(this.engineMode);
    const safeIdx = Math.max(0, Math.min(list.length - 1, idx));
    WebBridge.setParam(ParamIdx.SilverSwitch, 1);
    WebBridge.setParam(ParamIdx.FreqFXSwitch, 1);
    if (this.engineMode === 'expanded') {
      WebBridge.setParam(ParamIdx.Exp_FreqFXAlg, safeIdx);
      if (safeIdx < 5) WebBridge.setParam(ParamIdx.CurFreqFX, safeIdx);
    } else {
      WebBridge.setParam(ParamIdx.CurFreqFX, safeIdx);
    }
    this.updateSilverToggle(true);
    this.updateFreqAlgoUi(safeIdx);
    if (this.silverStick) {
      this.silverStick.setLayerLabels(1, getFreqStickLabels(this.engineMode));
      if (this.currentSilverLevel === 1) {
        this.silverStick.setLabels(getFreqStickLabels(this.engineMode));
      }
    }
    this.updateSilver();
  }

  public selectTimeAlgo(idx: number): void {
    const list = getTimeAlgoList(this.engineMode);
    const safeIdx = Math.max(0, Math.min(list.length - 1, idx));
    WebBridge.setParam(ParamIdx.SilverSwitch, 1);
    WebBridge.setParam(ParamIdx.TimeFXSwitch, 1);
    if (this.engineMode === 'expanded') {
      WebBridge.setParam(ParamIdx.Exp_TimeFXAlg, safeIdx);
      if (safeIdx < 5) WebBridge.setParam(ParamIdx.CurTimeFX, safeIdx);
    } else {
      WebBridge.setParam(ParamIdx.CurTimeFX, safeIdx);
    }
    this.updateSilverToggle(true);
    this.updateTimeAlgoUi(safeIdx);
    if (this.silverStick) {
      this.silverStick.setLayerLabels(2, getTimeStickLabels(this.engineMode));
      if (this.currentSilverLevel === 2) {
        this.silverStick.setLabels(getTimeStickLabels(this.engineMode));
      }
    }
    this.updateSilver();
  }

  public updateFreqAlgoUi(idx: number): void {
    this.rootEl?.querySelectorAll('#silver-freq-pills button').forEach((btn) => {
      const btnIdx = parseInt(btn.getAttribute('data-freq-idx') || '-1', 10);
      const isCur = btnIdx === idx;
      btn.classList.toggle('active', isCur);
      btn.classList.toggle('btn-primary', isCur);
      btn.classList.toggle('btn-outline', !isCur);
    });
  }

  public updateTimeAlgoUi(idx: number): void {
    this.rootEl?.querySelectorAll('#silver-time-pills button').forEach((btn) => {
      const btnIdx = parseInt(btn.getAttribute('data-time-idx') || '-1', 10);
      const isCur = btnIdx === idx;
      btn.classList.toggle('active', isCur);
      btn.classList.toggle('btn-primary', isCur);
      btn.classList.toggle('btn-outline', !isCur);
    });
  }

  public setSilverLevel(level: number): void {
    if (this.currentSilverLevel === level && this.silverStick?.activeLayer === level) return;
    this.currentSilverLevel = level;
    if (this.silverStick && this.silverStick.activeLayer !== level) {
      this.silverStick.selectLayer(level);
    }
    updateStickLabelsForCurrentLevel(this.currentSilverLevel, this.engineMode, this.silverStick);
    this.updateSilver();
  }

  public updateSilverToggle(isOn: boolean): void {
    const btn = this.rootEl?.querySelector('#btn-toggle-silver');
    if (btn) {
      btn.classList.toggle('active', isOn);
      btn.classList.toggle('btn-primary', isOn);
      btn.classList.toggle('btn-outline', !isOn);
      btn.textContent = isOn ? 'ON' : 'OFF';
    }
  }

  public updateSilver(_paramId?: number): void {
    updateSilverFn(this);
  }

  public updateSlicerModeUi(mode: number): void {
    this.curSlicerMode = updateSlicerModeUi(this.rootEl!, mode);
  }

  public updateParam(idx: number, val: number): void {
    updateParamFromSlicer(idx, val, this.rootEl!, this.depthKnob, this.rateKnob);
    if (idx === ParamIdx.SilverSwitch) {
      this.updateSilverToggle(val > 0.5);
      return;
    }
    if (idx === ParamIdx.CurFreqFX) {
      this.updateFreqAlgoUi(Math.round(val));
      return;
    }
    if (idx === ParamIdx.CurTimeFX) {
      this.updateTimeAlgoUi(Math.round(val));
      return;
    }
  }

  public destroy(): void {
    this.silverStick?.destroy();
    this.depthKnob?.destroy();
    this.rateKnob?.destroy();
    if (this.rootEl && this.rootEl.parentNode) {
      this.rootEl.parentNode.removeChild(this.rootEl);
    }
    this.rootEl = null;
  }
}
