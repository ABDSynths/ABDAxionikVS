// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-html-gather.ts
// Recolección de parámetros y pill-selectors para EffectsDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { REVERB_ROOMS } from './effectsDrawer-constants.js';
import { pillSelectorHtml } from '@abdsynths/shared/components/pillSelector.js';

export const gatherEffectsDrawerState = (options: any) => {
  const silverOn = Math.round(WebBridge.getParam(ParamIdx.SilverSwitch, 1)) > 0;
  const curFtype = Math.round(WebBridge.getParam(ParamIdx.FilterType, 0));
  const curCutoff = Math.round(WebBridge.getParam(ParamIdx.FilterFreq, 100));
  const curReso = Math.round(WebBridge.getParam(ParamIdx.FilterReso, 20));
  const curFilterLfo = Math.round(WebBridge.getParam(ParamIdx.FilterLfoDepth, 0));
  const curFilterKt = Math.round(WebBridge.getParam(ParamIdx.FilterKeyTrack, 0));
  const curFilterVel = Math.round(WebBridge.getParam(ParamIdx.FilterCutoffVelocityDepth, 0));

  let curFEnvA = Math.round(WebBridge.getParam(ParamIdx.FilterEnvA, 10));
  let curFEnvD = Math.round(WebBridge.getParam(ParamIdx.FilterEnvD, 40));
  let curFEnvS = Math.round(WebBridge.getParam(ParamIdx.FilterEnvS, 64));
  let curFEnvR = Math.round(WebBridge.getParam(ParamIdx.FilterEnvR, 30));
  const curFEnvMode = Math.round(WebBridge.getParam(ParamIdx.FilterEnvMode, 0));
  const curFEnvDepth = Math.round(WebBridge.getParam(ParamIdx.FilterEnvDepth, 0));
  const curFEnvTrigVel = Math.round(WebBridge.getParam(ParamIdx.FilterEnvVelocityDepth, 0));

  const engineMode = (WebBridge.getUIState('engineMode') as 'classic' | 'plus' | 'expanded') || 'expanded';
  const isExpanded = engineMode === 'expanded';

  const curFreqEnable = Math.round(WebBridge.getParam(ParamIdx.FreqFXSwitch, 0)) !== 0;
  const curFreqAlgo = isExpanded
    ? Math.max(0, Math.min(7, Math.round(WebBridge.getParam(ParamIdx.Exp_FreqFXAlg, 0))))
    : Math.max(0, Math.min(4, Math.round(WebBridge.getParam(ParamIdx.CurFreqFX, 0))));

  const curTimeEnable = Math.round(WebBridge.getParam(ParamIdx.TimeFXSwitch, 0)) !== 0;
  const curTimeAlgo = isExpanded
    ? Math.max(0, Math.min(7, Math.round(WebBridge.getParam(ParamIdx.Exp_TimeFXAlg, 0))))
    : Math.max(0, Math.min(4, Math.round(WebBridge.getParam(ParamIdx.CurTimeFX, 0))));

  const curMasterOn = Math.round(WebBridge.getParam(ParamIdx.SoundMFXSwitch, 1)) > 0;
  const curDelayOn = Math.round(WebBridge.getParam(ParamIdx.SoundMFXDelaySwitch, 1)) > 0;
  const curDelayMix = Math.round(WebBridge.getParam(ParamIdx.SoundMFXDelayMix, 35));
  const curDelayL = Math.round(WebBridge.getParam(ParamIdx.SoundMFXDelayLTime, 250));
  const curDelayR = Math.round(WebBridge.getParam(ParamIdx.SoundMFXDelayRTime, 500));
  const curDelayFb = Math.round(WebBridge.getParam(ParamIdx.SoundMFXDelayFeedback, 25));
  const curDelayDamp = Math.round(WebBridge.getParam(ParamIdx.SoundMFXDelayFdbkDamp, 40));

  const curMasterDelayAlgo = isExpanded ? Math.max(0, Math.min(2, Math.round(WebBridge.getParam(ParamIdx.Exp_MasterDelayAlg, 0)))) : 0;
  const curMasterRevAlgo = isExpanded ? Math.max(0, Math.min(1, Math.round(WebBridge.getParam(ParamIdx.Exp_MasterRevAlg, 0)))) : 0;

  const curRevOn = Math.round(WebBridge.getParam(ParamIdx.SoundMFXReverbSwitch, 1)) > 0;
  const curRevMix = Math.round(WebBridge.getParam(ParamIdx.SoundMFXReverbMix, 40));
  const curRevRoom = Math.round(WebBridge.getParam(ParamIdx.SoundMFXReverbRoom, 1));
  const curRevDecay = Math.round(WebBridge.getParam(ParamIdx.SoundMFXRevDecayTime, 65));
  const curRevDiff = Math.round(WebBridge.getParam(ParamIdx.SoundMFXRevDiffusion, 80));
  const curRevDamp = Math.round(WebBridge.getParam(ParamIdx.SoundMFXRevHFDamp, 45));
  const curRevDetune = Math.round(WebBridge.getParam(ParamIdx.SoundMFXRevDetune, 20));
  const curRevSpeed = Math.round(WebBridge.getParam(ParamIdx.SoundMFXRevSpeed, 50));

  const reverbRoomItems = REVERB_ROOMS.map((r) => ({
    id: String(r.id),
    label: `${r.id}: ${r.name}`,
  }));
  const reverbRoomsHtml = pillSelectorHtml(reverbRoomItems, String(curRevRoom), {
    id: 'mfx-reverb-rooms-group',
    size: 'xs',
    attrName: 'data-room',
  });

  const viewSectionItems = [
    { id: 'filter', label: '1. Filter & Filter Env' },
    { id: 'silver', label: '2. Silver Insert FX (Freq & Time)' },
    { id: 'master', label: '3. Master Spatial FX (Delay & Reverb)' },
    { id: 'all', label: 'All Effects' },
  ];
  const viewSectionHtml = pillSelectorHtml(viewSectionItems, options.initialBlock || 'filter', {
    id: 'effects-view-section-pills',
    size: 'sm',
    attrName: 'data-view',
  });

  const filterEnvModeHtml = pillSelectorHtml(
    [
      { id: '0', label: 'Normal (One-Shot)' },
      { id: '1', label: 'Repeat (Loop)' },
    ],
    String(curFEnvMode),
    { id: 'fenv-mode-pills', size: 'xs', attrName: 'data-fenvmode' }
  );

  const filterTypeItems = [
    { id: '0', label: '0: LP 24dB' },
    { id: '1', label: '1: LP 12dB' },
    { id: '2', label: '2: LP 6dB' },
    { id: '3', label: '3: Highpass' },
    { id: '4', label: '4: Bandpass' },
  ];
  const filterTypeHtml = pillSelectorHtml(filterTypeItems, String(curFtype), {
    id: 'silver-ftype-group',
    size: 'xs',
    attrName: 'data-ftype',
  });

  const freqAlgoItems = [
    { id: '0', label: '0: 4-Band EQ + Comp' },
    { id: '1', label: '1: Distortion' },
    { id: '2', label: '2: Ring Modulator' },
    { id: '3', label: '3: Decimator' },
    { id: '4', label: '4: Spectral Warp' },
    ...(isExpanded ? [
      { id: '5', label: '5: Vocoder Bank' },
      { id: '6', label: '6: Modal Resonator' },
      { id: '7', label: '7: Mood Filter' },
    ] : []),
  ];
  const freqAlgoHtml = pillSelectorHtml(freqAlgoItems, String(curFreqAlgo), {
    id: 'silver-freqalgo-group',
    size: 'xs',
    attrName: 'data-freqalgo',
  });

  const timeAlgoItems = [
    { id: '0', label: '0: Stereo Spread' },
    { id: '1', label: '1: L/R Delay' },
    { id: '2', label: '2: Flanger' },
    { id: '3', label: '3: Phaser' },
    { id: '4', label: '4: Chorus' },
    ...(isExpanded ? [
      { id: '5', label: '5: Solina Ensemble' },
      { id: '6', label: '6: Rotary Speaker' },
      { id: '7', label: '7: Nimbus Granular' },
    ] : []),
  ];
  const timeAlgoHtml = pillSelectorHtml(timeAlgoItems, String(curTimeAlgo), {
    id: 'silver-timealgo-group',
    size: 'xs',
    attrName: 'data-timealgo',
  });

  const masterDelayAlgoItems = [
    { id: '0', label: '0: Analog Tape Echo' },
    { id: '1', label: '1: Shimmer (+1 Oct)' },
    { id: '2', label: '2: Multi-Head 3-Tap' },
  ];
  const masterDelayAlgoHtml = isExpanded ? pillSelectorHtml(masterDelayAlgoItems, String(curMasterDelayAlgo), {
    id: 'mfx-delay-algo-group',
    size: 'xs',
    attrName: 'data-mdelayalgo',
  }) : '';

  const masterRevAlgoItems = [
    { id: '0', label: '0: Householder FDN' },
    { id: '1', label: '1: Zita Studio Reverb' },
  ];
  const masterRevAlgoHtml = isExpanded ? pillSelectorHtml(masterRevAlgoItems, String(curMasterRevAlgo), {
    id: 'mfx-reverb-algo-group',
    size: 'xs',
    attrName: 'data-mrevalgo',
  }) : '';

  return { silverOn, curFtype, curCutoff, curReso, curFilterLfo, curFilterKt, curFilterVel, curFEnvA, curFEnvD, curFEnvS, curFEnvR, curFEnvMode, curFEnvDepth, curFEnvTrigVel, engineMode, isExpanded, curFreqEnable, curFreqAlgo, curTimeEnable, curTimeAlgo, curMasterOn, curDelayOn, curDelayMix, curDelayL, curDelayR, curDelayFb, curDelayDamp, curRevOn, curRevMix, curRevRoom, curRevDecay, curRevDiff, curRevDamp, curRevDetune, curRevSpeed, curMasterDelayAlgo, curMasterRevAlgo, filterEnvModeHtml, filterTypeHtml, viewSectionHtml, masterDelayAlgoHtml, masterRevAlgoHtml, freqAlgoHtml, timeAlgoHtml, reverbRoomsHtml };
};
