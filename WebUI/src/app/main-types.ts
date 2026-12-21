// ABDAxionikVS — src/app/main-types.ts
// Tipos para main.ts

export interface AppCallbacks {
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
