const sudoku=(()=>{
const KEY='hanpan.sudoku1';
const DIFFS=[{name:'쉬움',clues:38},{name:'보통',clues:32},{name:'어려움',clues:27},{name:'전문가',clues:23}];
const card=()=>collectionCard('sudokuOpen','별빛 스도쿠','유일 해답 보장 · 메모 모드와 오늘의 스도쿠','sudoku.open()','<rect x="10" y="10" width="60" height="60" rx="10" fill="#102552" stroke="#7ce4ff"/><path d="M30 10v60M50 10v60M10 30h60M10 50h60" stroke="#7ce4ff" stroke-width="2"/><text x="40" y="47" text-anchor="middle" fill="#ffe270" font-size="22" font-weight="900">7</text>').replace('종목 선택','게임 시작');
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function todayStr(){const n=new Date();return n.getFullYear()+String(n.getMonth()+1).padStart(2,'0')+String(n.getDate()).padStart(2,'0')}

function boxOf(i){const r=Math.floor(i/9),c=i%9;return Math.floor(r/3)*3+Math.floor(c/3)}
function usedMask(b,i){
 const r=Math.floor(i/9),c=i%9,br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3;
 let m=0;
 for(let k=0;k<9;k++){
  const rv=b[r*9+k],cv=b[k*9+c],bv=b[(br+Math.floor(k/3))*9+(bc+k%3)];
  if(rv)m|=1<<rv;if(cv)m|=1<<cv;if(bv)m|=1<<bv;
 }
 return m;
}
function popCount(x){let c=0;while(x){x&=x-1;c++}return c}
function shuffle(a,rng){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function generateFull(rng){
 const b=Array(81).fill(0);
 function fill(){
  let best=-1,bestOpts=10,bestMask=0;
  for(let i=0;i<81;i++){
   if(b[i])continue;
   const um=usedMask(b,i),cnt=9-popCount(um);
   if(cnt===0)return false;
   if(cnt<bestOpts){bestOpts=cnt;best=i;bestMask=um;if(cnt===1)break}
  }
  if(best<0)return true;
  const nums=[];for(let d=1;d<=9;d++)if(!(bestMask&(1<<d)))nums.push(d);
  shuffle(nums,rng);
  for(const d of nums){b[best]=d;if(fill())return true;b[best]=0}
  return false;
 }
 fill();return b;
}
function countSolutions(b,limit=2){
 let cnt=0;
 function dfs(){
  let best=-1,bestOpts=10,bestMask=0;
  for(let i=0;i<81;i++){
   if(b[i])continue;
   const um=usedMask(b,i),n=9-popCount(um);
   if(n===0)return;
   if(n<bestOpts){bestOpts=n;best=i;bestMask=um;if(n===1)break}
  }
  if(best<0){cnt++;return}
  for(let d=1;d<=9;d++){
   if(bestMask&(1<<d))continue;
   b[best]=d;dfs();b[best]=0;
   if(cnt>=limit)return;
  }
 }
 dfs();return cnt;
}
function makePuzzle(clues,rng){
 const sol=generateFull(rng),puz=sol.slice();
 const order=shuffle(Array.from({length:81},(_,i)=>i),rng);
 let left=81,tries=0;
 for(const idx of order){
  if(left<=clues||tries>120)break;
  const keep=puz[idx];puz[idx]=0;tries++;
  if(countSolutions(puz.slice(),2)!==1){puz[idx]=keep}
  else left--;
 }
 return {sol,given:puz};
}

let d,el,hudEl,gridEl,toolsEl,padEl,sheetEl,state='closed',ac=null,run=null,hiddenPause=false,timer=0,flashIdx=-1;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
function ensureAudio(){try{if(hub.sound()){ac??=new AudioContext();ac.resume?.().catch(()=>{})}}catch{}}
function sfx(f1,f2,len=.07,type='sine',vol=.045){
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
 d={wins:[0,0,0,0],bestTime:[0,0,0,0],dailyDone:[],diff:1,mute:false,run:null,...raw};
 if(!Array.isArray(d.wins)||d.wins.length<4)d.wins=[0,0,0,0];
 if(!Array.isArray(d.bestTime)||d.bestTime.length<4)d.bestTime=[0,0,0,0];
 if(!Array.isArray(d.dailyDone))d.dailyDone=[];
 d.diff=Math.max(0,Math.min(3,d.diff|0));
}
function newRun(diffIdx,daily=false){
 const rng=daily?mulberry(+todayStr()*31+7):Math.random;
 const clues=daily?29:DIFFS[diffIdx].clues;
 const {sol,given}=makePuzzle(clues,rng);
 return {diff:diffIdx,daily,dailyKey:daily?todayStr():'',sol,given,vals:given.slice(),notes:Array(81).fill(0),sel:given.indexOf(0),noteMode:false,mistakes:0,revived:false,hints:3,time:0,history:[]};
}
function persistRun(){
 if(!run||state==='win'||state==='over'){if(state==='win'||state==='over')d.run=null;save();return}
 d.run={diff:run.diff,daily:run.daily,dailyKey:run.dailyKey,sol:run.sol,given:run.given,vals:run.vals,notes:run.notes,mistakes:run.mistakes,revived:run.revived,hints:run.hints,time:run.time};
 save();
}
function restoreRun(sv){
 if(!sv||!Array.isArray(sv.vals)||sv.vals.length!==81)return newRun(d.diff,false);
 return {diff:Math.max(0,Math.min(3,sv.diff|0)),daily:!!sv.daily,dailyKey:sv.dailyKey||'',sol:sv.sol,given:sv.given,vals:sv.vals.slice(),notes:sv.notes?sv.notes.slice():Array(81).fill(0),sel:sv.vals.indexOf(0),noteMode:false,mistakes:sv.mistakes||0,revived:!!sv.revived,hints:sv.hints??3,time:sv.time||0,history:[]};
}
function pruneNotes(idx,num){
 const r=Math.floor(idx/9),c=idx%9,br=Math.floor(r/3)*3,bc=Math.floor(c/3)*3,bit=~(1<<num);
 for(let k=0;k<9;k++){
  run.notes[r*9+k]&=bit;run.notes[k*9+c]&=bit;
  run.notes[(br+Math.floor(k/3))*9+(bc+k%3)]&=bit;
 }
}
function checkWin(){
 for(let i=0;i<81;i++)if(run.vals[i]!==run.sol[i])return false;
 const sec=Math.max(1,Math.floor(run.time));
 d.wins[run.diff]=(d.wins[run.diff]||0)+1;
 if(!d.bestTime[run.diff]||sec<d.bestTime[run.diff])d.bestTime[run.diff]=sec;
 if(run.daily&&run.dailyKey&&!d.dailyDone.includes(run.dailyKey))d.dailyDone.push(run.dailyKey);
 d.run=null;save();
 typeof festival!=='undefined'&&festival.progress?.(21,1);
 sfx(523,1046,.35,'triangle',.08);hub.buzz?.([20,30,30]);
 state='win';renderSheet();return true;
}
function inputDigit(num){
 if(state!=='play'||!run||run.sel<0)return;
 ensureAudio();
 const i=run.sel;
 if(run.given[i])return;
 if(run.noteMode&&num>0){
  if(run.vals[i]&&run.vals[i]===run.sol[i])return;
  run.history.push({i,val:run.vals[i],notes:run.notes.slice()});
  if(run.history.length>40)run.history.shift();
  run.vals[i]=0;run.notes[i]^=(1<<num);
  sfx(480,540,.04,'sine',.03);persistRun();renderAll();return;
 }
 run.history.push({i,val:run.vals[i],notes:run.notes.slice()});
 if(run.history.length>40)run.history.shift();
 run.vals[i]=num;run.notes[i]=0;
 if(num===0){sfx(260,200,.05,'sine',.03);persistRun();renderAll();return}
 if(num===run.sol[i]){
  pruneNotes(i,num);flashIdx=i;
  sfx(520+num*36,680+num*42,.08,'sine',.05);hub.buzz?.(9);
  if(!checkWin())persistRun();
 }else{
  run.mistakes++;
  sfx(190,110,.16,'sawtooth',.06);hub.buzz?.(35);
  if(run.mistakes>=3){persistRun();state='over';renderSheet();return}
  persistRun();
 }
 renderAll();
}
function useHint(){
 if(state!=='play'||!run||run.hints<=0)return;
 ensureAudio();
 let i=run.sel>=0&&!run.given[run.sel]&&run.vals[run.sel]!==run.sol[run.sel]?run.sel:run.vals.findIndex((v,k)=>v!==run.sol[k]);
 if(i<0)return;
 run.hints--;run.sel=i;run.vals[i]=run.sol[i];run.notes[i]=0;pruneNotes(i,run.sol[i]);flashIdx=i;
 sfx(640,960,.14,'triangle',.06);hub.buzz?.(16);
 if(!checkWin())persistRun();
 renderAll();
}
function undo(){
 if(state!=='play'||!run||!run.history.length)return;
 const prev=run.history.pop();
 run.sel=prev.i;run.vals[prev.i]=prev.val;run.notes=prev.notes;
 sfx(360,260,.06,'sine',.035);persistRun();renderAll();
}

function renderHud(){
 if(!hudEl||!run)return;
 hudEl.querySelector('.df b').textContent=run.daily?'오늘의 패':DIFFS[run.diff].name;
 hudEl.querySelector('.ms b').textContent=run.mistakes+'/3';
 hudEl.querySelector('.ms').classList.toggle('bad',run.mistakes>=2);
 const s=Math.floor(run.time);
 hudEl.querySelector('.tm b').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function renderAll(){
 if(!gridEl||!run)return;
 renderHud();
 const sel=run.sel,sr=sel>=0?Math.floor(sel/9):-1,sc=sel>=0?sel%9:-1,sb=sel>=0?boxOf(sel):-1,sv=sel>=0?run.vals[sel]:0;
 let html='';
 for(let i=0;i<81;i++){
  const r=Math.floor(i/9),c=i%9,v=run.vals[i],isG=!!run.given[i];
  const cls=['sk-cell'];
  if(c===2||c===5)cls.push('bR');if(r===2||r===5)cls.push('bB');
  if(c===8)cls.push('nR');if(r===8)cls.push('nB');
  if(isG)cls.push('given');
  if(i===sel)cls.push('sel');
  else if(sv>0&&v===sv)cls.push('same');
  else if(sel>=0&&(r===sr||c===sc||boxOf(i)===sb))cls.push('peer');
  if(v>0&&!isG&&v!==run.sol[i])cls.push('err');
  if(i===flashIdx)cls.push('flash');
  let inner='';
  if(v>0)inner=String(v);
  else if(run.notes[i]){
   inner='<div class="sk-notes">';
   for(let d0=1;d0<=9;d0++)inner+=`<span>${(run.notes[i]&(1<<d0))?d0:''}</span>`;
   inner+='</div>';
  }
  html+=`<div class="${cls.join(' ')}" data-i="${i}">${inner}</div>`;
 }
 gridEl.innerHTML=html;flashIdx=-1;
 if(toolsEl){
  toolsEl.querySelector('[data-act="undo"]').disabled=!run.history.length;
  toolsEl.querySelector('[data-act="note"]').classList.toggle('on',run.noteMode);
  const hb=toolsEl.querySelector('[data-act="hint"]');hb.querySelector('em').textContent=run.hints;hb.disabled=run.hints<=0;
 }
 if(padEl){
  const counts=Array(10).fill(0);
  for(let i=0;i<81;i++)if(run.vals[i]===run.sol[i])counts[run.vals[i]]++;
  padEl.innerHTML=Array.from({length:9},(_,k)=>{
   const num=k+1,rem=9-counts[num];
   return `<button data-d="${num}" class="${rem<=0?'done':''}"><b>${num}</b><small>${rem}</small></button>`;
  }).join('');
 }
}
function renderSheet(){
 if(!sheetEl)return;
 if(state==='play'){sheetEl.hidden=true;return}
 sheetEl.hidden=false;
 if(state==='title'){
  const hasRun=!!d.run;
  const totWin=d.wins.reduce((a,b)=>a+(b||0),0);
  const bt=d.bestTime[d.diff]?d.bestTime[d.diff]+'초':'—';
  const dailyOk=d.dailyDone.includes(todayStr());
  sheetEl.innerHTML=`<div class="sk-panel">
   <div class="sk-nav"><button data-act="leave">목록</button><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button></div>
   <img class="sk-crest" src="sudoku-icon.webp" alt="">
   <small class="eyebrow">STARLIGHT SUDOKU</small><h2>별빛 스도쿠</h2>
   <div class="sk-stats"><div><b>${totWin}승</b><small>누적 클리어</small></div><div><b>${bt}</b><small>${DIFFS[d.diff].name} 최단</small></div><div><b>유일 해답</b><small>검증 퍼즐</small></div></div>
   <div class="sk-seg">${DIFFS.map((df,i)=>`<button data-diff="${i}" class="${d.diff===i?'on':''}">${df.name} (${df.clues})</button>`).join('')}</div>
   <button class="sk-daily" data-act="daily">${dailyOk?'오늘의 스도쿠 완료 ✓':'✦ 오늘의 스도쿠 도전'}</button>
   ${hasRun?'<button class="resume" data-act="resumeRun">이어하기 · '+Math.floor(d.run.time||0)+'초</button>':''}
   <button class="go" data-act="start">${hasRun?'새로 시작':'게임 시작'}</button>
   <div class="sk-tip">칸을 선택한 뒤 숫자 입력 · 메모 모드로 후보를 자동 정리해요</div>
  </div>`;
 }else if(state==='pause'){
  sheetEl.innerHTML=`<div class="sk-panel">
   <small class="eyebrow">PAUSED</small><h3>잠시 쉬기</h3>
   <div class="sk-stats"><div><b>${DIFFS[run.diff].name}</b><small>난이도</small></div><div><b>${Math.floor(run.time)}초</b><small>시간</small></div><div><b>${run.mistakes}/3</b><small>실수</small></div></div>
   <button class="go" data-act="resume">계속하기</button>
   <div class="sk-row"><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button><button data-act="start">새 퍼즐</button><button data-act="title">메뉴</button></div>
  </div>`;
 }else if(state==='win'){
  sheetEl.innerHTML=`<div class="sk-panel">
   <small class="eyebrow">PUZZLE SOLVED!</small><h2>스도쿠 완성!</h2>
   <div class="sk-stats"><div><b>${Math.floor(run.time)}초</b><small>기록</small></div><div><b>${run.mistakes}/3</b><small>실수</small></div><div><b>${d.wins[run.diff]||0}승</b><small>누적</small></div></div>
   <button class="go" data-act="start">새 퍼즐 도전</button>
   <div class="sk-row"><button data-act="title">난이도 선택</button><button data-act="leave">목록</button></div>
  </div>`;
 }else if(state==='over'){
  sheetEl.innerHTML=`<div class="sk-panel">
   <small class="eyebrow">TOO MANY MISTAKES</small><h2>실수 3회 도달</h2>
   <div class="sk-stats"><div><b>${Math.floor(run.time)}초</b><small>시간</small></div><div><b>${run.vals.filter((v,i)=>v===run.sol[i]).length}/81</b><small>완성 칸</small></div><div><b>${run.hints}</b><small>남은 힌트</small></div></div>
   ${!run.revived?'<button class="go" data-act="revive">실수 초기화하고 계속</button>':''}
   <div class="sk-row"><button data-act="start">새 퍼즐</button><button data-act="title">메뉴</button><button data-act="leave">목록</button></div>
  </div>`;
 }
 sheetEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.diff!=null){d.diff=+b.dataset.diff;save();renderSheet();return}
  const act=b.dataset.act;
  if(act==='leave')leave();
  else if(act==='mute'){d.mute=!d.mute;save();renderSheet()}
  else if(act==='daily'){ensureAudio();run=newRun(d.diff,true);state='play';persistRun();renderAll();sheetEl.hidden=true}
  else if(act==='start'){ensureAudio();run=newRun(d.diff,false);state='play';persistRun();renderAll();sheetEl.hidden=true}
  else if(act==='resumeRun'){ensureAudio();run=restoreRun(d.run);d.diff=run.diff;state='play';renderAll();sheetEl.hidden=true}
  else if(act==='revive'){run.revived=true;run.mistakes=0;if(run.sel>=0&&!run.given[run.sel]&&run.vals[run.sel]!==run.sol[run.sel])run.vals[run.sel]=0;state='play';persistRun();renderAll();sheetEl.hidden=true}
  else if(act==='resume'){ensureAudio();state='play';sheetEl.hidden=true}
  else if(act==='title'){persistRun();state='title';renderSheet()}
 };
}

function onKey(e){
 if(state!=='play'||!run)return;
 if(e.key>='1'&&e.key<='9'){e.preventDefault();inputDigit(+e.key);return}
 if(e.code==='Backspace'||e.code==='Delete'||e.key==='0'){e.preventDefault();inputDigit(0);return}
 if(e.code==='KeyN'){e.preventDefault();run.noteMode=!run.noteMode;renderAll();return}
 if(e.code==='KeyZ'){e.preventDefault();undo();return}
 if(e.code==='KeyH'){e.preventDefault();useHint();return}
 const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.code];
 if(move){e.preventDefault();run.sel=run.sel<0?0:(run.sel+move+81)%81;renderAll()}
}
function onPause(){if(!el)return;hiddenPause=true;persistRun();ac?.suspend?.().catch(()=>{});if(state==='play'){state='pause';renderSheet()}}
function onVis(){if(document.hidden)onPause();else if(el){hiddenPause=false;ac?.resume?.().catch(()=>{})}}
function onFocus(){if(el&&!document.hidden){hiddenPause=false;ac?.resume?.().catch(()=>{})}}

function open(){
 if(el)return;
 loadData();screen='sudoku';hiddenPause=false;run=d.run?restoreRun(d.run):newRun(d.diff,false);state='title';
 el=document.createElement('div');el.id='sudoku';
 el.innerHTML=`<div class="sk-hud"><button data-act="pause" aria-label="일시정지">❚❚</button><div class="sk-mid"><div class="sk-pill df"><small>난이도</small><b>보통</b></div><div class="sk-pill ms"><small>실수</small><b>0/3</b></div><div class="sk-pill tm"><small>시간</small><b>0:00</b></div></div><button data-act="leave">목록</button></div>
  <div class="sk-body"><div class="sk-grid"></div><div class="sk-tools"><button data-act="undo">↶ 취소</button><button data-act="erase">⌫ 지우기</button><button data-act="note">✏ 메모</button><button data-act="hint">💡 힌트 <em>3</em></button></div><div class="sk-pad"></div></div>
  <div class="sk-sheet"></div>`;
 document.body.append(el);
 hudEl=el.querySelector('.sk-hud');gridEl=el.querySelector('.sk-grid');toolsEl=el.querySelector('.sk-tools');padEl=el.querySelector('.sk-pad');sheetEl=el.querySelector('.sk-sheet');
 hudEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act==='pause'&&state==='play'){persistRun();state='pause';renderSheet()}
  else if(b.dataset.act==='leave'){persistRun();leave()}
 };
 gridEl.onclick=e=>{
  if(state!=='play')return;
  const c=e.target.closest('[data-i]');if(!c)return;
  run.sel=+c.dataset.i;sfx(420,480,.03,'sine',.025);renderAll();
 };
 toolsEl.onclick=e=>{
  const b=e.target.closest('button');if(!b||state!=='play')return;
  const act=b.dataset.act;
  if(act==='undo')undo();
  else if(act==='erase')inputDigit(0);
  else if(act==='note'){run.noteMode=!run.noteMode;sfx(520,640,.04,'triangle',.03);renderAll()}
  else if(act==='hint')useHint();
 };
 padEl.onclick=e=>{
  const b=e.target.closest('[data-d]');if(!b)return;
  inputDigit(+b.dataset.d);
 };
 timer=setInterval(()=>{if(state==='play'&&!hiddenPause&&run){run.time++;renderHud()}},1000);
 window.addEventListener('keydown',onKey);
 window.addEventListener('hanpanPause',onPause);
 window.addEventListener('focus',onFocus);
 document.addEventListener('visibilitychange',onVis);
 renderAll();renderSheet();
}
function leave(){
 if(state!=='win'&&state!=='over'&&run)persistRun();
 clearInterval(timer);timer=0;
 window.removeEventListener('keydown',onKey);window.removeEventListener('hanpanPause',onPause);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onVis);
 ac?.suspend?.().catch(()=>{});el?.remove();el=hudEl=gridEl=toolsEl=padEl=sheetEl=run=null;state='closed';hiddenPause=false;home();
}
function back(){
 if(state==='title'){leave();return true}
 if(state==='play'){persistRun();state='pause';renderSheet();return true}
 if(state==='pause'){state='play';sheetEl.hidden=true;return true}
 if(state==='win'||state==='over'){run=newRun(d.diff,false);state='title';renderSheet();return true}
 return false;
}
return {playing:()=>state==='play',open,back,card,best:()=>(read().wins||[]).reduce((a,b)=>a+(b||0),0)};
})();
