import { $, esc } from './utils/dom.js';

/* ==================== 유기화학 스펙트럼 SVG 렌더러 (IR / ¹H NMR / ¹³C NMR·DEPT / EI-MS) ==================== */
function buildIRSvg(irList, tipId) {
  const padL = 36, padR = 14, topY = 18, botY = 172;
  const w = 540 - padL - padR, h = botY - topY;
  const pts = [];
  for (let wn = 4000; wn >= 500; wn -= 10) {
    let trans = 94 - (wn < 1500 ? ((1500 - wn) / 1000) * 6 : 0);
    if (wn < 1450 && wn > 600) trans -= Math.abs(Math.sin(wn * 0.045) * Math.cos(wn * 0.019)) * 9;
    irList.forEach(pk => {
      const sigma = pk.broad ? 145 : 26;
      trans -= (94 - pk.trans) * Math.exp(-Math.pow(wn - pk.wn, 2) / (2 * sigma * sigma));
    });
    trans = Math.max(6, Math.min(98, trans));
    const x = padL + ((4000 - wn) / 3500) * w;
    const y = topY + ((100 - trans) / 100) * h;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  let irLastX = -99, irLift = 0;
  const peaksHtml = irList.slice().sort((a, b) => b.wn - a.wn).map(pk => {
    const x = padL + ((4000 - pk.wn) / 3500) * w;
    irLift = (x - irLastX < 26) ? (irLift + 11) % 33 : 0; irLastX = x;
    const y = topY + ((100 - pk.trans) / 100) * h;
    const safeLbl = esc(pk.label || `${pk.wn} cm⁻¹`).replace(/'/g, '&#39;');
    return `
      <circle cx="${x}" cy="${y}" r="5.5" fill="#E11D48" class="cursor-pointer"
        data-tip-target="${tipId}" data-tip-text="${safeLbl}" />
      <text x="${x}" y="${Math.min(y + 15 + irLift, botY - 4 + irLift)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#E11D48">${pk.wn}</text>
    `;
  }).join('');
  return `
    <svg viewBox="0 0 540 202" class="w-full h-auto block select-none">
      <rect x="${padL + ((4000 - 1500) / 3500) * w}" y="${topY}" width="${((1500 - 500) / 3500) * w}" height="${h}" fill="rgba(148,163,184,0.1)" />
      <line x1="${padL}" y1="${topY}" x2="${padL}" y2="${botY}" stroke="#94A3B8" stroke-width="1.5" />
      <line x1="${padL}" y1="${botY}" x2="${padL + w}" y2="${botY}" stroke="#94A3B8" stroke-width="1.5" />
      <polyline fill="none" stroke="#E11D48" stroke-width="2.1" points="${pts.join(' ')}" />
      ${peaksHtml}
      <text x="${padL + ((4000 - 1000) / 3500) * w}" y="${topY + 13}" text-anchor="middle" font-size="8.5" fill="#94A3B8">지문 영역 (Fingerprint)</text>
      <text x="${padL}" y="${botY + 18}" font-size="9.5" fill="#64748B">4000</text>
      <text x="${padL + w * 0.28}" y="${botY + 18}" font-size="9.5" fill="#64748B">3000</text>
      <text x="${padL + w * 0.57}" y="${botY + 18}" font-size="9.5" fill="#64748B">2000</text>
      <text x="${padL + w * 0.85}" y="${botY + 18}" font-size="9.5" fill="#64748B">1000 cm⁻¹</text>
    </svg>
  `;
}

function buildNMRSvg(nmrList, tipId) {
  const padL = 25, padR = 25, botY = 172, w = 540 - padL - padR;
  const sorted = nmrList.slice().sort((a, b) => b.ppm - a.ppm); let lastX = -99, lift = 0;
  const peaksHtml = sorted.map(pk => {
    const x = padL + ((12 - Math.min(12, Math.max(0, pk.ppm))) / 12) * w;
    const h = 44 + (parseInt(pk.int) || 1) * 16;
    const y = botY - h;
    lift = (x - lastX < 46) ? (lift + 13) % 39 : 0; lastX = x;
    const safeDesc = esc(pk.desc || `${pk.ppm} ppm (${pk.int}, ${pk.mult || ''})`).replace(/'/g, '&#39;');
    return `
      <line x1="${x}" y1="${botY}" x2="${x}" y2="${y}" stroke="#0284C7" stroke-width="3.5" class="cursor-pointer"
        data-tip-target="${tipId}" data-tip-text="${safeDesc}" />
      <circle cx="${x}" cy="${y}" r="5" fill="#0284C7" class="cursor-pointer"
        data-tip-target="${tipId}" data-tip-text="${safeDesc}" />
      <text x="${x}" y="${y - 8 - lift}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#0284C7">${pk.ppm} (${esc(pk.int)})</text>
    `;
  }).join('');
  return `
    <svg viewBox="0 0 540 202" class="w-full h-auto block select-none">
      <line x1="${padL}" y1="${botY}" x2="${padL + w}" y2="${botY}" stroke="#94A3B8" stroke-width="1.5" />
      ${peaksHtml}
      <text x="${padL}" y="${botY + 18}" font-size="9.5" fill="#64748B">12 ppm</text>
      <text x="${padL + w * 0.5}" y="${botY + 18}" font-size="9.5" fill="#64748B">6</text>
      <text x="${padL + w}" y="${botY + 18}" text-anchor="end" font-size="9.5" fill="#64748B">0 ppm (TMS)</text>
    </svg>
  `;
}

function buildMSSvg(msList, mw, tipId) {
  const padL = 35, padR = 20, topY = 22, botY = 172, w = 540 - padL - padR;
  const maxMz = Math.max(120, (mw || Math.max(...msList.map(p => p.mz))) + 15);
  const barsHtml = msList.map(pk => {
    const x = padL + (pk.mz / maxMz) * w;
    const h = (pk.rel / 100) * (botY - topY);
    const y = botY - h;
    const col = pk.rel === 100 ? '#D97706' : '#0284C7';
    const safeDesc = esc(pk.desc || `m/z ${pk.mz} (${pk.rel}%)`).replace(/'/g, '&#39;');
    return `
      <line x1="${x}" y1="${botY}" x2="${x}" y2="${y}" stroke="${col}" stroke-width="5.5" class="cursor-pointer"
        data-tip-target="${tipId}" data-tip-text="${safeDesc}" />
      <text x="${x}" y="${y - 7}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${col}">m/z ${pk.mz}</text>
    `;
  }).join('');
  return `
    <svg viewBox="0 0 540 202" class="w-full h-auto block select-none">
      <line x1="${padL}" y1="${topY}" x2="${padL}" y2="${botY}" stroke="#94A3B8" stroke-width="1.5" />
      <line x1="${padL}" y1="${botY}" x2="${padL + w}" y2="${botY}" stroke="#94A3B8" stroke-width="1.5" />
      ${barsHtml}
      <text x="${padL}" y="${botY + 18}" font-size="9.5" fill="#64748B">0</text>
      <text x="${padL + w}" y="${botY + 18}" text-anchor="end" font-size="9.5" fill="#64748B">m/z ${maxMz}</text>
    </svg>
  `;
}

/* ¹³C-NMR / DEPT 막대 스펙트럼 (mode: broadband | dept90 | dept135) */
function buildC13Svg(c13List, mode, tipId) {
  const padL = 25, padR = 25, w = 540 - padL - padR;
  const isMid = mode === 'dept135';
  const baseY = isMid ? 98 : 168, peakH = isMid ? 58 : 112;
  const shown = c13List.filter(pk => {
    if (mode === 'dept90') return pk.p90 === 1;
    if (mode === 'dept135') return pk.p135 === 1 || pk.p135 === -1;
    return true;
  }).sort((a, b) => b.ppm - a.ppm);
  let lastX = -99, lift = 0;
  const peaksHtml = shown.map(pk => {
    const x = padL + ((220 - Math.min(220, Math.max(0, pk.ppm))) / 220) * w;
    const dir = mode === 'dept135' && pk.p135 === -1 ? 1 : -1;   /* 1 = 아래쪽(음성) */
    const y2 = baseY + dir * peakH;
    const col = dir === 1 ? '#E11D48' : '#0F766E';
    lift = (x - lastX < 30) ? (lift + 12) % 36 : 0; lastX = x;
    const ly = dir === 1 ? y2 + 14 + lift : y2 - 8 - lift;
    const safeDesc = esc(pk.desc || `${pk.ppm} ppm`).replace(/'/g, '&#39;');
    return `
      <line x1="${x}" y1="${baseY}" x2="${x}" y2="${y2}" stroke="${col}" stroke-width="3.5" class="cursor-pointer"
        data-tip-target="${tipId}" data-tip-text="${safeDesc}" />
      <circle cx="${x}" cy="${y2}" r="4.5" fill="${col}" class="cursor-pointer"
        data-tip-target="${tipId}" data-tip-text="${safeDesc}" />
      <text x="${x}" y="${ly}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${col}">${pk.ppm}</text>
    `;
  }).join('');
  const ticks = [200, 150, 100, 50, 0].map(v => {
    const x = padL + ((220 - v) / 220) * w;
    return `<line x1="${x}" y1="182" x2="${x}" y2="186" stroke="#94A3B8" stroke-width="1" />
      <text x="${x}" y="197" text-anchor="${v === 0 ? 'end' : 'middle'}" font-size="9.5" fill="#64748B">${v === 0 ? '0 ppm' : v}</text>`;
  }).join('');
  const empty = shown.length ? '' : `<text x="${padL + w / 2}" y="${baseY - 30}" text-anchor="middle" font-size="10.5" fill="#94A3B8">이 모드에서 나타나는 신호가 없습니다</text>`;
  return `
    <svg viewBox="0 0 540 202" class="w-full h-auto block select-none">
      <line x1="${padL}" y1="182" x2="${padL + w}" y2="182" stroke="#CBD5E1" stroke-width="1" />
      <line x1="${padL}" y1="${baseY}" x2="${padL + w}" y2="${baseY}" stroke="#94A3B8" stroke-width="1.5" />
      ${empty}
      ${peaksHtml}
      ${ticks}
    </svg>
  `;
}

/* 문제 텍스트에서 [IR], [¹H-NMR], [¹³C-NMR / DEPT], [MS] 피크를 자동 추출 */
function autoParseSpectrum(text, title = '') {
  const src = String(text || '');
  const ir = [], nmr = [], ms = [];

  const irBlock = src.match(/\[IR\]([\s\S]*?)(\n\[|$)/i);
  if (irBlock) {
    irBlock[1].split('\n').forEach(rawLine => {
      const line = rawLine.trim();
      if (!/cm/i.test(line)) return;
      const head = line.split(/cm/i)[0];
      (head.match(/\d{3,4}(?:\.\d+)?/g) || []).forEach(n => {
        const wn = Math.round(parseFloat(n));
        if (wn >= 500 && wn <= 4000) ir.push({
          wn,
          trans: /strong|강/i.test(line) ? 14 : (/weak|약/i.test(line) ? 58 : 34),
          broad: /broad|넓/i.test(line),
          label: line.replace(/^-\s*/, '')
        });
      });
    });
  }

const nmrBlock = src.match(/\[[¹1]?H-?NMR\]([\s\S]*?)(\n\[|$)/i);
  if (nmrBlock) {
    nmrBlock[1].split('\n').forEach(rawLine => {
      const line = rawLine.trim();
      const pm = line.match(/δ?\s*(\d{1,2}(?:\.\d+)?)\s*ppm/i);
      if (pm) {
        const ppm = parseFloat(pm[1]);
        if (ppm >= 0 && ppm <= 14) {
          const intM = line.match(/(\d+)\s*H\b/i);
          nmr.push({ ppm, int: intM ? `${intM[1]}H` : '1H', desc: line.replace(/^-\s*/, '') });
        }
      }
    });
  }

  const msBlock = src.match(/\[MS\]([\s\S]*?)(\n\[|$)/i);
  if (msBlock) {
    msBlock[1].split('\n').forEach(rawLine => {
      const line = rawLine.trim();
      const mm = line.match(/m\/z\s*(\d{1,4})(?:\s*:\s*약?\s*(\d{1,3}))?/i);
      if (mm) {
        ms.push({ mz: parseInt(mm[1], 10), rel: mm[2] ? Math.min(100, parseInt(mm[2], 10)) : 50, desc: line.replace(/^-\s*/, '') });
      }
    });
  }

  /* [¹³C-NMR], [¹³C-NMR / DEPT-135], [¹³C-NMR / DEPT-135 / DEPT-90] …
     각 줄 "- 56.0, 56.2 ppm: 양성 / 신호 없음" → 위상 앞쪽은 DEPT-135, 뒤쪽은 DEPT-90 */
  const c13 = [];
  const c13Block = src.match(/\[(?:¹³|13)C-?NMR([^\]\n]*)\]([^\n]*)((?:\n[ \t]*[-•·].*)*)/i);
  if (c13Block) {
    const hdr = c13Block[1];
    const only90 = /DEPT-?90/i.test(hdr) && !/135/.test(hdr);
    [c13Block[2], ...c13Block[3].split('\n')].map(l => l.trim()).filter(Boolean).forEach(rawLine => {
      const line = rawLine.replace(/^[-•·]\s*/, '');
      const ci = line.indexOf(':');
      const left = ci >= 0 ? line.slice(0, ci) : line;
      const right = ci >= 0 ? line.slice(ci + 1) : '';
      const phases = right ? right.replace(/\([^)]*\)/g, '').split('/')
        .map(ph => /음성/.test(ph) ? -1 : /양성/.test(ph) ? 1 : /없음/.test(ph) ? 0 : null) : [];
      const p135 = only90 ? null : (phases[0] ?? null);
      const p90 = only90 ? (phases[0] ?? null) : (phases[1] ?? null);
      (left.match(/\d{1,3}(?:\.\d+)?/g) || []).forEach(n => {
        const ppm = parseFloat(n);
        if (ppm >= 0 && ppm <= 230) c13.push({ ppm, p135, p90, desc: line });
      });
    });
  }

  if (!ir.length && !nmr.length && !ms.length && !c13.length) return undefined;
  return { title: title ? `${title} 스펙트럼` : '분석 스펙트럼', ir, nmr, ms, c13 };
}

function renderInlineSpectrum(spec, prefix = 'sp') {
  if (!spec) return '';
  const blocks = [];
  if (spec.ir && spec.ir.length) {
    const tipId = `${prefix}_ir_tip`;
    blocks.push(`<div class="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-3 space-y-1.5"><div class="flex items-center justify-between text-xs font-bold text-rose-600 dark:text-rose-400"><span>IR 스펙트럼 (FT-IR)</span><span class="text-[10px] font-normal text-slate-400">피크를 눌러 상세 정보 확인</span></div>${buildIRSvg(spec.ir, tipId)}<div id="${tipId}" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 rounded-lg min-h-[26px]">피크의 빨간 점을 클릭하거나 마우스를 올려 보세요.</div></div>`);
  }
  if (spec.nmr && spec.nmr.length) {
    const tipId = `${prefix}_nmr_tip`;
    blocks.push(`<div class="rounded-xl border border-sky-200 dark:border-sky-900/60 bg-white dark:bg-slate-900 p-3 space-y-1.5"><div class="flex items-center justify-between text-xs font-bold text-sky-700 dark:text-sky-400"><span>¹H-NMR 스펙트럼</span><span class="text-[10px] font-normal text-slate-400">피크를 눌러 적분비/분열 확인</span></div>${buildNMRSvg(spec.nmr, tipId)}<div id="${tipId}" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 rounded-lg min-h-[26px]">피크를 클릭하면 화학적이동 및 다중선 정보가 표시됩니다.</div></div>`);
  }
  if (spec.c13 && spec.c13.length) {
    const tipId = `${prefix}_c13_tip`;
    const has135 = spec.c13.some(p => p.p135 !== null && p.p135 !== undefined);
    const has90 = spec.c13.some(p => p.p90 !== null && p.p90 !== undefined);
    const modes = [['broadband', '¹³C 전체']];
    if (has90) modes.push(['dept90', 'DEPT-90']);
    if (has135) modes.push(['dept135', 'DEPT-135']);
    const btnOn = 'c13-mode-btn px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-700 text-white';
    const btnOff = 'c13-mode-btn px-2 py-0.5 rounded-md text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800';
    const btns = modes.length > 1 ? `<div class="flex gap-1">${modes.map(([m, lbl], i) =>
      `<button type="button" data-c13-mode="${m}" data-btn-on="${btnOn}" data-btn-off="${btnOff}" class="${i === 0 ? btnOn : btnOff}">${lbl}</button>`).join('')}</div>` : '';
    const legend135 = `<div class="flex justify-end gap-3 text-[10px] font-bold -mt-1"><span class="text-teal-700 dark:text-teal-400">▲ 위쪽(양성)</span><span class="text-rose-600 dark:text-rose-400">▼ 아래쪽(음성)</span><span class="text-slate-400 font-semibold">신호 없음은 표시 안 됨</span></div>`;
    const svgs = modes.map(([m], i) => `<div data-c13-view="${m}" class="${i === 0 ? '' : 'hidden'}">${buildC13Svg(spec.c13, m, tipId)}${m === 'dept135' ? legend135 : ''}</div>`).join('');
    const hint = modes.length > 1 ? '모드를 바꿔 DEPT 위상을 확인하고, 피크를 눌러 상세 정보를 보세요.' : '피크를 클릭하면 화학적 이동이 표시됩니다.';
    blocks.push(`<div data-c13-card class="rounded-xl border border-teal-200 dark:border-teal-900/60 bg-white dark:bg-slate-900 p-3 space-y-1.5"><div class="flex items-center justify-between gap-2 flex-wrap text-xs font-bold text-teal-700 dark:text-teal-400"><span>¹³C-NMR${has135 || has90 ? ' · DEPT' : ''} 스펙트럼</span>${btns}</div>${svgs}<div id="${tipId}" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 rounded-lg min-h-[26px]">${hint}</div></div>`);
  }
  if (spec.ms && spec.ms.length) {
    const tipId = `${prefix}_ms_tip`;
    blocks.push(`<div class="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-white dark:bg-slate-900 p-3 space-y-1.5"><div class="flex items-center justify-between text-xs font-bold text-amber-700 dark:text-amber-400"><span>EI-MS 질량 스펙트럼</span><span class="text-[10px] font-normal text-slate-400">막대를 눌러 이온 정보 확인</span></div>${buildMSSvg(spec.ms, spec.mw, tipId)}<div id="${tipId}" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 rounded-lg min-h-[26px]">막대를 클릭하면 조각 이온 및 동위원소 정보가 표시됩니다.</div></div>`);
  }
  if (!blocks.length) return '';
  return `<div class="space-y-2.5 my-3">${spec.title ? `<div class="text-xs font-extrabold text-slate-500 dark:text-slate-400">📊 ${esc(spec.title)}</div>` : ''}<div class="grid grid-cols-1 gap-3">${blocks.join('')}</div></div>`;
}

export function bindSpectrumTooltips(container) {
  if (!container) return;
  container.querySelectorAll('[data-tip-target]').forEach(el => {
    const update = () => {
      const target = $(el.dataset.tipTarget);
      if (target) target.textContent = el.dataset.tipText;
    };
    el.addEventListener('click', update);
    el.addEventListener('mouseover', update);
  });
  container.querySelectorAll('[data-c13-mode]').forEach(btn => {
    btn.onclick = () => {
      const card = btn.closest('[data-c13-card]');
      if (!card) return;
      card.querySelectorAll('[data-c13-mode]').forEach(b => {
        b.className = b === btn ? b.dataset.btnOn : b.dataset.btnOff;
      });
      card.querySelectorAll('[data-c13-view]').forEach(v => {
        v.classList.toggle('hidden', v.dataset.c13View !== btn.dataset.c13Mode);
      });
    };
  });
}

  /* 그래프로 그려지는 [IR] · [¹H-NMR] · [¹³C-NMR] · [MS] 글 부분을 본문에서 빼 주는 도우미 */
export function stripSpectrumText(q) {
  let t = String(q.question || '');
  const spec = q.spectrum || autoParseSpectrum(t);
  if (!spec) return t;
  const block = head => new RegExp(head + '[^\\n]*\\n(?:[ \\t]*[-•·].*(?:\\n|$))*', 'i');
  if (spec.ir.length) t = t.replace(block('\\[IR\\]'), '');
  if (spec.nmr.length) t = t.replace(block('\\[[¹1]?H-?NMR\\]'), '');
  if (spec.ms.length) t = t.replace(block('\\[MS\\]'), '');
  if ((spec.c13 || []).length) t = t.replace(block('\\[(?:¹³|13)C-?NMR[^\\]\\n]*\\]'), '');
  return t.replace(/\n{3,}/g, '\n\n').trim();
}

export function spectrumFor(q, prefix) {
  try { return renderInlineSpectrum(q.spectrum || autoParseSpectrum(q.question, q.id), prefix + '_' + q.id); }
  catch { return ''; }
}
