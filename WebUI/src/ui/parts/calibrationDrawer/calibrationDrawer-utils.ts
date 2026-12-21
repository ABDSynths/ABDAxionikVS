// ABDAxionikVS — src/ui/parts/calibrationDrawer/calibrationDrawer-utils.ts
// Funciones utilitarias para CalibrationDrawer.

export const escapeHtml = (str: string): string => {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
};
