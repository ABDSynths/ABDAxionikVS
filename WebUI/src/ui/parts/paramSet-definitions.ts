// ABDAxionikVS — ui/parts/paramSet-definitions.ts
// Interfaces y tabla canónica de definiciones de Parameter Set de AxionikDB.

export interface ParameterSetKeywordRule {
  readonly pattern: RegExp;
  readonly priority: number;
}

export interface AxionikParameterSetDefinition {
  readonly id: number;
  readonly name: string;
  readonly category: string;
  readonly folders: readonly string[];
  readonly aliases: readonly string[];
  readonly keywordRules?: readonly ParameterSetKeywordRule[];
}

/**
 * Tabla canónica. El ID es el número de Parameter Set; el orden de las
 * definiciones no importa para las etiquetas, pero `priority` fija la
 * precedencia de las reglas de keyword.
 */
export const AXIONIK_PARAMETER_SET_DEFINITIONS: readonly AxionikParameterSetDefinition[] = [
  {
    id: 2,
    name: 'Plucked & Bells',
    category: 'Plucked',
    folders: ['02_Chromatic_Bells'],
    aliases: ['mallets & chromatic perc'],
    keywordRules: [{ pattern: /(bell|mallet|chromatic|steel\s?drum)/, priority: 10 }],
  },
  {
    id: 7,
    name: 'Extreme Pads',
    category: 'Pads',
    folders: ['03_Pads_Atmospheres'],
    aliases: ['pads & atmospheres'],
    keywordRules: [{ pattern: /(pad|atmosphere)/, priority: 20 }],
  },
  {
    id: 5,
    name: 'Piano etc.',
    category: 'Keys',
    folders: ['01_Keyboards_Piano'],
    aliases: ['keyboards & acoustic pianos', 'electric pianos & tines'],
    keywordRules: [{ pattern: /(piano|keyboard|tines|organ)/, priority: 30 }],
  },
  {
    id: 8,
    name: 'Loop Factory',
    category: 'Loops',
    folders: ['06_Percussion_Hits'],
    aliases: ['drums & percussion kit', 'arpeggiated & sequences'],
    keywordRules: [
      { pattern: /(percussion|drum|rhythm|hit)/, priority: 40 },
      { pattern: /(arp|sequence|loop)/, priority: 100 },
    ],
  },
  {
    id: 1,
    name: 'Stringed / Bowed',
    category: 'Strings',
    folders: [],
    aliases: ['vocal & choir', 'orchestral & strings'],
    keywordRules: [{ pattern: /(string|orchestral|bowed|vocal|choir|voice)/, priority: 50 }],
  },
  {
    id: 6,
    name: 'Woodwinds',
    category: 'Wind',
    folders: ['05_Leads_Winds'],
    aliases: ['brass & horns', 'woodwinds & reeds'],
    keywordRules: [{ pattern: /(wind|reed|flute|brass|horn)/, priority: 60 }],
  },
  {
    id: 3,
    name: 'Plucked & Picked',
    category: 'Plucked',
    folders: ['04_Bass_LowEnd'],
    aliases: ['bass & low end', 'plucked & ethnic / world'],
    keywordRules: [
      { pattern: /(bass|low.?end)/, priority: 70 },
      { pattern: /(pluck|ethnic|world|guitar)/, priority: 80 },
    ],
  },
  {
    id: 9,
    name: 'Multipurpose',
    category: 'Multi',
    folders: ['07_Experimental_Resonators'],
    aliases: ['sfx, drones & cinematic'],
    keywordRules: [{ pattern: /(sfx|drone|cinematic|experimental|resonator|multipurpose)/, priority: 90 }],
  },
  {
    id: 0,
    name: 'Default Set',
    category: 'General',
    folders: [],
    aliases: ['synth leads & solos', 'synth & neutral'],
    keywordRules: [{ pattern: /(synth|lead|neutral|default)/, priority: 110 }],
  },
  {
    id: 4,
    name: 'Carpet Shop',
    category: 'Pads',
    folders: [],
    aliases: [],
  },
];
