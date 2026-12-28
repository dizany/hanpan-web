const planet=(()=>{
const KEY='hanpan.planet1',JW=360,JH=490,TOP_PAD=62,WALL=10,DANGER_Y=TOP_PAD+14,DROP_Y=32,TAU=Math.PI*2;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a;
const card=()=>collectionCard('planetOpen','행성 합체','같은 행성을 합쳐 태양을 만들어 보세요','planet.open()','<ellipse cx="40" cy="40" rx="34" ry="11" transform="rotate(-20 40 40)" stroke="#7ef9ff"/><circle cx="40" cy="40" r="19" fill="#f2c469"/>').replace('종목 선택','게임 시작');
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};

const TIERS=[
 {name:'운석',r:15,pts:2,c1:'#c7cfe0',c2:'#79849e',c3:'#41485e'},
 {name:'달',r:21,pts:6,c1:'#fff9df',c2:'#cfd4df',c3:'#8a92a8'},
 {name:'수성',r:27,pts:14,c1:'#ffe0ba',c2:'#c4a07e',c3:'#7d5d47'},
 {name:'화성',r:34,pts:28,c1:'#ffaa82',c2:'#e85c42',c3:'#942b23'},
 {name:'금성',r:42,pts:50,c1:'#fff0a6',c2:'#f0b84f',c3:'#b06c21'},
 {name:'지구',r:51,pts:88,c1:'#94e8ff',c2:'#2e8ee6',c3:'#184794'},
 {name:'해왕성',r:60,pts:140,c1:'#99d6ff',c2:'#3f72f0',c3:'#1c2b8f'},
 {name:'천왕성',r:70,pts:210,c1:'#d9ffff',c2:'#58d8e6',c3:'#1d8699',ring:'#a6fbff'},
 {name:'토성',r:81,pts:320,c1:'#fff1b8',c2:'#ecc065',c3:'#ad722a',ring:'#ffda94'},
 {name:'목성',r:93,pts:480,c1:'#ffe4c2',c2:'#d99058',c3:'#8f4e2a'},
 {name:'태양',r:106,pts:800,c1:'#ffffff',c2:'#ffda4f',c3:'#ff621c'}
];

let d,el,cv,g,nextCv,nextG,hudEl,footEl,sheetEl,scale=1,dpr=1,raf=0,last=0,state='closed',ac=null,run=null,hiddenPause=false,clock=0,stars=[],dragging=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
const loadImg=src=>{const i=new Image();i.src=src;return i};
const P_IMG=[0,1,2,3,4,5,6,7,8,9,10].map(n=>loadImg('pl-'+n+'.webp'));
const okImg=im=>im&&im.complete&&im.naturalWidth>0;
// Inverse of shader sphere radius (sr) so inner planet disk matches exact physics radius p.r!
const P_SCALE=[1/.91,1/.91,1/.91,1/.91,1/.91,1/.91,1/.91,1/.62,1/.54,1/.91,1/.68];

function sfx(f1,f2,len=.1,type='sine',vol=.06){
 if(!ac||d.mute||!hub.sound())return;
 try{
  const o=ac.createOscillator(),a=ac.createGain(),now=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(f1,now);
  if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(40,f2),now+len);
  a.gain.setValueAtTime(.0001,now);a.gain.linearRampToValueAtTime(vol,now+.01);
  a.gain.exponentialRampToValueAtTime(.0001,now+len);
  o.connect(a).connect(ac.destination);o.start(now);o.stop(now+len+.01);
 }catch{}
}
function ensureAudio(){try{if(hub.sound()){ac??=new AudioContext();ac.resume?.().catch(()=>{})}}catch{}}

function loadData(){
 const raw=read();
 d={best:0,maxTier:0,suns:0,games:0,mute:false,run:null,...raw};
}
function initStars(){stars=Array.from({length:48},()=>({x:rnd(JW),y:rnd(JH),s:.7+rnd(1.6),p:rnd(TAU)}))}
function pickSpawnTier(){
 const maxAllowed=Math.min(4,Math.max(2,run&&run.score>400?4:run&&run.score>120?3:2));
 return Math.floor(Math.pow(rnd(),1.35)*(maxAllowed+1));
}

function newRun(){
 return {
  bodies:[],nextId:1,score:0,cur:0,next:1,next2:0,aimX:JW/2,dropCd:0,
  shakes:3,swaps:3,combo:0,comboTimer:0,danger:0,shakeTime:0,slowMo:0,blackHole:null,
  parts:[],rings:[],texts:[],maxTier:0,suns:0
 };
}

