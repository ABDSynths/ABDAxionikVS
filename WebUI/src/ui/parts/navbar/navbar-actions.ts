// ABDAxionikVS — src/ui/parts/navbar/navbar-actions.ts
// Dispatch de acciones del Navbar.

import { t, setLocale } from '../../../i18n/index.js';
import type { NavbarCtx } from './navbar-state.js';

export function dispatchAction(ctx: NavbarCtx, action: string, value?: unknown): void {
  switch (action) {
    case 'configureFolder':
      ctx.callbacks.onConfigureFolder();
      break;
    case 'importModelFolder':
      ctx.callbacks.onImportModelFolder();
      break;
    case 'importModelZip':
      ctx.callbacks.onImportModelZip();
      break;
    case 'loadPreset':
      ctx.callbacks.onLoadPreset();
      break;
    case 'savePreset':
      ctx.callbacks.onSavePreset();
      break;
    case 'initPreset':
      ctx.callbacks.onInitPreset();
      break;
    case 'openUnifiedBankManager':
      ctx.callbacks.onOpenUnifiedBankManager?.();
      break;
    case 'toggleBank':
      ctx.callbacks.onToggleBank();
      break;
    case 'toggleNuke':
      ctx.callbacks.onToggleNuke?.();
      break;
    case 'toggleMatrix':
      ctx.callbacks.onToggleMatrix();
      break;
    case 'toggleMidiLearn':
      ctx.callbacks.onToggleMidiLearn?.();
      break;
    case 'toggleHardwareDumps':
      ctx.callbacks.onToggleHardwareDumps?.();
      break;
    case 'toggleCalibration':
      ctx.callbacks.onToggleCalibration?.();
      break;
    case 'toggleMfx':
      ctx.callbacks.onToggleMfx();
      break;
    case 'toggleSettings':
      ctx.callbacks.onToggleSettings?.();
      break;
    case 'zoom':
      if (typeof value === 'number') {
        ctx.currentZoom = value;
        updateActiveValues(ctx);
        ctx.callbacks.onZoom(value);
      }
      break;
    case 'selectTheme':
      if (typeof value === 'string') {
        ctx.currentTheme = value;
        updateActiveValues(ctx);
        ctx.callbacks.onSelectTheme(value);
      }
      break;
    case 'switchLocale':
      if (value === 'en' || value === 'es') {
        setLocale(value);
      }
      break;
    case 'manual':
      window.open('https://github.com/ABDSynths/ABDAxionikVS/wiki', '_blank');
      break;
    case 'checkForUpdates':
      break;
    default:
      console.log(`[AxionikNavbar] Action: ${action}`, value);
      break;
  }
}

export function updateActiveValues(ctx: NavbarCtx): void {
  ctx.navBarInstance?.setActiveValues({
    zoom: ctx.currentZoom,
    selectTheme: ctx.currentTheme,
    switchLocale: getLocale(ctx),
  });
}

import { getLocale } from '../../../i18n/index.js';
