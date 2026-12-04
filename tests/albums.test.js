process.env.TZ = 'America/Sao_Paulo';
import { describe, it, expect } from 'vitest';
import { ALBUMS, activeAlbum, isUnlocked, isComplete, migrate } from '../src/core/albums.js';
import { newState, openAnsiedade, openFromStash } from '../src/core/state.js';
import { achievements, claim } from '../src/core/objectives.js';
import { existsSync } from 'node:fs';

const T = new Date(2026, 11, 3, 10).getTime();
const [cidades, consoles] = ALBUMS;
const ownAll = a => Object.fromEntries(a.cards.map(c => [c.id, 1]));

describe('vários álbuns', () => {
  it('Cidades vem primeiro e Consoles depois', () => {
    expect(ALBUMS.map(a => a.id)).toEqual(['cidades', 'consoles', 'carros', 'espaco', 'armas', 'animais', 'dinossauros']);
  });
  it('ids de carta não se repetem entre álbuns', () => {
    const ids = ALBUMS.flatMap(a => a.cards.map(c => c.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('cada carta sabe o total do seu álbum', () => {
    expect(consoles.cards[0].total).toBe(consoles.cards.length);
  });
  it('toda foto de Consoles existe', () => { consoles.cards.forEach(c => expect(existsSync('public/' + c.img), c.img).toBe(true)); });
  it('Consoles começa bloqueado e Cidades é o ativo', () => {
    const s = newState(T);
    expect(activeAlbum(s).id).toBe('cidades');
    expect(isUnlocked(s, consoles)).toBe(false);
  });
  it('completar Cidades libera Consoles', () => {
    const s = { ...newState(T), owned: ownAll(cidades) };
    expect(isComplete(s, cidades)).toBe(true);
    expect(isUnlocked(s, consoles)).toBe(true);
    expect(activeAlbum(s).id).toBe('consoles');
  });
  it('pack aberto com Consoles ativo só traz carta de Consoles', () => {
    const s = { ...newState(T), owned: ownAll(cidades), stash: ['azul'] };
    const r = openFromStash(s, 0, activeAlbum(s), Math.random, T);
    r.cards.forEach(c => expect(c.id.startsWith('con-')).toBe(true));
  });
});

describe('modo matar ansiedade', () => {
  it('não manda nada para o montinho', () => {
    const r = openAnsiedade(newState(T), 'azul', cidades, Math.random, T);
    expect(r.state.pile).toEqual({});
    expect(r.state.owned).toEqual({});
  });
});

describe('conquistas por álbum', () => {
  it('cada álbum tem as suas, com meta de metade e de completo', () => {
    const a = achievements(newState(T), consoles).map(o => o.id);
    expect(a).toContain('consoles:album10');
    expect(a).toContain('consoles:completo');
    const half = achievements(newState(T), consoles).find(o => o.id === 'consoles:metade');
    expect(half.goal).toBe(Math.ceil(consoles.cards.length / 2));
  });
  it('conta só as cartas do próprio álbum', () => {
    const s = { ...newState(T), owned: ownAll(cidades) };
    expect(achievements(s, consoles).find(o => o.id === 'consoles:album10').progress).toBe(0);
  });
  it('conquistas antigas de Cidades continuam resgatadas', () => {
    const s = migrate({ ...newState(T), achieved: ['album10', 'album20', 'lendaria1'], pile: { 'cid-001': { dup: 1, modo: 3 } } });
    expect(s.achieved).toEqual(['cidades:album10', 'cidades:album20', 'lendaria1']);
    expect(s.pile['cid-001']).toEqual({ dup: 1, modo: 0 });
    const owned = Object.fromEntries(cidades.cards.slice(0, 10).map(c => [c.id, 1]));
    expect(claim({ ...s, owned }, 'cidades:album10', T, cidades).stash).toEqual([]);
  });
});

describe('estatísticas antigas', () => {
  it('recontam as cartas pelo que já está na coleção e no montinho', () => {
    const h = cidades.cards.filter(c => c.rarity === 'holo');
    const com = cidades.cards.find(c => c.rarity === 'comum');
    const s = { ...newState(T), owned: { [h[0].id]: 1, [h[1].id]: 1, [com.id]: 1 }, pile: { [com.id]: { dup: 2, modo: 0 } },
      stats: { packs: { azul: 3 }, cards: { holo: 1 }, modo: 0 } };
    const m = migrate(s);
    expect(m.stats.cards).toEqual({ holo: 2, comum: 3 });
    expect(m.stats.packs).toEqual({ azul: 3 });
    expect(m.statsFix).toBe(1);
  });
  it('recontagem roda uma vez só', () => {
    const s = { ...newState(T), statsFix: 1, stats: { packs: {}, cards: { holo: 9 }, modo: 0 } };
    expect(migrate(s).stats.cards).toEqual({ holo: 9 });
  });
});
