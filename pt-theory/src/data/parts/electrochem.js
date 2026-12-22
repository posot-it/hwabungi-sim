export default {
  id: 'electrochem',
  name: '전기화학',
  desc: 'Nernst 식, 전위차법, 이온 선택성 전극',
  sections: [
    {
      title: '전지와 전위',
      body: String.raw`• **산화**는 **산화전극(anode)**, **환원**은 **환원전극(cathode)**에서 일어나요.
• 전지 표기: 산화전극 | 용액 ‖ 용액 | 환원전극 (‖는 염다리)
$$E_{\text{전지}} = E_{\text{환원전극}} - E_{\text{산화전극}}$$
• $E > 0$ 이면 자발적인 갈바니 전지예요.
• 자유 에너지와 평형 상수: $\Delta G^\circ = -nFE^\circ$, $E^\circ = \dfrac{0.05916}{n}\log K$ (25℃)
• 패러데이 상수 $F = 96485$ C/mol`
    },
    {
      title: '네른스트 식',
      body: String.raw`반쪽 반응 $a\text{Ox} + ne^- \rightleftharpoons b\text{Red}$ 일 때 (25℃)
$$E = E^\circ - \frac{0.05916}{n}\log\frac{[\text{Red}]^b}{[\text{Ox}]^a}$$
• 고체와 순수한 액체는 1, 기체는 분압(atm)으로 넣어요.
• H⁺가 반응식에 있으면 pH에 따라 전위가 달라져요.
• 농도 10배 변화당 전위는 $0.05916/n$ V 변해요.`
    },
    {
      title: '기준 전극',
      body: String.raw`| 전극 | 반응 | 전위 (25℃, vs SHE) |
| --- | --- | --- |
| 표준 수소 전극(SHE) | 2H⁺ + 2e⁻ ⇌ H₂ | 0 V (정의) |
| 포화 칼로멜 전극(SCE) | Hg₂Cl₂ + 2e⁻ ⇌ 2Hg + 2Cl⁻ | +0.241 V |
| 은–염화은 (포화 KCl) | AgCl + e⁻ ⇌ Ag + Cl⁻ | +0.197 V |
• 기준 전극 전위가 바뀌면 측정값을 서로 바꿔 쓸 수 있어요: $E_{\text{vs SCE}} = E_{\text{vs SHE}} - 0.241$`
    },
    {
      title: '전위차법과 이온 선택성 전극',
      body: String.raw`• 전류가 거의 흐르지 않는 상태에서 지시 전극과 기준 전극 사이 전위를 재요.
• **유리 전극(pH)**: 이상적일 때 pH 1 변화당 59.16 mV 변해요.
• **알칼리 오차**: pH가 아주 높을 때 Na⁺에도 감응해 pH가 실제보다 **낮게** 나와요.
• **산 오차**: pH가 아주 낮을 때 실제보다 **높게** 나와요.
• **이온 선택성 전극(ISE)**: 결정막(F⁻ 전극의 LaF₃), 액체막(Ca²⁺), 유리막 등
• 방해 이온은 **니콜스키–아이젠만 식**과 선택 계수 $k_{A,B}$로 나타내요.
$$E = \text{상수} \pm \frac{0.05916}{z_A}\log\left(a_A + k_{A,B}\, a_B^{z_A/z_B}\right)$$
• 이온 세기 조절 완충액(TISAB): 이온 세기를 맞추고 pH를 고정하며 방해 금속을 가려요(F⁻ 측정).`
    },
    {
      title: '전기량 분석과 전압전류법',
      body: String.raw`• **전기량법**: 흐른 전하량으로 반응 몰수를 구해요. $n_{\text{몰}} = \dfrac{Q}{nF} = \dfrac{I t}{nF}$
• **전기 무게 분석**: 전극에 석출된 금속 질량을 재요.
• **폴라로그래피·전압전류법**: 전위를 바꾸며 전류를 재요. 한계 확산 전류는 농도에 비례하고, 반파 전위 $E_{1/2}$로 물질을 구별해요.
• **벗김 분석**: 미리 전극에 농축한 뒤 벗겨내며 측정해 감도가 매우 높아요.`
    },
    {
      title: '물질 전달과 전극 현상',
      body: String.raw`• 분석물이 전극까지 오는 세 가지 길
| 방식 | 원인 | 조절 |
| --- | --- | --- |
| 확산 | 농도 차이 | 전류의 기본 원인 |
| 대류 | 교반, 온도 차 | 교반하거나 고요히 둠 |
| 이동(migration) | 전기장 속 이온의 이동 | 지지 전해질을 많이 넣어 줄임 |
• **네른스트 확산층**: 전극 표면 근처에서 용액이 거의 움직이지 않고 확산만 일어나는 얇은 층이에요. 교반하면 얇아져 전류가 커져요.
• **이중층 정전용량**: 전극 표면 전하와 반대 전하 이온층이 축전기처럼 작동해 **충전 전류**(비패러데이 전류)가 흘러요.
• **미세전극 장점**: 충전 전류와 iR 강하가 작고, 빠르게 정상 상태에 이르며, 아주 적은 시료에도 쓸 수 있어요.
• **용존 산소**: $\text{O}_2 + 2\text{H}^+ + 2e^- \rightarrow \text{H}_2\text{O}_2$, $\text{H}_2\text{O}_2 + 2\text{H}^+ + 2e^- \rightarrow 2\text{H}_2\text{O}$ 로 환원되며 방해 전류를 만들어요. 측정 전에 질소나 아르곤을 불어넣어 없애요.`
    },
    {
      title: '전기 무게 분석과 도금 계산',
      body: String.raw`$$m = \frac{I\,t}{nF} \times M \times \eta$$
• $\eta$는 전류 효율(소수). 일부 전류가 수소 발생 같은 다른 반응에 쓰이면 1보다 작아요.
• 수용액에서는 금속 석출과 **수소 발생**이 경쟁해요. 수소 과전압이 큰 금속(Zn 등)은 실제로 석출이 가능해요.
• PbO₂처럼 산화로 석출되는 경우는 **산화전극**에 쌓여요.
• 희석했다면 마지막에 희석배수를 곱해 원시료 농도로 바꿔요.
• **이온 선택성 전극 감응**: 25 ℃에서 농도 10배 변화당 $59.16/z$ mV 변해요. Ca²⁺(z = 2)는 약 29.6 mV.`
    }
  ],
  cards: [
    { id: 'T12', round: '09년', term: '네른스트 식 (Nernst Equation, 25℃)', desc: String.raw`반쪽 반응 $\text{Ox} + ne^- \rightleftharpoons \text{Red}$의 전극전위.
$$E = E^\circ - \frac{0.0592}{n}\log\frac{[\text{Red}]}{[\text{Ox}]}$$` },
    { id: 'V02', term: '전지 전위 구하기', desc: String.raw`$$E_{\text{전지}} = E_{\text{환원전극}} - E_{\text{산화전극}}$$
양수이면 자발적인 갈바니 전지.` },
    { id: 'V03', term: String.raw`$E^\circ$와 평형 상수`, desc: String.raw`$$E^\circ = \frac{0.05916}{n}\log K, \qquad \Delta G^\circ = -nFE^\circ$$` },
    { id: 'V04', term: 'SCE와 Ag/AgCl 전위', desc: String.raw`25℃, SHE 기준
• 포화 칼로멜 전극: **+0.241 V**
• 은–염화은(포화 KCl): **+0.197 V**` },
    { id: 'V05', term: '유리 전극의 알칼리 오차', desc: String.raw`pH가 아주 높으면 Na⁺에도 감응해서 측정 pH가 실제보다 **낮게** 나와요.` },
    { id: 'V06', term: '선택 계수 $k_{A,B}$', desc: String.raw`이온 선택성 전극이 방해 이온 B에 얼마나 감응하는지 나타내요.
**작을수록** 선택성이 좋아요.` },
    { id: 'V07', term: '전기량법 몰수 계산', desc: String.raw`$$n_{\text{몰}} = \frac{Q}{nF} = \frac{I\,t}{nF}$$
$F = 96485$ C/mol, $n$은 반응 전자 수.` },
    { id: 'V08', term: 'TISAB의 역할', desc: String.raw`F⁻ 전극 측정에서
• 이온 세기를 일정하게
• pH를 5~5.5로 고정 (HF 생성·OH⁻ 방해 방지)
• Al³⁺·Fe³⁺를 가려 F⁻를 풀어줌` },
    { id: 'V09', term: '확산 · 대류 · 이동', desc: String.raw`• 확산: 농도 차이
• 대류: 교반
• 이동: 전기장 → **지지 전해질**로 줄임` },
    { id: 'V10', term: '네른스트 확산층', desc: String.raw`전극 근처에서 확산만 일어나는 얇은 층.
교반하면 **얇아져 전류가 커져요**.` },
    { id: 'V11', term: '미세전극의 장점', desc: String.raw`충전 전류 작음 · iR 강하 작음 · 빠른 정상 상태 · 적은 시료` },
    { id: 'V12', term: '용존 산소 제거', desc: String.raw`O₂가 환원되며 방해 전류를 만들어요.
측정 전에 **N₂나 Ar을 불어넣어** 제거.` },
    { id: 'V13', term: '반파 전위 vs 한계 전류', desc: String.raw`• 반파 전위 $E_{1/2}$: 물질마다 고유 → **정성**
• 한계 확산 전류: 농도에 비례 → **정량**` },
    { id: 'V14', term: '전기 무게 분석 질량', desc: String.raw`$$m = \frac{It}{nF} \times M \times \eta$$` },
    { id: 'V15', term: 'Ca²⁺ ISE의 10배 농도 변화', desc: String.raw`$59.16/2 \approx$ **29.6 mV** 변화 (25 ℃)` }
  ]
};
