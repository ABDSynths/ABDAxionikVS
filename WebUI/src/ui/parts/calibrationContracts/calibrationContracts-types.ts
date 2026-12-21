// ABDAxionikVS — src/ui/parts/calibrationContracts/calibrationContracts-types.ts
// Tipos, interfaces y constantes de categoría del sistema de calibración DSP.

export type CalibrationLocale = 'en' | 'es';

export type CalibrationCategory =
  | 'GENERAL & ENGINE'
  | 'RESYNATOR (SCAPE & SPHERE)'
  | 'BLENDER & SLICER'
  | 'SHAPERS & ENVELOPES'
  | 'SILVER FILTER'
  | 'SILVER & MASTER FX';

export const CALIBRATION_CATEGORIES: readonly CalibrationCategory[] = [
  'GENERAL & ENGINE',
  'RESYNATOR (SCAPE & SPHERE)',
  'BLENDER & SLICER',
  'SHAPERS & ENVELOPES',
  'SILVER FILTER',
  'SILVER & MASTER FX',
] as const;

export interface CalibrationParamDescriptor {
  id: string;
  label: string;
  category: CalibrationCategory;
  unit: string;
  description: string;
  descriptionEs: string;
  sourceRef: string;
  defaultValue: number;
  minValue: number;
  maxValue: number;
  stepSize: number;
  isInteger?: boolean;
}

export type CalibrationChangeListener = (id: string, value: number) => void;

export interface CalibrationExportPayload {
  schema: 'abd.axionik.calibration.v1';
  synth: 'ABDAxionikVS';
  exportedAt: string;
  paramCount: number;
  values: Record<string, number>;
}
