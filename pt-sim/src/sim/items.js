import { FIXED, TOOLS, REAG, SOLS } from './data.js';

// 카드 id로 이름·아이콘 찾기
export const find=id=>TOOLS.find(x=>x[0]===id)||FIXED.find(x=>x[0]===id)||REAG.find(x=>x[0]===id);
export const label=id=>{const t=find(id);if(t)return t[1]+(t[2]?' ('+t[2]+')':'');const s=SOLS[id];return s[0]+' ('+s[1]+')'};
export const icon=id=>{const t=find(id);return t?t[3]:SOLS[id][2]};
export const short=id=>{if(REAG.some(x=>x[0]===id)||FIXED.some(x=>x[0]===id))return find(id)[1];if(id==='b250')return '250 mL 비커 (폐액)';const t=find(id);if(t)return t[1]+(t[2]&&!t[2].includes('안')&&t[0]!=='balance'?' '+t[2]:'');return SOLS[id][0]};
