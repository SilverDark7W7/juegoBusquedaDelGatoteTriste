import * as THREE from 'three';

function makeCanvas(size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return { c, ctx: c.getContext('2d') };
}

function toTex(c, { repeat = false, isBump = false } = {}) {
  const tex = new THREE.CanvasTexture(c);
  if (!isBump) tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

// ==========================================================
// PALETAS Y GENERADORES PROCEDURALES POR BIOMA (5 NIVELES)
// ==========================================================
const BIOME_PALETTES = {
  garden: {
    mortar: '#191229',
    stoneTop: [74, 66, 92],
    stoneMid: [60, 56, 76],
    stoneBot: [46, 44, 62],
    archStroke: 'rgba(245, 206, 132, 0.34)',
    accentType: 'moss',
    accentRgb: [46, 108, 72],
    hedgeBg: '#0e1d24',
    leafBase: [24, 58, 54],
    bloomDots: ['#ff92c8', '#d98cff', '#ffb3d9', '#ffe28a'],
    floorBg: '#120c20',
    floorTile: [48, 42, 68],
    floorFleck: ['rgba(255,215,155,0.24)', 'rgba(58,118,95,0.28)'],
  },
  mist: {
    mortar: '#0b1826',
    stoneTop: [54, 86, 108],
    stoneMid: [38, 66, 86],
    stoneBot: [24, 46, 66],
    archStroke: 'rgba(130, 235, 255, 0.34)',
    accentType: 'water',
    accentRgb: [86, 196, 224],
    hedgeBg: '#092229',
    leafBase: [20, 74, 86],
    bloomDots: ['#8ef6ff', '#a8ffea', '#c7e9ff', '#72d4ff'],
    floorBg: '#091522',
    floorTile: [34, 62, 82],
    floorFleck: ['rgba(145,235,255,0.28)', 'rgba(65,145,175,0.24)'],
  },
  forest: {
    mortar: '#09150d',
    stoneTop: [62, 54, 42],
    stoneMid: [46, 42, 32],
    stoneBot: [28, 30, 22],
    archStroke: 'rgba(128, 245, 165, 0.34)',
    accentType: 'vines',
    accentRgb: [38, 128, 68],
    hedgeBg: '#07170d',
    leafBase: [18, 68, 36],
    bloomDots: ['#8cffb3', '#ffe47a', '#6ef5d2', '#a8ff78'],
    floorBg: '#0a140c',
    floorTile: [38, 54, 38],
    floorFleck: ['rgba(130,255,175,0.26)', 'rgba(255,224,115,0.22)'],
  },
  ice_ruins: {
    mortar: '#0c162e',
    stoneTop: [78, 104, 148],
    stoneMid: [54, 76, 118],
    stoneBot: [34, 48, 84],
    archStroke: 'rgba(175, 236, 255, 0.45)',
    accentType: 'frost',
    accentRgb: [165, 228, 255],
    hedgeBg: '#102845',
    leafBase: [68, 138, 194],
    bloomDots: ['#e3f9ff', '#9be7ff', '#c9d6ff', '#ffffff'],
    floorBg: '#0a1226',
    floorTile: [46, 66, 102],
    floorFleck: ['rgba(210,245,255,0.34)', 'rgba(125,185,255,0.25)'],
  },
  eclipse: {
    mortar: '#1a081c',
    stoneTop: [96, 36, 88],
    stoneMid: [68, 22, 66],
    stoneBot: [40, 12, 44],
    archStroke: 'rgba(255, 198, 112, 0.44)',
    accentType: 'eclipse',
    accentRgb: [235, 88, 148],
    hedgeBg: '#1c071b',
    leafBase: [68, 18, 58],
    bloomDots: ['#ff5fa2', '#ffd275', '#e28cff', '#ff7399'],
    floorBg: '#140617',
    floorTile: [62, 24, 62],
    floorFleck: ['rgba(255,212,125,0.3)', 'rgba(255,115,175,0.28)'],
  },
  ember_crypt: {
    mortar: '#220b08',
    stoneTop: [82, 42, 34],
    stoneMid: [58, 28, 24],
    stoneBot: [36, 16, 14],
    archStroke: 'rgba(255, 148, 66, 0.48)',
    accentType: 'lava',
    accentRgb: [255, 115, 45],
    hedgeBg: '#240b06',
    leafBase: [72, 26, 16],
    bloomDots: ['#ff8833', '#ffd166', '#ff4d2e', '#ffb703'],
    floorBg: '#1a0806',
    floorTile: [56, 26, 22],
    floorFleck: ['rgba(255,135,55,0.34)', 'rgba(255,205,95,0.25)'],
  },
  star_library: {
    mortar: '#1c120b',
    stoneTop: [92, 62, 40],
    stoneMid: [68, 44, 28],
    stoneBot: [44, 28, 18],
    archStroke: 'rgba(255, 220, 130, 0.45)',
    accentType: 'books',
    accentRgb: [235, 190, 95],
    hedgeBg: '#1f120b',
    leafBase: [74, 46, 28],
    bloomDots: ['#ffe082', '#ff85b8', '#7ce8ff', '#c59cff'],
    floorBg: '#170f0a',
    floorTile: [66, 44, 30],
    floorFleck: ['rgba(255,224,130,0.32)', 'rgba(185,140,255,0.24)'],
  },
  crystal_cavern: {
    mortar: '#150a26',
    stoneTop: [78, 48, 112],
    stoneMid: [56, 32, 86],
    stoneBot: [34, 18, 56],
    archStroke: 'rgba(225, 148, 255, 0.48)',
    accentType: 'geode',
    accentRgb: [210, 120, 255],
    hedgeBg: '#1a0b30',
    leafBase: [115, 58, 168],
    bloomDots: ['#f0a6ff', '#ff99d6', '#b8f2ff', '#ffffff'],
    floorBg: '#110820',
    floorTile: [52, 30, 78],
    floorFleck: ['rgba(230,155,255,0.34)', 'rgba(155,230,255,0.26)'],
  },
};

export function createLunarStoneTexture(biome = 'garden') {
  const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.garden;
  const { c, ctx } = makeCanvas(256);

  ctx.fillStyle = pal.mortar;
  ctx.fillRect(0, 0, 256, 256);

  if (biome === 'star_library') {
    // Estanterías de madera oscura con filas de libros mágicos de colores y bordes dorados
    ctx.fillStyle = '#24160d';
    ctx.fillRect(0, 0, 256, 256);
    const spineColors = ['#8c2d52', '#2d528c', '#2d7a5e', '#7a5a2d', '#5c3482', '#9c422c'];
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = shelf * 64;
      ctx.fillStyle = '#4a2e1b';
      ctx.fillRect(0, sy + 54, 256, 10);
      ctx.fillStyle = 'rgba(255, 220, 130, 0.35)';
      ctx.fillRect(0, sy + 54, 256, 2);

      let bx = 6;
      let bi = shelf * 7;
      while (bx < 244) {
        const bw = 12 + ((bi * 13) % 10);
        const bh = 36 + ((bi * 7) % 14);
        ctx.fillStyle = spineColors[bi % spineColors.length];
        ctx.fillRect(bx, sy + 54 - bh, bw, bh);
        ctx.fillStyle = 'rgba(255, 225, 140, 0.45)';
        ctx.fillRect(bx + 2, sy + 54 - bh + 5, bw - 4, 2);
        ctx.fillRect(bx + 2, sy + 54 - 8, bw - 4, 2);
        bx += bw + 3;
        bi += 1;
      }
    }
  } else if (biome === 'forest') {
    // Corteza de árboles antiguos entrelazados con vetas y musgo esmeralda
    for (let x = 0; x < 256; x += 24) {
      const grad = ctx.createLinearGradient(x, 0, x + 22, 0);
      grad.addColorStop(0, '#231b14');
      grad.addColorStop(0.5, `rgb(${pal.stoneTop[0]}, ${pal.stoneTop[1]}, ${pal.stoneTop[2]})`);
      grad.addColorStop(1, '#19130e');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 1, 0, 22, 256);
    }
    // Enredaderas brillantes y vetas de corteza
    ctx.strokeStyle = 'rgba(72, 168, 96, 0.55)';
    ctx.lineWidth = 4;
    for (let v = 0; v < 4; v++) {
      ctx.beginPath();
      ctx.moveTo(v * 70 + 10, 0);
      ctx.bezierCurveTo(v * 70 + 40, 80, v * 70 - 10, 170, v * 70 + 30, 256);
      ctx.stroke();
    }
  } else {
    // Bloques tallados según el bioma (jardín, acueducto, ruinas heladas o catedral eclipse)
    for (let r = 0; r < 4; r++) {
      const off = (r % 2) * 64;
      for (let col = -1; col < 3; col++) {
        const bx = col * 128 + off + 4;
        const by = r * 64 + 4;
        const bw = 120;
        const bh = 56;
        const jitter = ((r * 17 + col * 31 + 100) % 20) - 10;

        const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
        grad.addColorStop(
          0,
          `rgb(${pal.stoneTop[0] + jitter}, ${pal.stoneTop[1] + jitter}, ${pal.stoneTop[2] + jitter})`
        );
        grad.addColorStop(
          0.55,
          `rgb(${pal.stoneMid[0] + jitter}, ${pal.stoneMid[1] + jitter}, ${pal.stoneMid[2] + jitter})`
        );
        grad.addColorStop(
          1,
          `rgb(${pal.stoneBot[0] + jitter}, ${pal.stoneBot[1] + jitter}, ${pal.stoneBot[2] + jitter})`
        );
        ctx.fillStyle = grad;
        ctx.fillRect(bx, by, bw, bh);

        ctx.fillStyle = 'rgba(240, 235, 255, 0.16)';
        ctx.fillRect(bx, by, bw, 3);
        ctx.fillStyle = 'rgba(6, 4, 16, 0.45)';
        ctx.fillRect(bx, by + bh - 4, bw, 4);

        for (let g = 0; g < 16; g++) {
          ctx.fillStyle = g % 2 === 0 ? 'rgba(255,245,255,0.06)' : 'rgba(8,5,20,0.14)';
          ctx.fillRect(bx + Math.random() * (bw - 4), by + Math.random() * (bh - 4), 3, 2);
        }
      }
    }
  }

  // Grabado arquitectónico característico del bioma
  ctx.strokeStyle = pal.archStroke;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 242);
  ctx.lineTo(64, 122);
  ctx.quadraticCurveTo(128, 28, 192, 122);
  ctx.lineTo(192, 242);
  ctx.stroke();

  if (pal.accentType === 'frost') {
    // Vetas de hielo cristalino y grietas heladas
    ctx.strokeStyle = 'rgba(185, 242, 255, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const sx = 25 + i * 42;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + (i % 2 === 0 ? 18 : -16), 90 + (i % 3) * 40);
      ctx.lineTo(sx - 6, 175);
      ctx.stroke();
    }
  } else if (pal.accentType === 'water') {
    // Escurrimientos de bruma y ondas húmedas
    for (let i = 0; i < 14; i++) {
      const sx = Math.random() * 256;
      ctx.fillStyle = 'rgba(115, 220, 245, 0.18)';
      ctx.fillRect(sx, 0, 3 + Math.random() * 4, 120 + Math.random() * 136);
    }
  } else if (pal.accentType === 'lava') {
    // Grietas ardientes de magma recorriendo la piedra volcánica
    ctx.strokeStyle = 'rgba(255, 128, 42, 0.72)';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 5; i++) {
      const sx = 20 + i * 52;
      ctx.beginPath();
      ctx.moveTo(sx, 256);
      ctx.lineTo(sx + (i % 2 === 0 ? 18 : -16), 170);
      ctx.lineTo(sx - 4, 96);
      ctx.lineTo(sx + 10, 32);
      ctx.stroke();
    }
  } else if (pal.accentType === 'geode') {
    // Vetas de amatista brillante incrustadas en la roca de caverna
    for (let i = 0; i < 12; i++) {
      const cx = 20 + Math.random() * 216;
      const cy = 20 + Math.random() * 216;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(220, 130, 255, 0.52)' : 'rgba(255, 150, 215, 0.48)';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 14);
      ctx.lineTo(cx + 10, cy);
      ctx.lineTo(cx, cy + 14);
      ctx.lineTo(cx - 10, cy);
      ctx.closePath();
      ctx.fill();
    }
  } else if (pal.accentType === 'books') {
    // Marco dorado de biblioteca
    ctx.strokeStyle = 'rgba(255, 220, 130, 0.42)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 248, 248);
  } else if (pal.accentType === 'eclipse') {
    // Filigrana de vitral carmesí y estrella lunar en el centro
    ctx.strokeStyle = 'rgba(255, 115, 175, 0.48)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(128, 118, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 206, 115, 0.35)';
    ctx.beginPath();
    ctx.arc(128, 118, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Luna grabada + musgo en base
    ctx.strokeStyle = pal.archStroke;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(128, 114, 12, 0.3, Math.PI * 1.7);
    ctx.stroke();
  }

  // Detalle inferior orgánico (musgo, escarcha o bruma)
  for (let i = 0; i < 140; i++) {
    const [ar, ag, ab] = pal.accentRgb;
    ctx.fillStyle = `rgba(${ar + Math.random() * 24}, ${ag + Math.random() * 32}, ${ab + Math.random() * 24}, 0.42)`;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, 186 + Math.random() * 70, 2 + Math.random() * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTex(c);
}

export function createLunarStoneBumpTexture(biome = 'garden') {
  const { c, ctx } = makeCanvas(256);
  ctx.fillStyle = '#202020';
  ctx.fillRect(0, 0, 256, 256);

  if (biome === 'star_library') {
    // Estanterías de madera oscura con filas de libros mágicos de colores y bordes dorados
    ctx.fillStyle = '#24160d';
    ctx.fillRect(0, 0, 256, 256);
    const spineColors = ['#8c2d52', '#2d528c', '#2d7a5e', '#7a5a2d', '#5c3482', '#9c422c'];
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = shelf * 64;
      ctx.fillStyle = '#4a2e1b';
      ctx.fillRect(0, sy + 54, 256, 10);
      ctx.fillStyle = 'rgba(255, 220, 130, 0.35)';
      ctx.fillRect(0, sy + 54, 256, 2);

      let bx = 6;
      let bi = shelf * 7;
      while (bx < 244) {
        const bw = 12 + ((bi * 13) % 10);
        const bh = 36 + ((bi * 7) % 14);
        ctx.fillStyle = spineColors[bi % spineColors.length];
        ctx.fillRect(bx, sy + 54 - bh, bw, bh);
        ctx.fillStyle = 'rgba(255, 225, 140, 0.45)';
        ctx.fillRect(bx + 2, sy + 54 - bh + 5, bw - 4, 2);
        ctx.fillRect(bx + 2, sy + 54 - 8, bw - 4, 2);
        bx += bw + 3;
        bi += 1;
      }
    }
  } else if (biome === 'forest') {
    for (let x = 0; x < 256; x += 24) {
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(x + 2, 0, 20, 256);
    }
  } else {
    for (let r = 0; r < 4; r++) {
      const off = (r % 2) * 64;
      for (let col = -1; col < 3; col++) {
        ctx.fillStyle = '#cfcfcf';
        ctx.fillRect(col * 128 + off + 4, r * 64 + 4, 120, 56);
      }
    }
  }
  return toTex(c, { isBump: true });
}

