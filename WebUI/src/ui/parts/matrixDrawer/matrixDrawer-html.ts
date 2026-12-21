// ABDAxionikVS — src/ui/parts/matrixDrawer/matrixDrawer-html.ts
// Generación de HTML y helpers de formato para MatrixDrawer.

import { ALL_63_MOD_DESTINATIONS, ALL_131_FREE_DESTINATIONS } from './matrixDrawer-constants.js';

export function formatSignedDepth(val: number): string {
  const rounded = Math.round(val);
  const absStr = String(Math.abs(rounded)).padStart(2, '0');
  return rounded >= 0 ? `+${absStr}` : `-${absStr}`;
}

export function buildCleanDestOptions(selectedId: number): string {
  return ALL_63_MOD_DESTINATIONS.map((d) => {
    const cleanLabel = d.label.replace(/^\d+:\s*/, '').replace(/\s*\[\d+\]$/, '');
    return `<option value="${d.id}" title="${d.label}" ${d.id === selectedId ? 'selected' : ''}>${cleanLabel}</option>`;
  }).join('');
}

export function buildFreeDestOptions(selectedVal: number): string {
  const isOff = selectedVal === 3000 || selectedVal === 0 || selectedVal === undefined || selectedVal === null;
  let opts = `<option value="3000" ${isOff ? 'selected' : ''}>00: -- Off / None --</option>`;
  ALL_131_FREE_DESTINATIONS.forEach((d) => {
    if (d.id === 3000) return;
    const isSelected = selectedVal === d.id;
    opts += `<option value="${d.id}" title="${d.label}" ${isSelected ? 'selected' : ''}>${d.label}</option>`;
  });
  return opts;
}
