import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { PlayerModel } from '../src/models/PlayerModel.js';
import { CombatModel, computeTimingDurationMs } from '../src/models/CombatModel.js';
import { WorldModel } from '../src/models/WorldModel.js';
import { createCampaignLevels } from '../src/data/levelsData.js';

describe('Upgraded Active Combat (Combos, Timing, Parry, Ultimate, Boss Phase 2)', () => {
  it('executes emotional combo chain (hug -> Calidez -> words -> Vulnerable -> trust -> Destello)', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);

    combat.start({
      id: 'boss-1',
      key: 'celos',
      name: 'Los Celos',
      hp: 300,
      maxHp: 300,
      atk: 10,
      def: 4,
      xp: 40,
      isBoss: false,
      quotes: ['...'],
    });

    const p1 = combat.performPlayerMove('hug', player, { timingBonus: 'perfect', rng: () => 0.5 });
    expect(p1.outcome).toBe('player_done');
    expect(combat.enemyWarmTurns).toBe(2);
    expect(player.bondGauge).toBe(8);

    expect(combat.isComboReady('words')).toBe(true);
    const p2 = combat.performPlayerMove('words', player, { timingBonus: 'good', rng: () => 0.5 });
    expect(p2.comboTriggered).toBe('corazon');
    expect(combat.enemyWarmTurns).toBe(0);
    expect(combat.enemyVulnerableTurns).toBe(2);

    expect(combat.isComboReady('trust')).toBe(true);
    const p3 = combat.performPlayerMove('trust', player, { timingBonus: 'perfect', rng: () => 0.5 });
    expect(p3.comboTriggered).toBe('destello');
    expect(combat.enemyVulnerableTurns).toBe(0);
  });

  it('reduces enemy damage and reflects counter-damage on Perfect Parry, and unlocks Serenata Lunar Ultimate at 100% Bond', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);

    const enemy = {
      id: 'm1',
      key: 'duda',
      name: 'La Duda',
      hp: 220,
      maxHp: 220,
      atk: 20,
      def: 5,
      xp: 40,
      isBoss: false,
      quotes: ['...'],
    };

    combat.start({ ...enemy });
    const noParry = combat.resolveEnemyTurn(player, 'test', () => 0.5, { parryBonus: 'none' });

    player.hp = player.maxHp;
    combat.start({ ...enemy });
    const enemyHpBefore = combat.enemy.hp;
    const withParry = combat.resolveEnemyTurn(player, 'test', () => 0.5, { parryBonus: 'perfect' });

    expect(withParry.enemyDmg).toBeLessThan(noParry.enemyDmg);
    expect(withParry.counterDmg).toBeGreaterThan(0);
    expect(combat.enemy.hp).toBe(enemyHpBefore - withParry.counterDmg);
    expect(player.bondGauge).toBe(10);

    // Llenar Vínculo al 100% y lanzar Serenata de Luna Llena
    player.takeDamage(25);
    combat.susanaSilencedTurns = 1;
    player.addBond(100);
    const hpBeforeUlt = player.hp;
    const ult = combat.performPlayerMove('ultimate', player, { rng: () => 0.5 });
    expect(ult.action).toBe('ultimate');
    expect(player.bondGauge).toBe(0);
    expect(combat.susanaSilencedTurns).toBe(0);
    expect(player.hp).toBeGreaterThan(hpBeforeUlt);
    expect(ult.playerDmg).toBeGreaterThan(20);
  });

  it('triggers Boss Phase 2 with Shadow Shield below 50% HP and stuns when shield shatters', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);

    combat.start({
      id: 'guardian-1',
      key: 'soledad',
      name: 'La Soledad',
      hp: 105,
      maxHp: 200,
      atk: 16,
      def: 4,
      xp: 120,
      isBoss: true,
      isFinalBoss: true,
      quotes: ['...'],
    });

    const hit = combat.performPlayerMove('hug', player, { timingBonus: 'none', rng: () => 0.5 });
    expect(hit.bossPhase2Triggered).toBe(true);
    expect(combat.bossPhase2).toBe(true);
    expect(combat.bossShieldCharges).toBe(2);

    // Un combo de Palabras Bonitas rompe 2 cargas de escudo y aturde al jefe
    const breakHit = combat.performPlayerMove('words', player, { timingBonus: 'perfect', rng: () => 0.5 });
    expect(breakHit.comboTriggered).toBe('corazon');
    expect(combat.bossShieldCharges).toBe(0);
    expect(combat.enemyStunned).toBe(true);
  });

  it('scales active timing bar slower for early enemies and progressively faster for harder enemies and bosses', () => {
    const easyEnemy = { levelIndex: 0, isBoss: false };
    const midEnemy = { levelIndex: 4, isBoss: false };
    const lateBoss = { levelIndex: 9, isBoss: true, isFinalBoss: true };

    const easyMs = computeTimingDurationMs(easyEnemy, { mode: 'attack' });
    const midMs = computeTimingDurationMs(midEnemy, { mode: 'attack' });
    const bossMs = computeTimingDurationMs(lateBoss, { mode: 'attack' });
    const bossP2Ms = computeTimingDurationMs(lateBoss, { mode: 'attack', bossPhase2: true });

    expect(easyMs).toBeGreaterThanOrEqual(1250);
    expect(midMs).toBeLessThan(easyMs);
    expect(bossMs).toBeLessThan(midMs);
    expect(bossP2Ms).toBeLessThan(bossMs);
    expect(bossP2Ms).toBeGreaterThanOrEqual(640);
  });
});

