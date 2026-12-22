import { state } from '../state.js';
import { esc } from '../utils/dom.js';
import { formatRich } from '../utils/format.js';

export function cardHtml(c, { large = false, showPart = false } = {}) {
  const done = !!state.done[c.id];
  return `
    <div class="flip-card ${large ? 'h-[320px]' : 'h-[230px]'}" data-cid="${esc(c.id)}">
      <div class="flip-inner">
        <div class="flip-face study-card p-5 justify-between border-2 ${done ? 'border-emerald-400/70' : 'border-transparent hover:border-blue-400'}">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 flex-wrap">
              ${showPart ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">${esc(c.part)}</span>` : ''}
              ${c.round ? `<span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${esc(c.round)} 기출</span>` : ''}
            </div>
            <label class="done-label inline-flex items-center gap-1 text-xs font-bold cursor-pointer select-none">
              <input type="checkbox" class="done-chk rounded text-emerald-600 focus:ring-emerald-500" data-cid="${esc(c.id)}" ${done ? 'checked' : ''}>
              <span class="${done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}">외웠어요</span>
            </label>
          </div>
          <div class="text-center my-auto px-2">
            <div class="${large ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'} font-extrabold leading-snug">${formatRich(c.term)}</div>
          </div>
          <div class="text-center text-[11px] font-semibold text-slate-400">카드를 눌러 뒤집기 ↻</div>
        </div>
        <div class="flip-face flip-back study-card p-5 bg-slate-50 dark:bg-slate-800/90 border-2 border-blue-500/60 justify-between">
          <div class="flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400 mb-2">
            <span>${esc(c.part)}</span>
            <span class="text-slate-400">앞면 보기 ↻</span>
          </div>
          <div class="my-auto text-sm leading-relaxed text-slate-800 dark:text-slate-100">${formatRich(c.desc)}</div>
        </div>
      </div>
    </div>`;
}

// 카드 뒤집기와 "외웠어요" 체크를 연결해요.
export function bindCards(root, onChange) {
  root.querySelectorAll('.flip-card').forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
  });
  root.querySelectorAll('.done-label').forEach(label => {
    label.addEventListener('click', e => e.stopPropagation());
  });
  root.querySelectorAll('.done-chk').forEach(chk => {
    chk.addEventListener('change', () => {
      if (chk.checked) state.done[chk.dataset.cid] = true;
      else delete state.done[chk.dataset.cid];
      onChange();
    });
  });
}
