export const ENEMIES_DATA = [
  {
    id: 'enemy-celos',
    type: 'enemy',
    gx: 3,
    gz: 3,
    key: 'celos',
    name: 'Los Celos',
    hp: 30,
    maxHp: 30,
    atk: 8,
    xp: 25,
    isBoss: false,
    quotes: ['“¿Y si alguien más le importa?”', '“Seguro te oculta algo...”'],
  },
  {
    id: 'enemy-vacio',
    type: 'enemy',
    gx: 7,
    gz: 5,
    key: 'vacio',
    name: 'El Vacío',
    hp: 38,
    maxHp: 38,
    atk: 10,
    xp: 32,
    isBoss: false,
    quotes: ['“Todo aquí adentro está tan frío...”', '“¿Para qué intentarlo?”'],
  },
  {
    id: 'enemy-duda',
    type: 'enemy',
    gx: 11,
    gz: 7,
    key: 'duda',
    name: 'La Duda',
    hp: 44,
    maxHp: 44,
    atk: 11,
    xp: 38,
    isBoss: false,
    quotes: ['“¿De verdad crees que te quiere?”', '“¿Qué tal si te equivocas?”'],
  },
  {
    id: 'enemy-silencio',
    type: 'enemy',
    gx: 5,
    gz: 11,
    key: 'silencio',
    name: 'El Silencio Frío',
    hp: 50,
    maxHp: 50,
    atk: 12,
    xp: 45,
    isBoss: false,
    quotes: ['“Mejor no digas lo que sientes...”', '“Aléjate antes de que duela...”'],
  },
  {
    id: 'enemy-soledad',
    type: 'enemy',
    gx: 9,
    gz: 11,
    key: 'soledad',
    name: 'La Soledad',
    hp: 92,
    maxHp: 92,
    atk: 15,
    xp: 100,
    isBoss: true,
    quotes: ['“Nadie se queda para siempre...”', '“¡Déjalo solo en su tristeza!”'],
  },
];

export const ENEMY_VISUALS = {
  celos: { main: 0x114d38, glow: 'rgba(70,235,165,0.85)', eye: 0x7dffb3 },
  vacio: { main: 0x161224, glow: 'rgba(155,140,195,0.85)', eye: 0xd9cef5 },
  duda: { main: 0x1c2b5e, glow: 'rgba(115,155,255,0.85)', eye: 0xa8c8ff },
  silencio: { main: 0x1c3f63, glow: 'rgba(135,230,255,0.85)', eye: 0xd4f8ff },
  soledad: { main: 0x180a29, glow: 'rgba(205,120,255,0.9)', eye: 0xff73a8 },
};

export const ENEMY_SVGS = {
  celos: `<svg viewBox="0 0 110 110" class="w-24 h-24">
    <path d="M22 44 L14 14 L42 30 Z M88 44 L96 14 L68 30 Z" fill="#0f3d2e" stroke="#45e8a4" stroke-width="2"/>
    <ellipse cx="55" cy="58" rx="30" ry="26" fill="#0d2e24" stroke="#45e8a4" stroke-width="2.5"/>
    <path d="M35 48 L48 54 L36 58 Z M75 48 L62 54 L74 58 Z" fill="#7dffb3"/>
    <path d="M40 72 Q55 64 70 72" stroke="#45e8a4" stroke-width="2.5" fill="none"/>
  </svg>`,
  vacio: `<svg viewBox="0 0 110 110" class="w-24 h-24">
    <ellipse cx="55" cy="56" rx="32" ry="36" fill="#14111f" stroke="#9b87c7" stroke-width="2.2"/>
    <path d="M55 56 m-20 0 a20 20 0 1 1 40 0 a14 14 0 1 1 -28 0 a8 8 0 1 1 16 0" stroke="#c3a6ff" stroke-width="2.4" fill="none"/>
    <circle cx="42" cy="30" r="2.5" fill="#9f91bf"/><circle cx="68" cy="30" r="2.5" fill="#9f91bf"/>
  </svg>`,
  duda: `<svg viewBox="0 0 110 110" class="w-24 h-24">
    <circle cx="55" cy="55" r="34" fill="#18234a" stroke="#759eff" stroke-width="2.2"/>
    <text x="55" y="66" text-anchor="middle" fill="#e0ecff" font-size="38" font-weight="bold">?</text>
  </svg>`,
  silencio: `<svg viewBox="0 0 110 110" class="w-24 h-24">
    <polygon points="55,14 86,44 74,90 36,90 24,44" fill="#19334d" stroke="#8ce6ff" stroke-width="2.4"/>
    <line x1="38" y1="50" x2="48" y2="50" stroke="#c7f6ff" stroke-width="3"/>
    <line x1="62" y1="50" x2="72" y2="50" stroke="#c7f6ff" stroke-width="3"/>
    <line x1="42" y1="68" x2="68" y2="68" stroke="#8ce6ff" stroke-width="2.5"/>
  </svg>`,
  soledad: `<svg viewBox="0 0 110 110" class="w-24 h-24">
    <path d="M26 32 L34 14 L46 28 L55 10 L64 28 L76 14 L84 32" stroke="#d49cff" stroke-width="2.8" fill="none"/>
    <ellipse cx="55" cy="60" rx="32" ry="30" fill="#160a24" stroke="#c97aff" stroke-width="2.6"/>
    <ellipse cx="43" cy="54" rx="5" ry="6" fill="#ff73a8"/>
    <ellipse cx="67" cy="54" rx="5" ry="6" fill="#ff73a8"/>
    <path d="M43 62 Q40 74 43 82 M67 62 Q70 74 67 82" stroke="#a66bff" stroke-width="3.2" fill="none" stroke-linecap="round"/>
  </svg>`,
};
