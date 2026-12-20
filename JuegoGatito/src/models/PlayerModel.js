import { PLAYER_SPAWN, TILE_SIZE } from '../data/mapData.js';
import { RECIPES_DATA, RECIPE_KEYS } from '../data/recipesData.js';
import { EQUIPMENT_CATALOG } from '../data/equipmentData.js';

export const MAX_PITCH = (42 * Math.PI) / 180;
export const MAX_LIVES = 7;
export const FOOD_CAP_NO_BACKPACK = 2;
export const FOOD_CAP_WITH_BACKPACK = 10;

export const PERKS_DATA = Object.freeze({
  agile_paws: {
    key: 'agile_paws',
    emoji: '⚡',
    name: 'Patitas Relámpago',
    desc: 'Corre 15% más rápido por los pasillos y recarga tu Dash Felino mucho antes.',
  },
  warm_heart: {
    key: 'warm_heart',
    emoji: '💖',
    name: 'Corazón Radiante',
    desc: 'Aumenta +22 tu Corazón Máximo y vuelve mucho más sanador tu Ronroneo.',
  },
  sharp_timing: {
    key: 'sharp_timing',
    emoji: '🌟',
    name: 'Ritmo Perfecto',
    desc: '+12% de golpe crítico y una zona dorada más generosa para ataques y bloqueos perfectos.',
  },
  arcane_meow: {
    key: 'arcane_meow',
    emoji: '🔮',
    name: 'Eco Arcano',
    desc: '+16 Calma Máxima y +25% de daño adicional al detonar Combos Emocionales.',
  },
  iron_purr: {
    key: 'iron_purr',
    emoji: '🛡️',
    name: 'Escudo de Terciopelo',
    desc: '+4 Defensa permanente y tus Bloqueos Perfectos devuelven un contraataque más fuerte.',
  },
  master_chef: {
    key: 'master_chef',
    emoji: '✨',
    name: 'Sazón Estelar',
    desc: 'Recibes 2 Especias Mágicas al instante y cada comida llena +12% de tu barra de Vínculo.',
  },
});

export const PERK_KEYS = Object.keys(PERKS_DATA);

export const MOVES_DATA = Object.freeze({
  hug: {
    key: 'hug',
    name: 'Abrazo Valiente',
    emoji: '🐾',
    type: 'Físico',
    category: 'damage',
    typeClass: 'bg-amber-500/30 text-amber-200 border-amber-300/60',
    powerPct: 100,
    accuracy: 100,
    maxPp: 10,
    mpCost: 0,
    desc: 'Zarpazo cariñoso que nunca falla y deja 🧡 Calidez para encadenar combos',
  },
  words: {
    key: 'words',
    name: 'Palabras Bonitas',
    emoji: '💌',
    type: 'Cariño',
    category: 'damage',
    typeClass: 'bg-pink-500/30 text-pink-200 border-pink-300/60',
    powerPct: 145,
    accuracy: 90,
    maxPp: 6,
    mpCost: 6,
    desc: 'Mensaje sincero que detona 🧡 Calidez en 💖 Combo Corazón y vuelve vulnerable al rival',
  },
  purr: {
    key: 'purr',
    name: 'Ronroneo',
    emoji: '💗',
    type: 'Calma',
    category: 'heal',
    typeClass: 'bg-emerald-500/30 text-emerald-200 border-emerald-300/60',
    powerPct: 0,
    healPct: 45,
    accuracy: 100,
    maxPp: 5,
    mpCost: 8,
    desc: 'Alivia tu Corazón (HP) y te envuelve en un escudo protector',
  },
  trust: {
    key: 'trust',
    name: 'Luz de Confianza',
    emoji: '✨',
    type: 'Luz',
    category: 'damage',
    typeClass: 'bg-violet-500/35 text-yellow-200 border-yellow-300/60',
    powerPct: 205,
    accuracy: 78,
    maxPp: 3,
    mpCost: 12,
    desc: 'Destello lunar que debilita al rival y detona 🎯 Vulnerable con gran fuerza',
  },
});

export const MOVE_KEYS = Object.keys(MOVES_DATA);

export class PlayerModel {
  constructor(bus) {
    this.bus = bus;
    this.radius = 0.62;
    this.speed = 6.2;
    this.sprintSpeed = 8.0;
    this.turnSpeed = 2.45;
    this.reset();
  }

