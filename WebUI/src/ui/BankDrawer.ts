// ─────────────────────────────────────────────────────────
// ABDAxionikVS — BankDrawer.ts (fachada)
// Cajón del banco de modelos y presets.
// Coordina los submódulos de src/ui/parts/bankDrawer/*.
// ─────────────────────────────────────────────────────────

export type { BankModelEntry } from './parts/bankDrawer/bankDrawer-types.js';
export type { BankPresetEntry } from './parts/bankDrawer/bankDrawer-types.js';
export type { BankSummary } from './parts/bankDrawer/bankDrawer-types.js';
export type { BankDrawerHandlers } from './parts/bankDrawer/bankDrawer-types.js';
export type { AxionikDbModelEntry } from '@abdsynths/shared/contracts/axionikExpandedModel.js';
export { getPresetCategoryInfo } from './presetCategories.js';

export { PARAM_SET_NAMES, PARAMETER_SETS } from './parts/bankDrawer/bankDrawer-types.js';
export { STICK_TABLE, stickModesToComplexity } from './parts/bankDrawer/bankDrawer-constants.js';
export { STORAGE_FOLDER_KEY, STORAGE_BANK_KEY, STORAGE_AXIONIK_FOLDER_KEY, STORAGE_AXIONIK_BANK_KEY, STORAGE_USER_PRESETS_KEY } from './parts/bankDrawer/bankDrawer-constants.js';
export { BankDrawer } from './parts/bankDrawer/bankDrawer-wiring.js';
