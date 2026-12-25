// ABDAxionikVS — src/app/main-app-bootstrap.ts
// Punto de entrada principal del frontend ABDAxionikVS (< 165 líneas, 0 #hex/rgb).

import { createLcdPanel, createLcdScreen } from '@abdsynths/shared/components';
import { WebBridge } from '../bridge/WebBridge.js';
import { PARAM_DEFINITIONS } from '../generated/parameters.gen.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { DrawerManager } from '../ui/Drawers.js';
import { AxionikNavbar } from '../ui/Navbar.js';
import { ResynatorDrawer } from '../ui/ResynatorDrawer.js';
import { EffectsDrawer } from '../ui/EffectsDrawer.js';
import { BlenderDrawer } from '../ui/BlenderDrawer.js';
import { EnvelopeDrawer } from '../ui/EnvelopeDrawer.js';
import { MatrixDrawer } from '../ui/MatrixDrawer.js';
import { NukeDrawer } from '../ui/NukeDrawer.js';
import { SettingsDrawer } from '../ui/SettingsDrawer.js';
import { openAxionikUnifiedBankModal } from '../ui/axionikUnifiedBankModal.js';
import { createAxionikNotices } from '../ui/axionikNotices.js';
import { createAxionikHistory } from '../ui/axionikHistory.js';
import { createAxionikSettingsModal } from '../ui/axionikSettingsModal.js';
import { ThemeManager } from '../utils/themeManager.js';
import { initI18n } from '../i18n/index.js';
import { createAppState } from './main-app-wiring.js';
import { mountAxionikWorkspace } from './main-app-panels.js';
import { updateResynatorModelUI } from './main-app-ui.js';
import { bindWebBridgeEvents } from './main-app-events.js';
import { createDragDropHandler } from './main-app-dragdrop.js';

