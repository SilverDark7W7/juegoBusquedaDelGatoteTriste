import { RECIPES_DATA, RECIPE_KEYS } from '../../data/recipesData.js';
import { MOVE_KEYS, MOVES_DATA, PERKS_DATA } from '../../models/PlayerModel.js';
import { REUNION_COVER_SVG, START_COVER_SVG, SUSANA_PORTRAIT_SVG } from './PortraitsSvg.js';

export class ModalsView {
  constructor() {
    this.startScreen = document.getElementById('start-screen');
    this.startIllustration = document.getElementById('start-illustration');

    this.cookbookModal = document.getElementById('cookbook-modal');
    this.cookbookList = document.getElementById('cookbook-list');

    this.journalModal = document.getElementById('journal-modal');
    this.journalList = document.getElementById('journal-list');

    this.mapModal = document.getElementById('map-modal');
    this.bigMapCanvas = document.getElementById('big-map-canvas');
    this.bigMapTitle = document.getElementById('big-map-title');
    this.bigMapMeta = document.getElementById('big-map-meta');

    this.statsModal = document.getElementById('stats-modal');
    this.statsContent = document.getElementById('stats-modal-content');

    this.backpackModal = document.getElementById('backpack-modal');
    this.backpackTitle = document.getElementById('backpack-modal-title');
    this.backpackContent = document.getElementById('backpack-modal-content');

    this.storyModal = document.getElementById('story-modal');
    this.storyBadge = document.getElementById('story-badge');
    this.storyEmblem = document.getElementById('story-emblem');
    this.storyTitle = document.getElementById('story-title');
    this.storySubtitle = document.getElementById('story-subtitle');
    this.storyLines = document.getElementById('story-lines');
    this.storyMeta = document.getElementById('story-meta');
    this.btnStoryContinue = document.getElementById('btn-story-continue');

    this.portalWarpOverlay = document.getElementById('portal-warp-overlay');
    this.portalWarpEyebrow = document.getElementById('portal-warp-eyebrow');
    this.portalWarpTitle = document.getElementById('portal-warp-title');

    this.perkModal = document.getElementById('perk-modal');
    this.perkLevelCrest = document.getElementById('perk-level-crest');
    this.perkTitle = document.getElementById('perk-modal-title');
    this.perkSubtitle = document.getElementById('perk-modal-subtitle');
    this.perkStatsStrip = document.getElementById('perk-stats-strip');
    this.perkEvolveBanner = document.getElementById('perk-evolve-banner');
    this.perkGrid = document.getElementById('perk-choices-grid');

    this.controlsModal = document.getElementById('controls-modal');
    this.itemGetModal = document.getElementById('item-get-modal');
    this.itemGetBadge = document.getElementById('item-get-badge');
    this.itemGetIconWrap = document.getElementById('item-get-icon-wrap');
    this.itemGetIcon = document.getElementById('item-get-icon');
    this.itemGetTitle = document.getElementById('item-get-title');
    this.itemGetDesc = document.getElementById('item-get-desc');
    this.itemGetEffect = document.getElementById('item-get-effect');
    this.btnItemGetOk = document.getElementById('btn-item-get-ok');
    this._itemGetCleanup = null;

    this.reunionModal = document.getElementById('reunion-modal');
    this.reunionIllustration = document.getElementById('reunion-illustration');
    this.reunionDialogue = document.getElementById('reunion-dialogue');
    this.reunionStats = document.getElementById('reunion-stats');

    this.defeatModal = document.getElementById('defeat-modal');
    this.defeatIcon = document.getElementById('defeat-icon');
    this.defeatTitle = document.getElementById('defeat-title');
    this.defeatDesc = document.getElementById('defeat-desc');
    this.btnReviveLife = document.getElementById('btn-revive-life');
    this.btnRetryLoad = document.getElementById('btn-retry-load');
    this.saveResumeBox = document.getElementById('save-resume-box');
    this.saveSummaryText = document.getElementById('save-summary-text');
    this.btnStart = document.getElementById('btn-start');

    if (this.startIllustration) this.startIllustration.innerHTML = START_COVER_SVG;
    if (this.reunionIllustration) this.reunionIllustration.innerHTML = REUNION_COVER_SVG;
  }

  get isBigMapOpen() {
    return this.mapModal && !this.mapModal.classList.contains('hidden');
  }

  renderSaveSummary(summary) {
    if (!this.saveResumeBox || !this.btnStart) return;
    if (!summary) {
      this.saveResumeBox.classList.add('hidden');
      this.btnStart.classList.remove('hidden');
      return;
    }

    const timeStr = new Date(summary.savedAt).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    this.saveSummaryText.innerHTML = `💾 <strong>Partida guardada (${timeStr}):</strong> Mapa ${summary.stageNumber || 1}/10 · ❤️ ${summary.lives ?? 7}/7 · Nv.${summary.level} · ${summary.hasBackpack ? '🎒 Mochila' : '🧺 Sin mochila'} · 🍳 ${summary.cookedCount}/4`;
    this.saveResumeBox.classList.remove('hidden');
    this.btnStart.classList.add('hidden');
  }

  hideStartScreen() {
    this.startScreen.classList.add('hidden');
  }

