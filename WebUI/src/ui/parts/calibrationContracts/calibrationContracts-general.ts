// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-general.ts
// Categoría 1: GENERAL & ENGINE (7 parámetros).

import type { CalibrationParamDescriptor } from './calibrationContracts-types.js';

export const CALIBRATION_REGISTRY_GENERAL: readonly CalibrationParamDescriptor[] = [
  {
    id: 'masterVolume',
    label: 'Master Output Gain',
    category: 'GENERAL & ENGINE',
    unit: 'x',
    description:
      'Pre-limiter master output gain. Adjusts the global nominal output level to preserve headroom and NeuronVS parity.',
    descriptionEs:
      'Ganancia maestra de salida previa al limitador final del motor. Ajusta el nivel nominal de salida global para preservar el margen dinámico de paridad con NeuronVS.',
    sourceRef: 'DspEngineFacade.h:176',
    defaultValue: 0.85,
    minValue: 0.1,
    maxValue: 2.0,
    stepSize: 0.01,
  },
  {
    id: 'antiPopRampMs',
    label: 'Anti-Pop Crossfade Ramp',
    category: 'GENERAL & ENGINE',
    unit: 'ms',
    description:
      'Linear anti-click fade-in ramp duration when switching presets or neural models (Stephan Bernsee Mac v1.56 fix).',
    descriptionEs:
      'Tiempo de rampa lineal anti-clicks al cambiar de preset o modelo neuronal (corrección de la versión Mac v1.56 de Stephan Bernsee).',
    sourceRef: 'DspTypes.h:18',
    defaultValue: 2.0,
    minValue: 0.0,
    maxValue: 25.0,
    stepSize: 0.5,
  },
  {
    id: 'a4ReferenceHz',
    label: 'Master A4 Tuning Reference',
    category: 'GENERAL & ENGINE',
    unit: 'Hz',
    description:
      'Reference frequency for MIDI note 69 (A4) used when computing the phase increment across all polyphonic voices.',
    descriptionEs:
      'Frecuencia de referencia para la nota MIDI 69 (La4) en el cálculo de paso de fase de todas las voces polifónicas.',
    sourceRef: 'NeuronVoice.h:58',
    defaultValue: 440.0,
    minValue: 415.0,
    maxValue: 466.0,
    stepSize: 0.5,
  },
  {
    id: 'maxPolyphonyVoices',
    label: 'Max Active Polyphony',
    category: 'GENERAL & ENGINE',
    unit: 'voices',
    description:
      'Maximum ceiling of simultaneous active voices before applying oldest-note voice stealing.',
    descriptionEs:
      'Techo máximo de voces simultáneas activas antes de aplicar robo de voz (voice stealing) a la nota más antigua.',
    sourceRef: 'DspEngineFacade.cpp:185',
    defaultValue: 12,
    minValue: 1,
    maxValue: 16,
    stepSize: 1,
    isInteger: true,
  },
  {
    id: 'oracleClipToZeroMode',
    label: 'Oracle Clip-To-Zero Mode',
    category: 'GENERAL & ENGINE',
    unit: 'mode',
    description:
      'Output bus clipping mode: 0 = musical clean clamp [-1..+1], 1 = legacy 0x1000bc40 behavior (zeros out samples exceeding +/-1.0).',
    descriptionEs:
      'Modo de recorte del bus de salida: 0 = saturación limpia [-1..+1], 1 = comportamiento legado 0x1000bc40 (anula a 0.0 las muestras que superan +/-1.0).',
    sourceRef: 'NeuronBlockPump.h:103',
    defaultValue: 0,
    minValue: 0,
    maxValue: 1,
    stepSize: 1,
    isInteger: true,
  },
  {
    id: 'lfoMinRateHz',
    label: 'Global LFO Min Frequency',
    category: 'GENERAL & ENGINE',
    unit: 'Hz',
    description:
      'Minimum oscillation frequency when the Global LFO Rate control is set to minimum (0).',
    descriptionEs:
      'Frecuencia mínima de oscilación cuando el control de velocidad (Rate) del LFO global está al mínimo (0).',
    sourceRef: 'DspEngineFacade.cpp:215',
    defaultValue: 0.05,
    minValue: 0.01,
    maxValue: 1.0,
    stepSize: 0.01,
  },
  {
    id: 'lfoMaxRateSpanHz',
    label: 'Global LFO Max Frequency Span',
    category: 'GENERAL & ENGINE',
    unit: 'Hz',
    description:
      'Maximum frequency excursion range of the Global LFO when the Rate control is at maximum.',
    descriptionEs:
      'Rango máximo de excursión de frecuencia del LFO global cuando el control Rate está al máximo.',
    sourceRef: 'DspEngineFacade.cpp:215',
    defaultValue: 24.95,
    minValue: 5.0,
    maxValue: 80.0,
    stepSize: 0.05,
  },
];
