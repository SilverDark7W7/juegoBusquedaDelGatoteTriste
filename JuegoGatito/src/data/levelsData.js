import { TILE_TYPES } from './mapData.js';
import { createEnemyInstance } from './enemiesData.js';
import { LETTERS_DATA } from './lettersData.js';

export const TOTAL_LEVELS = 5;

export const BIOME_META = Object.freeze({
  garden: {
    key: 'garden',
    label: '🌸 Jardín Lunar',
    fog: 0x1b1130,
    mapStone: '#644f82',
    mapHedge: '#24524a',
    mapFloor: '#271b3b',
  },
  mist: {
    key: 'mist',
    label: '🌫️ Bruma Marina',
    fog: 0x11243a,
    mapStone: '#3c6b8a',
    mapHedge: '#1b5763',
    mapFloor: '#14283b',
  },
  forest: {
    key: 'forest',
    label: '🌲 Bosque Oscuro',
    fog: 0x0e271e,
    mapStone: '#594a38',
    mapHedge: '#1e6337',
    mapFloor: '#12261a',
  },
  ice_ruins: {
    key: 'ice_ruins',
    label: '❄️ Ruinas Heladas',
    fog: 0x111c3b,
    mapStone: '#4d70a6',
    mapHedge: '#64aee0',
    mapFloor: '#152240',
  },
  eclipse: {
    key: 'eclipse',
    label: '🌙 Catedral Eclipse',
    fog: 0x260b29,
    mapStone: '#822c73',
    mapHedge: '#5e1a50',
    mapFloor: '#2c0f30',
  },
});

export const BIOME_KEYS = Object.keys(BIOME_META);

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
      // La cámara del Portal/Santuario siempre tiene su bioma especial
      if (x >= chamberX0 && z >= chamberZ0) {
        return isFinalLevel ? 'eclipse' : otherBiomes[3];
      }
      // Deformación orgánica suave para fronteras naturales entre biomas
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

const COOKING_TITLES = {
  chocolate: '☕🧀 Chocolate con Queso',
  huevos: '🍳 Huevos Revueltos',
  atun: '🐟🍅 Atún con Tomate',
  lasana: '🍝 Lasaña Casera',
};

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