  toggleBigMap(world, player, gameState, minimapView) {
    if (!this.mapModal) return;
    if (!this.mapModal.classList.contains('hidden')) {
      this.mapModal.classList.add('hidden');
      this.mapModal.classList.remove('flex');
      return;
    }

    this.closeOverlays();
    this.syncBigMap(world, player, gameState, minimapView);
    this.mapModal.classList.remove('hidden');
    this.mapModal.classList.add('flex');
  }

  syncBigMap(world, player, gameState, minimapView) {
    if (!this.bigMapCanvas) return;
    minimapView.renderToCanvas(this.bigMapCanvas, { world, player, gameState });
    const enemiesLeft = world.objects.filter((o) => o.type === 'enemy' && !o.defeated).length;
    if (this.bigMapTitle) {
      this.bigMapTitle.textContent = `🗺️ Mapa ${world.levelNumber}/${world.totalLevels} · ${world.levelName}`;
    }
    if (this.bigMapMeta) {
      this.bigMapMeta.textContent = `${world.size}×${world.size} · Explorado ${world.getExploredPercentage()}% · Enemigos restantes: ${enemiesLeft}`;
    }
  }

  toggleStats(player, world, onEatFood) {
    if (!this.statsModal) return;
    if (!this.statsModal.classList.contains('hidden')) {
      this.statsModal.classList.add('hidden');
      this.statsModal.classList.remove('flex');
      return;
    }

    this.closeOverlays();
    this.renderStatsContent(player, world, onEatFood);
    this.statsModal.classList.remove('hidden');
    this.statsModal.classList.add('flex');
  }

