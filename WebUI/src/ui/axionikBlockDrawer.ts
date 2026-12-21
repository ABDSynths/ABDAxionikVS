// ABDAxionikVS — ui/axionikBlockDrawer.ts
// Drawer de bloques Hartmann Neuron envolviendo createBlockDrawer de @abdsynths/shared/components/unit-kit.
// Zonas: basic / expanded / shared. Apertura/cierre LIFO. Soporte ES/EN.

import { createBlockDrawer } from '@abdsynths/shared/components/unit-kit';

const BLOCK_IDS = [
  'resynator1',
  'resynator2',
  'blender',
  'silver',
  'shapers',
  'envelopes',
  'matrix',
  'effects',
];

const BLOCK_TITLES = {
  en: {
    resynator1: 'Resynator 1',
    resynator2: 'Resynator 2',
    blender: 'Blender',
    silver: 'Silver Rack',
    shapers: 'Shapers',
    envelopes: 'Envelopes',
    matrix: 'Modulation Matrix',
    effects: 'Effects Rack',
  },
  es: {
    resynator1: 'Resynator 1',
    resynator2: 'Resynator 2',
    blender: 'Blender',
    silver: 'Rack Silver',
    shapers: 'Shapers',
    envelopes: 'Envolventes',
    matrix: 'Matriz de Modulación',
    effects: 'Rack de Efectos',
  },
};

export function createAxionikBlockDrawer(opts = {}) {
  const { getLocale = () => 'en', t = null, ...rest } = opts;
  const drawer = createBlockDrawer({ ...rest, getLocale, t });
  const stack: string[] = [];

  function titleFor(blockId: string) {
    const loc = getLocale() === 'es' ? 'es' : 'en';
    return BLOCK_TITLES[loc][blockId] ?? blockId;
  }

  function openBlock(blockId: string) {
    if (!BLOCK_IDS.includes(blockId)) return false;
    stack.push(blockId);
    drawer.openBlock({ id: blockId, title: titleFor(blockId) });
    return true;
  }

  function closeLast() {
    const id = stack.pop();
    if (id) drawer.close();
    return id;
  }

  function closeAll() {
    while (stack.length) stack.pop();
    drawer.close();
  }

  return {
    openBlock,
    closeLast,
    closeAll,
    getStack: () => [...stack],
    isOpen: drawer.isOpen,
    getCurrentBlock: drawer.getCurrentBlock,
    sync: drawer.sync,
    refresh: drawer.refresh,
    setLocale: drawer.setLocale,
    close: drawer.close,
    destroy: drawer.destroy,
    getDrawer: drawer.getDrawer,
  };
}
