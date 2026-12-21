export const RARITY_KEYS = Object.freeze(['common', 'rare', 'epic', 'legendary']);

export const RARITY_META = Object.freeze({
  common: {
    key: 'common',
    label: 'Común',
    tier: 1,
    weight: 58,
    costFood: 1,
    badgeClass: 'rarity-common',
    glowHex: 0x94a3b8,
    glowRgba: 'rgba(203,213,225,0.75)',
  },
  rare: {
    key: 'rare',
    label: 'Raro',
    tier: 2,
    weight: 27,
    costFood: 2,
    badgeClass: 'rarity-rare',
    glowHex: 0x38bdf8,
    glowRgba: 'rgba(56,189,248,0.88)',
  },
  epic: {
    key: 'epic',
    label: 'Épico',
    tier: 3,
    weight: 11,
    costFood: 3,
    badgeClass: 'rarity-epic',
    glowHex: 0xc084fc,
    glowRgba: 'rgba(192,132,252,0.92)',
  },
  legendary: {
    key: 'legendary',
    label: 'Legendario',
    tier: 4,
    weight: 4,
    costFood: 5,
    badgeClass: 'rarity-legendary',
    glowHex: 0xfde047,
    glowRgba: 'rgba(253,224,71,0.96)',
  },
});

function defEq(id, rarity, slot, name, style, colorHex, accentHex, stats, desc) {
  const rm = RARITY_META[rarity];
  return {
    id,
    rarity,
    tier: rm.tier,
    costFood: rm.costFood,
    slot,
    name,
    style,
    colorHex,
    accentHex,
    atk: stats.atk || 0,
    def: stats.def || 0,
    maxHp: stats.maxHp || 0,
    maxMp: stats.maxMp || 0,
    crit: stats.crit || 0,
    icon: slot === 'weapon' ? 'swords' : slot === 'armor' ? 'shield' : 'crown',
    desc,
  };
}

