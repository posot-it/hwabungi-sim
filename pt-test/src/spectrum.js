import { $, esc } from './utils/dom.js';

/* ==================== 유기화학 스펙트럼 SVG 렌더러 (IR / ¹H NMR / EI-MS) ==================== */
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

/* 문제 텍스트에서 [IR], [¹H-NMR], [MS] 피크를 자동 추출 */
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

  if (!ir.length && !nmr.length && !ms.length) return undefined;
  return { title: title ? `${title} 스펙트럼` : '분석 스펙트럼', ir, nmr, ms };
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
}

  /* 그래프로 그려지는 [IR] · [¹H-NMR] · [MS] 글 부분을 본문에서 빼 주는 도우미 */
export function stripSpectrumText(q) {
  let t = String(q.question || '');
  const spec = q.spectrum || autoParseSpectrum(t);
  if (!spec) return t;
  const block = head => new RegExp(head + '[^\\n]*\\n(?:[ \\t]*[-•·].*(?:\\n|$))*', 'i');
  if (spec.ir.length) t = t.replace(block('\\[IR\\]'), '');
  if (spec.nmr.length) t = t.replace(block('\\[[¹1]?H-?NMR\\]'), '');
  if (spec.ms.length) t = t.replace(block('\\[MS\\]'), '');
  return t.replace(/\n{3,}/g, '\n\n').trim();
}

export function spectrumFor(q, prefix) {
  try { return renderInlineSpectrum(q.spectrum || autoParseSpectrum(q.question, q.id), prefix + '_' + q.id); }
  catch { return ''; }
}
