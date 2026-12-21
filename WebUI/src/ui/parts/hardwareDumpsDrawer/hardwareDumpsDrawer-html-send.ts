// ABDAxionikVS — src/ui/parts/hardwareDumpsDrawer/hardwareDumpsDrawer-html-send.ts
// Renderizado del panel de envío para HardwareDumpsDrawer.

import { ICONS } from '../../../ui/icons.js';
import { escapeHtml } from './hardwareDumpsDrawer-utils.js';

export function renderSend(
  panel: any,
  ICONS: any,
  t: any,
  HARDWARE_DUMP_META: any
): void {
  if (!panel.sendPanel) return;
  const pending = panel.state.pendingSend;
  if (pending) {
    panel.sendPanel.innerHTML = `
      <div class="drawer-section" style="display:flex; flex-direction:column; gap:var(--space-2);">
        <div class="drawer-section-title" style="margin:0;">${ICONS.midi} ${escapeHtml(t.confirmTxTitle)}</div>
        <div style="font-size:11px; color:var(--color-text-secondary);">
          ${escapeHtml(t.preparedLabel)}: <strong>${escapeHtml(pending.summary ?? pending.mode)}</strong> (${pending.data.length} bytes)
        </div>
        <div style="display:flex; gap:var(--space-2);">
          <button type="button" class="btn btn-sm btn-primary" data-action="confirm-send">${escapeHtml(t.transmitTxBtn)}</button>
          <button type="button" class="btn btn-sm btn-secondary" data-action="apply-local">${escapeHtml(t.applyLocalRxBtn)}</button>
          <button type="button" class="btn btn-sm btn-secondary" data-action="cancel-send">${escapeHtml(t.cancelBtn)}</button>
        </div>
      </div>
    `;
    panel.sendPanel.querySelector('[data-action="confirm-send"]')?.addEventListener('click', () => panel.confirmSend(pending));
    panel.sendPanel.querySelector('[data-action="apply-local"]')?.addEventListener('click', () => {
      panel.applyDumpToLocalSynth(pending);
      panel.state.pendingSend = null;
      panel.renderSend();
    });
    panel.sendPanel.querySelector('[data-action="cancel-send"]')?.addEventListener('click', () => {
      panel.state.pendingSend = null;
      panel.renderSend();
    });
    return;
  }

  const txModes = HARDWARE_DUMP_META.filter((m: any) => m.direction === 'tx');
  panel.sendPanel.innerHTML = `
    <div class="drawer-section" style="display:flex; flex-direction:column; gap:var(--space-2);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:var(--space-2);">
        <div class="drawer-section-title" style="margin:0;">${ICONS.midi} SYSEX DUMP MODES (TX / RX / .SYX)</div>
        <div style="display:flex; gap:var(--space-2);">
          <button type="button" class="btn btn-sm btn-secondary" id="btn-hw-import-syx" title="${escapeHtml(t.importSyxTitle)}">
            ${ICONS.folder} Import .syx
          </button>
          <button type="button" class="btn btn-sm btn-secondary" id="btn-hw-request-rx" title="${escapeHtml(t.requestRxTitle)}">
            ${ICONS.refresh} Request RX Dump
          </button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-hw-prepare-tx" title="${escapeHtml(t.prepareTxTitle)}">
            ${ICONS.midi} Prepare TX Dump
          </button>
        </div>
      </div>
      <div class="hw-dump-chips" id="hw-send-chips" style="display:grid; grid-template-columns:repeat(4, 1fr); gap:var(--space-2);">
        ${txModes
          .map((m: any) => {
            const active = m.mode === panel.state.selectedMode;
            return `
              <button
                type="button"
                class="btn btn-sm ${active ? 'btn-primary active' : 'btn-secondary'} hw-send-chip"
                data-mode="${m.mode}"
                style="display:flex; flex-direction:column; align-items:center; padding:6px 8px; gap:2px;"
              >
                <span style="font-weight:700;">${m.label}</span>
                <span style="font-size:10px; opacity:0.75;">~${m.estimatedBytes ?? 1066} B</span>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;

  panel.sendPanel.querySelectorAll('.hw-send-chip').forEach((btn: any) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-mode');
      panel.state.selectedMode = mode;
      const dump = panel.buildLiveDump(mode);
      panel.state.pendingSend = dump;
      if (panel.liveInspector) {
        panel.liveInspector.updateBuffer(dump.data);
      }
      panel.render();
    });
  });

  panel.sendPanel.querySelector('#btn-hw-prepare-tx')?.addEventListener('click', () => {
    const dump = panel.buildLiveDump(panel.state.selectedMode);
    panel.state.pendingSend = dump;
    if (panel.liveInspector) {
      panel.liveInspector.updateBuffer(dump.data);
    }
    panel.renderSend();
  });

  panel.sendPanel.querySelector('#btn-hw-request-rx')?.addEventListener('click', () => {
    const dump = panel.buildLiveDump(panel.state.selectedMode);
    panel.addActivity(t.requestRxActivity(panel.state.selectedMode));
    panel.send({
      type: 'HARDWARE_TX_DUMP_REQUEST',
      dump,
      deviceId: panel.state.portStatus.deviceId,
    });
  });

  panel.sendPanel.querySelector('#btn-hw-import-syx')?.addEventListener('click', () => {
    panel.fileInputEl?.click();
  });
}
