// ─────────────────────────────────────────────────────────
// ABDAxionikVS — AxionikParameterSet.ts (fachada)
// Fuente única de verdad para los Parameter Sets de AxionikDB.
// Reexporta todo desde src/ui/parts/paramSet-*.
// ─────────────────────────────────────────────────────────

export type {
  ParameterSetKeywordRule,
  AxionikParameterSetDefinition,
} from './parts/paramSet-definitions.js';

export {
  AXIONIK_PARAMETER_SET_DEFINITIONS,
} from './parts/paramSet-definitions.js';

export {
  FOLDER_PARAMETER_SETS,
  CATEGORY_PARAMETER_SETS,
  KEYWORD_RULES,
  SORTED_DEFINITIONS,
} from './parts/paramSet-lookups.js';

export {
  PARAM_SET_NAMES,
  PARAMETER_SETS,
  deriveAxionikParameterSet,
  resolveAxionikParameterSet,
} from './parts/paramSet-resolve.js';
