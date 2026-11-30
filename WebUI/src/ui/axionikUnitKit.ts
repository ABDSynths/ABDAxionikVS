/**
 * ABDAxionikVS — axionikUnitKit.ts
 * Shared UnitKit adapter for Hartmann Neuron hardware panels & drawers.
 */

import {
  UnitBindingScope,
  mountKitKnob,
  registerUnitOverride,
} from '@abdsynths/shared/components/unit-kit';
import { WebBridge } from '../bridge/WebBridge.js';

export const AXIONIK_UNIT_ID = 'axionik_standalone';

registerUnitOverride(AXIONIK_UNIT_ID, {
  skin: 'vector',
  knobSizes: { xs: 28, sm: 34, md: 38, lg: 48 },
  showKnobValue: true,
});

export const axionikBridge = {
  setParam(key: string, val: number): void {
    WebBridge.setParam(Number(key), val);
  },
  getParam(key: string): number {
    return WebBridge.getParam(Number(key), 0);
  },
  beginGesture(key: string): void {
    WebBridge.beginGesture(Number(key));
  },
  endGesture(key: string): void {
    WebBridge.endGesture(Number(key));
  },
};

export interface AxionikKnobSpec {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  intStep?: boolean;
  defaultValue?: number;
  bipolar?: boolean;
  signed?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | number;
  format?: (val: number) => string;
}

export function mountAxionikKnob(
  host: HTMLElement,
  scope: UnitBindingScope | null,
  paramIdx: number,
  spec: AxionikKnobSpec,
  options: Record<string, any> = {},
) {
  const mounted = mountKitKnob(
    host,
    scope,
    axionikBridge,
    { ...spec, id: String(paramIdx), paramIndex: paramIdx },
    { unitId: AXIONIK_UNIT_ID, size: spec.size ?? 38, ...options },
  );
  mounted.cell.dataset.paramIndex = String(paramIdx);
  mounted.cell.querySelector('.abd-kit-label')?.classList.add('synth-knob-title');
  mounted.valEl?.classList.add('synth-knob-num', 'stat-num');
  return mounted;
}
