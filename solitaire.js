const solitaire=(()=>{
const KEY='hanpan.solitaire1';
const SUITS=['♠','♥','♦','♣'],RANKS=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const isRed=s=>s===1||s===2;
const card=()=>collectionCard('solitaireOpen','별빛 솔리테어','원탭 스마트 이동과 자동 완성 클론다이크','solitaire.open()','<rect x="12" y="10" width="38" height="54" rx="6" fill="#1e3580" stroke="#ffe08a"/><rect x="30" y="16" width="38" height="54" rx="6" fill="#fdfaf0" stroke="#c9ba9a"/><path d="M49 34c-4-6-10-1-10 4 0 5 10 12 10 12s10-7 10-12c0-5-6-10-10-4z" fill="#d82c52"/>').replace('종목 선택','게임 시작');
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function todayStr(){const n=new Date();return n.getFullYear()+String(n.getMonth()+1).padStart(2,'0')+String(n.getDate()).padStart(2,'0')}

let d,el,hudEl,boardEl,footEl,sheetEl,dragEl=null,state='closed',ac=null,run=null,hiddenPause=false,timer=0,autoTimer=0,hintPair=null,drag=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
function ensureAudio(){try{if(hub.sound()){ac??=new AudioContext();ac.resume?.().catch(()=>{})}}catch{}}
function sfx(f1,f2,len=.075,type='triangle',vol=.048){
 if(!ac||d.mute||!hub.sound())return;
 try{
  const o=ac.createOscillator(),gn=ac.createGain(),now=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(f1,now);
  if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(40,f2),now+len);
  gn.gain.setValueAtTime(.0001,now);gn.gain.linearRampToValueAtTime(vol,now+.007);
  gn.gain.exponentialRampToValueAtTime(.0001,now+len);
  o.connect(gn).connect(ac.destination);o.start(now);o.stop(now+len+.01);
 }catch{}
}
function loadData(){
 const raw=read();
 d={bestScore:0,bestTime:0,wins:0,dailyDone:[],draw:1,mute:false,run:null,...raw};
 if(!Array.isArray(d.dailyDone))d.dailyDone=[];
 d.draw=d.draw===3?3:1;
}
function cloneState(r){
 return {
  stock:r.stock.map(c=>({...c})),waste:r.waste.map(c=>({...c})),
  fnd:r.fnd.map(a=>a.map(c=>({...c}))),tab:r.tab.map(a=>a.map(c=>({...c}))),
  score:r.score,moves:r.moves
 };
}
function newRun(drawCount=1,daily=false){
 const rng=daily?mulberry(+todayStr()):Math.random;
 const deck=[];
 for(let s=0;s<4;s++)for(let r=1;r<=13;r++)deck.push({s,r,up:false});
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 const tab=[[],[],[],[],[],[],[]];
 for(let c=0;c<7;c++)for(let i=0;i<=c;i++){const cardObj=deck.pop();cardObj.up=i===c;tab[c].push(cardObj)}
 return {draw:drawCount,daily,dailyKey:daily?todayStr():'',stock:deck,waste:[],fnd:[[],[],[],[]],tab,score:0,moves:0,time:0,history:[]};
}
function persistRun(){
 if(!run||state==='win'){if(state==='win')d.run=null;save();return}
 d.run={draw:run.draw,daily:run.daily,dailyKey:run.dailyKey,time:run.time,...cloneState(run)};
 save();
}
function restoreRun(sv){
 if(!sv||!Array.isArray(sv.tab)||sv.tab.length!==7)return newRun(d.draw,false);
 return {draw:sv.draw===3?3:1,daily:!!sv.daily,dailyKey:sv.dailyKey||'',stock:sv.stock||[],waste:sv.waste||[],fnd:sv.fnd||[[],[],[],[]],tab:sv.tab,score:sv.score||0,moves:sv.moves||0,time:sv.time||0,history:[]};
}
function pushHist(){
 run.history.push(cloneState(run));
 if(run.history.length>60)run.history.shift();
 hintPair=null;
}
function canToFnd(c,fi){
 const pile=run.fnd[fi];
 if(!pile.length)return c.r===1;
 const top=pile[pile.length-1];
 return top.s===c.s&&c.r===top.r+1;
}
function canToTab(c,ti){
 const col=run.tab[ti];
 if(!col.length)return c.r===13;
 const top=col[col.length-1];
 return top.up&&isRed(top.s)!==isRed(c.s)&&c.r===top.r-1;
}
function revealTop(col){
 if(col.length&&!col[col.length-1].up){col[col.length-1].up=true;run.score+=5;return true}
 return false;
}
function isAllRevealed(){
 return run&&run.stock.length===0&&run.waste.length===0&&run.tab.every(col=>col.every(c=>c.up));
}
function checkWin(){
 if(run.fnd.every(f=>f.length===13)){
  clearInterval(autoTimer);autoTimer=0;
  const sec=Math.max(1,Math.floor(run.time));
  run.score+=Math.max(0,Math.round(700-sec));
  d.wins=(d.wins||0)+1;
  if(run.score>(d.bestScore||0))d.bestScore=run.score;
  if(!d.bestTime||sec<d.bestTime)d.bestTime=sec;
  if(run.daily&&run.dailyKey&&!d.dailyDone.includes(run.dailyKey))d.dailyDone.push(run.dailyKey);
  d.run=null;save();
  typeof festival!=='undefined'&&festival.progress?.(19,1);
  sfx(523,1046,.35,'triangle',.08);hub.buzz?.([20,30,30]);
  state='win';renderHud();renderSheet();return true;
 }
 return false;
}
function moveCards(src,dest){
 pushHist();
 let moving=[];
 if(src.zone==='waste')moving=[run.waste.pop()];
 else if(src.zone==='fnd')moving=[run.fnd[src.i].pop()];
 else if(src.zone==='tab'){moving=run.tab[src.i].splice(src.idx);revealTop(run.tab[src.i])}
 if(dest.zone==='fnd'){run.fnd[dest.i].push(moving[0]);run.score+=10;sfx(560+moving[0].r*28,720+moving[0].r*28,.09,'sine',.055)}
 else{run.tab[dest.i].push(...moving);if(src.zone==='waste')run.score+=5;else if(src.zone==='fnd')run.score=Math.max(0,run.score-15);sfx(360,460,.06,'triangle',.045)}
 run.moves++;hub.buzz?.(9);
 if(!checkWin()){persistRun();renderAll()}
}
function drawStock(){
 if(state!=='play'||!run)return;
 ensureAudio();pushHist();
 if(run.stock.length){
  const n=Math.min(run.draw,run.stock.length);
  for(let i=0;i<n;i++){const c=run.stock.pop();c.up=true;run.waste.push(c)}
  sfx(420,540,.06,'triangle',.04);
 }else if(run.waste.length){
  while(run.waste.length){const c=run.waste.pop();c.up=false;run.stock.push(c)}
  run.score=Math.max(0,run.score-20);
  sfx(280,220,.08,'sine',.04);
 }
 run.moves++;persistRun();renderAll();
}
function smartMove(src){
 let moving=[];
 if(src.zone==='waste'){if(!run.waste.length)return false;moving=[run.waste[run.waste.length-1]]}
 else if(src.zone==='tab'){moving=run.tab[src.i].slice(src.idx);if(!moving.length||!moving[0].up)return false}
 else if(src.zone==='fnd'){if(!run.fnd[src.i].length)return false;moving=[run.fnd[src.i][run.fnd[src.i].length-1]]}
 const lead=moving[0];
 if(moving.length===1&&src.zone!=='fnd'){
  for(let fi=0;fi<4;fi++)if(canToFnd(lead,fi)){moveCards(src,{zone:'fnd',i:fi});return true}
 }
 // Prefer non-empty tableau first
 for(let ti=0;ti<7;ti++){
  if(src.zone==='tab'&&src.i===ti)continue;
  if(run.tab[ti].length&&canToTab(lead,ti)){moveCards(src,{zone:'tab',i:ti});return true}
 }
 // Empty tableau for King (skip if King is already bottom of its own col)
 if(lead.r===13&&!(src.zone==='tab'&&src.idx===0)){
  for(let ti=0;ti<7;ti++){
   if(!run.tab[ti].length){moveCards(src,{zone:'tab',i:ti});return true}
  }
 }
 return false;
}
function findHint(){
 // 1. Foundation moves
 if(run.waste.length){
  const c=run.waste[run.waste.length-1];
  for(let fi=0;fi<4;fi++)if(canToFnd(c,fi))return {src:{zone:'waste'},dest:{zone:'fnd',i:fi}};
 }
 for(let ti=0;ti<7;ti++){
  const col=run.tab[ti];if(!col.length)continue;
  const c=col[col.length-1];
  for(let fi=0;fi<4;fi++)if(canToFnd(c,fi))return {src:{zone:'tab',i:ti,idx:col.length-1},dest:{zone:'fnd',i:fi}};
 }
 // 2. Tableau move revealing face-down card or moving King off waste
 for(let ti=0;ti<7;ti++){
  const col=run.tab[ti];
  const idx=col.findIndex(c=>c.up);if(idx<0)continue;
  const lead=col[idx];
  if(idx===0&&lead.r===13)continue;
  for(let dj=0;dj<7;dj++){
   if(dj===ti)continue;
   if(canToTab(lead,dj)&&(run.tab[dj].length>0||idx>0))return {src:{zone:'tab',i:ti,idx},dest:{zone:'tab',i:dj}};
  }
 }
 // 3. Waste to Tableau
 if(run.waste.length){
  const c=run.waste[run.waste.length-1];
  for(let ti=0;ti<7;ti++)if(canToTab(c,ti))return {src:{zone:'waste'},dest:{zone:'tab',i:ti}};
 }
 // 4. Draw from Stock
 if(run.stock.length||run.waste.length)return {src:{zone:'stock'},dest:null};
 return null;
}
function undo(){
 if(state!=='play'||!run||!run.history.length)return;
 clearInterval(autoTimer);autoTimer=0;
 const prev=run.history.pop();
 run.stock=prev.stock;run.waste=prev.waste;run.fnd=prev.fnd;run.tab=prev.tab;run.score=prev.score;run.moves=prev.moves;
 hintPair=null;sfx(420,280,.07,'triangle',.04);persistRun();renderAll();
}
function startAutoComplete(){
 if(autoTimer||!isAllRevealed())return;
 ensureAudio();
 autoTimer=setInterval(()=>{
  if(state!=='play'||!run){clearInterval(autoTimer);autoTimer=0;return}
  let moved=false;
  for(let ti=0;ti<7;ti++){
   const col=run.tab[ti];if(!col.length)continue;
   const c=col[col.length-1];
   for(let fi=0;fi<4;fi++){
    if(canToFnd(c,fi)){moveCards({zone:'tab',i:ti,idx:col.length-1},{zone:'fnd',i:fi});moved=true;break}
   }
   if(moved)break;
  }
  if(!moved){clearInterval(autoTimer);autoTimer=0}
 },70);
}

function cardHtml(c,attrs='',style='',hi=false){
 if(!c.up)return `<div class="sl-card dn" ${attrs} style="${style}"></div>`;
 const red=isRed(c.s);
 return `<div data-face="${c.s}-${c.r}" class="sl-card up${red?' red':''}${hi?' hi':''}" ${attrs} style="${style}"><div class="tl"><span>${RANKS[c.r]}</span><span>${SUITS[c.s]}</span></div><div class="mid">${SUITS[c.s]}</div></div>`;
}
function renderHud(){
 if(!hudEl||!run)return;
 hudEl.querySelector('.sc b').textContent=run.score;
 hudEl.querySelector('.mv b').textContent=run.moves;
 const s=Math.floor(run.time);
 hudEl.querySelector('.tm b').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 if(footEl){
  footEl.querySelector('[data-act="undo"]').disabled=!run.history.length;
  const ab=footEl.querySelector('[data-act="auto"]');
  if(ab)ab.hidden=!isAllRevealed();
 }
}
function renderAll(){
 if(!boardEl||!run)return;
 const prior=new Map([...boardEl.querySelectorAll('[data-face]')].map(n=>[n.dataset.face,n.getBoundingClientRect()]));
 const hSrc=hintPair?.src,hDst=hintPair?.dest;
 let topHtml=`<div class="sl-slot stock${hSrc?.zone==='stock'?' hi':''}" data-zone="stock">${run.stock.length?cardHtml({up:false},'data-zone="stock"','top:0'):'↻'}</div>`;
 // Waste (show fan up to 3)
 const wStart=Math.max(0,run.waste.length-3);
 const wCards=run.waste.slice(wStart).map((c,k,arr)=>{
  const isTop=k===arr.length-1,off=Math.min(2,arr.length-1-k)*-0+k*8;
  const hi=isTop&&hSrc?.zone==='waste';
  return cardHtml(c,isTop?'data-zone="waste"':'',`top:0;left:${Math.min(18,k*9)}px;z-index:${k+1}`,hi);
 }).join('');
 topHtml+=`<div class="sl-slot waste" data-zone="waste">${wCards}</div><div style="pointer-events:none"></div>`;
 for(let fi=0;fi<4;fi++){
  const pile=run.fnd[fi],top=pile[pile.length-1];
  const hi=hDst?.zone==='fnd'&&hDst.i===fi;
  topHtml+=`<div class="sl-slot fnd${hi?' hi':''}" data-zone="fnd" data-i="${fi}">${top?cardHtml(top,`data-zone="fnd" data-i="${fi}"`,'top:0'):SUITS[fi]}</div>`;
 }
 let tabHtml='';
 for(let ti=0;ti<7;ti++){
  const col=run.tab[ti];
  const hiCol=hDst?.zone==='tab'&&hDst.i===ti&&!col.length;
  const upCnt=col.filter(c=>c.up).length,dnCnt=col.length-upCnt;
  const downStep=Math.min(14,col.length>11?9:13),upStep=Math.min(25,col.length>12?17:col.length>9?21:24);
  let y=0,cards='';
  for(let idx=0;idx<col.length;idx++){
   const c=col[idx];
   const hi=(hSrc?.zone==='tab'&&hSrc.i===ti&&idx>=hSrc.idx)||(hDst?.zone==='tab'&&hDst.i===ti&&idx===col.length-1);
   const hide=drag&&drag.src.zone==='tab'&&drag.src.i===ti&&idx>=drag.src.idx;
   cards+=cardHtml(c,`data-zone="tab" data-i="${ti}" data-idx="${idx}"`,`top:${y}px;z-index:${idx+1};${hide?'visibility:hidden':''}`,hi);
   y+=c.up?upStep:downStep;
  }
  tabHtml+=`<div class="sl-col${hiCol?' hi':''}" data-zone="tab" data-i="${ti}"><div class="sl-empty" data-zone="tab" data-i="${ti}">K</div>${cards}</div>`;
 }
 boardEl.innerHTML=`<div class="sl-top">${topHtml}</div><div class="sl-tab">${tabHtml}</div>`;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(const n of boardEl.querySelectorAll('[data-face]')){
   const old=prior.get(n.dataset.face),now=n.getBoundingClientRect();
   if(!old||!old.width||!now.width)continue;
   const dx=old.x-now.x,dy=old.y-now.y;
   if(Math.abs(dx)+Math.abs(dy)>4)n.animate?.([{transform:'translate('+dx+'px,'+dy+'px) rotate(-4deg)'},{transform:'none'}],{duration:185,easing:'ease-out'})
  }
 }
 renderHud();
}
function renderSheet(){
 if(!sheetEl)return;
 if(state==='play'){sheetEl.hidden=true;return}
 sheetEl.hidden=false;
 if(state==='title'){
  const hasRun=!!d.run;
  const dailyOk=d.dailyDone.includes(todayStr());
  sheetEl.innerHTML=`<div class="sl-panel">
   <div class="sl-nav"><button data-act="leave">목록</button><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button></div>
   <img class="sl-crest" src="solitaire-icon.webp" alt="">
   <small class="eyebrow">STARLIGHT SOLITAIRE</small><h2>별빛 솔리테어</h2>
   <div class="sl-stats"><div><b>${d.wins||0}승</b><small>누적 승리</small></div><div><b>${d.bestScore||0}</b><small>최고 점수</small></div><div><b>${d.bestTime?d.bestTime+'초':'—'}</b><small>최단 기록</small></div></div>
   <div class="sl-seg"><button data-draw="1" class="${d.draw===1?'on':''}">1장 뽑기</button><button data-draw="3" class="${d.draw===3?'on':''}">3장 뽑기</button><button data-act="daily" class="${dailyOk?'on':''}">${dailyOk?'오늘 패 ✓':'오늘의 패'}</button></div>
   ${hasRun?'<button class="resume" data-act="resumeRun">이어하기 · '+(d.run.moves||0)+'수</button>':''}
   <button class="go" data-act="start">${hasRun?'새로 시작':'게임 시작'}</button>
   <div class="sl-tip">카드를 탭하면 최적 위치로 자동 이동 · 끌어서 옮기기도 가능!</div>
  </div>`;
 }else if(state==='pause'){
  sheetEl.innerHTML=`<div class="sl-panel">
   <small class="eyebrow">PAUSED</small><h3>잠시 쉬기</h3>
   <div class="sl-stats"><div><b>${run.score}</b><small>점수</small></div><div><b>${run.moves}</b><small>이동</small></div><div><b>${Math.floor(run.time)}초</b><small>시간</small></div></div>
   <button class="go" data-act="resume">계속하기</button>
   <div class="sl-row"><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button><button data-act="start">새 판</button><button data-act="title">메뉴</button></div>
  </div>`;
 }else if(state==='win'){
  sheetEl.innerHTML=`<div class="sl-panel">
   <small class="eyebrow">VICTORY!</small><h2>솔리테어 완성!</h2>
   <div class="sl-stats"><div><b>${run.score}</b><small>점수</small></div><div><b>${run.moves}</b><small>이동</small></div><div><b>${Math.floor(run.time)}초</b><small>시간</small></div></div>
   <button class="go" data-act="start">한 판 더</button>
   <div class="sl-row"><button data-act="title">메뉴</button><button data-act="leave">목록</button></div>
  </div>`;
 }
 sheetEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.draw!=null){d.draw=+b.dataset.draw;save();renderSheet();return}
  const act=b.dataset.act;
  if(act==='leave')leave();
  else if(act==='mute'){d.mute=!d.mute;save();renderSheet()}
  else if(act==='daily'){ensureAudio();run=newRun(d.draw,true);state='play';persistRun();renderAll();sheetEl.hidden=true}
  else if(act==='start'){ensureAudio();run=newRun(d.draw,false);state='play';persistRun();renderAll();sheetEl.hidden=true}
  else if(act==='resumeRun'){ensureAudio();run=restoreRun(d.run);state='play';renderAll();sheetEl.hidden=true}
  else if(act==='resume'){ensureAudio();state='play';sheetEl.hidden=true}
  else if(act==='title'){persistRun();state='title';renderSheet()}
 };
}

