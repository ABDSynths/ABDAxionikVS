// ABDAxionikVS — ui/axionikNavBarHost.ts
// Host de la barra de navegación: envuelve createSynthNavBar + AboutDialog único.

import { createSynthNavBar, AboutDialog } from '@abdsynths/shared/components';
import { buildAxionikNavMenus } from './axionikNavBarMenus.js';
import { t, getLocale as i18nGetLocale, setLocale as i18nSetLocale } from '../i18n/index.js';

let currentLocale = 'en';

export function createAxionikNavBarHost({
  container,
  locale = 'en',
  themeController,
  history,
  settingsModal,
  openUnifiedBankModal,
  onPanic,
  onConfigureFolder,
  onImportModelFolder,
  onImportModelZip,
  onLoadPreset,
  onSavePreset,
  onInitPreset,
  onToggleBank,
  onToggleNuke,
  onToggleMatrix,
  onToggleMidiLearn,
  onToggleHardwareDumps,
  onToggleCalibration,
  onToggleMfx,
  onToggleSettings,
  onSelectPreset,
  onSelectTheme,
  onSetColorMode,
  onZoom,
} = {}) {
  currentLocale = locale;
  const menus = buildAxionikNavMenus({ locale: currentLocale });

  const aboutDialog = new AboutDialog({
    id: 'abd-axionik-about-dialog',
    appName: t('navbar.aboutTitle'),
    subtitle: t('navbar.aboutSubtitle'),
    version: '1.0.0',
    repo: 'ABDSynths/ABDAxionikVS',
    buildInfo: t('navbar.aboutBuildInfo'),
    author: t('navbar.aboutAuthor'),
    copyright: t('navbar.aboutCopyright'),
    locale: currentLocale,
  });

  const navBar = createSynthNavBar({
    container,
    menus,
    locale: currentLocale,
    brand: { title: 'ABDAxionikVS', subtitle: '' },
    enableGlobalShortcuts: false,
    activeValues: {},
    aboutDialog,
    actions: {
      about: () => aboutDialog.open(),
      checkForUpdates: () => aboutDialog.checkForUpdates(),
      configureFolder: () => onConfigureFolder?.(),
      importModelFolder: () => onImportModelFolder?.(),
      importModelZip: () => onImportModelZip?.(),
      loadPreset: () => onLoadPreset?.(),
      savePreset: () => onSavePreset?.(),
      initPreset: () => onInitPreset?.(),
      openUnifiedBankManager: () => openUnifiedBankModal?.(),
      toggleBank: () => onToggleBank?.(),
      toggleNuke: () => onToggleNuke?.(),
      toggleMatrix: () => onToggleMatrix?.(),
      toggleMidiLearn: () => onToggleMidiLearn?.(),
      toggleHardwareDumps: () => onToggleHardwareDumps?.(),
      toggleCalibration: () => onToggleCalibration?.(),
      toggleMfx: () => onToggleMfx?.(),
      toggleSettings: () => settingsModal?.open?.(),
      undo: () => history?.undo?.(),
      redo: () => history?.redo?.(),
      compareAB: () => history?.compare?.(),
      selectTheme: (value) => {
        themeController?.setFamily?.(value);
        onSelectTheme?.(value);
      },
      setColorMode: (value) => {
        themeController?.setScheme?.(value);
        onSetColorMode?.(value);
      },
      switchLocale: (value) => {
        setAppLocale(value);
      },
      zoom: (value) => onZoom?.(value),
      panic: () => onPanic?.(),
    },
    onAction: (action) => {
      if (action === 'manual') window.open('https://github.com/ABDSynths/ABDAxionikVS/wiki', '_blank');
    },
  });

  function setAppLocale(nextLocale: string) {
    if (nextLocale === 'es' || nextLocale === 'en') {
      currentLocale = nextLocale;
      i18nSetLocale(currentLocale);
      navBar.setMenus(buildAxionikNavMenus({ locale: currentLocale }));
      navBar.setLocale(currentLocale);
      aboutDialog.setLocale(currentLocale);
    }
  }

  return {
    navBar,
    aboutDialog,
    setLocale: setAppLocale,
    destroy() {
      navBar.destroy?.();
      aboutDialog.destroy?.();
    },
  };
}
