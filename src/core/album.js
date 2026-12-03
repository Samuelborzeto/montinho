import { RARITIES } from './config.js';

export function loadAlbum(json) {
  return { id: json.id, name: json.name, cards: json.cards.slice().sort((a, b) => a.num - b.num) };
}

export function cardsByRarity(album) {
  const out = Object.fromEntries(RARITIES.map(r => [r, []]));
  for (const c of album.cards) out[c.rarity].push(c);
  return out;
}
