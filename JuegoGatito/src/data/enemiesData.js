export const ENEMY_ARCHETYPES = {
  celos: {
    key: 'celos',
    name: 'Los Celos',
    baseHp: 58,
    baseAtk: 10,
    baseDef: 3,
    baseXp: 30,
    quotes: ['“¿Y si alguien más le importa?”', '“Seguro te oculta algo...”'],
  },
  vacio: {
    key: 'vacio',
    name: 'El Vacío',
    baseHp: 66,
    baseAtk: 11,
    baseDef: 4,
    baseXp: 34,
    quotes: ['“Todo aquí adentro está tan frío...”', '“¿Para qué intentarlo?”'],
  },
  duda: {
    key: 'duda',
    name: 'La Duda',
    baseHp: 68,
    baseAtk: 12,
    baseDef: 4,
    baseXp: 38,
    quotes: ['“¿De verdad crees que te quiere?”', '“¿Qué tal si te equivocas?”'],
  },
  silencio: {
    key: 'silencio',
    name: 'El Silencio Frío',
    baseHp: 78,
    baseAtk: 13,
    baseDef: 6,
    baseXp: 42,
    quotes: ['“Mejor no digas lo que sientes...”', '“Aléjate antes de que duela...”'],
  },
  rabia: {
    key: 'rabia',
    name: 'La Ira Ardiente',
    baseHp: 82,
    baseAtk: 15,
    baseDef: 5,
    baseXp: 48,
    quotes: ['“¡Todo me hace estallar por dentro!”', '“¡No te acerques o te quemarás!”'],
  },
  miedo: {
    key: 'miedo',
    name: 'El Miedo Nocturno',
    baseHp: 64,
    baseAtk: 13,
    baseDef: 4,
    baseXp: 39,
    quotes: ['“Algo malo va a pasar en la oscuridad...”', '“¡Huye antes de perderlo todo!”'],
  },
  culpa: {
    key: 'culpa',
    name: 'La Culpa Pesada',
    baseHp: 90,
    baseAtk: 13,
    baseDef: 7,
    baseXp: 50,
    quotes: ['“Todo fue por tu error...”', '“Carga con este peso para siempre...”'],
  },
  nostalgia: {
    key: 'nostalgia',
    name: 'La Nostalgia Rota',
    baseHp: 74,
    baseAtk: 12,
    baseDef: 5,
    baseXp: 44,
    quotes: ['“Antes todo era más fácil...”', '“El tiempo solo se lleva lo bonito...”'],
  },
  orgullo: {
    key: 'orgullo',
    name: 'El Orgullo Helado',
    baseHp: 94,
    baseAtk: 16,
    baseDef: 8,
    baseXp: 56,
    quotes: ['“Jamás pidas perdón primero...”', '“Muestra frialdad, no cariño...”'],
  },
  desvelo: {
    key: 'desvelo',
    name: 'El Desvelo',
    baseHp: 68,
    baseAtk: 12,
    baseDef: 4,
    baseXp: 40,
    quotes: ['“Son las 3 AM y sigues pensando en eso...”', '“Esta noche tampoco podrás descansar...”'],
  },
  desconfianza: {
    key: 'desconfianza',
    name: 'La Desconfianza',
    baseHp: 74,
    baseAtk: 13,
    baseDef: 5,
    baseXp: 43,
    quotes: ['“¿Y si sus promesas solo son palabras?”', '“No bajes la guardia o saldrás herida...”'],
  },
  distancia: {
    key: 'distancia',
    name: 'La Distancia',
    baseHp: 80,
    baseAtk: 13,
    baseDef: 6,
    baseXp: 46,
    quotes: ['“Están demasiado lejos para entenderse...”', '“Cada paso solo los separa más...”'],
  },
  inseguridad: {
    key: 'inseguridad',
    name: 'La Inseguridad',
    baseHp: 66,
    baseAtk: 12,
    baseDef: 4,
    baseXp: 39,
    quotes: ['“¿Y si no soy suficiente para él?”', '“Mira todas tus grietas en el espejo...”'],
  },
  rencor: {
    key: 'rencor',
    name: 'El Rencor',
    baseHp: 88,
    baseAtk: 16,
    baseDef: 6,
    baseXp: 52,
    quotes: ['“Recuerda cada herida, no perdones...”', '“Deja que las espinas cierren tu corazón...”'],
  },
  rutina: {
    key: 'rutina',
    name: 'La Rutina Gris',
    baseHp: 84,
    baseAtk: 12,
    baseDef: 7,
    baseXp: 47,
    quotes: ['“Todos los días son iguales y grises...”', '“La chispa siempre se apaga con el tiempo...”'],
  },
  soledad: {
    key: 'soledad',
    name: 'La Soledad',
    baseHp: 210,
    baseAtk: 21,
    baseDef: 10,
    baseXp: 240,
    quotes: ['“Nadie se queda para siempre...”', '“¡Déjalo solo en su tristeza!”'],
  },
  robinson: {
    key: 'robinson',
    name: 'Perro Callejero Robinson',
    baseHp: 138,
    baseAtk: 17,
    baseDef: 7,
    baseXp: 135,
    quotes: [
      '“¡Guau! ¡Esta calle es mía, gatita, paga el peaje o corre!”',
      '“¡Soy Robinson, el rey del callejón! Nadie pasa sin ladrar primero.”',
      '“¿Llevas atún en esa mochila? ¡Suelta ese botín ahora mismo!”',
    ],
  },
  luz_mafiosa: {
    key: 'luz_mafiosa',
    name: 'Gata Mafiosa Luz',
    baseHp: 130,
    baseAtk: 18,
    baseDef: 6,
    baseXp: 140,
    quotes: [
      '“Cariño, aquí nada se mueve sin el permiso de la Familia Luz.”',
      '“Bonito moño rosa… sería una lástima que se despeinara.”',
      '“Negocios son negocios, gatita. ¡Veamos si tienes garra!”',
    ],
  },
  celos_retrospectivos: {
    key: 'celos_retrospectivos',
    name: 'Celos Retrospectivos',
    baseHp: 76,
    baseAtk: 13,
    baseDef: 5,
    baseXp: 46,
    quotes: [
      '“¿Y cómo era todo antes de conocerte?”',
      '“El pasado siempre vuelve a susurrarte al oído…”',
      '“No puedes borrar lo que existió ayer…”',
    ],
  },
  apego_ansioso: {
    key: 'apego_ansioso',
    name: 'El Apego Ansioso',
    baseHp: 72,
    baseAtk: 13,
    baseDef: 4,
    baseXp: 44,
    quotes: [
      '“¡No te alejes ni un segundo o me romperé!”',
      '“¿Por qué tardaste tanto en responder?”',
    ],
  },
  sobrepensar: {
    key: 'sobrepensar',
    name: 'El Sobrepensamiento',
    baseHp: 70,
    baseAtk: 12,
    baseDef: 5,
    baseXp: 42,
    quotes: [
      '“Y si pasa esto… ¿y si en realidad piensa aquello?”',
      '“¡Da mil vueltas más a esa misma idea!”',
    ],
  },
  herida_pasado: {
    key: 'herida_pasado',
    name: 'La Herida del Pasado',
    baseHp: 88,
    baseAtk: 15,
    baseDef: 7,
    baseXp: 52,
    quotes: [
      '“Ya te lastimaron antes… volverá a pasar.”',
      '“Cierra tu corazón para que no vuelva a doler.”',
    ],
  },
  miedo_fallar: {
    key: 'miedo_fallar',
    name: 'El Miedo a Fallar',
    baseHp: 74,
    baseAtk: 13,
    baseDef: 5,
    baseXp: 45,
    quotes: [
      '“¿Y si no eres suficiente esta vez?”',
      '“Un solo error y todo se desmoronará…”',
    ],
  },
  autosabotaje: {
    key: 'autosabotaje',
    name: 'El Autosabotaje',
    baseHp: 86,
    baseAtk: 16,
    baseDef: 6,
    baseXp: 54,
    quotes: [
      '“Mejor aléjalo tú antes de que te duela.”',
      '“Rompe el espejo antes de ver tus grietas.”',
    ],
  },
  gata_salvaje: {
    key: 'gata_salvaje',
    name: 'Gata Salvaje',
    baseHp: 70,
    baseAtk: 15,
    baseDef: 4,
    baseXp: 52,
    quotes: [
      '“¡Mrrrraw! ¡Este territorio es mío, gatita de moño!”',
      '“¡Te vi desde lejos y no te vas a escapar sin pelear!”',
      '“¡Vamos a ver quién tiene las garras más rápidas!”',
    ],
  },
};

