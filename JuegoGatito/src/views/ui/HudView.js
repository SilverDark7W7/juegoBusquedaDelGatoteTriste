import { SUSANA_PORTRAIT_SVG } from './PortraitsSvg.js';

export class HudView {
  constructor() {
    this.hud = document.getElementById('hud');
    this.toastContainer = document.getElementById('toast-container');
    this.portraitEl = document.getElementById('hud-susana-portrait');

    this.levelEl = document.getElementById('ui-level');
    this.livesEl = document.getElementById('ui-lives');
    this.atkEl = document.getElementById('ui-atk');
    this.defEl = document.getElementById('ui-def');
    this.hpEl = document.getElementById('ui-hp');
    this.maxHpEl = document.getElementById('ui-maxhp');
    this.hpBar = document.getElementById('bar-hp');
    this.mpEl = document.getElementById('ui-mp');
    this.maxMpEl = document.getElementById('ui-maxmp');
    this.mpBar = document.getElementById('bar-mp');
    this.xpEl = document.getElementById('ui-xp');
    this.nextXpEl = document.getElementById('ui-nextxp');
    this.xpBar = document.getElementById('bar-xp');

    this.hungerEl = document.getElementById('ui-hunger');
    this.hungerBar = document.getElementById('bar-hunger');
    this.constipationEl = document.getElementById('ui-constipation');
    this.constipationBar = document.getElementById('bar-constipation');
    this.constipationTag = document.getElementById('ui-constipation-tag');
    this._lastStatusCache = {};

    this.missionEl = document.getElementById('ui-mission');
    this.stageEl = document.getElementById('ui-stage');
    this.biomeEffectEl = document.getElementById('ui-biome-effect');
    this.spiceCountEl = document.getElementById('ui-spices');
    this.bagIconEl = document.getElementById('ui-bag-icon');
    this.foodCountEl = document.getElementById('ui-food-count');
    this.foodCapEl = document.getElementById('ui-food-cap');
    this.recipesEl = document.getElementById('ui-recipes');
    this.lettersEl = document.getElementById('ui-letters');
    this.compassEl = document.getElementById('ui-compass');

    this.iconBag = document.getElementById('icon-bag');
    this.iconKey = document.getElementById('icon-key');
    this.iconBow = document.getElementById('icon-bow');
    this.iconThread = document.getElementById('icon-thread');

    this.interactPrompt = document.getElementById('interact-prompt');
    this.rpgLog = document.getElementById('rpg-log');

    this.btnCamMode = document.getElementById('btn-cam-mode');
    this.btnBackpack = document.getElementById('btn-backpack');
    this.btnPointerLock = document.getElementById('btn-pointer-lock');
    this.btnMusic = document.getElementById('btn-music');
    this.btnSfx = document.getElementById('btn-sfx');
    this.btnBloom = document.getElementById('btn-bloom');
    this.btnQuality = document.getElementById('btn-quality');
    this.btnDash = document.getElementById('btn-dash');
    this.btnStealth = document.getElementById('btn-stealth');
    this.fpsBadge = document.getElementById('hud-fps-badge');

    this.stealthVignette = document.getElementById('stealth-vignette');
    this.poisonVignette = document.getElementById('poison-vignette');
    this.dashFlash = document.getElementById('dash-flash');
    this.areaBanner = document.getElementById('area-discovery-banner');
    this.areaBannerEyebrow = document.getElementById('area-banner-eyebrow');
    this.areaBannerTitle = document.getElementById('area-banner-title');
    this.areaBannerSubtitle = document.getElementById('area-banner-subtitle');
    this._areaBannerTimer = null;

    if (this.portraitEl) {
      this.portraitEl.innerHTML = SUSANA_PORTRAIT_SVG('w-9 h-9');
    }
  }

  setVisible(visible) {
    if (visible) {
      this.hud.classList.remove('hidden');
      this.hud.classList.add('flex');
    } else {
      this.hud.classList.add('hidden');
      this.hud.classList.remove('flex');
    }
  }

