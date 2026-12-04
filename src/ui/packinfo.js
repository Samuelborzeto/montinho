import { packOdds } from '../core/packs.js';
import { RARITIES } from '../core/config.js';
import { PACK_STYLE, packSvg } from './packart.js';

const RLABEL = { comum: 'Comum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária', holo: 'Holográfica' };
const pc = v => (v >= 10 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v.toFixed(2)).replace('.', ',') + '%';

function table(title, odds) {
  const s = document.createElement('div'); s.className = 'pinfo-t';
  const h = document.createElement('small'); h.textContent = title; s.appendChild(h);
  const tot = Object.values(odds).reduce((a, b) => a + b, 0);
  for (const r of RARITIES) {
    if (!odds[r]) continue;
    const row = document.createElement('div'); row.className = 'pinfo-r r-' + r;
    row.innerHTML = `<span>${RLABEL[r]}</span><i style="width:${Math.max(2, (100 * odds[r]) / tot)}%"></i><b>${pc((100 * odds[r]) / tot)}</b>`;
    s.appendChild(row);
  }
  return s;
}

// Balão com as probabilidades de um pack
export function showPackInfo(type, album, owned) {
  document.querySelector('.themepop')?.remove();
  const o = packOdds(type, album, owned);
  const ov = document.createElement('div'); ov.className = 'themepop pinfo'; ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-label', `Probabilidades do pack ${PACK_STYLE[type].label}`);
  const box = document.createElement('div'); box.className = 'themepop-b';
  const head = document.createElement('div'); head.className = 'pinfo-h';
  const art = document.createElement('span'); art.className = 'pinfo-art'; art.innerHTML = packSvg(type, '');
  const ht = document.createElement('div');
  ht.innerHTML = `<b>Pack ${PACK_STYLE[type].label}</b><small>${o.cards} cartas</small>`;
  head.append(art, ht); box.appendChild(head);
  box.appendChild(table(o.last ? `${o.normal} cartas normais, cada uma` : `Cada uma das ${o.normal} cartas`, o.slot));
  if (o.last) box.appendChild(table('Última carta (a garantida)', o.last));
  const sum = document.createElement('div'); sum.className = 'pinfo-s';
  sum.innerHTML = `<div><b>${pc(o.holo)}</b><span>de vir pelo menos 1 holográfica</span></div><div><b>${pc(o.nova)}</b><span>de vir pelo menos 1 carta que você não tem</span></div>`;
  box.appendChild(sum);
  const x = document.createElement('button'); x.className = 'btn themepop-x'; x.textContent = 'Fechar';
  x.addEventListener('click', () => ov.remove()); box.appendChild(x);
  ov.appendChild(box);
  ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
}

export function infoButton(type, album, owned) {
  const b = document.createElement('button'); b.className = 'packinfo'; b.textContent = 'i';
  b.setAttribute('aria-label', `Ver probabilidades do pack ${PACK_STYLE[type].label}`);
  b.addEventListener('click', e => { e.stopPropagation(); showPackInfo(type, album, owned); });
  return b;
}
