const mine=(()=>{
const KEY='hanpan.mine1',TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a;
const card=()=>collectionCard('mineOpen','네온 지뢰찾기','안전한 첫 클릭과 빠른 추리로 지뢰를 찾아요','mine.open()','<rect x="8" y="8" width="64" height="64" rx="14" fill="#163848" stroke="#6ef2ff"/><circle cx="40" cy="42" r="14" fill="#ff5288"/><path d="M40 16v8M40 60v8M16 42h8M56 42h8" stroke="#ff88a8" stroke-width="5" stroke-linecap="round"/>').replace('종목 선택','게임 시작');
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
const DIFFS=[
 {name:'초급 9×9',rows:9,cols:9,mines:10},
 {name:'중급 12×12',rows:12,cols:12,mines:24},
 {name:'고급 12×18',rows:18,cols:12,mines:44}
];
const NUM_COL=['','#5ef2ff','#6effaa','#ff7294','#b88cff','#ffc45c','#5ce8d8','#f4f8ff','#ff8ce0'];

const LONG_MS=280;
let d,el,cv,ctx,hudEl,footEl,sheetEl,cs=32,W=288,H=288,dpr=1,raf=0,last=0,state='closed',ac=null,run=null,hiddenPause=false,clock=0,pressTimer=0,pressInfo=null,lastTouchAt=-1e9,lastLongAt=-1e9;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
function ensureAudio(){try{if(hub.sound()){ac??=new AudioContext();ac.resume?.().catch(()=>{})}}catch{}}
function sfx(f1,f2,len=.08,type='triangle',vol=.05){
 if(!ac||d.mute||!hub.sound())return;
 try{
  const o=ac.createOscillator(),gn=ac.createGain(),now=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(f1,now);
  if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(40,f2),now+len);
  gn.gain.setValueAtTime(.0001,now);gn.gain.linearRampToValueAtTime(vol,now+.008);
  gn.gain.exponentialRampToValueAtTime(.0001,now+len);
  o.connect(gn).connect(ac.destination);o.start(now);o.stop(now+len+.01);
 }catch{}
}
function loadData(){
 const raw=read();
 d={bestTime:[0,0,0],wins:[0,0,0],diff:0,mute:false,run:null,...raw};
 if(!Array.isArray(d.bestTime)||d.bestTime.length<3)d.bestTime=[0,0,0];
 if(!Array.isArray(d.wins)||d.wins.length<3)d.wins=[0,0,0];
 d.diff=cl(d.diff|0,0,2);
}
function newRun(diffIdx){
 const df=DIFFS[diffIdx];
 const n=df.rows*df.cols;
 return {diff:diffIdx,rows:df.rows,cols:df.cols,mines:df.mines,placed:false,time:0,flagMode:false,isMine:Array(n).fill(0),adj:Array(n).fill(0),rev:Array(n).fill(0),flag:Array(n).fill(0),anim:Array(n).fill(0),boom:-1,parts:[],shake:0};
}
function persistRun(){
 if(!run||!run.placed||state==='over'||state==='win'){if(state==='over'||state==='win')d.run=null;save();return}
 d.run={diff:run.diff,time:run.time,isMine:run.isMine.slice(),adj:run.adj.slice(),rev:run.rev.slice(),flag:run.flag.slice()};
 save();
}
function restoreRun(sv){
 if(!sv||!Array.isArray(sv.isMine))return newRun(d.diff);
 const df=DIFFS[cl(sv.diff|0,0,2)],n=df.rows*df.cols;
 if(sv.isMine.length!==n)return newRun(d.diff);
 return {diff:cl(sv.diff|0,0,2),rows:df.rows,cols:df.cols,mines:df.mines,placed:true,time:sv.time||0,flagMode:false,isMine:sv.isMine.slice(),adj:sv.adj.slice(),rev:sv.rev.slice(),flag:sv.flag.slice(),anim:Array(n).fill(0),boom:-1,parts:[],shake:0};
}
const idxOf=(r,c)=>r*run.cols+c;
function placeMines(safeR,safeC){
 const pool=[];
 for(let r=0;r<run.rows;r++)for(let c=0;c<run.cols;c++){
  if(Math.abs(r-safeR)<=1&&Math.abs(c-safeC)<=1)continue;
  pool.push(idxOf(r,c));
 }
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 for(let i=0;i<Math.min(run.mines,pool.length);i++)run.isMine[pool[i]]=1;
 for(let r=0;r<run.rows;r++)for(let c=0;c<run.cols;c++){
  let cnt=0;
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
   const nr=r+dr,nc=c+dc;
   if(nr>=0&&nr<run.rows&&nc>=0&&nc<run.cols&&run.isMine[idxOf(nr,nc)])cnt++;
  }
  run.adj[idxOf(r,c)]=cnt;
 }
 run.placed=true;
}
function burst(r,c,col,n=10,spd=120){
 const cx=(c+.5)*cs,cy=(r+.5)*cs;
 for(let i=0;i<n;i++){
  if(run.parts.length>120)run.parts.shift();
  const a=rnd(TAU),v=(.35+rnd(.85))*spd;
  run.parts.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,r:2+rnd(2.8),col,life:.45+rnd(.25),max:.7});
 }
}
function checkWin(){
 let hiddenSafe=0;
 for(let i=0;i<run.rows*run.cols;i++)if(!run.isMine[i]&&!run.rev[i])hiddenSafe++;
 if(hiddenSafe===0){
  for(let i=0;i<run.rows*run.cols;i++)if(run.isMine[i])run.flag[i]=1;
  const sec=Math.max(1,Math.round(run.time));
  d.wins[run.diff]=(d.wins[run.diff]||0)+1;
  if(!d.bestTime[run.diff]||sec<d.bestTime[run.diff])d.bestTime[run.diff]=sec;
  d.run=null;save();
  typeof festival!=='undefined'&&festival.progress?.(18,1);
  for(let k=0;k<4;k++)burst(rnd(run.rows),rnd(run.cols),k%2?'#ffe678':'#6effc4',10,160);
  sfx(523,1046,.32,'triangle',.075);hub.buzz?.([20,30,30]);
  state='win';renderHud();renderSheet();return true;
 }
 return false;
}
function revealCell(r,c){
 const i=idxOf(r,c);
 if(run.rev[i]||run.flag[i])return;
 if(!run.placed)placeMines(r,c);
 if(run.isMine[i]){
  run.boom=i;run.rev[i]=1;run.shake=.34;
  for(let k=0;k<run.rows*run.cols;k++)if(run.isMine[k])run.rev[k]=1;
  burst(r,c,'#ff5288',24,180);burst(r,c,'#ffd66b',14,140);
  sfx(160,55,.4,'sawtooth',.085);hub.buzz?.(55);
  d.run=null;save();state='over';renderHud();renderSheet();return;
 }
 const q=[[r,c]],seen=new Set([i]);let opened=0;
 while(q.length){
  const [cr,cc]=q.shift(),ci=idxOf(cr,cc);
  if(run.rev[ci]||run.flag[ci])continue;
  run.rev[ci]=1;opened++;
  run.anim[ci]=Math.min(.32,(Math.abs(cr-r)+Math.abs(cc-c))*.024);
  if(run.adj[ci]===0){
   for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    const nr=cr+dr,nc=cc+dc;
    if(nr>=0&&nr<run.rows&&nc>=0&&nc<run.cols){
     const ni=idxOf(nr,nc);
     if(!seen.has(ni)&&!run.rev[ni]&&!run.flag[ni]){seen.add(ni);q.push([nr,nc])}
    }
   }
  }
 }
 if(opened>0){
  sfx(opened>4?580:440,opened>4?880:520,.08,'sine',.045);hub.buzz?.(opened>4?14:7);
  if(opened>4)burst(r,c,'#7ef6ff',8,110);
 }
 if(!checkWin())persistRun();
 renderHud();
}
function toggleFlag(r,c){
 const i=idxOf(r,c);
 if(run.rev[i])return;
 run.flag[i]=run.flag[i]?0:1;
 sfx(run.flag[i]?640:320,run.flag[i]?820:240,.06,'triangle',.045);hub.buzz?.(20);
 if(run.flag[i])burst(r,c,'#ff94aa',5,80);
 persistRun();renderHud();
}
function chordOpen(r,c){
 const i=idxOf(r,c);
 if(!run.rev[i]||run.adj[i]<=0)return;
 let flags=0;
 for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
  const nr=r+dr,nc=c+dc;
  if(nr>=0&&nr<run.rows&&nc>=0&&nc<run.cols&&run.flag[idxOf(nr,nc)])flags++;
 }
 if(flags!==run.adj[i])return;
 for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
  if(state!=='play')return;
  const nr=r+dr,nc=c+dc;
  if(nr>=0&&nr<run.rows&&nc>=0&&nc<run.cols&&!run.rev[idxOf(nr,nc)]&&!run.flag[idxOf(nr,nc)])revealCell(nr,nc);
 }
}
function tapCell(r,c,forceFlag=false){
 if(state!=='play'||!run)return;
 ensureAudio();
 const i=idxOf(r,c);
 if(forceFlag){toggleFlag(r,c);return}
 if(run.rev[i]){chordOpen(r,c);return}
 if(run.flagMode)toggleFlag(r,c);
 else revealCell(r,c);
}

