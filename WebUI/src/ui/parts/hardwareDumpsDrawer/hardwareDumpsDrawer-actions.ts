// ABDAxionikVS — src/ui/parts/hardwareDumpsDrawer/hardwareDumpsDrawer-actions.ts
// Acciones de importación, aplicación y transferencia para HardwareDumpsDrawer.

import { WebBridge } from '../../../bridge/WebBridge.js';
import { decodeHartmannSysExDump } from '../../../ui/hardwareDumpsContracts.js';

export function handleImportedSyxBytes(
  panel: any,
  bytes: Uint8Array,
  sourceLabel: string = 'syx'
): void {
  const decoded = decodeHartmannSysExDump(bytes);
  const payload: any = {
    id: `import-${Date.now()}`,
    mode: decoded.mode ?? 'current',
    data: bytes,
    summary: decoded.valid
      ? decoded.summary
      : `Raw SysEx (${sourceLabel}) — ${bytes.length} B`,
  };
  panel.state.lastReceived = payload;
  if (panel.liveInspector) {
    panel.liveInspector.updateBuffer(bytes);
  }
  panel.renderReceived();
  panel.addActivity(panel.t.importedActivity(sourceLabel, payload.summary ?? payload.mode));
  if (decoded.valid && decoded.params) {
    panel.applyDumpToLocalSynth(payload);
  }
}

export function applyDumpToLocalSynth(panel: any, dump: any): void {
  const decoded = decodeHartmannSysExDump(dump.data);
  if (!decoded.valid || !decoded.params) {
    panel.addActivity(panel.t.invalidDumpActivity(dump.data.length));
    return;
  }

  for (let i = 0; i < decoded.params.length; ++i) {
    WebBridge.setParam(i, decoded.params[i]);
  }
  panel.callbacks.onApplyDecodedParams?.(decoded.params, decoded.presetName);
  panel.addActivity(
    panel.t.appliedParamsActivity(decoded.params.length, decoded.presetName, decoded.checksumValid),
  );
}

export function requestSend(panel: any, dump: any): void {
  panel.addActivity(panel.t.transmittingActivity(dump.mode, dump.data.length));
  panel.send({
    type: 'HARDWARE_RX_DUMP_SEND_REQUEST',
    dump,
    deviceId: panel.state.portStatus.deviceId,
  });
}

export function confirmSend(panel: any, dump: any): void {
  panel.addActivity(panel.t.confirmedTxActivity(dump.mode, dump.data.length));
  panel.state.pendingSend = null;
  if (panel.liveInspector) {
    panel.liveInspector.updateBuffer(dump.data);
  }
  panel.renderSend();
  panel.send({
    type: 'HARDWARE_RX_DUMP_SEND_REQUEST',
    dump,
    deviceId: panel.state.portStatus.deviceId,
  });
}

export function setPortStatus(panel: any, status: any): void {
  panel.state.portStatus = status;
  panel.renderPort();
}

export function updateXfer(panel: any, event: any): void {
  const isTx = event.type.includes('TX');
  const mode = (event as any).mode;
  if (!mode) return;

  const existing = panel.state.activeXfer;
  if (!existing || existing.mode !== mode || existing.direction !== (isTx ? 'tx' : 'rx')) {
    panel.state.activeXfer = {
      active: true,
      direction: isTx ? 'tx' : 'rx',
      mode,
      transferred: 0,
      total: (event as any).totalBytes ?? null,
      percent: 0,
    };
  } else {
    const transferred =
      typeof (event as any).transferred === 'number' ? (event as any).transferred : existing.transferred;
    const total =
      typeof (event as any).total === 'number'
        ? (event as any).total
        : existing.total ??
          (typeof (event as any).totalBytes === 'number' ? (event as any).totalBytes : existing.total);
    const percent = total ? Math.round((transferred / total) * 100) : 0;
    panel.state.activeXfer = {
      ...existing,
      transferred,
      total,
      percent,
    };
  }

  panel.renderXfer();
}

export function finishReceive(
  panel: any,
  event: any
): void {
  panel.state.activeXfer = null;
  panel.state.lastReceived = event.payload;
  if (panel.liveInspector && event.payload?.data) {
    panel.liveInspector.updateBuffer(event.payload.data);
  }
  panel.renderXfer();
  panel.renderReceived();
  panel.addActivity(panel.t.rxCompleteActivity(event.payload.mode, event.payload.data.length));
}