export function createDarkHedgeTexture(biome = 'garden') {
  const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.garden;
  const { c, ctx } = makeCanvas(256);

  ctx.fillStyle = pal.hedgeBg;
  ctx.fillRect(0, 0, 256, 256);

  if (biome === 'ice_ruins' || biome === 'crystal_cavern') {
    // Muros de cristal facetado (hielo azul o amatista violeta)
    for (let i = 0; i < 65; i++) {
      const cx = Math.random() * 256;
      const cy = Math.random() * 256;
      const r = 18 + Math.random() * 34;
      ctx.fillStyle =
        biome === 'crystal_cavern'
          ? `rgba(${135 + Math.random() * 95}, ${55 + Math.random() * 65}, ${185 + Math.random() * 70}, 0.48)`
          : `rgba(${70 + Math.random() * 75}, ${145 + Math.random() * 85}, ${205 + Math.random() * 50}, 0.45)`;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.75, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.75, cy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle =
        biome === 'crystal_cavern' ? 'rgba(250, 200, 255, 0.4)' : 'rgba(225, 250, 255, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  } else {
    // Follaje multicapa del bioma
    const [lr, lg, lb] = pal.leafBase;
    for (let i = 0; i < 380; i++) {
      ctx.fillStyle = `rgb(${Math.max(8, lr - 10 + Math.random() * 14)}, ${Math.max(8, lg - 20 + Math.random() * 22)}, ${Math.max(8, lb - 14 + Math.random() * 20)})`;
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 5 + Math.random() * 9, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 480; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.random() * Math.PI);
      ctx.fillStyle = `rgb(${lr + Math.random() * 26}, ${lg + Math.random() * 36}, ${lb + Math.random() * 28})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 4 + Math.random() * 6, 2.5 + Math.random() * 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Espinas doradas/carmesí en el bioma Eclipse
    if (biome === 'eclipse') {
      ctx.strokeStyle = 'rgba(255, 110, 165, 0.42)';
      ctx.lineWidth = 2.2;
      for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * 28);
        ctx.quadraticCurveTo(128, i * 28 + (i % 2 === 0 ? 22 : -22), 256, i * 28);
        ctx.stroke();
      }
    }
  }

  // Flores / esporas / cristales luminosos propios del bioma
  for (let i = 0; i < 48; i++) {
    const rx = Math.random() * 256;
    const ry = Math.random() * 256;
    ctx.fillStyle = pal.bloomDots[i % pal.bloomDots.length];
    ctx.beginPath();
    ctx.arc(rx, ry, 2.6 + Math.random() * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.arc(rx - 0.8, ry - 0.8, 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTex(c);
}

export function createDarkHedgeBumpTexture(biome = 'garden') {
  const { c, ctx } = makeCanvas(256);
  ctx.fillStyle = '#383838';
  ctx.fillRect(0, 0, 256, 256);
  if (biome === 'ice_ruins') {
    for (let i = 0; i < 70; i++) {
      const shade = 120 + Math.floor(Math.random() * 130);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(Math.random() * 220, Math.random() * 220, 28, 28);
    }
  } else {
    for (let i = 0; i < 550; i++) {
      const shade = 110 + Math.floor(Math.random() * 130);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return toTex(c, { isBump: true });
}

export function createCobbleFloorTexture(biome = 'garden') {
  const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.garden;
  const { c, ctx } = makeCanvas(256);

  ctx.fillStyle = pal.floorBg;
  ctx.fillRect(0, 0, 256, 256);

  const [fr, fg, fb] = pal.floorTile;
  for (let row = 0; row < 4; row++) {
    const shift = (row % 2) * 32;
    for (let col = -1; col < 5; col++) {
      const x = col * 64 + shift + 4;
      const y = row * 64 + 4;
      const w = 56;
      const h = 56;
      const j = ((row * 19 + col * 29 + 90) % 20) - 10;

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, `rgb(${fr + j + 12}, ${fg + j + 10}, ${fb + j + 14})`);
      grad.addColorStop(1, `rgb(${Math.max(8, fr + j - 4)}, ${Math.max(8, fg + j - 4)}, ${Math.max(8, fb + j - 4)})`);
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, w, h, 8) : ctx.rect(x, y, w, h);
      ctx.fill();

      ctx.strokeStyle =
        biome === 'eclipse'
          ? 'rgba(255, 206, 128, 0.22)'
          : biome === 'ice_ruins'
            ? 'rgba(185, 238, 255, 0.25)'
            : 'rgba(215, 195, 255, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      for (let s = 0; s < 7; s++) {
        ctx.fillStyle = s % 2 === 0 ? 'rgba(255,245,255,0.06)' : 'rgba(8,4,16,0.16)';
        ctx.fillRect(x + 6 + Math.random() * (w - 14), y + 6 + Math.random() * (h - 14), 3, 3);
      }
    }
  }

  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = pal.floorFleck[i % pal.floorFleck.length];
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTex(c, { repeat: true });
}

export function createCobbleFloorBumpTexture() {
  const { c, ctx } = makeCanvas(256);
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    const shift = (row % 2) * 32;
    for (let col = -1; col < 5; col++) {
      ctx.fillStyle = '#dcdcdc';
      ctx.fillRect(col * 64 + shift + 5, row * 64 + 5, 54, 54);
    }
  }
  return toTex(c, { repeat: true, isBump: true });
}

export function createBiomeTextures(biome = 'garden') {
  return {
    stoneMap: createLunarStoneTexture(biome),
    stoneBump: createLunarStoneBumpTexture(biome),
    hedgeMap: createDarkHedgeTexture(biome),
    hedgeBump: createDarkHedgeBumpTexture(biome),
    floorMap: createCobbleFloorTexture(biome),
    floorBump: createCobbleFloorBumpTexture(),
  };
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
