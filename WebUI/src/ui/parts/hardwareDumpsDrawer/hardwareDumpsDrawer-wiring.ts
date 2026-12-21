// ABDAxionikVS — src/ui/parts/hardwareDumpsDrawer/hardwareDumpsDrawer-wiring.ts
// Clase HardwareDumpsDrawer con cableado de eventos y coordinación.

import { Knob, LiveSysExInspector } from '@abdsynths/shared/components';
import { WebBridge } from '../../../bridge/WebBridge.js';
import { ICONS } from '../../../ui/icons.js';
import { onLocaleChange, getLocale } from '../../../i18n/index.js';
import { DrawerManager } from '../../../ui/Drawers.js';
import { HARDWARE_DUMPS_I18N } from './hardwareDumpsDrawer-i18n.js';
import { DEFAULT_PORT } from './hardwareDumpsDrawer-utils.js';
import {
  buildHardwareDumpsHtml,
  renderPort,
  renderXfer,
  renderSend,
  renderReceived,
  renderActivity,
} from './hardwareDumpsDrawer-html.js';
import {
  handleImportedSyxBytes,
  applyDumpToLocalSynth,
  requestSend,
  confirmSend,
  setPortStatus,
  updateXfer,
  finishReceive,
} from './hardwareDumpsDrawer-actions.js';
import type { HardwareDumpsDrawerCallbacks, HardwareDumpsDrawerState, HardwareDumpsI18nStrings } from './hardwareDumpsDrawer-types.js';
import { encodeHartmannSysExDump, type HardwareDumpMode, HARDWARE_DUMP_META } from '../../../ui/hardwareDumpsContracts.js';

export class HardwareDumpsDrawer {
  private callbacks: HardwareDumpsDrawerCallbacks;
  private drawerManager: DrawerManager;
  private state: HardwareDumpsDrawerState;
  private unreadCount: number = 0;
  private locale: 'en' | 'es' = 'en';
  private mainPanel: HTMLElement | null = null;
  private portPanel: HTMLElement | null = null;
  private xferPanel: HTMLElement | null = null;
  private receivedPanel: HTMLElement | null = null;
  private sendPanel: HTMLElement | null = null;
  private inspectorHostEl: HTMLElement | null = null;
  private activityPanel: HTMLElement | null = null;
  private fileInputEl: HTMLInputElement | null = null;
  private liveInspector: InstanceType<typeof LiveSysExInspector> | null = null;
  private unsubLocale: (() => void) | null = null;

  constructor(
    app: HTMLElement,
    callbacks: HardwareDumpsDrawerCallbacks = {},
    drawerManager?: DrawerManager,
    locale?: 'en' | 'es'
  ) {
    this.callbacks = callbacks;
    this.drawerManager = drawerManager ?? new DrawerManager(app);
    this.locale = locale ?? getLocale();
    this.state = {
      portStatus: { ...DEFAULT_PORT },
      selectedMode: 'current',
      activeXfer: null,
      lastReceived: null,
      pendingSend: null,
      activity: [HARDWARE_DUMPS_I18N[this.locale].initActivity],
    };
    this.mount();
    this.render();
    this.unsubLocale = onLocaleChange((newLoc) => this.setLocale(newLoc));
  }

  private get t(): HardwareDumpsI18nStrings {
    return HARDWARE_DUMPS_I18N[this.locale];
  }

  public setLocale(locale: 'en' | 'es'): void {
    if (this.locale === locale) return;
    this.locale = locale;
    this.render();
  }

  public isOpen(): boolean {
    return this.drawerManager.getCurrentDrawerId() === 'hardware-dumps';
  }

  public getUnreadCount(): number {
    return this.unreadCount;
  }

  public open(): void {
    this.refreshLiveInspector();
    this.drawerManager.openCustom('hardware-dumps', this.mainPanel!, () => this.callbacks.onClose?.());
    this.send({ type: 'HARDWARE_GET_PORT_STATUS' });
  }

  public close(): void {
    if (this.isOpen()) this.drawerManager.close();
  }

  public destroy(): void {
    if (this.unsubLocale) { this.unsubLocale(); this.unsubLocale = null; }
  }

  public toggle(): void {
    this.isOpen() ? this.close() : this.open();
  }

  public onParamUpdated(): void {
    if (!this.isOpen() || this.state.selectedMode !== 'current') return;
    this.refreshLiveInspector();
  }

  public refreshLiveInspector(): void {
    if (!this.liveInspector) return;
    this.liveInspector.updateBuffer(this.buildLiveDump(this.state.selectedMode).data);
  }

