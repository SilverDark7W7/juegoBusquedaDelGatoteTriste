import { describe, it, expect } from 'vitest';
import { EventBus } from '../src/core/EventBus.js';
import {
  FOOD_CAP_NO_BACKPACK,
  FOOD_CAP_WITH_BACKPACK,
  MAX_LIVES,
  MOVES_DATA,
  PlayerModel,
} from '../src/models/PlayerModel.js';
import { EQUIPMENT_CATALOG, computeEquipmentPreviewStats } from '../src/data/equipmentData.js';

describe('PlayerModel', () => {
  it('initializes with Susana base stats, 7 lives, full PP, and East compass direction', () => {
    const player = new PlayerModel(new EventBus());
    expect(player.level).toBe(1);
    expect(player.lives).toBe(MAX_LIVES);
    expect(player.hp).toBe(65);
    expect(player.mp).toBe(35);
    expect(player.hasBackpack).toBe(false);
    expect(player.getMaxFoodCapacity()).toBe(FOOD_CAP_NO_BACKPACK);
    expect(player.pp.hug).toBe(MOVES_DATA.hug.maxPp);
    expect(player.getCompass()).toBe('E');
  });

  it('tracks 7 lives down to 0 and restores stats on level up', () => {
    const player = new PlayerModel(new EventBus());
    for (let i = 6; i >= 0; i--) {
      expect(player.loseLife()).toBe(i);
    }
    expect(player.loseLife()).toBe(0);

    player.takeDamage(20);
    player.spendMoveCost('hug');
    const leveledUp = player.gainXp(40);
    expect(leveledUp).toBe(true);
    expect(player.level).toBe(2);
    expect(player.hp).toBe(player.maxHp);
    expect(player.pp.hug).toBe(player.getMoveInfo('hug').maxPp);
    expect(player.pp.hug).toBe(12);
    expect(player.atk).toBe(14);

    // Cofre Secreto devuelve +1 vida si tiene menos de 7
    const reward = player.grantSecretReward();
    expect(reward.gainedLife).toBe(true);
    expect(player.lives).toBe(1);
  });

  it('caps food at 2 without backpack and expands to 10 with backpack', () => {
    const player = new PlayerModel(new EventBus());
    const initialMaxHp = player.maxHp;

    // Sin mochila: máximo 2 comidas
    const first = player.completeRecipe('chocolate', { bonusPortion: true });
    expect(first.firstTime).toBe(true);
    expect(first.portions).toBe(2);
    expect(first.capped).toBe(true);
    expect(player.getTotalFoodCount()).toBe(2);
    expect(player.maxHp).toBe(initialMaxHp + 25);

    // Con mochila: hasta 10 comidas
    player.grantBackpack();
    expect(player.getMaxFoodCapacity()).toBe(FOOD_CAP_WITH_BACKPACK);

    const second = player.completeRecipe('chocolate');
    expect(second.firstTime).toBe(false);
    expect(second.portions).toBe(2);
    expect(player.foods.chocolate).toBe(4);
    expect(player.maxHp).toBe(initialMaxHp + 25);
  });

  it('restores PP and applies distinct food effects when consuming food', () => {
    const player = new PlayerModel(new EventBus());
    player.grantBackpack();
    player.completeRecipe('chocolate');
    player.spendMoveCost('hug');
    player.spendMoveCost('hug');
    player.spendMoveCost('words');
    expect(player.pp.hug).toBe(MOVES_DATA.hug.maxPp - 2);
    expect(player.pp.words).toBe(MOVES_DATA.words.maxPp - 1);

    player.consumeFood('chocolate');
    expect(player.pp.hug).toBe(MOVES_DATA.hug.maxPp);
    expect(player.pp.words).toBe(MOVES_DATA.words.maxPp);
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

  it('computes live RPG preview stats when trying on equipment items', () => {
    const player = new PlayerModel(new EventBus());
    const wooden = EQUIPMENT_CATALOG.wooden_sword;
    const starlight = EQUIPMENT_CATALOG.starlight_rapier;

    // Previewing a weapon on an empty slot
    const previewEmpty = computeEquipmentPreviewStats(player, wooden);
    expect(previewEmpty.isDifferent).toBe(true);
    expect(previewEmpty.delta.atk).toBe(wooden.atk);
    expect(previewEmpty.projected.atk).toBe(player.getEffectiveAtk() + wooden.atk);

    // Equip wooden sword, then preview legendary rapier to verify delta replacement
    player.equipItem(wooden.id);
    const sameItem = computeEquipmentPreviewStats(player, wooden);
    expect(sameItem.isDifferent).toBe(false);
    expect(sameItem.delta.atk).toBe(0);

    const swapPreview = computeEquipmentPreviewStats(player, starlight);
    expect(swapPreview.isDifferent).toBe(true);
    expect(swapPreview.delta.atk).toBe(starlight.atk - wooden.atk);
    expect(swapPreview.delta.def).toBe(starlight.def - wooden.def);
    expect(swapPreview.delta.maxMp).toBe(starlight.maxMp - wooden.maxMp);
    expect(swapPreview.projected.atk).toBe(player.getEffectiveAtk() + (starlight.atk - wooden.atk));
  });
});
