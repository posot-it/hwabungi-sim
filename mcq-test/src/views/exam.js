import { EXAM_PER_SUBJECT, QUESTION_BY_ID, SUBJECTS } from '../data/subjects/index.js';
import { persist, record, state } from '../state.js';
import { esc } from '../utils/dom.js';
import { formatRich } from '../utils/format.js';
import { CHOICE_BASE, choiceClass, choicesHtml, explanationHtml, topicBadge } from './question.js';

const LIMIT_MIN = 120;
let timer = null;

const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function startExam() {
  const ids = SUBJECTS.flatMap(s => shuffle(s.questions).slice(0, EXAM_PER_SUBJECT).map(q => q.id));
  state.exam = { ids, picks: {}, startedAt: Date.now(), submittedAt: null };
}

// 과목별 100점 환산 점수, 합격 = 모든 과목 40점 이상 + 평균 60점 이상
export function scoreExam(exam) {
  const bySubject = SUBJECTS.map(s => {
    const qs = exam.ids.map(id => QUESTION_BY_ID[id]).filter(q => q && q.subjectNo === s.no);
    const right = qs.filter(q => exam.picks[q.id] === q.answer).length;
    return { no: s.no, name: s.name, right, total: qs.length, score: qs.length ? Math.round((right / qs.length) * 100) : 0 };
  });
  const avg = Math.round(bySubject.reduce((a, b) => a + b.score, 0) / bySubject.length);
  const pass = avg >= 60 && bySubject.every(b => b.score >= 40);
  return { bySubject, avg, pass };
}

const fmtTime = ms => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export function renderExam(root, rerender) {
  clearInterval(timer);
  const exam = state.exam;
  if (!exam) return renderIntro(root, rerender);
  if (exam.submittedAt) return renderResult(root, rerender);
  return renderSheet(root, rerender);
}

function renderIntro(root, rerender) {
  root.innerHTML = `
    <div class="space-y-4">
      <div>
        <a href="#/" class="text-xs font-bold text-slate-500 hover:text-violet-600">← 홈</a>
        <h2 class="mt-1 text-xl sm:text-2xl font-extrabold">모의고사</h2>
      </div>
      <section class="study-card p-5 sm:p-6 space-y-3 text-sm">
        <p>과목마다 ${EXAM_PER_SUBJECT}문항씩 무작위로 뽑아 실제 시험처럼 <b>${SUBJECTS.length * EXAM_PER_SUBJECT}문항, ${LIMIT_MIN}분</b>으로 풀어요.</p>
        <ul class="list-disc pl-5 text-slate-600 dark:text-slate-300 space-y-1">
          <li>다 풀고 제출하면 과목별 점수와 해설이 나와요.</li>
          <li>합격 기준: 모든 과목 40점 이상, 평균 60점 이상</li>
          <li>창을 닫아도 푼 답은 이 브라우저에 남아 있어요.</li>
        </ul>
        <button type="button" id="startBtn" class="px-5 py-2.5 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white">시작하기</button>
      </section>
      ${historyHtml()}
    </div>`;
  root.querySelector('#startBtn').addEventListener('click', () => { startExam(); rerender({ scroll: true }); });
}

