// ABDAxionikVS — src/ui/parts/calibrationDrawer/calibrationDrawer-render-cards.ts
// Renderizado de grupos y tarjetas para CalibrationDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ICONS } from '../../../ui/icons.js';
import { escapeHtml } from './calibrationDrawer-utils.js';
import type { CalibrationParamDescriptor } from '../calibrationContracts/calibrationContracts-types.js';
import { CALIBRATION_CATEGORIES } from '../calibrationContracts/calibrationContracts-types.js';
import { calibrationStore } from '../calibrationContracts/calibrationContracts-store.js';

export const renderGroupsHtml = (panel: any): string => {
  const i18n = panel.t();
  const filtered = panel.getFilteredParams();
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
          ${items.map((desc) => renderParamCardHtml(desc)).join('')}
        </div>
      </section>
    `;
  }

  return html;
};

export const renderParamCardHtml = (
  desc: CalibrationParamDescriptor,
  calibrationStore: any,
  i18n: any,
  ICONS: any
): string => {
  const val = calibrationStore.getValue(desc.id);
  const isMod = calibrationStore.isModified(desc.id);
  const fmtVal = calibrationStore.formatValue(desc.id, val);
  const descText = desc.description;

  const span = desc.maxValue - desc.minValue;
  const pct = span > 0 ? Math.max(0, Math.min(100, ((val - desc.minValue) / span) * 100)) : 0;
  const defPct = span > 0 ? Math.max(0, Math.min(100, ((desc.defaultValue - desc.minValue) / span) * 100)) : 0;

  return `
    <article class="ax-calib-card ${isMod ? 'is-modified' : ''}" data-param-card="${escapeHtml(desc.id)}">
      <div class="ax-calib-card-top">
        <div class="ax-calib-card-titles">
          <div class="ax-calib-card-label-row">
            <span class="ax-calib-param-label">${escapeHtml(desc.label)}</span>
            <code class="ax-calib-param-id">${escapeHtml(desc.id)}</code>
            <span class="ax-calib-param-ref" title="${escapeHtml(i18n.sourceRefTitle)}">${escapeHtml(desc.sourceRef)}</span>
            <span class="ax-calib-mod-tag" data-mod-tag="${escapeHtml(desc.id)}" style="display:${isMod ? 'inline-flex' : 'none'}">MOD</span>
          </div>
          <p class="ax-calib-param-desc">${escapeHtml(descText)}</p>
        </div>

        <div class="ax-calib-card-readout">
          <div class="ax-calib-num-wrap">
            <input
              type="number"
              class="ax-calib-num-input"
              data-param-num="${escapeHtml(desc.id)}"
              min="${desc.minValue}"
              max="${desc.maxValue}"
              step="${desc.stepSize}"
              value="${fmtVal}"
              aria-label="${escapeHtml(desc.label)}"
            />
            <span class="ax-calib-unit">${escapeHtml(desc.unit)}</span>
          </div>

          <button
            type="button"
            class="ax-calib-btn-reset-single ${isMod ? 'is-active' : ''}"
            data-reset-param="${escapeHtml(desc.id)}"
            title="${escapeHtml(i18n.resetSingleTitle(fmtVal, desc.unit))}"
          >
            ${ICONS.refresh}
          </button>
        </div>
      </div>

      <div class="ax-calib-slider-area">
        <div class="ax-calib-slider-track-wrap">
          <div class="ax-calib-default-tick" style="left: ${defPct.toFixed(2)}%" title="${escapeHtml(i18n.defaultTickTitle(fmtVal, desc.unit))}"></div>
          <div class="ax-calib-slider-track">
            <div class="ax-calib-slider-fill" style="width: ${pct.toFixed(2)}%"></div>
            <div class="ax-calib-slider-thumb" style="left: ${pct.toFixed(2)}%" role="slider" aria-valuemin="${desc.minValue}" aria-valuemax="${desc.maxValue}" aria-valuenow="${val}" tabindex="0"></div>
          </div>
        </div>
        <div class="ax-calib-slider-labels">
          <span class="ax-calib-slider-label">${desc.minValue}</span>
          <span class="ax-calib-slider-label">${desc.maxValue}</span>
        </div>
      </div>
    </article>
  `;
};
