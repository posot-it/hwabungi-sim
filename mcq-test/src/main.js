import 'katex/dist/katex.min.css';
import './styles.css';

import { PRACTICAL_URL, THEORY_URL } from './config.js';
import { initRouter } from './router.js';
import { persist, state } from './state.js';
import { $ } from './utils/dom.js';

const applyTheme = () => document.documentElement.classList.toggle('dark', state.theme === 'dark');
applyTheme();
$('themeToggleBtn').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  persist();
});

$('theoryLink').href = THEORY_URL;
$('practicalLink').href = PRACTICAL_URL;
initRouter();
