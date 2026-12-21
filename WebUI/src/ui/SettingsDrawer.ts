// ─────────────────────────────────────────────────────────
// ABDAxionikVS — SettingsDrawer.ts (fachada)
// Panel deslizante para configuración global del sintetizador.
// Coordina los submódulos de src/ui/parts/settingsDrawer/*.
// ─────────────────────────────────────────────────────────

export type { SettingsDrawerOptions } from './parts/settingsDrawer/settings-drawer-state.js';
export {
  THEME_ITEMS,
  ZOOM_ITEMS,
  LANG_ITEMS,
  FOOTSWITCH_ITEMS,
  renderKnobCell,
} from './parts/settingsDrawer/settings-drawer-state.js';
export { buildSettingsDrawerHtml } from './parts/settingsDrawer/settings-drawer-html.js';
export { wireSettingsDrawer } from './parts/settingsDrawer/settings-drawer-wiring.js';

import { buildSettingsDrawerHtml } from './parts/settingsDrawer/settings-drawer-html.js';
import { wireSettingsDrawer } from './parts/settingsDrawer/settings-drawer-wiring.js';
import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { Knob } from '@abdsynths/shared/components';
import { gestureFor } from './paramGesture.js';
import { t, getLocale } from '../i18n/index.js';

export class SettingsDrawer {
  public static createContent(options: SettingsDrawerOptions): HTMLElement {
    const root = document.createElement('div');
    root.className = 'drawer-view-content';
    root.style.cssText = 'display: flex; flex-direction: column; gap: var(--space-4); height: 100%;';

    const curVoices = Math.max(1, Math.min(12, Math.round(WebBridge.getParam(ParamIdx.SoundNumVoices, 8))));
    const curPan = Math.round(WebBridge.getParam(ParamIdx.SoundPan, 0));
    const curPanKt = Math.round(WebBridge.getParam(ParamIdx.SoundPanKeyTrack, 0));
    const curPbRange = Math.round(WebBridge.getParam(ParamIdx.PitchBendRange, 2));
    const curFootswitchDest = Math.round(WebBridge.getParam(ParamIdx.FootSwitchDest, 0));
    const curOracleClip = WebBridge.getUIState<boolean>('oracleClipMode', false);
    const curZoom = options.currentZoom ?? 1.0;
    const curTheme = options.currentTheme ?? 'ms2000';
    const curLocale = getLocale();

    root.innerHTML = buildSettingsDrawerHtml(
      curVoices,
      curPan,
      curPanKt,
      curPbRange,
      curFootswitchDest,
      curOracleClip,
      curZoom,
      curTheme,
      curLocale,
    );

    wireSettingsDrawer(
      root,
      options,
      curVoices,
      curPan,
      curPanKt,
      curPbRange,
    );

    return root;
  }
}
