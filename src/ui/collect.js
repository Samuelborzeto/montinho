import { collect, localDay } from '../core/clock.js';
import { CONFIG, PACK_TYPES } from '../core/config.js';
import { PACK_STYLE, packSvg, packArt3d } from './packart.js';
import { attachTilt } from './tilt.js';
import { activeAlbum } from '../core/albums.js';
import { HOLO_GOAL } from '../core/objectives.js';
import { claimableCount } from './goals.js';
import { renderCover } from './cover.js';
import { showQuiz } from './quiz.js';
import { quizToday, QUIZ } from '../core/quiz.js';
import { ICON } from './icons.js';
import { infoButton } from './packinfo.js';
import { renderMiraCard } from './mira.js';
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
  const w = el('div', 'packpick-w'); w.append(b, infoButton(type, ctx.album, ctx.state.owned));
  return w;
}

export function renderCollect(ctx) {
  const { state, now } = ctx;
  const wrap = el('div');

  // barra de status do jogo: moedas, sequência, tema
  const top = el('div', 'topbar hud');
  top.appendChild(el('span', 'wordmark', 'MONTINHO'));
  const coins = el('button', 'hudchip coins'); coins.append(el('i', 'coin'), el('b', null, (state.coins || 0).toLocaleString('pt-BR')));
  coins.setAttribute('aria-label', `${state.coins || 0} moedas, abrir loja`); coins.addEventListener('click', () => ctx.goTab('montinho'));
  const fire = el('span', 'hudchip fire' + (state.streak.day && !streakPaused(state.streak, now()) ? '' : ' off'));
  fire.innerHTML = ICON.fire; fire.appendChild(el('b', null, String(state.streak.day)));
  fire.setAttribute('aria-label', `Sequência de ${state.streak.day} dias`);
  const topR = el('div', 'row'); topR.append(coins, fire, themeButton(t => ctx.setTheme(t)));
  top.appendChild(topR);
  wrap.appendChild(top);

  // destaque: o pack que chegou, grande e em 3D
  const next = state.clock.lastArrival + CONFIG.arrivalHours * H - now();
  const hero = el('section', 'hero' + (state.pending.length ? ' has' : ''));
  hero.appendChild(el('div', 'hero-rays'));
  const best = [...PACK_TYPES].reverse().find(t => state.pending.includes(t)) || 'azul';
  const stack = el('div', 'hero-stack');
  const behind = Math.min(2, Math.max(0, state.pending.length - 1));
  for (let i = behind; i >= 1; i--) { const g = el('div', 'hero-ghost'); g.style.setProperty('--k', i); g.innerHTML = packSvg(state.pending[state.pending.length - 1 - i] || best, ''); stack.appendChild(g); }
  const hp = el('div', 'heropack' + (state.pending.length ? '' : ' wait')); hp.dataset.type = best;
  const p3 = el('div', 'pack3d'); p3.innerHTML = packArt3d(best, activeAlbum(state).name.toUpperCase(), CONFIG.packs[best].cards) + '<div class="plastic"></div>';
  hp.appendChild(p3); stack.appendChild(hp);
  attachTilt(p3, { max: 12, target: hp, onMove: gx => hp.style.setProperty('--sx', gx.toFixed(3)) });
  hero.appendChild(stack);
  const info = el('div', 'hero-info');
  if (state.pending.length) {
    const n = state.pending.length;
    info.append(el('div', 'hero-count', String(n)), el('p', 'hero-lab', n === 1 ? 'pack chegou' : 'packs chegaram'));
    const b = el('button', 'btn primary block hero-cta', 'COLETAR');
    b.addEventListener('click', () => {
      const r = collect(ctx.state, ctx.now());
      ctx.set(r.state);
      r.rewards.forEach(t => ctx.toast(`Sequência de ${r.state.streak.day} dias: ganhou pack ${PACK_STYLE[t].label}`));
    });
    hero.append(info, b);
  } else {
    const pct = Math.max(0, Math.min(1, 1 - next / (CONFIG.arrivalHours * H)));
    const ring = el('div', 'hero-ring'); ring.style.setProperty('--p', pct.toFixed(3));
    ring.append(el('b', null, timeLeft(next)), el('span', null, 'para o próximo'));
    info.appendChild(ring);
    hero.appendChild(info);
  }
  const timer = el('p', 'hero-timer'); timer.innerHTML = ICON.clock; timer.appendChild(document.createTextNode(state.pending.length ? ` próximo em ${timeLeft(next)}` : ' um pack novo chega a cada hora'));
  hero.appendChild(timer);
  wrap.appendChild(hero);

  // quiz das suas cartas: o caminho do esforço
  const qt = quizToday(state, now());
  const qc = el('button', 'quizcard');
  const qi = el('div');
  qi.append(el('small', null, 'Quiz'), el('b', null, 'Quiz das suas cartas'), el('span', null, qt.correct < QUIZ.fullPerDay ? `${qt.correct}/${QUIZ.fullPerDay} acertos hoje · ${QUIZ.reward} moedas cada` : `${qt.correct} acertos hoje · agora vale ${QUIZ.after} moeda`));
  qc.append(el('span', 'quizcard-ico', '?'), qi, el('span', 'quizcard-go', 'Jogar'));
  qc.addEventListener('click', () => showQuiz(ctx));
  wrap.appendChild(qc);
  const mira = renderMiraCard(ctx);
  if (mira) wrap.appendChild(mira);

  // atalhos: álbum atual, objetivos, carregador
  const album = activeAlbum(state);
  const has = album.cards.filter(c => state.owned[c.id]).length;
  const ac = el('button', 'albcard');
  ac.setAttribute('aria-label', `Abrir álbum ${album.name}`);
  const cv = el('div', 'albcard-cv'); cv.appendChild(renderCover(album, { locked: has < album.cards.length }));
  const ai = el('div', 'albcard-i');
  ai.append(el('small', null, album.tag || 'Álbum atual'), el('b', null, album.name));
  const pr = el('div', 'progress'); const pb = el('i'); pb.style.width = (has / album.cards.length * 100) + '%'; pr.appendChild(pb);
  ai.append(pr, el('span', null, `${has} de ${album.cards.length} cartas · faltam ${album.cards.length - has}`));
  ac.append(cv, ai, el('span', 'albcard-go', '›'));
  ac.addEventListener('click', () => { ctx.goTab('colecao'); ctx.openAlbum(album); });
  wrap.appendChild(ac);

  const tiles = el('div', 'tiles');
  const ready = claimableCount(ctx);
  const t1 = el('button', 'tile' + (ready ? ' hot' : ''));
  t1.innerHTML = ICON.objetivos || ''; t1.append(el('b', null, ready ? `${ready} pra resgatar` : 'Objetivos'), el('span', null, ready ? 'prêmios prontos' : 'do dia e da semana'));
  t1.addEventListener('click', () => ctx.goTab('objetivos'));
  const holo = state.holo || 0;
  const t2 = el('button', 'tile holo');
  const meter = el('div', 'tile-meter'); const mf = el('i'); mf.style.width = Math.min(100, holo / HOLO_GOAL * 100) + '%'; meter.appendChild(mf);
  t2.append(el('b', null, `${Math.floor(holo / HOLO_GOAL * 100)}%`), el('span', null, 'carregador holo'), meter);
  t2.addEventListener('click', () => ctx.goTab('objetivos'));
  tiles.append(t1, t2);
  wrap.appendChild(tiles);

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
