export const WRITTEN_PARTS = [
  { name: '크로마토그래피', desc: '분리도, 이론단수, 머무름 인자, GC/HPLC 검출기' },
  { name: '구조분석', desc: 'IR, NMR, MS 원리와 스펙트럼 해석' },
  { name: 'EDTA 및 적정', desc: '착화적정, 가리움제, 산염기, 산화환원 적정' },
  { name: '열분석', desc: 'TGA, DTA, DSC 곡선 해석' },
  { name: '검량법과 분석오차', desc: '검량선, 표준첨가법, t·Q 검정, 통계' },
  { name: '전기화학', desc: 'Nernst 식, 전위차법, 이온 선택성 전극' },
  { name: '분석계획 수립', desc: '정량분석 단계, 유리기구, 농도 환산, 화학식' },
  { name: '원자분광·XRF', desc: 'AAS 방해와 대책, 매트릭스 변형제, XRF' },
  { name: '안전 및 환경', desc: 'MSDS, GHS, 폐액, 노출기준, 수질 지표' }
];

export const MCQ_SUBJECTS = [
  { name: '1과목 화학분석의 이해와 환경·안전관리', target: 20, desc: '화학 기초, 실험실 안전, 폐기물 및 환경 관리' },
  { name: '2과목 분석계획 수립과 분석화학기초', target: 20, desc: 'EDTA 및 적정, 검량법과 분석오차 (실기 연계 높음)' },
  { name: '3과목 화학물질 특성분석', target: 20, desc: '크로마토그래피, 전기화학, 열분석 (실기 연계 높음)' },
  { name: '4과목 화학물질 구조분석 및 표면 분석', target: 20, desc: 'NMR, IR, MS 구조분석 및 표면분석 기초' }
];

export const WRITTEN_UNITS = [
  { unit: 1, name: '1. 분석계획 수립', weight: '비중 적음', weightCls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300', subtopics: '기본 용어·유리기구, 정량분석 단계, 분석시험방법, 농도, 화학식 표시' },
  { unit: 2, name: '2. 시험법 밸리데이션', weight: '비중 보통', weightCls: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300', subtopics: '매트릭스변형제/화학적 방해, 산염기, 통계(검량법·오차), 가리움제, 산화환원·EDTA 적정' },
  { unit: 3, name: '3. 화학물질 특성 및 구조분석', weight: '비중 높음 · 크로마토그래피', weightCls: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300', subtopics: '구조분석법(NMR·IR·MS 원리), 크로마토그래피(GC/LC), 전위차법' },
  { unit: 4, name: '4. 분석결과 해석', weight: '비중 높음 · IR/NMR 1/3', weightCls: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300', subtopics: 'Spectrum 해석 방법, XRF(X선 형광), IR, 열분석(TA), NMR' },
  { unit: 5, name: '5. 안전 및 환경 관리', weight: '비중 적음', weightCls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300', subtopics: '물질안전보건자료(MSDS), 화학물질의 분류, 환경관리' }
];
