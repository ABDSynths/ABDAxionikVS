// ABDAxionikVS — src/ui/parts/silverPanel/silverPanel-init.ts
// Inicialización del TrajectoryStick2D para SilverPanel.

import { TrajectoryStick2D } from '../../../ui/TrajectoryStick2D.js';
import { WebBridge } from '../../../bridge/WebBridge.js';
import { ParamIdx } from '../../../constants/paramIndices.js';
import { gestureForGroup } from '../../../ui/paramGesture.js';
import { getFreqStickLabels, getTimeStickLabels } from './silverPanel-stick.js';
import { dispatchSilverStick, resolveSilverStickParams } from './silverPanel-stick.js';

export function initSilverStick(panel: {
  rootEl: HTMLElement | null;
  silverStick: TrajectoryStick2D | null;
  set silverStick(v: TrajectoryStick2D | null);
  currentSilverLevel: number;
  engineMode: 'classic' | 'plus' | 'expanded';
  setSilverLevel(level: number): void;
  updateSilver(): void;
}): void {
  const mount = panel.rootEl?.querySelector('#silver-stick-mount');
  if (!mount) return;
  panel.silverStick = new TrajectoryStick2D(mount as HTMLElement, {
    label: 'VECTOR 2D',
    numLayers: 3,
    layerNames: ['FILT', 'FREQ', 'TIME'],
    initialLayer: panel.currentSilverLevel as 0 | 1 | 2,
    showHeader: true,
    showLayers: true,
    readout: true,
    hasRecorder: true,
    springReturn: false,
    labelsPerLayer: [
      { north: '▲ RESO +', south: '▼ RESO -', west: '◀ CUT -', east: 'CUT + ▶' },
      getFreqStickLabels(panel.engineMode),
      getTimeStickLabels(panel.engineMode),
    ],
    onLayerChange: (layerIdx) => {
      panel.setSilverLevel(layerIdx);
    },
    onPositionChange: (layerIdx, coord) => {
      dispatchSilverStick(coord, layerIdx, panel.engineMode, panel.silverStick);
    },
    onDragStart: () => {
      const layer = panel.silverStick?.activeLayer ?? panel.currentSilverLevel;
      const params = resolveSilverStickParams(layer, panel.engineMode);
      if (!params) return;
      panel.silverStickGesture = {
        onDragStart: () => WebBridge.beginGesture(params[0]),
        onDragEnd: () => WebBridge.endGesture(params[0]),
      };
      panel.silverStickGesture.onDragStart();
    },
    onDragEnd: () => {
      panel.silverStickGesture?.onDragEnd();
      panel.silverStickGesture = null;
    },
  });
  panel.updateSilver();
}