function step(dt){
 clock+=dt;
 if(!run)return;
 if(state==='play'&&run.placed)run.time+=dt;
 if(run.shake>0)run.shake=Math.max(0,run.shake-dt);
 for(let i=0;i<run.anim.length;i++)if(run.anim[i]>0)run.anim[i]=Math.max(0,run.anim[i]-dt);
 for(let i=run.parts.length-1;i>=0;i--){
  const p=run.parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;p.life-=dt;
  if(p.life<=0)run.parts.splice(i,1);
 }
 if(state==='play'&&Math.floor(clock*4)!==Math.floor((clock-dt)*4))renderHud();
}
function draw(){
 if(!cv||!run)return;
 ctx.clearRect(0,0,W,H);
 ctx.save();
 if(run.shake>0)ctx.translate(Math.sin(clock*58)*run.shake*12,Math.cos(clock*48)*run.shake*10);
 ctx.fillStyle='#081622';ctx.strokeStyle='#6cf2ff55';ctx.lineWidth=2;
 ctx.beginPath();ctx.roundRect(0,0,W,H,12);ctx.fill();ctx.stroke();
 const gap=Math.max(1.5,cs*.07),s=cs-gap*2,rad=Math.max(3,s*.16);
 for(let r=0;r<run.rows;r++)for(let c=0;c<run.cols;c++){
  const i=idxOf(r,c),x=c*cs+gap,y=r*cs+gap;
  const isRev=!!run.rev[i],isFlag=!!run.flag[i];
  if(!isRev||run.anim[i]>0){
   const gr=ctx.createLinearGradient(x,y,x,y+s);
   gr.addColorStop(0,'#2d586e');gr.addColorStop(1,'#173142');
   ctx.fillStyle=gr;ctx.strokeStyle=isFlag?'#ff9cb2bb':'#75e8ff44';ctx.lineWidth=1.2;
   ctx.beginPath();ctx.roundRect(x,y,s,s,rad);ctx.fill();ctx.stroke();
   ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.roundRect(x+2,y+2,s-4,s*.32,Math.max(2,rad-1));ctx.fill();
   if(isFlag){
    const cx=x+s/2,cy=y+s/2;
    ctx.fillStyle='#ffe29c';ctx.fillRect(cx-s*.14,cy+s*.22,s*.28,s*.09);
    ctx.fillRect(cx-s*.05,cy-s*.26,s*.08,s*.5);
    ctx.fillStyle='#ff5884';ctx.beginPath();ctx.moveTo(cx+s*.02,cy-s*.28);ctx.lineTo(cx+s*.32,cy-s*.12);ctx.lineTo(cx+s*.02,cy+s*.04);ctx.closePath();ctx.fill();
   }
  }else{
   ctx.fillStyle=i===run.boom?'#5e162e':'#0c2230';
   ctx.strokeStyle=i===run.boom?'#ff6896':'#4294ad33';ctx.lineWidth=1;
   ctx.beginPath();ctx.roundRect(x,y,s,s,rad);ctx.fill();ctx.stroke();
   if(run.isMine[i]){
    const cx=x+s/2,cy=y+s/2,mr=s*.26;
    ctx.strokeStyle='#8ea4bc';ctx.lineWidth=Math.max(1.5,s*.07);
    for(let k=0;k<4;k++){const a=k*Math.PI/4;ctx.beginPath();ctx.moveTo(cx-Math.cos(a)*mr*1.5,cy-Math.sin(a)*mr*1.5);ctx.lineTo(cx+Math.cos(a)*mr*1.5,cy+Math.sin(a)*mr*1.5);ctx.stroke()}
    ctx.fillStyle='#242c3e';ctx.beginPath();ctx.arc(cx,cy,mr,0,TAU);ctx.fill();
    ctx.fillStyle='#ff4c82';ctx.beginPath();ctx.arc(cx,cy,mr*.48,0,TAU);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-mr*.22,cy-mr*.22,mr*.18,0,TAU);ctx.fill();
   }else if(run.adj[i]>0){
    ctx.font='900 '+Math.round(s*.58)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=NUM_COL[run.adj[i]]||'#fff';
    ctx.fillText(String(run.adj[i]),x+s/2,y+s/2+1);
   }
  }
 }
 for(const p of run.parts){
  ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.col;
  ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill();
 }
 ctx.globalAlpha=1;
 if(state==='play'&&pressInfo&&pressInfo.closed&&!pressInfo.long){
  const held=performance.now()-pressInfo.start;
  if(held>=65){
   const prog=cl((held-65)/(LONG_MS-65),0,1);
   const hx=(pressInfo.c+.5)*cs,hy=(pressInfo.r+.5)*cs,hr=Math.max(10,cs*.44);
   ctx.save();
   ctx.strokeStyle='rgba(255,148,170,.28)';ctx.lineWidth=3.5;
   ctx.beginPath();ctx.arc(hx,hy,hr,0,TAU);ctx.stroke();
   ctx.strokeStyle='#ff94aa';ctx.lineWidth=3.5;ctx.lineCap='round';
   ctx.shadowColor='#ff5884';ctx.shadowBlur=8;
   ctx.beginPath();ctx.arc(hx,hy,hr,-Math.PI/2,-Math.PI/2+TAU*prog);ctx.stroke();
   ctx.restore();
  }
 }
 ctx.restore();
}

