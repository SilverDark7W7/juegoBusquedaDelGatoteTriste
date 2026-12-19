import * as THREE from 'three';

function makeCanvas(size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return { c, ctx: c.getContext('2d') };
}

function makeBumpFromPattern(drawFn, size = 256, repeat = false) {
  const { c, ctx } = makeCanvas(size);
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

export function createLunarStoneTexture() {
  const { c, ctx } = makeCanvas(256);

  // Mortero oscuro profundo
  ctx.fillStyle = '#191229';
  ctx.fillRect(0, 0, 256, 256);

  // Bloques tallados con biselado de luz lunar y grano de piedra
  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 64;
    for (let col = -1; col < 3; col++) {
      const bx = col * 128 + off + 4;
      const by = r * 64 + 4;
      const bw = 120;
      const bh = 56;
      const v = 50 + ((r * 17 + col * 31 + 100) % 26);

      const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
      grad.addColorStop(0, `rgb(${v + 24}, ${v + 16}, ${v + 42})`);
      grad.addColorStop(0.5, `rgb(${v + 10}, ${v + 6}, ${v + 26})`);
      grad.addColorStop(1, `rgb(${v - 4}, ${v - 6}, ${v + 12})`);
      ctx.fillStyle = grad;
      ctx.fillRect(bx, by, bw, bh);

      // Bisel superior iluminado y sombra inferior
      ctx.fillStyle = 'rgba(230, 215, 255, 0.16)';
      ctx.fillRect(bx, by, bw, 3);
      ctx.fillStyle = 'rgba(8, 4, 18, 0.45)';
      ctx.fillRect(bx, by + bh - 4, bw, 4);

      // Grano mineral sutil
      for (let g = 0; g < 18; g++) {
        ctx.fillStyle = g % 2 === 0 ? 'rgba(255,245,255,0.06)' : 'rgba(10,5,22,0.14)';
        ctx.fillRect(bx + Math.random() * (bw - 4), by + Math.random() * (bh - 4), 3, 2);
      }
    }
  }

  // Arco gótico dorado grabado con brillo lunar sutil
  ctx.strokeStyle = 'rgba(245, 206, 132, 0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 242);
  ctx.lineTo(64, 122);
  ctx.quadraticCurveTo(128, 28, 192, 122);
  ctx.lineTo(192, 242);
  ctx.stroke();

  // Pequeña luna grabada en el centro del arco
  ctx.strokeStyle = 'rgba(255, 226, 165, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(128, 114, 12, 0.3, Math.PI * 1.7);
  ctx.stroke();

  // Musgo suave en la base del muro
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(${30 + Math.random() * 26}, ${82 + Math.random() * 44}, ${62 + Math.random() * 20}, 0.45)`;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, 186 + Math.random() * 70, 2 + Math.random() * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLunarStoneBumpTexture() {
  return makeBumpFromPattern((ctx) => {
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 4; r++) {
      const off = (r % 2) * 64;
      for (let col = -1; col < 3; col++) {
        ctx.fillStyle = '#cfcfcf';
        ctx.fillRect(col * 128 + off + 4, r * 64 + 4, 120, 56);
      }
    }
  });
}

export function createDarkHedgeTexture() {
  const { c, ctx } = makeCanvas(256);

  ctx.fillStyle = '#0e1d24';
  ctx.fillRect(0, 0, 256, 256);

  // Capa 1: follaje profundo en sombra
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = `rgb(${14 + Math.random() * 14}, ${30 + Math.random() * 24}, ${34 + Math.random() * 20})`;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 5 + Math.random() * 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Capa 2: hojas detalladas en relieve medio
  for (let i = 0; i < 520; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const rx = 4 + Math.random() * 6;
    const ry = 2.5 + Math.random() * 4;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.random() * Math.PI);
    ctx.fillStyle = `rgb(${24 + Math.random() * 22}, ${56 + Math.random() * 42}, ${52 + Math.random() * 28})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Capa 3: destellos lunares en puntas de hojas + rositas nocturnas
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = 'rgba(135, 225, 195, 0.22)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const roses = ['#ff92c8', '#d98cff', '#ffb3d9', '#ffe28a'];
  for (let i = 0; i < 46; i++) {
    const rx = Math.random() * 256;
    const ry = Math.random() * 256;
    ctx.fillStyle = roses[i % roses.length];
    ctx.beginPath();
    ctx.arc(rx, ry, 2.8 + Math.random() * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(rx - 0.8, ry - 0.8, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDarkHedgeBumpTexture() {
  return makeBumpFromPattern((ctx) => {
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i++) {
      const shade = 110 + Math.floor(Math.random() * 130);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 7, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function createCobbleFloorTexture() {
  const { c, ctx } = makeCanvas(256);

  ctx.fillStyle = '#120c20';
  ctx.fillRect(0, 0, 256, 256);

  for (let row = 0; row < 4; row++) {
    const shift = (row % 2) * 32;
    for (let col = -1; col < 5; col++) {
      const x = col * 64 + shift + 4;
      const y = row * 64 + 4;
      const w = 56;
      const h = 56;
      const v = 36 + ((row * 19 + col * 29 + 90) % 24);

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, `rgb(${v + 16}, ${v + 10}, ${v + 32})`);
      grad.addColorStop(1, `rgb(${v}, ${v - 2}, ${v + 14})`);
      ctx.fillStyle = grad;

      // Adoquín con esquinas suavizadas
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, w, h, 8) : ctx.rect(x, y, w, h);
      ctx.fill();

      // Brillo sutil del borde superior
      ctx.strokeStyle = 'rgba(215, 195, 255, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Textura de piedritas internas
      for (let s = 0; s < 8; s++) {
        ctx.fillStyle = s % 2 === 0 ? 'rgba(255,240,255,0.06)' : 'rgba(8,4,16,0.16)';
        ctx.fillRect(x + 6 + Math.random() * (w - 14), y + 6 + Math.random() * (h - 14), 3, 3);
      }
    }
  }

  // Toques de polvo estelar y musgo suave entre juntas
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,215,155,0.22)' : 'rgba(58,118,95,0.28)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createCobbleFloorBumpTexture() {
  return makeBumpFromPattern(
    (ctx) => {
      ctx.fillStyle = '#1c1c1c';
      ctx.fillRect(0, 0, 256, 256);
      for (let row = 0; row < 4; row++) {
        const shift = (row % 2) * 32;
        for (let col = -1; col < 5; col++) {
          ctx.fillStyle = '#dcdcdc';
          ctx.fillRect(col * 64 + shift + 5, row * 64 + 5, 54, 54);
        }
      }
    },
    256,
    true
  );
}

export function createGlowTexture(color = 'rgba(255,215,140,0.85)') {
  const { c, ctx } = makeCanvas(128);

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, color.replace(/0\.\d+\)/, '0.28)'));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  return new THREE.CanvasTexture(c);
}
