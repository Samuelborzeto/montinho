// Álbum de papel: páginas de 9 figurinhas que viram com o dedo.
import { renderCard } from './card.js';
import { showGallery } from './gallery.js';
import { showMissing } from './mira.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const PER = 9;
const pageOf = new Map(); // página aberta por álbum, enquanto o app estiver aberto
const tilt = id => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0; return ((h % 7) - 3) * 0.7; };

function pageEl(ctx, album, p) {
  const page = el('div', 'bpage');
  const owned = album.cards.filter(c => ctx.state.owned[c.id]);
  album.cards.slice(p * PER, p * PER + PER).forEach(c => {
    const slot = el('div', 'bslot');
    slot.appendChild(el('span', 'bnum', String(c.num).padStart(3, '0')));
    if (ctx.state.owned[c.id]) {
      const st = el('div', 'sticker'); st.style.setProperty('--r', tilt(c.id) + 'deg');
      st.appendChild(renderCard(c, { mini: true }));
      st.addEventListener('click', () => showGallery(owned, c.id, ctx));
      slot.appendChild(st);
    } else {
      slot.classList.add('empty');
      if ((ctx.state.watch || []).includes(c.id)) slot.classList.add('watched');
      slot.setAttribute('role', 'button'); slot.tabIndex = 0;
      slot.addEventListener('click', () => showMissing(ctx, c, album));
    }
    page.appendChild(slot);
  });
  page.appendChild(el('span', 'bfoot', `${album.name} · ${p + 1}`));
  return page;
}

export function renderBook(ctx, album) {
  const pages = Math.ceil(album.cards.length / PER);
  let p = Math.min(pageOf.get(album.id) || 0, pages - 1);
  const wrap = el('div', 'bookwrap');
  const book = el('div', 'book');
  const nav = el('div', 'booknav');
  const prev = el('button', 'btn', '‹'), next = el('button', 'btn', '›'), lab = el('span');
  prev.setAttribute('aria-label', 'Página anterior'); next.setAttribute('aria-label', 'Próxima página');
  nav.append(prev, lab, next);
  let busy = false;
  const paint = () => {
    book.innerHTML = ''; book.appendChild(pageEl(ctx, album, p));
    lab.textContent = `Página ${p + 1} de ${pages}`;
    prev.disabled = p === 0; next.disabled = p === pages - 1;
    pageOf.set(album.id, p);
  };
  const turn = dir => {
    const to = p + dir;
    if (busy || to < 0 || to >= pages) return;
    busy = true;
    const old = book.firstChild;
    if (dir > 0) { // a página atual vira para a esquerda, revelando a próxima por baixo
      const flip = old; flip.classList.add('flip', 'out');
      p = to; book.insertBefore(pageEl(ctx, album, p), flip);
    } else { // a anterior volta por cima
      p = to; const flip = pageEl(ctx, album, p); flip.classList.add('flip', 'in'); book.appendChild(flip);
    }
    if (navigator.vibrate) navigator.vibrate(8);
    setTimeout(() => { busy = false; paint(); }, 620);
  };
  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  let sx = null;
  book.addEventListener('pointerdown', e => { sx = e.clientX; });
  book.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1); });
  paint();
  wrap.append(book, nav);
  return wrap;
}
