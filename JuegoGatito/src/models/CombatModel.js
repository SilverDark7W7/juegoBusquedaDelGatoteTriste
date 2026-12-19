export class CombatModel {
  constructor(bus) {
    this.bus = bus;
    this.enemy = null;
    this.enemyAtkDebuff = 0;
    this.susanaBuffTurns = 0;
  }

  get isActive() {
    return this.enemy !== null;
  }

  start(enemy) {
    this.enemy = enemy;
    this.enemyAtkDebuff = 0;
    this.susanaBuffTurns = 0;
    this.bus?.emit('combat:started', { enemy });
  }

  end() {
    this.enemy = null;
    this.enemyAtkDebuff = 0;
    this.susanaBuffTurns = 0;
    this.bus?.emit('combat:ended');
  }

  pickEnemyQuote(rng = Math.random) {
    if (!this.enemy || !this.enemy.quotes.length) return '';
    return this.enemy.quotes[Math.floor(rng() * this.enemy.quotes.length)];
  }

  resolveEnemyTurn(player, prefixHtml, rng = Math.random) {
    if (!this.enemy || this.enemy.hp <= 0) {
      return { outcome: 'idle' };
    }

    if (this.susanaBuffTurns > 0) {
      this.susanaBuffTurns -= 1;
    }

    const quote = this.pickEnemyQuote(rng);
    const variance = Math.floor(rng() * 3) - 1;
    const rawDamage =
      this.enemy.atk - this.enemyAtkDebuff - Math.floor(player.def * 0.45) + variance;
    const enemyDmg = Math.max(2, rawDamage);

    player.takeDamage(enemyDmg);

    const logHtml = `${prefixHtml} ${this.enemy.name} hiere tu corazón por <strong>${enemyDmg} HP</strong>.`;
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

    if (recipe.buff) {
      this.susanaBuffTurns = 2;
    }

    const prefix = `Susana disfruta <strong>${recipe.emoji} ${recipe.name}</strong> y siente el calor del hogar.`;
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

    const buffMult = this.susanaBuffTurns > 0 ? 1.3 : 1.0;
    const isCrit = rng() < player.critChance;
    const mult = buffMult * (isCrit ? 1.5 : 1.0);

    if (action === 'hug') {
      const dmg = Math.round((player.atk + Math.floor(rng() * 4)) * mult);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (this.enemy.hp <= 0) {
        return this.buildVictory('¡Abrazo Valiente!', dmg, isCrit, 'hit', '#ffe285');
      }
      const prefix = `¡Abrazo Valiente${isCrit ? ' Crítico' : ''}! Debilitas la sombra por <strong>${dmg}</strong>.`;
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
      if (!player.spendMp(8)) return { outcome: 'invalid' };
      const dmg = Math.round((player.atk * 1.7 + 6) * mult);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      if (this.enemy.hp <= 0) {
        return this.buildVictory('¡Palabras Bonitas!', dmg, isCrit, 'magic', '#ffa6d8', '#f78fc4');
      }
      const prefix = `¡Palabras Bonitas! Un destello sincero inflige <strong>${dmg}</strong>.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        playerDmg: dmg,
        isCrit,
        sfx: 'magic',
        flashColor: '#f78fc4',
        dmgColor: '#ffa6d8',
        dmgLabel: `-${dmg}`,
        shakeEnemy: true,
      };
    }

    if (action === 'purr') {
      if (!player.spendMp(10)) return { outcome: 'invalid' };
      const healAmount = 30 + player.level * 4;
      player.heal(healAmount);
      const prefix = `💗 Ronroneo de Calma recupera <strong>+${healAmount} HP</strong>.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        healAmount,
        sfx: 'heal',
        flashColor: '#ff99cc',
      };
    }

    if (action === 'trust') {
      if (!player.spendMp(14)) return { outcome: 'invalid' };
      const dmg = Math.round((player.atk * 2.25 + 10) * mult);
      this.enemy.hp = Math.max(0, this.enemy.hp - dmg);
      this.enemyAtkDebuff = Math.min(6, this.enemyAtkDebuff + 2);
      if (this.enemy.hp <= 0) {
        return this.buildVictory('¡Confianza Pura!', dmg, isCrit, 'magic', '#fff099', '#ffe285');
      }
      const prefix = `✨ Confianza Pura inflige <strong>${dmg}</strong> y baja el ataque de la sombra.`;
      return {
        ...this.resolveEnemyTurn(player, prefix, rng),
        action,
        playerDmg: dmg,
        isCrit,
        sfx: 'magic',
        flashColor: '#ffe285',
        dmgColor: '#fff099',
        dmgLabel: `✨ -${dmg}`,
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
