import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
const svg = (size, pad) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
${pad ? '' : '<rect width="100" height="100" rx="22" fill="#0c1020"/>'}
<g transform="translate(${pad ? 31 : 25} ${pad ? 24 : 16}) scale(${pad ? 0.38 : 0.5})">
<rect width="100" height="134" rx="10" fill="#ffc53d"/><rect width="100" height="18" rx="6" fill="#d99a10"/>
<circle cx="50" cy="70" r="27" fill="none" stroke="#0c1020" stroke-width="5"/>
<path d="M50 49l6 17h17l-14 10 5 17-14-10-14 10 5-17-14-10h17z" fill="#0c1020"/></g></svg>`);
const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(dens)) {
  const dir = `android/app/src/main/res/mipmap-${d}`; mkdirSync(dir, { recursive: true });
  await sharp(svg(48 * k, false)).png().toFile(`${dir}/ic_launcher.png`);
  await sharp(svg(48 * k, false)).png().toFile(`${dir}/ic_launcher_round.png`);
  await sharp(svg(108 * k, true)).png().toFile(`${dir}/ic_launcher_foreground.png`);
}
console.log('ícones ok');
