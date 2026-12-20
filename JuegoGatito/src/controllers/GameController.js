import { GAME_PHASES } from '../models/GameStateModel.js';
import { InputController } from './InputController.js';
import { ExplorationController } from './ExplorationController.js';
import { CombatController } from './CombatController.js';
import { CookingController } from './CookingController.js';
import { Interactive3DManager } from '../views/three/Interactive3DManager.js';

export class GameController {
  constructor({
    bus,
    gameState,
    playerModel,
    worldModel,
    combatModel,
    cookingModel,
    saveModel,
    scene3DView,
    hudView,
    minimapView,
    combatView,
    cookingView,
    modalsView,
    introCutsceneView,
    audioView,
    canvas,
  }) {
    this.bus = bus;
    this.gameState = gameState;
    this.player = playerModel;
    this.world = worldModel;
    this.saveModel = saveModel;
    this.scene3D = scene3DView;
    this.hud = hudView;
    this.minimap = minimapView;
    this.modals = modalsView;
    this.introCutscene = introCutsceneView;
    this.audio = audioView;

    this.lastTime = 0;

    this.audio.setMusicCondition(() => this.gameState.isStarted);

    this.input = new InputController({
      canvas,
      canControl: () => this.gameState.canExplore,
      callbacks: {
        onRotate: (dx, dy, sens) => this.player.rotate(dx, dy, sens),
        onInteract: () => this.exploration.interact(),
        onDash: () => this.exploration.dash(),
        onToggleStealth: () => this.exploration.toggleStealth(),
        onToggleCamera: () => this.exploration.toggleCamera(),
        onToggleMap: () => this.toggleBigMap(),
        onToggleStats: () => this.toggleStats(),
        onToggleBackpack: () => this.toggleBackpack(),
        onToggleJournal: () => this.modals.toggleJournal(this.player.letters),
        onToggleCookbook: () => this.modals.toggleCookbook(this.player),
        onToggleControls: () => {
          this.input.exitPointerLock();
          this.modals.toggleControls();
          return true;
        },
        onEscape: () => {
          if (this.modals.hasClosableOverlayOpen()) {
            this.modals.closeOverlays();
          }
        },
        onMeow: () => this.exploration.meow(),
        onQuickSave: () => this.saveGame({ silent: false }),
        onPointerLockChange: (locked) => this.hud.updatePointerLockButton(locked),
        onPointerLockError: () => this.hud.showToast('Arrastra con el mouse para mirar en 360°.'),
      },
    });

    this.cooking = new CookingController({
      cookingModel,
      cookingView,
      playerModel: this.player,
      gameState: this.gameState,
      scene3DView: this.scene3D,
      audioView: this.audio,
      hudView: this.hud,
      onExitPointerLock: () => this.input.exitPointerLock(),
      onRecipeDiscovered: (recipe) => {
        this.showZeldaItemGet({
          badge: '✦ ¡NUEVA RECETA DESCUBIERTA! ✦',
          icon: recipe.emoji,
          title: recipe.name,
          desc: recipe.desc,
          effect: recipe.upgrade,
          buttonLabel: '🍳 ¡Anotar en el recetario!',
        });
      },
      onAutoSave: () => this.saveGame({ silent: true }),
    });

    this.combat = new CombatController({
      combatModel,
      combatView,
      playerModel: this.player,
      worldModel: this.world,
      gameState: this.gameState,
      scene3DView: this.scene3D,
      audioView: this.audio,
      hudView: this.hud,
      modalsView: this.modals,
      onExitPointerLock: () => this.input.exitPointerLock(),
      onLevelUp: () => this.openPendingPerkChoice(),
      onAutoSave: () => this.saveGame({ silent: true }),
      hasSave: () => this.saveModel.hasSave(),
    });

    this.exploration = new ExplorationController({
      gameState: this.gameState,
      playerModel: this.player,
      worldModel: this.world,
      inputController: this.input,
      hudView: this.hud,
      audioView: this.audio,
      onStartCombat: (enemy, opts) => this.combat.start(enemy, opts),
      onStartCooking: (recipeKey) => this.cooking.start(recipeKey),
      onAdvanceLevel: () => this.advanceToNextLevel(),
      onTriggerReunion: () => this.triggerReunion(),
      onMeowFx: (sonar) => {
        this.scene3D.spawnShockwaveRing3D(this.player.x, 0.08, this.player.z, 0xff9ec7);
        if (sonar?.guideTarget) {
          this.scene3D.spawnGuideTrail3D(
            this.player.x,
            this.player.z,
            sonar.guideTarget.x,
            sonar.guideTarget.z,
            0xffb8e6
          );
        }
      },
      onDashFx: (x, z) => {
        this.scene3D.spawnMagicBurst3D(x, 0.65, z, 0xffe680, 14);
        this.scene3D.spawnShockwaveRing3D(x, 0.06, z, 0x9ef0ff);
      },
      onItemGet: (payload) => this.showZeldaItemGet(payload),
      onLevelUp: () => this.openPendingPerkChoice(),
      onHungerFaint: () => this.handleHungerFaint(),
      onPoisonFaint: () => this.handlePoisonFaint(),
      onPoopHitFx: (x, z) => {
        this.scene3D.spawnMagicBurst3D(x, 1.0, z, 0x84cc16, 18);
        this.scene3D.spawnShockwaveRing3D(x, 0.08, z, 0x6b3e14);
      },
      onAutoSave: () => this.saveGame({ silent: true }),
    });

    // Interacción directa en 3D con THREE.Raycaster (clic/toque sobre objetos mágicos)
    this.interactive3D = new Interactive3DManager({
      canvas,
      camera: this.scene3D.camera,
      getInteractableMeshes: () => this.scene3D.getInteractableMeshes(),
      canInteract: () => this.gameState.canExplore,
      onHoverChange: (hit) => this.scene3D.setHoveredObject(hit),
      onObjectClick: (id) => this.exploration.interactByIdFrom3D(id),
    });

    this.bindDomainEvents();
    this.bindUiButtons();
  }

