const bubble=(()=>{
const KEY='hanpan.bubble1',LW=360,LH=540,R=17.5,DX=35,DY=30.3,LEFT=5,TOP=22,DANGER_Y=430,SHOOT_X=180,SHOOT_Y=486,TAU=Math.PI*2;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a;
const COLS=['#4ef2ff','#ff6488','#ffd859','#5ef2a8','#c67dff','#ff9a4c'];
const GEMS=[
 {hi:'#e6feff',mid:'#35ecff',deep:'#0a529e',rim:'#84faff',glow:'rgba(56,238,255,.36)'},
 {hi:'#ffe3ef',mid:'#ff4e82',deep:'#8b0f42',rim:'#ff9cb9',glow:'rgba(255,82,132,.36)'},
 {hi:'#fffacc',mid:'#ffc933',deep:'#9a4b04',rim:'#ffea88',glow:'rgba(255,206,56,.36)'},
 {hi:'#ddfff0',mid:'#32ea98',deep:'#076947',rim:'#8affd0',glow:'rgba(54,236,154,.36)'},
 {hi:'#f5e2ff',mid:'#bc63ff',deep:'#4c1194',rim:'#e2b2ff',glow:'rgba(190,102,255,.36)'},
 {hi:'#ffecd6',mid:'#ff8533',deep:'#982a06',rim:'#ffc284',glow:'rgba(255,136,54,.36)'}
];
const card=()=>collectionCard('bubbleOpen','별빛 버블','반사 조준과 폭탄·프리즘 버블로 별빛 구슬을 터뜨려요','bubble.open()','<circle cx="28" cy="28" r="13" fill="#4ef2ff"/><circle cx="52" cy="28" r="13" fill="#ff6488"/><circle cx="40" cy="48" r="13" fill="#ffd859"/>').replace('종목 선택','게임 시작');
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
 const rObj={stage:stageIdx,score,grid,parity:0,cur:{col:0,sp:''},next:{col:1,sp:''},aim:-Math.PI/2,shot:null,shotsToDrop:Math.max(4,7-Math.floor(stageIdx/2)),comboCharge:0,combo:0,falling:[],parts:[],rings:[],texts:[],shake:0,stars:Array.from({length:36},()=>({x:rnd(LW),y:rnd(LH),s:.7+rnd(1.4),p:rnd(TAU)}))};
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
  run.rings.push({x:center.x,y:center.y,r:10,maxR:DX*2.3,col:'#ff8a30',core:'#fff09c',life:.36,max:.36});
  burst(center.x,center.y,'#ff9436',18,225);burst(center.x,center.y,'#fff2a6',12,155);
  run.shake=.32;sfx(160,55,.32,'sawtooth',.08);hub.buzz?.(38);
 }else if(sp==='rainbow'){
  const center=cellXY(hitR,hitC,run.parity);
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
  run.rings.push({x:center.x,y:center.y,r:8,maxR:DX*1.85,col:'#8cf6ff',core:'#ff8ae6',life:.34,max:.34});
  for(let i=0;i<6;i++)burst(center.x,center.y,COLS[i],3,175);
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
  const center=cellXY(hitR,hitC,run.parity);
  run.combo++;
  if(run.combo>1){
   hub.buzz(Math.min(28,run.combo*5));
   run.rings.push({x:center.x,y:center.y,r:6,maxR:DX*Math.min(4,1+run.combo*.6),col:'#68defe',core:'#ffdf88',life:.5,max:.5})
  }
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
   run.texts.push({x:SHOOT_X,y:SHOOT_Y-44,txt:run.next.sp==='bomb'?'💣 폭탄 버블 획득!':'🌈 만능 프리즘 획득!',col:'#ffe878',sz:15,life:1.1,max:1.1});
  }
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
 for(let i=run.rings.length-1;i>=0;i--){
  run.rings[i].life-=dt;
  if(run.rings[i].life<=0)run.rings.splice(i,1);
 }
 for(let i=run.texts.length-1;i>=0;i--){run.texts[i].y-=32*dt;run.texts[i].life-=dt;if(run.texts[i].life<=0)run.texts.splice(i,1)}
}