export function createEnemyInstance({
  id,
  key,
  gx,
  gz,
  levelIndex = 0,
  isBoss = false,
  isGuardian = false,
  isRoamingBoss = false,
  customName = null,
}) {
  const arch = ENEMY_ARCHETYPES[key] || ENEMY_ARCHETYPES.celos;
  // Escala progresiva: cada mapa se vuelve notablemente más exigente (sin morir de 1 golpe)
  const hpLevelScale = 1 + levelIndex * 0.34 + levelIndex * levelIndex * 0.042;
  const atkLevelScale = 1 + levelIndex * 0.24 + levelIndex * levelIndex * 0.024;
  const defLevelScale = 1 + levelIndex * 0.3 + levelIndex * levelIndex * 0.022;
  const roleHpMult = isBoss ? 1.38 : isGuardian ? 1.55 : isRoamingBoss ? 1.28 : 1;
  const roleAtkMult = isBoss ? 1.22 : isGuardian ? 1.2 : isRoamingBoss ? 1.16 : 1;
  const roleDefMult = isBoss ? 1.3 : isGuardian ? 1.2 : isRoamingBoss ? 1.15 : 1;

  const hp = Math.round(arch.baseHp * hpLevelScale * roleHpMult);
  const atk = Math.round(arch.baseAtk * atkLevelScale * roleAtkMult);
  const def = Math.round((arch.baseDef ?? 4) * defLevelScale * roleDefMult);
  const xp = Math.round(
    arch.baseXp * (1 + levelIndex * 0.22) * (isGuardian ? 1.6 : isBoss ? 2 : isRoamingBoss ? 1.5 : 1)
  );
  const enemyLevel = Math.max(1, levelIndex * 2 + (isBoss ? 5 : isGuardian || isRoamingBoss ? 3 : 1));

  return {
    id,
    type: 'enemy',
    gx,
    gz,
    key: arch.key,
    name: customName || (isGuardian ? `Guardián · ${arch.name}` : arch.name),
    level: enemyLevel,
    levelIndex,
    hp,
    maxHp: hp,
    atk,
    def,
    xp,
    isBoss: Boolean(isBoss || isGuardian || isRoamingBoss),
    isFinalBoss: Boolean(isBoss),
    isGuardian: Boolean(isGuardian),
    isRoamingBoss: Boolean(isRoamingBoss),
    isRelentlessHunter: arch.key === 'gata_salvaje',
    quotes: [...arch.quotes],
  };
}

export const ENEMIES_DATA = [
  createEnemyInstance({ id: 'enemy-celos', key: 'celos', gx: 3, gz: 3, levelIndex: 0 }),
  createEnemyInstance({ id: 'enemy-vacio', key: 'vacio', gx: 7, gz: 5, levelIndex: 0 }),
  createEnemyInstance({ id: 'enemy-duda', key: 'duda', gx: 11, gz: 7, levelIndex: 0 }),
  createEnemyInstance({ id: 'enemy-silencio', key: 'silencio', gx: 5, gz: 11, levelIndex: 0 }),
  createEnemyInstance({
    id: 'enemy-soledad',
    key: 'soledad',
    gx: 9,
    gz: 11,
    levelIndex: 4,
    isBoss: true,
  }),
];

