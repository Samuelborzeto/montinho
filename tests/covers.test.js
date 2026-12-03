import { describe, it, expect } from 'vitest';
import { newState } from '../src/core/state.js';
import { ALBUMS } from '../src/core/albums.js';
import { coversToReveal, markCoverSeen, hasCover } from '../src/core/covers.js';
const T = 1764763200000;
const full = a => Object.fromEntries(a.cards.map(c => [c.id, 1]));

describe('capa do álbum', () => {
  it('trancada enquanto o álbum não fecha', () => {
    const s = newState(T);
    expect(hasCover(s, ALBUMS[0])).toBe(false);
    expect(coversToReveal(s)).toEqual([]);
  });
  it('álbum completo libera a capa e pede a revelação uma vez só', () => {
    let s = { ...newState(T), owned: full(ALBUMS[0]) };
    expect(hasCover(s, ALBUMS[0])).toBe(true);
    expect(coversToReveal(s).map(a => a.id)).toEqual([ALBUMS[0].id]);
    s = markCoverSeen(s, ALBUMS[0].id);
    expect(coversToReveal(s)).toEqual([]);
    expect(hasCover(s, ALBUMS[0])).toBe(true);
  });
});
