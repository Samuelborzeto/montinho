import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import data from '../src/data/cidades.json';
import { loadAlbum, cardsByRarity } from '../src/core/album.js';

const album = loadAlbum(data);
describe('álbum Cidades', () => {
  it('tem 80 cartas', () => { expect(album.cards).toHaveLength(80); });
  it('distribuição por raridade', () => {
    const by = cardsByRarity(album);
    expect(Object.fromEntries(Object.entries(by).map(([r, c]) => [r, c.length])))
      .toEqual({ comum: 44, rara: 20, epica: 10, lendaria: 4, holo: 2 });
  });
  it('números de 1 a 80 sem repetição', () => {
    expect(album.cards.map(c => c.num).sort((a, b) => a - b)).toEqual(Array.from({ length: 80 }, (_, i) => i + 1));
  });
  it('ids únicos', () => { expect(new Set(album.cards.map(c => c.id)).size).toBe(80); });
  it('descrição curta', () => { album.cards.forEach(c => expect(c.desc.length, c.id).toBeLessThanOrEqual(90)); });
  it('toda foto existe', () => { album.cards.forEach(c => expect(existsSync('public/' + c.img), c.img).toBe(true)); });
  it('toda carta tem um texto de detalhes', () => { album.cards.forEach(c => { expect(typeof c.about, c.id).toBe('string'); expect(c.about.length, c.id).toBeGreaterThan(80); expect(c.about.length, c.id).toBeLessThanOrEqual(360); }); });
  it('todo crédito começa com Foto:', () => { album.cards.forEach(c => expect(c.credit.startsWith('Foto: '), c.id).toBe(true)); });
});
