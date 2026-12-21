// ABDAxionikVS — ui/parts/shapers-panel-host.ts
// Manejo de mensajes del host y teardown del panel de shapers de Resynator v2.

import { type BridgeMessage } from '../../bridge/WebBridge.js';
import type { ShapersPanelCtx } from './shapers-panel-state.js';
import {
  applyHostState,
  destroyKnobs,
  renderPanel,
} from './shapers-panel-render.js';

export function handleHostMessage(ctx: ShapersPanelCtx, msg: BridgeMessage): void {
  if (msg.type !== 'RESYNATOR_SHAPERS' || msg.resynator !== ctx.resynator) return;

  // El drawer pudo cerrarse sin pasar por destroy(): corta la suscripcion.
  if (!ctx.root.isConnected) {
    destroyPanel(ctx);
    return;
  }

  const state = WebBridge.getActiveResonatorShapers(ctx.resynator);

  // El host indica que no hay modelo: aplicar inmediatamente aunque haya un
  // flush pendiente, para mostrar "NO MODEL" sin demora.
  if (state === null || state === undefined) {
    applyHostState(ctx, null);
    return;
  }

  if (ctx.dragging) {
    // No mover el knob bajo el dedo. Si no hay una edicion pendiente, se
    // aplica al soltar; si el usuario ya edito, su valor tiene prioridad.
    if (ctx.flushTimer === null) {
      ctx.deferredHostState = state;
      ctx.hasDeferredHostState = true;
    }
    return;
  }

  // Un SET propio esta a punto de salir: su eco traera el estado canonico.
  if (ctx.flushTimer !== null) return;

  applyHostState(ctx, state);
}

export function destroyPanel(ctx: ShapersPanelCtx): void {
  if (ctx.destroyed) return;
  ctx.destroyed = true;

  ctx.unsubscribe?.();
  ctx.unsubscribe = null;

  if (ctx.flushTimer !== null) {
    clearTimeout(ctx.flushTimer);
    ctx.flushTimer = null;
    WebBridge.setActiveResonatorShapers(ctx.resynator, ctx.values);
  }

  ctx.dragging = false;
  ctx.hasDeferredHostState = false;
  ctx.deferredHostState = null;
  destroyKnobs(ctx);
  ctx.root.remove();
}
