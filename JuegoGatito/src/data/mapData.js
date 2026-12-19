export const TILE_SIZE = 4;

export const TILE_TYPES = Object.freeze({
  FLOOR: 0,
  STONE_WALL: 1,
  HEDGE_WALL: 2,
  SANCTUARY_DOOR: 3,
});

export const DOOR_COORDS = Object.freeze({ gx: 8, gz: 11 });
export const SAD_CAT_COORDS = Object.freeze({ gx: 12, gz: 12 });
export const PLAYER_SPAWN = Object.freeze({
  gx: 1,
  gz: 1,
  yaw: -Math.PI / 2,
});

// Mapa 15x15 (100% accesible, Santuario sellado por puerta en [11][8])
export const MAP_TEMPLATE = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 0, 1],
  [1, 0, 2, 0, 2, 0, 1, 1, 1, 0, 2, 0, 2, 0, 1],
  [1, 0, 2, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 1],
  [1, 0, 1, 1, 1, 2, 1, 0, 2, 2, 1, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 2, 0, 1],
  [1, 2, 2, 0, 2, 0, 1, 1, 0, 2, 2, 0, 2, 0, 1],
  [1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 2, 2, 1, 1, 2, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
  [1, 0, 2, 2, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 1, 0, 3, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export const MAP_SIZE = MAP_TEMPLATE.length;

export const PAW_HINT_COORDS = [
  [2, 1],
  [3, 3],
  [5, 5],
  [7, 7],
  [7, 11],
  [10, 11],
];

export const LANTERN_COORDS = [
  [1, 1],
  [5, 1],
  [11, 1],
  [1, 7],
  [7, 7],
  [5, 9],
  [13, 7],
  [12, 12],
];

export const COOKING_STATIONS_DATA = [
  { id: 'cook-chocolate', type: 'cook', recipe: 'chocolate', gx: 2, gz: 1, title: '☕🧀 Chocolate con Queso' },
  { id: 'cook-huevos', type: 'cook', recipe: 'huevos', gx: 5, gz: 5, title: '🍳 Huevos Revueltos' },
  { id: 'cook-atun', type: 'cook', recipe: 'atun', gx: 11, gz: 3, title: '🐟🍅 Atún con Tomate' },
  { id: 'cook-lasana', type: 'cook', recipe: 'lasana', gx: 7, gz: 11, title: '🍝 Lasaña Casera' },
];

export const CHESTS_DATA = [
  { id: 'chest-bow', type: 'chest', gx: 13, gz: 1, reward: 'bow', label: '🎀 Moño de Promesa (+5 DEF)' },
  { id: 'chest-thread', type: 'chest', gx: 1, gz: 13, reward: 'thread', label: '🧵 Hilo Rojo del Corazón (+6 ATQ)' },
  { id: 'chest-key', type: 'chest', gx: 13, gz: 7, reward: 'key', label: '🔑 Llave de la Confianza' },
];

export const FOUNTAIN_DATA = {
  id: 'fountain-main',
  type: 'fountain',
  gx: 5,
  gz: 9,
};