function persistRun(){
 if(!run||state==='over'){d.run=null;save();return}
 d.run={
  bodies:run.bodies.map(b=>({t:b.t,x:+b.x.toFixed(1),y:+b.y.toFixed(1),vx:+b.vx.toFixed(1),vy:+b.vy.toFixed(1),ang:+b.ang.toFixed(2),age:+Math.min(5,b.age).toFixed(2)})),
  score:run.score,cur:run.cur,next:run.next,next2:run.next2,aimX:run.aimX,
  shakes:run.shakes,swaps:run.swaps,maxTier:run.maxTier,suns:run.suns
 };
 save();
}
function restoreRun(savedRun){
 const r=newRun();
 if(!savedRun||!Array.isArray(savedRun.bodies))return r;
 r.score=savedRun.score||0;r.cur=cl(savedRun.cur|0,0,4);r.next=cl(savedRun.next|0,0,4);r.next2=savedRun.next2!=null?cl(savedRun.next2|0,0,4):pickSpawnTier();
 r.aimX=cl(savedRun.aimX||JW/2,30,JW-30);
 r.shakes=savedRun.shakes??3;r.swaps=savedRun.swaps??3;
 r.maxTier=savedRun.maxTier||0;r.suns=savedRun.suns||0;
 r.bodies=savedRun.bodies.filter(b=>b&&b.t>=0&&b.t<=10).map(b=>({
  id:r.nextId++,t:b.t,x:b.x,y:b.y,vx:b.vx||0,vy:b.vy||0,ang:b.ang||0,va:0,
  age:Math.max(1,b.age||1),scale:1,happy:0
 }));
 return r;
}

function addText(x,y,txt,col='#fff6c2',sz=15){
 if(run.texts.length>20)run.texts.shift();
 run.texts.push({x,y,txt,col,sz,life:.85,max:.85});
}
function addBurst(x,y,col,r,n=12){
 run.rings.push({x,y,r:r*.4,maxR:r*2.1,col,life:.36,max:.36});
 for(let i=0;i<n;i++){
  if(run.parts.length>120)run.parts.shift();
  const a=rnd(TAU),sp=60+rnd(160);
  run.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-30,r:2.2+rnd(3.2),col,life:.45+rnd(.25),max:.7});
 }
}

function drawPlanet(ctx,x,y,t,ang=0,sc=1,happy=0,blink=false){
 const p=TIERS[t],r=p.r*sc,img=P_IMG[t];
 ctx.save();ctx.translate(x,y);ctx.rotate(ang);
 if(t===10){
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.28+.12*Math.sin(clock*5);
  const cor=ctx.createRadialGradient(0,0,r*.75,0,0,r*1.55);
  cor.addColorStop(0,'#ffe86a');cor.addColorStop(1,'rgba(255,100,20,0)');
  ctx.fillStyle=cor;ctx.beginPath();ctx.arc(0,0,r*1.55,0,TAU);ctx.fill();ctx.restore();
 }
 if(okImg(img)){
  const sz=r*2*P_SCALE[t];
  ctx.drawImage(img,-sz/2,-sz/2,sz,sz);
 }else{
  const gr=ctx.createRadialGradient(-r*.34,-r*.34,r*.1,0,0,r*1.04);
  gr.addColorStop(0,p.c1);gr.addColorStop(.52,p.c2);gr.addColorStop(1,p.c3);
  ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
 }
 // Subtle cute animated eyes & blush blended over the 3D painted sphere
 const ex=r*.25,ey=r*.05,er=Math.max(1.7,r*.085);
 ctx.fillStyle='#1d1533e6';ctx.strokeStyle='#1d1533e6';ctx.lineWidth=Math.max(1.2,r*.06);ctx.lineCap='round';
 if(blink){
  ctx.beginPath();ctx.moveTo(-ex-er,ey);ctx.lineTo(-ex+er,ey);ctx.moveTo(ex-er,ey);ctx.lineTo(ex+er,ey);ctx.stroke();
 }else if(happy>0){
  ctx.beginPath();ctx.arc(-ex,ey,er*.9,Math.PI,0);ctx.stroke();
  ctx.beginPath();ctx.arc(ex,ey,er*.9,Math.PI,0);ctx.stroke();
 }else{
  ctx.beginPath();ctx.arc(-ex,ey,er,0,TAU);ctx.arc(ex,ey,er,0,TAU);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-ex-er*.28,ey-er*.28,er*.38,0,TAU);ctx.arc(ex-er*.28,ey-er*.28,er*.38,0,TAU);ctx.fill();
 }
 ctx.fillStyle='#ff8fa666';
 ctx.beginPath();ctx.ellipse(-r*.44,r*.21,r*.12,r*.065,0,0,TAU);ctx.ellipse(r*.44,r*.21,r*.12,r*.065,0,0,TAU);ctx.fill();
 ctx.beginPath();
 if(happy>0)ctx.arc(0,ey+r*.13,r*.16,0,Math.PI);
 else{ctx.moveTo(-r*.13,ey+r*.16);ctx.quadraticCurveTo(0,ey+r*.29,r*.13,ey+r*.16)}
 ctx.stroke();
 ctx.restore();
}

