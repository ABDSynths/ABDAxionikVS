// ABDAxionikVS — src/ui/parts/resynatorDrawer/resynator-drawer-wiring.ts
// Cableado de eventos del ResynatorDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { gestureForGroup } from '../../../ui/paramGesture.js';
import { bindPillSelector } from '@abdsynths/shared/components/pillSelector.js';
import { ResynatorShapersPanel } from '../../../ui/ResynatorShapersPanel.js';
import { MultiStageShaperPad } from '../../../ui/MultiStageShaperPad.js';
import type { ResynatorDrawerProps } from './resynator-drawer-state.js';
import { initResynatorKnobs } from './resynator-drawer-knobs.js';
import { resynatorShapersPanels, activeResynatorDrawers } from './resynator-drawer-state.js';

export function wireResynatorDrawer(
  el: HTMLElement,
  props: ResynatorDrawerProps,
  curSw: number,
  curVol: number,
  curAmpLfo: number,
  curSizeKt: number,
  curSizeOff: number,
  curOct: number,
  curSemi: number,
  curCents: number,
  curPitchLfo: number,
  curPitchKt: number,
  curVelSw: number,
  curAdsrA: number,
  curAdsrD: number,
  curAdsrS: number,
  curAdsrR: number,
  curResA: number,
  curResD: number,
  curResS: number,
  curResR: number,
  lfoOn: boolean,
  lfoDepth: number,
  lfoRate: number,
  lfoDelay: number,
  lfoWave: number,
  curShaperTimes: number[],
  curShaperLevels: number[],
  curShaperMode: number,
  parSet: number,
): void {
  const rPrefix = props.resynator === 1 ? 'R1' : 'R2';
  const pSwitch = props.resynator === 1 ? ParamIdx.R1Switch : ParamIdx.R2Switch;

  el.querySelector('#btn-close-resy-drawer')?.addEventListener('click', () => {
    props.onClose();
  });

  el.querySelector('#btn-drawer-select-model')?.addEventListener('click', () => {
    props.onSelectModel?.(props.resynator);
  });

  const swBtn = el.querySelector('#btn-resy-switch') as HTMLElement | null;
  swBtn?.addEventListener('click', () => {
    const next = !swBtn.classList.contains('active');
    swBtn.classList.toggle('active', next);
    swBtn.classList.toggle('btn-primary', next);
    swBtn.classList.toggle('btn-outline', !next);
    swBtn.textContent = `${rPrefix}: ${next ? 'ON' : 'MUTED'}`;
    WebBridge.setParam(pSwitch, next ? 1 : 0);
  });

  const lfoToggleBtn = el.querySelector('#btn-global-lfo-toggle') as HTMLElement | null;
  lfoToggleBtn?.addEventListener('click', () => {
    const next = !lfoToggleBtn.classList.contains('active');
    lfoToggleBtn.classList.toggle('active', next);
    lfoToggleBtn.classList.toggle('btn-primary', next);
    lfoToggleBtn.classList.toggle('btn-outline', !next);
    lfoToggleBtn.textContent = `LFO: ${next ? 'ACTIVE' : 'BYPASS'}`;
    WebBridge.setParam(ParamIdx.LFOSwitch, next ? 1 : 0);
  });

  const lfoWaveContainer = el.querySelector(`#${rPrefix}-lfo-wave-pills`) as HTMLElement | null;
  if (lfoWaveContainer) {
    bindPillSelector(lfoWaveContainer, (id, btn) => {
      lfoWaveContainer.querySelectorAll('.abd-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      WebBridge.setParam(ParamIdx.LFOWaveForm, parseInt(id || '0', 10));
    }, 'data-lfowave');
  }

  initResynatorKnobs(
    el,
    props,
    curOct,
    curSemi,
    curCents,
    curVol,
    curVelSw,
    curPitchKt,
    curPitchLfo,
    curAmpLfo,
    curSizeOff,
    curSizeKt,
    curAdsrA,
    curAdsrD,
    curAdsrS,
    curAdsrR,
    curResA,
    curResD,
    curResS,
    curResR,
    lfoDepth,
    lfoRate,
    lfoDelay,
    props.resynator,
  );

  const shaperMount = el.querySelector(`#${rPrefix}-shaper-mount`) as HTMLElement | null;
  if (shaperMount) {
    new MultiStageShaperPad(shaperMount, {
      label: `${rPrefix} 4L/4T SHAPER CONTOUR ([242..253])`,
      caption: '4-Level / 4-Time Dynamic Contour',
      bipolar: true,
      editable: true,
      times: curShaperTimes,
      levels: curShaperLevels,
      mode: curShaperMode,
      ...gestureForGroup([
        ParamIdx.FreeEnvTime1, ParamIdx.FreeEnvTime2, ParamIdx.FreeEnvTime3, ParamIdx.FreeEnvTime4,
        ParamIdx.FreeEnvLevel1, ParamIdx.FreeEnvLevel2, ParamIdx.FreeEnvLevel3, ParamIdx.FreeEnvLevel4,
      ]),
      onChange: (st) => {
        WebBridge.setParam(ParamIdx.FreeEnvTime1, Math.round(st.times[0] * 127));
        WebBridge.setParam(ParamIdx.FreeEnvTime2, Math.round(st.times[1] * 127));
        WebBridge.setParam(ParamIdx.FreeEnvTime3, Math.round(st.times[2] * 127));
        WebBridge.setParam(ParamIdx.FreeEnvTime4, Math.round(st.times[3] * 127));

        WebBridge.setParam(ParamIdx.FreeEnvLevel1, Math.round(st.levels[0] * 63));
        WebBridge.setParam(ParamIdx.FreeEnvLevel2, Math.round(st.levels[1] * 63));
        WebBridge.setParam(ParamIdx.FreeEnvLevel3, Math.round(st.levels[2] * 63));
        WebBridge.setParam(ParamIdx.FreeEnvLevel4, Math.round(st.levels[3] * 63));

        WebBridge.setParam(ParamIdx.TLFreeEnvMode, Math.max(0, st.mode - 1));
      },
    });
  }

  const v2ShapersMount = el.querySelector(`#${rPrefix}-v2-shapers-mount`) as HTMLElement | null;
  if (v2ShapersMount) {
    resynatorShapersPanels.set(el, new ResynatorShapersPanel(v2ShapersMount, props.resynator));
  }

  activeResynatorDrawers.set(props.resynator, el);
}
