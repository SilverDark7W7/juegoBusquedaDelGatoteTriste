import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { WorldModel } from '../src/models/WorldModel.js';
import { DOOR_COORDS, TILE_SIZE } from '../src/data/mapData.js';

describe('WorldModel', () => {
  it('blocks solid walls and closed sanctuary door until opened', () => {
    const world = new WorldModel(new EventBus());
    expect(world.isSolid(0, 0)).toBe(true);
    expect(world.isSolid(1, 1)).toBe(false);
    expect(world.isDoorClosed()).toBe(true);
    expect(world.isSolid(DOOR_COORDS.gx, DOOR_COORDS.gz)).toBe(true);

    world.openSanctuaryDoor();
    expect(world.isDoorClosed()).toBe(false);
    expect(world.isSolid(DOOR_COORDS.gx, DOOR_COORDS.gz)).toBe(false);
  });

  it('respects enemy flee cooldown to prevent instant re-encounters', () => {
    const world = new WorldModel(new EventBus());
    const celos = world.objects.find((o) => o.id === 'enemy-celos');

    const before = world.findNearby(celos.wx, celos.wz, false);
    expect(before.encounterEnemy?.id).toBe('enemy-celos');

    world.setEnemyFleeCooldown('enemy-celos', 1.8);
    const duringCooldown = world.findNearby(celos.wx, celos.wz, false);
    expect(duringCooldown.encounterEnemy).toBeNull();

    world.tickCooldowns(2.0);
    const afterCooldown = world.findNearby(celos.wx, celos.wz, false);
    expect(afterCooldown.encounterEnemy?.id).toBe('enemy-celos');
  });

  it('reveals 3x3 fog-of-war tiles around player position', () => {
    const world = new WorldModel(new EventBus());
    world.revealAt(1 * TILE_SIZE, 1 * TILE_SIZE);
    expect(world.visited[1][1]).toBe(true);
    expect(world.visited[0][0]).toBe(true);
    expect(world.visited[2][2]).toBe(true);
    expect(world.visited[10][10]).toBe(false);
  });
});
