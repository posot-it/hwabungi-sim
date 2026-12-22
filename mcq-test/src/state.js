const STORAGE_KEY = 'hwabungi_mcq_v1';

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
  // 문항별 풀이 기록 { [id]: { ok: 마지막 정답 여부, tries, wrongs } }
  rec: saved.rec || {},
  // 화면별 현재 문항 위치 { [listKey]: index }
  pos: saved.pos || {},
  // 진행 중이거나 끝난 모의고사 { ids, picks, startedAt, submittedAt }
  exam: saved.exam || null,
  // 지난 모의고사 점수 [{ at, total, bySubject: [점수...], pass }]
  history: saved.history || [],
  // 연습 화면에서 이번에 고른 보기 (저장 안 함)
  picked: {},
  examWrongOnly: true
};

export const persist = () => {
  try {
    const { theme, rec, pos, exam, history } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, rec, pos, exam, history }));
  } catch {
    // localStorage unavailable (private mode, quota exceeded)
  }
};

export function record(id, ok) {
  const r = state.rec[id] || { ok: false, tries: 0, wrongs: 0 };
  r.ok = ok;
  r.tries += 1;
  if (!ok) r.wrongs += 1;
  state.rec[id] = r;
}
