export class ExplorationController {
  constructor({
    gameState,
    playerModel,
    worldModel,
    inputController,
    hudView,
    audioView,
    onStartCombat,
    onStartCooking,
    onAdvanceLevel,
    onTriggerReunion,
    onAutoSave,
  }) {
    this.gameState = gameState;
    this.player = playerModel;
    this.world = worldModel;
    this.input = inputController;
    this.hud = hudView;
    this.audio = audioView;
    this.onStartCombat = onStartCombat;
    this.onStartCooking = onStartCooking;
    this.onAdvanceLevel = onAdvanceLevel;
    this.onTriggerReunion = onTriggerReunion;
    this.onAutoSave = onAutoSave;

    this.nearbyInteractable = null;
  }

  update(dt) {
    if (!this.gameState.canExplore) return false;

    this.world.tickCooldowns(dt);

    const { turn, forward, strafe } = this.input.getMovementAxes();
    if (turn !== 0) {
      this.player.yaw += turn * this.player.turnSpeed * dt;
    }

    const fx = -Math.sin(this.player.yaw);
    const fz = -Math.cos(this.player.yaw);
    const rx = Math.cos(this.player.yaw);
    const rz = -Math.sin(this.player.yaw);

    let vx = fx * forward + rx * strafe;
    let vz = fz * forward + rz * strafe;
    const len = Math.hypot(vx, vz);

    let moving = false;
    if (len > 0.01) {
      moving = true;
      const scale = Math.min(1, len);
      vx = (vx / len) * this.player.speed * scale * dt;
      vz = (vz / len) * this.player.speed * scale * dt;

      if (!this.world.collidesAt(this.player.x + vx, this.player.z, this.player.radius)) {
        this.player.x += vx;
      }
      if (!this.world.collidesAt(this.player.x, this.player.z + vz, this.player.radius)) {
        this.player.z += vz;
      }

      this.player.bobPhase += dt * 10;
      this.player.stepAccum += dt;
      if (this.player.stepAccum > 0.42) {
        this.player.stepAccum = 0;
        this.audio.playSfx('step');
      }
      this.world.revealAt(this.player.x, this.player.z);
    }

    this.checkProximity();
    this.hud.updateCompass(this.player.getCompass());
    return moving;
  }

  checkProximity() {
    const { encounterEnemy, interactable } = this.world.findNearby(
      this.player.x,
      this.player.z,
      this.gameState.rescued
    );

    if (encounterEnemy) {
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      this.onStartCombat(encounterEnemy);
      return;
    }

    this.nearbyInteractable = interactable;
    this.hud.setInteractPrompt(interactable, this.player.hasKey);
  }

  interact() {
    if (!this.gameState.canExplore || !this.nearbyInteractable) return;
    this.audio.init();
    const obj = this.nearbyInteractable;

    if (obj.type === 'cook') {
      this.onStartCooking(obj.recipe);
    } else if (obj.type === 'door') {
      if (this.player.hasKey) {
        this.world.openSanctuaryDoor();
        this.audio.playSfx('chest');
        this.onAutoSave?.();
        if (this.world.isFinalLevel) {
          this.hud.showToast('🔑 ¡Abriste la Puerta del Santuario!');
          this.hud.setLog(
            'La Puerta del Santuario se abre. Adelante te espera <strong>La Soledad</strong> antes de abrazar a tu Gatote.'
          );
        } else {
          this.hud.showToast(`🔑 ¡Abriste la Puerta del Nivel ${this.world.levelNumber}!`);
          this.hud.setLog(
            `Vence al <strong>Guardián</strong> y cruza el <strong>Portal Estelar 🌀</strong> hacia el Nivel ${this.world.levelNumber + 1}.`
          );
        }
        this.nearbyInteractable = null;
        this.hud.setInteractPrompt(null, this.player.hasKey);
      } else {
        this.hud.showToast('🔒 Busca la Llave de este nivel en un cofre del laberinto.');
      }
    } else if (obj.type === 'portal') {
      if (!this.world.isStageGuardianDefeated()) {
        this.hud.showToast('⚔️ Vence primero al Guardián del Portal.');
      } else {
        this.nearbyInteractable = null;
        this.hud.setInteractPrompt(null, this.player.hasKey);
        this.onAdvanceLevel?.();
      }
    } else if (obj.type === 'chest') {
      this.world.markObjectRemoved(obj.id);
      this.player.grantRelic(obj.reward);
      this.audio.playSfx('chest');
      this.onAutoSave?.();
      this.hud.showToast(`🎁 ¡Encontraste: ${obj.label}!`);
      this.hud.setLog(`Abriste un cofre y obtuviste: <strong>${obj.label}</strong>.`);
    } else if (obj.type === 'letter') {
      this.world.markObjectRemoved(obj.id);
      const count = this.player.addLetter(obj.text);
      this.audio.playSfx('letter');
      this.onAutoSave?.();
      this.hud.showToast(`💌 Cartita #${count} guardada`);
      this.hud.setLog(`💌 <em>Cartita del Gatote:</em> ${obj.text}`);
    } else if (obj.type === 'fountain') {
      this.player.fullRestore();
      this.audio.playSfx('heal');
      this.onAutoSave?.();
      this.hud.showToast('⛲ Corazón y Calma restaurados al 100%');
      this.hud.setLog('La Fuente de los Buenos Recuerdos llena a Susana de paz y energía.');
    } else if (obj.type === 'sadcat' && !this.gameState.rescued) {
      this.onTriggerReunion();
    }
  }

  meow() {
    if (!this.gameState.canExplore) return;
    this.audio.playSfx('meow');
    this.gameState.triggerMeowPulse();

    if (this.gameState.rescued) {
      this.hud.setLog('¡Miau! Tu Gatote Negro ronronea feliz a tu lado.');
      return;
    }

    const dir = this.world.getDirectionToSadCat(this.player.x, this.player.z);
    setTimeout(() => this.audio.playSfx('meowSad'), 450);
    if (this.world.isFinalLevel) {
      this.hud.setLog(
        `¡Miau! Un suspiro suave de tu Gatote Negro viene desde <strong>${dir}</strong>.`
      );
    } else {
      this.hud.setLog(
        `¡Miau! El eco del Portal hacia el Nivel ${this.world.levelNumber + 1} vibra hacia <strong>${dir}</strong>.`
      );
    }
  }

  toggleCamera() {
    const isThirdPerson = this.gameState.toggleCameraMode();
    this.hud.updateCameraButton(isThirdPerson);
    this.hud.showToast(
      isThirdPerson
        ? '👁️ Vista en 3ª Persona (ves a Susana)'
        : '👁️ Vista en 1ª Persona (inmersiva)'
    );
  }
}
