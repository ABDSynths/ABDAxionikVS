// ABDAxionikVS — src/ui/parts/bankDrawer/bankDrawer-wiring.ts
// Clase BankDrawer con cableado de eventos y coordinación de submódulos.

import { DrawerManager } from '../../../ui/Drawers.js';
import { t, onLocaleChange } from '../../../i18n/index.js';
import type { createBankShell } from '@abdsynths/shared/components/bank/bankShell.js';
import type { AxionikDbModelEntry } from '@abdsynths/shared/contracts/axionikExpandedModel';
import type { AxionikPreset } from '../../PresetModel.js';
import type { BankDrawerHandlers, BankSummary } from './bankDrawer-types.js';
import { createBankDrawerShell, renderBankDrawerToolbar, type BankDrawerTab } from './bankDrawer-shell.js';
import { evaluateBankSummary, persistBankState, restoreBankState } from './bankDrawer-storage.js';
import {
  applyCatalogSync,
  buildRefreshedLibrary,
  runRefreshBankTask,
  type CatalogSyncPayload,
} from './bankDrawer-library.js';

export class BankDrawer {
  private drawerManager: DrawerManager;
  private handlers: BankDrawerHandlers;
  private drawerElement: HTMLElement | null = null;
  private shell!: ReturnType<typeof createBankShell>;
  private cardUnbind: (() => void) | null = null;
  private chipsUnbind: (() => void) | null = null;
  private currentBank: BankSummary = { folderName: 'Default Library', models: [], presets: [] };
  private axionikFolderName = 'AxionikDB';
  private axionikModels: AxionikDbModelEntry[] = [];
  private engineMode: 'classic' | 'plus' | 'expanded' = 'expanded';
  private dbEvaluation: { inUseModelCount: number } | null = null;
  private activeTab: BankDrawerTab = 'axionik';
  private userPresets: AxionikPreset[] = [];
  private preferredResynator: 1 | 2 = 1;
  private callerContext: 'r1' | 'r2' | 'global' = 'global';
  private filterQuery = '';
  private unsubLocale: (() => void) | null = null;

  constructor(drawerManager: DrawerManager, handlers: BankDrawerHandlers) {
    this.drawerManager = drawerManager;
    this.handlers = handlers;
    this.init();
    const restored = restoreBankState();
    if (restored.currentBank) this.currentBank = restored.currentBank;
    if (restored.axionikModels) this.axionikModels = restored.axionikModels;
    if (restored.axionikFolderName) this.axionikFolderName = restored.axionikFolderName;
    this.unsubLocale = onLocaleChange(() => this.refreshI18n());
  }

  private init(): void {
    this.shell = createBankDrawerShell({
      activeTab: this.activeTab,
      engineMode: this.engineMode,
      onTabChange: (tab) => (this as any).setTab(tab),
      onSearch: (query) => {
        this.filterQuery = query;
        this.renderActiveTab();
      },
      onRefresh: () => this.refreshBank(),
      onConfigureFolder: () => this.promptConfigureFolder(),
      onClose: () => (this as any).close(),
    });
    this.drawerElement = this.shell.element;
    this.renderToolbar();
  }

  private renderActiveTab(): void {
    if (this.activeTab === 'axionik') this.renderAxionikModels();
    else if (this.activeTab === 'models') this.renderModels();
    else if (this.activeTab === 'user-presets') this.renderUserPresets();
    else this.renderPresets();
  }

  private renderToolbar(): void {
    if (!this.drawerElement) return;
    renderBankDrawerToolbar(
      this.shell.toolbarEl,
      this.drawerElement,
      this.activeTab,
      this.preferredResynator,
      (res) => {
        this.callerContext = res === 1 ? 'r1' : 'r2';
        (this as any).setPreferredResynator(res);
      }
    );
  }

  public setBank(bank: BankSummary): void {
    this.currentBank = bank;
    this.evaluateCurrentBank();
    this.persist();
    this.syncUi();
  }

  public syncCatalogFromHost(data: CatalogSyncPayload): void {
    if (!data) return;
    const synced = applyCatalogSync(this.currentBank, this.axionikFolderName, this.axionikModels, data);
    this.currentBank = synced.currentBank;
    this.axionikFolderName = synced.axionikFolderName;
    this.axionikModels = synced.axionikModels;
    if (synced.bankChanged) this.evaluateCurrentBank();
    this.persist();
    this.syncUi();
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
    (this as any).updateTargetRowUI();
    this.renderCategoryChips();
    this.renderActiveTab();
  }

  public getEngineMode(): 'classic' | 'plus' | 'expanded' { return this.engineMode; }
  public getAxionikModels(): AxionikDbModelEntry[] { return this.axionikModels; }
  public getBank(): BankSummary { return this.currentBank; }

  public setAxionikBank(folderName: string, models: AxionikDbModelEntry[]): void {
    this.axionikFolderName = folderName;
    this.axionikModels = models;
    this.persist();
    this.syncUi();
  }

  public refreshBank(): void {
    runRefreshBankTask(this.shell, () => {
      this.refreshLibrary();
      return this.currentBank;
    });
  }

  public refreshLibrary(): void {
    this.currentBank = buildRefreshedLibrary(this.currentBank);
    this.evaluateCurrentBank();
    this.persist();
    this.syncUi();
    const inUse = this.dbEvaluation?.inUseModelCount ?? this.currentBank.models.length;
    this.shell.setFooterStatus(
      `Library refreshed & re-indexed (${this.currentBank.models.length} models · ${inUse} in use, ${this.currentBank.presets.length} presets) · ${new Date().toLocaleTimeString()}`
    );
  }

  private updateCounters(): void {
    if (!this.drawerElement) return;
    const mCount = this.currentBank.models.length;
    const pCount = this.currentBank.presets.length;
    this.shell.setTabCount('axionik', this.axionikModels.length);
    this.shell.setTabCount('models', mCount);
    this.shell.setTabCount('presets', pCount);
    this.shell.setTabCount('user-presets', this.userPresets.length);
    this.shell.setBadge(t('bank.itemsCount', { count: mCount + pCount }));
  }

  public setPresetInfo(_slot: number, _name: string): void {}
  public setModelInfo(_resynator: 1 | 2, _slot: number, _name: string): void {}
  public setVoices(_activeVoices: number): void {}

  public destroy(): void {
    this.unsubLocale?.();
    this.unsubLocale = null;
    this.cardUnbind?.();
    this.chipsUnbind?.();
    this.drawerElement?.parentNode?.removeChild(this.drawerElement);
    this.drawerElement = null;
  }

  public clearCache(): void {
    this.currentBank = { folderName: 'Default Library', models: [], presets: [] };
    this.axionikModels = [];
    this.persist();
    this.syncUi();
  }

  private persist(): void { persistBankState(this.currentBank, this.axionikModels, this.axionikFolderName); }
  private syncUi(): void { this.updateCounters(); this.renderCategoryChips(); this.renderActiveTab(); }
  private evaluateCurrentBank(): void {
    const res = evaluateBankSummary(this.currentBank);
    this.currentBank = res.bank;
    this.dbEvaluation = res.evaluation;
  }
  private refreshI18n(): void { this.renderToolbar(); this.renderActiveTab(); }
  private renderCategoryChips(): void {}
  private renderModels(): void {}
  private renderPresets(): void {}
  private renderAxionikModels(): void {}
  private renderUserPresets(): void {}
  private promptConfigureFolder(): void {}
}