  updateStats(player, missionText, stageLabel = null) {
    this.levelEl.textContent = player.level;
    if (this.livesEl) this.livesEl.textContent = player.lives;
    const effAtk = player.getEffectiveAtk ? player.getEffectiveAtk() : player.atk;
    this.atkEl.textContent = effAtk;
    this.defEl.textContent = player.def;

    this.hpEl.textContent = player.hp;
    this.maxHpEl.textContent = player.maxHp;
    this.hpBar.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;

    this.mpEl.textContent = player.mp;
    this.maxMpEl.textContent = player.maxMp;
    this.mpBar.style.width = `${Math.max(0, (player.mp / player.maxMp) * 100)}%`;

    this.xpEl.textContent = player.xp;
    this.nextXpEl.textContent = player.nextXp;
    this.xpBar.style.width = `${Math.min(100, (player.xp / player.nextXp) * 100)}%`;

    if (this.bagIconEl) this.bagIconEl.textContent = player.hasBackpack ? '🎒' : '🧺';
    if (this.foodCountEl) this.foodCountEl.textContent = player.getTotalFoodCount();
    if (this.foodCapEl) this.foodCapEl.textContent = player.getMaxFoodCapacity();
    if (this.btnBackpack) {
      this.btnBackpack.textContent = `${player.hasBackpack ? '🎒' : '🧺'} ${player.getTotalFoodCount()}/${player.getMaxFoodCapacity()}`;
    }

    this.recipesEl.textContent = player.getCookedCount();
    this.lettersEl.textContent = player.letters.length;
    if (this.spiceCountEl) this.spiceCountEl.textContent = player.spices || 0;
    this.updateStatusBars(player);
    this.compassEl.textContent = player.getCompass();
    this.missionEl.textContent = missionText;
    if (this.stageEl && stageLabel) {
      this.stageEl.textContent = stageLabel;
    }

    if (this.iconBag) {
      this.iconBag.className = player.hasBackpack
        ? 'text-sm drop-shadow-[0_0_6px_hotpink]'
        : 'opacity-25 grayscale text-xs';
    }

    this.iconKey.className = player.hasKey
      ? 'text-sm drop-shadow-[0_0_6px_gold]'
      : 'opacity-25 grayscale text-sm';
    this.iconBow.className = player.hasBow
      ? 'text-sm drop-shadow-[0_0_6px_pink]'
      : 'opacity-25 grayscale text-sm';
    this.iconThread.className = player.hasThread
      ? 'text-sm drop-shadow-[0_0_6px_red]'
      : 'opacity-25 grayscale text-sm';
  }

  updateCompass(dir) {
    if (this._lastStatusCache.compass === dir) return;
    this._lastStatusCache.compass = dir;
    if (this.compassEl) this.compassEl.textContent = dir;
  }

  updateStageLabel(label, effectText = null) {
    if (this.stageEl && label) {
      this.stageEl.textContent = label;
    }
    if (this.biomeEffectEl && effectText) {
      this.biomeEffectEl.textContent = effectText;
    }
  }

  updateStatusBars(player) {
    if (!player) return;
    const satiety = player.getSatietyPct ? player.getSatietyPct() : 100;
    const constip = player.getConstipationPct ? player.getConstipationPct() : 0;
    const isConstip = Boolean(player.isConstipated);
    const cache = this._lastStatusCache;

    if (cache.satiety !== satiety) {
      cache.satiety = satiety;
      if (this.hungerEl) this.hungerEl.textContent = `${satiety}%`;
      if (this.hungerBar) {
        this.hungerBar.style.width = `${satiety}%`;
        const hTone = satiety <= 20 ? 0 : satiety <= 45 ? 1 : 2;
        if (cache.hTone !== hTone) {
          cache.hTone = hTone;
          this.hungerBar.style.background =
            hTone === 0
              ? 'linear-gradient(90deg, #e11d48, #fb7185)'
              : hTone === 1
                ? 'linear-gradient(90deg, #f59e0b, #fde047)'
                : 'linear-gradient(90deg, #22c55e, #86efac)';
        }
      }
    }

    if (cache.constip !== constip || cache.isConstip !== isConstip) {
      cache.constip = constip;
      cache.isConstip = isConstip;
      if (this.constipationEl) {
        this.constipationEl.textContent = isConstip ? '¡100%!' : `${constip}%`;
      }
      if (this.constipationBar) {
        this.constipationBar.style.width = `${constip}%`;
        this.constipationBar.style.background = isConstip
          ? 'linear-gradient(90deg, #dc2626, #f97316)'
          : constip >= 65
            ? 'linear-gradient(90deg, #d97706, #fbbf24)'
            : 'linear-gradient(90deg, #a16207, #d9a05b)';
      }
      if (this.constipationTag) {
        this.constipationTag.classList.toggle('hidden', !isConstip);
      }
    }
  }