export async function bootstrapAxionikApp(): Promise<void> {
  const container = document.getElementById('app');
  if (!container) return;
  (window as any).createLcdScreen = createLcdScreen;
  (window as any).createLcdPanel = createLcdPanel;

  initI18n();
  const themeManager = new ThemeManager();
  themeManager.setTheme('ms2000');

  container.innerHTML = '';
  const drawerManager = new DrawerManager(container);
  const notices = createAxionikNotices();
  const history = createAxionikHistory();
  const settingsModal = createAxionikSettingsModal({ themeManager });

  let state: any = null;
  const openDrawer = (id: string, content: HTMLElement) => drawerManager.openCustom(id, content);
  const actions = {
    openR1: () => openDrawer('r1-expanded', ResynatorDrawer.createContent({ resynator: 1, modelName: state.currentR1ModelName, parameterSet: state.currentR1ParameterSet, onSelectModel: () => { state.targetResynatorForModelPick = 1; state.bankDrawer?.open('models', 'r1'); }, onClose: () => drawerManager.close() })),
    openR2: () => openDrawer('r2-expanded', ResynatorDrawer.createContent({ resynator: 2, modelName: state.currentR2ModelName, parameterSet: state.currentR2ParameterSet, onSelectModel: () => { state.targetResynatorForModelPick = 2; state.bankDrawer?.open('models', 'r2'); }, onClose: () => drawerManager.close() })),
    openSilver: () => openDrawer('effects-rack', EffectsDrawer.createContent({ initialTab: 'silver', onClose: () => drawerManager.close() })),
    openEffects: (tab: any = 'filter') => openDrawer('effects-rack', EffectsDrawer.createContent({ initialTab: tab, onClose: () => drawerManager.close() })),
    openFilter: () => openDrawer('effects-rack', EffectsDrawer.createContent({ initialTab: 'filter', onClose: () => drawerManager.close() })),
    openBlender: () => openDrawer('blender-expanded', BlenderDrawer.createContent({ onClose: () => drawerManager.close() })),
    openEnvelope: (tab: any = '4l4t', shaper: 1 | 2 = 1) => openDrawer('envelope-expanded', EnvelopeDrawer.createContent({ initialShaper: shaper, initialTab: tab, onClose: () => drawerManager.close() })),
    openMatrix: () => openDrawer('matrix-expanded', MatrixDrawer.createContent({ initialTab: 'shapers', onClose: () => drawerManager.close() })),
    openSettings: () => openDrawer('settings-expanded', SettingsDrawer.createContent({
      onClose: () => drawerManager.close(),
      onConfigureFolder: (b: any) => state.bankDrawer?.promptConfigureFolder(b),
      onSelectEngineMode: (m: any) => { WebBridge.setEngineMode(m); state.bankDrawer?.setEngineMode(m); },
      onSelectTheme: (t: string) => { themeManager.setTheme(t); state.navbar?.setTheme(t); },
      onZoom: (z: number) => { state.currentZoom = z; document.body.style.zoom = String(z); state.navbar?.setZoom(z); },
      currentTheme: themeManager.getCurrentTheme(),
      currentZoom: state.currentZoom,
    })),
  };

  const callbacks = {
    onOpenBankPresets: () => state.bankDrawer?.open('presets', 'global'),
    onOpenBankModels: (r: 1 | 2) => { state.targetResynatorForModelPick = r; state.bankDrawer?.open('models', r === 1 ? 'r1' : 'r2'); },
    onOpenR1Drawer: actions.openR1, onOpenR2Drawer: actions.openR2,
    onOpenBlenderDrawer: actions.openBlender, onOpenSilverDrawer: actions.openSilver,
    onOpenEnvelopeDrawer: () => actions.openEnvelope('4l4t', 1), onOpenMatrixDrawer: actions.openMatrix,
    onSelectAdsrTarget: (s: 1 | 2 | 3, m: any) => state.shapersPanel?.selectEnvelopeTarget(s, m),
  };

  state = createAppState(container, container, callbacks, drawerManager, themeManager, notices, history, settingsModal);
  state.openR1Drawer = actions.openR1; state.openR2Drawer = actions.openR2;
  state.openBlenderDrawer = actions.openBlender; state.openSilverDrawer = actions.openSilver;
  state.openEnvelopeDrawer = actions.openEnvelope; state.openMatrixDrawer = actions.openMatrix;
  state.state = state;
  state.paramUpdateCtx = state;
  state.updateResynatorModelUI = (r: 1 | 2, slot: number, name?: string, ps?: number) => updateResynatorModelUI(state, r, slot, name, ps);
  state.applyAllParamsToUI = () => {
    state.controllersPanel?.updateLabels?.();
    state.silverPanel?.updateSilver?.();
    state.shapersPanel?.syncAll?.();
    state.topLcdBar?.refreshAll?.();
  };

  container.append(state.navContainer, state.lcdBarContainer, state.workspace, state.keyboardSection);

  state.navbar = new AxionikNavbar(state.navContainer, {
    onOpenBankPresets: callbacks.onOpenBankPresets,
    onOpenBankModels: callbacks.onOpenBankModels,
    onOpenUnifiedBankManager: () => openAxionikUnifiedBankModal(),
    onOpenSettings: actions.openSettings,
    onOpenR1Drawer: actions.openR1, onOpenR2Drawer: actions.openR2,
    onOpenSilverDrawer: actions.openSilver, onOpenEffectsDrawer: () => actions.openEffects('filter'),
    onOpenBlenderDrawer: actions.openBlender, onOpenMatrixDrawer: actions.openMatrix,
    onOpenEnvelopeDrawer: () => actions.openEnvelope('4l4t', 1),
    onOpenNukeDrawer: () => state.nukeDrawer?.open(),
    onSelectTheme: (t: string) => { themeManager.setTheme(t); state.navbar?.setTheme(t); },
    onZoom: (z: number) => { state.currentZoom = z; document.body.style.zoom = String(z); state.navbar?.setZoom(z); },
  });

  mountAxionikWorkspace(state, actions);
  state.nukeDrawer = new NukeDrawer(container, { onClose: () => drawerManager.close() }, drawerManager);
  state.dragDropHandler = createDragDropHandler(state);

  document.getElementById('btn-toggle-r1')?.addEventListener('click', () => WebBridge.setParam(ParamIdx.R1Switch, WebBridge.getParam(ParamIdx.R1Switch, 1) < 0.5 ? 1 : 0));
  document.getElementById('btn-toggle-r2')?.addEventListener('click', () => WebBridge.setParam(ParamIdx.R2Switch, WebBridge.getParam(ParamIdx.R2Switch, 1) < 0.5 ? 1 : 0));
  document.getElementById('btn-edit-r1')?.addEventListener('click', actions.openR1);
  document.getElementById('btn-edit-r2')?.addEventListener('click', actions.openR2);
  document.getElementById('btn-select-model-r1')?.addEventListener('click', () => callbacks.onOpenBankModels(1));
  document.getElementById('btn-select-model-r2')?.addEventListener('click', () => callbacks.onOpenBankModels(2));
  document.getElementById('btn-edit-silver')?.addEventListener('click', actions.openSilver);
  document.getElementById('btn-edit-blender')?.addEventListener('click', actions.openBlender);

  bindWebBridgeEvents(state);
  document.body?.classList.add('is-ready');
  WebBridge.send({ type: 'UI_READY' });
  console.log(`[ABDAxionikVS] Frontend inicializado (${PARAM_DEFINITIONS.length} parámetros, workspace montado).`);
}
