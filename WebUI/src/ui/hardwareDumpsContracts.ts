// ─────────────────────────────────────────────────────────
// ABDAxionikVS — hardwareDumpsContracts.ts (fachada)
// Interfaz JS del puente y codificador/decodificador 7-bit para los dumps documentados
// del hardware Hartmann Neuron.
// Coordina los submódulos de src/ui/parts/hardwareDumpsContracts/*.
// ─────────────────────────────────────────────────────────

export type {
  HardwareDumpMode,
  HardwareXferDirection,
  HardwareDumpMeta,
  HardwareDumpPayload,
  HardwareXferState,
  HardwarePortStatus,
  HardwareHostRequest,
  HardwareHostEvent,
  HardwareDumpsContracts,
  DecodedHartmannSysExDump,
} from './parts/hardwareDumpsContracts/hardware-dumps-types.js';

export {
  HARTMANN_MANUFACTURER_ID,
  HARTMANN_MODEL_NEURON,
  HARTMANN_PARAM_COUNT,
  HARTMANN_DUMP_OPCODES,
  HARDWARE_DUMP_META,
  hardwareDumpMetaForModeAndDir,
} from './parts/hardwareDumpsContracts/hardware-dumps-constants.js';

export {
  pack8to7,
  unpack7to8,
  computeHartmannChecksum,
  encodeHartmannSysExDump,
  decodeHartmannSysExDump,
  makeStubDump,
} from './parts/hardwareDumpsContracts/hardware-dumps-codec.js';
