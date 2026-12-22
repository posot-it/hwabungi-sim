import 'katex/dist/katex.min.css';
import './styles.css';

import { QUESTIONS_URL } from './config.js';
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

$('questionsLink').href = QUESTIONS_URL;
initRouter();
