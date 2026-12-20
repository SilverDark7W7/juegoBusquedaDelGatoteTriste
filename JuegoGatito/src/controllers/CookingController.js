import { GAME_PHASES } from '../models/GameStateModel.js';

export class CookingController {
  constructor({
    cookingModel,
    cookingView,
    playerModel,
    gameState,
    scene3DView,
    audioView,
    hudView,
    onExitPointerLock,
    onRecipeDiscovered,
    onRecipeCooked,
    onAutoSave,
  }) {
    this.model = cookingModel;
    this.view = cookingView;
    this.player = playerModel;
    this.gameState = gameState;
    this.scene3D = scene3DView;
    this.audio = audioView;
    this.hud = hudView;
    this.onExitPointerLock = onExitPointerLock;
    this.onRecipeDiscovered = onRecipeDiscovered;
    this.onRecipeCooked = onRecipeCooked;
    this.onAutoSave = onAutoSave;
    this.timer = null;

    this.view.btnClose.addEventListener('click', () => this.close());
  }

  clearTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  start(recipeKey) {
    this.clearTimer();
    this.onExitPointerLock?.();

    const snapshot = this.model.start(recipeKey);
    if (!snapshot) return;

    this.hud.setVisible(false);
    this.scene3D?.startCooking3D(snapshot);
    this.gameState.setPhase(GAME_PHASES.COOKING);
    this.view.open(snapshot);
    this.mountCurrentPhase(snapshot);
  }

  close() {
    this.clearTimer();
    this.model.stop();
    this.view.close();
    if (this.gameState.phase === GAME_PHASES.COOKING) {
      this.gameState.setPhase(GAME_PHASES.EXPLORING);
      this.hud.setVisible(true);
    }
  }

  finishRecipe(snapshot) {
    this.clearTimer();
    this.audio.playSfx('ding');
    this.scene3D?.syncCooking3D(snapshot, 'done');

    const useSpice = (this.player.spices || 0) > 0;
    const result = this.player.completeRecipe(snapshot.recipeKey, {
      bonusPortion: snapshot.rating.bonusPortion,
      useSpice,
    });
    if (!result) return;

    this.onRecipeCooked?.(result);
    this.onAutoSave?.();
    this.view.syncHeader(snapshot);
    this.view.renderCompletion({
      recipe: result.recipe,
      firstTime: result.firstTime,
      portions: result.portions,
      capped: result.capped,
      capacity: result.capacity,
      hasBackpack: this.player.hasBackpack,
      rating: snapshot.rating,
      onDone: () => {
        this.close();
        const capNote = result.capped
          ? ` (${result.totalFood}/${result.capacity} máx${this.player.hasBackpack ? '' : ' · ¡busca la 🎒 Mochila!'})`
          : '';
        const goldNote = result.madeGolden ? ' ✨¡DORADO con Especia Mágica!' : '';
        this.hud.showToast(`🍳 ¡Cocinaste ${result.recipe.name} (${snapshot.rating.stars})!${goldNote}${capNote}`);
        this.hud.setLog(
          `Susana preparó <strong>${result.recipe.name}</strong>${goldNote} (${snapshot.rating.title}) y guardó +${result.portions} porciones (${result.totalFood}/${result.capacity}).`
        );
        if (result.firstTime) {
          this.onRecipeDiscovered?.(result.recipe);
        }
      },
    });
  }

  mountCurrentPhase(snapshot) {
    this.clearTimer();
    this.scene3D?.syncCooking3D(snapshot);
    const { phase } = snapshot;
    const tpl = snapshot.template || snapshot.recipeKey;

    if (tpl === 'chocolate') {
      if (phase === 1) this.mountChocolatePhase1(snapshot);
      else if (phase === 2) this.mountChocolatePhase2(snapshot);
      else this.mountChocolatePhase3(snapshot);
    } else if (tpl === 'huevos') {
      if (phase === 1) this.mountHuevosPhase1(snapshot);
      else if (phase === 2) this.mountHuevosPhase2(snapshot);
      else this.mountHuevosPhase3(snapshot);
    } else if (tpl === 'atun') {
      if (phase === 1) this.mountAtunPhase1(snapshot);
      else if (phase === 2) this.mountAtunPhase2(snapshot);
      else this.mountAtunPhase3(snapshot);
    } else if (tpl === 'lasana') {
      if (phase === 1) this.mountLasanaPhase1(snapshot);
      else if (phase === 2) this.mountLasanaPhase2(snapshot);
      else this.mountLasanaPhase3(snapshot);
    }
  }

