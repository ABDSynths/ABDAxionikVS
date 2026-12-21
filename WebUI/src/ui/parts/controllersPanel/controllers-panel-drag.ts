// ABDAxionikVS — src/ui/parts/controllersPanel/controllers-panel-drag.ts
// Arrastre vertical de pedal y cajas de LED del ControllersPanel.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { LedLadder } from '@abdsynths/shared/components/ledLadder.js';
import type { ControllersPanelCtx } from './controllers-panel-state.js';

export function bindVerticalLadderDrag(bezel: HTMLElement, onChange: (normVal: number) => void): void {
  const applyFromClientY = (clientY: number) => {
    const rect = bezel.getBoundingClientRect();
    if (rect.height <= 0) return;
    const norm = Math.max(0, Math.min(1, 1.0 - (clientY - rect.top) / rect.height));
    onChange(norm);
  };

  bezel.addEventListener('pointerdown', (e: PointerEvent) => {
    e.preventDefault();
    bezel.setPointerCapture(e.pointerId);
    applyFromClientY(e.clientY);

    const onMove = (ev: PointerEvent) => applyFromClientY(ev.clientY);
    const onUp = (ev: PointerEvent) => {
      if (bezel.hasPointerCapture(ev.pointerId)) {
        bezel.releasePointerCapture(ev.pointerId);
      }
      bezel.removeEventListener('pointermove', onMove);
      bezel.removeEventListener('pointerup', onUp);
      bezel.removeEventListener('pointercancel', onUp);
    };
    bezel.addEventListener('pointermove', onMove);
    bezel.addEventListener('pointerup', onUp);
    bezel.addEventListener('pointercancel', onUp);
  });
}

export function initPedalLedLadder(ctx: ControllersPanelCtx): void {
  const mount = ctx.rootEl?.querySelector('#pedal-led-ladder-mount');
  const bezel = ctx.rootEl?.querySelector('#pedal-led-bezel') as HTMLElement | null;
  if (!mount) return;

  ctx.pedalLedLadder = new LedLadder(mount as HTMLElement, {
    segments: 10,
    mode: 'bar',
    bipolar: false,
    showArrows: true,
    width: 14,
    segmentHeight: 4,
    ariaLabel: 'Pedal LED Level',
  });
  ctx.pedalLedLadder.setValue(0.0);

  if (bezel) {
    bindVerticalLadderDrag(bezel, (norm) => {
      ctx.pedalLedLadder?.setValue(norm);
      WebBridge.sendMidiCC(4, Math.round(norm * 127));
    });
  }
}
