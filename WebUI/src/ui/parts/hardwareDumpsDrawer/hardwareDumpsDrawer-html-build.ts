// ABDAxionikVS — src/ui/parts/hardwareDumpsDrawer/hardwareDumpsDrawer-html-build.ts
// HTML base del HardwareDumpsDrawer.

import { ICONS } from '../../../ui/icons.js';

export function buildHardwareDumpsHtml(): string {
  return `
    <div class="drawer-header">
      <div class="panel-caption" style="display:flex; align-items:center; gap:var(--space-2);">
        <span class="panel-badge">SYSEX</span>
        <span class="panel-title">HARDWARE SYSEX DUMPS &amp; LIVE INSPECTOR</span>
        <span class="panel-badge" style="opacity:0.75;">MMA 00 20 50 01</span>
      </div>
      <button type="button" class="btn btn-close-drawer ndb-close-btn" id="btn-hw-dumps-close" title="Close (Esc)">${ICONS.close}</button>
    </div>

    <div class="drawer-body" style="flex:1 1 0%; min-height:0; overflow-y:auto; display:flex; flex-direction:column; gap:var(--space-3); padding:var(--space-3);">
      <div style="display:grid; grid-template-columns: 1fr 1fr; gap:var(--space-3); flex-shrink:0;">
        <section class="hw-dump-section" id="hw-port-section" style="flex-shrink:0;"></section>
        <section class="hw-dump-section" id="hw-xfer-section" style="flex-shrink:0;"></section>
      </div>
      <section class="hw-dump-section" id="hw-send-section" style="flex-shrink:0;"></section>
      <section class="hw-dump-section" id="hw-received-section" style="flex-shrink:0;"></section>
      <section class="hw-dump-section" id="hw-inspector-section" style="min-height:280px; flex-shrink:0;"></section>
      <section class="hw-dump-section" id="hw-activity-section" style="flex-shrink:0;"></section>
      <input type="file" id="hw-syx-file-input" accept=".syx,.mid,.bin" style="display:none;" />
    </div>
  `;
}
