// ─────────────────────────────────────────────────────────
// ABDAxionikVS — WebBridge.ts (fachada)
// Comunicación bidireccional entre WebUI y C++ (WebView2) / WASM.
// Coordina los submódulos de src/bridge/parts/webBridge/*.
// ─────────────────────────────────────────────────────────

export type {
  OutgoingBridgeMessage,
  IncomingBridgeMessage,
  BridgeMessage,
  MessageHandler,
  LocalParamHandler,
} from './parts/webBridge/web-bridge-state.js';
export type { WebBridgeFields } from './parts/webBridge/web-bridge-state.js';
export {
  createWebBridgeFields,
  seedDefaultEnvelopes,
  seedPresetSlotEnvelopes,
  checkNative,
} from './parts/webBridge/web-bridge-state.js';
export {
  send,
  sendAny,
  setParam,
  beginGesture,
  endGesture,
  endAllGestures,
  getHasOpenGestures,
  onLocalParamSet,
  getParam,
  getAllCachedParams,
  setUIState,
  getUIState,
  noteOn,
  noteOff,
  pitchBend,
  modWheel,
  channelPressure,
  allNotesOff,
  loadPresetScript,
  loadPresetSlot,
  loadModelSlot,
  setEngineMode,
  loadExpandedModelJson,
  loadExpandedModelSlug,
  setBankFolderPath,
  initPreset,
  sendMidiCC,
  setMasterVolume,
  setOracleClipMode,
  scanBank,
  deletePreset,
  savePreset,
  sendHardwareDump,
} from './parts/webBridge/web-bridge-send.js';
export {
  getActiveResonatorShapers,
  getActiveExpandedModelSlug,
  setActiveResonatorShapers,
} from './parts/webBridge/web-bridge-shapers.js';
export {
  onMessage,
  notify,
  escapeHtmlInstance,
  escapeHtmlStatic,
  sanitizeResynatorShapers,
} from './parts/webBridge/web-bridge-events.js';
export {
  onTelemetry,
  onReady,
} from './parts/webBridge/web-bridge-impl.js';
export { WebBridgeImpl } from './parts/webBridge/web-bridge-impl.js';

import { WebBridgeImpl } from './parts/webBridge/web-bridge-impl.js';

export const WebBridge = new WebBridgeImpl();
if (typeof window !== 'undefined') {
  (window as any).WebBridge = WebBridge;
}
