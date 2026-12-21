// ABDAxionikVS — ui/axionikSettingsModal.ts
// Adaptador de createGlobalSettingsModal de @abdsynths/shared/components
// con selector de <SuiteWorkspaceRoot> y callbacks hacia ThemeManager / I18n.

import { createGlobalSettingsModal } from '@abdsynths/shared/components';
import { WebBridge } from '../bridge/WebBridge.js';
import { t, getLocale, setLocale, type Locale } from '../i18n/index.js';

export function createAxionikSettingsModal({
  themeManager,
  onConfigureFolder,
  currentTheme,
  currentZoom,
} = {}) {
  const host = () => (typeof window !== 'undefined' ? (window as any).__ABD_BRIDGE__ : null);

  const modal = createGlobalSettingsModal({
    id: 'abd-axionik-settings-dialog',
    initialState: {
      locale: getLocale() ?? 'en',
      colorScheme: themeManager?.getCurrentTheme?.() || 'dark',
      themeFamily: themeManager?.getTheme?.() || currentTheme || 'ms2000',
    },
    isNative: () => Boolean(host()),
    getAudioConfig: () => ({
      sampleRate: WebBridge.getSampleRate?.() ?? 48000,
      bufferSize: WebBridge.getBufferSize?.() ?? 256,
    }),
    getMidiDevices: () => WebBridge.getMidiDevices?.() ?? { inputs: [], outputs: [] },
    onLocaleChange: (locale) => {
      setLocale(locale as Locale);
    },
    onSchemeChange: (scheme) => themeManager?.setScheme?.(scheme),
    onThemeFamilyChange: (family) => themeManager?.setTheme?.(family),
    onAudioConfigChange: (config) => {
      void WebBridge.setAudioConfig?.(config);
    },
    onSelectMidiInput: (portId) => {
      void WebBridge.selectMidiInput?.(portId);
    },
    onRefreshMidi: () => {
      void WebBridge.refreshMidiDevices?.();
    },
    chooseWorkingDir: async () => {
      const picked = await onConfigureFolder?.();
      if (!picked || picked === 'cancelado') return '';
      return typeof picked === 'string' ? picked : picked?.path ?? '';
    },
  });

  return {
    open: () => modal.open(),
    close: () => modal.close?.(),
    render: () => modal.render?.(),
    syncFromHost: (next = {}) => modal.syncFromHost?.(next),
    destroy: () => modal.destroy?.(),
    getState: () => modal.getState?.(),
    getDialogShell: () => modal.getDialogShell?.(),
  };
}
