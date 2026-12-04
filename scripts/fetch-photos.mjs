// Resolve a foto principal de cada carta no Wikipedia/Commons, baixa e reduz para 500 px.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';
const UA = 'MontinhoApp/1.0 (personal hobby project)';
const PATH = process.argv[2] || 'src/data/cidades.json';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const GAP = +(process.env.GAP_MS || 3000);

async function get(url, as = 'json') {
  for (let i = 0; i < 6; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status === 429 || res.status >= 500) {
      const wait = (+res.headers.get('retry-after') || 0) * 1000 || 15000 * (i + 1);
      console.log(`  ${res.status}, esperando ${Math.round(wait / 1000)} s`);
      await sleep(wait); continue;
    }
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return as === 'json' ? res.json() : Buffer.from(await res.arrayBuffer());
  }
  throw new Error('limite de tentativas ' + url);
}
const strip = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function resolveFile(wiki) {
  const [lang, title] = [wiki.slice(0, 2), wiki.slice(3)];
  const j = await get(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&titles=${encodeURIComponent(title)}`);
  const page = Object.values(j.query.pages)[0];
  if (!page.pageimage) throw new Error('sem imagem: ' + wiki);
  return page.pageimage;
}
// ilustração de reconstituição no Commons (para bichos extintos)
async function searchArt(q) {
  const bad = /skull|skeleton|fossil|bone|tooth|teeth|jaw|cast|museum|mount|specimen|holotype|map|diagram|size|scale|comparison|\.svg|\.pdf|\.tif|\.gif|\.webm|footprint|track/i;
  for (const extra of ['BW', 'NT', 'restoration', 'reconstruction', '']) {
    const j = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=30&srsearch=${encodeURIComponent((q + ' ' + extra).trim())}`);
    await sleep(GAP);
    const first = q.split(' ')[0].toLowerCase();
    const hit = (j.query?.search || []).map(x => x.title.replace(/^File:/, '')).find(t => t.toLowerCase().includes(first) && !bad.test(t) && /\.(jpe?g|png)$/i.test(t));
    if (hit) return hit;
  }
  return null;
}
async function info(file) {
  const j = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=600&iiextmetadatafilter=Artist&titles=${encodeURIComponent('File:' + file)}`);
  const ii = Object.values(j.query.pages)[0].imageinfo?.[0];
  if (!ii) throw new Error('arquivo fora do Commons: ' + file);
  const artist = strip(ii.extmetadata?.Artist?.value || 'autor desconhecido').slice(0, 40);
  return { url: ii.thumburl || ii.url, artist };
}

const data = JSON.parse(readFileSync(PATH, 'utf8'));
const fails = [];
for (const c of data.cards) {
  const out = 'public/' + c.img;
  if (existsSync(out) && c.credit) continue;
  try {
    if (!c.file && c.search) c.file = await searchArt(c.search);
    if (!c.file) { c.file = await resolveFile(c.wiki); await sleep(GAP); }
    const { url, artist } = await info(c.file); await sleep(GAP);
    const buf = await get(url, 'buf'); await sleep(GAP);
    await sharp(buf).rotate().resize(500, 500, { fit: 'inside' }).flatten({ background: '#ffffff' }).jpeg({ quality: 80 }).toFile(out);
    if (!c.credit) c.credit = `Foto: ${artist} / Wikimedia Commons`;
    writeFileSync(PATH, JSON.stringify(data, null, 1));
    console.log('ok', c.id, c.name, '-', c.file);
  } catch (e) { fails.push(c.id + ' ' + e.message); console.log('ERRO', c.id, e.message); }
}
console.log('falhas:', fails.length); fails.forEach(f => console.log(' ', f));
