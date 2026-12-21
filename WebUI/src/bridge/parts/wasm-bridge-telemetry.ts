// ABDAxionikVS — bridge/parts/wasm-bridge-telemetry.ts
// Callbacks de telemetría y ready del puente WASM.

import type { WasmBridgeCtx, WasmTelemetryPayload } from './wasm-bridge-types.js';

export function onTelemetry(
  ctx: WasmBridgeCtx,
  cb: (telemetry: WasmTelemetryPayload) => void,
): void {
  ctx.telemetryCallback = cb;
}

export function onReady(ctx: WasmBridgeCtx, cb: () => void): void {
  ctx.onReadyCallback = cb;
}
