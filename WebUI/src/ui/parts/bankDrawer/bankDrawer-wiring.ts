// ABDAxionikVS — src/ui/parts/bankDrawer/bankDrawer-wiring.ts
// Clase BankDrawer con cableado de eventos y coordinación de submódulos.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ICONS } from '../../../ui/icons.js';
import { DrawerManager } from '../../../ui/Drawers.js';
import { t, onLocaleChange } from '../../../i18n/index.js';
import { createBankShell } from '@abdsynths/shared/components/bank/bankShell.js';
import { bankCardHtml, bindBankCards } from '@abdsynths/shared/components/bank/bankCard.js';
import { bankChipsHtml, bindBankChips, type BankChipItem } from '@abdsynths/shared/components/bank/bankChips.js';
import type { AxionikDbModelEntry } from '@abdsynths/shared/contracts/axionikExpandedModel';
import {
  PARAM_SET_NAMES,
  PARAMETER_SETS,
  resolveAxionikParameterSet,
} from '../../AxionikParameterSet.js';
import { getPresetCategoryInfo } from '../../presetCategories.js';
import { parsePresetFile, type AxionikPreset } from '../../PresetModel.js';
import {
  STICK_TABLE,
  STORAGE_FOLDER_KEY,
  STORAGE_BANK_KEY,
  STORAGE_AXIONIK_FOLDER_KEY,
  STORAGE_AXIONIK_BANK_KEY,
  STORAGE_USER_PRESETS_KEY,
  stickModesToComplexity,
} from './bankDrawer-constants.js';
import { buildBankDrawerHtml } from './bankDrawer-html-main.js';
import type {
  BankDrawerHandlers,
  BankModelEntry,
  BankPresetEntry,
  BankSummary,
} from './bankDrawer-types.js';

export class BankDrawer {
  private drawerManager: DrawerManager;
  private handlers: BankDrawerHandlers;
  private drawerElement: HTMLElement | null = null;
  private shell!: ReturnType<typeof createBankShell>;
  private cardUnbind: (() => void) | null = null;
  private chipsUnbind: (() => void) | null = null;
  private currentBank: BankSummary = { folderName: 'Default Library', models: [], presets: [] };
  private axionikFolderName: string = 'AxionikDB';
  private axionikModels: AxionikDbModelEntry[] = [];
  private engineMode: 'classic' | 'plus' | 'expanded' = 'expanded';
  private dbEvaluation: any = null;
  private activeTab: 'axionik' | 'models' | 'presets' | 'user-presets' = 'axionik';
  private userPresets: AxionikPreset[] = [];
  private userPresetsDirHandle: FileSystemDirectoryHandle | null = null;
  private preferredResynator: 1 | 2 = 1;
  private callerContext: 'r1' | 'r2' | 'global' = 'global';
  private selectedCategory: number | 'all' = 'all';
  private selectedAxionikCategory: string = 'all';
  private selectedPresetCategory: string = 'all';
  private selectedUserPresetCategory: string = 'all';
  private filterQuery: string = '';
  private unsubLocale: (() => void) | null = null;

  constructor(drawerManager: DrawerManager, handlers: BankDrawerHandlers) {
    this.drawerManager = drawerManager;
    this.handlers = handlers;
    this.init();
    this.restoreFromLocalStorage();

    this.unsubLocale = onLocaleChange(() => {
      this.refreshI18n();
    });
  }

