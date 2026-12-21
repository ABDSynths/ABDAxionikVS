// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-masterfx.ts
// Categoría 6: SILVER & MASTER FX (7 parámetros).

import type { CalibrationParamDescriptor } from './calibrationContracts-types.js';

export const CALIBRATION_REGISTRY_MASTERFX: readonly CalibrationParamDescriptor[] = [
  {
    id: 'masterInputBusScale',
    label: 'Master Bus Input Headroom Scale',
    category: 'SILVER & MASTER FX',
    unit: 'x',
    description:
      'Input scaling factor into the Master Output Stage (_DAT_1030cecc) prior to the stereo bass and air tilt.',
    descriptionEs:
      'Factor de escala de entrada a la etapa maestra (_DAT_1030cecc) previa al filtrado de graves y aire estéreo.',
    sourceRef: 'DspNeuronMasterFX.h:198 (FUN_100382b0)',
    defaultValue: 0.58,
    minValue: 0.2,
    maxValue: 1.2,
    stepSize: 0.02,
  },
  {
    id: 'masterBassTiltGain',
    label: 'Master Stereo Bass Tilt Gain',
    category: 'SILVER & MASTER FX',
    unit: 'x',
    description:
      '2-pole cross-mixed low-frequency boost gain in the Master Output Stage (_DAT_1030cdf8).',
    descriptionEs:
      'Ganancia de refuerzo de bajas frecuencias de 2 polos con mezcla cruzada en la salida maestra (_DAT_1030cdf8).',
    sourceRef: 'DspNeuronMasterFX.h:224',
    defaultValue: 5.0,
    minValue: 0.0,
    maxValue: 10.0,
    stepSize: 0.25,
  },
  {
    id: 'masterTrebleTiltGain',
    label: 'Master Stereo Air/HF Tilt Gain',
    category: 'SILVER & MASTER FX',
    unit: 'x',
    description:
      '2nd-order high-frequency stereo air differentiator gain in the Master Output Stage (_DAT_1030cde8).',
    descriptionEs:
      'Ganancia del diferenciador de alta frecuencia estéreo de 2º orden en la etapa de salida maestra (_DAT_1030cde8).',
    sourceRef: 'DspNeuronMasterFX.h:224',
    defaultValue: 3.0,
    minValue: 0.0,
    maxValue: 8.0,
    stepSize: 0.25,
  },
  {
    id: 'masterSoftKneeThresh',
    label: 'Master Soft-Knee Threshold',
    category: 'SILVER & MASTER FX',
    unit: 'lvl',
    description:
      'Linear threshold above which the master soft-knee compressor/saturator engages (FUN_1003b930).',
    descriptionEs:
      'Umbral lineal a partir del cual se activa el compresor/saturador de rodilla suave maestro (FUN_1003b930).',
    sourceRef: 'DspNeuronMasterFX.h:228 (FUN_1003b930)',
    defaultValue: 0.4,
    minValue: 0.15,
    maxValue: 0.85,
    stepSize: 0.01,
  },
  {
    id: 'masterSoftKneeRatio',
    label: 'Master Soft-Knee Ratio',
    category: 'SILVER & MASTER FX',
    unit: 'ratio',
    description:
      'Compression slope above the threshold in the master soft-knee saturator (FUN_1003b930).',
    descriptionEs:
      'Pendiente de compresión por encima del umbral en el saturador de rodilla suave maestro (FUN_1003b930).',
    sourceRef: 'DspNeuronMasterFX.h:228 (FUN_1003b930)',
    defaultValue: 0.75,
    minValue: 0.1,
    maxValue: 0.95,
    stepSize: 0.01,
  },
  {
    id: 'masterReverbFdnBlend',
    label: 'Master Reverb FDN / Schroeder Mix',
    category: 'SILVER & MASTER FX',
    unit: 'ratio',
    description:
      'Internal Master Reverb balance between the dense 8x8 Householder FDN tail and Schroeder early reflections.',
    descriptionEs:
      'Balance interno de la Reverb maestra entre la cola densa 8x8 Householder FDN y las reflexiones tempranas Schroeder.',
    sourceRef: 'DspNeuronMasterFX.h:424',
    defaultValue: 0.55,
    minValue: 0.0,
    maxValue: 1.0,
    stepSize: 0.05,
  },
];
