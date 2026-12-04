// Tela do quiz: pergunta, 4 opções, prêmio na hora.
import { sfxQuiz } from './sfx.js';
import { makeQuestion, answer, quizToday, QUIZ } from '../core/quiz.js';
import { ALBUMS } from '../core/albums.js';
import { showGallery } from './gallery.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export function showQuiz(ctx) {
  const ov = el('div', 'quiz'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Quiz');
  const head = el('div', 'quiz-h');
  const close = el('button', 'btn quiz-x', '✕'); close.setAttribute('aria-label', 'Fechar');
  const title = el('div'); title.append(el('h2', null, 'Quiz'), el('small'));
  const wallet = el('div', 'wallet'); wallet.append(el('i', 'coin'), el('b'));
  head.append(close, title, wallet);
  const body = el('div', 'quiz-b');
  ov.append(head, body);
  document.body.appendChild(ov);

  const status = () => {
    const t = quizToday(ctx.state, ctx.now());
    const full = Math.max(0, QUIZ.fullPerDay - t.correct);
    title.querySelector('small').textContent = full ? `Hoje: ${t.correct} acertos · faltam ${full} valendo ${QUIZ.reward}` : `Hoje: ${t.correct} acertos · agora vale ${QUIZ.after} moeda`;
    wallet.querySelector('b').textContent = (ctx.state.coins || 0).toLocaleString('pt-BR');
  };

  const recent = [];
  const ask = () => {
    status();
    body.innerHTML = '';
    const q = makeQuestion(ctx.state, ALBUMS, ctx.rng, recent);
    if (q) recent.push(q.card.id);
    if (!q) { body.appendChild(el('p', 'mut', 'Junte pelo menos 4 cartas para liberar o quiz.')); return; }
    if (q.photo) { const f = el('div', 'quiz-photo'); const img = el('img'); img.alt = ''; img.src = q.card.img; if (q.card.fit === 'contain') img.style.objectFit = 'contain'; f.appendChild(img); body.appendChild(f); }
    body.appendChild(el('p', 'quiz-q', q.text));
    const opts = el('div', 'quiz-o');
    const btns = q.options.map((o, i) => {
      const b = el('button', 'btn quiz-opt', o);
      b.addEventListener('click', () => {
        const r = answer(ctx.state, q, i, ctx.now());
        ctx.set(r.state);
        btns.forEach((x, k) => { x.disabled = true; if (k === q.right) x.classList.add('right'); });
        if (!r.correct) b.classList.add('wrong');
        if (navigator.vibrate) navigator.vibrate(r.correct ? 20 : [40, 40, 40]);
        sfxQuiz(r.correct);
        status();
        const res = el('div', 'quiz-r' + (r.correct ? ' ok' : ''));
        res.appendChild(el('b', null, r.correct ? `Acertou! +${r.prize} moeda${r.prize > 1 ? 's' : ''}` : `Era: ${q.options[q.right]}`));
        const row = el('div', 'row');
        const see = el('button', 'btn', 'Ver carta');
        see.addEventListener('click', () => showGallery([q.card], q.card.id, ctx));
        const nx = el('button', 'btn primary', 'Próxima');
        nx.addEventListener('click', ask);
        row.append(see, nx); res.appendChild(row);
        body.appendChild(res);
        nx.focus({ preventScroll: true });
      });
      opts.appendChild(b); return b;
    });
    body.appendChild(opts);
  };
  close.addEventListener('click', () => { ov.remove(); ctx.set(ctx.state); });
  ask();
}
