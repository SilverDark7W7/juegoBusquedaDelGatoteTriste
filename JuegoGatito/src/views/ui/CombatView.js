import { ENEMY_SVGS } from '../../data/enemiesData.js';
import { RECIPES_DATA, RECIPE_KEYS } from '../../data/recipesData.js';
import { SUSANA_PORTRAIT_SVG } from './PortraitsSvg.js';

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

    this.cmdHug = document.getElementById('cmd-hug');
    this.cmdWords = document.getElementById('cmd-words');
    this.cmdPurr = document.getElementById('cmd-purr');
    this.cmdTrust = document.getElementById('cmd-trust');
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
        : 'Sombra del Corazón';
    this.enemyName.textContent = enemy.name;
    this.enemyArt.innerHTML = ENEMY_SVGS[enemy.key] || '';
    this.enemyQuote.textContent = enemy.quotes[0] || '';
    this.combatLog.textContent = `¡${enemy.name} intenta nublar el camino de Susana!`;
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

  update(combatModel, player) {
    const enemy = combatModel.enemy;
    if (!enemy) return;

    this.enemyHp.textContent = enemy.hp;
    this.enemyMaxHp.textContent = enemy.maxHp;
    this.enemyHpBar.style.width = `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%`;
    this.enemyStatus.textContent =
      combatModel.enemyAtkDebuff > 0
        ? `✨ Debilitado (-${combatModel.enemyAtkDebuff} ATQ)`
        : '';
    this.susanaBuffTag.textContent =
      combatModel.susanaBuffTurns > 0 ? `✨ Energía (${combatModel.susanaBuffTurns}t)` : '';

    this.cmdWords.disabled = player.mp < 8;
    this.cmdPurr.disabled = player.mp < 10;
    this.cmdTrust.disabled = player.mp < 14;
  }

  setTurnFeedback({ quote, logHtml }) {
    if (quote !== undefined) this.enemyQuote.textContent = quote;
    if (logHtml !== undefined) this.combatLog.innerHTML = logHtml;
  }

  renderFoodPanel(player, onUseFood) {
    this.foodPanel.innerHTML = RECIPE_KEYS.map((key) => {
      const count = player.foods[key];
      const f = RECIPES_DATA[key];
      return `<button data-food="${key}" ${count <= 0 ? 'disabled' : ''} class="food-use-btn pad-btn py-1.5 px-2 text-[11px] font-bold text-left ${count <= 0 ? 'opacity-40' : ''}">
        ${f.emoji} ${f.name.split(' ')[0]} (${count})
        <div class="text-[9px] text-amber-200/80">${f.desc}</div>
      </button>`;
    }).join('');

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
