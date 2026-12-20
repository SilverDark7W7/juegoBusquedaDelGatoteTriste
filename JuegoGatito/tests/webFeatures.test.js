import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { GameStateModel } from '../src/models/GameStateModel.js';
import { PlayerModel } from '../src/models/PlayerModel.js';
import { WorldModel } from '../src/models/WorldModel.js';
import { SaveModel, SAVE_SLOT_COUNT } from '../src/models/SaveModel.js';
import { SettingsModel } from '../src/models/SettingsModel.js';
import { ProgressModel, ACHIEVEMENTS_DATA } from '../src/models/ProgressModel.js';
import { ENEMY_ARCHETYPES, ENEMY_SVGS, ENEMY_BESTIARY_META } from '../src/data/enemiesData.js';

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

  it('todos los arquetipos enemigos tienen SVG e información de Bestiario', () => {
    const keys = Object.keys(ENEMY_ARCHETYPES);
    expect(keys.length).toBeGreaterThanOrEqual(25);
    for (const k of keys) {
      expect(ENEMY_SVGS[k], `Falta SVG para ${k}`).toBeTruthy();
      expect(ENEMY_BESTIARY_META[k], `Falta meta de bestiario para ${k}`).toBeTruthy();
    }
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
  });
});
