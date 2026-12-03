import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { SRC } from './consoles-src.mjs';
const PATH = 'src/data/consoles.json';
const prev = existsSync(PATH) ? JSON.parse(readFileSync(PATH, 'utf8')) : { cards: [] };
const old = Object.fromEntries(prev.cards.map(c => [c.wiki, c]));
const cards = SRC.map(([rarity, wiki, name, place, desc, about], i) => {
  const num = i + 1, id = 'con-' + String(num).padStart(3, '0');
  const o = old[wiki] || {};
  const c = { id, num, rarity, name, place, desc, about, img: `cards/consoles/${id}.jpg`, wiki, file: o.file || null, credit: o.credit || null };
  if (o.pos) c.pos = o.pos;
  return c;
});
writeFileSync(PATH, JSON.stringify({ id: 'consoles', name: 'Consoles', cards }, null, 1));
const n = {}; cards.forEach(c => n[c.rarity] = (n[c.rarity] || 0) + 1);
console.log(cards.length, 'cartas', n, 'longas:', cards.filter(c => c.desc.length > 90 || c.about.length > 360).map(c => c.id));
