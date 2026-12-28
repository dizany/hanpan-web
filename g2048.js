const g2048=(()=>{
const KEY='hanpan.g2048.v1',SIZE=360,TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a;
const card=()=>collectionCard('g2048Open','별빛 2048','타일을 밀어 2048을 완성해 보세요','g2048.open()','<rect x="10" y="10" width="26" height="26" rx="6" fill="#3a86ff"/><rect x="44" y="10" width="26" height="26" rx="6" fill="#8b5cf6"/><rect x="10" y="44" width="26" height="26" rx="6" fill="#ff6b98"/><rect x="44" y="44" width="26" height="26" rx="6" fill="#ffd966"/>').replace('종목 선택','게임 시작');
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
const MODES=[{name:'4×4 클래식',n:4,rocks:false},{name:'5×5 와이드',n:5,rocks:false},{name:'4×4 장애물',n:4,rocks:true}];
const THEMES=[
 {name:'별빛 네온',bg:'#0e1330',frame:'#7eaaff55',cell:'#1a224d',rock:['#4a5068','#282d42'],
  pal:{2:['#2f4580','#1e2c59','#e8f4ff'],4:['#34689c','#1e4070','#e8f9ff'],8:['#26a2a8','#146878','#f2ffff'],16:['#6f52d6','#442b9c','#faf4ff'],32:['#b84be0','#7424a3','#fff2ff'],64:['#e84e8d','#9e215c','#fff4f8'],128:['#ff7f4d','#bd3e1d','#fff8ec'],256:['#ffa938','#c96712','#fffbe8'],512:['#ffd042','#cf8214','#2a1704'],1024:['#ffe26e','#e09a1a','#2c1702'],2048:['#fff49e','#f0a61c','#2e1502'],hi:['#8affef','#1db3a8','#052328']}},
 {name:'클래식 웜',bg:'#3a2d22',frame:'#d4b08c66',cell:'#524133',rock:['#7a6b5f','#4a3e36'],
  pal:{2:['#eee4da','#ded0c0','#4d4034'],4:['#ede0c8','#dfc8a2','#4d4034'],8:['#f2b179','#df8d4d','#fffaf2'],16:['#f59563','#dc6c3b','#fffaf2'],32:['#f67c5f','#d94f35','#fffaf2'],64:['#f65e3b','#c7361c','#fffaf2'],128:['#edcf72','#d6aa3b','#3d2904'],256:['#edcc61','#d1a028','#3d2904'],512:['#edc850','#c9941a','#3d2904'],1024:['#edc53f','#c28510','#fffef0'],2048:['#ffdf5e','#e0980c','#2e1702'],hi:['#4e3a7a','#291b4c','#fff4d6']}},
 {name:'보석 크리스탈',bg:'#0b1d28',frame:'#6cf0e855',cell:'#143140',rock:['#3d505c','#1f2d36'],
  pal:{2:['#285b70','#163b4d','#d8fbff'],4:['#247a8a','#125163','#e6fffd'],8:['#26a68d','#136b61','#eafffa'],16:['#38bd78','#1b8050','#eefff6'],32:['#3b8de0','#1e54a8','#edf6ff'],64:['#7b5ce6','#482ea3','#f5efff'],128:['#c44ce0','#8024a3','#fdf0ff'],256:['#eb5298','#a61e64','#fff0f7'],512:['#ff8f52','#bf4818','#fff6ee'],1024:['#ffd25e','#c48216','#2b1702'],2048:['#e6ffff','#4ad8e8','#042733'],hi:['#fff49e','#f0aa1e','#2b1502']}}
];

let d,el,cv,ctx,hudEl,footEl,sheetEl,padEl,padTimer=0,dpr=1,raf=0,last=0,state='closed',ac=null,run=null,hiddenPause=false,clock=0,dragStart=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};

function ensureAudio(){try{if(hub.sound()){ac??=new AudioContext();ac.resume?.().catch(()=>{})}}catch{}}
function sfx(f1,f2,len=.09,type='triangle',vol=.055){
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
function mergeSound(val){
 const lv=Math.max(1,Math.min(12,Math.round(Math.log2(val))));
 const hz=[220,261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880,1046.5][lv-1]||440;
 sfx(hz,hz*1.22,.12,'sine',.06);
 if(val>=128)sfx(hz*1.5,hz*1.5,.18,'triangle',.035);
}

function loadData(){
 const raw=read();
 d={best:[0,0,0],maxTile:[0,0,0],wins:0,mode:0,theme:0,mute:false,run:null,...raw};
 if(!Array.isArray(d.best)||d.best.length<3)d.best=[0,0,0];
 if(!Array.isArray(d.maxTile)||d.maxTile.length<3)d.maxTile=[0,0,0];
 d.mode=cl(d.mode|0,0,2);d.theme=cl(d.theme|0,0,2);
}

function emptyGrid(n){return Array.from({length:n},()=>Array(n).fill(null))}
function newRun(modeIdx){
 const m=MODES[modeIdx],n=m.n,grid=emptyGrid(n);
 const r={mode:modeIdx,n,grid,score:0,maxTile:0,moves:0,won:false,undoLeft:3,history:[],nextId:1,animT:1,parts:[],texts:[],shake:0};
 if(m.rocks){
  const pairs=[[[1,1],[2,2]],[[1,2],[2,1]]];
  for(const [rr,cc] of pairs[Math.floor(rnd(pairs.length))])grid[rr][cc]={id:r.nextId++,val:-1,r:rr,c:cc,fromR:rr,fromC:cc,merged:false,spawn:false};
 }
 spawnTile(r);spawnTile(r);
 return r;
}
function spawnTile(r){
 const empties=[];
 for(let rr=0;rr<r.n;rr++)for(let cc=0;cc<r.n;cc++)if(!r.grid[rr][cc])empties.push([rr,cc]);
 if(!empties.length)return false;
 const [rr,cc]=empties[Math.floor(rnd(empties.length))];
 const val=rnd()<.88?2:4;
 r.grid[rr][cc]={id:r.nextId++,val,r:rr,c:cc,fromR:rr,fromC:cc,merged:false,spawn:true};
 if(val>r.maxTile)r.maxTile=val;
 return true;
}
function cloneGridVals(grid){return grid.map(row=>row.map(t=>t?t.val:0))}
function restoreRun(savedRun){
 if(!savedRun||!Array.isArray(savedRun.vals))return newRun(d.mode);
 const n=savedRun.n||MODES[savedRun.mode||0].n;
 const r={mode:cl(savedRun.mode|0,0,2),n,grid:emptyGrid(n),score:savedRun.score||0,maxTile:savedRun.maxTile||0,moves:savedRun.moves||0,won:!!savedRun.won,undoLeft:savedRun.undoLeft??3,history:Array.isArray(savedRun.history)?savedRun.history.slice(-3):[],nextId:1,animT:1,parts:[],texts:[],shake:0};
 for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++){
  const v=savedRun.vals[rr]?.[cc]||0;
  if(v)r.grid[rr][cc]={id:r.nextId++,val:v,r:rr,c:cc,fromR:rr,fromC:cc,merged:false,spawn:false};
 }
 return r;
}
function persistRun(){
 if(!run||state==='over'){d.run=null;save();return}
 d.run={mode:run.mode,n:run.n,vals:cloneGridVals(run.grid),score:run.score,maxTile:run.maxTile,moves:run.moves,won:run.won,undoLeft:run.undoLeft,history:run.history.slice(-3)};
 save();
}

function canMove(r){
 const n=r.n,gr=r.grid;
 for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++){
  const t=gr[rr][cc];
  if(!t)return true;
  if(t.val<0)continue;
  if(cc+1<n&&gr[rr][cc+1]&&gr[rr][cc+1].val===t.val)return true;
  if(rr+1<n&&gr[rr+1][cc]&&gr[rr+1][cc].val===t.val)return true;
 }
 return false;
}

