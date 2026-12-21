// ABDAxionikVS — src/ui/parts/settingsDrawer/settings-drawer-state.ts
// Interfaz de opciones y datos de estado del SettingsDrawer.

import { Knob } from '@abdsynths/shared/components';
import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { gestureFor } from '../../../ui/paramGesture.js';
import { t, getLocale, setLocale, type Locale } from '../../../i18n/index.js';

export interface SettingsDrawerOptions {
  onClose: () => void;
  onConfigureFolder: (bank?: 'neuron' | 'axionik') => void;
  onSelectEngineMode?: (mode: 'classic' | 'plus' | 'expanded') => void;
  onSelectTheme: (theme: string) => void;
  onZoom: (zoom: number) => void;
  currentTheme?: string;
  currentZoom?: number;
}

export const THEME_ITEMS = [
  { id: 'ms2000', label: 'MS2000 (Default Dark Cyan)', theme: 'ms2000' },
  { id: 'audiolab', label: 'AudioLab (Pro Dark Slate)', theme: 'audiolab' },
  { id: 'audiolab-light', label: 'AudioLab Light (Laboratory)', theme: 'audiolab-light' },
  { id: 'advanced', label: 'Advanced (Orange Contrast)', theme: 'advanced' },
  { id: 'cz101', label: 'CZ101 (Classic Teal & Red)', theme: 'cz101' },
];

export const ZOOM_ITEMS = [
  { id: '1', label: t('navbar.zoom100') },
  { id: '1.25', label: t('navbar.zoom125') },
  { id: '1.5', label: t('navbar.zoom150') },
];

export const LANG_ITEMS = [
  { id: 'en', label: t('navbar.langEn') },
  { id: 'es', label: t('navbar.langEs') },
];

export const FOOTSWITCH_ITEMS = [
  { id: '0', label: t('settings.fsOptions.sustain') },
  { id: '1', label: t('settings.fsOptions.hold') },
  { id: '2', label: t('settings.fsOptions.slicer') },
  { id: '3', label: t('settings.fsOptions.silver') },
  { id: '4', label: t('settings.fsOptions.stick') },
  { id: '5', label: t('settings.fsOptions.tapTempo') },
];

export function renderKnobCell(
  mountId: string,
  valId: string,
  initialText: string | number,
  label: string,
): string {
  return `
    <div class="synth-knob-cell">
      <div id="${mountId}"></div>
      <span class="synth-knob-num stat-num" id="${valId}">${initialText}</span>
      <span class="synth-knob-title">${label}</span>
    </div>
  `;
}
