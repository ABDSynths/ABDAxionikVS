// ABDAxionikVS — src/ui/parts/topLcdBar/topLcdBar-mount.ts
// Montaje de HTML para TopLcdBar.

import { renderMiniAdsrCardHtml } from './topLcdBar-adsr.js';
import { composeCenterIdleLines } from './topLcdBar-state.js';
import { formatEditingItem } from './topLcdBar-state.js';
import { nudgeParameter } from './topLcdBar-state.js';
import type { TopLcdBarCallbacks } from './topLcdBar-types.js';

export function mountTopLcdBar(
  container: HTMLElement,
  callbacks: TopLcdBarCallbacks,
  paramMap: Map<number, any>,
  menuTree: any[]
): {
  r1Screen: any;
  r2Screen: any;
  centerPanel: any;
  silverScreen: any;
  miniAdsrDisplays: any[];
  nrpnBadgeEl: HTMLElement | null;
  stickRecBadgeEl: HTMLElement | null;
} {
  container.className = 'top-lcd-bar';
  container.setAttribute('role', 'region');
  container.setAttribute('aria-label', 'Hartmann Neuron Top LCD Console & Telemetry');

  container.innerHTML = `
    <div class="synth-row top-lcd-bar__grid">
      <div class="col-span-2 top-lcd-zone top-lcd-zone--r1">
        <div class="top-lcd-zone__row1">
          <div class="top-lcd-zone__side">
            <span class="top-lcd-zone__badge">RESYNATOR 1</span>
            <button type="button" class="top-lcd-mini-btn" id="lcd-btn-r1-model" title="Seleccionar Modelo para Resynator 1">MODEL ▾</button>
            <button type="button" class="top-lcd-mini-btn" id="lcd-btn-r1-edit" title="Abrir Drawer de Resynator 1">EDIT</button>
          </div>
          <div class="top-lcd-mini-screen-mount" id="lcd-r1-screen-mount" title="Resynator 1 Display"></div>
        </div>
        <div class="top-lcd-zone__row2">
          ${renderMiniAdsrCardHtml('lcd-r1-amp', 'R1 AMP', 'R1 AmpEnv [200..203]', [4, 28, 127, 50])}
          ${renderMiniAdsrCardHtml('lcd-r1-res', 'R1 RES', 'R1 ResEnv [182..185]', [74, 84, 32, 57])}
          ${renderMiniAdsrCardHtml('lcd-r1-free', 'R1 FREE', 'R1 FreeEnv [205..208]', [32, 68, 54, 72])}
        </div>
      </div>

      <div class="col-span-2 top-lcd-zone top-lcd-zone--r2">
        <div class="top-lcd-zone__row1">
          <div class="top-lcd-zone__side">
            <span class="top-lcd-zone__badge">RESYNATOR 2</span>
            <button type="button" class="top-lcd-mini-btn" id="lcd-btn-r2-model" title="Seleccionar Modelo para Resynator 2">MODEL ▾</button>
            <button type="button" class="top-lcd-mini-btn" id="lcd-btn-r2-edit" title="Abrir Drawer de Resynator 2">EDIT</button>
          </div>
          <div class="top-lcd-mini-screen-mount" id="lcd-r2-screen-mount" title="Resynator 2 Display"></div>
        </div>
        <div class="top-lcd-zone__row2">
          ${renderMiniAdsrCardHtml('lcd-r2-amp', 'R2 AMP', 'R2 AmpEnv [230..233]', [18, 46, 108, 58])}
          ${renderMiniAdsrCardHtml('lcd-r2-res', 'R2 RES', 'R2 ResEnv [212..215]', [52, 76, 44, 63])}
          ${renderMiniAdsrCardHtml('lcd-r2-free', 'R2 FREE', 'R2 FreeEnv [235..238]', [60, 30, 88, 46])}
        </div>
      </div>

      <div class="col-span-2 top-lcd-zone top-lcd-zone--central">
        <div class="top-lcd-zone__row1 top-lcd-zone__row1--console">
          <div class="top-lcd-pages" role="group" aria-label="LCD Quick Page Select">
            <button type="button" class="lcd-nav-btn top-lcd-page-btn" data-branch="0" title="Sound & Global Settings">SND</button>
            <button type="button" class="lcd-nav-btn top-lcd-page-btn" data-branch="1" title="Resynator 1 Parameters">R1</button>
            <button type="button" class="lcd-nav-btn top-lcd-page-btn" data-branch="2" title="Blender & Slicer Parameters">BLD</button>
            <button type="button" class="lcd-nav-btn top-lcd-page-btn" data-branch="3" title="Resynator 2 Parameters">R2</button>
            <button type="button" class="lcd-nav-btn top-lcd-page-btn" data-branch="4" title="Silver Filter & Multi-FX">SLV</button>
            <button type="button" class="lcd-nav-btn top-lcd-page-btn" data-branch="5" title="Shapers ADSR & LFO">SHP</button>
            <button type="button" class="lcd-nav-btn top-lcd-page-btn" data-branch="6" title="Modulation & NUKE Macros">MOD</button>
            <button type="button" class="lcd-nav-btn top-lcd-page-btn" data-branch="7" title="Master Delay & Reverb FX">MFX</button>
          </div>
          <div class="top-lcd-panel-host" id="lcd-center-panel-mount"></div>
          <div class="top-lcd-navstick-wrap" title="Hartmann Hardware 4-Way Navigation Stick + Center Enter">
            <div class="top-lcd-navstick" id="lcd-nav-stick" tabindex="0" role="group" aria-label="Hardware 4-Way Navigation Stick">
              <button type="button" class="top-lcd-navstick__dir top-lcd-navstick__dir--up" data-nav-dir="up" title="Stick Up" aria-label="Stick Up">▲</button>
              <button type="button" class="top-lcd-navstick__dir top-lcd-navstick__dir--left" data-nav-dir="left" title="Stick Left" aria-label="Stick Left">◀</button>
              <button type="button" class="top-lcd-navstick__center" id="lcd-nav-stick-enter" title="Stick Push / Enter" aria-label="Enter">ENT</button>
              <button type="button" class="top-lcd-navstick__dir top-lcd-navstick__dir--right" data-nav-dir="right" title="Stick Right" aria-label="Stick Right">▶</button>
              <button type="button" class="top-lcd-navstick__dir top-lcd-navstick__dir--down" data-nav-dir="down" title="Stick Down" aria-label="Stick Down">▼</button>
            </div>
          </div>
        </div>

        <div class="top-lcd-zone__row2 top-lcd-zone__row2--console">
          ${renderMiniAdsrCardHtml('lcd-filt-adsr', 'FLT ENV', 'Silver Filter ADSR [355..358]', [65, 75, 79, 89])}
          <div class="top-lcd-mini-screen-mount top-lcd-mini-screen-mount--silver" id="lcd-silver-screen-mount" title="Silver Filter Display"></div>
          <div class="top-lcd-console-meta">
            <div class="top-lcd-preset-steppers">
              <button type="button" class="top-lcd-mini-btn" id="lcd-preset-prev" title="Preset Anterior">◀</button>
              <button type="button" class="top-lcd-mini-btn" id="lcd-preset-browse" title="Abrir Navegador de Presets">PRESET</button>
              <button type="button" class="top-lcd-mini-btn" id="lcd-preset-next" title="Preset Siguiente">▶</button>
            </div>
            <div class="top-lcd-badges">
              <span class="top-lcd-badge" id="lcd-stick-rec-badge" title="Estado del Grabador Vectorial de Sticks">STK: IDLE</span>
              <span class="top-lcd-badge top-lcd-badge--nrpn" id="lcd-nrpn-badge" title="NRPN de 14 bits">NRPN 02:18</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const adsrConfigs: Array<{
    idPrefix: string;
    baseParamIdx: number;
    label: string;
    defaultAdsr: [number, number, number, number];
    shaper: 1 | 2 | 3;
    mode: 'amp' | 'res' | 'free' | 'filter';
  }> = [
    { idPrefix: 'lcd-r1-amp', baseParamIdx: 200, label: 'R1 AMP', defaultAdsr: [4, 28, 127, 50], shaper: 1, mode: 'amp' },
    { idPrefix: 'lcd-r1-res', baseParamIdx: 182, label: 'R1 RES', defaultAdsr: [74, 84, 32, 57], shaper: 1, mode: 'res' },
    { idPrefix: 'lcd-r1-free', baseParamIdx: 205, label: 'R1 FREE', defaultAdsr: [32, 68, 54, 72], shaper: 1, mode: 'free' },
    { idPrefix: 'lcd-r2-amp', baseParamIdx: 230, label: 'R2 AMP', defaultAdsr: [18, 46, 108, 58], shaper: 2, mode: 'amp' },
    { idPrefix: 'lcd-r2-res', baseParamIdx: 212, label: 'R2 RES', defaultAdsr: [52, 76, 44, 63], shaper: 2, mode: 'res' },
    { idPrefix: 'lcd-r2-free', baseParamIdx: 235, label: 'R2 FREE', defaultAdsr: [60, 30, 88, 46], shaper: 2, mode: 'free' },
    { idPrefix: 'lcd-filt-adsr', baseParamIdx: 355, label: 'FLT ENV', defaultAdsr: [65, 75, 79, 89], shaper: 3, mode: 'filter' },
  ];

  const miniAdsrDisplays = adsrConfigs.map((cfg) => ({
    boxEl: container.querySelector(`#${cfg.idPrefix}-box`),
    halo: container.querySelector(`#${cfg.idPrefix}-halo`),
    core: container.querySelector(`#${cfg.idPrefix}-core`),
    valText: container.querySelector(`#${cfg.idPrefix}-vals`),
    baseParamIdx: cfg.baseParamIdx,
    label: cfg.label,
    defaultAdsr: cfg.defaultAdsr,
    shaper: cfg.shaper,
    mode: cfg.mode,
  }));

  const nrpnBadgeEl = container.querySelector('#lcd-nrpn-badge');
  const stickRecBadgeEl = container.querySelector('#lcd-stick-rec-badge');

  const r1Mount = container.querySelector('#lcd-r1-screen-mount') as HTMLElement | null;
  let r1Screen: any = null;
  if (r1Mount) {
    r1Screen = (window as any).createLcdScreen(r1Mount, {
      lines: 2, widthChars: 30, measure: () => 30,
    });
  }

  const r2Mount = container.querySelector('#lcd-r2-screen-mount') as HTMLElement | null;
  let r2Screen: any = null;
  if (r2Mount) {
    r2Screen = (window as any).createLcdScreen(r2Mount, {
      lines: 2, widthChars: 30, measure: () => 30,
    });
  }

  const centerMount = container.querySelector('#lcd-center-panel-mount') as HTMLElement | null;
  let centerPanel: any = null;
  if (centerMount) {
    centerPanel = (window as any).createLcdPanel(centerMount, {
      menu: menuTree.map((branch: any) => ({
        label: branch.label,
        sub: (branch.sub ?? []).map((leaf: any) => ({
          label: leaf.label,
          paramId: leaf.paramIdx !== undefined ? String(leaf.paramIdx) : leaf.actionId,
          type: leaf.type ?? 'parameter',
          choices: leaf.choices,
        })),
      })),
      lines: 2, widthChars: 34,
      screen: { measure: () => 34, previewMs: 2400 },
      idle: () => composeCenterIdleLines(paramMap),
      editValue: (item: any) => formatEditingItem(item, paramMap),
      hooks: {
        onEdit: (paramId: string, delta: number) => {
          const idx = Number(paramId);
          if (!Number.isFinite(idx)) return;
          nudgeParameter(idx, delta, paramMap, (window as any).WebBridge);
        },
        onAction: (item: any) => {
          if (item?.paramId === 'BROWSE_PRESETS') {
            callbacks.onOpenBankPresets?.();
          } else if (item?.paramId === 'INIT_SOUND') {
            callbacks.onInitSound?.();
          } else if (item?.paramId === 'OPEN_MATRIX') {
            callbacks.onOpenMatrixDrawer?.();
          }
        },
        onIdle: () => {},
      },
    });
  }

  const silverMount = container.querySelector('#lcd-silver-screen-mount') as HTMLElement | null;
  let silverScreen: any = null;
  if (silverMount) {
    silverScreen = (window as any).createLcdScreen(silverMount, {
      lines: 2, widthChars: 28, measure: () => 28,
    });
  }

  return { r1Screen, r2Screen, centerPanel, silverScreen, miniAdsrDisplays, nrpnBadgeEl, stickRecBadgeEl };
}
