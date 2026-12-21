// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-html-main.ts
// Ensamblado del HTML del EffectsDrawer (root element + innerHTML).

import { ICONS } from '../../../ui/icons.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { renderKnobCell } from './effectsDrawer-html.js';
import { renderFilterBlockHtml } from './effectsDrawer-html-block-filter.js';
import { REVERB_ROOMS } from './effectsDrawer-constants.js';
import { gatherEffectsDrawerState } from './effectsDrawer-html-gather.js';

export const buildEffectsDrawerHtml = (options: any): string => {
  const { silverOn, curFtype, curCutoff, curReso, curFilterLfo, curFilterKt, curFilterVel, curFEnvA, curFEnvD, curFEnvS, curFEnvR, curFEnvMode, curFEnvDepth, curFEnvTrigVel, engineMode, isExpanded, curFreqEnable, curFreqAlgo, curTimeEnable, curTimeAlgo, curMasterOn, curDelayOn, curDelayMix, curDelayL, curDelayR, curDelayFb, curDelayDamp, curRevOn, curRevMix, curRevRoom, curRevDecay, curRevDiff, curRevDamp, curRevDetune, curRevSpeed, curMasterDelayAlgo, curMasterRevAlgo, filterEnvModeHtml, filterTypeHtml, viewSectionHtml, masterDelayAlgoHtml, masterRevAlgoHtml, freqAlgoHtml, timeAlgoHtml, reverbRoomsHtml } = gatherEffectsDrawerState(options);
  return `
    <div class="drawer-header ndb-modal-header" style="flex-wrap: wrap; gap: var(--space-2);">
      <div class="drawer-title ndb-header-title" style="flex: 1; min-width: 240px;">
        <span class="drawer-icon">${ICONS.fx}</span>
        <span class="ndb-title-text">EFFECTS RACK (SILVER & MASTER)</span>
        <span class="panel-badge ndb-badge">[271..444]</span>
      </div>
      <div class="drawer-header-actions" style="display: flex; align-items: center; gap: var(--space-2);">
        <button type="button" class="btn btn-xs ${silverOn ? 'btn-primary active' : 'btn-outline'}" id="btn-silver-master-switch" title="Silver Rack Switch [271]">
          SILVER: ${silverOn ? 'ON' : 'BYPASS'}
        </button>
        <button type="button" class="btn btn-xs ${curMasterOn ? 'btn-primary active' : 'btn-outline'}" id="btn-mfx-master-switch" title="SoundMFXSwitch [430]">
          MASTER: ${curMasterOn ? 'ON' : 'BYPASS'}
        </button>
        <button type="button" class="btn btn-close-drawer ndb-close-btn" id="btn-close-effects-drawer" title="Close (Esc)">${ICONS.close}</button>
      </div>
    </div>

    <!-- Quick Section Anchor Bar -->
    <div style="display: flex; gap: var(--space-2); padding: var(--space-2) var(--space-4); background: var(--color-panel-header); border-bottom: 1px solid var(--color-panel-border-dim); align-items: center;">
      <span class="hud-label" style="font-size: 10px; margin-right: 4px;">VIEW SECTION:</span>
      ${viewSectionHtml}
    </div>

    <div class="drawer-scrollable-content" id="effects-scroll-body" style="flex: 1; overflow-y: auto; padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-4);">
      <!-- BLOQUE 1: MULTIMODE FILTER & FILTER ADSR [273..278, 355..361] -->
      <div id="block-filter-fx" style="display: flex; flex-direction: column; gap: var(--space-3);">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--color-accent-dim); padding-bottom: var(--space-1);">
          <div style="display: flex; align-items: center; gap: var(--space-2);">
            <span class="panel-badge" style="background: var(--color-accent); color: var(--color-bg-base);">SHAPER 3 / FILTER</span>
            <span class="panel-caption" style="font-weight: 700; color: var(--color-accent); font-size: var(--text-sm);">SILVER 24dB MULTIMODE FILTER & ENVELOPE ([273..278, 355..361])</span>
          </div>
          <span class="hud-label" style="font-size: 11px;">FILTER STAGE</span>
        </div>

        ${renderFilterBlockHtml(
          curFtype,
          curCutoff,
          curReso,
          curFilterLfo,
          curFilterKt,
          curFilterVel,
          curFEnvA,
          curFEnvD,
          curFEnvS,
          curFEnvR,
          curFEnvMode,
          curFEnvDepth,
          curFEnvTrigVel,
          filterEnvModeHtml,
          filterTypeHtml
        )}
      </div>

      <!-- BLOQUE 2: SILVER INSERT MULTI-FX RACK [281..354] -->
      <div id="block-silver-fx" style="display: flex; flex-direction: column; gap: var(--space-2);">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--color-accent-dim); padding-bottom: var(--space-1);">
          <div style="display: flex; align-items: center; gap: var(--space-2);">
            <span class="panel-badge" style="background: var(--color-accent); color: var(--color-bg-base);">SILVER RACK</span>
            <span class="panel-caption" style="font-weight: 700; color: var(--color-accent); font-size: var(--text-sm);">SILVER INSERT MULTI-EFFECTS ([281..354])</span>
          </div>
          <button type="button" class="btn btn-xs ${curFreqEnable ? 'btn-primary active' : 'btn-outline'}" id="btn-freqfx-bypass">
            ${curFreqEnable ? 'Active' : 'Bypass'}
          </button>
        </div>
        ${freqAlgoHtml}
        <div id="freqfx-subpanel"></div>

        <!-- L3: Time & Modulation FX ([327..354]) -->
        <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: var(--space-2);">
              <span class="panel-badge">TIME & MOD</span>
              <span class="panel-caption" style="color: var(--color-accent); font-weight: 700;">L3: TIME & MODULATION FX ([327..354])</span>
            </div>
            <button type="button" class="btn btn-xs ${curTimeEnable ? 'btn-primary active' : 'btn-outline'}" id="btn-timefx-bypass">
              ${curTimeEnable ? 'Active' : 'Bypass'}
            </button>
          </div>
          ${timeAlgoHtml}
          <div id="timefx-subpanel"></div>
        </div>
      </div>

      <!-- BLOQUE 3: MASTER FX & SPATIAL RACK [430..444] -->
      <div id="block-master-fx" style="display: flex; flex-direction: column; gap: var(--space-2); margin-top: var(--space-2);">

        <!-- Master Stereo Delay [431..436] -->
        <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: var(--space-2);">
              <span class="panel-badge">STEREO DELAY</span>
              <span class="panel-caption">Master Stereo Delay [431..436]</span>
            </div>
            <button type="button" class="btn btn-xs ${curDelayOn ? 'btn-primary active' : 'btn-outline'}" id="btn-freqfx-bypass">
              ${curDelayOn ? 'Active' : 'Bypass'}
            </button>
          </div>
          ${masterDelayAlgoHtml}
          <div style="display: grid; grid-template-columns: repeat(5, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
            ${renderKnobCell('mfx-delay-mix-mount', 'mfx-delay-mix-val', curDelayMix, undefined, ParamIdx.SoundMFXDelayMix)}
            ${renderKnobCell('mfx-delay-fb-mount', 'mfx-delay-fb-val', curDelayFb, undefined, ParamIdx.SoundMFXDelayFeedback)}
            ${renderKnobCell('mfx-delay-ltime-mount', 'mfx-delay-ltime-val', curDelayL, 'ms', ParamIdx.SoundMFXDelayLTime)}
            ${renderKnobCell('mfx-delay-rtime-mount', 'mfx-delay-rtime-val', curDelayR, 'ms', ParamIdx.SoundMFXDelayRTime)}
            ${renderKnobCell('mfx-delay-damp-mount', 'mfx-delay-damp-val', curDelayDamp, undefined, ParamIdx.SoundMFXDelayFdbkDamp)}
          </div>
        </div>

        <!-- Master Reverb [437..444] -->
        <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: var(--space-2);">
              <span class="panel-badge">MASTER REVERB</span>
              <span class="panel-caption">ABDeep Schroeder + 8x8 Householder FDN [437..444]</span>
            </div>
            <button type="button" class="btn btn-xs ${curRevOn ? 'btn-primary active' : 'btn-outline'}" id="btn-freqfx-bypass">
              ${curRevOn ? 'Active' : 'Bypass'}
            </button>
          </div>
          ${masterRevAlgoHtml}
          <div style="display: flex; gap: 4px; flex-wrap: wrap;">
            ${reverbRoomsHtml}
          </div>

          <div style="display: grid; grid-template-columns: repeat(6, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
            ${renderKnobCell('mfx-rev-mix-mount', 'mfx-rev-mix-val', curRevMix, undefined, ParamIdx.SoundMFXReverbMix)}
            ${renderKnobCell('mfx-rev-decay-mount', 'mfx-rev-decay-val', curRevDecay, undefined, ParamIdx.SoundMFXRevDecayTime)}
            ${renderKnobCell('mfx-rev-diff-mount', 'mfx-rev-diff-val', curRevDiff, undefined, ParamIdx.SoundMFXRevDiffusion)}
            ${renderKnobCell('mfx-rev-damp-mount', 'mfx-rev-damp-val', curRevDamp, undefined, ParamIdx.SoundMFXRevHFDamp)}
            ${renderKnobCell('mfx-rev-detune-mount', 'mfx-rev-detune-val', curRevDetune, undefined, ParamIdx.SoundMFXRevDetune)}
            ${renderKnobCell('mfx-rev-speed-mount', 'mfx-rev-speed-val', curRevSpeed, undefined, ParamIdx.SoundMFXRevSpeed)}
          </div>
        </div>

        <!-- Expanded Master FX Macros [475..478] -->
        ${isExpanded ? `
          <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <div style="display: flex; align-items: center; gap: var(--space-2);">
                <span class="panel-badge" style="background: var(--color-accent); color: var(--color-bg-base);">EXPANDED MASTER</span>
                <span class="panel-caption" style="color: var(--color-accent); font-weight: 700;">SHIMMER / MULTI-HEAD & ZITA MACROS ([475..478])</span>
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); justify-items: center; align-items: start; gap: var(--space-2); padding: var(--space-2) 0;">
              ${renderKnobCell('mfx-exp-m1-mount', 'mfx-exp-m1-val', Math.round(WebBridge.getParam(ParamIdx.Exp_MasterFXMacro1, 64)), undefined, ParamIdx.Exp_MasterFXMacro1)}
              ${renderKnobCell('mfx-exp-m2-mount', 'mfx-exp-m2-val', Math.round(WebBridge.getParam(ParamIdx.Exp_MasterFXMacro2, 64)), undefined, ParamIdx.Exp_MasterFXMacro2)}
              ${renderKnobCell('mfx-exp-m3-mount', 'mfx-exp-m3-val', Math.round(WebBridge.getParam(ParamIdx.Exp_MasterFXMacro3, 64)), undefined, ParamIdx.Exp_MasterFXMacro3)}
              ${renderKnobCell('mfx-exp-m4-mount', 'mfx-exp-m4-val', Math.round(WebBridge.getParam(ParamIdx.Exp_MasterFXMacro4, 64)), undefined, ParamIdx.Exp_MasterFXMacro4)}
            </div>
          </div>
        </div>
        ` : ''}
      </div>
    `;
};
