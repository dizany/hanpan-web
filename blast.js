const blast=(()=>{
const KEY='hanpan.blast1',LW=360,LH=500,N=8,OX=4,OY=10,CELL=44,TRAY_Y=378,SLOT_W=116,TAU=Math.PI*2;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a;
const card=()=>collectionCard('blastOpen','블록 블라스트','블록을 자유롭게 배치해 줄을 터뜨려요','blast.open()','<rect x="8" y="8" width="20" height="20" rx="4" fill="#53dee3"/><rect x="30" y="8" width="20" height="20" rx="4" fill="#ffc95a"/><rect x="52" y="8" width="20" height="20" rx="4" fill="#c09aff"/><rect x="8" y="30" width="20" height="20" rx="4" fill="#ff9262"/><rect x="30" y="30" width="20" height="20" rx="4" fill="#f8739c"/><rect x="30" y="52" width="20" height="20" rx="4" fill="#7adc8b"/>').replace('종목 선택','게임 시작');
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
const COLS=['#53dee3','#ffc95a','#c09aff','#7c9bff','#ff9262','#f8739c','#7adc8b'];
const SHAPES=[
 [[0,0]],
 [[0,0],[0,1]],[[0,0],[1,0]],
 [[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],
 [[0,0],[0,1],[1,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[1,1]],[[0,1],[1,0],[1,1]],
 [[0,0],[0,1],[1,0],[1,1]],
 [[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[3,0]],
 [[0,0],[0,1],[0,2],[1,1]],[[0,1],[1,0],[1,1],[1,2]],
 [[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,0]],
 [[0,0],[0,1],[1,1],[1,2]],[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],
 [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]]
];

let d,el,cv,ctx,hudEl,sheetEl,scale=1,dpr=1,raf=0,last=0,state='closed',ac=null,run=null,hiddenPause=false,clock=0;
let drag=null,selSlot=-1,hoverPos=null;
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

function loadData(){
 const raw=read();
 d={best:0,timedBest:0,bestCombo:0,totalLines:0,mode:0,mute:false,run:null,...raw};
 d.mode=d.mode===1?1:0;
}
function shapeSize(cells){
 let mr=0,mc=0;
 for(const [r,c] of cells){if(r>mr)mr=r;if(c>mc)mc=c}
 return {rows:mr+1,cols:mc+1};
}
function makePiece(idx){
 const cells=SHAPES[idx!=null?idx:Math.floor(rnd(SHAPES.length))];
 const col=Math.floor(rnd(COLS.length))+1;
 return {cells,col};
}
function canPlace(board,p,gr,gc){
 if(!p)return false;
 for(const [dr,dc] of p.cells){
  const r=gr+dr,c=gc+dc;
  if(r<0||r>=N||c<0||c>=N||board[r][c])return false;
 }
 return true;
}
function canPieceFitAnywhere(board,p){
 if(!p)return false;
 for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(canPlace(board,p,r,c))return true;
 return false;
}
function dealTray(board){
 let tray=[];
 for(let roll=0;roll<16;roll++){
  tray=[makePiece(),makePiece(),makePiece()];
  if(tray.some(p=>canPieceFitAnywhere(board,p)))return tray;
 }
 // Fallback: force at least one small fitting shape
 const small=[0,1,2,5,6,9];
 for(const idx of small){
  const p=makePiece(idx);
  if(canPieceFitAnywhere(board,p)){tray[0]=p;return tray}
 }
 return tray;
}
function emptyBoard(){return Array.from({length:N},()=>Array(N).fill(0))}
function newRun(modeIdx){
 const board=emptyBoard();
 return {mode:modeIdx,board,tray:dealTray(board),score:0,lines:0,combo:0,comboGrace:0,timeLeft:90,parts:[],beams:[],texts:[],shake:0};
}
function persistRun(){
 if(!run||run.mode===1||state==='over'){if(run?.mode!==1)d.run=null;save();return}
 d.run={mode:0,board:run.board.map(r=>r.slice()),tray:run.tray.map(p=>p?{cells:p.cells,col:p.col}:null),score:run.score,lines:run.lines,combo:run.combo,comboGrace:run.comboGrace};
 save();
}
function restoreRun(sv){
 if(!sv||!Array.isArray(sv.board)||sv.board.length!==N)return newRun(0);
 return {mode:0,board:sv.board.map(r=>r.slice()),tray:Array.isArray(sv.tray)&&sv.tray.length===3?sv.tray:[null,null,null],score:sv.score||0,lines:sv.lines||0,combo:sv.combo||0,comboGrace:sv.comboGrace||0,timeLeft:90,parts:[],beams:[],texts:[],shake:0};
}
function willClearLines(board,p,gr,gc){
 const tmp=board.map(r=>r.slice());
 for(const [dr,dc] of p.cells)tmp[gr+dr][gc+dc]=p.col;
 const rows=[],cols=[];
 for(let r=0;r<N;r++)if(tmp[r].every(Boolean))rows.push(r);
 for(let c=0;c<N;c++){let ok=true;for(let r=0;r<N;r++)if(!tmp[r][c]){ok=false;break}if(ok)cols.push(c)}
 return {rows,cols};
}
function burstCell(r,c,col){
 const cx=OX+c*CELL+CELL/2,cy=OY+r*CELL+CELL/2;
 for(let i=0;i<4;i++){
  if(run.parts.length>150)run.parts.shift();
  const a=rnd(TAU),v=45+rnd(140);
  run.parts.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-35,r:2.2+rnd(3),col,life:.45+rnd(.22),max:.67});
 }
}
function tryPlace(slotIdx,gr,gc){
 const p=run.tray[slotIdx];
 if(!p||!canPlace(run.board,p,gr,gc))return false;
 for(const [dr,dc] of p.cells)run.board[gr+dr][gc+dc]=p.col;
 run.tray[slotIdx]=null;
 run.score+=p.cells.length*4;
 const fullRows=[],fullCols=[];
 for(let r=0;r<N;r++)if(run.board[r].every(Boolean))fullRows.push(r);
 for(let c=0;c<N;c++){let ok=true;for(let r=0;r<N;r++)if(!run.board[r][c]){ok=false;break}if(ok)fullCols.push(c)}
 const cleared=fullRows.length+fullCols.length;
 if(cleared>0){
  run.combo++;run.comboGrace=3;
  if(run.combo>d.bestCombo)d.bestCombo=run.combo;
  run.lines+=cleared;d.totalLines=(d.totalLines||0)+cleared;
  const toClear=new Set();
  for(const r of fullRows){
   run.beams.push({row:r,col:-1,life:.26,max:.26});
   for(let c=0;c<N;c++)toClear.add(r+','+c);
  }
  for(const c of fullCols){
   run.beams.push({row:-1,col:c,life:.26,max:.26});
   for(let r=0;r<N;r++)toClear.add(r+','+c);
  }
  for(const k of toClear){
   const [r,c]=k.split(',').map(Number);
   burstCell(r,c,COLS[(run.board[r][c]||1)-1]);
   run.board[r][c]=0;
  }
  const allClear=run.board.every(r=>r.every(v=>!v));
  const base=cleared===1?60:cleared===2?150:cleared===3?270:cleared*120;
  const gain=base*run.combo+(allClear?300:0);
  run.score+=gain;
  if(run.mode===1&&cleared>=2)run.timeLeft=Math.min(120,run.timeLeft+3);
  run.shake=Math.min(.28,.1+cleared*.05);
  const msg=(allClear?'ALL CLEAR! ':cleared>=2?cleared+'줄 동시! ':'')+(run.combo>1?run.combo+'콤보 ':'')+'+'+gain;
  run.texts.push({x:LW/2,y:OY+CELL*4,txt:msg,col:allClear?'#ffe866':cleared>=2?'#7effd8':'#fff4b8',sz:allClear?22:cleared>=2?19:16,life:.95,max:.95});
  const hz=320+Math.min(8,run.combo)*55;
  sfx(hz,hz*1.35,.14,'triangle',.065);hub.buzz?.(cleared>=2?28:15);
 }else{
  if(run.comboGrace>0){run.comboGrace--;if(run.comboGrace===0)run.combo=0}
  sfx(220,160,.05,'sine',.038);hub.buzz?.(8);
 }
 if(run.tray.every(x=>!x))run.tray=dealTray(run.board);
 const keyBest=run.mode===1?'timedBest':'best';
 if(run.score>(d[keyBest]||0))d[keyBest]=run.score;
 typeof festival!=='undefined'&&festival.progress?.(17,run.score);
 selSlot=-1;hoverPos=null;
 if(!run.tray.some(x=>canPieceFitAnywhere(run.board,x))){
  if(run.mode===0)d.run=null;
  save();sfx(210,75,.36,'sawtooth',.07);hub.buzz?.(45);
  state='over';renderHud();renderSheet();return true;
 }
 persistRun();renderHud();return true;
}

function step(dt){
 clock+=dt;
 if(!run||state!=='play')return;
 if(run.mode===1){
  const seconds=Math.ceil(run.timeLeft);
  run.timeLeft=Math.max(0,run.timeLeft-dt);
  if(run.timeLeft===0){
   if(run.score>(d.timedBest||0))d.timedBest=run.score;
   save();sfx(220,85,.35,'sawtooth',.07);hub.buzz?.(40);
   state='over';renderHud();renderSheet();return;
  }
  if(seconds!==Math.ceil(run.timeLeft))renderHud();
 }
 if(run.shake>0)run.shake=Math.max(0,run.shake-dt);
 for(let i=run.parts.length-1;i>=0;i--){
  const p=run.parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=270*dt;p.life-=dt;
  if(p.life<=0)run.parts.splice(i,1);
 }
 for(let i=run.beams.length-1;i>=0;i--){run.beams[i].life-=dt;if(run.beams[i].life<=0)run.beams.splice(i,1)}
 for(let i=run.texts.length-1;i>=0;i--){run.texts[i].y-=34*dt;run.texts[i].life-=dt;if(run.texts[i].life<=0)run.texts.splice(i,1)}
}

function drawGem(x,y,s,colIdx,alpha=1,highlight=false){
 const col=COLS[(colIdx||1)-1]||COLS[0];
 ctx.save();ctx.globalAlpha=alpha;
 const rad=Math.max(4,s*.19);
 ctx.fillStyle='#080d22';ctx.beginPath();ctx.roundRect(x+1,y+1,s-2,s-2,rad);ctx.fill();
 const gr=ctx.createLinearGradient(x,y,x+s,y+s);
 gr.addColorStop(0,'#ffffff');gr.addColorStop(.18,col);gr.addColorStop(.86,col);gr.addColorStop(1,'#141236');
 ctx.fillStyle=gr;ctx.beginPath();ctx.roundRect(x+2,y+2,s-4,s-4,Math.max(3,rad-1));ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.32)';ctx.beginPath();ctx.roundRect(x+4,y+4,s-8,s*.34,Math.max(2,rad-2));ctx.fill();
 ctx.fillStyle='#130e393f';ctx.beginPath();ctx.moveTo(x+3,y+s-4);ctx.lineTo(x+s*.28,y+s*.72);
 ctx.lineTo(x+s*.74,y+s*.72);ctx.lineTo(x+s-3,y+4);ctx.lineTo(x+s-3,y+s-4);ctx.closePath();ctx.fill();
 ctx.fillStyle='#ffffffa3';ctx.fillRect(x+s*.22,y+4,s*.44,1.5);
 ctx.strokeStyle=highlight?'#fff8b8':'rgba(255,255,255,.35)';ctx.lineWidth=highlight?2:1;
 ctx.beginPath();ctx.roundRect(x+2.5,y+2.5,s-5,s-5,Math.max(3,rad-1));ctx.stroke();
 ctx.restore();
}
function drawPieceCentered(p,cx,cy,cs,alpha=1){
 const {rows,cols}=shapeSize(p.cells);
 const x0=cx-(cols*cs)/2,y0=cy-(rows*cs)/2;
 for(const [r,c] of p.cells)drawGem(x0+c*cs,y0+r*cs,cs,p.col,alpha);
}
function draw(){
 if(!cv||!run)return;
 ctx.clearRect(0,0,LW,LH);
 ctx.save();
 if(run.shake>0)ctx.translate(Math.sin(clock*56)*run.shake*12,Math.cos(clock*48)*run.shake*9);
 // Board frame
 ctx.fillStyle='#0d1330';ctx.strokeStyle='#6fdfff55';ctx.lineWidth=2.5;
 ctx.beginPath();ctx.roundRect(OX-2,OY-2,N*CELL+4,N*CELL+4,12);ctx.fill();ctx.stroke();
 // Determine preview clears while dragging or hovering
 let previewClear={rows:[],cols:[]};
 const activeP=drag?run.tray[drag.slot]:(selSlot>=0?run.tray[selSlot]:null);
 if(activeP&&hoverPos&&canPlace(run.board,activeP,hoverPos.r,hoverPos.c)){
  previewClear=willClearLines(run.board,activeP,hoverPos.r,hoverPos.c);
 }
 // Cells
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){
  const x=OX+c*CELL,y=OY+r*CELL;
  ctx.fillStyle=(r+c)%2?'#141d42':'#11193a';
  ctx.beginPath();ctx.roundRect(x+1.5,y+1.5,CELL-3,CELL-3,6);ctx.fill();
  const v=run.board[r][c];
  const willClr=previewClear.rows.includes(r)||previewClear.cols.includes(c);
  if(v)drawGem(x,y,CELL,v,1,willClr);
  else if(willClr){
   ctx.fillStyle='rgba(255,224,104,.20)';ctx.strokeStyle='#ffe474';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.roundRect(x+2,y+2,CELL-4,CELL-4,6);ctx.fill();ctx.stroke();
  }
 }
 // Snapped ghost preview
 if(activeP&&hoverPos&&canPlace(run.board,activeP,hoverPos.r,hoverPos.c)){
  for(const [dr,dc] of activeP.cells){
   drawGem(OX+(hoverPos.c+dc)*CELL,OY+(hoverPos.r+dr)*CELL,CELL,activeP.col,.44,true);
  }
 }
 // Clear beams
 for(const b of run.beams){
  const a=Math.max(0,b.life/b.max);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.9;ctx.fillStyle='#fff6b8';
  if(b.row>=0)ctx.fillRect(OX,OY+b.row*CELL+3,N*CELL,CELL-6);
  if(b.col>=0)ctx.fillRect(OX+b.col*CELL+3,OY,CELL-6,N*CELL);
  ctx.restore();
 }
 // Tray background
 ctx.fillStyle='#0c122bd6';ctx.strokeStyle='#6fdfff33';ctx.lineWidth=1.5;
 ctx.beginPath();ctx.roundRect(4,TRAY_Y,LW-8,112,16);ctx.fill();ctx.stroke();
 for(let i=0;i<3;i++){
  const sx=6+i*SLOT_W+SLOT_W/2,sy=TRAY_Y+56;
  if(i===selSlot){
   ctx.strokeStyle='#ffe278';ctx.lineWidth=2;ctx.fillStyle='rgba(255,224,110,.1)';
   ctx.beginPath();ctx.roundRect(8+i*SLOT_W,TRAY_Y+6,SLOT_W-4,100,12);ctx.fill();ctx.stroke();
  }
  const p=run.tray[i];
  if(!p||(drag&&drag.slot===i))continue;
  const {rows,cols}=shapeSize(p.cells);
  const cs=Math.min(25,82/Math.max(rows,cols));
  drawPieceCentered(p,sx,sy,cs,canPieceFitAnywhere(run.board,p)?1:.35);
 }
 // Dragged floating piece
 if(drag&&run.tray[drag.slot]){
  drawPieceCentered(run.tray[drag.slot],drag.x,drag.y,CELL*.95,.92);
 }
 // Particles & popups
 for(const p of run.parts){
  ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.col;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.life*9);
  ctx.fillRect(-p.r,-p.r,2*p.r,2*p.r);ctx.fillStyle='#fff9';ctx.fillRect(-p.r,-p.r,2*p.r,1);ctx.restore();
 }
 ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
 for(const tx of run.texts){
  ctx.globalAlpha=Math.max(0,tx.life/tx.max);
  ctx.font='900 '+tx.sz+'px system-ui';ctx.strokeStyle='#050816';ctx.lineWidth=4;ctx.strokeText(tx.txt,tx.x,tx.y);
  ctx.fillStyle=tx.col;ctx.fillText(tx.txt,tx.x,tx.y);
 }
 ctx.globalAlpha=1;ctx.restore();
}

