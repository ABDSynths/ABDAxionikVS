// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-resynator.ts
// Categoría 2: RESYNATOR (SCAPE & SPHERE) (12 parámetros).

import type { CalibrationParamDescriptor } from './calibrationContracts-types.js';

export const CALIBRATION_REGISTRY_RESYNATOR: readonly CalibrationParamDescriptor[] = [
  {
    id: 'scapeCycleSamples',
    label: 'Scape Canonical Cycle Length',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'smp',
    description:
      'Canonical number of samples per base cycle of the Scape neural oscillator when converting note frequency to phase step.',
    descriptionEs:
      'Número canónico de muestras por ciclo base del oscilador neuronal Scape al convertir frecuencia en paso de fase.',
    sourceRef: 'NeuronVoice.h:60',
    defaultValue: 100.0,
    minValue: 25.0,
    maxValue: 400.0,
    stepSize: 1.0,
  },
  {
    id: 'scapeMinPeakFloor',
    label: 'Scape Peak Normalization Floor',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'int16',
    description:
      'Minimum dynamic peak normalization floor for 16-bit .scape wavetables. Prevents +36 dB over-modulation on low-amplitude models such as #511.',
    descriptionEs:
      'Piso mínimo de normalización dinámica de pico para 16-bit .scape wavetables. Previene la sobre-modulación de +36 dB en modelos de baja amplitud como #511.',
    sourceRef: 'NeuronOscillators.h:119',
    defaultValue: 1500.0,
    minValue: 200.0,
    maxValue: 16384.0,
    stepSize: 50.0,
  },
  {
    id: 'scapeHfEmphasis',
    label: 'Scape HF Differentiator Gain',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'x',
    description:
      'First-order high-frequency emphasis differentiator coefficient in the Scape oscillator ((val - prev) * gain + val).',
    descriptionEs:
      'Coeficiente del filtro diferenciador de primer orden de énfasis de altas frecuencias canónico del Scape ((val - prev) * gain + val).',
    sourceRef: 'NeuronOscillators.h:188 (FUN_100317b0)',
    defaultValue: 2.0,
    minValue: 0.0,
    maxValue: 4.0,
    stepSize: 0.05,
  },
  {
    id: 'sphereGainMin',
    label: 'Sphere Formant Min Gain',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'x',
    description:
      'Lower formant gain bound per band in the Sphere spectral processor after bilinear X/Y interpolation.',
    descriptionEs:
      'Límite inferior de ganancia formántica por banda del procesador espectral Sphere tras la interpolación bilineal X/Y.',
    sourceRef: 'NeuronOscillators.h:312 (FUN_10031950)',
    defaultValue: 0.15,
    minValue: 0.0,
    maxValue: 0.8,
    stepSize: 0.01,
  },
  {
    id: 'sphereGainMax',
    label: 'Sphere Formant Max Gain',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'x',
    description:
      'Upper formant gain bound per band in the Sphere spectral processor to prevent resonant overload.',
    descriptionEs:
      'Límite superior de ganancia formántica por banda del procesador espectral Sphere para proteger contra saturación resonante.',
    sourceRef: 'NeuronOscillators.h:312 (FUN_10031950)',
    defaultValue: 1.25,
    minValue: 0.5,
    maxValue: 3.0,
    stepSize: 0.05,
  },
  {
    id: 'sphereBodyGainScale',
    label: 'Sphere 1024-Partial Body Scale',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'x',
    description:
      'Gain scaling factor applied when synthesizing the 1024-partial additive Sphere body table.',
    descriptionEs:
      'Factor de escala de ganancia aplicado al sintetizar la tabla de cuerpo aditivo de 1024 parciales de Sphere.',
    sourceRef: 'NeuronOscillators.h:376 (FUN_1002e750)',
    defaultValue: 0.5,
    minValue: 0.0,
    maxValue: 2.0,
    stepSize: 0.05,
  },
  {
    id: 'scapeBodyMixRatio',
    label: 'Sphere Additive Body Mix Ratio',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'ratio',
    description:
      'Mix ratio between the additive Sphere body table and the Scape waveform per layer (0.10 = 90% Scape + 10% Body).',
    descriptionEs:
      'Proporción de mezcla entre la tabla de cuerpo aditivo Sphere y la onda Scape en cada capa (0.10 = 90% Scape + 10% Body).',
    sourceRef: 'NeuronOscillators.h:491',
    defaultValue: 0.1,
    minValue: 0.0,
    maxValue: 0.5,
    stepSize: 0.01,
  },
  {
    id: 'parsetExcitationScale',
    label: 'Parset 3-Layer Excitation Scale',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'x',
    description:
      'Headroom scaling factor when summing the 3 layers (L1+L2+L3) before feeding the Parset resonator engine.',
    descriptionEs:
      'Factor de headroom al sumar la excitación de las 3 capas (L1+L2+L3) antes de alimentar el motor resonador Parset.',
    sourceRef: 'NeuronOscillators.h:1015 (FUN_1002e7a0)',
    defaultValue: 0.65,
    minValue: 0.15,
    maxValue: 1.5,
    stepSize: 0.05,
  },
  {
    id: 'layer2BaseLevel',
    label: 'Resynator Layer 2 Base Level',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'x',
    description:
      'Relative base gain level for the second harmonic layer (L2) in each Resynator (R1 and R2).',
    descriptionEs:
      'Nivel de ganancia base relativo de la segunda capa armónica (L2) en cada Resynator (R1 y R2).',
    sourceRef: 'DspEngineFacade.cpp:252',
    defaultValue: 0.85,
    minValue: 0.0,
    maxValue: 1.5,
    stepSize: 0.05,
  },
  {
    id: 'layer3BaseLevel',
    label: 'Resynator Layer 3 Base Level',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'x',
    description:
      'Relative base gain level for the third harmonic layer (L3) in each Resynator (R1 and R2).',
    descriptionEs:
      'Nivel de ganancia base relativo de la tercera capa armónica (L3) en cada Resynator (R1 y R2).',
    sourceRef: 'DspEngineFacade.cpp:259',
    defaultValue: 0.7,
    minValue: 0.0,
    maxValue: 1.5,
    stepSize: 0.05,
  },
  {
    id: 'modelSizeOffsetCents',
    label: 'Model Size Pitch Offset Span',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'cents',
    description:
      'Maximum pitch shift in cents induced by the ModelSizeOffset parameter ([32] / [112]).',
    descriptionEs:
      'Desplazamiento máximo de afinación en cents inducido por el parámetro ModelSizeOffset ([32] / [112]).',
    sourceRef: 'DspEngineFacade.cpp:298',
    defaultValue: 50.0,
    minValue: 0.0,
    maxValue: 200.0,
    stepSize: 5.0,
  },
  {
    id: 'pitchLfoMaxCents',
    label: 'Pitch LFO Vibrato Max Depth',
    category: 'RESYNATOR (SCAPE & SPHERE)',
    unit: 'cents',
    description:
      'Maximum vibrato depth in cents when the Global LFO modulates R1 or R2 pitch.',
    descriptionEs:
      'Profundidad máxima de vibrato en cents cuando el LFO global modula la afinación de R1 o R2.',
    sourceRef: 'DspEngineFacade.cpp:297',
    defaultValue: 100.0,
    minValue: 10.0,
    maxValue: 600.0,
    stepSize: 5.0,
  },
];
