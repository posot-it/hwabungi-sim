import { syncHeader } from './header.js';
import { state } from './state.js';
import { $ } from './utils/dom.js';
import { renderMath } from './utils/format.js';
import { renderHome } from './views/home.js';
import { renderQuestions } from './views/questions.js';
import { renderQuiz } from './views/quiz.js';
import { renderReview } from './views/review.js';
import { renderTheory } from './views/theory.js';

export function switchTab(tab) {
  state.tab = tab;
  state.activeQId = null;
  if (tab !== 'quiz' && state.quiz.intervalId) {
    // Keep timer running only if user is in active quiz
  }
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function render() {
  syncHeader();
  const root = $('appRoot');
  if (state.tab === 'home') renderHome(root);
  else if (state.tab === 'theory') renderTheory(root);
  else if (state.tab === 'questions') renderQuestions(root);
  else if (state.tab === 'quiz') renderQuiz(root);
  else if (state.tab === 'review') renderReview(root);
  renderMath(root);
}
