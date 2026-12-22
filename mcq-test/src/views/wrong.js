import { ALL_QUESTIONS } from '../data/subjects/index.js';
import { state } from '../state.js';
import { renderQuiz } from './quiz.js';

// 마지막으로 틀린 문항. 이번에 다시 맞힌 문항은 새로고침 전까지 남겨 둬서 번호가 갑자기 바뀌지 않게 해요.
export function renderWrong(root, rerender) {
  const questions = ALL_QUESTIONS.filter(q => (state.rec[q.id] && !state.rec[q.id].ok) || (q.id in state.picked && state.rec[q.id]?.wrongs));
  renderQuiz(root, {
    key: 'wrong',
    title: '오답노트',
    subtitle: `마지막으로 틀린 문항을 모았어요. 다시 맞히면 다음에 열 때 빠져요. (지금 ${questions.length}문항)`,
    questions,
    rerender,
    empty: `<div class="study-card p-6 text-sm text-slate-500 dark:text-slate-400">아직 틀린 문항이 없어요. <a href="#/subject/1" class="font-bold text-violet-600">과목별 풀기</a>나 <a href="#/exam" class="font-bold text-violet-600">모의고사</a>를 먼저 풀어 보세요.</div>`
  });
}
