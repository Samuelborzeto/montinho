import { localDay } from './clock.js';
import { RARITIES } from './config.js';

export const HOLO_GOAL = 400;
export const cardPoints = { comum: 1, rara: 2, epica: 3, lendaria: 5, holo: 0 };

export const DAILY = [
  { id: 'coletar', title: 'Colete os packs que chegaram', goal: 1, key: 'collected', reward: 'azul' },
  { id: 'abrir3', title: 'Abra 3 packs', goal: 3, key: 'opened', reward: 'prata' },
  { id: 'rara', title: 'Tire 1 carta rara ou melhor', goal: 1, key: 'rare', reward: 'azul' },
];

const rank = r => RARITIES.indexOf(r);
const own = (s, a) => a.cards.filter(c => s.owned[c.id]).length;
const ALBUM_ACH = [
  { key: 'album10', title: 'Junte 10 cartas', goal: () => 10, reward: 'roxo' },
  { key: 'album20', title: 'Junte 20 cartas', goal: () => 20, reward: 'roxo' },
  { key: 'metade', title: 'Complete metade do álbum', goal: a => Math.ceil(a.cards.length / 2), reward: 'dourado' },
  { key: 'completo', title: 'Complete o álbum', goal: a => a.cards.length, reward: 'arcoiris' },
];
const GLOBAL_ACH = [
  { id: 'lendaria1', title: 'Tire a primeira lendária', goal: 1, reward: 'dourado', count: (s, a) => a.cards.filter(c => c.rarity === 'lendaria' && s.owned[c.id]).length },
  { id: 'montinho10', title: 'Junte 10 repetidas no montinho', goal: 10, reward: 'prata', count: (s) => Object.values(s.pile).reduce((n, p) => n + p.dup, 0) },
];
function achList(album) {
  return ALBUM_ACH.map(o => ({ id: `${album.id}:${o.key}`, title: o.title, goal: o.goal(album), reward: o.reward, count: own }))
    .concat(GLOBAL_ACH);
}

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
  return achList(album).map(({ count, ...o }) => {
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
