import { CONFIG } from './config.js';
import { rollPack } from './packs.js';
import { localDay } from './clock.js';
import { applyHolo, bumpDaily, isRareOrBetter, isEpicOrBetter, isLegendOrBetter } from './objectives.js';

export function newState(now) {
  return {
    v: 1, owned: {}, pile: {}, pending: [], stash: [],
    clock: { lastArrival: now },
    streak: { day: 0, lastDay: null },
    ansiedade: { on: false, day: null, count: 0 },
    opening: null,
    holo: 0,
    daily: null,
    achieved: [],
  };
}

function addToPile(pile, id, key) {
  const cur = pile[id] || { dup: 0, modo: 0 };
  return { ...pile, [id]: { ...cur, [key]: cur[key] + 1 } };
}

export function openFromStash(state, index, album, rng, now = Date.now()) {
  const type = state.stash[index];
  if (!type) throw new Error('pack inexistente');
  const cards = rollPack(type, album, rng);
  let owned = state.owned, pile = state.pile, got = state.got || {}, holoSeq = state.holoSeq || 0;
  const results = cards.map(c => {
    if (owned[c.id]) { pile = addToPile(pile, c.id, 'dup'); return 'repetida'; }
    owned = { ...owned, [c.id]: 1 };
    // registro da primeira vez: data, pack e, se for holo, número de série
    const rec = { at: now, pack: type };
    if (c.rarity === 'holo') rec.serial = ++holoSeq;
    got = { ...got, [c.id]: rec };
    return 'nova';
  });
  const stash = state.stash.filter((_, i) => i !== index);
  const opening = { type, cards: cards.map(c => c.id), results, fromModo: false };
  let next = { ...state, owned, pile, got, holoSeq, stash, opening, stats: bumpStats(state, type, cards, false) };
  next = bumpDaily(next, now, {
    opened: 1, cards: cards.length, rare: cards.filter(isRareOrBetter).length, epic: cards.filter(isEpicOrBetter).length,
    legend: cards.filter(isLegendOrBetter).length, fresh: results.filter(r => r === 'nova').length,
    big: ['roxo', 'dourado', 'prisma', 'arcoiris'].includes(type) ? 1 : 0,
  });
  const h = applyHolo(next, cards);
  return { state: h.state, cards, results, holoFilled: h.filled };
}

export function openAnsiedade(state, type, album, rng, now) {
  if (!CONFIG.ansiedadePacks.includes(type)) throw new Error('pack não disponível no modo: ' + type);
  const cards = rollPack(type, album, rng);
  const results = cards.map(() => 'modo');
  const day = localDay(now);
  const count = state.ansiedade.day === day ? state.ansiedade.count + 1 : 1;
  const opening = { type, cards: cards.map(c => c.id), results, fromModo: true };
  return { state: { ...state, ansiedade: { ...state.ansiedade, day, count }, opening, stats: bumpStats(state, type, cards, true) }, cards, results };
}

function bumpStats(state, type, cards, modo) {
  const st = state.stats || { packs: {}, cards: {}, modo: 0 };
  if (modo) return { ...st, modo: (st.modo || 0) + 1 };
  const packs = { ...st.packs, [type]: (st.packs[type] || 0) + 1 };
  const cs = { ...st.cards };
  cards.forEach(c => { cs[c.rarity] = (cs[c.rarity] || 0) + 1; });
  // seca: packs seguidos sem lendária / sem holo
  const dryLegend = cards.some(c => c.rarity === 'lendaria') ? 0 : (st.dryLegend || 0) + 1;
  const dryHolo = cards.some(c => c.rarity === 'holo') ? 0 : (st.dryHolo || 0) + 1;
  return { ...st, packs, cards: cs, dryLegend, dryHolo };
}

export function finishOpening(state) {
  return { ...state, opening: null };
}

export function grantWelcome(state) {
  if (state.welcome) return state;
  return { ...state, pending: state.pending.concat(CONFIG.welcomePacks), welcome: true };
}

// mira: cartas que você quer acompanhar (não muda a chance de sair)
export const WATCH_MAX = 6;
export function toggleWatch(state, id) {
  const w = state.watch || [];
  if (w.includes(id)) return { ...state, watch: w.filter(x => x !== id) };
  if (w.length >= WATCH_MAX) return state;
  return { ...state, watch: [...w, id] };
}