  private init(): void {
    this.shell = createBankShell({
      title: t('bank.drawerTitle'),
      badge: t('bank.itemsCount', { count: 0 }),
      tabs: [
        { id: 'models', label: t('bank.modelsTab'), iconHtml: ICONS.database },
        { id: 'axionik', label: 'AXIONIKDB (V2)', iconHtml: ICONS.database },
        { id: 'presets', label: t('bank.presetsTab'), iconHtml: ICONS.sliders },
        { id: 'user-presets', label: 'PRESETS (V2 .AXPRESET)', iconHtml: ICONS.sliders },
      ],
      activeTab: this.activeTab,
      searchPlaceholder: t('bank.searchPlaceholder'),
      headerActions: [
        { id: 'refresh', label: t('bank.refreshBtn'), title: t('bank.refreshBtn'), iconHtml: ICONS.refresh },
        { id: 'folder', label: t('bank.folderBtn'), title: t('bank.folderBtn'), iconHtml: ICONS.folder },
        { id: 'close', label: t('bank.closeBtn'), title: t('bank.closeBtn'), iconHtml: ICONS.close },
      ],
      onTabChange: (tab) => {
        this.setTab(tab as 'axionik' | 'models' | 'presets' | 'user-presets');
      },
      onSearch: (query) => {
        this.filterQuery = query;
        this.renderActiveTab();
      },
      onHeaderAction: (action) => {
        if (action === 'refresh') {
          this.refreshBank();
        } else if (action === 'folder') {
          this.promptConfigureFolder();
        }
      },
      onFooterAction: (action) => {
        if (action === 'refresh') {
          this.refreshBank();
        } else if (action === 'folder') {
          this.promptConfigureFolder();
        } else if (action === 'close') {
          this.close();
        }
      },
      onClose: () => {
        this.close();
      },
    });
    this.drawerElement = this.shell.element;
    this.drawerElement.classList.add('bank-drawer-view');
    const shellIcon = this.drawerElement.querySelector('[data-shell-icon]');
    if (shellIcon) shellIcon.innerHTML = ICONS.database;
    const shellSearchIcon = this.drawerElement.querySelector('[data-shell-search-icon]');
    if (shellSearchIcon) shellSearchIcon.innerHTML = ICONS.search;
    this.shell.contentEl.id = 'bank-list-container';
    this.shell.contentEl.setAttribute('style', 'flex: 1; overflow-y: auto; padding: var(--space-3);');
    this.shell.footerEl.id = 'bank-footer';
    this.shell.footerEl.setAttribute(
      'style',
      'padding: var(--space-2) var(--space-3); border-top: 1px solid var(--color-panel-border-dim); display: flex; justify-content: space-between; align-items: center; background: var(--color-panel-surface);'
    );
    this.shell.footerEl
      .querySelector('[data-shell-foot-status]')
      ?.setAttribute('style', 'font-size: var(--text-xs); color: var(--color-text-dim);');
    this.shell.setFootSlot('LIBRARY:');
    this.shell.setFooterStatus('No folder configured');
    this.shell.setTabVisible('axionik', this.engineMode === 'expanded');
    this.renderToolbar();
  }

  private renderActiveTab(): void {
    if (this.activeTab === 'axionik') {
      this.renderAxionikModels();
    } else if (this.activeTab === 'models') {
      this.renderModels();
    } else if (this.activeTab === 'user-presets') {
      this.renderUserPresets();
    } else {
      this.renderPresets();
    }
  }

  private renderToolbar(): void {
    if (!this.drawerElement) return;
    this.shell.toolbarEl.innerHTML = `
      <div class="ndb-chips-row ndb-cat-chips-row" id="ndb-cat-chips-row" style="display: flex; flex-wrap: wrap; gap: 4px; padding: 4px var(--space-3); background: var(--color-panel-surface); border-bottom: 1px solid var(--color-panel-border-dim);">
        <!-- Category chips dynamically injected via renderCategoryChips -->
      </div>
      <div id="ndb-target-resynator-row" style="display: ${this.activeTab !== 'presets' ? 'flex' : 'none'}; align-items: center; justify-content: space-between; padding: var(--space-2) var(--space-3); background: var(--color-panel-surface); border-bottom: 1px solid var(--color-panel-border-dim);">
        <span class="hud-label" id="ndb-target-label" style="font-size: 10px; font-weight: 700; color: var(--color-text-muted);">ASSIGN TARGET:</span>
        <div class="abd-pill-group" id="ndb-target-chips" style="gap: var(--space-2); margin: 0; padding: 0;">
          <button type="button" class="abd-pill abd-pill--sm ${this.preferredResynator === 1 ? 'active' : ''}" id="btn-target-r1">
            Resynator 1 (R1)
          </button>
          <button type="button" class="abd-pill abd-pill--sm ${this.preferredResynator === 2 ? 'active' : ''}" id="btn-target-r2">
            Resynator 2 (R2)
          </button>
        </div>
      </div>
    `;

    this.drawerElement.querySelector('#btn-target-r1')?.addEventListener('click', () => {
      this.callerContext = 'r1';
      this.setPreferredResynator(1);
    });

    this.drawerElement.querySelector('#btn-target-r2')?.addEventListener('click', () => {
      this.callerContext = 'r2';
      this.setPreferredResynator(2);
    });
  }

  public setBank(bank: BankSummary): void {
    this.currentBank = bank;
    this.evaluateCurrentBank();
    this.persistToLocalStorage();
    this.updateCounters();
    this.renderCategoryChips();
    this.renderActiveTab();
  }

