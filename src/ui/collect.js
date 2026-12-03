import { collect } from '../core/clock.js';
import { openFromStash, openAnsiedade } from '../core/state.js';
import { CONFIG, PACK_TYPES } from '../core/config.js';
import { PACK_STYLE, packSvg } from './packart.js';
import { localDay } from '../core/clock.js';

const H = 3600e3;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

function miniPack(type, count, onClick) {
  const b = el('button', 'minipack'); b.dataset.type = type;
  b.innerHTML = packSvg(type, '') + '<div class="plastic"></div>';
  b.setAttribute('aria-label', `Abrir pack ${PACK_STYLE[type].label}`);
  if (count > 1) b.appendChild(el('span', 'count', 'x' + count));
  if (onClick) b.addEventListener('click', onClick); else b.disabled = true;
  return b;
}

function timeLeft(ms) {
  const m = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(m / 60), mm = m % 60;
  return h ? `${h} h ${String(mm).padStart(2, '0')} min` : `${mm} min`;
}

function streakPaused(s, now) {
  if (!s.lastDay || s.day === 0) return false;
  const y = localDay(now - 24 * H), t = localDay(now);
  return s.lastDay !== t && s.lastDay !== y;
}

export function renderCollect(ctx) {
  const { state, now } = ctx;
  const wrap = el('div');
  wrap.appendChild(el('h1', null, 'Coletar'));

  // chegando
  const arr = el('section', 'section');
  arr.appendChild(el('h2', null, 'Chegando'));
  const row = el('div', 'packrow');
  state.pending.forEach(t => row.appendChild(miniPack(t, 1)));
  if (state.pending.length) arr.appendChild(row);
  const next = state.clock.lastArrival + CONFIG.arrivalHours * H - now();
  arr.appendChild(el('p', 'mut', state.pending.length >= CONFIG.maxPending
    ? `Limite de ${CONFIG.maxPending} packs esperando. Colete para voltar a receber.`
    : `Próximo pack em ${timeLeft(next)}`));
  if (state.pending.length) {
    const b = el('button', 'btn primary', `Coletar ${state.pending.length} ${state.pending.length > 1 ? 'packs' : 'pack'}`);
    b.addEventListener('click', () => {
      const r = collect(ctx.state, ctx.now());
      ctx.set(r.state);
      r.rewards.forEach(t => ctx.toast(`Sequência dia ${r.state.streak.day}: ganhou pack ${PACK_STYLE[t].label}`));
    });
    arr.appendChild(b);
  }
  wrap.appendChild(arr);

  // sequência
  const st = state.streak;
  const seq = el('section', 'section');
  seq.appendChild(el('h2', null, 'Sequência'));
  const bar = el('div', 'streak'); bar.style.setProperty('--p', (st.day / CONFIG.streakCycle).toFixed(3));
  for (const [d, t] of Object.entries(CONFIG.streakRewards)) {
    const m = el('span', 'mark' + (st.day >= +d ? ' got' : '')); m.dataset.type = t;
    m.style.left = (d / CONFIG.streakCycle * 100) + '%'; m.appendChild(el('b', null, d));
    bar.appendChild(m);
  }
  seq.appendChild(bar);
  seq.appendChild(el('p', 'mut', streakPaused(st, now())
    ? `Sequência pausada no dia ${st.day}. Colete hoje para continuar.`
    : `Dia ${st.day} de ${CONFIG.streakCycle}`));
  wrap.appendChild(seq);

  // guardados
  const gs = el('section', 'section');
  gs.appendChild(el('h2', null, 'Guardados'));
  if (!state.stash.length) gs.appendChild(el('p', 'mut', 'Nenhum pack guardado.'));
  else {
    const g = el('div', 'packrow');
    PACK_TYPES.forEach(t => {
      const n = state.stash.filter(x => x === t).length;
      if (n) g.appendChild(miniPack(t, n, () => ctx.open(t, s => openFromStash(s, s.stash.indexOf(t), ctx.album, ctx.rng))));
    });
    gs.appendChild(g);
  }
  wrap.appendChild(gs);

  // matar ansiedade
  const md = el('section', 'section modo');
  const head = el('label', 'switch');
  const chk = el('input'); chk.type = 'checkbox'; chk.checked = state.ansiedade.on;
  chk.addEventListener('change', () => ctx.set({ ...ctx.state, ansiedade: { ...ctx.state.ansiedade, on: chk.checked } }));
  head.append(chk, el('span', 'knob'), el('h2', null, 'Matar ansiedade'));
  md.appendChild(head);
  if (state.ansiedade.on) {
    md.appendChild(el('p', 'mut', 'Abra quantos quiser. Essas cartas vão para o montinho de bater e não entram no álbum.'));
    const g = el('div', 'packrow');
    CONFIG.ansiedadePacks.forEach(t => g.appendChild(miniPack(t, 1, () => ctx.open(t, s => openAnsiedade(s, t, ctx.album, ctx.rng, ctx.now())))));
    md.appendChild(g);
    const today = state.ansiedade.day === localDay(now()) ? state.ansiedade.count : 0;
    md.appendChild(el('p', 'mut', `Packs no modo hoje: ${today}`));
  }
  wrap.appendChild(md);
  return wrap;
}
