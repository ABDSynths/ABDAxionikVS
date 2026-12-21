// ─────────────────────────────────────────────────────────
// ABDAxionikVS — paramIndices.ts (fachada)
// Índices centralizados para WebUI (al estilo ABDJUNiO601)
// Deben mantenerse sincronizados con Source/DSP/AxionikParamIndices.h y ParameterRegistry.gen.ts
// Coordina los submódulos de src/constants/parts/paramIndices/*.
// ─────────────────────────────────────────────────────────

import { ParamIdxSound } from './parts/paramIndices/paramIndices-sound.js';
export { ParamIdxSound };
import { ParamIdxR1 } from './parts/paramIndices/paramIndices-r1.js';
export { ParamIdxR1 };
import { ParamIdxR2 } from './parts/paramIndices/paramIndices-r2.js';
export { ParamIdxR2 };
import { ParamIdxEnvelope } from './parts/paramIndices/paramIndices-envelope.js';
export { ParamIdxEnvelope };
import { ParamIdxGlobal } from './parts/paramIndices/paramIndices-global.js';
export { ParamIdxGlobal };
import { ParamIdxMod } from './parts/paramIndices/paramIndices-mod.js';
export { ParamIdxMod };
import { ParamIdxMasterFx } from './parts/paramIndices/paramIndices-master-fx.js';
export { ParamIdxMasterFx };
import { ParamIdxExpanded } from './parts/paramIndices/paramIndices-expanded.js';
export { ParamIdxExpanded };

export const ParamIdx = {
  ...ParamIdxSound,
  ...ParamIdxR1,
  ...ParamIdxR2,
  ...ParamIdxEnvelope,
  ...ParamIdxGlobal,
  ...ParamIdxMod,
  ...ParamIdxMasterFx,
  ...ParamIdxExpanded,
} as const;

export type ParamIdxKey = keyof typeof ParamIdx;
export type ParamIdxValue = (typeof ParamIdx)[ParamIdxKey];