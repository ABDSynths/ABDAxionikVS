// ABDAxionikVS — src/ui/parts/shapersPanel/shapersPanel-state.ts
// Resolución de parámetros y sincronización de etiquetas para ShapersPanel.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { FREE_DEST_NAMES } from './shapersPanel-constants.js';
import type { WheelSlot } from './shapersPanel-types.js';

export function getActiveEnvModeParamForS1(mode: 'amp' | 'res' | 'free'): number {
  return mode === 'res' ? ParamIdx.R1ResEnvMode : mode === 'free' ? ParamIdx.R1FreeEnvMode : ParamIdx.R1AmpEnvMode;
}

export function getActiveEnvModeParamForS2(mode: 'amp' | 'res' | 'free'): number {
  if (mode === 'res') return ParamIdx.R2ResEnvMode;
  if (mode === 'free') return ParamIdx.R2FreeEnvMode;
  return ParamIdx.R2AmpEnvMode;
}

export function getActiveParamForS1(mode: 'amp' | 'res' | 'free', slotIdx: number): number {
  if (mode === 'amp') {
    return [ParamIdx.R1AmpEnvA, ParamIdx.R1AmpEnvD, ParamIdx.R1AmpEnvS, ParamIdx.R1AmpEnvR][slotIdx];
  } else if (mode === 'res') {
    return [ParamIdx.R1ResEnvA, ParamIdx.R1ResEnvD, ParamIdx.R1ResEnvS, ParamIdx.R1ResEnvR][slotIdx];
  }
  return [205, 206, 207, 208][slotIdx];
}

export function getActiveParamForS2(mode: 'amp' | 'res' | 'free', slotIdx: number): number {
  if (mode === 'amp') {
    return [ParamIdx.R2AmpEnvA, ParamIdx.R2AmpEnvD, ParamIdx.R2AmpEnvS, ParamIdx.R2AmpEnvR][slotIdx];
  } else if (mode === 'res') {
    return [ParamIdx.R2ResEnvA, ParamIdx.R2ResEnvD, ParamIdx.R2ResEnvS, ParamIdx.R2ResEnvR][slotIdx];
  }
  return [235, 236, 237, 238][slotIdx];
}

export function getActiveParamForS3(mode: 'filter' | 'efx', slotIdx: number): number {
  if (mode === 'filter') {
    return [ParamIdx.FilterEnvA, ParamIdx.FilterEnvD, ParamIdx.FilterEnvS, ParamIdx.FilterEnvR][slotIdx];
  }
  return [ParamIdx.SoundMFXDelayMix, ParamIdx.SoundMFXReverbMix, ParamIdx.SoundMFXDelayFeedback, ParamIdx.SoundMFXRevDecayTime][slotIdx];
}