  getStageLabel() {
    const biome = this.world.getBiomeAt(this.player.x, this.player.z);
    return `Mapa ${this.world.levelNumber}/${this.world.totalLevels} · ${biome?.label || this.world.levelName}`;
  }

  syncMusicTrack() {
    if (this.gameState.phase === GAME_PHASES.COMBAT) {
      const isBoss = Boolean(this.combat.model.enemy?.isBoss);
      this.audio.setMusicTrack(isBoss ? 'boss' : 'battle');
      return;
    }
    if (this.gameState.phase === GAME_PHASES.COOKING) {
      this.audio.setMusicTrack('cooking');
      return;
    }
    if (this.gameState.phase === GAME_PHASES.REUNION || this.gameState.rescued) {
      this.audio.setMusicTrack('reunion');
      return;
    }
    this.audio.setMusicTrack(this.world.levelData?.musicTrack || 'explore_1');
  }

  bindDomainEvents() {
    const syncHud = () => {
      const mission = this.world.getMissionText(this.player, this.gameState.rescued);
      this.hud.updateStats(this.player, mission, this.getStageLabel());
    };

    this.bus.on('player:changed', syncHud);
    this.bus.on('game:phaseChanged', () => {
      syncHud();
      this.syncMusicTrack();
    });
    this.bus.on('combat:started', () => this.syncMusicTrack());
    this.bus.on('world:reset', () => this.syncMusicTrack());
    this.bus.on('world:doorOpened', () => {
      this.scene3D.removeDoor();
      syncHud();
    });
    this.bus.on('world:objectRemoved', ({ id }) => {
      this.scene3D.removeObjectMesh(id);
      syncHud();
    });
    this.bus.on('world:magicActivated', ({ id, object }) => {
      this.scene3D.triggerMagicPropVisual(id, object);
      syncHud();
    });
    this.bus.on('world:secretUnlocked', ({ id }) => {
      this.scene3D.unlockSecretChestVisual(id);
      syncHud();
    });
  }