function addBurst(x,y,col,n=10,spd=135){
 for(let i=0;i<n;i++){
  if(run.parts.length>120)run.parts.shift();
  const a=rnd(TAU),v=(.35+rnd(.85))*spd;
  run.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,r:2.2+rnd(2.8),col,life:.45+rnd(.22),max:.67});
 }
}
function cellRect(n,rr,cc){
 const pad=12,gap=n===5?7:9,cs=(SIZE-pad*2-gap*(n-1))/n;
 return {x:pad+cc*(cs+gap),y:pad+rr*(cs+gap),s:cs,gap,pad};
}

function padPulse(dir){
 if(!padEl)return;
 clearTimeout(padTimer);
 padEl.querySelectorAll('.g2-pad-arrows span').forEach(s=>s.classList.toggle('on',+s.dataset.d===dir));
 padTimer=setTimeout(()=>padEl?.querySelectorAll('.g2-pad-arrows span.on').forEach(s=>s.classList.remove('on')),180);
}
function slide(dir){
 if(state!=='play'||!run)return;
 ensureAudio();padPulse(dir);
 const n=run.n,prevVals=cloneGridVals(run.grid),prevScore=run.score,prevMax=run.maxTile,prevMoves=run.moves;
 const next=emptyGrid(n);
 const dr=dir===2?-1:dir===3?1:0,dc=dir===0?-1:dir===1?1:0;
 let moved=false,gain=0,maxMerged=0,hit2048=false,merges=[];
 for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++){
  const t=run.grid[rr][cc];
  if(t&&t.val<0)next[rr][cc]={...t,fromR:rr,fromC:cc,merged:false,spawn:false};
 }
 const getLine=idx=>{
  const line=[];
  for(let k=0;k<n;k++){
   const rr=dr===0?idx:(dr>0?n-1-k:k);
   const cc=dc===0?idx:(dc>0?n-1-k:k);
   line.push([rr,cc]);
  }
  return line;
 };
 for(let idx=0;idx<n;idx++){
  const line=getLine(idx);
  let write=0,lastTile=null;
  for(let k=0;k<n;k++){
   const [rr,cc]=line[k];
   const t=run.grid[rr][cc];
   if(!t)continue;
   if(t.val<0){write=k+1;lastTile=null;continue}
   if(lastTile&&lastTile.val===t.val&&!lastTile.merged){
    const nv=lastTile.val*2;
    lastTile.val=nv;lastTile.merged=true;
    gain+=nv;if(nv>maxMerged)maxMerged=nv;
    moved=true;
    merges.push({r:lastTile.r,c:lastTile.c,val:nv,fromR:rr,fromC:cc});
    if(nv===2048&&!run.won)hit2048=true;
    if([512,1024,2048].includes(nv)&&run.undoLeft<3)run.undoLeft++;
   }else{
    const [tr,tc]=line[write];
    if(tr!==rr||tc!==cc)moved=true;
    const nt={id:t.id,val:t.val,r:tr,c:tc,fromR:rr,fromC:cc,merged:false,spawn:false};
    next[tr][tc]=nt;lastTile=nt;write++;
   }
  }
 }
 if(!moved){sfx(150,120,.05,'sine',.03);return}
 run.history.push({vals:prevVals,score:prevScore,maxTile:prevMax,moves:prevMoves});
 if(run.history.length>4)run.history.shift();
 run.grid=next;run.score+=gain;run.moves++;run.animT=0;
 if(maxMerged>run.maxTile)run.maxTile=maxMerged;
 if(run.score>d.best[run.mode])d.best[run.mode]=run.score;
 if(run.maxTile>d.maxTile[run.mode])d.maxTile[run.mode]=run.maxTile;
 if(gain>0){
  mergeSound(maxMerged);hub.buzz?.(maxMerged>=128?20:10);
  const th=THEMES[d.theme];
  for(const m of merges){
   const rc=cellRect(n,m.r,m.c),col=(th.pal[m.val]||th.pal.hi)[0];
   if(m.val>=64)addBurst(rc.x+rc.s/2,rc.y+rc.s/2,col,Math.min(18,6+Math.log2(m.val)),145);
   run.texts.push({x:rc.x+rc.s/2,y:rc.y+rc.s*.4,txt:'+'+m.val,col:m.val>=512?'#fff6b0':col,sz:m.val>=256?18:14,life:.65,max:.65});
  }
  if(maxMerged>=256)run.shake=.18;
 }else sfx(260,310,.05,'triangle',.03);
 spawnTile(run);
 typeof festival!=='undefined'&&festival.progress?.(16,run.maxTile);
 if(hit2048){
  run.won=true;d.wins=(d.wins||0)+1;save();
  addBurst(SIZE/2,SIZE/2,'#ffe470',36,230);
  sfx(523,1046,.35,'triangle',.08);hub.buzz?.([25,35,35]);
  state='win';renderHud();renderSheet();return;
 }
 if(!canMove(run)){
  d.run=null;save();
  sfx(240,80,.35,'sawtooth',.07);hub.buzz?.(40);
  state='over';renderHud();renderSheet();return;
 }
 persistRun();renderHud();
}

