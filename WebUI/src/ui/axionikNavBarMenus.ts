// ABDAxionikVS — ui/axionikNavBarMenus.ts
// Menús de 2 niveles para createSynthNavBar con paridad Navbar.ts +
// Unified Bank Manager, Import/Export, Undo/Redo/Compare, Global Settings,
// Panic, 11 Theme Families, Color Mode, Language, About.

import { THEME_FAMILIES } from '@abdsynths/shared/components';
import { t } from '../i18n/index.js';

const TM = 'tm:';
const CM = 'cm:';

export function buildAxionikNavMenus({ locale } = {}) {
  const themeItems = THEME_FAMILIES.flatMap((f) => [
    { id: `${TM}${f.family}:dark`, label: `${f.label} (Dark)`, action: 'selectTheme', value: f.darkId },
    { id: `${TM}${f.family}:light`, label: `${f.label} (Light)`, action: 'selectTheme', value: f.lightId },
  ]);

  return [
    {
      name: t('navbar.menuFile', locale),
      items: [
        { id: 101, label: t('navbar.configureFolder', locale), action: 'configureFolder' },
        { separator: true },
        { id: 102, label: t('navbar.importModelFolder', locale), action: 'importModelFolder' },
        { id: 103, label: t('navbar.importModelZip', locale), action: 'importModelZip' },
        { separator: true },
        { id: 104, label: t('navbar.loadPreset', locale), action: 'loadPreset', shortcut: 'Ctrl+O' },
        { id: 105, label: t('navbar.savePreset', locale), action: 'savePreset', shortcut: 'Ctrl+S' },
        { separator: true },
        { id: 106, label: t('navbar.initPreset', locale), action: 'initPreset', shortcut: 'Ctrl+N' },
        { id: 107, label: t('navbar.unifiedBankManager', locale), action: 'openUnifiedBankManager' },
      ],
    },
    {
      name: t('navbar.menuEdit', locale),
      items: [
        { id: 201, label: t('navbar.bankBrowser', locale), action: 'toggleBank', shortcut: 'Ctrl+B' },
        { separator: true },
        { id: 205, label: t('navbar.nukeRemote', locale), action: 'toggleNuke', shortcut: 'Ctrl+K' },
        { id: 202, label: t('navbar.matrixMod', locale), action: 'toggleMatrix', shortcut: 'Ctrl+M' },
        { id: 206, label: t('navbar.midiLearn', locale), action: 'toggleMidiLearn', shortcut: 'Ctrl+L' },
        { id: 207, label: t('navbar.hardwareSysEx', locale), action: 'toggleHardwareDumps', shortcut: 'Ctrl+.' },
        { id: 208, label: t('navbar.dspCalibration', locale), action: 'toggleCalibration', shortcut: 'Ctrl+;' },
        { id: 203, label: t('navbar.effectsRack', locale), action: 'toggleMfx', shortcut: 'Ctrl+F' },
        { separator: true },
        { id: 209, label: t('navbar.undo', locale), action: 'undo', shortcut: 'Ctrl+Z' },
        { id: 210, label: t('navbar.redo', locale), action: 'redo', shortcut: 'Ctrl+Y' },
        { id: 211, label: t('navbar.compareAB', locale), action: 'compareAB' },
        { separator: true },
        { id: 204, label: t('navbar.globalSettings', locale), action: 'toggleSettings', shortcut: 'Ctrl+,' },
      ],
    },
    {
      name: t('navbar.menuView', locale),
      items: [
        {
          id: 301,
          label: t('navbar.zoom', locale),
          submenu: [
            { id: 311, label: t('navbar.zoom100', locale), action: 'zoom', value: 1.0 },
            { id: 312, label: t('navbar.zoom125', locale), action: 'zoom', value: 1.25 },
            { id: 313, label: t('navbar.zoom150', locale), action: 'zoom', value: 1.5 },
          ],
        },
        {
          id: 302,
          label: t('navbar.colorTheme', locale),
          submenu: themeItems,
        },
        {
          id: 303,
          label: t('navbar.colorMode', locale),
          submenu: [
            { id: `${CM}dark`, label: t('navbar.modeDark', locale), action: 'setColorMode', value: 'dark' },
            { id: `${CM}light`, label: t('navbar.modeLight', locale), action: 'setColorMode', value: 'light' },
          ],
        },
        {
          id: 304,
          label: t('navbar.language', locale),
          submenu: [
            { id: 331, label: t('navbar.langEn', locale), action: 'switchLocale', value: 'en' },
            { id: 332, label: t('navbar.langEs', locale), action: 'switchLocale', value: 'es' },
          ],
        },
      ],
    },
    {
      name: t('navbar.menuHelp', locale),
      items: [
        { id: 901, label: t('navbar.manual', locale), action: 'manual', shortcut: 'F1' },
        { separator: true },
        { id: 902, label: t('navbar.checkForUpdates', locale), action: 'checkForUpdates' },
        { id: 903, label: t('navbar.about', locale), action: 'about' },
        { separator: true },
        { id: 904, label: t('navbar.panic', locale), action: 'panic' },
      ],
    },
  ];
}
