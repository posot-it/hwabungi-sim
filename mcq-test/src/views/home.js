import { THEORY_URL } from '../config.js';
import { ALL_QUESTIONS, SUBJECTS } from '../data/subjects/index.js';
import { state } from '../state.js';
import { esc } from '../utils/dom.js';

export function renderHome(root) {
  const solved = ALL_QUESTIONS.filter(q => state.rec[q.id]).length;
  const wrong = ALL_QUESTIONS.filter(q => state.rec[q.id] && !state.rec[q.id].ok).length;
  const last = state.history[state.history.length - 1];
  const examLabel = state.exam && !state.exam.submittedAt ? '모의고사 이어 풀기' : '모의고사 80문항';

  root.innerHTML = `
    <div class="space-y-6">
      <section class="study-card p-5 sm:p-7 bg-gradient-to-br from-violet-600 to-indigo-700 text-white border-0 shadow-lg shadow-violet-600/15">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold">
            <span>${SUBJECTS.length}과목 · 문제 ${ALL_QUESTIONS.length}개 · 푼 문제 ${solved}개</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">필기는 많이 풀어 보는 게 답이에요</h2>
          <p class="text-sm text-violet-50">이론노트로 개념을 잡고, 과목별로 한 문제씩 풀며 해설을 확인한 뒤, 모의고사로 실전 감각을 잡아요.</p>
        </div>
        <div class="mt-5 flex flex-wrap gap-2">
          <a href="#/exam" class="px-4 py-2 rounded-xl text-xs font-bold bg-white text-violet-700 hover:bg-violet-50 shadow-sm transition">${examLabel}</a>
          <a href="#/wrong" class="px-4 py-2 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition">오답노트 (${wrong})</a>
          <a href="#/notes" class="px-4 py-2 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition">이론노트</a>
          <a href="${THEORY_URL}" class="px-4 py-2 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition">실기 이론 ↗</a>
        </div>
        ${last ? `<p class="mt-3 text-xs text-violet-100">지난 모의고사: 평균 ${last.avg}점 (${last.pass ? '합격' : '불합격'})</p>` : ''}
      </section>

      <section>
        <h3 class="text-base sm:text-lg font-extrabold mb-3">과목별 풀기</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${SUBJECTS.map(s => {
            const recs = s.questions.map(q => state.rec[q.id]).filter(Boolean);
            const right = recs.filter(r => r.ok).length;
            const pct = Math.round((recs.length / s.questions.length) * 100);
            return `
              <a href="#/subject/${s.no}" class="study-card p-4 block hover:border-violet-400 transition">
                <div class="flex items-center justify-between gap-2">
                  <h4 class="font-extrabold"><span class="text-violet-600">${s.no}과목</span> ${esc(s.name)}</h4>
                  <span class="text-[11px] font-mono font-bold text-slate-400 shrink-0">${s.questions.length}문항</span>
                </div>
                <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${esc(s.desc)}</p>
                <div class="mt-3 flex items-center gap-2">
                  <div class="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div class="h-full bg-violet-500" style="width:${pct}%"></div>
                  </div>
                  <span class="text-[11px] font-mono font-bold text-slate-500">푼 ${recs.length} · 맞힌 ${right}</span>
                </div>
              </a>`;
          }).join('')}
        </div>
      </section>
    </div>`;
}
