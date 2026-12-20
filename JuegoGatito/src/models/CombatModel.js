import { MOVES_DATA } from './PlayerModel.js';

const SUPER_EFFECTIVE_MAP = {
  words: new Set([
    'duda',
    'silencio',
    'soledad',
    'nostalgia',
    'inseguridad',
    'distancia',
    'rutina',
    'luz_mafiosa',
    'celos_retrospectivos',
    'sobrepensar',
    'herida_pasado',
    'gata_salvaje',
    'melancolia',
    'susurro',
    'impaciencia',
    'olvido',
    'tristeza',
    'comparacion',
    'abandono',
    'caos_mental',
    'gata_celosa',
    'gata_reina',
    'gata_siamesa',
    'gata_rockera',
  ]),
  trust: new Set([
    'miedo',
    'vacio',
    'culpa',
    'rabia',
    'orgullo',
    'desvelo',
    'celos',
    'desconfianza',
    'rencor',
    'robinson',
    'apego_ansioso',
    'miedo_fallar',
    'autosabotaje',
    'ansiedad',
    'frialdad',
    'pesadilla',
    'egoismo',
    'enojo_sordo',
    'desilusion',
    'orgullo_herido',
    'vacio_nocturno',
    'temor_silente',
    'gata_sombra',
    'gata_bruja',
    'gata_pirata',
    'gata_fantasma',
  ]),
};

const CHARGER_ENEMIES = new Set([
  'rabia',
  'orgullo',
  'rencor',
  'soledad',
  'robinson',
  'herida_pasado',
  'autosabotaje',
  'gata_salvaje',
  'pesadilla',
  'egoismo',
  'enojo_sordo',
  'orgullo_herido',
  'gata_pirata',
  'gata_rockera',
]);
const SILENCER_ENEMIES = new Set([
  'silencio',
  'vacio',
  'distancia',
  'luz_mafiosa',
  'apego_ansioso',
  'miedo_fallar',
  'susurro',
  'comparacion',
  'vacio_nocturno',
  'temor_silente',
  'gata_bruja',
]);
const DRAINER_ENEMIES = new Set([
  'desvelo',
  'rutina',
  'culpa',
  'celos_retrospectivos',
  'sobrepensar',
  'ansiedad',
  'olvido',
  'abandono',
  'caos_mental',
  'gata_siamesa',
  'gata_fantasma',
]);

/**
 * Calcula la duración (en ms) de la barra de Golpe/Bloqueo Perfecto según la dificultad del enemigo:
 * - Enemigos iniciales: ritmo suave y accesible (~1350ms)
 * - Enemigos de niveles altos, guardianes, jefes errantes y Fase 2: progresivamente más rápido
 */
export function computeTimingDurationMs(enemy, { mode = 'attack', bossPhase2 = false } = {}) {
  const lvlIdx = Math.max(0, enemy?.levelIndex ?? 0);
  let ms = 1350 - lvlIdx * 55;
  if (enemy?.isFinalBoss) ms -= 160;
  else if (enemy?.isGuardian || enemy?.isRoamingBoss || enemy?.isBoss) ms -= 110;
  if (bossPhase2) ms -= 85;
  if (mode === 'parry') ms += 65;
  return Math.max(640, Math.min(1420, Math.round(ms)));
}

export class CombatModel {
  constructor(bus) {
    this.bus = bus;
    this.enemy = null;
    this.enemyAtkDebuff = 0;
    this.enemyAtkBuff = 0;
    this.enemyCharging = false;
    this.enemyStunned = false;
    this.enemyWarmTurns = 0;
    this.enemyVulnerableTurns = 0;
    this.bossPhase2 = false;
    this.bossShieldCharges = 0;
    this.ambushTriggered = false;
    this.susanaAtkBuffTurns = 0;
    this.susanaAtkBuffMult = 1.45;
    this.susanaDefBuffTurns = 0;
    this.susanaDefBuffMult = 0.58;
    this.susanaCritBuffTurns = 0;
    this.susanaCritBuffBonus = 0.35;
    this.susanaSilencedTurns = 0;
    this.susanaFragileTurns = 0;
    this.susanaAtkDebuffTurns = 0;
  }

  get isActive() {
    return this.enemy !== null;
  }

  get susanaBuffTurns() {
    return this.susanaAtkBuffTurns;
  }

  set susanaBuffTurns(v) {
    this.susanaAtkBuffTurns = v;
  }

  start(enemy, { ambush = false, player = null } = {}) {
    this.enemy = enemy;
    this.enemyAtkDebuff = 0;
    this.enemyAtkBuff = 0;
    this.enemyCharging = false;
    this.enemyStunned = Boolean(ambush);
    this.enemyWarmTurns = ambush ? 2 : 0;
    this.enemyVulnerableTurns = 0;
    this.bossPhase2 = false;
    this.bossShieldCharges = 0;
    this.ambushTriggered = Boolean(ambush);
    this.susanaAtkBuffTurns = 0;
    this.susanaAtkBuffMult = 1.45;
    this.susanaDefBuffTurns = 0;
    this.susanaDefBuffMult = 0.58;
    this.susanaCritBuffTurns = 0;
    this.susanaCritBuffBonus = 0.35;
    this.susanaSilencedTurns = 0;
    this.susanaFragileTurns = 0;
    this.susanaAtkDebuffTurns = 0;

    let ambushDmg = 0;
    if (ambush && this.enemy && !this.enemy.isBoss) {
      ambushDmg = Math.max(8, Math.round(this.enemy.maxHp * 0.18));
      this.enemy.hp = Math.max(1, this.enemy.hp - ambushDmg);
      player?.addBond?.(10);
    }

    this.bus?.emit('combat:started', { enemy, ambush: this.ambushTriggered, ambushDmg });
    return { ambush: this.ambushTriggered, ambushDmg };
  }