  // --- Chocolate con Queso ---
  mountChocolatePhase1(snapshot) {
    this.view.renderChocolatePhase1(snapshot, {
      onAddBar: (idx) => {
        const res = this.model.addChocolateBar(idx);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'choc');
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.view.updateChocolatePhase1Live(res.snapshot);
      },
      onPourMilk: () => {
        const res = this.model.pourMilk(12);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'milk');
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.view.updateChocolatePhase1Live(res.snapshot);
      },
    });
  }

  mountChocolatePhase2(snapshot) {
    this.clearTimer();
    this.view.renderChocolatePhase2(snapshot, {
      onStokeFire: (level) => {
        const res = this.model.stokeChocolateFire(level);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'fire');
        this.view.updateChocolateLive(res.snapshot);
      },
      onWhisk: () => {
        const res = this.model.whiskChocolate(9);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'whisk');
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.view.updateChocolateLive(res.snapshot);
      },
    });

    this.timer = setInterval(() => {
      const snap = this.model.tickChocolate();
      if (snap) {
        this.scene3D?.syncCooking3D(snap);
        this.view.updateChocolateLive(snap);
      }
    }, 100);
  }

  mountChocolatePhase3(snapshot) {
    this.clearTimer();
    this.view.renderChocolatePhase3(snapshot, {
      onStokeFire: (level) => {
        const res = this.model.stokeChocolateFire(level);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'fire');
        this.view.updateChocolateLive(res.snapshot);
      },
      onDropCheese: () => {
        const res = this.model.dropCheeseCube();
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, res.melted ? 'cheese' : null);
        if (res.snapshot.completed) {
          this.finishRecipe(res.snapshot);
        } else {
          this.view.updateChocolatePhase3Live(res.snapshot, res.melted);
        }
      },
    });

    this.timer = setInterval(() => {
      const snap = this.model.tickChocolate();
      if (snap) {
        this.scene3D?.syncCooking3D(snap);
        this.view.updateChocolateLive(snap);
      }
    }, 100);
  }

  // --- Huevos Revueltos ---
  mountHuevosPhase1(snapshot) {
    this.clearTimer();
    this.view.renderHuevosPhase1(snapshot, {
      onCrack: () => {
        const res = this.model.crackEggPrecision();
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'egg');
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.mountHuevosPhase1(res.snapshot);
      },
      onRemoveShell: () => {
        const res = this.model.removeShellPiece();
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot);
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.mountHuevosPhase1(res.snapshot);
      },
    });

    this.timer = setInterval(() => {
      const snap = this.model.tickHuevos();
      if (snap) this.view.updateHuevosPhase1Needle(snap.state.sweetPos, snap.state.shellPiece);
    }, 35);
  }

  mountHuevosPhase2(snapshot) {
    this.view.renderHuevosPhase2(snapshot, {
      onWhisk: () => {
        const res = this.model.whiskEggs(9);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'whisk');
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.view.updateHuevosPhase2Live(res.snapshot);
      },
      onSeason: (kind) => {
        const res = this.model.addEggSeasoning(kind);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'egg');
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.view.updateHuevosPhase2Live(res.snapshot);
      },
    });
  }

  mountHuevosPhase3(snapshot) {
    this.clearTimer();
    this.view.renderHuevosPhase3(snapshot, {
      onFoldSpot: (id) => {
        const res = this.model.foldPanSpot(id);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, res.folded ? 'saute' : null);
        if (res.snapshot.completed) {
          this.finishRecipe(res.snapshot);
        } else {
          this.view.updateHuevosPhase3Spots(res.snapshot);
        }
      },
      onStokePan: (mode) => {
        const res = this.model.stokePanHeat(mode);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'fire');
        this.view.updateHuevosPhase3Spots(res.snapshot);
      },
    });

    this.timer = setInterval(() => {
      const snap = this.model.tickHuevos();
      if (snap) {
        this.scene3D?.syncCooking3D(snap);
        this.view.updateHuevosPhase3Spots(snap);
      }
    }, 110);
  }

  // --- Atún con Tomate ---
  mountAtunPhase1(snapshot) {
    this.view.renderAtunPhase1(snapshot, {
      onSliceTomato: (id) => {
        const res = this.model.sliceTomato(id);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'slice');
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.mountAtunPhase1(res.snapshot);
      },
    });
  }

  mountAtunPhase2(snapshot) {
    this.view.renderAtunPhase2(snapshot, {
      onPullCan: () => {
        const res = this.model.pullCanTab(26);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot);
        this.mountAtunPhase2(res.snapshot);
      },
      onFlakeTuna: (idx) => {
        const res = this.model.flakeTuna(idx);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'slice');
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.mountAtunPhase2(res.snapshot);
      },
    });
  }

  mountAtunPhase3(snapshot) {
    this.clearTimer();
    this.view.renderAtunPhase3(snapshot, {
      onSaute: () => {
        const res = this.model.attemptAtunSaute();
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, res.hit ? 'saute' : null);
        if (res.snapshot.state.sauteHits >= 3) {
          this.clearTimer();
          this.mountAtunPhase3(res.snapshot);
        } else {
          this.view.syncHeader(res.snapshot);
        }
      },
      onFinishSeason: () => {
        const res = this.model.finishAtunSeasoning();
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.finishRecipe(res.snapshot);
      },
    });

    if (snapshot.state.sauteHits < 3) {
      this.timer = setInterval(() => {
        const snap = this.model.tickAtunNeedle();
        if (snap) this.view.updateAtunNeedle(snap.state.mixPos);
      }, 35);
    }
  }

  // --- Lasaña Casera ---
  mountLasanaPhase1(snapshot) {
    this.view.renderLasanaPhase1(snapshot, {
      onLayerAction: (kind, delta) => {
        const res = this.model.applyLasanaLayerAction(kind, delta);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, res.valid ? 'cheese' : null);
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else if (res.layerFinished) this.mountLasanaPhase1(res.snapshot);
        else this.view.updateLasanaSpreadBar(res.snapshot);
      },
    });
  }

  mountLasanaPhase2(snapshot) {
    this.view.renderLasanaPhase2(snapshot, {
      onGrate: () => {
        const res = this.model.grateCheese(11);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'cheese');
        if (res.phaseChanged) this.mountCurrentPhase(res.snapshot);
        else this.view.updateLasanaGrate(res.snapshot);
      },
    });
  }

  mountLasanaPhase3(snapshot) {
    this.clearTimer();
    this.view.renderLasanaPhase3(snapshot, {
      onToggleFlame: (mode) => {
        const res = this.model.toggleOvenFlame(mode);
        if (!res) return;
        this.audio.playSfx(res.sfx);
        this.scene3D?.syncCooking3D(res.snapshot, 'fire');
        this.view.updateLasanaOvenLive(res.snapshot);
      },
      onPullOven: () => {
        const res = this.model.pullLasanaFromOven();
        if (!res) return;
        if (res.hit) {
          this.finishRecipe(res.snapshot);
        } else {
          this.audio.playSfx(res.sfx);
          this.scene3D?.syncCooking3D(res.snapshot);
          this.view.updateLasanaOvenLive(res.snapshot);
        }
      },
    });

    this.timer = setInterval(() => {
      const snap = this.model.tickLasanaOven();
      if (snap) {
        this.scene3D?.syncCooking3D(snap);
        this.view.updateLasanaOvenLive(snap);
      }
    }, 90);
  }
}
