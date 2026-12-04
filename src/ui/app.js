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
import { ALBUMS, activeAlbum, migrate, stampAlbums } from '../core/albums.js';
import { renderCollection } from './collection.js';
import { coversToReveal, markCoverSeen } from '../core/covers.js';
import { showCover } from './cover.js';
import { backAction, closeTopLayer } from './back.js';
import { autoBackup } from './backup.js';

export async function mountApp(root, deps) {
  const { storage, rng, now } = deps;
  let state = migrate(await storage.load(now()));
  if (!state.welcome) state = grantWelcome(state);
  if (!state.logSince) { // datas das cartas começam a contar daqui; holos antigas ganham número na ordem do álbum
    const got = { ...(state.got || {}) }; let seq = state.holoSeq || 0;
    ALBUMS.flatMap(a => a.cards).filter(c => c.rarity === 'holo' && state.owned[c.id] && !got[c.id]).forEach(c => { got[c.id] = { serial: ++seq }; });
    state = { ...state, logSince: now(), got, holoSeq: seq };
  }
  state = stampAlbums(state, now());
  storage.save(state);
  let tab = 'coletar';
  let overlay = false;
  let selected = null; // { from: 'stash' | 'modo', type }
  const byId = Object.fromEntries(ALBUMS.flatMap(a => a.cards).map(c => [c.id, c]));
  let viewAlbum = null;
  applyTheme(getTheme(), activeAlbum(state));

  const validSelection = () => {
    if (selected?.from === 'stash' && state.stash.includes(selected.type)) return selected;
    if (selected?.from === 'modo' && state.ansiedade.on && CONFIG.ansiedadePacks.includes(selected.type)) return selected;
    const t = PACK_TYPES.find(x => state.stash.includes(x));
    if (t) return { from: 'stash', type: t };
    if (state.ansiedade.on) return { from: 'modo', type: CONFIG.ansiedadePacks[0] };
    return null;
  };

  const commit = next => { state = stampAlbums(next, now()); storage.save(state); deps.onState?.(state, now()); };
  const ctx = {
    rng, now, byId,
    back() { // true = tratado aqui; false = pode minimizar o app
      const hasLayer = !!document.querySelector('.themepop, .gallery, .quiz, .details, .cover-ov, .opening');
      const a = backAction({ layer: hasLayer, viewAlbum: !!viewAlbum, tab });
      if (a === 'layer') { closeTopLayer(); return true; }
      if (a === 'album') { viewAlbum = null; render(); window.scrollTo(0, 0); return true; }
      if (a === 'home') { tab = 'coletar'; render(); window.scrollTo(0, 0); return true; }
      return false;
    },
    get album() { return activeAlbum(state); },
    get viewAlbum() { return viewAlbum; },
    openAlbum(a) { viewAlbum = a; render(); window.scrollTo(0, 0); },
    goTab(id) { tab = id; viewAlbum = null; render(); window.scrollTo(0, 0); },
    get state() { return state; },
    get selected() { return validSelection(); },
    select(sel) { selected = sel; render(); },
    setTheme(t) { applyTheme(t, activeAlbum(state)); render(); },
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
        ? s => openFromStash(s, s.stash.indexOf(sel.type), activeAlbum(s), rng, now())
        : s => openAnsiedade(s, sel.type, activeAlbum(s), rng, now());
      overlay = true;
      showOpening({
        type: sel.type,
        title: activeAlbum(state).name.toUpperCase(),
        run: () => { const r = runFn(state); holoFilled = !!r.holoFilled; commit(r.state); return { cards: r.cards, results: r.results }; },
        onDone: () => { overlay = false; ctx.set(finishOpening(state)); if (holoFilled) ctx.toast('Carregador cheio: ganhou um pack prisma!'); },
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
    b.addEventListener('click', () => { tab = id; viewAlbum = null; render(); window.scrollTo(0, 0); });
    return b;
  }

  function revealCovers() {
    const next = coversToReveal(state)[0];
    if (!next || overlay) return false;
    overlay = true;
    showCover(next, { reveal: true, onDone: () => { overlay = false; commit(markCoverSeen(state, next.id)); if (!revealCovers()) render(); } });
    return true;
  }

  function render() {
    if (overlay) return;
    if (revealCovers()) return;
    root.innerHTML = '';
    const screen = document.createElement('main'); screen.className = 'screen';
    document.body.classList.toggle('ansioso', !!state.ansiedade.on);
    const screens = { coletar: renderCollect, objetivos: renderGoals, colecao: c => (viewAlbum ? renderAlbum(c, viewAlbum) : renderCollection(c)), montinho: renderPile };
    screen.appendChild(screens[tab](ctx));
    const nav = document.createElement('nav'); nav.className = 'tabs';
    const sel = validSelection();
    const ob = document.createElement('button'); ob.className = 'openbtn';
    if (sel) {
      ob.classList.add('ready'); if (sel.from === 'modo') ob.classList.add('modo');
      const qty = sel.from === 'stash' ? state.stash.filter(t => t === sel.type).length : 0;
      ob.innerHTML = `<span class="mp">${packSvg(sel.type, '')}</span>${qty > 1 ? `<i class="qty">x${qty}</i>` : ''}<b>Abrir</b>`;
      ob.setAttribute('aria-label', 'Abrir o pack selecionado');
      ob.addEventListener('click', () => ctx.openSelected());
    } else {
      ob.disabled = true; ob.innerHTML = '<span class="mp empty"></span><b>Sem pack</b>';
    }
    nav.append(tabButton('coletar', 'Coletar'), tabButton('objetivos', 'Objetivos'), ob, tabButton('colecao', 'Coleção'), tabButton('montinho', 'Montinho'));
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
  autoBackup(state, now()).then(r => { if (r) { commit({ ...state, autoBackup: r }); render(); } }).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tick(); });
  setInterval(() => { if (document.visibilityState === 'visible' && tab === 'coletar') tick(); }, 30000);
  return ctx;
}