function resize(){
 if(!el||!cv||!run)return;
 const stage=el.querySelector('.mn-stage');
 const sw=Math.max(200,(stage.clientWidth||innerWidth)-16),sh=Math.max(220,(stage.clientHeight||innerHeight-180)-12);
 cs=Math.floor(Math.min(sw/run.cols,sh/run.rows));
 W=cs*run.cols;H=cs*run.rows;dpr=window.hanpanDpr(2.5,devicePixelRatio||1);
 cv.style.width=W+'px';cv.style.height=H+'px';
 cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
function renderHud(){
 if(!hudEl||!run)return;
 const flags=run.flag.reduce((a,b)=>a+b,0);
 hudEl.querySelector('.bomb b').textContent=run.mines-flags;
 hudEl.querySelector('.tm b').textContent=Math.floor(run.time)+'s';
 if(footEl){
  footEl.querySelector('[data-mode="dig"]').classList.toggle('on',!run.flagMode);
  footEl.querySelector('[data-mode="flag"]').classList.toggle('on',!!run.flagMode);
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
  sheetEl.innerHTML=`<div class="mn-card">
   <div class="mn-nav"><button data-act="leave">목록</button><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button></div>
   <img class="mn-crest" src="mine-icon.webp" alt="">
   <small class="eyebrow">NEON MINESWEEPER</small><h2>네온 지뢰찾기</h2>
   <div class="mn-stats"><div><b>${bt}</b><small>${DIFFS[d.diff].name} 최고</small></div><div><b>${totWin}승</b><small>누적 승리</small></div><div><b>${DIFFS[d.diff].mines}개</b><small>지뢰 수</small></div></div>
   <div class="mn-seg">${DIFFS.map((df,i)=>`<button data-diff="${i}" class="${d.diff===i?'on':''}">${df.name}</button>`).join('')}</div>
   ${hasRun?'<button class="resume" data-act="resumeRun">이어하기 · '+DIFFS[d.run.diff||0].name+'</button>':''}
   <button class="go" data-act="start">${hasRun?'새로 시작':'게임 시작'}</button>
   <div class="mn-tip">첫 클릭은 항상 안전! 길게 누르면 깃발 · 숫자 탭으로 주변 열기</div>
  </div>`;
 }else if(state==='pause'){
  sheetEl.innerHTML=`<div class="mn-card">
   <small class="eyebrow">PAUSED</small><h3>잠시 쉬기</h3>
   <div class="mn-stats"><div><b>${DIFFS[run.diff].name}</b><small>난이도</small></div><div><b>${Math.floor(run.time)}초</b><small>경과 시간</small></div><div><b>${run.mines}개</b><small>총 지뢰</small></div></div>
   <button class="go" data-act="resume">계속하기</button>
   <div class="mn-row"><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button><button data-act="start">다시 시작</button><button data-act="title">메뉴</button></div>
  </div>`;
 }else if(state==='win'||state==='over'){
  const won=state==='win';
  sheetEl.innerHTML=`<div class="mn-card">
   <small class="eyebrow">${won?'SECTOR CLEARED!':'DETONATED'}</small><h2>${won?'지뢰 해체 완료!':'지뢰 폭발!'}</h2>
   <div class="mn-stats"><div><b>${Math.floor(run.time)}초</b><small>기록</small></div><div><b>${d.bestTime[run.diff]?d.bestTime[run.diff]+'초':'—'}</b><small>최고 기록</small></div><div><b>${d.wins[run.diff]||0}승</b><small>승리 수</small></div></div>
   <button class="go" data-act="start">다시 도전</button>
   <div class="mn-row"><button data-act="title">난이도 선택</button><button data-act="leave">목록</button></div>
  </div>`;
 }
 sheetEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.diff!=null){d.diff=+b.dataset.diff;save();renderSheet();return}
  const act=b.dataset.act;
  if(act==='leave')leave();
  else if(act==='mute'){d.mute=!d.mute;save();renderSheet()}
  else if(act==='start'){clearTimeout(pressTimer);pressInfo=null;ensureAudio();run=newRun(d.diff);state='play';d.run=null;save();resize();renderHud();sheetEl.hidden=true;last=performance.now()}
  else if(act==='resumeRun'){clearTimeout(pressTimer);pressInfo=null;ensureAudio();run=restoreRun(d.run);d.diff=run.diff;state='play';resize();renderHud();sheetEl.hidden=true;last=performance.now()}
  else if(act==='resume'){ensureAudio();state='play';sheetEl.hidden=true;last=performance.now()}
  else if(act==='title'){clearTimeout(pressTimer);pressInfo=null;persistRun();state='title';renderSheet()}
 };
}

