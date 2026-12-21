// ABDAxionikVS — src/ui/parts/effectsDrawer/effectsDrawer-types.ts
// Tipos e interfaz de opciones del EffectsDrawer.

export type EffectsDrawerBlock = 'filter' | 'silver' | 'master' | 'all';

export interface EffectsDrawerOptions {
  onClose: () => void;
  initialBlock?: EffectsDrawerBlock;
}
