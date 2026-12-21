// ABDAxionikVS — src/app/main-app-wiring.ts
// Cableado principal del frontend AxionikVS (parte 1: inicialización y DOM).

import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { TrajectoryStick2D } from '../ui/TrajectoryStick2D.js';
import { gestureForGroup, type ParamGestureHandlers } from '../ui/paramGesture.js';
import { getParameterSetStickLabels } from '../ui/stickLabels.js';
import { findExpandedModelCatalogEntry, resolveResynatorModelIdentity, type ResynatorModelIdentity } from '../ui/ResynatorModelIdentity.js';
import { getCanonicalModelName } from '../ui/NeuronCatalogMetadata.js';
import { createExtendedStateForSave } from '../ui/PresetModel.js';
import { getCanonicalPresetInfo } from '../ui/presetCategories.js';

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

export interface AppState {
  container: HTMLElement;
  app: HTMLElement;
  callbacks: AppCallbacks;
  drawerManager: any;
  navContainer: HTMLElement;
  lcdBarContainer: HTMLElement;
  workspace: HTMLElement;
  keyboardSection: HTMLElement;
  currentZoom: number;
  currentPresetName: string;
  currentR1ModelName: string;
  currentR2ModelName: string;
  currentR1ParameterSet: number;
  currentR2ParameterSet: number;
  targetResynatorForModelPick: 1 | 2;
  r1ScapeStick: TrajectoryStick2D | null;
  r1SphereStick: TrajectoryStick2D | null;
  r2ScapeStick: TrajectoryStick2D | null;
  r2SphereStick: TrajectoryStick2D | null;
  controllersPanel: any;
  silverPanel: any;
  blenderPanel: any;
  filterPanel: any;
  envelopeMasterPanel: any;
  shapersPanel: any;
  nukeDrawer: any;
  hardwareDumpsDrawer: any;
  calibrationDrawer: any;
  topLcdBar: any;
  bankDrawer: any;
  settingsModal: any;
  notices: any;
  history: any;
}

export const createAppState = (
  container: HTMLElement,
  app: HTMLElement,
  callbacks: AppCallbacks,
  drawerManager: any,
  themeManager: any,
  notices: any,
  history: any,
  settingsModal: any,
): AppState => {
  const currentZoom = parseFloat(document.body.style.zoom) || 1.0;

  return {
    container,
    app,
    callbacks,
    drawerManager,
    navContainer: document.createElement('header'),
    lcdBarContainer: document.createElement('section'),
    workspace: document.createElement('main'),
    keyboardSection: document.createElement('footer'),
    currentZoom,
    currentPresetName: '000 InitSound',
    currentR1ModelName: '511 sinew',
    currentR2ModelName: '511 sinew',
    currentR1ParameterSet: -1,
    currentR2ParameterSet: -1,
    targetResynatorForModelPick: 1,
    r1ScapeStick: null,
    r1SphereStick: null,
    r2ScapeStick: null,
    r2SphereStick: null,
    controllersPanel: null,
    silverPanel: null,
    blenderPanel: null,
    filterPanel: null,
    envelopeMasterPanel: null,
    shapersPanel: null,
    nukeDrawer: null,
    hardwareDumpsDrawer: null,
    calibrationDrawer: null,
    topLcdBar: null,
    bankDrawer: null,
    settingsModal,
    notices,
    history,
  };
};
