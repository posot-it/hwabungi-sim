import { render } from '../router.js';
import { persist, state } from '../state.js';
import { $, esc } from '../utils/dom.js';
import { formatRich, renderMath } from '../utils/format.js';

export function renderTheory(root) {
  const categories = ['ALL', ...new Set(state.theory.map(t => t.category).filter(Boolean))];
  const rounds = ['ALL', ...new Set(state.theory.map(t => t.round).filter(Boolean))];

  const filtered = state.theory.filter(t => {
    if (state.tFilter.category !== 'ALL' && t.category !== state.tFilter.category) return false;
    if (state.tFilter.round !== 'ALL' && t.round !== state.tFilter.round) return false;
    if (state.tFilter.search.trim()) {
      const q = state.tFilter.search.toLowerCase();
      if (!(t.term + ' ' + t.desc + ' ' + t.category).toLowerCase().includes(q)) return false;
    }
    return true;
  });

  if (state.tFilter.focusIdx >= filtered.length) state.tFilter.focusIdx = 0;

  const cardHtml = (t, isLarge = false) => {
    const done = !!state.theoryDone[t.id];
    return `
      <div class="flip-card ${isLarge ? 'h-[320px]' : 'h-[230px]'}" data-tid="${esc(t.id)}">
        <div class="flip-inner">
          <!-- Front -->
          <div class="flip-face study-card p-5 justify-between border-2 ${done ? 'border-emerald-400/70' : 'border-transparent hover:border-blue-400'}">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">${esc(t.category || '이론')}</span>
                ${t.round ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${esc(t.round)}</span>` : ''}
              </div>
              <label class="inline-flex items-center gap-1 text-xs font-bold cursor-pointer select-none" onclick="event.stopPropagation()">
                <input type="checkbox" class="theory-chk rounded text-emerald-600 focus:ring-emerald-500" data-tid="${esc(t.id)}" ${done ? 'checked' : ''}>
                <span class="${done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}">외웠어요</span>
              </label>
            </div>
            <div class="text-center my-auto px-2">
              <div class="${isLarge ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'} font-extrabold leading-snug">${formatRich(t.term)}</div>
            </div>
            <div class="text-center text-[11px] font-semibold text-slate-400">카드를 눌러 설명 뒤집기 ↻</div>
          </div>

          <!-- Back -->
          <div class="flip-face flip-back study-card p-5 bg-slate-50 dark:bg-slate-800/90 border-2 border-blue-500/60 justify-between">
            <div class="flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400 mb-2">
              <span>${esc(t.category || '이론')} · 해설</span>
              <span class="text-slate-400">앞면 보기 ↻</span>
            </div>
            <div class="my-auto text-sm leading-relaxed text-slate-800 dark:text-slate-100">${formatRich(t.desc)}</div>
            <div class="text-right text-[11px] font-mono text-slate-400 mt-2">${esc(t.id)}</div>
          </div>
        </div>
      </div>
    `;
  };

  root.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-xl sm:text-2xl font-extrabold">이론 플래시카드</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">카드를 클릭하면 뒷면의 상세 설명과 KaTeX 수식이 열립니다. (${filtered.length} / ${state.theory.length}개 표시)</p>
        </div>
        <button id="toggleFocusBtn" class="px-3.5 py-2 rounded-xl text-xs font-bold border ${state.tFilter.focusMode ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'} transition">
          ${state.tFilter.focusMode ? '목록 보기로 전환' : '한 장씩 집중 모드'}
        </button>
      </div>

      <!-- Filters -->
      <div class="study-card p-4 space-y-3">
        <div class="flex flex-wrap gap-2">
          <form id="tSearchForm" class="flex-1 min-w-[180px] flex items-stretch gap-1" role="search">
            <input id="tSearchIn" type="search" enterkeyhint="search" value="${esc(state.tFilter.search)}" placeholder="용어 또는 설명 검색..." class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm">
            <button type="submit" title="검색" aria-label="검색" class="px-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="M20 20l-3.5-3.5"/></svg>
            </button>
          </form>
          <select id="tRoundSel" class="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-bold">
            ${rounds.map(r => `<option value="${esc(r)}" ${state.tFilter.round === r ? 'selected' : ''}>${r === 'ALL' ? '전체 회차' : r}</option>`).join('')}
          </select>
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          ${categories.map(c => `
            <button class="t-cat-pill px-2.5 py-1 rounded-lg text-xs font-bold transition ${state.tFilter.category === c ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}" data-cat="${esc(c)}">
              ${c === 'ALL' ? '전체 유형' : esc(c)}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Cards View -->
      ${filtered.length === 0
        ? `<div class="study-card p-10 text-center text-sm text-slate-400">조건에 맞는 이론 카드가 없습니다.</div>`
        : state.tFilter.focusMode
          ? `
            <div class="max-w-xl mx-auto space-y-4">
              <div class="text-center text-xs font-mono font-bold text-slate-500">${state.tFilter.focusIdx + 1} / ${filtered.length}</div>
              ${cardHtml(filtered[state.tFilter.focusIdx], true)}
              <div class="flex items-center justify-between">
                <button id="tPrevBtn" class="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">← 이전 카드</button>
                <button id="tNextBtn" class="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white">다음 카드 →</button>
              </div>
            </div>
          `
          : `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${filtered.map(t => cardHtml(t, false)).join('')}</div>`
      }
    </div>
  `;

  $('toggleFocusBtn').onclick = () => { state.tFilter.focusMode = !state.tFilter.focusMode; state.tFilter.focusIdx = 0; render(); };
  const applyTSearch = () => {
    const v = $('tSearchIn').value.trim();
    if (v === state.tFilter.search) return;
    state.tFilter.search = v; state.tFilter.focusIdx = 0;
    renderTheory(root); renderMath(root);
  };
  $('tSearchForm').onsubmit = e => { e.preventDefault(); applyTSearch(); };
  $('tSearchIn').addEventListener('search', () => { if (!$('tSearchIn').value) applyTSearch(); });
  $('tRoundSel').onchange = e => { state.tFilter.round = e.target.value; state.tFilter.focusIdx = 0; render(); };
  document.querySelectorAll('.t-cat-pill').forEach(btn => {
    btn.onclick = () => { state.tFilter.category = btn.dataset.cat; state.tFilter.focusIdx = 0; render(); };
  });
  document.querySelectorAll('.flip-card').forEach(card => {
    card.onclick = () => card.classList.toggle('flipped');
  });
  document.querySelectorAll('.theory-chk').forEach(chk => {
    chk.onchange = () => {
      state.theoryDone[chk.dataset.tid] = chk.checked;
      persist();
      render();
    };
  });
  if ($('tPrevBtn')) $('tPrevBtn').onclick = () => {
    state.tFilter.focusIdx = (state.tFilter.focusIdx - 1 + filtered.length) % filtered.length;
    render();
  };
  if ($('tNextBtn')) $('tNextBtn').onclick = () => {
    state.tFilter.focusIdx = (state.tFilter.focusIdx + 1) % filtered.length;
    render();
  };
}
