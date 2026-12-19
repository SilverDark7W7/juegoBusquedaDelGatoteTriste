const SAVE_STORAGE_KEY = 'susana_gatote_save_v3';
const SAVE_VERSION = 3;

export class SaveModel {
  constructor(storage = typeof window !== 'undefined' ? window.localStorage : null) {
    this.storage = storage;
  }

  hasSave() {
    return this.load() !== null;
  }

  getSummary() {
    const data = this.load();
    if (!data) return null;
    const cookedCount = Object.values(data.player.cooked || {}).filter(Boolean).length;
    return {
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

  save({ player, world, gameState }) {
    if (!this.storage) return false;
    try {
      const payload = {
        version: SAVE_VERSION,
        savedAt: Date.now(),
        gameState: {
          rescued: Boolean(gameState.rescued),
          thirdPerson: Boolean(gameState.thirdPerson),
        },
        player: player.toJSON(),
        world: world.toJSON(),
      };
      this.storage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  load() {
    if (!this.storage) return null;
    try {
      const raw = this.storage.getItem(SAVE_STORAGE_KEY);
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

  clear() {
    if (!this.storage) return;
    try {
      this.storage.removeItem(SAVE_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  }
}
