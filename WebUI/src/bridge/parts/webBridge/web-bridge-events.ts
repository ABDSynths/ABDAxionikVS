// ABDAxionikVS — src/bridge/parts/webBridge/web-bridge-events.ts
// Métodos de eventos y notificaciones del WebBridge.

import type { WebBridgeFields, BridgeMessage } from './web-bridge-state.js';
import type { WasmTelemetryPayload } from './web-bridge-types.js';
import type { AxionikResynatorShapersState } from '../../../ui/PresetModel.js';

const SHAPER_KEYS: ReadonlyArray<keyof AxionikResynatorShapersState> = [
  'inharmonicityB',
  'parity',
  'entropyRoughness',
  'spectralShiftHz',
  'hfRollOffDbPerOct',
  'formantShiftSt',
  'formantPreserve',
  'residualMix',
  'spatialSpread',
];

export function onTelemetry(
  ctx: WebBridgeFields,
  cb: (telemetry: WasmTelemetryPayload) => void,
): void {
  ctx.telemetryCallback = cb;
}

export function onMessage(fields: WebBridgeFields, handler: MessageHandler): () => void {
  fields.handlers.add(handler);
  return () => fields.handlers.delete(handler);
}

export function notify(fields: WebBridgeFields, msg: BridgeMessage) {
  if (msg.type === 'RESYNATOR_SHAPERS' && (msg.resynator === 1 || msg.resynator === 2)) {
    if (msg.ok === false || !msg.shapers) {
      fields.hostShapers.delete(msg.resynator);
    } else {
      const shapers = sanitizeResynatorShapers(msg.shapers);
      if (shapers) {
        const modelName =
          typeof msg.modelName === 'string' && msg.modelName ? msg.modelName : undefined;
        const slug =
          typeof msg.slug === 'string' && msg.slug.trim()
            ? msg.slug.trim()
            : undefined;
        fields.hostShapers.set(msg.resynator, {
          shapers,
          ...(modelName ? { modelName } : {}),
          ...(slug ? { slug } : {}),
        });
      }
    }
  } else if (msg.type === 'PARAM_UPDATE' && typeof msg.index === 'number' && typeof msg.value === 'number') {
    fields.paramCache.set(msg.index, msg.value);
  } else if (msg.type === 'PRESET_LOADED' && Array.isArray(msg.values)) {
    for (let i = 0; i < msg.values.length; ++i) {
      fields.paramCache.set(i, msg.values[i]);
    }
  }
  for (const h of fields.handlers) {
    try {
      h(msg);
    } catch (err) {
      console.error('[WebBridge Handler Error]', err);
    }
  }
}

export function escapeHtmlInstance(fields: WebBridgeFields, str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function escapeHtmlStatic(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function sanitizeResynatorShapers(value: unknown): Partial<AxionikResynatorShapersState> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  const out: Partial<AxionikResynatorShapersState> = {};
  for (const key of SHAPER_KEYS) {
    const n = raw[key];
    if (typeof n === 'number' && Number.isFinite(n)) out[key] = n;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}