function attachDragListeners(){
 boardEl.onpointerdown=e=>{
  if(state!=='play'||!run||autoTimer)return;
  const target=e.target.closest('[data-zone]');
  if(!target)return;
  const zone=target.dataset.zone;
  if(zone==='stock'){drawStock();return}
  let src=null,cards=[];
  if(zone==='waste'&&run.waste.length){src={zone:'waste'};cards=[run.waste[run.waste.length-1]]}
  else if(zone==='fnd'){const fi=+target.dataset.i;if(run.fnd[fi].length){src={zone:'fnd',i:fi};cards=[run.fnd[fi][run.fnd[fi].length-1]]}}
  else if(zone==='tab'&&target.dataset.idx!=null){
   const ti=+target.dataset.i,idx=+target.dataset.idx;
   if(run.tab[ti][idx]?.up){src={zone:'tab',i:ti,idx};cards=run.tab[ti].slice(idx)}
  }
  if(!src)return;
  const rect=target.getBoundingClientRect();
  drag={src,cards,id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:e.clientX-rect.left,oy:e.clientY-rect.top,w:rect.width,moved:false,target};
  try{boardEl.setPointerCapture(e.pointerId)}catch{}
 };
 boardEl.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>8){
   drag.moved=true;
   dragEl=document.createElement('div');dragEl.className='sl-drag';
   dragEl.style.setProperty('--cw',drag.w+'px');
   dragEl.innerHTML=drag.cards.map((c,k)=>cardHtml(c,'',`top:${k*22}px;box-shadow:0 8px 18px #0008`)).join('');
   el.append(dragEl);
   renderAll();
  }
  if(dragEl)dragEl.style.transform=`translate(${e.clientX-drag.ox}px,${e.clientY-drag.oy}px)`;
 };
 boardEl.onpointerup=boardEl.onpointercancel=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dr=drag;drag=null;
  if(dragEl){dragEl.remove();dragEl=null}
  if(e.type!=='pointerup'){renderAll();return}
  if(!dr.moved){
   const ok=smartMove(dr.src);
   if(!ok){dr.target.classList.add('shake');sfx(180,140,.06,'sine',.035);setTimeout(()=>dr.target.classList.remove('shake'),260)}
   return;
  }
  const elUnder=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.dataset&&(x.dataset.zone==='fnd'||x.dataset.zone==='tab'));
  if(elUnder){
   const dz=elUnder.dataset.zone,di=+elUnder.dataset.i;
   if(dz==='fnd'&&dr.cards.length===1&&canToFnd(dr.cards[0],di)){moveCards(dr.src,{zone:'fnd',i:di});return}
   if(dz==='tab'&&!(dr.src.zone==='tab'&&dr.src.i===di)&&canToTab(dr.cards[0],di)){moveCards(dr.src,{zone:'tab',i:di});return}
  }
  renderAll();
 };
}