function buildMazeGrid({ size, seed, braidChance, hedgeChance }) {
  const rng = mulberry32(seed);
  const grid = Array.from({ length: size }, (_, z) =>
    Array.from({ length: size }, (_, x) => {
      if (x === 0 || z === 0 || x === size - 1 || z === size - 1) return TILE_TYPES.STONE_WALL;
      return rng() < hedgeChance ? TILE_TYPES.HEDGE_WALL : TILE_TYPES.STONE_WALL;
    })
  );

  // Cámara de salida/santuario reservada en la esquina sureste
  const chamberX0 = size - 6;
  const chamberZ0 = size - 5;
  const isInsideReserved = (x, z) => x >= chamberX0 && z >= chamberZ0;

  // Laberinto base con recursive backtracker sobre celdas impares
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

  // Abrir algunos lazos controlados (menos lazos en niveles altos -> más laberíntico)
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

  // Asegurar acceso abierto al corredor principal frente a la puerta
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

  // Asegurar spawn despejado (1, 1) mirando al este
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
    name: 'Jardín del Anochecer',
    subtitle: 'El primer umbral de sombras bajo la luna tibia',
    size: 19,
    seed: 104729,
    braidChance: 0.24,
    hedgeChance: 0.52,
    theme: {
      bg: 0x100a20,
      fog: 0x1b1130,
      fogDensity: 0.044,
      hemiSky: 0xc2a8f5,
      hemiGround: 0x261a30,
      moonColor: 0xfff5d6,
      doorColor: 0x6e2a5c,
      doorEmissive: 0x5c184e,
      portalGlow: 'rgba(130,220,255,0.92)',
      mapStone: '#5e4b7a',
      mapHedge: '#234a45',
      mapFloor: '#261a38',
    },
    cookingRecipes: ['chocolate', 'huevos'],
    bonusChest: {
      id: 'chest-bow',
      reward: 'bow',
      label: '🎀 Moño de Promesa (+5 DEF)',
    },
    keyLabel: '🔑 Llave del Anochecer',
    enemies: ['celos', 'duda', 'miedo', 'inseguridad', 'desvelo', 'vacio'],
    guardianKey: 'celos',
    isFinalLevel: false,
  },
  {
    index: 1,
    number: 2,
    biome: 'mist',
    name: 'Laberinto de la Bruma',
    subtitle: 'Pasillos fríos donde el eco confunde los pasos',
    size: 21,
    seed: 229937,
    braidChance: 0.2,
    hedgeChance: 0.44,
    theme: {
      bg: 0x091321,
      fog: 0x12243b,
      fogDensity: 0.048,
      hemiSky: 0x99d0ff,
      hemiGround: 0x162233,
      moonColor: 0xdff4ff,
      doorColor: 0x2a5c78,
      doorEmissive: 0x184e6e,
      portalGlow: 'rgba(120,255,220,0.92)',
      mapStone: '#3b6482',
      mapHedge: '#1b515c',
      mapFloor: '#142638',
    },
    cookingRecipes: ['atun', 'chocolate'],
    bonusChest: {
      id: 'chest-thread',
      reward: 'thread',
      label: '🧵 Hilo Rojo del Corazón (+6 ATQ)',
    },
    keyLabel: '🔑 Llave de la Bruma',
    enemies: ['vacio', 'duda', 'silencio', 'nostalgia', 'inseguridad', 'distancia', 'desconfianza', 'miedo'],
    guardianKey: 'nostalgia',
    isFinalLevel: false,
  },
  {
    index: 2,
    number: 3,
    biome: 'forest',
    name: 'Bosque de las Sombras',
    subtitle: 'Setos espesos, menos fogoncitos y emociones intensas',
    size: 23,
    seed: 391243,
    braidChance: 0.17,
    hedgeChance: 0.62,
    theme: {
      bg: 0x071712,
      fog: 0x0e2820,
      fogDensity: 0.052,
      hemiSky: 0x8ef0c2,
      hemiGround: 0x12261c,
      moonColor: 0xe6ffe8,
      doorColor: 0x26664a,
      doorEmissive: 0x155237,
      portalGlow: 'rgba(255,215,115,0.92)',
      mapStone: '#544636',
      mapHedge: '#1d5932',
      mapFloor: '#122419',
    },
    cookingRecipes: ['lasana'],
    bonusChest: {
      id: 'chest-elixir-3',
      reward: 'elixir',
      label: '✨ Esencia de Valentía (+15 HP Máx, +4 ATQ)',
    },
    keyLabel: '🔑 Llave del Bosque',
    enemies: ['celos', 'rabia', 'miedo', 'culpa', 'rencor', 'desconfianza', 'rutina', 'silencio', 'desvelo', 'orgullo'],
    guardianKey: 'rabia',
    isFinalLevel: false,
  },
  {
    index: 3,
    number: 4,
    biome: 'ice_ruins',
    name: 'Ruinas del Olvido',
    subtitle: 'Piedra helada y guardianes altivos en la penumbra',
    size: 25,
    seed: 517891,
    braidChance: 0.15,
    hedgeChance: 0.25,
    theme: {
      bg: 0x080c1c,
      fog: 0x111936,
      fogDensity: 0.055,
      hemiSky: 0xa6baff,
      hemiGround: 0x181c33,
      moonColor: 0xdbe6ff,
      doorColor: 0x453a7a,
      doorEmissive: 0x362473,
      portalGlow: 'rgba(230,145,255,0.95)',
      mapStone: '#4b6b9c',
      mapHedge: '#5ea4d4',
      mapFloor: '#15203b',
    },
    cookingRecipes: ['atun'],
    bonusChest: {
      id: 'chest-charm-4',
      reward: 'charm',
      label: '🛡️ Amuleto Lunar (+20 HP Máx, +4 DEF)',
    },
    keyLabel: '🔑 Llave del Olvido',
    enemies: [
      'silencio',
      'orgullo',
      'culpa',
      'rabia',
      'rencor',
      'distancia',
      'rutina',
      'desconfianza',
      'inseguridad',
      'nostalgia',
      'desvelo',
      'miedo',
    ],
    guardianKey: 'orgullo',
    isFinalLevel: false,
  },
  {
    index: 4,
    number: 5,
    biome: 'eclipse',
    name: 'Santuario de la Soledad',
    subtitle: 'El laberinto final antes de abrazar a tu Gatote Negro',
    size: 27,
    seed: 782147,
    braidChance: 0.14,
    hedgeChance: 0.35,
    theme: {
      bg: 0x160718,
      fog: 0x260b29,
      fogDensity: 0.056,
      hemiSky: 0xf2a6ff,
      hemiGround: 0x29112b,
      moonColor: 0xffdff2,
      doorColor: 0x7d1e57,
      doorEmissive: 0x70104a,
      portalGlow: 'rgba(255,150,210,0.95)',
      mapStone: '#7a2b6c',
      mapHedge: '#591a4b',
      mapFloor: '#2b0f2e',
    },
    cookingRecipes: ['lasana'],
    bonusChest: {
      id: 'chest-blessing-5',
      reward: 'blessing',
      label: '💖 Bendición de Luna Llena (+25 HP, +6 ATQ, +4 DEF)',
    },
    keyLabel: '🔑 Llave de la Confianza',
    enemies: [
      'celos',
      'vacio',
      'duda',
      'silencio',
      'rabia',
      'miedo',
      'culpa',
      'nostalgia',
      'orgullo',
      'desvelo',
      'desconfianza',
      'distancia',
      'inseguridad',
      'rencor',
      'rutina',
    ],
    guardianKey: 'soledad',
    isFinalLevel: true,
  },
];

