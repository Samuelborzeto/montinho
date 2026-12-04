process.env.TZ = 'America/Sao_Paulo';
import { describe, it, expect } from 'vitest';
import { newState, openFromStash } from '../src/core/state.js';
import { collect } from '../src/core/clock.js';
import { dailyObjectives, weeklyObjectives, tracks, achievements, claim, DAILY_POOL, WEEKLY_POOL } from '../src/core/objectives.js';
import { burn, buy } from '../src/core/shop.js';
import { loadAlbum } from '../src/core/album.js';
import data from '../src/data/cidades.json';

const album = loadAlbum(data);
const T = new Date(2026, 11, 3, 10).getTime(); // quinta
const DAY = 24 * 3600e3;
const top = () => 0.99999;

describe('do dia sorteados', () => {
  it('3 por dia, sempre os mesmos no mesmo dia e de uma lista de pelo menos 10', () => {
    expect(DAILY_POOL.length).toBeGreaterThanOrEqual(10);
    const a = dailyObjectives(newState(T), T).map(o => o.id);
    expect(a).toHaveLength(3);
    expect(new Set(a).size).toBe(3);
    expect(dailyObjectives(newState(T), T + 3600e3).map(o => o.id)).toEqual(a);
  });
  it('muda de um dia para outro em pelo menos um dos dias da semana', () => {
    const days = Array.from({ length: 7 }, (_, i) => dailyObjectives(newState(T), T + i * DAY).map(o => o.id).join());
    expect(new Set(days).size).toBeGreaterThan(1);
  });
  it('prêmio do dia é em moedas', () => {
    DAILY_POOL.forEach(o => expect(typeof o.reward).toBe('number'));
  });
});

describe('da semana', () => {
  it('3 por semana, iguais de segunda a domingo', () => {
    const seg = new Date(2026, 10, 30, 9).getTime(), dom = new Date(2026, 11, 6, 22).getTime();
    const a = weeklyObjectives(newState(seg), seg).map(o => o.id);
    expect(a).toHaveLength(3);
    expect(weeklyObjectives(newState(dom), dom).map(o => o.id)).toEqual(a);
    expect(WEEKLY_POOL.length).toBeGreaterThanOrEqual(5);
  });
  it('abrir pack conta no dia e na semana; semana nova zera', () => {
    let s = { ...newState(T), stash: ['azul', 'azul'] };
    s = openFromStash(s, 0, album, top, T).state;
    s = openFromStash(s, 0, album, top, T + DAY).state;
    expect(s.weekly.opened).toBe(2);
    expect(s.daily.opened).toBe(1);
    const prox = new Date(2026, 11, 8, 10).getTime();
    expect(weeklyObjectives(s, prox).every(o => o.progress === 0)).toBe(true);
  });
  it('dias ativos contam uma vez por dia', () => {
    let s = { ...newState(T), pending: ['azul'] };
    s = collect(s, T).state; s = { ...s, pending: ['azul'] }; s = collect(s, T + 1000).state;
    s = { ...s, pending: ['azul'] }; s = collect(s, T + DAY).state;
    expect(s.weekly.days).toHaveLength(2);
  });
});

describe('queimar e comprar contam nos objetivos', () => {
  it('queimadas e compras entram no dia', () => {
    const byId = Object.fromEntries(album.cards.map(c => [c.id, c]));
    const id = album.cards.find(c => c.rarity === 'comum').id;
    let s = { ...newState(T), pile: { [id]: { dup: 5, modo: 0 } }, coins: 100 };
    s = burn(s, byId, null, T);
    s = buy(s, 'azul', T);
    expect(s.daily.burned).toBe(5);
    expect(s.daily.bought).toBe(1);
    expect(s.stats.coinsEarned).toBe(5);
  });
});

describe('trilhas', () => {
  it('mostram o próximo nível e sobem depois de resgatar', () => {
    const s = { ...newState(T), stats: { packs: { azul: 60 }, cards: {}, modo: 0 } };
    let t = tracks(s, T).find(o => o.id.startsWith('trilha:packs'));
    expect(t.goal).toBe(50); expect(t.done).toBe(true);
    const s2 = claim(s, t.id, T, album);
    expect(s2.coins).toBe(100);
    t = tracks(s2, T).find(o => o.id.startsWith('trilha:packs'));
    expect(t.goal).toBe(100); expect(t.done).toBe(false);
  });
});

describe('faixas do álbum', () => {
  it('completar todas as holos libera a faixa', () => {
    const owned = Object.fromEntries(album.cards.filter(c => c.rarity === 'holo').map(c => [c.id, 1]));
    const a = achievements({ ...newState(T), owned }, album).find(o => o.id === 'cidades:faixa-holo');
    expect(a.done).toBe(true);
    expect(a.reward).toBe('dourado');
  });
});

import { claimAll } from '../src/core/objectives.js';
import { ALBUMS } from '../src/core/albums.js';
describe('resgatar tudo', () => {
  it('pega todos os prontos, inclusive níveis seguidos da mesma trilha', () => {
    const s = { ...newState(T), stats: { packs: { azul: 120 }, cards: {}, modo: 0 } };
    const r = claimAll(s, T, album, ALBUMS);
    expect(r.count).toBe(2); // trilha de packs: 50 e 100
    expect(r.state.coins).toBe(100 + 200);
    expect(claimAll(r.state, T, album, ALBUMS).count).toBe(0);
  });
});
