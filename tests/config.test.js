import { describe, it, expect } from 'vitest';
import { CONFIG, RARITIES } from '../src/core/config.js';
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
describe('config', () => {
  it('chances por posição somam 100', () => { expect(sum(CONFIG.slotOdds)).toBeCloseTo(100, 6); });
  it('cada garantia soma 100', () => {
    for (const p of Object.values(CONFIG.packs)) if (p.guaranteed) expect(sum(p.guaranteed)).toBeCloseTo(100, 6);
  });
  it('mistura de packs do dia soma 100', () => { expect(sum(CONFIG.dailyPackMix)).toBeCloseTo(100, 6); });
  it('raridades em ordem', () => { expect(RARITIES).toEqual(['comum','rara','epica','lendaria','holo']); });
});
