// Build de prévia: um único HTML com fotos e fontes embutidas, para ver no navegador.
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync } from 'node:fs';

const inlineCards = {
  name: 'inline-cards',
  transform(code, id) {
    if (!/(cidades|consoles|carros|espaco|armas)\.json$/.test(id)) return;
    const d = JSON.parse(code.startsWith('export') ? readFileSync(id, 'utf8') : code);
    d.cards.forEach(c => { c.img = 'data:image/jpeg;base64,' + readFileSync('public/' + c.img).toString('base64'); });
    return { code: 'export default ' + JSON.stringify(d), map: null };
  },
};
export default defineConfig({
  base: './',
  publicDir: false,
  define: { 'import.meta.env.VITE_PREVIEW': '"1"' },
  plugins: [inlineCards, viteSingleFile()],
  build: { outDir: 'dist-preview', assetsInlineLimit: 1e8 },
});
