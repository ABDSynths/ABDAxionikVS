// ABDAxionikVS — src/ui/parts/matrixDrawer/matrixDrawer-resolve.ts
// Resolución de etiquetas e índices de parámetro desde IDs de destino de modulación.

import { ALL_63_MOD_DESTINATIONS, ALL_131_FREE_DESTINATIONS } from './matrixDrawer-constants.js';
import { PARAM_DEFINITIONS } from '../../../generated/parameters.gen.js';
import { ParamIdx } from '../../../constants/paramIndices.js';

export function getModDestinationLabel(destId: number): string {
  if (destId === 3000 || destId === undefined || destId === null) return 'Off';
  if (destId >= 3001 && destId <= 3130) {
    const foundFree = ALL_131_FREE_DESTINATIONS.find((d) => d.id === destId);
    if (foundFree) {
      return foundFree.label.replace(/^\d+:\s*/, '').replace(/\s*\[\d+\]$/, '');
    }
  }
  const normId = destId >= 3001 ? destId - 3001 : destId;
  const found = ALL_63_MOD_DESTINATIONS.find((d) => d.id === normId);
  if (!found) return 'Off';
  return found.label.replace(/^\d+:\s*/, '').replace(/\s*\[\d+\]$/, '');
}

export function resolveParamIndexFromModDest(destId: number): number {
  const safeDest = Math.max(0, Math.min(62, Math.round(destId)));
  const entry = ALL_63_MOD_DESTINATIONS.find((d) => d.id === safeDest);
  if (entry) {
    const m = entry.label.match(/\[(\d+)\]$/);
    if (m) {
      return parseInt(m[1], 10);
    }
  }
  const fromDef = PARAM_DEFINITIONS.find((d) => d.modDestIdx === safeDest);
  return fromDef ? fromDef.index : ParamIdx.FilterFreq;
}
