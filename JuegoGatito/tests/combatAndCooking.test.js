import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { PlayerModel } from '../src/models/PlayerModel.js';
import { CombatModel } from '../src/models/CombatModel.js';
import { CookingModel, LASANA_SEQUENCE } from '../src/models/CookingModel.js';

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

  it('reduces enemy HP and triggers victory when enemy reaches 0 HP', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);

    combat.start({
      id: 'mob',
      name: 'Los Celos',
      hp: 10,
      maxHp: 30,
      atk: 8,
      xp: 25,
      isBoss: false,
      quotes: ['...'],
    });
    const res = combat.performAction('hug', player, () => 0.5);
    expect(res.outcome).toBe('victory');
    expect(combat.enemy.hp).toBe(0);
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