function undo(){
 if(state!=='play'||!run||run.undoLeft<=0||!run.history.length)return;
 ensureAudio();
 const prev=run.history.pop();
 run.undoLeft--;run.score=prev.score;run.maxTile=prev.maxTile;run.moves=prev.moves;run.animT=1;
 run.grid=emptyGrid(run.n);
 for(let rr=0;rr<run.n;rr++)for(let cc=0;cc<run.n;cc++){
  const v=prev.vals[rr][cc];
  if(v)run.grid[rr][cc]={id:run.nextId++,val:v,r:rr,c:cc,fromR:rr,fromC:cc,merged:false,spawn:false};
 }
 sfx(420,280,.08,'triangle',.045);hub.buzz?.(10);
 persistRun();renderHud();
}

function step(dt){
 clock+=dt;
 if(!run)return;
 if(run.animT<1)run.animT=Math.min(1,run.animT+dt/0.115);
 if(run.shake>0)run.shake=Math.max(0,run.shake-dt);
 for(let i=run.parts.length-1;i>=0;i--){
  const p=run.parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;p.life-=dt;
  if(p.life<=0)run.parts.splice(i,1);
 }
 for(let i=run.texts.length-1;i>=0;i--){
  const t=run.texts[i];t.y-=38*dt;t.life-=dt;
  if(t.life<=0)run.texts.splice(i,1);
 }
}

