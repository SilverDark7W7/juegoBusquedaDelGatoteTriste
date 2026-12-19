import {
  CHESTS_DATA,
  COOKING_STATIONS_DATA,
  DOOR_COORDS,
  FOUNTAIN_DATA,
  MAP_SIZE,
  MAP_TEMPLATE,
  SAD_CAT_COORDS,
  TILE_SIZE,
  TILE_TYPES,
} from '../data/mapData.js';
import { ENEMIES_DATA } from '../data/enemiesData.js';
import { LETTERS_DATA } from '../data/lettersData.js';

export class WorldModel {
  constructor(bus) {
    this.bus = bus;
    this.size = MAP_SIZE;
    this.tileSize = TILE_SIZE;
    this.map = [];
    this.visited = [];
    this.objects = [];
    this.reset();
  }

  reset() {
    this.map = MAP_TEMPLATE.map((row) => [...row]);
    this.visited = Array.from({ length: this.size }, () => Array(this.size).fill(false));

    const entities = [
      ...COOKING_STATIONS_DATA.map((s) => ({ ...s })),
      ...LETTERS_DATA.map((l) => ({ ...l, collected: false })),
      ...CHESTS_DATA.map((c) => ({ ...c, opened: false })),
      { ...FOUNTAIN_DATA },
      ...ENEMIES_DATA.map((e) => ({
        ...e,
        quotes: [...e.quotes],
        defeated: false,
        fleeCooldown: 0,
      })),
      { id: 'sadcat-main', type: 'sadcat', gx: SAD_CAT_COORDS.gx, gz: SAD_CAT_COORDS.gz },
    ];

    this.objects = entities.map((obj) => ({
      ...obj,
      wx: obj.gx * this.tileSize,
      wz: obj.gz * this.tileSize,
    }));

    this.bus?.emit('world:reset', this);
  }

  isSolid(gx, gz) {
    if (gx < 0 || gx >= this.size || gz < 0 || gz >= this.size) return true;
    const tile = this.map[gz][gx];
    return (
      tile === TILE_TYPES.STONE_WALL ||
      tile === TILE_TYPES.HEDGE_WALL ||
      tile === TILE_TYPES.SANCTUARY_DOOR
    );
  }

  collidesAt(nx, nz, radius = 0.65) {
    const corners = [
      [nx - radius, nz - radius],
      [nx + radius, nz - radius],
      [nx - radius, nz + radius],
      [nx + radius, nz + radius],
    ];
    for (const [cx, cz] of corners) {
      if (this.isSolid(Math.round(cx / this.tileSize), Math.round(cz / this.tileSize))) {
        return true;
      }
    }
    return false;
  }

  revealAt(wx, wz) {
    const gx = Math.round(wx / this.tileSize);
    const gz = Math.round(wz / this.tileSize);
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = gx + dx;
        const nz = gz + dz;
        if (nx >= 0 && nx < this.size && nz >= 0 && nz < this.size) {
          this.visited[nz][nx] = true;
        }
      }
    }
  }

  isDoorClosed() {
    return this.map[DOOR_COORDS.gz][DOOR_COORDS.gx] === TILE_TYPES.SANCTUARY_DOOR;
  }

  openSanctuaryDoor() {
    if (!this.isDoorClosed()) return false;
    this.map[DOOR_COORDS.gz][DOOR_COORDS.gx] = TILE_TYPES.FLOOR;
    this.bus?.emit('world:doorOpened');
    return true;
  }

  markObjectRemoved(id) {
    const obj = this.objects.find((o) => o.id === id);
    if (!obj) return;
    if (obj.type === 'chest') obj.opened = true;
    if (obj.type === 'letter') obj.collected = true;
    if (obj.type === 'enemy') obj.defeated = true;
    this.bus?.emit('world:objectRemoved', { id, object: obj });
  }

  setEnemyFleeCooldown(id, seconds = 1.8) {
    const enemy = this.objects.find((o) => o.id === id);
    if (enemy) {
      enemy.fleeCooldown = seconds;
    }
  }

  tickCooldowns(dt) {
    for (const obj of this.objects) {
      if (obj.type === 'enemy' && obj.fleeCooldown > 0) {
        obj.fleeCooldown = Math.max(0, obj.fleeCooldown - dt);
      }
    }
  }

  findNearby(px, pz, rescued = false) {
    let interactable = null;

    if (
      this.isDoorClosed() &&
      Math.hypot(px - DOOR_COORDS.gx * this.tileSize, pz - DOOR_COORDS.gz * this.tileSize) < 3.2
    ) {
      interactable = { id: 'sanctuary-door', type: 'door' };
    }

    for (const obj of this.objects) {
      if (obj.opened || obj.defeated || obj.collected) continue;
      const dist = Math.hypot(px - obj.wx, pz - obj.wz);

      if (obj.type === 'enemy' && dist < 2.2 && (obj.fleeCooldown || 0) <= 0) {
        return { encounterEnemy: obj, interactable: null };
      }

      const canInteract =
        obj.type === 'cook' ||
        obj.type === 'chest' ||
        obj.type === 'letter' ||
        obj.type === 'fountain' ||
        (obj.type === 'sadcat' && !rescued);

      if (canInteract && dist < 2.95) {
        interactable = obj;
      }
    }

    return { encounterEnemy: null, interactable };
  }

  getDirectionToSadCat(px, pz) {
    const dx = SAD_CAT_COORDS.gx * this.tileSize - px;
    const dz = SAD_CAT_COORDS.gz * this.tileSize - pz;
    if (Math.abs(dz) > Math.abs(dx)) {
      return dz > 0 ? 'el sur' : 'el norte';
    }
    return dx > 0 ? 'el este' : 'el oeste';
  }

  getMissionText(player, rescued) {
    if (rescued) return '¡Disfruta el jardín junto a tu Gatote! 💖';
    if (player.bossDefeated) return 'Acércate y abraza a tu Gatote Negro 🖤';
    if (!this.isDoorClosed()) return 'Vence a La Soledad en la entrada del Santuario ⚔️';
    if (player.hasKey) return 'Abre la Puerta del Santuario al sureste 🚪';
    return 'Cocina platillos 🍳 y busca la Llave 🔑';
  }

  toJSON() {
    return {
      doorOpen: !this.isDoorClosed(),
      visited: this.visited.map((row) => row.map((v) => (v ? 1 : 0))),
      openedChests: this.objects.filter((o) => o.type === 'chest' && o.opened).map((o) => o.id),
      collectedLetters: this.objects
        .filter((o) => o.type === 'letter' && o.collected)
        .map((o) => o.id),
      defeatedEnemies: this.objects
        .filter((o) => o.type === 'enemy' && o.defeated)
        .map((o) => o.id),
    };
  }

  fromJSON(data) {
    this.reset();
    if (!data) return;

    if (data.doorOpen) {
      this.map[DOOR_COORDS.gz][DOOR_COORDS.gx] = TILE_TYPES.FLOOR;
    }

    if (Array.isArray(data.visited) && data.visited.length === this.size) {
      this.visited = data.visited.map((row) => row.map((v) => Boolean(v)));
    }

    const openedSet = new Set(data.openedChests || []);
    const collectedSet = new Set(data.collectedLetters || []);
    const defeatedSet = new Set(data.defeatedEnemies || []);

    for (const obj of this.objects) {
      if (obj.type === 'chest' && openedSet.has(obj.id)) obj.opened = true;
      if (obj.type === 'letter' && collectedSet.has(obj.id)) obj.collected = true;
      if (obj.type === 'enemy' && defeatedSet.has(obj.id)) obj.defeated = true;
    }
  }
}
