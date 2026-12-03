import { describe, it, expect } from 'vitest';
import cidades from '../src/data/cidades.json';
import { geoGroups } from '../src/data/cidades-geo.js';
describe('mapa de Cidades', () => {
  it('toda carta tem lugar no mapa', () => {
    const n = geoGroups(cidades.cards).reduce((s, g) => s + g.cards.length, 0);
    expect(n).toBe(cidades.cards.length);
  });
});
