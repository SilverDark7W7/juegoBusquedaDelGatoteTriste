import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { WorldModel } from '../src/models/WorldModel.js';
import { createCampaignLevels, TOTAL_LEVELS } from '../src/data/levelsData.js';
import { TILE_SIZE, TILE_TYPES } from '../src/data/mapData.js';

function bfsReachable(grid, start, { passThroughDoor = false } = {}) {
  const size = grid.length;
  const seen = new Set();
  const q = [[start.gx, start.gz]];
  seen.add(`${start.gx},${start.gz}`);
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  while (q.length) {
    const [x, z] = q.shift();
    for (const [dx, dz] of dirs) {
      const nx = x + dx;
      const nz = z + dz;
      const key = `${nx},${nz}`;
      if (nx < 0 || nz < 0 || nx >= size || nz >= size || seen.has(key)) continue;
      const tile = grid[nz][nx];
      const passable =
        tile === TILE_TYPES.FLOOR || (passThroughDoor && tile === TILE_TYPES.SANCTUARY_DOOR);
      if (passable) {
        seen.add(key);
        q.push([nx, nz]);
      }
    }
  }
  return seen;
}

describe('WorldModel & 5-Level Random Procedural Campaign', () => {
  it('generates different procedural layouts per runSeed and places EXACTLY ONE backpack in Map 1 or Map 2', () => {
    const runA = createCampaignLevels(111111);
    const runB = createCampaignLevels(987654);

    // Los laberintos cambian entre reinicios/semillas
    expect(JSON.stringify(runA.levels[0].map)).not.toBe(JSON.stringify(runB.levels[0].map));

    for (const run of [runA, runB]) {
      expect(run.levels).toHaveLength(TOTAL_LEVELS);
      expect([0, 1]).toContain(run.backpackLevelIndex);

      const backpacks = run.levels.filter((l) => Boolean(l.backpack));
      expect(backpacks).toHaveLength(1);
      expect(backpacks[0].index).toBe(run.backpackLevelIndex);

      const allEnemyTypes = new Set();
      const allBiomes = new Set();
      const allLayouts = new Set();
      for (let i = 0; i < run.levels.length; i++) {
        const lvl = run.levels[i];
        allLayouts.add(lvl.layoutMode);
        if (i > 0) {
          expect(lvl.size).toBeGreaterThan(run.levels[i - 1].size);
          expect(lvl.enemies.length).toBeGreaterThan(run.levels[i - 1].enemies.length);
        }

        expect(lvl.cookingStations.length).toBeLessThanOrEqual(i < 3 ? 2 : 1);
        if (lvl.cookingStations.length === 2) {
          const [a, b] = lvl.cookingStations;
          expect(Math.hypot(a.gx - b.gx, a.gz - b.gz)).toBeGreaterThanOrEqual(12);
        }

        const biomesInMap = new Set(lvl.biomeMap.flat());
        expect(biomesInMap.size).toBeGreaterThanOrEqual(4);
        biomesInMap.forEach((b) => allBiomes.add(b));

        const beforeDoor = bfsReachable(lvl.map, lvl.spawn, { passThroughDoor: false });
        const afterDoor = bfsReachable(lvl.map, lvl.spawn, { passThroughDoor: true });

        lvl.chests.forEach((c) => expect(beforeDoor.has(`${c.gx},${c.gz}`)).toBe(true));
        if (lvl.backpack) {
          expect(beforeDoor.has(`${lvl.backpack.gx},${lvl.backpack.gz}`)).toBe(true);
        }
        lvl.cookingStations.forEach((s) => expect(beforeDoor.has(`${s.gx},${s.gz}`)).toBe(true));
        lvl.letters.forEach((l) => expect(beforeDoor.has(`${l.gx},${l.gz}`)).toBe(true));
        expect(beforeDoor.has(`${lvl.fountain.gx},${lvl.fountain.gz}`)).toBe(true);
        expect(lvl.litterbox).toBeTruthy();
        expect(beforeDoor.has(`${lvl.litterbox.gx},${lvl.litterbox.gz}`)).toBe(true);
        expect(beforeDoor.has(`${lvl.goalCoords.gx},${lvl.goalCoords.gz}`)).toBe(false);
        expect(afterDoor.has(`${lvl.goalCoords.gx},${lvl.goalCoords.gz}`)).toBe(true);

        lvl.enemies.forEach((e) => {
          allEnemyTypes.add(e.key);
          expect(afterDoor.has(`${e.gx},${e.gz}`)).toBe(true);
          if (i < 10) {
            expect(['robinson', 'luz_mafiosa']).not.toContain(e.key);
          }
        });
      }
      expect(allEnemyTypes.size).toBe(25);
      expect(allEnemyTypes.has('robinson')).toBe(true);
      expect(allEnemyTypes.has('luz_mafiosa')).toBe(true);
      expect(allEnemyTypes.has('gata_salvaje')).toBe(true);
      expect(allEnemyTypes.has('celos_retrospectivos')).toBe(true);
      expect(allEnemyTypes.has('apego_ansioso')).toBe(true);
      expect(allEnemyTypes.has('sobrepensar')).toBe(true);
      expect(allEnemyTypes.has('herida_pasado')).toBe(true);
      expect(allEnemyTypes.has('miedo_fallar')).toBe(true);
      expect(allEnemyTypes.has('autosabotaje')).toBe(true);
      const letterIds = run.levels.flatMap((l) => l.letters.map((lt) => lt.id));
      expect(letterIds).toContain('letter-chispas');
      expect(letterIds).toContain('letter-fibramichi');
      expect(allBiomes.size).toBe(8);
      expect(allLayouts.size).toBe(5);
    }
  });

  it('blocks solid walls and closed level door until opened, and advances through all 10 levels', () => {
    const world = new WorldModel(new EventBus());
    expect(world.levelNumber).toBe(1);
    expect(world.isSolid(0, 0)).toBe(true);
    expect(world.isSolid(1, 1)).toBe(false);
    expect(world.isDoorClosed()).toBe(true);
    expect(world.isSolid(world.doorCoords.gx, world.doorCoords.gz)).toBe(true);

    world.openSanctuaryDoor();
    expect(world.isDoorClosed()).toBe(false);
    expect(world.isSolid(world.doorCoords.gx, world.doorCoords.gz)).toBe(false);

    for (let next = 2; next <= TOTAL_LEVELS; next++) {
      world.advanceToNextLevel();
      expect(world.levelNumber).toBe(next);
      expect(world.isDoorClosed()).toBe(true);
    }
    expect(world.isFinalLevel).toBe(true);
    expect(world.objects.some((o) => o.type === 'sadcat')).toBe(true);
  });

  it('respects enemy flee cooldown to prevent instant re-encounters', () => {
    const world = new WorldModel(new EventBus());
    const enemy = world.objects.find((o) => o.type === 'enemy' && !o.isGuardian);

    const before = world.findNearby(enemy.wx, enemy.wz, false);
    expect(before.encounterEnemy?.id).toBe(enemy.id);

    world.setEnemyFleeCooldown(enemy.id, 1.8);
    const duringCooldown = world.findNearby(enemy.wx, enemy.wz, false);
    expect(duringCooldown.encounterEnemy).toBeNull();

    world.tickCooldowns(2.0);
    const afterCooldown = world.findNearby(enemy.wx, enemy.wz, false);
    expect(afterCooldown.encounterEnemy?.id).toBe(enemy.id);
  });

  it('activates pressable 3D magic props (crystal, brazier, rune switch) and persists state', () => {
    const world = new WorldModel(new EventBus(), { runSeed: 55555 });
    const crystal = world.objects.find((o) => o.type === 'crystal');
    const brazier = world.objects.find((o) => o.type === 'brazier');
    const rune = world.objects.find((o) => o.type === 'rune_switch');

    expect(crystal).toBeTruthy();
    expect(brazier).toBeTruthy();
    expect(rune).toBeTruthy();

    expect(world.activateMagicProp(crystal.id).activated).toBe(true);
    expect(world.activateMagicProp(crystal.id)).toBeNull();
    expect(world.activateMagicProp(brazier.id).lit).toBe(true);

    // El Cofre Secreto empieza sellado y se desbloquea al presionar todos los Botones Rúnicos
    const secret = world.objects.find((o) => o.type === 'secret_chest');
    expect(secret).toBeTruthy();
    expect(secret.sealed).toBe(true);
    world.objects
      .filter((o) => o.type === 'rune_switch')
      .forEach((sw) => world.activateMagicProp(sw.id));
    expect(secret.sealed).toBe(false);

    const serialized = world.toJSON();
    expect(serialized.activatedProps).toEqual(expect.arrayContaining([crystal.id, brazier.id, rune.id]));
    expect(serialized.unlockedSecrets).toContain(secret.id);

    const restored = new WorldModel(new EventBus());
    restored.fromJSON(serialized);
    expect(restored.getObjectById(crystal.id).activated).toBe(true);
    expect(restored.getObjectById(brazier.id).lit).toBe(true);
    expect(restored.getObjectById(rune.id).pressed).toBe(true);
    expect(restored.getObjectById(secret.id).sealed).toBe(false);
  });

  it('roams regular enemies randomly through corridors without colliding into walls while guardians hold post', () => {
    const world = new WorldModel(new EventBus(), { runSeed: 77777 });
    const roamer = world.objects.find((o) => o.type === 'enemy' && !o.isGuardian && !o.isFinalBoss);
    const guardian = world.objects.find((o) => o.type === 'enemy' && o.isGuardian);

    const startX = roamer.wx;
    const startZ = roamer.wz;
    const gStartX = guardian.wx;
    const gStartZ = guardian.wz;

    const dummyPlayer = { x: 1 * TILE_SIZE, z: 1 * TILE_SIZE };
    for (let step = 0; step < 180; step++) {
      world.updateEnemies(0.05, dummyPlayer);
    }

    const moved = Math.hypot(roamer.wx - startX, roamer.wz - startZ);
    expect(moved).toBeGreaterThan(0.5);
    expect(world.collidesAt(roamer.wx, roamer.wz, 0.45)).toBe(false);
    expect(guardian.wx).toBe(gStartX);
    expect(guardian.wz).toBe(gStartZ);
  });

  it('reveals 3x3 fog-of-war tiles around player position', () => {
    const world = new WorldModel(new EventBus());
    world.revealAt(1 * TILE_SIZE, 1 * TILE_SIZE);
    expect(world.visited[1][1]).toBe(true);
    expect(world.visited[0][0]).toBe(true);
    expect(world.visited[2][2]).toBe(true);
    expect(world.visited[10][10]).toBe(false);
  });
});
