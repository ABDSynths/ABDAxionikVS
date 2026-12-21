// ABDAxionikVS — src/ui/parts/hardwareDumpsDrawer/hardwareDumpsDrawer-html-received.ts
// Renderizado de la sección de recepción para HardwareDumpsDrawer.

import { escapeHtml } from './hardwareDumpsDrawer-utils.js';

export function renderReceived(panel: any, t: any): void {
  if (!panel.receivedPanel) return;
  const r = panel.state.lastReceived;
  if (!r) {
    panel.receivedPanel.innerHTML = '';
    panel.receivedPanel.style.display = 'none';
    return;
  }
  panel.receivedPanel.style.display = 'block';

  panel.receivedPanel.innerHTML = `
    <div class="drawer-section" style="display:flex; justify-content:space-between; align-items:center; gap:var(--space-2); flex-wrap:wrap;">
      <div style="font-size:11px;">
        <span class="panel-badge">LAST RX / IMPORTED</span>
        <strong style="margin-left:6px;">${escapeHtml(r.summary ?? r.mode)}</strong>
        <span style="color:var(--color-text-muted); margin-left:6px;">(${r.data.length} bytes)</span>
      </div>
      <div style="display:flex; gap:var(--space-2);">
        <button type="button" class="btn btn-sm btn-primary" data-action="apply-rx">${escapeHtml(t.applyToSynthBtn)}</button>
        <button type="button" class="btn btn-sm btn-secondary" data-action="send" data-mode="${r.mode}">${escapeHtml(t.resendTxBtn)}</button>
        <button type="button" class="btn btn-sm btn-secondary" data-action="discard">${escapeHtml(t.discardBtn)}</button>
      </div>
    </div>
  `;

  panel.receivedPanel.querySelector('[data-action="apply-rx"]')?.addEventListener('click', () => {
    panel.applyDumpToLocalSynth(r);
  });
  panel.receivedPanel.querySelector('[data-action="send"]')?.addEventListener('click', () => panel.requestSend(r));
  panel.receivedPanel.querySelector('[data-action="discard"]')?.addEventListener('click', () => {
    const discardId = r.id;
    panel.state.lastReceived = null;
    panel.send({ type: 'HARDWARE_DUMP_DISCARD', dumpId: discardId });
    panel.renderReceived();
  });
}
