import { T, MODES, NAME, TARGETS, BSTEPS } from './data.js';
import { $, esc } from '../utils/dom.js';

// 피펫 · 저울 손 연습: 피펫필러 A·S·E 조작, 전자저울, 모드 전환
export function initPractice() {
let mode='hole';
let vac=0,vol=0,pos='beaker',held={a:false,s:false,e:false},eT=0,stage=0,moved=null,flask=0,waste=0,warn='',warnT=0,last=0,over=false,busy=false,finished=false;
const M=()=>MODES[mode];
const goalVol=()=>mode==='mes'&&pos==='flask'?10-T:10;
function say(t,ms){warn=t;warnT=ms||1800}
function setStage(n){if(n>stage)stage=n;const st=M().steps;$('chk').innerHTML=st.map((t,i)=>`<li class="${i<stage?'done':i===stage?'now':''}">${t}</li>`).join('')}
function drawPipette(){$('clipShape').setAttribute('d',M().shape);$('tube').setAttribute('d',M().shape);
  let g='';if(mode==='hole')g=`<path d="M168 226h24" stroke="var(--pink)" stroke-width="2.5"/><text x="198" y="231" font-size="15" style="fill:var(--pink)">표선</text>`;
  else{for(let k=0;k<=10;k++){const y=170+25*k,big=k%5===0;g+=`<path d="M${big?168:172} ${y}h${big?10:6}" stroke="${(k===0&&pos!=='flask')||(k===T&&pos==='flask')?'var(--pink)':'var(--ink)'}" stroke-width="${big?2.5:1.5}"/>`;if(big)g+=`<text x="${k===T&&pos==='flask'||k===0&&pos!=='flask'?196:194}" y="${y+5}" font-size="14" style="fill:${(k===0&&pos!=='flask')||(k===T&&pos==='flask')?'var(--pink)':'var(--ink)'}">${k}</text>`}}
  $('marks').innerHTML=g}
function beakerSvg(label,level,color){const top=519-level;return `<path d="M110 410h10v110h120V410h10" fill="none" stroke="var(--ink)" stroke-width="2.5"/>${level>0?`<rect x="121" y="${top}" width="118" height="${level}" fill="${color}" opacity=".75"/>`:''}<text x="252" y="470" font-size="15">${label}</text>`}
function drawCont(){const g=$('cont');
  if(pos==='beaker')g.innerHTML=beakerSvg('시약 비커',79,'var(--liq)');
  else if(pos==='waste')g.innerHTML=beakerSvg('폐액비커',Math.min(70,8+waste*3),'var(--soft)');
  else{const h=Math.min(1,flask/10)*40;g.innerHTML=`<path d="M172 400v52c-34 8-48 26-48 44a56 26 0 0 0 112 0c0-18-14-36-48-44v-52" fill="none" stroke="var(--ink)" stroke-width="2.5"/><path d="M128 ${506-h}h104v12a52 22 0 0 1-104 0z" fill="var(--liq)" opacity="${flask>0?.75:0}"/><text x="244" y="470" font-size="15">부피플라스크</text>`}
  drawPipette()}
function moves(){const m=$('moves');const B=(id,t,g)=>`<button class="btn ${g?'ghost':''}" id="${id}">${t}</button>`;
  m.innerHTML=(finished?'':pos==='beaker'?B('toWaste','폐액비커로 옮기기'):pos==='waste'?B('toFlask','부피플라스크로 옮기기')+B('toBeaker','시약 비커로 돌아가기',1):mode==='mes'?B('doneMes','다 넣었어요'):'')+B('reset','처음부터',1);
  const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
  const mk=mode==='mes'?'0 눈금':'표선';
  on('toWaste',()=>{if(vol<0.5){say('먼저 시약 비커에서 용액을 빨아올려요');return}go('waste',()=>{setStage(3);say(vol>10.05?`좋아요! 여기서 E로 ${mk}에 맞춰요`:`${mk}보다 아래예요. 시약 비커로 돌아가 더 빨아올려요`,2200)})});
  on('toBeaker',()=>go('beaker',()=>say(`S로 다시 ${mk} 위까지 올려요`)));
  on('toFlask',()=>go('flask',()=>{moved=vol;setStage(5);say(Math.abs(vol-10)<=0.05?(mode==='mes'?'좋아요! E로 5 mL 눈금까지만 내보내요':'좋아요! 이제 E로 내보내요'):vol>10?`${mk}보다 많은 채로 옮겼어요`:`${mk}보다 적은 채로 옮겼어요`,2200)}));
  on('doneMes',()=>{if(flask<=0){say('아직 하나도 안 넣었어요');return}finish()});
  on('reset',reset);}
function go(to,after){if(over||busy)return;busy=true;$('rig').style.transform='translateY(-70px)';
  setTimeout(()=>{pos=to;drawCont();moves();$('rig').style.transform='';busy=false;after&&after()},520)}
function down(k){if(mode==='balance'||over||busy||finished)return;held[k]=true;if(k==='e')eT=0;sync()}
function up(k){held[k]=false;sync()}
function sync(){['a','s','e'].forEach(k=>{document.querySelector(`.hold[data-k="${k}"]`).classList.toggle('on',held[k]);$('v'+k.toUpperCase()).classList.toggle('on',held[k])})}
document.querySelectorAll('.hold').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);down(k)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>up(k)));
  b.addEventListener('contextmenu',e=>e.preventDefault());});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k.length===1&&'ase'.includes(k)&&!e.repeat)down(k)});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(k.length===1&&'ase'.includes(k))up(k)});
