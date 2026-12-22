import { QUESTIONS_URL } from '../config.js';
import { ALL_CARDS, PARTS } from '../data/parts/index.js';
import { state } from '../state.js';
import { esc } from '../utils/dom.js';

export function renderHome(root) {
  const doneCount = ALL_CARDS.filter(c => state.done[c.id]).length;
  root.innerHTML = `
    <div class="space-y-6">
      <section class="study-card p-5 sm:p-7 bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-0 shadow-lg shadow-emerald-600/15">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold">
            <span>${PARTS.length}개 파트 · 암기 카드 ${ALL_CARDS.length}장</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">개념부터 잡고 문제로 넘어가요</h2>
          <p class="text-sm text-emerald-50">파트별 핵심 개념과 공식을 읽고, 암기 카드로 외운 뒤 문제집에서 바로 풀어 보세요.</p>
        </div>
        <div class="mt-5 flex flex-wrap gap-2">
          <a href="#/cards" class="px-4 py-2 rounded-xl text-xs font-bold bg-white text-emerald-700 hover:bg-emerald-50 shadow-sm transition">
            암기 카드 (${doneCount}/${ALL_CARDS.length})
          </a>
          <a href="${QUESTIONS_URL}" class="px-4 py-2 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition">
            문제집에서 풀기 ↗
          </a>
        </div>
      </section>

      <section>
        <h3 class="text-base sm:text-lg font-extrabold mb-3">파트별 이론 정리</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${PARTS.map(p => {
            const done = p.cards.filter(c => state.done[c.id]).length;
            const pct = Math.round((done / p.cards.length) * 100);
            return `
              <a href="#/part/${esc(p.id)}" class="study-card p-4 block hover:border-emerald-400 transition">
                <div class="flex items-center justify-between gap-2">
                  <h4 class="font-extrabold">${esc(p.name)}</h4>
                  <span class="text-[11px] font-mono font-bold text-slate-400">${p.sections.length}개 주제</span>
                </div>
                <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${esc(p.desc)}</p>
                <div class="mt-3 flex items-center gap-2">
                  <div class="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div class="h-full bg-emerald-500" style="width:${pct}%"></div>
                  </div>
                  <span class="text-[11px] font-mono font-bold text-slate-500">카드 ${done}/${p.cards.length}</span>
                </div>
              </a>`;
          }).join('')}
        </div>
      </section>
    </div>`;
}