function drawTile(x,y,s,val,th,scale=1){
 ctx.save();
 const cx=x+s/2,cy=y+s/2;
 ctx.translate(cx,cy);ctx.scale(scale,scale);
 const hs=s/2,rad=Math.max(8,s*.16);
 if(val<0){
  const gr=ctx.createLinearGradient(0,-hs,0,hs);
  gr.addColorStop(0,th.rock[0]);gr.addColorStop(1,th.rock[1]);
  ctx.fillStyle=gr;ctx.strokeStyle='#ffffff2a';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.roundRect(-hs,-hs,s,s,rad);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffffff22';ctx.beginPath();ctx.moveTo(-hs*.4,-hs*.35);ctx.lineTo(hs*.1,-hs*.5);ctx.lineTo(hs*.45,0);ctx.lineTo(0,hs*.42);ctx.lineTo(-hs*.48,hs*.2);ctx.closePath();ctx.fill();
  ctx.restore();return;
 }
 const [c1,c2,fg]=th.pal[val]||th.pal.hi;
 if(val>=128){ctx.shadowColor=c1+'88';ctx.shadowBlur=val>=1024?18:11}
 const gr=ctx.createLinearGradient(-hs,-hs,hs,hs);
 gr.addColorStop(0,c1);gr.addColorStop(1,c2);
 ctx.fillStyle=gr;
 ctx.beginPath();ctx.roundRect(-hs,-hs,s,s,rad);ctx.fill();
 ctx.shadowBlur=0;
 ctx.fillStyle='rgba(255,255,255,.22)';
 ctx.beginPath();ctx.roundRect(-hs+3,-hs+3,s-6,s*.38,Math.max(5,rad-3));ctx.fill();
 ctx.strokeStyle=val>=512?'rgba(255,248,195,.75)':'rgba(255,255,255,.28)';ctx.lineWidth=val>=512?2:1.2;
 ctx.beginPath();ctx.roundRect(-hs+1,-hs+1,s-2,s-2,rad);ctx.stroke();
 const txt=String(val);
 const fs=s*(txt.length<=2?.46:txt.length===3?.37:txt.length===4?.29:.24);
 ctx.font='900 '+Math.round(fs)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle=fg;ctx.fillText(txt,0,1.5);
 ctx.restore();
}

