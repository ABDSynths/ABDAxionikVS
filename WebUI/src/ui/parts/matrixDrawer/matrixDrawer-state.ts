// ABDAxionikVS — src/ui/parts/matrixDrawer/matrixDrawer-state.ts
// Tipos e interfaz de opciones del MatrixDrawer.

export type MatrixTabId = 'all' | 'macros' | 'controllers' | 'free';

export interface MatrixDrawerOptions {
  onClose: () => void;
  initialTab?: MatrixTabId;
}
