import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { PlayerModel } from '../src/models/PlayerModel.js';
import { CombatModel } from '../src/models/CombatModel.js';
import { CookingModel, LASANA_SEQUENCE } from '../src/models/CookingModel.js';
import { createEnemyInstance } from '../src/data/enemiesData.js';

describe('CombatModel', () => {
  it('prevents fleeing from boss but allows fleeing regular shadows', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);

    combat.start({
      id: 'boss',
      name: 'La Soledad',
      hp: 92,
      maxHp: 92,
      atk: 15,
      xp: 100,
      isBoss: true,
      quotes: ['...'],
    });
    expect(combat.performAction('flee', player).outcome).toBe('invalid');

    combat.start({
      id: 'mob',
      name: 'Los Celos',
      hp: 30,
      maxHp: 30,
      atk: 8,
      xp: 25,
      isBoss: false,
      quotes: ['...'],
    });
    expect(combat.performAction('flee', player).outcome).toBe('fled');
  });

  it('reduces enemy HP, consumes PP, blocks spamming at 0 PP, and supports food buffs', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);

    player.grantBackpack();
    player.completeRecipe('chocolate');
    player.completeRecipe('huevos');

    combat.start({
      id: 'mob',
      key: 'celos',
      name: 'Los Celos',
      hp: 100,
      maxHp: 100,
      atk: 12,
      xp: 25,
      isBoss: false,
      quotes: ['...'],
    });

    const ppBefore = player.pp.hug;
    const res1 = combat.performAction('hug', player, () => 0.5);
    expect(res1.outcome).toBe('turn');
    expect(player.pp.hug).toBe(ppBefore - 1);

    // Agotar PP impide spamear el ataque
    player.pp.hug = 0;
    expect(combat.performAction('hug', player, () => 0.5).outcome).toBe('invalid');

    // Comer chocolate restaura PP y activa escudo defensivo
    const foodRes = combat.useFood('chocolate', player, () => 0.5);
    expect(foodRes.action).toBe('food');
    expect(player.pp.hug).toBeGreaterThan(0);
    expect(combat.susanaDefBuffTurns).toBeGreaterThan(0);

    // Comer huevos activa buff ofensivo distinto
    combat.useFood('huevos', player, () => 0.5);
    expect(combat.susanaAtkBuffTurns).toBeGreaterThan(0);

    // Victoria al llegar a 0 HP
    combat.enemy.hp = 5;
    const fin = combat.performAction('hug', player, () => 0.5);
    expect(fin.outcome).toBe('victory');
    expect(combat.enemy.hp).toBe(0);
  });

  it('triggers enemy special skills (charging, silence) and Susana move evolutions by level', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);

    // Subir a nivel 5 para verificar evoluciones de movimientos
    player.level = 5;
    expect(player.getMoveInfo('hug').name).toBe('Abrazo Valiente+');
    expect(player.getMoveInfo('purr').name).toBe('Ronroneo Protector');
    expect(player.getMoveInfo('words').name).toBe('Palabras del Alma');
    expect(player.getMoveInfo('trust').name).toBe('Luz de Luna Llena');

    // Enemigo cargador (rabia) activa estado de carga con rng bajo
    combat.start({
      id: 'rabia-1',
      key: 'rabia',
      name: 'La Ira Ardiente',
      hp: 150,
      maxHp: 150,
      atk: 14,
      xp: 40,
      isBoss: false,
      quotes: ['!'],
    });
    combat.performAction('hug', player, () => 0.1);
    expect(combat.enemyCharging).toBe(true);

    // Luz de Luna Llena (Nv.5+) interrumpe la carga rival
    combat.performAction('trust', player, () => 0.5);
    expect(combat.enemyCharging).toBe(false);

    // Enemigo silenciador (silencio) sella magia 1 turno
    combat.start({
      id: 'sil-1',
      key: 'silencio',
      name: 'El Silencio Frío',
      hp: 150,
      maxHp: 150,
      atk: 12,
      xp: 40,
      isBoss: false,
      quotes: ['...'],
    });
    combat.performAction('hug', player, () => 0.1);
    expect(combat.susanaSilencedTurns).toBe(1);
    expect(combat.performAction('words', player, () => 0.5).outcome).toBe('invalid');
  });

  it('scales enemy toughness progressively across levels, prevents 1-hit kills, and enforces Pokemon-style % ATK damage & accuracy', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);

    const lvl1Enemy = createEnemyInstance({ id: 'c1', key: 'celos', gx: 2, gz: 2, levelIndex: 0 });
    const lvl5Enemy = createEnemyInstance({ id: 'c5', key: 'celos', gx: 2, gz: 2, levelIndex: 4 });
    const lvl10Enemy = createEnemyInstance({ id: 'c10', key: 'celos', gx: 2, gz: 2, levelIndex: 9 });

    expect(lvl5Enemy.hp).toBeGreaterThan(lvl1Enemy.hp * 2);
    expect(lvl10Enemy.hp).toBeGreaterThan(lvl5Enemy.hp * 2);
    expect(lvl10Enemy.atk).toBeGreaterThan(lvl5Enemy.atk);
    expect(lvl10Enemy.def).toBeGreaterThan(lvl1Enemy.def);
    expect(lvl10Enemy.level).toBeGreaterThan(lvl1Enemy.level);

    // Enemigo nivel 1 NO muere de un solo golpe ni con el ataque más fuerte (Luz de Confianza)
    combat.start({ ...lvl1Enemy });
    const estTrust = combat.estimateMoveEffect('trust', player);
    expect(estTrust.powerPct).toBe(205);
    expect(estTrust.accuracy).toBe(78);
    expect(estTrust.estimatedDamage).toBeLessThan(lvl1Enemy.hp);

    const hitRes = combat.performAction('trust', player, () => 0.5);
    expect(hitRes.outcome).toBe('turn');
    expect(combat.enemy.hp).toBeGreaterThan(0);

    // Chequeo de precisión: con rng alto (0.95 >= 78%), Luz de Confianza falla pero consume PP
    const hpBeforeMiss = combat.enemy.hp;
    const ppBeforeMiss = player.pp.trust;
    const missRes = combat.performAction('trust', player, () => 0.95);
    expect(missRes.missed).toBe(true);
    expect(missRes.playerDmg).toBe(0);
    expect(combat.enemy.hp).toBe(hpBeforeMiss);
    expect(player.pp.trust).toBe(ppBeforeMiss - 1);

    // Abrazo Valiente (100% precisión) nunca falla incluso con rng 0.99
    const hugHit = combat.performAction('hug', player, () => 0.99);
    expect(hugHit.missed).toBeFalsy();
    expect(hugHit.playerDmg).toBeGreaterThan(0);
  });
});

