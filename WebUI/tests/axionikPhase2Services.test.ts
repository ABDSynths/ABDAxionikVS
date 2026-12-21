// @vitest-environment jsdom
/**
 * ABDAxionikVS — tests/axionikPhase2Services.test.ts
 * Tests Vitest para los 3 servicios transversales de Fase 2:
 * axionikNotices, axionikHistory, axionikSettingsModal.
 * Strictly < 200 lines.
 */

import { describe, expect, it, vi } from 'vitest';
import { createAxionikNotices } from '../src/ui/axionikNotices.js';
import { createAxionikHistory } from '../src/ui/axionikHistory.js';
import { createAxionikSettingsModal } from '../src/ui/axionikSettingsModal.js';

vi.mock('../src/bridge/WebBridge.js', () => ({
  WebBridge: {
    getParam: vi.fn((_idx: number, def?: number) => def ?? 0),
    setParam: vi.fn(),
    getAllCachedParams: vi.fn(() => ({})),
  },
}));

vi.mock('@abdsynths/shared/components', () => ({
  createNoticeService: vi.fn(() => ({
    push: vi.fn(),
    info: vi.fn(),
    success: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    list: vi.fn(() => []),
    getLog: vi.fn(() => []),
    clearLog: vi.fn(),
    destroy: vi.fn(),
  })),
  createHistoryManager: vi.fn(() => ({
    push: vi.fn(() => true),
    undo: vi.fn(() => null),
    redo: vi.fn(() => null),
    toggleCompare: vi.fn(() => null),
    init: vi.fn(),
    getStatus: vi.fn(() => ({ canUndo: false, canRedo: false })),
    onChange: vi.fn(),
  })),
  createGlobalSettingsModal: vi.fn(() => ({
    open: vi.fn(),
    close: vi.fn(),
    render: vi.fn(),
    syncFromHost: vi.fn(),
    destroy: vi.fn(),
    getState: vi.fn(() => ({})),
    getDialogShell: vi.fn(() => null),
  })),
}));

describe('axionikPhase2Services', () => {
  describe('axionikNotices', () => {
    it('pushes notices and lists them', () => {
      const notices = createAxionikNotices({ t: (k: string) => k });
      notices.push('test message', 'info');
      expect(Array.isArray(notices.list())).toBe(true);
      notices.destroy();
    });

    it('has convenience severity methods', () => {
      const notices = createAxionikNotices({ t: (k: string) => k });
      expect(typeof notices.info).toBe('function');
      expect(typeof notices.success).toBe('function');
      expect(typeof notices.warn).toBe('function');
      expect(typeof notices.error).toBe('function');
      notices.destroy();
    });
  });

  describe('axionikHistory', () => {
    it('undo/redo return false when history is empty', async () => {
      const history = createAxionikHistory();
      expect(await history.undo()).toBe(false);
      expect(await history.redo()).toBe(false);
    });

    it('initBaseline and getStatus work', () => {
      const history = createAxionikHistory();
      expect(typeof history.initBaseline).toBe('function');
      const status = history.getStatus();
      expect(typeof status.canUndo).toBe('boolean');
      expect(typeof status.canRedo).toBe('boolean');
    });

    it('compare returns null when no baseline', async () => {
      const history = createAxionikHistory();
      const result = await history.compare();
      expect(result).toBeNull();
    });
  });

  describe('axionikSettingsModal', () => {
    it('exposes open, close and destroy methods', async () => {
      const settingsModal = createAxionikSettingsModal({
        themeManager: {
          getCurrentTheme: () => 'dark',
          getTheme: () => 'dark',
          setTheme: vi.fn(),
          setScheme: vi.fn(),
        },
        onConfigureFolder: async () => '/fake/path',
        currentTheme: 'dark',
        currentZoom: 1.0,
      });
      expect(typeof settingsModal.open).toBe('function');
      expect(typeof settingsModal.close).toBe('function');
      expect(typeof settingsModal.destroy).toBe('function');
      settingsModal.destroy();
    });
  });
});
