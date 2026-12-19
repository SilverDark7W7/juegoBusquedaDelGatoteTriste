import * as THREE from 'three';

export function createLunarStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#241c33';
  ctx.fillRect(0, 0, 256, 256);

  for (let r = 0; r < 4; r++) {
    const off = (r % 2) * 64;
    for (let col = -1; col < 3; col++) {
      const v = 54 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${v + 8}, ${v + 3}, ${v + 22})`;
      ctx.fillRect(col * 128 + off + 3, r * 64 + 3, 122, 58);
    }
  }

  ctx.strokeStyle = 'rgba(242, 198, 122, 0.2)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 240);
  ctx.lineTo(64, 120);
  ctx.quadraticCurveTo(128, 30, 192, 120);
  ctx.lineTo(192, 240);
  ctx.stroke();

  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = `rgba(${34 + Math.random() * 22}, ${78 + Math.random() * 36}, 60, 0.45)`;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, 180 + Math.random() * 76, 2 + Math.random() * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(c);
}

export function createDarkHedgeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#17242f';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 780; i++) {
    ctx.fillStyle = `rgb(${22 + Math.random() * 22}, ${42 + Math.random() * 42}, ${46 + Math.random() * 28})`;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 7, 0, Math.PI * 2);
    ctx.fill();
  }

  const roses = ['#ff94c8', '#d285ff', '#ffadc8', '#ffe082'];
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = roses[i % roses.length];
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return new THREE.CanvasTexture(c);
}

export function createCobbleFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#161024';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      const v = 38 + Math.floor(Math.random() * 18);
      ctx.fillStyle = `rgb(${v + 6}, ${v + 2}, ${v + 18})`;
      ctx.fillRect(x + 3, y + 3, 58, 58);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createGlowTexture(color = 'rgba(255,215,140,0.85)') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, color.replace(/0\.\d+\)/, '0.28)'));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  return new THREE.CanvasTexture(c);
}