describe('CookingModel (3-phase immersive recipes)', () => {
  it('completes Chocolate con Queso across all 3 phases with Masterpiece bonus', () => {
    const cooking = new CookingModel(new EventBus());
    cooking.start('chocolate');

    [0, 1, 2].forEach((i) => cooking.addChocolateBar(i));
    cooking.pourMilk(100);
    expect(cooking.phase).toBe(2);

    cooking.state.heat = 60;
    for (let i = 0; i < 15 && cooking.phase === 2; i++) {
      cooking.whiskChocolate(10);
    }
    expect(cooking.phase).toBe(3);

    cooking.state.heat = 60;
    for (let i = 0; i < 4; i++) {
      const res = cooking.dropCheeseCube();
      expect(res.melted).toBe(true);
    }
    expect(cooking.completed).toBe(true);
    expect(cooking.getQualityRating().bonusPortion).toBe(true);
  });

  it('completes Huevos Revueltos across precision cracking, whisking, and folding', () => {
    const cooking = new CookingModel(new EventBus());
    cooking.start('huevos');

    for (let i = 0; i < 3; i++) {
      cooking.state.sweetPos = 50;
      const res = cooking.crackEggPrecision();
      expect(res.perfect).toBe(true);
    }
    expect(cooking.phase).toBe(2);

    cooking.whiskEggs(100);
    cooking.addEggSeasoning('salt');
    cooking.addEggSeasoning('butter');
    expect(cooking.phase).toBe(3);

    cooking.state.panSpots.forEach((s) => {
      s.cook = 75;
      const res = cooking.foldPanSpot(s.id);
      expect(res.folded).toBe(true);
    });
    expect(cooking.completed).toBe(true);
  });

  it('completes Atún con Tomate across slicing, opening can/flaking, and saute/seasoning', () => {
    const cooking = new CookingModel(new EventBus());
    cooking.start('atun');

    for (let id = 0; id < 4; id++) {
      cooking.sliceTomato(id);
      cooking.sliceTomato(id);
    }
    expect(cooking.phase).toBe(2);

    cooking.pullCanTab(100);
    [0, 1, 2, 3].forEach((i) => cooking.flakeTuna(i));
    expect(cooking.phase).toBe(3);

    for (let i = 0; i < 3; i++) {
      cooking.state.mixPos = 50;
      expect(cooking.attemptAtunSaute().hit).toBe(true);
    }
    cooking.finishAtunSeasoning();
    expect(cooking.completed).toBe(true);
  });

  it('completes Lasaña Casera across spreading layers, grating cheese, and oven gratin', () => {
    const cooking = new CookingModel(new EventBus());
    cooking.start('lasana');

    expect(cooking.applyLasanaLayerAction('bechamel').valid).toBe(false);
    LASANA_SEQUENCE.forEach((step) => {
      const res = cooking.applyLasanaLayerAction(step.key, 100);
      expect(res.valid).toBe(true);
    });
    expect(cooking.phase).toBe(2);

    cooking.grateCheese(100);
    expect(cooking.phase).toBe(3);

    cooking.state.bake = 74;
    const pull = cooking.pullLasanaFromOven();
    expect(pull.hit).toBe(true);
    expect(pull.snapshot.completed).toBe(true);
  });
});
