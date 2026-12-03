import { describe, it, expect } from 'vitest';
import { newState } from '../src/core/state.js';
import { COIN_VALUE, SHOP_PRICES, burnValue, burn, buy } from '../src/core/shop.js';
const T = 1764763200000;
const rar = { a: 'comum', b: 'holo', c: 'rara' };
const byId = Object.fromEntries(Object.entries(rar).map(([id, rarity]) => [id, { id, rarity }]));

describe('loja do montinho', () => {
  it('valores e preços combinados', () => {
    expect(COIN_VALUE).toEqual({ comum: 1, rara: 3, epica: 8, lendaria: 20, holo: 50 });
    expect(SHOP_PRICES).toEqual({ azul: 40, prata: 100, roxo: 250, dourado: 600, arcoiris: 1200 });
  });
  it('queimar repetidas de uma raridade vira moeda e tira do montinho', () => {
    const s = { ...newState(T), pile: { a: { dup: 4, modo: 0 }, b: { dup: 1, modo: 0 }, c: { dup: 2, modo: 0 } } };
    expect(burnValue(s, byId, 'comum')).toEqual({ cards: 4, coins: 4 });
    const n = burn(s, byId, 'comum');
    expect(n.coins).toBe(4);
    expect(n.pile).toEqual({ b: { dup: 1, modo: 0 }, c: { dup: 2, modo: 0 } });
    expect(n.stats.burned).toBe(4);
  });
  it('queimar tudo soma todas as raridades', () => {
    const s = { ...newState(T), coins: 10, pile: { a: { dup: 4, modo: 0 }, b: { dup: 1, modo: 0 }, c: { dup: 2, modo: 0 } } };
    const n = burn(s, byId, null);
    expect(n.coins).toBe(10 + 4 + 50 + 6);
    expect(n.pile).toEqual({});
  });
  it('comprar desconta moedas e põe o pack nos seus packs', () => {
    const s = { ...newState(T), coins: 130, stash: ['azul'] };
    const n = buy(s, 'prata');
    expect(n.coins).toBe(30);
    expect(n.stash).toEqual(['azul', 'prata']);
  });
  it('sem moeda suficiente não compra', () => {
    const s = { ...newState(T), coins: 39 };
    expect(buy(s, 'azul')).toBe(s);
  });
});
