import * as THREE from 'three';

function makeCanvas(size = 512) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return { c, ctx: c.getContext('2d') };
}

function toTex(c, { repeat = false, isBump = false } = {}) {
  const tex = new THREE.CanvasTexture(c);
  if (!isBump) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

// ==========================================================
// PALETAS CEL-SHADED DE CUENTO ILUSTRADO (OPCIÓN A)
// Colores más vivos, contrastados y legibles estilo Wind Waker / Animal Crossing
// ==========================================================
const BIOME_PALETTES = {
  garden: {
    mortar: '#1f1538',
    ink: '#170f2b',
    stoneTop: [122, 108, 162],
    stoneMid: [96, 86, 134],
    stoneBot: [68, 60, 102],
    archStroke: 'rgba(255, 224, 148, 0.72)',
    accentType: 'moss',
    accentRgb: [62, 168, 114],
    hedgeBg: '#15343c',
    leafBase: [42, 118, 96],
    leafHi: [94, 188, 144],
    bloomDots: ['#ff8fd0', '#e3a6ff', '#ffc4e6', '#ffe88c'],
    floorBg: '#23173d',
    floorTile: [82, 70, 118],
    floorFleck: ['rgba(255,226,158,0.42)', 'rgba(84,188,136,0.42)'],
  },
  mist: {
    mortar: '#10253b',
    ink: '#0b1a2b',
    stoneTop: [88, 146, 178],
    stoneMid: [64, 116, 148],
    stoneBot: [42, 82, 112],
    archStroke: 'rgba(155, 244, 255, 0.74)',
    accentType: 'water',
    accentRgb: [110, 224, 245],
    hedgeBg: '#103b48',
    leafBase: [38, 132, 148],
    leafHi: [98, 206, 218],
    bloomDots: ['#9cf8ff', '#baffef', '#d6f0ff', '#82e0ff'],
    floorBg: '#11293f',
    floorTile: [62, 108, 136],
    floorFleck: ['rgba(165,244,255,0.42)', 'rgba(92,190,218,0.36)'],
  },
  forest: {
    mortar: '#132619',
    ink: '#0d1b12',
    stoneTop: [118, 94, 72],
    stoneMid: [88, 70, 52],
    stoneBot: [56, 46, 36],
    archStroke: 'rgba(152, 255, 182, 0.74)',
    accentType: 'vines',
    accentRgb: [58, 186, 98],
    hedgeBg: '#102e1a',
    leafBase: [36, 128, 66],
    leafHi: [96, 206, 114],
    bloomDots: ['#9effc0', '#ffea85', '#7effdf', '#c0ff8c'],
    floorBg: '#152b1b',
    floorTile: [66, 98, 66],
    floorFleck: ['rgba(155,255,190,0.4)', 'rgba(255,232,132,0.36)'],
  },
  ice_ruins: {
    mortar: '#152952',
    ink: '#0e1d3c',
    stoneTop: [128, 172, 226],
    stoneMid: [94, 136, 196],
    stoneBot: [62, 94, 152],
    archStroke: 'rgba(208, 248, 255, 0.85)',
    accentType: 'frost',
    accentRgb: [188, 240, 255],
    hedgeBg: '#1c4270',
    leafBase: [96, 176, 232],
    leafHi: [178, 234, 255],
    bloomDots: ['#f0fcff', '#a8eeff', '#d6e2ff', '#ffffff'],
    floorBg: '#162b52',
    floorTile: [82, 118, 174],
    floorFleck: ['rgba(225,250,255,0.52)', 'rgba(148,208,255,0.4)'],
  },
  eclipse: {
    mortar: '#2a0e32',
    ink: '#1d0824',
    stoneTop: [152, 62, 138],
    stoneMid: [112, 42, 108],
    stoneBot: [72, 24, 76],
    archStroke: 'rgba(255, 214, 132, 0.82)',
    accentType: 'eclipse',
    accentRgb: [255, 114, 174],
    hedgeBg: '#2e0e30',
    leafBase: [114, 34, 100],
    leafHi: [192, 74, 154],
    bloomDots: ['#ff78b4', '#ffdc88', '#eca6ff', '#ff8fb0'],
    floorBg: '#240b2a',
    floorTile: [104, 42, 104],
    floorFleck: ['rgba(255,222,140,0.46)', 'rgba(255,134,192,0.42)'],
  },
  ember_crypt: {
    mortar: '#33120c',
    ink: '#210a06',
    stoneTop: [138, 72, 56],
    stoneMid: [102, 50, 40],
    stoneBot: [68, 30, 26],
    archStroke: 'rgba(255, 176, 86, 0.85)',
    accentType: 'lava',
    accentRgb: [255, 132, 58],
    hedgeBg: '#36130b',
    leafBase: [122, 46, 28],
    leafHi: [214, 96, 48],
    bloomDots: ['#ff9c42', '#ffdc78', '#ff6442', '#ffc62e'],
    floorBg: '#290f0a',
    floorTile: [96, 46, 38],
    floorFleck: ['rgba(255,152,68,0.5)', 'rgba(255,218,112,0.38)'],
  },
  star_library: {
    mortar: '#2b1b11',
    ink: '#1c110a',
    stoneTop: [148, 102, 66],
    stoneMid: [112, 74, 48],
    stoneBot: [76, 48, 32],
    archStroke: 'rgba(255, 228, 146, 0.84)',
    accentType: 'books',
    accentRgb: [248, 206, 112],
    hedgeBg: '#301d12',
    leafBase: [116, 74, 46],
    leafHi: [176, 122, 76],
    bloomDots: ['#ffe694', '#ff98c8', '#8ef0ff', '#d6b2ff'],
    floorBg: '#24170f',
    floorTile: [108, 74, 50],
    floorFleck: ['rgba(255,232,146,0.46)', 'rgba(204,162,255,0.36)'],
  },
  crystal_cavern: {
    mortar: '#22103d',
    ink: '#170a2b',
    stoneTop: [132, 82, 184],
    stoneMid: [96, 56, 146],
    stoneBot: [64, 34, 102],
    archStroke: 'rgba(238, 176, 255, 0.86)',
    accentType: 'geode',
    accentRgb: [228, 146, 255],
    hedgeBg: '#2a124d',
    leafBase: [154, 84, 214],
    leafHi: [220, 152, 255],
    bloomDots: ['#f6bcff', '#ffb0e2', '#c8f6ff', '#ffffff'],
    floorBg: '#1c0e34',
    floorTile: [88, 52, 132],
    floorFleck: ['rgba(240,174,255,0.5)', 'rgba(174,240,255,0.4)'],
  },
};

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
}

