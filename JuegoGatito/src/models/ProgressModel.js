const PROGRESS_STORAGE_KEY = 'susana_gatote_progress_v1';

export const ACHIEVEMENTS_DATA = Object.freeze([
  {
    id: 'first_victory',
    emoji: '⚔️',
    title: 'Primera Sombra Disipada',
    desc: 'Vence a tu primera sombra del corazón en combate.',
  },
  {
    id: 'perfect_parry',
    emoji: '🛡️',
    title: 'Reflejos Felinos',
    desc: 'Consigue un Bloqueo Perfecto (Parry) en combate.',
  },
  {
    id: 'heart_combo',
    emoji: '💖',
    title: 'Combo del Corazón',
    desc: 'Detona un Combo Emocional (Calidez → Palabras Bonitas o Vulnerable → Luz).',
  },
  {
    id: 'ambush_master',
    emoji: '🤫',
    title: 'Pasitos de Sombra',
    desc: 'Sorprende a un enemigo con una Emboscada Felina en sigilo.',
  },
  {
    id: 'golden_chef',
    emoji: '✨',
    title: 'Chef Dorada',
    desc: 'Cocina un platillo Dorado usando una Especia Mágica.',
  },
  {
    id: 'master_cookbook',
    emoji: '🍳',
    title: 'Sabores del Corazón',
    desc: 'Descubre los 4 platillos del Recetario de Susana.',
  },
  {
    id: 'backpack_hero',
    emoji: '🎒',
    title: 'Lista para el Viaje',
    desc: 'Encuentra la Mochila Aventurera para llevar 10 comidas.',
  },
  {
    id: 'letter_collector',
    emoji: '💌',
    title: 'Mensajera del Amor',
    desc: 'Reúne las 10 Cartitas del Corazón.',
  },
  {
    id: 'boss_slayer',
    emoji: '👑',
    title: 'Vencedora de Guardianes',
    desc: 'Derrota a un Guardián del Reino o Jefe Errante.',
  },
  {
    id: 'realm_traveler',
    emoji: '🌀',
    title: 'Viajera Estelar',
    desc: 'Cruza un Portal Estelar hacia el siguiente Reino.',
  },
  {
    id: 'reunited',
    emoji: '🌙',
    title: 'Por Fin Juntos',
    desc: 'Cruza los 10 reinos y vuelve a abrazar a tu Gatote Negro.',
  },
]);

export const ACHIEVEMENT_MAP = Object.freeze(
  Object.fromEntries(ACHIEVEMENTS_DATA.map((a) => [a.id, a]))
);

export class ProgressModel {
  constructor(storage = typeof window !== 'undefined' ? window.localStorage : null) {
    this.storage = storage;
    this.bestiary = {}; // { [enemyKey]: { encountered: number, defeated: number, firstSeenAt: number } }
    this.achievements = {}; // { [achievementId]: { unlockedAt: number } }
    this.load();
  }

  load() {
    if (!this.storage) return;
    try {
      const raw = this.storage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        this.bestiary = parsed.bestiary && typeof parsed.bestiary === 'object' ? parsed.bestiary : {};
        this.achievements =
          parsed.achievements && typeof parsed.achievements === 'object' ? parsed.achievements : {};
      }
    } catch {
      this.bestiary = {};
      this.achievements = {};
    }
  }

  save() {
    if (!this.storage) return false;
    try {
      this.storage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({
          bestiary: this.bestiary,
          achievements: this.achievements,
        })
      );
      return true;
    } catch {
      return false;
    }
  }

  recordEnemyEncounter(enemyKey) {
    if (!enemyKey) return;
    if (!this.bestiary[enemyKey]) {
      this.bestiary[enemyKey] = { encountered: 0, defeated: 0, firstSeenAt: Date.now() };
    }
    this.bestiary[enemyKey].encountered += 1;
    this.save();
  }

  recordEnemyDefeat(enemyKey, { isBoss = false } = {}) {
    if (!enemyKey) return [];
    if (!this.bestiary[enemyKey]) {
      this.bestiary[enemyKey] = { encountered: 1, defeated: 0, firstSeenAt: Date.now() };
    }
    this.bestiary[enemyKey].defeated += 1;
    const unlocked = [];
    const first = this.unlockAchievement('first_victory');
    if (first) unlocked.push(first);
    if (isBoss) {
      const boss = this.unlockAchievement('boss_slayer');
      if (boss) unlocked.push(boss);
    }
    this.save();
    return unlocked;
  }

  unlockAchievement(id) {
    if (!ACHIEVEMENT_MAP[id] || this.achievements[id]) return null;
    this.achievements[id] = { unlockedAt: Date.now() };
    this.save();
    return ACHIEVEMENT_MAP[id];
  }

  isAchievementUnlocked(id) {
    return Boolean(this.achievements[id]);
  }

  getUnlockedAchievementCount() {
    return Object.keys(this.achievements).filter((id) => Boolean(ACHIEVEMENT_MAP[id])).length;
  }

  getBestiaryEntry(enemyKey) {
    return this.bestiary[enemyKey] || null;
  }

  getEncounteredCount() {
    return Object.keys(this.bestiary).length;
  }

  getTotalDefeatedInBestiary() {
    return Object.values(this.bestiary).reduce((sum, e) => sum + (e.defeated || 0), 0);
  }
}
