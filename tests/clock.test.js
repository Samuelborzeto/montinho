process.env.TZ = 'America/Sao_Paulo';
import { describe, it, expect } from 'vitest';
import { accrue, collect, localDay } from '../src/core/clock.js';
import { createRng } from '../src/core/rng.js';

const H = 3600e3, D = 24 * H; // packs chegam de hora em hora, sem limite
const T0 = new Date(2026, 11, 1, 8, 0, 0).getTime(); // 1/12/2026 08:00 local
const base = (over = {}) => ({ pending: [], stash: [], clock: { lastArrival: T0 }, streak: { day: 0, lastDay: null }, ...over });
const rng = createRng(3);

describe('chegada de packs', () => {
  it('2 h 30 depois chegam 2 packs', () => { expect(accrue(base(), T0 + 2.5 * H, rng).pending).toHaveLength(2); });
  it('nenhum pack se perde: 3 dias fechado dão 72', () => { expect(accrue(base(), T0 + 3 * D, rng).pending).toHaveLength(72); });
  it('resto de tempo continua contando', () => {
    const s = accrue(base(), T0 + 2.5 * H, rng);
    expect(accrue(s, T0 + 3 * H, rng).pending).toHaveLength(3);
  });
  it('relógio para trás não gera pack', () => {
    const s = accrue(base(), T0 - 5 * H, rng);
    expect(s.pending).toHaveLength(0);
    expect(s.clock.lastArrival).toBe(T0 - 5 * H);
  });
  it('packs pendentes antigos continuam lá', () => {
    const s = accrue(base({ pending: ['azul', 'azul', 'azul'] }), T0 + 2 * H, rng);
    expect(s.pending).toHaveLength(5);
  });
  it('prata em cerca de 15% dos packs do dia', () => {
    const r = createRng(9); let prata = 0, n = 0, s = base();
    for (let i = 0; i < 4000; i++) {
      s = accrue(s, s.clock.lastArrival + 3 * H, r);
      prata += s.pending.filter(p => p === 'prata').length; n += s.pending.length;
      s = { ...s, pending: [] };
    }
    expect(prata / n).toBeGreaterThan(0.13); expect(prata / n).toBeLessThan(0.17);
  });
});

describe('sequência', () => {
  const withPack = s => ({ ...s, pending: ['azul'] });
  const at = (d, h) => new Date(2026, 11, d, h, 0, 0).getTime();
  it('dia local: 22h e 01h do dia seguinte contam 2 dias', () => {
    let s = collect(withPack(base()), at(1, 22)).state;
    s = collect(withPack(s), at(2, 1)).state;
    expect(s.streak.day).toBe(2);
    expect(localDay(at(2, 1))).toBe('2026-12-02');
  });
  it('2 coletas no mesmo dia contam 1', () => {
    let s = collect(withPack(base()), at(1, 9)).state;
    s = collect(withPack(s), at(1, 20)).state;
    expect(s.streak.day).toBe(1);
  });
  it('coletar sem pack pendente não conta dia', () => {
    expect(collect(base(), at(1, 9)).state.streak.day).toBe(0);
  });
  it('faltar dias pausa e o dia 3 dá pack roxo', () => {
    let s = collect(withPack(base()), at(1, 9)).state;
    s = collect(withPack(s), at(2, 9)).state;
    const r = collect(withPack(s), at(5, 9));
    expect(r.state.streak.day).toBe(3);
    expect(r.rewards).toEqual(['roxo']);
    expect(r.state.stash).toEqual(['azul', 'azul', 'azul', 'roxo']);
  });
  it('dia 30 dá arco-íris e depois recomeça do 1', () => {
    let s = base({ streak: { day: 29, lastDay: '2026-11-30' } });
    const r = collect(withPack(s), at(1, 9));
    expect(r.rewards).toEqual(['arcoiris']);
    expect(r.state.streak.day).toBe(30);
    const r2 = collect(withPack(r.state), at(2, 9));
    expect(r2.state.streak.day).toBe(1);
    expect(r2.rewards).toEqual([]);
  });
});
