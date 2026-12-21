// ABDAxionikVS — src/ui/parts/resynatorDrawer/resynator-drawer-html.ts
// Generación de HTML del ResynatorDrawer.

import { ICONS } from '../../../ui/icons.js';
import { pillSelectorHtml } from '@abdsynths/shared/components/pillSelector.js';
import { LFO_WAVEFORM_ITEMS, PARAM_SET_NAMES, parameterSetCaption } from './resynator-drawer-state.js';
import type { ResynatorDrawerProps } from './resynator-drawer-state.js';

export function buildResynatorDrawerHtml(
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
): string {
  const rPrefix = props.resynator === 1 ? 'R1' : 'R2';

  const parsetHtml = `
    <div id="${rPrefix}-parset-pills" style="display: flex; flex-wrap: wrap; gap: 4px;" role="list" aria-label="${rPrefix} Parameter Set ${parSet >= 0 ? parSet : 'desconocido'}">
      ${PARAM_SET_NAMES.map((name, idx) => `<span class="abd-pill${idx === parSet ? ' active' : ''}" role="listitem" style="cursor: default;" title="Parameter Set ${idx}: ${name}">${idx}: ${name}</span>`).join('')}
    </div>
  `;

  const lfoWaveHtml = pillSelectorHtml(LFO_WAVEFORM_ITEMS, String(lfoWave), {
    id: `${rPrefix}-lfo-wave-pills`,
    size: 'xs',
    attrName: 'data-lfowave',
  });

  const octText = (octRaw: number) => {
    const oct = octRaw - 2;
    return `${oct >= 0 ? '+' : ''}${oct} Oct`;
  };

  const renderKnobCell = (mountId: string, valId: string, initialText: string | number, label: string) => `
    <div class="synth-knob-cell">
      <div id="${mountId}"></div>
      <span class="synth-knob-num stat-num" id="${valId}">${initialText}</span>
      <span class="synth-knob-title">${label}</span>
    </div>
  `;

  return `
    <div class="drawer-header ndb-modal-header">
      <div class="drawer-title ndb-header-title">
        <span class="drawer-icon">${ICONS.wave}</span>
        <span class="ndb-title-text">${rPrefix} EXPANDED CONTROLS</span>
        <button type="button" class="btn btn-xs btn-outline ndb-badge" id="btn-drawer-select-model" title="Select / Change Model for ${rPrefix}">
          Model: <strong id="${rPrefix}-resy-model-name">${props.modelName}</strong>
        </button>
      </div>
      <div class="drawer-header-actions" style="display: flex; align-items: center; gap: var(--space-2);">
        <button type="button" class="btn btn-xs ${curSw ? 'btn-primary active' : 'btn-outline'}" id="btn-resy-switch">
          ${rPrefix}: ${curSw ? 'ON' : 'MUTED'}
        </button>
        <button type="button" class="btn btn-close-drawer ndb-close-btn" id="btn-close-resy-drawer" title="Close (Esc)">${ICONS.close}</button>
      </div>
    </div>

    <div class="drawer-scrollable-content" style="flex: 1; padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-4); overflow-y: auto;">
      <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-2);">
        <div id="${rPrefix}-parset-caption" class="panel-caption" style="color: var(--color-accent); font-weight: 700;">${parameterSetCaption(parSet)}</div>
        <div style="font-size: 11px; color: var(--color-text-muted);">Algoritmo de resíntesis con el que Modelmaker analizó el modelo. Se fija en el análisis (10 sets) y no se edita en el motor.</div>
        ${parsetHtml}
      </div>

      <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">TUNING, MODEL SIZE, LEVEL & VELOCITY ZONE SWITCH</div>
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--space-3); justify-items: center;">
          ${renderKnobCell(`${rPrefix}-oct-m`, `${rPrefix}-oct-v`, octText(curOct), `OCTAVE [${props.resynator === 1 ? 33 : 113}]`)}
          ${renderKnobCell(`${rPrefix}-semi-m`, `${rPrefix}-semi-v`, curSemi, `SEMITONES [${props.resynator === 1 ? 34 : 114}]`)}
          ${renderKnobCell(`${rPrefix}-cents-m`, `${rPrefix}-cents-v`, curCents, `FINE CENTS [${props.resynator === 1 ? 35 : 115}]`)}
          ${renderKnobCell(`${rPrefix}-vol-m`, `${rPrefix}-vol-v`, curVol, `VOLUME [${props.resynator === 1 ? 27 : 107}]`)}
          ${renderKnobCell(`${rPrefix}-vsw-m`, `${rPrefix}-vsw-v`, curVelSw, `VEL SWITCH [${props.resynator === 1 ? 41 : 121}]`)}
        </div>
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--space-3); justify-items: center; padding-top: var(--space-2); border-top: 1px solid var(--color-panel-border-dim);">
          ${renderKnobCell(`${rPrefix}-pkt-m`, `${rPrefix}-pkt-v`, curPitchKt, `PITCH KEYTRK [${props.resynator === 1 ? 37 : 117}]`)}
          ${renderKnobCell(`${rPrefix}-plfo-m`, `${rPrefix}-plfo-v`, curPitchLfo, `PITCH LFO [${props.resynator === 1 ? 36 : 116}]`)}
          ${renderKnobCell(`${rPrefix}-alfo-m`, `${rPrefix}-alfo-v`, curAmpLfo, `AMP LFO [${props.resynator === 1 ? 28 : 108}]`)}
          ${renderKnobCell(`${rPrefix}-szoff-m`, `${rPrefix}-szoff-v`, curSizeOff, `SIZE OFFSET [${props.resynator === 1 ? 32 : 112}]`)}
          ${renderKnobCell(`${rPrefix}-szkt-m`, `${rPrefix}-szkt-v`, curSizeKt, `SIZE KEYTRK [${props.resynator === 1 ? 31 : 111}]`)}
        </div>
      </div>

      <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
        <div class="panel-caption" style="color: var(--color-accent); font-weight: 700;">AMPLITUDE ADSR ([${props.resynator === 1 ? 200 : 230}..${props.resynator === 1 ? 203 : 233}]) & RESONATOR ADSR ([${props.resynator === 1 ? 182 : 212}..${props.resynator === 1 ? 185 : 215}])</div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-2); justify-items: center;">
          ${renderKnobCell(`${rPrefix}-amp-a-m`, `${rPrefix}-amp-a-v`, curAdsrA, `AMP A [${props.resynator === 1 ? 200 : 230}]`)}
          ${renderKnobCell(`${rPrefix}-amp-d-m`, `${rPrefix}-amp-d-v`, curAdsrD, `AMP D [${props.resynator === 1 ? 201 : 231}]`)}
          ${renderKnobCell(`${rPrefix}-amp-s-m`, `${rPrefix}-amp-s-v`, curAdsrS, `AMP S [${props.resynator === 1 ? 202 : 232}]`)}
          ${renderKnobCell(`${rPrefix}-amp-r-m`, `${rPrefix}-amp-r-v`, curAdsrR, `AMP R [${props.resynator === 1 ? 203 : 233}]`)}
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-2); justify-items: center; padding-top: var(--space-2); border-top: 1px solid var(--color-panel-border-dim);">
          ${renderKnobCell(`${rPrefix}-res-a-m`, `${rPrefix}-res-a-v`, curResA, `RES A [${props.resynator === 1 ? 182 : 212}]`)}
          ${renderKnobCell(`${rPrefix}-res-d-m`, `${rPrefix}-res-d-v`, curResD, `RES D [${props.resynator === 1 ? 183 : 213}]`)}
          ${renderKnobCell(`${rPrefix}-res-s-m`, `${rPrefix}-res-s-v`, curResS, `RES S [${props.resynator === 1 ? 184 : 214}]`)}
          ${renderKnobCell(`${rPrefix}-res-r-m`, `${rPrefix}-res-r-v`, curResR, `RES R [${props.resynator === 1 ? 185 : 215}]`)}
        </div>
      </div>

      <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="panel-caption" style="color: var(--color-accent); font-weight: 700;">GLOBAL MODULATION LFO ([256..260])</span>
          <button type="button" class="btn btn-xs ${lfoOn ? 'btn-primary active' : 'btn-outline'}" id="btn-global-lfo-toggle">
            LFO: ${lfoOn ? 'ACTIVE' : 'BYPASS'}
          </button>
        </div>
        ${lfoWaveHtml}
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3); justify-items: center; padding-top: var(--space-1);">
          ${renderKnobCell('glfo-d-m', 'glfo-d-v', lfoDepth, 'DEPTH [257]')}
          ${renderKnobCell('glfo-r-m', 'glfo-r-v', lfoRate, 'RATE [258]')}
          ${renderKnobCell('glfo-dl-m', 'glfo-dl-v', lfoDelay, 'DELAY [259]')}
        </div>
      </div>

      <div id="${rPrefix}-shaper-mount"></div>
      <div id="${rPrefix}-v2-shapers-mount"></div>
    </div>
  `;
}
