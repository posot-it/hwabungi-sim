import DEFAULT_WRITTEN_QUESTIONS from './data/writtenQuestions.json';
import { MCQ_SUBJECTS, WRITTEN_PARTS } from './data/catalog.js';
import { DEFAULT_MCQ_QUESTIONS } from './data/mcqQuestions.js';
import { DEFAULT_THEORY } from './data/theoryCards.js';

const STORAGE_KEY = 'hwabungi_study_v2';
const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // localStorage unavailable (private mode, quota exceeded)
  }
  return {};
};
const saved = loadState();

export const state = {
  mode: saved.mode || 'written', // 'written' | 'mcq'
  tab: 'home',                   // 'home' | 'theory' | 'questions' | 'quiz' | 'review'
  theme: saved.theme || 'light',
  dDayDate: saved.dDayDate || '2027-04-24',
  dDayLabel: saved.dDayLabel || '2027 화분기 시험',
  progress: saved.progress || {},     // { [qId]: 'O' | 'X' | 'M' }
  memos: saved.memos || {},           // { [qId]: string }
  theoryDone: saved.theoryDone || {}, // { [tId]: boolean }
  writtenQs: (saved.isCustomQ && saved.writtenQs) || DEFAULT_WRITTEN_QUESTIONS,
  mcqQs: DEFAULT_MCQ_QUESTIONS,
  theory: (saved.isCustomT && saved.theory) || DEFAULT_THEORY,
  isCustomQ: !!saved.isCustomQ,
  isCustomT: !!saved.isCustomT,

  // UI transient state
  qFilter: { viewBy: 'part', part: 'ALL', unit: 'ALL', level: 'ALL', status: 'ALL', keyword: 'ALL', search: '', source: 'ALL' },
  homeViewBy: 'part', // 'part' | 'unit'
  tFilter: { category: 'ALL', round: 'ALL', search: '', focusMode: false, focusIdx: 0 },
  activeQId: null,
  activeQOrigin: 'questions', // 'questions' | 'review'
  answerRevealed: false,
  mcqPicked: null,
  quiz: { active: false, finished: false, items: [], idx: 0, answers: {}, timerSec: 0, useTimer: true, intervalId: null, filterBy: 'part', partsSelected: [], unitsSelected: [], count: 15 }
};

export const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      mode: state.mode,
      theme: state.theme,
      dDayDate: state.dDayDate,
      dDayLabel: state.dDayLabel,
      progress: state.progress,
      memos: state.memos,
      theoryDone: state.theoryDone,
      writtenQs: state.isCustomQ ? state.writtenQs : undefined,
      theory: state.isCustomT ? state.theory : undefined,
      isCustomQ: state.isCustomQ,
      isCustomT: state.isCustomT
    }));
  } catch {
    // localStorage unavailable (private mode, quota exceeded)
  }
};

export const getCurrentQuestions = () => (state.mode === 'written' ? state.writtenQs : state.mcqQs);
export const getCurrentGroups = () => (state.mode === 'written' ? WRITTEN_PARTS : MCQ_SUBJECTS);
