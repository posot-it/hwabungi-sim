import { render } from './router.js';
import { getCurrentQuestions, persist, state } from './state.js';
import { $ } from './utils/dom.js';

function applyTheme() {
  document.documentElement.classList.toggle('dark', state.theme === 'dark');
}

export function calcDDay() {
  if (!state.dDayDate) return null;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const target = new Date(state.dDayDate + 'T00:00:00');
  const diff = Math.round((target - today) / 86400000);
  if (diff > 0) return `D-${diff}`;
  if (diff === 0) return 'D-DAY';
  return `D+${Math.abs(diff)}`;
}

export function syncHeader() {
  const isW = state.mode === 'written';
  $('modeWrittenBtn').className = isW
    ? 'px-2.5 sm:px-3 py-1.5 rounded-[10px] transition bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
    : 'px-2.5 sm:px-3 py-1.5 rounded-[10px] transition text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';
  $('modeMcqBtn').className = !isW
    ? 'px-2.5 sm:px-3 py-1.5 rounded-[10px] transition bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
    : 'px-2.5 sm:px-3 py-1.5 rounded-[10px] transition text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white';

  const dText = calcDDay();
  $('dDayBtn').textContent = dText ? `${dText} · ${state.dDayLabel.slice(0, 10)}` : 'D-Day 설정';

  // Nav tabs active state
  document.querySelectorAll('.nav-tab').forEach(btn => {
    const active = btn.dataset.tab === state.tab;
    btn.className = active
      ? 'nav-tab whitespace-nowrap px-3.5 py-2.5 text-sm font-bold border-b-2 transition border-blue-600 text-blue-600 dark:text-blue-400 inline-flex items-center gap-1.5'
      : 'nav-tab whitespace-nowrap px-3.5 py-2.5 text-sm font-bold border-b-2 transition border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1.5';
  });

  // Review badge count for current mode
  const qs = getCurrentQuestions();
  const revCount = qs.filter(q => state.progress[q.id] === 'X' || state.progress[q.id] === 'M').length;
  $('navReviewBadge').textContent = revCount;
}

  

export function switchTab(tab) {
  state.tab = tab;
  state.activeQId = null;
  if (tab !== 'quiz' && state.quiz.intervalId) {
    // Keep timer running only if user is in active quiz
  }
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function initHeader() {
  applyTheme();

  $('themeToggleBtn').onclick = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    persist();
  };
  $('brandHomeBtn').onclick = () => switchTab('home');
  $('modeWrittenBtn').onclick = () => { if (state.mode !== 'written') { state.mode = 'written'; state.activeQId = null; state.qFilter.part = 'ALL'; persist(); render(); } };
  $('modeMcqBtn').onclick = () => { if (state.mode !== 'mcq') { state.mode = 'mcq'; state.activeQId = null; state.qFilter.part = 'ALL'; persist(); render(); } };
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });
}
