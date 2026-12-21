// ABDAxionikVS — src/ui/parts/bankDrawer/bankDrawer-html-main.ts
// Ensamblado del HTML del BankDrawer.

import { ICONS } from '../../../ui/icons.js';

export const buildBankDrawerHtml = (): string => `
  <div class="bank-drawer-view" style="display: flex; flex-direction: column; height: 100%; box-sizing: border-box;">
    <div class="bank-toolbar" style="display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-3); background: var(--color-panel-surface); border-bottom: 1px solid var(--color-panel-border-dim);">
      <div style="display: flex; align-items: center; gap: var(--space-2); min-width: 0;">
        <span class="bank-drawer-title">${ICONS.database} Bank Drawer</span>
      </div>
      <div style="display: flex; gap: var(--space-1); flex: 1; justify-content: flex-end;">
        <button type="button" class="btn btn-xs btn-secondary" id="bank-btn-refresh">${ICONS.refresh} Refresh</button>
        <button type="button" class="btn btn-xs btn-secondary" id="bank-btn-folder">${ICONS.folder} Folder</button>
        <button type="button" class="btn btn-xs btn-outline" id="bank-btn-close">${ICONS.close} Close</button>
      </div>
    </div>

    <div class="bank-content" style="flex: 1; overflow-y: auto; padding: var(--space-3);">
      <div class="ndb-chips-row ndb-cat-chips-row" id="ndb-cat-chips-row" style="display: flex; flex-wrap: wrap; gap: 4px; padding: 4px var(--space-3); background: var(--color-panel-surface); border-bottom: 1px solid var(--color-panel-border-dim);">
        <!-- Category chips dynamically injected -->
      </div>

      <div id="ndb-target-resynator-row" style="display: flex; align-items: center; justify-content: space-between; padding: var(--space-2) var(--space-3); background: var(--color-panel-surface); border-bottom: 1px solid var(--color-panel-border-dim);">
        <span class="hud-label" style="font-size: 10px; font-weight: 700; color: var(--color-text-muted);">ASSIGN TARGET:</span>
        <div class="abd-pill-group" id="ndb-target-chips" style="gap: var(--space-2); margin: 0; padding: 0;">
          <button type="button" class="abd-pill abd-pill--sm active" id="btn-target-r1">Resynator 1 (R1)</button>
          <button type="button" class="abd-pill abd-pill--sm" id="btn-target-r2">Resynator 2 (R2)</button>
        </div>
      </div>

      <div class="bank-list-container" id="bank-list-container" style="flex: 1; overflow-y: auto; padding: var(--space-3);"></div>

      <div id="bank-footer" style="padding: var(--space-2) var(--space-3); border-top: 1px solid var(--color-panel-border-dim); display: flex; justify-content: space-between; align-items: center; background: var(--color-panel-surface); font-size: var(--text-xs); color: var(--color-text-dim);">
        <span id="bank-footer-slot">LIBRARY:</span>
        <span id="bank-footer-status">No folder configured</span>
      </div>
    </div>
  </div>
`;
