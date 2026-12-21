import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { GameStateModel } from '../src/models/GameStateModel.js';
import { PlayerModel } from '../src/models/PlayerModel.js';
import { WorldModel } from '../src/models/WorldModel.js';
import { SaveModel, detectSaveDevice, formatSaveTime } from '../src/models/SaveModel.js';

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
    expect(typeof summary.savedAt).toBe('number');
    expect(summary.device).toBeTruthy();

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

  it('detects device labels, stores device and timestamp, and preserves them across export/import', () => {
    expect(
      detectSaveDevice({
        userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/126.0.0.0 Mobile Safari/537.36',
      })
    ).toBe('📱 Android (Chrome)');
    expect(
      detectSaveDevice({
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1',
      })
    ).toBe('📱 iPhone (Safari)');
    expect(
      detectSaveDevice({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0',
      })
    ).toBe('💻 PC Windows (Edge)');
    expect(
      detectSaveDevice({
        userAgent: 'Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0',
      })
    ).toBe('💻 PC Linux (Firefox)');

    const storage = createMemoryStorage();
    const saveModel = new SaveModel(storage, () => '📱 Android (Chrome)');
    const bus = new EventBus();
    const gameState = new GameStateModel(bus);
    const player = new PlayerModel(bus);
    const world = new WorldModel(bus);

    expect(saveModel.save({ player, world, gameState }, 1)).toBe(true);
    const summary1 = saveModel.getSummary(1);
    expect(summary1.device).toBe('📱 Android (Chrome)');
    expect(summary1.savedAt).toBeGreaterThan(0);

    const exported = saveModel.exportSaveJson(1);
    const imported = saveModel.importSaveJson(exported, 2);
    expect(imported.ok).toBe(true);
    expect(imported.summary.device).toBe('📱 Android (Chrome)');
    expect(imported.summary.savedAt).toBe(summary1.savedAt);

    // Sanitizes potentially unsafe HTML in imported device field
    const tainted = JSON.parse(exported);
    tainted.device = '<img src=x onerror=alert(1)> 📱 Android';
    const importedTainted = saveModel.importSaveJson(JSON.stringify(tainted), 3);
    expect(importedTainted.ok).toBe(true);
    expect(importedTainted.summary.device).not.toContain('<');
    expect(importedTainted.summary.device).not.toContain('>');

    // Formats same-day time and different-day date+time
    const now = new Date(2026, 11, 20, 19, 30, 0).getTime();
    const sameDay = new Date(2026, 11, 20, 14, 5, 0).getTime();
    const prevDay = new Date(2026, 11, 19, 14, 5, 0).getTime();
    const sameDayFormatted = formatSaveTime(sameDay, { now });
    const prevDayFormatted = formatSaveTime(prevDay, { now });
    expect(sameDayFormatted).toBeTruthy();
    expect(prevDayFormatted.length).toBeGreaterThan(sameDayFormatted.length);
  });
});
