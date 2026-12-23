import { THEORY_URL } from '../config.js';
import { chapterOf } from '../data/notes/index.js';
import { THEORY_PARTS } from '../data/subjects/index.js';
import { esc } from '../utils/dom.js';
import { formatRich } from '../utils/format.js';

const NUMS = ['①', '②', '③', '④'];
export const CHOICE_BASE = 'w-full p-3 rounded-xl border-2 text-left text-sm flex items-start gap-2.5 transition';

// 보기 버튼 색: 안 고름 / 고름(채점 전) / 정답 / 고른 오답
export function choiceClass({ picked, answer, i, reveal }) {
  if (reveal) {
    if (i === answer) return 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 font-bold';
    if (i === picked) return 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
    return 'border-slate-200 dark:border-slate-700 opacity-70';
  }
  if (i === picked) return 'border-violet-500 bg-violet-50 dark:bg-violet-950/40 font-bold';
  return 'border-slate-200 dark:border-slate-700 hover:border-violet-400';
}

export function choicesHtml(q, { picked = null, reveal = false, btnClass = 'choice-btn' } = {}) {
  return `
    <div class="grid gap-2">
      ${q.choices.map((c, i) => `
        <button type="button" class="${btnClass} ${CHOICE_BASE} ${choiceClass({ picked, answer: q.answer, i, reveal })}" data-qid="${esc(q.id)}" data-idx="${i}" ${reveal ? 'disabled' : ''}>
          <span class="font-bold shrink-0">${NUMS[i]}</span><span class="min-w-0">${formatRich(c)}</span>
        </button>`).join('')}
    </div>`;
}

export function explanationHtml(q, picked) {
  const ok = picked === q.answer;
  const head = picked === null || picked === undefined
    ? `<div class="text-xs font-extrabold text-amber-600">안 푼 문항 · 정답 ${NUMS[q.answer]}</div>`
    : `<div class="text-xs font-extrabold ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">${ok ? '정답이에요!' : `오답이에요. 정답은 ${NUMS[q.answer]}`}</div>`;
  const ch = chapterOf(q);
  const note = ch
    ? `<a href="#/notes/${ch.no}/${esc(ch.chapter.id)}" class="inline-block mt-2 mr-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 hover:bg-violet-100">이론노트: ${esc(ch.chapter.title)}</a>`
    : '';
  const theory = q.theory && THEORY_PARTS[q.theory]
    ? `<a href="${THEORY_URL}#/part/${esc(q.theory)}" target="_blank" rel="noopener" class="inline-block mt-2 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-100">실기 이론: ${esc(THEORY_PARTS[q.theory])} ↗</a>`
    : '';
  return `
    <div class="mt-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
      ${head}
      <div class="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">${formatRich(q.exp)}</div>
      ${note}${theory}
    </div>`;
}

export const topicBadge = q => (q.topic ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">${esc(q.topic)}</span>` : '');
