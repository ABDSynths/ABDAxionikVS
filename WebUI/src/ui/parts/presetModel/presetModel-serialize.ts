// ABDAxionikVS — src/ui/parts/presetModel/presetModel-serialize.ts
// Serialización, descarga y helpers de persistencia para PresetModel.

import { sanitizeAxionikPreset } from './presetModel-normalize.js';
import { sanitizeExtendedState } from './presetModel-normalize.js';
import type { AxionikPreset } from './presetModel-types.js';

export function serializePreset(preset: AxionikPreset): string {
  return JSON.stringify(preset, null, 2);
}

export function parsePresetFile(content: string): AxionikPreset | null {
  let data: unknown;
  try {
    data = JSON.parse(content);
  } catch {
    return null;
  }

  if (typeof data !== 'object' || data === null) return null;

  const v = data as Record<string, unknown>;

  if (
    v.formatVersion === 2 &&
    typeof v.meta === 'object' &&
    typeof (v.meta as Record<string, unknown>).name === 'string' &&
    typeof v.models === 'object'
  ) {
    return sanitizeAxionikPreset(v);
  }

  if (typeof v.parameters === 'object' && v.parameters !== null) {
    const raw = v.parameters;
    const maxIdx = 444;
    let params: Record<number, number> = {};

    if (Array.isArray(raw)) {
      for (let i = 0; i < raw.length && i <= maxIdx; i++) {
        const val = raw[i];
        if (typeof val === 'number' && Number.isFinite(val)) params[i] = val;
      }
    } else if (typeof raw === 'object') {
      for (const [k, val] of Object.entries(raw)) {
        const idx = Number(k);
        if (Number.isInteger(idx) && idx >= 0 && idx <= maxIdx && Number.isFinite(val as number)) {
          params[idx] = val as number;
        }
      }
    }

    if (Object.keys(params).length > 0) {
      return {
        formatVersion: 2,
        meta: {
          name: typeof v.name === 'string' ? v.name : 'Legacy Preset',
          category: typeof v.category === 'string' ? v.category : 'User',
          author: typeof v.author === 'string' ? v.author : 'User',
          date: typeof v.date === 'string' ? v.date : new Date().toISOString(),
        },
        engineMode: 'legacy',
        models: {
          resynator1: { id: 511, name: 'Unknown' },
          resynator2: { id: 511, name: 'Unknown' },
        },
        parameters: params,
      };
    }
  }

  return null;
}

export function downloadPresetFile(preset: AxionikPreset): void {
  const json = serializePreset(preset);
  const blob = new Blob([json], { type: 'application/json' });
  const filename = `${sanitizeFilename(preset.meta.name)}.axpreset`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function sanitizeFilename(name: string): string {
  return (
    name
      .replace(/[<>:"/\|?*]/g, '_')
      .replace(/[^A-Za-z0-9 _.-]/g, '_')
      .replace(/\.+/g, '_')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^_/, '')
      .replace(/_$/, '') || 'Preset'
  );
}

export function serializePresetForHost(preset: AxionikPreset): string {
  return serializePreset(preset);
}

export function requestPresetSaveFromBridge(preset: AxionikPreset): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const msg: Record<string, unknown> = {
      type: 'PRESET_SAVE',
      payload: serializePresetForHost(preset),
    };
    (window as any).WebBridge?.send(msg as any);
    return true;
  } catch {
    return false;
  }
}