addEventListener('blur',()=>{held={a:false,s:false,e:false};sync()});
function reset(){vac=0;vol=0;pos='beaker';flask=0;waste=0;moved=null;over=false;finished=false;stage=0;held={a:false,s:false,e:false};sync();$('res').className='res';drawCont();moves();setStage(0);say('',1)}

function tick(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(mode!=='balance'){
  if(!over&&!finished){
    if(held.a){vac=Math.min(1,vac+dt*0.9);if(vac>0.3)setStage(1)}
    if(held.s){if(vac<=0.01)say('고무구에 진공이 없어요. A로 공기부터 빼요');
      else if(pos==='waste')say('폐액을 빨아올리면 안 돼요!');
      else if(pos==='flask')say('플라스크에 넣은 용액은 다시 빨지 않아요');
      else{const r=(mode==='mes'?3.2:4.2)*Math.min(1,vac*1.6)*dt;vol+=r;vac=Math.max(0,vac-r/14);if(vol>10.05)setStage(2);
        if(vol>=M().over){over=true;held={a:false,s:false,e:false};sync();say('앗! 용액이 피펫필러까지 들어갔어요. 처음부터!',4000);setTimeout(reset,2600)}}}
    if(held.e&&vol>0){
      if(pos==='beaker')say('시약 비커에 다시 넣으면 오염돼요! 폐액비커로 옮긴 뒤 맞춰요',2200);
      else{eT+=dt;const r=(eT<0.8?0.35:eT<1.6?1.2:4)*dt;const d=Math.min(vol,r);vol-=d;if(pos==='flask')flask+=d;else waste+=d;
        if(pos==='waste'){drawCont();if(vol<9.95&&vol>8)say(`${mode==='mes'?'0 눈금':'표선'} 아래로 내려갔어요. 시약 비커로 돌아가 다시 올려요`)}
        if(pos==='flask'&&mode==='mes'&&vol<goalVol()-0.3)say('5 mL 눈금을 지나쳤어요!');
        if(pos==='flask')drawCont()}}
    if(pos==='waste'&&!held.e&&Math.abs(vol-10)<=0.05)setStage(4);
    if(mode==='hole'&&pos==='flask'&&flask>0&&vol<0.02&&!held.e){vol=0;finish()}
    if(mode==='mes'&&pos==='flask'&&!held.e&&Math.abs(vol-goalVol())<=0.05)setStage(6);
  }
  draw()}
  const mm=mode==='balance'?$('bMsg'):$('msg');if(warnT>0){warnT-=dt*1000;mm.textContent=warn}else mm.textContent='';
  requestAnimationFrame(tick)}
function finish(){finished=true;held={a:false,s:false,e:false};sync();const tgt=mode==='mes'?T:10;const v=mode==='mes'?moved-vol:moved,err=v-tgt;setStage(M().steps.length);$('res').className='res show';
  $('res').innerHTML=`<div>부피플라스크에 넣은 양</div><div class="big">${v.toFixed(2)} mL</div><div>${Math.abs(err)<=0.05?'딱 맞췄어요. 시험장에서도 이 손맛 그대로!':`목표 ${tgt} mL와 ${err>0?'+':''}${err.toFixed(2)} mL 차이. 확대경을 보면서 E를 아주 살짝 눌러 봐요.`}</div>${mode==='mes'?'<div style="font-size:14px;margin-top:6px">피펫에 남은 용액은 다음 플라스크에 쓰거나 폐액비커로 버려요.</div>':''}`;moves()}