// ==========================================================
// 40 EQUIPOS VISUALES 3D (10 Común · 10 Raro · 10 Épico · 10 Legendario)
// Todos visibles sobre Susana en 3ª persona y en la Arena 3D
// ==========================================================
const RAW_ITEMS = [
  // -------------------- 10 COMÚN (Tier 1 · 1 comida) --------------------
  defEq('wooden_sword', 'common', 'weapon', 'Espadita de Roble', 'sword', 0xd99b52, 0xfde68a, { atk: 4, crit: 0.02 }, 'Espadita ligera tallada para michis valientes.'),
  defEq('bamboo_dagger', 'common', 'weapon', 'Daga de Bambú', 'dagger', 0x84cc16, 0xd9f99d, { atk: 3, crit: 0.05 }, 'Hoja ágil para cortes rápidos y precisos.'),
  defEq('twig_wand', 'common', 'weapon', 'Varita del Jardín', 'staff', 0xa16207, 0x86efac, { atk: 3, maxMp: 8 }, 'Ramita encantada que amplifica tu Calma.'),
  defEq('leather_vest', 'common', 'armor', 'Peto Aventurero', 'vest', 0x92400e, 0xfbbf24, { def: 3, maxHp: 14 }, 'Peto de cuero suave para explorar sin miedo.'),
  defEq('linen_cloak', 'common', 'armor', 'Capita de Lino', 'cape', 0x94a3b8, 0xe2e8f0, { def: 2, maxHp: 12, maxMp: 6 }, 'Capa ligera tejida para caminatas nocturnas.'),
  defEq('wool_poncho', 'common', 'armor', 'Poncho Tibio', 'vest', 0xb45309, 0xfef3c7, { def: 3, maxHp: 16 }, 'Abriga a Susana contra la bruma fría.'),
  defEq('lucky_bell', 'common', 'accessory', 'Cascabel de Suerte', 'bell', 0xfacc15, 0xf43f5e, { atk: 2, def: 2, maxMp: 8, crit: 0.03 }, 'Collar con cascabel dorado resonante.'),
  defEq('cloth_bandana', 'common', 'accessory', 'Bandana Viajera', 'scarf', 0xef4444, 0xfecaca, { atk: 3, def: 1, maxHp: 10 }, 'Pañuelo rojo atado al cuello con estilo.'),
  defEq('flower_pin', 'common', 'accessory', 'Corona de Flores', 'flower_crown', 0xf472b6, 0xfef08a, { def: 2, maxHp: 12, maxMp: 8 }, 'Aroma primaveral que serena el corazón.'),
  defEq('round_glasses', 'common', 'accessory', 'Lentes de Lectura', 'glasses', 0x38bdf8, 0xfde68a, { atk: 2, maxMp: 10, crit: 0.05 }, 'Mejoran la puntería para golpes críticos.'),

  // -------------------- 10 RARO (Tier 2 · 2 comidas) --------------------
  defEq('lunar_blade', 'rare', 'weapon', 'Espada Lunar', 'sword', 0xbfdbfe, 0x38bdf8, { atk: 9, def: 1, crit: 0.05 }, 'Hoja plateada templada bajo la luna.'),
  defEq('coral_rapier', 'rare', 'weapon', 'Florete de Coral', 'rapier', 0xfb7185, 0x7dd3fc, { atk: 8, crit: 0.08 }, 'Estocadas elegantes de alta precisión.'),
  defEq('crystal_wand', 'rare', 'weapon', 'Bastón de Cuarzo', 'staff', 0x67e8f9, 0xe0f2fe, { atk: 7, maxMp: 16, crit: 0.04 }, 'Canaliza la luz lunar en cada hechizo.'),
  defEq('silver_mail', 'rare', 'armor', 'Coraza Lunar', 'plate', 0x94a3b8, 0x7dd3fc, { atk: 1, def: 7, maxHp: 26 }, 'Placas plateadas ligeras y resistentes.'),
  defEq('cobalt_cape', 'rare', 'armor', 'Capa de Cobalto', 'cape', 0x1d4ed8, 0x93c5fd, { def: 6, maxHp: 22, maxMp: 12 }, 'Manto azul marino bordado con estrellas.'),
  defEq('scout_mantle', 'rare', 'armor', 'Manto Explorador', 'vest', 0x0f766e, 0x5eead4, { atk: 2, def: 6, maxHp: 24 }, 'Armadura ágil usada por gatos viajeros.'),
  defEq('moon_tiara', 'rare', 'accessory', 'Tiara de Luna', 'tiara', 0xfde047, 0x38bdf8, { atk: 5, def: 4, maxHp: 14, maxMp: 16, crit: 0.05 }, 'Diadema dorada con gema celeste brillante.'),
  defEq('sapphire_collar', 'rare', 'accessory', 'Collar de Zafiro', 'bell', 0x38bdf8, 0x1d4ed8, { atk: 4, def: 5, maxMp: 18 }, 'Zafiro azul que protege tu energía.'),
  defEq('aviator_goggles', 'rare', 'accessory', 'Goggles de Piloto', 'glasses', 0xf59e0b, 0x38bdf8, { atk: 5, def: 3, crit: 0.08 }, 'Gafas de aventura para ver cada debilidad.'),
  defEq('leaf_crown', 'rare', 'accessory', 'Corona del Bosque', 'flower_crown', 0x22c55e, 0xfde047, { def: 5, maxHp: 24, maxMp: 12 }, 'Hojas esmeralda tejidas con rocío mágico.'),

  // -------------------- 10 ÉPICO (Tier 3 · 3 comidas) --------------------
  defEq('ruby_katana', 'epic', 'weapon', 'Katana Rubí', 'katana', 0xf43f5e, 0xfde047, { atk: 15, def: 1, crit: 0.09 }, 'Filo curvo carmesí de corte relámpago.'),
  defEq('amethyst_axe', 'epic', 'weapon', 'Hacha Amatista', 'axe', 0xa855f7, 0xf0abfc, { atk: 17, def: 2, maxHp: 14 }, 'Cristal violeta que rompe defensas rivales.'),
  defEq('nebula_staff', 'epic', 'weapon', 'Cetro de Nebulosa', 'staff', 0x8b5cf6, 0x67e8f9, { atk: 13, maxMp: 28, crit: 0.07 }, 'Orbe galáctico cargado de energía astral.'),
  defEq('royal_cape', 'epic', 'armor', 'Capa Real Encantada', 'cape', 0x7e22ce, 0xfde047, { atk: 2, def: 11, maxHp: 40, maxMp: 8 }, 'Manto púrpura bordado en hilo de oro.'),
  defEq('valkyrie_plate', 'epic', 'armor', 'Coraza Valquiria', 'plate', 0xe2e8f0, 0xf472b6, { atk: 4, def: 12, maxHp: 44 }, 'Armadura alada de acero y rubíes.'),
  defEq('velvet_robe', 'epic', 'armor', 'Túnica Astral', 'cape', 0x312e81, 0xc084fc, { atk: 3, def: 9, maxHp: 34, maxMp: 24 }, 'Tejido estelar que potencia tus técnicas.'),
  defEq('heart_scarf', 'epic', 'accessory', 'Bufanda del Corazón', 'scarf', 0xf472b6, 0xfef08a, { atk: 8, def: 6, maxHp: 28, maxMp: 14, crit: 0.06 }, 'Bufanda cálida tejida con puro cariño.'),
  defEq('witch_hat_acc', 'epic', 'accessory', 'Sombrero Arcano', 'witch_hat', 0x581c87, 0xe879f9, { atk: 9, def: 5, maxMp: 28, crit: 0.07 }, 'Sombrero mágico puntiagudo con estrellas.'),
  defEq('fairy_wings', 'epic', 'accessory', 'Alitas de Hada', 'wings', 0xf9a8d4, 0x67e8f9, { atk: 7, def: 7, maxHp: 26, crit: 0.08 }, 'Alas translúcidas que destellan al caminar.'),
  defEq('orbit_gem', 'epic', 'accessory', 'Orbe Lunar', 'orbit_orb', 0xc084fc, 0x38bdf8, { atk: 9, def: 6, maxMp: 22, crit: 0.07 }, 'Gema levitante que gira alrededor de Susana.'),

  // -------------------- 10 LEGENDARIO (Tier 4 · 5 comidas) --------------------
  defEq('starlight_rapier', 'legendary', 'weapon', 'Espada Estelar Real', 'rapier', 0xfef08a, 0xf472b6, { atk: 23, def: 2, maxMp: 10, crit: 0.12 }, 'Hoja legendaria forjada con luz de estrellas.'),
  defEq('sun_greatsword', 'legendary', 'weapon', 'Espadón Solar', 'greatsword', 0xf59e0b, 0xfef08a, { atk: 26, def: 3, maxHp: 24, crit: 0.1 }, 'Hoja ardiente del amanecer eterno.'),
  defEq('eclipse_scythe', 'legendary', 'weapon', 'Guadaña del Eclipse', 'axe', 0x4c1d95, 0xf43f5e, { atk: 25, maxMp: 18, crit: 0.14 }, 'Arma mítica capaz de partir sombras mayores.'),
  defEq('eclipse_aegis', 'legendary', 'armor', 'Armadura del Eclipse', 'plate', 0x1e1b4b, 0xe879f9, { atk: 5, def: 17, maxHp: 62, maxMp: 14, crit: 0.04 }, 'Armadura mítica de obsidiana y aura violeta.'),
  defEq('seraph_wings', 'legendary', 'armor', 'Alas de Serafín', 'wings', 0xfef9c3, 0xfde047, { atk: 7, def: 15, maxHp: 56, maxMp: 20, crit: 0.06 }, 'Alas doradas majestuosas visibles en todo momento.'),
  defEq('empress_mantle', 'legendary', 'armor', 'Manto Emperatriz', 'cape', 0x9d174d, 0xfde047, { atk: 6, def: 16, maxHp: 66, maxMp: 16 }, 'Capa imperial de terciopelo rubí y oro.'),
  defEq('celestial_halo', 'legendary', 'accessory', 'Halo Estelar', 'halo', 0xfef08a, 0x67e8f9, { atk: 12, def: 9, maxHp: 32, maxMp: 28, crit: 0.1 }, 'Aureola dorada flotante bendita por la luna.'),
  defEq('imperial_crown', 'legendary', 'accessory', 'Corona Imperial', 'tiara', 0xfacc15, 0xf43f5e, { atk: 14, def: 11, maxHp: 42, crit: 0.1 }, 'Corona de oro puro digna de la reina Susana.'),
  defEq('phoenix_scarf', 'legendary', 'accessory', 'Bufanda Fénix', 'scarf', 0xf97316, 0xfef08a, { atk: 13, def: 10, maxHp: 48, maxMp: 20, crit: 0.09 }, 'Tejido incandescente que renueva tu vigor.'),
  defEq('cosmic_orbs', 'legendary', 'accessory', 'Anillo de Estrellas', 'orbit_orb', 0xfde047, 0xe879f9, { atk: 14, def: 9, maxMp: 34, crit: 0.12 }, 'Constelación viva orbitando sobre Susana.'),
];