export const ENEMY_VISUALS = {
  celos: { main: 0x114d38, glow: 'rgba(70,235,165,0.85)', eye: 0x7dffb3 },
  vacio: { main: 0x161224, glow: 'rgba(155,140,195,0.85)', eye: 0xd9cef5 },
  duda: { main: 0x1c2b5e, glow: 'rgba(115,155,255,0.85)', eye: 0xa8c8ff },
  silencio: { main: 0x1c3f63, glow: 'rgba(135,230,255,0.85)', eye: 0xd4f8ff },
  rabia: { main: 0x6b1414, glow: 'rgba(255,105,60,0.9)', eye: 0xffae42 },
  miedo: { main: 0x1e1136, glow: 'rgba(180,115,255,0.85)', eye: 0xffe46b },
  culpa: { main: 0x3b2d22, glow: 'rgba(215,155,95,0.82)', eye: 0xffc478 },
  nostalgia: { main: 0x3a2654, glow: 'rgba(235,190,130,0.85)', eye: 0xffe09c },
  orgullo: { main: 0x2d3047, glow: 'rgba(255,220,115,0.88)', eye: 0xffe885 },
  desvelo: { main: 0x13223b, glow: 'rgba(145,215,255,0.85)', eye: 0xfff5a8 },
  desconfianza: { main: 0x261d3a, glow: 'rgba(195,150,255,0.85)', eye: 0x7df9ff },
  distancia: { main: 0x142b47, glow: 'rgba(120,195,255,0.85)', eye: 0xbde6ff },
  inseguridad: { main: 0x2f2542, glow: 'rgba(220,195,255,0.85)', eye: 0xffc2e2 },
  rencor: { main: 0x451226, glow: 'rgba(235,85,120,0.88)', eye: 0xff809f },
  rutina: { main: 0x2e333d, glow: 'rgba(175,185,205,0.8)', eye: 0xd8e0f0 },
  soledad: { main: 0x180a29, glow: 'rgba(205,120,255,0.9)', eye: 0xff73a8 },
  robinson: { main: 0x8a5228, glow: 'rgba(255,165,75,0.92)', eye: 0xffd166 },
  luz_mafiosa: { main: 0x241736, glow: 'rgba(255,195,115,0.92)', eye: 0xffe066 },
  celos_retrospectivos: { main: 0x125e52, glow: 'rgba(90,245,205,0.88)', eye: 0x9efce2 },
  apego_ansioso: { main: 0x6e1f52, glow: 'rgba(255,125,195,0.88)', eye: 0xffa8db },
  sobrepensar: { main: 0x3b1f73, glow: 'rgba(180,145,255,0.9)', eye: 0xd8b4fe },
  herida_pasado: { main: 0x5c1824, glow: 'rgba(255,105,120,0.88)', eye: 0xff8fa3 },
  miedo_fallar: { main: 0x1b3263, glow: 'rgba(130,195,255,0.88)', eye: 0xa5f3fc },
  autosabotaje: { main: 0x291a36, glow: 'rgba(240,130,195,0.9)', eye: 0xf472b6 },
  gata_salvaje: { main: 0xc25e21, glow: 'rgba(255,145,60,0.92)', eye: 0xffe066 },
};

