// ABDAxionikVS — src/ui/parts/navbar/navbar-wiring.ts
// Cableado de eventos del Navbar.

import { t, getLocale, setLocale } from '../../../i18n/index.js';
import { ICONS } from '../../../ui/icons.js';
import { CONTROL_ICONS, SysExIcon, createSynthNavBar } from '@abdsynths/shared/components';
import { buildMenuDefinition } from './navbar-menus.js';
import { buildNavbarHtml } from './navbar-html.js';
import { dispatchAction, updateActiveValues } from './navbar-actions.js';
import type { NavbarCtx } from './navbar-state.js';

export function wireNavbar(ctx: NavbarCtx): void {
  const [menus, brand, centerSlot, rightSlot] = buildNavbarHtml(ctx);
  ctx.menus = menus;

  ctx.navBarInstance = createSynthNavBar({
    container: ctx.container,
    brand,
    menus,
    centerSlot,
    rightSlot,
    enableGlobalShortcuts: false,
    activeValues: {
      zoom: ctx.currentZoom,
      selectTheme: ctx.currentTheme,
      switchLocale: getLocale(),
    },
    aboutDialog: {
      appName: t('navbar.aboutTitle'),
      subtitle: t('navbar.aboutSubtitle'),
      version: '1.0.0',
      repo: 'ABDSynths/ABDAxionikVS',
      buildInfo: t('navbar.aboutBuildInfo'),
      author: t('navbar.aboutAuthor'),
      copyright: t('navbar.aboutCopyright'),
    },
    onAction: (action: string, value?: unknown) => {
      dispatchAction(ctx, action, value);
    },
  });

  ctx.presetNameEl = centerSlot.querySelector('#hud-preset-name');
  ctx.r1ModelNameEl = null;
  ctx.r2ModelNameEl = null;
  ctx.activeVoicesEl = rightSlot.querySelector('#hud-active-voices');
  ctx.cpuLoadEl = rightSlot.querySelector('#hud-cpu-load');

  centerSlot.querySelector('#nav-preset-pill')?.addEventListener('click', () => {
    ctx.callbacks.onSelectPreset?.();
  });

  bindModeBtn(ctx, centerSlot, 'btn-mode-classic', 'classic');
  bindModeBtn(ctx, centerSlot, 'btn-mode-plus', 'plus');
  bindModeBtn(ctx, centerSlot, 'btn-mode-extended', 'expanded');

  rightSlot.querySelector('#btn-nav-nuke')?.addEventListener('click', () => {
    ctx.callbacks.onToggleNuke?.();
  });
  rightSlot.querySelector('#btn-nav-matrix')?.addEventListener('click', () => {
    ctx.callbacks.onToggleMatrix();
  });
  rightSlot.querySelector('#btn-nav-midi')?.addEventListener('click', () => {
    ctx.callbacks.onToggleMidiLearn?.();
  });
  const sysexBtn = rightSlot.querySelector('#btn-nav-sysex') as HTMLElement | null;
  sysexBtn?.addEventListener('click', () => {
    setHardwareDumpsUnread(ctx, 0);
    ctx.callbacks.onToggleHardwareDumps?.();
  });
  sysexBtn?.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setHardwareDumpsUnread(ctx, 0);
      ctx.callbacks.onToggleHardwareDumps?.();
    }
  });
  rightSlot.querySelector('#btn-nav-calibration')?.addEventListener('click', () => {
    ctx.callbacks.onToggleCalibration?.();
  });
  rightSlot.querySelector('#btn-nav-mfx')?.addEventListener('click', () => {
    ctx.callbacks.onToggleMfx();
  });
  rightSlot.querySelector('#btn-nav-bank')?.addEventListener('click', () => {
    ctx.callbacks.onToggleBank();
  });
  rightSlot.querySelector('#btn-nav-settings')?.addEventListener('click', () => {
    ctx.callbacks.onToggleSettings?.();
  });
  rightSlot.querySelector('#btn-nav-lang')?.addEventListener('click', () => {
    const nextLocale = getLocale() === 'en' ? 'es' : 'en';
    setLocale(nextLocale);
  });
  rightSlot.querySelector('#btn-nav-theme')?.addEventListener('click', () => {
    ctx.callbacks.onToggleTheme();
  });
}

function bindModeBtn(ctx: NavbarCtx, centerSlot: HTMLElement, btnId: string, mode: 'classic' | 'plus' | 'expanded') {
  centerSlot.querySelector(`#${btnId}`)?.addEventListener('click', () => {
    if (ctx.compileTargetMode !== 'expanded') return;
    setEngineMode(ctx, mode);
    ctx.callbacks.onSelectEngineMode?.(mode);
  });
}

function setHardwareDumpsUnread(ctx: NavbarCtx, count: number): void {
  const badge = ctx.container.querySelector('#nav-sysex-badge') as HTMLElement | null;
  if (!badge) return;
  if (count > 0) {
    badge.hidden = false;
    badge.textContent = count > 99 ? '99+' : String(count);
  } else {
    badge.hidden = true;
    badge.textContent = '';
  }
}

function setEngineMode(ctx: NavbarCtx, mode: 'classic' | 'plus' | 'expanded') {
  ctx.currentEngineMode = mode;
  const group = ctx.container.querySelector('#nav-engine-mode-group') as HTMLElement | null;
  if (group) {
    group.style.display = ctx.compileTargetMode === 'expanded' ? '' : 'none';
  }
  const updateBtn = (btnId: string, active: boolean) => {
    const btn = ctx.container.querySelector(`#${btnId}`) as HTMLElement | null;
    if (btn) {
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  };
  updateBtn('btn-mode-classic', mode === 'classic');
  updateBtn('btn-mode-plus', mode === 'plus');
  updateBtn('btn-mode-extended', mode === 'expanded');
}
