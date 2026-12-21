// ABDAxionikVS — src/ui/parts/calibrationDrawer/calibrationDrawer-render.ts
// Métodos de renderizado para CalibrationDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ICONS } from '../../../ui/icons.js';
import { escapeHtml } from './calibrationDrawer-utils.js';
import { calibrationStore } from '../calibrationContracts/calibrationContracts-store.js';
import { CALIBRATION_REGISTRY } from '../calibrationContracts/calibrationContracts-registry.js';
import { CALIBRATION_CATEGORIES } from '../calibrationContracts/calibrationContracts-types.js';
import type { CalibrationParamDescriptor, CalibrationCategory } from '../calibrationContracts/calibrationContracts-types.js';
import { renderParamCardHtml } from './calibrationDrawer-card.js';
export { renderParamCardHtml };

export const render = (panel: any): void => {
  if (!panel.bodyEl && panel.mainPanel) {
    panel.bodyEl = panel.mainPanel.querySelector('#ax-calib-drawer-body');
  }
  if (!panel.bodyEl) {
    panel.bodyEl = document.createElement('div');
    if (panel.mainPanel) panel.mainPanel.appendChild(panel.bodyEl);
  }

  const i18n = panel.t();
  const totalCount = CALIBRATION_REGISTRY.length;
  const modCount = calibrationStore.getModifiedCount();

  const headerTitle = panel.mainPanel?.querySelector('#ax-calib-header-title');
  if (headerTitle) {
    headerTitle.textContent = i18n.drawerTitle;
  }

  panel.bodyEl.innerHTML = `
    <div class="ax-calib-root">
      <div class="ax-calib-toolbar">
        <div class="ax-calib-search-wrap">
          <span class="ax-calib-search-icon">${ICONS.search}</span>
          <input
            type="text"
            id="ax-calib-search-input"
            class="ax-calib-search-input"
            placeholder="${escapeHtml(i18n.searchPlaceholder)}"
            value="${escapeHtml(panel.searchQuery)}"
            autocomplete="off"
          />
        </div>

        <button
          type="button"
          id="ax-calib-btn-mod-only"
          class="ax-calib-btn ax-calib-btn-toggle ${panel.showModifiedOnly ? 'is-active' : ''}"
          title="${escapeHtml(i18n.modifiedBtnTitle)}"
        >
          <span>${escapeHtml(i18n.modifiedBtn)}</span>
          <span id="ax-calib-mod-count-pill" class="ax-calib-pill-count">${modCount} / ${totalCount}</span>
        </button>

        <div class="ax-calib-actions">
          <button type="button" id="ax-calib-btn-import" class="ax-calib-btn" title="${escapeHtml(i18n.loadJsonTitle)}">
            ${ICONS.folder}
            <span>${escapeHtml(i18n.loadJsonBtn)}</span>
          </button>
          <input type="file" id="ax-calib-file-input" accept=".json,application/json" style="display:none" />
          <button type="button" id="ax-calib-btn-export" class="ax-calib-btn" title="${escapeHtml(i18n.exportJsonTitle)}">
            ${ICONS.database}
            <span>${escapeHtml(i18n.exportJsonBtn)}</span>
          </button>
          <button type="button" id="ax-calib-btn-reset-all" class="ax-calib-btn ax-calib-btn-danger" title="${escapeHtml(i18n.resetAllTitle)}">
            ${ICONS.refresh}
            <span>${escapeHtml(i18n.resetAllBtn)}</span>
          </button>
        </div>
      </div>

      <div id="ax-calib-status-banner" class="ax-calib-status-banner ${panel.statusMessage ? `is-${panel.statusMessage.type}` : ''}" style="display: ${panel.statusMessage ? 'flex' : 'none'}">
        ${panel.statusMessage ? escapeHtml(panel.statusMessage.text) : ''}
      </div>

      <div class="ax-calib-cat-tabs" id="ax-calib-cat-tabs">
        ${renderCategoryTabsHtml(panel.selectedCategory, panel.onNavbarFilterChange)}
      </div>

      <div class="ax-calib-content" id="ax-calib-content">
        ${renderGroupsHtml(panel)}
      </div>
    </div>
  `;

  panel.bindToolbarEvents();
  panel.bindContentEvents();
  panel.updateSummaryBadges();

  const chip = panel.mainPanel?.querySelector('#nav-calib-filter-chip-inner') as HTMLElement | null;
  if (chip) {
    panel.updateNavbarChip();
  }
};

