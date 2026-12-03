import { describe, it, expect } from 'vitest';
import { createStorage } from '../src/core/storage.js';
import { newState } from '../src/core/state.js';

const mem = (init = {}) => { const m = { ...init }; return { m, get: async k => m[k] ?? null, set: async (k, v) => { m[k] = v; } }; };
const T = 1764590400000;

describe('persistência', () => {
  it('salvar e carregar devolve o mesmo estado', async () => {
    const b = mem(); const st = createStorage(b);
    const s = { ...newState(T), owned: { 'cid-001': 1 }, stash: ['roxo'] };
    await st.save(s);
    expect(await st.load(T)).toEqual(s);
  });
  it('sem nada salvo começa do zero', async () => {
    expect(await createStorage(mem()).load(T)).toEqual(newState(T));
  });
  it('texto inválido começa do zero', async () => {
    expect(await createStorage(mem({ 'montinho:state': '{quebrado' })).load(T)).toEqual(newState(T));
  });
  it('versão desconhecida guarda cópia e começa do zero', async () => {
    const raw = JSON.stringify({ v: 99, owned: { x: 1 } });
    const b = mem({ 'montinho:state': raw });
    expect(await createStorage(b).load(T)).toEqual(newState(T));
    expect(b.m['montinho:state:bak']).toBe(raw);
  });
});
