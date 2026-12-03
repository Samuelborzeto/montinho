import { describe, it, expect } from 'vitest';
import { createRng, weightedPick } from '../src/core/rng.js';
describe('rng', () => {
  it('mesma semente gera a mesma sequência', () => {
    const a = createRng(42), b = createRng(42);
    const sa = Array.from({ length: 5 }, a), sb = Array.from({ length: 5 }, b);
    expect(sa).toEqual(sb);
    sa.forEach(x => { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThan(1); });
  });
  it('peso zero nunca sai', () => {
    const r = createRng(7);
    for (let i = 0; i < 1000; i++) expect(weightedPick({ a: 100, b: 0 }, r)).toBe('a');
  });
  it('50/50 fica perto de metade', () => {
    const r = createRng(1); let n = 0;
    for (let i = 0; i < 10000; i++) if (weightedPick({ a: 50, b: 50 }, r) === 'a') n++;
    expect(n).toBeGreaterThanOrEqual(4800); expect(n).toBeLessThanOrEqual(5200);
  });
});
