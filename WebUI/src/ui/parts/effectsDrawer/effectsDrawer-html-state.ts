// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-html-state.ts
// Estado inicial para efectos.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';

export const buildEffectsDrawerState = () => {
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

    return {
      silverOn, curFtype, curCutoff, curReso, curFilterLfo, curFilterKt, curFilterVel,
      curFEnvA, curFEnvD, curFEnvS, curFEnvR, curFEnvMode, curFEnvDepth, curFEnvTrigVel,
      engineMode, isExpanded, curFreqEnable, curFreqAlgo, curTimeEnable, curTimeAlgo,
      curMasterOn, curDelayOn, curDelayMix, curDelayL, curDelayR, curDelayFb, curDelayDamp,
      curMasterDelayAlgo, curMasterRevAlgo, curRevOn, curRevMix, curRevRoom, curRevDecay,
      curRevDiff, curRevDamp, curRevDetune, curRevSpeed,
    };
};
