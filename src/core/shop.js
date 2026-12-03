import { bumpDaily } from './objectives.js';
// Montinho vira moeda: repetidas queimadas pagam packs na loja.
export const COIN_VALUE = { comum: 1, rara: 3, epica: 8, lendaria: 20, holo: 50 };
export const SHOP_PRICES = { azul: 40, prata: 100, roxo: 250, dourado: 600, arcoiris: 1200 };

const picks = (state, byId, rarity) => Object.entries(state.pile || {})
  .filter(([id, p]) => p.dup > 0 && byId[id] && (!rarity || byId[id].rarity === rarity));

export function burnValue(state, byId, rarity) {
  return picks(state, byId, rarity).reduce((acc, [id, p]) => ({
    cards: acc.cards + p.dup, coins: acc.coins + p.dup * COIN_VALUE[byId[id].rarity],
  }), { cards: 0, coins: 0 });
}

export function burn(state, byId, rarity, now = Date.now()) {
  const { cards, coins } = burnValue(state, byId, rarity);
  if (!cards) return state;
  const gone = new Set(picks(state, byId, rarity).map(([id]) => id));
  const pile = Object.fromEntries(Object.entries(state.pile).filter(([id]) => !gone.has(id)));
  const st = state.stats || { packs: {}, cards: {}, modo: 0 };
  return bumpDaily({ ...state, pile, coins: (state.coins || 0) + coins, stats: { ...st, burned: (st.burned || 0) + cards, coinsEarned: (st.coinsEarned || 0) + coins } }, now, { burned: cards });
}

export function buy(state, type, now = Date.now()) {
  const price = SHOP_PRICES[type];
  if (!price || (state.coins || 0) < price) return state;
  return bumpDaily({ ...state, coins: state.coins - price, stash: [...state.stash, type] }, now, { bought: 1 });
}