  bindUiButtons() {
    const playIntroThen = (onReady) => {
      if (this.introCutscene) {
        this.hud.setVisible(false);
        this.gameState.setPhase(GAME_PHASES.REUNION);
        this.introCutscene.play({
          audioView: this.audio,
          onComplete: () => {
            this.hud.setVisible(true);
            onReady();
          },
        });
      } else {
        this.hud.setVisible(true);
        onReady();
      }
    };

    const startFresh = () => {
      this.audio.init();
      this.modals.hideStartScreen();
      this.saveModel.clear();
      playIntroThen(() => this.resetGame());
    };

    document.getElementById('btn-start').addEventListener('click', startFresh);
    document.getElementById('btn-start-new')?.addEventListener('click', startFresh);

    document.getElementById('btn-continue')?.addEventListener('click', () => {
      this.audio.init();
      this.modals.hideStartScreen();
      playIntroThen(() => this.loadSavedGame());
    });

    document.getElementById('btn-save')?.addEventListener('click', () => {
      this.saveGame({ silent: false });
    });

    const toggleControls = () => {
      this.input.exitPointerLock();
      this.modals.toggleControls();
    };
    document.getElementById('btn-controls')?.addEventListener('click', toggleControls);
    document.getElementById('btn-close-controls')?.addEventListener('click', toggleControls);
    document.getElementById('btn-start-controls')?.addEventListener('click', toggleControls);

    document.getElementById('btn-cam-mode').addEventListener('click', () => {
      this.exploration.toggleCamera();
    });

    document.getElementById('interact-prompt').addEventListener('click', () => {
      this.exploration.interact();
    });

    document.getElementById('btn-interact-mobile').addEventListener('click', () => {
      this.exploration.interact();
    });

    document.getElementById('btn-meow').addEventListener('click', () => {
      this.exploration.meow();
    });

    document.getElementById('btn-dash')?.addEventListener('click', () => {
      this.exploration.dash();
    });

    document.getElementById('btn-stealth')?.addEventListener('click', () => {
      this.exploration.toggleStealth();
    });

    document.getElementById('btn-open-map')?.addEventListener('click', () => {
      this.toggleBigMap();
    });

    document.getElementById('btn-close-map')?.addEventListener('click', () => {
      this.toggleBigMap();
    });

    document.getElementById('btn-open-stats')?.addEventListener('click', () => {
      this.toggleStats();
    });

    document.getElementById('btn-close-stats')?.addEventListener('click', () => {
      this.toggleStats();
    });

    document.getElementById('btn-backpack')?.addEventListener('click', () => {
      this.toggleBackpack();
    });

    document.getElementById('btn-close-backpack')?.addEventListener('click', () => {
      this.toggleBackpack();
    });

    document.getElementById('btn-journal').addEventListener('click', () => {
      this.modals.toggleJournal(this.player.letters);
    });

    document.getElementById('btn-close-journal').addEventListener('click', () => {
      this.modals.toggleJournal(this.player.letters);
    });

    document.getElementById('btn-cookbook').addEventListener('click', () => {
      this.modals.toggleCookbook(this.player);
    });

    document.getElementById('btn-close-cookbook').addEventListener('click', () => {
      this.modals.toggleCookbook(this.player);
    });

    document.getElementById('btn-music').addEventListener('click', () => {
      const musicOn = this.audio.toggleMusic();
      this.hud.updateAudioButtons({ musicOn });
    });

    document.getElementById('btn-sfx').addEventListener('click', () => {
      const sfxOn = this.audio.toggleSfx();
      this.hud.updateAudioButtons({ sfxOn });
    });

    document.getElementById('btn-bloom')?.addEventListener('click', (e) => {
      const enabled = this.scene3D.toggleBloom();
      e.currentTarget.classList.toggle('opacity-45', !enabled);
      this.hud.showToast(enabled ? '✨ Resplandor mágico activado' : '✨ Resplandor mágico desactivado');
    });

    document.getElementById('btn-quality')?.addEventListener('click', (e) => {
      const next = this.scene3D.cycleQuality();
      const labels = { high: '⚡ Alto', medium: '⚡ Medio', low: '⚡ Ligero' };
      e.currentTarget.textContent = labels[next] || '⚡ Alto';
      this.hud.showToast(`🎮 Gráficos en modo ${labels[next]}`);
    });

    document.getElementById('btn-keep-walking').addEventListener('click', () => {
      this.modals.closeReunion();
      this.gameState.setPhase(GAME_PHASES.EXPLORING);
      this.hud.setLog(
        '💖 El jardín brilla en paz junto a tu Gatote Negro. Puedes seguir paseando o cocinando.'
      );
    });

    document.getElementById('btn-replay').addEventListener('click', () => {
      this.modals.closeReunion();
      this.saveModel.clear();
      playIntroThen(() => this.resetGame());
    });

    document.getElementById('btn-retry').addEventListener('click', () => {
      this.modals.closeDefeat();
      this.saveModel.clear();
      playIntroThen(() => this.resetGame());
    });

    document.getElementById('btn-revive-life')?.addEventListener('click', () => {
      this.modals.closeDefeat();
      this.player.reviveAfterLifeLoss(this.world.spawn);
      this.exploration.resetVelocity();
      this.gameState.setPhase(GAME_PHASES.EXPLORING);
      this.hud.setVisible(true);
      this.saveGame({ silent: true });
      this.hud.showToast(`✨ Susana continúa con ❤️ ${this.player.lives}/${this.player.maxLives} vidas`);
      this.hud.setLog('Susana recupera el aliento en la entrada del mapa con HP, MP y PP llenos.');
    });

    document.getElementById('btn-retry-load')?.addEventListener('click', () => {
      this.modals.closeDefeat();
      this.loadSavedGame();
    });
  }

