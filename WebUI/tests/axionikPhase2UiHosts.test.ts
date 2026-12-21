// @vitest-environment jsdom
/**
 * ABDAxionikVS — tests/axionikPhase2UiHosts.test.ts
 * Tests Vitest para los 4 módulos de capa Fase 2 de UI:
 * axionikTheme, axionikNavBarMenus, axionikNavBarHost, axionikBlockDrawer.
 * Strictly < 200 lines.
 */

import { describe, expect, it, vi } from 'vitest';
import { createAxionikThemeController } from '../src/ui/axionikTheme.js';
import { buildAxionikNavMenus } from '../src/ui/axionikNavBarMenus.js';
import { createAxionikBlockDrawer } from '../src/ui/axionikBlockDrawer.js';

vi.mock('@abdsynths/shared/components', () => ({
  createThemeManager: vi.fn(() => ({
    getFamily: vi.fn(() => 'ms2000'),
    getRenderedScheme: vi.fn(() => 'dark'),
    apply: vi.fn(() => 'ms2000-dark'),
    setFamily: vi.fn(() => true),
    setScheme: vi.fn(),
    toggleScheme: vi.fn(() => 'light'),
    onChange: vi.fn(() => () => {}),
    destroy: vi.fn(),
  })),
  THEME_FAMILIES: Array.from({ length: 11 }, (_, i) => ({
    family: `family${i}`,
    label: `Family ${i}`,
    darkId: `family${i}-dark`,
    lightId: `family${i}-light`,
  })),
  createSynthNavBar: vi.fn(() => ({
    setMenus: vi.fn(),
    setLocale: vi.fn(),
    destroy: vi.fn(),
  })),
  AboutDialog: vi.fn(() => ({
    open: vi.fn(),
    checkForUpdates: vi.fn(),
    setLocale: vi.fn(),
    destroy: vi.fn(),
  })),
}));

vi.mock('@abdsynths/shared/components/unit-kit', () => ({
  createBlockDrawer: vi.fn(() => ({
    openBlock: vi.fn(),
    close: vi.fn(),
    isOpen: vi.fn(() => false),
    getCurrentBlock: vi.fn(() => null),
    sync: vi.fn(),
    refresh: vi.fn(),
    setLocale: vi.fn(),
    destroy: vi.fn(),
    getDrawer: vi.fn(() => null),
  })),
}));

vi.mock('../src/i18n/index.js', () => ({
  t: vi.fn((key, locale) => `${key}|${locale ?? 'en'}`),
  getLocale: vi.fn(() => 'en'),
  setLocale: vi.fn(),
}));

describe('axionikTheme', () => {
  it('expone 11 familias L/D', () => {
    const c = createAxionikThemeController();
    const families = c.getFamilies();
    expect(families.length).toBe(11);
    families.forEach((f) => {
      expect(f.darkId).toMatch(/-dark$/);
      expect(f.lightId).toMatch(/-light$/);
    });
    c.destroy();
  });

  it('setFamily / setScheme / toggleScheme funcionan', () => {
    const c = createAxionikThemeController();
    expect(c.setFamily('neuron')).toBe(true);
    expect(typeof c.setScheme('light')).toBe('undefined');
    expect(typeof c.toggleScheme()).toBe('string');
    c.destroy();
  });
});

describe('axionikNavBarMenus', () => {
  const menusEn = buildAxionikNavMenus({ locale: 'en' });
  const menusEs = buildAxionikNavMenus({ locale: 'es' });

  it('tiene 2 niveles: File, Edit, View, Help', () => {
    const names = menusEn.map((m) => m.name);
    expect(names.find((n) => n.includes('navbar.menuFile'))).toBeDefined();
    expect(names.find((n) => n.includes('navbar.menuEdit'))).toBeDefined();
    expect(names.find((n) => n.includes('navbar.menuView'))).toBeDefined();
    expect(names.find((n) => n.includes('navbar.menuHelp'))).toBeDefined();
  });

  it('tema con IDs únicos y 11 familias (22 entradas)', () => {
    const view = menusEn.find((m) => String(m.name).includes('navbar.menuView'));
    const themeSub = view.items.find((i) => i.id === 302);
    const themeEntries = themeSub.submenu.filter((i) => String(i.id).startsWith('tm:'));
    expect(themeEntries.length).toBe(22);
    const ids = themeEntries.map((i) => i.id);
    expect(new Set(ids).size).toBe(22);
  });

  it('ES/EN produce menús distintos', () => {
    expect(JSON.stringify(menusEn)).not.toBe(JSON.stringify(menusEs));
  });
});

describe('axionikBlockDrawer', () => {
  it('abre bloques válidos en LIFO y rechaza inexistentes', () => {
    const d = createAxionikBlockDrawer({ getLocale: () => 'en' });
    expect(d.openBlock('resynator1')).toBe(true);
    expect(d.openBlock('resynator2')).toBe(true);
    expect(d.openBlock('noExiste')).toBe(false);
    expect(d.getStack()).toEqual(['resynator1', 'resynator2']);
    expect(d.closeLast()).toBe('resynator2');
    expect(d.getStack()).toEqual(['resynator1']);
    d.closeAll();
    expect(d.getStack()).toEqual([]);
    d.destroy();
  });

  it('cambia de ES a EN sin errores', () => {
    const d = createAxionikBlockDrawer({ getLocale: () => 'en' });
    d.openBlock('matrix');
    d.setLocale('es');
    d.setLocale('en');
    d.destroy();
  });
});
