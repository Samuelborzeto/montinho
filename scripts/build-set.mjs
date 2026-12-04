// Gera o JSON de um álbum a partir de scripts/<id>-src.mjs. Uso: node scripts/build-set.mjs animais Animais ani
import { writeFileSync, existsSync, readFileSync } from 'node:fs';
const [id, name, pre] = process.argv.slice(2);
const { SRC } = await import(`./${id}-src.mjs`);
const PATH = `src/data/${id}.json`;
const prev = existsSync(PATH) ? JSON.parse(readFileSync(PATH, 'utf8')) : { cards: [] };
const old = Object.fromEntries(prev.cards.map(c => [c.wiki, c]));
const cards = SRC.map(([rarity, wiki, nm, place, desc, about, search], i) => {
  const num = i + 1, cid = pre + '-' + String(num).padStart(3, '0');
  const o = old[wiki] || {};
  const c = { id: cid, num, rarity, name: nm, place, desc, about, img: `cards/${id}/${cid}.jpg`, wiki, file: o.file || null, credit: o.credit || null };
  if (search) c.search = search;
  if (o.pos) c.pos = o.pos;
  return c;
});
writeFileSync(PATH, JSON.stringify({ id, name, cards }, null, 1));
const n = {}; cards.forEach(c => n[c.rarity] = (n[c.rarity] || 0) + 1);
console.log(cards.length, 'cartas', n, 'longas:', cards.filter(c => c.desc.length > 90 || c.about.length > 360).map(c => c.id));
