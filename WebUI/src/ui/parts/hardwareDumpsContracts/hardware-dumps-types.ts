// ABDAxionikVS — src/ui/parts/hardwareDumpsContracts/hardware-dumps-types.ts
// Tipos e interfaces del puente SysEx de Hartmann Neuron.

export type HardwareDumpMode =
  | 'current'
  | 'allSounds'
  | 'allSetUps'
  | 'allModels';

export type HardwareXferDirection = 'tx' | 'rx';

export interface HardwareDumpMeta {
  mode: HardwareDumpMode;
  label: string;
  direction: HardwareXferDirection;
  estimatedBytes: number | null;
}

export interface HardwareDumpPayload {
  id: string;
  mode: HardwareDumpMode;
  data: Uint8Array;
  summary: string | null;
}

export interface HardwareXferState {
  active: boolean;
  direction: HardwareXferDirection | null;
  mode: HardwareDumpMode | null;
  transferred: number;
  total: number | null;
  percent: number;
}

export interface HardwarePortStatus {
  connected: boolean;
  name: string | null;
  deviceId: number;
}

export type HardwareHostRequest =
  | {
      type: 'HARDWARE_TX_DUMP_REQUEST';
      dump: HardwareDumpPayload;
      deviceId?: number;
    }
  | {
      type: 'HARDWARE_RX_DUMP_SEND_REQUEST';
      dump: HardwareDumpPayload;
      deviceId?: number;
    }
  | { type: 'HARDWARE_DUMP_DISCARD'; dumpId: string }
  | { type: 'HARDWARE_FLUSH_ACTIVE_XFERS' }
  | { type: 'HARDWARE_SET_DEVICE_ID'; deviceId: number }
  | { type: 'HARDWARE_GET_PORT_STATUS' };

export type HardwareHostEvent =
  | { type: 'HARDWARE_PORT_STATUS'; status: HardwarePortStatus }
  | { type: 'HARDWARE_SYSEX_TX'; dumpId: string; data: Uint8Array }
  | { type: 'HARDWARE_SYSEX_RX'; data: Uint8Array }
  | {
      type: 'HARDWARE_SYSEX_TX_START';
      dumpId: string;
      mode: HardwareDumpMode;
      totalBytes: number;
    }
  | {
      type: 'HARDWARE_SYSEX_TX_PROGRESS';
      dumpId: string;
      mode: HardwareDumpMode;
      transferred: number;
      total: number;
    }
  | {
      type: 'HARDWARE_SYSEX_RX_START';
      mode: HardwareDumpMode;
      totalBytes: number;
    }
  | {
      type: 'HARDWARE_SYSEX_RX_PROGRESS';
      dumpId: string;
      mode: HardwareDumpMode;
      transferred: number;
      total: number;
    }
  | {
      type: 'HARDWARE_SYSEX_RX_COMPLETE';
      mode: HardwareDumpMode;
      totalBytes: number;
      payload: HardwareDumpPayload;
    };

export interface HardwareDumpsContracts {
  onMessage(event: HardwareHostEvent): void;
  send(request: HardwareHostRequest): void;
}

export interface DecodedHartmannSysExDump {
  valid: boolean;
  mode: HardwareDumpMode | null;
  deviceId: number;
  presetName: string;
  params: number[] | null;
  checksumValid: boolean;
  summary: string;
}
