// ─────────────────────────────────────────────────────────
// ABDAxionikVS — PresetModel.ts (fachada)
// Esquema y helpers de persistencia del preset v2.
// Coordina los submódulos de src/ui/parts/presetModel/*.
// ─────────────────────────────────────────────────────────

export type { AxionikPresetMeta } from './parts/presetModel/presetModel-types.js';
export type { AxionikPresetModelRef } from './parts/presetModel/presetModel-types.js';
export type { AxionikResynatorShapersState } from './parts/presetModel/presetModel-types.js';
export type { AxionikExpandedFxState } from './parts/presetModel/presetModel-types.js';
export type { AxionikTempoSyncState } from './parts/presetModel/presetModel-types.js';
export type { AxionikExtendedState } from './parts/presetModel/presetModel-types.js';
export type { ExtendedStateSaveInput } from './parts/presetModel/presetModel-types.js';
export type { AxionikPreset } from './parts/presetModel/presetModel-types.js';

export const AXIONIK_PARAMETER_COUNT = 445;
export const AXIONIK_EXPANDED_PARAMETER_COUNT = 479;

export { AXIONIK_RESYNATOR_SHAPERS_DEFAULTS } from './parts/presetModel/presetModel-constants.js';
export { AXIONIK_EXPANDED_FX_DEFAULTS } from './parts/presetModel/presetModel-constants.js';

export { createDefaultResynatorShapers } from './parts/presetModel/presetModel-constructors.js';
export { createExtendedStateForSave } from './parts/presetModel/presetModel-constructors.js';
export { createAxionikPresetV2 } from './parts/presetModel/presetModel-constructors.js';
export { isAxionikPreset } from './parts/presetModel/presetModel-constructors.js';

export { normalizeParameters } from './parts/presetModel/presetModel-normalize.js';
export { sanitizeResynatorShapers } from './parts/presetModel/presetModel-normalize.js';
export { sanitizeExpandedFx } from './parts/presetModel/presetModel-normalize.js';
export { sanitizeExtendedState } from './parts/presetModel/presetModel-normalize.js';
export { sanitizeAxionikPreset } from './parts/presetModel/presetModel-normalize.js';

export { serializePreset } from './parts/presetModel/presetModel-serialize.js';
export { parsePresetFile } from './parts/presetModel/presetModel-serialize.js';
export { downloadPresetFile } from './parts/presetModel/presetModel-serialize.js';
export { sanitizeFilename } from './parts/presetModel/presetModel-serialize.js';
export { serializePresetForHost } from './parts/presetModel/presetModel-serialize.js';
export { requestPresetSaveFromBridge } from './parts/presetModel/presetModel-serialize.js';
