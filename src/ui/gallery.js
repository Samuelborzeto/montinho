// Galeria em tela cheia: uma carta por vez, fundo com a própria foto desfocada.
import { renderCard } from './card.js';
import { attachTilt } from './tilt.js';
import { stampSvg } from './stamps.js';
import { PACK_STYLE } from './packart.js';

const RLABEL = { comum: 'Comum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária', holo: 'Holográfica' };
const day = t => new Date(t).toLocaleDateString('pt-BR');

// verso da carta: quando e de onde veio; holo ganha selo do álbum
function backFace(c, state) {
  const b = el('div', 'cback'); b.dataset.r = c.rarity;
  const rec = state?.got?.[c.id];
  const dup = state?.pile?.[c.id]?.dup || 0;
  b.appendChild(el('p', 'cb-top', `${String(c.num).padStart(3, '0')}/${String(c.total).padStart(3, '0')} · ${RLABEL[c.rarity]}`));
  b.appendChild(el('h3', null, c.name));
  if (c.rarity === 'holo') { const s = el('div', 'cb-stamp'); s.innerHTML = stampSvg(c, rec?.at ? rec : { ...rec, before: state?.logSince }); b.appendChild(s); }
  const l = el('div', 'cb-lines');
  const row = (k, v) => { const r = el('div'); r.append(el('span', null, k), el('b', null, v)); l.appendChild(r); };
  if (rec?.at) { row('Tirada em', day(rec.at)); row('Veio no pack', PACK_STYLE[rec.pack]?.label || rec.pack); }
  else row('Tirada', state?.logSince ? `antes de ${day(state.logSince)}` : 'antes do registro');
  if (rec?.serial) row('Holo', `nº ${rec.serial}`);
  row('Repetidas no montinho', String(dup));
  b.appendChild(l);
  return b;
}

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function showGallery(cards, startId, ctx) {
  if (!cards.length) return;
  const ov = el('div', 'gallery'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Galeria');
  const bg = el('div', 'gal-bg'); const bgi = el('img'); bgi.alt = ''; bg.appendChild(bgi);
  const close = el('button', 'btn gal-x', '✕'); close.setAttribute('aria-label', 'Fechar');
  const count = el('p', 'gal-n');
  const rail = el('div', 'gal-rail');
  const info = el('div', 'gal-info');
  cards.forEach(c => {
    const s = el('div', 'gal-slide');
    const card = renderCard(c);
    const flip = el('div', 'cflip'); const fr = el('div', 'cflip-in');
    if (c.rarity === 'holo') {
      const t = el('div', 'tilt3d'); card.querySelector('.front')?.appendChild(el('div', 'glare'));
      t.appendChild(card); attachTilt(t, { max: 22 }); fr.appendChild(t);
    } else fr.appendChild(card);
    flip.appendChild(fr); s.appendChild(flip);
    card.classList.add('open', 'static');
    flip.addEventListener('click', () => {
      if (!fr.querySelector('.cback')) fr.appendChild(backFace(c, ctx?.state));
      flip.classList.toggle('flipped');
      if (navigator.vibrate) navigator.vibrate(8);
    });
    rail.appendChild(s);
  });
  ov.append(bg, close, count, rail, info);
  document.body.appendChild(ov);
  let cur = -1;
  const show = i => {
    if (i === cur) return; cur = i; const c = cards[i];
    bgi.src = c.img;
    count.textContent = `${i + 1} de ${cards.length} · toque na carta para virar`;
    info.innerHTML = '';
    info.append(el('h2', null, c.name), el('p', 'gal-place', c.place), el('p', null, c.about || c.desc));
  };
  rail.addEventListener('scroll', () => show(Math.max(0, Math.min(cards.length - 1, Math.round(rail.scrollLeft / rail.clientWidth)))), { passive: true });
  const start = Math.max(0, cards.findIndex(c => c.id === startId));
  requestAnimationFrame(() => { rail.scrollLeft = start * rail.clientWidth; show(start); });
  show(start);
  const shut = () => ov.remove();
  close.addEventListener('click', shut);
  ov.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
  setTimeout(() => close.focus({ preventScroll: true }), 50);
}