function toLogical(e){
 const r=cv.getBoundingClientRect();
 return {x:(e.clientX-r.left)/Math.max(.1,scale),y:(e.clientY-r.top)/Math.max(.1,scale)};
}
function snapFromCenter(p,cx,cy){
 const {rows,cols}=shapeSize(p.cells);
 const gx=Math.round((cx-OX-(cols*CELL)/2)/CELL);
 const gy=Math.round((cy-OY-(rows*CELL)/2)/CELL);
 if(gx<-1||gx>N||gy<-1||gy>N)return null;
 return canPlace(run.board,p,gy,gx)?{r:gy,c:gx}:null;
}
function resize(){
 if(!el||!cv)return;
 const stage=el.querySelector('.bl-stage');
 const sw=Math.max(200,(stage.clientWidth||innerWidth)-12),sh=Math.max(280,(stage.clientHeight||innerHeight-100)-12);
 scale=Math.min(sw/LW,sh/LH);dpr=window.hanpanDpr(2.5,devicePixelRatio||1);
 const cw=Math.round(LW*scale),ch=Math.round(LH*scale);
 cv.style.width=cw+'px';cv.style.height=ch+'px';
 cv.width=Math.max(1,Math.round(cw*dpr));cv.height=Math.max(1,Math.round(ch*dpr));
 ctx.setTransform(scale*dpr,0,0,scale*dpr,0,0);
}
function renderHud(){
 if(!hudEl||!run)return;
 hudEl.querySelector('.bl-s b').textContent=run.score.toLocaleString();
 hudEl.querySelector('.bl-b b').textContent=Math.max(run.score,run.mode===1?d.timedBest:d.best).toLocaleString();
 const tm=hudEl.querySelector('.bl-pill.tm');
 if(tm){tm.hidden=run.mode!==1;if(run.mode===1)tm.querySelector('b').textContent=Math.ceil(run.timeLeft)+'s'}
}
function renderSheet(){
 if(!sheetEl)return;
 if(state==='play'){sheetEl.hidden=true;return}
 sheetEl.hidden=false;
 if(state==='title'){
  const hasRun=!!d.run;
  sheetEl.innerHTML=`<div class="bl-card">
   <div class="bl-nav"><button data-act="leave">목록</button><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button></div>
   <img class="bl-crest" src="blast-icon.webp" alt="">
   <small class="eyebrow">BLOCK BLAST</small><h2>블록 블라스트</h2>
   <div class="bl-stats"><div><b>${(d.best||0).toLocaleString()}</b><small>클래식 최고</small></div><div><b>${(d.timedBest||0).toLocaleString()}</b><small>90초 최고</small></div><div><b>${d.bestCombo||0}</b><small>최고 콤보</small></div></div>
   <div class="bl-seg"><button data-mode="0" class="${d.mode===0?'on':''}">클래식 무한</button><button data-mode="1" class="${d.mode===1?'on':''}">90초 타임어택</button></div>
   ${hasRun?'<button class="resume" data-act="resumeRun">이어하기 · '+(d.run.score||0).toLocaleString()+'점</button>':''}
   <button class="go" data-act="start">${hasRun?'새로 시작':'게임 시작'}</button>
   <div class="bl-tip">아래 블록을 끌어다 놓거나 탭 후 빈 칸에 놓으세요 · 가로·세로 동시 삭제!</div>
  </div>`;
 }else if(state==='pause'){
  sheetEl.innerHTML=`<div class="bl-card">
   <small class="eyebrow">PAUSED</small><h3>잠시 쉬기</h3>
   <div class="bl-stats"><div><b>${run.score.toLocaleString()}</b><small>점수</small></div><div><b>${run.lines}</b><small>지운 줄</small></div><div><b>${run.combo}</b><small>콤보</small></div></div>
   <button class="go" data-act="resume">계속하기</button>
   <div class="bl-row"><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button><button data-act="start">다시 시작</button><button data-act="title">메뉴</button></div>
  </div>`;
 }else if(state==='over'){
  const hi=run.mode===1?d.timedBest:d.best;
  sheetEl.innerHTML=`<div class="bl-card">
   <small class="eyebrow">${run.mode===1?'TIME UP':'NO SPACE LEFT'}</small><h2>게임 종료</h2>
   <div class="bl-stats"><div><b>${run.score.toLocaleString()}</b><small>점수</small></div><div><b>${hi.toLocaleString()}</b><small>최고</small></div><div><b>${run.lines}</b><small>지운 줄</small></div></div>
   <button class="go" data-act="start">다시 도전</button>
   <div class="bl-row"><button data-act="title">메뉴</button><button data-act="leave">목록</button></div>
  </div>`;
 }
 sheetEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.mode!=null){d.mode=+b.dataset.mode;save();renderSheet();return}
  const act=b.dataset.act;
  if(act==='leave')leave();
  else if(act==='mute'){d.mute=!d.mute;save();renderSheet()}
  else if(act==='start'){ensureAudio();run=newRun(d.mode);selSlot=-1;drag=null;hoverPos=null;state='play';persistRun();resize();renderHud();sheetEl.hidden=true;last=performance.now()}
  else if(act==='resumeRun'){ensureAudio();run=restoreRun(d.run);d.mode=0;selSlot=-1;drag=null;hoverPos=null;state='play';resize();renderHud();sheetEl.hidden=true;last=performance.now()}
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
 const moving=state!=='play'||!run||run.parts.length||run.shake||drag||hoverPos||run.beams.length||run.texts.length;
 if(!hiddenPause)step(dt);
 if(moving||now-lastPaint>=95){draw();lastPaint=now}
 if(state!=='closed')raf=requestAnimationFrame(frame);
}
function onPause(){if(!el)return;hiddenPause=true;drag=null;persistRun();ac?.suspend?.().catch(()=>{});if(state==='play'){state='pause';renderSheet()}}
function onVis(){if(document.hidden)onPause();else if(el){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}
function onFocus(){if(el&&!document.hidden){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}

function open(){
 if(el)return;
 loadData();screen='blast';hiddenPause=false;drag=null;selSlot=-1;hoverPos=null;run=d.run?restoreRun(d.run):newRun(d.mode);state='title';
 el=document.createElement('div');el.id='blast';
 el.innerHTML=`<div class="bl-hud"><button data-act="pause" aria-label="일시정지">❚❚</button><div class="bl-mid"><div class="bl-pill bl-s"><small>점수</small><b>0</b></div><div class="bl-pill bl-b"><small>최고</small><b>0</b></div><div class="bl-pill tm" hidden><small>남은 시간</small><b>90s</b></div></div><button data-act="leave">목록</button></div>
  <div class="bl-stage"><canvas></canvas></div>
  <div class="bl-sheet"></div>`;
 document.body.append(el);
 cv=el.querySelector('canvas');ctx=cv.getContext('2d');
 hudEl=el.querySelector('.bl-hud');sheetEl=el.querySelector('.bl-sheet');
 hudEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act==='pause'&&state==='play'){drag=null;persistRun();state='pause';renderSheet()}
  else if(b.dataset.act==='leave'){persistRun();leave()}
 };
 cv.onpointerdown=e=>{
  if(state!=='play'||!run)return;
  ensureAudio();
  const pt=toLogical(e);
  if(pt.y>=TRAY_Y-6){
   const slot=cl(Math.floor((pt.x-6)/SLOT_W),0,2);
   if(run.tray[slot]){
    const lift=e.pointerType==='touch'?58:14;
    drag={slot,id:e.pointerId,x:pt.x,y:pt.y-lift,sx:pt.x,sy:pt.y,lift,moved:false};
    selSlot=slot;hoverPos=snapFromCenter(run.tray[slot],drag.x,drag.y);
    try{cv.setPointerCapture(e.pointerId)}catch{}
   }
  }else if(selSlot>=0&&run.tray[selSlot]&&pt.y>=OY&&pt.y<=OY+N*CELL){
   const snap=snapFromCenter(run.tray[selSlot],pt.x,pt.y);
   if(snap)tryPlace(selSlot,snap.r,snap.c);
  }
 };
 cv.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const pt=toLogical(e);
  if(Math.hypot(pt.x-drag.sx,pt.y-drag.sy)>6)drag.moved=true;
  drag.x=pt.x;drag.y=pt.y-drag.lift;
  hoverPos=snapFromCenter(run.tray[drag.slot],drag.x,drag.y);
 };
 cv.onpointerup=cv.onpointercancel=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dr=drag;drag=null;
  if(e.type==='pointerup'&&dr.moved&&hoverPos){
   tryPlace(dr.slot,hoverPos.r,hoverPos.c);
  }else if(e.type==='pointerup'&&!dr.moved){
   selSlot=dr.slot;hoverPos=null;
  }else{hoverPos=null}
 };
 window.addEventListener('resize',resize);
 window.addEventListener('hanpanPause',onPause);
 window.addEventListener('focus',onFocus);
 document.addEventListener('visibilitychange',onVis);
 resize();renderHud();renderSheet();last=performance.now();raf=requestAnimationFrame(frame);
}
function leave(){
 if(state!=='over'&&run&&run.mode===0)persistRun();
 cancelAnimationFrame(raf);window.removeEventListener('resize',resize);
 window.removeEventListener('hanpanPause',onPause);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onVis);
 ac?.suspend?.().catch(()=>{});el?.remove();el=cv=ctx=hudEl=sheetEl=run=null;drag=null;state='closed';hiddenPause=false;home();
}
function back(){
 if(state==='title'){leave();return true}
 if(state==='play'){drag=null;persistRun();state='pause';renderSheet();return true}
 if(state==='pause'){state='play';sheetEl.hidden=true;last=performance.now();return true}
 if(state==='over'){run=newRun(d.mode);state='title';renderSheet();return true}
 return false;
}
return {playing:()=>state==='play',open,back,card,best:()=>Math.max(read().best||0,read().timedBest||0)};
})();
