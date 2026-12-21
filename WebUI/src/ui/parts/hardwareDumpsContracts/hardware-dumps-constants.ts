// ABDAxionikVS — src/ui/parts/hardwareDumpsContracts/hardware-dumps-constants.ts
// Constantes canónicas MMA / Hartmann GmbH del SysEx Codec.

export const HARTMANN_MANUFACTURER_ID = [0x00, 0x20, 0x50] as const;
export const HARTMANN_MODEL_NEURON = 0x01;
export const HARTMANN_PARAM_COUNT = 445;

export const HARTMANN_DUMP_OPCODES: Record<'current' | 'allSounds' | 'allSetUps' | 'allModels', number> = {
  current: 0x10,
  allSounds: 0x20,
  allSetUps: 0x30,
  allModels: 0x40,
};

export const HARDWARE_DUMP_META = [
  { mode: 'current', label: 'Current Sound', direction: 'rx' as const, estimatedBytes: 1066 },
  { mode: 'current', label: 'Current Sound', direction: 'tx' as const, estimatedBytes: 1066 },
  { mode: 'allSounds', label: 'All Sounds', direction: 'rx' as const, estimatedBytes: 213200 },
  { mode: 'allSounds', label: 'All Sounds', direction: 'tx' as const, estimatedBytes: 213200 },
  { mode: 'allSetUps', label: 'All SetUps', direction: 'rx' as const, estimatedBytes: 16384 },
  { mode: 'allSetUps', label: 'All SetUps', direction: 'tx' as const, estimatedBytes: 16384 },
  { mode: 'allModels', label: 'All Models', direction: 'rx' as const, estimatedBytes: 32768 },
  { mode: 'allModels', label: 'All Models', direction: 'tx' as const, estimatedBytes: 32768 },
];

export function hardwareDumpMetaForModeAndDir(
  mode: 'current' | 'allSounds' | 'allSetUps' | 'allModels',
  direction: 'tx' | 'rx',
) {
  return HARDWARE_DUMP_META.find(
    (m) => m.mode === mode && m.direction === direction,
  )!;
}
