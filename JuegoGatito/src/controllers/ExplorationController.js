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
    onMeowFx,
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
    this.onMeowFx = onMeowFx;
    this.onAutoSave = onAutoSave;

    this.nearbyInteractable = null;
    this.lastBiomeKey = null;
    this.velX = 0;
    this.velZ = 0;
    this.turnVel = 0;
  }

  resetVelocity() {
    this.velX = 0;
    this.velZ = 0;
    this.turnVel = 0;
  }

  update(dt) {
    if (!this.gameState.canExplore) {
      this.resetVelocity();
      return false;
    }

    this.world.tickCooldowns(dt);
    this.world.updateEnemies(dt, this.player);

    const { turn, forward, strafe, sprint } = this.input.getMovementAxes();

    // Giro suavizado con inercia ligera
    const targetTurn = turn * this.player.turnSpeed;
    this.turnVel += (targetTurn - this.turnVel) * Math.min(1, dt * 16);
    if (Math.abs(this.turnVel) > 0.005) {
      this.player.yaw += this.turnVel * dt;
    }

    const fx = -Math.sin(this.player.yaw);
    const fz = -Math.cos(this.player.yaw);
    const rx = Math.cos(this.player.yaw);
    const rz = -Math.sin(this.player.yaw);

    let dirX = fx * forward + rx * strafe;
    let dirZ = fz * forward + rz * strafe;
    const len = Math.hypot(dirX, dirZ);

    const maxSpeed = sprint ? this.player.sprintSpeed : this.player.speed;
    let targetVx = 0;
    let targetVz = 0;
    if (len > 0.01) {
      const scale = Math.min(1, len);
      targetVx = (dirX / len) * maxSpeed * scale;
      targetVz = (dirZ / len) * maxSpeed * scale;
    }

    // Aceleración responsiva y frenado suave (movilidad fluida)
    const accel = len > 0.01 ? 16 : 13;
    const blend = Math.min(1, dt * accel);
    this.velX += (targetVx - this.velX) * blend;
    this.velZ += (targetVz - this.velZ) * blend;

    const speedNow = Math.hypot(this.velX, this.velZ);
    const moving = speedNow > 0.25;

    if (speedNow > 0.02) {
      const dx = this.velX * dt;
      const dz = this.velZ * dt;

      // Deslizamiento suave en paredes (X y Z independientes + ligero empuje en esquinas)
      if (!this.world.collidesAt(this.player.x + dx, this.player.z, this.player.radius)) {
        this.player.x += dx;
      } else {
        this.velX *= 0.25;
      }
      if (!this.world.collidesAt(this.player.x, this.player.z + dz, this.player.radius)) {
        this.player.z += dz;
      } else {
        this.velZ *= 0.25;
      }

      const speedRatio = speedNow / this.player.speed;
      this.player.bobPhase += dt * (9.5 * Math.max(0.45, speedRatio));
      this.player.stepAccum += dt * Math.max(0.6, speedRatio);
      if (this.player.stepAccum > 0.42) {
        this.player.stepAccum = 0;
        this.audio.playSfx('step');
      }
      this.world.revealAt(this.player.x, this.player.z);
    }

    this.checkProximity();
    this.hud.updateCompass(this.player.getCompass());

    const curBiome = this.world.getBiomeAt(this.player.x, this.player.z);
    if (curBiome && curBiome.key !== this.lastBiomeKey) {
      const hadPrev = this.lastBiomeKey !== null;
      this.lastBiomeKey = curBiome.key;
      this.hud.updateStageLabel(
        `Mapa ${this.world.levelNumber}/${this.world.totalLevels} · ${curBiome.label}`
      );
      if (hadPrev) {
        this.hud.showToast(`🗺️ Entraste a zona: ${curBiome.label}`);
      }
    }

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
    this.interactWithObject(this.nearbyInteractable);
  }

  interactByIdFrom3D(id) {
    if (!this.gameState.canExplore) return;
    const obj = this.world.getObjectById(id);
    if (!obj || obj.opened || obj.collected || obj.defeated) return;
    if (obj.activated || obj.lit || obj.pressed) return;

    const dist = Math.hypot(this.player.x - obj.wx, this.player.z - obj.wz);
    const maxDist =
      obj.type === 'crystal' || obj.type === 'brazier' || obj.type === 'rune_switch' ? 11.5 : 5.2;

    if (dist > maxDist) {
      this.hud.showToast('🐾 Acércate un poquito más para tocarlo en 3D.');
      return;
    }
    this.interactWithObject(obj);
  }

  interactWithObject(obj) {
    if (!this.gameState.canExplore || !obj) return;
    this.audio.init();

    if (obj.type === 'crystal') {
      const activated = this.world.activateMagicProp(obj.id);
      if (!activated) return;
      this.player.restoreMp(8);
      this.player.restorePp(1);
      this.audio.playSfx('magic');
      this.onAutoSave?.();
      this.hud.showToast('🔮 ¡Cristal Lunar activado! (+8 MP, +1 PP y mapa revelado)');
      this.hud.setLog(
        '🔮 Al tocar el <strong>Cristal de Eco Lunar</strong>, una ola de luz despeja la niebla del mapa y renueva tu magia.'
      );
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      return;
    }

    if (obj.type === 'brazier') {
      const lit = this.world.activateMagicProp(obj.id);
      if (!lit) return;
      this.player.heal(10);
      const leveled = this.player.gainXp(6);
      this.audio.playSfx('sizzle');
      this.onAutoSave?.();
      this.hud.showToast(
        leveled
          ? `🕯️ ¡Brasero encendido y subiste a Nivel ${this.player.level}!`
          : '🕯️ ¡Brasero Lunar encendido! (+10 HP, +6 XP)'
      );
      this.hud.setLog(
        '🕯️ Una llama mágica violeta-dorada ilumina el pasillo oscuro y reconforta el corazón de Susana.'
      );
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      return;
    }

    if (obj.type === 'rune_switch') {
      const pressed = this.world.activateMagicProp(obj.id);
      if (!pressed) return;
      this.player.restoreMp(6);
      const leveled = this.player.gainXp(10);
      this.gameState.triggerMeowPulse();
      this.audio.playSfx(pressed.unlockedSecret ? 'fanfare' : 'ding');
      this.onAutoSave?.();
      if (pressed.unlockedSecret) {
        this.hud.showToast('✨ ¡Puzle Rúnico completado! El Cofre Secreto (+1 ❤️) se desbloqueó en el mapa');
        this.hud.setLog(
          '🪨✨ Todos los <strong>Botones Rúnicos</strong> activados: ¡el sello del <strong>Cofre Secreto</strong> se rompió y apareció en tu mapa!'
        );
      } else {
        this.hud.showToast(
          leveled
            ? `🪨 ¡Botón Rúnico activado! Subiste a Nivel ${this.player.level}`
            : '🪨 ¡Botón Rúnico presionado! (+10 XP · busca el otro botón para el Cofre Secreto)'
        );
        this.hud.setLog(
          '🪨 La piedra rúnica se hunde con un eco mágico y revela tu camino en el <strong>Mapa 🗺️</strong>.'
        );
      }
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      return;
    }

    if (obj.type === 'secret_chest') {
      if (obj.sealed) {
        const remaining = this.world.objects.filter(
          (o) => o.type === 'rune_switch' && !o.pressed
        ).length;
        this.hud.showToast(
          `🔒 Sello Rúnico activo: presiona ${remaining} Botón(es) Rúnico(s) 🪨 en este mapa para romperlo.`
        );
        return;
      }
      this.world.markObjectRemoved(obj.id);
      const res = this.player.grantSecretReward();
      this.audio.playSfx('fanfare');
      this.onAutoSave?.();
      const lifeText = res.gainedLife ? `¡+1 ❤️ Vida (${res.lives}/${res.maxLives}) y ` : '¡';
      this.hud.showToast(`💖 ${lifeText}+10 HP Máx, +3 ATQ, +2 PP!`);
      this.hud.setLog(
        `💖 Abriste el <strong>Cofre Secreto Rúnico</strong>: ${res.gainedLife ? 'recuperaste <strong>+1 ❤️ Vida</strong>, ' : ''}+10 HP Máx, +3 ATQ y +2 PP a todos tus ataques.`
      );
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      return;
    }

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
    } else if (obj.type === 'backpack') {
      this.world.markObjectRemoved(obj.id);
      this.player.grantBackpack();
      this.audio.playSfx('fanfare');
      this.onAutoSave?.();
      this.hud.showToast('🎒 ¡Encontraste la Mochila! Ahora puedes llevar hasta 10 comidas.');
      this.hud.setLog(
        '🎒 ¡Susana equipó la <strong>Mochila Aventurera</strong>! Tu capacidad de comida subió de 2 a <strong>10 porciones</strong>.'
      );
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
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
    this.onMeowFx?.();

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
