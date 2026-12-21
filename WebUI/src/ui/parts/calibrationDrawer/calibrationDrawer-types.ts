// ABDAxionikVS — src/ui/parts/calibrationDrawer/calibrationDrawer-types.ts
// Tipos e interfaz de opciones del CalibrationDrawer.

import type { CalibrationParamDescriptor, CalibrationCategory, CalibrationLocale } from '../calibrationContracts/calibrationContracts-types.js';

export type CalibrationDrawerTab = 'list' | 'category';

export interface CalibrationDrawerOptions {
  onClose: () => void;
  initialCategory?: CalibrationCategory | 'ALL';
  initialLocale?: CalibrationLocale;
}