  handleHungerFaint() {
    this.input.exitPointerLock();
    this.input.clearInputs();
    this.modals.closeOverlays();
    this.audio.playSfx('faint');
    const remainingLives = this.player.loseLife();
    this.gameState.setPhase(GAME_PHASES.DEFEAT);
    this.hud.setVisible(false);
    this.modals.openDefeat({
      hasSave: Boolean(this.saveModel.hasSave()),
      remainingLives,
      maxLives: this.player.maxLives,
      reason: 'hunger',
    });
  }

  handlePoisonFaint() {
    this.input.exitPointerLock();
    this.input.clearInputs();
    this.modals.closeOverlays();
    this.audio.playSfx('faint');
    const remainingLives = this.player.loseLife();
    this.gameState.setPhase(GAME_PHASES.DEFEAT);
    this.hud.setVisible(false);
    this.modals.openDefeat({
      hasSave: Boolean(this.saveModel.hasSave()),
      remainingLives,
      maxLives: this.player.maxLives,
      reason: 'poison',
    });
  }

  showZeldaItemGet(payload) {
    if (!payload) return;
    this.input.exitPointerLock();
    this.audio.playSfx('itemGet');
    const wasExploring = this.gameState.phase === GAME_PHASES.EXPLORING;
    if (wasExploring) {
      this.gameState.setPhase(GAME_PHASES.REUNION);
    }
    this.modals.openItemGet({
      ...payload,
      onClose: () => {
        if (wasExploring && this.gameState.phase === GAME_PHASES.REUNION) {
          this.gameState.setPhase(GAME_PHASES.EXPLORING);
        }
        payload.onClose?.();
      },
    });
  }

  openPendingPerkChoice() {
    if (!this.player.pendingPerkPoints || this.player.pendingPerkPoints <= 0) return;
    if (this.gameState.phase !== GAME_PHASES.EXPLORING) return;
    this.input.exitPointerLock();
    this.gameState.setPhase(GAME_PHASES.REUNION);
    this.audio.playSfx('levelUp');
    this.scene3D.spawnMagicBurst3D(this.player.x, 1.1, this.player.z, 0xffe478, 28);
    this.scene3D.spawnShockwaveRing3D(this.player.x, 0.08, this.player.z, 0xffe478);
    this.modals.openPerkChoice(this.player, (perkKey) => {
      const perk = this.player.applyPerk(perkKey);
      this.gameState.setPhase(GAME_PHASES.EXPLORING);
      this.audio.playSfx('itemGet');
      this.saveGame({ silent: true });
      if (perk) {
        this.hud.showToast(`🌟 ¡Talento adquirido: ${perk.emoji} ${perk.name}!`);
        this.hud.setLog(`🌟 Susana aprendió <strong>${perk.emoji} ${perk.name}</strong>: ${perk.desc}`);
      }
      if (this.player.pendingPerkPoints > 0) {
        this.openPendingPerkChoice();
      }
    });
  }

