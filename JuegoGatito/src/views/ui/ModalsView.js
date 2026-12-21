import { RECIPES_DATA, RECIPE_KEYS } from '../../data/recipesData.js';
import {
  EQUIPMENT_CATALOG,
  EQUIPMENT_IDS,
  RARITY_META,
  computeEquipmentPreviewStats,
  formatEquipmentStats,
} from '../../data/equipmentData.js';
import { ENEMY_ARCHETYPES, ENEMY_BESTIARY_META, ENEMY_SVGS } from '../../data/enemiesData.js';
import { ACHIEVEMENTS_DATA } from '../../models/ProgressModel.js';
import { MOVE_KEYS, MOVES_DATA, PERKS_DATA } from '../../models/PlayerModel.js';
import { formatSaveTime, sanitizeDeviceLabel } from '../../models/SaveModel.js';
import { EquipmentPreview3D } from '../three/EquipmentPreview3D.js';
import { REUNION_COVER_SVG, START_COVER_SVG, SUSANA_PORTRAIT_SVG } from './PortraitsSvg.js';

export class ModalsView {
  constructor() {
    this.startScreen = document.getElementById('start-screen');
    this.startIllustration = document.getElementById('start-illustration');

    this.cookbookModal = document.getElementById('cookbook-modal');
    this.cookbookList = document.getElementById('cookbook-list');
    this.cookbookProgressText = document.getElementById('cookbook-progress-text');
    this.cookbookProgressBar = document.getElementById('cookbook-progress-bar');
    this._cookFilter = 'all';
    this._lastCookPlayer = null;

    this.equipmentModal = document.getElementById('equipment-modal');
    this.equipmentContent = document.getElementById('equipment-modal-content');
    this.equipmentProgressText = document.getElementById('equipment-progress-text');
    this.equipmentPreviewCanvas = document.getElementById('equipment-preview-canvas');
    this.equipmentPreviewBadge = document.getElementById('equipment-preview-badge');
    this.equipmentPaperdollSlots = document.getElementById('equipment-paperdoll-slots');
    this.equipmentRpgStats = document.getElementById('equipment-rpg-stats');
    this.btnEquipAutoRot = document.getElementById('btn-equip-auto-rot');
    this.equipmentPreview3D = null;
    this._equipSlotFilter = 'all';
    this._equipViewMode = 'owned';
    this._equipRarityFilter = 'all';
    this._equipPreviewItemId = null;
    this._equipHoverItemId = null;
    this._equipLastPlayer = null;
    this._equipLastCallbacks = {};
    this._bindEquipmentStageControls();

    this.journalModal = document.getElementById('journal-modal');
    this.journalList = document.getElementById('journal-list');
    this.journalProgressText = document.getElementById('journal-progress-text');
    this.journalProgressBar = document.getElementById('journal-progress-bar');

    this.bestiaryModal = document.getElementById('bestiary-modal');
    this.bestiaryContent = document.getElementById('bestiary-content');
    this.bestiaryProgressText = document.getElementById('bestiary-progress-text');
    this.btnTabBestiary = document.getElementById('btn-tab-bestiary');
    this.btnTabAchievements = document.getElementById('btn-tab-achievements');
    this._bestiarySubTab = 'bestiary';
    this._lastProgressModel = null;

    this.pauseModal = document.getElementById('pause-modal');
    this.pauseSlotsList = document.getElementById('pause-slots-list');
    this.startSlotsList = document.getElementById('start-slots-list');

    this.mapModal = document.getElementById('map-modal');
    this.bigMapCanvas = document.getElementById('big-map-canvas');
    this.bigMapTitle = document.getElementById('big-map-title');
    this.bigMapMeta = document.getElementById('big-map-meta');
    this.bigMapPct = document.getElementById('big-map-pct');
    this.bigMapProgressBar = document.getElementById('big-map-progress-bar');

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
    this.controlsGrid = document.getElementById('controls-grid');
    this.itemGetModal = document.getElementById('item-get-modal');
    this.itemGetBadge = document.getElementById('item-get-badge');
    this.itemGetIconWrap = document.getElementById('item-get-icon-wrap');
    this.itemGetIcon = document.getElementById('item-get-icon');
    this.itemGetTitle = document.getElementById('item-get-title');
    this.itemGetDesc = document.getElementById('item-get-desc');
    this.itemGetEffect = document.getElementById('item-get-effect');
    this.btnItemGetOk = document.getElementById('btn-item-get-ok');
    this._itemGetCleanup = null;

    this.npcEventModal = document.getElementById('npc-event-modal');
    this.npcEventBadge = document.getElementById('npc-event-badge');
    this.npcEventIcon = document.getElementById('npc-event-icon');
    this.npcEventTitle = document.getElementById('npc-event-title');
    this.npcEventDesc = document.getElementById('npc-event-desc');
    this.npcEventActions = document.getElementById('npc-event-actions');

    this.reunionModal = document.getElementById('reunion-modal');
    this.reunionIllustration = document.getElementById('reunion-illustration');
    this.reunionDialogue = document.getElementById('reunion-dialogue');
    this.reunionStats = document.getElementById('reunion-stats');

    this.defeatModal = document.getElementById('defeat-modal');
    this.defeatIcon = document.getElementById('defeat-icon');
    this.defeatTitle = document.getElementById('defeat-title');
    this.defeatHearts = document.getElementById('defeat-hearts');
    this.defeatDesc = document.getElementById('defeat-desc');
    this.btnReviveLife = document.getElementById('btn-revive-life');
    this.btnRetryLoad = document.getElementById('btn-retry-load');
    this.saveResumeBox = document.getElementById('save-resume-box');
    this.saveSummaryText = document.getElementById('save-summary-text');
    this.btnStart = document.getElementById('btn-start');

    if (this.startIllustration) this.startIllustration.innerHTML = START_COVER_SVG;
    if (this.reunionIllustration) this.reunionIllustration.innerHTML = REUNION_COVER_SVG;

    this._onTabSwitch = null;
    this._onOverlayStateChange = null;
    this._bindBackdropClose();
    this._bindControlsFilters();
    this._bindCookbookFilters();
    this._bindMenuTabClicks();
    this._bindBestiarySubTabs();
  }

