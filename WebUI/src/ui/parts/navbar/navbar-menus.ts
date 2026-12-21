// ABDAxionikVS — src/ui/parts/navbar/navbar-menus.ts
// Definición de menús del Navbar.

import { t } from '../../../i18n/index.js';

export function buildMenuDefinition(ctx: { callbacks: NavbarCallbacks; currentEngineMode: 'classic' | 'plus' | 'expanded'; compileTargetMode: 'classic' | 'plus' | 'expanded' }): any[] {
  return [
    {
      name: t('navbar.menuFile'),
      items: [
        { id: 101, label: t('navbar.configureFolder'), action: 'configureFolder' },
        { separator: true },
        { id: 102, label: t('navbar.importModelFolder'), action: 'importModelFolder' },
        { id: 103, label: t('navbar.importModelZip'), action: 'importModelZip' },
        { separator: true },
        { id: 104, label: t('navbar.loadPreset'), action: 'loadPreset', shortcut: 'Ctrl+O' },
        { id: 105, label: t('navbar.savePreset'), action: 'savePreset', shortcut: 'Ctrl+S' },
        { separator: true },
        { id: 106, label: t('navbar.initPreset'), action: 'initPreset', shortcut: 'Ctrl+N' },
        { id: 107, label: 'Unified Bank Manager...', action: 'openUnifiedBankManager' },
      ],
    },
    {
      name: t('navbar.menuEdit'),
      items: [
        { id: 201, label: t('navbar.bankBrowser'), action: 'toggleBank', shortcut: 'Ctrl+B' },
        { separator: true },
        { id: 205, label: t('navbar.nukeRemote'), action: 'toggleNuke', shortcut: 'Ctrl+K' },
        { id: 202, label: t('navbar.matrixMod'), action: 'toggleMatrix', shortcut: 'Ctrl+M' },
        { id: 206, label: t('navbar.midiLearn'), action: 'toggleMidiLearn', shortcut: 'Ctrl+L' },
        { id: 207, label: t('navbar.hardwareSysEx'), action: 'toggleHardwareDumps', shortcut: 'Ctrl+.' },
        { id: 208, label: t('navbar.dspCalibration'), action: 'toggleCalibration', shortcut: 'Ctrl+;' },
        { id: 203, label: t('navbar.effectsRack'), action: 'toggleMfx', shortcut: 'Ctrl+F' },
        { separator: true },
        { id: 204, label: t('navbar.globalSettings'), action: 'toggleSettings', shortcut: 'Ctrl+,' },
      ],
    },
    {
      name: t('navbar.menuView'),
      items: [
        {
          id: 301,
          label: t('navbar.zoom'),
          submenu: [
            { id: 311, label: t('navbar.zoom100'), action: 'zoom', value: 1.0 },
            { id: 312, label: t('navbar.zoom125'), action: 'zoom', value: 1.25 },
            { id: 313, label: t('navbar.zoom150'), action: 'zoom', value: 1.5 },
          ],
        },
        {
          id: 302,
          label: t('navbar.colorTheme'),
          submenu: [
            { id: 321, label: 'MS2000 (Default Dark Cyan)', action: 'selectTheme', value: 'ms2000' },
            { id: 322, label: 'AudioLab (Pro Dark Slate)', action: 'selectTheme', value: 'audiolab' },
            { id: 323, label: 'AudioLab Light (Laboratory)', action: 'selectTheme', value: 'audiolab-light' },
            { id: 324, label: 'Advanced (High Contrast Orange)', action: 'selectTheme', value: 'advanced' },
            { id: 325, label: 'CZ101 (Classic Teal & Red)', action: 'selectTheme', value: 'cz101' },
          ],
        },
        {
          id: 303,
          label: t('navbar.language'),
          submenu: [
            { id: 331, label: t('navbar.langEn'), action: 'switchLocale', value: 'en' },
            { id: 332, label: t('navbar.langEs'), action: 'switchLocale', value: 'es' },
          ],
        },
      ],
    },
    {
      name: t('navbar.menuHelp'),
      items: [
        { id: 901, label: t('navbar.manual'), action: 'manual', shortcut: 'F1' },
        { separator: true },
        { id: 902, label: t('navbar.checkForUpdates'), action: 'checkForUpdates' },
        { id: 903, label: t('navbar.about'), action: 'about' },
      ],
    },
  ];
}