  updateActionStatus(player) {
    this.updateStatusBars(player);
    const cache = this._lastStatusCache;
    if (this.btnDash) {
      const cd = player.dashCooldown || 0;
      const dashLabel = cd > 0.05 ? `⚡ ${cd.toFixed(1)}s` : '⚡ Dash';
      if (cache.dashLabel !== dashLabel) {
        cache.dashLabel = dashLabel;
        this.btnDash.textContent = dashLabel;
        this.btnDash.classList.toggle('opacity-55', cd > 0.05);
      }
    }
    const crouching = Boolean(player.isCrouching);
    if (cache.crouching !== crouching) {
      cache.crouching = crouching;
      if (this.btnStealth) {
        this.btnStealth.classList.toggle('active', crouching);
        this.btnStealth.textContent = crouching ? '🤫 Sigilo ON' : '🤫 Sigilo';
      }
      if (this.stealthVignette) {
        this.stealthVignette.style.opacity = crouching ? '1' : '0';
      }
    }
    const poisoned = Boolean(player.isPoisoned);
    if (cache.poisoned !== poisoned) {
      cache.poisoned = poisoned;
      if (this.poisonVignette) {
        this.poisonVignette.style.opacity = poisoned ? '1' : '0';
      }
      if (this.hpBar) {
        this.hpBar.style.filter = poisoned ? 'hue-rotate(95deg) saturate(1.4)' : '';
      }
    }
  }

  flashDash() {
    if (!this.dashFlash) return;
    this.dashFlash.style.opacity = '1';
    setTimeout(() => {
      if (this.dashFlash) this.dashFlash.style.opacity = '0';
    }, 180);
  }

  /**
   * Banner cinematográfico grande en la parte superior al descubrir un bioma o reino nuevo.
   */
  showAreaBanner({ eyebrow = '✦ ZONA DESCUBIERTA ✦', title = '', subtitle = '' } = {}) {
    if (!this.areaBanner || !title) return;
    if (this._areaBannerTimer) {
      clearTimeout(this._areaBannerTimer);
      this._areaBannerTimer = null;
    }

    if (this.areaBannerEyebrow) this.areaBannerEyebrow.textContent = eyebrow;
    if (this.areaBannerTitle) this.areaBannerTitle.textContent = title;
    if (this.areaBannerSubtitle) {
      this.areaBannerSubtitle.textContent = subtitle || '';
      this.areaBannerSubtitle.classList.toggle('hidden', !subtitle);
    }

    this.areaBanner.classList.remove('hidden', 'area-banner-anim');
    this.areaBanner.classList.add('flex');
    void this.areaBanner.offsetWidth;
    this.areaBanner.classList.add('area-banner-anim');

    this._areaBannerTimer = setTimeout(() => {
      this.areaBanner.classList.add('hidden');
      this.areaBanner.classList.remove('flex', 'area-banner-anim');
      this._areaBannerTimer = null;
    }, 3250);
  }

  updateCameraButton(thirdPerson) {
    this.btnCamMode.textContent = thirdPerson ? '👁️ 3ª [V]' : '👁️ 1ª [V]';
  }

  updatePointerLockButton(locked) {
    if (this.btnPointerLock) {
      this.btnPointerLock.textContent = locked ? '🔓 Salir' : '🖱️ Ratón';
    }
  }

  updateAudioButtons({ musicOn, sfxOn }) {
    if (typeof musicOn === 'boolean' && this.btnMusic) {
      this.btnMusic.textContent = musicOn ? '🎵' : '🔇';
    }
    if (typeof sfxOn === 'boolean' && this.btnSfx) {
      this.btnSfx.textContent = sfxOn ? '🔊' : '🔈';
    }
  }

  updateGraphicsButtons({ quality, bloom }) {
    if (this.btnQuality && quality) {
      const labels = { high: '⚡ Alto', medium: '⚡ Medio', low: '⚡ Ligero' };
      this.btnQuality.textContent = labels[quality] || '⚡ Alto';
    }
    if (this.btnBloom && typeof bloom === 'boolean') {
      this.btnBloom.classList.toggle('opacity-45', !bloom);
    }
  }