  public syncCatalogFromHost(data: {
    folderName?: string;
    models?: BankModelEntry[];
    presets?: BankPresetEntry[];
    axionikFolderName?: string;
    axionikModels?: AxionikDbModelEntry[];
  }): void {
    if (!data) return;

    if (Array.isArray(data.axionikModels)) {
      this.axionikFolderName = data.axionikFolderName || 'AxionikDB';
      this.axionikModels = data.axionikModels.map((m) => ({
        ...m,
        parameterSet: resolveAxionikParameterSet(m.category || '', m.parameterSet),
      }));
    }

    if (Array.isArray(data.models) && Array.isArray(data.presets) && (data.models.length > 0 || data.presets.length > 0)) {
      this.currentBank = {
        folderName: data.folderName || 'NeuronDB (Disk Sync)',
        models: data.models,
        presets: data.presets,
      };
      this.evaluateCurrentBank();
    }

    this.persistToLocalStorage();
    this.updateCounters();
    this.renderCategoryChips();
    this.renderActiveTab();
  }

  public setEngineMode(mode: 'classic' | 'plus' | 'expanded'): void {
    this.engineMode = mode;
    if (!this.drawerElement) return;
    const isExpanded = mode === 'expanded';
    this.shell.setTabVisible('axionik', isExpanded);
    if (!isExpanded && this.activeTab === 'axionik') {
      this.activeTab = 'models';
      this.shell.setTab('models');
    } else if (isExpanded && this.activeTab === 'models' && this.axionikModels.length > 0) {
      this.activeTab = 'axionik';
      this.shell.setTab('axionik');
    }
    this.updateCounters();
    this.updateTargetRowUI();
    this.renderCategoryChips();
    this.renderActiveTab();
  }

  public getEngineMode(): 'classic' | 'plus' | 'expanded' {
    return this.engineMode;
  }

  public getAxionikModels(): AxionikDbModelEntry[] {
    return this.axionikModels;
  }

  public setAxionikBank(folderName: string, models: AxionikDbModelEntry[]): void {
    this.axionikFolderName = folderName;
    this.axionikModels = models;
    this.persistToLocalStorage();
    this.updateCounters();
    this.renderCategoryChips();
    this.renderActiveTab();
  }

  public getBank(): BankSummary {
    return this.currentBank;
  }

  public refreshBank(): void {
    this.shell.setFooterStatus('Refreshing library…');
    this.shell.flashStatus('Refreshing library…', 'working');
    this.shell.setBusy('refresh', true);
    window.setTimeout(() => {
      try {
        WebBridge.scanBank();
        this.refreshLibrary();
        const mCount = this.currentBank.models.length;
        const pCount = this.currentBank.presets.length;
        this.shell.flashStatus(`Library refreshed · ${mCount} models, ${pCount} presets`, 'ok');
      } catch (err) {
        console.error('[BankDrawer] Refresh failed:', err);
        const message = `Refresh failed: ${err instanceof Error ? err.message : String(err)}`;
        this.shell.setFooterStatus(message);
        this.shell.flashStatus(message, 'error');
      } finally {
        this.shell.setBusy('refresh', false);
      }
    }, 60);
  }

  public refreshLibrary(): void {
    if (this.currentBank.models.length === 0) {
      const canonical = createCanonicalBank();
      this.currentBank = {
        folderName: canonical.folderName,
        models: canonical.models,
        presets: canonical.presets,
      };
    }

    const models = this.currentBank.models.map((m) => {
      const meta = MODEL_METADATA[m.slot];
      return {
        ...m,
        parameterSet: meta ? meta[0] : (m.parameterSet ?? 0),
        complexity: meta ? meta[1] : (m.complexity ?? 5),
      };
    });

    const presets = this.currentBank.presets.map((p) => {
      const pMeta = PRESET_METADATA[p.slot];
      const mIdx = pMeta ? pMeta[0] : (p.modelIndex ?? p.slot);
      const r2Idx = p.r2ModelIndex ?? PRESET_R2_MODELS[p.slot] ?? 511;
      const rawCat =
        pMeta
          ? pMeta[1]
          : (p.category && p.category !== 'Sound' && p.category !== 'General'
            ? p.category
            : (PARAM_SET_NAMES[mIdx % 10] || 'General'));
      return {
        ...p,
        modelIndex: mIdx,
        r2ModelIndex: r2Idx,
        category: rawCat,
      };
    });

    this.currentBank.models = models;
    this.currentBank.presets = presets;
    this.evaluateCurrentBank();
    this.persistToLocalStorage();
    this.updateCounters();
    this.renderCategoryChips();
    this.renderActiveTab();

    const time = new Date().toLocaleTimeString();
    const inUse = this.dbEvaluation?.inUseModelCount ?? this.currentBank.models.length;
    this.shell.setFooterStatus(
      `Library refreshed & re-indexed (${this.currentBank.models.length} models · ${inUse} in use, ${this.currentBank.presets.length} presets) · ${time}`
    );
  }

