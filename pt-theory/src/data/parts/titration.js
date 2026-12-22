export default {
  id: 'titration',
  name: 'EDTA 및 적정',
  desc: '착화적정, 가리움제, 산염기, 산화환원 적정',
  sections: [
    {
      title: 'EDTA 착화 적정의 기본',
      body: String.raw`• EDTA(H₄Y)는 6자리 리간드로, 금속 이온과 전하에 관계없이 **1 : 1**로 결합해요.
• 당량점 계산은 몰수만 맞추면 돼요: $M_{\text{금속}} V_{\text{금속}} = M_{\text{EDTA}} V_{\text{EDTA}}$
• 금속과 결합하는 형태는 Y⁴⁻이고, 그 비율은 pH에 따라 달라져요.
$$\alpha_{Y^{4-}} = \frac{[\text{Y}^{4-}]}{[\text{EDTA}]_{\text{전체}}}$$
• **조건 형성 상수**: $K_f' = \alpha_{Y^{4-}} K_f$. pH가 높을수록 $\alpha$가 커져 적정이 잘 돼요. 그래서 Ca²⁺·Mg²⁺ 적정은 pH 10 완충액에서 해요.`
    },
    {
      title: '적정 곡선 세 구간 (pM 계산)',
      body: String.raw`1. **당량점 전**: 남은 금속 몰수 ÷ 전체 부피 → $\text{pM} = -\log[\text{M}^{n+}]$
2. **당량점**: 생성된 MY의 해리로 계산. $[\text{M}] = [\text{EDTA}]$ 로 두고 $K_f' = \dfrac{[\text{MY}]}{x^2}$
3. **당량점 후**: 남는 EDTA 농도로 $[\text{M}] = \dfrac{[\text{MY}]}{K_f'[\text{EDTA}]}$
• 부피는 항상 **두 용액의 합**으로 계산해요.`
    },
    {
      title: '지시약, 가리움제, 적정 방식',
      body: String.raw`• **금속 지시약**(EBT, 칼마자이트 등): 금속과 결합하면 색이 달라요. 지시약–금속 착물은 금속–EDTA보다 **약해야** 종말점에서 EDTA가 금속을 빼앗아 색이 바뀌어요.
• **가리움제**: 방해 금속과 먼저 결합해 EDTA와 반응하지 못하게 해요. 예: CN⁻ (Zn, Cd, Ni 등), F⁻ (Al, Fe), 트라이에탄올아민 (Al, Fe, Mn)
• **가림 풀기**: 폼알데하이드로 Zn(CN)₄²⁻의 Zn을 다시 내놓게 해요.
• **역적정**: 과량 EDTA를 넣고 남은 양을 다른 금속(Mg²⁺, Zn²⁺) 표준액으로 적정. 반응이 느리거나 침전이 생기거나 적당한 지시약이 없을 때 써요.
• **치환 적정**: Mg–EDTA를 넣으면 더 강하게 결합하는 금속이 Mg²⁺를 내보내고, 그 Mg²⁺를 적정해요.`
    },
    {
      title: '물의 경도',
      body: String.raw`• 경도는 Ca²⁺ + Mg²⁺ 총량을 **CaCO₃ mg/L**로 나타낸 값이에요.
$$\text{경도 (mg/L CaCO}_3) = \frac{M_{\text{EDTA}} \times V_{\text{EDTA}} \times 100.09}{V_{\text{시료}}} \times 1000$$
(부피는 같은 단위로, 100.09는 CaCO₃ 몰질량)
• pH 10 + EBT → Ca + Mg 합계, pH 12~13 → Mg(OH)₂가 침전돼 Ca만 적정`
    },
    {
      title: '산염기와 완충 용액',
      body: String.raw`• **헨더슨–하셀바흐 식**
$$\text{pH} = \text{p}K_a + \log\frac{[\text{A}^-]}{[\text{HA}]}$$
• 완충 능력은 $[\text{A}^-] = [\text{HA}]$ 일 때(pH = pKa) 가장 커요. 보통 pKa ± 1 범위에서 써요.
• 약산 pH (근사): $[\text{H}^+] = \sqrt{K_a C}$
• 약산–강염기 적정의 반당량점에서 **pH = pKa**
• 당량점 pH: 강산–강염기 7, 약산–강염기 7보다 큼, 약염기–강산 7보다 작음`
    },
    {
      title: '산화환원 적정',
      body: String.raw`• 당량점 전위 (각각 전자 1개일 때): $E_{eq} = \dfrac{E^\circ_1 + E^\circ_2}{2}$, 일반식은 $E_{eq} = \dfrac{n_1 E^\circ_1 + n_2 E^\circ_2}{n_1 + n_2}$
• **과망가니즈산 적정**: MnO₄⁻ 자체가 지시약(연분홍). 산성(H₂SO₄)에서 $\text{MnO}_4^- + 8\text{H}^+ + 5e^- \rightarrow \text{Mn}^{2+} + 4\text{H}_2\text{O}$. HCl은 Cl⁻가 산화되므로 쓰지 않아요.
• **아이오딘 적정**: 녹말 지시약. 싸이오황산 나트륨으로 I₂를 적정해요.
• 노르말 농도: $N = M \times$ (주고받는 전자 수)`
    },
    {
      title: '침전 적정: Mohr, Volhard, Fajans',
      body: String.raw`| 방법 | 적정 방식 | 지시약과 종말점 |
| --- | --- | --- |
| Mohr | Ag⁺로 Cl⁻·Br⁻ 직접 적정, pH 7~10 | CrO₄²⁻, 붉은 갈색 Ag₂CrO₄ 침전 |
| Volhard | 과량 Ag⁺를 넣고 남은 Ag⁺를 SCN⁻로 역적정, 산성 | Fe³⁺, 붉은 FeSCN²⁺ |
| Fajans | Ag⁺로 직접 적정 | 흡착 지시약(플루오레세인), 침전 표면 색 변화 |
• Volhard법으로 Cl⁻를 잴 때는 AgCl이 AgSCN보다 잘 녹아 SCN⁻와 반응하므로, AgCl을 걸러내거나 나이트로벤젠으로 덮어요.
• Mohr법은 pH가 낮으면 CrO₄²⁻가 Cr₂O₇²⁻로 바뀌고, 높으면 AgOH가 생겨서 pH 7~10에서 해요.`
    },
    {
      title: '킬레이트 효과와 지시약 보충',
      body: String.raw`• **킬레이트 효과**: 여러 자리 리간드가 같은 수의 한 자리 리간드보다 훨씬 안정한 착물을 만들어요. 주된 이유는 엔트로피 증가예요.
• 결합 자리 수: EDTA 6, 에틸렌다이아민(1,2-diaminoethane) 2, NH₃ 1
• **EBT** (pH 10): 금속–EBT는 포도주색(적색), 종말점에서 자유 EBT의 **청색**으로 바뀌어요.
• **PV**(피로카테콜 바이올렛): 자유 지시약은 pH 약 7에서 황색, 금속과 결합하면 청색이에요. Al³⁺ 등으로 역적정하면 남는 EDTA가 다 쓰인 뒤 금속–PV가 생겨 **황색 → 청색**이 돼요.
• 지시약의 산염기 비: $\text{pH} = \text{p}K_a + \log\dfrac{[\text{In}^-]}{[\text{HIn}]}$`
    },
    {
      title: '반응식과 역적정 계산',
      body: String.raw`• 과망가니즈산–옥살산 (산성): $2\text{MnO}_4^- + 5\text{C}_2\text{O}_4^{2-} + 16\text{H}^+ \rightarrow 2\text{Mn}^{2+} + 10\text{CO}_2 + 8\text{H}_2\text{O}$ → 몰비 **2 : 5**
• 세륨 적정: $\text{Ce}^{4+} + \text{Fe}^{2+} \rightarrow \text{Ce}^{3+} + \text{Fe}^{3+}$ → 1 : 1
• **EDTA 역적정 계산**
1. 넣은 EDTA mmol = $M_{\text{EDTA}} \times V_{\text{EDTA}}$
2. 남은 EDTA mmol = 역적정에 쓴 금속 표준액 mmol ($M \times V$)
3. 시료 금속 mmol = 1 − 2
4. 농도 = 금속 mmol ÷ 시료 mL, 질량 = mmol × 몰질량
• EDTA 표준화: CaCO₃ 일차 표준물질 mmol = EDTA mmol 로 EDTA 농도를 정해요.`
    }
  ],
  cards: [
    { id: 'T07', round: '09년', term: String.raw`조건형성상수 ($K_f'$)`, desc: String.raw`특정 pH에서 EDTA의 해리 분율 $\alpha_{Y^{4-}}$를 반영한 유효 형성상수.
$$K_f' = \alpha_{Y^{4-}} \cdot K_f$$` },
    { id: 'T08', round: '06년', term: '완충용액의 pH (Henderson-Hasselbalch)', desc: String.raw`핸더슨-하셀바흐(Henderson-Hasselbalch) 식.
$$\text{pH} = \text{p}K_a + \log\frac{[\text{A}^-]}{[\text{HA}]}$$` },
    { id: 'E03', term: 'EDTA와 금속의 반응 비', desc: String.raw`금속 이온의 전하와 상관없이 **1 : 1**.
몰수만 맞추면 당량점을 구할 수 있어요.` },
    { id: 'E04', term: '가리움제 (masking agent)', desc: String.raw`방해 금속과 먼저 결합해 EDTA 적정에서 빠지게 하는 물질.
예: CN⁻, F⁻, 트라이에탄올아민` },
    { id: 'E05', term: '역적정을 쓰는 경우', desc: String.raw`• 금속–EDTA 반응이 느릴 때
• 적정 pH에서 금속이 침전할 때
• 알맞은 지시약이 없을 때
과량 EDTA를 넣고 남은 EDTA를 Mg²⁺·Zn²⁺ 표준액으로 적정해요.` },
    { id: 'E06', term: '금속 지시약의 조건', desc: String.raw`지시약–금속 착물이 금속–EDTA 착물보다 **약해야** 해요.
그래야 종말점에서 EDTA가 금속을 빼앗아 색이 바뀌어요.` },
    { id: 'E07', term: '물의 경도 단위', desc: String.raw`Ca²⁺ + Mg²⁺ 총량을 **CaCO₃ 기준 mg/L**로 환산.
pH 10 + EBT로 적정해요.` },
    { id: 'E08', term: '반당량점의 pH', desc: String.raw`약산을 강염기로 적정할 때 반당량점에서 $[\text{HA}] = [\text{A}^-]$
→ **pH = pKa**` },
    { id: 'E09', term: '산화환원 당량점 전위', desc: String.raw`$$E_{eq} = \frac{n_1 E^\circ_1 + n_2 E^\circ_2}{n_1 + n_2}$$
전자 수가 같으면 두 표준전위의 평균이에요.` },
    { id: 'E10', term: 'Mohr법', desc: String.raw`Ag⁺로 할로젠화 이온 직접 적정, 지시약 **CrO₄²⁻**.
종말점: 붉은 갈색 Ag₂CrO₄, pH 7~10.` },
    { id: 'E11', term: 'Volhard법', desc: String.raw`과량 Ag⁺를 넣고 남은 Ag⁺를 **SCN⁻로 역적정**.
지시약 Fe³⁺ → 붉은 FeSCN²⁺, 산성 용액.` },
    { id: 'E12', term: 'Fajans법', desc: String.raw`**흡착 지시약**(플루오레세인 등)이 당량점 뒤 침전 표면에 흡착되며 색이 바뀌어요.` },
    { id: 'E13', term: '킬레이트 효과', desc: String.raw`여러 자리 리간드 착물이 한 자리 리간드 착물보다 더 안정해요.
주로 **엔트로피 증가** 때문.` },
    { id: 'E14', term: 'MnO₄⁻ : C₂O₄²⁻ 몰비', desc: String.raw`산성에서 **2 : 5**
MnO₄⁻는 전자 5개, C₂O₄²⁻는 전자 2개를 주고받아요.` },
    { id: 'E15', term: 'EBT 종말점 색', desc: String.raw`pH 10에서 **포도주색(적색) → 청색**` },
    { id: 'E16', term: 'EDTA 역적정 계산식', desc: String.raw`$$n_{\text{금속}} = M_{\text{EDTA}}V_{\text{EDTA}} - M_{\text{역적정}}V_{\text{역적정}}$$` },
    { id: 'E17', term: 'EDTA와 에틸렌다이아민의 결합 자리 수', desc: String.raw`EDTA **6자리**, 에틸렌다이아민 **2자리** (합 8)` }
  ]
};
