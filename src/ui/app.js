import './styles.css';
import { accrue } from '../core/clock.js';
import { finishOpening, openFromStash, openAnsiedade, grantWelcome } from '../core/state.js';
import { PACK_TYPES, CONFIG } from '../core/config.js';
import { showOpening } from './opening.js';
import { renderCollect } from './collect.js';
import { renderAlbum } from './album.js';
import { renderGoals, claimableCount } from './goals.js';
import { renderPile } from './pile.js';
import { packSvg } from './packart.js';
import { ICON } from './icons.js';
import { getTheme, applyTheme } from './theme.js';

export async function mountApp(root, deps) {
  const { album, storage, rng, now } = deps;
  let state = await storage.load(now());
  if (!state.welcome) { state = grantWelcome(state); storage.save(state); }
  let tab = 'coletar';
  let overlay = false;
  let selected = null; // { from: 'stash' | 'modo', type }
  const byId = Object.fromEntries(album.cards.map(c => [c.id, c]));
  applyTheme(getTheme(), album);

  const validSelection = () => {
    if (selected?.from === 'stash' && state.stash.includes(selected.type)) return selected;
    if (selected?.from === 'modo' && state.ansiedade.on && CONFIG.ansiedadePacks.includes(selected.type)) return selected;
    const t = PACK_TYPES.find(x => state.stash.includes(x));
    if (t) return { from: 'stash', type: t };
    if (state.ansiedade.on) return { from: 'modo', type: CONFIG.ansiedadePacks[0] };
    return null;
  };

  const commit = next => { state = next; storage.save(state); deps.onState?.(state, now()); };
  const ctx = {
    album, rng, now, byId,
    get state() { return state; },
    get selected() { return validSelection(); },
    select(sel) { selected = sel; render(); },
    setTheme(t) { applyTheme(t, album); render(); },
    set(next) { commit(next); render(); },
    toast(msg) {
      const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
      document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
    },
    openSelected() {
      const sel = validSelection();
      if (!sel) return;
      let holoFilled = false;
      const runFn = sel.from === 'stash'
        ? s => openFromStash(s, s.stash.indexOf(sel.type), album, rng, now())
        : s => openAnsiedade(s, sel.type, album, rng, now());
      overlay = true;
      showOpening({
        type: sel.type,
        run: () => { const r = runFn(state); holoFilled = !!r.holoFilled; commit(r.state); return { cards: r.cards, results: r.results }; },
        onDone: () => { overlay = false; ctx.set(finishOpening(state)); if (holoFilled) ctx.toast('Carregador cheio: ganhou um pack arco-íris!'); },
        getState: () => state,
      });
    },
  };

  function tabButton(id, label) {
    const b = document.createElement('button'); b.className = 'tab'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(tab === id));
    b.innerHTML = `<span class="ico">${ICON[id]}</span>`;
    b.appendChild(document.createTextNode(label));
    const n = id === 'coletar' ? state.pending.length : id === 'objetivos' ? claimableCount(ctx) : 0;
    if (n) {
      const d = document.createElement('span'); d.className = 'dot'; d.textContent = n > 99 ? '99+' : n;
      b.querySelector('.ico').appendChild(d);
    }
    b.addEventListener('click', () => { tab = id; render(); window.scrollTo(0, 0); });
    return b;
  }

  function render() {
    if (overlay) return;
    root.innerHTML = '';
    const screen = document.createElement('main'); screen.className = 'screen';
    const screens = { coletar: renderCollect, objetivos: renderGoals, album: renderAlbum, montinho: renderPile };
    screen.appendChild(screens[tab](ctx));
    const nav = document.createElement('nav'); nav.className = 'tabs';
    const sel = validSelection();
    const ob = document.createElement('button'); ob.className = 'openbtn';
    if (sel) {
      ob.classList.add('ready'); if (sel.from === 'modo') ob.classList.add('modo');
      ob.innerHTML = `<span class="mp">${packSvg(sel.type, '')}</span><b>ABRIR</b>`;
      ob.setAttribute('aria-label', 'Abrir o pack selecionado');
      ob.addEventListener('click', () => ctx.openSelected());
    } else {
      ob.disabled = true; ob.innerHTML = '<b>SEM PACK</b>';
    }
    nav.append(tabButton('coletar', 'Coletar'), tabButton('objetivos', 'Objetivos'), ob, tabButton('album', 'Álbum'), tabButton('montinho', 'Montinho'));
    root.append(screen, nav);
  }

  const tick = () => { const next = accrue(state, now(), rng); if (next !== state) commit(next); render(); };

  if (state.opening) {
    overlay = true;
    const cards = state.opening.cards.map(id => byId[id]).filter(Boolean);
    showOpening({ type: state.opening.type, restore: { cards, results: state.opening.results || [] }, getState: () => state, onDone: () => { overlay = false; ctx.set(finishOpening(state)); } });
  }
  tick();
  deps.onState?.(state, now());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tick(); });
  setInterval(() => { if (document.visibilityState === 'visible' && tab === 'coletar') tick(); }, 30000);
  return ctx;
}
