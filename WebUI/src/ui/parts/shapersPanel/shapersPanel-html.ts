// ABDAxionikVS — src/ui/parts/shapersPanel/shapersPanel-html.ts
// Generación de HTML para ShapersPanel.

import { CONTROL_ICONS } from '@abdsynths/shared/components/icons.js';
import { pillSelectorHtml } from '@abdsynths/shared/components/pillSelector.js';
import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { FREE_DEST_NAMES } from './shapersPanel-constants.js';

export function renderWheelSlotHtml(prefix: string, idx: number, primary: string, secondary: string): string {
  return `
    <div class="shaper-wheel-slot" data-slot="${idx}">
      <div class="shaper-wheel-bezel">
        <div id="${prefix}-ladder-${idx}" style="display: flex; align-items: center;"></div>
        <div id="${prefix}-wheel-${idx}"></div>
      </div>
      <div class="shaper-wheel-labels">
        <span class="shaper-label-primary active-mode" id="${prefix}-lbl-pri-${idx}">${primary}</span>
        <span class="shaper-sub-pill" id="${prefix}-lbl-sub-${idx}">${secondary}</span>
      </div>
      <div class="hud-pill stat-num shaper-wheel-readout" id="${prefix}-readout-${idx}">0</div>
    </div>
  `;
}