  end() {
    this.enemy = null;
    this.enemyAtkDebuff = 0;
    this.enemyAtkBuff = 0;
    this.enemyCharging = false;
    this.enemyStunned = false;
    this.enemyWarmTurns = 0;
    this.enemyVulnerableTurns = 0;
    this.bossPhase2 = false;
    this.bossShieldCharges = 0;
    this.ambushTriggered = false;
    this.susanaAtkBuffTurns = 0;
    this.susanaDefBuffTurns = 0;
    this.susanaCritBuffTurns = 0;
    this.susanaSilencedTurns = 0;
    this.bus?.emit('combat:ended');
  }

  isSuperEffective(moveKey) {
    if (!this.enemy) return false;
    return Boolean(SUPER_EFFECTIVE_MAP[moveKey]?.has(this.enemy.key));
  }

  isComboReady(moveKey) {
    if (!this.enemy) return false;
    if (moveKey === 'words' && this.enemyWarmTurns > 0) return true;
    if (moveKey === 'trust' && this.enemyVulnerableTurns > 0) return true;
    return false;
  }

  isMoveSilenced(moveKey) {
    return this.susanaSilencedTurns > 0 && (moveKey === 'words' || moveKey === 'trust');
  }

  getEnemyDefenseFactor() {
    const enemyDef = Math.max(0, this.enemy?.def ?? 0);
    return 100 / (100 + enemyDef * 4.5);
  }

  estimateMoveEffect(moveKey, player) {
    const move = player.getMoveInfo ? player.getMoveInfo(moveKey) : MOVES_DATA[moveKey];
    if (!move) return null;

    if (move.category === 'heal' || moveKey === 'purr') {
      const basePct = move.healPct ?? 45;
      const healPct = player.hasPerk?.('warm_heart') ? basePct + 15 : basePct;
      const estimatedHeal = Math.max(24, Math.round(player.maxHp * (healPct / 100)));
      return {
        category: 'heal',
        powerPct: 0,
        healPct,
        estimatedHeal,
        accuracy: move.accuracy ?? 100,
        superEff: false,
        comboReady: false,
      };
    }

    const powerPct = move.powerPct ?? 100;
    const accuracy = move.accuracy ?? 100;
    const atkStat = player.getEffectiveAtk ? player.getEffectiveAtk() : player.atk;
    const atkMult =
      (this.susanaAtkBuffTurns > 0 ? this.susanaAtkBuffMult || 1.45 : 1.0) *
      (this.susanaAtkDebuffTurns > 0 ? 0.75 : 1.0);
    const superEff = this.isSuperEffective(moveKey);
    const comboReady = this.isComboReady(moveKey);
    const effMult = superEff ? 1.3 : 1.0;
    const comboMult = comboReady ? (player.hasPerk?.('arcane_meow') ? 1.55 : 1.35) : 1.0;
    const defFactor = this.getEnemyDefenseFactor();
    const estimatedDamage = Math.max(
      3,
      Math.round(atkStat * (powerPct / 100) * defFactor * atkMult * effMult * comboMult)
    );

    return {
      category: 'damage',
      powerPct,
      estimatedDamage,
      accuracy,
      superEff,
      comboReady,
    };
  }

  computeAttackDamage(
    powerPct,
    player,
    {
      superEff = false,
      isCrit = false,
      timingMult = 1.0,
      comboMult = 1.0,
      ignoreDef = false,
      rng = Math.random,
    } = {}
  ) {
    const atkStat = player.getEffectiveAtk ? player.getEffectiveAtk() : player.atk;
    const atkMult =
      (this.susanaAtkBuffTurns > 0 ? this.susanaAtkBuffMult || 1.45 : 1.0) *
      (this.susanaAtkDebuffTurns > 0 ? 0.75 : 1.0);
    const effMult = superEff ? 1.3 : 1.0;
    const critMult = isCrit ? 1.5 : 1.0;
    const defFactor = ignoreDef ? 1.0 : this.getEnemyDefenseFactor();
    const shieldMult = !ignoreDef && this.bossShieldCharges > 0 ? 0.68 : 1.0;
    const roll = 0.93 + rng() * 0.13;
    return Math.max(
      3,
      Math.round(
        atkStat *
          (powerPct / 100) *
          defFactor *
          atkMult *
          effMult *
          critMult *
          timingMult *
          comboMult *
          shieldMult *
          roll
      )
    );
  }

  pickEnemyQuote(rng = Math.random) {
    if (!this.enemy || !this.enemy.quotes.length) return '';
    return this.enemy.quotes[Math.floor(rng() * this.enemy.quotes.length)];
  }

  tickPlayerTurnEffects() {
    if (this.susanaAtkBuffTurns > 0) {
      this.susanaAtkBuffTurns -= 1;
      if (this.susanaAtkBuffTurns === 0) this.susanaAtkBuffMult = 1.45;
    }
    if (this.susanaDefBuffTurns > 0) {
      this.susanaDefBuffTurns -= 1;
      if (this.susanaDefBuffTurns === 0) this.susanaDefBuffMult = 0.58;
    }
    if (this.susanaCritBuffTurns > 0) {
      this.susanaCritBuffTurns -= 1;
      if (this.susanaCritBuffTurns === 0) this.susanaCritBuffBonus = 0.35;
    }
    if (this.susanaSilencedTurns > 0) this.susanaSilencedTurns -= 1;
    if (this.susanaFragileTurns > 0) this.susanaFragileTurns -= 1;
    if (this.susanaAtkDebuffTurns > 0) this.susanaAtkDebuffTurns -= 1;
    if (this.enemyWarmTurns > 0) this.enemyWarmTurns -= 1;
    if (this.enemyVulnerableTurns > 0) this.enemyVulnerableTurns -= 1;
  }

