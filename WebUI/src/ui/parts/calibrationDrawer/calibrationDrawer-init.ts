// ABDAxionikVS — src/ui/parts/calibrationDrawer/calibrationDrawer-init.ts
// Inicialización del drawer de calibración.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ICONS } from '../../../ui/icons.js';
import type { CalibrationDrawerOptions } from './calibrationDrawer-types.js';
import { render } from './calibrationDrawer-render.js';
import { calibrationStore } from '../calibrationContracts/calibrationContracts-store.js';
import { CALIBRATION_REGISTRY } from '../calibrationContracts/calibrationContracts-registry.js';
import { bindToolbarEvents, bindContentEvents, updateSummaryBadges } from './calibrationDrawer-events.js';

const escapeHtml = (text: string): string =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c));

export const initDrawer = (panel: any): void => {
  const i18n = panel.t();
  panel.mainPanel = document.createElement('div');
  panel.mainPanel.className = 'ax-calib-drawer-panel';
  panel.mainPanel.style.cssText =
    'display: flex; flex-direction: column; height: 100%; width: 100%; min-height: 0; overflow: hidden;';

  panel.mainPanel.innerHTML = `
    <div class="drawer-header" style="flex-shrink: 0;">
      <div class="panel-caption" style="display: flex; align-items: center; gap: var(--space-2);">
        <span class="panel-badge">${ICONS.sliders} CALIBRATION</span>
        <span id="ax-calib-header-title">${escapeHtml(i18n.drawerTitle)}</span>
        <span id="ax-calib-header-badge" class="ax-calib-header-badge">43 PARAMS</span>
      </div>
      <button type="button" class="btn btn-close-drawer ndb-close-btn" id="btn-calib-drawer-close" title="Close (Esc)">
        ${ICONS.close}
      </button>
    </div>
    <div class="drawer-body" id="ax-calib-drawer-body" style="flex: 1 1 0%; min-height: 0; overflow: hidden; display: flex; flex-direction: column; padding: var(--space-3);"></div>
  `;

  panel.mainPanel.querySelector('#btn-calib-drawer-close')?.addEventListener('click', () => {
    panel.close();
  });

  panel.injectStyles = injectStyles;
  panel.render = () => render(panel);
  panel.bindToolbarEvents = () => bindToolbarEvents(panel);
  panel.bindContentEvents = () => bindContentEvents(panel);
  panel.updateSummaryBadges = () => updateSummaryBadges(panel);
  panel.updateNavbarChip = () => {
    const chip = panel.mainPanel?.querySelector('#nav-calib-filter-chip-inner') as HTMLElement | null;
    if (chip) {
      const modCount = calibrationStore.getModifiedCount();
      chip.textContent = `${modCount} / ${CALIBRATION_REGISTRY.length}`;
      chip.style.display = modCount > 0 ? 'inline-block' : 'none';
    }
  };
  panel.bodyEl = panel.mainPanel.querySelector('#ax-calib-drawer-body') as HTMLElement | null;

  panel.injectStyles();
  // panel.render() is called by the constructor after initDrawer returns

  panel.unsubStore = calibrationStore.onChange((id) => {
    panel.updateSingleParamUI(id);
    panel.updateSummaryBadges();
    panel.updateNavbarChip();
  });
};

