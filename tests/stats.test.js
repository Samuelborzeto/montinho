import { describe, it, expect } from 'vitest';
import { newState, openFromStash, openAnsiedade } from '../src/core/state.js';
import { ALBUMS } from '../src/core/albums.js';
const T = 1764763200000;
describe('estatísticas', () => {
  it('conta packs por tipo e cartas por raridade só nos packs normais', () => {
    let s = { ...newState(T), stash: ['azul', 'roxo'] };
    s = openFromStash(s, 0, ALBUMS[0], () => 0.0001, T).state;
    s = openFromStash(s, 0, ALBUMS[0], () => 0.0001, T).state;
    expect(s.stats.packs).toEqual({ azul: 1, roxo: 1 });
    expect(s.stats.cards.comum).toBe(6);
    expect(s.stats.cards.epica).toBe(1);
  });
  it('modo conta só quantos packs foram abertos', () => {
    const s = openAnsiedade(newState(T), 'azul', ALBUMS[0], Math.random, T).state;
    expect(s.stats.modo).toBe(1);
    expect(s.stats.packs).toEqual({});
  });
});
