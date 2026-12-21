import { GAME_PHASES } from '../models/GameStateModel.js';
import { SettingsModel } from '../models/SettingsModel.js';
import { ProgressModel } from '../models/ProgressModel.js';
import { detectSaveDevice, formatSaveTime, sanitizeDeviceLabel } from '../models/SaveModel.js';
import { EQUIPMENT_CATALOG, RARITY_META, formatEquipmentStats } from '../data/equipmentData.js';
import { RECIPES_DATA, SPECIAL_RECIPE_KEYS } from '../data/recipesData.js';
import { refreshGameIcons } from '../views/ui/GameIcons.js';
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
    settingsModel,
    progressModel,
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
    this.settings = settingsModel || new SettingsModel();
    this.progress = progressModel || new ProgressModel();
    this.scene3D = scene3DView;
    this.hud = hudView;
    this.minimap = minimapView;
    this.modals = modalsView;
    this.introCutscene = introCutsceneView;
    this.audio = audioView;

    this.lastTime = 0;
    this._fpsUiTimer = 0;
    this._minimapTimer = 0;
    this._pendingImportSlot = null;

    this.audio.setMusicCondition(() => this.gameState.isStarted);

    this.input = new InputController({
      canvas,
      canControl: () => this.gameState.canExplore && !this.modals.hasClosableOverlayOpen(),
      callbacks: {
        onRotate: (dx, dy, sens) => this.player.rotate(dx, dy, sens),
        onInteract: () => this.exploration.interact(),
        onDash: () => this.exploration.dash(),
        onToggleStealth: () => this.exploration.toggleStealth(),
        onToggleCamera: () => this.exploration.toggleCamera(),
        onToggleMap: () => this.toggleBigMap(),
        onToggleStats: () => this.toggleStats(),
        onToggleEquipment: () => this.toggleEquipment(),
        onToggleBackpack: () => this.toggleBackpack(),
        onToggleJournal: () => {
          this.input.exitPointerLock();
          this.modals.toggleJournal(this.player.letters);
        },
        onToggleCookbook: () => {
          this.input.exitPointerLock();
          this.modals.toggleCookbook(this.player);
        },
        onToggleControls: () => {
          this.input.exitPointerLock();
          this.modals.toggleControls({ inGame: this.gameState.isStarted });
          return true;
        },
        onEscape: () => {
          if (this.modals.hasClosableOverlayOpen()) {
            this.modals.closeOverlays();
          } else if (this.gameState.phase === GAME_PHASES.EXPLORING) {
            this.togglePause();
          }
        },
        onMeow: () => this.exploration.meow(),
        onQuickSave: () => this.saveGame({ silent: false }),
        onToggleHudClean: () => this.toggleHudCleanMode(),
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
      onRecipeCooked: (result) => {
        if (result?.madeGolden) this.unlockAchievement('golden_chef');
        if (this.player.getCookedCount() >= 6) this.unlockAchievement('master_cookbook');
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
      onCombatProgress: (evt) => this.handleCombatProgress(evt),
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
      onSpecialOvenEvent: (ovenObj) => this.handleSpecialOvenEvent(ovenObj),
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
      onLitterboxFx: (x, z) => {
        this.scene3D.spawnMagicBurst3D(x, 0.9, z, 0x7ef9ff, 22);
        this.scene3D.spawnShockwaveRing3D(x, 0.08, z, 0xffe680);
      },
      onScammerCatEvent: (catObj) => this.handleScammerCatEvent(catObj),
      onAddictCatEvent: (catObj) => this.handleAddictCatEvent(catObj),
      onMerchantCatEvent: (catObj) => this.handleMerchantCatEvent(catObj),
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

    this.bus.on('player:changed', () => {
      syncHud();
      this.scene3D.syncSusanaEquipment?.(this.player.equipped);
      if (this.gameState.isStarted) {
        if (this.player.hasBackpack) this.unlockAchievement('backpack_hero');
        if (this.player.letters.length >= 10) this.unlockAchievement('letter_collector');
        if (this.player.getCookedCount() >= 6) this.unlockAchievement('master_cookbook');
      }
    });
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
    this.bus.on('world:objectAdded', ({ object }) => {
      this.scene3D.addDynamicObjectMesh?.(object);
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

    const startFresh = (slot = this.saveModel.getActiveSlot()) => {
      this.saveModel.setActiveSlot(slot);
      this.input.enterFullscreen();
      this.audio.init();
      this.modals.hideStartScreen();
      this.saveModel.clear(slot);
      playIntroThen(() => this.resetGame());
    };
    this._startFresh = startFresh;

    const continueSlot = (slot = this.saveModel.getActiveSlot()) => {
      this.saveModel.setActiveSlot(slot);
      this.input.enterFullscreen();
      this.audio.init();
      this.modals.hideStartScreen();
      this.hud.setVisible(true);
      this.loadSavedGame();
    };
    this._continueSlot = continueSlot;

    document.getElementById('btn-start').addEventListener('click', () => startFresh());
    document.getElementById('btn-start-new')?.addEventListener('click', () => startFresh());

    document.getElementById('btn-continue')?.addEventListener('click', () => continueSlot());

    document.getElementById('btn-save')?.addEventListener('click', () => {
      this.saveGame({ silent: false });
    });

    const toggleControls = () => {
      this.input.exitPointerLock();
      this.modals.toggleControls({ inGame: this.gameState.isStarted });
    };
    document.getElementById('btn-controls')?.addEventListener('click', toggleControls);
    document.getElementById('btn-close-controls')?.addEventListener('click', toggleControls);
    document.getElementById('btn-start-controls')?.addEventListener('click', toggleControls);
    this.modals.setMenuNavigationHandler((tab) => this.openMenuTab(tab));
    this.modals.setOverlayStateChangeHandler(({ hasAnyOpen }) => {
      this.audio.setMenuMuffled(hasAnyOpen);
      if (hasAnyOpen) this.input.clearInputs();
    });

    document.getElementById('btn-bestiary')?.addEventListener('click', () => this.toggleBestiary());
    document.getElementById('btn-close-bestiary')?.addEventListener('click', () => this.toggleBestiary());

    document.getElementById('btn-pause')?.addEventListener('click', () => this.togglePause());
    document.getElementById('btn-close-pause')?.addEventListener('click', () => this.togglePause());
    document.getElementById('btn-pause-resume')?.addEventListener('click', () => this.modals.closeOverlays());
    document.getElementById('btn-pause-title')?.addEventListener('click', () => this.returnToTitleScreen());

    // Colapsar/mostrar barra de menús y alternar Modo Pantalla Limpia (PC y móvil)
    this._toolbarCollapsed =
      window.innerWidth <= 820 ||
      window.innerHeight <= 540 ||
      Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
    this._hudCleanMode = false;

    const drawerEl = document.getElementById('hud-toolbar-drawer');
    const toggleToolbarBtn = document.getElementById('btn-toggle-toolbar');
    const syncToolbarDrawer = () => {
      if (drawerEl) drawerEl.classList.toggle('is-collapsed', this._toolbarCollapsed);
      if (toggleToolbarBtn) {
        toggleToolbarBtn.innerHTML = this._toolbarCollapsed
          ? '<i data-lucide="menu" class="game-icon w-3.5 h-3.5"></i><span>Menú</span>'
          : '<i data-lucide="x" class="game-icon w-3.5 h-3.5"></i><span>Cerrar</span>';
        toggleToolbarBtn.classList.toggle('active', !this._toolbarCollapsed);
        refreshGameIcons(toggleToolbarBtn);
      }
    };
    this._setToolbarCollapsed = (collapsed) => {
      this._toolbarCollapsed = Boolean(collapsed);
      syncToolbarDrawer();
    };
    syncToolbarDrawer();

    toggleToolbarBtn?.addEventListener('click', () => {
      this._setToolbarCollapsed(!this._toolbarCollapsed);
    });

    // Cerrar el cajón flotante automáticamente en móvil al pulsar un botón de menú dentro de él
    drawerEl?.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const isCompact = window.innerWidth <= 820 || window.innerHeight <= 540;
      if (isCompact) {
        this._setToolbarCollapsed(true);
      }
    });

    document.getElementById('btn-toggle-hud-clean')?.addEventListener('click', () => {
      this.toggleHudCleanMode();
    });

    // Contraer/expandir panel de Susana (deja solo la vida y oculta todo lo de abajo)
    const statsCardEl = document.getElementById('btn-open-stats');
    const toggleStatsCardBtn = document.getElementById('btn-toggle-stats-card');
    let savedStatsCompact = false;
    try {
      savedStatsCompact = localStorage.getItem('susana_stats_compact_v1') === '1';
    } catch {
      savedStatsCompact = false;
    }
    this._statsCardCompact = savedStatsCompact;
    const syncStatsCardCompact = () => {
      if (statsCardEl) statsCardEl.classList.toggle('is-compact', this._statsCardCompact);
      if (toggleStatsCardBtn) {
        toggleStatsCardBtn.innerHTML = this._statsCardCompact
          ? '<i data-lucide="chevron-down" class="game-icon w-3 h-3"></i>'
          : '<i data-lucide="chevron-up" class="game-icon w-3 h-3"></i>';
        toggleStatsCardBtn.title = this._statsCardCompact
          ? 'Expandir detalles de Susana'
          : 'Dejar solo la vida';
        toggleStatsCardBtn.classList.toggle('active', this._statsCardCompact);
        refreshGameIcons(toggleStatsCardBtn);
      }
    };
    syncStatsCardCompact();
    toggleStatsCardBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this._statsCardCompact = !this._statsCardCompact;
      try {
        localStorage.setItem('susana_stats_compact_v1', this._statsCardCompact ? '1' : '0');
      } catch {
        // Ignorar si storage está bloqueado
      }
      syncStatsCardCompact();
    });

    // Controles de Ajustes Web dentro del menú de Pausa
    document.getElementById('set-music-vol')?.addEventListener('input', (e) => {
      const val = Number(e.target.value) / 100;
      const el = document.getElementById('set-music-val');
      if (el) el.textContent = `${Math.round(val * 100)}%`;
      this.settings.update({ musicVolume: val });
      this.audio.setMusicVolume(val);
    });
    document.getElementById('set-sfx-vol')?.addEventListener('input', (e) => {
      const val = Number(e.target.value) / 100;
      const el = document.getElementById('set-sfx-val');
      if (el) el.textContent = `${Math.round(val * 100)}%`;
      this.settings.update({ sfxVolume: val });
      this.audio.setSfxVolume(val);
    });
    document.getElementById('set-mouse-sens')?.addEventListener('input', (e) => {
      const val = Number(e.target.value) / 100;
      const el = document.getElementById('set-sens-val');
      if (el) el.textContent = `${val.toFixed(1)}×`;
      this.settings.update({ mouseSensitivity: val });
      this.input.setLookSettings({ mouseSensitivity: val });
    });
    document.getElementById('set-invert-y')?.addEventListener('change', (e) => {
      this.settings.update({ invertY: e.target.checked });
      this.input.setLookSettings({ invertY: e.target.checked });
    });
    document.getElementById('set-quality')?.addEventListener('change', (e) => {
      const quality = e.target.value;
      const bloom = quality === 'low' ? false : this.settings.get('bloom');
      this.settings.update({ quality, bloom });
      this.applySettings();
    });
    document.getElementById('set-touch-mode')?.addEventListener('change', (e) => {
      this.settings.update({ showTouchControls: e.target.value });
      this.applySettings();
    });
    document.getElementById('set-bloom')?.addEventListener('change', (e) => {
      this.settings.update({ bloom: e.target.checked });
      this.applySettings();
    });
    document.getElementById('set-auto-quality')?.addEventListener('change', (e) => {
      this.settings.update({ autoQuality: e.target.checked });
      this.applySettings();
    });
    document.getElementById('set-show-fps')?.addEventListener('change', (e) => {
      this.settings.update({ showFps: e.target.checked });
      this.applySettings();
    });

    // Editor de tamaño y posición de Joystick (mitad izquierda) y Botones Sigilo/Dash (mitad derecha)
    const bindSettingSlider = (ids, key) => {
      ids.forEach((id) => {
        document.getElementById(id)?.addEventListener('input', (e) => {
          this.settings.update({ [key]: Number(e.target.value) });
          this.applyJoystickStyle();
        });
      });
    };
    bindSettingSlider(['set-joy-size', 'ctrl-joy-size', 'edit-joy-size'], 'joystickSize');
    bindSettingSlider(['set-joy-x', 'ctrl-joy-x'], 'joystickOffsetX');
    bindSettingSlider(['set-joy-y', 'ctrl-joy-y'], 'joystickOffsetY');
    bindSettingSlider(['set-act-size', 'ctrl-act-size', 'edit-act-size'], 'actionBtnScale');

    const resetHudLayout = () => {
      this.settings.update({
        joystickSize: 104,
        joystickOffsetX: 0,
        joystickOffsetY: 0,
        actionBtnScale: 100,
        actionOffsetX: 0,
        actionOffsetY: 0,
      });
      this.applyJoystickStyle();
      this.hud.showToast('🕹️ Joystick y botones restablecidos a su posición original.');
    };
    document.getElementById('btn-reset-joystick')?.addEventListener('click', resetHudLayout);
    document.getElementById('btn-ctrl-reset-joystick')?.addEventListener('click', resetHudLayout);
    document.getElementById('btn-edit-hud-reset')?.addEventListener('click', resetHudLayout);

    // Modo interactivo de arrastre en pantalla (Izquierda = solo Joystick · Derecha = solo Sigilo/Dash)
    this._editingHudLayout = false;
    this.setupHudLayoutEditor();
    document.getElementById('btn-pause-edit-hud')?.addEventListener('click', () => this.enterHudLayoutEditor());
    document.getElementById('btn-ctrl-edit-hud')?.addEventListener('click', () => this.enterHudLayoutEditor());
    document.getElementById('btn-edit-hud-done')?.addEventListener('click', () => this.exitHudLayoutEditor());

    // Importar guardado .json (desde Pantalla de Inicio o Pausa)
    const importInput = document.getElementById('import-save-input');
    const triggerImport = () => {
      this._pendingImportSlot = this.saveModel.getActiveSlot();
      if (importInput) {
        importInput.value = '';
        importInput.click();
      }
    };
    document.getElementById('btn-start-import')?.addEventListener('click', triggerImport);
    document.getElementById('btn-pause-import')?.addEventListener('click', triggerImport);
    importInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = this.saveModel.importSaveJson(String(reader.result || ''), this._pendingImportSlot);
        if (res.ok) {
          this.audio.playSfx('chest');
          const metaParts = [];
          if (res.summary?.device) metaParts.push(sanitizeDeviceLabel(res.summary.device));
          if (res.summary?.savedAt) metaParts.push(`🕒 ${formatSaveTime(res.summary.savedAt)}`);
          const metaSuffix = metaParts.length ? ` · ${metaParts.join(' · ')}` : '';
          this.hud.showToast(`📥 ¡Partida importada en Ranura ${res.slot}!${metaSuffix}`);
          this.refreshStartSlotsUI();
          if (this.modals.isPauseOpen) {
            this.modals.renderPauseSlots(this.saveModel.getAllSlotSummaries(), this.getPauseSlotCallbacks());
          }
        } else {
          this.hud.showToast(`⚠️ No se pudo importar: ${res.error}`);
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('btn-cam-mode').addEventListener('click', () => {
      this.exploration.toggleCamera();
    });

    document.getElementById('interact-prompt')?.addEventListener('click', () => {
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

    document.getElementById('btn-open-stats')?.addEventListener('click', (e) => {
      if (e.target.closest('#btn-toggle-stats-card')) return;
      this.toggleStats();
    });

    document.getElementById('btn-close-stats')?.addEventListener('click', () => {
      this.toggleStats();
    });

    document.getElementById('btn-equipment')?.addEventListener('click', () => {
      this.toggleEquipment();
    });

    document.getElementById('btn-close-equipment')?.addEventListener('click', () => {
      this.toggleEquipment();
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

    document.getElementById('btn-bloom')?.addEventListener('click', () => {
      const enabled = this.scene3D.toggleBloom();
      this.settings.update({ bloom: enabled });
      this.hud.updateGraphicsButtons({ bloom: enabled });
      this.hud.showToast(enabled ? '✨ Resplandor mágico activado' : '✨ Resplandor mágico desactivado');
    });

    document.getElementById('btn-quality')?.addEventListener('click', () => {
      const next = this.scene3D.cycleQuality();
      this.settings.update({ quality: next, bloom: this.scene3D.bloomEnabled });
      this.hud.updateGraphicsButtons({ quality: next, bloom: this.scene3D.bloomEnabled });
      const labels = { high: '⚡ Alto', medium: '⚡ Medio', low: '⚡ Ligero' };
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

  handleSpecialOvenEvent(ovenObj) {
    if (!ovenObj) return;
    this.input.exitPointerLock();
    this.input.clearInputs();
    this.modals.closeOverlays();
    this.gameState.setPhase(GAME_PHASES.REUNION);

    const unlockedKeys = (this.player.unlockedRecipes || [])
      .filter((k) => Boolean(RECIPES_DATA[k]))
      .sort((a, b) => (RECIPES_DATA[b].tierRank || 1) - (RECIPES_DATA[a].tierRank || 1));

    const freeSpace = this.player.getRemainingFoodSpace();
    const cap = this.player.getMaxFoodCapacity();
    const totalFood = this.player.getTotalFoodCount();

    const cardsHtml =
      unlockedKeys.length === 0
        ? `<div class="text-center py-4 px-2 space-y-2">
            <div class="text-3xl">📜🧙‍♂️</div>
            <div class="font-title font-bold text-amber-200 text-sm">Aún no tienes recetas especiales</div>
            <p class="text-[11px] text-purple-200/85 leading-relaxed">
              Compra recetas al <strong>Gato Viejito Forastero 🧙‍♂️</strong> usando tus comidas según la rareza:
              <strong>Común (1🍲)</strong> · <strong>Raro (2🍲)</strong> · <strong>Épico (3🍲)</strong> · <strong>Legendario (5🍲)</strong>.
            </p>
          </div>`
        : `<div class="menu-scroll-inner space-y-2 max-h-[42dvh] overflow-y-auto pr-1">
            ${unlockedKeys
              .map((key) => {
                const r = RECIPES_DATA[key];
                const rm = RARITY_META[r.rarity] || RARITY_META.common;
                const isOp = r.tier === 'overpowered';
                return `<div class="equip-item-card flex items-center justify-between gap-2 ${isOp ? 'border-orange-400/70' : ''}">
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center flex-wrap gap-1">
                      <span class="text-base leading-none">${r.emoji}</span>
                      <span class="font-bold text-xs text-amber-100 truncate">${r.name}</span>
                      <span class="rarity-pill ${rm.badgeClass}">${rm.label}</span>
                      ${isOp ? '<span class="food-badge-op">🔥 ROTA</span>' : ''}
                    </div>
                    <div class="text-[10px] text-emerald-200/95 mt-0.5 leading-snug">✅ ${r.proText || r.shortEffect}</div>
                    ${r.conText ? `<div class="text-[10px] text-rose-300/95 leading-snug">⚠️ ${r.conText}</div>` : ''}
                  </div>
                  <button type="button" data-oven-cook="${key}" class="gold-btn px-3 py-1.5 text-[11px] shrink-0">🔥 Cocinar</button>
                </div>`;
              })
              .join('')}
          </div>`;

    const descHtml = `
      <div class="space-y-2">
        <div class="flex items-center justify-between text-[11px] font-bold">
          <span class="text-amber-200">📜 Recetas desbloqueadas: <strong>${unlockedKeys.length}/${SPECIAL_RECIPE_KEYS.length}</strong></span>
          <span class="text-pink-200">🧺 ${totalFood}/${cap}${freeSpace === 0 ? ' (Llena)' : ''}</span>
        </div>
        ${cardsHtml}
      </div>
    `;

    this.modals.openNpcEvent({
      badge: '🔥 HORNO ESPECIAL DE RECETAS (NIVEL 6+) 🔥',
      icon: '🔥📜',
      title: 'Horno Especial Encantado',
      desc: descHtml,
      onBindDesc: (container) => {
        container.querySelectorAll('[data-oven-cook]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const key = btn.dataset.ovenCook;
            this.modals.closeNpcEvent();
            this.cooking.start(key);
          });
        });
      },
      actions: [
        {
          label: 'Salir del horno',
          style: 'rose-btn',
          onClick: () => {
            this.gameState.setPhase(GAME_PHASES.EXPLORING);
          },
        },
      ],
    });
  }

  handleMerchantCatEvent(catObj) {
    if (!catObj) return;
    this.input.exitPointerLock();
    this.input.clearInputs();
    this.modals.closeOverlays();
    this.gameState.setPhase(GAME_PHASES.REUNION);

    let activeTab = 'equipment';

    const openShop = () => {
      const totalFood = this.player.getTotalFoodCount();
      const invIds = catObj.inventory || [];
      const items = invIds.map((id) => EQUIPMENT_CATALOG[id]).filter(Boolean);
      const recipeKeys = catObj.recipeInventory || [];
      const recipes = recipeKeys.map((k) => RECIPES_DATA[k]).filter(Boolean);

      const equipCardsHtml = items
        .map((item) => {
          const rm = RARITY_META[item.rarity] || RARITY_META.common;
          const owned = this.player.ownedEquipment.includes(item.id);
          const equipped = this.player.equipped?.[item.slot] === item.id;
          const canAfford = totalFood >= item.costFood;
          const stats = formatEquipmentStats(item);
          const slotIcon = item.slot === 'weapon' ? '⚔️' : item.slot === 'armor' ? '🛡️' : '👑';
          const btnHtml = equipped
            ? '<span class="text-[10px] font-extrabold text-emerald-300 px-2 py-1 shrink-0">✓ Equipado</span>'
            : owned
              ? `<button type="button" data-buy-eq="${item.id}" class="pad-btn px-2.5 py-1.5 text-[10px] font-bold border-amber-300/75 text-amber-100 shrink-0">Equipar</button>`
              : `<button type="button" data-buy-eq="${item.id}" ${!canAfford ? 'disabled' : ''} class="${
                  canAfford ? 'gold-btn' : 'pad-btn opacity-45'
                } px-2.5 py-1.5 text-[10px] shrink-0">${item.costFood}🍲 Comprar</button>`;

          return `<div class="equip-item-card flex items-center justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex items-center flex-wrap gap-1">
                <span>${slotIcon}</span>
                <span class="font-bold text-xs text-amber-100 truncate">${item.name}</span>
                <span class="rarity-pill ${rm.badgeClass}">${rm.label}</span>
              </div>
              <div class="text-[10px] text-emerald-200/95 mt-0.5">${stats}</div>
            </div>
            ${btnHtml}
          </div>`;
        })
        .join('');

      const recipeCardsHtml = recipes
        .map((r) => {
          const rm = RARITY_META[r.rarity] || RARITY_META.common;
          const owned = this.player.hasUnlockedRecipe(r.key);
          const canAfford = totalFood >= (r.costFood || 1);
          const isOp = r.tier === 'overpowered';
          const btnHtml = owned
            ? '<span class="text-[10px] font-extrabold text-emerald-300 px-2 py-1 shrink-0">✓ Comprada</span>'
            : `<button type="button" data-buy-rec="${r.key}" ${!canAfford ? 'disabled' : ''} class="${
                canAfford ? 'gold-btn' : 'pad-btn opacity-45'
              } px-2.5 py-1.5 text-[10px] shrink-0">${r.costFood}🍲 Comprar</button>`;

          return `<div class="equip-item-card flex items-center justify-between gap-2 ${isOp ? 'border-orange-400/70' : ''}">
            <div class="min-w-0 flex-1">
              <div class="flex items-center flex-wrap gap-1">
                <span>${r.emoji}</span>
                <span class="font-bold text-xs text-amber-100 truncate">${r.name}</span>
                <span class="rarity-pill ${rm.badgeClass}">${rm.label}</span>
                ${isOp ? '<span class="food-badge-op">🔥 ROTA</span>' : ''}
              </div>
              <div class="text-[10px] text-emerald-200/95 mt-0.5 leading-snug">✅ ${r.proText || r.shortEffect}</div>
              ${r.conText ? `<div class="text-[9px] text-rose-300/95 leading-snug">⚠️ ${r.conText}</div>` : ''}
            </div>
            ${btnHtml}
          </div>`;
        })
        .join('');

      const descHtml = `
        <div class="space-y-2">
          <div class="flex items-center justify-between gap-2 text-[11px] font-bold">
            <span class="text-purple-100/90">“Trueque justo por comida casera.”</span>
            <span class="text-amber-200 shrink-0">🍲 Tienes: <strong>${totalFood}</strong></span>
          </div>

          <div class="flex items-center gap-1.5">
            <button type="button" data-shop-tab="equipment" class="ctrl-filter-btn flex-1 py-1.5 text-[11px] ${activeTab === 'equipment' ? 'is-active' : ''}">⚔️ Reliquias (${items.length})</button>
            <button type="button" data-shop-tab="recipes" class="ctrl-filter-btn flex-1 py-1.5 text-[11px] ${activeTab === 'recipes' ? 'is-active' : ''}">📜 Recetas (${recipes.length})</button>
          </div>

          ${
            activeTab === 'recipes'
              ? '<div class="text-[10px] text-pink-200/90 bg-pink-500/10 border border-pink-400/25 rounded-lg px-2 py-1">🔥 Las recetas especiales se cocinan en los <strong>Hornos Especiales</strong> a partir del <strong>Nivel 6</strong>.</div>'
              : ''
          }

          <div class="menu-scroll-inner space-y-2 max-h-[38dvh] overflow-y-auto pr-1">
            ${activeTab === 'equipment' ? equipCardsHtml : recipeCardsHtml}
          </div>
        </div>
      `;

      this.modals.openNpcEvent({
        badge: 'MERCADER FORASTERO · RELIQUIAS Y RECETAS',
        icon: '🧙‍♂️',
        title: 'Gato Viejito Forastero',
        desc: descHtml,
        onBindDesc: (container) => {
          container.querySelectorAll('[data-shop-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
              activeTab = btn.dataset.shopTab;
              openShop();
            });
          });
          container.querySelectorAll('[data-buy-eq]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const id = btn.dataset.buyEq;
              const res = this.player.buyEquipmentWithFood(id);
              if (!res.ok) {
                this.audio.playSfx('hit');
                this.hud.showToast(`Necesitas ${res.need} comida(s) (tienes ${res.have}).`);
                return;
              }
              const rm = RARITY_META[res.item.rarity] || RARITY_META.common;
              const stats = formatEquipmentStats(res.item);
              this.scene3D.syncSusanaEquipment?.(this.player.equipped);
              this.scene3D.spawnMagicBurst3D(this.player.x, 1.1, this.player.z, rm.glowHex, 24);
              this.audio.playSfx('chest');
              this.hud.showToast(
                res.alreadyOwned
                  ? `⚔️ Equipaste [${rm.label}] ${res.item.name}`
                  : `⚔️ Compraste [${rm.label}] ${res.item.name} (${stats})`
              );
              this.hud.setLog(`Susana obtuvo <strong>[${rm.label}] ${res.item.name}</strong> (${stats}).`);
              this.saveGame({ silent: true });
              openShop();
            });
          });
          container.querySelectorAll('[data-buy-rec]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const key = btn.dataset.buyRec;
              const res = this.player.buyRecipeWithFood(key);
              if (!res.ok) {
                this.audio.playSfx('hit');
                this.hud.showToast(`Necesitas ${res.need} comida(s) para esa receta (tienes ${res.have}).`);
                return;
              }
              const rm = RARITY_META[res.recipe.rarity] || RARITY_META.common;
              this.scene3D.spawnMagicBurst3D(this.player.x, 1.1, this.player.z, rm.glowHex, 24);
              this.audio.playSfx('letter');
              this.hud.showToast(`📜 ¡Compraste la receta [${rm.label}] ${res.recipe.emoji} ${res.recipe.name}!`);
              this.hud.setLog(
                `📜 Susana compró la receta <strong>[${rm.label}] ${res.recipe.name}</strong>. ¡Cocínala en cualquier <strong>Horno Especial (Nivel 6+)</strong>!`
              );
              this.saveGame({ silent: true });
              openShop();
            });
          });
        },
        actions: [
          {
            label: 'Seguir camino',
            style: 'rose-btn',
            onClick: () => {
              this.gameState.setPhase(GAME_PHASES.EXPLORING);
            },
          },
        ],
      });
    };

    openShop();
  }

  handleScammerCatEvent(catObj) {
    if (!catObj || catObj.resolved || catObj.fleeing) return;
    this.input.exitPointerLock();
    this.input.clearInputs();
    this.modals.closeOverlays();
    this.gameState.setPhase(GAME_PHASES.REUNION);

    const hasFood = this.player.getTotalFoodCount() > 0;
    const askFood = catObj.demandType === 'food' && hasFood;
    const askLife = !askFood && this.player.lives > 1;
    const offerLabel = askFood
      ? '🍲 Entregar 1 platillo'
      : askLife
        ? '❤️ Entregar 1 vida'
        : '💗 Dar un poco de energía (-15 HP)';
    const pitchText = askFood
      ? '“¡Pssst, gatita de moño! ¡Te vi pasar! Dame solo <strong>1 platillo</strong> de tu mochila y te doy un <em>atajo VIP</em> o tal vez una <em>reliquia rara de mi saco secreto</em>… ¡palabra de michi empresario!”'
      : askLife
        ? '“¡Oye guapa, ven acá! Préstame <strong>1 vidita ❤️</strong> y te llevo por un atajo secreto —o te suelto una <em>reliquia rara</em> de mi saco—… ¡es un negociazo, confía en mí!”'
        : '“¡Pssst, te vi! Dame un poquito de tu energía vital (<strong>-15 HP</strong>) y te doy un atajo a tesoros o una <em>reliquia rara</em> de contrabando… ¡trato hecho!”';

    this.modals.openNpcEvent({
      badge: '🕶️ TRATO SOSPECHOSO 🕶️',
      icon: '😼💰',
      title: 'Gato Estafador',
      desc: pitchText,
      actions: [
        {
          label: offerLabel,
          style: 'gold-btn',
          onClick: () => {
            this.gameState.setPhase(GAME_PHASES.EXPLORING);
            let stolenMsg = '';
            if (askFood) {
              const rem = this.player.removeRandomFood(1);
              stolenMsg = rem.removedNames[0] || 'un platillo';
            } else if (askLife) {
              this.player.loseLife();
              stolenMsg = '1 vida ❤️';
            } else {
              this.player.takeDamage(Math.min(15, Math.max(1, this.player.hp - 1)));
              stolenMsg = '15 HP de energía';
            }

            // 4 posibles resultados (ver WorldModel.resolveScammerDeal):
            // - ~10% (probabilidad baja): te suelta una reliquia rara (Raro/Épico/Legendario)
            // - ~12%: cumple y te lleva junto a un cofre o la fuente
            // - ~36%: te lleva por "atajo" directo hacia enemigos
            // - ~42%: estafa pura (se roba el pago y huye)
            const { outcome, item: rareItem, dest } = this.world.resolveScammerDeal({
              ownedEquipment: this.player.ownedEquipment,
            });

            this.world.triggerScammerFlee(catObj.id, this.player.x, this.player.z);

            if (outcome === 'rare_item' && rareItem) {
              const rm = RARITY_META[rareItem.rarity] || RARITY_META.rare;
              const statsStr = formatEquipmentStats(rareItem);
              const res = this.player.acquireEquipment(rareItem.id, { autoEquip: true });
              this.scene3D.syncSusanaEquipment?.(this.player.equipped);
              this.scene3D.spawnMagicBurst3D(this.player.x, 1.1, this.player.z, rm.glowHex, 30);
              this.scene3D.spawnShockwaveRing3D(this.player.x, 0.08, this.player.z, rm.glowHex);
              this.hud.showToast(
                `💎😼 ¡BOTÍN RARO! El Gato Estafador te soltó [${rm.label}] ${rareItem.name} (${statsStr}).`
              );
              this.hud.setLog(
                `💎😼 <strong>¡Golpe de suerte!</strong> El Gato Estafador cobró <strong>${stolenMsg}</strong>, pero esta vez te entregó <strong>[${rm.label}] ${rareItem.name}</strong> (${statsStr}) antes de salir corriendo.`
              );
              this.showZeldaItemGet({
                badge: `BOTÍN DEL ESTAFADOR · ${rm.label.toUpperCase()}`,
                icon: rareItem.slot === 'weapon' ? '⚔️' : rareItem.slot === 'armor' ? '🛡️' : '👑',
                title: rareItem.name,
                desc: `¡Milagro! Esta vez el Gato Estafador sacó una reliquia real de su saco: ${rareItem.desc}`,
                effect: `[${rm.label}] ${statsStr} · ${res?.equippedNow ? 'Equipado en 3D' : 'En tu colección'}`,
                buttonLabel: '¡Qué suerte!',
              });
            } else if (outcome === 'treasure' && dest) {
              this.player.x = dest.x;
              this.player.z = dest.z;
              this.exploration.resetVelocity();
              this.world.revealAt(dest.x, dest.z, 2);
              this.audio.playSfx('discovery');
              this.scene3D.spawnMagicBurst3D(dest.x, 1.1, dest.z, 0x7ef9ff, 26);
              this.scene3D.spawnShockwaveRing3D(dest.x, 0.08, dest.z, 0xffe680);
              this.hud.showToast(`✨😸 ¡MILAGRO! Por una vez cumplió: te llevó directo a ${dest.targetName}.`);
              this.hud.setLog(
                `✨😸 <strong>¡Suerte rara!</strong> El Gato Estafador cobró <strong>${stolenMsg}</strong>, pero esta vez sí te llevó directo junto a <strong>${dest.targetName}</strong>.`
              );
            } else if (outcome === 'enemy' && dest) {
              this.player.x = dest.x;
              this.player.z = dest.z;
              this.exploration.resetVelocity();
              this.world.revealAt(dest.x, dest.z, 1);
              this.audio.playSfx('scamLaugh');
              this.scene3D.spawnMagicBurst3D(dest.x, 1.1, dest.z, 0xff4d79, 24);
              this.scene3D.spawnShockwaveRing3D(dest.x, 0.08, dest.z, 0xfacc15);
              this.hud.showToast(`😈💨 ¡TRAMPA! Te quitó ${stolenMsg} y te dejó donde están los enemigos (${dest.targetName}).`);
              this.hud.setLog(
                `😈💨 <strong>¡Atajo trampa!</strong> El Gato Estafador cobró <strong>${stolenMsg}</strong> y te soltó cerca de <strong>${dest.targetName}</strong> mientras salía riéndose.`
              );
            } else {
              this.audio.playSfx('scamLaugh');
              this.scene3D.spawnMagicBurst3D(catObj.wx, 1.1, catObj.wz, 0xfacc15, 20);
              this.hud.showToast(`🕶️💨 ¡TE ESTAFÓ! Huyó corriendo con ${stolenMsg} sin darte nada.`);
              this.hud.setLog(
                `😼💨 <strong>¡Estafa felina!</strong> El Gato Estafador se robó <strong>${stolenMsg}</strong> y salió corriendo riéndose por el pasillo.`
              );
            }

            this.saveGame({ silent: true });
          },
        },
        {
          label: '🙅‍♀️ No confío, ¡fuera!',
          style: 'rose-btn',
          onClick: () => {
            this.gameState.setPhase(GAME_PHASES.EXPLORING);
            this.audio.playSfx('dash');
            this.world.triggerScammerFlee(catObj.id, this.player.x, this.player.z);
            this.hud.showToast('😏 ¡Bien hecho! El Gato Estafador salió huyendo al verse descubierto.');
            this.hud.setLog('Susana rechazó el trato turbio y el <strong>Gato Estafador</strong> huyó corriendo.');
          },
        },
      ],
    });
  }

  handleAddictCatEvent(catObj) {
    if (!catObj || catObj.resolved) return;
    this.input.exitPointerLock();
    this.input.clearInputs();
    this.modals.closeOverlays();
    this.gameState.setPhase(GAME_PHASES.REUNION);

    const totalFood = this.player.getTotalFoodCount();
    const finishCat = () => {
      catObj.resolved = true;
      catObj.collected = true;
      this.world.markObjectRemoved(catObj.id);
    };

    // Si Susana tiene MÁS DE 5 platos de comida: no maúlla; se los pide. Si no se los da -> Jefe opcional Robinson
    if (totalFood > 5) {
      this.modals.openNpcEvent({
        badge: '😵‍💫 GATO MAREADO · EVENTO 😵‍💫',
        icon: '🐱🍲',
        title: '¡El Gato Mareado huele tu comida!',
        desc: `“<em>*Sniff, sniff*</em> ¡Whoa… traes <strong>${totalFood} platillos</strong> deliciosos en tu mochila! No voy a maullar… pero dame <strong>2 comidas</strong> ahora mismo o llamo al <strong>Perro Callejero Robinson 🐕</strong>.”`,
        actions: [
          {
            label: '🍲 Darle 2 comidas',
            style: 'gold-btn',
            onClick: () => {
              const rem = this.player.removeRandomFood(2);
              finishCat();
              this.gameState.setPhase(GAME_PHASES.EXPLORING);
              this.audio.playSfx('heal');
              this.scene3D.spawnMagicBurst3D(catObj.wx, 1.1, catObj.wz, 0x86efac, 18);
              this.hud.showToast(`🍲 Le diste ${rem.removedCount} comidas al Gato Mareado y se calmó.`);
              this.hud.setLog(
                'El <strong>Gato Mareado</strong> se fue feliz comiendo sus platillos sin avisarle a ningún jefe.'
              );
              this.saveGame({ silent: true });
            },
          },
          {
            label: '🚫 ¡No te daré mi comida!',
            style: 'rose-btn',
            onClick: () => {
              finishCat();
              this.audio.playSfx('alert');
              this.scene3D.spawnShockwaveRing3D(catObj.wx, 0.1, catObj.wz, 0xfb923c);
              this.hud.showToast('🐕🔥 ¡El Gato Mareado llamó al jefe opcional Perro Callejero Robinson!');
              this.hud.setLog(
                '🐕🔥 ¡No le diste tu comida! <strong>Perro Callejero Robinson</strong> aparece para arrebatártela.'
              );
              const robinson = this.world.createOptionalBoss('robinson', catObj);
              this.combat.start(robinson, { ambush: false });
            },
          },
        ],
      });
      return;
    }

    // Si no tiene más de 5 platos (o no tiene comida en la mochila): maúlla fuerte e invoca a la Gata Mafiosa Luz (jefe opcional)
    this.audio.playSfx('loudMeow');
    this.scene3D.spawnShockwaveRing3D(catObj.wx, 0.1, catObj.wz, 0xc084fc);
    this.scene3D.spawnMagicBurst3D(catObj.wx, 1.4, catObj.wz, 0xf43f5e, 24);

    this.modals.openNpcEvent({
      badge: '📢 ¡MAULLIDO ENSORDECEDOR! 📢',
      icon: '😵‍💫🎩',
      title: '¡Invocó a la Gata Mafiosa Luz!',
      desc:
        totalFood === 0
          ? '“<strong>¡MIIIIAAAAAUUUUUU!!</strong> ¡No traes NADA de comida en tu mochila! ¡Jefa <strong>Gata Mafiosa Luz 🎩</strong>, encárgate de esta intrusa!”'
          : `“<strong>¡MIIIIAAAAAUUUUUU!!</strong> ¡Solo traes ${totalFood} platillo(s), eso no me alcanza ni para el antojo! ¡Jefa <strong>Gata Mafiosa Luz 🎩</strong>, ven por ella!”`,
      actions: [
        {
          label: '🎩 ¡Enfrentar a Gata Mafiosa Luz!',
          style: 'rose-btn',
          onClick: () => {
            finishCat();
            const luz = this.world.createOptionalBoss('luz_mafiosa', catObj);
            this.combat.start(luz, { ambush: false });
          },
        },
      ],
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

  openMenuTab(tab) {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    switch (tab) {
      case 'stats':
        this.toggleStats();
        break;
      case 'equipment':
        this.toggleEquipment();
        break;
      case 'backpack':
        this.toggleBackpack();
        break;
      case 'cookbook':
        this.modals.toggleCookbook(this.player);
        break;
      case 'journal':
        this.modals.toggleJournal(this.player.letters);
        break;
      case 'bestiary':
        this.toggleBestiary();
        break;
      case 'map':
        this.toggleBigMap();
        break;
      case 'controls':
        this.modals.toggleControls({ inGame: true });
        break;
      default:
        break;
    }
  }

  toggleHudCleanMode() {
    this._hudCleanMode = !this._hudCleanMode;
    document.body.classList.toggle('hud-minimal', this._hudCleanMode);
    const btn = document.getElementById('btn-toggle-hud-clean');
    if (btn) {
      btn.innerHTML = this._hudCleanMode
        ? '<i data-lucide="eye" class="game-icon w-3.5 h-3.5"></i><span>Ver</span>'
        : '<i data-lucide="eye-off" class="game-icon w-3.5 h-3.5"></i><span>HUD</span>';
      btn.classList.toggle('active', this._hudCleanMode);
      refreshGameIcons(btn);
    }
    if (this._hudCleanMode) {
      this._setToolbarCollapsed?.(true);
    }
  }

  toggleBestiary() {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    this.modals.toggleBestiary(this.progress);
  }

  getPauseSlotCallbacks() {
    return {
      onSaveSlot: (slot) => {
        this.saveModel.setActiveSlot(slot);
        this.saveGame({ silent: false });
        this.modals.renderPauseSlots(this.saveModel.getAllSlotSummaries(), this.getPauseSlotCallbacks());
      },
      onLoadSlot: (slot) => {
        this.saveModel.setActiveSlot(slot);
        this.modals.closeOverlays();
        this.loadSavedGame();
      },
      onExportSlot: (slot) => this.exportSaveSlot(slot),
      onDeleteSlot: (slot) => {
        if (!window.confirm(`¿Borrar la partida guardada en la Ranura ${slot}?`)) return;
        this.saveModel.clear(slot);
        this.hud.showToast(`🗑️ Ranura ${slot} borrada.`);
        this.refreshStartSlotsUI();
        this.modals.renderPauseSlots(this.saveModel.getAllSlotSummaries(), this.getPauseSlotCallbacks());
      },
    };
  }

  togglePause() {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    this.input.clearInputs();
    this.modals.togglePause({
      settings: this.settings.getAll(),
      slots: this.saveModel.getAllSlotSummaries(),
      callbacks: this.getPauseSlotCallbacks(),
    });
  }

  applyJoystickStyle() {
    const size = this.settings.get('joystickSize') ?? 104;
    const ox = this.settings.get('joystickOffsetX') ?? 0;
    const oy = this.settings.get('joystickOffsetY') ?? 0;
    const actScale = this.settings.get('actionBtnScale') ?? 100;
    const actX = this.settings.get('actionOffsetX') ?? 0;
    const actY = this.settings.get('actionOffsetY') ?? 0;
    const root = document.documentElement;
    if (root) {
      root.style.setProperty('--joy-size', `${size}px`);
      root.style.setProperty('--joy-offset-x', `${ox}px`);
      root.style.setProperty('--joy-offset-y', `${oy}px`);
      root.style.setProperty('--action-scale', `${(actScale / 100).toFixed(2)}`);
      root.style.setProperty('--action-offset-x', `${actX}px`);
      root.style.setProperty('--action-offset-y', `${actY}px`);
    }
    const syncPair = (sliderIds, labelIds, val, unit = 'px') => {
      sliderIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = String(val);
      });
      labelIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.textContent = `${val}${unit}`;
      });
    };
    syncPair(['set-joy-size', 'ctrl-joy-size', 'edit-joy-size'], ['set-joy-size-val', 'ctrl-joy-size-val', 'edit-joy-size-val'], size);
    syncPair(['set-joy-x', 'ctrl-joy-x'], ['set-joy-x-val', 'ctrl-joy-x-val'], ox);
    syncPair(['set-joy-y', 'ctrl-joy-y'], ['set-joy-y-val', 'ctrl-joy-y-val'], oy);
    syncPair(['set-act-size', 'ctrl-act-size', 'edit-act-size'], ['set-act-size-val', 'ctrl-act-size-val', 'edit-act-size-val'], actScale, '%');
  }

  enterHudLayoutEditor() {
    this.modals.closeOverlays();
    this._editingHudLayout = true;
    document.body.classList.add('hud-editing-controls');
    const overlay = document.getElementById('hud-layout-editor');
    if (overlay) overlay.classList.remove('hidden');
    this.applyJoystickStyle();
  }

  exitHudLayoutEditor() {
    this._editingHudLayout = false;
    document.body.classList.remove('hud-editing-controls');
    const overlay = document.getElementById('hud-layout-editor');
    if (overlay) overlay.classList.add('hidden');
    this.hud.showToast('✅ Posición y tamaño de controles guardados.');
  }

  setupHudLayoutEditor() {
    const joyWrap = document.getElementById('joystick-wrap');
    const actWrap = document.getElementById('hud-action-buttons');

    const attachDrag = (el, side) => {
      if (!el) return;
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let baseOx = 0;
      let baseOy = 0;
      let activePtr = null;

      el.addEventListener(
        'pointerdown',
        (e) => {
          if (!this._editingHudLayout) return;
          e.preventDefault();
          e.stopPropagation();
          dragging = true;
          activePtr = e.pointerId;
          startX = e.clientX;
          startY = e.clientY;
          baseOx = side === 'left' ? this.settings.get('joystickOffsetX') || 0 : this.settings.get('actionOffsetX') || 0;
          baseOy = side === 'left' ? this.settings.get('joystickOffsetY') || 0 : this.settings.get('actionOffsetY') || 0;
          el.setPointerCapture?.(e.pointerId);
        },
        true
      );

      el.addEventListener(
        'pointermove',
        (e) => {
          if (!dragging || !this._editingHudLayout || e.pointerId !== activePtr) return;
          e.preventDefault();
          e.stopPropagation();
          const dx = e.clientX - startX;
          const dy = startY - e.clientY; // arriba es positivo
          const vw = window.innerWidth || 800;
          const vh = window.innerHeight || 400;
          const rect = el.getBoundingClientRect();
          const maxVert = Math.max(40, Math.min(220, Math.round(vh - rect.height - 76)));

          if (side === 'left') {
            // Restringir estrictamente a la MITAD IZQUIERDA (0 .. 50% del ancho)
            const maxLeftX = Math.max(0, Math.min(240, Math.round(vw * 0.5 - rect.width - 20)));
            const nx = Math.max(0, Math.min(maxLeftX, Math.round(baseOx + dx)));
            const ny = Math.max(0, Math.min(maxVert, Math.round(baseOy + dy)));
            this.settings.update({ joystickOffsetX: nx, joystickOffsetY: ny });
          } else {
            // Restringir estrictamente a la MITAD DERECHA (50% .. 100% del ancho)
            const maxRightInward = Math.max(0, Math.min(240, Math.round(vw * 0.5 - rect.width - 20)));
            const nx = Math.max(-maxRightInward, Math.min(0, Math.round(baseOx + dx)));
            const ny = Math.max(0, Math.min(maxVert, Math.round(baseOy + dy)));
            this.settings.update({ actionOffsetX: nx, actionOffsetY: ny });
          }
          this.applyJoystickStyle();
        },
        true
      );

      const endDrag = (e) => {
        if (!dragging || e.pointerId !== activePtr) return;
        dragging = false;
        activePtr = null;
      };
      el.addEventListener('pointerup', endDrag, true);
      el.addEventListener('pointercancel', endDrag, true);
    };

    attachDrag(joyWrap, 'left');
    attachDrag(actWrap, 'right');
  }

  applySettings() {
    const s = this.settings.getAll();
    this.audio.setMusicVolume(s.musicVolume);
    this.audio.setSfxVolume(s.sfxVolume);
    this.input.setLookSettings({
      mouseSensitivity: s.mouseSensitivity,
      invertY: s.invertY,
    });

    document.body.classList.remove('touch-auto', 'touch-always', 'touch-hidden');
    document.body.classList.add(`touch-${s.showTouchControls || 'auto'}`);
    this.applyJoystickStyle();

    this.scene3D.bloomEnabled = s.quality === 'low' ? false : Boolean(s.bloom);
    this.scene3D.setQuality(s.quality);
    this.scene3D.bloomEnabled = s.quality === 'low' ? false : Boolean(s.bloom);
    this.scene3D.setAutoQuality(s.autoQuality, (newQuality) => {
      this.settings.update({ quality: newQuality, bloom: this.scene3D.bloomEnabled });
      this.hud.updateGraphicsButtons({ quality: newQuality, bloom: this.scene3D.bloomEnabled });
      this.hud.showToast(`⚡ Auto-ajuste WebGL: calidad en modo ${newQuality.toUpperCase()} para mantener fluidez`);
    });

    this.hud.updateGraphicsButtons({ quality: s.quality, bloom: this.scene3D.bloomEnabled });
    this.hud.updateFpsBadge(this.scene3D.getFps(), s.showFps);
    if (this.modals.isPauseOpen) {
      this.modals.syncPauseControls(this.settings.getAll());
    }
  }

  unlockAchievement(id) {
    const ach = this.progress.unlockAchievement(id);
    if (ach) {
      this.audio.playSfx('letter');
      this.hud.showAchievementToast(ach);
    }
    return ach;
  }

  handleCombatProgress(evt) {
    if (!evt) return;
    if (evt.type === 'encounter' && evt.enemy) {
      this.progress.recordEnemyEncounter(evt.enemy.key);
      if (evt.ambush) this.unlockAchievement('ambush_master');
    } else if (evt.type === 'combo') {
      this.unlockAchievement('heart_combo');
    } else if (evt.type === 'perfect_parry') {
      this.unlockAchievement('perfect_parry');
    } else if (evt.type === 'victory' && evt.enemy) {
      const unlocked = this.progress.recordEnemyDefeat(evt.enemy.key, {
        isBoss: Boolean(evt.enemy.isBoss),
      });
      unlocked.forEach((ach) => this.hud.showAchievementToast(ach));
    }
  }

  exportSaveSlot(slot) {
    const json = this.saveModel.exportSaveJson(slot);
    if (!json) {
      this.hud.showToast(`⚠️ La Ranura ${slot} está vacía.`);
      return;
    }
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `susana-gatote-ranura-${slot}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.audio.playSfx('letter');
    this.hud.showToast(`📤 Copia de la Ranura ${slot} descargada (.json)`);
  }

  refreshStartSlotsUI() {
    this.modals.renderSaveSummary(this.saveModel.getSummary());
    this.modals.renderStartSlots(this.saveModel.getAllSlotSummaries(), {
      onSelectSlot: (slot) => {
        this.saveModel.setActiveSlot(slot);
        this.refreshStartSlotsUI();
      },
      onContinueSlot: (slot) => this._continueSlot?.(slot),
      onNewSlot: (slot) => this._startFresh?.(slot),
      onExportSlot: (slot) => this.exportSaveSlot(slot),
      onDeleteSlot: (slot) => {
        if (!window.confirm(`¿Borrar la partida guardada en la Ranura ${slot}?`)) return;
        this.saveModel.clear(slot);
        this.hud.showToast(`🗑️ Ranura ${slot} borrada.`);
        this.refreshStartSlotsUI();
      },
    });
  }

  returnToTitleScreen() {
    this.saveGame({ silent: true });
    this.input.exitPointerLock();
    this.input.clearInputs();
    this.cooking.close();
    this.combat.close(GAME_PHASES.TITLE);
    this.modals.closeOverlays();
    this.modals.closeReunion();
    this.modals.closeDefeat();
    this.hud.setVisible(false);
    this.gameState.setPhase(GAME_PHASES.TITLE);
    this.refreshStartSlotsUI();
    this.modals.showStartScreen();
  }

  toggleBigMap() {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    this.modals.toggleBigMap(this.world, this.player, this.gameState, this.minimap);
  }

  toggleEquipment() {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    this.modals.toggleEquipment(this.player, {
      onEquip: (itemId) => {
        const res = this.player.equipItem(itemId);
        if (!res?.item) return;
        const rm = RARITY_META[res.item.rarity] || RARITY_META.common;
        const stats = formatEquipmentStats(res.item);
        this.scene3D.syncSusanaEquipment?.(this.player.equipped);
        this.scene3D.spawnMagicBurst3D(this.player.x, 1.1, this.player.z, rm.glowHex, 18);
        this.audio.playSfx('chest');
        this.hud.showToast(`⚔️ Equipaste [${rm.label}] ${res.item.name} (${stats})`);
        this.hud.setLog(`Susana equipó <strong>[${rm.label}] ${res.item.name}</strong> (${stats}).`);
        this.saveGame({ silent: true });
      },
      onUnequip: (slot) => {
        const res = this.player.unequipSlot(slot);
        if (!res?.changed || !res.item) return;
        this.scene3D.syncSusanaEquipment?.(this.player.equipped);
        this.audio.playSfx('pop');
        this.hud.showToast(`🎒 Guardaste ${res.item.name} en tu colección.`);
        this.saveGame({ silent: true });
      },
    });
  }

  _consumeFoodWithFeedback(foodKey) {
    const eaten = this.player.consumeFood(foodKey);
    if (!eaten) return;
    this.audio.playSfx('heal');
    const extras = [];
    if (eaten.curedPoison) extras.push('🌿 Veneno curado');
    if (eaten.hpPaid > 0) extras.push(`⚠️ -${eaten.hpPaid} HP`);
    if (eaten.mpPaid > 0) extras.push(`⚠️ -${eaten.mpPaid} MP`);
    const extraNote = extras.length ? ` · ${extras.join(' ')}` : '';
    this.hud.showToast(`${eaten.emoji} Comiste ${eaten.name} (${eaten.shortEffect})${extraNote}`);
    if (eaten.becameConstipated) {
      this.audio.playSfx('tummyRumble');
      this.hud.showToast('😖🚽 ¡Comiste demasiado! Estás estreñida (-50% velocidad). Busca el Arenero 🪣.');
      this.hud.setLog('😖 Susana comió de más y quedó <strong>estreñida</strong>. Camina más lento hasta encontrar el <strong>Arenero 🪣</strong> del mapa.');
    }
    this.saveGame({ silent: true });
  }

  toggleStats() {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    this.modals.toggleStats(this.player, this.world, (foodKey) => {
      this._consumeFoodWithFeedback(foodKey);
    });
  }

  toggleBackpack() {
    if (!this.gameState.isStarted) return;
    this.input.exitPointerLock();
    this.modals.toggleBackpack(this.player, (foodKey) => {
      this._consumeFoodWithFeedback(foodKey);
    });
  }

  init() {
    refreshGameIcons();
    this.applySettings();
    this.world.reset();
    this.player.reset();
    this.world.revealAt(this.player.x, this.player.z);
    this.scene3D.rebuildWorld(this.world);
    this.hud.updateStats(
      this.player,
      this.world.getMissionText(this.player, this.gameState.rescued),
      this.getStageLabel()
    );
    this.refreshStartSlotsUI();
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
      const summary = this.saveModel.getSummary();
      const timeStr = formatSaveTime(summary?.savedAt || Date.now());
      const deviceStr = sanitizeDeviceLabel(summary?.device || detectSaveDevice());
      const slotNum = summary?.slot ?? this.saveModel.getActiveSlot();
      this.audio.playSfx('letter');
      this.hud.showToast(`💾 Partida guardada · ${deviceStr} · 🕒 ${timeStr}`);
      this.hud.setLog(
        `💾 Partida guardada en <strong>Ranura ${slotNum}</strong> (${deviceStr} · 🕒 ${timeStr}).`
      );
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
    const loadMeta = [];
    const loadedDevice = sanitizeDeviceLabel(saved.device || '');
    if (loadedDevice) loadMeta.push(loadedDevice);
    if (saved.savedAt) loadMeta.push(`🕒 ${formatSaveTime(saved.savedAt)}`);
    const loadSuffix = loadMeta.length ? ` · ${loadMeta.join(' · ')}` : '';
    this.hud.showToast(`💾 ¡Partida cargada!${loadSuffix}`);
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
        this.unlockAchievement('realm_traveler');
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
    this.unlockAchievement('reunited');
    this.saveGame({ silent: true });
    this.modals.openReunion(this.player);
  }

  loop(now = 0) {
    requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    const paused = this.modals.isPauseOpen;
    let moving = false;
    if (!paused) {
      this.gameState.tick(dt);
      moving = this.exploration.update(dt);
    }

    if (this.gameState.isStarted) {
      this._minimapTimer += dt;
      if (this._minimapTimer >= 0.1) {
        this._minimapTimer = 0;
        if (!this._hudCleanMode) {
          this.minimap.render({
            world: this.world,
            player: this.player,
            gameState: this.gameState,
          });
        }
        if (this.modals.isBigMapOpen) {
          this.modals.syncBigMap(this.world, this.player, this.gameState, this.minimap);
        }
      }
      if (this.settings.get('showFps')) {
        this._fpsUiTimer += dt;
        if (this._fpsUiTimer >= 0.4) {
          this._fpsUiTimer = 0;
          this.hud.updateFpsBadge(this.scene3D.getFps(), true);
        }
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