export const injectStyles = (panel: any): void => {
  const style = document.createElement('style');
  style.textContent = `
    .ax-calib-drawer-panel { font-family: var(--font-sans); font-size: var(--text-sm); }
    .ax-calib-toolbar { display: flex; gap: var(--space-2); padding: var(--space-2); background: var(--color-panel-surface); border-bottom: 1px solid var(--color-panel-border-dim); }
    .ax-calib-search-wrap { display: flex; align-items: center; gap: var(--space-2); flex: 1; }
    .ax-calib-search-input { flex: 1; padding: var(--space-1) var(--space-2); border: 1px solid var(--color-panel-border); border-radius: var(--radius-sm); background: var(--color-bg-base); }
    .ax-calib-btn { padding: var(--space-1) var(--space-2); border: 1px solid var(--color-panel-border); border-radius: var(--radius-sm); background: var(--color-bg-base); color: var(--color-text); cursor: pointer; font-size: var(--text-xs); }
    .ax-calib-btn.is-active { background: var(--color-primary); color: var(--color-primary-foreground); border-color: var(--color-primary); }
    .ax-calib-btn-danger { color: var(--color-destructive); }
    .ax-calib-pill-count { font-size: var(--text-xs); padding: 1px 4px; border-radius: 4px; background: var(--color-muted); color: var(--color-muted-foreground); margin-left: 4px; }
    .ax-calib-actions { display: flex; gap: var(--space-1); }
    .ax-calib-cat-tabs { display: flex; gap: var(--space-1); padding: var(--space-1) 0; overflow-x: auto; }
    .ax-calib-cat-tab { padding: var(--space-1) var(--space-2); border: 1px solid var(--color-panel-border); border-radius: var(--radius-sm); background: var(--color-bg-base); color: var(--color-text); cursor: pointer; font-size: var(--text-xs); white-space: nowrap; }
    .ax-calib-cat-tab.is-active { background: var(--color-primary); color: var(--color-primary-foreground); border-color: var(--color-primary); }
    .ax-calib-content { display: flex; flex-direction: column; gap: var(--space-3); overflow-y: auto; }
    .ax-calib-group { border: 1px solid var(--color-panel-border); border-radius: var(--radius-sm); margin-bottom: var(--space-2); overflow: hidden; }
    .ax-calib-group-header { display: flex; align-items: center; justify-content: space-between; padding: var(--space-1) var(--space-2); background: var(--color-panel-surface); border-bottom: 1px solid var(--color-panel-border); }
    .ax-calib-group-title { font-weight: 600; font-size: var(--text-xs); color: var(--color-text); }
    .ax-calib-group-count { font-size: var(--text-xs); color: var(--color-muted); }
    .ax-calib-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: var(--space-2); padding: var(--space-2); }
    .ax-calib-card { border: 1px solid var(--color-panel-border); border-radius: var(--radius-sm); padding: var(--space-2); background: var(--color-card); }
    .ax-calib-card.is-modified { border-color: var(--color-warning); }
    .ax-calib-card-titles { display: flex; flex-direction: column; gap: var(--space-0_5); margin-bottom: var(--space-1); }
    .ax-calib-param-label { font-weight: 600; font-size: var(--text-xs); color: var(--color-text); }
    .ax-calib-param-id { font-family: var(--font-mono); font-size: var(--text-xs); color: var(--color-muted); }
    .ax-calib-param-ref { font-size: var(--text-xs); color: var(--color-muted); opacity: 0.7; }
    .ax-calib-param-desc { font-size: var(--text-xs); color: var(--color-muted); margin-top: var(--space-0_5); }
    .ax-calib-card-readout { display: flex; align-items: center; gap: var(--space-2); margin-top: var(--space-1); }
    .ax-calib-num-wrap { flex: 1; }
    .ax-calib-num-input { width: 100%; padding: var(--space-0_5); border: 1px solid var(--color-panel-border); border-radius: var(--radius-sm); background: var(--color-bg-base); color: var(--color-text); font-size: var(--text-xs); font-family: var(--font-mono); text-align: right; }
    .ax-calib-unit { font-size: var(--text-xs); color: var(--color-muted); margin-left: var(--space-1); }
    .ax-calib-btn-reset-single { padding: var(--space-0_5); border: none; border-radius: var(--radius-sm); background: transparent; color: var(--color-muted); cursor: pointer; font-size: var(--text-xs); }
    .ax-calib-btn-reset-single.is-active { color: var(--color-primary); }
    .ax-calib-slider-area { margin-top: var(--space-1); }
    .ax-calib-slider-track-wrap { position: relative; height: 6px; background: var(--color-bg-base); border-radius: var(--radius-sm); border: 1px solid var(--color-panel-border); margin-top: var(--space-0_5); }
    .ax-calib-slider-track { position: relative; height: 100%; background: var(--color-primary); border-radius: var(--radius-sm); }
    .ax-calib-default-tick { position: absolute; height: 100%; width: 2px; background: var(--color-muted); }
    .ax-calib-slider-thumb { position: absolute; top: -4px; width: 14px; height: 14px; background: var(--color-primary); border: 2px solid var(--color-bg-base); border-radius: 50%; cursor: pointer; }
    .ax-calib-slider-labels { display: flex; justify-content: space-between; margin-top: var(--space-0_5); font-size: var(--text-xs); color: var(--color-muted); }
  `;
  document.head.appendChild(style);
};
