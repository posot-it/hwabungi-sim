import { THEORY_URL } from '../config.js';
import { WRITTEN_UNITS } from '../data/catalog.js';
import { render } from '../router.js';
import { bindSpectrumTooltips, spectrumFor, stripSpectrumText } from '../spectrum.js';
import { getCurrentGroups, getCurrentQuestions, persist, state } from '../state.js';
import { $, esc, showToast } from '../utils/dom.js';
import { formatRich, renderMath } from '../utils/format.js';

export function statusBadge(st) {
  if (st === 'O') return `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">O 맞힘</span>`;
  if (st === 'X') return `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">X 틀림</span>`;
  if (st === 'M') return `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">모름</span>`;
  return `<span class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">미풀이</span>`;
}

export function levelBadge(lv) {
  if (lv === '상') return `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800">상</span>`;
  if (lv === '중') return `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800">중</span>`;
  return `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">하</span>`;
}

function getFilteredQuestions() {
  const qs = getCurrentQuestions();
  const f = state.qFilter;
  return qs.filter(q => {
    if (state.mode === 'written' && f.viewBy === 'unit') {
      if (f.unit !== 'ALL' && String(q.unit) !== String(f.unit)) return false;
    } else {
      if (f.part !== 'ALL' && q.part !== f.part) return false;
    }
    if (f.level !== 'ALL' && q.level !== f.level) return false;
    if (f.source !== 'ALL' && (q.source || '기출') !== f.source) return false;
    if (f.keyword !== 'ALL' && !(q.keywords || []).includes(f.keyword)) return false;
    if (f.status === 'UNSOLVED' && state.progress[q.id]) return false;
    if (['O', 'X', 'M'].includes(f.status) && state.progress[q.id] !== f.status) return false;
    if (f.search.trim()) {
      const s = f.search.toLowerCase();
      if (!(q.id + ' ' + q.question + ' ' + q.part + ' ' + (q.subtopic || '') + ' ' + (q.keywords || []).join(' ')).toLowerCase().includes(s)) return false;
    }
    return true;
  });
}

