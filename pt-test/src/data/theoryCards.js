/* 이론 카드 샘플 12개 (LaTeX 수식 포함) */
export const DEFAULT_THEORY = [
  { id: 'T01', category: '크로마토그래피', round: '10년', term: '이론단수 ($N$) & 이론단 높이 ($H$)', desc: '컬럼의 분리 효율을 나타내는 지표.\n$$N = 16\\left(\\frac{t_R}{W}\\right)^2 = 5.54\\left(\\frac{t_R}{W_{1/2}}\\right)^2$$\n$$H = \\frac{L}{N}$$' },
  { id: 'T02', category: '크로마토그래피', round: '09년', term: '분리도 ($R_s$) 완전 식', desc: '두 피크의 분리 정도를 효율·선택성·머무름으로 표현한 식.\n$$R_s = \\frac{\\sqrt{N}}{4}\\left(\\frac{\\alpha - 1}{\\alpha}\\right)\\left(\\frac{k_2}{1+k_2}\\right)$$' },
  { id: 'T03', category: '크로마토그래피', round: '08년', term: '반 딤터 식 (Van Deemter Equation)', desc: '유속 $u$와 이론단 높이 $H$의 관계.\n$$H = A + \\frac{B}{u} + Cu$$\n최적 유속은 $u_{\\text{opt}} = \\sqrt{B/C}$에서 달성.' },
  { id: 'T04', category: '크로마토그래피', round: '07년', term: '비대칭도 인자 ($\\beta$ / Tailing Factor)', desc: '피크 높이의 5% 지점에서 측정하는 꼬리끌림 지표.\n$$T = \\frac{W_{0.05}}{2f}$$\n$T = 1$이면 대칭, $T > 1$이면 tailing, $T < 1$이면 fronting.' },
  { id: 'T05', category: '구조분석', round: '10년', term: '불포화도 (IHD)', desc: '분자식 $\\text{C}_c\\text{H}_h\\text{N}_n\\text{O}_o\\text{X}_x$에서 고리와 다중결합 수.\n$$\\text{IHD} = c - \\frac{h+x}{2} + \\frac{n}{2} + 1$$' },
  { id: 'T06', category: '구조분석', round: '06년', term: '화학적이동 ($\\delta$) 정의', desc: '기준물질 TMS에 대한 공명 진동수의 상대적 차이.\n$$\\delta(\\text{ppm}) = \\frac{\\nu_{\\text{sample}} - \\nu_{\\text{TMS}}}{\\nu_{\\text{spectrometer}}} \\times 10^6$$' },
  { id: 'T07', category: 'EDTA 및 적정', round: '09년', term: '조건형성상수 ($K_f\'$)', desc: '특정 pH에서 EDTA의 해리 분율 $\\alpha_{Y^{4-}}$를 반영한 유효 형성상수.\n$$K_f\' = \\alpha_{Y^{4-}} \\cdot K_f$$' },
  { id: 'T08', category: 'EDTA 및 적정', round: '06년', term: '완충용액의 pH (Henderson-Hasselbalch)', desc: '핸더슨-하셀바흐(Henderson-Hasselbalch) 식.\n$$\\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{A}^-]}{[\\text{HA}]}$$' },
  { id: 'T09', category: '열분석', round: '08년', term: 'TGA vs DTA vs DSC 차이', desc: '• **TGA**: 온도 변화에 따른 **질량** 변화\n• **DTA**: 시료와 기준물질의 **온도차($\\Delta T$)**\n• **DSC**: 온도차를 0으로 유지하기 위한 **열흐름 차이($dH/dt$)**' },
  { id: 'T10', category: '검량법과 분석오차', round: '10년', term: '검출한계 (LOD) & 정량한계 (LOQ)', desc: '검량선 기울기 $m$과 바탕신호 표준편차 $s_b$로 계산.\n$$\\text{LOD} = \\frac{3s_b}{m}, \\qquad \\text{LOQ} = \\frac{10s_b}{m}$$' },
  { id: 'T11', category: '검량법과 분석오차', round: '07년', term: '신뢰구간 (Confidence Interval)', desc: '평균 $\\bar{x}$, 표준편차 $s$, 자유도 $n-1$의 $t$값 사용.\n$$\\mu = \\bar{x} \\pm \\frac{t s}{\\sqrt{n}}$$' },
  { id: 'T12', category: '전기화학', round: '09년', term: '네른스트 식 (Nernst Equation, 25℃)', desc: '반쪽 반응 $\\text{Ox} + ne^- \\rightleftharpoons \\text{Red}$의 전극전위.\n$$E = E^\\circ - \\frac{0.0592}{n}\\log\\frac{[\\text{Red}]}{[\\text{Ox}]}$$' }
];
