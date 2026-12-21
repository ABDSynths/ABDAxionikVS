// ABDAxionikVS — src/ui/parts/topLcdBar/topLcdBar-adsr.ts
// Funciones de formateo y cómputo de mini-pantallas ADSR para TopLcdBar.

import { ParamIdx } from '../../../constants/paramIndices.js';

export function formatGraphEditorValue(val: number, min: number, max: number, choices?: string[]): string {
  const rounded = Math.round(val);
  if (choices && choices[rounded] !== undefined) {
    return `${String(rounded).padStart(2, '0')}:${choices[rounded]}`;
  }
  const isBipolar = min < 0 && max > 0;
  if (isBipolar) {
    const sign = rounded >= 0 ? '+' : '-';
    const absStr = String(Math.abs(rounded)).padStart(2, '0');
    return `${sign}${absStr}`;
  }
  return String(Math.max(0, rounded)).padStart(3, '0');
}

export function computeMiniAdsrPoints(
  aNorm: number,
  dNorm: number,
  sNorm: number,
  rNorm: number,
  isRepeat: boolean = false
): string {
  const clamp01 = (v: number) => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
  const A = Math.round(clamp01(aNorm) * 15);
  const D = Math.round(clamp01(dNorm) * 15);
  const S = Math.round(clamp01(sNorm) * 18);
  const R = Math.round(clamp01(rNorm) * 15);

  const p0x = 1;
  const p0y = 21;
  const p1x = 1 + A;
  const p1y = 1;
  const p2x = 2 + A + D;
  const p2y = 20 - S;
  const p3x = 13 + A + D;
  const p3y = 20 - S;
  const p4x = 14 + A + D + R;
  const p4y = 21;

  if (isRepeat) {
    const midPeakX = Math.round((p2x + p3x) * 0.5);
    return `${p0x},${p0y} ${p1x},${p1y} ${p2x},${p2y} ${midPeakX},${p1y} ${p3x},${p3y} ${p4x},${p4y}`;
  }

  return `${p0x},${p0y} ${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y} ${p4x},${p4y}`;
}

export function renderMiniAdsrCardHtml(
  idPrefix: string,
  label: string,
  title: string,
  defaultAdsr: [number, number, number, number]
): string {
  const [a, d, s, r] = defaultAdsr;
  const pts = computeMiniAdsrPoints(a / 127, d / 127, s / 127, r / 127);
  const valStr = `${formatGraphEditorValue(a, 0, 127)}·${formatGraphEditorValue(d, 0, 127)}·${formatGraphEditorValue(s, 0, 127)}·${formatGraphEditorValue(r, 0, 127)}`;
  return `
    <div class="top-lcd-adsr-box" id="${idPrefix}-box" title="${title}">
      <div class="top-lcd-adsr-box__meta">
        <span class="top-lcd-adsr-box__label">${label}</span>
        <span class="top-lcd-adsr-box__vals" id="${idPrefix}-vals">${valStr}</span>
      </div>
      <svg class="top-lcd-adsr-svg" viewBox="0 0 66 22" width="66" height="22" aria-hidden="true">
        <polyline class="top-lcd-adsr-halo" id="${idPrefix}-halo" points="${pts}" />
        <polyline class="top-lcd-adsr-core" id="${idPrefix}-core" points="${pts}" />
      </svg>
    </div>
  `;
}