  reset() {
    this.x = PLAYER_SPAWN.gx * TILE_SIZE;
    this.z = PLAYER_SPAWN.gz * TILE_SIZE;
    this.yaw = PLAYER_SPAWN.yaw;
    this.pitch = 0;
    this.bobPhase = 0;
    this.stepAccum = 0;

    this.level = 1;
    this.lives = MAX_LIVES;
    this.maxLives = MAX_LIVES;
    this.hp = 65;
    this.maxHp = 65;
    this.mp = 35;
    this.maxMp = 35;
    this.xp = 0;
    this.nextXp = 35;
    this.atk = 11;
    this.def = 3;
    this.critChance = 0.1;

    this.pp = {
      hug: MOVES_DATA.hug.maxPp,
      words: MOVES_DATA.words.maxPp,
      purr: MOVES_DATA.purr.maxPp,
      trust: MOVES_DATA.trust.maxPp,
    };

    this.foods = Object.fromEntries(RECIPE_KEYS.map((k) => [k, 0]));
    this.goldenFoods = Object.fromEntries(RECIPE_KEYS.map((k) => [k, 0]));
    this.cooked = Object.fromEntries(RECIPE_KEYS.map((k) => [k, false]));

    this.bondGauge = 0;
    this.spices = 0;
    this.ak47Ammo = 0;
    this.perks = [];
    this.pendingPerkPoints = 0;

    // Sistema de hambre: si pasa mucho tiempo sin comer nada, puede desmayarse y perder 1 vida
    this.timeSinceLastMeal = 0;
    this.nextFaintThreshold = this.rollFaintThreshold();
    this.hungerWarnStage = 0;

    // Sistema de estreñimiento: comer demasiado llena el medidor y ralentiza a Susana hasta usar un Arenero
    this.constipation = 0;

    // Estado de movimiento/exploración activa
    this.isCrouching = false;
    this.dashCooldown = 0;
    this.dashMaxCooldown = 1.9;
    this.dashActiveTimer = 0;
    this.brazierWarmthBonus = 0;

    // Estado de veneno / ralentización (por bolita de popó de Mono Travieso)
    this.poisonTimer = 0;
    this.poisonTickAccum = 0;

    this.hasKey = false;
    this.hasBow = false;
    this.hasThread = false;
    this.hasBackpack = false;
    this.equipped = { weapon: null, armor: null, accessory: null };
    this.ownedEquipment = [];
    this.unlockedRecipes = [];
    this.letters = [];
    this.defeated = 0;
    this.bossDefeated = false;

    this.emitChange();
  }

  getMaxFoodCapacity() {
    return this.hasBackpack ? FOOD_CAP_WITH_BACKPACK : FOOD_CAP_NO_BACKPACK;
  }

  getTotalFoodCount() {
    return RECIPE_KEYS.reduce((sum, k) => sum + (this.foods[k] || 0), 0);
  }

  getRemainingFoodSpace() {
    return Math.max(0, this.getMaxFoodCapacity() - this.getTotalFoodCount());
  }

  grantBackpack() {
    this.hasBackpack = true;
    this.emitChange();
  }

  loseLife() {
    this.lives = Math.max(0, this.lives - 1);
    this.emitChange();
    return this.lives;
  }

  grantSecretReward() {
    const gainedLife = this.lives < this.maxLives;
    if (gainedLife) this.lives += 1;
    this.maxHp += 10;
    this.hp = Math.min(this.maxHp, this.hp + 25);
    this.atk += 3;
    this.restorePp(2, null, false);
    this.emitChange();
    return { gainedLife, lives: this.lives, maxLives: this.maxLives };
  }

  getMoveInfo(moveKey) {
    const base = MOVES_DATA[moveKey];
    if (!base) return null;
    const lvl = this.level || 1;
    if (moveKey === 'hug' && lvl >= 2) {
      return {
        ...base,
        name: 'Abrazo Valiente+',
        maxPp: 12,
        powerPct: 115,
        accuracy: 100,
        powerMult: 1.15,
        evolved: true,
      };
    }
    if (moveKey === 'purr' && lvl >= 3) {
      return {
        ...base,
        name: 'Ronroneo Protector',
        maxPp: 6,
        healPct: 55,
        accuracy: 100,
        shieldTurns: 2,
        evolved: true,
      };
    }
    if (moveKey === 'words' && lvl >= 4) {
      return {
        ...base,
        name: 'Palabras del Alma',
        maxPp: 7,
        powerPct: 165,
        accuracy: 92,
        powerMult: 1.2,
        canStun: true,
        evolved: true,
      };
    }
    if (moveKey === 'trust' && lvl >= 5) {
      return {
        ...base,
        name: 'Luz de Luna Llena',
        maxPp: 4,
        powerPct: 235,
        accuracy: 82,
        powerMult: 1.25,
        breaksCharge: true,
        evolved: true,
      };
    }
    return {
      ...base,
      powerMult: 1.0,
      shieldTurns: 1,
      canStun: false,
      breaksCharge: false,
      evolved: false,
    };
  }

