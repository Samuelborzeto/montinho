process.env.TZ = 'America/Sao_Paulo';
import { describe, it, expect } from 'vitest';
import { newState, openFromStash, openAnsiedade, finishOpening } from '../src/core/state.js';
import { loadAlbum } from '../src/core/album.js';
import { createRng } from '../src/core/rng.js';
import data from '../src/data/cidades.json';

const album = loadAlbum(data);
const T = new Date(2026, 11, 1, 10).getTime();
const top = () => 0.99999;

describe('estado do jogo', () => {
  it('abrir do guardados tira o pack e soma ao álbum', () => {
    const s0 = { ...newState(T), stash: ['azul', 'prata'] };
    const { state, cards, results } = openFromStash(s0, 0, album, createRng(1));
    expect(state.stash).toEqual(['prata']);
    cards.forEach(c => expect(state.owned[c.id]).toBe(1));
    expect(results).toEqual(['nova', 'nova', 'nova']);
  });
  it('carta já obtida vai para o montinho', () => {
    let s = { ...newState(T), stash: ['azul', 'azul'] };
    s = openFromStash(s, 0, album, top).state;
    const r = openFromStash(s, 0, album, top);
    expect(r.results).toEqual(['repetida', 'repetida', 'repetida']);
    r.cards.forEach(c => { expect(r.state.owned[c.id]).toBe(1); expect(r.state.pile[c.id].dup).toBe(1); });
  });
  it('índice inválido lança erro', () => {
    expect(() => openFromStash(newState(T), 0, album, top)).toThrow();
  });
  it('modo matar ansiedade nunca mexe no álbum, nem com holográfica', () => {
    const r = openAnsiedade(newState(T), 'roxo', album, top, T);
    expect(r.cards.some(c => c.rarity === 'holo')).toBe(true);
    expect(r.state.owned).toEqual({});
    expect(r.results.every(x => x === 'modo')).toBe(true);
    r.cards.forEach(c => expect(r.state.pile[c.id].modo).toBe(1));
  });
  it('modo não abre dourado nem arco-íris', () => {
    expect(() => openAnsiedade(newState(T), 'dourado', album, top, T)).toThrow();
    expect(() => openAnsiedade(newState(T), 'arcoiris', album, top, T)).toThrow();
  });
  it('contador do modo zera no dia seguinte', () => {
    let s = newState(T);
    s = openAnsiedade(s, 'azul', album, top, T).state;
    s = openAnsiedade(s, 'azul', album, top, T + 3600e3).state;
    expect(s.ansiedade.count).toBe(2);
    s = openAnsiedade(s, 'azul', album, top, T + 24 * 3600e3).state;
    expect(s.ansiedade.count).toBe(1);
  });
  it('abertura fica registrada até terminar', () => {
    const r = openFromStash({ ...newState(T), stash: ['azul'] }, 0, album, createRng(2));
    expect(r.state.opening.cards).toEqual(r.cards.map(c => c.id));
    expect(r.state.opening.type).toBe('azul');
    expect(finishOpening(r.state).opening).toBe(null);
  });
});

import { grantWelcome } from '../src/core/state.js';
import { CONFIG } from '../src/core/config.js';
describe('presente de boas-vindas', () => {
  it('quem nunca ganhou recebe os packs na hora', () => {
    const s = grantWelcome(newState(T));
    expect(s.pending).toEqual(CONFIG.welcomePacks);
    expect(s.welcome).toBe(true);
  });
  it('vale também para quem já tinha o app instalado', () => {
    const old = { ...newState(T), stash: ['azul'] };
    delete old.welcome;
    const s = grantWelcome(old);
    expect(s.pending).toEqual(CONFIG.welcomePacks);
    expect(s.stash).toEqual(['azul']);
  });
  it('só ganha uma vez', () => {
    const s = grantWelcome(grantWelcome(newState(T)));
    expect(s.pending).toEqual(CONFIG.welcomePacks);
  });
});
