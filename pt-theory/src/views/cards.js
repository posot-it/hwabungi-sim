import { ALL_CARDS, PARTS } from '../data/parts/index.js';
import { state } from '../state.js';
import { $, esc } from '../utils/dom.js';
import { bindCards, cardHtml } from './card.js';

const pill = active => `px-2.5 py-1 rounded-lg text-xs font-bold transition ${active ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`;

export function renderCards(root, rerender) {
  const f = state.cardFilter;
  const q = f.search.trim().toLowerCase();
  const list = ALL_CARDS.filter(c => {
    if (f.part !== 'ALL' && c.partId !== f.part) return false;
    if (f.onlyTodo && state.done[c.id]) return false;
    if (q && !(c.term + ' ' + c.desc + ' ' + c.part).toLowerCase().includes(q)) return false;
    return true;
  });
  if (f.focusIdx >= list.length) f.focusIdx = 0;

  let body;
  if (!list.length) {
    body = '<div class="study-card p-10 text-center text-sm text-slate-400">조건에 맞는 카드가 없어요.</div>';
  } else if (f.focusMode) {
    body = `
      <div class="max-w-xl mx-auto space-y-4">
        <div class="text-center text-xs font-mono font-bold text-slate-500">${f.focusIdx + 1} / ${list.length}</div>
        ${cardHtml(list[f.focusIdx], { large: true, showPart: true })}
        <div class="flex items-center justify-between">
          <button id="prevBtn" class="px-4 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">← 이전 카드</button>
          <button id="nextBtn" class="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white">다음 카드 →</button>
        </div>
      </div>`;
  } else {
    body = `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${list.map(c => cardHtml(c, { showPart: true })).join('')}</div>`;
  }

  root.innerHTML = `
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-xl sm:text-2xl font-extrabold">암기 카드</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">카드를 누르면 뒷면의 설명과 수식이 보여요. (${list.length} / ${ALL_CARDS.length}장)</p>
        </div>
        <button id="focusBtn" class="px-3.5 py-2 rounded-xl text-xs font-bold border ${f.focusMode ? 'bg-emerald-600 text-white border-emerald-600' : 'border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'} transition">
          ${f.focusMode ? '목록으로 보기' : '한 장씩 보기'}
        </button>
      </div>

      <div class="study-card p-4 space-y-3">
        <div class="flex flex-wrap gap-2 items-center">
          <form id="searchForm" class="flex-1 min-w-[180px] flex items-stretch gap-1" role="search">
            <input id="searchIn" type="search" enterkeyhint="search" value="${esc(f.search)}" placeholder="용어 또는 설명 검색..." class="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm">
            <button type="submit" aria-label="검색" class="px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">검색</button>
          </form>
          <label class="inline-flex items-center gap-1.5 text-xs font-bold select-none cursor-pointer">
            <input id="todoChk" type="checkbox" class="rounded text-emerald-600" ${f.onlyTodo ? 'checked' : ''}> 못 외운 카드만
          </label>
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          <button class="part-pill ${pill(f.part === 'ALL')}" data-part="ALL">전체</button>
          ${PARTS.map(p => `<button class="part-pill ${pill(f.part === p.id)}" data-part="${esc(p.id)}">${esc(p.name)}</button>`).join('')}
        </div>
      </div>

      ${body}
    </div>`;

  const reset = () => { f.focusIdx = 0; rerender(); };
  $('focusBtn').addEventListener('click', () => { f.focusMode = !f.focusMode; reset(); });
  $('searchForm').addEventListener('submit', e => { e.preventDefault(); f.search = $('searchIn').value.trim(); reset(); });
  $('searchIn').addEventListener('search', () => { if (!$('searchIn').value && f.search) { f.search = ''; reset(); } });
  $('todoChk').addEventListener('change', e => { f.onlyTodo = e.target.checked; reset(); });
  root.querySelectorAll('.part-pill').forEach(b => b.addEventListener('click', () => { f.part = b.dataset.part; reset(); }));
  if ($('prevBtn')) $('prevBtn').addEventListener('click', () => { f.focusIdx = (f.focusIdx - 1 + list.length) % list.length; rerender(); });
  if ($('nextBtn')) $('nextBtn').addEventListener('click', () => { f.focusIdx = (f.focusIdx + 1) % list.length; rerender(); });
  bindCards(root, rerender);
}
