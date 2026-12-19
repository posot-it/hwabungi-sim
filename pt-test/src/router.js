import { syncHeader } from './header.js';
import { state } from './state.js';
import { $ } from './utils/dom.js';
import { renderMath } from './utils/format.js';
import { renderHome } from './views/home.js';
import { renderQuestions } from './views/questions.js';
import { renderQuiz } from './views/quiz.js';
import { renderReview } from './views/review.js';
import { renderTheory } from './views/theory.js';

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
