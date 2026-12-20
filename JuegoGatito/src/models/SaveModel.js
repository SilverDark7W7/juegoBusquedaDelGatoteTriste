const SAVE_STORAGE_KEY = 'susana_gatote_save_v3';
const SAVE_SLOT_PREFIX = 'susana_gatote_save_v3_slot_';
const ACTIVE_SLOT_KEY = 'susana_gatote_active_slot_v1';
const SAVE_VERSION = 3;
export const SAVE_SLOT_COUNT = 3;

export class SaveModel {
  constructor(storage = typeof window !== 'undefined' ? window.localStorage : null) {
    this.storage = storage;
    this.activeSlot = this._loadActiveSlot();
  }

  _normalizeSlot(slot) {
    const n = Number(slot);
    if (!Number.isInteger(n) || n < 1 || n > SAVE_SLOT_COUNT) return this.activeSlot || 1;
    return n;
  }

  _storageKeyFor(slot) {
    const s = this._normalizeSlot(slot);
    // Ranura 1 mantiene compatibilidad directa con SAVE_STORAGE_KEY existente
    return s === 1 ? SAVE_STORAGE_KEY : `${SAVE_SLOT_PREFIX}${s}`;
  }

  _loadActiveSlot() {
    if (!this.storage) return 1;
    try {
      const val = Number(this.storage.getItem(ACTIVE_SLOT_KEY));
      if (Number.isInteger(val) && val >= 1 && val <= SAVE_SLOT_COUNT) return val;
    } catch {
      // Ignore storage errors
    }
    return 1;
  }

  setActiveSlot(slot) {
    const s = this._normalizeSlot(slot);
    this.activeSlot = s;
    if (this.storage) {
      try {
        this.storage.setItem(ACTIVE_SLOT_KEY, String(s));
      } catch {
        // Ignore storage errors
      }
    }
    return s;
  }

  getActiveSlot() {
    return this.activeSlot;
  }

  hasSave(slot = this.activeSlot) {
    return this.load(slot) !== null;
  }

  hasAnySave() {
    for (let s = 1; s <= SAVE_SLOT_COUNT; s++) {
      if (this.load(s) !== null) return true;
    }
    return false;
  }

  getSummary(slot = this.activeSlot) {
    const data = this.load(slot);
    if (!data) return null;
    const cookedCount = Object.values(data.player.cooked || {}).filter(Boolean).length;
    return {
      slot: this._normalizeSlot(slot),
      savedAt: data.savedAt,
      level: data.player.level,
      lives: data.player.lives ?? 7,
      stageNumber: (data.world?.levelIndex ?? 0) + 1,
      hasBackpack: Boolean(data.player.hasBackpack),
      cookedCount,
      lettersCount: (data.player.letters || []).length,
      defeatedCount: data.player.defeated || 0,
      rescued: Boolean(data.gameState?.rescued),
    };
  }

  getAllSlotSummaries() {
    const list = [];
    for (let s = 1; s <= SAVE_SLOT_COUNT; s++) {
      list.push({
        slot: s,
        active: s === this.activeSlot,
        summary: this.getSummary(s),
      });
    }
    return list;
  }

  save({ player, world, gameState }, slot = this.activeSlot) {
    if (!this.storage) return false;
    const s = this._normalizeSlot(slot);
    try {
      const payload = {
        version: SAVE_VERSION,
        slot: s,
        savedAt: Date.now(),
        gameState: {
          rescued: Boolean(gameState.rescued),
          thirdPerson: Boolean(gameState.thirdPerson),
        },
        player: player.toJSON(),
        world: world.toJSON(),
      };
      this.storage.setItem(this._storageKeyFor(s), JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  load(slot = this.activeSlot) {
    if (!this.storage) return null;
    const s = this._normalizeSlot(slot);
    try {
      const raw = this.storage.getItem(this._storageKeyFor(s));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== SAVE_VERSION || !parsed.player || !parsed.world) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  clear(slot = this.activeSlot) {
    if (!this.storage) return;
    const s = this._normalizeSlot(slot);
    try {
      this.storage.removeItem(this._storageKeyFor(s));
    } catch {
      // Ignore storage removal errors
    }
  }

  exportSaveJson(slot = this.activeSlot) {
    const data = this.load(slot);
    if (!data) return null;
    return JSON.stringify(data, null, 2);
  }

  importSaveJson(jsonString, slot = this.activeSlot) {
    if (!this.storage || typeof jsonString !== 'string') return { ok: false, error: 'Archivo vacío' };
    const s = this._normalizeSlot(slot);
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || parsed.version !== SAVE_VERSION || !parsed.player || !parsed.world) {
        return { ok: false, error: 'Formato de guardado incompatible' };
      }
      parsed.slot = s;
      parsed.savedAt = parsed.savedAt || Date.now();
      this.storage.setItem(this._storageKeyFor(s), JSON.stringify(parsed));
      return { ok: true, slot: s, summary: this.getSummary(s) };
    } catch {
      return { ok: false, error: 'JSON inválido o corrupto' };
    }
  }
}
