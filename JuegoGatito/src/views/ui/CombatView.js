import { ENEMY_SVGS } from '../../data/enemiesData.js';
import { RECIPES_DATA, RECIPE_KEYS } from '../../data/recipesData.js';
import { MOVES_DATA } from '../../models/PlayerModel.js';
import { SUSANA_PORTRAIT_SVG } from './PortraitsSvg.js';

function hpBarGradient(ratio) {
  if (ratio > 0.5) return 'linear-gradient(90deg, #22c55e, #86efac)';
  if (ratio > 0.22) return 'linear-gradient(90deg, #f59e0b, #fde047)';
  return 'linear-gradient(90deg, #e11d48, #fb7185)';
}

export class CombatView {
  constructor() {
    this.modal = document.getElementById('combat-modal');
    this.flashEl = document.getElementById('combat-flash');
    this.enemyTag = document.getElementById('enemy-tag');
    this.enemyName = document.getElementById('enemy-name');
    this.enemyArtWrap = document.getElementById('enemy-art-wrap');
    this.enemyArt = document.getElementById('enemy-art');
    this.enemyStatus = document.getElementById('enemy-status');
    this.enemyHp = document.getElementById('enemy-hp');
    this.enemyMaxHp = document.getElementById('enemy-maxhp');
    this.enemyHpBar = document.getElementById('enemy-hp-bar');
    this.enemyQuote = document.getElementById('enemy-quote');
    this.combatLog = document.getElementById('combat-log');

    this.susanaBox = document.getElementById('susana-combat-box');
    this.susanaBuffTag = document.getElementById('susana-buff-tag');
    this.susanaHpText = document.getElementById('combat-susana-hp');
    this.susanaHpBar = document.getElementById('combat-susana-hp-bar');
    this.susanaMpText = document.getElementById('combat-susana-mp');
    this.susanaLivesText = document.getElementById('combat-susana-lives');

    this.cmdHug = document.getElementById('cmd-hug');
    this.cmdWords = document.getElementById('cmd-words');
    this.cmdPurr = document.getElementById('cmd-purr');
    this.cmdTrust = document.getElementById('cmd-trust');
    this.cmdStruggle = document.getElementById('cmd-struggle');
    this.cmdFlee = document.getElementById('cmd-flee');
    this.btnToggleFood = document.getElementById('btn-toggle-food');
    this.foodPanel = document.getElementById('combat-food-panel');

    if (this.susanaBox) {
      this.susanaBox.innerHTML = SUSANA_PORTRAIT_SVG('w-16 h-16 sm:w-20 sm:h-20');
    }
  }

  open(enemy, player, combatModel, onUseFood) {
    this.enemyTag.textContent = enemy.isFinalBoss
      ? '👑 Jefe Final · Miedo al Abandono'
      : enemy.isGuardian
        ? '⚔️ Guardián del Nivel'
        : 'Sombra Salvaje del Corazón';
    this.enemyName.textContent = enemy.name;
    this.enemyArt.innerHTML = ENEMY_SVGS[enemy.key] || '';
    this.enemyQuote.textContent = enemy.quotes[0] || '';
    this.combatLog.innerHTML = `¡Un <strong>${enemy.name}</strong> salvaje apareció! Elige tu movimiento o abre tu mochila.`;
    this.cmdFlee.style.display = enemy.isBoss ? 'none' : 'inline-block';

    this.foodPanel.classList.add('hidden');
    this.foodPanel.classList.remove('grid');

    this.renderFoodPanel(player, onUseFood);
    this.update(combatModel, player);

    this.modal.classList.remove('hidden');
    this.modal.classList.add('flex');
  }

  close() {
    this.modal.classList.add('hidden');
    this.modal.classList.remove('flex');
  }

  renderMoveButton(btn, moveKey, player, combatModel) {
    if (!btn) return;
    const m = player.getMoveInfo ? player.getMoveInfo(moveKey) : MOVES_DATA[moveKey];
    const curPp = player.pp[moveKey] ?? 0;
    const silenced = combatModel.isMoveSilenced?.(moveKey);
    const canUse = !silenced && player.canUseMove(moveKey);
    const ppColor =
      curPp === 0 ? 'text-rose-400' : curPp <= Math.ceil(m.maxPp * 0.35) ? 'text-amber-300' : 'text-emerald-200';
    const effBadge = silenced
      ? '<span class="text-[9px] font-black text-rose-300">🔇 Sellado</span>'
      : combatModel.isSuperEffective(moveKey)
        ? '<span class="text-[9px] font-black text-yellow-200">⚡Efectivo</span>'
        : '';

    btn.disabled = !canUse;
    btn.innerHTML = `
      <div class="flex items-center justify-between w-full gap-1">
        <span class="font-extrabold truncate">${m.emoji} ${m.name}</span>
        <span class="text-[9px] px-1.5 py-0.5 rounded-full border ${m.typeClass}">${m.type}</span>
      </div>
      <div class="flex items-center justify-between w-full text-[10px] mt-0.5 opacity-95">
        <span class="font-extrabold ${ppColor}">PP ${curPp}/${m.maxPp}</span>
        <span>${effBadge || (m.mpCost > 0 ? `${m.mpCost} MP` : '0 MP')}</span>
      </div>
    `;
  }

