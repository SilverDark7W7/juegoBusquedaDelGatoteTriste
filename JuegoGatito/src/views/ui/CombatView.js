import { ENEMY_BESTIARY_META, ENEMY_SVGS } from '../../data/enemiesData.js';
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
    this.fxLayer = document.getElementById('combat-fx-layer');

    this.enemyTag = document.getElementById('enemy-tag');
    this.enemyLevel = document.getElementById('enemy-level');
    this.enemyName = document.getElementById('enemy-name');
    this.enemyPortrait = document.getElementById('enemy-portrait');
    this.enemyStatsMini = document.getElementById('enemy-stats-mini');
    this.enemyWeakness = document.getElementById('enemy-weakness');
    this.enemyTrait = document.getElementById('enemy-trait');
    this.enemyStatus = document.getElementById('enemy-status');
    this.enemyHp = document.getElementById('enemy-hp');
    this.enemyMaxHp = document.getElementById('enemy-maxhp');
    this.enemyHpBar = document.getElementById('enemy-hp-bar');
    this.enemyQuote = document.getElementById('enemy-quote');
    this.enemyQuoteMobile = document.getElementById('enemy-quote-mobile');
    this.enemyIntelPopover = document.getElementById('enemy-intel-popover');
    this.enemyIntelDetail = document.getElementById('enemy-intel-detail');
    this.enemyIntelTip = document.getElementById('enemy-intel-tip');
    this.btnEnemyIntel = document.getElementById('btn-enemy-intel');
    this.btnCloseEnemyIntel = document.getElementById('btn-close-enemy-intel');
    this.combatLog = document.getElementById('combat-log');

    this.susanaPortrait = document.getElementById('combat-susana-portrait');
    this.susanaLvlText = document.getElementById('combat-susana-lvl');
    this.susanaAtkText = document.getElementById('combat-susana-atk');
    this.susanaDefText = document.getElementById('combat-susana-def');
    this.susanaBuffTag = document.getElementById('susana-buff-tag');
    this.susanaHpText = document.getElementById('combat-susana-hp');
    this.susanaHpBar = document.getElementById('combat-susana-hp-bar');
    this.susanaMpText = document.getElementById('combat-susana-mp');
    this.susanaMpBar = document.getElementById('combat-susana-mp-bar');
    this.susanaBondText = document.getElementById('combat-susana-bond');
    this.susanaBondBar = document.getElementById('combat-susana-bond-bar');
    this.susanaLivesText = document.getElementById('combat-susana-lives');

    this.cmdHug = document.getElementById('cmd-hug');
    this.cmdWords = document.getElementById('cmd-words');
    this.cmdPurr = document.getElementById('cmd-purr');
    this.cmdTrust = document.getElementById('cmd-trust');
    this.cmdUltimate = document.getElementById('cmd-ultimate');
    this.cmdAk47 = document.getElementById('cmd-ak47');
    this.cmdStruggle = document.getElementById('cmd-struggle');
    this.cmdFlee = document.getElementById('cmd-flee');
    this.btnToggleFood = document.getElementById('btn-toggle-food');
    this.foodPanel = document.getElementById('combat-food-panel');

    this.timingWrap = document.getElementById('combat-timing-wrap');
    this.timingLabel = document.getElementById('combat-timing-label');
    this.timingNeedle = document.getElementById('combat-timing-needle');
    this.timingZonePerfect = document.getElementById('combat-timing-perfect');
    this.timingZoneGood = document.getElementById('combat-timing-good');
    this.timingBtn = document.getElementById('combat-timing-btn');
    this._activeTimingCancel = null;

    this.bossIntroOverlay = document.getElementById('boss-intro-overlay');
    this.bossIntroEyebrow = document.getElementById('boss-intro-eyebrow');
    this.bossIntroEmblem = document.getElementById('boss-intro-emblem');
    this.bossIntroName = document.getElementById('boss-intro-name');
    this.bossIntroTitle = document.getElementById('boss-intro-title');
    this.bossIntroQuote = document.getElementById('boss-intro-quote');
    this._bossIntroCancel = null;

    this.enemyPlate = document.getElementById('combat-enemy-plate') || this.enemyName?.closest('.poke-plate') || null;
    this.susanaPlate = document.getElementById('combat-susana-plate') || this.susanaHpText?.closest('.poke-plate') || null;
    this.locked = false;

    if (this.susanaPortrait) {
      this.susanaPortrait.innerHTML = SUSANA_PORTRAIT_SVG('w-full h-full');
    }

    const toggleIntel = (e) => {
      e?.stopPropagation?.();
      if (!this.enemyIntelPopover) return;
      this.enemyIntelPopover.classList.toggle('hidden');
    };
    this.btnEnemyIntel?.addEventListener('click', toggleIntel);
    this.enemyPlate?.addEventListener('click', (e) => {
      if (e.target.closest('#btn-enemy-intel')) return;
      toggleIntel(e);
    });
    this.btnCloseEnemyIntel?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.enemyIntelPopover?.classList.add('hidden');
    });
  }

  open(enemy, player, combatModel, onUseFood, { ambush = false, ambushDmg = 0 } = {}) {
    this.cancelActiveTiming();
    this.locked = false;
    this.enemyTag.textContent = enemy.isFinalBoss
      ? '👑 Jefe Final · Miedo al Abandono'
      : enemy.isRoamingBoss
        ? enemy.key === 'luz_mafiosa'
          ? '🎩 Jefa Mafiosa · Errante'
          : '🐕 Jefe Callejero · Errante'
        : enemy.isGuardian
          ? '⚔️ Guardián del Nivel'
          : 'Sombra Salvaje del Corazón';
    if (this.enemyLevel) {
      this.enemyLevel.textContent = `Nv. ${enemy.level ?? 1}`;
    }
    this.enemyName.textContent = enemy.name;
    if (this.enemyPortrait) {
      this.enemyPortrait.innerHTML = ENEMY_SVGS[enemy.key] || '<span class="text-lg">👾</span>';
    }
    const meta = ENEMY_BESTIARY_META[enemy.key] || {
      weakTo: '✨ Luz de Confianza',
      trait: 'Sombra emocional',
      role: 'Sombra',
    };
    if (this.enemyWeakness) {
      const shortWeak = meta.weakTo.includes('Palabras') ? '💌 Palabras' : '✨ Confianza';
      this.enemyWeakness.textContent = `⚡ Débil: ${shortWeak}`;
    }
    if (this.enemyTrait) {
      this.enemyTrait.textContent = meta.trait;
    }
    if (this.enemyIntelDetail) {
      this.enemyIntelDetail.innerHTML = `<strong>${enemy.name}</strong> (${meta.role}) · <strong>HP ${enemy.maxHp}</strong> · ⚔️ ${enemy.atk} · 🛡️ ${enemy.def ?? 0} · ⭐ +${enemy.xp ?? 30} XP<br/><span class="text-pink-200/90">${meta.trait}.</span>`;
    }
    if (this.enemyIntelTip) {
      const comboTip = meta.weakTo.includes('Palabras')
        ? 'Tip: Aplica 🧡 Calidez con Abrazo y remata con 💌 Palabras Bonitas (+50% + combo).'
        : 'Tip: Usa ✨ Luz de Confianza (+50% daño) y acierta el bloqueo 🛡️ en golpes cargados.';
      this.enemyIntelTip.textContent = comboTip;
    }
    this.enemyIntelPopover?.classList.add('hidden');
    this.setQuote(enemy.quotes[0] || '');
    this.combatLog.innerHTML = ambush
      ? `🐾💥 <strong>¡EMBOSCADA FELINA!</strong> Sorprendiste a <strong>${enemy.name}</strong> (-${ambushDmg} HP, 💫 Aturdido, 🧡 Calidez y +10% Vínculo). ¡Aprovecha para lanzar <strong>Palabras Bonitas</strong>!`
      : `¡Un <strong>${enemy.name}</strong> (Nv. ${enemy.level ?? 1}) apareció! Elige tu ataque y acierta el ritmo.`;
    this.cmdFlee.style.display = enemy.isBoss ? 'none' : 'inline-block';

    this.foodPanel.classList.add('hidden');
    this.foodPanel.classList.remove('grid');

    this.renderFoodPanel(player, onUseFood);
    this.update(combatModel, player);

    this.modal.classList.remove('hidden');
    this.modal.classList.add('flex');
  }

  close() {
    this.cancelActiveTiming();
    this.cancelBossIntro();
    this.enemyIntelPopover?.classList.add('hidden');
    this.locked = false;
    if (this.fxLayer) this.fxLayer.innerHTML = '';
    this.modal.classList.add('hidden');
    this.modal.classList.remove('flex');
  }

  cancelBossIntro() {
    if (this._bossIntroCancel) {
      this._bossIntroCancel();
      this._bossIntroCancel = null;
    }
    if (this.bossIntroOverlay) {
      this.bossIntroOverlay.classList.add('hidden');
      this.bossIntroOverlay.classList.remove('flex');
    }
  }

  /**
   * Entrada cinematográfica épica para Guardianes, Jefes Errantes (Robinson/Luz) y Jefe Final.
   */
  playBossIntro(enemy) {
    this.cancelBossIntro();
    if (!this.bossIntroOverlay || !enemy) return Promise.resolve();

    const meta = enemy.isFinalBoss
      ? {
          eyebrow: '👑 ¡JEFE FINAL · EL ÚLTIMO UMBRAL! 👑',
          emblem: '🌙👑',
          title: 'Soberana del Vacío Nocturno',
        }
      : enemy.key === 'robinson'
        ? {
            eyebrow: '🐕 ¡JEFE CALLEJERO INTERCEPTADO! 🐕',
            emblem: '🐕🕶️',
            title: 'El Rey del Callejón',
          }
        : enemy.key === 'luz_mafiosa'
          ? {
              eyebrow: '🎩 ¡JEFA MAFIOSA EN ESCENA! 🎩',
              emblem: '🐱🎩',
              title: 'Dama de la Familia Luz',
            }
          : {
              eyebrow: '⚔️ ¡GUARDIÁN DEL REINO! ⚔️',
              emblem: '⚔️🔥',
              title: 'Custodio del Portal Estelar',
            };

    if (this.bossIntroEyebrow) this.bossIntroEyebrow.textContent = meta.eyebrow;
    if (this.bossIntroEmblem) this.bossIntroEmblem.textContent = meta.emblem;
    if (this.bossIntroName) this.bossIntroName.textContent = enemy.name;
    if (this.bossIntroTitle) this.bossIntroTitle.textContent = meta.title;
    if (this.bossIntroQuote) this.bossIntroQuote.textContent = enemy.quotes?.[0] || '';

    this.bossIntroOverlay.classList.remove('hidden');
    this.bossIntroOverlay.classList.add('flex');

    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(autoTimer);
        clearTimeout(bindTimer);
        window.removeEventListener('keydown', onKey);
        this.bossIntroOverlay.removeEventListener('pointerdown', finish);
        this._bossIntroCancel = null;
        this.bossIntroOverlay.classList.add('hidden');
        this.bossIntroOverlay.classList.remove('flex');
        resolve();
      };

      const onKey = (e) => {
        const k = e.key.toLowerCase();
        if (e.code === 'Space' || e.code === 'Enter' || k === 'e' || e.code === 'Escape') {
          e.preventDefault();
          finish();
        }
      };

      const bindTimer = setTimeout(() => {
        if (done) return;
        window.addEventListener('keydown', onKey);
        this.bossIntroOverlay.addEventListener('pointerdown', finish);
      }, 320);

      const autoTimer = setTimeout(finish, 2250);
      this._bossIntroCancel = finish;
    });
  }

  setLocked(locked, combatModel = null, player = null) {
    this.locked = Boolean(locked);
    if (combatModel && player) {
      this.update(combatModel, player);
    } else {
      [
        this.cmdHug,
        this.cmdWords,
        this.cmdPurr,
        this.cmdTrust,
        this.cmdUltimate,
        this.cmdAk47,
        this.cmdStruggle,
        this.cmdFlee,
        this.btnToggleFood,
      ].forEach((btn) => {
        if (btn) btn.disabled = this.locked;
      });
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
      : est?.comboReady
        ? '<span class="text-[9px] font-black text-pink-200 animate-pulse">💖 ¡COMBO!</span>'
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
    if (combatModel.bossPhase2) enemyFlags.push({ text: '🔥 FASE 2', cls: 'bg-rose-500/30 border-rose-300/60 text-rose-100' });
    if ((combatModel.bossShieldCharges || 0) > 0) enemyFlags.push({ text: `🔰 Escudo x${combatModel.bossShieldCharges}`, cls: 'bg-sky-500/25 border-sky-300/55 text-sky-100' });
    if (combatModel.enemyCharging) enemyFlags.push({ text: '⚡ CARGANDO', cls: 'bg-amber-500/30 border-amber-300/70 text-yellow-100 animate-pulse' });
    if (combatModel.enemyStunned) enemyFlags.push({ text: '💫 ATURDIDO', cls: 'bg-yellow-400/25 border-yellow-200/65 text-yellow-100' });
    if ((combatModel.enemyWarmTurns || 0) > 0) enemyFlags.push({ text: `🧡 Calidez ${combatModel.enemyWarmTurns}t`, cls: 'bg-orange-500/25 border-orange-300/55 text-orange-100' });
    if ((combatModel.enemyVulnerableTurns || 0) > 0) enemyFlags.push({ text: `🎯 Vuln. ${combatModel.enemyVulnerableTurns}t`, cls: 'bg-fuchsia-500/25 border-fuchsia-300/55 text-fuchsia-100' });
    if (combatModel.enemyAtkDebuff > 0) enemyFlags.push({ text: `⬇️ATQ-${combatModel.enemyAtkDebuff}`, cls: 'bg-indigo-500/25 border-indigo-300/50 text-indigo-100' });
    if (combatModel.enemyAtkBuff > 0) enemyFlags.push({ text: `⬆️ATQ+${combatModel.enemyAtkBuff}`, cls: 'bg-rose-600/30 border-rose-300/60 text-rose-100' });
    this.enemyStatus.innerHTML = enemyFlags
      .map((f) => `<span class="px-1.5 py-0.5 rounded border leading-none ${f.cls}">${f.text}</span>`)
      .join('');

    // Placa de estado de Susana estilo Pokémon
    const susanaRatio = Math.max(0, player.hp / player.maxHp);
    const effAtk = player.getEffectiveAtk ? player.getEffectiveAtk() : player.atk;
    const effDef = player.getEffectiveDef ? player.getEffectiveDef() : (player.def ?? 3);
    if (this.susanaLvlText) this.susanaLvlText.textContent = `Nv.${player.level}`;
    if (this.susanaAtkText) {
      const atkMult =
        (combatModel.susanaAtkBuffTurns > 0 ? combatModel.susanaAtkBuffMult || 1.45 : 1.0) *
        (combatModel.susanaAtkDebuffTurns > 0 ? 0.75 : 1.0);
      const atkDisp = Math.round(effAtk * atkMult);
      this.susanaAtkText.textContent = `⚔️ ATQ ${atkDisp}`;
    }
    if (this.susanaDefText) {
      const defDisp =
        combatModel.susanaDefBuffTurns > 0
          ? Math.round(effDef * ((combatModel.susanaDefBuffMult || 0.58) <= 0.45 ? 1.6 : 1.4))
          : effDef;
      this.susanaDefText.textContent = `🛡️ DEF ${defDisp}`;
    }
    if (this.susanaHpText) this.susanaHpText.textContent = `${player.hp}/${player.maxHp}`;
    if (this.susanaHpBar) {
      this.susanaHpBar.style.width = `${susanaRatio * 100}%`;
      this.susanaHpBar.style.background = hpBarGradient(susanaRatio);
    }
    if (this.susanaMpText) this.susanaMpText.textContent = `${player.mp}/${player.maxMp}`;
    if (this.susanaMpBar) {
      const mpRatio = Math.max(0, player.mp / Math.max(1, player.maxMp));
      this.susanaMpBar.style.width = `${mpRatio * 100}%`;
    }
    const bond = Math.max(0, Math.min(100, player.bondGauge || 0));
    if (this.susanaBondText) {
      this.susanaBondText.textContent = bond >= 100 ? '🌟 100% ¡ULT!' : `🌟 Vínc. ${bond}%`;
    }
    if (this.susanaBondBar) this.susanaBondBar.style.width = `${bond}%`;
    if (this.susanaLivesText) this.susanaLivesText.textContent = `❤️ ${player.lives}/${player.maxLives}`;

    const buffs = [];
    if (combatModel.susanaAtkBuffTurns > 0) {
      const pct = Math.round(((combatModel.susanaAtkBuffMult || 1.45) - 1) * 100);
      buffs.push({ text: `⚔️+${pct}% (${combatModel.susanaAtkBuffTurns}t)`, cls: 'bg-amber-500/25 border-amber-300/60 text-amber-100' });
    }
    if (combatModel.susanaDefBuffTurns > 0) {
      const fort = (combatModel.susanaDefBuffMult || 0.58) <= 0.45;
      buffs.push({ text: `${fort ? '🛡️Fortaleza' : '🛡️Escudo'} (${combatModel.susanaDefBuffTurns}t)`, cls: 'bg-sky-500/25 border-sky-300/60 text-sky-100' });
    }
    if (combatModel.susanaCritBuffTurns > 0) {
      const critPct = Math.round((combatModel.susanaCritBuffBonus || 0.35) * 100);
      buffs.push({ text: `⚡+${critPct}% CRIT (${combatModel.susanaCritBuffTurns}t)`, cls: 'bg-yellow-500/25 border-yellow-300/60 text-yellow-100' });
    }
    if (combatModel.susanaFragileTurns > 0) buffs.push({ text: `💔Frágil (${combatModel.susanaFragileTurns}t)`, cls: 'bg-rose-600/35 border-rose-300/70 text-rose-100' });
    if (combatModel.susanaAtkDebuffTurns > 0) buffs.push({ text: `😴-25% ATQ (${combatModel.susanaAtkDebuffTurns}t)`, cls: 'bg-purple-700/35 border-purple-300/65 text-purple-100' });
    if (combatModel.susanaSilencedTurns > 0) buffs.push({ text: '🔇Magia sellada', cls: 'bg-rose-500/30 border-rose-300/60 text-rose-100' });
    this.susanaBuffTag.innerHTML = buffs
      .map((b) => `<span class="px-1.5 py-0.5 rounded border leading-none ${b.cls}">${b.text}</span>`)
      .join('');

    this.renderMoveButton(this.cmdHug, 'hug', player, combatModel);
    this.renderMoveButton(this.cmdWords, 'words', player, combatModel);
    this.renderMoveButton(this.cmdPurr, 'purr', player, combatModel);
    this.renderMoveButton(this.cmdTrust, 'trust', player, combatModel);

    if (this.cmdUltimate) {
      const ultReady = bond >= 100;
      this.cmdUltimate.classList.toggle('hidden', !ultReady);
      this.cmdUltimate.disabled = this.locked || !ultReady;
    }

    if (this.cmdAk47) {
      const ammo = player.ak47Ammo || 0;
      this.cmdAk47.classList.toggle('hidden', ammo <= 0);
      this.cmdAk47.disabled = this.locked || ammo <= 0;
      if (ammo > 0) {
        this.cmdAk47.textContent = `🔫 Ráfaga AK-47 (${ammo}/3 usos · 310% ATQ · Ignora defensa)`;
      }
    }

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
    const ownedKeys = RECIPE_KEYS.filter((key) => (player.foods[key] || 0) > 0);

    const itemsHtml =
      ownedKeys.length === 0
        ? `<div class="col-span-2 sm:col-span-4 text-center py-2 px-3 rounded-xl bg-black/35 border border-purple-400/25 text-[11px] text-purple-200/85">
            🧺 No llevas comida ahora mismo · cocina en un fogón 🍳 para llenar tu ${player.hasBackpack ? 'mochila' : 'cesta'}.
          </div>`
        : ownedKeys
            .map((key) => {
              const count = player.foods[key] || 0;
              const goldenCount = player.goldenFoods?.[key] || 0;
              const f = RECIPES_DATA[key];
              const isOp = f.tier === 'overpowered';
              const goldBadge = goldenCount > 0 ? `<span class="text-yellow-300">✨${goldenCount}</span>` : '';
              const opTag = isOp
                ? '<span class="food-badge-op ml-1">🔥 ROTA</span>'
                : '';
              const borderCls = goldenCount > 0
                ? 'border-yellow-300'
                : isOp
                  ? 'border-orange-400/80'
                  : 'border-amber-300/60';
              return `<button data-food="${key}" ${this.locked ? 'disabled' : ''} class="food-use-btn pad-btn py-1.5 px-2 text-[10px] font-bold text-left ${borderCls}">
                <div class="flex items-center justify-between gap-1">
                  <span class="truncate">${f.emoji} ${f.name} ${goldBadge}${opTag}</span>
                  <span class="text-amber-200 shrink-0">×${count}</span>
                </div>
                <div class="text-[9px] text-emerald-200/95 mt-0.5 truncate">${f.shortEffect}</div>
              </button>`;
            })
            .join('');

    this.foodPanel.classList.add('max-h-[30dvh]', 'overflow-y-auto');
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

  cancelActiveTiming() {
    if (this._activeTimingCancel) {
      this._activeTimingCancel();
      this._activeTimingCancel = null;
    }
    if (this.timingWrap) {
      this.timingWrap.classList.add('hidden');
      this.timingWrap.classList.remove('flex');
    }
  }

  /**
   * Barra interactiva de ritmo estilo Paper Mario:
   * - mode 'attack': golpea en el centro dorado para +30% daño y +18 Vínculo
   * - mode 'parry': bloquea en el centro para -65% daño y contraataque reflejado
   */
  runActiveTiming({ mode = 'attack', wideWindow = false, durationMs = 760 } = {}) {
    this.cancelActiveTiming();
    if (!this.timingWrap || !this.timingNeedle) {
      return Promise.resolve('none');
    }

    return new Promise((resolve) => {
      const perfectHalf = wideWindow ? 12 : 8.5;
      const goodHalf = wideWindow ? 25 : 20;
      const targetCenter = mode === 'parry' ? 68 : 62;

      if (this.timingLabel) {
        const pace =
          durationMs >= 1150 ? 'Ritmo Suave' : durationMs >= 880 ? 'Ritmo Ágil' : 'Ritmo Intenso';
        this.timingLabel.textContent =
          mode === 'parry'
            ? `🛡️ ¡BLOQUEO ACTIVO! (${pace}) Toca la pantalla o haz clic en la arena`
            : `⚡ ¡GOLPE CON RITMO! (${pace}) Toca la pantalla o haz clic en la arena`;
      }
      if (this.timingBtn) {
        this.timingBtn.textContent = mode === 'parry' ? '🛡️ ¡BLOQUEAR!' : '⚡ ¡IMPACTO!';
      }
      if (this.timingZonePerfect) {
        this.timingZonePerfect.style.left = `${targetCenter - perfectHalf}%`;
        this.timingZonePerfect.style.width = `${perfectHalf * 2}%`;
      }
      if (this.timingZoneGood) {
        this.timingZoneGood.style.left = `${targetCenter - goodHalf}%`;
        this.timingZoneGood.style.width = `${goodHalf * 2}%`;
      }
      this.timingNeedle.style.left = '0%';
      this.timingWrap.classList.remove('hidden');
      this.timingWrap.classList.add('flex');

      let settled = false;
      let rafId = null;
      let currentPct = 0;
      const startTime = performance.now();

      const cleanup = (result) => {
        if (settled) return;
        settled = true;
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('pointerdown', onScreenTap, true);
        this._activeTimingCancel = null;
        this.timingWrap.classList.add('hidden');
        this.timingWrap.classList.remove('flex');
        resolve(result);
      };

      const evaluate = () => {
        const diff = Math.abs(currentPct - targetCenter);
        if (diff <= perfectHalf) cleanup('perfect');
        else if (diff <= goodHalf) cleanup('good');
        else cleanup('none');
      };

      const onKey = (e) => {
        if (e.code === 'Space' || e.code === 'Enter' || e.key.toLowerCase() === 'e') {
          e.preventDefault();
          e.stopPropagation();
          evaluate();
        }
      };

      // Permite tocar/clicar en cualquier parte de la pantalla/arena (sin contar los cuadros informativos ni botones de ataque)
      const onScreenTap = (e) => {
        if (performance.now() - startTime < 105) return;
        const target = e.target;
        const tappedTimingBar = Boolean(target?.closest?.('#combat-timing-wrap'));
        if (!tappedTimingBar) {
          const isTouch = e.pointerType === 'touch';
          const isExcludedUi = Boolean(
            target?.closest?.(
              '.poke-plate, #enemy-intel-popover, .combat-dock, #combat-food-panel, .poke-move-btn, #btn-toggle-food, #cmd-flee, #cmd-ultimate, #cmd-ak47, #cmd-struggle'
            )
          );
          if (isExcludedUi) return;
          if (!isTouch && e.button !== 0) return;
        }
        e.preventDefault();
        e.stopPropagation();
        evaluate();
      };

      window.addEventListener('keydown', onKey);
      window.addEventListener('pointerdown', onScreenTap, true);
      this._activeTimingCancel = () => cleanup('none');

      const tick = (now) => {
        if (settled) return;
        const elapsed = now - startTime;
        currentPct = Math.min(100, (elapsed / durationMs) * 100);
        this.timingNeedle.style.left = `${currentPct}%`;
        if (elapsed >= durationMs) {
          cleanup('none');
          return;
        }
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    });
  }

  shakeSusana() {
    if (!this.susanaPlate) return;
    this.susanaPlate.classList.remove('shake');
    void this.susanaPlate.offsetWidth;
    this.susanaPlate.classList.add('shake');
  }
}
