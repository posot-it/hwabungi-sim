import { record, state } from '../state.js';
import { esc } from '../utils/dom.js';
import { formatRich } from '../utils/format.js';
import { choicesHtml, explanationHtml, topicBadge } from './question.js';

// 한 문제씩 푸는 화면 (과목별 풀기, 오답노트가 함께 씀)
export function renderQuiz(root, { key, title, subtitle, questions, rerender, empty }) {
  if (!questions.length) {
    root.innerHTML = `<div class="space-y-4">${headHtml(title, subtitle)}${empty}</div>`;
    return;
  }
  let idx = Math.min(state.pos[key] || 0, questions.length - 1);
  const q = questions[idx];
  const picked = state.picked[q.id] ?? null;
  const answered = picked !== null;

  const chip = (item, i) => {
    const r = state.rec[item.id];
    const cur = i === idx ? 'ring-2 ring-violet-500 ring-offset-1 dark:ring-offset-slate-900' : '';
    const color = !r ? 'bg-slate-100 dark:bg-slate-800 text-slate-500' : r.ok ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300' : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300';
    return `<button type="button" class="jump-btn w-8 h-8 rounded-lg text-xs font-mono font-bold ${color} ${cur}" data-i="${i}" aria-label="${i + 1}번 문항">${i + 1}</button>`;
  };

  root.innerHTML = `
    <div class="space-y-4">
      ${headHtml(title, subtitle)}
      <div class="flex flex-wrap gap-1.5" aria-label="문항 번호">${questions.map(chip).join('')}</div>
      <article class="study-card p-5 sm:p-6">
        <div class="flex flex-wrap items-center gap-2 mb-3">
          <span class="text-xs font-mono font-bold text-violet-600">${idx + 1} / ${questions.length}</span>
          ${topicBadge(q)}
          ${state.rec[q.id]?.wrongs ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">틀린 횟수 ${state.rec[q.id].wrongs}</span>` : ''}
        </div>
        <div class="text-[15px] font-semibold leading-relaxed mb-4">${formatRich(q.q)}</div>
        ${choicesHtml(q, { picked, reveal: answered })}
        ${answered ? explanationHtml(q, picked) : ''}
        <div class="mt-5 flex items-center justify-between gap-2">
          <button type="button" id="prevBtn" class="px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 disabled:opacity-40" ${idx === 0 ? 'disabled' : ''}>← 이전</button>
          ${answered ? '<button type="button" id="retryBtn" class="px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-violet-600">다시 풀기</button>' : ''}
          <button type="button" id="nextBtn" class="px-4 py-2 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-40" ${idx === questions.length - 1 ? 'disabled' : ''}>다음 →</button>
        </div>
      </article>
    </div>`;

  const go = i => { state.pos[key] = i; rerender(); };
  root.querySelectorAll('.choice-btn').forEach(btn => btn.addEventListener('click', () => {
    const i = Number(btn.dataset.idx);
    state.picked[q.id] = i;
    record(q.id, i === q.answer);
    rerender();
  }));
  root.querySelectorAll('.jump-btn').forEach(btn => btn.addEventListener('click', () => go(Number(btn.dataset.i))));
  root.querySelector('#prevBtn').addEventListener('click', () => go(idx - 1));
  root.querySelector('#nextBtn').addEventListener('click', () => go(idx + 1));
  root.querySelector('#retryBtn')?.addEventListener('click', () => { delete state.picked[q.id]; rerender(); });
}

function headHtml(title, subtitle) {
  return `
    <div>
      <a href="#/" class="text-xs font-bold text-slate-500 hover:text-violet-600">← 홈</a>
      <h2 class="mt-1 text-xl sm:text-2xl font-extrabold">${esc(title)}</h2>
      ${subtitle ? `<p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">${esc(subtitle)}</p>` : ''}
    </div>`;
}
