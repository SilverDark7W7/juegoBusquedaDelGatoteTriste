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
      return {
        outcome: 'turn',
        quote,
        enemyDmg: 0,
        logHtml: `${prefixHtml} 💫 <strong>${this.enemy.name}</strong> quedó conmovido y perdió su turno.`,
      };
    }

    const hadShield = this.susanaDefBuffTurns > 0;
    const variance = Math.floor(rng() * 3) - 1;
    let baseAtk = this.enemy.atk + this.enemyAtkBuff - this.enemyAtkDebuff;
    let specialNote = '';

    // 1. Si estaba cargando, descarga su ataque poderoso avisado
    if (this.enemyCharging) {
      this.enemyCharging = false;
      let heavyRaw = Math.round((baseAtk * 1.6 - Math.floor(player.def * 0.45) + variance) * (hadShield ? 0.55 : 1));
      const enemyDmg = Math.max(3, heavyRaw);
      player.takeDamage(enemyDmg);
      this.tickPlayerTurnEffects();
      const shieldNote = hadShield ? ' (🛡️ amortiguado)' : '';
      return {
        outcome: player.hp <= 0 ? 'defeat' : 'turn',
        quote,
        enemyDmg,
        logHtml: `${prefixHtml} ⚡ <strong>${this.enemy.name}</strong> libera su ataque cargado por <strong>${enemyDmg} HP</strong>${shieldNote}!`,
      };
    }

    // 2. Posibilidad de habilidad especial única según el tipo de sombra emocional
    const roll = rng();
    if (roll < 0.28) {
      if (CHARGER_ENEMIES.has(this.enemy.key)) {
        this.enemyCharging = true;
        this.tickPlayerTurnEffects();
        return {
          outcome: 'turn',
          quote,
          enemyDmg: 0,
          logHtml: `${prefixHtml} 🔥 <strong>${this.enemy.name}</strong> acumula energía oscura... ¡Prepárate con Ronroneo o Chocolate!`,
        };
      }

      if (SILENCER_ENEMIES.has(this.enemy.key)) {
        let raw = Math.round((baseAtk * 0.78 - Math.floor(player.def * 0.45) + variance) * (hadShield ? 0.6 : 1));
        const enemyDmg = Math.max(2, raw);
        player.takeDamage(enemyDmg);
        this.tickPlayerTurnEffects();
        this.susanaSilencedTurns = 1;
        return {
          outcome: player.hp <= 0 ? 'defeat' : 'turn',
          quote,
          enemyDmg,
          logHtml: `${prefixHtml} 🔇 <strong>${this.enemy.name}</strong> causa <strong>${enemyDmg} HP</strong> y sella tu magia por 1 turno.`,
        };
      }

      if (DRAINER_ENEMIES.has(this.enemy.key)) {
        let raw = Math.round((baseAtk * 0.85 - Math.floor(player.def * 0.45) + variance) * (hadShield ? 0.6 : 1));
        const enemyDmg = Math.max(2, raw);
        player.takeDamage(enemyDmg);
        const drained = Math.min(player.mp, 5);
        if (drained > 0) player.spendMp(drained);
        this.tickPlayerTurnEffects();
        return {
          outcome: player.hp <= 0 ? 'defeat' : 'turn',
          quote,
          enemyDmg,
          logHtml: `${prefixHtml} 🌑 <strong>${this.enemy.name}</strong> causa <strong>${enemyDmg} HP</strong> y drena <strong>-${drained} MP</strong>.`,
        };
      }

      // Sombras de duda/engaño: aumentan ligeramente su presión emocional
      if (this.enemyAtkBuff < 3) {
        this.enemyAtkBuff += 1;
        specialNote = ' y aumenta su presión (+1 ATQ)';
      }
    }

    let rawDamage = baseAtk - Math.floor(player.def * 0.45) + variance;
    if (hadShield) {
      rawDamage = Math.round(rawDamage * 0.6);
    }

    const enemyDmg = Math.max(2, rawDamage);
    player.takeDamage(enemyDmg);
    this.tickPlayerTurnEffects();

    const shieldNote = hadShield ? ' (🛡️ amortiguado)' : '';
    const logHtml = `${prefixHtml} <strong>${this.enemy.name}</strong> ataca por <strong>${enemyDmg} HP</strong>${shieldNote}${specialNote}.`;

    return {
      outcome: player.hp <= 0 ? 'defeat' : 'turn',
      quote,
      enemyDmg,
      logHtml,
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
    };
  }

  performAction(action, player, rng = Math.random) {
    if (!this.enemy) return { outcome: 'invalid' };

    if (action === 'flee') {
      if (this.enemy.isBoss) return { outcome: 'invalid' };
      const fledEnemy = this.enemy;
      return { outcome: 'fled', enemy: fledEnemy };
    }

    const atkMult = this.susanaAtkBuffTurns > 0 ? 1.45 : 1.0;
    const critChance = player.critChance + (this.susanaCritBuffTurns > 0 ? 0.35 : 0);
    const isCrit = rng() < critChance;
    const mult = atkMult * (isCrit ? 1.5 : 1.0);

    if (action === 'struggle') {
      const dmg = Math.max(4, Math.round(player.atk * 0.7));
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      player.takeDamage(3);
      if (this.enemy.hp <= 0) {
        return this.buildVictory('¡Forcejeo!', dmg, false, 'hit', '#e2e8f0');
      }
      if (player.hp <= 0) {
        return {
          outcome: 'defeat',
          quote: this.pickEnemyQuote(rng),
          enemyDmg: 3,
          logHtml: `¡Susana usó Forcejeo (${dmg} daño), pero el cansancio la venció!`,
        };
      }
      const prefix = `⚡ ¡Susana usa <strong>Forcejeo</strong>! Inflige <strong>${dmg}</strong> (retroceso -3 HP).`;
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
    const evoMult = moveInfo?.powerMult || 1.0;
    const superEff = this.isSuperEffective(action);
    const effMult = superEff ? 1.25 : 1.0;

    if (action === 'hug') {
      const dmg = Math.round((player.atk + Math.floor(rng() * 4)) * mult * evoMult);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (this.enemy.hp <= 0) {
        return this.buildVictory(`¡${moveInfo.name}!`, dmg, isCrit, 'hit', '#ffe285');
      }
      const prefix = `🐾 ¡Susana usó <strong>${moveInfo.name}</strong>${isCrit ? ' (¡Crítico!)' : ''}! Causa <strong>${dmg}</strong>.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        playerDmg: dmg,
        isCrit,
        sfx: 'hit',
        dmgColor: '#ffe285',
        dmgLabel: isCrit ? `💖 -${dmg}!` : `-${dmg}`,
        shakeEnemy: true,
      };
    }

    if (action === 'words') {
      const dmg = Math.round((player.atk * 1.75 + 7) * mult * effMult * evoMult);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (this.enemy.hp <= 0) {
        return this.buildVictory(`¡${moveInfo.name}!`, dmg, isCrit, 'magic', '#ffa6d8', '#f78fc4');
      }
      let stunText = '';
      if (moveInfo.canStun && !this.enemy.isFinalBoss && rng() < 0.35) {
        this.enemyStunned = true;
        stunText = ' 💫 ¡Aturdió al rival!';
      }
      const effText = superEff ? ' ¡Súper efectivo!' : '';
      const prefix = `💌 ¡Susana usó <strong>${moveInfo.name}</strong>!${effText}${stunText} Causa <strong>${dmg}</strong>.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        playerDmg: dmg,
        isCrit,
        superEff,
        sfx: 'magic',
        flashColor: '#f78fc4',
        dmgColor: '#ffa6d8',
        dmgLabel: superEff ? `✨ -${dmg}!` : `-${dmg}`,
        shakeEnemy: true,
      };
    }

    if (action === 'purr') {
      const healAmount = (moveInfo.evolved ? 42 : 34) + player.level * 5;
      player.heal(healAmount);
      const shieldTurns = moveInfo.shieldTurns || 1;
      this.susanaDefBuffTurns = Math.max(this.susanaDefBuffTurns, shieldTurns);
      const prefix = `💗 ¡Susana usó <strong>${moveInfo.name}</strong>! Recupera <strong>+${healAmount} HP</strong> y activa Escudo (${shieldTurns}t).`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        healAmount,
        sfx: 'heal',
        flashColor: '#ff99cc',
      };
    }

    if (action === 'trust') {
      const dmg = Math.round((player.atk * 2.35 + 12) * mult * effMult * evoMult);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      this.enemyAtkDebuff = Math.min(8, this.enemyAtkDebuff + (moveInfo.evolved ? 4 : 3));
      let breakText = '';
      if (moveInfo.breaksCharge && this.enemyCharging) {
        this.enemyCharging = false;
        breakText = ' 💥 ¡Interrumpió su carga!';
      }
      if (this.enemy.hp <= 0) {
        return this.buildVictory(`¡${moveInfo.name}!`, dmg, isCrit, 'magic', '#fff099', '#ffe285');
      }
      const effText = superEff ? ' ¡Súper efectivo!' : '';
      const prefix = `✨ ¡Susana usó <strong>${moveInfo.name}</strong>!${effText}${breakText} Causa <strong>${dmg}</strong> y baja el ATQ rival.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        playerDmg: dmg,
        isCrit,
        superEff,
        sfx: 'magic',
        flashColor: '#ffe285',
        dmgColor: '#fff099',
        dmgLabel: superEff ? `🌟 -${dmg}!` : `✨ -${dmg}`,
        shakeEnemy: true,
      };
    }

    return { outcome: 'invalid' };
  }

  buildVictory(moveName, dmg, isCrit, sfx, dmgColor, flashColor = null) {
    return {
      outcome: 'victory',
      moveName,
      enemy: this.enemy,
      playerDmg: dmg,
      isCrit,
      sfx,
      dmgColor,
      flashColor,
      shakeEnemy: true,
    };
  }
}
