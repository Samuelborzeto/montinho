import { dailyObjectives, weeklyObjectives, tracks, achievements, claim, claimAll, HOLO_GOAL } from '../core/objectives.js';
import { ALBUMS } from '../core/albums.js';
import { PACK_STYLE, packSvg } from './packart.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function claimableCount(ctx) {
  const ready = o => o.done && !o.claimed;
  return dailyObjectives(ctx.state, ctx.now()).filter(ready).length
    + weeklyObjectives(ctx.state, ctx.now()).filter(ready).length
    + tracks(ctx.state, ctx.now(), ALBUMS).filter(ready).length
    + achievements(ctx.state, ctx.album).filter(ready).length;
}

function untilMidnight(now) {
  const d = new Date(now); const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - now;
  const h = Math.floor(m / 3600e3), mm = Math.floor(m % 3600e3 / 60000);
  return h ? `${h} h ${String(mm).padStart(2, '0')} min` : `${mm} min`;
}

const fmt = n => n.toLocaleString('pt-BR');
const prizeText = r => typeof r === 'number' ? `${fmt(r)} moedas` : `pack ${PACK_STYLE[r].label.toLowerCase()}`;

function goalRow(ctx, o) {
  const row = el('div', 'goal' + (o.claimed ? ' claimed' : o.done ? ' ready' : ''));
  let mp;
  if (typeof o.reward === 'number') { mp = el('span', 'goal-coin'); mp.append(el('i', 'coin'), el('b', null, fmt(o.reward))); }
  else { mp = el('span', 'minipack'); mp.innerHTML = packSvg(o.reward, ''); }
  const mid = el('div', 'goal-mid');
  mid.appendChild(el('p', 'goal-t', o.title));
  const bar = el('div', 'goal-bar'); const fill = el('i'); fill.style.width = (o.progress / o.goal * 100) + '%'; bar.appendChild(fill);
  const lvl = o.levels ? ` · nível ${o.level} de ${o.levels}` : '';
  mid.append(bar, el('span', 'goal-n', `${fmt(o.progress)}/${fmt(o.goal)} · ${prizeText(o.reward)}${lvl}`));
  row.append(mp, mid);
  if (o.claimed) row.appendChild(el('span', 'goal-ok', 'Feito'));
  else {
    const b = el('button', 'btn' + (o.done ? ' primary' : ''), 'Resgatar');
    b.disabled = !o.done;
    b.addEventListener('click', () => { ctx.set(claim(ctx.state, o.id, ctx.now(), ctx.album, ALBUMS)); ctx.toast(`Ganhou ${prizeText(o.reward)}`); });
    row.appendChild(b);
  }
  return row;
}

export function renderGoals(ctx) {
  const { state, now } = ctx;
  const wrap = el('div');
  const head = el('div', 'albhead');
  const ttl = el('div'); ttl.append(el('h1', null, 'Objetivos'), el('small', null, 'Cumpra e resgate moedas e packs'));
  head.appendChild(ttl); wrap.appendChild(head);
  const ready = claimableCount(ctx);
  if (ready) {
    const all = el('button', 'btn primary block claimall', `Resgatar tudo (${ready})`);
    all.addEventListener('click', () => {
      const before = { coins: ctx.state.coins || 0, packs: ctx.state.stash.length };
      const r = claimAll(ctx.state, ctx.now(), ctx.album, ALBUMS);
      ctx.set(r.state);
      const coins = (r.state.coins || 0) - before.coins, packs = r.state.stash.length - before.packs;
      ctx.toast(`${r.count} prêmios: ${[coins ? `${fmt(coins)} moedas` : '', packs ? `${packs} pack${packs > 1 ? 's' : ''}` : ''].filter(Boolean).join(' e ')}`);
    });
    wrap.appendChild(all);
  }

  // carregador da holográfica
  const holo = state.holo || 0;
  const hp = el('section', 'panel holo-charger');
  const hh = el('div', 'panel-h'); hh.append(el('h2', null, 'Carregador holográfico'), el('small', null, `${holo}/${HOLO_GOAL}`));
  hp.appendChild(hh);
  const meter = el('div', 'holo-meter'); const f = el('i'); f.style.width = Math.min(100, holo / HOLO_GOAL * 100) + '%'; meter.appendChild(f);
  const pct = el('b', null, `${Math.floor(holo / HOLO_GOAL * 100)}%`); meter.appendChild(pct);
  const prize = el('span', 'minipack holo-prize'); prize.innerHTML = packSvg('prisma', '');
  const mrow = el('div', 'holo-row'); mrow.append(meter, prize);
  hp.appendChild(mrow);
  hp.appendChild(el('p', 'mut holo-txt', 'Cada carta que você tira enche a barra, e carta melhor enche mais. Encheu, ganha um pack prisma: 8 cartas e mais chance de holográfica que qualquer outro pack. Se a holográfica vier antes, a barra recomeça.'));
  wrap.appendChild(hp);

  // do dia
  const dp = el('section', 'panel');
  const dh = el('div', 'panel-h'); dh.append(el('h2', null, 'Do dia'), el('small', null, `renova em ${untilMidnight(now())}`));
  dp.appendChild(dh);
  dailyObjectives(state, now()).forEach(o => dp.appendChild(goalRow(ctx, o)));
  wrap.appendChild(dp);

  // da semana
  const wp = el('section', 'panel');
  const wh = el('div', 'panel-h'); wh.append(el('h2', null, 'Da semana'), el('small', null, 'renova na segunda'));
  wp.appendChild(wh);
  weeklyObjectives(state, now()).forEach(o => wp.appendChild(goalRow(ctx, o)));
  wrap.appendChild(wp);

  // trilhas: sobem de nível
  const tp = el('section', 'panel');
  tp.appendChild(el('h2', null, 'Trilhas'));
  tracks(state, now(), ALBUMS).forEach(o => tp.appendChild(goalRow(ctx, o)));
  wrap.appendChild(tp);

  // conquistas do álbum ativo: só as que faltam
  const all = achievements(state, ctx.album);
  const open = all.filter(o => !o.claimed);
  const ap = el('section', 'panel');
  const ah = el('div', 'panel-h'); ah.append(el('h2', null, `Conquistas · ${ctx.album.name}`), el('small', null, `${all.length - open.length} feitas`));
  ap.appendChild(ah);
  if (!open.length) ap.appendChild(el('p', 'mut', 'Todas feitas.'));
  open.forEach(o => ap.appendChild(goalRow(ctx, o)));
  wrap.appendChild(ap);
  return wrap;
}
