// Arte das capas: uma ilustração própria por álbum, em SVG.
const W = 250, H = 350;

// gerador pseudoaleatório estável (mesma arte sempre)
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const stars = (n, seed, y1 = H, op = 1) => { const r = rnd(seed); let o = ''; for (let i = 0; i < n; i++) o += `<circle class="tw" style="--d:${(r() * 3).toFixed(2)}s" cx="${(r() * W).toFixed(1)}" cy="${(r() * y1).toFixed(1)}" r="${(0.4 + r() * 1.3).toFixed(2)}" fill="#fff" opacity="${(op * (0.4 + r() * 0.6)).toFixed(2)}"/>`; return o; };

const SCENES = {
  cidades: {
    sky: ['#0b0630', '#3a1268', '#e0557a'],
    art() {
      const r = rnd(11); let b = '', w = '';
      let x = -4;
      while (x < W) {
        const bw = 16 + r() * 26, bh = 70 + r() * 150, y = 290 - bh;
        b += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="#120a2c"/>`;
        if (r() > 0.6) b += `<rect x="${(x + bw / 2 - 1).toFixed(1)}" y="${(y - 14).toFixed(1)}" width="2" height="14" fill="#120a2c"/>`;
        for (let wy = y + 8; wy < 284; wy += 9) for (let wx = x + 4; wx < x + bw - 4; wx += 7) if (r() > 0.55) w += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="3" height="4" fill="#ffd27a" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
        x += bw + 2;
      }
      return `${stars(60, 3, 160)}<circle cx="182" cy="74" r="26" fill="#ffe9b8"/><circle cx="182" cy="74" r="40" fill="#ffe9b8" opacity=".12"/>${b}${w}<rect y="288" width="${W}" height="62" fill="#0a0620"/>
<rect y="292" width="${W}" height="2" fill="#ffd27a" opacity=".25"/>`;
    },
  },
  consoles: {
    sky: ['#05202a', '#0b3d4a', '#ff4fa3'],
    art() {
      const px = (x, y, c, s = 10) => `<rect x="${x * s}" y="${y * s}" width="${s}" height="${s}" fill="${c}"/>`;
      let g = '';
      const dpad = [[3, 0], [3, 1], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3], [3, 4], [3, 5], [3, 6]];
      dpad.forEach(([x, y]) => { g += px(x + 3, y + 9, '#e9f7ff'); });
      [[17, 10, '#ff4fa3'], [20, 12, '#ffd23f'], [17, 14, '#3ee6c4'], [14, 12, '#5b7bff']].forEach(([x, y, c]) => { g += `<rect x="${x * 10}" y="${y * 10}" width="22" height="22" rx="11" fill="${c}"/>`; });
      let lines = ''; for (let y = 0; y < H; y += 4) lines += `<rect y="${y}" width="${W}" height="1" fill="#000" opacity=".18"/>`;
      return `${stars(40, 7, H, .7)}<rect x="22" y="70" width="206" height="110" rx="40" fill="#0d2e38" stroke="#3ee6c4" stroke-width="3"/>
<g transform="translate(0 -30)">${g}</g><rect x="100" y="116" width="18" height="6" rx="3" fill="#3ee6c4"/><rect x="124" y="116" width="18" height="6" rx="3" fill="#3ee6c4"/>
<g fill="#ffd23f">${['▲', '♥', '★'].map((t, i) => `<text x="${40 + i * 80}" y="240" font-size="22" text-anchor="middle" opacity=".85">${t}</text>`).join('')}</g>${lines}`;
    },
  },
  carros: {
    sky: ['#1a0533', '#7a1a5c', '#ff8a3d'],
    art() {
      let grid = ''; for (let i = -10; i <= 10; i++) grid += `<line x1="${125 + i * 8}" y1="190" x2="${125 + i * 60}" y2="${H}" stroke="#ff4fa3" stroke-width="1.4" opacity=".8"/>`;
      for (let k = 0; k < 9; k++) { const y = 190 + Math.pow(k / 8, 2) * 160; grid += `<line x1="0" y1="${y.toFixed(1)}" x2="${W}" y2="${y.toFixed(1)}" stroke="#ff4fa3" stroke-width="1.2" opacity="${(0.3 + k / 12).toFixed(2)}"/>`; }
      let sun = `<circle cx="125" cy="150" r="62" fill="url(#sun)"/>`;
      for (let i = 0; i < 6; i++) sun += `<rect x="60" y="${158 + i * 9}" width="130" height="${2 + i}" fill="#3a0d47"/>`;
      return `${stars(35, 5, 130)}${sun}<rect y="188" width="${W}" height="162" fill="#170524"/>${grid}
<path transform="translate(0 -40)" d="M70 300 L92 262 L158 258 L180 300 Z" fill="#0b0216" stroke="#3ee6c4" stroke-width="2"/><path transform="translate(0 -40)" d="M86 268 L100 244 L150 242 L164 266 Z" fill="#0b0216" stroke="#3ee6c4" stroke-width="2"/>
<rect x="76" y="248" width="22" height="6" fill="#ff3b4e"/><rect x="152" y="248" width="22" height="6" fill="#ff3b4e"/>
<g stroke="#fff" opacity=".5" stroke-width="1.5">${[0, 1, 2, 3].map(i => `<line class="streak" style="--d:${i * .3}s" x1="${20 + i * 55}" y1="${215 + i * 9}" x2="${45 + i * 55}" y2="${215 + i * 9}"/>`).join('')}</g>`;
    },
  },
  espaco: {
    sky: ['#02010a', '#140a3a', '#3b1e7a'],
    art() {
      return `${stars(140, 9, H)}<ellipse cx="80" cy="250" rx="120" ry="60" fill="#c45bff" opacity=".18" filter="url(#blur)"/><ellipse cx="190" cy="90" rx="90" ry="40" fill="#3ee6c4" opacity=".14" filter="url(#blur)"/>
<g transform="rotate(-18 125 170)"><ellipse cx="125" cy="170" rx="104" ry="24" fill="none" stroke="#ffd27a" stroke-width="8" opacity=".55"/>
<circle cx="125" cy="170" r="58" fill="url(#planet)"/><path d="M21 170 A104 24 0 0 0 229 170" fill="none" stroke="#ffd27a" stroke-width="8" opacity=".9"/></g>
<circle cx="205" cy="270" r="9" fill="#9fb4ff"/><circle cx="208" cy="267" r="9" fill="#02010a" opacity=".5"/>
<path class="comet" d="M30 60 L70 80" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
    },
  },
  armas: {
    sky: ['#0d0403', '#3a0c08', '#a23a12'],
    art() {
      const sword = rot => `<g transform="rotate(${rot} 125 175)"><path d="M121 40 L129 40 L131 205 L125 222 L119 205 Z" fill="url(#steel)"/><rect x="95" y="205" width="60" height="9" rx="4" fill="#d6a23c"/><rect x="121" y="214" width="8" height="34" fill="#5a2c12"/><circle cx="125" cy="252" r="7" fill="#d6a23c"/></g>`;
      const r = rnd(13); let em = ''; for (let i = 0; i < 26; i++) em += `<circle class="ember" style="--d:${(r() * 4).toFixed(2)}s" cx="${(r() * W).toFixed(1)}" cy="${(200 + r() * 150).toFixed(1)}" r="${(0.8 + r() * 1.8).toFixed(2)}" fill="#ffb347"/>`;
      return `${sword(-32)}${sword(32)}<circle cx="125" cy="168" r="50" fill="#2a0906" stroke="#d6a23c" stroke-width="6"/><circle cx="125" cy="168" r="36" fill="none" stroke="#d6a23c" stroke-width="2" stroke-dasharray="4 5"/>
<path d="M125 140 L133 162 L156 162 L138 176 L145 198 L125 185 L105 198 L112 176 L94 162 L117 162 Z" fill="#d6a23c"/>${em}`;
    },
  },
  animais: {
    sky: ['#04140c', '#0d3b25', '#4fbf6a'],
    art() {
      const leaf = (x, y, rot, s) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0 C30 -30 70 -30 100 0 C70 30 30 30 0 0 Z" fill="#0a2a18" stroke="#2f8f52" stroke-width="2"/>`;
      return `${leaf(-30, 60, 20, 1.2)}${leaf(170, 40, 150, 1.1)}${leaf(-20, 300, -30, 1.3)}${leaf(180, 320, 200, 1.2)}
<g fill="#e8f7d0"><ellipse cx="125" cy="200" rx="44" ry="38"/><ellipse cx="72" cy="140" rx="17" ry="22"/><ellipse cx="102" cy="116" rx="17" ry="23"/><ellipse cx="148" cy="116" rx="17" ry="23"/><ellipse cx="178" cy="140" rx="17" ry="22"/></g>
${stars(30, 17, H, .6)}`;
    },
  },
  dinossauros: {
    sky: ['#140803', '#4a1c08', '#e0752c'],
    art() {
      return `<path d="M0 240 L60 150 L90 170 L125 90 L160 170 L190 150 L250 240 Z" fill="#2a0f05"/><path d="M112 96 L125 90 L138 96 L130 110 L120 110 Z" fill="#ff6a1f"/>
<path class="smoke" d="M125 85 C110 60 140 50 125 25" stroke="#7a3a1a" stroke-width="10" fill="none" stroke-linecap="round" opacity=".6"/>
<rect y="238" width="${W}" height="112" fill="#1d0a03"/>
<g fill="#f2d3a0" transform="translate(125 252) scale(1.25)"><ellipse cx="0" cy="10" rx="20" ry="16"/><path d="M-14 0 L-34 -40 L-22 -42 L-6 -6 Z"/><path d="M-6 -4 L0 -50 L8 -50 L8 -4 Z"/><path d="M14 0 L34 -40 L22 -42 L6 -6 Z"/></g>`;
    },
  },
};

const fallback = { sky: ['#0b0630', '#2a0b5c', '#c45bff'], art: () => stars(90, 21, H) };

export function coverSvg(album) {
  const sc = SCENES[album.id] || fallback;
  const title = album.name.toUpperCase();
  return `<svg class="coverart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs>
<linearGradient id="skyg-${album.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sc.sky[0]}"/><stop offset=".62" stop-color="${sc.sky[1]}"/><stop offset="1" stop-color="${sc.sky[2]}"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#ffe56b"/><stop offset="1" stop-color="#ff4f9a"/></radialGradient>
<radialGradient id="planet" cx=".35" cy=".3"><stop offset="0" stop-color="#ffd9a8"/><stop offset=".6" stop-color="#d0743a"/><stop offset="1" stop-color="#4a1a0c"/></radialGradient>
<linearGradient id="steel" x1="0" x2="1"><stop offset="0" stop-color="#8b96a8"/><stop offset=".5" stop-color="#f4f7ff"/><stop offset="1" stop-color="#6b7488"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".45" stop-color="#e3a92a"/><stop offset=".7" stop-color="#fff1b8"/><stop offset="1" stop-color="#b9781a"/></linearGradient>
<filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#skyg-${album.id})"/>
${sc.art()}
<rect x="0" y="286" width="${W}" height="64" fill="#000" opacity=".45"/>
<text x="125" y="322" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="${title.length > 9 ? 27 : 34}" letter-spacing="${title.length > 9 ? 2 : 4}" fill="url(#gold)">${title}</text>
<text x="125" y="340" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="10" letter-spacing="5" fill="#fff1b8" opacity=".8">CAPA · ${album.cards.length} CARTAS</text>
</svg>`;
}
