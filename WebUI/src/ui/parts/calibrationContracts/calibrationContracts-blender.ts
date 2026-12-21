// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-blender.ts
// Categoría 3: BLENDER & SLICER (7 parámetros).

import type { CalibrationParamDescriptor } from './calibrationContracts-types.js';

export const CALIBRATION_REGISTRY_BLENDER: readonly CalibrationParamDescriptor[] = [
  {
    id: 'crossmorphIntermodGain',
    label: 'Crossmorph Intermod Gain',
    category: 'BLENDER & SLICER',
    unit: 'x',
    description:
      'Non-linear harmonic intermodulation coefficient (R1 * R2) in the Blender Crossmorph algorithm (Mode 3).',
    descriptionEs:
      'Coeficiente de intermodulación armónica no lineal (R1 * R2) en el algoritmo Blender Crossmorph (Modo 3).',
    sourceRef: 'NeuronVoice.h:253',
    defaultValue: 0.25,
    minValue: 0.0,
    maxValue: 1.0,
    stepSize: 0.05,
  },
  {
    id: 'intermorphSineGain',
    label: 'Intermorph Sine Folder Gain',
    category: 'BLENDER & SLICER',
    unit: 'x',
    description:
      'Differential sine wavefolding gain sin((R1 - R2) * pi) in the Blender Intermorph algorithm (Mode 4).',
    descriptionEs:
      'Ganancia de plegado diferencial senoidal sin((R1 - R2) * pi) en el algoritmo Blender Intermorph (Modo 4).',
    sourceRef: 'NeuronVoice.h:256',
    defaultValue: 0.35,
    minValue: 0.0,
    maxValue: 1.0,
    stepSize: 0.05,
  },
  {
    id: 'dynTranssphereEnvSens',
    label: 'Dyn Transsphere Env Sensitivity',
    category: 'BLENDER & SLICER',
    unit: 'x',
    description:
      'Sensitivity of the spectral cross-synthesis balance to the instantaneous envelope level in Dyn Transsphere (Mode 5).',
    descriptionEs:
      'Sensibilidad del balance espectral al nivel instantáneo de envolvente en Dyn Transsphere (Modo 5).',
    sourceRef: 'NeuronVoice.h:259',
    defaultValue: 0.4,
    minValue: 0.0,
    maxValue: 1.0,
    stepSize: 0.05,
  },
  {
    id: 'dynCrossmorphIntermod',
    label: 'Dyn Crossmorph Env Intermod',
    category: 'BLENDER & SLICER',
    unit: 'x',
    description:
      'Envelope-governed intermodulation gain in the Blender Dyn Crossmorph mode (Mode 6).',
    descriptionEs:
      'Ganancia de intermodulación gobernada por la envolvente de amplitud en el modo Dyn Crossmorph (Modo 6).',
    sourceRef: 'NeuronVoice.h:265',
    defaultValue: 0.3,
    minValue: 0.0,
    maxValue: 1.0,
    stepSize: 0.05,
  },
  {
    id: 'ringBlendGain',
    label: 'Ring Blend Modulation Gain',
    category: 'BLENDER & SLICER',
    unit: 'x',
    description:
      'Ring modulation product gain (R1 * R2) in the Blender Ring Blend mode (Mode 9).',
    descriptionEs:
      'Ganancia del producto de modulación en anillo (R1 * R2) en el modo Blender Ring Blend (Modo 9).',
    sourceRef: 'NeuronVoice.h:279',
    defaultValue: 2.2,
    minValue: 0.5,
    maxValue: 5.0,
    stepSize: 0.1,
  },
  {
    id: 'slicerMaxDelaySamples',
    label: '3D Slicer Max Comb Delay',
    category: 'BLENDER & SLICER',
    unit: 'smp',
    description:
      'Maximum stereo comb delay in samples for the Global 3D Slicer (_DAT_1030b3c4 in FUN_100295d0).',
    descriptionEs:
      'Retardo máximo en muestras de la línea de peine estéreo del Slicer 3D Global (_DAT_1030b3c4 en FUN_100295d0).',
    sourceRef: 'DspNeuronMasterFX.h:88 (FUN_100295d0)',
    defaultValue: 2500.0,
    minValue: 250.0,
    maxValue: 4000.0,
    stepSize: 50.0,
  },
];