  checkBossPhase2() {
    if (
      this.enemy &&
      this.enemy.isBoss &&
      !this.bossPhase2 &&
      this.enemy.hp > 0 &&
      this.enemy.hp <= this.enemy.maxHp * 0.5
    ) {
      this.bossPhase2 = true;
      this.bossShieldCharges = 2;
      this.enemyAtkBuff = Math.min(8, this.enemyAtkBuff + 3);
      return true;
    }
    return false;
  }

  breakBossShield(hits = 1) {
    if (this.bossShieldCharges <= 0) return { broke: false, shattered: false };
    this.bossShieldCharges = Math.max(0, this.bossShieldCharges - hits);
    if (this.bossShieldCharges === 0) {
      this.enemyStunned = true;
      return { broke: true, shattered: true };
    }
    return { broke: true, shattered: false };
  }

  /**
   * Resuelve únicamente la fase de acción de Susana (permite que el controlador
   * ejecute la barra de Timing antes del golpe y la barra de Parry antes del turno rival).
   */
  performPlayerMove(
    action,
    player,
    { timingBonus = 'none', biomeKey = null, rng = Math.random } = {}
  ) {
    if (!this.enemy) return { outcome: 'invalid' };

    if (action === 'flee') {
      if (this.enemy.isBoss) return { outcome: 'invalid' };
      return { outcome: 'fled', enemy: this.enemy };
    }

    const bondBiomeBonus = biomeKey === 'eclipse' ? 2 : 0;
    const timingMult = timingBonus === 'perfect' ? 1.3 : timingBonus === 'good' ? 1.12 : 1.0;
    const timingBond = timingBonus === 'perfect' ? 8 : timingBonus === 'good' ? 5 : 3;
    const timingTag =
      timingBonus === 'perfect'
        ? ' 🌟 ¡PERFECTO!'
        : timingBonus === 'good'
          ? ' ✨ ¡Bien!'
          : '';

    // --- AK-47 Legendaria (Easter Egg ultra raro, solo 3 usos en toda la partida) ---
    if (action === 'ak47') {
      if (!player.spendAk47Ammo?.()) return { outcome: 'invalid' };
      if (this.enemyCharging) this.enemyCharging = false;
      let shieldNote = '';
      if (this.bossShieldCharges > 0) {
        const sb = this.breakBossShield(2);
        shieldNote = sb.shattered ? ' 💥 ¡Escudo pulverizado!' : ' 🔰 -2 Escudos!';
      }

      const dmg = this.computeAttackDamage(310, player, {
        superEff: false,
        isCrit: timingBonus === 'perfect',
        timingMult,
        ignoreDef: true,
        rng,
      });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      player.addBond?.(8 + bondBiomeBonus);
      const bossPhase2Triggered = this.checkBossPhase2();

      if (this.enemy.hp <= 0) {
        return this.buildVictory(
          '🔫 ¡Ráfaga AK-47!',
          dmg,
          true,
          'ak47',
          '#ffbe55',
          '#ff922b',
          'ak47',
          true
        );
      }

      const p2Note = bossPhase2Triggered
        ? ` ⚡ ¡<strong>${this.enemy.name}</strong> entra en FASE 2!`
        : '';
      const prefix = `🔫🔥 ¡Susana saca su <strong>AK-47</strong>${timingTag} y dispara una ráfaga devastadora! Causa <strong>${dmg}</strong> (quedan ${player.ak47Ammo}/3 usos).${shieldNote}${p2Note}`;
      return {
        outcome: 'player_done',
        action: 'ak47',
        playerDmg: dmg,
        isCrit: timingBonus === 'perfect',
        superEff: true,
        bossPhase2Triggered,
        sfx: 'ak47',
        flashColor: '#ff922b',
        dmgColor: '#ffd166',
        dmgLabel: `🔫 -${dmg} ¡RÁFAGA!`,
        shakeEnemy: true,
        playerLogHtml: prefix,
      };
    }

    // --- Definitiva: Serenata de Luna Llena (100% Vínculo) ---
    if (action === 'ultimate') {
      if (!player.spendBond?.()) return { outcome: 'invalid' };
      this.susanaSilencedTurns = 0;
      const healAmt = Math.max(18, Math.round(player.maxHp * 0.25));
      player.heal(healAmt);
      if (this.bossShieldCharges > 0) this.bossShieldCharges = 0;
      if (this.enemyCharging) this.enemyCharging = false;

      const dmg = this.computeAttackDamage(265, player, {
        superEff: false,
        isCrit: true,
        ignoreDef: true,
        rng,
      });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      const bossPhase2Triggered = this.checkBossPhase2();

      if (this.enemy.hp <= 0) {
        return this.buildVictory(
          '🌟 ¡Serenata de Luna Llena!',
          dmg,
          true,
          'ultimate',
          '#ffe680',
          '#fff0a6',
          'ultimate',
          true
        );
      }

      const p2Note = bossPhase2Triggered
        ? ` ⚡ ¡<strong>${this.enemy.name}</strong> entra en FASE 2 con Escudo de Sombra!`
        : '';
      const prefix = `🌟 ¡Susana desata <strong>Serenata de Luna Llena</strong>! Inflige <strong>${dmg}</strong> (ignora defensa), sana <strong>+${healAmt} HP</strong> y rompe sellos.${p2Note}`;
      return {
        outcome: 'player_done',
        action: 'ultimate',
        playerDmg: dmg,
        healAmount: healAmt,
        healLabel: `💚 +${healAmt} HP`,
        isCrit: true,
        superEff: true,
        bossPhase2Triggered,
        sfx: 'ultimate',
        flashColor: '#fff0a6',
        dmgColor: '#ffe680',
        dmgLabel: `🌟 -${dmg} ¡DEFINITIVA!`,
        shakeEnemy: true,
        playerLogHtml: prefix,
      };
    }

    const baseCrit = player.getEffectiveCritChance ? player.getEffectiveCritChance() : player.critChance;
    const critChance = baseCrit + (this.susanaCritBuffTurns > 0 ? this.susanaCritBuffBonus || 0.35 : 0);

    if (action === 'struggle') {
      const accuracy = 95;
      if (rng() * 100 >= accuracy) {
        player.takeDamage(3);
        const prefix = `💨 ¡Susana usó <strong>Forcejeo</strong> (75% ATQ · 95% prec.), pero falló y recibió -3 HP de retroceso!`;
        return {
          outcome: player.hp <= 0 ? 'defeat' : 'player_done',
          action,
          missed: true,
          playerDmg: 0,
          sfx: 'step',
          dmgColor: '#cbd5e1',
          dmgLabel: '💨 ¡FALLÓ!',
          shakeEnemy: false,
          playerLogHtml: prefix,
        };
      }
      const dmg = this.computeAttackDamage(75, player, { timingMult, rng });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      player.takeDamage(3);
      player.addBond?.(3 + bondBiomeBonus);
      if (this.enemy.hp <= 0) {
        return this.buildVictory('¡Forcejeo!', dmg, false, 'hit', '#e2e8f0', null, action);
      }
      if (player.hp <= 0) {
        return {
          outcome: 'defeat',
          action,
          quote: this.pickEnemyQuote(rng),
          playerDmg: dmg,
          enemyDmg: 3,
          playerLogHtml: `⚡ ¡Susana usó Forcejeo (${dmg} daño), pero el cansancio la venció!`,
          enemyLogHtml: '',
          logHtml: `¡Susana usó Forcejeo (${dmg} daño), pero el cansancio la venció!`,
        };
      }
      const bossPhase2Triggered = this.checkBossPhase2();
      const prefix = `⚡ ¡Susana usa <strong>Forcejeo</strong> (75% ATQ)${timingTag}! Inflige <strong>${dmg}</strong> (retroceso -3 HP).`;
      return {
        outcome: 'player_done',
        action,
        playerDmg: dmg,
        bossPhase2Triggered,
        sfx: 'hit',
        dmgColor: '#e2e8f0',
        dmgLabel: `-${dmg}`,
        shakeEnemy: true,
        playerLogHtml: prefix,
      };
    }

    if (this.isMoveSilenced(action)) {
      return { outcome: 'invalid' };
    }

    if (!MOVES_DATA[action] || !player.spendMoveCost(action)) {
      return { outcome: 'invalid' };
    }

    const moveInfo = player.getMoveInfo ? player.getMoveInfo(action) : MOVES_DATA[action];
    const accuracy = moveInfo?.accuracy ?? 100;
    const powerPct = moveInfo?.powerPct ?? 100;

    // Ronroneo (curación + escudo + Vínculo)
    if (action === 'purr') {
      const basePct = moveInfo.healPct ?? 45;
      const healPct = player.hasPerk?.('warm_heart') ? basePct + 15 : basePct;
      const healAmount = Math.max(24, Math.round(player.maxHp * (healPct / 100)));
      player.heal(healAmount);
      player.addBond?.(5 + bondBiomeBonus);
      const shieldTurns = moveInfo.shieldTurns || 1;
      this.susanaDefBuffTurns = Math.max(this.susanaDefBuffTurns, shieldTurns);
      const prefix = `💗 ¡Susana usó <strong>${moveInfo.name}</strong>! Recupera <strong>+${healAmount} HP</strong> (${healPct}%) y activa Escudo (${shieldTurns}t).`;
      return {
        outcome: 'player_done',
        action,
        healAmount,
        healLabel: `💚 +${healAmount} HP`,
        sfx: 'heal',
        flashColor: '#ff99cc',
        playerLogHtml: prefix,
      };
    }

    // Chequeo de precisión estilo Pokémon
    if (accuracy < 100 && rng() * 100 >= accuracy) {
      const prefix = `💨 ¡Susana usó <strong>${moveInfo.name}</strong> (${powerPct}% ATQ · ${accuracy}% prec.), pero <strong>falló el ataque</strong>!`;
      return {
        outcome: 'player_done',
        action,
        missed: true,
        playerDmg: 0,
        sfx: 'step',
        dmgColor: '#cbd5e1',
        dmgLabel: '💨 ¡FALLÓ!',
        shakeEnemy: false,
        playerLogHtml: prefix,
      };
    }

    const isCrit = rng() < critChance;
    const superEff = this.isSuperEffective(action);
    let comboTriggered = null;
    let comboMult = 1.0;
    let shieldBreakNote = '';

    if (action === 'hug') {
      const dmg = this.computeAttackDamage(powerPct, player, {
        superEff: false,
        isCrit,
        timingMult,
        rng,
      });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      this.enemyWarmTurns = 2; // Deja marca 🧡 Calidez para combo con Palabras Bonitas
      player.addBond?.(timingBond + bondBiomeBonus);

      if (timingBonus === 'perfect' && this.bossShieldCharges > 0) {
        const sb = this.breakBossShield(1);
        shieldBreakNote = sb.shattered ? ' 💥 ¡Escudo roto y aturdido!' : ' 🔰 -1 Escudo!';
      }

      if (this.enemy.hp <= 0) {
        return this.buildVictory(`¡${moveInfo.name}!`, dmg, isCrit, 'hit', '#ffe285', null, action);
      }

      const bossPhase2Triggered = this.checkBossPhase2();
      const p2Note = bossPhase2Triggered
        ? ` ⚡ ¡<strong>${this.enemy.name}</strong> despierta su FASE 2!`
        : '';
      const prefix = `🐾 ¡Susana usó <strong>${moveInfo.name}</strong>${timingTag}${isCrit ? ' ¡Crítico!' : ''}! Causa <strong>${dmg}</strong> y aplica <strong>🧡 Calidez</strong>.${shieldBreakNote}${p2Note}`;
      return {
        outcome: 'player_done',
        action,
        playerDmg: dmg,
        isCrit,
        timingBonus,
        bossPhase2Triggered,
        sfx: timingBonus === 'perfect' ? 'perfect' : 'hit',
        dmgColor: '#ffe285',
        dmgLabel:
          timingBonus === 'perfect'
            ? `🌟 -${dmg} ¡PERFECTO!`
            : isCrit
              ? `💥 -${dmg} ¡CRÍT!`
              : `-${dmg}`,
        shakeEnemy: true,
        playerLogHtml: prefix,
      };
    }

    if (action === 'words') {
      if (this.enemyWarmTurns > 0) {
        this.enemyWarmTurns = 0;
        this.enemyVulnerableTurns = 2;
        comboTriggered = 'corazon';
        comboMult = player.hasPerk?.('arcane_meow') ? 1.55 : 1.35;
      }

      const dmg = this.computeAttackDamage(powerPct, player, {
        superEff,
        isCrit,
        timingMult,
        comboMult,
        rng,
      });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      player.addBond?.(timingBond + (comboTriggered ? 6 : 0) + bondBiomeBonus);

      if ((comboTriggered || superEff || timingBonus === 'perfect') && this.bossShieldCharges > 0) {
        const sb = this.breakBossShield(comboTriggered ? 2 : 1);
        shieldBreakNote = sb.shattered ? ' 💥 ¡Escudo roto y aturdido!' : ' 🔰 -1 Escudo!';
      }

      if (this.enemy.hp <= 0) {
        return this.buildVictory(
          `¡${moveInfo.name}!`,
          dmg,
          isCrit,
          comboTriggered ? 'combo' : 'magic',
          '#ffa6d8',
          '#f78fc4',
          action,
          superEff || Boolean(comboTriggered)
        );
      }

      let stunText = '';
      if (moveInfo.canStun && !this.enemy.isFinalBoss && rng() < 0.35) {
        this.enemyStunned = true;
        stunText = ' 💫 ¡Aturdió al rival!';
      }
      const bossPhase2Triggered = this.checkBossPhase2();
      const p2Note = bossPhase2Triggered
        ? ` ⚡ ¡<strong>${this.enemy.name}</strong> despierta su FASE 2!`
        : '';
      const comboText = comboTriggered ? ' 💖 ¡COMBO CORAZÓN (+Vulnerable)!' : '';
      const effText = superEff ? ' ¡Súper efectivo!' : '';
      const prefix = `💌 ¡Susana usó <strong>${moveInfo.name}</strong>${timingTag}!${comboText}${effText}${stunText}${shieldBreakNote} Causa <strong>${dmg}</strong>.${p2Note}`;
      return {
        outcome: 'player_done',
        action,
        playerDmg: dmg,
        isCrit,
        superEff,
        comboTriggered,
        timingBonus,
        bossPhase2Triggered,
        sfx: comboTriggered ? 'combo' : timingBonus === 'perfect' ? 'perfect' : 'magic',
        flashColor: '#f78fc4',
        dmgColor: '#ffa6d8',
        dmgLabel: comboTriggered
          ? `💖 -${dmg} ¡COMBO!`
          : isCrit
            ? `💥 -${dmg} ¡CRÍT!`
            : superEff
              ? `✨ -${dmg} ¡EFECTIVO!`
              : `-${dmg}`,
        shakeEnemy: true,
        playerLogHtml: prefix,
      };
    }

    if (action === 'trust') {
      if (this.enemyVulnerableTurns > 0) {
        this.enemyVulnerableTurns = 0;
        comboTriggered = 'destello';
        comboMult = player.hasPerk?.('arcane_meow') ? 1.6 : 1.4;
      }

      const dmg = this.computeAttackDamage(powerPct, player, {
        superEff,
        isCrit,
        timingMult,
        comboMult,
        rng,
      });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      this.enemyAtkDebuff = Math.min(10, this.enemyAtkDebuff + (moveInfo.evolved ? 4 : 3));
      player.addBond?.(timingBond + (comboTriggered ? 8 : 2) + bondBiomeBonus);

      let breakText = '';
      if ((moveInfo.breaksCharge || comboTriggered) && this.enemyCharging) {
        this.enemyCharging = false;
        breakText = ' 💥 ¡Interrumpió su carga!';
      }
      if ((comboTriggered || superEff || timingBonus === 'perfect') && this.bossShieldCharges > 0) {
        const sb = this.breakBossShield(comboTriggered ? 2 : 1);
        shieldBreakNote = sb.shattered ? ' 💥 ¡Escudo roto y aturdido!' : ' 🔰 -1 Escudo!';
      }

      if (this.enemy.hp <= 0) {
        return this.buildVictory(
          `¡${moveInfo.name}!`,
          dmg,
          isCrit,
          comboTriggered ? 'combo' : 'magic',
          '#fff099',
          '#ffe285',
          action,
          superEff || Boolean(comboTriggered)
        );
      }

      const bossPhase2Triggered = this.checkBossPhase2();
      const p2Note = bossPhase2Triggered
        ? ` ⚡ ¡<strong>${this.enemy.name}</strong> despierta su FASE 2!`
        : '';
      const comboText = comboTriggered ? ' 🌟 ¡DESTELLO TOTAL!' : '';
      const effText = superEff ? ' ¡Súper efectivo!' : '';
      const prefix = `✨ ¡Susana usó <strong>${moveInfo.name}</strong>${timingTag}!${comboText}${effText}${breakText}${shieldBreakNote} Causa <strong>${dmg}</strong> y baja el ATQ rival.${p2Note}`;
      return {
        outcome: 'player_done',
        action,
        playerDmg: dmg,
        isCrit,
        superEff,
        comboTriggered,
        timingBonus,
        bossPhase2Triggered,
        sfx: comboTriggered ? 'combo' : timingBonus === 'perfect' ? 'perfect' : 'magic',
        flashColor: '#ffe285',
        dmgColor: '#fff099',
        dmgLabel: comboTriggered
          ? `🌟 -${dmg} ¡DESTELLO!`
          : isCrit
            ? `🌟 -${dmg} ¡CRÍT!`
            : superEff
              ? `🌟 -${dmg} ¡EFECTIVO!`
              : `✨ -${dmg}`,
        shakeEnemy: true,
        playerLogHtml: prefix,
      };
    }

    return { outcome: 'invalid' };
  }

