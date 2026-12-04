// Botão voltar do Android: fecha o que estiver por cima, depois volta um nível, e só em Coletar sai.
export function backAction({ layer, viewAlbum, tab }) {
  if (layer) return 'layer';
  if (viewAlbum) return 'album';
  if (tab !== 'coletar') return 'home';
  return 'minimize';
}

// fecha a camada de cima (galeria, detalhes, capa, abertura de pack). Devolve true se havia uma.
export function closeTopLayer() {
  const q = s => document.querySelector(s);
  const vis = b => b && !b.hidden && getComputedStyle(b).opacity !== '0';
  const tp = q('.themepop'); if (tp) { tp.remove(); return true; }
  const gal = q('.gallery .gal-x'); if (gal) { gal.click(); return true; }
  const qz = q('.quiz .quiz-x'); if (qz) { qz.click(); return true; }
  const det = q('.details .btn.block'); if (det) { det.click(); return true; }
  const cov = q('.cover-ov .cv-done'); if (cov) { if (vis(cov)) cov.click(); return true; }
  const op = q('.opening'); if (op) { const done = q('.opening .op-done'); if (vis(done)) done.click(); return true; }
  return false;
}
