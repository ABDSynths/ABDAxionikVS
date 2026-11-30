/**
 * ABDAxionikVS — EnvelopeMasterPanel.ts
 * Dedicated 1-unit hardware panel for Envelope/Shaper Depth & Velocity on UnitKit.
 */

import { UnitBindingScope, createKitCard } from '@abdsynths/shared/components/unit-kit';
import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { mountAxionikKnob } from './axionikUnitKit.js';

export interface EnvelopeMasterPanelOptions {
  onEdit?: () => void;
}

export class EnvelopeMasterPanel {
  private container: HTMLElement;
  private options: EnvelopeMasterPanelOptions;
  private rootEl: HTMLElement | null = null;
  private scope = new UnitBindingScope();

  constructor(container: HTMLElement, options: EnvelopeMasterPanelOptions = {}) {
    this.container = container;
    this.options = options;
    this.render();
  }

  private render(): void {
    const initDepth = Math.round(WebBridge.getParam(ParamIdx.TLFreeEnvDepth, 127));
    const initVelo = Math.round(WebBridge.getParam(ParamIdx.Free4Level4TimeVelocityDepth, 0));

    const card = createKitCard(this.container, {
      id: 'env-master',
      title: 'ENV MST',
      className: 'synth-panel-card env-master-card',
      bodyClassName: 'panel-body env-master-body',
      actions: [
        {
          id: 'edit-env',
          label: 'Edit',
          title: 'Open Envelopes & Shapers Drawer',
          onClick: () => this.options.onEdit?.(),
        },
      ],
    });
    this.rootEl = card.cardEl;
    card.titleEl?.classList.add('stick-label');
    if (card.titleEl) card.titleEl.title = 'Envelope Master (4L/4T Shaper)';
    const editBtn = card.actionsEl?.querySelector('button[data-action="edit-env"]');
    if (editBtn) editBtn.id = 'btn-edit-env-panel';
    card.bodyEl.setAttribute('data-collapse-body', '');

    mountAxionikKnob(card.bodyEl, this.scope, ParamIdx.TLFreeEnvDepth, {
      label: 'DEPTH',
      min: 0,
      max: 127,
      intStep: true,
      defaultValue: initDepth,
    });

    mountAxionikKnob(card.bodyEl, this.scope, ParamIdx.Free4Level4TimeVelocityDepth, {
      label: 'VELO',
      min: -64,
      max: 63,
      intStep: true,
      bipolar: true,
      signed: true,
      defaultValue: initVelo,
    });
  }

  public updateParam(idx: number, val: number): void {
    if (idx === ParamIdx.TLFreeEnvDepth || idx === ParamIdx.Free4Level4TimeVelocityDepth) {
      this.scope.setParamVisual(String(idx), Math.round(val));
    }
  }

  public updateAll(values: number[] | Record<number, number>): void {
    for (const idx of [ParamIdx.TLFreeEnvDepth, ParamIdx.Free4Level4TimeVelocityDepth]) {
      const v = (values as Record<number, number>)[idx];
      if (v !== undefined) this.updateParam(idx, v);
    }
  }

  public destroy(): void {
    this.scope.destroy();
    this.rootEl?.remove();
    this.rootEl = null;
  }
}
