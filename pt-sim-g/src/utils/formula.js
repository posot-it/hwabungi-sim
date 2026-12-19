// 측정값 흔들림(정규분포), 답안지 식 계산, 숫자 표시
export function gaussianNoise() {
  let u = 0, v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function evalFormula(str) {
  let s = String(str).trim().replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '').replace(/−/g, '-');
  if (!s) return null;
  const stripped = s.replace(/sqrt|abs/g, '');
  if (!/^[0-9+\-*/().\s^eE]*$/.test(stripped)) return null;
  s = s.replace(/\^/g, '**').replace(/sqrt/g, 'Math.sqrt').replace(/abs/g, 'Math.abs');
  try {
    const v = Function('"use strict"; return (' + s + ')')();
    return typeof v === 'number' && isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

export const formatNum = v => (Math.abs(v) >= 100 ? v.toFixed(2) : Math.abs(v) >= 1 ? v.toFixed(4) : v.toPrecision(4));
