// ABDAxionikVS — src/ui/parts/settingsDrawer/settings-drawer-html.ts
// Generación de HTML del SettingsDrawer.

import { ICONS } from '../../../ui/icons.js';
import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { pillSelectorHtml } from '@abdsynths/shared/components/pillSelector.js';
import { t } from '../../../i18n/index.js';
import { renderKnobCell, THEME_ITEMS, ZOOM_ITEMS, LANG_ITEMS, FOOTSWITCH_ITEMS } from './settings-drawer-state.js';

export function buildSettingsDrawerHtml(
  curVoices: number,
  curPan: number,
  curPanKt: number,
  curPbRange: number,
  curFootswitchDest: number,
  curOracleClip: boolean,
  curZoom: number,
  curTheme: string,
  curLocale: string,
): string {
  const themePillsHtml = pillSelectorHtml(THEME_ITEMS, curTheme, {
    id: 'settings-theme-chips',
    size: 'sm',
    attrName: 'data-theme',
  });
  const activeZoomId = Math.abs(curZoom - 1.5) < 0.05 ? '1.5' : Math.abs(curZoom - 1.25) < 0.05 ? '1.25' : '1';
  const zoomPillsHtml = pillSelectorHtml(ZOOM_ITEMS, activeZoomId, {
    id: 'settings-zoom-chips',
    size: 'sm',
    attrName: 'data-zoom',
  });
  const langPillsHtml = pillSelectorHtml(LANG_ITEMS, curLocale, {
    id: 'settings-lang-chips',
    size: 'sm',
    attrName: 'data-lang',
  });
  const footswitchPillsHtml = pillSelectorHtml(FOOTSWITCH_ITEMS, String(curFootswitchDest), {
    id: 'settings-footswitch-chips',
    size: 'sm',
    attrName: 'data-dest',
  });

  return `
    <div class="drawer-header ndb-modal-header">
      <div class="drawer-title ndb-header-title">
        <span class="drawer-icon">${ICONS.settings}</span>
        <span class="ndb-title-text">${t('settings.drawerTitle')}</span>
      </div>
      <div class="drawer-header-actions">
        <button type="button" class="btn btn-close-drawer ndb-close-btn" id="btn-close-settings-drawer" title="${t('common.close')} (Esc)">${ICONS.close}</button>
      </div>
    </div>

    <div class="drawer-scroll-body" style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: var(--space-4); padding-right: 4px;">
      <div class="synth-panel-card" style="padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3);">
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${t('settings.polyphonyCard')} ([3, 4, 5, 411, 412])</div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-3); justify-items: center; padding: var(--space-2) 0;">
          ${renderKnobCell('settings-voices-m', 'settings-voices-val', curVoices, `${t('settings.numVoicesLabel')} [5]`)}
          ${renderKnobCell('settings-pan-m', 'settings-pan-val', curPan, `${t('settings.soundPanLabel')} [3]`)}
          ${renderKnobCell('settings-pankt-m', 'settings-pankt-val', curPanKt, `${t('settings.panKeyTrackLabel')} [4]`)}
          ${renderKnobCell('settings-pb-m', 'settings-pb-val', `${curPbRange} st`, `${t('settings.pitchBendRangeLabel')} [412]`)}
        </div>
        <div style="display: flex; flex-direction: column; gap: var(--space-2); padding-top: var(--space-2); border-top: 1px solid var(--color-panel-border-dim);">
          <span class="hud-label">${t('settings.footswitchLabel')} [411]:</span>
          ${footswitchPillsHtml}
        </div>
      </div>

      <div class="synth-panel-card" style="padding: var(--space-3); display: flex; justify-content: space-between; align-items: center; gap: var(--space-3);">
        <div>
          <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${t('settings.oracleCard')}</div>
          <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin: 4px 0 0 0;">
            ${t('settings.oracleDesc')}
          </p>
        </div>
        <button type="button" class="btn btn-xs ${curOracleClip ? 'btn-primary active' : 'btn-outline'}" id="btn-settings-oracle-clip">
          ${curOracleClip ? t('settings.oracleModeLegacy') : t('settings.oracleModeModern')}
        </button>
      </div>

      <div class="synth-panel-card" style="padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3);">
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${t('navbar.language').toUpperCase()} (i18n)</div>
        <div style="display: flex; flex-direction: column; gap: var(--space-2);">
          ${langPillsHtml}
        </div>
      </div>

      <div class="synth-panel-card" style="padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3);">
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${t('settings.uiThemeCard')}</div>
        <div style="display: flex; flex-direction: column; gap: var(--space-2);">
          <span class="hud-label">${t('settings.themeLabel').toUpperCase()}:</span>
          ${themePillsHtml}
        </div>
        <div style="display: flex; flex-direction: column; gap: var(--space-2); margin-top: var(--space-2);">
          <span class="hud-label">${t('settings.zoomLabel').toUpperCase()}:</span>
          ${zoomPillsHtml}
        </div>
      </div>

      <div class="synth-panel-card" style="padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3);">
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${t('settings.libraryCard')} (NEURONDB V1 & AXIONIKDB V2)</div>
        <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin: 0;">
          ${t('settings.libraryDesc')}
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: var(--space-2);">
          <button type="button" class="btn btn-xs btn-outline" id="btn-settings-config-folder">
            ${ICONS.folder} NeuronDB (Classic / Plus)
          </button>
          <button type="button" class="btn btn-xs btn-outline" id="btn-settings-config-axionik-folder">
            ${ICONS.folder} AxionikDB (Expanded v2)
          </button>
        </div>
      </div>
    </div>
  `;
}
