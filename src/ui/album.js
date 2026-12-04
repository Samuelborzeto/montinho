import { renderCard } from './card.js';
import { RARITIES } from '../core/config.js';
import { themeButton } from './theme.js';
import { showDetails } from './details.js';
import { renderCover, showCover } from './cover.js';
import { hasCover } from '../core/covers.js';
import { renderBook } from './book.js';
import { showGallery } from './gallery.js';
import { renderMap, hasMap } from './mapview.js';
import { showMissing } from './mira.js';

let mode = 'livro';
let onlyMissing = false;

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function renderAlbum(ctx, album) {
  const { state } = ctx;
  const wrap = el('div');
  const owned = album.cards.filter(c => state.owned[c.id]);
  const head = el('div', 'albhead');
  const back = el('button', 'btn backbtn', '‹ Coleção'); back.addEventListener('click', () => ctx.openAlbum(null)); wrap.appendChild(back);
  const ttl = el('div'); ttl.append(el('h1', null, album.name), el('small', null, album.tag || ''));
  const tot = el('div', 'total', String(owned.length)); tot.appendChild(el('span', null, `/${album.cards.length}`));
  const right = el('div', 'row'); right.append(tot, themeButton(t => ctx.setTheme(t)));
  head.append(ttl, right);
  wrap.appendChild(head);
  const pr = el('div', 'progress'); const bar = el('i'); bar.style.width = (owned.length / album.cards.length * 100) + '%'; pr.appendChild(bar);
  wrap.appendChild(pr);

  // capa: trancada até completar o álbum
  const cv = el('div', 'cover-slot');
  const open = hasCover(state, album);
  const node = renderCover(album, { locked: !open });
  if (open) { node.tabIndex = 0; node.setAttribute('role', 'button'); node.addEventListener('click', () => showCover(album)); }
  cv.appendChild(node);
  wrap.appendChild(cv);

  // jeito de ver: livro, grade ou mapa; galeria em tela cheia
  const vbar = el('div', 'viewbar');
  const seg = el('div', 'seg');
  const modes = [['livro', 'Álbum'], ['grade', 'Grade']].concat(hasMap(album) ? [['mapa', 'Mapa']] : []);
  if (!modes.some(([m]) => m === mode)) mode = 'livro';
  modes.forEach(([m, label]) => {
    const b = el('button', 'segb' + (m === mode ? ' on' : ''), label);
    b.addEventListener('click', () => { mode = m; ctx.set(ctx.state); });
    seg.appendChild(b);
  });
  const full = el('button', 'btn galbtn', 'Tela cheia');
  full.disabled = !owned.length;
  full.addEventListener('click', () => showGallery(owned, owned[0]?.id, ctx));
  vbar.append(seg, full);
  wrap.appendChild(vbar);
  const missing = album.cards.length - owned.length;
  if (mode !== 'mapa' && missing) {
    const f = el('button', 'filterchip' + (onlyMissing ? ' on' : ''), `Só as que faltam (${missing})`);
    f.setAttribute('aria-pressed', String(onlyMissing));
    f.addEventListener('click', () => { onlyMissing = !onlyMissing; ctx.set(ctx.state); });
    wrap.appendChild(f);
  }
  const filtering = onlyMissing && missing > 0;

  if (mode === 'livro' && !filtering) { wrap.appendChild(renderBook(ctx, album)); return wrap; }
  if (mode === 'mapa') { wrap.appendChild(renderMap(ctx, album)); return wrap; }

  // uma faixa por raridade, da mais rara para a mais comum
  const RLABEL = { holo: 'Holográficas', lendaria: 'Lendárias', epica: 'Épicas', rara: 'Raras', comum: 'Comuns' };
  [...RARITIES].reverse().forEach(r => {
    const all = album.cards.filter(c => c.rarity === r);
    if (!all.length) return;
    const has = all.filter(c => state.owned[c.id]).length;
    if (filtering && has === all.length) return;
    const head = el('div', 'rarhead'); head.dataset.r = r;
    head.append(el('i'), el('b', null, RLABEL[r]), el('span', null, `${has}/${all.length}`));
    wrap.appendChild(head);
    const grid = el('div', 'grid');
    all.forEach(c => {
      const own = state.owned[c.id];
      if (filtering && own) return;
      const node = renderCard(c, own ? { mini: true } : { silhouette: true });
      if (!own) {
        node.tabIndex = 0; node.setAttribute('role', 'button'); node.setAttribute('aria-label', `Carta ${c.num}, falta`);
        if ((state.watch || []).includes(c.id)) node.classList.add('watched');
        node.addEventListener('click', () => showMissing(ctx, c, album));
      }
      if (own) { node.tabIndex = 0; node.setAttribute('role', 'button'); node.setAttribute('aria-label', c.name); node.addEventListener('click', () => showDetails(c, ctx.state)); }
      grid.appendChild(node);
    });
    wrap.appendChild(grid);
  });

  return wrap;
}
