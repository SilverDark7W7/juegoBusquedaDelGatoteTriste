import { MUSIC_TRACKS } from '../data/audioData.js';

export class AudioView {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.musicFilter = null;
    this.sfxGain = null;
    this.sfxOn = true;
    this.musicOn = true;
    this.musicVolume = 0.85;
    this.sfxVolume = 0.9;
    this.menuMuffled = false;
    this.musicTimer = null;
    this.stepIdx = 0;
    this.currentTrackKey = 'explore_1';
    this.shouldPlayMusic = () => false;
  }

  setMusicCondition(predicate) {
    this.shouldPlayMusic = predicate;
  }

  getCurrentTrackTitle() {
    return MUSIC_TRACKS[this.currentTrackKey]?.title || '';
  }

  setMusicTrack(trackKey) {
    if (!MUSIC_TRACKS[trackKey] || this.currentTrackKey === trackKey) return;
    this.currentTrackKey = trackKey;
    this.stepIdx = 0;
    // Transición suave de volumen al cambiar de pista
    if (this.ctx && this.musicGain) {
      const now = this.ctx.currentTime;
      const target = this._effectiveMusicGain();
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(Math.max(0.001, this.musicGain.gain.value * 0.35), now);
      this.musicGain.gain.linearRampToValueAtTime(target, now + 0.45);
    }
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
      this.startMusicLoop();
    }
  }

  _effectiveMusicGain() {
    if (!this.musicOn) return 0.0001;
    const base = Math.max(0.0001, this.musicVolume);
    return this.menuMuffled ? base * 0.55 : base;
  }

  _syncAudioNodes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.musicGain) {
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setTargetAtTime(this._effectiveMusicGain(), now, 0.08);
    }
    if (this.musicFilter) {
      this.musicFilter.frequency.cancelScheduledValues(now);
      this.musicFilter.frequency.setTargetAtTime(this.menuMuffled ? 640 : 18000, now, 0.09);
    }
    if (this.sfxGain) {
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(this.sfxOn ? Math.max(0.0001, this.sfxVolume) : 0.0001, now, 0.04);
    }
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    this._syncAudioNodes();
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, Number(vol) || 0));
    this._syncAudioNodes();
  }

  setMenuMuffled(muffled) {
    const next = Boolean(muffled);
    if (this.menuMuffled === next) return;
    this.menuMuffled = next;
    this._syncAudioNodes();
  }

  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        this.musicFilter = this.ctx.createBiquadFilter();
        this.musicFilter.type = 'lowpass';
        this.musicFilter.frequency.value = this.menuMuffled ? 640 : 18000;
        this.musicFilter.Q.value = 0.7;

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this._effectiveMusicGain();
        this.musicFilter.connect(this.musicGain);
        this.musicGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxOn ? this.sfxVolume : 0.0001;
        this.sfxGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this._syncAudioNodes();
    if (!this.musicTimer) {
      this.startMusicLoop();
    }
  }

  toggleMusic() {
    this.musicOn = !this.musicOn;
    this._syncAudioNodes();
    return this.musicOn;
  }

  toggleSfx() {
    this.sfxOn = !this.sfxOn;
    this._syncAudioNodes();
    return this.sfxOn;
  }

  tone(f1, f2, dur, type = 'sine', vol = 0.08, delay = 0, channel = 'sfx') {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(35, f2), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    const bus =
      channel === 'music'
        ? this.musicFilter || this.musicGain || this.ctx.destination
        : this.sfxGain || this.ctx.destination;
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  playPercussion(kind) {
    if (!this.ctx) return;
    if (kind === 1) {
      // Latido / bombo grave de suspenso
      this.tone(92, 38, 0.13, 'sine', 0.055, 0, 'music');
    } else if (kind === 2) {
      // Pulso rítmico suave tipo hi-hat / tic de tensión
      this.tone(1450, 620, 0.035, 'triangle', 0.016, 0, 'music');
    }
  }

  startMusicLoop() {
    const track = MUSIC_TRACKS[this.currentTrackKey] || MUSIC_TRACKS.explore_1;
    this.musicTimer = setInterval(() => {
      if (!this.musicOn || !this.ctx || !this.shouldPlayMusic()) return;
      const cur = MUSIC_TRACKS[this.currentTrackKey] || MUSIC_TRACKS.explore_1;
      const len = cur.lead.length;
      const idx = this.stepIdx % len;

      const leadFreq = cur.lead[idx];
      if (leadFreq > 0) {
        this.tone(leadFreq, leadFreq * 0.998, cur.leadDur, cur.leadWave, cur.leadVol, 0, 'music');
        if (cur.shimmer) {
          this.tone(
            leadFreq * 2,
            leadFreq * 1.995,
            cur.leadDur * 0.45,
            'triangle',
            cur.leadVol * 0.25,
            0.01,
            'music'
          );
        }
      }

      const bassFreq = cur.bass?.[idx] || 0;
      if (bassFreq > 0) {
        this.tone(bassFreq, bassFreq * 0.996, cur.bassDur, cur.bassWave, cur.bassVol, 0, 'music');
      }

      const pulseKind = cur.pulse?.[idx] || 0;
      if (pulseKind > 0) {
        this.playPercussion(pulseKind);
      }

      this.stepIdx += 1;
    }, track.tempoMs);
  }

  playSfx(name) {
    if (!this.sfxOn) return;
    this.init();

    switch (name) {
      case 'step':
        this.tone(115, 65, 0.06, 'triangle', 0.038);
        break;
      case 'meow':
        this.tone(590, 820, 0.15, 'triangle', 0.085, 0);
        this.tone(820, 540, 0.24, 'sine', 0.08, 0.14);
        break;
      case 'meowSad':
        this.tone(290, 330, 0.22, 'triangle', 0.095, 0);
        this.tone(330, 210, 0.42, 'sine', 0.095, 0.2);
        break;
      case 'crack':
        this.tone(420, 140, 0.07, 'square', 0.07, 0);
        this.tone(680, 260, 0.06, 'triangle', 0.06, 0.05);
        break;
      case 'chop':
        this.tone(300, 95, 0.06, 'triangle', 0.085);
        break;
      case 'sizzle':
        this.tone(880, 620, 0.09, 'sawtooth', 0.035);
        break;
      case 'pour':
        this.tone(360, 520, 0.11, 'sine', 0.055);
        break;
      case 'bubble':
        this.tone(280 + Math.random() * 140, 520 + Math.random() * 120, 0.08, 'sine', 0.05);
        break;
      case 'slice':
        this.tone(720, 220, 0.07, 'triangle', 0.085);
        break;
      case 'pop':
        this.tone(420, 740, 0.06, 'sine', 0.07);
        break;
      case 'grate':
        this.tone(540, 320, 0.055, 'sawtooth', 0.032);
        break;
      case 'ding':
        this.tone(1046, 1050, 0.45, 'sine', 0.11, 0);
        this.tone(1318, 1322, 0.55, 'triangle', 0.09, 0.12);
        break;
      case 'chest':
        [523, 659, 784, 1046].forEach((n, i) =>
          this.tone(n, n * 1.01, 0.24, 'triangle', 0.09, i * 0.09)
        );
        break;
      case 'letter':
        [659, 784, 987].forEach((n, i) =>
          this.tone(n, n * 1.01, 0.25, 'sine', 0.08, i * 0.1)
        );
        break;
      case 'heal':
        [440, 554, 659, 880].forEach((n, i) =>
          this.tone(n, n * 1.02, 0.28, 'sine', 0.08, i * 0.08)
        );
        break;
      case 'hit':
        this.tone(240, 70, 0.14, 'sawtooth', 0.1);
        break;
      case 'magic':
        this.tone(720, 320, 0.26, 'sine', 0.1);
        this.tone(1040, 520, 0.22, 'triangle', 0.07, 0.04);
        break;
      case 'dash':
        this.tone(320, 740, 0.11, 'triangle', 0.08, 0);
        this.tone(620, 980, 0.09, 'sine', 0.06, 0.05);
        break;
      case 'alert':
        this.tone(540, 880, 0.09, 'square', 0.06, 0);
        this.tone(880, 1120, 0.12, 'triangle', 0.075, 0.08);
        break;
      case 'parry':
        this.tone(780, 1320, 0.14, 'triangle', 0.1, 0);
        this.tone(1180, 1560, 0.18, 'sine', 0.08, 0.04);
        break;
      case 'perfect':
        [659, 880, 1318].forEach((n, i) =>
          this.tone(n, n * 1.02, 0.16, 'triangle', 0.085, i * 0.045)
        );
        break;
      case 'combo':
        [587, 784, 1046, 1396].forEach((n, i) =>
          this.tone(n, n * 1.02, 0.2, 'triangle', 0.095, i * 0.055)
        );
        break;
      case 'ultimate':
        [523, 659, 784, 1046, 1318, 1568].forEach((n, i) =>
          this.tone(n, n * 1.015, 0.32, 'triangle', 0.1, i * 0.065)
        );
        break;
      case 'itemGet':
        // Fanfarria clásica ascendente estilo Zelda (4 notas crecientes + acorde brillante)
        this.tone(587.33, 589, 0.14, 'triangle', 0.1, 0.0);
        this.tone(622.25, 624, 0.14, 'triangle', 0.1, 0.13);
        this.tone(659.25, 661, 0.14, 'triangle', 0.1, 0.26);
        this.tone(783.99, 786, 0.52, 'triangle', 0.13, 0.4);
        this.tone(1174.66, 1178, 0.5, 'sine', 0.075, 0.4);
        this.tone(1567.98, 1570, 0.48, 'sine', 0.055, 0.43);
        break;
      case 'discovery':
        // Acorde etéreo y sereno al descubrir un nuevo bioma o reino
        [392, 493.88, 587.33, 783.99, 987.77].forEach((n, i) =>
          this.tone(n, n * 1.005, 0.55, 'sine', 0.06, i * 0.07)
        );
        break;
      case 'levelUp':
        // Fanfarria heroica épica al subir de nivel
        [523.25, 659.25, 783.99, 1046.5, 987.77, 1318.5].forEach((n, i) => {
          const delay = i < 4 ? i * 0.085 : 0.38 + (i - 4) * 0.11;
          const dur = i === 5 ? 0.68 : 0.22;
          this.tone(n, n * 1.008, dur, 'triangle', i === 5 ? 0.13 : 0.1, delay);
        });
        this.tone(523.25, 525, 0.68, 'sine', 0.075, 0.49);
        this.tone(783.99, 786, 0.68, 'sine', 0.07, 0.49);
        break;
      case 'portalWarp':
        // Sonido cósmico ascendente al cruzar un Portal Estelar
        this.tone(180, 960, 0.72, 'sine', 0.11, 0);
        this.tone(270, 1440, 0.68, 'triangle', 0.075, 0.08);
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((n, i) =>
          this.tone(n, n * 1.015, 0.42, 'sine', 0.065, 0.22 + i * 0.075)
        );
        break;
      case 'ak47':
        // Ráfaga rápida estilo rat-a-tat-tat de 7 disparos con golpe seco y chasquido metálico
        for (let i = 0; i < 7; i++) {
          const d = 0.05 + i * 0.078;
          this.tone(190, 52, 0.055, 'sawtooth', 0.12, d);
          this.tone(860, 220, 0.04, 'square', 0.065, d + 0.01);
        }
        break;
      case 'bossIntro':
        // Cuerno grave épico + acorde dramático de entrada de Jefe
        this.tone(110, 98, 0.78, 'sawtooth', 0.11, 0);
        this.tone(164.81, 155, 0.72, 'triangle', 0.095, 0.04);
        this.tone(220, 220, 0.65, 'sawtooth', 0.08, 0.12);
        [440, 523.25, 659.25, 880].forEach((n, i) =>
          this.tone(n, n * 0.995, 0.55, 'triangle', 0.07, 0.22 + i * 0.065)
        );
        break;
      case 'planeDescent':
        // Zumbido de motor de avión y silbido de descenso nocturno
        this.tone(145, 118, 1.8, 'sawtooth', 0.05, 0);
        this.tone(290, 236, 1.8, 'triangle', 0.035, 0);
        this.tone(620, 210, 2.4, 'sine', 0.055, 2.2);
        break;
      case 'thunder':
        // Relámpago de sombras impactando el ala
        this.tone(920, 120, 0.22, 'sawtooth', 0.12, 0);
        this.tone(160, 48, 0.55, 'square', 0.09, 0.05);
        break;
      case 'planeImpact':
        // Impacto dramático lejano en el Santuario + eco misterioso
        this.tone(130, 36, 0.85, 'sawtooth', 0.14, 0);
        this.tone(95, 28, 0.95, 'triangle', 0.12, 0.04);
        this.tone(520, 180, 0.65, 'sine', 0.06, 0.18);
        break;
      case 'tummyRumble':
        // Gruñidito cómico de pancita vacía
        this.tone(135, 92, 0.16, 'triangle', 0.08, 0);
        this.tone(110, 74, 0.22, 'sine', 0.075, 0.14);
        break;
      case 'faint':
        // Sonido descendente de mareo y desmayo
        [440, 370, 311, 247, 185].forEach((n, i) =>
          this.tone(n, n * 0.86, 0.16, 'sine', 0.085, i * 0.085)
        );
        break;
      case 'monkeyThrow':
        // Chillidito travieso de mono + silbido de lanzamiento
        this.tone(540, 820, 0.08, 'triangle', 0.08, 0);
        this.tone(680, 960, 0.09, 'triangle', 0.08, 0.08);
        this.tone(420, 210, 0.14, 'sine', 0.06, 0.14);
        break;
      case 'poopSplat':
        // Splat cómico + zumbido verdoso de veneno
        this.tone(180, 62, 0.16, 'sawtooth', 0.11, 0);
        this.tone(240, 130, 0.22, 'square', 0.06, 0.07);
        this.tone(310, 220, 0.26, 'sine', 0.07, 0.16);
        break;
      case 'litterRelief':
        // Alivio mágico al usar el Arenero
        this.tone(440, 660, 0.14, 'sine', 0.08, 0);
        this.tone(660, 880, 0.22, 'triangle', 0.09, 0.12);
        this.tone(880, 1174, 0.34, 'sine', 0.085, 0.24);
        break;
      case 'scamLaugh':
        // Risita pícara del Gato Estafador huyendo
        [620, 740, 580, 760, 920].forEach((n, i) =>
          this.tone(n, n * 0.85, 0.09, 'triangle', 0.085, i * 0.075)
        );
        break;
      case 'loudMeow':
        // Maullido fuerte y estridente del Gato Mareado invocando a Luz Mafiosa
        this.tone(520, 1180, 0.24, 'sawtooth', 0.12, 0);
        this.tone(1180, 760, 0.36, 'sawtooth', 0.11, 0.22);
        this.tone(760, 1260, 0.28, 'triangle', 0.1, 0.52);
        break;
      case 'fanfare':
        [523, 659, 784, 987, 1046, 1318, 1568].forEach((n, i) =>
          this.tone(n, n * 1.01, 0.44, 'triangle', 0.1, i * 0.14)
        );
        break;
      default:
        break;
    }
  }
}