  renderStatsContent(player, world, onEatFood) {
    if (!this.statsContent) return;
    const hearts = '❤️'.repeat(player.lives) + '🖤'.repeat(Math.max(0, player.maxLives - player.lives));
    const cap = player.getMaxFoodCapacity();
    const totalFood = player.getTotalFoodCount();

    const movesHtml = MOVE_KEYS.map((k) => {
      const m = player.getMoveInfo ? player.getMoveInfo(k) : MOVES_DATA[k];
      const cur = player.pp[k] ?? 0;
      const pct = Math.round((cur / m.maxPp) * 100);
      const statLine =
        m.category === 'heal'
          ? `💚 Cura ${m.healPct ?? 45}% HP · 🎯 ${m.accuracy ?? 100}%`
          : `💥 ${m.powerPct ?? 100}% ATQ (~${Math.round((player.atk * (m.powerPct ?? 100)) / 100)}) · 🎯 ${m.accuracy ?? 100}%`;
      return `<div class="bg-black/35 rounded-lg p-1.5 border ${m.evolved ? 'border-amber-400/55' : 'border-purple-400/25'}">
        <div class="flex justify-between font-bold text-[11px]">
          <span>${m.emoji} ${m.name}</span>
          <span class="${cur === 0 ? 'text-rose-400' : 'text-emerald-300'}">PP ${cur}/${m.maxPp}</span>
        </div>
        <div class="text-[9px] text-amber-200/90 mt-0.5">${statLine}</div>
        <div class="bar-bg h-1.5 mt-1"><div class="h-full bg-gradient-to-r from-pink-400 to-amber-300" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');

    const foodsHtml = RECIPE_KEYS.map((key) => {
      const count = player.foods[key];
      const f = RECIPES_DATA[key];
      return `<button data-eat-food="${key}" ${count <= 0 ? 'disabled' : ''} class="stats-eat-btn pad-btn p-2 text-left text-[10px] font-bold ${count <= 0 ? 'opacity-35' : 'border-amber-300/60'}">
        <div class="flex justify-between"><span>${f.emoji} ${f.name.split(' ')[0]}</span><span class="text-amber-200">x${count}</span></div>
        <div class="text-[9px] text-emerald-200/90 mt-0.5">${f.shortEffect}</div>
      </button>`;
    }).join('');

    this.statsContent.innerHTML = `
      <div class="flex items-center gap-3 bg-black/35 p-2.5 rounded-xl border border-pink-400/35">
        <div class="w-14 h-14 rounded-full bg-indigo-950/90 border-2 border-pink-300/80 flex items-center justify-center shrink-0">
          ${SUSANA_PORTRAIT_SVG('w-12 h-12')}
        </div>
        <div class="flex-1 min-w-0">
          <div class="font-title font-bold text-amber-200 text-sm">Susana · Nivel ${player.level}</div>
          <div class="text-[11px] text-pink-200">Mapa ${world.levelNumber}/${world.totalLevels}: ${world.levelName}</div>
          <div class="text-xs mt-0.5" title="Vidas restantes">${hearts} (${player.lives}/${player.maxLives})</div>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-1.5 text-center">
        <div class="bg-black/35 rounded-xl p-2 border border-rose-400/30">
          <div class="text-[10px] text-rose-200">💗 Corazón</div>
          <div class="font-bold text-amber-100">${player.hp}/${player.maxHp}</div>
        </div>
        <div class="bg-black/35 rounded-xl p-2 border border-violet-400/30">
          <div class="text-[10px] text-violet-200">✨ Calma</div>
          <div class="font-bold text-amber-100">${player.mp}/${player.maxMp}</div>
        </div>
        <div class="bg-black/35 rounded-xl p-2 border border-amber-400/30">
          <div class="text-[10px] text-amber-200">🌟 XP</div>
          <div class="font-bold text-amber-100">${player.xp}/${player.nextXp}</div>
        </div>
        <div class="bg-black/35 rounded-xl p-2 border border-pink-400/25">
          <div class="text-[10px] text-pink-200">⚔️ Valentía</div>
          <div class="font-bold text-amber-100">${player.atk}</div>
        </div>
        <div class="bg-black/35 rounded-xl p-2 border border-sky-400/25">
          <div class="text-[10px] text-sky-200">🛡️ Defensa</div>
          <div class="font-bold text-amber-100">${player.def}</div>
        </div>
        <div class="bg-black/35 rounded-xl p-2 border border-yellow-400/25">
          <div class="text-[10px] text-yellow-200">⚡ Crítico</div>
          <div class="font-bold text-amber-100">${Math.round(player.critChance * 100)}%</div>
        </div>
      </div>

      <div>
        <div class="text-[11px] font-bold text-amber-200 mb-1">⚔️ Movimientos y PP</div>
        <div class="grid grid-cols-2 gap-1.5">${movesHtml}</div>
      </div>

      <div>
        <div class="flex items-center justify-between text-[11px] font-bold mb-1">
          <span class="text-amber-200">${player.hasBackpack ? '🎒 Mochila Aventurera' : '🧺 Cesta (busca la Mochila en Mapa 1 o 2)'}</span>
          <span class="text-pink-200">${totalFood}/${cap} comidas</span>
        </div>
        <div class="grid grid-cols-2 gap-1.5">${foodsHtml}</div>
      </div>

      <div class="flex flex-wrap gap-1.5 pt-1 border-t border-purple-500/30 text-[10px]">
        <span class="px-2 py-0.5 rounded-full bg-black/40 border ${player.hasBackpack ? 'border-pink-400 text-pink-200' : 'border-purple-700/40 opacity-45'}">🎒 Mochila</span>
        <span class="px-2 py-0.5 rounded-full bg-black/40 border ${player.hasKey ? 'border-amber-400 text-amber-200' : 'border-purple-700/40 opacity-45'}">🔑 Llave</span>
        <span class="px-2 py-0.5 rounded-full bg-black/40 border ${player.hasBow ? 'border-pink-400 text-pink-200' : 'border-purple-700/40 opacity-45'}">🎀 Moño</span>
        <span class="px-2 py-0.5 rounded-full bg-black/40 border ${player.hasThread ? 'border-rose-400 text-rose-200' : 'border-purple-700/40 opacity-45'}">🧵 Hilo Rojo</span>
        <span class="px-2 py-0.5 rounded-full bg-black/40 border border-amber-400/50 text-amber-200">✨ ${player.spices || 0} Especias</span>
        <span class="px-2 py-0.5 rounded-full bg-black/40 border border-purple-400/40 text-purple-200">⚔️ ${player.defeated} vencidos</span>
      </div>
      ${
        (player.perks || []).length > 0
          ? `<div class="pt-1 border-t border-purple-500/25">
              <div class="text-[10px] font-bold text-amber-200 mb-1">🌟 Mejoras de Nivel activas</div>
              <div class="flex flex-wrap gap-1">${player.perks
                .map((pk) => {
                  const p = PERKS_DATA[pk];
                  return p
                    ? `<span class="text-[10px] px-2 py-0.5 rounded-full bg-amber-950/60 border border-amber-400/50 text-amber-100">${p.emoji} ${p.name}</span>`
                    : '';
                })
                .join('')}</div>
            </div>`
          : ''
      }
    `;

    this.statsContent.querySelectorAll('.stats-eat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        onEatFood?.(btn.dataset.eatFood);
        this.renderStatsContent(player, world, onEatFood);
      });
    });
  }

  toggleBackpack(player, onEatFood) {
    if (!this.backpackModal) return;
    if (!this.backpackModal.classList.contains('hidden')) {
      this.backpackModal.classList.add('hidden');
      this.backpackModal.classList.remove('flex');
      return;
    }

    this.closeOverlays();
    this.renderBackpackContent(player, onEatFood);
    this.backpackModal.classList.remove('hidden');
    this.backpackModal.classList.add('flex');
  }

  renderBackpackContent(player, onEatFood) {
    if (!this.backpackContent) return;
    const cap = player.getMaxFoodCapacity();
    const total = player.getTotalFoodCount();
    const pct = Math.min(100, Math.round((total / cap) * 100));

    if (this.backpackTitle) {
      this.backpackTitle.textContent = player.hasBackpack
        ? '🎒 Mochila Aventurera de Susana'
        : '🧺 Cesta Pequeña de Susana';
    }

    // Visualización de espacios ocupados vs libres
    const slotIcons = [];
    for (const key of RECIPE_KEYS) {
      const count = player.foods[key] || 0;
      for (let i = 0; i < count; i++) {
        slotIcons.push(RECIPES_DATA[key].emoji);
      }
    }
    const slotsHtml = Array.from({ length: cap })
      .map((_, i) => {
        const icon = slotIcons[i];
        return `<div class="h-9 rounded-lg border flex items-center justify-center text-sm ${
          icon
            ? 'bg-amber-950/55 border-amber-400/65 shadow-inner'
            : 'bg-black/35 border-purple-700/40 text-purple-400/35 text-[10px]'
        }">${icon || '·'}</div>`;
      })
      .join('');

