import { LASANA_SEQUENCE } from '../../models/CookingModel.js';

function actionHintHtml(text, tone = 'amber') {
  const styles = {
    amber: 'bg-[#1d1132]/90 border-amber-300/75 text-amber-100',
    emerald: 'bg-[#0e2a24]/92 border-emerald-300/85 text-emerald-100',
    sky: 'bg-[#0e2238]/92 border-sky-300/80 text-sky-100',
    rose: 'bg-[#340f24]/92 border-rose-300/85 text-rose-100',
  };
  return `<div id="cook-live-hint" class="cook-floating-hint px-3 py-1 rounded-full border text-[10px] sm:text-xs font-extrabold text-center leading-tight shadow-lg transition-all ${styles[tone] || styles.amber}">${text}</div>`;
}

function wrapWorkspace({ hint, hintTone = 'amber', leftTitle = '🧺 Ingredientes', leftHtml = '', centerHtml = '', rightTitle = '🔥 Fogón y Control', rightHtml = '' }) {
  return `
    <div class="cook-layout w-full h-full">
      <div class="cook-hint-bar pointer-events-none flex justify-center">${actionHintHtml(hint, hintTone)}</div>

      <aside class="cook-panel cook-left-panel glass-panel pointer-events-auto flex flex-col gap-1.5">
        <div class="cook-panel-head">${leftTitle}</div>
        <div class="flex flex-col gap-1.5 flex-1 justify-center">${leftHtml}</div>
      </aside>

      <div class="cook-center-stage pointer-events-none flex flex-col items-center justify-end pb-1">
        ${centerHtml}
      </div>

      <aside class="cook-panel cook-right-panel glass-panel pointer-events-auto flex flex-col gap-1.5">
        <div class="cook-panel-head">${rightTitle}</div>
        <div class="flex flex-col gap-1.5 flex-1 justify-center">${rightHtml}</div>
      </aside>
    </div>
  `;
}

export class CookingView {
  constructor() {
    this.modal = document.getElementById('cooking-modal');
    this.titleEl = document.getElementById('cook-title');
    this.subtitleEl = document.getElementById('cook-subtitle');
    this.stageEl = document.getElementById('cook-stage');
    this.progressLabelEl = document.getElementById('cook-progress-label');
    this.progressPctEl = document.getElementById('cook-progress-pct');
    this.progressBarEl = document.getElementById('cook-progress-bar');
    this.qualityBadgeEl = document.getElementById('cook-quality-badge');
    this.stepsBadgeEl = document.getElementById('cook-steps-badge');
    this.btnClose = document.getElementById('btn-close-cooking');
  }

  open(snapshot) {
    this.titleEl.textContent = `${snapshot.recipe.emoji} ${snapshot.recipe.name}`;
    this.syncHeader(snapshot);
    this.modal.classList.remove('hidden');
    this.modal.classList.add('flex');
  }

  close() {
    this.modal.classList.add('hidden');
    this.modal.classList.remove('flex');
    this.stageEl.innerHTML = '';
  }

  setLiveHint(text, tone = 'amber') {
    const el = this.stageEl.querySelector('#cook-live-hint');
    if (!el) return;
    const styles = {
      amber: 'bg-[#1d1132]/90 border-amber-300/75 text-amber-100',
      emerald: 'bg-[#0e2a24]/92 border-emerald-300/85 text-emerald-100',
      sky: 'bg-[#0e2238]/92 border-sky-300/80 text-sky-100',
      rose: 'bg-[#340f24]/92 border-rose-300/85 text-rose-100',
    };
    el.className = `cook-floating-hint px-3 py-1 rounded-full border text-[10px] sm:text-xs font-extrabold text-center leading-tight shadow-lg transition-all ${styles[tone] || styles.amber}`;
    el.textContent = text;
  }

