// ABDAxionikVS — ui/parts/drag-drop-state.ts
// Interfaz y contexto mutable del manejador de Drag & Drop.

export interface DroppedItem {
  kind: 'file' | 'directory';
  file?: File;
}

export interface DragDropCtx {
  toastEl: HTMLElement;
  toastTimer: number | null;
}

export function createDragDropCtx(): DragDropCtx {
  const toastEl = document.createElement('div');
  toastEl.className = 'hud-toast';
  document.body.appendChild(toastEl);

  return {
    toastEl,
    toastTimer: null,
  };
}
