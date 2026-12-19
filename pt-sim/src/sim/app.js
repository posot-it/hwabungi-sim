import { FIXED, TOOLS, REAG, SOLS, LOC, STEPS, NAV } from './data.js';
import { find, label, icon, short } from './items.js';
import { gauss, evalF, fmt } from './formula.js';
import { $, esc } from '../utils/dom.js';

// 작업형 시뮬레이션 화면: 단계 진행, 카드, 실험대, 저울, 답안지, 검량선 그래프
export function initSim() {
let cur=0,miss=0,stepMiss=0,sel=new Set(),seq=[],owned=[],shuffled=[],done=false,measured=false,readout='';
const STD=[0,5,10,15];const data={mass:null,abs:[null,null,null,null,null]};

/* tray */
const card=(id,l,s,ic,n,cls)=>`<button class="card ${cls||''}" data-id="${id}" aria-pressed="false"><span class="n">${n||''}</span><svg><use href="#i-${ic}"/></svg><span class="l">${esc(l)}</span><span class="s">${esc(s)}</span></button>`;
function drawTray(fresh){
  $('gTools').innerHTML=TOOLS.map((t,i)=>card(t[0],t[1],t[2],t[3],i+1)).join('');
  $('gReag').innerHTML=REAG.map((t,i)=>card(t[0],t[1],t[2],t[3],'R'+(i+1))).join('');
  $('gFix').innerHTML=FIXED.map(t=>card(t[0],t[1],t[2],t[3],'','fixed')).join('');
  $('gSol').innerHTML=owned.map(k=>card(k,SOLS[k][0],SOLS[k][1],SOLS[k][2],'','sol '+(k===fresh?'new':''))).join('');
  $('solEmpty').style.display=owned.length?'none':'block';
  document.querySelectorAll('.card:not(.fixed)').forEach(c=>c.onclick=()=>toggle(c.dataset.id));
  sync();
}
function sync(){
  document.querySelectorAll('.card').forEach(c=>{const on=sel.has(c.dataset.id);c.classList.toggle('on',on);c.setAttribute('aria-pressed',on)});
  const s=STEPS[cur];const pick=!done&&s&&s.type==='pick'&&!s.passed&&!s.weighing;$('dock').classList.toggle('on',pick);$('dockTxt').textContent='실험대에 '+sel.size+'개';
  drawStage();
}
function toggle(id){const s=STEPS[cur];if(done)return;
  if(s.passed){fb(true,'이 단계는 끝났어요','<div>[다음 단계] 버튼을 눌러 주세요.</div>');return}
  if(s.weighing){fb(false,'지금은 저울 시간이에요','<div>실험대 탭의 저울 버튼으로 무게를 맞춰 주세요.</div>');return}
  if(s.type!=='pick'){fb(false,'이번 단계는 카드를 고르지 않아요','<div>실험대 아래 동작 버튼을 순서대로 눌러 주세요.</div>');showTab('bench');return}
  sel.has(id)?sel.delete(id):sel.add(id);hideFb();showTab('bench');sync()}

/* map */
let walkT=0;
function walk(locs){const me=$('me');let i=0;clearTimeout(walkT);
  const go=()=>{const L=LOC[locs[i]];me.classList.add('walk');me.style.transform=`translate(${L[0]}px,${L[1]}px)`;
    document.querySelectorAll('.map .z').forEach(z=>z.classList.toggle('hot',z.dataset.z===locs[i]));
    $('whereTxt').textContent='지금 위치: '+L[2]+(locs.length>1?'  ·  동선: '+locs.map(k=>LOC[k][2]).join(' → '):'');
    i++;walkT=setTimeout(()=>{if(i<locs.length)go();else me.classList.remove('walk')},950)};go();}

/* bench */
let station='seat';const FIXAT={bal:['balance','paper','spoon','wasteR'],hood:['cyl'],seat:['squeeze','kim']};
function benchItems(){const s=STEPS[cur];if(done)return [];const f=FIXAT[station]||[];const b=s.type==='order'?s.bench:[...sel];return [...f,...b.filter(x=>!f.includes(x))]}
function drawStage(){
  const s=STEPS[cur];const items=benchItems();const main=s&&s.main;
  $('stage').innerHTML=`<div class="stageMsg" id="stageMsg"></div>`+(items.length?items.map(id=>`<div class="it ${id===main?'main':''}" data-id="${id}">${id==='balance'?`<div class="readout" id="readout">${readout||'0.0000 g'}</div>`:''}<svg><use href="#i-${icon(id)}"/></svg><span>${esc(short(id))}</span></div>`).join(''):`<div class="empty">${done?'실험 끝! 답안지 탭에서 계산해 보세요.':'고른 기구와 시약이 여기에 올라와요'}</div>`);
}
function play(kind,msg){const [a,t]=kind.split(':');const s=STEPS[cur];
  let el=document.querySelector(`.it[data-id="${t||s.main}"]`)||document.querySelector('.it.main');
  if(a==='tare'){readout='0.0000 g';const r=$('readout');if(r)r.textContent=readout;a2(el,'squeeze')}
  else if(a==='weigh'){readout=(13.5+Math.random()*.0008-.0004).toFixed(4)+' g';const r=$('readout');if(r)r.textContent=readout;a2(el,'fill')}
  else if(a==='paper'){readout='0.2731 g';const r=$('readout');if(r)r.textContent=readout;a2(document.querySelector('.it[data-id="paper"]')||el,'fill')}
  else if(a==='ok'){a2(el,'wait')}
  else a2(el,a);
  const m=$('stageMsg');if(m&&msg){m.textContent=msg;setTimeout(()=>{if(m.textContent===msg)m.textContent=''},1600)}
}
function a2(el,a){if(!el)return;el.classList.remove('a-pour','a-mix','a-flip','a-fill','a-wait','a-squeeze');void el.offsetWidth;el.classList.add('a-'+a)}
function showTab(t){const b=t==='bench';$('tBench').setAttribute('aria-selected',b);$('tSheet').setAttribute('aria-selected',!b);$('pBench').hidden=!b;$('pSheet').hidden=b;if(!b)draw()}
$('tBench').onclick=()=>showTab('bench');$('tSheet').onclick=()=>showTab('sheet');

/* steps */
function shuffle(o){const a=o.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}if(a.length>1&&a.every((x,i)=>x===o[i]))[a[0],a[1]]=[a[1],a[0]];return a}
function drawNav(){const n=$('stepNav');const items=STEPS.map((s,i)=>[s.code,NAV[i]]).concat([['마무리','답안지']]);const at=done?STEPS.length:cur;
  n.innerHTML=items.map((it,i)=>`<li class="${i<at?'done':''}" ${i===at?'aria-current="step"':''}><b>${i<at?'✓ ':''}${esc(it[0])}</b>${esc(it[1])}</li>`).join('')}
