// Ícones do app a partir de assets/icone.png (arte quadrada com cantos arredondados).
import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'node:fs';
const SRC = 'assets/icone.png';
const BOX = { left: 51, top: 42, width: 1139, height: 1139 }; // quadrado arredondado da arte
const BG = '#20013f'; // roxo escuro do fundo da arte
const art = () => sharp(SRC).extract(BOX);
const mask = (s, r) => Buffer.from(`<svg width="${s}" height="${s}"><rect width="${s}" height="${s}" rx="${r}" fill="#fff"/></svg>`);
const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(dens)) {
  const dir = `android/app/src/main/res/mipmap-${d}`; mkdirSync(dir, { recursive: true });
  const s = Math.round(48 * k);
  const sq = await art().resize(s, s).png().toBuffer();
  await sharp(sq).composite([{ input: mask(s, s * 0.22), blend: 'dest-in' }]).png().toFile(`${dir}/ic_launcher.png`);
  await sharp(sq).composite([{ input: mask(s, s / 2), blend: 'dest-in' }]).png().toFile(`${dir}/ic_launcher_round.png`);
  // ícone adaptável: arte em 78 de 108 dp, centralizada, sobre o fundo roxo
  const f = Math.round(108 * k), inner = Math.round(78 * k), off = Math.round((f - inner) / 2);
  const fg = await art().resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: f, height: f, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: fg, left: off, top: off }]).png().toFile(`${dir}/ic_launcher_foreground.png`);
}
writeFileSync('android/app/src/main/res/values/ic_launcher_background.xml',
  `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BG}</color>\n</resources>\n`);
console.log('ícones ok');
