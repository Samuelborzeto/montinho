// Gera o contorno do mundo (Natural Earth 110m, domínio público) em SVG equirretangular 360x180.
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
const topo = JSON.parse(readFileSync('node_modules/world-atlas/land-110m.json', 'utf8'));
const land = feature(topo, topo.objects.land);
const P = ([lon, lat]) => `${(lon + 180).toFixed(1)} ${(90 - lat).toFixed(1)}`;
let d = '';
const ring = r => { // quebra o traço quando o polígono cruza a linha de data (evita risco atravessando o mapa)
  let out = 'M' + P(r[0]);
  for (let i = 1; i < r.length; i++) out += (Math.abs(r[i][0] - r[i - 1][0]) > 180 ? 'M' : 'L') + P(r[i]);
  d += out;
};
for (const f of land.features) {
  const g = f.geometry;
  if (g.type === 'Polygon') g.coordinates.forEach(ring);
  else g.coordinates.forEach(p => p.forEach(ring));
}
writeFileSync('src/data/worldmap.json', JSON.stringify({ d }));
console.log('mapa ok', (d.length / 1024).toFixed(0) + ' KB');
