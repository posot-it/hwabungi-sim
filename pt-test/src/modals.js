import DEFAULT_WRITTEN_QUESTIONS from './data/writtenQuestions.json';
import { DEFAULT_MCQ_QUESTIONS } from './data/mcqQuestions.js';
import { DEFAULT_THEORY } from './data/theoryCards.js';
import { render } from './router.js';
import { persist, state } from './state.js';
import { $, showToast } from './utils/dom.js';

const openModal = id => { $(id).classList.remove('hidden'); $(id).classList.add('flex'); };
const closeAllModals = () => {
  ['modalDDay', 'modalImport'].forEach(id => {
    $(id).classList.add('hidden');
    $(id).classList.remove('flex');
  });
};

let importType = 'questions';

function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i], next = text[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') { cell += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      row.push(cell.trim()); cell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
  }
  if (!rows.length) return [];
  const headers = rows[0].map(h => h.replace(/^\uFEFF/, '').trim());
  return rows.slice(1).map(r => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = r[idx] ?? ''; });
    return obj;
  });
}

function handleCsvFile(file) {
  const reader = new FileReader();
  reader.onload = e => {
    const records = parseCSV(e.target.result);
    if (!records.length) {
      $('importStatus').className = 'mt-3 text-xs font-bold text-rose-600';
      $('importStatus').textContent = 'CSV에서 데이터를 읽지 못했습니다.';
      return;
    }
    if (importType === 'questions') {
      const UNIT_OF = { '크로마토그래피': 3, '구조분석': 4, '열분석': 4, 'EDTA 및 적정': 2, '검량법과 분석오차': 2, '전기화학': 3, '분석계획 수립': 1, '원자분광·XRF': 2, '안전 및 환경': 5 };
      const seen = new Set();
      const imported = records.map((r, i) => {
        const part = r['파트'] || r['part'] || '크로마토그래피';
        let id = (r['문제번호'] || r['id'] || `Q${String(i + 1).padStart(2, '0')}`).replace(/\.$/, '');
        if (seen.has(id)) id = `${part.slice(0, 2)}-${id}`;
        let k = 2; const base = id; while (seen.has(id)) id = `${base}-${k++}`;
        seen.add(id);
        return {
        id,
        part,
        source: '기출',
        unit: Number(r['단원'] || r['unit']) || UNIT_OF[part] || undefined,
        subtopic: r['세부단원'] || r['subtopic'] || '',
        level: r['난이도'] || r['level'] || '중',
        keywords: (r['핵심 키워드'] || r['keywords'] || '').split(/[,;/]/).map(x => x.trim()).filter(Boolean),
        type: 'written',
        question: r['문제'] || r['question'] || '',
        answer: r['정답'] || r['answer'] || '',
        explanation: r['해설'] || r['explanation'] || ''
      };}).filter(q => q.question);
      state.writtenQs = imported.concat(DEFAULT_WRITTEN_QUESTIONS.filter(q => q.source === '예상'));
      state.isCustomQ = true;
      $('importStatus').className = 'mt-3 text-xs font-bold text-emerald-600';
      $('importStatus').textContent = `✓ 기출 문제 ${imported.length}문항을 불러왔어요 (예상문제 포함 총 ${state.writtenQs.length}문항).`;
    } else {
      state.theory = records.map((r, i) => ({
        id: r['문제번호'] || r['id'] || `T${String(i + 1).padStart(2, '0')}`,
        term: r['문제'] || r['문제(용어)'] || r['term'] || '',
        desc: r['답안'] || r['답안(설명)'] || r['desc'] || '',
        category: r['유형'] || r['category'] || '이론',
        round: r['회차'] || r['round'] || ''
      })).filter(t => t.term);
      state.isCustomT = true;
      $('importStatus').className = 'mt-3 text-xs font-bold text-emerald-600';
      $('importStatus').textContent = `✓ 이론 카드 ${state.theory.length}개를 성공적으로 불러왔습니다!`;
    }
    persist();
    render();
  };
  reader.readAsText(file, 'UTF-8');
}

function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function initModals() {
  document.querySelectorAll('.close-modal').forEach(b => b.onclick = closeAllModals);
  ['modalDDay', 'modalImport'].forEach(id => {
    $(id).onclick = e => { if (e.target === $(id)) closeAllModals(); };
  });

  // D-Day modal
  $('dDayBtn').onclick = () => {
    $('dDayLabelIn').value = state.dDayLabel;
    $('dDayDateIn').value = state.dDayDate;
    openModal('modalDDay');
  };

  // 풀이 기록 초기화
  $('resetProgressBtn').onclick = () => {
    if (!confirm('O · X · 모름 기록과 메모, 이론 카드 체크를 모두 지울까요? 되돌릴 수 없어요.')) return;
    state.progress = {};
    state.memos = {};
    state.theoryDone = {};
    persist();
    showToast('풀이 기록을 모두 지웠어요.');
    render();
  };
  $('saveDDayBtn').onclick = () => {
    state.dDayLabel = $('dDayLabelIn').value.trim() || '화분기 시험';
    state.dDayDate = $('dDayDateIn').value;
    persist();
    closeAllModals();
    showToast('시험 D-Day가 저장되었습니다.');
    render();
  };

  // CSV Importer modal
  $('impTypeQ').onclick = () => {
    importType = 'questions';
    $('impTypeQ').className = 'flex-1 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white';
    $('impTypeT').className = 'flex-1 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
    $('impColHint').textContent = '인식 컬럼: 문제번호, 파트, 단원(unit), 세부단원, 난이도, 핵심 키워드, 문제, 정답, 해설';
  };
  $('impTypeT').onclick = () => {
    importType = 'theory';
    $('impTypeT').className = 'flex-1 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white';
    $('impTypeQ').className = 'flex-1 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
    $('impColHint').textContent = '인식 컬럼: 문제(용어), 답안(설명), 유형, 회차, 문제번호';
  };

  const dropZone = $('dropZone');
  const csvIn = $('csvFileIn');
  dropZone.onclick = () => csvIn.click();
  dropZone.ondragover = e => { e.preventDefault(); dropZone.classList.add('border-blue-500'); };
  dropZone.ondragleave = () => dropZone.classList.remove('border-blue-500');
  dropZone.ondrop = e => {
    e.preventDefault();
    dropZone.classList.remove('border-blue-500');
    if (e.dataTransfer.files[0]) handleCsvFile(e.dataTransfer.files[0]);
  };
  csvIn.onchange = e => { if (e.target.files[0]) handleCsvFile(e.target.files[0]); };

  $('exportQJsonBtn').onclick = () => downloadJson('questions.json', state.writtenQs);
  $('exportTJsonBtn').onclick = () => downloadJson('theory.json', state.theory);
  $('resetSampleBtn').onclick = () => {
    state.writtenQs = DEFAULT_WRITTEN_QUESTIONS;
    state.mcqQs = DEFAULT_MCQ_QUESTIONS;
    state.theory = DEFAULT_THEORY;
    state.isCustomQ = false;
    state.isCustomT = false;
    persist();
    $('importStatus').className = 'mt-3 text-xs font-bold text-blue-600';
    $('importStatus').textContent = '기본 데이터(기출 250 + 예상 50)로 되돌렸어요.';
    render();
  };
}
