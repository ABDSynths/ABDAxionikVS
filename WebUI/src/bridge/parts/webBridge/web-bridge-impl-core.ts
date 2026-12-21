// ABDAxionikVS — src/bridge/parts/webBridge/web-bridge-impl-core.ts
// Clase base de WebBridgeImpl: constructor, campos y métodos core.

import {
  createWebBridgeFields,
  checkNative,
  seedDefaultEnvelopes,
  type WebBridgeFields,
  type BridgeMessage,
} from './web-bridge-state.js';
import type { WasmTelemetryPayload } from './web-bridge-types.js';
import { wasmBridge } from '../../BridgeWasm.js';

export function onTelemetry(
  ctx: WebBridgeFields,
  cb: (telemetry: WasmTelemetryPayload) => void,
): void {
  ctx.telemetryCallback = cb;
}

export function onReady(ctx: WebBridgeFields, cb: () => void): void {
  ctx.onReadyCallback = cb;
}

export class WebBridgeImplCore {
  public readonly fields = createWebBridgeFields();

  constructor() {
    seedDefaultEnvelopes(this.fields);
    checkNative(this.fields);
    if (typeof window !== 'undefined') {
      window.addEventListener('load', () => checkNative(this.fields));
      const closeOrphanGestures = () => {
        this.endAllGesturesInternal();
      };
      document.addEventListener('pointerup', closeOrphanGestures, true);
      document.addEventListener('pointercancel', closeOrphanGestures, true);
      window.addEventListener('blur', closeOrphanGestures);
      document.addEventListener('visibilitychange', closeOrphanGestures);
    }
    onTelemetry(this.fields, (telemetry) => {
      if (!this.fields.isNative) {
        this.notify(telemetry);
      }
    });
    onReady(this.fields, () => {
      if (!this.fields.isNative) {
        for (const [idx, val] of this.fields.paramCache.entries()) {
          wasmBridge.post({ type: 'PARAM_SET', index: idx, value: val });
        }
      }
    });
  }

  public clearCache(): void {
    this.fields.paramCache.clear();
    seedDefaultEnvelopes(this.fields);
  }

  public setParamInternal(index: number, value: number) {
    this.fields.paramCache.set(index, value);
  }

  public get hasOpenGestures(): boolean {
    return this.fields.openGestures.size > 0;
  }

  public endAllGesturesInternal(): void {
    for (const index of this.fields.openGestures) {
      this.sendMsgInternal({ type: 'PARAM_GESTURE_END', index });
    }
    this.fields.openGestures.clear();
  }

  protected sendMsgInternal(msg: BridgeMessage): void {
    throw new Error('sendMsgInternal not implemented');
  }

  public notify(msg: BridgeMessage): void {
    throw new Error('notify not implemented');
  }
}
