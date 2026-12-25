// ABDAxionikVS — src/app/main-app-events.ts
// Eventos del bridge y UI para main.ts.

import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { PARAM_DEFINITIONS } from '../generated/parameters.gen.js';
import { handleParamUpdate } from './paramUpdate.js';
import type { BankDrawer } from '../ui/BankDrawer.js';
import type { HardwareHostEvent } from '../ui/hardwareDumpsContracts.js';
import type { ResynatorModelIdentity } from '../ui/ResynatorModelIdentity.js';
import { findExpandedModelCatalogEntry } from '../ui/ResynatorModelIdentity.js';

export interface AppStateForEvents {
  state: any;
  bankDrawer: any;
  navbar: any;
  topLcdBar: any;
  controllersPanel: any;
  silverPanel: any;
  shapersPanel: any;
  nukeDrawer: any;
  hardwareDumpsDrawer: any;
  paramUpdateCtx: any;
  updateResynatorModelUI: any;
  applyAllParamsToUI: any;
}

export const bindWebBridgeEvents = (state: AppStateForEvents): void => {
  WebBridge.onMessage((msg: any) => {
    if (msg.type === 'BANK_CATALOG_SYNC') {
      state.bankDrawer.syncCatalogFromHost(msg as Parameters<BankDrawer['syncCatalogFromHost']>[0]);
    } else if (msg.type === 'RESYNATOR_SHAPERS') {
      if ((msg.resynator === 1 || msg.resynator === 2) && msg.ok === true && typeof msg.modelName === 'string' && msg.modelName) {
        const rSlot = msg.resynator;
        const catalogEntry = findExpandedModelCatalogEntry(
          state.bankDrawer?.getAxionikModels(),
          { slug: typeof msg.slug === 'string' ? msg.slug : undefined, name: msg.modelName },
        );
        state.updateResynatorModelUI(rSlot, 900 + rSlot, `[EXP] ${msg.modelName}`, catalogEntry?.parameterSet);
        state.navbar?.setModelName(rSlot, `[EXP] ${msg.modelName}`);
        if (rSlot === 1) WebBridge.setParam(ParamIdx.R1ModellIndex, 901);
        else WebBridge.setParam(ParamIdx.R2ModellIndex, 902);
      }
    } else if (msg.type === 'PRESET_LOADED') {
      if (typeof msg.name === 'string' && msg.name) {
        state.state.currentPresetName = msg.name;
        state.navbar.setPresetName(msg.name);
        state.topLcdBar?.setPresetInfo(0, msg.name);
      }
      const r1 = typeof msg.r1Model === 'number' ? msg.r1Model : 511;
      const r2 = typeof msg.r2Model === 'number' ? msg.r2Model : 511;
      const r1Identity = state.updateResynatorModelUI(1, r1);
      const r2Identity = state.updateResynatorModelUI(2, r2);
      state.navbar.setModelName(1, `#${String(r1).padStart(3, '0')} ${r1Identity.name}`);
      state.navbar?.setModelName(2, `#${String(r2).padStart(3, '0')} ${r2Identity.name}`);

      if (Array.isArray(msg.values)) {
        state.applyAllParamsToUI(msg.values);
      }
      state.controllersPanel?.updateLabels();
      state.silverPanel?.updateSilver();
      state.shapersPanel?.syncAll();
      state.nukeDrawer?.syncAll();
      state.topLcdBar?.refreshAll();
      state.hardwareDumpsDrawer?.refreshLiveInspector();
      state.navbar?.setHardwareDumpsUnread(state.hardwareDumpsDrawer?.getUnreadCount() ?? 0);
    } else if (msg.type === 'TELEMETRY') {
      if (typeof msg.activeVoices === 'number') {
        state.navbar.setVoices(msg.activeVoices);
        state.topLcdBar?.setVoices(msg.activeVoices);
      }
      if (typeof msg.cpuUsage === 'number') state.navbar?.setCpuLoad(msg.cpuUsage);
    } else if (msg.type === 'PARAM_UPDATE') {
      handleParamUpdate(msg.index, msg.value, state.paramUpdateCtx);
      state.topLcdBar?.onParamUpdated(msg.index, msg.value, true);
      state.hardwareDumpsDrawer?.onParamUpdated();
      if (msg.index >= 363 && msg.index <= 428) {
        state.controllersPanel?.updateLabels();
      }
      if ((msg.index >= 271 && msg.index <= 278) || msg.index === 281 || msg.index === 282 || msg.index === 327 || msg.index === 328) {
        state.silverPanel?.updateSilver(msg.index);
        if (msg.index === 271) state.silverPanel?.updateSilverToggle(msg.value > 0.5);
      }
    } else if (msg.type === 'ENGINE_MODE_CHANGED') {
      const rawMode = String(msg.mode || 'expanded');
      const normMode: 'classic' | 'plus' | 'expanded' = rawMode === 'classic' ? 'classic' : rawMode === 'plus' || rawMode === 'classic-enhanced' ? 'plus' : 'expanded';
      const rawCompile = String(msg.compileTargetMode || 'expanded');
      const normCompile: 'classic' | 'plus' | 'expanded' = rawCompile === 'classic' ? 'classic' : rawCompile === 'plus' ? 'plus' : 'expanded';
      state.navbar?.setEngineMode(normMode, normCompile);
      state.bankDrawer?.setEngineMode(normMode);
    } else if (msg.type === 'EXPANDED_MODEL_PREFLIGHT') {
      const rSlot: 1 | 2 = msg.resynator === 2 ? 2 : 1;
      if (msg.ok) {
        const mName = String(msg.modelName || 'Expanded Model');
        const adaptCount = Number(msg.adaptationsCount || 0);
        const catalogEntry = findExpandedModelCatalogEntry(
          state.bankDrawer?.getAxionikModels(),
          { name: mName },
        );
        state.updateResynatorModelUI(rSlot, 900 + rSlot, `[EXP] ${mName}`, catalogEntry?.parameterSet);
        state.navbar?.setModelName(rSlot, `[EXP] ${mName}`);
        state.dragDropHandler?.showToast(
          adaptCount > 0
            ? `[RESYNATOR ${rSlot} V2] Loaded "${mName}" (${adaptCount} adaptations applied)`
            : `[RESYNATOR ${rSlot} V2] Loaded "${mName}"`,
          3600,
        );
      } else {
        const errText = String(msg.firstError || 'Preflight rejected model');
        state.dragDropHandler?.showToast(`[PREFLIGHT BLOCKED R${rSlot}] ${errText}`, 4800);
      }
    } else if (msg.type === 'MIDI_LEARN_STATE') {
      state.midiLearnStore.syncFromHost(msg as any);
    } else if (msg.type === 'MIDI_ACTIVITY') {
      state.midiLearnStore.recordActivity(msg as any);
    } else if (typeof msg.type === 'string' && msg.type.startsWith('HARDWARE_')) {
      state.hardwareDumpsDrawer?.onMessage(msg as unknown as HardwareHostEvent);
      if (msg.type === 'HARDWARE_RX_COMPLETE' && msg.count != null && typeof msg.count === 'number') {
        state.navbar?.setHardwareDumpsUnread(msg.count);
      }
    }
  });
};