  toggleBigMap() {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    this.modals.toggleBigMap(this.world, this.player, this.gameState, this.minimap);
  }

  toggleStats() {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    this.modals.toggleStats(this.player, this.world, (foodKey) => {
      const eaten = this.player.consumeFood(foodKey);
      if (eaten) {
        this.audio.playSfx('heal');
        this.hud.showToast(`${eaten.emoji} Comiste ${eaten.name} (${eaten.shortEffect})`);
        this.saveGame({ silent: true });
      }
    });
  }

  toggleBackpack() {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    this.modals.toggleBackpack(this.player, (foodKey) => {
      const eaten = this.player.consumeFood(foodKey);
      if (eaten) {
        this.audio.playSfx('heal');
        this.hud.showToast(`${eaten.emoji} Comiste ${eaten.name} (${eaten.shortEffect})`);
        this.saveGame({ silent: true });
      }
    });
  }

  init() {
    this.world.reset();
    this.player.reset();
    this.world.revealAt(this.player.x, this.player.z);
    this.scene3D.rebuildWorld(this.world);
    this.hud.updateStats(
      this.player,
      this.world.getMissionText(this.player, this.gameState.rescued),
      this.getStageLabel()
    );
    this.modals.renderSaveSummary(this.saveModel.getSummary());
    requestAnimationFrame((t) => this.loop(t));
  }

  saveGame({ silent = false } = {}) {
    if (!this.gameState.isStarted) return false;
    const ok = this.saveModel.save({
      player: this.player,
      world: this.world,
      gameState: this.gameState,
    });
    if (ok && !silent) {
      this.audio.playSfx('letter');
      this.hud.showToast('💾 ¡Partida guardada correctamente!');
    }
    return ok;
  }

  loadSavedGame() {
    const saved = this.saveModel.load();
    if (!saved) {
      this.resetGame();
      return false;
    }

    this.cooking.close();
    this.combat.close(GAME_PHASES.EXPLORING);
    this.modals.closeOverlays();
    this.input.clearInputs();
    this.hud.setVisible(true);

    this.world.fromJSON(saved.world);
    this.player.fromJSON(saved.player);
    this.gameState.thirdPerson = Boolean(saved.gameState?.thirdPerson);
    this.gameState.rescued = Boolean(saved.gameState?.rescued);
    this.gameState.meowPulse = 0;
    this.gameState.setPhase(GAME_PHASES.EXPLORING);

    this.world.revealAt(this.player.x, this.player.z);
    this.scene3D.rebuildWorld(this.world);
    if (this.gameState.rescued) {
      this.scene3D.showReunionCelebration();
    }

    this.hud.updateCameraButton(this.gameState.thirdPerson);
    this.hud.updateActionStatus?.(this.player);
    this.exploration.resetDiscoveredBiomes();
    this.hud.setInteractPrompt(null, this.player.hasKey);
    this.hud.updateStats(
      this.player,
      this.world.getMissionText(this.player, this.gameState.rescued),
      this.getStageLabel()
    );
    this.hud.showToast('💾 ¡Partida cargada! Bienvenida de vuelta, Susana.');
    this.hud.setLog('Retomas tu aventura donde la dejaste. ¡Tu Gatote te espera!');
    this.hud.showAreaBanner({
      eyebrow: `✦ REINO ${this.world.levelNumber}/${this.world.totalLevels} ✦`,
      title: this.world.levelName,
      subtitle: this.world.levelSubtitle,
    });
    if (this.player.pendingPerkPoints > 0) {
      this.openPendingPerkChoice();
    }
    return true;
  }

  resetGame() {
    this.cooking.close();
    this.combat.close(GAME_PHASES.EXPLORING);
    this.modals.closeOverlays();
    this.input.clearInputs();
    this.hud.setVisible(true);
    this.world.reset();
    this.player.reset();
    this.exploration.resetVelocity();
    this.exploration.resetDiscoveredBiomes();
    this.gameState.reset({ keepStarted: true });
    this.world.revealAt(this.player.x, this.player.z);
    this.scene3D.rebuildWorld(this.world);
    this.hud.updateCameraButton(this.gameState.thirdPerson);
    this.hud.updateActionStatus?.(this.player);
    this.hud.setInteractPrompt(null, false);
    this.hud.setLog(
      `<strong>Nivel ${this.world.levelNumber}/${this.world.totalLevels} · ${this.world.levelName}:</strong> ${this.world.levelSubtitle}. Busca la <strong>Llave 🔑</strong> y administra tus platillos.`
    );
    this.audio.playSfx('discovery');
    this.hud.showAreaBanner({
      eyebrow: `✦ REINO ${this.world.levelNumber}/${this.world.totalLevels} ✦`,
      title: this.world.levelName,
      subtitle: this.world.levelSubtitle,
    });
  }

