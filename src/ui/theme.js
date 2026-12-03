const KEY = 'montinho:theme';
const SOON = ['Carros', 'Futebol', 'Games', 'Armas'];

export function getTheme() { try { return localStorage.getItem(KEY) || 'escuro'; } catch { return 'escuro'; } }

export function applyTheme(theme, album) {
  document.body.dataset.theme = theme;
  try { localStorage.setItem(KEY, theme); } catch {}
  let bg = document.querySelector('.bgcards');
  bg?.remove(); // fundo de cartas desligado: os 2 temas usam fundo liso
  return;
  bg = document.createElement('div'); bg.className = 'bgcards'; bg.setAttribute('aria-hidden', 'true');
  const pool = album.cards.filter((_, i) => i % 2 === 0);
  const cols = 7;
  for (let r = 0; r < 9; r++) {
    const row = document.createElement('div'); row.className = 'bgrow';
    for (let c = 0; c < cols * 2; c++) {
      const k = (r * cols + c) % (pool.length + SOON.length);
      const t = document.createElement('div');
      if ((r * 3 + c) % 5 === 2) {
        const name = SOON[(r + c) % SOON.length];
        t.className = 'bgtile soon';
        t.innerHTML = `<i>?</i><b>${name}</b><span>em breve</span>`;
      } else {
        const card = pool[k % pool.length];
        t.className = 'bgtile'; t.dataset.r = card.rarity;
        t.style.backgroundImage = `url("${card.img}")`;
      }
      row.appendChild(t);
    }
    bg.appendChild(row);
  }
  document.body.prepend(bg);
}

export function themeButton(onChange) {
  const b = document.createElement('button');
  b.className = 'themebtn';
  const cur = getTheme();
  b.setAttribute('aria-label', cur === 'claro' ? 'Usar tema escuro' : 'Usar tema claro');
  b.innerHTML = cur === 'claro'
    ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  b.addEventListener('click', () => onChange(cur === 'claro' ? 'escuro' : 'claro'));
  return b;
}