  reviveAfterLifeLoss(spawn) {
    this.hp = this.maxHp;
    this.mp = this.maxMp;
    this.restoreAllPp(false);
    this.resetHunger(false);
    this.constipation = 0;
    this.curePoison(false);
    if (spawn) {
      this.x = spawn.gx * TILE_SIZE;
      this.z = spawn.gz * TILE_SIZE;
      this.yaw = spawn.yaw ?? -Math.PI / 2;
      this.pitch = 0;
    }
    this.emitChange();
  }

  canUseMove(moveKey) {
    const move = MOVES_DATA[moveKey];
    if (!move) return false;
    return (this.pp[moveKey] || 0) > 0 && this.mp >= move.mpCost;
  }

  spendMoveCost(moveKey) {
    const move = MOVES_DATA[moveKey];
    if (!move) return false;
    if ((this.pp[moveKey] || 0) <= 0 || this.mp < move.mpCost) return false;
    this.pp[moveKey] -= 1;
    this.mp -= move.mpCost;
    this.emitChange();
    return true;
  }

  restorePp(amount, moveKeys = null, emit = true) {
    const targets = Array.isArray(moveKeys) ? moveKeys : MOVE_KEYS;
    let totalRestored = 0;
    for (const k of targets) {
      const max = this.getMoveInfo(k)?.maxPp ?? MOVES_DATA[k]?.maxPp ?? 0;
      const before = this.pp[k] ?? 0;
      const after = Math.min(max, before + amount);
      this.pp[k] = after;
      totalRestored += after - before;
    }
    if (emit) this.emitChange();
    return totalRestored;
  }

  restoreAllPp(emit = true) {
    for (const k of MOVE_KEYS) {
      this.pp[k] = this.getMoveInfo(k)?.maxPp ?? MOVES_DATA[k].maxPp;
    }
    if (emit) this.emitChange();
  }

