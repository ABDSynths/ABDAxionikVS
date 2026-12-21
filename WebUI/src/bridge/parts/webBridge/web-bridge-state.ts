// ABDAxionikVS — src/bridge/parts/webBridge/web-bridge-state.ts
// Tipos, campos y constructor del WebBridge.

import {
  createDefaultResynatorShapers,
  sanitizeResynatorShapers,
  serializePreset,
  type AxionikPreset,
  type AxionikResynatorShapersState,
} from '../../../ui/PresetModel.js';

export type OutgoingBridgeMessage =
  | { type: 'PARAM_SET'; index: number; value: number }
  | { type: 'PARAM_GESTURE_BEGIN'; index: number }
  | { type: 'PARAM_GESTURE_END'; index: number }
  | { type: 'NOTE_ON'; note: number; velocity: number }
  | { type: 'NOTE_OFF'; note: number }
  | { type: 'ALL_NOTES_OFF' }
  | { type: 'PITCH_BEND'; value: number }
  | { type: 'MOD_WHEEL'; value: number }
  | { type: 'CHANNEL_PRESSURE'; value: number }
  | { type: 'LOAD_PRESET_SCRIPT'; script: string }
  | { type: 'LOAD_PRESET_SLOT'; slot: number }
  | { type: 'LOAD_MODEL_SLOT'; slot: number; resynator: 1 | 2 }
  | { type: 'SET_ENGINE_MODE'; mode: 'classic' | 'plus' | 'expanded' }
  | { type: 'LOAD_EXPANDED_MODEL_JSON'; resynator: 1 | 2; json: string }
  | { type: 'INIT_PRESET' }
  | { type: 'MIDI_CC'; cc: number; value: number }
  | { type: 'SET_MASTER_VOLUME'; volume: number }
  | { type: 'SET_ORACLE_CLIP_MODE'; enabled: boolean }
  | { type: 'SCAN_BANK' }
  | { type: 'UI_READY' }
  | { type: 'SEND_HARDWARE_DUMP'; target: 'HARDWARE_DUMP_CURRENT' | 'HARDWARE_DUMP_ALL_SOUNDS' | 'HARDWARE_DUMP_ALL_SETUPS' | 'HARDWARE_DUMP_ALL_MODELS' }
  | { type: 'HARDWARE_DUMP_RECEIVE'; target: string; data: number[] }
  | { type: 'PRESET_SAVE'; payload: string }
  | {
      type: 'SET_RESYNATOR_SHAPERS';
      resynator: 1 | 2;
      shapers: AxionikResynatorShapersState;
    };

export type IncomingBridgeMessage =
  | { type: 'PARAM_UPDATE'; index: number; value: number }
  | { type: 'PRESET_LOADED'; name: string; r1Model: number; r2Model: number; values: number[] }
  | { type: 'TELEMETRY'; cpuUsage: number; activeVoices: number; peakL: number; peakR: number }
  | { type: 'BANK_CATALOG_SYNC'; [key: string]: unknown }
  | { type: 'HARDWARE_DUMP_RECEIVED'; target: string; raw: number[]; parsed: unknown }
  | {
      type: 'RESYNATOR_SHAPERS';
      resynator: 1 | 2;
      ok?: boolean;
      modelName?: string;
      slug?: string;
      shapers?: Partial<AxionikResynatorShapersState>;
    };

export type BridgeMessage = OutgoingBridgeMessage | IncomingBridgeMessage | { type: string; [key: string]: any };

export type MessageHandler = (msg: BridgeMessage) => void;
export type LocalParamHandler = (index: number, value: number) => void;

export interface WebBridgeFields {
  handlers: Set<MessageHandler>;
  localParamHandlers: Set<LocalParamHandler>;
  isNative: boolean;
  paramCache: Map<number, number>;
  openGestures: Set<number>;
  uiState: Map<string, any>;
  hostShapers: Map<
    1 | 2,
    { modelName?: string; slug?: string; shapers: Partial<AxionikResynatorShapersState> }
  >;
}

export function createWebBridgeFields(): WebBridgeFields {
  return {
    handlers: new Set(),
    localParamHandlers: new Set(),
    isNative: false,
    paramCache: new Map(),
    openGestures: new Set(),
    uiState: new Map(),
    hostShapers: new Map(),
  };
}

export function seedDefaultEnvelopes(fields: WebBridgeFields): void {
  const initialProfiles: Array<[number, [number, number, number, number]]> = [
    [200, [4, 28, 127, 50]],
    [182, [74, 84, 32, 57]],
    [205, [32, 68, 54, 72]],
    [230, [18, 46, 108, 58]],
    [212, [52, 76, 44, 63]],
    [235, [60, 30, 88, 46]],
    [355, [65, 75, 79, 89]],
  ];
  for (const [baseIdx, [a, d, s, r]] of initialProfiles) {
    if (!fields.paramCache.has(baseIdx)) fields.paramCache.set(baseIdx, a);
    if (!fields.paramCache.has(baseIdx + 1)) fields.paramCache.set(baseIdx + 1, d);
    if (!fields.paramCache.has(baseIdx + 2)) fields.paramCache.set(baseIdx + 2, s);
    if (!fields.paramCache.has(baseIdx + 3)) fields.paramCache.set(baseIdx + 3, r);
  }
}

export function seedPresetSlotEnvelopes(fields: WebBridgeFields, slot: number): void {
  if (slot <= 0) {
    const bases = [200, 182, 205, 230, 212, 235, 355];
    bases.forEach((baseIdx) => {
      fields.paramCache.delete(baseIdx);
      fields.paramCache.delete(baseIdx + 1);
      fields.paramCache.delete(baseIdx + 2);
      fields.paramCache.delete(baseIdx + 3);
    });
    seedDefaultEnvelopes(fields);
    return;
  }
  const bases = [200, 182, 205, 230, 212, 235, 355];
  bases.forEach((baseIdx, envIdx) => {
    const seed = (slot * 37 + (envIdx + 1) * 53) & 0x7fffffff;
    const a = (seed * 13 + envIdx * 19) % 115;
    const d = 15 + ((seed * 29 + envIdx * 31) % 105);
    const s = envIdx === 0 || envIdx === 3 ? 75 + ((seed * 17) % 53) : 15 + ((seed * 41 + envIdx * 23) % 105);
    const r = 12 + ((seed * 59 + envIdx * 43) % 108);
    fields.paramCache.set(baseIdx, a);
    fields.paramCache.set(baseIdx + 1, d);
    fields.paramCache.set(baseIdx + 2, s);
    fields.paramCache.set(baseIdx + 3, r);
  });
}

export function checkNative(fields: WebBridgeFields): void {
  if (typeof window === 'undefined') return;
  if (fields.isNative) return;
  const juce = (window as any).__JUCE__;
  if (juce?.backend) {
    fields.isNative = true;
    juce.backend.addEventListener('event', (data: any) => {
      fields.notify(data);
    });
    console.log('[WebBridge] Conectado a JUCE WebView2 backend (__JUCE__.backend).');
    return;
  }

  if (typeof (window as any).chrome?.webview?.postMessage === 'function') {
    fields.isNative = true;
    (window as any).chrome.webview.addEventListener('message', (event: any) => {
      const data = event.data;
      fields.notify(data);
    });
    console.log('[WebBridge] Conectado a chrome.webview nativo.');
  }
}
