import cidades from '../data/cidades.json';
import consoles from '../data/consoles.json';
import { loadAlbum } from './album.js';

const META = {
  cidades: { tag: 'Álbum 0 · edição de teste' },
  consoles: { tag: 'Evento 1', fit: 'contain' },
};

export const ALBUMS = [cidades, consoles].map(j => {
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
  return { ...state, achieved, pile };
}
