// ABDAxionikVS — ui/parts/paramSet-resolve.ts
// Exportaciones públicas derivadas y funciones de resolución de Parameter Set.

import {
  AXIONIK_PARAMETER_SET_DEFINITIONS,
  type AxionikParameterSetDefinition,
} from './paramSet-definitions.js';
import {
  CATEGORY_PARAMETER_SETS,
  FOLDER_PARAMETER_SETS,
  KEYWORD_RULES,
  SORTED_DEFINITIONS,
  normalizeCategory,
  normalizeFolderName,
} from './paramSet-lookups.js';

/** Nombres de los 10 sets, ordenados por ID, para la UI y los presets clásicos. */
export const PARAM_SET_NAMES: readonly string[] = SORTED_DEFINITIONS.map(
  (definition) => definition.name,
);

/** Metadatos de los 10 sets, ordenados por ID, para las chips de la UI. */
export const PARAMETER_SETS: readonly {
  id: number;
  name: string;
  category: string;
}[] = SORTED_DEFINITIONS.map(({ id, name, category }) => ({ id, name, category }));

/**
 * Obtiene el Parameter Set a partir de una categoría humana o de una ruta
 * de carpetas de AxionikDB, p. ej.
 * `Transformed_HD_96k/01_Keyboards_Piano` → 5 (Piano etc.).
 * Devuelve 0 (Default Set) si no hay ninguna coincidencia.
 */
export function deriveAxionikParameterSet(category: string): number {
  const normalized = normalizeCategory(category);
  if (!normalized) return 0;

  const direct = CATEGORY_PARAMETER_SETS[normalized];
  if (direct !== undefined) return direct;

  const segments = normalized.split('/');
  for (let i = segments.length - 1; i >= 0; i--) {
    const folderSet = FOLDER_PARAMETER_SETS[normalizeFolderName(segments[i])];
    if (folderSet !== undefined) return folderSet;
  }

  for (const rule of KEYWORD_RULES) {
    if (rule.pattern.test(normalized)) return rule.parameterSet;
  }

  return 0;
}

/**
 * Resuelve el Parameter Set efectivo de un modelo expandido.
 * Un valor explícito válido (0..9) tiene prioridad; en caso contrario
 * se deriva de la categoría, incluyendo el sentinel -1 del host nativo.
 */
export function resolveAxionikParameterSet(
  category: string,
  explicit?: number | null,
): number {
  if (
    typeof explicit === 'number' &&
    Number.isInteger(explicit) &&
    explicit >= 0 &&
    explicit <= 9
  ) {
    return explicit;
  }
  return deriveAxionikParameterSet(category);
}
