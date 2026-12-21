// ABDAxionikVS — src/bridge/parts/webBridge/web-bridge-impl.ts

import {
  createWebBridgeFields,
  checkNative,
  seedDefaultEnvelopes,
  seedPresetSlotEnvelopes,
  type WebBridgeFields,
  type BridgeMessage,
  type LocalParamHandler,
  type MessageHandler,
} from './web-bridge-state.js';
import type { WasmTelemetryPayload } from './web-bridge-types.js';
import {
  send as sendFn,
  sendAny as sendAnyFn,
  setParam as setParamFn,
  beginGesture as beginGestureFn,
  endGesture as endGestureFn,
  endAllGestures as endAllGesturesFn,
  onLocalParamSet as onLocalParamSetFn,
  getParam as getParamFn,
  getAllCachedParams as getAllCachedParamsFn,
  setUIState as setUIStateFn,
  getUIState as getUIStateFn,
  noteOn as noteOnFn,
  noteOff as noteOffFn,
  pitchBend as pitchBendFn,
  modWheel as modWheelFn,
  channelPressure as channelPressureFn,
  allNotesOff as allNotesOffFn,
  loadPresetScript as loadPresetScriptFn,
  loadPresetSlot as loadPresetSlotFn,
  loadModelSlot as loadModelSlotFn,
  setEngineMode as setEngineModeFn,
  loadExpandedModelJson as loadExpandedModelJsonFn,
  loadExpandedModelSlug as loadExpandedModelSlugFn,
  setBankFolderPath as setBankFolderPathFn,
  initPreset as initPresetFn,
  sendMidiCC as sendMidiCCFn,
  setMasterVolume as setMasterVolumeFn,
  setOracleClipMode as setOracleClipModeFn,
  scanBank as scanBankFn,
  deletePreset as deletePresetFn,
  savePreset as savePresetFn,
  sendHardwareDump as sendHardwareDumpFn,
} from './web-bridge-send.js';
import {
  getActiveResonatorShapers,
  getActiveExpandedModelSlug,
  setActiveResonatorShapers,
} from './web-bridge-shapers.js';
import {
  onMessage as onMessageFn,
  escapeHtmlInstance as escapeHtmlInstanceFn,
  escapeHtmlStatic as escapeHtmlStaticFn,
  sanitizeResynatorShapers,
} from './web-bridge-events.js';
import {
  createDefaultResynatorShapers,
  type AxionikResynatorShapersState,
} from '../../../ui/PresetModel.js';
import { serializePreset, type AxionikPreset } from '../../../ui/PresetModel.js';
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

export class WebBridgeImpl {
  public readonly fields = createWebBridgeFields();

  constructor() {
    seedDefaultEnvelopes(this.fields);
    checkNative(this.fields);
    if (typeof window !== 'undefined') {
      window.addEventListener('load', () => checkNative(this.fields));
      const closeOrphanGestures = () => { this.endAllGestures(); };
      document.addEventListener('pointerup', closeOrphanGestures, true);
      document.addEventListener('pointercancel', closeOrphanGestures, true);
      window.addEventListener('blur', closeOrphanGestures);
      document.addEventListener('visibilitychange', closeOrphanGestures);
    }
    onTelemetry(this.fields, (telemetry) => {
      if (!this.fields.isNative) { this.notify(telemetry); }
    });
    onReady(this.fields, () => {
      if (!this.fields.isNative) {
        for (const [idx, val] of this.fields.paramCache.entries()) {
          wasmBridge.post({ type: 'PARAM_SET', index: idx, value: val });
        }
      }
    });
  }

  public clearCache(): void { this.fields.paramCache.clear(); seedDefaultEnvelopes(this.fields); }
  public setParamInternal(index: number, value: number) { this.fields.paramCache.set(index, value); }
  public get hasOpenGestures(): boolean { return this.fields.openGestures.size > 0; }

  public notify(msg: BridgeMessage) {
    if (msg.type === 'RESYNATOR_SHAPERS' && (msg.resynator === 1 || msg.resynator === 2)) {
      if (msg.ok === false || !msg.shapers) { this.fields.hostShapers.delete(msg.resynator); }
      else {
        const shapers = sanitizeResynatorShapers(msg.shapers);
        if (shapers) {
          const modelName =
            typeof msg.modelName === 'string' && msg.modelName ? msg.modelName : undefined;
          const slug =
            typeof msg.slug === 'string' && msg.slug.trim() ? msg.slug.trim() : undefined;
          this.fields.hostShapers.set(msg.resynator, {
            shapers,
            ...(modelName ? { modelName } : {}),
            ...(slug ? { slug } : {}),
          });
        }
      }
    } else if (msg.type === 'PARAM_UPDATE' && typeof msg.index === 'number' && typeof msg.value === 'number') {
      this.fields.paramCache.set(msg.index, msg.value);
    } else if (msg.type === 'PRESET_LOADED' && Array.isArray(msg.values)) {
      for (let i = 0; i < msg.values.length; ++i) {
        this.fields.paramCache.set(i, msg.values[i]);
      }
    }
    for (const h of this.fields.handlers) {
      try { h(msg); } catch (err) { console.error('[WebBridge Handler Error]', err); }
    }
  }

  public send(msg: BridgeMessage) { sendFn(this.fields, msg); }
  public savePreset(preset: AxionikPreset, engineMode?: 'classic' | 'plus' | 'extended' | 'legacy'): boolean {
    try { const json = serializePreset(preset); this.send({ type: 'PRESET_SAVE', payload: json, engineMode }); return true; }
    catch { return false; }
  }
  public loadExpandedModelSlug(slug: string, resynator: 1 | 2) { this.send({ type: 'LOAD_EXPANDED_MODEL_SLUG', resynator, slug }); }

