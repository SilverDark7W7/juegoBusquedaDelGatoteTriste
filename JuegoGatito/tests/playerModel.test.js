import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import { PlayerModel } from '../src/models/PlayerModel.js';

describe('PlayerModel', () => {
  it('initializes with Susana base stats and East compass direction', () => {
    const player = new PlayerModel(new EventBus());
    expect(player.level).toBe(1);
    expect(player.hp).toBe(65);
    expect(player.mp).toBe(35);
    expect(player.getCompass()).toBe('E');
  });

  it('levels up and restores HP/MP when gaining enough XP', () => {
    const player = new PlayerModel(new EventBus());
    player.takeDamage(20);
    const leveledUp = player.gainXp(40);
    expect(leveledUp).toBe(true);
    expect(player.level).toBe(2);
    expect(player.hp).toBe(player.maxHp);
    expect(player.atk).toBe(14);
  });

  it('applies permanent recipe upgrade only on first cook and grants 2 portions each time', () => {
    const player = new PlayerModel(new EventBus());
    const initialMaxHp = player.maxHp;

    const first = player.completeRecipe('chocolate');
    expect(first.firstTime).toBe(true);
    expect(player.foods.chocolate).toBe(2);
    expect(player.maxHp).toBe(initialMaxHp + 25);

    const second = player.completeRecipe('chocolate');
    expect(second.firstTime).toBe(false);
    expect(player.foods.chocolate).toBe(4);
    expect(player.maxHp).toBe(initialMaxHp + 25);
  });

  it('grants relics and updates stats properly', () => {
    const player = new PlayerModel(new EventBus());
    player.grantRelic('bow');
    player.grantRelic('thread');
    player.grantRelic('key');
    expect(player.hasBow).toBe(true);
    expect(player.hasThread).toBe(true);
    expect(player.hasKey).toBe(true);
    expect(player.def).toBe(8);
    expect(player.atk).toBe(17);
  });
});
