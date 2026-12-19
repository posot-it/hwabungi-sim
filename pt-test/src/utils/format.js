import renderMathInElement from 'katex/contrib/auto-render';
import { esc } from './dom.js';

function parseTextTable(lines, start) {
  const isDash = s => /^[-=|:+\s]{5,}$/.test(s) && /[-=]{3,}/.test(s);
  const cellsOf = s => s.replace(/^\||\|$/g, '').split(/\s*\|\s*|\t+|\s{2,}/).map(c => c.trim()).filter(c => c !== '');
  const isRow = s => /\s{2,}|\t|\|/.test(s) && cellsOf(s).length >= 2;
  const rows = [];
  let i = start;
  while (i < lines.length) {
    const s = lines[i].trim();
    if (isDash(s)) { i++; continue; }
    if (!s && rows.length && isRow((lines[i + 1] || '').trim())) { i++; continue; }
    if (!s || !isRow(s)) break;
    rows.push(cellsOf(s));
    i++;
  }
  if (rows.length < 3) return null;
  const n = Math.max(...rows.map(r => r.length));
  const [head, ...body] = rows;
  const cell = (c, tag) => `<${tag} class="px-3 py-2 ${tag === 'th' ? 'font-bold' : ''} border-b border-slate-200 dark:border-slate-700 whitespace-nowrap">${esc(c ?? '')}</${tag}>`;
  const html = `
        <div class="overflow-x-auto my-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          <table class="w-full text-xs sm:text-sm border-collapse text-left">
            <thead class="bg-slate-100 dark:bg-slate-800"><tr>${Array.from({ length: n }, (_, k) => cell(head[k], 'th')).join('')}</tr></thead>
            <tbody>${body.map(r => `<tr>${Array.from({ length: n }, (_, k) => cell(r[k], 'td')).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>`;
  return { html, next: i };
}

/* 마크다운 표(| ... |) 자동 변환 + 굵은 글씨 + 줄바꿈 처리 */
export function formatRich(raw) {
  const text = String(raw ?? '');
  const lines = text.split('\n');
  const out = [];
  let i = 0;
  let tt;
  const inline = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  while (i < lines.length) {
    const line = lines[i].trim();
    const next = (lines[i + 1] || '').trim();
    // 마크다운 표 감지: | 헤더 | ... |  다음 줄 | --- | ... |
    const isTableHeader = line.includes('|') && /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(next);

    if (isTableHeader) {
      const splitRow = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const headers = splitRow(line);
      i += 2; // 헤더 + 구분선 건너뛰기
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(splitRow(lines[i].trim()));
        i++;
      }
      out.push(`
        <div class="overflow-x-auto my-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
          <table class="w-full text-xs sm:text-sm border-collapse text-left">
            <thead class="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              <tr>${headers.map(h => `<th class="px-3 py-2 font-bold border-b border-slate-200 dark:border-slate-700 whitespace-nowrap">${inline(h)}</th>`).join('')}</tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
              ${rows.map(r => `<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40">${headers.map((_, idx) => `<td class="px-3 py-2 whitespace-nowrap">${inline(r[idx] ?? '')}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      `);
    } else if ((tt = parseTextTable(lines, i))) {
      out.push(tt.html);
      i = tt.next;
    } else {
      out.push(inline(lines[i]));
      i++;
    }
  }
  return out.join('<br>').replace(/(<br>\s*)*(<div class="overflow-x-auto[\s\S]*?<\/div>)(\s*<br>)*/g, '$2');
}


export function renderMath(el) {
  if (!el || typeof renderMathInElement !== 'function') return;
  try {
    renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false }
      ],
      throwOnError: false
    });
  } catch {
    // leave raw TeX in place if rendering fails
  }
}
