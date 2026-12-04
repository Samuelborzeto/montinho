export const PACK_STYLE = {
  azul: { body: '#1b2350', accent: '#3a4a9a', label: 'Normal' },
  prata: { body: '#7d879e', accent: '#d5dbe6', label: 'Prata' },
  roxo: { body: '#4b1fa8', accent: '#9a6bff', label: 'Roxo' },
  dourado: { body: '#9a6c07', accent: '#ffd35a', label: 'Dourado' },
  prisma: { body: 'url(#prs)', accent: '#2a1f5c', label: 'Prisma' },
  arcoiris: { body: 'url(#rbw)', accent: '#ffffff', label: 'Arco-íris' },
};

export function packSvg(type, title = 'CIDADES') {
  const s = PACK_STYLE[type];
  return `<svg viewBox="0 0 240 320" aria-hidden="true" preserveAspectRatio="none">
<defs><linearGradient id="rbw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4f9a"/><stop offset=".3" stop-color="#ffc53d"/><stop offset=".55" stop-color="#3ee6c4"/><stop offset=".8" stop-color="#5b7bff"/><stop offset="1" stop-color="#c45bff"/></linearGradient><linearGradient id="prs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f3ff"/><stop offset=".35" stop-color="#bfe9ff"/><stop offset=".6" stop-color="#f3c9ff"/><stop offset="1" stop-color="#c9fff0"/></linearGradient></defs>
<rect width="240" height="320" rx="16" fill="${s.body}"/>
<path d="M0 0h240v30l-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8z" fill="rgba(0,0,0,.25)"/>
<path d="M0 320h240v-24l-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8z" fill="rgba(0,0,0,.25)"/>
<circle cx="120" cy="158" r="66" fill="none" stroke="${s.accent}" stroke-width="4"/>
<path d="M120 106l13 37h39l-31 23 12 38-33-23-33 23 12-38-31-23h39z" fill="${s.accent}"/>
<text x="120" y="262" text-anchor="middle" fill="${s.accent}" font-family="Barlow Condensed" font-weight="700" font-size="26" letter-spacing="2">${title}</text>
</svg>`;
}

// Pack grande da abertura: plástico estufado, serrilha com frisos, emblema em relevo.
export function packArt3d(type, title = 'CIDADES', n = 3) {
  const s = PACK_STYLE[type];
  const id = 'p' + type;
  // contorno serrilhado em cima e embaixo
  let pts = '';
  for (let x = 0; x <= 240; x += 8) pts += `${x},${x % 16 ? 0 : 6} `;
  for (let x = 240; x >= 0; x -= 8) pts += `${x},${x % 16 ? 320 : 314} `;
  const ridges = (y0, y1) => Array.from({ length: 40 }, (_, i) => `<line x1="${3 + i * 6}" y1="${y0}" x2="${3 + i * 6}" y2="${y1}"/>`).join('');
  return `<svg class="packbody" viewBox="0 0 240 320" aria-hidden="true" preserveAspectRatio="none">
<defs>
<linearGradient id="rbw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4f9a"/><stop offset=".3" stop-color="#ffc53d"/><stop offset=".55" stop-color="#3ee6c4"/><stop offset=".8" stop-color="#5b7bff"/><stop offset="1" stop-color="#c45bff"/></linearGradient><linearGradient id="prs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9f3ff"/><stop offset=".35" stop-color="#bfe9ff"/><stop offset=".6" stop-color="#f3c9ff"/><stop offset="1" stop-color="#c9fff0"/></linearGradient>
<linearGradient id="${id}pillow" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".18" stop-color="#000" stop-opacity=".05"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset=".82" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
<linearGradient id="${id}vert" y1="0" y2="1" x1="0" x2="0"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".15" stop-color="#000" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
<radialGradient id="${id}hi" cx=".3" cy=".25" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<clipPath id="${id}shape"><polygon points="${pts.trim()}"/></clipPath>
<filter id="${id}emb"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#000" flood-opacity=".5"/></filter>
</defs>
<g clip-path="url(#${id}shape)">
<rect width="240" height="320" fill="${s.body}"/>
<rect width="240" height="320" fill="url(#${id}pillow)"/>
<rect width="240" height="320" fill="url(#${id}vert)"/>
<rect width="240" height="320" fill="url(#${id}hi)"/>
<g stroke="#000" stroke-opacity=".28" stroke-width="1.4">${ridges(0, 34)}${ridges(290, 320)}</g>
<g stroke="#fff" stroke-opacity=".14" stroke-width="1">${ridges(1, 33).replaceAll('x1="', 'x1="1').replaceAll('x2="', 'x2="1')}</g>
<rect y="34" width="240" height="3" fill="#000" fill-opacity=".35"/><rect y="37" width="240" height="1.5" fill="#fff" fill-opacity=".18"/>
<rect y="286" width="240" height="3" fill="#000" fill-opacity=".35"/><rect y="284.5" width="240" height="1.5" fill="#fff" fill-opacity=".18"/>
<path d="M40 70 C70 120 50 200 80 260" stroke="#fff" stroke-opacity=".09" stroke-width="7" fill="none"/>
<path d="M190 60 C175 130 200 190 178 270" stroke="#fff" stroke-opacity=".07" stroke-width="5" fill="none"/>
<g filter="url(#${id}emb)">
<circle cx="120" cy="150" r="64" fill="#000" fill-opacity=".18" stroke="${s.accent}" stroke-width="5"/>
<circle cx="120" cy="150" r="54" fill="none" stroke="${s.accent}" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="3 5"/>
<path d="M120 100l13 37h39l-31 23 12 38-33-23-33 23 12-38-31-23h39z" fill="${s.accent}"/>
<text x="120" y="250" text-anchor="middle" fill="${s.accent}" font-family="Barlow Condensed" font-weight="700" font-size="28" letter-spacing="2">${title}</text>
</g>
<text x="120" y="272" text-anchor="middle" fill="${s.accent}" fill-opacity=".75" font-family="Barlow Condensed" font-weight="600" font-size="12" letter-spacing="3">${n} CARTAS · ${s.label.toUpperCase()}</text>
</g>
</svg>`;
}