function cellFromEvent(e){
 const rect=cv.getBoundingClientRect();
 const c=Math.floor((e.clientX-rect.left)/cs),r=Math.floor((e.clientY-rect.top)/cs);
 if(r<0||r>=run.rows||c<0||c>=run.cols)return null;
 return {r,c};
}
let lastPaint=-Infinity;
function frame(now){
 if(state==='closed')return;
 if(hiddenPause||!window.hanpanFrame(frame,now,state==='title'?'preview':state)){
  if(hiddenPause||state==='pause'||document.hidden)last=now;
  raf=requestAnimationFrame(frame);return
 }
 const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 // Keep the simulation clock running while the board is still.
 const moving=state!=='play'||!run||run.parts.length||run.shake||pressInfo||run.anim.some(t=>t>0);
 if(!hiddenPause)step(dt);
 if(moving||now-lastPaint>=95){draw();lastPaint=now}
 if(state!=='closed')raf=requestAnimationFrame(frame);
}
function onPause(){if(!el)return;hiddenPause=true;clearTimeout(pressTimer);pressInfo=null;persistRun();ac?.suspend?.().catch(()=>{});if(state==='play'){state='pause';renderSheet()}}
function onVis(){if(document.hidden)onPause();else if(el){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}
function onFocus(){if(el&&!document.hidden){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}

function open(){
 if(el)return;
 loadData();screen='mine';hiddenPause=false;run=d.run?restoreRun(d.run):newRun(d.diff);state='title';
 el=document.createElement('div');el.id='mine';
 el.innerHTML=`<div class="mn-hud"><button data-act="pause" aria-label="일시정지">❚❚</button><div class="mn-mid"><div class="mn-pill bomb"><small>남은 지뢰</small><b>10</b></div><div class="mn-pill tm"><small>시간</small><b>0s</b></div></div><button data-act="leave">목록</button></div>
  <div class="mn-stage"><canvas></canvas></div>
  <div class="mn-foot"><div class="mn-tools"><button data-mode="dig" class="on">⛏ 열기</button><button data-mode="flag" class="flag">🚩 깃발</button><button data-act="restart">↻ 새 판</button></div><div class="mn-hint">길게 눌러 깃발 · 열린 숫자 탭으로 주변 일괄 열기</div></div>
  <div class="mn-sheet"></div>`;
 document.body.append(el);
 cv=el.querySelector('canvas');ctx=cv.getContext('2d');
 hudEl=el.querySelector('.mn-hud');footEl=el.querySelector('.mn-foot');sheetEl=el.querySelector('.mn-sheet');
 hudEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act==='pause'&&state==='play'){clearTimeout(pressTimer);pressInfo=null;persistRun();state='pause';renderSheet()}
  else if(b.dataset.act==='leave'){persistRun();leave()}
 };
 footEl.onclick=e=>{
  const b=e.target.closest('button');if(!b||!run)return;
  if(b.dataset.mode==='dig'){run.flagMode=false;renderHud()}
  else if(b.dataset.mode==='flag'){run.flagMode=true;renderHud()}
  else if(b.dataset.act==='restart'){clearTimeout(pressTimer);pressInfo=null;ensureAudio();run=newRun(run.diff);state='play';d.run=null;save();resize();renderHud();sheetEl.hidden=true}
 };
 cv.oncontextmenu=e=>{
  e.preventDefault();
  const now=performance.now();
  if(state!=='play'||e.pointerType==='touch'||e.pointerType==='pen'||pressInfo?.long||now-lastTouchAt<1200||now-lastLongAt<1200)return;
  const pos=cellFromEvent(e);if(pos)tapCell(pos.r,pos.c,true);
 };
 cv.onpointerdown=e=>{
  if(state!=='play'||e.button===2)return;
  if(e.pointerType!=='mouse')lastTouchAt=performance.now();
  const pos=cellFromEvent(e);if(!pos)return;
  clearTimeout(pressTimer);
  const closed=!run.rev[idxOf(pos.r,pos.c)];
  pressInfo={...pos,x:e.clientX,y:e.clientY,start:performance.now(),long:false,closed,id:e.pointerId};
  try{cv.setPointerCapture(e.pointerId)}catch{}
  if(closed){
   pressTimer=setTimeout(()=>{
    if(!pressInfo||pressInfo.id!==e.pointerId||state!=='play')return;
    pressInfo.long=true;lastLongAt=performance.now();
    tapCell(pressInfo.r,pressInfo.c,true);
   },LONG_MS);
  }
 };
 cv.onpointermove=e=>{
  if(!pressInfo||e.pointerId!==pressInfo.id||pressInfo.long)return;
  if(Math.hypot(e.clientX-pressInfo.x,e.clientY-pressInfo.y)>Math.max(18,cs*.55)){clearTimeout(pressTimer);pressInfo=null}
 };
 cv.onpointerup=cv.onpointercancel=e=>{
  if(!pressInfo||e.pointerId!==pressInfo.id)return;
  clearTimeout(pressTimer);
  const info=pressInfo;pressInfo=null;
  if(e.type==='pointerup'&&!info.long)tapCell(info.r,info.c,false);
 };
 window.addEventListener('resize',resize);
 window.addEventListener('hanpanPause',onPause);
 window.addEventListener('focus',onFocus);
 document.addEventListener('visibilitychange',onVis);
 resize();renderHud();renderSheet();last=performance.now();raf=requestAnimationFrame(frame);
}
function leave(){
 if(state!=='over'&&state!=='win'&&run&&run.placed)persistRun();
 clearTimeout(pressTimer);pressInfo=null;cancelAnimationFrame(raf);window.removeEventListener('resize',resize);
 window.removeEventListener('hanpanPause',onPause);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onVis);
 ac?.suspend?.().catch(()=>{});el?.remove();el=cv=ctx=hudEl=footEl=sheetEl=run=null;state='closed';hiddenPause=false;home();
}
function back(){
 if(state==='title'){leave();return true}
 if(state==='play'){persistRun();state='pause';renderSheet();return true}
 if(state==='pause'){state='play';sheetEl.hidden=true;last=performance.now();return true}
 if(state==='over'||state==='win'){run=newRun(d.diff);state='title';renderSheet();return true}
 return false;
}
return {playing:()=>state==='play',open,back,card,best:()=>(read().wins||[]).reduce((a,b)=>a+(b||0),0)};
})();
