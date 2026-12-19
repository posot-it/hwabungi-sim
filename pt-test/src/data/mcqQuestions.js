/* 필기 모드 샘플 객관식 6문항 (1~4과목) */
export const DEFAULT_MCQ_QUESTIONS = [
  {
    id: 'M01', part: '1과목 화학분석의 이해와 환경·안전관리', level: '하', keywords: ['실험실 안전', 'MSDS'], type: 'mcq',
    question: '실험실에서 강산(황산, 질산 등)을 묽힐 때 올바른 작업 방법은?',
    choices: ['강산에 물을 천천히 붓는다.', '다량의 물에 강산을 천천히 붓는다.', '밀폐된 용기에 한꺼번에 섞는다.', '후드 밖 실험대에서 빠르게 흔든다.'],
    answerIndex: 1,
    explanation: '강산 희석 시 큰 용해열이 발생하므로, 열용량이 큰 물에 산을 조금씩 천천히 부어 튀어 오르는 사고를 예방해야 합니다.'
  },
  {
    id: 'M02', part: '1과목 화학분석의 이해와 환경·안전관리', level: '중', keywords: ['폐액 분리수거', '안전관리'], type: 'mcq',
    question: '유기 폐액 분리수거 시 할로젠계 유기 폐액에 해당하는 물질은?',
    choices: ['아세톤(Acetone)', '에탄올(Ethanol)', '클로로포름(Chloroform)', '헥세인(Hexane)'],
    answerIndex: 2,
    explanation: '클로로포름($\\text{CHCl}_3$)은 염소(Cl)를 포함하므로 할로젠계 유기 폐액으로 별도 분리 배출해야 합니다.'
  },
  {
    id: 'M03', part: '2과목 분석계획 수립과 분석화학기초', level: '중', keywords: ['유효숫자', '오차'], type: 'mcq',
    question: '다음 계산 결과를 유효숫자 규칙에 맞게 올바르게 나타낸 것은? $12.11 + 18.0 + 1.013$',
    choices: ['31.123', '31.12', '31.1', '31'],
    answerIndex: 2,
    explanation: '덧셈·뺄셈에서는 소수점 이하 자릿수가 가장 적은 값($18.0$, 소수 첫째 자리)에 맞추어 반올림하므로 $31.1$입니다.'
  },
  {
    id: 'M04', part: '3과목 화학물질 특성분석', level: '중', keywords: ['크로마토그래피', '검출기'], type: 'mcq',
    question: '기체크로마토그래피(GC)에서 할로젠화 화합물이나 농약류 분석에 극도로 높은 감도를 보이는 검출기는?',
    choices: ['TCD (열전도도 검출기)', 'FID (불꽃이온화 검출기)', 'ECD (전자포획 검출기)', 'RI (굴절률 검출기)'],
    answerIndex: 2,
    explanation: 'ECD는 전기음성도가 큰 할로젠, 니트로기, 인산 에스터 등을 포함한 화합물에 선택적이고 매우 높은 감도를 가집니다.'
  },
  {
    id: 'M05', part: '3과목 화학물질 특성분석', level: '중', keywords: ['Beer-Lambert', '흡광광도법'], type: 'mcq',
    question: '비어-람베르트 법칙 $A = \\varepsilon b c$에서 어떤 용액의 투광도($T$)가 $10\\%$일 때 흡광도($A$)는?',
    choices: ['0.1', '0.5', '1.0', '2.0'],
    answerIndex: 2,
    explanation: '$A = -\\log T = -\\log(0.10) = 1.0$입니다.'
  },
  {
    id: 'M06', part: '4과목 화학물질 구조분석 및 표면 분석', level: '상', keywords: ['표면분석', 'XPS'], type: 'mcq',
    question: '고체 표면에 X-선을 조사하여 방출되는 광전자의 운동에너지를 측정함으로써 표면의 원소 조성과 화학적 결합 상태를 분석하는 기기는?',
    choices: ['XPS (ESCA)', 'TG-DTA', 'GC-MS', 'ICP-OES'],
    answerIndex: 0,
    explanation: 'XPS(X-ray Photoelectron Spectroscopy)는 광전효과를 이용해 표면 수 nm 이내의 원소 조성 및 산화 상태를 분석합니다.'
  }
];
