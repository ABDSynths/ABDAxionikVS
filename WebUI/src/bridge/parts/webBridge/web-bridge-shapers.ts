// ABDAxionikVS — src/bridge/parts/webBridge/web-bridge-shapers.ts
// Métodos de shapers del Resynator v2 del WebBridge.

import {
  createDefaultResynatorShapers,
  sanitizeResynatorShapers,
  type AxionikResynatorShapersState,
} from '../../../ui/PresetModel.js';
import type { WebBridgeFields } from './web-bridge-state.js';

export function getActiveResonatorShapers(fields: WebBridgeFields, resynator: 1 | 2): AxionikResynatorShapersState | undefined {
  const state = fields.hostShapers.get(resynator);
  if (!state) return undefined;
  return { ...createDefaultResynatorShapers(), ...state.shapers };
}

export function getActiveExpandedModelSlug(fields: WebBridgeFields, resynator: 1 | 2): string | undefined {
  return fields.hostShapers.get(resynator)?.slug;
}

export function setActiveResonatorShapers(
  fields: WebBridgeFields,
  resynator: 1 | 2,
  shapers: Partial<AxionikResynatorShapersState>,
  slug?: string | null,
): boolean {
  const sanitized = sanitizeResynatorShapers(shapers);
  if (!sanitized) return false;

  const previous = fields.hostShapers.get(resynator);
  const merged: AxionikResynatorShapersState = {
    ...createDefaultResynatorShapers(),
    ...sanitized,
  };
  let nextSlug = previous?.slug;
  if (slug === null) {
    nextSlug = undefined;
  } else if (typeof slug === 'string' && slug.trim()) {
    nextSlug = slug.trim();
  }
  fields.hostShapers.set(resynator, {
    shapers: merged,
    ...(previous?.modelName ? { modelName: previous.modelName } : {}),
    ...(nextSlug ? { slug: nextSlug } : {}),
  });
  return true;
}
