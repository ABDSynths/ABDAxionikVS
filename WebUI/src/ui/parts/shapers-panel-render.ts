// ABDAxionikVS — ui/parts/shapers-panel-render.ts
// Renderizado, montaje de knobs, flush throttle y aplicación de estado del host
// para el panel de shapers de Resynator v2.

import { Knob } from '@abdsynths/shared/components';
import { WebBridge } from '../../bridge/WebBridge.js';
import {
  createDefaultResynatorShapers,
} from '../PresetModel.js';
import {
  shaperNormalizedToValue,
  shaperValueToNormalized,
} from '../resynatorShapersModel.js';
import type {
  AxionikResynatorShapersState,
  ShapersPanelCtx,
} from './shapers-panel-state.js';
import { FLUSH_INTERVAL_MS } from './shapers-panel-state.js';

export function renderPanel(ctx: ShapersPanelCtx): void {
  ctx.root.innerHTML = renderHtml(ctx);
}

export function renderHtml(ctx: ShapersPanelCtx): string {
  const cells = ctx.controls.map(
    (control) => `
        <div class="synth-knob-cell" title="${control.description}">
          <div data-shaper-mount="${control.key}"></div>
          <span class="synth-knob-num stat-num" data-shaper-value="${control.key}">${control.format(
    ctx.values[control.key],
  )}</span>
          <span class="synth-knob-title">${control.label}</span>
        </div>
      `,
  ).join('');

  return `
      <div class="synth-panel-card" style="padding: var(--space-3); background: var(--color-panel-surface); display: flex; flex-direction: column; gap: var(--space-3);">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-2);">
          <span class="panel-caption" style="color: var(--color-accent); font-weight: 700;">SONIC MATTER SHAPERS (RESYNATOR V2)</span>
          <span class="hud-pill" style="font-size: 8.5px; padding: 2px 6px; color: var(--color-accent); font-weight: 600;">${ctx.editable ? 'LIVE' : 'NO MODEL'}</span>
        </div>
        <div style="font-size: 11px; color: var(--color-text-muted);">
          Moldeadores fisicos y espectrales del modelo expandido. Se aplican al motor y se guardan en <strong>extendedState</strong>.
        </div>
        ${
          ctx.editable
            ? ''
            : '<div style="font-size: 11px; color: var(--color-warning, #ffb347);">Carga un modelo expandido en este Resynator para editar sus shapers.</div>'
        }
        <div data-shaper-grid style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--space-3); justify-items: center; ${
          ctx.editable ? '' : 'opacity: 0.55;'
        }">
          ${cells}
        </div>
      </div>
    `;
}

export function mountKnobs(ctx: ShapersPanelCtx): void {
  destroyKnobs(ctx);
  for (const control of ctx.controls) {
    const mount = ctx.root.querySelector(
      `[data-shaper-mount="${control.key}"]`,
    ) as HTMLElement | null;
    const valueEl = ctx.root.querySelector(
      `[data-shaper-value="${control.key}"]`,
    ) as HTMLElement | null;
    if (!mount) continue;

    const knob = new Knob(mount, {
      size: 40,
      label: control.knobLabel,
      value: shaperValueToNormalized(control, ctx.values[control.key]),
      bipolar: control.bipolar === true,
      step: 0.005,
      format: (normalized: number) =>
        control.format(shaperNormalizedToValue(control, normalized)),
      onChange: (normalized: number) => {
        ctx.hasDeferredHostState = false;
        ctx.deferredHostState = null;
        const value = shaperNormalizedToValue(control, normalized);
        ctx.values = { ...ctx.values, [control.key]: value };
        if (valueEl) valueEl.textContent = control.format(value);
        scheduleFlush(ctx);
      },
      onDragStart: () => {
        ctx.dragging = true;
      },
      onDragEnd: () => {
        ctx.dragging = false;
        if (ctx.flushTimer === null && ctx.hasDeferredHostState) {
          const pending = ctx.deferredHostState;
          ctx.hasDeferredHostState = false;
          ctx.deferredHostState = null;
          applyHostState(ctx, pending);
        }
      },
    });
    ctx.knobs.set(control.key, knob);
  }
}

export function destroyKnobs(ctx: ShapersPanelCtx): void {
  for (const knob of ctx.knobs.values()) {
    knob.destroy();
  }
  ctx.knobs.clear();
}

export function updateKnobsFromState(
  ctx: ShapersPanelCtx,
  state: AxionikResynatorShapersState | null,
): void {
  if (state === null) {
    if (!ctx.editable) return;
    destroyKnobs(ctx);
    ctx.editable = false;
    ctx.values = createDefaultResynatorShapers();
    renderPanel(ctx);
    return;
  }

  ctx.values = { ...state };
  if (!ctx.editable) {
    destroyKnobs(ctx);
    ctx.editable = true;
    renderPanel(ctx);
    mountKnobs(ctx);
    return;
  }

  for (const control of ctx.controls) {
    const value = state[control.key];
    ctx.knobs.get(control.key)?.setValue(
      shaperValueToNormalized(control, value),
    );
    const valueEl = ctx.root.querySelector(
      `[data-shaper-value="${control.key}"]`,
    ) as HTMLElement | null;
    if (valueEl) valueEl.textContent = control.format(value);
  }
}

export function scheduleFlush(ctx: ShapersPanelCtx): void {
  if (ctx.flushTimer !== null) return;
  ctx.flushTimer = setTimeout(() => {
    ctx.flushTimer = null;
    WebBridge.setActiveResonatorShapers(ctx.resynator, ctx.values);
  }, FLUSH_INTERVAL_MS);
}

export function applyHostState(
  ctx: ShapersPanelCtx,
  state: AxionikResynatorShapersState | null,
): void {
  updateKnobsFromState(ctx, state);
}
