import { renderCard } from './card.js';
import { RARITIES } from '../core/config.js';
import { themeButton } from './theme.js';
import { showDetails } from './details.js';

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

  const chips = el('div', 'chips');
  RARITIES.forEach(r => {
    const all = album.cards.filter(c => c.rarity === r);
    const has = all.filter(c => state.owned[c.id]).length;
    const ch = el('span', 'chip'); ch.dataset.r = r;
    ch.append(el('i'), document.createTextNode(`${has}/${all.length}`));
    chips.appendChild(ch);
  });
  wrap.appendChild(chips);

  const grid = el('div', 'grid');
  album.cards.forEach(c => {
    const has = state.owned[c.id];
    const node = renderCard(c, has ? { mini: true } : { silhouette: true });
    if (has) { node.tabIndex = 0; node.setAttribute('role', 'button'); node.setAttribute('aria-label', c.name); node.addEventListener('click', () => showDetails(c, ctx.state)); }
    grid.appendChild(node);
  });
  wrap.appendChild(grid);

  return wrap;
}
