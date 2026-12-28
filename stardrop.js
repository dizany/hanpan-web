// Starfall workshop. Board coordinates are integer cells, time is in milliseconds.
const stardrop=(()=>{
const W=9,H=17,unit=24,key='hanpan.stardrop.v1';
const shapes=['1111','11/11','111/010','100/111','001/111','110/011','011/110'];
const palette=['#53dee3','#ffc95a','#c09aff','#7c9bff','#ff9262','#f8739c','#7adc8b'];
const prices=[0,80,220,460,800];
const blank=()=>Array(W).fill(0);
const card=()=>collectionCard('starLaunch','별빛 블록','일곱 가지 블록으로 가로줄을 완성해요.','stardrop.open()',
 '<path fill="#73d7d1" d="M7 34h22v22H7zM29 34h22v22H29zM51 34h22v22H51zM29 56h22v22H29z"/><path fill="#ffe398" d="M40 1l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z"/>').replace('종목 선택','게임 시작');
let root,ctx,preview,game,mode,meta,raf,last,clock,ac,dirty,flash,notice,until,wellShake=0;
const pending=[],fxParticles=[],dropTrails=[];
const wellStars=Array.from({length:26},(_,i)=>[(i*73+19)%216,(i*47+13)%408,(i%3)*.6+.7,(i*1.7)%6.28]);
const held=new Map(),$=id=>root.querySelector('#sd'+id);
function drawType(){
 if(!game.bag.length){
   game.bag=shapes.map((_,i)=>i);
   for(let i=game.bag.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));
     [game.bag[i],game.bag[j]]=[game.bag[j],game.bag[i]];
   }
 }
 return game.bag.pop();
}
function piece(type){
 const rows=shapes[type].split('/'),cells=[];
 rows.forEach((line,y)=>[...line].forEach((v,x)=>{if(v==='1')cells.push([x,y])}));
 return {type,cells,x:Math.floor((W-rows[0].length)/2),y:0};
}
function fits(p,dx=0,dy=0){
 return p.cells.every(([x,y])=>{
   const u=p.x+x+dx,v=p.y+y+dy;
   return u>=0&&u<W&&v>=0&&v<H&&!game.rows[v][u];
 });
}
function level(){return Math.min(20,game.start+Math.floor(game.lines/8))}
function speed(){return Math.max(65,Math.round(840*.87**(level()-1)))}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(meta))}catch{}
}
let challenge=0;
function complete(){
 game.p=null;meta.run=null;
 if(game.challenge===1)meta.fast=Math.min(meta.fast||Infinity,game.elapsed);
 if(game.challenge===2)meta.timed=Math.max(meta.timed||0,game.score);
 game.done=true;persist();panel('over');dirty=true
}
function snapshot(){
 if(game?.challenge&&(mode==='play'||mode==='pause')){meta.run=game;persist();return}
 if(mode==='play'||mode==='pause'){meta.run=game;meta.best=Math.max(meta.best,game.score);meta.maxLines=Math.max(meta.maxLines,game.lines);persist()}
}
function beep(hz,len=.07,delay=0){
 if(!hub.sound())return;
 if(!ac||!meta.sound)return;
 const osc=ac.createOscillator(),vol=ac.createGain(),at=ac.currentTime+delay;
 osc.type='triangle';osc.frequency.value=hz;
 vol.gain.setValueAtTime(.11,at);vol.gain.exponentialRampToValueAtTime(.0001,at+len);
 osc.connect(vol);vol.connect(ac.destination);osc.start(at);osc.stop(at+len);
}
const trackNames=['별빛 산책','궤도 여행','유성 질주'];
const trackFor=lv=>lv<5?0:lv<10?1:2;
let song=null,previous=null,track=-1,fadeStart=0;
function silence(release=false){
 previous?.pause();previous=null;song?.pause();
 if(release){song=null;track=-1}
}
function music(){
 if(!meta.music||!hub.sound()||mode!=='play'){silence();return}
 const n=trackFor(level());
 if(n!==track){
  previous?.pause();previous=song&&!song.paused?song:null;
  song=new Audio('star-'+n+'.ogg');track=n;song.loop=true;
  song.volume=previous?0:.44;fadeStart=performance.now()
 }else song.volume=.44;
 song.play().catch(()=>{})
}
function blend(){
 if(!previous||song.paused||song.readyState<2)return;
 const t=Math.min(1,(performance.now()-fadeStart)/1050);
 song.volume=.44*Math.sin(t*Math.PI/2);previous.volume=.44*Math.cos(t*Math.PI/2);
 if(t===1){previous.pause();previous=null}
}
function chime(midi,delay,len=.3){
 if(!ac||!meta.sound||!hub.sound())return;
 const t=ac.currentTime+delay,hz=440*2**((midi-69)/12);
 for(const [ratio,amp] of [[1,.105],[2.003,.024],[3,.009]]){
  const o=ac.createOscillator(),g=ac.createGain();
  o.frequency.value=hz*ratio;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.008);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.01)
 }
}
function clearSound(lines){
 const notes=[[],[64,71],[60,67,76],[57,64,69,76],[48,60,64,67,72,79,84]][lines];
 const rise=[0,2,4,5,7,9,11,12][Math.min(7,game.chain-1)];
 notes.forEach((n,i)=>chime(n+rise,i*(lines===4?.048:.064)));
 if(game.chain>1)chime(72+rise,.37,.41)
}
function newRecord(){
 const old=game.prior??0;
 return game.challenge===1?game.done&&game.elapsed<(old||Infinity):game.score>old
}
function finale(){
 if(newRecord()){
  [60,64,67,72,76,79].forEach((n,i)=>chime(n,.23+i*.087,.42));
  [60,67,76,84].forEach(n=>chime(n,.85,.82))
 }else if(!game.done)[392,330,247,165].forEach((h,i)=>beep(h,.29,i*.14))
}
function spawn(stored=null){
 game.p=stored||game.next;
 if(!stored)game.next=piece(drawType());
 game.fall=game.lock=game.resets=0;game.lastRot=false;
 if(!fits(game.p)){
   game.p=null;
   meta.run=null;
   if(game.challenge){if(game.challenge===2)meta.timed=Math.max(meta.timed||0,game.score);persist();panel('over');dirty=true;return}
   meta.maxLines=Math.max(meta.maxLines,game.lines);
   meta.best=Math.max(meta.best,game.score);
   meta.top=[...meta.top,{chain:game.longest,score:game.score,lines:game.lines,lv:level()}].sort((a,b)=>b.score-a.score||b.lines-a.lines).slice(0,5);
   persist();
   panel('over');
 }else snapshot();
 dirty=true;
}
function reserve(){
 if(game.usedHold)return;
 const fresh=piece(game.p.type);
 const previous=game.stored;
 game.stored=fresh;
 game.usedHold=true;game.lastRot=false;
 spawn(previous);
 if(mode==='play')beep(740,.14);
}
function isTSpin(p){
 if(!p||p.type!==2||!game.lastRot)return false;
 const set=new Set(p.cells.map(([x,y])=>x+','+y));
 const center=p.cells.find(([x,y])=>[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>set.has((x+dx)+','+(y+dy))).length>=3);
 if(!center)return false;
 const cx=p.x+center[0],cy=p.y+center[1];
 let corners=0;
 for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  const ux=cx+dx,uy=cy+dy;
  if(ux<0||ux>=W||uy<0||uy>=H||game.rows[uy][ux])corners++;
 }
 return corners>=3;
}
function settle(){
 game.usedHold=false;
 const p=game.p;
 const tSpin=isTSpin(p);
 game.lastRot=false;
 p.cells.forEach(([x,y],i)=>game.rows[p.y+y][p.x+x]=p.type+1);
 const full=[];
 game.rows.forEach((r,i)=>{if(r.every(Boolean))full.push(i)});
 const before=level();
 if(full.length){
   game.chain++;
   game.longest=Math.max(game.longest,game.chain);
   const difficult=full.length===4||tSpin;
   game.b2b=difficult?(game.b2b||0)+1:0;
   const b2bMult=game.b2b>=2?1.5:1;
   const base=tSpin?[150,400,800,1200][Math.min(3,full.length)]:prices[full.length];
   const gain=Math.round((base+50*(game.chain-1))*before*b2bMult);
   game.score+=gain;game.lines+=full.length;
   if(full.length===4){hub.d.quad++;hub.write();hub.buzz(25)}
   wellShake=Math.max(wellShake,tSpin||full.length>=4?230:120);
   for(const fy of full){
    const rowCols=game.rows[fy];
    for(let sx=0;sx<W;sx++){
     const col=tSpin?'#d488ff':palette[((rowCols[sx]||1)&15)-1];
     for(let k=0;k<2;k++)fxParticles.push({x:sx*24+12+(Math.random()-.5)*12,y:fy*24+12+(Math.random()-.5)*8,vx:(Math.random()-.5)*160,vy:-45-Math.random()*135,r:1.8+Math.random()*2.6,col,life:1});
    }
   }
   const tag=tSpin?'✦ T-SPIN '+full.length+'줄 ':full.length===4?'★ 4줄 ':'';
   const b2bTag=game.b2b>=2?'B2B×'+game.b2b+' ':'';
   notice=tag+b2bTag+(game.chain>1?game.chain+'연속 ':'')+(level()>before?'레벨 '+level()+' ':'')+'+'+gain;
   until=clock+(tSpin||game.b2b>=2?1650:1250);
   flash={start:clock,rows:full.map(y=>[y,game.rows[y]]),tSpin};
   game.rows=game.rows.filter(r=>!r.every(Boolean));
   while(game.rows.length<H)game.rows.unshift(blank());
   clearSound(tSpin?Math.min(4,full.length+1):full.length);
   if(tSpin||game.b2b>=2)hub.buzz?.([18,22,26]);
   if(trackFor(level())!==trackFor(before))music();
   if(game.challenge===1&&game.lines>=40)return complete();
 }else if(tSpin){
   const gain=150*before;game.score+=gain;game.chain=0;
   notice='✦ T-SPIN MINI +'+gain;until=clock+1150;
   for(const [cx,cy] of p.cells)fxParticles.push({x:(p.x+cx)*24+12,y:(p.y+cy)*24+12,vx:(Math.random()-.5)*110,vy:-35-Math.random()*80,r:2.2,col:'#d68eff',life:1});
   chime(72,0,.22);chime(79,.06,.26);hub.buzz?.(15);
 }else{game.chain=0;beep(135,.09)}
 spawn();
}
function placement(p){
 if(!fits(p))return false;
 if(!fits(game.p,0,1)&&game.resets<8){game.resets++;game.lock=0}
 game.p=p;dirty=true;return true;
}
function rotate(){
 const p=game.p;
 if(p.type===1)return;
 const w=1+Math.max(...p.cells.map(c=>c[0])),h=1+Math.max(...p.cells.map(c=>c[1]));
 const cells=p.cells.map(([x,y])=>meta.counterClockwise?[y,w-1-x]:[h-1-y,x]);
 const cx=p.x+Math.floor(w/2)-Math.floor(h/2),cy=Math.max(0,p.y+Math.floor(h/2)-Math.floor(w/2));
 for(const [x,y] of [[0,0],[0,1],[0,2],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[0,-2]]){
   if(placement({...p,x:cx+x,y:cy+y,cells})){game.lastRot=true;beep(545);return}
 }
}
function move(action){
 if(mode!=='play')return;
 if(flash){
   if(['left','right','cw','hold'].includes(action)&&pending.length<4)pending.push(action);
   return;
 }
 if(action==='hold'){reserve();return}
 const p=game.p;
 if(action==='left'||action==='right'){if(placement({...p,x:p.x+(action==='right'?1:-1)}))game.lastRot=false}
 if(action==='cw')rotate();
 if(action==='down'&&fits(p,0,1)){p.y++;game.score++;game.fall=game.lock=0;game.lastRot=false;dirty=true}
 if(action==='drop'){
   const startY=p.y;
   while(fits(p,0,1)){p.y++;game.score+=2}
   if(p.y>startY){
     game.lastRot=false;
     const col=palette[p.type];
     const xs=[...new Set(p.cells.map(c=>p.x+c[0]))];
     for(const gx of xs)dropTrails.push({x:gx*24,y0:startY*24,y1:(p.y+2)*24,col,life:1});
     for(const [cx,cy] of p.cells)fxParticles.push({x:(p.x+cx)*24+12,y:(p.y+cy)*24+20,vx:(Math.random()-.5)*70,vy:-20-Math.random()*55,r:1.5+Math.random()*1.6,col,life:.75});
     wellShake=Math.max(wellShake,70);
   }
   settle();
 }
}
function press(id,action){
 if(mode!=='play'||held.has(id))return;
 const horizontal=action==='left'||action==='right';
 held.set(id,{action,horizontal,next:clock+(action==='down'?55:115)});
 move(action);
}
function tick(ms){
 clock+=ms;
 if(wellShake>0){wellShake=Math.max(0,wellShake-ms);dirty=true}
 if(dropTrails.length){
   for(let i=dropTrails.length-1;i>=0;i--){dropTrails[i].life-=ms/190;if(dropTrails[i].life<=0)dropTrails.splice(i,1)}
   dirty=true
 }
 if(fxParticles.length){
   const dt=ms/1000;
   for(let i=fxParticles.length-1;i>=0;i--){
     const q=fxParticles[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=290*dt;q.life-=dt*2.1;
     if(q.life<=0)fxParticles.splice(i,1)
   }
   dirty=true
 }
 if(game.challenge){
   game.elapsed+=ms;
   if(game.challenge===2&&game.elapsed>=120000)return complete();
   if(Math.floor(game.elapsed/100)!==Math.floor((game.elapsed-ms)/100))dirty=true;
 }
 if(flash){
   dirty=true;
   if(clock-flash.start<215)return;
   flash=null;
   for(const action of pending.splice(0))move(action);
   if(mode!=='play')return;
   for(const v of held.values())v.next=clock+65;
 }
 // Map insertion order gives the latest direction priority without interrupting rotation.
 let direction;
 for(const v of held.values())if(v.horizontal)direction=v;
 for(const v of held.values()){
   if(v.horizontal&&v!==direction){v.next=clock;continue}
   if((v===direction||v.action==='down')&&clock>=v.next){
     move(v.action);
     const interval=v.horizontal?45:39;
     v.next=v.horizontal?Math.max(clock+1,v.next+interval):clock+interval;
   }
 }
 if(!fits(game.p,0,1)){
   game.lock+=ms;
   if(game.lock>=390)settle();
 }else{
   game.fall+=ms;
   if(game.fall>=speed()){game.fall-=speed();game.p.y++;dirty=true}
 }
 if(until&&clock>=until){until=0;dirty=true}
}
function paintCell(c,x,y,value){
 const color=palette[(value&15)-1];
 c.fillStyle='#0c0e26';c.beginPath();c.roundRect(x+.5,y+.5,23,23,4);c.fill();
 const gr=c.createLinearGradient(x+1,y+1,x+23,y+23);
 gr.addColorStop(0,'#ffffff');gr.addColorStop(.16,color);gr.addColorStop(.86,color);gr.addColorStop(1,'#141236');
 c.fillStyle=gr;c.beginPath();c.roundRect(x+1.5,y+1.5,21,21,3.5);c.fill();
 c.fillStyle='rgba(255,255,255,.32)';c.beginPath();c.roundRect(x+3.5,y+3.5,17,7.5,2.5);c.fill();
 c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=.9;c.beginPath();c.roundRect(x+2,y+2,20,20,3);c.stroke();
}
function mini(c,q){
 c.setTransform(3,0,0,3,0,0);
 c.clearRect(0,0,104,80);
 if(!q)return;
 const dx=40-12*Math.max(...q.cells.map(a=>a[0])),dy=28-12*Math.max(...q.cells.map(a=>a[1]));
 q.cells.forEach(([x,y],i)=>paintCell(c,dx+x*24,dy+y*24,q.type+1));
}
function paint(){
 dirty=false;
 const c=ctx;
 const wellEl=$('Well');
 if(wellEl)wellEl.style.transform=wellShake>0?'translate('+(Math.random()-.5)*4.5+'px,'+(Math.random()-.5)*4.5+'px)':'';
 c.fillStyle='#0a1023';c.fillRect(0,0,216,408);
 const theme=game?trackFor(level()):0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   c.fillStyle=[['#10172d','#121932'],['#0b2731','#0d313c'],['#281636','#331b41']][theme][(x+y)%2];c.fillRect(x*unit+1,y*unit+1,23,23);
   c.fillStyle='#283457';c.fillRect(x*24,y*24,2,2);
 }
 const tNow=(clock||0)*.0024;
 for(const [sx,sy,sr,sp] of wellStars){
   const a=.18+.38*Math.abs(Math.sin(tNow+sp));
   c.fillStyle='rgba(235,244,255,'+a.toFixed(2)+')';c.fillRect(sx,sy,sr*1.4,sr*1.4);
 }
 if(dropTrails.length){
   for(const tr of dropTrails){
     const g=c.createLinearGradient(0,tr.y0,0,tr.y1);
     g.addColorStop(0,'rgba(255,255,255,0)');
     g.addColorStop(1,tr.col);
     c.save();c.globalAlpha=Math.max(0,tr.life*.34);c.fillStyle=g;c.fillRect(tr.x+2,tr.y0,20,tr.y1-tr.y0);c.restore();
   }
 }
 if(!game)return;
 const rows=game.rows.slice();
 if(flash){
   rows.splice(0,flash.rows.length);
   for(const [i,r] of flash.rows)rows.splice(i,0,r);
 }
 rows.forEach((r,y)=>r.forEach((v,x)=>{if(v)paintCell(c,x*24,y*24,v)}));
 if(flash){
   const width=Math.min(216,216*(clock-flash.start)/160);
   if(flash.tSpin){
    c.shadowColor='#d882ff';c.shadowBlur=14;c.fillStyle='#f0b8ff'
   }else if(game.chain>1){
    c.shadowColor='#47ffd2';c.shadowBlur=12;c.fillStyle='#8fffe0'
   }else c.fillStyle='#fffbd6';
   for(const [y] of flash.rows)c.fillRect(108-width/2,y*24,width,24);
   c.shadowBlur=0
 }else if(game.p){
   const p=game.p;
   p.cells.forEach(([x,y])=>paintCell(c,(x+p.x)*unit,(y+p.y)*unit,p.type+1));
 }
 if(fxParticles.length){
   c.save();
   for(const q of fxParticles){
     c.globalAlpha=Math.max(0,Math.min(1,q.life));c.fillStyle=q.col;
     c.beginPath();c.arc(q.x,q.y,q.r*Math.max(.35,q.life),0,Math.PI*2);c.fill();
   }
   c.restore();
 }
 mini(preview,game.next);
 mini($('Stored').getContext('2d'),game.stored);
 $('Hold').disabled=game.usedHold;
 $('HoldText').textContent=game.usedHold?'사용 완료':game.stored?'교환':'보관 ＋';
 $('Stored').hidden=!game.stored;
 root.classList.toggle('danger',game.rows.slice(0,4).some(row=>row.some(Boolean)));
 $('Score').textContent=game.score.toLocaleString();
 $('Best').textContent=game.challenge===1?(meta.fast?(meta.fast/1000).toFixed(2)+'초':'—'):Math.max(game.challenge===2?meta.timed||0:meta.best,game.score).toLocaleString();
 $('Lines').textContent=game.lines;
 $('Chain').textContent=game.chain;
 $('Level').textContent=String(level()).padStart(2,'0');
 $('Meter').style.width=(game.lines%8)*12.5+'%';
 $('Note').textContent=until?notice:'다음 레벨까지 '+(8-game.lines%8)+'줄';
 if(level()===20&&!until)$('Note').textContent='최고 속도';
 if(!until&&root.classList.contains('danger'))$('Note').textContent='▲  위쪽 공간이 부족해요';
 if(game.challenge)$('Note').textContent=game.challenge===1?'40줄 · '+(game.elapsed/1000).toFixed(1)+'초':'남은 시간 '+Math.max(0,120-game.elapsed/1000).toFixed(1)+'초';
 $('Note').classList.toggle('bonus',!!until);
 $('Note').classList.toggle('tspin',!!until&&notice.includes('T-SPIN'));
}
function loop(now){
 if(!root)return;
 if(!window.hanpanFrame(loop,now,'play')){raf=requestAnimationFrame(loop);return}
 if(mode==='play'){
   blend();
   let elapsed=Math.min(90,Math.max(0,now-last));
   while(elapsed>0&&mode==="play"){const slice=Math.min(elapsed,16);tick(slice);elapsed-=slice}
   if(dirty||Math.floor(now/180)!==Math.floor(last/180))paint();
 }
 last=now;raf=requestAnimationFrame(loop);
}
// Upgrade unfinished games without dropping their score or occupied cells.
function upgradeRun(){
 if(game.stars===undefined)return;
 game.rows=game.rows.map(row=>row.map(v=>[0,1,2,3,4,5,6,7,4,3][v&15]));
 game.bag=game.bag.filter(i=>i<shapes.length);
 const convert=p=>p.type>=7?piece(p.type===7?3:2):p;
 game.next=convert(game.next);
 if(game.stored)game.stored=convert(game.stored);
 if(game.p.type>=7){
   const old=game.p;
   const replacement=convert(old);
   const candidates=[replacement,...shapes.map((_,i)=>piece(i))];
   let placed=false;
   for(const candidate of candidates){
     for(let y=old.y;y>=0&&!placed;y--){
       for(let dx=0;dx<W&&!placed;dx++)for(const x of [old.x-dx,old.x+dx]){
         const p={...candidate,x,y};
         if(fits(p)){game.p=p;placed=true;break}
       }
     }
     if(placed)break;
   }
   if(!placed){
     // A nearly full legacy board can have only a three-cell opening.
     game.rows[0]=blank();game.p=piece(0);
   }
 }
 for(const p of [game.p,game.next,game.stored])if(p)delete p.star;
 delete game.stars;delete game.count;
 snapshot();
}
function start(resume){
 try{ac??=new AudioContext();ac.resume()}catch{}
 mode='play';held.clear();pending.length=0;fxParticles.length=0;dropTrails.length=0;wellShake=0;last=performance.now();flash=null;clock=until=0;$('Dialog').hidden=true;
 if(!resume){
   silence(true);
   game={challenge,prior:[meta.best,meta.fast,meta.timed][challenge]||0,elapsed:0,chain:0,b2b:0,lastRot:false,longest:0,usedHold:false,stored:null,start:meta.start,rows:Array.from({length:H},blank),bag:[],score:0,lines:0};
   game.next=piece(drawType());spawn();
 }else{
   game=meta.run;challenge=game.challenge||0;game.prior??=[meta.best,meta.fast,meta.timed][challenge]||0;
   game.chain??=0;game.b2b??=0;game.lastRot=false;game.longest??=0;game.usedHold??=false;game.stored??=null;upgradeRun();
 }
 music();paint();beep(440);beep(660,.14,.09);
}
function banner(){
 const c=$('Banner').getContext('2d');
 c.setTransform(3,0,0,3,0,0);
 const gradient=c.createLinearGradient(0,0,0,116);
 ['#14164a','#493989','#ec7d83'].forEach((v,i)=>gradient.addColorStop(i/2,v));
 c.fillStyle=gradient;c.fillRect(0,0,300,116);
 for(let i=0;i<51;i++){
   c.fillStyle=i%3?'#ffefd4':'#bca9ff';c.fillRect(i*77%300,i*39%87,2,2);
 }
 c.fillStyle='#ffdb88';
 for(let y=-19;y<=19;y+=2){
   const r=Math.floor(Math.sqrt(400-y*y));c.fillRect(240-r,36+y,2*r,2)
 }
 for(let j=0;j<2;j++)for(let i=0;i<26;i++){
   const x=i*13-4+j*6,y=61+(i*19+j*23)%31+17*j;
   c.fillStyle=j?'#101733':'#3a295d';c.fillRect(x,y,12,60);
   for(let k=0;k<6;k++){c.fillStyle=(k+i)%3?'#ffd38c':'#765d98';c.fillRect(x+2+5*(k%2),y+4+6*Math.floor(k/2),2,3)}
 }
 c.save();c.translate(24,23);c.scale(.78,.78);
 for(const [x,y,v] of [[0,2,6],[1,2,6],[1,1,6],[2,1,6],[2,2,1],[3,2,1],[3,1,1],[3,0,1]])paintCell(c,24*x,24*y,v);
 c.restore();
}
function panel(state){
 silence(state==='over');if(state==='over')finale();
 pending.length=0;mode=state;if(state==='over')flash=null;held.clear();root.querySelectorAll('.pressed').forEach(b=>b.classList.remove('pressed'));
 const menu=state==='menu',over=state==='over',dialog=$('Dialog');
 if(state==='pause')snapshot();
 root.classList.toggle('covered',true);
 dialog.hidden=false;
 dialog.innerHTML='<section><div class="sky"><canvas id="sdBanner" width="900" height="348"></canvas><h2>'+(menu?'별빛 블록':over?(game.done?(game.challenge===1?'40줄 · '+(game.elapsed/1000).toFixed(2)+'초':'시간 종료'):'게임 종료'):'잠깐 쉬기')+'<small>STAR DROP</small></h2></div><div class="inside"></div></section>';
 banner();
 const box=dialog.querySelector('.inside');
 const btn=(label,fn,cls='',parent=box)=>{
   const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;parent.append(b);return b;
 };
 const row=document.createElement('div');row.className='summary';
 row.innerHTML=menu?'<div>최고 점수<b>'+meta.best.toLocaleString()+'</b></div><div>최다 줄<b>'+meta.maxLines+'</b></div>':
 '<div>점수<b>'+game.score.toLocaleString()+'</b></div><div>완성한 줄<b>'+game.lines+'</b></div><div>최고 연속<b>'+game.longest+'</b></div>';
 box.append(row);
 if(over&&newRecord()){
   const award=document.createElement('div');award.className='streak';award.textContent='★  새 최고 기록  ★';box.append(award)
 }
 if(!menu&&game.longest>1){
   const badge=document.createElement('div');
   badge.className='streak';badge.textContent='✦  이번 판 최고 '+game.longest+'연속  ✦';box.append(badge);
 }
 const go=resume=>{root.classList.remove('covered');start(resume)};
 if(menu){
   challenge=0;
   const pick=btn('',()=>{challenge=(challenge+1)%3;update()});
   function update(){pick.textContent=['모드 · 일반  ›','40줄 속도전 · '+(meta.fast?(meta.fast/1000).toFixed(2)+'초':'첫 도전')+'  ›','120초 · 최고 '+(meta.timed||0)+'점  ›'][challenge]}
   update();
   const controls=document.createElement('div');controls.className='pick';box.append(controls);
   const value=document.createElement('b');
   const adjust=d=>{meta.start=Math.max(1,Math.min(10,meta.start+d));value.textContent='시작 레벨　'+String(meta.start).padStart(2,'0');persist()};
   btn('−',()=>adjust(-1),'',controls);controls.append(value);btn('＋',()=>adjust(1),'',controls);adjust(0);
   if(meta.run)btn('이어하기 · '+meta.run.score.toLocaleString()+'점',()=>go(true),'go');
   const fresh=btn('새 게임',()=>{
     if(meta.run&&fresh.dataset.confirm!=='yes'){fresh.dataset.confirm='yes';fresh.textContent='진행 기록을 지우고 시작';return}
     go(false);
   },meta.run?'':'go');
 }else{
   btn(over?'다시 도전':'계속하기',()=>go(!over),'go');
   btn('게임 메뉴',()=>panel('menu'));
 }
 const direction=document.createElement('div');direction.className='pair rotationPrefs';box.append(direction);
 const turn=root.querySelector('[data-k="cw"]');
 const chooseDirection=btn('',()=>{meta.counterClockwise=!meta.counterClockwise;applyPad();persist()},'',direction);
 const chooseHand=btn('',()=>{meta.leftRotate=!meta.leftRotate;applyPad();persist()},'',direction);
 function applyPad(){
   const arrow=meta.counterClockwise?'↶':'↷',name=meta.counterClockwise?'반시계 방향':'시계 방향';
   turn.textContent=arrow+'\n회전';turn.setAttribute('aria-label',name+' 회전');
   chooseDirection.textContent=arrow+' '+name;
   chooseHand.textContent='회전 버튼 · '+(meta.leftRotate?'왼쪽':'오른쪽');
   root.classList.toggle('leftRotate',!!meta.leftRotate)
 }
 applyPad();
 const group=document.createElement('div');group.className='pair';box.append(group);
 for(const [id,title] of [['music','음악'],['sound','효과음']]){
   const b=btn('',()=>{meta[id]=!meta[id];persist();label();if(id==='sound')beep(660)},'',group);
   const label=()=>b.textContent=title+(meta[id]?' 켬':' 끔');label();
 }
 const songLabel=document.createElement('small');
 songLabel.style.cssText='display:block;text-align:center;color:#b7cbff;margin:7px 0;font-size:12px';
 function caption(){
  songLabel.textContent=!hub.sound()?'한판 설정에서 소리가 꺼져 있어요':meta.music?'♫  '+trackNames[trackFor(menu?meta.start:level())]:'배경음악 끔'
 }
 box.append(songLabel);caption();box.addEventListener('click',()=>{if(root&&box.isConnected)caption()});
 const help=document.createElement('details');
 help.innerHTML='<summary>조작과 점수 안내</summary><p>음악은 1레벨 별빛 산책, 5레벨 궤도 여행, 10레벨 유성 질주 순으로 바뀌어요.</p><p>가로 한 줄을 빈틈없이 채우면 사라져요. 새 블록이 나올 자리가 없으면 끝나요.</p><p>◀ ▶ 이동 · ↷ / ↶ 선택한 방향으로 회전<br>▼ 빠르게 내리기 · ⇊ 즉시 놓기<br>이동과 ▼는 길게 누를 수 있어요.<br>오른쪽 보관을 탭하면 블록을 맡기거나 바꿔요. 블록이 바닥에 고정될 때마다 다시 쓸 수 있어요. 키보드는 C키로 보관하고 ↑, X, Z로 회전해요.</p><p>회전 방향과 버튼 위치는 메뉴나 일시정지 화면에서 바꿀 수 있어요.</p><p>한 번에 1 / 2 / 3 / 4줄을 지우면 각각 80 / 220 / 460 / 800점이에요. 기본 점수에 현재 레벨을 곱해요.</p><p>연달아 블록을 놓을 때마다 줄을 지우면 2연속 +50, 3연속 +100처럼 매번 50점씩 더해요. 여기에 레벨 배수도 적용돼요.</p><p>▼는 칸당 1점, ⇊는 칸당 2점. 8줄마다 빨라지고 최대 20레벨이에요.</p>';
 box.append(help);
 if(meta.top.length){
   const scores=document.createElement('details');
   scores.innerHTML='<summary>내 기록 TOP 5</summary>'+meta.top.map((v,i)=>'<p>'+(i+1)+'위　'+v.score.toLocaleString()+'점　'+v.lines+'줄　Lv.'+v.lv+(v.chain>1?'　'+v.chain+'연속':'')+'</p>').join('');
   box.append(scores);
 }
 btn('목록',close,'exit');
 dialog.scrollTop=0;
}
function hide(e){if((document.hidden||e.type==="pagehide"||e.type==="hanpanPause")&&mode==='play')panel('pause')}
function close(){
 snapshot();cancelAnimationFrame(raf);held.clear();document.removeEventListener('visibilitychange',hide);
 window.removeEventListener('keydown',keyboard);window.removeEventListener('keyup',keyboard);window.removeEventListener('pagehide',hide);window.removeEventListener('hanpanPause',hide);
 silence(true);ac?.close();ac=null;root.remove();root=game=ctx=preview=null;flash=null;until=clock=wellShake=0;fxParticles.length=0;dropTrails.length=0;mode="";home();
}
function back(){
 if(mode==='play')panel('pause');
 else if(mode==='menu')close();
 else panel('menu');
 return true;
}
function keyboard(e){
 const action={KeyC:'hold',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'cw',KeyX:'cw',KeyZ:'cw',Space:'drop'}[e.code];
 if(e.type==='keyup'){held.delete(e.code);return}
 if(e.repeat){if(mode==='play'&&action)e.preventDefault();return}
 if(e.code==='Escape'){e.preventDefault();back();return}
 if(mode==='play'&&action){e.preventDefault();press(e.code,action)}
}
function open(){
 if(root)return;
 let savedMeta={};
 try{const parsed=JSON.parse(localStorage.getItem(key)||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))savedMeta=parsed}catch{}
 meta={start:1,counterClockwise:false,leftRotate:false,music:true,sound:true,top:[],best:0,maxLines:0,...savedMeta};
 if(meta.audioVersion!==2){if(!meta.sound)meta.music=false;meta.audioVersion=2}
 root=document.createElement('div');root.id='starDrop';
 root.innerHTML=`<div class="console">
 <div class="head"><button id="sdBack">목록</button><strong>별빛 블록</strong><button id="sdPause" aria-label="일시정지">Ⅱ</button></div>
 <div class="field">
 <canvas width="648" height="1224" id="sdWell"></canvas>
 <div class="rail"><div>다음 블록<canvas id="sdNext" width="312" height="240"></canvas></div>
 <button id="sdHold" aria-label="블록 보관 또는 교환"><span id="sdHoldText"></span><canvas id="sdStored" width="312" height="240"></canvas></button>
 <div>점수<b id="sdScore"></b></div><div>최고 기록<b id="sdBest"></b></div>
 <div>레벨<b id="sdLevel"></b><i><span id="sdMeter"></span></i></div>
 <div>완성한 줄<b id="sdLines"></b></div><div>연속 삭제<b id="sdChain"></b></div></div></div>
 <div id="sdNote"></div>
 <div class="pad"><button data-k="left" aria-label="왼쪽">◀</button><button data-k="right" aria-label="오른쪽">▶</button>
 <button data-k="cw" aria-label="시계 방향 회전">↷\n회전</button>
 <button data-k="down">▼　내리기</button><button data-k="drop">⇊\n즉시 놓기</button></div>
 </div><div id="sdDialog"></div>`;
 document.body.append(root);
 ctx=$('Well').getContext('2d');preview=$('Next').getContext('2d');
 ctx.setTransform(3,0,0,3,0,0);preview.setTransform(3,0,0,3,0,0);
 $('Hold').onclick=()=>move('hold');
 $('Back').onclick=()=>{snapshot();panel('menu')};
