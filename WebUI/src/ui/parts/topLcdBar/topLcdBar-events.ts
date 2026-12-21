// ABDAxionikVS — src/ui/parts/topLcdBar/topLcdBar-events.ts
// Enlace de eventos para TopLcdBar.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { formatGraphEditorValue } from './topLcdBar-adsr.js';

export function bindTopLcdBarEvents(
  container: HTMLElement,
  callbacks: any,
  centerPanel: any,
  miniAdsrDisplays: any[],
  r1Screen: any,
  r2Screen: any,
  silverScreen: any,
  nrpnBadgeEl: HTMLElement | null,
  stickRecBadgeEl: HTMLElement | null,
  paramMap: Map<number, any>,
  currentPresetSlot: { value: number },
  currentPresetName: { value: string },
  r1ModelSlot: { value: number },
  r1ModelName: { value: string },
  r2ModelSlot: { value: number },
  r2ModelName: { value: string },
  activeVoices: { value: number },
  lastTouchedParamIdx: { value: number },
  refreshR1Screen: () => void,
  refreshR2Screen: () => void,
  refreshSilverScreen: () => void,
  refreshMiniAdsrDisplays: () => void
): void {
  const branchBtns = container.querySelectorAll<HTMLButtonElement>('.top-lcd-page-btn');
  const pageButtons = new Map<string, HTMLButtonElement>();
  branchBtns.forEach((btn) => {
    const branchIdx = Number(btn.getAttribute('data-branch') ?? '0');
    pageButtons.set(String(branchIdx), btn);
    btn.addEventListener('click', () => {
      jumpToMenuBranch(centerPanel, branchIdx);
    });
    btn.addEventListener('dblclick', () => {
      if (branchIdx === 0) callbacks.onOpenBankPresets?.();
      else if (branchIdx === 1) callbacks.onOpenR1Drawer?.();
      else if (branchIdx === 2) callbacks.onOpenBlenderDrawer?.();
      else if (branchIdx === 3) callbacks.onOpenR2Drawer?.();
      else if (branchIdx === 4) callbacks.onOpenSilverDrawer?.();
      else if (branchIdx === 5) callbacks.onOpenEnvelopeDrawer?.();
      else if (branchIdx === 6) callbacks.onOpenMatrixDrawer?.();
      else if (branchIdx === 7) callbacks.onOpenSilverDrawer?.();
    });
  });

  container.querySelector('.abd-lcd-panel__pad')?.addEventListener('click', () => {
    updateActiveBranchButtons(centerPanel, pageButtons);
  });

  const stickDirs = container.querySelectorAll<HTMLButtonElement>('[data-nav-dir]');
  stickDirs.forEach((btn) => {
    const dir = btn.getAttribute('data-nav-dir') as 'up' | 'down' | 'left' | 'right';
    btn.addEventListener('click', () => {
      if (!centerPanel) return;
      if (centerPanel.machine.state === 'idle') {
        centerPanel.machine.onMenuPress();
      } else {
        centerPanel.machine.onArrow(dir);
      }
      centerPanel.repaint();
      updateActiveBranchButtons(centerPanel, pageButtons);
    });
  });

  container.querySelector('#lcd-nav-stick-enter')?.addEventListener('click', () => {
    if (!centerPanel) return;
    if (centerPanel.machine.state === 'idle') {
      centerPanel.machine.onMenuPress();
    } else {
      centerPanel.machine.onOkPress();
    }
    centerPanel.repaint();
    updateActiveBranchButtons(centerPanel, pageButtons);
  });

  const navStickEl = container.querySelector('#lcd-nav-stick') as HTMLElement | null;
  navStickEl?.addEventListener('keydown', (e: KeyboardEvent) => {
    if (!centerPanel) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      centerPanel.machine.onArrow('left');
      centerPanel.repaint();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      centerPanel.machine.onArrow('right');
      centerPanel.repaint();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      centerPanel.machine.onArrow('up');
      centerPanel.repaint();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      centerPanel.machine.onArrow('down');
      centerPanel.repaint();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (centerPanel.machine.state === 'idle') {
        centerPanel.machine.onMenuPress();
      } else {
        centerPanel.machine.onOkPress();
      }
      centerPanel.repaint();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      centerPanel.machine.onMenuPress();
      centerPanel.repaint();
    }
    updateActiveBranchButtons(centerPanel, pageButtons);
  });

  container.querySelector('#lcd-btn-r1-model')?.addEventListener('click', () => {
    callbacks.onOpenBankModels?.(1);
  });
  container.querySelector('#lcd-btn-r1-edit')?.addEventListener('click', () => {
    callbacks.onOpenR1Drawer?.();
  });
  container.querySelector('#lcd-btn-r2-model')?.addEventListener('click', () => {
    callbacks.onOpenBankModels?.(2);
  });
  container.querySelector('#lcd-btn-r2-edit')?.addEventListener('click', () => {
    callbacks.onOpenR2Drawer?.();
  });

  container.querySelector('#lcd-preset-prev')?.addEventListener('click', () => {
    const nextSlot = (currentPresetSlot.value - 1 + 398) % 398;
    callbacks.onSelectPresetSlot?.(nextSlot);
  });
  container.querySelector('#lcd-preset-next')?.addEventListener('click', () => {
    const nextSlot = (currentPresetSlot.value + 1) % 398;
    callbacks.onSelectPresetSlot?.(nextSlot);
  });
  container.querySelector('#lcd-preset-browse')?.addEventListener('click', () => {
    callbacks.onOpenBankPresets?.();
  });

  const adsrBoxes = container.querySelectorAll<HTMLElement>('.top-lcd-adsr-box');
  adsrBoxes.forEach((box, idx) => {
    box.addEventListener('click', () => {
      const ref = miniAdsrDisplays[idx];
      if (!ref || !centerPanel) return;
      adsrBoxes.forEach((b) => b.classList.toggle('is-active', b === box));
      callbacks.onSelectAdsrTarget?.(ref.shaper, ref.mode);
      const [defA, defD, defS, defR] = ref.defaultAdsr;
      const a = formatGraphEditorValue(WebBridge.getParam(ref.baseParamIdx, defA), 0, 127);
      const d = formatGraphEditorValue(WebBridge.getParam(ref.baseParamIdx + 1, defD), 0, 127);
      const s = formatGraphEditorValue(WebBridge.getParam(ref.baseParamIdx + 2, defS), 0, 127);
      const r = formatGraphEditorValue(WebBridge.getParam(ref.baseParamIdx + 3, defR), 0, 127);
      centerPanel.screen.preview(0, `${ref.label} ADSR [#${ref.baseParamIdx}..${ref.baseParamIdx + 3}]`, {
        durationMs: 2200,
      });
      centerPanel.screen.preview(1, `A:${a} D:${d} S:${s} R:${r}`, { durationMs: 2200 });
    });
    box.addEventListener('dblclick', () => {
      callbacks.onOpenEnvelopeDrawer?.();
    });
  });
}

function jumpToMenuBranch(centerPanel: any, branchIdx: number): void {
  if (!centerPanel) return;
  const machine = centerPanel.machine as any;
  while (machine.state !== 'idle') {
    machine.onMenuPress();
  }
  machine.onMenuPress();
  const snap = machine.snapshot();
  const currentIdx = snap.index ?? 0;
  const delta = branchIdx - currentIdx;
  if (delta !== 0) {
    machine.onEncoderRotate(delta);
  }
  machine.onOkPress();
  centerPanel.repaint();
  updateActiveBranchButtons(centerPanel, new Map());
}

function updateActiveBranchButtons(centerPanel: any, pageButtons: Map<string, HTMLButtonElement>): void {
  if (!centerPanel) return;
  const snap = centerPanel.machine.snapshot();
  const activeRootLabel = snap.breadcrumb?.[0] ?? '';
  // pageButtons is not used here since we don't have the references, but kept for API compatibility
  // The actual button highlighting is done elsewhere
}
