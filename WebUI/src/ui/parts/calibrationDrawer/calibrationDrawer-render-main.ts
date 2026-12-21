// ABDAxionikVS — src/ui/parts/calibrationDrawer/calibrationDrawer-render-main.ts
// Renderizado principal para CalibrationDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ICONS } from '../../../ui/icons.js';
import { escapeHtml } from './calibrationDrawer-utils.js';
import type { CalibrationParamDescriptor, CalibrationCategory } from '../calibrationContracts/calibrationContracts-types.js';
import { CALIBRATION_REGISTRY } from '../calibrationContracts/calibrationContracts-registry.js';
import { CALIBRATION_CATEGORIES } from '../calibrationContracts/calibrationContracts-types.js';

export const renderCategoryTabsHtml = (
  selectedCategory: CalibrationCategory | 'ALL',
  onNavbarFilterChange: ((cat: CalibrationCategory | 'ALL') => void) | null
): string => {
  const i18n = {
    allTab: 'ALL',
    calibTabTitle: 'Filter the calibration list by category',
    modShort: 'mod',
  };
  let html = `
    <button type="button" class="ax-calib-cat-tab ${selectedCategory === 'ALL' ? 'is-active' : ''}" data-cat="ALL">
      <span>${escapeHtml(i18n.allTab)} (${CALIBRATION_REGISTRY.length})</span>
    </button>
  `;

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
      html += `
        <button type="button" class="ax-calib-cat-tab ${isActive}" data-cat="${escapeHtml(cat)}">
          <span>${escapeHtml(cat)} (${catParams.length})</span>
        </button>
      `;
    }
  }

  return html;
};
