// ABDAxionikVS — src/ui/parts/calibrationDrawer/calibrationDrawer-wiring.ts
// Clase CalibrationDrawer con cableado de eventos y coordinación.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ICONS } from '../../../ui/icons.js';
import { DrawerManager } from '../../../ui/Drawers.js';
import { onLocaleChange, getLocale } from '../../../i18n/index.js';
import { CALIBRATION_I18N, type CalibrationLocale } from '../calibrationContracts/calibrationContracts-i18n.js';
import { CALIBRATION_CATEGORIES, type CalibrationCategory } from '../calibrationContracts/calibrationContracts-types.js';
import { calibrationStore } from '../calibrationContracts/calibrationContracts-store.js';
import type { CalibrationDrawerOptions } from './calibrationDrawer-types.js';
import { initDrawer } from './calibrationDrawer-init.js';
import { render } from './calibrationDrawer-render.js';

export class CalibrationDrawer {
  private drawerManager: DrawerManager;
  private mainPanel: HTMLElement | null = null;
  private bodyEl: HTMLElement | null = null;
  private locale: CalibrationLocale = 'en';
  private selectedCategory: CalibrationCategory | 'ALL' = 'ALL';
  private searchQuery: string = '';
  private showModifiedOnly: boolean = false;
  private statusMessage: { text: string; type: 'info' | 'ok' | 'warn' } | null = null;
  private unsubStore: (() => void) | null = null;
  private unsubLocale: (() => void) | null = null;
  private onNavbarFilterChange: ((cat: CalibrationCategory | 'ALL') => void) | null = null;

  constructor(
    app: HTMLElement,
    drawerManager?: DrawerManager,
    locale?: CalibrationLocale
  ) {
    this.drawerManager = drawerManager ?? new DrawerManager(app);
    this.locale = locale ?? (getLocale() as CalibrationLocale);
    initDrawer(this);
    render(this);
    if (calibrationStore.getModifiedCount() > 0) {
      calibrationStore.syncAllToBridge();
    }

    this.unsubLocale = onLocaleChange((newLoc) => {
      this.setLocale(newLoc as CalibrationLocale);
    });
  }

  public setLocale(locale: CalibrationLocale): void {
    if (this.locale === locale) return;
    this.locale = locale;
    this.render();
  }

  private t() {
    return CALIBRATION_I18N[this.locale];
  }

  public isOpen(): boolean {
    return this.drawerManager.getCurrentDrawerId() === 'calibration';
  }

  public render(): void {
    render(this);
  }

  public open(): void {
    if (!this.mainPanel) return;
    render(this);
    this.drawerManager.openCustom('calibration', this.mainPanel);
  }

  public close(): void {
    if (this.isOpen()) {
      this.drawerManager.close();
    }
  }

  public toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  public destroy(): void {
    if (this.unsubLocale) {
      this.unsubLocale();
      this.unsubLocale = null;
    }
    if (this.unsubStore) {
      this.unsubStore();
      this.unsubStore = null;
    }
  }

  private setStatus(text: string, type: 'info' | 'ok' | 'warn' = 'info'): void {
    this.statusMessage = { text, type };
    const banner = this.bodyEl?.querySelector('#ax-calib-status-banner') as HTMLElement | null;
    if (banner) {
      banner.textContent = text;
      banner.className = `ax-calib-status-banner is-${type}`;
      banner.style.display = 'flex';
    }
  }

  public setCategoryFilter(cat: CalibrationCategory | 'ALL'): void {
    this.selectedCategory = cat;
    this.render();
  }
}
