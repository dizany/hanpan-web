const defense=(()=>{
const KEY='hanpan.defense1',COLS=9,ROWS=13,TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a;
const card=()=>collectionCard('defenseOpen','네온 디펜스','포탑을 배치해 네온 웨이브를 막아내세요','defense.open()','<polygon points="40,14 64,28 64,52 40,66 16,52 16,28" fill="#1b5478" stroke="#75f4ff"/><line x1="40" y1="40" x2="68" y2="12" stroke="#ff7ae8" stroke-width="5"/>').replace('종목 선택','게임 시작');
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
let d,el,cv,g,hudEl,dockEl,sheetEl,W=360,H=520,ts=40,dpr=1,raf=0,last=0,state='closed',ac=null,run=null,hiddenPause=false,clock=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
const loadImg=src=>{const i=new Image();i.src=src;return i};
const IMG={
 bg:loadImg('df-bg.webp'),
 towers:[0,1,2,3,4].map(n=>loadImg('df-t'+n+'.webp')),
 enemies:{drone:loadImg('df-e0.webp'),speed:loadImg('df-e1.webp'),tank:loadImg('df-e2.webp'),split:loadImg('df-e3.webp'),mini:loadImg('df-e3.webp'),shield:loadImg('df-e4.webp'),boss:loadImg('df-e5.webp')}
};
const okImg=im=>im&&im.complete&&im.naturalWidth>0;

const MAPS=[
 {
  name:'네온 회랑',sub:'구불구불 S자 통로',
  paths:[[[1,0],[1,2],[7,2],[7,5],[1,5],[1,8],[7,8],[7,10],[4,10],[4,12]]]
 },
 {
  name:'교차 요새',sub:'중앙 섬 집중 포격',
  paths:[[[0,2],[6,2],[6,6],[2,6],[2,9],[7,9],[7,12]]]
 },
 {
  name:'쌍둥이 관문',sub:'양 갈래 합류 방어',
  paths:[
   [[1,0],[1,4],[4,4],[4,7],[2,7],[2,10],[4,10],[4,12]],
   [[7,0],[7,4],[4,4],[4,7],[6,7],[6,10],[4,10],[4,12]]
  ]
 }
];

const TOWERS=[
 {id:'pulse',name:'펄스',cost:40,col:'#4ef2ff',dmg:15,range:2.45,rate:.46,desc:'빠른 단발 에너지',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#4ef2ff" stroke-width="2"><polygon points="12,3 20,8 20,16 12,21 4,16 4,8" fill="#4ef2ff" fill-opacity=".18"/><circle cx="12" cy="12" r="3" fill="#fff"/></svg>'},
 {id:'frost',name:'빙결',cost:55,col:'#8cbdff',dmg:10,range:2.25,rate:.82,slow:.48,desc:'광역 둔화 파동',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#9be8ff" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/></svg>'},
 {id:'mortar',name:'포격',cost:75,col:'#ffb84d',dmg:30,range:2.75,rate:1.45,aoe:1.15,desc:'범위 폭발 포탄',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#ffbe55" stroke-width="2"><circle cx="12" cy="12" r="8" fill="#ff9436" fill-opacity=".22"/><circle cx="12" cy="12" r="3.5" fill="#ffe69e"/></svg>'},
 {id:'laser',name:'레이저',cost:95,col:'#ff66d9',dmg:26,range:2.65,rate:0,desc:'연속 가속 광선',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#ff76e0" stroke-width="2" stroke-linecap="round"><polygon points="12,15 17,20 7,20" fill="#ff66d9" fill-opacity=".4"/><path d="M12 15L19 4" stroke-width="3"/><circle cx="19" cy="4" r="2" fill="#fff" stroke="none"/></svg>'},
 {id:'sniper',name:'저격',cost:110,col:'#ffe474',dmg:74,range:4.3,rate:1.85,desc:'초장거리 레일건',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="#ffe474" stroke-width="2"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1.8" fill="#fff"/></svg>'}
];
const TARGET_MODES=['선두','강적','근접'];
const KIND_NAMES={drone:'드론',speed:'고속',tank:'탱크',split:'분열',mini:'미니',shield:'방어막',boss:'보스'};
const EVOS=[
 [
  {name:'개틀링 펄스',desc:'연사 2배 · 초고속 탄막',col:'#5effe8'},
  {name:'체인 플라즈마',desc:'적 2체 추가 연쇄 전격',col:'#b88aff'}
 ],
 [
  {name:'절대영도',desc:'강력 둔화 · 0.6초 빙결 정지',col:'#82f6ff'},
  {name:'빙하 폭풍',desc:'광역 1.55× · 피해 1.8×',col:'#5ce8ff'}
 ],
 [
  {name:'네이팜 포격',desc:'3.5초 화염 지대 지속 피해',col:'#ff7a38'},
  {name:'핵융합 포탄',desc:'초광역 1.45× · 피해 1.75×',col:'#ffe066'}
 ],
 [
  {name:'프리즘 분광',desc:'2체 동시 조준 레이저',col:'#66ffe8'},
  {name:'과열 멸절광',desc:'최대 4배 과열 증폭 광선',col:'#ff549c'}
 ],
 [
  {name:'관통 레일건',desc:'직선 경로 적 전원 관통',col:'#7ef6ff'},
  {name:'크리티컬 캐논',desc:'35% 치명타 2.6× · 기절',col:'#ffe866'}
 ]
];

function sfx(f1,f2,len=.08,type='triangle',vol=.045){
 if(!ac||d.mute||!hub.sound())return;
 try{
  const o=ac.createOscillator(),a=ac.createGain(),now=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(f1,now);
  if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(40,f2),now+len);
  a.gain.setValueAtTime(.0001,now);a.gain.linearRampToValueAtTime(vol,now+.008);
  a.gain.exponentialRampToValueAtTime(.0001,now+len);
  o.connect(a).connect(ac.destination);o.start(now);o.stop(now+len+.01);
 }catch{}
}
function ensureAudio(){try{if(hub.sound()){ac??=new AudioContext();ac.resume?.().catch(()=>{})}}catch{}}

function expandPath(nodes){
 const pts=[];
 for(let i=0;i<nodes.length-1;i++){
  let [x1,y1]=nodes[i],[x2,y2]=nodes[i+1];
  const dx=Math.sign(x2-x1),dy=Math.sign(y2-y1);
  if(i===0)pts.push([x1,y1]);
  while(x1!==x2||y1!==y2){x1+=dx;y1+=dy;pts.push([x1,y1])}
 }
 return pts;
}
function buildMapData(idx){
 const m=MAPS[idx],lanes=m.paths.map(expandPath);
 const pathSet=new Set();
 const spawns=[],goal=lanes[0][lanes[0].length-1];
 for(const l of lanes){
  spawns.push(l[0]);
  for(const [x,y] of l)pathSet.add(x+','+y);
 }
 return {idx,name:m.name,lanes,pathSet,spawns,goal};
}

function loadData(){
 const raw=read();
 d={bestWave:[0,0,0],bestScore:0,clears:[false,false,false],map:0,mute:false,...raw};
 if(!Array.isArray(d.bestWave)||d.bestWave.length<3)d.bestWave=[0,0,0];
 if(!Array.isArray(d.clears)||d.clears.length<3)d.clears=[false,false,false];
 d.map=cl(d.map|0,0,2);
}

function newRun(mapIdx){
 const map=buildMapData(mapIdx);
 return {
  map,wave:0,endless:false,won:false,speed:1,gold:135,lives:20,score:0,kills:0,
  towers:[],enemies:[],shots:[],pools:[],fx:[],texts:[],
  skills:{emp:0,empMax:26,strike:0,strikeMax:34},
  queue:[],spawnCd:0,waveActive:false,nextCd:2.5,waveTotal:0,waveKilled:0,
  selTile:null,selTower:null,armed:-1,pulse:0,coreHit:0,shake:0,banner:'',bannerWarn:false,bannerT:0,lastHud:0
 };
}

function tileCenter(cx,cy){return [(cx+.5)*ts,(cy+.5)*ts]}
function towerName(t){return t.lv>=4&&t.branch?EVOS[t.type][t.branch==='A'?0:1].name:TOWERS[t.type].name}
function towerStats(t){
 const b=TOWERS[t.type],lv=Math.min(4,t.lv);
 let dmg=b.dmg*[1,1.72,2.85,4.2][lv-1];
 let range=(b.range+[0,.32,.68,.95][lv-1])*ts;
 let rate=b.rate?b.rate*[1,.88,.75,.66][lv-1]:0;
 let aoe=b.aoe?b.aoe*ts*(1+(Math.min(3,lv)-1)*.2):0;
 let slow=b.slow?b.slow+(Math.min(3,lv)-1)*.08:0;
 if(lv===4){
  if(t.type===0&&t.branch==='A')rate*=.48;
  if(t.type===1&&t.branch==='A')slow=.68;
  if(t.type===1&&t.branch==='B'){dmg*=1.8}
  if(t.type===2&&t.branch==='B'){aoe*=1.45;dmg*=1.75}
  if(t.type===4&&t.branch==='A'){range*=1.18;dmg*=1.1}
 }
 return {dmg,range,rate,aoe,slow};
}
function upCost(t){return Math.round(TOWERS[t.type].cost*(t.lv===1?.85:t.lv===2?1.45:2.15))}
function sellVal(t){return Math.round(t.spent*.75)}
function waveSummary(w){
 const counts={};
 for(const q of makeWaveQueue(w))counts[q.kind]=(counts[q.kind]||0)+q.count;
 const parts=Object.entries(counts).sort((a,b)=>(b[0]==='boss')-(a[0]==='boss')).map(([k,n])=>(k==='boss'?'⚠':'')+(KIND_NAMES[k]||k)+'×'+n);
 return parts.slice(0,4).join(' · ');
}

function makeWaveQueue(w){
 const list=[];
 const isBoss=w%5===0;
 const hpScale=Math.pow(1.22,w-1)*(w>20?Math.pow(1.12,w-20):1);
 const add=(kind,count,gap)=>list.push({kind,count,gap,hpScale});
 if(w===1){add('drone',7,.95)}
 else if(w===2){add('drone',10,.78)}
 else if(w===3){add('drone',6,.72);add('speed',5,.52)}
 else if(w===4){add('tank',3,1.25);add('drone',8,.65)}
 else if(w===5){add('drone',6,.7);add('boss',1,1.8);add('speed',5,.5)}
 else{
  add('drone',6+Math.min(10,Math.floor(w*.45)),.56);
  if(w>=6)add('speed',4+Math.min(8,Math.floor(w*.35)),.42);
  if(w>=7)add('split',2+Math.min(5,Math.floor((w-4)*.35)),.92);
  if(w>=8)add('shield',2+Math.min(5,Math.floor((w-5)*.3)),.9);
  if(w>=9)add('tank',2+Math.min(5,Math.floor((w-6)*.28)),1.05);
  if(isBoss)add('boss',w>=20?2:1,2.2);
 }
 return list;
}

function addSparks(x,y,col,n=8,spd=110){
 for(let i=0;i<n;i++){
  if(run.fx.length>150)run.fx.shift();
  const a=rnd(TAU),v=(.35+rnd(.85))*spd;
  run.fx.push({t:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+rnd(2.2),col,life:.32+rnd(.22),max:.52});
 }
}
function spawnEnemy(kind,hpScale,laneIdx=-1,startDist=0){
 const li=laneIdx>=0?laneIdx:Math.floor(rnd(run.map.lanes.length));
 const lane=run.map.lanes[li];
 const defs={
  drone:{hp:46,spd:1.35,gold:8,col:'#ff6b8b',r:.26,dmg:1},
  speed:{hp:30,spd:2.25,gold:9,col:'#5ef2ff',r:.21,dmg:1},
  tank:{hp:155,spd:.86,gold:15,col:'#ffaa54',r:.34,dmg:2},
  split:{hp:85,spd:1.15,gold:12,col:'#d67dff',r:.3,dmg:1},
  mini:{hp:34,spd:1.85,gold:5,col:'#f0a6ff',r:.19,dmg:1},
  shield:{hp:92,spd:1.18,gold:14,col:'#68baff',r:.29,dmg:1,sh:68},
  boss:{hp:720,spd:.68,gold:75,col:'#ff386e',r:.44,dmg:5,boss:true}
 };
 const b=defs[kind];
 const pos=posAt(lane,startDist);
 run.enemies.push({
  kind,lane:li,dist:startDist,x:pos[0],y:pos[1],
  hp:b.hp*hpScale,maxHp:b.hp*hpScale,
  sh:b.sh?b.sh*hpScale:0,maxSh:b.sh?b.sh*hpScale:0,
  spd:b.spd,gold:b.gold,col:b.col,r:b.r,dmg:b.dmg,boss:!!b.boss,
  slow:0,stun:0,hit:0,hpScale,burn:0
 });
}
function posAt(lane,dist){
 const max=lane.length-1,i=Math.min(max-1,Math.max(0,Math.floor(dist))),f=cl(dist-i,0,1);
 const a=lane[i],b=lane[i+1];
 return [(a[0]+(b[0]-a[0])*f+.5)*ts,(a[1]+(b[1]-a[1])*f+.5)*ts];
}

function addText(x,y,txt,col='#ffe07e'){
 if(run.texts.length>36)run.texts.shift();
 run.texts.push({x,y,txt,col,life:.72,max:.72});
}
function castSkill(id){
 if(state!=='play'||!run||!run.skills)return;
 ensureAudio();
 if(id==='emp'&&run.skills.emp<=0){
  run.skills.emp=run.skills.empMax;
  run.shake=Math.max(run.shake,.36);
  const dmg=25*(1+run.wave*.12);
  for(const e of run.enemies){
   if(e.hp<=0)continue;
   if(e.sh>0)e.sh=Math.max(0,e.sh*.55);
   e.slow=Math.max(e.slow,3.5);e.stun=Math.max(e.stun||0,1.4);
   damageEnemy(e,dmg);
  }
  run.fx.push({t:'ring',x:W/2,y:H/2,r:18,maxR:Math.hypot(W,H)*.65,col:'#6cf6ff',life:.52,max:.52});
  addText(W/2,H*.38,'⚡ EMP 충격파! 전체 정지','#7ef6ff');
  sfx(620,160,.36,'sawtooth',.08);hub.buzz?.(38);renderHud();
 }else if(id==='strike'&&run.skills.strike<=0){
  run.skills.strike=run.skills.strikeMax;
  run.shake=Math.max(run.shake,.46);
  const targets=run.enemies.filter(e=>e.hp>0).sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)||(run.map.lanes[a.lane].length-a.dist)-(run.map.lanes[b.lane].length-b.dist)).slice(0,5);
  const dmg=145*(1+run.wave*.18);
  for(let i=0;i<5;i++){
   const t=targets[i];
   const lane=run.map.lanes[i%run.map.lanes.length];
   const fallback=posAt(lane,Math.min(lane.length-1,2+i*2));
   const tx=t?t.x:fallback[0],ty=t?t.y:fallback[1];
   run.fx.push({t:'pillar',x:tx,y:ty,r:ts*.9,col:'#ffbe6b',life:.52,max:.52});
   addSparks(tx,ty,'#ffe07e',12,175);
   for(const e of run.enemies)if(e.hp>0&&Math.hypot(e.x-tx,e.y-ty)<ts*1.15)damageEnemy(e,dmg);
  }
  addText(W/2,H*.38,'☄ 궤도 성광 포격!','#ffe07e');
  sfx(220,760,.34,'sawtooth',.085);hub.buzz?.([25,30,30]);renderHud();
 }
}
function startNextWave(early=false){
 if(run.waveActive)return;
 if(early&&run.wave>0){
  const bonus=Math.max(6,Math.round(run.nextCd*3));
  run.gold+=bonus;addText(W/2,36,'조기 시작 +'+bonus+'G','#7effd2');
 }
 run.wave++;
 run.queue=makeWaveQueue(run.wave);
 run.waveTotal=run.queue.reduce((a,q)=>a+q.count,0);
 run.waveKilled=0;
 run.bannerWarn=run.wave%5===0;
 run.banner=run.bannerWarn?'⚠ BOSS WAVE '+run.wave+'!':'WAVE '+run.wave+' START!';
 run.bannerT=1.8;
 run.spawnCd=.15;run.waveActive=true;
 sfx(380,620,.18,'triangle',.055);
 renderHud();renderDock();
}

function damageEnemy(e,dmg){
 if(e.hp<=0)return;
 e.hit=.08;
 if(e.sh>0){
  const absorb=Math.min(e.sh,dmg);e.sh-=absorb;dmg-=absorb;
  if(dmg<=0)return;
 }
 e.hp-=dmg;
 if(e.hp<=0){
  if(e.slow>0||e.stun>0)addSparks(e.x,e.y,'#a9fcff',16,175);
  e.hp=0;run.kills++;if(e.kind!=='mini')run.waveKilled++;run.gold+=e.gold;run.score+=e.gold*10;
  addText(e.x,e.y-10,'+'+e.gold+'G',e.boss?'#ffe07e':'#9ef8ff');
  run.fx.push({t:'ring',x:e.x,y:e.y,r:e.r*ts*.7,maxR:e.r*ts*(e.boss?3.2:1.9),col:e.col,life:.32,max:.32});
  addSparks(e.x,e.y,e.boss?'#ffd966':e.col,e.boss?22:8,e.boss?180:115);
  if(e.boss){run.hitStop=.29;run.shake=Math.max(run.shake,.38);sfx(180,520,.38,'sawtooth',.08);hub.buzz(40)}
  if(e.kind==='split'){
   spawnEnemy('mini',e.hpScale,e.lane,Math.max(0,e.dist-.18));
   spawnEnemy('mini',e.hpScale,e.lane,Math.min(run.map.lanes[e.lane].length-1.1,e.dist+.12));
  }
  renderHud();renderDockLight();
 }
}

function pickTarget(t,st,skip=null){
 let best=null,bv=-1e9;
 const [tx,ty]=tileCenter(t.cx,t.cy);
 for(const e of run.enemies){
  if(e.hp<=0||e===skip)continue;
  const dist=Math.hypot(e.x-tx,e.y-ty);
  if(dist>st.range)continue;
  const rem=run.map.lanes[e.lane].length-1-e.dist;
  const v=t.mode===0?-rem:t.mode===1?e.hp+e.sh:-dist;
  if(v>bv){bv=v;best=e}
 }
 return best;
}

function step(dt){
 clock+=dt;
 if(state!=='play'||!run)return;
 run.hitStop=Math.max(0,(run.hitStop||0)-dt);
 const sDt=dt*run.speed*(run.hitStop>0?.38:1);
 run.pulse+=dt*2.4;
 if(run.skills){
  if(run.skills.emp>0)run.skills.emp=Math.max(0,run.skills.emp-sDt);
  if(run.skills.strike>0)run.skills.strike=Math.max(0,run.skills.strike-sDt);
 }
 if(run.coreHit>0)run.coreHit=Math.max(0,run.coreHit-dt);
 if(run.shake>0)run.shake=Math.max(0,run.shake-dt);
 if(run.bannerT>0)run.bannerT=Math.max(0,run.bannerT-dt);
 for(const t of run.towers){if(t.pop>0)t.pop=Math.max(0,t.pop-dt*5)}

 // Wave spawning
 if(run.waveActive){
  run.spawnCd-=sDt;
  if(run.spawnCd<=0&&run.queue.length){
   const q=run.queue[0];
   spawnEnemy(q.kind,q.hpScale);
   q.count--;run.spawnCd=q.gap;
   if(q.count<=0)run.queue.shift();
  }
  if(!run.queue.length&&!run.enemies.length){
   run.waveActive=false;
   const bonus=22+run.wave*4;
   run.gold+=bonus;run.score+=run.wave*100;
   if(run.wave>d.bestWave[run.map.idx])d.bestWave[run.map.idx]=run.wave;
   if(run.score>d.bestScore)d.bestScore=run.score;
   save();
   typeof festival!=='undefined'&&festival.progress?.(23,run.wave);
   addText(W/2,H*.45,'웨이브 '+run.wave+' 클리어! +'+bonus+'G','#82ffbe');
   sfx(520,880,.26,'triangle',.06);
   if(run.wave===20&&!run.won){
    run.won=true;d.clears[run.map.idx]=true;save();
    state='win';renderSheet();return;
   }
   run.nextCd=5.5;renderDock();
  }
 }else{
  if(run.wave>0){
   run.nextCd-=sDt;
   if(run.nextCd<=0)startNextWave(false);
  }
 }

 // Napalm burning pools (Mortar Evo A)
 for(let i=run.pools.length-1;i>=0;i--){
  const pl=run.pools[i];pl.life-=sDt;pl.tick-=sDt;
  if(pl.life<=0){run.pools.splice(i,1);continue}
  if(pl.tick<=0){
   pl.tick=.3;
   let source;
   for(const e of run.enemies)if(e.hp>0&&Math.hypot(e.x-pl.x,e.y-pl.y)<pl.r){
    source=e;e.burn=.8;damageEnemy(e,pl.dmg)
   }
   if(source){
    const nearby=run.enemies.find(e=>e.hp>0&&!e.burn&&Math.hypot(e.x-source.x,e.y-source.y)<ts*1.2);
    if(nearby){nearby.burn=.6;damageEnemy(nearby,pl.dmg*.3)}
   }
  }
 }

 // Enemies
 for(let i=run.enemies.length-1;i>=0;i--){
  const e=run.enemies[i];
  if(e.hp<=0){run.enemies.splice(i,1);continue}
  if(e.burn>0)e.burn=Math.max(0,e.burn-sDt);
  if(e.boss){
   e.roar=(e.roar??3)-sDt;
   if(e.roar<=.8&&!e.warned){e.warned=true;addText(e.x,e.y-20,'돌진 준비','#ffe57c')}
   if(e.roar<=0){
    e.warned=false;
    e.roar=7;run.fx.push({t:'ring',x:e.x,y:e.y,r:4,maxR:ts*2.5,col:'#ff5277',life:.55,max:.55});
    addText(e.x,e.y-16,'돌진','#ffca73')
   }
  }
  if(e.hit>0)e.hit-=sDt;
  if(e.slow>0)e.slow=Math.max(0,e.slow-sDt);
  if(e.stun>0){e.stun=Math.max(0,e.stun-sDt);continue}
  const spd=e.spd*(e.slow>0?(e.slowAmt||.48):1);
  e.dist+=spd*sDt*(e.boss&&e.roar>6?1.48:1);
  const lane=run.map.lanes[e.lane];
  if(e.dist>=lane.length-1){
   run.lives=Math.max(0,run.lives-e.dmg);run.coreHit=.5;run.shake=Math.max(run.shake,.28);
   sfx(140,70,.24,'sawtooth',.08);hub.buzz(35);
   addText(e.x,e.y-12,'-'+e.dmg+'♥','#ff7399');
   run.enemies.splice(i,1);
   if(run.lives<=0){
    if(run.score>d.bestScore)d.bestScore=run.score;
    save();state='over';renderSheet();return;
   }
   continue;
  }
  const p=posAt(lane,e.dist);e.x=p[0];e.y=p[1];
 }

 // Towers
 for(const t of run.towers){
  const st=towerStats(t),[tx,ty]=tileCenter(t.cx,t.cy);
  const tgt=pickTarget(t,st);
  if(t.type===3){
   // Laser beam ramps up damage over time on locked target (Evo B: max 4x, Evo A: dual prism beams)
   if(tgt){
    const maxHeat=t.lv===4&&t.branch==='B'?4.0:2.2;
    t.ang=Math.atan2(tgt.y-ty,tgt.x-tx);
    t.heat=t.lock===tgt?Math.min(maxHeat,(t.heat||1)+sDt*(t.lv===4&&t.branch==='B'?.95:.55)):1;
    t.lock=tgt;t.beam=tgt;
    damageEnemy(tgt,st.dmg*t.heat*sDt);
    if(t.lv===4&&t.branch==='A'){
     const tgt2=pickTarget(t,st,tgt);
     t.beam2=tgt2;
     if(tgt2)damageEnemy(tgt2,st.dmg*t.heat*.72*sDt);
    }else t.beam2=null;
   }else{t.beam=null;t.beam2=null;t.lock=null;t.heat=1}
   continue;
  }
  t.cd-=sDt;
  if(tgt){
   t.ang=Math.atan2(tgt.y-ty,tgt.x-tx);
   if(t.cd<=0){
    t.cd=st.rate;t.recoil=1;
    const b=TOWERS[t.type];
    const col=t.lv===4&&t.branch?EVOS[t.type][t.branch==='A'?0:1].col:b.col;
    if(t.type===4){
     if(t.lv===4&&t.branch==='A'){
      // Piercing Railgun hits every enemy along ray
      const ang=Math.atan2(tgt.y-ty,tgt.x-tx),len=st.range*1.12;
      const ex=tx+Math.cos(ang)*len,ey=ty+Math.sin(ang)*len;
      for(const e of run.enemies){
       if(e.hp<=0)continue;
       const rx=e.x-tx,ry=e.y-ty,along=rx*Math.cos(ang)+ry*Math.sin(ang),perp=Math.abs(-rx*Math.sin(ang)+ry*Math.cos(ang));
       if(along>=0&&along<=len&&perp<=ts*.48)damageEnemy(e,st.dmg);
      }
      run.fx.push({t:'rail',x1:tx,y1:ty,x2:ex,y2:ey,col,life:.26,max:.26});
     }else if(t.lv===4&&t.branch==='B'&&rnd()<.35){
      // Critical Cannon: 2.6x crit + brief stun
      tgt.stun=Math.max(tgt.stun||0,.45);
      damageEnemy(tgt,st.dmg*2.6);
      addText(tgt.x,tgt.y-18,'⚡CRIT!','#ffe866');
      run.fx.push({t:'rail',x1:tx,y1:ty,x2:tgt.x,y2:tgt.y,col:'#ffe866',life:.24,max:.24});
     }else{
      damageEnemy(tgt,st.dmg);
      run.fx.push({t:'rail',x1:tx,y1:ty,x2:tgt.x,y2:tgt.y,col,life:.22,max:.22});
     }
     sfx(820,240,.13,'sawtooth',.045);
    }else if(t.type===1){
     // Frost nova pulse hitting target & nearby
     const fr=ts*(t.lv===4&&t.branch==='B'?1.55:1.15);
     const slowAmt=t.lv===4&&t.branch==='A'?.32:.48;
     for(const e of run.enemies){
      if(Math.hypot(e.x-tgt.x,e.y-tgt.y)<fr){
       e.slow=2.6;e.slowAmt=Math.min(e.slowAmt||.48,slowAmt);
       if(t.lv===4&&t.branch==='A'&&!e.boss)e.stun=Math.max(e.stun||0,.6);
       damageEnemy(e,st.dmg);
      }
     }
     run.fx.push({t:'ring',x:tgt.x,y:tgt.y,r:4,maxR:fr,col,life:.32,max:.32});
     sfx(620,980,.09,'sine',.035);
    }else{
     run.shots.push({x:tx,y:ty,tgt,tx:tgt.x,ty:tgt.y,spd:t.type===2?255:t.lv===4&&t.branch==='A'?540:430,dmg:st.dmg,aoe:st.aoe,col,type:t.type,evo:t.lv===4?t.branch:''});
     sfx(t.type===2?210:680,t.type===2?95:420,.06,'triangle',.025);
    }
   }
  }
 }

 // Projectiles
 for(let i=run.shots.length-1;i>=0;i--){
  const s=run.shots[i];
  if(s.tgt&&s.tgt.hp>0){s.tx=s.tgt.x;s.ty=s.tgt.y}
  const dx=s.tx-s.x,dy=s.ty-s.y,dd=Math.hypot(dx,dy),mv=s.spd*sDt;
  if(dd<=mv+4){
   if(s.aoe>0){
    for(const e of run.enemies)if(e.hp>0&&Math.hypot(e.x-s.tx,e.y-s.ty)<s.aoe)damageEnemy(e,s.dmg);
    run.fx.push({t:'ring',x:s.tx,y:s.ty,r:6,maxR:s.aoe,col:s.col,life:.28,max:.28});
    if(s.type===2&&s.evo==='A'&&run.pools.length<6){
     run.pools.push({x:s.tx,y:s.ty,r:s.aoe*.9,life:3.5,max:3.5,tick:.2,dmg:s.dmg*.24});
    }
    sfx(150,70,.12,'sawtooth',.04);
   }else if(s.tgt&&s.tgt.hp>0){
    damageEnemy(s.tgt,s.dmg);
    if(s.type===0&&s.evo==='B'){
     // Chain Plasma jumps to 2 nearby enemies
     let last=s.tgt,hitSet=new Set([s.tgt]);
     for(let j=0;j<2;j++){
      let nextE=null,bd=ts*2.2;
      for(const e of run.enemies){
       if(e.hp<=0||hitSet.has(e))continue;
       const d0=Math.hypot(e.x-last.x,e.y-last.y);
       if(d0<bd){bd=d0;nextE=e}
      }
      if(!nextE)break;
      hitSet.add(nextE);
      damageEnemy(nextE,s.dmg*.65);
      run.fx.push({t:'chain',x1:last.x,y1:last.y,x2:nextE.x,y2:nextE.y,col:'#c694ff',life:.18,max:.18});
      last=nextE;
     }
    }
   }
   run.shots.splice(i,1);
  }else{
   s.x+=dx/dd*mv;s.y+=dy/dd*mv;
  }
 }

 // Effects & texts
 for(let i=run.fx.length-1;i>=0;i--){
  const f=run.fx[i];f.life-=sDt;
  if(f.t==='spark'){f.x+=f.vx*sDt;f.y+=f.vy*sDt;f.vx*=Math.max(0,1-3.2*sDt);f.vy*=Math.max(0,1-3.2*sDt)}
  if(f.life<=0)run.fx.splice(i,1);
 }
 for(let i=run.texts.length-1;i>=0;i--){run.texts[i].y-=26*dt;run.texts[i].life-=dt;if(run.texts[i].life<=0)run.texts.splice(i,1)}

 if(clock-run.lastHud>.12){run.lastHud=clock;renderHud();renderDockLight()}
}

function drawMiniMap(canvas,idx){
 const m=buildMapData(idx),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,c=w/COLS,r=h/ROWS;
 ctx.fillStyle='#081326';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='#1d3b5c';ctx.lineWidth=.8;
 for(let x=0;x<=COLS;x++){ctx.beginPath();ctx.moveTo(x*c,0);ctx.lineTo(x*c,h);ctx.stroke()}
 for(let y=0;y<=ROWS;y++){ctx.beginPath();ctx.moveTo(0,y*r);ctx.lineTo(w,y*r);ctx.stroke()}
 ctx.strokeStyle='#2cd8ff';ctx.lineWidth=Math.max(3,c*.48);ctx.lineCap='round';ctx.lineJoin='round';
 for(const l of m.lanes){
  ctx.beginPath();l.forEach(([x,y],i)=>{const px=(x+.5)*c,py=(y+.5)*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.stroke();
 }
 for(const [x,y] of m.spawns){ctx.fillStyle='#ff5c8a';ctx.beginPath();ctx.arc((x+.5)*c,(y+.5)*r,c*.32,0,TAU);ctx.fill()}
 ctx.fillStyle='#6effc0';ctx.beginPath();ctx.arc((m.goal[0]+.5)*c,(m.goal[1]+.5)*r,c*.36,0,TAU);ctx.fill();
}

function draw(){
 if(!cv||!run)return;
 g.save();
 if(run.shake>0){const s=run.shake*11;g.translate((Math.random()-.5)*s,(Math.random()-.5)*s)}
 // Full-board metallic orbital fortress deck
 if(okImg(IMG.bg)){
  g.drawImage(IMG.bg,0,0,W,H);
  g.fillStyle='rgba(6,12,24,.34)';g.fillRect(0,0,W,H);
 }else{
  g.fillStyle='#081326';g.fillRect(0,0,W,H);
 }
 // Subtle chamfered buildable-slot frames
 for(let y=0;y<ROWS;y++){
  for(let x=0;x<COLS;x++){
   if(!run.map.pathSet.has(x+','+y)){
    g.fillStyle='rgba(12,26,48,.30)';g.strokeStyle='rgba(92,224,255,.16)';g.lineWidth=1;
    g.beginPath();g.roundRect(x*ts+2,y*ts+2,ts-4,ts-4,5);g.fill();g.stroke();
   }
  }
 }
 // Sculpted recessed neon energy-conduit road trenches
 g.save();g.lineCap='round';g.lineJoin='round';
 for(const lane of run.map.lanes){
  g.strokeStyle='#050d1c';g.lineWidth=ts*.78;
  g.beginPath();lane.forEach(([x,y],i)=>{const p=tileCenter(x,y);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke();
  g.strokeStyle='rgba(56,220,255,.35)';g.lineWidth=ts*.66;
  g.beginPath();lane.forEach(([x,y],i)=>{const p=tileCenter(x,y);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke();
  g.strokeStyle='#0c1b33';g.lineWidth=ts*.56;
  g.beginPath();lane.forEach(([x,y],i)=>{const p=tileCenter(x,y);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke();
  g.strokeStyle='rgba(98,244,255,.55)';g.lineWidth=2.5;g.setLineDash([8,10]);g.lineDashOffset=-clock*34;
  g.beginPath();lane.forEach(([x,y],i)=>{const p=tileCenter(x,y);i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])});g.stroke();
 }
 g.setLineDash([]);g.restore();

 // Vortex spawn portals
 for(const [sx,sy] of run.map.spawns){
  const [px,py]=tileCenter(sx,sy);
  g.save();g.translate(px,py);g.globalCompositeOperation='lighter';
  const sg=g.createRadialGradient(0,0,2,0,0,ts*.54);
  sg.addColorStop(0,'#ffd6e4');sg.addColorStop(.45,'rgba(255,58,108,.65)');sg.addColorStop(1,'rgba(255,40,90,0)');
  g.fillStyle=sg;g.beginPath();g.arc(0,0,ts*.54,0,TAU);g.fill();
  g.rotate(clock*2.2);g.strokeStyle='#ff7ea8';g.lineWidth=2.4;g.setLineDash([7,6]);
  g.beginPath();g.arc(0,0,ts*.34,0,TAU);g.stroke();g.restore();
 }
 // Spinning holographic Reactor Core
 {
  const [gx,gy]=tileCenter(run.map.goal[0],run.map.goal[1]),hit=run.coreHit>0;
  g.save();g.translate(gx,gy);g.globalCompositeOperation='lighter';
  const cg=g.createRadialGradient(0,0,2,0,0,ts*.58);
  cg.addColorStop(0,hit?'#ffb8c9':'#c8ffea');cg.addColorStop(.5,hit?'rgba(255,60,108,.55)':'rgba(68,255,192,.45)');cg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=cg;g.beginPath();g.arc(0,0,ts*.58,0,TAU);g.fill();
  g.rotate(clock*.9);g.strokeStyle=hit?'#ff6b98':'#72ffce';g.lineWidth=2.6;
  g.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU,r=ts*.34;k?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.stroke();
  g.restore();
 }

 // Selected tile highlight or armed ghost
 if(run.selTile){
  const [cx,cy]=run.selTile;
  g.strokeStyle='#7ef9ff';g.lineWidth=2.4;g.fillStyle='#4ef2ff22';
  g.fillRect(cx*ts+2,cy*ts+2,ts-4,ts-4);g.strokeRect(cx*ts+2,cy*ts+2,ts-4,ts-4);
  if(run.armed>=0){
   const [px,py]=tileCenter(cx,cy),rr=TOWERS[run.armed].range*ts;
   g.fillStyle=TOWERS[run.armed].col+'18';g.strokeStyle=TOWERS[run.armed].col+'88';g.lineWidth=1.6;
   g.beginPath();g.arc(px,py,rr,0,TAU);g.fill();g.stroke();
   const ti=IMG.towers[run.armed];
   if(okImg(ti)){g.globalAlpha=.68;const sz=ts*1.42;g.drawImage(ti,px-sz/2,py-sz/2,sz,sz);g.globalAlpha=1}
  }
 }
 // Selected placed tower range ring
 if(run.selTower){
  const [px,py]=tileCenter(run.selTower.cx,run.selTower.cy),st=towerStats(run.selTower),col=TOWERS[run.selTower.type].col;
  g.fillStyle=col+'18';g.strokeStyle=col+'aa';g.lineWidth=1.8;
  g.beginPath();g.arc(px,py,st.range,0,TAU);g.fill();g.stroke();
 }

 // Napalm burning pools (Mortar Evo A)
 for(const pl of run.pools){
  const a=Math.min(1,pl.life/1.0);
  g.save();g.globalCompositeOperation='lighter';
  const pg=g.createRadialGradient(pl.x,pl.y,3,pl.x,pl.y,pl.r);
  pg.addColorStop(0,'rgba(255,224,108,'+(a*.65)+')');pg.addColorStop(.55,'rgba(255,96,32,'+(a*.42)+')');pg.addColorStop(1,'rgba(255,40,10,0)');
  g.fillStyle=pg;g.beginPath();g.arc(pl.x,pl.y,pl.r,0,TAU);g.fill();g.restore();
 }

 // Illustrated Rotating Turrets with upgrade halo, recoil & pop bounce
 for(const t of run.towers){
  const [px,py]=tileCenter(t.cx,t.cy),b=TOWERS[t.type],img=IMG.towers[t.type];
  const eCol=t.lv===4&&t.branch?EVOS[t.type][t.branch==='A'?0:1].col:b.col;
  if(t.recoil>0)t.recoil=Math.max(0,t.recoil-.08);
  const popSc=t.pop>0?1+Math.sin(t.pop*Math.PI)*.26:1;
  g.save();g.translate(px,py);g.scale(popSc,popSc);
  // Tech pedestal shadow + upgrade ring
  g.fillStyle='rgba(0,0,0,.52)';g.beginPath();g.arc(0,3,ts*.42,0,TAU);g.fill();
  g.fillStyle='#0a172c';g.strokeStyle=t.lv===4?eCol:t.lv===3?'#ffe278':t.lv===2?'#92f8ff':b.col+'99';g.lineWidth=t.lv>=3?2.8:1.8;
  g.beginPath();g.arc(0,0,ts*.40,0,TAU);g.fill();g.stroke();
  if(t.lv>=2){
   g.save();g.rotate(clock*(t.lv===4?2.0:t.lv===3?1.2:.7));g.setLineDash([5,5]);
   g.strokeStyle=t.lv===4?eCol:t.lv===3?'#ffd85c88':'#75f5ff66';g.lineWidth=t.lv===4?2.2:1.5;
   g.beginPath();g.arc(0,0,ts*(t.lv===4?.49:.46),0,TAU);g.stroke();g.restore();
  }
  g.rotate(t.ang||0);
  const kick=(t.recoil||0)*3.8;
  if(okImg(img)){
   const sz=ts*(t.type===3||t.type===4?1.62:1.42);
   g.drawImage(img,-sz/2-kick,-sz/2,sz,sz);
  }else{
   g.fillStyle=eCol;g.beginPath();g.arc(0,0,ts*.3,0,TAU);g.fill();
  }
  if(t.lv===4){
   g.fillStyle=eCol;g.strokeStyle='#e3ffff';g.lineWidth=1;
   for(const sign of [-1,1]){
    g.beginPath();g.moveTo(-ts*.39,sign*ts*.22);
    g.lineTo(-ts*.54,sign*ts*.47);g.lineTo(ts*(t.branch==='A'?.56:.26),sign*ts*.28);
    g.closePath();g.fill();g.stroke()
   }
  }
  // Muzzle flash on recent fire
  if((t.recoil||0)>.5){
   g.globalCompositeOperation='lighter';
   const fx=ts*.44,fr=ts*.22*t.recoil;
   const fg=g.createRadialGradient(fx,0,1,fx,0,fr);
   fg.addColorStop(0,'#fff');fg.addColorStop(.5,eCol);fg.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=fg;g.beginPath();g.arc(fx,0,fr,0,TAU);g.fill();
  }
  g.restore();
  // Level pips
  for(let k=0;k<t.lv;k++){
   g.fillStyle=t.lv===4?'#fff08a':'#ffe282';g.strokeStyle='#151226';g.lineWidth=1;
   g.beginPath();g.arc(px+(k-(t.lv-1)/2)*6.2,py+ts*.38,t.lv===4?2.7:2.4,0,TAU);g.fill();g.stroke();
  }
 }

 // Active laser beams (additive glow; dual beam for Evo A Prism!)
 for(const t of run.towers){
  if(t.type===3&&t.beam&&t.beam.hp>0){
   const [px,py]=tileCenter(t.cx,t.cy);
   const beams=t.beam2&&t.beam2.hp>0?[t.beam,t.beam2]:[t.beam];
   const bCol=t.lv===4&&t.branch==='A'?'rgba(90,255,232,.56)':t.lv===4&&t.branch==='B'?'rgba(255,66,138,.62)':'rgba(255,66,214,.48)';
   for(const bm of beams){
    g.save();g.globalCompositeOperation='lighter';g.lineCap='round';
    g.strokeStyle=bCol;g.lineWidth=9+(t.heat-1)*4.5;
    g.beginPath();g.moveTo(px,py);g.lineTo(bm.x,bm.y);g.stroke();
    g.strokeStyle='#fff';g.lineWidth=2.4;
    g.beginPath();g.moveTo(px,py);g.lineTo(bm.x,bm.y);g.stroke();
    const ig=g.createRadialGradient(bm.x,bm.y,1,bm.x,bm.y,13);
    ig.addColorStop(0,'#fff');ig.addColorStop(.5,bCol);ig.addColorStop(1,'rgba(255,60,200,0)');
    g.fillStyle=ig;g.beginPath();g.arc(bm.x,bm.y,13,0,TAU);g.fill();g.restore();
   }
  }
 }

 // Illustrated 3D Metallic Enemies oriented along lane heading
 for(const e of run.enemies){
  const lane=run.map.lanes[e.lane],i0=Math.min(lane.length-2,Math.max(0,Math.floor(e.dist)));
  const a=lane[i0],b=lane[i0+1],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const r=e.r*ts,img=IMG.enemies[e.kind];
  g.save();g.translate(e.x,e.y);
  if(e.boss){
   g.save();g.globalCompositeOperation='lighter';
   g.strokeStyle='#ff3c7899';g.lineWidth=3;
   g.beginPath();g.arc(0,0,r*1.18+Math.sin(clock*8)*2,0,TAU);g.stroke();g.restore();
  }
  g.fillStyle='rgba(0,0,0,.48)';g.beginPath();g.ellipse(0,r*.55,r*.92,r*.52,0,0,TAU);g.fill();
  g.save();g.rotate(ang);
  if(okImg(img)){
   const sz=r*(e.kind==='mini'?2.2:e.boss?2.75:2.9);
   g.drawImage(img,-sz/2,-sz/2,sz,sz);
   if(e.hit>0){g.globalCompositeOperation='lighter';g.globalAlpha=.75;g.drawImage(img,-sz/2,-sz/2,sz,sz)}
   else if(e.stun>0||e.slow>0){g.globalCompositeOperation='lighter';g.globalAlpha=.42;g.drawImage(img,-sz/2,-sz/2,sz,sz)}
  }else{
   g.fillStyle=e.hit>0?'#fff':e.col;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
  }
  g.restore();
  if(e.burn>0){
   for(let j=0;j<5;j++){
    const v=(clock*2+j*.37)%1;
    g.fillStyle=j%2?'#ff661ccb':'#ffd664bf';g.beginPath();
    g.ellipse((j-2)*r*.37,-v*r*1.7,3*(1-v),r*.53,Math.sin(clock*9+j)*.4,0,TAU);g.fill()
   }
  }
  if(e.slow>0||e.stun>0){
   g.beginPath();for(let j=0;j<6;j++)g.lineTo((r+4)*Math.cos(j*TAU/6),(r+4)*Math.sin(j*TAU/6));
   g.closePath();g.fillStyle='#64faff42';g.strokeStyle='#ccffff';g.lineWidth=1.5;g.fill();g.stroke()
  }
  if(e.sh>0){
   g.strokeStyle='#72f6ff';g.lineWidth=2.4;g.fillStyle='rgba(92,235,255,.16)';
   g.beginPath();g.arc(0,0,r+4,0,TAU);g.fill();g.stroke();
  }
  // Crisp HP bar
  const bw=Math.max(18,r*1.95),pct=cl(e.hp/e.maxHp,0,1);
  g.fillStyle='#060e20e6';g.fillRect(-bw/2,-r-10,bw,4.5);
  g.fillStyle=e.boss?'#ff5c8a':e.stun>0?'#92f8ff':e.slow>0?'#6ce8ff':'#62f5a8';
  g.fillRect(-bw/2+1,-r-9,(bw-2)*pct,2.5);
  g.restore();
 }

 // Glowing Projectiles & FX (including sparks, chain lightning & orbital pillars!)
 g.save();g.globalCompositeOperation='lighter';
 for(const s of run.shots){
  const sr=s.type===2?7.5:5;
  const sg=g.createRadialGradient(s.x,s.y,1,s.x,s.y,sr*1.8);
  sg.addColorStop(0,'#fff');sg.addColorStop(.45,s.col);sg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=sg;g.beginPath();g.arc(s.x,s.y,sr*1.8,0,TAU);g.fill();
 }
 for(const f of run.fx){
  const a=Math.max(0,f.life/f.max);
  if(f.t==='ring'){
   const rr=f.r+(f.maxR-f.r)*(1-a);
   g.strokeStyle=f.col;g.globalAlpha=a*.9;g.lineWidth=3*a+1;
   g.beginPath();g.arc(f.x,f.y,rr,0,TAU);g.stroke();
   g.fillStyle=f.col;g.globalAlpha=a*.22;g.beginPath();g.arc(f.x,f.y,rr*.7,0,TAU);g.fill();
  }else if(f.t==='rail'||f.t==='chain'){
   g.globalAlpha=a;g.strokeStyle=f.col;g.lineWidth=(f.t==='chain'?5:7)*a;g.beginPath();g.moveTo(f.x1,f.y1);
   if(f.t==='chain')for(let j=1;j<7;j++)g.lineTo(f.x1+(f.x2-f.x1)*j/7+6*Math.sin(j*4+clock*46),f.y1+(f.y2-f.y1)*j/7+6*Math.cos(j*4+clock*46));
   g.lineTo(f.x2,f.y2);g.stroke();
   g.strokeStyle='#fff';g.lineWidth=2.2*a;g.stroke();
  }else if(f.t==='pillar'){
   const pg=g.createLinearGradient(f.x-f.r*.5,0,f.x+f.r*.5,0);
   pg.addColorStop(0,'rgba(255,180,70,0)');pg.addColorStop(.5,'rgba(255,248,200,'+a+')');pg.addColorStop(1,'rgba(255,180,70,0)');
   g.globalAlpha=a;g.fillStyle=pg;g.fillRect(f.x-f.r*.5,0,f.r,f.y+8);
   g.fillStyle='rgba(255,220,120,'+(a*.6)+')';g.beginPath();g.arc(f.x,f.y,f.r*(1.15-a*.25),0,TAU);g.fill();
  }else if(f.t==='spark'){
   g.globalAlpha=a;g.fillStyle=f.col;
   g.beginPath();g.arc(f.x,f.y,f.r*a,0,TAU);g.fill();
  }
 }
 g.restore();
 // Crimson breach edge glow on core hit
 if(run.coreHit>0){
  g.save();
  const rg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);
  rg.addColorStop(0,'rgba(255,40,80,0)');rg.addColorStop(1,'rgba(255,40,90,'+(run.coreHit*.85)+')');
  g.fillStyle=rg;g.fillRect(0,0,W,H);g.restore();
 }
 // Wave announce toast banner
 if(run.bannerT>0&&run.banner){
  const a=Math.min(1,run.bannerT/.35);
  g.save();g.globalAlpha=a;
  const bh=34,by=H*.18;
  const bg=g.createLinearGradient(0,by,W,by);
  bg.addColorStop(0,'rgba(0,0,0,0)');
  bg.addColorStop(.2,run.bannerWarn?'rgba(110,16,44,.88)':'rgba(10,36,62,.86)');
  bg.addColorStop(.8,run.bannerWarn?'rgba(110,16,44,.88)':'rgba(10,36,62,.86)');
  bg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=bg;g.fillRect(0,by-bh/2,W,bh);
  g.strokeStyle=run.bannerWarn?'#ff6b9899':'#6ef5ff88';g.lineWidth=1.5;
  g.beginPath();g.moveTo(W*.15,by-bh/2);g.lineTo(W*.85,by-bh/2);g.moveTo(W*.15,by+bh/2);g.lineTo(W*.85,by+bh/2);g.stroke();
  g.font='900 16px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=run.bannerWarn?'#ffd0de':'#e8ffff';g.fillText(run.banner,W/2,by+1);
  g.restore();
 }
 // Floating gold/wave texts
 g.textAlign='center';g.textBaseline='middle';
 for(const t of run.texts){
  g.globalAlpha=Math.max(0,t.life/t.max);
  g.font='900 12px system-ui';g.strokeStyle='#050a18';g.lineWidth=3.2;g.strokeText(t.txt,t.x,t.y);
  g.fillStyle=t.col;g.fillText(t.txt,t.x,t.y);
 }
 g.globalAlpha=1;g.restore();
}

function resize(){
 if(!el||!cv)return;
 const stage=el.querySelector('.df-stage');
 const wb=el.querySelector('.df-waveinfo');
 const wbH=(wb&&wb.offsetHeight?wb.offsetHeight+12:0);
 const sw=Math.max(200,(stage.clientWidth||innerWidth)-16),sh=Math.max(220,(stage.clientHeight||innerHeight-160)-14-wbH);
 ts=Math.floor(Math.min(sw/COLS,sh/ROWS));
 W=ts*COLS;H=ts*ROWS;
 dpr=window.hanpanDpr(2.5,devicePixelRatio||1);
 cv.style.width=W+'px';cv.style.height=H+'px';
 cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));
 g.setTransform(dpr,0,0,dpr,0,0);
}

function renderHud(){
 if(!hudEl||!run)return;
 hudEl.querySelector('.df-pill.w').textContent='W'+run.wave+(run.endless?'∞':'/20');
 hudEl.querySelector('.df-pill.hp').textContent='♥ '+run.lives;
 hudEl.querySelector('.df-pill.g').textContent='◆ '+run.gold;
 const sb=hudEl.querySelector('[data-act="spd"]');
 sb.textContent=run.speed+'×';
 sb.classList.toggle('on',run.speed===2);
 sb.classList.toggle('fast3',run.speed===3);
 const eb=hudEl.querySelector('[data-act="emp"]'),kb=hudEl.querySelector('[data-act="strike"]');
 if(eb&&run.skills){
  eb.disabled=run.skills.emp>0;
  eb.textContent=run.skills.emp>0?Math.ceil(run.skills.emp)+'s':'⚡';
  eb.classList.toggle('rdy',run.skills.emp<=0);
 }
 if(kb&&run.skills){
  kb.disabled=run.skills.strike>0;
  kb.textContent=run.skills.strike>0?Math.ceil(run.skills.strike)+'s':'☄';
  kb.classList.toggle('rdy',run.skills.strike<=0);
 }
 const wb=el?.querySelector('.df-waveinfo');
 if(wb){
  const boss=run.enemies.find(e=>e.boss&&e.hp>0);
  const top=wb.querySelector('.df-wtop'),fill=wb.querySelector('.df-wbar i');
  if(boss){
   wb.classList.add('boss');
   top.innerHTML=`<b>⚠ 보스 출현</b><span>HP ${Math.ceil(boss.hp)} / ${Math.ceil(boss.maxHp)}</span>`;
   fill.style.width=Math.round(cl(boss.hp/boss.maxHp,0,1)*100)+'%';
  }else{
   wb.classList.remove('boss');
   if(run.wave===0){
    top.innerHTML=`<b>다음 W1</b><span>${waveSummary(1)}</span>`;
    fill.style.width='0%';
   }else if(run.waveActive){
    const rem=run.enemies.length+run.queue.reduce((a,q)=>a+q.count,0);
    const pct=run.waveTotal?cl(run.waveKilled/run.waveTotal,0,1):0;
    top.innerHTML=`<b>WAVE ${run.wave}${run.endless?'∞':'/20'}</b><span>남은 적 ${rem}기 · 격파 ${run.waveKilled}/${run.waveTotal}</span>`;
    fill.style.width=Math.round(pct*100)+'%';
   }else{
    top.innerHTML=`<b>다음 W${run.wave+1} (${Math.max(0,Math.ceil(run.nextCd))}s)</b><span>${waveSummary(run.wave+1)}</span>`;
    fill.style.width='100%';
   }
  }
 }
}

function renderDockLight(){
 if(!dockEl||!run)return;
 const wb=dockEl.querySelector('.df-wavebar span'),go=dockEl.querySelector('.df-wavebar button');
 if(wb&&go){
  const armedTxt=run.armed>=0?'['+TOWERS[run.armed].name+'] 빈 칸을 탭해 설치 (다시 눌러 해제)':run.selTile?'선택한 칸에 설치할 포탑을 고르세요':'';
  if(run.waveActive){wb.textContent=armedTxt||('적 '+run.enemies.length+'기 진행 중 · 포탑이나 빈 칸 탭해 설치');go.hidden=true}
  else{wb.textContent=armedTxt||('다음 W'+(run.wave+1)+': '+waveSummary(run.wave+1));go.hidden=false;go.textContent=run.wave===0?'1웨이브 시작':'지금 호출 (+G)'}
 }
 dockEl.querySelectorAll('.df-tw').forEach((b,i)=>{b.disabled=run.gold<TOWERS[i].cost});
 if(run.selTower){
  const cost=upCost(run.selTower);
  const upBtn=dockEl.querySelector('[data-tact="up"]');
  if(upBtn)upBtn.disabled=run.gold<cost;
  const eA=dockEl.querySelector('[data-tact="evoA"]'),eB=dockEl.querySelector('[data-tact="evoB"]');
  if(eA)eA.disabled=run.gold<cost;
  if(eB)eB.disabled=run.gold<cost;
 }
}

function renderDock(){
 if(!dockEl||!run)return;
 if(run.selTower){
  const t=run.selTower,b=TOWERS[t.type],st=towerStats(t),cost=upCost(t);
  if(t.lv===3){
   const evs=EVOS[t.type];
   dockEl.innerHTML=`<div class="df-sel evoPick">
    <div class="df-sel-info"><b>${b.name} Lv.3 진화 선택 (◆${cost})</b><span>두 갈래 특화 진화 중 선택 · 판매 +${sellVal(t)}</span></div>
    <div class="df-evo-btns">
     <button class="evo" data-tact="evoA" ${run.gold<cost?'disabled':''}><b>${evs[0].name}</b><small>${evs[0].desc}</small></button>
     <button class="evo b" data-tact="evoB" ${run.gold<cost?'disabled':''}><b>${evs[1].name}</b><small>${evs[1].desc}</small></button>
     <button class="sell" data-tact="sell">판매</button>
    </div>
   </div>`;
   return;
  }
  const max=t.lv>=4,desc=t.lv===4&&t.branch?EVOS[t.type][t.branch==='A'?0:1].desc:b.desc;
  dockEl.innerHTML=`<div class="df-sel">
   <div class="df-sel-info"><b>${towerName(t)} ${max?'★MAX':'Lv.'+t.lv}</b><span>피해 ${Math.round(st.dmg)} · ${desc}</span></div>
   <div class="df-sel-btns">
    ${max?'':`<button class="up" data-tact="up" ${run.gold<cost?'disabled':''}>강화 ${cost}</button>`}
    <button data-tact="mode">${TARGET_MODES[t.mode]}</button>
    <button class="sell" data-tact="sell">판매 +${sellVal(t)}</button>
   </div>
  </div>`;
 }else{
  const hint=run.armed>=0?'['+TOWERS[run.armed].name+'] 빈 칸을 탭해 설치 (다시 눌러 해제)':run.waveActive?'적 진행 중 · 빈 칸 탭 후 포탑 설치':'다음 W'+(run.wave+1)+': '+waveSummary(run.wave+1);
  dockEl.innerHTML=`<div class="df-wavebar"><span>${hint}</span><button data-tact="wave" ${run.waveActive?'hidden':''}>${run.wave===0?'1웨이브 시작':'지금 호출 (+G)'}</button></div>
   <div class="df-build">${TOWERS.map((tw,i)=>`<button class="df-tw ${run.armed===i?'armed':''}" data-tw="${i}" ${run.gold<tw.cost?'disabled':''}><img src="df-t${i}.webp" alt=""><b>${tw.name}</b><em>${tw.cost}G</em></button>`).join('')}</div>`;
 }
}

function placeTower(cx,cy,type){
 const tw=TOWERS[type];if(run.gold<tw.cost)return false;
 if(run.map.pathSet.has(cx+','+cy)||run.towers.some(t=>t.cx===cx&&t.cy===cy))return false;
 run.gold-=tw.cost;
 const t={cx,cy,type,lv:1,branch:'',spent:tw.cost,cd:.1,ang:0,recoil:0,pop:1,mode:0,beam:null,beam2:null,lock:null,heat:1};
 run.towers.push(t);
 run.fx.push({t:'ring',x:(cx+.5)*ts,y:(cy+.5)*ts,r:4,maxR:ts*.75,col:tw.col,life:.25,max:.25});
 addSparks((cx+.5)*ts,(cy+.5)*ts,tw.col,6,85);
 sfx(420,680,.08,'triangle',.045);hub.buzz(12);
 run.selTile=null;
 if(run.gold<tw.cost)run.armed=-1;
 renderHud();renderDock();
 return true;
}

function onCanvasTap(e){
 if(state!=='play'||!run)return;
 ensureAudio();
 const r=cv.getBoundingClientRect(),cx=Math.floor((e.clientX-r.left)/ts),cy=Math.floor((e.clientY-r.top)/ts);
 if(cx<0||cx>=COLS||cy<0||cy>=ROWS)return;
 const hit=run.towers.find(t=>t.cx===cx&&t.cy===cy);
 if(hit){run.armed=-1;run.selTile=null;run.selTower=run.selTower===hit?null:hit;renderDock();return}
 run.selTower=null;
 if(run.map.pathSet.has(cx+','+cy)){run.selTile=null;run.armed=-1;renderDock();return}
 if(run.armed>=0){
  if(!placeTower(cx,cy,run.armed)){run.selTile=[cx,cy];renderDock()}
 }else{
  run.selTile=[cx,cy];renderDock();
 }
}

function renderSheet(){
 if(!sheetEl)return;
 if(state==='play'){sheetEl.hidden=true;return}
 sheetEl.hidden=false;
 if(state==='title'){
  sheetEl.innerHTML=`<div class="df-card">
   <div class="df-nav"><button data-act="leave">목록</button><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button></div>
   <img class="df-crest" src="defense-icon.webp" alt="">
   <small class="eyebrow">NEON DEFENSE</small><h2>네온 디펜스</h2>
   <div class="df-stats-grid"><div><b>${Math.max(...d.bestWave)}W</b><small>최고 웨이브</small></div><div><b>${d.bestScore}</b><small>최고 점수</small></div><div><b>${d.clears.filter(Boolean).length}/3</b><small>맵 제패</small></div></div>
   <div class="df-maps">${MAPS.map((m,i)=>`<button class="df-map ${d.map===i?'on':''}" data-map="${i}"><canvas width="90" height="130"></canvas><b>${m.name}</b><span>${d.clears[i]?'★ 제패':'최고 '+d.bestWave[i]+'W'}</span></button>`).join('')}</div>
   <button class="go" data-act="start">작전 시작</button>
   <div class="df-tip">포탑 2갈래 특화 진화 · EMP/궤도 포격 · 3배속 지원!</div>
  </div>`;
  sheetEl.querySelectorAll('.df-map canvas').forEach((c,i)=>drawMiniMap(c,i));
 }else if(state==='pause'){
  sheetEl.innerHTML=`<div class="df-card">
   <small class="eyebrow">PAUSED</small><h3>잠시 쉬기</h3>
   <div class="df-stats-grid"><div><b>W${run.wave}</b><small>웨이브</small></div><div><b>♥ ${run.lives}</b><small>생명</small></div><div><b>◆ ${run.gold}</b><small>에너지</small></div></div>
   <button class="go" data-act="resume">계속하기</button>
   <div class="df-row"><button data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button><button data-act="start">다시 시작</button><button data-act="title">맵 선택</button></div>
  </div>`;
 }else if(state==='win'){
  sheetEl.innerHTML=`<div class="df-card">
   <small class="eyebrow">SECTOR SECURED!</small><h2>${run.map.name} 방어 성공</h2>
   <div class="df-stats-grid"><div><b>${run.score}</b><small>점수</small></div><div><b>${run.kills}</b><small>격파</small></div><div><b>♥ ${run.lives}</b><small>남은 생명</small></div></div>
   <button class="go" data-act="endless">무한 웨이브 도전</button>
   <div class="df-row"><button data-act="title">맵 선택</button><button data-act="start">다시 도전</button></div>
  </div>`;
 }else if(state==='over'){
  sheetEl.innerHTML=`<div class="df-card">
   <small class="eyebrow">BREACH DETECTED</small><h2>방어선 돌파</h2>
   <div class="df-stats-grid"><div><b>W${run.wave}</b><small>도달</small></div><div><b>${run.kills}</b><small>격파</small></div><div><b>${run.score}</b><small>점수</small></div></div>
   <button class="go" data-act="start">다시 도전</button>
   <div class="df-row"><button data-act="title">맵 선택</button><button data-act="leave">목록</button></div>
  </div>`;
 }
 sheetEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.map!=null){d.map=+b.dataset.map;save();renderSheet();return}
  const act=b.dataset.act;
  if(act==='leave')leave();
  else if(act==='mute'){d.mute=!d.mute;save();renderSheet()}
  else if(act==='start'){ensureAudio();run=newRun(d.map);state='play';resize();renderHud();renderDock();sheetEl.hidden=true;last=performance.now()}
  else if(act==='resume'){ensureAudio();state='play';sheetEl.hidden=true;last=performance.now()}
  else if(act==='title'){run=null;state='title';renderSheet()}
  else if(act==='endless'){ensureAudio();run.endless=true;run.nextCd=4;state='play';sheetEl.hidden=true;renderHud();renderDock();last=performance.now()}
 };
}

function frame(now){
 if(state==='closed')return;
 if(hiddenPause||!window.hanpanFrame(frame,now,state==='title'?'preview':state)){
  if(hiddenPause||state==='pause'||document.hidden)last=now;
  raf=requestAnimationFrame(frame);return
 }
 const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 if(!hiddenPause)step(dt);
 draw();
 if(state!=='closed')raf=requestAnimationFrame(frame);
}
function onPause(){if(!el)return;hiddenPause=true;ac?.suspend?.().catch(()=>{});if(state==='play'){state='pause';renderSheet()}}
function onVis(){if(document.hidden)onPause();else if(el){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}
function onFocus(){if(el&&!document.hidden){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}

function open(){
 if(el)return;
 loadData();screen='defense';hiddenPause=false;run=null;state='title';
 el=document.createElement('div');el.id='defense';
 el.innerHTML=`<div class="df-hud"><button data-act="exit" aria-label="일시정지">❚❚</button><div class="df-stats"><span class="df-pill w">W0/20</span><span class="df-pill hp">♥ 20</span><span class="df-pill g">◆ 135</span></div><div class="df-ctrl"><button data-act="emp" class="df-sk rdy" aria-label="EMP 충격파">⚡</button><button data-act="strike" class="df-sk strike rdy" aria-label="궤도 포격">☄</button><button data-act="spd">1×</button></div></div>
  <div class="df-stage"><div class="df-waveinfo"><div class="df-wtop"><b>작전 준비</b><span>포탑 배치 후 웨이브를 시작하세요</span></div><div class="df-wbar"><i></i></div></div><canvas></canvas></div>
  <div class="df-dock"></div>
  <div class="df-sheet"></div>`;
 document.body.append(el);
 cv=el.querySelector('canvas');g=cv.getContext('2d');
 hudEl=el.querySelector('.df-hud');dockEl=el.querySelector('.df-dock');sheetEl=el.querySelector('.df-sheet');
 hudEl.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.act==='exit'){if(state==='play'){state='pause';renderSheet()}}
  else if(b.dataset.act==='spd'&&run){run.speed=run.speed===1?2:run.speed===2?3:1;renderHud()}
  else if(b.dataset.act==='emp')castSkill('emp');
  else if(b.dataset.act==='strike')castSkill('strike');
 };
 dockEl.onclick=e=>{
  const b=e.target.closest('button');if(!b||!run)return;
  ensureAudio();
  if(b.dataset.tw!=null){
   const ti=+b.dataset.tw;
   if(run.selTile){placeTower(run.selTile[0],run.selTile[1],ti);return}
   run.armed=run.armed===ti?-1:ti;renderDock();return;
  }
  const act=b.dataset.tact;
  if(act==='wave')startNextWave(true);
  else if(act==='up'&&run.selTower&&run.selTower.lv<3){
   const cost=upCost(run.selTower);
   if(run.gold>=cost){
    const t=run.selTower;run.gold-=cost;t.spent+=cost;t.lv++;t.pop=1;
    const [tx,ty]=tileCenter(t.cx,t.cy);
    run.fx.push({t:'ring',x:tx,y:ty,r:6,maxR:ts*.95,col:'#ffe278',life:.34,max:.34});
    addSparks(tx,ty,'#ffe278',10,120);
    sfx(520,860,.12,'triangle',.055);renderHud();renderDock();
   }
  }else if((act==='evoA'||act==='evoB')&&run.selTower&&run.selTower.lv===3){
   const cost=upCost(run.selTower);
   if(run.gold>=cost){
    const t=run.selTower;run.gold-=cost;t.spent+=cost;t.lv=4;t.branch=act==='evoA'?'A':'B';t.pop=1.2;
    const ev=EVOS[t.type][t.branch==='A'?0:1],[tx,ty]=tileCenter(t.cx,t.cy);
    run.fx.push({t:'ring',x:tx,y:ty,r:8,maxR:ts*1.3,col:ev.col,life:.42,max:.42});
    addSparks(tx,ty,ev.col,18,160);
    addText(tx,ty-14,'★ '+ev.name,ev.col);
    sfx(580,1040,.18,'triangle',.07);hub.buzz?.(24);renderHud();renderDock();
   }
  }else if(act==='mode'&&run.selTower){
   run.selTower.mode=(run.selTower.mode+1)%TARGET_MODES.length;renderDock();
  }else if(act==='sell'&&run.selTower){
   run.gold+=sellVal(run.selTower);run.towers=run.towers.filter(t=>t!==run.selTower);run.selTower=null;sfx(320,220,.08,'triangle',.04);renderHud();renderDock();
  }
 };
 cv.onpointerdown=onCanvasTap;
 window.addEventListener('resize',resize);
 resize();renderSheet();last=performance.now();raf=requestAnimationFrame(frame);
}

function leave(){
 cancelAnimationFrame(raf);window.removeEventListener('resize',resize);
 ac?.suspend?.().catch(()=>{});el?.remove();el=cv=g=hudEl=dockEl=sheetEl=run=null;state='closed';hiddenPause=false;home();
}
function back(){
 if(state==='title'){leave();return true}
 if(state==='play'){
  if(run&&(run.selTower||run.selTile||run.armed>=0)){run.selTower=null;run.selTile=null;run.armed=-1;renderDock();return true}
  state='pause';renderSheet();return true;
 }
 if(state==='pause'){state='play';sheetEl.hidden=true;last=performance.now();return true}
 if(state==='win'||state==='over'){run=null;state='title';renderSheet();return true}
 return false;
}

window.addEventListener('hanpanPause',onPause);
window.addEventListener('focus',onFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)onPause();else onVis()});
return {playing:()=>state==='play',open,back,card,best:()=>read().bestScore||0,bestWave:()=>Math.max(0,...(read().bestWave||[0]))};
})();
