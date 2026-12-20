import { EQUIPMENT_CATALOG, RARITY_META, formatEquipmentStats } from '../data/equipmentData.js';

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
    onSpecialOvenEvent,
    onAdvanceLevel,
    onTriggerReunion,
    onMeowFx,
    onDashFx,
    onItemGet,
    onLevelUp,
    onHungerFaint,
    onPoisonFaint,
    onPoopHitFx,
    onScammerCatEvent,
    onAddictCatEvent,
    onMerchantCatEvent,
    onLitterboxFx,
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
    this.onSpecialOvenEvent = onSpecialOvenEvent;
    this.onAdvanceLevel = onAdvanceLevel;
    this.onTriggerReunion = onTriggerReunion;
    this.onMeowFx = onMeowFx;
    this.onDashFx = onDashFx;
    this.onItemGet = onItemGet;
    this.onLevelUp = onLevelUp;
    this.onHungerFaint = onHungerFaint;
    this.onPoisonFaint = onPoisonFaint;
    this.onPoopHitFx = onPoopHitFx;
    this.onScammerCatEvent = onScammerCatEvent;
    this.onAddictCatEvent = onAddictCatEvent;
    this.onMerchantCatEvent = onMerchantCatEvent;
    this.onLitterboxFx = onLitterboxFx;
    this.onAutoSave = onAutoSave;

    this.nearbyInteractable = null;
    this.lastBiomeKey = null;
    this.discoveredBiomes = new Set();
    this.velX = 0;
    this.velZ = 0;
    this.turnVel = 0;
    this.biomeTickAccum = 0;
  }

  resetDiscoveredBiomes() {
    this.lastBiomeKey = null;
    this.discoveredBiomes.clear();
  }

  resetVelocity() {
    this.velX = 0;
    this.velZ = 0;
    this.turnVel = 0;
  }

  dash() {
    if (!this.gameState.canExplore) return false;
    if ((this.player.dashCooldown || 0) > 0) return false;

    this.audio.init();
    this.player.isCrouching = false;
    this.player.dashCooldown = this.player.dashMaxCooldown || 1.9;
    this.player.dashActiveTimer = 0.28;

    const { forward, strafe } = this.input.getMovementAxes();
    const fx = -Math.sin(this.player.yaw);
    const fz = -Math.cos(this.player.yaw);
    const rx = Math.cos(this.player.yaw);
    const rz = -Math.sin(this.player.yaw);

    let dirX = fx * forward + rx * strafe;
    let dirZ = fz * forward + rz * strafe;
    const len = Math.hypot(dirX, dirZ);
    if (len < 0.05) {
      dirX = fx;
      dirZ = fz;
    } else {
      dirX /= len;
      dirZ /= len;
    }

    const dashSpeed = this.player.sprintSpeed * 2.15;
    this.velX = dirX * dashSpeed;
    this.velZ = dirZ * dashSpeed;

    this.audio.playSfx('dash');
    this.onDashFx?.(this.player.x, this.player.z);
    this.hud.flashDash?.();
    this.hud.updateActionStatus?.(this.player);
    return true;
  }

  toggleStealth() {
    if (!this.gameState.canExplore) return false;
    this.player.isCrouching = !this.player.isCrouching;
    this.audio.playSfx('step');
    this.hud.updateActionStatus?.(this.player);
    this.hud.showToast(
      this.player.isCrouching
        ? '🤫 Sigilo felino activado (acércate por la espalda para ¡Emboscada!)'
        : '🐾 Postura normal'
    );
    return this.player.isCrouching;
  }

  update(dt) {
    if (!this.gameState.canExplore) {
      this.resetVelocity();
      return false;
    }

    if ((this.player.dashCooldown || 0) > 0) {
      this.player.dashCooldown = Math.max(0, this.player.dashCooldown - dt);
    }
    if ((this.player.dashActiveTimer || 0) > 0) {
      this.player.dashActiveTimer = Math.max(0, this.player.dashActiveTimer - dt);
    }
    this.hud.updateActionStatus?.(this.player);

    this.world.tickCooldowns(dt);
    const alerted = this.world.updateEnemies(dt, this.player);
    if (alerted && alerted.length > 0) {
      this.audio.playSfx('alert');
      const hunter = alerted.find((e) => e.isRelentlessHunter);
      if (hunter) {
        this.hud.showToast(
          '😼⚡ ¡Una Gata Salvaje te vio y te persigue hasta batallar! (Maúlla [F] para distraerla)'
        );
        this.hud.setLog(
          '😼⚡ ¡<strong>Gata Salvaje</strong> te vio! No dejará de perseguirte por los pasillos hasta batallar (puedes distraerla con <strong>Maullar [F]</strong>).'
        );
      } else {
        this.hud.showToast(`❗ ¡${alerted[0].name} te descubrió! Usa Dash [Shift] o escóndete.`);
      }
    }

    // Aplicar giro de cámara táctil/mouse suavizado sincronizado con cada frame
    if (this.input.consumeSmoothLook) {
      const { yawStep, pitchStep } = this.input.consumeSmoothLook(dt);
      if (yawStep !== 0 || pitchStep !== 0) {
        this.player.rotate(yawStep, pitchStep, 1);
      }
    }

    const { turn, forward, strafe, sprint } = this.input.getMovementAxes();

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

    const curBiome = this.world.getBiomeAt(this.player.x, this.player.z);
    const isIce = curBiome?.key === 'ice_ruins';
    const isDashing = (this.player.dashActiveTimer || 0) > 0;

    // Monos Traviesos y bolitas de popó voladoras
    const monkeyRes = this.world.updateMonkeysAndProjectiles?.(dt, this.player);
    if (monkeyRes?.thrownBy?.length > 0) {
      this.audio.playSfx('monkeyThrow');
      const firstUnannounced = monkeyRes.thrownBy.find((m) => !m.announced);
      if (firstUnannounced) {
        firstUnannounced.announced = true;
        this.hud.showToast('🐒💩 ¡Un Mono Travieso te lanza bolitas de popó! Esquívalas con Dash [Shift].');
        this.hud.setLog('🐒 ¡Cuidado! Hay un <strong>Mono Travieso</strong> arrojando bolitas de popó por este pasillo.');
      }
    }
    if (monkeyRes?.hitPlayer) {
      this.audio.playSfx('poopSplat');
      this.player.applyPoison(8.5);
      this.onPoopHitFx?.(this.player.x, this.player.z);
      if (monkeyRes.fledMonkeys?.length > 0) {
        this.audio.playSfx('scamLaugh');
        this.hud.showToast('🐒💨 ¡El Mono te dio 2 veces y salió disparado imposible de alcanzar!');
        this.hud.setLog('🐒💩 ¡Te acertó 2 veces! El <strong>Mono Travieso</strong> huyó a toda velocidad y desapareció en el laberinto.');
      } else {
        this.hud.showToast('💩🤢 ¡Te dio una bolita de popó! Quedas lenta y envenenada (8s).');
        this.hud.setLog('💩🤢 ¡Guácala! La bolita de popó del mono <strong>ralentizó y envenenó</strong> a Susana (la Fuente ⛲ lo cura).');
      }
    }

    // Actualizar gatos NPC (Estafador si te ve / huyendo, Mercader, Gato Loquito y Gato Mareado)
    const npcRes = this.world.updateNpcCats?.(dt, this.player);
    if (npcRes?.droppedItems?.length > 0) {
      const { item } = npcRes.droppedItems[0];
      const rm = RARITY_META[item.rarity] || RARITY_META.common;
      this.audio.playSfx('pop');
      this.hud.showToast(`¡Un Gato Loquito pasó corriendo y soltó [${rm.label}] ${item.name}!`);
      this.hud.setLog(`Un <strong>Gato Loquito</strong> corrió por el pasillo y dejó caer <strong>[${rm.label}] ${item.name}</strong> en el suelo.`);
    }
    if (npcRes?.triggeredScammer) {
      this.resetVelocity();
      this.onScammerCatEvent?.(npcRes.triggeredScammer);
      return false;
    }
    if (npcRes?.triggeredAddict) {
      this.resetVelocity();
      this.onAddictCatEvent?.(npcRes.triggeredAddict);
      return false;
    }

    let maxSpeed = sprint ? this.player.sprintSpeed : this.player.speed;
    if (this.player.isCrouching) maxSpeed = this.player.speed * 0.56;
    if (this.player.isPoisoned) maxSpeed *= 0.56;
    if (this.player.isConstipated) maxSpeed *= 0.5;
    if (isIce && !this.player.isCrouching) maxSpeed *= 1.12;

    if (!isDashing) {
      let targetVx = 0;
      let targetVz = 0;
      if (len > 0.01) {
        const scale = Math.min(1, len);
        targetVx = (dirX / len) * maxSpeed * scale;
        targetVz = (dirZ / len) * maxSpeed * scale;
      }

      const accel = isIce ? (len > 0.01 ? 5.2 : 2.6) : len > 0.01 ? 16 : 13;
      const blend = Math.min(1, dt * accel);
      this.velX += (targetVx - this.velX) * blend;
      this.velZ += (targetVz - this.velZ) * blend;
    }

    const speedNow = Math.hypot(this.velX, this.velZ);
    const moving = speedNow > 0.25;

    if (speedNow > 0.02) {
      const dx = this.velX * dt;
      const dz = this.velZ * dt;

      if (!this.world.collidesAt(this.player.x + dx, this.player.z, this.player.radius)) {
        this.player.x += dx;
      } else {
        this.velX *= 0.2;
      }
      if (!this.world.collidesAt(this.player.x, this.player.z + dz, this.player.radius)) {
        this.player.z += dz;
      } else {
        this.velZ *= 0.2;
      }

      const speedRatio = speedNow / this.player.speed;
      this.player.bobPhase += dt * (9.5 * Math.max(0.45, speedRatio));
      this.player.stepAccum += dt * Math.max(0.6, speedRatio);
      if (this.player.stepAccum > (this.player.isCrouching ? 0.68 : 0.42)) {
        this.player.stepAccum = 0;
        if (!this.player.isCrouching) this.audio.playSfx('step');
      }
      this.world.revealAt(this.player.x, this.player.z);
    }

    this.biomeTickAccum += dt;
    if (this.biomeTickAccum >= 3.2) {
      this.biomeTickAccum = 0;
      if (curBiome?.key === 'forest' && moving) {
        if (this.player.hp < this.player.maxHp) this.player.heal(2);
        if (this.player.mp < this.player.maxMp) this.player.restoreMp(1);
      } else if (curBiome?.key === 'star_library') {
        if (this.player.mp < this.player.maxMp) this.player.restoreMp(2);
      }
    }

    // Daño por veneno de la bolita de popó del Mono Travieso
    if (!this.gameState.rescued && this.player.tickPoison) {
      const poison = this.player.tickPoison(dt);
      if (poison.status === 'tick') {
        this.hud.setLog(
          `🤢 El veneno apestoso baja <strong>-${poison.dmg} HP</strong> a Susana (quedan ${Math.max(1, Math.ceil(poison.remaining))}s).`
        );
      } else if (poison.status === 'cured') {
        this.hud.showToast('✨ Se pasó el efecto apestoso. ¡Susana vuelve a moverse ágil!');
      } else if (poison.status === 'faint') {
        this.resetVelocity();
        this.onPoisonFaint?.();
        return false;
      }
    }

    // Reloj de pancita: si pasa mucho tiempo sin comer nada (y aún no terminó la historia), puede desmayarse
    if (!this.gameState.rescued && this.player.tickHunger) {
      const hunger = this.player.tickHunger(dt);
      if (hunger.status === 'rumble') {
        this.audio.playSfx('tummyRumble');
        this.hud.showToast('😿 A Susana le gruñe la pancita… ¡come algo pronto!');
        this.hud.setLog('😿 <em>Grrrr…</em> Hace rato que Susana no come nada. Abre tu <strong>Mochila [B]</strong> o busca un <strong>fogón 🍳</strong>.');
      } else if (hunger.status === 'dizzy') {
        this.audio.playSfx('tummyRumble');
        this.hud.showToast('😵‍💫 ¡Susana se marea de hambre! Come algo antes de desmayarte.');
        this.hud.setLog('😵‍💫 ¡A Susana le empieza a dar un bajón por no comer! Come cualquier platillo pronto.');
      } else if (hunger.status === 'faint') {
        this.resetVelocity();
        this.onHungerFaint?.();
        return false;
      }
    }

    this.checkProximity();
    this.hud.updateCompass(this.player.getCompass());

    if (curBiome && curBiome.key !== this.lastBiomeKey) {
      const hadPrev = this.lastBiomeKey !== null;
      const isNewZone = !this.discoveredBiomes.has(curBiome.key);
      this.lastBiomeKey = curBiome.key;
      this.discoveredBiomes.add(curBiome.key);
      this.hud.updateStageLabel(
        `Mapa ${this.world.levelNumber}/${this.world.totalLevels} · ${curBiome.label}`,
        curBiome.effect
      );
      if (hadPrev) {
        if (isNewZone) {
          this.audio.playSfx('discovery');
          this.hud.showAreaBanner?.({
            eyebrow: `✦ ZONA DESCUBIERTA · REINO ${this.world.levelNumber}/${this.world.totalLevels} ✦`,
            title: curBiome.label,
            subtitle: curBiome.effect || '',
          });
        } else {
          this.hud.showToast(`🗺️ ${curBiome.label} · ${curBiome.effect || ''}`);
        }
      }
    }

    return moving;
  }

  checkProximity() {
    const { encounterEnemy, ambush, interactable } = this.world.findNearby(
      this.player.x,
      this.player.z,
      this.gameState.rescued,
      this.player
    );

    if (encounterEnemy) {
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      this.onStartCombat(encounterEnemy, { ambush: Boolean(ambush) });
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
      this.hud.showToast('🐾 Acércate un poquito más para alcanzarlo.');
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
      const curBiome = this.world.getBiomeAt(this.player.x, this.player.z)?.key;
      let warmthNote = '';
      if (curBiome === 'ember_crypt') {
        this.player.brazierWarmthBonus = Math.min(9, (this.player.brazierWarmthBonus || 0) + 3);
        warmthNote = ' · 🔥 +3 ATQ en este mapa';
      }
      const leveled = this.player.gainXp(6);
      this.audio.playSfx('sizzle');
      this.onAutoSave?.();
      this.hud.showToast(
        leveled
          ? `🕯️ ¡Brasero encendido y subiste a Nivel ${this.player.level}!`
          : `🕯️ ¡Brasero Lunar encendido! (+10 HP, +6 XP${warmthNote})`
      );
      this.hud.setLog(
        `🕯️ Una llama mágica ilumina el pasillo y reconforta a Susana${warmthNote}.`
      );
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      if (leveled) this.onLevelUp?.();
      return;
    }

    if (obj.type === 'spice') {
      this.world.markObjectRemoved(obj.id);
      const count = this.player.addSpice(1);
      this.onAutoSave?.();
      this.hud.setLog(
        `✨ Recogiste <strong>${obj.name}</strong>. Al cocinar con especias crearás platillos <strong>Dorados ✨</strong> (+35% curación, purifica silencio y +14% Vínculo).`
      );
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      this.onItemGet?.({
        badge: '✦ ¡ESPECIA MÁGICA OBTENIDA! ✦',
        icon: '✨',
        title: obj.name || 'Especia Lunar',
        desc: 'Un condimento encantado que brilla bajo la luna. Se usará automáticamente la próxima vez que cocines.',
        effect: `✨ Tienes ${count} · Crea platillos Dorados (+35% curación y +14% Vínculo)`,
      });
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
      if (leveled) this.onLevelUp?.();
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
      this.onAutoSave?.();
      const lifeText = res.gainedLife ? `+1 ❤️ Vida (${res.lives}/${res.maxLives}), ` : '';
      this.hud.setLog(
        `💖 Abriste el <strong>Cofre Secreto Rúnico</strong>: ${res.gainedLife ? 'recuperaste <strong>+1 ❤️ Vida</strong>, ' : ''}+10 HP Máx, +3 ATQ y +2 PP a todos tus ataques.`
      );
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      this.onItemGet?.({
        badge: '✦ ¡TESORO SECRETO DESCUBIERTO! ✦',
        icon: '💖',
        title: 'Cofre Secreto Rúnico',
        desc: 'Rompiste el sello antiguo de las piedras rúnicas y despertaste una bendición escondida del corazón.',
        effect: `${lifeText}+10 HP Máx · +3 ATQ · +2 PP a todo`,
      });
      return;
    }

    if (obj.type === 'cook') {
      this.onStartCooking(obj.recipe);
    } else if (obj.type === 'special_oven') {
      this.resetVelocity();
      this.onSpecialOvenEvent?.(obj);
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
      this.onAutoSave?.();
      this.hud.setLog(
        '🎒 ¡Susana equipó la <strong>Mochila Aventurera</strong>! Tu capacidad de comida subió de 2 a <strong>10 porciones</strong>.'
      );
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      this.onItemGet?.({
        badge: '✦ ¡EQUIPO ESPECIAL OBTENIDO! ✦',
        icon: '🎒',
        title: 'Mochila Aventurera',
        desc: 'Una mochila acolchada y ligera perfecta para llevar tus platillos favoritos a través de los 10 reinos.',
        effect: '🎒 Capacidad de comida aumentada de 2 a 10 porciones',
      });
    } else if (obj.type === 'ak47') {
      this.world.markObjectRemoved(obj.id);
      this.player.grantAk47();
      this.onAutoSave?.();
      this.hud.setLog(
        '🔫 ¡Susana encontró una <strong>AK-47 Legendaria</strong>! Solo tiene <strong>3 usos</strong> en combate… ¡guárdalos para un enemigo difícil!'
      );
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      this.onItemGet?.({
        badge: '✦ ¡HALLAZGO ULTRA RARO! ✦',
        icon: '🔫',
        title: 'AK-47 de Susana',
        desc: 'Nadie sabe cómo apareció esto en medio de los reinos encantados… pero Susana la empuña con absoluta seriedad felina.',
        effect: '🔫 Solo 3 disparos en combate · Ráfaga de 310% ATQ que ignora defensa',
        buttonLabel: '🔫 ¡A la mochila!',
      });
    } else if (obj.type === 'chest') {
      this.world.markObjectRemoved(obj.id);
      this.player.grantRelic(obj.reward);
      this.onAutoSave?.();
      this.hud.setLog(`Abriste un cofre y obtuviste: <strong>${obj.label}</strong>.`);
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);

      const relicCatalog = {
        key: {
          badge: '✦ ¡OBJETO CLAVE OBTENIDO! ✦',
          icon: '🔑',
          title: this.world.isFinalLevel ? 'Llave de la Confianza' : `Llave del Reino ${this.world.levelNumber}`,
          desc: 'Su brillo cálido resuena con la puerta sellada al sureste del laberinto.',
          effect: '🚪 Ahora puedes abrir la Puerta del Reino',
        },
        bow: {
          badge: '✦ ¡RELIQUIA OBTENIDA! ✦',
          icon: '🎀',
          title: 'Moño de Promesa',
          desc: 'Un lazo rosado tejido con promesas sinceras que protege a Susana de las sombras.',
          effect: '🛡️ +5 Defensa permanente',
        },
        thread: {
          badge: '✦ ¡RELIQUIA OBTENIDA! ✦',
          icon: '🧵',
          title: 'Hilo Rojo del Corazón',
          desc: 'Un hilo luminoso que vibra hacia tu Gatote y fortalece cada paso y ataque.',
          effect: '⚔️ +6 Valentía (ATQ) permanente',
        },
        elixir: {
          badge: '✦ ¡TESORO OBTENIDO! ✦',
          icon: '🧪',
          title: 'Elixir de Luz Lunar',
          desc: 'Esencia destellante que renueva el vigor de Susana al instante.',
          effect: '💗 +15 HP Máx · ⚔️ +4 ATQ',
        },
        charm: {
          badge: '✦ ¡AMULETO OBTENIDO! ✦',
          icon: '🔮',
          title: 'Amuleto de Serenidad',
          desc: 'Guarda la calma de las noches estrelladas para resistir los golpes más duros.',
          effect: '💗 +20 HP Máx · 🛡️ +4 DEF',
        },
        blessing: {
          badge: '✦ ¡BENDICIÓN OBTENIDA! ✦',
          icon: '🌟',
          title: 'Bendición del Santuario',
          desc: 'Una luz tibia te envuelve por completo y llena tus energías para la batalla final.',
          effect: '💗 +25 HP · ⚔️ +6 ATQ · 🛡️ +4 DEF · Restaura todo',
        },
      };
      const meta = relicCatalog[obj.reward] || {
        badge: '✦ ¡TESORO OBTENIDO! ✦',
        icon: '🎁',
        title: obj.label,
        desc: 'Un hallazgo precioso guardado dentro de un cofre antiguo.',
        effect: '',
      };
      this.onItemGet?.(meta);
    } else if (obj.type === 'letter') {
      this.world.markObjectRemoved(obj.id);
      const count = this.player.addLetter(obj.text);
      this.onAutoSave?.();
      this.hud.setLog(`💌 <em>Cartita del Gatote:</em> ${obj.text}`);
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      this.onItemGet?.({
        badge: `✦ CARTITA DEL CORAZÓN #${count}/${this.world.totalLevels} ✦`,
        icon: '💌',
        title: 'Recuerdo del Gatote',
        desc: `<em>${obj.text}</em>`,
        effect: '📖 Guardada en tu Diario de Cartitas [J]',
        buttonLabel: '💖 Guardar en el diario',
      });
    } else if (obj.type === 'litterbox') {
      const res = this.player.useLitterbox();
      this.audio.playSfx('litterRelief');
      this.onLitterboxFx?.(obj.wx, obj.wz);
      this.onAutoSave?.();
      if (res.wasConstipated) {
        this.hud.showToast('🪣✨ ¡Qué alivio! Se quitó el estreñimiento y recuperaste tu velocidad (+10 HP, +6 MP).');
        this.hud.setLog('🪣 Susana usó el <strong>Arenero</strong> y se siente ligerita de nuevo. ¡Ya puede correr normal!');
      } else if (res.hadAny) {
        this.hud.showToast('🪣✨ ¡Arenero usado! Estreñimiento en 0% (+10 HP, +6 MP).');
        this.hud.setLog('🪣 Susana pasó por el <strong>Arenero</strong> a tiempo para prevenir el estreñimiento.');
      } else {
        this.hud.showToast('🪣 Arenero limpiecito. Susana ya se sentía bien (+10 HP, +6 MP).');
        this.hud.setLog('🪣 Susana revisó el <strong>Arenero</strong> del mapa por si lo necesita después.');
      }
    } else if (obj.type === 'equipment' && !obj.collected) {
      const res = this.player.acquireEquipment(obj.itemId, { autoEquip: true });
      this.world.markObjectRemoved(obj.id);
      this.audio.playSfx('chest');
      this.onAutoSave?.();
      this.nearbyInteractable = null;
      this.hud.setInteractPrompt(null, this.player.hasKey);
      const item = res?.item || EQUIPMENT_CATALOG[obj.itemId];
      if (item) {
        const rm = RARITY_META[item.rarity] || RARITY_META.common;
        const statsStr = formatEquipmentStats(item);
        this.hud.setLog(
          `¡Susana encontró <strong>[${rm.label}] ${item.name}</strong> (${statsStr})! Visible en 3D.`
        );
        this.onItemGet?.({
          badge: `EQUIPO · ${rm.label.toUpperCase()}`,
          icon: item.slot === 'weapon' ? '⚔️' : item.slot === 'armor' ? '🛡️' : '👑',
          title: item.name,
          desc: item.desc,
          effect: `[${rm.label}] ${statsStr} · ${res?.equippedNow ? 'Equipado en 3D' : 'En tu colección'}`,
          buttonLabel: 'Equipar',
        });
      }
    } else if (obj.type === 'merchant_cat') {
      this.resetVelocity();
      this.onMerchantCatEvent?.(obj);
    } else if (obj.type === 'scammer_cat' && !obj.resolved && !obj.fleeing) {
      this.resetVelocity();
      this.onScammerCatEvent?.(obj);
    } else if (obj.type === 'addict_cat' && !obj.resolved) {
      this.resetVelocity();
      this.onAddictCatEvent?.(obj);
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

    const sonar = this.world.triggerMeowSonar(this.player.x, this.player.z);
    this.onMeowFx?.(sonar);

    if (sonar.resonatedCrystals.length > 0) {
      this.player.restoreMp(8 * sonar.resonatedCrystals.length);
      this.player.restorePp(sonar.resonatedCrystals.length);
      this.audio.playSfx('magic');
      this.hud.showToast(`💎 ¡Eco de Amatista resonó ${sonar.resonatedCrystals.length} cristal(es) a distancia!`);
    }

    if (this.gameState.rescued) {
      this.hud.setLog('¡Miau! Tu Gatote Negro ronronea feliz a tu lado.');
      return;
    }

    const dir = this.world.getDirectionToSadCat(this.player.x, this.player.z);
    setTimeout(() => this.audio.playSfx('meowSad'), 450);

    const extras = [];
    if (sonar.revealedCount > 0) extras.push(`🗺️ ${sonar.revealedCount} tesoros revelados`);
    if (sonar.distractedCount > 0) extras.push(`❓ ${sonar.distractedCount} rival(es) distraídos`);
    const extraStr = extras.length > 0 ? ` (${extras.join(' · ')})` : '';

    if (this.world.isFinalLevel) {
      this.hud.setLog(
        `¡Miau! Eco Lunar hacia <strong>${dir}</strong>${extraStr}.`
      );
    } else {
      this.hud.setLog(
        `¡Miau! Rastro estelar hacia <strong>${dir}</strong>${extraStr}.`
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
