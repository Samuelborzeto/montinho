// Quiz das suas cartas: o caminho do esforço. Paga em moedas, cheio até 20 acertos no dia.
import { localDay } from './clock.js';
import CIDADES from '../data/quiz-cidades.js';
import CONSOLES from '../data/quiz-consoles.js';
import CARROS from '../data/quiz-carros.js';
import ESPACO from '../data/quiz-espaco.js';
import ARMAS from '../data/quiz-armas.js';
import ANIMAIS from '../data/quiz-animais.js';
import DINOS from '../data/quiz-dinossauros.js';

// perguntas escritas à mão, por carta: [pergunta, certa, errada, errada, errada]
export const BANK = { ...CIDADES, ...CONSOLES, ...CARROS, ...ESPACO, ...ARMAS, ...ANIMAIS, ...DINOS };

export const QUIZ = { reward: 25, fullPerDay: 20, after: 1 };

const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];
function shuffle(arr, rng) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const KINDS = [
  { id: 'foto', ask: () => 'Que carta é esta?', field: 'name', photo: true },
  { id: 'lugar', ask: c => `De onde é ${c.name}?`, field: 'place' },
  { id: 'frase', ask: c => `Qual descrição combina com ${c.name}?`, field: 'desc' },
];

export function makeQuestion(state, albums, rng = Math.random, recent = []) {
  const all = albums.flatMap(a => a.cards.map(c => ({ ...c, album: a.id })));
  const mine = all.filter(c => state.owned[c.id]);
  if (mine.length < 4) return null;
  // evita as cartas das últimas perguntas (até 8), se sobrar opção
  const avoid = new Set(recent.slice(-Math.min(8, mine.length - 4)));
  const fresh = mine.filter(c => !avoid.has(c.id));
  const card = pick(fresh.length ? fresh : mine, rng);
  const own = BANK[card.id];
  if (own && rng() < 0.65) {
    const [text, ok, ...bad] = pick(own, rng);
    const options = shuffle([ok, ...bad], rng);
    return { card, kind: 'banco', photo: false, text, options, right: options.indexOf(ok) };
  }
  const kind = pick(KINDS, rng);
  const pool = all.filter(c => c.album === card.album && c.id !== card.id && c[kind.field] && c[kind.field] !== card[kind.field]);
  const wrong = [];
  for (const c of shuffle(pool, rng)) { if (!wrong.includes(c[kind.field])) wrong.push(c[kind.field]); if (wrong.length === 3) break; }
  if (wrong.length < 3) return null;
  const options = shuffle([card[kind.field], ...wrong], rng);
  return { card, kind: kind.id, photo: !!kind.photo, text: kind.ask(card), options, right: options.indexOf(card[kind.field]) };
}

export function quizToday(state, now) {
  const day = localDay(now ?? Date.now());
  const q = state.quiz;
  return q && q.day === day ? q : { day, correct: 0, answered: 0 };
}

export function answer(state, question, choice, now = Date.now()) {
  const t = quizToday(state, now);
  const correct = choice === question.right;
  const prize = correct ? (t.correct < QUIZ.fullPerDay ? QUIZ.reward : QUIZ.after) : 0;
  const st = state.stats || { packs: {}, cards: {}, modo: 0 };
  const next = {
    ...state,
    quiz: { ...t, correct: t.correct + (correct ? 1 : 0), answered: t.answered + 1 },
    coins: (state.coins || 0) + prize,
    stats: prize ? { ...st, coinsEarned: (st.coinsEarned || 0) + prize } : st,
  };
  return { state: next, correct, prize };
}
