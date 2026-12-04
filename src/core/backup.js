const ERR = 'Arquivo não é um backup do Montinho';
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);

export function exportBackup(state, now) {
  return JSON.stringify({ app: 'montinho', v: 1, at: now, state });
}

export function parseBackup(text) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error(ERR); }
  const s = d?.state;
  const ok = isObj(d) && d.app === 'montinho' && isObj(s) && s.v === 1 &&
    isObj(s.owned) && isObj(s.pile) && Array.isArray(s.pending) && Array.isArray(s.stash) &&
    isObj(s.clock) && typeof s.clock.lastArrival === 'number' && isObj(s.streak) && isObj(s.ansiedade);
  if (!ok) throw new Error(ERR);
  return s;
}

// backup automático: a cada 7 dias; se falhou, tenta de novo depois de 1 dia
export function needsAutoBackup(state, now) {
  const a = state.autoBackup;
  if (!a) return true;
  return now - a.at >= (a.ok ? 7 : 1) * 86400000;
}
