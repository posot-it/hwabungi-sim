import { SUBJECTS, findSubject } from './data/subjects/index.js';
import { persist } from './state.js';
import { $ } from './utils/dom.js';
import { renderMath } from './utils/format.js';
import { renderExam } from './views/exam.js';
import { renderHome } from './views/home.js';
import { renderPractice } from './views/practice.js';
import { renderWrong } from './views/wrong.js';

// 주소 예: #/ (홈), #/subject/2 (2과목 풀기), #/exam (모의고사), #/wrong (오답노트)
function parseHash() {
  const [, kind, key] = decodeURIComponent(location.hash.replace(/^#/, '')).split('/');
  if (kind === 'exam') return { view: 'exam' };
  if (kind === 'wrong') return { view: 'wrong' };
  if (kind === 'subject') {
    const subject = findSubject(key);
    if (subject) return { view: 'subject', subject };
  }
  return { view: 'home' };
}

function syncNav(route) {
  const current = route.view === 'subject' ? `s${route.subject.no}` : route.view;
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
  else if (route.view === 'subject') renderPractice(root, route.subject, rerender);
  else renderHome(root, rerender);
  renderMath(root);
  syncNav(route);
  if (scroll) window.scrollTo({ top: 0 });
}

export function initRouter() {
  $('mainNav').innerHTML = [
    { nav: 'home', href: '#/', label: '홈' },
    ...SUBJECTS.map(s => ({ nav: `s${s.no}`, href: `#/subject/${s.no}`, label: `${s.no}과목` })),
    { nav: 'exam', href: '#/exam', label: '모의고사' },
    { nav: 'wrong', href: '#/wrong', label: '오답노트' }
  ].map(t => `<a data-nav="${t.nav}" href="${t.href}">${t.label}</a>`).join('');
  window.addEventListener('hashchange', () => render({ scroll: true }));
  render({ scroll: true });
}