  public setActiveResonatorShapers(
    resynator: 1 | 2,
    shapers: Partial<AxionikResynatorShapersState>,
    slug?: string | null,
  ): boolean {
    const sanitized = sanitizeResynatorShapers(shapers);
    if (!sanitized) return false;
    const previous = this.fields.hostShapers.get(resynator);
    const merged: AxionikResynatorShapersState = { ...createDefaultResynatorShapers(), ...sanitized };
    let nextSlug = previous?.slug;
    if (slug === null) { nextSlug = undefined; }
    else if (typeof slug === 'string' && slug.trim()) { nextSlug = slug.trim(); }
    this.fields.hostShapers.set(resynator, {
      shapers: merged,
      ...(previous?.modelName ? { modelName: previous.modelName } : {}),
      ...(nextSlug ? { slug: nextSlug } : {}),
    });
    this.send({ type: 'SET_RESYNATOR_SHAPERS', resynator, shapers: merged });
    return true;
  }

  public getActiveResonatorShapers(resynator: 1 | 2) { return getActiveResonatorShapers(this.fields, resynator); }
  public getActiveExpandedModelSlug(resynator: 1 | 2) { return getActiveExpandedModelSlug(this.fields, resynator); }
  public sendAny(msg: Record<string, unknown>) { this.send(msg as BridgeMessage); }
  public setParam(index: number, value: number) { this.fields.paramCache.set(index, value); this.send({ type: 'PARAM_SET', index, value }); }
  public beginGesture(index: number) { if (this.fields.openGestures.has(index)) return; this.fields.openGestures.add(index); this.send({ type: 'PARAM_GESTURE_BEGIN', index }); }
  public endGesture(index: number) { if (!this.fields.openGestures.has(index)) return; this.fields.openGestures.delete(index); this.send({ type: 'PARAM_GESTURE_END', index }); }
  public endAllGestures() { for (const index of this.fields.openGestures) { this.send({ type: 'PARAM_GESTURE_END', index }); } this.fields.openGestures.clear(); }
  public onLocalParamSet(handler: LocalParamHandler) { onLocalParamSetFn(this.fields, handler); }
  public getParam(index: number, fallback?: number): number { return this.fields.paramCache.get(index) ?? fallback ?? 0; }
  public getAllCachedParams() { return Array.from(this.fields.paramCache.entries()); }
  public setUIState(key: string, value: any) { setUIStateFn(this.fields, key, value); }
  public getUIState(key: string): any { return this.fields.uiState.get(key); }
  public noteOn(note: number, velocity: number) { this.send({ type: 'NOTE_ON', note, velocity }); }
  public noteOff(note: number) { this.send({ type: 'NOTE_OFF', note }); }
  public pitchBend(value: number) { this.send({ type: 'PITCH_BEND', value }); }
  public modWheel(value: number) { this.send({ type: 'MOD_WHEEL', value }); }
  public channelPressure(value: number) { this.send({ type: 'CHANNEL_PRESSURE', value }); }
  public allNotesOff() { this.send({ type: 'ALL_NOTES_OFF' }); }
  public loadPresetScript(script: string) { this.send({ type: 'LOAD_PRESET_SCRIPT', script }); }
  public loadPresetSlot(slot: number) { this.send({ type: 'LOAD_PRESET_SLOT', slot }); }
  public loadModelSlot(slot: number, resynator: 1 | 2) { this.send({ type: 'LOAD_MODEL_SLOT', slot, resynator }); }
  public setEngineMode(mode: string) { setUIStateFn(this.fields, 'engineMode', mode); this.send({ type: 'SET_ENGINE_MODE', mode }); }
  public loadExpandedModelJson(resynator: 1 | 2, json: string) { this.send({ type: 'LOAD_EXPANDED_MODEL_JSON', resynator, json }); }
  public setBankFolderPath(path: string) { this.send({ type: 'SET_BANK_FOLDER_PATH', bank: 'neuron', path }); }
  public initPreset() { this.send({ type: 'INIT_PRESET' }); }
  public sendMidiCC(cc: number, value: number) { this.send({ type: 'MIDI_CC', cc, value }); }
  public setMasterVolume(volume: number) { const clamped = Math.max(0, Math.min(1, volume)); setUIStateFn(this.fields, 'masterVolume', clamped); this.send({ type: 'SET_MASTER_VOLUME', volume: clamped }); }
  public setOracleClipMode(enabled: boolean) { setUIStateFn(this.fields, 'oracleClipMode', enabled); this.send({ type: 'SET_ORACLE_CLIP_MODE', enabled }); }
  public scanBank() { this.send({ type: 'SCAN_BANK' }); }
  public deletePreset(presetName: string) { this.send({ type: 'DELETE_PRESET', presetName }); }
  public sendHardwareDump(target: 'HARDWARE_DUMP_CURRENT' | 'HARDWARE_DUMP_ALL_SOUNDS' | 'HARDWARE_DUMP_ALL_SETUPS' | 'HARDWARE_DUMP_ALL_MODELS') { this.send({ type: 'SEND_HARDWARE_DUMP', target }); }
  public onMessage(handler: MessageHandler): () => void { return onMessageFn(this.fields, handler); }
  public escapeHtmlInstance(str: string): string { return escapeHtmlInstanceFn(this.fields, str); }
  public escapeHtmlStatic(str: string): string { return escapeHtmlStaticFn(str); }
  public seedPresetSlotEnvelopes(slot: number) { seedPresetSlotEnvelopes(this.fields, slot); }
}