export const EQUIPMENT_CATALOG = Object.freeze(
  Object.fromEntries(RAW_ITEMS.map((item) => [item.id, Object.freeze(item)]))
);

export const EQUIPMENT_IDS = Object.freeze(RAW_ITEMS.map((i) => i.id));

export const EQUIPMENT_BY_RARITY = Object.freeze({
  common: Object.freeze(RAW_ITEMS.filter((i) => i.rarity === 'common').map((i) => i.id)),
  rare: Object.freeze(RAW_ITEMS.filter((i) => i.rarity === 'rare').map((i) => i.id)),
  epic: Object.freeze(RAW_ITEMS.filter((i) => i.rarity === 'epic').map((i) => i.id)),
  legendary: Object.freeze(RAW_ITEMS.filter((i) => i.rarity === 'legendary').map((i) => i.id)),
});

/**
 * Selecciona una rareza con probabilidad inversamente proporcional a su poder.
 * Cuanto más rara (Épico / Legendario), mucho más difícil de conseguir.
 */
export function rollRarity(levelIndex = 0, rng = Math.random, { bonusLuck = 0 } = {}) {
  const depth = Math.max(0, Math.min(14, levelIndex));
  const wLegend = Math.min(8, 1.5 + depth * 0.35 + bonusLuck * 2.0);
  const wEpic = Math.min(20, 6.5 + depth * 0.7 + bonusLuck * 3.0);
  const wRare = Math.min(34, 24 + depth * 0.5);
  const wCommon = Math.max(38, 100 - wLegend - wEpic - wRare);
  const total = wCommon + wRare + wEpic + wLegend;
  let roll = rng() * total;
  if (roll < wLegend) return 'legendary';
  roll -= wLegend;
  if (roll < wEpic) return 'epic';
  roll -= wEpic;
  if (roll < wRare) return 'rare';
  return 'common';
}

