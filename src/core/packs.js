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

// Probabilidades de um pack, para o balão de informação.
// holo e nova em %: chance de vir pelo menos 1 holográfica / 1 carta que você ainda não tem (aproximação por carta).
export function packOdds(type, album, owned = {}) {
  const spec = CONFIG.packs[type];
  const slot = spec.slotOdds || CONFIG.slotOdds;
  const last = spec.guaranteed || null;
  const normal = last ? spec.cards - 1 : spec.cards;
  const byR = cardsByRarity(album);
  const pct = odds => { const t = Object.values(odds).reduce((a, b) => a + b, 0); return r => (odds[r] || 0) / t; };
  const newIn = odds => { const p = pct(odds); return RARITIES.reduce((s, r) => { const all = byR[r].length; return all ? s + p(r) * byR[r].filter(c => !owned[c.id]).length / all : s; }, 0); };
  const none = (f, odds) => 1 - f(odds);
  const holoP = o => pct(o)('holo');
  const all = (f) => Math.pow(none(f, slot), normal) * (last ? none(f, last) : 1);
  return { cards: spec.cards, normal, slot, last, holo: 100 * (1 - all(holoP)), nova: 100 * (1 - all(newIn)) };
}
