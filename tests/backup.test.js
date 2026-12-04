import { describe, it, expect } from 'vitest';
import { exportBackup, parseBackup } from '../src/core/backup.js';
import { newState } from '../src/core/state.js';

const T = 1764590400000;
const ERR = 'Arquivo não é um backup do Montinho';
describe('backup', () => {
  it('ida e volta preserva o estado', () => {
    const s = { ...newState(T), owned: { 'cid-001': 1 }, pile: { 'cid-002': { dup: 2, modo: 1 } }, stash: ['roxo'] };
    expect(parseBackup(exportBackup(s, T))).toEqual(s);
  });
  it('texto qualquer é recusado', () => { expect(() => parseBackup('oi')).toThrow(ERR); });
  it('JSON de outro app é recusado', () => { expect(() => parseBackup(JSON.stringify({ app: 'outro', state: newState(T) }))).toThrow(ERR); });
  it('backup sem a coleção é recusado', () => {
    const s = newState(T); delete s.owned;
    expect(() => parseBackup(JSON.stringify({ app: 'montinho', v: 1, at: T, state: s }))).toThrow(ERR);
  });
});

import { needsAutoBackup } from '../src/core/backup.js';
describe('backup automático', () => {
  const D = 86400000, t = 1_800_000_000_000;
  it('faz na primeira vez e depois a cada 7 dias', () => {
    expect(needsAutoBackup({}, t)).toBe(true);
    expect(needsAutoBackup({ autoBackup: { at: t, ok: true } }, t + 6 * D)).toBe(false);
    expect(needsAutoBackup({ autoBackup: { at: t, ok: true } }, t + 7 * D)).toBe(true);
  });
  it('se falhou, tenta de novo no dia seguinte', () => {
    expect(needsAutoBackup({ autoBackup: { at: t, ok: false } }, t + D / 2)).toBe(false);
    expect(needsAutoBackup({ autoBackup: { at: t, ok: false } }, t + D)).toBe(true);
  });
});
