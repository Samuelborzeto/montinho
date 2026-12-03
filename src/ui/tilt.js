// Inclina um elemento em 3D: segue o dedo, o giroscópio ou balança sozinho quando parado.
// Escreve --rx/--ry (graus) e --gx/--gy (0..1, posição do reflexo) no próprio elemento.
const reduce = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function attachTilt(el, { max = 14, onMove, target = el } = {}) {
  let tx = 0, ty = 0, x = 0, y = 0, lastInput = 0, base = null, raf = 0, alive = true;
  const set = (nx, ny) => { tx = nx; ty = ny; lastInput = performance.now(); };
  const onPointer = e => {
    const r = target.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => { lastInput = 0; };
  const onGyro = e => {
    if (e.gamma == null) return;
    if (!base) base = { g: e.gamma, b: e.beta };
    set(Math.max(-1, Math.min(1, (e.gamma - base.g) / 25)), Math.max(-1, Math.min(1, (e.beta - base.b) / 25)));
  };
  target.addEventListener('pointermove', onPointer);
  target.addEventListener('pointerleave', onLeave);
  window.addEventListener('deviceorientation', onGyro);
  const stop = () => {
    alive = false; cancelAnimationFrame(raf);
    target.removeEventListener('pointermove', onPointer);
    target.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('deviceorientation', onGyro);
  };
  const loop = t => {
    if (!alive) return;
    if (!el.isConnected) return stop();
    if (t - lastInput > 1400) { // parado: balanço lento
      tx = reduce() ? 0 : Math.sin(t / 1100) * 0.55;
      ty = reduce() ? 0 : Math.cos(t / 1500) * 0.3;
    }
    x += (tx - x) * 0.12; y += (ty - y) * 0.12;
    el.style.setProperty('--ry', (x * max).toFixed(2) + 'deg');
    el.style.setProperty('--rx', (-y * max * 0.7).toFixed(2) + 'deg');
    el.style.setProperty('--gx', ((x + 1) / 2).toFixed(3));
    el.style.setProperty('--gy', ((y + 1) / 2).toFixed(3));
    onMove?.((x + 1) / 2, (y + 1) / 2);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return { stop };
}
