export const TILE_SIZE = 4;

export const TILE_TYPES = Object.freeze({
  FLOOR: 0,
  STONE_WALL: 1,
  HEDGE_WALL: 2,
  SANCTUARY_DOOR: 3,
});

export const PLAYER_SPAWN = Object.freeze({
  gx: 1,
  gz: 1,
  yaw: -Math.PI / 2,
});
