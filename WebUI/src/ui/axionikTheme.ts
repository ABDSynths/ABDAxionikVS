// ABDAxionikVS — ui/axionikTheme.ts
// Adaptador de createThemeManager + THEME_FAMILIES (11 familias L/D).
// Claves: abdsynths.themeFamily y abdsynths.colorMode.

import { createThemeManager, THEME_FAMILIES } from '@abdsynths/shared/components';
import { t } from '../i18n/index.js';

const FAMILY_KEY = 'abdsynths.themeFamily';
const MODE_KEY = 'abdsynths.colorMode';

export function createAxionikThemeController(opts = {}) {
  const themeManager = createThemeManager({
    familyStorageKey: FAMILY_KEY,
    schemeStorageKey: MODE_KEY,
    defaultFamily: opts.defaultFamily ?? 'ms2000',
  });

  return {
    themeManager,
    getFamilies() {
      return THEME_FAMILIES.map((f) => ({
        id: f.family,
        label: f.label,
        darkId: f.darkId,
        lightId: f.lightId,
      }));
    },
    getCurrent() {
      return {
        family: themeManager.getFamily(),
        scheme: themeManager.getRenderedScheme(),
        themeId: themeManager.apply(),
      };
    },
    setFamily(id) {
      return themeManager.setFamily(id);
    },
    setScheme(scheme) {
      return themeManager.setScheme(scheme);
    },
    toggleScheme() {
      return themeManager.toggleScheme();
    },
    onChange(cb) {
      return themeManager.onChange((fam, scheme, themeId) => {
        cb({ family: fam, scheme, themeId });
      });
    },
    apply() {
      return themeManager.apply();
    },
    destroy() {
      themeManager.destroy();
    },
  };
}
