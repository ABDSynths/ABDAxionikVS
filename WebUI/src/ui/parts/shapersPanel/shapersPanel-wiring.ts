// ABDAxionikVS — src/ui/parts/shapersPanel/shapersPanel-wiring.ts
// Clase ShapersPanel con cableado de eventos y coordinación.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { buildShapersPanelHtml } from './shapersPanel-html.js';
import { initShaper1Wheels, initShaper2Wheels, initShaper3Wheels } from './shapersPanel-wheels.js';
import {
  updateS1LabelsAndSync,
  updateS2LabelsAndSync,
  updateS3LabelsAndSync,
  syncAll,
  getActiveEnvModeParamForS1,
  getActiveEnvModeParamForS2,
} from './shapersPanel-state.js';
import { updateParam } from './shapersPanel-updateParam.js';
import type { ShapersPanelOptions, WheelSlot } from './shapersPanel-types.js';

export class ShapersPanel {
  private container: HTMLElement;
  private options: ShapersPanelOptions;
  private rootEl: HTMLElement | null = null;

  private s1Mode: 'amp' | 'res' | 'free' = 'amp';
  private s2Mode: 'amp' | 'res' | 'free' = 'amp';
  private s3Mode: 'filter' | 'efx' = 'filter';

  private s1Slots: WheelSlot[] = [];
  private s2Slots: WheelSlot[] = [];
  private s3Slots: WheelSlot[] = [];

  constructor(container: HTMLElement, options: ShapersPanelOptions = {}) {
    this.container = container;
    this.options = options;
    this.render();
  }

  private render(): void {
    this.rootEl = document.createElement('div');
    this.rootEl.className = 'shapers-container';
    this.rootEl.innerHTML = buildShapersPanelHtml(this.s1Mode, this.s2Mode, this.s3Mode);

    this.container.appendChild(this.rootEl);

    initShaper1Wheels({ rootEl: this.rootEl, s1Slots: this.s1Slots, s1Mode: this.s1Mode });
    initShaper2Wheels({ rootEl: this.rootEl, s2Slots: this.s2Slots, s2Mode: this.s2Mode });
    initShaper3Wheels({ rootEl: this.rootEl, s3Slots: this.s3Slots, s3Mode: this.s3Mode });

    this.bindPillSelectors();

    this.rootEl.querySelector('#btn-edit-shaper1')?.addEventListener('click', () => {
      if (this.options.onEditShaper) {
        this.options.onEditShaper(1, this.s1Mode);
      } else if (this.s1Mode === 'free' && this.options.onEditFreeEnv) {
        this.options.onEditFreeEnv();
      } else {
        this.options.onEditR1?.();
      }
    });
    this.rootEl.querySelector('#btn-edit-shaper2')?.addEventListener('click', () => {
      if (this.options.onEditShaper) {
        this.options.onEditShaper(2, this.s2Mode);
      } else if (this.s2Mode === 'free' && this.options.onEditFreeEnv) {
        this.options.onEditFreeEnv();
      } else {
        this.options.onEditR2?.();
      }
    });
    this.rootEl.querySelector('#btn-edit-shaper3')?.addEventListener('click', () => {
      if (this.options.onEditShaper3) {
        this.options.onEditShaper3(this.s3Mode);
      } else {
        this.options.onEditSilver?.();
      }
    });

    this.rootEl.querySelector('#s1-target-badge')?.addEventListener('click', () => {
      if (this.options.onEditShaper) {
        this.options.onEditShaper(1, this.s1Mode);
      } else if (this.s1Mode === 'free' && this.options.onEditFreeEnv) {
        this.options.onEditFreeEnv();
      } else {
        this.options.onEditR1?.();
      }
    });
    this.rootEl.querySelector('#s2-target-badge')?.addEventListener('click', () => {
      if (this.options.onEditShaper) {
        this.options.onEditShaper(2, this.s2Mode);
      } else if (this.s2Mode === 'free' && this.options.onEditFreeEnv) {
        this.options.onEditFreeEnv();
      } else {
        this.options.onEditR2?.();
      }
    });
    this.rootEl.querySelector('#s3-target-badge')?.addEventListener('click', () => {
      if (this.options.onEditShaper3) {
        this.options.onEditShaper3(this.s3Mode);
      } else {
        this.options.onEditSilver?.();
      }
    });

    syncAll({
      s1Mode: this.s1Mode,
      s2Mode: this.s2Mode,
      s3Mode: this.s3Mode,
      updateS1LabelsAndSync: () => updateS1LabelsAndSync(this),
      updateS2LabelsAndSync: () => updateS2LabelsAndSync(this),
      updateS3LabelsAndSync: () => updateS3LabelsAndSync(this),
    });
  }

