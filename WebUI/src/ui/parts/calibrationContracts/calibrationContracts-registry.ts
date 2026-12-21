// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-registry.ts
// Vista unificada de todo el registro de calibración DSP (43 parámetros en 6 categorías).

import {
  CALIBRATION_REGISTRY_GENERAL,
} from './calibrationContracts-general.js';
import {
  CALIBRATION_REGISTRY_RESYNATOR,
} from './calibrationContracts-resynator.js';
import {
  CALIBRATION_REGISTRY_BLENDER,
} from './calibrationContracts-blender.js';
import {
  CALIBRATION_REGISTRY_SHAPERS,
} from './calibrationContracts-shapers.js';
import {
  CALIBRATION_REGISTRY_SILVER,
} from './calibrationContracts-silver.js';
import {
  CALIBRATION_REGISTRY_MASTERFX,
} from './calibrationContracts-masterfx.js';

export const CALIBRATION_REGISTRY: readonly import('./calibrationContracts-types.js').CalibrationParamDescriptor[] = [
  ...CALIBRATION_REGISTRY_GENERAL,
  ...CALIBRATION_REGISTRY_RESYNATOR,
  ...CALIBRATION_REGISTRY_BLENDER,
  ...CALIBRATION_REGISTRY_SHAPERS,
  ...CALIBRATION_REGISTRY_SILVER,
  ...CALIBRATION_REGISTRY_MASTERFX,
] as const;
