// ─────────────────────────────────────────────────────────
// ABDAxionikVS — MatrixDrawer.ts (fachada)
// Cajón dedicado (50vw) para Macros, Controllers y Modulation Matrix.
// Coordina los submódulos de src/ui/parts/matrixDrawer/*.
// ─────────────────────────────────────────────────────────

export { MOD_SOURCES } from './parts/matrixDrawer/matrixDrawer-constants.js';
export { ALL_63_MOD_DESTINATIONS } from './parts/matrixDrawer/matrixDrawer-constants.js';
export { ALL_131_FREE_DESTINATIONS } from './parts/matrixDrawer/matrixDrawer-constants.js';
export { getModDestinationLabel } from './parts/matrixDrawer/matrixDrawer-resolve.js';
export { resolveParamIndexFromModDest } from './parts/matrixDrawer/matrixDrawer-resolve.js';
export { FREE_CONTROLLER_GROUPS } from './parts/matrixDrawer/matrixDrawer-constants.js';
export type { MatrixTabId } from './parts/matrixDrawer/matrixDrawer-state.js';
export type { MatrixDrawerOptions } from './parts/matrixDrawer/matrixDrawer-state.js';
export { MACRO_DEFAULTS } from './parts/matrixDrawer/matrixDrawer-constants.js';
export { formatSignedDepth } from './parts/matrixDrawer/matrixDrawer-html.js';
export { buildCleanDestOptions } from './parts/matrixDrawer/matrixDrawer-html.js';
export { buildFreeDestOptions } from './parts/matrixDrawer/matrixDrawer-html.js';
export { MatrixDrawer } from './parts/matrixDrawer/matrixDrawer-wiring.js';
