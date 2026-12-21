// ABDAxionikVS — src/ui/parts/calibrationDrawer/calibrationDrawer-card.ts
// Renderizado de tarjeta individual de parámetro para CalibrationDrawer.

import { escapeHtml } from './calibrationDrawer-utils.js';
import { calibrationStore } from '../calibrationContracts/calibrationContracts-store.js';
import type { CalibrationParamDescriptor } from '../calibrationContracts/calibrationContracts-types.js';

export const renderParamCardHtml = (
  desc: CalibrationParamDescriptor,
  i18n: any,
  ICONS: any,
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
          <input
            type="range"
            class="ax-calib-slider"
            data-param-slider="${escapeHtml(desc.id)}"
            min="${desc.minValue}"
            max="${desc.maxValue}"
            step="${desc.stepSize}"
            value="${val}"
            aria-label="${escapeHtml(desc.label)}"
          />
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
