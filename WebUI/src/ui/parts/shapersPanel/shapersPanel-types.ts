// ABDAxionikVS — src/ui/parts/shapersPanel/shapersPanel-types.ts
// Tipos e interfaz de opciones del ShapersPanel.

export interface ShapersPanelOptions {
  onEditR1?: () => void;
  onEditR2?: () => void;
  onEditSilver?: () => void;
  onEditFreeEnv?: () => void;
  onEditShaper?: (shaper: 1 | 2, mode: 'amp' | 'res' | 'free') => void;
  onEditShaper3?: (mode: 'filter' | 'efx') => void;
}

export interface WheelSlot {
  wheel: any;
  ladder: any;
  readoutEl: HTMLElement;
  labelPrimaryEl: HTMLElement;
  subPillEl: HTMLElement;
}
