import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { GameStateModel } from '../src/models/GameStateModel.js';
import { PlayerModel } from '../src/models/PlayerModel.js';
import { WorldModel } from '../src/models/WorldModel.js';
import { SaveModel, SAVE_SLOT_COUNT } from '../src/models/SaveModel.js';
import { SettingsModel } from '../src/models/SettingsModel.js';
import { ProgressModel, ACHIEVEMENTS_DATA } from '../src/models/ProgressModel.js';
import {
  ENEMY_ARCHETYPES,
  ENEMY_SVGS,
  ENEMY_BESTIARY_META,
  ENEMY_VISUALS,
  CAT_ENEMY_KEYS,
  SHADOW_ENEMY_KEYS,
} from '../src/data/enemiesData.js';
import { EQUIPMENT_IDS, EQUIPMENT_BY_RARITY, RARITY_KEYS } from '../src/data/equipmentData.js';
import { createCampaignLevels } from '../src/data/levelsData.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

describe('Mejoras Web: 3 Ranuras, Ajustes, Bestiario, Logros y Enemigos', () => {
  it('soporta 3 ranuras de guardado independientes y exportar/importar JSON', () => {
    const storage = createMemoryStorage();
    const save = new SaveModel(storage);
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const world = new WorldModel(bus);
    const gameState = new GameStateModel(bus);

    player.level = 3;
    expect(save.save({ player, world, gameState }, 1)).toBe(true);

    player.level = 6;
    expect(save.save({ player, world, gameState }, 2)).toBe(true);

    const all = save.getAllSlotSummaries();
    expect(all.length).toBe(SAVE_SLOT_COUNT);
    expect(all[0].summary.level).toBe(3);
    expect(all[1].summary.level).toBe(6);
    expect(all[2].summary).toBeNull();

    const exported = save.exportSaveJson(2);
    expect(exported).toBeTruthy();

    const imported = save.importSaveJson(exported, 3);
    expect(imported.ok).toBe(true);
    expect(save.getSummary(3).level).toBe(6);

    const bad = save.importSaveJson('{corrupto', 3);
    expect(bad.ok).toBe(false);
  });

  it('persiste y valida SettingsModel correctamente', () => {
    const storage = createMemoryStorage();
    const settings = new SettingsModel(storage);
    settings.update({
      musicVolume: 0.4,
      sfxVolume: 1.5, // debe limitarse a 1
      mouseSensitivity: 1.6,
      invertY: true,
      showTouchControls: 'hidden',
      showFps: true,
      quality: 'medium',
      bloom: false,
    });

    const reloaded = new SettingsModel(storage);
    expect(reloaded.get('musicVolume')).toBeCloseTo(0.4);
    expect(reloaded.get('sfxVolume')).toBe(1);
    expect(reloaded.get('mouseSensitivity')).toBeCloseTo(1.6);
    expect(reloaded.get('invertY')).toBe(true);
    expect(reloaded.get('showTouchControls')).toBe('hidden');
    expect(reloaded.get('showFps')).toBe(true);
    expect(reloaded.get('quality')).toBe('medium');
    expect(reloaded.get('bloom')).toBe(false);
  });

  it('registra Bestiario y desbloquea Logros en ProgressModel', () => {
    const storage = createMemoryStorage();
    const progress = new ProgressModel(storage);

    progress.recordEnemyEncounter('celos');
    const unlocked1 = progress.recordEnemyDefeat('celos', { isBoss: false });
    expect(unlocked1.some((a) => a.id === 'first_victory')).toBe(true);

    const unlocked2 = progress.recordEnemyDefeat('robinson', { isBoss: true });
    expect(unlocked2.some((a) => a.id === 'boss_slayer')).toBe(true);
    expect(progress.getBestiaryEntry('celos').defeated).toBe(1);
    expect(progress.getEncounteredCount()).toBe(2);

    const reloaded = new ProgressModel(storage);
    expect(reloaded.isAchievementUnlocked('first_victory')).toBe(true);
    expect(reloaded.isAchievementUnlocked('boss_slayer')).toBe(true);
    expect(ACHIEVEMENTS_DATA.length).toBe(11);
  });

  it('todos los 50 arquetipos enemigos (40 variantes + 10 gatas) tienen SVG, visuales y Bestiario', () => {
    const keys = Object.keys(ENEMY_ARCHETYPES);
    expect(SHADOW_ENEMY_KEYS).toHaveLength(40);
    expect(CAT_ENEMY_KEYS).toHaveLength(10);
    expect(keys).toHaveLength(50);
    for (const k of keys) {
      expect(ENEMY_VISUALS[k], `Falta visual 3D para ${k}`).toBeTruthy();
      expect(ENEMY_SVGS[k], `Falta SVG para ${k}`).toBeTruthy();
      expect(ENEMY_BESTIARY_META[k], `Falta meta de bestiario para ${k}`).toBeTruthy();
    }

    const storage = createMemoryStorage();
    const settings = new SettingsModel(storage);
    settings.update({ joystickSize: 132, joystickOffsetX: 24, joystickOffsetY: 36 });
    const reloaded = new SettingsModel(storage);
    expect(reloaded.get('joystickSize')).toBe(132);
    expect(reloaded.get('joystickOffsetX')).toBe(24);
    expect(reloaded.get('joystickOffsetY')).toBe(36);
  });

  it('maneja estreñimiento por comer demasiado, alivio en Arenero y barras de estado', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    player.grantBackpack();
    player.foods.chocolate = 4;

    expect(player.isConstipated).toBe(false);
    expect(player.getConstipationPct()).toBe(0);
    expect(player.getSatietyPct()).toBe(100);

    player.consumeFood('chocolate');
    player.consumeFood('chocolate');
    const third = player.consumeFood('chocolate');
    expect(third.isConstipated).toBe(true);
    expect(player.isConstipated).toBe(true);
    expect(player.getConstipationPct()).toBe(100);

    const relief = player.useLitterbox();
    expect(relief.wasConstipated).toBe(true);
    expect(player.isConstipated).toBe(false);
    expect(player.getConstipationPct()).toBe(0);
  });

  it('genera 15 mapas crecientes con 1 Arenero cada uno y soporta Gato Estafador, Gato Mareado y jefes opcionales', () => {
    const bus = new EventBus();
    const world = new WorldModel(bus, { runSeed: 202612 });
    expect(world.totalLevels).toBe(15);

    const litterboxes = world.objects.filter((o) => o.type === 'litterbox');
    expect(litterboxes).toHaveLength(1);

    // Probar creación de jefes opcionales (Luz Mafiosa y Robinson) desde WorldModel
    const luz = world.createOptionalBoss('luz_mafiosa');
    const robinson = world.createOptionalBoss('robinson');
    expect(luz.key).toBe('luz_mafiosa');
    expect(luz.isBoss).toBe(true);
    expect(robinson.key).toBe('robinson');
    expect(robinson.isBoss).toBe(true);

    // Probar destinos de teletransporte del Gato Estafador (enemigos y cofre/fuente) y detección por vista
    const enemyDest = world.findScammerTeleportTarget('enemy', () => 0);
    const treasureDest = world.findScammerTeleportTarget('treasure', () => 0);
    expect(enemyDest).not.toBeNull();
    expect(world.collidesAt(enemyDest.x, enemyDest.z, 0.5)).toBe(false);
    expect(treasureDest).not.toBeNull();
    expect(world.collidesAt(treasureDest.x, treasureDest.z, 0.5)).toBe(false);

    // Colocar un Gato Estafador en la misma casilla de spawn y confirmar que dispara al ver a Susana
    world.objects.push({
      id: 'scammer-sight-test',
      type: 'scammer_cat',
      gx: world.spawn.gx,
      gz: world.spawn.gz,
      wx: world.spawn.gx * world.tileSize,
      wz: world.spawn.gz * world.tileSize,
      demandType: 'life',
      resolved: false,
      fleeing: false,
      collected: false,
      cooldown: 0,
    });
    const npcRes = world.updateNpcCats(0.1, {
      x: world.spawn.gx * world.tileSize + 1.2,
      z: world.spawn.gz * world.tileSize,
    });
    expect(npcRes.triggeredScammer?.id).toBe('scammer-sight-test');

    // Probar que el Gato Estafador a veces da un objeto raro (Raro/Épico/Legendario) con probabilidad baja (~10%)
    const scamRes = world.resolveScammerDeal({ rng: () => 0.2 });
    expect(scamRes.outcome).toBe('scam');
    expect(scamRes.item).toBeNull();

    const rareSeq = [0.95, 0.5, 0.2];
    let rareIdx = 0;
    const rareRes = world.resolveScammerDeal({ rng: () => rareSeq[rareIdx++] ?? 0.5 });
    expect(rareRes.outcome).toBe('rare_item');
    expect(rareRes.item).toBeTruthy();
    expect(['rare', 'epic', 'legendary']).toContain(rareRes.item.rarity);

    let rareWins = 0;
    for (let i = 0; i < 100; i++) {
      const r = world.resolveScammerDeal({ rng: () => i / 100 });
      if (r.outcome === 'rare_item') rareWins++;
    }
    expect(rareWins).toBe(10);

    // Probar 40 equipos visuales (10 por rareza: común, raro, épico, legendario)
    expect(EQUIPMENT_IDS).toHaveLength(40);
    for (const r of RARITY_KEYS) {
      expect(EQUIPMENT_BY_RARITY[r]).toHaveLength(10);
    }

    // Probar aparición forzada de Mercader Forastero y Gato Loquito + drop de equipo al correr
    const forcedCamp = createCampaignLevels(999111, {
      forceMerchantLevels: [0],
      forceCrazyCatLevels: [0],
    });
    const w2 = new WorldModel(bus, { runSeed: 999111 });
    w2.levels = forcedCamp.levels;
    w2.loadLevel(0);

    const eqPickups = w2.objects.filter((o) => o.type === 'equipment');
    expect(eqPickups.length).toBeGreaterThanOrEqual(1);
    const merchant = w2.objects.find((o) => o.type === 'merchant_cat');
    expect(merchant).toBeTruthy();
    const crazyCat = w2.objects.find((o) => o.type === 'crazy_cat');
    expect(crazyCat).toBeTruthy();

    // El Gato Loquito corre y suelta un accesorio aleatorio al pasar cerca
    crazyCat.dropCooldown = 0;
    const crazyRes = w2.updateNpcCats(
      0.1,
      { x: crazyCat.wx + 1, z: crazyCat.wz },
      () => 0.1
    );
    expect(crazyRes.droppedItems.length).toBe(1);

    const p = new PlayerModel(bus);
    p.grantBackpack();
    p.foods.chocolate = 4;
    const baseAtk = p.getEffectiveAtk();
    const buyRes = p.buyEquipmentWithFood('wooden_sword');
    expect(buyRes.ok).toBe(true);
    expect(p.equipped.weapon).toBe('wooden_sword');
    expect(p.getEffectiveAtk()).toBeGreaterThan(baseAtk);

    // Probar que el Mono Travieso huye y desaparece tras acertar 2 golpes
    world.objects.push({
      id: 'monkey-flee-test',
      type: 'monkey',
      gx: world.spawn.gx,
      gz: world.spawn.gz,
      wx: world.spawn.gx * world.tileSize + 2.0,
      wz: world.spawn.gz * world.tileSize,
      yaw: 0,
      throwCooldown: 0,
      throwAnim: 0,
      hitsLanded: 1,
      fleeing: false,
      fleeTimer: 0,
      collected: false,
    });
    world.projectiles.push({
      id: 'poop-hit-2',
      monkeyId: 'monkey-flee-test',
      type: 'poop_ball',
      x: world.spawn.gx * world.tileSize,
      y: 1.2,
      z: world.spawn.gz * world.tileSize,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 1.0,
    });
    const mRes = world.updateMonkeysAndProjectiles(0.05, {
      x: world.spawn.gx * world.tileSize,
      z: world.spawn.gz * world.tileSize,
      dashActiveTimer: 0,
    });
    expect(mRes.hitPlayer).toBe(true);
    expect(mRes.fledMonkeys.length).toBe(1);
    const mObj = world.getObjectById('monkey-flee-test');
    expect(mObj.fleeing).toBe(true);
  });
});
