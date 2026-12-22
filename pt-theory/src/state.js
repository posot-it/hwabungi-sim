const STORAGE_KEY = 'hwabungi_theory_v1';

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};
const saved = load();

export const state = {
  theme: saved.theme || 'light',
  done: saved.done || {}, // { [cardId]: true }
  cardFilter: { part: 'ALL', search: '', onlyTodo: false, focusMode: false, focusIdx: 0 }
};

export const persist = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: state.theme, done: state.done }));
  } catch {
    // localStorage unavailable (private mode, quota exceeded)
  }
};
