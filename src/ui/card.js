const COLOR = { comum: 'var(--com)', rara: 'var(--rar)', epica: 'var(--epi)', lendaria: 'var(--len)', holo: 'var(--holo)' };
const BADGE = { nova: 'Nova', repetida: 'Repetida', modo: 'Modo' };

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function renderCard(card, opts = {}) {
  const root = el('div', 'card');
  if (opts.silhouette) {
    root.classList.add('silhouette');
    const f = el('div', 'face'); f.appendChild(el('span', null, String(card.num).padStart(3, '0'))); root.appendChild(f);
    return root;
  }
  root.dataset.r = card.rarity;
  root.style.setProperty('--c', COLOR[card.rarity]);
  if (opts.mini) root.classList.add('mini');
  const inner = el('div', 'inner');
  const back = el('div', 'face back'); back.appendChild(el('i', null, '?'));
  const front = el('div', 'face front');
  const tag = el('div', 'tag'); tag.appendChild(el('span', null, `${String(card.num).padStart(3, '0')}/${String(card.total || 80).padStart(3, '0')}`));
  const art = el('div', 'art');
  const img = el('img'); img.alt = ''; img.src = card.img; img.loading = 'lazy'; img.decoding = 'async';
  if (card.pos) img.style.objectPosition = card.pos;
  if (card.fit === 'contain') art.classList.add('contain');
  art.appendChild(img);
  if (card.credit) art.appendChild(el('p', 'credit', card.credit));
  const info = el('div', 'info');
  info.append(el('p', 'name', card.name), el('p', 'place', card.place), el('p', 'desc', card.desc));
  front.append(tag, art, info);
  inner.append(back, front);
  root.appendChild(inner);
  if (!opts.faceDown) root.classList.add('open', 'static');
  if (opts.badge) root.appendChild(el('span', 'badge ' + opts.badge, BADGE[opts.badge]));
  return root;
}
