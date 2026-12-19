import { LASANA_SEQUENCE } from '../../models/CookingModel.js';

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

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2.5">
        <div class="flex items-center justify-center gap-3 sm:gap-4 w-full">
          <div class="flex flex-col items-center gap-1.5">
            <span class="text-[10px] font-bold text-amber-200 uppercase">Tabletas</span>
            <div class="flex gap-1.5">
              ${barsAdded
                .map(
                  (used, i) => `
                  <button data-bar="${i}" ${used ? 'disabled' : ''} class="choc-bar-btn px-2.5 py-2 rounded-xl border text-xl transition-transform ${
                    used
                      ? 'bg-black/25 border-amber-900/40 opacity-30'
                      : 'bg-[#542815] border-amber-400/70 hover:scale-110 active:scale-90 cursor-pointer shadow'
                  }">🍫</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="relative w-32 sm:w-36 h-24 sm:h-28 rounded-b-[2rem] bg-[#2a1728] border-4 border-amber-600/80 overflow-hidden shadow-inner flex items-end justify-center">
            <div id="choc-liquid" class="w-full transition-all duration-150 relative" style="height:${Math.max(12, milkLevel * 0.82)}%; background:#f6ebd4;">
              <div class="absolute inset-x-0 top-0 h-2 bg-white/25 rounded-full"></div>
            </div>
            <span class="absolute top-1 text-lg opacity-80 pointer-events-none">♨️</span>
          </div>

          <div class="flex flex-col items-center gap-1.5">
            <span id="milk-pct-label" class="text-[10px] font-bold text-sky-200 uppercase">Leche ${Math.round(milkLevel)}%</span>
            <button id="btn-pour-milk" ${milkLevel >= 100 ? 'disabled' : ''} class="rose-btn px-3 py-2 text-xs flex flex-col items-center">
              <span class="text-xl leading-none">🥛</span>
              <span class="mt-0.5">Verter</span>
            </button>
          </div>
        </div>
        <p class="text-[11px] text-purple-200/85">Toca las 3 tabletas y mantén pulsado <strong>Verter</strong> para llenar la olla.</p>
      </div>
    `;

    this.stageEl.querySelectorAll('.choc-bar-btn').forEach((btn) => {
      btn.addEventListener('click', () => onAddBar(Number(btn.dataset.bar)));
    });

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
      }, 150);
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
    const liquidColor =
      barsCount === 0 ? '#f6ebd4' : barsCount === 1 ? '#b8835a' : barsCount === 2 ? '#7c4523' : '#4a2310';

    const liq = this.stageEl.querySelector('#choc-liquid');
    if (liq) {
      liq.style.height = `${Math.max(12, milkLevel * 0.82)}%`;
      liq.style.background = liquidColor;
    }
    const milkLabel = this.stageEl.querySelector('#milk-pct-label');
    if (milkLabel) milkLabel.textContent = `Leche ${Math.round(milkLevel)}%`;

    const pourBtn = this.stageEl.querySelector('#btn-pour-milk');
    if (pourBtn && milkLevel >= 100) pourBtn.disabled = true;

    barsAdded.forEach((used, idx) => {
      const btn = this.stageEl.querySelector(`[data-bar="${idx}"]`);
      if (btn && used) {
        btn.disabled = true;
        btn.classList.add('opacity-30');
      }
    });
  }

  renderChocolatePhase2(snapshot, { onStokeFire, onWhisk }) {
    this.syncHeader(snapshot);
    let lastSide = 0;

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2">
        <div class="w-full max-w-xs">
          <div class="flex justify-between text-[10px] font-bold mb-0.5">
            <span class="text-sky-300">Frío</span>
            <span class="text-amber-300">✨ Llama Ideal (38–78°)</span>
            <span class="text-rose-400">Muy Alto</span>
          </div>
          <div class="relative h-4 rounded-full bg-slate-900 border border-amber-400/50 overflow-hidden">
            <div class="absolute top-0 bottom-0 left-[38%] w-[40%] bg-amber-400/35 border-x border-amber-300"></div>
            <div id="choc-heat-bar" class="h-full bg-gradient-to-r from-orange-500 to-amber-300 transition-all duration-75" style="width:${snapshot.state.heat}%"></div>
          </div>
        </div>

        <div id="molinillo-zone" class="relative w-48 h-28 rounded-full bg-[#4a2310] border-4 border-amber-500/80 flex items-center justify-center cursor-ew-resize overflow-hidden touch-none">
          <div id="choc-foam-ring" class="absolute inset-2 rounded-full border-4 border-amber-100/70 transition-opacity" style="opacity:${snapshot.state.foam / 100}"></div>
          <div id="molinillo-stick" class="text-4xl transition-transform pointer-events-none">🪵☕</div>
          <span id="choc-foam-pct" class="absolute bottom-1 text-[10px] font-extrabold text-amber-100 bg-black/45 px-2 rounded-full">Espuma ${Math.round(snapshot.state.foam)}%</span>
        </div>

        <div class="flex gap-2">
          <button id="btn-choc-heat" class="gold-btn px-3.5 py-1.5 text-xs">🔥 Avivar Llama</button>
          <button id="btn-choc-whisk" class="rose-btn px-3.5 py-1.5 text-xs">🌀 Batir Molinillo</button>
        </div>
      </div>
    `;

    this.stageEl.querySelector('#btn-choc-heat').addEventListener('click', onStokeFire);
    this.stageEl.querySelector('#btn-choc-whisk').addEventListener('click', () => {
      this.animateMolinillo();
      onWhisk();
    });

    const zone = this.stageEl.querySelector('#molinillo-zone');
    const handleMove = (clientX) => {
      const rect = zone.getBoundingClientRect();
      const side = clientX < rect.left + rect.width / 2 ? -1 : 1;
      if (side !== lastSide) {
        lastSide = side;
        this.animateMolinillo();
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
        <div class="w-full max-w-xs">
          <div class="flex justify-between text-[10px] font-bold mb-0.5">
            <span class="text-sky-300">Tibio</span>
            <span class="text-amber-300">✨ Punto Queso (38–80°)</span>
            <span class="text-rose-400">Hervor</span>
          </div>
          <div class="relative h-4 rounded-full bg-slate-900 border border-amber-400/50 overflow-hidden">
            <div class="absolute top-0 bottom-0 left-[38%] w-[42%] bg-amber-400/35 border-x border-amber-300"></div>
            <div id="choc-heat-bar" class="h-full bg-gradient-to-r from-orange-500 to-amber-300 transition-all duration-75" style="width:${heat}%"></div>
          </div>
        </div>

        <div id="choc-cheese-pot" class="relative w-44 h-24 rounded-b-[2rem] bg-[#4a2310] border-4 border-amber-500/80 flex items-center justify-center gap-1 overflow-hidden">
          ${Array.from({ length: cheeseMelted })
            .map(() => '<span class="text-2xl animate-pulse">🧀</span>')
            .join('')}
          ${cheeseMelted === 0 ? '<span class="text-xs text-amber-200/75">¡Listo para el queso!</span>' : ''}
        </div>

        <div class="flex gap-2">
          <button id="btn-choc-heat" class="gold-btn px-3.5 py-1.5 text-xs">🔥 Avivar Llama</button>
          <button id="btn-drop-cheese" class="rose-btn px-4 py-1.5 text-xs">🧀 Sumergir Queso (${cheeseMelted}/${cheeseTarget})</button>
        </div>
      </div>
    `;

    this.stageEl.querySelector('#btn-choc-heat').addEventListener('click', onStokeFire);
    this.stageEl.querySelector('#btn-drop-cheese').addEventListener('click', onDropCheese);
  }

  updateChocolateLive(snapshot, shakePot = false) {
    this.syncHeader(snapshot);
    const bar = this.stageEl.querySelector('#choc-heat-bar');
    if (bar) bar.style.width = `${snapshot.state.heat}%`;

    const foamRing = this.stageEl.querySelector('#choc-foam-ring');
    const foamPct = this.stageEl.querySelector('#choc-foam-pct');
    if (foamRing) foamRing.style.opacity = `${snapshot.state.foam / 100}`;
    if (foamPct) foamPct.textContent = `Espuma ${Math.round(snapshot.state.foam)}%`;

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
        <div class="relative w-44 h-24 rounded-b-full bg-slate-800/90 border-4 border-pink-300/60 flex items-center justify-center gap-1.5">
          ${Array.from({ length: cracked })
            .map(() => '<span class="text-3xl">🍳</span>')
            .join('')}
          ${
            shellPiece
              ? '<button id="btn-remove-shell" class="absolute -top-2 right-2 bg-amber-100 text-slate-900 text-xs font-extrabold px-2 py-1 rounded-full border-2 border-rose-500 animate-bounce cursor-pointer">🪨 ¡Quitar cascarita!</button>'
              : ''
          }
          ${cracked === 0 ? '<span class="text-xs text-purple-200/75">Tazón listo</span>' : ''}
        </div>

        <div class="relative w-full h-5 bg-slate-900 rounded-full border border-amber-400/50 overflow-hidden">
          <div class="absolute top-0 bottom-0 left-[34%] w-[32%] bg-emerald-400/45 border-x-2 border-emerald-300"></div>
          <div id="egg-sweet-needle" class="absolute top-0 bottom-0 w-3 bg-amber-200 rounded-full shadow" style="left:${sweetPos}%"></div>
        </div>

        <button id="btn-crack-egg" class="gold-btn px-6 py-2 text-xs sm:text-sm">
          ${shellPiece ? '🪨 Quitar cascarita primero' : `🥚 Cascar Huevito (${cracked}/3)`}
        </button>
      </div>
    `;

    this.stageEl.querySelector('#btn-crack-egg').addEventListener('click', onCrack);
    const shellBtn = this.stageEl.querySelector('#btn-remove-shell');
    if (shellBtn) shellBtn.addEventListener('click', onRemoveShell);
  }

  updateHuevosPhase1Needle(pos) {
    const n = this.stageEl.querySelector('#egg-sweet-needle');
    if (n) n.style.left = `${pos}%`;
  }

  renderHuevosPhase2(snapshot, { onWhisk, onSeason }) {
    this.syncHeader(snapshot);
    const { whisk, salted, buttered } = snapshot.state;
    let lastSide = 0;

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2.5">
        <div id="egg-whisk-bowl" class="relative w-44 h-28 rounded-full border-4 border-amber-300/75 flex items-center justify-center cursor-ew-resize touch-none transition-colors"
             style="background: radial-gradient(circle, #ffe473 ${Math.max(25, whisk)}%, #f7b731 100%);">
          <span id="egg-fork" class="text-4xl transition-transform pointer-events-none">🍴</span>
          <span id="egg-whisk-pct" class="absolute bottom-1 text-[10px] font-extrabold text-slate-900 bg-white/80 px-2 rounded-full">Batido ${Math.round(whisk)}%</span>
        </div>

        <div class="flex flex-wrap justify-center gap-2">
          <button id="btn-egg-whisk" class="gold-btn px-3 py-1.5 text-xs">🌀 Batir</button>
          <button id="btn-egg-salt" ${salted ? 'disabled' : ''} class="rose-btn px-3 py-1.5 text-xs">${salted ? '✅ Con Sal' : '🧂 Pizca de Sal'}</button>
          <button id="btn-egg-butter" ${buttered ? 'disabled' : ''} class="pad-btn px-3 py-1.5 text-xs font-bold">${buttered ? '✅ Mantequilla' : '🧈 Mantequilla'}</button>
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

    const saltBtn = this.stageEl.querySelector('#btn-egg-salt');
    if (saltBtn && salted) {
      saltBtn.disabled = true;
      saltBtn.textContent = '✅ Con Sal';
    }
    const butterBtn = this.stageEl.querySelector('#btn-egg-butter');
    if (butterBtn && buttered) {
      butterBtn.disabled = true;
      butterBtn.textContent = '✅ Mantequilla';
    }
  }

  renderHuevosPhase3(snapshot, { onFoldSpot, onStokePan }) {
    this.syncHeader(snapshot);
    const { panSpots, panHeat } = snapshot.state;

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2">
        <div id="egg-skillet" class="relative w-56 h-32 rounded-[2.2rem] bg-slate-900 border-4 border-amber-400/75 shadow-inner overflow-hidden touch-none">
          ${panSpots
            .map((spot) => {
              const bg = spot.folded
                ? '#ffd966'
                : spot.cook > 100
                  ? '#9c4a1a'
                  : spot.cook >= 55
                    ? '#ffc83d'
                    : '#fff3b0';
              const ring = spot.folded
                ? 'border-emerald-300 opacity-85'
                : spot.cook >= 55
                  ? 'border-white animate-pulse scale-110'
                  : 'border-amber-200/40';
              return `<button data-spot="${spot.id}" class="pan-spot-btn absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border-2 font-bold text-xs flex items-center justify-center transition-all cursor-pointer"
                style="left:${spot.x}%; top:${spot.y}%; background:${bg}; color:#2a1700;">
                ${spot.folded ? '✨' : spot.cook >= 55 ? '🥄' : '…'}
              </button>`;
            })
            .join('')}
        </div>

        <div class="flex items-center gap-2 w-full max-w-xs justify-between">
          <span class="text-[10px] font-bold text-amber-200">🔥 Sartén: <strong id="pan-heat-val">${Math.round(panHeat)}°</strong></span>
          <button id="btn-pan-heat" class="gold-btn px-3 py-1 text-xs">🔥 Subir Fuego</button>
        </div>
        <p class="text-[10px] text-pink-200/90">Toca o desliza sobre cada burbuja con <strong>🥄</strong> cuando esté dorada para doblarla esponjosa.</p>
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

    this.stageEl.querySelector('#btn-pan-heat').addEventListener('click', onStokePan);
  }

  updateHuevosPhase3Spots(snapshot) {
    this.syncHeader(snapshot);
    const heatEl = this.stageEl.querySelector('#pan-heat-val');
    if (heatEl) heatEl.textContent = `${Math.round(snapshot.state.panHeat)}°`;

    snapshot.state.panSpots.forEach((spot) => {
      const btn = this.stageEl.querySelector(`[data-spot="${spot.id}"]`);
      if (!btn) return;
      const bg = spot.folded
        ? '#ffd966'
        : spot.cook > 100
          ? '#9c4a1a'
          : spot.cook >= 55
            ? '#ffc83d'
            : '#fff3b0';
      btn.style.background = bg;
      btn.textContent = spot.folded ? '✨' : spot.cook >= 55 ? '🥄' : '…';
      btn.classList.toggle('animate-pulse', !spot.folded && spot.cook >= 55);
    });
  }

  // ==========================================================
  // 3. ATÚN CON TOMATE
  // ==========================================================
  renderAtunPhase1(snapshot, { onSliceTomato }) {
    this.syncHeader(snapshot);
    const slicedThisDrag = new Set();

    this.stageEl.innerHTML = `
      <div id="cutting-board" class="w-full max-w-sm bg-[#59361e] border-4 border-amber-700/80 rounded-2xl p-3 flex flex-col items-center gap-2 touch-none">
        <div class="grid grid-cols-4 gap-2.5 w-full">
          ${snapshot.state.tomatoes
            .map((t) => {
              const icon = t.cuts === 0 ? '🍅' : t.cuts === 1 ? '🔪🍅' : '✨';
              const hint = t.cuts === 0 ? '2 cortes' : t.cuts === 1 ? '1 corte' : 'Picado';
              return `<button data-tom="${t.id}" ${t.cuts >= 2 ? 'disabled' : ''} class="tom-slice-btn flex flex-col items-center justify-center p-2 rounded-xl border-2 border-dashed transition-all ${
                t.cuts >= 2
                  ? 'bg-emerald-950/40 border-emerald-400/50 opacity-50'
                  : 'bg-amber-950/55 border-amber-300/70 hover:scale-105 cursor-crosshair'
              }">
                <span class="text-3xl pointer-events-none">${icon}</span>
                <span class="text-[9px] font-bold text-amber-200 pointer-events-none">${hint}</span>
              </button>`;
            })
            .join('')}
        </div>
        <p class="text-[10px] text-amber-100/90">🔪 Desliza el dedo/mouse sobre cada tomate (o tócalo 2 veces) para picarlo en cubitos.</p>
      </div>
    `;

    const board = this.stageEl.querySelector('#cutting-board');
    let pointerDown = false;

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
        if (!slicedThisDrag.has(Number(btn.dataset.tom))) {
          onSliceTomato(Number(btn.dataset.tom));
        }
      });
    });

    board.addEventListener('mousedown', () => {
      pointerDown = true;
      slicedThisDrag.clear();
    });
    window.addEventListener('mouseup', () => {
      pointerDown = false;
      slicedThisDrag.clear();
    });
    board.addEventListener('mousemove', (e) => {
      if (!pointerDown) return;
      trySliceEl(document.elementFromPoint(e.clientX, e.clientY));
    });
    board.addEventListener(
      'touchstart',
      () => {
        slicedThisDrag.clear();
      },
      { passive: true }
    );
    board.addEventListener(
      'touchmove',
      (e) => {
        const t = e.touches[0];
        if (t) trySliceEl(document.elementFromPoint(t.clientX, t.clientY));
      },
      { passive: true }
    );
  }

  renderAtunPhase2(snapshot, { onPullCan, onFlakeTuna }) {
    this.syncHeader(snapshot);
    const { lidOpen, flaked } = snapshot.state;

    this.stageEl.innerHTML = `
      <div class="w-full max-w-xs flex flex-col items-center gap-2.5">
        ${
          lidOpen < 100
            ? `
          <div class="w-44 h-24 rounded-2xl bg-slate-700 border-4 border-slate-300/80 flex flex-col items-center justify-center relative overflow-hidden">
            <div class="absolute inset-y-0 left-0 bg-sky-950/90 transition-all" style="width:${lidOpen}%"></div>
            <span class="relative z-10 text-3xl">🥫</span>
            <span class="relative z-10 text-[10px] font-bold text-amber-200">Tapa abierta ${Math.round(lidOpen)}%</span>
          </div>
          <button id="btn-pull-can" class="gold-btn px-5 py-2 text-xs sm:text-sm">💍 Tirar de la anilla</button>
        `
            : `
          <div class="text-xs font-bold text-emerald-300">✅ ¡Lata abierta! Desmenuza los 4 lomos de atún:</div>
          <div class="grid grid-cols-4 gap-2">
            ${flaked
              .map(
                (done, i) => `
              <button data-flake="${i}" ${done ? 'disabled' : ''} class="flake-btn p-2.5 rounded-xl border text-2xl transition-all ${
                done
                  ? 'bg-emerald-950/40 border-emerald-400/50 opacity-45'
                  : 'bg-rose-950/60 border-pink-300/70 hover:scale-110 cursor-pointer'
              }">${done ? '✨' : '🐟'}</button>`
              )
              .join('')}
          </div>
        `
        }
      </div>
    `;

    const pullBtn = this.stageEl.querySelector('#btn-pull-can');
    if (pullBtn) pullBtn.addEventListener('click', onPullCan);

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
        <div id="atun-skillet" class="text-4xl transition-transform">🐟🍅🍳</div>
        ${
          !readyToSeason
            ? `
          <div class="relative w-full h-5 bg-slate-900 rounded-full border border-amber-400/50 overflow-hidden">
            <div class="absolute top-0 bottom-0 left-[34%] w-[32%] bg-emerald-400/45 border-x-2 border-emerald-300"></div>
            <div id="atun-needle" class="absolute top-0 bottom-0 w-3 bg-amber-200 rounded-full shadow" style="left:${mixPos}%"></div>
          </div>
          <button id="btn-atun-saute" class="gold-btn px-5 py-2 text-xs sm:text-sm">🥄 ¡Saltear en zona verde! (${sauteHits}/3)</button>
        `
            : `
          <p class="text-xs text-emerald-300 font-bold">✨ ¡Sofreído al punto! Dale el toque final:</p>
          <button id="btn-atun-season" class="rose-btn px-5 py-2 text-sm animate-bounce">🌿🍋 Espolvorear Orégano y Limón</button>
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
    }
    const seasonBtn = this.stageEl.querySelector('#btn-atun-season');
    if (seasonBtn) seasonBtn.addEventListener('click', onFinishSeason);
  }

  updateAtunNeedle(pos) {
    const n = this.stageEl.querySelector('#atun-needle');
    if (n) n.style.left = `${pos}%`;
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

    this.stageEl.innerHTML = `
      <div class="w-full flex flex-col items-center gap-2">
        <div class="text-xs text-amber-200">
          Siguiente: <strong class="text-pink-300">${expected ? expected.label : 'Listo'}</strong>
        </div>

        <div id="lasana-dish" class="relative w-52 h-24 bg-slate-900/85 border-2 border-amber-400/70 rounded-xl flex flex-col-reverse p-1.5 gap-0.5 overflow-hidden touch-none ${
          expected?.mode === 'spread' ? 'cursor-ew-resize ring-2 ring-pink-400/60' : ''
        }">
          ${layers.map((k) => `<div class="w-full h-2.5 rounded ${layerColors[k]}"></div>`).join('')}
          ${
            expected?.mode === 'spread'
              ? `<div class="absolute inset-x-1.5 top-1.5 h-3 bg-black/50 rounded-full overflow-hidden">
                  <div id="las-spread-bar" class="h-full ${layerColors[expected.key]} transition-all duration-75" style="width:${spreadPct}%"></div>
                </div>`
              : ''
          }
        </div>

        <div class="flex gap-2">
          <button data-ing="pasta" class="las-act-btn gold-btn px-3 py-1.5 text-xs">🟨 Pasta</button>
          <button data-ing="salsa" class="las-act-btn rose-btn px-3 py-1.5 text-xs">🍅 Boloñesa</button>
          <button data-ing="bechamel" class="las-act-btn pad-btn px-3 py-1.5 text-xs font-bold">🥛 Bechamel</button>
        </div>
        ${
          expected?.mode === 'spread'
            ? '<p class="text-[10px] text-pink-200/85">Desliza el cucharón sobre el molde (o pulsa el ingrediente) para esparcir parejo.</p>'
            : ''
        }
      </div>
    `;

    this.stageEl.querySelectorAll('.las-act-btn').forEach((btn) => {
      btn.addEventListener('click', () => onLayerAction(btn.dataset.ing, 34));
    });

    if (expected?.mode === 'spread') {
      const dish = this.stageEl.querySelector('#lasana-dish');
      const handleSpread = (clientX) => {
        const rect = dish.getBoundingClientRect();
        const side = clientX < rect.left + rect.width / 2 ? -1 : 1;
        if (side !== lastSide) {
          lastSide = side;
          onLayerAction(expected.key, 22);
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
        <div id="grater-zone" class="relative w-44 h-28 rounded-2xl bg-gradient-to-b from-slate-400/35 to-slate-700/60 border-2 border-slate-300/70 flex flex-col items-center justify-center cursor-ns-resize touch-none overflow-hidden">
          <div id="cheese-block" class="text-4xl transition-transform pointer-events-none">🧀</div>
          <div class="text-[10px] font-extrabold text-amber-100 bg-black/50 px-2 py-0.5 rounded-full mt-1">
            Queso rallado: <span id="grate-pct">${Math.round(snapshot.state.grated)}%</span>
          </div>
        </div>
        <button id="btn-grate-tap" class="gold-btn px-5 py-1.5 text-xs">🧀 Rallar (o desliza arriba/abajo)</button>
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
      const half = clientY < rect.top + rect.height / 2 ? -1 : 1;
      if (half !== lastY) {
        lastY = half;
        animateCheese();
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
        <div id="oven-window" class="relative w-52 h-24 rounded-2xl border-4 border-amber-500/75 bg-gradient-to-b from-orange-950/90 to-amber-900/70 flex flex-col items-center justify-end p-2 overflow-hidden">
          <div id="oven-lasana-top" class="w-40 h-9 rounded-lg border-2 border-amber-200/70 flex items-center justify-center text-xs font-extrabold text-slate-900 transition-colors"
               style="background:${this.getBakeColor(bake)}">
            ${bake >= 62 && bake <= 86 ? '✨ ¡Dorado burbujeante!' : bake > 86 ? '🔥 ¡Cuidado!' : 'Horneando...'}
          </div>
        </div>

        <div class="relative w-full h-5 bg-slate-900 rounded-full border border-amber-400/50 overflow-hidden">
          <div class="absolute top-0 bottom-0 left-[62%] w-[24%] bg-amber-400/55 border-x-2 border-yellow-200"></div>
          <div id="oven-bake-bar" class="h-full bg-gradient-to-r from-amber-300 via-orange-400 to-rose-500 transition-all duration-75" style="width:${bake}%"></div>
        </div>

        <div class="flex gap-2">
          <button id="btn-oven-flame" class="rose-btn px-3 py-1.5 text-xs">${ovenHigh ? '🔥 Llama Alta' : '🕯️ Llama Suave'}</button>
          <button id="btn-oven-pull" class="gold-btn px-4 py-1.5 text-xs sm:text-sm">🧤 ¡Sacar Gratinada!</button>
        </div>
      </div>
    `;

    this.stageEl.querySelector('#btn-oven-flame').addEventListener('click', onToggleFlame);
    this.stageEl.querySelector('#btn-oven-pull').addEventListener('click', onPullOven);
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
    const bar = this.stageEl.querySelector('#oven-bake-bar');
    if (bar) bar.style.width = `${bake}%`;

    const top = this.stageEl.querySelector('#oven-lasana-top');
    if (top) {
      top.style.background = this.getBakeColor(bake);
      top.textContent =
        bake >= 62 && bake <= 86
          ? '✨ ¡Dorado burbujeante!'
          : bake > 86
            ? '🔥 ¡Se está tostando!'
            : 'Horneando...';
    }

    const flameBtn = this.stageEl.querySelector('#btn-oven-flame');
    if (flameBtn) flameBtn.textContent = ovenHigh ? '🔥 Llama Alta' : '🕯️ Llama Suave';
  }

  // ==========================================================
  // PANTALLA DE PLATILLO TERMINADO
  // ==========================================================
  renderCompletion({ recipe, firstTime, portions, rating, onDone }) {
    this.updateProgress(100, '¡Platillo listo con mucho amor!');
    this.stageEl.innerHTML = `
      <div class="flex flex-col items-center gap-1.5">
        <div class="text-4xl">${recipe.emoji}✨</div>
        <div class="text-sm font-extrabold text-amber-300">${rating.stars} ${rating.title}</div>
        <h3 class="font-title text-lg sm:text-xl font-bold text-amber-100">¡${recipe.name} listo!</h3>
        <p class="text-xs text-pink-200">
          Obtuviste <strong>+${portions} porciones</strong>${rating.bonusPortion ? ' (¡+1 extra por Obra Maestra!)' : ''}.
        </p>
        ${
          firstTime
            ? `<div class="text-[11px] bg-amber-900/50 border border-amber-400/50 rounded-xl p-2 text-amber-100"><strong>Mejora Permanente:</strong> ${recipe.upgrade}</div>`
            : ''
        }
        <button id="btn-cook-done" class="gold-btn px-6 py-2 text-xs sm:text-sm mt-1">¡Guardar en mi cesta!</button>
      </div>
    `;
    this.stageEl.querySelector('#btn-cook-done').addEventListener('click', onDone);
  }
}
