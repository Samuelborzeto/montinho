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