  /**
   * Resuelve el turno del enemigo, soportando Parry/Bloqueo Activo ('perfect' | 'good' | 'none').
   */
  resolveEnemyTurn(player, prefixHtml, rng = Math.random, { parryBonus = 'none' } = {}) {
    if (!this.enemy || this.enemy.hp <= 0) {
      return { outcome: 'idle' };
    }

    const quote = this.pickEnemyQuote(rng);

    // Si el enemigo quedó aturdido
    if (this.enemyStunned) {
      this.enemyStunned = false;
      this.tickPlayerTurnEffects();
      const enemyLogHtml = `💫 <strong>${this.enemy.name}</strong> quedó conmovido y perdió su turno.`;
      return {
        outcome: 'turn',
        quote,
        enemyDmg: 0,
        enemyMissed: false,
        enemyActionType: 'stunned',
        parryBonus: 'none',
        counterDmg: 0,
        playerLogHtml: prefixHtml,
        enemyLogHtml,
        logHtml: `${prefixHtml} ${enemyLogHtml}`,
      };
    }

    const hadShield = this.susanaDefBuffTurns > 0;
    const shieldMult = hadShield ? this.susanaDefBuffMult || 0.58 : 1.0;
    const fragileMult = this.susanaFragileTurns > 0 ? 1.35 : 1.0;
    const parryMult = parryBonus === 'perfect' ? 0.35 : parryBonus === 'good' ? 0.65 : 1.0;
    const applyParryCounter = () => {
      if (parryBonus === 'perfect') {
        player.addBond?.(10);
        const atkStat = player.getEffectiveAtk ? player.getEffectiveAtk() : player.atk;
        const pct = player.hasPerk?.('iron_purr') ? 0.72 : 0.45;
        const cDmg = Math.max(4, Math.round(atkStat * pct));
        this.enemy.hp = Math.max(1, this.enemy.hp - cDmg);
        return cDmg;
      }
      if (parryBonus === 'good') {
        player.addBond?.(4);
      }
      return 0;
    };
    const parryNote = (counterDmg) =>
      parryBonus === 'perfect'
        ? ` 🛡️✨ ¡PARRY PERFECTO! (refleja ${counterDmg})`
        : parryBonus === 'good'
          ? ' 🛡️ ¡Buen bloqueo!'
          : '';

    const variance = Math.floor(rng() * 3) - 1;
    const baseAtk = Math.max(4, this.enemy.atk + this.enemyAtkBuff - this.enemyAtkDebuff);
    let specialNote = '';

    // 1. Descarga de ataque cargado
    if (this.enemyCharging) {
      this.enemyCharging = false;
      if (rng() * 100 >= 88) {
        this.tickPlayerTurnEffects();
        const enemyLogHtml = `💨 <strong>${this.enemy.name}</strong> lanzó su ataque cargado, ¡pero Susana lo esquivó!`;
        return {
          outcome: 'turn',
          quote,
          enemyDmg: 0,
          enemyMissed: true,
          enemyActionType: 'charged',
          parryBonus: 'none',
          counterDmg: 0,
          playerLogHtml: prefixHtml,
          enemyLogHtml,
          logHtml: `${prefixHtml} ${enemyLogHtml}`,
        };
      }
      const pDef = player.getEffectiveDef ? player.getEffectiveDef() : player.def;
      const heavyRaw = Math.round(
        (baseAtk * 1.65 - Math.floor(pDef * 0.42) + variance) *
          shieldMult *
          fragileMult *
          parryMult
      );
      const enemyDmg = Math.max(2, heavyRaw);
      player.takeDamage(enemyDmg);
      const counterDmg = applyParryCounter();
      this.tickPlayerTurnEffects();
      const shieldNote = hadShield ? ' (🛡️ amortiguado)' : '';
      const enemyLogHtml = `⚡ <strong>${this.enemy.name}</strong> libera su ataque cargado por <strong>${enemyDmg} HP</strong>${shieldNote}${parryNote(counterDmg)}!`;
      return {
        outcome: player.hp <= 0 ? 'defeat' : 'turn',
        quote,
        enemyDmg,
        enemyMissed: false,
        enemyActionType: 'charged',
        parryBonus,
        counterDmg,
        playerLogHtml: prefixHtml,
        enemyLogHtml,
        logHtml: `${prefixHtml} ${enemyLogHtml}`,
      };
    }

    // 2. Habilidades especiales por arquetipo
    const roll = rng();
    if (roll < 0.28) {
      if (CHARGER_ENEMIES.has(this.enemy.key)) {
        this.enemyCharging = true;
        this.tickPlayerTurnEffects();
        const enemyLogHtml = `🔥 <strong>${this.enemy.name}</strong> acumula energía oscura... ¡Prepárate con Ronroneo, Bloqueo o Luz!`;
        return {
          outcome: 'turn',
          quote,
          enemyDmg: 0,
          enemyMissed: false,
          enemyActionType: 'charge_start',
          parryBonus: 'none',
          counterDmg: 0,
          playerLogHtml: prefixHtml,
          enemyLogHtml,
          logHtml: `${prefixHtml} ${enemyLogHtml}`,
        };
      }

      if (SILENCER_ENEMIES.has(this.enemy.key)) {
        const pDef = player.getEffectiveDef ? player.getEffectiveDef() : player.def;
        const raw = Math.round(
          (baseAtk * 0.85 - Math.floor(pDef * 0.42) + variance) *
            shieldMult *
            fragileMult *
            parryMult
        );
        const enemyDmg = Math.max(2, raw);
        player.takeDamage(enemyDmg);
        const counterDmg = applyParryCounter();
        this.tickPlayerTurnEffects();
        if (parryBonus !== 'perfect') {
          this.susanaSilencedTurns = 1;
        }
        const silMsg =
          parryBonus === 'perfect'
            ? ' (¡bloqueaste el sello!)'
            : ' y sella tu magia por 1 turno';
        const enemyLogHtml = `🔇 <strong>${this.enemy.name}</strong> causa <strong>${enemyDmg} HP</strong>${silMsg}${parryNote(counterDmg)}.`;
        return {
          outcome: player.hp <= 0 ? 'defeat' : 'turn',
          quote,
          enemyDmg,
          enemyMissed: false,
          enemyActionType: 'silence',
          parryBonus,
          counterDmg,
          playerLogHtml: prefixHtml,
          enemyLogHtml,
          logHtml: `${prefixHtml} ${enemyLogHtml}`,
        };
      }

      if (DRAINER_ENEMIES.has(this.enemy.key)) {
        const pDef = player.getEffectiveDef ? player.getEffectiveDef() : player.def;
        const raw = Math.round(
          (baseAtk * 0.9 - Math.floor(pDef * 0.42) + variance) *
            shieldMult *
            fragileMult *
            parryMult
        );
        const enemyDmg = Math.max(2, raw);
        player.takeDamage(enemyDmg);
        const drained = parryBonus === 'perfect' ? 0 : Math.min(player.mp, 6);
        if (drained > 0) player.spendMp(drained);
        const counterDmg = applyParryCounter();
        this.tickPlayerTurnEffects();
        const enemyLogHtml = `🌑 <strong>${this.enemy.name}</strong> causa <strong>${enemyDmg} HP</strong>${drained > 0 ? ` y drena <strong>-${drained} MP</strong>` : ''}${parryNote(counterDmg)}.`;
        return {
          outcome: player.hp <= 0 ? 'defeat' : 'turn',
          quote,
          enemyDmg,
          enemyMissed: false,
          enemyActionType: 'drain',
          parryBonus,
          counterDmg,
          playerLogHtml: prefixHtml,
          enemyLogHtml,
          logHtml: `${prefixHtml} ${enemyLogHtml}`,
        };
      }

      if (this.enemyAtkBuff < 4) {
        this.enemyAtkBuff += 2;
        specialNote = ' y aumenta su presión (+2 ATQ)';
      }
    }

    // Precisión rival (92%)
    if (rng() * 100 >= 92) {
      this.tickPlayerTurnEffects();
      const enemyLogHtml = `💨 <strong>${this.enemy.name}</strong> falló su ataque${specialNote}!`;
      return {
        outcome: 'turn',
        quote,
        enemyDmg: 0,
        enemyMissed: true,
        enemyActionType: 'normal',
        parryBonus: 'none',
        counterDmg: 0,
        playerLogHtml: prefixHtml,
        enemyLogHtml,
        logHtml: `${prefixHtml} ${enemyLogHtml}`,
      };
    }

    const pDef = player.getEffectiveDef ? player.getEffectiveDef() : player.def;
    let rawDamage = baseAtk - Math.floor(pDef * 0.42) + variance;
    rawDamage = Math.round(rawDamage * shieldMult * fragileMult * parryMult);

    const enemyDmg = Math.max(parryBonus === 'perfect' ? 1 : 3, rawDamage);
    player.takeDamage(enemyDmg);
    const counterDmg = applyParryCounter();
    this.tickPlayerTurnEffects();

    const shieldNote = hadShield ? ' (🛡️ amortiguado)' : this.susanaFragileTurns > 0 ? ' (💔 frágil)' : '';
    const enemyLogHtml = `<strong>${this.enemy.name}</strong> ataca por <strong>${enemyDmg} HP</strong>${shieldNote}${parryNote(counterDmg)}${specialNote}.`;

    return {
      outcome: player.hp <= 0 ? 'defeat' : 'turn',
      quote,
      enemyDmg,
      enemyMissed: false,
      enemyActionType: 'normal',
      parryBonus,
      counterDmg,
      playerLogHtml: prefixHtml,
      enemyLogHtml,
      logHtml: `${prefixHtml} ${enemyLogHtml}`,
    };
  }