  private buildLiveDump(mode: string): { data: number[] } {
    const HARTMANN_PARAM_COUNT = 445;
    const params = new Array<number>(HARTMANN_PARAM_COUNT);
    for (let i = 0; i < HARTMANN_PARAM_COUNT; ++i) params[i] = WebBridge.getParam(i, 0);
    const presetName = this.callbacks.getPresetName?.() || '000 InitSound';
    return encodeHartmannSysExDump(mode, params, this.state.portStatus.deviceId, presetName);
  }

  public onMessage(event: any): void {
    switch (event.type) {
      case 'HARDWARE_PORT_STATUS': setPortStatus(this, event.status); break;
      case 'HARDWARE_SYSEX_TX_START':
      case 'HARDWARE_SYSEX_TX_PROGRESS':
      case 'HARDWARE_SYSEX_RX_START':
      case 'HARDWARE_SYSEX_RX_PROGRESS': updateXfer(this, event); break;
      case 'HARDWARE_SYSEX_RX_COMPLETE': finishReceive(this, event); break;
      case 'HARDWARE_SYSEX_TX': this.addActivity(this.t.txBlockActivity(event.data.length, event.dumpId)); break;
      case 'HARDWARE_SYSEX_RX': this.addActivity(this.t.rxBlockActivity(event.data.length));
        if (this.liveInspector) this.liveInspector.updateBuffer(event.data); break;
      default: console.warn('[HardwareDumpsDrawer] Unknown host event', event);
    }
  }

  public send(request: any): void {
    try { WebBridge.send(request as any); } catch (err) { console.warn('[HardwareDumpsDrawer] Error enviando al bridge', err); }
  }

  private mount(): void {
    this.mainPanel = document.createElement('div');
    this.mainPanel.className = 'hardware-dumps-panel';
    this.mainPanel.style.cssText = 'display:flex; flex-direction:column; height:100%; overflow:hidden;';
    this.mainPanel.innerHTML = buildHardwareDumpsHtml();
    this.mainPanel.querySelector('#btn-hw-dumps-close')?.addEventListener('click', () => this.close());

    this.portPanel = this.mainPanel.querySelector('#hw-port-section') as HTMLElement;
    this.xferPanel = this.mainPanel.querySelector('#hw-xfer-section') as HTMLElement;
    this.receivedPanel = this.mainPanel.querySelector('#hw-received-section') as HTMLElement;
    this.sendPanel = this.mainPanel.querySelector('#hw-send-section') as HTMLElement;
    this.inspectorHostEl = this.mainPanel.querySelector('#hw-inspector-section') as HTMLElement;
    this.activityPanel = this.mainPanel.querySelector('#hw-activity-section') as HTMLElement;
    this.fileInputEl = this.mainPanel.querySelector('#hw-syx-file-input') as HTMLInputElement;

    this.fileInputEl?.addEventListener('change', () => {
      const file = this.fileInputEl?.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) handleImportedSyxBytes(this, new Uint8Array(reader.result), file.name);
      };
      reader.readAsArrayBuffer(file);
      this.fileInputEl!.value = '';
    });

    if (this.inspectorHostEl) {
      const initialDump = this.buildLiveDump(this.state.selectedMode);
      this.liveInspector = new LiveSysExInspector({
        container: this.inspectorHostEl,
        title: 'HARTMANN NEURON 7-BIT SYSEX FRAME',
        floating: false,
        bytesPerRow: 16,
        initialBuffer: initialDump.data,
      });
    }
  }

  private render(): void {
    renderPort(this, ICONS, this.t); renderXfer(this, ICONS, this.t);
    renderSend(this, ICONS, this.t, HARDWARE_DUMP_META); renderReceived(this, this.t); renderActivity(this, ICONS, this.t);
  }

  private addActivity(line: string): void {
    const ts = new Date().toLocaleTimeString('es-ES', { hour12: false });
    this.state.activity.push(`[${ts}] ${line}`);
    if (this.state.activity.length > 40) this.state.activity = this.state.activity.slice(-20);
    this.renderActivity(); }

  public handleImportedSyxBytes(bytes: Uint8Array, sourceLabel = 'syx'): void { handleImportedSyxBytes(this, bytes, sourceLabel); }
  public applyDumpToLocalSynth(dump: any): void { applyDumpToLocalSynth(this, dump); }
  public renderReceived(): void { renderReceived(this, this.t); }
  public renderActivity(): void { renderActivity(this, ICONS, this.t); }
  public clearCache(): void { this.state.paramCache.clear(); }
}
