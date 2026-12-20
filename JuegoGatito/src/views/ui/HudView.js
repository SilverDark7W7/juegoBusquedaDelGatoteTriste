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
    this.btnDash = document.getElementById('btn-dash');
    this.btnStealth = document.getElementById('btn-stealth');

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
    this.compassEl.textContent = dir;
  }

  updateStageLabel(label, effectText = null) {
    if (this.stageEl && label) {
      this.stageEl.textContent = label;
    }
    if (this.biomeEffectEl && effectText) {
      this.biomeEffectEl.textContent = effectText;
    }
  }

  updateActionStatus(player) {
    if (this.btnDash) {
      const cd = player.dashCooldown || 0;
      if (cd > 0.05) {
        this.btnDash.textContent = `⚡ ${cd.toFixed(1)}s`;
        this.btnDash.classList.add('opacity-55');
      } else {
        this.btnDash.textContent = '⚡ Dash';
        this.btnDash.classList.remove('opacity-55');
      }
    }
    if (this.btnStealth) {
      const active = Boolean(player.isCrouching);
      this.btnStealth.classList.toggle('active', active);
      this.btnStealth.textContent = active ? '🤫 Sigilo ON' : '🤫 Sigilo';
    }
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
    if (typeof musicOn === 'boolean') {
      this.btnMusic.textContent = musicOn ? '🎵' : '🔇';
    }
    if (typeof sfxOn === 'boolean') {
      this.btnSfx.textContent = sfxOn ? '🔊' : '🔈';
    }
  }

  setInteractPrompt(interactable, hasKey) {
    if (!interactable) {
      this.interactPrompt.classList.add('hidden');
      return;
    }

    const labels = {
      cook: `🔥 [E] o clic 3D para cocinar: ${interactable.title}`,
      chest: '🎁 [E] / Clic 3D para abrir cofre',
      secret_chest: interactable.sealed
        ? '🔒 Cofre Secreto Rúnico (presiona los Botones Rúnicos 🪨 para romper el sello)'
        : '💖 [E] / Clic 3D para abrir el Cofre Secreto Rúnico (+1 ❤️ Vida y poder)',
      backpack: '🎒 [E] / Clic 3D para recoger la Mochila (lleva hasta 10 comidas)',
      crystal: '🔮 [E] / Clic 3D en el Cristal Lunar (+8 MP, +1 PP, revela mapa)',
      brazier: '🕯️ [E] / Clic 3D para encender Brasero Lunar (+10 HP, +6 XP)',
      rune_switch: '🪨 [E] / Clic 3D para presionar Botón Rúnico (revela Llave)',
      letter: '💌 [E] / Clic 3D para leer Cartita del Corazón',
      spice: `✨ [E] / Clic 3D para recoger Especia: ${interactable.name || 'Especia Mágica'}`,
      fountain: '⛲ [E] / Tocar para beber de la Fuente',
      portal: `🌀 [E] / Clic 3D para avanzar al Nivel ${interactable.nextLevelNumber}/10`,
      door: hasKey
        ? interactable.isFinalLevel
          ? '🔑 [E] / Tocar para abrir la Puerta del Santuario'
          : '🔑 [E] / Tocar para abrir la Puerta del Nivel'
        : interactable.isFinalLevel
          ? '🔒 Puerta del Santuario (Necesitas la Llave de la Confianza)'
          : '🔒 Puerta sellada (Busca la Llave del Nivel en un cofre)',
      sadcat: '🖤💖 [E] / Tocar para abrazar a tu Gatote Negro',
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
