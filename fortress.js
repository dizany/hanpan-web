const fortress=(()=>{
 const KEY='hanpan.fortress1',WORLD_W=1440,WORLD_H=680,WATER_Y=626,GRAVITY=380,TAU=Math.PI*2;
 const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a,ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
 const card=()=>collectionCard('fortressOpen','포트리스','바람을 읽고 지형을 부수는 턴제 포격전','fortress.open()',
  '<rect x="10" y="10" width="60" height="60" rx="14" fill="#183254" stroke="#ffd478" stroke-opacity=".6"/>'+
  '<path d="M10 56 Q28 45 45 53 T70 50 L70 70 L10 70Z" fill="#3a6b48"/>'+
  '<rect x="21" y="42" width="22" height="9" rx="4" fill="#4698ff"/>'+
  '<line x1="34" y1="42" x2="49" y2="30" stroke="#ffd670" stroke-width="4" stroke-linecap="round"/>'+
  '<circle cx="57" cy="23" r="6" fill="#ff7838"/>').replace('종목 선택','게임 시작');

 const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
 const d={tank:0,mode:'campaign',stage:0,map:0,diff:1,team:0,wins:0,games:0,bestScore:0,stars:{},mute:false,...read()};
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};

 const TANKS=[
  {id:'cannon',name:'캐논',role:'균형 · 고폭탄',col:'#4ca4ff',trim:'#cde6ff',hp:115,move:130,minAng:12,maxAng:80,
   w0:{name:'고폭탄',dmg:34,rad:35,col:'#ffb84d',spd:1,trail:'#ffdf8a',desc:'안정적인 표준 포탄'},
   w1:{name:'중포탄',dmg:50,rad:50,col:'#ff6b3d',spd:.94,cool:2,trail:'#ff935c',desc:'강력한 대형 크레이터'}},
  {id:'missile',name:'미사일',role:'정밀 · 유도탄',col:'#42e3b8',trim:'#c7ffef',hp:100,move:140,minAng:15,maxAng:84,
   w0:{name:'탄도탄',dmg:29,rad:28,col:'#6bf5ff',spd:1.06,trail:'#9cfaff',desc:'빠르고 정확한 직선 탄도'},
   w1:{name:'유도탄',dmg:39,rad:32,col:'#ff7ae8',spd:1,cool:2,homing:275,trail:'#ffb3f2',desc:'정점 이후 적을 자동 추적'}},
  {id:'multi',name:'멀티',role:'3연발 · 산탄',col:'#ffb347',trim:'#ffe8b8',hp:105,move:135,minAng:15,maxAng:82,
   w0:{name:'3발 산탄',dmg:15,rad:24,col:'#ffd266',spd:1,spread:3,trail:'#ffe599',desc:'부채꼴 3발 동시 포격'},
   w1:{name:'집중 연사',dmg:17,rad:26,col:'#ff8a3d',spd:1.02,burst:3,cool:2,trail:'#ffb67a',desc:'같은 궤도로 3연속 발사'}},
  {id:'laser',name:'레이저',role:'바람무시 · 관통',col:'#c07aff',trim:'#ecd4ff',hp:98,move:145,minAng:5,maxAng:85,
   w0:{name:'이온 빔',dmg:35,rad:26,col:'#d69eff',spd:1.36,noWind:true,pierce:18,trail:'#ecc9ff',desc:'바람을 무시하고 지형 18px 관통'},
   w1:{name:'궤도 레이저',dmg:48,rad:40,col:'#ff54b0',spd:1.25,noWind:true,orbital:true,cool:3,trail:'#ff9ad0',desc:'목표 상공에서 수직 궤도 타격'}},
  {id:'bungee',name:'번지',role:'굴착 · 낙사유도',col:'#ff6b78',trim:'#ffd0d5',hp:118,move:120,minAng:18,maxAng:84,
   w0:{name:'드릴 굴착탄',dmg:22,rad:58,col:'#ff825c',spd:.95,trail:'#ffb094',desc:'발밑을 깊게 파내는 초대형 크레이터'},
   w1:{name:'충격파탄',dmg:30,rad:48,col:'#ffdf5e',spd:1,knock:275,cool:2,trail:'#fff0a8',desc:'적을 공중으로 띄워 번지 유도'}},
  {id:'meteor',name:'메테오',role:'유성우 · 소이탄',col:'#ff7e42',trim:'#ffd9bf',hp:108,move:125,minAng:22,maxAng:85,
   w0:{name:'화염 소이탄',dmg:32,rad:33,col:'#ff6a2b',spd:1,ember:4,trail:'#ff9e66',desc:'착탄 시 불꽃 파편 4개 비산'},
   w1:{name:'5연발 유성우',dmg:17,rad:27,col:'#ff4d79',spd:.98,meteor:5,cool:3,trail:'#ff8fab',desc:'상공에서 5발 유성으로 분열 낙하'}}
 ];

 const MAPS=[
  {id:'canyon',name:'녹색 협곡',sky:['#1e4c82','#5ca4d6','#c8e9fa'],top:'#5dc964',dirt:'#704e36',rock:'#483328',water:'#1f7ec9',foam:'#9de8ff',amb:'#fff'},
  {id:'neon',name:'네온 요새',sky:['#0b1129','#1b2554','#382a6b'],top:'#3beeff',dirt:'#212b4a',rock:'#121830',water:'#133669',foam:'#64f5ff',amb:'#8beeff'},
  {id:'volcano',name:'화산 분화구',sky:['#260c11','#6b211a','#c95328'],top:'#c94a2b',dirt:'#3d2726',rock:'#241618',water:'#d94316',foam:'#ffbe54',amb:'#ff9c54'},
  {id:'glacier',name:'빙하 설원',sky:['#0c223b','#244e7a','#6ea8c9'],top:'#eef9ff',dirt:'#5c83a6',rock:'#395878',water:'#184d7a',foam:'#d9f7ff',amb:'#e6f8ff'}
 ];

 const STAGES=[
  {name:'1. 첫 출격',map:0,enemies:[0],wind:2,hpMul:.78,ai:0,desc:'바람이 약한 녹색 협곡 · 기본 포격 연습'},
  {name:'2. 협곡의 추격자',map:0,enemies:[1],wind:5,hpMul:.9,ai:1,desc:'유도 미사일을 쏘는 적과의 1:1 대결'},
  {name:'3. 쌍둥이 화망',map:1,enemies:[0,2],wind:6,hpMul:.88,ai:1,desc:'네온 요새 1:2 전투 · 각도와 엄폐 활용'},
  {name:'4. 번지 절벽',map:2,enemies:[4,0],wind:8,hpMul:.95,ai:1,desc:'화산 용암 위 절벽 · 지형 파괴 낙사 주의'},
  {name:'5. 팀워크 2:2',map:0,enemies:[1,3],ally:0,wind:7,hpMul:1,ai:1,desc:'아군 캐논과 함께 2:2 협곡 팀전'},
  {name:'6. 이온 포탑대',map:1,enemies:[3,2],ally:1,wind:9,hpMul:1.05,ai:2,desc:'네온 요새 정예 레이저·멀티 부대'},
  {name:'7. 화산 대격돌',map:2,enemies:[5,4],ally:2,wind:10,hpMul:1.1,ai:2,desc:'메테오와 번지가 맞붙는 화산 결전'},
  {name:'8. 설원의 3인조',map:3,enemies:[1,3,2],ally:4,wind:11,hpMul:1,ai:2,desc:'거센 바람이 부는 빙하 설원 2:3 열세전'},
  {name:'9. 강철 사령부',map:1,enemies:[5,3,1],ally:5,wind:11,hpMul:1.12,ai:2,desc:'네온 요새 최정예 3기 요격'},
  {name:'10. 타이탄 보스전',map:2,enemies:[5,4],ally:1,boss:true,wind:12,hpMul:1.2,ai:3,desc:'HP 195 초대형 타이탄 보스 + 호위대 결전'}
 ];

 const ITEMS=[
  {id:'double',name:'×2 더블',desc:'이번 턴 2연속 사격'},
  {id:'power',name:'+35% 화력',desc:'이번 턴 공격력·범위 강화'},
  {id:'heal',name:'수리 +35',desc:'즉시 내 탱크 체력 35 회복'},
  {id:'tele',name:'이동탄',desc:'다음 탄 착탄 위치로 순간이동'}
 ];

 let el,cv,g,hudEl,dockEl,sheetEl,bannerEl,raf=0,last=0,state='closed',ac=null,run=null,hiddenPause=false;
 let W=800,H=480,dpr=1,solid=new Uint8Array(WORLD_W*WORLD_H),tCv,tCtx;
 const keys=new Set();

 function sfx(kind){
  if(d.mute||!hub.sound())return;
  try{
   ac??=new AudioContext();ac.resume?.().catch(()=>{});
   const now=ac.currentTime;
   const tone=(f1,f2,len,type='sine',vol=.06,delay=0)=>{
    const o=ac.createOscillator(),a=ac.createGain(),t=now+delay;
    o.type=type;o.frequency.setValueAtTime(f1,t);
    if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+len);
    a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(vol,t+.01);
    a.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(a).connect(ac.destination);o.start(t);o.stop(t+len+.02);
   };
   const noiseBurst=(len,freq,vol=.09,delay=0)=>{
    const sr=ac.sampleRate,buf=ac.createBuffer(1,Math.floor(sr*len),sr),ch=buf.getChannelData(0);
    for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*Math.exp(-i/(ch.length*.35));
    const src=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain(),t=now+delay;
    src.buffer=buf;f.type='lowpass';f.frequency.setValueAtTime(freq,t);
    a.gain.setValueAtTime(vol,t);a.gain.exponentialRampToValueAtTime(.0001,t+len);
    src.connect(f).connect(a).connect(ac.destination);src.start(t);
   };
   if(kind==='fire'){tone(190,52,.22,'sawtooth',.08);noiseBurst(.18,900,.09)}
   else if(kind==='laser'){tone(980,240,.24,'sawtooth',.07);tone(1480,440,.18,'sine',.04)}
   else if(kind==='boom'){tone(110,28,.34,'triangle',.11);noiseBurst(.38,680,.13)}
   else if(kind==='hit'){tone(260,90,.16,'square',.07);noiseBurst(.16,1200,.08)}
   else if(kind==='bungi'){tone(420,90,.42,'sine',.08);noiseBurst(.4,520,.1)}
   else if(kind==='item'){tone(520,880,.12,'triangle',.06);tone(780,1180,.14,'triangle',.05,.07)}
   else if(kind==='move'){tone(120,105,.05,'triangle',.022)}
   else if(kind==='tick'){tone(740,740,.04,'sine',.035)}
   else if(kind==='win'){[523,659,784,1046].forEach((f,i)=>tone(f,f*1.02,.18,'triangle',.06,i*.09))}
   else if(kind==='lose'){[392,330,262,196].forEach((f,i)=>tone(f,f*.96,.22,'sawtooth',.05,i*.11))}
  }catch{}
 }

 function makeTerrain(mapIdx,seedOffset=0){
  const m=MAPS[mapIdx];
  if(!tCv){tCv=document.createElement('canvas');tCv.width=WORLD_W;tCv.height=WORLD_H;tCtx=tCv.getContext('2d')}
  solid.fill(0);
  tCtx.clearRect(0,0,WORLD_W,WORLD_H);
  const p1=rnd(TAU)+seedOffset,p2=rnd(TAU)+seedOffset*1.7,p3=rnd(TAU);
  const heights=new Float32Array(WORLD_W);
  for(let x=0;x<WORLD_W;x++){
   const nx=x/WORLD_W;
   const edgeBowl=Math.pow(Math.abs(nx-.5)*2,2.4)*95;
   const valley=Math.sin(nx*Math.PI*2.2+p1)*78+Math.sin(nx*Math.PI*5.4+p2)*42+Math.cos(nx*Math.PI*11+p3)*18;
   let y=410-edgeBowl+valley;
   // Carve a dramatic central canyon/pit in volcano & canyon maps for thrilling bungee play
   if(mapIdx===2&&Math.abs(nx-.5)<.11)y+=95*(1-Math.abs(nx-.5)/.11);
   if(mapIdx===1&&Math.abs(nx-.5)<.22)y=Math.min(y,380+Math.abs(nx-.5)*140);
   heights[x]=cl(Math.round(y),215,WATER_Y-16);
  }
  // Draw stratified terrain into offscreen canvas & solid bitmap
  const grad=tCtx.createLinearGradient(0,200,0,WORLD_H);
  grad.addColorStop(0,m.dirt);grad.addColorStop(.45,m.rock);grad.addColorStop(1,'#0c0910');
  tCtx.beginPath();tCtx.moveTo(0,WORLD_H);
  for(let x=0;x<WORLD_W;x++)tCtx.lineTo(x,heights[x]);
  tCtx.lineTo(WORLD_W,WORLD_H);tCtx.closePath();
  tCtx.fillStyle=grad;tCtx.fill();

  // Geological strata, bevelled boulders, and theme-specific underground veins
  tCtx.save();tCtx.clip();
  for(let band=0;band<8;band++){
   tCtx.strokeStyle=band%2?'rgba(255,255,255,0.055)':'rgba(0,0,0,0.22)';
   tCtx.lineWidth=band%2?4:9;
   tCtx.beginPath();
   for(let x=0;x<WORLD_W;x+=12){
    const y=heights[x]+24+band*38+Math.sin(x*.016+band*1.3)*12;
    x?tCtx.lineTo(x,y):tCtx.moveTo(x,y);
   }
   tCtx.stroke();
  }
  // Bevelled rocks & pebbles embedded in earth
  for(let i=0;i<220;i++){
   const rx=rnd(WORLD_W),ry=heights[Math.floor(rx)]+18+rnd(250);
   const rw=4+rnd(13),rh=2.5+rnd(6),ang=rnd(Math.PI);
   tCtx.fillStyle='rgba(0,0,0,0.26)';
   tCtx.beginPath();tCtx.ellipse(rx+1,ry+1.8,rw,rh,ang,0,TAU);tCtx.fill();
   tCtx.fillStyle=i%3?'rgba(255,255,255,0.06)':'rgba(255,255,255,0.11)';
   tCtx.beginPath();tCtx.ellipse(rx,ry,rw,rh,ang,0,TAU);tCtx.fill();
  }
  // Theme underground veins: Neon circuits / Volcano magma cracks / Glacier ice veins
  if(mapIdx===1){
   tCtx.strokeStyle='rgba(59,238,255,0.22)';tCtx.lineWidth=1.6;
   for(let i=0;i<28;i++){
    const cx=rnd(WORLD_W),cy=heights[Math.floor(cx)]+30+rnd(180);
    const len=24+rnd(55);
    tCtx.beginPath();tCtx.moveTo(cx,cy);tCtx.lineTo(cx+len,cy);tCtx.lineTo(cx+len+14,cy+14);tCtx.stroke();
    tCtx.fillStyle='rgba(140,250,255,0.45)';tCtx.beginPath();tCtx.arc(cx,cy,2.2,0,TAU);tCtx.fill();
   }
  }else if(mapIdx===2){
   tCtx.strokeStyle='rgba(255,105,35,0.34)';tCtx.lineWidth=2;
   for(let i=0;i<24;i++){
    let cx=rnd(WORLD_W),cy=heights[Math.floor(cx)]+35+rnd(190);
    tCtx.beginPath();tCtx.moveTo(cx,cy);
    for(let s=0;s<4;s++){cx+=(rnd(2)-1)*22;cy+=14+rnd(18);tCtx.lineTo(cx,cy)}
    tCtx.stroke();
   }
  }else if(mapIdx===3){
   tCtx.strokeStyle='rgba(210,248,255,0.16)';tCtx.lineWidth=3;
   for(let i=0;i<24;i++){
    const cx=rnd(WORLD_W),cy=heights[Math.floor(cx)]+24+rnd(190);
    tCtx.beginPath();tCtx.moveTo(cx,cy);tCtx.lineTo(cx+28,cy+22);tCtx.stroke();
   }
  }
  tCtx.restore();

  // Top surface crust (ambient occlusion shadow + main crust + crisp rim highlight)
  tCtx.lineWidth=14;tCtx.strokeStyle='rgba(0,0,0,0.42)';tCtx.lineCap='round';tCtx.lineJoin='round';
  tCtx.beginPath();
  for(let x=0;x<WORLD_W;x+=4){x?tCtx.lineTo(x,heights[x]+6):tCtx.moveTo(x,heights[x]+6)}
  tCtx.stroke();
  tCtx.lineWidth=8.5;tCtx.strokeStyle=m.top;
  tCtx.beginPath();
  for(let x=0;x<WORLD_W;x+=4){x?tCtx.lineTo(x,heights[x]+1.5):tCtx.moveTo(x,heights[x]+1.5)}
  tCtx.stroke();
  tCtx.lineWidth=2.4;tCtx.strokeStyle='rgba(255,255,255,0.42)';
  tCtx.beginPath();
  for(let x=0;x<WORLD_W;x+=4){x?tCtx.lineTo(x,heights[x]-2):tCtx.moveTo(x,heights[x]-2)}
  tCtx.stroke();

  // Surface destructible props (grass tufts / neon nodes / obsidian spikes / ice crystals)
  for(let x=14;x<WORLD_W-14;x+=12){
   const y=heights[x];
   if(mapIdx===0){
    tCtx.strokeStyle='#7be874';tCtx.lineWidth=1.8;
    for(let b=-1;b<=1;b++){
     tCtx.beginPath();tCtx.moveTo(x+b*2.5,y);tCtx.lineTo(x+b*4.5,y-5-rnd(4));tCtx.stroke();
    }
    if(x%84===14){tCtx.fillStyle='#ffe875';tCtx.beginPath();tCtx.arc(x,y-6,2,0,TAU);tCtx.fill()}
   }else if(mapIdx===1&&x%36===14){
    tCtx.strokeStyle='#6cf5ff';tCtx.lineWidth=2;
    tCtx.beginPath();tCtx.moveTo(x,y);tCtx.lineTo(x,y-7);tCtx.stroke();
    tCtx.fillStyle='#c4fbff';tCtx.beginPath();tCtx.arc(x,y-8,2,0,TAU);tCtx.fill();
   }else if(mapIdx===2&&x%36===14){
    tCtx.fillStyle='#3b201e';
    tCtx.beginPath();tCtx.moveTo(x-4,y+1);tCtx.lineTo(x,y-7-rnd(4));tCtx.lineTo(x+4,y+1);tCtx.closePath();tCtx.fill();
   }else if(mapIdx===3&&x%36===14){
    tCtx.fillStyle='rgba(220,250,255,0.75)';
    tCtx.beginPath();tCtx.moveTo(x-3,y+1);tCtx.lineTo(x,y-8);tCtx.lineTo(x+3,y+1);tCtx.closePath();tCtx.fill();
   }
  }

  // Fill solid collision array
  for(let x=0;x<WORLD_W;x++){
   const top=heights[x];
   for(let y=top;y<WORLD_H;y++)solid[y*WORLD_W+x]=1;
  }
  return heights;
 }

 function isSolid(x,y){
  const ix=Math.round(x),iy=Math.round(y);
  if(ix<0||ix>=WORLD_W||iy>=WORLD_H)return false;
  if(iy<0)return false;
  return solid[iy*WORLD_W+ix]===1;
 }

 function surfaceY(x,startY=0){
  const ix=cl(Math.round(x),0,WORLD_W-1);
  for(let y=Math.max(0,Math.floor(startY));y<WORLD_H;y++){
   if(solid[y*WORLD_W+ix])return y;
  }
  return WORLD_H;
 }

 function carveCrater(cx,cy,rad){
  const r=Math.max(8,Math.round(rad)),r2=r*r;
  const x0=Math.max(0,Math.floor(cx-r)),x1=Math.min(WORLD_W-1,Math.ceil(cx+r));
  const y0=Math.max(0,Math.floor(cy-r)),y1=Math.min(WORLD_H-1,Math.ceil(cy+r));
  for(let y=y0;y<=y1;y++){
   const dy=y-cy,dy2=dy*dy,row=y*WORLD_W;
   for(let x=x0;x<=x1;x++){
    const dx=x-cx;
    if(dx*dx+dy2<=r2)solid[row+x]=0;
   }
  }
  // Multi-layered scorched rim ring before punching out
  tCtx.save();
  tCtx.globalCompositeOperation='source-atop';
  tCtx.strokeStyle='rgba(16,10,8,0.55)';
  tCtx.lineWidth=13;
  tCtx.beginPath();tCtx.arc(cx,cy,r+4,0,TAU);tCtx.stroke();
  tCtx.strokeStyle='rgba(48,24,14,0.82)';
  tCtx.lineWidth=6;
  tCtx.beginPath();tCtx.arc(cx,cy,r+1.5,0,TAU);tCtx.stroke();
  tCtx.globalCompositeOperation='destination-out';
  tCtx.fillStyle='#000';
  tCtx.beginPath();tCtx.arc(cx,cy,r,0,TAU);tCtx.fill();
  tCtx.restore();
 }

 function bestScore(){return d.bestScore||0}
 function winsCount(){return d.wins||0}

 function newMatch(cfg){
  const isCamp=cfg.mode==='campaign',st=isCamp?STAGES[cfg.stage]:null;
  const mapIdx=isCamp?st.map:cfg.map;
  const heights=makeTerrain(mapIdx,isCamp?cfg.stage*1.37:rnd(10));
  const teamSize=isCamp?(st.ally!=null?2:1):(cfg.team===1?2:1);
  const enemyList=isCamp?st.enemies:(teamSize===2?[ri(0,5),ri(0,5)]:[ri(0,5)]);
  const tanks=[];
  const makeTank=(team,typeIdx,x,isAi,boss=false,hpMul=1)=>{
   const spec=TANKS[typeIdx],hp=Math.round((boss?195:spec.hp)*hpMul);
   return {
    id:tanks.length,team,type:typeIdx,spec,isAi,boss,
    name:(team===0?'P'+(tanks.filter(t=>t.team===0).length+1):boss?'타이탄':(isAi?'CPU ':'P2-')+(tanks.filter(t=>t.team===1).length+1))+' '+spec.name,
    x,y:heights[Math.round(x)]-1,vy:0,tilt:0,facing:team===0?1:-1,
    ang:48,pwr:56,prevAng:null,prevPwr:null,
    hp,maxHp:hp,alive:true,fuel:spec.move,maxFuel:spec.move,
    ammo:0,cool:[0,0],
    items:[1,1,1,1], // double, power, heal, tele
    activeItem:null,
    shotsLeft:1,pwrBuff:1,teleArm:false,
    hitFlash:0,deadTimer:0,recoil:0
   };
  };

  // Place Blue team (left) and Red team (right) across terrain
  const leftSlots=[170,310],rightSlots=enemyList.length>=3?[930,1110,1270]:[1070,1260];
  for(let i=0;i<teamSize;i++){
   const tIdx=i===0?d.tank:(isCamp&&st.ally!=null?st.ally:(d.tank+2)%TANKS.length);
   tanks.push(makeTank(0,tIdx,leftSlots[i]+ri(-25,25),false,false,1));
  }
  enemyList.forEach((tIdx,i)=>{
   const isBoss=!!(isCamp&&st.boss&&i===0);
   const isAi=cfg.mode!=='pvp';
   tanks.push(makeTank(1,tIdx,rightSlots[i%rightSlots.length]+ri(-25,25),isAi,isBoss,isCamp?st.hpMul:1));
  });

  // Settle initial tilt
  for(const t of tanks)updateTankTilt(t);

  const windLim=isCamp?st.wind:9;
  const ambParticles=Array.from({length:36},()=>({x:rnd(WORLD_W),y:rnd(WATER_Y),s:1+rnd(2.2),a:.25+rnd(.55)}));
  const clouds=Array.from({length:9},(_,i)=>({x:i*180+rnd(80),y:45+rnd(120),w:70+rnd(90),sp:6+rnd(10)}));
  return {
   cfg,st,mapIdx,m:MAPS[mapIdx],tanks,turn:0,
   wind:ri(-Math.max(2,Math.round(windLim*.6)),Math.max(2,Math.round(windLim*.6))),windLim,
   phase:'aim', // aim, charging, proj, ai, over
   timer:20,aiDelay:0,aiPlan:null,
   charge:0,chargeDir:1,charging:false,slingshot:null,dragCam:null,
   projs:[],particles:[],popups:[],beams:[],
   cam:{x:tanks[0].x,y:tanks[0].y-80,zoom:1,tx:tanks[0].x,ty:tanks[0].y-80,manual:0,shake:0},
   ambParticles,clouds,
   score:0,turnsPlayed:0,directHits:0,bungis:0,winner:-1,overDelay:0
  };
 }

 function updateTankTilt(t){
  const yL=surfaceY(t.x-10,t.y-20),yR=surfaceY(t.x+10,t.y-20);
  t.tilt=cl(Math.atan2(yR-yL,20),-.68,.68);
 }

 function spawnPopup(x,y,txt,col='#fff',big=false){
  run.popups.push({x,y,txt,col,big,life:1.25,max:1.25});
 }

 function spawnExplosion(x,y,rad,col,isBungi=false){
  const cnt=Math.min(38,Math.round(rad*.78));
  for(let i=0;i<cnt;i++){
   const a=rnd(TAU),sp=40+rnd(rad*4.4);
   run.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-45,r:2+rnd(4.8),col:i%3?col:(isBungi?'#9ef0ff':'#fff6d1'),life:.42+rnd(.45),max:.88,g:220});
  }
  if(!isBungi){
   for(let i=0;i<8;i++){
    const a=rnd(TAU),sp=15+rnd(rad*1.1);
    run.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-35,r:6+rnd(rad*.25),col:'rgba(40,36,42,0.55)',life:.6+rnd(.4),max:1,g:-28,smoke:true});
   }
  }
  run.particles.push({flash:true,x,y,r:rad*.85,col:isBungi?'#c9f7ff':'#fff7d6',life:.14,max:.14});
  run.particles.push({ring:true,x,y,r:4,maxR:rad*1.35,col,life:.34,max:.34});
  run.particles.push({ring:true,x,y,r:2,maxR:rad*.85,col:'#fff',life:.22,max:.22});
  run.cam.shake=Math.max(run.cam.shake,Math.min(18,rad*.32));
 }

 function explode(cx,cy,rad,dmg,knock=0,ember=0,col='#ffb84d',shooter=null,isTele=false){
  if(isTele&&shooter&&shooter.alive&&cy<WATER_Y-10){
   shooter.x=cl(cx,24,WORLD_W-24);shooter.y=cy-4;shooter.vy=0;shooter.teleArm=false;
   spawnPopup(shooter.x,shooter.y-28,'TELEPORT!','#7efcff',true);
   spawnExplosion(shooter.x,shooter.y,26,'#7efcff');
   sfx('item');
   return;
  }
  carveCrater(cx,cy,rad);
  spawnExplosion(cx,cy,rad,col);
  sfx('boom');

  for(const t of run.tanks){
   if(!t.alive)continue;
   const dist=Math.hypot(t.x-cx,(t.y-12)-cy);
   const hitR=rad+(t.boss?24:16);
   if(dist<=hitR){
    const ratio=cl(1-(dist/(hitR*1.12)),.22,1);
    const actual=Math.max(4,Math.round(dmg*ratio));
    t.hp=Math.max(0,t.hp-actual);
    t.hitFlash=.3;
    if(dist<18){
     spawnPopup(t.x,t.y-36,'DIRECT -'+actual,'#ffef6e',true);
     if(shooter&&t.team!==shooter.team)run.directHits++;
    }else{
     spawnPopup(t.x,t.y-30,'-'+actual,t.team===0?'#ff8799':'#ffd066',false);
    }
    if(shooter&&t.team!==shooter.team)run.score+=actual*(dist<18?15:10);
    if(knock>0){
     const dir=t.x>=cx?1:-1;
     t.vy=-knock*ratio;
     t.x=cl(t.x+dir*24*ratio,16,WORLD_W-16);
     t.y-=4;
    }
    if(t.hp<=0){
     t.alive=false;t.deadTimer=.8;
     spawnExplosion(t.x,t.y-10,44,'#ff6a38');
     spawnPopup(t.x,t.y-48,'DESTROYED!','#ff5e6c',true);
     if(shooter&&t.team!==shooter.team)run.score+=300;
    }
   }
  }
  if(ember>0){
   for(let i=0;i<ember;i++){
    const a=-Math.PI*(.15+rnd(.7));
    run.projs.push({
     x:cx,y:cy-4,vx:Math.cos(a)*(90+rnd(120)),vy:Math.sin(a)*(140+rnd(110)),
     rad:16,dmg:10,col:'#ff6a2b',trail:'#ffae66',trailPts:[],owner:shooter,noWind:false,isEmber:true
    });
   }
  }
 }

 function fireWeapon(t,angDeg,pwrPct){
  const w=t.ammo===1?t.spec.w1:t.spec.w0;
  if(t.ammo===1&&w.cool)t.cool[1]=w.cool;
  t.prevAng=Math.round(angDeg);t.prevPwr=Math.round(pwrPct);
  t.recoil=1;
  const rad=angDeg*Math.PI/180;
  const dir=t.facing;
  const spd=(230+pwrPct*6.4)*(w.spd||1);
  const barrelLen=t.boss?30:22;
  const mx=t.x+Math.cos(rad)*dir*barrelLen;
  const my=(t.y-14)-Math.sin(rad)*barrelLen;
  const pwrMul=t.pwrBuff||1;
  const isTele=t.teleArm;
  t.teleArm=false;

  const spawnOne=(aOffset=0,spdMul=1,delay=0)=>{
   const r=(angDeg+aOffset)*Math.PI/180;
   const p={
    x:mx,y:my,vx:Math.cos(r)*dir*spd*spdMul,vy:-Math.sin(r)*spd*spdMul,
    rad:(w.rad||30)*(isTele?.1:pwrMul),dmg:(w.dmg||30)*pwrMul,
    col:isTele?'#7efcff':w.col,trail:isTele?'#b5ffff':w.trail,
    owner:t,noWind:!!w.noWind,homing:w.homing||0,pierce:w.pierce||0,
    knock:w.knock||0,ember:w.ember||0,meteor:w.meteor||0,orbital:!!w.orbital,
    isTele,delay,split:false,age:0,trailPts:[{x:mx,y:my}]
   };
   run.projs.push(p);
  };

  if(w.orbital&&!isTele){
   // Orbital laser: fires marker beam upward and drops vertical strike at predicted x
   const tx=cl(t.x+dir*(160+pwrPct*9.5),30,WORLD_W-30);
   const ty=surfaceY(tx,0);
   run.beams.push({x0:tx,y0:0,x1:tx,y1:ty,col:'#ff54b0',life:.42,max:.42});
   sfx('laser');
   explode(tx,ty,w.rad*pwrMul,w.dmg*pwrMul,0,0,w.col,t,false);
   run.phase='proj';
   t.shotsLeft=Math.max(0,t.shotsLeft-1);
   return;
  }

  if(w.spread){
   spawnOne(-5,.96,0);spawnOne(0,1,0);spawnOne(5,1.04,0);
  }else if(w.burst){
   spawnOne(0,1,0);spawnOne(0,1,.14);spawnOne(0,1,.28);
  }else{
   spawnOne(0,1,0);
  }
  sfx(w.noWind?'laser':'fire');
  run.particles.push({flash:true,x:mx,y:my,r:16,col:w.noWind?'#e8b8ff':'#fff2b2',life:.1,max:.1});
  for(let i=0;i<9;i++){
   const a=-rad+(rnd(.6)-.3);
   run.particles.push({x:mx,y:my,vx:Math.cos(a)*dir*(75+rnd(95)),vy:Math.sin(a)*(75+rnd(95)),r:2+rnd(3.2),col:'#ffe08a',life:.24,max:.24,g:0});
  }
  run.phase='proj';
  t.shotsLeft=Math.max(0,t.shotsLeft-1);
 }

 function simShot(shooter,angDeg,pwrPct,target){
  const w=shooter.ammo===1?shooter.spec.w1:shooter.spec.w0;
  const rad=angDeg*Math.PI/180,dir=target.x>=shooter.x?1:-1;
  const spd=(230+pwrPct*6.4)*(w.spd||1);
  let x=shooter.x+Math.cos(rad)*dir*22,y=(shooter.y-14)-Math.sin(rad)*22;
  let vx=Math.cos(rad)*dir*spd,vy=-Math.sin(rad)*spd;
  const dt=.025,wAcc=w.noWind?0:run.wind*10.5;
  let bestD=1e9;
  for(let i=0;i<180;i++){
   vx+=wAcc*dt;vy+=GRAVITY*dt;
   x+=vx*dt;y+=vy*dt;
   if(x<0||x>=WORLD_W||y>=WATER_Y)break;
   const d=Math.hypot(x-target.x,y-(target.y-12));
   if(d<bestD)bestD=d;
   if(d<18)return 0;
   if(i>3&&isSolid(x,y))return Math.hypot(x-target.x,y-(target.y-12));
  }
  return bestD;
 }

 function planAiShot(t){
  const foes=run.tanks.filter(o=>o.alive&&o.team!==t.team);
  if(!foes.length)return;
  const target=foes.reduce((a,b)=>Math.hypot(b.x-t.x,b.y-t.y)<Math.hypot(a.x-t.x,a.y-t.y)?b:a);
  t.facing=target.x>=t.x?1:-1;
  // Choose special ammo when available & off cooldown
  t.ammo=t.cool[1]===0&&Math.random()<.55?1:0;
  const aiLvl=run.cfg.mode==='campaign'?run.st.ai:run.cfg.diff;
  if(t.hp<t.maxHp*.4&&t.items[2]>0&&Math.random()<.65){
   t.items[2]--;t.hp=Math.min(t.maxHp,t.hp+35);
   spawnPopup(t.x,t.y-34,'REPAIR +35','#6effa8',false);sfx('item');
  }
  if(aiLvl>=2&&t.items[0]>0&&Math.random()<.35){
   t.items[0]--;t.shotsLeft=2;spawnPopup(t.x,t.y-34,'×2 DOUBLE!','#ffd666',false);sfx('item');
  }
  let bestAng=45,bestPwr=55,bestDist=1e9;
  const minA=t.spec.minAng,maxA=t.spec.maxAng;
  for(let a=minA;a<=maxA;a+=6){
   for(let p=18;p<=98;p+=5){
    const d=simShot(t,a,p,target);
    if(d<bestDist){bestDist=d;bestAng=a;bestPwr=p}
   }
  }
  // Fine refine around best
  for(let a=Math.max(minA,bestAng-5);a<=Math.min(maxA,bestAng+5);a+=2){
   for(let p=Math.max(10,bestPwr-5);p<=Math.min(100,bestPwr+5);p+=2){
    const d=simShot(t,a,p,target);
    if(d<bestDist){bestDist=d;bestAng=a;bestPwr=p}
   }
  }
  const jitter=[12,6,2.5,.8][aiLvl]||5;
  bestAng=cl(Math.round(bestAng+(rnd(2)-1)*jitter*.6),minA,maxA);
  bestPwr=cl(Math.round(bestPwr+(rnd(2)-1)*jitter),12,100);
  return {ang:bestAng,pwr:bestPwr};
 }

 function nextTurn(){
  const alive0=run.tanks.some(t=>t.alive&&t.team===0);
  const alive1=run.tanks.some(t=>t.alive&&t.team===1);
  if(!alive0||!alive1){
   run.phase='over';run.winner=alive0?0:1;run.overDelay=1.1;
   if(run.winner===0){
    d.wins++;
    const bonus=run.tanks.filter(t=>t.alive&&t.team===0).reduce((s,t)=>s+t.hp*4,0);
    run.score+=500+bonus;
    if(run.score>d.bestScore)d.bestScore=run.score;
    if(run.cfg.mode==='campaign'){
     const hpRatio=run.tanks[0].alive?run.tanks[0].hp/run.tanks[0].maxHp:0;
     const stars=hpRatio>=.65?3:hpRatio>=.3?2:1;
     const prev=d.stars[run.cfg.stage]||0;
     if(stars>prev)d.stars[run.cfg.stage]=stars;
     if(run.cfg.stage>=d.stage&&run.cfg.stage<STAGES.length-1)d.stage=run.cfg.stage+1;
    }
    sfx('win');
   }else{
    sfx('lose');
   }
   d.games++;save();
   return;
  }

  const cur=run.tanks[run.turn];
  // If shooter still has a second shot from Double Fire, stay on their turn!
  if(cur&&cur.alive&&cur.shotsLeft>0){
   cur.fuel=Math.min(cur.maxFuel,cur.fuel+25);
   run.phase=cur.isAi?'ai':'aim';
   run.timer=16;
   if(cur.isAi){run.aiDelay=.65;run.aiPlan=planAiShot(cur)}
   setBanner(`${cur.name} · 추가 사격!`,false);
   return;
  }

  // Advance to next alive tank
  for(let step=1;step<=run.tanks.length;step++){
   const idx=(run.turn+step)%run.tanks.length;
   if(run.tanks[idx].alive){run.turn=idx;break}
  }
  const nt=run.tanks[run.turn];
  nt.fuel=nt.maxFuel;nt.shotsLeft=1;nt.pwrBuff=1;nt.teleArm=false;
  nt.cool=nt.cool.map(c=>Math.max(0,c-1));
  if(nt.cool[nt.ammo]>0)nt.ammo=0;
  // Wind shifts dynamically each turn
  const shift=ri(-4,4);
  run.wind=cl(run.wind+shift,-run.windLim,run.windLim);
  run.turnsPlayed++;
  run.timer=20;
  run.charge=0;run.charging=false;
  run.cam.manual=0;
  run.cam.tx=nt.x;run.cam.ty=nt.y-80;
  if(nt.isAi){
   run.phase='ai';run.aiDelay=.85;run.aiPlan=planAiShot(nt);
   setBanner(`${nt.name} 조준 중...`,true);
  }else{
   run.phase='aim';
   setBanner(`${nt.name}의 턴! 드래그 조준 또는 FIRE`,false);
  }
  syncHud();syncDock();
 }

 function setBanner(txt,warn=false){
  if(!bannerEl)return;
  bannerEl.textContent=txt;
  bannerEl.classList.toggle('warn',warn);
  bannerEl.style.opacity='1';
 }

 function activeTank(){return run?run.tanks[run.turn]:null}

 function moveTank(t,dx){
  if(!t||!t.alive||t.fuel<=0)return;
  t.facing=dx>0?1:-1;
  const nx=cl(t.x+dx,18,WORLD_W-18);
  // Check climbable slope (up to 10px step)
  const curY=Math.round(t.y);
  let targetY=-1;
  for(let y=Math.max(10,curY-10);y<=Math.min(WORLD_H-1,curY+12);y++){
   if(isSolid(nx,y)&&!isSolid(nx,y-1)){targetY=y;break}
  }
  if(targetY>=0){
   t.x=nx;t.y=targetY;
   updateTankTilt(t);
   t.fuel=Math.max(0,t.fuel-Math.abs(dx));
   if(Math.random()<.28)sfx('move');
  }
 }

 function step(dt){
  if(!run||state==='pause'||state==='menu')return;
  // Ambient wind particles & clouds
  for(const c of run.clouds){c.x+= (c.sp+run.wind*2.8)*dt;if(c.x>WORLD_W+120)c.x=-120;if(c.x<-120)c.x=WORLD_W+120}
  for(const a of run.ambParticles){
   a.x+=(run.wind*14+8)*dt;a.y+=(run.mapIdx===3?34:run.mapIdx===2?-24:12)*dt;
   if(a.x>WORLD_W)a.x-=WORLD_W;if(a.x<0)a.x+=WORLD_W;
   if(a.y>WATER_Y)a.y=0;if(a.y<0)a.y=WATER_Y-2;
  }

  // Gravity & water bungi check for all alive tanks
  for(const t of run.tanks){
   if(!t.alive){t.deadTimer=Math.max(0,t.deadTimer-dt);continue}
   if(t.hitFlash>0)t.hitFlash=Math.max(0,t.hitFlash-dt);
   if(t.recoil>0)t.recoil=Math.max(0,t.recoil-dt*5.5);
   if(!isSolid(t.x,t.y+1)){
    t.vy=Math.min(540,t.vy+GRAVITY*dt);
    t.y+=t.vy*dt;
    // Land on ground if solid reached
    const sy=surfaceY(t.x,Math.max(0,t.y-12));
    if(sy<=t.y+1&&t.vy>0){
     if(t.vy>260){
      const fd=Math.round((t.vy-240)*.05);
      if(fd>0){t.hp=Math.max(0,t.hp-fd);spawnPopup(t.x,t.y-28,'-'+fd,'#ffaa7a')}
     }
     t.y=sy;t.vy=0;updateTankTilt(t);
     if(t.hp<=0){t.alive=false;t.deadTimer=.8;spawnExplosion(t.x,t.y-10,36,'#ff6a38')}
    }
   }else{
    t.vy=0;
   }
   if(t.y>=WATER_Y&&t.alive){
    t.alive=false;t.hp=0;t.deadTimer=.9;
    spawnExplosion(t.x,WATER_Y,46,run.m.foam,true);
    spawnPopup(t.x,WATER_Y-44,'BUNGI!','#78f0ff',true);
    sfx('bungi');
    if(t.team===1){run.score+=450;run.bungis++}
   }
  }

  // Active turn handling
  const cur=activeTank();
  if(run.phase==='aim'&&cur&&!cur.isAi){
   // Keyboard continuous control
   if(keys.has('ArrowLeft')||keys.has('KeyA')){moveTank(cur,-95*dt);run.cam.manual=0;syncDock()}
   if(keys.has('ArrowRight')||keys.has('KeyD')){moveTank(cur,95*dt);run.cam.manual=0;syncDock()}
   if(keys.has('ArrowUp')||keys.has('KeyW')){cur.ang=cl(cur.ang+44*dt,cur.spec.minAng,cur.spec.maxAng);syncDock()}
   if(keys.has('ArrowDown')||keys.has('KeyS')){cur.ang=cl(cur.ang-44*dt,cur.spec.minAng,cur.spec.maxAng);syncDock()}
   run.timer=Math.max(0,run.timer-dt);
   if(run.timer<=5&&Math.ceil(run.timer)!==Math.ceil(run.timer+dt))sfx('tick');
   if(run.timer<=0){
    // Auto fire tiny shot or skip turn
    nextTurn();
   }
  }else if(run.phase==='charging'&&cur&&!cur.isAi){
   run.charge+=(run.chargeDir||1)*34*dt;
   if(run.charge>=100){run.charge=100;run.chargeDir=-1}
   else if(run.charge<=4){run.charge=4;run.chargeDir=1}
   syncDock();
  }else if(run.phase==='ai'&&cur&&cur.isAi){
   run.aiDelay-=dt;
   if(run.aiPlan){
    cur.ang+=(run.aiPlan.ang-cur.ang)*Math.min(1,dt*8);
   }
   if(run.aiDelay<=0&&run.aiPlan){
    fireWeapon(cur,run.aiPlan.ang,run.aiPlan.pwr);
    run.aiPlan=null;
   }
  }

  // Projectiles physics
  const stillProjs=[];
  for(const p of run.projs){
   if(p.delay>0){p.delay-=dt;stillProjs.push(p);continue}
   p.age+=dt;
   if(p.homing>0&&p.vy>-35){
    const foes=run.tanks.filter(o=>o.alive&&o.team!==p.owner?.team);
    if(foes.length){
     const tgt=foes.reduce((a,b)=>Math.hypot(b.x-p.x,b.y-p.y)<Math.hypot(a.x-p.x,a.y-p.y)?b:a);
     const dx=tgt.x-p.x,dy=(tgt.y-12)-p.y,len=Math.hypot(dx,dy)||1;
     p.vx+=dx/len*p.homing*dt;p.vy+=dy/len*p.homing*dt;
    }
   }
   if(p.meteor>0&&!p.split&&p.vy>18){
    p.split=true;
    for(let k=-2;k<=2;k++){
     if(k===0)continue;
     run.projs.push({
      x:p.x,y:p.y,vx:p.vx+k*46,vy:p.vy-15,rad:p.rad,dmg:p.dmg,
      col:p.col,trail:p.trail,trailPts:[],owner:p.owner,noWind:false,homing:0,pierce:0,knock:0,ember:0,meteor:0,delay:0,age:0
     });
    }
   }
   if(!p.noWind)p.vx+=run.wind*10.5*dt;
   p.vy+=GRAVITY*dt;
   const steps=Math.max(1,Math.ceil(Math.hypot(p.vx,p.vy)*dt/4));
   let hit=false;
   for(let s=0;s<steps;s++){
    p.x+=p.vx*dt/steps;p.y+=p.vy*dt/steps;
    if(p.x<-40||p.x>WORLD_W+40||p.y>WATER_Y+14){
     if(p.y>=WATER_Y&&p.x>=0&&p.x<=WORLD_W){
      spawnExplosion(p.x,WATER_Y,22,run.m.foam,true);sfx('bungi');
     }
     hit=true;break;
    }
    // Check tank direct hit (ignore shooter for first 0.14s)
    const hitTank=run.tanks.find(t=>t.alive&&(p.age>.14||t!==p.owner)&&Math.hypot(t.x-p.x,(t.y-12)-p.y)<(t.boss?24:15));
    if(hitTank){
     explode(p.x,p.y,p.rad,p.dmg,p.knock,p.ember,p.col,p.owner,p.isTele);
     hit=true;break;
    }
    if(isSolid(p.x,p.y)){
     if(p.pierce>0){
      p.pierce-=4;
      carveCrater(p.x,p.y,7);
      if(p.pierce<=0){explode(p.x,p.y,p.rad,p.dmg,p.knock,p.ember,p.col,p.owner,p.isTele);hit=true;break}
     }else{
      explode(p.x,p.y,p.rad,p.dmg,p.knock,p.ember,p.col,p.owner,p.isTele);
      hit=true;break;
     }
    }
   }
   if(!hit){
    p.trailPts??=[];
    p.trailPts.push({x:p.x,y:p.y});
    if(p.trailPts.length>15)p.trailPts.shift();
    run.particles.push({x:p.x,y:p.y,vx:0,vy:0,r:p.isEmber?2.2:2.8,col:p.trail,life:.18,max:.18,g:0});
    stillProjs.push(p);
   }
  }
  run.projs=stillProjs;

  // Check if projectile phase finished
  if(run.phase==='proj'&&run.projs.length===0&&run.beams.length===0){
   const anyoneFalling=run.tanks.some(t=>t.alive&&t.vy>10);
   if(!anyoneFalling)nextTurn();
  }
  if(run.phase==='over'){
   run.overDelay-=dt;
   if(run.overDelay<=0&&sheetEl.hidden){
    showResult();
   }
  }

  // Particles, beams & popups
  run.particles=run.particles.filter(pt=>{
   pt.life-=dt;if(pt.life<=0)return false;
   if(!pt.ring&&!pt.flash){
    pt.vy+=(pt.g||0)*dt;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;
    if(pt.smoke)pt.r+=10*dt;
   }
   return true;
  });
  run.beams=run.beams.filter(b=>(b.life-=dt)>0);
  run.popups=run.popups.filter(pp=>{pp.y-=26*dt;pp.life-=dt;return pp.life>0});

  // Camera follow
  if(run.cam.manual>0)run.cam.manual-=dt;
  if(run.cam.shake>0)run.cam.shake=Math.max(0,run.cam.shake-38*dt);
  if(run.projs.length){
   const lead=run.projs.find(p=>p.delay<=0)||run.projs[0];
   run.cam.tx=lead.x;run.cam.ty=lead.y;
  }else if(run.cam.manual<=0&&cur&&cur.alive){
   run.cam.tx=cur.x+(cur.facing*60);run.cam.ty=cur.y-75;
  }
  const viewW=W/run.cam.zoom,viewH=H/run.cam.zoom;
  const minX=viewW*.5,maxX=Math.max(minX,WORLD_W-viewW*.5);
  const minY=viewH*.5,maxY=Math.max(minY,WORLD_H-viewH*.5);
  const goalX=cl(run.cam.tx,minX,maxX),goalY=cl(run.cam.ty,minY,maxY);
  run.cam.x+=(goalX-run.cam.x)*Math.min(1,dt*6.5);
  run.cam.y+=(goalY-run.cam.y)*Math.min(1,dt*6.5);
  if(run.phase==='aim')syncHud();
 }

 function draw(){
  if(!g)return;
  const m=run?run.m:MAPS[d.map];
  const now=performance.now()*.001;
  const sky=g.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,m.sky[0]);sky.addColorStop(.55,m.sky[1]);sky.addColorStop(1,m.sky[2]);
  g.fillStyle=sky;g.fillRect(0,0,W,H);
  if(!run)return;

  // Celestial sun/moon glow, stars (night/neon/volcano), and aurora curtains
  g.save();
  if(run.mapIdx!==0){
   g.fillStyle='rgba(255,255,255,0.55)';
   for(let i=0;i<36;i++){
    const sx=((i*197)%W),sy=((i*89)%(H*.48));
    const tw=.35+.65*Math.abs(Math.sin(now*1.4+i));
    g.globalAlpha=tw*(run.mapIdx===2?.3:.75);
    g.fillRect(sx,sy,i%3?1.2:2,i%3?1.2:2);
   }
   g.globalAlpha=1;
  }
  const sunX=W*(run.mapIdx===1?.78:run.mapIdx===2?.24:.76),sunY=H*.21;
  const sunGlow=g.createRadialGradient(sunX,sunY,4,sunX,sunY,run.mapIdx===2?145:120);
  if(run.mapIdx===0){sunGlow.addColorStop(0,'rgba(255,250,220,0.96)');sunGlow.addColorStop(.2,'rgba(255,220,130,0.42)');sunGlow.addColorStop(1,'rgba(255,200,100,0)')}
  else if(run.mapIdx===1){sunGlow.addColorStop(0,'rgba(180,248,255,0.9)');sunGlow.addColorStop(.25,'rgba(120,90,255,0.36)');sunGlow.addColorStop(1,'rgba(60,40,160,0)')}
  else if(run.mapIdx===2){sunGlow.addColorStop(0,'rgba(255,145,75,0.9)');sunGlow.addColorStop(.3,'rgba(255,55,20,0.36)');sunGlow.addColorStop(1,'rgba(120,20,10,0)')}
  else{sunGlow.addColorStop(0,'rgba(235,252,255,0.92)');sunGlow.addColorStop(.25,'rgba(110,220,255,0.34)');sunGlow.addColorStop(1,'rgba(40,120,190,0)')}
  g.fillStyle=sunGlow;g.beginPath();g.arc(sunX,sunY,145,0,TAU);g.fill();
  g.fillStyle=run.mapIdx===2?'#ffad66':run.mapIdx===1?'#dffaff':'#fffbe6';
  g.beginPath();g.arc(sunX,sunY,run.mapIdx===2?22:18,0,TAU);g.fill();
  if(run.mapIdx===1||run.mapIdx===3){
   g.globalAlpha=.26;
   const aur=g.createLinearGradient(0,H*.06,W,H*.42);
   aur.addColorStop(0,run.mapIdx===1?'#3beeff':'#5effc8');aur.addColorStop(.5,'#8d66ff');aur.addColorStop(1,'transparent');
   g.fillStyle=aur;
   g.beginPath();g.moveTo(0,H*.28);
   for(let x=0;x<=W;x+=28)g.lineTo(x,H*.21+Math.sin(x*.011+now*.65)*24+Math.cos(x*.024-now*.42)*12);
   g.lineTo(W,H*.42);g.lineTo(0,H*.42);g.closePath();g.fill();
   g.globalAlpha=1;
  }
  g.restore();

  // Theme-specific dual-layer parallax scenery
  for(let layer=0;layer<2;layer++){
   g.save();
   const px=-run.cam.x*(layer===0?.11:.23);
   if(run.mapIdx===1){
    // Neon: futuristic city skyline + lit windows
    g.fillStyle=layer===0?'rgba(16,24,64,0.72)':'rgba(24,36,88,0.88)';
    const bw=layer===0?42:34;
    for(let i=-2;i<Math.ceil(W/bw)+4;i++){
     const idx=i-Math.floor(px/bw),wx=i*bw+(px%bw);
     const bh=H*(layer===0?.34:.25)+Math.abs(Math.sin(idx*12.7+layer*3))*H*.18;
     const by=H-bh;
     g.fillRect(wx,by,bw-3,bh);
     if(layer===1&&idx%3===0){
      g.fillStyle='rgba(80,240,255,0.28)';
      for(let wy=by+10;wy<H-40;wy+=14)g.fillRect(wx+6,wy,bw-15,4);
      g.fillStyle='rgba(24,36,88,0.88)';
     }
    }
   }else if(run.mapIdx===3){
    // Glacier: faceted angular icebergs
    const step=layer===0?90:70;
    for(let i=-2;i<Math.ceil(W/step)+4;i++){
     const idx=i-Math.floor(px/step),wx=i*step+(px%step);
     const pk=H*(layer===0?.44:.54)-Math.abs(Math.sin(idx*4.3+layer))*55;
     g.fillStyle=layer===0?'rgba(145,205,235,0.28)':'rgba(185,232,250,0.34)';
     g.beginPath();g.moveTo(wx,H);g.lineTo(wx+step*.5,pk);g.lineTo(wx+step*.5,H);g.closePath();g.fill();
     g.fillStyle=layer===0?'rgba(45,95,140,0.35)':'rgba(65,125,175,0.44)';
     g.beginPath();g.moveTo(wx+step*.5,H);g.lineTo(wx+step*.5,pk);g.lineTo(wx+step,H);g.closePath();g.fill();
    }
   }else{
    // Canyon & Volcano: layered mountain ridges with snowcaps / lava glow
    g.fillStyle=layer===0
     ?(run.mapIdx===2?'rgba(48,14,16,0.56)':'rgba(20,52,78,0.32)')
     :(run.mapIdx===2?'rgba(72,22,18,0.74)':'rgba(24,66,86,0.48)');
    g.beginPath();g.moveTo(0,H);
    const baseH=layer===0?H*.5:H*.62,amp1=layer===0?56:40,amp2=layer===0?26:18;
    for(let x=0;x<=W+40;x+=28){
     const wx=x-px;
     const my=baseH+Math.sin(wx*(layer===0?.0042:.0068)+layer*1.8)*amp1+Math.cos(wx*(layer===0?.011:.016))*amp2;
     g.lineTo(x,my);
    }
    g.lineTo(W,H);g.closePath();g.fill();
    if(run.mapIdx===0&&layer===0){
     g.strokeStyle='rgba(255,255,255,0.22)';g.lineWidth=3;g.beginPath();
     for(let x=0;x<=W+40;x+=28){
      const wx=x-px;
      const my=baseH+Math.sin(wx*.0042)*amp1+Math.cos(wx*.011)*amp2;
      x?g.lineTo(x,my+1.5):g.moveTo(x,my+1.5);
     }
     g.stroke();
    }
   }
   g.restore();
  }

  g.save();
  const sx=run.cam.shake?(rnd(2)-1)*run.cam.shake:0,sy=run.cam.shake?(rnd(2)-1)*run.cam.shake:0;
  g.translate(W*.5+sx,H*.5+sy);
  g.scale(run.cam.zoom,run.cam.zoom);
  g.translate(-run.cam.x,-run.cam.y);

  // Soft shaded volumetric clouds
  for(const c of run.clouds){
   const cg=g.createLinearGradient(0,c.y-c.w*.25,0,c.y+c.w*.22);
   if(run.mapIdx===2){cg.addColorStop(0,'rgba(255,165,110,0.22)');cg.addColorStop(1,'rgba(70,22,18,0.12)')}
   else{cg.addColorStop(0,'rgba(255,255,255,0.34)');cg.addColorStop(1,'rgba(170,205,235,0.12)')}
   g.fillStyle=cg;
   g.beginPath();
   g.ellipse(c.x,c.y,c.w,c.w*.21,0,0,TAU);
   g.ellipse(c.x-c.w*.35,c.y+2,c.w*.54,c.w*.18,0,0,TAU);
   g.ellipse(c.x+c.w*.32,c.y+3,c.w*.48,c.w*.17,0,0,TAU);
   g.fill();
  }

  // Ambient wind streaks
  g.strokeStyle=m.amb;g.lineCap='round';
  const streak=Math.abs(run.wind)*1.7;
  for(const a of run.ambParticles){
   g.globalAlpha=a.a;g.lineWidth=a.s;
   g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.x+(run.wind>=0?streak:-streak)+1.5,a.y+(run.mapIdx===3?3:run.mapIdx===2?-2:1));g.stroke();
  }
  g.globalAlpha=1;

  // Destructible terrain canvas
  g.drawImage(tCv,0,0);

  // Water / Lava hazard sea at bottom (glow + dual wave + shimmer)
  if(run.mapIdx===2){
   const lGlow=g.createLinearGradient(0,WATER_Y-28,0,WATER_Y);
   lGlow.addColorStop(0,'transparent');lGlow.addColorStop(1,'rgba(255,95,25,0.28)');
   g.fillStyle=lGlow;g.fillRect(0,WATER_Y-28,WORLD_W,28);
  }
  const wGrad=g.createLinearGradient(0,WATER_Y,0,WORLD_H);
  wGrad.addColorStop(0,m.water);wGrad.addColorStop(1,'#040a14');
  g.fillStyle=wGrad;g.globalAlpha=.92;
  g.fillRect(0,WATER_Y,WORLD_W,WORLD_H-WATER_Y);
  g.globalAlpha=1;
  const waveT=now*3;
  g.strokeStyle=m.foam;g.lineWidth=3.4;g.beginPath();
  for(let x=0;x<=WORLD_W;x+=16){const wy=WATER_Y+Math.sin(x*.04+waveT)*3.2;x?g.lineTo(x,wy):g.moveTo(x,wy)}
  g.stroke();
  g.strokeStyle='rgba(255,255,255,0.32)';g.lineWidth=1.5;g.beginPath();
  for(let x=0;x<=WORLD_W;x+=20){const wy=WATER_Y+8+Math.cos(x*.035-waveT*.8)*2.5;x?g.lineTo(x,wy):g.moveTo(x,wy)}
  g.stroke();

  // Tanks
  const cur=activeTank();
  for(const t of run.tanks){
   if(!t.alive)continue;
   g.save();
   g.translate(t.x,t.y);
   // Turn highlight ring & aiming angle arc
   if(t===cur&&(run.phase==='aim'||run.phase==='charging')){
    g.save();g.translate(0,-13);g.rotate(now*1.1);
    g.strokeStyle=t.team===0?'rgba(104,238,255,0.75)':'rgba(255,120,120,0.75)';
    g.lineWidth=2;g.setLineDash([6,5]);
    g.beginPath();g.arc(0,0,t.boss?37:30,0,TAU);g.stroke();
    g.setLineDash([]);g.restore();

    if(!t.isAi){
     // Subtle tactical angle sector arc (0° to current angle)
     const ar=t.ang*Math.PI/180,arcR=34;
     g.save();g.translate(0,-15.5);
     g.fillStyle=t.team===0?'rgba(104,238,255,0.14)':'rgba(255,150,120,0.14)';
     g.beginPath();g.moveTo(0,0);
     if(t.facing===1)g.arc(0,0,arcR,0,-ar,true);
     else g.arc(0,0,arcR,Math.PI,Math.PI+ar,false);
     g.closePath();g.fill();
     g.strokeStyle='rgba(255,255,255,0.28)';g.lineWidth=1;
     g.beginPath();
     if(t.facing===1)g.arc(0,0,arcR,0,-ar,true);
     else g.arc(0,0,arcR,Math.PI,Math.PI+ar,false);
     g.stroke();
     g.restore();
    }
    // Previous shot marker
    if(t.prevAng!=null){
     const pr=t.prevAng*Math.PI/180,plen=20+t.prevPwr*.3;
     const px2=Math.cos(pr)*t.facing*(22+plen),py2=-14-Math.sin(pr)*(22+plen);
     g.strokeStyle='rgba(255,240,170,0.7)';g.lineWidth=1.6;g.setLineDash([3,3]);
     g.beginPath();g.moveTo(Math.cos(pr)*t.facing*22,-14-Math.sin(pr)*22);g.lineTo(px2,py2);g.stroke();
     g.setLineDash([]);
     g.fillStyle='#ffe680';g.beginPath();g.arc(px2,py2,2.8,0,TAU);g.fill();
    }
   }

   // Ground contact shadow
   g.fillStyle='rgba(0,0,0,0.44)';
   g.beginPath();g.ellipse(0,0,t.boss?26:19,4.5,0,0,TAU);g.fill();

   g.save();
   g.rotate(t.tilt);
   const sc=t.boss?1.38:1;
   g.scale(sc,sc);
   // Rear tactical antenna
   const antX=-11*t.facing,sway=Math.sin(now*4+t.id)*2;
   g.strokeStyle='#8ca4c4';g.lineWidth=1.3;
   g.beginPath();g.moveTo(antX,-16);g.lineTo(antX+sway,-28);g.stroke();
   g.fillStyle=t.team===0?'#4ef2ff':'#ff5e78';
   g.beginPath();g.arc(antX+sway,-28.5,1.8,0,TAU);g.fill();

   // Caterpillar tracks housing + sprockets + road wheels
   g.fillStyle='#10151d';
   g.beginPath();g.roundRect(-18,-10,36,10,5);g.fill();
   g.strokeStyle='#3d4e66';g.lineWidth=1.2;g.stroke();
   for(let w=-13;w<=13;w+=6.5){
    g.fillStyle='#4a5d75';g.beginPath();g.arc(w,-5,2.7,0,TAU);g.fill();
    g.fillStyle='#a8bedb';g.beginPath();g.arc(w,-5,1.1,0,TAU);g.fill();
   }
   // Upper track skirt armor
   g.fillStyle='#243142';
   g.beginPath();g.roundRect(-16,-11.5,32,3.2,1.5);g.fill();

   // Hull with metallic bevel gradient & panel rivets
   const hGrad=g.createLinearGradient(0,-18,0,-9);
   hGrad.addColorStop(0,t.hitFlash>0?'#fff':t.spec.trim);
   hGrad.addColorStop(.4,t.hitFlash>0?'#fff':t.spec.col);
   hGrad.addColorStop(1,'rgba(8,14,26,0.92)');
   g.fillStyle=hGrad;
   g.beginPath();g.roundRect(-15,-17.5,30,9,3.8);g.fill();
   g.strokeStyle=t.boss?'rgba(255,215,100,0.75)':'rgba(255,255,255,0.32)';g.lineWidth=1.1;g.stroke();
   g.fillStyle='rgba(255,255,255,0.45)';
   for(const rx of [-10,0,10]){g.beginPath();g.arc(rx,-13,0.9,0,TAU);g.fill()}

   // Tank-specific hull attachments
   if(t.spec.id==='bungee'){
    // Heavy front drill bumper
    g.fillStyle='#ffd257';
    g.beginPath();g.moveTo(15*t.facing,-16.5);g.lineTo(20*t.facing,-13);g.lineTo(15*t.facing,-9.5);g.closePath();g.fill();
   }else if(t.spec.id==='laser'){
    g.fillStyle='#e5b8ff';g.fillRect(-5,-14.5,10,2.6);
   }else if(t.spec.id==='meteor'){
    g.fillStyle='#ff5e2b';g.fillRect(-6,-14.5,12,2.8);
   }

   // Turret dome + commander hatch + specular highlight
   const tGrad=g.createRadialGradient(-2*t.facing,-22,1,0,-17.5,11);
   tGrad.addColorStop(0,t.hitFlash>0?'#fff':t.spec.trim);
   tGrad.addColorStop(.65,t.hitFlash>0?'#fff':t.spec.col);
   tGrad.addColorStop(1,'rgba(12,18,30,0.9)');
   g.fillStyle=tGrad;
   g.beginPath();g.arc(0,-17.5,9.5,Math.PI,0);g.fill();
   g.strokeStyle='rgba(255,255,255,0.28)';g.lineWidth=1;g.stroke();
   g.fillStyle=t.hitFlash>0?'#fff':t.spec.trim;
   g.beginPath();g.arc(-2*t.facing,-21.5,4.2,Math.PI,0);g.fill();
   g.restore();

   // Tank-specific Gun Barrel with Recoil
   const br=t.ang*Math.PI/180,rec=(t.recoil||0)*6;
   const bLen=(t.boss?31:24)-rec;
   const bx0=Math.cos(br)*t.facing*(4-rec*.3),by0=-16-Math.sin(br)*(4-rec*.3);
   const bx1=Math.cos(br)*t.facing*bLen,by1=-16-Math.sin(br)*bLen;
   const nx=-Math.sin(br)*t.facing,ny=-Math.cos(br);

   if(t.spec.id==='laser'){
    // Twin railgun barrel + glowing ion tip
    for(const off of [-2.2,2.2]){
     g.strokeStyle='#151e2b';g.lineWidth=3.6;g.lineCap='round';
     g.beginPath();g.moveTo(bx0+nx*off,by0+ny*off);g.lineTo(bx1+nx*off,by1+ny*off);g.stroke();
     g.strokeStyle='#e5b8ff';g.lineWidth=1.8;
     g.beginPath();g.moveTo(bx0+nx*off,by0+ny*off);g.lineTo(bx1+nx*off,by1+ny*off);g.stroke();
    }
    g.fillStyle='#f0d4ff';g.beginPath();g.arc(bx1,by1,3.2,0,TAU);g.fill();
   }else if(t.spec.id==='missile'){
    // Angled missile launcher pod
    g.strokeStyle='#151e2b';g.lineWidth=9.5;g.lineCap='butt';
    g.beginPath();g.moveTo(bx0,by0);g.lineTo(bx1,by1);g.stroke();
    g.strokeStyle=t.hitFlash>0?'#fff':t.spec.col;g.lineWidth=6.5;
    g.beginPath();g.moveTo(bx0,by0);g.lineTo(bx1,by1);g.stroke();
    g.fillStyle='#ff6b6b';g.beginPath();g.arc(bx1+nx*1.8,by1+ny*1.8,2,0,TAU);g.arc(bx1-nx*1.8,by1-ny*1.8,2,0,TAU);g.fill();
   }else if(t.spec.id==='multi'){
    // Triple rotary barrels
    for(const off of [-2.4,0,2.4]){
     g.strokeStyle='#182230';g.lineWidth=3;g.lineCap='round';
     g.beginPath();g.moveTo(bx0+nx*off,by0+ny*off);g.lineTo(bx1+nx*off,by1+ny*off);g.stroke();
     g.strokeStyle='#ffe4a8';g.lineWidth=1.5;
     g.beginPath();g.moveTo(bx0+nx*off,by0+ny*off);g.lineTo(bx1+nx*off,by1+ny*off);g.stroke();
    }
   }else{
    // Heavy cannon / mortar barrel + muzzle brake
    g.strokeStyle='#141d29';g.lineWidth=t.boss?8.8:6.5;g.lineCap='round';
    g.beginPath();g.moveTo(bx0,by0);g.lineTo(bx1,by1);g.stroke();
    g.strokeStyle=t.hitFlash>0?'#fff':t.spec.trim;g.lineWidth=t.boss?5.8:4;
    g.beginPath();g.moveTo(bx0,by0);g.lineTo(bx1,by1);g.stroke();
    g.fillStyle='#1f2d40';g.strokeStyle=t.spec.col;g.lineWidth=1.4;
    g.beginPath();g.arc(bx1,by1,t.boss?4.4:3.2,0,TAU);g.fill();g.stroke();
   }

   // HP bar (rounded pill + numeric HP) & team tag
   const bw=46,bh=7;
   g.fillStyle='rgba(5,10,18,0.84)';
   g.beginPath();g.roundRect(-bw/2,-41,bw,bh,3.5);g.fill();
   g.strokeStyle='rgba(255,255,255,0.24)';g.lineWidth=1;g.stroke();
   const hpW=Math.max(0,(bw-2)*(t.hp/t.maxHp));
   if(hpW>0){
    g.fillStyle=t.team===0?'#4ef2a8':'#ff6678';
    g.beginPath();g.roundRect(-bw/2+1,-40,hpW,bh-2,2.4);g.fill();
   }
   g.font='800 10px system-ui';g.textAlign='center';
   g.strokeStyle='rgba(0,0,0,0.88)';g.lineWidth=2.8;
   const tag=`${t.name} ${t.hp}`;
   g.strokeText(tag,0,-46);
   g.fillStyle=t.team===0?'#d9f7ff':'#ffdce0';
   g.fillText(tag,0,-46);

   // Floating charge bar right above tank while charging
   if(t===cur&&run.phase==='charging'){
    const cw=56,ch=7.5,pct=cl(run.charge,0,100);
    g.fillStyle='rgba(6,14,28,0.9)';
    g.beginPath();g.roundRect(-cw/2,-64,cw,ch,3.8);g.fill();
    g.strokeStyle='#ffe28a';g.lineWidth=1.1;g.stroke();
    g.fillStyle=pct>70?'#ff6b4a':pct>35?'#ffd65c':'#45e8ff';
    g.beginPath();g.roundRect(-cw/2+1,-63,(cw-2)*pct/100,ch-2,2.6);g.fill();
    g.font='900 11px monospace';g.fillStyle='#fff6cc';
    g.strokeText(Math.round(pct)+'%',0,-68);
    g.fillText(Math.round(pct)+'%',0,-68);
   }
   g.restore();
  }

  // Aiming trajectory preview (short hint during slingshot or charging)
  if(cur&&!cur.isAi&&(run.phase==='aim'||run.phase==='charging')&&(run.slingshot||run.charging)){
   const pwr=run.slingshot?run.slingshot.pwr:run.charge;
   const w=cur.ammo===1?cur.spec.w1:cur.spec.w0;
   const rad=cur.ang*Math.PI/180,spd=(230+pwr*6.4)*(w.spd||1);
   let px=cur.x+Math.cos(rad)*cur.facing*22,py=(cur.y-14)-Math.sin(rad)*22;
   let vx=Math.cos(rad)*cur.facing*spd,vy=-Math.sin(rad)*spd;
   g.fillStyle=cur.teleArm?'#7efcff':'rgba(255,235,140,0.94)';
   for(let i=0;i<16;i++){
    if(!w.noWind)vx+=run.wind*10.5*.032;
    vy+=GRAVITY*.032;px+=vx*.032;py+=vy*.032;
    g.globalAlpha=1-i/17;
    g.beginPath();g.arc(px,py,3.4-i*.13,0,TAU);g.fill();
   }
   g.globalAlpha=1;
  }

  // Orbital beams (HDR additive glow)
  if(run.beams.length){
   g.save();g.globalCompositeOperation='lighter';
   for(const b of run.beams){
    g.globalAlpha=b.life/b.max;
    g.strokeStyle=b.col;g.lineWidth=18*(b.life/b.max);
    g.beginPath();g.moveTo(b.x0,b.y0);g.lineTo(b.x1,b.y1);g.stroke();
    g.strokeStyle='#fff';g.lineWidth=5*(b.life/b.max);g.stroke();
   }
   g.restore();
  }

  // Projectiles & glowing ribbon trails (directional warheads + HDR core)
  for(const p of run.projs){
   if(p.delay>0)continue;
   if(p.trailPts&&p.trailPts.length>1){
    g.save();g.globalCompositeOperation='lighter';
    for(let i=1;i<p.trailPts.length;i++){
     const a=p.trailPts[i-1],b=p.trailPts[i],frac=i/p.trailPts.length;
     g.strokeStyle=p.trail;g.globalAlpha=frac*.75;
     g.lineWidth=(p.isEmber?2.8:5.2)*frac;g.lineCap='round';
     g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
    }
    g.restore();
   }
   g.save();
   g.translate(p.x,p.y);
   g.rotate(Math.atan2(p.vy,p.vx));
   g.fillStyle=p.col;
   g.beginPath();g.ellipse(0,0,p.isEmber?4.5:7.5,p.isEmber?3.2:4.5,0,0,TAU);g.fill();
   g.fillStyle='#fff';
   g.beginPath();g.ellipse(1.2,0,p.isEmber?2:3.2,p.isEmber?1.4:2,0,0,TAU);g.fill();
   g.restore();
  }

  // Particles (additive flash/rings + smoke + sparks)
  for(const pt of run.particles){
   g.save();g.globalAlpha=cl(pt.life/pt.max,0,1);
   if(pt.flash||pt.ring)g.globalCompositeOperation='lighter';
   if(pt.flash){
    const fg=g.createRadialGradient(pt.x,pt.y,0,pt.x,pt.y,pt.r);
    fg.addColorStop(0,'#fff');fg.addColorStop(.38,pt.col);fg.addColorStop(1,'transparent');
    g.fillStyle=fg;g.beginPath();g.arc(pt.x,pt.y,pt.r,0,TAU);g.fill();
   }else if(pt.ring){
    const rr=pt.maxR*(1-pt.life/pt.max);
    g.strokeStyle=pt.col;g.lineWidth=3.8;g.beginPath();g.arc(pt.x,pt.y,rr,0,TAU);g.stroke();
   }else{
    g.fillStyle=pt.col;g.beginPath();g.arc(pt.x,pt.y,pt.r,0,TAU);g.fill();
   }
   g.restore();
  }

  // Floating combat popups
  for(const pp of run.popups){
   g.save();g.globalAlpha=cl(pp.life/pp.max,0,1);
   g.font=(pp.big?'900 16px':'800 13px')+' system-ui';g.textAlign='center';
   g.strokeStyle='rgba(0,0,0,0.8)';g.lineWidth=3.5;g.strokeText(pp.txt,pp.x,pp.y);
   g.fillStyle=pp.col;g.fillText(pp.txt,pp.x,pp.y);
   g.restore();
  }
  g.restore();
 }

 function syncHud(){
  if(!hudEl||!run)return;
  const wStr=run.wind===0?'무풍 0':(run.wind>0?'▶ '+run.wind:'◀ '+Math.abs(run.wind));
  hudEl.querySelector('.ft-wind b').textContent=wStr;
  const tm=hudEl.querySelector('.ft-timer');
  tm.textContent=Math.ceil(run.timer)+'s';
  tm.classList.toggle('low',run.phase==='aim'&&run.timer<=5);
  hudEl.querySelector('.ft-score').textContent=run.score.toLocaleString()+'점';
 }

 function syncDock(){
  if(!dockEl||!run)return;
  const cur=activeTank(),locked=!cur||cur.isAi||run.phase!=='aim';
  if(cur){
   dockEl.querySelector('.ft-ang').textContent=Math.round(cur.ang)+'°';
   dockEl.querySelector('.ft-bar.fuel i').style.width=Math.round((cur.fuel/cur.maxFuel)*100)+'%';
   dockEl.querySelector('.ft-bar.fuel em').textContent='연료 '+Math.round(cur.fuel);
   const pwrVal=run.slingshot?run.slingshot.pwr:run.charging?run.charge:(cur.prevPwr||0);
   dockEl.querySelector('.ft-bar.pwr i').style.width=Math.round(pwrVal)+'%';
   dockEl.querySelector('.ft-bar.pwr em').textContent=run.charging||run.slingshot?'파워 '+Math.round(pwrVal)+'%':'파워 (길게 누름)';
   const prevEl=dockEl.querySelector('.ft-prev');
   if(cur.prevPwr!=null){prevEl.hidden=false;prevEl.style.left=cur.prevPwr+'%'}else prevEl.hidden=true;
   const ammoBtn=dockEl.querySelector('.ft-ammo');
   const w=cur.ammo===1?cur.spec.w1:cur.spec.w0;
   ammoBtn.textContent=cur.ammo===1?'★ '+w.name:(cur.cool[1]>0?w.name+' (특수 '+cur.cool[1]+'턴)':'● '+w.name);
   ammoBtn.classList.toggle('sp',cur.ammo===1);
   ammoBtn.disabled=locked||cur.cool[1]>0&&cur.ammo===0;
   dockEl.querySelectorAll('.ft-it').forEach((btn,i)=>{
    const left=cur.items[i];
    btn.classList.toggle('used',left<=0);
    btn.classList.toggle('armed',(i===0&&cur.shotsLeft>1)||(i===1&&cur.pwrBuff>1)||(i===3&&cur.teleArm));
    btn.disabled=locked||left<=0;
   });
  }
  dockEl.querySelectorAll('.ft-pad button,.ft-fire').forEach(b=>b.disabled=locked&&!(run.charging&&b.classList.contains('ft-fire')));
 }

 function useItem(idx){
  const cur=activeTank();
  if(!cur||cur.isAi||run.phase!=='aim'||cur.items[idx]<=0)return;
  cur.items[idx]--;sfx('item');
  if(idx===0){cur.shotsLeft+=1;spawnPopup(cur.x,cur.y-36,'×2 DOUBLE!','#ffd666',true)}
  else if(idx===1){cur.pwrBuff=1.35;spawnPopup(cur.x,cur.y-36,'POWER +35%','#ff9a52',true)}
  else if(idx===2){cur.hp=Math.min(cur.maxHp,cur.hp+35);spawnPopup(cur.x,cur.y-36,'REPAIR +35','#6effa8',true)}
  else if(idx===3){cur.teleArm=true;spawnPopup(cur.x,cur.y-36,'TELEPORT ARMED','#7efcff',true);setBanner('텔레포트 탄 장전! 착탄 지점으로 이동합니다')}
  syncDock();
 }

 function showSheet(html){sheetEl.innerHTML='<div class="ft-card">'+html+'</div>';sheetEl.hidden=false}
 function hideSheet(){sheetEl.hidden=true}

 function showLobby(){
  state='menu';
  const stageCards=STAGES.map((st,i)=>{
   const stars='★'.repeat(d.stars[i]||0)+'☆'.repeat(3-(d.stars[i]||0));
   return `<button class="ft-st ${d.stage===i?'on':''}" data-st="${i}"><b>${i+1}탄</b><span>${stars}</span></button>`;
  }).join('');
  const tankCards=TANKS.map((t,i)=>`<button class="ft-tank ${d.tank===i?'on':''}" data-tk="${i}"><b style="color:${t.col}">${t.name}</b><small>${t.role}</small></button>`).join('');

  showSheet(`
   <div class="ft-nav"><button data-a="exit">‹ 목록</button><button data-a="mute">${d.mute?'🔇 음소거':'🔊 효과음'}</button></div>
   <img class="ft-crest" src="fortress-icon.webp" alt="">
   <h2>포트리스 캐논</h2>
   <p>바람과 지형 파괴를 계산해 적 전차를 격파하세요</p>
   <div class="ft-tabs">
    <button class="${d.mode==='campaign'?'on':''}" data-md="campaign">캠페인</button>
    <button class="${d.mode==='skirmish'?'on':''}" data-md="skirmish">AI 대전</button>
    <button class="${d.mode==='pvp'?'on':''}" data-md="pvp">2인 대전</button>
   </div>
   <div class="ft-tanks">${tankCards}</div>
   ${d.mode==='campaign'?`<div class="ft-stages">${stageCards}</div><p><small>${STAGES[d.stage].name} · ${STAGES[d.stage].desc}</small></p>`:`
   <div class="ft-opts">
    <label class="ft-opt">전장 테마<select id="ftMap">${MAPS.map((m,i)=>`<option value="${i}" ${d.map===i?'selected':''}>${m.name}</option>`).join('')}</select></label>
    <label class="ft-opt">팀 구성<select id="ftTeam"><option value="0" ${d.team===0?'selected':''}>1 vs 1</option><option value="1" ${d.team===1?'selected':''}>2 vs 2</option></select></label>
    ${d.mode==='skirmish'?`<label class="ft-opt">AI 난이도<select id="ftDiff">${['쉬움','보통','어려움','마스터'].map((s,i)=>`<option value="${i}" ${d.diff===i?'selected':''}>${s}</option>`).join('')}</select></label>`:''}
   </div>`}
   <div class="ft-stats">
    <div><b>${d.wins}승</b><small>누적 승리</small></div>
    <div><b>${bestScore().toLocaleString()}</b><small>최고 점수</small></div>
    <div><b>${Object.values(d.stars).reduce((a,b)=>a+b,0)} / 30</b><small>캠페인 별</small></div>
   </div>
   <button class="go" data-a="start">전투 출격</button>
  `);
  sheetEl.querySelector('[data-a=exit]').onclick=close;
  sheetEl.querySelector('[data-a=mute]').onclick=()=>{d.mute=!d.mute;save();showLobby()};
  sheetEl.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{d.mode=b.dataset.md;save();showLobby()});
  sheetEl.querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{d.tank=+b.dataset.tk;save();showLobby()});
  sheetEl.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{d.stage=+b.dataset.st;save();showLobby()});
  const mSel=sheetEl.querySelector('#ftMap'),tSel=sheetEl.querySelector('#ftTeam'),dSel=sheetEl.querySelector('#ftDiff');
  if(mSel)mSel.onchange=()=>{d.map=+mSel.value;save()};
  if(tSel)tSel.onchange=()=>{d.team=+tSel.value;save()};
  if(dSel)dSel.onchange=()=>{d.diff=+dSel.value;save()};
  sheetEl.querySelector('[data-a=start]').onclick=()=>{
   run=newMatch({mode:d.mode,stage:d.stage,map:d.map,team:d.team,diff:d.diff});
   state='play';hideSheet();resize();syncHud();syncDock();
   setBanner(`${activeTank().name}의 턴! 드래그 조준 또는 FIRE`);
   sfx('item');
  };
 }

 function showPause(){
  if(state==='pause'||!run)return;
  state='pause';
  showSheet(`
   <h2>전투 일시정지</h2>
   <p>현재 전장 진행 상황이 유지됩니다.</p>
   <div class="ft-row">
    <button class="go" data-a="resume">계속하기</button>
   </div>
   <div class="ft-row">
    <button data-a="restart">다시 시작</button>
    <button data-a="lobby">작전실로</button>
    <button data-a="exit">목록으로</button>
   </div>
  `);
  sheetEl.querySelector('[data-a=resume]').onclick=()=>{state='play';hideSheet()};
  sheetEl.querySelector('[data-a=restart]').onclick=()=>{run=newMatch(run.cfg);state='play';hideSheet();syncHud();syncDock()};
  sheetEl.querySelector('[data-a=lobby]').onclick=()=>{run=null;showLobby()};
  sheetEl.querySelector('[data-a=exit]').onclick=close;
 }

 function showResult(){
  if(state==='over')return;
  state='over';
  const win=run.winner===0;
  showSheet(`
   <h2>${win?'전투 승리!':'아군 전멸...'}</h2>
   <p>${win?(run.cfg.mode==='campaign'?STAGES[run.cfg.stage].name+' 클리어!':'완벽한 포격으로 전장을 제압했습니다!'):'바람과 지형을 다시 읽어 재도전해 보세요.'}</p>
   <div class="ft-stats">
    <div><b>${run.score.toLocaleString()}</b><small>획득 점수</small></div>
    <div><b>${run.directHits}회</b><small>직격타</small></div>
    <div><b>${run.bungis}회</b><small>번지 유도</small></div>
   </div>
   <div class="ft-row">
    ${win&&run.cfg.mode==='campaign'&&run.cfg.stage<STAGES.length-1?'<button class="go" data-a="next">다음 스테이지 ›</button>':'<button class="go" data-a="again">한 판 더</button>'}
   </div>
   <div class="ft-row">
    <button data-a="lobby">작전실로</button>
    <button data-a="exit">목록으로</button>
   </div>
  `);
  const nextBtn=sheetEl.querySelector('[data-a=next]');
  if(nextBtn)nextBtn.onclick=()=>{d.stage=Math.min(STAGES.length-1,run.cfg.stage+1);save();run=newMatch({...run.cfg,stage:d.stage});state='play';hideSheet();syncHud();syncDock()};
  const againBtn=sheetEl.querySelector('[data-a=again]');
  if(againBtn)againBtn.onclick=()=>{run=newMatch(run.cfg);state='play';hideSheet();syncHud();syncDock()};
  sheetEl.querySelector('[data-a=lobby]').onclick=()=>{run=null;showLobby()};
  sheetEl.querySelector('[data-a=exit]').onclick=close;
 }

 function resize(){
  if(!cv)return;
  const r=cv.parentElement.getBoundingClientRect();
  W=Math.max(320,Math.floor(r.width));H=Math.max(240,Math.floor(r.height));
  dpr=window.hanpanDpr(2,devicePixelRatio||1);
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 }

 function screenToWorld(cx,cy){
  const r=cv.getBoundingClientRect();
  return {
   x:(cx-r.left-W*.5)/run.cam.zoom+run.cam.x,
   y:(cy-r.top-H*.5)/run.cam.zoom+run.cam.y
  };
 }

 function bindInput(){
  const hold=(btn,fn)=>{
   let iv=0;
   const start=e=>{e.preventDefault();fn();clearInterval(iv);iv=setInterval(fn,70)};
   const stop=()=>clearInterval(iv);
   btn.addEventListener('pointerdown',start);
   window.addEventListener('pointerup',stop);
   window.addEventListener('pointercancel',stop);
  };
  hold(dockEl.querySelector('[data-c=left]'),()=>{const t=activeTank();if(t&&!t.isAi&&run.phase==='aim'){moveTank(t,-7);run.cam.manual=0;syncDock()}});
  hold(dockEl.querySelector('[data-c=right]'),()=>{const t=activeTank();if(t&&!t.isAi&&run.phase==='aim'){moveTank(t,7);run.cam.manual=0;syncDock()}});
  hold(dockEl.querySelector('[data-c=up]'),()=>{const t=activeTank();if(t&&!t.isAi&&run.phase==='aim'){t.ang=cl(t.ang+2,t.spec.minAng,t.spec.maxAng);syncDock()}});
  hold(dockEl.querySelector('[data-c=down]'),()=>{const t=activeTank();if(t&&!t.isAi&&run.phase==='aim'){t.ang=cl(t.ang-2,t.spec.minAng,t.spec.maxAng);syncDock()}});

  dockEl.querySelector('.ft-ammo').onclick=()=>{
   const t=activeTank();if(!t||t.isAi||run.phase!=='aim')return;
   if(t.ammo===0&&t.cool[1]>0)return;
   t.ammo=t.ammo?0:1;sfx('tick');syncDock();
  };
  dockEl.querySelectorAll('.ft-it').forEach((b,i)=>b.onclick=()=>useItem(i));

  const fireBtn=dockEl.querySelector('.ft-fire');
  fireBtn.addEventListener('pointerdown',e=>{
   e.preventDefault();
   const t=activeTank();
   if(!t||t.isAi||run.phase!=='aim')return;
   run.phase='charging';run.charge=4;run.charging=true;
   fireBtn.classList.add('charging');syncDock();
  });
  const releaseFire=()=>{
   if(!run||!run.charging)return;
   run.charging=false;fireBtn.classList.remove('charging');
   const t=activeTank();
   if(t&&!t.isAi)fireWeapon(t,t.ang,Math.max(10,run.charge));
   syncDock();
  };
  window.addEventListener('pointerup',releaseFire);
  window.addEventListener('pointercancel',releaseFire);

  // Canvas slingshot aim (near tank) OR free camera scroll (elsewhere)
  cv.addEventListener('pointerdown',e=>{
   if(!run||state!=='play')return;
   cv.setPointerCapture(e.pointerId);
   const w=screenToWorld(e.clientX,e.clientY),t=activeTank();
   if(run.phase==='aim'&&t&&!t.isAi&&Math.hypot(w.x-t.x,w.y-(t.y-14))<95){
    run.slingshot={id:e.pointerId,x0:t.x,y0:t.y-14,pwr:20};
   }else{
    run.dragCam={id:e.pointerId,lx:e.clientX,ly:e.clientY};
    run.cam.manual=3.5;
   }
  });
  cv.addEventListener('pointermove',e=>{
   if(!run||state!=='play')return;
   if(run.slingshot&&run.slingshot.id===e.pointerId){
    const w=screenToWorld(e.clientX,e.clientY),t=activeTank();
    if(!t)return;
    const dx=t.x-w.x,dy=(t.y-14)-w.y;
    const dist=Math.hypot(dx,dy);
    if(dist>10){
     t.facing=dx>=0?1:-1;
     const deg=Math.atan2(-dy,Math.abs(dx))*180/Math.PI;
     t.ang=cl(Math.round(deg),t.spec.minAng,t.spec.maxAng);
     run.slingshot.pwr=cl(Math.round(dist*.82),10,100);
     syncDock();
    }
   }else if(run.dragCam&&run.dragCam.id===e.pointerId){
    const dx=e.clientX-run.dragCam.lx,dy=e.clientY-run.dragCam.ly;
    run.dragCam.lx=e.clientX;run.dragCam.ly=e.clientY;
    run.cam.tx=cl(run.cam.tx-dx/run.cam.zoom,200,WORLD_W-200);
    run.cam.ty=cl(run.cam.ty-dy/run.cam.zoom,120,WORLD_H-120);
    run.cam.x=run.cam.tx;run.cam.y=run.cam.ty;
    run.cam.manual=3.5;
   }
  });
  const endCv=e=>{
   if(!run)return;
   if(run.slingshot&&run.slingshot.id===e.pointerId){
    const t=activeTank(),pwr=run.slingshot.pwr;
    run.slingshot=null;
    if(t&&!t.isAi&&run.phase==='aim'&&pwr>=12)fireWeapon(t,t.ang,pwr);
    syncDock();
   }
   if(run.dragCam&&run.dragCam.id===e.pointerId)run.dragCam=null;
  };
  cv.addEventListener('pointerup',endCv);
  cv.addEventListener('pointercancel',endCv);

  hudEl.querySelector('[data-a=zoom]').onclick=()=>{
   if(!run)return;
   run.cam.zoom=run.cam.zoom>1.1?.75:run.cam.zoom<.85?1:1.3;
   hudEl.querySelector('[data-a=zoom]').textContent='🔍 '+Math.round(run.cam.zoom*100)+'%';
  };
  hudEl.querySelector('[data-a=focus]').onclick=()=>{
   const t=activeTank();if(!run||!t)return;
   run.cam.manual=0;run.cam.tx=t.x;run.cam.ty=t.y-75;
  };
  hudEl.querySelector('[data-a=pause]').onclick=showPause;
 }

 function onKeyDown(e){
  if(state!=='play'||!run)return;
  keys.add(e.code);
  const t=activeTank();
  if(e.code==='Space'&&t&&!t.isAi&&run.phase==='aim'){
   e.preventDefault();run.phase='charging';run.charge=4;run.chargeDir=1;run.charging=true;
   dockEl.querySelector('.ft-fire')?.classList.add('charging');syncDock();
  }else if(e.code==='Tab'&&t&&!t.isAi&&run.phase==='aim'){
   e.preventDefault();dockEl.querySelector('.ft-ammo')?.click();
  }else if(['Digit1','Digit2','Digit3','Digit4'].includes(e.code)){
   useItem(Number(e.code.slice(5))-1);
  }
 }
 function onKeyUp(e){
  keys.delete(e.code);
  if(e.code==='Space'&&run?.charging){
   run.charging=false;dockEl.querySelector('.ft-fire')?.classList.remove('charging');
   const t=activeTank();if(t&&!t.isAi)fireWeapon(t,t.ang,Math.max(10,run.charge));
   syncDock();
  }
 }

 function loop(now){
  raf=requestAnimationFrame(loop);
  if(hiddenPause||document.hidden||!window.hanpanFrame(loop,now))return;
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  step(dt);draw();
 }

 function open(){
  if(el)return;
  screen='fortress';
  el=document.createElement('div');el.id='fortress';
  el.innerHTML=`
   <div class="ft-hud">
    <div class="ft-hud-l"><button data-a="pause">⏸</button><span class="ft-pill ft-score">0점</span></div>
    <div class="ft-hud-c"><div class="ft-wind">바람 <b>0</b></div><span class="ft-pill ft-timer">20s</span></div>
    <div class="ft-hud-r"><button data-a="focus">🎯</button><button data-a="zoom">🔍 100%</button></div>
   </div>
   <div class="ft-stage"><canvas></canvas><div class="ft-banner" style="opacity:0"></div></div>
   <div class="ft-dock">
    <div class="ft-items"><div class="ft-it-row">${ITEMS.map((it,i)=>`<button class="ft-it" data-it="${i}" title="${it.desc}">${it.name}</button>`).join('')}</div></div>
    <div class="ft-meters">
     <div class="ft-bar fuel"><i></i><em>연료</em></div>
     <div class="ft-bar pwr"><i></i><span class="ft-prev" hidden></span><em>파워</em></div>
    </div>
    <div class="ft-controls">
     <div class="ft-pad"><button data-c="left">◀</button><button data-c="right">▶</button></div>
     <div class="ft-pad"><button data-c="down">▼</button><span class="ft-ang">45°</span><button data-c="up">▲</button></div>
     <button class="ft-ammo">● 고폭탄</button>
     <button class="ft-fire">FIRE</button>
    </div>
   </div>
   <div class="ft-sheet" hidden></div>`;
  document.body.append(el);
  cv=el.querySelector('canvas');hudEl=el.querySelector('.ft-hud');dockEl=el.querySelector('.ft-dock');
  sheetEl=el.querySelector('.ft-sheet');bannerEl=el.querySelector('.ft-banner');
  bindInput();resize();
  window.addEventListener('resize',resize);
  window.addEventListener('keydown',onKeyDown);
  window.addEventListener('keyup',onKeyUp);
  showLobby();
  last=performance.now();raf=requestAnimationFrame(loop);
 }

 function close(){
  cancelAnimationFrame(raf);raf=0;keys.clear();
  window.removeEventListener('resize',resize);
  window.removeEventListener('keydown',onKeyDown);
  window.removeEventListener('keyup',onKeyUp);
  el?.remove();el=cv=g=hudEl=dockEl=sheetEl=bannerEl=null;run=null;state='closed';
  home();
 }

 function back(){
  if(!el)return false;
  if(state==='menu'||state==='over'){close();return true}
  if(state==='pause'){state='play';hideSheet();return true}
  showPause();return true;
 }

 window.addEventListener('hanpanPause',()=>{hiddenPause=true;ac?.suspend?.().catch(()=>{});if(state==='play')showPause()});
 window.addEventListener('hanpanResume',()=>{hiddenPause=false;if(!d.mute)ac?.resume?.().catch(()=>{})});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenPause=true;if(state==='play')showPause()}else hiddenPause=false});

 return {card,open,close,back,best:bestScore,wins:winsCount,playing:()=>state==='play'||state==='pause'||state==='menu'||state==='over'};
})();
