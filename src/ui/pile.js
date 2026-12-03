import { renderCard } from './card.js';
import { showDetails } from './details.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function renderPile(ctx) {
  const { state } = ctx;
  const wrap = el('div');
  const head = el('div', 'albhead');
  const ttl = el('div'); ttl.append(el('h1', null, 'Montinho'), el('small', null, 'Repetidas e cartas do modo matar ansiedade'));
  head.appendChild(ttl); wrap.appendChild(head);
  const pileIds = Object.keys(state.pile).filter(id => state.pile[id].dup + state.pile[id].modo > 0);
  const ps = el('section', 'panel');
  if (!pileIds.length) ps.appendChild(el('p', 'mut', 'Sem cartas repetidas ainda.'));
  else {
    const total = pileIds.reduce((s, id) => s + state.pile[id].dup + state.pile[id].modo, 0);
    ps.appendChild(el('p', 'mut', `${total} cartas no montinho`));
    const g = el('div', 'grid');
    pileIds.map(id => ctx.byId[id]).filter(Boolean).sort((a, b) => a.num - b.num).forEach(c => {
      const p = state.pile[c.id];
      const box = el('div', 'pilecard');
      const node = renderCard(c, { mini: true }); node.addEventListener('click', () => showDetails(c, ctx.state));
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
  return wrap;
}
