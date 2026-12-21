// ABDAxionikVS — src/ui/parts/topLcdBar/topLcdBar-menu.ts
// Construcción del árbol de menú LCD para TopLcdBar.

import { ParamIdx } from '../../../constants/paramIndices.js';
import { BLENDER_SHORT_NAMES, SLICER_MODE_NAMES, LFO_WAVE_NAMES, FILTER_CURVE_NAMES, FREQ_FX_SHORT, TIME_FX_SHORT } from './topLcdBar-constants.js';
import type { LcdMenuItem } from './topLcdBar-types.js';

export function buildMenuTree(): LcdMenuItem[] {
  return [
    {
      label: 'SOUND & GLOBAL',
      sub: [
        { label: 'VOICE LIMIT', paramIdx: ParamIdx.SoundNumVoices },
        { label: 'MASTER PAN', paramIdx: ParamIdx.SoundPan },
        { label: 'PAN KEYTRK', paramIdx: ParamIdx.SoundPanKeyTrack },
        { label: 'PITCHBEND RNG', paramIdx: ParamIdx.PitchBendRange },
        { label: 'BROWSE PRESETS', type: 'action', actionId: 'BROWSE_PRESETS' },
        { label: 'INIT SOUND', type: 'action', actionId: 'INIT_SOUND' },
      ],
    },
    {
      label: 'RESYNATOR 1',
      sub: [
        { label: 'R1 SWITCH', paramIdx: ParamIdx.R1Switch, choices: ['OFF', 'ON'] },
        { label: 'R1 MODEL SLOT', paramIdx: ParamIdx.R1ModellIndex },
        { label: 'R1 DOMAIN', paramIdx: ParamIdx.R1Type, choices: ['SPHERE', 'SCAPE'] },
        { label: 'R1 PARAM LVL', paramIdx: ParamIdx.R1ParamLevel, choices: ['L1', 'L2', 'L3'] },
        { label: 'R1 VOLUME', paramIdx: ParamIdx.R1Volume },
        { label: 'R1 OCTAVE', paramIdx: ParamIdx.R1Octave },
        { label: 'R1 SEMI', paramIdx: ParamIdx.R1Semi },
        { label: 'R1 CENTS', paramIdx: ParamIdx.R1Cents },
        { label: 'R1 L1 SPH X', paramIdx: ParamIdx.R1L1Sphere1Value },
        { label: 'R1 L1 SPH Y', paramIdx: ParamIdx.R1L1Sphere2Value },
        { label: 'R1 L1 SCP X', paramIdx: ParamIdx.R1L1Scape1Value },
        { label: 'R1 L1 SCP Y', paramIdx: ParamIdx.R1L1Scape2Value },
      ],
    },
    {
      label: 'BLENDER & SLICER',
      sub: [
        { label: 'BLENDER ALGO', paramIdx: ParamIdx.BlenderType, choices: BLENDER_SHORT_NAMES },
        { label: 'BLENDER AMT', paramIdx: ParamIdx.BlenderAmount },
        { label: 'BLD LFO DEPTH', paramIdx: ParamIdx.BlenderLfoDepth },
        { label: 'SLICER MODE', paramIdx: ParamIdx.SlicerSwitchType, choices: SLICER_MODE_NAMES },
        { label: 'SLICER RATE', paramIdx: ParamIdx.SlicerRate },
        { label: 'SLICER DEPTH', paramIdx: ParamIdx.SlicerDepth },
        { label: 'SLICER WAVE', paramIdx: ParamIdx.SlicerWaveForm, choices: LFO_WAVE_NAMES },
      ],
    },
    {
      label: 'RESYNATOR 2',
      sub: [
        { label: 'R2 SWITCH', paramIdx: ParamIdx.R2Switch, choices: ['OFF', 'ON'] },
        { label: 'R2 MODEL SLOT', paramIdx: ParamIdx.R2ModellIndex },
        { label: 'R2 DOMAIN', paramIdx: ParamIdx.R2Type, choices: ['SPHERE', 'SCAPE'] },
        { label: 'R2 PARAM LVL', paramIdx: ParamIdx.R2ParamLevel, choices: ['L1', 'L2', 'L3'] },
        { label: 'R2 VOLUME', paramIdx: ParamIdx.R2Volume },
        { label: 'R2 OCTAVE', paramIdx: ParamIdx.R2Octave },
        { label: 'R2 SEMI', paramIdx: ParamIdx.R2Semi },
        { label: 'R2 CENTS', paramIdx: ParamIdx.R2Cents },
        { label: 'R2 L1 SPH X', paramIdx: ParamIdx.R2L1Sphere1Value },
        { label: 'R2 L1 SPH Y', paramIdx: ParamIdx.R2L1Sphere2Value },
        { label: 'R2 L1 SCP X', paramIdx: ParamIdx.R2L1Scape1Value },
        { label: 'R2 L1 SCP Y', paramIdx: ParamIdx.R2L1Scape2Value },
      ],
    },
    {
      label: 'SILVER & FILTER',
      sub: [
        { label: 'SILVER SWITCH', paramIdx: ParamIdx.SilverSwitch, choices: ['OFF', 'ON'] },
        { label: 'FILTER TYPE', paramIdx: ParamIdx.FilterType, choices: FILTER_CURVE_NAMES },
        { label: 'FILTER CUTOFF', paramIdx: ParamIdx.FilterFreq },
        { label: 'FILTER RESO', paramIdx: ParamIdx.FilterReso },
        { label: 'FILT ENV DPTH', paramIdx: ParamIdx.FilterEnvDepth },
        { label: 'FREQ FX ON', paramIdx: ParamIdx.FreqFXSwitch, choices: ['OFF', 'ON'] },
        { label: 'FREQ FX ALGO', paramIdx: ParamIdx.CurFreqFX, choices: FREQ_FX_SHORT },
        { label: 'TIME FX ON', paramIdx: ParamIdx.TimeFXSwitch, choices: ['OFF', 'ON'] },
        { label: 'TIME FX ALGO', paramIdx: ParamIdx.CurTimeFX, choices: TIME_FX_SHORT },
      ],
    },
    {
      label: 'SHAPERS & LFO',
      sub: [
        { label: 'R1 AMP ATTACK', paramIdx: ParamIdx.R1AmpEnvA },
        { label: 'R1 AMP DECAY', paramIdx: ParamIdx.R1AmpEnvD },
        { label: 'R1 AMP SUSTN', paramIdx: ParamIdx.R1AmpEnvS },
        { label: 'R1 AMP RELEAS', paramIdx: ParamIdx.R1AmpEnvR },
        { label: 'R2 AMP ATTACK', paramIdx: ParamIdx.R2AmpEnvA },
        { label: 'R2 AMP DECAY', paramIdx: ParamIdx.R2AmpEnvD },
        { label: 'R2 AMP SUSTN', paramIdx: ParamIdx.R2AmpEnvS },
        { label: 'R2 AMP RELEAS', paramIdx: ParamIdx.R2AmpEnvR },
        { label: 'FILT ATTACK', paramIdx: ParamIdx.FilterEnvA },
        { label: 'FILT DECAY', paramIdx: ParamIdx.FilterEnvD },
        { label: 'FILT SUSTAIN', paramIdx: ParamIdx.FilterEnvS },
        { label: 'FILT RELEASE', paramIdx: ParamIdx.FilterEnvR },
        { label: 'LFO SWITCH', paramIdx: ParamIdx.LFOSwitch, choices: ['OFF', 'ON'] },
        { label: 'LFO WAVEFORM', paramIdx: ParamIdx.LFOWaveForm, choices: LFO_WAVE_NAMES },
        { label: 'LFO RATE', paramIdx: ParamIdx.LFORate },
        { label: 'LFO DEPTH', paramIdx: ParamIdx.LFODepth },
      ],
    },
    {
      label: 'MOD & NUKE',
      sub: [
        { label: 'NUKE KNOB 1', paramIdx: ParamIdx.Knob1R1Select },
        { label: 'NUKE KNOB 2', paramIdx: ParamIdx.Knob2R1Select },
        { label: 'NUKE KNOB 3', paramIdx: ParamIdx.Knob3R1Select },
        { label: 'NUKE KNOB 4', paramIdx: ParamIdx.Knob4R1Select },
        { label: 'MODWHL DEPTH', paramIdx: ParamIdx.ModulationScale },
        { label: 'AFTERT DEPTH', paramIdx: ParamIdx.AftertouchScale },
        { label: 'BREATH DEPTH', paramIdx: ParamIdx.BreathScale },
        { label: 'EXPRES DEPTH', paramIdx: ParamIdx.ExpressionScale },
        { label: 'OPEN MATRIX', type: 'action', actionId: 'OPEN_MATRIX' },
      ],
    },
    {
      label: 'MASTER FX',
      sub: [
        { label: 'MASTER FX ON', paramIdx: ParamIdx.SoundMFXSwitch, choices: ['OFF', 'ON'] },
        { label: 'DELAY ON', paramIdx: ParamIdx.SoundMFXDelaySwitch, choices: ['OFF', 'ON'] },
        { label: 'DELAY MIX', paramIdx: ParamIdx.SoundMFXDelayMix },
        { label: 'DELAY L TIME', paramIdx: ParamIdx.SoundMFXDelayLTime },
        { label: 'DELAY R TIME', paramIdx: ParamIdx.SoundMFXDelayRTime },
        { label: 'REVERB ON', paramIdx: ParamIdx.SoundMFXReverbSwitch, choices: ['OFF', 'ON'] },
        { label: 'REVERB MIX', paramIdx: ParamIdx.SoundMFXReverbMix },
        { label: 'REVERB DECAY', paramIdx: ParamIdx.SoundMFXRevDecayTime },
      ],
    },
  ];
}
