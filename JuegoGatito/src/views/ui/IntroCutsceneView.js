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

    const totalSec = 16.5;
    const startTime = performance.now();
    const smokePuffs = [];
    const sparks = [];
    const stars = Array.from({ length: 105 }, (_, i) => ({
      x: ((i * 137.5) % 100) / 100,
      y: ((i * 73.1) % 68) / 100,
      r: 0.9 + (i % 3) * 0.95,
      phase: i * 0.9,
    }));

    const cuePlayed = {
      cabin: false,
      turbulence: false,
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

    // =========================================================================
    // ESCENA 1 & 2: INTERIOR DEL AVIÓN — GATOTE DURMIENDO -> TURBULENCIA
    // =========================================================================
    const drawCabinScene = (w, h, elapsed) => {
      const isTurbulence = elapsed >= 4.8;
      const turbRatio = isTurbulence ? Math.min(1, (elapsed - 4.8) / 2.2) : 0;

      // Pared interior acogedora de la cabina del avión
      const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
      wallGrad.addColorStop(0, isTurbulence ? '#231036' : '#1e1638');
      wallGrad.addColorStop(0.6, isTurbulence ? '#2e1542' : '#2c204d');
      wallGrad.addColorStop(1, '#120b24');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(-30, -30, w + 60, h + 60);

      // Paneles curvos del fuselaje interior
      ctx.strokeStyle = 'rgba(255, 224, 175, 0.12)';
      ctx.lineWidth = 2;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(w * (i * 0.22), 0);
        ctx.lineTo(w * (i * 0.22), h);
        ctx.stroke();
      }

      // Luz de lectura cálida (cambia a alerta roja parpadeante en turbulencia)
      const lampX = w * 0.56;
      const lampY = h * 0.14;
      const alarmFlash = isTurbulence && Math.sin(elapsed * 18) > 0;
      const lampGrad = ctx.createRadialGradient(lampX, lampY, 8, lampX, lampY + h * 0.35, h * 0.55);
      if (alarmFlash) {
        lampGrad.addColorStop(0, 'rgba(255, 82, 110, 0.52)');
        lampGrad.addColorStop(0.55, 'rgba(225, 29, 72, 0.16)');
        lampGrad.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        lampGrad.addColorStop(0, 'rgba(255, 226, 158, 0.34)');
        lampGrad.addColorStop(0.55, 'rgba(255, 198, 125, 0.1)');
        lampGrad.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, w, h);

      // Ventanilla ovalada del avión a la izquierda
      const winX = w * 0.3;
      const winY = h * 0.44;
      const winRx = Math.min(115, w * 0.17);
      const winRy = Math.min(148, h * 0.25);

      // Marco exterior de la ventanilla
      ctx.fillStyle = '#3c2e63';
      ctx.strokeStyle = '#140c26';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(winX, winY, winRx + 14, winRy + 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Interior del cielo nocturno visto por la ventanilla (clipped)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(winX, winY, winRx, winRy, 0, 0, Math.PI * 2);
      ctx.clip();

      const outSky = ctx.createLinearGradient(winX, winY - winRy, winX, winY + winRy);
      outSky.addColorStop(0, isTurbulence ? '#1a0630' : '#090624');
      outSky.addColorStop(1, isTurbulence ? '#5e1a73' : '#2f1c63');
      ctx.fillStyle = outSky;
      ctx.fillRect(winX - winRx, winY - winRy, winRx * 2, winRy * 2);

      // Luna llena y estrellitas pasando afuera
      ctx.fillStyle = '#fff5cc';
      ctx.beginPath();
      ctx.arc(winX + winRx * 0.36, winY - winRy * 0.35, Math.min(26, winRx * 0.26), 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 18; i++) {
        const sx = winX - winRx + (((i * 39 + elapsed * (isTurbulence ? 90 : 28)) % (winRx * 2.2)));
        const sy = winY - winRy + ((i * 29) % (winRy * 1.4));
        ctx.fillStyle = `rgba(255, 244, 200, ${0.45 + Math.sin(elapsed * 4 + i) * 0.4})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Nubes pasando velozmente afuera de la ventana
      for (let c = 0; c < 4; c++) {
        const cx =
          winX + winRx + 60 - (((elapsed * (isTurbulence ? 185 : 52) + c * 95) % (winRx * 2 + 160)));
        const cy = winY + winRy * (0.28 + (c % 2) * 0.28);
        ctx.fillStyle = isTurbulence ? 'rgba(88, 28, 125, 0.85)' : 'rgba(124, 96, 178, 0.45)';
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.arc(cx + 28, cy - 8, 26, 0, Math.PI * 2);
        ctx.arc(cx - 26, cy + 4, 24, 0, Math.PI * 2);
        ctx.fill();
      }

      // Relámpago exterior a través de la ventanilla durante turbulencia
      if (isTurbulence && ((elapsed >= 5.2 && elapsed <= 5.5) || (elapsed >= 6.4 && elapsed <= 6.7))) {
        ctx.strokeStyle = '#f5a6ff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(winX - 15, winY - winRy);
        ctx.lineTo(winX + 18, winY - 10);
        ctx.lineTo(winX - 8, winY + 20);
        ctx.lineTo(winX + 26, winY + winRy);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 225, 255, 0.35)';
        ctx.fillRect(winX - winRx, winY - winRy, winRx * 2, winRy * 2);
      }

      // Ala del avión visible por la ventanilla
      ctx.fillStyle = '#c8d4f0';
      ctx.beginPath();
      ctx.moveTo(winX - winRx, winY + winRy * 0.55);
      ctx.lineTo(winX + winRx * 0.75, winY + winRy * 0.25 + (isTurbulence ? Math.sin(elapsed * 26) * 6 : 0));
      ctx.lineTo(winX + winRx, winY + winRy * 0.45);
      ctx.lineTo(winX - winRx, winY + winRy);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // Reflejo curvo del cristal de la ventanilla
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(winX, winY, winRx - 6, winRy - 6, 0, Math.PI * 1.12, Math.PI * 1.48);
      ctx.stroke();

      // Asiento del avión y Gatote Negro
      const seatX = w * 0.62;
      const seatY = h * 0.68;
      const sc = Math.min(1.18, Math.max(0.68, Math.min(w / 820, h / 540)));

      ctx.save();
      ctx.translate(seatX, seatY);
      ctx.scale(sc, sc);

      // Respaldo acolchado del asiento
      ctx.fillStyle = '#4c2b73';
      ctx.strokeStyle = '#140924';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-105, -210, 210, 240, 34);
      ctx.fill();
      ctx.stroke();

      // Cabecera crema con costura
      ctx.fillStyle = '#f5e6ff';
      ctx.beginPath();
      ctx.roundRect(-72, -196, 144, 52, 16);
      ctx.fill();
      ctx.stroke();

      // Almohada de viaje rosa suave
      ctx.fillStyle = '#ff8cc2';
      ctx.beginPath();
      ctx.ellipse(-18, -110, 56, 26, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cuerpo del Gatote Negro acurrucado bajo una cobijita celeste
      const breath = Math.sin(elapsed * 2.4) * 3.5;
      const jumpY = isTurbulence ? -Math.abs(Math.sin(elapsed * 16)) * 12 * turbRatio : 0;

      ctx.save();
      ctx.translate(0, jumpY);

      // Cuerpo negro esponjoso
      ctx.fillStyle = '#161124';
      ctx.strokeStyle = '#4a3a6b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(4, -22 + breath * 0.4, 78, 56 + breath * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cobijita suave con estrellitas
      ctx.fillStyle = '#6c5ce7';
      ctx.strokeStyle = '#24174a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-74, -20, 152, 72, 22);
      ctx.fill();
      ctx.stroke();

      // Cabeza del Gatote Negro
      const headTilt = isTurbulence ? Math.sin(elapsed * 22) * 0.08 : -0.14 + Math.sin(elapsed * 1.4) * 0.03;
      ctx.save();
      ctx.translate(-8, -86 + breath * 0.5);
      ctx.rotate(headTilt);

      // Orejas felinas
      ctx.fillStyle = '#161124';
      ctx.strokeStyle = '#4a3a6b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-42, -22);
      ctx.lineTo(-56, -72);
      ctx.lineTo(-14, -44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(42, -22);
      ctx.lineTo(56, -72);
      ctx.lineTo(14, -44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cabeza redonda
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (!isTurbulence) {
        // Ojos cerrados durmiendo tranquilo (curvitas dulces)
        ctx.strokeStyle = '#ffd97d';
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-20, -2, 10, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(20, -2, 10, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();

        // Boquita dormida tranquila
        ctx.strokeStyle = '#ff9ec4';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 14, 7, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      } else {
        // ¡Despertó sobresaltado por la turbulencia! Ojos amarillos gigantes
        [-20, 20].forEach((ox) => {
          ctx.fillStyle = '#ffe066';
          ctx.beginPath();
          ctx.ellipse(ox, -4, 12, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#11081c';
          ctx.beginPath();
          ctx.ellipse(ox, -4, 4, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(ox + 3.5, -8, 3, 0, Math.PI * 2);
          ctx.fill();
        });

        // Boca asustada "O"
        ctx.fillStyle = '#ff7aa8';
        ctx.beginPath();
        ctx.ellipse(0, 18, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bigotes
      ctx.strokeStyle = '#9d8ec4';
      ctx.lineWidth = 2;
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(side * 34, 4);
        ctx.lineTo(side * 66, 0);
        ctx.moveTo(side * 34, 12);
        ctx.lineTo(side * 64, 16);
        ctx.stroke();
      });

      ctx.restore(); // fin cabeza

      // Burbujitas "Zzz" y nube de sueño con Susana (mientras duerme)
      if (!isTurbulence) {
        for (let z = 0; z < 3; z++) {
          const zAge = (elapsed * 0.75 + z * 0.33) % 1;
          const zx = 48 + zAge * 36 + Math.sin(elapsed * 3 + z) * 6;
          const zy = -115 - zAge * 78;
          ctx.save();
          ctx.globalAlpha = Math.sin(zAge * Math.PI);
          ctx.fillStyle = '#ffe8a8';
          ctx.font = `bold ${Math.round(14 + zAge * 12)}px Quicksand, sans-serif`;
          ctx.fillText('Z', zx, zy);
          ctx.restore();
        }

        // Burbuja de sueño romántico pensando en Susana (moño rosa + corazón)
        const dreamAlpha = Math.min(1, Math.max(0, (elapsed - 0.9) / 0.8)) * Math.min(1, (4.6 - elapsed) / 0.5);
        if (dreamAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = dreamAlpha;
          ctx.fillStyle = 'rgba(255, 245, 255, 0.92)';
          ctx.strokeStyle = '#ff8ec6';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(-88, -142, 6, 0, Math.PI * 2);
          ctx.arc(-106, -162, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(-132, -202, 54, 34, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Corazón y moñito rosa de Susana en el sueño
          ctx.fillStyle = '#ff4d94';
          ctx.beginPath();
          ctx.moveTo(-132, -186);
          ctx.bezierCurveTo(-154, -204, -148, -222, -132, -210);
          ctx.bezierCurveTo(-116, -222, -110, -204, -132, -186);
          ctx.fill();
          ctx.restore();
        }
      } else {
        // Rayitos de sobresalto alrededor de la cabeza
        ctx.strokeStyle = '#ffe066';
        ctx.lineWidth = 3.5;
        [-74, 68].forEach((sx, idx) => {
          ctx.beginPath();
          ctx.moveTo(sx, -155);
          ctx.lineTo(sx + (idx === 0 ? -18 : 18), -176);
          ctx.stroke();
        });
      }

      ctx.restore(); // fin Gatote jumpY
      ctx.restore(); // fin asiento

      // Fundido corto de transición hacia el exterior (7.0s -> 7.4s)
      if (elapsed >= 7.0) {
        const fade = (elapsed - 7.0) / 0.4;
        ctx.fillStyle = `rgba(14, 7, 38, ${Math.min(1, fade)})`;
        ctx.fillRect(-30, -30, w + 60, h + 60);
      }
    };

    // =========================================================================
    // ESCENAS 3, 4 & 5: EXTERIOR — RAYO, CAÍDA, IMPACTO Y PROMESA DE SUSANA
    // =========================================================================
    const drawClouds = (w, h, t) => {
      const clouds = [
        { x: 0.14, y: 0.24, sc: 1.05 },
        { x: 0.5, y: 0.19, sc: 1.28 },
        { x: 0.84, y: 0.28, sc: 0.98 },
        { x: 0.32, y: 0.43, sc: 0.88 },
      ];
      clouds.forEach((c, idx) => {
        const cx = ((c.x * w + t * (14 + idx * 5)) % (w + 220)) - 110;
        const cy = c.y * h;
        const r = 34 * c.sc;
        ctx.fillStyle = 'rgba(54, 34, 96, 0.74)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.9, cy - r * 0.2, r * 0.8, 0, Math.PI * 2);
        ctx.arc(cx + r * 1.65, cy + r * 0.1, r * 0.65, 0, Math.PI * 2);
        ctx.arc(cx - r * 0.85, cy + r * 0.12, r * 0.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 232, 200, 0.32)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx + r * 0.9, cy - r * 0.2, r * 0.8, Math.PI * 1.1, Math.PI * 1.85);
        ctx.stroke();
      });
    };

    const drawHorizonSpires = (w, h, glowIntensity, impactX, impactY, shockProgress = 0) => {
      const base = h * 0.78;
      ctx.fillStyle = '#120826';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, base);
      ctx.quadraticCurveTo(w * 0.22, base - 45, w * 0.44, base - 10);
      ctx.quadraticCurveTo(w * 0.72, base - 65, w, base - 12);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      const spires = [
        [0.63, 62, 22],
        [0.69, 98, 28],
        [0.75, 76, 24],
        [0.81, 54, 20],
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

        ctx.fillStyle = 'rgba(255, 212, 128, 0.58)';
        ctx.fillRect(sx - 3, sy - sh + 14, 6, 12);
      });

      if (glowIntensity > 0.01) {
        const g = ctx.createRadialGradient(impactX, impactY, 4, impactX, impactY, 195 * glowIntensity);
        g.addColorStop(0, `rgba(255, 236, 155, ${0.88 * glowIntensity})`);
        g.addColorStop(0.35, `rgba(255, 115, 70, ${0.58 * glowIntensity})`);
        g.addColorStop(0.7, `rgba(180, 75, 235, ${0.3 * glowIntensity})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(impactX, impactY, 195 * glowIntensity, 0, Math.PI * 2);
        ctx.fill();
      }

      if (shockProgress > 0 && shockProgress < 1) {
        ctx.strokeStyle = `rgba(255, 224, 145, ${(1 - shockProgress) * 0.85})`;
        ctx.lineWidth = 5 * (1 - shockProgress) + 1;
        ctx.beginPath();
        ctx.arc(impactX, impactY, 20 + shockProgress * 220, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    const drawPlane = (px, py, angle, scale, onFire, t) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.scale(scale, scale);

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

      ctx.fillStyle = '#e8ecf7';
      ctx.beginPath();
      ctx.moveTo(-58, -4);
      ctx.lineTo(-76, -34);
      ctx.lineTo(-50, -32);
      ctx.lineTo(-34, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff8fc';
      ctx.beginPath();
      ctx.ellipse(0, 0, 68, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a864d9';
      ctx.fillRect(-52, 2, 102, 6);

      ctx.fillStyle = '#ffd97d';
      ctx.beginPath();
      ctx.arc(14, -4, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Gatote Negro mirando asustado por la ventanilla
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
      ctx.arc(11.5, -2.5, 1.7, 0, Math.PI * 2);
      ctx.arc(16.5, -2.5, 1.7, 0, Math.PI * 2);
      ctx.fill();

      [-12, -30].forEach((wx) => {
        ctx.fillStyle = '#ffe8a8';
        ctx.beginPath();
        ctx.arc(wx, -4, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      ctx.fillStyle = '#8ef0ff';
      ctx.beginPath();
      ctx.arc(46, -5, 9, Math.PI * 1.1, Math.PI * 1.95);
      ctx.lineTo(46, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#d6def2';
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.lineTo(-34, 34);
      ctx.lineTo(2, 30);
      ctx.lineTo(22, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (onFire) {
        const flicker = 0.82 + Math.sin(t * 36) * 0.25;
        ctx.fillStyle = '#ff6b24';
        ctx.beginPath();
        ctx.ellipse(-18, 18, 24 * flicker, 12 * flicker, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe66d';
        ctx.beginPath();
        ctx.ellipse(-12, 16, 13 * flicker, 6.5 * flicker, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const drawSusanaForeground = (w, h, alpha, t) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.fillStyle = '#1c0f36';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.22, h * 0.66, w * 0.42, h);
      ctx.closePath();
      ctx.fill();

      const sx = w * 0.19;
      const sy = h * 0.75;
      const sc = Math.min(1.18, Math.max(0.74, w / 900));
      ctx.translate(sx, sy);
      ctx.scale(sc, sc);

      // Colita ondeando
      ctx.strokeStyle = '#fff5fb';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-24, 6);
      ctx.quadraticCurveTo(-52, -8 + Math.sin(t * 4.5) * 6, -44, -26);
      ctx.stroke();

      // Cuerpo blanco esponjoso
      ctx.fillStyle = '#fffaff';
      ctx.strokeStyle = '#1d0e33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 6, 26, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Patita levantada haciendo su promesa hacia el Santuario
      const pawLift = Math.sin(t * 3.5) * 3;
      ctx.beginPath();
      ctx.ellipse(26, -2 + pawLift, 11, 7, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cabeza mirando a la derecha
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
      const wave = Math.sin(t * 7.5) * 4.5;
      ctx.beginPath();
      ctx.ellipse(0, -45, 11, 7, -0.25, 0, Math.PI * 2);
      ctx.ellipse(15, -46, 11, 7, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -42);
      ctx.lineTo(-15, -31 + wave);
      ctx.lineTo(-9, -23 + wave);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ojo determinado con brillo
      ctx.fillStyle = '#221336';
      ctx.beginPath();
      ctx.arc(22, -25, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(23.5, -26.5, 1.6, 0, Math.PI * 2);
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

      // Efectos de sonido sincronizados con las 5 escenas
      if (!cuePlayed.cabin) {
        cuePlayed.cabin = true;
        audioView?.playSfx('discovery');
      }
      if (elapsed >= 4.8 && !cuePlayed.turbulence) {
        cuePlayed.turbulence = true;
        audioView?.playSfx('planeDescent');
      }
      if (elapsed >= 8.2 && !cuePlayed.strike) {
        cuePlayed.strike = true;
        audioView?.playSfx('thunder');
      }
      if (elapsed >= 11.4 && !cuePlayed.impact) {
        cuePlayed.impact = true;
        audioView?.playSfx('planeImpact');
      }
      if (elapsed >= 13.4 && !cuePlayed.promise) {
        cuePlayed.promise = true;
        audioView?.playSfx('discovery');
      }

      // Subtítulos cinematográficos detallados
      if (this.captionEl) {
        if (elapsed < 4.8) {
          this.captionEl.innerHTML =
            'Una noche serena entre las nubes, tu <strong>Gatote Negro 🖤</strong> dormía plácidamente en su avión soñando contigo… <em>Zzz…</em>';
        } else if (elapsed < 7.4) {
          this.captionEl.innerHTML =
            '⚠️ ¡De pronto una <strong>tormenta de sombras</strong> sacudió el avión y lo despertó sobresaltado!';
        } else if (elapsed < 11.4) {
          this.captionEl.innerHTML =
            '⚡ ¡Un relámpago oscuro golpeó el ala y el avión comenzó a <strong>caer en picada</strong> bajo la luna llena!';
        } else if (elapsed < 13.4) {
          this.captionEl.innerHTML =
            '💥 ¡El avión se estrelló a lo lejos, en lo profundo del <strong>Santuario de las Sombras</strong>!';
        } else {
          this.captionEl.innerHTML =
            '<strong class="text-pink-300">Susana 🤍🎀:</strong> “¡Aguanta ahí, mi amor! Cruzaré los <strong>15 reinos</strong> hasta volver a abrazarte.”';
        }
      }

      // Sacudida de cámara en turbulencia, relámpago e impacto
      let shakeX = 0;
      let shakeY = 0;
      if (elapsed >= 4.8 && elapsed < 7.4) {
        const mag = 4.5 + Math.sin(elapsed * 14) * 2.5;
        shakeX = (Math.random() - 0.5) * mag;
        shakeY = (Math.random() - 0.5) * mag;
      } else if ((elapsed >= 8.2 && elapsed <= 8.75) || (elapsed >= 11.4 && elapsed <= 12.4)) {
        const mag = elapsed >= 11.4 ? 14 * (1 - (elapsed - 11.4) / 1.0) : 7;
        shakeX = (Math.random() - 0.5) * mag;
        shakeY = (Math.random() - 0.5) * mag;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      if (elapsed < 7.4) {
        drawCabinScene(w, h, elapsed);
      } else {
        const extT = elapsed - 7.4;

        // Cielo nocturno degradado cel-shaded
        const sky = ctx.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#0e0726');
        sky.addColorStop(0.55, '#2b1659');
        sky.addColorStop(1, '#5c2a6b');
        ctx.fillStyle = sky;
        ctx.fillRect(-30, -30, w + 60, h + 60);

        stars.forEach((s) => {
          const a = 0.45 + Math.sin(elapsed * 3.5 + s.phase) * 0.4;
          ctx.fillStyle = `rgba(255, 242, 200, ${a})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        });

        const moonX = w * 0.78;
        const moonY = h * 0.24;
        const moonHalo = ctx.createRadialGradient(moonX, moonY, 18, moonX, moonY, 138);
        moonHalo.addColorStop(0, 'rgba(255, 245, 210, 0.96)');
        moonHalo.addColorStop(0.45, 'rgba(255, 210, 245, 0.36)');
        moonHalo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = moonHalo;
        ctx.beginPath();
        ctx.arc(moonX, moonY, 138, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff6d6';
        ctx.beginPath();
        ctx.arc(moonX, moonY, 45, 0, Math.PI * 2);
        ctx.fill();

        drawClouds(w, h, elapsed);

        const impactX = w * 0.7;
        const impactY = h * 0.73;

        if (elapsed < 11.45) {
          let px;
          let py;
          let angle;
          let onFire = false;
          if (elapsed < 8.2) {
            const u = extT / 0.8;
            px = w * (0.14 + u * 0.22);
            py = h * (0.28 + Math.sin(u * Math.PI * 2) * 0.02);
            angle = Math.cos(u * Math.PI * 2) * 0.06;
          } else {
            const u = Math.min(1, (elapsed - 8.2) / 3.2);
            const ease = u * u * 0.65 + u * 0.35;
            px = w * 0.36 + (impactX - w * 0.36) * ease;
            py = h * 0.28 + (impactY - h * 0.28) * ease;
            angle = 0.24 + u * 0.74 + Math.sin(elapsed * 22) * 0.07;
            onFire = true;

            if (Math.random() < 0.75) {
              smokePuffs.push({
                x: px - Math.cos(angle) * 35,
                y: py - Math.sin(angle) * 35,
                vx: -25 + (Math.random() - 0.5) * 20,
                vy: -18 + (Math.random() - 0.5) * 15,
                r: 12 + Math.random() * 14,
                age: 0,
                maxAge: 1.6,
              });
            }
            if (Math.random() < 0.82) {
              sparks.push({
                x: px - Math.cos(angle) * 20,
                y: py - Math.sin(angle) * 20,
                vx: -40 + (Math.random() - 0.5) * 75,
                vy: -30 + (Math.random() - 0.5) * 75,
                age: 0,
                maxAge: 0.78,
                color: Math.random() < 0.5 ? '#ffe66d' : '#ff6b24',
              });
            }
          }

          // Relámpago ramificado de sombras golpeando el avión
          if (elapsed >= 8.15 && elapsed <= 8.6) {
            ctx.strokeStyle = '#f5a6ff';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(px + 28, 0);
            ctx.lineTo(px - 12, py * 0.38);
            ctx.lineTo(px + 20, py * 0.68);
            ctx.lineTo(px, py);
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px - 12, py * 0.38);
            ctx.lineTo(px - 46, py * 0.58);
            ctx.stroke();

            ctx.fillStyle = 'rgba(255, 220, 255, 0.28)';
            ctx.fillRect(0, 0, w, h);
          }

          const planeScale =
            Math.min(1.05, Math.max(0.62, w / 1050)) *
            (elapsed > 8.2 ? 1 - ((elapsed - 8.2) / 3.25) * 0.45 : 1);
          drawPlane(px, py, angle, planeScale, onFire, elapsed);
        } else if (elapsed < 16.0 && Math.random() < 0.42) {
          smokePuffs.push({
            x: impactX + (Math.random() - 0.5) * 28,
            y: impactY - 6,
            vx: 10 + (Math.random() - 0.5) * 16,
            vy: -34 - Math.random() * 24,
            r: 14 + Math.random() * 18,
            age: 0,
            maxAge: 2.3,
          });
        }

        // Humo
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

        // Chispas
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

        const impactGlow =
          elapsed < 11.4
            ? 0
            : elapsed < 12.8
              ? 1.35 - (elapsed - 11.4) * 0.48
              : 0.48 + Math.sin(elapsed * 4) * 0.12;
        const shockProgress = elapsed >= 11.4 ? Math.min(1, (elapsed - 11.4) / 1.15) : 0;
        drawHorizonSpires(w, h, impactGlow, impactX, impactY, shockProgress);

        if (elapsed >= 11.4 && elapsed <= 12.0) {
          const flashAlpha = (1 - (elapsed - 11.4) / 0.6) * 0.85;
          ctx.fillStyle = `rgba(255, 236, 195, ${flashAlpha})`;
          ctx.fillRect(0, 0, w, h);
        }

        if (elapsed >= 13.0) {
          const susanaAlpha = Math.min(1, (elapsed - 13.0) / 0.7);
          drawSusanaForeground(w, h, susanaAlpha, elapsed);
        }

        // Fundido suave al entrar desde cabina (7.4s -> 7.8s)
        if (elapsed < 7.8) {
          const inFade = 1 - (elapsed - 7.4) / 0.4;
          ctx.fillStyle = `rgba(14, 7, 38, ${Math.max(0, inFade)})`;
          ctx.fillRect(-30, -30, w + 60, h + 60);
        }

        // Fundido suave al final hacia el juego
        if (elapsed > totalSec - 0.8) {
          const fade = (elapsed - (totalSec - 0.8)) / 0.8;
          ctx.fillStyle = `rgba(10, 5, 22, ${Math.min(1, fade)})`;
          ctx.fillRect(-30, -30, w + 60, h + 60);
        }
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
