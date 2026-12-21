// ABDAxionikVS — src/app/main-app-midi.ts
// Lógica de MIDI para main.ts.

import { WebBridge } from '../bridge/WebBridge.js';
import type { AxionikDbModelEntry } from '@abdsynths/shared/contracts/axionikExpandedModel.js';

export interface AppStateForMidi {
  midiLearnStore: any;
  midiLearnParameters: any[];
  WebBridge: typeof WebBridge;
  PARAM_DEFINITIONS: any[];
  drawerManager: any;
  openMidiLearnDrawer: (focusParamIndex?: number) => void;
  bankDrawer: any;
}

export const initMidiLearn = (state: AppStateForMidi): void => {
  state.midiLearnParameters = state.PARAM_DEFINITIONS.map((p) => ({
    index: p.index,
    name: p.vstDisplay || p.key,
    group: p.group,
    key: p.key,
  }));

  state.midiLearnStore = createMidiLearnStore({
    storageKey: 'abd.axionik.midiLearn.v1',
    onSyncToHost: (payload: any) => {
      state.WebBridge.send({
        type: 'MIDI_LEARN_SYNC',
        mappings: payload.mappings,
        learningTargetIndex: payload.learningTargetIndex,
        learningTargetKey: payload.learningTargetKey,
        learnMode: payload.learnMode,
      });
    },
    onApplyParam: (targetIndex: number, _targetKey: string, normVal: number) => {
      const def = state.PARAM_DEFINITIONS[targetIndex];
      const min = def ? def.min : 0;
      const max = def ? def.max : 127;
      const rawVal = Math.round(min + normVal * (max - min));
      state.WebBridge.setParam(targetIndex, rawVal);
    },
  });

  state.openMidiLearnDrawer = (focusParamIndex = -1) => {
    const content = createMidiLearnDrawerContent({
      store: state.midiLearnStore,
      parameters: state.midiLearnParameters,
      focusParamIndex,
      synthName: 'ABDAxionikVS',
      onClose: () => state.drawerManager.close(),
    });
    state.drawerManager.openCustom('midi-learn-matrix', content);
  };

  state.midiLearnStore.subscribe((st: any) => {
    state.navbar?.setMidiLearnState(Boolean(st.isLearning), st.mappings?.length ?? 0, st.learnRemainingSeconds ?? 0);
  });
};

import { createMidiLearnStore } from '@abdsynths/shared/components';
import { createMidiLearnDrawerContent } from '@abdsynths/shared/components';
