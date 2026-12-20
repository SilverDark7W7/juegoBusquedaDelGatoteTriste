import { TILE_TYPES } from './mapData.js';
import { createEnemyInstance } from './enemiesData.js';
import { getEquipmentForLevel, getMerchantInventory } from './equipmentData.js';
import { LETTERS_DATA } from './lettersData.js';
import { RECIPES_DATA, getMerchantRecipeInventory } from './recipesData.js';

export const TOTAL_LEVELS = 15;

export const BIOME_META = Object.freeze({
  garden: {
    key: 'garden',
    label: '🌸 Jardín Lunar',
    effect: '🌸 Brisa equilibrada',
    fog: 0x241744,
    mapStone: '#644f82',
    mapHedge: '#24524a',
    mapFloor: '#271b3b',
  },
  mist: {
    key: 'mist',
    label: '🌫️ Bruma Marina',
    effect: '🌫️ Velo de sigilo (-35% visión rival)',
    fog: 0x16304c,
    mapStone: '#3c6b8a',
    mapHedge: '#1b5763',
    mapFloor: '#14283b',
  },
  forest: {
    key: 'forest',
    label: '🌲 Bosque Oscuro',
    effect: '🌿 Esporas curativas (+HP/MP al caminar)',
    fog: 0x153628,
    mapStone: '#594a38',
    mapHedge: '#1e6337',
    mapFloor: '#12261a',
  },
  ice_ruins: {
    key: 'ice_ruins',
    label: '❄️ Ruinas Heladas',
    effect: '❄️ Piso resbaladizo (deslizamiento ágil)',
    fog: 0x192c54,
    mapStone: '#4d70a6',
    mapHedge: '#64aee0',
    mapFloor: '#152240',
  },
  eclipse: {
    key: 'eclipse',
    label: '🌙 Catedral Eclipse',
    effect: '🌙 Energía intensa (+Vínculo en combate)',
    fog: 0x36113c,
    mapStone: '#822c73',
    mapHedge: '#5e1a50',
    mapFloor: '#2c0f30',
  },
  ember_crypt: {
    key: 'ember_crypt',
    label: '🔥 Cripta de Cenizas',
    effect: '🔥 Braseros dan +ATQ en este mapa',
    fog: 0x381710,
    mapStone: '#7d3a2c',
    mapHedge: '#993f22',
    mapFloor: '#26110d',
  },
  star_library: {
    key: 'star_library',
    label: '📚 Biblioteca Estelar',
    effect: '📚 Flujo arcano (recarga rápida de MP)',
    fog: 0x2e1f16,
    mapStone: '#7a5233',
    mapHedge: '#5e3c24',
    mapFloor: '#241810',
  },
  crystal_cavern: {
    key: 'crystal_cavern',
    label: '💎 Caverna de Amatista',
    effect: '💎 Maullar (F) activa cristales a distancia',
    fog: 0x2b1447,
    mapStone: '#6c3f99',
    mapHedge: '#9c52cc',
    mapFloor: '#1b0d2b',
  },
});

export const BIOME_KEYS = Object.keys(BIOME_META);

const COOKING_TITLES = Object.fromEntries(
  Object.entries(RECIPES_DATA).map(([k, v]) => [k, `${v.emoji} ${v.name}`])
);

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function manhattan(a, b) {
  return Math.abs(a.gx - b.gx) + Math.abs(a.gz - b.gz);
}

export function generateRunSeed() {
  return ((Date.now() & 0xffffffff) ^ Math.floor(Math.random() * 0xffffffff)) >>> 0 || 1337;
}

