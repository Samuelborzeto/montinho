import { exportBackup, parseBackup, needsAutoBackup } from '../core/backup.js';
import { localDay } from '../core/clock.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

async function saveFile(name, text) {
  const { Capacitor } = await import('@capacitor/core');
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const r = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: 'Backup do Montinho', files: [r.uri] });
    return;
  }
  const a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

function confirmBox(msg, onYes) {
  const ov = el('div', 'zoom'); ov.setAttribute('role', 'dialog');
  const box = el('div', 'panel'); box.appendChild(el('p', null, msg));
  const row = el('div', 'row');
  const no = el('button', 'btn', 'Cancelar'), yes = el('button', 'btn primary', 'Restaurar');
  no.addEventListener('click', () => ov.remove());
  yes.addEventListener('click', () => { ov.remove(); onYes(); });
  row.append(no, yes); box.appendChild(row); ov.appendChild(box);
  document.body.appendChild(ov);
}

export function renderBackup(ctx) {
  const sec = el('section', 'panel');
  sec.appendChild(el('h2', null, 'Backup'));
  sec.appendChild(el('p', 'mut', 'Salve a coleção num arquivo para não perder ao trocar de celular.'));
  const row = el('div', 'row');
  const save = el('button', 'btn', 'Salvar backup');
  save.addEventListener('click', async () => {
    try { await saveFile(`montinho-backup-${localDay(ctx.now())}.json`, exportBackup(ctx.state, ctx.now())); }
    catch (e) { if (!/cancel/i.test(String(e))) ctx.toast('Não foi possível salvar o backup'); }
  });
  const lab = el('label', 'btn', 'Restaurar');
  const inp = el('input'); inp.type = 'file'; inp.accept = 'application/json,.json'; inp.hidden = true;
  inp.addEventListener('change', async () => {
    const f = inp.files?.[0]; inp.value = '';
    if (!f) return;
    let s;
    try { s = parseBackup(await f.text()); } catch (e) { ctx.toast(e.message); return; }
    const n = Object.keys(s.owned).length;
    confirmBox(`Substituir a coleção atual pela do backup (${n} cartas)?`, () => { ctx.set(s); ctx.toast('Coleção restaurada'); });
  });
  lab.appendChild(inp);
  row.append(save, lab);
  sec.appendChild(row);
  const a = ctx.state.autoBackup;
  if (a) sec.appendChild(el('p', 'mut autobk', a.ok
    ? `Backup automático: ${new Date(a.at).toLocaleDateString('pt-BR')}, na pasta Documentos/Montinho do celular. Repete toda semana.`
    : 'O backup automático não conseguiu salvar no celular. Tenta de novo amanhã; use o Salvar backup enquanto isso.'));
  return sec;
}

// backup automático semanal na pasta Documentos/Montinho (só no celular)
export async function autoBackup(state, now) {
  if (!needsAutoBackup(state, now)) return null;
  const { Capacitor } = await import('@capacitor/core');
  if (!Capacitor.isNativePlatform()) return null;
  try {
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
    await Filesystem.writeFile({ path: 'Montinho/montinho-backup-automatico.json', data: exportBackup(state, now), directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true });
    return { at: now, ok: true };
  } catch { return { at: now, ok: false }; }
}