  performFoodPhase(recipeKey, player) {
    if (!this.enemy) return { outcome: 'invalid' };
    const recipe = player.consumeFood(recipeKey);
    if (!recipe) return { outcome: 'invalid' };

    if (recipe.buff?.atkTurns) {
      this.susanaAtkBuffTurns = Math.max(this.susanaAtkBuffTurns, recipe.buff.atkTurns);
      this.susanaAtkBuffMult = Math.max(this.susanaAtkBuffMult || 1.45, recipe.buff.atkMult || 1.45);
    }
    if (recipe.buff?.defTurns) {
      this.susanaDefBuffTurns = Math.max(this.susanaDefBuffTurns, recipe.buff.defTurns);
      this.susanaDefBuffMult = Math.min(this.susanaDefBuffMult || 0.58, recipe.buff.defMult || 0.58);
    }
    if (recipe.buff?.critTurns) {
      this.susanaCritBuffTurns = Math.max(this.susanaCritBuffTurns, recipe.buff.critTurns);
      this.susanaCritBuffBonus = Math.max(this.susanaCritBuffBonus || 0.35, recipe.buff.critBonus || 0.35);
    }
    if (recipe.buff?.enemyVulnerableTurns) {
      this.enemyVulnerableTurns = Math.max(this.enemyVulnerableTurns, recipe.buff.enemyVulnerableTurns);
    }
    if (recipe.buff?.stunEnemy) {
      this.enemyStunned = true;
    }
    if (recipe.wasGolden || recipe.buff?.cleanseSilence) {
      this.susanaSilencedTurns = 0;
    }

    // Aplicar contras en combate (comidas muy rotas riesgo/recompensa)
    if (recipe.drawback?.selfSilenceTurns) {
      this.susanaSilencedTurns = Math.max(this.susanaSilencedTurns, recipe.drawback.selfSilenceTurns);
    }
    if (recipe.drawback?.fragileTurns) {
      this.susanaFragileTurns = Math.max(this.susanaFragileTurns, recipe.drawback.fragileTurns);
    }
    if (recipe.drawback?.atkDebuffTurns) {
      this.susanaAtkDebuffTurns = Math.max(this.susanaAtkDebuffTurns, recipe.drawback.atkDebuffTurns);
    }

    const goldTag = recipe.wasGolden ? ' ✨Dorado (+14% Vínculo y purifica)' : '';
    const conTag = recipe.conText ? ` <span class="text-rose-300">(⚠️ ${recipe.conText})</span>` : '';
    const prefix = `Susana come <strong>${recipe.emoji} ${recipe.name}</strong>${goldTag} (${recipe.shortEffect})!${conTag}`;
    const healLabel =
      recipe.hpPaid > 0
        ? `🔥 -${recipe.hpPaid} HP · ¡PODER!`
        : `+${Math.min(Math.round((recipe.hp || 0) * (recipe.wasGolden ? 1.35 : 1)), player.maxHp)} HP`;

    return {
      outcome: 'player_done',
      action: 'food',
      recipe,
      sfx: 'heal',
      flashColor: recipe.tier === 'overpowered' ? '#ff9f43' : '#ffd180',
      healLabel,
      playerLogHtml: prefix,
    };
  }

