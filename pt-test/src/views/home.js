import { WRITTEN_UNITS } from '../data/catalog.js';
import { calcDDay, switchTab } from '../header.js';
import { render } from '../router.js';
import { getCurrentGroups, getCurrentQuestions, state } from '../state.js';
import { $, esc } from '../utils/dom.js';

export function renderHome(root) {
  const qs = getCurrentQuestions();
  const groups = getCurrentGroups();
  const wrongOrUnknown = qs.filter(q => state.progress[q.id] === 'X' || state.progress[q.id] === 'M').length;
  const theoryMemorized = state.theory.filter(t => state.theoryDone[t.id]).length;
  const dText = calcDDay() || '미설정';

  root.innerHTML = `
    <div class="space-y-6">
      <!-- Welcome Banner -->
      <section class="study-card p-5 sm:p-7 bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-0 shadow-lg shadow-blue-600/15">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1.5">
            <div class="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold">
              <span>${state.mode === 'written' ? '실기 필답형 모드 (서술형)' : '필기 모드 (4지선다 자동 채점)'}</span>
              <span>•</span>
              <span>기출 정리 250 · 예상문제 50</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">오늘도 한 문제씩 꾸준히!</h2>
            <p class="text-sm text-blue-100">문제를 풀고, 스스로 O · X · 모름을 기록해 오답 노트에서 완벽하게 정리하세요.</p>
          </div>
          <button id="homeDDayCard" class="px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur border border-white/25 text-center transition min-w-[120px]">
            <div class="text-[11px] text-blue-100 font-medium">${esc(state.dDayLabel)}</div>
            <div class="text-2xl font-mono font-extrabold tracking-tight">${esc(dText)}</div>
            <div class="text-[10px] text-blue-200 mt-0.5">클릭하여 수정</div>
          </button>
        </div>
        <div class="mt-5 flex flex-wrap gap-2">
          <button id="qaReview" class="px-4 py-2 rounded-xl text-xs font-bold bg-white text-blue-700 hover:bg-blue-50 shadow-sm transition">
            오답 노트 (${wrongOrUnknown})
          </button>
          <button id="qaQuiz" class="px-4 py-2 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition">
            랜덤 퀴즈 시작
          </button>
          <button id="qaTheory" class="px-4 py-2 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition">
            이론 카드 (${theoryMemorized}/${state.theory.length})
          </button>
        </div>
      </section>

      <!-- Part / Unit Progress Grid -->
      <section>
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 class="text-base sm:text-lg font-extrabold">
            ${state.mode === 'written'
              ? (state.homeViewBy === 'unit' ? '실기 필답형 5대 단원별 진도' : '실기 필답형 파트별 진도')
              : '필기 4과목별 진도'}
          </h3>
          ${state.mode === 'written' ? `
            <div class="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">
              <button id="homeViewPartBtn" class="px-2.5 py-1 rounded-lg transition ${state.homeViewBy === 'part' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'}">파트별</button>
              <button id="homeViewUnitBtn" class="px-2.5 py-1 rounded-lg transition ${state.homeViewBy === 'unit' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'}">단원별</button>
            </div>
          ` : `<span class="text-xs text-slate-500 dark:text-slate-400">카드를 클릭하면 해당 과목 문제로 이동합니다</span>`}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${state.mode === 'written' && state.homeViewBy === 'unit'
            ? WRITTEN_UNITS.map(u => {
                const uQs = qs.filter(q => Number(q.unit) === u.unit);
                const uTotal = uQs.length;
                const uSolved = uQs.filter(q => state.progress[q.id]).length;
                const uCorrect = uQs.filter(q => state.progress[q.id] === 'O').length;
                const pct = uTotal ? Math.round((uSolved / uTotal) * 100) : 0;
                return `
                  <button class="unit-jump study-card p-4 sm:p-5 text-left hover:border-blue-500 hover:-translate-y-0.5 transition flex flex-col justify-between gap-3" data-unit="${u.unit}">
                    <div>
                      <div class="flex items-start justify-between gap-2">
                        <h4 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 leading-snug">${esc(u.name)}</h4>
                        <span class="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">${uTotal}문항</span>
                      </div>
                      <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">${esc(u.subtopics)}</p>
                    </div>
                    <div>
                      <div class="flex items-center justify-between text-xs font-mono font-semibold mb-1.5">
                        <span class="text-slate-600 dark:text-slate-300">진도 ${uSolved}/${uTotal} (${pct}%)</span>
                        <span class="text-emerald-600 dark:text-emerald-400">정답 ${uCorrect}</span>
                      </div>
                      <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div class="h-full bg-blue-600 rounded-full transition-all duration-300" style="width:${pct}%"></div>
                      </div>
                    </div>
                  </button>
                `;
              }).join('')
            : groups.map(g => {
                const pQs = qs.filter(q => q.part === g.name);
                const pTotal = pQs.length;
                const pSolved = pQs.filter(q => state.progress[q.id]).length;
                const pCorrect = pQs.filter(q => state.progress[q.id] === 'O').length;
                const pct = pTotal ? Math.round((pSolved / pTotal) * 100) : 0;
                return `
                  <button class="part-jump study-card p-4 sm:p-5 text-left hover:border-blue-500 hover:-translate-y-0.5 transition flex flex-col justify-between gap-3" data-part="${esc(g.name)}">
                    <div>
                      <div class="flex items-start justify-between gap-2">
                        <h4 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-slate-100 leading-snug">${esc(g.name)}</h4>
                        <span class="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">${pTotal}문항</span>
                      </div>
                      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">${esc(g.desc)}</p>
                    </div>
                    <div>
                      <div class="flex items-center justify-between text-xs font-mono font-semibold mb-1.5">
                        <span class="text-slate-600 dark:text-slate-300">진도 ${pSolved}/${pTotal} (${pct}%)</span>
                        <span class="text-emerald-600 dark:text-emerald-400">정답 ${pCorrect}</span>
                      </div>
                      <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div class="h-full bg-blue-600 rounded-full transition-all duration-300" style="width:${pct}%"></div>
                      </div>
                    </div>
                  </button>
                `;
              }).join('')
          }
        </div>
      </section>
    </div>
  `;

  $('homeDDayCard').onclick = () => $('dDayBtn').click();
  if ($('qaReview')) $('qaReview').onclick = () => switchTab('review');
  if ($('qaQuiz')) $('qaQuiz').onclick = () => switchTab('quiz');
  if ($('qaTheory')) $('qaTheory').onclick = () => switchTab('theory');
  if ($('homeViewPartBtn')) $('homeViewPartBtn').onclick = () => { state.homeViewBy = 'part'; render(); };
  if ($('homeViewUnitBtn')) $('homeViewUnitBtn').onclick = () => { state.homeViewBy = 'unit'; render(); };
  document.querySelectorAll('.part-jump').forEach(btn => {
    btn.onclick = () => {
      state.qFilter.viewBy = 'part';
      state.qFilter.part = btn.dataset.part;
      state.qFilter.unit = 'ALL';
      switchTab('questions');
    };
  });
  document.querySelectorAll('.unit-jump').forEach(btn => {
    btn.onclick = () => {
      state.qFilter.viewBy = 'unit';
      state.qFilter.unit = btn.dataset.unit;
      state.qFilter.part = 'ALL';
      switchTab('questions');
    };
  });
}
