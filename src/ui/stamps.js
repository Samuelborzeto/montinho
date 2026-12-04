// Selo do verso das holográficas: um por álbum, com o número de série da holo.
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const hash = s => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };
const fmt = (at, info) => (at ? new Date(at).toLocaleDateString('pt-BR') : info?.before ? 'até ' + new Date(info.before).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '—');
const pad = n => String(n).padStart(3, '0');

// tinta falhada para carimbos
const ROUGH = id => `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.8 1.45"/><feComposite in="SourceGraphic" operator="in"/></filter>`;

const STAMPS = {
  // carimbo de passaporte
  cidades(c, info, k) {
    const col = ['#1f4fbf', '#b3202a', '#5a2a9a', '#0d6b4a'][k % 4];
    const city = esc(c.name.toUpperCase().slice(0, 18)), country = esc((c.place.split(',').pop() || '').trim().toUpperCase().slice(0, 16));
    return `<svg viewBox="0 0 200 200"><defs>${ROUGH('r' + k)}<path id="ta${k}" d="M30 100a70 70 0 0 1 140 0"/><path id="tb${k}" d="M28 100a72 72 0 0 0 144 0"/></defs>
<g filter="url(#r${k})" transform="rotate(${(k % 17) - 12} 100 100)" fill="none" stroke="${col}" color="${col}">
<circle cx="100" cy="100" r="88" stroke-width="5"/><circle cx="100" cy="100" r="60" stroke-width="2.5"/>
<text font-family="Nunito" font-weight="900" font-size="15" letter-spacing="2" fill="currentColor" stroke="none"><textPath href="#ta${k}" startOffset="50%" text-anchor="middle">${city}</textPath></text>
<text font-family="Nunito" font-weight="800" font-size="13" letter-spacing="3" fill="currentColor" stroke="none" dy="12"><textPath href="#tb${k}" startOffset="50%" text-anchor="middle">${country}</textPath></text>
<text x="100" y="92" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="13" fill="currentColor" stroke="none">ENTRADA</text>
<text x="100" y="114" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="17" fill="currentColor" stroke="none">${fmt(info.at, info)}</text>
<text x="100" y="132" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="currentColor" stroke="none">HOLO Nº ${info.serial || '—'}</text></g></svg>`;
  },
  // selo dourado de edição de colecionador
  consoles(c, info) {
    const pts = Array.from({ length: 48 }, (_, i) => { const a = i / 48 * Math.PI * 2, r = i % 2 ? 84 : 92; return `${100 + r * Math.cos(a)},${100 + r * Math.sin(a)}`; }).join(' ');
    return `<svg viewBox="0 0 200 200"><defs><radialGradient id="gd" cx=".4" cy=".35"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#e2b23a"/><stop offset="1" stop-color="#9a6a12"/></radialGradient></defs>
<polygon points="${pts}" fill="url(#gd)" stroke="#7a5208" stroke-width="2"/><circle cx="100" cy="100" r="66" fill="none" stroke="#7a5208" stroke-width="2" stroke-dasharray="3 3"/>
<text x="100" y="76" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="12" fill="#5a3a00" letter-spacing="1">EDIÇÃO DE</text>
<text x="100" y="92" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="12" fill="#5a3a00" letter-spacing="1">COLECIONADOR</text>
<text x="100" y="124" text-anchor="middle" font-family="Bungee" font-size="26" fill="#5a3a00">Nº ${info.serial || '—'}</text>
<text x="100" y="142" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10" fill="#5a3a00">${fmt(info.at, info)}</text></svg>`;
  },
  // placa e chassi
  carros(c, info, k) {
    const L = 'ABCDEFGHJKLMNPRSTUVWXYZ', a = L[k % 23] + L[(k >> 3) % 23] + L[(k >> 6) % 23];
    const plate = `${a}${k % 10}${L[(k >> 9) % 23]}${pad(c.num).slice(1)}`;
    return `<svg viewBox="0 0 200 200"><rect x="10" y="50" width="180" height="78" rx="8" fill="#fff" stroke="#222" stroke-width="3"/><rect x="10" y="50" width="180" height="20" rx="6" fill="#1c3f94"/><rect x="10" y="62" width="180" height="8" fill="#1c3f94"/>
<text x="100" y="65" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="12" fill="#fff" letter-spacing="3">BRASIL</text>
<text x="100" y="116" text-anchor="middle" font-family="Bungee" font-size="29" fill="#111">${plate}</text>
<text x="100" y="152" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="currentColor">CHASSI MNT${pad(c.num)}H${pad(info.serial || 0)}</text>
<text x="100" y="168" text-anchor="middle" font-family="Nunito" font-weight="700" font-size="10" fill="currentColor" opacity=".7">HOLO Nº ${info.serial || '—'} · ${fmt(info.at, info)}</text></svg>`;
  },
  // emblema bordado de missão
  espaco(c, info, k) {
    const stars = Array.from({ length: 9 }, (_, i) => `<circle cx="${45 + ((k >> i) * 37 + i * 29) % 110}" cy="${55 + ((k >> (i + 2)) * 23 + i * 17) % 60}" r="${1 + (i % 3) * .6}" fill="#fff"/>`).join('');
    return `<svg viewBox="0 0 200 200"><defs><clipPath id="pc"><ellipse cx="100" cy="100" rx="78" ry="88"/></clipPath><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1440"/><stop offset="1" stop-color="#2a3a9a"/></linearGradient></defs>
<ellipse cx="100" cy="100" rx="90" ry="98" fill="#c9a23a" stroke="#6b4e0a" stroke-width="2" stroke-dasharray="2 2"/><ellipse cx="100" cy="100" rx="78" ry="88" fill="url(#sk)"/>
<g clip-path="url(#pc)">${stars}<circle cx="100" cy="190" r="70" fill="#3e7bd6"/><path d="M60 150 Q100 60 150 70" fill="none" stroke="#ffd35a" stroke-width="3"/><path d="M146 66l10 2-6 8z" fill="#ffd35a"/></g>
<text x="100" y="46" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="10" fill="#ffd35a" letter-spacing="1.5">MISSÃO MONTINHO</text>
<text x="100" y="168" text-anchor="middle" font-family="Bungee" font-size="18" fill="#fff">HOLO ${info.serial || '—'}</text>
<text x="100" y="184" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="9" fill="#cfe0ff">${fmt(info.at, info)}</text></svg>`;
  },
  // marca de forja
  armas(c, info, k) {
    return `<svg viewBox="0 0 200 200"><defs>${ROUGH('rf' + k)}<linearGradient id="mt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9dde3"/><stop offset=".5" stop-color="#8d949e"/><stop offset="1" stop-color="#c3c8cf"/></linearGradient></defs>
<rect x="14" y="30" width="172" height="140" rx="14" fill="url(#mt)" stroke="#4a4f57" stroke-width="2"/>
<g filter="url(#rf${k})"><polygon points="100,52 146,78 146,124 100,150 54,124 54,78" fill="none" stroke="#2b2f36" stroke-width="5"/>
<text x="100" y="98" text-anchor="middle" font-family="Bungee" font-size="26" fill="#2b2f36">MNT</text>
<text x="100" y="124" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="15" fill="#2b2f36">Nº ${info.serial || '—'}</text></g>
<text x="100" y="164" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="10" fill="#2b2f36">FORJADA EM ${fmt(info.at, info)}</text></svg>`;
  },
  // anilha de identificação
  animais(c, info) {
    return `<svg viewBox="0 0 200 200"><defs><linearGradient id="an" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f5f7"/><stop offset=".5" stop-color="#aeb6bf"/><stop offset="1" stop-color="#e5e9ee"/></linearGradient></defs>
<ellipse cx="100" cy="70" rx="80" ry="18" fill="none" stroke="#7b8590" stroke-width="3"/>
<path d="M20 70v60c0 10 36 18 80 18s80-8 80-18V70c0 10-36 18-80 18S20 80 20 70z" fill="url(#an)" stroke="#7b8590" stroke-width="3"/>
<text x="100" y="118" text-anchor="middle" font-family="Bungee" font-size="22" fill="#2b3a4a">MNT-${pad(info.serial || 0)}</text>
<text x="100" y="138" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="11" fill="#2b3a4a" letter-spacing="1">ANILHA · ${esc(c.name.toUpperCase().slice(0, 16))}</text>
<text x="100" y="176" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="currentColor">Holo nº ${info.serial || '—'} · ${fmt(info.at, info)}</text></svg>`;
  },
  // etiqueta de catálogo de museu
  dinossauros(c, info) {
    return `<svg viewBox="0 0 200 200"><rect x="16" y="34" width="168" height="132" rx="4" fill="#f4ead2" stroke="#8a7350" stroke-width="2"/><circle cx="30" cy="46" r="5" fill="none" stroke="#8a7350" stroke-width="2"/>
<text x="106" y="58" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="11" fill="#5a4426" letter-spacing="2">MUSEU MONTINHO</text>
<line x1="28" y1="68" x2="172" y2="68" stroke="#8a7350"/>
<text x="30" y="88" font-family="Nunito" font-weight="800" font-size="10" fill="#5a4426">ESPÉCIME</text><text x="30" y="104" font-family="Nunito" font-weight="900" font-size="15" fill="#2e2210">${esc(c.name.slice(0, 18))}</text>
<text x="30" y="124" font-family="Nunito" font-weight="800" font-size="10" fill="#5a4426">CATÁLOGO</text><text x="30" y="140" font-family="Bungee" font-size="14" fill="#2e2210">DIN-H${pad(info.serial || 0)}</text>
<text x="30" y="158" font-family="Nunito" font-weight="700" font-size="10" fill="#5a4426">Coletado em ${fmt(info.at, info)}</text></svg>`;
  },
};

export function stampSvg(card, info = {}) {
  const f = STAMPS[card.album] || STAMPS.cidades;
  return f(card, info, hash(card.id));
}