function drawStar4(cx,cy,ro,ri,rot=0){
 ctx.beginPath();
 for(let i=0;i<8;i++){
  const a=rot+i*Math.PI/4,rr=i&1?ri:ro;
  i?ctx.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr):ctx.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);
 }
 ctx.closePath();
}
function prismColor(){
 const pool=run?activeColors(run):[0,1,2,3,4,5];
 return GEMS[pool[Math.floor(clock*2.5)%pool.length]]||GEMS[0];
}
function drawBubble(x,y,r,colIdx,sp=''){
 ctx.save();ctx.translate(x,y);
 if(sp==='bomb'){
  const pulse=.5+.5*Math.sin(clock*11);
  // Pulsing fiery hazard aura
  const aura=ctx.createRadialGradient(0,r*.06,r*.3,0,r*.06,r*1.38);
  aura.addColorStop(0,'rgba(255,106,36,'+(.34+.2*pulse)+')');aura.addColorStop(1,'rgba(255,60,20,0)');
  ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,r*.06,r*1.38,0,TAU);ctx.fill();
  // Tilted metallic bomb nozzle / fuse cap on upper-right shoulder
  const bx=-r*.06,by=r*.08,br=r*.86;
  ctx.save();ctx.translate(bx+br*.62,by-br*.62);ctx.rotate(.72);
  ctx.fillStyle='#4a526e';ctx.strokeStyle='#ffc978';ctx.lineWidth=1.1;
  ctx.beginPath();ctx.roundRect(-r*.22,-r*.18,r*.44,r*.28,2.5);ctx.fill();ctx.stroke();
  ctx.restore();
  // Curved braided rope fuse
  const fx=r*.64,fy=-r*.72;
  ctx.strokeStyle='#cfa670';ctx.lineWidth=Math.max(1.8,r*.13);ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(bx+br*.68,by-br*.68);ctx.quadraticCurveTo(r*.46,-r*.84,fx,fy);ctx.stroke();
  ctx.strokeStyle='#ffe4b5';ctx.lineWidth=Math.max(.9,r*.05);ctx.setLineDash([2,2.5]);
  ctx.beginPath();ctx.moveTo(bx+br*.68,by-br*.68);ctx.quadraticCurveTo(r*.46,-r*.84,fx,fy);ctx.stroke();ctx.setLineDash([]);
  // Cast-iron 3D bomb sphere with magma rim reflection
  const gr=ctx.createRadialGradient(bx-br*.34,by-br*.36,1.2,bx,by,br);
  gr.addColorStop(0,'#9aa4c4');gr.addColorStop(.26,'#3a415e');gr.addColorStop(.72,'#131628');gr.addColorStop(.91,'#1e1422');gr.addColorStop(1,'#ff6e2c');
  ctx.fillStyle=gr;ctx.strokeStyle='#ffa44c';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.arc(bx,by,br,0,TAU);ctx.fill();ctx.stroke();
  // Glowing explosive starburst emblem on bomb belly
  ctx.save();ctx.translate(bx,by);
  const sc=.94+.1*pulse;ctx.scale(sc,sc);
  ctx.fillStyle='#ff4820';
  ctx.beginPath();
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8-.2,rr=i&1?br*.27:br*.56;
   i?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);
  }
  ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffe268';
  ctx.beginPath();
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8-.2,rr=i&1?br*.14:br*.34;
   i?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);
  }
  ctx.closePath();ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,br*.1,0,TAU);ctx.fill();
  ctx.restore();
  // Upper-left metallic specular gleam
  ctx.fillStyle='rgba(255,255,255,.55)';
  ctx.beginPath();ctx.ellipse(bx-br*.36,by-br*.38,br*.24,br*.11,-.68,0,TAU);ctx.fill();
  // Animated sizzling fuse spark & flickering flame
  const spR=r*(.34+.12*Math.sin(clock*32));
  const fg=ctx.createRadialGradient(fx,fy,0,fx,fy,spR*1.35);
  fg.addColorStop(0,'#fff');fg.addColorStop(.38,'#fff07c');fg.addColorStop(.72,'#ff7424');fg.addColorStop(1,'rgba(255,70,16,0)');
  ctx.fillStyle=fg;ctx.beginPath();ctx.arc(fx,fy,spR*1.35,0,TAU);ctx.fill();
  ctx.strokeStyle='#fff6a8';ctx.lineWidth=1.35;
  for(let i=0;i<6;i++){
   const a=clock*14+i*TAU/6,l1=r*.08,l2=r*(.24+.1*Math.sin(clock*27+i*2.1));
   ctx.beginPath();ctx.moveTo(fx+Math.cos(a)*l1,fy+Math.sin(a)*l1);ctx.lineTo(fx+Math.cos(a)*l2,fy+Math.sin(a)*l2);ctx.stroke();
  }
  ctx.restore();return;
 }
 if(sp==='rainbow'){
  const morph=prismColor(),rr=r-.8;
  // Live color-shifting outer prism aura (cycles through active bubble colors!)
  const aura=ctx.createRadialGradient(0,0,rr*.45,0,0,r*1.36);
  aura.addColorStop(0,morph.mid);aura.addColorStop(.55,morph.glow);aura.addColorStop(1,'rgba(255,255,255,0)');
  ctx.globalAlpha=.75;ctx.fillStyle=aura;ctx.beginPath();ctx.arc(0,0,r*1.36,0,TAU);ctx.fill();ctx.globalAlpha=1;
  // Clipped rotating 6-hue crystal prism marble
  ctx.save();
  ctx.beginPath();ctx.arc(0,0,rr,0,TAU);ctx.clip();
  const rot=clock*2.1;
  for(let i=0;i<6;i++){
   const a0=rot+i*TAU/6,a1=a0+TAU/6+.05;
   ctx.fillStyle=GEMS[i].mid;
   ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,rr+1,a0,a1);ctx.closePath();ctx.fill();
  }
  // Soft translucent glass & live color-morphing inner core
  const coreG=ctx.createRadialGradient(0,0,1,0,0,rr);
  coreG.addColorStop(0,'#ffffff');
  coreG.addColorStop(.34,morph.hi);
  coreG.addColorStop(.62,'rgba(255,255,255,.16)');
  coreG.addColorStop(.88,'rgba(14,12,38,.42)');
  coreG.addColorStop(1,'rgba(255,255,255,.45)');
  ctx.fillStyle=coreG;ctx.fillRect(-rr,-rr,rr*2,rr*2);
  // Glossy upper-left crystal dome sheen
  ctx.fillStyle='rgba(255,255,255,.76)';
  ctx.beginPath();ctx.ellipse(-rr*.32,-rr*.36,rr*.31,rr*.15,-.65,0,TAU);ctx.fill();
  ctx.restore();
  // Rotating outer prismatic halo ring + crisp central 4-point Prism Star
  ctx.strokeStyle='#ffffffdd';ctx.lineWidth=1.6;
  ctx.beginPath();ctx.arc(0,0,rr,0,TAU);ctx.stroke();
  ctx.save();ctx.rotate(-clock*1.8);ctx.strokeStyle=morph.hi;ctx.lineWidth=1.3;ctx.setLineDash([4,4]);
  ctx.beginPath();ctx.arc(0,0,rr+1.8,0,TAU);ctx.stroke();ctx.restore();
  ctx.fillStyle='rgba(16,12,44,.52)';drawStar4(0,.6,rr*.52,rr*.2,clock*.9);ctx.fill();
  ctx.fillStyle='#ffffff';drawStar4(0,0,rr*.48,rr*.18,clock*.9);ctx.fill();
  ctx.fillStyle=morph.mid;ctx.beginPath();ctx.arc(0,0,rr*.13,0,TAU);ctx.fill();
  ctx.restore();return;
 }
 const gem=GEMS[colIdx]||GEMS[0],rr=r-.85;
 // Soft drop shadow + subtle colored gem halo
 ctx.fillStyle='rgba(5,7,24,.46)';ctx.beginPath();ctx.arc(0,r*.13,rr,0,TAU);ctx.fill();
 ctx.fillStyle=gem.glow;ctx.beginPath();ctx.arc(0,0,r*1.06,0,TAU);ctx.fill();
 // Rich 5-stop 3D jewel sphere body
 const gr=ctx.createRadialGradient(-rr*.34,-rr*.36,rr*.06,0,0,rr);
 gr.addColorStop(0,'#ffffff');
 gr.addColorStop(.2,gem.hi);
 gr.addColorStop(.56,gem.mid);
 gr.addColorStop(.9,gem.deep);
 gr.addColorStop(1,gem.rim);
 ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,rr,0,TAU);ctx.fill();
 // Bottom-right subsurface glass caustic glow
 ctx.save();
 ctx.beginPath();ctx.arc(0,0,rr,0,TAU);ctx.clip();
 const cg=ctx.createRadialGradient(rr*.28,rr*.34,0,rr*.24,rr*.28,rr*.72);
 cg.addColorStop(0,gem.hi);cg.addColorStop(.55,gem.rim);cg.addColorStop(1,'rgba(255,255,255,0)');
 ctx.globalAlpha=.46;ctx.fillStyle=cg;ctx.beginPath();ctx.arc(rr*.24,rr*.28,rr*.72,0,TAU);ctx.fill();
 ctx.restore();
 // Subtle twinkling starlight facet inside gem
 const tw=.38+.34*Math.sin(clock*3.2+x*.07+y*.11);
 ctx.save();ctx.globalAlpha=tw;ctx.fillStyle='#fff';
 drawStar4(rr*.2,-rr*.04,rr*.2,rr*.06,.2);ctx.fill();ctx.restore();
 // Crisp jewel rim & dual glossy glass specular highlights
 ctx.strokeStyle=gem.hi;ctx.globalAlpha=.55;ctx.lineWidth=1.15;
 ctx.beginPath();ctx.arc(0,0,rr,0,TAU);ctx.stroke();ctx.globalAlpha=1;
 ctx.fillStyle='rgba(255,255,255,.84)';
 ctx.beginPath();ctx.ellipse(-rr*.33,-rr*.36,rr*.29,rr*.14,-.66,0,TAU);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.7)';
 ctx.strokeStyle='#adffffac';ctx.lineWidth=1.2;
 ctx.beginPath();ctx.arc(0,0,rr*.84,.38+.15*Math.cos(clock*2+x),1.64);ctx.stroke();
 ctx.beginPath();ctx.arc(-rr*.52,-rr*.1,rr*.065,0,TAU);ctx.fill();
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
  const pts=traceAim(run.aim),sp0=run.cur.sp,morph=prismColor();
  const aimCol=sp0==='bomb'?'#ff9e42cc':sp0==='rainbow'?morph.mid:(GEMS[run.cur.col]||GEMS[0]).hi+'aa';
  ctx.save();ctx.strokeStyle=aimCol;ctx.lineWidth=2.6;ctx.setLineDash([4,9]);
  ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
  ctx.setLineDash([]);
  const end=pts[pts.length-1];
  if(sp0==='bomb'){
   // Show blast radius preview circle so bomb impact area is unmistakable!
   const br=DX*2.25;
   ctx.fillStyle='rgba(255,104,36,.12)';ctx.beginPath();ctx.arc(end[0],end[1],br,0,TAU);ctx.fill();
   ctx.strokeStyle='rgba(255,152,64,.62)';ctx.lineWidth=1.6;ctx.setLineDash([6,5]);
   ctx.beginPath();ctx.arc(end[0],end[1],br,0,TAU);ctx.stroke();ctx.setLineDash([]);
   ctx.strokeStyle='#ffd466';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(end[0],end[1],R-1.5,0,TAU);ctx.stroke();
  }else if(sp0==='rainbow'){
   ctx.strokeStyle=morph.hi;ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(end[0],end[1],R-1.5,0,TAU);ctx.stroke();
   ctx.save();ctx.translate(end[0],end[1]);ctx.rotate(clock*2.2);ctx.strokeStyle=morph.mid;ctx.lineWidth=1.5;ctx.setLineDash([4,4]);
   ctx.beginPath();ctx.arc(0,0,R+4,0,TAU);ctx.stroke();ctx.restore();
  }else{
   ctx.strokeStyle=(GEMS[run.cur.col]||GEMS[0]).hi;ctx.lineWidth=2;ctx.beginPath();ctx.arc(end[0],end[1],R-2,0,TAU);ctx.stroke();
  }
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
 // Shockwave rings for bomb & prism bursts
 for(const rg of run.rings){
  const t=1-rg.life/rg.max,rr=rg.r+(rg.maxR-rg.r)*t,al=Math.max(0,1-t);
  ctx.save();ctx.globalAlpha=al*.85;ctx.strokeStyle=rg.col;ctx.lineWidth=4*(1-t*.6)+1;
  ctx.beginPath();ctx.arc(rg.x,rg.y,rr,0,TAU);ctx.stroke();
  ctx.globalAlpha=al*.35;ctx.fillStyle=rg.core;ctx.beginPath();ctx.arc(rg.x,rg.y,rr*.72,0,TAU);ctx.fill();
  ctx.restore();
 }
 // Shooter pedestal
 ctx.fillStyle='#191844ee';ctx.strokeStyle=run.cur.sp==='bomb'?'#ff9c48aa':run.cur.sp==='rainbow'?prismColor().mid:'#c2a2ff66';ctx.lineWidth=2.2;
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
 if(run.cur.sp){
  const isB=run.cur.sp==='bomb',lbl=isB?'💣 폭탄 · 범위 폭발':'🌈 프리즘 · 닿은 색 연쇄';
  ctx.save();ctx.fillStyle=isB?'#3b180ce8':'#1d184ae8';ctx.strokeStyle=isB?'#ffa24ccc':prismColor().hi;ctx.lineWidth=1.1;
  ctx.beginPath();ctx.roundRect(SHOOT_X-58,LH-27,116,17,8.5);ctx.fill();ctx.stroke();
  ctx.fillStyle=isB?'#ffdca8':'#f4f8ff';ctx.font='800 9.5px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(lbl,SHOOT_X,LH-18.5);ctx.restore();
 }
 const nxtLbl=run.next.sp==='bomb'?'폭탄 교체':run.next.sp==='rainbow'?'만능 교체':'교체';
 ctx.fillStyle=run.next.sp?'#ffe48f':'#b8b4e8';ctx.font='700 9.5px system-ui';ctx.textAlign='center';ctx.fillText(nxtLbl,SHOOT_X-56,SHOOT_Y+24);
 drawBubble(SHOOT_X-56,SHOOT_Y+2,R*.72,run.next.col,run.next.sp);
 // Particles & popups
 for(const p of run.parts){
  ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=p.col;
  ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*1.42,Math.atan2(-p.vx,p.vy),0,TAU);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillRect(p.x-1,p.y-1,1.6,1.6);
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
 scale=Math.min(sw/LW,sh/LH);dpr=window.hanpanDpr(2.5,devicePixelRatio||1);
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
   <div class="bb-stats"><div><b>${(d.best||0).toLocaleString()}</b><small>최고 점수</small></div><div><b>ST.${d.bestStage||1}</b><small>최고 스테이지</small></div><div><b>특수 2종</b><small>폭탄 · 만능프리즘</small></div></div>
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
 if(state==='closed')return;
 if(hiddenPause||!window.hanpanFrame(frame,now,state==='title'?'preview':state)){
  if(hiddenPause||state==='pause'||document.hidden)last=now;
  raf=requestAnimationFrame(frame);return
 }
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
