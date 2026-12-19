// 정밀 전자저울 (단계 진행과 자유 연습실에서 함께 씀)
import { esc } from '../utils/dom.js';

// 실수가 나오면 부를 함수 (app.js에서 실수 횟수 세는 함수를 넣어 줘요)
let recordMiss = () => {};
export function setMissHandler(fn) {
  recordMiss = fn;
}

let activeBalanceInterval = null;

export function mountPrecisionBalance(containerEl, options) {
  clearInterval(activeBalanceInterval);
  const {
    reagName = '시약',
    targetMass = null,     // 문자열 예: '1.9369' (null이면 자유 설정 가능)
    isUnknown = false,
    onComplete = null      // 계량 완료 콜백 (measuredVal) => void
  } = options;

  let state = {
    doorOpen: true,        // 처음엔 방풍문 열려 있음
    paperFolded: false,    // 유산지 두 번 접기 완료 여부
    paperOnPan: false,     // 유산지가 저울 팬에 올라갔는지 여부
    paperMass: +(0.2650 + Math.random() * 0.025).toFixed(4), // 유산지 고유 질량
    reagentMass: 0,        // 올려진 순수 시약 질량
    tareOffset: 0,         // TARE 시점의 절대 질량 오프셋
    taredWithPaper: false, // 유산지 올린 후 TARE 했는지 여부
    typedTarget: targetMass !== null ? false : true,
    targetStr: targetMass || '1.9369',
    tries: 0
  };

  containerEl.innerHTML = `
    <div class="rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 p-4 sm:p-5 shadow-inner space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded bg-blue-700 text-white text-[11px] font-mono font-bold">ANALYTICAL BALANCE · 0.1 mg</span>
          <span class="text-sm font-extrabold">${esc(reagName)} 정밀 계량기</span>
        </div>
        <div id="balDoorBadge" class="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">
          방풍문: 열림 (기류 흔들림 발생)
        </div>
      </div>

      ${targetMass !== null ? `
        <div class="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm">
          ${isUnknown ? `<span class="w-full text-amber-700 dark:text-amber-300 font-bold mb-1">📋 부여된 공시량: <span class="font-mono underline">${state.targetStr} g</span></span>` : ''}
          <label for="balTargetIn" class="font-bold">1) 계량할 목표 질량 확인:</label>
          <input id="balTargetIn" inputmode="decimal" placeholder="몇 g?" class="w-28 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-mono text-right font-bold">
          <span class="font-bold">g</span>
          <button id="balTargetBtn" type="button" class="px-3 py-1 rounded-lg bg-slate-800 dark:bg-blue-700 text-white text-xs font-bold">확인</button>
          <span id="balTargetMark" class="text-xs font-extrabold"></span>
        </div>
      ` : `
        <div class="flex flex-wrap items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
          <label for="balFreeTarget" class="font-bold">연습 목표 질량 설정:</label>
          <input id="balFreeTarget" type="number" step="0.0001" value="${state.targetStr}" class="w-28 px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 font-mono text-right font-bold">
          <span>g (허용 오차 ±0.0005 g)</span>
        </div>
      `}

      <!-- 전자저울 그래픽 & 디지털 LCD 패널 -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <!-- 챔버 & 팬 시각화 (7칸) -->
        <div class="md:col-span-7 rounded-xl border border-slate-300 dark:border-slate-700 bg-gradient-to-b from-slate-100 to-slate-200/70 dark:from-slate-800 dark:to-slate-900 p-3 flex flex-col items-center relative overflow-hidden">
          <svg viewBox="0 0 320 175" class="w-full max-w-[320px] h-auto select-none">
            <!-- 챔버 외곽 프레임 -->
            <rect x="20" y="12" width="280" height="115" rx="6" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="2"/>
            <line x1="20" y1="30" x2="300" y2="30" stroke="currentColor" stroke-opacity="0.2" stroke-width="1.5"/>

            <!-- 저울 팬 & 지지대 -->
            <rect x="148" y="106" width="24" height="21" fill="#64748b"/>
            <ellipse cx="160" cy="106" rx="66" ry="9" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>

            <!-- 유산지 (접힌 상태/올려진 상태) -->
            <g id="svgPaperGroup" class="hidden">
              <path id="svgPaperShape" d="M112 103 L160 88 L208 103 L160 111 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="1.5"/>
              <path id="svgPaperCrease" d="M112 103 L208 103 M160 88 L160 111" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="3 2"/>
            </g>

            <!-- 시약 가루 더미 (질량에 비례해 커짐) -->
            <ellipse id="svgPowder" cx="160" cy="100" rx="0" ry="0" fill="#eab308" opacity="0.88"/>

            <!-- 좌/우 유리 방풍문 (열리면 바깥으로 슬라이드) -->
            <g id="svgDoorLeft" class="shield-door" style="transform: translateX(-46px)">
              <rect x="22" y="31" width="136" height="94" fill="#38bdf8" fill-opacity="0.14" stroke="#0284c7" stroke-width="1.5"/>
              <rect x="30" y="65" width="6" height="26" rx="2" fill="#0284c7"/>
            </g>
            <g id="svgDoorRight" class="shield-door" style="transform: translateX(46px)">
              <rect x="162" y="31" width="136" height="94" fill="#38bdf8" fill-opacity="0.14" stroke="#0284c7" stroke-width="1.5"/>
              <rect x="284" y="65" width="6" height="26" rx="2" fill="#0284c7"/>
            </g>

            <!-- 본체 베이스 -->
            <rect x="12" y="127" width="296" height="40" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
            <text x="160" y="152" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="JetBrains Mono, monospace" letter-spacing="1.5">PRECISION BALANCE MAX 220g d=0.1mg</text>
          </svg>
          <div class="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            <span>시약 팬 적재량: <b id="balVisualMass" class="font-mono text-slate-700 dark:text-slate-200">0.0000 g</b></span>
            <span>·</span>
            <span>유산지 상태: <b id="balPaperStatus" class="text-slate-700 dark:text-slate-200">미준비</b></span>
          </div>
        </div>

        <!-- LCD 디스플레이 & 핵심 제어 버튼 (5칸) -->
        <div class="md:col-span-5 flex flex-col gap-2.5">
          <!-- 녹색 백라이트 LCD 계기판 -->
          <div class="rounded-xl bg-[#0d1f17] border-2 border-slate-700 p-3.5 shadow-inner font-mono">
            <div class="flex items-center justify-between text-[11px] mb-1">
              <span id="balStabIndicator" class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">~ UNSTABLE (기류)</span>
              <span id="balNetIndicator" class="text-emerald-400/70">GROSS</span>
            </div>
            <div class="flex items-baseline justify-end gap-1.5">
              <span id="balLcdDigits" class="text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-400">0.0000</span>
              <span class="text-sm font-bold text-emerald-500">g</span>
            </div>
          </div>

          <!-- 방풍문 & 유산지 & TARE 버튼 -->
          <div class="grid grid-cols-2 gap-2">
            <button id="btnBalDoor" type="button" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white shadow-sm transition">
              방풍문 닫기
            </button>
            <button id="btnBalTare" type="button" class="py-2 px-2.5 rounded-xl text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-sm transition">
              TARE (영점)
            </button>
          </div>
          <button id="btnBalPaper" type="button" class="w-full py-2 px-3 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition">
            ① 유산지 두 번 접기 (홈 만들기)
          </button>
        </div>
      </div>

      <!-- 시약 스푼 투여 & 폐시약비커 덜어내기 컨트롤 -->
      <div class="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-1 text-xs">
          <span class="font-bold text-slate-600 dark:text-slate-300">시약스푼 정밀 투여 (방풍문이 열려 있어야 투입 가능)</span>
          <span class="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">※ 덜어낸 시약은 시약병이 아닌 폐시약비커로 버려집니다</span>
        </div>
        <div class="flex flex-wrap gap-1.5">
          <button type="button" data-delta="1.5" class="bal-spoon-btn px-2.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:border-blue-600">큰 스푼 (+약 1.5 g)</button>
          <button type="button" data-delta="0.2" class="bal-spoon-btn px-2.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:border-blue-600">중간 스푼 (+약 0.2 g)</button>
          <button type="button" data-delta="0.02" class="bal-spoon-btn px-2.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:border-blue-600">한 꼬집 (+약 0.02 g)</button>
          <button type="button" data-delta="0.002" class="bal-spoon-btn px-2.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:border-blue-600">약수저 톡톡 (+0.002 g)</button>
          <button type="button" data-delta="0.0003" class="bal-spoon-btn px-2.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:border-blue-600">미세 톡 (+0.0003 g)</button>
          <button type="button" data-delta="-0.015" class="bal-spoon-btn px-2.5 py-2 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300">덜어내기 (−0.015 g → 폐시약)</button>
          <button type="button" data-delta="-0.0015" class="bal-spoon-btn px-2.5 py-2 rounded-xl text-xs font-bold bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300">미세 덜기 (−0.0015 g → 폐시약)</button>
        </div>
      </div>

      <div id="balLocalMsg" class="text-xs font-bold min-h-[18px] text-blue-700 dark:text-blue-400"></div>

      <div class="flex items-center justify-end gap-2 pt-1">
        <button id="btnBalFinish" type="button" class="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition">
          방풍문 닫고 계량 완료 판정하기
        </button>
      </div>
    </div>
  `;

  const setBalMsg = (txt, isErr = false) => {
    const el = containerEl.querySelector('#balLocalMsg');
    if (!el) return;
    el.className = `text-xs font-bold min-h-[18px] ${isErr ? 'text-rose-600 dark:text-rose-400' : 'text-blue-700 dark:text-blue-400'}`;
    el.textContent = txt;
  };

  const updateBalanceGraphics = () => {
    const dLeft = containerEl.querySelector('#svgDoorLeft');
    const dRight = containerEl.querySelector('#svgDoorRight');
    const doorBadge = containerEl.querySelector('#balDoorBadge');
    const btnDoor = containerEl.querySelector('#btnBalDoor');

    if (state.doorOpen) {
      dLeft.style.transform = 'translateX(-46px)';
      dRight.style.transform = 'translateX(46px)';
      doorBadge.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200';
      doorBadge.textContent = '방풍문: 열림 (기류 흔들림 발생)';
      btnDoor.textContent = '방풍문 닫기';
    } else {
      dLeft.style.transform = 'translateX(0px)';
      dRight.style.transform = 'translateX(0px)';
      doorBadge.className = 'px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200';
      doorBadge.textContent = '방풍문: 닫힘 (기류 차단 · 안정)';
      btnDoor.textContent = '방풍문 열기';
    }

    const pGroup = containerEl.querySelector('#svgPaperGroup');
    const pStatus = containerEl.querySelector('#balPaperStatus');
    const btnPaper = containerEl.querySelector('#btnBalPaper');

    if (state.paperOnPan) {
      pGroup.classList.remove('hidden');
      pStatus.textContent = '접어서 팬에 올림 완료';
      btnPaper.textContent = '✓ 유산지 올림 완료';
      btnPaper.disabled = true;
      btnPaper.classList.add('opacity-60');
    } else if (state.paperFolded) {
      pStatus.textContent = '접기 완료 (올리기 대기)';
      btnPaper.textContent = '② 접은 유산지를 저울 팬에 올리기';
    }

    // 시약 가루 더미 크기
    const powder = containerEl.querySelector('#svgPowder');
    const rx = state.reagentMass > 0 ? Math.min(36, 6 + Math.sqrt(state.reagentMass) * 8) : 0;
    const ry = state.reagentMass > 0 ? Math.min(13, 2.5 + Math.sqrt(state.reagentMass) * 3) : 0;
    powder.setAttribute('rx', rx.toFixed(1));
    powder.setAttribute('ry', ry.toFixed(1));

    containerEl.querySelector('#balVisualMass').textContent = state.reagentMass.toFixed(4) + ' g';
  };

  // 실시간 LCD 갱신 (방풍문이 열려 있으면 기류 노이즈 ±0.0007 g 발생)
  const tickLcd = () => {
    const lcd = containerEl.querySelector('#balLcdDigits');
    const stab = containerEl.querySelector('#balStabIndicator');
    const netInd = containerEl.querySelector('#balNetIndicator');
    if (!lcd) { clearInterval(activeBalanceInterval); return; }

    const trueTotal = (state.paperOnPan ? state.paperMass : 0) + state.reagentMass - state.tareOffset;
    const airNoise = state.doorOpen ? (Math.random() * 0.0014 - 0.0007) : 0;
    const displayed = trueTotal + airNoise;

    lcd.textContent = (Math.abs(displayed) < 0.00005 ? 0 : displayed).toFixed(4);
    netInd.textContent = state.tareOffset > 0 ? 'NET (TARE)' : 'GROSS';

    if (state.doorOpen) {
      stab.className = 'px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold';
      stab.textContent = '~ UNSTABLE (문 열림)';
    } else {
      stab.className = 'px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold';
      stab.textContent = '* STABLE (안정)';
    }
  };
  activeBalanceInterval = setInterval(tickLcd, 160);
  updateBalanceGraphics();
  tickLcd();

  // 목표 질량 입력 확인
  if (targetMass !== null) {
    const checkT = () => {
      const v = parseFloat(containerEl.querySelector('#balTargetIn').value);
      const ok = !isNaN(v) && Math.abs(v - parseFloat(state.targetStr)) < 1e-9;
      const mk = containerEl.querySelector('#balTargetMark');
      mk.className = `text-xs font-extrabold ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`;
      if (ok) {
        state.typedTarget = true;
        mk.textContent = '✓ 확인됨';
      } else {
        state.tries++;
        if (onComplete) recordMiss();
        mk.textContent = state.tries >= 2 ? `정답: ${state.targetStr} g` : '✗ 다시 확인하세요';
      }
    };
    containerEl.querySelector('#balTargetBtn').onclick = checkT;
    containerEl.querySelector('#balTargetIn').onkeydown = e => { if (e.key === 'Enter') checkT(); };
  } else {
    containerEl.querySelector('#balFreeTarget').oninput = e => {
      if (parseFloat(e.target.value) > 0) state.targetStr = e.target.value;
    };
  }

  // 방풍문 토글
  containerEl.querySelector('#btnBalDoor').onclick = () => {
    state.doorOpen = !state.doorOpen;
    updateBalanceGraphics();
    tickLcd();
    setBalMsg(state.doorOpen ? '방풍문을 열었습니다. 시약을 덜거나 유산지를 올릴 수 있습니다.' : '방풍문을 닫았습니다. 기류가 차단되어 수치가 안정화(*)됩니다.');
  };

  // 유산지 접기 & 올리기
  containerEl.querySelector('#btnBalPaper').onclick = () => {
    if (!state.doorOpen) {
      setBalMsg('⚠️ 먼저 방풍문을 열어야 저울 팬 위에 유산지를 올릴 수 있습니다.', true);
      return;
    }
    if (!state.paperFolded) {
      state.paperFolded = true;
      updateBalanceGraphics();
      setBalMsg('유산지를 대각선으로 두 번 접어 시약이 흘러내리지 않게 홈을 만들었습니다. 한 번 더 눌러 팬에 올리세요.');
    } else if (!state.paperOnPan) {
      state.paperOnPan = true;
      updateBalanceGraphics();
      tickLcd();
      setBalMsg('접은 유산지를 저울 팬 중앙에 올렸습니다. 이제 방풍문을 닫고 TARE를 눌러 영점을 맞추세요.');
    }
  };

  // TARE 영점 조정
  containerEl.querySelector('#btnBalTare').onclick = () => {
    if (state.doorOpen) {
      setBalMsg('⚠️ 방풍문이 열려 있으면 기류 때문에 정확한 영점(TARE)을 잡을 수 없습니다! 문을 먼저 닫으세요.', true);
      return;
    }
    if (!state.paperOnPan) {
      setBalMsg('⚠️ 유산지를 먼저 접어서 팬 위에 올린 뒤 TARE를 눌러야 순수 시약 무게만 잴 수 있습니다.', true);
      return;
    }
    state.tareOffset = state.paperMass + state.reagentMass;
    state.taredWithPaper = true;
    tickLcd();
    setBalMsg('✓ 방풍문이 닫힌 상태에서 유산지 영점(0.0000 g)이 설정되었습니다. 문을 열고 시약을 덜어 올리세요.');
  };

  // 시약 스푼 투여 및 폐시약비커 덜어내기
  containerEl.querySelectorAll('.bal-spoon-btn').forEach(btn => {
    btn.onclick = () => {
      if (!state.doorOpen) {
        setBalMsg('⚠️ 방풍문이 닫혀 있습니다. 시약을 넣거나 덜어내려면 먼저 방풍문을 여세요.', true);
        return;
      }
      if (!state.paperOnPan || !state.taredWithPaper) {
        setBalMsg('⚠️ 유산지를 팬에 올리고 방풍문을 닫은 상태에서 TARE(영점)를 먼저 완료하세요.', true);
        return;
      }
      const delta = parseFloat(btn.dataset.delta);
      if (delta < 0 && state.reagentMass <= 0) {
        setBalMsg('덜어낼 시약이 유산지 위에 없습니다.', true);
        return;
      }
      const actualDelta = delta * (0.78 + 0.44 * Math.random());
      state.reagentMass = Math.max(0, +(state.reagentMass + actualDelta).toFixed(4));
      updateBalanceGraphics();
      tickLcd();

      if (delta < 0) {
        setBalMsg('과량 시약을 스푼으로 덜어내어 [폐시약비커]에 버렸습니다. (시약병 오염 방지)');
      } else {
        setBalMsg(`시약을 추가했습니다 (현재 순수 시약 질량: ${state.reagentMass.toFixed(4)} g). 정확한 판독을 위해 방풍문을 닫아 확인하세요.`);
      }
    };
  });

  // 최종 계량 판정
  containerEl.querySelector('#btnBalFinish').onclick = () => {
    if (!state.typedTarget) {
      setBalMsg('⚠️ 먼저 상단 입력칸에 계량할 목표 질량을 입력하고 [확인]을 누르세요.', true);
      return;
    }
    if (state.doorOpen) {
      setBalMsg('⚠️ 방풍문이 열려 있습니다! 최종 질량 판독 전에는 반드시 방풍문을 닫아 안정화(*)시켜야 합니다.', true);
      return;
    }
    if (!state.taredWithPaper) {
      setBalMsg('⚠️ 유산지 영점(TARE) 절차가 누락되었습니다.', true);
      return;
    }

    const targetNum = parseFloat(state.targetStr);
    const dec = (state.targetStr.split('.')[1] || '').length;
    const tol = dec >= 4 ? 0.0005 : 0.005;
    const diff = state.reagentMass - targetNum;

    if (Math.abs(diff) > tol) {
      if (onComplete) recordMiss();
      setBalMsg(`✗ 허용 오차 초과! 목표(${targetNum} g)보다 ${Math.abs(diff).toFixed(4)} g ${diff > 0 ? '많습니다' : '적습니다'} (허용 ±${tol} g).`, true);
      return;
    }

    clearInterval(activeBalanceInterval);
    setBalMsg(`🎉 정밀 계량 합격! 측정값: ${state.reagentMass.toFixed(4)} g (오차 ${diff >= 0 ? '+' : ''}${diff.toFixed(4)} g)`);
    if (onComplete) onComplete(state.reagentMass);
  };
}

export function stopBalance() {
  clearInterval(activeBalanceInterval);
}