function renderNextPreview(){
 if(!nextCv||!nextG||!run)return;
 nextG.clearRect(0,0,nextCv.width,nextCv.height);
 const t=run.next,p=TIERS[t],sc=Math.min(1.05,(t===7||t===8?10:12)/p.r)*2;
 drawPlanet(nextG,nextCv.width/2,nextCv.height/2,t,0,sc,0,false);
 const n2=el?.querySelector('.pl-next2');
 if(n2){
  const g2=n2.getContext('2d'),t2=run.next2??0,p2=TIERS[t2],sc2=Math.min(.95,(t2===7||t2===8?9:11)/p2.r)*1.45;
  g2.clearRect(0,0,n2.width,n2.height);
  drawPlanet(g2,n2.width/2,n2.height/2,t2,0,sc2,0,false);
 }
}

function drop(){
 if(state!=='play'||!run||run.dropCd>0)return;
 ensureAudio();
 const p=TIERS[run.cur];
 const x=cl(run.aimX,WALL+p.r,JW-WALL-p.r);
 run.bodies.push({id:run.nextId++,t:run.cur,x,y:DROP_Y,vx:(rnd()-.5)*4,vy:25,ang:0,va:0,age:0,scale:.88,happy:0});
 run.dropCd=.42;
 run.cur=run.next;run.next=run.next2;run.next2=pickSpawnTier();
 sfx(360,220,.08,'triangle',.045);hub.buzz(8);
 renderNextPreview();
}

function stepPhysics(dt){
 const GRAV=980,sub=6,sdt=dt/sub;
 const mergedIds=new Set();
 const spawns=[];
 const leftX=WALL,rightX=JW-WALL,floorY=JH-WALL;
 for(let s=0;s<sub;s++){
  // Integrate
  for(const b of run.bodies){
   if(mergedIds.has(b.id))continue;
   b.vy+=GRAV*sdt;
   b.vx*=.998;b.vy*=.999;
   b.x+=b.vx*sdt;b.y+=b.vy*sdt;
   b.ang+=b.va*sdt;b.va*=.98;
   const r=TIERS[b.t].r;
   if(b.x-r<leftX){b.x=leftX+r;if(b.vx<0){b.vx=-b.vx*.24;b.va+=b.vy*.004}}
   if(b.x+r>rightX){b.x=rightX-r;if(b.vx>0){b.vx=-b.vx*.24;b.va-=b.vy*.004}}
   if(b.y+r>floorY){b.y=floorY-r;if(b.vy>0)b.vy=-b.vy*.18;b.vx*=.94;b.va=b.vx/Math.max(10,r)*.4}
  }
  // Collisions + Merges
  const n=run.bodies.length;
  for(let i=0;i<n;i++){
   const a=run.bodies[i];if(mergedIds.has(a.id))continue;
   const ra=TIERS[a.t].r;
   for(let j=i+1;j<n;j++){
    const b=run.bodies[j];if(mergedIds.has(b.id))continue;
    const rb=TIERS[b.t].r;
    const dx=b.x-a.x,dy=b.y-a.y,minD=ra+rb;
    const d2=dx*dx+dy*dy;
    if(d2>=minD*minD)continue;
    if(a.t===b.t&&a.t<=10){
     mergedIds.add(a.id);mergedIds.add(b.id);
     spawns.push({t:a.t,x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:(a.vx+b.vx)*.35,vy:Math.min(a.vy,b.vy)*.35-65});
     break;
    }
    const dist=Math.sqrt(d2)||.001,nx=dx/dist,ny=dy/dist,overlap=minD-dist;
    const ma=ra*ra,mb=rb*rb,tot=ma+mb;
    const pa=overlap*(mb/tot)*.84,pb=overlap*(ma/tot)*.84;
    a.x-=nx*pa;a.y-=ny*pa;b.x+=nx*pb;b.y+=ny*pb;
    const rvx=b.vx-a.vx,rvy=b.vy-a.vy,vn=rvx*nx+rvy*ny;
    if(vn<0){
     const e=.2,imp=-(1+e)*vn/(1/ma+1/mb);
     a.vx-=imp*nx/ma;a.vy-=imp*ny/ma;
     b.vx+=imp*nx/mb;b.vy+=imp*ny/mb;
     // Tangential spin
     const vt=rvx*-ny+rvy*nx;
     a.va+=vt*.0025;b.va-=vt*.0025;
    }
   }
  }
 }
 if(mergedIds.size){
  run.bodies=run.bodies.filter(b=>!mergedIds.has(b.id));
  for(const sp of spawns){
   if(sp.t===10){
    // Black Hole Singularity → Supernova Sun+Sun Event!
    run.score+=2500;run.suns++;run.slowMo=.30;
    run.blackHole={x:sp.x,y:sp.y,life:1.85,max:1.85,r:155};
    addBurst(sp.x,sp.y,'#d88cff',115,30);
    addText(sp.x,sp.y-18,'블랙홀 생성! +2500','#f0c4ff',22);
    run.shakeTime=.48;sfx(180,680,.55,'sawtooth',.095);hub.buzz(55);
   }else{
    const nt=sp.t+1,p=TIERS[nt];
    run.combo=run.comboTimer>0?run.combo+1:1;run.comboTimer=1.25;
    const bonus=p.pts*(run.combo>1?run.combo:1);
    run.score+=bonus;
    if(nt>run.maxTier)run.maxTier=nt;
    if(nt>d.maxTier)d.maxTier=nt;
    if(run.combo>=3||nt>=8){run.slowMo=Math.max(run.slowMo,.16);sfx(440+nt*45,880+nt*55,.22,'sine',.055)}
    if(nt===10){run.suns++;d.suns=(d.suns||0)+1;addText(sp.x,sp.y-24,'태양 탄생!','#fff494',20)}
    const nb={id:run.nextId++,t:nt,x:cl(sp.x,WALL+p.r,JW-WALL-p.r),y:Math.min(JH-WALL-p.r,sp.y),vx:sp.vx,vy:sp.vy,ang:0,va:(rnd()-.5)*1.2,age:.2,scale:1.28,happy:1.1};
    run.bodies.push(nb);
    addBurst(nb.x,nb.y,p.c2,p.r,12+nt*2);
    if(nt>=5){
     run.rings.push({x:nb.x,y:nb.y,r:p.r*.25,maxR:p.r*2.8,col:'#fff3b0',life:.46,max:.46});
     run.shakeTime=Math.max(run.shakeTime,.12+(nt-5)*.035);
    }
    addText(nb.x,nb.y-p.r*.5,(run.combo>1?run.combo+'연쇄 ':'')+'+'+bonus,p.c1,run.combo>1?16:13);
    sfx(280+nt*58,420+nt*82,.14,'sine',.06);hub.buzz(14+nt*2);
   }
  }
  if(run.score>d.best)d.best=run.score;
  typeof festival!=='undefined'&&festival.progress?.(24,run.score);
  save();renderHud();
 }
}

