import { ALBUMS, isComplete, isUnlocked, albumDays } from '../core/albums.js';
const dias = n => `${n} ${n === 1 ? 'dia' : 'dias'}`;
import { RARITIES } from '../core/config.js';
import { PACK_STYLE, packSvg } from './packart.js';
import { renderBackup } from './backup.js';
import { themeButton } from './theme.js';
import { coverSvg } from './coverart.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const RLABEL = { comum: 'Comum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária', holo: 'Holográfica' };
const pct = (n, t) => (t ? (n / t * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%' : '0%');

function albumRow(ctx, album, prev) {
  const { state } = ctx;
  const open = isUnlocked(state, album);
  const has = album.cards.filter(c => state.owned[c.id]).length;
  const row = el('div', 'albrow' + (open ? '' : ' locked'));
  const cover = el('div', 'albcover');
  const first = album.cards.find(c => c.rarity === 'holo') || album.cards[0];
  if (open && isComplete(state, album)) { cover.classList.add('hascover'); cover.innerHTML = coverSvg(album); }
  else if (open) { const img = el('img'); img.alt = ''; img.src = first.img; img.loading = 'lazy'; if (album.fit === 'contain') img.style.objectFit = 'contain'; cover.appendChild(img); }
  else cover.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const info = el('div', 'albinfo');
  info.append(el('small', null, album.tag || ''), el('b', null, album.name));
  if (open) {
    const pr = el('div', 'progress'); const bar = el('i'); bar.style.width = (has / album.cards.length * 100) + '%'; pr.appendChild(bar);
    const d = albumDays(state, album), t = state.albumTimes?.[album.id];
    const since = t?.start && !t.end ? Math.max(0, Math.floor((Date.now() - t.start) / 86400000)) : null;
    info.append(pr, el('span', 'albcount', isComplete(state, album)
      ? (d ? `Completo em ${dias(d)}` : `Completo · ${album.cards.length} cartas`)
      : `${has}/${album.cards.length}` + (since != null ? ` · há ${dias(since)}` : '')));
  } else {
    info.appendChild(el('span', 'albcount', `Complete ${prev.name} para liberar`));
  }
  row.append(cover, info);
  if (open) {
    row.tabIndex = 0; row.setAttribute('role', 'button');
    row.addEventListener('click', () => ctx.openAlbum(album));
    row.addEventListener('keydown', e => { if (e.key === 'Enter') ctx.openAlbum(album); });
  }
  return row;
}

function renderStats(state) {
  const st = state.stats || { packs: {}, cards: {}, modo: 0 };
  const box = el('div', 'panel stats');
  box.appendChild(el('h2', null, 'Estatísticas'));
  const totalPacks = Object.values(st.packs).reduce((a, b) => a + b, 0);
  const totalCards = Object.values(st.cards).reduce((a, b) => a + b, 0);
  const top = el('div', 'statnums');
  [[totalPacks, 'packs abertos'], [totalCards, 'cartas tiradas'], [st.modo || 0, 'no modo ansiedade']].forEach(([n, l]) => {
    const c = el('div'); c.append(el('b', null, String(n)), el('span', null, l)); top.appendChild(c);
  });
  box.appendChild(top);
  // seca: packs seguidos sem lendária e sem holo
  const dry = el('div', 'statnums dry');
  [[st.dryLegend || 0, 'packs sem lendária'], [st.dryHolo || 0, 'packs sem holográfica']].forEach(([n, l]) => {
    const c = el('div'); c.append(el('b', null, String(n)), el('span', null, l)); dry.appendChild(c);
  });
  box.append(el('h3', null, 'Seca atual'), dry);
  const packs = el('div', 'statlist');
  Object.keys(PACK_STYLE).forEach(t => {
    const r = el('div', 'statrow');
    const mp = el('span', 'minipack'); mp.innerHTML = packSvg(t, '');
    r.append(mp, el('span', null, PACK_STYLE[t].label), el('b', null, String(st.packs[t] || 0)));
    packs.appendChild(r);
  });
  box.append(el('h3', null, 'Packs por tipo'), packs);
  const cards = el('div', 'statlist');
  RARITIES.forEach(r => {
    const row = el('div', 'statrow'); row.dataset.r = r;
    const n = st.cards[r] || 0;
    row.append(el('i', 'dot'), el('span', null, RLABEL[r]), el('em', null, pct(n, totalCards)), el('b', null, String(n)));
    cards.appendChild(row);
  });
  box.append(el('h3', null, 'Cartas por raridade'), cards);
  // tempo por álbum, do mais demorado para o mais rápido
  const times = ALBUMS.map(a => [a, albumDays(state, a)]).filter(([, d]) => d).sort((x, y) => y[1] - x[1]);
  if (times.length) {
    const tl = el('div', 'statlist');
    times.forEach(([a, d]) => { const r = el('div', 'statrow'); r.append(el('span', null, a.name), el('b', null, dias(d))); tl.appendChild(r); });
    box.append(el('h3', null, 'Tempo para completar'), tl);
  }
  return box;
}

export function renderCollection(ctx) {
  const wrap = el('div');
  const head = el('div', 'albhead');
  const ttl = el('div'); ttl.append(el('h1', null, 'Coleção'), el('small', null, 'Um álbum por vez. O próximo abre quando o atual fecha.'));
  head.append(ttl, themeButton(t => ctx.setTheme(t)));
  wrap.appendChild(head);
  const list = el('div', 'alblist');
  ALBUMS.forEach((a, i) => list.appendChild(albumRow(ctx, a, ALBUMS[i - 1])));
  wrap.appendChild(list);
  wrap.appendChild(renderStats(ctx.state));
  wrap.appendChild(renderBackup(ctx));
  return wrap;
}
