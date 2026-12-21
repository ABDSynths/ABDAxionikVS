// ABDAxionikVS — src/ui/parts/matrixDrawer/matrixDrawer-freeGroups.ts
// Grupos de controladores libres (6 grupos × 4 slots) y defaults de macro knobs.

export const FREE_CONTROLLER_GROUPS = [
  { name: 'Aftertouch (Channel Pressure) — 4 Free Slots [363..370]', shortGroup: 'AFTERTOUCH', baseDest: 363, baseDepth: 367 },
  { name: 'Control 1 Stick Up (+Y / CC 01) — 4 Free Slots [371..378]', shortGroup: 'CTRL 1 UP', baseDest: 371, baseDepth: 375 },
  { name: 'Control 1 Stick Down (−Y) — 4 Free Slots [379..386]', shortGroup: 'CTRL 1 DOWN', baseDest: 379, baseDepth: 383 },
  { name: 'Control 2 Wheel (CC 02) — 4 Free Slots [387..394]', shortGroup: 'CTRL 2 WHEEL', baseDest: 387, baseDepth: 391 },
  { name: 'Control 3 Wheel (CC 03) — 4 Free Slots [395..402]', shortGroup: 'CTRL 3 WHEEL', baseDest: 395, baseDepth: 399 },
  { name: 'Controller 4 / Foot & Aux (CC 04) — 4 Free Slots [403..410]', shortGroup: 'CTRL 4 AUX', baseDest: 403, baseDepth: 407 },
];

export const MACRO_DEFAULTS = [61, 56, 32, 62];
