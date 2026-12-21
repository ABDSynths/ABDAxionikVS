// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-shapers.ts
// Categoría 4: SHAPERS & ENVELOPES (7 parámetros).

import type { CalibrationParamDescriptor } from './calibrationContracts-types.js';

export const CALIBRATION_REGISTRY_SHAPERS: readonly CalibrationParamDescriptor[] = [
  {
    id: 'envMaxTimeSeconds',
    label: 'ADSR Max Stage Duration',
    category: 'SHAPERS & ENVELOPES',
    unit: 's',
    description:
      'Maximum duration in seconds of an ADSR stage when its normalized parameter reaches 1.0 (882,000 samples at 44.1 kHz).',
    descriptionEs:
      'Duración máxima en segundos de una etapa ADSR cuando el parámetro normalizado alcanza 1.0 (882,000 muestras a 44.1 kHz).',
    sourceRef: 'DspNeuronEnvelope.h:69 (FUN_10040550)',
    defaultValue: 20.0,
    minValue: 2.0,
    maxValue: 60.0,
    stepSize: 1.0,
  },
  {
    id: 'envDecayExpRate',
    label: 'ADSR Decay RC Time Constant',
    category: 'SHAPERS & ENVELOPES',
    unit: 'RC',
    description:
      'Exponential RC discharge curvature constant during the Decay stage: exp(-RC / decaySamples).',
    descriptionEs:
      'Constante exponencial de descarga del circuito RC en la etapa Decay: exp(-RC / decaySamples).',
    sourceRef: 'DspNeuronEnvelope.h:182',
    defaultValue: 3.5,
    minValue: 1.0,
    maxValue: 8.0,
    stepSize: 0.1,
  },
  {
    id: 'envReleaseExpRate',
    label: 'ADSR Release RC Time Constant',
    category: 'SHAPERS & ENVELOPES',
    unit: 'RC',
    description:
      'Exponential falloff constant during the Release stage (4.6 corresponds to -60 dB attenuation at completion).',
    descriptionEs:
      'Constante exponencial de caída en la etapa Release (4.6 corresponde a una atenuación de -60 dB al completar el tiempo).',
    sourceRef: 'DspNeuronEnvelope.h:185',
    defaultValue: 4.6,
    minValue: 1.0,
    maxValue: 10.0,
    stepSize: 0.1,
  },
  {
    id: 'envSilenceThreshold',
    label: 'Voice Silence Cutoff Floor',
    category: 'SHAPERS & ENVELOPES',
    unit: 'lvl',
    description:
      'Amplitude threshold below which the Release stage finishes and the polyphonic voice is freed to save CPU.',
    descriptionEs:
      'Umbral de amplitud por debajo del cual se da por finalizada la etapa Release y se libera la voz para ahorrar CPU.',
    sourceRef: 'DspNeuronEnvelope.h:154',
    defaultValue: 0.0005,
    minValue: 0.0001,
    maxValue: 0.01,
    stepSize: 0.0001,
  },
  {
    id: 'freeEnvCoordModScale',
    label: 'FreeEnv Scape/Sphere Depth',
    category: 'SHAPERS & ENVELOPES',
    unit: 'x',
    description:
      'Modulation scaling applied to Scape and Sphere X/Y coordinates by the free 4L/4T envelope.',
    descriptionEs:
      'Escala de modulación aplicada sobre las coordenadas X/Y de Scape y Sphere por la envolvente libre 4L/4T.',
    sourceRef: 'NeuronVoice.h:189',
    defaultValue: 0.35,
    minValue: 0.05,
    maxValue: 1.0,
    stepSize: 0.05,
  },
  {
    id: 'freeEnvPitchSemitones',
    label: 'FreeEnv Pitch Mod Span',
    category: 'SHAPERS & ENVELOPES',
    unit: 'st',
    description:
      'Maximum pitch modulation range in semitones when the free 4L/4T envelope is routed to Resynator pitch.',
    descriptionEs:
      'Rango máximo en semitonos cuando la envolvente libre 4L/4T se asigna a la afinación del Resynator.',
    sourceRef: 'NeuronVoice.h:222',
    defaultValue: 12.0,
    minValue: 1.0,
    maxValue: 36.0,
    stepSize: 1.0,
  },
];