function onPause(){if(!el)return;hiddenPause=true;clearInterval(autoTimer);autoTimer=0;persistRun();ac?.suspend?.().catch(()=>{});if(state==='play'){state='pause';renderSheet()}}
function onVis(){if(document.hidden)onPause();else if(el){hiddenPause=false;ac?.resume?.().catch(()=>{})}}
function onFocus(){if(el&&!document.hidden){hiddenPause=false;ac?.resume?.().catch(()=>{})}}
function onKey(e){if(state==='play'&&e.code==='KeyZ'){e.preventDefault();undo()}}

function open(){
 if(el)return;
 loadData();screen='solitaire';hiddenPause=false;hintPair=null;drag=null;run=d.run?restoreRun(d.run):newRun(d.draw,false);state='title';
 el=document.createElement('div');el.id='solitaire';
 el.innerHTML=`<div class="sl-hud"><button data-act="pause" aria-label="일시정지">❚❚</button><div class="sl-mid"><div class="sl-pill sc"><small>점수</small><b>0</b></div><div class="sl-pill mv"><small>이동</small><b>0</b></div><div class="sl-pill tm"><small>시간</small><b>0:00</b></div></div><button data-act="leave">목록</button></div>
  <div class="sl-board"></div>
  <div class="sl-foot"><button data-act="undo">↶ 되돌리기</button><button data-act="hint">💡 힌트</button><button data-act="auto" class="auto" hidden>✦ 자동 완성</button><button data-act="restart">↻ 새 판</button></div>
  <div class="sl-sheet"></div>`;
 document.body.append(el);
 hudEl=el.querySelector('.sl-hud');boardEl=el.querySelector('.sl-board');footEl=el.querySelector('.sl-foot');sheetEl=el.querySelector('.sl-sheet');
 hudEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act==='pause'&&state==='play'){persistRun();state='pause';renderSheet()}
  else if(b.dataset.act==='leave'){persistRun();leave()}
 };
 footEl.onclick=e=>{
  const b=e.target.closest('button');if(!b||state!=='play')return;
  const act=b.dataset.act;
  if(act==='undo')undo();
  else if(act==='hint'){ensureAudio();hintPair=findHint();sfx(620,860,.08,'sine',.045);renderAll()}
  else if(act==='auto')startAutoComplete();
  else if(act==='restart'){ensureAudio();clearInterval(autoTimer);autoTimer=0;run=newRun(run.draw,false);hintPair=null;persistRun();renderAll()}
 };
 attachDragListeners();
 timer=setInterval(()=>{if(state==='play'&&!hiddenPause&&run){run.time++;renderHud()}},1000);
 window.addEventListener('keydown',onKey);
 window.addEventListener('hanpanPause',onPause);
 window.addEventListener('focus',onFocus);
 document.addEventListener('visibilitychange',onVis);
 renderAll();renderSheet();
}
function leave(){
 if(state!=='win'&&run)persistRun();
 clearInterval(timer);clearInterval(autoTimer);timer=autoTimer=0;
 if(dragEl){dragEl.remove();dragEl=null}
 window.removeEventListener('keydown',onKey);window.removeEventListener('hanpanPause',onPause);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onVis);
 ac?.suspend?.().catch(()=>{});el?.remove();el=hudEl=boardEl=footEl=sheetEl=run=null;drag=null;state='closed';hiddenPause=false;home();
}
function back(){
 if(state==='title'){leave();return true}
 if(state==='play'){clearInterval(autoTimer);autoTimer=0;persistRun();state='pause';renderSheet();return true}
 if(state==='pause'){state='play';sheetEl.hidden=true;return true}
 if(state==='win'){run=newRun(d.draw,false);state='title';renderSheet();return true}
 return false;
}
return {playing:()=>state==='play',open,back,card,best:()=>read().wins||0};
})();
