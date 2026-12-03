process.env.TZ = 'America/Sao_Paulo';
import { describe, it, expect } from 'vitest';
import { newState, openFromStash, openAnsiedade } from '../src/core/state.js';
import { collect } from '../src/core/clock.js';
import { dailyObjectives, achievements, claim, HOLO_GOAL, cardPoints } from '../src/core/objectives.js';
import { loadAlbum } from '../src/core/album.js';
import data from '../src/data/cidades.json';

const album = loadAlbum(data);
const T = new Date(2026, 11, 3, 10).getTime();
const low = () => 0.0001; // sempre a primeira carta comum
const top = () => 0.99999; // sempre holográfica

describe('carregador da holográfica', () => {
  it('cada carta de pack normal enche a barra conforme a raridade', () => {
    const r = openFromStash({ ...newState(T), stash: ['azul'] }, 0, album, low, T);
    expect(r.state.holo).toBe(3 * cardPoints.comum);
  });
  it('modo matar ansiedade não enche a barra', () => {
    expect(openAnsiedade(newState(T), 'azul', album, low, T).state.holo).toBe(0);
  });
  it('encheu: ganha pack arco-íris e a barra recomeça com a sobra', () => {
    const s = { ...newState(T), stash: ['azul'], holo: HOLO_GOAL - 1 };
    const r = openFromStash(s, 0, album, low, T);
    expect(r.state.stash).toEqual(['arcoiris']);
    expect(r.state.holo).toBe(3 * cardPoints.comum - 1);
    expect(r.holoFilled).toBe(true);
  });
  it('tirar holográfica zera a barra', () => {
    const s = { ...newState(T), stash: ['azul'], holo: 50 };
    expect(openFromStash(s, 0, album, top, T).state.holo).toBe(0);
  });
});

describe('objetivos do dia', () => {
  const byId = (s, now) => Object.fromEntries(dailyObjectives(s, now).map(o => [o.id, o]));
  it('coletar, abrir e tirar rara contam no dia', () => {
    let s = { ...newState(T), pending: ['azul'], stash: ['azul', 'azul', 'azul'] };
    s = collect(s, T).state;
    for (let i = 0; i < 3; i++) s = openFromStash(s, 0, album, top, T).state;
    const o = byId(s, T);
    expect(o.coletar.done).toBe(true);
    expect(o.abrir3.progress).toBe(3);
    expect(o.abrir3.done).toBe(true);
    expect(o.rara.done).toBe(true);
  });
  it('no dia seguinte tudo zera', () => {
    let s = { ...newState(T), stash: ['azul'] };
    s = openFromStash(s, 0, album, top, T).state;
    expect(byId(s, T + 24 * 3600e3).abrir3.progress).toBe(0);
  });
  it('resgatar dá o pack uma vez só', () => {
    let s = { ...newState(T), pending: ['azul'] };
    s = collect(s, T).state;
    s = claim(s, 'coletar', T);
    expect(s.stash).toEqual(['azul', 'azul']);
    expect(byId(s, T).coletar.claimed).toBe(true);
    expect(claim(s, 'coletar', T).stash).toEqual(['azul', 'azul']);
  });
  it('não resgata objetivo incompleto', () => {
    expect(claim(newState(T), 'abrir3', T).stash).toEqual([]);
  });
});

describe('conquistas', () => {
  it('10 cartas no álbum libera a conquista', () => {
    const owned = Object.fromEntries(album.cards.slice(0, 10).map(c => [c.id, 1]));
    const a = Object.fromEntries(achievements({ ...newState(T), owned }, album).map(o => [o.id, o]));
    expect(a['cidades:album10'].done).toBe(true);
    expect(a['cidades:album20'].done).toBe(false);
    const s = claim({ ...newState(T), owned }, 'cidades:album10', T, album);
    expect(s.stash).toEqual([a['cidades:album10'].reward]);
    expect(claim(s, 'cidades:album10', T, album).stash).toHaveLength(1);
  });
});
