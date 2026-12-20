import { TILE_SIZE, TILE_TYPES } from '../data/mapData.js';
import { createEnemyInstance } from '../data/enemiesData.js';
import { getEquipmentForLevel, getScammerRareReward } from '../data/equipmentData.js';
import {
  BIOME_META,
  createCampaignLevels,
  generateRunSeed,
  getLevelData,
  TOTAL_LEVELS,
} from '../data/levelsData.js';

export class WorldModel {
  constructor(bus, { runSeed = null } = {}) {
    this.bus = bus;
    this.tileSize = TILE_SIZE;
    this.runSeed = 0;
    this.backpackLevelIndex = 0;
    this.backpackCollected = false;
    this.ak47Collected = false;
    this.levels = [];
    this.levelIndex = 0;
    this.levelData = null;
    this.biome = 'garden';
    this.biomeMap = [];
    this.size = 0;
    this.map = [];
    this.visited = [];
    this.objects = [];
    this.projectiles = [];
    this._nextProjectileId = 1;
    this.doorCoords = { gx: 0, gz: 0 };
    this.goalCoords = { gx: 0, gz: 0 };
    this.spawn = { gx: 1, gz: 1, yaw: -Math.PI / 2 };
    this.theme = null;
    this.lanterns = [];
    this.pawHints = [];
    this.isFinalLevel = false;
    this.reset({ runSeed });
  }

  get levelNumber() {
    return this.levelIndex + 1;
  }

  get totalLevels() {
    return TOTAL_LEVELS;
  }

  get levelName() {
    return this.levelData?.name || 'Jardín Nocturno';
  }

  get levelSubtitle() {
    return this.levelData?.subtitle || '';
  }

  reset({ runSeed = null } = {}) {
    const campaign = createCampaignLevels(runSeed ?? generateRunSeed());
    this.runSeed = campaign.runSeed;
    this.backpackLevelIndex = campaign.backpackLevelIndex;
    this.backpackCollected = false;
    this.ak47Collected = false;
    this.levels = campaign.levels;
    this.loadLevel(0);
  }

  loadLevel(levelIndex = 0) {
    const data = getLevelData(levelIndex, this.levels);
    this.levelIndex = data.index;
    this.levelData = data;
    this.biome = data.biome || 'garden';
    this.biomeMap = data.biomeMap ? data.biomeMap.map((r) => [...r]) : [];
    this.size = data.size;
    this.map = data.map.map((row) => [...row]);
    this.visited = Array.from({ length: this.size }, () => Array(this.size).fill(false));
    this.doorCoords = { ...data.doorCoords };
    this.goalCoords = { ...data.goalCoords };
    this.spawn = { ...data.spawn };
    this.theme = { ...data.theme };
    this.lanterns = data.lanterns.map(([x, z]) => [x, z]);
    this.pawHints = data.pawHints.map(([x, z]) => [x, z]);
    this.decorations = (data.decorations || []).map((d) => ({ ...d }));
    this.isFinalLevel = Boolean(data.isFinalLevel);
    this.projectiles = [];

    const entities = [
      ...data.cookingStations.map((s) => ({ ...s })),
      ...(data.specialOven ? [{ ...data.specialOven }] : []),
      ...data.letters.map((l) => ({ ...l, collected: false })),
      ...data.chests.map((c) => ({ ...c, opened: false })),
      ...(data.secretChest ? [{ ...data.secretChest, sealed: true, opened: false }] : []),
      ...(data.backpack && !this.backpackCollected
        ? [{ ...data.backpack, collected: false }]
        : []),
      ...(data.ak47 && !this.ak47Collected ? [{ ...data.ak47, collected: false }] : []),
      ...(data.monkey
        ? [
            {
              ...data.monkey,
              yaw: 0,
              throwCooldown: 0.9,
              throwAnim: 0,
              announced: false,
              hitsLanded: 0,
              fleeing: false,
              fleeTimer: 0,
              fleeDirX: 0,
              fleeDirZ: 0,
              dirX: 0,
              dirZ: 0,
              moveTimer: 0,
              collected: false,
            },
          ]
        : []),
      ...(data.litterbox ? [{ ...data.litterbox }] : []),
      ...(data.merchantCat
        ? [
            {
              ...data.merchantCat,
              inventory: [...(data.merchantCat.inventory || [])],
              recipeInventory: [...(data.merchantCat.recipeInventory || [])],
              yaw: 0,
              dirX: 0,
              dirZ: 0,
              moveTimer: 0,
              pauseTimer: 0.4,
            },
          ]
        : []),
      ...(data.crazyCat
        ? [
            {
              ...data.crazyCat,
              yaw: 0,
              dirX: 1,
              dirZ: 0,
              moveTimer: 0,
              dropsLeft: 2,
              dropCooldown: 3.0,
            },
          ]
        : []),
      ...(data.equipmentPickups || []).map((eq) => ({ ...eq, collected: false })),
      ...(data.scammerCat
        ? [
            {
              ...data.scammerCat,
              yaw: 0,
              fleeing: false,
              fleeTimer: 0,
              fleeDirX: 0,
              fleeDirZ: 0,
              collected: false,
            },
          ]
        : []),
      ...(data.addictCat
        ? [
            {
              ...data.addictCat,
              yaw: 0,
              resolved: false,
              collected: false,
              cooldown: 0,
            },
          ]
        : []),
      ...(data.spices || []).map((sp) => ({ ...sp, collected: false })),
      ...(data.magicProps || []).map((p) => ({ ...p })),
      { ...data.fountain },
      ...data.enemies.map((e, idx) => ({
        ...e,
        quotes: [...e.quotes],
        defeated: false,
        fleeCooldown: 0,
        yaw: (idx * 1.7) % (Math.PI * 2),
        dirX: 0,
        dirZ: 0,
        moveTimer: 0,
        pauseTimer: 0.3 + (idx % 4) * 0.35,
        walkPhase: idx * 0.9,
        isMoving: false,
        roamSpeed: (1.65 + data.index * 0.14) * (e.key === 'gata_salvaje' ? 1.18 : 1),
        isRelentlessHunter: Boolean(e.isRelentlessHunter || e.key === 'gata_salvaje'),
        lockedChase: false,
        pathTimer: 0,
        pathTargetX: null,
        pathTargetZ: null,
        aiState: 'patrol',
        alertTimer: 0,
        distractTimer: 0,
        distractX: 0,
        distractZ: 0,
      })),
      this.isFinalLevel
        ? { id: 'sadcat-main', type: 'sadcat', gx: data.goalCoords.gx, gz: data.goalCoords.gz }
        : {
            id: `portal-l${data.number}`,
            type: 'portal',
            gx: data.goalCoords.gx,
            gz: data.goalCoords.gz,
            nextLevelNumber: data.number + 1,
          },
    ];

    this.objects = entities.map((obj) => ({
      ...obj,
      wx: obj.gx * this.tileSize,
      wz: obj.gz * this.tileSize,
    }));

    this.bus?.emit('world:reset', this);
    return data;
  }

  hasNextLevel() {
    return this.levelIndex < TOTAL_LEVELS - 1;
  }

