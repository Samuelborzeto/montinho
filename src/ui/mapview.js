// Cidades no mapa-múndi: um alfinete por lugar, que acende quando você tem as cartas.
import world from '../data/worldmap.json';
import { geoGroups } from '../data/cidades-geo.js';
import { renderCard } from './card.js';
import { showGallery } from './gallery.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const VIEWS = { mundo: [0, 14, 360, 132], europa: [166, 28, 48, 30], brasil: [104, 82, 44, 44] };
let view = 'mundo', picked = null;

export const hasMap = album => album.id === 'cidades';

export function renderMap(ctx, album) {
  const wrap = el('div', 'mapwrap');
  const groups = geoGroups(album.cards);
  const owned = album.cards.filter(c => ctx.state.owned[c.id]);
  const tabs = el('div', 'seg small');
  Object.keys(VIEWS).forEach(v => {
    const b = el('button', 'segb' + (v === view ? ' on' : ''), v[0].toUpperCase() + v.slice(1));
    b.addEventListener('click', () => { view = v; ctx.set(ctx.state); });
    tabs.appendChild(b);
  });
  const [x, y, w, h] = VIEWS[view];
  const r = w * 0.016;
  const pins = groups.map((g, i) => {
    const has = g.cards.filter(c => ctx.state.owned[c.id]).length;
    const st = has === g.cards.length ? 'full' : has ? 'part' : 'none';
    const cx = g.lon + 180, cy = 90 - g.lat;
    return `<g class="pin ${st}${picked === g.label ? ' sel' : ''}" data-i="${i}" transform="translate(${cx} ${cy})">${st === 'full' ? `<circle class="halo" r="${r * 2.2}"/>` : ''}<circle r="${r * (g.cards.length > 1 ? 1.35 : 1)}"/>${g.cards.length > 1 ? `<text y="${r * 0.45}" font-size="${r * 1.3}">${g.cards.length}</text>` : ''}</g>`;
  }).join('');
  const map = el('div', 'worldmap');
  map.innerHTML = `<svg viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="Mapa das cartas de ${album.name}"><rect x="-10" y="-10" width="380" height="200" class="sea"/><path class="land" d="${world.d}" stroke-width="${w * 0.002}"/>${pins}</svg>`;
  map.querySelectorAll('.pin').forEach(p => p.addEventListener('click', () => { picked = groups[+p.dataset.i].label; ctx.set(ctx.state); }));
  const legend = el('p', 'mut maplegend', 'Dourado: lugar completo · azul: falta carta · cinza: nenhuma ainda');
  wrap.append(tabs, map, legend);
  const g = groups.find(q => q.label === picked);
  if (g) {
    const sheet = el('div', 'panel mapsheet');
    const has = g.cards.filter(c => ctx.state.owned[c.id]).length;
    sheet.appendChild(el('h3', null, `${g.label} · ${has}/${g.cards.length}`));
    const grid = el('div', 'grid');
    g.cards.forEach(c => {
      const own = ctx.state.owned[c.id];
      const n = renderCard(c, own ? { mini: true } : { silhouette: true });
      if (own) n.addEventListener('click', () => showGallery(owned, c.id, ctx));
      grid.appendChild(n);
    });
    sheet.appendChild(grid);
    wrap.appendChild(sheet);
  }
  return wrap;
}
