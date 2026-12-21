// ABDAxionikVS — ui/axionikHistory.ts
// Adaptador de HistoryManager de @abdsynths/shared para Undo/Redo + Compare A/B
// sobre el snapshot de parámetros del motor a través de WebBridge y PARAM_DEFINITIONS.

import { createHistoryManager } from '@abdsynths/shared/components';
import { PARAM_DEFINITIONS } from '../generated/parameters.gen.js';
import { WebBridge } from '../bridge/WebBridge.js';

export function createAxionikHistory({
  getSnapshot,
  applySnapshot,
  onRestore,
} = {}) {
  const history = createHistoryManager({
    maxSteps: 60,
    coalesceMs: 350,
    serialize: (s) => JSON.stringify(s),
    deserialize: (raw) => JSON.parse(raw),
  });

  const snapshot = () => {
    const params: Record<string, number> = {};
    for (const p of PARAM_DEFINITIONS) {
      const v = WebBridge.getParam?.(p.index, 0);
      if (v !== undefined) params[p.index] = v;
    }
    return { params };
  };

  async function restore(state) {
    if (!state) return;
    if (state.params) {
      for (const [idxStr, val] of Object.entries(state.params)) {
        const idx = parseInt(idxStr, 10);
        if (!isNaN(idx)) WebBridge.setParam(idx, val);
      }
    }
    onRestore?.();
  }

  async function undo() {
    const result = history.undo();
    if (!result) return false;
    await restore(result.state);
    return true;
  }

  async function redo() {
    const result = history.redo();
    if (!result) return false;
    await restore(result.state);
    return true;
  }

  async function compare() {
    const result = history.toggleCompare(snapshot());
    if (!result) return null;
    await restore(result.state);
    return result.mode;
  }

  return {
    history,
    undo,
    redo,
    compare,
    snapshot,
    initBaseline: () => history.init(snapshot()),
    getStatus: () => history.getStatus(),
    onChange: (cb) => history.onChange(cb),
  };
}
