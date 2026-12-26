const bubble=(()=>{
const KEY='hanpan.bubble1',LW=360,LH=540,R=17.5,DX=35,DY=30.3,LEFT=5,TOP=22,DANGER_Y=430,SHOOT_X=180,SHOOT_Y=486,TAU=Math.PI*2;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a;
const COLS=['#4ef2ff','#ff6488','#ffd859','#5ef2a8','#c67dff','#ff9a4c'];
const card=()=>collectionCard('bubbleOpen','별빛 버블','반사 조준과 폭탄 버블로 별빛 구슬을 터뜨려요','bubble.open()','<circle cx="28" cy="28" r="13" fill="#4ef2ff"/><circle cx="52" cy="28" r="13" fill="#ff6488"/><circle cx="40" cy="48" r="13" fill="#ffd859"/>').replace('종목 선택','게임 시작');
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};

let d,el,cv,ctx,hudEl,sheetEl,scale=1,dpr=1,raf=0,last=0,state='closed',ac=null,run=null,hiddenPause=false,clock=0,aiming=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
function ensureAudio(){try{if(hub.sound()){ac??=new AudioContext();ac.resume?.().catch(()=>{})}}catch{}}
function sfx(f1,f2,len=.09,type='sine',vol=.05){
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
function loadData(){const raw=read();d={best:0,bestStage:1,mute:false,...raw}}
const isOdd=(r,parity)=>((r+parity)&1)===1;
const colsInRow=(r,parity)=>isOdd(r,parity)?9:10;
const cellXY=(r,c,parity)=>({x:LEFT+R+c*DX+(isOdd(r,parity)?DX/2:0),y:TOP+R+r*DY});
function activeColors(r){
 const set=new Set();
 for(const b of r.grid)if(b)for(const x of b)if(x>=0)set.add(x);
 return set.size?[...set]:Array.from({length:Math.min(6,4+(r.stage-1)%3)},(_,i)=>i);
}
function randomColor(r){
 const pool=activeColors(r);
 return pool[Math.floor(rnd(pool.length))];
}
function buildStage(stageIdx,score=0){
 const maxCol=Math.min(6,4+Math.floor((stageIdx-1)/2));
 const rows=Math.min(7,4+Math.floor((stageIdx+1)/2));
 const grid=[];
 for(let r=0;r<14;r++){
  const cols=colsInRow(r,0);
  const row=Array(cols).fill(-1);
  if(r<rows){
   for(let c=0;c<cols;c++){
    const pat=(stageIdx%3===2)&&(r===rows-1)&&(c===0||c===cols-1);
    if(!pat)row[c]=Math.floor(((c+r*2+stageIdx)%maxCol+rnd(maxCol))%maxCol);
   }
  }
  grid.push(row);
 }
 const rObj={stage:stageIdx,score,grid,parity:0,cur:{col:0,sp:''},next:{col:1,sp:''},aim:-Math.PI/2,shot:null,shotsToDrop:Math.max(4,7-Math.floor(stageIdx/2)),comboCharge:0,combo:0,falling:[],parts:[],texts:[],shake:0,stars:Array.from({length:36},()=>({x:rnd(LW),y:rnd(LH),s:.7+rnd(1.4),p:rnd(TAU)}))};
 rObj.cur.col=randomColor(rObj);rObj.next.col=randomColor(rObj);
 return rObj;
}
function neighbors(r,c,parity){
 const odd=isOdd(r,parity);
 const deltas=odd?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]];
 const out=[];
 for(const [dr,dc] of deltas){
  const nr=r+dr,nc=c+dc;
  if(nr>=0&&nr<run.grid.length&&nc>=0&&nc<colsInRow(nr,parity))out.push([nr,nc]);
 }
 return out;
}
function burst(x,y,col,n=8,spd=140){
 for(let i=0;i<n;i++){
  if(run.parts.length>140)run.parts.shift();
  const a=rnd(TAU),v=(.35+rnd(.85))*spd;
  run.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,r:2.2+rnd(3.2),col,life:.42+rnd(.25),max:.67});
 }
}
function traceAim(ang){
 let x=SHOOT_X,y=SHOOT_Y,vx=Math.cos(ang),vy=Math.sin(ang);
 const pts=[[x,y]],step=6,minX=LEFT+R,maxX=LW-LEFT-R;
 for(let k=0;k<160;k++){
  x+=vx*step;y+=vy*step;
  if(x<minX){x=minX+(minX-x);vx=-vx;pts.push([x,y])}
  else if(x>maxX){x=maxX-(x-maxX);vx=-vx;pts.push([x,y])}
  if(y<=TOP+R){y=TOP+R;pts.push([x,y]);break}
  let hit=false;
  for(let r=0;r<run.grid.length&&!hit;r++){
   const row=run.grid[r];
   for(let c=0;c<row.length;c++){
    if(row[c]<0)continue;
    const p=cellXY(r,c,run.parity);
    if(Math.hypot(x-p.x,y-p.y)<=R*1.86){hit=true;break}
   }
  }
  if(hit){pts.push([x,y]);break}
  if(k%2===0)pts.push([x,y]);
 }
 return pts;
}
function findBestSlot(px,py){
 let best=null,bd=1e9;
 for(let r=0;r<run.grid.length;r++){
  const row=run.grid[r];
  for(let c=0;c<row.length;c++){
   if(row[c]>=0)continue;
   const p=cellXY(r,c,run.parity);
   const dd=Math.hypot(px-p.x,py-p.y);
   if(dd<bd){bd=dd;best=[r,c]}
  }
 }
 return best;
}
function resolveShot(hitR,hitC,shot){
 const col=shot.col,sp=shot.sp;
 const popped=[];
 if(sp==='bomb'){
  const center=cellXY(hitR,hitC,run.parity);
  for(let r=0;r<run.grid.length;r++)for(let c=0;c<run.grid[r].length;c++){
   if(run.grid[r][c]<0)continue;
   const p=cellXY(r,c,run.parity);
   if(Math.hypot(p.x-center.x,p.y-center.y)<=DX*2.25)popped.push([r,c,run.grid[r][c]]);
  }
  run.shake=.3;sfx(160,55,.32,'sawtooth',.08);hub.buzz?.(38);
 }else if(sp==='rainbow'){
  const targetCols=new Set();
  for(const [nr,nc] of neighbors(hitR,hitC,run.parity))if(run.grid[nr][nc]>=0)targetCols.add(run.grid[nr][nc]);
  popped.push([hitR,hitC,col]);
  const seen=new Set([hitR+','+hitC]);
  for(const tc of targetCols){
   const q=[];
   for(const [nr,nc] of neighbors(hitR,hitC,run.parity))if(run.grid[nr][nc]===tc){q.push([nr,nc]);seen.add(nr+','+nc)}
   while(q.length){
    const [cr,cc]=q.shift();popped.push([cr,cc,tc]);
    for(const [ar,ac] of neighbors(cr,cc,run.parity)){
     const k=ar+','+ac;
     if(!seen.has(k)&&run.grid[ar][ac]===tc){seen.add(k);q.push([ar,ac])}
    }
   }
  }
  sfx(520,1040,.24,'triangle',.065);hub.buzz?.(26);
 }else{
  const q=[[hitR,hitC]],seen=new Set([hitR+','+hitC]);
  while(q.length){
   const [cr,cc]=q.shift();popped.push([cr,cc,col]);
   for(const [ar,ac] of neighbors(cr,cc,run.parity)){
    const k=ar+','+ac;
    if(!seen.has(k)&&run.grid[ar][ac]===col){seen.add(k);q.push([ar,ac])}
   }
  }
  if(popped.length<3)popped.length=0;
 }
 if(popped.length>0){
  run.combo++;
  for(const [r,c,cv0] of popped){
   run.grid[r][c]=-1;
   const p=cellXY(r,c,run.parity);
   burst(p.x,p.y,COLS[cv0]||'#fff',6,140);
  }
  // Drop detached floating clusters
  const anchored=new Set(),q=[];
  for(let c=0;c<run.grid[0].length;c++)if(run.grid[0][c]>=0){anchored.add('0,'+c);q.push([0,c])}
  while(q.length){
   const [cr,cc]=q.shift();
   for(const [ar,ac] of neighbors(cr,cc,run.parity)){
    const k=ar+','+ac;
    if(!anchored.has(k)&&run.grid[ar][ac]>=0){anchored.add(k);q.push([ar,ac])}
   }
  }
  let fell=0;
  for(let r=0;r<run.grid.length;r++)for(let c=0;c<run.grid[r].length;c++){
   const cv0=run.grid[r][c];
   if(cv0>=0&&!anchored.has(r+','+c)){
    const p=cellXY(r,c,run.parity);
    run.falling.push({x:p.x,y:p.y,vx:(rnd()-.5)*110,vy:-65-rnd(70),col:cv0});
    run.grid[r][c]=-1;fell++;
   }
  }
  const gain=popped.length*20*run.combo+fell*35;
  run.score+=gain;
  run.comboCharge+=popped.length+fell;
  if(run.comboCharge>=10){
   run.comboCharge-=10;
   run.next.sp=rnd()<.55?'bomb':'rainbow';
   run.texts.push({x:SHOOT_X,y:SHOOT_Y-44,txt:run.next.sp==='bomb'?'💣 폭탄 버블 획득!':'🌈 무지개 버블 획득!',col:'#ffe878',sz:15,life:1.1,max:1.1});
  }
  const center=cellXY(hitR,hitC,run.parity);
  run.texts.push({x:cl(center.x,56,LW-56),y:center.y,txt:(run.combo>1?run.combo+'콤보 ':'')+'+'+gain,col:'#fff4b8',sz:16,life:.85,max:.85});
  if(sp!=='bomb'&&sp!=='rainbow'){sfx(380+Math.min(8,run.combo)*65,580+Math.min(8,run.combo)*75,.11,'sine',.06);hub.buzz?.(14)}
 }else{
  run.combo=0;run.shotsToDrop--;
  sfx(220,160,.05,'triangle',.035);
  if(run.shotsToDrop<=0){
   run.shotsToDrop=Math.max(4,7-Math.floor(run.stage/2));
   run.parity^=1;
   const cols=colsInRow(0,run.parity);
   const maxCol=Math.min(6,4+Math.floor((run.stage-1)/2));
   const newRow=Array.from({length:cols},()=>Math.floor(rnd(maxCol)));
   run.grid.pop();run.grid.unshift(newRow);
   run.shake=.18;sfx(160,110,.15,'sawtooth',.055);
  }
 }
 if(run.score>(d.best||0)){d.best=run.score;save()}
 typeof festival!=='undefined'&&festival.progress?.(20,run.score);
 // Check stage clear
 if(!run.grid.some(row=>row.some(x=>x>=0))){
  run.score+=500;if(run.score>(d.best||0))d.best=run.score;
  d.bestStage=Math.max(d.bestStage||1,run.stage+1);save();
  sfx(523,1046,.32,'triangle',.08);hub.buzz?.([20,30,30]);
  state='clear';renderHud();renderSheet();return;
 }
 // Check danger overflow
 for(let r=0;r<run.grid.length;r++)for(let c=0;c<run.grid[r].length;c++){
  if(run.grid[r][c]>=0&&cellXY(r,c,run.parity).y+R>=DANGER_Y){
   d.bestStage=Math.max(d.bestStage||1,run.stage);save();
   sfx(210,75,.38,'sawtooth',.07);hub.buzz?.(45);
   state='over';renderHud();renderSheet();return;
  }
 }
 // Ensure cur/next use active colors
 const acs=activeColors(run);
 if(!run.cur.sp&&!acs.includes(run.cur.col))run.cur.col=acs[0];
 if(!run.next.sp&&!acs.includes(run.next.col))run.next.col=acs[0];
 renderHud();
}

