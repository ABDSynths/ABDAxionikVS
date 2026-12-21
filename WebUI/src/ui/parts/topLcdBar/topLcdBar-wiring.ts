// ABDAxionikVS — src/ui/parts/topLcdBar/topLcdBar-wiring.ts
// Clase TopLcdBar con cableado y delegado a submódulos.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { PARAM_DEFINITIONS } from '../../../generated/parameters.gen.js';
import { mountTopLcdBar } from './topLcdBar-mount.js';
import { bindTopLcdBarEvents } from './topLcdBar-events.js';
import { buildMenuTree } from './topLcdBar-menu.js';
import {
  refreshR1Screen,
  refreshR2Screen,
  refreshSilverScreen,
  refreshMiniAdsrDisplays,
} from './topLcdBar-refresh.js';
import { formatGraphEditorValue, computeMiniAdsrPoints } from './topLcdBar-adsr.js';
import { buildWriteCompletedNotice } from '@abdsynths/shared/components';
import type { TopLcdBarCallbacks } from './topLcdBar-types.js';
import type { ParamDefinition } from '../../../generated/parameters.gen.js';

export class TopLcdBar {
  private container: HTMLElement;
  private callbacks: TopLcdBarCallbacks;

  private r1Screen: any = null;
  private r2Screen: any = null;
  private centerPanel: any = null;
  private silverScreen: any = null;

  private miniAdsrDisplays: any[] = [];

  private nrpnBadgeEl: HTMLElement | null = null;
  private stickRecBadgeEl: HTMLElement | null = null;
  private pageButtons: Map<string, HTMLButtonElement> = new Map();

  private currentPresetSlot: number = 0;
  private currentPresetName: string = '000 InitSound';
  private r1ModelSlot: number = 511;
  private r1ModelName: string = 'sinew';
  private r2ModelSlot: number = 511;
  private r2ModelName: string = 'sinew';
  private activeVoices: number = 0;
  private lastTouchedParamIdx: number = ParamIdx.FilterFreq;

  private paramMap: Map<number, ParamDefinition> = new Map();
  private menuTree: any[] = [];

  constructor(container: HTMLElement, callbacks: TopLcdBarCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    for (const def of PARAM_DEFINITIONS) {
      this.paramMap.set(def.index, def);
    }
    this.menuTree = buildMenuTree();
    const mounted = mountTopLcdBar(
      container,
      callbacks,
      this.paramMap,
      this.menuTree
    );
    this.r1Screen = mounted.r1Screen;
    this.r2Screen = mounted.r2Screen;
    this.centerPanel = mounted.centerPanel;
    this.silverScreen = mounted.silverScreen;
    this.miniAdsrDisplays = mounted.miniAdsrDisplays;
    this.nrpnBadgeEl = mounted.nrpnBadgeEl;
    this.stickRecBadgeEl = mounted.stickRecBadgeEl;

    bindTopLcdBarEvents(
      container,
      callbacks,
      this.centerPanel,
      this.miniAdsrDisplays,
      this.r1Screen,
      this.r2Screen,
      this.silverScreen,
      this.nrpnBadgeEl,
      this.stickRecBadgeEl,
      this.paramMap,
      { value: this.currentPresetSlot },
      { value: this.currentPresetName },
      { value: this.r1ModelSlot },
      { value: this.r1ModelName },
      { value: this.r2ModelSlot },
      { value: this.r2ModelName },
      { value: this.activeVoices },
      { value: this.lastTouchedParamIdx },
      () => this.refreshR1Screen(),
      () => this.refreshR2Screen(),
      () => this.refreshSilverScreen(),
      () => this.refreshMiniAdsrDisplays()
    );
    this.refreshAll();
  }

  public refreshR1Screen(): void {
    refreshR1Screen(this.r1Screen, this.r1ModelSlot, this.r1ModelName);
  }

