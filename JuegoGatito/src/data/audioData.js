// Frecuencias musicales (Hz) para las 9 pistas dinámicas del juego
const N = {
  _: 0,
  C2: 65.41, D2: 73.42, Eb2: 77.78, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5,
};

export const MUSIC_TRACKS = {
  // Nivel 1: Jardín del Anochecer (caja musical dulce y melancólica)
  explore_1: {
    title: 'Vals Lunar del Jardín',
    tempoMs: 300,
    leadWave: 'sine',
    leadVol: 0.028,
    leadDur: 0.56,
    shimmer: true,
    bassWave: 'triangle',
    bassVol: 0.022,
    bassDur: 0.65,
    lead: [
      N.C5, N._, N.E5, N._, N.G5, N._, N.E5, N._,
      N.D5, N._, N.F5, N._, N.A5, N._, N.G5, N._,
      N.C5, N._, N.E5, N._, N.G5, N._, N.B5, N._,
      N.A5, N._, N.G5, N._, N.E5, N._, N._, N._,
    ],
    bass: [
      N.C3, N._, N._, N._, N.G3, N._, N._, N._,
      N.F3, N._, N._, N._, N.G3, N._, N._, N._,
      N.A2, N._, N._, N._, N.E3, N._, N._, N._,
      N.F3, N._, N._, N._, N.G3, N._, N._, N._,
    ],
  },

  // Nivel 2: Laberinto de la Bruma (arpegios misteriosos en Mi menor)
  explore_2: {
    title: 'Bruma Nocturna',
    tempoMs: 270,
    leadWave: 'triangle',
    leadVol: 0.028,
    leadDur: 0.5,
    shimmer: true,
    bassWave: 'sine',
    bassVol: 0.028,
    bassDur: 0.8,
    lead: [
      N.E4, N.G4, N.B4, N.E5, N.D5, N._, N.B4, N._,
      N.C4, N.E4, N.G4, N.C5, N.B4, N._, N.A4, N._,
      N.E4, N.Fs4, N.B4, N.Fs5, N.E5, N._, N.D5, N._,
      N.B4, N._, N.G4, N.Fs4, N.E4, N._, N._, N._,
    ],
    bass: [
      N.E2, N._, N._, N._, N.B2, N._, N._, N._,
      N.C3, N._, N._, N._, N.G2, N._, N._, N._,
      N.A2, N._, N._, N._, N.B2, N._, N._, N._,
      N.E2, N._, N._, N._, N._, N._, N._, N._,
    ],
  },

  // Nivel 3: Bosque de las Sombras (suspenso lento con latido grave)
  explore_3: {
    title: 'Susurros del Bosque Oscuro',
    tempoMs: 245,
    leadWave: 'triangle',
    leadVol: 0.027,
    leadDur: 0.42,
    bassWave: 'sine',
    bassVol: 0.036,
    bassDur: 0.55,
    lead: [
      N.D4, N._, N.F4, N.A4, N.Bb4, N._, N.A4, N._,
      N.G4, N._, N.F4, N.E4, N.Cs4, N._, N._, N._,
      N.D4, N._, N.A4, N.G4, N.F4, N.E4, N.D4, N._,
      N.Bb3, N._, N.A3, N._, N.D4, N._, N._, N._,
    ],
    bass: [
      N.D2, N._, N._, N._, N.D2, N._, N.A2, N._,
      N.Bb2, N._, N._, N._, N.A2, N._, N._, N._,
      N.G2, N._, N._, N._, N.F2, N._, N._, N._,
      N.E2, N._, N.A2, N._, N.D2, N._, N._, N._,
    ],
    pulse: [
      1, 0, 1, 0, 0, 0, 0, 0,
      1, 0, 1, 0, 0, 0, 0, 0,
      1, 0, 1, 0, 0, 0, 0, 0,
      1, 0, 1, 0, 0, 0, 0, 0,
    ],
  },

  // Nivel 4: Ruinas del Olvido (campanillas heladas y tensión)
  explore_4: {
    title: 'Eco de las Ruinas Heladas',
    tempoMs: 260,
    leadWave: 'sine',
    leadVol: 0.026,
    leadDur: 0.62,
    shimmer: true,
    bassWave: 'triangle',
    bassVol: 0.032,
    bassDur: 0.72,
    lead: [
      N.C5, N._, N.Eb5, N._, N.G5, N.Fs5, N.G5, N._,
      N.Ab5, N._, N.G5, N._, N.Eb5, N._, N.D5, N._,
      N.C5, N._, N.G4, N._, N.Ab4, N._, N.G4, N.Fs4,
      N.G4, N._, N.D5, N._, N.C5, N._, N._, N._,
    ],
    bass: [
      N.C2, N._, N._, N._, N.G2, N._, N._, N._,
      N.Ab2, N._, N._, N._, N.Eb2, N._, N._, N._,
      N.F2, N._, N._, N._, N.C2, N._, N._, N._,
      N.G2, N._, N._, N._, N.C2, N._, N._, N._,
    ],
    pulse: [
      1, 0, 0, 0, 0, 0, 2, 0,
      1, 0, 0, 0, 0, 0, 2, 0,
      1, 0, 0, 0, 0, 0, 2, 0,
      1, 0, 0, 0, 2, 0, 0, 0,
    ],
  },

  // Nivel 5: Santuario de la Soledad (tensión dramática hacia el final)
  explore_5: {
    title: 'Latido del Santuario',
    tempoMs: 220,
    leadWave: 'sawtooth',
    leadVol: 0.018,
    leadDur: 0.36,
    shimmer: true,
    bassWave: 'triangle',
    bassVol: 0.038,
    bassDur: 0.45,
    lead: [
      N.A4, N._, N.C5, N.E5, N.F5, N._, N.E5, N.D5,
      N.C5, N._, N.B4, N.Ab4, N.A4, N._, N._, N._,
      N.E5, N._, N.F5, N.E5, N.D5, N._, N.C5, N.B4,
      N.C5, N.B4, N.A4, N.Ab4, N.A4, N._, N._, N._,
    ],
    bass: [
      N.A2, N._, N.A2, N._, N.F2, N._, N.F2, N._,
      N.D2, N._, N.E2, N._, N.A2, N._, N.E2, N._,
      N.F2, N._, N.F2, N._, N.D2, N._, N.D2, N._,
      N.E2, N._, N.E2, N._, N.A2, N._, N._, N._,
    ],
    pulse: [
      1, 0, 2, 0, 1, 0, 2, 0,
      1, 0, 2, 0, 1, 0, 0, 0,
      1, 0, 2, 0, 1, 0, 2, 0,
      1, 0, 2, 2, 1, 0, 0, 0,
    ],
  },

  // Biblioteca Estelar: vals barroco suave y misterioso
  explore_library: {
    title: 'Vals de la Biblioteca Estelar',
    tempoMs: 255,
    leadWave: 'triangle',
    leadVol: 0.027,
    leadDur: 0.44,
    shimmer: true,
    bassWave: 'sine',
    bassVol: 0.026,
    bassDur: 0.52,
    lead: [
      N.A4, N.C5, N.E5, N.A5, N.G5, N.E5, N.F5, N.D5,
      N.E5, N._, N.B4, N.D5, N.C5, N.B4, N.A4, N._,
      N.G4, N.B4, N.D5, N.G5, N.F5, N.E5, N.D5, N.C5,
      N.B4, N.E5, N.Ab4, N.B4, N.A4, N._, N._, N._,
    ],
    bass: [
      N.A2, N._, N.E3, N._, N.F2, N._, N.C3, N._,
      N.E2, N._, N.B2, N._, N.A2, N._, N.E3, N._,
      N.G2, N._, N.D3, N._, N.F2, N._, N.C3, N._,
      N.E2, N._, N.E3, N._, N.A2, N._, N._, N._,
    ],
  },

  // Cripta de Cenizas / Torre: suspenso volcánico tenso con percusión grave
  explore_ember: {
    title: 'Brasas de la Cripta',
    tempoMs: 215,
    leadWave: 'sawtooth',
    leadVol: 0.017,
    leadDur: 0.3,
    bassWave: 'triangle',
    bassVol: 0.036,
    bassDur: 0.4,
    lead: [
      N.E4, N._, N.F4, N.E4, N.B4, N._, N.A4, N.G4,
      N.F4, N._, N.E4, N.D4, N.E4, N._, N._, N._,
      N.B4, N._, N.C5, N.B4, N.A4, N.G4, N.F4, N.E4,
      N.F4, N.E4, N.D4, N.Cs4, N.E4, N._, N._, N._,
    ],
    bass: [
      N.E2, N._, N.E2, N._, N.F2, N._, N.E2, N._,
      N.D2, N._, N.C2, N._, N.B2, N._, N.E2, N._,
      N.E2, N._, N.F2, N._, N.G2, N._, N.F2, N._,
      N.D2, N._, N.B2, N._, N.E2, N._, N._, N._,
    ],
    pulse: [
      1, 0, 0, 2, 1, 0, 2, 0,
      1, 0, 0, 2, 1, 0, 0, 0,
      1, 0, 0, 2, 1, 0, 2, 2,
      1, 0, 2, 0, 1, 0, 0, 0,
    ],
  },

  // Batalla normal: Suspenso enérgico estilo RPG / Pokémon
  battle: {
    title: 'Duelo de Sombras',
    tempoMs: 155,
    leadWave: 'square',
    leadVol: 0.018,
    leadDur: 0.19,
    bassWave: 'sawtooth',
    bassVol: 0.022,
    bassDur: 0.18,
    lead: [
      N.E4, N.G4, N.B4, N.E5, N.D5, N.B4, N.C5, N.A4,
      N.B4, N._, N.E4, N.Fs4, N.G4, N.A4, N.B4, N._,
      N.E5, N.D5, N.C5, N.B4, N.A4, N.B4, N.C5, N.D5,
      N.B4, N.G4, N.Fs4, N.Eb4, N.E4, N._, N.B4, N._,
    ].map((f) => f || 0),
    bass: [
      N.E2, N.E3, N.E2, N.E3, N.G2, N.G3, N.A2, N.A3,
      N.B2, N.B2, N.E2, N.E3, N.G2, N.A2, N.B2, N.B2,
      N.C3, N.C3, N.B2, N.B2, N.A2, N.A2, N.G2, N.Fs2,
      N.B2, N.B2, N.B2, N.B2, N.E2, N.E3, N.E2, N._,
    ],
    pulse: [
      1, 0, 2, 0, 1, 0, 2, 2,
      1, 0, 2, 0, 1, 2, 1, 2,
      1, 0, 2, 0, 1, 0, 2, 2,
      1, 2, 1, 2, 1, 0, 2, 0,
    ],
  },

  // Batalla contra Guardián o Jefe Final (La Soledad): suspenso épico intenso
  boss: {
    title: 'Confrontación de la Soledad',
    tempoMs: 138,
    leadWave: 'sawtooth',
    leadVol: 0.022,
    leadDur: 0.22,
    shimmer: true,
    bassWave: 'square',
    bassVol: 0.024,
    bassDur: 0.16,
    lead: [
      N.D5, N.Eb5, N.D5, N.A4, N.Bb4, N.A4, N.G4, N.F4,
      N.E4, N.F4, N.G4, N.A4, N.Cs5, N._, N.A4, N._,
      N.D5, N.F5, N.A5, N.G5, N.F5, N.E5, N.D5, N.C5,
      N.Bb4, N.A4, N.G4, N.E4, N.D4, N._, N.A4, N.Cs5,
    ],
    bass: [
      N.D2, N.D3, N.D2, N.D3, N.Bb2, N.Bb2, N.G2, N.G2,
      N.A2, N.A2, N.A2, N.A2, N.Cs3, N.A2, N.A2, N.G2,
      N.D2, N.D3, N.F2, N.F3, N.G2, N.G3, N.A2, N.A3,
      N.Bb2, N.G2, N.A2, N.A2, N.D2, N.D2, N.A2, N.A2,
    ],
    pulse: [
      1, 2, 1, 2, 1, 2, 1, 2,
      1, 0, 2, 2, 1, 2, 1, 2,
      1, 2, 1, 2, 1, 2, 1, 2,
      1, 1, 2, 2, 1, 2, 1, 2,
    ],
  },

  // Cocina: tema cálido, alegre y juguetón
  cooking: {
    title: 'Cocina Cálida de Susana',
    tempoMs: 205,
    leadWave: 'triangle',
    leadVol: 0.03,
    leadDur: 0.24,
    bassWave: 'sine',
    bassVol: 0.025,
    bassDur: 0.25,
    lead: [
      N.C5, N.E5, N.G5, N.E5, N.A5, N._, N.G5, N._,
      N.F5, N.E5, N.D5, N.F5, N.E5, N._, N.C5, N._,
      N.D5, N.F5, N.A5, N.G5, N.F5, N.E5, N.D5, N._,
      N.G5, N.E5, N.D5, N.B4, N.C5, N._, N._, N._,
    ],
    bass: [
      N.C3, N._, N.G3, N._, N.F3, N._, N.C3, N._,
      N.D3, N._, N.G3, N._, N.C3, N._, N.G3, N._,
      N.F3, N._, N.C3, N._, N.D3, N._, N.G3, N._,
      N.G2, N._, N.G3, N._, N.C3, N._, N._, N._,
    ],
    pulse: [
      0, 0, 2, 0, 0, 0, 2, 0,
      0, 0, 2, 0, 0, 0, 2, 0,
      0, 0, 2, 0, 0, 0, 2, 0,
      0, 0, 2, 0, 0, 0, 0, 0,
    ],
  },

  // Reunión final: dulce resolución romántica
  reunion: {
    title: 'Abrazo Bajo la Luna',
    tempoMs: 320,
    leadWave: 'sine',
    leadVol: 0.03,
    leadDur: 0.68,
    shimmer: true,
    bassWave: 'sine',
    bassVol: 0.022,
    bassDur: 0.85,
    lead: [
      N.F5, N._, N.A5, N._, N.C6, N._, N.A5, N._,
      N.G5, N._, N.Bb5, N._, N.A5, N._, N.F5, N._,
      N.G5, N._, N.A5, N._, N.C6, N._, N.A5, N.G5,
      N.F5, N._, N.A5, N._, N.F5, N._, N._, N._,
    ],
    bass: [
      N.F3, N._, N._, N._, N.C3, N._, N._, N._,
      N.Bb2, N._, N._, N._, N.F3, N._, N._, N._,
      N.G2, N._, N._, N._, N.C3, N._, N._, N._,
      N.F3, N._, N._, N._, N.C3, N._, N._, N._,
    ],
  },
};

export const MUSIC_BOX_MELODY = MUSIC_TRACKS.explore_1.lead;
export const MUSIC_TEMPO_MS = MUSIC_TRACKS.explore_1.tempoMs;
