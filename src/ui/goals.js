import { dailyObjectives, achievements, claim, HOLO_GOAL } from '../core/objectives.js';
import { PACK_STYLE, packSvg } from './packart.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function claimableCount(ctx) {
  return dailyObjectives(ctx.state, ctx.now()).filter(o => o.done && !o.claimed).length
    + achievements(ctx.state, ctx.album).filter(o => o.done && !o.claimed).length;
}

function untilMidnight(now) {
  const d = new Date(now); const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - now;
  const h = Math.floor(m / 3600e3), mm = Math.floor(m % 3600e3 / 60000);
  return h ? `${h} h ${String(mm).padStart(2, '0')} min` : `${mm} min`;
}

function goalRow(ctx, o) {
  const row = el('div', 'goal' + (o.claimed ? ' claimed' : o.done ? ' ready' : ''));
  const mp = el('span', 'minipack'); mp.innerHTML = packSvg(o.reward, '');
  const mid = el('div', 'goal-mid');
  mid.appendChild(el('p', 'goal-t', o.title));
  const bar = el('div', 'goal-bar'); const fill = el('i'); fill.style.width = (o.progress / o.goal * 100) + '%'; bar.appendChild(fill);
  mid.append(bar, el('span', 'goal-n', `${o.progress}/${o.goal} · pack ${PACK_STYLE[o.reward].label.toLowerCase()}`));
  row.append(mp, mid);
  if (o.claimed) row.appendChild(el('span', 'goal-ok', 'Feito'));
  else {
    const b = el('button', 'btn' + (o.done ? ' primary' : ''), 'Resgatar');
    b.disabled = !o.done;
    b.addEventListener('click', () => { ctx.set(claim(ctx.state, o.id, ctx.now(), ctx.album)); ctx.toast(`Ganhou pack ${PACK_STYLE[o.reward].label}`); });
    row.appendChild(b);
  }
  return row;
}

export function renderGoals(ctx) {
  const { state, now } = ctx;
  const wrap = el('div');
  const head = el('div', 'albhead');
  const ttl = el('div'); ttl.append(el('h1', null, 'Objetivos'), el('small', null, 'Cumpra e resgate packs'));
  head.appendChild(ttl); wrap.appendChild(head);

  // carregador da holográfica
  const holo = state.holo || 0;
  const hp = el('section', 'panel holo-charger');
  const hh = el('div', 'panel-h'); hh.append(el('h2', null, 'Carregador holográfico'), el('small', null, `${holo}/${HOLO_GOAL}`));
  hp.appendChild(hh);
  const meter = el('div', 'holo-meter'); const f = el('i'); f.style.width = Math.min(100, holo / HOLO_GOAL * 100) + '%'; meter.appendChild(f);
  const pct = el('b', null, `${Math.floor(holo / HOLO_GOAL * 100)}%`); meter.appendChild(pct);
  const prize = el('span', 'minipack holo-prize'); prize.innerHTML = packSvg('arcoiris', '');
  const mrow = el('div', 'holo-row'); mrow.append(meter, prize);
  hp.appendChild(mrow);
  hp.appendChild(el('p', 'mut holo-txt', 'Cada carta que você tira enche a barra, e carta melhor enche mais. Encheu, ganha um pack arco-íris com holográfica garantida. Se a holográfica vier antes, a barra recomeça.'));
  wrap.appendChild(hp);

  // do dia
  const dp = el('section', 'panel');
  const dh = el('div', 'panel-h'); dh.append(el('h2', null, 'Do dia'), el('small', null, `renova em ${untilMidnight(now())}`));
  dp.appendChild(dh);
  dailyObjectives(state, now()).forEach(o => dp.appendChild(goalRow(ctx, o)));
  wrap.appendChild(dp);

  // conquistas
  const ap = el('section', 'panel');
  ap.appendChild(el('h2', null, 'Conquistas'));
  achievements(state, ctx.album).forEach(o => ap.appendChild(goalRow(ctx, o)));
  wrap.appendChild(ap);
  return wrap;
}
