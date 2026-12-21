// ─────────────────────────────────────────────────────────
// ABDAxionikVS — ResynatorDrawer.ts (fachada)
// Panel lateral deslizante (50vw) para controles ampliados de Resonador (R1 / R2).
// Coordina los submódulos de src/ui/parts/resynatorDrawer/*.
// ─────────────────────────────────────────────────────────

export type { ResynatorDrawerProps } from './parts/resynatorDrawer/resynator-drawer-state.js';
export {
  resynatorShapersPanels,
  activeResynatorDrawers,
  LFO_WAVEFORM_ITEMS,
} from './parts/resynatorDrawer/resynator-drawer-state.js';
export { buildResynatorDrawerHtml } from './parts/resynatorDrawer/resynator-drawer-html.js';
export { wireResynatorDrawer } from './parts/resynatorDrawer/resynator-drawer-wiring.js';

import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { buildResynatorDrawerHtml } from './parts/resynatorDrawer/resynator-drawer-html.js';
import { wireResynatorDrawer } from './parts/resynatorDrawer/resynator-drawer-wiring.js';
import { gatherResynatorParams, parameterSetCaption, resynatorShapersPanels, activeResynatorDrawers } from './parts/resynatorDrawer/resynator-drawer-state.js';

export class ResynatorDrawer {
  public static destroyContent(content: HTMLElement): void {
    resynatorShapersPanels.get(content)?.destroy();
    resynatorShapersPanels.delete(content);
    for (const [resynator, active] of activeResynatorDrawers) {
      if (active === content) activeResynatorDrawers.delete(resynator);
    }
  }

  public static syncModelInfo(
    resynator: 1 | 2,
    modelName: string,
    parameterSet: number,
  ): void {
    const content = activeResynatorDrawers.get(resynator);
    if (!content) return;

    const rPrefix = resynator === 1 ? 'R1' : 'R2';
    const nameEl = content.querySelector(
      `#${rPrefix}-resy-model-name`,
    ) as HTMLElement | null;
    if (nameEl) nameEl.textContent = modelName;

    const selectBtn = content.querySelector('#btn-drawer-select-model') as HTMLButtonElement | null;
    if (selectBtn) selectBtn.title = `Select / Change Model for ${rPrefix}: ${modelName}`;

    const normalizedParSet =
      Number.isInteger(parameterSet) && parameterSet >= 0 && parameterSet <= 9
        ? parameterSet
        : -1;

    const caption = content.querySelector(
      `#${rPrefix}-parset-caption`,
    ) as HTMLElement | null;
    if (caption) caption.textContent = parameterSetCaption(normalizedParSet);

    const pills = content.querySelector(`#${rPrefix}-parset-pills`) as HTMLElement | null;
    if (pills) {
      pills.setAttribute(
        'aria-label',
        `${rPrefix} Parameter Set ${normalizedParSet >= 0 ? normalizedParSet : 'desconocido'}`,
      );
      pills.querySelectorAll<HTMLElement>('.abd-pill').forEach((pill, idx) => {
        pill.classList.toggle('active', idx === normalizedParSet);
      });
    }
  }

  public static createContent(props: ResynatorDrawerProps): HTMLElement {
    const p = gatherResynatorParams(props.resynator, props);
    const el = document.createElement('div');
    el.className = 'resynator-drawer-view';
    el.style.cssText = 'display: flex; flex-direction: column; height: 100%; box-sizing: border-box;';

    el.innerHTML = buildResynatorDrawerHtml(
      props,
      p.curSw,
      p.curVol,
      p.curAmpLfo,
      p.curSizeKt,
      p.curSizeOff,
      p.curOct,
      p.curSemi,
      p.curCents,
      p.curPitchLfo,
      p.curPitchKt,
      p.curVelSw,
      p.curAdsrA,
      p.curAdsrD,
      p.curAdsrS,
      p.curAdsrR,
      p.curResA,
      p.curResD,
      p.curResS,
      p.curResR,
      p.lfoOn,
      p.lfoDepth,
      p.lfoRate,
      p.lfoDelay,
      p.lfoWave,
      p.curShaperTimes,
      p.curShaperLevels,
      p.curShaperMode,
      p.parSet,
    );

    wireResynatorDrawer(
      el,
      props,
      p.curSw,
      p.curVol,
      p.curAmpLfo,
      p.curSizeKt,
      p.curSizeOff,
      p.curOct,
      p.curSemi,
      p.curCents,
      p.curPitchLfo,
      p.curPitchKt,
      p.curVelSw,
      p.curAdsrA,
      p.curAdsrD,
      p.curAdsrS,
      p.curAdsrR,
      p.curResA,
      p.curResD,
      p.curResS,
      p.curResR,
      p.lfoOn,
      p.lfoDepth,
      p.lfoRate,
      p.lfoDelay,
      p.lfoWave,
      p.curShaperTimes,
      p.curShaperLevels,
      p.curShaperMode,
      p.parSet,
    );

    return el;
  }
}
