// ABDAxionikVS — ui/parts/drag-drop-handling.ts
// Manejo de archivos soltados para Resynator y canvas global.

import type { DragDropHandlerCallbacks } from '../dragDropContracts.js';
import type { DragDropCtx } from './drag-drop-state.js';
import {
  resolveDroppedFileList,
  determinePrimaryTarget,
  findAxionikExpandedJsonInDirectory,
} from './drag-drop-resolution.js';
import { showToast } from './drag-drop-events.js';

export async function handleFilesForResynator(
  ctx: DragDropCtx,
  callbacks: DragDropHandlerCallbacks,
  files: FileList,
  resynator: 1 | 2,
): Promise<void> {
  const payload = resolveDroppedFileList(files);

  const target = determinePrimaryTarget([payload], resynator);
  if (!target) return;

  if (target.kind === 'file') {
    tryDropModelFile(ctx, callbacks, target.file!, resynator);
    return;
  }

  // Folder: load the axionik-expanded.json found inside (JSON only, since the
  // Resynator v2 engine consumes the JSON document).
  const inside = await findAxionikExpandedJsonInDirectory(payload, target.file!);
  if (inside) {
    await callbacks.onDropModel(inside, resynator);
  } else {
    showToast(
      ctx,
      `[DRAG & DROP] No axionik-expanded.json found in "${target.file!.name}"`,
    );
  }
}

export async function handleGlobalFiles(
  ctx: DragDropCtx,
  callbacks: DragDropHandlerCallbacks,
  files: FileList,
): Promise<void> {
  const payload = resolveDroppedFileList(files);

  const target = determinePrimaryTarget([payload], 1);
  if (!target) return;

  if (target.kind === 'file') {
    // Neutral canvas: drop the model directly on R1 (legacy behaviour).
    tryDropModelFile(ctx, callbacks, target.file!, 1);
  } else {
    const inside = await findAxionikExpandedJsonInDirectory(payload, target.file!);
    if (inside) {
      await callbacks.onDropModel(inside, 1);
    } else {
      showToast(
        ctx,
        `[DRAG & DROP] No axionik-expanded.json found in "${target.file!.name}"`,
      );
    }
  }
}

export async function tryDropModelFile(
  ctx: DragDropCtx,
  callbacks: DragDropHandlerCallbacks,
  file: File,
  _resynator: 1 | 2,
): Promise<void> {
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith('.json') || lowerName.endsWith('.model') || lowerName.endsWith('.nmmodel')) {
    callbacks.onDropModel(file, _resynator);
  } else if (lowerName.endsWith('.scape') || lowerName.endsWith('.sphere')) {
    callbacks.onDropModel(file, _resynator);
  } else if (lowerName.endsWith('.sound') || lowerName.endsWith('.fxp')) {
    callbacks.onDropPreset(file);
    showToast(ctx, `[DRAG & DROP] Loaded preset "${file.name}"`);
  } else if (lowerName.endsWith('.zip') || lowerName.endsWith('.modelzip') || lowerName.endsWith('.nmpack')) {
    callbacks.onDropZip(file);
    showToast(ctx, `[DRAG & DROP] Imported archive "${file.name}"`);
  } else {
    showToast(ctx, `[DRAG & DROP] Unknown file format "${file.name}"`);
  }
}
