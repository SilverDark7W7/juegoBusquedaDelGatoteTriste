const SAVE_STORAGE_KEY = 'susana_gatote_save_v3';
const SAVE_SLOT_PREFIX = 'susana_gatote_save_v3_slot_';
const ACTIVE_SLOT_KEY = 'susana_gatote_active_slot_v1';
const SAVE_VERSION = 3;
export const SAVE_SLOT_COUNT = 3;

export function sanitizeDeviceLabel(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>&"']/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
}

export function detectSaveDevice(
  nav = typeof navigator !== 'undefined' ? navigator : null
) {
  if (!nav) return '💻 Dispositivo';

  const ua = String(nav.userAgent || '');
  const platform = String(nav.userAgentData?.platform || nav.platform || '');
  const maxTouchPoints = Number(nav.maxTouchPoints || 0);
  const isMobileHint = Boolean(nav.userAgentData?.mobile);

  let os = 'Dispositivo';
  let icon = '💻';

  if (/iPhone/i.test(ua)) {
    os = 'iPhone';
    icon = '📱';
  } else if (/iPad/i.test(ua) || (/Mac/i.test(platform) && maxTouchPoints > 1)) {
    os = 'iPad';
    icon = '📱';
  } else if (/Android/i.test(ua) || /Android/i.test(platform)) {
    const isPhone = isMobileHint || /Mobile/i.test(ua);
    os = isPhone ? 'Android' : 'Tablet Android';
    icon = '📱';
  } else if (/CrOS/i.test(ua) || /Chrome\s?OS/i.test(platform)) {
    os = 'Chromebook';
    icon = '💻';
  } else if (/Windows/i.test(ua) || /Win/i.test(platform)) {
    os = 'PC Windows';
    icon = '💻';
  } else if (/Macintosh|Mac OS X/i.test(ua) || /Mac/i.test(platform)) {
    os = 'Mac';
    icon = '💻';
  } else if (/Linux/i.test(ua) || /Linux/i.test(platform)) {
    os = 'PC Linux';
    icon = '💻';
  } else if (isMobileHint) {
    os = 'Móvil';
    icon = '📱';
  }

  let browser = '';
  if (/EdgA?|EdgiOS|Edge/i.test(ua)) {
    browser = 'Edge';
  } else if (/OPR|Opera/i.test(ua)) {
    browser = 'Opera';
  } else if (/SamsungBrowser/i.test(ua)) {
    browser = 'Samsung Internet';
  } else if (/Firefox|FxiOS/i.test(ua)) {
    browser = 'Firefox';
  } else if (/CriOS|Chrome/i.test(ua)) {
    browser = 'Chrome';
  } else if (/Safari/i.test(ua)) {
    browser = 'Safari';
  }

  return sanitizeDeviceLabel(browser ? `${icon} ${os} (${browser})` : `${icon} ${os}`);
}

export function formatSaveTime(savedAt, { now = Date.now(), includeDateIfNotToday = true } = {}) {
  const date = new Date(savedAt);
  if (!savedAt || Number.isNaN(date.getTime())) return '';
  const timeStr = date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  if (!includeDateIfNotToday) return timeStr;
  const nowDate = new Date(now);
  if (date.toDateString() !== nowDate.toDateString()) {
    const dateStr = date.toLocaleDateString([], {
      day: '2-digit',
      month: 'short',
    });
    return `${dateStr}, ${timeStr}`;
  }
  return timeStr;
}

export class SaveModel {
  constructor(
    storage = typeof window !== 'undefined' ? window.localStorage : null,
    deviceResolver = () => detectSaveDevice()
  ) {
    this.storage = storage;
    this.deviceResolver = typeof deviceResolver === 'function' ? deviceResolver : () => detectSaveDevice();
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

  getSummary(slot = this.activeSlot) {
    const data = this.load(slot);
    if (!data) return null;
    const cookedCount = Object.values(data.player.cooked || {}).filter(Boolean).length;
    return {
      slot: this._normalizeSlot(slot),
      savedAt: data.savedAt,
      device: sanitizeDeviceLabel(data.device || '') || null,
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

  save({ player, world, gameState }, slot = this.activeSlot, { device } = {}) {
    if (!this.storage) return false;
    const s = this._normalizeSlot(slot);
    try {
      const savedAt = Date.now();
      const savedDevice = sanitizeDeviceLabel(device || this.deviceResolver()) || '💻 Dispositivo';
      const payload = {
        version: SAVE_VERSION,
        slot: s,
        savedAt,
        device: savedDevice,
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
      const importedDevice = sanitizeDeviceLabel(parsed.device || '');
      if (importedDevice) {
        parsed.device = importedDevice;
      } else {
        delete parsed.device;
      }
      this.storage.setItem(this._storageKeyFor(s), JSON.stringify(parsed));
      return { ok: true, slot: s, summary: this.getSummary(s) };
    } catch {
      return { ok: false, error: 'JSON inválido o corrupto' };
    }
  }
}