function render(){
  const s=STEPS[cur];sel=new Set();seq=[];stepMiss=0;s.passed=false;s.weighed=false;s.weighing=false;readout='';
  $('barFill').style.width=(cur/STEPS.length*100)+'%';$('progTxt').textContent=cur+' / '+STEPS.length+' 단계';drawNav();
  const todo=s.type==='order'?'실험대 아래 동작 버튼을 순서대로 누르고 [확인]':s.weigh?'카드를 골라 [확인] → 저울대에서 무게 달기':'오른쪽(아래) 카드를 골라 실험대에 올리고 [확인]';
  let h=`<span class="code hand">${esc(s.code)}</span><h2 class="hand">${esc(s.title)}</h2><p class="easy">${esc(s.easy)}</p><p class="how">${esc(s.how)}</p>${s.weigh&&s.weigh[1]==null?`<p class="how"><b>오늘 받은 공시량: ${unkTarget} g</b></p>`:''}<p class="todo"><span>할 일</span> ${esc(innerWidth<=860?todo.replace('오른쪽(아래)','맨 아래'):todo.replace('오른쪽(아래)','왼쪽'))}</p>`;
  if(s.calc)h+=`<div class="calc"><b>가볍게 계산</b> ${esc(s.calc[0])}<div class="row"><input class="f" id="cIn" inputmode="decimal" aria-label="계산 답"> ${esc(s.calc[2])} <button class="btn ghost sm" id="cBtn">확인</button><span id="cMk" class="mk"></span></div></div>`;
  h+=`<div class="acts" id="acts"><button class="btn" id="check">확인</button><button class="btn ghost" id="hint">힌트</button></div><div class="fb" id="fb"></div>`;
  $('stepQ').innerHTML=h;$('check').onclick=check;$('hint').onclick=hint;
  if(s.calc){const c=()=>{const v=evalF($('cIn').value);const ok=v!=null&&Math.abs(v-s.calc[1])<=Math.abs(s.calc[1])*0.005;$('cMk').className='mk '+(ok?'o':'x');$('cMk').textContent=ok?'정답':'다시';};$('cBtn').onclick=c;$('cIn').onkeydown=e=>{if(e.key==='Enter')c()}}
  if(s.type==='order'){shuffled=shuffle(s.acts);$('benchCtl').innerHTML=`<ol class="seq" id="seq"></ol><div class="opts">${shuffled.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o[0])}</button>`).join('')}</div><div class="acts"><button class="btn ghost sm" id="undo">하나 지우기</button></div>`;
    document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const o=shuffled[+b.dataset.i];if(seq.includes(o[0])||s.passed)return;seq.push(o[0]);hideFb();play(o[1]);drawSeq()});
    $('undo').onclick=()=>{if(!s.passed){seq.pop();drawSeq()}};}
  else $('benchCtl').innerHTML='';
  station=s.loc[0];walk([s.loc[0]]);showTab('bench');sync();if(s.type==='order')drawSeq();
}
function drawSeq(){$('seq').innerHTML=seq.map(t=>`<li>${esc(t)}</li>`).join('');document.querySelectorAll('.opt').forEach(b=>b.classList.toggle('used',seq.includes(shuffled[+b.dataset.i][0])))}
function hideFb(){const f=$('fb');if(f)f.className='fb'}
function fb(ok,title,html){const f=$('fb');f.className='fb show '+(ok?'ok':'no');f.innerHTML=`<b>${esc(title)}</b>${html}`;if(!ok){const q=$('stepQ');q.classList.remove('shake');void q.offsetWidth;q.classList.add('shake')}}
function addMiss(){miss++;stepMiss++;$('missTxt').textContent='실수 '+miss+'번'}
function check(){
  const s=STEPS[cur];if(s.passed||s.weighing)return;
  if(s.type==='pick'){const missing=s.req.filter(x=>!sel.has(x));const extra=[...sel].filter(x=>!s.req.includes(x)&&!s.ok.includes(x));
    if(!missing.length&&!extra.length)return s.weigh&&!s.weighed?startWeigh(s):pass(s);
    addMiss();let h='';if(missing.length)h+=`<div>빠진 게 ${missing.length}개 있어요.</div>`;if(extra.length)h+=`<div>이번 단계에 안 쓰는 것: ${extra.map(x=>esc(label(x))).join(', ')}</div>`;
    if(stepMiss>=2&&missing.length)h+=`<div class="tip">빠진 것 하나 알려줄게요: <strong>${esc(label(missing[0]))}</strong></div>`;fb(false,'앗, 다시 한 번!',h);}
  else{if(seq.length<s.acts.length){fb(false,'아직 덜 했어요','실험대 아래 동작 버튼을 남김없이 순서대로 눌러 주세요.');showTab('bench');return}
    const w=seq.findIndex((t,i)=>t!==s.acts[i][0]);if(w<0)return pass(s);addMiss();fb(false,'순서가 달라요',`<div>${w+1}번째부터 틀렸어요. "하나 지우기"로 고쳐 보세요.</div>`);}
}
function hint(){const s=STEPS[cur];if(s.type==='pick')fb(true,'힌트',`<div>필요한 것: ${s.req.map(x=>esc(label(x))).join(', ')}</div>${s.ok.length?`<div class="tip">있어도 괜찮은 것: ${s.ok.map(x=>esc(label(x))).join(', ')}</div>`:''}`);else fb(true,'힌트',`<div>첫 동작은 "${esc(s.acts[0][0])}"</div>`)}
function pass(s){
  s.passed=true;$('dock').classList.remove('on');if(s.loc.length>1){station=s.loc[s.loc.length-1];walk(s.loc.slice(1));if(s.type==='pick')sync()}if(s.type==='pick')setTimeout(()=>play(s.anim,s.msg),s.loc.length>1?300:0);
  if(s.code==='C-1'&&data.mass==null){data.mass=Math.round((0.2+Math.random()*0.1)*10000)/10000;$('massIn').value=data.mass.toFixed(4)}
  let h=`<div class="tip"><strong>주의</strong> ${esc(s.tip)}</div>`;
  if(s.code==='C-1')h=`<div>단 미지시료: <strong>${data.mass.toFixed(4)} g</strong></div>`+h;
  if(s.give)h=`<div>새 용액 카드가 생겼어요: ${esc(label(s.give))}</div>`+h;
  if(cur===STEPS.length-1){measure();h=`<div>측정 끝! 흡광도가 답안지에 적혔어요.</div>`+h}
  fb(true,stepMiss?'통과!':'완벽해요!',h);
  $('acts').innerHTML=`<button class="btn" id="next">${cur===STEPS.length-1?'답안지 쓰러 가기':'다음 단계'}</button>`;
  $('next').onclick=()=>{if(s.give&&!owned.includes(s.give))owned.push(s.give);cur++;
    if(cur>=STEPS.length){finish();return}drawTray(s.give);render();if(innerWidth<=860)$('mapQ').scrollIntoView({behavior:'smooth'})};
}


/* weighing at the balance */
let w={};let unkTarget=(0.2+Math.random()*0.1).toFixed(4);
function startWeigh(s){const rid=s.weigh[0],t=s.weigh[1]??unkTarget,isU=s.weigh[1]==null;s.weighing=true;station='bal';walk(['bal']);w={tared:false,val:0.2731,typed:false,t,tries:0};readout='0.2731 g';
  $('dock').classList.remove('on');showTab('bench');sync();
  fb(true,'저울대로 왔어요',`<div>실험대 탭에서 ${esc(find(rid)[1])}을(를) 달아 보세요.</div>`);$('acts').innerHTML='';
  const B=(a,l)=>`<button class="btn ghost sm wb" data-a="${a}">${l}</button>`;
  $('benchCtl').innerHTML=`<div class="weigh">${isU?`<p class="wnote">오늘 받은 공시량은 <b>${t} g</b>이에요.</p>`:''}<div class="row">넣을 양 <input class="f" id="wT" inputmode="decimal" placeholder="몇 g?" style="width:110px" aria-label="넣을 양"> g <button class="btn ghost sm" id="wTB">확인</button><span class="mk" id="wTk"></span></div>
   <div class="wbtns">${B('tare','TARE')}${B('4.5','푹 (+약 4.5 g)')}${B('1','듬뿍 (+약 1 g)')}${B('0.1','한 스푼 (+약 0.1 g)')}${B('0.01','톡 (+약 0.01 g)')}${B('-0.01','덜기 (−약 0.01 g)')}${B('-0.001','조금 덜기 (−약 0.001 g)')}</div>
   <p class="wnote">덜어낸 시약은 폐시약비커로 가요.</p>
   <div class="acts"><button class="btn" id="wDone">다 달았어요</button></div></div>`;
  const ck=()=>{const v=parseFloat($('wT').value);const ok=!isNaN(v)&&Math.abs(v-parseFloat(t))<1e-9;$('wTk').className='mk '+(ok?'o':'x');
    if(ok){w.typed=true;$('wTk').textContent='맞아요'}else{w.tries++;addMiss();$('wTk').textContent=w.tries>=2?'정답은 '+t+' g':'다시'}};
  $('wTB').onclick=ck;$('wT').onkeydown=e=>{if(e.key==='Enter')ck()};
  document.querySelectorAll('.wb').forEach(b=>b.onclick=()=>{const a=b.dataset.a;const m=$('stageMsg');let tgt=rid;
    if(a==='tare'){w.tared=true;w.val=0;tgt='balance'}else{if(!w.tared){if(m)m.textContent='유산지째로 TARE부터 눌러요';return}
      const d=parseFloat(a);if(d<0&&w.val<=0){if(m)m.textContent='덜어낼 시약이 없어요';return}
      w.val=Math.max(0,w.val+d*(0.7+0.6*Math.random()));if(d<0)tgt='wasteR'}
    readout=w.val.toFixed(4)+' g';const r=$('readout');if(r)r.textContent=readout;a2(document.querySelector(`.it[data-id="${tgt}"]`),tgt==='wasteR'?'fill':'squeeze')});
  $('wDone').onclick=()=>{const m=$('stageMsg');if(!w.typed){if(m)m.textContent='넣을 양부터 적어 주세요';return}
    const dec=(t.split('.')[1]||'').length,tol=dec>=4?0.0005:0.005,d=w.val-parseFloat(t);let ok=w.tared&&Math.abs(d)<=tol;
    let why='목표보다 '+Math.abs(d).toFixed(4)+' g '+(d>0?'많아요':'적어요')+' (허용 ±'+tol+' g)';
    if(!w.tared){ok=false;why='TARE를 안 눌렀어요'}
    if(!ok){addMiss();fb(false,'아직이에요',`<div>${esc(why)}</div>`);return}
    if(isU){data.mass=Math.round(w.val*10000)/10000;$('massIn').value=data.mass.toFixed(4)}
    s.weighed=true;s.weighing=false;$('benchCtl').innerHTML='';$('acts').innerHTML='';pass(s)};
}

/* measurement + sheet */
function measure(){const sd=0.0015+0.0025*Math.min(miss,8),m=0.0285,b=0.004,tc=data.mass*1000*0.6170*5/100;const A=c=>Math.max(0,m*c+b+gauss()*sd);
  data.abs=[...STD.map(A),A(tc)].map(v=>Math.round(v*1000)/1000);measured=true;drawAbs()}
function finish(){done=true;cur=STEPS.length-1;drawNav();$('barFill').style.width='100%';$('progTxt').textContent=STEPS.length+' / '+STEPS.length+' 단계';walk(['seat']);
  $('stepQ').innerHTML=`<span class="code hand">마무리</span><h2 class="hand">답안지 작성</h2><p class="easy">실험은 끝났어요. 이제 계산만 남았어요.</p><p class="how">답안지 탭에서 기울기, 절편, 상관계수, 미지시료 농도, 인산 함량, 오차율을 채우고 채점해 보세요. 칸에는 숫자나 식을 쓸 수 있고, "공식 보기"를 펼치면 식이 나와요.</p><div class="acts"><button class="btn" id="goSheet">답안지 열기</button><button class="btn ghost" id="again">처음부터 다시</button></div>`;
  $('goSheet').onclick=()=>{showTab('sheet');$('benchQ').scrollIntoView({behavior:'smooth'})};$('again').onclick=restart;
  $('benchCtl').innerHTML='';sync();showTab('sheet');}
function drawAbs(){$('absBody').innerHTML=['blank','5 ppm','10 ppm','15 ppm','미지시료'].map((n,i)=>`<tr><td>${n}</td><td class="num">${i<4?STD[i]:'?'}</td><td class="num"><input class="f abs" type="number" step="0.001" min="0" inputmode="decimal" data-i="${i}" value="${data.abs[i]==null?'':data.abs[i]}" aria-label="${n} 흡광도"></td></tr>`).join('');
  document.querySelectorAll('#absBody input').forEach(inp=>inp.oninput=()=>{const v=parseFloat(inp.value);data.abs[+inp.dataset.i]=isNaN(v)?null:v;clearMarks();draw()});
  $('sheetWait').style.display=measured?'none':'block';draw()}
$('massIn').oninput=e=>{const v=parseFloat(e.target.value);data.mass=v>0?v:null;clearMarks()};
const FIELDS=[['m','기울기 m',''],['b','절편 b',''],['r','상관계수 r',''],['c','측정한 미지시료 농도 C','ppm'],['pct','인산 함량','%'],['err','오차율','%']];
$('ans').innerHTML=FIELDS.map(f=>`<label for="a_${f[0]}">${f[1]}${f[2]?' ('+f[2]+')':''}</label><input class="f" id="a_${f[0]}" autocomplete="off" spellcheck="false" placeholder="숫자나 식"><span class="mk" id="k_${f[0]}"></span><span class="v" id="v_${f[0]}"></span>`+(f[0]==='r'?'<div class="figSlot" id="figSlot"></div>':'')).join('');
$('figSlot').appendChild($('fig'));
FIELDS.forEach(f=>$('a_'+f[0]).oninput=e=>{const v=evalF(e.target.value);$('v_'+f[0]).textContent=e.target.value.trim()?(v==null?'식을 읽을 수 없어요':'= '+fmt(v)):'';$('k_'+f[0]).textContent='';e.target.classList.remove('good','bad');draw()});
function calc(){const y=data.abs.slice(0,4);if(y.some(v=>v==null))return null;const x=STD,n=4;
  const sx=x.reduce((a,v)=>a+v,0),sy=y.reduce((a,v)=>a+v,0),sxy=x.reduce((a,v,i)=>a+v*y[i],0),sxx=x.reduce((a,v)=>a+v*v,0),syy=y.reduce((a,v)=>a+v*v,0);
  const d=n*sxx-sx*sx,m=(n*sxy-sx*sy)/d,b=(sxx*sy-sx*sxy)/d,r=(n*sxy-sx*sy)/Math.sqrt(d*(n*syy-sy*sy));
  const o={m,b,r};if(data.abs[4]!=null){o.c=(data.abs[4]-b)/m;if(data.mass){o.pct=o.c*20/1000/data.mass*100;o.err=Math.abs(o.pct-61.70)/61.70*100}}return o}
const TOL={m:v=>Math.abs(v)*0.005,b:v=>Math.max(0.0005,Math.abs(v)*0.02),r:()=>0.0003,c:v=>Math.abs(v)*0.01,pct:()=>0.2,err:()=>0.2};
function clearMarks(){FIELDS.forEach(f=>{$('k_'+f[0]).textContent='';$('a_'+f[0]).classList.remove('good','bad')});$('score').className='score'}
$('grade').onclick=()=>{const k=calc();if(!k||k.pct==null){$('score').className='score show';$('score').innerHTML='흡광도 다섯 칸과 미지시료 질량이 있어야 채점할 수 있어요.';return}
  let right=0;FIELDS.forEach(f=>{const raw=$('a_'+f[0]).value.trim(),v=evalF(raw),ans=k[f[0]];const ok=v!=null&&Math.abs(v-ans)<=TOL[f[0]](ans);if(ok)right++;
    const mk=$('k_'+f[0]);mk.className='mk '+(ok?'o':'x');mk.textContent=ok?'O':'X';$('a_'+f[0]).classList.toggle('good',ok);$('a_'+f[0]).classList.toggle('bad',!ok);
    const ansT=f[0]==='r'?ans.toFixed(5):fmt(ans);$('v_'+f[0]).innerHTML=(raw?(v==null?'식을 읽을 수 없어요':'내 답 '+esc(fmt(v))):'비어 있어요')+(ok?'':` · <b class="ansT">정답 ${esc(ansT)}</b>`)});
  const ue=evalF($('a_err').value);
  $('score').className='score show';$('score').innerHTML=`<div class="big">${right} / ${FIELDS.length} 칸 정답</div><div>${right===FIELDS.length?'모두 맞았어요! 계산까지 완벽해요.':'X 표시된 칸 아래에 정답이 적혀 있어요. 다시 계산해서 고쳐 보세요.'}</div><div style="margin-top:6px">이번 실험의 실제 오차율은 <b>${k.err.toFixed(2)} %</b>예요${ue!=null?` (내가 쓴 값 ${esc(fmt(ue))} %)`:''}. ${k.err<1?'측정이 아주 정확했어요.':k.err<3?'꽤 정확한 측정이에요.':'측정이 조금 흔들렸어요.'} (실험 중 실수 ${miss}번)</div>`;draw()};
$('reveal').onclick=()=>{const k=calc();if(!k||k.pct==null){$('grade').click();return}FIELDS.forEach(f=>{$('a_'+f[0]).value=f[0]==='r'?k.r.toFixed(5):fmt(k[f[0]]);$('v_'+f[0]).textContent='정답을 채웠어요';$('k_'+f[0]).textContent='';$('a_'+f[0]).classList.remove('good','bad')});$('score').className='score';draw()};

/* chart */
const svg=$('chart');
function userVal(id){const raw=$('a_'+id).value.trim();const v=evalF(raw);if(v==null)return null;return{v,t:/^-?\d*\.?\d+$/.test(raw)?raw:String(+v.toPrecision(6))}}
function draw(){const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  if(data.abs.slice(0,4).some(v=>v==null)){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" font-size="14" fill="var(--soft)">흡광도를 넣으면 점이 찍혀요</text>`;return}
  const um=userVal('m'),ub=userVal('b'),ur=userVal('r'),uc=userVal('c');
  const sm=W<420,fs=sm?10:11.5,L=44,R=12,T=56,B=36,xm=17,ym=Math.max(0.5,...data.abs.filter(v=>v!=null))*1.08,X=v=>L+v/xm*(W-L-R),Y=v=>H-B-v/ym*(H-T-B),cx0=(L+W-R)/2,f2=sm?13:15;
  let g='';for(let t=0;t<=ym+1e-9;t+=0.1){g+=`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="var(--rule)"/><text x="${L-6}" y="${Y(t)+4}" text-anchor="end" font-size="11" fill="var(--soft)">${t.toFixed(1)}</text>`}
  STD.forEach(t=>g+=`<text x="${X(t)}" y="${H-B+16}" text-anchor="middle" font-size="11" fill="var(--soft)">${t}</text>`);
  g+=`<text x="${cx0}" y="${H-4}" text-anchor="middle" font-size="11" fill="var(--soft)">농도 (ppm, P₂O₅)</text>`;
  if(um&&ub){const y0=ub.v,y1=um.v*xm+ub.v;g+=`<line x1="${X(0)}" y1="${Y(y0)}" x2="${X(xm)}" y2="${Y(y1)}" stroke="var(--pen)" stroke-width="2"/>`;
    g+=`<text x="${cx0}" y="20" text-anchor="middle" font-size="${f2}" font-weight="700" fill="var(--ink)">${esc(`y = ${um.t}x ${ub.v<0?'−':'+'} ${ub.t.replace(/^-/,'')}`)}</text>`}
  else g+=`<text x="${cx0}" y="20" text-anchor="middle" font-size="${sm?12:13.5}" fill="var(--soft)">기울기 m과 절편 b를 채우면 회귀방정식이 그려져요</text>`;
  g+=ur?`<text x="${cx0}" y="40" text-anchor="middle" font-size="${f2}" font-weight="700" fill="var(--pink)">${esc('r = '+ur.t)}</text>`:`<text x="${cx0}" y="40" text-anchor="middle" font-size="${sm?12:13.5}" fill="var(--soft)">상관계수 r을 채우면 여기에 적혀요</text>`;
  STD.forEach((c,i)=>{const px=X(c),py=Y(data.abs[i]);g+=`<circle cx="${px}" cy="${py}" r="5" fill="var(--paper)" stroke="var(--pen)" stroke-width="2.5"/>`;
    if(i===0){g+=`<text x="${px+9}" y="${py-8}" font-size="${fs}" fill="var(--soft)">blank</text>`;return}
    const lab=`STD${i} (${c}, ${(+data.abs[i]).toFixed(3)})`,left=i===3;
    g+=`<text x="${left?px-9:px+9}" y="${left?py-10:py+17}" text-anchor="${left?'end':'start'}" font-size="${fs}" font-weight="700" fill="var(--pen)">${lab}</text>`});
  if(uc&&data.abs[4]!=null&&uc.v>=0&&uc.v<=xm){const px=X(uc.v),py=Y(data.abs[4]);g+=`<line x1="${px}" x2="${px}" y1="${py}" y2="${H-B}" stroke="var(--pink)" stroke-dasharray="4 4"/><circle cx="${px}" cy="${py}" r="7" fill="var(--pink)"/><text x="${px-10}" y="${py-10}" text-anchor="end" font-size="${fs}" font-weight="700" fill="var(--pink)">${esc(`미지시료 (${uc.t}, ${(+data.abs[4]).toFixed(3)})`)}</text>`}
  svg.innerHTML=g}
const ro=new ResizeObserver(draw);ro.observe($('fig'));

function restart(){unkTarget=(0.2+Math.random()*0.1).toFixed(4);cur=0;miss=0;owned=[];done=false;measured=false;data.mass=null;data.abs=[null,null,null,null,null];STEPS.forEach(s=>{s.passed=false;s.weighed=false});
  $('missTxt').textContent='실수 0번';$('massIn').value='';FIELDS.forEach(f=>{$('a_'+f[0]).value='';$('v_'+f[0]).textContent=''});clearMarks();drawAbs();drawTray();render();scrollTo({top:0,behavior:'smooth'})}
$('dCheck').onclick=()=>check();$('dHint').onclick=()=>hint();
drawAbs();drawTray();render();
}
