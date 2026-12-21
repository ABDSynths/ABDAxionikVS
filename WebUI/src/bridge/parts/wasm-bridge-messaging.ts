// ABDAxionikVS — bridge/parts/wasm-bridge-messaging.ts
// Envío y vaciado de mensajes pendientes del puente WASM.

import type { WasmBridgeCtx } from './wasm-bridge-types.js';
import { initAudio } from './wasm-bridge-audio.js';

export function post(ctx: WasmBridgeCtx, msg: Record<string, unknown>): void {
  if (msg.type === 'NOTE_ON' && !ctx.isInitialized && !ctx.initPromise) {
    void initAudio(ctx);
  } else if (
    msg.type === 'NOTE_ON' &&
    ctx.audioCtx &&
    ctx.audioCtx.state === 'suspended'
  ) {
    void ctx.audioCtx.resume().catch(() => {});
  }

  if (ctx.isInitialized && ctx.workletNode) {
    ctx.workletNode.port.postMessage(msg);
    return;
  }

  if (ctx.pendingMessages.length < 1024) {
    ctx.pendingMessages.push(msg);
  }
}

export function flushPendingMessages(ctx: WasmBridgeCtx): void {
  if (!ctx.isInitialized || !ctx.workletNode || ctx.pendingMessages.length === 0) {
    return;
  }
  const queue = ctx.pendingMessages;
  ctx.pendingMessages = [];
  for (const msg of queue) {
    ctx.workletNode.port.postMessage(msg);
  }
}