export function buildShapersPanelHtml(
  s1Mode: 'amp' | 'res' | 'free',
  s2Mode: 'amp' | 'res' | 'free',
  s3Mode: 'filter' | 'efx'
): string {
  const s1PillHtml = pillSelectorHtml([
    { id: 'amp', label: 'AMP', title: 'R1 Amplifier Volume Envelope' },
    { id: 'res', label: 'RES', title: 'R1 Scape/Sphere Contour Envelope' },
    { id: 'free', label: 'FREE', title: 'R1 Free Envelope / Matrix Routing' },
  ], s1Mode, { id: 's1-mode-pills', size: 'xs', dense: true });

  const s2PillHtml = pillSelectorHtml([
    { id: 'amp', label: 'AMP', title: 'R2 Amplifier Volume Envelope' },
    { id: 'res', label: 'RES', title: 'R2 Scape/Sphere Contour Envelope' },
    { id: 'free', label: 'FREE', title: 'R2 Free Envelope / Matrix Routing' },
  ], s2Mode, { id: 's2-mode-pills', size: 'xs', dense: true });

  const s3PillHtml = pillSelectorHtml([
    { id: 'filter', label: 'FILTER', title: 'Silver Filter Cutoff Envelope' },
    { id: 'efx', label: 'EFX MIX', title: 'Master Delay & Reverb Effects Mix' },
  ], s3Mode, { id: 's3-mode-pills', size: 'xs', dense: true });

  const s1EnvModeHtml = pillSelectorHtml([
    { id: '0', label: 'NORM', title: 'Single trigger envelope' },
    { id: '1', label: 'REP', iconHtml: CONTROL_ICONS.loop, title: 'Repeating envelope cycle (Loop)' },
  ], '0', { id: 's1-env-mode-pills', size: 'xs', dense: true });

  const s2EnvModeHtml = pillSelectorHtml([
    { id: '0', label: 'NORM', title: 'Single trigger envelope' },
    { id: '1', label: 'REP', iconHtml: CONTROL_ICONS.loop, title: 'Repeating envelope cycle (Loop)' },
  ], '0', { id: 's2-env-mode-pills', size: 'xs', dense: true });

  const s3EnvModeHtml = pillSelectorHtml([
    { id: '0', label: 'NORM', title: 'Single trigger envelope' },
    { id: '1', label: 'REP', iconHtml: CONTROL_ICONS.loop, title: 'Repeating envelope cycle (Loop)' },
  ], '0', { id: 's3-env-mode-pills', size: 'xs', dense: true });

  return `
    <!-- BLOQUE 1: SHAPER 1 (R1) -->
    <section class="synth-panel-card shaper-block-card col-span-2" id="shaper1-card">
      <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; padding-bottom: 4px; border-bottom: 1px solid var(--color-panel-border-dim, rgba(255,255,255,0.08));">
        <span class="stick-label">SHAPER 1 <span style="font-weight: 500; font-size: 9px; color: var(--color-text-muted);">(R1)</span></span>
        <div class="panel-actions" style="display: flex; align-items: center; gap: 4px;">
          ${s1PillHtml}
          <button type="button" class="btn btn-xs btn-outline" id="btn-edit-shaper1" title="Open R1 Envelope Drawer">Edit</button>
          <button type="button" class="btn btn-xs btn-outline btn-collapse-row" data-row="row-middle" title="Colapsar / Descolapsar fila">▾</button>
        </div>
      </div>
      <div class="panel-body shaper-body" data-collapse-body style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
        <div class="shaper-wheels-row" id="s1-wheels-mount">
          ${renderWheelSlotHtml('s1', 0, 'A', 'Amp')}
          ${renderWheelSlotHtml('s1', 1, 'D', 'Amp')}
          ${renderWheelSlotHtml('s1', 2, 'S', 'Amp')}
          ${renderWheelSlotHtml('s1', 3, 'R', 'Amp')}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 4px; border-top: 1px solid var(--color-panel-border-dim, rgba(255,255,255,0.08)); gap: 4px;">
          <div style="display: flex; align-items: center; gap: 4px;">
            ${s1EnvModeHtml}
          </div>
          <div class="hud-pill" id="s1-target-badge" style="font-size: 8.5px; padding: 2px 6px; color: var(--color-accent); font-weight: 600;">R1 Amp Env</div>
        </div>
      </div>
    </section>

    <!-- BLOQUE 2: SHAPER 2 (R2) -->
    <section class="synth-panel-card shaper-block-card col-span-2" id="shaper2-card">
      <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; padding-bottom: 4px; border-bottom: 1px solid var(--color-panel-border-dim, rgba(255,255,255,0.08));">
        <span class="stick-label">SHAPER 2 <span style="font-weight: 500; font-size: 9px; color: var(--color-text-muted);">(R2)</span></span>
        <div class="panel-actions" style="display: flex; align-items: center; gap: 4px;">
          ${s2PillHtml}
          <button type="button" class="btn btn-xs btn-outline" id="btn-edit-shaper2" title="Open R2 Envelope Drawer">Edit</button>
          <button type="button" class="btn btn-xs btn-outline btn-collapse-row" data-row="row-middle" title="Colapsar / Descolapsar fila">▾</button>
        </div>
      </div>
      <div class="panel-body shaper-body" data-collapse-body style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
        <div class="shaper-wheels-row" id="s2-wheels-mount">
          ${renderWheelSlotHtml('s2', 0, 'A', 'Amp')}
          ${renderWheelSlotHtml('s2', 1, 'D', 'Amp')}
          ${renderWheelSlotHtml('s2', 2, 'S', 'Amp')}
          ${renderWheelSlotHtml('s2', 3, 'R', 'Amp')}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 4px; border-top: 1px solid var(--color-panel-border-dim, rgba(255,255,255,0.08)); gap: 4px;">
          <div style="display: flex; align-items: center; gap: 4px;">
            ${s2EnvModeHtml}
          </div>
          <div class="hud-pill" id="s2-target-badge" style="font-size: 8.5px; padding: 2px 6px; color: var(--color-accent); font-weight: 600;">R2 Amp Env</div>
        </div>
      </div>
    </section>

    <!-- BLOQUE 3: SHAPER 3 (SILVER & MASTER EFX) -->
    <section class="synth-panel-card shaper-block-card col-span-2" id="shaper3-card">
      <div class="panel-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; padding-bottom: 4px; border-bottom: 1px solid var(--color-panel-border-dim, rgba(255,255,255,0.08));">
        <span class="stick-label">SHAPER 3 <span style="font-weight: 500; font-size: 9px; color: var(--color-text-muted);">(SILVER)</span></span>
        <div class="panel-actions" style="display: flex; align-items: center; gap: 4px;">
          ${s3PillHtml}
          <button type="button" class="btn btn-xs btn-outline" id="btn-edit-shaper3" title="Open Silver & Master FX Drawer">Edit</button>
          <button type="button" class="btn btn-xs btn-outline btn-collapse-row" data-row="row-middle" title="Colapsar / Descolapsar fila">▾</button>
        </div>
      </div>
      <div class="panel-body shaper-body" data-collapse-body style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
        <div class="shaper-wheels-row" id="s3-wheels-mount">
          ${renderWheelSlotHtml('s3', 0, 'A', 'Delay')}
          ${renderWheelSlotHtml('s3', 1, 'D', 'Reverb')}
          ${renderWheelSlotHtml('s3', 2, 'S', 'Fdbk')}
          ${renderWheelSlotHtml('s3', 3, 'R', 'Time')}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 4px; border-top: 1px solid var(--color-panel-border-dim, rgba(255,255,255,0.08)); gap: 4px;">
          <div style="display: flex; align-items: center; gap: 4px;">
            ${s3EnvModeHtml}
          </div>
          <div class="hud-pill" id="s3-target-badge" style="font-size: 8.5px; padding: 2px 6px; color: var(--color-accent); font-weight: 600;">Filter Cutoff Env</div>
        </div>
      </div>
    </section>
  `;
}
