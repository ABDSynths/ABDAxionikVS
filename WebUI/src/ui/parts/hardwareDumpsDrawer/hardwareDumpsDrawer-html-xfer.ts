// ABDAxionikVS — src/ui/parts/hardwareDumpsDrawer/hardwareDumpsDrawer-html-xfer.ts
// Renderizado del estado de transferencia para HardwareDumpsDrawer.

import { ICONS } from '../../../ui/icons.js';
import { escapeHtml } from './hardwareDumpsDrawer-utils.js';

export function renderXfer(panel: any, ICONS: any, t: any): void {
  if (!panel.xferPanel) return;
  const xfer = panel.state.activeXfer;
  if (!xfer?.active) {
    const meta = (window as any).hardwareDumpMetaForModeAndDir?.(panel.state.selectedMode, 'tx') ?? { label: 'Unknown', estimatedBytes: 1066 };
    panel.xferPanel.innerHTML = `
      <div class="drawer-section" style="height:100%; display:flex; flex-direction:column; justify-content:space-between; gap:var(--space-2);">
        <div class="drawer-section-title" style="margin:0;">${ICONS.refresh} TRANSFER STATUS</div>
        <div style="font-size:11px; color:var(--color-text-muted); display:flex; flex-direction:column; gap:4px;">
          <div>${escapeHtml(t.statusLabel)}: <strong style="color:var(--color-text-primary);">${escapeHtml(t.statusIdle)}</strong></div>
          <div>${escapeHtml(t.activeModeLabel)}: <strong>${meta.label}</strong> (${meta.estimatedBytes ?? 1066} ${escapeHtml(t.bytesEstSuffix)})</div>
          <div>${escapeHtml(t.encodingLabel)}: <strong>7-bit Packed MSB-Index + Checksum</strong></div>
        </div>
      </div>
    `;
    return;
  }

  panel.xferPanel.innerHTML = `
    <div class="drawer-section" style="height:100%; display:flex; flex-direction:column; justify-content:space-between; gap:var(--space-2);">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div class="drawer-section-title" style="margin:0;">${ICONS.refresh} ACTIVE TRANSFER</div>
        <button type="button" class="btn btn-sm btn-secondary" id="btn-hw-cancel-xfer">${escapeHtml(t.abortBtn)}</button>
      </div>
      <div style="font-size:11px; display:flex; flex-direction:column; gap:4px;">
        <div>${escapeHtml(t.directionLabel)}: <strong>${xfer.direction === 'tx' ? 'TX (Synth <- Host)' : 'RX (Host <- Synth)'}</strong></div>
        <div>${escapeHtml(t.modeLabel)}: <strong>${xfer.mode}</strong> (${xfer.transferred} / ${xfer.total ?? '?'} B — ${xfer.percent}%)</div>
        <div style="height:6px; background:rgba(0,0,0,0.4); border-radius:3px; overflow:hidden; border:1px solid var(--color-border-subtle);">
          <div style="height:100%; width:${xfer.percent}%; background:var(--color-accent-primary); transition:width 120ms ease;"></div>
        </div>
      </div>
    </div>
  `;

  panel.xferPanel.querySelector('#btn-hw-cancel-xfer')?.addEventListener('click', () => {
    panel.state.activeXfer = null;
    panel.send({ type: 'HARDWARE_FLUSH_ACTIVE_XFERS' });
    panel.addActivity(t.xferAbortedActivity);
    panel.renderXfer();
  });
}
