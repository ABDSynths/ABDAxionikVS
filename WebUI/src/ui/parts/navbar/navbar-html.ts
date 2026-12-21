// ABDAxionikVS — src/ui/parts/navbar/navbar-html.ts
// Generación de HTML del Navbar.

import { ICONS } from '../../../ui/icons.js';
import { CONTROL_ICONS, SysExIcon } from '@abdsynths/shared/components';
import { t, getLocale } from '../../../i18n/index.js';
import { buildMenuDefinition } from './navbar-menus.js';
import type { NavbarCtx } from './navbar-state.js';

export function buildNavbarHtml(ctx: NavbarCtx): any[] {
  const brand = {
    title: '',
    subtitle: '',
    logoHtml: `<div class="neuron-logo-mark" title="Hartmann Neuron / ABDAxionikVS">${ICONS.wave}</div>`,
  };

  const menus = buildMenuDefinition({
    callbacks: ctx.callbacks,
    currentEngineMode: ctx.currentEngineMode,
    compileTargetMode: ctx.compileTargetMode,
  });

  const showModeSelector = ctx.compileTargetMode === 'expanded';
  const isClassic = ctx.currentEngineMode === 'classic';
  const isPlus = ctx.currentEngineMode === 'plus';
  const isExpanded = ctx.currentEngineMode === 'expanded';

  const centerSlot = document.createElement('div');
  centerSlot.className = 'nav-hud-center';
  centerSlot.innerHTML = `
    <div class="hud-pill hud-mode-selector" id="nav-engine-mode-group" role="group" aria-label="${t('navbar.engineModeLabel')}" style="${showModeSelector ? '' : 'display: none;'}">
      <span class="hud-label">${t('navbar.engineModeLabel')}</span>
      <button type="button" class="hud-mode-btn ${isClassic ? 'active' : ''}" id="btn-mode-classic" data-engine-mode="classic" aria-pressed="${isClassic}" title="${t('navbar.modeClassicTitle')}">
        ${t('navbar.modeClassic')}
      </button>
      <button type="button" class="hud-mode-btn ${isPlus ? 'active' : ''}" id="btn-mode-plus" data-engine-mode="plus" aria-pressed="${isPlus}" title="${t('navbar.modePlusTitle')}">
        ${t('navbar.modePlus')}
      </button>
      <button type="button" class="hud-mode-btn ${isExpanded ? 'active' : ''}" id="btn-mode-extended" data-engine-mode="expanded" aria-pressed="${isExpanded}" title="${t('navbar.modeExtendedTitle')}">
        ${t('navbar.modeExtended')}
      </button>
    </div>
    <div class="hud-pill preset-slot-tag" id="nav-preset-pill" style="cursor: pointer;" title="${t('navbar.presetPillTitle')}">
      <span class="hud-label">${t('navbar.presetLabel')}</span>
      <span class="hud-value" id="hud-preset-name">000 InitSound</span>
    </div>
  `;

  const rightSlot = document.createElement('div');
  rightSlot.className = 'nav-hud-right';
  const curLocale = getLocale().toUpperCase();
  rightSlot.innerHTML = `
    <div class="hud-pill stat-num" title="${t('navbar.voicesTitle')}">
      <span class="hud-label">${t('navbar.voicesLabel')}</span>
      <span class="hud-value" id="hud-active-voices">0 / 12</span>
    </div>
    <div class="hud-pill stat-num" title="${t('navbar.cpuTitle')}">
      <span class="hud-label">${ICONS.cpu}</span>
      <span class="hud-value" id="hud-cpu-load">0.0 %</span>
    </div>
    <button type="button" class="btn btn-hud-icon btn-secondary" id="btn-nav-nuke" title="${t('navbar.btnNukeTitle')}">
      ${ICONS.stick} <span>${t('navbar.nuke')}</span>
    </button>
    <button type="button" class="btn btn-hud-icon btn-secondary" id="btn-nav-matrix" title="${t('navbar.btnMatrixTitle')}">
      ${ICONS.matrix} <span>${t('navbar.matrix')}</span>
    </button>
    <button type="button" class="btn btn-hud-icon btn-secondary" id="btn-nav-midi" title="${t('navbar.btnMidiTitle')}">
      ${CONTROL_ICONS.midiDin} <span>${t('navbar.midi')}</span>
    </button>
    <button type="button" class="btn btn-hud-icon btn-secondary" id="btn-nav-sysex" title="${t('navbar.btnSysExTitle')}">
      ${SysExIcon} <span>${t('navbar.sysex')}</span>
      <span class="nav-badge" id="nav-sysex-badge" hidden></span>
    </button>
    <button type="button" class="btn btn-hud-icon btn-secondary" id="btn-nav-calibration" title="${t('navbar.btnCalibTitle')}">
      ${ICONS.sliders} <span>${t('navbar.calib')}</span>
    </button>
    <button type="button" class="btn btn-hud-icon btn-secondary" id="btn-nav-mfx" title="${t('navbar.btnEffectsTitle')}">
      ${ICONS.fx} <span>${t('navbar.effects')}</span>
    </button>
    <button type="button" class="btn btn-hud-icon btn-secondary" id="btn-nav-bank" title="${t('navbar.btnNeuronDbTitle')}">
      ${ICONS.database} <span>${t('navbar.neuronDb')}</span>
    </button>
    <button type="button" class="btn btn-hud-icon btn-secondary" id="btn-nav-settings" title="${t('navbar.btnSettingsTitle')}">
      ${ICONS.settings} <span>${t('navbar.settings')}</span>
    </button>
    <button type="button" class="btn btn-hud-icon btn-lang-toggle" id="btn-nav-lang" title="${t('navbar.btnLangTitle')}">
      <span style="font-weight: 700; font-size: 11px;">${curLocale}</span>
    </button>
    <button type="button" class="btn btn-hud-icon btn-theme-toggle" id="btn-nav-theme" title="${t('navbar.btnThemeTitle')}">
      <span class="theme-icon">${ICONS.palette}</span>
    </button>
  `;

  return [menus, brand, centerSlot, rightSlot];
}
