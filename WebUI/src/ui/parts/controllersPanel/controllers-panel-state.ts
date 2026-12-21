// ABDAxionikVS — src/ui/parts/controllersPanel/controllers-panel-state.ts
// Interfaz de opciones y estado del ControllersPanel.

import { TrajectoryStick2D } from '../../../ui/TrajectoryStick2D.js';
import { Wheel } from '@abdsynths/shared/components/wheel.js';
import { LedLadder } from '@abdsynths/shared/components/ledLadder.js';

export interface ControllersPanelOptions {
  onEdit?: () => void;
}

export interface ControllersPanelCtx {
  container: HTMLElement;
  options: ControllersPanelOptions;
  rootEl: HTMLElement | null;
  stick: TrajectoryStick2D | null;
  control2Wheel: Wheel | null;
  control2LedLadder: LedLadder | null;
  control3Wheel: Wheel | null;
  control3LedLadder: LedLadder | null;
  aftertouchLedLadder: LedLadder | null;
  pedalLedLadder: LedLadder | null;
}

export function createControllersPanelCtx(
  container: HTMLElement,
  options: ControllersPanelOptions,
): ControllersPanelCtx {
  return {
    container,
    options,
    rootEl: null,
    stick: null,
    control2Wheel: null,
    control2LedLadder: null,
    control3Wheel: null,
    control3LedLadder: null,
    aftertouchLedLadder: null,
    pedalLedLadder: null,
  };
}
