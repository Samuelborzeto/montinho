import { soundOn, setSound, sfxReveal } from './sfx.js';
const KEY = 'montinho:theme';

// temas: escuro e claro são os originais; os outros são escuros com outra cor de destaque
export const THEMES = [
  { id: 'escuro', name: 'Noite', sw: ['#24306e', '#ffd35a'] },
  { id: 'claro', name: 'Claro', sw: ['#eef0f8', '#6e2ad6'] },
  { id: 'verde', name: 'Esmeralda', sw: ['#145a43', '#3ee6a0'] },
  { id: 'ferrari', name: 'Ferrari', sw: ['#c4141f', '#ffd200'] },
  { id: 'oceano', name: 'Oceano', sw: ['#0d4a6b', '#3ed2ff'] },
  { id: 'ouro', name: 'Preto e ouro', sw: ['#1a1a1a', '#e8b84a'] },
  { id: 'neon', name: 'Neon', sw: ['#3a0f5c', '#ff3ec8'] },
];
const IDS = THEMES.map(t => t.id);

export function getTheme() { try { const t = localStorage.getItem(KEY); return IDS.includes(t) ? t : 'escuro'; } catch { return 'escuro'; } }

export function applyTheme(theme) {
  if (!IDS.includes(theme)) theme = 'escuro';
  document.body.dataset.theme = theme;
  document.body.classList.toggle('tema', theme !== 'escuro' && theme !== 'claro');
  try { localStorage.setItem(KEY, theme); } catch {}
  document.querySelector('.bgcards')?.remove();
  const bar = document.querySelector('meta[name=theme-color]');
  if (bar) bar.content = theme === 'claro' ? '#eef0f8' : getComputedStyle(document.body).backgroundColor;
}

const PALETTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7.2" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/></svg>';

export function themeButton(onChange) {
  const b = document.createElement('button');
  b.className = 'themebtn';
  b.setAttribute('aria-label', 'Escolher tema');
  b.innerHTML = PALETTE;
  b.addEventListener('click', () => showThemePicker(onChange));
  return b;
}

export function showThemePicker(onChange) {
  document.querySelector('.themepop')?.remove();
  const cur = getTheme();
  const ov = document.createElement('div'); ov.className = 'themepop'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Temas');
  const box = document.createElement('div'); box.className = 'themepop-b';
  const h = document.createElement('b'); h.textContent = 'Tema e som'; box.appendChild(h);
  const grid = document.createElement('div'); grid.className = 'themepop-g';
  for (const t of THEMES) {
    const o = document.createElement('button'); o.className = 'themeopt' + (t.id === cur ? ' on' : '');
    o.setAttribute('aria-pressed', String(t.id === cur));
    o.innerHTML = `<i style="background:linear-gradient(135deg,${t.sw[0]} 50%,${t.sw[1]} 50%)"></i><span>${t.name}</span>`;
    o.addEventListener('click', () => { ov.remove(); if (t.id !== cur) onChange(t.id); });
    grid.appendChild(o);
  }
  box.appendChild(grid);
  // som na abertura
  const snd = document.createElement('button'); snd.className = 'soundrow';
  const paintS = () => { const on = soundOn(); snd.setAttribute('aria-pressed', String(on)); snd.innerHTML = `<span>Som na abertura</span><i class="sw${on ? ' on' : ''}"></i>`; };
  snd.addEventListener('click', () => { setSound(!soundOn()); paintS(); if (soundOn()) sfxReveal(2); });
  paintS(); box.appendChild(snd);
  const x = document.createElement('button'); x.className = 'btn themepop-x'; x.textContent = 'Fechar';
  x.addEventListener('click', () => ov.remove()); box.appendChild(x);
  ov.appendChild(box);
  ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
  document.body.appendChild(ov);
}
