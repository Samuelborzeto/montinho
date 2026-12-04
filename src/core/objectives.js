import { localDay } from './clock.js';
import { RARITIES } from './config.js';
import { createRng } from './rng.js';

export const HOLO_GOAL = 400;
export const cardPoints = { comum: 1, rara: 2, epica: 3, lendaria: 5, holo: 0 };

// reward: string = pack; número = moedas
export const DAILY_POOL = [
  { id: 'coletar3', title: 'Colete packs 3 vezes no dia', goal: 3, key: 'collected', reward: 20 },
  { id: 'abrir5', title: 'Abra 5 packs', goal: 5, key: 'opened', reward: 20 },
  { id: 'abrir10', title: 'Abra 10 packs', goal: 10, key: 'opened', reward: 40 },
  { id: 'cartas20', title: 'Tire 20 cartas', goal: 20, key: 'cards', reward: 30 },
  { id: 'rara3', title: 'Tire 3 cartas raras ou melhores', goal: 3, key: 'rare', reward: 20 },
  { id: 'epica2', title: 'Tire 2 cartas épicas ou melhores', goal: 2, key: 'epic', reward: 40 },
  { id: 'nova3', title: 'Tire 3 cartas novas para o álbum', goal: 3, key: 'fresh', reward: 30 },
  { id: 'queimar30', title: 'Queime 30 repetidas', goal: 30, key: 'burned', reward: 30 },
  { id: 'comprar1', title: 'Compre 1 pack na loja', goal: 1, key: 'bought', reward: 20 },
  { id: 'roxo1', title: 'Abra 1 pack Roxo ou melhor', goal: 1, key: 'big', reward: 30 },
  { id: 'abrir3', title: 'Abra 3 packs', goal: 3, key: 'opened', reward: 15 },
  { id: 'rara6', title: 'Tire 6 cartas raras ou melhores', goal: 6, key: 'rare', reward: 40 },
];
export const WEEKLY_POOL = [
  { id: 'sem-abrir60', title: 'Abra 60 packs na semana', goal: 60, key: 'opened', reward: 200 },
  { id: 'sem-lendaria', title: 'Tire 1 lendária ou holográfica', goal: 1, key: 'legend', reward: 250 },
  { id: 'sem-queimar200', title: 'Queime 200 repetidas', goal: 200, key: 'burned', reward: 150 },
  { id: 'sem-dias5', title: 'Jogue em 5 dias da semana', goal: 5, key: 'days', reward: 'roxo' },
  { id: 'sem-nova15', title: 'Tire 15 cartas novas para o álbum', goal: 15, key: 'fresh', reward: 200 },
  { id: 'sem-comprar3', title: 'Compre 3 packs na loja', goal: 3, key: 'bought', reward: 150 },
];

const statTotal = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
const TRACKS = [
  { key: 'packs', title: n => `Abra ${n} packs`, levels: [[50, 100], [100, 200], [250, 'roxo'], [500, 'dourado'], [1000, 'arcoiris']], count: s => statTotal(s.stats?.packs) },
  { key: 'holo', title: n => `Tire ${n} holográfica${n > 1 ? 's' : ''}`, levels: [[1, 150], [3, 300], [5, 'dourado'], [10, 'arcoiris']], count: s => s.stats?.cards?.holo || 0 },
  { key: 'lendaria', title: n => `Tire ${n} lendárias`, levels: [[5, 150], [10, 'roxo'], [25, 'dourado']], count: s => s.stats?.cards?.lendaria || 0 },
  { key: 'moedas', title: n => `Junte ${n.toLocaleString('pt-BR')} moedas no total`, levels: [[500, 'prata'], [2000, 'roxo'], [5000, 'dourado']], count: s => s.stats?.coinsEarned || 0 },
  { key: 'dias', title: n => `Jogue em ${n} dias`, levels: [[7, 100], [30, 'roxo'], [60, 'dourado'], [100, 'arcoiris']], count: s => s.stats?.days || 0 },
  { key: 'albuns', title: n => `Complete ${n} álbu${n > 1 ? 'ns' : 'm'}`, levels: [[1, 'dourado'], [2, 'dourado'], [3, 'dourado'], [4, 'dourado'], [5, 'dourado'], [6, 'dourado'], [7, 'arcoiris']], count: (s, all) => (all || []).filter(a => a.cards.every(c => s.owned[c.id])).length },
];

const rank = r => RARITIES.indexOf(r);
const own = (s, a) => a.cards.filter(c => s.owned[c.id]).length;
const RLABEL = { comum: 'comuns', rara: 'raras', epica: 'épicas', lendaria: 'lendárias', holo: 'holográficas' };
const FAIXA_REWARD = { comum: 100, rara: 150, epica: 200, lendaria: 'roxo', holo: 'dourado' };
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
  const faixas = [...RARITIES].reverse().map(r => {
    const n = album.cards.filter(c => c.rarity === r).length;
    return n && { id: `${album.id}:faixa-${r}`, title: `Complete as ${RLABEL[r]} do álbum`, goal: n, reward: FAIXA_REWARD[r], count: (s, a) => a.cards.filter(c => c.rarity === r && s.owned[c.id]).length };
  }).filter(Boolean);
  return ALBUM_ACH.map(o => ({ id: `${album.id}:${o.key}`, title: o.title, goal: o.goal(album), reward: o.reward, count: own }))
    .concat(faixas, GLOBAL_ACH);
}