function draw(){
  const y=M().y(Math.max(0,vol));const L=$('liq');L.setAttribute('y',y.toFixed(1));L.setAttribute('height',Math.max(0,484-y).toFixed(1));
  $('bulb').style.transform=`scale(${1-0.35*vac},${1-0.22*vac})`;$('vacBar').style.width=(vac*100)+'%';
  const gv=goalVol(),d=vol-gv,py=65-Math.max(-60,Math.min(60,d*120)),show=Math.abs(d)<1.5,mk=mode==='mes'?(gv===10?'0 눈금':T+' mL 눈금'):'표선';
  $('zoom').innerHTML=`<circle cx="65" cy="65" r="62" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/><clipPath id="zc"><circle cx="65" cy="65" r="61"/></clipPath><g clip-path="url(#zc)"><rect x="45" y="0" width="40" height="130" fill="none" stroke="var(--soft)" stroke-width="1.5"/>${show?`<path d="M45 ${py-8}Q65 ${py+6} 85 ${py-8}V140H45z" fill="var(--liq)"/>`:d>=1.5?`<rect x="45" y="0" width="40" height="130" fill="var(--liq)"/>`:''}<line x1="20" x2="110" y1="65" y2="65" stroke="var(--pink)" stroke-width="2.5"/></g>`;
  $('zTxt').textContent=(vol<0.3&&pos!=='flask')?mk+' 확대경':d>=1.5?mk+'보다 한참 위':d<=-1.5?mk+'보다 한참 아래':Math.abs(d)<=0.05?mk+'에 딱!':mk+' '+(d>0?'+':'')+d.toFixed(2)+' mL';
  $('zSub').textContent='지금 피펫 아래: '+NAME[pos]+(mode==='mes'&&vol>0?' · 눈금 읽기 '+Math.max(0,10-vol).toFixed(2)+' mL':'');
}

/* ---------- 전자저울 ---------- */
let B={};
function bStage(n){if(n>B.stage)B.stage=n;$('bChk').innerHTML=BSTEPS.map((t,i)=>`<li class="${i<B.stage?'done':i===B.stage?'now':''}">${t}</li>`).join('')}
function newTarget(){const L=TARGETS(),p=L[Math.floor(Math.random()*L.length)];const dec=(p[1].split('.')[1]||'').length;
  B={name:p[0],t:p[1],tol:dec>=4?0.0005:0.005,open:false,paper:false,reag:0,off:0,tared:false,stage:0,done:false};
  $('tName').textContent=p[0];$('tVal').textContent=p[1]+' g';$('tTol').textContent='허용 범위 ±'+B.tol+' g';$('itName').textContent=p[0].split(' ')[0];$('bRes').className='res';bStage(0);bDraw()}
const pan=()=>(B.paper?0.2731:0)+B.reag;
const reading=()=>pan()-B.off+(B.open?(Math.random()-.5)*0.0012:0);
function bDraw(){$('door').style.transform=B.open?'translateY(-170px)':'';$('doorTxt').textContent=B.open?'문 열림 (숫자가 흔들려요)':'문 닫힘';$('bDoor').textContent=B.open?'문 닫기':'문 열기';
  const r=Math.min(26,4+Math.sqrt(B.reag)*7);
  $('onPan').innerHTML=(B.paper?`<path d="M180 214l40 14-40 12-40-12z" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>`:'')+(B.reag>0?`<path d="M${180-r} 226Q180 ${222-r} ${180+r} 226z" fill="var(--soft)"/>`:'');
  $('balRead').textContent=reading().toFixed(4)+' g'}