function step(dt){
 clock+=dt;
 if(state!=='play'||!run)return;
 const rawDt=dt;
 if(run.slowMo>0){run.slowMo=Math.max(0,run.slowMo-rawDt);dt*=.34}
 if(run.dropCd>0)run.dropCd=Math.max(0,run.dropCd-rawDt);
 if(run.comboTimer>0)run.comboTimer=Math.max(0,run.comboTimer-rawDt);
 if(run.shakeTime>0)run.shakeTime=Math.max(0,run.shakeTime-rawDt);
 // Active Black Hole Vortex pulls nearby planets & absorbs tiny debris!
 if(run.blackHole){
  const bh=run.blackHole;bh.life-=rawDt;
  for(let i=run.bodies.length-1;i>=0;i--){
   const b=run.bodies[i],dx=bh.x-b.x,dy=bh.y-b.y,dd=Math.hypot(dx,dy)||1;
   if(dd<bh.r){
    const pull=(1-dd/bh.r)*460;
    b.vx+=dx/dd*pull*dt;b.vy+=dy/dd*pull*dt;
   }
   if(b.t<=1&&dd<28){
    run.score+=80;addBurst(b.x,b.y,'#d88cff',18,120);addText(b.x,b.y,'+80','#f0b8ff',13);
    run.bodies.splice(i,1);
   }
  }
  if(bh.life<=0){
   addBurst(bh.x,bh.y,'#fff382',130,36);
   addText(bh.x,bh.y,'초신성 폭발!','#fff8a6',24);
   for(const b of run.bodies){
    const dx=b.x-bh.x,dy=b.y-bh.y,dd=Math.hypot(dx,dy)||1;
    if(dd<190){b.vx+=dx/dd*220;b.vy+=dy/dd*180-120}
   }
   run.shakeTime=.52;sfx(240,980,.45,'sawtooth',.09);hub.buzz(55);
   run.blackHole=null;renderHud();
  }
 }
 for(const b of run.bodies){
  b.age+=dt;
  b.scale+=(1-b.scale)*Math.min(1,dt*10);
  if(b.happy>0)b.happy=Math.max(0,b.happy-dt);
 }
 stepPhysics(dt);
 // Fair danger line check
 let over=false;
 for(const b of run.bodies){
  if(b.age>.95&&b.y-TIERS[b.t].r<DANGER_Y){over=true;break}
 }
 if(over){
  run.danger+=dt;
  if(run.danger>=2.6){
   if(run.score>d.best)d.best=run.score;
   d.games=(d.games||0)+1;d.run=null;save();
   sfx(240,80,.4,'sawtooth',.08);hub.buzz(50);
   state='over';renderSheet();return;
  }
 }else{
  run.danger=Math.max(0,run.danger-dt*1.8);
 }
 for(let i=run.parts.length-1;i>=0;i--){
  const p=run.parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=240*dt;p.life-=dt;if(p.life<=0)run.parts.splice(i,1);
 }
 for(let i=run.rings.length-1;i>=0;i--){run.rings[i].life-=dt;if(run.rings[i].life<=0)run.rings.splice(i,1)}
 for(let i=run.texts.length-1;i>=0;i--){run.texts[i].y-=34*dt;run.texts[i].life-=dt;if(run.texts[i].life<=0)run.texts.splice(i,1)}
}

