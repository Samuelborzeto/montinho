import { CONFIG } from './config.js';
import { weightedPick } from './rng.js';
import { bumpDaily } from './objectives.js';

const HOUR = 3600e3;
const pad = n => String(n).padStart(2, '0');

export function localDay(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function accrue(state, now, rng) {
  const last = state.clock.lastArrival;
  if (now < last) return { ...state, clock: { ...state.clock, lastArrival: now } };
  const room = CONFIG.maxPending - state.pending.length;
  if (room <= 0) return { ...state, clock: { ...state.clock, lastArrival: now } };
  const step = CONFIG.arrivalHours * HOUR;
  const due = Math.floor((now - last) / step);
  if (due === 0) return state;
  const n = Math.min(due, room);
  const pending = state.pending.concat(Array.from({ length: n }, () => weightedPick(CONFIG.dailyPackMix, rng)));
  const lastArrival = pending.length >= CONFIG.maxPending ? now : last + n * step;
  return { ...state, pending, clock: { ...state.clock, lastArrival } };
}

export function collect(state, now) {
  if (state.pending.length === 0) return { state, rewards: [] };
  const today = localDay(now);
  let streak = state.streak, newDay = false;
  const rewards = [];
  if (streak.lastDay !== today) {
    const day = streak.day >= CONFIG.streakCycle ? 1 : streak.day + 1;
    streak = { day, lastDay: today };
    newDay = true;
    if (CONFIG.streakRewards[day]) rewards.push(CONFIG.streakRewards[day]);
  }
  const st = state.stats || { packs: {}, cards: {}, modo: 0 };
  const stats = newDay ? { ...st, days: (st.days || 0) + 1 } : st;
  const next = { ...state, pending: [], stash: state.stash.concat(state.pending, rewards), streak, stats };
  return { state: bumpDaily(next, now, { collected: 1 }), rewards };
}
