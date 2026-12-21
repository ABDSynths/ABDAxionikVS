// ABDAxionikVS — src/ui/parts/calibrationDrawer/calibrationDrawer-events.ts
// Enlace de eventos para CalibrationDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { calibrationStore, CALIBRATION_REGISTRY } from '../../calibrationContracts.js';
import { escapeHtml } from './calibrationDrawer-utils.js';

export const bindToolbarEvents = (panel: any): void => {
  const searchInput = panel.mainPanel?.querySelector('#ax-calib-search-input') as HTMLInputElement | null;
  searchInput?.addEventListener('input', (e) => {
    const target = e.target as HTMLInputElement;
    panel.searchQuery = target.value;
    panel.render();
  });

  const modBtn = panel.mainPanel?.querySelector('#ax-calib-btn-mod-only') as HTMLButtonElement | null;
  modBtn?.addEventListener('click', () => {
    panel.showModifiedOnly = !panel.showModifiedOnly;
    modBtn.classList.toggle('is-active', panel.showModifiedOnly);
    panel.render();
  });

  const importBtn = panel.mainPanel?.querySelector('#ax-calib-btn-import') as HTMLButtonElement | null;
  importBtn?.addEventListener('click', () => {
    const fileInput = panel.mainPanel?.querySelector('#ax-calib-file-input') as HTMLInputElement | null;
    fileInput?.click();
  });

  const fileInput = panel.mainPanel?.querySelector('#ax-calib-file-input') as HTMLInputElement | null;
  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        const content = new TextDecoder().decode(reader.result);
        const result = calibrationStore.importFromJson(content);
        panel.addActivity(`Imported ${result.applied} params${result.errors.length ? `, ${result.errors.length} errors` : ''}`);
        panel.render();
      }
    };
    reader.readAsText(file);
  });

  const exportBtn = panel.mainPanel?.querySelector('#ax-calib-btn-export') as HTMLButtonElement | null;
  exportBtn?.addEventListener('click', () => {
    const json = calibrationStore.exportToJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `axionik-calibration-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  const resetAllBtn = panel.mainPanel?.querySelector('#ax-calib-btn-reset-all') as HTMLButtonElement | null;
  resetAllBtn?.addEventListener('click', () => {
    calibrationStore.resetAll();
    panel.render();
  });

  panel.bodyEl?.querySelectorAll('[data-cat]').forEach((tab: HTMLElement) => {
    tab.addEventListener('click', () => {
      const cat = tab.getAttribute('data-cat');
      if (cat) {
        panel.selectedCategory = cat;
        panel.render();
      }
    });
  });
};

export const bindContentEvents = (panel: any): void => {
  panel.bodyEl?.querySelectorAll('input[data-param-slider]').forEach((slider: HTMLInputElement) => {
    slider.addEventListener('input', () => {
      const id = slider.getAttribute('data-param-slider');
      const val = parseFloat(slider.value);
      if (id) {
        calibrationStore.setValue(id, val, true);
        updateSingleParamUI(panel, id);
        updateSummaryBadges(panel);
      }
    });
  });

  panel.bodyEl?.querySelectorAll('input.ax-calib-num-input').forEach((input: HTMLInputElement) => {
    input.addEventListener('change', (e) => {
      const id = input.getAttribute('data-param-num');
      const val = parseFloat(input.value);
      if (id) {
        calibrationStore.setValue(id, val, true);
        updateSingleParamUI(panel, id);
        updateSummaryBadges(panel);
      }
    });
  });

  panel.bodyEl?.querySelectorAll('button.ax-calib-btn-reset-single').forEach((btn: HTMLButtonElement) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-reset-param');
      if (id) {
        calibrationStore.resetParam(id);
        updateSingleParamUI(panel, id);
        panel.render();
      }
    });
  });

  panel.bodyEl?.querySelectorAll('button.ax-calib-btn-reset-cat').forEach((btn: HTMLButtonElement) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-reset-cat');
      if (cat) {
        calibrationStore.resetCategory(cat as any);
        panel.render();
      }
    });
  });
};

export const updateSummaryBadges = (panel: any): void => {
  const modCount = calibrationStore.getModifiedCount();
  const pill = panel.mainPanel?.querySelector('#ax-calib-mod-count-pill') as HTMLElement | null;
  if (pill) {
    pill.textContent = `${modCount} / ${CALIBRATION_REGISTRY.length}`;
    pill.style.display = modCount > 0 ? 'inline-block' : 'none';
  }
};

export const updateSingleParamUI = (panel: any, id: string): void => {
  const card = panel.bodyEl?.querySelector(`[data-param-card="${id}"]`) as HTMLElement | null;
  if (!card) return;

  const desc = calibrationStore.getDescriptor(id);
  if (!desc) return;

  const val = calibrationStore.getValue(id);
  const isMod = calibrationStore.isModified(id);
  card.classList.toggle('is-modified', isMod);

  card.classList.toggle('is-modified', isMod);

  const input = card.querySelector('input.ax-calib-num-input') as HTMLInputElement | null;
  if (input) {
    input.value = calibrationStore.formatValue(id, val);
  }
};

export const clearCache = (panel: any): void => {
  panel.values.clear();
  for (const desc of CALIBRATION_REGISTRY) {
    panel.values.set(desc.id, desc.defaultValue);
  }
  panel.render();
};
