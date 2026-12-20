import { SUSANA_PORTRAIT_SVG } from './PortraitsSvg.js';
import { iconTag, refreshGameIcons } from './GameIcons.js';
import { RECIPE_KEYS } from '../../data/recipesData.js';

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
    this.recipesTotalEl = document.getElementById('ui-recipes-total');
    if (this.recipesTotalEl) this.recipesTotalEl.textContent = String(RECIPE_KEYS.length);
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
    this.effectsRailEl = document.getElementById('hud-effects-rail');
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
    const effDef = player.getEffectiveDef ? player.getEffectiveDef() : player.def;
    this.atkEl.textContent = effAtk;
    this.defEl.textContent = effDef;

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
      this.btnBackpack.innerHTML = `${iconTag('backpack', 'w-3.5 h-3.5 text-pink-300')}<span>${player.getTotalFoodCount()}/${player.getMaxFoodCapacity()}</span>`;
      refreshGameIcons(this.btnBackpack);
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
      const dashLabel = cd > 0.05 ? `${cd.toFixed(1)}s` : 'Dash';
      if (cache.dashLabel !== dashLabel) {
        cache.dashLabel = dashLabel;
        this.btnDash.innerHTML = `${iconTag('zap', 'w-3.5 h-3.5 text-cyan-300')}<span>${dashLabel}</span>`;
        this.btnDash.classList.toggle('opacity-55', cd > 0.05);
        refreshGameIcons(this.btnDash);
      }
    }
    const crouching = Boolean(player.isCrouching);
    if (cache.crouching !== crouching) {
      cache.crouching = crouching;
      if (this.btnStealth) {
        this.btnStealth.classList.toggle('active', crouching);
        this.btnStealth.innerHTML = `${iconTag('eye-off', 'w-3.5 h-3.5 text-purple-200')}<span>${crouching ? 'Sigilo ON' : 'Sigilo'}</span>`;
        refreshGameIcons(this.btnStealth);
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
    this.updateEffectsRail(player);
  }

  updateEffectsRail(player) {
    if (!this.effectsRailEl || !player) return;
    const pills = [];
    if (player.isCrouching) {
      pills.push({ icon: 'eye-off', label: 'Sigilo', cls: 'hud-effect-buff', title: 'Sigilo felino activo' });
    }
    if ((player.dashActiveTimer || 0) > 0) {
      pills.push({ icon: 'zap', label: 'Dash', cls: 'hud-effect-buff', title: 'Esquiva activa' });
    }
    if (player.equipped?.weapon) {
      pills.push({ icon: 'swords', label: 'Arma', cls: 'hud-effect-buff', title: 'Arma equipada' });
    }
    if (player.equipped?.armor) {
      pills.push({ icon: 'shield', label: 'Armad.', cls: 'hud-effect-buff', title: 'Armadura equipada' });
    }
    if (player.equipped?.accessory) {
      pills.push({ icon: 'crown', label: 'Acces.', cls: 'hud-effect-buff', title: 'Accesorio equipado' });
    }
    if ((player.ak47Ammo || 0) > 0) {
      pills.push({ icon: 'crosshair', label: `AK x${player.ak47Ammo}`, cls: 'hud-effect-buff', title: 'Munición AK-47' });
    }
    if (player.isPoisoned) {
      const sec = Math.max(1, Math.ceil(player.poisonTimer || 1));
      pills.push({ icon: 'skull', label: `${sec}s`, cls: 'hud-effect-debuff animate-pulse', title: 'Envenenada y lenta' });
    }
    if (player.isConstipated) {
      pills.push({ icon: 'alert-triangle', label: '-50% vel', cls: 'hud-effect-debuff animate-pulse', title: 'Estreñida · Busca un Arenero' });
    }
    const satiety = player.getSatietyPct ? player.getSatietyPct() : 100;
    if (satiety <= 30) {
      pills.push({ icon: 'utensils', label: `${satiety}%`, cls: 'hud-effect-warn animate-pulse', title: 'Hambre crítica' });
    }

    const sig = pills.map((p) => `${p.icon}:${p.label}:${p.cls}`).join('|');
    if (this._lastStatusCache.effectsSig === sig) return;
    this._lastStatusCache.effectsSig = sig;

    this.effectsRailEl.innerHTML = pills
      .map(
        (p) =>
          `<div class="hud-effect-pill ${p.cls}" title="${p.title}">${iconTag(p.icon, 'w-3 h-3')}<span>${p.label}</span></div>`
      )
      .join('');
    refreshGameIcons(this.effectsRailEl);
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
    if (!this.btnCamMode) return;
    this.btnCamMode.innerHTML = `${iconTag('eye', 'w-3.5 h-3.5')}<span>${thirdPerson ? '3ª [V]' : '1ª [V]'}</span>`;
    refreshGameIcons(this.btnCamMode);
  }

  updatePointerLockButton(locked) {
    if (this.btnPointerLock) {
      this.btnPointerLock.innerHTML = `${iconTag('mouse-pointer-2', 'w-3.5 h-3.5')}<span>${locked ? 'Salir' : 'Ratón'}</span>`;
      refreshGameIcons(this.btnPointerLock);
    }
  }

  updateAudioButtons({ musicOn, sfxOn }) {
    if (typeof musicOn === 'boolean' && this.btnMusic) {
      this.btnMusic.innerHTML = iconTag(musicOn ? 'music' : 'volume-x', 'w-3.5 h-3.5');
      this.btnMusic.classList.toggle('opacity-45', !musicOn);
      refreshGameIcons(this.btnMusic);
    }
    if (typeof sfxOn === 'boolean' && this.btnSfx) {
      this.btnSfx.innerHTML = iconTag(sfxOn ? 'volume-2' : 'volume-x', 'w-3.5 h-3.5');
      this.btnSfx.classList.toggle('opacity-45', !sfxOn);
      refreshGameIcons(this.btnSfx);
    }
  }

  updateGraphicsButtons({ quality, bloom }) {
    if (this.btnQuality && quality) {
      const labels = { high: 'Alto', medium: 'Medio', low: 'Ligero' };
      this.btnQuality.innerHTML = `${iconTag('zap', 'w-3 h-3 text-amber-300')}<span>${labels[quality] || 'Alto'}</span>`;
      refreshGameIcons(this.btnQuality);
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
      special_oven: '🔥📜 [E] Horno Especial de Recetas (cocina tus recetas compradas)',
      chest: '🎁 [E] Abrir cofre del tesoro',
      secret_chest: interactable.sealed
        ? '🔒 Cofre Secreto Rúnico · Activa las Piedras Rúnicas 🪨 para romper el sello'
        : '💖 [E] Abrir el Cofre Secreto Rúnico (+1 ❤️ Vida y bendición)',
      backpack: '🎒 [E] Equipar Mochila Aventurera (guarda hasta 10 platillos)',
      ak47: '🔫 [E] Recoger hallazgo ultra raro: AK-47 de Susana (3 usos)',
      equipment: `${interactable.emoji || '⚔️'} [E] Equipar hallazgo: ${interactable.name || 'Equipo'}`,
      merchant_cat: '🛒 [E] Comerciar con el Gato Mercader Ambulante (paga con comida)',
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
