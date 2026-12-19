export const SUSANA_PORTRAIT_SVG = (className = 'w-9 h-9') => `
<svg viewBox="0 0 64 64" class="${className}">
  <!-- Orejas -->
  <path d="M15 29 Q11 16 14 10 Q21 13 27 21 Z" fill="#ffffff" stroke="#d8cce8" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M49 29 Q53 16 50 10 Q43 13 37 21 Z" fill="#ffffff" stroke="#d8cce8" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M17 26 Q15 17 17 14 Q21 16 24 22 Z" fill="#ff9ec7"/>
  <path d="M47 26 Q49 17 47 14 Q43 16 40 22 Z" fill="#ff9ec7"/>
  <!-- Cabeza esponjosa -->
  <path d="M14 38 C13 26 21 20 32 20 C43 20 51 26 50 38 C51 44 45 53 32 53 C19 53 13 44 14 38 Z" fill="#fffaff" stroke="#d8cce8" stroke-width="1.8"/>
  <!-- Listones colgantes del moño rosa -->
  <path d="M29 22 Q24 28 22 32 L26 30 L28 33 Q30 27 31 23 Z" fill="#ec3d7a"/>
  <path d="M35 22 Q40 28 42 32 L38 30 L36 33 Q34 27 33 23 Z" fill="#ec3d7a"/>
  <!-- Moño rosa esponjoso -->
  <path d="M32 20 C26 11 16 12 17 20 C17 26 26 26 32 22 Z" fill="#ff5ca0" stroke="#ffd6e8" stroke-width="1.1"/>
  <path d="M32 20 C38 11 48 12 47 20 C47 26 38 26 32 22 Z" fill="#ff5ca0" stroke="#ffd6e8" stroke-width="1.1"/>
  <ellipse cx="23" cy="18.5" rx="3.5" ry="1.8" fill="#ff9bc7" opacity="0.7" transform="rotate(-12 23 18.5)"/>
  <ellipse cx="41" cy="18.5" rx="3.5" ry="1.8" fill="#ff9bc7" opacity="0.7" transform="rotate(12 41 18.5)"/>
  <rect x="28.5" y="17.5" width="7" height="6.8" rx="3.2" fill="#ff85b8" stroke="#ffe0ee" stroke-width="1"/>
  <!-- Ojos expresivos -->
  <ellipse cx="24.5" cy="36.5" rx="3.7" ry="4.5" fill="#26163a"/>
  <ellipse cx="39.5" cy="36.5" rx="3.7" ry="4.5" fill="#26163a"/>
  <circle cx="25.8" cy="34.5" r="1.45" fill="#ffffff"/>
  <circle cx="40.8" cy="34.5" r="1.45" fill="#ffffff"/>
  <circle cx="23.4" cy="38.4" r="0.75" fill="#ffd9ec"/>
  <circle cx="38.4" cy="38.4" r="0.75" fill="#ffd9ec"/>
  <!-- Mejillas, naricita y bigotes -->
  <ellipse cx="18.5" cy="41.2" rx="3.2" ry="1.7" fill="#ffa6cc" opacity="0.82"/>
  <ellipse cx="45.5" cy="41.2" rx="3.2" ry="1.7" fill="#ffa6cc" opacity="0.82"/>
  <path d="M29.8 41.2 Q32 40.4 34.2 41.2 L32 43.8 Z" fill="#ff6ea6"/>
  <path d="M27.5 45.8 Q30 48.2 32 45.8 Q34 48.2 36.5 45.8" stroke="#855f7e" stroke-width="1.35" fill="none" stroke-linecap="round"/>
  <path d="M16 39 L8 37.5 M16 42 L8 42.5 M48 39 L56 37.5 M48 42 L56 42.5" stroke="#cbbcd9" stroke-width="1.2" stroke-linecap="round"/>
  <!-- Collarcito rosa con cascabel -->
  <path d="M22 52 Q32 56 42 52" stroke="#ff5ca0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="32" cy="55" r="2.6" fill="#ffd766" stroke="#b8841e" stroke-width="0.7"/>
</svg>`;

