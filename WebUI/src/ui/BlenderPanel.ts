// ─────────────────────────────────────────────────────────
// ABDAxionikVS — BlenderPanel.ts (fachada)
// Dedicated 1-unit hardware panel for Blender (Resynator 1 & 2 Fusion Engine).
// Coordina los submódulos de src/ui/parts/blender-panel-*.
// ─────────────────────────────────────────────────────────

import type { BlenderPanelOptions } from './BlenderPanel.js';
import { createBlenderPanelCtx, type BlenderPanelCtx } from './parts/blender-panel-state.js';
import { render } from './parts/blender-panel-mount.js';
import {
  selectAlgo,
  updateAlgoUi,
  updateParam,
  updateAll,
} from './parts/blender-panel-actions.js';

export class BlenderPanel {
  private readonly ctx: BlenderPanelCtx;

  constructor(container: HTMLElement, options: BlenderPanelOptions = {}) {
    this.ctx = createBlenderPanelCtx(container, options);
    render(this.ctx);
  }

  public selectAlgo(id: number): void {
    selectAlgo(this.ctx, id);
  }

  public updateAlgoUi(id: number): void {
    updateAlgoUi(this.ctx, id);
  }

  public updateParam(idx: number, val: number): void {
    updateParam(this.ctx, idx, val);
  }

  public updateAll(values: number[]): void {
    updateAll(this.ctx, values);
  }

  public destroy(): void {
    this.ctx.scope.destroy();
    this.ctx.rootEl?.remove();
    this.ctx.rootEl = null;
  }
}
