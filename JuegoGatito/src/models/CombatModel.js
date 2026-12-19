import { MOVES_DATA } from './PlayerModel.js';

const SUPER_EFFECTIVE_MAP = {
  words: new Set(['duda', 'silencio', 'soledad', 'nostalgia', 'inseguridad', 'distancia', 'rutina']),
  trust: new Set(['miedo', 'vacio', 'culpa', 'rabia', 'orgullo', 'desvelo', 'celos', 'desconfianza', 'rencor']),
};

export class CombatModel {
  constructor(bus) {
    this.bus = bus;
    this.enemy = null;
    this.enemyAtkDebuff = 0;
    this.susanaAtkBuffTurns = 0;
    this.susanaDefBuffTurns = 0;
    this.susanaCritBuffTurns = 0;
  }

  get isActive() {
    return this.enemy !== null;
  }

  // Backward-compatible getter for tests/UI
  get susanaBuffTurns() {
    return this.susanaAtkBuffTurns;
  }

  set susanaBuffTurns(v) {
    this.susanaAtkBuffTurns = v;
  }

  start(enemy) {
    this.enemy = enemy;
    this.enemyAtkDebuff = 0;
    this.susanaAtkBuffTurns = 0;
    this.susanaDefBuffTurns = 0;
    this.susanaCritBuffTurns = 0;
    this.bus?.emit('combat:started', { enemy });
  }

  end() {
    this.enemy = null;
    this.enemyAtkDebuff = 0;
    this.susanaAtkBuffTurns = 0;
    this.susanaDefBuffTurns = 0;
    this.susanaCritBuffTurns = 0;
    this.bus?.emit('combat:ended');
  }

  isSuperEffective(moveKey) {
    if (!this.enemy) return false;
    return Boolean(SUPER_EFFECTIVE_MAP[moveKey]?.has(this.enemy.key));
  }

  pickEnemyQuote(rng = Math.random) {
    if (!this.enemy || !this.enemy.quotes.length) return '';
    return this.enemy.quotes[Math.floor(rng() * this.enemy.quotes.length)];
  }

  resolveEnemyTurn(player, prefixHtml, rng = Math.random) {
    if (!this.enemy || this.enemy.hp <= 0) {
      return { outcome: 'idle' };
    }

    const quote = this.pickEnemyQuote(rng);
    const variance = Math.floor(rng() * 3) - 1;
    let rawDamage =
      this.enemy.atk - this.enemyAtkDebuff - Math.floor(player.def * 0.45) + variance;

    if (this.susanaDefBuffTurns > 0) {
      rawDamage = Math.round(rawDamage * 0.6);
    }

    const enemyDmg = Math.max(2, rawDamage);
    player.takeDamage(enemyDmg);

    if (this.susanaAtkBuffTurns > 0) this.susanaAtkBuffTurns -= 1;
    if (this.susanaDefBuffTurns > 0) this.susanaDefBuffTurns -= 1;
    if (this.susanaCritBuffTurns > 0) this.susanaCritBuffTurns -= 1;

    const shieldNote = this.susanaDefBuffTurns > 0 ? ' (🛡️ amortiguado)' : '';
    const logHtml = `${prefixHtml} <strong>${this.enemy.name}</strong> ataca y causa <strong>${enemyDmg} HP</strong>${shieldNote}.`;
    const defeated = player.hp <= 0;

    return {
      outcome: defeated ? 'defeat' : 'turn',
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

    // Fallback estilo Pokémon ("Forcejeo") si se agotaron todos los PP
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

    if (!MOVES_DATA[action] || !player.spendMoveCost(action)) {
      return { outcome: 'invalid' };
    }

    const superEff = this.isSuperEffective(action);
    const effMult = superEff ? 1.25 : 1.0;

    if (action === 'hug') {
      const dmg = Math.round((player.atk + Math.floor(rng() * 4)) * mult);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (this.enemy.hp <= 0) {
        return this.buildVictory('¡Abrazo Valiente!', dmg, isCrit, 'hit', '#ffe285');
      }
      const prefix = `🐾 ¡Susana usó <strong>Abrazo Valiente</strong>${isCrit ? ' (¡Golpe Crítico!)' : ''}! Causa <strong>${dmg}</strong>.`;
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
      const dmg = Math.round((player.atk * 1.75 + 7) * mult * effMult);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (this.enemy.hp <= 0) {
        return this.buildVictory('¡Palabras Bonitas!', dmg, isCrit, 'magic', '#ffa6d8', '#f78fc4');
      }
      const effText = superEff ? ' ¡Es súper efectivo!' : '';
      const prefix = `💌 ¡Susana usó <strong>Palabras Bonitas</strong>!${effText} Causa <strong>${dmg}</strong>.`;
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
      const healAmount = 34 + player.level * 5;
      player.heal(healAmount);
      this.susanaDefBuffTurns = Math.max(this.susanaDefBuffTurns, 1);
      const prefix = `💗 ¡Susana usó <strong>Ronroneo</strong>! Recupera <strong>+${healAmount} HP</strong> y sube su defensa.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        healAmount,
        sfx: 'heal',
        flashColor: '#ff99cc',
      };
    }

    if (action === 'trust') {
      const dmg = Math.round((player.atk * 2.35 + 12) * mult * effMult);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      this.enemyAtkDebuff = Math.min(8, this.enemyAtkDebuff + 3);
      if (this.enemy.hp <= 0) {
        return this.buildVictory('¡Luz de Confianza!', dmg, isCrit, 'magic', '#fff099', '#ffe285');
      }
      const effText = superEff ? ' ¡Es súper efectivo!' : '';
      const prefix = `✨ ¡Susana usó <strong>Luz de Confianza</strong>!${effText} Causa <strong>${dmg}</strong> y baja el ATQ rival.`;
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