export const ENEMY_SVGS = {
  celos: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(70,235,165,0.45)]">
    <path d="M30 98 L40 60 L70 60 L80 98 L68 90 L55 98 L42 90 Z" fill="#09241b" stroke="#45e8a4" stroke-width="1.8"/>
    <path d="M34 68 L14 78 L20 66 M14 78 L22 82 M76 68 L96 78 L90 66 M96 78 L88 82" stroke="#7dffb3" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M32 42 L18 12 L46 28 Z M78 42 L92 12 L64 28 Z" fill="#0f3d2e" stroke="#45e8a4" stroke-width="2"/>
    <path d="M23 22 L18 12 L29 19 Z M87 22 L92 12 L81 19 Z" fill="#7dffb3"/>
    <ellipse cx="55" cy="48" rx="25" ry="21" fill="#0e3327" stroke="#45e8a4" stroke-width="2.2"/>
    <path d="M37 42 L50 48 L39 51 Z M73 42 L60 48 L71 51 Z" fill="#7dffb3"/>
    <path d="M43 59 Q55 53 67 59" stroke="#7dffb3" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  </svg>`,
  vacio: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(165,140,215,0.5)]">
    <path d="M24 98 L34 46 L76 46 L86 98 L72 88 L55 100 L38 88 Z" fill="#130f20" stroke="#9b87c7" stroke-width="2"/>
    <path d="M34 56 Q16 66 18 82 Q28 76 36 68 Z M76 56 Q94 66 92 82 Q82 76 74 68 Z" fill="#1a142d" stroke="#9b87c7" stroke-width="1.6"/>
    <circle cx="55" cy="70" r="14" fill="#07050d" stroke="#b99eff" stroke-width="2.2"/>
    <path d="M55 62 L61 70 L55 78 L49 70 Z" fill="#d9cef5"/>
    <path d="M33 48 Q55 6 77 48 Q55 55 33 48 Z" fill="#18122b" stroke="#b99eff" stroke-width="2"/>
    <ellipse cx="55" cy="39" rx="12" ry="11" fill="#07050d"/>
    <circle cx="49" cy="39" r="3" fill="#e6dcff"/>
    <circle cx="61" cy="39" r="3" fill="#e6dcff"/>
  </svg>`,
  duda: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(115,155,255,0.5)]">
    <text x="55" y="24" text-anchor="middle" fill="#a8c8ff" font-size="22" font-weight="900">?</text>
    <path d="M28 100 L40 58 L70 58 L82 100 Z" fill="#15224a" stroke="#759eff" stroke-width="2"/>
    <path d="M33 60 L43 52 L55 62 L67 52 L77 60 L66 68 L55 62 L44 68 Z" fill="#1e3169" stroke="#96baff" stroke-width="1.5"/>
    <g transform="rotate(6 55 44)">
      <ellipse cx="55" cy="44" rx="19" ry="18" fill="#121c3d" stroke="#759eff" stroke-width="2"/>
      <ellipse cx="55" cy="45" rx="14" ry="15" fill="#d5e5ff"/>
      <circle cx="48" cy="43" r="3.6" fill="#1a2f6b"/>
      <rect x="57" y="41" width="8" height="3.2" rx="1.5" fill="#1a2f6b"/>
      <path d="M49 52 Q55 49 61 53" stroke="#1a2f6b" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </g>
    <circle cx="22" cy="70" r="6" fill="#8cb3ff" opacity="0.85"/>
    <circle cx="88" cy="64" r="6" fill="#8cb3ff" opacity="0.85"/>
    <circle cx="18" cy="42" r="3.5" fill="#c7ddff"/>
    <circle cx="92" cy="40" r="3.5" fill="#c7ddff"/>
  </svg>`,
  silencio: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(135,230,255,0.5)]">
    <polygon points="36,56 74,56 64,98 46,98" fill="#13314d" stroke="#8ce6ff" stroke-width="2"/>
    <polygon points="14,56 38,46 34,68" fill="#1e4b73" stroke="#b5f2ff" stroke-width="2"/>
    <polygon points="96,56 72,46 76,68" fill="#1e4b73" stroke="#b5f2ff" stroke-width="2"/>
    <polygon points="18,74 26,86 18,96 10,86" fill="#78dfff"/>
    <polygon points="92,74 100,86 92,96 84,86" fill="#78dfff"/>
    <polygon points="55,10 72,26 68,54 42,54 38,26" fill="#1c4469" stroke="#a6eeff" stroke-width="2.2"/>
    <rect x="44" y="32" width="8" height="3" fill="#d4f8ff"/>
    <rect x="58" y="32" width="8" height="3" fill="#d4f8ff"/>
    <rect x="41" y="43" width="28" height="4.5" rx="2" fill="#8ce6ff" stroke="#ffffff" stroke-width="0.9"/>
  </svg>`,
  rabia: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(255,105,60,0.6)]">
    <path d="M26 98 L36 52 L74 52 L84 98 L68 88 L55 100 L42 88 Z" fill="#4a0d0d" stroke="#ff6b3d" stroke-width="2"/>
    <path d="M32 38 Q12 22 22 8 Q34 20 44 28 Z M78 38 Q98 22 88 8 Q76 20 66 28 Z" fill="#ff7c38" stroke="#ffe19c" stroke-width="1.6"/>
    <circle cx="20" cy="74" r="10" fill="#ff5526" stroke="#ffcf75" stroke-width="2"/>
    <circle cx="90" cy="74" r="10" fill="#ff5526" stroke="#ffcf75" stroke-width="2"/>
    <ellipse cx="55" cy="46" rx="23" ry="20" fill="#5e1212" stroke="#ff7c38" stroke-width="2.2"/>
    <path d="M38 40 L51 47 L38 49 Z M72 40 L59 47 L72 49 Z" fill="#ffe169"/>
    <path d="M42 58 L48 54 L55 59 L62 54 L68 58" stroke="#ffae42" stroke-width="2.4" fill="none"/>
    <path d="M55 68 L63 77 L55 86 L47 77 Z" fill="#ffae42"/>
  </svg>`,
  miedo: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(180,115,255,0.55)]">
    <path d="M36 58 Q10 42 12 72 M36 68 Q12 74 16 96 M74 58 Q100 42 98 72 M74 68 Q98 74 94 96" stroke="#a974ff" stroke-width="3" stroke-linecap="round" fill="none"/>
    <ellipse cx="55" cy="58" rx="28" ry="30" fill="#170d2b" stroke="#b473ff" stroke-width="2.2"/>
    <circle cx="43" cy="46" r="5" fill="#ffe46b"/><circle cx="67" cy="46" r="5" fill="#ffe46b"/>
    <circle cx="37" cy="58" r="3" fill="#ffe46b"/><circle cx="73" cy="58" r="3" fill="#ffe46b"/>
    <circle cx="49" cy="36" r="2.5" fill="#ffe46b"/><circle cx="61" cy="36" r="2.5" fill="#ffe46b"/>
    <path d="M42 70 Q48 64 55 70 Q62 64 68 70" stroke="#d4b3ff" stroke-width="2.2" fill="none"/>
  </svg>`,
  culpa: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(215,155,95,0.5)]">
    <path d="M26 98 L36 46 L74 46 L84 98 Z" fill="#2e2219" stroke="#d99f62" stroke-width="2"/>
    <path d="M30 62 L80 76 M80 62 L30 76" stroke="#ffbd73" stroke-width="3.2" stroke-dasharray="6 3"/>
    <circle cx="86" cy="84" r="11" fill="#3d2d20" stroke="#ffbd73" stroke-width="2.2"/>
    <path d="M36 46 Q55 12 74 46 Z" fill="#3d2d20" stroke="#e6b073" stroke-width="2"/>
    <ellipse cx="48" cy="40" rx="3.8" ry="2.6" fill="#ffc478" transform="rotate(-18 48 40)"/>
    <ellipse cx="62" cy="40" rx="3.8" ry="2.6" fill="#ffc478" transform="rotate(18 62 40)"/>
  </svg>`,
  nostalgia: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(235,190,130,0.5)]">
    <circle cx="55" cy="44" r="32" fill="none" stroke="#ffd894" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.75"/>
    <path d="M32 98 L40 54 L70 54 L78 98 L64 90 L55 98 L46 90 Z" fill="#2c1d42" stroke="#f0c27b" stroke-width="2"/>
    <polygon points="45,58 65,58 55,72 65,86 45,86 55,72" fill="#ffe09c" stroke="#fff3d1" stroke-width="1.5"/>
    <ellipse cx="55" cy="36" rx="18" ry="16" fill="#35224f" stroke="#f0c27b" stroke-width="2"/>
    <circle cx="48" cy="36" r="3.5" fill="#ffe09c"/><circle cx="62" cy="36" r="3.5" fill="#ffe09c"/>
  </svg>`,
  orgullo: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(255,220,115,0.55)]">
    <line x1="90" y1="12" x2="86" y2="100" stroke="#ffe885" stroke-width="3.2" stroke-linecap="round"/>
    <polygon points="90,8 96,24 84,24" fill="#fff2b2"/>
    <path d="M24 100 L34 48 L76 48 L82 100 Z" fill="#232538" stroke="#ffd970" stroke-width="2"/>
    <polygon points="34,48 55,10 76,48" fill="#2f324a" stroke="#ffe885" stroke-width="2.2"/>
    <polygon points="42,36 68,36 62,56 48,56" fill="#f7d674" stroke="#fff6cc" stroke-width="1.4"/>
    <line x1="46" y1="43" x2="53" y2="45" stroke="#1b1c2b" stroke-width="2.6"/>
    <line x1="64" y1="43" x2="57" y2="45" stroke="#1b1c2b" stroke-width="2.6"/>
  </svg>`,
  desvelo: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(145,215,255,0.55)]">
    <path d="M12 66 Q26 42 40 60 Q28 78 12 66 Z M98 66 Q84 42 70 60 Q82 78 98 66 Z" fill="#182e52" stroke="#91d7ff" stroke-width="2"/>
    <ellipse cx="55" cy="60" rx="24" ry="30" fill="#12213b" stroke="#91d7ff" stroke-width="2.2"/>
    <path d="M36 34 L28 16 L46 28 Z M74 34 L82 16 L64 28 Z" fill="#182e52" stroke="#91d7ff" stroke-width="1.8"/>
    <circle cx="45" cy="46" r="8.5" fill="#fff5a8" stroke="#91d7ff" stroke-width="2"/>
    <circle cx="65" cy="46" r="8.5" fill="#fff5a8" stroke="#91d7ff" stroke-width="2"/>
    <circle cx="45" cy="46" r="3" fill="#0d1729"/><circle cx="65" cy="46" r="3" fill="#0d1729"/>
    <polygon points="55,53 59,60 51,60" fill="#ffd166"/>
  </svg>`,
  desconfianza: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(125,249,255,0.5)]">
    <path d="M26 98 L36 52 L74 52 L84 98 Z" fill="#1d1530" stroke="#a68cff" stroke-width="2"/>
    <circle cx="22" cy="44" r="6" fill="#0f0b1c" stroke="#7df9ff" stroke-width="1.8"/><circle cx="22" cy="44" r="2.2" fill="#7df9ff"/>
    <circle cx="88" cy="44" r="6" fill="#0f0b1c" stroke="#7df9ff" stroke-width="1.8"/><circle cx="88" cy="44" r="2.2" fill="#7df9ff"/>
    <!-- Máscara partida (sonrisa fingida / ceño frío) -->
    <path d="M55 22 A21 21 0 0 0 55 64 Z" fill="#e2d9ff" stroke="#7df9ff" stroke-width="1.8"/>
    <path d="M55 22 A21 21 0 0 1 55 64 Z" fill="#1b142e" stroke="#a68cff" stroke-width="1.8"/>
    <circle cx="46" cy="41" r="3.4" fill="#1b142e"/>
    <path d="M59 40 L68 43 L60 45 Z" fill="#7df9ff"/>
    <path d="M44 52 Q49 56 54 52" stroke="#1b142e" stroke-width="1.8" fill="none"/>
    <path d="M57 54 Q62 50 67 54" stroke="#7df9ff" stroke-width="1.8" fill="none"/>
  </svg>`,
  distancia: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(120,195,255,0.55)]">
    <path d="M34 98 L40 64 L70 64 L76 98 Z" fill="#0f2036" stroke="#78c3ff" stroke-width="2"/>
    <path d="M36 54 L44 26 L66 26 L74 54 Z" fill="#142b47" stroke="#bde6ff" stroke-width="2"/>
    <!-- Brecha brillante que parte el torso -->
    <line x1="22" y1="59" x2="88" y2="59" stroke="#bde6ff" stroke-width="3" stroke-dasharray="6 3"/>
    <!-- Manos extendidas que no se alcanzan -->
    <path d="M12 68 Q26 56 44 64 M98 68 Q84 56 66 64" stroke="#9ed8ff" stroke-width="3" stroke-linecap="round" fill="none"/>
    <circle cx="48" cy="39" r="3.2" fill="#bde6ff"/><circle cx="62" cy="39" r="3.2" fill="#bde6ff"/>
  </svg>`,
  inseguridad: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(255,194,226,0.5)]">
    <path d="M30 98 L38 56 L72 56 L80 98 Z" fill="#231b33" stroke="#d5b8ff" stroke-width="2"/>
    <!-- Espejo agrietado en las manos -->
    <ellipse cx="55" cy="70" rx="15" ry="18" fill="#c7d8ff" stroke="#ffc2e2" stroke-width="2.2"/>
    <path d="M48 56 L58 70 L50 84 M58 70 L67 66" stroke="#2d1f42" stroke-width="2" fill="none"/>
    <!-- Fragmentos flotantes -->
    <polygon points="16,42 24,34 22,48" fill="#e6d6ff"/>
    <polygon points="94,42 86,34 88,48" fill="#e6d6ff"/>
    <ellipse cx="55" cy="36" rx="18" ry="16" fill="#2d2240" stroke="#ffc2e2" stroke-width="2"/>
    <ellipse cx="48" cy="36" rx="3.8" ry="4.5" fill="#ffc2e2"/>
    <ellipse cx="62" cy="36" rx="3.8" ry="4.5" fill="#ffc2e2"/>
  </svg>`,
  rencor: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(235,85,120,0.55)]">
    <path d="M26 98 L36 48 L74 48 L84 98 L68 88 L55 98 L42 88 Z" fill="#360c1d" stroke="#ff6b91" stroke-width="2"/>
    <!-- Enredaderas con espinas -->
    <path d="M22 72 Q55 58 88 74 M24 84 Q55 72 86 86" stroke="#ff809f" stroke-width="2.6" fill="none"/>
    <polygon points="20,66 28,68 24,74" fill="#ff9eb8"/><polygon points="90,68 82,70 86,76" fill="#ff9eb8"/>
    <ellipse cx="55" cy="38" rx="20" ry="18" fill="#451226" stroke="#ff809f" stroke-width="2.2"/>
    <path d="M40 33 L51 39 L41 42 Z M70 33 L59 39 L69 42 Z" fill="#ff9eb8"/>
    <path d="M44 48 L55 44 L66 48" stroke="#ff809f" stroke-width="2.2" fill="none"/>
  </svg>`,
  rutina: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(175,185,205,0.45)]">
    <rect x="34" y="48" width="42" height="48" rx="6" fill="#262a33" stroke="#aeb8cc" stroke-width="2.2"/>
    <!-- Péndulo monótono -->
    <line x1="55" y1="54" x2="64" y2="82" stroke="#d8e0f0" stroke-width="2.8"/>
    <circle cx="64" cy="84" r="6.5" fill="#d8e0f0"/>
    <rect x="36" y="18" width="38" height="30" rx="8" fill="#313642" stroke="#c3cde0" stroke-width="2"/>
    <line x1="43" y1="32" x2="51" y2="32" stroke="#e4ebf7" stroke-width="3"/>
    <line x1="59" y1="32" x2="67" y2="32" stroke="#e4ebf7" stroke-width="3"/>
    <line x1="46" y1="41" x2="64" y2="41" stroke="#9aa5bd" stroke-width="2"/>
  </svg>`,
  soledad: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_16px_rgba(205,120,255,0.65)]">
    <circle cx="55" cy="52" r="38" fill="none" stroke="#c97aff" stroke-width="2" stroke-dasharray="6 4" opacity="0.75"/>
    <path d="M22 102 L34 52 L76 52 L88 102 L72 92 L55 103 L38 92 Z" fill="#140824" stroke="#c97aff" stroke-width="2"/>
    <path d="M24 54 L38 46 L42 62 Z M86 54 L72 46 L68 62 Z" fill="#230e3d" stroke="#d49cff" stroke-width="1.8"/>
    <path d="M26 68 L10 82 M10 82 L18 88 M84 68 L100 82 M100 82 L92 88" stroke="#ff73a8" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M34 30 L40 13 L48 25 L55 8 L62 25 L70 13 L76 30 Z" fill="#3a165e" stroke="#e4b8ff" stroke-width="2"/>
    <ellipse cx="55" cy="44" rx="20" ry="19" fill="#180a29" stroke="#c97aff" stroke-width="2.2"/>
    <ellipse cx="47" cy="42" rx="4.2" ry="4.8" fill="#ff73a8"/>
    <ellipse cx="63" cy="42" rx="4.2" ry="4.8" fill="#ff73a8"/>
    <path d="M47 48 Q45 58 47 64 M63 48 Q65 58 63 64" stroke="#b982ff" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <path d="M55 68 L61 75 L55 82 L49 75 Z" fill="#ff73a8"/>
  </svg>`,
  gata_salvaje: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(255,145,60,0.6)]">
    <path d="M24 96 Q36 60 55 62 Q74 60 86 96 L72 90 L55 96 L38 90 Z" fill="#9c4516" stroke="#ff9c4a" stroke-width="2"/>
    <path d="M84 82 Q102 68 96 48" stroke="#c25e21" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M32 44 L20 12 L48 28 Z M78 44 L90 12 L62 28 Z" fill="#b8541c" stroke="#ffb066" stroke-width="2"/>
    <path d="M26 24 L21 14 L34 23 Z M84 24 L89 14 L76 23 Z" fill="#ffd29d"/>
    <ellipse cx="55" cy="48" rx="25" ry="20" fill="#c25e21" stroke="#ffb066" stroke-width="2.2"/>
    <path d="M46 31 L50 38 M55 29 L55 37 M64 31 L60 38" stroke="#522007" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M37 43 L50 48 L39 51 Z M73 43 L60 48 L71 51 Z" fill="#ffe066"/>
    <polygon points="55,52 59,56 51,56" fill="#ff8f8f"/>
    <path d="M45 60 Q50 56 55 60 Q60 56 65 60" stroke="#fff0d9" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M24 50 L36 52 M23 56 L36 56 M86 50 L74 52 M87 56 L74 56" stroke="#ffe5c4" stroke-width="1.8" stroke-linecap="round"/>
  </svg>`,
  robinson: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(255,165,75,0.6)]">
    <path d="M26 98 L34 56 L76 56 L84 98 Z" fill="#6b3d1b" stroke="#ffa857" stroke-width="2"/>
    <polygon points="36,56 74,56 55,78" fill="#d92638" stroke="#ff99a4" stroke-width="1.6"/>
    <rect x="33" y="50" width="44" height="7" rx="3" fill="#211d29" stroke="#e2e8f0" stroke-width="1.4"/>
    <path d="M22 44 L34 26 L36 52 Z M88 44 L76 26 L74 52 Z" fill="#4f2b12" stroke="#d9a26a" stroke-width="1.6"/>
    <rect x="31" y="22" width="48" height="36" rx="10" fill="#9c5e2f" stroke="#ffc078" stroke-width="2"/>
    <ellipse cx="43" cy="37" rx="8" ry="6" fill="#522e14"/>
    <circle cx="43" cy="37" r="3.4" fill="#ffd166"/><circle cx="67" cy="37" r="3.4" fill="#ffd166"/>
    <ellipse cx="55" cy="49" rx="15" ry="9" fill="#d9a26a"/>
    <ellipse cx="55" cy="46" rx="6" ry="4" fill="#1a1210"/>
    <polygon points="61,54 66,54 64,62" fill="#ffffff"/>
  </svg>`,
  luz_mafiosa: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(255,195,115,0.65)]">
    <path d="M24 100 L34 56 L76 56 L86 100 Z" fill="#1d132e" stroke="#ffd766" stroke-width="2"/>
    <polygon points="44,56 55,76 66,56" fill="#b81d4e"/>
    <path d="M40 62 Q55 76 70 62" stroke="#ffd766" stroke-width="2.5" fill="none"/>
    <ellipse cx="55" cy="42" rx="19" ry="17" fill="#f7e6ff" stroke="#ffd766" stroke-width="1.8"/>
    <path d="M35 32 L30 16 L45 25 Z M75 32 L80 16 L65 25 Z" fill="#f7e6ff" stroke="#d4b3ff" stroke-width="1.4"/>
    <rect x="38" y="37" width="15" height="8" rx="2" fill="#0b0714" stroke="#ffd766" stroke-width="1.2"/>
    <rect x="57" y="37" width="15" height="8" rx="2" fill="#0b0714" stroke="#ffd766" stroke-width="1.2"/>
    <ellipse cx="55" cy="24" rx="28" ry="5" fill="#1d132e" stroke="#ffd766" stroke-width="1.5"/>
    <path d="M38 24 L42 10 L68 10 L72 24 Z" fill="#1d132e" stroke="#ffd766" stroke-width="1.5"/>
    <line x1="40" y1="20" x2="70" y2="20" stroke="#ffd766" stroke-width="3"/>
  </svg>`,
  celos_retrospectivos: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(90,245,205,0.55)]">
    <circle cx="55" cy="48" r="34" fill="none" stroke="#5af5cd" stroke-width="2" stroke-dasharray="5 4" opacity="0.75"/>
    <path d="M28 98 L38 52 L72 52 L82 98 L66 90 L55 98 L44 90 Z" fill="#0c3d35" stroke="#5af5cd" stroke-width="2"/>
    <polygon points="44,58 66,58 55,74 66,90 44,90 55,74" fill="#9efce2" opacity="0.8"/>
    <polygon points="55,14 74,34 68,54 42,54 36,34" fill="#125e52" stroke="#9efce2" stroke-width="2"/>
    <path d="M40 34 L51 39 L41 42 Z M70 34 L59 39 L69 42 Z" fill="#9efce2"/>
  </svg>`,
  apego_ansioso: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(255,125,195,0.6)]">
    <ellipse cx="55" cy="64" rx="34" ry="12" fill="none" stroke="#ff7dc3" stroke-width="2.5" stroke-dasharray="7 4"/>
    <path d="M30 98 L38 52 L72 52 L80 98 Z" fill="#4f143b" stroke="#ff85c8" stroke-width="2"/>
    <path d="M55 62 C50 56 43 59 46 66 C48 70 55 75 55 75 C55 75 62 70 64 66 C67 59 60 56 55 62 Z" fill="#ffa8db"/>
    <circle cx="55" cy="36" r="17" fill="#6e1f52" stroke="#ffa8db" stroke-width="2"/>
    <circle cx="48" cy="36" r="4.5" fill="#ffa8db"/><circle cx="62" cy="36" r="4.5" fill="#ffa8db"/>
  </svg>`,
  sobrepensar: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(180,145,255,0.6)]">
    <ellipse cx="55" cy="36" rx="36" ry="11" fill="none" stroke="#d8b4fe" stroke-width="2" transform="rotate(-14 55 36)"/>
    <ellipse cx="55" cy="36" rx="36" ry="11" fill="none" stroke="#a855f7" stroke-width="2" transform="rotate(14 55 36)"/>
    <path d="M30 98 L40 54 L70 54 L80 98 Z" fill="#26134a" stroke="#c084fc" stroke-width="2"/>
    <circle cx="42" cy="38" r="14" fill="#3b1f73" stroke="#d8b4fe" stroke-width="1.8"/>
    <circle cx="68" cy="38" r="14" fill="#3b1f73" stroke="#d8b4fe" stroke-width="1.8"/>
    <circle cx="55" cy="32" r="17" fill="#4c2894" stroke="#d8b4fe" stroke-width="2"/>
    <circle cx="48" cy="35" r="4.5" fill="none" stroke="#fde047" stroke-width="2"/>
    <circle cx="62" cy="35" r="4.5" fill="none" stroke="#fde047" stroke-width="2"/>
  </svg>`,
  herida_pasado: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(255,105,120,0.6)]">
    <path d="M28 98 L36 52 L74 52 L82 98 Z" fill="#401019" stroke="#ff6978" stroke-width="2"/>
    <path d="M55 54 L49 68 L60 76 L51 92" stroke="#ff8fa3" stroke-width="3" fill="none" stroke-linecap="round"/>
    <polygon points="38,20 72,20 68,50 42,50" fill="#5c1824" stroke="#ff8fa3" stroke-width="2"/>
    <rect x="42" y="32" width="26" height="5" rx="2" fill="#ff8fa3"/>
    <path d="M16 56 L30 50 L30 82 L16 74 Z" fill="#7d1f30" stroke="#ff8fa3" stroke-width="1.8"/>
    <line x1="88" y1="22" x2="84" y2="88" stroke="#ffb3c1" stroke-width="3.2"/>
  </svg>`,
  miedo_fallar: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(130,195,255,0.6)]">
    <path d="M24 98 L36 50 L74 50 L86 98 L70 88 L55 98 L40 88 Z" fill="#132347" stroke="#82c3ff" stroke-width="2"/>
    <ellipse cx="55" cy="38" rx="18" ry="20" fill="#1b3263" stroke="#a5f3fc" stroke-width="2.2"/>
    <circle cx="48" cy="34" r="4" fill="#a5f3fc"/><circle cx="62" cy="34" r="4" fill="#a5f3fc"/>
    <path d="M46 48 Q55 41 64 48" stroke="#a5f3fc" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <polygon points="18,34 22,26 26,34" fill="#a5f3fc"/><polygon points="84,34 88,26 92,34" fill="#a5f3fc"/>
  </svg>`,
  autosabotaje: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_14px_rgba(240,130,195,0.65)]">
    <polygon points="55,48 78,74 55,100 32,74" fill="#21142e" stroke="#f472b6" stroke-width="2"/>
    <polygon points="55,16 74,36 55,54 36,36" fill="#321e45" stroke="#f9a8d4" stroke-width="2.2"/>
    <path d="M42 33 L52 38 L43 41 Z M68 33 L58 38 L67 41 Z" fill="#f472b6"/>
    <polygon points="14,52 26,44 22,64" fill="#f9a8d4"/><polygon points="96,52 84,44 88,64" fill="#f9a8d4"/>
    <ellipse cx="55" cy="18" rx="14" ry="4" fill="none" stroke="#f472b6" stroke-width="2.2" transform="rotate(14 55 18)"/>
  </svg>`,
};

export const ENEMY_BESTIARY_META = {
  celos: { weakTo: '✨ Luz de Confianza', trait: 'Rápido y rencoroso', role: 'Sombra' },
  vacio: { weakTo: '✨ Luz de Confianza', trait: 'Puede sellar magia', role: 'Sombra' },
  duda: { weakTo: '💌 Palabras Bonitas', trait: 'Ataca con confusión', role: 'Sombra' },
  silencio: { weakTo: '💌 Palabras Bonitas', trait: 'Sella movimientos mágicos', role: 'Sombra' },
  rabia: { weakTo: '✨ Luz de Confianza', trait: 'Carga golpes devastadores', role: 'Sombra' },
  miedo: { weakTo: '✨ Luz de Confianza', trait: 'Acecha desde la oscuridad', role: 'Sombra' },
  culpa: { weakTo: '✨ Luz de Confianza', trait: 'Alta defensa · Drena Calma', role: 'Sombra' },
  nostalgia: { weakTo: '💌 Palabras Bonitas', trait: 'Equilibrada y persistente', role: 'Sombra' },
  orgullo: { weakTo: '✨ Luz de Confianza', trait: 'Carga ataques + Alta defensa', role: 'Sombra' },
  desvelo: { weakTo: '✨ Luz de Confianza', trait: 'Drena Calma (MP)', role: 'Sombra' },
  desconfianza: { weakTo: '✨ Luz de Confianza', trait: 'Astuta y vigilante', role: 'Sombra' },
  distancia: { weakTo: '💌 Palabras Bonitas', trait: 'Sella magia a distancia', role: 'Sombra' },
  inseguridad: { weakTo: '💌 Palabras Bonitas', trait: 'Refleja tus dudas', role: 'Sombra' },
  rencor: { weakTo: '✨ Luz de Confianza', trait: 'Carga espinas poderosas', role: 'Sombra' },
  rutina: { weakTo: '💌 Palabras Bonitas', trait: 'Resistencia alta · Drena MP', role: 'Sombra' },
  celos_retrospectivos: { weakTo: '💌 Palabras Bonitas', trait: 'Drena Calma recordando el ayer', role: 'Sombra' },
  apego_ansioso: { weakTo: '✨ Luz de Confianza', trait: 'Sella magia con cadenas', role: 'Sombra' },
  sobrepensar: { weakTo: '💌 Palabras Bonitas', trait: 'Agota tu Calma (MP)', role: 'Sombra' },
  herida_pasado: { weakTo: '💌 Palabras Bonitas', trait: 'Carga embestidas pesadas', role: 'Sombra' },
  miedo_fallar: { weakTo: '✨ Luz de Confianza', trait: 'Sella confianza y magia', role: 'Sombra' },
  autosabotaje: { weakTo: '✨ Luz de Confianza', trait: 'Carga ataques críticos', role: 'Sombra' },
  gata_salvaje: { weakTo: '💌 Palabras Bonitas', trait: 'Cazadora incansable · Carga zarpazos', role: 'Cazadora' },
  robinson: { weakTo: '✨ Luz de Confianza', trait: 'Jefe Callejero · Carga embestidas', role: 'Jefe Errante' },
  luz_mafiosa: { weakTo: '💌 Palabras Bonitas', trait: 'Jefa Mafiosa · Sella magia', role: 'Jefe Errante' },
  soledad: { weakTo: '💌 Palabras Bonitas', trait: 'Jefe Final · Fase 2 con Escudo', role: 'Jefe Final' },
};