function draw(){
 if(!cv||!run)return;
 const th=THEMES[d.theme]||THEMES[0],n=run.n;
 ctx.clearRect(0,0,SIZE,SIZE);
 ctx.save();
 if(run.shake>0)ctx.translate(Math.sin(clock*58)*run.shake*12,Math.cos(clock*50)*run.shake*8);
 ctx.fillStyle=th.bg;ctx.strokeStyle=th.frame;ctx.lineWidth=3;
 ctx.beginPath();ctx.roundRect(1.5,1.5,SIZE-3,SIZE-3,18);ctx.fill();ctx.stroke();
 for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++){
  const rc=cellRect(n,rr,cc);
  ctx.fillStyle=th.cell;
  ctx.beginPath();ctx.roundRect(rc.x,rc.y,rc.s,rc.s,Math.max(8,rc.s*.16));ctx.fill();
 }
 const t=1-Math.pow(1-run.animT,3);
 for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++){
  const tile=run.grid[rr][cc];if(!tile)continue;
  const to=cellRect(n,rr,cc),from=cellRect(n,tile.fromR,tile.fromC);
  const x=tile.spawn?to.x:from.x+(to.x-from.x)*t;
  const y=tile.spawn?to.y:from.y+(to.y-from.y)*t;
  const sc=tile.spawn?(.35+.65*t):tile.merged?(1+Math.sin(run.animT*Math.PI)*.22):1;
  drawTile(x,y,to.s,tile.val,th,sc);
 }
 for(const p of run.parts){
  ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.col;
  ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill();
 }
 ctx.globalAlpha=1;
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const tx of run.texts){
  ctx.globalAlpha=Math.max(0,tx.life/tx.max);
  ctx.font='900 '+tx.sz+'px system-ui';ctx.strokeStyle='#050816';ctx.lineWidth=3.5;ctx.strokeText(tx.txt,tx.x,tx.y);
  ctx.fillStyle=tx.col;ctx.fillText(tx.txt,tx.x,tx.y);
 }
 ctx.globalAlpha=1;ctx.restore();
}

