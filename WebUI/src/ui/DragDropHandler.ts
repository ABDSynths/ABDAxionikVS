// ─────────────────────────────────────────────────────────
// ABDAxionikVS — DragDropHandler.ts (fachada)
// Ergonomic Drag & Drop management for models (.model, .nmmodel), presets (.sound, .fxp),
// and zip archives (.zip, .modelzip). Targeted drops on Resynator 1 / Resynator 2 or the
// global canvas (including the expanded R1/R2 drawers opened as #r1-expanded / #r2-expanded).
// Coordina los submódulos de src/ui/parts/drag-drop-*.
// ─────────────────────────────────────────────────────────

import type { DragDropHandlerCallbacks } from './dragDropContracts.js';
import { createDragDropCtx, type DragDropCtx } from './parts/drag-drop-state.js';
import {
  bindEvents,
  showToast,
  bindTargetZone,
} from './parts/drag-drop-events.js';
import {
  handleFilesForResynator,
  handleGlobalFiles,
  tryDropModelFile,
} from './parts/drag-drop-handling.js';

export interface DroppedItem {
  kind: 'file' | 'directory';
  file?: File;
}

export class DragDropHandler {
  private readonly ctx: DragDropCtx;

  constructor(private callbacks: DragDropHandlerCallbacks) {
    this.ctx = createDragDropCtx();

    const r1Panel = document.getElementById('r1-panel');
    const r2Panel = document.getElementById('r2-panel');
    const r1Expanded = document.getElementById('r1-expanded');
    const r2Expanded = document.getElementById('r2-expanded');
    const workspace = document.querySelector('.workspace-canvas') as HTMLElement | null;

    bindEvents(
      this.ctx,
      r1Panel,
      r2Panel,
      r1Expanded,
      r2Expanded,
      workspace,
      (files, resynator) => {
        void handleFilesForResynator(this.ctx, this.callbacks, files, resynator);
      },
      (files) => {
        void handleGlobalFiles(this.ctx, this.callbacks, files);
      },
    );
  }

  public showToast(message: string, durationMs = 2800): void {
    showToast(this.ctx, message, durationMs);
  }
}