  public refreshR2Screen(): void {
    refreshR2Screen(this.r2Screen, this.r2ModelSlot, this.r2ModelName);
  }

  public refreshSilverScreen(): void {
    refreshSilverScreen(this.silverScreen);
  }

  public refreshMiniAdsrDisplays(): void {
    refreshMiniAdsrDisplays(this.miniAdsrDisplays);
  }

  public onParamUpdated(index: number, value: number, showTransientPreview: boolean = true): void {
    this.lastTouchedParamIdx = index;
    const def = this.paramMap.get(index);
    const nrpnMsb = (index >> 7) & 0x7f;
    const nrpnLsb = index & 0x7f;
    if (this.nrpnBadgeEl) {
      this.nrpnBadgeEl.textContent = `NRPN ${String(nrpnMsb).padStart(2, '0')}:${String(nrpnLsb).padStart(3, '0')}`;
    }
    if (showTransientPreview && def && this.centerPanel && this.centerPanel.machine.state !== 'edit') {
      const valStr = formatGraphEditorValue(value, def.min, def.max);
      const normPct =
        def.max > def.min ? Math.round(((value - def.min) / (def.max - def.min)) * 100) : 0;
      this.centerPanel.screen.preview(
        0,
        `${def.group.toUpperCase()} · ${def.key} [#${String(index).padStart(3, '0')}]`,
        { durationMs: 2200 }
      );
      this.centerPanel.screen.preview(
        1,
        `VAL:${valStr} (${normPct}%) N:${String(nrpnMsb).padStart(2, '0')}:${String(nrpnLsb).padStart(3, '0')}`,
        { durationMs: 2200 }
      );
    } else {
      this.centerPanel?.repaint();
    }
    this.refreshR1Screen();
    this.refreshR2Screen();
    this.refreshSilverScreen();
    this.refreshMiniAdsrDisplays();
  }

  public flashWriteCompleted(programId?: string, programName?: string, durationMs: number = 2200): void {
    const { line1, line2 } = buildWriteCompletedNotice({ programId, programName });
    if (this.centerPanel) {
      this.centerPanel.screen.preview(0, line1, { durationMs });
      this.centerPanel.screen.preview(1, line2, { durationMs });
    }
  }

  public setPresetInfo(slot: number, name: string): void {
    this.currentPresetSlot = slot;
    this.currentPresetName = name;
    this.centerPanel?.repaint();
  }

  public setModelInfo(resynator: 1 | 2, slot: number, name: string): void {
    if (resynator === 1) {
      this.r1ModelSlot = slot;
      this.r1ModelName = name;
      this.refreshR1Screen();
    } else {
      this.r2ModelSlot = slot;
      this.r2ModelName = name;
      this.refreshR2Screen();
    }
  }

  public setVoices(activeVoices: number): void {
    this.activeVoices = activeVoices;
    if (this.centerPanel?.machine.state === 'idle') {
      this.centerPanel.repaint();
    }
  }

  public setStickRecorderStatus(status: 'IDLE' | 'REC' | 'PLAY', coord?: { x: number; y: number }): void {
    if (this.stickRecBadgeEl) {
      if (coord) {
        const xStr = formatGraphEditorValue(Math.round(coord.x * 127), 0, 127);
        const yStr = formatGraphEditorValue(Math.round(coord.y * 127), 0, 127);
        this.stickRecBadgeEl.textContent = `STK:${status} ${xStr}/${yStr}`;
      } else {
        this.stickRecBadgeEl.textContent = `STK: ${status}`;
      }
      this.stickRecBadgeEl.classList.toggle('is-rec', status === 'REC');
      this.stickRecBadgeEl.classList.toggle('is-play', status === 'PLAY');
    }
  }

  public refreshAll(): void {
    this.refreshR1Screen();
    this.refreshR2Screen();
    this.refreshSilverScreen();
    this.refreshMiniAdsrDisplays();
    this.centerPanel?.repaint();
  }
}
