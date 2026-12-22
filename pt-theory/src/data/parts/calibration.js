export default {
  id: 'calibration',
  name: '검량법과 분석오차',
  desc: '검량선, 표준첨가법, t·Q 검정, 통계',
  sections: [
    {
      title: '오차의 종류와 정확도·정밀도',
      body: String.raw`• **계통 오차**(가측 오차): 원인이 있고 한쪽으로 치우쳐요. 기기·방법·개인 오차. 보정할 수 있어요. → **정확도**에 영향
• **우연 오차**(불가측 오차): 원인을 특정하기 어렵고 양쪽으로 흩어져요. → **정밀도**에 영향
• **정확도**: 참값에 얼마나 가까운가 (회수율, 상대 오차)
• **정밀도**: 반복값이 얼마나 모여 있는가 (표준편차, %RSD)
$$\%\text{RSD} = \frac{s}{\bar{x}} \times 100, \qquad \text{회수율}(\%) = \frac{\text{측정값}}{\text{참값}} \times 100$$`
    },
    {
      title: '기본 통계',
      body: String.raw`$$s = \sqrt{\frac{\sum (x_i - \bar{x})^2}{n - 1}}$$
• 표본 표준편차는 $n - 1$로 나눠요.
• **신뢰구간**: $\mu = \bar{x} \pm \dfrac{t s}{\sqrt{n}}$ ($t$는 자유도 $n-1$의 값)
• 평균의 표준오차: $s/\sqrt{n}$
• **오차 전파**(덧셈·뺄셈은 절대 불확도, 곱셈·나눗셈은 상대 불확도를 제곱합):
$$e_y = \sqrt{e_1^2 + e_2^2}, \qquad \frac{e_y}{y} = \sqrt{\left(\frac{e_1}{x_1}\right)^2 + \left(\frac{e_2}{x_2}\right)^2}$$`
    },
    {
      title: '검정: Q, t, F',
      body: String.raw`• **Q 검정** (의심값 버릴지): $Q = \dfrac{\lvert\text{의심값} - \text{가장 가까운 값}\rvert}{\text{최댓값} - \text{최솟값}}$. $Q_{\text{계산}} > Q_{\text{표}}$ 이면 버려요.
• **Grubbs 검정**: $G = \dfrac{\lvert\text{의심값} - \bar{x}\rvert}{s}$
• **t 검정** (참값과 비교): $t = \dfrac{\lvert\bar{x} - \mu\rvert\sqrt{n}}{s}$. $t_{\text{계산}} > t_{\text{표}}$ 이면 유의한 차이가 있어요.
• **짝지은 t 검정**: 같은 시료를 두 방법으로 잰 차이 $d$로 $t = \dfrac{\lvert\bar{d}\rvert\sqrt{n}}{s_d}$
• **F 검정** (정밀도 비교): $F = s_1^2 / s_2^2$ (큰 분산을 분자에)`
    },
    {
      title: '검량법 세 가지',
      body: String.raw`| 방법 | 언제 쓰나 | 핵심 |
| --- | --- | --- |
| 외부 표준법(검량선) | 매트릭스 영향이 작을 때 | 표준액으로 $y = mx + b$, 시료 농도 $x = (y - b)/m$ |
| 표준물 첨가법 | 매트릭스 방해가 클 때 | 시료에 표준을 더해가며 측정, x절편의 절댓값이 농도 |
| 내부 표준법 | 주입량·감도가 흔들릴 때 | 신호비(분석물/내부표준)로 검량 |
• 내부 표준물은 시료에 없고, 분석물과 성질이 비슷하며, 피크가 겹치지 않아야 해요.
• 감응 인자: $F = \dfrac{A_x / [X]}{A_s / [S]}$`
    },
    {
      title: '검출한계와 정량한계, 밸리데이션',
      body: String.raw`$$\text{LOD} = \frac{3 s_b}{m}, \qquad \text{LOQ} = \frac{10 s_b}{m}$$
• $s_b$: 바탕 신호 표준편차, $m$: 검량선 기울기
• 검출한계 신호 $y_{DL} = y_{\text{바탕}} + 3s_b$
• 밸리데이션 항목: 특이성, 직선성, 범위, 정확성, 정밀성(반복성·실험실내·실험실간), 검출한계, 정량한계, 완건성
• 직선성은 결정계수 $R^2$ (보통 0.995 또는 0.999 이상)로 판단해요.`
    },
    {
      title: 'S/N과 표준물질',
      body: String.raw`• **신호 대 잡음비** $S/N = \dfrac{\bar{x}}{s}$ (평균 신호 ÷ 잡음의 표준편차)
• 같은 측정을 $n$번 평균하면 $S/N$은 $\sqrt{n}$배 좋아져요. 예: 4 × √50 ≈ 28
• **일차 표준물질 조건**: 순도가 매우 높을 것, 공기 중에서 안정할 것(흡습·CO₂ 흡수 없음), 수화수가 없을 것, 몰질량(당량무게)이 클 것, 쉽게 구하고 값이 쌀 것, 적정 반응이 빠르고 정량적일 것
• **당량무게가 큰 물질이 좋은 이유**: 같은 당량을 달 때 더 많은 질량을 달게 되어 저울의 절대 오차가 상대적으로 작아져요.
• 대표 일차 표준물질: 프탈산수소칼륨(KHP, 염기 표준화), Na₂CO₃(산), CaCO₃(EDTA), Na₂C₂O₄(KMnO₄)`
    },
    {
      title: '켈달 질소 분석과 단백질 환산',
      body: String.raw`1. 시료를 진한 H₂SO₄로 분해해 질소를 NH₄⁺로 바꿔요.
2. NaOH로 염기성으로 만든 뒤 NH₃를 증류해 정해진 양의 표준 산(HCl)에 흡수시켜요.
3. 남은 산을 NaOH로 역적정해요.
• N mmol = 넣은 HCl mmol − 역적정 NaOH mmol
• 질소 wt% = N mmol × 14.007 ÷ 시료 mg × 100
• 단백질 wt% = 질소 wt% × 환산 계수 (질소 16 %면 6.25, 문제에서 16.2 %면 1 ÷ 0.162 ≈ 6.17)`
    }
  ],
  cards: [
    { id: 'T10', round: '10년', term: '검출한계 (LOD) & 정량한계 (LOQ)', desc: String.raw`검량선 기울기 $m$과 바탕신호 표준편차 $s_b$로 계산.
$$\text{LOD} = \frac{3s_b}{m}, \qquad \text{LOQ} = \frac{10s_b}{m}$$` },
    { id: 'T11', round: '07년', term: '신뢰구간 (Confidence Interval)', desc: String.raw`평균 $\bar{x}$, 표준편차 $s$, 자유도 $n-1$의 $t$값 사용.
$$\mu = \bar{x} \pm \frac{t s}{\sqrt{n}}$$` },
    { id: 'K03', term: '계통 오차 vs 우연 오차', desc: String.raw`• 계통 오차: 한쪽으로 치우침, 보정 가능 → **정확도**
• 우연 오차: 양쪽으로 흩어짐 → **정밀도**` },
    { id: 'K04', term: 'Q 검정', desc: String.raw`$$Q = \frac{\lvert\text{의심값} - \text{이웃값}\rvert}{\text{범위}}$$
$Q_{\text{계산}} > Q_{\text{표}}$ 이면 의심값을 버려요.` },
    { id: 'K05', term: '표준물 첨가법', desc: String.raw`시료에 표준을 조금씩 더하며 신호를 재요.
직선을 연장한 **x절편의 절댓값**이 시료 농도. 매트릭스 방해를 줄여요.` },
    { id: 'K06', term: '내부 표준물의 조건', desc: String.raw`• 시료에 들어 있지 않을 것
• 분석물과 화학적 성질이 비슷할 것
• 피크가 분석물과 겹치지 않을 것` },
    { id: 'K07', term: '%RSD와 회수율', desc: String.raw`$$\%\text{RSD} = \frac{s}{\bar{x}} \times 100$$
$$\text{회수율} = \frac{\text{측정값}}{\text{참값}} \times 100$$` },
    { id: 'K08', term: '곱셈·나눗셈의 오차 전파', desc: String.raw`**상대 불확도**를 제곱해 더하고 제곱근.
$$\frac{e_y}{y} = \sqrt{\left(\frac{e_1}{x_1}\right)^2 + \left(\frac{e_2}{x_2}\right)^2}$$` },
    { id: 'K09', term: 'S/N과 반복 측정', desc: String.raw`$n$번 평균하면 $S/N$이 $\sqrt{n}$배.
예: 4 → 4√50 ≈ 28` },
    { id: 'K10', term: '일차 표준물질 조건', desc: String.raw`높은 순도 · 공기 중 안정 · 수화수 없음 · 큰 몰질량 · 쉽게 구함 · 정량적 반응` },
    { id: 'K11', term: '당량무게가 큰 표준물질이 유리한 이유', desc: String.raw`같은 당량에 더 많은 질량을 달아 **상대 칭량 오차가 작아져요**.` },
    { id: 'K12', term: '켈달법 질소 계산', desc: String.raw`N mmol = 넣은 HCl mmol − 역적정 NaOH mmol
단백질 = 질소 % × 환산 계수(보통 6.25)` },
    { id: 'K13', term: '내부 표준법 계산 순서', desc: String.raw`1. 표준액으로 감응 인자 $F = \dfrac{A_x/[X]}{A_s/[S]}$
2. 시료에서 $[X] = \dfrac{A_x}{A_s} \cdot \dfrac{[S]}{F}$` }
  ]
};
