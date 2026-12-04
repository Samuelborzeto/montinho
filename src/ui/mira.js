// Mira: marcar cartas que faltam para acompanhar. Não muda a chance de sair.
import { toggleWatch, WATCH_MAX } from '../core/state.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
export const RLABEL = { comum: 'Comum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária', holo: 'Holográfica' };
const num = c => String(c.num).padStart(3, '0');

export function showMissing(ctx, card, album) {
  document.querySelector('.themepop')?.remove();
  const ov = el('div', 'themepop'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', `Carta ${num(card)}`);
  const box = el('div', 'themepop-b mira-b');
  const head = el('div', 'mira-h'); head.dataset.r = card.rarity;
  head.append(el('span', 'mira-n', num(card)), (() => { const d = el('div'); d.append(el('b', null, `Carta ${num(card)} · ${RLABEL[card.rarity]}`), el('small', null, `${album.name} · você ainda não tem`)); return d; })());
  box.appendChild(head);
  const on = () => (ctx.state.watch || []).includes(card.id);
  const full = () => (ctx.state.watch || []).length >= WATCH_MAX && !on();
  const btn = el('button', 'btn primary');
  const note = el('p', 'mut');
  const paint = () => {
    btn.textContent = on() ? 'Tirar da mira' : 'Colocar na mira';
    btn.disabled = full();
    note.textContent = full() ? `Já tem ${WATCH_MAX} cartas na mira. Tire uma para marcar esta.` : 'Quando ela sair num pack, a abertura avisa. A chance de sair não muda.';
  };
  btn.addEventListener('click', () => { ctx.set(toggleWatch(ctx.state, card.id)); paint(); });
  paint();
  const x = el('button', 'btn themepop-x', 'Fechar'); x.addEventListener('click', () => ov.remove());
  box.append(btn, note, x); ov.appendChild(box);
  ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
}

// cartão da tela inicial com as cartas na mira
export function renderMiraCard(ctx) {
  const w = (ctx.state.watch || []).map(id => ctx.byId[id]).filter(Boolean);
  if (!w.length) return null;
  const box = el('section', 'panel miracard');
  const h = el('div', 'mira-top'); h.append(el('h2', null, '◎ Na mira'));
  const got = w.filter(c => ctx.state.owned[c.id]);
  if (got.length) {
    const clr = el('button', 'linkbtn', 'Tirar as que já tem');
    clr.addEventListener('click', () => { let s = ctx.state; got.forEach(c => { s = toggleWatch(s, c.id); }); ctx.set(s); });
    h.appendChild(clr);
  }
  box.appendChild(h);
  const list = el('div', 'mira-list');
  w.forEach(c => {
    const has = !!ctx.state.owned[c.id];
    const it = el('div', 'mira-it' + (has ? ' has' : '')); it.dataset.r = c.rarity;
    it.append(el('span', 'mira-n', num(c)), (() => { const d = el('div'); d.append(el('b', null, has ? c.name : RLABEL[c.rarity]), el('small', null, has ? 'Tirou!' : 'Falta')); return d; })());
    list.appendChild(it);
  });
  box.appendChild(list);
  return box;
}
