import { GAME_PHASES } from '../models/GameStateModel.js';
import { computeTimingDurationMs } from '../models/CombatModel.js';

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
    onLevelUp,
    onAutoSave,
    onCombatProgress,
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
    this.onLevelUp = onLevelUp;
    this.onAutoSave = onAutoSave;
    this.onCombatProgress = onCombatProgress;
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
    this.view.cmdUltimate?.addEventListener('click', () => this.handleAction('ultimate'));
    this.view.cmdAk47?.addEventListener('click', () => this.handleAction('ak47'));
    this.view.cmdStruggle?.addEventListener('click', () => this.handleAction('struggle'));
    this.view.cmdFlee.addEventListener('click', () => this.handleAction('flee'));
    this.view.btnToggleFood.addEventListener('click', () => {
      if (this.turnLocked) return;
      this.view.toggleFoodPanel(this.player, (foodKey) => this.handleFood(foodKey));
    });
  }

  start(enemy, { ambush = false } = {}) {
    this.clearTimers();
    this.turnLocked = false;
    this.onExitPointerLock?.();
    this.hud.setVisible(false);
    this.scene3D?.startBattle(enemy, this.world.theme);
    this.gameState.setPhase(GAME_PHASES.COMBAT);
    const startInfo = this.model.start(enemy, { ambush, player: this.player });
    this.onCombatProgress?.({
      type: 'encounter',
      enemy,
      ambush: Boolean(startInfo.ambush),
    });
    this.scene3D?.syncBattleStatuses(this.model);
    this.view.open(enemy, this.player, this.model, (foodKey) => this.handleFood(foodKey), startInfo);

    if (enemy.isBoss) {
      this.turnLocked = true;
      this.view.setLocked(true, this.model, this.player);
      this.audio.playSfx('bossIntro');
      this.scene3D?.playBattleBossEntrance();
      this.view.playBossIntro(enemy).then(() => {
        if (!this.model.isActive) return;
        this.turnLocked = false;
        this.view.setLocked(false, this.model, this.player);
      });
    }

    if (startInfo.ambush) {
      this.audio.playSfx('combo');
      this.view.flash('#ffe680');
      this.schedule(() => {
        if (!this.model.isActive) return;
        const anchor = this.scene3D?.getBattleScreenAnchor('enemy') || { xPct: 68, yPct: 30 };
        this.view.spawnDamageNumber(`🐾 ¡EMBOSCADA! -${startInfo.ambushDmg}`, '#ffe680', anchor);
      }, 140);
    }
  }

  close(nextPhase = GAME_PHASES.EXPLORING) {
    this.clearTimers();
    this.view.cancelActiveTiming();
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
    const result = this.model.performFoodPhase(recipeKey, this.player);
    if (result.outcome === 'invalid') return;

    this.view.hideFoodPanel();
    this.playPlayerThenEnemy(result);
  }

  async handleAction(action) {
    if (!this.model.isActive || this.turnLocked) return;

    if (action === 'flee') {
      const fleeRes = this.model.performPlayerMove('flee', this.player);
      if (fleeRes.outcome !== 'fled') return;
      const bx = this.player.x + Math.sin(this.player.yaw) * 2.2;
      const bz = this.player.z + Math.cos(this.player.yaw) * 2.2;
      if (!this.world.collidesAt(bx, bz, this.player.radius)) {
        this.player.x = bx;
        this.player.z = bz;
      }
      this.world.setEnemyFleeCooldown(fleeRes.enemy.id, 1.8);
      this.hud.setLog(`Susana respira hondo y se aleja de ${fleeRes.enemy.name} por ahora.`);
      this.close(GAME_PHASES.EXPLORING);
      return;
    }

    // Validar rápido antes de mostrar barra de ritmo
    if (action === 'ultimate' && (this.player.bondGauge || 0) < 100) return;
    if (action === 'ak47' && (this.player.ak47Ammo || 0) <= 0) return;
    if (
      action !== 'struggle' &&
      action !== 'ultimate' &&
      action !== 'ak47' &&
      (this.model.isMoveSilenced(action) || !this.player.canUseMove(action))
    ) {
      return;
    }

    this.view.hideFoodPanel();
    this.turnLocked = true;
    this.view.setLocked(true, this.model, this.player);

    // Barra interactiva de ritmo (más suave al inicio, más rápida contra enemigos difíciles/jefes)
    let timingBonus = 'none';
    if (
      action === 'hug' ||
      action === 'words' ||
      action === 'trust' ||
      action === 'struggle' ||
      action === 'ak47'
    ) {
      const wideWindow = Boolean(this.player.hasPerk?.('sharp_timing'));
      const durationMs = computeTimingDurationMs(this.model.enemy, {
        mode: 'attack',
        bossPhase2: Boolean(this.model.bossPhase2),
      });
      timingBonus = await this.view.runActiveTiming({
        mode: 'attack',
        wideWindow,
        durationMs,
      });
      if (!this.model.isActive) return;
    }

    const biomeKey = this.world.getBiomeAt(this.player.x, this.player.z)?.key;
    const result = this.model.performPlayerMove(action, this.player, {
      timingBonus,
      biomeKey,
    });
    if (result.outcome === 'invalid') {
      this.turnLocked = false;
      this.view.setLocked(false, this.model, this.player);
      return;
    }

    this.playPlayerThenEnemy(result);
  }

  playPlayerThenEnemy(pRes) {
    this.turnLocked = true;
    this.view.setLocked(true, this.model, this.player);

    // Fase 1: Animación 3D de Susana
    this.scene3D?.playBattlePlayerAction({
      action: pRes.action,
      missed: Boolean(pRes.missed),
      isCrit: Boolean(pRes.isCrit),
      superEff: Boolean(pRes.superEff || pRes.comboTriggered),
    });

    if (pRes.sfx) this.audio.playSfx(pRes.sfx);
    if (pRes.playerLogHtml) {
      this.view.setTurnFeedback({ logHtml: pRes.playerLogHtml });
    }

    const impactDelay =
      pRes.action === 'purr' || pRes.action === 'food'
        ? 180
        : pRes.action === 'ak47'
          ? 760
          : pRes.action === 'ultimate'
            ? 440
            : 310;

    this.schedule(() => {
      if (!this.model.isActive) return;

      if (pRes.flashColor) this.view.flash(pRes.flashColor);
      if (pRes.shakeEnemy) this.view.shakeEnemy();

      if (pRes.comboTriggered) {
        this.onCombatProgress?.({ type: 'combo' });
      }
      if (pRes.dmgLabel) {
        const anchor = this.scene3D?.getBattleScreenAnchor('enemy') || { xPct: 68, yPct: 30 };
        this.view.spawnDamageNumber(pRes.dmgLabel, pRes.dmgColor, anchor);
      }
      if (pRes.healLabel) {
        const anchor = this.scene3D?.getBattleScreenAnchor('susana') || { xPct: 28, yPct: 58 };
        this.view.spawnDamageNumber(pRes.healLabel, '#86efac', anchor);
      }
      if (pRes.bossPhase2Triggered) {
        this.audio.playSfx('alert');
        this.view.flash('#d946ef');
        const anchor = this.scene3D?.getBattleScreenAnchor('enemy') || { xPct: 68, yPct: 25 };
        this.view.spawnDamageNumber('🔥 ¡FASE 2 · ESCUDO!', '#f0abfc', anchor);
      }

      this.scene3D?.syncBattleStatuses(this.model);
      this.view.update(this.model, this.player);

      if (pRes.outcome === 'victory') {
        this.scene3D?.playBattleVictory();
        this.audio.playSfx('chest');
        this.schedule(() => {
          if (!this.model.isActive) return;
          this.handleVictory(pRes);
        }, 860);
        return;
      }

      if (pRes.outcome === 'defeat') {
        this.schedule(() => this.handleDefeat(), 480);
        return;
      }

      // Fase 2: Turno del Enemigo con Bloqueo/Parry Activo si no está aturdido
      this.schedule(async () => {
        if (!this.model.isActive) return;

        let parryBonus = 'none';
        if (!this.model.enemyStunned) {
          const wideWindow = Boolean(this.player.hasPerk?.('sharp_timing'));
          const durationMs = computeTimingDurationMs(this.model.enemy, {
            mode: 'parry',
            bossPhase2: Boolean(this.model.bossPhase2),
          });
          parryBonus = await this.view.runActiveTiming({
            mode: 'parry',
            wideWindow,
            durationMs,
          });
          if (!this.model.isActive) return;
        }

        const eRes = this.model.resolveEnemyTurn(this.player, pRes.playerLogHtml, Math.random, {
          parryBonus,
        });

        this.scene3D?.playBattleEnemyAction({
          actionType: eRes.enemyActionType || 'normal',
          missed: Boolean(eRes.enemyMissed),
        });
        this.view.setTurnFeedback({
          quote: eRes.quote,
          logHtml: eRes.enemyLogHtml || eRes.logHtml,
        });

        const enemyImpactDelay =
          eRes.enemyActionType === 'stunned' || eRes.enemyActionType === 'charge_start' ? 200 : 320;

        this.schedule(() => {
          if (!this.model.isActive) return;

          const susanaAnchor = this.scene3D?.getBattleScreenAnchor('susana') || { xPct: 28, yPct: 58 };
          const enemyAnchor = this.scene3D?.getBattleScreenAnchor('enemy') || { xPct: 68, yPct: 30 };

          if (eRes.enemyMissed) {
            this.audio.playSfx('step');
            this.view.spawnDamageNumber('💨 ¡ESQUIVADO!', '#93c5fd', susanaAnchor);
          } else if (eRes.enemyDmg > 0) {
            if (eRes.parryBonus === 'perfect') {
              this.onCombatProgress?.({ type: 'perfect_parry' });
              this.audio.playSfx('parry');
              this.scene3D?.playBattleParry(true);
              this.view.flash('#7effd4');
              this.view.spawnDamageNumber(`🛡️ ¡PARRY! -${eRes.enemyDmg}`, '#6ee7b7', susanaAnchor);
              if (eRes.counterDmg > 0) {
                this.view.shakeEnemy();
                this.view.spawnDamageNumber(`⚡ -${eRes.counterDmg} REFLEJO`, '#fde047', enemyAnchor);
              }
            } else if (eRes.parryBonus === 'good') {
              this.audio.playSfx('parry');
              this.scene3D?.playBattleParry(false);
              this.view.spawnDamageNumber(`🛡️ -${eRes.enemyDmg}`, '#93c5fd', susanaAnchor);
            } else {
              this.audio.playSfx('hit');
              this.view.shakeSusana();
              this.view.flash('#fb7185');
              this.view.spawnDamageNumber(`-${eRes.enemyDmg} HP`, '#fda4af', susanaAnchor);
            }
          } else if (eRes.enemyActionType === 'charge_start') {
            this.audio.playSfx('magic');
            this.view.spawnDamageNumber('🔥 ¡CARGANDO!', '#fb923c', enemyAnchor);
          } else if (eRes.enemyActionType === 'stunned') {
            this.view.spawnDamageNumber('💫 ¡ATURDIDO!', '#fde047', enemyAnchor);
          }

          this.scene3D?.syncBattleStatuses(this.model);
          this.view.setTurnFeedback({ quote: eRes.quote, logHtml: eRes.logHtml });

          if (eRes.outcome === 'defeat') {
            this.view.update(this.model, this.player);
            this.schedule(() => this.handleDefeat(), 500);
            return;
          }

          this.turnLocked = false;
          this.view.setLocked(false, this.model, this.player);
        }, enemyImpactDelay);
      }, 360);
    }, impactDelay);
  }

  handleDefeat() {
    const remainingLives = this.player.loseLife();
    this.close(GAME_PHASES.DEFEAT);
    this.modals.openDefeat({
      hasSave: Boolean(this.hasSave?.()),
      remainingLives,
      maxLives: this.player.maxLives,
    });
  }

  handleVictory(result) {
    const enemy = result.enemy;
    this.world.markObjectRemoved(enemy.id);
    this.player.recordEnemyDefeat(Boolean(enemy.isFinalBoss));
    this.onCombatProgress?.({ type: 'victory', enemy });
    if (enemy.isRoamingBoss) {
      this.player.addSpice(1);
    }
    const leveledUp = this.player.gainXp(enemy.xp);
    this.onAutoSave?.();

    this.hud.showToast(
      leveledUp
        ? `🌟 ¡Subiste a Nivel ${this.player.level}! Elige una mejora`
        : enemy.isRoamingBoss
          ? `🏆 ¡Derrotaste al jefe errante ${enemy.name}! (+1 ✨ Especia Mágica)`
          : `✨ ¡Disipaste a ${enemy.name}!`
    );
    const extraMsg = enemy.isFinalBoss
      ? ' ¡El camino hacia tu Gatote Negro está libre!'
      : enemy.isRoamingBoss
        ? ' ¡Dejó caer una ✨ Especia Mágica para tus recetas!'
        : enemy.isGuardian
          ? ' ¡El Portal al siguiente nivel está despejado!'
          : '';
    this.hud.setLog(
      `${result.moveName} Venciste a <strong>${enemy.name}</strong> (+${enemy.xp} XP).${extraMsg}`
    );

    this.close(GAME_PHASES.EXPLORING);
    if (leveledUp) {
      this.onLevelUp?.();
    }
  }
}
