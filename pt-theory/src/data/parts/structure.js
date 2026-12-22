export default {
  id: 'structure',
  name: '구조분석',
  desc: 'IR, NMR, MS 원리와 스펙트럼 해석',
  sections: [
    {
      title: '해석 순서',
      body: String.raw`1. 분자식에서 **불포화도(IHD)**를 구해 고리·이중결합 수를 짐작해요.
2. **IR**로 작용기(O–H, C=O, C≡N 등)를 찾아요.
3. **¹H NMR**로 수소 환경 수, 적분비, 갈라짐, 화학적 이동을 읽어요.
4. **MS**로 분자량(M⁺)과 조각 이온, 동위원소 패턴을 확인해요.
5. 후보 구조를 세우고 모든 스펙트럼과 맞는지 검산해요.`
    },
    {
      title: '불포화도',
      body: String.raw`$$\text{IHD} = c - \frac{h + x}{2} + \frac{n}{2} + 1$$
• $c$ 탄소, $h$ 수소, $x$ 할로젠, $n$ 질소 수. 산소와 황은 무시해요.
• 벤젠 고리 1개 = 4 (고리 1 + 이중결합 3)
• C=O, C=C는 1, C≡C·C≡N은 2`
    },
    {
      title: 'IR 주요 흡수띠',
      body: String.raw`| 작용기 | 파수 (cm⁻¹) | 모양 |
| --- | --- | --- |
| O–H (알코올) | 3200~3550 | 넓고 강함 |
| O–H (카복실산) | 2500~3300 | 매우 넓음 |
| N–H | 3300~3500 | 1차 아민 2개, 2차 1개 |
| C–H (sp³) | 2850~3000 | 3000 아래 |
| C–H (sp², 방향족) | 3000~3100 | 3000 위 |
| C≡N / C≡C | 2210~2260 / 2100~2260 | 날카로움 |
| C=O | 1680~1750 | 강하고 날카로움 |
| C=C (방향족) | 1450~1600 | 여러 개 |
| C–O | 1000~1300 | 강함 |
• 파수 $\tilde{\nu} = 1/\lambda$, 진동수는 결합이 강할수록, 원자가 가벼울수록 커요.
$$\tilde{\nu} = \frac{1}{2\pi c}\sqrt{\frac{k}{\mu}}, \qquad \mu = \frac{m_1 m_2}{m_1 + m_2}$$`
    },
    {
      title: '¹H NMR 읽는 법',
      body: String.raw`• **신호 수** = 서로 다른 수소 환경 수
• **적분비** = 각 환경의 수소 개수 비
• **갈라짐(n+1 규칙)**: 이웃 탄소의 수소가 $n$개면 $n+1$개로 갈라져요 (s, d, t, q).
• **화학적 이동** $\delta(\text{ppm}) = \dfrac{\nu_{\text{시료}} - \nu_{\text{TMS}}}{\nu_{\text{기기}}} \times 10^6$
| 수소 종류 | δ (ppm) |
| --- | --- |
| 알케인 C–H | 0.9~1.5 |
| C=O 옆 CH | 2.0~2.5 |
| O 또는 할로젠 옆 CH | 3.3~4.5 |
| 알켄 =C–H | 4.5~6.5 |
| 방향족 Ar–H | 6.5~8.0 |
| 알데하이드 CHO | 9~10 |
| 카복실산 COOH | 10~12 |
• 전기음성 원자 근처 수소는 가려막기가 줄어(deshielding) 큰 δ로 이동해요.`
    },
    {
      title: '질량 분석(MS)',
      body: String.raw`• **분자 이온** M⁺: 가장 무거운 주요 피크. 분자량과 같아요.
• **기준 피크**: 가장 큰 피크(상대세기 100%). M⁺와 다를 수 있어요.
• **질소 규칙**: 분자량이 홀수면 질소가 홀수 개예요.
• **동위원소 패턴**: Cl은 M : M+2 ≈ 3 : 1, Br은 M : M+2 ≈ 1 : 1
• 자주 보는 조각: m/z 15 (CH₃⁺), 29 (C₂H₅⁺/CHO⁺), 43 (C₃H₇⁺/CH₃CO⁺), 77 (C₆H₅⁺), 91 (C₇H₇⁺ 트로필륨)
• **분해능** $R = \dfrac{m}{\Delta m}$`
    }
  ],
  cards: [
    { id: 'T05', round: '10년', term: '불포화도 (IHD)', desc: String.raw`분자식 $\text{C}_c\text{H}_h\text{N}_n\text{O}_o\text{X}_x$에서 고리와 다중결합 수.
$$\text{IHD} = c - \frac{h+x}{2} + \frac{n}{2} + 1$$` },
    { id: 'T06', round: '06년', term: String.raw`화학적이동 ($\delta$) 정의`, desc: String.raw`기준물질 TMS에 대한 공명 진동수의 상대적 차이.
$$\delta(\text{ppm}) = \frac{\nu_{\text{sample}} - \nu_{\text{TMS}}}{\nu_{\text{spectrometer}}} \times 10^6$$` },
    { id: 'S03', term: 'C=O 신축 진동 위치', desc: String.raw`**1680~1750 cm⁻¹**, 강하고 날카로운 피크.
케톤 약 1715, 알데하이드 약 1725, 에스터 약 1740.` },
    { id: 'S04', term: '알코올 O–H vs 카복실산 O–H', desc: String.raw`• 알코올: 3200~3550 cm⁻¹, 넓고 둥근 띠
• 카복실산: 2500~3300 cm⁻¹, 아주 넓게 퍼지고 C=O(약 1710)와 함께 보임` },
    { id: 'S05', term: 'n+1 규칙', desc: String.raw`이웃 탄소에 수소가 $n$개 있으면 신호가 $n+1$개로 갈라져요.
예: 에틸기 CH₃CH₂– → CH₃ 삼중선(t), CH₂ 사중선(q)` },
    { id: 'S06', term: 'TMS를 기준으로 쓰는 이유', desc: String.raw`• 12개 수소가 모두 같아 날카로운 단일 피크
• 가려막기가 커서 대부분 신호보다 높은 자기장 쪽(δ = 0)
• 화학적으로 안정하고 휘발성이 커서 제거 쉬움` },
    { id: 'S07', term: '질소 규칙', desc: String.raw`분자 이온의 질량수가 **홀수**면 질소 원자가 홀수 개, **짝수**면 질소가 없거나 짝수 개.` },
    { id: 'S08', term: 'Cl / Br 동위원소 패턴', desc: String.raw`• Cl 1개: M : M+2 ≈ **3 : 1**
• Br 1개: M : M+2 ≈ **1 : 1**` },
    { id: 'S09', term: 'IR 진동수와 환산 질량', desc: String.raw`$$\tilde{\nu} = \frac{1}{2\pi c}\sqrt{\frac{k}{\mu}}$$
결합이 강할수록(삼중 > 이중 > 단일), 원자가 가벼울수록 파수가 커요.` }
  ]
};