function fire(){
 if(state!=='play'||!run||run.shot)return;
 ensureAudio();
 const sp=760;
 run.shot={x:SHOOT_X,y:SHOOT_Y,vx:Math.cos(run.aim)*sp,vy:Math.sin(run.aim)*sp,col:run.cur.col,sp:run.cur.sp};
 run.cur=run.next;
 run.next={col:randomColor(run),sp:''};
 sfx(460,680,.06,'triangle',.04);hub.buzz?.(8);
}
function swapBubble(){
 if(state!=='play'||!run||run.shot)return;
 [run.cur,run.next]=[run.next,run.cur];
 sfx(520,380,.06,'sine',.035);hub.buzz?.(8);
}

function step(dt){
 clock+=dt;
 if(!run||state!=='play')return;
 if(run.shake>0)run.shake=Math.max(0,run.shake-dt);
 if(run.shot){
  const s=run.shot,sub=6,sdt=dt/sub,minX=LEFT+R,maxX=LW-LEFT-R;
  let landed=false;
  for(let k=0;k<sub;k++){
   s.x+=s.vx*sdt;s.y+=s.vy*sdt;
   if(s.x<minX){s.x=minX+(minX-s.x);s.vx=-s.vx;sfx(680,760,.03,'sine',.025)}
   else if(s.x>maxX){s.x=maxX-(s.x-maxX);s.vx=-s.vx;sfx(680,760,.03,'sine',.025)}
   if(s.y<=TOP+R){landed=true;break}
   for(let r=0;r<run.grid.length&&!landed;r++){
    const row=run.grid[r];
    for(let c=0;c<row.length;c++){
     if(row[c]<0)continue;
     const p=cellXY(r,c,run.parity);
     if(Math.hypot(s.x-p.x,s.y-p.y)<=R*1.86){landed=true;break}
    }
   }
   if(landed)break;
  }
  if(landed){
   const slot=findBestSlot(s.x,s.y);
   const fired=s;run.shot=null;
   if(slot){run.grid[slot[0]][slot[1]]=fired.col;resolveShot(slot[0],slot[1],fired)}
  }
 }
 for(let i=run.falling.length-1;i>=0;i--){
  const f=run.falling[i];f.vy+=820*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
  if(f.y>LH+30){burst(cl(f.x,12,LW-12),LH-10,COLS[f.col]||'#fff',4,90);run.falling.splice(i,1)}
 }
 for(let i=run.parts.length-1;i>=0;i--){
  const p=run.parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;p.life-=dt;
  if(p.life<=0)run.parts.splice(i,1);
 }
 for(let i=run.texts.length-1;i>=0;i--){run.texts[i].y-=32*dt;run.texts[i].life-=dt;if(run.texts[i].life<=0)run.texts.splice(i,1)}
}

