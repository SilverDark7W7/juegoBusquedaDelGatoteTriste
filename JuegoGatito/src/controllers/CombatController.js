import { GAME_PHASES } from '../models/GameStateModel.js';

export class CombatController {
  constructor({
    combatModel,
    combatView,
    playerModel,
    worldModel,
    gameState,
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
    this.audio = audioView;
    this.hud = hudView;
    this.modals = modalsView;
    this.onExitPointerLock = onExitPointerLock;
    this.onAutoSave = onAutoSave;
    this.hasSave = hasSave;

    this.bindEvents();
  }

  bindEvents() {
    this.view.cmdHug.addEventListener('click', () => this.handleAction('hug'));
    this.view.cmdWords.addEventListener('click', () => this.handleAction('words'));
    this.view.cmdPurr.addEventListener('click', () => this.handleAction('purr'));
    this.view.cmdTrust.addEventListener('click', () => this.handleAction('trust'));
    this.view.cmdStruggle?.addEventListener('click', () => this.handleAction('struggle'));
    this.view.cmdFlee.addEventListener('click', () => this.handleAction('flee'));
    this.view.btnToggleFood.addEventListener('click', () => {
      this.view.toggleFoodPanel(this.player, (foodKey) => this.handleFood(foodKey));
    });
  }

  start(enemy) {
    this.onExitPointerLock?.();
    this.gameState.setPhase(GAME_PHASES.COMBAT);
    this.model.start(enemy);
    this.view.open(enemy, this.player, this.model, (foodKey) => this.handleFood(foodKey));
  }

  close(nextPhase = GAME_PHASES.EXPLORING) {
    this.model.end();
    this.view.close();
    this.gameState.setPhase(nextPhase);
  }

  handleFood(recipeKey) {
    if (!this.model.isActive) return;
    const result = this.model.useFood(recipeKey, this.player);
    if (result.outcome === 'invalid') return;

    this.audio.playSfx(result.sfx);
    this.view.flash(result.flashColor);
    this.view.renderFoodPanel(this.player, (k) => this.handleFood(k));
    this.applyTurnResult(result);
  }

  handleAction(action) {
    if (!this.model.isActive) return;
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

    if (result.sfx) this.audio.playSfx(result.sfx);
    if (result.flashColor) this.view.flash(result.flashColor);
    if (result.shakeEnemy) this.view.shakeEnemy();
    if (result.dmgLabel) this.view.spawnDamageNumber(result.dmgLabel, result.dmgColor);

    if (result.outcome === 'victory') {
      this.handleVictory(result);
      return;
    }

    this.applyTurnResult(result);
  }

  applyTurnResult(result) {
    this.audio.playSfx('hit');
    this.view.shakeSusana();
    this.view.setTurnFeedback({ quote: result.quote, logHtml: result.logHtml });
    this.view.update(this.model, this.player);

    if (result.outcome === 'defeat') {
      const remainingLives = this.player.loseLife();
      this.close(GAME_PHASES.DEFEAT);
      this.modals.openDefeat({
        hasSave: Boolean(this.hasSave?.()),
        remainingLives,
        maxLives: this.player.maxLives,
      });
    }
  }

  handleVictory(result) {
    const enemy = result.enemy;
    this.world.markObjectRemoved(enemy.id);
    this.player.recordEnemyDefeat(Boolean(enemy.isFinalBoss));
    const leveledUp = this.player.gainXp(enemy.xp);
    this.onAutoSave?.();

    this.audio.playSfx('chest');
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
