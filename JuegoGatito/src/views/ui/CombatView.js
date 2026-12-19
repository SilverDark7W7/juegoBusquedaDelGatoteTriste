import { RECIPES_DATA, RECIPE_KEYS } from '../../data/recipesData.js';
import { MOVES_DATA } from '../../models/PlayerModel.js';

function hpBarGradient(ratio) {
  if (ratio > 0.5) return 'linear-gradient(90deg, #22c55e, #86efac)';
  if (ratio > 0.22) return 'linear-gradient(90deg, #f59e0b, #fde047)';
  return 'linear-gradient(90deg, #e11d48, #fb7185)';
}

export class CombatView {
  constructor() {
    this.modal = document.getElementById('combat-modal');
    this.flashEl = document.getElementById('combat-flash');
    this.fxLayer = document.getElementById('combat-fx-layer');

    this.enemyTag = document.getElementById('enemy-tag');
    this.enemyLevel = document.getElementById('enemy-level');
    this.enemyName = document.getElementById('enemy-name');
    this.enemyStatsMini = document.getElementById('enemy-stats-mini');
    this.enemyStatus = document.getElementById('enemy-status');
    this.enemyHp = document.getElementById('enemy-hp');
    this.enemyMaxHp = document.getElementById('enemy-maxhp');
    this.enemyHpBar = document.getElementById('enemy-hp-bar');
    this.enemyQuote = document.getElementById('enemy-quote');
    this.enemyQuoteMobile = document.getElementById('enemy-quote-mobile');
    this.combatLog = document.getElementById('combat-log');

    this.susanaLvlText = document.getElementById('combat-susana-lvl');
    this.susanaAtkText = document.getElementById('combat-susana-atk');
    this.susanaBuffTag = document.getElementById('susana-buff-tag');
    this.susanaHpText = document.getElementById('combat-susana-hp');
    this.susanaHpBar = document.getElementById('combat-susana-hp-bar');
    this.susanaMpText = document.getElementById('combat-susana-mp');
    this.susanaMpBar = document.getElementById('combat-susana-mp-bar');
    this.susanaLivesText = document.getElementById('combat-susana-lives');

    this.cmdHug = document.getElementById('cmd-hug');
    this.cmdWords = document.getElementById('cmd-words');
    this.cmdPurr = document.getElementById('cmd-purr');
    this.cmdTrust = document.getElementById('cmd-trust');
    this.cmdStruggle = document.getElementById('cmd-struggle');
    this.cmdFlee = document.getElementById('cmd-flee');
    this.btnToggleFood = document.getElementById('btn-toggle-food');
    this.foodPanel = document.getElementById('combat-food-panel');

    this.enemyPlate = this.enemyName?.closest('.poke-plate') || null;
    this.susanaPlate = this.susanaHpText?.closest('.poke-plate') || null;
    this.locked = false;
  }

  open(enemy, player, combatModel, onUseFood) {
    this.locked = false;
    this.enemyTag.textContent = enemy.isFinalBoss
      ? '👑 Jefe Final · Miedo al Abandono'
      : enemy.isGuardian
        ? '⚔️ Guardián del Nivel'
        : 'Sombra Salvaje del Corazón';
    if (this.enemyLevel) {
      this.enemyLevel.textContent = `Nv. ${enemy.level ?? 1}`;
    }
    this.enemyName.textContent = enemy.name;
    this.setQuote(enemy.quotes[0] || '');
    this.combatLog.innerHTML = `¡Un <strong>${enemy.name}</strong> (Nv. ${enemy.level ?? 1}) apareció! Elige tu ataque.`;
    this.cmdFlee.style.display = enemy.isBoss ? 'none' : 'inline-block';

    this.foodPanel.classList.add('hidden');
    this.foodPanel.classList.remove('grid');

    this.renderFoodPanel(player, onUseFood);
    this.update(combatModel, player);

    this.modal.classList.remove('hidden');
    this.modal.classList.add('flex');
  }

  close() {
    this.locked = false;
    if (this.fxLayer) this.fxLayer.innerHTML = '';
    this.modal.classList.add('hidden');
    this.modal.classList.remove('flex');
  }

  setLocked(locked, combatModel = null, player = null) {
    this.locked = Boolean(locked);
    if (combatModel && player) {
      this.update(combatModel, player);
    } else {
      [this.cmdHug, this.cmdWords, this.cmdPurr, this.cmdTrust, this.cmdStruggle, this.cmdFlee, this.btnToggleFood].forEach(
        (btn) => {
          if (btn) btn.disabled = this.locked;
        }
      );
    }
  }

  setQuote(text) {
    if (this.enemyQuote) this.enemyQuote.textContent = text;
    if (this.enemyQuoteMobile) this.enemyQuoteMobile.textContent = text;
  }

