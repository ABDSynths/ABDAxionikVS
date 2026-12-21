// ABDAxionikVS — src/ui/parts/navbar/navbar-state.ts
// Interfaz de opciones y estado del AxionikNavbar.

export interface NavbarCallbacks {
  onConfigureFolder: () => void;
  onImportModelFolder: () => void;
  onImportModelZip: () => void;
  onLoadPreset: () => void;
  onSavePreset: () => void;
  onInitPreset: () => void;
  onToggleBank: () => void;
  onToggleNuke?: () => void;
  onToggleMatrix: () => void;
  onToggleMidiLearn?: () => void;
  onToggleHardwareDumps?: () => void;
  onToggleCalibration?: () => void;
  onToggleMfx: () => void;
  onToggleSettings?: () => void;
  onSelectPreset?: () => void;
  onSelectModel?: (resynator: 1 | 2) => void;
  onSelectEngineMode?: (mode: 'classic' | 'plus' | 'expanded') => void;
  onSelectTheme: (theme: string) => void;
  onToggleTheme: () => void;
  onZoom: (zoomLevel: number) => void;
  onOpenUnifiedBankManager?: () => void;
}

export interface NavbarCtx {
  container: HTMLElement;
  callbacks: NavbarCallbacks;
  navBarInstance: ReturnType<typeof import('@abdsynths/shared/components').createSynthNavBar> | null;
  presetNameEl: HTMLElement | null;
  r1ModelNameEl: HTMLElement | null;
  r2ModelNameEl: HTMLElement | null;
  activeVoicesEl: HTMLElement | null;
  cpuLoadEl: HTMLElement | null;
  currentTheme: string;
  currentZoom: number;
  currentEngineMode: 'classic' | 'plus' | 'expanded';
  compileTargetMode: 'classic' | 'plus' | 'expanded';
  unsubscribeLocale: (() => void) | null;
}

export function createNavbarCtx(
  container: HTMLElement,
  callbacks: NavbarCallbacks,
): NavbarCtx {
  return {
    container,
    callbacks,
    navBarInstance: null,
    presetNameEl: null,
    r1ModelNameEl: null,
    r2ModelNameEl: null,
    activeVoicesEl: null,
    cpuLoadEl: null,
    currentTheme: 'ms2000',
    currentZoom: 1.0,
    currentEngineMode: 'expanded',
    compileTargetMode: 'expanded',
    unsubscribeLocale: null,
  };
}