  update(combatModel, player) {
    const enemy = combatModel.enemy;
    if (!enemy) return;

    const enemyRatio = Math.max(0, enemy.hp / enemy.maxHp);
    this.enemyHp.textContent = enemy.hp;
    this.enemyMaxHp.textContent = enemy.maxHp;
    this.enemyHpBar.style.width = `${enemyRatio * 100}%`;
    this.enemyHpBar.style.background = hpBarGradient(enemyRatio);
    const enemyFlags = [];
    if (combatModel.enemyCharging) enemyFlags.push('⚡ CARGANDO');
    if (combatModel.enemyStunned) enemyFlags.push('💫 ATURDIDO');
    if (combatModel.enemyAtkDebuff > 0) enemyFlags.push(`⬇️ATQ-${combatModel.enemyAtkDebuff}`);
    if (combatModel.enemyAtkBuff > 0) enemyFlags.push(`⬆️ATQ+${combatModel.enemyAtkBuff}`);
    this.enemyStatus.textContent = enemyFlags.join(' ');

    // Placa de estado de Susana estilo Pokémon
    const susanaRatio = Math.max(0, player.hp / player.maxHp);
    if (this.susanaHpText) this.susanaHpText.textContent = `${player.hp}/${player.maxHp}`;
    if (this.susanaHpBar) {
      this.susanaHpBar.style.width = `${susanaRatio * 100}%`;
      this.susanaHpBar.style.background = hpBarGradient(susanaRatio);
    }
    if (this.susanaMpText) this.susanaMpText.textContent = `MP ${player.mp}/${player.maxMp}`;
    if (this.susanaLivesText) this.susanaLivesText.textContent = `❤️ ${player.lives}/${player.maxLives}`;

    const buffs = [];
    if (combatModel.susanaAtkBuffTurns > 0) buffs.push(`⚔️+ATQ(${combatModel.susanaAtkBuffTurns})`);
    if (combatModel.susanaDefBuffTurns > 0) buffs.push(`🛡️+DEF(${combatModel.susanaDefBuffTurns})`);
    if (combatModel.susanaCritBuffTurns > 0) buffs.push(`⚡+CRIT(${combatModel.susanaCritBuffTurns})`);
    if (combatModel.susanaSilencedTurns > 0) buffs.push('🔇Magia sellada');
    this.susanaBuffTag.textContent = buffs.join(' ');

    this.renderMoveButton(this.cmdHug, 'hug', player, combatModel);
    this.renderMoveButton(this.cmdWords, 'words', player, combatModel);
    this.renderMoveButton(this.cmdPurr, 'purr', player, combatModel);
    this.renderMoveButton(this.cmdTrust, 'trust', player, combatModel);

    const anyUsable = ['hug', 'words', 'purr', 'trust'].some(
      (k) => !combatModel.isMoveSilenced?.(k) && player.canUseMove(k)
    );
    if (this.cmdStruggle) {
      this.cmdStruggle.classList.toggle('hidden', anyUsable);
    }

    if (this.btnToggleFood) {
      const cap = player.getMaxFoodCapacity();
      const total = player.getTotalFoodCount();
      this.btnToggleFood.textContent = `${player.hasBackpack ? '🎒' : '🧺'} Comida (${total}/${cap})`;
    }
  }

  setTurnFeedback({ quote, logHtml }) {
    if (quote !== undefined) this.enemyQuote.textContent = quote;
    if (logHtml !== undefined) this.combatLog.innerHTML = logHtml;
  }

  renderFoodPanel(player, onUseFood) {
    const cap = player.getMaxFoodCapacity();
    const total = player.getTotalFoodCount();
    const itemsHtml = RECIPE_KEYS.map((key) => {
      const count = player.foods[key];
      const f = RECIPES_DATA[key];
      return `<button data-food="${key}" ${count <= 0 ? 'disabled' : ''} class="food-use-btn pad-btn py-1.5 px-2 text-[10px] font-bold text-left ${count <= 0 ? 'opacity-35' : 'border-amber-300/60'}">
        <div class="flex justify-between"><span>${f.emoji} ${f.name.split(' ')[0]}</span><span class="text-amber-200">x${count}</span></div>
        <div class="text-[9px] text-emerald-200/90 mt-0.5">${f.shortEffect}</div>
      </button>`;
    }).join('');

    this.foodPanel.innerHTML = `
      <div class="col-span-2 flex justify-between text-[10px] text-amber-200/90 font-bold px-1">
        <span>${player.hasBackpack ? '🎒 Mochila equipada' : '🧺 Sin mochila (máx 2)'}</span>
        <span>${total}/${cap} comidas</span>
      </div>
      ${itemsHtml}
    `;

    this.foodPanel.querySelectorAll('.food-use-btn').forEach((btn) => {
      btn.addEventListener('click', () => onUseFood(btn.dataset.food));
    });
  }

  toggleFoodPanel(player, onUseFood) {
    this.renderFoodPanel(player, onUseFood);
    this.foodPanel.classList.toggle('hidden');
    this.foodPanel.classList.toggle('grid');
  }

  spawnDamageNumber(text, color = '#ffe58f') {
    const el = document.createElement('div');
    el.className = 'dmg-num';
    el.style.color = color;
    el.textContent = text;
    this.enemyArtWrap.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  flash(color) {
    if (!color) return;
    this.flashEl.style.background = color;
    this.flashEl.style.opacity = '0.32';
    setTimeout(() => {
      this.flashEl.style.opacity = '0';
    }, 200);
  }

  shakeEnemy() {
    this.enemyArt.classList.remove('shake');
    void this.enemyArt.offsetWidth;
    this.enemyArt.classList.add('shake');
  }

  shakeSusana() {
    this.susanaBox.classList.remove('shake');
    void this.susanaBox.offsetWidth;
    this.susanaBox.classList.add('shake');
  }
}