export function renderQuestions(root) {
  if (state.activeQId) {
    const list = state.activeQOrigin === 'review'
      ? getCurrentQuestions().filter(q => state.progress[q.id] === 'X' || state.progress[q.id] === 'M')
      : getFilteredQuestions();
    renderSolverView(root, list);
    return;
  }

  const qs = getCurrentQuestions();
  const groups = getCurrentGroups();
  const kwBase = qs.filter(q => (state.mode === 'written' && state.qFilter.viewBy === 'unit') ? (state.qFilter.unit === 'ALL' || String(q.unit) === String(state.qFilter.unit)) : (state.qFilter.part === 'ALL' || q.part === state.qFilter.part));
  const kwCount = {}; kwBase.forEach(q => (q.keywords || []).forEach(k => { kwCount[k] = (kwCount[k] || 0) + 1; }));
  const allKeywords = ['ALL', ...Object.keys(kwCount).sort((a, b) => kwCount[b] - kwCount[a]).slice(0, 16)];
  if (state.qFilter.keyword !== 'ALL' && !allKeywords.includes(state.qFilter.keyword)) allKeywords.push(state.qFilter.keyword);
  const filtered = getFilteredQuestions();
  const isUnitView = state.mode === 'written' && state.qFilter.viewBy === 'unit';

  root.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-xl sm:text-2xl font-extrabold">${state.mode === 'written' ? (isUnitView ? '단원별 기출 (실기 5대 단원)' : '파트별 기출 (필답형)') : '과목별 기출 (필기 객관식)'}</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">문항을 클릭하면 전용 풀이 화면이 열립니다. (${filtered.length} / ${qs.length}문항)</p>
        </div>
        ${state.mode === 'written' ? `
          <div class="inline-flex p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold">
            <button id="qViewPartBtn" class="px-3 py-1.5 rounded-[10px] transition ${!isUnitView ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'}">파트별 보기</button>
            <button id="qViewUnitBtn" class="px-3 py-1.5 rounded-[10px] transition ${isUnitView ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500'}">단원별 보기</button>
          </div>
        ` : ''}
      </div>

      ${isUnitView ? `
        <!-- Unit Chips with Weight Badges -->
        <div class="flex flex-wrap gap-2">
          <button class="unit-chip px-3 py-2 rounded-xl text-xs font-bold border transition ${state.qFilter.unit === 'ALL' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}" data-unit="ALL">
            전체 단원 (${qs.length})
          </button>
          ${WRITTEN_UNITS.map(u => {
            const cnt = qs.filter(q => Number(q.unit) === u.unit).length;
            const active = String(state.qFilter.unit) === String(u.unit);
            return `
              <button class="unit-chip px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${active ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-400'}" data-unit="${u.unit}">
                <span>${esc(u.name)} (${cnt})</span>
              </button>
            `;
          }).join('')}
        </div>
      ` : ''}

      <!-- Multi-filter Bar -->
      <div class="study-card p-4 space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          ${isUnitView ? `
            <select id="qfUnit" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="ALL">전체 단원 (1~5단원)</option>
              ${WRITTEN_UNITS.map(u => `<option value="${u.unit}" ${String(state.qFilter.unit) === String(u.unit) ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}
            </select>
          ` : `
            <select id="qfPart" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold">
              <option value="ALL">전체 ${state.mode === 'written' ? '파트' : '과목'}</option>
              ${groups.map(g => `<option value="${esc(g.name)}" ${state.qFilter.part === g.name ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}
            </select>
          `}
          <select id="qfLevel" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold">
            <option value="ALL">전체 난이도</option>
            <option value="상" ${state.qFilter.level === '상' ? 'selected' : ''}>상</option>
            <option value="중" ${state.qFilter.level === '중' ? 'selected' : ''}>중</option>
            <option value="하" ${state.qFilter.level === '하' ? 'selected' : ''}>하</option>
          </select>
          <select id="qfStatus" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold">
            <option value="ALL">전체 풀이 상태</option>
            <option value="UNSOLVED" ${state.qFilter.status === 'UNSOLVED' ? 'selected' : ''}>미풀이</option>
            <option value="O" ${state.qFilter.status === 'O' ? 'selected' : ''}>O (맞힘)</option>
            <option value="X" ${state.qFilter.status === 'X' ? 'selected' : ''}>X (틀림)</option>
            <option value="M" ${state.qFilter.status === 'M' ? 'selected' : ''}>모름</option>
          </select>
 ${state.mode === 'written' ? `<select id="qfSource" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold">
            <option value="ALL">기출 + 예상문제</option>
            <option value="기출" ${state.qFilter.source === '기출' ? 'selected' : ''}>기출 정리만</option>
            <option value="예상" ${state.qFilter.source === '예상' ? 'selected' : ''}>예상문제만</option>
          </select>` : ''}
          <form id="qfSearchForm" class="flex items-stretch gap-1" role="search">
            <input id="qfSearch" type="search" enterkeyhint="search" value="${esc(state.qFilter.search)}" placeholder="문제번호·세부단원·키워드 검색..." class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-medium">
            <button id="qfSearchBtn" type="submit" title="검색" aria-label="검색" class="px-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="M20 20l-3.5-3.5"/></svg>
            </button>
          </form>
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          ${allKeywords.map(k => `
            <button class="qf-kw-pill px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${state.qFilter.keyword === k ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}" data-kw="${esc(k)}">
              ${k === 'ALL' ? '전체 키워드' : '#' + esc(k)}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Question Cards -->
      ${filtered.length === 0
        ? `<div class="study-card p-10 text-center text-sm text-slate-400">필터 조건에 맞는 문항이 없습니다.</div>`
        : `<div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            ${filtered.map(q => `
              <button class="open-q study-card p-4 text-left hover:border-blue-500 hover:-translate-y-0.5 transition flex flex-col justify-between gap-2.5" data-qid="${esc(q.id)}">
                <div class="flex items-center justify-between gap-2 w-full">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="font-mono text-xs font-extrabold text-blue-600 dark:text-blue-400">${esc(q.id)}</span>${q.source === '예상' ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">예상</span>` : ''}
                    <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">${esc(q.part)}</span>
                    ${q.unit ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">${esc(q.unit)}단원</span>` : ''}
                    ${levelBadge(q.level)}
                  </div>
                  ${statusBadge(state.progress[q.id])}
                </div>
                <p class="text-sm font-medium text-slate-800 dark:text-slate-100 line-clamp-2 leading-relaxed">${formatRich(stripSpectrumText(q))}</p>
                <div class="flex items-center gap-1.5 flex-wrap">
                  ${q.subtopic ? `<span class="text-[11px] font-semibold text-blue-600/80 dark:text-blue-400/80">[${esc(q.subtopic)}]</span>` : ''}
                  ${(q.keywords || []).map(kw => `<span class="text-[11px] text-slate-500 dark:text-slate-400">#${esc(kw)}</span>`).join('')}
                </div>
              </button>
            `).join('')}
          </div>`
      }
    </div>
  `;

  if ($('qViewPartBtn')) $('qViewPartBtn').onclick = () => { state.qFilter.viewBy = 'part'; render(); };
  if ($('qViewUnitBtn')) $('qViewUnitBtn').onclick = () => { state.qFilter.viewBy = 'unit'; render(); };
  document.querySelectorAll('.unit-chip').forEach(b => {
    b.onclick = () => { state.qFilter.unit = b.dataset.unit; render(); };
  });
  if ($('qfPart')) $('qfPart').onchange = e => { state.qFilter.part = e.target.value; render(); };
  if ($('qfUnit')) $('qfUnit').onchange = e => { state.qFilter.unit = e.target.value; render(); };
  $('qfLevel').onchange = e => { state.qFilter.level = e.target.value; render(); };
  $('qfStatus').onchange = e => { state.qFilter.status = e.target.value; render(); };
  if ($('qfSource')) $('qfSource').onchange = e => { state.qFilter.source = e.target.value; render(); };
  /* 입력 중에는 다시 그리지 않고, 돋보기 버튼·Enter로만 검색을 적용한다 (입력칸 포커스 유지) */
  const applySearch = () => {
    const v = $('qfSearch').value.trim();
    if (v === state.qFilter.search) return;
    state.qFilter.search = v;
    renderQuestions(root); renderMath(root);
  };
  $('qfSearchForm').onsubmit = e => { e.preventDefault(); applySearch(); };
  /* 검색칸의 ✕(지우기) 버튼으로 비웠을 때는 바로 전체 목록으로 */
  $('qfSearch').addEventListener('search', () => { if (!$('qfSearch').value) applySearch(); });
  document.querySelectorAll('.qf-kw-pill').forEach(b => {
    b.onclick = () => { state.qFilter.keyword = b.dataset.kw; render(); };
  });
  document.querySelectorAll('.open-q').forEach(b => {
    b.onclick = () => {
      state.activeQId = b.dataset.qid;
      state.activeQOrigin = 'questions';
      state.answerRevealed = false;
      state.mcqPicked = null;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  });
}

/* ==================== Dedicated Question Solver View ==================== */
export function renderSolverView(root, list) {
  const q = getCurrentQuestions().find(x => x.id === state.activeQId) || list[0];
  if (!q) {
    state.activeQId = null;
    render();
    return;
  }
  const idx = list.findIndex(x => x.id === q.id);
  const curStatus = state.progress[q.id];
  const memoVal = state.memos[q.id] || '';
  const isMcq = q.type === 'mcq';

  root.innerHTML = `
    <div class="max-w-3xl mx-auto space-y-4">
      <div class="flex items-center justify-between gap-2">
        <button id="solverBackBtn" class="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5">
          ← ${state.activeQOrigin === 'review' ? '오답 노트로' : '목록으로'}
        </button>
        <span class="text-xs font-mono font-bold text-slate-500">${idx >= 0 ? `${idx + 1} / ${list.length}` : ''}</span>
      </div>

      <article class="study-card p-5 sm:p-7 space-y-5">
        <!-- Meta -->
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2.5 py-0.5 rounded-lg font-mono text-xs font-extrabold bg-blue-600 text-white">${esc(q.id)}</span>
            <span class="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">${esc(q.part)}</span>
            ${levelBadge(q.level)}${!isMcq && q.part ? `<a href="${THEORY_URL}#/part/${encodeURIComponent(q.part)}" class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-100">이론 보기 ↗</a>` : ''}${q.source === '예상' ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">예상</span>` : ''}
          </div>
          ${statusBadge(curStatus)}
        </div>

        <!-- Question -->
        <div class="text-sm leading-relaxed text-slate-900 dark:text-slate-100">
          ${formatRich(stripSpectrumText(q))}
        </div>
        ${spectrumFor(q, 'solver')}

        <div class="flex items-center gap-1.5 flex-wrap">
          ${(q.keywords || []).map(kw => `<span class="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">#${esc(kw)}</span>`).join('')}
        </div>

        <!-- Written Answer Memo -->
        <div>
          <label for="memoArea" class="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">내 답안 메모 (자동 저장)</label>
          <textarea id="memoArea" rows="3" placeholder="풀이 과정이나 핵심 답안을 자유롭게 적어 보세요..." class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">${esc(memoVal)}</textarea>
        </div>

        ${isMcq ? `
          <!-- 4-Choice MCQ Auto-grading -->
          <div class="space-y-2.5">
            ${(q.choices || []).map((c, i) => {
              let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-blue-500';
              if (state.mcqPicked !== null) {
                if (i === q.answerIndex) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-bold';
                else if (i === state.mcqPicked && i !== q.answerIndex) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
              }
              return `
                <button class="mcq-choice w-full p-3.5 rounded-xl border-2 text-left text-sm flex items-start gap-3 transition ${cls}" data-idx="${i}">
                  <span class="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 text-xs font-mono font-bold flex items-center justify-center shrink-0">${i + 1}</span>
                  <span class="leading-relaxed">${formatRich(c)}</span>
                </button>
              `;
            }).join('')}
          </div>
          ${state.mcqPicked !== null ? `
            <div class="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-1.5">
              <div class="text-xs font-extrabold ${state.mcqPicked === q.answerIndex ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">
                ${state.mcqPicked === q.answerIndex ? '정답입니다! (O 자동 기록)' : `오답입니다! 정답은 ${q.answerIndex + 1}번입니다. (X 자동 기록)`}
              </div>
              ${q.explanation && q.explanation.trim()
                ? `<div class="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">${formatRich(q.explanation)}</div>`
                : `<div class="text-xs italic text-slate-400">해설 없음</div>`
              }
            </div>
          ` : ''}
        ` : `
          <!-- Written Mode Reveal & Self-grading -->
          <div class="space-y-4">
            <button id="revealAnsBtn" class="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition">
              ${state.answerRevealed ? '정답 · 해설 숨기기' : '정답 보기'}
            </button>

            ${state.answerRevealed ? `
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
                <div>
                  <div class="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">정답</div>
                  <div class="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">${formatRich(q.answer)}</div>
                </div>
                <div class="pt-3 border-t border-slate-200 dark:border-slate-700">
                  <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">해설</div>
                  ${q.explanation && q.explanation.trim()
                    ? `<div class="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">${formatRich(q.explanation)}</div>`
                    : `<div class="p-3 rounded-xl bg-slate-200/50 dark:bg-slate-900/50 text-xs text-slate-400 italic">해설 없음 (원본 데이터베이스의 해설이 비어 있는 문항입니다.)</div>`
                  }
                </div>
              </div>
            ` : ''}

            <div class="pt-2">
              <div class="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">스스로 채점하기</div>
              <div class="grid grid-cols-3 gap-2.5">
                <button class="grade-btn py-2.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition ${curStatus === 'O' ? 'bg-emerald-500 text-white border-emerald-500' : 'border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'}" data-g="O">
                  O (맞혔어요)
                </button>
                <button class="grade-btn py-2.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition ${curStatus === 'X' ? 'bg-rose-500 text-white border-rose-500' : 'border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40'}" data-g="X">
                  X (틀렸어요)
                </button>
                <button class="grade-btn py-2.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition ${curStatus === 'M' ? 'bg-amber-500 text-white border-amber-500' : 'border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40'}" data-g="M">
                  모름 (헷갈려요)
                </button>
              </div>
            </div>
          </div>
        `}
      </article>

      <!-- Prev / Next Navigation -->
      <div class="flex items-center justify-between gap-2">
        <button id="prevQBtn" class="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40" ${idx <= 0 ? 'disabled' : ''}>← 이전 문제</button>
        <button id="nextQBtn" class="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-900 dark:bg-blue-600 text-white hover:opacity-90 disabled:opacity-40" ${idx < 0 || idx >= list.length - 1 ? 'disabled' : ''}>다음 문제 →</button>
      </div>
    </div>
  `;

  bindSpectrumTooltips(root);
  $('solverBackBtn').onclick = () => {
    state.activeQId = null;
    state.tab = state.activeQOrigin;
    render();
  };
  $('memoArea').oninput = e => {
    state.memos[q.id] = e.target.value;
    persist();
  };
  if ($('revealAnsBtn')) {
    $('revealAnsBtn').onclick = () => { state.answerRevealed = !state.answerRevealed; render(); };
  }
  document.querySelectorAll('.grade-btn').forEach(btn => {
    btn.onclick = () => {
      const g = btn.dataset.g;
      state.progress[q.id] = g;
      persist();
      showToast(g === 'O' ? 'O (맞혔어요)로 기록되었습니다.' : g === 'X' ? 'X (오답 노트 추가)' : '모름 (오답 노트 추가)');
      render();
    };
  });
  document.querySelectorAll('.mcq-choice').forEach(btn => {
    btn.onclick = () => {
      const pick = +btn.dataset.idx;
      state.mcqPicked = pick;
      const ok = pick === q.answerIndex;
      state.progress[q.id] = ok ? 'O' : 'X';
      persist();
      render();
    };
  });
  if ($('prevQBtn') && idx > 0) {
    $('prevQBtn').onclick = () => {
      state.activeQId = list[idx - 1].id;
      state.answerRevealed = false;
      state.mcqPicked = null;
      render();
    };
  }
  if ($('nextQBtn') && idx >= 0 && idx < list.length - 1) {
    $('nextQBtn').onclick = () => {
      state.activeQId = list[idx + 1].id;
      state.answerRevealed = false;
      state.mcqPicked = null;
      render();
    };
  }
}