  spawnBurst(container, icons = ['✨'], count = 4) {
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.textContent = icons[i % icons.length];
      p.className = 'pointer-events-none absolute text-sm transition-all duration-500 z-20';
      p.style.left = `${30 + Math.random() * 40}%`;
      p.style.top = `${35 + Math.random() * 30}%`;
      p.style.opacity = '1';
      container.appendChild(p);
      requestAnimationFrame(() => {
        p.style.transform = `translate(${(Math.random() - 0.5) * 60}px, ${-22 - Math.random() * 30}px) scale(1.2)`;
        p.style.opacity = '0';
      });
      setTimeout(() => p.remove(), 520);
    }
  }

  syncHeader(snapshot) {
    if (this.subtitleEl) this.subtitleEl.textContent = snapshot.subtitle;
    this.updateProgress(snapshot.progress, snapshot.label);
    if (this.qualityBadgeEl) {
      this.qualityBadgeEl.textContent = `${snapshot.rating.stars} ${snapshot.quality}%`;
    }
    if (this.stepsBadgeEl) {
      this.stepsBadgeEl.innerHTML = [1, 2, 3]
        .map((n) => {
          const active = n === snapshot.phase;
          const done = n < snapshot.phase || snapshot.completed;
          const cls = done
            ? 'bg-emerald-500/80 text-white border-emerald-300'
            : active
              ? 'bg-amber-400 text-[#21102d] border-yellow-100 scale-105'
              : 'bg-black/40 text-purple-300/70 border-purple-500/40';
          return `<span class="px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold border transition-all ${cls}">${done ? '✓' : n}</span>`;
        })
        .join('');
    }
  }

  updateProgress(pct, label) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    this.progressBarEl.style.width = `${clamped}%`;
    this.progressPctEl.textContent = `${clamped}%`;
    if (label) this.progressLabelEl.textContent = label;
  }

  // ==========================================================
  // 1. CHOCOLATE CON QUESO (Mesa 3 zonas)
  // ==========================================================
  renderChocolatePhase1(snapshot, { onAddBar, onPourMilk }) {
    this.syncHeader(snapshot);
    const { barsAdded, milkLevel } = snapshot.state;
    const barsLeft = barsAdded.filter((b) => !b).length;

    const leftHtml = `
      <div class="cook-ing-grid grid grid-cols-3 gap-1.5">
        ${barsAdded
          .map(
            (used, i) => `
            <button data-bar="${i}" draggable="${!used}" ${used ? 'disabled' : ''} class="choc-bar-btn cook-ing-card ${
              used ? 'is-done' : 'is-ready'
            }">
              <span class="text-xl sm:text-2xl leading-none">${used ? '✅' : '🍫'}</span>
              <span class="text-[8px] sm:text-[9px] font-bold text-amber-100 mt-0.5">Onza ${i + 1}</span>
            </button>`
          )
          .join('')}
      </div>
      <div class="text-[9px] text-amber-200/85 text-center">Toca o arrastra las 3 onzas a la olla</div>
    `;

    const centerHtml = `
      <div id="choc-pot-drop" class="cook-center-prop pointer-events-auto relative w-32 sm:w-40 h-20 sm:h-24 rounded-b-[2rem] bg-[#2a1728]/92 border-4 border-amber-500/85 overflow-hidden shadow-2xl flex items-end justify-center">
        <div id="choc-liquid" class="w-full transition-all duration-150 relative" style="height:${Math.max(14, milkLevel * 0.82)}%; background:#f6ebd4;">
          <div class="absolute inset-x-0 top-0 h-2 bg-white/30 rounded-full"></div>
        </div>
        <span class="absolute top-1 text-base opacity-85 pointer-events-none">♨️</span>
      </div>
    `;

    const rightHtml = `
      <div class="cook-meter-box">
        <div class="flex justify-between text-[10px] font-bold text-sky-200 mb-1">
          <span>🥛 Leche tibia</span>
          <span id="milk-pct-label" class="tabular-nums">${Math.round(milkLevel)}%</span>
        </div>
        <div class="bar-bg h-2.5">
          <div id="milk-mini-bar" class="h-full bg-gradient-to-r from-sky-300 to-amber-100 transition-all duration-100" style="width:${milkLevel}%"></div>
        </div>
      </div>
      <button id="btn-pour-milk" ${milkLevel >= 100 ? 'disabled' : ''} class="rose-btn px-3 py-2 text-xs flex items-center justify-center gap-1.5 ${
        barsLeft === 0 && milkLevel < 100 ? 'ring-2 ring-emerald-300 animate-pulse' : ''
      }">
        <span class="text-lg leading-none">🥛</span>
        <span>${milkLevel >= 100 ? '✓ Leche lista' : 'Mantener para verter'}</span>
      </button>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint:
        barsLeft > 0
          ? `👉 Agrega ${barsLeft} onza(s) de 🍫 a la izquierda y vierte la leche 🥛 a la derecha`
          : '👉 ¡Ahora mantén pulsado 🥛 Verter en el panel derecho!',
      hintTone: barsLeft > 0 ? 'amber' : 'emerald',
      leftTitle: '🍫 Cacao Artesanal',
      leftHtml,
      centerHtml,
      rightTitle: '🥛 Jarra de Leche',
      rightHtml,
    });

    const potDrop = this.stageEl.querySelector('#choc-pot-drop');
    this.stageEl.querySelectorAll('.choc-bar-btn').forEach((btn) => {
      const idx = Number(btn.dataset.bar);
      btn.addEventListener('click', () => {
        this.spawnBurst(potDrop, ['🍫', '💧', '✨'], 3);
        onAddBar(idx);
      });
      btn.addEventListener('dragstart', (e) => {
        e.dataTransfer?.setData('text/plain', String(idx));
      });
    });

    if (potDrop) {
      potDrop.addEventListener('dragover', (e) => {
        e.preventDefault();
        potDrop.classList.add('ring-4', 'ring-amber-300');
      });
      potDrop.addEventListener('dragleave', () => {
        potDrop.classList.remove('ring-4', 'ring-amber-300');
      });
      potDrop.addEventListener('drop', (e) => {
        e.preventDefault();
        potDrop.classList.remove('ring-4', 'ring-amber-300');
        const idx = Number(e.dataTransfer?.getData('text/plain'));
        if (!Number.isNaN(idx)) {
          this.spawnBurst(potDrop, ['🍫', '💧', '✨'], 4);
          onAddBar(idx);
        }
      });
    }

    const pourBtn = this.stageEl.querySelector('#btn-pour-milk');
    let pourTimer = null;
    const stopPour = () => {
      if (pourTimer) {
        clearInterval(pourTimer);
        pourTimer = null;
      }
    };
    const startPour = (e) => {
      e.preventDefault();
      if (pourBtn.disabled) return;
      onPourMilk();
      stopPour();
      pourTimer = setInterval(() => {
        if (!document.body.contains(pourBtn) || pourBtn.disabled) {
          stopPour();
          return;
        }
        onPourMilk();
      }, 135);
    };
    pourBtn.addEventListener('pointerdown', startPour);
    pourBtn.addEventListener('pointerup', stopPour);
    pourBtn.addEventListener('pointerleave', stopPour);
    pourBtn.addEventListener('pointercancel', stopPour);
    this.updateChocolatePhase1Live(snapshot);
  }

  updateChocolatePhase1Live(snapshot) {
    this.syncHeader(snapshot);
    const { barsAdded, milkLevel } = snapshot.state;
    const barsCount = barsAdded.filter(Boolean).length;
    const barsLeft = 3 - barsCount;
    const liquidColor =
      barsCount === 0 ? '#f6ebd4' : barsCount === 1 ? '#b8835a' : barsCount === 2 ? '#7c4523' : '#4a2310';

    const liq = this.stageEl.querySelector('#choc-liquid');
    if (liq) {
      liq.style.height = `${Math.max(14, milkLevel * 0.82)}%`;
      liq.style.background = liquidColor;
    }
    const milkLabel = this.stageEl.querySelector('#milk-pct-label');
    if (milkLabel) milkLabel.textContent = `${Math.round(milkLevel)}%`;
    const milkBar = this.stageEl.querySelector('#milk-mini-bar');
    if (milkBar) milkBar.style.width = `${milkLevel}%`;

    const pourBtn = this.stageEl.querySelector('#btn-pour-milk');
    if (pourBtn) {
      if (milkLevel >= 100) {
        pourBtn.disabled = true;
        pourBtn.classList.remove('ring-2', 'ring-emerald-300', 'animate-pulse');
      } else if (barsLeft === 0) {
        pourBtn.classList.add('ring-2', 'ring-emerald-300', 'animate-pulse');
      }
    }

    barsAdded.forEach((used, idx) => {
      const btn = this.stageEl.querySelector(`[data-bar="${idx}"]`);
      if (btn && used) {
        btn.disabled = true;
        btn.classList.remove('is-ready');
        btn.classList.add('is-done');
        btn.innerHTML = `<span class="text-xl sm:text-2xl leading-none">✅</span><span class="text-[8px] font-bold text-emerald-200 mt-0.5">Lista</span>`;
      }
    });

    if (barsLeft > 0 && milkLevel < 100) {
      this.setLiveHint(`👉 Faltan ${barsLeft} tabletas 🍫 y llenar la leche (${Math.round(milkLevel)}%)`, 'amber');
    } else if (barsLeft > 0) {
      this.setLiveHint(`👉 ¡Leche lista! Toca las ${barsLeft} tabletas de 🍫`, 'emerald');
    } else {
      this.setLiveHint(`👉 ¡Mantén pulsado 🥛 Verter hasta 100% (${Math.round(milkLevel)}%)!`, 'emerald');
    }
  }

  renderChocolatePhase2(snapshot, { onStokeFire, onWhisk }) {
    this.syncHeader(snapshot);
    let lastSide = 0;

    const leftHtml = `
      <div class="cook-meter-box">
        <div class="flex items-center justify-between text-[9px] sm:text-[10px] font-bold mb-1 gap-1">
          <span id="choc-temp-readout" class="tabular-nums text-amber-100">🌡️ ${Math.round(snapshot.state.heat)}°</span>
          <span id="choc-combo-badge" class="text-emerald-300 truncate">✨ IDEAL (44–74°)</span>
        </div>
        <div class="relative h-4 rounded-full bg-slate-900 border border-amber-400/55 overflow-hidden">
          <div class="absolute top-0 bottom-0 left-[44%] w-[30%] bg-emerald-400/35 border-x-2 border-emerald-300 z-10 pointer-events-none"></div>
          <div id="choc-heat-bar" class="h-full bg-gradient-to-r from-emerald-500 to-amber-300 transition-all duration-75" style="width:${snapshot.state.heat}%"></div>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-1">
        <button type="button" data-flame="low" class="choc-flame-btn pad-btn py-1.5 px-1 text-[9px] sm:text-[10px] font-bold flex flex-col items-center leading-tight">
          <span>❄️ Bajo</span>
          <span class="text-[8px] opacity-75 font-semibold">Enfría</span>
        </button>
        <button type="button" data-flame="medium" class="choc-flame-btn pad-btn py-1.5 px-1 text-[9px] sm:text-[10px] font-bold border-emerald-300/80 text-emerald-200 flex flex-col items-center leading-tight">
          <span>✨ Medio</span>
          <span class="text-[8px] opacity-75 font-semibold">Estable</span>
        </button>
        <button type="button" data-flame="high" class="choc-flame-btn pad-btn py-1.5 px-1 text-[9px] sm:text-[10px] font-bold flex flex-col items-center leading-tight">
          <span>🔥 Alto</span>
          <span class="text-[8px] opacity-75 font-semibold">Calienta</span>
        </button>
      </div>
    `;

    const centerHtml = `
      <div id="molinillo-zone" class="cook-center-prop pointer-events-auto relative w-44 sm:w-52 h-20 sm:h-24 rounded-full bg-[#4a2310]/92 border-4 border-amber-500/85 flex flex-col items-center justify-center cursor-ew-resize overflow-hidden touch-none shadow-2xl">
        <div id="choc-foam-ring" class="absolute inset-1.5 rounded-full border-4 border-amber-100/75 transition-opacity" style="opacity:${snapshot.state.foam / 100}"></div>
        <div id="molinillo-stick" class="text-3xl sm:text-4xl transition-transform pointer-events-none">🪵☕</div>
        <span class="text-[8px] font-bold text-amber-200/95 pointer-events-none">⇄ Desliza el molinillo</span>
      </div>
    `;

    const rightHtml = `
      <div class="cook-meter-box text-center">
        <div class="text-[10px] text-amber-200 font-bold">Espuma cremosa</div>
        <div id="choc-foam-pct" class="text-lg sm:text-xl font-black text-amber-100 tabular-nums">${Math.round(snapshot.state.foam)}%</div>
      </div>
      <button id="btn-choc-whisk" class="rose-btn px-3 py-2 text-xs">🌀 Batir Molinillo</button>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: '✨ Regula la llama a la izquierda y desliza ⇄ en la olla central para hacer COMBO',
      hintTone: 'emerald',
      leftTitle: '🔥 Control de Llama',
      leftHtml,
      centerHtml,
      rightTitle: '🪵 Molinillo',
      rightHtml,
    });

    this.stageEl.querySelectorAll('.choc-flame-btn').forEach((btn) => {
      btn.addEventListener('click', () => onStokeFire(btn.dataset.flame));
    });
    this.stageEl.querySelector('#btn-choc-whisk').addEventListener('click', () => {
      this.animateMolinillo();
      onWhisk();
    });

    const zone = this.stageEl.querySelector('#molinillo-zone');
    const handleMove = (clientX) => {
      const rect = zone.getBoundingClientRect();
      const rel = (clientX - rect.left) / rect.width - 0.5;
      const stick = this.stageEl.querySelector('#molinillo-stick');
      if (stick) {
        stick.style.transform = `translateX(${rel * 34}px) rotate(${rel * 36}deg) scale(1.08)`;
      }
      const side = clientX < rect.left + rect.width / 2 ? -1 : 1;
      if (side !== lastSide) {
        lastSide = side;
        this.spawnBurst(zone, ['🫧', '♨️'], 2);
        onWhisk();
      }
    };
    zone.addEventListener('mousemove', (e) => handleMove(e.clientX));
    zone.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches[0]) handleMove(e.touches[0].clientX);
      },
      { passive: true }
    );
    this.updateChocolateLive(snapshot);
  }

  animateMolinillo() {
    const stick = this.stageEl.querySelector('#molinillo-stick');
    if (stick) {
      stick.style.transform = `rotate(${(Math.random() - 0.5) * 44}deg) scale(1.12)`;
    }
  }

  renderChocolatePhase3(snapshot, { onStokeFire, onDropCheese }) {
    this.syncHeader(snapshot);
    const { heat, cheeseMelted, cheeseTarget } = snapshot.state;

    const leftHtml = `
      <div class="cook-meter-box">
        <div class="flex items-center justify-between text-[9px] sm:text-[10px] font-bold mb-1 gap-1">
          <span id="choc-temp-readout" class="tabular-nums text-amber-100">🌡️ ${Math.round(heat)}°</span>
          <span id="choc-combo-badge" class="text-emerald-300 truncate">✨ IDEAL (44–76°)</span>
        </div>
        <div class="relative h-4 rounded-full bg-slate-900 border border-amber-400/55 overflow-hidden">
          <div class="absolute top-0 bottom-0 left-[44%] w-[32%] bg-emerald-400/35 border-x-2 border-emerald-300 z-10 pointer-events-none"></div>
          <div id="choc-heat-bar" class="h-full bg-gradient-to-r from-emerald-500 to-amber-300 transition-all duration-75" style="width:${heat}%"></div>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-1">
        <button type="button" data-flame="low" class="choc-flame-btn pad-btn py-1.5 px-1 text-[9px] sm:text-[10px] font-bold flex flex-col items-center leading-tight">
          <span>❄️ Bajo</span>
          <span class="text-[8px] opacity-75 font-semibold">Enfría</span>
        </button>
        <button type="button" data-flame="medium" class="choc-flame-btn pad-btn py-1.5 px-1 text-[9px] sm:text-[10px] font-bold border-emerald-300/80 text-emerald-200 flex flex-col items-center leading-tight">
          <span>✨ Medio</span>
          <span class="text-[8px] opacity-75 font-semibold">Estable</span>
        </button>
        <button type="button" data-flame="high" class="choc-flame-btn pad-btn py-1.5 px-1 text-[9px] sm:text-[10px] font-bold flex flex-col items-center leading-tight">
          <span>🔥 Alto</span>
          <span class="text-[8px] opacity-75 font-semibold">Calienta</span>
        </button>
      </div>
    `;

    const centerHtml = `
      <div id="choc-cheese-pot" class="cook-center-prop pointer-events-auto relative w-40 h-20 rounded-b-[1.8rem] bg-[#4a2310]/92 border-4 border-amber-500/85 flex items-center justify-center gap-1 overflow-hidden shadow-2xl">
        ${Array.from({ length: cheeseMelted })
          .map(() => '<span class="text-2xl animate-pulse">🧀</span>')
          .join('')}
        ${cheeseMelted === 0 ? '<span class="text-[10px] text-amber-200/85 font-bold">Olla lista</span>' : ''}
      </div>
    `;

    const rightHtml = `
      <div class="grid grid-cols-4 gap-1">
        ${Array.from({ length: cheeseTarget })
          .map((_, idx) => {
            const done = idx < cheeseMelted;
            return `<button type="button" data-cheese-idx="${idx}" class="cheese-cube-btn cook-ing-card py-1.5 ${done ? 'is-done' : 'is-ready'}" ${done ? 'disabled' : ''}>
              <span class="text-lg leading-none">${done ? '✅' : '🧀'}</span>
            </button>`;
          })
          .join('')}
      </div>
      <button type="button" id="btn-drop-cheese" class="rose-btn px-3 py-2 text-xs">🧀 Sumergir (${cheeseMelted}/${cheeseTarget})</button>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: '✨ Mantén el fuego en verde (cada queso enfría la olla) y sumerge los 4 cubitos 🧀',
      hintTone: 'emerald',
      leftTitle: '🔥 Temperatura',
      leftHtml,
      centerHtml,
      rightTitle: '🧀 Tabla de Queso',
      rightHtml,
    });

    const pot = this.stageEl.querySelector('#choc-cheese-pot');
    const triggerCheese = () => {
      this.spawnBurst(pot, ['🧀', '✨', '♨️'], 3);
      onDropCheese();
    };
    this.stageEl.querySelectorAll('.choc-flame-btn').forEach((btn) => {
      btn.addEventListener('click', () => onStokeFire(btn.dataset.flame));
    });
    this.stageEl.querySelector('#btn-drop-cheese').addEventListener('click', triggerCheese);
    this.stageEl.querySelectorAll('.cheese-cube-btn').forEach((btn) => {
      btn.addEventListener('click', triggerCheese);
    });
    this.updateChocolateLive(snapshot);
  }

  updateChocolatePhase3Live(snapshot, shakePot = false) {
    const { cheeseMelted, cheeseTarget } = snapshot.state;
    const pot = this.stageEl.querySelector('#choc-cheese-pot');
    if (pot) {
      pot.innerHTML =
        cheeseMelted > 0
          ? Array.from({ length: cheeseMelted })
              .map(() => '<span class="text-2xl animate-pulse">🧀</span>')
              .join('')
          : '<span class="text-[10px] text-amber-200/85 font-bold">Olla lista</span>';
    }
    this.stageEl.querySelectorAll('.cheese-cube-btn').forEach((btn) => {
      const idx = Number(btn.dataset.cheeseIdx);
      const done = idx < cheeseMelted;
      btn.disabled = done;
      btn.classList.toggle('is-done', done);
      btn.classList.toggle('is-ready', !done);
      btn.innerHTML = `<span class="text-lg leading-none">${done ? '✅' : '🧀'}</span>`;
    });
    const dropBtn = this.stageEl.querySelector('#btn-drop-cheese');
    if (dropBtn) {
      dropBtn.textContent = `🧀 Sumergir (${cheeseMelted}/${cheeseTarget})`;
    }
    this.updateChocolateLive(snapshot, shakePot);
  }

  updateChocolateLive(snapshot, shakePot = false) {
    this.syncHeader(snapshot);
    const { heat, foam, flameLevel = 'medium', combo = 0 } = snapshot.state;
    const maxSweet = snapshot.phase === 3 ? 76 : 74;
    const isCold = heat < 44;
    const isHot = heat > maxSweet;
    const inSweet = !isCold && !isHot;

    const bar = this.stageEl.querySelector('#choc-heat-bar');
    if (bar) {
      bar.style.width = `${heat}%`;
      bar.className = `h-full transition-all duration-75 ${
        isCold
          ? 'bg-gradient-to-r from-sky-500 to-cyan-300'
          : isHot
            ? 'bg-gradient-to-r from-orange-500 to-rose-500'
            : 'bg-gradient-to-r from-emerald-500 to-amber-300'
      }`;
    }

    const tempEl = this.stageEl.querySelector('#choc-temp-readout');
    if (tempEl) {
      tempEl.textContent = `${isCold ? '❄️' : isHot ? '🔥' : '🌡️'} ${Math.round(heat)}°`;
      tempEl.className = `tabular-nums ${isCold ? 'text-sky-300' : isHot ? 'text-rose-300' : 'text-emerald-200'}`;
    }

    const foamRing = this.stageEl.querySelector('#choc-foam-ring');
    const foamPct = this.stageEl.querySelector('#choc-foam-pct');
    const comboBadge = this.stageEl.querySelector('#choc-combo-badge');
    if (foamRing) foamRing.style.opacity = `${foam / 100}`;
    if (foamPct) foamPct.textContent = `${Math.round(foam)}%`;
    if (comboBadge) {
      if (snapshot.phase === 2 && combo >= 2) {
        comboBadge.textContent = `🔥 COMBO x${combo}`;
        comboBadge.className = 'text-amber-300 truncate';
      } else if (isCold) {
        comboBadge.textContent = '❄️ MUY FRÍO';
        comboBadge.className = 'text-sky-300 truncate';
      } else if (isHot) {
        comboBadge.textContent = '🔥 ¡HIERVE!';
        comboBadge.className = 'text-rose-300 truncate';
      } else {
        comboBadge.textContent = `✨ IDEAL (44–${maxSweet}°)`;
        comboBadge.className = 'text-emerald-300 truncate';
      }
    }

    const flameRing = {
      low: 'ring-sky-300',
      medium: 'ring-emerald-300',
      high: 'ring-orange-300',
    };
    this.stageEl.querySelectorAll('.choc-flame-btn').forEach((btn) => {
      const lvl = btn.dataset.flame;
      const selected = lvl === flameLevel;
      btn.classList.toggle('active', selected);
      btn.classList.toggle('ring-2', selected);
      btn.classList.remove('ring-sky-300', 'ring-emerald-300', 'ring-orange-300', 'ring-amber-200');
      if (selected) btn.classList.add(flameRing[lvl] || 'ring-amber-200');
    });

    const actionBtn =
      this.stageEl.querySelector('#btn-drop-cheese') || this.stageEl.querySelector('#btn-choc-whisk');

    if (actionBtn) {
      actionBtn.classList.toggle('ring-2', inSweet);
      actionBtn.classList.toggle('ring-emerald-300', inSweet);
    }

    if (isCold) {
      this.setLiveHint(
        flameLevel === 'high'
          ? '🔥 Calentando… cambia a ✨ Medio cuando entre a la zona verde'
          : '❄️ Muy frío: pon 🔥 Alto para subir el calor a la zona verde',
        'sky'
      );
    } else if (isHot) {
      this.setLiveHint(
        flameLevel === 'low'
          ? '❄️ Enfriando… cambia a ✨ Medio cuando vuelva a la zona verde'
          : '🔥 ¡Muy caliente! Pon ❄️ Bajo para enfriar sin quemar el chocolate',
        'rose'
      );
    } else if (snapshot.phase === 2) {
      this.setLiveHint(
        combo >= 2
          ? `🔥 ¡COMBO x${combo}! Sigue deslizando ⇄ el molinillo`
          : '✨ ¡Calor perfecto! Desliza ⇄ en la olla o toca 🌀 Batir',
        'emerald'
      );
    } else {
      this.setLiveHint('✨ ¡CALOR PERFECTO! Toca 🧀 Sumergir ahora', 'emerald');
    }

    if (shakePot) {
      const pot = this.stageEl.querySelector('#choc-cheese-pot') || this.stageEl.querySelector('#molinillo-zone');
      if (pot) {
        pot.classList.remove('shake');
        void pot.offsetWidth;
        pot.classList.add('shake');
      }
    }
  }

  // ==========================================================
  // 2. HUEVOS REVUELTOS (Mesa 3 zonas)
  // ==========================================================
  renderHuevosPhase1(snapshot, { onCrack, onRemoveShell }) {
    this.syncHeader(snapshot);
    const { cracked, shellPiece, sweetPos } = snapshot.state;

    const leftHtml = `
      <div class="grid grid-cols-3 gap-1.5">
        ${[0, 1, 2]
          .map(
            (i) => `
          <div class="cook-ing-card ${i < cracked ? 'is-done' : 'is-ready'}">
            <span class="text-xl leading-none">${i < cracked ? '🍳' : '🥚'}</span>
            <span class="text-[8px] font-bold mt-0.5">${i < cracked ? 'Listo' : `Huevo ${i + 1}`}</span>
          </div>`
          )
          .join('')}
      </div>
      ${
        shellPiece
          ? '<button id="btn-remove-shell" class="rose-btn py-1.5 text-[11px] animate-bounce">🪨 ¡Quitar cascarita!</button>'
          : '<div class="text-[9px] text-amber-200/85 text-center">Cada huevo acelera la barra</div>'
      }
    `;

    const centerHtml = `
      <div class="cook-center-prop pointer-events-auto glass-panel px-3 py-2 w-full max-w-xs border-amber-300/75">
        <div class="flex justify-between text-[9px] font-bold text-amber-200 mb-1">
          <span>🎯 Precisión</span>
          <span class="text-emerald-300">ZONA VERDE</span>
        </div>
        <div class="relative w-full h-5 bg-slate-900 rounded-full border border-amber-400/55 overflow-hidden">
          <div class="absolute top-0 bottom-0 left-[38%] w-[24%] bg-emerald-400/55 border-x-2 border-emerald-200"></div>
          <div id="egg-sweet-needle" class="absolute top-0 bottom-0 w-3 bg-white rounded-full shadow-[0_0_8px_#fff]" style="left:${sweetPos}%"></div>
        </div>
      </div>
    `;

    const rightHtml = `
      <button id="btn-crack-egg" class="gold-btn px-4 py-3 text-xs sm:text-sm transition-transform w-full ${
        shellPiece ? 'opacity-70' : ''
      }">
        ${shellPiece ? '🪨 Quitar cascarita' : `🥚 Cascar (${cracked}/3)`}
      </button>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: shellPiece
        ? '⚠️ ¡Cayó cascarita! Quítala antes de seguir'
        : '👉 Pulsa 🥚 Cascar cuando la barrita cruce la ZONA VERDE',
      hintTone: shellPiece ? 'rose' : 'amber',
      leftTitle: '🥚 Canasta de Huevos',
      leftHtml,
      centerHtml,
      rightTitle: '🥣 Tazón',
      rightHtml,
    });

    this.stageEl.querySelector('#btn-crack-egg').addEventListener('click', onCrack);
    const shellBtn = this.stageEl.querySelector('#btn-remove-shell');
    if (shellBtn) shellBtn.addEventListener('click', onRemoveShell);
    this.updateHuevosPhase1Needle(sweetPos, shellPiece);
  }

  updateHuevosPhase1Needle(pos, hasShell = false) {
    const n = this.stageEl.querySelector('#egg-sweet-needle');
    if (n) n.style.left = `${pos}%`;
    if (hasShell) return;

    const inGreen = pos >= 38 && pos <= 62;
    const btn = this.stageEl.querySelector('#btn-crack-egg');
    if (btn && !btn.textContent.includes('cascarita')) {
      btn.classList.toggle('ring-3', inGreen);
      btn.classList.toggle('ring-emerald-300', inGreen);
      btn.classList.toggle('scale-[1.03]', inGreen);
      this.setLiveHint(
        inGreen
          ? '✨ ¡EN LA ZONA VERDE — PULSA 🥚 CASCAR AHORA!'
          : '⏱️ Espera a que la barrita entre al centro verde…',
        inGreen ? 'emerald' : 'amber'
      );
    }
  }

  renderHuevosPhase2(snapshot, { onWhisk, onSeason }) {
    this.syncHeader(snapshot);
    const { whisk, salted, buttered } = snapshot.state;
    let lastSide = 0;

    const leftHtml = `
      <div class="grid grid-cols-2 gap-1.5">
        <button id="btn-egg-salt" ${salted ? 'disabled' : ''} class="cook-ing-card ${salted ? 'is-done' : 'is-ready'}">
          <span class="text-2xl leading-none">${salted ? '✅' : '🧂'}</span>
          <span class="text-[9px] font-bold mt-0.5">${salted ? 'Con Sal' : 'Añadir Sal'}</span>
        </button>
        <button id="btn-egg-butter" ${buttered ? 'disabled' : ''} class="cook-ing-card ${buttered ? 'is-done' : 'is-ready'}">
          <span class="text-2xl leading-none">${buttered ? '✅' : '🧈'}</span>
          <span class="text-[9px] font-bold mt-0.5">${buttered ? 'Manteq. ✓' : 'Mantequilla'}</span>
        </button>
      </div>
    `;

    const centerHtml = `
      <div id="egg-whisk-bowl" class="cook-center-prop pointer-events-auto relative w-44 sm:w-52 h-20 sm:h-24 rounded-full border-4 border-amber-300/85 flex flex-col items-center justify-center cursor-ew-resize touch-none shadow-2xl"
           style="background: radial-gradient(circle, #ffe473 ${Math.max(25, whisk)}%, #f7b731 100%);">
        <span id="egg-fork" class="text-3xl transition-transform pointer-events-none">🍴</span>
        <span class="text-[8px] font-extrabold text-slate-900/80 pointer-events-none">⇄ Desliza para batir</span>
      </div>
    `;

    const rightHtml = `
      <div class="cook-meter-box text-center">
        <div class="text-[10px] text-amber-200 font-bold">Esponjosidad</div>
        <div id="egg-whisk-pct" class="text-lg sm:text-xl font-black text-amber-100 tabular-nums">${Math.round(whisk)}%</div>
      </div>
      <button id="btn-egg-whisk" class="gold-btn px-3 py-2 text-xs ${whisk < 100 ? 'ring-2 ring-amber-200' : 'opacity-60'}">${whisk >= 100 ? '✅ Batido' : '🌀 Batir Tenedor'}</button>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: '👉 Sazona con Sal y Mantequilla a la izquierda y bate el bowl central al 100%',
      hintTone: 'amber',
      leftTitle: '🧂 Condimentos',
      leftHtml,
      centerHtml,
      rightTitle: '🍴 Batidor',
      rightHtml,
    });

    const animateFork = () => {
      const f = this.stageEl.querySelector('#egg-fork');
      if (f) f.style.transform = `rotate(${(Math.random() - 0.5) * 50}deg) scale(1.12)`;
    };

    this.stageEl.querySelector('#btn-egg-whisk').addEventListener('click', () => {
      animateFork();
      onWhisk();
    });
    this.stageEl.querySelector('#btn-egg-salt').addEventListener('click', () => onSeason('salt'));
    this.stageEl.querySelector('#btn-egg-butter').addEventListener('click', () => onSeason('butter'));

    const bowl = this.stageEl.querySelector('#egg-whisk-bowl');
    const handleMove = (clientX) => {
      const rect = bowl.getBoundingClientRect();
      const side = clientX < rect.left + rect.width / 2 ? -1 : 1;
      if (side !== lastSide) {
        lastSide = side;
        animateFork();
        onWhisk();
      }
    };
    bowl.addEventListener('mousemove', (e) => handleMove(e.clientX));
    bowl.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches[0]) handleMove(e.touches[0].clientX);
      },
      { passive: true }
    );
    this.updateHuevosPhase2Live(snapshot);
  }

  updateHuevosPhase2Live(snapshot) {
    this.syncHeader(snapshot);
    const { whisk, salted, buttered } = snapshot.state;
    const bowl = this.stageEl.querySelector('#egg-whisk-bowl');
    const pct = this.stageEl.querySelector('#egg-whisk-pct');
    if (bowl) {
      bowl.style.background = `radial-gradient(circle, #ffe473 ${Math.max(25, whisk)}%, #f7b731 100%)`;
    }
    if (pct) pct.textContent = `${Math.round(whisk)}%`;

    const whiskBtn = this.stageEl.querySelector('#btn-egg-whisk');
    if (whiskBtn && whisk >= 100) {
      whiskBtn.textContent = '✅ Batido';
      whiskBtn.classList.remove('ring-2', 'ring-amber-200');
      whiskBtn.classList.add('opacity-55');
    }

    const saltBtn = this.stageEl.querySelector('#btn-egg-salt');
    if (saltBtn && salted) {
      saltBtn.disabled = true;
      saltBtn.classList.remove('is-ready');
      saltBtn.classList.add('is-done');
      saltBtn.innerHTML = `<span class="text-2xl leading-none">✅</span><span class="text-[9px] font-bold mt-0.5">Con Sal</span>`;
    }
    const butterBtn = this.stageEl.querySelector('#btn-egg-butter');
    if (butterBtn && buttered) {
      butterBtn.disabled = true;
      butterBtn.classList.remove('is-ready');
      butterBtn.classList.add('is-done');
      butterBtn.innerHTML = `<span class="text-2xl leading-none">✅</span><span class="text-[9px] font-bold mt-0.5">Manteq. ✓</span>`;
    }

    const pending = [];
    if (whisk < 100) pending.push(`Batir (${Math.round(whisk)}%)`);
    if (!salted) pending.push('🧂 Sal');
    if (!buttered) pending.push('🧈 Mantequilla');
    if (pending.length > 0) {
      this.setLiveHint(`👉 Falta: ${pending.join(' · ')}`, whisk >= 100 ? 'emerald' : 'amber');
    }
  }

  renderHuevosPhase3(snapshot, { onFoldSpot, onStokePan }) {
    this.syncHeader(snapshot);
    const { panSpots, panHeat } = snapshot.state;

    const leftHtml = `
      <div class="cook-meter-box space-y-1 text-[9px] sm:text-[10px]">
        <div class="flex items-center gap-1.5"><span>⏳</span><span>Cocinando…</span></div>
        <div class="flex items-center gap-1.5 text-emerald-300 font-bold"><span>🥄</span><span>¡Listo para voltear!</span></div>
        <div class="flex items-center gap-1.5 text-rose-300 font-bold"><span>🔥</span><span>¡Se quema!</span></div>
      </div>
    `;

    const centerHtml = `
      <div id="egg-skillet" class="cook-center-prop pointer-events-auto relative w-60 sm:w-72 h-28 sm:h-32 rounded-[2rem] bg-slate-900/92 border-4 border-amber-400/80 shadow-2xl overflow-hidden touch-none">
        ${panSpots
          .map((spot) => {
            return `<button data-spot="${spot.id}" class="pan-spot-btn absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 font-extrabold text-[9px] leading-tight flex flex-col items-center justify-center transition-all cursor-pointer"
              style="left:${spot.x}%; top:${spot.y}%;"></button>`;
          })
          .join('')}
      </div>
    `;

    const rightHtml = `
      <div class="cook-meter-box text-center">
        <div class="text-[9px] text-amber-200 font-bold">Sartén</div>
        <div id="pan-heat-val" class="text-base font-black text-amber-100 tabular-nums">${Math.round(panHeat)}°</div>
      </div>
      <div class="grid grid-cols-3 sm:grid-cols-1 gap-1">
        <button type="button" data-pan-mode="low" class="pan-mode-btn pad-btn py-1.5 text-[9px] sm:text-[10px] font-bold text-sky-200">❄️ Bajo</button>
        <button type="button" data-pan-mode="gentle" class="pan-mode-btn pad-btn py-1.5 text-[9px] sm:text-[10px] font-bold border-emerald-300/80 text-emerald-200">✨ Suave</button>
        <button type="button" data-pan-mode="fast" class="pan-mode-btn pad-btn py-1.5 text-[9px] sm:text-[10px] font-bold text-orange-200">🔥 Rápido</button>
      </div>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: '👉 Voltea cada porción en la sartén central apenas muestre 🥄 ¡YA!',
      hintTone: 'amber',
      leftTitle: '📖 Guía del Punto',
      leftHtml,
      centerHtml,
      rightTitle: '🔥 Hornilla',
      rightHtml,
    });

    this.stageEl.querySelectorAll('.pan-spot-btn').forEach((btn) => {
      const id = Number(btn.dataset.spot);
      btn.addEventListener('click', () => onFoldSpot(id));
      btn.addEventListener('mouseenter', (e) => {
        if (e.buttons === 1) onFoldSpot(id);
      });
    });

    const skillet = this.stageEl.querySelector('#egg-skillet');
    skillet.addEventListener(
      'touchmove',
      (e) => {
        const touch = e.touches[0];
        if (!touch) return;
        const el = document.elementFromPoint(touch.clientX, touch.clientY);
        if (el && el.dataset && el.dataset.spot !== undefined) {
          onFoldSpot(Number(el.dataset.spot));
        }
      },
      { passive: true }
    );

    this.stageEl.querySelectorAll('.pan-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => onStokePan(btn.dataset.panMode));
    });
    this.updateHuevosPhase3Spots(snapshot);
  }

  updateHuevosPhase3Spots(snapshot) {
    this.syncHeader(snapshot);
    const { panSpots, panHeat, panMode = 'gentle' } = snapshot.state;
    const heatEl = this.stageEl.querySelector('#pan-heat-val');
    if (heatEl) heatEl.textContent = `${Math.round(panHeat)}°`;
    this.stageEl.querySelectorAll('.pan-mode-btn').forEach((btn) => {
      const selected = btn.dataset.panMode === panMode;
      btn.classList.toggle('active', selected);
      btn.classList.toggle('ring-2', selected);
      btn.classList.toggle('ring-amber-200', selected);
    });

    let readyCount = 0;
    let dangerCount = 0;

    panSpots.forEach((spot) => {
      const btn = this.stageEl.querySelector(`[data-spot="${spot.id}"]`);
      if (!btn) return;
      const isReady = !spot.folded && spot.cook >= 55 && spot.cook <= 100;
      const isDanger = !spot.folded && spot.cook > 100;
      if (isReady) readyCount++;
      if (isDanger) dangerCount++;

      const bg = spot.folded
        ? '#52b788'
        : isDanger
          ? '#d9480f'
          : isReady
            ? '#ffd43b'
            : '#fff3bf';
      btn.style.background = bg;
      btn.style.color = spot.folded || isDanger ? '#ffffff' : '#2a1700';
      btn.style.borderColor = spot.folded ? '#b7e4c7' : isDanger ? '#ffc9c9' : isReady ? '#ffffff' : '#ffe066';
      btn.innerHTML = spot.folded
        ? '<span>✓</span>'
        : isDanger
          ? '<span>🔥</span><span>¡YA!</span>'
          : isReady
            ? '<span>🥄</span><span>¡YA!</span>'
            : '<span>⏳</span>';
      btn.classList.toggle('animate-pulse', isReady || isDanger);
      btn.classList.toggle('scale-110', isReady || isDanger);
    });

    if (dangerCount > 0) {
      this.setLiveHint('🔥 ¡Toca YA las porciones naranjas antes de que se quemen!', 'rose');
    } else if (readyCount > 0) {
      this.setLiveHint(`✨ ¡${readyCount} porción(es) listas! Tócalas con 🥄 ¡YA!`, 'emerald');
    } else {
      this.setLiveHint('⏳ Espera un instante a que se doren y aparezca 🥄 ¡YA!', 'amber');
    }
  }

  // ==========================================================
  // 3. ATÚN CON TOMATE (Mesa 3 zonas)
  // ==========================================================
  renderAtunPhase1(snapshot, { onSliceTomato }) {
    this.syncHeader(snapshot);
    const slicedThisDrag = new Set();
    const totalCuts = snapshot.state.tomatoes.reduce((s, t) => s + t.cuts, 0);

    const leftHtml = `
      <div class="cook-meter-box text-center">
        <div class="text-2xl">🔪🍅</div>
        <div class="text-[10px] font-extrabold text-amber-200 mt-0.5">Cortes: ${totalCuts}/8</div>
        <div class="text-[9px] text-purple-200/85">2 cortes por tomate</div>
      </div>
    `;

    const centerHtml = `
      <div id="cutting-board" class="cook-center-prop pointer-events-auto w-full max-w-sm bg-[#59361e]/95 border-4 border-amber-700/85 rounded-2xl p-2 touch-none shadow-2xl">
        <div class="grid grid-cols-4 gap-2 w-full">
          ${snapshot.state.tomatoes
            .map((t) => {
              const icon = t.cuts === 0 ? '🍅' : t.cuts === 1 ? '🔪🍅' : '✅';
              const dots = t.cuts === 0 ? '○○' : t.cuts === 1 ? '●○' : '●●';
              return `<button data-tom="${t.id}" ${t.cuts >= 2 ? 'disabled' : ''} class="tom-slice-btn cook-ing-card py-2 ${
                t.cuts >= 2 ? 'is-done' : 'is-ready'
              }">
                <span class="text-2xl sm:text-3xl leading-none pointer-events-none">${icon}</span>
                <span class="text-[9px] font-extrabold text-amber-200 mt-0.5 pointer-events-none">${dots}</span>
              </button>`;
            })
            .join('')}
        </div>
      </div>
    `;

    const rightHtml = `
      <div class="cook-meter-box text-center text-[10px] text-amber-100 leading-snug">
        Desliza el dedo o toca 2 veces cada tomate en la tabla central 🔪
      </div>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: '👉 Pica los 4 tomates en cubitos (2 cortes cada uno) en la tabla de cortar',
      hintTone: 'amber',
      leftTitle: '🍅 Frescos',
      leftHtml,
      centerHtml,
      rightTitle: '🔪 Cuchillo Chef',
      rightHtml,
    });

    const board = this.stageEl.querySelector('#cutting-board');
    let dragging = false;

    const trySliceEl = (el) => {
      const btn = el?.closest?.('.tom-slice-btn');
      if (!btn || btn.disabled) return;
      const id = Number(btn.dataset.tom);
      if (slicedThisDrag.has(id)) return;
      slicedThisDrag.add(id);
      onSliceTomato(id);
    };

    this.stageEl.querySelectorAll('.tom-slice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.spawnBurst(board, ['🔪', '💧', '✨'], 3);
        onSliceTomato(Number(btn.dataset.tom));
      });
    });

    board.addEventListener('pointerdown', () => {
      dragging = true;
      slicedThisDrag.clear();
    });
    board.addEventListener('pointerup', () => {
      dragging = false;
      slicedThisDrag.clear();
    });
    board.addEventListener('pointerleave', () => {
      dragging = false;
      slicedThisDrag.clear();
    });
    board.addEventListener('pointermove', (e) => {
      if (!dragging || e.buttons === 0) return;
      trySliceEl(document.elementFromPoint(e.clientX, e.clientY));
    });
  }

  renderAtunPhase2(snapshot, { onPullCan, onFlakeTuna }) {
    this.syncHeader(snapshot);
    const { lidOpen, flaked } = snapshot.state;

    const leftHtml = `
      <div class="cook-meter-box text-center">
        <span class="text-2xl">🥫</span>
        <div class="text-[10px] font-extrabold text-amber-200">Lata ${Math.round(lidOpen)}%</div>
        <div class="bar-bg h-2 mt-1"><div class="h-full bg-emerald-400" style="width:${lidOpen}%"></div></div>
      </div>
    `;

    const centerHtml =
      lidOpen < 100
        ? `
        <div class="cook-center-prop pointer-events-auto glass-panel px-4 py-2.5 w-56 border-amber-300/75 flex flex-col items-center gap-1.5">
          <span class="text-3xl">🥫💍</span>
          <input id="can-pull-slider" type="range" min="0" max="100" value="${Math.round(lidOpen)}" class="w-full accent-amber-400 cursor-ew-resize" aria-label="Desliza para abrir la lata" />
        </div>`
        : `
        <div class="cook-center-prop pointer-events-auto glass-panel p-2.5 border-pink-300/75 grid grid-cols-4 gap-2">
          ${flaked
            .map(
              (done, i) => `
            <button data-flake="${i}" ${done ? 'disabled' : ''} class="flake-btn cook-ing-card px-2.5 py-2 ${
              done ? 'is-done' : 'is-ready'
            }"><span class="text-2xl">${done ? '✅' : '🐟'}</span></button>`
            )
            .join('')}
        </div>`;

    const rightHtml =
      lidOpen < 100
        ? `<button id="btn-pull-can" class="gold-btn px-3 py-2.5 text-xs ring-2 ring-amber-200 animate-pulse">💍 Tirar anilla</button>`
        : `<div class="cook-meter-box text-center text-[10px] text-emerald-200 font-bold">Toca los 4 lomos de 🐟 en el centro para desmenuzarlos</div>`;

    this.stageEl.innerHTML = wrapWorkspace({
      hint:
        lidOpen < 100
          ? '👉 Abre la lata deslizando la barra o pulsando 💍 Tirar anilla'
          : '👉 ¡Lata abierta! Desmenuza los 4 lomos de atún 🐟',
      hintTone: lidOpen < 100 ? 'amber' : 'emerald',
      leftTitle: '🥫 Lata de Atún',
      leftHtml,
      centerHtml,
      rightTitle: '🍽️ Preparación',
      rightHtml,
    });

    const pullBtn = this.stageEl.querySelector('#btn-pull-can');
    if (pullBtn) pullBtn.addEventListener('click', onPullCan);

    const slider = this.stageEl.querySelector('#can-pull-slider');
    if (slider) {
      slider.addEventListener('input', () => {
        if (Number(slider.value) >= lidOpen + 18) {
          onPullCan();
        }
      });
    }

    this.stageEl.querySelectorAll('.flake-btn').forEach((btn) => {
      btn.addEventListener('click', () => onFlakeTuna(Number(btn.dataset.flake)));
    });
  }

  renderAtunPhase3(snapshot, { onSaute, onFinishSeason }) {
    this.syncHeader(snapshot);
    const { mixPos, sauteHits } = snapshot.state;
    const readyToSeason = sauteHits >= 3;

    const leftHtml = `
      <div class="cook-meter-box flex flex-col items-center gap-1">
        <div id="atun-skillet" class="text-3xl transition-transform">🐟🍅🍳</div>
        <div class="text-[10px] font-extrabold text-amber-200">Salteados: ${sauteHits}/3</div>
      </div>
    `;

    const centerHtml = !readyToSeason
      ? `
      <div class="cook-center-prop pointer-events-auto glass-panel px-3 py-2 w-full max-w-xs border-amber-300/75">
        <div class="flex justify-between text-[9px] font-bold text-amber-200 mb-1">
          <span>🔥 Sofreír</span>
          <span class="text-emerald-300">ZONA VERDE</span>
        </div>
        <div class="relative w-full h-5 bg-slate-900 rounded-full border border-amber-400/55 overflow-hidden">
          <div class="absolute top-0 bottom-0 left-[37%] w-[26%] bg-emerald-400/55 border-x-2 border-emerald-200"></div>
          <div id="atun-needle" class="absolute top-0 bottom-0 w-3 bg-white rounded-full shadow-[0_0_8px_#fff]" style="left:${mixPos}%"></div>
        </div>
      </div>`
      : `
      <div class="cook-center-prop pointer-events-auto glass-panel px-4 py-2 border-emerald-300/80 text-center">
        <div class="text-2xl">🌿🍋✨</div>
        <div class="text-[10px] font-bold text-emerald-200">¡Aroma listo para sazonar!</div>
      </div>`;

    const rightHtml = !readyToSeason
      ? `<button id="btn-atun-saute" class="gold-btn px-4 py-3 text-xs sm:text-sm transition-transform">🥄 Saltear (${sauteHits}/3)</button>`
      : `<button id="btn-atun-season" class="rose-btn px-3 py-3 text-xs ring-2 ring-emerald-300 animate-bounce">🌿🍋 Orégano y Limón</button>`;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: readyToSeason
        ? '✨ ¡Listo el salteado! Agrega Orégano y Limón en el panel derecho'
        : `👉 Pulsa 🥄 Saltear justo en la ZONA VERDE (${sauteHits}/3 · ¡cada vez más rápido!)`,
      hintTone: readyToSeason ? 'emerald' : 'amber',
      leftTitle: '🍳 Sartén',
      leftHtml,
      centerHtml,
      rightTitle: '🥄 Acción',
      rightHtml,
    });

    const sauteBtn = this.stageEl.querySelector('#btn-atun-saute');
    if (sauteBtn) {
      sauteBtn.addEventListener('click', () => {
        const sk = this.stageEl.querySelector('#atun-skillet');
        if (sk) {
          sk.style.transform = 'translateY(-8px) rotate(-8deg)';
          setTimeout(() => {
            if (sk) sk.style.transform = '';
          }, 160);
        }
        onSaute();
      });
      this.updateAtunNeedle(mixPos);
    }
    const seasonBtn = this.stageEl.querySelector('#btn-atun-season');
    if (seasonBtn) seasonBtn.addEventListener('click', onFinishSeason);
  }

  updateAtunNeedle(pos) {
    const n = this.stageEl.querySelector('#atun-needle');
    if (n) n.style.left = `${pos}%`;

    const inGreen = pos >= 37 && pos <= 63;
    const btn = this.stageEl.querySelector('#btn-atun-saute');
    if (btn) {
      btn.classList.toggle('ring-3', inGreen);
      btn.classList.toggle('ring-emerald-300', inGreen);
      btn.classList.toggle('scale-[1.03]', inGreen);
      this.setLiveHint(
        inGreen
          ? '✨ ¡EN LA ZONA VERDE — PULSA 🥄 SALTEAR YA!'
          : '⏱️ Espera a que la barrita cruce el centro verde…',
        inGreen ? 'emerald' : 'amber'
      );
    }
  }

  // ==========================================================
  // 4. LASAÑA CASERA (Mesa 3 zonas)
  // ==========================================================
  renderLasanaPhase1(snapshot, { onLayerAction }) {
    this.syncHeader(snapshot);
    const { step, spreadPct, layers } = snapshot.state;
    const expected = LASANA_SEQUENCE[step];
    const layerColors = {
      pasta: 'bg-amber-300',
      salsa: 'bg-rose-600',
      bechamel: 'bg-amber-50',
    };
    let lastSide = 0;

    const cardState = (key) => (expected?.key === key ? 'is-ready ring-2 ring-emerald-300' : 'opacity-45');

    const leftHtml = `
      <div class="grid grid-cols-3 sm:grid-cols-1 gap-1.5">
        <button data-ing="pasta" class="las-act-btn cook-ing-card py-1.5 ${cardState('pasta')}">
          <span class="text-lg leading-none">🟨</span>
          <span class="text-[9px] font-bold">Pasta</span>
        </button>
        <button data-ing="salsa" class="las-act-btn cook-ing-card py-1.5 ${cardState('salsa')}">
          <span class="text-lg leading-none">🍅</span>
          <span class="text-[9px] font-bold">Boloñesa</span>
        </button>
        <button data-ing="bechamel" class="las-act-btn cook-ing-card py-1.5 ${cardState('bechamel')}">
          <span class="text-lg leading-none">🥛</span>
          <span class="text-[9px] font-bold">Bechamel</span>
        </button>
      </div>
    `;

    const centerHtml = `
      <div id="lasana-dish" class="cook-center-prop pointer-events-auto relative w-48 sm:w-56 h-22 sm:h-24 bg-slate-900/92 border-3 border-amber-400/80 rounded-xl flex flex-col-reverse p-1.5 gap-0.5 overflow-hidden touch-none shadow-2xl ${
        expected?.mode === 'spread' ? 'cursor-ew-resize ring-2 ring-pink-400/75' : ''
      }">
        ${layers.map((k) => `<div class="w-full h-2.5 rounded ${layerColors[k]}"></div>`).join('')}
        ${
          expected?.mode === 'spread'
            ? `<div class="absolute inset-x-1.5 top-1 h-2.5 bg-black/65 rounded-full overflow-hidden border border-white/25">
                <div id="las-spread-bar" class="h-full ${layerColors[expected.key]} transition-all duration-75" style="width:${spreadPct}%"></div>
              </div>
              <span class="absolute top-4 inset-x-0 text-center text-[8px] font-bold text-pink-100 pointer-events-none">⇄ Desliza para esparcir</span>`
            : ''
        }
      </div>
    `;

    const rightHtml = `
      <div class="cook-meter-box text-center">
        <div class="text-[10px] font-extrabold text-amber-200">Capas: ${step}/${LASANA_SEQUENCE.length}</div>
        <div class="text-[9px] text-pink-200 mt-0.5">${expected ? expected.label : '¡Completa!'}</div>
      </div>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: expected
        ? expected.mode === 'tap'
          ? `👉 Toca ${expected.label} en el panel izquierdo`
          : `👉 ${expected.label}: toca el ingrediente o desliza ⇄ en el molde central`
        : '✅ ¡Capas completas!',
      hintTone: 'emerald',
      leftTitle: '🍝 Bandeja de Capas',
      leftHtml,
      centerHtml,
      rightTitle: '📋 Receta',
      rightHtml,
    });

    this.stageEl.querySelectorAll('.las-act-btn').forEach((btn) => {
      btn.addEventListener('click', () => onLayerAction(btn.dataset.ing, 35));
    });

    if (expected?.mode === 'spread') {
      const dish = this.stageEl.querySelector('#lasana-dish');
      const handleSpread = (clientX) => {
        const rect = dish.getBoundingClientRect();
        const side = clientX < rect.left + rect.width / 2 ? -1 : 1;
        if (side !== lastSide) {
          lastSide = side;
          onLayerAction(expected.key, 24);
        }
      };
      dish.addEventListener('mousemove', (e) => {
        if (e.buttons === 1) handleSpread(e.clientX);
      });
      dish.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches[0]) handleSpread(e.touches[0].clientX);
        },
        { passive: true }
      );
    }
  }

  updateLasanaSpreadBar(snapshot) {
    this.syncHeader(snapshot);
    const bar = this.stageEl.querySelector('#las-spread-bar');
    if (bar) bar.style.width = `${snapshot.state.spreadPct}%`;
  }

  renderLasanaPhase2(snapshot, { onGrate }) {
    this.syncHeader(snapshot);
    let lastY = 0;

    const leftHtml = `
      <div class="cook-meter-box text-center">
        <div class="text-2xl">🧀</div>
        <div class="text-[10px] font-bold text-amber-200">Mozzarella fresca</div>
        <div id="grate-pct" class="text-lg font-black text-amber-100 tabular-nums">${Math.round(snapshot.state.grated)}%</div>
      </div>
    `;

    const centerHtml = `
      <div id="grater-zone" class="cook-center-prop pointer-events-auto relative w-44 sm:w-52 h-22 sm:h-24 rounded-2xl bg-gradient-to-b from-slate-400/40 to-slate-800/85 border-3 border-amber-300/85 flex flex-col items-center justify-center cursor-ns-resize touch-none overflow-hidden shadow-2xl">
        <div id="cheese-block" class="text-3xl sm:text-4xl transition-transform pointer-events-none">🧀</div>
        <span class="text-[8px] font-bold text-amber-200 pointer-events-none">⇅ Desliza arriba y abajo</span>
      </div>
    `;

    const rightHtml = `
      <button id="btn-grate-tap" class="gold-btn px-4 py-3 text-xs sm:text-sm ring-2 ring-amber-200">🧀 Rallar Queso</button>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: '👉 Desliza ⇅ sobre el rallador central o toca 🧀 Rallar Queso',
      hintTone: 'amber',
      leftTitle: '🧀 Queso',
      leftHtml,
      centerHtml,
      rightTitle: '✨ Rallador',
      rightHtml,
    });

    const animateCheese = () => {
      const blk = this.stageEl.querySelector('#cheese-block');
      if (blk) {
        blk.style.transform = `translateY(${(Math.random() - 0.5) * 16}px) scale(1.08)`;
      }
    };

    this.stageEl.querySelector('#btn-grate-tap').addEventListener('click', () => {
      animateCheese();
      onGrate();
    });

    const zone = this.stageEl.querySelector('#grater-zone');
    const handleMoveY = (clientY) => {
      const rect = zone.getBoundingClientRect();
      const rel = (clientY - rect.top) / rect.height - 0.5;
      const blk = this.stageEl.querySelector('#cheese-block');
      if (blk) {
        blk.style.transform = `translateY(${rel * 26}px) scale(1.08)`;
      }
      const half = clientY < rect.top + rect.height / 2 ? -1 : 1;
      if (half !== lastY) {
        lastY = half;
        this.spawnBurst(zone, ['🧀', '✨'], 2);
        onGrate();
      }
    };
    zone.addEventListener('mousemove', (e) => handleMoveY(e.clientY));
    zone.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches[0]) handleMoveY(e.touches[0].clientY);
      },
      { passive: true }
    );
  }

  updateLasanaGrate(snapshot) {
    this.syncHeader(snapshot);
    const el = this.stageEl.querySelector('#grate-pct');
    if (el) el.textContent = `${Math.round(snapshot.state.grated)}%`;
  }

  renderLasanaPhase3(snapshot, { onToggleFlame, onPullOven }) {
    this.syncHeader(snapshot);
    const { bake } = snapshot.state;

    const leftHtml = `
      <div class="grid grid-cols-2 sm:grid-cols-1 gap-1.5">
        <button type="button" data-oven-mode="low" class="oven-mode-btn pad-btn px-2 py-2 text-[10px] sm:text-xs font-bold text-sky-200 w-full">🕯️ Horno Lento</button>
        <button type="button" data-oven-mode="high" class="oven-mode-btn pad-btn px-2 py-2 text-[10px] sm:text-xs font-bold text-orange-200 w-full">🔥 Horno Rápido</button>
      </div>
      <div class="text-[9px] text-amber-200/85 text-center">Cambia a 🕯️ Lento cerca del verde</div>
    `;

    const centerHtml = `
      <div id="oven-window" class="cook-center-prop pointer-events-auto relative w-52 sm:w-64 rounded-2xl border-3 border-amber-500/80 bg-gradient-to-b from-orange-950/92 to-amber-900/80 p-2 flex flex-col gap-1.5 shadow-2xl">
        <div id="oven-lasana-top" class="w-full h-8 rounded-lg border-2 border-amber-200/75 flex items-center justify-center text-[10px] font-extrabold text-slate-900 transition-colors"
             style="background:${this.getBakeColor(bake)}">
          Horneando...
        </div>
        <div class="relative w-full h-4 bg-slate-900 rounded-full border border-amber-400/55 overflow-hidden">
          <div class="absolute top-0 bottom-0 left-[64%] w-[22%] bg-emerald-400/60 border-x-2 border-emerald-200 z-10 pointer-events-none"></div>
          <div id="oven-bake-bar" class="h-full bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 transition-all duration-75" style="width:${bake}%"></div>
        </div>
      </div>
    `;

    const rightHtml = `
      <button type="button" id="btn-oven-pull" class="gold-btn px-3 py-3 text-xs transition-transform w-full">🧤 ¡Sacar Gratinada!</button>
    `;

    this.stageEl.innerHTML = wrapWorkspace({
      hint: '⏳ Usa 🕯️ Lento a la izquierda y saca la lasaña en la zona verde (64–86%)',
      hintTone: 'amber',
      leftTitle: '🔥 Velocidad',
      leftHtml,
      centerHtml,
      rightTitle: '🧤 Guantes',
      rightHtml,
    });

    this.stageEl.querySelectorAll('.oven-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => onToggleFlame(btn.dataset.ovenMode));
    });
    this.stageEl.querySelector('#btn-oven-pull').addEventListener('click', onPullOven);
    this.updateLasanaOvenLive(snapshot);
  }

  getBakeColor(bake) {
    if (bake < 45) return '#fff3c4';
    if (bake < 64) return '#f6c86e';
    if (bake <= 86) return '#e5922b';
    return '#6e2c14';
  }

  updateLasanaOvenLive(snapshot) {
    this.syncHeader(snapshot);
    const { bake, ovenHigh } = snapshot.state;
    const inSweet = bake >= 64 && bake <= 86;
    const tooHot = bake > 86;

    const bar = this.stageEl.querySelector('#oven-bake-bar');
    if (bar) bar.style.width = `${bake}%`;

    const top = this.stageEl.querySelector('#oven-lasana-top');
    if (top) {
      top.style.background = this.getBakeColor(bake);
      top.textContent = inSweet
        ? '✨ ¡DORADO PERFECTO!'
        : tooHot
          ? '🔥 ¡Se pasó!'
          : `Horno ${Math.round(bake)}%`;
    }

    this.stageEl.querySelectorAll('.oven-mode-btn').forEach((btn) => {
      const isHighBtn = btn.dataset.ovenMode === 'high';
      const selected = isHighBtn === Boolean(ovenHigh);
      btn.classList.toggle('active', selected);
      btn.classList.toggle('ring-2', selected);
      btn.classList.toggle('ring-amber-200', selected);
    });

    const pullBtn = this.stageEl.querySelector('#btn-oven-pull');
    if (pullBtn) {
      pullBtn.classList.toggle('ring-3', inSweet);
      pullBtn.classList.toggle('ring-emerald-300', inSweet);
      pullBtn.classList.toggle('scale-[1.03]', inSweet);
      pullBtn.classList.toggle('animate-pulse', inSweet);
      pullBtn.textContent = inSweet ? '✨ 🧤 ¡SÁCALA YA!' : '🧤 Sacar (zona verde)';
    }

    if (inSweet) {
      this.setLiveHint('✨ ¡EN EL PUNTO PERFECTO! Pulsa 🧤 ¡SÁCALA YA!', 'emerald');
    } else if (tooHot) {
      this.setLiveHint('🔥 ¡Se pasó! Espera la siguiente pasada en modo 🕯️ Lento', 'rose');
    } else {
      this.setLiveHint('⏳ Espera la zona verde (64–86%) · usa 🕯️ Lento para precisión', 'amber');
    }
  }

  // ==========================================================
  // PANTALLA DE PLATILLO TERMINADO (Centrada y proporcionada en PC y móvil)
  // ==========================================================
  renderCompletion({ recipe, firstTime, portions, capped = false, capacity = 2, hasBackpack = false, rating, onDone }) {
    this.updateProgress(100, '¡Platillo listo con mucho amor!');
    this.stageEl.innerHTML = `
      <div class="w-full h-full flex items-end justify-center pb-1 sm:pb-3 pointer-events-none">
        <div class="cook-complete-grid glass-panel pointer-events-auto w-full max-w-2xl p-2.5 sm:p-4 border-amber-300/85 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center text-left shadow-2xl">
          <div class="sm:col-span-5 flex items-center gap-2.5 bg-black/35 rounded-xl p-2 border border-amber-300/35">
            <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-500/20 border border-amber-300/60 flex items-center justify-center text-2xl sm:text-3xl shrink-0">${recipe.emoji}</div>
            <div class="min-w-0">
              <div class="text-[10px] font-extrabold text-amber-300 leading-tight">${rating.stars} ${rating.title}</div>
              <h3 class="font-title text-sm sm:text-base font-bold text-amber-100 leading-tight truncate">¡${recipe.name} listo!</h3>
              <p class="text-[10px] text-pink-200 mt-0.5 leading-tight">
                <strong>+${portions} porciones</strong>${rating.bonusPortion && !capped ? ' (+1 Obra Maestra)' : ''}
              </p>
            </div>
          </div>

          <div class="sm:col-span-7 flex flex-col gap-1.5 min-w-0">
            ${
              capped
                ? `<div class="text-[10px] bg-rose-950/70 border border-rose-400/60 rounded-lg px-2 py-1 text-rose-100 leading-tight">
                    ${hasBackpack ? `🎒 Mochila llena (${capacity}/${capacity}).` : `🧺 Cesta llena (${capacity}/${capacity}). ¡Busca la 🎒 Mochila en Mapa 1 o 2!`}
                  </div>`
                : ''
            }
            ${
              firstTime
                ? `<div class="text-[10px] bg-amber-900/55 border border-amber-400/55 rounded-lg px-2 py-1 text-amber-100 leading-tight"><strong>✨ Mejora Permanente:</strong> ${recipe.upgrade}</div>`
                : ''
            }
            <div class="text-[10px] text-emerald-200/95 leading-tight line-clamp-2"><strong>En batalla:</strong> ${recipe.shortEffect || recipe.desc}</div>
            <button id="btn-cook-done" class="gold-btn px-4 py-1.5 text-xs w-full glow-pulse">✨ ¡Guardar en mi ${hasBackpack ? 'mochila' : 'cesta'}!</button>
          </div>
        </div>
      </div>
    `;
    this.stageEl.querySelector('#btn-cook-done').addEventListener('click', onDone);
  }
}