function shuffleWithRng(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildBiomeMap({ size, chamberX0, chamberZ0, primaryBiome, isFinalLevel, rng }) {
  const otherBiomes = shuffleWithRng(
    BIOME_KEYS.filter((b) => b !== primaryBiome),
    rng
  );

  // 5 centros de sección (4 cuadrantes + centro) para repartir biomas por zonas del mapa
  const seeds = [
    { x: size * 0.22, z: size * 0.22, biome: primaryBiome },
    { x: size * 0.78, z: size * 0.24, biome: otherBiomes[0] },
    { x: size * 0.24, z: size * 0.78, biome: otherBiomes[1] },
    { x: size * 0.52, z: size * 0.52, biome: otherBiomes[2] },
    { x: size * 0.76, z: size * 0.76, biome: otherBiomes[3] },
  ];

  const phaseA = rng() * Math.PI * 2;
  const phaseB = rng() * Math.PI * 2;

  return Array.from({ length: size }, (_, z) =>
    Array.from({ length: size }, (_, x) => {
      if (x >= chamberX0 && z >= chamberZ0) {
        return isFinalLevel ? 'eclipse' : otherBiomes[3];
      }
      const wx = x + Math.sin(z * 0.42 + phaseA) * 1.65;
      const wz = z + Math.cos(x * 0.42 + phaseB) * 1.65;

      let bestBiome = primaryBiome;
      let bestDist = Infinity;
      for (const s of seeds) {
        const d = (wx - s.x) ** 2 + (wz - s.z) ** 2;
        if (d < bestDist) {
          bestDist = d;
          bestBiome = s.biome;
        }
      }
      return bestBiome;
    })
  );
}

function buildMazeGrid({ size, seed, braidChance, hedgeChance, layoutMode = 'classic' }) {
  const rng = mulberry32(seed);
  const grid = Array.from({ length: size }, (_, z) =>
    Array.from({ length: size }, (_, x) => {
      if (x === 0 || z === 0 || x === size - 1 || z === size - 1) return TILE_TYPES.STONE_WALL;
      return rng() < hedgeChance ? TILE_TYPES.HEDGE_WALL : TILE_TYPES.STONE_WALL;
    })
  );

  const chamberX0 = size - 6;
  const chamberZ0 = size - 5;
  const isInsideReserved = (x, z) => x >= chamberX0 && z >= chamberZ0;
  const canCarve = (x, z) =>
    x > 0 && x < size - 1 && z > 0 && z < size - 1 && !isInsideReserved(x, z);

  // Laberinto base conectado con recursive backtracker
  const visited = Array.from({ length: size }, () => Array(size).fill(false));
  const stack = [{ x: 1, z: 1 }];
  visited[1][1] = true;
  grid[1][1] = TILE_TYPES.FLOOR;

  const dirs = [
    [2, 0],
    [-2, 0],
    [0, 2],
    [0, -2],
  ];

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const neighbors = [];
    for (const [dx, dz] of dirs) {
      const nx = cur.x + dx;
      const nz = cur.z + dz;
      if (
        nx > 0 &&
        nx < size - 1 &&
        nz > 0 &&
        nz < size - 1 &&
        !visited[nz][nx] &&
        !isInsideReserved(nx, nz)
      ) {
        neighbors.push({ nx, nz, wx: cur.x + dx / 2, wz: cur.z + dz / 2 });
      }
    }

    if (neighbors.length === 0) {
      stack.pop();
    } else {
      const pick = neighbors[Math.floor(rng() * neighbors.length)];
      visited[pick.nz][pick.nx] = true;
      grid[pick.wz][pick.wx] = TILE_TYPES.FLOOR;
      grid[pick.nz][pick.nx] = TILE_TYPES.FLOOR;
      stack.push({ x: pick.nx, z: pick.nz });
    }
  }

  // Variedad arquitectónica según el arquetipo de mapa
  if (layoutMode === 'courtyards') {
    // Plazas abiertas 3x3 conectadas por pasillos
    const spots = [
      [Math.floor(size * 0.28), Math.floor(size * 0.28)],
      [Math.floor(size * 0.72), Math.floor(size * 0.28)],
      [Math.floor(size * 0.28), Math.floor(size * 0.72)],
      [Math.floor(size * 0.5), Math.floor(size * 0.5)],
    ];
    for (const [cx, cz] of spots) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (canCarve(cx + dx, cz + dz)) grid[cz + dz][cx + dx] = TILE_TYPES.FLOOR;
        }
      }
    }
  } else if (layoutMode === 'rings') {
    // Anillos concéntricos amplios rodeando el mapa
    const r1 = 3;
    const r2 = Math.floor(size / 2) - 2;
    for (const r of [r1, r2]) {
      for (let i = r; i < size - r; i++) {
        if (canCarve(i, r)) grid[r][i] = TILE_TYPES.FLOOR;
        if (canCarve(i, size - 1 - r)) grid[size - 1 - r][i] = TILE_TYPES.FLOOR;
        if (canCarve(r, i)) grid[i][r] = TILE_TYPES.FLOOR;
        if (canCarve(size - 1 - r, i)) grid[i][size - 1 - r] = TILE_TYPES.FLOOR;
      }
    }
  } else if (layoutMode === 'cavern') {
    // Salas orgánicas de caverna talladas en zonas aleatorias
    for (let c = 0; c < 6; c++) {
      const cx = 3 + Math.floor(rng() * (size - 8));
      const cz = 3 + Math.floor(rng() * (size - 8));
      const rx = rng() < 0.5 ? 2 : 1;
      const rz = rng() < 0.5 ? 1 : 2;
      for (let dz = -rz; dz <= rz; dz++) {
        for (let dx = -rx; dx <= rx; dx++) {
          if (canCarve(cx + dx, cz + dz) && rng() < 0.85) {
            grid[cz + dz][cx + dx] = TILE_TYPES.FLOOR;
          }
        }
      }
    }
  } else if (layoutMode === 'grand_cathedral') {
    // Nave central solemne y transeptos hacia el Santuario Final
    const mid = Math.floor(size / 2);
    for (let i = 2; i < size - 2; i++) {
      if (canCarve(mid, i)) grid[i][mid] = TILE_TYPES.FLOOR;
      if (canCarve(mid - 1, i) && i % 2 === 1) grid[i][mid - 1] = TILE_TYPES.FLOOR;
      if (canCarve(i, mid)) grid[mid][i] = TILE_TYPES.FLOOR;
    }
  }

  // Lazos controlados (braiding)
  for (let z = 1; z < size - 1; z++) {
    for (let x = 1; x < size - 1; x++) {
      if (grid[z][x] === TILE_TYPES.FLOOR || isInsideReserved(x, z)) continue;
      if (x >= chamberX0 - 1 && z >= chamberZ0 - 1) continue;
      const horizOpen = grid[z][x - 1] === TILE_TYPES.FLOOR && grid[z][x + 1] === TILE_TYPES.FLOOR;
      const vertOpen = grid[z - 1][x] === TILE_TYPES.FLOOR && grid[z + 1][x] === TILE_TYPES.FLOOR;
      if ((horizOpen || vertOpen) && rng() < braidChance) {
        grid[z][x] = TILE_TYPES.FLOOR;
      }
    }
  }

  // Construir muros sólidos de la cámara de salida y su interior limpio
  for (let z = chamberZ0; z < size - 1; z++) {
    for (let x = chamberX0; x < size - 1; x++) {
      const isBorder = z === chamberZ0 || x === chamberX0;
      grid[z][x] = isBorder ? TILE_TYPES.STONE_WALL : TILE_TYPES.FLOOR;
    }
  }

  const doorCoords = { gx: chamberX0, gz: size - 3 };
  grid[doorCoords.gz][doorCoords.gx] = TILE_TYPES.SANCTUARY_DOOR;

  // Asegurar acceso abierto frente a la puerta
  let cx = doorCoords.gx - 1;
  while (cx >= 1) {
    grid[doorCoords.gz][cx] = TILE_TYPES.FLOOR;
    if (
      (doorCoords.gz > 1 && grid[doorCoords.gz - 1][cx] === TILE_TYPES.FLOOR) ||
      (doorCoords.gz < size - 2 && grid[doorCoords.gz + 1][cx] === TILE_TYPES.FLOOR) ||
      (cx > 1 && grid[doorCoords.gz][cx - 1] === TILE_TYPES.FLOOR)
    ) {
      break;
    }
    cx -= 1;
  }

  grid[1][1] = TILE_TYPES.FLOOR;
  grid[1][2] = TILE_TYPES.FLOOR;

  return {
    grid,
    doorCoords,
    guardianCoords: { gx: chamberX0 + 1, gz: size - 3 },
    goalCoords: { gx: size - 3, gz: size - 3 },
    chamberX0,
    chamberZ0,
  };
}

function computeReachableCells(grid, start) {
  const size = grid.length;
  const dist = Array.from({ length: size }, () => Array(size).fill(-1));
  const queue = [{ gx: start.gx, gz: start.gz }];
  dist[start.gz][start.gx] = 0;

  const cells = [];
  const steps = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const d = dist[cur.gz][cur.gx];
    cells.push({ gx: cur.gx, gz: cur.gz, dist: d });

    for (const [dx, dz] of steps) {
      const nx = cur.gx + dx;
      const nz = cur.gz + dz;
      if (
        nx > 0 &&
        nx < size - 1 &&
        nz > 0 &&
        nz < size - 1 &&
        dist[nz][nx] === -1 &&
        grid[nz][nx] === TILE_TYPES.FLOOR
      ) {
        dist[nz][nx] = d + 1;
        queue.push({ gx: nx, gz: nz });
      }
    }
  }
  return { cells, dist };
}

