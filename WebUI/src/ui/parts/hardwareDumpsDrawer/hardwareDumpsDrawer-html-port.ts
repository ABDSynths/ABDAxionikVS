// ABDAxionikVS — src/ui/parts/hardwareDumpsDrawer/hardwareDumpsDrawer-html-port.ts
// Renderizado del panel de puerto MIDI para HardwareDumpsDrawer.

import { ICONS } from '../../../ui/icons.js';
import { Knob } from '@abdsynths/shared/components';
import { escapeHtml } from './hardwareDumpsDrawer-utils.js';
import { HARDWARE_DUMP_META } from '../../../ui/hardwareDumpsContracts.js';

export function renderPort(
  panel: any,
  ICONS: any,
  t: any
): void {
  if (!panel.portPanel) return;
  const status = panel.state.portStatus;
  const connected = status?.connected ?? false;
  const name = status?.name ?? 'Local Edit Buffer / USB MIDI Standby';
  const deviceId = status?.deviceId ?? 0;

  panel.portPanel.innerHTML = `
    <div class="drawer-section" style="height:100%; display:flex; flex-direction:column; justify-content:space-between; gap:var(--space-2);">
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <div class="drawer-section-title" style="margin:0;">${ICONS.midi} MIDI PORT &amp; DEVICE ID</div>
        <span class="panel-badge" style="color:${connected ? 'var(--color-accent-primary)' : 'var(--color-text-muted)'};">
          ${connected ? 'ONLINE' : 'LOCAL / STUB'}
        </span>
      </div>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:var(--space-3);">
        <div style="display:flex; flex-direction:column; gap:4px; font-size:11px;">
          <div><span style="color:var(--color-text-muted);">Port:</span> <strong>${escapeHtml(name)}</strong></div>
          <div><span style="color:var(--color-text-muted);">SysEx Header:</span> <code>F0 00 20 50 01 ${deviceId.toString(16).toUpperCase().padStart(2, '0')}</code></div>
          <div style="margin-top:4px;">
            <button type="button" class="btn btn-sm btn-secondary" id="btn-hw-refresh-port">${ICONS.refresh} Scan MIDI Port</button>
          </div>
        </div>
        <div id="hw-device-id-knob-host" style="display:flex; align-items:center; justify-content:center;"></div>
      </div>
    </div>
  `;

  panel.portPanel.querySelector('#btn-hw-refresh-port')?.addEventListener('click', () => {
    panel.addActivity(t.scanPortActivity);
    panel.send({ type: 'HARDWARE_GET_PORT_STATUS' });
  });

  const knobHost = panel.portPanel.querySelector('#hw-device-id-knob-host') as HTMLElement | null;
  if (knobHost) {
    new Knob(knobHost, {
      label: 'DEV ID',
      size: 38,
      value: deviceId / 127.0,
      format: (v: number) => `0x${Math.round(v * 127.0).toString(16).toUpperCase().padStart(2, '0')}`,
      onChange: (normVal: number) => {
        const nextId = Math.max(0, Math.min(127, Math.round(normVal * 127.0)));
        panel.state.portStatus = { ...panel.state.portStatus, deviceId: nextId };
        panel.send({ type: 'HARDWARE_SET_DEVICE_ID', deviceId: nextId });
        panel.refreshLiveInspector();
      },
    });
  }
}
