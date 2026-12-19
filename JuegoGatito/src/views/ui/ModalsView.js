import { RECIPES_DATA, RECIPE_KEYS } from '../../data/recipesData.js';
import { REUNION_COVER_SVG, START_COVER_SVG } from './PortraitsSvg.js';

export class ModalsView {
  constructor() {
    this.startScreen = document.getElementById('start-screen');
    this.startIllustration = document.getElementById('start-illustration');

    this.cookbookModal = document.getElementById('cookbook-modal');
    this.cookbookList = document.getElementById('cookbook-list');

    this.journalModal = document.getElementById('journal-modal');
    this.journalList = document.getElementById('journal-list');

    this.reunionModal = document.getElementById('reunion-modal');
    this.reunionIllustration = document.getElementById('reunion-illustration');
    this.reunionDialogue = document.getElementById('reunion-dialogue');
    this.reunionStats = document.getElementById('reunion-stats');

    this.defeatModal = document.getElementById('defeat-modal');
    this.btnRetryLoad = document.getElementById('btn-retry-load');
    this.saveResumeBox = document.getElementById('save-resume-box');
    this.saveSummaryText = document.getElementById('save-summary-text');
    this.btnStart = document.getElementById('btn-start');

    if (this.startIllustration) this.startIllustration.innerHTML = START_COVER_SVG;
    if (this.reunionIllustration) this.reunionIllustration.innerHTML = REUNION_COVER_SVG;
  }

  renderSaveSummary(summary) {
    if (!this.saveResumeBox || !this.btnStart) return;
    if (!summary) {
      this.saveResumeBox.classList.add('hidden');
      this.btnStart.classList.remove('hidden');
      return;
    }

    const timeStr = new Date(summary.savedAt).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    this.saveSummaryText.innerHTML = `💾 <strong>Partida guardada (${timeStr}):</strong> Mapa ${summary.stageNumber || 1}/5 · Susana Nv.${summary.level} · 🍳 ${summary.cookedCount}/4 · 💌 ${summary.lettersCount}/5 · ⚔️ ${summary.defeatedCount}${
      summary.rescued ? ' · 💖 Reunidos' : ''
    }`;
    this.saveResumeBox.classList.remove('hidden');
    this.btnStart.classList.add('hidden');
  }

  hideStartScreen() {
    this.startScreen.classList.add('hidden');
  }

  toggleJournal(letters) {
    if (!this.journalModal.classList.contains('hidden')) {
      this.journalModal.classList.add('hidden');
      this.journalModal.classList.remove('flex');
      return;
    }

    this.journalList.innerHTML =
      letters.length === 0
        ? '<p class="text-purple-300/75 italic">Aún no has encontrado Cartitas del Corazón en el laberinto…</p>'
        : letters
            .map(
              (text, i) =>
                `<div class="bg-black/35 p-3 rounded-xl border border-pink-400/30"><strong class="text-pink-300">💌 Cartita #${i + 1}:</strong> ${text}</div>`
            )
            .join('');

    this.journalModal.classList.remove('hidden');
    this.journalModal.classList.add('flex');
  }

  toggleCookbook(player) {
    if (!this.cookbookModal.classList.contains('hidden')) {
      this.cookbookModal.classList.add('hidden');
      this.cookbookModal.classList.remove('flex');
      return;
    }

    this.cookbookList.innerHTML = RECIPE_KEYS.map((key) => {
      const f = RECIPES_DATA[key];
      const done = player.cooked[key];
      return `<div class="bg-black/35 p-3 rounded-xl border ${done ? 'border-amber-400/60' : 'border-purple-700/40 opacity-60'}">
        <div class="flex justify-between font-bold ${done ? 'text-amber-200' : 'text-purple-300'}">
          <span>${f.emoji} ${f.name}</span>
          <span>${done ? `✅ (${player.foods[key]} en cesta)` : '🔒 Por descubrir'}</span>
        </div>
        <div class="text-[11px] text-pink-200/90 mt-1">${f.upgrade}</div>
      </div>`;
    }).join('');

    this.cookbookModal.classList.remove('hidden');
    this.cookbookModal.classList.add('flex');
  }

  openReunion(player) {
    const cookedNames = player.getCookedNames();
    const foodLine =
      cookedNames.length > 0
        ? `“¿Y además cocinaste <strong>${cookedNames.join(', ')}</strong> para compartir conmigo? ¡Eres la gatita blanca más hermosa del mundo, te amo muchísimo!”`
        : '“Gracias por cruzar todas estas sombras solo para abrazarme. Eres mi lugar seguro, te amo muchísimo.”';

    this.reunionDialogue.innerHTML = `
      <p><strong class="text-pink-300">Susana 🤍🎀:</strong> “¡Por fin te encontré, mi gatote hermoso! Ya no tienes que pelear solo contra el vacío ni la tristeza. Aquí estoy contigo.”</p>
      <p><strong class="text-amber-200">Gatote Negro 🖤:</strong> ${foodLine}</p>
    `;
    this.reunionStats.innerHTML = `Nivel: <strong>${player.level}</strong> · Platillos cocinados: <strong>${cookedNames.length}/4</strong> · Cartitas: <strong>${player.letters.length}/5</strong> · Sombras disipadas: <strong>${player.defeated}/5</strong>`;

    this.spawnFloatingHearts();
    this.reunionModal.classList.remove('hidden');
    this.reunionModal.classList.add('flex');
  }

  closeReunion() {
    this.reunionModal.classList.add('hidden');
    this.reunionModal.classList.remove('flex');
  }

  openDefeat(hasSave = false) {
    if (this.btnRetryLoad) {
      this.btnRetryLoad.classList.toggle('hidden', !hasSave);
    }
    this.defeatModal.classList.remove('hidden');
    this.defeatModal.classList.add('flex');
  }

  closeDefeat() {
    this.defeatModal.classList.add('hidden');
    this.defeatModal.classList.remove('flex');
  }

  closeOverlays() {
    this.journalModal.classList.add('hidden');
    this.journalModal.classList.remove('flex');
    this.cookbookModal.classList.add('hidden');
    this.cookbookModal.classList.remove('flex');
  }

  spawnFloatingHearts() {
    const icons = ['💖', '❤️', '✨', '🌙', '🐾', '💕'];
    for (let i = 0; i < 32; i++) {
      const el = document.createElement('div');
      el.className = 'floating-particle text-2xl';
      el.textContent = icons[i % icons.length];
      el.style.left = `${8 + Math.random() * 84}vw`;
      el.style.bottom = `${8 + Math.random() * 18}vh`;
      el.style.animationDelay = `${Math.random() * 1.2}s`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3800);
    }
  }
}