function drawBubble(x,y,r,colIdx,sp=''){
 ctx.save();ctx.translate(x,y);
 if(sp==='bomb'){
  const gr=ctx.createRadialGradient(-r*.25,-r*.25,2,0,0,r);
  gr.addColorStop(0,'#ff8ca4');gr.addColorStop(.55,'#2a2c44');gr.addColorStop(1,'#0d0f1e');
  ctx.fillStyle=gr;ctx.strokeStyle='#ffd46a';ctx.lineWidth=2.2;
  ctx.beginPath();ctx.arc(0,0,r-1,0,TAU);ctx.fill();ctx.stroke();
  ctx.font='900 '+Math.round(r*.9)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',0,1);
  ctx.restore();return;
 }
 if(sp==='rainbow'){
  const gr=ctx.createRadialGradient(0,0,2,0,0,r);
  gr.addColorStop(0,'#fff');gr.addColorStop(.35,'#7ef6ff');gr.addColorStop(.68,'#ff74c8');gr.addColorStop(1,'#ffd966');
  ctx.fillStyle=gr;ctx.strokeStyle='#fff';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,r-1,0,TAU);ctx.fill();ctx.stroke();
  ctx.restore();return;
 }
 const col=COLS[colIdx]||COLS[0];
 const gr=ctx.createRadialGradient(-r*.3,-r*.32,1.5,0,0,r);
 gr.addColorStop(0,'#fff');gr.addColorStop(.28,col);gr.addColorStop(1,'#141534');
 ctx.fillStyle=gr;ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=1.1;
 ctx.beginPath();ctx.arc(0,0,r-1,0,TAU);ctx.fill();ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.62)';
 ctx.beginPath();ctx.ellipse(-r*.34,-r*.34,r*.28,r*.15,-.65,0,TAU);ctx.fill();
 ctx.restore();
}
function draw(){
 if(!cv||!run)return;
 ctx.clearRect(0,0,LW,LH);
 ctx.save();
 if(run.shake>0)ctx.translate(Math.sin(clock*56)*run.shake*10,Math.cos(clock*48)*run.shake*8);
 const bg=ctx.createLinearGradient(0,0,0,LH);
 bg.addColorStop(0,'#1b1644');bg.addColorStop(1,'#090b22');
 ctx.fillStyle=bg;ctx.fillRect(0,0,LW,LH);
 for(const s of run.stars){
  ctx.globalAlpha=.25+.35*Math.sin(clock*2+s.p);ctx.fillStyle='#dce8ff';
  ctx.beginPath();ctx.arc(s.x,s.y,s.s,0,TAU);ctx.fill();
 }
 ctx.globalAlpha=1;
 // Top ceiling bar
 ctx.fillStyle='#5c4ea655';ctx.fillRect(0,0,LW,TOP);
 ctx.strokeStyle='#ff789e66';ctx.lineWidth=2;ctx.setLineDash([7,6]);
 ctx.beginPath();ctx.moveTo(LEFT,DANGER_Y);ctx.lineTo(LW-LEFT,DANGER_Y);ctx.stroke();ctx.setLineDash([]);
 // Aim guide
 if(state==='play'&&!run.shot){
  const pts=traceAim(run.aim);
  ctx.save();ctx.strokeStyle=run.cur.sp==='bomb'?'#ffca58aa':'#ffffff88';ctx.lineWidth=2.5;ctx.setLineDash([4,10]);
  ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  ctx.setLineDash([]);
  const end=pts[pts.length-1];
  ctx.strokeStyle='#ffe688cc';ctx.lineWidth=2;ctx.beginPath();ctx.arc(end[0],end[1],R-2,0,TAU);ctx.stroke();
  ctx.restore();
 }
 // Grid bubbles
 for(let r=0;r<run.grid.length;r++)for(let c=0;c<run.grid[r].length;c++){
  const cv0=run.grid[r][c];if(cv0<0)continue;
  const p=cellXY(r,c,run.parity);
  drawBubble(p.x,p.y,R,cv0);
 }
 // Falling detached bubbles
 for(const f of run.falling)drawBubble(f.x,f.y,R,f.col);
 // Active projectile
 if(run.shot)drawBubble(run.shot.x,run.shot.y,R,run.shot.col,run.shot.sp);
 // Shooter pedestal
 ctx.fillStyle='#191844ee';ctx.strokeStyle='#c2a2ff66';ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(SHOOT_X,SHOOT_Y,R+11,0,TAU);ctx.fill();ctx.stroke();
 // Drop-warning pips
 for(let i=0;i<run.shotsToDrop;i++){
  ctx.fillStyle=run.shotsToDrop<=2?'#ff6e96':'#8cf6ff';
  ctx.beginPath();ctx.arc(16+i*11,LH-16,3.5,0,TAU);ctx.fill();
 }
 // Special charge bar
 ctx.fillStyle='#121338';ctx.beginPath();ctx.roundRect(LW-118,LH-22,102,10,5);ctx.fill();
 ctx.fillStyle='#ffd966';ctx.beginPath();ctx.roundRect(LW-118,LH-22,102*cl(run.comboCharge/10,0,1),10,5);ctx.fill();
 // Current & next bubble (tap next to swap!)
 drawBubble(SHOOT_X,SHOOT_Y,R,run.cur.col,run.cur.sp);
 ctx.fillStyle='#b8b4e8';ctx.font='700 9.5px system-ui';ctx.textAlign='center';ctx.fillText('교체',SHOOT_X-56,SHOOT_Y+24);
 drawBubble(SHOOT_X-56,SHOOT_Y+2,R*.72,run.next.col,run.next.sp);
 // Particles & popups
 for(const p of run.parts){
  ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.col;
  ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,TAU);ctx.fill();
 }
 ctx.globalAlpha=1;ctx.textAlign='center';ctx.textBaseline='middle';
 for(const tx of run.texts){
  ctx.globalAlpha=Math.max(0,tx.life/tx.max);
  ctx.font='900 '+tx.sz+'px system-ui';ctx.strokeStyle='#050816';ctx.lineWidth=3.5;ctx.strokeText(tx.txt,tx.x,tx.y);
  ctx.fillStyle=tx.col;ctx.fillText(tx.txt,tx.x,tx.y);
 }
 ctx.globalAlpha=1;ctx.restore();
}