  advanceToNextLevel() {
    if (!this.hasNextLevel()) return null;
    return this.loadLevel(this.levelIndex + 1);
  }

  isStageGuardianDefeated() {
    const guardian = this.objects.find((o) => o.type === 'enemy' && (o.isGuardian || o.isFinalBoss));
    return !guardian || Boolean(guardian.defeated);
  }

  getExploredPercentage() {
    let totalFloor = 0;
    let visitedFloor = 0;
    for (let z = 0; z < this.size; z++) {
      for (let x = 0; x < this.size; x++) {
        if (this.map[z][x] === TILE_TYPES.FLOOR) {
          totalFloor++;
          if (this.visited[z][x]) visitedFloor++;
        }
      }
    }
    return totalFloor > 0 ? Math.round((visitedFloor / totalFloor) * 100) : 0;
  }

  getBiomeAtTile(gx, gz) {
    if (
      this.biomeMap &&
      gz >= 0 &&
      gz < this.biomeMap.length &&
      gx >= 0 &&
      gx < this.biomeMap[gz].length
    ) {
      return this.biomeMap[gz][gx];
    }
    return this.biome || 'garden';
  }

  getBiomeAt(wx, wz) {
    const gx = Math.max(0, Math.min(this.size - 1, Math.round(wx / this.tileSize)));
    const gz = Math.max(0, Math.min(this.size - 1, Math.round(wz / this.tileSize)));
    const key = this.getBiomeAtTile(gx, gz);
    return BIOME_META[key] || BIOME_META.garden;
  }

  isSolid(gx, gz) {
    if (gx < 0 || gx >= this.size || gz < 0 || gz >= this.size) return true;
    const tile = this.map[gz][gx];
    return (
      tile === TILE_TYPES.STONE_WALL ||
      tile === TILE_TYPES.HEDGE_WALL ||
      tile === TILE_TYPES.SANCTUARY_DOOR
    );
  }

  collidesAt(nx, nz, radius = 0.62) {
    const inv = 1 / this.tileSize;
    return (
      this.isSolid(Math.round((nx - radius) * inv), Math.round((nz - radius) * inv)) ||
      this.isSolid(Math.round((nx + radius) * inv), Math.round((nz - radius) * inv)) ||
      this.isSolid(Math.round((nx - radius) * inv), Math.round((nz + radius) * inv)) ||
      this.isSolid(Math.round((nx + radius) * inv), Math.round((nz + radius) * inv))
    );
  }

