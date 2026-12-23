import { SUBJECTS, findSubject } from './data/subjects/index.js';
import { persist, state } from './state.js';
import { $ } from './utils/dom.js';
import { renderMath } from './utils/format.js';
import { renderExam } from './views/exam.js';
import { renderHome } from './views/home.js';
import { findNote } from './data/notes/index.js';
import { renderNote, renderNotesHome } from './views/notes.js';
import { renderPractice } from './views/practice.js';
import { renderWrong } from './views/wrong.js';

// 주소 예: #/ (홈), #/subject/2 (2과목 풀기), #/subject/2/5 (2과목 5번), #/exam (모의고사), #/wrong (오답노트),
// #/notes (이론노트), #/notes/3 (3과목 노트), #/notes/3/gc (3과목 노트의 GC 장)
function parseHash() {
  const [, kind, key, sub] = decodeURIComponent(location.hash.replace(/^#/, '')).split('/');
  if (kind === 'exam') return { view: 'exam' };
  if (kind === 'wrong') return { view: 'wrong' };
  if (kind === 'notes') {
    const note = findNote(key);
    return note ? { view: 'note', note, sub } : { view: 'notes' };
  }
  if (kind === 'subject') {
    const subject = findSubject(key);
    if (subject) return { view: 'subject', subject, sub };
  }
  return { view: 'home' };
}

function syncNav(route) {
  const current = route.view === 'subject' ? `s${route.subject.no}` : route.view === 'note' ? 'notes' : route.view;
  document.querySelectorAll('#mainNav a').forEach(a => {
    const active = a.dataset.nav === current;
    a.className = `whitespace-nowrap px-3 py-2.5 text-sm font-bold border-b-2 transition ${active ? 'border-violet-600 text-violet-700 dark:text-violet-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`;
  });
}

export function render({ scroll = false } = {}) {
  const route = parseHash();
  const root = $('appRoot');
  const rerender = (opts = {}) => { persist(); render(opts); };
  if (route.view === 'exam') renderExam(root, rerender);
  else if (route.view === 'wrong') renderWrong(root, rerender);
  else if (route.view === 'notes') renderNotesHome(root);
  else if (route.view === 'note') renderNote(root, route.note.no);
  else if (route.view === 'subject') {
    // #/subject/2/5 로 들어오면 5번 문항부터 보여 줘요
    const n = Number(route.sub);
    if (scroll && n >= 1 && n <= route.subject.questions.length) state.pos[`s${route.subject.no}`] = n - 1;
    renderPractice(root, route.subject, rerender);
  }
  else renderHome(root, rerender);
  renderMath(root);
  syncNav(route);
  if (!scroll) return;
  const target = route.view === 'note' && route.sub ? $(`note-${route.sub}`) : null;
  if (target) target.scrollIntoView({ behavior: 'smooth' });
  else window.scrollTo({ top: 0 });
}

export function initRouter() {
  $('mainNav').innerHTML = [
    { nav: 'home', href: '#/', label: '홈' },
    ...SUBJECTS.map(s => ({ nav: `s${s.no}`, href: `#/subject/${s.no}`, label: `${s.no}과목` })),
    { nav: 'notes', href: '#/notes', label: '이론노트' },
    { nav: 'exam', href: '#/exam', label: '모의고사' },
    { nav: 'wrong', href: '#/wrong', label: '오답노트' }
  ].map(t => `<a data-nav="${t.nav}" href="${t.href}">${t.label}</a>`).join('');
  window.addEventListener('hashchange', () => render({ scroll: true }));
  render({ scroll: true });
}