export const START_COVER_SVG = `
<svg viewBox="0 0 220 108" class="w-56 h-28 drop-shadow-[0_0_18px_rgba(245,190,220,0.45)]">
  <!-- Susana con moño rosa -->
  <path d="M43 49 Q37 31 41 23 Q50 27 58 38 Z M85 49 Q91 31 87 23 Q78 27 70 38 Z" fill="#ffffff" stroke="#d8cce8" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M45 45 Q42 34 44 29 Q50 32 54 39 Z M83 45 Q86 34 84 29 Q78 32 74 39 Z" fill="#ff9ec7"/>
  <ellipse cx="64" cy="59" rx="24" ry="20" fill="#fffaff" stroke="#d8cce8" stroke-width="1.8"/>
  <!-- Moño rosa grande -->
  <path d="M60 40 Q54 48 52 53 L57 50 L59 54 Q62 46 63 41 Z" fill="#ec3d7a"/>
  <path d="M68 40 Q74 48 76 53 L71 50 L69 54 Q66 46 65 41 Z" fill="#ec3d7a"/>
  <path d="M64 38 C56 26 44 28 45 38 C46 46 57 46 64 40 Z" fill="#ff5ca0" stroke="#ffd6e8" stroke-width="1.2"/>
  <path d="M64 38 C72 26 84 28 83 38 C82 46 71 46 64 40 Z" fill="#ff5ca0" stroke="#ffd6e8" stroke-width="1.2"/>
  <rect x="59.5" y="34.5" width="9" height="8.5" rx="4" fill="#ff88bc" stroke="#ffe0ee" stroke-width="1"/>
  <ellipse cx="55" cy="58" rx="4" ry="4.8" fill="#26163a"/>
  <ellipse cx="73" cy="58" rx="4" ry="4.8" fill="#26163a"/>
  <circle cx="56.5" cy="56" r="1.5" fill="#fff"/>
  <circle cx="74.5" cy="56" r="1.5" fill="#fff"/>
  <ellipse cx="47" cy="63" rx="3.4" ry="1.8" fill="#ffa6cc" opacity="0.8"/>
  <ellipse cx="81" cy="63" rx="3.4" ry="1.8" fill="#ffa6cc" opacity="0.8"/>
  <path d="M61.5 63.5 L66.5 63.5 L64 66.5 Z" fill="#ff6ea6"/>
  <path d="M59 68.5 Q61.5 71 64 68.5 Q66.5 71 69 68.5" stroke="#855f7e" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M44 60 L34 58.5 M44 64 L34 65 M84 60 L94 58.5 M84 64 L94 65" stroke="#cbbcd9" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M51 77 Q64 83 77 77" stroke="#ff5ca0" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="64" cy="81.5" r="3.4" fill="#ffd766" stroke="#b8841e" stroke-width="0.9"/>
  <!-- Corazón central -->
  <path d="M110 51 C104 43 94 46 98 55 C101 60 110 66 110 66 C110 66 119 60 122 55 C126 46 116 43 110 51 Z" fill="#ff66a3"/>
  <!-- Gatote Negro Triste -->
  <path d="M132 47 L124 29 L144 37 Z M178 47 L186 29 L166 37 Z" fill="#17141f" stroke="#5c4b7a" stroke-width="1.6"/>
  <ellipse cx="155" cy="59" rx="26" ry="22" fill="#17141f" stroke="#5c4b7a" stroke-width="1.8"/>
  <ellipse cx="145" cy="57" rx="4.4" ry="5.2" fill="#ffcb57"/>
  <ellipse cx="165" cy="57" rx="4.4" ry="5.2" fill="#ffcb57"/>
  <circle cx="145" cy="57" r="2.1" fill="#120a1a"/>
  <circle cx="165" cy="57" r="2.1" fill="#120a1a"/>
  <circle cx="144" cy="66" r="2.6" fill="#7fd8ff"/>
  <path d="M150 68 Q155 64 160 68" stroke="#b39ddb" stroke-width="1.6" fill="none"/>
</svg>`;

export const REUNION_COVER_SVG = `
<svg viewBox="0 0 220 120" class="w-52 h-28 drop-shadow-[0_0_20px_rgba(255,190,220,0.55)]">
  <circle cx="110" cy="48" r="36" fill="#fff3cc" opacity="0.9"/>
  <circle cx="110" cy="48" r="46" fill="#ffe6f2" opacity="0.2"/>
  <path d="M110 38 C104 30 94 33 98 42 C101 47 110 53 110 53 C110 53 119 47 122 42 C126 33 116 30 110 38 Z" fill="#ff5e9c"/>
  <ellipse cx="136" cy="86" rx="28" ry="24" fill="#17141f" stroke="#4c3e66" stroke-width="1.8"/>
  <path d="M116 68 L112 46 L128 58 Z M156 68 L160 46 L144 58 Z" fill="#17141f" stroke="#4c3e66" stroke-width="1.5"/>
  <circle cx="136" cy="70" r="20" fill="#17141f" stroke="#4c3e66" stroke-width="1.5"/>
  <ellipse cx="129" cy="68" rx="3.5" ry="4" fill="#ffcb57"/>
  <ellipse cx="143" cy="68" rx="3.5" ry="4" fill="#ffcb57"/>
  <path d="M132 76 Q136 80 140 76" stroke="#ff9ec4" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <ellipse cx="86" cy="90" rx="22" ry="20" fill="#ffffff" stroke="#e2d4f0" stroke-width="1.8"/>
  <path d="M68 74 L65 56 L79 66 Z M104 74 L107 56 L93 66 Z" fill="#ffffff" stroke="#e2d4f0" stroke-width="1.5"/>
  <circle cx="86" cy="76" r="17" fill="#fffaff" stroke="#e2d4f0" stroke-width="1.5"/>
  <path d="M86 62 C80 53 71 54 72 62 C72 68 80 68 86 64 Z" fill="#ff5ca0" stroke="#ffd6e8" stroke-width="0.9"/>
  <path d="M86 62 C92 53 101 54 100 62 C100 68 92 68 86 64 Z" fill="#ff5ca0" stroke="#ffd6e8" stroke-width="0.9"/>
  <rect x="82.5" y="59.5" width="7" height="6.2" rx="3" fill="#ff88bc"/>
  <path d="M78 75 Q81 72 84 75 M88 75 Q91 72 94 75" stroke="#2a1b3d" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M84 80 Q86 83 88 80" stroke="#ff7aa8" stroke-width="1.5" fill="none"/>
  <circle cx="86" cy="92" r="2.4" fill="#ffd766"/>
</svg>`;
