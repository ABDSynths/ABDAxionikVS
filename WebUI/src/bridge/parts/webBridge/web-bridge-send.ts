// ABDAxionikVS — src/bridge/parts/webBridge/web-bridge-send.ts
// Métodos de envío del WebBridge.

import { wasmBridge } from '../../BridgeWasm.js';
import { serializePreset } from '../../../ui/PresetModel.js';
import type { WebBridgeFields, BridgeMessage, OutgoingBridgeMessage } from './web-bridge-state.js';
import { checkNative } from './web-bridge-state.js';
import type { AxionikPreset } from '../../../ui/PresetModel.js';

export function send(fields: WebBridgeFields, msg: BridgeMessage) {
  checkNative(fields);
  const juce = (window as any).__JUCE__;
  if (juce?.backend?.emitEvent) {
    juce.backend.emitEvent('nativeEvent', msg);
  } else if (typeof (window as any).chrome?.webview?.postMessage === 'function') {
    (window as any).chrome.webview.postMessage(msg);
  } else {
    wasmBridge.post(msg as Record<string, unknown>);
    if ((import.meta as any).env?.DEV) {
      console.log('[WebBridge Dev OUT -> WASM]', msg);
    }
  }
}

export function sendAny(fields: WebBridgeFields, msg: Record<string, unknown>) {
  send(fields, msg as BridgeMessage);
}

export function setParam(fields: WebBridgeFields, index: number, value: number) {
  fields.paramCache.set(index, value);
  send(fields, { type: 'PARAM_SET', index, value });
  for (const h of fields.localParamHandlers) {
    try {
      h(index, value);
    } catch (err) {
      console.error('[WebBridge LocalParamHandler Error]', err);
    }
  }
}

export function beginGesture(fields: WebBridgeFields, index: number) {
  if (fields.openGestures.has(index)) return;
  fields.openGestures.add(index);
  send(fields, { type: 'PARAM_GESTURE_BEGIN', index });
}

export function endGesture(fields: WebBridgeFields, index: number) {
  if (!fields.openGestures.delete(index)) return;
  send(fields, { type: 'PARAM_GESTURE_END', index });
}

export function endAllGestures(fields: WebBridgeFields) {
  for (const index of Array.from(fields.openGestures)) {
    endGesture(fields, index);
  }
}

export function getHasOpenGestures(fields: WebBridgeFields): boolean {
  return fields.openGestures.size > 0;
}

export function onLocalParamSet(fields: WebBridgeFields, handler: LocalParamHandler): () => void {
  fields.localParamHandlers.add(handler);
  return () => fields.localParamHandlers.delete(handler);
}

export function getParam(fields: WebBridgeFields, index: number, defaultValue: number = 0): number {
  return fields.paramCache.has(index) ? (fields.paramCache.get(index) as number) : defaultValue;
}

export function getAllCachedParams(fields: WebBridgeFields): Record<number, number> {
  const out: Record<number, number> = {};
  for (const [index, value] of fields.paramCache.entries()) {
    out[index] = value;
  }
  return out;
}

export function setUIState<T>(fields: WebBridgeFields, key: string, value: T): void {
  fields.uiState.set(key, value);
}

export function getUIState<T>(fields: WebBridgeFields, key: string, defaultValue: T): T {
  return fields.uiState.has(key) ? (fields.uiState.get(key) as T) : defaultValue;
}

export function noteOn(fields: WebBridgeFields, note: number, velocity: number = 0.8) {
  send(fields, { type: 'NOTE_ON', note, velocity });
}

export function noteOff(fields: WebBridgeFields, note: number) {
  send(fields, { type: 'NOTE_OFF', note });
}

export function pitchBend(fields: WebBridgeFields, value: number) {
  send(fields, { type: 'PITCH_BEND', value });
}

export function modWheel(fields: WebBridgeFields, value: number) {
  send(fields, { type: 'MOD_WHEEL', value });
}

export function channelPressure(fields: WebBridgeFields, value: number) {
  send(fields, { type: 'CHANNEL_PRESSURE', value });
}

export function allNotesOff(fields: WebBridgeFields) {
  send(fields, { type: 'ALL_NOTES_OFF' });
}

export function loadPresetScript(fields: WebBridgeFields, script: string) {
  send(fields, { type: 'LOAD_PRESET_SCRIPT', script });
}

export function loadPresetSlot(fields: WebBridgeFields, slot: number) {
  send(fields, { type: 'LOAD_PRESET_SLOT', slot });
}

export function loadModelSlot(fields: WebBridgeFields, slot: number, resynator: 1 | 2) {
  send(fields, { type: 'LOAD_MODEL_SLOT', slot, resynator });
}

export function setEngineMode(fields: WebBridgeFields, mode: 'classic' | 'plus' | 'expanded') {
  setUIState(fields, 'engineMode', mode);
  send(fields, { type: 'SET_ENGINE_MODE', mode });
}

export function loadExpandedModelJson(fields: WebBridgeFields, resynator: 1 | 2, json: string) {
  send(fields, { type: 'LOAD_EXPANDED_MODEL_JSON', resynator, json });
}

export function loadExpandedModelSlug(fields: WebBridgeFields, slug: string, resynator: 1 | 2) {
  send(fields, { type: 'LOAD_EXPANDED_MODEL_SLUG', resynator, slug } as any);
}

export function setBankFolderPath(fields: WebBridgeFields, bank: 'neuron' | 'axionik', path: string) {
  send(fields, { type: 'SET_BANK_FOLDER_PATH', bank, path } as any);
}

export function initPreset(fields: WebBridgeFields) {
  send(fields, { type: 'INIT_PRESET' });
}

export function sendMidiCC(fields: WebBridgeFields, cc: number, value: number) {
  send(fields, { type: 'MIDI_CC', cc, value });
}

export function setMasterVolume(fields: WebBridgeFields, volume: number) {
  const clamped = Math.max(0, Math.min(1, volume));
  setUIState(fields, 'masterVolume', clamped);
  send(fields, { type: 'SET_MASTER_VOLUME', volume: clamped });
}

export function setOracleClipMode(fields: WebBridgeFields, enabled: boolean) {
  setUIState(fields, 'oracleClipMode', enabled);
  send(fields, { type: 'SET_ORACLE_CLIP_MODE', enabled });
}

export function scanBank(fields: WebBridgeFields) {
  send(fields, { type: 'SCAN_BANK' });
}

export function deletePreset(fields: WebBridgeFields, name: string): boolean {
  try {
    send(fields, { type: 'PRESET_DELETE', name } as any);
    return true;
  } catch {
    return false;
  }
}

export function savePreset(fields: WebBridgeFields, preset: AxionikPreset, engineMode?: 'classic' | 'plus' | 'extended' | 'legacy'): boolean {
  try {
    const json = serializePreset(preset);
    const msg: Record<string, unknown> = {
      type: 'PRESET_SAVE',
      payload: json,
      engineMode,
    };
    send(fields, msg as BridgeMessage);
    return true;
  } catch {
    return false;
  }
}

export function sendHardwareDump(fields: WebBridgeFields, target: 'HARDWARE_DUMP_CURRENT' | 'HARDWARE_DUMP_ALL_SOUNDS' | 'HARDWARE_DUMP_ALL_SETUPS' | 'HARDWARE_DUMP_ALL_MODELS') {
  send(fields, { type: 'SEND_HARDWARE_DUMP', target });
}
