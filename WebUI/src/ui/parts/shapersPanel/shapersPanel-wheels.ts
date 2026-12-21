// ABDAxionikVS — src/ui/parts/shapersPanel/shapersPanel-wheels.ts
// Inicialización de ruedas y ladders para cada Shaper.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { LedLadder } from '@abdsynths/shared/components/ledLadder.js';
import { Wheel } from '@abdsynths/shared/components/wheel.js';
import type { WheelSlot } from './shapersPanel-types.js';
import { getActiveParamForS1, getActiveParamForS2, getActiveParamForS3 } from './shapersPanel-state.js';
import { updateS1LabelsAndSync, updateS2LabelsAndSync, updateS3LabelsAndSync } from './shapersPanel-state.js';

export function initShaper1Wheels(panel: {
  rootEl: HTMLElement | null;
  s1Slots: WheelSlot[];
  s1Mode: 'amp' | 'res' | 'free';
}): void {
  panel.s1Slots = [];
  const primLabels = ['A', 'D', 'S', 'R'];
  for (let i = 0; i < 4; i++) {
    const ladderEl = panel.rootEl?.querySelector(`#s1-ladder-${i}`) as HTMLElement | null;
    const wheelEl = panel.rootEl?.querySelector(`#s1-wheel-${i}`) as HTMLElement | null;
    const readoutEl = panel.rootEl?.querySelector(`#s1-readout-${i}`) as HTMLElement;
    const labelPrimaryEl = panel.rootEl?.querySelector(`#s1-lbl-pri-${i}`) as HTMLElement;
    const subPillEl = panel.rootEl?.querySelector(`#s1-lbl-sub-${i}`) as HTMLElement;
    if (!ladderEl || !wheelEl) continue;

    const ladder = new LedLadder(ladderEl, {
      segments: 10, mode: 'bar', bipolar: false, showArrows: true,
      width: 14, segmentHeight: 4,
      ariaLabel: `Shaper 1 ${primLabels[i]} Level`,
    });

    let gestureParam = -1;
    const wheel = new Wheel(wheelEl, {
      type: 'mod', label: `S1 ${primLabels[i]}`, min: 0, max: 127,
      frameWidth: 18, frameHeight: 76,
      onDragStart: () => {
        gestureParam = getActiveParamForS1(panel.s1Mode, i);
        WebBridge.beginGesture(gestureParam);
      },
      onDragEnd: () => WebBridge.endGesture(gestureParam),
      onChange: (rawVal: number) => {
        const norm = Math.max(0, Math.min(1, rawVal / 127.0));
        ladder.setValue(norm);
        readoutEl.textContent = String(Math.round(rawVal));
        const targetParam = getActiveParamForS1(panel.s1Mode, i);
        WebBridge.setParam(targetParam, rawVal);
      },
    });

    panel.s1Slots.push({ wheel, ladder, readoutEl, labelPrimaryEl, subPillEl });
  }
}

export function initShaper2Wheels(panel: {
  rootEl: HTMLElement | null;
  s2Slots: WheelSlot[];
  s2Mode: 'amp' | 'res' | 'free';
}): void {
  panel.s2Slots = [];
  const primLabels = ['A', 'D', 'S', 'R'];
  for (let i = 0; i < 4; i++) {
    const ladderEl = panel.rootEl?.querySelector(`#s2-ladder-${i}`) as HTMLElement | null;
    const wheelEl = panel.rootEl?.querySelector(`#s2-wheel-${i}`) as HTMLElement | null;
    const readoutEl = panel.rootEl?.querySelector(`#s2-readout-${i}`) as HTMLElement;
    const labelPrimaryEl = panel.rootEl?.querySelector(`#s2-lbl-pri-${i}`) as HTMLElement;
    const subPillEl = panel.rootEl?.querySelector(`#s2-lbl-sub-${i}`) as HTMLElement;
    if (!ladderEl || !wheelEl) continue;

    const ladder = new LedLadder(ladderEl, {
      segments: 10, mode: 'bar', bipolar: false, showArrows: true,
      width: 14, segmentHeight: 4,
      ariaLabel: `Shaper 2 ${primLabels[i]} Level`,
    });

    let gestureParam = -1;
    const wheel = new Wheel(wheelEl, {
      type: 'mod', label: `S2 ${primLabels[i]}`, min: 0, max: 127,
      frameWidth: 18, frameHeight: 76,
      onDragStart: () => {
        gestureParam = getActiveParamForS2(panel.s2Mode, i);
        WebBridge.beginGesture(gestureParam);
      },
      onDragEnd: () => WebBridge.endGesture(gestureParam),
      onChange: (rawVal: number) => {
        const norm = Math.max(0, Math.min(1, rawVal / 127.0));
        ladder.setValue(norm);
        readoutEl.textContent = String(Math.round(rawVal));
        const targetParam = getActiveParamForS2(panel.s2Mode, i);
        WebBridge.setParam(targetParam, rawVal);
      },
    });

    panel.s2Slots.push({ wheel, ladder, readoutEl, labelPrimaryEl, subPillEl });
  }
}

export function initShaper3Wheels(panel: {
  rootEl: HTMLElement | null;
  s3Slots: WheelSlot[];
  s3Mode: 'filter' | 'efx';
}): void {
  panel.s3Slots = [];
  const primLabels = ['A', 'D', 'S', 'R'];
  for (let i = 0; i < 4; i++) {
    const ladderEl = panel.rootEl?.querySelector(`#s3-ladder-${i}`) as HTMLElement | null;
    const wheelEl = panel.rootEl?.querySelector(`#s3-wheel-${i}`) as HTMLElement | null;
    const readoutEl = panel.rootEl?.querySelector(`#s3-readout-${i}`) as HTMLElement;
    const labelPrimaryEl = panel.rootEl?.querySelector(`#s3-lbl-pri-${i}`) as HTMLElement;
    const subPillEl = panel.rootEl?.querySelector(`#s3-lbl-sub-${i}`) as HTMLElement;
    if (!ladderEl || !wheelEl) continue;

    const ladder = new LedLadder(ladderEl, {
      segments: 10, mode: 'bar', bipolar: false, showArrows: true,
      width: 14, segmentHeight: 4,
      ariaLabel: `Shaper 3 ${primLabels[i]} Level`,
    });

    let gestureParam = -1;
    const wheel = new Wheel(wheelEl, {
      type: 'mod', label: `S3 ${primLabels[i]}`, min: 0, max: 127,
      frameWidth: 18, frameHeight: 76,
      onDragStart: () => {
        gestureParam = getActiveParamForS3(panel.s3Mode, i);
        WebBridge.beginGesture(gestureParam);
      },
      onDragEnd: () => WebBridge.endGesture(gestureParam),
      onChange: (rawVal: number) => {
        const maxVal = panel.s3Mode === 'efx' && (i === 0 || i === 1 || i === 2) ? 100 : 127;
        const norm = Math.max(0, Math.min(1, rawVal / maxVal));
        ladder.setValue(norm);
        readoutEl.textContent = String(Math.round(rawVal));
        const targetParam = getActiveParamForS3(panel.s3Mode, i);
        WebBridge.setParam(targetParam, rawVal);
      },
    });

    panel.s3Slots.push({ wheel, ladder, readoutEl, labelPrimaryEl, subPillEl });
  }
}