function toLogical(e){const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/Math.max(.1,scale),y:(e.clientY-r.top)/Math.max(.1,scale)}}
function resize(){
 if(!el||!cv)return;
 const stage=el.querySelector('.bb-stage');
 const sw=Math.max(200,(stage.clientWidth||innerWidth)-12),sh=Math.max(280,(stage.clientHeight||innerHeight-90)-10);
 scale=Math.min(sw/LW,sh/LH);dpr=Math.min(2.5,devicePixelRatio||1);
 const cw=Math.round(LW*scale),ch=Math.round(LH*scale);
 cv.style.width=cw+'px';cv.style.height=ch+'px';
 cv.width=Math.max(1,Math.round(cw*dpr));cv.height=Math.max(1,Math.round(ch*dpr));
 ctx.setTransform(scale*dpr,0,0,scale*dpr,0,0);
}
function renderHud(){
 if(!hudEl||!run)return;
 hudEl.querySelector('.st b').textContent='ST.'+run.stage;
 hudEl.querySelector('.sc b').textContent=run.score.toLocaleString();
 hudEl.querySelector('.bs b').textContent=Math.max(run.score,d.best||0).toLocaleString();
}
function renderSheet(){
 if(!sheetEl)return;
 if(state==='play'){sheetEl.hidden=true;return}
 sheetEl.hidden=false;
 if(state==='title'){
  sheetEl.innerHTML=`<div class="bb-card">
   <div class="bb-nav"><button data-act="leave">목록</button><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button></div>
   <img class="bb-crest" src="bubble-icon.webp" alt="">
   <small class="eyebrow">STARLIGHT BUBBLE</small><h2>별빛 버블</h2>
   <div class="bb-stats"><div><b>${(d.best||0).toLocaleString()}</b><small>최고 점수</small></div><div><b>ST.${d.bestStage||1}</b><small>최고 스테이지</small></div><div><b>특수 2종</b><small>폭탄 · 무지개</small></div></div>
   <button class="go" data-act="start">게임 시작</button>
   <div class="bb-tip">드래그로 벽 반사 조준 후 떼면 발사 · 왼쪽 다음 버블 탭 시 교체!</div>
  </div>`;
 }else if(state==='pause'){
  sheetEl.innerHTML=`<div class="bb-card">
   <small class="eyebrow">PAUSED</small><h3>잠시 쉬기</h3>
   <div class="bb-stats"><div><b>ST.${run.stage}</b><small>스테이지</small></div><div><b>${run.score.toLocaleString()}</b><small>점수</small></div><div><b>${d.best||0}</b><small>최고</small></div></div>
   <button class="go" data-act="resume">계속하기</button>
   <div class="bb-row"><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button><button data-act="start">다시 시작</button><button data-act="title">메뉴</button></div>
  </div>`;
 }else if(state==='clear'){
  sheetEl.innerHTML=`<div class="bb-card">
   <small class="eyebrow">STAGE CLEAR!</small><h2>스테이지 ${run.stage} 돌파!</h2>
   <div class="bb-stats"><div><b>${run.score.toLocaleString()}</b><small>점수</small></div><div><b>+500</b><small>클리어 보너스</small></div><div><b>ST.${run.stage+1}</b><small>다음 도전</small></div></div>
   <button class="go" data-act="next">다음 스테이지</button>
   <div class="bb-row"><button data-act="title">메뉴</button><button data-act="leave">목록</button></div>
  </div>`;
 }else if(state==='over'){
  sheetEl.innerHTML=`<div class="bb-card">
   <small class="eyebrow">GAME OVER</small><h2>게임 종료</h2>
   <div class="bb-stats"><div><b>${run.score.toLocaleString()}</b><small>점수</small></div><div><b>${(d.best||0).toLocaleString()}</b><small>최고</small></div><div><b>ST.${run.stage}</b><small>도달</small></div></div>
   <button class="go" data-act="start">다시 도전</button>
   <div class="bb-row"><button data-act="title">메뉴</button><button data-act="leave">목록</button></div>
  </div>`;
 }
 sheetEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const act=b.dataset.act;
  if(act==='leave')leave();
  else if(act==='mute'){d.mute=!d.mute;save();renderSheet()}
  else if(act==='start'){ensureAudio();run=buildStage(1,0);state='play';resize();renderHud();sheetEl.hidden=true;last=performance.now()}
  else if(act==='next'){ensureAudio();run=buildStage(run.stage+1,run.score);state='play';renderHud();sheetEl.hidden=true;last=performance.now()}
  else if(act==='resume'){ensureAudio();state='play';sheetEl.hidden=true;last=performance.now()}
  else if(act==='title'){state='title';renderSheet()}
 };
}

