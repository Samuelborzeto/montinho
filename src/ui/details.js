import { renderCard } from './card.js';
import { attachTilt } from './tilt.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function showDetails(card, state) {
  const ov = el('div', 'details'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', card.name);
  const box = el('div', 'det-box');
  const c = renderCard(card); c.classList.add('det-card');
  const info = el('div', 'det-info');
  info.append(el('h2', null, card.name), el('p', 'det-place', card.place));
  const owned = state?.owned?.[card.id] ? 1 : 0;
  const pile = state?.pile?.[card.id] || { dup: 0, modo: 0 };
  const tags = el('div', 'det-tags');
  tags.appendChild(el('span', 'det-num', `${String(card.num).padStart(3, '0')}/080`));
  tags.appendChild(el('span', null, owned ? 'No álbum' : 'Ainda não está no álbum'));
  if (pile.dup + pile.modo) tags.appendChild(el('span', null, `${pile.dup + pile.modo} no montinho`));
  info.appendChild(tags);
  info.appendChild(el('p', 'det-about', card.about || card.desc));
  if (card.credit) info.appendChild(el('p', 'det-credit', card.credit));
  const close = el('button', 'btn block', 'Fechar');
  close.addEventListener('click', () => ov.remove());
  let cardNode = c;
  if (card.rarity === 'holo') {
    cardNode = el('div', 'tilt3d det-tilt');
    c.querySelector('.front')?.appendChild(el('div', 'glare'));
    cardNode.appendChild(c); attachTilt(cardNode, { max: 22 });
  }
  box.append(cardNode, info, close);
  ov.appendChild(box);
  ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
  close.focus({ preventScroll: true });
}