export const renderCategoryTabsHtml = (selectedCategory: CalibrationCategory | 'ALL', onNavbarFilterChange: ((cat: CalibrationCategory | 'ALL') => void) | null): string => {
  const i18n = { allTab: 'ALL', calibTabTitle: 'Filter the calibration list by category', modShort: 'mod' };
  let html = `<button type="button" class="ax-calib-cat-tab ${selectedCategory === 'ALL' ? 'is-active' : ''}" data-cat="ALL"><span>${escapeHtml(i18n.allTab)} (${CALIBRATION_REGISTRY.length})</span></button>`;

  for (const cat of CALIBRATION_CATEGORIES) {
    const isActive = selectedCategory === cat;
    if (onNavbarFilterChange) {
      html += `
        <button type="button" class="ax-calib-cat-tab ${isActive ? 'is-active' : ''}" data-cat="${escapeHtml(cat)}">
          <span>${escapeHtml(cat)} (${CALIBRATION_REGISTRY.filter((p) => p.category === cat).length})</span>
        </button>
      `;
    } else {
      const catParams = CALIBRATION_REGISTRY.filter((p) => p.category === cat);
      const catMod = calibrationStore.getCategoryModifiedCount(cat);
      html += `
        <button type="button" class="ax-calib-cat-tab ${isActive}" data-cat="${escapeHtml(cat)}">
          <span>${escapeHtml(cat)} (${catParams.length})</span>
          ${catMod > 0 ? `<span class="ax-calib-cat-mod-dot" title="${catMod} ${escapeHtml(i18n.modShort)}">${catMod}</span>` : ''}
        </button>
      `;
    }
  }

  return html;
};

export const renderGroupsHtml = (panel: any): string => {
  const i18n = panel.t();
  let filtered = CALIBRATION_REGISTRY;
  if (panel.selectedCategory !== 'ALL') {
    filtered = filtered.filter((d) => d.category === panel.selectedCategory);
  }
  if (panel.searchQuery) {
    const q = panel.searchQuery.toLowerCase();
    filtered = filtered.filter(
      (d) =>
        d.id.toLowerCase().includes(q) ||
        d.label.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
    );
  }
  if (panel.showModifiedOnly) {
    filtered = filtered.filter((d) => calibrationStore.isModified(d.id));
  }
  if (filtered.length === 0) {
    return `
      <div class="ax-calib-empty">
        <div class="ax-calib-empty-title">${escapeHtml(i18n.emptyTitle)}</div>
        <div class="ax-calib-empty-sub">${escapeHtml(i18n.emptySub)}</div>
      </div>
    `;
  }

  const categoriesToRender =
    panel.selectedCategory === 'ALL'
      ? CALIBRATION_CATEGORIES
      : [panel.selectedCategory];

  let html = '';
  for (const cat of categoriesToRender) {
    const items = filtered.filter((d) => d.category === cat);
    if (items.length === 0) continue;

    const catMod = calibrationStore.getCategoryModifiedCount(cat);
    html += `
      <section class="ax-calib-group" data-group-cat="${escapeHtml(cat)}">
        <header class="ax-calib-group-header">
          <div class="ax-calib-group-title-wrap">
            <span class="ax-calib-group-icon">${ICONS.cpu}</span>
            <h3 class="ax-calib-group-title">${escapeHtml(cat)}</h3>
            <span class="ax-calib-group-count">${items.length} params</span>
            ${catMod > 0 ? `<span class="ax-calib-group-mod-badge">${catMod} ${escapeHtml(i18n.modShort)}</span>` : ''}
          </div>
          <button
            type="button"
            class="ax-calib-btn ax-calib-btn-sm ax-calib-btn-reset-cat"
            data-reset-cat="${escapeHtml(cat)}"
            title="${escapeHtml(i18n.resetGroupTitle(cat))}"
          >
            ${ICONS.refresh}
            <span>${escapeHtml(i18n.resetGroupBtn)}</span>
          </button>
        </header>

        <div class="ax-calib-grid">
          ${items.map((desc) => renderParamCardHtml(desc, i18n, ICONS)).join('')}
        </div>
      </section>
    `;
  }

  return html;
};

