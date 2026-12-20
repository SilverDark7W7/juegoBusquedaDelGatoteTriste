import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { PlayerModel } from '../src/models/PlayerModel.js';
import { CombatModel } from '../src/models/CombatModel.js';
import { CookingModel, LASANA_SEQUENCE } from '../src/models/CookingModel.js';
import { createEnemyInstance } from '../src/data/enemiesData.js';
import {
  RECIPES_DATA,
  RECIPE_KEYS,
  SPECIAL_RECIPE_KEYS,
  SPECIAL_RECIPES_BY_RARITY,
} from '../src/data/recipesData.js';
import { createCampaignLevels } from '../src/data/levelsData.js';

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

  it('regulates fire smoothly in Chocolate, Huevos, and Lasaña without teleporting out of the green zone', () => {
    const cooking = new CookingModel(new EventBus());
    cooking.start('chocolate');
    [0, 1, 2].forEach((i) => cooking.addChocolateBar(i));
    cooking.pourMilk(100);
    expect(cooking.phase).toBe(2);

    // En Fuego Bajo no teletransporta a 28° sino que enfría suavemente desde el valor actual
    cooking.state.heat = 72;
    cooking.stokeChocolateFire('low');
    expect(cooking.state.flameLevel).toBe('low');
    expect(cooking.state.heat).toBeGreaterThan(60);
    expect(cooking.state.heat).toBeLessThan(72);

    const beforeCool = cooking.state.heat;
    for (let i = 0; i < 6; i++) cooking.tickChocolate();
    expect(cooking.state.heat).toBeLessThan(beforeCool);
    expect(cooking.state.heat).toBeGreaterThan(44);

    // En Fuego Alto no teletransporta a 84° sino que calienta progresivamente hacia arriba
    cooking.state.heat = 38;
    cooking.stokeChocolateFire('high');
    expect(cooking.state.flameLevel).toBe('high');
    expect(cooking.state.heat).toBeGreaterThan(38);
    expect(cooking.state.heat).toBeLessThan(50);

    for (let i = 0; i < 10; i++) cooking.tickChocolate();
    expect(cooking.state.heat).toBeGreaterThanOrEqual(48);
    expect(cooking.state.heat).toBeLessThanOrEqual(74);

    // En Fuego Medio estabiliza suavemente dentro de la zona verde
    cooking.stokeChocolateFire('medium');
    for (let i = 0; i < 12; i++) cooking.tickChocolate();
    expect(cooking.state.heat).toBeGreaterThanOrEqual(44);
    expect(cooking.state.heat).toBeLessThanOrEqual(74);

    // Huevos fase 3 soporta Bajo (lento para salvar porciones), Suave y Rápido
    cooking.start('huevos');
    for (let i = 0; i < 3; i++) {
      cooking.state.sweetPos = 50;
      cooking.crackEggPrecision();
    }
    cooking.whiskEggs(100);
    cooking.addEggSeasoning('salt');
    cooking.addEggSeasoning('butter');
    expect(cooking.phase).toBe(3);

    cooking.stokePanHeat('low');
    const spotBeforeLow = cooking.state.panSpots[0].cook;
    cooking.tickHuevos();
    const lowDelta = cooking.state.panSpots[0].cook - spotBeforeLow;

    cooking.stokePanHeat('fast');
    const spotBeforeFast = cooking.state.panSpots[0].cook;
    cooking.tickHuevos();
    const fastDelta = cooking.state.panSpots[0].cook - spotBeforeFast;
    expect(fastDelta).toBeGreaterThan(lowDelta * 3);

    // Lasaña fase 3 soporta modo explícito 'low' / 'high' y zona verde unificada 64-86%
    cooking.start('lasana');
    LASANA_SEQUENCE.forEach((step) => cooking.applyLasanaLayerAction(step.key, 100));
    cooking.grateCheese(100);
    expect(cooking.phase).toBe(3);

    cooking.toggleOvenFlame('low');
    expect(cooking.state.ovenHigh).toBe(false);
    const bakeBeforeSlow = cooking.state.bake;
    cooking.tickLasanaOven();
    const slowRate = cooking.state.bake - bakeBeforeSlow;

    cooking.toggleOvenFlame('high');
    expect(cooking.state.ovenHigh).toBe(true);
    const bakeBeforeHigh = cooking.state.bake;
    cooking.tickLasanaOven();
    const highRate = cooking.state.bake - bakeBeforeHigh;
    expect(highRate).toBeGreaterThan(slowRate * 2);

    cooking.state.bake = 65;
    expect(cooking.pullLasanaFromOven().hit).toBe(true);
  });

  it('supports Colombian & Guatemalan balanced and OP risk-reward foods, cooking templates, and equipment unequip', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);
    const cooking = new CookingModel(bus);

    // Equipar y desequipar correctamente en el nuevo menú de equipamiento
    const baseMaxHp = player.maxHp;
    const baseAtk = player.getEffectiveAtk();
    player.acquireEquipment('sun_greatsword', { autoEquip: true });
    expect(player.equipped.weapon).toBe('sun_greatsword');
    expect(player.maxHp).toBeGreaterThan(baseMaxHp);
    expect(player.getEffectiveAtk()).toBeGreaterThan(baseAtk);

    const un = player.unequipSlot('weapon');
    expect(un.changed).toBe(true);
    expect(player.equipped.weapon).toBeNull();
    expect(player.ownedEquipment).toContain('sun_greatsword');
    expect(player.maxHp).toBe(baseMaxHp);
    expect(player.getEffectiveAtk()).toBe(baseAtk);

    // Arepa con Queso (🇨🇴 equilibrada): cura veneno y suma poco estreñimiento
    player.grantBackpack();
    player.applyPoison(6);
    player.completeRecipe('arepa_queso');
    const arepa = player.consumeFood('arepa_queso');
    expect(arepa.curedPoison).toBe(true);
    expect(player.isPoisoned).toBe(false);
    expect(player.constipation).toBe(20);

    // Kak'ik Cobanero Bravo (🇬🇹 ROTA): +100% ATQ, rival vulnerable, pero -25% HP y Frágil 2t
    combat.start({
      id: 'boss-food',
      key: 'celos',
      name: 'Los Celos',
      hp: 250,
      maxHp: 250,
      atk: 14,
      def: 2,
      xp: 30,
      isBoss: false,
      quotes: ['...'],
    });
    player.completeRecipe('kakik_bravo');
    const hpBeforeKakik = player.hp;
    const kakikRes = combat.performFoodPhase('kakik_bravo', player);
    expect(kakikRes.outcome).toBe('player_done');
    expect(player.hp).toBeLessThan(hpBeforeKakik);
    expect(player.hp).toBeGreaterThanOrEqual(1);
    expect(combat.susanaAtkBuffTurns).toBe(3);
    expect(combat.susanaAtkBuffMult).toBe(2.0);
    expect(combat.enemyVulnerableTurns).toBe(3);
    expect(combat.susanaFragileTurns).toBe(2);

    // Bandeja Paisa Suprema (🇨🇴 ROTA): full HP/MP/PP + 1.85x ATQ, pero +75 estreñimiento y Silencio 1t
    player.constipation = 0;
    player.completeRecipe('bandeja_paisa');
    combat.performFoodPhase('bandeja_paisa', player);
    expect(player.hp).toBe(player.maxHp);
    expect(player.constipation).toBeGreaterThanOrEqual(75);
    expect(combat.susanaSilencedTurns).toBe(1);

    // Tamal Chapín (🇬🇹 ROTA): Fortaleza 0.4 + aturde enemigo, pero -50% MP y -25% ATQ
    player.mp = 40;
    player.completeRecipe('tamal_guate');
    combat.performFoodPhase('tamal_guate', player);
    expect(combat.susanaDefBuffMult).toBe(0.4);
    expect(combat.enemyStunned).toBe(true);
    expect(player.mp).toBe(20);
    expect(combat.susanaAtkDebuffTurns).toBe(2);

    // Las nuevas recetas se pueden cocinar usando sus plantillas 3D sin errores
    const snap = cooking.start('bandeja_paisa');
    expect(snap.recipeKey).toBe('bandeja_paisa');
    expect(snap.template).toBe('lasana');
    LASANA_SEQUENCE.forEach((step) => {
      expect(cooking.applyLasanaLayerAction(step.key, 100).valid).toBe(true);
    });
    expect(cooking.phase).toBe(2);
  });

  it('adds 20 rarity-tiered special recipes bought with food at the merchant and unlocks Special Ovens after level 5', () => {
    expect(SPECIAL_RECIPE_KEYS.length).toBe(20);
    expect(RECIPE_KEYS.length).toBe(32);
    expect(SPECIAL_RECIPES_BY_RARITY.common.length).toBe(5);
    expect(SPECIAL_RECIPES_BY_RARITY.rare.length).toBe(5);
    expect(SPECIAL_RECIPES_BY_RARITY.epic.length).toBe(5);
    expect(SPECIAL_RECIPES_BY_RARITY.legendary.length).toBe(5);

    // Costos por rareza iguales a accesorios: Común 1, Raro 2, Épico 3, Legendario 5
    expect(RECIPES_DATA.pan_bono.costFood).toBe(1);
    expect(RECIPES_DATA.ajiaco_santa.costFood).toBe(2);
    expect(RECIPES_DATA.lechona_tolima.costFood).toBe(3);
    expect(RECIPES_DATA.subanik_sagrado.costFood).toBe(5);

    // Hornos Especiales NO aparecen en niveles 1-5 y SÍ aparecen desde nivel 6 (índice 5+)
    const { levels } = createCampaignLevels(202607);
    for (let i = 0; i < 5; i++) {
      expect(levels[i].specialOven).toBeNull();
    }
    for (let i = 5; i < levels.length; i++) {
      expect(levels[i].specialOven).toBeTruthy();
      expect(levels[i].specialOven.type).toBe('special_oven');
    }

    // El Mercader Forastero en nivel 6 lleva inventario de recetas especiales
    expect(levels[5].merchantCat).toBeTruthy();
    expect(levels[5].merchantCat.recipeInventory.length).toBeGreaterThanOrEqual(3);

    // Comprar receta con comida según rareza + persistencia JSON
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    player.grantBackpack();
    player.foods.chocolate = 2;

    // Legendaria cuesta 5 -> falla con 2 comidas
    const failLeg = player.buyRecipeWithFood('subanik_sagrado');
    expect(failLeg.ok).toBe(false);
    expect(failLeg.need).toBe(5);

    // Rara cuesta 2 -> compra exitosa y descuenta 2 comidas
    const okRare = player.buyRecipeWithFood('ajiaco_santa');
    expect(okRare.ok).toBe(true);
    expect(player.hasUnlockedRecipe('ajiaco_santa')).toBe(true);
    expect(player.getTotalFoodCount()).toBe(0);

    // Persistencia de recetas compradas en guardado JSON
    const saved = player.toJSON();
    const restored = new PlayerModel(bus);
    restored.fromJSON(saved);
    expect(restored.hasUnlockedRecipe('ajiaco_santa')).toBe(true);

    // Cocinar una receta especial legendaria funciona mediante su plantilla 3D
    const cooking = new CookingModel(bus);
    const snap = cooking.start('cafe_esmeralda');
    expect(snap.recipeKey).toBe('cafe_esmeralda');
    expect(snap.template).toBe('chocolate');
  });
});