function resize(){
 if(!el||!cv)return;
 const stage=el.querySelector('.g2-stage');
 const sw=(stage.clientWidth||innerWidth)-24,sh=(stage.clientHeight||innerHeight-180)-16;
 const sz=Math.floor(Math.max(220,Math.min(410,sw,sh)));
 if(padEl)padEl.hidden=(sh-sz)<58;
 dpr=window.hanpanDpr(2.5,devicePixelRatio||1);
 cv.style.width=sz+'px';cv.style.height=sz+'px';
 cv.width=Math.max(1,Math.round(sz*dpr));cv.height=Math.max(1,Math.round(sz*dpr));
 ctx.setTransform((sz*dpr)/SIZE,0,0,(sz*dpr)/SIZE,0,0);
}
function renderHud(){
 if(!hudEl||!run)return;
 hudEl.querySelector('.sNow b').textContent=run.score.toLocaleString();
 hudEl.querySelector('.sBest b').textContent=Math.max(run.score,d.best[run.mode]||0).toLocaleString();
 if(footEl){
  const ub=footEl.querySelector('[data-act="undo"]');
  if(ub){ub.querySelector('em').textContent=run.undoLeft;ub.disabled=run.undoLeft<=0||!run.history.length}
  const tb=footEl.querySelector('[data-act="theme"]');
  if(tb)tb.textContent='테마 · '+THEMES[d.theme].name;
 }
 if(el)el.className=d.theme?'t'+d.theme:'';
}
function renderSheet(){
 if(!sheetEl)return;
 if(state==='play'){sheetEl.hidden=true;return}
 sheetEl.hidden=false;
 if(state==='title'){
  const hasRun=!!d.run;
  const bestMax=Math.max(0,...d.maxTile);
  sheetEl.innerHTML=`<div class="g2-card">
   <div class="g2-nav"><button data-act="leave">목록</button><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button></div>
   <img class="g2-crest" src="g2048-icon.webp" alt="">
   <small class="eyebrow">STARLIGHT 2048</small><h2>별빛 2048</h2>
   <div class="g2-stats"><div><b>${Math.max(0,...d.best).toLocaleString()}</b><small>최고 점수</small></div><div><b>${bestMax||'-'}</b><small>최고 타일</small></div><div><b>${d.wins||0}회</b><small>2048 달성</small></div></div>
   <div class="g2-seg">${MODES.map((m,i)=>`<button data-mode="${i}" class="${d.mode===i?'on':''}">${m.name}</button>`).join('')}</div>
   <div class="g2-seg">${THEMES.map((t,i)=>`<button data-theme="${i}" class="${d.theme===i?'on':''}">${t.name}</button>`).join('')}</div>
   ${hasRun?'<button class="resume" data-act="resumeRun">이어하기 · '+MODES[d.run.mode||0].name+' · '+(d.run.score||0).toLocaleString()+'점</button>':''}
   <button class="go" data-act="start">${hasRun?'새로 시작':'게임 시작'}</button>
   <div class="g2-tip">밀거나 방향키로 같은 숫자를 합쳐 2048을 만드세요</div>
  </div>`;
 }else if(state==='pause'){
  sheetEl.innerHTML=`<div class="g2-card">
   <small class="eyebrow">PAUSED</small><h3>잠시 쉬기</h3>
   <div class="g2-stats"><div><b>${run.score.toLocaleString()}</b><small>점수</small></div><div><b>${run.maxTile}</b><small>최고 타일</small></div><div><b>${run.moves}</b><small>이동 수</small></div></div>
   <button class="go" data-act="resume">계속하기</button>
   <div class="g2-row"><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button><button data-act="start">다시 시작</button><button data-act="title">메뉴</button></div>
  </div>`;
 }else if(state==='win'){
  sheetEl.innerHTML=`<div class="g2-card">
   <small class="eyebrow">STARLIGHT MASTER!</small><h2>2048 완성!</h2>
   <div class="g2-stats"><div><b>${run.score.toLocaleString()}</b><small>점수</small></div><div><b>${run.moves}</b><small>이동 수</small></div><div><b>${run.undoLeft}</b><small>남은 되돌리기</small></div></div>
   <button class="go" data-act="resume">무한 도전 계속하기</button>
   <div class="g2-row"><button data-act="start">새 게임</button><button data-act="title">메뉴</button></div>
  </div>`;
 }else if(state==='over'){
  sheetEl.innerHTML=`<div class="g2-card">
   <small class="eyebrow">NO MORE MOVES</small><h2>게임 종료</h2>
   <div class="g2-stats"><div><b>${run.score.toLocaleString()}</b><small>점수</small></div><div><b>${run.maxTile}</b><small>최고 타일</small></div><div><b>${d.best[run.mode].toLocaleString()}</b><small>모드 최고</small></div></div>
   <button class="go" data-act="start">다시 도전</button>
   <div class="g2-row"><button data-act="title">메뉴</button><button data-act="leave">목록</button></div>
  </div>`;
 }
 sheetEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mode!=null){d.mode=+b.dataset.mode;save();renderSheet();return}
  if(b.dataset.theme!=null){d.theme=+b.dataset.theme;save();renderHud();renderSheet();return}
  const act=b.dataset.act;
  if(act==='leave')leave();
  else if(act==='mute'){d.mute=!d.mute;save();renderSheet()}
  else if(act==='start'){ensureAudio();run=newRun(d.mode);state='play';persistRun();resize();renderHud();sheetEl.hidden=true;last=performance.now()}
  else if(act==='resumeRun'){ensureAudio();run=restoreRun(d.run);d.mode=run.mode;state='play';resize();renderHud();sheetEl.hidden=true;last=performance.now()}
  else if(act==='resume'){ensureAudio();state='play';sheetEl.hidden=true;last=performance.now()}
  else if(act==='title'){persistRun();state='title';renderSheet()}
 };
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
 const moving=state!=='play'||!run||run.parts.length||run.shake||run.animT<1||run.texts.length;
 if(!hiddenPause)step(dt);
 if(moving||now-lastPaint>=95){draw();lastPaint=now}
 if(state!=='closed')raf=requestAnimationFrame(frame);
}
function onKey(e){
 if(state!=='play')return;
 const map={ArrowLeft:0,KeyA:0,ArrowRight:1,KeyD:1,ArrowUp:2,KeyW:2,ArrowDown:3,KeyS:3};
 if(map[e.code]!=null){e.preventDefault();slide(map[e.code])}
 else if(e.code==='KeyZ'){e.preventDefault();undo()}
}
function onPause(){if(!el)return;hiddenPause=true;dragStart=null;persistRun();ac?.suspend?.().catch(()=>{});if(state==='play'){state='pause';renderSheet()}}
function onVis(){if(document.hidden)onPause();else if(el){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}
function onFocus(){if(el&&!document.hidden){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}

function open(){
 if(el)return;
 loadData();screen='g2048';hiddenPause=false;dragStart=null;run=d.run?restoreRun(d.run):newRun(d.mode);state='title';
 el=document.createElement('div');el.id='g2048';
 el.innerHTML=`<div class="g2-hud"><button data-act="pause" aria-label="일시정지">❚❚</button><div class="g2-scores"><div class="g2-box sNow"><small>점수</small><b>0</b></div><div class="g2-box sBest"><small>최고</small><b>0</b></div></div><button data-act="leave">목록</button></div>
  <div class="g2-stage"><canvas></canvas><div class="g2-pad" aria-label="터치 조작 영역"><div class="g2-pad-arrows" aria-hidden="true"><span data-d="2">▲</span><div class="g2-pad-mid"><span data-d="0">◀</span><i>스와이프 조작</i><span data-d="1">▶</span></div><span data-d="3">▼</span></div></div></div>
  <div class="g2-foot"><div class="g2-actions"><button data-act="undo">↶ 되돌리기 <em>3</em></button><button data-act="theme">테마</button><button data-act="restart">새 게임</button></div><div class="g2-hint">보드나 아래 빈 공간을 밀거나 방향키로 타일을 합치세요</div></div>
  <div class="g2-sheet"></div>`;
 document.body.append(el);
 cv=el.querySelector('canvas');ctx=cv.getContext('2d');
 hudEl=el.querySelector('.g2-hud');footEl=el.querySelector('.g2-foot');sheetEl=el.querySelector('.g2-sheet');padEl=el.querySelector('.g2-pad');
 hudEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act==='pause'&&state==='play'){persistRun();state='pause';renderSheet()}
  else if(b.dataset.act==='leave'){persistRun();leave()}
 };
 footEl.onclick=e=>{
  const b=e.target.closest('button');if(!b||state!=='play')return;
  const act=b.dataset.act;
  if(act==='undo')undo();
  else if(act==='theme'){d.theme=(d.theme+1)%THEMES.length;save();renderHud()}
  else if(act==='restart'){ensureAudio();run=newRun(run.mode);persistRun();renderHud()}
 };
 el.onpointerdown=e=>{
  if(state!=='play'||e.target.closest('button,.g2-sheet'))return;
  dragStart={x:e.clientX,y:e.clientY,id:e.pointerId,done:false};
  try{el.setPointerCapture(e.pointerId)}catch{}
 };
 el.onpointermove=e=>{
  if(!dragStart||dragStart.done||e.pointerId!==dragStart.id)return;
  const dx=e.clientX-dragStart.x,dy=e.clientY-dragStart.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<38)return;
  dragStart.done=true;
  slide(Math.abs(dx)>Math.abs(dy)?(dx>0?1:0):(dy>0?3:2));
 };
 el.onpointerup=el.onpointercancel=e=>{
  if(!dragStart||e.pointerId!==dragStart.id)return;
  const st=dragStart;dragStart=null;
  if(e.type!=='pointerup'||st.done)return;
  const dx=e.clientX-st.x,dy=e.clientY-st.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;
  slide(Math.abs(dx)>Math.abs(dy)?(dx>0?1:0):(dy>0?3:2));
 };
 window.addEventListener('resize',resize);
 window.addEventListener('keydown',onKey);
 window.addEventListener('hanpanPause',onPause);
 window.addEventListener('focus',onFocus);
 document.addEventListener('visibilitychange',onVis);
 resize();renderHud();renderSheet();last=performance.now();raf=requestAnimationFrame(frame);
}
function leave(){
 if(state!=='over'&&run)persistRun();
 clearTimeout(padTimer);dragStart=null;cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('keydown',onKey);
 window.removeEventListener('hanpanPause',onPause);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onVis);
 ac?.suspend?.().catch(()=>{});el?.remove();el=cv=ctx=hudEl=footEl=sheetEl=padEl=run=null;state='closed';hiddenPause=false;home();
}
function back(){
 if(state==='title'){leave();return true}
 if(state==='play'){persistRun();state='pause';renderSheet();return true}
 if(state==='pause'||state==='win'){state='play';sheetEl.hidden=true;last=performance.now();return true}
 if(state==='over'){run=newRun(d.mode);state='title';renderSheet();return true}
 return false;
}
return {playing:()=>state==='play',open,back,card,best:()=>Math.max(0,...(read().best||[0])),maxTile:()=>Math.max(0,...(read().maxTile||[0]))};
})();
