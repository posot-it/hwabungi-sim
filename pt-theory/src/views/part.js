import { QUESTIONS_URL } from '../config.js';
import { PARTS } from '../data/parts/index.js';
import { esc } from '../utils/dom.js';
import { formatRich } from '../utils/format.js';
import { bindCards, cardHtml } from './card.js';

export function renderPart(root, part, rerender) {
  const idx = PARTS.indexOf(part);
  const prev = PARTS[idx - 1];
  const next = PARTS[idx + 1];
  const cards = part.cards.map(c => ({ ...c, part: part.name }));

  root.innerHTML = `
    <div class="space-y-5">
      <div>
        <a href="#/" class="text-xs font-bold text-slate-500 hover:text-emerald-600">← 전체 파트</a>
        <h2 class="mt-1 text-xl sm:text-2xl font-extrabold">${esc(part.name)}</h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">${esc(part.desc)}</p>
      </div>

      <nav class="flex flex-wrap gap-1.5" aria-label="이 파트의 주제">
        ${part.sections.map((s, i) => `<a href="#/part/${esc(part.id)}/${i + 1}" class="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700">${i + 1}. ${esc(s.title)}</a>`).join('')}
        <a href="#/part/${esc(part.id)}/cards" class="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">암기 카드 ${cards.length}장</a>
      </nav>

      ${part.sections.map((s, i) => `
        <section id="sec-${i + 1}" class="study-card p-5 sm:p-6 scroll-mt-32">
          <h3 class="text-base sm:text-lg font-extrabold mb-3"><span class="text-emerald-600">${i + 1}.</span> ${esc(s.title)}</h3>
          <div class="text-sm leading-relaxed text-slate-800 dark:text-slate-100">${formatRich(s.body)}</div>
        </section>`).join('')}

      <section id="sec-cards" class="scroll-mt-32">
        <h3 class="text-base sm:text-lg font-extrabold mb-3">암기 카드</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${cards.map(c => cardHtml(c)).join('')}</div>
      </section>

      <a href="${QUESTIONS_URL}" class="study-card p-4 flex items-center justify-between gap-3 hover:border-blue-400 transition">
        <div>
          <div class="text-sm font-extrabold">${esc(part.name)} 문제 풀러 가기</div>
          <div class="text-xs text-slate-500 dark:text-slate-400">문제집에서 파트를 "${esc(part.name)}"으로 골라 풀어 보세요.</div>
        </div>
        <span class="text-blue-600 font-bold">↗</span>
      </a>

      <div class="flex items-center justify-between gap-2 text-xs font-bold">
        ${prev ? `<a href="#/part/${esc(prev.id)}" class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">← ${esc(prev.name)}</a>` : '<span></span>'}
        ${next ? `<a href="#/part/${esc(next.id)}" class="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">${esc(next.name)} →</a>` : '<span></span>'}
      </div>
    </div>`;

  bindCards(root, rerender);
}
