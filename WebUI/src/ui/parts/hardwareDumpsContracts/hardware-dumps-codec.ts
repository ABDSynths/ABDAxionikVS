// ABDAxionikVS — src/ui/parts/hardwareDumpsContracts/hardware-dumps-codec.ts
// Codificador/decodificador 7-bit para SysEx de Hartmann Neuron.

import { HARTMANN_MANUFACTURER_ID, HARTMANN_MODEL_NEURON, HARTMANN_PARAM_COUNT, HARTMANN_DUMP_OPCODES, hardwareDumpMetaForModeAndDir } from './hardware-dumps-constants.js';
import { HardwareDumpPayload, DecodedHartmannSysExDump, HardwareDumpMode } from './hardware-dumps-types.js';

export function pack8to7(raw: Uint8Array): Uint8Array {
  const len = raw.length;
  const numGroups = Math.floor((len + 6) / 7);
  const out = new Uint8Array(len + numGroups);
  let outIdx = 0;

  for (let i = 0; i < len; i += 7) {
    let msbs = 0;
    const chunk = Math.min(7, len - i);
    for (let j = 0; j < chunk; ++j) {
      if ((raw[i + j] & 0x80) !== 0) {
        msbs |= 1 << j;
      }
    }
    out[outIdx++] = msbs & 0x7f;
    for (let j = 0; j < chunk; ++j) {
      out[outIdx++] = raw[i + j] & 0x7f;
    }
  }
  return out;
}

export function unpack7to8(packed: Uint8Array): Uint8Array {
  const len = packed.length;
  const temp: number[] = [];

  for (let i = 0; i < len; i += 8) {
    const msbs = packed[i] & 0x7f;
    const chunk = Math.min(7, len - i - 1);
    for (let j = 0; j < chunk; ++j) {
      const b = (packed[i + 1 + j] & 0x7f) | (((msbs >> j) & 1) ? 0x80 : 0);
      temp.push(b);
    }
  }
  return new Uint8Array(temp);
}

export function computeHartmannChecksum(payload7Bit: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < payload7Bit.length; ++i) {
    sum = (sum + (payload7Bit[i] & 0x7f)) & 0x7f;
  }
  return (128 - sum) & 0x7f;
}

export function encodeHartmannSysExDump(
  mode: HardwareDumpMode,
  params?: number[],
  deviceId: number = 0x00,
  presetName: string = '000 InitSound',
): HardwareDumpPayload {
  const safeDeviceId = Math.max(0, Math.min(127, Math.round(deviceId))) & 0x7f;
  const opcode = HARTMANN_DUMP_OPCODES[mode] ?? 0x10;
  const subId = 0x00;

  const rawLen = 32 + HARTMANN_PARAM_COUNT * 2;
  const raw = new Uint8Array(rawLen);

  const cleanName = (presetName || '000 InitSound').slice(0, 31);
  for (let i = 0; i < cleanName.length; ++i) {
    raw[i] = cleanName.charCodeAt(i) & 0x7f;
  }

  for (let i = 0; i < HARTMANN_PARAM_COUNT; ++i) {
    const val = params && i < params.length && Number.isFinite(params[i])
      ? Math.max(-32768, Math.min(32767, Math.round(params[i])))
      : 0;
    const u16 = val & 0xffff;
    raw[32 + i * 2] = u16 & 0xff;
    raw[32 + i * 2 + 1] = (u16 >> 8) & 0xff;
  }

  const packed = pack8to7(raw);
  const checksum = computeHartmannChecksum(packed);

  const frame = new Uint8Array(8 + packed.length + 2);
  frame[0] = 0xf0;
  frame[1] = HARTMANN_MANUFACTURER_ID[0];
  frame[2] = HARTMANN_MANUFACTURER_ID[1];
  frame[3] = HARTMANN_MANUFACTURER_ID[2];
  frame[4] = HARTMANN_MODEL_NEURON;
  frame[5] = safeDeviceId;
  frame[6] = opcode;
  frame[7] = subId;
  frame.set(packed, 8);
  frame[8 + packed.length] = checksum;
  frame[8 + packed.length + 1] = 0xf7;

  const meta = hardwareDumpMetaForModeAndDir(mode, 'tx');
  return {
    id: `${mode}-${Date.now()}`,
    mode,
    data: frame,
    summary: `Hartmann Neuron ${meta.label} (${cleanName}) — ${frame.length} B [Dev 0x${safeDeviceId.toString(16).toUpperCase().padStart(2, '0')}]`,
  };
}

export function decodeHartmannSysExDump(data: Uint8Array): DecodedHartmannSysExDump {
  if (
    !data ||
    data.length < 10 ||
    data[0] !== 0xf0 ||
    data[data.length - 1] !== 0xf7 ||
    data[1] !== HARTMANN_MANUFACTURER_ID[0] ||
    data[2] !== HARTMANN_MANUFACTURER_ID[1] ||
    data[3] !== HARTMANN_MANUFACTURER_ID[2] ||
    data[4] !== HARTMANN_MODEL_NEURON
  ) {
    return {
      valid: false,
      mode: null,
      deviceId: 0,
      presetName: '',
      params: null,
      checksumValid: false,
      summary: 'Trama SysEx no perteneciente a Hartmann Neuron (00 20 50 01)',
    };
  }

  const deviceId = data[5] & 0x7f;
  const opcode = data[6] & 0x7f;
  let mode: 'current' | 'allSounds' | 'allSetUps' | 'allModels' = 'current';
  if (opcode === HARTMANN_DUMP_OPCODES.allSounds) mode = 'allSounds';
  else if (opcode === HARTMANN_DUMP_OPCODES.allSetUps) mode = 'allSetUps';
  else if (opcode === HARTMANN_DUMP_OPCODES.allModels) mode = 'allModels';

  const packedPayload = data.subarray(8, data.length - 2);
  const expectedChecksum = computeHartmannChecksum(packedPayload);
  const actualChecksum = data[data.length - 2] & 0x7f;
  const checksumValid = expectedChecksum === actualChecksum;

  const raw = unpack7to8(packedPayload);
  let presetName = 'InitSound';
  let params: number[] | null = null;

  if (raw.length >= 32 + HARTMANN_PARAM_COUNT * 2) {
    let chars = '';
    for (let i = 0; i < 32; ++i) {
      const c = raw[i];
      if (c === 0) break;
      if (c >= 32 && c <= 126) chars += String.fromCharCode(c);
    }
    if (chars.trim().length > 0) {
      presetName = chars.trim();
    }

    params = new Array<number>(HARTMANN_PARAM_COUNT);
    for (let i = 0; i < HARTMANN_PARAM_COUNT; ++i) {
      const lo = raw[32 + i * 2];
      const hi = raw[32 + i * 2 + 1];
      let val = (hi << 8) | lo;
      if (val >= 0x8000) val -= 0x10000;
      params[i] = val;
    }
  }

  const meta = hardwareDumpMetaForModeAndDir(mode, 'rx');
  return {
    valid: true,
    mode,
    deviceId,
    presetName,
    params,
    checksumValid,
    summary: `Hartmann Neuron ${meta.label} (${presetName}) — ${data.length} B [Checksum ${checksumValid ? 'OK' : 'WARN'}]`,
  };
}

export function makeStubDump(
  mode: HardwareDumpMode,
  params?: number[],
  deviceId: number = 0,
  presetName: string = '000 InitSound',
): HardwareDumpPayload {
  return encodeHartmannSysExDump(mode, params, deviceId, presetName);
}