  updateFpsBadge(fps, visible) {
    if (!this.fpsBadge) return;
    this.fpsBadge.classList.toggle('hidden', !visible);
    if (visible) {
      this.fpsBadge.textContent = `${fps} FPS`;
      this.fpsBadge.className = `fixed bottom-2 left-2 z-40 pointer-events-none px-2 py-0.5 rounded-lg bg-[#0d071c]/85 border text-[10px] font-mono font-bold tabular-nums shadow ${
        fps >= 45
          ? 'border-emerald-300/45 text-emerald-200'
          : fps >= 28
            ? 'border-amber-300/55 text-amber-200'
            : 'border-rose-400/65 text-rose-200'
      }`;
    }
  }

  showAchievementToast(achievement) {
    if (!achievement) return;
    this.showToast(
      `🏆 <span class="text-yellow-300">¡LOGRO DESBLOQUEADO!</span> ${achievement.emoji} <strong>${achievement.title}</strong>`
    );
  }

  setInteractPrompt(interactable, hasKey) {
    const cache = this._lastStatusCache;
    if (!interactable) {
      if (cache.promptKey !== null) {
        cache.promptKey = null;
        this.interactPrompt.classList.add('hidden');
      }
      return;
    }

    const promptKey = `${interactable.id || interactable.type}:${Boolean(hasKey)}:${Boolean(interactable.sealed)}`;
    if (cache.promptKey === promptKey) return;
    cache.promptKey = promptKey;

    const labels = {
      cook: `🔥 [E] Cocinar en el fogón: ${interactable.title}`,
      chest: '🎁 [E] Abrir cofre del tesoro',
      secret_chest: interactable.sealed
        ? '🔒 Cofre Secreto Rúnico · Activa las Piedras Rúnicas 🪨 para romper el sello'
        : '💖 [E] Abrir el Cofre Secreto Rúnico (+1 ❤️ Vida y bendición)',
      backpack: '🎒 [E] Equipar Mochila Aventurera (guarda hasta 10 platillos)',
      ak47: '🔫 [E] Recoger hallazgo ultra raro: AK-47 de Susana (3 usos)',
      crystal: '🔮 [E] Tocar Cristal de Eco Lunar (+8 MP, +1 PP y despeja el mapa)',
      brazier: '🕯️ [E] Encender Brasero Lunar (ilumina el sendero, +10 HP y +6 XP)',
      rune_switch: '🪨 [E] Presionar Piedra Rúnica (despierta secretos del mapa)',
      letter: '💌 [E] Leer Cartita del Corazón',
      spice: `✨ [E] Recoger Especia Mágica: ${interactable.name || 'Sazón Lunar'}`,
      fountain: '⛲ [E] Beber de la Fuente de los Buenos Recuerdos (restaura todo)',
      litterbox: '🪣 [E] Usar Arenero (alivia el estreñimiento y recupera tu agilidad)',
      scammer_cat: '🕶️ [E] Hablar con el Gato Estafador (¿una oferta sospechosa?)',
      addict_cat: '😵‍💫 [E] Acercarte al Gato Mareado (¡cuidado con sus maullidos!)',
      portal: `🌀 [E] Cruzar el Portal Estelar al Reino ${interactable.nextLevelNumber}/15`,
      door: hasKey
        ? interactable.isFinalLevel
          ? '🔑 [E] Abrir la Puerta del Santuario'
          : '🔑 [E] Abrir la Puerta del Reino'
        : interactable.isFinalLevel
          ? '🔒 Puerta del Santuario · Necesitas la Llave de la Confianza 🔑'
          : '🔒 Puerta sellada · Busca la Llave del Reino en un cofre 🔑',
      sadcat: '🖤💖 [E] Abrazar a tu Gatote Negro',
    };

    this.interactPrompt.textContent = labels[interactable.type] || '✨ [E] Interactuar';
    this.interactPrompt.classList.remove('hidden');
  }

  setLog(html) {
    this.rpgLog.innerHTML = html;
  }

  showToast(html) {
    const el = document.createElement('div');
    el.className =
      'glass-panel px-4 py-2 text-xs sm:text-sm font-bold text-amber-100 text-center toast-anim';
    el.innerHTML = html;
    this.toastContainer.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }
}
