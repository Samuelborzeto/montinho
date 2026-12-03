import { collect, localDay } from '../core/clock.js';
import { CONFIG, PACK_TYPES } from '../core/config.js';
import { PACK_STYLE, packSvg } from './packart.js';
import { ICON } from './icons.js';
import { themeButton } from './theme.js';

const H = 3600e3;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

function miniPack(type, count) {
  const m = el('span', 'minipack'); m.dataset.type = type;
  m.innerHTML = packSvg(type, '') + '<span class="plastic"></span>';
  if (count > 1) m.appendChild(el('span', 'count', 'x' + count));
  return m;
}

function timeLeft(ms) {
  const m = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(m / 60), mm = m % 60;
  return h ? `${h} h ${String(mm).padStart(2, '0')} min` : `${mm} min`;
}

export function streakPaused(s, now) {
  if (!s.lastDay || s.day === 0) return false;
  return s.lastDay !== localDay(now) && s.lastDay !== localDay(now - 24 * H);
}

function picker(ctx, from, type, count, label) {
  const sel = ctx.selected;
  const b = el('button', 'packpick');
  b.setAttribute('aria-pressed', String(!!sel && sel.from === from && sel.type === type));
  b.setAttribute('aria-label', `Selecionar pack ${PACK_STYLE[type].label}`);
  b.append(miniPack(type, count), el('span', 'lab', label));
  b.addEventListener('click', () => ctx.select({ from, type }));
  return b;
}

export function renderCollect(ctx) {
  const { state, now } = ctx;
  const wrap = el('div');

  const top = el('div', 'topbar');
  top.appendChild(el('span', 'wordmark', 'MONTINHO'));
  const fire = el('span', 'fire' + (state.streak.day && !streakPaused(state.streak, now()) ? '' : ' off'));
  fire.innerHTML = ICON.fire; fire.appendChild(document.createTextNode(`${state.streak.day} ${state.streak.day === 1 ? 'dia' : 'dias'}`));
  const topR = el('div', 'row'); topR.append(fire, themeButton(t => ctx.setTheme(t)));
  top.appendChild(topR);
  wrap.appendChild(top);

  // chegando
  const arr = el('section', 'panel');
  const next = state.clock.lastArrival + CONFIG.arrivalHours * H - now();
  const timer = el('span', 'timer'); timer.innerHTML = ICON.clock; timer.appendChild(document.createTextNode(`próximo em ${timeLeft(next)}`));
  if (state.pending.length) {
    const g = el('div', 'arrive');
    const fan = el('div', 'fan');
    const show = state.pending.slice(-5);
    show.forEach((t, i) => {
      const m = miniPack(t, 1); const k = i - (show.length - 1) / 2;
      m.style.left = (28 + k * 14) + 'px'; m.style.transform = `rotate(${k * 9}deg)`; m.style.zIndex = i;
      fan.appendChild(m);
    });
    const info = el('div');
    info.append(el('div', 'bigcount', String(state.pending.length)), el('p', null, state.pending.length === 1 ? 'pack esperando' : 'packs esperando'), timer);
    g.append(fan, info);
    arr.appendChild(g);
    const b = el('button', 'btn primary block', 'COLETAR');
    b.style.marginTop = '14px';
    b.addEventListener('click', () => {
      const r = collect(ctx.state, ctx.now());
      ctx.set(r.state);
      r.rewards.forEach(t => ctx.toast(`Sequência de ${r.state.streak.day} dias: ganhou pack ${PACK_STYLE[t].label}`));
    });
    arr.appendChild(b);
  } else {
    const e = el('div', 'arrive-empty');
    e.appendChild(miniPack('azul', 1));
    const info = el('div'); info.append(el('h2', null, 'Nenhum pack esperando'), timer);
    e.appendChild(info); arr.appendChild(e);
  }
  wrap.appendChild(arr);

  // seus packs
  const gs = el('section', 'panel');
  const gh = el('div', 'panel-h'); gh.append(el('h2', null, 'Seus packs'), el('small', null, state.stash.length ? `${state.stash.length} guardados` : ''));
  gs.appendChild(gh);
  if (!state.stash.length) gs.appendChild(el('p', 'mut', 'Colete os packs que chegaram para eles aparecerem aqui.'));
  else {
    const g = el('div', 'packrow');
    PACK_TYPES.forEach(t => {
      const n = state.stash.filter(x => x === t).length;
      if (n) g.appendChild(picker(ctx, 'stash', t, n, PACK_STYLE[t].label.toUpperCase()));
    });
    gs.appendChild(g);
    gs.appendChild(el('p', 'mut', 'Escolha um pack e toque em Abrir.'));
  }
  wrap.appendChild(gs);

  // sequência
  const st = state.streak;
  const seq = el('section', 'panel');
  seq.appendChild(el('h2', null, 'Sequência'));
  const tr = el('div', 'track'); tr.style.setProperty('--p', (st.day / CONFIG.streakCycle).toFixed(3));
  for (const [d, t] of Object.entries(CONFIG.streakRewards)) {
    const ms = el('span', 'ms' + (st.day >= +d ? ' got' : '')); ms.style.left = (d / CONFIG.streakCycle * 100) + '%';
    ms.append(miniPack(t, 1), el('b', null, `dia ${d}`));
    tr.appendChild(ms);
  }
  const pin = el('span', 'pin'); pin.style.left = (st.day / CONFIG.streakCycle * 100) + '%'; tr.appendChild(pin);
  seq.appendChild(tr);
  seq.appendChild(el('p', 'seqtxt', streakPaused(st, now())
    ? `Pausada no dia ${st.day}. Colete hoje para continuar.`
    : st.day ? `Dia ${st.day} de ${CONFIG.streakCycle}. Colete amanhã para avançar.` : 'Colete um pack para começar a sequência.'));
  wrap.appendChild(seq);

  // matar ansiedade
  const md = el('section', 'panel modo');
  const head = el('label', 'switch');
  const chk = el('input'); chk.type = 'checkbox'; chk.checked = state.ansiedade.on;
  chk.addEventListener('change', () => ctx.set({ ...ctx.state, ansiedade: { ...ctx.state.ansiedade, on: chk.checked } }));
  head.append(el('h2', null, 'Matar ansiedade'), chk, el('span', 'knob'));
  md.appendChild(head);
  if (state.ansiedade.on) {
    const g = el('div', 'packrow');
    CONFIG.ansiedadePacks.forEach(t => g.appendChild(picker(ctx, 'modo', t, 1, PACK_STYLE[t].label.toUpperCase())));
    md.appendChild(g);
    const today = state.ansiedade.day === localDay(now()) ? state.ansiedade.count : 0;
    md.appendChild(el('p', 'mut', `Sem limite. Vai para o montinho de bater, não para o álbum. Hoje: ${today} ${today === 1 ? 'pack' : 'packs'}.`));
  }
  wrap.appendChild(md);
  return wrap;
}
