// ABDAxionikVS — src/ui/parts/bankDrawer/bankDrawer-constants.ts
// Constantes de almacenamiento y tabla de modos para BankDrawer.

export const STICK_TABLE = [4, 8, 8, 12, 16, 20, 32, 32, 48, 64];

export const STORAGE_FOLDER_KEY = 'abdsynths_axionik_neurondb_folder';
export const STORAGE_BANK_KEY = 'abdsynths_axionik_neurondb_bank';
export const STORAGE_AXIONIK_FOLDER_KEY = 'abdsynths_axionik_axionikdb_folder';
export const STORAGE_AXIONIK_BANK_KEY = 'abdsynths_axionik_axionikdb_bank';
export const STORAGE_USER_PRESETS_KEY = 'abdsynths_axionik_user_presets';

export function stickModesToComplexity(modes: number): number {
  const idx = STICK_TABLE.indexOf(modes);
  return idx >= 0 ? idx + 1 : Math.max(1, Math.min(10, Math.round(modes / 6.4)));
}