function frame(now){
 const dt=Math.min(.04,Math.max(0,(now-last)/1000));last=now;
 if(!hiddenPause)step(dt);
 draw();
 if(state!=='closed')raf=requestAnimationFrame(frame);
}
function onKey(e){if(state==='play'&&(e.code==='Space'||e.code==='KeyS')){e.preventDefault();swapBubble()}}
function onPause(){if(!el)return;hiddenPause=true;aiming=false;ac?.suspend?.().catch(()=>{});if(state==='play'){state='pause';renderSheet()}}
function onVis(){if(document.hidden)onPause();else if(el){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}
function onFocus(){if(el&&!document.hidden){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}

function open(){
 if(el)return;
 loadData();screen='bubble';hiddenPause=false;aiming=false;run=buildStage(1,0);state='title';
 el=document.createElement('div');el.id='bubble';
 el.innerHTML=`<div class="bb-hud"><button data-act="pause" aria-label="일시정지">❚❚</button><div class="bb-mid"><div class="bb-pill st"><small>스테이지</small><b>ST.1</b></div><div class="bb-pill sc"><small>점수</small><b>0</b></div><div class="bb-pill bs"><small>최고</small><b>0</b></div></div><button data-act="leave">목록</button></div>
  <div class="bb-stage"><canvas></canvas></div>
  <div class="bb-sheet"></div>`;
 document.body.append(el);
 cv=el.querySelector('canvas');ctx=cv.getContext('2d');
 hudEl=el.querySelector('.bb-hud');sheetEl=el.querySelector('.bb-sheet');
 hudEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act==='pause'&&state==='play'){aiming=false;state='pause';renderSheet()}
  else if(b.dataset.act==='leave')leave();
 };
 cv.onpointerdown=e=>{
  if(state!=='play'||!run)return;
  const pt=toLogical(e);
  if(Math.hypot(pt.x-(SHOOT_X-56),pt.y-(SHOOT_Y+2))<32){swapBubble();return}
  aiming=true;
  run.aim=cl(Math.atan2(Math.min(-18,pt.y-SHOOT_Y),pt.x-SHOOT_X),-Math.PI+.16,-.16);
  try{cv.setPointerCapture(e.pointerId)}catch{}
 };
 cv.onpointermove=e=>{
  if(!aiming||state!=='play'||!run)return;
  const pt=toLogical(e);
  run.aim=cl(Math.atan2(Math.min(-18,pt.y-SHOOT_Y),pt.x-SHOOT_X),-Math.PI+.16,-.16);
 };
 cv.onpointerup=cv.onpointercancel=e=>{
  if(!aiming)return;aiming=false;
  if(e.type==='pointerup'&&state==='play')fire();
 };
 window.addEventListener('resize',resize);
 window.addEventListener('keydown',onKey);
 window.addEventListener('hanpanPause',onPause);
 window.addEventListener('focus',onFocus);
 document.addEventListener('visibilitychange',onVis);
 resize();renderHud();renderSheet();last=performance.now();raf=requestAnimationFrame(frame);
}
function leave(){
 cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('keydown',onKey);
 window.removeEventListener('hanpanPause',onPause);window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onVis);
 ac?.suspend?.().catch(()=>{});el?.remove();el=cv=ctx=hudEl=sheetEl=run=null;aiming=false;state='closed';hiddenPause=false;home();
}
function back(){
 if(state==='title'){leave();return true}
 if(state==='play'){aiming=false;state='pause';renderSheet();return true}
 if(state==='pause'){state='play';sheetEl.hidden=true;last=performance.now();return true}
 if(state==='over'||state==='clear'){run=buildStage(1,0);state='title';renderSheet();return true}
 return false;
}
return {playing:()=>state==='play',open,back,card,best:()=>read().best||0};
})();