  private bindPillSelectors(): void {
    if (!this.rootEl) return;

    const s1ModeEl = this.rootEl.querySelector<HTMLElement>('#s1-mode-pills');
    if (s1ModeEl) {
      bindPillSelector(s1ModeEl, (id) => {
        this.s1Mode = id as 'amp' | 'res' | 'free';
        updateS1LabelsAndSync(this);
      });
    }

    const s2ModeEl = this.rootEl.querySelector<HTMLElement>('#s2-mode-pills');
    if (s2ModeEl) {
      bindPillSelector(s2ModeEl, (id) => {
        this.s2Mode = id as 'amp' | 'res' | 'free';
        updateS2LabelsAndSync(this);
      });
    }

    const s3ModeEl = this.rootEl.querySelector<HTMLElement>('#s3-mode-pills');
    if (s3ModeEl) {
      bindPillSelector(s3ModeEl, (id) => {
        this.s3Mode = id as 'filter' | 'efx';
        WebBridge.setParam(ParamIdx.Shaper3Status, this.s3Mode === 'filter' ? 1 : 0);
        updateS3LabelsAndSync(this);
      });
    }

    const s1EnvModeEl = this.rootEl.querySelector<HTMLElement>('#s1-env-mode-pills');
    if (s1EnvModeEl) {
      bindPillSelector(s1EnvModeEl, (id) => {
        const modeVal = Number(id);
        WebBridge.setParam(getActiveEnvModeParamForS1(this.s1Mode), modeVal);
        updateS1LabelsAndSync(this);
      });
    }

    const s2EnvModeEl = this.rootEl.querySelector<HTMLElement>('#s2-env-mode-pills');
    if (s2EnvModeEl) {
      bindPillSelector(s2EnvModeEl, (id) => {
        const modeVal = Number(id);
        WebBridge.setParam(getActiveEnvModeParamForS2(this.s2Mode), modeVal);
        updateS2LabelsAndSync(this);
      });
    }

    const s3EnvModeEl = this.rootEl.querySelector<HTMLElement>('#s3-env-mode-pills');
    if (s3EnvModeEl) {
      bindPillSelector(s3EnvModeEl, (id) => {
        WebBridge.setParam(ParamIdx.FilterEnvMode, Number(id));
        updateS3LabelsAndSync(this);
      });
    }
  }

  public selectEnvelopeTarget(shaper: 1 | 2 | 3, mode: 'amp' | 'res' | 'free' | 'filter'): void {
    if (shaper === 1 && (mode === 'amp' || mode === 'res' || mode === 'free')) {
      this.s1Mode = mode;
      updateS1LabelsAndSync(this);
    } else if (shaper === 2 && (mode === 'amp' || mode === 'res' || mode === 'free')) {
      this.s2Mode = mode;
      updateS2LabelsAndSync(this);
    } else if (shaper === 3) {
      this.s3Mode = 'filter';
      updateS3LabelsAndSync(this);
    }
  }

  public updateParam(idx: number, val: number): void {
    updateParam(this, idx, val);
  }

  public destroy(): void {
    [...this.s1Slots, ...this.s2Slots, ...this.s3Slots].forEach((s) => {
      s.wheel.destroy();
      s.ladder.destroy();
    });
    if (this.rootEl?.parentNode) {
      this.rootEl.parentNode.removeChild(this.rootEl);
    }
    this.rootEl = null;
  }
}
