import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { GameStateModel } from '../src/models/GameStateModel.js';
import { PlayerModel } from '../src/models/PlayerModel.js';
import { WorldModel } from '../src/models/WorldModel.js';
import { SaveModel } from '../src/models/SaveModel.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

describe('SaveModel', () => {
  it('saves and restores full player, multi-level world, and game state round-trip', () => {
    const storage = createMemoryStorage();
    const saveModel = new SaveModel(storage);
    const bus = new EventBus();

    const gameState = new GameStateModel(bus);
    const player = new PlayerModel(bus);
    const world = new WorldModel(bus);

    // Advance to Level 3 to verify levelIndex persistence
    world.loadLevel(2);
    const keyChest = world.objects.find((o) => o.type === 'chest' && o.reward === 'key');
    const firstEnemy = world.objects.find((o) => o.type === 'enemy');

    player.x = 20;
    player.z = 28;
    player.grantBackpack();
    player.loseLife();
    player.spendMoveCost('words');
    player.grantRelic('key');
    player.grantRelic('bow');
    player.completeRecipe('chocolate', { bonusPortion: true });
    player.addLetter('Carta de prueba');
    world.openSanctuaryDoor();
    world.markObjectRemoved(keyChest.id);
    world.markObjectRemoved(firstEnemy.id);
    world.revealAt(20, 28);
    gameState.toggleCameraMode();

    expect(saveModel.save({ player, world, gameState })).toBe(true);
    expect(saveModel.hasSave()).toBe(true);

    const summary = saveModel.getSummary();
    expect(summary.stageNumber).toBe(3);
    expect(summary.lives).toBe(6);
    expect(summary.hasBackpack).toBe(true);
    expect(summary.cookedCount).toBe(1);
    expect(summary.lettersCount).toBe(1);

    const loaded = saveModel.load();
    const restoredPlayer = new PlayerModel(bus);
    const restoredWorld = new WorldModel(bus);

    restoredPlayer.fromJSON(loaded.player);
    restoredWorld.fromJSON(loaded.world);

    expect(restoredWorld.levelNumber).toBe(3);
    expect(restoredWorld.runSeed).toBe(world.runSeed);
    expect(restoredPlayer.lives).toBe(6);
    expect(restoredPlayer.hasBackpack).toBe(true);
    expect(restoredPlayer.pp.words).toBe(5);
    expect(restoredPlayer.x).toBe(20);
    expect(restoredPlayer.z).toBe(28);
    expect(restoredPlayer.hasKey).toBe(true);
    expect(restoredPlayer.hasBow).toBe(true);
    expect(restoredPlayer.foods.chocolate).toBe(3);
    expect(restoredPlayer.letters).toEqual(['Carta de prueba']);

    expect(restoredWorld.isDoorClosed()).toBe(false);
    expect(restoredWorld.objects.find((o) => o.id === keyChest.id).opened).toBe(true);
    expect(restoredWorld.objects.find((o) => o.id === firstEnemy.id).defeated).toBe(true);
    expect(loaded.gameState.thirdPerson).toBe(true);

    saveModel.clear();
    expect(saveModel.hasSave()).toBe(false);
  });
});
