// ABDAxionikVS — ui/axionikNotices.ts
// Adaptador de NoticeService de @abdsynths/shared para toasts/avisos reactivos.

import { createNoticeService } from '@abdsynths/shared/components';

export function createAxionikNotices(options = {}) {
  const service = createNoticeService({
    autoHideMs: options.autoHideMs ?? 4000,
    maxVisible: options.maxVisible ?? 3,
    t: options.t,
  });

  return {
    service,
    push: (message, severity = 'info') =>
      service.push({ severity, message }),
    info: (message) => service.push({ severity: 'info', message }),
    success: (message) => service.push({ severity: 'success', message }),
    warn: (message) => service.push({ severity: 'warning', message }),
    error: (message) =>
      service.push({ severity: 'error', message: String(message ?? '') }),
    list: () => service.list(),
    getLog: () => service.getLog(),
    clearLog: () => service.clearLog(),
    destroy: () => service.destroy(),
  };
}
