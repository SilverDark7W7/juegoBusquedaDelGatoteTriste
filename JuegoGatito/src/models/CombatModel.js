import { MOVES_DATA } from './PlayerModel.js';

const SUPER_EFFECTIVE_MAP = {
  words: new Set(['duda', 'silencio', 'soledad', 'nostalgia', 'inseguridad', 'distancia', 'rutina']),
  trust: new Set(['miedo', 'vacio', 'culpa', 'rabia', 'orgullo', 'desvelo', 'celos', 'desconfianza', 'rencor']),
};

const CHARGER_ENEMIES = new Set(['rabia', 'orgullo', 'rencor', 'soledad']);
const SILENCER_ENEMIES = new Set(['silencio', 'vacio', 'distancia']);
const DRAINER_ENEMIES = new Set(['desvelo', 'rutina', 'culpa']);

export class CombatModel {
  constructor(bus) {
    this.bus = bus;
    this.enemy = null;
    this.enemyAtkDebuff = 0;
    this.enemyAtkBuff = 0;
    this.enemyCharging = false;
    this.enemyStunned = false;
    this.susanaAtkBuffTurns = 0;
    this.susanaDefBuffTurns = 0;
    this.susanaCritBuffTurns = 0;
    this.susanaSilencedTurns = 0;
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

  start(enemy) {
    this.enemy = enemy;
    this.enemyAtkDebuff = 0;
    this.enemyAtkBuff = 0;
    this.enemyCharging = false;
    this.enemyStunned = false;
    this.susanaAtkBuffTurns = 0;
    this.susanaDefBuffTurns = 0;
    this.susanaCritBuffTurns = 0;
    this.susanaSilencedTurns = 0;
    this.bus?.emit('combat:started', { enemy });
  }

  end() {
    this.enemy = null;
    this.enemyAtkDebuff = 0;
    this.enemyAtkBuff = 0;
    this.enemyCharging = false;
    this.enemyStunned = false;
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

  isMoveSilenced(moveKey) {
    return this.susanaSilencedTurns > 0 && (moveKey === 'words' || moveKey === 'trust');
  }

  getEnemyDefenseFactor() {
    const enemyDef = Math.max(0, this.enemy?.def ?? 0);
    return 100 / (100 + enemyDef * 4.5);
  }

  /**
   * Calcula potencia (%) del ataque, precisión (%) y daño/curación estimados estilo Pokémon.
   */
  estimateMoveEffect(moveKey, player) {
    const move = player.getMoveInfo ? player.getMoveInfo(moveKey) : MOVES_DATA[moveKey];
    if (!move) return null;

    if (move.category === 'heal' || moveKey === 'purr') {
      const healPct = move.healPct ?? 45;
      const estimatedHeal = Math.max(24, Math.round(player.maxHp * (healPct / 100)));
      return {
        category: 'heal',
        powerPct: 0,
        healPct,
        estimatedHeal,
        accuracy: move.accuracy ?? 100,
        superEff: false,
      };
    }

    const powerPct = move.powerPct ?? 100;
    const accuracy = move.accuracy ?? 100;
    const atkMult = this.susanaAtkBuffTurns > 0 ? 1.45 : 1.0;
    const superEff = this.isSuperEffective(moveKey);
    const effMult = superEff ? 1.3 : 1.0;
    const defFactor = this.getEnemyDefenseFactor();
    const estimatedDamage = Math.max(
      3,
      Math.round(player.atk * (powerPct / 100) * defFactor * atkMult * effMult)
    );

    return {
      category: 'damage',
      powerPct,
      estimatedDamage,
      accuracy,
      superEff,
    };
  }

  computeAttackDamage(powerPct, player, { superEff = false, isCrit = false, rng = Math.random } = {}) {
    const atkMult = this.susanaAtkBuffTurns > 0 ? 1.45 : 1.0;
    const effMult = superEff ? 1.3 : 1.0;
    const critMult = isCrit ? 1.5 : 1.0;
    const defFactor = this.getEnemyDefenseFactor();
    const roll = 0.93 + rng() * 0.13;
    return Math.max(
      3,
      Math.round(player.atk * (powerPct / 100) * defFactor * atkMult * effMult * critMult * roll)
    );
  }

  pickEnemyQuote(rng = Math.random) {
    if (!this.enemy || !this.enemy.quotes.length) return '';
    return this.enemy.quotes[Math.floor(rng() * this.enemy.quotes.length)];
  }

  tickPlayerTurnEffects() {
    if (this.susanaAtkBuffTurns > 0) this.susanaAtkBuffTurns -= 1;
    if (this.susanaDefBuffTurns > 0) this.susanaDefBuffTurns -= 1;
    if (this.susanaCritBuffTurns > 0) this.susanaCritBuffTurns -= 1;
    if (this.susanaSilencedTurns > 0) this.susanaSilencedTurns -= 1;
  }

  resolveEnemyTurn(player, prefixHtml, rng = Math.random) {
    if (!this.enemy || this.enemy.hp <= 0) {
      return { outcome: 'idle' };
    }

    const quote = this.pickEnemyQuote(rng);

    // Si el enemigo quedó aturdido por Palabras del Alma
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
        playerLogHtml: prefixHtml,
        enemyLogHtml,
        logHtml: `${prefixHtml} ${enemyLogHtml}`,
      };
    }

    const hadShield = this.susanaDefBuffTurns > 0;
    const variance = Math.floor(rng() * 3) - 1;
    let baseAtk = Math.max(4, this.enemy.atk + this.enemyAtkBuff - this.enemyAtkDebuff);
    let specialNote = '';

    // 1. Si estaba cargando, descarga su ataque poderoso avisado (88% precisión)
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
          playerLogHtml: prefixHtml,
          enemyLogHtml,
          logHtml: `${prefixHtml} ${enemyLogHtml}`,
        };
      }
      let heavyRaw = Math.round(
        (baseAtk * 1.65 - Math.floor(player.def * 0.42) + variance) * (hadShield ? 0.55 : 1)
      );
      const enemyDmg = Math.max(4, heavyRaw);
      player.takeDamage(enemyDmg);
      this.tickPlayerTurnEffects();
      const shieldNote = hadShield ? ' (🛡️ amortiguado)' : '';
      const enemyLogHtml = `⚡ <strong>${this.enemy.name}</strong> libera su ataque cargado por <strong>${enemyDmg} HP</strong>${shieldNote}!`;
      return {
        outcome: player.hp <= 0 ? 'defeat' : 'turn',
        quote,
        enemyDmg,
        enemyMissed: false,
        enemyActionType: 'charged',
        playerLogHtml: prefixHtml,
        enemyLogHtml,
        logHtml: `${prefixHtml} ${enemyLogHtml}`,
      };
    }

    // 2. Posibilidad de habilidad especial única según el tipo de sombra emocional
    const roll = rng();
    if (roll < 0.28) {
      if (CHARGER_ENEMIES.has(this.enemy.key)) {
        this.enemyCharging = true;
        this.tickPlayerTurnEffects();
        const enemyLogHtml = `🔥 <strong>${this.enemy.name}</strong> acumula energía oscura... ¡Prepárate con Ronroneo o Chocolate!`;
        return {
          outcome: 'turn',
          quote,
          enemyDmg: 0,
          enemyMissed: false,
          enemyActionType: 'charge_start',
          playerLogHtml: prefixHtml,
          enemyLogHtml,
          logHtml: `${prefixHtml} ${enemyLogHtml}`,
        };
      }

      if (SILENCER_ENEMIES.has(this.enemy.key)) {
        let raw = Math.round(
          (baseAtk * 0.85 - Math.floor(player.def * 0.42) + variance) * (hadShield ? 0.6 : 1)
        );
        const enemyDmg = Math.max(3, raw);
        player.takeDamage(enemyDmg);
        this.tickPlayerTurnEffects();
        this.susanaSilencedTurns = 1;
        const enemyLogHtml = `🔇 <strong>${this.enemy.name}</strong> causa <strong>${enemyDmg} HP</strong> y sella tu magia por 1 turno.`;
        return {
          outcome: player.hp <= 0 ? 'defeat' : 'turn',
          quote,
          enemyDmg,
          enemyMissed: false,
          enemyActionType: 'silence',
          playerLogHtml: prefixHtml,
          enemyLogHtml,
          logHtml: `${prefixHtml} ${enemyLogHtml}`,
        };
      }

      if (DRAINER_ENEMIES.has(this.enemy.key)) {
        let raw = Math.round(
          (baseAtk * 0.9 - Math.floor(player.def * 0.42) + variance) * (hadShield ? 0.6 : 1)
        );
        const enemyDmg = Math.max(3, raw);
        player.takeDamage(enemyDmg);
        const drained = Math.min(player.mp, 6);
        if (drained > 0) player.spendMp(drained);
        this.tickPlayerTurnEffects();
        const enemyLogHtml = `🌑 <strong>${this.enemy.name}</strong> causa <strong>${enemyDmg} HP</strong> y drena <strong>-${drained} MP</strong>.`;
        return {
          outcome: player.hp <= 0 ? 'defeat' : 'turn',
          quote,
          enemyDmg,
          enemyMissed: false,
          enemyActionType: 'drain',
          playerLogHtml: prefixHtml,
          enemyLogHtml,
          logHtml: `${prefixHtml} ${enemyLogHtml}`,
        };
      }

      // Sombras de duda/engaño: aumentan su presión emocional
      if (this.enemyAtkBuff < 4) {
        this.enemyAtkBuff += 2;
        specialNote = ' y aumenta su presión (+2 ATQ)';
      }
    }

    // Chequeo de precisión rival (92%)
    if (rng() * 100 >= 92) {
      this.tickPlayerTurnEffects();
      const enemyLogHtml = `💨 <strong>${this.enemy.name}</strong> falló su ataque${specialNote}!`;
      return {
        outcome: 'turn',
        quote,
        enemyDmg: 0,
        enemyMissed: true,
        enemyActionType: 'normal',
        playerLogHtml: prefixHtml,
        enemyLogHtml,
        logHtml: `${prefixHtml} ${enemyLogHtml}`,
      };
    }

    let rawDamage = baseAtk - Math.floor(player.def * 0.42) + variance;
    if (hadShield) {
      rawDamage = Math.round(rawDamage * 0.58);
    }

    const enemyDmg = Math.max(3, rawDamage);
    player.takeDamage(enemyDmg);
    this.tickPlayerTurnEffects();

    const shieldNote = hadShield ? ' (🛡️ amortiguado)' : '';
    const enemyLogHtml = `<strong>${this.enemy.name}</strong> ataca por <strong>${enemyDmg} HP</strong>${shieldNote}${specialNote}.`;

    return {
      outcome: player.hp <= 0 ? 'defeat' : 'turn',
      quote,
      enemyDmg,
      enemyMissed: false,
      enemyActionType: 'normal',
      playerLogHtml: prefixHtml,
      enemyLogHtml,
      logHtml: `${prefixHtml} ${enemyLogHtml}`,
    };
  }

  useFood(recipeKey, player, rng = Math.random) {
    if (!this.enemy) return { outcome: 'invalid' };
    const recipe = player.consumeFood(recipeKey);
    if (!recipe) return { outcome: 'invalid' };

    if (recipe.buff?.atkTurns) {
      this.susanaAtkBuffTurns = Math.max(this.susanaAtkBuffTurns, recipe.buff.atkTurns);
    }
    if (recipe.buff?.defTurns) {
      this.susanaDefBuffTurns = Math.max(this.susanaDefBuffTurns, recipe.buff.defTurns);
    }
    if (recipe.buff?.critTurns) {
      this.susanaCritBuffTurns = Math.max(this.susanaCritBuffTurns, recipe.buff.critTurns);
    }

    const prefix = `Susana come <strong>${recipe.emoji} ${recipe.name}</strong> (${recipe.shortEffect})!`;
    const turnResult = this.resolveEnemyTurn(player, prefix, rng);
    return {
      ...turnResult,
      action: 'food',
      recipe,
      sfx: 'heal',
      flashColor: '#ffd180',
      healLabel: `+${Math.min(recipe.hp, player.maxHp)} HP`,
    };
  }

  performAction(action, player, rng = Math.random) {
    if (!this.enemy) return { outcome: 'invalid' };

    if (action === 'flee') {
      if (this.enemy.isBoss) return { outcome: 'invalid' };
      const fledEnemy = this.enemy;
      return { outcome: 'fled', enemy: fledEnemy };
    }

    const critChance = player.critChance + (this.susanaCritBuffTurns > 0 ? 0.35 : 0);

    if (action === 'struggle') {
      const accuracy = 95;
      if (rng() * 100 >= accuracy) {
        player.takeDamage(3);
        const prefix = `💨 ¡Susana usó <strong>Forcejeo</strong> (75% ATQ · 95% prec.), pero falló y recibió -3 HP de retroceso!`;
        return {
          ...this.resolveEnemyTurn(player, prefix, rng),
          action,
          missed: true,
          playerDmg: 0,
          sfx: 'step',
          dmgColor: '#cbd5e1',
          dmgLabel: '💨 ¡FALLÓ!',
          shakeEnemy: false,
        };
      }
      const dmg = this.computeAttackDamage(75, player, { rng });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      player.takeDamage(3);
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
      const prefix = `⚡ ¡Susana usa <strong>Forcejeo</strong> (75% ATQ)! Inflige <strong>${dmg}</strong> (retroceso -3 HP).`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        playerDmg: dmg,
        sfx: 'hit',
        dmgColor: '#e2e8f0',
        dmgLabel: `-${dmg}`,
        shakeEnemy: true,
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

    // Ronroneo (curación + escudo: siempre acierta)
    if (action === 'purr') {
      const healPct = moveInfo.healPct ?? 45;
      const healAmount = Math.max(24, Math.round(player.maxHp * (healPct / 100)));
      player.heal(healAmount);
      const shieldTurns = moveInfo.shieldTurns || 1;
      this.susanaDefBuffTurns = Math.max(this.susanaDefBuffTurns, shieldTurns);
      const prefix = `💗 ¡Susana usó <strong>${moveInfo.name}</strong>! Recupera <strong>+${healAmount} HP</strong> (${healPct}%) y activa Escudo (${shieldTurns}t).`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        healAmount,
        healLabel: `💚 +${healAmount} HP`,
        sfx: 'heal',
        flashColor: '#ff99cc',
      };
    }

    // Chequeo de precisión estilo Pokémon
    if (accuracy < 100 && rng() * 100 >= accuracy) {
      const prefix = `💨 ¡Susana usó <strong>${moveInfo.name}</strong> (${powerPct}% ATQ · ${accuracy}% prec.), pero <strong>falló el ataque</strong>!`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        missed: true,
        playerDmg: 0,
        sfx: 'step',
        dmgColor: '#cbd5e1',
        dmgLabel: '💨 ¡FALLÓ!',
        shakeEnemy: false,
      };
    }

    const isCrit = rng() < critChance;
    const superEff = this.isSuperEffective(action);

    if (action === 'hug') {
      const dmg = this.computeAttackDamage(powerPct, player, { superEff: false, isCrit, rng });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (this.enemy.hp <= 0) {
        return this.buildVictory(`¡${moveInfo.name}!`, dmg, isCrit, 'hit', '#ffe285', null, action);
      }
      const prefix = `🐾 ¡Susana usó <strong>${moveInfo.name}</strong> (${powerPct}% ATQ)${isCrit ? ' ¡Crítico!' : ''}! Causa <strong>${dmg}</strong>.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        playerDmg: dmg,
        isCrit,
        sfx: 'hit',
        dmgColor: '#ffe285',
        dmgLabel: isCrit ? `💥 -${dmg} ¡CRÍT!` : `-${dmg}`,
        shakeEnemy: true,
      };
    }

    if (action === 'words') {
      const dmg = this.computeAttackDamage(powerPct, player, { superEff, isCrit, rng });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (this.enemy.hp <= 0) {
        return this.buildVictory(
          `¡${moveInfo.name}!`,
          dmg,
          isCrit,
          'magic',
          '#ffa6d8',
          '#f78fc4',
          action,
          superEff
        );
      }
      let stunText = '';
      if (moveInfo.canStun && !this.enemy.isFinalBoss && rng() < 0.35) {
        this.enemyStunned = true;
        stunText = ' 💫 ¡Aturdió al rival!';
      }
      const effText = superEff ? ' ¡Súper efectivo!' : '';
      const prefix = `💌 ¡Susana usó <strong>${moveInfo.name}</strong> (${powerPct}% ATQ)!${effText}${stunText} Causa <strong>${dmg}</strong>.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        playerDmg: dmg,
        isCrit,
        superEff,
        sfx: 'magic',
        flashColor: '#f78fc4',
        dmgColor: '#ffa6d8',
        dmgLabel: isCrit
          ? `💥 -${dmg} ¡CRÍT!`
          : superEff
            ? `✨ -${dmg} ¡EFECTIVO!`
            : `-${dmg}`,
        shakeEnemy: true,
      };
    }

    if (action === 'trust') {
      const dmg = this.computeAttackDamage(powerPct, player, { superEff, isCrit, rng });
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      this.enemyAtkDebuff = Math.min(10, this.enemyAtkDebuff + (moveInfo.evolved ? 4 : 3));
      let breakText = '';
      if (moveInfo.breaksCharge && this.enemyCharging) {
        this.enemyCharging = false;
        breakText = ' 💥 ¡Interrumpió su carga!';
      }
      if (this.enemy.hp <= 0) {
        return this.buildVictory(
          `¡${moveInfo.name}!`,
          dmg,
          isCrit,
          'magic',
          '#fff099',
          '#ffe285',
          action,
          superEff
        );
      }
      const effText = superEff ? ' ¡Súper efectivo!' : '';
      const prefix = `✨ ¡Susana usó <strong>${moveInfo.name}</strong> (${powerPct}% ATQ)!${effText}${breakText} Causa <strong>${dmg}</strong> y baja el ATQ rival.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        playerDmg: dmg,
        isCrit,
        superEff,
        sfx: 'magic',
        flashColor: '#ffe285',
        dmgColor: '#fff099',
        dmgLabel: isCrit
          ? `🌟 -${dmg} ¡CRÍT!`
          : superEff
            ? `🌟 -${dmg} ¡EFECTIVO!`
            : `✨ -${dmg}`,
        shakeEnemy: true,
      };
    }

    return { outcome: 'invalid' };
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