function pickFarthestCell(candidates, avoidList, usedKeys, rng = null) {
  let best = null;
  let bestScore = -Infinity;
  for (const c of candidates) {
    const key = `${c.gx},${c.gz}`;
    if (usedKeys.has(key)) continue;
    let minAvoid = Infinity;
    for (const a of avoidList) {
      const d = manhattan(c, a);
      if (d < minAvoid) minAvoid = d;
    }
    const jitter = rng ? rng() * 3.2 : 0;
    const score = minAvoid * 10 + c.dist * 0.35 + jitter;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  if (best) usedKeys.add(`${best.gx},${best.gz}`);
  return best;
}

const LEVEL_SPECS = [
  {
    index: 0,
    number: 1,
    biome: 'garden',
    layoutMode: 'classic',
    musicTrack: 'explore_1',
    name: 'Jardín del Anochecer',
    subtitle: 'El primer umbral de sombras bajo la luna tibia',
    size: 19,
    seed: 104729,
    braidChance: 0.24,
    hedgeChance: 0.52,
    theme: {
      bg: 0x100a20,
      fog: 0x1b1130,
      fogDensity: 0.043,
      hemiSky: 0xc2a8f5,
      hemiGround: 0x261a30,
      moonColor: 0xfff5d6,
      doorColor: 0x6e2a5c,
      doorEmissive: 0x5c184e,
      portalGlow: 'rgba(130,220,255,0.92)',
    },
    cookingRecipes: ['chocolate', 'arepa_queso'],
    bonusChest: { id: 'chest-bow', reward: 'bow', label: '🎀 Moño de Promesa (+5 DEF)' },
    keyLabel: '🔑 Llave del Anochecer',
    enemies: ['celos', 'duda', 'miedo', 'inseguridad', 'ansiedad', 'gata_salvaje'],
    guardianKey: 'celos',
    isFinalLevel: false,
  },
  {
    index: 1,
    number: 2,
    biome: 'mist',
    layoutMode: 'courtyards',
    musicTrack: 'explore_2',
    name: 'Laberinto de la Bruma',
    subtitle: 'Plazas húmedas y ecos marinos entre neblina',
    size: 21,
    seed: 229937,
    braidChance: 0.2,
    hedgeChance: 0.44,
    theme: {
      bg: 0x091321,
      fog: 0x12243b,
      fogDensity: 0.046,
      hemiSky: 0x99d0ff,
      hemiGround: 0x162233,
      moonColor: 0xdff4ff,
      doorColor: 0x2a5c78,
      doorEmissive: 0x184e6e,
      portalGlow: 'rgba(120,255,220,0.92)',
    },
    cookingRecipes: ['pepian', 'tinto_cargado'],
    bonusChest: { id: 'chest-thread', reward: 'thread', label: '🧵 Hilo Rojo del Corazón (+6 ATQ)' },
    keyLabel: '🔑 Llave de la Bruma',
    enemies: ['vacio', 'celos_retrospectivos', 'silencio', 'melancolia', 'susurro', 'gata_celosa', 'gata_sombra'],
    guardianKey: 'nostalgia',
    isFinalLevel: false,
  },
  {
    index: 2,
    number: 3,
    biome: 'star_library',
    layoutMode: 'rings',
    musicTrack: 'explore_library',
    name: 'Biblioteca de los Recuerdos',
    subtitle: 'Anillos de estanterías encantadas llenas de historias guardadas',
    size: 23,
    seed: 318457,
    braidChance: 0.19,
    hedgeChance: 0.3,
    theme: {
      bg: 0x170f0a,
      fog: 0x24170e,
      fogDensity: 0.047,
      hemiSky: 0xffe0a3,
      hemiGround: 0x291a10,
      moonColor: 0xfff0c2,
      doorColor: 0x7a4e26,
      doorEmissive: 0x5c3614,
      portalGlow: 'rgba(255,224,130,0.92)',
    },
    cookingRecipes: ['huevos', 'empanada_aji'],
    bonusChest: { id: 'chest-elixir-3', reward: 'elixir', label: '✨ Esencia de Valentía (+15 HP Máx, +4 ATQ)' },
    keyLabel: '🔑 Llave de la Biblioteca',
    enemies: ['duda', 'nostalgia', 'rutina', 'desconfianza', 'impaciencia', 'olvido', 'miedo_fallar', 'gata_siamesa'],
    guardianKey: 'desconfianza',
    isFinalLevel: false,
  },
  {
    index: 3,
    number: 4,
    biome: 'forest',
    layoutMode: 'classic',
    musicTrack: 'explore_3',
    name: 'Bosque de las Sombras',
    subtitle: 'Setos espesos, un solo fogoncito y susurros nocturnos',
    size: 25,
    seed: 391243,
    braidChance: 0.18,
    hedgeChance: 0.62,
    theme: {
      bg: 0x071712,
      fog: 0x0e2820,
      fogDensity: 0.05,
      hemiSky: 0x8ef0c2,
      hemiGround: 0x12261c,
      moonColor: 0xe6ffe8,
      doorColor: 0x26664a,
      doorEmissive: 0x155237,
      portalGlow: 'rgba(130,255,180,0.92)',
    },
    cookingRecipes: ['kakik_bravo'],
    bonusChest: { id: 'chest-charm-4', reward: 'charm', label: '🛡️ Amuleto del Bosque (+20 HP Máx, +4 DEF)' },
    keyLabel: '🔑 Llave del Bosque',
    enemies: ['celos', 'rabia', 'miedo', 'culpa', 'frialdad', 'tristeza', 'herida_pasado', 'gata_bruja', 'desvelo'],
    guardianKey: 'miedo',
    isFinalLevel: false,
  },
  {
    index: 4,
    number: 5,
    biome: 'crystal_cavern',
    layoutMode: 'cavern',
    musicTrack: 'explore_4',
    name: 'Caverna de Amatista',
    subtitle: 'Salas subterráneas de cristales violetas que reflejan cada duda',
    size: 27,
    seed: 462819,
    braidChance: 0.17,
    hedgeChance: 0.48,
    theme: {
      bg: 0x120822,
      fog: 0x1e0e38,
      fogDensity: 0.051,
      hemiSky: 0xe6a6ff,
      hemiGround: 0x210f38,
      moonColor: 0xf5d6ff,
      doorColor: 0x6b2899,
      doorEmissive: 0x521680,
      portalGlow: 'rgba(230,150,255,0.95)',
    },
    cookingRecipes: ['rellenitos'],
    bonusChest: { id: 'chest-elixir-5', reward: 'elixir', label: '💎 Prisma del Corazón (+15 HP Máx, +4 ATQ)' },
    keyLabel: '🔑 Llave de Amatista',
    enemies: ['inseguridad', 'celos_retrospectivos', 'vacio', 'nostalgia', 'comparacion', 'desilusion', 'miedo_fallar', 'gata_reina', 'gata_salvaje', 'sobrepensar'],
    guardianKey: 'inseguridad',
    isFinalLevel: false,
  },
  {
    index: 5,
    number: 6,
    biome: 'ice_ruins',
    layoutMode: 'courtyards',
    musicTrack: 'explore_4',
    name: 'Ruinas del Olvido',
    subtitle: 'Patios congelados y guardianes de cristal helado',
    size: 29,
    seed: 517891,
    braidChance: 0.16,
    hedgeChance: 0.34,
    theme: {
      bg: 0x080c1c,
      fog: 0x111936,
      fogDensity: 0.052,
      hemiSky: 0xa6baff,
      hemiGround: 0x181c33,
      moonColor: 0xdbe6ff,
      doorColor: 0x453a7a,
      doorEmissive: 0x362473,
      portalGlow: 'rgba(155,220,255,0.95)',
    },
    cookingRecipes: ['atun'],
    bonusChest: { id: 'chest-charm-6', reward: 'charm', label: '❄️ Escudo Glacial (+20 HP Máx, +4 DEF)' },
    keyLabel: '🔑 Llave del Olvido',
    enemies: ['silencio', 'orgullo', 'culpa', 'rabia', 'egoismo', 'enojo_sordo', 'autosabotaje', 'rutina', 'gata_pirata', 'nostalgia', 'desvelo'],
    guardianKey: 'silencio',
    isFinalLevel: false,
  },
  {
    index: 6,
    number: 7,
    biome: 'ember_crypt',
    layoutMode: 'rings',
    musicTrack: 'explore_ember',
    name: 'Cripta de Cenizas',
    subtitle: 'Anillos volcánicos donde arden la ira y el orgullo',
    size: 31,
    seed: 604321,
    braidChance: 0.16,
    hedgeChance: 0.4,
    theme: {
      bg: 0x1b0906,
      fog: 0x2b110a,
      fogDensity: 0.053,
      hemiSky: 0xffb380,
      hemiGround: 0x2e120a,
      moonColor: 0xffd2a6,
      doorColor: 0x8c2e16,
      doorEmissive: 0x731d08,
      portalGlow: 'rgba(255,155,85,0.95)',
    },
    cookingRecipes: ['bandeja_paisa'],
    bonusChest: { id: 'chest-elixir-7', reward: 'elixir', label: '🔥 Chispa Indomable (+15 HP Máx, +4 ATQ)' },
    keyLabel: '🔑 Llave de Ceniza',
    enemies: ['rabia', 'rencor', 'gata_rockera', 'orgullo', 'pesadilla', 'apego_ansioso', 'desvelo', 'desconfianza', 'herida_pasado', 'silencio', 'caos_mental', 'distancia'],
    guardianKey: 'rabia',
    isFinalLevel: false,
  },
  {
    index: 7,
    number: 8,
    biome: 'eclipse',
    layoutMode: 'cavern',
    musicTrack: 'explore_5',
    name: 'Claustro del Rencor',
    subtitle: 'Grutas de espinas carmesí donde habitan las viejas heridas',
    size: 33,
    seed: 678913,
    braidChance: 0.15,
    hedgeChance: 0.5,
    theme: {
      bg: 0x170614,
      fog: 0x260a21,
      fogDensity: 0.054,
      hemiSky: 0xf59ec8,
      hemiGround: 0x260d20,
      moonColor: 0xffcce2,
      doorColor: 0x781946,
      doorEmissive: 0x630d36,
      portalGlow: 'rgba(255,120,175,0.95)',
    },
    cookingRecipes: ['lasana'],
    bonusChest: { id: 'chest-charm-8', reward: 'charm', label: '🌹 Rosetón de Perdón (+20 HP Máx, +4 DEF)' },
    keyLabel: '🔑 Llave del Perdón',
    enemies: ['rencor', 'culpa', 'rabia', 'celos_retrospectivos', 'abandono', 'orgullo_herido', 'rutina', 'orgullo', 'silencio', 'herida_pasado', 'miedo', 'autosabotaje', 'gata_fantasma'],
    guardianKey: 'rencor',
    isFinalLevel: false,
  },
  {
    index: 8,
    number: 9,
    biome: 'ice_ruins',
    layoutMode: 'courtyards',
    musicTrack: 'explore_ember',
    name: 'Torre del Orgullo Helado',
    subtitle: 'Bastión escarchado custodiado por sombras altivas',
    size: 35,
    seed: 731557,
    braidChance: 0.15,
    hedgeChance: 0.35,
    theme: {
      bg: 0x0b1024,
      fog: 0x151e3d,
      fogDensity: 0.055,
      hemiSky: 0xc2d4ff,
      hemiGround: 0x171d36,
      moonColor: 0xe6efff,
      doorColor: 0x4c488f,
      doorEmissive: 0x352e78,
      portalGlow: 'rgba(255,220,130,0.95)',
    },
    cookingRecipes: ['tamal_guate'],
    bonusChest: { id: 'chest-elixir-9', reward: 'elixir', label: '🌟 Estrella Guía (+15 HP Máx, +4 ATQ)' },
    keyLabel: '🔑 Llave de la Torre',
    enemies: ['orgullo', 'silencio', 'rabia', 'vacio_nocturno', 'temor_silente', 'distancia', 'rutina', 'desconfianza', 'miedo_fallar', 'nostalgia', 'autosabotaje', 'gata_bruja', 'gata_sombra', 'apego_ansioso'],
    guardianKey: 'orgullo',
    isFinalLevel: false,
  },
  {
    index: 9,
    number: 10,
    biome: 'star_library',
    layoutMode: 'rings',
    musicTrack: 'explore_library',
    name: 'Galería de los Espejos',
    subtitle: 'Pasillos infinitos donde el autosabotaje y las dudas se multiplican',
    size: 37,
    seed: 811231,
    braidChance: 0.15,
    hedgeChance: 0.32,
    theme: {
      bg: 0x140d21,
      fog: 0x221638,
      fogDensity: 0.053,
      hemiSky: 0xead4ff,
      hemiGround: 0x1e1330,
      moonColor: 0xfff0ff,
      doorColor: 0x6b3f99,
      doorEmissive: 0x4f2380,
      portalGlow: 'rgba(220,180,255,0.95)',
    },
    cookingRecipes: ['tinto_cargado'],
    bonusChest: { id: 'chest-charm-10', reward: 'charm', label: '🪞 Espejo de Verdad (+20 HP Máx, +4 DEF)' },
    keyLabel: '🔑 Llave del Espejo',
    enemies: ['autosabotaje', 'inseguridad', 'duda', 'celos_retrospectivos', 'ansiedad', 'comparacion', 'desilusion', 'vacio', 'nostalgia', 'rutina', 'distancia', 'gata_reina', 'gata_celosa', 'desvelo', 'culpa'],
    guardianKey: 'autosabotaje',
    isFinalLevel: false,
  },
  {
    index: 10,
    number: 11,
    biome: 'forest',
    layoutMode: 'cavern',
    musicTrack: 'explore_3',
    name: 'Selva de la Nostalgia',
    subtitle: 'Raíces gigantes y claros lunares donde el ayer resuena con fuerza',
    size: 39,
    seed: 856421,
    braidChance: 0.15,
    hedgeChance: 0.58,
    theme: {
      bg: 0x071a16,
      fog: 0x0f2e28,
      fogDensity: 0.052,
      hemiSky: 0x99f6e4,
      hemiGround: 0x112b22,
      moonColor: 0xe6fff8,
      doorColor: 0x1f6e5c,
      doorEmissive: 0x115242,
      portalGlow: 'rgba(110,255,215,0.95)',
    },
    cookingRecipes: ['pepian'],
    bonusChest: { id: 'chest-elixir-11', reward: 'elixir', label: '🌿 Savia Lunar (+15 HP Máx, +4 ATQ)' },
    keyLabel: '🔑 Llave de la Selva',
    enemies: ['nostalgia', 'celos_retrospectivos', 'herida_pasado', 'melancolia', 'tristeza', 'olvido', 'abandono', 'vacio', 'silencio', 'desvelo', 'apego_ansioso', 'gata_fantasma', 'gata_siamesa', 'rutina', 'sobrepensar', 'distancia'],
    guardianKey: 'herida_pasado',
    isFinalLevel: false,
  },
  {
    index: 11,
    number: 12,
    biome: 'crystal_cavern',
    layoutMode: 'courtyards',
    musicTrack: 'explore_4',
    name: 'Abismo de Cristales Rotos',
    subtitle: 'Plazas subterráneas de cuarzo y ecos que ponen a prueba tu calma',
    size: 41,
    seed: 902119,
    braidChance: 0.14,
    hedgeChance: 0.42,
    theme: {
      bg: 0x130829,
      fog: 0x200e42,
      fogDensity: 0.053,
      hemiSky: 0xd8b4fe,
      hemiGround: 0x1e0e38,
      moonColor: 0xf3e8ff,
      doorColor: 0x7e22ce,
      doorEmissive: 0x581c87,
      portalGlow: 'rgba(216,180,254,0.95)',
    },
    cookingRecipes: ['kakik_bravo'],
    bonusChest: { id: 'chest-charm-12', reward: 'charm', label: '🔮 Coraza de Cuarzo (+20 HP Máx, +4 DEF)' },
    keyLabel: '🔑 Llave del Abismo',
    enemies: ['miedo_fallar', 'frialdad', 'pesadilla', 'susurro', 'sobrepensar', 'desconfianza', 'distancia', 'silencio', 'culpa', 'rencor', 'rabia', 'orgullo', 'autosabotaje', 'gata_pirata', 'gata_bruja', 'apego_ansioso', 'temor_silente'],
    guardianKey: 'miedo_fallar',
    isFinalLevel: false,
  },
  {
    index: 12,
    number: 13,
    biome: 'ember_crypt',
    layoutMode: 'rings',
    musicTrack: 'explore_ember',
    name: 'Forja de las Promesas',
    subtitle: 'Corredores incandescentes donde la valentía se templa en fuego',
    size: 43,
    seed: 945331,
    braidChance: 0.14,
    hedgeChance: 0.36,
    theme: {
      bg: 0x1f0a06,
      fog: 0x331209,
      fogDensity: 0.054,
      hemiSky: 0xfdba74,
      hemiGround: 0x36140a,
      moonColor: 0xffedd5,
      doorColor: 0x9a3412,
      doorEmissive: 0x7c2d12,
      portalGlow: 'rgba(251,146,60,0.95)',
    },
    cookingRecipes: ['bandeja_paisa'],
    bonusChest: { id: 'chest-elixir-13', reward: 'elixir', label: '🔥 Llama Eterna (+15 HP Máx, +4 ATQ)' },
    keyLabel: '🔑 Llave de la Forja',
    enemies: ['rabia', 'rencor', 'orgullo_herido', 'enojo_sordo', 'egoismo', 'impaciencia', 'herida_pasado', 'autosabotaje', 'gata_rockera', 'gata_salvaje', 'vacio_nocturno', 'silencio', 'desvelo', 'desconfianza', 'distancia', 'rutina', 'nostalgia', 'caos_mental'],
    guardianKey: 'celos_retrospectivos',
    isFinalLevel: false,
  },
  {
    index: 13,
    number: 14,
    biome: 'mist',
    layoutMode: 'courtyards',
    musicTrack: 'explore_5',
    name: 'Puente del Eclipse',
    subtitle: 'El penúltimo laberinto envuelto en niebla estelar antes del Santuario',
    size: 45,
    seed: 981773,
    braidChance: 0.14,
    hedgeChance: 0.38,
    theme: {
      bg: 0x0b1026,
      fog: 0x161d40,
      fogDensity: 0.054,
      hemiSky: 0xc4b5fd,
      hemiGround: 0x151836,
      moonColor: 0xede9fe,
      doorColor: 0x4c1d95,
      doorEmissive: 0x3b0764,
      portalGlow: 'rgba(196,181,253,0.95)',
    },
    cookingRecipes: ['tamal_guate'],
    bonusChest: { id: 'chest-charm-14', reward: 'charm', label: '🌙 Manto del Eclipse (+20 HP Máx, +4 DEF)' },
    keyLabel: '🔑 Llave del Eclipse',
    enemies: ['apego_ansioso', 'distancia', 'vacio_nocturno', 'abandono', 'pesadilla', 'frialdad', 'comparacion', 'desilusion', 'autosabotaje', 'miedo_fallar', 'temor_silente', 'caos_mental', 'gata_sombra', 'gata_fantasma', 'gata_reina', 'desvelo', 'rutina', 'nostalgia', 'sobrepensar'],
    guardianKey: 'apego_ansioso',
    isFinalLevel: false,
  },
  {
    index: 14,
    number: 15,
    biome: 'eclipse',
    layoutMode: 'grand_cathedral',
    musicTrack: 'explore_5',
    name: 'Santuario de la Soledad',
    subtitle: 'La inmensa catedral final bajo la luna llena donde espera tu Gatote Negro',
    size: 47,
    seed: 782147,
    braidChance: 0.14,
    hedgeChance: 0.38,
    theme: {
      bg: 0x160718,
      fog: 0x260b29,
      fogDensity: 0.055,
      hemiSky: 0xf2a6ff,
      hemiGround: 0x29112b,
      moonColor: 0xffdff2,
      doorColor: 0x7d1e57,
      doorEmissive: 0x70104a,
      portalGlow: 'rgba(255,150,210,0.95)',
    },
    cookingRecipes: ['lasana'],
    bonusChest: { id: 'chest-blessing-15', reward: 'blessing', label: '💖 Bendición de Luna Llena (+25 HP, +6 ATQ, +4 DEF)' },
    keyLabel: '🔑 Llave de la Confianza',
    enemies: [
      'celos_retrospectivos',
      'vacio_nocturno',
      'pesadilla',
      'abandono',
      'orgullo_herido',
      'gata_salvaje',
      'gata_sombra',
      'gata_bruja',
      'gata_pirata',
      'gata_rockera',
      'gata_fantasma',
      'gata_reina',
      'gata_siamesa',
      'gata_celosa',
      'caos_mental',
      'herida_pasado',
      'miedo_fallar',
      'autosabotaje',
      'temor_silente',
      'enojo_sordo',
    ],
    guardianKey: 'soledad',
    isFinalLevel: true,
  },
];

function buildLevelData(
  spec,
  {
    runSeed = 0,
    includeBackpack = false,
    includeAk47 = false,
    includeMonkey = false,
    includeScammerCat = false,
    includeAddictCat = false,
    includeMerchantCat = false,
    includeCrazyCat = false,
    roamingBossKey = null,
    letterTemplate = null,
  } = {}
) {
  const derivedSeed = ((spec.seed ^ Math.imul(runSeed + 1, 2654435761)) >>> 0) || spec.seed;
  const rng = mulberry32(derivedSeed + 991);
  const spawn = { gx: 1, gz: 1, yaw: -Math.PI / 2 };
  const { grid, doorCoords, guardianCoords, goalCoords, chamberX0, chamberZ0 } = buildMazeGrid({
    size: spec.size,
    seed: derivedSeed,
    braidChance: spec.braidChance,
    hedgeChance: spec.hedgeChance,
    layoutMode: spec.layoutMode || 'classic',
  });

  const { cells } = computeReachableCells(grid, spawn);
  const used = new Set([
    `${spawn.gx},${spawn.gz}`,
    `${spawn.gx + 1},${spawn.gz}`,
    `${doorCoords.gx},${doorCoords.gz}`,
    `${doorCoords.gx - 1},${doorCoords.gz}`,
  ]);

  const safeCells = cells.filter((c) => manhattan(c, spawn) >= 4);
  const farCells = cells.filter((c) => manhattan(c, spawn) >= Math.floor(spec.size * 0.45));

  // 1. Cofre con la Llave del nivel
  const keyPos = pickFarthestCell(farCells.length ? farCells : safeCells, [spawn, doorCoords], used, rng);
  const chests = [
    {
      id: `chest-key-l${spec.number}`,
      type: 'chest',
      gx: keyPos.gx,
      gz: keyPos.gz,
      reward: 'key',
      label: spec.keyLabel,
    },
  ];

  // 2. Cofre de reliquia/mejora
  const bonusPos = pickFarthestCell(safeCells, [spawn, keyPos, doorCoords], used, rng);
  chests.push({
    id: spec.bonusChest.id,
    type: 'chest',
    gx: bonusPos.gx,
    gz: bonusPos.gz,
    reward: spec.bonusChest.reward,
    label: spec.bonusChest.label,
  });

  // 3. Mochila ÚNICA (solo aparece en Mapa 1 o Mapa 2 en toda la partida)
  let backpack = null;
  if (includeBackpack) {
    const bagCandidates = safeCells.filter((c) => !used.has(`${c.gx},${c.gz}`));
    const bagPos =
      bagCandidates.length > 0
        ? bagCandidates[Math.floor(rng() * bagCandidates.length)]
        : pickFarthestCell(safeCells, [spawn, keyPos], used, rng);
    if (bagPos) {
      used.add(`${bagPos.gx},${bagPos.gz}`);
      backpack = {
        id: 'backpack-unique',
        type: 'backpack',
        gx: bagPos.gx,
        gz: bagPos.gz,
        label: '🎒 Mochila Aventurera (ahora puedes llevar hasta 10 comidas)',
      };
    }
  }

  // 4. Cocinas: pocas y MUY separadas entre sí
  const cookingStations = [];
  const baseAvoid = [spawn, doorCoords, keyPos];
  const recipesOrder = shuffleWithRng(spec.cookingRecipes, rng);
  recipesOrder.forEach((recipe, idx) => {
    let pos;
    if (idx === 0) {
      pos = pickFarthestCell(safeCells, baseAvoid, used, rng);
    } else {
      let best = null;
      let bestScore = -Infinity;
      for (const c of safeCells) {
        const key = `${c.gx},${c.gz}`;
        if (used.has(key)) continue;
        const minCookDist = Math.min(...cookingStations.map((s) => manhattan(c, s)));
        const minBase = Math.min(...baseAvoid.map((a) => manhattan(c, a)));
        const score = minCookDist * 22 + minBase * 4 + rng() * 2;
        if (score > bestScore) {
          bestScore = score;
          best = c;
        }
      }
      pos = best || pickFarthestCell(safeCells, baseAvoid, used, rng);
      if (pos) used.add(`${pos.gx},${pos.gz}`);
    }
    cookingStations.push({
      id: `cook-l${spec.number}-${recipe}-${idx}`,
      type: 'cook',
      recipe,
      gx: pos.gx,
      gz: pos.gz,
      title: COOKING_TITLES[recipe] || recipe,
    });
  });

  // 4b. Horno Especial de Recetas (aparece después de nivel 5: desde Mapa 6 hasta Mapa 15)
  let specialOven = null;
  if (spec.index >= 5) {
    const ovenPos = pickFarthestCell(
      safeCells,
      [spawn, doorCoords, keyPos, ...cookingStations],
      used,
      rng
    );
    if (ovenPos) {
      used.add(`${ovenPos.gx},${ovenPos.gz}`);
      specialOven = {
        id: `special-oven-l${spec.number}`,
        type: 'special_oven',
        gx: ovenPos.gx,
        gz: ovenPos.gz,
        title: 'Horno Especial de Recetas',
      };
    }
  }

  // 5. Fuente curativa
  const midTarget = Math.floor(spec.size * (0.45 + rng() * 0.2));
  const midCandidates = [...safeCells].sort(
    (a, b) => Math.abs(a.dist - midTarget) - Math.abs(b.dist - midTarget)
  );
  let fountainPos = midCandidates.find((c) => !used.has(`${c.gx},${c.gz}`)) || safeCells[0];
  used.add(`${fountainPos.gx},${fountainPos.gz}`);
  const fountain = {
    id: `fountain-l${spec.number}`,
    type: 'fountain',
    gx: fountainPos.gx,
    gz: fountainPos.gz,
  };

  // 6. Cartita del Corazón (1 por nivel = 10 en total, incluyendo cartitas aleatorias especiales)
  const chosenLetter =
    letterTemplate || LETTERS_DATA[spec.index] || LETTERS_DATA[spec.index % LETTERS_DATA.length];
  const letterPos = pickFarthestCell(safeCells, [spawn, ...cookingStations, fountainPos], used, rng);
  const letters = [
    {
      id: chosenLetter.id,
      type: 'letter',
      gx: letterPos.gx,
      gz: letterPos.gz,
      text: chosenLetter.text,
    },
  ];

  // 7. Enemigos distribuidos por el mapa
  const enemies = [];
  const enemyAvoid = [spawn, ...cookingStations, fountainPos];
  const shuffledEnemies = shuffleWithRng(spec.enemies, rng);
  shuffledEnemies.forEach((key, idx) => {
    const pos = pickFarthestCell(safeCells, enemyAvoid, used, rng);
    if (!pos) return;
    enemyAvoid.push(pos);
    enemies.push(
      createEnemyInstance({
        id: `enemy-l${spec.number}-${key}-${idx}`,
        key,
        gx: pos.gx,
        gz: pos.gz,
        levelIndex: spec.index,
        isBoss: false,
        isGuardian: false,
      })
    );
  });

  // Jefe errante aleatorio en los últimos niveles (Perro Callejero Robinson o Gata Mafiosa Luz)
  if (roamingBossKey) {
    const rbPos = pickFarthestCell(safeCells, [spawn, ...enemyAvoid.slice(0, 4)], used, rng);
    if (rbPos) {
      enemyAvoid.push(rbPos);
      enemies.push(
        createEnemyInstance({
          id: `roaming-boss-l${spec.number}-${roamingBossKey}`,
          key: roamingBossKey,
          gx: rbPos.gx,
          gz: rbPos.gz,
          levelIndex: spec.index,
          isBoss: false,
          isGuardian: false,
          isRoamingBoss: true,
        })
      );
    }
  }

  // Guardián de etapa o Jefe Final
  enemies.push(
    createEnemyInstance({
      id: spec.isFinalLevel ? 'enemy-soledad' : `guardian-l${spec.number}-${spec.guardianKey}`,
      key: spec.guardianKey,
      gx: guardianCoords.gx,
      gz: guardianCoords.gz,
      levelIndex: spec.index,
      isBoss: spec.isFinalLevel,
      isGuardian: !spec.isFinalLevel,
    })
  );

  // 8. Objetos mágicos interactivos 3D presionables
  const magicProps = [];
  const propAvoid = [spawn, doorCoords, ...cookingStations, fountainPos];

  const crystalCount = Math.min(4, 2 + Math.floor(spec.index / 3));
  for (let i = 0; i < crystalCount; i++) {
    const pos = pickFarthestCell(safeCells, propAvoid, used, rng);
    if (!pos) break;
    propAvoid.push(pos);
    magicProps.push({
      id: `crystal-l${spec.number}-${i}`,
      type: 'crystal',
      gx: pos.gx,
      gz: pos.gz,
      activated: false,
    });
  }

  const brazierCount = Math.min(5, 3 + Math.floor(spec.index / 3));
  for (let i = 0; i < brazierCount; i++) {
    const pos = pickFarthestCell(safeCells, propAvoid, used, rng);
    if (!pos) break;
    propAvoid.push(pos);
    magicProps.push({
      id: `brazier-l${spec.number}-${i}`,
      type: 'brazier',
      gx: pos.gx,
      gz: pos.gz,
      lit: false,
    });
  }

  const switchCount = spec.index >= 3 ? 2 : 1;
  for (let i = 0; i < switchCount; i++) {
    const pos = pickFarthestCell(safeCells, propAvoid, used, rng);
    if (!pos) break;
    propAvoid.push(pos);
    magicProps.push({
      id: `rune-l${spec.number}-${i}`,
      type: 'rune_switch',
      gx: pos.gx,
      gz: pos.gz,
      pressed: false,
    });
  }

  // Especias Mágicas coleccionables (mejoran platillos a Calidad Dorada ✨)
  const spiceCatalog = [
    { name: 'Estrella de Canela', colorHex: 0xffc857 },
    { name: 'Miel de Luna', colorHex: 0xffe478 },
    { name: 'Sal de Amatista', colorHex: 0xe8a6ff },
    { name: 'Vainilla de Bruma', colorHex: 0x8ef5dc },
  ];
  const spices = [];
  for (let i = 0; i < 2; i++) {
    const pos = pickFarthestCell(safeCells, [spawn, ...propAvoid], used, rng);
    if (!pos) break;
    propAvoid.push(pos);
    const meta = spiceCatalog[(spec.index * 2 + i) % spiceCatalog.length];
    spices.push({
      id: `spice-l${spec.number}-${i}`,
      type: 'spice',
      gx: pos.gx,
      gz: pos.gz,
      name: meta.name,
      colorHex: meta.colorHex,
      collected: false,
    });
  }

  // Easter Egg ultra raro: AK-47 aleatoria en uno de los primeros 5 niveles (solo 3 usos)
  let ak47 = null;
  if (includeAk47) {
    const akPos = pickFarthestCell(safeCells, [spawn, doorCoords, keyPos, ...propAvoid], used, rng);
    if (akPos) {
      ak47 = {
        id: `ak47-l${spec.number}`,
        type: 'ak47',
        gx: akPos.gx,
        gz: akPos.gz,
        collected: false,
      };
    }
  }

  // Mono Travieso aleatorio (baja probabilidad en cualquier mapa): lanza bolitas de popó que ralentizan y envenenan
  let monkey = null;
  if (includeMonkey) {
    const monkeyPos = pickFarthestCell(
      safeCells,
      [spawn, doorCoords, keyPos, ...cookingStations, fountainPos],
      used,
      rng
    );
    if (monkeyPos) {
      monkey = {
        id: `monkey-l${spec.number}`,
        type: 'monkey',
        name: 'Mono Travieso',
        gx: monkeyPos.gx,
        gz: monkeyPos.gz,
      };
    }
  }

  // Arenero aleatorio (EXACTAMENTE 1 por mapa) para aliviar el estreñimiento de Susana
  const litterCandidates = safeCells.filter((c) => !used.has(`${c.gx},${c.gz}`));
  const litterPos =
    litterCandidates.length > 0
      ? litterCandidates[Math.floor(rng() * litterCandidates.length)]
      : pickFarthestCell(safeCells, [spawn, doorCoords], used, rng);
  let litterbox = null;
  if (litterPos) {
    used.add(`${litterPos.gx},${litterPos.gz}`);
    litterbox = {
      id: `litterbox-l${spec.number}`,
      type: 'litterbox',
      gx: litterPos.gx,
      gz: litterPos.gz,
    };
  }

  // Gato Estafador aleatorio: pide comida o vida a cambio de "reliquias" y huye corriendo
  let scammerCat = null;
  if (includeScammerCat) {
    const scamPos = pickFarthestCell(
      safeCells,
      [spawn, doorCoords, keyPos, fountainPos, ...(litterPos ? [litterPos] : [])],
      used,
      rng
    );
    if (scamPos) {
      scammerCat = {
        id: `scammer-cat-l${spec.number}`,
        type: 'scammer_cat',
        name: 'Gato Estafador',
        gx: scamPos.gx,
        gz: scamPos.gz,
        demandType: rng() < 0.55 ? 'food' : 'life',
        resolved: false,
      };
    }
  }

  // Gato Drogadicto aleatorio: maúlla fuerte e invoca a Luz Mafiosa si no hay >5 comidas; si hay >5 comidas las pide y si no se las dan invoca a Robinson
  let addictCat = null;
  if (includeAddictCat) {
    const addictPos = pickFarthestCell(
      safeCells,
      [spawn, doorCoords, keyPos, fountainPos, ...(scammerCat ? [scammerCat] : [])],
      used,
      rng
    );
    if (addictPos) {
      addictCat = {
        id: `addict-cat-l${spec.number}`,
        type: 'addict_cat',
        name: 'Gato Mareado',
        gx: addictPos.gx,
        gz: addictPos.gz,
        resolved: false,
      };
    }
  }

  // Equipo desplazado por el mapa (1-2 piezas aleatorias de espada / armadura / accesorio)
  const equipmentPickups = [];
  const eqCount = spec.index >= 4 ? 2 : 1;
  const pickedEqIds = [];
  for (let ei = 0; ei < eqCount; ei++) {
    const eqPos = pickFarthestCell(
      safeCells,
      [spawn, doorCoords, keyPos, fountainPos, ...equipmentPickups],
      used,
      rng
    );
    if (eqPos) {
      const item = getEquipmentForLevel(spec.index, rng, pickedEqIds);
      if (item) {
        pickedEqIds.push(item.id);
        equipmentPickups.push({
          id: `equip-l${spec.number}-${ei}-${item.id}`,
          type: 'equipment',
          itemId: item.id,
          name: item.name,
          slot: item.slot,
          emoji: item.emoji,
          gx: eqPos.gx,
          gz: eqPos.gz,
          collected: false,
        });
      }
    }
  }

  // Gato Viejito Vendedor Forastero (pequeña probabilidad por mapa, deambula con mochila gigante)
  let merchantCat = null;
  if (includeMerchantCat) {
    const merchPos = pickFarthestCell(
      safeCells,
      [spawn, doorCoords, keyPos, fountainPos, ...equipmentPickups],
      used,
      rng
    );
    if (merchPos) {
      merchantCat = {
        id: `merchant-cat-l${spec.number}`,
        type: 'merchant_cat',
        name: 'Gato Viejito Forastero',
        gx: merchPos.gx,
        gz: merchPos.gz,
        inventory: getMerchantInventory(spec.index, rng),
        recipeInventory: getMerchantRecipeInventory(spec.index, rng),
      };
    }
  }

  // Gato Loquito aleatorio: corre sin parar por los pasillos y a veces deja caer accesorios al pasar
  let crazyCat = null;
  if (includeCrazyCat) {
    const crazyPos = pickFarthestCell(
      safeCells,
      [spawn, doorCoords, keyPos, fountainPos, ...(merchantCat ? [merchantCat] : [])],
      used,
      rng
    );
    if (crazyPos) {
      crazyCat = {
        id: `crazy-cat-l${spec.number}`,
        type: 'crazy_cat',
        name: 'Gato Loquito',
        gx: crazyPos.gx,
        gz: crazyPos.gz,
      };
    }
  }

  const secretPos = pickFarthestCell(
    safeCells,
    [spawn, doorCoords, keyPos, ...propAvoid.slice(-2)],
    used,
    rng
  );
  const secretChest = secretPos
    ? {
        id: `secret-chest-l${spec.number}`,
        type: 'secret_chest',
        gx: secretPos.gx,
        gz: secretPos.gz,
        sealed: true,
        opened: false,
        label: '💖 Cofre Secreto Rúnico (+1 ❤️ Vida, +10 HP Máx, +3 ATQ, +2 PP)',
      }
    : null;

  const biomeMap = buildBiomeMap({
    size: spec.size,
    chamberX0,
    chamberZ0,
    primaryBiome: spec.biome || 'garden',
    isFinalLevel: spec.isFinalLevel,
    rng,
  });

  // Decoraciones 3D por bioma en esquinas
  const decorations = [];
  const decorStep = Math.max(4, Math.floor(cells.length / 15));
  for (let i = 2; i < cells.length; i += decorStep) {
    const c = cells[i];
    if (manhattan(c, spawn) < 3) continue;
    if (c.gx >= chamberX0 && c.gz >= chamberZ0) continue;
    decorations.push({
      gx: c.gx,
      gz: c.gz,
      biome: biomeMap[c.gz][c.gx],
      offsetX: rng() < 0.5 ? -1.32 : 1.32,
      offsetZ: rng() < 0.5 ? -1.32 : 1.32,
    });
  }

  // Faroles distribuidos
  const lanterns = [[spawn.gx, spawn.gz], [goalCoords.gx, goalCoords.gz]];
  const step = Math.max(4, Math.floor(spec.size / 4));
  for (let z = 1; z < spec.size - 1; z += step) {
    for (let x = 1; x < spec.size - 1; x += step) {
      if (grid[z][x] === TILE_TYPES.FLOOR && (x < chamberX0 || z < chamberZ0)) {
        lanterns.push([x, z]);
      }
    }
  }

  // Huellitas guía
  const pawHints = [];
  for (let i = 0; i < cells.length; i += Math.max(8, Math.floor(cells.length / 10))) {
    const c = cells[i];
    if (manhattan(c, spawn) > 1) pawHints.push([c.gx, c.gz]);
  }

  return {
    index: spec.index,
    number: spec.number,
    biome: spec.biome || 'garden',
    layoutMode: spec.layoutMode || 'classic',
    musicTrack: spec.musicTrack || 'explore_1',
    biomeMap,
    name: spec.name,
    subtitle: spec.subtitle,
    size: spec.size,
    seed: derivedSeed,
    theme: spec.theme,
    map: grid,
    spawn,
    doorCoords,
    goalCoords,
    guardianCoords,
    isFinalLevel: spec.isFinalLevel,
    cookingStations,
    specialOven,
    chests,
    secretChest,
    backpack,
    ak47,
    monkey,
    litterbox,
    scammerCat,
    addictCat,
    merchantCat,
    crazyCat,
    equipmentPickups,
    spices,
    magicProps,
    decorations,
    fountain,
    letters,
    enemies,
    lanterns,
    pawHints,
  };
}

export function createCampaignLevels(
  runSeed = generateRunSeed(),
  {
    forceAk47LevelIndex = undefined,
    forceMonkeyLevels = undefined,
    forceScammerLevels = undefined,
    forceAddictLevels = undefined,
    forceMerchantLevels = undefined,
    forceCrazyCatLevels = undefined,
  } = {}
) {
  const seed = (Number(runSeed) >>> 0) || 1337;
  const campaignRng = mulberry32(seed ^ 0x9e3779b9);
  // La ÚNICA mochila del juego aparece aleatoriamente en el Mapa 1 (index 0) o Mapa 2 (index 1)
  const backpackLevelIndex = campaignRng() < 0.5 ? 0 : 1;

  // AK-47 ultra rara (~35% de probabilidad por partida) en uno al azar de los primeros 5 niveles (0..4)
  let ak47LevelIndex = null;
  if (typeof forceAk47LevelIndex === 'number' && forceAk47LevelIndex >= 0 && forceAk47LevelIndex <= 4) {
    ak47LevelIndex = forceAk47LevelIndex;
  } else if (campaignRng() < 0.35) {
    ak47LevelIndex = Math.floor(campaignRng() * 5);
  }

  // Jefes aleatorios errantes en los últimos niveles (Mapas 11..15):
  // Perro Callejero Robinson y Gata Mafiosa Luz (garantizando ambos en orden aleatorio)
  const lateBossPool = shuffleWithRng(
    [
      'robinson',
      'luz_mafiosa',
      'robinson',
      'luz_mafiosa',
      campaignRng() < 0.5 ? 'robinson' : 'luz_mafiosa',
    ],
    campaignRng
  );
  const roamingBossByLevel = {
    10: lateBossPool[0],
    11: lateBossPool[1],
    12: lateBossPool[2],
    13: lateBossPool[3],
    14: lateBossPool[4],
  };

  // Cartitas aleatorias por partida: siempre incluye las especiales (chispas y fibraMichi) en mapas al azar 1..14
  const finalLetter = LETTERS_DATA.find((l) => l.id === 'letter-10') || LETTERS_DATA[9];
  const specialLetters = LETTERS_DATA.filter(
    (l) => l.id === 'letter-chispas' || l.id === 'letter-fibramichi'
  );
  const regularLetters = shuffleWithRng(
    LETTERS_DATA.filter(
      (l) => l.id !== 'letter-10' && l.id !== 'letter-chispas' && l.id !== 'letter-fibramichi'
    ),
    campaignRng
  );
  const deckFirstLevels = shuffleWithRng(
    [
      ...specialLetters,
      ...regularLetters.slice(0, Math.max(0, TOTAL_LEVELS - 1 - specialLetters.length)),
    ],
    campaignRng
  );

  const levels = LEVEL_SPECS.map((spec) => {
    const includeMonkey = Array.isArray(forceMonkeyLevels)
      ? forceMonkeyLevels.includes(spec.index)
      : campaignRng() < 0.28;
    const includeScammerCat = Array.isArray(forceScammerLevels)
      ? forceScammerLevels.includes(spec.index)
      : campaignRng() < 0.52;
    const includeAddictCat = Array.isArray(forceAddictLevels)
      ? forceAddictLevels.includes(spec.index)
      : campaignRng() < 0.55;
    const includeMerchantCat = Array.isArray(forceMerchantLevels)
      ? forceMerchantLevels.includes(spec.index)
      : spec.index === 5
        ? true
        : campaignRng() < 0.38;
    const includeCrazyCat = Array.isArray(forceCrazyCatLevels)
      ? forceCrazyCatLevels.includes(spec.index)
      : campaignRng() < 0.26;
    return buildLevelData(spec, {
      runSeed: seed,
      includeBackpack: spec.index === backpackLevelIndex,
      includeAk47: spec.index === ak47LevelIndex,
      includeMonkey,
      includeScammerCat,
      includeAddictCat,
      includeMerchantCat,
      includeCrazyCat,
      roamingBossKey: roamingBossByLevel[spec.index] || null,
      letterTemplate:
        spec.isFinalLevel
          ? finalLetter
          : deckFirstLevels[spec.index % deckFirstLevels.length],
    });
  });
  return { runSeed: seed, backpackLevelIndex, ak47LevelIndex, levels };
}

let _defaultLevelsCache = null;

export function getLevelData(levelIndex = 0, levels = null) {
  const list = Array.isArray(levels) && levels.length > 0
    ? levels
    : (_defaultLevelsCache || (_defaultLevelsCache = createCampaignLevels(424242).levels));
  const clamped = Math.max(0, Math.min(list.length - 1, levelIndex));
  return list[clamped];
}
