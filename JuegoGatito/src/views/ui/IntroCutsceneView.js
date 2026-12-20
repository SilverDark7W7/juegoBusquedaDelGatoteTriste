export class IntroCutsceneView {
  constructor() {
    this.overlay = document.getElementById('intro-cutscene-overlay');
    this.canvas = document.getElementById('intro-cutscene-canvas');
    this.captionEl = document.getElementById('intro-cutscene-caption');
    this.skipBtn = document.getElementById('btn-skip-intro');

    this.rafId = null;
    this.running = false;
    this._cleanup = null;
  }

  play({ audioView = null, onComplete = null } = {}) {
    if (!this.overlay || !this.canvas) {
      onComplete?.();
      return;
    }

    this.stop();
    this.running = true;

    const ctx = this.canvas.getContext('2d');
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(320, Math.floor(window.innerWidth * dpr));
      this.canvas.height = Math.max(200, Math.floor(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    this.overlay.classList.remove('hidden');
    this.overlay.classList.add('flex');

    const totalSec = 9.4;
    const startTime = performance.now();
    const smokePuffs = [];
    const sparks = [];
    const stars = Array.from({ length: 85 }, (_, i) => ({
      x: ((i * 137.5) % 100) / 100,
      y: ((i * 73.1) % 66) / 100,
      r: 1 + (i % 3) * 0.9,
      phase: i * 0.9,
    }));

    const cuePlayed = {
      start: false,
      strike: false,
      impact: false,
      promise: false,
    };

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      this.stop();
      onComplete?.();
    };

    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    const onSkipClick = (e) => {
      e.preventDefault();
      finish();
    };

    window.addEventListener('resize', resize);
    window.addEventListener('keydown', onKey);
    this.skipBtn?.addEventListener('click', onSkipClick);

    this._cleanup = () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKey);
      this.skipBtn?.removeEventListener('click', onSkipClick);
    };

    const drawClouds = (w, h, t) => {
      const clouds = [
        { x: 0.16, y: 0.25, sc: 1.0 },
        { x: 0.52, y: 0.2, sc: 1.25 },
        { x: 0.84, y: 0.3, sc: 0.95 },
        { x: 0.32, y: 0.44, sc: 0.85 },
      ];
      clouds.forEach((c, idx) => {
        const cx = ((c.x * w + t * (12 + idx * 4)) % (w + 220)) - 110;
        const cy = c.y * h;
        const r = 34 * c.sc;
        ctx.fillStyle = 'rgba(54, 34, 96, 0.72)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.9, cy - r * 0.2, r * 0.8, 0, Math.PI * 2);
        ctx.arc(cx + r * 1.65, cy + r * 0.1, r * 0.65, 0, Math.PI * 2);
        ctx.arc(cx - r * 0.85, cy + r * 0.12, r * 0.65, 0, Math.PI * 2);
        ctx.fill();

        // Borde lunar cel-shaded en la parte superior de la nube
        ctx.strokeStyle = 'rgba(255, 232, 200, 0.32)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx + r * 0.9, cy - r * 0.2, r * 0.8, Math.PI * 1.1, Math.PI * 1.85);
        ctx.stroke();
      });
    };

    const drawHorizonSpires = (w, h, glowIntensity, impactX, impactY) => {
      const base = h * 0.78;
      // Colinas lejanas del Laberinto Nocturno
      ctx.fillStyle = '#120826';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, base);
      ctx.quadraticCurveTo(w * 0.22, base - 45, w * 0.44, base - 10);
      ctx.quadraticCurveTo(w * 0.72, base - 65, w, base - 12);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Torres y catedral oscura en el horizonte (Santuario)
      const spires = [
        [0.64, 58, 22],
        [0.69, 92, 28],
        [0.74, 72, 24],
        [0.8, 52, 20],
        [0.24, 42, 18],
      ];
      spires.forEach(([rx, sh, sw]) => {
        const sx = w * rx;
        const sy = base - 18;
        ctx.fillStyle = '#0c051a';
        ctx.fillRect(sx - sw / 2, sy - sh, sw, sh + 30);
        ctx.beginPath();
        ctx.moveTo(sx - sw * 0.62, sy - sh);
        ctx.lineTo(sx, sy - sh - 28);
        ctx.lineTo(sx + sw * 0.62, sy - sh);
        ctx.closePath();
        ctx.fill();

        // Ventanita mágica cálida
        ctx.fillStyle = 'rgba(255, 212, 128, 0.55)';
        ctx.fillRect(sx - 3, sy - sh + 14, 6, 12);
      });

      // Resplandor del lugar del impacto en el Santuario
      if (glowIntensity > 0.01) {
        const g = ctx.createRadialGradient(impactX, impactY, 4, impactX, impactY, 175 * glowIntensity);
        g.addColorStop(0, `rgba(255, 232, 150, ${0.85 * glowIntensity})`);
        g.addColorStop(0.35, `rgba(255, 115, 70, ${0.55 * glowIntensity})`);
        g.addColorStop(0.7, `rgba(180, 75, 235, ${0.28 * glowIntensity})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(impactX, impactY, 175 * glowIntensity, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawPlane = (px, py, angle, scale, onFire, t) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.scale(scale, scale);

      // Ala trasera
      ctx.fillStyle = '#9aa8c7';
      ctx.strokeStyle = '#190d2c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, -4);
      ctx.lineTo(-42, -32);
      ctx.lineTo(-10, -28);
      ctx.lineTo(12, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cola vertical con franja dorada
      ctx.fillStyle = '#e8ecf7';
      ctx.beginPath();
      ctx.moveTo(-58, -4);
      ctx.lineTo(-76, -34);
      ctx.lineTo(-50, -32);
      ctx.lineTo(-34, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fuselaje estilizado cel-shaded
      ctx.fillStyle = '#fff8fc';
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Franja celeste/lila del fuselaje
      ctx.fillStyle = '#a864d9';
      ctx.fillRect(-52, 2, 102, 6);

      // Cabina y ventanilla donde va el Gatote Negro
      ctx.fillStyle = '#ffd97d';
      ctx.beginPath();
      ctx.arc(14, -4, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Silueta del Gatote Negro asomándose por la ventanilla con ojitos amarillos
      ctx.fillStyle = '#150d24';
      ctx.beginPath();
      ctx.arc(14, -2, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, -6);
      ctx.lineTo(10, -12);
      ctx.lineTo(13, -7);
      ctx.moveTo(15, -7);
      ctx.lineTo(18, -12);
      ctx.lineTo(20, -6);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(11.5, -2.5, 1.5, 0, Math.PI * 2);
      ctx.arc(16.5, -2.5, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Otras ventanillas
      [-12, -30].forEach((wx) => {
        ctx.fillStyle = '#ffe8a8';
        ctx.beginPath();
        ctx.arc(wx, -4, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Nariz / parabrisas piloto
      ctx.fillStyle = '#8ef0ff';
      ctx.beginPath();
      ctx.arc(46, -5, 9, Math.PI * 1.1, Math.PI * 1.95);
      ctx.lineTo(46, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ala delantera
      ctx.fillStyle = '#d6def2';
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.lineTo(-34, 34);
      ctx.lineTo(2, 30);
      ctx.lineTo(22, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Llama/fuego en el ala al empezar a caer
      if (onFire) {
        const flicker = 0.82 + Math.sin(t * 36) * 0.25;
        ctx.fillStyle = '#ff6b24';
        ctx.beginPath();
        ctx.ellipse(-18, 18, 22 * flicker, 11 * flicker, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe66d';
        ctx.beginPath();
        ctx.ellipse(-12, 16, 12 * flicker, 6 * flicker, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawSusanaForeground = (w, h, alpha, t) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      // Colina en primer plano izquierdo
      ctx.fillStyle = '#1c0f36';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.22, h * 0.66, w * 0.42, h);
      ctx.closePath();
      ctx.fill();

      // Susana mirando hacia el horizonte donde cayó el avión
      const sx = w * 0.19;
      const sy = h * 0.75;
      const sc = Math.min(1.15, Math.max(0.75, w / 920));
      ctx.translate(sx, sy);
      ctx.scale(sc, sc);

      ctx.strokeStyle = '#1b0d30';
      ctx.lineWidth = 3;

      // Colita ondeando
      ctx.strokeStyle = '#fff5fb';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-24, 6);
      ctx.quadraticCurveTo(-52, -8 + Math.sin(t * 4) * 6, -44, -26);
      ctx.stroke();

      // Cuerpo blanco esponjoso
      ctx.fillStyle = '#fffaff';
      ctx.strokeStyle = '#1d0e33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 6, 26, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cabeza mirando a la derecha (hacia el Santuario)
      ctx.beginPath();
      ctx.arc(10, -24, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Orejas
      ctx.beginPath();
      ctx.moveTo(-4, -38);
      ctx.lineTo(-10, -58);
      ctx.lineTo(6, -44);
      ctx.moveTo(14, -44);
      ctx.lineTo(24, -60);
      ctx.lineTo(28, -36);
      ctx.fill();
      ctx.stroke();

      // Moño rosa brillante ondeando con el viento
      ctx.fillStyle = '#ff5ca0';
      const wave = Math.sin(t * 7) * 4;
      ctx.beginPath();
      ctx.ellipse(0, -45, 11, 7, -0.25, 0, Math.PI * 2);
      ctx.ellipse(15, -46, 11, 7, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -42);
      ctx.lineTo(-14, -32 + wave);
      ctx.lineTo(-8, -24 + wave);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ojo determinado mirando hacia la luz lejana
      ctx.fillStyle = '#221336';
      ctx.beginPath();
      ctx.arc(22, -25, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(23.5, -26.5, 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const tick = (now) => {
      if (!this.running) return;
      const elapsed = (now - startTime) / 1000;
      if (elapsed >= totalSec) {
        finish();
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;

      // Efectos de sonido sincronizados con las escenas
      if (!cuePlayed.start) {
        cuePlayed.start = true;
        audioView?.playSfx('planeDescent');
      }
      if (elapsed >= 2.15 && !cuePlayed.strike) {
        cuePlayed.strike = true;
        audioView?.playSfx('thunder');
      }
      if (elapsed >= 5.3 && !cuePlayed.impact) {
        cuePlayed.impact = true;
        audioView?.playSfx('planeImpact');
      }
      if (elapsed >= 6.8 && !cuePlayed.promise) {
        cuePlayed.promise = true;
        audioView?.playSfx('discovery');
      }

      // Subtítulos cinematográficos
      if (this.captionEl) {
        if (elapsed < 2.2) {
          this.captionEl.innerHTML =
            'Una noche bajo la luna llena, tu <strong>Gatote Negro 🖤</strong> viajaba en avión entre las nubes…';
        } else if (elapsed < 5.3) {
          this.captionEl.innerHTML =
            '⚡ ¡Una tormenta de sombras alcanzó el avión y comenzó a <strong>caer en picada</strong>!';
        } else if (elapsed < 6.8) {
          this.captionEl.innerHTML =
            '💥 ¡El avión se estrelló a lo lejos, en lo profundo del <strong>Santuario de las Sombras</strong>!';
        } else {
          this.captionEl.innerHTML =
            '<strong class="text-pink-300">Susana 🤍🎀:</strong> “¡Aguanta ahí, mi amor! Cruzaré todos los reinos hasta encontrarte.”';
        }
      }

      // Sacudida de cámara en relámpago e impacto
      let shakeX = 0;
      let shakeY = 0;
      if ((elapsed >= 2.15 && elapsed <= 2.65) || (elapsed >= 5.3 && elapsed <= 6.1)) {
        const mag = elapsed >= 5.3 ? 12 * (1 - (elapsed - 5.3) / 0.8) : 6;
        shakeX = (Math.random() - 0.5) * mag;
        shakeY = (Math.random() - 0.5) * mag;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Cielo nocturno degradado cel-shaded
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0e0726');
      sky.addColorStop(0.55, '#2b1659');
      sky.addColorStop(1, '#5c2a6b');
      ctx.fillStyle = sky;
      ctx.fillRect(-20, -20, w + 40, h + 40);

      // Estrellas titilantes
      stars.forEach((s) => {
        const a = 0.45 + Math.sin(elapsed * 3.5 + s.phase) * 0.4;
        ctx.fillStyle = `rgba(255, 242, 200, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Gran luna llena mágica
      const moonX = w * 0.78;
      const moonY = h * 0.24;
      const moonHalo = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 130);
      moonHalo.addColorStop(0, 'rgba(255, 245, 210, 0.95)');
      moonHalo.addColorStop(0.45, 'rgba(255, 210, 245, 0.35)');
      moonHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 130, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff6d6';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
      ctx.fill();

      drawClouds(w, h, elapsed);

      // Trayectoria del avión (vuelo tranquilo -> golpe de rayo -> caída en picada hacia las torres)
      const impactX = w * 0.7;
      const impactY = h * 0.73;

      if (elapsed < 5.38) {
        let px;
        let py;
        let angle;
        let onFire = false;
        if (elapsed < 2.2) {
          const u = elapsed / 2.2;
          px = w * (0.08 + u * 0.3);
          py = h * (0.28 + Math.sin(u * Math.PI * 2) * 0.025);
          angle = Math.cos(u * Math.PI * 2) * 0.05;
        } else {
          const u = Math.min(1, (elapsed - 2.2) / 3.12);
          const ease = u * u * 0.65 + u * 0.35;
          px = w * 0.38 + (impactX - w * 0.38) * ease;
          py = h * 0.28 + (impactY - h * 0.28) * ease;
          angle = 0.22 + u * 0.72 + Math.sin(elapsed * 22) * 0.07;
          onFire = true;

          // Generar humo y chispas detrás del avión en caída
          if (Math.random() < 0.72) {
            smokePuffs.push({
              x: px - Math.cos(angle) * 35,
              y: py - Math.sin(angle) * 35,
              vx: -25 + (Math.random() - 0.5) * 20,
              vy: -18 + (Math.random() - 0.5) * 15,
              r: 12 + Math.random() * 14,
              age: 0,
              maxAge: 1.5,
            });
          }
          if (Math.random() < 0.8) {
            sparks.push({
              x: px - Math.cos(angle) * 20,
              y: py - Math.sin(angle) * 20,
              vx: -40 + (Math.random() - 0.5) * 70,
              vy: -30 + (Math.random() - 0.5) * 70,
              age: 0,
              maxAge: 0.75,
              color: Math.random() < 0.5 ? '#ffe66d' : '#ff6b24',
            });
          }
        }

        // Relámpago de sombras que golpea el avión
        if (elapsed >= 2.12 && elapsed <= 2.52) {
          ctx.strokeStyle = '#f5a6ff';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(px + 25, 0);
          ctx.lineTo(px - 10, py * 0.38);
          ctx.lineTo(px + 18, py * 0.68);
          ctx.lineTo(px, py);
          ctx.stroke();

          ctx.fillStyle = 'rgba(255, 220, 255, 0.25)';
          ctx.fillRect(0, 0, w, h);
        }

        const planeScale = Math.min(1.05, Math.max(0.62, w / 1050)) * (elapsed > 2.2 ? 1 - ((elapsed - 2.2) / 3.2) * 0.45 : 1);
        drawPlane(px, py, angle, planeScale, onFire, elapsed);
      } else if (elapsed < 9.2 && Math.random() < 0.35) {
        // Columna de humo subiendo desde el lugar del impacto
        smokePuffs.push({
          x: impactX + (Math.random() - 0.5) * 26,
          y: impactY - 6,
          vx: 10 + (Math.random() - 0.5) * 16,
          vy: -34 - Math.random() * 24,
          r: 14 + Math.random() * 18,
          age: 0,
          maxAge: 2.2,
        });
      }

      // Actualizar y dibujar humo
      for (let i = smokePuffs.length - 1; i >= 0; i--) {
        const s = smokePuffs[i];
        s.age += 0.016;
        if (s.age >= s.maxAge) {
          smokePuffs.splice(i, 1);
          continue;
        }
        s.x += s.vx * 0.016;
        s.y += s.vy * 0.016;
        const a = (1 - s.age / s.maxAge) * 0.58;
        ctx.fillStyle = `rgba(38, 22, 62, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (1 + s.age * 0.8), 0, Math.PI * 2);
        ctx.fill();
      }

      // Actualizar y dibujar chispas
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.age += 0.016;
        if (sp.age >= sp.maxAge) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * 0.016;
        sp.y += sp.vy * 0.016;
        ctx.globalAlpha = 1 - sp.age / sp.maxAge;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Horizonte + brillo del choque
      const impactGlow =
        elapsed < 5.3
          ? 0
          : elapsed < 6.4
            ? 1.25 - (elapsed - 5.3) * 0.5
            : 0.45 + Math.sin(elapsed * 4) * 0.1;
      drawHorizonSpires(w, h, impactGlow, impactX, impactY);

      // Destello blanco-dorado del impacto
      if (elapsed >= 5.3 && elapsed <= 5.85) {
        const flashAlpha = (1 - (elapsed - 5.3) / 0.55) * 0.82;
        ctx.fillStyle = `rgba(255, 236, 195, ${flashAlpha})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Aparición heroica de Susana en primer plano mirando hacia donde caíste
      if (elapsed >= 6.4) {
        const susanaAlpha = Math.min(1, (elapsed - 6.4) / 0.65);
        drawSusanaForeground(w, h, susanaAlpha, elapsed);
      }

      // Fundido suave al final hacia el juego
      if (elapsed > totalSec - 0.7) {
        const fade = (elapsed - (totalSec - 0.7)) / 0.7;
        ctx.fillStyle = `rgba(10, 5, 22, ${Math.min(1, fade)})`;
        ctx.fillRect(-20, -20, w + 40, h + 40);
      }

      ctx.restore();
      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this._cleanup) {
      this._cleanup();
      this._cleanup = null;
    }
    if (this.overlay) {
      this.overlay.classList.add('hidden');
      this.overlay.classList.remove('flex');
    }
  }
}
