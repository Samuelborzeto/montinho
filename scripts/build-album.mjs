import { writeFileSync, existsSync, readFileSync } from 'node:fs';
import { SRC } from './cidades-src.mjs';
import { ABOUT } from './cidades-about.mjs';
if (ABOUT.length !== SRC.length) throw new Error(`ABOUT tem ${ABOUT.length}, SRC tem ${SRC.length}`);
const prev = existsSync('src/data/cidades.json') ? JSON.parse(readFileSync('src/data/cidades.json', 'utf8')) : { cards: [] };
const old = Object.fromEntries(prev.cards.map(c => [c.wiki, c]));
const cards = SRC.map(([rarity, wiki, name, place, desc, file, credit, pos], i) => {
  const num = i + 1, id = 'cid-' + String(num).padStart(3, '0');
  const o = old[wiki] || {};
  const c = { id, num, rarity, name, place, desc, about: ABOUT[i], img: `cards/cidades/${id}.jpg`, wiki, file: file || o.file || null, credit: credit || o.credit || null };
  if (pos || o.pos) c.pos = pos || o.pos;
  return c;
});
writeFileSync('src/data/cidades.json', JSON.stringify({ id: 'cidades', name: 'Cidades', cards }, null, 1));
console.log(cards.length, 'cartas');
