// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-silver.ts
// Categoría 5: SILVER FILTER (6 parámetros).

import type { CalibrationParamDescriptor } from './calibrationContracts-types.js';

export const CALIBRATION_REGISTRY_SILVER: readonly CalibrationParamDescriptor[] = [
  {
    id: 'filterMinCutoffHz',
    label: 'Silver Filter Min Cutoff',
    category: 'SILVER FILTER',
    unit: 'Hz',
    description:
      'Minimum base cutoff frequency of the Silver multimode filter when the Cutoff control is at zero.',
    descriptionEs:
      'Frecuencia de corte base mínima del filtro multifunción Silver cuando el control Cutoff está al mínimo.',
    sourceRef: 'DspEngineFacade.cpp:462',
    defaultValue: 20.0,
    minValue: 5.0,
    maxValue: 100.0,
    stepSize: 1.0,
  },
  {
    id: 'filterCutoffExpRatio',
    label: 'Silver Filter Sweep Ratio',
    category: 'SILVER FILTER',
    unit: 'ratio',
    description:
      'Exponential frequency sweep factor of the Silver filter (fc = minHz * ratio^norm).',
    descriptionEs:
      'Factor exponencial del barrido de frecuencia del filtro Silver (fc = minHz * ratio^norm).',
    sourceRef: 'DspNeuronSilverFilter.h:84 (FUN_10021c90)',
    defaultValue: 900.0,
    minValue: 100.0,
    maxValue: 1100.0,
    stepSize: 10.0,
  },
  {
    id: 'filterMaxResonance',
    label: 'Silver Filter Resonance Ceiling',
    category: 'SILVER FILTER',
    unit: 'Q',
    description:
      'Resonance safety ceiling of the Silver filter to prevent runaway self-oscillation at maximum Q.',
    descriptionEs:
      'Techo de seguridad de resonancia del filtro Silver para prevenir auto-oscilación descontrolada en Q máximo.',
    sourceRef: 'DspEngineFacade.cpp:467',
    defaultValue: 0.95,
    minValue: 0.5,
    maxValue: 1.0,
    stepSize: 0.01,
  },
  {
    id: 'filterLp24FeedbackK',
    label: '24dB Ladder Feedback Coeff K',
    category: 'SILVER FILTER',
    unit: 'K',
    description:
      'Polynomial resonance feedback constant K of the 5-pole 24dB Low-Pass ladder (_DAT_1030a054).',
    descriptionEs:
      'Constante polinómica K de realimentación resonante de la escalera de 5 polos 24dB LP (_DAT_1030a054).',
    sourceRef: 'DspNeuronSilverFilter.h:192',
    defaultValue: 2.208,
    minValue: 1.0,
    maxValue: 3.2,
    stepSize: 0.001,
  },
  {
    id: 'filterLp24PoleGain',
    label: '24dB Ladder Cascade Gain',
    category: 'SILVER FILTER',
    unit: 'x',
    description:
      'Cascade slope multiplier for the 5-pole 24dB Low-Pass ladder filter (_DAT_1030a068).',
    descriptionEs:
      'Multiplicador de pendiente de los 5 polos en cascada del filtro 24dB LP (_DAT_1030a068).',
    sourceRef: 'DspNeuronSilverFilter.h:188',
    defaultValue: 100.0,
    minValue: 20.0,
    maxValue: 250.0,
    stepSize: 5.0,
  },
  {
    id: 'filterSvfMaxHz',
    label: '12dB Chamberlin SVF Freq Scale',
    category: 'SILVER FILTER',
    unit: 'Hz',
    description:
      'Quadratic frequency constant for the 12dB Low-Pass and Band-Pass Chamberlin SVF modes (_DAT_1030a078).',
    descriptionEs:
      'Constante cuadrática de frecuencia para los modos 12dB Low-Pass y Band-Pass Chamberlin SVF (_DAT_1030a078).',
    sourceRef: 'DspNeuronSilverFilter.h:231',
    defaultValue: 8820.0,
    minValue: 2000.0,
    maxValue: 16000.0,
    stepSize: 100.0,
  },
];