$('Pause').onclick=()=>panel('pause');
 root.oncontextmenu=e=>e.preventDefault();
 const buttons=[...root.querySelectorAll('[data-k]')];
 function sync(){buttons.forEach(b=>b.classList.toggle('pressed',[...held.values()].some(v=>v.action===b.dataset.k)))}
 for(const button of buttons){
   const k=button.dataset.k;
   button.onpointerdown=e=>{
     e.preventDefault();if(mode!=='play')return;
     // Ignore touches snapped to a nearby button by the browser.
     const r=button.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)return;
     button.setPointerCapture(e.pointerId);press(e.pointerId,k);sync();
   };
   if(k==='left'||k==='right')button.onpointermove=e=>{
     const v=held.get(e.pointerId);if(!v)return;
     const a=buttons[0].getBoundingClientRect(),b=buttons[1].getBoundingClientRect();
     const dx=e.clientX-(a.right+b.left)/2;
     if(Math.abs(dx)<4)return;
     const d=dx>0?'right':'left';
     if(d!==v.action){held.delete(e.pointerId);press(e.pointerId,d);sync()}
   };
   button.onpointercancel=button.onpointerup=button.onlostpointercapture=e=>{held.delete(e.pointerId);sync()};
 }
 document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',hide);window.addEventListener('hanpanPause',hide);
 window.addEventListener('keydown',keyboard);window.addEventListener('keyup',keyboard);
 panel('menu');last=performance.now();raf=requestAnimationFrame(loop);
}
return {open,active:()=>!!root,playing:()=>mode==='play',card,back};
})();
