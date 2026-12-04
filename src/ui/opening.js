import { sfxTear, sfxReveal } from './sfx.js';
import { packArt3d } from './packart.js';
import { renderCard } from './card.js';
import { packGlow } from '../core/packs.js';
import { RARITIES, CONFIG } from '../core/config.js';
import { attachTilt } from './tilt.js';
import { showDetails } from './details.js';

const rank = c => RARITIES.indexOf(c.rarity);
const wait = ms => new Promise(r => setTimeout(r, ms));
const GLOW_RGB = { roxo: '160,92,255', ouro: '255,197,61' };

// run(): sorteia e salva; devolve { cards, results }. restore: { cards, results } já sorteados.
export function showOpening({ type, title, run, restore, onDone, getState }) {
  const ov = document.createElement('div');
  ov.className = 'opening';
  ov.innerHTML = `<button class="btn op-skip">Pular ›</button>
<p class="op-hint" aria-live="polite"></p>
<div class="op-stage"></div>
<div class="op-table"></div>
<div class="op-actions"><button class="btn primary op-done" hidden>Pronto</button></div>`;
  document.body.appendChild(ov);
  const hint = ov.querySelector('.op-hint'), stage = ov.querySelector('.op-stage'), table = ov.querySelector('.op-table'), done = ov.querySelector('.op-done');
  done.addEventListener('click', () => { ov.remove(); onDone(); });
  const skipBtn = ov.querySelector('.op-skip');
  let drawn = null, skipped = false, draw = null;
  // mira: cartas que você marcou para acompanhar
  const watched = c => (getState?.()?.watch || []).includes(c.id);
  const miraTag = () => { const t = document.createElement('span'); t.className = 'miratag'; t.textContent = '◎ Na mira'; return t; };

  // pular: mostra todas as cartas de uma vez, já abertas
  const showSummary = () => {
    skipped = true; skipBtn.remove();
    if (!drawn) drawn = draw();
    const { cards: cs, results: rs } = drawn;
    const order = cs.map((c, i) => i).sort((x, y) => rank(cs[y]) - rank(cs[x]));
    stage.innerHTML = ''; table.innerHTML = ''; table.className = 'op-sum';
    hint.textContent = `${cs.length} cartas`;
    order.forEach(i => {
      const el = renderCard(cs[i], { mini: true, badge: rs[i] });
      if (watched(cs[i])) el.appendChild(miraTag());
      el.setAttribute('aria-label', cs[i].name); el.tabIndex = 0;
      el.addEventListener('click', () => showDetails(cs[i], getState?.()));
      table.appendChild(el);
    });
    done.hidden = false;
    sfxReveal(Math.max(...cs.map(rank)));
  };
  skipBtn.addEventListener('click', showSummary);

  // cartas na mão: a mais rara primeiro, uma por vez, deslizando para o lado
  const showCards = (cards0, results0, fresh) => {
    if (skipped) return;
    const order = cards0.map((c, i) => i).sort((x, y) => rank(cards0[y]) - rank(cards0[x]));
    const cards = order.map(i => cards0[i]), results = order.map(i => results0[i]);
    table.innerHTML = '';
    table.className = 'op-hand';
    const rail = document.createElement('div'); rail.className = 'hand-rail';
    const dots = document.createElement('div'); dots.className = 'hand-dots';
    const els = cards.map((c, i) => {
      const slide = document.createElement('div'); slide.className = 'hand-slide';
      const spin = document.createElement('div'); spin.className = 'spin' + (fresh ? ' fly' : '');
      spin.style.animationDelay = (fresh ? i * 100 : 0) + 'ms';
      const el = renderCard(c, { faceDown: fresh, badge: results[i] });
      if (watched(c)) el.appendChild(miraTag());
      el.setAttribute('aria-label', c.name);
      el.addEventListener('click', () => { if (el.classList.contains('open')) showDetails(c, getState?.()); });
      if (c.rarity === 'holo') { // holográfica: inclina em 3D com reflexo
        const t3 = document.createElement('div'); t3.className = 'tilt3d';
        el.querySelector('.front').appendChild(Object.assign(document.createElement('div'), { className: 'glare' }));
        t3.appendChild(el); spin.appendChild(t3); attachTilt(t3, { max: 22 });
      } else spin.appendChild(el);
      slide.appendChild(spin); rail.appendChild(slide);
      const d = document.createElement('i'); d.dataset.r = c.rarity; dots.appendChild(d);
      return el;
    });
    const more = document.createElement('button'); more.className = 'btn det-more'; more.textContent = 'Ver detalhes';
    more.addEventListener('click', () => { if (cur >= 0) showDetails(cards[cur], getState?.()); });
    table.append(rail, dots, more);
    let opened = fresh ? 0 : cards.length;
    const reveal = i => {
      const el = els[i];
      if (el.classList.contains('open') || el.classList.contains('charge')) return;
      const rk = rank(cards[i]);
      const go = () => {
        el.classList.remove('charge'); el.classList.add('open');
        sfxReveal(rk);
        opened++;
        if (opened === cards.length) { done.hidden = false; skipBtn.remove(); }
      };
      if (rk === 0) return go();
      el.classList.add('charge'); setTimeout(go, 250 + rk * 220);
    };
    let cur = -1;
    const setActive = i => {
      if (i === cur) return; cur = i;
      [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
      hint.textContent = cards.length > 1 ? `${i + 1} de ${cards.length} · arraste para o lado` : '';
      if (fresh) reveal(i);
    };
    rail.addEventListener('scroll', () => {
      const i = Math.round(rail.scrollLeft / rail.clientWidth);
      setActive(Math.max(0, Math.min(cards.length - 1, i)));
    }, { passive: true });
    const goTo = i => rail.children[i]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    ov.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') goTo(cur + 1);
      if (e.key === 'ArrowLeft') goTo(cur - 1);
    });
    rail.tabIndex = 0;
    if (fresh) setTimeout(() => setActive(0), 600);
    else { setActive(0); done.hidden = false; skipBtn.remove(); }
    setTimeout(() => rail.focus({ preventScroll: true }), 50);
  };

  draw = () => run();
  if (restore) { drawn = restore; showCards(restore.cards, restore.results, false); return; }

  hint.textContent = 'Arraste o dedo na borda de cima para rasgar';
  const pack = document.createElement('div');
  pack.className = 'bigpack'; pack.dataset.type = type; pack.tabIndex = 0;
  pack.setAttribute('role', 'button'); pack.setAttribute('aria-label', 'Rasgar o pack');
  const n = CONFIG.packs[type]?.cards || 3;
  const art = packArt3d(type, title, n);
  pack.innerHTML = `<div class="pack3d"><div class="ply p3"></div><div class="ply p2"></div><div class="ply p1"></div>${art}<div class="plastic"></div><div class="rise"></div><div class="tearline"></div><div class="lidpiece">${art}</div></div><div class="packshadow"></div>`;
  stage.appendChild(pack);
  const direct = document.createElement('button'); direct.className = 'btn directbtn'; direct.textContent = 'Abrir direto';
  stage.appendChild(direct);

  // inclinação 3D: dedo, giroscópio ou balanço suave quando parado
  const p3 = pack.querySelector('.pack3d');
  const sheen = x => pack.style.setProperty('--sx', x.toFixed(3));
  const tiltPack = attachTilt(p3, { max: 16, onMove: (gx) => sheen(gx) });

  let start = null, torn = false;
  const tear = async () => {
    if (torn || skipped) return; torn = true; direct.remove();
    pack.style.setProperty('--t', '1');
    pack.classList.add('torn');
    sfxTear();
    drawn = run();
    const { cards, results } = drawn;
    const rise = pack.querySelector('.rise');
    cards.forEach((c, i) => { const b = document.createElement('i'); b.style.setProperty('--i', i); b.style.setProperty('--n', cards.length); rise.appendChild(b); });
    const glow = packGlow(cards);
    const best = Math.max(...cards.map(rank));
    hint.textContent = '';
    if (glow) pack.style.setProperty('--g', GLOW_RGB[glow]);
    pack.classList.add('charging', glow ? 'glowing' : 'plain');
    await wait(700 + best * 500);
    if (skipped) return;
    tiltPack.stop();
    stage.innerHTML = '';
    showCards(cards, results, true);
  };
  pack.addEventListener('pointerdown', e => {
    const r = pack.getBoundingClientRect();
    if (e.clientY - r.top < r.height * 0.3) { start = { x: e.clientX, w: r.width }; pack.setPointerCapture(e.pointerId); }
  });
  pack.addEventListener('pointermove', e => {
    if (!start || torn) return;
    const t = Math.max(0, Math.min(1, Math.abs(e.clientX - start.x) / start.w));
    pack.style.setProperty('--t', t.toFixed(3));
    if (t >= 0.6) tear();
  });
  const end = () => { if (!torn) { start = null; pack.style.setProperty('--t', '0'); } };
  pack.addEventListener('pointerup', end); pack.addEventListener('pointercancel', end);
  direct.addEventListener('click', () => { pack.style.setProperty('--t', '1'); tear(); });
  pack.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tear(); } });
}