function predictDropY(ax,r){
 let y=JH-WALL-r;
 for(const b of run.bodies){
  const br=TIERS[b.t].r,dx=ax-b.x,sumR=r+br;
  if(Math.abs(dx)<sumR){
   const hitY=b.y-Math.sqrt(sumR*sumR-dx*dx);
   if(hitY<y&&hitY>=DROP_Y)y=hitY;
  }
 }
 return Math.max(DROP_Y+4,y);
}
function draw(){
 if(!cv||!run)return;
 g.clearRect(0,0,JW,JH);
 const sx=run.shakeTime>0?Math.sin(clock*55)*run.shakeTime*14:0;
 const sy=run.shakeTime>0?Math.cos(clock*48)*run.shakeTime*8:0;
 g.save();g.translate(sx,sy);

 // Ambient twinkling stars behind glass jar
 for(const s of stars){
  g.globalAlpha=.25+.35*Math.sin(clock*2+s.p);g.fillStyle='#dce8ff';
  g.beginPath();g.arc(s.x,s.y,s.s,0,TAU);g.fill();
 }
 g.globalAlpha=1;

 // Glass jar background
 const jg=g.createLinearGradient(0,TOP_PAD,0,JH);
 jg.addColorStop(0,'rgba(26,31,72,.52)');jg.addColorStop(1,'rgba(12,16,42,.88)');
 g.fillStyle=jg;
 g.beginPath();g.roundRect(WALL-2,TOP_PAD,JW-(WALL-2)*2,JH-TOP_PAD-2,[4,4,22,22]);g.fill();

 // Luminous starlight drop beam & predicted landing halo
 if(state==='play'&&run.dropCd<=.08){
  const curP=TIERS[run.cur],ax=cl(run.aimX,WALL+curP.r,JW-WALL-curP.r);
  const landY=predictDropY(ax,curP.r),haloR=curP.r*.94;
  const beamEnd=Math.max(DROP_Y+curP.r*.3,landY-haloR);
  g.save();
  const bg=g.createLinearGradient(ax,DROP_Y,ax,beamEnd);
  bg.addColorStop(0,curP.c1+'44');bg.addColorStop(.6,curP.c2+'1f');bg.addColorStop(1,curP.c1+'38');
  g.fillStyle=bg;
  g.fillRect(ax-Math.max(4,curP.r*.38),DROP_Y+curP.r*.3,Math.max(8,curP.r*.76),Math.max(0,beamEnd-DROP_Y-curP.r*.3));
  g.strokeStyle='rgba(255,238,168,.55)';g.lineWidth=1.5;g.setLineDash([5,6]);
  g.beginPath();g.moveTo(ax,DROP_Y+curP.r);g.lineTo(ax,beamEnd);g.stroke();g.setLineDash([]);
  // Predicted landing halo
  const pulse=.42+.22*Math.sin(clock*7);
  g.strokeStyle=curP.c1;g.globalAlpha=pulse;g.lineWidth=1.8;
  g.beginPath();g.arc(ax,landY,haloR,0,TAU);g.stroke();
  g.fillStyle=curP.c2;g.globalAlpha=.12;g.fill();
  g.restore();
  drawPlanet(g,ax,DROP_Y,run.cur,0,1,0,false);
 }

 // Danger line
 {
  const warn=run.danger>0,pulse=warn?.55+.45*Math.sin(clock*12):.22;
  g.save();g.strokeStyle=warn?'rgba(255,92,130,'+pulse+')':'rgba(255,214,132,'+pulse+')';
  g.lineWidth=warn?2.8:1.8;g.setLineDash([7,6]);
  g.beginPath();g.moveTo(WALL+2,DANGER_Y);g.lineTo(JW-WALL-2,DANGER_Y);g.stroke();g.setLineDash([]);
  if(warn){
   g.fillStyle='#ff8fa8';g.font='800 12px system-ui';g.textAlign='center';
   g.fillText('위험! '+(2.6-run.danger).toFixed(1)+'초',JW/2,DANGER_Y-6);
  }
  g.restore();
 }

 // Planets inside jar
 const blink=(clock%4.2)<.12;
 if(run.blackHole){
  const bh=run.blackHole,a=Math.min(1,bh.life/.45);
  g.save();g.translate(bh.x,bh.y);g.globalAlpha=a;
  const vg=g.createRadialGradient(0,0,8,0,0,bh.r);
  vg.addColorStop(0,'rgba(8,0,22,.96)');vg.addColorStop(.32,'rgba(148,54,242,.6)');vg.addColorStop(.75,'rgba(255,180,90,.18)');vg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=vg;g.beginPath();g.arc(0,0,bh.r,0,TAU);g.fill();
  g.rotate(clock*5.5);g.strokeStyle='#ffe28acc';g.lineWidth=3.2;
  for(let k=0;k<3;k++){g.rotate(TAU/3);g.beginPath();g.arc(0,0,34+k*18,0,Math.PI*1.15);g.stroke()}
  g.fillStyle='#06010f';g.strokeStyle='#e8a8ff';g.lineWidth=2.5;g.beginPath();g.arc(0,0,22,0,TAU);g.fill();g.stroke();
  g.restore();
 }
 for(const b of run.bodies){
  drawPlanet(g,b.x,b.y,b.t,b.ang,b.scale,b.happy,blink&&(b.id%3===0));
 }

 // Rings & particles
 for(const r of run.rings){
  const a=r.life/r.max;
  g.strokeStyle=r.col;g.globalAlpha=a*.9;g.lineWidth=3+a*4;
  g.beginPath();g.arc(r.x,r.y,r.r+(r.maxR-r.r)*(1-a),0,TAU);g.stroke();
 }
 g.globalAlpha=1;
 for(const p of run.parts){
  g.globalAlpha=Math.max(0,p.life/p.max);g.fillStyle=p.col;
  g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill();
 }
 g.globalAlpha=1;

 // Ornate cosmic observatory glass & brushed-gold jar rim
 const rimCol=run.danger>0?'rgba(255,95,138,.95)':'rgba(255,214,132,.68)';
 g.strokeStyle=rimCol;g.lineWidth=4.5;
 g.beginPath();g.moveTo(WALL-2,TOP_PAD);g.lineTo(WALL-2,JH-22);g.quadraticCurveTo(WALL-2,JH-4,22,JH-4);
 g.lineTo(JW-22,JH-4);g.quadraticCurveTo(JW-WALL+2,JH-4,JW-WALL+2,JH-22);g.lineTo(JW-WALL+2,TOP_PAD);g.stroke();
 g.strokeStyle='rgba(155,220,255,.35)';g.lineWidth=2;
 g.beginPath();g.moveTo(WALL+5,TOP_PAD+10);g.lineTo(WALL+5,JH-34);g.stroke();
 g.beginPath();g.moveTo(WALL-9,TOP_PAD);g.lineTo(WALL+6,TOP_PAD);g.moveTo(JW-WALL-6,TOP_PAD);g.lineTo(JW-WALL+9,TOP_PAD);g.stroke();

 // Combo Pill inside jar when chaining merges
 if(run.combo>=2&&run.comboTimer>0){
  g.save();
  const a=Math.min(1,run.comboTimer/.35),pop=1+Math.max(0,run.comboTimer-.95)*.5;
  g.translate(JW/2,TOP_PAD+30);g.scale(pop,pop);g.globalAlpha=a;
  g.fillStyle='#2a1a4de6';g.strokeStyle='#ffe07ee0';g.lineWidth=1.8;
  g.beginPath();g.roundRect(-52,-13,104,26,13);g.fill();g.stroke();
  g.font='900 13px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#ffe896';g.fillText('✦ '+run.combo+'연쇄 ×'+run.combo,0,1);
  g.restore();
 }

 // Floating score texts
 g.textAlign='center';g.textBaseline='middle';
 for(const t of run.texts){
  g.globalAlpha=Math.max(0,t.life/t.max);
  g.font='900 '+t.sz+'px system-ui';g.strokeStyle='#100d26';g.lineWidth=3.5;g.strokeText(t.txt,t.x,t.y);
  g.fillStyle=t.col;g.fillText(t.txt,t.x,t.y);
 }
 g.globalAlpha=1;g.restore();
}

