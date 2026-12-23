import n1 from './n1.js';
import n2 from './n2.js';
import n3 from './n3.js';
import n4 from './n4.js';

// 과목별 이론노트. 장(chapter)의 topics로 문항과 이어져요.
export const NOTES = [n1, n2, n3, n4];

export const findNote = no => NOTES.find(n => String(n.no) === String(no));

// "과목번호|문항 topic" → { no, chapter }
export const CHAPTER_BY_TOPIC = Object.fromEntries(
  NOTES.flatMap(n => n.chapters.flatMap(c => c.topics.map(t => [`${n.no}|${t}`, { no: n.no, chapter: c }])))
);

export const chapterOf = q => CHAPTER_BY_TOPIC[`${q.subjectNo}|${q.topic}`] || null;
