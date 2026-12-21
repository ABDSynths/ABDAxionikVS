// ABDAxionikVS — src/ui/parts/controllersPanel/controllers-panel-labels.ts
// Actualización de etiquetas de destino del ControllersPanel.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { getModDestinationLabel } from '../../../ui/MatrixDrawer.js';
import type { ControllersPanelCtx } from './controllers-panel-state.js';

export function updateLabels(ctx: ControllersPanelCtx): void {
  const c1UpDest = Math.round(WebBridge.getParam(371, 3000));
  const modWheelDest = Math.round(WebBridge.getParam(415, 59));
  const c1Label = ctx.rootEl?.querySelector('#ctrl1-dest-label');
  if (c1Label) {
    const activeDest = c1UpDest > 3000 ? c1UpDest : modWheelDest;
    c1Label.textContent = `▲ ${getModDestinationLabel(activeDest)}`;
  }

  const c2Dest = Math.round(WebBridge.getParam(387, 3000));
  const breathDest = Math.round(WebBridge.getParam(417, 56));
  const c2Label = ctx.rootEl?.querySelector('#ctrl2-dest-label');
  if (c2Label) {
    const activeDest = c2Dest > 3000 ? c2Dest : breathDest;
    c2Label.textContent = getModDestinationLabel(activeDest);
  }

  const c3Dest = Math.round(WebBridge.getParam(395, 3000));
  const cc3Dest = Math.round(WebBridge.getParam(419, 57));
  const c3Label = ctx.rootEl?.querySelector('#ctrl3-dest-label');
  if (c3Label) {
    const activeDest = c3Dest > 3000 ? c3Dest : cc3Dest;
    c3Label.textContent = getModDestinationLabel(activeDest);
  }

  const atFreeDest = Math.round(WebBridge.getParam(363, 3000));
  const atDest = Math.round(WebBridge.getParam(413, 61));
  const atLabel = ctx.rootEl?.querySelector('#at-dest-label');
  if (atLabel) {
    const activeDest = atFreeDest > 3000 ? atFreeDest : atDest;
    atLabel.textContent = getModDestinationLabel(activeDest);
  }

  const pedalFreeDest = Math.round(WebBridge.getParam(403, 3000));
  const footDest = Math.round(WebBridge.getParam(421, 14));
  const pedalLabel = ctx.rootEl?.querySelector('#pedal-dest-label');
  if (pedalLabel) {
    const activeDest = pedalFreeDest > 3000 ? pedalFreeDest : footDest;
    pedalLabel.textContent = getModDestinationLabel(activeDest);
  }
}
