// ─────────────────────────────────────────────────────────
// ABDAxionikVS — ControllersPanel.ts (fachada)
// Réplica fiel del bloque físico frontal «Controllers» del teclado hardware Hartmann Neuron.
// Coordina los submódulos de src/ui/parts/controllersPanel/*.
// ─────────────────────────────────────────────────────────

import { createControllersPanelCtx } from './parts/controllersPanel/controllers-panel-state.js';
import { mountControllersPanel, destroyControllersPanel } from './parts/controllersPanel/controllers-panel-wiring.js';
import { updateLabels } from './parts/controllersPanel/controllers-panel-labels.js';

export type { ControllersPanelOptions } from './parts/controllersPanel/controllers-panel-state.js';
export type { ControllersPanelCtx } from './parts/controllersPanel/controllers-panel-state.js';
export {
  createControllersPanelCtx,
} from './parts/controllersPanel/controllers-panel-state.js';
export { buildControllersPanelHtml } from './parts/controllersPanel/controllers-panel-html.js';
export {
  mountControllersPanel,
  destroyControllersPanel,
} from './parts/controllersPanel/controllers-panel-wiring.js';
export { updateLabels } from './parts/controllersPanel/controllers-panel-labels.js';
export { updateLabels as updateLabelsFromParts } from './parts/controllersPanel/controllers-panel-labels.js';

export class ControllersPanel {
  private readonly ctx: ReturnType<typeof createControllersPanelCtx>;

  constructor(container: HTMLElement, options: ControllersPanelOptions = {}) {
    this.ctx = createControllersPanelCtx(container, options);
    mountControllersPanel(this.ctx);
  }

  public setAftertouchLevel(normVal: number): void {
    setAftertouchLevel(this.ctx, normVal);
  }

  public setPedalLevel(normVal: number): void {
    setPedalLevel(this.ctx, normVal);
  }

  public updateLabels(): void {
    updateLabels(this.ctx);
  }

  public destroy(): void {
    destroyControllersPanel(this.ctx);
  }
}
