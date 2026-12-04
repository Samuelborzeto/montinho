import { renderCard } from './card.js';
import { showDetails } from './details.js';
import { PACK_STYLE, packSvg } from './packart.js';
import { COIN_VALUE, SHOP_PRICES, burnValue, burn, buy } from '../core/shop.js';
import { RARITIES } from '../core/config.js';
import { infoButton } from './packinfo.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const RLABEL = { comum: 'Comuns', rara: 'Raras', epica: 'Épicas', lendaria: 'Lendárias', holo: 'Holográficas' };
const fmt = n => n.toLocaleString('pt-BR');
let armed = null; // botão de queimar esperando o 2º toque

function burnButton(ctx, rarity, label) {
  const v = burnValue(ctx.state, ctx.byId, rarity);
  const key = rarity || 'tudo';
  const b = el('button', 'btn burnbtn' + (armed === key ? ' armed' : ''), armed === key ? `Confirmar +${fmt(v.coins)}` : label);
  b.disabled = !v.cards;
  b.addEventListener('click', () => {
    if (armed !== key) { armed = key; ctx.set(ctx.state); return; }
    armed = null;
    ctx.set(burn(ctx.state, ctx.byId, rarity));
    ctx.toast(`${v.cards} cartas queimadas: +${fmt(v.coins)} moedas`);
  });
  return b;
}

function renderBurn(ctx) {
  const box = el('section', 'panel burn');
  box.appendChild(el('h2', null, 'Queimar repetidas'));
  box.appendChild(el('p', 'mut', 'Toque 2 vezes para confirmar. A carta do álbum fica, só a cópia vira moeda.'));
  RARITIES.forEach(r => {
    const v = burnValue(ctx.state, ctx.byId, r);
    const row = el('div', 'burnrow'); row.dataset.r = r;
    const info = el('div');
    info.append(el('b', null, `${RLABEL[r]} · ${v.cards}`), el('span', 'mut', `${COIN_VALUE[r]} moeda${COIN_VALUE[r] > 1 ? 's' : ''} cada`));
    row.append(el('i', 'dot'), info, burnButton(ctx, r, `+${fmt(v.coins)}`));
    box.appendChild(row);
  });
  const all = burnValue(ctx.state, ctx.byId, null);
  const allBtn = burnButton(ctx, null, `Queimar tudo · +${fmt(all.coins)}`); allBtn.classList.add('burnall');
  box.appendChild(allBtn);
  return box;
}

function renderShop(ctx) {
  const coins = ctx.state.coins || 0;
  const box = el('section', 'panel shop');
  box.appendChild(el('h2', null, 'Loja de packs'));
  box.appendChild(el('p', 'mut', `Packs de ${ctx.album.name}. Toque 2 vezes para comprar; vão direto para Seus packs.`));
  const g = el('div', 'shopgrid');
  Object.keys(SHOP_PRICES).forEach(t => {
    const price = SHOP_PRICES[t];
    const item = el('div', 'shopitem' + (coins >= price ? '' : ' short'));
    const art = el('div', 'shopart'); art.innerHTML = packSvg(t, ctx.album.name.toUpperCase());
    art.appendChild(infoButton(t, ctx.album, ctx.state.owned));
    const b = el('button', 'btn shopbtn', `${fmt(price)}`);
    b.prepend(el('i', 'coin'));
    b.disabled = coins < price;
    b.setAttribute('aria-label', `Comprar pack ${PACK_STYLE[t].label} por ${price} moedas`);
    const key = 'buy:' + t;
    if (armed === key) { b.textContent = 'Confirmar'; b.classList.add('armed'); }
    b.addEventListener('click', () => {
      if (armed !== key) { armed = key; ctx.set(ctx.state); return; } // 1º toque pede confirmação
      armed = null; ctx.set(buy(ctx.state, t)); ctx.toast(`Pack ${PACK_STYLE[t].label} comprado`);
    });
    const falta = coins >= price ? '' : `faltam ${fmt(price - coins)}`;
    item.append(art, el('b', null, PACK_STYLE[t].label), b, el('small', 'mut', falta));
    g.appendChild(item);
  });
  box.appendChild(g);
  return box;
}

export function renderPile(ctx) {
  const { state } = ctx;
  const wrap = el('div');
  const head = el('div', 'albhead');
  const ttl = el('div'); ttl.append(el('h1', null, 'Montinho'), el('small', null, 'Queime as repetidas e junte moedas para a loja'));
  const wallet = el('div', 'wallet'); wallet.append(el('i', 'coin'), el('b', null, fmt(state.coins || 0)));
  wallet.setAttribute('aria-label', `${state.coins || 0} moedas`);
  head.append(ttl, wallet); wrap.appendChild(head);
  wrap.appendChild(renderShop(ctx));
  wrap.appendChild(renderBurn(ctx));
  const pileIds = Object.keys(state.pile).filter(id => state.pile[id].dup > 0 && ctx.byId[id]);
  const ps = el('section', 'panel');
  if (!pileIds.length) ps.appendChild(el('p', 'mut', 'Sem cartas repetidas agora.'));
  else {
    const total = pileIds.reduce((s, id) => s + state.pile[id].dup, 0);
    ps.appendChild(el('p', 'mut', `${total} cartas no montinho`));
    const g = el('div', 'grid');
    pileIds.map(id => ctx.byId[id]).sort((a, b) => a.album === b.album ? a.num - b.num : 0).forEach(c => {
      const box = el('div', 'pilecard');
      const node = renderCard(c, { mini: true }); node.addEventListener('click', () => showDetails(c, ctx.state));
      box.appendChild(node);
      const lab = el('div', 'pilecount'); lab.appendChild(el('span', null, `x${state.pile[c.id].dup}`));
      box.appendChild(lab);
      g.appendChild(box);
    });
    ps.appendChild(g);
  }
  wrap.appendChild(ps);
  return wrap;
}
