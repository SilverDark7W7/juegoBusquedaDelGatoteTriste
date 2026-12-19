import { GAME_PHASES } from '../models/GameStateModel.js';

export class CombatController {
  constructor({
    combatModel,
    combatView,
    playerModel,
    worldModel,
    gameState,
    scene3DView,
    audioView,
    hudView,
    modalsView,
    onExitPointerLock,
    onAutoSave,
    hasSave,
  }) {
    this.model = combatModel;
    this.view = combatView;
    this.player = playerModel;
    this.world = worldModel;
    this.gameState = gameState;
    this.scene3D = scene3DView;
    this.audio = audioView;
    this.hud = hudView;
    this.modals = modalsView;
    this.onExitPointerLock = onExitPointerLock;
    this.onAutoSave = onAutoSave;
    this.hasSave = hasSave;

    this.turnLocked = false;
    this.pendingTimers = [];

    this.bindEvents();
  }

  clearTimers() {
    for (const t of this.pendingTimers) clearTimeout(t);
    this.pendingTimers = [];
  }

  schedule(fn, ms) {
    const id = setTimeout(() => {
      this.pendingTimers = this.pendingTimers.filter((t) => t !== id);
      fn();
    }, ms);
    this.pendingTimers.push(id);
    return id;
  }

  bindEvents() {
    this.view.cmdHug.addEventListener('click', () => this.handleAction('hug'));
    this.view.cmdWords.addEventListener('click', () => this.handleAction('words'));
    this.view.cmdPurr.addEventListener('click', () => this.handleAction('purr'));
    this.view.cmdTrust.addEventListener('click', () => this.handleAction('trust'));
    this.view.cmdStruggle?.addEventListener('click', () => this.handleAction('struggle'));
    this.view.cmdFlee.addEventListener('click', () => this.handleAction('flee'));
    this.view.btnToggleFood.addEventListener('click', () => {
      if (this.turnLocked) return;
      this.view.toggleFoodPanel(this.player, (foodKey) => this.handleFood(foodKey));
    });
  }

  start(enemy) {
    this.clearTimers();
    this.turnLocked = false;
    this.onExitPointerLock?.();
    this.hud.setVisible(false);
    this.scene3D?.startBattle(enemy, this.world.theme);
    this.gameState.setPhase(GAME_PHASES.COMBAT);
    this.model.start(enemy);
    this.scene3D?.syncBattleStatuses(this.model);
    this.view.open(enemy, this.player, this.model, (foodKey) => this.handleFood(foodKey));
  }

  close(nextPhase = GAME_PHASES.EXPLORING) {
    this.clearTimers();
    this.turnLocked = false;
    this.model.end();
    this.view.close();
    this.gameState.setPhase(nextPhase);
    if (nextPhase === GAME_PHASES.EXPLORING) {
      this.hud.setVisible(true);
    }
  }

  handleFood(recipeKey) {
    if (!this.model.isActive || this.turnLocked) return;
    const result = this.model.useFood(recipeKey, this.player);
    if (result.outcome === 'invalid') return;

    this.view.hideFoodPanel();
    this.playTurnSequence(result);
  }

  handleAction(action) {
    if (!this.model.isActive || this.turnLocked) return;
    const result = this.model.performAction(action, this.player);
    if (result.outcome === 'invalid') return;

    if (result.outcome === 'fled') {
      const bx = this.player.x + Math.sin(this.player.yaw) * 2.2;
      const bz = this.player.z + Math.cos(this.player.yaw) * 2.2;
      if (!this.world.collidesAt(bx, bz, this.player.radius)) {
        this.player.x = bx;
        this.player.z = bz;
      }
      this.world.setEnemyFleeCooldown(result.enemy.id, 1.8);
      this.hud.setLog(`Susana respira hondo y se aleja de ${result.enemy.name} por ahora.`);
      this.close(GAME_PHASES.EXPLORING);
      return;
    }

    this.view.hideFoodPanel();
    this.playTurnSequence(result);
  }