  spawnAt(spawn, { resetKey = true, recoverRatio = 0 } = {}) {
    this.x = spawn.gx * TILE_SIZE;
    this.z = spawn.gz * TILE_SIZE;
    this.yaw = spawn.yaw ?? -Math.PI / 2;
    this.pitch = 0;
    this.bobPhase = 0;
    this.stepAccum = 0;
    this.isCrouching = false;
    this.dashCooldown = 0;
    this.dashActiveTimer = 0;
    this.brazierWarmthBonus = 0;
    this.curePoison(false);
    if (resetKey) this.hasKey = false;
    if (recoverRatio > 0) {
      this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * recoverRatio));
      this.mp = Math.min(this.maxMp, this.mp + Math.round(this.maxMp * recoverRatio));
      this.restorePp(2, null, false);
    }
    this.emitChange();
  }

  emitChange() {
    this.bus?.emit('player:changed', this);
  }

  rotate(dx, dy, sens = 0.0042) {
    this.yaw -= dx * sens;
    this.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.pitch - dy * sens));
  }

  getCompass() {
    const ang = Math.atan2(-Math.sin(this.yaw), Math.cos(this.yaw));
    const deg = ((ang * 180) / Math.PI + 360) % 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    return dirs[Math.round(deg / 45) % 8];
  }

  heal(amount) {
    const before = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    this.emitChange();
    return this.hp - before;
  }

  restoreMp(amount) {
    const before = this.mp;
    this.mp = Math.min(this.maxMp, this.mp + amount);
    this.emitChange();
    return this.mp - before;
  }

  fullRestore() {
    this.hp = this.maxHp;
    this.mp = this.maxMp;
    this.restoreAllPp(false);
    this.curePoison(false);
    this.emitChange();
  }

  get isPoisoned() {
    return (this.poisonTimer || 0) > 0;
  }

  applyPoison(duration = 8.5) {
    this.poisonTimer = Math.max(this.poisonTimer || 0, duration);
    this.poisonTickAccum = 0;
    this.emitChange();
    return this.poisonTimer;
  }

  curePoison(emit = true) {
    const wasPoisoned = (this.poisonTimer || 0) > 0;
    this.poisonTimer = 0;
    this.poisonTickAccum = 0;
    if (emit && wasPoisoned) this.emitChange();
    return wasPoisoned;
  }

  tickPoison(dt) {
    if (!dt || dt <= 0 || (this.poisonTimer || 0) <= 0) {
      return { status: 'none', dmg: 0 };
    }
    this.poisonTimer = Math.max(0, this.poisonTimer - dt);
    this.poisonTickAccum = (this.poisonTickAccum || 0) + dt;

    if (this.poisonTickAccum >= 1.6) {
      this.poisonTickAccum -= 1.6;
      const dmg = Math.max(3, Math.round(this.maxHp * 0.05));
      this.hp = Math.max(0, this.hp - dmg);
      if (this.hp <= 0) {
        this.poisonTimer = 0;
        this.poisonTickAccum = 0;
        this.emitChange();
        return { status: 'faint', dmg };
      }
      this.emitChange();
      return { status: 'tick', dmg, remaining: this.poisonTimer };
    }

    if (this.poisonTimer <= 0) {
      this.poisonTickAccum = 0;
      this.emitChange();
      return { status: 'cured', dmg: 0 };
    }

    return { status: 'active', dmg: 0, remaining: this.poisonTimer };
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    this.emitChange();
    return this.hp;
  }

  spendMp(cost) {
    if (this.mp < cost) return false;
    this.mp -= cost;
    this.emitChange();
    return true;
  }

  gainXp(amount) {
    this.xp += amount;
    let leveledUp = false;
    while (this.xp >= this.nextXp) {
      this.xp -= this.nextXp;
      this.level += 1;
      this.nextXp = Math.floor(this.nextXp * 1.35);
      this.maxHp += 12;
      this.maxMp += 8;
      this.hp = this.maxHp;
      this.mp = this.maxMp;
      this.atk += 3;
      this.def += 1;
      this.restoreAllPp(false);
      this.pendingPerkPoints += 1;
      leveledUp = true;
    }
    this.emitChange();
    return leveledUp;
  }

  hasPerk(perkKey) {
    return this.perks.includes(perkKey);
  }

  getPerkChoices(count = 3, rng = Math.random) {
    const available = PERK_KEYS.filter((k) => !this.perks.includes(k));
    const pool = available.length >= count ? available : [...PERK_KEYS];
    const copy = [...pool];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count).map((k) => PERKS_DATA[k]);
  }

  applyPerk(perkKey) {
    const perk = PERKS_DATA[perkKey];
    if (!perk) return null;
    if (!this.perks.includes(perkKey)) {
      this.perks.push(perkKey);
    }
    if (this.pendingPerkPoints > 0) this.pendingPerkPoints -= 1;

    if (perkKey === 'agile_paws') {
      this.speed = Number((this.speed * 1.15).toFixed(2));
      this.sprintSpeed = Number((this.sprintSpeed * 1.15).toFixed(2));
      this.dashMaxCooldown = 1.3;
    } else if (perkKey === 'warm_heart') {
      this.maxHp += 22;
      this.hp = Math.min(this.maxHp, this.hp + 22);
    } else if (perkKey === 'sharp_timing') {
      this.critChance = Math.min(0.65, this.critChance + 0.12);
    } else if (perkKey === 'arcane_meow') {
      this.maxMp += 16;
      this.mp = Math.min(this.maxMp, this.mp + 16);
    } else if (perkKey === 'iron_purr') {
      this.def += 4;
    } else if (perkKey === 'master_chef') {
      this.spices += 2;
    }

    this.emitChange();
    return perk;
  }

  addBond(amount) {
    const before = this.bondGauge;
    this.bondGauge = Math.max(0, Math.min(100, Math.round(this.bondGauge + amount)));
    if (this.bondGauge !== before) this.emitChange();
    return this.bondGauge;
  }

  spendBond() {
    if (this.bondGauge < 100) return false;
    this.bondGauge = 0;
    this.emitChange();
    return true;
  }

  addSpice(count = 1) {
    this.spices += count;
    this.emitChange();
    return this.spices;
  }

  grantAk47() {
    this.ak47Ammo = 3;
    this.emitChange();
    return this.ak47Ammo;
  }

  spendAk47Ammo() {
    if ((this.ak47Ammo || 0) <= 0) return false;
    this.ak47Ammo -= 1;
    this.emitChange();
    return true;
  }

  get isConstipated() {
    return (this.constipation || 0) >= 100;
  }

  getSatietyPct() {
    const threshold = Math.max(1, this.nextFaintThreshold || 210);
    const ratio = 1 - (this.timeSinceLastMeal || 0) / threshold;
    return Math.max(0, Math.min(100, Math.round(ratio * 100)));
  }

  getConstipationPct() {
    return Math.max(0, Math.min(100, Math.round(this.constipation || 0)));
  }

  useLitterbox() {
    const wasConstipated = this.isConstipated;
    const hadAny = (this.constipation || 0) > 0;
    this.constipation = 0;
    this.hp = Math.min(this.maxHp, this.hp + 10);
    this.mp = Math.min(this.maxMp, this.mp + 6);
    this.emitChange();
    return { wasConstipated, hadAny };
  }

  removeRandomFood(count = 1) {
    let left = Math.max(0, Math.floor(count));
    const removedNames = [];
    let removedCount = 0;
    while (left > 0) {
      const available = RECIPE_KEYS.filter((k) => (this.foods[k] || 0) > 0);
      if (available.length === 0) break;
      const key = available[0];
      this.foods[key] -= 1;
      if ((this.goldenFoods[key] || 0) > this.foods[key]) {
        this.goldenFoods[key] = this.foods[key];
      }
      removedNames.push(RECIPES_DATA[key].name);
      removedCount += 1;
      left -= 1;
    }
    if (removedCount > 0) this.emitChange();
    return { removedCount, removedNames };
  }

  rollFaintThreshold(rng = Math.random) {
    // Entre 180s (3 min) y 270s (4.5 min) aleatorios sin probar bocado
    return Math.round(180 + rng() * 90);
  }

  resetHunger(emit = true, rng = Math.random) {
    this.timeSinceLastMeal = 0;
    this.hungerWarnStage = 0;
    this.nextFaintThreshold = this.rollFaintThreshold(rng);
    if (emit) this.emitChange();
  }

  tickHunger(dt, rng = Math.random) {
    if (!dt || dt <= 0) return { status: 'ok' };
    this.timeSinceLastMeal = (this.timeSinceLastMeal || 0) + dt;
    const threshold = this.nextFaintThreshold || 210;
    const ratio = this.timeSinceLastMeal / threshold;

    if (this.timeSinceLastMeal >= threshold) {
      this.resetHunger(false, rng);
      return { status: 'faint', ratio: 1 };
    }
    if (ratio >= 0.88 && this.hungerWarnStage < 2) {
      this.hungerWarnStage = 2;
      return { status: 'dizzy', ratio };
    }
    if (ratio >= 0.65 && this.hungerWarnStage < 1) {
      this.hungerWarnStage = 1;
      return { status: 'rumble', ratio };
    }
    return { status: 'ok', ratio };
  }

  getEquipmentBonuses() {
    const totals = { atk: 0, def: 0, maxHp: 0, maxMp: 0, crit: 0 };
    if (!this.equipped) return totals;
    for (const slot of ['weapon', 'armor', 'accessory']) {
      const item = this.equipped[slot] ? EQUIPMENT_CATALOG[this.equipped[slot]] : null;
      if (!item) continue;
      totals.atk += item.atk || 0;
      totals.def += item.def || 0;
      totals.maxHp += item.maxHp || 0;
      totals.maxMp += item.maxMp || 0;
      totals.crit += item.crit || 0;
    }
    return totals;
  }

  getEffectiveAtk() {
    return this.atk + (this.brazierWarmthBonus || 0) + this.getEquipmentBonuses().atk;
  }

  getEffectiveDef() {
    return this.def + this.getEquipmentBonuses().def;
  }

  getEffectiveCritChance() {
    return Math.min(0.75, this.critChance + this.getEquipmentBonuses().crit);
  }

  equipItem(itemId) {
    const item = EQUIPMENT_CATALOG[itemId];
    if (!item) return null;
    if (!this.ownedEquipment.includes(itemId)) {
      this.ownedEquipment.push(itemId);
    }
    const prevId = this.equipped[item.slot];
    if (prevId === itemId) return { item, changed: false };
    const prevItem = prevId ? EQUIPMENT_CATALOG[prevId] : null;
    const hpDelta = (item.maxHp || 0) - (prevItem?.maxHp || 0);
    const mpDelta = (item.maxMp || 0) - (prevItem?.maxMp || 0);

    this.equipped[item.slot] = itemId;
    if (hpDelta !== 0) {
      this.maxHp = Math.max(40, this.maxHp + hpDelta);
      this.hp = Math.max(1, Math.min(this.maxHp, this.hp + Math.max(0, hpDelta)));
    }
    if (mpDelta !== 0) {
      this.maxMp = Math.max(20, this.maxMp + mpDelta);
      this.mp = Math.max(0, Math.min(this.maxMp, this.mp + Math.max(0, mpDelta)));
    }
    this.emitChange();
    this.bus?.emit('player:equipmentChanged', { equipped: { ...this.equipped }, item });
    return { item, prevItem, changed: true };
  }

  unequipSlot(slot) {
    if (!['weapon', 'armor', 'accessory'].includes(slot)) return null;
    const prevId = this.equipped?.[slot];
    if (!prevId) return { item: null, changed: false };
    const prevItem = EQUIPMENT_CATALOG[prevId] || null;
    this.equipped[slot] = null;
    if (prevItem?.maxHp) {
      this.maxHp = Math.max(40, this.maxHp - prevItem.maxHp);
      this.hp = Math.max(1, Math.min(this.maxHp, this.hp));
    }
    if (prevItem?.maxMp) {
      this.maxMp = Math.max(20, this.maxMp - prevItem.maxMp);
      this.mp = Math.max(0, Math.min(this.maxMp, this.mp));
    }
    this.emitChange();
    this.bus?.emit('player:equipmentChanged', { equipped: { ...this.equipped }, item: null, removed: prevItem });
    return { item: prevItem, changed: true };
  }

  acquireEquipment(itemId, { autoEquip = true } = {}) {
    const item = EQUIPMENT_CATALOG[itemId];
    if (!item) return null;
    const alreadyOwned = this.ownedEquipment.includes(itemId);
    if (!alreadyOwned) this.ownedEquipment.push(itemId);

    const curId = this.equipped[item.slot];
    const curItem = curId ? EQUIPMENT_CATALOG[curId] : null;
    const shouldEquip = autoEquip && (!curItem || item.tier >= curItem.tier);
    let equippedNow = false;
    if (shouldEquip) {
      this.equipItem(itemId);
      equippedNow = true;
    } else {
      this.emitChange();
    }
    return { item, alreadyOwned, equippedNow };
  }

  buyEquipmentWithFood(itemId) {
    const item = EQUIPMENT_CATALOG[itemId];
    if (!item) return { ok: false, reason: 'invalid' };
    if (this.ownedEquipment.includes(itemId)) {
      this.equipItem(itemId);
      return { ok: true, alreadyOwned: true, item };
    }
    const cost = item.costFood || 1;
    if (this.getTotalFoodCount() < cost) {
      return { ok: false, reason: 'no_food', need: cost, have: this.getTotalFoodCount() };
    }
    const paid = this.removeRandomFood(cost);
    const res = this.acquireEquipment(itemId, { autoEquip: true });
    return { ok: true, item, paidNames: paid.removedNames, equippedNow: res.equippedNow };
  }

  hasUnlockedRecipe(recipeKey) {
    return Array.isArray(this.unlockedRecipes) && this.unlockedRecipes.includes(recipeKey);
  }

  unlockRecipe(recipeKey) {
    const recipe = RECIPES_DATA[recipeKey];
    if (!recipe) return null;
    if (!this.unlockedRecipes.includes(recipeKey)) {
      this.unlockedRecipes.push(recipeKey);
      this.emitChange();
      return { recipe, alreadyOwned: false };
    }
    return { recipe, alreadyOwned: true };
  }

  buyRecipeWithFood(recipeKey) {
    const recipe = RECIPES_DATA[recipeKey];
    if (!recipe || !recipe.requiresRecipe) return { ok: false, reason: 'invalid' };
    if (this.hasUnlockedRecipe(recipeKey)) {
      return { ok: true, alreadyOwned: true, recipe };
    }
    const cost = recipe.costFood || 1;
    if (this.getTotalFoodCount() < cost) {
      return { ok: false, reason: 'no_food', need: cost, have: this.getTotalFoodCount() };
    }
    const paid = this.removeRandomFood(cost);
    this.unlockRecipe(recipeKey);
    return { ok: true, alreadyOwned: false, recipe, paidNames: paid.removedNames };
  }

  completeRecipe(recipeKey, { bonusPortion = false, useSpice = false } = {}) {
    const recipe = RECIPES_DATA[recipeKey];
    if (!recipe) return null;

    const firstTime = !this.cooked[recipeKey];
    const desired = bonusPortion ? 3 : 2;
    const freeSpace = this.getRemainingFoodSpace();
    const added = Math.min(desired, freeSpace);
    const capped = added < desired;

    this.cooked[recipeKey] = true;
    this.foods[recipeKey] += added;

    let madeGolden = false;
    if (useSpice && this.spices > 0 && added > 0) {
      this.spices -= 1;
      this.goldenFoods[recipeKey] = (this.goldenFoods[recipeKey] || 0) + added;
      madeGolden = true;
    }

    if (firstTime) {
      const b = recipe.statBonus;
      if (b.maxHp) {
        this.maxHp += b.maxHp;
        this.hp = Math.min(this.maxHp, this.hp + b.maxHp);
      }
      if (b.maxMp) {
        this.maxMp += b.maxMp;
        this.mp = Math.min(this.maxMp, this.mp + b.maxMp);
      }
      if (b.atk) this.atk += b.atk;
      if (b.def) this.def += b.def;
      if (b.critChance) this.critChance += b.critChance;
      if (b.fullRestore) {
        this.hp = this.maxHp;
        this.mp = this.maxMp;
        this.restoreAllPp(false);
      }
    }

    this.emitChange();
    return {
      firstTime,
      recipe,
      portions: added,
      desiredPortions: desired,
      capped,
      madeGolden,
      capacity: this.getMaxFoodCapacity(),
      totalFood: this.getTotalFoodCount(),
    };
  }

  consumeFood(recipeKey) {
    const recipe = RECIPES_DATA[recipeKey];
    if (!recipe || this.foods[recipeKey] <= 0) return null;
    this.foods[recipeKey] -= 1;
    let wasGolden = false;
    if ((this.goldenFoods[recipeKey] || 0) > 0) {
      this.goldenFoods[recipeKey] -= 1;
      wasGolden = true;
    }
    const mult = wasGolden ? 1.35 : 1.0;
    const hpHeal = Math.round((recipe.hp || 0) * mult);
    const mpHeal = Math.round((recipe.mp || 0) * mult);
    if (hpHeal > 0) this.hp = Math.min(this.maxHp, this.hp + hpHeal);
    if (mpHeal > 0) this.mp = Math.min(this.maxMp, this.mp + mpHeal);

    let curedPoison = false;
    if (recipe.curesPoison || wasGolden) {
      curedPoison = this.curePoison(false);
    }

    // Contras de comidas muy rotas (riesgo/recompensa)
    let hpPaid = 0;
    let mpPaid = 0;
    if (recipe.drawback?.hpCostPct) {
      const wanted = Math.max(1, Math.round(this.maxHp * recipe.drawback.hpCostPct));
      const before = this.hp;
      this.hp = Math.max(1, this.hp - wanted);
      hpPaid = before - this.hp;
    }
    if (recipe.drawback?.mpCostPct) {
      const wanted = Math.round(this.mp * recipe.drawback.mpCostPct);
      const before = this.mp;
      this.mp = Math.max(0, this.mp - wanted);
      mpPaid = before - this.mp;
    }

    if (recipe.ppRestore) {
      this.restorePp(recipe.ppRestore + (wasGolden ? 1 : 0), recipe.ppMoves || null, false);
    }
    const bondGain =
      (recipe.bondGain || 0) + (wasGolden ? 14 : 0) + (this.hasPerk('master_chef') ? 12 : 0);
    if (bondGain > 0) {
      this.bondGauge = Math.min(100, this.bondGauge + bondGain);
    }
    const wasAlreadyConstipated = this.isConstipated;
    const satietyBefore = this.getSatietyPct();
    const constipationGain =
      typeof recipe.constipationGain === 'number'
        ? recipe.constipationGain
        : satietyBefore >= 65
          ? 40
          : 34;
    this.constipation = Math.min(100, (this.constipation || 0) + constipationGain);
    const becameConstipated = !wasAlreadyConstipated && this.isConstipated;

    this.resetHunger(false);
    this.emitChange();
    return {
      ...recipe,
      wasGolden,
      hpPaid,
      mpPaid,
      curedPoison,
      bondGained: bondGain,
      constipationGain,
      becameConstipated,
      isConstipated: this.isConstipated,
      constipation: this.constipation,
    };
  }

  grantRelic(reward) {
    if (reward === 'bow') {
      this.hasBow = true;
      this.def += 5;
    } else if (reward === 'thread') {
      this.hasThread = true;
      this.atk += 6;
    } else if (reward === 'key') {
      this.hasKey = true;
    } else if (reward === 'backpack') {
      this.hasBackpack = true;
    } else if (reward === 'elixir') {
      this.maxHp += 15;
      this.hp = Math.min(this.maxHp, this.hp + 15);
      this.atk += 4;
    } else if (reward === 'charm') {
      this.maxHp += 20;
      this.hp = Math.min(this.maxHp, this.hp + 20);
      this.def += 4;
    } else if (reward === 'blessing') {
      this.maxHp += 25;
      this.hp = this.maxHp;
      this.mp = this.maxMp;
      this.atk += 6;
      this.def += 4;
      this.restoreAllPp(false);
    }
    this.emitChange();
  }

  addLetter(text) {
    this.letters.push(text);
    this.emitChange();
    return this.letters.length;
  }

  recordEnemyDefeat(isBoss = false) {
    this.defeated += 1;
    if (isBoss) this.bossDefeated = true;
    this.emitChange();
  }

  getCookedCount() {
    return RECIPE_KEYS.filter((k) => this.cooked[k]).length;
  }

  getCookedNames() {
    return RECIPE_KEYS.filter((k) => this.cooked[k]).map((k) => RECIPES_DATA[k].name.toLowerCase());
  }

  toJSON() {
    return {
      x: this.x,
      z: this.z,
      yaw: this.yaw,
      pitch: this.pitch,
      level: this.level,
      lives: this.lives,
      maxLives: this.maxLives,
      hp: this.hp,
      maxHp: this.maxHp,
      mp: this.mp,
      maxMp: this.maxMp,
      xp: this.xp,
      nextXp: this.nextXp,
      atk: this.atk,
      def: this.def,
      critChance: this.critChance,
      pp: { ...this.pp },
      foods: { ...this.foods },
      goldenFoods: { ...this.goldenFoods },
      cooked: { ...this.cooked },
      bondGauge: this.bondGauge,
      spices: this.spices,
      ak47Ammo: this.ak47Ammo,
      timeSinceLastMeal: Math.round(this.timeSinceLastMeal || 0),
      nextFaintThreshold: this.nextFaintThreshold || 210,
      constipation: Math.round(this.constipation || 0),
      perks: [...this.perks],
      pendingPerkPoints: this.pendingPerkPoints,
      hasKey: this.hasKey,
      hasBow: this.hasBow,
      hasThread: this.hasThread,
      hasBackpack: this.hasBackpack,
      equipped: { ...this.equipped },
      ownedEquipment: [...this.ownedEquipment],
      unlockedRecipes: [...this.unlockedRecipes],
      letters: [...this.letters],
      defeated: this.defeated,
      bossDefeated: this.bossDefeated,
    };
  }

  fromJSON(data) {
    if (!data) return;
    this.x = data.x ?? this.x;
    this.z = data.z ?? this.z;
    this.yaw = data.yaw ?? this.yaw;
    this.pitch = data.pitch ?? 0;
    this.bobPhase = 0;
    this.stepAccum = 0;

    this.level = data.level ?? 1;
    this.maxLives = data.maxLives ?? MAX_LIVES;
    this.lives = Math.max(0, Math.min(this.maxLives, data.lives ?? MAX_LIVES));
    this.maxHp = data.maxHp ?? 65;
    this.hp = Math.min(this.maxHp, data.hp ?? this.maxHp);
    this.maxMp = data.maxMp ?? 35;
    this.mp = Math.min(this.maxMp, data.mp ?? this.maxMp);
    this.xp = data.xp ?? 0;
    this.nextXp = data.nextXp ?? 35;
    this.atk = data.atk ?? 11;
    this.def = data.def ?? 3;
    this.critChance = data.critChance ?? 0.1;

    this.pp = {
      hug: data.pp?.hug ?? MOVES_DATA.hug.maxPp,
      words: data.pp?.words ?? MOVES_DATA.words.maxPp,
      purr: data.pp?.purr ?? MOVES_DATA.purr.maxPp,
      trust: data.pp?.trust ?? MOVES_DATA.trust.maxPp,
    };

    this.foods = Object.fromEntries(RECIPE_KEYS.map((k) => [k, data.foods?.[k] ?? 0]));
    this.goldenFoods = Object.fromEntries(RECIPE_KEYS.map((k) => [k, data.goldenFoods?.[k] ?? 0]));
    this.cooked = Object.fromEntries(RECIPE_KEYS.map((k) => [k, Boolean(data.cooked?.[k])]));

    this.bondGauge = Math.max(0, Math.min(100, data.bondGauge ?? 0));
    this.spices = data.spices ?? 0;
    this.ak47Ammo = Math.max(0, Math.min(3, data.ak47Ammo ?? 0));
    this.timeSinceLastMeal = Math.max(0, data.timeSinceLastMeal ?? 0);
    this.nextFaintThreshold = data.nextFaintThreshold ?? this.rollFaintThreshold();
    this.constipation = Math.max(0, Math.min(100, data.constipation ?? 0));
    this.hungerWarnStage =
      this.timeSinceLastMeal / this.nextFaintThreshold >= 0.88
        ? 2
        : this.timeSinceLastMeal / this.nextFaintThreshold >= 0.65
          ? 1
          : 0;
    this.perks = Array.isArray(data.perks) ? [...data.perks] : [];
    this.pendingPerkPoints = data.pendingPerkPoints ?? 0;
    this.speed = this.perks.includes('agile_paws') ? 7.13 : 6.2;
    this.sprintSpeed = this.perks.includes('agile_paws') ? 9.2 : 8.0;
    this.dashMaxCooldown = this.perks.includes('agile_paws') ? 1.3 : 1.9;
    this.isCrouching = false;
    this.dashCooldown = 0;
    this.dashActiveTimer = 0;
    this.brazierWarmthBonus = 0;

    this.hasKey = Boolean(data.hasKey);
    this.hasBow = Boolean(data.hasBow);
    this.hasThread = Boolean(data.hasThread);
    this.hasBackpack = Boolean(data.hasBackpack);
    this.equipped = {
      weapon: data.equipped?.weapon && EQUIPMENT_CATALOG[data.equipped.weapon] ? data.equipped.weapon : null,
      armor: data.equipped?.armor && EQUIPMENT_CATALOG[data.equipped.armor] ? data.equipped.armor : null,
      accessory: data.equipped?.accessory && EQUIPMENT_CATALOG[data.equipped.accessory] ? data.equipped.accessory : null,
    };
    this.ownedEquipment = Array.isArray(data.ownedEquipment)
      ? data.ownedEquipment.filter((id) => Boolean(EQUIPMENT_CATALOG[id]))
      : Object.values(this.equipped).filter(Boolean);
    this.unlockedRecipes = Array.isArray(data.unlockedRecipes)
      ? data.unlockedRecipes.filter((k) => Boolean(RECIPES_DATA[k]))
      : [];
    this.letters = Array.isArray(data.letters) ? [...data.letters] : [];
    this.defeated = data.defeated ?? 0;
    this.bossDefeated = Boolean(data.bossDefeated);

    this.emitChange();
  }
}