function historyHtml() {
  if (!state.history.length) return '';
  return `
    <section class="study-card p-5">
      <h3 class="font-extrabold mb-2">지난 기록</h3>
      <ul class="text-sm space-y-1">
        ${state.history.slice(-10).reverse().map(h => `
          <li class="flex flex-wrap items-center gap-2">
            <span class="font-mono text-xs text-slate-400">${esc(new Date(h.at).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' }))}</span>
            <span class="font-bold">평균 ${h.avg}점</span>
            <span class="text-xs text-slate-500">(${h.scores.join(' / ')})</span>
            <span class="px-2 py-0.5 rounded-md text-[11px] font-bold ${h.pass ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'}">${h.pass ? '합격' : '불합격'}</span>
          </li>`).join('')}
      </ul>
    </section>`;
}

function renderSheet(root, rerender) {
  const exam = state.exam;
  const qs = exam.ids.map(id => QUESTION_BY_ID[id]).filter(Boolean);
  let n = 0;
  root.innerHTML = `
    <div class="space-y-4 pb-24">
      <div class="flex items-end justify-between gap-2">
        <div>
          <h2 class="text-xl sm:text-2xl font-extrabold">모의고사</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">${qs.length}문항 · ${LIMIT_MIN}분 · 보기를 누르면 답이 저장돼요</p>
        </div>
        <button type="button" id="quitBtn" class="text-xs font-bold text-slate-400 hover:text-rose-600">그만두기</button>
      </div>
      ${SUBJECTS.map(s => {
        const sq = qs.filter(q => q.subjectNo === s.no);
        return `
          <section>
            <h3 class="sticky top-[108px] z-10 py-2 bg-[var(--bg)] text-sm font-extrabold text-violet-700 dark:text-violet-400">${s.no}과목 ${esc(s.name)}</h3>
            <div class="space-y-3">
              ${sq.map(q => {
                n += 1;
                return `
                  <article class="study-card p-4 sm:p-5" id="q-${esc(q.id)}">
                    <div class="text-[15px] font-semibold leading-relaxed mb-3"><span class="font-mono text-violet-600 mr-1">${n}.</span>${formatRich(q.q)}</div>
                    ${choicesHtml(q, { picked: exam.picks[q.id] ?? null, btnClass: 'exam-choice' })}
                  </article>`;
              }).join('')}
            </div>
          </section>`;
      }).join('')}
    </div>
    <div class="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800">
      <div class="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div class="text-sm">
          <span class="font-bold"><span id="answeredCount">0</span> / ${qs.length}</span>
          <span class="ml-2 font-mono text-slate-500" id="examTimer"></span>
        </div>
        <button type="button" id="submitBtn" class="px-4 py-2 rounded-xl text-sm font-bold bg-violet-600 hover:bg-violet-700 text-white">제출하기</button>
      </div>
    </div>`;

  const answered = () => qs.filter(q => exam.picks[q.id] !== undefined).length;
  const updateCount = () => { root.querySelector('#answeredCount').textContent = answered(); };
  updateCount();

  root.querySelectorAll('.exam-choice').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.qid;
    const q = QUESTION_BY_ID[id];
    exam.picks[id] = Number(btn.dataset.idx);
    root.querySelectorAll(`.exam-choice[data-qid="${CSS.escape(id)}"]`).forEach(b => {
      const i = Number(b.dataset.idx);
      b.className = `exam-choice ${CHOICE_BASE} ${choiceClass({ picked: exam.picks[id], answer: q.answer, i, reveal: false })}`;
    });
    persist();
    updateCount();
    resetSubmit();
  }));

  const submitBtn = root.querySelector('#submitBtn');
  let armed = false;
  const resetSubmit = () => { armed = false; submitBtn.textContent = '제출하기'; };
  submitBtn.addEventListener('click', () => {
    const left = qs.length - answered();
    if (left > 0 && !armed) {
      armed = true;
      submitBtn.textContent = `안 푼 ${left}문항, 그래도 제출`;
      return;
    }
    submit(rerender);
  });

  const quitBtn = root.querySelector('#quitBtn');
  quitBtn.addEventListener('click', () => {
    if (quitBtn.dataset.armed) { state.exam = null; rerender({ scroll: true }); return; }
    quitBtn.dataset.armed = '1';
    quitBtn.textContent = '정말 그만둘까요? 한 번 더 누르면 지워져요';
  });

  const tick = () => {
    const el = document.getElementById('examTimer');
    if (!el) { clearInterval(timer); return; }
    const left = exam.startedAt + LIMIT_MIN * 60000 - Date.now();
    el.textContent = left > 0 ? `남은 시간 ${fmtTime(left)}` : '시간 끝! 제출해 주세요';
    el.classList.toggle('text-rose-600', left < 10 * 60000);
  };
  tick();
  timer = setInterval(tick, 1000);
}

