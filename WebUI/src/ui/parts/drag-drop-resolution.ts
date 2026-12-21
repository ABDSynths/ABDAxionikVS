// ABDAxionikVS — ui/parts/drag-drop-resolution.ts
// Resolución de archivos soltados: normalización, selección de objetivo y
// búsqueda de axionik-expanded.json dentro de carpetas.

import type { DroppedItem } from './drag-drop-state.js';

/**
 * Normalise a `FileList` into a single `{ kind, file }` drop item.
 * Chromium may deliver folders through the non-standard DataTransferItemList API
 * (webkitGetAsEntry / getAsFile); fall back to the plain FileList when that API is
 * unavailable, so folder drops always degrade to the first file.
 */
export function resolveDroppedFileList(files: FileList): DroppedItem {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawItems = (files as any).items;
  if (rawItems && rawItems.length > 0) {
    for (let i = 0; i < rawItems.length; i++) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const item = rawItems[i] as DataTransferItem & { webkitGetAsEntry?: () => any };
      if (typeof item.webkitGetAsEntry === 'function') {
        const entry = item.webkitGetAsEntry();
        if (entry) {
          return { kind: entry.isDirectory ? 'directory' : 'file' } as DroppedItem;
        }
      }
    }
  }

  // Fall back to the standard FileList (always filled for file drops).
  return { kind: 'file', file: files[0] } as DroppedItem;
}

/**
 * Pick the first entry relevant for a model drop on `resynator`.
 * The callback `onDropModel` receives a single File, so we hand it the
 * axionik-expanded.json (or the folder itself when nothing matches).
 */
export function determinePrimaryTarget(
  payload: DroppedItem[],
  _resynator: 1 | 2,
): DroppedItem | null {
  for (const item of payload) {
    if (item.kind === 'file' && item.file) {
      const name = item.file.name.toLowerCase();
      if (name === 'axionik-expanded.json' || name === 'model.nmmodel' || name.endsWith('.json')) {
        return item;
      }
    } else if (item.kind === 'directory') {
      // A directory is always a usable target for a model drop; the file path
      // inside it will be resolved by the caller so it can fetch the JSON.
      return item;
    }
  }
  return null;
}

/**
 * Search a directory (recursively, depth-first) for `axionik-expanded.json`
 * and return it as a File. When nothing is found inside, fall back to the
 * directory root's own file so folder drops never get stuck.
 */
export async function findAxionikExpandedJsonInDirectory(
  root: DroppedItem,
  fallback: File,
): Promise<File> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const searchDir = async (dir: DroppedItem, _path: string): Promise<File | null> => {
    if (dir.kind !== 'file' || !dir.file) return null;

    const name = dir.file.name.toLowerCase();
    if (name === 'axionik-expanded.json') return dir.file;

    // Only directories can contain entries; files are leaves.
    const entry = dir as any;
    if (entry.kind !== 'directory' || !entry.createReader) return null;

    const reader = entry.createReader();
    return new Promise((resolve) => {
      reader.readEntries((subEntries) => {
        let resolved = false;
        const dirs: Array<{ name: string }> = [];
        for (let i = 0; i < subEntries.length; i++) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const sub = subEntries[i] as any;
          if (sub.kind === 'file') {
            const file = sub.file ? sub.file() : null;
            if (file && file.name.toLowerCase() === 'axionik-expanded.json') {
              resolve(file);
              resolved = true;
              return;
            }
          } else if (sub.kind === 'directory') {
            dirs.push({ name: sub.name });
          }
        }
        if (resolved) return;
        // Process directory entries sequentially outside the callback.
        (async () => {
          for (const d of dirs) {
            const candidate = await searchDir(
              { kind: 'file', file: null },
              _path + '/' + d.name,
            );
            if (candidate) {
              resolve(candidate);
              return;
            }
          }
          resolve(null);
        })();
      }, () => resolve(null));
    });
  };

  return searchDir(root, '').then((found) => found ?? fallback) as unknown as File;
}
