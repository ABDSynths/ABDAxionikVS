// ABDAxionikVS — src/ui/parts/hardwareDumpsDrawer/hardwareDumpsDrawer-types.ts
// Tipos, interfaz de callbacks y estado del HardwareDumpsDrawer.

import type { HardwareDumpMode, HardwareDumpPayload, HardwarePortStatus, HardwareHostEvent, HardwareHostRequest } from '../../ui/hardwareDumpsContracts.js';

export interface HardwareDumpsDrawerCallbacks {
  onClose?: () => void;
  onApplyDecodedParams?: (params: number[], presetName: string) => void;
  getPresetName?: () => string;
}

export interface HardwareDumpsDrawerState {
  portStatus: HardwarePortStatus;
  selectedMode: HardwareDumpMode;
  activeXfer: HardwareXferState | null;
  lastReceived: HardwareDumpPayload | null;
  pendingSend: HardwareDumpPayload | null;
  activity: string[];
}

export interface HardwareDumpsI18nStrings {
  initActivity: string;
  scanPortActivity: string;
  statusLabel: string;
  statusIdle: string;
  activeModeLabel: string;
  bytesEstSuffix: string;
  encodingLabel: string;
  directionLabel: string;
  modeLabel: string;
  abortBtn: string;
  xferAbortedActivity: string;
  confirmTxTitle: string;
  preparedLabel: string;
  transmitTxBtn: string;
  applyLocalRxBtn: string;
  cancelBtn: string;
  importSyxTitle: string;
  requestRxTitle: string;
  prepareTxTitle: string;
  requestRxActivity: (mode: string) => string;
  applyToSynthBtn: string;
  resendTxBtn: string;
  discardBtn: string;
  importedActivity: (label: string, summary: string) => string;
  invalidDumpActivity: (len: number) => string;
  appliedParamsActivity: (count: number, name: string, checksumOk: boolean) => string;
  transmittingActivity: (mode: string, len: number) => string;
  confirmedTxActivity: (mode: string, len: number) => string;
  rxCompleteActivity: (mode: string, len: number) => string;
  txBlockActivity: (len: number, id: string) => string;
  rxBlockActivity: (len: number) => string;
}

export interface HardwareXferState {
  active: boolean;
  direction: 'tx' | 'rx';
  mode: string;
  transferred: number;
  total: number | null;
  percent: number;
}
