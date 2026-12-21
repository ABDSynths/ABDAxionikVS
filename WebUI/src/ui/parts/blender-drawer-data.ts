// ABDAxionikVS — ui/parts/blender-drawer-data.ts
// Datos estáticos del cajón de Blender: algoritmos de fusión y ondas del Slicer.

export const BLENDER_ALGORITHMS = [
  { id: 0, name: 'Mix', desc: 'Linear volume crossfade between Resynator 1 and 2' },
  { id: 1, name: 'Chromophonic', desc: 'R1 pitch and harmonic structure with R2 timbral envelope' },
  { id: 2, name: 'Transsphere', desc: 'Cross-synthesis: Scape excitation of R1 with Sphere body of R2' },
  { id: 3, name: 'Crossmorph', desc: 'Continuous morphing across all model parameters with harmonic intermod' },
  { id: 4, name: 'Intermorph', desc: 'Non-linear morphing with resonant intermediate band emphasis' },
  { id: 5, name: 'Dyn Transsphere', desc: 'Transsphere governed dynamically by amplitude envelope' },
  { id: 6, name: 'Dyn Crossmorph', desc: 'Crossmorph governed dynamically by envelope follower' },
  { id: 7, name: 'Velo Crossmorph', desc: 'Morphing crossfade controlled by note strike velocity' },
  { id: 8, name: 'Velo Chrome', desc: 'Chromophonic spectral blend controlled by note velocity' },
  { id: 9, name: 'Ring Blend', desc: 'Phase/amplitude ring modulation crossfaded with linear sum' },
];

export const SLICER_WAVEFORMS = [
  'Sine', 'Triangle', 'Saw Up', 'Saw Down', 'Square', 'Pos. Sine',
  'Pos. Triangle', 'Pos. Square', 'Step 4', 'Random S&H', 'Random Smooth', 'Impulse'
];

export interface BlenderDrawerOptions {
  onClose: () => void;
}
