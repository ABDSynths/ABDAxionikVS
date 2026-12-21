// ABDAxionikVS — src/ui/parts/envelopeDrawer/envelopeDrawer-types.ts
// Tipos e interfaz de opciones del EnvelopeDrawer.

export type EnvelopeDrawerTab = 'amp' | 'res' | 'free' | '4l4t';

export interface EnvelopeDrawerOptions {
  onClose: () => void;
  initialShaper?: 1 | 2;
  initialTab?: EnvelopeDrawerTab | 'all' | 'adsr' | 'routing';
}