function buildLevelData(spec, { runSeed = 0, includeBackpack = false } = {}) {
  const derivedSeed = ((spec.seed ^ Math.imul(runSeed + 1, 2654435761)) >>> 0) || spec.seed;
  const rng = mulberry32(derivedSeed + 991);
  const spawn = { gx: 1, gz: 1, yaw: -Math.PI / 2 };
  const { grid, doorCoords, guardianCoords, goalCoords, chamberX0, chamberZ0 } = buildMazeGrid({
    size: spec.size,
    seed: derivedSeed,
    braidChance: spec.braidChance,
    hedgeChance: spec.hedgeChance,
  });

  const { cells } = computeReachableCells(grid, spawn);
  const used = new Set([
    `${spawn.gx},${spawn.gz}`,
    `${spawn.gx + 1},${spawn.gz}`,
    `${doorCoords.gx},${doorCoords.gz}`,
    `${doorCoords.gx - 1},${doorCoords.gz}`,
  ]);

  // Celdas válidas fuera del spawn inmediato
  const safeCells = cells.filter((c) => manhattan(c, spawn) >= 4);
  const farCells = cells.filter((c) => manhattan(c, spawn) >= Math.floor(spec.size * 0.45));

  // 1. Cofre con la Llave del nivel (lejos del spawn y de la puerta)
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

  // 2. Cofre de reliquia/mejora en otro extremo del mapa
  const bonusPos = pickFarthestCell(safeCells, [spawn, keyPos, doorCoords], used, rng);
  chests.push({
    id: spec.bonusChest.id,
    type: 'chest',
    gx: bonusPos.gx,
    gz: bonusPos.gz,
    reward: spec.bonusChest.reward,
    label: spec.bonusChest.label,
  });

  // 3. Mochila ÚNICA (solo aparece en 1 lugar aleatorio del Nivel 1 o Nivel 2 en toda la partida)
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

  // 4. Cocinas: pocas y MUY separadas entre sí (extremos opuestos del mapa)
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

  // 5. Fuente curativa en zona media del mapa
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

  // 6. Cartita del Corazón (1 por nivel = 5 en total)
  const letterTemplate = LETTERS_DATA[spec.index] || LETTERS_DATA[0];
  const letterPos = pickFarthestCell(safeCells, [spawn, ...cookingStations, fountainPos], used, rng);
  const letters = [
    {
      id: letterTemplate.id,
      type: 'letter',
      gx: letterPos.gx,
      gz: letterPos.gz,
      text: letterTemplate.text,
    },
  ];

  // 7. Enemigos distribuidos por todo el laberinto con orden aleatorio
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

  // Guardián de etapa o Jefe Final dentro de la cámara sellada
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

  // 8. Objetos mágicos interactivos 3D presionables (cristales, braseros, botones rúnicos)
  const magicProps = [];
  const propAvoid = [spawn, doorCoords, ...cookingStations, fountainPos];

  const crystalCount = Math.min(4, 2 + Math.floor(spec.index / 2));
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

  const brazierCount = Math.min(5, 3 + Math.floor(spec.index / 2));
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

  const switchCount = spec.index >= 2 ? 2 : 1;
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

  // Cofre Secreto sellado por el puzle de Botones Rúnicos (+1 Vida y mejora)
  const secretPos = pickFarthestCell(safeCells, [spawn, doorCoords, keyPos, ...propAvoid.slice(-2)], used, rng);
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

  // Decoraciones 3D ambientales por bioma pegadas a esquinas (sin estorbar el paso)
  const decorations = [];
  const decorStep = Math.max(4, Math.floor(cells.length / 14));
  for (let i = 2; i < cells.length; i += decorStep) {
    const c = cells[i];
    if (manhattan(c, spawn) < 3) continue;
    if (c.gx >= chamberX0 && c.gz >= chamberZ0) continue;
    const cornerX = rng() < 0.5 ? -1.32 : 1.32;
    const cornerZ = rng() < 0.5 ? -1.32 : 1.32;
    decorations.push({
      gx: c.gx,
      gz: c.gz,
      biome: biomeMap[c.gz][c.gx],
      offsetX: cornerX,
      offsetZ: cornerZ,
    });
  }

  // Faroles distribuidos uniformemente en el mapa
  const lanterns = [[spawn.gx, spawn.gz], [goalCoords.gx, goalCoords.gz]];
  const step = Math.max(4, Math.floor(spec.size / 4));
  for (let z = 1; z < spec.size - 1; z += step) {
    for (let x = 1; x < spec.size - 1; x += step) {
      if (grid[z][x] === TILE_TYPES.FLOOR && (x < chamberX0 || z < chamberZ0)) {
        lanterns.push([x, z]);
      }
    }
  }

  // Huellitas guía hacia la puerta
  const pawHints = [];
  for (let i = 0; i < cells.length; i += Math.max(8, Math.floor(cells.length / 10))) {
    const c = cells[i];
    if (manhattan(c, spawn) > 1) pawHints.push([c.gx, c.gz]);
  }

  return {
    index: spec.index,
    number: spec.number,
    biome: spec.biome || 'garden',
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
    chests,
    secretChest,
    backpack,
    magicProps,
    decorations,
    fountain,
    letters,
    enemies,
    lanterns,
    pawHints,
  };
}

export function createCampaignLevels(runSeed = generateRunSeed()) {
  const seed = (Number(runSeed) >>> 0) || 1337;
  const campaignRng = mulberry32(seed ^ 0x9e3779b9);
  // La ÚNICA mochila del juego aparece aleatoriamente en el Mapa 1 (index 0) o Mapa 2 (index 1)
  const backpackLevelIndex = campaignRng() < 0.5 ? 0 : 1;
  const levels = LEVEL_SPECS.map((spec) =>
    buildLevelData(spec, {
      runSeed: seed,
      includeBackpack: spec.index === backpackLevelIndex,
    })
  );
  return { runSeed: seed, backpackLevelIndex, levels };
}

export const LEVELS_DATA = createCampaignLevels(424242).levels;

export function getLevelData(levelIndex = 0, levels = LEVELS_DATA) {
  const clamped = Math.max(0, Math.min(levels.length - 1, levelIndex));
  return levels[clamped];
}
