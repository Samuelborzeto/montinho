import cidades from '../data/cidades.json';
import consoles from '../data/consoles.json';
import carros from '../data/carros.json';
import espaco from '../data/espaco.json';
import armas from '../data/armas.json';
import animais from '../data/animais.json';
import dinossauros from '../data/dinossauros.json';
import { loadAlbum } from './album.js';

const META = {
  cidades: { tag: 'Álbum 0 · edição de teste' },
  consoles: { tag: 'Evento 1', fit: 'contain' },
  carros: { tag: 'Evento 2' },
  espaco: { tag: 'Evento 3' },
  armas: { tag: 'Evento 4' },
  animais: { tag: 'Evento 5' },
  dinossauros: { tag: 'Evento 6', fit: 'contain' },
};

export const ALBUMS = [cidades, consoles, carros, espaco, armas, animais, dinossauros].map(j => {
  const a = loadAlbum(j);
  const meta = META[a.id] || {};
  return { ...a, ...meta, cards: a.cards.map(c => ({ ...c, total: a.cards.length, album: a.id, fit: meta.fit })) };
});

export const isComplete = (state, album) => album.cards.every(c => state.owned[c.id]);

export function isUnlocked(state, album) {
  const i = ALBUMS.findIndex(a => a.id === album.id);
  return ALBUMS.slice(0, i).every(a => isComplete(state, a));
}

export function activeAlbum(state) {
  return ALBUMS.find(a => !isComplete(state, a)) || ALBUMS[ALBUMS.length - 1];
}

export function migrate(state) {
  const achieved = (state.achieved || []).map(id => (/^album\d+$/.test(id) ? 'cidades:' + id : id));
  const pile = {};
  for (const [id, p] of Object.entries(state.pile || {})) if (p.dup > 0) pile[id] = { dup: p.dup, modo: 0 };
  const out = { ...state, achieved, pile };
  if (state.statsFix) return out;
  // conta toda carta já tirada em pack normal: as da coleção + as repetidas do montinho
  const rar = Object.fromEntries(ALBUMS.flatMap(a => a.cards).map(c => [c.id, c.rarity]));
  const cards = {};
  const add = (id, n) => { const r = rar[id]; if (r && n > 0) cards[r] = (cards[r] || 0) + n; };
  Object.keys(state.owned || {}).forEach(id => add(id, 1));
  Object.entries(pile).forEach(([id, p]) => add(id, p.dup));
  const st = state.stats || { packs: {}, cards: {}, modo: 0 };
  return { ...out, statsFix: 1, stats: { ...st, cards } };
}

// tempo por álbum: fim = última carta; início = quando o anterior fechou
export function stampAlbums(state, now) {
  const t = state.albumTimes || {};
  let out = t;
  ALBUMS.forEach((a, i) => {
    if (out[a.id]?.end || !isComplete(state, a)) return;
    out = { ...out, [a.id]: { ...out[a.id], end: now } };
    const nx = ALBUMS[i + 1];
    if (nx && !out[nx.id]?.start) out = { ...out, [nx.id]: { ...out[nx.id], start: now } };
  });
  return out === t ? state : { ...state, albumTimes: out };
}

export function albumDays(state, album) {
  const t = state.albumTimes?.[album.id];
  if (!t?.start || !t?.end) return null;
  return Math.max(1, Math.round((t.end - t.start) / 86400000));
}
