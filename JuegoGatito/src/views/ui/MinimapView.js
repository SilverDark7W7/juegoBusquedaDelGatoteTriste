import { TILE_SIZE, TILE_TYPES } from '../../data/mapData.js';
import { BIOME_META } from '../../data/levelsData.js';

export class MinimapView {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render({ world, player, gameState }) {
    this.renderToCanvas(this.canvas, { world, player, gameState });
  }

  renderToCanvas(targetCanvas, { world, player, gameState }) {
    if (!targetCanvas) return;
    const ctx = targetCanvas.getContext('2d');
    const size = targetCanvas.width;
    const cell = size / world.size;

    ctx.fillStyle = '#0e0717';
    ctx.fillRect(0, 0, size, size);

    for (let z = 0; z < world.size; z++) {
      for (let x = 0; x < world.size; x++) {
        if (!world.visited[z][x]) continue;
        const tile = world.map[z][x];
        const bKey = world.getBiomeAtTile ? world.getBiomeAtTile(x, z) : world.biome;
        const bMeta = BIOME_META[bKey] || BIOME_META.garden;
        ctx.fillStyle =
          tile === TILE_TYPES.STONE_WALL
            ? bMeta.mapStone
            : tile === TILE_TYPES.HEDGE_WALL
              ? bMeta.mapHedge
              : tile === TILE_TYPES.SANCTUARY_DOOR
                ? '#e86ca8'
                : bMeta.mapFloor;
        ctx.fillRect(x * cell, z * cell, cell, cell);
      }
    }

    if (gameState.meowPulse > 0) {
      const goal = world.goalCoords;
      ctx.strokeStyle = `rgba(255,175,215,${Math.min(1, gameState.meowPulse)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        (goal.gx + 0.5) * cell,
        (goal.gz + 0.5) * cell,
        Math.max(2, (1.1 - gameState.meowPulse / 2.2) * (size * 0.18)),
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }

    world.objects.forEach((obj) => {
      if (obj.opened || obj.defeated || obj.collected || obj.activated || obj.lit || obj.pressed) return;
      const isGoalObj = obj.type === 'sadcat' || obj.type === 'portal';
      const isActiveHunter = obj.type === 'enemy' && Boolean(obj.lockedChase);
      if (!world.visited[obj.gz][obj.gx] && !(isGoalObj && gameState.meowPulse > 0) && !isActiveHunter) {
        return;
      }

      const color =
        obj.type === 'cook'
          ? '#ff9f43'
          : obj.type === 'special_oven'
            ? '#f472b6'
            : obj.type === 'enemy'
            ? obj.lockedChase
              ? '#ff5500'
              : obj.isBoss
                ? '#ff3366'
                : obj.key === 'gata_salvaje'
                  ? '#ff9f43'
                  : '#ff7b7b'
            : obj.type === 'chest'
              ? '#ffd95e'
              : obj.type === 'secret_chest'
                ? obj.sealed
                  ? '#b894ff'
                  : '#fff066'
                : obj.type === 'backpack'
                  ? '#ff5fa2'
                  : obj.type === 'ak47'
                    ? '#fb923c'
                    : obj.type === 'monkey'
                      ? '#a16207'
                      : obj.type === 'litterbox'
                        ? '#e6c88a'
                        : obj.type === 'scammer_cat'
                          ? '#facc15'
                          : obj.type === 'addict_cat'
                            ? '#a855f7'
                            : obj.type === 'crystal'
                  ? '#c084fc'
                  : obj.type === 'brazier'
                    ? '#fb923c'
                    : obj.type === 'rune_switch'
                      ? '#fde047'
                      : obj.type === 'fountain'
                        ? '#8be9fd'
                        : obj.type === 'letter'
                          ? '#ffa6d8'
                          : obj.type === 'spice'
                            ? '#ffe066'
                            : obj.type === 'portal'
                            ? '#5cf2ff'
                            : '#ffffff';

      ctx.fillStyle = color;
      ctx.beginPath();
      const radius =
        obj.type === 'backpack' || obj.isBoss || obj.lockedChase ? cell * 0.44 : cell * 0.34;
      const drawGx = obj.type === 'enemy' ? obj.wx / TILE_SIZE : obj.gx;
      const drawGz = obj.type === 'enemy' ? obj.wz / TILE_SIZE : obj.gz;
      ctx.arc((drawGx + 0.5) * cell, (drawGz + 0.5) * cell, radius, 0, Math.PI * 2);
      ctx.fill();

      if (isActiveHunter) {
        ctx.strokeStyle = 'rgba(255, 190, 80, 0.9)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc((drawGx + 0.5) * cell, (drawGz + 0.5) * cell, radius + 2.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

    const px = (player.x / TILE_SIZE + 0.5) * cell;
    const pz = (player.z / TILE_SIZE + 0.5) * cell;
    const dirAng = Math.atan2(-Math.cos(player.yaw), -Math.sin(player.yaw));

    ctx.save();
    ctx.translate(px, pz);
    ctx.fillStyle = 'rgba(255, 224, 145, 0.28)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, cell * 2.4, dirAng - 0.5, dirAng + 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.rotate(dirAng);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cell * 0.48, 0);
    ctx.lineTo(-cell * 0.28, -cell * 0.28);
    ctx.lineTo(-cell * 0.28, cell * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
