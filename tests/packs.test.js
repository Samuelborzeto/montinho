import { describe, it, expect } from 'vitest';
import { rollPack, packGlow } from '../src/core/packs.js';
import { loadAlbum } from '../src/core/album.js';
import { createRng } from '../src/core/rng.js';
import { RARITIES } from '../src/core/config.js';
import data from '../src/data/cidades.json';

const album = loadAlbum(data);
const rank = c => RARITIES.indexOf(c.rarity);
const card = r => album.cards.find(c => c.rarity === r);

describe('rollPack', () => {
  it('dourado sempre tem lendária ou holográfica', () => {
    const r = createRng(1);
    for (let i = 0; i < 2000; i++) expect(rollPack('dourado', album, r).some(c => rank(c) >= 3)).toBe(true);
  });
  it('arco-íris sempre tem holográfica', () => {
    const r = createRng(2);
    for (let i = 0; i < 2000; i++) expect(rollPack('arcoiris', album, r).some(c => c.rarity === 'holo')).toBe(true);
  });
  it('prisma: 8 cartas, a última pelo menos rara, holo em cerca de 6% dos packs', () => {
    const r = createRng(7); let holo = 0; const N = 20000;
    for (let i = 0; i < N; i++) {
      const p = rollPack('prisma', album, r);
      expect(p).toHaveLength(8);
      expect(rank(p[7])).toBeGreaterThanOrEqual(1);
      if (p.some(c => c.rarity === 'holo')) holo++;
    }
    expect(holo / N).toBeGreaterThan(0.05); expect(holo / N).toBeLessThan(0.07);
  });
  it('quantidade de cartas por tipo', () => {
    const r = createRng(3);
    expect(rollPack('azul', album, r)).toHaveLength(3);
    expect(rollPack('roxo', album, r)).toHaveLength(4);
    expect(rollPack('arcoiris', album, r)).toHaveLength(5);
  });
  it('nunca repete carta no mesmo pack', () => {
    const r = createRng(4);
    for (let i = 0; i < 5000; i++) {
      const p = rollPack(i % 2 ? 'arcoiris' : 'azul', album, r);
      expect(new Set(p.map(c => c.id)).size).toBe(p.length);
    }
  });
  it('nunca repete mesmo com sorteio sempre no topo', () => {
    const p = rollPack('arcoiris', album, () => 0.99999);
    expect(new Set(p.map(c => c.id)).size).toBe(5);
  });
  it('ordem da pior para a melhor', () => {
    const r = createRng(5);
    for (let i = 0; i < 500; i++) {
      const ranks = rollPack('dourado', album, r).map(rank);
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    }
  });
  it('holográfica no pack azul perto de 0,45%', () => {
    const r = createRng(6); let n = 0;
    for (let i = 0; i < 50000; i++) if (rollPack('azul', album, r).some(c => c.rarity === 'holo')) n++;
    expect(n / 50000).toBeGreaterThan(0.0025); expect(n / 50000).toBeLessThan(0.0065);
  });
});

describe('packGlow', () => {
  it('comum ou rara não brilha', () => { expect(packGlow([card('comum'), card('rara')])).toBe(null); });
  it('épica brilha roxo', () => { expect(packGlow([card('comum'), card('epica')])).toBe('roxo'); });
  it('lendária brilha ouro', () => { expect(packGlow([card('lendaria')])).toBe('ouro'); });
  it('holográfica também brilha ouro', () => { expect(packGlow([card('holo')])).toBe('ouro'); });
});