  renderMoveButton(btn, moveKey, player, combatModel) {
    if (!btn) return;
    const m = player.getMoveInfo ? player.getMoveInfo(moveKey) : MOVES_DATA[moveKey];
    const est = combatModel.estimateMoveEffect ? combatModel.estimateMoveEffect(moveKey, player) : null;
    const curPp = player.pp[moveKey] ?? 0;
    const silenced = combatModel.isMoveSilenced?.(moveKey);
    const canUse = !this.locked && !silenced && player.canUseMove(moveKey);
    const ppColor =
      curPp === 0 ? 'text-rose-400' : curPp <= Math.ceil(m.maxPp * 0.35) ? 'text-amber-300' : 'text-emerald-200';

    const effBadge = silenced
      ? '<span class="text-[9px] font-black text-rose-300">🔇 Sellado</span>'
      : combatModel.isSuperEffective(moveKey)
        ? '<span class="text-[9px] font-black text-yellow-200">⚡Súper</span>'
        : '';

    const powerText =
      est?.category === 'heal'
        ? `<span class="text-emerald-200 font-bold">💚 +${est.estimatedHeal} HP (${est.healPct}%)</span>`
        : `<span class="text-amber-200 font-bold">💥 ${est?.powerPct ?? m.powerPct ?? 100}% ATQ (~${est?.estimatedDamage ?? player.atk})</span>`;

    const acc = est?.accuracy ?? m.accuracy ?? 100;
    const accColor = acc >= 100 ? 'text-emerald-300' : acc >= 88 ? 'text-sky-200' : 'text-amber-300';

    btn.disabled = !canUse;
    btn.innerHTML = `
      <div class="flex items-center justify-between w-full gap-1">
        <span class="font-extrabold truncate text-[11px] sm:text-xs">${m.emoji} ${m.name}</span>
        <span class="text-[9px] px-1.5 py-0.5 rounded-full border shrink-0 ${m.typeClass}">${m.type}</span>
      </div>
      <div class="flex items-center justify-between w-full text-[9px] sm:text-[10px] mt-0.5 gap-1">
        ${powerText}
        <span class="font-extrabold ${accColor} shrink-0">🎯 ${acc}%</span>
      </div>
      <div class="flex items-center justify-between w-full text-[9px] sm:text-[10px] mt-0.5 opacity-95">
        <span class="font-extrabold ${ppColor}">PP ${curPp}/${m.maxPp}</span>
        <span>${effBadge || (m.mpCost > 0 ? `<span class="text-violet-200">${m.mpCost} MP</span>` : '<span class="text-slate-300">0 MP</span>')}</span>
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

    if (this.enemyStatsMini) {
      const effAtk = Math.max(4, enemy.atk + combatModel.enemyAtkBuff - combatModel.enemyAtkDebuff);
      this.enemyStatsMini.textContent = `⚔️${effAtk} · 🛡️${enemy.def ?? 0}`;
    }

    const enemyFlags = [];
    if (combatModel.enemyCharging) enemyFlags.push('⚡ CARGANDO');
    if (combatModel.enemyStunned) enemyFlags.push('💫 ATURDIDO');
    if (combatModel.enemyAtkDebuff > 0) enemyFlags.push(`⬇️ATQ-${combatModel.enemyAtkDebuff}`);
    if (combatModel.enemyAtkBuff > 0) enemyFlags.push(`⬆️ATQ+${combatModel.enemyAtkBuff}`);
    this.enemyStatus.textContent = enemyFlags.join(' · ');

    // Placa de estado de Susana estilo Pokémon
    const susanaRatio = Math.max(0, player.hp / player.maxHp);
    if (this.susanaLvlText) this.susanaLvlText.textContent = `Nv.${player.level}`;
    if (this.susanaAtkText) {
      const atkDisp =
        combatModel.susanaAtkBuffTurns > 0 ? Math.round(player.atk * 1.45) : player.atk;
      this.susanaAtkText.textContent = `⚔️ ATQ ${atkDisp}`;
    }
    if (this.susanaHpText) this.susanaHpText.textContent = `${player.hp}/${player.maxHp}`;
    if (this.susanaHpBar) {
      this.susanaHpBar.style.width = `${susanaRatio * 100}%`;
      this.susanaHpBar.style.background = hpBarGradient(susanaRatio);
    }
    if (this.susanaMpText) this.susanaMpText.textContent = `MP ${player.mp}/${player.maxMp}`;
    if (this.susanaMpBar) {
      const mpRatio = Math.max(0, player.mp / Math.max(1, player.maxMp));
      this.susanaMpBar.style.width = `${mpRatio * 100}%`;
    }
    if (this.susanaLivesText) this.susanaLivesText.textContent = `❤️ ${player.lives}/${player.maxLives}`;

    const buffs = [];
    if (combatModel.susanaAtkBuffTurns > 0) buffs.push(`⚔️+45% ATQ(${combatModel.susanaAtkBuffTurns}t)`);
    if (combatModel.susanaDefBuffTurns > 0) buffs.push(`🛡️Escudo(${combatModel.susanaDefBuffTurns}t)`);
    if (combatModel.susanaCritBuffTurns > 0) buffs.push(`⚡+CRIT(${combatModel.susanaCritBuffTurns}t)`);
    if (combatModel.susanaSilencedTurns > 0) buffs.push('🔇Magia sellada');
    this.susanaBuffTag.textContent = buffs.join(' · ');

    this.renderMoveButton(this.cmdHug, 'hug', player, combatModel);
    this.renderMoveButton(this.cmdWords, 'words', player, combatModel);
    this.renderMoveButton(this.cmdPurr, 'purr', player, combatModel);
    this.renderMoveButton(this.cmdTrust, 'trust', player, combatModel);

    const anyUsable = ['hug', 'words', 'purr', 'trust'].some(
      (k) => !combatModel.isMoveSilenced?.(k) && player.canUseMove(k)
    );
    if (this.cmdStruggle) {
      this.cmdStruggle.classList.toggle('hidden', anyUsable);
      this.cmdStruggle.disabled = this.locked;
    }

    if (this.cmdFlee) this.cmdFlee.disabled = this.locked;
    if (this.btnToggleFood) {
      const cap = player.getMaxFoodCapacity();
      const total = player.getTotalFoodCount();
      this.btnToggleFood.textContent = `${player.hasBackpack ? '🎒' : '🧺'} Comida (${total}/${cap})`;
      this.btnToggleFood.disabled = this.locked;
    }
  }

  setTurnFeedback({ quote, logHtml }) {
    if (quote !== undefined) this.setQuote(quote);
    if (logHtml !== undefined) this.combatLog.innerHTML = logHtml;
  }

  renderFoodPanel(player, onUseFood) {
    const cap = player.getMaxFoodCapacity();
    const total = player.getTotalFoodCount();
    const itemsHtml = RECIPE_KEYS.map((key) => {
      const count = player.foods[key];
      const f = RECIPES_DATA[key];
      return `<button data-food="${key}" ${count <= 0 || this.locked ? 'disabled' : ''} class="food-use-btn pad-btn py-1.5 px-2 text-[10px] font-bold text-left ${count <= 0 ? 'opacity-35' : 'border-amber-300/60'}">
        <div class="flex justify-between"><span>${f.emoji} ${f.name.split(' ')[0]}</span><span class="text-amber-200">x${count}</span></div>
        <div class="text-[9px] text-emerald-200/90 mt-0.5">${f.shortEffect}</div>
      </button>`;
    }).join('');

    this.foodPanel.innerHTML = `
      <div class="col-span-2 sm:col-span-4 flex justify-between text-[10px] text-amber-200/90 font-bold px-1">
        <span>${player.hasBackpack ? '🎒 Mochila equipada' : '🧺 Sin mochila (máx 2)'}</span>
        <span>${total}/${cap} comidas</span>
      </div>
      ${itemsHtml}
    `;

    this.foodPanel.querySelectorAll('.food-use-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.locked) onUseFood(btn.dataset.food);
      });
    });
  }

  toggleFoodPanel(player, onUseFood) {
    if (this.locked) return;
    this.renderFoodPanel(player, onUseFood);
    this.foodPanel.classList.toggle('hidden');
    this.foodPanel.classList.toggle('grid');
  }

  hideFoodPanel() {
    this.foodPanel.classList.add('hidden');
    this.foodPanel.classList.remove('grid');
  }

  spawnDamageNumber(text, color = '#ffe58f', anchor = { xPct: 68, yPct: 30 }) {
    if (!this.fxLayer) return;
    const el = document.createElement('div');
    el.className = 'dmg-num';
    el.style.color = color;
    el.style.left = `${anchor.xPct}%`;
    el.style.top = `${anchor.yPct}%`;
    el.textContent = text;
    this.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1050);
  }

  flash(color) {
    if (!color || !this.flashEl) return;
    this.flashEl.style.background = color;
    this.flashEl.style.opacity = '0.26';
    setTimeout(() => {
      if (this.flashEl) this.flashEl.style.opacity = '0';
    }, 200);
  }

  shakeEnemy() {
    if (!this.enemyPlate) return;
    this.enemyPlate.classList.remove('shake');
    void this.enemyPlate.offsetWidth;
    this.enemyPlate.classList.add('shake');
  }

  shakeSusana() {
    if (!this.susanaPlate) return;
    this.susanaPlate.classList.remove('shake');
    void this.susanaPlate.offsetWidth;
    this.susanaPlate.classList.add('shake');
  }
}
