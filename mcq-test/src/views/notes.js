import { SUBJECTS } from '../data/subjects/index.js';
import { NOTES, findNote } from '../data/notes/index.js';
import { esc } from '../utils/dom.js';
import { formatRich } from '../utils/format.js';

// 이 장(chapter)과 이어진 문항들의 과목 안 위치(0부터)
const questionIndexes = (subject, chapter) =>
  subject.questions.map((q, i) => (chapter.topics.includes(q.topic) ? i : -1)).filter(i => i >= 0);

export function renderNotesHome(root) {
  root.innerHTML = `
    <div class="space-y-5">
      <div>
        <a href="#/" class="text-xs font-bold text-slate-500 hover:text-violet-600">← 홈</a>
        <h2 class="mt-1 text-xl sm:text-2xl font-extrabold">이론노트</h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">필기 4과목 핵심 개념을 장별로 정리했어요. 읽고 나서 "이 장 문제 풀기"로 바로 확인해요.</p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${NOTES.map(n => {
          const s = SUBJECTS.find(x => x.no === n.no);
          return `
            <section class="study-card p-4">
              <a href="#/notes/${n.no}" class="font-extrabold hover:text-violet-600"><span class="text-violet-600">${n.no}과목</span> ${esc(s.name)}</a>
              <ol class="mt-2 space-y-1 text-sm">
                ${n.chapters.map((c, i) => `<li><a href="#/notes/${n.no}/${esc(c.id)}" class="text-slate-600 dark:text-slate-300 hover:text-violet-600"><span class="font-mono text-xs text-slate-400 mr-1">${i + 1}</span>${esc(c.title)}</a></li>`).join('')}
              </ol>
            </section>`;
        }).join('')}
      </div>
    </div>`;
}

export function renderNote(root, no) {
  const note = findNote(no);
  const subject = SUBJECTS.find(s => s.no === note.no);
  const prev = findNote(note.no - 1);
  const next = findNote(note.no + 1);
  root.innerHTML = `
    <div class="space-y-5">
      <div>
        <a href="#/notes" class="text-xs font-bold text-slate-500 hover:text-violet-600">← 이론노트 전체</a>
        <h2 class="mt-1 text-xl sm:text-2xl font-extrabold">${note.no}과목 ${esc(subject.name)}</h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">${esc(subject.desc)}</p>
      </div>
      <nav class="flex flex-wrap gap-1.5" aria-label="이 과목의 장">
        ${note.chapters.map((c, i) => `<a href="#/notes/${note.no}/${esc(c.id)}" class="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-violet-50 hover:text-violet-700">${i + 1}. ${esc(c.title)}</a>`).join('')}
      </nav>
      ${note.chapters.map((c, i) => {
        const idx = questionIndexes(subject, c);
        return `
          <section id="note-${esc(c.id)}" class="study-card p-5 sm:p-6 scroll-mt-32">
            <h3 class="text-base sm:text-lg font-extrabold mb-3"><span class="text-violet-600">${i + 1}.</span> ${esc(c.title)}</h3>
            <div class="text-sm leading-relaxed text-slate-800 dark:text-slate-100">${formatRich(c.body)}</div>
            ${idx.length ? `
              <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                <a href="#/subject/${note.no}/${idx[0] + 1}" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-700 text-white">이 장 문제 풀기 (${idx.length}문항)</a>
                <span class="text-[11px] text-slate-400">${idx.map(k => `<a href="#/subject/${note.no}/${k + 1}" class="font-mono hover:text-violet-600">${k + 1}번</a>`).join(' · ')}</span>
              </div>` : ''}
          </section>`;
      }).join('')}
      <div class="flex justify-between gap-2 text-sm font-bold">
        ${prev ? `<a href="#/notes/${prev.no}" class="text-slate-500 hover:text-violet-600">← ${prev.no}과목</a>` : '<span></span>'}
        ${next ? `<a href="#/notes/${next.no}" class="text-slate-500 hover:text-violet-600">${next.no}과목 →</a>` : ''}
      </div>
    </div>`;
}
