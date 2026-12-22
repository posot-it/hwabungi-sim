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
• Al³⁺·Fe³⁺를 가려 F⁻를 풀어줌` }
  ]
};