  advanceToNextLevel() {
    if (!this.world.hasNextLevel()) return;
    const previewNext = this.world.levels?.[this.world.levelIndex + 1];

    this.cooking.close();
    this.combat.close(GAME_PHASES.REUNION);
    this.modals.closeOverlays();
    this.input.clearInputs();
    this.input.exitPointerLock();
    this.gameState.setPhase(GAME_PHASES.REUNION);
    this.audio.playSfx('portalWarp');
    this.scene3D.spawnShockwaveRing3D(this.player.x, 0.1, this.player.z, 0x8ef5ff);
    this.scene3D.spawnMagicBurst3D(this.player.x, 1.3, this.player.z, 0xffe478, 30);

    let nextData = null;
    this.modals.playPortalWarp({
      nextLevelNumber: previewNext?.number || this.world.levelNumber + 1,
      nextLevelName: previewNext?.name || 'Nuevo Reino',
      onPeak: () => {
        nextData = this.world.advanceToNextLevel();
        if (!nextData) return;
        this.hud.setVisible(true);
        this.exploration.resetVelocity();
        this.exploration.resetDiscoveredBiomes();

        this.player.spawnAt(this.world.spawn, { resetKey: true, recoverRatio: 0.25 });
        this.world.revealAt(this.player.x, this.player.z);
        this.scene3D.rebuildWorld(this.world);
        this.saveGame({ silent: true });

        this.hud.updateStats(
          this.player,
          this.world.getMissionText(this.player, this.gameState.rescued),
          this.getStageLabel()
        );
      },
      onDone: () => {
        if (!nextData) {
          this.gameState.setPhase(GAME_PHASES.EXPLORING);
          return;
        }
        this.audio.playSfx('discovery');
        this.modals.openStoryInterlude(nextData, () => {
          this.gameState.setPhase(GAME_PHASES.EXPLORING);
          this.audio.playSfx('discovery');
          this.hud.showAreaBanner({
            eyebrow: `✦ NUEVO REINO · ${nextData.number}/${this.world.totalLevels} ✦`,
            title: nextData.name,
            subtitle: nextData.subtitle,
          });
          const roamingBoss = this.world.objects.find((o) => o.type === 'enemy' && o.isRoamingBoss && !o.defeated);
          const bossHint = roamingBoss
            ? roamingBoss.key === 'luz_mafiosa'
              ? ' 🎩 ¡Cuidado! <strong>Gata Mafiosa Luz</strong> vigila los pasillos de este reino.'
              : ' 🐕 ¡Cuidado! <strong>Perro Callejero Robinson</strong> merodea por las esquinas.'
            : '';
          this.hud.setLog(
            `<strong>Reino ${nextData.number}/${this.world.totalLevels} · ${nextData.name}:</strong> ${nextData.subtitle}.${bossHint}`
          );
        });
      },
    });
  }

  triggerReunion() {
    this.input.exitPointerLock();
    this.gameState.markRescued();
    this.scene3D.showReunionCelebration();
    this.audio.playSfx('fanfare');
    this.saveGame({ silent: true });
    this.modals.openReunion(this.player);
  }

  loop(now = 0) {
    requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.gameState.tick(dt);
    const moving = this.exploration.update(dt);

    if (this.gameState.isStarted) {
      this.minimap.render({
        world: this.world,
        player: this.player,
        gameState: this.gameState,
      });
      if (this.modals.isBigMapOpen) {
        this.modals.syncBigMap(this.world, this.player, this.gameState, this.minimap);
      }
    }

    this.scene3D.render({
      now,
      dt,
      player: this.player,
      world: this.world,
      gameState: this.gameState,
      moving,
    });
  }
}