  useFood(recipeKey, player, rng = Math.random, options = {}) {
    const foodPhase = this.performFoodPhase(recipeKey, player);
    if (foodPhase.outcome === 'invalid') return foodPhase;
    const turnResult = this.resolveEnemyTurn(player, foodPhase.playerLogHtml, rng, options);
    return { ...foodPhase, ...turnResult };
  }

  performAction(action, player, rng = Math.random, options = {}) {
    const pRes = this.performPlayerMove(action, player, {
      timingBonus: options.timingBonus || 'none',
      biomeKey: options.biomeKey || null,
      rng,
    });
    if (pRes.outcome !== 'player_done') return pRes;
    const eRes = this.resolveEnemyTurn(player, pRes.playerLogHtml, rng, {
      parryBonus: options.parryBonus || 'none',
    });
    return { ...pRes, ...eRes };
  }

  buildVictory(moveName, dmg, isCrit, sfx, dmgColor, flashColor = null, action = 'hug', superEff = false) {
    return {
      outcome: 'victory',
      action,
      moveName,
      enemy: this.enemy,
      playerDmg: dmg,
      isCrit,
      superEff,
      sfx,
      dmgColor,
      dmgLabel: isCrit ? `💥 -${dmg} ¡CRÍT!` : superEff ? `✨ -${dmg}!` : `-${dmg}`,
      flashColor,
      shakeEnemy: true,
      playerLogHtml: `${moveName} ¡Causa <strong>${dmg}</strong> y disipa a <strong>${this.enemy.name}</strong>!`,
    };
  }
}
