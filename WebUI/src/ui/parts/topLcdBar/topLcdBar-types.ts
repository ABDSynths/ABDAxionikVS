// ABDAxionikVS — src/ui/parts/topLcdBar/topLcdBar-types.ts
// Tipos e interfaz de callbacks para TopLcdBar.

export interface TopLcdBarCallbacks {
  onOpenBankPresets?: () => void;
  onOpenBankModels?: (resynator: 1 | 2) => void;
  onOpenR1Drawer?: () => void;
  onOpenR2Drawer?: () => void;
  onOpenBlenderDrawer?: () => void;
  onOpenSilverDrawer?: () => void;
  onOpenEnvelopeDrawer?: () => void;
  onOpenMatrixDrawer?: () => void;
  onSelectPresetSlot?: (slot: number) => void;
  onInitSound?: () => void;
  onSelectAdsrTarget?: (shaper: 1 | 2 | 3, mode: 'amp' | 'res' | 'free' | 'filter') => void;
}

export interface LcdMenuItem {
  label: string;
  paramIdx?: number;
  type?: 'parameter' | 'action';
  actionId?: string;
  choices?: string[];
  sub?: LcdMenuItem[];
}

export interface MiniAdsrRefs {
  boxEl: HTMLElement | null;
  halo: SVGPolylineElement | null;
  core: SVGPolylineElement | null;
  valText: HTMLElement | null;
  baseParamIdx: number;
  label: string;
  defaultAdsr: [number, number, number, number];
  shaper: 1 | 2 | 3;
  mode: 'amp' | 'res' | 'free' | 'filter';
}
