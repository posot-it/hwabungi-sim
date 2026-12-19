// 피펫 · 피펫필러 (단계 진행과 자유 연습실에서 함께 씀)
import { esc } from '../utils/dom.js';

// 실수가 나오면 부를 함수 (app.js에서 실수 횟수 세는 함수를 넣어 줘요)
let recordMiss = () => {};
export function setMissHandler(fn) {
  recordMiss = fn;
}

let activePipetteInterval = null;

export function mountPrecisionPipette(containerEl, cfg, onComplete = null) {
  clearInterval(activePipetteInterval);
  const {
    mode = 'whole',          // 'whole' (홀피펫/전량) | 'graduated' (메스피펫 다중 눈금)
    vol = 10,                // 피펫 용량 (mL)
    targets = [5, 10, 15],   // graduated 모드 목표 분주량 배열
    rinseReq = 2,            // 필요한 공세척 횟수
    sourceName = '표준용액',
    targetName = '100 mL 부피플라스크',
    liquidColor = '#38bdf8'
  } = cfg;

  // SVG 좌표계: 표선 0.0 mL = y 115, 끝 팁 시작 = y 265 (총 길이 150px)
  const TOP_MARK_Y = 115;
  const BOT_TIP_Y = 265;
  const PX_PER_ML = (BOT_TIP_Y - TOP_MARK_Y) / vol;

  let pState = {
    airEvacuated: false,   // A 밸브로 고무구 공기 뺐는지
    vacuumLevel: 0,        // 0 ~ 100% 흡입 잔여 압력
    liqY: BOT_TIP_Y,       // 현재 액면 Y좌표 (작을수록 위로 올라감)
    meniscusAligned: false,// 표선(또는 0눈금) 정확히 맞췄는지
    rinseDone: 0,          // 완료한 공세척 횟수
    gradStepIdx: 0,        // graduated 모드 현재 진행 인덱스 (0: 5mL, 1: 10mL, 2: 15mL)
    gradSubDelivered: 0,   // 현재 플라스크에 이미 넣은 양 (15 mL의 경우 10+5)
    contaminated: false    // 과흡입으로 필러 오염 발생 여부
  };

  const currentTargetVol = () => {
    if (mode !== 'graduated') return vol;
    const totalNeeded = targets[pState.gradStepIdx];
    return Math.min(vol, totalNeeded - pState.gradSubDelivered);
  };

  const getStopYForDispense = () => {
    if (mode !== 'graduated') return BOT_TIP_Y;
    const dispenseMl = currentTargetVol();
    return TOP_MARK_Y + dispenseMl * PX_PER_ML;
  };

  containerEl.innerHTML = `
    <div class="rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 p-4 sm:p-5 shadow-inner space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded bg-blue-700 text-white text-[11px] font-mono font-bold">${mode === 'graduated' ? `메스피펫 ${vol} mL` : `홀/전량피펫 ${vol} mL`}</span>
          <span class="text-sm font-extrabold">${esc(sourceName)} → ${esc(targetName)}</span>
        </div>
        <div class="flex items-center gap-2 text-xs font-bold">
          ${rinseReq > 0 ? `<span id="pipRinseBadge" class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">공세척: 0 / ${rinseReq}회</span>` : ''}
          ${mode === 'graduated' ? `<span id="pipGradBadge" class="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-900 dark:bg-blue-900/50 dark:text-blue-200">목표: 5 ppm (5.0 mL 분주)</span>` : ''}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <!-- 좌측: 피펫 전체 뷰 (5칸) -->
        <div class="md:col-span-5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/60 p-3 flex flex-col items-center">
          <svg viewBox="0 0 180 305" class="w-40 h-64 select-none">
            <!-- 피펫필러 고무구 -->
            <g id="pipBulbGrp" style="transform-origin: 90px 44px; transition: transform 0.25s">
              <path d="M90 14c-18 0-29 13-29 29 0 12 8 22 18 25v16h22V68c10-3 18-13 18-25 0-16-11-29-29-29z" fill="#e11d48" fill-opacity="0.88" stroke="#0f172a" stroke-width="2"/>
              <text x="90" y="46" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">A · S · E</text>
            </g>
            <!-- 유리관 외벽 -->
            <rect x="81" y="84" width="18" height="181" fill="none" stroke="currentColor" stroke-width="2"/>
            <clipPath id="mainPipClip"><rect x="82" y="85" width="16" height="179"/></clipPath>
            <g clip-path="url(#mainPipClip)">
              <rect id="mainPipLiq" x="81" y="265" width="18" height="200" fill="${liquidColor}" fill-opacity="0.6"/>
              <path id="mainPipMen" d="M81 265 Q90 270 99 265" fill="none" stroke="#0f172a" stroke-width="1.8"/>
            </g>
            <!-- 상단 0.0 표선 -->
            <line x1="68" y1="${TOP_MARK_Y}" x2="112" y2="${TOP_MARK_Y}" stroke="#e11d48" stroke-width="2"/>
            <text x="116" y="${TOP_MARK_Y + 4}" fill="#e11d48" font-size="10.5" font-weight="800" font-family="JetBrains Mono, monospace">0.0</text>
            <!-- 중간 눈금선 -->
            <line x1="81" y1="${TOP_MARK_Y + 37.5}" x2="90" y2="${TOP_MARK_Y + 37.5}" stroke="currentColor" stroke-width="1.2"/>
            <line x1="81" y1="${TOP_MARK_Y + 75}" x2="93" y2="${TOP_MARK_Y + 75}" stroke="currentColor" stroke-width="1.5"/>
            <text x="103" y="${TOP_MARK_Y + 78}" fill="currentColor" opacity="0.6" font-size="9.5" font-family="JetBrains Mono, monospace">${(vol / 2).toFixed(1)}</text>
            <line x1="81" y1="${TOP_MARK_Y + 112.5}" x2="90" y2="${TOP_MARK_Y + 112.5}" stroke="currentColor" stroke-width="1.2"/>
            <!-- 하단 끝 -->
            <path d="M81 265l9 24 9-24" fill="none" stroke="currentColor" stroke-width="2"/>
            <!-- 비커 액면 표시 -->
            <path d="M55 275h70v22a4 4 0 0 1-4 4H59a4 4 0 0 1-4-4z" fill="${liquidColor}" fill-opacity="0.22" stroke="currentColor" stroke-opacity="0.4" stroke-width="1.5"/>
          </svg>
          <div class="w-full mt-1">
            <div class="flex justify-between text-[10px] font-bold text-slate-500 mb-0.5">
              <span>고무구 진공 흡입력</span>
              <span id="pipVacTxt" class="font-mono">0% (공기 차 있음)</span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div id="pipVacBar" class="h-full bg-rose-600 transition-all" style="width: 0%"></div>
            </div>
          </div>
        </div>

        <!-- 우측: 메니스커스 3배 확대경 & A·S·E 정밀 조작 (7칸) -->
        <div class="md:col-span-7 flex flex-col gap-3">
          <!-- 3배 확대경 뷰포트 -->
          <div class="flex items-center gap-3.5 p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div class="w-24 h-24 rounded-full border-4 border-blue-700 dark:border-blue-500 overflow-hidden bg-slate-50 dark:bg-slate-900 shrink-0 relative shadow-inner">
              <svg viewBox="0 0 100 100" class="w-full h-full block">
                <!-- 확대된 유리관 벽 -->
                <rect x="26" y="0" width="48" height="100" fill="none" stroke="currentColor" stroke-opacity="0.35" stroke-width="2"/>
                <!-- 확대된 액체와 오목 메니스커스 -->
                <path id="zoomLiqPath" d="M27 120 Q50 132 73 120 L73 150 L27 150 Z" fill="${liquidColor}" fill-opacity="0.65"/>
                <path id="zoomMenCurve" d="M27 120 Q50 132 73 120" fill="none" stroke="#0f172a" stroke-width="2.5"/>
                <!-- 빨간 목표 표선 (항상 확대경 중앙 y=50에 위치) -->
                <line x1="10" y1="50" x2="90" y2="50" stroke="#e11d48" stroke-width="2.2" stroke-dasharray="4 2"/>
                <text x="88" y="45" text-anchor="end" fill="#e11d48" font-size="8.5" font-weight="800">눈높이 표선</text>
              </svg>
            </div>
            <div class="text-xs space-y-1">
              <div class="font-extrabold text-sm text-slate-800 dark:text-slate-100">메니스커스 3× 눈높이 확대경</div>
              <p class="text-slate-500 dark:text-slate-400 leading-snug">오목하게 휜 액면 곡선의 <b>가장 아랫부분(최하단)</b>이 빨간 점선에 닿도록 맞추세요.</p>
              <div class="pt-1 font-mono font-bold text-blue-700 dark:text-blue-400" id="pipErrorReadout">현재 오차: 표선 아래</div>
            </div>
          </div>

          <!-- A · S · E 3밸브 조작 버튼 -->
          <div class="grid grid-cols-3 gap-2">
            <button id="simPipA" type="button" class="py-2.5 px-2 rounded-xl font-extrabold text-xs sm:text-sm bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition">
              [A] 공기 빼기
            </button>
            <button id="simPipS" type="button" class="py-2.5 px-2 rounded-xl font-extrabold text-xs sm:text-sm bg-blue-700 hover:bg-blue-800 text-white shadow-sm select-none active:scale-95 transition">
              [S] 길게 흡입 ↑
            </button>
            <button id="simPipE" type="button" class="py-2.5 px-2 rounded-xl font-extrabold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm select-none active:scale-95 transition">
              [E] 길게 배출 ↓
            </button>
          </div>

          <!-- 미세 방울 조절 버튼 (정밀 눈금 맞추기용) -->
          <div class="grid grid-cols-2 gap-2">
            <button id="simPipMicroUp" type="button" class="py-1.5 px-2 rounded-lg text-xs font-bold border border-blue-300 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40">
              + 미세 흡입 (0.05 mL)
            </button>
            <button id="simPipMicroDown" type="button" class="py-1.5 px-2 rounded-lg text-xs font-bold border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40">
              − 한 방울 내리기 (0.05 mL)
            </button>
          </div>

          <!-- 공세척 버리기 / 표선 판정 / 본 용기 분주 액션 버튼 -->
          <div class="flex flex-wrap gap-2 pt-1">
            ${rinseReq > 0 ? `
              <button id="simPipRinse" type="button" class="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm transition">
                폐액비커에 공세척 버리기 (${pState.rinseDone}/${rinseReq})
              </button>
            ` : ''}
            <button id="simPipAlign" type="button" class="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 shadow-sm transition">
              0.0 표선 맞춤 확인
            </button>
            <button id="simPipDispense" type="button" class="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition">
              ${mode === 'graduated' ? '목표 눈금까지 분주' : '기벽에 대고 전량 분주'}
            </button>
          </div>
        </div>
      </div>

      <div id="pipLocalMsg" class="text-xs font-bold min-h-[18px] text-blue-700 dark:text-blue-400"></div>
    </div>
  `;

  const setPipMsg = (txt, isErr = false) => {
    const el = containerEl.querySelector('#pipLocalMsg');
    if (!el) return;
    el.className = `text-xs font-bold min-h-[18px] ${isErr ? 'text-rose-600 dark:text-rose-400' : 'text-blue-700 dark:text-blue-400'}`;
    el.textContent = txt;
  };

  const renderPipVisuals = () => {
    const mainLiq = containerEl.querySelector('#mainPipLiq');
    const mainMen = containerEl.querySelector('#mainPipMen');
    const zoomPath = containerEl.querySelector('#zoomLiqPath');
    const zoomCurve = containerEl.querySelector('#zoomMenCurve');
    const errRead = containerEl.querySelector('#pipErrorReadout');
    const vacBar = containerEl.querySelector('#pipVacBar');
    const vacTxt = containerEl.querySelector('#pipVacTxt');
    const bulb = containerEl.querySelector('#pipBulbGrp');

    if (!mainLiq) return;

    mainLiq.setAttribute('y', pState.liqY.toFixed(1));
    mainMen.setAttribute('d', `M81 ${pState.liqY.toFixed(1)} Q90 ${(pState.liqY + 5).toFixed(1)} 99 ${pState.liqY.toFixed(1)}`);

    // 확대경 목표 Y 계산: 표선 맞추기 전엔 TOP_MARK_Y(0.0), 맞춘 후 graduated 분주 시엔 목표 눈금 Y
    const refY = (pState.meniscusAligned && mode === 'graduated') ? getStopYForDispense() : TOP_MARK_Y;
    // 메니스커스 최하단은 liqY + 2.5px. 확대경 중앙(50) 기준으로 3.5배 확대 매핑
    const diffPx = (pState.liqY + 2.5) - refY;
    const zoomY = 50 + diffPx * 3.5 - 6; // 곡선 깊이가 6px이므로 최하단이 50 + diffPx*3.5에 오도록 조정

    zoomPath.setAttribute('d', `M27 ${zoomY.toFixed(1)} Q50 ${(zoomY + 12).toFixed(1)} 73 ${zoomY.toFixed(1)} L73 160 L27 160 Z`);
    zoomCurve.setAttribute('d', `M27 ${zoomY.toFixed(1)} Q50 ${(zoomY + 12).toFixed(1)} 73 ${zoomY.toFixed(1)}`);

    const diffMl = diffPx / PX_PER_ML;
    if (Math.abs(diffPx) <= 1.8) {
      errRead.className = 'pt-1 font-mono font-extrabold text-emerald-600 dark:text-emerald-400';
      errRead.textContent = '✓ 메니스커스 하단 눈금 일치 (±0.01 mL 이내)';
    } else {
      errRead.className = 'pt-1 font-mono font-bold text-blue-700 dark:text-blue-400';
      errRead.textContent = `눈금 오차: ${diffMl > 0 ? '표선 아래 ' : '표선 위 '}${Math.abs(diffMl).toFixed(2)} mL`;
    }

    vacBar.style.width = `${pState.vacuumLevel}%`;
    vacTxt.textContent = pState.vacuumLevel > 0 ? `${Math.round(pState.vacuumLevel)}% (흡입 가능)` : '0% (A로 공기 빼기 필요)';
    bulb.style.transform = pState.vacuumLevel > 15 ? `scaleX(${1 - pState.vacuumLevel * 0.0025}) scaleY(${1 - pState.vacuumLevel * 0.0012})` : 'scale(1)';

    const rBadge = containerEl.querySelector('#pipRinseBadge');
    if (rBadge) rBadge.textContent = `공세척: ${pState.rinseDone} / ${rinseReq}회`;
    const rBtn = containerEl.querySelector('#simPipRinse');
    if (rBtn) rBtn.textContent = `폐액비커에 공세척 버리기 (${pState.rinseDone}/${rinseReq})`;

    const gBadge = containerEl.querySelector('#pipGradBadge');
    if (gBadge && mode === 'graduated') {
      const ppmLabels = ['5 ppm (5.0 mL)', '10 ppm (10.0 mL)', '15 ppm (10.0 + 5.0 mL)'];
      gBadge.textContent = `목표: ${ppmLabels[pState.gradStepIdx] || '완료'} · 이번 분주: ${currentTargetVol().toFixed(1)} mL`;
    }
  };

  renderPipVisuals();

  // [A] 공기 빼기
  containerEl.querySelector('#simPipA').onclick = () => {
    pState.airEvacuated = true;
    pState.vacuumLevel = 100;
    renderPipVisuals();
    setPipMsg('✓ [A] 밸브를 누르고 고무구의 공기를 빼냈습니다. 이제 [S]를 길게 눌러 용액을 빨아올리세요.');
  };

  // [S] / [E] 연속 홀드 동작
  const runContinuousValve = (dir) => {
    if (dir < 0) {
      if (!pState.airEvacuated || pState.vacuumLevel <= 2) {
        setPipMsg('⚠️ 고무구 공기가 빠지지 않았습니다! 먼저 [A] 공기 빼기를 누르세요.', true);
        return;
      }
    }
    clearInterval(activePipetteInterval);
    activePipetteInterval = setInterval(() => {
      if (dir < 0) {
        if (pState.vacuumLevel <= 1) {
          clearInterval(activePipetteInterval);
          setPipMsg('고무구 진공이 다 찼습니다. [A]를 다시 눌러 공기를 빼면 계속 흡입할 수 있습니다.');
          return;
        }
        pState.liqY -= 2.1;
        pState.vacuumLevel = Math.max(0, pState.vacuumLevel - 0.85);
        if (pState.liqY < 86) {
          pState.liqY = 86;
          clearInterval(activePipetteInterval);
          if (onComplete) recordMiss();
          setPipMsg('🚨 경고! 과흡입으로 용액이 피펫필러 고무구 안으로 들어갔습니다! (필러 오염 주의)', true);
        }
      } else {
        if (pState.liqY >= BOT_TIP_Y) {
          pState.liqY = BOT_TIP_Y;
          clearInterval(activePipetteInterval);
          return;
        }
        pState.liqY = Math.min(BOT_TIP_Y, pState.liqY + 1.35);
      }
      renderPipVisuals();
    }, 30);
  };

  const stopContinuousValve = () => clearInterval(activePipetteInterval);

  const btnS = containerEl.querySelector('#simPipS');
  const btnE = containerEl.querySelector('#simPipE');
  ['mousedown', 'touchstart'].forEach(ev => {
    btnS.addEventListener(ev, e => { e.preventDefault(); runContinuousValve(-1); });
    btnE.addEventListener(ev, e => { e.preventDefault(); runContinuousValve(1); });
  });
  ['mouseup', 'mouseleave', 'touchend'].forEach(ev => {
    window.addEventListener(ev, stopContinuousValve);
  });

  // 미세 흡입 / 한 방울 내리기
  containerEl.querySelector('#simPipMicroUp').onclick = () => {
    if (!pState.airEvacuated || pState.vacuumLevel <= 1) {
      setPipMsg('⚠️ [A]를 눌러 고무구 진공을 확보하세요.', true);
      return;
    }
    pState.liqY = Math.max(88, pState.liqY - 0.05 * PX_PER_ML);
    pState.vacuumLevel = Math.max(0, pState.vacuumLevel - 0.5);
    renderPipVisuals();
  };
  containerEl.querySelector('#simPipMicroDown').onclick = () => {
    pState.liqY = Math.min(BOT_TIP_Y, pState.liqY + 0.05 * PX_PER_ML);
    renderPipVisuals();
  };

  // 공세척 버리기 (폐액비커)
  const btnRinse = containerEl.querySelector('#simPipRinse');
  if (btnRinse) {
    btnRinse.onclick = () => {
      if (pState.rinseDone >= rinseReq) {
        setPipMsg('공세척은 이미 모두 완료되었습니다. 이제 본 용액을 0.0 표선까지 채워 분주하세요.');
        return;
      }
      if (pState.liqY > BOT_TIP_Y - 25) {
        setPipMsg('⚠️ 먼저 [S]로 용액을 피펫 내부(1/3 이상)로 빨아올려 내벽을 적신 뒤 버리세요.', true);
        return;
      }
      pState.rinseDone++;
      pState.liqY = BOT_TIP_Y;
      pState.meniscusAligned = false;
      renderPipVisuals();
      setPipMsg(`✓ 공세척 ${pState.rinseDone}/${rinseReq}회 완료! 폐액비커에 비웠습니다.${pState.rinseDone < rinseReq ? ' 한 번 더 공세척하세요.' : ' 이제 0.0 표선까지 빨아올려 분주하세요.'}`);
    };
  }

  // 0.0 표선 맞춤 확인
  containerEl.querySelector('#simPipAlign').onclick = () => {
    if (pState.rinseDone < rinseReq) {
      setPipMsg(`⚠️ 본 분주 전에 공세척(${pState.rinseDone}/${rinseReq}회)을 먼저 완료해야 농도가 묽어지지 않습니다!`, true);
      return;
    }
    const meniscusBottom = pState.liqY + 2.5;
    const diff = Math.abs(meniscusBottom - TOP_MARK_Y);
    if (diff <= 1.8) {
      pState.meniscusAligned = true;
      renderPipVisuals();
      setPipMsg(`🎉 0.0 표선 맞춤 성공! 이제 [${mode === 'graduated' ? `목표 눈금(${currentTargetVol().toFixed(1)} mL)까지 분주` : '기벽에 대고 전량 분주'}]를 진행하세요.`);
    } else {
      if (onComplete) recordMiss();
      setPipMsg(`✗ 눈금 오차 발생! 메니스커스 아랫면이 빨간 표선보다 ${meniscusBottom < TOP_MARK_Y ? '위에 있습니다([E]로 내리세요)' : '아래에 있습니다([S]로 올리세요)'}.`, true);
    }
  };

  // 본 용기 분주
  containerEl.querySelector('#simPipDispense').onclick = () => {
    if (pState.rinseDone < rinseReq) {
      setPipMsg(`⚠️ 공세척(${pState.rinseDone}/${rinseReq}회)을 먼저 완료해 주세요!`, true);
      return;
    }
    if (!pState.meniscusAligned) {
      setPipMsg('⚠️ 먼저 메니스커스 하단을 0.0 표선에 맞추고 [0.0 표선 맞춤 확인]을 누르세요.', true);
      return;
    }

    if (mode === 'graduated') {
      const stopY = getStopYForDispense();
      const meniscusBottom = pState.liqY + 2.5;
      const diff = Math.abs(meniscusBottom - stopY);
      if (diff > 2.2) {
        setPipMsg(`⚠️ [E] 버튼과 [− 한 방울 내리기]를 이용해 확대경의 목표 눈금(${currentTargetVol().toFixed(1)} mL)까지 액면을 정확히 내린 뒤 누르세요!`, true);
        return;
      }

      const dispensedNow = currentTargetVol();
      pState.gradSubDelivered += dispensedNow;
      pState.meniscusAligned = false;

      if (pState.gradSubDelivered >= targets[pState.gradStepIdx]) {
        const donePpm = targets[pState.gradStepIdx];
        pState.gradStepIdx++;
        pState.gradSubDelivered = 0;

        if (pState.gradStepIdx >= targets.length) {
          clearInterval(activePipetteInterval);
          setPipMsg('🎉 5 ppm, 10 ppm, 15 ppm 표준용액 분주를 모두 완벽하게 완료했습니다!');
          if (onComplete) onComplete();
          return;
        }
        pState.liqY = BOT_TIP_Y;
        renderPipVisuals();
        setPipMsg(`✓ ${donePpm} ppm 분주 완료! 다음은 ${targets[pState.gradStepIdx]} ppm (${currentTargetVol().toFixed(1)} mL)입니다. 다시 0.0 표선으로 채우세요.`);
      } else {
        // 15 ppm = 10 mL 후 5 mL 추가 분주
        pState.liqY = BOT_TIP_Y;
        renderPipVisuals();
        setPipMsg(`✓ 15 ppm 플라스크에 10.0 mL를 먼저 넣었습니다! 이어서 5.0 mL를 추가로 분주해 총 15 mL를 채우세요.`);
      }
    } else {
      // 홀피펫 / 전량 메스피펫 자연 유하 배출
      pState.liqY = BOT_TIP_Y;
      pState.meniscusAligned = false;
      renderPipVisuals();
      clearInterval(activePipetteInterval);
      setPipMsg('🎉 플라스크 내벽에 피펫 끝을 대고 자연 유하로 정확히 분주했습니다! (끝부분 잔여 방울은 불어내지 않습니다)');
      if (onComplete) onComplete();
    }
  };
}

export function stopPipette() {
  clearInterval(activePipetteInterval);
}
