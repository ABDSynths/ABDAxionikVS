// ─────────────────────────────────────────────────────────
// ABDAxionikVS — BlenderDrawer.ts (fachada)
// Dedicated slide-out drawer (50vw) for Blender fusion algorithms & Slicer modulation.
// Coordina los submódulos de src/ui/parts/blender-drawer-*.
// ─────────────────────────────────────────────────────────

import { WebBridge } from '../bridge/WebBridge.js';
import { ParamIdx } from '../constants/paramIndices.js';
import { pillSelectorHtml } from '@abdsynths/shared/components/pillSelector.js';
import {
  BLENDER_ALGORITHMS,
  SLICER_WAVEFORMS,
} from './parts/blender-drawer-data.js';
import { buildDrawerStructure } from './parts/blender-drawer-structure.js';
import { wireDrawer } from './parts/blender-drawer-wiring.js';

export {
  BLENDER_ALGORITHMS,
  SLICER_WAVEFORMS,
} from './parts/blender-drawer-data.js';

export type { BlenderDrawerOptions } from './parts/blender-drawer-data.js';

export class BlenderDrawer {
  static createContent(options: BlenderDrawerOptions): HTMLElement {
    const root = document.createElement('div');
    root.className = 'drawer-view-content';
    root.style.cssText = 'display: flex; flex-direction: column; gap: var(--space-4); height: 100%;';

    // 1. Rehidratar estado real de los parámetros
    const curBlenderType = Math.round(WebBridge.getParam(ParamIdx.BlenderType, 0));
    const curAmount = Math.round(WebBridge.getParam(ParamIdx.BlenderAmount, 0));
    const curLfoDepth = Math.round(WebBridge.getParam(ParamIdx.BlenderLfoDepth, 0));
    const curAdsr1 = Math.round(WebBridge.getParam(ParamIdx.BlenderFreeADSR1Depth, 0));
    const curAdsr2 = Math.round(WebBridge.getParam(ParamIdx.BlenderFreeADSR2Depth, 0));
    const cur4l4t = Math.round(WebBridge.getParam(ParamIdx.BlenderFree4L4TDepth, 0));

    const curSlicerType = Math.round(WebBridge.getParam(ParamIdx.SlicerSwitchType, 0));
    const curSlicerDepth = Math.round(WebBridge.getParam(ParamIdx.SlicerDepth, 64));
    const curSlicerRate = Math.round(WebBridge.getParam(ParamIdx.SlicerRate, 66));
    const curSlicerWave = Math.round(WebBridge.getParam(ParamIdx.SlicerWaveForm, 0));

    const algoItems = BLENDER_ALGORITHMS.map((a) => ({
      id: String(a.id),
      label: `${a.id}: ${a.name}`,
      title: a.desc,
    }));

    const slicerTypeItems = [
      { id: '0', label: '0: Off' },
      { id: '1', label: '1: 2D Vertical' },
      { id: '2', label: '2: 3D Spatial' },
    ];

    const waveItems = SLICER_WAVEFORMS.map((w, idx) => ({
      id: String(idx),
      label: w,
    }));

    const algoPillsHtml = pillSelectorHtml(algoItems, String(curBlenderType), {
      id: 'blender-algo-group',
      size: 'xs',
      attrName: 'data-algo',
    });
    const slicerTypeHtml = pillSelectorHtml(slicerTypeItems, String(curSlicerType), {
      id: 'slicer-type-group',
      size: 'xs',
      attrName: 'data-type',
    });
    const wavePillsHtml = pillSelectorHtml(waveItems, String(curSlicerWave), {
      id: 'slicer-wave-group',
      size: 'xs',
      attrName: 'data-wave',
    });

    root.innerHTML = buildDrawerStructure(
      curBlenderType, curAmount, curLfoDepth, curAdsr1, curAdsr2, cur4l4t,
      curSlicerType, curSlicerDepth, curSlicerRate, curSlicerWave,
      algoPillsHtml, slicerTypeHtml, wavePillsHtml,
    );

    wireDrawer(
      root, options,
      curBlenderType, curAmount, curLfoDepth, curAdsr1, curAdsr2, cur4l4t,
      curSlicerType, curSlicerDepth, curSlicerRate, curSlicerWave,
    );

    return root;
  }
}
