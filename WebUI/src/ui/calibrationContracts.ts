// ─────────────────────────────────────────────────────────
// ABDAxionikVS — calibrationContracts.ts (fachada)
// Canonical registry de DSP Calibration parameters ("Magic Numbers")
// Coordina los submódulos de src/ui/parts/calibrationContracts/*.
// ─────────────────────────────────────────────────────────

export type { CalibrationLocale } from './parts/calibrationContracts/calibrationContracts-types.js';
export type { CalibrationCategory } from './parts/calibrationContracts/calibrationContracts-types.js';
export type { CalibrationParamDescriptor } from './parts/calibrationContracts/calibrationContracts-types.js';
export type { CalibrationChangeListener } from './parts/calibrationContracts/calibrationContracts-types.js';
export type { CalibrationExportPayload } from './parts/calibrationContracts/calibrationContracts-types.js';

export { CALIBRATION_CATEGORIES } from './parts/calibrationContracts/calibrationContracts-types.js';
export { CALIBRATION_I18N } from './parts/calibrationContracts/calibrationContracts-i18n.js';
export { CALIBRATION_STORAGE_KEY } from './parts/calibrationContracts/calibrationContracts-i18n.js';
export { CALIBRATION_REGISTRY } from './parts/calibrationContracts/calibrationContracts-registry.js';
export { CALIBRATION_REGISTRY_GENERAL } from './parts/calibrationContracts/calibrationContracts-general.js';
export { CALIBRATION_REGISTRY_RESYNATOR } from './parts/calibrationContracts/calibrationContracts-resynator.js';
export { CALIBRATION_REGISTRY_BLENDER } from './parts/calibrationContracts/calibrationContracts-blender.js';
export { CALIBRATION_REGISTRY_SHAPERS } from './parts/calibrationContracts/calibrationContracts-shapers.js';
export { CALIBRATION_REGISTRY_SILVER } from './parts/calibrationContracts/calibrationContracts-silver.js';
export { CALIBRATION_REGISTRY_MASTERFX } from './parts/calibrationContracts/calibrationContracts-masterfx.js';

export { CalibrationStore } from './parts/calibrationContracts/calibrationContracts-store.js';
export { calibrationStore } from './parts/calibrationContracts/calibrationContracts-store.js';