describe('Perks, Golden Spices, Enemy Vision AI, Dash & Ambush', () => {
  it('grants level-up perk choices, applies perks, and crafts Golden Dishes with collected spices', () => {
    const bus = new EventBus();
    const player = new PlayerModel(bus);

    player.gainXp(40);
    expect(player.pendingPerkPoints).toBe(1);
    const choices = player.getPerkChoices(3);
    expect(choices).toHaveLength(3);

    const hpBefore = player.maxHp;
    player.applyPerk('warm_heart');
    expect(player.hasPerk('warm_heart')).toBe(true);
    expect(player.maxHp).toBe(hpBefore + 22);
    expect(player.pendingPerkPoints).toBe(0);

    // Especia Mágica + Cocina = Platillo Dorado
    player.addSpice(1);
    const cooked = player.completeRecipe('chocolate', { useSpice: true });
    expect(cooked.madeGolden).toBe(true);
    expect(player.spices).toBe(0);
    expect(player.goldenFoods.chocolate).toBe(cooked.portions);

    const eaten = player.consumeFood('chocolate');
    expect(eaten.wasGolden).toBe(true);
    expect(player.bondGauge).toBe(14);
  });

  it('supports Dash invulnerability, Backstab Ambush detection, and Meow Sonar distraction', () => {
    const world = new WorldModel(new EventBus(), { runSeed: 42424 });
    const enemy = world.objects.find((o) => o.type === 'enemy' && !o.isGuardian && !o.isFinalBoss);
    expect(enemy).toBeTruthy();

    // Durante el Dash, Susana atraviesa enemigos sin entrar en combate
    const dashingPlayer = { x: enemy.wx, z: enemy.wz, dashActiveTimer: 0.2, isCrouching: false };
    const duringDash = world.findNearby(enemy.wx, enemy.wz, false, dashingPlayer);
    expect(duringDash.encounterEnemy).toBeNull();

    // Acercarse por la espalda del enemigo (facing +Z cuando yaw=0, espalda en -Z) dispara Emboscada
    enemy.yaw = 0;
    const behindPlayer = { x: enemy.wx, z: enemy.wz - 1.5, dashActiveTimer: 0, isCrouching: true };
    const ambushHit = world.findNearby(behindPlayer.x, behindPlayer.z, false, behindPlayer);
    expect(ambushHit.encounterEnemy?.id).toBe(enemy.id);
    expect(ambushHit.ambush).toBe(true);

    // Eco del Maullido distrae enemigos cercanos y devuelve objetivo guía
    const sonar = world.triggerMeowSonar(enemy.wx, enemy.wz - 3);
    expect(sonar.distractedCount).toBeGreaterThanOrEqual(1);
    expect(enemy.aiState).toBe('distracted');
    expect(sonar.guideTarget).toBeTruthy();
  });

  it('spawns rare AK-47 only in first 5 levels and limits combat usage to exactly 3 shots', () => {
    const campaign = createCampaignLevels(123456, { forceAk47LevelIndex: 2 });
    expect(campaign.ak47LevelIndex).toBe(2);
    expect(campaign.levels[2].ak47).toBeTruthy();
    for (let i = 5; i < campaign.levels.length; i++) {
      expect(campaign.levels[i].ak47).toBeNull();
    }

    const bus = new EventBus();
    const player = new PlayerModel(bus);
    const combat = new CombatModel(bus);

    expect(combat.performPlayerMove('ak47', player, { rng: () => 0.5 }).outcome).toBe('invalid');
    player.grantAk47();
    expect(player.ak47Ammo).toBe(3);

    combat.start({
      id: 'tank',
      key: 'robinson',
      name: 'Perro Callejero Robinson',
      hp: 600,
      maxHp: 600,
      atk: 15,
      def: 8,
      xp: 120,
      isBoss: true,
      isRoamingBoss: true,
      quotes: ['¡Guau!'],
    });

    for (let shot = 2; shot >= 0; shot--) {
      const res = combat.performPlayerMove('ak47', player, { timingBonus: 'perfect', rng: () => 0.5 });
      expect(res.action).toBe('ak47');
      expect(res.playerDmg).toBeGreaterThan(30);
      expect(player.ak47Ammo).toBe(shot);
    }

    // Al 4to intento ya no quedan balas
    expect(combat.performPlayerMove('ak47', player, { rng: () => 0.5 }).outcome).toBe('invalid');
  });

  it('triggers hunger warnings and fainting after going too long without eating, and resets timer when eating', () => {
    const player = new PlayerModel(new EventBus());
    player.nextFaintThreshold = 200;

    expect(player.tickHunger(100).status).toBe('ok');
    expect(player.tickHunger(35).status).toBe('rumble');
    expect(player.tickHunger(45).status).toBe('dizzy');

    // Comer cualquier platillo reinicia el contador de hambre
    player.completeRecipe('chocolate');
    player.consumeFood('chocolate');
    expect(player.timeSinceLastMeal).toBe(0);
    expect(player.hungerWarnStage).toBe(0);

    // Si vuelve a pasar todo el umbral sin comer, se desmaya
    player.nextFaintThreshold = 180;
    expect(player.tickHunger(181).status).toBe('faint');
    expect(player.timeSinceLastMeal).toBe(0);
  });

  it('locks onto Susana when a Gata Salvaje spots her and relentlessly chases her through the maze until battle or counterplay', () => {
    const world = new WorldModel(new EventBus(), { runSeed: 42424 });
    const wildCat = world.objects.find((o) => o.type === 'enemy' && o.key === 'gata_salvaje');
    expect(wildCat).toBeTruthy();
    expect(wildCat.isRelentlessHunter).toBe(true);
    expect(wildCat.lockedChase).toBe(false);

    // Colocar a Susana frente a la Gata Salvaje dentro de su rango de visión (en la misma casilla/pasillo)
    wildCat.yaw = 0; // mirando hacia +Z
    const closePlayer = { x: wildCat.wx, z: wildCat.wz + 2.0, isCrouching: false };

    const alerted = world.updateEnemies(0.05, closePlayer, () => 0.5);
    expect(alerted.some((e) => e.id === wildCat.id)).toBe(true);
    expect(wildCat.lockedChase).toBe(true);

    // Termina el breve estado de alerta y pasa a persecución
    world.updateEnemies(0.35, closePlayer, () => 0.5);
    expect(wildCat.aiState).toBe('chase');

    // Incluso si Susana huye muy lejos (al spawn, fuera del cono de visión), la Gata Salvaje sigue persiguiéndola
    const farPlayer = {
      x: world.spawn.gx * world.tileSize,
      z: world.spawn.gz * world.tileSize,
      isCrouching: false,
    };
    const startDist = Math.hypot(wildCat.wx - farPlayer.x, wildCat.wz - farPlayer.z);
    for (let i = 0; i < 15; i++) {
      world.updateEnemies(0.1, farPlayer, () => 0.5);
    }
    expect(wildCat.lockedChase).toBe(true);
    expect(wildCat.aiState).toBe('chase');
    expect(wildCat.isMoving).toBe(true);
    // Verifica que BFS calcula un paso válido hacia el jugador
    const step = world.getNextStepToward(wildCat.gx, wildCat.gz, world.spawn.gx, world.spawn.gz);
    if (wildCat.gx !== world.spawn.gx || wildCat.gz !== world.spawn.gz) {
      expect(step).toBeTruthy();
    }
    expect(startDist).toBeGreaterThan(0);

    // Huir de combate o distraer con Maullar (F) rompe la persecución fija
    world.setEnemyFleeCooldown(wildCat.id, 1.8);
    expect(wildCat.lockedChase).toBe(false);
    expect(wildCat.aiState).toBe('patrol');
  });

  it('spawns rare Mischievous Monkeys across any map, throws poop balls that poison & slow Susana, and damages HP over time', () => {
    // 1. Verificar aparición rara/aleatoria con baja probabilidad en todos los mapas
    let spawnedAcrossSamples = 0;
    const totalMapSamples = 50; // 5 semillas x 10 niveles
    for (let s = 1; s <= 5; s++) {
      const c = createCampaignLevels(s * 7777);
      spawnedAcrossSamples += c.levels.filter((l) => Boolean(l.monkey)).length;
    }
    expect(spawnedAcrossSamples).toBeGreaterThan(0);
    expect(spawnedAcrossSamples).toBeLessThan(totalMapSamples * 0.65);

    // 2. Forzar mono en el Mapa 1 para probar lanzamiento e impacto determinista
    const bus = new EventBus();
    const world = new WorldModel(bus, { runSeed: 42424 });
    const forced = createCampaignLevels(42424, { forceMonkeyLevels: [0, 9] });
    expect(forced.levels[0].monkey).toBeTruthy();
    expect(forced.levels[9].monkey).toBeTruthy();
    world.levels = forced.levels;
    world.loadLevel(0);

    const monkey = world.objects.find((o) => o.type === 'monkey');
    expect(monkey).toBeTruthy();
    monkey.throwCooldown = 0;

    // Susana frente al mono dentro de línea de visión
    const player = new PlayerModel(bus);
    player.x = monkey.wx;
    player.z = monkey.wz + 2.4;

    const throwStep = world.updateMonkeysAndProjectiles(0.05, player, () => 0.5);
    expect(throwStep.thrownBy).toHaveLength(1);
    expect(world.projectiles).toHaveLength(1);

    // Simular vuelo hasta que la bolita golpee a Susana
    let hit = false;
    for (let i = 0; i < 40 && !hit; i++) {
      const res = world.updateMonkeysAndProjectiles(0.05, player, () => 0.5);
      if (res.hitPlayer) hit = true;
    }
    expect(hit).toBe(true);

    // Aplicar veneno y verificar bajada progresiva de HP y curación
    player.applyPoison(5.0);
    expect(player.isPoisoned).toBe(true);
    const hpBefore = player.hp;
    const tick1 = player.tickPoison(1.7);
    expect(tick1.status).toBe('tick');
    expect(tick1.dmg).toBeGreaterThan(0);
    expect(player.hp).toBe(hpBefore - tick1.dmg);

    // La fuente cura el veneno de inmediato
    player.fullRestore();
    expect(player.isPoisoned).toBe(false);
  });
});
