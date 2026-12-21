// ABDAxionikVS — ui/parts/drag-drop-events.ts
// Vinculación de eventos de arrastre y soltado, y gestión de toasts.

import type { DragDropCtx } from './drag-drop-state.js';

export function showToast(ctx: DragDropCtx, message: string, durationMs = 2800): void {
  ctx.toastEl.textContent = message;
  ctx.toastEl.classList.add('show');
  if (ctx.toastTimer !== null) {
    window.clearTimeout(ctx.toastTimer);
  }
  ctx.toastTimer = window.setTimeout(() => {
    ctx.toastEl.classList.remove('show');
    ctx.toastTimer = null;
  }, durationMs);
}

export function bindEvents(
  ctx: DragDropCtx,
  r1Panel: HTMLElement | null,
  r2Panel: HTMLElement | null,
  r1Expanded: HTMLElement | null,
  r2Expanded: HTMLElement | null,
  workspace: HTMLElement | null,
  onDropResynator: (files: FileList, resynator: 1 | 2) => void,
  onDropGlobal: (files: FileList) => void,
): void {
  // Prevent browser default file open behavior
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());

  // Resynator 1 panel target (also when the expanded R1 drawer is open)
  if (r1Panel) {
    bindTargetZone(ctx, r1Panel, (files) => {
      void onDropResynator(files, 1);
    });
  }

  // Resynator 2 panel target (also when the expanded R2 drawer is open)
  if (r2Panel) {
    bindTargetZone(ctx, r2Panel, (files) => {
      void onDropResynator(files, 2);
    });
  }

  // Expanded R1 drawer panel
  if (r1Expanded) {
    bindTargetZone(ctx, r1Expanded, (files) => {
      void onDropResynator(files, 1);
    });
  }

  // Expanded R2 drawer panel
  if (r2Expanded) {
    bindTargetZone(ctx, r2Expanded, (files) => {
      void onDropResynator(files, 2);
    });
  }

  // Global canvas target
  if (workspace) {
    workspace.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    workspace.addEventListener('drop', (e) => {
      // If dropped inside r1 or r2, they handle it through their own listener
      if (r1Panel?.contains(e.target as Node) || r2Panel?.contains(e.target as Node)) {
        return;
      }
      e.preventDefault();
      const files = e.dataTransfer?.files;
      if (files && files.length > 0) {
        void onDropGlobal(files);
      }
    });
  }
}

export function bindTargetZone(
  ctx: DragDropCtx,
  element: HTMLElement,
  onDrop: (files: FileList) => void,
): void {
  let enterCounter = 0;

  element.addEventListener('dragenter', (e) => {
    e.preventDefault();
    enterCounter++;
    element.classList.add('drag-hover-zone');
  });

  element.addEventListener('dragover', (e) => {
    e.preventDefault();
  });

  element.addEventListener('dragleave', () => {
    enterCounter--;
    if (enterCounter <= 0) {
      enterCounter = 0;
      element.classList.remove('drag-hover-zone');
    }
  });

  element.addEventListener('drop', (e) => {
    e.preventDefault();
    enterCounter = 0;
    element.classList.remove('drag-hover-zone');
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      onDrop(e.dataTransfer.files);
    }
  });
}
