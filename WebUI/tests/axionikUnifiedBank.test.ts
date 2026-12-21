// @vitest-environment node
/**
 * ABDAxionikVS — axionikUnifiedBank.test.ts
 * Tests: axionikWorkspaceDriver (scanWorkspace real), axionikUnifiedBankModal,
 * openAxionikUnifiedBankModal. Strictly < 200 lines.
 */

import { describe, expect, it, vi } from 'vitest';
import { writeZipStoreEntries, parseAbdbankBytes, bytesToBase64 } from '@abdsynths/bank-manager-workspace';

globalThis.window = globalThis.window || {};
globalThis.window.juce = {
  menuAction: vi.fn(),
  setParameter: vi.fn(),
  loadPreset: vi.fn(),
  selectLibrary: vi.fn(),
  confirmImportFile: vi.fn(),
};

vi.mock('@abdsynths/shared/utils/BanksStorage/index.js', () => ({
  createWorkspaceStorageDriver: (options = {}) => options.driver || {
    kind: 'mock',
    listTree: async () => ({ items: [] }),
    readFile: async () => ({ ok: false }),
    writeFileAtomic: async () => ({ ok: true }),
    pickBanksRootDir: async () => ({}),
  },
}));

vi.mock('@abdsynths/shared/components/BankManager/index.js', () => {
  const UnifiedBankModal = vi.fn(function UnifiedBankModal() {
    this.open = vi.fn();
    this.close = vi.fn();
    this.setWorkspaceData = vi.fn();
  });
  return { UnifiedBankModal, openWorkspaceBackupModal: vi.fn() };
});

import { UnifiedBankModal, openWorkspaceBackupModal } from '@abdsynths/shared/components/BankManager/index.js';
import { createAxionikWorkspaceDriver } from '../src/ui/axionikWorkspaceDriver.js';
import { openAxionikUnifiedBankModal } from '../src/ui/axionikUnifiedBankModal.js';

function createMemoryDriver() {
  const files = new Map();
  let tick = 1000;
  return {
    kind: 'memory',
    files,
    async listTree({ scopeModels = [] } = {}) {
      const items = [];
      for (const [relPath, rec] of files.entries()) {
        if (relPath.startsWith('_meta/')) continue;
        const fname = relPath.split('/').pop();
        if (fname === 'library.json' || fname.endsWith('.webp') || fname.endsWith('.meta.json')) continue;
        const dot = fname.lastIndexOf('.');
        items.push({ relPath, name: fname, ext: dot >= 0 ? fname.slice(dot) : '', sizeBytes: rec.bytes.length, mtimeMs: rec.mtimeMs, modelId: '' });
      }
      return { ok: true, items };
    },
    async readFile(relPath, encoding = 'base64') {
      const rec = files.get(relPath);
      if (!rec) return { ok: false, error: 'Not found' };
      const content = encoding === 'utf8' ? new TextDecoder().decode(rec.bytes) : bytesToBase64(rec.bytes);
      return { ok: true, relPath, encoding, content };
    },
    async writeFileAtomic(relPath, content, encoding = 'utf8') {
      const bytes = encoding === 'utf8' ? new TextEncoder().encode(String(content)) : Uint8Array.from(atob(content), (c) => c.charCodeAt(0));
      files.set(relPath, { bytes, mtimeMs: ++tick });
      return { ok: true, relPath };
    },
    async pickBanksRootDir() { return { ok: true }; },
  };
}

describe('axionikUnifiedBank', () => {
  describe('axionikWorkspaceDriver', () => {
    it('listBanks filtra .abdbank con rutas reales y respeta scopeModels', async () => {
      const mem = createMemoryDriver();
      const bank1 = writeZipStoreEntries(new Map([
        ['manifest.json', new TextEncoder().encode(JSON.stringify({ modelId: 'hartmann_neuron', bankName: 'Bank1' }))],
        ['patches/p01.json', new TextEncoder().encode('{}')],
      ]));
      await mem.writeFileAtomic('hartmann_neuron/Banks/Factory/Test01.abdbank', bytesToBase64(bank1), 'base64');
      const drv = createAxionikWorkspaceDriver({ driver: mem });
      const banks = await drv.listBanks(['hartmann_neuron']);
      expect(banks.length).toBe(1);
      expect(banks[0].relPath).toBe('hartmann_neuron/Banks/Factory/Test01.abdbank');
      expect(banks[0].modelId).toBe('hartmann_neuron');
    });

    it('listBanks devuelve todos los .abdbank del sinte', async () => {
      const mem = createMemoryDriver();
      const bank1 = writeZipStoreEntries(new Map([
        ['manifest.json', new TextEncoder().encode(JSON.stringify({ modelId: 'hartmann_neuron', bankName: 'BankA' }))],
        ['patches/p01.json', new TextEncoder().encode('{}')],
      ]));
      await mem.writeFileAtomic('hartmann_neuron/Banks/Factory/A.abdbank', bytesToBase64(bank1), 'base64');
      const drv = createAxionikWorkspaceDriver({ driver: mem });
      const banks = await drv.listBanks(['hartmann_neuron']);
      expect(banks.length).toBe(1);
    });

    it('readAbdbank / writeAbdbank round-trip y archivo inexistente -> null', async () => {
      const mem = createMemoryDriver();
      const drv = createAxionikWorkspaceDriver({ driver: mem });
      const original = new Uint8Array([0xF0, 0x00, 0x20, 0x33, 0x01, 0x10, 0x10, 0xF7]);
      await expect(drv.writeAbdbank('hartmann_neuron/Banks/Factory/T.abdbank', original)).resolves.toBe(true);
      const readBack = await drv.readAbdbank('hartmann_neuron/Banks/Factory/T.abdbank');
      expect(readBack).toEqual(original);
      const missing = await drv.readAbdbank('no-existe.abdbank');
      expect(missing).toBeNull();
    });
  });

  describe('openAxionikUnifiedBankModal', () => {
    it('monta modal con scopeModels de familia Hartmann Neuron y cierra limpio', async () => {
      const mod = await import('../src/ui/axionikUnifiedBankModal.js');
      const handle = mod.openAxionikUnifiedBankModal({ modelId: 'hartmann_neuron', locale: 'es' });
      expect(handle.modal).toBeDefined();
      expect(typeof handle.close).toBe('function');
      handle.close();
    });

    it('onOpenBackup existe y respeta scopeModels y models de Hartmann Neuron', async () => {
      const mod = await import('../src/ui/axionikUnifiedBankModal.js');
      const handle = mod.openAxionikUnifiedBankModal({ modelId: 'hartmann_neuron', locale: 'es' });
      expect(handle.modal).toBeDefined();
      const opts = UnifiedBankModal.mock.calls[0][0];
      expect(typeof opts.onOpenBackup).toBe('function');
      await opts.onOpenBackup();
      expect(openWorkspaceBackupModal).toHaveBeenCalledWith(expect.objectContaining({
        scopeModels: ['hartmann_neuron'],
        models: expect.arrayContaining([
          expect.objectContaining({ modelId: 'hartmann_neuron' }),
        ]),
      }));
      handle.close();
    });

    it('carga inicial llama setWorkspaceData tras listBanks', async () => {
      vi.clearAllMocks();
      const mod = await import('../src/ui/axionikUnifiedBankModal.js');
      const handle = mod.openAxionikUnifiedBankModal({ modelId: 'hartmann_neuron', locale: 'es' });
      expect(handle.modal).toBeDefined();
      await new Promise((r) => setTimeout(r, 0));
      expect(handle.modal.setWorkspaceData).toHaveBeenCalled();
      handle.close();
    });
  });
});
