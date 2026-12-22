export default {
  id: 'chroma',
  name: '크로마토그래피',
  desc: '분리도, 이론단수, 머무름 인자, GC/HPLC 검출기',
  sections: [
    {
      title: '머무름을 나타내는 값',
      body: String.raw`• **머무름 시간** $t_R$: 시료 주입부터 피크 꼭대기까지 걸린 시간
• **불감 시간** $t_M$: 머무르지 않는 물질(공기, 메테인 등)이 나오는 시간
• **보정 머무름 시간** $t_R' = t_R - t_M$
• **머무름 인자** $k = \dfrac{t_R - t_M}{t_M}$ : 정지상에 머문 시간 ÷ 이동상에 있던 시간. 보통 1~5가 좋아요.
• **선택 인자** $\alpha = \dfrac{k_2}{k_1} = \dfrac{t_{R2}-t_M}{t_{R1}-t_M}$ (늦게 나온 것이 분자, 항상 1보다 큼)
• **분배 계수** $K = C_s / C_m$, 그리고 $k = K \cdot V_s / V_m$`
    },
    {
      title: '컬럼 효율: 이론단수와 이론단 높이',
      body: String.raw`이론단수 $N$이 클수록, 이론단 높이 $H$가 작을수록 피크가 좁고 효율이 좋아요.
$$N = 16\left(\frac{t_R}{W}\right)^2 = 5.54\left(\frac{t_R}{W_{1/2}}\right)^2, \qquad H = \frac{L}{N}$$
• $W$는 바닥 너비(접선 너비), $W_{1/2}$는 반높이 너비예요. 어느 너비를 주었는지 먼저 확인해요.
• $t_R$와 $W$는 같은 단위(분이면 분, mm면 mm)로 맞춰요.`
    },
    {
      title: '분리도',
      body: String.raw`$$R_s = \frac{2(t_{R2} - t_{R1})}{W_1 + W_2} = \frac{\sqrt{N}}{4}\left(\frac{\alpha - 1}{\alpha}\right)\left(\frac{k_2}{1+k_2}\right)$$
• $R_s = 1.5$이면 거의 완전 분리(기준선 분리), $R_s = 1.0$이면 약 2% 겹침이에요.
• $R_s \propto \sqrt{N} \propto \sqrt{L}$ 이라서 분리도를 2배로 올리려면 컬럼 길이(또는 $N$)를 4배로 늘려야 해요.
• 필요한 이론단수: $N = 16R_s^2\left(\frac{\alpha}{\alpha-1}\right)^2\left(\frac{1+k_2}{k_2}\right)^2$`
    },
    {
      title: '반 딤터 식',
      body: String.raw`$$H = A + \frac{B}{u} + Cu$$
• $A$: 다중 경로(소용돌이 확산). 입자 크기가 작고 고르게 충전될수록 작아져요. 열린 관 컬럼은 $A = 0$.
• $B/u$: 세로 확산. 유속이 느릴수록 커져요. 기체(GC)에서 특히 커요.
• $Cu$: 질량 이동(물질 전달) 저항. 유속이 빠를수록 커져요. 정지상을 얇게, 입자를 작게 하면 줄어요.
• 최적 유속: $u_{opt} = \sqrt{B/C}$, 그때 $H_{min} = A + 2\sqrt{BC}$`
    },
    {
      title: '피크 모양과 시스템 적합성',
      body: String.raw`• **꼬리끌림 계수** $T = \dfrac{W_{0.05}}{2f}$ (5% 높이에서 잰 너비 ÷ 앞쪽 반너비의 2배). $T = 1$ 대칭, $T > 1$ 꼬리끌림(tailing), $T < 1$ 앞끌림(fronting)
• 꼬리끌림 원인: 활성 자리(실란올)와 강한 흡착, 컬럼 오염, 죽은 부피
• 앞끌림 원인: 시료 과부하, 용해도가 낮은 용매
• 시스템 적합성 항목: 분리도, 이론단수, 꼬리끌림 계수, 반복 주입 %RSD`
    },
    {
      title: 'GC와 HPLC 검출기',
      body: String.raw`| 검출기 | 쓰임 | 특징 |
| --- | --- | --- |
| FID (불꽃 이온화) | 유기 화합물 | 탄소 수에 비례, 물·CO₂·영구 기체에 감응 없음, 파괴형 |
| TCD (열전도도) | 모든 물질 | 범용·비파괴, 감도 낮음, 운반기체 He·H₂ |
| ECD (전자 포획) | 할로젠·나이트로 화합물 | 매우 높은 감도, ⁶³Ni 방사선원 |
| NPD / FPD | N·P / S·P 화합물 | 선택적 검출 |
| UV-Vis / PDA | 발색단 있는 물질 | HPLC 기본 검출기, 기울기 용리 가능 |
| RI (굴절률) | 당류 등 범용 | 온도에 민감, 기울기 용리 불가 |
| 형광 | 형광 물질 | UV보다 감도와 선택성 높음 |`
    },
    {
      title: '역상과 정상, 기울기 용리',
      body: String.raw`• **정상(normal phase)**: 극성 정지상(실리카) + 비극성 이동상. 극성 큰 물질이 늦게 나와요.
• **역상(reversed phase)**: 비극성 정지상(C18) + 극성 이동상(물·메탄올·아세토나이트릴). 극성 큰 물질이 먼저 나와요.
• 역상에서 유기 용매 비율을 높이면 이동상 세기가 세져서 $k$가 작아지고 빨리 나와요.
• **기울기 용리**: 분석 중 이동상 조성을 바꿔 머무름 차이가 큰 성분을 한 번에 분리해요. GC에서는 같은 목적으로 **온도 프로그래밍**을 써요.`
    }
  ],
  cards: [
    { id: 'T01', round: '10년', term: '이론단수 ($N$) & 이론단 높이 ($H$)', desc: String.raw`컬럼의 분리 효율을 나타내는 지표.
$$N = 16\left(\frac{t_R}{W}\right)^2 = 5.54\left(\frac{t_R}{W_{1/2}}\right)^2$$
$$H = \frac{L}{N}$$` },
    { id: 'T02', round: '09년', term: '분리도 ($R_s$) 완전 식', desc: String.raw`두 피크의 분리 정도를 효율·선택성·머무름으로 표현한 식.
$$R_s = \frac{\sqrt{N}}{4}\left(\frac{\alpha - 1}{\alpha}\right)\left(\frac{k_2}{1+k_2}\right)$$` },
    { id: 'T03', round: '08년', term: '반 딤터 식 (Van Deemter Equation)', desc: String.raw`유속 $u$와 이론단 높이 $H$의 관계.
$$H = A + \frac{B}{u} + Cu$$
최적 유속은 $u_{\text{opt}} = \sqrt{B/C}$에서 달성.` },
    { id: 'T04', round: '07년', term: String.raw`비대칭도 인자 ($\beta$ / Tailing Factor)`, desc: String.raw`피크 높이의 5% 지점에서 측정하는 꼬리끌림 지표.
$$T = \frac{W_{0.05}}{2f}$$
$T = 1$이면 대칭, $T > 1$이면 tailing, $T < 1$이면 fronting.` },
    { id: 'C05', term: '머무름 인자 ($k$)', desc: String.raw`$$k = \frac{t_R - t_M}{t_M}$$
정지상에 머문 시간 ÷ 이동상에 있던 시간. 1~5 범위가 적당해요.` },
    { id: 'C06', term: String.raw`선택 인자 ($\alpha$)`, desc: String.raw`$$\alpha = \frac{k_2}{k_1}$$
늦게 나오는 성분을 분자에 두어 항상 1보다 커요. 1에 가까우면 분리가 어려워요.` },
    { id: 'C07', term: '분리도 2배 → 컬럼 길이는?', desc: String.raw`$R_s \propto \sqrt{N} \propto \sqrt{L}$
분리도를 2배로 올리려면 컬럼 길이를 **4배**로 늘려야 해요.` },
    { id: 'C08', term: 'FID vs TCD vs ECD', desc: String.raw`• **FID**: 유기물, 탄소 수에 비례, 물·CO₂ 감응 없음
• **TCD**: 범용·비파괴, 감도 낮음
• **ECD**: 할로젠 화합물에 매우 민감` },
    { id: 'C09', term: '역상 크로마토그래피의 용리 순서', desc: String.raw`비극성 정지상(C18) + 극성 이동상.
**극성이 큰 물질이 먼저** 나오고, 유기 용매 비율을 높이면 모두 빨리 나와요.` },
    { id: 'C10', term: '기울기 용리 vs 온도 프로그래밍', desc: String.raw`머무름 차이가 큰 성분을 한 번에 분리하는 방법.
HPLC는 이동상 조성(**기울기 용리**), GC는 컬럼 온도(**온도 프로그래밍**)를 바꿔요.` }
  ]
};