export function getEquipmentForLevel(levelIndex = 0, rng = Math.random, excludeIds = [], opts = {}) {
  const rarity = opts.forceRarity || rollRarity(levelIndex, rng, opts);
  const exclude = new Set(excludeIds);
  const byRarity = EQUIPMENT_BY_RARITY[rarity]
    .map((id) => EQUIPMENT_CATALOG[id])
    .filter((it) => !exclude.has(it.id) && (!opts.slot || it.slot === opts.slot));
  if (byRarity.length > 0) {
    return byRarity[Math.floor(rng() * byRarity.length)];
  }
  const fallback = RAW_ITEMS.filter((it) => !exclude.has(it.id) && (!opts.slot || it.slot === opts.slot));
  const pool = fallback.length > 0 ? fallback : RAW_ITEMS;
  return pool[Math.floor(rng() * pool.length)];
}

export function getMerchantInventory(levelIndex = 0, rng = Math.random) {
  const slots = ['weapon', 'armor', 'accessory', null];
  const picks = [];
  for (const slot of slots) {
    const item = getEquipmentForLevel(levelIndex, rng, picks, {
      slot: slot || undefined,
      bonusLuck: 0.7,
    });
    if (item) picks.push(item.id);
  }
  return picks;
}

/**
 * Selecciona una reliquia rara (Raro, Épico o Legendario) del saco del Gato Estafador.
 * Nunca entrega objetos Comunes.
 */
