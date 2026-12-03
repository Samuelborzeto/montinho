import { localDay } from './clock.js';
import { RARITIES } from './config.js';

export const HOLO_GOAL = 150;
export const cardPoints = { comum: 1, rara: 2, epica: 3, lendaria: 5, holo: 0 };

export const DAILY = [
  { id: 'coletar', title: 'Colete os packs que chegaram', goal: 1, key: 'collected', reward: 'azul' },
  { id: 'abrir3', title: 'Abra 3 packs', goal: 3, key: 'opened', reward: 'prata' },
  { id: 'rara', title: 'Tire 1 carta rara ou melhor', goal: 1, key: 'rare', reward: 'azul' },
];

const rank = r => RARITIES.indexOf(r);
const ACH = [
  { id: 'album10', title: 'Junte 10 cartas no álbum', goal: 10, reward: 'roxo', count: (s) => Object.keys(s.owned).length },
  { id: 'album20', title: 'Junte 20 cartas no álbum', goal: 20, reward: 'roxo', count: (s) => Object.keys(s.owned).length },
  { id: 'album40', title: 'Junte 40 cartas no álbum', goal: 40, reward: 'dourado', count: (s) => Object.keys(s.owned).length },
  { id: 'album80', title: 'Complete o álbum', goal: 80, reward: 'arcoiris', count: (s) => Object.keys(s.owned).length },
  { id: 'lendaria1', title: 'Tire a primeira lendária', goal: 1, reward: 'dourado', count: (s, a) => a.cards.filter(c => c.rarity === 'lendaria' && s.owned[c.id]).length },
  { id: 'montinho10', title: 'Junte 10 repetidas no montinho', goal: 10, reward: 'prata', count: (s) => Object.values(s.pile).reduce((n, p) => n + p.dup, 0) },
];

function today(state, now) {
  const day = localDay(now ?? Date.now());
  const d = state.daily;
  return d && d.day === day ? d : { day, collected: 0, opened: 0, rare: 0, claimed: [] };
}

export function bumpDaily(state, now, patch) {
  const d = today(state, now);
  const next = { ...d };
  for (const [k, v] of Object.entries(patch)) next[k] = (next[k] || 0) + v;
  return { ...state, daily: next };
}

export function applyHolo(state, cards) {
  const stash = state.stash.slice();
  let holo = state.holo || 0, filled = false;
  if (cards.some(c => c.rarity === 'holo')) holo = 0;
  else {
    holo += cards.reduce((n, c) => n + cardPoints[c.rarity], 0);
    if (holo >= HOLO_GOAL) { holo -= HOLO_GOAL; stash.push('arcoiris'); filled = true; }
  }
  return { state: { ...state, holo, stash }, filled };
}

export function dailyObjectives(state, now) {
  const d = today(state, now);
  return DAILY.map(o => {
    const progress = Math.min(o.goal, d[o.key] || 0);
    return { ...o, progress, done: progress >= o.goal, claimed: d.claimed.includes(o.id) };
  });
}

export function achievements(state, album) {
  const got = state.achieved || [];
  return ACH.map(({ count, ...o }) => {
    const progress = Math.min(o.goal, count(state, album));
    return { ...o, progress, done: progress >= o.goal, claimed: got.includes(o.id) };
  });
}

export function claim(state, id, now, album) {
  const daily = dailyObjectives(state, now).find(o => o.id === id);
  if (daily) {
    if (!daily.done || daily.claimed) return state;
    const d = today(state, now);
    return { ...state, stash: state.stash.concat(daily.reward), daily: { ...d, claimed: d.claimed.concat(id) } };
  }
  if (!album) return state;
  const a = achievements(state, album).find(o => o.id === id);
  if (!a || !a.done || a.claimed) return state;
  return { ...state, stash: state.stash.concat(a.reward), achieved: (state.achieved || []).concat(id) };
}

export const isRareOrBetter = c => rank(c.rarity) >= rank('rara');
