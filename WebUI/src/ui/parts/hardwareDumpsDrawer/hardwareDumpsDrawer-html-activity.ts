// ABDAxionikVS — src/ui/parts/hardwareDumpsDrawer/hardwareDumpsDrawer-html-activity.ts
// Renderizado del log de actividad para HardwareDumpsDrawer.

import { ICONS } from '../../../ui/icons.js';
import { escapeHtml } from './hardwareDumpsDrawer-utils.js';

export function renderActivity(panel: any, ICONS: any, t: any): void {
  if (!panel.activityPanel) return;
  panel.activityPanel.innerHTML = `
    <div class="drawer-section" style="display:flex; flex-direction:column; gap:var(--space-2);">
      <div class="drawer-section-title" style="margin:0;">${ICONS.terminal} SYSEX ACTIVITY LOG</div>
      <div class="hw-dump-activity" id="hw-activity-list" style="font-family:var(--font-mono, monospace); font-size:11px; max-height:110px; overflow-y:auto; display:flex; flex-direction:column; gap:2px; color:var(--color-text-secondary);">
        ${panel.state.activity
          .slice(-12)
          .map((line: string) => `<div class="hw-dump-activity-line">${escapeHtml(line)}</div>`)
          .join('')}
      </div>
    </div>
  `;
}