function resize(){
 if(!el||!cv)return;
 const stage=el.querySelector('.pl-stage');
 const sw=Math.max(200,(stage.clientWidth||innerWidth)-8),sh=Math.max(260,(stage.clientHeight||innerHeight-180)-8);
 scale=Math.min(sw/JW,sh/JH);
 dpr=window.hanpanDpr(2.5,devicePixelRatio||1);
 const cw=Math.round(JW*scale),ch=Math.round(JH*scale);
 cv.style.width=cw+'px';cv.style.height=ch+'px';
 cv.width=Math.max(1,Math.round(cw*dpr));cv.height=Math.max(1,Math.round(ch*dpr));
 g.setTransform(scale*dpr,0,0,scale*dpr,0,0);
}

function renderHud(){
 if(!hudEl||!run)return;
 hudEl.querySelector('.pl-score b').textContent=run.score;
 hudEl.querySelector('.pl-score small').textContent='점수 · 최고 '+d.best;
 if(footEl){
  const hi=Math.max(run.maxTier||0,d.maxTier||0);
  footEl.querySelectorAll('.pl-evo img').forEach((im,i)=>{
   im.classList.toggle('discovered',i<=hi);
   im.classList.toggle('latest',i===run.maxTier&&run.maxTier>0);
  });
 }
}
function renderSkills(){
 if(!footEl||!run)return;
 const sk=footEl.querySelector('[data-sk="shake"]'),sw=footEl.querySelector('[data-sk="swap"]');
 if(sk){sk.querySelector('em').textContent=run.shakes;sk.disabled=run.shakes<=0||!run.bodies.length}
 if(sw){sw.querySelector('em').textContent=run.swaps;sw.disabled=run.swaps<=0}
}

