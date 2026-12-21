// ABDAxionikVS — src/ui/parts/controllersPanel/controllers-panel-wiring.ts
// Cableado de eventos e inicialización de subcomponentes del ControllersPanel.

import { TrajectoryStick2D } from '../../../ui/TrajectoryStick2D.js';
import { WebBridge } from '../../../bridge/WebBridge.js';
import type { ControllersPanelCtx } from './controllers-panel-state.js';
import { buildControllersPanelHtml } from './controllers-panel-html.js';
import { initPedalLedLadder } from './controllers-panel-drag.js';

export function mountControllersPanel(ctx: ControllersPanelCtx): void {
  ctx.rootEl = document.createElement('div');
  ctx.rootEl.className = 'synth-panel-card controllers-hardware-panel';
  ctx.rootEl.innerHTML = buildControllersPanelHtml();

  ctx.container.appendChild(ctx.rootEl);

  initPerformanceStick(ctx);
  initControl2Wheel(ctx);
  initControl2LedLadder(ctx);
  initControl3Wheel(ctx);
  initControl3LedLadder(ctx);
  initAftertouchLedLadder(ctx);
  initPedalLedLadder(ctx);

  ctx.rootEl.querySelector('#btn-edit-controllers')?.addEventListener('click', () => {
    ctx.options.onEdit?.();
  });

  updateLabels(ctx);
}

function initPerformanceStick(ctx: ControllersPanelCtx): void {
  const mount = ctx.rootEl?.querySelector('#ctrl1-stick-mount');
  if (!mount) return;

  ctx.stick = new TrajectoryStick2D(mount as HTMLElement, {
    label: 'CONTROL 1',
    resynator: 1,
    domain: 'scape',
    showHeader: false,
    showLayers: false,
    readout: false,
    hasRecorder: false,
    springReturn: true,
    restX: 0.5,
    restY: 0.5,
    size: 110,
    className: 'borderless',
    labels: {
      north: '▲ Control 1',
      south: '▼',
      west: '◀ Pitch',
      east: 'Pitch ▶',
    },
    onPositionChange: (_layerIdx, coord) => {
      const pbNormalized = (coord.x - 0.5) * 2.0;
      const pbRaw = Math.round(pbNormalized * 8192);
      WebBridge.pitchBend(pbRaw);

      if (coord.y >= 0.5) {
        const upNorm = (coord.y - 0.5) * 2.0;
        WebBridge.modWheel(Math.round(upNorm * 127));
        WebBridge.sendMidiCC(2, 0);
      } else {
        const downNorm = (0.5 - coord.y) * 2.0;
        WebBridge.modWheel(0);
        WebBridge.sendMidiCC(2, Math.round(downNorm * 127));
      }
    },
  });
}

function initControl2LedLadder(ctx: ControllersPanelCtx): void {
  const mount = ctx.rootEl?.querySelector('#ctrl2-led-ladder-mount');
  if (!mount) return;

  ctx.control2LedLadder = new LedLadder(mount as HTMLElement, {
    segments: 10,
    mode: 'bar',
    bipolar: false,
    showArrows: true,
    width: 14,
    segmentHeight: 4,
    ariaLabel: 'Control 2 LED Level',
  });
  ctx.control2LedLadder.setValue(0.0);
}

function initControl2Wheel(ctx: ControllersPanelCtx): void {
  const mount = ctx.rootEl?.querySelector('#ctrl2-wheel-mount');
  if (!mount) return;

  ctx.control2Wheel = new Wheel(mount as HTMLElement, {
    type: 'mod',
    label: 'Control 2',
    min: 0,
    max: 127,
    frameWidth: 18,
    frameHeight: 76,
    onChange: (rawVal: number) => {
      const normalized = Math.max(0, Math.min(1, rawVal / 127.0));
      ctx.control2LedLadder?.setValue(normalized);
      WebBridge.sendMidiCC(3, rawVal);
    },
  });
}

function initControl3LedLadder(ctx: ControllersPanelCtx): void {
  const mount = ctx.rootEl?.querySelector('#ctrl3-led-ladder-mount');
  if (!mount) return;

  ctx.control3LedLadder = new LedLadder(mount as HTMLElement, {
    segments: 10,
    mode: 'bar',
    bipolar: false,
    showArrows: true,
    width: 14,
    segmentHeight: 4,
    ariaLabel: 'Control 3 LED Level',
  });
  ctx.control3LedLadder.setValue(0.0);
}

function initControl3Wheel(ctx: ControllersPanelCtx): void {
  const mount = ctx.rootEl?.querySelector('#ctrl3-wheel-mount');
  if (!mount) return;

  ctx.control3Wheel = new Wheel(mount as HTMLElement, {
    type: 'mod',
    label: 'Control 3',
    min: 0,
    max: 127,
    frameWidth: 18,
    frameHeight: 76,
    onChange: (rawVal: number) => {
      const normalized = Math.max(0, Math.min(1, rawVal / 127.0));
      ctx.control3LedLadder?.setValue(normalized);
      WebBridge.sendMidiCC(4, rawVal);
    },
  });
}

function initAftertouchLedLadder(ctx: ControllersPanelCtx): void {
  const mount = ctx.rootEl?.querySelector('#at-led-ladder-mount');
  if (!mount) return;

  ctx.aftertouchLedLadder = new LedLadder(mount as HTMLElement, {
    segments: 10,
    mode: 'bar',
    bipolar: false,
    showArrows: true,
    width: 14,
    segmentHeight: 4,
    ariaLabel: 'Aftertouch LED Level',
  });
  ctx.aftertouchLedLadder.setValue(0.0);
}

export function destroyControllersPanel(ctx: ControllersPanelCtx): void {
  ctx.stick?.destroy();
  ctx.control2Wheel?.destroy();
  ctx.control2LedLadder?.destroy();
  ctx.control3Wheel?.destroy();
  ctx.control3LedLadder?.destroy();
  ctx.aftertouchLedLadder?.destroy();
  ctx.pedalLedLadder?.destroy();
  if (ctx.rootEl && ctx.rootEl.parentNode) {
    ctx.rootEl.parentNode.removeChild(ctx.rootEl);
  }
  ctx.rootEl = null;
}

import { Wheel } from '@abdsynths/shared/components/wheel.js';
import { LedLadder } from '@abdsynths/shared/components/ledLadder.js';
import { updateLabels } from './controllers-panel-labels.js';
