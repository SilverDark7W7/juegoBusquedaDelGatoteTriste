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
  celos: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(70,235,165,0.45)]">
    <!-- Capa y garras -->
    <path d="M30 98 L40 60 L70 60 L80 98 L68 90 L55 98 L42 90 Z" fill="#09241b" stroke="#45e8a4" stroke-width="1.8"/>
    <path d="M34 68 L14 78 L20 66 M14 78 L22 82 M76 68 L96 78 L90 66 M96 78 L88 82" stroke="#7dffb3" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <!-- Cuernos puntiagudos -->
    <path d="M32 42 L18 12 L46 28 Z M78 42 L92 12 L64 28 Z" fill="#0f3d2e" stroke="#45e8a4" stroke-width="2"/>
    <path d="M23 22 L18 12 L29 19 Z M87 22 L92 12 L81 19 Z" fill="#7dffb3"/>
    <!-- Cabeza felina sombría -->
    <ellipse cx="55" cy="48" rx="25" ry="21" fill="#0e3327" stroke="#45e8a4" stroke-width="2.2"/>
    <path d="M37 42 L50 48 L39 51 Z M73 42 L60 48 L71 51 Z" fill="#7dffb3"/>
    <path d="M43 59 Q55 53 67 59" stroke="#7dffb3" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  </svg>`,
  vacio: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(165,140,215,0.5)]">
    <!-- Túnica espectral rasgada -->
    <path d="M24 98 L34 46 L76 46 L86 98 L72 88 L55 100 L38 88 Z" fill="#130f20" stroke="#9b87c7" stroke-width="2"/>
    <!-- Mangas flotantes -->
    <path d="M34 56 Q16 66 18 82 Q28 76 36 68 Z M76 56 Q94 66 92 82 Q82 76 74 68 Z" fill="#1a142d" stroke="#9b87c7" stroke-width="1.6"/>
    <!-- Hueco en el pecho con núcleo brillante -->
    <circle cx="55" cy="70" r="14" fill="#07050d" stroke="#b99eff" stroke-width="2.2"/>
    <path d="M55 62 L61 70 L55 78 L49 70 Z" fill="#d9cef5"/>
    <!-- Capucha fantasmal -->
    <path d="M33 48 Q55 6 77 48 Q55 55 33 48 Z" fill="#18122b" stroke="#b99eff" stroke-width="2"/>
    <ellipse cx="55" cy="39" rx="12" ry="11" fill="#07050d"/>
    <circle cx="49" cy="39" r="3" fill="#e6dcff"/>
    <circle cx="61" cy="39" r="3" fill="#e6dcff"/>
  </svg>`,
  duda: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(115,155,255,0.5)]">
    <!-- Signo '?' flotante arriba -->
    <text x="55" y="24" text-anchor="middle" fill="#a8c8ff" font-size="22" font-weight="900">?</text>
    <!-- Capa y cuello de bufón -->
    <path d="M28 100 L40 58 L70 58 L82 100 Z" fill="#15224a" stroke="#759eff" stroke-width="2"/>
    <path d="M33 60 L43 52 L55 62 L67 52 L77 60 L66 68 L55 62 L44 68 Z" fill="#1e3169" stroke="#96baff" stroke-width="1.5"/>
    <!-- Máscara inclinada -->
    <g transform="rotate(6 55 44)">
      <ellipse cx="55" cy="44" rx="19" ry="18" fill="#121c3d" stroke="#759eff" stroke-width="2"/>
      <ellipse cx="55" cy="45" rx="14" ry="15" fill="#d5e5ff"/>
      <circle cx="48" cy="43" r="3.6" fill="#1a2f6b"/>
      <rect x="57" y="41" width="8" height="3.2" rx="1.5" fill="#1a2f6b"/>
      <path d="M49 52 Q55 49 61 53" stroke="#1a2f6b" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </g>
    <!-- Manos flotantes y orbes -->
    <circle cx="22" cy="70" r="6" fill="#8cb3ff" opacity="0.85"/>
    <circle cx="88" cy="64" r="6" fill="#8cb3ff" opacity="0.85"/>
    <circle cx="18" cy="42" r="3.5" fill="#c7ddff"/>
    <circle cx="92" cy="40" r="3.5" fill="#c7ddff"/>
  </svg>`,
  silencio: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_12px_rgba(135,230,255,0.5)]">
    <!-- Cuerpo acorazado cristalino -->
    <polygon points="36,56 74,56 64,98 46,98" fill="#13314d" stroke="#8ce6ff" stroke-width="2"/>
    <!-- Hombreras de hielo -->
    <polygon points="14,56 38,46 34,68" fill="#1e4b73" stroke="#b5f2ff" stroke-width="2"/>
    <polygon points="96,56 72,46 76,68" fill="#1e4b73" stroke="#b5f2ff" stroke-width="2"/>
    <!-- Guanteletes flotantes -->
    <polygon points="18,74 26,86 18,96 10,86" fill="#78dfff"/>
    <polygon points="92,74 100,86 92,96 84,86" fill="#78dfff"/>
    <!-- Yelmo helado con boca sellada -->
    <polygon points="55,10 72,26 68,54 42,54 38,26" fill="#1c4469" stroke="#a6eeff" stroke-width="2.2"/>
    <rect x="44" y="32" width="8" height="3" fill="#d4f8ff"/>
    <rect x="58" y="32" width="8" height="3" fill="#d4f8ff"/>
    <rect x="41" y="43" width="28" height="4.5" rx="2" fill="#8ce6ff" stroke="#ffffff" stroke-width="0.9"/>
  </svg>`,
  soledad: `<svg viewBox="0 0 110 110" class="w-24 h-24 drop-shadow-[0_0_16px_rgba(205,120,255,0.65)]">
    <!-- Halo sombrío detrás -->
    <circle cx="55" cy="52" r="38" fill="none" stroke="#c97aff" stroke-width="2" stroke-dasharray="6 4" opacity="0.75"/>
    <!-- Manto real y hombreras -->
    <path d="M22 102 L34 52 L76 52 L88 102 L72 92 L55 103 L38 92 Z" fill="#140824" stroke="#c97aff" stroke-width="2"/>
    <path d="M24 54 L38 46 L42 62 Z M86 54 L72 46 L68 62 Z" fill="#230e3d" stroke="#d49cff" stroke-width="1.8"/>
    <path d="M26 68 L10 82 M10 82 L18 88 M84 68 L100 82 M100 82 L92 88" stroke="#ff73a8" stroke-width="2.4" stroke-linecap="round"/>
    <!-- Corona real de 5 puntas -->
    <path d="M34 30 L40 13 L48 25 L55 8 L62 25 L70 13 L76 30 Z" fill="#3a165e" stroke="#e4b8ff" stroke-width="2"/>
    <!-- Cabeza soberana y lágrimas -->
    <ellipse cx="55" cy="44" rx="20" ry="19" fill="#180a29" stroke="#c97aff" stroke-width="2.2"/>
    <ellipse cx="47" cy="42" rx="4.2" ry="4.8" fill="#ff73a8"/>
    <ellipse cx="63" cy="42" rx="4.2" ry="4.8" fill="#ff73a8"/>
    <path d="M47 48 Q45 58 47 64 M63 48 Q65 58 63 64" stroke="#b982ff" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <!-- Corazón de sombra en el pecho -->
    <path d="M55 68 L61 75 L55 82 L49 75 Z" fill="#ff73a8"/>
  </svg>`,
};
