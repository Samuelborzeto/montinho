import { renderCard } from './card.js';
import { RARITIES } from '../core/config.js';
import { renderBackup } from './backup.js';
import { themeButton } from './theme.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

function zoom(card) {
  const ov = el('div', 'zoom'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', card.name);
  const c = renderCard(card); ov.appendChild(c);
  ov.appendChild(el('p', 'mut', 'Toque para fechar'));
  ov.addEventListener('click', () => ov.remove());
  document.body.appendChild(ov);
}

export function renderAlbum(ctx) {
  const { state, album } = ctx;
  const wrap = el('div');
  const owned = album.cards.filter(c => state.owned[c.id]);
  const head = el('div', 'albhead');
  const ttl = el('div'); ttl.append(el('h1', null, album.name), el('small', null, 'Álbum 0 · edição de teste'));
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
    if (has) { node.tabIndex = 0; node.setAttribute('role', 'button'); node.setAttribute('aria-label', c.name); node.addEventListener('click', () => zoom(c)); }
    grid.appendChild(node);
  });
  wrap.appendChild(grid);

  const pileIds = Object.keys(state.pile).filter(id => state.pile[id].dup + state.pile[id].modo > 0);
  const ps = el('section', 'panel');
  ps.appendChild(el('h2', null, 'Montinho de bater'));
  if (!pileIds.length) ps.appendChild(el('p', 'mut', 'Sem cartas repetidas ainda.'));
  else {
    const total = pileIds.reduce((s, id) => s + state.pile[id].dup + state.pile[id].modo, 0);
    ps.appendChild(el('p', 'mut', `${total} cartas no montinho`));
    const g = el('div', 'grid');
    pileIds.map(id => ctx.byId[id]).filter(Boolean).sort((a, b) => a.num - b.num).forEach(c => {
      const p = state.pile[c.id];
      const box = el('div', 'pilecard');
      const node = renderCard(c, { mini: true }); node.addEventListener('click', () => zoom(c));
      box.appendChild(node);
      const lab = el('div', 'pilecount');
      if (p.dup) lab.appendChild(el('span', null, `x${p.dup}`));
      if (p.modo) lab.appendChild(el('span', 'm', `modo x${p.modo}`));
      box.appendChild(lab);
      g.appendChild(box);
    });
    ps.appendChild(g);
  }
  wrap.appendChild(ps);
  wrap.appendChild(renderBackup(ctx));
  return wrap;
}