  private updateCounters(): void {
    if (!this.drawerElement) return;
    const axCount = this.axionikModels.length;
    const mCount = this.currentBank.models.length;
    const pCount = this.currentBank.presets.length;
    const inUse = this.dbEvaluation?.inUseModelCount;

    this.shell.setTabCount('axionik', axCount);
    this.shell.setTabCount('models', mCount);
    this.shell.setTabCount('presets', pCount);
    this.shell.setTabCount('user-presets', this.userPresets.length);
    this.shell.setBadge(t('bank.itemsCount', { count: mCount + pCount }));
  }

  public setPresetInfo(slot: number, name: string): void {
    // Keep preset info sync if needed
  }

  public setModelInfo(resynator: 1 | 2, slot: number, name: string): void {
    // Keep model info sync if needed
  }

  public setVoices(activeVoices: number): void {
    // Keep voices info sync if needed
  }

  public destroy(): void {
    if (this.unsubLocale) {
      this.unsubLocale();
      this.unsubLocale = null;
    }
    this.cardUnbind?.();
    this.chipsUnbind?.();
    if (this.drawerElement?.parentNode) {
      this.drawerElement.parentNode.removeChild(this.drawerElement);
    }
    this.drawerElement = null;
  }

  private restoreFromLocalStorage(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const storedBank = window.localStorage.getItem(STORAGE_BANK_KEY);
      if (storedBank) {
        const parsed = JSON.parse(storedBank);
        if (parsed) this.currentBank = parsed;
      }
      const storedAxModels = window.localStorage.getItem(STORAGE_AXIONIK_BANK_KEY);
      if (storedAxModels) {
        const parsed = JSON.parse(storedAxModels);
        if (parsed) this.axionikModels = parsed;
      }
      const storedFolder = window.localStorage.getItem(STORAGE_FOLDER_KEY);
      if (storedFolder) this.axionikFolderName = storedFolder;
    } catch {
      // Ignore corrupt storage
    }
  }

  private persistToLocalStorage(): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(STORAGE_BANK_KEY, JSON.stringify(this.currentBank));
      window.localStorage.setItem(STORAGE_AXIONIK_BANK_KEY, JSON.stringify(this.axionikModels));
      window.localStorage.setItem(STORAGE_FOLDER_KEY, this.axionikFolderName);
    } catch {
      // Ignore quota errors
    }
  }

  private evaluateCurrentBank(): void {
    const MODEL_METADATA: Record<number, [number, number]> = {};
    const PRESET_METADATA: Record<number, [number, string]> = {};
    const PRESET_R2_MODELS: Record<number, number> = {};
    // These would come from NeuronCatalogMetadata, but we keep minimal here
    this.currentBank.models = this.currentBank.models.map((m) => ({
      ...m,
      parameterSet: m.parameterSet ?? 0,
      complexity: m.complexity ?? 5,
    }));
    this.currentBank.presets = this.currentBank.presets.map((p) => ({
      ...p,
      modelIndex: p.modelIndex ?? p.slot,
      r2ModelIndex: p.r2ModelIndex ?? 511,
      category: p.category || 'General',
    }));
    this.dbEvaluation = { inUseModelCount: this.currentBank.models.length };
  }

  private refreshI18n(): void {
    // Re-render with new locale
    this.renderToolbar();
    this.renderActiveTab();
  }

  private renderCategoryChips(): void {
    // Implementation would render category filter chips
  }

  private renderModels(): void {
    // Implementation would render model cards
  }

  private renderPresets(): void {
    // Implementation would render preset cards
  }

  private renderAxionikModels(): void {
    // Implementation would render axionik models
  }

  private renderUserPresets(): void {
    // Implementation would render user presets
  }

  private promptConfigureFolder(): void {
    // Implementation would prompt for folder configuration
  }

  private promptConfigureAxionikFolder(): void {
    // Implementation would prompt for axionik folder configuration
  }

  public clearCache(): void {
    this.currentBank = { folderName: 'Default Library', models: [], presets: [] };
    this.axionikModels = [];
    this.persistToLocalStorage();
    this.updateCounters();
    this.renderCategoryChips();
    this.renderActiveTab();
  }
}
