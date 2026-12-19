import { render } from '../router.js';
import { getCurrentQuestions, state } from '../state.js';
import { esc } from '../utils/dom.js';
import { formatRich } from '../utils/format.js';
import { renderSolverView, statusBadge } from './questions.js';

export function renderReview(root) {
  const revList = getCurrentQuestions().filter(q => state.progress[q.id] === 'X' || state.progress[q.id] === 'M');
  if (state.activeQId && state.activeQOrigin === 'review') {
    renderSolverView(root, revList);
    return;
  }

  root.innerHTML = `
    <div class="space-y-5">
      <div>
        <h2 class="text-xl sm:text-2xl font-extrabold">오답 노트</h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">현재 모드에서 X 또는 모름으로 표시한 문항 (${revList.length}개)</p>
      </div>

      <div class="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm font-medium text-amber-900 dark:text-amber-200">
        💡 오답 노트에서 문제를 다시 풀고 <strong>O (맞혔어요)</strong>를 누르면 목록에서 자동으로 졸업(제거)됩니다.
      </div>

      ${revList.length === 0
        ? `
          <div class="study-card p-12 text-center space-y-2">
            <div class="text-4xl">🎉</div>
            <div class="text-lg font-extrabold">오답 노트가 모두 비었어요!</div>
            <p class="text-xs text-slate-500 dark:text-slate-400">틀리거나 헷갈린 문항이 없습니다. 새로운 문제를 풀어보세요.</p>
          </div>
        `
        : `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            ${revList.map(q => `
              <button class="rev-open-btn study-card p-4 text-left hover:border-rose-400 transition flex flex-col justify-between gap-2.5" data-qid="${esc(q.id)}">
                <div class="flex items-center justify-between gap-2 w-full">
                  <div class="flex items-center gap-1.5">
                    <span class="font-mono text-xs font-extrabold text-rose-600 dark:text-rose-400">${esc(q.id)}</span>
                    <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800">${esc(q.part)}</span>
                  </div>
                  ${statusBadge(state.progress[q.id])}
                </div>
                <p class="text-sm font-medium line-clamp-2 leading-relaxed">${formatRich(q.question)}</p>
              </button>
            `).join('')}
          </div>
        `
      }
    </div>
  `;

  document.querySelectorAll('.rev-open-btn').forEach(b => {
    b.onclick = () => {
      state.activeQId = b.dataset.qid;
      state.activeQOrigin = 'review';
      state.answerRevealed = false;
      state.mcqPicked = null;
      render();
    };
  });
}