function weekId(now) {
  const d = new Date(now);
  return localDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)).getTime());
}
function today(state, now) {
  const day = localDay(now ?? Date.now());
  const d = state.daily;
  return d && d.day === day ? d : { day, claimed: [] };
}
function thisWeek(state, now) {
  const week = weekId(now ?? Date.now());
  const w = state.weekly;
  return w && w.week === week ? w : { week, days: [], claimed: [] };
}
const hash = s => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
function pick(pool, seed, n) {
  const rng = createRng(hash(seed)); const rest = pool.slice(); const out = [];
  while (out.length < n && rest.length) out.push(rest.splice(Math.floor(rng() * rest.length), 1)[0]);
  return out;
}

export function bumpDaily(state, now, patch) {
  const t = now ?? Date.now();
  const d = { ...today(state, t) }, w = { ...thisWeek(state, t) };
  for (const [k, v] of Object.entries(patch)) { d[k] = (d[k] || 0) + v; w[k] = (w[k] || 0) + v; }
  if (!w.days.includes(d.day)) w.days = w.days.concat(d.day);
  return { ...state, daily: d, weekly: w };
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

const withProgress = (o, value, claimedList) => {
  const progress = Math.min(o.goal, value);
  return { ...o, progress, done: progress >= o.goal, claimed: claimedList.includes(o.id) };
};

export function dailyObjectives(state, now) {
  const d = today(state, now);
  return pick(DAILY_POOL, 'd' + d.day, 3).map(o => withProgress(o, d[o.key] || 0, d.claimed));
}

export function weeklyObjectives(state, now) {
  const w = thisWeek(state, now);
  return pick(WEEKLY_POOL, 'w' + w.week, 3).map(o => withProgress(o, o.key === 'days' ? w.days.length : (w[o.key] || 0), w.claimed));
}

// trilhas: mostra o primeiro nível ainda não resgatado de cada uma
export function tracks(state, now, allAlbums) {
  const got = state.achieved || [];
  return TRACKS.map(t => {
    const i = t.levels.findIndex((_, k) => !got.includes(`trilha:${t.key}:${k}`));
    if (i < 0) return null;
    const [goal, reward] = t.levels[i];
    return { ...withProgress({ id: `trilha:${t.key}:${i}`, title: t.title(goal), goal, reward, level: i + 1, levels: t.levels.length }, t.count(state, allAlbums), got) };
  }).filter(Boolean);
}

export function achievements(state, album) {
  const got = state.achieved || [];
  return achList(album).map(({ count, ...o }) => withProgress(o, count(state, album), got));
}

function pay(state, reward) {
  if (typeof reward === 'number') {
    const st = state.stats || { packs: {}, cards: {}, modo: 0 };
    return { ...state, coins: (state.coins || 0) + reward, stats: { ...st, coinsEarned: (st.coinsEarned || 0) + reward } };
  }
  return { ...state, stash: state.stash.concat(reward) };
}

export function claim(state, id, now, album, allAlbums) {
  const daily = dailyObjectives(state, now).find(o => o.id === id);
  if (daily) {
    if (!daily.done || daily.claimed) return state;
    const d = today(state, now);
    return { ...pay(state, daily.reward), daily: { ...d, claimed: d.claimed.concat(id) } };
  }
  const weekly = weeklyObjectives(state, now).find(o => o.id === id);
  if (weekly) {
    if (!weekly.done || weekly.claimed) return state;
    const w = thisWeek(state, now);
    return { ...pay(state, weekly.reward), weekly: { ...w, claimed: w.claimed.concat(id) } };
  }
  const tr = tracks(state, now, allAlbums).find(o => o.id === id);
  const a = tr || (album && achievements(state, album).find(o => o.id === id));
  if (!a || !a.done || a.claimed) return state;
  return { ...pay(state, a.reward), achieved: (state.achieved || []).concat(id) };
}

export const isRareOrBetter = c => rank(c.rarity) >= rank('rara');
export const isEpicOrBetter = c => rank(c.rarity) >= rank('epica');
export const isLegendOrBetter = c => rank(c.rarity) >= rank('lendaria');

// resgata tudo que estiver pronto; repete porque uma trilha pode subir vários níveis de uma vez
export function claimAll(state, now, album, allAlbums) {
  let s = state, count = 0;
  for (let guard = 0; guard < 100; guard++) {
    const ready = [...dailyObjectives(s, now), ...weeklyObjectives(s, now), ...tracks(s, now, allAlbums), ...(album ? achievements(s, album) : [])]
      .find(o => o.done && !o.claimed);
    if (!ready) break;
    const next = claim(s, ready.id, now, album, allAlbums);
    if (next === s) break;
    s = next; count++;
  }
  return { state: s, count };
}
