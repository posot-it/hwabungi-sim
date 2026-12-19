import { WRITTEN_UNITS } from '../data/catalog.js';
import { switchTab } from '../header.js';
import { render } from '../router.js';
import { bindSpectrumTooltips, spectrumFor, stripSpectrumText } from '../spectrum.js';
import { getCurrentGroups, getCurrentQuestions, persist, state } from '../state.js';
import { $, esc, showToast } from '../utils/dom.js';
import { formatRich } from '../utils/format.js';
import { levelBadge } from './questions.js';

function fmtTimer(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function renderQuiz(root) {
  const groups = getCurrentGroups();
  if (!state.quiz.partsSelected.length) {
    state.quiz.partsSelected = groups.map(g => g.name);
  }
  if (!state.quiz.unitsSelected.length) {
    state.quiz.unitsSelected = WRITTEN_UNITS.map(u => u.unit);
  }

  // Quiz Finish Summary
  if (state.quiz.finished) {
    const items = state.quiz.items;
    const right = items.filter(q => state.quiz.answers[q.id] === 'O').length;
    const wrong = items.length - right;
    const score = items.length ? Math.round((right / items.length) * 100) : 0;

    root.innerHTML = `
      <div class="max-w-xl mx-auto study-card p-6 sm:p-8 text-center space-y-5">
        <div class="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">QUIZ COMPLETE</div>
        <h2 class="text-2xl sm:text-3xl font-extrabold">퀴즈 결과: ${score}점</h2>
        <div class="grid grid-cols-3 gap-3 text-center">
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
            <div class="text-xs text-slate-500">총 문항</div>
            <div class="text-lg font-mono font-extrabold">${items.length}</div>
          </div>
          <div class="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
            <div class="text-xs text-emerald-600">정답 (O)</div>
            <div class="text-lg font-mono font-extrabold text-emerald-600">${right}</div>
          </div>
          <div class="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40">
            <div class="text-xs text-rose-600">오답·모름</div>
            <div class="text-lg font-mono font-extrabold text-rose-600">${wrong}</div>
          </div>
        </div>
        <div class="flex flex-wrap justify-center gap-2.5 pt-2">
          <button id="quizGoReviewBtn" class="px-5 py-2.5 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white">오답 노트에서 복습하기</button>
          <button id="quizRestartBtn" class="px-5 py-2.5 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">새 퀴즈 설정</button>
        </div>
      </div>
    `;
    $('quizGoReviewBtn').onclick = () => switchTab('review');
    $('quizRestartBtn').onclick = () => { state.quiz.finished = false; state.quiz.active = false; render(); };
    return;
  }

  // Active Quiz View
  if (state.quiz.active) {
    const q = state.quiz.items[state.quiz.idx];
    const curAns = state.quiz.answers[q.id];
    const pct = Math.round(((state.quiz.idx + 1) / state.quiz.items.length) * 100);
    const isMcq = q.type === 'mcq';

    root.innerHTML = `
      <div class="max-w-3xl mx-auto space-y-4">
        <div class="study-card p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 flex-1 min-w-[200px]">
            <span class="font-mono text-xs font-extrabold text-blue-600 dark:text-blue-400 whitespace-nowrap">${state.quiz.idx + 1} / ${state.quiz.items.length}</span>
            <div class="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div class="h-full bg-blue-600 transition-all" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            ${state.quiz.useTimer ? `<span id="quizTimerBadge" class="px-2.5 py-1 rounded-lg bg-slate-900 text-emerald-400 font-mono text-xs font-bold">${fmtTimer(state.quiz.timerSec)}</span>` : ''}
            <button id="quizFinishBtn" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white">제출 · 종료</button>
          </div>
        </div>

        <article class="study-card p-5 sm:p-7 space-y-5">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2.5 py-0.5 rounded-lg font-mono text-xs font-extrabold bg-blue-600 text-white">${esc(q.id)}</span>
            <span class="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800">${esc(q.part)}</span>
            ${levelBadge(q.level)}
          </div>
          <div class="text-sm leading-relaxed">${formatRich(stripSpectrumText(q))}</div>
          ${spectrumFor(q, 'quiz')}

          ${isMcq ? `
            <div class="space-y-2.5">
              ${(q.choices || []).map((c, i) => `
                <button class="q-mcq-btn w-full p-3.5 rounded-xl border-2 text-left text-sm flex items-start gap-3 transition ${state.mcqPicked !== null ? (i === q.answerIndex ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 font-bold' : (i === state.mcqPicked ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40' : 'border-slate-200 dark:border-slate-700')) : 'border-slate-200 dark:border-slate-700 hover:border-blue-500'}" data-idx="${i}">
                  <span class="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 text-xs font-mono font-bold flex items-center justify-center shrink-0">${i + 1}</span>
                  <span>${formatRich(c)}</span>
                </button>
              `).join('')}
            </div>
          ` : `
            <button id="qRevealBtn" class="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white">${state.answerRevealed ? '정답 숨기기' : '정답 보기'}</button>
            ${state.answerRevealed ? `
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                <div class="font-bold text-sm">${formatRich(q.answer)}</div>
                <div class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${q.explanation && q.explanation.trim() ? formatRich(q.explanation) : '<span class="italic text-slate-400">해설 없음</span>'}</div>
              </div>
            ` : ''}
            <div class="grid grid-cols-3 gap-2">
              <button class="q-grade-btn py-2.5 rounded-xl text-xs font-bold border-2 ${curAns === 'O' ? 'bg-emerald-500 text-white border-emerald-500' : 'border-emerald-300 text-emerald-700 dark:text-emerald-300'}" data-g="O">O 맞힘</button>
              <button class="q-grade-btn py-2.5 rounded-xl text-xs font-bold border-2 ${curAns === 'X' ? 'bg-rose-500 text-white border-rose-500' : 'border-rose-300 text-rose-700 dark:text-rose-300'}" data-g="X">X 틀림</button>
              <button class="q-grade-btn py-2.5 rounded-xl text-xs font-bold border-2 ${curAns === 'M' ? 'bg-amber-500 text-white border-amber-500' : 'border-amber-300 text-amber-700 dark:text-amber-300'}" data-g="M">모름</button>
            </div>
          `}
        </article>

        <div class="flex justify-between">
          <button id="qPrev" class="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 disabled:opacity-40" ${state.quiz.idx <= 0 ? 'disabled' : ''}>← 이전</button>
          <button id="qNext" class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-blue-600 text-white">${state.quiz.idx >= state.quiz.items.length - 1 ? '결과 보기' : '다음 →'}</button>
        </div>
      </div>
    `;

    if ($('qRevealBtn')) $('qRevealBtn').onclick = () => { state.answerRevealed = !state.answerRevealed; render(); };
    bindSpectrumTooltips(root);
    document.querySelectorAll('.q-grade-btn').forEach(b => {
      b.onclick = () => {
        state.quiz.answers[q.id] = b.dataset.g;
        state.progress[q.id] = b.dataset.g;
        persist();
        render();
      };
    });
    document.querySelectorAll('.q-mcq-btn').forEach(b => {
      b.onclick = () => {
        const pick = +b.dataset.idx;
        state.mcqPicked = pick;
        const ok = pick === q.answerIndex;
        state.quiz.answers[q.id] = ok ? 'O' : 'X';
        state.progress[q.id] = ok ? 'O' : 'X';
        persist();
        render();
      };
    });
    if ($('qPrev') && state.quiz.idx > 0) $('qPrev').onclick = () => { state.quiz.idx--; state.answerRevealed = false; state.mcqPicked = null; render(); };
    $('qNext').onclick = () => {
      if (state.quiz.idx >= state.quiz.items.length - 1) finishQuiz();
      else { state.quiz.idx++; state.answerRevealed = false; state.mcqPicked = null; render(); }
    };
    $('quizFinishBtn').onclick = finishQuiz;
    return;
  }

  // Quiz Setup Panel
  const quizByUnit = state.mode === 'written' && state.quiz.filterBy === 'unit';
  root.innerHTML = `
    <div class="max-w-2xl mx-auto study-card p-5 sm:p-7 space-y-5">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 class="text-xl sm:text-2xl font-extrabold">랜덤 퀴즈 설정</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">원하는 범위와 문항 수를 선택해 실전처럼 섞어서 풀어보세요.</p>
        </div>
        ${state.mode === 'written' ? `
          <div class="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">
            <button id="quizByPartBtn" class="px-2.5 py-1 rounded-lg transition ${!quizByUnit ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'}">파트별</button>
            <button id="quizByUnitBtn" class="px-2.5 py-1 rounded-lg transition ${quizByUnit ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'}">단원별</button>
          </div>
        ` : ''}
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-bold text-slate-600 dark:text-slate-300">${quizByUnit ? '출제 단원 선택 (1~5단원)' : (state.mode === 'written' ? '출제 파트 선택' : '출제 과목 선택')}</span>
          <button id="quizSelAllBtn" class="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline">전체 선택/해제</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${quizByUnit
            ? WRITTEN_UNITS.map(u => {
                const checked = state.quiz.unitsSelected.includes(u.unit);
                return `
                  <label class="flex items-center justify-between gap-2 p-3 rounded-xl border cursor-pointer transition ${checked ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-700'}">
                    <span class="flex items-center gap-2">
                      <input type="checkbox" class="quiz-unit-chk rounded text-blue-600" value="${u.unit}" ${checked ? 'checked' : ''}>
                      <span class="text-xs sm:text-sm font-bold">${esc(u.name)}</span>
                    </span>
                  </label>
                `;
              }).join('')
            : groups.map(g => {
                const checked = state.quiz.partsSelected.includes(g.name);
                return `
                  <label class="flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition ${checked ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-700'}">
                    <input type="checkbox" class="quiz-part-chk rounded text-blue-600" value="${esc(g.name)}" ${checked ? 'checked' : ''}>
                    <span class="text-xs sm:text-sm font-bold">${esc(g.name)}</span>
                  </label>
                `;
              }).join('')
          }
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold text-slate-600 dark:text-slate-300">문항 수</span>
            <span class="text-[11px] font-semibold text-blue-600 dark:text-blue-400">실제 시험은 15~20문항 출제</span>
          </div>
          <div class="flex gap-2">
            ${[10, 15, 20].map(n => `
              <button class="quiz-cnt-btn flex-1 py-2 rounded-xl text-xs font-bold border transition ${state.quiz.count === n ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 dark:border-slate-600'}" data-n="${n}">${n}문항</button>
            `).join('')}
          </div>
        </div>
        <div>
          <span class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">실전 시험 타이머</span>
          <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-300 dark:border-slate-600 cursor-pointer">
            <input id="quizTimerChk" type="checkbox" class="rounded text-blue-600" ${state.quiz.useTimer ? 'checked' : ''}>
            <span class="text-xs font-bold">2시간(120:00) 카운트다운 켜기</span>
          </label>
        </div>
      </div>

      <button id="startQuizBtn" class="w-full py-3 rounded-xl text-sm font-extrabold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition">
        퀴즈 시작하기
      </button>
    </div>
  `;

  if ($('quizByPartBtn')) $('quizByPartBtn').onclick = () => { state.quiz.filterBy = 'part'; render(); };
  if ($('quizByUnitBtn')) $('quizByUnitBtn').onclick = () => { state.quiz.filterBy = 'unit'; render(); };
  document.querySelectorAll('.quiz-part-chk').forEach(chk => {
    chk.onchange = () => {
      const val = chk.value;
      if (chk.checked && !state.quiz.partsSelected.includes(val)) state.quiz.partsSelected.push(val);
      if (!chk.checked) state.quiz.partsSelected = state.quiz.partsSelected.filter(x => x !== val);
    };
  });
  document.querySelectorAll('.quiz-unit-chk').forEach(chk => {
    chk.onchange = () => {
      const val = Number(chk.value);
      if (chk.checked && !state.quiz.unitsSelected.includes(val)) state.quiz.unitsSelected.push(val);
      if (!chk.checked) state.quiz.unitsSelected = state.quiz.unitsSelected.filter(x => x !== val);
    };
  });
  $('quizSelAllBtn').onclick = () => {
    if (quizByUnit) {
      const all = WRITTEN_UNITS.map(u => u.unit);
      state.quiz.unitsSelected = state.quiz.unitsSelected.length === all.length ? [] : all;
    } else {
      const all = groups.map(g => g.name);
      state.quiz.partsSelected = state.quiz.partsSelected.length === all.length ? [] : all;
    }
    render();
  };
  document.querySelectorAll('.quiz-cnt-btn').forEach(b => {
    b.onclick = () => { state.quiz.count = +b.dataset.n; render(); };
  });
  $('quizTimerChk').onchange = e => { state.quiz.useTimer = e.target.checked; };
  $('startQuizBtn').onclick = () => {
    const pool = quizByUnit
      ? getCurrentQuestions().filter(q => state.quiz.unitsSelected.includes(Number(q.unit)))
      : getCurrentQuestions().filter(q => state.quiz.partsSelected.includes(q.part));
    if (!pool.length) { showToast(quizByUnit ? '최소 1개 이상의 단원을 선택하세요.' : '최소 1개 이상의 파트를 선택하세요.'); return; }
    const arr = pool.slice(); for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } const shuffled = arr.slice(0, state.quiz.count);
    clearInterval(state.quiz.intervalId);
    state.quiz.items = shuffled;
    state.quiz.idx = 0;
    state.quiz.answers = {};
    state.quiz.active = true;
    state.quiz.finished = false;
    state.quiz.timerSec = 7200;
    state.answerRevealed = false;
    state.mcqPicked = null;
    if (state.quiz.useTimer) {
      state.quiz.intervalId = setInterval(() => {
        state.quiz.timerSec = Math.max(0, state.quiz.timerSec - 1);
        const badge = $('quizTimerBadge');
        if (badge) badge.textContent = fmtTimer(state.quiz.timerSec);
        if (state.quiz.timerSec <= 0) finishQuiz();
      }, 1000);
    }
    render();
  };
}

function finishQuiz() {
  clearInterval(state.quiz.intervalId);
  state.quiz.intervalId = null;
  state.quiz.active = false;
  state.quiz.finished = true;
  render();
}
