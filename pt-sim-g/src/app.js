import { FIXED, TOOLS, REAG, SOLS, LOC } from './data/catalog.js';
import { STEPS, NAV_LABELS } from './data/steps.js';
import { getLabel, getIcon, getShortName } from './items.js';
import { mountPrecisionBalance, stopBalance, setMissHandler as setBalanceMissHandler } from './engines/balance.js';
import { mountPrecisionPipette, stopPipette, setMissHandler as setPipetteMissHandler } from './engines/pipette.js';
import { gaussianNoise, evalFormula, formatNum } from './utils/formula.js';
import { $, esc } from './utils/dom.js';

// 상태, 카드, 약도, 실험대, 단계 진행, 답안지, 그래프, 자유 연습실
export function initApp() {
  /* ==================== 2. 전역 상태 & 유틸 ==================== */
  let cur = 0;
  let miss = 0;
  let stepMiss = 0;
  let sel = new Set();
  let seq = [];
  let owned = [];
  let shuffled = [];
  let done = false;
  let measured = false;
  let station = 'seat';
  let activeCat = 'all';
  let unkTarget = (0.2 + Math.random() * 0.1).toFixed(4);

  const STD = [0, 5, 10, 15];
  const data = { mass: null, abs: [null, null, null, null, null] };
  const FIX_AT = {
    bal: ['balance', 'paper', 'spoon', 'wasteR'],
    hood: ['cyl'],
    seat: ['squeeze', 'kim']
  };

  /* 경과 시간 타이머 */
  let startTime = Date.now();
  setInterval(() => {
    const sec = Math.floor((Date.now() - startTime) / 1000);
    $('timerTxt').textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  }, 1000);

  /* ==================== 3. 트레이 & 인벤토리 ==================== */
  function makeCardHTML(id, title, sub, iconId, badge, extraCls = '', isFixed = false) {
    return `
      <button type="button" class="item-card ${extraCls} p-2.5 flex flex-col items-center text-center gap-1 min-h-[104px] justify-between"
              data-id="${id}" aria-pressed="false" ${isFixed ? 'disabled' : ''}>
        ${badge ? `<span class="absolute top-1.5 left-2 text-[10px] font-mono font-bold text-slate-400">${esc(badge)}</span>` : ''}
        <svg class="w-9 h-9 mt-1 text-slate-700 dark:text-slate-200 shrink-0"><use href="#i-${iconId}"/></svg>
        <div class="w-full">
          <div class="text-xs font-bold leading-tight break-keep text-slate-800 dark:text-slate-100">${esc(title)}</div>
          ${sub ? `<div class="text-[10.5px] text-slate-500 dark:text-slate-400 leading-tight mt-0.5 break-words">${esc(sub)}</div>` : ''}
        </div>
      </button>
    `;
  }

  function drawTray(freshId = null) {
    $('gTools').innerHTML = TOOLS.map((t, i) => makeCardHTML(t[0], t[1], t[2], t[3], `#${i + 1}`)).join('');
    $('gReag').innerHTML = REAG.map((t, i) => makeCardHTML(t[0], t[1], t[2], t[3], `R${i + 1}`)).join('');
    $('gFix').innerHTML = FIXED.map(t => makeCardHTML(t[0], t[1], t[2], t[3], '', 'fixed-card', true)).join('');
    $('gSol').innerHTML = owned.map(k => makeCardHTML(k, SOLS[k][0], SOLS[k][1], SOLS[k][2], 'SOL', `sol-card ${k === freshId ? 'pop-in' : ''}`)).join('');

    $('solEmpty').style.display = owned.length ? 'none' : 'block';
    $('solCountBadge').textContent = owned.length;

    document.querySelectorAll('.item-card:not(.fixed-card)').forEach(btn => {
      btn.onclick = () => toggleCard(btn.dataset.id);
    });
    syncSelection();
  }

  function syncSelection() {
    document.querySelectorAll('.item-card').forEach(btn => {
      const on = sel.has(btn.dataset.id);
      btn.classList.toggle('selected', on);
      btn.setAttribute('aria-pressed', on);
    });
    const s = STEPS[cur];
    const showDock = !done && s && s.type === 'pick' && !s.passed && !s.activeSim;
    const dock = $('dock');
    if (showDock) {
      dock.classList.remove('hidden');
      dock.classList.add('flex');
      $('dockTxt').textContent = `실험대에 ${sel.size}개 선택됨`;
    } else {
      dock.classList.add('hidden');
      dock.classList.remove('flex');
    }
    drawStage();
  }

  function toggleCard(id) {
    const s = STEPS[cur];
    if (done) return;
    if (s.passed) {
      showFeedback(true, '이 단계는 이미 완료되었습니다', '<div>하단의 <b>[다음 단계]</b> 버튼을 눌러 계속 진행하세요.</div>');
      return;
    }
    if (s.activeSim) {
      showFeedback(false, '지금은 정밀 기구 조작 시간입니다', '<div>실험대의 저울/피펫 인터페이스를 먼저 완료해 주세요.</div>');
      return;
    }
    if (s.type !== 'pick') {
      showFeedback(false, '이번 단계는 카드를 고르지 않습니다', '<div>실험대의 조작 인터페이스를 이용해 진행해 주세요.</div>');
      showTab('bench');
      return;
    }
    if (sel.has(id)) sel.delete(id);
    else sel.add(id);

    hideFeedback();
    showTab('bench');
    syncSelection();
  }

  document.querySelectorAll('.tray-cat-btn').forEach(btn => {
    btn.onclick = () => {
      activeCat = btn.dataset.cat;
      document.querySelectorAll('.tray-cat-btn').forEach(b => {
        const active = b.dataset.cat === activeCat;
        b.className = active
          ? 'tray-cat-btn px-2.5 py-1.5 rounded-lg bg-blue-700 text-white font-semibold'
          : 'tray-cat-btn px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold';
      });
      document.querySelectorAll('#trayScroll > div').forEach(sec => {
        sec.style.display = (activeCat === 'all' || sec.dataset.sec === activeCat) ? 'block' : 'none';
      });
    };
  });

  /* ==================== 4. 미니맵 이동 ==================== */
  let walkTimer = 0;
  function walkTo(locs) {
    const avatar = $('meAvatar');
    let idx = 0;
    clearTimeout(walkTimer);

    const stepMove = () => {
      const target = LOC[locs[idx]];
      avatar.classList.add('walking');
      avatar.style.transform = `translate(${target[0]}px, ${target[1]}px)`;

      document.querySelectorAll('.map-zone').forEach(z => {
        z.classList.toggle('hot', z.dataset.z === locs[idx]);
      });

      const routeText = locs.length > 1
        ? ` <span class="text-slate-400 mx-1">·</span> 동선: <span class="text-blue-700 dark:text-blue-400 font-bold">${locs.map(k => LOC[k][2]).join(' → ')}</span>`
        : '';
      $('whereTxt').innerHTML = `<span class="inline-block w-2 h-2 rounded-full bg-emerald-500"></span> 지금 위치: <b>${esc(target[2])}</b>${routeText}`;
      $('stationTag').textContent = `위치: ${target[2]}`;

      idx++;
      walkTimer = setTimeout(() => {
        if (idx < locs.length) stepMove();
        else avatar.classList.remove('walking');
      }, 950);
    };
    stepMove();
  }

  /* ==================== 5. 실험대 스테이지 ==================== */
  function getBenchItems() {
    const s = STEPS[cur];
    if (done) return [];
    const fixedHere = FIX_AT[station] || [];
    const chosen = (s.type === 'order' || s.type === 'balance_drill' || s.type === 'pipette_drill') ? s.bench : [...sel];
    return [...fixedHere, ...chosen.filter(x => !fixedHere.includes(x))];
  }

  function drawStage() {
    const s = STEPS[cur];
    const items = getBenchItems();
    const mainId = s && s.main;
    const stage = $('stage');

    if (!items.length) {
      stage.innerHTML = `
        <div id="stageMsg" class="absolute bottom-2.5 inset-x-3 text-center text-sm font-bold text-blue-700 dark:text-blue-400"></div>
        <div class="text-center text-sm text-slate-400 py-10">
          ${done ? '실험 완료! [답안지 · 검량선] 탭에서 계산해 보세요.' : '고른 기구와 시약이 여기에 올라옵니다.'}
        </div>`;
      return;
    }

    stage.innerHTML = `
      <div id="stageMsg" class="absolute bottom-2.5 inset-x-3 text-center text-sm font-bold text-rose-600 dark:text-rose-400 min-h-[20px]"></div>
      ${items.map(id => {
        const isMain = id === mainId;
        return `
          <div class="stage-item flex flex-col items-center gap-1 ${isMain ? 'scale-110' : ''}" data-id="${id}">
            <svg class="${isMain ? 'w-14 h-14 sm:w-16 sm:h-16 text-blue-700 dark:text-blue-400' : 'w-11 h-11 sm:w-12 sm:h-12 text-slate-700 dark:text-slate-200'} drop-shadow-sm">
              <use href="#i-${getIcon(id)}"/>
            </svg>
            <span class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-white/85 dark:bg-slate-800/85 px-2 py-0.5 rounded-full border border-slate-200/70 dark:border-slate-700 max-w-[100px] truncate">
              ${esc(getShortName(id))}
            </span>
          </div>
        `;
      }).join('')}
    `;
  }

  function triggerAnim(el, animName) {
    if (!el) return;
    el.classList.remove('anim-pour', 'anim-mix', 'anim-flip', 'anim-fill', 'anim-wait', 'anim-squeeze');
    void el.offsetWidth;
    el.classList.add('anim-' + animName);
  }

  function playAction(kind, msg) {
    const [act, targetId] = kind.split(':');
    const s = STEPS[cur];
    const el = document.querySelector(`.stage-item[data-id="${targetId || s.main}"]`) || document.querySelector('.stage-item');
    triggerAnim(el, act);

    const msgBox = $('stageMsg');
    if (msgBox && msg) {
      msgBox.textContent = msg;
      setTimeout(() => { if (msgBox.textContent === msg) msgBox.textContent = ''; }, 1700);
    }
  }

  function showTab(tab) {
    const isBench = tab === 'bench';
    $('tBench').setAttribute('aria-selected', isBench);
    $('tSheet').setAttribute('aria-selected', !isBench);

    $('tBench').className = isBench
      ? 'px-4 py-2 rounded-xl text-sm font-bold transition bg-blue-700 text-white shadow-sm'
      : 'px-4 py-2 rounded-xl text-sm font-bold transition bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700';

    $('tSheet').className = !isBench
      ? 'px-4 py-2 rounded-xl text-sm font-bold transition bg-blue-700 text-white shadow-sm flex items-center gap-1.5'
      : 'px-4 py-2 rounded-xl text-sm font-bold transition bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1.5';

    $('pBench').hidden = !isBench;
    $('pSheet').hidden = isBench;
    if (!isBench) {
      $('sheetBadge').classList.add('hidden');
      drawChart();
    }
  }
  $('tBench').onclick = () => showTab('bench');
  $('tSheet').onclick = () => showTab('sheet');

  /* ==================== 8. 14단계 렌더링 & 진행 ==================== */
  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.length > 1 && a.every((x, i) => x === arr[i])) [a[0], a[1]] = [a[1], a[0]];
    return a;
  }

  function drawTimeline() {
    const items = STEPS.map((s, i) => [s.code, NAV_LABELS[i]]).concat([['완료', '답안지']]);
    const activeIdx = done ? STEPS.length : cur;
    $('stepNav').innerHTML = items.map((it, i) => {
      const isDone = i < activeIdx;
      const isCur = i === activeIdx;
      let cls = 'py-1 px-1 rounded-lg border text-[10.5px] leading-tight transition ';
      if (isCur) cls += 'bg-yellow-300/90 dark:bg-yellow-500/30 border-yellow-500 text-slate-950 dark:text-yellow-200 font-extrabold shadow-sm';
      else if (isDone) cls += 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 font-semibold';
      else cls += 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-400';
      return `<li class="${cls}" ${isCur ? 'aria-current="step"' : ''}>
        <div class="font-mono text-[10px]">${isDone ? '✓ ' : ''}${esc(it[0])}</div>
        <div class="truncate">${esc(it[1])}</div>
      </li>`;
    }).join('');
  }

  function renderStep() {
    stopBalance();
    stopPipette();

    const s = STEPS[cur];
    sel = new Set();
    seq = [];
    stepMiss = 0;
    s.passed = false;
    s.weighed = false;
    s.pipetted = false;
    s.activeSim = false;

    $('barFill').style.width = `${(cur / STEPS.length) * 100}%`;
    $('progTxt').textContent = `${cur} / ${STEPS.length} 단계`;
    drawTimeline();

    let todoText = '트레이에서 필요한 카드를 골라 실험대에 올리고 [확인]을 누르세요.';
    if (s.type === 'order') todoText = '실험대 아래 동작 버튼을 올바른 순서대로 누르고 [확인]을 누르세요.';
    else if (s.type === 'balance_drill') todoText = '아래 정밀 전자저울 시뮬레이터에서 방풍문·유산지·TARE·계량 절차를 직접 완료하세요.';
    else if (s.type === 'pipette_drill') todoText = '아래 피펫필러 시뮬레이터에서 [A] 공기 빼기 → [S] 흡입 → 메니스커스 표선 맞춤 → 분주를 완료하세요.';
    else if (s.weigh) todoText = '필요한 카드를 골라 [확인]을 누른 뒤 정밀 전자저울에서 무게를 달아 주세요.';
    else if (s.pipCfg) todoText = '필요한 카드를 골라 [확인]을 누른 뒤 정밀 피펫 시뮬레이터에서 공세척 및 분주를 수행하세요.';

    let html = `
      <div class="flex items-center justify-between gap-2 mb-2">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-lg text-xs font-mono font-extrabold bg-blue-700 text-white tracking-wide">${esc(s.code)}</span>
          <span class="text-xs font-semibold text-slate-400">STEP ${cur + 1} / ${STEPS.length}</span>
        </div>
        <button id="btnQuickSkip" type="button" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300 bg-slate-100 dark:bg-slate-800 transition" title="이미 숙달된 단계 빠르게 통과">
          빠른 복습 (자동 시연) ⏭
        </button>
      </div>
      <h2 class="text-xl sm:text-2xl font-extrabold tracking-tight mb-1.5">${esc(s.title)}</h2>
      <p class="text-sm font-medium text-blue-700 dark:text-blue-400 mb-2.5">${esc(s.easy)}</p>
      <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-3">${esc(s.how)}</p>
      ${s.weigh && s.weigh[1] == null ? `
        <div class="mb-3 px-3.5 py-2 rounded-xl bg-yellow-50 dark:bg-yellow-950/40 border border-yellow-400/70 text-sm font-bold text-yellow-900 dark:text-yellow-200">
          📋 오늘 받은 공시량: <span class="font-mono text-base underline">${unkTarget} g</span>
        </div>
      ` : ''}
      <div class="flex items-start sm:items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold">
        <span class="px-2 py-0.5 rounded-md bg-rose-600 text-white text-xs font-bold shrink-0">할 일</span>
        <span>${esc(todoText)}</span>
      </div>
    `;

    if (s.calc) {
      html += `
        <div class="mt-3.5 p-3.5 rounded-xl border border-dashed border-blue-500 bg-blue-50/40 dark:bg-blue-950/30 text-sm">
          <div class="font-bold text-blue-700 dark:text-blue-300 mb-2">🧮 가볍게 계산: ${esc(s.calc[0])}</div>
          <div class="flex items-center gap-2 flex-wrap">
            <input id="cIn" inputmode="decimal" placeholder="답 입력" aria-label="중간 계산 답"
                   class="w-28 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono text-sm">
            <span class="font-semibold">${esc(s.calc[2])}</span>
            <button id="cBtn" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-700 text-white">확인</button>
            <span id="cMk" class="text-xs font-extrabold"></span>
          </div>
        </div>
      `;
    }

    const hideDefaultActs = s.type === 'balance_drill' || s.type === 'pipette_drill';
    html += `
      <div id="acts" class="mt-4 flex flex-wrap gap-2.5 ${hideDefaultActs ? 'hidden' : ''}">
        <button id="check" class="px-5 py-2.5 rounded-xl text-sm font-bold bg-slate-900 dark:bg-blue-700 text-white hover:opacity-90 transition shadow-sm">확인</button>
        <button id="hint" class="px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition">힌트</button>
      </div>
      <div id="fb" class="hidden mt-4 p-3.5 rounded-xl text-sm border-l-4"></div>
    `;

    $('stepQ').innerHTML = html;
    if ($('check')) $('check').onclick = checkStep;
    if ($('hint')) $('hint').onclick = showHint;

    // 빠른 복습 (자동 시연)
    $('btnQuickSkip').onclick = () => {
      if (s.passed) return;
      if (s.weigh && s.weigh[1] == null && data.mass == null) {
        data.mass = parseFloat(unkTarget);
        $('massIn').value = data.mass.toFixed(4);
      }
      s.weighed = true;
      s.pipetted = true;
      s.activeSim = false;
      $('precisionLab').innerHTML = '';
      $('benchCtl').innerHTML = '';
      $('acts').classList.remove('hidden');
      completeStep(s);
    };

    if (s.calc) {
      const checkMini = () => {
        const v = evalFormula($('cIn').value);
        const ok = v != null && Math.abs(v - s.calc[1]) <= Math.abs(s.calc[1]) * 0.005;
        $('cMk').className = `text-xs font-extrabold ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`;
        $('cMk').textContent = ok ? '✓ 정답' : '✗ 다시 계산해 보세요';
      };
      $('cBtn').onclick = checkMini;
      $('cIn').onkeydown = e => { if (e.key === 'Enter') checkMini(); };
    }

    $('precisionLab').innerHTML = '';
    $('benchCtl').innerHTML = '';

    // 특수 드릴 단계 (1단계 저울 기초 / 8단계 피펫 기초)
    if (s.type === 'balance_drill') {
      s.activeSim = true;
      mountPrecisionBalance($('precisionLab'), {
        reagName: s.weigh[2],
        targetMass: s.weigh[1],
        isUnknown: false,
        onComplete: () => {
          s.weighed = true;
          s.activeSim = false;
          $('precisionLab').innerHTML = '';
          $('acts').classList.remove('hidden');
          completeStep(s);
        }
      });
    } else if (s.type === 'pipette_drill') {
      s.activeSim = true;
      mountPrecisionPipette($('precisionLab'), s.pipCfg, () => {
        s.pipetted = true;
        s.activeSim = false;
        $('precisionLab').innerHTML = '';
        $('acts').classList.remove('hidden');
        completeStep(s);
      });
    } else if (s.type === 'order') {
      shuffled = shuffleArr(s.acts);
      $('benchCtl').innerHTML = `
        <div class="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">선택된 동작 순서</div>
        <ol id="seq" class="space-y-1.5 mb-3"></ol>
        <div class="grid gap-2">
          ${shuffled.map((o, i) => `
            <button type="button" class="opt-btn text-left px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 hover:border-blue-600 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 text-xs sm:text-sm font-medium transition" data-i="${i}">
              ${esc(o[0])}
            </button>
          `).join('')}
        </div>
        <div class="mt-3 flex justify-end">
          <button id="undo" class="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">하나 지우기</button>
        </div>
      `;
      document.querySelectorAll('.opt-btn').forEach(btn => {
        btn.onclick = () => {
          const item = shuffled[+btn.dataset.i];
          if (seq.includes(item[0]) || s.passed) return;
          seq.push(item[0]);
          hideFeedback();
          playAction(item[1]);
          drawSequence();
        };
      });
      $('undo').onclick = () => { if (!s.passed) { seq.pop(); drawSequence(); } };
    }

    station = s.loc[0];
    walkTo([s.loc[0]]);
    showTab('bench');
    syncSelection();
    if (s.type === 'order') drawSequence();
  }

  function drawSequence() {
    $('seq').innerHTML = seq.length
      ? seq.map((t, idx) => `
          <li class="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-yellow-100/80 dark:bg-yellow-950/50 border border-yellow-300 dark:border-yellow-800 text-xs sm:text-sm font-semibold">
            <span class="w-5 h-5 rounded-full bg-yellow-500 text-slate-950 text-xs font-extrabold flex items-center justify-center shrink-0">${idx + 1}</span>
            <span>${esc(t)}</span>
          </li>
        `).join('')
      : `<li class="text-xs text-slate-400 py-2 px-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">아래 동작 버튼을 순서대로 클릭하세요.</li>`;

    document.querySelectorAll('.opt-btn').forEach(btn => {
      const used = seq.includes(shuffled[+btn.dataset.i][0]);
      btn.classList.toggle('opacity-35', used);
      btn.classList.toggle('pointer-events-none', used);
    });
  }

  function hideFeedback() {
    const f = $('fb');
    if (f) f.classList.add('hidden');
  }

  function showFeedback(ok, title, html) {
    const f = $('fb');
    f.className = `mt-4 p-3.5 rounded-xl text-sm border-l-4 block ${
      ok
        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-950 dark:text-emerald-100'
        : 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-950 dark:text-rose-100'
    }`;
    f.innerHTML = `<div class="font-extrabold mb-1">${esc(title)}</div>${html}`;
    if (!ok) {
      const q = $('stepQ');
      q.classList.remove('shake-box');
      void q.offsetWidth;
      q.classList.add('shake-box');
    }
  }

  function recordMiss() {
    miss++;
    stepMiss++;
    $('missTxt').textContent = `실수 ${miss}번`;
  }
  setBalanceMissHandler(recordMiss);
  setPipetteMissHandler(recordMiss);

  function checkStep() {
    const s = STEPS[cur];
    if (s.passed || s.activeSim) return;

    if (s.type === 'pick') {
      const missing = s.req.filter(x => !sel.has(x));
      const extra = [...sel].filter(x => !s.req.includes(x) && !s.ok.includes(x));

      if (!missing.length && !extra.length) {
        // 1) 정밀 전자저울 계량이 필요한 단계
        if (s.weigh && !s.weighed) {
          s.activeSim = true;
          station = 'bal';
          walkTo(['bal']);
          $('dock').classList.add('hidden');
          showTab('bench');
          syncSelection();
          $('acts').classList.add('hidden');
          showFeedback(true, '저울대로 이동했습니다', `<div>실험대의 <b>정밀 전자저울</b>에서 ${esc(s.weigh[2])}을(를) 달아 주세요.</div>`);

          mountPrecisionBalance($('precisionLab'), {
            reagName: s.weigh[2],
            targetMass: s.weigh[1] ?? unkTarget,
            isUnknown: s.weigh[1] == null,
            onComplete: (measuredMass) => {
              if (s.weigh[1] == null) {
                data.mass = Math.round(measuredMass * 10000) / 10000;
                $('massIn').value = data.mass.toFixed(4);
              }
              s.weighed = true;
              s.activeSim = false;
              $('precisionLab').innerHTML = '';
              $('acts').classList.remove('hidden');
              completeStep(s);
            }
          });
          return;
        }

        // 2) 정밀 피펫 & 피펫필러 조작이 필요한 단계
        if (s.pipCfg && !s.pipetted) {
          s.activeSim = true;
          station = 'seat';
          walkTo(['seat']);
          $('dock').classList.add('hidden');
          showTab('bench');
          syncSelection();
          $('acts').classList.add('hidden');
          showFeedback(true, '기구 준비 완료! 피펫 조작을 시작합니다', '<div>실험대의 <b>피펫필러 & 3× 메니스커스 확대경</b>으로 공세척 및 정밀 분주를 완료하세요.</div>');

          mountPrecisionPipette($('precisionLab'), s.pipCfg, () => {
            s.pipetted = true;
            s.activeSim = false;
            $('precisionLab').innerHTML = '';
            $('acts').classList.remove('hidden');
            completeStep(s);
          });
          return;
        }

        return completeStep(s);
      }

      recordMiss();
      let msg = '';
      if (missing.length) msg += `<div>빠진 게 <b>${missing.length}개</b> 있어요.</div>`;
      if (extra.length) msg += `<div>이번 단계에 안 쓰는 것: ${extra.map(x => esc(getLabel(x))).join(', ')}</div>`;
      if (stepMiss >= 2 && missing.length) {
        msg += `<div class="mt-1 text-xs font-bold text-rose-700 dark:text-rose-300">빠진 것 하나 알려줄게요: ${esc(getLabel(missing[0]))}</div>`;
      }
      showFeedback(false, '앗, 다시 한 번!', msg);
    } else if (s.type === 'order') {
      if (seq.length < s.acts.length) {
        showFeedback(false, '아직 덜 했어요', '<div>실험대 아래 동작 버튼을 남김없이 순서대로 눌러 주세요.</div>');
        showTab('bench');
        return;
      }
      const wrongIdx = seq.findIndex((t, i) => t !== s.acts[i][0]);
      if (wrongIdx < 0) return completeStep(s);

      recordMiss();
      showFeedback(false, '순서가 달라요', `<div>${wrongIdx + 1}번째부터 틀렸어요. "하나 지우기"로 고쳐 보세요.</div>`);
    }
  }

  function showHint() {
    const s = STEPS[cur];
    if (s.type === 'pick') {
      showFeedback(
        true,
        '힌트',
        `<div>필요한 것: <b>${s.req.map(x => esc(getLabel(x))).join(', ')}</b></div>` +
        (s.ok.length ? `<div class="text-xs mt-1 opacity-80">있어도 괜찮은 것: ${s.ok.map(x => esc(getLabel(x))).join(', ')}</div>` : '')
      );
    } else if (s.type === 'order') {
      showFeedback(true, '힌트', `<div>첫 동작은 <b>"${esc(s.acts[0][0])}"</b></div>`);
    }
  }

  function completeStep(s) {
    s.passed = true;
    $('dock').classList.add('hidden');
    $('dock').classList.remove('flex');

    if (s.loc.length > 1) {
      station = s.loc[s.loc.length - 1];
      walkTo(s.loc.slice(1));
      if (s.type === 'pick') syncSelection();
    }
    if (s.type === 'pick') {
      setTimeout(() => playAction(s.anim, s.msg), s.loc.length > 1 ? 350 : 0);
    }

    if (s.code === 'C-1' && data.mass == null) {
      data.mass = Math.round((0.2 + Math.random() * 0.1) * 10000) / 10000;
      $('massIn').value = data.mass.toFixed(4);
    }

    let fbHtml = `<div class="mt-1.5 text-xs sm:text-sm bg-white/70 dark:bg-slate-900/50 p-2.5 rounded-lg border border-emerald-200 dark:border-emerald-800/60">
      <strong class="text-rose-600 dark:text-rose-400">주의</strong> ${esc(s.tip)}
    </div>`;

    if (s.code === 'C-1') {
      fbHtml = `<div class="font-bold">단 미지시료: <span class="font-mono text-blue-700 dark:text-blue-400">${data.mass.toFixed(4)} g</span> (답안지에 자동 기록됨)</div>` + fbHtml;
    }
    if (s.give) {
      fbHtml = `<div class="font-bold text-yellow-800 dark:text-yellow-300">새 용액 카드가 생겼어요: ${esc(getLabel(s.give))}</div>` + fbHtml;
    }
    if (cur === STEPS.length - 1) {
      runSpectrophotometer();
      fbHtml = `<div class="font-bold text-blue-700 dark:text-blue-300">측정 끝! 흡광도가 답안지에 적혔어요.</div>` + fbHtml;
    }

    showFeedback(true, stepMiss ? '통과!' : '완벽해요!', fbHtml);

    $('acts').classList.remove('hidden');
    $('acts').innerHTML = `
      <button id="next" class="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition">
        ${cur === STEPS.length - 1 ? '답안지 쓰러 가기' : '다음 단계'}
      </button>
    `;
    $('next').onclick = () => {
      if (s.give && !owned.includes(s.give)) owned.push(s.give);
      cur++;
      if (cur >= STEPS.length) {
        finishAllSteps();
        return;
      }
      drawTray(s.give);
      renderStep();
      if (window.innerWidth < 1024) $('mapQ').scrollIntoView({ behavior: 'smooth' });
    };
  }

  /* ==================== 9. UV-VIS 흡광도 & 답안지 채점 ==================== */
  function runSpectrophotometer() {
    const sd = 0.0015 + 0.0025 * Math.min(miss, 8);
    const m = 0.0285;
    const b = 0.004;
    const trueConc = data.mass * 1000 * 0.6170 * 5 / 100;
    const calcAbs = c => Math.max(0, m * c + b + gaussianNoise() * sd);

    data.abs = [...STD.map(calcAbs), calcAbs(trueConc)].map(v => Math.round(v * 1000) / 1000);
    measured = true;
    $('sheetBadge').classList.remove('hidden');
    drawAbsTable();
  }

  function finishAllSteps() {
    done = true;
    cur = STEPS.length - 1;
    drawTimeline();
    $('barFill').style.width = '100%';
    $('progTxt').textContent = `${STEPS.length} / ${STEPS.length} 단계`;
    walkTo(['seat']);

    $('stepQ').innerHTML = `
      <div class="flex items-center gap-2 mb-2">
        <span class="px-2.5 py-1 rounded-lg text-xs font-mono font-extrabold bg-emerald-600 text-white">마무리</span>
      </div>
      <h2 class="text-xl sm:text-2xl font-extrabold mb-1.5">답안지 작성</h2>
      <p class="text-sm text-blue-700 dark:text-blue-400 font-medium mb-2">실험은 끝났어요. 이제 계산만 남았어요.</p>
      <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
        답안지 탭에서 기울기, 절편, 상관계수, 미지시료 농도, 인산 함량, 오차율을 채우고 채점해 보세요. 칸에는 숫자나 식을 쓸 수 있고, "공식 보기"를 펼치면 식이 나와요.
      </p>
      <div class="flex flex-wrap gap-2.5">
        <button id="goSheet" class="px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-sm">답안지 열기</button>
        <button id="again" class="px-4 py-2.5 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">처음부터 다시</button>
      </div>
    `;
    $('goSheet').onclick = () => {
      showTab('sheet');
      $('benchQ').scrollIntoView({ behavior: 'smooth' });
    };
    $('again').onclick = resetSimulation;
    $('precisionLab').innerHTML = '';
    $('benchCtl').innerHTML = '';
    syncSelection();
    showTab('sheet');
  }

  function drawAbsTable() {
    const names = ['blank', '5 ppm', '10 ppm', '15 ppm', '미지시료'];
    $('absBody').innerHTML = names.map((name, i) => `
      <tr class="${i === 4 ? 'bg-yellow-50/60 dark:bg-yellow-950/20 font-semibold' : ''}">
        <td class="py-2 px-4">${name}</td>
        <td class="py-2 px-4 text-right font-mono">${i < 4 ? STD[i] : '?'}</td>
        <td class="py-2 px-4 text-right">
          <input type="number" step="0.001" min="0" inputmode="decimal" data-i="${i}"
                 value="${data.abs[i] == null ? '' : data.abs[i].toFixed(3)}"
                 aria-label="${name} 흡광도"
                 class="abs-in w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 font-mono text-right text-sm">
        </td>
      </tr>
    `).join('');

    document.querySelectorAll('.abs-in').forEach(inp => {
      inp.oninput = () => {
        const v = parseFloat(inp.value);
        data.abs[+inp.dataset.i] = isNaN(v) ? null : v;
        clearAnswerMarks();
        drawChart();
      };
    });
    $('sheetWait').style.display = measured ? 'none' : 'block';
    drawChart();
  }

  $('massIn').oninput = e => {
    const v = parseFloat(e.target.value);
    data.mass = v > 0 ? v : null;
    clearAnswerMarks();
  };

  const ANS_FIELDS = [
    ['m', '기울기 m', ''],
    ['b', '절편 b', ''],
    ['r', '상관계수 r', ''],
    ['c', '측정한 미지시료 농도 C', 'ppm'],
    ['pct', '인산 함량', '%'],
    ['err', '오차율', '%']
  ];

  $('ans').innerHTML = ANS_FIELDS.map(f => `
    <div class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40">
      <div class="flex items-center justify-between mb-1">
        <label for="a_${f[0]}" class="text-xs font-bold text-slate-700 dark:text-slate-200">${f[1]}${f[2] ? ` (${f[2]})` : ''}</label>
        <span id="k_${f[0]}" class="text-sm font-extrabold"></span>
      </div>
      <input id="a_${f[0]}" autocomplete="off" spellcheck="false" placeholder="숫자나 식"
             class="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono text-sm">
      <div id="v_${f[0]}" class="mt-1 text-xs text-slate-500 dark:text-slate-400 min-h-[16px]"></div>
    </div>
  `).join('');

  ANS_FIELDS.forEach(f => {
    $('a_' + f[0]).oninput = e => {
      const raw = e.target.value;
      const v = evalFormula(raw);
      $('v_' + f[0]).textContent = raw.trim() ? (v == null ? '식을 읽을 수 없어요' : `= ${formatNum(v)}`) : '';
      $('k_' + f[0]).textContent = '';
      e.target.classList.remove('border-emerald-500', 'border-rose-500');
      drawChart();
    };
  });

  function computeTrueRegression() {
    const y = data.abs.slice(0, 4);
    if (y.some(v => v == null)) return null;
    const x = STD, n = 4;
    const sx = x.reduce((a, v) => a + v, 0);
    const sy = y.reduce((a, v) => a + v, 0);
    const sxy = x.reduce((a, v, i) => a + v * y[i], 0);
    const sxx = x.reduce((a, v) => a + v * v, 0);
    const syy = y.reduce((a, v) => a + v * v, 0);

    const denom = n * sxx - sx * sx;
    if (denom === 0) return null;
    const m = (n * sxy - sx * sy) / denom;
    const b = (sxx * sy - sx * sxy) / denom;
    const r = (n * sxy - sx * sy) / Math.sqrt(denom * (n * syy - sy * sy));

    const res = { m, b, r };
    if (data.abs[4] != null) {
      res.c = (data.abs[4] - b) / m;
      if (data.mass) {
        res.pct = (res.c * 20 / 1000 / data.mass) * 100;
        res.err = (Math.abs(res.pct - 61.70) / 61.70) * 100;
      }
    }
    return res;
  }

  const TOLERANCES = {
    m: v => Math.abs(v) * 0.005,
    b: v => Math.max(0.0005, Math.abs(v) * 0.02),
    r: () => 0.0003,
    c: v => Math.abs(v) * 0.01,
    pct: () => 0.2,
    err: () => 0.2
  };

  function clearAnswerMarks() {
    ANS_FIELDS.forEach(f => {
      $('k_' + f[0]).textContent = '';
      $('a_' + f[0]).classList.remove('border-emerald-500', 'border-rose-500');
    });
    $('score').classList.add('hidden');
  }

  $('grade').onclick = () => {
    const truth = computeTrueRegression();
    const scoreBox = $('score');
    if (!truth || truth.pct == null) {
      scoreBox.className = 'rounded-xl p-4 border border-rose-300 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200 block';
      scoreBox.textContent = '흡광도 다섯 칸과 미지시료 질량이 있어야 채점할 수 있어요.';
      return;
    }

    let rightCount = 0;
    ANS_FIELDS.forEach(f => {
      const raw = $('a_' + f[0]).value.trim();
      const val = evalFormula(raw);
      const ans = truth[f[0]];
      const ok = val != null && Math.abs(val - ans) <= TOLERANCES[f[0]](ans);
      if (ok) rightCount++;

      const mark = $('k_' + f[0]);
      mark.className = `text-sm font-extrabold ${ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`;
      mark.textContent = ok ? 'O' : 'X';

      $('a_' + f[0]).classList.toggle('border-emerald-500', ok);
      $('a_' + f[0]).classList.toggle('border-rose-500', !ok);

      const ansFmt = f[0] === 'r' ? ans.toFixed(5) : formatNum(ans);
      $('v_' + f[0]).innerHTML = (raw ? (val == null ? '식을 읽을 수 없어요' : `내 답 ${esc(formatNum(val))}`) : '비어 있어요') +
        (ok ? '' : ` · <strong class="text-rose-600 dark:text-rose-400">정답 ${esc(ansFmt)}</strong>`);
    });

    const userErr = evalFormula($('a_err').value);
    scoreBox.className = 'rounded-xl p-4 border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 block space-y-1.5';
    scoreBox.innerHTML = `
      <div class="text-2xl font-extrabold text-blue-700 dark:text-blue-400">${rightCount} / ${ANS_FIELDS.length} 칸 정답</div>
      <p class="text-sm font-medium">${rightCount === ANS_FIELDS.length ? '모두 맞았어요! 계산까지 완벽해요.' : 'X 표시된 칸 아래에 정답이 적혀 있어요. 다시 계산해서 고쳐 보세요.'}</p>
      <p class="text-xs text-slate-600 dark:text-slate-300">
        이번 실험의 실제 오차율은 <b>${truth.err.toFixed(2)} %</b>예요${userErr != null ? ` (내가 쓴 값 ${esc(formatNum(userErr))} %)` : ''}.
        ${truth.err < 1 ? '측정이 아주 정확했어요.' : truth.err < 3 ? '꽤 정확한 측정이에요.' : '측정이 조금 흔들렸어요.'} (실험 중 실수 ${miss}번)
      </p>
    `;
    drawChart();
  };

  $('reveal').onclick = () => {
    const truth = computeTrueRegression();
    if (!truth || truth.pct == null) {
      $('grade').click();
      return;
    }
    ANS_FIELDS.forEach(f => {
      $('a_' + f[0]).value = f[0] === 'r' ? truth.r.toFixed(5) : formatNum(truth[f[0]]);
      $('v_' + f[0]).textContent = '정답을 채웠어요';
      $('k_' + f[0]).textContent = '';
      $('a_' + f[0]).classList.remove('border-emerald-500', 'border-rose-500');
    });
    $('score').classList.add('hidden');
    drawChart();
  };

  /* ==================== 10. 실시간 SVG 검량선 그래프 ==================== */
  const chartSvg = $('chart');
  function getUserInputVal(id) {
    const raw = $('a_' + id).value.trim();
    const v = evalFormula(raw);
    if (v == null) return null;
    return { v, text: /^-?\d*\.?\d+$/.test(raw) ? raw : String(+v.toPrecision(6)) };
  }

  function drawChart() {
    const W = chartSvg.clientWidth;
    const H = chartSvg.clientHeight;
    if (!W || !H) return;

    if (data.abs.slice(0, 4).some(v => v == null)) {
      chartSvg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="13" fill="#94a3b8">흡광도를 넣으면 점이 찍혀요</text>`;
      return;
    }

    const um = getUserInputVal('m');
    const ub = getUserInputVal('b');
    const ur = getUserInputVal('r');
    const uc = getUserInputVal('c');

    const isSm = W < 440;
    const padL = 46, padR = 16, padT = 54, padB = 36;
    const xMax = 17;
    const yMax = Math.max(0.5, ...data.abs.filter(v => v != null)) * 1.1;

    const mapX = v => padL + (v / xMax) * (W - padL - padR);
    const mapY = v => H - padB - (v / yMax) * (H - padT - padB);
    const midX = (padL + W - padR) / 2;

    let svgHtml = '';
    for (let t = 0; t <= yMax + 1e-9; t += 0.1) {
      const py = mapY(t);
      svgHtml += `<line x1="${padL}" x2="${W - padR}" y1="${py}" y2="${py}" stroke="currentColor" stroke-opacity="0.1"/>`;
      svgHtml += `<text x="${padL - 8}" y="${py + 4}" text-anchor="end" font-size="11" fill="#94a3b8" font-family="JetBrains Mono, monospace">${t.toFixed(1)}</text>`;
    }
    STD.forEach(c => {
      const px = mapX(c);
      svgHtml += `<text x="${px}" y="${H - padB + 17}" text-anchor="middle" font-size="11" fill="#94a3b8" font-family="JetBrains Mono, monospace">${c}</text>`;
    });
    svgHtml += `<text x="${midX}" y="${H - 4}" text-anchor="middle" font-size="11.5" fill="#64748b" font-weight="600">농도 (ppm, P₂O₅)</text>`;

    if (um && ub) {
      const y0 = ub.v;
      const y1 = um.v * xMax + ub.v;
      svgHtml += `<line x1="${mapX(0)}" y1="${mapY(y0)}" x2="${mapX(xMax)}" y2="${mapY(y1)}" stroke="#1d4ed8" stroke-width="2.2"/>`;
      svgHtml += `<text x="${midX}" y="19" text-anchor="middle" font-size="${isSm ? 12 : 14}" font-weight="800" fill="#1d4ed8" font-family="JetBrains Mono, monospace">${esc(`y = ${um.text}x ${ub.v < 0 ? '−' : '+'} ${ub.text.replace(/^-/, '')}`)}</text>`;
    } else {
      svgHtml += `<text x="${midX}" y="19" text-anchor="middle" font-size="12" fill="#94a3b8">기울기 m과 절편 b를 채우면 회귀방정식이 그려져요</text>`;
    }

    svgHtml += ur
      ? `<text x="${midX}" y="38" text-anchor="middle" font-size="${isSm ? 12 : 13.5}" font-weight="700" fill="#e11d48" font-family="JetBrains Mono, monospace">${esc(`r = ${ur.text}`)}</text>`
      : `<text x="${midX}" y="38" text-anchor="middle" font-size="11.5" fill="#94a3b8">상관계수 r을 채우면 여기에 적혀요</text>`;

    STD.forEach((c, i) => {
      const px = mapX(c);
      const py = mapY(data.abs[i]);
      svgHtml += `<circle cx="${px}" cy="${py}" r="5" fill="#ffffff" stroke="#1d4ed8" stroke-width="2.5"/>`;
      if (i === 0) {
        svgHtml += `<text x="${px + 8}" y="${py - 8}" font-size="11" fill="#64748b">blank</text>`;
        return;
      }
      const label = `STD${i} (${c}, ${(+data.abs[i]).toFixed(3)})`;
      const isRightMost = i === 3;
      svgHtml += `<text x="${isRightMost ? px - 8 : px + 8}" y="${isRightMost ? py - 10 : py + 16}" text-anchor="${isRightMost ? 'end' : 'start'}" font-size="11" font-weight="700" fill="#1d4ed8">${label}</text>`;
    });

    if (uc && data.abs[4] != null && uc.v >= 0 && uc.v <= xMax) {
      const px = mapX(uc.v);
      const py = mapY(data.abs[4]);
      svgHtml += `<line x1="${px}" x2="${px}" y1="${py}" y2="${H - padB}" stroke="#e11d48" stroke-dasharray="4 4" stroke-width="1.5"/>`;
      svgHtml += `<line x1="${padL}" x2="${px}" y1="${py}" y2="${py}" stroke="#e11d48" stroke-dasharray="4 4" stroke-width="1.5"/>`;
      svgHtml += `<circle cx="${px}" cy="${py}" r="6.5" fill="#e11d48"/>`;
      svgHtml += `<text x="${px - 10}" y="${py - 10}" text-anchor="end" font-size="11.5" font-weight="800" fill="#e11d48">${esc(`미지시료 (${uc.text}, ${(+data.abs[4]).toFixed(3)})`)}</text>`;
    }

    chartSvg.innerHTML = svgHtml;
  }

  new ResizeObserver(drawChart).observe($('fig'));

  /* ==================== 11. 자유 연습실 모달 & 전체 제어 ==================== */
  const openModal = id => { $(id).classList.remove('hidden'); $(id).classList.add('flex'); };
  const closeModals = () => {
    ['modalGuide', 'modalPractice'].forEach(id => {
      $(id).classList.add('hidden');
      $(id).classList.remove('flex');
    });
    // 모달 닫을 때 본 실험의 인터벌 복원
    renderStep();
  };

  $('btnGuide').onclick = () => openModal('modalGuide');
  $('btnPractice').onclick = () => {
    openModal('modalPractice');
    mountFreePipette();
  };

  document.querySelectorAll('.close-modal').forEach(b => b.onclick = closeModals);
  ['modalGuide', 'modalPractice'].forEach(id => {
    $(id).onclick = e => { if (e.target === $(id)) closeModals(); };
  });

  function mountFreePipette() {
    $('pTabPip').className = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-700 text-white';
    $('pTabBal').className = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
    mountPrecisionPipette($('freeLabMount'), {
      mode: 'whole',
      vol: 10,
      rinseReq: 2,
      sourceName: '자유 연습 용액 (1000 ppm)',
      targetName: '100 mL 부피플라스크',
      liquidColor: '#38bdf8'
    });
  }

  function mountFreeBalance() {
    $('pTabBal').className = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-blue-700 text-white';
    $('pTabPip').className = 'px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
    mountPrecisionBalance($('freeLabMount'), {
      reagName: '자유 연습 시약 (KH₂PO₄)',
      targetMass: null,
      isUnknown: false
    });
  }

  $('pTabPip').onclick = mountFreePipette;
  $('pTabBal').onclick = mountFreeBalance;

  $('btnTheme').onclick = () => {
    document.documentElement.classList.toggle('dark');
    drawChart();
  };

  function resetSimulation() {
    unkTarget = (0.2 + Math.random() * 0.1).toFixed(4);
    cur = 0;
    miss = 0;
    owned = [];
    done = false;
    measured = false;
    startTime = Date.now();
    data.mass = null;
    data.abs = [null, null, null, null, null];
    STEPS.forEach(s => { s.passed = false; s.weighed = false; s.pipetted = false; s.activeSim = false; });

    $('missTxt').textContent = '실수 0번';
    $('massIn').value = '';
    $('sheetBadge').classList.add('hidden');
    ANS_FIELDS.forEach(f => {
      $('a_' + f[0]).value = '';
      $('v_' + f[0]).textContent = '';
    });
    clearAnswerMarks();
    drawAbsTable();
    drawTray();
    renderStep();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('btnReset').onclick = resetSimulation;
  $('dCheck').onclick = checkStep;
  $('dHint').onclick = showHint;

  drawAbsTable();
  drawTray();
  renderStep();
}