  /**
   * Secuencia cinematográfica estilo Pokémon:
   * 1) Ataque / curación de Susana en 3D + número flotante sobre el objetivo
   * 2) Si el rival cae -> animación de victoria 3D
   * 3) Si sigue en pie -> turno y animación 3D del enemigo sobre Susana
   */
  playTurnSequence(result) {
    this.turnLocked = true;
    this.view.setLocked(true, this.model, this.player);

    // Fase 1: Animación 3D de Susana
    this.scene3D?.playBattlePlayerAction({
      action: result.action,
      missed: Boolean(result.missed),
      isCrit: Boolean(result.isCrit),
      superEff: Boolean(result.superEff),
    });

    if (result.sfx) this.audio.playSfx(result.sfx);
    if (result.playerLogHtml) {
      this.view.setTurnFeedback({ logHtml: result.playerLogHtml });
    }

    const impactDelay = result.action === 'purr' || result.action === 'food' ? 180 : 320;
    this.schedule(() => {
      if (!this.model.isActive) return;

      if (result.flashColor) this.view.flash(result.flashColor);
      if (result.shakeEnemy) this.view.shakeEnemy();

      if (result.dmgLabel) {
        const anchor = this.scene3D?.getBattleScreenAnchor('enemy') || { xPct: 68, yPct: 30 };
        this.view.spawnDamageNumber(result.dmgLabel, result.dmgColor, anchor);
      }
      if (result.healLabel) {
        const anchor = this.scene3D?.getBattleScreenAnchor('susana') || { xPct: 28, yPct: 58 };
        this.view.spawnDamageNumber(result.healLabel, '#86efac', anchor);
      }

      this.scene3D?.syncBattleStatuses(this.model);
      this.view.update(this.model, this.player);

      if (result.outcome === 'victory') {
        this.scene3D?.playBattleVictory();
        this.audio.playSfx('chest');
        this.schedule(() => {
          if (!this.model.isActive) return;
          this.handleVictory(result);
        }, 880);
        return;
      }

      // Fase 2: Turno del Enemigo en 3D
      this.schedule(() => {
        if (!this.model.isActive) return;

        this.scene3D?.playBattleEnemyAction({
          actionType: result.enemyActionType || 'normal',
          missed: Boolean(result.enemyMissed),
        });
        this.view.setTurnFeedback({
          quote: result.quote,
          logHtml: result.enemyLogHtml || result.logHtml,
        });

        const enemyImpactDelay = result.enemyActionType === 'stunned' || result.enemyActionType === 'charge_start' ? 220 : 340;
        this.schedule(() => {
          if (!this.model.isActive) return;

          const susanaAnchor = this.scene3D?.getBattleScreenAnchor('susana') || { xPct: 28, yPct: 58 };
          if (result.enemyMissed) {
            this.audio.playSfx('step');
            this.view.spawnDamageNumber('💨 ¡ESQUIVADO!', '#93c5fd', susanaAnchor);
          } else if (result.enemyDmg > 0) {
            this.audio.playSfx('hit');
            this.view.shakeSusana();
            this.view.flash('#fb7185');
            this.view.spawnDamageNumber(`-${result.enemyDmg} HP`, '#fda4af', susanaAnchor);
          } else if (result.enemyActionType === 'charge_start') {
            this.audio.playSfx('magic');
            const enemyAnchor = this.scene3D?.getBattleScreenAnchor('enemy') || { xPct: 68, yPct: 30 };
            this.view.spawnDamageNumber('🔥 ¡CARGANDO!', '#fb923c', enemyAnchor);
          } else if (result.enemyActionType === 'stunned') {
            const enemyAnchor = this.scene3D?.getBattleScreenAnchor('enemy') || { xPct: 68, yPct: 30 };
            this.view.spawnDamageNumber('💫 ¡ATURDIDO!', '#fde047', enemyAnchor);
          }

          this.scene3D?.syncBattleStatuses(this.model);
          this.view.setTurnFeedback({ quote: result.quote, logHtml: result.logHtml });

          if (result.outcome === 'defeat') {
            this.view.update(this.model, this.player);
            this.schedule(() => {
              const remainingLives = this.player.loseLife();
              this.close(GAME_PHASES.DEFEAT);
              this.modals.openDefeat({
                hasSave: Boolean(this.hasSave?.()),
                remainingLives,
                maxLives: this.player.maxLives,
              });
            }, 520);
            return;
          }

          this.turnLocked = false;
          this.view.setLocked(false, this.model, this.player);
        }, enemyImpactDelay);
      }, 420);
    }, impactDelay);
  }

  handleVictory(result) {
    const enemy = result.enemy;
    this.world.markObjectRemoved(enemy.id);
    this.player.recordEnemyDefeat(Boolean(enemy.isFinalBoss));
    const leveledUp = this.player.gainXp(enemy.xp);
    this.onAutoSave?.();

    this.hud.showToast(
      leveledUp ? `🌟 ¡Subiste a Nivel ${this.player.level}!` : `✨ ¡Disipaste a ${enemy.name}!`
    );
    const extraMsg = enemy.isFinalBoss
      ? ' ¡El camino hacia tu Gatote Negro está libre!'
      : enemy.isGuardian
        ? ' ¡El Portal al siguiente nivel está despejado!'
        : '';
    this.hud.setLog(
      `${result.moveName} Disipaste a <strong>${enemy.name}</strong> (+${enemy.xp} XP).${extraMsg}`
    );

    this.close(GAME_PHASES.EXPLORING);
  }
}
