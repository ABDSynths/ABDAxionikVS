// ─────────────────────────────────────────────────────────
// ABDAxionikVS — ResynatorShapersPanel.ts (fachada)
// Editor de los 9 moldeadores fisicos/espectrales de un Resynator v2.
// Coordina los submódulos de src/ui/parts/shapers-panel-*.
// ─────────────────────────────────────────────────────────

import { WebBridge, type BridgeMessage } from '../bridge/WebBridge.js';
import {
  createDefaultResynatorShapers,
  type AxionikResynatorShapersState,
} from './PresetModel.js';
import {
  createShapersPanelCtx,
  type ShapersPanelCtx,
  FLUSH_INTERVAL_MS,
} from './parts/shapers-panel-state.js';
import {
  mountKnobs,
  renderPanel,
} from './parts/shapers-panel-render.js';
import { handleHostMessage, destroyPanel } from './parts/shapers-panel-host.js';

export class ResynatorShapersPanel {
  private readonly ctx: ShapersPanelCtx;

  constructor(container: HTMLElement, resynator: 1 | 2) {
    this.ctx = createShapersPanelCtx(container, resynator);

    renderPanel(this.ctx);
    if (this.ctx.editable) {
      mountKnobs(this.ctx);
    }

    this.ctx.unsubscribe = WebBridge.onMessage((msg) =>
      handleHostMessage(this.ctx, msg),
    );
  }

  /** Cancela el throttle y aplica el ultimo valor pendiente. */
  public destroy(): void {
    destroyPanel(this.ctx);
  }
}
