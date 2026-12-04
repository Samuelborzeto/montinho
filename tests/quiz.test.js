process.env.TZ = 'America/Sao_Paulo';
import { describe, it, expect } from 'vitest';
import { newState } from '../src/core/state.js';
import { ALBUMS } from '../src/core/albums.js';
import { makeQuestion, answer, QUIZ, quizToday } from '../src/core/quiz.js';
import { createRng } from '../src/core/rng.js';
const T = new Date(2026, 11, 3, 10).getTime();
const album = ALBUMS[0];
const owned = Object.fromEntries(album.cards.slice(0, 10).map(c => [c.id, 1]));
const s0 = { ...newState(T), owned };

describe('quiz', () => {
  it('pergunta sempre sobre uma carta que você tem, com 4 opções e 1 certa', () => {
    const rng = createRng(3);
    for (let i = 0; i < 30; i++) {
      const q = makeQuestion(s0, ALBUMS, rng);
      expect(owned[q.card.id]).toBe(1);
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.right]).toBeTruthy();
    }
  });
  it('sem 4 cartas não tem quiz', () => {
    const s = { ...newState(T), owned: { [album.cards[0].id]: 1 } };
    expect(makeQuestion(s, ALBUMS, createRng(1))).toBe(null);
  });
  it('acerto paga cheio até 20 no dia, depois 1 moeda; erro não paga', () => {
    const q = makeQuestion(s0, ALBUMS, createRng(5));
    let s = s0;
    for (let i = 0; i < QUIZ.fullPerDay; i++) s = answer(s, q, q.right, T).state;
    expect(s.coins).toBe(QUIZ.fullPerDay * QUIZ.reward);
    s = answer(s, q, q.right, T).state;
    expect(s.coins).toBe(QUIZ.fullPerDay * QUIZ.reward + QUIZ.after);
    const wrong = (q.right + 1) % 4;
    const r = answer(s, q, wrong, T);
    expect(r.correct).toBe(false);
    expect(r.state.coins).toBe(s.coins);
    expect(quizToday(r.state, T)).toMatchObject({ correct: QUIZ.fullPerDay + 1, answered: QUIZ.fullPerDay + 2 });
  });
  it('no dia seguinte volta a pagar cheio', () => {
    const q = makeQuestion(s0, ALBUMS, createRng(5));
    let s = { ...s0, quiz: { day: '2026-12-02', correct: 50, answered: 50 } };
    s = answer(s, q, q.right, T).state;
    expect(s.coins).toBe(QUIZ.reward);
  });
});

describe('quiz sem repetir', () => {
  it('não repete as cartas das últimas perguntas quando há outras', () => {
    const rng = createRng(9); const recent = [];
    for (let i = 0; i < 40; i++) {
      const q = makeQuestion(s0, ALBUMS, rng, recent);
      expect(recent.slice(-5)).not.toContain(q.card.id);
      recent.push(q.card.id);
    }
  });
});
