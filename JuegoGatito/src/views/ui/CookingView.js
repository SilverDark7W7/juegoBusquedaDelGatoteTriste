import { LASANA_SEQUENCE } from '../../models/CookingModel.js';

function actionHintHtml(text, tone = 'amber') {
  const styles = {
    amber: 'bg-amber-500/20 border-amber-300/60 text-amber-100',
    emerald: 'bg-emerald-500/25 border-emerald-300/80 text-emerald-100',
    sky: 'bg-sky-500/20 border-sky-300/70 text-sky-100',
    rose: 'bg-rose-500/25 border-rose-300/75 text-rose-100',
  };
  return `<div id="cook-live-hint" class="w-full max-w-sm px-2.5 py-1 rounded-xl border text-[11px] font-bold text-center transition-all ${styles[tone] || styles.amber}">${text}</div>`;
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
      amber: 'bg-amber-500/20 border-amber-300/60 text-amber-100',
      emerald: 'bg-emerald-500/25 border-emerald-300/80 text-emerald-100',
      sky: 'bg-sky-500/20 border-sky-300/70 text-sky-100',
      rose: 'bg-rose-500/25 border-rose-300/75 text-rose-100',
    };
    el.className = `w-full max-w-sm px-2.5 py-1 rounded-xl border text-[11px] font-bold text-center transition-all ${styles[tone] || styles.amber}`;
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
        p.style.transform = `translate(${(Math.random() - 0.5) * 60}px, ${-25 - Math.random() * 35}px) scale(1.2)`;
        p.style.opacity = '0';
      });
      setTimeout(() => p.remove(), 520);
    }
  }

  syncHeader(snapshot) {
    this.subtitleEl.textContent = snapshot.subtitle;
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
          return `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border transition-all ${cls}">${done ? '✓' : n}</span>`;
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
  // 1. CHOCOLATE CON QUESO
  // ==========================================================
  renderChocolatePhase1(snapshot, { onAddBar, onPourMilk }) {
    this.syncHeader(snapshot);
    const { barsAdded, milkLevel } = snapshot.state;
    const barsLeft = barsAdded.filter((b) => !b).length;

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2.5">
        ${actionHintHtml(
          barsLeft > 0
            ? `👉 Toca las ${barsLeft} tabletas de chocolate y luego mantén pulsado 🥛 Verter`
            : '👉 ¡Ahora mantén pulsado (o toca varias veces) 🥛 Verter hasta 100%!',
          barsLeft > 0 ? 'amber' : 'emerald'
        )}
        <div class="flex items-center justify-center gap-3 sm:gap-4 w-full">
          <div class="flex flex-col items-center gap-1.5">
            <span class="text-[10px] font-bold text-amber-200 uppercase">1. Tabletas</span>
            <div class="flex gap-1.5">
              ${barsAdded
                .map(
                  (used, i) => `
                  <button data-bar="${i}" draggable="${!used}" ${used ? 'disabled' : ''} class="choc-bar-btn px-2.5 py-2 rounded-xl border-2 text-xl transition-transform ${
                    used
                      ? 'bg-emerald-950/35 border-emerald-400/50 opacity-45'
                      : 'bg-[#542815] border-amber-300 ring-2 ring-amber-300/60 hover:scale-110 active:scale-90 cursor-grab shadow animate-pulse'
                  }">${used ? '✓' : '🍫'}</button>`
                )
                .join('')}
            </div>
          </div>

          <div id="choc-pot-drop" class="relative w-32 sm:w-36 h-24 sm:h-28 rounded-b-[2rem] bg-[#2a1728] border-4 border-amber-600/80 overflow-hidden shadow-inner flex items-end justify-center transition-all">
            <div id="choc-liquid" class="w-full transition-all duration-150 relative" style="height:${Math.max(12, milkLevel * 0.82)}%; background:#f6ebd4;">
              <div class="absolute inset-x-0 top-0 h-2 bg-white/25 rounded-full"></div>
            </div>
            <span class="absolute top-1 text-lg opacity-80 pointer-events-none">♨️</span>
          </div>

          <div class="flex flex-col items-center gap-1.5">
            <span id="milk-pct-label" class="text-[10px] font-bold text-sky-200 uppercase">2. Leche ${Math.round(milkLevel)}%</span>
            <button id="btn-pour-milk" ${milkLevel >= 100 ? 'disabled' : ''} class="rose-btn px-3 py-2 text-xs flex flex-col items-center ${
              barsLeft === 0 && milkLevel < 100 ? 'ring-2 ring-emerald-300 animate-pulse' : ''
            }">
              <span class="text-xl leading-none">🥛</span>
              <span class="mt-0.5">${milkLevel >= 100 ? '✓ Lista' : 'Mantener'}</span>
            </button>
          </div>
        </div>
      </div>
    `;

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
      liq.style.height = `${Math.max(12, milkLevel * 0.82)}%`;
      liq.style.background = liquidColor;
    }
    const milkLabel = this.stageEl.querySelector('#milk-pct-label');
    if (milkLabel) milkLabel.textContent = `2. Leche ${Math.round(milkLevel)}%`;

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
        btn.textContent = '✓';
        btn.classList.remove('animate-pulse', 'ring-2', 'ring-amber-300/60');
        btn.classList.add('opacity-45');
      }
    });

    if (barsLeft > 0 && milkLevel < 100) {
      this.setLiveHint(`👉 Faltan ${barsLeft} tabletas de chocolate y llenar la leche (${Math.round(milkLevel)}%)`, 'amber');
    } else if (barsLeft > 0) {
      this.setLiveHint(`👉 ¡Leche lista! Ahora toca las ${barsLeft} tabletas de 🍫`, 'emerald');
    } else {
      this.setLiveHint(`👉 ¡Mantén pulsado 🥛 Mantener hasta llenar la leche (${Math.round(milkLevel)}%)!`, 'emerald');
    }
  }

  renderChocolatePhase2(snapshot, { onStokeFire, onWhisk }) {
    this.syncHeader(snapshot);
    let lastSide = 0;

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2">
        ${actionHintHtml('✨ ¡Fuego ideal! Mueve el dedo/mouse ⇄ sobre la olla o toca Batir', 'emerald')}
        <div class="w-full max-w-xs">
          <div class="flex justify-between text-[10px] font-bold mb-0.5">
            <span class="text-sky-300">Frío</span>
            <span class="text-emerald-300">✨ ZONA IDEAL (38–78°)</span>
            <span class="text-rose-400">Alto</span>
          </div>
          <div class="relative h-4 rounded-full bg-slate-900 border border-amber-400/50 overflow-hidden">
            <div class="absolute top-0 bottom-0 left-[38%] w-[40%] bg-emerald-400/35 border-x-2 border-emerald-300"></div>
            <div id="choc-heat-bar" class="h-full bg-gradient-to-r from-orange-500 to-amber-300 transition-all duration-75" style="width:${snapshot.state.heat}%"></div>
          </div>
        </div>

        <div id="molinillo-zone" class="relative w-52 h-28 rounded-full bg-[#4a2310] border-4 border-amber-500/80 flex flex-col items-center justify-center cursor-ew-resize overflow-hidden touch-none">
          <div id="choc-foam-ring" class="absolute inset-2 rounded-full border-4 border-amber-100/75 transition-opacity" style="opacity:${snapshot.state.foam / 100}"></div>
          <div id="molinillo-stick" class="text-4xl transition-transform pointer-events-none">🪵☕</div>
          <span class="text-[9px] font-bold text-amber-200/90 pointer-events-none">⇄ Desliza lado a lado</span>
          <span id="choc-foam-pct" class="absolute bottom-1 text-[10px] font-extrabold text-amber-100 bg-black/55 px-2 rounded-full">Espuma ${Math.round(snapshot.state.foam)}%</span>
        </div>

        <div class="flex flex-wrap items-center justify-center gap-2">
          <div class="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-amber-400/35">
            <button data-flame="low" class="choc-flame-btn pad-btn px-2 py-1 text-[10px] font-bold">❄️ Bajo</button>
            <button data-flame="medium" class="choc-flame-btn pad-btn px-2.5 py-1 text-[10px] font-bold border-emerald-300/80 text-emerald-200">✨ Ideal</button>
            <button data-flame="high" class="choc-flame-btn pad-btn px-2 py-1 text-[10px] font-bold">🔥 Alto</button>
          </div>
          <button id="btn-choc-whisk" class="rose-btn px-4 py-1.5 text-xs">🌀 Batir Molinillo</button>
        </div>
      </div>
    `;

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
        stick.style.transform = `translateX(${rel * 36}px) rotate(${rel * 38}deg) scale(1.08)`;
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

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2">
        ${actionHintHtml('✨ Mantén la barra en la zona verde y toca 🧀 Sumergir Queso', 'emerald')}
        <div class="w-full max-w-xs">
          <div class="flex justify-between text-[10px] font-bold mb-0.5">
            <span class="text-sky-300">Frío</span>
            <span class="text-emerald-300">✨ ZONA IDEAL (38–80°)</span>
            <span class="text-rose-400">Hervor</span>
          </div>
          <div class="relative h-4 rounded-full bg-slate-900 border border-amber-400/50 overflow-hidden">
            <div class="absolute top-0 bottom-0 left-[38%] w-[42%] bg-emerald-400/35 border-x-2 border-emerald-300"></div>
            <div id="choc-heat-bar" class="h-full bg-gradient-to-r from-orange-500 to-amber-300 transition-all duration-75" style="width:${heat}%"></div>
          </div>
        </div>

        <div class="flex gap-1.5">
          ${Array.from({ length: cheeseTarget })
            .map((_, idx) => {
              const done = idx < cheeseMelted;
              return `<button class="cheese-cube-btn px-2.5 py-1.5 rounded-xl border-2 text-xl transition-transform ${
                done
                  ? 'bg-emerald-950/35 border-emerald-400/50 opacity-35'
                  : 'bg-amber-500/25 border-amber-300 hover:scale-110 active:scale-90 cursor-pointer'
              }" ${done ? 'disabled' : ''}>${done ? '✓' : '🧀'}</button>`;
            })
            .join('')}
        </div>

        <div id="choc-cheese-pot" class="relative w-44 h-20 rounded-b-[2rem] bg-[#4a2310] border-4 border-amber-500/80 flex items-center justify-center gap-1 overflow-hidden">
          ${Array.from({ length: cheeseMelted })
            .map(() => '<span class="text-2xl animate-pulse">🧀</span>')
            .join('')}
          ${cheeseMelted === 0 ? '<span class="text-xs text-amber-200/75">Toca un cubito 🧀 arriba</span>' : ''}
        </div>

        <div class="flex flex-wrap items-center justify-center gap-2">
          <div class="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-amber-400/35">
            <button data-flame="low" class="choc-flame-btn pad-btn px-2 py-1 text-[10px] font-bold">❄️ Bajo</button>
            <button data-flame="medium" class="choc-flame-btn pad-btn px-2.5 py-1 text-[10px] font-bold border-emerald-300/80 text-emerald-200">✨ Ideal</button>
            <button data-flame="high" class="choc-flame-btn pad-btn px-2 py-1 text-[10px] font-bold">🔥 Alto</button>
          </div>
          <button id="btn-drop-cheese" class="rose-btn px-4 py-1.5 text-xs">🧀 Sumergir Queso (${cheeseMelted}/${cheeseTarget})</button>
        </div>
      </div>
    `;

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

  updateChocolateLive(snapshot, shakePot = false) {
    this.syncHeader(snapshot);
    const { heat, foam, flameLevel = 'medium' } = snapshot.state;
    const maxSweet = snapshot.phase === 3 ? 80 : 78;
    const isCold = heat < 38;
    const isHot = heat > maxSweet;
    const inSweet = !isCold && !isHot;

    const bar = this.stageEl.querySelector('#choc-heat-bar');
    if (bar) bar.style.width = `${heat}%`;

    const foamRing = this.stageEl.querySelector('#choc-foam-ring');
    const foamPct = this.stageEl.querySelector('#choc-foam-pct');
    if (foamRing) foamRing.style.opacity = `${foam / 100}`;
    if (foamPct) foamPct.textContent = `Espuma ${Math.round(foam)}%`;

    this.stageEl.querySelectorAll('.choc-flame-btn').forEach((btn) => {
      const selected = btn.dataset.flame === flameLevel;
      btn.classList.toggle('active', selected);
      btn.classList.toggle('ring-2', selected);
      btn.classList.toggle('ring-amber-200', selected);
    });

    const actionBtn =
      this.stageEl.querySelector('#btn-drop-cheese') || this.stageEl.querySelector('#btn-choc-whisk');

    if (actionBtn) {
      actionBtn.classList.toggle('ring-2', inSweet);
      actionBtn.classList.toggle('ring-emerald-300', inSweet);
    }

    if (isCold) {
      this.setLiveHint('❄️ Fuego bajo · Selecciona ✨ Ideal para mantenerlo estable', 'sky');
    } else if (isHot) {
      this.setLiveHint('🔥 Fuego alto · Cambia a ✨ Ideal para evitar que hierva', 'rose');
    } else if (snapshot.phase === 2) {
      this.setLiveHint('✨ ¡Fuego estable! Desliza ⇄ sobre la olla o toca 🌀 Batir', 'emerald');
    } else {
      this.setLiveHint('✨ ¡FUEGO ESTABLE! Toca los cubitos 🧀 para derretirlos', 'emerald');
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
  // 2. HUEVOS REVUELTOS
  // ==========================================================
  renderHuevosPhase1(snapshot, { onCrack, onRemoveShell }) {
    this.syncHeader(snapshot);
    const { cracked, shellPiece, sweetPos } = snapshot.state;

    this.stageEl.innerHTML = `
      <div class="w-full max-w-xs flex flex-col items-center gap-2.5">
        ${actionHintHtml(
          shellPiece
            ? '⚠️ ¡Cayó una cascarita! Toca el botón rojo para quitarla'
            : '👉 Pulsa 🥚 Cascar cuando la barrita blanca cruce la ZONA VERDE',
          shellPiece ? 'rose' : 'amber'
        )}

        <div class="relative w-44 h-24 rounded-b-full bg-slate-800/90 border-4 border-pink-300/60 flex items-center justify-center gap-1.5">
          ${Array.from({ length: cracked })
            .map(() => '<span class="text-3xl">🍳</span>')
            .join('')}
          ${
            shellPiece
              ? '<button id="btn-remove-shell" class="absolute -top-2 right-0 bg-rose-500 text-white text-xs font-extrabold px-2.5 py-1 rounded-full border-2 border-amber-200 animate-bounce cursor-pointer shadow">🪨 ¡Quitar cáscara!</button>'
              : ''
          }
          ${cracked === 0 ? '<span class="text-xs text-purple-200/75">Tazón listo</span>' : ''}
        </div>

        <div class="relative w-full h-5 bg-slate-900 rounded-full border border-amber-400/50 overflow-hidden">
          <div class="absolute top-0 bottom-0 left-[34%] w-[32%] bg-emerald-400/50 border-x-2 border-emerald-200"></div>
          <div id="egg-sweet-needle" class="absolute top-0 bottom-0 w-3.5 bg-white rounded-full shadow-[0_0_8px_#fff]" style="left:${sweetPos}%"></div>
        </div>

        <button id="btn-crack-egg" class="gold-btn px-6 py-2 text-xs sm:text-sm transition-transform ${
          shellPiece ? 'opacity-65' : ''
        }">
          ${shellPiece ? '🪨 Quitar cascarita' : `🥚 Cascar Huevito (${cracked}/3)`}
        </button>
      </div>
    `;

    this.stageEl.querySelector('#btn-crack-egg').addEventListener('click', onCrack);
    const shellBtn = this.stageEl.querySelector('#btn-remove-shell');
    if (shellBtn) shellBtn.addEventListener('click', onRemoveShell);
    this.updateHuevosPhase1Needle(sweetPos, shellPiece);
  }

  updateHuevosPhase1Needle(pos, hasShell = false) {
    const n = this.stageEl.querySelector('#egg-sweet-needle');
    if (n) n.style.left = `${pos}%`;
    if (hasShell) return;

    const inGreen = pos >= 34 && pos <= 66;
    const btn = this.stageEl.querySelector('#btn-crack-egg');
    if (btn && !btn.textContent.includes('cascarita')) {
      btn.classList.toggle('ring-4', inGreen);
      btn.classList.toggle('ring-emerald-300', inGreen);
      btn.classList.toggle('scale-105', inGreen);
      this.setLiveHint(
        inGreen
          ? '✨ ¡EN LA ZONA VERDE — TOCA 🥚 CASCAR AHORA!'
          : '⏱️ Espera a que la barrita entre a la zona verde…',
        inGreen ? 'emerald' : 'amber'
      );
    }
  }

  renderHuevosPhase2(snapshot, { onWhisk, onSeason }) {
    this.syncHeader(snapshot);
    const { whisk, salted, buttered } = snapshot.state;
    let lastSide = 0;

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2.5">
        ${actionHintHtml('👉 1. Bate hasta 100% (⇄ o botón) · 2. Agrega Sal y Mantequilla', 'amber')}
        <div id="egg-whisk-bowl" class="relative w-48 h-28 rounded-full border-4 border-amber-300/80 flex flex-col items-center justify-center cursor-ew-resize touch-none transition-colors"
             style="background: radial-gradient(circle, #ffe473 ${Math.max(25, whisk)}%, #f7b731 100%);">
          <span id="egg-fork" class="text-4xl transition-transform pointer-events-none">🍴</span>
          <span class="text-[9px] font-extrabold text-slate-900/80 pointer-events-none">⇄ Desliza o pulsa Batir</span>
          <span id="egg-whisk-pct" class="absolute bottom-1 text-[10px] font-extrabold text-slate-900 bg-white/85 px-2 rounded-full">Batido ${Math.round(whisk)}%</span>
        </div>

        <div class="flex flex-wrap justify-center gap-2">
          <button id="btn-egg-whisk" class="gold-btn px-3.5 py-1.5 text-xs ${whisk < 100 ? 'ring-2 ring-amber-200' : 'opacity-60'}">${whisk >= 100 ? '✅ Batido' : '🌀 Batir'}</button>
          <button id="btn-egg-salt" ${salted ? 'disabled' : ''} class="rose-btn px-3.5 py-1.5 text-xs ${!salted ? 'ring-2 ring-pink-200' : 'opacity-50'}">${salted ? '✅ Con Sal' : '🧂 Añadir Sal'}</button>
          <button id="btn-egg-butter" ${buttered ? 'disabled' : ''} class="pad-btn px-3.5 py-1.5 text-xs font-bold ${!buttered ? 'ring-2 ring-amber-300' : 'opacity-50'}">${buttered ? '✅ Mantequilla' : '🧈 Añadir Mantequilla'}</button>
        </div>
      </div>
    `;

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
    if (pct) pct.textContent = `Batido ${Math.round(whisk)}%`;

    const whiskBtn = this.stageEl.querySelector('#btn-egg-whisk');
    if (whiskBtn && whisk >= 100) {
      whiskBtn.textContent = '✅ Batido';
      whiskBtn.classList.remove('ring-2', 'ring-amber-200');
      whiskBtn.classList.add('opacity-55');
    }

    const saltBtn = this.stageEl.querySelector('#btn-egg-salt');
    if (saltBtn && salted) {
      saltBtn.disabled = true;
      saltBtn.textContent = '✅ Con Sal';
      saltBtn.classList.remove('ring-2', 'ring-pink-200');
      saltBtn.classList.add('opacity-50');
    }
    const butterBtn = this.stageEl.querySelector('#btn-egg-butter');
    if (butterBtn && buttered) {
      butterBtn.disabled = true;
      butterBtn.textContent = '✅ Mantequilla';
      butterBtn.classList.remove('ring-2', 'ring-amber-300');
      butterBtn.classList.add('opacity-50');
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

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2">
        ${actionHintHtml('👉 Espera a que cada bolita muestre 🥄 ¡YA! y tócala antes de que se queme', 'amber')}
        <div id="egg-skillet" class="relative w-60 h-32 rounded-[2.2rem] bg-slate-900 border-4 border-amber-400/75 shadow-inner overflow-hidden touch-none">
          ${panSpots
            .map((spot) => {
              return `<button data-spot="${spot.id}" class="pan-spot-btn absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-2 font-extrabold text-[10px] leading-tight flex flex-col items-center justify-center transition-all cursor-pointer"
                style="left:${spot.x}%; top:${spot.y}%;"></button>`;
            })
            .join('')}
        </div>

        <div class="flex items-center gap-2 w-full max-w-xs justify-between">
          <span class="text-[10px] font-bold text-amber-200">🔥 Sartén: <strong id="pan-heat-val">${Math.round(panHeat)}°</strong></span>
          <div class="flex gap-1">
            <button data-pan-mode="gentle" class="pan-mode-btn pad-btn px-2.5 py-1 text-[10px] font-bold border-emerald-300/80 text-emerald-200">✨ Suave</button>
            <button data-pan-mode="fast" class="pan-mode-btn pad-btn px-2.5 py-1 text-[10px] font-bold">🔥 Rápido</button>
          </div>
        </div>
        <div class="flex gap-3 text-[10px] text-purple-200/90">
          <span>⏳ Cocinando</span>
          <span class="text-emerald-300 font-bold">🥄 ¡Toca ya!</span>
          <span class="text-amber-300">✓ Lista</span>
        </div>
      </div>
    `;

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
      this.setLiveHint('🔥 ¡Toca YA las bolitas naranjas antes de que se quemen!', 'rose');
    } else if (readyCount > 0) {
      this.setLiveHint(`✨ ¡Hay ${readyCount} porción(es) listas! Tócalas con 🥄 ¡YA!`, 'emerald');
    } else {
      this.setLiveHint('⏳ Espera un segundito a que se doren y aparezca 🥄 ¡YA!', 'amber');
    }
  }

  // ==========================================================
  // 3. ATÚN CON TOMATE
  // ==========================================================
  renderAtunPhase1(snapshot, { onSliceTomato }) {
    this.syncHeader(snapshot);
    const slicedThisDrag = new Set();

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2">
        ${actionHintHtml('👉 Toca 2 veces cada tomate 🍅 (o desliza sobre ellos) para picarlos', 'amber')}
        <div id="cutting-board" class="w-full max-w-sm bg-[#59361e] border-4 border-amber-700/80 rounded-2xl p-3 flex flex-col items-center gap-2 touch-none">
          <div class="grid grid-cols-4 gap-2.5 w-full">
            ${snapshot.state.tomatoes
              .map((t) => {
                const icon = t.cuts === 0 ? '🍅' : t.cuts === 1 ? '🔪🍅' : '✅';
                const dots = t.cuts === 0 ? '○○' : t.cuts === 1 ? '●○' : '●●';
                return `<button data-tom="${t.id}" ${t.cuts >= 2 ? 'disabled' : ''} class="tom-slice-btn flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all ${
                  t.cuts >= 2
                    ? 'bg-emerald-950/45 border-emerald-400/60 opacity-55'
                    : 'bg-amber-950/60 border-amber-300 ring-1 ring-amber-200/50 hover:scale-105 active:scale-90 cursor-pointer'
                }">
                  <span class="text-3xl pointer-events-none">${icon}</span>
                  <span class="text-[10px] font-extrabold text-amber-200 pointer-events-none">${dots}</span>
                </button>`;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;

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

    this.stageEl.innerHTML = `
      <div class="w-full max-w-xs flex flex-col items-center gap-2.5">
        ${actionHintHtml(
          lidOpen < 100
            ? '👉 Toca varias veces 💍 Tirar de la anilla para abrir la lata'
            : '👉 ¡Lata abierta! Toca los 4 lomos de 🐟 para desmenuzarlos',
          lidOpen < 100 ? 'amber' : 'emerald'
        )}
        ${
          lidOpen < 100
            ? `
          <div class="w-48 h-24 rounded-2xl bg-slate-700 border-4 border-slate-300/80 flex flex-col items-center justify-center relative overflow-hidden">
            <div class="absolute inset-y-0 left-0 bg-emerald-600/65 transition-all" style="width:${lidOpen}%"></div>
            <span class="relative z-10 text-3xl">🥫</span>
            <span class="relative z-10 text-[11px] font-extrabold text-white">Abierta ${Math.round(lidOpen)}%</span>
          </div>
          <input id="can-pull-slider" type="range" min="0" max="100" value="${Math.round(lidOpen)}" class="w-48 accent-amber-400 cursor-ew-resize" aria-label="Desliza para abrir la lata" />
          <button id="btn-pull-can" class="gold-btn px-5 py-1.5 text-xs sm:text-sm ring-2 ring-amber-200 animate-pulse">💍 Tirar o deslizar la anilla</button>
        `
            : `
          <div class="grid grid-cols-4 gap-2">
            ${flaked
              .map(
                (done, i) => `
              <button data-flake="${i}" ${done ? 'disabled' : ''} class="flake-btn p-2.5 rounded-xl border-2 text-2xl transition-all ${
                done
                  ? 'bg-emerald-950/45 border-emerald-400/60 opacity-45'
                  : 'bg-rose-950/60 border-pink-300 ring-2 ring-pink-300/60 hover:scale-110 cursor-pointer animate-pulse'
              }">${done ? '✅' : '🐟'}</button>`
              )
              .join('')}
          </div>
        `
        }
      </div>
    `;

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

    this.stageEl.innerHTML = `
      <div class="w-full max-w-xs flex flex-col items-center gap-2.5">
        ${actionHintHtml(
          readyToSeason
            ? '✨ ¡Listo el salteado! Toca el botón para el toque final'
            : `👉 Pulsa 🥄 Saltear cuando la barrita cruce la ZONA VERDE (${sauteHits}/3)`,
          readyToSeason ? 'emerald' : 'amber'
        )}
        <div id="atun-skillet" class="text-4xl transition-transform">🐟🍅🍳</div>
        ${
          !readyToSeason
            ? `
          <div class="relative w-full h-5 bg-slate-900 rounded-full border border-amber-400/50 overflow-hidden">
            <div class="absolute top-0 bottom-0 left-[34%] w-[32%] bg-emerald-400/50 border-x-2 border-emerald-200"></div>
            <div id="atun-needle" class="absolute top-0 bottom-0 w-3.5 bg-white rounded-full shadow-[0_0_8px_#fff]" style="left:${mixPos}%"></div>
          </div>
          <button id="btn-atun-saute" class="gold-btn px-5 py-2 text-xs sm:text-sm transition-transform">🥄 Saltear (${sauteHits}/3)</button>
        `
            : `
          <button id="btn-atun-season" class="rose-btn px-5 py-2 text-sm ring-2 ring-emerald-300 animate-bounce">🌿🍋 Espolvorear Orégano y Limón</button>
        `
        }
      </div>
    `;

    const sauteBtn = this.stageEl.querySelector('#btn-atun-saute');
    if (sauteBtn) {
      sauteBtn.addEventListener('click', () => {
        const sk = this.stageEl.querySelector('#atun-skillet');
        if (sk) {
          sk.style.transform = 'translateY(-10px) rotate(-8deg)';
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

    const inGreen = pos >= 34 && pos <= 66;
    const btn = this.stageEl.querySelector('#btn-atun-saute');
    if (btn) {
      btn.classList.toggle('ring-4', inGreen);
      btn.classList.toggle('ring-emerald-300', inGreen);
      btn.classList.toggle('scale-105', inGreen);
      this.setLiveHint(
        inGreen
          ? '✨ ¡EN LA ZONA VERDE — TOCA 🥄 SALTEAR AHORA!'
          : '⏱️ Espera a que la barrita blanca cruce el centro verde…',
        inGreen ? 'emerald' : 'amber'
      );
    }
  }

  // ==========================================================
  // 4. LASAÑA CASERA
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

    const btnState = (key) =>
      expected?.key === key
        ? 'ring-4 ring-emerald-300 scale-105 animate-pulse'
        : 'opacity-40';

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2">
        ${actionHintHtml(
          expected
            ? expected.mode === 'tap'
              ? `👉 Toca el botón resaltado: ${expected.label}`
              : `👉 ${expected.label}: toca el botón resaltado o desliza ⇄ en el molde`
            : '✅ ¡Capas completas!',
          'emerald'
        )}

        <div id="lasana-dish" class="relative w-56 h-24 bg-slate-900/85 border-2 border-amber-400/75 rounded-xl flex flex-col-reverse p-1.5 gap-0.5 overflow-hidden touch-none ${
          expected?.mode === 'spread' ? 'cursor-ew-resize ring-2 ring-pink-400/70' : ''
        }">
          ${layers.map((k) => `<div class="w-full h-2.5 rounded ${layerColors[k]}"></div>`).join('')}
          ${
            expected?.mode === 'spread'
              ? `<div class="absolute inset-x-1.5 top-1.5 h-3.5 bg-black/60 rounded-full overflow-hidden border border-white/25">
                  <div id="las-spread-bar" class="h-full ${layerColors[expected.key]} transition-all duration-75" style="width:${spreadPct}%"></div>
                </div>
                <span class="absolute top-6 inset-x-0 text-center text-[9px] font-bold text-pink-100 pointer-events-none">⇄ Desliza aquí para esparcir</span>`
              : ''
          }
        </div>

        <div class="flex gap-2">
          <button data-ing="pasta" class="las-act-btn gold-btn px-3 py-1.5 text-xs transition-all ${btnState('pasta')}">${expected?.key === 'pasta' ? '👉 ' : ''}🟨 Pasta</button>
          <button data-ing="salsa" class="las-act-btn rose-btn px-3 py-1.5 text-xs transition-all ${btnState('salsa')}">${expected?.key === 'salsa' ? '👉 ' : ''}🍅 Boloñesa</button>
          <button data-ing="bechamel" class="las-act-btn pad-btn px-3 py-1.5 text-xs font-bold transition-all ${btnState('bechamel')}">${expected?.key === 'bechamel' ? '👉 ' : ''}🥛 Bechamel</button>
        </div>
      </div>
    `;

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

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2.5">
        ${actionHintHtml('👉 Desliza ⇅ arriba y abajo sobre el rallador (o toca el botón Rallar)', 'amber')}
        <div id="grater-zone" class="relative w-48 h-28 rounded-2xl bg-gradient-to-b from-slate-400/35 to-slate-700/60 border-2 border-amber-300/80 flex flex-col items-center justify-center cursor-ns-resize touch-none overflow-hidden">
          <div id="cheese-block" class="text-4xl transition-transform pointer-events-none">🧀</div>
          <span class="text-[9px] font-bold text-amber-200 pointer-events-none">⇅ Desliza arriba/abajo</span>
          <div class="text-[10px] font-extrabold text-amber-100 bg-black/55 px-2 py-0.5 rounded-full mt-1">
            Queso rallado: <span id="grate-pct">${Math.round(snapshot.state.grated)}%</span>
          </div>
        </div>
        <button id="btn-grate-tap" class="gold-btn px-5 py-1.5 text-xs ring-2 ring-amber-200">🧀 Rallar Queso</button>
      </div>
    `;

    const animateCheese = () => {
      const blk = this.stageEl.querySelector('#cheese-block');
      if (blk) {
        blk.style.transform = `translateY(${(Math.random() - 0.5) * 18}px) scale(1.08)`;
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
        blk.style.transform = `translateY(${rel * 34}px) scale(1.08)`;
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
    const { bake, ovenHigh } = snapshot.state;

    this.stageEl.innerHTML = `
      <div class="w-full max-w-xs flex flex-col items-center gap-2">
        ${actionHintHtml('⏳ Espera a que la barra llegue a la zona dorada y pulsa 🧤 ¡Sacar!', 'amber')}
        <div id="oven-window" class="relative w-52 h-24 rounded-2xl border-4 border-amber-500/75 bg-gradient-to-b from-orange-950/90 to-amber-900/70 flex flex-col items-center justify-end p-2 overflow-hidden">
          <div id="oven-lasana-top" class="w-40 h-9 rounded-lg border-2 border-amber-200/70 flex items-center justify-center text-xs font-extrabold text-slate-900 transition-colors"
               style="background:${this.getBakeColor(bake)}">
            Horneando...
          </div>
        </div>

        <div class="relative w-full h-5 bg-slate-900 rounded-full border border-amber-400/50 overflow-hidden">
          <div class="absolute top-0 bottom-0 left-[62%] w-[24%] bg-emerald-400/55 border-x-2 border-emerald-200"></div>
          <div id="oven-bake-bar" class="h-full bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 transition-all duration-75" style="width:${bake}%"></div>
        </div>

        <div class="flex gap-2">
          <button id="btn-oven-flame" class="rose-btn px-3 py-1.5 text-xs">${ovenHigh ? '🔥 Rápido' : '🕯️ Lento (preciso)'}</button>
          <button id="btn-oven-pull" class="gold-btn px-4 py-1.5 text-xs sm:text-sm transition-transform">🧤 ¡Sacar Gratinada!</button>
        </div>
      </div>
    `;

    this.stageEl.querySelector('#btn-oven-flame').addEventListener('click', onToggleFlame);
    this.stageEl.querySelector('#btn-oven-pull').addEventListener('click', onPullOven);
    this.updateLasanaOvenLive(snapshot);
  }

  getBakeColor(bake) {
    if (bake < 45) return '#fff3c4';
    if (bake < 62) return '#f6c86e';
    if (bake <= 86) return '#e5922b';
    return '#6e2c14';
  }

  updateLasanaOvenLive(snapshot) {
    this.syncHeader(snapshot);
    const { bake, ovenHigh } = snapshot.state;
    const inSweet = bake >= 62 && bake <= 86;
    const tooHot = bake > 86;

    const bar = this.stageEl.querySelector('#oven-bake-bar');
    if (bar) bar.style.width = `${bake}%`;

    const top = this.stageEl.querySelector('#oven-lasana-top');
    if (top) {
      top.style.background = this.getBakeColor(bake);
      top.textContent = inSweet
        ? '✨ ¡DORADO PERFECTO!'
        : tooHot
          ? '🔥 ¡Se pasó! Reintentando...'
          : `Horneando (${Math.round(bake)}%)`;
    }

    const flameBtn = this.stageEl.querySelector('#btn-oven-flame');
    if (flameBtn) flameBtn.textContent = ovenHigh ? '🔥 Rápido' : '🕯️ Lento';

    const pullBtn = this.stageEl.querySelector('#btn-oven-pull');
    if (pullBtn) {
      pullBtn.classList.toggle('ring-4', inSweet);
      pullBtn.classList.toggle('ring-emerald-300', inSweet);
      pullBtn.classList.toggle('scale-105', inSweet);
      pullBtn.classList.toggle('animate-pulse', inSweet);
      pullBtn.textContent = inSweet ? '✨ 🧤 ¡SÁCALA AHORA!' : '🧤 Sacar (espera zona verde)';
    }

    if (inSweet) {
      this.setLiveHint('✨ ¡EN EL PUNTO PERFECTO! Pulsa 🧤 ¡SÁCALA AHORA!', 'emerald');
    } else if (tooHot) {
      this.setLiveHint('🔥 ¡Ups, se pasó un poquito! Espera a la siguiente pasada', 'rose');
    } else {
      this.setLiveHint('⏳ Espera a que la barra llegue a la zona verde (usa 🕯️ Lento si va rápido)', 'amber');
    }
  }

  // ==========================================================
  // PANTALLA DE PLATILLO TERMINADO
  // ==========================================================
  renderCompletion({ recipe, firstTime, portions, capped = false, capacity = 2, hasBackpack = false, rating, onDone }) {
    this.updateProgress(100, '¡Platillo listo con mucho amor!');
    this.stageEl.innerHTML = `
      <div class="flex flex-col items-center gap-1.5">
        <div class="text-4xl">${recipe.emoji}✨</div>
        <div class="text-sm font-extrabold text-amber-300">${rating.stars} ${rating.title}</div>
        <h3 class="font-title text-lg sm:text-xl font-bold text-amber-100">¡${recipe.name} listo!</h3>
        <p class="text-xs text-pink-200">
          Guardaste <strong>+${portions} porciones</strong>${rating.bonusPortion && !capped ? ' (¡+1 extra por Obra Maestra!)' : ''}.
        </p>
        ${
          capped
            ? `<div class="text-[11px] bg-rose-950/65 border border-rose-400/60 rounded-xl p-1.5 text-rose-100">
                ${hasBackpack ? `🎒 Tu mochila está llena (${capacity}/${capacity}).` : `🧺 Sin mochila solo puedes llevar ${capacity} comidas. ¡Busca la 🎒 Mochila en el Mapa 1 o 2 para llevar hasta 10!`}
              </div>`
            : ''
        }
        ${
          firstTime
            ? `<div class="text-[11px] bg-amber-900/50 border border-amber-400/50 rounded-xl p-2 text-amber-100"><strong>Mejora Permanente:</strong> ${recipe.upgrade}</div>`
            : ''
        }
        <div class="text-[10px] text-emerald-200/90">Efecto en batalla: <strong>${recipe.desc}</strong></div>
        <button id="btn-cook-done" class="gold-btn px-6 py-2 text-xs sm:text-sm mt-1">¡Guardar en mi ${hasBackpack ? 'mochila' : 'cesta'}!</button>
      </div>
    `;
    this.stageEl.querySelector('#btn-cook-done').addEventListener('click', onDone);
  }
}
