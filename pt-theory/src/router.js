import { findPart, PARTS } from './data/parts/index.js';
import { persist } from './state.js';
import { $ } from './utils/dom.js';
import { renderMath } from './utils/format.js';
import { renderCards } from './views/cards.js';
import { renderHome } from './views/home.js';
import { renderPart } from './views/part.js';

// 주소 예: #/ (홈), #/cards (암기 카드), #/part/chroma (파트), #/part/chroma/2 (파트의 2번째 주제)
function parseHash() {
  const [, kind, key, sub] = decodeURIComponent(location.hash.replace(/^#/, '')).split('/');
  if (kind === 'cards') return { view: 'cards' };
  if (kind === 'part') {
    const part = findPart(key);
    if (part) return { view: 'part', part, sub };
  }
  return { view: 'home' };
}

function syncNav(route) {
  const current = route.view === 'part' ? route.part.id : route.view;
  document.querySelectorAll('#mainNav a').forEach(a => {
    const active = a.dataset.nav === current;
    a.className = `nav-tab whitespace-nowrap px-3 py-2.5 text-sm font-bold border-b-2 transition ${active ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`;
  });
}

export function render({ scroll = false } = {}) {
  const route = parseHash();
  const root = $('appRoot');
  const rerender = () => { persist(); render(); };
  if (route.view === 'cards') renderCards(root, rerender);
  else if (route.view === 'part') renderPart(root, route.part, rerender);
  else renderHome(root);
  renderMath(root);
  syncNav(route);

  if (!scroll) return;
  const target = route.view === 'part' && route.sub ? $(route.sub === 'cards' ? 'sec-cards' : `sec-${route.sub}`) : null;
  if (target) target.scrollIntoView({ behavior: 'smooth' });
  else window.scrollTo({ top: 0 });
}

export function initRouter() {
  $('mainNav').innerHTML = [
    { nav: 'home', href: '#/', label: '홈' },
    ...PARTS.map(p => ({ nav: p.id, href: `#/part/${p.id}`, label: p.name })),
    { nav: 'cards', href: '#/cards', label: '암기 카드' }
  ].map(t => `<a data-nav="${t.nav}" href="${t.href}">${t.label}</a>`).join('');
  window.addEventListener('hashchange', () => render({ scroll: true }));
  render({ scroll: true });
}