function renderSheet(){
 if(!sheetEl)return;
 if(state==='play'){sheetEl.hidden=true;return}
 sheetEl.hidden=false;
 if(state==='title'){
  const hasRun=d.run&&Array.isArray(d.run.bodies)&&d.run.bodies.length>0;
  sheetEl.innerHTML=`<div class="pl-card">
   <div class="pl-nav"><button data-act="leave">목록</button><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button></div>
   <img class="pl-crest" src="planet-icon.webp" alt="">
   <small class="eyebrow">PLANET MERGE</small><h2>행성 합체</h2>
   <div class="pl-stats-grid"><div><b>${d.best}</b><small>최고 점수</small></div><div><b>${TIERS[cl(d.maxTier||0,0,10)].name}</b><small>최고 행성</small></div><div><b>${d.suns||0}</b><small>태양 완성</small></div></div>
   ${hasRun?'<button class="resume" data-act="resumeRun">이어하기 · '+(d.run.score||0)+'점</button>':''}
   <button class="go" data-act="start">${hasRun?'새로 시작':'게임 시작'}</button>
   <div class="pl-tip">드래그로 조준해 떨어뜨리세요 · 같은 행성끼리 닿으면 진화!</div>
  </div>`;
 }else if(state==='pause'){
  sheetEl.innerHTML=`<div class="pl-card">
   <small class="eyebrow">PAUSED</small><h3>잠시 쉬기</h3>
   <div class="pl-stats-grid"><div><b>${run.score}</b><small>점수</small></div><div><b>${d.best}</b><small>최고</small></div><div><b>${TIERS[run.maxTier].name}</b><small>최고 행성</small></div></div>
   <button class="go" data-act="resume">계속하기</button>
   <div class="pl-row"><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button><button data-act="start">다시 시작</button><button data-act="title">게임 메뉴</button></div>
  </div>`;
 }else if(state==='over'){
  sheetEl.innerHTML=`<div class="pl-card">
   <small class="eyebrow">GAME OVER</small><h2>우주병 가득 참!</h2>
   <div class="pl-stats-grid"><div><b>${run.score}</b><small>점수</small></div><div><b>${d.best}</b><small>최고</small></div><div><b>${TIERS[run.maxTier].name}</b><small>최고 행성</small></div></div>
   <button class="go" data-act="start">다시 도전</button>
   <div class="pl-row"><button data-act="title">게임 메뉴</button><button data-act="leave">목록</button></div>
  </div>`;
 }
 sheetEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const act=b.dataset.act;
  if(act==='leave')leave();
  else if(act==='mute'){d.mute=!d.mute;save();renderSheet()}
  else if(act==='start'){ensureAudio();d.run=null;save();run=newRun();state='play';resize();renderHud();renderSkills();renderNextPreview();sheetEl.hidden=true;last=performance.now()}
  else if(act==='resumeRun'){ensureAudio();run=restoreRun(d.run);state='play';resize();renderHud();renderSkills();renderNextPreview();sheetEl.hidden=true;last=performance.now()}
  else if(act==='resume'){ensureAudio();state='play';sheetEl.hidden=true;last=performance.now()}
  else if(act==='title'){persistRun();state='title';renderSheet()}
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
function onPause(){if(!el)return;hiddenPause=true;dragging=false;persistRun();ac?.suspend?.().catch(()=>{});if(state==='play'){state='pause';renderSheet()}}
function onVis(){if(document.hidden)onPause();else if(el){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}
function onFocus(){if(el&&!document.hidden){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}

function pointerX(e){
 const r=cv.getBoundingClientRect();
 return (e.clientX-r.left)/Math.max(.1,scale);
}

function open(){
 if(el)return;
 loadData();initStars();screen='planet';hiddenPause=false;dragging=false;run=d.run?restoreRun(d.run):newRun();state='title';
 el=document.createElement('div');el.id='planet';
 const evo=TIERS.map((p,i)=>'<img src="pl-'+i+'.webp" alt="'+p.name+'" title="'+p.name+'" style="width:'+(13+i*1.3)+'px;height:'+(13+i*1.3)+'px">').join('');
 el.innerHTML=`<div class="pl-hud"><button data-act="pause" aria-label="일시정지">❚❚</button><div class="pl-hud-mid"><div class="pl-score"><small>점수 · 최고 0</small><b>0</b></div><div class="pl-next"><small>다음 · +1</small><div class="pl-next-row"><canvas width="64" height="64"></canvas><canvas class="pl-next2" width="42" height="42"></canvas></div></div></div><button data-act="leave">목록</button></div>
  <div class="pl-stage"><canvas></canvas></div>
  <div class="pl-foot"><div class="pl-skills"><button data-sk="shake">흔들기 <em>3</em></button><button data-sk="swap">교체 <em>3</em></button></div><div class="pl-evo">${evo}</div></div>
  <div class="pl-sheet"></div>`;
 document.body.append(el);
 cv=el.querySelector('.pl-stage canvas');g=cv.getContext('2d');
 nextCv=el.querySelector('.pl-next canvas');nextG=nextCv.getContext('2d');
 hudEl=el.querySelector('.pl-hud');footEl=el.querySelector('.pl-foot');sheetEl=el.querySelector('.pl-sheet');
 hudEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act==='pause'&&state==='play'){dragging=false;persistRun();state='pause';renderSheet()}
  else if(b.dataset.act==='leave'){persistRun();leave()}
 };
 footEl.onclick=e=>{
  const b=e.target.closest('button');if(!b||state!=='play'||!run)return;
  ensureAudio();
  if(b.dataset.sk==='shake'&&run.shakes>0&&run.bodies.length){
   run.shakes--;run.shakeTime=.42;
   for(const body of run.bodies){body.vx+=(rnd()-.5)*210;body.vy-=110+rnd(90)}
   sfx(150,90,.22,'sawtooth',.06);hub.buzz(35);renderSkills();
  }else if(b.dataset.sk==='swap'&&run.swaps>0){
   run.swaps--;[run.cur,run.next]=[run.next,run.cur];
   sfx(480,680,.1,'triangle',.045);hub.buzz(12);renderSkills();renderNextPreview();
  }
 };
 cv.onpointerdown=e=>{
  if(state!=='play'||!run)return;
  dragging=true;run.aimX=pointerX(e);
  try{cv.setPointerCapture(e.pointerId)}catch{}
 };
 cv.onpointermove=e=>{
  if(!dragging||state!=='play'||!run)return;
  run.aimX=pointerX(e);
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
  if(!dragging)return;
  dragging=false;
  if(e.type==='pointerup'&&state==='play')drop();
 };
 window.addEventListener('resize',resize);
 resize();renderHud();renderSkills();renderNextPreview();renderSheet();
 last=performance.now();raf=requestAnimationFrame(frame);
}

function leave(){
 if(state!=='over'&&run&&run.bodies.length)persistRun();
 cancelAnimationFrame(raf);window.removeEventListener('resize',resize);
 ac?.suspend?.().catch(()=>{});el?.remove();el=cv=g=nextCv=nextG=hudEl=footEl=sheetEl=run=null;dragging=false;state='closed';hiddenPause=false;home();
}
function back(){
 if(state==='title'){leave();return true}
 if(state==='play'){dragging=false;persistRun();state='pause';renderSheet();return true}
 if(state==='pause'){state='play';sheetEl.hidden=true;last=performance.now();return true}
 if(state==='over'){run=newRun();state='title';renderSheet();return true}
 return false;
}

window.addEventListener('hanpanPause',onPause);
window.addEventListener('focus',onFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)onPause();else onVis()});
return {playing:()=>state==='play',open,back,card,best:()=>read().best||0};
})();
