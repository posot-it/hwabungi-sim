import { renderQuiz } from './quiz.js';

export function renderPractice(root, subject, rerender) {
  renderQuiz(root, {
    key: `s${subject.no}`,
    title: `${subject.no}과목 ${subject.name}`,
    subtitle: subject.desc,
    questions: subject.questions,
    rerender
  });
}
