import s1 from './s1-chemistry-safety.js';
import s2 from './s2-planning-basics.js';
import s3 from './s3-properties.js';
import s4 from './s4-structure.js';

// 문항 id로 정해지는 순서로 보기를 섞어요. 데이터 파일은 정답을 아무 자리에나 써도 되고,
// 화면에서는 정답 위치가 고르게 퍼져요. 같은 문항은 언제 열어도 같은 순서예요.
// 보기가 모두 숫자로 시작하면(예: 0.1 M, +3, 약 0.33 mol) 섞지 않고 작은 값부터 늘어놔요.
const leadingNumber = c => {
  const m = /^(?:약\s*)?([+−-]?\d+(?:\.\d+)?)/.exec(c);
  return m ? Number(m[1].replace('−', '-')) : NaN;
};

function shuffleChoices(id, choices, answer) {
  const nums = choices.map(leadingNumber);
  if (nums.every(n => !Number.isNaN(n))) {
    const order = choices.map((_, i) => i).sort((x, y) => nums[x] - nums[y]);
    return { choices: order.map(i => choices[i]), answer: order.indexOf(answer) };
  }
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const rand = () => { // mulberry32
    h = (h + 0x6d2b79f5) >>> 0;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const order = choices.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { choices: order.map(i => choices[i]), answer: order.indexOf(answer) };
}

// 필기 4과목 (과목당 20문항, 총 80문항, 2시간)
export const SUBJECTS = [s1, s2, s3, s4].map(s => ({
  ...s,
  questions: s.questions.map(({ a, choices, ...q }) => ({ ...q, ...shuffleChoices(q.id, choices, a - 1), subjectNo: s.no }))
}));

export const ALL_QUESTIONS = SUBJECTS.flatMap(s => s.questions);
export const QUESTION_BY_ID = Object.fromEntries(ALL_QUESTIONS.map(q => [q.id, q]));
export const EXAM_PER_SUBJECT = 20;

export const findSubject = key => SUBJECTS.find(s => String(s.no) === String(key));

// 이론 사이트 파트 이름 (문항의 theory 값 → 이론 사이트 #/part/<id>)
export const THEORY_PARTS = {
  chroma: '크로마토그래피',
  structure: '구조분석',
  titration: 'EDTA 및 적정',
  thermal: '열분석',
  calibration: '검량법과 분석오차',
  electrochem: '전기화학',
  planning: '분석계획 수립',
  atomic: '원자분광·XRF',
  safety: '안전 및 환경'
};