    const foodRowsHtml = RECIPE_KEYS.map((key) => {
      const f = RECIPES_DATA[key];
      const count = player.foods[key] || 0;
      const goldenCount = player.goldenFoods?.[key] || 0;
      const goldTag =
        goldenCount > 0
          ? `<span class="text-yellow-300 text-[10px] ml-1">(✨${goldenCount} Dorados)</span>`
          : '';
      return `<div class="flex items-center justify-between gap-2 bg-black/35 p-2 rounded-xl border ${
        count > 0 ? (goldenCount > 0 ? 'border-yellow-300/75' : 'border-amber-400/55') : 'border-purple-700/35 opacity-55'
      }">
        <div class="min-w-0">
          <div class="font-bold text-amber-100">${f.emoji} ${f.name} <span class="text-pink-300">×${count}</span>${goldTag}</div>
          <div class="text-[10px] text-emerald-200/90">${f.desc}</div>
        </div>
        <button data-bag-eat="${key}" ${count <= 0 ? 'disabled' : ''} class="bag-eat-btn shrink-0 ${
          count > 0 ? 'gold-btn px-2.5 py-1 text-[11px]' : 'pad-btn px-2.5 py-1 text-[10px] opacity-40'
        }">🍴 Comer</button>
      </div>`;
    }).join('');

    const items = [
      {
        have: (player.spices || 0) > 0,
        icon: '✨',
        name: `Especias Mágicas (×${player.spices || 0})`,
        desc: 'Al cocinar, convierten tus platillos en Dorados (+35% curación, purifican silencio y llenan +14% Vínculo).',
      },
      {
        have: (player.ak47Ammo || 0) > 0,
        icon: '🔫',
        name: `AK-47 de Susana (${player.ak47Ammo || 0}/3 usos)`,
        desc: 'Hallazgo ultra raro. Permite lanzar hasta 3 ráfagas masivas en combate que ignoran defensa.',
      },
      {
        have: player.hasBackpack,
        icon: '🎒',
        name: 'Mochila Aventurera',
        desc: 'Te permite cargar hasta 10 platillos caseros para los caminos largos.',
      },
      {
        have: player.hasKey,
        icon: '🔑',
        name: 'Llave del Reino',
        desc: 'Desbloquea la puerta sellada al sureste para enfrentar al guardián y avanzar.',
      },
      {
        have: player.hasBow,
        icon: '🎀',
        name: 'Moño de Promesa',
        desc: 'Un lazo tejido con cariño que protege a Susana (+5 Defensa permanente).',
      },
      {
        have: player.hasThread,
        icon: '🧵',
        name: 'Hilo Rojo del Corazón',
        desc: 'Une a Susana con su Gatote y fortalece cada golpe (+6 Valentía permanente).',
      },
    ];

    const relicsHtml = items
      .map(
        (it) => `<div class="bg-black/35 p-2 rounded-xl border ${
          it.have ? 'border-pink-400/55' : 'border-purple-800/35 opacity-45'
        }">
          <div class="font-bold text-[11px] ${it.have ? 'text-amber-200' : 'text-purple-300'}">${it.icon} ${it.name}</div>
          <div class="text-[9px] text-purple-200/85 mt-0.5">${it.have ? it.desc : 'Aún no encontrada'}</div>
        </div>`
      )
      .join('');

    this.backpackContent.innerHTML = `
      <div class="bg-black/35 p-2.5 rounded-xl border ${player.hasBackpack ? 'border-pink-400/50' : 'border-amber-400/45'}">
        <div class="flex justify-between font-bold text-[11px] mb-1">
          <span class="text-amber-200">Capacidad de comida</span>
          <span class="text-pink-200">${total}/${cap} espacios</span>
        </div>
        <div class="bar-bg h-2 mb-2">
          <div class="h-full bg-gradient-to-r from-pink-500 to-amber-300 transition-all" style="width:${pct}%"></div>
        </div>
        <div class="grid ${cap > 2 ? 'grid-cols-5' : 'grid-cols-2'} gap-1.5">${slotsHtml}</div>
        ${
          !player.hasBackpack
            ? '<p class="text-[10px] text-amber-200/95 mt-2">💡 Sin mochila solo caben <strong>2 comidas</strong>. ¡Encuentra la única <strong>🎒 Mochila</strong> en el Mapa 1 o 2 para llevar hasta 10!</p>'
            : ''
        }
      </div>

      <div>
        <div class="text-[11px] font-bold text-amber-200 mb-1">🍲 Comidas guardadas</div>
        <div class="space-y-1.5">${foodRowsHtml}</div>
      </div>

      <div>
        <div class="text-[11px] font-bold text-pink-200 mb-1">✨ Objetos y Reliquias (💌 ${player.letters.length}/10 cartitas)</div>
        <div class="grid grid-cols-2 gap-1.5">${relicsHtml}</div>
      </div>
    `;

