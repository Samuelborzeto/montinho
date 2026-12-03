export const PACK_STYLE = {
  azul: { body: '#1b2350', accent: '#3a4a9a', label: 'Normal' },
  prata: { body: '#7d879e', accent: '#d5dbe6', label: 'Prata' },
  roxo: { body: '#4b1fa8', accent: '#9a6bff', label: 'Roxo' },
  dourado: { body: '#9a6c07', accent: '#ffd35a', label: 'Dourado' },
  arcoiris: { body: 'url(#rbw)', accent: '#ffffff', label: 'Arco-íris' },
};

export function packSvg(type, title = 'CIDADES') {
  const s = PACK_STYLE[type];
  return `<svg viewBox="0 0 240 320" aria-hidden="true" preserveAspectRatio="none">
<defs><linearGradient id="rbw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4f9a"/><stop offset=".3" stop-color="#ffc53d"/><stop offset=".55" stop-color="#3ee6c4"/><stop offset=".8" stop-color="#5b7bff"/><stop offset="1" stop-color="#c45bff"/></linearGradient></defs>
<rect width="240" height="320" rx="16" fill="${s.body}"/>
<path d="M0 0h240v30l-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8z" fill="rgba(0,0,0,.25)"/>
<path d="M0 320h240v-24l-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8z" fill="rgba(0,0,0,.25)"/>
<circle cx="120" cy="158" r="66" fill="none" stroke="${s.accent}" stroke-width="4"/>
<path d="M120 106l13 37h39l-31 23 12 38-33-23-33 23 12-38-31-23h39z" fill="${s.accent}"/>
<text x="120" y="262" text-anchor="middle" fill="${s.accent}" font-family="Barlow Condensed" font-weight="700" font-size="26" letter-spacing="2">${title}</text>
</svg>`;
}
