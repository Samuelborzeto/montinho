import './styles.css';
import { accrue } from '../core/clock.js';
import { finishOpening } from '../core/state.js';
import { showOpening } from './opening.js';
import { renderCollect } from './collect.js';
import { renderAlbum } from './album.js';

export async function mountApp(root, deps) {
  const { album, storage, rng, now } = deps;
  let state = await storage.load(now());
  let tab = 'coletar';
  let overlay = false;
  const byId = Object.fromEntries(album.cards.map(c => [c.id, c]));

  const commit = next => { state = next; storage.save(state); deps.onState?.(state, now()); };
  const ctx = {
    album, rng, now, byId,
    get state() { return state; },
    set(next) { commit(next); render(); },
    toast(msg) {
      const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; t.setAttribute('role', 'status');
      document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
    },
    open(type, runFn) {
      overlay = true;
      showOpening({
        type,
        run: () => { const r = runFn(state); commit(r.state); return { cards: r.cards, results: r.results }; },
        onDone: () => { overlay = false; ctx.set(finishOpening(state)); },
      });
    },
  };

  function render() {
    if (overlay) return;
    root.innerHTML = '';
    const screen = document.createElement('main'); screen.className = 'screen';
    screen.appendChild(tab === 'coletar' ? renderCollect(ctx) : renderAlbum(ctx));
    const tabs = document.createElement('nav'); tabs.className = 'tabs'; tabs.setAttribute('role', 'tablist');
    for (const [id, label] of [['coletar', 'Coletar'], ['album', 'Álbum']]) {
      const b = document.createElement('button'); b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(tab === id)); b.textContent = label;
      const n = state.pending.length + state.stash.length;
      if (id === 'coletar' && n) { const d = document.createElement('span'); d.className = 'dot'; d.textContent = n; b.appendChild(d); }
      b.addEventListener('click', () => { tab = id; render(); window.scrollTo(0, 0); });
      tabs.appendChild(b);
    }
    root.append(screen, tabs);
  }

  const tick = () => { const next = accrue(state, now(), rng); if (next !== state) commit(next); render(); };

  if (state.opening) {
    overlay = true;
    const cards = state.opening.cards.map(id => byId[id]).filter(Boolean);
    showOpening({ type: state.opening.type, restore: { cards, results: state.opening.results || [] }, onDone: () => { overlay = false; ctx.set(finishOpening(state)); } });
  }
  tick();
  deps.onState?.(state, now());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tick(); });
  setInterval(() => { if (document.visibilityState === 'visible' && tab === 'coletar') tick(); }, 30000);
  return ctx;
}
