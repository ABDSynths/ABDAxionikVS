// ABDAxionikVS — src/ui/parts/matrixDrawer/matrixDrawer-modSources.ts
// Orígenes de modulación (6 fuentes de performance: Aftertouch, Mod, Breath, CC03, Foot, Expression).

export const MOD_SOURCES = [
  { id: 1, shortName: 'AFTERTOUCH', subLabel: 'Channel Pressure', name: 'Aftertouch (Channel Pressure)', destParam: 413, depthParam: 414, defaultDest: 61, defaultDepth: 40 },
  { id: 2, shortName: 'MODULATION', subLabel: 'Control 1 · CC 01', name: 'Control 1 · Modulation Wheel (MIDI CC 1)', destParam: 415, depthParam: 416, defaultDest: 59, defaultDepth: 55 },
  { id: 3, shortName: 'BREATH', subLabel: 'Control 2 · CC 02', name: 'Control 2 · Breath Controller (MIDI CC 2)', destParam: 417, depthParam: 418, defaultDest: 56, defaultDepth: 0 },
  { id: 4, shortName: 'CC 03', subLabel: 'Control 3 · CC 03', name: 'Control 3 · Continuous Controller 03 (MIDI CC 3)', destParam: 419, depthParam: 420, defaultDest: 57, defaultDepth: 0 },
  { id: 5, shortName: 'FOOT', subLabel: 'Foot Pedal · CC 04', name: 'Foot Pedal (MIDI CC 4)', destParam: 421, depthParam: 422, defaultDest: 14, defaultDepth: 0 },
  { id: 6, shortName: 'EXPRESSION', subLabel: 'Expression · CC 11', name: 'Expression Pedal (MIDI CC 11)', destParam: 423, depthParam: 424, defaultDest: 0, defaultDepth: 63 },
];
