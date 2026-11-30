/**
 * ABDAxionikVS — FilterPanel.ts
 * Dedicated 1-unit hardware panel for the master Filter (Cutoff & Resonance) on UnitKit.
 */

import { UnitBindingScope, createKitCard } from '@abdsynths/shared/components/unit-kit';
import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { mountAxionikKnob } from './axionikUnitKit.js';

export interface FilterPanelOptions {
  onEdit?: () => void;
}

export class FilterPanel {
  private container: HTMLElement;
  private options: FilterPanelOptions;
  private rootEl: HTMLElement | null = null;
  private scope = new UnitBindingScope();

  constructor(container: HTMLElement, options: FilterPanelOptions = {}) {
    this.container = container;
    this.options = options;
    this.render();
  }

  private render(): void {
    const initCut = Math.round(WebBridge.getParam(ParamIdx.FilterFreq, 100));
    const initReso = Math.round(WebBridge.getParam(ParamIdx.FilterReso, 25));

    const card = createKitCard(this.container, {
      id: 'filter-panel',
      title: 'FILTER',
      className: 'synth-panel-card filter-panel-card',
      bodyClassName: 'panel-body filter-panel-body',
      actions: [
        {
          id: 'edit-filter',
          label: 'Edit',
          title: 'Open Filter & Silver Rack',
          onClick: () => this.options.onEdit?.(),
        },
      ],
    });
    this.rootEl = card.cardEl;
    card.titleEl?.classList.add('stick-label');
    const editBtn = card.actionsEl?.querySelector('button[data-action="edit-filter"]');
    if (editBtn) editBtn.id = 'btn-edit-filter-panel';
    card.bodyEl.setAttribute('data-collapse-body', '');

    mountAxionikKnob(card.bodyEl, this.scope, ParamIdx.FilterFreq, {
      label: 'CUTOFF',
      min: 0,
      max: 127,
      intStep: true,
      defaultValue: initCut,
    });

    mountAxionikKnob(card.bodyEl, this.scope, ParamIdx.FilterReso, {
      label: 'RESO',
      min: 0,
      max: 127,
      intStep: true,
      defaultValue: initReso,
      format: (v) => (v / 127.0).toFixed(2),
    });
  }

  public updateParam(idx: number, val: number): void {
    if (idx === ParamIdx.FilterFreq || idx === ParamIdx.FilterReso) {
      this.scope.setParamVisual(String(idx), val);
    }
  }

  public updateAll(values: number[]): void {
    if (!Array.isArray(values) || values.length === 0) return;
    this.updateParam(ParamIdx.FilterFreq, values[ParamIdx.FilterFreq] ?? 100);
    this.updateParam(ParamIdx.FilterReso, values[ParamIdx.FilterReso] ?? 25);
  }

  public destroy(): void {
    this.scope.destroy();
    this.rootEl?.remove();
    this.rootEl = null;
  }
}
