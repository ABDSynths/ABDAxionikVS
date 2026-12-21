// ─────────────────────────────────────────────────────────
// ABDAxionikVS — TopLcdBar.ts (fachada)
// Pantalla LCD Panorámica Fija Superior y Monitor de Telemetría.
// Coordina los submódulos de src/ui/parts/topLcdBar/*.
// ─────────────────────────────────────────────────────────

export type { TopLcdBarCallbacks } from './parts/topLcdBar/topLcdBar-types.js';
export type { LcdMenuItem } from './parts/topLcdBar/topLcdBar-types.js';
export type { MiniAdsrRefs } from './parts/topLcdBar/topLcdBar-types.js';
export { TopLcdBar } from './parts/topLcdBar/topLcdBar-wiring.js';
export { formatGraphEditorValue } from './parts/topLcdBar/topLcdBar-adsr.js';
export { computeMiniAdsrPoints } from './parts/topLcdBar/topLcdBar-adsr.js';