  revealAt(wx, wz, radius = 1) {
    const gx = Math.round(wx / this.tileSize);
    const gz = Math.round(wz / this.tileSize);
    for (let dz = -radius; dz <= radius; dz++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = gx + dx;
        const nz = gz + dz;
        if (nx >= 0 && nx < this.size && nz >= 0 && nz < this.size) {
          this.visited[nz][nx] = true;
        }
      }
    }
  }

  activateMagicProp(id) {
    const obj = this.objects.find((o) => o.id === id);
    if (!obj) return null;
    if (obj.type === 'crystal' && !obj.activated) {
      obj.activated = true;
      this.revealAt(obj.wx, obj.wz, 2);
      this.bus?.emit('world:magicActivated', { id, object: obj });
      return obj;
    }
    if (obj.type === 'brazier' && !obj.lit) {
      obj.lit = true;
      this.revealAt(obj.wx, obj.wz, 2);
      this.bus?.emit('world:magicActivated', { id, object: obj });
      return obj;
    }
    if (obj.type === 'rune_switch' && !obj.pressed) {
      obj.pressed = true;
      const keyChest = this.objects.find((o) => o.type === 'chest' && o.reward === 'key' && !o.opened);
      if (keyChest) {
        this.revealAt(keyChest.wx, keyChest.wz, 1);
      } else {
        this.revealAt(this.goalCoords.gx * this.tileSize, this.goalCoords.gz * this.tileSize, 1);
      }

      // Si todos los Botones Rúnicos del mapa fueron presionados, se rompe el sello del Cofre Secreto
      const switches = this.objects.filter((o) => o.type === 'rune_switch');
      const allPressed = switches.length > 0 && switches.every((s) => s.pressed);
      let unlockedSecret = null;
      if (allPressed) {
        const secret = this.objects.find((o) => o.type === 'secret_chest' && o.sealed);
        if (secret) {
          secret.sealed = false;
          this.revealAt(secret.wx, secret.wz, 1);
          unlockedSecret = secret;
          this.bus?.emit('world:secretUnlocked', { id: secret.id, object: secret });
        }
      }

      this.bus?.emit('world:magicActivated', { id, object: obj, unlockedSecret });
      return { ...obj, unlockedSecret };
    }
    return null;
  }

  getObjectById(id) {
    if (id === 'sanctuary-door') {
      return this.isDoorClosed()
        ? {
            id: 'sanctuary-door',
            type: 'door',
            isFinalLevel: this.isFinalLevel,
            wx: this.doorCoords.gx * this.tileSize,
            wz: this.doorCoords.gz * this.tileSize,
          }
        : null;
    }
    return this.objects.find((o) => o.id === id) || null;
  }

  isDoorClosed() {
    return this.map[this.doorCoords.gz][this.doorCoords.gx] === TILE_TYPES.SANCTUARY_DOOR;
  }

  openSanctuaryDoor() {
    if (!this.isDoorClosed()) return false;
    this.map[this.doorCoords.gz][this.doorCoords.gx] = TILE_TYPES.FLOOR;
    this.bus?.emit('world:doorOpened');
    return true;
  }

  markObjectRemoved(id) {
    const obj = this.objects.find((o) => o.id === id);
    if (!obj) return;
    if (obj.type === 'chest' || obj.type === 'secret_chest') obj.opened = true;
    if (obj.type === 'letter' || obj.type === 'spice') obj.collected = true;
    if (obj.type === 'backpack') {
      obj.collected = true;
      this.backpackCollected = true;
    }
    if (obj.type === 'ak47') {
      obj.collected = true;
      this.ak47Collected = true;
    }
    if (obj.type === 'enemy') obj.defeated = true;
    this.bus?.emit('world:objectRemoved', { id, object: obj });
  }

  setEnemyFleeCooldown(id, seconds = 1.8) {
    const enemy = this.objects.find((o) => o.id === id);
    if (enemy) {
      enemy.fleeCooldown = seconds;
      enemy.lockedChase = false;
      enemy.aiState = 'patrol';
      enemy.pathTargetX = null;
      enemy.pathTargetZ = null;
    }
  }

  tickCooldowns(dt) {
    for (const obj of this.objects) {
      if (obj.type === 'enemy' && obj.fleeCooldown > 0) {
        obj.fleeCooldown = Math.max(0, obj.fleeCooldown - dt);
      }
    }
  }

  pickRandomOpenDirection(obj, rng = Math.random) {
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [0.707, 0.707],
      [-0.707, 0.707],
      [0.707, -0.707],
      [-0.707, -0.707],
    ];
    const probeDist = 1.45;
    const valid = [];
    for (const [dx, dz] of dirs) {
      const tx = obj.wx + dx * probeDist;
      const tz = obj.wz + dz * probeDist;
      if (!this.collidesAt(tx, tz, 0.55) && !this.isInsideExitChamber(tx, tz)) {
        valid.push([dx, dz]);
      }
    }
    if (valid.length === 0) return [0, 0];

    // Preferir no dar media vuelta inmediata si hay otras opciones
    const nonReverse = valid.filter(([dx, dz]) => dx * obj.dirX + dz * obj.dirZ > -0.6);
    const pool = nonReverse.length > 0 ? nonReverse : valid;
    return pool[Math.floor(rng() * pool.length)];
  }

  isInsideExitChamber(wx, wz) {
    const gx = wx / this.tileSize;
    const gz = wz / this.tileSize;
    return gx >= this.doorCoords.gx - 0.45 && gz >= this.doorCoords.gz - 2.4;
  }

  hasLineOfSight(ax, az, bx, bz) {
    const dist = Math.hypot(bx - ax, bz - az);
    const steps = Math.max(2, Math.ceil(dist / 1.1));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sx = ax + (bx - ax) * t;
      const sz = az + (bz - az) * t;
      if (this.isSolid(Math.round(sx / this.tileSize), Math.round(sz / this.tileSize))) {
        return false;
      }
    }
    return true;
  }

  /**
   * BFS ligero sobre las casillas transitables del laberinto para que las Gatas Salvajes
   * puedan rodear esquinas y perseguir a Susana sin perderla de vista.
   */
  getNextStepToward(fromGx, fromGz, toGx, toGz) {
    if (fromGx === toGx && fromGz === toGz) return null;
    const size = this.size;
    if (
      fromGx < 0 ||
      fromGx >= size ||
      fromGz < 0 ||
      fromGz >= size ||
      toGx < 0 ||
      toGx >= size ||
      toGz < 0 ||
      toGz >= size
    ) {
      return null;
    }

    const visited = new Uint8Array(size * size);
    const queue = [];
    let head = 0;
    visited[fromGz * size + fromGx] = 1;

    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    for (const [dx, dz] of dirs) {
      const nx = fromGx + dx;
      const nz = fromGz + dz;
      if (nx < 0 || nx >= size || nz < 0 || nz >= size) continue;
      if (this.isSolid(nx, nz)) continue;
      if (this.isInsideExitChamber(nx * this.tileSize, nz * this.tileSize)) continue;
      if (nx === toGx && nz === toGz) return { gx: nx, gz: nz };
      visited[nz * size + nx] = 1;
      queue.push([nx, nz, nx, nz]);
    }

    while (head < queue.length) {
      const [cx, cz, firstX, firstZ] = queue[head++];
      for (const [dx, dz] of dirs) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (nx < 0 || nx >= size || nz < 0 || nz >= size) continue;
        const idx = nz * size + nx;
        if (visited[idx]) continue;
        if (this.isSolid(nx, nz)) continue;
        if (this.isInsideExitChamber(nx * this.tileSize, nz * this.tileSize)) continue;
        if (nx === toGx && nz === toGz) {
          return { gx: firstX, gz: firstZ };
        }
        visited[idx] = 1;
        queue.push([nx, nz, firstX, firstZ]);
      }
    }

    return null;
  }

  /**
   * Eco del Maullido (F): revela objetos cercanos en el mapa, distrae enemigos cercanos
   * y resuena cristales a distancia si estás en Caverna de Amatista.
   */
  triggerMeowSonar(px, pz) {
    this.revealAt(px, pz, 2);
    let revealedCount = 0;
    let distractedCount = 0;
    const resonatedCrystals = [];
    const curBiome = this.getBiomeAt(px, pz)?.key;

    for (const obj of this.objects) {
      if (obj.opened || obj.collected || obj.defeated) continue;
      const dist = Math.hypot(obj.wx - px, obj.wz - pz);

      if (
        (obj.type === 'chest' ||
          obj.type === 'secret_chest' ||
          obj.type === 'rune_switch' ||
          obj.type === 'spice' ||
          obj.type === 'ak47' ||
          obj.type === 'backpack') &&
        dist < 22
      ) {
        this.visited[obj.gz][obj.gx] = true;
        revealedCount += 1;
      }

      if (obj.type === 'enemy' && !obj.isGuardian && !obj.isFinalBoss && dist < 13.5) {
        obj.aiState = 'distracted';
        obj.lockedChase = false;
        obj.pathTargetX = null;
        obj.pathTargetZ = null;
        obj.distractTimer = 3.6;
        obj.distractX = px;
        obj.distractZ = pz;
        obj.alertTimer = 0;
        distractedCount += 1;
      }

      if (curBiome === 'crystal_cavern' && obj.type === 'crystal' && !obj.activated && dist < 13) {
        const res = this.activateMagicProp(obj.id);
        if (res) resonatedCrystals.push(res);
      }
    }

    // Encontrar objetivo prioritario para el rastro visual de estrellas 3D
    const keyChest = this.objects.find((o) => o.type === 'chest' && o.reward === 'key' && !o.opened);
    const guideTarget = keyChest
      ? { x: keyChest.wx, z: keyChest.wz }
      : { x: this.goalCoords.gx * this.tileSize, z: this.goalCoords.gz * this.tileSize };

    return { revealedCount, distractedCount, resonatedCrystals, guideTarget };
  }

  updateEnemies(dt, player, rng = Math.random) {
    if (!dt || dt <= 0) return [];
    const newlyAlerted = [];
    const curBiomeKey = player ? this.getBiomeAt(player.x, player.z)?.key : 'garden';
    const biomeVisionMult = curBiomeKey === 'mist' ? 0.65 : curBiomeKey === 'eclipse' ? 1.15 : 1.0;

    for (const obj of this.objects) {
      if (obj.type !== 'enemy' || obj.defeated) continue;

      // Los guardianes y jefe final cuidan su cámara sellada
      if (obj.isGuardian || obj.isFinalBoss) {
        obj.isMoving = false;
        obj.aiState = 'patrol';
        if (player) {
          obj.yaw = Math.atan2(player.x - obj.wx, player.z - obj.wz);
        }
        continue;
      }

      if ((obj.fleeCooldown || 0) > 0) {
        obj.isMoving = false;
        obj.aiState = 'patrol';
        continue;
      }

      let chased = false;
      let distracted = false;

      if ((obj.distractTimer || 0) > 0) {
        obj.distractTimer = Math.max(0, obj.distractTimer - dt);
        if (obj.distractTimer > 0) {
          distracted = true;
          obj.aiState = 'distracted';
          const dxD = obj.distractX - obj.wx;
          const dzD = obj.distractZ - obj.wz;
          const distD = Math.hypot(dxD, dzD);
          if (distD > 1.4) {
            obj.dirX = dxD / distD;
            obj.dirZ = dzD / distD;
            obj.pauseTimer = 0;
          } else {
            obj.isMoving = false;
            continue;
          }
        } else {
          obj.aiState = 'patrol';
        }
      }

      // Detección por cono de visión + sigilo (agachado reduce radio a la mitad)
      if (!distracted && player) {
        const dxP = player.x - obj.wx;
        const dzP = player.z - obj.wz;
        const distP = Math.hypot(dxP, dzP);
        const crouching = Boolean(player.isCrouching);
        const baseRange = obj.isRelentlessHunter ? 8.8 : 7.4;
        const visionRange = baseRange * biomeVisionMult * (crouching ? 0.54 : 1.0);
        const senseRange = obj.isRelentlessHunter
          ? crouching
            ? 1.65
            : 2.8
          : crouching
            ? 1.35
            : 2.35;

        let seesPlayer = false;
        if (distP < visionRange && distP > 0.6) {
          const toX = dxP / distP;
          const toZ = dzP / distP;
          const faceX = Math.sin(obj.yaw || 0);
          const faceZ = Math.cos(obj.yaw || 0);
          const dot = toX * faceX + toZ * faceZ;
          const coneThreshold = obj.isRelentlessHunter ? 0.22 : 0.32;
          const inCone = dot > coneThreshold || distP < senseRange;
          if (inCone && this.hasLineOfSight(obj.wx, obj.wz, player.x, player.z)) {
            seesPlayer = true;
          }
        }

        if (seesPlayer) {
          const nx = dxP / distP;
          const nz = dzP / distP;
          obj.yaw = Math.atan2(nx, nz);

          if (obj.isRelentlessHunter) {
            obj.lockedChase = true;
          }

          if (obj.aiState === 'patrol') {
            obj.aiState = 'alert';
            obj.alertTimer = obj.isRelentlessHunter ? 0.28 : 0.42;
            obj.isMoving = false;
            newlyAlerted.push(obj);
            continue;
          }

          if (obj.aiState === 'alert') {
            obj.alertTimer = Math.max(0, (obj.alertTimer || 0) - dt);
            obj.isMoving = false;
            if (obj.alertTimer <= 0) {
              obj.aiState = 'chase';
            } else {
              continue;
            }
          }

          const probeX = obj.wx + nx * 1.1;
          const probeZ = obj.wz + nz * 1.1;
          if (!this.collidesAt(probeX, probeZ, 0.52) && !this.isInsideExitChamber(probeX, probeZ)) {
            obj.dirX = nx;
            obj.dirZ = nz;
            obj.pauseTimer = 0;
            obj.moveTimer = Math.max(obj.moveTimer, 0.45);
            obj.pathTargetX = null;
            obj.pathTargetZ = null;
            chased = true;
          }
        } else if (obj.isRelentlessHunter && obj.lockedChase) {
          // Gata Salvaje: una vez que te vio, te persigue sin descanso por todo el laberinto hasta batallar
          if (obj.aiState === 'alert') {
            obj.alertTimer = Math.max(0, (obj.alertTimer || 0) - dt);
            obj.isMoving = false;
            if (obj.alertTimer <= 0) {
              obj.aiState = 'chase';
            } else {
              continue;
            }
          } else {
            obj.aiState = 'chase';
          }
        } else if (obj.aiState === 'alert' || obj.aiState === 'chase') {
          obj.aiState = 'patrol';
          obj.alertTimer = 0;
        }

        // Navegación inteligente por pasillos cuando una Gata Salvaje persigue alrededor de esquinas
        if (!chased && obj.isRelentlessHunter && obj.lockedChase && obj.aiState === 'chase') {
          obj.pathTimer = Math.max(0, (obj.pathTimer || 0) - dt);
          const distToWaypoint =
            obj.pathTargetX !== null && obj.pathTargetZ !== null
              ? Math.hypot(obj.pathTargetX - obj.wx, obj.pathTargetZ - obj.wz)
              : 0;

          if (obj.pathTimer <= 0 || obj.pathTargetX === null || distToWaypoint < 0.65) {
            const curGx = Math.max(1, Math.min(this.size - 2, Math.round(obj.wx / this.tileSize)));
            const curGz = Math.max(1, Math.min(this.size - 2, Math.round(obj.wz / this.tileSize)));
            const pGx = Math.max(1, Math.min(this.size - 2, Math.round(player.x / this.tileSize)));
            const pGz = Math.max(1, Math.min(this.size - 2, Math.round(player.z / this.tileSize)));
            const step = this.getNextStepToward(curGx, curGz, pGx, pGz);
            if (step) {
              obj.pathTargetX = step.gx * this.tileSize;
              obj.pathTargetZ = step.gz * this.tileSize;
            } else {
              obj.pathTargetX = player.x;
              obj.pathTargetZ = player.z;
            }
            obj.pathTimer = 0.22;
          }

          const tdx = obj.pathTargetX - obj.wx;
          const tdz = obj.pathTargetZ - obj.wz;
          const tdist = Math.hypot(tdx, tdz);
          if (tdist > 0.05) {
            obj.dirX = tdx / tdist;
            obj.dirZ = tdz / tdist;
            obj.pauseTimer = 0;
            obj.moveTimer = Math.max(obj.moveTimer, 0.5);
            chased = true;
          }
        }
      }

      if (!chased && !distracted && obj.pauseTimer > 0) {
        obj.pauseTimer = Math.max(0, obj.pauseTimer - dt);
        obj.isMoving = false;
        if (obj.pauseTimer <= 0) {
          const [dx, dz] = this.pickRandomOpenDirection(obj, rng);
          obj.dirX = dx;
          obj.dirZ = dz;
          obj.moveTimer = 1.5 + rng() * 2.5;
        }
        continue;
      }

      if (!chased && !distracted && (obj.moveTimer <= 0 || (obj.dirX === 0 && obj.dirZ === 0))) {
        if (rng() < 0.35) {
          obj.pauseTimer = 0.55 + rng() * 1.1;
          obj.isMoving = false;
          continue;
        }
        const [dx, dz] = this.pickRandomOpenDirection(obj, rng);
        obj.dirX = dx;
        obj.dirZ = dz;
        obj.moveTimer = 1.6 + rng() * 2.6;
      }

      const speedMult =
        obj.isRelentlessHunter && obj.lockedChase && chased
          ? 1.46
          : chased
            ? 1.26
            : distracted
              ? 0.78
              : 1.0;
      const speed = (obj.roamSpeed || 1.7) * speedMult;
      const stepX = obj.dirX * speed * dt;
      const stepZ = obj.dirZ * speed * dt;

      let movedX = 0;
      let movedZ = 0;

      const candX = obj.wx + stepX;
      if (!this.collidesAt(candX, obj.wz, 0.55) && !this.isInsideExitChamber(candX, obj.wz)) {
        obj.wx = candX;
        movedX = stepX;
      }

      const candZ = obj.wz + stepZ;
      if (!this.collidesAt(obj.wx, candZ, 0.55) && !this.isInsideExitChamber(obj.wx, candZ)) {
        obj.wz = candZ;
        movedZ = stepZ;
      }

      const movedDist = Math.hypot(movedX, movedZ);
      if (movedDist > 0.002) {
        obj.isMoving = true;
        obj.walkPhase = (obj.walkPhase || 0) + dt * (obj.lockedChase ? 12.2 : chased ? 9.6 : 6.8);
        obj.yaw = Math.atan2(movedX, movedZ);
        obj.gx = Math.max(1, Math.min(this.size - 2, Math.round(obj.wx / this.tileSize)));
        obj.gz = Math.max(1, Math.min(this.size - 2, Math.round(obj.wz / this.tileSize)));
        obj.moveTimer = Math.max(0, obj.moveTimer - dt);
      } else {
        obj.isMoving = false;
        if (obj.isRelentlessHunter && obj.lockedChase) {
          obj.pathTimer = 0;
          obj.pathTargetX = null;
          obj.pathTargetZ = null;
        } else {
          const [dx, dz] = this.pickRandomOpenDirection(obj, rng);
          obj.dirX = dx;
          obj.dirZ = dz;
          obj.pauseTimer = 0.3 + rng() * 0.5;
        }
      }
    }

    return newlyAlerted;
  }

  /**
   * Actualiza a los Monos Traviesos del mapa y sus bolitas de popó voladoras.
   * Al impactar a Susana no inicia combate: solo la ralentiza y la envenena temporalmente.
   */
  updateMonkeysAndProjectiles(dt, player, rng = Math.random) {
    if (!dt || dt <= 0) return { thrownBy: [], hitPlayer: false, fledMonkeys: [] };
    const thrownBy = [];
    const fledMonkeys = [];
    let hitPlayer = false;

    for (const obj of this.objects) {
      if (obj.type !== 'monkey' || obj.collected) continue;

      // Si el mono ya acertó 2 veces, sale disparado a velocidad inalcanzable y desaparece
      if (obj.fleeing) {
        obj.fleeTimer = (obj.fleeTimer || 0) - dt;
        const fleeSpd = 15.2;
        const nx = obj.wx + (obj.fleeDirX || 1) * fleeSpd * dt;
        const nz = obj.wz + (obj.fleeDirZ || 0) * fleeSpd * dt;
        if (!this.collidesAt(nx, obj.wz, 0.38)) obj.wx = nx;
        else obj.fleeDirX = -(obj.fleeDirX || 1);
        if (!this.collidesAt(obj.wx, nz, 0.38)) obj.wz = nz;
        else obj.fleeDirZ = -(obj.fleeDirZ || 1);
        obj.yaw = Math.atan2(obj.fleeDirX || 1, obj.fleeDirZ || 0);
        if (obj.fleeTimer <= 0) {
          obj.fleeing = false;
          obj.collected = true;
          this.bus?.emit('world:objectRemoved', { id: obj.id, object: obj });
        }
        continue;
      }

      if ((obj.throwAnim || 0) > 0) {
        obj.throwAnim = Math.max(0, obj.throwAnim - dt);
      }
      if ((obj.throwCooldown || 0) > 0) {
        obj.throwCooldown = Math.max(0, obj.throwCooldown - dt);
      }
      if (!player) continue;

      const dx = player.x - obj.wx;
      const dz = player.z - obj.wz;
      const dist = Math.hypot(dx, dz);

      if (dist < 14.5 && dist > 0.45 && this.hasLineOfSight(obj.wx, obj.wz, player.x, player.z)) {
        // El mono se mueve/esquiva lateralmente mientras lanza bolitas de popó
        obj.moveTimer = (obj.moveTimer || 0) - dt;
        if (obj.moveTimer <= 0) {
          obj.moveTimer = 0.65 + rng() * 0.75;
          const perpSign = rng() < 0.5 ? -1 : 1;
          const awayWeight = dist < 4.5 ? -0.65 : dist > 10 ? 0.3 : 0;
          const rx = (-dz / dist) * perpSign + (dx / dist) * awayWeight;
          const rz = (dx / dist) * perpSign + (dz / dist) * awayWeight;
          const rLen = Math.max(0.01, Math.hypot(rx, rz));
          obj.dirX = rx / rLen;
          obj.dirZ = rz / rLen;
        }
        const moveSpd = 3.6;
        const mx = obj.wx + (obj.dirX || 0) * moveSpd * dt;
        const mz = obj.wz + (obj.dirZ || 0) * moveSpd * dt;
        if (!this.collidesAt(mx, obj.wz, 0.42)) obj.wx = mx;
        else obj.dirX = -(obj.dirX || 0);
        if (!this.collidesAt(obj.wx, mz, 0.42)) obj.wz = mz;
        else obj.dirZ = -(obj.dirZ || 0);

        const aimDx = player.x - obj.wx;
        const aimDz = player.z - obj.wz;
        const aimDist = Math.max(0.01, Math.hypot(aimDx, aimDz));
        obj.yaw = Math.atan2(aimDx, aimDz);
        if (obj.throwCooldown <= 0 && aimDist < 13.0) {
          const speed = 11.2;
          const tof = Math.max(0.2, Math.min(1.25, aimDist / speed));
          const vy = 0.5 * 5.8 * tof + 0.12;
          const nx = aimDx / aimDist;
          const nz = aimDz / aimDist;

          this.projectiles.push({
            id: `poop-${this._nextProjectileId++}`,
            monkeyId: obj.id,
            type: 'poop_ball',
            x: obj.wx + nx * 0.45,
            y: 1.38,
            z: obj.wz + nz * 0.45,
            vx: nx * speed,
            vy,
            vz: nz * speed,
            life: 2.6,
            spin: 0,
          });
          obj.throwCooldown = 1.15 + rng() * 0.55;
          obj.throwAnim = 0.42;
          thrownBy.push(obj);
        }
      }
    }

    const isDashing = (player?.dashActiveTimer || 0) > 0;
    const remaining = [];
    for (const p of this.projectiles) {
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.vy -= 5.8 * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.spin = (p.spin || 0) + dt * 15;

      if (p.life <= 0 || p.y <= 0.14) continue;

      if (
        player &&
        !isDashing &&
        Math.hypot(p.x - player.x, p.z - player.z) < 0.92 &&
        p.y < 2.1
      ) {
        hitPlayer = true;
        // Contar impactos del mono: al lograr 2 impactos huye a velocidad inalcanzable y desaparece
        const shooter = p.monkeyId ? this.getObjectById(p.monkeyId) : null;
        if (shooter && shooter.type === 'monkey' && !shooter.fleeing && !shooter.collected) {
          shooter.hitsLanded = (shooter.hitsLanded || 0) + 1;
          if (shooter.hitsLanded >= 2) {
            shooter.fleeing = true;
            shooter.fleeTimer = 2.4;
            const fdx = shooter.wx - player.x;
            const fdz = shooter.wz - player.z;
            const fd = Math.max(0.01, Math.hypot(fdx, fdz));
            shooter.fleeDirX = fdx / fd;
            shooter.fleeDirZ = fdz / fd;
            fledMonkeys.push(shooter);
          }
        }
        continue;
      }

      if (this.isSolid(Math.round(p.x / this.tileSize), Math.round(p.z / this.tileSize))) {
        continue;
      }

      remaining.push(p);
    }
    this.projectiles = remaining;

    return { thrownBy, hitPlayer, fledMonkeys };
  }

  /**
   * Crea una instancia de Jefe Opcional (Gata Mafiosa Luz o Perro Callejero Robinson)
   * escalada al nivel actual (invocada por el evento del Gato Mareado).
   */
  createOptionalBoss(bossKey, nearObj = null) {
    const gx = nearObj?.gx ?? this.spawn.gx;
    const gz = nearObj?.gz ?? this.spawn.gz;
    return createEnemyInstance({
      id: `optional-boss-l${this.levelNumber}-${bossKey}-${Date.now()}`,
      key: bossKey,
      gx,
      gz,
      levelIndex: this.levelIndex,
      isBoss: false,
      isGuardian: false,
      isRoamingBoss: true,
    });
  }

  /**
   * Hace que el Gato Estafador salga corriendo por el pasillo antes de desaparecer.
   */
  triggerScammerFlee(scammerId, playerX, playerZ) {
    const obj = this.getObjectById(scammerId);
    if (!obj || obj.type !== 'scammer_cat') return;
    obj.resolved = true;
    obj.fleeing = true;
    obj.fleeTimer = 2.6;
    const dx = obj.wx - playerX;
    const dz = obj.wz - playerZ;
    const dist = Math.max(0.01, Math.hypot(dx, dz));
    obj.fleeDirX = dx / dist;
    obj.fleeDirZ = dz / dist;
    obj.yaw = Math.atan2(obj.fleeDirX, obj.fleeDirZ);
  }

  /**
   * Busca una casilla segura adyacente para que el Gato Estafador teletransporte a Susana:
   * - kind === 'enemy': cerca de un enemigo activo (trampa)
   * - kind === 'treasure': junto a un cofre sin abrir o la fuente curativa (rara vez)
   */
  findScammerTeleportTarget(kind = 'enemy', rng = Math.random) {
    const pickSafeNeighbor = (gx, gz, preferRing2 = false) => {
      const rings = preferRing2
        ? [
            [
              [2, 0], [-2, 0], [0, 2], [0, -2],
              [1, 1], [1, -1], [-1, 1], [-1, -1],
            ],
            [
              [1, 0], [-1, 0], [0, 1], [0, -1],
            ],
          ]
        : [
            [
              [1, 0], [-1, 0], [0, 1], [0, -1],
              [1, 1], [1, -1], [-1, 1], [-1, -1],
            ],
            [
              [2, 0], [-2, 0], [0, 2], [0, -2],
            ],
          ];
      for (const ring of rings) {
        const valid = [];
        for (const [dx, dz] of ring) {
          const nx = gx + dx;
          const nz = gz + dz;
          if (!this.isSolid(nx, nz)) {
            const wx = nx * this.tileSize;
            const wz = nz * this.tileSize;
            if (!this.collidesAt(wx, wz, 0.55)) {
              valid.push({ gx: nx, gz: nz, x: wx, z: wz });
            }
          }
        }
        if (valid.length > 0) {
          return valid[Math.floor(rng() * valid.length)];
        }
      }
      return null;
    };

    if (kind === 'enemy') {
      const regularEnemies = this.objects.filter(
        (o) => o.type === 'enemy' && !o.defeated && !o.isFinalBoss && !o.isGuardian
      );
      const candidates =
        regularEnemies.length > 0
          ? regularEnemies
          : this.objects.filter((o) => o.type === 'enemy' && !o.defeated);
      if (candidates.length === 0) return null;
      const target = candidates[Math.floor(rng() * candidates.length)];
      const gx = Math.round((target.wx ?? target.gx * this.tileSize) / this.tileSize);
      const gz = Math.round((target.wz ?? target.gz * this.tileSize) / this.tileSize);
      const spot = pickSafeNeighbor(gx, gz, true);
      if (!spot) return null;
      return {
        ...spot,
        kind: 'enemy',
        targetName: target.name || 'enemigos',
        targetType: 'enemy',
      };
    }

    const chests = this.objects.filter(
      (o) => (o.type === 'chest' || (o.type === 'secret_chest' && !o.sealed)) && !o.opened
    );
    const fountains = this.objects.filter((o) => o.type === 'fountain');
    const pool = [...chests, ...fountains];
    if (pool.length === 0) return null;
    const target = pool[Math.floor(rng() * pool.length)];
    const spot = pickSafeNeighbor(target.gx, target.gz, false);
    if (!spot) return null;
    return {
      ...spot,
      kind: 'treasure',
      targetType: target.type,
      targetName: target.type === 'fountain' ? 'la Fuente de los Recuerdos ⛲' : 'un Cofre del Tesoro 🎁',
    };
  }

  /**
   * Resuelve el trato del Gato Estafador:
   * - ~10% (probabilidad baja): te entrega un objeto raro (Raro / Épico / Legendario) de su saco
   * - ~12%: cumple y te teletransporta junto a un cofre o fuente
   * - ~36%: te teletransporta a una trampa cerca de enemigos
   * - ~42%: estafa pura (se queda el pago y huye)
   */
  resolveScammerDeal({ levelIndex = this.levelIndex, ownedEquipment = [], rng = Math.random } = {}) {
    const roll = rng();
    if (roll >= 0.9) {
      const item = getScammerRareReward(levelIndex, rng, ownedEquipment);
      if (item) return { outcome: 'rare_item', item, dest: null };
    }
    if (roll >= 0.78) {
      const dest = this.findScammerTeleportTarget('treasure', rng);
      if (dest) return { outcome: 'treasure', item: null, dest };
    } else if (roll >= 0.42) {
      const dest = this.findScammerTeleportTarget('enemy', rng);
      if (dest) return { outcome: 'enemy', item: null, dest };
    }
    return { outcome: 'scam', item: null, dest: null };
  }

  /**
   * Actualiza los gatos NPC (detección visual y huida del Gato Estafador + cercanía del Gato Mareado).
   */
  updateNpcCats(dt, player, rng = Math.random) {
    if (!dt || dt <= 0) return { triggeredAddict: null, triggeredScammer: null, droppedItems: [] };
    let triggeredAddict = null;
    let triggeredScammer = null;
    const droppedItems = [];

    for (const obj of this.objects) {
      if (obj.collected) continue;

      if (obj.type === 'scammer_cat') {
        if ((obj.cooldown || 0) > 0) obj.cooldown = Math.max(0, obj.cooldown - dt);
        if (obj.fleeing) {
          obj.fleeTimer -= dt;
          const spd = 8.4;
          const nx = obj.wx + obj.fleeDirX * spd * dt;
          const nz = obj.wz + obj.fleeDirZ * spd * dt;
          if (!this.collidesAt(nx, obj.wz, 0.4)) obj.wx = nx;
          else obj.fleeDirX *= -1;
          if (!this.collidesAt(obj.wx, nz, 0.4)) obj.wz = nz;
          else obj.fleeDirZ *= -1;
          obj.yaw = Math.atan2(obj.fleeDirX, obj.fleeDirZ);
          if (obj.fleeTimer <= 0) {
            obj.fleeing = false;
            obj.collected = true;
            this.bus?.emit('world:objectRemoved', { id: obj.id, object: obj });
          }
        } else if (player && !obj.resolved) {
          const dx = player.x - obj.wx;
          const dz = player.z - obj.wz;
          const dist = Math.hypot(dx, dz);
          if (dist < 11) obj.yaw = Math.atan2(dx, dz);
          // Si el Gato Estafador ve a Susana en su línea de visión, la llama para ofrecerle su trato
          if (
            dist < 6.8 &&
            (obj.cooldown || 0) <= 0 &&
            !triggeredScammer &&
            this.hasLineOfSight(obj.wx, obj.wz, player.x, player.z)
          ) {
            obj.cooldown = 6.0;
            triggeredScammer = obj;
          }
        }
      } else if (obj.type === 'addict_cat') {
        if ((obj.cooldown || 0) > 0) obj.cooldown = Math.max(0, obj.cooldown - dt);
        if (player && !obj.resolved) {
          const dx = player.x - obj.wx;
          const dz = player.z - obj.wz;
          const dist = Math.hypot(dx, dz);
          if (dist < 10) obj.yaw = Math.atan2(dx, dz);
          // Al acercarse lo suficiente, el Gato Mareado dispara su evento (o al interactuar con [E])
          if (dist < 3.4 && (obj.cooldown || 0) <= 0 && !triggeredAddict) {
            triggeredAddict = obj;
          }
        }
      } else if (obj.type === 'merchant_cat') {
        // El Gato Mercader deambula tranquilamente por los pasillos (se detiene y mira a Susana al acercarse)
        const dxP = player ? player.x - obj.wx : 999;
        const dzP = player ? player.z - obj.wz : 999;
        const distP = Math.hypot(dxP, dzP);
        if (player && distP < 4.8) {
          obj.yaw = Math.atan2(dxP, dzP);
        } else {
          if ((obj.pauseTimer || 0) > 0) {
            obj.pauseTimer -= dt;
          } else {
            obj.moveTimer = (obj.moveTimer || 0) - dt;
            if (obj.moveTimer <= 0) {
              const dirs = [
                [1, 0], [-1, 0], [0, 1], [0, -1],
              ];
              const open = dirs.filter(([dx, dz]) => {
                const ngx = Math.round(obj.wx / this.tileSize) + dx;
                const ngz = Math.round(obj.wz / this.tileSize) + dz;
                return !this.isSolid(ngx, ngz);
              });
              if (open.length > 0) {
                const pick = open[Math.floor(Math.random() * open.length)];
                obj.dirX = pick[0];
                obj.dirZ = pick[1];
                obj.moveTimer = 1.4 + Math.random() * 1.8;
              } else {
                obj.pauseTimer = 0.8;
              }
            }
            const spd = 2.25;
            const nx = obj.wx + (obj.dirX || 0) * spd * dt;
            const nz = obj.wz + (obj.dirZ || 0) * spd * dt;
            if (!this.collidesAt(nx, obj.wz, 0.45)) obj.wx = nx;
            else obj.moveTimer = 0;
            if (!this.collidesAt(obj.wx, nz, 0.45)) obj.wz = nz;
            else obj.moveTimer = 0;
            if (obj.dirX || obj.dirZ) {
              obj.yaw = Math.atan2(obj.dirX, obj.dirZ);
            }
          }
        }
      } else if (obj.type === 'crazy_cat') {
        // El Gato Loquito corre frenéticamente por los pasillos y a veces deja caer accesorios aleatorios
        obj.moveTimer = (obj.moveTimer || 0) - dt;
        if (obj.moveTimer <= 0) {
          const dirs = [
            [1, 0], [-1, 0], [0, 1], [0, -1],
          ];
          const open = dirs.filter(([dx, dz]) => {
            const ngx = Math.round(obj.wx / this.tileSize) + dx;
            const ngz = Math.round(obj.wz / this.tileSize) + dz;
            return !this.isSolid(ngx, ngz);
          });
          if (open.length > 0) {
            const pick = open[Math.floor(rng() * open.length)];
            obj.dirX = pick[0];
            obj.dirZ = pick[1];
            obj.moveTimer = 0.65 + rng() * 0.95;
          }
        }
        const runSpd = 8.8;
        const nx = obj.wx + (obj.dirX || 1) * runSpd * dt;
        const nz = obj.wz + (obj.dirZ || 0) * runSpd * dt;
        if (!this.collidesAt(nx, obj.wz, 0.4)) obj.wx = nx;
        else obj.moveTimer = 0;
        if (!this.collidesAt(obj.wx, nz, 0.4)) obj.wz = nz;
        else obj.moveTimer = 0;
        if (obj.dirX || obj.dirZ) {
          obj.yaw = Math.atan2(obj.dirX, obj.dirZ);
        }

        // Posibilidad de dejar caer un accesorio/equipo aleatorio al correr
        if ((obj.dropsLeft || 0) > 0) {
          obj.dropCooldown = Math.max(0, (obj.dropCooldown || 0) - dt);
          const nearEnough = !player || Math.hypot(player.x - obj.wx, player.z - obj.wz) < 22;
          if (obj.dropCooldown <= 0 && nearEnough) {
            obj.dropCooldown = 5.5 + rng() * 4.5;
            if (rng() < 0.45) {
              const gx = Math.round(obj.wx / this.tileSize);
              const gz = Math.round(obj.wz / this.tileSize);
              if (!this.isSolid(gx, gz)) {
                const item = getEquipmentForLevel(this.levelIndex, rng, [], { bonusLuck: 0.35 });
                if (item) {
                  obj.dropsLeft -= 1;
                  const dropObj = {
                    id: `crazy-drop-l${this.levelNumber}-${Date.now()}-${Math.floor(rng() * 9999)}`,
                    type: 'equipment',
                    itemId: item.id,
                    name: item.name,
                    rarity: item.rarity,
                    slot: item.slot,
                    gx,
                    gz,
                    wx: gx * this.tileSize,
                    wz: gz * this.tileSize,
                    collected: false,
                  };
                  this.objects.push(dropObj);
                  droppedItems.push({ dropObj, item });
                  this.bus?.emit('world:objectAdded', { object: dropObj });
                }
              }
            }
          }
        }
      }
    }

    return { triggeredAddict, triggeredScammer, droppedItems };
  }

  findNearby(px, pz, rescued = false, player = null) {
    let interactable = null;
    const isDashing = (player?.dashActiveTimer || 0) > 0;

    if (
      this.isDoorClosed() &&
      Math.hypot(px - this.doorCoords.gx * this.tileSize, pz - this.doorCoords.gz * this.tileSize) < 3.2
    ) {
      interactable = {
        id: 'sanctuary-door',
        type: 'door',
        isFinalLevel: this.isFinalLevel,
      };
    }

    for (const obj of this.objects) {
      if (obj.opened || obj.defeated || obj.collected) continue;
      const dist = Math.hypot(px - obj.wx, pz - obj.wz);

      if (obj.type === 'enemy' && !isDashing && dist < 2.2 && (obj.fleeCooldown || 0) <= 0) {
        // Verificar si Susana realizó una Emboscada Felina (por la espalda o mientras el rival estaba distraído)
        let ambush = false;
        if (!obj.isGuardian && !obj.isFinalBoss && dist > 0.05) {
          const toPlayerX = (px - obj.wx) / dist;
          const toPlayerZ = (pz - obj.wz) / dist;
          const faceX = Math.sin(obj.yaw || 0);
          const faceZ = Math.cos(obj.yaw || 0);
          const dot = toPlayerX * faceX + toPlayerZ * faceZ;
          if (dot < -0.15 || obj.aiState === 'distracted' || (Boolean(player?.isCrouching) && dot < 0.25)) {
            ambush = true;
          }
        }
        return { encounterEnemy: obj, ambush, interactable: null };
      }

      const canInteract =
        obj.type === 'cook' ||
        obj.type === 'special_oven' ||
        obj.type === 'chest' ||
        obj.type === 'secret_chest' ||
        obj.type === 'backpack' ||
        obj.type === 'ak47' ||
        obj.type === 'equipment' ||
        obj.type === 'merchant_cat' ||
        obj.type === 'litterbox' ||
        (obj.type === 'scammer_cat' && !obj.resolved && !obj.fleeing) ||
        (obj.type === 'addict_cat' && !obj.resolved) ||
        obj.type === 'letter' ||
        obj.type === 'spice' ||
        obj.type === 'fountain' ||
        obj.type === 'portal' ||
        (obj.type === 'crystal' && !obj.activated) ||
        (obj.type === 'brazier' && !obj.lit) ||
        (obj.type === 'rune_switch' && !obj.pressed) ||
        (obj.type === 'sadcat' && !rescued);

      if (canInteract && dist < 2.95) {
        interactable = obj;
      }
    }

    return { encounterEnemy: null, ambush: false, interactable };
  }

  getDirectionToSadCat(px, pz) {
    const dx = this.goalCoords.gx * this.tileSize - px;
    const dz = this.goalCoords.gz * this.tileSize - pz;
    if (Math.abs(dz) > Math.abs(dx)) {
      return dz > 0 ? 'el sur' : 'el norte';
    }
    return dx > 0 ? 'el este' : 'el oeste';
  }

  getMissionText(player, rescued) {
    if (rescued) return '¡Disfruta el jardín junto a tu Gatote! 💖';

    if (this.isFinalLevel) {
      if (player.bossDefeated) return 'Acércate y abraza a tu Gatote Negro 🖤';
      if (!this.isDoorClosed()) return 'Vence a La Soledad en el Santuario ⚔️';
      if (player.hasKey) return 'Abre la Puerta del Santuario al sureste 🚪';
      return `Nivel ${this.levelNumber}/${TOTAL_LEVELS} · Busca la Llave de la Confianza 🔑`;
    }

    if (!this.isDoorClosed()) {
      return this.isStageGuardianDefeated()
        ? `¡Cruza el Portal al Nivel ${this.levelNumber + 1}! 🌀`
        : 'Vence al Guardián para cruzar el Portal ⚔️';
    }
    if (player.hasKey) return `Abre la Puerta del Nivel ${this.levelNumber} al sureste 🚪`;
    return `Nivel ${this.levelNumber}/${TOTAL_LEVELS} · Busca la Llave 🔑 y avanza`;
  }

  toJSON() {
    return {
      runSeed: this.runSeed,
      levelIndex: this.levelIndex,
      backpackCollected: this.backpackCollected,
      ak47Collected: this.ak47Collected,
      doorOpen: !this.isDoorClosed(),
      visited: this.visited.map((row) => row.map((v) => (v ? 1 : 0))),
      openedChests: this.objects
        .filter((o) => (o.type === 'chest' || o.type === 'secret_chest') && o.opened)
        .map((o) => o.id),
      unlockedSecrets: this.objects
        .filter((o) => o.type === 'secret_chest' && !o.sealed)
        .map((o) => o.id),
      collectedLetters: this.objects
        .filter((o) => o.type === 'letter' && o.collected)
        .map((o) => o.id),
      collectedSpices: this.objects
        .filter((o) => o.type === 'spice' && o.collected)
        .map((o) => o.id),
      defeatedEnemies: this.objects
        .filter((o) => o.type === 'enemy' && o.defeated)
        .map((o) => o.id),
      activatedProps: this.objects
        .filter((o) => o.activated || o.lit || o.pressed)
        .map((o) => o.id),
      resolvedNpcs: this.objects
        .filter((o) => (o.type === 'scammer_cat' || o.type === 'addict_cat') && (o.resolved || o.collected))
        .map((o) => o.id),
    };
  }

  fromJSON(data) {
    const savedSeed = typeof data?.runSeed === 'number' ? data.runSeed : generateRunSeed();
    const campaign = createCampaignLevels(savedSeed);
    this.runSeed = campaign.runSeed;
    this.backpackLevelIndex = campaign.backpackLevelIndex;
    this.backpackCollected = Boolean(data?.backpackCollected);
    this.ak47Collected = Boolean(data?.ak47Collected);
    this.levels = campaign.levels;

    const levelIdx = typeof data?.levelIndex === 'number' ? data.levelIndex : 0;
    this.loadLevel(levelIdx);
    if (!data) return;

    if (data.doorOpen) {
      this.map[this.doorCoords.gz][this.doorCoords.gx] = TILE_TYPES.FLOOR;
    }

    if (
      Array.isArray(data.visited) &&
      data.visited.length === this.size &&
      Array.isArray(data.visited[0]) &&
      data.visited[0].length === this.size
    ) {
      this.visited = data.visited.map((row) => row.map((v) => Boolean(v)));
    }

    const openedSet = new Set(data.openedChests || []);
    const unlockedSecretSet = new Set(data.unlockedSecrets || []);
    const collectedSet = new Set(data.collectedLetters || []);
    const spiceSet = new Set(data.collectedSpices || []);
    const defeatedSet = new Set(data.defeatedEnemies || []);
    const activatedSet = new Set(data.activatedProps || []);
    const resolvedNpcSet = new Set(data.resolvedNpcs || []);

    for (const obj of this.objects) {
      if ((obj.type === 'chest' || obj.type === 'secret_chest') && openedSet.has(obj.id)) {
        obj.opened = true;
      }
      if (obj.type === 'secret_chest' && unlockedSecretSet.has(obj.id)) {
        obj.sealed = false;
      }
      if (obj.type === 'letter' && collectedSet.has(obj.id)) obj.collected = true;
      if (obj.type === 'spice' && spiceSet.has(obj.id)) obj.collected = true;
      if (obj.type === 'backpack' && this.backpackCollected) obj.collected = true;
      if (obj.type === 'ak47' && this.ak47Collected) obj.collected = true;
      if (obj.type === 'enemy' && defeatedSet.has(obj.id)) obj.defeated = true;
      if (obj.type === 'crystal' && activatedSet.has(obj.id)) obj.activated = true;
      if (obj.type === 'brazier' && activatedSet.has(obj.id)) obj.lit = true;
      if (obj.type === 'rune_switch' && activatedSet.has(obj.id)) obj.pressed = true;
      if ((obj.type === 'scammer_cat' || obj.type === 'addict_cat') && resolvedNpcSet.has(obj.id)) {
        obj.resolved = true;
        obj.collected = true;
      }
    }
  }
}
