// ABDAxionikVS — ui/parts/paramSet-lookups.ts
// Normalización, tablas de búsqueda precomputadas y reglas de keyword ordenadas.

import {
  AXIONIK_PARAMETER_SET_DEFINITIONS,
  type AxionikParameterSetDefinition,
} from './paramSet-definitions.js';

export function normalizeCategory(category: string): string {
  return category
    .replace(/\\/g, '/')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function normalizeFolderName(folder: string): string {
  return folder.trim().toLowerCase().replace(/[\s-]+/g, '_');
}

function buildLookup(
  select: (definition: AxionikParameterSetDefinition) => readonly string[],
  normalize: (value: string) => string,
): Readonly<Record<string, number>> {
  const lookup: Record<string, number> = {};
  for (const definition of AXIONIK_PARAMETER_SET_DEFINITIONS) {
    for (const value of select(definition)) {
      lookup[normalize(value)] = definition.id;
    }
  }
  return lookup;
}

export const FOLDER_PARAMETER_SETS = buildLookup(
  (definition) => definition.folders,
  normalizeFolderName,
);

export const CATEGORY_PARAMETER_SETS = buildLookup(
  (definition) => definition.aliases,
  normalizeCategory,
);

export const KEYWORD_RULES = AXIONIK_PARAMETER_SET_DEFINITIONS.flatMap((definition) =>
  (definition.keywordRules ?? []).map((rule) => ({
    pattern: rule.pattern,
    parameterSet: definition.id,
    priority: rule.priority,
  })),
).sort((a, b) => a.priority - b.priority);

export const SORTED_DEFINITIONS = [...AXIONIK_PARAMETER_SET_DEFINITIONS].sort(
  (a, b) => a.id - b.id,
);
