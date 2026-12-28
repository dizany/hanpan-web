const arcadeTitles=['구슬 경주','주차 대결','활쏘기'];
const paints=['#ff655e','#54bcff','#ffcf47','#56e5a5','#ce93ff','#ff92bf','#69e6ee','#ff9b50'];
let mini,miniFrame;
function arcadeCards(){
 return arcadeTitles.map((name,i)=>'<section class="card arcade a'+i+'"><div class="badge"></div><h2>'+name+'</h2><p>'+['장애물을 지나 가장 먼저 결승선까지!','차를 밀어 주차 칸에 멈춰 보세요.','빛 활로 5발 연속 도전!'][i]+'</p><div class="row">'+button(['2~8인 경주','2인 대결','1~4인 도전'][i],'miniSetup('+i+')',true)+'</div></section>').join('');
}
function miniSetup(k){
 cancelAnimationFrame(miniFrame);screen='mini';view.className='mini';window.scrollTo(0,0);
 const range=[[2,3,4,5,6,7,8],[2],[1,2,3,4]][k];
 view.innerHTML='<div class="sea-head"><h2>'+arcadeTitles[k]+'</h2>'+button('목록','home()')+'</div><p>'+['구슬 하나에 한 명씩, 먼저 도착하면 승리!','차나 오른쪽 아래 조이스틱을 원하는 방향으로 밀었다 놓아 초록색 칸에 주차하세요. 왼쪽 파워 게이지가 높을수록 멀리 갑니다. 멈춘 순간 초록색 칸 안에 들어간 차체 면적만큼 득점해요. 절반은 50점, 전부 들어가면 기본 100점입니다. 완전히 주차하면 중앙에 가까울수록 최대 10점을 더 받아요. 충돌해도 같은 기준으로 계산해요. 각자 3회씩 도전해요.','화면을 누르고 있다가 손을 떼면 빛이 날아갑니다. 조준점은 매번 다른 속도와 경로로 움직여요. 한 사람이 5발을 모두 마치면 다음 선수에게 넘겨주세요. 1인 최대 50점입니다.'][k]+'</p><div class="pick">'+range.map(n=>button(n+'명','miniNames('+n+')')).join('')+'</div><div id="roster"></div>'+button(k?'게임 시작':'경주 시작','miniStart('+k+')',true);
 const old=hub.d['roster'+k]||[];
 miniNames(range.includes(old.length)?old.length:range[0]);
 view.querySelectorAll('input').forEach((el,i)=>el.value=old[i]||'');
 if(!k)view.querySelector('#roster').insertAdjacentHTML('beforebegin','<label>경주 코스 <select id="track6"><option>황금 정원</option><option>바람개비</option><option>점프 계곡 · 추격 가속</option><option>파도 정원</option></select></label>');
}
function miniNames(n){
 const list=view.querySelector('#roster'),old=[...list.querySelectorAll('input')].map(e=>e.value);
 list.innerHTML=paints.slice(0,n).map((color,i)=>'<label><i style="background:'+color+'"></i><input maxlength="8" aria-label="'+(i+1)+'번 이름" placeholder="'+(i+1)+'번 선수"></label>').join('');
 list.querySelectorAll('input').forEach((e,i)=>e.value=old[i]||'');
 view.querySelectorAll('.pick button').forEach(b=>b.classList.toggle('primary',parseInt(b.textContent)===n));
}
function miniStart(k,replay){
 cancelAnimationFrame(miniFrame);
 const names=replay?mini.names:[...view.querySelectorAll('input')].map(e=>e.value.trim()||e.placeholder);
 const track=replay?mini.track:+(document.querySelector('#track6')?.selectedIndex||0);
 if(!replay){hub.d['roster'+k]=[...view.querySelectorAll('input')].map(e=>e.value);hub.write()}
 const n=names.length,s=mini={track,names,k,scores:names.map(()=>0),turn:0,phase:'play',rank:[]};
 const dpr=window.hanpanDpr(3,window.devicePixelRatio||1);
 view.innerHTML='<div class="sea-head"><h2>'+arcadeTitles[k]+'</h2>'+button('설정','miniSetup('+k+')')+button('목록','home()')+'</div><div id="miniInfo"></div><canvas width="'+Math.round(400*dpr)+'" height="'+Math.round(500*dpr)+'"></canvas><div id="miniScores"></div><div id="miniActions"></div>';
 window.scrollTo(0,0);
 const canvas=view.querySelector('canvas'),c=canvas.getContext('2d'),info=view.querySelector('#miniInfo'),scores=view.querySelector('#miniScores'),actions=view.querySelector('#miniActions');
 c.scale(dpr,dpr);
 const circle=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const label=(str,x,y,size=15,col='#fff')=>{c.fillStyle=col;c.font='bold '+size+'px sans-serif';c.textAlign='center';c.fillText(str,x,y)};
 const sfx=(f1,dur,f2)=>typeof seaSound==='function'&&seaSound(f1,dur,f2);
 const player=()=>k===2?Math.floor(s.turn/5):s.turn%n;
 const sparks=[];
 function burst(x,y,col,cnt=16,spd=160){
  for(let i=0;i<cnt;i++){
   const a=Math.random()*Math.PI*2,v=35+Math.random()*spd;
   sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,r:2+Math.random()*2.5,col,life:1});
  }
  if(sparks.length>90)sparks.splice(0,sparks.length-90);
 }
 function drawSparks(dt){
  for(let i=sparks.length-1;i>=0;i--){
   const p=sparks[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.life-=dt*1.9;
   if(p.life<=0){sparks.splice(i,1);continue}
   c.save();c.globalAlpha=Math.max(0,p.life);circle(p.x,p.y,p.r*p.life,p.col);c.restore();
  }
 }
 function tally(order=names.map((_,i)=>i)){
  scores.replaceChildren();
  order.forEach((i,j)=>{const el=document.createElement('span');el.style.color=paints[i];el.textContent=(s.phase==='end'?(j&&k&&s.scores[i]===s.scores[order[j-1]]?order.findIndex(h=>s.scores[h]===s.scores[i])+1:j+1)+'위 · ':'')+names[i]+(k?' '+s.scores[i]+'점':'  '+(i+1)+'번');scores.append(el)});
 }
 function finish(){
  s.phase='end';const order=k?names.map((_,i)=>i).sort((a,b)=>s.scores[b]-s.scores[a]):s.rank;
  info.textContent=k&&n===1?'최종 '+s.scores[0]+' / 50점':(k?order.filter(i=>s.scores[i]===s.scores[order[0]]):[order[0]]).map(i=>names[i]).join(' · ')+' 우승!';
  tally(order);actions.innerHTML=button('한 판 더','miniStart('+k+',true)',true)+button('설정','miniSetup('+k+')');
  for(let i=0;i<36;i++)burst(120+Math.random()*160,180+Math.random()*90,paints[i%paints.length],1,220);
  sfx(523,.22,1047);hub.buzz?.([18,30,24]);
 }
 let time=0,last=0,acc=0,drag,car,spot,mark,skids=[];
 function reset(){
  car={x:200,y:423,vx:0,vy:0};drag=null;mark=null;time=0;skids=[];s.phase='play';actions.innerHTML='';
  if(k===1){prepareLot();drawParking(0)}if(k===2)archReset();else if(k===1)info.textContent=names[player()]+' · '+(1+Math.floor(s.turn/n))+' / 3회 · 차 또는 조이스틱 밀기';
  else info.textContent='출발 준비!';
  tally();
 }
 function award(points){
  s.phase='pause';s.scores[player()]+=points;
  if(k===2&&s.scores[player()]>(hub.d.arch||0)){hub.d.arch=s.scores[player()];hub.write()}info.textContent=names[player()]+'  +'+points+'점';tally();
  if(k===2&&s.turn%5!==4){sfx(330,.14,points?720:180);return}
  const b=document.createElement('button');b.className='primary';b.textContent=s.turn+1===n*(k===1?3:5)?'최종 순위':k===2?names[player()+1]+' 시작':'다음 차례';
  b.onclick=()=>{if(++s.turn===n*(k===1?3:5))finish();else reset()};actions.append(b);sfx(330,.14,points?720:180);
 }

 // ── 1) MARBLE RACE (2.2x scrolling vertical track + windmills + anti-stall) ──
 const trackH=1100,finishY=1040;
 let camY=0;
 const balls=names.map((_,i)=>({x:200+(i-(n-1)/2)*42,y:44,vx:Math.random()*90-45,vy:0,i,trail:[],spin:0,stall:0}));
 const pins=[];
 for(let j=0;j<16;j++)for(let x=j%2?48:18;x<390;x+=track===2?92:74){
  if(track===1&&((j>=3&&j<=5)||(j>=9&&j<=11))&&Math.abs(x-200)<96)continue;
  pins.push([x,110+j*56,track===2&&j%3===1?'spring':'pin'])
 }
 const rotorCenters=track===1?[290,630]:[];
 const rotorStart=pins.length;
 rotorCenters.forEach(ry=>{for(let i=-5;i<=5;i++)pins.push([200,ry,'rotor',ry,i])});
 function race(dt){
  if(time<1.5)return;
  for(let i=rotorStart;i<pins.length;i++){
   const p=pins[i],ry=p[3],r=16*p[4],ang=time*(ry===630?-2.2:2.1);
   p[0]=200+r*Math.cos(ang);p[1]=ry+r*Math.sin(ang);
  }
  if(track===3)for(let j=0;j<rotorStart;j++){
   const peg=pins[j];peg[3]??=peg[0];peg[0]=peg[3]+20*Math.sin(time*2+peg[1]*.028);
  }
  const live=balls.filter(b=>!b.done);
  const lead=Math.max(44,...live.map(b=>b.y));
  const targetCam=Math.max(0,Math.min(trackH-500,lead-240));
  camY+=(targetCam-camY)*Math.min(1,dt*4.8);
  for(const b of live){
   if(track===2&&lead-b.y>140){b.vy+=dt*210;b.boost=time+.12}
   b.vy+=395*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=b.vx*dt*.06;
   if(b.trail.length>7)b.trail.shift();b.trail.push([b.x,b.y]);
   for(const [x,y,type,ry] of pins){
    const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)||.001;
    if(d>=19)continue;
    const dot=(b.vx*dx+b.vy*dy)/d;
    b.x=x+dx*19/d;b.y=y+dy*19/d;
    if(dot<0){
     b.vx-=1.54*dot*dx/d;b.vy-=1.54*dot*dy/d;b.vx+=Math.random()*36-18;
     if(type==='spring'&&dy<0){b.vy=-220;b.vx+=dx>0?85:-85;sfx(420,.08,920);burst(x,y,'#64ffcf',5,90)}
     if(type==='rotor'){b.vx-=(y-ry)*1.35;b.vy+=(x-200)*1.35}
    }
   }
   // Gentle anti-stall nudge instead of disabling pin collisions
   if(Math.abs(b.vy)<24&&Math.abs(b.vx)<32){b.stall+=dt;if(b.stall>.45){b.vx+=(b.x>200?-1:1)*85;b.vy+=110;b.stall=0}}
   else b.stall=0;
   for(const a of live)if(a.i<b.i){
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.001;
    if(d>=24)continue;
    const u=dx/d,v=dy/d,p=(24-d)/2,q=Math.min(0,((b.vx-a.vx)*u+(b.vy-a.vy)*v)*.88);
    b.x+=u*p;b.y+=v*p;a.x-=u*p;a.y-=v*p;b.vx-=u*q;b.vy-=v*q;a.vx+=u*q;a.vy+=v*q;
   }
   if(b.x<16||b.x>384){b.x=Math.max(16,Math.min(384,b.x));b.vx*=-.8}
   if(b.y<16){b.y=16;b.vy=Math.abs(b.vy)}
  }
  for(const b of live.filter(b=>b.y>=finishY).sort((a,b)=>b.y-a.y)){
   b.done=true;s.rank.push(b.i);burst(b.x,finishY-camY,paints[b.i],18,160);sfx(460,.09,880);
  }
  if(s.rank.length===n)finish();else info.textContent=s.rank.length?'선두 도착 · '+names[s.rank[0]]:'경주 중 · '+Math.round(Math.min(100,lead/finishY*100))+'%';
 }
 function drawRace(dt){
  const themeGrads=[['#304b3d','#1a2c24','#111d1c'],['#2a3a54','#18253a','#0e1626'],['#4b342b','#2a1c19','#171014'],['#194959','#0f2d3c','#091926']][track];
  const bg=c.createLinearGradient(0,0,0,500);
  bg.addColorStop(0,themeGrads[0]);bg.addColorStop(.55,themeGrads[1]);bg.addColorStop(1,themeGrads[2]);
  rect(0,0,400,500,bg);
  c.save();c.translate(0,-camY);
  // Decorative side lane rails & distance ticks
  for(let y=80;y<finishY;y+=160){
   rect(14,y,372,1,'#ffffff12');
   label(Math.round(y/10)+'m',374,y-4,10,'#ffffff44');
  }
  rect(0,0,8,trackH,'#a68452');rect(392,0,8,trackH,'#a68452');
  // Checkered finish banner
  for(let i=0;i<20;i++)for(let j=0;j<2;j++)rect(i*20,finishY+j*12,20,12,(i+j)%2?'#f4ebd3':'#162023');
  // Rotating windmill cross-beams behind pegs
  rotorCenters.forEach(ry=>{
   const ang=time*(ry===630?-2.2:2.1);
   c.save();c.translate(200,ry);c.rotate(ang);
   c.fillStyle='#5c386e';c.fillRect(-84,-9,168,18);
   c.strokeStyle='#e8a2ff';c.lineWidth=2;c.strokeRect(-84,-9,168,18);
   circle(0,0,12,'#f2c977');circle(0,0,5,'#2f1c3a');c.restore();
  });
  for(const [x,y,type] of pins){
   if(type==='rotor')continue;
   if(y<camY-20||y>camY+520)continue;
   circle(x,y+3,8,'#08131a88');circle(x,y,7.5,'#b18042');
   circle(x-1,y-2,5,type==='spring'?'#56fbc2':'#f4cf87');
   if(type==='spring'){c.strokeStyle='#b8ffea';c.lineWidth=1.5;c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.stroke()}
  }
  for(const b of balls){
   const x=b.done?32+s.rank.indexOf(b.i)*46:b.x,y=b.done?finishY+20:b.y;
   if(!b.done)for(let j=0;j<b.trail.length;j++){
    const [tx,ty]=b.trail[j],a=(j+1)/b.trail.length;
    c.save();c.globalAlpha=a*(b.boost>time?.48:.2);circle(tx,ty,11*a,b.boost>time?'#77ffcc':paints[b.i]);c.restore();
   }
   const grad=c.createRadialGradient(x-4,y-5,1,x,y,13);grad.addColorStop(0,'white');grad.addColorStop(.38,paints[b.i]);grad.addColorStop(1,'#141b30');
   circle(x,y+3,13,'#0007');circle(x,y,12,grad);
   c.save();c.translate(x,y);c.rotate(b.done?0:b.spin*.15);label(b.i+1,0,4.5,12.5);c.restore();
  }
  c.restore();
  // Progress mini-bar on right rail
  rect(384,30,6,440,'#08111eaa');
  for(const b of balls){
   const py=30+Math.min(1,b.y/finishY)*440;circle(387,py,4.5,paints[b.i]);
  }
  drawSparks(dt);
  if(time<1.5)label(Math.ceil((1.5-time)*2),200,268,62,'#ffe3a5');
 }

 // ── 2) PARKING DUEL (Wheels, headlights, skid marks, bumper rebound) ──
 const stick={x:331,y:424,gain:2.8};
 let lot,level,reason,road;
 function prepareLot(){
  level=Math.floor(s.turn/n);reason='';skids=[];
  spot={x:[200,116,284][level],y:108};
  car.a=0;car.w=18;car.h=34;car.color=paints[player()];
  lot=[];
  for(let i=0;i<5;i++){
   let x=32+i*84;
   if(x!==spot.x)lot.push({x,y:108,a:i%2?Math.PI:0,w:18,h:34,color:['#cbdae4','#df9439','#93b7bf','#9d88c5','#cad6d8'][i]});
  }
  const cone=(x,y)=>lot.push({x,y,w:10,h:10,a:0,cone:true});
  if(!level){cone(135,249);cone(265,249)}
  if(level===1){
   spot={x:273,y:185};car.x=74;car.y=228;car.a=Math.PI/2;
   lot=[108,372].map(x=>({x,y:185,w:18,h:34,a:Math.PI/2,color:'#73b3a6'}));lot[0].y=98;
   lot.push({x:172,y:185,w:18,h:34,a:Math.PI/2,color:'#e7985c'})
  }
  if(level===2){car.a=Math.PI;cone(137,307);cone(290,307);lot.push({x:200,y:224,a:Math.PI/2,w:18,h:34,color:'#ffb52d',cross:true})}
 }
 function extent(o,a){return o.w*Math.abs(Math.cos(o.a-a))+o.h*Math.abs(Math.sin(o.a-a))}
 function touches(o){
  return [o.a,car.a,o.a+Math.PI/2,car.a+Math.PI/2].every(a=>
   Math.abs((car.x-o.x)*Math.cos(a)+(car.y-o.y)*Math.sin(a))<extent(car,a)+extent(o,a));
 }
 function parkingOverlap(){
  const cs=Math.cos(car.a),sn=Math.sin(car.a);
  let poly=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
   car.x-spot.x+u*car.w*cs-v*car.h*sn,
   car.y-spot.y+u*car.w*sn+v*car.h*cs]);
  for(const [axis,sign,limit] of (level===1?[[0,1,57],[0,-1,57],[1,1,39],[1,-1,39]]:[[0,1,39],[0,-1,39],[1,1,57],[1,-1,57]])){
   const next=[];
   for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    const da=limit-sign*a[axis],db=limit-sign*b[axis];
    if(da>=0)next.push(a);
    if(da*db<0)next.push(a.map((x,j)=>x+(b[j]-x)*da/(da-db)));
   }
   poly=next;
  }
  return Math.abs(poly.reduce((sum,[x,y],i)=>{
   const [u,v]=poly[(i+1)%poly.length];return sum+x*v-y*u;
  },0))/(8*car.w*car.h);
 }
 function parking(dt){
  if(s.phase==='pause')return;
  for(const o of lot)if(o.cross){o.x=200+142*Math.sin(time*1.65);o.a=Math.cos(time*1.65)>=0?Math.PI/2:-Math.PI/2}
  if(s.phase!=='moving')return;
  const spd=Math.hypot(car.vx,car.vy);
  if(spd>110&&skids.length<120){
   const cs=Math.cos(car.a),sn=Math.sin(car.a);
   for(const sgn of [-1,1])skids.push([car.x+sgn*13*cs-18*sn,car.y+sgn*13*sn+18*cs]);
  }
  car.x+=car.vx*dt;car.y+=car.vy*dt;
  car.vx*=Math.exp(-3*dt);car.vy*=Math.exp(-3*dt);
  const w=extent(car,0),h=extent(car,Math.PI/2);
  if(car.x<w+5||car.x>395-w||car.y<h+6||car.y>494-h){reason='경계 이탈';car.vx*=-.35;car.vy*=-.35;burst(car.x,32+car.y*.87,'#ff9b6a',14,130);sfx(140,.16,65)}
  else if(lot.some(touches)){reason='충돌';burst(car.x,32+car.y*.87,'#ff7a66',18,150);sfx(130,.18,55);hub.buzz?.(24)}
  else if(spd>=4)return;
  const fraction=Math.min(1,Math.max(0,parkingOverlap()));
  const points=fraction<1e-9?0:fraction>=1-1e-9?100:Math.min(99,Math.max(1,Math.round(100*fraction)));
  if(!points&&!reason)reason='주차 칸 이탈';
  const distance=Math.hypot(car.x-spot.x,car.y-spot.y);
  const bonus=points===100?Math.max(0,Math.round(10*(1-distance/23))):0;
  if(points===100){burst(spot.x,32+spot.y*.87,'#68ffd0',24,160);sfx(523,.18,880)}
  award(points+bonus);
  info.textContent+=' · '+points+'% 진입'+(bonus?' · 중앙 보너스 +'+bonus+'점':'');
  if(reason)info.textContent+=' · '+reason;
 }
 function vehicle(o){
  const cs=Math.cos(o.a),sn=Math.sin(o.a);
  function project([x,y,z]){return [o.x+x*cs-y*sn,o.y+x*sn+y*cs-z*.69]}
  function face(points,fill){
   const p=points.map(project);c.beginPath();for(const xy of p)c.lineTo(...xy);c.closePath();
   c.fillStyle=fill;c.fill();c.lineWidth=.45;c.strokeStyle=fill;c.stroke();
  }
  function ring(w,l,z,b,offset=0){
   return [[-w+b,-l],[w-b,-l],[w,-l+b],[w,l-b],[w-b,l],[-w+b,l],[-w,l-b],[-w,-l+b]].map(([x,y])=>[x,y+offset,z]);
  }
  function shell(low,high,color){
   for(let i=0;i<8;i++){
    const j=(i+1)%8,A=low[i],B=low[j],D=high[i];
    const [x,y]=project(A),[u,v]=project(B),[r,t]=project(D);
    if((u-x)*(t-y)-(v-y)*(r-x)<=0)continue;
    const q=[A,B,high[j],D];face(q,color);
    face(q,'rgba(0,10,25,'+(.26+.17*Math.sin(i*Math.PI/4+o.a))+')');
   }
   face(high,color);
  }
  c.save();c.translate(4,5);face(ring(o.w+2,o.h+2,0,5),'#060e1999');c.restore();
  if(o.cone){
   shell(ring(10,10,0,2),ring(10,10,3,2),'#20212b');
   let base=ring(8,8,3,5);
   for(const [w,z,col] of [[5,12,'#ff6323'],[3,17,'#fff2d1'],[1.8,22,'#ff7024']]){
    const top=ring(w,w,z,w*.6);shell(base,top,col);base=top;
   }return;
  }
  // Wheels peeking out at all 4 corners
  for(const sx of [-1,1])for(const sy of [-1,1]){
   face([[sx*16,sy*20-6,0],[sx*20,sy*20-6,0],[sx*20,sy*20+6,0],[sx*16,sy*20+6,0]],'#14171c');
  }
  // Night headlight cones & brake glow on level 2
  if(level===2&&o===car){
   c.save();
   for(const side of [-1,1]){
    const p1=project([side*10,-33,8]),p2=project([side*26,-110,0]),p3=project([side*2,-110,0]);
    const hg=c.createLinearGradient(p1[0],p1[1],p2[0],p2[1]);
    hg.addColorStop(0,'#fff8c455');hg.addColorStop(1,'#fff8c400');
    c.fillStyle=hg;c.beginPath();c.moveTo(...p1);c.lineTo(...p2);c.lineTo(...p3);c.closePath();c.fill();
   }
   c.restore();
  }
  const paint=o.color;
  shell(ring(17,33,1,4),ring(18,34,7,4),'#192531');
  shell(ring(18,34,6,4),ring(17,33,15,5),paint);
  shell(ring(17,33,15,5),ring(15,31,17,5),paint);
  for(const side of [-1,1]){
   const panel=(x1,x2,y1,y2,z,col)=>face([[x1*side,y1,z],[x2*side,y1,z],[x2*side,y2,z],[x1*side,y2,z]],col);
   panel(6,13,-31,-28,17,'#fffde5');panel(5,13,29,32,17,o===car&&s.phase==='moving'?'#ff2233':'#d62030');
   panel(6,14,34,34,11,'#f33');panel(10,11,-27,-19,17,'#ffffff66');panel(15,20,-10,-6,17,paint);
   face([[6*side,34,8],[14*side,34,8],[14*side,33,14],[6*side,33,14]],'#fd3944');
  }
  const glass=c.createLinearGradient(o.x-16,o.y-32,o.x+15,o.y+4);
  glass.addColorStop(0,'#8ebacd');glass.addColorStop(.46,'#24445d');glass.addColorStop(1,'#071521');
  shell(ring(15,21,17,4,3),ring(12,10,26,3,5),glass);
  face(ring(12,10,26,3,5),paint);face(ring(11,9,26.4,3,5),'#ffffff28');
  face(ring(9,5,27,1,3),glass);
  face([[-5,34,6],[5,34,6],[5,34,10],[-5,34,10]],'#ffedc2');
 }
 const maxPush=53*stick.gain;
 function canLaunch(aim){return aim && (level===1 ? Math.hypot(aim.dx,aim.dy)>6 : aim.dy < -6);}
 function drawPower(){
  const ratio=canLaunch(drag)?Math.min(1,Math.hypot(drag.dx,drag.dy)/maxPush):car.power||0;
  c.save();if(car.x<110&&car.y>240)c.globalAlpha=.28;c.translate(41,289);
  c.beginPath();c.roundRect(-27,0,54,165,9);c.fillStyle='#101924ed';c.fill();c.lineWidth=1.3;c.strokeStyle='#b5945a';c.stroke();
  label('파워',0,19,13,'#ffdfab');
  const color=t=>t>.9?'#ff725c':t>.65?'#ffcc59':'#62e4be';
  for(let i=0;i<20;i++){
   const y=131-i*5.4,fill=Math.min(1,20*ratio-i);
   rect(-14,y,28,4,'#354251');if(fill>0)rect(-14,y+4*(1-fill),28,4*fill,color((i+1)/20));
   if(i%5===0)rect(16,y+3,4,1,'#c3b698');
  }
  label(Math.round(100*ratio)+'%',0,155,16,ratio?color(ratio):'#ccd6e2');c.restore();
 }
 function drawParking(dt){
  if(!road){
   road=document.createElement('canvas');road.width=Math.round(400*dpr);road.height=Math.round(500*dpr);
   const g=road.getContext('2d');g.scale(dpr,dpr);
   const bg=g.createLinearGradient(0,0,380,490);bg.addColorStop(0,'#475461');bg.addColorStop(1,'#202934');
   g.fillStyle=bg;g.fillRect(0,0,400,500);
   for(let i=0;i<18000;i++){g.fillStyle=i%2?'#ffffff0c':'#00000018';g.fillRect(Math.random()*400,Math.random()*500,1,1)}
  }
  c.drawImage(road,0,0,400,500);
  c.save();c.translate(0,32);c.scale(1,.87);
  for(let i=0;i<500;i+=24)for(let x of [0,394])rect(x,i,6,24,i%48?'#f4c057':'#111925');
  rect(0,0,400,28,'#15212b');rect(0,28,400,4,'#8998a1');
  label(['01   /   차량 사이','02   /   평행 주차','03   /   후진 주차 · 교차 차량'][level],200,20,15,'#f5d395');
  if(level===1){
   rect(spot.x-57,spot.y-39,114,78,'#21de9e48');c.strokeStyle='#72ffcb';c.lineWidth=3;c.strokeRect(spot.x-57,spot.y-39,114,78);label('P',spot.x,198,36)
  }else{
   rect(spot.x-39,51,78,114,'#21de9e48');c.strokeStyle='#72ffcb';c.lineWidth=3;c.strokeRect(spot.x-39,51,78,114);
   label('P',spot.x,122,42,'#abffda');
   for(let i=0;i<5;i++){
    const x=32+i*84;rect(x-42,50,2,118,'#e5ebde99');rect(x-22,57,44,7,'#14222c');rect(x-21,56,42,4,'#ffc858');
   }
  }
  for(let x=15;x<390;x+=38)rect(x,269,19,2,'#ffffff40');
  // Skid marks on asphalt
  if(skids.length){
   c.fillStyle='rgba(8,10,14,.35)';
   for(const [sx,sy] of skids)c.fillRect(sx-1.5,sy-1.5,3,3);
  }
  if(level===2){
   rect(0,0,400,500,'#08143155');
   if(canLaunch(drag)&&s.phase==='play'){
    const a=Math.atan2(drag.dx,-drag.dy);
    for(let j=1;j<=14;j++)for(const sign of [-1,1]){
     const d=j*17;circle(car.x+Math.sin(a)*d+sign*19*Math.cos(a),car.y-Math.cos(a)*d+sign*19*Math.sin(a),2.3,j<5?'#ff815d':j<9?'#ffe480':'#67ffcb')
    }
   }
  }
  for(const o of [...lot,car].sort((a,b)=>a.y-b.y))vehicle(o);
  c.restore();
  if(level===2&&(s.phase==='play'||s.phase==='moving')){
   for(const sign of [-1,1]){
    const left=sign===-1?8:300;
    rect(left,6,92,55,'#060e1a');rect(left+2,8,88,51,'#293644');
    c.strokeStyle='#b5945a99';c.lineWidth=1.5;c.strokeRect(left+1,7,90,53);
    c.save();c.beginPath();c.rect(left+2,8,88,51);c.clip();
    const angle=drag&&canLaunch(drag)?Math.atan2(drag.dx,-drag.dy):car.a-Math.PI;
    for(const o of lot){
     const dx=o.x-car.x,dy=o.y-car.y,side=(dx*Math.cos(angle)+dy*Math.sin(angle))*sign;
     const distance=dx*Math.sin(angle)-dy*Math.cos(angle);
     if(side<0||distance<0||distance>260)continue;
     const z=1/(1+distance/65);rect(left+46+sign*(side-50)*z-12*z,13+42*z,24*z,24*z,o.cone?'#ff9040':o.color||'#e8be79')
    }
    rect(left+(sign===1?4:80),38,8,22,car.color);c.restore()
   }
  }
  if(reason)rect(0,0,400,500,'#ff32321c');
  drawPower();drawSparks(dt);
  if(s.phase==='play'){
   const {x,y}=stick;
   circle(x,y,59,'#0b111abd');circle(x,y,56,'#b6965e');circle(x,y,54,'#172330');
   circle(x,y,44,'#394652');circle(x,y,43,'#101b26');
   for(let i=0;i<24;i++)circle(x+49*Math.cos(i*Math.PI/12),y+49*Math.sin(i*Math.PI/12),i%6?1:2,i%6?'#8392a1':'#ffda87');
   const u=x+(drag?.stick?drag.dx/stick.gain:0),v=y+(drag?.stick?drag.dy/stick.gain:0);
   const gold=c.createLinearGradient(u,v-22,u,v+22);
   gold.addColorStop(0,'#fff1bc');gold.addColorStop(.55,'#daab61');gold.addColorStop(1,'#825128');
   circle(u,v+4,24,'#0009');circle(u,v,23,gold);circle(u,v,18,'#282e38');circle(u,v,15,'#3e4856');
   const aiming=canLaunch(drag);
   c.save();c.translate(u,v);c.rotate(aiming?Math.atan2(drag.dx,-drag.dy):level===1?Math.PI/2:0);label('▲',0,4,13,'#ffe2a5');c.restore();
   if(aiming){
    c.save();c.translate(car.x,32+car.y*.87-9);c.rotate(Math.atan2(drag.dx,-drag.dy*.87));
    c.lineWidth=3;c.lineCap='round';c.strokeStyle='#ffe49b';
    c.beginPath();c.moveTo(0,-39);c.lineTo(0,-63);c.moveTo(-6,-55);c.lineTo(0,-63);c.lineTo(6,-55);c.stroke();c.restore();
   }
   label('차 또는 조이스틱을 밀고 놓기',139,477,14,'#ffdf9d');
  }
 }

 // ── 3) ARCHERY (Separated fixed backdrop & shifted target -> ZERO double-image seam!) ──
 const history=[],cx=200,cy=204;
 let skyBack,targetImg,path,held=null,shot,wind=0,shift=0;
 function archReset(){
  wind=[0,6,-10,14,-17][s.turn%5];held=null;shot=null;path=null;drift();
  info.textContent=names[player()]+' · '+(s.turn%5+1)+' / 5발 · '+s.scores[player()]+'점';
 }
 function drift(){
  const rnd=Math.random;
  if(!path)path={angle:rnd()*6.28,r:92+rnd()*44,start:0,len:0,count:0};
  const p=path;
  if(time>=p.start+p.len){
   p.x=p.r*Math.cos(p.angle);p.y=p.r*Math.sin(p.angle);
   p.angle+=(rnd()<.5?-1:1)*(p.count%3===2?Math.PI+(rnd()-.5)*.18:1.1+rnd()*2.5);
   p.r=65+rnd()*72;p.start=time;p.len=.65+rnd()*.85;
   p.bend=(rnd()-.5)*(p.count%3===2?9:108);p.count++;
  }
  const t=(time-p.start)/p.len,u=t*t*(3-2*t),a=Math.cos(p.angle),b=Math.sin(p.angle);
  const w=4*u*(1-u)*p.bend;
  shift=Math.sin(time*1.6)*(s.turn%5)*7;
  mark={x:cx+p.x*(1-u)+p.r*a*u-b*w,y:cy+p.y*(1-u)+p.r*b*u+a*w};
 }
 function line(x,y,u,v,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke();}
 function ring(x,y,r,w,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=w;c.strokeStyle=col;c.stroke();}
 function buildArchLayers(){
  // Layer 1: Fixed twilight mountain range sky + trees + poles
  skyBack=document.createElement('canvas');skyBack.width=Math.round(400*dpr);skyBack.height=Math.round(500*dpr);
  const g=skyBack.getContext('2d');g.scale(dpr,dpr);
  const sky=g.createLinearGradient(0,0,0,500);
  ['#223859','#be7572','#ffcb80','#425366','#132536','#061522'].forEach((v,i)=>sky.addColorStop(i/5,v));
  g.fillStyle=sky;g.fillRect(0,0,400,500);
  g.shadowBlur=52;g.shadowColor='#ffdc91';g.fillStyle='#fff4bc';g.beginPath();g.arc(75,78,32,0,Math.PI*2);g.fill();g.shadowBlur=0;
  for(let i=0;i<65;i++){g.fillStyle='#ffe6ba30';g.fillRect(Math.random()*400,Math.random()*129,Math.random()*82,Math.random()*2)}
  for(let j=0;j<3;j++){
   g.beginPath();g.moveTo(0,370);
   for(let x=0;x<=400;x+=4)g.lineTo(x,152+j*48+34*Math.sin(x*.023+4*j)+16*Math.sin(x*.055+j)+Math.random()*7);
   g.lineTo(400,370);g.fillStyle=['#986776','#554c68','#21344c'][j];g.fill();
  }
  for(let i=0;i<90;i++){
   const x=Math.random()*400,h=28+Math.random()*106;g.strokeStyle='#122b39';g.lineWidth=7;
   for(let j=0;j<12;j++){g.beginPath();g.moveTo(x-j*h*.012,305-h+j*h/12);g.lineTo(x+j*h*.012,305-h+j*h/12);g.stroke()}
  }
  for(let y=304;y<500;y+=3){g.fillStyle='#ffc58318';g.fillRect(Math.random()*400,y,40+Math.random()*120,1)}
  for(const x of [24,376]){
   g.strokeStyle='#281e2b';g.lineWidth=7;g.beginPath();g.moveTo(x,90);g.lineTo(x,354);g.stroke();
   g.fillStyle='#ffda82';g.beginPath();g.arc(x,88,6,0,Math.PI*2);g.fill();
   g.shadowBlur=22;g.shadowColor='#ff9424';g.fillStyle='#ffcb64';g.fillRect(x-8,268,16,26);g.shadowBlur=0;
   for(const y of [265,293]){g.fillStyle='#221d27';g.fillRect(x-12,y,24,4)}
  }
  // Layer 2: Independent transparent target stand canvas (shifted smoothly by `shift`)
  targetImg=document.createElement('canvas');targetImg.width=Math.round(400*dpr);targetImg.height=Math.round(500*dpr);
  const t=targetImg.getContext('2d');t.scale(dpr,dpr);
  const td=(x,y,r,col)=>{t.fillStyle=col;t.beginPath();t.arc(x,y,r,0,Math.PI*2);t.fill()};
  const tr=(x,y,r,w,col)=>{t.beginPath();t.arc(x,y,r,0,Math.PI*2);t.lineWidth=w;t.strokeStyle=col;t.stroke()};
  for(const d of [-1,1]){
   t.lineCap='round';t.strokeStyle='#211827';t.lineWidth=16;t.beginPath();t.moveTo(cx+45*d,246);t.lineTo(cx+108*d,381);t.stroke();
   t.strokeStyle='#805039';t.lineWidth=6;t.beginPath();t.moveTo(cx+45*d,246);t.lineTo(cx+108*d,381);t.stroke();
  }
  td(cx,cy+5,146,'#1a1722');td(cx,cy,145,'#d09750');
  tr(cx,cy,141,5,'#483024');tr(cx,cy,136,5,'#875334');
  for(let i=0;i<32;i++)td(cx+139*Math.cos(i*Math.PI/16),cy+139*Math.sin(i*Math.PI/16),1.8,'#ffd786');
  for(let i=10;i>=1;i--){
   td(cx,cy,i*13,['#ffce31','#f6ac24','#e23e36','#c53032','#4caac4','#247698','#30353e','#202534','#fff5dc','#dbd4c3'][i-1]);
   tr(cx,cy,i*13,.75,i===7||i===8?'#eee6cc':'#1e2632');
  }
  for(let i=0;i<4800;i++){
   const a=Math.random()*6.28,r=132*Math.sqrt(Math.random());t.fillStyle='#38190425';t.fillRect(cx+r*Math.cos(a),cy+r*Math.sin(a),1,.8);
  }
  t.fillStyle='#503116';t.font='bold 12px sans-serif';t.textAlign='center';t.fillText('+',cx,cy+4);
  for(const d of [-1,1])for(let j=1;j<=9;j++){
   t.fillStyle=j>=8||j===1?'#462c1f':'#fff5d9';t.font='bold 8.5px sans-serif';t.fillText(10-j,cx+d*(j+.5)*13,cy+3);
  }
 }
 function drawWindFlags(){
  for(const x of [24,376]){
   const sway=(wind/17)*16+Math.sin(time*(3+Math.abs(wind)*.25)+x)*4;
   c.beginPath();c.moveTo(x,102);c.quadraticCurveTo(x+sway*.7,138,x+sway,178);
   c.lineTo(x-8+sway,170);c.quadraticCurveTo(x-10+sway*.5,134,x-10,102);c.closePath();
   c.fillStyle='#c43c3c';c.fill();c.strokeStyle='#ffda8288';c.lineWidth=1;c.stroke();
  }
 }
 function drawBow(drawT,recoilT=0){
  const drawEase=recoilT>0?0:1-Math.pow(1-drawT,3);
  const tremor=drawT>.85&&recoilT===0?Math.sin(time*46)*.9:0;
  const ax=cx+(mark.x-cx)*.14+tremor,ay=410+(mark.y-cy)*.045+recoilT*24;
  const tilt=(mark.x-cx)*.00075;
  const tipX=166-16*drawEase,tipY=-28+30*drawEase;
  const nockY=recoilT>0?-22+Math.sin(recoilT*Math.PI*6)*14*(1-recoilT):-22+76*drawEase;
  c.save();
  if(recoilT>0)c.globalAlpha=Math.max(0,1-recoilT);
  c.translate(ax,ay);c.rotate(tilt);

  // Braided bowstring with subtle shadow & dark center serving
  c.save();
  c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=4;c.shadowOffsetY=2;
  c.beginPath();c.moveTo(-(tipX-2),tipY);c.lineTo(0,nockY);c.lineTo(tipX-2,tipY);
  c.lineWidth=1.6;c.strokeStyle='#efe4c8';c.lineJoin='round';c.stroke();
  c.shadowColor='transparent';
  c.lineWidth=.7;c.strokeStyle='#fffef2';c.stroke();
  c.restore();
  const sL=Math.hypot(tipX-2,tipY-nockY)||1;
  const sx=(tipX-2)/sL*12,sy=(tipY-nockY)/sL*12;
  line(-sx,nockY+sy,sx,nockY+sy,2.6,'#2b1e1b');

  // Sculpted tapered laminated walnut & carbon recurve limbs
  for(const dir of [-1,1]){
   c.save();c.scale(dir,1);
   const fy=18*drawEase;
   const limbGrad=c.createLinearGradient(18,0,tipX,tipY);
   limbGrad.addColorStop(0,'#2a150f');
   limbGrad.addColorStop(.32,'#6c3821');
   limbGrad.addColorStop(.68,'#b26e3d');
   limbGrad.addColorStop(1,'#3e1d12');
   c.save();
   c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=9;c.shadowOffsetY=4;
   c.beginPath();
   c.moveTo(18,-8);
   c.bezierCurveTo(68,-14,104,-73+fy,145,tipY-20);
   c.quadraticCurveTo(tipX-6,tipY-7,tipX+2,tipY-2);
   c.quadraticCurveTo(tipX+3,tipY+4,tipX-3,tipY+3);
   c.quadraticCurveTo(tipX-12,tipY+1,142,tipY-11);
   c.bezierCurveTo(100,-57+fy,66,0,18,7);
   c.closePath();
   c.fillStyle=limbGrad;c.fill();
   c.shadowColor='transparent';
   c.lineWidth=1.3;c.strokeStyle='#120a0d';c.stroke();
   c.restore();

   // Warm wood specular ridge & champagne-gold laminate inlay
   c.beginPath();
   c.moveTo(24,-5);
   c.bezierCurveTo(68,-10,104,-68+fy,144,tipY-17);
   c.quadraticCurveTo(tipX-10,tipY-5,tipX-4,tipY-1);
   c.lineWidth=1.6;c.strokeStyle='rgba(255,224,174,.42)';c.stroke();
   c.beginPath();
   c.moveTo(28,1);
   c.bezierCurveTo(67,-4,102,-62+fy,143,tipY-14);
   c.lineWidth=1;c.strokeStyle='rgba(236,194,108,.65)';c.stroke();

   // Sculpted brushed-gold limb-socket collar
   c.save();
   const colGrad=c.createLinearGradient(24,-10,34,9);
   colGrad.addColorStop(0,'#f6d98e');colGrad.addColorStop(.5,'#c69343');colGrad.addColorStop(1,'#6d471d');
   c.fillStyle=colGrad;c.strokeStyle='#191010';c.lineWidth=1;
   c.beginPath();c.roundRect(24,-8.5,10,16.5,2.5);c.fill();c.stroke();
   c.lineWidth=1;c.strokeStyle='rgba(255,244,205,.55)';c.beginPath();c.moveTo(26.5,-6);c.lineTo(26.5,5.5);c.stroke();
   c.restore();

   // Horn & brushed-gold recurve nock tip cap
   c.save();
   const tipGrad=c.createLinearGradient(tipX-12,tipY-5,tipX+3,tipY+4);
   tipGrad.addColorStop(0,'#f0cf81');tipGrad.addColorStop(.55,'#9e7031');tipGrad.addColorStop(1,'#2d1d17');
   c.fillStyle=tipGrad;c.strokeStyle='#140b0e';c.lineWidth=1.1;
   c.beginPath();
   c.moveTo(tipX-11,tipY-4.5);
   c.quadraticCurveTo(tipX-2,tipY-5.5,tipX+3,tipY-1.5);
   c.quadraticCurveTo(tipX+3,tipY+4,tipX-4,tipY+3.5);
   c.lineTo(tipX-12,tipY+1);
   c.closePath();c.fill();c.stroke();
   // Clean string groove notch
   line(tipX-2.5,tipY-2.2,tipX-1.5,tipY+2.5,1.4,'#180e0f');
   c.restore();
   c.restore();
  }

  // Ergonomic gunmetal contoured riser body
  c.save();
  c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=7;c.shadowOffsetY=3;
  const riserGrad=c.createLinearGradient(0,-10,0,10);
  riserGrad.addColorStop(0,'#3c4657');riserGrad.addColorStop(.55,'#252c38');riserGrad.addColorStop(1,'#141921');
  c.beginPath();
  c.moveTo(-26,-8.5);
  c.quadraticCurveTo(0,-12,26,-8.5);
  c.lineTo(26,7.5);
  c.quadraticCurveTo(0,11.5,-26,7.5);
  c.closePath();
  c.fillStyle=riserGrad;c.fill();
  c.shadowColor='transparent';
  c.lineWidth=1.2;c.strokeStyle='#0d1118';c.stroke();
  c.beginPath();c.moveTo(-23,-6.5);c.quadraticCurveTo(0,-9.5,23,-6.5);
  c.lineWidth=.9;c.strokeStyle='rgba(232,196,120,.58)';c.stroke();
  c.restore();

  // Stitched saddle-leather center grip
  const gripGrad=c.createLinearGradient(0,-9,0,9);
  gripGrad.addColorStop(0,'#6e3521');gripGrad.addColorStop(.5,'#4a2013');gripGrad.addColorStop(1,'#2c120a');
  c.fillStyle=gripGrad;c.strokeStyle='#190c08';c.lineWidth=1;
  c.beginPath();c.roundRect(-17,-8.5,34,17,5);c.fill();c.stroke();
  for(let gx=-13;gx<=11;gx+=6){
   line(gx,-7.2,gx+3.5,7.2,1.2,'rgba(24,10,6,.68)');
   line(gx+1.3,-7.2,gx+4.8,7.2,.6,'rgba(218,154,104,.28)');
  }

  // Brushed-brass arrow rest & tiny warm amber sight pin
  line(-2,-11,6,-11,2.2,'#e2b969');
  line(-1,-11.5,-1,-8.5,1.8,'#a37632');
  c.save();
  c.shadowColor='#ffcb66';c.shadowBlur=6;
  circle(0,-11,2.1,'#ffcf6b');circle(0,-11,.9,'#fffbe6');
  c.restore();

  // Rigid realistic nocked arrow (pulls back smoothly so broadhead meets rest at full draw)
  if(recoilT===0){
   const tipTop=nockY-76;
   c.save();
   // Soft shaft drop shadow
   line(2.2,nockY-2,2.2,tipTop+16,3.4,'rgba(0,0,0,.32)');
   // Wood/carbon shaft
   line(0,nockY-1,0,tipTop+15,3.2,'#2a1e18');
   line(-.65,nockY-2,-.65,tipTop+15,1.1,'#dbb885');
   // Swept crimson & gold feathered fletching
   for(const s of [-1,1]){
    c.beginPath();
    c.moveTo(s*1.2,nockY-20);
    c.quadraticCurveTo(s*8.2,nockY-14,s*7.4,nockY-3);
    c.lineTo(s*1.4,nockY-6);
    c.closePath();
    c.fillStyle='#c6342f';c.fill();
    c.lineWidth=.8;c.strokeStyle='#f0ca72';c.stroke();
    line(s*2.2,nockY-15,s*6,nockY-11,.7,'rgba(255,232,175,.55)');
   }
   // Ivory center cock-feather & brass nock seated on string
   c.beginPath();c.moveTo(0,nockY-21);c.lineTo(1.7,nockY-6);c.lineTo(0,nockY-3);c.lineTo(-1.7,nockY-6);c.closePath();
   c.fillStyle='#f6ecd3';c.fill();
   c.beginPath();c.roundRect(-2.1,nockY-3.2,4.2,5.2,1.5);c.fillStyle='#d4a652';c.fill();
   c.strokeStyle='#241812';c.lineWidth=.7;c.stroke();

   // Brass ferrule collar + forged 2-tone faceted steel broadhead
   c.fillStyle='#d9ae5e';c.fillRect(-2.1,tipTop+14.5,4.2,3.4);
   c.beginPath();c.moveTo(0,tipTop);c.lineTo(-6.2,tipTop+16.2);c.lineTo(0,tipTop+14.2);c.closePath();
   c.fillStyle='#eef5fc';c.fill();
   c.beginPath();c.moveTo(0,tipTop);c.lineTo(6.2,tipTop+16.2);c.lineTo(0,tipTop+14.2);c.closePath();
   c.fillStyle='#7e94ab';c.fill();
   line(0,tipTop,0,tipTop+15.2,1,'#1b2533');
   c.beginPath();c.moveTo(0,tipTop);c.lineTo(-6.2,tipTop+16.2);c.lineTo(0,tipTop+14.2);c.lineTo(6.2,tipTop+16.2);c.closePath();
   c.lineWidth=.8;c.strokeStyle='#1b2533';c.stroke();
   if(drawT>.82){
    c.save();c.globalAlpha=.8*Math.min(1,(drawT-.82)/.18);
    line(-4.5,tipTop+11.5,0,tipTop+.6,1.4,'#ffffff');
    c.restore();
   }
   c.restore();
  }
  c.restore();
 }
 function target(dt){
  if(!skyBack)buildArchLayers();
  if(s.phase==='play')drift();
  const drawT=held===null?0:Math.min(1,(time-held.at)*2.7);
  const elapsed=shot?time-shot.at:0,f=Math.min(1,elapsed/.34);
  if(s.phase==='flight'&&f>=1){
   history.push(shot);
   burst(shot.x,shot.y,shot.points>=9?'#ffe278':'#d2b27c',shot.points>=9?22:10,shot.points>=9?170:95);
   if(shot.points>=9)sfx(784,.2,1175);
   award(shot.points);
  }
  // Fixed sky drawn FIRST with zero offset (no seam!)
  c.save();
  const zoom=1+.32*f;
  c.translate(cx,cy);c.scale(zoom,zoom);c.translate(-cx-(mark.x-cx)*.48*f,-cy-(mark.y-cy)*.48*f);
  c.drawImage(skyBack,0,0,400,500);
  drawWindFlags();
  // Shifted target stand drawn separately cleanly on top!
  c.drawImage(targetImg,shift,0,400,500);
  const base=Math.floor(Math.min(s.turn,n*5-1)/5)*5;
  for(const old of history.slice(base)){
   const h={x:old.x-old.shift+shift,y:old.y};
   // Realistic stuck arrow: target shadow, wood shaft, crimson-gold tail vanes
   line(h.x+1.5,h.y+1.5,h.x+11,h.y+15.5,2.2,'rgba(12,18,28,.45)');
   circle(h.x,h.y,2.6,'#11151d');
   line(h.x,h.y,h.x+6.5,h.y+13.5,2.2,'#3c281c');
   line(h.x-.2,h.y,h.x+5.9,h.y+13,.85,'#d4ae77');
   c.beginPath();c.moveTo(h.x+4.6,h.y+9.5);c.lineTo(h.x+9.2,h.y+10.5);c.lineTo(h.x+7.4,h.y+14.8);c.closePath();
   c.fillStyle='#c6342f';c.fill();c.lineWidth=.6;c.strokeStyle='#f0ca72';c.stroke();
   c.beginPath();c.moveTo(h.x+4.2,h.y+9.8);c.lineTo(h.x+2.2,h.y+14.2);c.lineTo(h.x+6.2,h.y+14.6);c.closePath();
   c.fillStyle='#a82925';c.fill();c.stroke();
   circle(h.x+6.7,h.y+13.8,1.1,'#f6ecd3');
  }
  if(s.phase==='play'){
   const aimCol=held?'#ffd86b':'#fff9e8';
   for(const [w,col] of [[4.2,'rgba(8,14,24,.78)'],[1.8,aimCol]]){
    ring(mark.x,mark.y,15,w,col);
    for(let i=0;i<4;i++){
     const x=Math.cos(i*Math.PI/2),y=Math.sin(i*Math.PI/2);
     line(mark.x+x*9,mark.y+y*9,mark.x+x*22,mark.y+y*22,w,col);
    }
   }
   if(held&&drawT>0){
    c.beginPath();c.arc(mark.x,mark.y,21,-Math.PI/2,-Math.PI/2+Math.PI*2*drawT);
    c.lineWidth=2.6;c.strokeStyle='#ffd86b';c.lineCap='round';c.stroke();c.lineCap='butt';
   }
   circle(mark.x,mark.y,2.8,'#0e1521');circle(mark.x,mark.y,1.5,'#fff9e8');
  }else if(f<1){
   const x=cx+(mark.x-cx)*f,y=393+(mark.y-393)*f-48*Math.sin(f*Math.PI);
   const fx=cx+(mark.x-cx)*Math.max(0,f-.08),fy=393+(mark.y-393)*Math.max(0,f-.08)-48*Math.sin(Math.max(0,f-.08)*Math.PI);
   const ang=Math.atan2(y-fy,x-fx)+Math.PI/2,sc=1-.52*f;
   c.save();c.translate(x,y);c.rotate(ang);
   // Subtle warm ivory/gold slipstream wake
   c.beginPath();c.moveTo(0,18*sc);c.lineTo(0,68*sc);
   c.lineWidth=2.4*sc;c.strokeStyle='rgba(255,240,195,.36)';c.stroke();
   c.scale(sc,sc);
   line(0,2,0,46,3,'#2a1e18');line(-.6,2,-.6,46,1,'#dbb885');
   for(const sd of [-1,1]){
    c.beginPath();c.moveTo(sd*1.1,28);c.quadraticCurveTo(sd*7,34,sd*6.4,45);c.lineTo(sd*1.2,42);c.closePath();
    c.fillStyle='#c6342f';c.fill();c.lineWidth=.7;c.strokeStyle='#f0ca72';c.stroke();
   }
   c.beginPath();c.moveTo(0,-10);c.lineTo(-4.8,4);c.lineTo(0,2.5);c.closePath();c.fillStyle='#eef5fc';c.fill();
   c.beginPath();c.moveTo(0,-10);c.lineTo(4.8,4);c.lineTo(0,2.5);c.closePath();c.fillStyle='#7e94ab';c.fill();
   c.restore();
  }else if(elapsed<.85){
   c.globalAlpha=1-(elapsed-.34)/.51;
   ring(mark.x,mark.y,8+(elapsed-.34)*84,shot.points>=9?4.5:3,shot.points>=9?'#ffe66e':'#fff8b8');
  }
  drawSparks(dt);
  c.restore();
  if(s.phase==='play'&&wind){
   for(let j=0;j<16;j++){
    const x=((j*103+wind*9*time)%400+400)%400;line(x,70+j*21,x+wind,69+j*21,1.3,'rgba(255,246,216,.38)')
   }
  }
  if(s.phase==='play')drawBow(drawT,0);
  else if(s.phase==='flight'&&elapsed<.18)drawBow(0,elapsed/.18);
  // Score circles (left/center) & sleek wind badge pill (top-right, zero overlap)
  for(let i=0;i<5;i++){
   const x=124+i*38,h=history[base+i];
   circle(x,27,15,h?'#f4c679':'#0c1829db');ring(x,27,15,1.5,h||s.turn===base+i?'#ffe398':'#88919c');
   label(h?h.points:'·',x,32,14,h?'#231b21':'white');
  }
  c.save();
  c.fillStyle='rgba(9,19,32,.78)';c.strokeStyle='rgba(244,198,121,.45)';c.lineWidth=1.2;
  c.beginPath();c.roundRect(300,15,90,24,12);c.fill();c.stroke();
  c.font='bold 11.5px system-ui';c.textAlign='center';c.fillStyle=wind?'#ffe498':'#d5e4ec';
  c.fillText(wind?(wind>0?'바람 → ':'바람 ← ')+Math.abs(wind):'무풍',345,31);
  c.restore();
  if(f===1){rect(0,369,400,131,'#071421d9');label(shot.points+'점'+(shot.points===10?' · 퍼펙트!':''),200,421,shot.points===10?34:38,'#ffda84')}
  if(s.phase!=='flight'&&!held){
   const msg=s.phase==='play'?'화면을 누르고 있다가 손을 떼세요':s.phase==='end'?'경기 종료':s.turn%5===4?'5발 완료':'잠시 후 다음 발';
   c.save();c.shadowColor='rgba(0,0,0,.78)';c.shadowBlur=6;
   label(msg,200,487,s.phase==='play'?13.5:16,'#f5e7c2');
   c.restore();
  }
 }
 function frame(now){
  if(screen!=='mini'||mini!==s)return;
 if(!window.hanpanFrame(frame,now,'play')){miniFrame=requestAnimationFrame(frame);return}
  const rawDt=Math.min(.06,(now-(last||now))/1000);acc+=rawDt;last=now;
  while(acc>=1/120&&s.phase!=='end'){time+=1/120;acc-=1/120;if(k===0)race(1/120);if(k===1)parking(1/120)}
  if(k===2&&s.phase==='pause'&&s.turn%5!==4&&time-shot.at>1.55){s.turn++;reset()}
  c.clearRect(0,0,400,500);
  if(!k)drawRace(rawDt);else if(k===1)drawParking(rawDt);else target(rawDt);
  if(s.phase!=='end'||sparks.length)miniFrame=requestAnimationFrame(frame);
 }
 const pos=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*400/r.width,(e.clientY-r.top)*500/r.height]};
 canvas.onpointerdown=e=>{
  if(s.phase!=='play'||drag)return;
  if(k===2){if(!mark||held)return;canvas.setPointerCapture(e.pointerId);held={id:e.pointerId,at:time};sfx(260,.08,380);return}
  const [x,y]=pos(e);if(k!==1)return;
  const pad=Math.hypot(x-stick.x,y-stick.y)<=58;
  if(!pad&&Math.hypot(x-car.x,y-(32+car.y*.87-9))>48)return;
  canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x,y,dx:0,dy:0,stick:pad};
 };
 canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const [x,y]=pos(e),dx=x-drag.x,dy=y-drag.y;
  const scale=Math.min(drag.stick?stick.gain:1,maxPush/(Math.hypot(dx,dy)||1));
  drag.dx=dx*scale;drag.dy=dy*scale;
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(held?.id===e.pointerId)held=null;if(drag?.id===e.pointerId)drag=null};
 canvas.onpointerup=e=>{
  if(k===2){
   if(s.phase!=='play'||held?.id!==e.pointerId)return;
   held=null;mark.x+=wind;s.phase='flight';shot={...mark,shift,at:time,points:Math.max(0,10-Math.floor(Math.hypot(mark.x-cx-shift,mark.y-cy)/13))};
   sfx(860,.19,145);return;
  }
  if(drag?.id!==e.pointerId)return;
  canvas.onpointermove(e);const aim=drag;drag=null;if(!canLaunch(aim))return;
  const {dx,dy}=aim;
  car.power=Math.min(1,Math.hypot(dx,dy)/maxPush);car.a=Math.atan2(dx,-dy)+(level===2?Math.PI:0);car.vx=dx*7.5;car.vy=dy*7.5;s.phase='moving';
  sfx(220,.16,410);
 };
 reset();frame(performance.now());
}
