// ABDAxionikVS — src/app/main-app-bootstrap.ts
// Punto de entrada principal del frontend ABDAxionikVS.
// Coordina los submódulos de src/app/*.

import { WebBridge } from '../bridge/WebBridge.js';
import { PARAM_DEFINITIONS } from '../generated/parameters.gen.js';
import { DrawerManager } from '../ui/Drawers.js';
import { AxionikNavbar } from '../ui/Navbar.js';
import { BankDrawer } from '../ui/BankDrawer.js';
import { KeyboardStrip } from '../ui/KeyboardStrip.js';
import { ControllersPanel } from '../ui/ControllersPanel.js';
import { ShapersPanel } from '../ui/ShapersPanel.js';
import { SilverPanel } from '../ui/SilverPanel.js';
import { MasterOutputPanel } from '../ui/MasterOutputPanel.js';
import { ResynatorDrawer } from '../ui/ResynatorDrawer.js';
import { EffectsDrawer } from '../ui/EffectsDrawer.js';
import { BlenderDrawer } from '../ui/BlenderDrawer.js';
import { FilterPanel } from '../ui/FilterPanel.js';
import { EnvelopeMasterPanel } from '../ui/EnvelopeMasterPanel.js';
import { EnvelopeDrawer } from '../ui/EnvelopeDrawer.js';
import { MatrixDrawer } from '../ui/MatrixDrawer.js';
import { NukeDrawer } from '../ui/NukeDrawer.js';
import { TopLcdBar } from '../ui/TopLcdBar.js';
import { SettingsDrawer } from '../ui/SettingsDrawer.js';
import { HardwareDumpsDrawer } from '../ui/HardwareDumpsDrawer.js';
import { CalibrationDrawer } from '../ui/CalibrationDrawer.js';
import { DragDropHandler } from '../ui/DragDropHandler.js';
import { openAxionikUnifiedBankModal } from '../ui/axionikUnifiedBankModal.js';
import { createAxionikNotices } from '../ui/axionikNotices.js';
import { createAxionikHistory } from '../ui/axionikHistory.js';
import { createAxionikSettingsModal } from '../ui/axionikSettingsModal.js';
import { setupKeyboardShortcuts } from './keyboardShortcuts.js';
import { PresetSaveDialog } from '../ui/PresetSaveDialog.js';

import { createAppState } from './main-app-wiring.js';
import { applyPresetEngineMode, applyAxionikPreset } from './main-app-models.js';
import { initMidiLearn } from './main-app-midi.js';
import { updateResynatorModelUI } from './main-app-ui.js';
import { bindWebBridgeEvents } from './main-app-events.js';
import { createDragDropHandler } from './main-app-dragdrop.js';

export async function bootstrapAxionikApp(): Promise<void> {
  const container = document.getElementById('app');
  if (!container) return;

  const callbacks = {
    onOpenBankPresets: () => state.bankDrawer?.open('presets', 'global'),
    onOpenBankModels: (resynator: 1 | 2) => {
      state.targetResynatorForModelPick = resynator;
      state.bankDrawer?.open('models', resynator === 1 ? 'r1' : 'r2');
    },
    onOpenR1Drawer: () => state.openR1Drawer?.(),
    onOpenR2Drawer: () => state.openR2Drawer?.(),
    onOpenBlenderDrawer: () => state.openBlenderDrawer?.(),
    onOpenSilverDrawer: () => state.openSilverDrawer?.(),
    onOpenEnvelopeDrawer: () => state.openEnvelopeDrawer?.(),
    onOpenMatrixDrawer: () => state.openMatrixDrawer?.(),
    onSelectPresetSlot: (slot: number) => {},
    onInitSound: () => {},
    onSelectAdsrTarget: (shaper: 1 | 2 | 3, mode: 'amp' | 'res' | 'free' | 'filter') => state.shapersPanel?.selectEnvelopeTarget(shaper, mode),
  };

  const state = createAppState(container, container, callbacks, state.drawerManager, state.themeManager, state.notices, state.history, state.settingsModal);

  state.container.innerHTML = '';
  state.app.appendChild(state.navContainer);
  state.app.appendChild(state.lcdBarContainer);
  state.app.appendChild(state.workspace);
  state.app.appendChild(state.keyboardSection);

  state.navbar = new AxionikNavbar(state.navContainer, {
    onOpenBankPresets: () => state.bankDrawer?.open('presets', 'global'),
    onOpenBankModels: (resynator) => {
      state.targetResynatorForModelPick = resynator;
      state.bankDrawer?.open('models', resynator === 1 ? 'r1' : 'r2');
    },
    onOpenR1Drawer: () => state.openR1Drawer?.(),
    onOpenR2Drawer: () => state.openR2Drawer?.(),
    onOpenBlenderDrawer: () => state.openBlenderDrawer?.(),
    onOpenSilverDrawer: () => state.openSilverDrawer?.(),
    onOpenEnvelopeDrawer: () => state.openEnvelopeDrawer?.(),
    onOpenMatrixDrawer: () => state.openMatrixDrawer?.(),
    onSelectPresetSlot: (slot: number) => {},
    onInitSound: () => {},
    onSelectAdsrTarget: (shaper: 1 | 2 | 3, mode: 'amp' | 'res' | 'free' | 'filter') => state.shapersPanel?.selectEnvelopeTarget(shaper, mode),
  });

  document.body?.classList.add('is-ready');
  WebBridge.send({ type: 'UI_READY' });
  console.log(`[ABDAxionikVS] Frontend inicializado (${PARAM_DEFINITIONS.length} parámetros, SynthNavBar montado).`);
}