export function createLunarStoneTexture(biome = 'garden') {
  const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.garden;
  const { c, ctx } = makeCanvas(512);

  ctx.fillStyle = pal.mortar;
  ctx.fillRect(0, 0, 512, 512);

  if (biome === 'star_library') {
    // Estanterías ilustradas de cuento con libros vibrantes y filos dorados
    ctx.fillStyle = '#382214';
    ctx.fillRect(0, 0, 512, 512);
    const spineColors = ['#c94272', '#4278c9', '#38a87e', '#c99438', '#8a52c4', '#d45f42'];
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = shelf * 128;
      // Repisa con brillo superior y contorno de tinta
      ctx.fillStyle = '#6e4427';
      ctx.fillRect(0, sy + 106, 512, 22);
      ctx.fillStyle = '#a87042';
      ctx.fillRect(0, sy + 106, 512, 5);
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(0, sy + 106, 512, 22);

      let bx = 12;
      let bi = shelf * 7;
      while (bx < 490) {
        const bw = 24 + ((bi * 13) % 18);
        const bh = 72 + ((bi * 11) % 28);
        const by = sy + 106 - bh;
        ctx.fillStyle = spineColors[bi % spineColors.length];
        drawRoundedRect(ctx, bx, by, bw, bh, 4);
        ctx.fill();
        // Banda cel-shaded de luz a la izquierda del lomo
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.fillRect(bx + 2, by + 4, Math.max(4, bw * 0.28), bh - 8);
        // Adornos dorados
        ctx.fillStyle = '#ffe28a';
        ctx.fillRect(bx + 4, by + 12, bw - 8, 4);
        ctx.fillRect(bx + 4, by + bh - 16, bw - 8, 4);
        // Contorno de tinta
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2.5;
        drawRoundedRect(ctx, bx, by, bw, bh, 4);
        ctx.stroke();

        bx += bw + 5;
        bi += 1;
      }
    }
  } else if (biome === 'forest') {
    // Corteza estilizada de árboles mágicos con vetas limpias y enredaderas brillantes
    for (let x = 0; x < 512; x += 48) {
      const grad = ctx.createLinearGradient(x, 0, x + 44, 0);
      grad.addColorStop(0, `rgb(${pal.stoneBot[0]}, ${pal.stoneBot[1]}, ${pal.stoneBot[2]})`);
      grad.addColorStop(0.45, `rgb(${pal.stoneTop[0]}, ${pal.stoneTop[1]}, ${pal.stoneTop[2]})`);
      grad.addColorStop(1, `rgb(${pal.stoneMid[0]}, ${pal.stoneMid[1]}, ${pal.stoneMid[2]})`);
      ctx.fillStyle = grad;
      ctx.fillRect(x + 2, 0, 44, 512);
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, 0, 44, 512);
    }
    ctx.strokeStyle = 'rgba(98, 224, 132, 0.78)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    for (let v = 0; v < 4; v++) {
      ctx.beginPath();
      ctx.moveTo(v * 136 + 24, 0);
      ctx.bezierCurveTo(v * 136 + 84, 160, v * 136 - 24, 340, v * 136 + 64, 512);
      ctx.stroke();
    }
  } else {
    // Mampostería cel-shaded con bisel luminoso superior y contorno de tinta limpio
    for (let r = 0; r < 4; r++) {
      const off = (r % 2) * 128;
      for (let col = -1; col < 3; col++) {
        const bx = col * 256 + off + 8;
        const by = r * 128 + 8;
        const bw = 240;
        const bh = 112;
        const j = ((r * 17 + col * 31 + 100) % 22) - 11;

        const grad = ctx.createLinearGradient(bx, by, bx, by + bh);
        grad.addColorStop(
          0,
          `rgb(${Math.min(255, pal.stoneTop[0] + j)}, ${Math.min(255, pal.stoneTop[1] + j)}, ${Math.min(255, pal.stoneTop[2] + j)})`
        );
        grad.addColorStop(
          0.6,
          `rgb(${Math.min(255, pal.stoneMid[0] + j)}, ${Math.min(255, pal.stoneMid[1] + j)}, ${Math.min(255, pal.stoneMid[2] + j)})`
        );
        grad.addColorStop(
          1,
          `rgb(${Math.max(12, pal.stoneBot[0] + j)}, ${Math.max(12, pal.stoneBot[1] + j)}, ${Math.max(12, pal.stoneBot[2] + j)})`
        );

        drawRoundedRect(ctx, bx, by, bw, bh, 12);
        ctx.fillStyle = grad;
        ctx.fill();

        // Bisel cel-shaded arriba
        ctx.fillStyle = 'rgba(255, 250, 255, 0.24)';
        drawRoundedRect(ctx, bx + 6, by + 5, bw - 12, 14, 6);
        ctx.fill();

        // Sombra limpia abajo
        ctx.fillStyle = 'rgba(14, 8, 30, 0.34)';
        drawRoundedRect(ctx, bx + 6, by + bh - 16, bw - 12, 11, 5);
        ctx.fill();

        // Trazo de tinta estilizado
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, bx, by, bw, bh, 12);
        ctx.stroke();
      }
    }
  }

  // Arco arquitectónico ornamental estilizado
  ctx.strokeStyle = pal.archStroke;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(124, 486);
  ctx.lineTo(124, 244);
  ctx.quadraticCurveTo(256, 54, 388, 244);
  ctx.lineTo(388, 486);
  ctx.stroke();

  if (pal.accentType === 'frost') {
    ctx.strokeStyle = 'rgba(218, 250, 255, 0.78)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const sx = 48 + i * 82;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + (i % 2 === 0 ? 34 : -30), 175 + (i % 3) * 75);
      ctx.lineTo(sx - 12, 345);
      ctx.stroke();
    }
  } else if (pal.accentType === 'water') {
    for (let i = 0; i < 14; i++) {
      const sx = (i * 39 + 17) % 490;
      ctx.fillStyle = 'rgba(148, 240, 255, 0.28)';
      drawRoundedRect(ctx, sx, 0, 8 + (i % 3) * 4, 240 + (i % 4) * 58, 5);
      ctx.fill();
    }
  } else if (pal.accentType === 'lava') {
    ctx.strokeStyle = 'rgba(255, 148, 52, 0.9)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      const sx = 42 + i * 102;
      ctx.beginPath();
      ctx.moveTo(sx, 512);
      ctx.lineTo(sx + (i % 2 === 0 ? 32 : -28), 340);
      ctx.lineTo(sx - 8, 190);
      ctx.lineTo(sx + 18, 60);
      ctx.stroke();
    }
  } else if (pal.accentType === 'geode') {
    for (let i = 0; i < 12; i++) {
      const cx = 46 + ((i * 89) % 420);
      const cy = 46 + ((i * 131) % 420);
      ctx.fillStyle = i % 2 === 0 ? '#e59eff' : '#ffade2';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 26);
      ctx.lineTo(cx + 18, cy);
      ctx.lineTo(cx, cy + 26);
      ctx.lineTo(cx - 18, cy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  } else if (pal.accentType === 'eclipse') {
    ctx.strokeStyle = 'rgba(255, 146, 198, 0.78)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(256, 232, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 224, 134, 0.72)';
    ctx.beginPath();
    ctx.arc(256, 232, 16, 0, Math.PI * 2);
    ctx.fill();
  } else if (pal.accentType !== 'books') {
    // Emblema lunar cel-shaded
    ctx.strokeStyle = pal.archStroke;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(256, 224, 26, 0.35, Math.PI * 1.72);
    ctx.stroke();
  }

  // Racimos estilizados de musgo/escarcha en la base con contorno suave
  const [ar, ag, ab] = pal.accentRgb;
  for (let i = 0; i < 62; i++) {
    const mx = (i * 41 + 19) % 512;
    const my = 398 + ((i * 29) % 114);
    const r = 10 + (i % 5) * 4;
    ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, 0.72)`;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.beginPath();
    ctx.arc(mx - r * 0.25, my - r * 0.28, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Oclusión ambiental (AO) horneada en la base y cornisa superior para asentar los muros al suelo
  const aoBottom = ctx.createLinearGradient(0, 412, 0, 512);
  aoBottom.addColorStop(0, 'rgba(12, 6, 26, 0)');
  aoBottom.addColorStop(1, 'rgba(12, 6, 26, 0.56)');
  ctx.fillStyle = aoBottom;
  ctx.fillRect(0, 412, 512, 100);

  const aoTop = ctx.createLinearGradient(0, 0, 0, 42);
  aoTop.addColorStop(0, 'rgba(12, 6, 26, 0.36)');
  aoTop.addColorStop(1, 'rgba(12, 6, 26, 0)');
  ctx.fillStyle = aoTop;
  ctx.fillRect(0, 0, 512, 42);

  return toTex(c);
}

export function createLunarStoneBumpTexture(biome = 'garden') {
  const { c, ctx } = makeCanvas(256);
  ctx.fillStyle = '#242424';
  ctx.fillRect(0, 0, 256, 256);

  if (biome === 'star_library') {
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = shelf * 64;
      ctx.fillStyle = '#f0f0f0';
      ctx.fillRect(0, sy + 53, 256, 11);
      ctx.fillStyle = '#b4b4b4';
      ctx.fillRect(4, sy + 10, 248, 42);
    }
  } else if (biome === 'forest') {
    for (let x = 0; x < 256; x += 24) {
      ctx.fillStyle = '#d8d8d8';
      ctx.fillRect(x + 2, 0, 20, 256);
    }
  } else {
    for (let r = 0; r < 4; r++) {
      const off = (r % 2) * 64;
      for (let col = -1; col < 3; col++) {
        ctx.fillStyle = '#dfdfdf';
        drawRoundedRect(ctx, col * 128 + off + 5, r * 64 + 5, 118, 54, 6);
        ctx.fill();
      }
    }
  }
  return toTex(c, { isBump: true });
}

export function createDarkHedgeTexture(biome = 'garden') {
  const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.garden;
  const { c, ctx } = makeCanvas(512);

  ctx.fillStyle = pal.hedgeBg;
  ctx.fillRect(0, 0, 512, 512);

  if (biome === 'ice_ruins' || biome === 'crystal_cavern') {
    // Muros de cristal facetado estilo cel-shading con bordes brillantes
    for (let i = 0; i < 58; i++) {
      const cx = ((i * 97 + 23) % 512);
      const cy = ((i * 149 + 41) % 512);
      const r = 34 + (i % 5) * 14;
      ctx.fillStyle =
        biome === 'crystal_cavern'
          ? i % 2 === 0
            ? 'rgba(182, 92, 238, 0.72)'
            : 'rgba(226, 134, 255, 0.58)'
          : i % 2 === 0
            ? 'rgba(110, 198, 250, 0.72)'
            : 'rgba(178, 238, 255, 0.58)';
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.72, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.72, cy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  } else {
    // Racimos de follaje estilizados tipo cuento (sombra + cuerpo + brillo + tinta)
    const [lr, lg, lb] = pal.leafBase;
    const [hr, hg, hb] = pal.leafHi;
    for (let i = 0; i < 165; i++) {
      const x = (i * 73 + 17) % 512;
      const y = (i * 113 + 31) % 512;
      const rad = 22 + (i % 4) * 8;

      ctx.fillStyle = `rgb(${Math.max(10, lr - 18)}, ${Math.max(12, lg - 24)}, ${Math.max(12, lb - 18)})`;
      ctx.beginPath();
      ctx.arc(x, y + 6, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgb(${lr}, ${lg}, ${lb})`;
      ctx.beginPath();
      ctx.arc(x, y, rad * 0.92, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgb(${hr}, ${hg}, ${hb})`;
      ctx.beginPath();
      ctx.arc(x - rad * 0.22, y - rad * 0.25, rad * 0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, rad * 0.92, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    }

    if (biome === 'eclipse') {
      ctx.strokeStyle = 'rgba(255, 134, 188, 0.62)';
      ctx.lineWidth = 4.5;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * 68 + 16);
        ctx.quadraticCurveTo(256, i * 68 + (i % 2 === 0 ? 52 : -24), 512, i * 68 + 16);
        ctx.stroke();
      }
    }
  }

  // Flores / destellos estilizados con pétalos simples
  for (let i = 0; i < 36; i++) {
    const rx = (i * 137 + 40) % 480 + 16;
    const ry = (i * 193 + 22) % 480 + 16;
    const col = pal.bloomDots[i % pal.bloomDots.length];
    ctx.fillStyle = col;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(rx + Math.cos(a) * 5.5, ry + Math.sin(a) * 5.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Oclusión ambiental (AO) horneada en la base del seto
  const aoHedge = ctx.createLinearGradient(0, 400, 0, 512);
  aoHedge.addColorStop(0, 'rgba(8, 4, 20, 0)');
  aoHedge.addColorStop(1, 'rgba(8, 4, 20, 0.58)');
  ctx.fillStyle = aoHedge;
  ctx.fillRect(0, 400, 512, 112);

  return toTex(c);
}

export function createDarkHedgeBumpTexture(biome = 'garden') {
  const { c, ctx } = makeCanvas(256);
  ctx.fillStyle = '#383838';
  ctx.fillRect(0, 0, 256, 256);
  if (biome === 'ice_ruins' || biome === 'crystal_cavern') {
    for (let i = 0; i < 54; i++) {
      const shade = 140 + ((i * 23) % 110);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect((i * 47) % 220, (i * 71) % 220, 32, 32);
    }
  } else {
    for (let i = 0; i < 160; i++) {
      const shade = 135 + ((i * 19) % 115);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.arc((i * 37) % 256, (i * 59) % 256, 10 + (i % 5) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return toTex(c, { isBump: true });
}

export function createCobbleFloorTexture(biome = 'garden') {
  const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.garden;
  const { c, ctx } = makeCanvas(512);

  ctx.fillStyle = pal.floorBg;
  ctx.fillRect(0, 0, 512, 512);

  const [fr, fg, fb] = pal.floorTile;
  for (let row = 0; row < 4; row++) {
    const shift = (row % 2) * 64;
    for (let col = -1; col < 5; col++) {
      const x = col * 128 + shift + 8;
      const y = row * 128 + 8;
      const w = 112;
      const h = 112;
      const j = ((row * 19 + col * 29 + 90) % 22) - 11;

      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(
        0,
        `rgb(${Math.min(255, fr + j + 18)}, ${Math.min(255, fg + j + 16)}, ${Math.min(255, fb + j + 20)})`
      );
      grad.addColorStop(
        1,
        `rgb(${Math.max(12, fr + j - 8)}, ${Math.max(12, fg + j - 8)}, ${Math.max(12, fb + j - 6)})`
      );
      ctx.fillStyle = grad;

      drawRoundedRect(ctx, x, y, w, h, 16);
      ctx.fill();

      // Brillo diagonal cel-shaded
      ctx.fillStyle = 'rgba(255, 252, 255, 0.14)';
      drawRoundedRect(ctx, x + 8, y + 8, w - 26, 18, 8);
      ctx.fill();

      // Contorno de tinta limpio + filete brillante
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, x, y, w, h, 16);
      ctx.stroke();

      ctx.strokeStyle =
        biome === 'eclipse'
          ? 'rgba(255, 214, 134, 0.34)'
          : biome === 'ice_ruins'
            ? 'rgba(205, 246, 255, 0.42)'
            : 'rgba(235, 218, 255, 0.22)';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, x + 5, y + 5, w - 10, h - 10, 12);
      ctx.stroke();
    }
  }

  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = pal.floorFleck[i % pal.floorFleck.length];
    ctx.beginPath();
    ctx.arc((i * 83 + 15) % 512, (i * 127 + 29) % 512, 3.5 + (i % 4) * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTex(c, { repeat: true });
}

export function createCobbleFloorBumpTexture() {
  const { c, ctx } = makeCanvas(256);
  ctx.fillStyle = '#1e1e1e';
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    const shift = (row % 2) * 32;
    for (let col = -1; col < 5; col++) {
      ctx.fillStyle = '#e0e0e0';
      drawRoundedRect(ctx, col * 64 + shift + 5, row * 64 + 5, 54, 54, 7);
      ctx.fill();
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

const glowTextureCache = new Map();

export function createGlowTexture(color = 'rgba(255,215,140,0.85)') {
  const cached = glowTextureCache.get(color);
  if (cached) return cached;

  const { c, ctx } = makeCanvas(128);

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, color.replace(/0\.\d+\)/, '0.28)'));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(c);
  glowTextureCache.set(color, tex);
  return tex;
}

/**
 * Sello mágico ilustrado de alta resolución para el suelo de la Arena de Combate.
 */
export function createArenaFloorTexture() {
  const { c, ctx } = makeCanvas(512);
  const cx = 256;
  const cy = 256;

  // Base radial de losas nocturnas
  const bg = ctx.createRadialGradient(cx, cy, 24, cx, cy, 256);
  bg.addColorStop(0, '#3e296b');
  bg.addColorStop(0.65, '#271947');
  bg.addColorStop(1, '#180e2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Anillos de adoquines concéntricos con líneas de tinta
  ctx.strokeStyle = 'rgba(18, 9, 34, 0.72)';
  ctx.lineWidth = 3;
  [85, 145, 200, 244].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 85, cy + Math.sin(a) * 85);
    ctx.lineTo(cx + Math.cos(a) * 244, cy + Math.sin(a) * 244);
    ctx.stroke();
  }

  // Sello dorado rúnico central (estrella lunar de 8 puntas + círculos mágicos)
  ctx.strokeStyle = 'rgba(255, 218, 128, 0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 192, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 166, 216, 0.58)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 164, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 224, 140, 0.68)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? 156 : 64;
    const a = (i / 16) * Math.PI * 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  // Rombos luminosos alrededor del borde
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 178;
    const ry = cy + Math.sin(a) * 178;
    ctx.fillStyle = i % 2 === 0 ? '#ffe68c' : '#ff9ed4';
    ctx.beginPath();
    ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTex(c);
}

/**
 * Baldosas cálidas de cocina hogareña estilo cuento ilustrado.
 */
export function createKitchenFloorTexture() {
  const { c, ctx } = makeCanvas(512);
  const tile = 64;
  for (let r = 0; r < 8; r++) {
    for (let col = 0; col < 8; col++) {
      const even = (r + col) % 2 === 0;
      ctx.fillStyle = even ? '#5b3c6e' : '#3a244a';
      ctx.fillRect(col * tile, r * tile, tile, tile);
      ctx.fillStyle = even ? 'rgba(255, 232, 200, 0.12)' : 'rgba(255, 200, 230, 0.06)';
      ctx.fillRect(col * tile + 4, r * tile + 4, tile - 8, 10);
      ctx.strokeStyle = '#1f122b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(col * tile, r * tile, tile, tile);
    }
  }
  return toTex(c, { repeat: true });
}

/**
 * Pared azulejada cálida estilo cocina acogedora con cenefa dorada.
 */
export function createKitchenWallTexture() {
  const { c, ctx } = makeCanvas(512);
  ctx.fillStyle = '#5c3c5f';
  ctx.fillRect(0, 0, 512, 512);

  // Mitad superior con papel tapiz sutil de estrellitas cálidas
  for (let y = 24; y < 260; y += 54) {
    for (let x = 24; x < 500; x += 54) {
      ctx.fillStyle = 'rgba(255, 224, 155, 0.24)';
      ctx.beginPath();
      ctx.arc(x + ((y / 54) % 2) * 24, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Cenefa de madera dorada
  ctx.fillStyle = '#8f5832';
  ctx.fillRect(0, 268, 512, 22);
  ctx.fillStyle = '#f2c572';
  ctx.fillRect(0, 272, 512, 4);

  // Azulejos cerámicos crema-lila en la mitad inferior
  for (let row = 0; row < 4; row++) {
    const off = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const x = col * 64 + off + 3;
      const y = 294 + row * 54 + 3;
      ctx.fillStyle = (row + col) % 2 === 0 ? '#78507d' : '#68436e';
      drawRoundedRect(ctx, x, y, 58, 48, 6);
      ctx.fill();
      ctx.strokeStyle = '#2b1633';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }

  return toTex(c, { repeat: true });
}
