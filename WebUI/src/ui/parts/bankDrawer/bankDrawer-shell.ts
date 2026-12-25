// ABDAxionikVS — src/ui/parts/bankDrawer/bankDrawer-shell.ts
// Creación de la carcasa (createBankShell) y renderizado de la barra de herramientas.

import { ICONS } from '../../../ui/icons.js';
import { t } from '../../../i18n/index.js';
import { createBankShell } from '@abdsynths/shared/components/bank/bankShell.js';

export type BankDrawerTab = 'axionik' | 'models' | 'presets' | 'user-presets';

export interface BankDrawerShellCallbacks {
  activeTab: BankDrawerTab;
  engineMode: 'classic' | 'plus' | 'expanded';
  onTabChange: (tab: BankDrawerTab) => void;
  onSearch: (query: string) => void;
  onRefresh: () => void;
  onConfigureFolder: () => void;
  onClose: () => void;
}

export function createBankDrawerShell(cb: BankDrawerShellCallbacks): ReturnType<typeof createBankShell> {
  const shell = createBankShell({
    title: t('bank.drawerTitle'),
    badge: t('bank.itemsCount', { count: 0 }),
    tabs: [
      { id: 'models', label: t('bank.modelsTab'), iconHtml: ICONS.database },
      { id: 'axionik', label: 'AXIONIKDB (V2)', iconHtml: ICONS.database },
      { id: 'presets', label: t('bank.presetsTab'), iconHtml: ICONS.sliders },
      { id: 'user-presets', label: 'PRESETS (V2 .AXPRESET)', iconHtml: ICONS.sliders },
    ],
    activeTab: cb.activeTab,
    searchPlaceholder: t('bank.searchPlaceholder'),
    headerActions: [
      { id: 'refresh', label: t('bank.refreshBtn'), title: t('bank.refreshBtn'), iconHtml: ICONS.refresh },
      { id: 'folder', label: t('bank.folderBtn'), title: t('bank.folderBtn'), iconHtml: ICONS.folder },
      { id: 'close', label: t('bank.closeBtn'), title: t('bank.closeBtn'), iconHtml: ICONS.close },
    ],
    onTabChange: (tab) => cb.onTabChange(tab as BankDrawerTab),
    onSearch: (query) => cb.onSearch(query),
    onHeaderAction: (action) => {
      if (action === 'refresh') cb.onRefresh();
      else if (action === 'folder') cb.onConfigureFolder();
    },
    onFooterAction: (action) => {
      if (action === 'refresh') cb.onRefresh();
      else if (action === 'folder') cb.onConfigureFolder();
      else if (action === 'close') cb.onClose();
    },
    onClose: () => cb.onClose(),
  });

  const el = shell.element;
  el.classList.add('bank-drawer-view');
  const shellIcon = el.querySelector('[data-shell-icon]');
  if (shellIcon) shellIcon.innerHTML = ICONS.database;
  const shellSearchIcon = el.querySelector('[data-shell-search-icon]');
  if (shellSearchIcon) shellSearchIcon.innerHTML = ICONS.search;

  shell.contentEl.id = 'bank-list-container';
  shell.contentEl.setAttribute('style', 'flex: 1; overflow-y: auto; padding: var(--space-3);');
  shell.footerEl.id = 'bank-footer';
  shell.footerEl.setAttribute(
    'style',
    'padding: var(--space-2) var(--space-3); border-top: 1px solid var(--color-panel-border-dim); display: flex; justify-content: space-between; align-items: center; background: var(--color-panel-surface);'
  );
  shell.footerEl
    .querySelector('[data-shell-foot-status]')
    ?.setAttribute('style', 'font-size: var(--text-xs); color: var(--color-text-dim);');
  shell.setFootSlot('LIBRARY:');
  shell.setFooterStatus('No folder configured');
  shell.setTabVisible('axionik', cb.engineMode === 'expanded');
  return shell;
}

export function renderBankDrawerToolbar(
  toolbarEl: HTMLElement,
  drawerElement: HTMLElement,
  activeTab: BankDrawerTab,
  preferredResynator: 1 | 2,
  onSelectResynator: (res: 1 | 2) => void
): void {
  toolbarEl.innerHTML = `
    <div class="ndb-chips-row ndb-cat-chips-row" id="ndb-cat-chips-row" style="display: flex; flex-wrap: wrap; gap: 4px; padding: 4px var(--space-3); background: var(--color-panel-surface); border-bottom: 1px solid var(--color-panel-border-dim);">
    </div>
    <div id="ndb-target-resynator-row" style="display: ${activeTab !== 'presets' ? 'flex' : 'none'}; align-items: center; justify-content: space-between; padding: var(--space-2) var(--space-3); background: var(--color-panel-surface); border-bottom: 1px solid var(--color-panel-border-dim);">
      <span class="hud-label" id="ndb-target-label" style="font-size: 10px; font-weight: 700; color: var(--color-text-muted);">ASSIGN TARGET:</span>
      <div class="abd-pill-group" id="ndb-target-chips" style="gap: var(--space-2); margin: 0; padding: 0;">
        <button type="button" class="abd-pill abd-pill--sm ${preferredResynator === 1 ? 'active' : ''}" id="btn-target-r1">
          Resynator 1 (R1)
        </button>
        <button type="button" class="abd-pill abd-pill--sm ${preferredResynator === 2 ? 'active' : ''}" id="btn-target-r2">
          Resynator 2 (R2)
        </button>
      </div>
    </div>
  `;

  drawerElement.querySelector('#btn-target-r1')?.addEventListener('click', () => onSelectResynator(1));
  drawerElement.querySelector('#btn-target-r2')?.addEventListener('click', () => onSelectResynator(2));
}
