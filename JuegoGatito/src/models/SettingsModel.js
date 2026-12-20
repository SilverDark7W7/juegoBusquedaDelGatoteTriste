const SETTINGS_STORAGE_KEY = 'susana_gatote_settings_v1';

export const DEFAULT_SETTINGS = Object.freeze({
  musicVolume: 0.85,
  sfxVolume: 0.9,
  mouseSensitivity: 1.0,
  invertY: false,
  showTouchControls: 'auto', // 'auto' | 'always' | 'hidden'
  joystickSize: 104, // px (76 - 152)
  joystickOffsetX: 0, // px (0 - 240, siempre mitad izquierda)
  joystickOffsetY: 0, // px (0 - 220)
  actionBtnScale: 100, // % (75 - 145)
  actionOffsetX: 0, // px (-240 - 0, siempre mitad derecha)
  actionOffsetY: 0, // px (0 - 220)
  showFps: false,
  autoQuality: true,
  quality: 'high', // 'high' | 'medium' | 'low'
  bloom: true,
});

function isMobileViewport() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia?.('(pointer: coarse)')?.matches ||
      Math.min(window.innerWidth || 9999, window.innerHeight || 9999) <= 540
  );
}

export class SettingsModel {
  constructor(storage = typeof window !== 'undefined' ? window.localStorage : null) {
    this.storage = storage;
    const mobile = isMobileViewport();
    this.data = {
      ...DEFAULT_SETTINGS,
      // En móvil iniciar en modo fluido (sin Bloom pesado ni sombras 2K) para 60 FPS reales
      quality: mobile ? 'medium' : DEFAULT_SETTINGS.quality,
      bloom: mobile ? false : DEFAULT_SETTINGS.bloom,
    };
    this.load();
  }

  load() {
    if (!this.storage) return this.data;
    try {
      const raw = this.storage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return this.data;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return this.data;
      this.data = {
        ...DEFAULT_SETTINGS,
        musicVolume: this._clamp(parsed.musicVolume, 0, 1, DEFAULT_SETTINGS.musicVolume),
        sfxVolume: this._clamp(parsed.sfxVolume, 0, 1, DEFAULT_SETTINGS.sfxVolume),
        mouseSensitivity: this._clamp(parsed.mouseSensitivity, 0.35, 2.5, DEFAULT_SETTINGS.mouseSensitivity),
        invertY: Boolean(parsed.invertY),
        showTouchControls: ['auto', 'always', 'hidden'].includes(parsed.showTouchControls)
          ? parsed.showTouchControls
          : DEFAULT_SETTINGS.showTouchControls,
        joystickSize: this._clamp(parsed.joystickSize, 76, 152, DEFAULT_SETTINGS.joystickSize),
        joystickOffsetX: this._clamp(parsed.joystickOffsetX, 0, 240, DEFAULT_SETTINGS.joystickOffsetX),
        joystickOffsetY: this._clamp(parsed.joystickOffsetY, 0, 220, DEFAULT_SETTINGS.joystickOffsetY),
        actionBtnScale: this._clamp(parsed.actionBtnScale, 75, 145, DEFAULT_SETTINGS.actionBtnScale),
        actionOffsetX: this._clamp(parsed.actionOffsetX, -240, 0, DEFAULT_SETTINGS.actionOffsetX),
        actionOffsetY: this._clamp(parsed.actionOffsetY, 0, 220, DEFAULT_SETTINGS.actionOffsetY),
        showFps: Boolean(parsed.showFps),
        autoQuality: parsed.autoQuality !== undefined ? Boolean(parsed.autoQuality) : DEFAULT_SETTINGS.autoQuality,
        quality: ['high', 'medium', 'low'].includes(parsed.quality)
          ? parsed.quality
          : DEFAULT_SETTINGS.quality,
        bloom: parsed.bloom !== undefined ? Boolean(parsed.bloom) : DEFAULT_SETTINGS.bloom,
      };
    } catch {
      this.data = { ...DEFAULT_SETTINGS };
    }
    return this.data;
  }

  _clamp(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  save() {
    if (!this.storage) return false;
    try {
      this.storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.data));
      return true;
    } catch {
      return false;
    }
  }

  get(key) {
    return this.data[key];
  }

  getAll() {
    return { ...this.data };
  }

  update(patch = {}) {
    if (patch.musicVolume !== undefined) {
      this.data.musicVolume = this._clamp(patch.musicVolume, 0, 1, this.data.musicVolume);
    }
    if (patch.sfxVolume !== undefined) {
      this.data.sfxVolume = this._clamp(patch.sfxVolume, 0, 1, this.data.sfxVolume);
    }
    if (patch.mouseSensitivity !== undefined) {
      this.data.mouseSensitivity = this._clamp(patch.mouseSensitivity, 0.35, 2.5, this.data.mouseSensitivity);
    }
    if (patch.invertY !== undefined) this.data.invertY = Boolean(patch.invertY);
    if (['auto', 'always', 'hidden'].includes(patch.showTouchControls)) {
      this.data.showTouchControls = patch.showTouchControls;
    }
    if (patch.joystickSize !== undefined) {
      this.data.joystickSize = this._clamp(patch.joystickSize, 76, 152, this.data.joystickSize);
    }
    if (patch.joystickOffsetX !== undefined) {
      this.data.joystickOffsetX = this._clamp(patch.joystickOffsetX, 0, 240, this.data.joystickOffsetX);
    }
    if (patch.joystickOffsetY !== undefined) {
      this.data.joystickOffsetY = this._clamp(patch.joystickOffsetY, 0, 220, this.data.joystickOffsetY);
    }
    if (patch.actionBtnScale !== undefined) {
      this.data.actionBtnScale = this._clamp(patch.actionBtnScale, 75, 145, this.data.actionBtnScale);
    }
    if (patch.actionOffsetX !== undefined) {
      this.data.actionOffsetX = this._clamp(patch.actionOffsetX, -240, 0, this.data.actionOffsetX);
    }
    if (patch.actionOffsetY !== undefined) {
      this.data.actionOffsetY = this._clamp(patch.actionOffsetY, 0, 220, this.data.actionOffsetY);
    }
    if (patch.showFps !== undefined) this.data.showFps = Boolean(patch.showFps);
    if (patch.autoQuality !== undefined) this.data.autoQuality = Boolean(patch.autoQuality);
    if (['high', 'medium', 'low'].includes(patch.quality)) {
      this.data.quality = patch.quality;
    }
    if (patch.bloom !== undefined) this.data.bloom = Boolean(patch.bloom);
    this.save();
    return this.getAll();
  }

  reset() {
    this.data = { ...DEFAULT_SETTINGS };
    this.save();
    return this.getAll();
  }
}