function pop(id){const e=$(id);e.classList.remove('a-pop');void e.offsetWidth;e.classList.add('a-pop')}
$('bDoor').onclick=()=>{if(B.done)return;B.open=!B.open;if(!B.open){bh={add:false,del:false};bSync()}if(!B.open&&B.stage===2&&B.reag>0)bStage(3);bDraw()};
$('bPaper').onclick=()=>{if(B.done)return;if(!B.open){say('문부터 열어요');return}if(B.paper){say('유산지는 이미 올라가 있어요');return}B.paper=true;pop('itPaper');bStage(1);bDraw()};
$('bTare').onclick=()=>{if(B.done)return;if(B.open){say('바람 때문에 숫자가 흔들려요. 문 닫고 TARE!');return}if(!B.paper){say('유산지를 먼저 올려요. 유산지째로 0을 맞춰요');return}B.off=pan();B.tared=true;bStage(2);bDraw()};
let bh={add:false,del:false},bT=0,bLast=0,popT=0;
function bDown(k){if(mode!=='balance'||B.done)return;
  if(!B.open){say('문을 열어야 시약을 넣고 뺄 수 있어요');return}if(!B.tared){say('유산지 올리고, 문 닫고 TARE부터!');return}
  if(k==='del'&&B.reag<=0){say('덜어낼 시약이 없어요');return}
  bh[k]=true;bT=0;bSync()}
function bUp(k){bh[k]=false;bSync()}
function bSync(){$('hAdd').classList.toggle('on',bh.add);$('hDel').classList.toggle('on',bh.del)}
[['hAdd','add'],['hDel','del']].forEach(([id,k])=>{const b=$(id);
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);bDown(k)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>bUp(k)));
  b.addEventListener('contextmenu',e=>e.preventDefault());});
addEventListener('keydown',e=>{if(mode!=='balance'||e.repeat)return;if(e.key==='ArrowUp'){e.preventDefault();bDown('add')}if(e.key==='ArrowDown'){e.preventDefault();bDown('del')}});
addEventListener('keyup',e=>{if(e.key==='ArrowUp')bUp('add');if(e.key==='ArrowDown')bUp('del')});
addEventListener('blur',()=>{bh={add:false,del:false};bSync()});
function bTick(t){const dt=Math.min(.05,(t-bLast)/1000||0);bLast=t;
  if(mode==='balance'&&(bh.add||bh.del)){if(!B.open||B.done){bh={add:false,del:false};bSync()}else{bT+=dt;
    const rate=Math.min(bh.add?6:1.2,0.004*Math.exp(2.2*bT));const d=rate*dt*(0.8+0.4*Math.random());
    if(bh.add)B.reag+=d;else{B.reag=Math.max(0,B.reag-d);if(B.reag<=0){bh.del=false;bSync();say('덜어낼 시약이 없어요')}}
    popT-=dt;if(popT<=0){popT=0.45;pop(bh.add?'itSpoon':'itWaste')}bDraw()}}
  requestAnimationFrame(bTick)}
requestAnimationFrame(bTick);
$('bFine').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(mode!=='balance'||B.done)return;const d=parseFloat(b.dataset.a);
  if(!B.open){say('문을 열어야 시약을 넣고 뺄 수 있어요');return}if(!B.tared){say('유산지 올리고, 문 닫고 TARE부터!');return}
  if(d<0&&B.reag<=0){say('덜어낼 시약이 없어요');return}
  B.reag=Math.max(0,B.reag+d*(0.85+0.3*Math.random()));pop(d<0?'itWaste':'itSpoon');bDraw()});
$('bDone').onclick=()=>{if(B.done)return;if(!B.tared){say('TARE를 안 눌렀어요');return}if(B.open){say('문을 닫고 숫자를 읽어야 해요');return}
  const v=reading(),d=v-parseFloat(B.t);if(Math.abs(d)>B.tol){say(`목표보다 ${Math.abs(d).toFixed(4)} g ${d>0?'많아요':'적어요'}`,2400);return}
  B.done=true;bStage(5);$('bRes').className='res show';$('bRes').innerHTML=`<div>${esc(B.name)}</div><div class="big">${v.toFixed(4)} g</div><div>목표 ${B.t} g, 차이 ${d>=0?'+':''}${d.toFixed(4)} g. 잘 달았어요!</div>`};
$('bNew').onclick=newTarget;
setInterval(()=>{if(mode==='balance'&&B.open)bDraw()},220);

/* ---------- 모드 ---------- */
function setMode(m){if(!MODES[m])m='hole';mode=m;document.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-selected',b.dataset.m===m));$('modeDesc').textContent=MODES[m].desc;
  $('pipUI').hidden=m==='balance';$('balUI').hidden=m!=='balance';if(m==='balance')newTarget();else reset();
  try{if(location.hash!=='#'+m)history.replaceState(null,'','#'+m)}catch{/* 주소를 바꿀 수 없는 환경은 그냥 넘어가요 */}}
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
addEventListener('hashchange',()=>setMode(location.hash.slice(1)));
requestAnimationFrame(tick);setMode(location.hash.slice(1)||'hole');
}
