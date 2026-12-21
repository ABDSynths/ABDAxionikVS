// ─────────────────────────────────────────────────────────
// ABDAxionikVS — BridgeWasm.ts (fachada)
// Conecta la WebUI con el motor C++20 real (DspEngineFacade) compilado a WebAssembly
// mediante AudioWorkletNode cuando se ejecuta en modo navegador (fuera de JUCE WebView2).
// Coordina los submódulos de src/bridge/parts/wasm-bridge-*.
// ─────────────────────────────────────────────────────────

import type { WasmBridgeCtx, WasmTelemetryPayload } from './parts/wasm-bridge-types.js';
import {
  attachFirstGestureUnlock,
  initAudio,
} from './parts/wasm-bridge-audio.js';
import { post, flushPendingMessages } from './parts/wasm-bridge-messaging.js';
import { onTelemetry, onReady } from './parts/wasm-bridge-telemetry.js';

export interface WasmTelemetryPayload {
  type: 'TELEMETRY';
  cpuUsage: number;
  activeVoices: number;
  peakL: number;
  peakR: number;
}

export class BridgeWasm {
  private readonly ctx: WasmBridgeCtx;

  constructor() {
    this.ctx = {
      audioCtx: null,
      workletNode: null,
      masterGain: null,
      isInitialized: false,
      initPromise: null,
      pendingMessages: [],
      telemetryCallback: null,
      onReadyCallback: null,
      gestureAttached: false,
    };

    attachFirstGestureUnlock(this.ctx);
  }

  public get audioContext(): AudioContext | null {
    return this.ctx.audioCtx;
  }

  public get ready(): boolean {
    return this.ctx.isInitialized;
  }

  public onTelemetry(cb: (telemetry: WasmTelemetryPayload) => void): void {
    onTelemetry(this.ctx, cb);
  }

  public onReady(cb: () => void): void {
    onReady(this.ctx, cb);
  }

  public async initAudio(): Promise<boolean> {
    return initAudio(this.ctx);
  }

  public post(msg: Record<string, unknown>): void {
    post(this.ctx, msg);
  }

  public flushPendingMessages(): void {
    flushPendingMessages(this.ctx);
  }
}

export const wasmBridge = new BridgeWasm();