    this.backpackContent.querySelectorAll('.bag-eat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        onEatFood?.(btn.dataset.bagEat);
        this.renderBackpackContent(player, onEatFood);
      });
    });
  }

  toggleJournal(letters) {
    if (!this.journalModal.classList.contains('hidden')) {
      this.journalModal.classList.add('hidden');
      this.journalModal.classList.remove('flex');
      return;
    }

    this.closeOverlays();
    this.journalList.innerHTML =
      letters.length === 0
        ? '<p class="text-purple-300/75 italic">Aún no has encontrado Cartitas del Corazón en el laberinto…</p>'
        : letters
            .map(
              (text, i) =>
                `<div class="bg-black/35 p-3 rounded-xl border border-pink-400/30"><strong class="text-pink-300">💌 Cartita #${i + 1}:</strong> ${text}</div>`
            )
            .join('');

    this.journalModal.classList.remove('hidden');
    this.journalModal.classList.add('flex');
  }

  toggleCookbook(player) {
    if (!this.cookbookModal.classList.contains('hidden')) {
      this.cookbookModal.classList.add('hidden');
      this.cookbookModal.classList.remove('flex');
      return;
    }

    this.closeOverlays();
    this.cookbookList.innerHTML = RECIPE_KEYS.map((key) => {
      const f = RECIPES_DATA[key];
      const done = player.cooked[key];
      return `<div class="bg-black/35 p-3 rounded-xl border ${done ? 'border-amber-400/60' : 'border-purple-700/40 opacity-60'}">
        <div class="flex justify-between font-bold ${done ? 'text-amber-200' : 'text-purple-300'}">
          <span>${f.emoji} ${f.name}</span>
          <span>${done ? `✅ (${player.foods[key]} en cesta)` : '🔒 Por descubrir'}</span>
        </div>
        <div class="text-[11px] text-emerald-200/90 mt-0.5">${f.desc}</div>
        <div class="text-[10px] text-pink-200/85 mt-0.5">${f.upgrade}</div>
      </div>`;
    }).join('');

    this.cookbookModal.classList.remove('hidden');
    this.cookbookModal.classList.add('flex');
  }

  playPortalWarp({ nextLevelNumber = 2, nextLevelName = 'Nuevo Reino', onPeak = null, onDone = null } = {}) {
    if (!this.portalWarpOverlay) {
      onPeak?.();
      onDone?.();
      return;
    }

    if (this.portalWarpEyebrow) {
      this.portalWarpEyebrow.textContent = `✦ VIAJANDO AL REINO ${nextLevelNumber} DE 10 ✦`;
    }
    if (this.portalWarpTitle) {
      this.portalWarpTitle.textContent = nextLevelName;
    }

    this.portalWarpOverlay.classList.remove('hidden', 'portal-warp-active');
    this.portalWarpOverlay.classList.add('flex');
    void this.portalWarpOverlay.offsetWidth;
    this.portalWarpOverlay.classList.add('portal-warp-active');
    this.spawnCelebrationBurst(['✨', '🌟', '🌀', '💫'], 22);

    setTimeout(() => {
      onPeak?.();
    }, 520);

    setTimeout(() => {
      this.portalWarpOverlay.classList.add('hidden');
      this.portalWarpOverlay.classList.remove('flex', 'portal-warp-active');
      onDone?.();
    }, 1140);
  }

  openStoryInterlude(levelData, onContinue) {
    if (!this.storyModal) {
      onContinue?.();
      return;
    }

    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    const biomeEmblems = {
      garden: '🌸',
      mist: '🌫️',
      star_library: '📚',
      forest: '🌲',
      crystal_cavern: '💎',
      ice_ruins: '❄️',
      ember_crypt: '🔥',
      eclipse: '🌙',
    };

    const stories = {
      2: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “La neblina se vuelve más fría, pero todavía siento el calor de tus huellitas adelante…”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Susana… ¿eres tú? La bruma intenta borrarme los recuerdos, pero escucho tu cascabel…</em>”',
      ],
      3: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “¡Una biblioteca bajo las estrellas! Cada libro guarda un momento bonito que vivimos juntos.”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…No dejes que la desconfianza queme nuestras páginas favoritas…</em>”',
      ],
      4: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “El bosque es más espeso y ya queda un solo fogón. Cuidaré cada comida que preparé.”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Las sombras acechan entre las ramas, mi gatita valiente… por favor no te sueltes…</em>”',
      ],
      5: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “Cristales de amatista por todas partes… reflejan mis miedos, pero también mi cariño por ti.”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Nunca dudes de cuánto vales para mí, Susana…</em>”',
      ],
      6: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “Ruinas de hielo y silencio… ¡ningún muro helado me detendrá!”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…El silencio pesa aquí abajo, pero tu voz lo rompe todo…</em>”',
      ],
      7: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “Cenizas y brasas ardientes… aquí se esconden el enojo y los malos días que debemos sanar.”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Respira hondo, mi amor… tu calma apaga cualquier tormenta…</em>”',
      ],
      8: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “Espinas oscuras por el claustro… elegiré el cariño y el perdón antes que el rencor.”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Cada paso que das me devuelve la esperanza…</em>”',
      ],
      9: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “La penúltima torre helada. Ya casi derribamos el orgullo para llegar al Santuario.”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Ya puedo ver el brillo de tu moño rosa a través de la escarcha…</em>”',
      ],
      10: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “La Catedral Final. Detrás de La Soledad estás tú esperándome bajo la luna llena. ¡Allá voy, mi amor!”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Aquí estoy, Susana… te espero en el corazón del Santuario…</em>”',
      ],
    };

    const lines = stories[levelData.number] || [
      '<strong class="text-pink-300">Susana 🤍🎀:</strong> “Un paso más cerca de ti…”',
    ];

    const chapterRoman = romans[levelData.number - 1] || String(levelData.number);
    if (this.storyBadge) {
      this.storyBadge.textContent = `✦ CAPÍTULO ${chapterRoman} · REINO ${levelData.number} DE 10 ✦`;
    }
    if (this.storyEmblem) {
      this.storyEmblem.textContent = biomeEmblems[levelData.biome] || '🌀';
    }
    if (this.storyTitle) {
      this.storyTitle.textContent = levelData.name;
    }
    if (this.storySubtitle) {
      this.storySubtitle.textContent = levelData.subtitle || '';
    }
    if (this.storyLines) {
      this.storyLines.innerHTML = lines.map((l) => `<p>${l}</p>`).join('');
    }
    if (this.storyMeta) {
      this.storyMeta.innerHTML = `
        <span class="px-2.5 py-0.5 rounded-full bg-purple-950/75 border border-purple-400/45">⚔️ ${levelData.enemies.length} Sombras</span>
        <span class="px-2.5 py-0.5 rounded-full bg-emerald-950/75 border border-emerald-400/45 text-emerald-200">💗 +25% HP/MP y +2 PP recuperados</span>
      `;
    }

    this.storyModal.classList.remove('hidden');
    this.storyModal.classList.add('flex');

    let closed = false;
    const finish = () => {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', onKey);
      this.storyModal.classList.add('hidden');
      this.storyModal.classList.remove('flex');
      onContinue?.();
    };
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'e' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        finish();
      }
    };
    setTimeout(() => {
      if (!closed) window.addEventListener('keydown', onKey);
    }, 220);

    if (this.btnStoryContinue) {
      this.btnStoryContinue.onclick = finish;
    }
  }

  openReunion(player) {
    const cookedNames = player.getCookedNames();
    const foodLine =
      cookedNames.length > 0
        ? `“¿Y además cocinaste <strong>${cookedNames.join(', ')}</strong> para compartir conmigo? ¡Eres la gatita blanca más hermosa del mundo, te amo muchísimo!”`
        : '“Gracias por cruzar todas estas sombras solo para abrazarme. Eres mi lugar seguro, te amo muchísimo.”';

    this.reunionDialogue.innerHTML = `
      <p><strong class="text-pink-300">Susana 🤍🎀:</strong> “¡Por fin te encontré, mi gatote hermoso! Ya no tienes que pelear solo contra el vacío ni la tristeza. Aquí estoy contigo.”</p>
      <p><strong class="text-amber-200">Gatote Negro 🖤:</strong> ${foodLine}</p>
    `;
    this.reunionStats.innerHTML = `Nivel: <strong>${player.level}</strong> · Vidas: <strong>❤️ ${player.lives}/${player.maxLives}</strong> · Platillos: <strong>${cookedNames.length}/4</strong> · Cartitas: <strong>${player.letters.length}/10</strong> · Sombras: <strong>${player.defeated}</strong>`;

    this.spawnFloatingHearts();
    this.reunionModal.classList.remove('hidden');
    this.reunionModal.classList.add('flex');
  }

  closeReunion() {
    this.reunionModal.classList.add('hidden');
    this.reunionModal.classList.remove('flex');
  }

  openDefeat({ hasSave = false, remainingLives = 0, maxLives = 7, reason = 'combat' } = {}) {
    const isGameOver = remainingLives <= 0;
    const isHunger = reason === 'hunger';
    const isPoison = reason === 'poison';

    if (this.defeatIcon) {
      this.defeatIcon.textContent = isGameOver
        ? '💀🌙'
        : isHunger
          ? '😵‍💫🍲💔'
          : isPoison
            ? '🤢💩💔'
            : '😿💔';
    }
    if (this.defeatTitle) {
      this.defeatTitle.textContent = isGameOver
        ? '¡Sin vidas restantes (0/7)!'
        : isHunger
          ? `¡Susana se desmayó de hambre! (❤️ ${remainingLives}/${maxLives})`
          : isPoison
            ? `¡Susana cayó por el veneno del mono! (❤️ ${remainingLives}/${maxLives})`
            : `Perdiste 1 vida (❤️ ${remainingLives}/${maxLives})`;
    }
    if (this.defeatDesc) {
      this.defeatDesc.innerHTML = isGameOver
        ? isHunger
          ? 'Susana pasó demasiado tiempo sin comer, se desmayó de golpe y se quedó sin sus 7 vidas. <strong>Puedes retomar tu último guardado</strong> o comenzar una nueva aventura.'
          : isPoison
            ? 'El veneno apestoso del Mono Travieso terminó con las fuerzas de Susana y se quedó sin sus 7 vidas. <strong>Puedes retomar tu último guardado</strong> o comenzar una nueva aventura.'
            : 'Susana se quedó sin sus 7 vidas. <strong>Puedes retomar tu último guardado</strong> o comenzar una nueva aventura por caminos distintos.'
        : isHunger
          ? `¡De la nada le dio un bajón por no probar bocado en mucho tiempo! Aún te quedan <strong>${remainingLives} de ${maxLives} vidas</strong>. Recuerda cocinar y comer platillos de tu mochila <strong>[B]</strong> para que no vuelva a desmayarse.`
          : isPoison
            ? `Una bolita de popó envenenada del Mono Travieso debilitó demasiado a Susana. Aún te quedan <strong>${remainingLives} de ${maxLives} vidas</strong>. ¡Esquiva sus lanzamientos con Dash <strong>[Shift]</strong> o cúrate en una Fuente!`
            : `Las sombras vencieron a Susana, pero aún le quedan <strong>${remainingLives} de ${maxLives} vidas</strong>. Puedes recuperar fuerzas en la entrada de este reino o cargar tu último guardado.`;
    }

    if (this.btnReviveLife) {
      this.btnReviveLife.classList.toggle('hidden', isGameOver);
      this.btnReviveLife.textContent = `✨ Continuar (${remainingLives}/${maxLives} vidas)`;
    }
    if (this.btnRetryLoad) {
      this.btnRetryLoad.classList.toggle('hidden', !hasSave);
    }

    this.defeatModal.classList.remove('hidden');
    this.defeatModal.classList.add('flex');
  }

  closeDefeat() {
    this.defeatModal.classList.add('hidden');
    this.defeatModal.classList.remove('flex');
  }

  openPerkChoice(player, onSelect) {
    if (!this.perkModal || !this.perkGrid) return;
    const choices = player.getPerkChoices(3);

    if (this.perkLevelCrest) {
      this.perkLevelCrest.textContent = `Nv. ${player.level}`;
    }
    if (this.perkTitle) {
      this.perkTitle.textContent = `¡Susana alcanzó Nivel ${player.level}!`;
    }
    if (this.perkSubtitle) {
      this.perkSubtitle.textContent = 'Tu corazón brilla más fuerte. Elige 1 talento permanente:';
    }
    if (this.perkStatsStrip) {
      this.perkStatsStrip.innerHTML = `
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-rose-950/75 border border-rose-400/60 text-rose-200">💗 +12 HP Máx (${player.maxHp})</span>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-violet-950/75 border border-violet-400/60 text-violet-200">✨ +8 MP Máx (${player.maxMp})</span>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-950/75 border border-amber-400/60 text-amber-200">⚔️ +3 ATQ (${player.atk})</span>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-950/75 border border-sky-400/60 text-sky-200">🛡️ +1 DEF (${player.def})</span>
        <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-950/75 border border-emerald-400/60 text-emerald-200">🔄 HP/MP/PP al 100%</span>
      `;
    }

    if (this.perkEvolveBanner) {
      const evolutions = {
        2: '⚡ ¡Movimiento Evolucionado! 🐾 Abrazo Valiente → Abrazo Valiente+ (115% ATQ · 12 PP)',
        3: '⚡ ¡Movimiento Evolucionado! 💗 Ronroneo → Ronroneo Protector (55% cura · Escudo 2 turnos)',
        4: '⚡ ¡Movimiento Evolucionado! 💌 Palabras Bonitas → Palabras del Alma (165% ATQ · puede Aturdir)',
        5: '⚡ ¡Movimiento Evolucionado! ✨ Luz de Confianza → Luz de Luna Llena (235% ATQ · rompe cargas)',
      };
      const evoMsg = evolutions[player.level];
      this.perkEvolveBanner.textContent = evoMsg || '';
      this.perkEvolveBanner.classList.toggle('hidden', !evoMsg);
    }

    this.perkGrid.innerHTML = choices
      .map(
        (p) => `
      <button data-perk="${p.key}" class="perk-pick-btn perk-card p-3.5 text-center flex flex-col items-center gap-1.5">
        <div class="w-12 h-12 rounded-full bg-amber-400/20 border border-amber-300/75 flex items-center justify-center text-2xl shadow-[0_0_14px_rgba(255,215,120,0.4)]">${p.emoji}</div>
        <div class="font-title font-bold text-sm text-amber-100">${p.name}</div>
        <div class="text-[11px] text-purple-100/90 leading-snug flex-1">${p.desc}</div>
        <span class="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">✦ Elegir ✦</span>
      </button>
    `
      )
      .join('');

    this.perkGrid.querySelectorAll('.perk-pick-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.perkModal.classList.add('hidden');
        this.perkModal.classList.remove('flex');
        onSelect?.(btn.dataset.perk);
      });
    });

    this.spawnCelebrationBurst(['🌟', '✨', '👑', '💖', '🐾'], 26);
    this.perkModal.classList.remove('hidden');
    this.perkModal.classList.add('flex');
  }

  toggleControls() {
    if (!this.controlsModal) return false;
    const isOpen = !this.controlsModal.classList.contains('hidden');
    if (isOpen) {
      this.controlsModal.classList.add('hidden');
      this.controlsModal.classList.remove('flex');
      return false;
    }
    this.closeOverlays();
    this.controlsModal.classList.remove('hidden');
    this.controlsModal.classList.add('flex');
    return true;
  }

  /**
   * Modal estilo Zelda al obtener un objeto, reliquia, especia, cartita o receta nueva.
   */
  openItemGet({
    badge = '✦ ¡OBJETO OBTENIDO! ✦',
    icon = '🎁',
    title = 'Tesoro Encontrado',
    desc = '',
    effect = '',
    buttonLabel = '✨ ¡Guardar!',
    onClose = null,
  } = {}) {
    if (!this.itemGetModal) {
      onClose?.();
      return;
    }

    if (this._itemGetCleanup) {
      this._itemGetCleanup();
      this._itemGetCleanup = null;
    }

    if (this.itemGetBadge) this.itemGetBadge.textContent = badge;
    if (this.itemGetIcon) this.itemGetIcon.textContent = icon;
    if (this.itemGetTitle) this.itemGetTitle.textContent = title;
    if (this.itemGetDesc) this.itemGetDesc.innerHTML = desc;
    if (this.itemGetEffect) {
      this.itemGetEffect.textContent = effect || '';
      this.itemGetEffect.classList.toggle('hidden', !effect);
    }
    if (this.btnItemGetOk) this.btnItemGetOk.textContent = buttonLabel;

    if (this.itemGetIconWrap) {
      this.itemGetIconWrap.classList.remove('item-get-pop');
      void this.itemGetIconWrap.offsetWidth;
      this.itemGetIconWrap.classList.add('item-get-pop');
    }

    this.itemGetModal.classList.remove('hidden');
    this.itemGetModal.classList.add('flex');

    let closed = false;
    const finish = () => {
      if (closed) return;
      closed = true;
      window.removeEventListener('keydown', onKey);
      this.btnItemGetOk?.removeEventListener('click', onClick);
      this.itemGetModal.removeEventListener('click', onBackdrop);
      this._itemGetCleanup = null;
      this.itemGetModal.classList.add('hidden');
      this.itemGetModal.classList.remove('flex');
      onClose?.();
    };

    const onClick = (e) => {
      e.stopPropagation();
      finish();
    };
    const onBackdrop = (e) => {
      if (e.target === this.itemGetModal) finish();
    };
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'e' || e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        finish();
      }
    };

    // Pequeño retraso para evitar cerrar accidentalmente con la misma tecla E usada al recoger
    const bindTimer = setTimeout(() => {
      if (closed) return;
      window.addEventListener('keydown', onKey);
      this.btnItemGetOk?.addEventListener('click', onClick);
      this.itemGetModal.addEventListener('click', onBackdrop);
    }, 180);

    this._itemGetCleanup = () => {
      clearTimeout(bindTimer);
      window.removeEventListener('keydown', onKey);
      this.btnItemGetOk?.removeEventListener('click', onClick);
      this.itemGetModal.removeEventListener('click', onBackdrop);
    };
  }

  hasClosableOverlayOpen() {
    const modals = [
      this.controlsModal,
      this.journalModal,
      this.cookbookModal,
      this.mapModal,
      this.statsModal,
      this.backpackModal,
    ];
    return modals.some((m) => m && !m.classList.contains('hidden'));
  }

  closeOverlays() {
    this.journalModal?.classList.add('hidden');
    this.journalModal?.classList.remove('flex');
    this.cookbookModal?.classList.add('hidden');
    this.cookbookModal?.classList.remove('flex');
    this.mapModal?.classList.add('hidden');
    this.mapModal?.classList.remove('flex');
    this.statsModal?.classList.add('hidden');
    this.statsModal?.classList.remove('flex');
    this.backpackModal?.classList.add('hidden');
    this.backpackModal?.classList.remove('flex');
    this.storyModal?.classList.add('hidden');
    this.storyModal?.classList.remove('flex');
    this.perkModal?.classList.add('hidden');
    this.perkModal?.classList.remove('flex');
    this.controlsModal?.classList.add('hidden');
    this.controlsModal?.classList.remove('flex');
  }

  spawnCelebrationBurst(icons = ['✨', '🌟', '💖'], count = 24) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'floating-particle text-xl sm:text-2xl';
      el.style.zIndex = '70';
      el.textContent = icons[i % icons.length];
      el.style.left = `${8 + Math.random() * 84}vw`;
      el.style.bottom = `${5 + Math.random() * 24}vh`;
      el.style.animationDelay = `${Math.random() * 0.65}s`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3400);
    }
  }

  spawnFloatingHearts() {
    const icons = ['💖', '❤️', '✨', '🌙', '🐾', '💕'];
    for (let i = 0; i < 32; i++) {
      const el = document.createElement('div');
      el.className = 'floating-particle text-2xl';
      el.textContent = icons[i % icons.length];
      el.style.left = `${8 + Math.random() * 84}vw`;
      el.style.bottom = `${8 + Math.random() * 18}vh`;
      el.style.animationDelay = `${Math.random() * 1.2}s`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3800);
    }
  }
}