export function getScammerRareReward(levelIndex = 0, rng = Math.random, excludeIds = []) {
  const depthBonus = Math.max(0, Math.min(14, levelIndex)) * 0.004;
  const r = rng();
  const forceRarity =
    r < 0.08 + depthBonus * 0.5
      ? 'legendary'
      : r < 0.35 + depthBonus
        ? 'epic'
        : 'rare';
  const exclude = new Set(excludeIds);
  const preferred = EQUIPMENT_BY_RARITY[forceRarity]
    .map((id) => EQUIPMENT_CATALOG[id])
    .filter((it) => !exclude.has(it.id));
  if (preferred.length > 0) {
    return preferred[Math.floor(rng() * preferred.length)];
  }
  const highTierPool = ['legendary', 'epic', 'rare']
    .flatMap((key) => EQUIPMENT_BY_RARITY[key])
    .map((id) => EQUIPMENT_CATALOG[id]);
  const unownedHigh = highTierPool.filter((it) => !exclude.has(it.id));
  const pool = unownedHigh.length > 0 ? unownedHigh : highTierPool;
  return pool[Math.floor(rng() * pool.length)];
}

export function formatEquipmentStats(item) {
  if (!item) return '';
  const parts = [];
  if (item.atk) parts.push(`ATQ +${item.atk}`);
  if (item.def) parts.push(`DEF +${item.def}`);
  if (item.maxHp) parts.push(`HP +${item.maxHp}`);
  if (item.maxMp) parts.push(`MP +${item.maxMp}`);
  if (item.crit) parts.push(`CRIT +${Math.round(item.crit * 100)}%`);
  return parts.join(' · ');
}

/**
 * Calcula los atributos actuales de Susana y los proyectados al probar/equipar una pieza.
 * Ideal para la comparativa estilo RPG en el menú de equipamiento.
 */
export function computeEquipmentPreviewStats(player, previewItem = null) {
  const curAtk = typeof player?.getEffectiveAtk === 'function' ? player.getEffectiveAtk() : player?.atk || 0;
  const curDef = typeof player?.getEffectiveDef === 'function' ? player.getEffectiveDef() : player?.def || 0;
  const curHp = player?.maxHp || 0;
  const curMp = player?.maxMp || 0;
  const curCrit =
    typeof player?.getEffectiveCritChance === 'function'
      ? player.getEffectiveCritChance()
      : player?.critChance || 0;

  const current = {
    atk: curAtk,
    def: curDef,
    maxHp: curHp,
    maxMp: curMp,
    critPct: Math.round(curCrit * 100),
  };

  if (!previewItem) {
    return {
      current,
      projected: { ...current },
      delta: { atk: 0, def: 0, maxHp: 0, maxMp: 0, critPct: 0 },
      isDifferent: false,
    };
  }

  const equippedId = player?.equipped?.[previewItem.slot] || null;
  if (equippedId === previewItem.id) {
    return {
      current,
      projected: { ...current },
      delta: { atk: 0, def: 0, maxHp: 0, maxMp: 0, critPct: 0 },
      isDifferent: false,
    };
  }

  const curSlotItem = equippedId ? EQUIPMENT_CATALOG[equippedId] : null;
  const dAtk = (previewItem.atk || 0) - (curSlotItem?.atk || 0);
  const dDef = (previewItem.def || 0) - (curSlotItem?.def || 0);
  const dHp = (previewItem.maxHp || 0) - (curSlotItem?.maxHp || 0);
  const dMp = (previewItem.maxMp || 0) - (curSlotItem?.maxMp || 0);
  const nextCrit = Math.min(0.75, Math.max(0, curCrit + ((previewItem.crit || 0) - (curSlotItem?.crit || 0))));
  const nextCritPct = Math.round(nextCrit * 100);

  const projected = {
    atk: Math.max(1, curAtk + dAtk),
    def: Math.max(0, curDef + dDef),
    maxHp: Math.max(40, curHp + dHp),
    maxMp: Math.max(20, curMp + dMp),
    critPct: nextCritPct,
  };

  const delta = {
    atk: projected.atk - current.atk,
    def: projected.def - current.def,
    maxHp: projected.maxHp - current.maxHp,
    maxMp: projected.maxMp - current.maxMp,
    critPct: projected.critPct - current.critPct,
  };

  return {
    current,
    projected,
    delta,
    isDifferent:
      delta.atk !== 0 ||
      delta.def !== 0 ||
      delta.maxHp !== 0 ||
      delta.maxMp !== 0 ||
      delta.critPct !== 0,
  };
}
