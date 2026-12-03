import { packSvg } from './packart.js';
import { renderCard } from './card.js';
import { packGlow } from '../core/packs.js';
import { RARITIES } from '../core/config.js';

const rank = c => RARITIES.indexOf(c.rarity);
const wait = ms => new Promise(r => setTimeout(r, ms));
const GLOW_RGB = { roxo: '160,92,255', ouro: '255,197,61' };

// run(): sorteia e salva; devolve { cards, results }. restore: { cards, results } já sorteados.
export function showOpening({ type, run, restore, onDone }) {
  const ov = document.createElement('div');
  ov.className = 'opening';
  ov.innerHTML = `<p class="op-hint" aria-live="polite"></p>
<div class="op-stage"></div>
<div class="op-table"></div>
<div class="op-actions"><button class="btn primary op-done" hidden>Pronto</button></div>`;
  document.body.appendChild(ov);
  const hint = ov.querySelector('.op-hint'), stage = ov.querySelector('.op-stage'), table = ov.querySelector('.op-table'), done = ov.querySelector('.op-done');
  done.addEventListener('click', () => { ov.remove(); onDone(); });

  const showCards = (cards, results, faceDown) => {
    table.innerHTML = '';
    let flipped = faceDown ? 0 : cards.length, busy = false;
    cards.forEach((c, i) => {
      const el = renderCard(c, { faceDown, badge: results[i] });
      el.setAttribute('role', 'button'); el.tabIndex = 0;
      el.setAttribute('aria-label', faceDown ? 'Virar carta' : c.name);
      el.style.animationDelay = (i * 120) + 'ms';
      el.classList.add('deal');
      const flip = () => {
        if (busy || el.classList.contains('open')) return;
        const reveal = () => {
          el.classList.remove('charge'); el.classList.add('open'); el.setAttribute('aria-label', c.name);
          busy = false; flipped++;
          if (flipped === cards.length) { done.hidden = false; hint.textContent = ''; }
        };
        const rk = rank(c);
        if (rk === 0) return reveal();
        busy = true; el.classList.add('charge'); setTimeout(reveal, 400 + rk * 350);
      };
      el.addEventListener('click', flip);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
      table.appendChild(el);
    });
    if (faceDown) hint.textContent = 'Toque nas cartas para virar'; else done.hidden = false;
  };

  if (restore) { showCards(restore.cards, restore.results, false); return; }

  hint.textContent = 'Arraste o dedo na borda de cima para rasgar';
  const pack = document.createElement('div');
  pack.className = 'bigpack'; pack.dataset.type = type; pack.tabIndex = 0;
  pack.setAttribute('role', 'button'); pack.setAttribute('aria-label', 'Rasgar o pack');
  pack.innerHTML = packSvg(type) + '<div class="plastic"></div><div class="tearline"></div><div class="lid"></div>';
  stage.appendChild(pack);

  const sheen = x => pack.style.setProperty('--sx', x.toFixed(3));
  const onTilt = e => { if (e.gamma != null) sheen(Math.min(1, Math.max(0, (e.gamma + 45) / 90))); };
  window.addEventListener('deviceorientation', onTilt);

  let start = null, torn = false;
  const tear = async () => {
    if (torn) return; torn = true;
    window.removeEventListener('deviceorientation', onTilt);
    pack.style.setProperty('--t', '1');
    pack.classList.add('torn');
    const { cards, results } = run();
    const glow = packGlow(cards);
    const best = Math.max(...cards.map(rank));
    hint.textContent = '';
    if (glow) pack.style.setProperty('--g', GLOW_RGB[glow]);
    pack.classList.add('charging', glow ? 'glowing' : 'plain');
    await wait(700 + best * 500);
    stage.innerHTML = '';
    showCards(cards, results, true);
  };
  pack.addEventListener('pointerdown', e => {
    const r = pack.getBoundingClientRect();
    if (e.clientY - r.top < r.height * 0.3) { start = { x: e.clientX, w: r.width }; pack.setPointerCapture(e.pointerId); }
  });
  pack.addEventListener('pointermove', e => {
    const r = pack.getBoundingClientRect();
    sheen((e.clientX - r.left) / r.width);
    if (!start || torn) return;
    const t = Math.max(0, Math.min(1, Math.abs(e.clientX - start.x) / start.w));
    pack.style.setProperty('--t', t.toFixed(3));
    if (t >= 0.6) tear();
  });
  const end = () => { if (!torn) { start = null; pack.style.setProperty('--t', '0'); } };
  pack.addEventListener('pointerup', end); pack.addEventListener('pointercancel', end);
  pack.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tear(); } });
}
