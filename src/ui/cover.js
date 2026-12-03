import { coverSvg } from './coverart.js';
import { attachTilt } from './tilt.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

// carta da capa: trancada (sem nenhuma pista) ou aberta
export function renderCover(album, { locked = false, tilt = false } = {}) {
  const c = el('div', 'cover' + (locked ? ' locked' : ''));
  if (locked) {
    c.innerHTML = `<div class="cv-lock">${LOCK}</div><b>000</b><span>???</span>`;
    c.setAttribute('aria-label', 'Capa trancada');
    return c;
  }
  c.innerHTML = coverSvg(album) + '<div class="cv-foil"></div><div class="cv-glare"></div><div class="cv-tag">000/' + String(album.cards.length).padStart(3, '0') + '</div><div class="cv-rar">MÍTICA</div>';
  c.setAttribute('aria-label', `Capa de ${album.name}`);
  if (!tilt) return c;
  const t = el('div', 'tilt3d cover-tilt'); t.appendChild(c); attachTilt(t, { max: 20 });
  return t;
}

// tela cheia para ver a capa ou revelar pela primeira vez
export function showCover(album, { reveal = false, onDone } = {}) {
  const ov = el('div', 'cover-ov' + (reveal ? ' reveal' : ''));
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', `Capa de ${album.name}`);
  const rays = el('div', 'cv-rays');
  const top = el('p', 'cv-top', reveal ? 'Álbum completo' : album.name);
  const stage = el('div', 'cv-stage');
  const locked = renderCover(album, { locked: true });
  const open = renderCover(album, { tilt: true });
  const bottom = el('p', 'cv-bottom', reveal ? `Capa de ${album.name} desbloqueada` : `Capa · ${album.tag || ''}`);
  const done = el('button', 'btn primary cv-done', reveal ? 'Guardar no álbum' : 'Fechar');
  const pop = el('div', 'cv-pop'); pop.appendChild(open);
  if (reveal) stage.append(locked, pop); else stage.append(pop);
  ov.append(rays, top, stage, bottom, done);
  document.body.appendChild(ov);
  const close = () => { ov.remove(); onDone?.(); };
  done.addEventListener('click', close);
  if (!reveal) ov.addEventListener('click', e => { if (e.target === ov) close(); });
  requestAnimationFrame(() => ov.classList.add('go'));
  setTimeout(() => done.focus({ preventScroll: true }), 50);
  if (navigator.vibrate && reveal) setTimeout(() => navigator.vibrate([30, 60, 30, 60, 120]), 2100);
}