function submit(rerender) {
  const exam = state.exam;
  exam.submittedAt = Date.now();
  // 안 푼 문항은 점수에서는 오답이지만, 오답노트에는 실제로 고른 문항만 남겨요.
  exam.ids.filter(id => id in exam.picks).forEach(id => record(id, exam.picks[id] === QUESTION_BY_ID[id]?.answer));
  const r = scoreExam(exam);
  state.history.push({ at: exam.submittedAt, avg: r.avg, scores: r.bySubject.map(b => b.score), pass: r.pass });
  state.history = state.history.slice(-30);
  rerender({ scroll: true });
}

function renderResult(root, rerender) {
  const exam = state.exam;
  const r = scoreExam(exam);
  const qs = exam.ids.map(id => QUESTION_BY_ID[id]).filter(Boolean);
  const wrongOnly = state.examWrongOnly;
  const mins = Math.round((exam.submittedAt - exam.startedAt) / 60000);
  let n = 0;
  root.innerHTML = `
    <div class="space-y-4">
      <section class="study-card p-5 sm:p-6 text-white border-0 ${r.pass ? 'bg-gradient-to-br from-emerald-600 to-teal-700' : 'bg-gradient-to-br from-rose-600 to-pink-700'}">
        <div class="text-xs font-semibold opacity-90">모의고사 결과 · ${mins}분 걸림</div>
        <div class="mt-1 text-3xl font-extrabold">평균 ${r.avg}점 · ${r.pass ? '합격' : '불합격'}</div>
        <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          ${r.bySubject.map(b => `
            <div class="rounded-xl bg-white/15 p-3">
              <div class="text-[11px] font-bold opacity-90">${b.no}과목</div>
              <div class="text-xl font-extrabold">${b.score}점${b.score < 40 ? ' <span class="text-xs">과락</span>' : ''}</div>
              <div class="text-[11px] opacity-90">${b.right} / ${b.total}</div>
            </div>`).join('')}
        </div>
        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" id="againBtn" class="px-4 py-2 rounded-xl text-xs font-bold bg-white text-slate-800 hover:bg-slate-100">새 모의고사</button>
          <a href="#/wrong" class="px-4 py-2 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 border border-white/25">오답노트로</a>
        </div>
      </section>
      <div class="flex items-center justify-between">
        <h3 class="font-extrabold">문항별 해설</h3>
        <label class="text-xs font-bold flex items-center gap-1.5 cursor-pointer"><input type="checkbox" id="wrongOnly" ${wrongOnly ? 'checked' : ''}> 틀린 문항만</label>
      </div>
      <div class="space-y-3">
        ${qs.map(q => {
          n += 1;
          const picked = exam.picks[q.id] ?? null;
          if (wrongOnly && picked === q.answer) return '';
          return `
            <article class="study-card p-4 sm:p-5">
              <div class="flex flex-wrap items-center gap-2 mb-2"><span class="text-xs font-mono font-bold text-violet-600">${n}번 · ${q.subjectNo}과목</span>${topicBadge(q)}</div>
              <div class="text-[15px] font-semibold leading-relaxed mb-3">${formatRich(q.q)}</div>
              ${choicesHtml(q, { picked, reveal: true, btnClass: 'review-choice' })}
              ${explanationHtml(q, picked)}
            </article>`;
        }).join('') || '<div class="study-card p-5 text-sm text-slate-500">틀린 문항이 없어요!</div>'}
      </div>
      ${historyHtml()}
    </div>`;
  root.querySelector('#againBtn').addEventListener('click', () => { startExam(); rerender({ scroll: true }); });
  root.querySelector('#wrongOnly').addEventListener('change', e => { state.examWrongOnly = e.target.checked; rerender(); });
}
