import { CONFIG, RARITIES } from './config.js';
import { weightedPick } from './rng.js';
import { cardsByRarity } from './album.js';

const rank = r => RARITIES.indexOf(r);

function pickCard(byR, rarity, used, rng) {
  for (let r = rank(rarity); r >= 0; r--) {
    const pool = byR[RARITIES[r]].filter(c => !used.has(c.id));
    if (pool.length) return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
  }
  throw new Error('álbum sem cartas suficientes');
}

export function rollPack(type, album, rng) {
  const spec = CONFIG.packs[type];
  if (!spec) throw new Error('tipo de pack desconhecido: ' + type);
  const byR = cardsByRarity(album);
  const used = new Set();
  const cards = [];
  for (let i = 0; i < spec.cards; i++) {
    const odds = i === spec.cards - 1 && spec.guaranteed ? spec.guaranteed : (spec.slotOdds || CONFIG.slotOdds);
    const c = pickCard(byR, weightedPick(odds, rng), used, rng);
    used.add(c.id);
    cards.push(c);
  }
  return cards.sort((a, b) => rank(a.rarity) - rank(b.rarity));
}

export function packGlow(cards) {
  const best = Math.max(...cards.map(c => rank(c.rarity)));
  if (best >= rank('lendaria')) return 'ouro';
  if (best === rank('epica')) return 'roxo';
  return null;
}
