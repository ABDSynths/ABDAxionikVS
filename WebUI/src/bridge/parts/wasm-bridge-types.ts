// ABDAxionikVS — bridge/parts/wasm-bridge-types.ts
// Tipos compartidos del puente WASM.

export interface WasmTelemetryPayload {
  type: 'TELEMETRY';
  cpuUsage: number;
  activeVoices: number;
  peakL: number;
  peakR: number;
}

export interface WasmBridgeCtx {
  audioCtx: AudioContext | null;
  workletNode: AudioWorkletNode | null;
  masterGain: GainNode | null;
  isInitialized: boolean;
  initPromise: Promise<boolean> | null;
  pendingMessages: Array<Record<string, unknown>>;
  telemetryCallback: ((telemetry: WasmTelemetryPayload) => void) | null;
  onReadyCallback: (() => void) | null;
  gestureAttached: boolean;
}
