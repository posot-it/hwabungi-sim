// 14단계 진행 데이터와 단계 목차 이름
export const STEPS = [
  {
    code: '기본기', title: '저울 사용 순서 & 정밀 계량 기초', loc: ['bal'],
    easy: '방풍문 개폐, 유산지 접기, 영점(TARE), 기류 안정화(*)를 직접 조작하며 저울 사용법을 익힙니다.',
    how: '아래 정밀 전자저울에서 유산지를 두 번 접어 올리고 → 방풍문을 닫은 뒤 TARE → 시약 1.0000 g을 정밀하게 달아 보세요.',
    type: 'balance_drill', bench: ['balance', 'paper', 'spoon', 'wasteR'], main: 'balance',
    weigh: ['kh', '1.0000', '연습용 표준시약'],
    tip: '유산지째로 영점을 맞춰야 시약 무게만 잴 수 있습니다. 문이 열려 있으면 기류로 소수점 넷째 자리가 흔들리니 읽을 땐 꼭 방풍문을 닫으세요.'
  },
  {
    code: 'A-1', title: '몰리브덴산암모늄 녹이기', loc: ['bal', 'seat'],
    easy: '인과 만나면 노랗게 변하는 발색시약의 첫 번째 재료를 물에 녹이는 단계입니다.',
    how: '몰리브덴산암모늄 13.50 g을 달아 250 mL 비커에 넣고, 증류수 150 mL 정도를 부어 유리막대로 저어 녹이세요.',
    type: 'pick', req: ['mo', 'b250', 'rod'], ok: ['b800'],
    weigh: ['mo', '13.50', '몰리브덴산암모늄'], main: 'b250', anim: 'mix', msg: '휘휘 저어 녹이는 중',
    tip: '다 녹은 용액은 A-3에서 부피플라스크로 옮깁니다. 다 쓴 250 mL 비커는 그 뒤로 폐액비커로 씁니다.'
  },
  {
    code: 'A-2', title: '메타바나드산암모늄 녹이기', loc: ['bal', 'seat'],
    easy: '발색시약의 두 번째 재료입니다. 이번엔 비커가 아니라 500 mL 부피플라스크에 바로 넣습니다.',
    how: '메타바나드산암모늄 0.56 g을 500 mL 부피플라스크에 넣고 증류수 150 mL 정도를 넣어 흔들어 녹이세요.',
    type: 'pick', req: ['va', 'f500'], ok: ['b800'],
    weigh: ['va', '0.56', '메타바나드산암모늄'], main: 'f500', anim: 'mix', msg: '흔들흔들',
    tip: '시약을 넣은 뒤 플라스크 목에 묻은 가루는 스퀴즈보틀 증류수로 씻어 내립니다.'
  },
  {
    code: 'A-2', title: '후드에서 질산 넣기', loc: ['hood'],
    easy: '질산은 냄새와 증기가 독해서, 공기를 빨아들이는 후드 안에서만 다룹니다.',
    how: '플라스크를 들고 후드로 가서, 메스실린더로 질산 25 mL를 재어 천천히 넣고 이어서 질산 100 mL를 더 넣으세요.',
    type: 'pick', req: ['hno3', 'f500'], ok: [], main: 'cyl', anim: 'pour', msg: '천천히 붓는 중',
    calc: ['이 단계에서 넣은 질산은 모두 몇 mL일까요?', 125, 'mL'],
    tip: '산은 천천히 넣기. 후드 밖으로 질산을 들고 나오지 않습니다.'
  },
  {
    code: 'A-3', title: '발색시약 완성', loc: ['seat'],
    easy: '두 재료 용액을 하나로 합쳐 발색시약 A(500 mL)를 만듭니다.',
    how: '실험대의 동작 버튼을 순서대로 눌러 500 mL를 채우세요.',
    type: 'order', bench: ['b250', 'f500', 'squeeze'], main: 'f500',
    acts: [
      ['A-1 몰리브덴 용액을 A-2 부피플라스크에 붓는다', 'pour:b250'],
      ['빈 비커를 증류수로 헹궈 그 물도 플라스크에 넣는다', 'pour:squeeze'],
      ['증류수로 표선까지 채운다', 'fill'],
      ['마개를 막고 위아래로 뒤집어 섞는다', 'flip']
    ],
    give: 'solA',
    tip: '표선은 눈높이에서, 오목하게 휜 액면(메니스커스)의 가장 아랫부분을 맞춥니다.'
  },
  {
    code: 'B-1', title: '1000 ppm 표준용액 만들기', loc: ['bal', 'seat'],
    easy: '농도를 정확히 아는 인 용액입니다. 이를 기준 삼아 미지시료 농도를 알아냅니다.',
    how: '1000 mL 부피플라스크에 KH₂PO₄ 1.9369 g을 정확히 달아 넣고 증류수로 녹인 뒤, 표선까지 채우고 뒤집어 섞으세요.',
    type: 'pick', req: ['kh', 'f1000'], ok: ['b800'],
    weigh: ['kh', '1.9369', '인산이수소칼륨 (KH₂PO₄)'], main: 'f1000', anim: 'flip', msg: '뒤집어 섞기',
    give: 's1000',
    tip: '1.9369 g은 순도 99 %로 계산한 값입니다. 이렇게 넣으면 P₂O₅ 기준 1000 ppm이 됩니다.'
  },
  {
    code: 'C-1', title: '미지시료 녹이기', loc: ['bal', 'hood', 'seat'],
    easy: '미지시료는 인산이수소암모늄(NH₄H₂PO₄)입니다. 소수점 넷째 자리까지 정밀 계량한 뒤 산을 가해 녹입니다.',
    how: '오늘 받은 공시량(0.2~0.3 g)만큼 미지시료를 저울대에서 정확히 달아 1000 mL 부피플라스크에 넣고 증류수로 녹입니다. 후드에서 염산 30 mL와 질산 10 mL를 넣고 표선까지 채워 섞으세요.',
    type: 'pick', req: ['unk', 'f1000', 'hcl', 'hno3'], ok: ['b800'],
    weigh: ['unk', null, '미지시료 (NH₄H₂PO₄)'], main: 'f1000', anim: 'flip', msg: '뒤집어 섞기',
    give: 'sC1',
    tip: '단 질량은 꼭 적어 두세요. 계량 완료 시 답안지에 자동으로 기록됩니다.'
  },
  {
    code: '피펫', title: '피펫필러 다루기 & 메니스커스 눈금 맞추기', loc: ['seat'],
    easy: 'A·S·E 3밸브 피펫필러로 고무구 공기를 빼고, 3배 확대경으로 메니스커스 하단을 0.00 표선에 맞추는 감각을 익힙니다.',
    how: '아래 피펫필러 시뮬레이터에서 [A]로 공기를 빼고 → [S]를 길게 눌러 표선 위까지 빨아올린 뒤 → [E]로 메니스커스를 표선에 맞추고 → 플라스크 기벽에 배출하세요.',
    type: 'pipette_drill', bench: ['filler', 'hp10', 'b250'], main: 'filler',
    pipCfg: { mode: 'whole', vol: 10, rinseReq: 0, sourceName: '연습용 증류수', targetName: '100 mL 플라스크', liquidColor: '#38bdf8' },
    tip: 'A는 Air(공기 빼기), S는 Suction(빨아올리기), E는 Empty(내보내기)입니다. 홀피펫 끝의 마지막 한 방울은 불어내지 않고 기벽에 대고 자연 유하시킵니다.'
  },
  {
    code: 'C-2', title: '미지용액 묽히기 (공세척 2회 + 5 mL 분주)', loc: ['seat'],
    easy: '미지용액이 너무 진해서 측정 범위에 들어오도록 20배 묽힙니다.',
    how: '5 mL 홀피펫을 미지용액(C-1)으로 공세척(2회)한 뒤, 100 mL 부피플라스크에 5 mL를 정확히 분주하고 증류수 50 mL 정도를 넣어 두세요.',
    type: 'pick', req: ['hp5', 'filler', 'f100', 'b250', 'sC1'], ok: [],
    pipCfg: { mode: 'whole', vol: 5, rinseReq: 2, sourceName: '미지용액 C-1', targetName: '100 mL 플라스크 (C-2)', liquidColor: '#38bdf8' },
    main: 'hp5', anim: 'pour', msg: '공세척 2번 후 5 mL 분주 완료',
    give: 'sC2', calc: ['5 mL를 나중에 100 mL로 채우면 몇 배로 묽어질까요?', 20, '배'],
    tip: '공세척: 옮길 용액을 피펫에 소량 빨아올려 내벽을 적시고 폐액비커에 버리는 동작을 2번 반복합니다.'
  },
  {
    code: 'B-2', title: '100 ppm으로 묽히기 (공세척 2회 + 10 mL 분주)', loc: ['seat'],
    easy: '1000 ppm은 너무 진해서 10배로 묽힌 100 ppm 표준용액을 하나 더 만듭니다.',
    how: '10 mL 홀피펫을 1000 ppm 용액으로 공세척(2회)한 뒤, 100 mL 부피플라스크에 10 mL를 넣고 표선까지 채워 섞으세요.',
    type: 'pick', req: ['hp10', 'filler', 'f100', 'b250', 's1000'], ok: [],
    pipCfg: { mode: 'whole', vol: 10, rinseReq: 2, sourceName: '1000 ppm 표준용액', targetName: '100 mL 플라스크 (100 ppm)', liquidColor: '#38bdf8' },
    main: 'hp10', anim: 'pour', msg: '10 mL 옮기기 완료',
    give: 's100', calc: ['1000 ppm 10 mL를 100 mL로 채우면 몇 ppm?', 100, 'ppm'],
    tip: 'C₁V₁ = C₂V₂. 1000 × 10 = C₂ × 100.'
  },
  {
    code: 'B-3', title: 'blank, 5, 10, 15 ppm 만들기 (메스피펫 눈금 분주)', loc: ['seat'],
    easy: '검량선을 그릴 기준점 4개(0, 5, 10, 15 ppm)를 만듭니다.',
    how: 'blank는 증류수만 조금 넣고, 나머지 3개 플라스크에는 10 mL 메스피펫으로 100 ppm 용액을 각각 5, 10, 15 mL씩 눈금을 읽어 분주하세요.',
    type: 'pick', req: ['mp10', 'filler', 'f100', 's100'], ok: ['b250'],
    pipCfg: { mode: 'graduated', vol: 10, targets: [5, 10, 15], rinseReq: 1, sourceName: '100 ppm 표준용액', targetName: '표준 플라스크 (5·10·15 ppm)', liquidColor: '#38bdf8' },
    main: 'mp10', anim: 'pour', msg: '5, 10, 15 mL 눈금 분주 완료',
    give: 'stds', calc: ['100 ppm 용액으로 15 ppm 100 mL를 만들려면 몇 mL가 필요할까요?', 15, 'mL'],
    tip: '메스피펫은 0.0 mL 표선까지 빨아올린 뒤 목표 눈금(5.0 mL 또는 10.0 mL)까지 정확히 내려 멈춰야 합니다.'
  },
  {
    code: 'D-1', title: '발색시약 넣기 (20 mL 메스피펫 분주)', loc: ['seat'],
    easy: '모든 플라스크에 발색시약 A를 넣어 노랗게 만듭니다. 인이 많을수록 더 진한 노란색이 됩니다.',
    how: '20 mL 메스피펫을 발색시약으로 공세척(2회)한 뒤, 희석한 미지용액과 blank, 5, 10, 15 ppm 플라스크에 20 mL씩 넣으세요.',
    type: 'pick', req: ['mp20', 'filler', 'solA', 'sC2', 'stds'], ok: ['b250'],
    pipCfg: { mode: 'whole', vol: 20, rinseReq: 2, sourceName: '발색시약 A (노란색)', targetName: '5개 시료 플라스크 (각 20 mL)', liquidColor: '#eab308' },
    main: 'mp20', anim: 'pour', msg: '5개 모두 발색시약 20 mL씩 첨가',
    tip: '플라스크 5개 모두 같은 양(20 mL)을 넣어야 색을 공평하게 비교할 수 있습니다.'
  },
  {
    code: 'D-1', title: '채우고 기다리기', loc: ['seat'],
    easy: '표선까지 증류수를 채운 뒤 색이 충분히 발색될 시간이 필요합니다.',
    how: '실험대의 동작 버튼을 순서대로 눌러 보세요.',
    type: 'order', bench: ['f100'], main: 'f100',
    acts: [
      ['스퀴즈보틀로 표선까지 증류수를 채운다', 'fill'],
      ['마개를 막고 위아래로 뒤집어 섞는다', 'flip'],
      ['15분 기다리는 동안 3번 정도 다시 뒤집어 섞는다', 'wait']
    ],
    give: 'sD',
    tip: '기다리는 15분 동안 큐벳 세척을 미리 해 두면 시간이 남습니다.'
  },
  {
    code: 'D-2', title: '큐벳에 담아 측정', loc: ['seat', 'uv'],
    easy: '큐벳은 측정기(UV-VIS)에 들어가는 작은 네모 용기입니다. 빛이 지나가는 면이 더러우면 값이 틀어집니다.',
    how: '실험대의 동작 버튼을 순서대로 눌러 감독관 측정까지 가세요.',
    type: 'order', bench: ['cuv', 'dropper', 'kim', 'b250'], main: 'cuv',
    acts: [
      ['큐벳 5개를 스퀴즈보틀 증류수로 2번 헹군다', 'pour:squeeze'],
      ['담을 용액으로 2번 공세척하고 폐액비커에 버린다', 'pour'],
      ['스포이드로 큐벳의 70~80 %까지 채운다', 'fill:dropper'],
      ['바닥을 살살 쳐서 기포를 빼고, 겉면을 킴테크로 닦는다', 'squeeze:kim'],
      ['감독관에게 측정 받기: blank → 5 → 10 → 15 ppm → 미지시료', 'wait']
    ],
    tip: '투명한 면은 손으로 잡지 않습니다. 표준은 최대 2회, 미지시료는 최대 3회까지 측정할 수 있고, 미지시료가 5~15 ppm 사이에 들어와야 합니다.'
  }
];

export const NAV_LABELS = [
  '저울 쓰기', '몰리브덴 녹이기', '메타바나드 녹이기', '질산 넣기', '발색시약 완성',
  '1000 ppm 표준', '미지시료 녹이기', '피펫필러', '미지용액 묽히기', '100 ppm 표준',
  '검량선 표준', '발색시약 넣기', '채우고 기다리기', '큐벳 측정'
];