  _bindCookbookFilters() {
    const wrap = document.getElementById('cookbook-filters');
    if (!wrap) return;
    const btns = wrap.querySelectorAll('[data-cook-filter]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this._cookFilter = btn.dataset.cookFilter || 'all';
        btns.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (this._lastCookPlayer) this.renderCookbookContent(this._lastCookPlayer);
      });
    });
  }

  _bindBestiarySubTabs() {
    this.btnTabBestiary?.addEventListener('click', () => {
      this._bestiarySubTab = 'bestiary';
      this.btnTabBestiary.classList.add('is-active');
      this.btnTabAchievements?.classList.remove('is-active');
      if (this._lastProgressModel) this.renderBestiaryContent(this._lastProgressModel);
    });
    this.btnTabAchievements?.addEventListener('click', () => {
      this._bestiarySubTab = 'achievements';
      this.btnTabAchievements.classList.add('is-active');
      this.btnTabBestiary?.classList.remove('is-active');
      if (this._lastProgressModel) this.renderBestiaryContent(this._lastProgressModel);
    });
  }

  setOverlayStateChangeHandler(handler) {
    this._onOverlayStateChange = handler;
  }

  _notifyOverlayChange() {
    this._onOverlayStateChange?.({
      hasAnyOpen: this.hasClosableOverlayOpen(),
      isPauseOpen: this.isPauseOpen,
    });
  }

  get isPauseOpen() {
    return Boolean(this.pauseModal && !this.pauseModal.classList.contains('hidden'));
  }

  _bindBackdropClose() {
    document.querySelectorAll('[data-closable-backdrop]').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          this.closeOverlays();
        }
      });
    });
  }

  _bindMenuTabClicks() {
    document.querySelectorAll('[data-menu-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.menuTab;
        if (tab && !btn.classList.contains('is-active')) {
          this._onTabSwitch?.(tab);
        }
      });
    });
  }

  _bindControlsFilters() {
    if (!this.controlsModal || !this.controlsGrid) return;
    const filterBtns = this.controlsModal.querySelectorAll('[data-ctrl-filter]');
    const cards = this.controlsGrid.querySelectorAll('[data-ctrl-card]');

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.ctrlFilter;
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.ctrlCard === filter;
          card.classList.toggle('hidden', !match);
        });
        this.controlsGrid.classList.toggle('sm:grid-cols-2', filter === 'all');
      });
    });
  }

  setMenuNavigationHandler(handler) {
    this._onTabSwitch = handler;
  }

  setInGameMenuNavVisible(visible) {
    document.querySelectorAll('[data-menu-nav]').forEach((nav) => {
      nav.classList.toggle('hidden', !visible);
    });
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

    const timeStr = formatSaveTime(summary.savedAt);
    const deviceStr = sanitizeDeviceLabel(summary.device || '');
    const metaLabel = [deviceStr, timeStr ? `🕒 ${timeStr}` : ''].filter(Boolean).join(' · ');

    this.saveSummaryText.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-1.5 text-[11px] mb-2">
        <span class="font-title font-bold text-amber-200 tracking-wide">💾 Partida Guardada</span>
        <span class="text-[10px] px-2 py-0.5 rounded-full bg-black/40 border border-amber-300/35 text-amber-100/90">${metaLabel || 'Guardada'}</span>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-bold">
        <span class="px-2.5 py-1 rounded-lg bg-black/40 border border-amber-400/35 text-amber-100">🗺️ Reino ${summary.stageNumber || 1}/15</span>
        <span class="px-2.5 py-1 rounded-lg bg-black/40 border border-rose-400/35 text-rose-200">❤️ ${summary.lives ?? 7}/7</span>
        <span class="px-2.5 py-1 rounded-lg bg-black/40 border border-violet-400/35 text-violet-200">⭐ Nv.${summary.level}</span>
        <span class="px-2.5 py-1 rounded-lg bg-black/40 border border-pink-400/35 text-pink-200">${summary.hasBackpack ? '🎒 Mochila' : '🧺 Cesta'}</span>
        <span class="px-2.5 py-1 rounded-lg bg-black/40 border border-emerald-400/35 text-emerald-200">🍳 ${summary.cookedCount}/${RECIPE_KEYS.length}</span>
      </div>
    `;
    this.saveResumeBox.classList.remove('hidden');
    this.btnStart.classList.add('hidden');
  }

  hideStartScreen() {
    this.startScreen.classList.add('hidden');
  }

  showStartScreen() {
    this.startScreen.classList.remove('hidden');
  }

  renderStartSlots(slots, { onSelectSlot, onContinueSlot, onNewSlot, onDeleteSlot, onExportSlot } = {}) {
    if (!this.startSlotsList) return;
    this.startSlotsList.innerHTML = slots
      .map(({ slot, active, summary }) => {
        if (!summary) {
          return `<div class="save-slot-card ${active ? 'is-active' : ''} flex flex-col justify-between gap-2">
            <div>
              <div class="flex items-center justify-between gap-1">
                <span class="font-title font-bold text-amber-200 text-xs">Ranura ${slot}</span>
                ${active ? '<span class="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-100 font-bold">Activa</span>' : ''}
              </div>
              <p class="text-[10px] text-purple-200/70 italic mt-1">Vacía · Lista para una nueva aventura</p>
            </div>
            <button type="button" data-start-new-slot="${slot}" class="pad-btn w-full py-1 text-[10px] font-bold border-pink-300/60">✨ Iniciar aquí</button>
          </div>`;
        }
        const timeStr = formatSaveTime(summary.savedAt);
        const deviceStr = sanitizeDeviceLabel(summary.device || '💻 Dispositivo');
        return `<div class="save-slot-card ${active ? 'is-active' : ''} flex flex-col justify-between gap-2 cursor-pointer" data-select-slot="${slot}">
          <div>
            <div class="flex items-center justify-between gap-1">
              <span class="font-title font-bold text-amber-200 text-xs">Ranura ${slot}</span>
              <span class="text-[9px] text-amber-200/85">🕒 ${timeStr}</span>
            </div>
            <div class="text-[9px] text-cyan-200/85 truncate mt-0.5" title="${deviceStr}">${deviceStr}</div>
            <div class="text-[10px] text-purple-100/95 font-bold mt-1">
              🗺️ Reino ${summary.stageNumber}/15 · Nv.${summary.level}
            </div>
            <div class="text-[10px] text-pink-200/90 mt-0.5">
              ❤️ ${summary.lives}/7 · 🍳 ${summary.cookedCount}/${RECIPE_KEYS.length} · 💌 ${summary.lettersCount}/15
            </div>
          </div>
          <div class="flex items-center gap-1">
            <button type="button" data-continue-slot="${slot}" class="gold-btn flex-1 py-1 text-[10px]">▶️ Jugar</button>
            <button type="button" data-export-slot="${slot}" title="Exportar .json" class="pad-btn px-2 py-1 text-[10px]">📤</button>
            <button type="button" data-delete-slot="${slot}" title="Borrar ranura" class="pad-btn px-2 py-1 text-[10px] border-rose-400/55 text-rose-200">🗑️</button>
          </div>
        </div>`;
      })
      .join('');

    this.startSlotsList.querySelectorAll('[data-select-slot]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        onSelectSlot?.(Number(card.dataset.selectSlot));
      });
    });
    this.startSlotsList.querySelectorAll('[data-continue-slot]').forEach((btn) => {
      btn.addEventListener('click', () => onContinueSlot?.(Number(btn.dataset.continueSlot)));
    });
    this.startSlotsList.querySelectorAll('[data-start-new-slot]').forEach((btn) => {
      btn.addEventListener('click', () => onNewSlot?.(Number(btn.dataset.startNewSlot)));
    });
    this.startSlotsList.querySelectorAll('[data-export-slot]').forEach((btn) => {
      btn.addEventListener('click', () => onExportSlot?.(Number(btn.dataset.exportSlot)));
    });
    this.startSlotsList.querySelectorAll('[data-delete-slot]').forEach((btn) => {
      btn.addEventListener('click', () => onDeleteSlot?.(Number(btn.dataset.deleteSlot)));
    });
  }

  toggleBestiary(progressModel) {
    if (!this.bestiaryModal) return;
    if (!this.bestiaryModal.classList.contains('hidden')) {
      this.bestiaryModal.classList.add('hidden');
      this.bestiaryModal.classList.remove('flex');
      this._notifyOverlayChange();
      return;
    }
    this.closeOverlays();
    this.setInGameMenuNavVisible(true);
    this._lastProgressModel = progressModel;
    this.renderBestiaryContent(progressModel);
    this.bestiaryModal.classList.remove('hidden');
    this.bestiaryModal.classList.add('flex');
    this._notifyOverlayChange();
  }

  renderBestiaryContent(progressModel) {
    if (!this.bestiaryContent || !progressModel) return;
    const allKeys = Object.keys(ENEMY_ARCHETYPES);
    const seenCount = progressModel.getEncounteredCount();
    const unlockedCount = progressModel.getUnlockedAchievementCount();
    const totalAch = ACHIEVEMENTS_DATA.length;

    if (this.bestiaryProgressText) {
      this.bestiaryProgressText.textContent = `👾 ${seenCount}/${allKeys.length} sombras descubiertas · 🏆 ${unlockedCount}/${totalAch} medallas`;
    }
    if (this.btnTabBestiary) {
      this.btnTabBestiary.textContent = `👾 Bestiario (${seenCount}/${allKeys.length})`;
    }
    if (this.btnTabAchievements) {
      this.btnTabAchievements.textContent = `🏆 Logros (${unlockedCount}/${totalAch})`;
    }

    if (this._bestiarySubTab === 'achievements') {
      const pct = Math.round((unlockedCount / Math.max(1, totalAch)) * 100);
      const cards = ACHIEVEMENTS_DATA.map((a) => {
        const done = progressModel.isAchievementUnlocked(a.id);
        return `<div class="menu-surface p-3 flex items-center gap-3 ${
          done ? 'border-amber-300/75 shadow-[0_0_16px_rgba(245,206,125,0.16)]' : 'border-purple-700/35 opacity-60'
        }">
          <div class="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0 border ${
            done
              ? 'bg-gradient-to-b from-amber-300/30 to-pink-500/20 border-amber-300/80'
              : 'bg-black/45 border-purple-700/40 grayscale'
          }">${done ? a.emoji : '🔒'}</div>
          <div class="min-w-0 flex-1 text-left">
            <div class="flex items-center justify-between gap-1">
              <span class="font-title font-bold text-xs sm:text-sm ${done ? 'text-amber-100' : 'text-purple-200'}">${a.title}</span>
              <span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                done
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
                  : 'bg-black/40 text-purple-300/75'
              }">${done ? '✓ Obtenido' : 'Bloqueado'}</span>
            </div>
            <p class="text-[11px] text-purple-100/85 mt-0.5 leading-snug">${a.desc}</p>
          </div>
        </div>`;
      }).join('');

      this.bestiaryContent.innerHTML = `
        <div class="bar-bg h-2 mb-3">
          <div class="h-full bg-gradient-to-r from-amber-400 via-yellow-200 to-pink-300 transition-all" style="width:${pct}%"></div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${cards}</div>
      `;
      return;
    }

    // Sub-pestaña Bestiario
    const pct = Math.round((seenCount / Math.max(1, allKeys.length)) * 100);
    const enemyCards = allKeys
      .map((key) => {
        const arch = ENEMY_ARCHETYPES[key];
        const meta = ENEMY_BESTIARY_META[key] || {
          weakTo: '✨ Luz de Confianza',
          trait: 'Sombra del laberinto',
          role: 'Sombra',
        };
        const entry = progressModel.getBestiaryEntry(key);
        const seen = Boolean(entry);
        const svg = ENEMY_SVGS[key] || '';

        if (!seen) {
          return `<div class="menu-surface p-2.5 flex items-center gap-2.5 border-purple-800/35 opacity-55 text-left">
            <div class="w-14 h-14 rounded-xl bg-black/55 border border-purple-700/35 flex items-center justify-center shrink-0 overflow-hidden">
              <div class="scale-55 brightness-0 opacity-45">${svg || '<span class="text-2xl">?</span>'}</div>
            </div>
            <div class="min-w-0 flex-1">
              <div class="font-title font-bold text-xs text-purple-300">???</div>
              <div class="text-[10px] text-purple-300/70 mt-0.5">${meta.role} · Aún sin descubrir</div>
            </div>
          </div>`;
        }

        return `<div class="menu-surface p-2.5 flex items-start gap-2.5 border-amber-400/45 text-left">
          <div class="w-14 h-14 rounded-xl bg-[#0e071c] border border-pink-400/40 flex items-center justify-center shrink-0 overflow-hidden">
            <div class="scale-[0.56]">${svg}</div>
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1">
              <span class="font-title font-bold text-xs text-amber-100 truncate">${arch.name}</span>
              <span class="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-950/80 border border-purple-400/40 text-purple-200 shrink-0">${meta.role}</span>
            </div>
            <div class="text-[10px] text-pink-200/90 italic truncate mt-0.5">${arch.quotes?.[0] || ''}</div>
            <div class="flex flex-wrap items-center gap-1 mt-1 text-[9px] font-bold">
              <span class="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-300/40 text-amber-200">Débil: ${meta.weakTo}</span>
              <span class="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 text-emerald-200">Vencidos: ${entry.defeated || 0}</span>
            </div>
            <div class="text-[9px] text-purple-200/80 mt-0.5">${meta.trait} · HP base ${arch.baseHp} · ATQ ${arch.baseAtk}</div>
          </div>
        </div>`;
      })
      .join('');

    this.bestiaryContent.innerHTML = `
      <div class="bar-bg h-2 mb-3">
        <div class="h-full bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300 transition-all" style="width:${pct}%"></div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${enemyCards}</div>
    `;
  }

  togglePause({ settings, slots, callbacks } = {}) {
    if (!this.pauseModal) return false;
    if (!this.pauseModal.classList.contains('hidden')) {
      this.pauseModal.classList.add('hidden');
      this.pauseModal.classList.remove('flex');
      this._notifyOverlayChange();
      return false;
    }

    this.closeOverlays();
    this.syncPauseControls(settings);
    this.renderPauseSlots(slots, callbacks);
    this.pauseModal.classList.remove('hidden');
    this.pauseModal.classList.add('flex');
    this._notifyOverlayChange();
    return true;
  }

  syncPauseControls(settings) {
    if (!settings) return;
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    const setText = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    const setChecked = (id, chk) => {
      const el = document.getElementById(id);
      if (el) el.checked = Boolean(chk);
    };

    const mPct = Math.round((settings.musicVolume ?? 0.85) * 100);
    const sPct = Math.round((settings.sfxVolume ?? 0.9) * 100);
    const sens = Number(settings.mouseSensitivity ?? 1.0);

    setVal('set-music-vol', String(mPct));
    setText('set-music-val', `${mPct}%`);
    setVal('set-sfx-vol', String(sPct));
    setText('set-sfx-val', `${sPct}%`);
    setVal('set-mouse-sens', String(Math.round(sens * 100)));
    setText('set-sens-val', `${sens.toFixed(1)}×`);
    setChecked('set-invert-y', settings.invertY);
    setVal('set-quality', settings.quality || 'high');
    setVal('set-touch-mode', settings.showTouchControls || 'auto');
    setChecked('set-bloom', settings.bloom);
    setChecked('set-auto-quality', settings.autoQuality);
    setChecked('set-show-fps', settings.showFps);
  }

  renderPauseSlots(slots = [], { onSaveSlot, onLoadSlot, onExportSlot, onDeleteSlot } = {}) {
    if (!this.pauseSlotsList) return;
    this.pauseSlotsList.innerHTML = slots
      .map(({ slot, active, summary }) => {
        const timeStr = summary ? formatSaveTime(summary.savedAt) : '';
        const deviceStr = summary ? sanitizeDeviceLabel(summary.device || '💻 Dispositivo') : '';
        return `<div class="save-slot-card ${active ? 'is-active' : ''} flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="font-title font-bold text-amber-200 text-xs">Ranura ${slot}</span>
              ${active ? '<span class="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-100 font-bold">Activa</span>' : ''}
              ${summary ? `<span class="text-[10px] text-amber-200/85">· 🕒 ${timeStr}</span>` : ''}
              ${summary ? `<span class="text-[10px] text-cyan-200/85">· ${deviceStr}</span>` : ''}
            </div>
            <div class="text-[10px] text-purple-100/90 mt-0.5">
              ${
                summary
                  ? `🗺️ Reino ${summary.stageNumber}/15 · Nv.${summary.level} · ❤️ ${summary.lives}/7 · 🍳 ${summary.cookedCount}/${RECIPE_KEYS.length} · 💌 ${summary.lettersCount}/15`
                  : '<span class="italic text-purple-300/65">Ranura vacía</span>'
              }
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 shrink-0">
            <button type="button" data-pause-save="${slot}" class="gold-btn px-2.5 py-1 text-[10px]">💾 Guardar</button>
            <button type="button" data-pause-load="${slot}" ${!summary ? 'disabled' : ''} class="pad-btn px-2.5 py-1 text-[10px] font-bold ${!summary ? 'opacity-35' : ''}">📂 Cargar</button>
            <button type="button" data-pause-export="${slot}" ${!summary ? 'disabled' : ''} title="Exportar copia .json" class="pad-btn px-2 py-1 text-[10px] font-bold ${!summary ? 'opacity-35' : ''}">📤</button>
            <button type="button" data-pause-delete="${slot}" ${!summary ? 'disabled' : ''} title="Borrar ranura" class="pad-btn px-2 py-1 text-[10px] font-bold border-rose-400/55 text-rose-200 ${!summary ? 'opacity-35' : ''}">🗑️</button>
          </div>
        </div>`;
      })
      .join('');

    this.pauseSlotsList.querySelectorAll('[data-pause-save]').forEach((btn) => {
      btn.addEventListener('click', () => onSaveSlot?.(Number(btn.dataset.pauseSave)));
    });
    this.pauseSlotsList.querySelectorAll('[data-pause-load]').forEach((btn) => {
      btn.addEventListener('click', () => onLoadSlot?.(Number(btn.dataset.pauseLoad)));
    });
    this.pauseSlotsList.querySelectorAll('[data-pause-export]').forEach((btn) => {
      btn.addEventListener('click', () => onExportSlot?.(Number(btn.dataset.pauseExport)));
    });
    this.pauseSlotsList.querySelectorAll('[data-pause-delete]').forEach((btn) => {
      btn.addEventListener('click', () => onDeleteSlot?.(Number(btn.dataset.pauseDelete)));
    });
  }

  toggleBigMap(world, player, gameState, minimapView) {
    if (!this.mapModal) return;
    if (!this.mapModal.classList.contains('hidden')) {
      this.mapModal.classList.add('hidden');
      this.mapModal.classList.remove('flex');
      this._notifyOverlayChange();
      return;
    }

    this.closeOverlays();
    this.setInGameMenuNavVisible(true);
    this.syncBigMap(world, player, gameState, minimapView);
    this.mapModal.classList.remove('hidden');
    this.mapModal.classList.add('flex');
    this._notifyOverlayChange();
  }

  syncBigMap(world, player, gameState, minimapView) {
    if (!this.bigMapCanvas) return;
    minimapView.renderToCanvas(this.bigMapCanvas, { world, player, gameState });
    const enemiesLeft = world.objects.filter((o) => o.type === 'enemy' && !o.defeated).length;
    const exploredPct = world.getExploredPercentage();
    if (this.bigMapTitle) {
      this.bigMapTitle.textContent = `Reino ${world.levelNumber}/${world.totalLevels} · ${world.levelName}`;
    }
    if (this.bigMapMeta) {
      this.bigMapMeta.textContent = `Laberinto ${world.size}×${world.size} · Enemigos restantes: ${enemiesLeft}`;
    }
    if (this.bigMapPct) {
      this.bigMapPct.textContent = `${exploredPct}%`;
    }
    if (this.bigMapProgressBar) {
      this.bigMapProgressBar.style.width = `${exploredPct}%`;
    }
  }

  toggleStats(player, world, onEatFood) {
    if (!this.statsModal) return;
    if (!this.statsModal.classList.contains('hidden')) {
      this.statsModal.classList.add('hidden');
      this.statsModal.classList.remove('flex');
      this._notifyOverlayChange();
      return;
    }

    this.closeOverlays();
    this.setInGameMenuNavVisible(true);
    this.renderStatsContent(player, world, onEatFood);
    this.statsModal.classList.remove('hidden');
    this.statsModal.classList.add('flex');
    this._notifyOverlayChange();
  }

  renderStatsContent(player, world, onEatFood) {
    if (!this.statsContent) return;
    const hearts = '❤️'.repeat(player.lives) + '🖤'.repeat(Math.max(0, player.maxLives - player.lives));
    const cap = player.getMaxFoodCapacity();
    const totalFood = player.getTotalFoodCount();
    const xpPct = Math.min(100, Math.round((player.xp / Math.max(1, player.nextXp)) * 100));
    const effAtk = player.getEffectiveAtk ? player.getEffectiveAtk() : player.atk;
    const effDef = player.getEffectiveDef ? player.getEffectiveDef() : player.def;
    const effCrit = player.getEffectiveCritChance ? player.getEffectiveCritChance() : player.critChance;

    const statusBadges = [];
    if (player.isPoisoned) {
      statusBadges.push('<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-lime-950/80 border border-lime-400/70 text-lime-200">🤢 Envenenada</span>');
    }
    if (player.isConstipated) {
      statusBadges.push('<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-950/80 border border-amber-400/70 text-amber-200">😖 Estreñida (-50% vel.)</span>');
    }
    if (player.isCrouching) {
      statusBadges.push('<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-950/80 border border-cyan-400/60 text-cyan-200">🤫 En Sigilo</span>');
    }
    const satietyPct = player.getSatietyPct ? player.getSatietyPct() : 100;
    const constipPct = player.getConstipationPct ? player.getConstipationPct() : 0;

    const movesHtml = MOVE_KEYS.map((k) => {
      const m = player.getMoveInfo ? player.getMoveInfo(k) : MOVES_DATA[k];
      const cur = player.pp[k] ?? 0;
      const pct = Math.round((cur / m.maxPp) * 100);
      const statLine =
        m.category === 'heal'
          ? `💚 Cura ${m.healPct ?? 45}% HP · 🎯 ${m.accuracy ?? 100}%`
          : `💥 ${m.powerPct ?? 100}% ATQ (~${Math.round((effAtk * (m.powerPct ?? 100)) / 100)}) · 🎯 ${m.accuracy ?? 100}%`;
      return `<div class="menu-surface p-2.5 ${m.evolved ? 'border-amber-400/65' : 'border-purple-400/25'}">
        <div class="flex justify-between items-center font-bold text-[11px] gap-1">
          <span class="truncate text-amber-100">${m.emoji} ${m.name}</span>
          <span class="shrink-0 tabular-nums ${cur === 0 ? 'text-rose-400' : 'text-emerald-300'}">PP ${cur}/${m.maxPp}</span>
        </div>
        <div class="text-[10px] text-amber-200/90 mt-0.5">${statLine}</div>
        <div class="bar-bg h-1.5 mt-1.5"><div class="h-full bg-gradient-to-r from-pink-400 to-amber-300" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');

    const carriedFoodKeys = RECIPE_KEYS.filter((k) => (player.foods[k] || 0) > 0);
    const foodsHtml =
      carriedFoodKeys.length === 0
        ? `<div class="col-span-2 menu-surface p-2.5 text-center text-[11px] text-purple-200/80">🧺 No llevas comida · cocina en un fogón 🍳</div>`
        : carriedFoodKeys
            .map((key) => {
              const count = player.foods[key] || 0;
              const goldenCount = player.goldenFoods?.[key] || 0;
              const f = RECIPES_DATA[key];
              const isOp = f.tier === 'overpowered';
              const goldTag = goldenCount > 0 ? ` <span class="text-yellow-300">✨${goldenCount}</span>` : '';
              return `<button data-eat-food="${key}" class="stats-eat-btn pad-btn p-2.5 text-left text-[11px] font-bold ${
                goldenCount > 0 ? 'border-yellow-300/80' : isOp ? 'border-orange-400/80' : 'border-amber-300/60'
              }">
                <div class="flex justify-between items-center gap-1">
                  <span class="truncate">${f.emoji} ${f.name}${goldTag}</span>
                  <span class="text-amber-200 shrink-0">×${count}</span>
                </div>
                <div class="text-[9px] text-emerald-200/90 mt-0.5 truncate">${f.shortEffect}</div>
              </button>`;
            })
            .join('');

    const equippedSummaryHtml = [
      { slot: 'weapon', icon: '⚔️', label: 'Arma' },
      { slot: 'armor', icon: '🛡️', label: 'Armad.' },
      { slot: 'accessory', icon: '👑', label: 'Acces.' },
    ]
      .map(({ slot, icon, label }) => {
        const it = player.equipped?.[slot] ? EQUIPMENT_CATALOG[player.equipped[slot]] : null;
        if (!it) {
          return `<div class="menu-surface px-2 py-1.5 text-center opacity-55"><div class="text-[9px] text-purple-300">${icon} ${label}</div><div class="text-[10px] italic">Vacío</div></div>`;
        }
        const rm = RARITY_META[it.rarity] || RARITY_META.common;
        return `<div class="menu-surface px-2 py-1.5 text-center border-amber-300/45"><div class="text-[9px] text-amber-200">${icon} ${label} · <span class="rarity-pill ${rm.badgeClass}">${rm.label}</span></div><div class="text-[10px] font-bold text-amber-100 truncate mt-0.5">${it.name}</div></div>`;
      })
      .join('');

    this.statsContent.innerHTML = `
      <div class="menu-surface p-3 border-pink-400/40 flex flex-col sm:flex-row sm:items-center gap-3">
        <div class="flex items-center gap-3 flex-1 min-w-0">
          <div class="w-16 h-16 rounded-full bg-indigo-950/90 border-2 border-pink-300/85 shadow-[0_0_16px_rgba(244,114,182,0.35)] flex items-center justify-center shrink-0">
            ${SUSANA_PORTRAIT_SVG('w-14 h-14')}
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center flex-wrap gap-1.5">
              <span class="font-title font-bold text-amber-100 text-base">Susana</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400/20 border border-amber-300/55 text-amber-200">Nivel ${player.level}</span>
              ${statusBadges.join('')}
            </div>
            <div class="text-[11px] text-pink-200/95 mt-0.5 truncate">🗺️ Reino ${world.levelNumber}/${world.totalLevels} · ${world.levelName}</div>
            <div class="text-xs mt-1 tracking-wide" title="Vidas restantes">${hearts} <span class="text-[10px] text-rose-200/90 font-bold">(${player.lives}/${player.maxLives})</span></div>
            <div class="mt-1.5">
              <div class="flex justify-between text-[9px] font-bold text-amber-200/85 mb-0.5">
                <span>🌟 Experiencia</span>
                <span class="tabular-nums">${player.xp}/${player.nextXp} XP (${xpPct}%)</span>
              </div>
              <div class="bar-bg h-1.5"><div class="h-full bg-gradient-to-r from-amber-500 to-yellow-300" style="width:${xpPct}%"></div></div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center">
        <div class="stat-tile border-rose-400/35">
          <div class="text-[9px] font-bold text-rose-200">💗 Corazón</div>
          <div class="font-extrabold text-amber-100 text-xs sm:text-sm tabular-nums">${player.hp}/${player.maxHp}</div>
        </div>
        <div class="stat-tile border-violet-400/35">
          <div class="text-[9px] font-bold text-violet-200">✨ Calma</div>
          <div class="font-extrabold text-amber-100 text-xs sm:text-sm tabular-nums">${player.mp}/${player.maxMp}</div>
        </div>
        <div class="stat-tile border-pink-400/35">
          <div class="text-[9px] font-bold text-pink-200">⚔️ Valentía</div>
          <div class="font-extrabold text-amber-100 text-xs sm:text-sm tabular-nums">${effAtk}</div>
        </div>
        <div class="stat-tile border-sky-400/35">
          <div class="text-[9px] font-bold text-sky-200">🛡️ Defensa</div>
          <div class="font-extrabold text-amber-100 text-xs sm:text-sm tabular-nums">${effDef}</div>
        </div>
        <div class="stat-tile border-yellow-400/35">
          <div class="text-[9px] font-bold text-yellow-200">⚡ Crítico</div>
          <div class="font-extrabold text-amber-100 text-xs sm:text-sm tabular-nums">${Math.round(effCrit * 100)}%</div>
        </div>
        <div class="stat-tile border-amber-400/35">
          <div class="text-[9px] font-bold text-amber-200">🌟 Vínculo</div>
          <div class="font-extrabold text-amber-100 text-xs sm:text-sm tabular-nums">${Math.round(player.bondGauge || 0)}%</div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2">
        <div class="menu-surface p-2.5 border-emerald-400/30">
          <div class="flex justify-between text-[10px] font-bold text-emerald-200 mb-1">
            <span>🍽️ Saciedad (Hambre)</span>
            <span class="tabular-nums">${satietyPct}%</span>
          </div>
          <div class="bar-bg h-2"><div class="h-full ${satietyPct <= 25 ? 'bg-rose-500' : 'bg-gradient-to-r from-emerald-500 to-lime-300'}" style="width:${satietyPct}%"></div></div>
        </div>
        <div class="menu-surface p-2.5 border-amber-400/30">
          <div class="flex justify-between text-[10px] font-bold text-amber-200 mb-1">
            <span>🚽 Estreñimiento</span>
            <span class="tabular-nums">${constipPct}%</span>
          </div>
          <div class="bar-bg h-2"><div class="h-full ${player.isConstipated ? 'bg-rose-600' : 'bg-gradient-to-r from-amber-700 to-amber-400'}" style="width:${constipPct}%"></div></div>
        </div>
      </div>

      <div>
        <div class="menu-section-title">
          <span>⚔️ Movimientos y PP</span>
          <span class="font-sans text-[10px] font-semibold text-purple-200/80">Restaura en Fuentes ⛲ o Cristales 🔮</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">${movesHtml}</div>
      </div>

      <div>
        <div class="menu-section-title">
          <span>⚔️ Equipamiento de Susana</span>
          <button type="button" id="btn-stats-open-equip" class="pad-btn px-2 py-0.5 text-[10px] font-bold border-amber-300/65 text-amber-100">Cambiar →</button>
        </div>
        <div class="grid grid-cols-3 gap-1.5">${equippedSummaryHtml}</div>
      </div>

      <div>
        <div class="menu-section-title">
          <span>${player.hasBackpack ? '🎒 Comidas Rápidas' : '🧺 Cesta Rápida'}</span>
          <span class="font-sans text-[11px] font-bold text-pink-200">${totalFood}/${cap} comidas</span>
        </div>
        <div class="grid grid-cols-2 gap-1.5">${foodsHtml}</div>
      </div>

      <div class="flex flex-wrap gap-1.5 pt-2 border-t border-amber-400/20 text-[10px] font-bold">
        <span class="px-2.5 py-1 rounded-full bg-black/40 border ${player.hasBackpack ? 'border-pink-400 text-pink-200' : 'border-purple-700/40 opacity-45'}">🎒 Mochila</span>
        <span class="px-2.5 py-1 rounded-full bg-black/40 border ${player.hasKey ? 'border-amber-400 text-amber-200' : 'border-purple-700/40 opacity-45'}">🔑 Llave</span>
        <span class="px-2.5 py-1 rounded-full bg-black/40 border ${player.hasBow ? 'border-pink-400 text-pink-200' : 'border-purple-700/40 opacity-45'}">🎀 Moño</span>
        <span class="px-2.5 py-1 rounded-full bg-black/40 border ${player.hasThread ? 'border-rose-400 text-rose-200' : 'border-purple-700/40 opacity-45'}">🧵 Hilo Rojo</span>
        <span class="px-2.5 py-1 rounded-full bg-black/40 border border-amber-400/50 text-amber-200">✨ ${player.spices || 0} Especias</span>
        <span class="px-2.5 py-1 rounded-full bg-black/40 border border-purple-400/40 text-purple-200">⚔️ ${player.defeated} vencidos</span>
      </div>
      ${
        (player.perks || []).length > 0
          ? `<div class="menu-surface p-2.5 border-amber-400/35">
              <div class="menu-section-title mb-1.5"><span>🌟 Talentos Permanentes Activos</span></div>
              <div class="flex flex-wrap gap-1.5">${player.perks
                .map((pk) => {
                  const p = PERKS_DATA[pk];
                  return p
                    ? `<span title="${p.desc}" class="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-950/65 border border-amber-400/55 text-amber-100">${p.emoji} ${p.name}</span>`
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
    this.statsContent.querySelector('#btn-stats-open-equip')?.addEventListener('click', () => {
      this._onTabSwitch?.('equipment');
    });
  }

  // ==========================================================
  // MENÚ DEDICADO: EQUIPAMIENTO DE LA GATA (Visor 3D RPG + Paper-Doll + Armería)
  // ==========================================================
  _bindEquipmentStageControls() {
    const syncAutoBtn = () => {
      if (!this.btnEquipAutoRot || !this.equipmentPreview3D) return;
      this.btnEquipAutoRot.classList.toggle('is-active', Boolean(this.equipmentPreview3D.autoRotate));
    };

    document.getElementById('btn-equip-rot-left')?.addEventListener('click', () => {
      this._ensureEquipmentPreview3D();
      this.equipmentPreview3D?.rotateBy(-0.55);
      syncAutoBtn();
    });
    document.getElementById('btn-equip-rot-right')?.addEventListener('click', () => {
      this._ensureEquipmentPreview3D();
      this.equipmentPreview3D?.rotateBy(0.55);
      syncAutoBtn();
    });
    document.getElementById('btn-equip-view-front')?.addEventListener('click', () => {
      this._ensureEquipmentPreview3D();
      this.equipmentPreview3D?.setAutoRotate(false);
      this.equipmentPreview3D?.focusSlot('front');
      syncAutoBtn();
    });
    document.getElementById('btn-equip-view-back')?.addEventListener('click', () => {
      this._ensureEquipmentPreview3D();
      this.equipmentPreview3D?.setAutoRotate(false);
      this.equipmentPreview3D?.focusSlot('back');
      syncAutoBtn();
    });
    this.btnEquipAutoRot?.addEventListener('click', () => {
      this._ensureEquipmentPreview3D();
      this.equipmentPreview3D?.toggleAutoRotate();
      syncAutoBtn();
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('resize', () => {
        if (this.equipmentModal && !this.equipmentModal.classList.contains('hidden')) {
          this.equipmentPreview3D?.resize();
        }
      });
    }
  }

  _ensureEquipmentPreview3D() {
    if (this.equipmentPreview3D || !this.equipmentPreviewCanvas) return;
    this.equipmentPreview3D = new EquipmentPreview3D(this.equipmentPreviewCanvas);
  }

  _getActiveEquipmentPreviewItem() {
    const id = this._equipHoverItemId || this._equipPreviewItemId;
    return id ? EQUIPMENT_CATALOG[id] || null : null;
  }

  toggleEquipment(player, callbacks = {}) {
    if (!this.equipmentModal) return;
    if (!this.equipmentModal.classList.contains('hidden')) {
      this.equipmentPreview3D?.stop();
      this._equipPreviewItemId = null;
      this._equipHoverItemId = null;
      this.equipmentModal.classList.add('hidden');
      this.equipmentModal.classList.remove('flex');
      this._notifyOverlayChange();
      return;
    }

    this.closeOverlays();
    this.setInGameMenuNavVisible(true);
    this._equipPreviewItemId = null;
    this._equipHoverItemId = null;
    this._equipLastPlayer = player;
    this._equipLastCallbacks = callbacks;

    this.equipmentModal.classList.remove('hidden');
    this.equipmentModal.classList.add('flex');

    this._ensureEquipmentPreview3D();
    this.renderEquipmentContent(player, callbacks);
    if (this.equipmentPreview3D) {
      this.equipmentPreview3D.setEquipped(player.equipped);
      this.equipmentPreview3D.focusSlot('front');
      this.equipmentPreview3D.start();
      if (this.btnEquipAutoRot) {
        this.btnEquipAutoRot.classList.toggle('is-active', Boolean(this.equipmentPreview3D.autoRotate));
      }
      requestAnimationFrame(() => this.equipmentPreview3D?.resize());
    }
    this._notifyOverlayChange();
  }

  _renderEquipmentHero(player, callbacks = {}) {
    if (!player) return;
    const { onUnequip } = callbacks;
    const previewItem = this._getActiveEquipmentPreviewItem();
    const isPreviewingNew = Boolean(previewItem && player.equipped?.[previewItem.slot] !== previewItem.id);

    // 1. Actualizar modelo 3D de Susana con el equipo actual o el que se está probando
    const visualEquipped = isPreviewingNew
      ? { ...player.equipped, [previewItem.slot]: previewItem.id }
      : { ...player.equipped };
    this.equipmentPreview3D?.setEquipped(visualEquipped);

    // 2. Etiqueta superior sobre el escenario 3D
    if (this.equipmentPreviewBadge) {
      this.equipmentPreviewBadge.classList.toggle('is-previewing', isPreviewingNew);
      if (isPreviewingNew) {
        const rm = RARITY_META[previewItem.rarity] || RARITY_META.common;
        this.equipmentPreviewBadge.innerHTML = `
          <span class="truncate">👁️ Probando: <strong>${previewItem.name}</strong></span>
          <div class="flex items-center gap-1 shrink-0">
            <span class="rarity-pill ${rm.badgeClass}">${rm.label}</span>
            ${
              this._equipPreviewItemId
                ? '<button type="button" id="btn-equip-clear-preview" class="text-[9px] px-1.5 py-0.5 rounded bg-black/50 border border-cyan-300/60 text-cyan-100 font-bold">↩️</button>'
                : ''
            }
          </div>
        `;
        this.equipmentPreviewBadge
          .querySelector('#btn-equip-clear-preview')
          ?.addEventListener('click', () => {
            this._equipPreviewItemId = null;
            this._equipHoverItemId = null;
            this.renderEquipmentContent(player, callbacks);
          });
      } else {
        this.equipmentPreviewBadge.innerHTML = `
          <span class="truncate">✨ Susana · Nv.${player.level}</span>
          <span class="text-[9px] text-amber-200/80 shrink-0">Vista 3D</span>
        `;
      }
    }

    // 3. Ranuras Paper-Doll (Accesorio / Armadura / Arma) estilo RPG clásico
    if (this.equipmentPaperdollSlots) {
      const slotMeta = [
        { key: 'accessory', icon: '👑', label: 'Accesorio', zone: 'Cabeza / Cuello' },
        { key: 'armor', icon: '🛡️', label: 'Armadura', zone: 'Cuerpo / Capa' },
        { key: 'weapon', icon: '⚔️', label: 'Arma', zone: 'Mano / Costado' },
      ];

      this.equipmentPaperdollSlots.innerHTML = slotMeta
        .map(({ key, icon, label, zone }) => {
          const equippedId = player.equipped?.[key];
          const equippedItem = equippedId ? EQUIPMENT_CATALOG[equippedId] : null;
          const slotPreview = isPreviewingNew && previewItem.slot === key ? previewItem : null;
          const displayItem = slotPreview || equippedItem;
          const rm = displayItem ? RARITY_META[displayItem.rarity] || RARITY_META.common : null;

          if (!displayItem) {
            return `<div class="equip-slot-card is-empty" data-paperdoll-slot="${key}">
              <div class="flex items-center gap-2">
                <div class="equip-slot-icon">${icon}</div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-[10px] font-extrabold text-purple-200/85">${label} <span class="font-normal text-purple-300/60">· ${zone}</span></span>
                    <span class="text-[9px] text-purple-300/55">Vacío</span>
                  </div>
                  <div class="text-[10px] text-purple-300/65 italic">Toca para ver ${label.toLowerCase()}s</div>
                </div>
              </div>
            </div>`;
          }

          return `<div class="equip-slot-card is-filled ${slotPreview ? 'is-previewing' : ''}" data-paperdoll-slot="${key}" style="border-color:${rm.glowRgba}">
            <div class="flex items-center gap-2">
              <div class="equip-slot-icon" style="border-color:${rm.glowRgba}">${icon}</div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-1">
                  <span class="text-[10px] font-extrabold ${slotPreview ? 'text-cyan-200' : 'text-amber-200'}">${
                    slotPreview ? `👁️ Probando ${label}` : label
                  }</span>
                  <span class="rarity-pill ${rm.badgeClass}">${rm.label}</span>
                </div>
                <div class="font-bold text-[11px] sm:text-xs text-amber-100 truncate">${displayItem.name}</div>
                <div class="text-[9px] text-emerald-200/95 truncate">${formatEquipmentStats(displayItem)}</div>
              </div>
              ${
                equippedItem && !slotPreview
                  ? `<button type="button" data-unequip-slot="${key}" class="pad-btn px-2 py-1 text-[10px] font-bold border-rose-400/55 text-rose-200 shrink-0">Quitar</button>`
                  : ''
              }
            </div>
          </div>`;
        })
        .join('');

      this.equipmentPaperdollSlots.querySelectorAll('[data-paperdoll-slot]').forEach((card) => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          const slotKey = card.dataset.paperdollSlot;
          this._equipSlotFilter = this._equipSlotFilter === slotKey ? 'all' : slotKey;
          this.equipmentPreview3D?.setAutoRotate(false);
          this.equipmentPreview3D?.focusSlot(slotKey);
          if (this.btnEquipAutoRot) this.btnEquipAutoRot.classList.remove('is-active');
          this.renderEquipmentContent(player, callbacks);
        });
      });

      this.equipmentPaperdollSlots.querySelectorAll('[data-unequip-slot]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const slotKey = btn.dataset.unequipSlot;
          onUnequip?.(slotKey);
          this._equipPreviewItemId = null;
          this._equipHoverItemId = null;
          this.equipmentPreview3D?.setEquipped(player.equipped);
          this.equipmentPreview3D?.triggerEquipEffect({ rarity: 'common', slot: slotKey, unequip: true });
          this.renderEquipmentContent(player, callbacks);
        });
      });
    }

    // 4. Tabla de Atributos RPG en vivo con flechas de comparativa (ATQ / DEF / HP / MP / CRIT)
    if (this.equipmentRpgStats) {
      const cmp = computeEquipmentPreviewStats(player, isPreviewingNew ? previewItem : null);
      const statRows = [
        { icon: '❤️', label: 'HP', cur: cmp.current.maxHp, next: cmp.projected.maxHp, d: cmp.delta.maxHp, suffix: '' },
        { icon: '✨', label: 'MP', cur: cmp.current.maxMp, next: cmp.projected.maxMp, d: cmp.delta.maxMp, suffix: '' },
        { icon: '⚔️', label: 'ATQ', cur: cmp.current.atk, next: cmp.projected.atk, d: cmp.delta.atk, suffix: '' },
        { icon: '🛡️', label: 'DEF', cur: cmp.current.def, next: cmp.projected.def, d: cmp.delta.def, suffix: '' },
        { icon: '⚡', label: 'CRIT', cur: cmp.current.critPct, next: cmp.projected.critPct, d: cmp.delta.critPct, suffix: '%' },
      ];

      this.equipmentRpgStats.innerHTML = `
        <div class="flex items-center justify-between gap-1 mb-1.5">
          <span class="text-[10px] font-extrabold text-amber-200 uppercase tracking-wider">📊 Atributos RPG</span>
          <span class="text-[9px] ${cmp.isDifferent ? 'text-cyan-200 font-bold' : 'text-purple-300/75'}">${
            cmp.isDifferent ? 'Comparando con pieza probada' : 'Totales con equipo actual'
          }</span>
        </div>
        <div class="grid grid-cols-5 gap-1">
          ${statRows
            .map((s) => {
              const cls = s.d > 0 ? 'is-up' : s.d < 0 ? 'is-down' : '';
              const deltaHtml =
                s.d > 0
                  ? `<div class="text-[9px] font-extrabold text-emerald-300 leading-tight">▲+${s.d}${s.suffix}</div>`
                  : s.d < 0
                    ? `<div class="text-[9px] font-extrabold text-rose-300 leading-tight">▼${s.d}${s.suffix}</div>`
                    : `<div class="text-[9px] text-purple-300/55 leading-tight">—</div>`;
              return `<div class="equip-stat-cell ${cls}">
                <div class="text-[9px] text-purple-200/80 font-bold">${s.icon} ${s.label}</div>
                <div class="text-[11px] font-extrabold ${s.d > 0 ? 'text-emerald-200' : s.d < 0 ? 'text-rose-200' : 'text-amber-100'}">${
                  s.d !== 0 ? `${s.next}${s.suffix}` : `${s.cur}${s.suffix}`
                }</div>
                ${deltaHtml}
              </div>`;
            })
            .join('')}
        </div>
      `;
    }
  }

  renderEquipmentContent(player, callbacks = {}) {
    if (!this.equipmentContent || !player) return;
    this._equipLastPlayer = player;
    this._equipLastCallbacks = callbacks;
    const { onEquip, onUnequip } = callbacks;
    const ownedSet = new Set(player.ownedEquipment || []);
    const ownedCount = ownedSet.size;
    const totalCount = EQUIPMENT_IDS.length;

    if (this.equipmentProgressText) {
      this.equipmentProgressText.textContent = `${ownedCount}/${totalCount} reliquias coleccionadas · Vista RPG 3D en vivo`;
    }

    // Actualizar escenario 3D, ranuras Paper-Doll y comparativa RPG
    this._renderEquipmentHero(player, callbacks);

    // Lista filtrada (por defecto: solo coleccionados para evitar saturar móvil)
    const allItems = EQUIPMENT_IDS.map((id) => EQUIPMENT_CATALOG[id]);
    const filtered = allItems
      .filter((it) => (this._equipViewMode === 'owned' ? ownedSet.has(it.id) : true))
      .filter((it) => (this._equipSlotFilter === 'all' ? true : it.slot === this._equipSlotFilter))
      .filter((it) => (this._equipRarityFilter === 'all' ? true : it.rarity === this._equipRarityFilter))
      .sort((a, b) => {
        const aEq = player.equipped?.[a.slot] === a.id ? 1 : 0;
        const bEq = player.equipped?.[b.slot] === b.id ? 1 : 0;
        if (aEq !== bEq) return bEq - aEq;
        const aOwn = ownedSet.has(a.id) ? 1 : 0;
        const bOwn = ownedSet.has(b.id) ? 1 : 0;
        if (aOwn !== bOwn) return bOwn - aOwn;
        if (a.tier !== b.tier) return b.tier - a.tier;
        return a.name.localeCompare(b.name);
      });

    const formatDeltaChip = (item) => {
      const curId = player.equipped?.[item.slot];
      if (!curId || curId === item.id) return '';
      const cur = EQUIPMENT_CATALOG[curId];
      if (!cur) return '';
      const diffs = [];
      const fields = [
        ['atk', 'ATQ'],
        ['def', 'DEF'],
        ['maxHp', 'HP'],
        ['maxMp', 'MP'],
      ];
      for (const [k, lbl] of fields) {
        const d = (item[k] || 0) - (cur[k] || 0);
        if (d > 0) diffs.push(`<span class="text-emerald-300">▲+${d} ${lbl}</span>`);
        else if (d < 0) diffs.push(`<span class="text-rose-300">▼${d} ${lbl}</span>`);
      }
      const cd = Math.round(((item.crit || 0) - (cur.crit || 0)) * 100);
      if (cd > 0) diffs.push(`<span class="text-emerald-300">▲+${cd}% CRIT</span>`);
      else if (cd < 0) diffs.push(`<span class="text-rose-300">▼${cd}% CRIT</span>`);
      return diffs.length > 0
        ? `<div class="flex flex-wrap gap-1.5 text-[9px] font-extrabold mt-1">${diffs.join(' ')}</div>`
        : '';
    };

    const listHtml =
      filtered.length === 0
        ? `<div class="menu-surface p-5 text-center space-y-2 col-span-1 sm:col-span-2">
            <div class="text-3xl">${this._equipViewMode === 'owned' ? '🧙‍♂️⚔️' : '🔍'}</div>
            <div class="font-title font-bold text-amber-200 text-sm">${
              ownedCount === 0 && this._equipViewMode === 'owned'
                ? 'Aún no tienes equipamiento en tu armería'
                : 'No hay reliquias en este filtro'
            }</div>
            <p class="text-[11px] text-purple-200/85 max-w-sm mx-auto leading-relaxed">
              ${
                ownedCount === 0 && this._equipViewMode === 'owned'
                  ? 'Intercambia platillos con el <strong>Gato Viejito Forastero 🧙‍♂️</strong>, abre cofres mágicos o abre el <strong>Catálogo</strong> para probarte las 40 reliquias en 3D.'
                  : 'Prueba otro filtro o abre el catálogo completo para probarte las 40 reliquias en 3D.'
              }
            </p>
            ${
              this._equipViewMode === 'owned'
                ? '<button type="button" data-equip-view="catalog" class="gold-btn px-4 py-1.5 text-xs">📖 Probar catálogo en 3D (40)</button>'
                : ''
            }
          </div>`
        : filtered
            .map((item) => {
              const rm = RARITY_META[item.rarity] || RARITY_META.common;
              const owned = ownedSet.has(item.id);
              const equipped = player.equipped?.[item.slot] === item.id;
              const isPinnedPreview = this._equipPreviewItemId === item.id;
              const slotIcon = item.slot === 'weapon' ? '⚔️' : item.slot === 'armor' ? '🛡️' : '👑';
              const previewBtn = !equipped
                ? `<button type="button" data-preview-id="${item.id}" title="Ver cómo le queda a Susana en 3D" class="pad-btn px-2 py-1 text-[10px] font-bold ${
                    isPinnedPreview
                      ? 'border-cyan-300/90 text-cyan-100 bg-cyan-900/50'
                      : 'border-purple-300/45 text-purple-100'
                  }">${isPinnedPreview ? '👁️ Viendo' : '👁️ Probar'}</button>`
                : '';
              const actionBtn = equipped
                ? `<button type="button" data-unequip-slot="${item.slot}" class="pad-btn px-2.5 py-1 text-[10px] font-bold border-emerald-300/80 text-emerald-200 shrink-0">✓ Quitar</button>`
                : owned
                  ? `<button type="button" data-equip-id="${item.id}" class="gold-btn px-2.5 py-1 text-[10px] shrink-0">Equipar</button>`
                  : `<span class="text-[10px] font-bold px-2 py-1 rounded-lg bg-black/45 border border-purple-700/40 text-purple-300/80 shrink-0">🔒 ${item.costFood}🍲</span>`;

              return `<div class="equip-item-card ${equipped ? 'is-equipped' : owned ? '' : 'is-locked'} ${
                isPinnedPreview ? 'is-previewing' : ''
              }" data-hover-preview-id="${item.id}" ${equipped ? `style="border-color:${rm.glowRgba}"` : ''}>
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center flex-wrap gap-1">
                      <span class="text-sm leading-none">${slotIcon}</span>
                      <span class="font-bold text-xs text-amber-100 truncate">${item.name}</span>
                      <span class="rarity-pill ${rm.badgeClass}">${rm.label}</span>
                    </div>
                    <div class="text-[10px] font-bold text-emerald-200/95 mt-1">${formatEquipmentStats(item)}</div>
                    ${formatDeltaChip(item)}
                    <p class="text-[10px] text-purple-200/80 mt-1 leading-snug">${item.desc}</p>
                  </div>
                  <div class="flex flex-col items-end gap-1 shrink-0">
                    ${actionBtn}
                    ${previewBtn}
                  </div>
                </div>
              </div>`;
            })
            .join('');

    this.equipmentContent.innerHTML = `
      <!-- Barra de vista (Mis reliquias / Catálogo) + filtros por ranura -->
      <div class="flex flex-col gap-1.5">
        <div class="flex items-center gap-1.5">
          <button type="button" data-equip-view="owned" class="ctrl-filter-btn flex-1 py-1.5 text-[11px] ${this._equipViewMode === 'owned' ? 'is-active' : ''}">🎒 Mis Reliquias (${ownedCount})</button>
          <button type="button" data-equip-view="catalog" class="ctrl-filter-btn flex-1 py-1.5 text-[11px] ${this._equipViewMode === 'catalog' ? 'is-active' : ''}">📖 Catálogo / Probador (${totalCount})</button>
        </div>

        <div class="equip-filter-strip">
          <button type="button" data-equip-slot="all" class="ctrl-filter-btn ${this._equipSlotFilter === 'all' ? 'is-active' : ''}">✨ Todo</button>
          <button type="button" data-equip-slot="weapon" class="ctrl-filter-btn ${this._equipSlotFilter === 'weapon' ? 'is-active' : ''}">⚔️ Armas</button>
          <button type="button" data-equip-slot="armor" class="ctrl-filter-btn ${this._equipSlotFilter === 'armor' ? 'is-active' : ''}">🛡️ Armaduras</button>
          <button type="button" data-equip-slot="accessory" class="ctrl-filter-btn ${this._equipSlotFilter === 'accessory' ? 'is-active' : ''}">👑 Accesorios</button>
          <span class="w-px h-4 bg-amber-400/25 mx-0.5 shrink-0"></span>
          <button type="button" data-equip-rarity="all" class="ctrl-filter-btn ${this._equipRarityFilter === 'all' ? 'is-active' : ''}">Todas</button>
          <button type="button" data-equip-rarity="common" class="ctrl-filter-btn ${this._equipRarityFilter === 'common' ? 'is-active' : ''}">Común</button>
          <button type="button" data-equip-rarity="rare" class="ctrl-filter-btn ${this._equipRarityFilter === 'rare' ? 'is-active' : ''}">Raro</button>
          <button type="button" data-equip-rarity="epic" class="ctrl-filter-btn ${this._equipRarityFilter === 'epic' ? 'is-active' : ''}">Épico</button>
          <button type="button" data-equip-rarity="legendary" class="ctrl-filter-btn ${this._equipRarityFilter === 'legendary' ? 'is-active' : ''}">Legendario</button>
        </div>
      </div>

      <!-- Lista scrolleable cómoda en móvil -->
      <div class="menu-scroll-inner grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[34dvh] overflow-y-auto pr-1">
        ${listHtml}
      </div>
    `;

    this.equipmentContent.querySelectorAll('[data-equip-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._equipViewMode = btn.dataset.equipView;
        this.renderEquipmentContent(player, callbacks);
      });
    });
    this.equipmentContent.querySelectorAll('[data-equip-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._equipSlotFilter = btn.dataset.equipSlot;
        if (this._equipSlotFilter !== 'all') {
          this.equipmentPreview3D?.focusSlot(this._equipSlotFilter);
        }
        this.renderEquipmentContent(player, callbacks);
      });
    });
    this.equipmentContent.querySelectorAll('[data-equip-rarity]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._equipRarityFilter = btn.dataset.equipRarity;
        this.renderEquipmentContent(player, callbacks);
      });
    });
    this.equipmentContent.querySelectorAll('[data-preview-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.dataset.previewId;
        const item = EQUIPMENT_CATALOG[itemId];
        if (!item) return;
        this._equipHoverItemId = null;
        if (this._equipPreviewItemId === itemId) {
          this._equipPreviewItemId = null;
        } else {
          this._equipPreviewItemId = itemId;
          this.equipmentPreview3D?.setAutoRotate(false);
          this.equipmentPreview3D?.focusSlot(item.slot);
          if (this.btnEquipAutoRot) this.btnEquipAutoRot.classList.remove('is-active');
        }
        this.renderEquipmentContent(player, callbacks);
      });
    });

    // Vista previa instantánea al pasar el ratón en escritorio
    const canHover = typeof window !== 'undefined' && window.matchMedia?.('(hover: hover)')?.matches;
    if (canHover) {
      this.equipmentContent.querySelectorAll('[data-hover-preview-id]').forEach((card) => {
        card.addEventListener('mouseenter', () => {
          const itemId = card.dataset.hoverPreviewId;
          if (!itemId || this._equipHoverItemId === itemId) return;
          this._equipHoverItemId = itemId;
          this._renderEquipmentHero(player, callbacks);
        });
        card.addEventListener('mouseleave', () => {
          if (!this._equipHoverItemId) return;
          this._equipHoverItemId = null;
          this._renderEquipmentHero(player, callbacks);
        });
      });
    }

    this.equipmentContent.querySelectorAll('[data-equip-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = btn.dataset.equipId;
        const item = EQUIPMENT_CATALOG[itemId];
        onEquip?.(itemId);
        this._equipPreviewItemId = null;
        this._equipHoverItemId = null;
        this.equipmentPreview3D?.setEquipped(player.equipped);
        if (item) {
          this.equipmentPreview3D?.triggerEquipEffect({ rarity: item.rarity, slot: item.slot });
        }
        this.renderEquipmentContent(player, callbacks);
      });
    });
    this.equipmentContent.querySelectorAll('[data-unequip-slot]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slotKey = btn.dataset.unequipSlot;
        onUnequip?.(slotKey);
        this._equipPreviewItemId = null;
        this._equipHoverItemId = null;
        this.equipmentPreview3D?.setEquipped(player.equipped);
        this.equipmentPreview3D?.triggerEquipEffect({ rarity: 'common', slot: slotKey, unequip: true });
        this.renderEquipmentContent(player, callbacks);
      });
    });
  }

  toggleBackpack(player, onEatFood) {
    if (!this.backpackModal) return;
    if (!this.backpackModal.classList.contains('hidden')) {
      this.backpackModal.classList.add('hidden');
      this.backpackModal.classList.remove('flex');
      this._notifyOverlayChange();
      return;
    }

    this.closeOverlays();
    this.setInGameMenuNavVisible(true);
    this.renderBackpackContent(player, onEatFood);
    this.backpackModal.classList.remove('hidden');
    this.backpackModal.classList.add('flex');
    this._notifyOverlayChange();
  }

  renderBackpackContent(player, onEatFood) {
    if (!this.backpackContent) return;
    const cap = player.getMaxFoodCapacity();
    const total = player.getTotalFoodCount();
    const pct = Math.min(100, Math.round((total / cap) * 100));

    if (this.backpackTitle) {
      this.backpackTitle.textContent = player.hasBackpack
        ? 'Mochila Aventurera de Susana'
        : 'Cesta Pequeña de Susana';
    }

    // Visualización de espacios ocupados vs libres
    const slotItems = [];
    for (const key of RECIPE_KEYS) {
      const count = player.foods[key] || 0;
      const goldenCount = player.goldenFoods?.[key] || 0;
      for (let i = 0; i < count; i++) {
        slotItems.push({
          emoji: RECIPES_DATA[key].emoji,
          name: RECIPES_DATA[key].name,
          isGolden: i < goldenCount,
        });
      }
    }
    const slotsHtml = Array.from({ length: cap })
      .map((_, i) => {
        const slot = slotItems[i];
        return `<div title="${slot ? `${slot.name}${slot.isGolden ? ' (Dorado ✨)' : ''}` : 'Espacio libre'}" class="h-10 rounded-xl border flex items-center justify-center text-base transition-all ${
          slot
            ? slot.isGolden
              ? 'bg-amber-900/55 border-yellow-300/85 shadow-[0_0_10px_rgba(253,224,71,0.3)]'
              : 'bg-amber-950/55 border-amber-400/65 shadow-inner'
            : 'bg-black/35 border-purple-700/35 text-purple-400/35 text-xs'
        }">${slot ? slot.emoji : '·'}</div>`;
      })
      .join('');

    const carriedKeys = RECIPE_KEYS.filter((key) => (player.foods[key] || 0) > 0);
    const foodRowsHtml =
      carriedKeys.length === 0
        ? `<div class="menu-surface p-4 text-center space-y-1.5 border-purple-700/35">
            <div class="text-2xl">🍳✨</div>
            <div class="font-bold text-amber-200 text-xs">Tu ${player.hasBackpack ? 'mochila' : 'cesta'} no tiene platillos todavía</div>
            <p class="text-[11px] text-purple-200/80">Busca un fogón 🍳 en el mapa para cocinar comida colombiana 🇨🇴, guatemalteca 🇬🇹 y clásica.</p>
          </div>`
        : carriedKeys
            .map((key) => {
              const f = RECIPES_DATA[key];
              const count = player.foods[key] || 0;
              const goldenCount = player.goldenFoods?.[key] || 0;
              const isOp = f.tier === 'overpowered';
              const goldTag =
                goldenCount > 0
                  ? `<span class="text-yellow-300 text-[9px] font-extrabold bg-yellow-500/15 border border-yellow-300/45 px-1.5 py-0.5 rounded-full">✨ ${goldenCount}</span>`
                  : '';
              const opTag = isOp
                ? '<span class="food-badge-op">🔥 ROTA</span>'
                : '<span class="food-badge-origin">' + (f.originLabel || '') + '</span>';
              return `<div class="menu-surface flex items-center justify-between gap-2 p-2.5 transition-all ${
                goldenCount > 0
                  ? 'border-yellow-300/75 shadow-[0_0_14px_rgba(253,224,71,0.12)]'
                  : isOp
                    ? 'border-orange-400/70'
                    : 'border-amber-400/55'
              }">
                <div class="flex items-start gap-2.5 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-black/40 border border-amber-300/30 flex items-center justify-center text-xl shrink-0">${f.emoji}</div>
                  <div class="min-w-0">
                    <div class="font-bold text-amber-100 text-xs flex items-center flex-wrap gap-1">
                      <span>${f.name}</span>
                      <span class="text-pink-300">×${count}</span>${goldTag}${opTag}
                    </div>
                    <div class="text-[10px] text-emerald-200/95 mt-0.5 leading-snug">✅ ${f.proText || f.shortEffect}</div>
                    ${f.conText ? `<div class="text-[10px] text-rose-300/95 mt-0.5 leading-snug">⚠️ ${f.conText}</div>` : ''}
                  </div>
                </div>
                <button data-bag-eat="${key}" class="bag-eat-btn shrink-0 gold-btn px-3 py-1.5 text-[11px]">🍴 Comer</button>
              </div>`;
            })
            .join('');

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
        (it) => `<div class="menu-surface p-2.5 ${
          it.have ? 'border-pink-400/55' : 'border-purple-800/35 opacity-50'
        }">
          <div class="flex items-center justify-between gap-1">
            <span class="font-bold text-[11px] ${it.have ? 'text-amber-200' : 'text-purple-300'}">${it.icon} ${it.name}</span>
            <span class="text-[9px] px-1.5 py-0.5 rounded-full ${it.have ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40' : 'bg-black/35 text-purple-300/70'}">${it.have ? '✓' : '🔒'}</span>
          </div>
          <div class="text-[10px] text-purple-200/85 mt-1 leading-snug">${it.have ? it.desc : 'Aún por encontrar en el laberinto'}</div>
        </div>`
      )
      .join('');

    this.backpackContent.innerHTML = `
      <div class="menu-surface p-3 ${player.hasBackpack ? 'border-pink-400/50' : 'border-amber-400/45'}">
        <div class="flex justify-between font-bold text-[11px] mb-1.5">
          <span class="text-amber-200">Capacidad de comida</span>
          <span class="text-pink-200 tabular-nums">${total}/${cap} espacios</span>
        </div>
        <div class="bar-bg h-2 mb-2.5">
          <div class="h-full bg-gradient-to-r from-pink-500 to-amber-300 transition-all" style="width:${pct}%"></div>
        </div>
        <div class="grid ${cap > 2 ? 'grid-cols-5' : 'grid-cols-2'} gap-1.5">${slotsHtml}</div>
        ${
          !player.hasBackpack
            ? '<p class="text-[10px] text-amber-200/95 mt-2.5 bg-amber-500/10 border border-amber-400/30 rounded-lg px-2.5 py-1.5">💡 Sin mochila solo caben <strong>2 comidas</strong>. ¡Encuentra la <strong>🎒 Mochila</strong> en el Mapa 1 o 2 para llevar hasta 10!</p>'
            : ''
        }
      </div>

      <div>
        <div class="menu-section-title"><span>🍲 Comidas Guardadas</span></div>
        <div class="space-y-2">${foodRowsHtml}</div>
      </div>

      <div>
        <div class="menu-section-title">
          <span>✨ Objetos y Reliquias</span>
          <span class="font-sans text-[10px] text-pink-200">💌 ${player.letters.length}/10 cartitas</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${relicsHtml}</div>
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
      this._notifyOverlayChange();
      return;
    }

    this.closeOverlays();
    this.setInGameMenuNavVisible(true);

    const total = 15;
    const found = letters.length;
    const pct = Math.min(100, Math.round((found / total) * 100));
    if (this.journalProgressText) {
      this.journalProgressText.textContent = `${found} de ${total} cartitas del corazón encontradas`;
    }
    if (this.journalProgressBar) {
      this.journalProgressBar.style.width = `${pct}%`;
    }

    this.journalList.innerHTML =
      found === 0
        ? `<div class="menu-surface p-6 text-center flex flex-col items-center gap-2">
            <div class="text-4xl opacity-80">💌✨</div>
            <div class="font-title font-bold text-amber-200 text-sm">Tu diario espera su primera cartita</div>
            <p class="text-xs text-purple-200/80 max-w-xs leading-relaxed">
              Explora los pasillos iluminados y rincones secretos del laberinto para reunir las 10 Cartitas del Corazón.
            </p>
          </div>`
        : letters
            .map(
              (text, i) => `
              <div class="letter-card flex items-start gap-3">
                <div class="wax-seal">#${i + 1}</div>
                <div class="min-w-0 flex-1">
                  <div class="text-[10px] uppercase tracking-wider font-extrabold text-pink-300/90 mb-0.5">💌 Cartita del Corazón #${i + 1}</div>
                  <p class="text-xs sm:text-sm text-purple-50/95 leading-relaxed italic">“${text}”</p>
                </div>
              </div>`
            )
            .join('');

    this.journalModal.classList.remove('hidden');
    this.journalModal.classList.add('flex');
    this._notifyOverlayChange();
  }

  toggleCookbook(player) {
    if (!this.cookbookModal.classList.contains('hidden')) {
      this.cookbookModal.classList.add('hidden');
      this.cookbookModal.classList.remove('flex');
      this._notifyOverlayChange();
      return;
    }

    this.closeOverlays();
    this.setInGameMenuNavVisible(true);
    this._lastCookPlayer = player;
    this.renderCookbookContent(player);
    this.cookbookModal.classList.remove('hidden');
    this.cookbookModal.classList.add('flex');
    this._notifyOverlayChange();
  }

  renderCookbookContent(player) {
    if (!player || !this.cookbookList) return;
    const discovered = RECIPE_KEYS.filter((k) => player.cooked[k]).length;
    const pct = Math.round((discovered / RECIPE_KEYS.length) * 100);
    if (this.cookbookProgressText) {
      this.cookbookProgressText.textContent = `${discovered}/${RECIPE_KEYS.length} platillos descubiertos · ✨ ${player.spices || 0} Especias`;
    }
    if (this.cookbookProgressBar) {
      this.cookbookProgressBar.style.width = `${pct}%`;
    }

    const keys = RECIPE_KEYS.filter((k) => {
      const f = RECIPES_DATA[k];
      if (this._cookFilter === 'special') return Boolean(f.requiresRecipe);
      if (this._cookFilter === 'colombia') return f.origin === 'colombia';
      if (this._cookFilter === 'guatemala') return f.origin === 'guatemala';
      if (this._cookFilter === 'overpowered') return f.tier === 'overpowered';
      if (this._cookFilter === 'balanced') return f.tier !== 'overpowered';
      return true;
    });

    this.cookbookList.innerHTML = keys
      .map((key) => {
        const f = RECIPES_DATA[key];
        const done = player.cooked[key];
        const unlocked = !f.requiresRecipe || player.hasUnlockedRecipe?.(key);
        const inBag = player.foods[key] || 0;
        const goldenCount = player.goldenFoods?.[key] || 0;
        const isOp = f.tier === 'overpowered';
        const rm = f.rarity ? RARITY_META[f.rarity] : null;
        const statusBadge = done
          ? '<span class="text-[9px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full border bg-emerald-500/20 text-emerald-200 border-emerald-400/50">✅ Lista</span>'
          : f.requiresRecipe
            ? unlocked
              ? '<span class="text-[9px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full border bg-amber-500/20 text-amber-200 border-amber-400/55">📜 Horno Esp.</span>'
              : `<span class="text-[9px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full border bg-black/45 text-purple-300 border-purple-600/40">🔒 ${f.costFood}🍲</span>`
            : '<span class="text-[9px] sm:text-[10px] font-extrabold px-2 py-0.5 rounded-full border bg-black/40 text-purple-300 border-purple-600/40">🔒 Fogón</span>';

        return `<div class="recipe-card ${done || unlocked ? '' : 'is-locked'} ${isOp ? 'border-orange-400/65' : ''}">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-start gap-2.5 min-w-0 flex-1">
              <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-xl sm:text-2xl shrink-0 border ${
                done
                  ? isOp
                    ? 'bg-orange-500/20 border-orange-300/75 shadow-[0_0_12px_rgba(251,146,60,0.28)]'
                    : 'bg-amber-500/15 border-amber-300/60 shadow-[0_0_12px_rgba(245,206,125,0.2)]'
                  : 'bg-black/40 border-purple-600/35 grayscale opacity-70'
              }">${f.emoji}</div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center flex-wrap gap-1">
                  <span class="font-title font-bold text-xs sm:text-sm ${done || unlocked ? 'text-amber-100' : 'text-purple-200'}">${f.name}</span>
                  ${rm ? `<span class="rarity-pill ${rm.badgeClass}">${rm.label}</span>` : ''}
                  ${f.originLabel ? `<span class="food-badge-origin">${f.originLabel}</span>` : ''}
                  ${isOp ? '<span class="food-badge-op">🔥 ROTA</span>' : '<span class="food-badge-bal">⚖️ Equil.</span>'}
                </div>
                <div class="text-[10px] sm:text-[11px] text-emerald-200/95 mt-1 leading-snug">✅ <strong>Pro:</strong> ${f.proText || f.shortEffect}</div>
                ${
                  f.conText
                    ? `<div class="text-[10px] sm:text-[11px] text-rose-300/95 mt-0.5 leading-snug">⚠️ <strong>Contra:</strong> ${f.conText}</div>`
                    : ''
                }
                <div class="text-[10px] text-pink-200/85 mt-1 bg-pink-500/10 border border-pink-400/25 rounded-lg px-2 py-0.5 inline-block">${f.upgrade}</div>
              </div>
            </div>
            <div class="shrink-0 flex flex-col items-end gap-1">
              ${statusBadge}
              ${
                done
                  ? `<span class="text-[10px] text-amber-200 font-bold">🧺 ×${inBag}${goldenCount > 0 ? ` · ✨${goldenCount}` : ''}</span>`
                  : ''
              }
            </div>
          </div>
        </div>`;
      })
      .join('');
  }

  playPortalWarp({ nextLevelNumber = 2, nextLevelName = 'Nuevo Reino', onPeak = null, onDone = null } = {}) {
    if (!this.portalWarpOverlay) {
      onPeak?.();
      onDone?.();
      return;
    }

    if (this.portalWarpEyebrow) {
      this.portalWarpEyebrow.textContent = `✦ VIAJANDO AL REINO ${nextLevelNumber} DE 15 ✦`;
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

    const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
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
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “Espejos por todas partes… ¡no dejaré que el autosabotaje nuble lo que siento!”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Mira tu reflejo como yo te veo, Susana: valiente, dulce y única…</em>”',
      ],
      11: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “Esta selva lunar es inmensa, pero tu cascabel resuena cada vez más cerca.”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Cada paso entre estas raíces nos acerca más a nuestro abrazo…</em>”',
      ],
      12: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “Cristales rotos brillando en la oscuridad… ¡juntos podemos sanar cualquier grieta!”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…No temas fallar, mi amor… siempre estaré orgulloso de ti…</em>”',
      ],
      13: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “La Forja de las Promesas arde fuerte, ¡pero mi cariño por ti brilla aún más!”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Siento el calor de tu valentía atravesando los muros…</em>”',
      ],
      14: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “El penúltimo puente bajo el eclipse. ¡Solo un reino más para llegar hasta ti!”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Ya casi puedo ver el brillo de tu moño rosa a lo lejos…</em>”',
      ],
      15: [
        '<strong class="text-pink-300">Susana 🤍🎀:</strong> “La inmensa Catedral Final. Detrás de La Soledad estás tú esperándome bajo la luna llena. ¡Allá voy, mi amor!”',
        '<strong class="text-amber-200">Eco del Gatote 🖤:</strong> “<em>…Aquí estoy, Susana… te espero en el corazón del Santuario…</em>”',
      ],
    };

    const lines = stories[levelData.number] || [
      '<strong class="text-pink-300">Susana 🤍🎀:</strong> “Un paso más cerca de ti…”',
    ];

    const chapterRoman = romans[levelData.number - 1] || String(levelData.number);
    if (this.storyBadge) {
      this.storyBadge.textContent = `✦ CAPÍTULO ${chapterRoman} · REINO ${levelData.number} DE 15 ✦`;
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
    this.reunionStats.innerHTML = `
      <span class="px-2.5 py-1 rounded-full bg-black/40 border border-amber-400/45">⭐ Nivel <strong>${player.level}</strong></span>
      <span class="px-2.5 py-1 rounded-full bg-black/40 border border-rose-400/45 text-rose-200">❤️ <strong>${player.lives}/${player.maxLives}</strong></span>
      <span class="px-2.5 py-1 rounded-full bg-black/40 border border-emerald-400/45 text-emerald-200">🍳 <strong>${cookedNames.length}/4</strong></span>
      <span class="px-2.5 py-1 rounded-full bg-black/40 border border-pink-400/45 text-pink-200">💌 <strong>${player.letters.length}/15</strong></span>
      <span class="px-2.5 py-1 rounded-full bg-black/40 border border-purple-400/45 text-purple-200">⚔️ <strong>${player.defeated}</strong> sombras</span>
    `;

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
          ? '😵‍💫🍲'
          : isPoison
            ? '🤢💩'
            : '😿💔';
    }
    if (this.defeatTitle) {
      this.defeatTitle.textContent = isGameOver
        ? '¡Sin vidas restantes!'
        : isHunger
          ? '¡Susana se desmayó de hambre!'
          : isPoison
            ? '¡Susana cayó por el veneno!'
            : 'Perdiste 1 vida';
    }
    if (this.defeatHearts) {
      this.defeatHearts.textContent =
        '❤️'.repeat(Math.max(0, remainingLives)) + '🖤'.repeat(Math.max(0, maxLives - remainingLives));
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

  toggleControls({ inGame = false } = {}) {
    if (!this.controlsModal) return false;
    const isOpen = !this.controlsModal.classList.contains('hidden');
    if (isOpen) {
      this.controlsModal.classList.add('hidden');
      this.controlsModal.classList.remove('flex');
      this._notifyOverlayChange();
      return false;
    }
    this.closeOverlays();
    this.setInGameMenuNavVisible(Boolean(inGame));
    this.controlsModal.classList.remove('hidden');
    this.controlsModal.classList.add('flex');
    this._notifyOverlayChange();
    return true;
  }

  openNpcEvent({
    badge = '✦ ENCUENTRO INESPERADO ✦',
    icon = '🐱',
    title = 'Gato misterioso',
    desc = '',
    actions = [],
    onBindDesc = null,
  } = {}) {
    if (!this.npcEventModal) return;
    if (this.npcEventBadge) this.npcEventBadge.textContent = badge;
    if (this.npcEventIcon) this.npcEventIcon.textContent = icon;
    if (this.npcEventTitle) this.npcEventTitle.textContent = title;
    if (this.npcEventDesc) {
      this.npcEventDesc.innerHTML = desc;
      onBindDesc?.(this.npcEventDesc);
    }

    if (this.npcEventActions) {
      this.npcEventActions.innerHTML = actions
        .map(
          (a, idx) =>
            `<button type="button" data-npc-act="${idx}" class="${a.style || 'gold-btn'} px-4 py-2 text-xs sm:text-sm flex-1">${a.label}</button>`
        )
        .join('');

      this.npcEventActions.querySelectorAll('[data-npc-act]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.npcAct);
          this.closeNpcEvent();
          actions[idx]?.onClick?.();
        });
      });
    }

    this.npcEventModal.classList.remove('hidden');
    this.npcEventModal.classList.add('flex');
    this._notifyOverlayChange();
  }

  closeNpcEvent() {
    this.npcEventModal?.classList.add('hidden');
    this.npcEventModal?.classList.remove('flex');
    this._notifyOverlayChange();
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
      this.pauseModal,
      this.bestiaryModal,
      this.controlsModal,
      this.journalModal,
      this.cookbookModal,
      this.mapModal,
      this.statsModal,
      this.equipmentModal,
      this.backpackModal,
    ];
    return modals.some((m) => m && !m.classList.contains('hidden'));
  }

  closeOverlays() {
    this.pauseModal?.classList.add('hidden');
    this.pauseModal?.classList.remove('flex');
    this.bestiaryModal?.classList.add('hidden');
    this.bestiaryModal?.classList.remove('flex');
    this.journalModal?.classList.add('hidden');
    this.journalModal?.classList.remove('flex');
    this.cookbookModal?.classList.add('hidden');
    this.cookbookModal?.classList.remove('flex');
    this.mapModal?.classList.add('hidden');
    this.mapModal?.classList.remove('flex');
    this.statsModal?.classList.add('hidden');
    this.statsModal?.classList.remove('flex');
    this.equipmentPreview3D?.stop();
    this._equipPreviewItemId = null;
    this._equipHoverItemId = null;
    this.equipmentModal?.classList.add('hidden');
    this.equipmentModal?.classList.remove('flex');
    this.backpackModal?.classList.add('hidden');
    this.backpackModal?.classList.remove('flex');
    this.storyModal?.classList.add('hidden');
    this.storyModal?.classList.remove('flex');
    this.perkModal?.classList.add('hidden');
    this.perkModal?.classList.remove('flex');
    this.controlsModal?.classList.add('hidden');
    this.controlsModal?.classList.remove('flex');
    this._notifyOverlayChange();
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