export function updateS1LabelsAndSync(panel: {
  rootEl: HTMLElement | null;
  s1Slots: WheelSlot[];
  s1Mode: 'amp' | 'res' | 'free';
}): void {
  const s1Pills = panel.rootEl?.querySelectorAll<HTMLButtonElement>('#s1-mode-pills [data-pill]');
  s1Pills?.forEach((btn) => {
    const isActive = btn.getAttribute('data-pill') === panel.s1Mode;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  const targetBadge = panel.rootEl?.querySelector('#s1-target-badge');
  const subLabels = panel.s1Mode === 'amp' ? ['Amp', 'Amp', 'Amp', 'Amp']
    : (panel.s1Mode === 'res' ? ['Res', 'Res', 'Res', 'Res'] : ['Free', 'Free', 'Free', 'Free']);

  for (let i = 0; i < 4; i++) {
    const slot = panel.s1Slots[i];
    if (!slot) continue;
    slot.subPillEl.textContent = subLabels[i];
    const paramId = getActiveParamForS1(panel.s1Mode, i);
    slot.wheel.container?.setAttribute('data-param-index', String(paramId));
    const val = WebBridge.getParam(paramId, i === 2 ? 127 : 0);
    const norm = Math.max(0, Math.min(1, val / 127.0));
    slot.wheel.setValue(val, false);
    slot.ladder.setValue(norm);
    slot.readoutEl.textContent = String(Math.round(val));
  }

  const envModeParam = getActiveEnvModeParamForS1(panel.s1Mode);
  const isRep = Math.round(WebBridge.getParam(envModeParam, 0)) === 1;
  const envVal = isRep ? '1' : '0';
  const envPills = panel.rootEl?.querySelectorAll<HTMLButtonElement>('#s1-env-mode-pills [data-pill]');
  envPills?.forEach((btn) => {
    const isActive = btn.getAttribute('data-pill') === envVal;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  if (targetBadge) {
    const destIdx = Math.max(0, Math.min(5, Math.round(WebBridge.getParam(ParamIdx.ShaperResySelect, 1))));
    const destName = FREE_DEST_NAMES[destIdx] || 'R1 Sphere';
    const baseLabel = panel.s1Mode === 'amp' ? 'R1 Amp Env'
      : (panel.s1Mode === 'res' ? 'R1 ResEnv Contour' : `Free ADSR 1 → ${destName}`);
    targetBadge.textContent = `${baseLabel} · ${isRep ? 'REP' : 'NORM'}`;
    (targetBadge as HTMLElement).style.cursor = 'pointer';
    (targetBadge as HTMLElement).title = panel.s1Mode === 'free'
      ? 'Click to assign Free ADSR 1 destination (R1/R2 Scape, Sphere, Pitch, Blender, Filter)'
      : 'Click to open Resynator 1 Envelope Editor';
  }
}

export function updateS2LabelsAndSync(panel: {
  rootEl: HTMLElement | null;
  s2Slots: WheelSlot[];
  s2Mode: 'amp' | 'res' | 'free';
}): void {
  const s2Pills = panel.rootEl?.querySelectorAll<HTMLButtonElement>('#s2-mode-pills [data-pill]');
  s2Pills?.forEach((btn) => {
    const isActive = btn.getAttribute('data-pill') === panel.s2Mode;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  const targetBadge = panel.rootEl?.querySelector('#s2-target-badge');
  const subLabels = panel.s2Mode === 'amp' ? ['Amp', 'Amp', 'Amp', 'Amp']
    : (panel.s2Mode === 'res' ? ['Res', 'Res', 'Res', 'Res'] : ['Free', 'Free', 'Free', 'Free']);

  for (let i = 0; i < 4; i++) {
    const slot = panel.s2Slots[i];
    if (!slot) continue;
    slot.subPillEl.textContent = subLabels[i];
    const paramId = getActiveParamForS2(panel.s2Mode, i);
    slot.wheel.container?.setAttribute('data-param-index', String(paramId));
    const val = WebBridge.getParam(paramId, i === 2 ? 127 : 0);
    const norm = Math.max(0, Math.min(1, val / 127.0));
    slot.wheel.setValue(val, false);
    slot.ladder.setValue(norm);
    slot.readoutEl.textContent = String(Math.round(val));
  }

  const envModeParam = getActiveEnvModeParamForS2(panel.s2Mode);
  const isRep = Math.round(WebBridge.getParam(envModeParam, 0)) === 1;
  const envVal = isRep ? '1' : '0';
  const envPills = panel.rootEl?.querySelectorAll<HTMLButtonElement>('#s2-env-mode-pills [data-pill]');
  envPills?.forEach((btn) => {
    const isActive = btn.getAttribute('data-pill') === envVal;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  if (targetBadge) {
    const destIdx = Math.max(0, Math.min(5, Math.round(WebBridge.getParam(ParamIdx.ShaperResySelect, 1))));
    const destName = FREE_DEST_NAMES[destIdx] || 'R1 Sphere';
    const baseLabel = panel.s2Mode === 'amp' ? 'R2 Amp Env'
      : (panel.s2Mode === 'res' ? 'R2 ResEnv Contour' : `Free ADSR 2 → ${destName}`);
    targetBadge.textContent = `${baseLabel} · ${isRep ? 'REP' : 'NORM'}`;
    (targetBadge as HTMLElement).style.cursor = 'pointer';
    (targetBadge as HTMLElement).title = panel.s2Mode === 'free'
      ? 'Click to assign Free ADSR 2 destination (R1/R2 Scape, Sphere, Pitch, Blender, Filter)'
      : 'Click to open Resynator 2 Envelope Editor';
  }
}

export function updateS3LabelsAndSync(panel: {
  rootEl: HTMLElement | null;
  s3Slots: WheelSlot[];
  s3Mode: 'filter' | 'efx';
}): void {
  const s3Pills = panel.rootEl?.querySelectorAll<HTMLButtonElement>('#s3-mode-pills [data-pill]');
  s3Pills?.forEach((btn) => {
    const isActive = btn.getAttribute('data-pill') === panel.s3Mode;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  const targetBadge = panel.rootEl?.querySelector('#s3-target-badge');
  const isFilter = panel.s3Mode === 'filter';
  const isRep = Math.round(WebBridge.getParam(ParamIdx.FilterEnvMode, 0)) === 1;

  if (targetBadge) {
    targetBadge.textContent = isFilter
      ? `Filter Cutoff Env · ${isRep ? 'REP' : 'NORM'}`
      : 'Master Delay & Reverb';
  }

  for (let i = 0; i < 4; i++) {
    const slot = panel.s3Slots[i];
    if (!slot) continue;

    slot.labelPrimaryEl.classList.toggle('active-mode', isFilter);
    slot.subPillEl.classList.toggle('active-mode', !isFilter);

    const paramId = getActiveParamForS3(panel.s3Mode, i);
    slot.wheel.container?.setAttribute('data-param-index', String(paramId));
    const defaultVal = isFilter ? (i === 2 ? 127 : 0) : (i < 2 ? 20 : 50);
    const maxVal = !isFilter && (i === 0 || i === 1 || i === 2) ? 100 : 127;
    const val = WebBridge.getParam(paramId, defaultVal);
    const norm = Math.max(0, Math.min(1, val / maxVal));

    slot.wheel.setValue(val, false);
    slot.ladder.setValue(norm);
    slot.readoutEl.textContent = String(Math.round(val));
  }

  const envVal = isRep ? '1' : '0';
  const s3EnvModeWrap = panel.rootEl?.querySelector<HTMLElement>('#s3-env-mode-pills');
  if (s3EnvModeWrap) { s3EnvModeWrap.style.opacity = isFilter ? '1' : '0.4'; s3EnvModeWrap.style.pointerEvents = isFilter ? 'auto' : 'none'; }
  panel.rootEl?.querySelectorAll<HTMLButtonElement>('#s3-env-mode-pills [data-pill]')?.forEach((btn) => {
    const isActive = btn.getAttribute('data-pill') === envVal;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
}

export { syncAll } from './shapersPanel-sync.js';
