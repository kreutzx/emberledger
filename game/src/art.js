// Emberledger art: every fighter, the arena and the merchant are inline SVG
// drawn in code — no image files, no network. Bold silhouettes + rim light so
// each combatant reads at a glance, even shrunk into a contact sheet.
const P = {
  keeper: ['#7a3c8f', '#4a2360', '#ffc46b'], beast: ['#8a5a3b', '#5a3a22', '#e8d9b0'],
  imp: ['#c0392b', '#7a1f16', '#ffd75e'], bat: ['#5a4a7a', '#352a4d', '#c9b8ff'],
  bone: ['#e8e0cc', '#b8ab8a', '#2c2418'], slime: ['#3a7a8c', '#1f4a58', '#aee6ff'],
  cult: ['#4a5a3a', '#2c3a22', '#d8ffb0'], spider: ['#3a3a4a', '#1c1c26', '#ff5a4e'],
  golem: ['#8c8578', '#5a544a', '#ffd75e'], ghost: ['#b8c8e8', '#7a8ab0', '#ffffff'],
  knight: ['#7a828c', '#4a5058', '#ff8a3c'], lich: ['#5a7a6a', '#33473d', '#a8ffd8'],
  boss: ['#e8e0cc', '#8a6a35', '#ff5a4e'], rat: ['#9a8a7a', '#65584a', '#ffb8c8'],
  moth: ['#c8a86a', '#8a6f3a', '#fff2cc'], eel: ['#2a6a7a', '#17424d', '#8affd8'],
  doll: ['#c88a9a', '#8a5568', '#ffffff'], hound: ['#4a3a5a', '#2c2138', '#ff8a3c'],
};
function eyes(x, y, gap, color, r = 4) {
  return `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="${color}"/>`;
}
const SHAPES = {
  keeper: (a, b, c) => `
    <path d="M100 18 L138 78 L128 168 L72 168 L62 78 Z" fill="${a}" stroke="#1c0f26" stroke-width="5"/>
    <path d="M100 18 L122 66 L100 84 L78 66 Z" fill="${b}"/>
    <circle cx="100" cy="62" r="21" fill="#f0c8a0" stroke="#1c0f26" stroke-width="4"/>
    <path d="M76 58 Q100 30 124 58 L118 44 Q100 32 82 44 Z" fill="${b}"/>
    ${eyes(100, 62, 8, '#241203', 3.5)}
    <path d="M92 76 Q100 81 108 76" stroke="#241203" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="118" y="96" width="40" height="52" rx="5" transform="rotate(10 138 122)" fill="#8a2f22" stroke="#3a120c" stroke-width="4"/>
    <rect x="126" y="104" width="24" height="36" transform="rotate(10 138 122)" fill="#f6e8c8"/>
    <path d="M132 112 l14 3 M131 122 l14 3 M130 132 l14 3" stroke="#8a6a35" stroke-width="3"/>
    <circle cx="58" cy="112" r="13" fill="#2c1c0c" stroke="${c}" stroke-width="4"/>
    <path d="M58 92 Q68 104 58 118 Q48 104 58 92" fill="#ff8a3c"/><path d="M58 100 Q63 108 58 114 Q53 108 58 100" fill="${c}"/>
    <path d="M72 168 L128 168 L138 182 L62 182 Z" fill="${b}"/>`,
  beast: (a, b, c) => `
    <path d="M38 44 Q10 30 16 8 Q44 14 54 40 Z" fill="${c}" stroke="#241203" stroke-width="4"/>
    <path d="M162 44 Q190 30 184 8 Q156 14 146 40 Z" fill="${c}" stroke="#241203" stroke-width="4"/>
    <ellipse cx="100" cy="104" rx="58" ry="66" fill="${a}" stroke="#241203" stroke-width="5"/>
    <ellipse cx="100" cy="128" rx="34" ry="30" fill="#c8a078"/>
    <circle cx="86" cy="130" r="6" fill="#5a3a22"/><circle cx="114" cy="130" r="6" fill="#5a3a22"/>
    <circle cx="100" cy="150" r="9" fill="none" stroke="${c}" stroke-width="5"/>
    ${eyes(100, 84, 22, '#ffdf6b', 6)}
    <path d="M66 66 L90 76 M134 66 L110 76" stroke="#241203" stroke-width="6" stroke-linecap="round"/>
    <path d="M44 150 Q30 178 52 184 L66 160 Z" fill="${b}"/><path d="M156 150 Q170 178 148 184 L134 160 Z" fill="${b}"/>`,
  imp: (a, b, c) => `
    <path d="M52 58 L30 6 L76 38 Z" fill="${b}" stroke="#2c0a06" stroke-width="4"/>
    <path d="M148 58 L170 6 L124 38 Z" fill="${b}" stroke="#2c0a06" stroke-width="4"/>
    <ellipse cx="100" cy="102" rx="56" ry="64" fill="${a}" stroke="#2c0a06" stroke-width="5"/>
    ${eyes(100, 88, 21, c, 7)}
    <path d="M64 70 L92 82 M136 70 L108 82" stroke="#2c0a06" stroke-width="6" stroke-linecap="round"/>
    <path d="M66 128 Q100 152 134 128 L126 144 L112 132 L100 148 L88 132 L74 144 Z" fill="#fff" stroke="#2c0a06" stroke-width="3"/>
    <path d="M100 30 Q112 48 100 60 Q88 48 100 30" fill="#ff8a3c"/>`,
  bat: (a, b, c) => `
    <path d="M84 84 Q30 40 4 66 Q22 78 14 96 Q34 96 34 116 Q58 104 84 118 Z" fill="${b}" stroke="#14101f" stroke-width="4"/>
    <path d="M116 84 Q170 40 196 66 Q178 78 186 96 Q166 96 166 116 Q142 104 116 118 Z" fill="${b}" stroke="#14101f" stroke-width="4"/>
    <path d="M78 52 L70 18 L94 40 Z" fill="${a}" stroke="#14101f" stroke-width="4"/>
    <path d="M122 52 L130 18 L106 40 Z" fill="${a}" stroke="#14101f" stroke-width="4"/>
    <ellipse cx="100" cy="102" rx="36" ry="48" fill="${a}" stroke="#14101f" stroke-width="5"/>
    ${eyes(100, 88, 13, '#ff5a4e', 6)}
    <path d="M84 116 L92 132 L100 118 L108 132 L116 116" fill="#fff" stroke="#14101f" stroke-width="3"/>`,
  bone: (a, b, c) => `
    <ellipse cx="100" cy="78" rx="46" ry="52" fill="${a}" stroke="#241c10" stroke-width="5"/>
    <rect x="76" y="116" width="48" height="30" rx="8" fill="${a}" stroke="#241c10" stroke-width="4"/>
    <circle cx="82" cy="80" r="13" fill="#1c1408"/><circle cx="118" cy="80" r="13" fill="#1c1408"/>
    <circle cx="82" cy="80" r="4" fill="#ff8a3c"/><circle cx="118" cy="80" r="4" fill="#ff8a3c"/>
    <path d="M100 92 L92 108 L108 108 Z" fill="#1c1408"/>
    <path d="M84 124 v16 M96 124 v16 M108 124 v16 M120 124 v16" stroke="#241c10" stroke-width="4"/>
    <path d="M62 158 h76 M70 172 h60" stroke="${b}" stroke-width="9" stroke-linecap="round"/>`,
  slime: (a, b, c) => `
    <path d="M34 168 Q26 84 74 52 Q86 24 108 44 Q162 66 166 168 Z" fill="${a}" opacity="0.92" stroke="#0e2a33" stroke-width="5"/>
    <ellipse cx="72" cy="92" rx="16" ry="26" fill="#ffffff" opacity="0.28"/>
    ${eyes(102, 104, 20, '#06222b', 7)}
    <ellipse cx="102" cy="136" rx="17" ry="11" fill="#06222b"/>
    <circle cx="58" cy="140" r="8" fill="${c}" opacity="0.7"/><circle cx="148" cy="122" r="6" fill="${c}" opacity="0.7"/>
    <rect x="88" y="58" width="26" height="18" rx="3" transform="rotate(-12 100 66)" fill="#f6e8c8" stroke="#0e2a33" stroke-width="3"/>`,
  cult: (a, b, c) => `
    <path d="M100 12 L142 84 L132 182 L68 182 L58 84 Z" fill="${a}" stroke="#141c0e" stroke-width="5"/>
    <path d="M100 26 L126 78 L100 96 L74 78 Z" fill="#101408"/>
    ${eyes(100, 68, 11, c, 4.5)}
    <path d="M84 150 h32 M100 134 v34" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
    <path d="M58 120 Q34 132 40 156 L62 146 Z" fill="${b}"/><path d="M142 120 Q166 132 160 156 L138 146 Z" fill="${b}"/>`,
  spider: (a, b, c) => `
    ${[0, 1, 2, 3].map((i) => `<path d="M62 ${92 + i * 18} Q22 ${70 + i * 26} 10 ${118 + i * 18}" stroke="${b}" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M138 ${92 + i * 18} Q178 ${70 + i * 26} 190 ${118 + i * 18}" stroke="${b}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}
    <ellipse cx="100" cy="122" rx="46" ry="52" fill="${a}" stroke="#0c0c12" stroke-width="5"/>
    <circle cx="100" cy="70" r="28" fill="${a}" stroke="#0c0c12" stroke-width="5"/>
    ${eyes(100, 66, 12, c, 6)}${eyes(100, 82, 20, c, 4)}
    <path d="M86 92 L92 108 L100 94 L108 108 L114 92" fill="#fff"/>
    <circle cx="100" cy="132" r="15" fill="none" stroke="${c}" stroke-width="4"/>`,
  golem: (a, b, c) => `
    <path d="M52 66 L148 66 L162 182 L38 182 Z" fill="${a}" stroke="#241f16" stroke-width="5"/>
    <rect x="64" y="18" width="72" height="56" rx="10" fill="${a}" stroke="#241f16" stroke-width="5"/>
    ${eyes(100, 46, 17, c, 6)}
    <path d="M78 62 h44" stroke="#241f16" stroke-width="6" stroke-linecap="round"/>
    <path d="M52 84 L16 150 L44 162 L62 112 Z" fill="${b}"/><path d="M148 84 L184 150 L156 162 L138 112 Z" fill="${b}"/>
    <path d="M74 96 l18 22 l-12 18 M126 92 l-14 26 l16 14" stroke="#241f16" stroke-width="4" fill="none"/>
    <circle cx="100" cy="128" r="13" fill="${c}" stroke="#241f16" stroke-width="4"/>`,
  ghost: (a, b, c) => `
    <path d="M48 178 L48 88 Q48 30 100 30 Q152 30 152 88 L152 178 L132 156 L116 178 L100 156 L84 178 L68 156 Z"
      fill="${a}" opacity="0.9" stroke="#3a4a6a" stroke-width="5"/>
    ${eyes(100, 84, 19, '#1c2a44', 8)}
    <ellipse cx="100" cy="120" rx="13" ry="19" fill="#1c2a44"/>
    <path d="M62 128 Q40 140 46 158 M138 128 Q160 140 154 158" stroke="${b}" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  knight: (a, b, c) => `
    <path d="M100 8 Q132 30 128 76 L72 76 Q68 30 100 8" fill="${c}"/>
    <rect x="62" y="66" width="76" height="74" rx="16" fill="${a}" stroke="#1c2026" stroke-width="5"/>
    <rect x="76" y="92" width="48" height="10" rx="5" fill="#14181e"/>
    ${eyes(100, 97, 13, '#ffd75e', 3.5)}
    <path d="M84 116 v18 M100 116 v18 M116 116 v18" stroke="#1c2026" stroke-width="5"/>
    <path d="M44 182 L56 132 L144 132 L156 182 Z" fill="${b}" stroke="#1c2026" stroke-width="5"/>
    <path d="M150 96 L186 40 L196 48 L164 110 Z" fill="#c8d2dc" stroke="#1c2026" stroke-width="4"/>`,
  lich: (a, b, c) => `
    <path d="M100 10 L146 80 L136 184 L64 184 L54 80 Z" fill="${b}" stroke="#101a14" stroke-width="5"/>
    <ellipse cx="100" cy="72" rx="34" ry="40" fill="#e8e0cc" stroke="#101a14" stroke-width="4"/>
    <circle cx="86" cy="72" r="9" fill="#0e1a12"/><circle cx="114" cy="72" r="9" fill="#0e1a12"/>
    <circle cx="86" cy="72" r="3.5" fill="${c}"/><circle cx="114" cy="72" r="3.5" fill="${c}"/>
    <path d="M84 100 h32 M92 100 v12 M108 100 v12" stroke="#101a14" stroke-width="4"/>
    <path d="M64 34 L84 52 L100 26 L116 52 L136 34 L130 58 L70 58 Z" fill="#ffd75e" stroke="#7a5c0d" stroke-width="3"/>
    <circle cx="100" cy="146" r="15" fill="${c}" opacity="0.85"/>`,
  boss: (a, b, c) => `
    <path d="M8 100 Q100 6 192 100 Q100 194 8 100 Z" fill="${a}" stroke="#3a2a10" stroke-width="6"/>
    <circle cx="100" cy="100" r="47" fill="#7a4a22" stroke="#3a2a10" stroke-width="5"/>
    <circle cx="100" cy="100" r="25" fill="#140d06"/>
    <circle cx="88" cy="86" r="9" fill="#fff"/>
    <path d="M30 62 L14 34 M66 34 L58 6 M100 26 L100 0 M134 34 L142 6 M170 62 L186 34" stroke="#3a2a10" stroke-width="7" stroke-linecap="round"/>
    <path d="M44 148 Q100 178 156 148" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  rat: (a, b, c) => `
    <path d="M150 150 Q196 138 190 96" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <ellipse cx="98" cy="122" rx="62" ry="52" fill="${a}" stroke="#2c2118" stroke-width="5"/>
    <circle cx="62" cy="66" r="21" fill="${a}" stroke="#2c2118" stroke-width="4"/><circle cx="62" cy="66" r="10" fill="${c}"/>
    <circle cx="118" cy="58" r="18" fill="${a}" stroke="#2c2118" stroke-width="4"/><circle cx="118" cy="58" r="8" fill="${c}"/>
    <path d="M36 116 Q62 84 104 92 L96 138 Q58 142 36 116" fill="#c8b8a4"/>
    ${eyes(84, 102, 15, '#1c1208', 5.5)}
    <circle cx="42" cy="118" r="6" fill="${c}"/>
    <path d="M52 132 l-10 14 M66 134 l-4 14" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  moth: (a, b, c) => `
    <ellipse cx="52" cy="92" rx="48" ry="66" transform="rotate(-24 52 92)" fill="${a}" stroke="#3a2a10" stroke-width="4"/>
    <ellipse cx="148" cy="92" rx="48" ry="66" transform="rotate(24 148 92)" fill="${a}" stroke="#3a2a10" stroke-width="4"/>
    <circle cx="52" cy="86" r="15" fill="${b}"/><circle cx="148" cy="86" r="15" fill="${b}"/>
    <ellipse cx="100" cy="112" rx="25" ry="62" fill="${b}" stroke="#3a2a10" stroke-width="4"/>
    <path d="M88 54 Q64 18 42 22 M112 54 Q136 18 158 22" stroke="#3a2a10" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eyes(100, 76, 11, c, 6)}`,
  eel: (a, b, c) => `
    <path d="M52 184 Q40 110 78 84 Q118 58 108 22 Q150 44 142 92 Q136 140 164 184 Z" fill="${a}" stroke="#0a2a33" stroke-width="5"/>
    <path d="M78 84 Q52 96 44 128 M122 70 Q150 82 156 112" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${eyes(112, 52, 13, '#eafff6', 6)}
    <path d="M96 74 Q112 86 130 72 L122 88 L112 76 L102 88 Z" fill="#fff"/>
    <circle cx="92" cy="126" r="7" fill="${c}"/><circle cx="116" cy="152" r="5" fill="${c}"/>`,
  doll: (a, b, c) => `
    <circle cx="100" cy="72" r="48" fill="#f2d8cc" stroke="#3a1f28" stroke-width="5"/>
    <path d="M52 66 Q56 16 100 16 Q144 16 148 66 Q128 40 100 42 Q72 40 52 66" fill="${b}"/>
    <circle cx="82" cy="74" r="8" fill="#241118"/><circle cx="118" cy="74" r="8" fill="#241118"/>
    <path d="M74 66 l16 16 M90 66 l-16 16" stroke="#8a2f3a" stroke-width="3"/>
    <path d="M84 102 Q100 112 116 102" stroke="#8a2f3a" stroke-width="4" fill="none"/>
    <path d="M100 102 v14 M92 110 h16" stroke="#3a1f28" stroke-width="3"/>
    <path d="M66 184 L78 124 L122 124 L134 184 Z" fill="${a}" stroke="#3a1f28" stroke-width="5"/>
    <circle cx="66" cy="96" r="10" fill="#e89aa8" opacity="0.8"/><circle cx="134" cy="96" r="10" fill="#e89aa8" opacity="0.8"/>`,
  hound: (a, b, c) => `
    <path d="M44 60 L26 10 L70 36 Z" fill="${b}" stroke="#120c1a" stroke-width="4"/>
    <path d="M156 60 L174 10 L130 36 Z" fill="${b}" stroke="#120c1a" stroke-width="4"/>
    <ellipse cx="100" cy="104" rx="56" ry="62" fill="${a}" stroke="#120c1a" stroke-width="5"/>
    <path d="M70 128 Q100 112 130 128 L122 162 Q100 174 78 162 Z" fill="${b}"/>
    ${eyes(100, 86, 21, c, 7)}
    <path d="M78 140 l8 16 l8-13 l7 15 l7-15 l8 13 l8-16" fill="#fff"/>
    <path d="M60 44 Q100 24 140 44" stroke="${c}" stroke-width="6" fill="none"/>`,
};
const KIND = {
  keeper: 'keeper', rat: 'rat', slime: 'slime', cultist: 'cult', bat: 'bat',
  skeleton: 'bone', spider: 'spider', golem: 'golem', wraith: 'ghost', imp: 'imp',
  knight: 'knight', gremlin: 'imp', minotaur: 'beast', lich: 'lich', boss: 'boss',
  moth: 'moth', eel: 'eel', doll: 'doll', hound: 'hound', auditor2: 'boss',
  collector: 'cult', mirror: 'doll', furnace: 'golem',
};
const PAL = { gremlin: 'imp', collector: 'cult', mirror: 'doll', furnace: 'golem', auditor2: 'boss' };
export function fighterArt(id, size = 178) {
  const kind = KIND[id] || 'ghost';
  const [a, b, c] = P[PAL[id] || kind] || P.ghost;
  return `<svg class="fighter-art" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-hidden="true">
    <ellipse cx="100" cy="188" rx="62" ry="10" fill="#000" opacity="0.45"/>${SHAPES[kind](a, b, c)}</svg>`;
}
export function merchantArt(size = 150) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="The Merchant of Ashes">
    <ellipse cx="100" cy="188" rx="62" ry="10" fill="#000" opacity="0.45"/>
    <path d="M100 30 L140 92 L130 184 L70 184 L60 92 Z" fill="#2a5a5e" stroke="#0e2426" stroke-width="5"/>
    <circle cx="100" cy="74" r="26" fill="#e8b88a" stroke="#0e2426" stroke-width="4"/>
    <path d="M66 58 Q100 26 134 58 L140 44 Q100 14 60 44 Z" fill="#8a2f22" stroke="#3a120c" stroke-width="4"/>
    ${eyes(100, 72, 9, '#241203', 3.5)}
    <path d="M86 92 Q100 104 114 92 L108 116 Q100 124 92 116 Z" fill="#e8e0cc"/>
    <circle cx="58" cy="126" r="14" fill="#ffd75e" stroke="#7a5c0d" stroke-width="4"/>
    <text x="58" y="133" text-anchor="middle" font-size="17" font-weight="bold" fill="#7a5c0d">¢</text>
    <rect x="122" y="110" width="36" height="46" rx="5" transform="rotate(-8 140 133)" fill="#f6e8c8" stroke="#7a5c0d" stroke-width="4"/>
    <path d="M130 124 l20 3 M129 136 l20 3" stroke="#8a6a35" stroke-width="3"/></svg>`;
}
// The vault arena behind every fight: arch window, pillars, banners, torches.
export function arenaBackdrop() {
  const torch = (x) => `<g><rect x="${x - 3}" y="150" width="6" height="46" fill="#3a2a16"/>
    <circle cx="${x}" cy="138" r="26" fill="#ff8a3c" opacity="0.22"/>
    <path d="M${x} 112 Q${x + 13} 134 ${x} 150 Q${x - 13} 134 ${x} 112" fill="#ff8a3c"/>
    <path d="M${x} 126 Q${x + 7} 140 ${x} 148 Q${x - 7} 140 ${x} 126" fill="#ffd75e"/></g>`;
  const pillar = (x) => `<g><rect x="${x}" y="30" width="34" height="240" fill="#33241a"/>
    <rect x="${x - 6}" y="18" width="46" height="18" fill="#4a3520"/><rect x="${x - 6}" y="262" width="46" height="18" fill="#4a3520"/>
    <path d="M${x + 9} 40 v220 M${x + 24} 40 v220" stroke="#241a12" stroke-width="4"/></g>`;
  const banner = (x, col) => `<g><path d="M${x} 24 h54 v104 l-27 -22 l-27 22 Z" fill="${col}" stroke="#1c1208" stroke-width="3"/>
    <text x="${x + 27}" y="82" text-anchor="middle" font-size="34" fill="#ffd75e">§</text></g>`;
  const embers = Array.from({ length: 26 }, (_, i) =>
    `<circle cx="${(i * 173) % 1240 + 10}" cy="${(i * 67) % 250 + 14}" r="${1.6 + (i % 3)}" fill="#ffb35c" opacity="${0.35 + (i % 4) * 0.15}"/>`).join('');
  return `<svg class="arena-bg" viewBox="0 0 1260 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="vaultSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#241430"/><stop offset="0.55" stop-color="#3a2114"/><stop offset="1" stop-color="#241a12"/>
    </linearGradient></defs>
    <rect width="1260" height="300" fill="url(#vaultSky)"/>
    <path d="M520 268 L520 108 Q630 8 740 108 L740 268 Z" fill="#17102a" stroke="#5a4326" stroke-width="6"/>
    <circle cx="630" cy="104" r="34" fill="#f3e7d3" opacity="0.9"/><circle cx="616" cy="94" r="30" fill="#17102a" opacity="0.55"/>
    <path d="M630 44 v224 M520 160 h220" stroke="#5a4326" stroke-width="5"/>
    ${pillar(36)}${pillar(1190)}${pillar(300)}${pillar(926)}
    ${banner(150, '#6a2430')}${banner(1056, '#24405e')}
    ${torch(112)}${torch(1148)}${torch(392)}${torch(868)}
    <path d="M0 300 L300 262 L960 262 L1260 300 Z" fill="#1c130c"/>
    <path d="M180 300 L430 266 M1080 300 L830 266 M630 300 L630 264" stroke="#4a3823" stroke-width="4"/>
    ${embers}</svg>`;
}
