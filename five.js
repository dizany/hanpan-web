const five=(()=>{
const names=['벽돌 포격','무한 질주','타워 쌓기','궤도 탈출','꼬리 키우기','도시 꿀꺽'];
const units=['점','m','층','개','점','점'];
const hints=['조준하고 떼면 연속 발사 · 탭으로 가속','왼손으로 방향 전환 · 오른손으로 제동과 가속','블록이 겹칠 때 화면을 탭하세요','탭 발사 · 비행 중 탭 부스트 · 뒷행성 직행 & 블랙홀 슬링샷','아무 곳이나 누르고 돌려서 360° 조종','누르고 밀어서 이동 · 떼면 정지'];
const rules=['숫자를 0으로 만드세요. +는 공 추가, ×는 폭발, ↔는 가로 레이저예요. 벽돌이 바닥에 닿으면 끝나요.','앞차 뒤에서 니트로를 충전하고 옆으로 빠져나가세요. 과속과 근접 추월은 수배 게이지를 올려요. 경찰과 3초간 거리를 벌리면 탈출! 초록색 +는 수리 아이템이에요.','튀어나온 부분은 잘려요. 정확히 맞히면 폭이 유지돼요.','앞 행성(+1)을 넘어 뒤쪽 먼 행성으로 한 번에 직행(+3, +5)해 보세요! 비행 중 한 번 더 탭하면 하이퍼 부스트가 켜지고, 경로 한가운데 블랙홀의 중력을 스치면 슬링샷 가속(+1 보너스)을 얻어요. 블랙홀 중심과 붉은 방어막은 피하세요!','움직이는 별을 잡아요! 노랑은 무료 가속, 하늘색은 자석, 보라는 성장 2배예요. 내 꼬리는 통과해요. 상대 몸과 경계를 피하세요. 가속하면 꼬리가 구슬로 바뀌어요.','작은 구멍으로 화분부터 삼켜요. 점점 커지면 자동차와 빌딩도 먹을 수 있어요. 도시를 모두 비워 보세요!'];
const art=['<path fill="#f48554" d="M4 7h32v17H4zM43 7h32v17H43zM23 31h32v17H23z"/><circle cx="20" cy="65" r="8" fill="#9df2d9"/>','<path fill="#f85b66" d="M19 5h42l7 20v49H12V25Z"/><path fill="#153653" d="M22 20h36l4 20H18Z"/>','<path fill="#85ead9" d="M5 60h70v14H5zM12 40h56v14H12zM28 20h44v14H28Z"/>','<circle fill="#a383ff" cx="40" cy="40" r="26"/><ellipse cx="40" cy="40" rx="39" ry="10" transform="rotate(-30 40 40)"/>','<path d="M12 65h50V42H17V17h23" stroke="#92ec93" stroke-width="14"/><circle cx="65" cy="17" r="8" fill="#f76555"/>','<ellipse cx="40" cy="57" rx="36" ry="17" fill="#11132c" stroke="#b899ff"/><path d="M21 51V18H39V6H59V51Z" fill="#51c9da"/>'];
const best=i=>i===5&&duel?Number(localStorage.getItem('cityDuelBest'))||0:Number(localStorage.getItem('solo61-'+i))||0;
const records=()=>names.map((n,i)=>n+' '+(i===5?Number(localStorage.getItem('solo61-5'))||0:best(i))+units[i]).join(' · ');
const cards=()=>names.map((n,i)=>collectionCard('solo'+i,n,hints[i],'five.open('+i+')',art[i]).replace('종목 선택','게임 시작')).join('');
let root,c,game,id,phase,score,high,initial,raf,last,time,pointer,fx,toast,until,dpr=2,shake=0,hitFlash=0;
const getDpr=()=>window.hanpanDpr(3,Math.max(1.5,window.devicePixelRatio||1));
const tau=Math.PI*2,rand=n=>Math.floor(Math.random()*n),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const mint='#88ffdb',gold='#ffda81',white='#f7fbff',pink='#ff7087';
function box(x,y,w,h,col,r=0){c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function label(s,x,y,size=16,col=white){c.fillStyle=col;c.textAlign='center';c.font='bold '+size+'px system-ui';c.fillText(s,x,y)}
function sky(a,b){let g=c.createLinearGradient(0,0,0,520);g.addColorStop(0,a);g.addColorStop(1,b);box(0,0,360,520,g)}
function stars(shift=0){for(let i=1;i<94;i++)dot(i*173%360,(i*i*53+shift)%520,i%3*.45+.35,i%4?'#ffffff70':white)}
function burst(x,y,color,n=10){for(let i=0;i<n;i++){const a=Math.random()*tau,s=45+Math.random()*135;fx.push({x,y,color,v:Math.cos(a)*s,u:Math.sin(a)*s-35,t:.42+Math.random()*.18,s:2.2+Math.random()*2.8})}}
function kick(a){shake=Math.min(12,Math.max(shake,a))}
function say(s){toast=s;until=time+1}
const fiveAudio=(()=>{
 let ctx,bus,timer,step=0,active=-1,noise;
 const scales={
  0:[261.6,293.7,329.6,392,440,523.3,587.3,659.3],
  2:[220,261.6,329.6,392,440,523.3],
  3:[130.8,164.8,196,246.9],
  4:[196,220,261.6,293.7,329.6,392],
  5:[98,110,130.8,146.8,164.8]
 };
 function ensure(){
  if(!hub.sound())return null;
  if(!ctx){
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    bus=ctx.createGain();bus.gain.value=.35;bus.connect(ctx.destination);
    const n=ctx.sampleRate;noise=ctx.createBuffer(1,n,ctx.sampleRate);
    const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
   }catch{ctx=null;return null}
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  return ctx;
 }
 function tone(f0,f1,len,vol=.12,type='triangle',delay=0){
  const a=ensure();if(!a)return;
  const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(Math.max(40,f0),t);
  if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g).connect(bus);o.start(t);o.stop(t+len+.02);
 }
 function hiss(f0,f1,len,vol=.09,q=1.2,delay=0){
  const a=ensure();if(!a||!noise)return;
  const t=a.currentTime+delay,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
  s.buffer=noise;f.type='bandpass';f.Q.value=q;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(80,f1),t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  s.connect(f).connect(g).connect(bus);s.start(t);s.stop(t+len+.02);
 }
 function start(i){
  stop();if(i===1||!hub.sound()||!scales[i])return;
  active=i;step=0;
  const ms=i===3?620:i===2?520:i===5?460:i===4?420:380;
  const beat=()=>{
   if(active!==i||phase!=='play'||!hub.sound())return;
   const sc=scales[i],n=sc[step%sc.length];
   if(i===0){tone(n/2,n/2,.18,.042,'sine');if(step%4===0)tone(n,n,.22,.028,'triangle')}
   else if(i===2){tone(n/2,n/2,.42,.04,'sine');if(step%2===1)tone(sc[(step*2)%sc.length],sc[(step*2)%sc.length],.3,.025,'triangle')}
   else if(i===3){tone(n/2,n/2,.58,.045,'sine');tone(n*1.5,n*1.5,.5,.018,'sine')}
   else if(i===4){tone(n/2,n/2,.24,.035,'triangle');if(step%2===0)tone(sc[(step+2)%sc.length],sc[(step+2)%sc.length],.18,.02,'sine')}
   else if(i===5){tone(n,n*.98,.2,.05,'triangle');if(step%4===2)hiss(320,160,.08,.025,2)}
   step++;
  };
  timer=setInterval(beat,ms);
 }
 function stop(){clearInterval(timer);timer=null;active=-1}
 function close(){stop();if(ctx){ctx.close().catch(()=>{});ctx=null;bus=null;noise=null}}
 return {start,stop,close,tone,hiss,
  brick(combo=0){const sc=scales[0];const f=sc[combo%sc.length]*(combo>=sc.length?1.5:1);tone(f,f*1.02,.11,.11,'triangle')},
  laser(){tone(1280,220,.16,.14,'sawtooth');hiss(2400,600,.14,.08,2)},
  bomb(){tone(135,38,.28,.22,'sine');hiss(800,120,.26,.16,.8)},
  stack(perf=0){const sc=scales[2];const f=sc[Math.min(sc.length-1,perf)];tone(f,f*1.01,.16,.14,'triangle');if(perf>0)tone(f*1.5,f*1.5,.24,.08,'sine',.03)},
  launch(){tone(210,720,.19,.11,'sine');hiss(1600,480,.18,.06,1.4)},
  capture(){tone(523.3,523.3,.12,.12,'triangle');tone(659.3,659.3,.15,.11,'triangle',.05);tone(784,784,.26,.11,'sine',.1)},
  clang(){tone(340,110,.2,.16,'sawtooth');hiss(2200,500,.18,.1,1.6)},
  pop(k=0){const f=380+(k%6)*55;tone(f,f*1.32,.07,.07,'sine')},
  power(){tone(440,660,.1,.1,'triangle');tone(660,990,.18,.1,'sine',.06)},
  kill(){tone(180,55,.26,.18,'sawtooth');hiss(1400,220,.22,.12,1)},
  gulp(k=0){const f=[380,290,210,145,105,78][k]||180;tone(f,f*.48,.13+k*.025,.12+k*.015,'sine');if(k>=3)hiss(420,90,.22,.12,.7)},
  crumble(big=false){tone(big?110:155,42,.22,.15,'triangle');hiss(big?650:900,120,.2,.1,.8)},
  lv(){[329.6,392,493.9,659.3].forEach((f,i)=>tone(f,f,.26,.11,'triangle',i*.06))},
  heli(){hiss(420,380,.06,.02,3)}
 };
})();
function add(n){score+=n;if(n>0)festival.progress(id,score);if(id===5&&duel){if(score>high){high=score;try{localStorage.setItem('cityDuelBest',high)}catch{}}return}if(score>high){high=score;try{localStorage.setItem('solo61-'+id,high)}catch{}}}
function end(reason){fiveAudio.stop();hub.buzz(40);panel('over',reason)}
function stop(){highwayAudio.pause(true);fiveAudio.close();cancelAnimationFrame(raf);root=null;game=null;pointer=null}
function back(){if(phase==='play'&&game?.exitWatch?.())return true;if(phase==='play')panel('pause');else home();return true}
function reset(){initial=high=best(id);time=score=until=shake=hitFlash=0;fx=[];game=[bricks,road,tower,orbit,snake,city][id]();draw()}
const skins=[
 ['민트','#5fffc6','#17bfbf'],['체리','#ff447a','#ffabb8'],['꿀벌','#ffce46','#392943'],
 ['빙하','#71c8ff','#ecffff'],['용암','#ff633e','#612642'],['오로라','#a579ff','#55ffe3'],
 ['청룡','#37d8ae','#196386'],['곰','#c88250','#754531'],['고양이','#ffbd52','#c66836'],
 ['토끼','#fff2ee','#ff94c0'],['판다','#fffdf2','#242337'],['여우','#ff8337','#ffe6c2'],['우파루파','#ffafce','#e74d89']
];
// Keep the face upright and look along the direction of travel.
function portrait(g,i,angle=Math.PI/2){
 const [name,fur,accent]=skins[i],ink='#1b1c38',cream='#fff0cb';
 function oval(x,y,w,h,col,a=0){
  g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()
 }
 function poly(col,...xy){
  g.fillStyle=col;g.beginPath();for(let k=0;k<xy.length;k+=2)g.lineTo(xy[k],xy[k+1]);g.closePath();g.fill()
 }
 if(i===12){
  for(const side of [-1,1]){
   g.save();g.scale(side,1);
   for(let j=-1;j<=1;j++){
    g.save();g.translate(8,j*3);g.rotate(j*.62);
    oval(4,0,5,1.85,'#ec447b');
    for(let a=3;a<8;a+=2)for(const t of [-1,1])oval(a,t*1.35,1.75,.75,'#ff679b',t*.6);
    oval(4,0,3.7,.5,'#ffafbf');g.restore()
   }
   g.restore()
  }
  oval(0,0,11.7,9.6,'#dc4578');oval(0,-.5,11.2,9,fur);oval(0,3,9.6,5.4,'#ffd6e6');
  for(const a of [-1,1]){
   oval(a*7,2,2.5,1.35,'#ff779c');oval(a*5+Math.cos(angle)*.5,-1,1.45,1.8,ink);
   oval(a*5-.35,-1.65,.51,.5,white)
  }
  oval(-3,-6,3,.96,'#ffe1ef',-.16);
  g.beginPath();g.moveTo(-2.6,2);g.quadraticCurveTo(0,5.4,2.6,2);g.lineWidth=1;g.strokeStyle=ink;g.stroke();return
 }
 const dragon=i===6,bear=i===7,cat=i===8,bunny=i===9,panda=i===10,fox=i===11;
 for(const s of [-1,1]){
  if(dragon){
   poly(gold,4*s,-6,10*s,-16,10*s,-11,15*s,-12,8*s,-4);
   poly(accent,6*s,-7,15*s,-6,11*s,-1,16*s,3,7*s,5)
  }
  if(bear||panda){oval(s*8,-8,5,5,accent);oval(s*8,-8,2.6,2.6,bear?'#f7b582':ink)}
  if(cat||fox){poly(fur,2*s,-6,10*s,-14,11*s,0);poly(accent,5*s,-6,9*s,-11,9*s,-4)}
  if(bunny){oval(6*s,-10,3.8,9,fur,s*.24);oval(6*s,-11,1.9,6,accent,s*.24)}
 }
 const sheen=g.createRadialGradient(-4,-6,1,0,0,12);
 sheen.addColorStop(0,'#fff9e9');sheen.addColorStop(.43,fur);sheen.addColorStop(1,accent);
 oval(0,0,11.4,10.6,sheen);g.shadowColor='transparent';
 for(const s of [-1,1]){
  if(panda)oval(5*s,0,3.7,4.4,ink,.4*s);
  if(fox)poly(cream,11*s,0,9*s,6,0,11,0,7);
  if(cat||dragon)poly(accent,11*s,-4,7*s,-3,10*s,-1);
  oval(4.75*s,.35,4.62,4.88,'#141b4455');
  oval(4.75*s,0,4.42,4.55,dragon?'#ffe176':white);
  const px=4.75*s+1.15*Math.cos(angle),py=1.1*Math.sin(angle);
  oval(px,py,3.18,3.31,ink);oval(px-1,py-1.05,1.21,1.24,white);
  oval(px+.8,py+1.4,.47,.47,'#a9ecff');
  if(i<6||bunny)oval(s*7,3,2,1.3,'#ff8698')
 }
 if(i<6){
  oval(0,6.36,2.5,1.86,ink);oval(0,7.16,1.52,.87,'#ff8098');return
 }
 if(dragon){
  poly(gold,-3,-9,0,-14,3,-9,0,-4);
  oval(0,6,7.8,5,'#aff4be');
  for(const s of [-1,1]){oval(s*3,5,1,1.6,ink);poly(gold,4*s,8,13*s,5,17*s,8,13*s,7)}
 }else{
  oval(0,5.5,5,3.8,cream);oval(0,4,2.3,1.6,bunny?'#ee7491':ink);
  g.beginPath();g.moveTo(-2,6);g.quadraticCurveTo(0,8,2,6);g.strokeStyle=ink;g.lineWidth=.85;g.stroke()
 }
}
let lagoon=localStorage.getItem('tailTheme')!=='night';
let skin=Number(localStorage.getItem('snakeSkin'))||0;
if(!skins[skin])skin=0;
const cities=[
 ['햇살 정원',7,'#579478','#a6d891','#4da0ae','#56687c'],
 ['물길 항구',8,'#2698b6','#93c7ac','#267eaa','#46677c'],
 ['붉은 협곡',9,'#ac6246','#f6bb7a','#844c39','#826358'],
 ['눈꽃 군도',10,'#bcd7eb','#e7f9ff','#5797bb','#68869f'],
 ['네온 수도',11,'#342761','#466387','#191539','#26283e'],
 ['산호 해변',8,'#ffe8b3','#7cd58c','#21cacf','#718398'],
 ['해적 군도',9,'#f2bf82','#5bbd79','#18aac0','#706764'],
 ['강철 부두',10,'#96a2ac','#9bb795','#477595','#424d60'],
 ['달빛 기와마을',9,'#e5c39c','#99be83','#42a3af','#695958'],
 ['오로라 시티',11,'#859aca','#68dbc4','#504eaf','#253455']
];
const cityKey='hanpan.city64';
let rawCampaign={};
try{const parsed=JSON.parse(localStorage.getItem(cityKey)||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))rawCampaign=parsed}catch{}
const campaign={open:0,at:0,times:[],...rawCampaign};
if(!Array.isArray(campaign.times))campaign.times=[];
campaign.open=Math.max(0,Math.min(cities.length-1,Number(campaign.open)||0));
campaign.at=Math.max(0,Math.min(cities.length-1,Number(campaign.at)||0));
const portals=[['블루홀','#39baff'],['용암','#ff7324'],['플라즈마','#7d66ff'],['은하수','#e473ff'],['빙하','#78fff4'],['흑룡','#ff2852']];
let portalIndex=Math.max(0,Math.min(portals.length-1,Number(localStorage.cityPortal)||0)),duel=false,district=campaign.at;
if(campaign.times[4])campaign.open=Math.max(5,campaign.open);
function selectCity(n){
 district=campaign.at=Math.max(0,Math.min(cities.length-1,n));try{localStorage.setItem(cityKey,JSON.stringify(campaign))}catch{}reset();panel('ready')
}
function cityMenu(a,over){
 const go=a.querySelector('.go'),title=a.querySelector('h2');
 const next=district+1;
 if(over&&duel){
  const pick=document.createElement('button');pick.textContent='모드 선택';pick.onclick=()=>selectCity(district);go.before(pick);return
 }
 if(over){
  if(next<cities.length){
   go.textContent='다음 도시';
   go.onclick=()=>selectCity(next)
  }else title.textContent='모든 도시 정복!';
  const pick=document.createElement('button');pick.textContent='도시 선택';pick.onclick=()=>panel('ready');go.before(pick);
  return
 }
 title.textContent=(district+1)+' · '+cities[district][0];
 const info=a.querySelector('p');
 info.textContent='작은 물건부터 삼켜요. 큰 건물은 중심까지 들어가야 넘어져요. 도시를 비우면 다음 도시가 열려요.';
 const toggle=document.createElement('button');toggle.className='raceMode';
 toggle.textContent=duel?'AI 대결 중 · 혼자 하기로 변경':'AI 두 명과 대결하기';
 toggle.onclick=()=>{duel=!duel;selectCity(district)};go.before(toggle);
 go.textContent=duel?'대결 시작':'혼자 시작';
 if(duel)info.textContent='90초 동안 루비와 민트보다 높은 점수를 내세요. 사람은 구멍을 피해요. 도시 해금은 혼자 하기에서 가능해요.';
 info.textContent+=' 노랑 가속 · 보라 거대화 · 민트 자석';
 if(duel)info.textContent+=' 25% 더 크면 상대를 흡수해요.';
 const tray=document.createElement('div');tray.className='portals';go.before(tray);
 portals.forEach(([name,color],i)=>{
  const b=document.createElement('button');b.textContent=name;b.style.setProperty('--ring',color);
  b.setAttribute('aria-pressed',i===portalIndex);
  b.onclick=()=>{localStorage.cityPortal=portalIndex=i;panel('ready')};tray.append(b)
 });
 const list=document.createElement('div');list.className='cities';go.before(list);
 cities.forEach(([name,n],i)=>{
  const b=document.createElement('button');b.disabled=i>campaign.open;b.setAttribute('aria-pressed',i===district);
  b.textContent=(i+1)+'  '+name+'　'+(b.disabled?'잠김':campaign.times[i]?'✓ '+campaign.times[i]+'초':n*300+' × '+n*300);
  b.onclick=()=>selectCity(i);list.append(b)
 })
}
// Neon Run: local score and a procedural powertrain, active only during highway play.
const highwayAudio=(()=>{
 const pref=['roadFX','roadMusic'].map(k=>localStorage.getItem(k)!=='off');
 let song,ctx,bus,engine,throttle,whine,air,wind,noise,gear,boosting,lastFrame;
 function pause(dispose=false){
  song?.pause();if(dispose){song?.removeAttribute('src');song?.load();song=null}
  if(ctx){ctx.close().catch(()=>{});ctx=null}
 }
 function start(){
  if(!hub.sound())return;
  if(pref[1]){
   song??=new Audio('neon-run.ogg');song.loop=true;song.volume=.39;
   song.play().catch(()=>{})
  }
  if(!pref[0]||ctx)return;
  try{
   ctx=new AudioContext();ctx.resume().catch(()=>{});
   bus=ctx.createGain();bus.gain.value=.78;bus.connect(ctx.destination);
   engine=ctx.createOscillator();throttle=ctx.createGain();throttle.gain.value=0;
   engine.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(10),new Float32Array([0,.65,.47,.28,.17,.13,.07,.045,.025,.015])));
   engine.connect(throttle).connect(bus);engine.start();
   const fan=ctx.createOscillator();whine=ctx.createGain();whine.gain.value=0;fan.connect(whine).connect(bus);fan.start();air=fan.frequency;
   const n=ctx.sampleRate*2;noise=ctx.createBuffer(1,n,ctx.sampleRate);
   const data=noise.getChannelData(0);for(let i=0;i<n;i++)data[i]=Math.random()*2-1;
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();src.buffer=noise;src.loop=true;
   filter.type='bandpass';filter.frequency.value=680;filter.Q.value=.58;
   wind=ctx.createGain();wind.gain.value=0;src.connect(filter).connect(wind).connect(bus);src.start();
   gear=-1;boosting=false;lastFrame=-1
  }catch{if(ctx)ctx.close();ctx=null}
 }
 function hit(from,to,len,volume,hiss=false,delay=0){
  if(!ctx)return;
  const t=ctx.currentTime+delay,node=hiss?ctx.createBufferSource():ctx.createOscillator(),vol=ctx.createGain();
  let hz;
  if(hiss){
   node.buffer=noise;const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.15;
   node.connect(filter).connect(vol);hz=filter.frequency
  }else{node.type='triangle';hz=node.frequency;node.connect(vol)}
  hz.setValueAtTime(from,t);hz.exponentialRampToValueAtTime(to,t+len);
  vol.gain.setValueAtTime(.0001,t);vol.gain.linearRampToValueAtTime(volume,t+.018);vol.gain.exponentialRampToValueAtTime(.0001,t+len);
  vol.connect(bus);node.start(t);node.stop(t+len+.01)
 }
 function cue(k){
  if(!ctx)return;
  if(k==='accel'){hit(95,216,.28,.084);hit(480,1450,.4,.14,true)}
  if(k==='brake'){hit(2100,540,.54,.34,true);hit(920,430,.37,.052)}
  if(k==='pass')hit(1650,220,.36,.36,true);
  if(k==='repair'){hit(554,554,.18,.12);hit(831,831,.28,.1,false,.095)}
  if(k==='crash'){hit(150,31,.54,.38);hit(3700,155,.65,.7,true);hit(5800,1200,.34,.27,true,.11)}
  if(k==='siren')for(let i=0;i<4;i++)hit(i%2?970:610,i%2?610:970,.21,.055,false,i*.16)
 }
 function run(v,gas,brake,boost,wet,dead){
  if(!ctx)return;
  const t=ctx.currentTime;
  if(t-lastFrame<.012)return;lastFrame=t;
  const g=clamp(Math.floor((v-70)/113),0,5),load=gas&&!brake;
  const rpm=54+(v-70-g*113)*.58+(load?32:0)+(boost?14:0);
  if(gear!==-1&&g>gear){hit(135,62,.145,.12);hit(1200,380,.22,.16,true)}
  if(boost&&!boosting)hit(450,3700,.65,.22,true);
  gear=g;boosting=boost;
  engine.frequency.setTargetAtTime(rpm*[1,1.15,.88][ride],t,.052);
  throttle.gain.setTargetAtTime(dead?0:brake?.046:load?.195:.091,t,.042);
  air.setTargetAtTime(380+v*1.4,t,.09);whine.gain.setTargetAtTime(boost&&!dead?.023:0,t,.08);
  wind.gain.setTargetAtTime(dead?0:(wet?.14:.083)*v/460,t,.13)
 }
 function options(a){
  const row=document.createElement('div');row.className='roadAudio';
  ['효과음','배경음악'].forEach((name,i)=>{
   const b=document.createElement('button');
   function show(){b.textContent=name+' '+(pref[i]?'켬':'끔');b.setAttribute('aria-pressed',pref[i])}
   b.onclick=()=>{pref[i]=!pref[i];localStorage.setItem(i?'roadMusic':'roadFX',pref[i]?'on':'off');show()};
   show();row.append(b)
  });
  const info=document.createElement('small');info.textContent=hub.sound()?'♫  NEON RUN':'한판 설정에서 소리가 꺼져 있어요';
  a.querySelector('.go').before(info,row)
 }
 return {options,start,pause,cue,run}
})();

const garage=[['민트 GT',0,200,430,540,mint],['퍼플 RS',300,225,495,630,'#be96ff'],['골드 X',800,325,465,590,gold]];
let ride=Number(localStorage.getItem('roadRide'))||0;
function panel(state,reason=''){
 phase=state;pointer=null;game.cancel?.();const a=root.querySelector('aside');
 if(id===1){if(state==='play')highwayAudio.start();else highwayAudio.pause()}
 else{if(state==='play')fiveAudio.start(id);else fiveAudio.stop()}
 if(state==='play'){a.innerHTML='';last=performance.now();return}
 const ready=state==='ready',over=state==='over';
 a.innerHTML='<article><small>'+(over&&score>initial?'새 최고 기록!':'최고 '+high+units[id])+'</small><h2>'+(ready?names[id]:over?score+units[id]:'잠깐 쉬기')+'</h2><p>'+(ready?rules[id]:reason)+'</p><p>'+hints[id]+'</p><button class="go">'+(ready?'시작':over?'다시 도전':'계속하기')+'</button><button>목록</button></article>';
 if(id===1&&(ready||over)){
  const list=document.createElement('div');list.className='cities';a.querySelector('.go').before(list);
  garage.forEach(([name,goal],i)=>{
   const b=document.createElement('button');b.disabled=high<goal;
   b.textContent=name+' · '+(b.disabled?goal+'m 해금':['균형형','제동 · 조향','가속 특화'][i]);
   b.setAttribute('aria-pressed',ride===i);list.append(b);
   b.onclick=()=>{ride=i;localStorage.setItem('roadRide',i);panel(state,reason)}
  })
 }
 if(id===1)highwayAudio.options(a);
 if(id===4&&(ready||over)){
  const list=document.createElement('div');list.className='skins';
  a.querySelector('.go').before(list);
  for(const [i,[name,col,stripe]] of skins.entries()){
   const b=document.createElement('button');list.append(b);
   b.style.setProperty('--scaleA',col);b.style.setProperty('--scaleB',stripe);
   b.textContent=name;b.setAttribute('aria-pressed',skin===i);
   const preview=document.createElement('canvas');preview.width=104;preview.height=104;
   b.prepend(preview);const g=preview.getContext('2d');g.translate(52,60);g.scale(2.9,2.9);portrait(g,i);
   b.onclick=()=>{
    skin=i;localStorage.setItem('snakeSkin',skin);
    Array.from(list.children).forEach((node,k)=>node.setAttribute('aria-pressed',i===k));
    draw()
   }
  }
 }
 a.querySelector('.go').onclick=()=>{if(over)reset();panel('play')};
 const homeButton=a.querySelector('article>button:last-child');
 if(id===4)game.snakePanel(a,state);
 if(id===5&&(ready||over))cityMenu(a,over);
 homeButton.onclick=home
}
function open(i){
 id=i;screen='five';dpr=i===3?Math.min(3.5,Math.max(2.4,(window.devicePixelRatio||1)*1.35)):getDpr();view.innerHTML='<div id="five"><nav><button>목록</button><b>'+names[i]+'</b><button>일시정지</button></nav><canvas width="'+Math.round(360*dpr)+'" height="'+Math.round(520*dpr)+'"></canvas><footer></footer><aside></aside></div>';
 root=view.firstChild;const canvas=root.querySelector('canvas'),foot=root.querySelector('footer');
 c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
 root.querySelector('nav button').onclick=home;
 root.querySelector('nav button:last-child').onclick=back;
 foot.textContent=hints[i];
 if(i===3||i===5)root.classList.add('wild');
 if(i===4){
  root.classList.add("wild","tails");root.classList.toggle("lagoon",lagoon);
  canvas.insertAdjacentHTML('afterend','<button class="boost" aria-label="가속" aria-pressed="false">가속</button>');
 }
 if(i===1){
 root.classList.add('highway');
 foot.textContent='';
 [['←',0],['→',3],['제동',1],['가속',2]].forEach(([title,j])=>{
  const b=document.createElement('button');b.textContent=title;foot.append(b);
  b.style.cssText='touch-action:none;padding:6px 2px;font-size:17px;user-select:none';
  if(j===0)b.style.marginLeft='-6px';
  if(j===1||j===2)b.style.flexBasis='9px';
  if(j===3)b.style.marginLeft='12px';
  if(j===1)b.style.marginLeft='clamp(12px,5vw,26px)';
  if(j===1||j===2)b.dataset.pedal=j;
  let feedback;
  b.onpointerdown=e=>{
   if(phase!=='play')return;
   if(j===0||j===3){
    game.turn(j===0?-1:1);
    b.setAttribute('aria-pressed','true');
    clearTimeout(feedback);
    feedback=setTimeout(()=>b.setAttribute('aria-pressed','false'),140)
   }
   else{try{b.setPointerCapture(e.pointerId)}catch{}game.pedal(j,true)}
  };
  if(j===1||j===2)b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>game?.pedal?.(j,false)
 })
 }
 const pos=e=>{let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*(canvas.height/dpr)/r.height]};
 canvas.onpointerdown=e=>{
 if(phase!=='play'||pointer!=null)return;
 // Both arrows are on the left, so screen-half steering conflicts with the controls.
 if(i===1)return;
 pointer=e.pointerId;try{canvas.setPointerCapture(pointer)}catch{}game.down?.(...pos(e))
 };
 canvas.onpointermove=e=>{if(pointer===e.pointerId)game.move?.(...pos(e))};
 canvas.onpointerup=e=>{if(pointer===e.pointerId){pointer=null;game.up?.(...pos(e))}};
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pointer===e.pointerId){pointer=null;game.cancel?.()}};
 root.oncontextmenu=e=>e.preventDefault();reset();panel('ready');raf=requestAnimationFrame(loop)
}
window.addEventListener('hanpanPause',()=>{if(root&&phase==='play')panel('pause')});
document.addEventListener('visibilitychange',()=>{if(root&&document.hidden&&phase==='play')panel('pause')});
function loop(now){
 if(!window.hanpanFrame(loop,now,phase==='play'?'play':'pause')){raf=requestAnimationFrame(loop);return}
 let dt=Math.min(id===5?.15:.06,Math.max(0,(now-last)/1000));last=now;
 if(phase==='play'){
 if(!game.waiting?.())time+=dt;
 if(id===5){
  for(let left=dt;left>0&&phase==='play';left-=.04)game.tick(Math.min(left,.04))
 }else game.tick(dt);
 shake=Math.max(0,shake-dt*28);hitFlash=Math.max(0,hitFlash-dt*4);
 for(const p of fx){p.x+=p.v*dt;p.y+=p.u*dt;p.u+=320*dt;p.t-=dt}
 fx=fx.filter(p=>p.t>0);draw()
 }
 raf=requestAnimationFrame(loop)
}
function draw(){
 c.save();
 if(shake>.1)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 game.draw();for(const p of fx){c.globalAlpha=clamp(p.t*2.4,0,1);dot(p.x,p.y,Math.max(.8,p.t*(p.s||6)),p.color)}c.globalAlpha=1;
 c.restore();
 box(0,0,360,42,'#081022e8');if(id===4)game.tailHud();
 else{
  if(id===5&&duel)game.timer();
  label(score+units[id],61,28,20,mint);label('최고 '+high+units[id],289,27,14,gold)
 }
 if(until>time&&!(id===5&&duel)){c.save();if(id===1)c.translate(0,59);if(id===4)c.translate(0,Math.max(0,Math.min(94,c.canvas.height/dpr*.44-125)));box(id===4?83:67,53,id===4?190:226,34,'#081127df',16);label(toast,180,76,15,gold);c.restore()}
}
function bricks(){
 let tiles=[],balls=[],beams=[],rings=[],round=0,count=8,launch=180,first,left=0,delay=0,angle=0,aim=false,fast=false,age=0,rowAnim=0,combo=0;
 function row(){
 round++;rowAnim=1;for(const b of tiles)b.y+=43;
 if(tiles.some(b=>b.y>=450)){end('벽돌이 바닥에 닿았어요');return}
 const perk=rand(8);
 for(let i=0;i<8;i++){
 if(i!==perk&&rand(5)===0)continue;
 let kind=i===perk?'+':rand(9)===0?'×':rand(12)===0?'↔':rand(16)===0?'↕':'';
 const hp=kind?1:2+rand(4)+Math.floor(round*.8);
 tiles.push({x:29+43*i,y:68,hp,maxHp:hp,kind,flash:0})
 }
 }
 row();row();row();rowAnim=0;
 function hit(b,chain=false){
 if(!b.hp)return;
 b.flash=1;
 if(--b.hp){combo++;if(!chain)fiveAudio.brick(combo);return}
 combo++;burst(b.x,b.y,b.kind==='+'?mint:b.kind?gold:['#75c9ff','#c9a8ff','#ff9b7d',pink][Math.min(3,Math.floor(b.maxHp/4))],b.kind?14:9);
 add(10);if(!chain)fiveAudio.brick(combo);
 if(b.kind==='+'){count=Math.min(100,count+2);rings.push({x:b.x,y:b.y,r:10,max:36,col:mint,t:.32});fiveAudio.power();say('공 '+count+'개')}
 if(b.kind==='×'){
  fiveAudio.bomb();kick(6.5);hitFlash=.5;rings.push({x:b.x,y:b.y,r:12,max:76,col:'#ffae57',t:.4});
  for(const a of tiles)if(a.hp&&Math.hypot(a.x-b.x,a.y-b.y)<64){a.hp=1;hit(a,true)}
 }
 if(b.kind==='↔'||b.kind==='↕'){
  fiveAudio.laser();kick(4.5);beams.push({x:b.x,y:b.y,v:b.kind==='↕',t:.28});
  for(const a of tiles)if(a.hp&&(b.kind==='↕'?a.x===b.x:a.y===b.y)){a.hp=1;hit(a,true)}
 }
 }
 function move(x,y){if(aim)angle=clamp(Math.atan2(x-launch,Math.max(1,480-y)),-1.31,1.31)}
 function step(dt){
 age+=dt;delay-=dt;
 if(left&&delay<=0){left--;delay=.065;balls.push({x:launch,y:480,v:Math.sin(angle)*455,u:-Math.cos(angle)*455,tr:[]})}
 for(const p of balls){
 const x=p.x;p.x+=p.v*dt;p.y+=p.u*dt;
 if(p.tr.length===0||Math.hypot(p.x-p.tr.at(-1)[0],p.y-p.tr.at(-1)[1])>7){p.tr.push([p.x,p.y]);if(p.tr.length>7)p.tr.shift()}
 if(p.x<4||p.x>356){p.x=clamp(p.x,4,356);p.v*=-1}
 if(p.y<46){p.u=Math.abs(p.u);p.y=46}
 if(p.y>480){first??=p.x;continue}
 for(const b of tiles){
 if(!b.hp||Math.abs(p.x-b.x)>23||Math.abs(p.y-b.y)>22)continue;
 if(Math.abs(x-b.x)>=23){p.x=b.x+Math.sign(x-b.x)*23.1;p.v*=-1}
 else{p.y=b.y-Math.sign(p.u)*22.1;p.u*=-1}
 hit(b);break
 }
 }
 balls=balls.filter(p=>p.y<=480&&age<21);
 tiles=tiles.filter(b=>b.hp);
 if(!balls.length&&!left){launch=clamp(first??launch,8,352);fast=false;combo=0;row()}
 }
 function drawBrick(b,oy){
  const bx=b.x-19,by=b.y-17+oy,bw=38,bh=37;
  const col=b.flash>0.3?white:b.kind==='+'?mint:b.kind?gold:['#64c4ff','#b498ff','#ff8f70',pink][Math.min(3,Math.floor(b.hp/4))];
  const g=c.createLinearGradient(bx,by,bx,by+bh);
  g.addColorStop(0,'#ffffff44');g.addColorStop(.28,'#ffffff0a');g.addColorStop(1,'#090d2255');
  c.save();
  if(b.kind){c.shadowColor=col;c.shadowBlur=10}
  box(bx,by+3,bw,bh-1,'#060b1c88',8);
  box(bx,by,bw,bh,col,8);c.shadowBlur=0;
  box(bx,by,bw,bh,g,8);
  c.strokeStyle='#ffffff70';c.lineWidth=1;c.beginPath();c.roundRect(bx+1,by+1,bw-2,bh-2,7);c.stroke();
  box(bx+4,by+3,bw-8,3.5,'#ffffff88',2);
  if(!b.kind&&b.hp<b.maxHp&&b.maxHp>=3){
   const ratio=1-b.hp/b.maxHp;c.strokeStyle='#14183488';c.lineWidth=1.2;c.beginPath();
   c.moveTo(b.x-6,by+5);c.lineTo(b.x-1,b.y+oy-1);c.lineTo(b.x+4,by+bh-11);
   if(ratio>.45){c.moveTo(b.x-1,b.y+oy-1);c.lineTo(b.x+9,b.y+oy-4);c.moveTo(b.x-1,b.y+oy-1);c.lineTo(b.x-10,b.y+oy+6)}
   c.stroke()
  }
  if(b.kind==='+'){
   dot(b.x,b.y+oy,10,'#063b36');box(b.x-6,b.y+oy-1.8,12,3.6,white,2);box(b.x-1.8,b.y+oy-6,3.6,12,white,2)
  }else if(b.kind==='×'){
   dot(b.x,b.y+oy+1,9,'#3a1911');dot(b.x-2.5,b.y+oy-2,2.5,'#ff9c6e');
   c.strokeStyle='#fff0a6';c.lineWidth=2;c.beginPath();c.moveTo(b.x+2,b.y+oy-8);c.quadraticCurveTo(b.x+6,b.y+oy-13,b.x+9,b.y+oy-10);c.stroke();dot(b.x+9,b.y+oy-10,2.5,white)
  }else if(b.kind==='↔'||b.kind==='↕'){
   c.save();c.translate(b.x,b.y+oy);if(b.kind==='↕')c.rotate(Math.PI/2);
   box(-11,-2.2,22,4.4,'#3a1c08',2);
   c.fillStyle=white;c.beginPath();c.moveTo(-14,0);c.lineTo(-7,-6);c.lineTo(-7,6);c.closePath();c.fill();
   c.beginPath();c.moveTo(14,0);c.lineTo(7,-6);c.lineTo(7,6);c.closePath();c.fill();c.restore()
  }else label(b.hp,b.x,b.y+oy+6.5,16,'#111730');
  c.restore()
 }
 return {down(x,y){if(balls.length||left){fast=!fast;return}aim=true;move(x,y)},move,cancel(){aim=false},
 up(x,y){if(!aim)return;move(x,y);aim=false;if(y>=480)return;left=count;first=null;age=delay=combo=0;hub.clack();fiveAudio.tone(360,540,.08,.09,'sine')},
 tick(dt){
  rowAnim=Math.max(0,rowAnim-dt*5.5);
  for(const b of tiles)if(b.flash>0)b.flash=Math.max(0,b.flash-dt*7);
  for(const m of beams)m.t-=dt;beams=beams.filter(m=>m.t>0);
  for(const r of rings){r.t-=dt;r.r+=(r.max-r.r)*Math.min(1,dt*14)}rings=rings.filter(r=>r.t>0);
  for(let d=dt*(fast?4:1);d>0&&phase==='play'&&(left||balls.length);d-=.006)step(Math.min(d,.006))
 },
 draw(){
  sky('#111b3e','#060e21');
  const nb=c.createRadialGradient(180,190,10,180,220,250);
  nb.addColorStop(0,'#4f368848');nb.addColorStop(.55,'#1d6f8b28');nb.addColorStop(1,'#0000');
  box(0,42,360,445,nb);
  c.strokeStyle='#3f63a822';c.lineWidth=1;
  for(let gx=29;gx<360;gx+=43){c.beginPath();c.moveTo(gx-21.5,42);c.lineTo(gx-21.5,485);c.stroke()}
  for(let gy=68;gy<465;gy+=43){c.beginPath();c.moveTo(0,gy-21.5);c.lineTo(360,gy-21.5);c.stroke()}
  stars(time*2);
  const danger=tiles.some(b=>b.y>=364);
  if(danger){const al=.14+.12*Math.sin(time*8);box(0,435,360,50,'rgba(255,60,90,'+al.toFixed(2)+')')}
  const oy=-43*(rowAnim*rowAnim);
  for(const b of tiles)drawBrick(b,oy);
  c.save();c.globalCompositeOperation='lighter';
  for(const m of beams){
   const a=clamp(m.t/.28,0,1);
   if(m.v){box(m.x-14*a,42,28*a,443,'rgba(255,196,80,'+(a*.42)+')');box(m.x-4*a,42,8*a,443,'rgba(255,255,220,'+a+')')}
   else{box(0,m.y-14*a,360,28*a,'rgba(255,196,80,'+(a*.42)+')');box(0,m.y-4*a,360,8*a,'rgba(255,255,220,'+a+')')}
  }
  for(const r of rings){c.strokeStyle=r.col;c.globalAlpha=clamp(r.t/.36,0,1);c.lineWidth=4;c.beginPath();c.arc(r.x,r.y,r.r,0,tau);c.stroke()}
  if(hitFlash>.01){c.globalAlpha=hitFlash*.22;box(0,42,360,443,'#ffe3a8')}
  c.restore();
  if(aim){
   c.save();
   for(let i=12;i<490;i+=14){
    let x=launch+i*Math.sin(angle),y=480-i*Math.cos(angle);if(y<45)break;
    const rx=356-Math.abs(((x-4+704)%704)-352);
    c.globalAlpha=clamp(1-i/540,.22,.95);dot(rx,y,2.4,i%28===12?white:mint)
   }
   c.restore()
  }
  for(const p of balls){
   for(let i=0;i<p.tr.length;i++){
    const a=(i+1)/p.tr.length;dot(p.tr[i][0],p.tr[i][1],1.2+a*2.4,'rgba(125,245,255,'+(a*.32)+')')
   }
   dot(p.x,p.y,6.5,'#7ef5ff44');dot(p.x,p.y,4.2,white);dot(p.x-1,p.y-1,1.6,'#d8ffff')
  }
  box(0,485,360,3,'#3e639a');box(0,485,360,1,mint+'55');
  const lx=first??launch;
  c.save();c.translate(lx,480);c.rotate(aim?angle:0);
  dot(0,0,10,mint+'30');dot(0,0,6.5,mint);dot(-1.5,-1.5,2,white);
  if(aim||(!balls.length&&!left)){c.fillStyle=white;c.beginPath();c.moveTo(0,-16);c.lineTo(-5,-8);c.lineTo(5,-8);c.closePath();c.fill()}
  c.restore();
  label('공 '+count+'개   ·   '+round+' 라운드'+(fast?'   ×4':''),180,509,14)
 }}
}
function road(){
 if(!garage[ride]||garage[ride][1]>initial)ride=0;
 let lane=1,x=143,rows=[],travel=0,next=280,bonus=0,speed=265,combo=0,lastPass=-10;
 let rearAt=4,charge=55,crash=0,curve=0,serial=0;
 const held=new Set(),keys=Object.fromEntries([...root.querySelectorAll('[data-pedal]')].map(b=>[b.dataset.pedal,b]));
 const center=l=>69+l*74;
 const zones=['해안 대교','도심 고속도로','산악 터널','네온 시티','빗길','공사 구간','설원'];
 const zone=()=>Math.floor(travel/1900)%zones.length;
 const types=[
 // colour, cruise speed, half length, half width, height scale
 ['#ff8faf',94,29,17,.94],['#80a5ff',151,35,20,1],['#ff6243',380,36,21,.79],
 ['#85ac9a',126,39,22,1.23],['#ffc269',76,55,23,1.6],['#45cfe4',88,56,23,1.6],
 ['#ff923c',360,21,9,1],['#f4f8ff',420,36,20,1],['#fff7e1',515,44,22,1.38],['#ff923c',0,12,30,.8],
 null, // dropped cargo uses its own dimensions
 ['#ef3535',490,56,23,1.6],
 ['#4582eb',112,66,23,1.5],['#ffb233',131,54,22,1.3],['#ed5136',108,60,23,1.6],
 ['#53c398',89,46,23,1.4],['#f29539',76,68,29,1.6]
 ];
 const rescue=k=>k===8||k===11;
 const obstacle=k=>k===9||k===10;
 function spawn(l,k,y){
  const [color,base,len,width,height]=types[k],v=base?base+rand(23):0;
  rows.push({l,k,x:center(l),y,passed:y>414,color,v,base:v,len,width,height,signal:0,think:time+1+Math.random()*2,stop:0})
 }
 spawn(0,4,65);spawn(2,1,155);
 function turn(dir){
  if(crash)return;
  // Reverse from the actual car position, dropping queued moves in the old direction.
  if((center(lane)-x)*dir<0){
   const pos=(x-center(0))/74;
   lane=dir<0?Math.floor(pos):Math.ceil(pos)
  }else lane=clamp(lane+dir,0,3)
 }
 function pedal(i,on){
  if(on&&!crash&&!held.has(i))highwayAudio.cue(i===1?'brake':'accel');
  if(on&&!crash)held.add(i);else held.delete(i);
  keys[i].setAttribute('aria-pressed',held.has(i))
 }
 function cancel(){pedal(1,false);pedal(2,false)}
 let hp=100,immune=0,heat=0,chase=0,escape=0,cool=0,draft=0,boostUntil=0;
 let incidentAt=5400,eventIndex=0,repairAt=0,kit=null,flash=0;
 function dispatch(second){
  const order=[lane,lane===3?2:lane+1,lane>0?lane-1:2,3,0];
  for(const l of order){
   if(rows.some(b=>Math.abs(b.l-l)<1&&b.y>585))continue;
   spawn(l,7,755);
   Object.assign(rows.at(-1),{v:Math.max(speed+175,455),pursuit:true,wing:second,think:time+.5});
   highwayAudio.cue('siren');say(second?'경찰 2대 협공!':'경찰 추격 · 거리를 벌려요');return
  }
 }
 function pursuit(dt,cruise){
  if(time<cool||travel<5000||rows.some(b=>b.pack))return;
  heat=clamp(heat+dt*(speed>cruise+32?15:speed>400?5:-1.5),0,100);
  if(!chase&&heat>=50){chase=1;escape=0;engaged=false;retry=time+1;dispatch(false)}
  if(!chase)return;
  const cops=rows.filter(b=>b.pursuit);
  if(chase===1&&heat>=85){chase=2;retry=time+1;dispatch(true)}
  if(cops.some(b=>b.y<675))engaged=true;
  const far=engaged&&cops.every(b=>b.y>675||b.y<120);
  escape=clamp(escape+(far?dt:-dt*.65),0,3);
  if(escape>=3){
   const reward=chase*60;bonus+=reward;heat=chase=escape=0;cool=time+5;
   for(const b of cops){b.pursuit=false;b.base=120}
   say('추격 탈출! +'+reward+'m');hub.buzz(22)
  }else if(cops.length<chase&&escape===0&&time>=retry){
   retry=time+1;dispatch(cops.length>0)
  }
 }
 let retry=0,engaged=false;
 function incident(){
  const l=(eventIndex%4===3?[0,3]:[lane,0,3,1,2]).find(n=>!rows.some(b=>Math.abs(b.l-n)<1&&b.y<0));
  if(l===undefined)return;
  const type=eventIndex++%4;
  spawn(l,[4,1,3,0][type],-470);
  const b=rows.at(-1);
  b.warn=['화물 낙하','급제동','사고 차량','갓길 합류'][type];
  b.think=time+5;b.trigger=time+.85;
  if(type===2)b.base=b.v=0;
  if(type===3){
   b.l=l<2?0:3;b.x=center(b.l)+(b.l?46:-46);
   b.signal=b.l?-1:1;b.change=time+1;
   b.l=b.l?4:-1
  }
  incidentAt=travel+2300+rand(900);
  say(b.warn+' 주의')
 }
 function slipstream(dt){
  const near=rows.some(b=>!obstacle(b.k)&&b.v>45&&Math.abs(x-b.x)<23&&
   414-b.y-b.len>34&&414-b.y-b.len<160);
  if(!near){if(draft>=.6)boostUntil=time+1;draft=0;return}
  const old=draft;draft+=dt;charge=Math.min(100,charge+dt*26);
  if(old<.6&&draft>=.6){say('슬립스트림 · 추월 준비!')}
 }
 function impact(b,dx){
  if(b.hit||immune>time)return;
  const front=b.y<414&&dx<b.width*.85;
  const hard=travel>=5000&&front&&speed-b.v>250&&b.k!==10;
  const damage=travel<5000?(front?28:12):hard?100:b.k===10?24:front?46:18;
  hp=Math.max(0,hp-damage);combo=0;b.hit=true;b.passed=true;
  highwayAudio.cue('crash');burst(x,414,gold);hub.buzz(42);
  if(!hp){crash=.001;cancel();burst(x,414,pink);return}
  speed=Math.max(95,speed*.65);immune=time+1.25;
  if(!repairAt)repairAt=travel+650;
  say('충돌 · 내구도 −'+damage)
 }
 let packAt=6400,specialAt=900,specialIndex=0;
 function pack(cruise){
  const side=lane<2?2:0;
  if(chase||rows.some(b=>rescue(b.k)||b.y>545&&Math.abs(b.l-side-.5)<1))return;
  for(let j=0;j<4;j++){
   spawn(j===3?side:side+.5,j===3?7:6,600+j*117);
   const b=rows.at(-1);
   b.pack=true;b.v=b.base=cruise+158;
   if(j!==3)b.color=['#ff5a8a','#6affe2','#ffc54a'][j]
  }
  packAt=travel+8500;rearAt=time+7;incidentAt=Math.max(incidentAt,travel+2100);
  highwayAudio.cue('siren');say('폭주족 추격 · 차선 유지')
 }
 // Reserve a path for the approaching emergency vehicle. Adjacent traffic
 // slows to open a space before the yielding driver starts to merge.
 function clearPath(){
  for(const b of rows){
   const lead=b.waitFor;
   if(lead&&(!rows.includes(lead)||b.y-lead.y>245||(!lead.signal&&Math.abs(lead.x-center(lead.l))<1)))b.waitFor=null;
   b.makeRoom=!!b.waitFor;b.reserved=false
  }
  for(const q of rows)if(rescue(q.k)){
   for(const b of rows){
    if(b===q||rescue(b.k)||obstacle(b.k)||b.pack||b.k===6||b.warn||b.l<0||b.l>3)continue;
    const d=q.y-b.y;
    if(d<0||d>810)continue;
    if(b.l>=0&&b.l<=3&&b.l+b.signal===q.l&&b.l!==q.l)b.signal=0;
    if(b.l!==q.l)continue;
    b.reserved=true;
    const dirs=b.signal?[b.signal]:b.l<2?[-1,1]:[1,-1];
    let choice=null;
    for(const dir of dirs){
     const dest=b.l+dir;
     if(dest<0||dest>3||Math.abs(x-center(dest))<50&&Math.abs(414-b.y)<230)continue;
     const near=rows.filter(o=>o!==b&&(o.l===dest||o.l+o.signal===dest)&&Math.abs(o.y-b.y)<245);
     if(near.some(o=>o.y<b.y-8||rescue(o.k)||o.pack||obstacle(o.k)))continue;
     if(!choice||near.length<choice.near.length)choice={dir,near}
    }
    if(choice){
     for(const o of choice.near){o.waitFor=b;o.makeRoom=true}
     if(!b.signal){b.signal=choice.dir;b.change=time+.38}
    }
   }
  }
 }
 function update(dt){
  if(crash){crash+=dt;if(crash>.86)end('차량과 충돌했어요 · 최고 '+high+'m');return}
  const [, ,accel,brake,steer]=garage[ride],wet=zone()===4||zone()===6;
  const turbo=held.has(2)&&charge>0&&!held.has(1);
  const cruise=Math.min(472,255+travel/78);
  slipstream(dt);pursuit(dt,cruise);
  const target=held.has(1)?104:cruise+(boostUntil>time&&!draft?80:0)+(held.has(2)?turbo?170:48:0);
  speed+=clamp(target-speed,-brake*dt*(wet?.82:1),accel*dt);
  if(turbo)charge=Math.max(0,charge-dt*23);
  const dy=speed*dt;travel+=dy;curve=42*Math.sin(travel/690);
  const shift=steer*dt*(wet?.88:1);
  x+=clamp(center(lane)-x,-shift,shift);
  if(travel>=packAt)pack(cruise);
  if(travel>=incidentAt&&!rows.some(b=>b.pack))incident();
  if(zone()===3&&Math.floor((travel-dy)/1900)%7===2)flash=time+.45;
  if(hp<100&&!kit&&travel>=repairAt){
   const l=[lane,0,3,1,2].find(n=>!rows.some(b=>b.l===n&&b.y<0));
   if(l!==undefined)kit={x:center(l),y:-270}
  }
  if(kit){
   kit.y+=dy;
   if(Math.abs(kit.y-414)<42&&Math.abs(kit.x-x)<35){
    highwayAudio.cue('repair');hp=Math.min(100,hp+35);kit=null;repairAt=travel+1800;say('차량 수리 · '+hp+'%')
   }else if(kit.y>552){kit=null;repairAt=travel+900}
  }
  if(travel>next){
   const n=1+(travel>5000&&Math.random()<Math.min(.65,(travel-5000)/5500)?1:0)+(travel>11500&&rand(5)===0?1:0);
   const start=rand(4);
   for(let i=0;i<n;i++){
    const l=(start+i)%4;
    if(rows.some(b=>b.l===l&&b.y<85))continue;
    if(i===0&&travel>=specialAt&&zone()!==5){
     const k=12+specialIndex++%5;spawn(l,k,-300);specialAt=travel+1350;
     rows.at(-1).tag=['차량 운반','견인차','유조차','청소차','특수 화물'][k-12];
     continue
    }
    spawn(l,zone()===5&&i===0?9:([0,1,3,4,5,1])[rand(6)],-300-i*30)
   }
   next=travel+Math.max(365,675-travel/36)
  }
  if(time>=rearAt){
   const l=(lane+1+rand(3))%4;
   if(!rows.some(b=>Math.abs(b.l-l)<1&&b.y>540)){
    const k=[6,8,2,11,7][serial++%5];spawn(k===6?Math.min(2,l)+.5:l,k,824);
    const b=rows.at(-1);b.v=b.base=Math.max(b.v,cruise+(k===8?235:k===11?210:125));
    if(rescue(k)){highwayAudio.cue('siren');say(k===8?'구급차 접근':'소방차 접근')}
    rearAt=time+(travel<5000?7:5)+rand(3)
   }else rearAt=time+1
  }
  const player={x,y:414,v:speed,len:35,l:lane,width:20};
  clearPath();
  const all=[player,...rows];
  for(const b of rows){
   if(obstacle(b.k)){b.y+=dy;continue}
   if(b.trigger&&time>b.trigger){
    b.trigger=0;
    if(b.k===4&&b.y<180){
     rows.push({x:b.x,l:b.l,k:10,y:b.y+78,v:0,len:14,width:16,passed:true,color:gold});
     b.warn=''
    }else if(b.k===1)b.stop=time+1.6
   }
   if(b.pursuit){
    b.base=cruise+(b.wing?65:55)+clamp((b.y-520)*.25,0,34);
    if(!engaged&&b.y>675)b.base=Math.max(b.base,speed+175);
   }
   let leader=null,gap=Infinity;
   for(const q of all){
    if(q===b||q.y>=b.y||Math.abs(q.x-b.x)>b.width+q.width+4)continue;
    const g=b.y-q.y-q.len-b.len;
    if(g<gap){gap=g;leader=q}
   }
   const safe=l=>l>=0&&l<=3&&!all.some(q=>q!==b&&(Math.abs(q.x-center(l))<51||q.l===l||q.l+q.signal===l)&&Math.abs(q.y-b.y)<q.len+b.len+83+Math.abs(q.v-b.v)*.42);
   if(b.signal&&time>=b.change){
    if(safe(b.l+b.signal)){b.l+=b.signal;if(b.warn==='갓길 합류')b.warn=''}
    else if(b.reserved){b.change=time+.1}
    else if(b.l<0||b.l>3){b.change=time+.3;b.y+=(speed-b.v)*dt;continue}
    if(b.change<=time)b.signal=0;
    b.think=time+(b.pursuit?.55:2)
   }
   if(!b.reserved&&!b.makeRoom&&!b.pack&&!rescue(b.k)&&b.k!==6&&!b.signal&&time>b.think&&Math.abs(b.x-center(b.l))<1){
    const yieldTo=rows.some(q=>rescue(q.k)&&q.y>b.y&&q.y-b.y<490&&q.l===b.l);
    if(b.pursuit){
     const dest=b.wing?(lane<2?lane+1:lane-1):lane;
     const dir=Math.sign(dest-b.l);
     b.signal=dir&&safe(b.l+dir)?dir:0;b.change=time+.36
    }else if(yieldTo||gap<175||travel>5000&&rand(6)===0){
     const dir=rand(2)?1:-1;
     b.signal=safe(b.l+dir)?dir:safe(b.l-dir)?-dir:0;
     b.change=time+.85
    }
    b.think=time+(b.pursuit?.45:1)
   }
   b.x+=clamp(center(b.l)-b.x,-dt*155,dt*155);
   let aim=b.makeRoom?10:b.stop>time?18:b.base;
   if(leader)aim=Math.min(aim,Math.max(0,leader.v+(gap-46)*2));
   b.braking=aim<b.v-8||time<b.stop;
   b.v+=clamp(aim-b.v,-dt*430,dt*(b.pursuit||rescue(b.k)?310:140));
   if(leader&&gap<22)b.v=Math.min(b.v,leader.v);
   const prev=b.y;b.y+=(speed-b.v)*dt;
   if(prev>414&&b.y<=414)b.passed=false;
   if(!b.pack&&!b.pursuit&&b.k===7&&prev>640&&b.y<=640){highwayAudio.cue('siren');say('경찰차 접근')}
  }
  for(const b of rows){
   const dx=Math.abs(b.x-x),span=b.len+32;
   if(Math.abs(b.y-414)<span&&dx<b.width+17){
    impact(b,dx);if(crash)return;continue
   }
   if(b.hit&&Math.abs(b.y-414)>span+40)b.hit=false;
   if(!b.pack&&!b.hit&&!b.passed&&b.y>414+span&&b.y<414+span+50&&b.k!==9){
    b.passed=true;
    if(dx<87){
     highwayAudio.cue('pass');combo=time-lastPass<3.5?Math.min(8,combo+1):1;lastPass=time;
     if(travel>=5000&&time>=cool)heat=Math.min(100,heat+17);bonus+=5*combo;charge=Math.min(100,charge+18);
     say('추월 ×'+combo+'  +'+5*combo+'m')
    }
   }
  }
  rows=rows.filter(b=>!(b.hit&&obstacle(b.k))&&b.y<980&&b.y>-1050);
  const before=score;add(Math.floor(travel/10)+bonus-score);
  for(const [name,goal] of garage)if(initial<goal&&before<goal&&score>=goal)say(name+' 해금!')
 }
 // Road coordinates stay in the same units as lane spacing and hit boxes.
 function point(u,v,h=0){
  const k=280/Math.max(48,694-v);
  return [180+curve*(1-k)**2+(u-180)*k,148+(266-h)*k]
 }
 function face(col,...pts){
  c.fillStyle=col;c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath();c.fill()
 }
 function strip(u,v,w,d,col,h=0){
  if(d>500){
   for(let a=v;a<v+d;){const step=Math.min(480,v+d-a,Math.max(36,(694-a)*.21));strip(u,a,w,step,col,h);a+=step}
   return
  }
  face(col,point(u,v,h),point(u+w,v,h),point(u+w,v+d,h),point(u,v+d,h))
 }
 function car(u,v,col,front,player=false,b=null){
  const lean=player?(69+74*lane-x)*.0017:0;
  const p=(a,d,h)=>point(u+a*(b?b.width/20:1)-d*lean,v+d*(b?b.len/35:1),h*(b?b.height:1));
  const panel=(color,...pts)=>face(color,...pts.map(q=>p(...q)));
  const glass=c.createLinearGradient(...p(0,-12,30),...p(0,22,19));
  glass.addColorStop(0,'#132447');glass.addColorStop(.6,'#436599');glass.addColorStop(1,'#101729');
  strip(u-23,v-30,49,72,'#01051db0');
  const neonCar=player&&festival.worn('car');
  if(neonCar){
   c.save();c.shadowBlur=16;c.shadowColor='#00ffe2';
   for(const s of [-1,1])strip(u+s*23-2,v-25,4,62,'#4affde');
   c.restore()
  }
  const light=front?'#e6ffff':'#ff304b';
  for(const s of [-1,1]){
   const a=s*14;
   panel(front?'#cbeeff33':'#ff244422',[a-4,34,0],[a+4,34,0],[a+8,87,0],[a-8,87,0]);
   panel('#060b17',[s*21,-25,0],[s*21,32,0],[s*21,32,13],[s*21,-25,13]);
   panel(col,[s*18,-34,14],[s*21,-23,4],[s*21,31,5],[s*20,32,17]);
   panel('#0c123b88',[s*18,-34,14],[s*21,-23,4],[s*21,31,5],[s*20,32,17])
  }
  panel(col,[-18,-35,15],[18,-35,15],[21,-18,17],[20,33,17],[-20,33,17],[-21,-18,17]);
  panel('#ffffff60',[-17,-34,16],[17,-34,16],[15,-30,17],[-15,-30,17]);
  const rear=front?19:25;
  panel(glass,[-17,-25,17],[-14,-12,30],[14,-12,30],[17,-25,17]);
  for(const s of [-1,1]){
   panel('#12213f',[17*s,-25,17],[14*s,-12,30],[14*s,7,30],[17*s,rear,17]);
   panel('#ffffff80',[19*s,-17,17],[20*s,28,17],[17*s,26,17]);
   panel(col,[17*s,-8,20],[24*s,-9,19],[24*s,-5,19],[17*s,-4,18])
  }
  panel(col,[-14,-12,30],[14,-12,30],[14,7,30],[-14,7,30]);
  panel('#ffffff55',[-14,-12,30],[14,-12,30],[12,-9,30],[-14,-8,30]);
  panel(glass,[-14,7,30],[14,7,30],[17,rear,17],[-17,rear,17]);
  panel('#baffff55',[-13,8,30],[-6,8,30],[-13,rear-1,18],[-16,rear-1,18]);
  panel(col,[-20,33,17],[20,33,17],[18,36,4],[-18,36,4]);
  panel('#070b3255',[-20,33,17],[20,33,17],[18,36,4],[-18,36,4]);
  panel('#0b1021',[-19,34,14],[19,34,14],[17,36,7],[-17,36,7]);
  if(player){
   for(const a of [-5,1])for(const [b,d,h] of [[-12,7,30],[25,33,17]])panel('#182447',[a,b,h],[a+4,b,h],[a+4,d,h],[a,d,h]);
   panel('#18203a',[-21,29,22],[21,29,22],[21,33,22],[-21,33,22])
  }
  for(const s of [-1,1]){
   panel(light,[18*s,34,14],[7*s,34,14],[10*s,35,10],[17*s,35,10]);
   const [a,b]=p(s*14,34,12);dot(a,b,6*280/(694-v),light+'40')
  }
  if(neonCar){
   for(const side of [-1,1]){
    const s=side;
    panel('#053642',[s*3,-11,31],[s*14,-10,31],[s*12,6,31],[s*3,2,31]);
    panel('#bafffa',[0,-2,31],[s*13,-10,31],[s*11,-5,31],[0,4,31]);
    panel('#133353',[s*16,8,26],[s*28,29,27],[s*18,28,27]);
    panel('#72ffe9',[s*16,8,27],[s*28,29,28],[s*25,29,28]);
    if(held.has(2)&&!held.has(1)){
     const [x0,y0]=p(s*12,35,5),len=24+13*Math.sin(time*46+s*2);
     c.save();c.shadowColor='#13ffdc';c.shadowBlur=13;
     face('#01bcff',[x0-6,y0],[x0+6,y0],[x0,y0+len]);
     face('#fff9c5',[x0-3,y0],[x0+3,y0],[x0,y0+len*.72]);c.restore()
    }
   }
   panel('#081a38',[-26,26,28],[26,26,28],[26,31,28],[-26,31,28]);
   panel('#78ffdb',[-26,31,28],[26,31,28],[26,32,28],[-26,32,28])
  }
  if(!front)panel(white,[-4,35,10],[4,35,10],[4,36,6],[-4,36,6])
 }
 function vehicle(b){
  const {x:u,y:v,k,color:col,len:l,width:w}=b;
  if(v>566||v+l>645||v<-860)return;
  const p=(a,t,h)=>point(u+a,v+t,h);
  function panel(color,...pts){face(color,...pts.map(q=>p(...q)))}
  if(k===10){
   panel('#bc632c',[-16,14,0],[16,14,0],[16,14,28],[-16,14,28]);
   strip(u-16,v-14,32,28,gold,28);strip(u-3,v-14,6,28,'#84401d',28);
   panel(gold,[-16,14,0],[-11,14,0],[16,14,28],[11,14,28]);return
  }
  if(k===9){
   panel('#ff6720',[-30,10,0],[30,10,0],[28,5,24],[-28,5,24]);
   for(let a=-27;a<20;a+=15)panel(white,[a,9,2],[a+7,9,2],[a+13,6,22],[a+6,6,22]);
   for(const s of [-1,1])dot(...p(s*23,5,28),3*280/Math.max(48,694-v),Math.sin(time*9)>0?gold:'#eb530d');
   return
  }
  if(k>=12){
   // Separate beds, equipment and cabs share the truck's perspective.
   const block=(a,d,r,h,col)=>{
    for(const s of [-1,1])panel(col,[s*r,a,2],[s*r,d,2],[s*r,d,h],[s*r,a,h]);
    strip(u-r,v+a,2*r,d-a,col,h);
    panel(col,[-r,d,2],[r,d,2],[r,d,h],[-r,d,h]);
    panel('#06112655',[-r,d,2],[r,d,2],[r,d,h],[-r,d,h])
   };
   strip(u-w-1,v-l,2*w+4,l*2+4,'#0007');
   block(-l,-l+28,w,39,col);strip(u-w+3,v-l+3,2*w-6,9,'#192e50',40);
   block(-l+28,l,w,10,'#5a6878');
   if(k===12||k===13){
    for(const s of [-1,1])strip(u+s*(w-2)-2,v-l+28,4,2*l-28,gold,13);
    for(const a of k===12?[-32,18]:[-12]){
     block(a,a+44,14,23,a<0?'#ff715b':'#61cff7');
     strip(u-12,v+a+7,24,28,'#193554',24);
     block(a+14,a+28,11,31,a<0?'#ff9a6f':'#8bdeff')
    }
    if(k===13){block(-l+30,-l+37,17,33,gold);strip(u-3,v-l+33,6,22,'#333845',32)}
   }else if(k===14){
    const tank=c.createLinearGradient(...p(-20,0,30),...p(20,0,30));
    ['#717e98','#faffff','#b6ccda','#667792'].forEach((v,i)=>tank.addColorStop(i/3,v));
    block(-l+29,l-4,20,39,tank);
    for(let j=-l+36;j<l-5;j+=32)strip(u-20,v+j,40,5,col,40);
    const [a,b]=p(0,l-4,26),z=280/Math.max(48,694-v-l+4);
    dot(a,b,19*z,'#67768e');dot(a,b,16*z,'#cadce7');dot(a,b,5*z,col)
   }else if(k===15){
    block(-l+30,l-7,18,32,col);
    for(const s of [-1,1]){
     const [a,b]=p(24*s,l-6,6),z=280/Math.max(48,694-v-l);
     dot(a,b,9*z,'#18212d');
     for(let j=0;j<6;j++)dot(a+6*z*Math.cos(time*8+j),b+5*z*Math.sin(time*8+j),2*z,gold)
    }
   }else{
    block(-l+36,l-8,w,34,'#df953a');
    for(let j=-l+43;j<l-9;j+=23)strip(u-w,v+j,2*w,6,'#3b2b31',35);
    for(let j=-w;j<w-5;j+=12)panel(gold,[j,l,3],[j+6,l,3],[j+11,l,13],[j+5,l,13])
   }
   for(const s of [-1,1])dot(...p(s*(w-5),l,8),3*280/(694-v),'#ff4a43')
  }else
  if(k===6){
   strip(u-7,v-l,14,2*l,'#04091f');
   strip(u-8,v-l,16,2*l,col,9);
   const z=280/(694-v);
   dot(...p(0,2,19),10*z,'#182035');dot(...p(0,0,31),8*z,col);
   dot(...p(0,l,9),4*z,pink)
  }else if(k===4||k===5||rescue(k)){
   const h=k===8?42:55;
   strip(u-w-2,v-l,2*w+6,2*l+4,'#0007');
   for(const s of [-1,1]){
    panel(col,[w*s,-l,6],[w*s,l,6],[w*s,l,h],[w*s,-l,h]);
    if(k===5)for(let i=-l+4;i<l-12;i+=15)panel('#203957',[w*s,i,26],[w*s,i+12,26],[w*s,i+12,h-5],[w*s,i,h-5])
   }
   strip(u-w,v-l,2*w,2*l,col,h);strip(u-w+3,v-l+5,2*w-6,2*l-10,'#ffffff5c',h);
   panel(col,[-w,l,4],[w,l,4],[w,l,h],[-w,l,h]);
   panel(k===5?'#142b48':'#38496288',[-w+3,l,16],[w-3,l,16],[w-3,l,h-4],[-w+3,l,h-4]);
   if(k===4)panel('#62627b',[-1,l,16],[1,l,16],[1,l,h],[-1,l,h]);
   if(k===11){
    strip(u-14,v-l+20,28,2*l-24,'#5c6473',h);
    for(const side of [-1,1])strip(u+side*10-1.5,v-l+20,3,2*l-24,white,h+1);
    for(let i=-l+24;i<l-4;i+=10)strip(u-10,v+i,20,3,'#dce7f4',h+2);
    for(const side of [-1,1])for(let i=0;i<2;i++){
     const z=18+13*i;
     panel(gold,[0,l,z],[18*side,l,z+8],[18*side,l,z+14],[0,l,z+6])
    }
   }
   if(k===8){strip(u-4,v-15,8,30,'#ff3149',h);strip(u-14,v-4,28,8,'#ff3149',h)}
   for(const s of [-1,1])dot(...p(16*s,l,10),3*280/(694-v),'#fd314b')
  }else car(u,v,col,false,false,b);
  const z=280/(694-v);
  if(b.tag&&v<335){
   const [a,t]=p(0,0,76);box(a-30,t-13,60,16,'#122134dd',5);label(b.tag,a,t,10,white)
  }
  if(b.warn&&v<390){
   const [a,t]=p(0,0,78);
   box(a-32,t-14,64,18,'#441e29ec',5);label(b.warn,a,t,11,gold);
   if(time%.4<.23)for(const side of [-1,1])dot(...p(side*(w-4),l,12),5*z,gold)
  }
  if(b.signal||b.braking)for(const s of [-1,1]){
   const flash=b.signal===s&&time%0.4<.24;
   if(flash||b.braking)dot(...p(s*(w-4),l,12),5*z,flash?'#ffdf35':'#ff172b')
  }
  if(k===7||rescue(k)){
   for(const s of [-1,1])strip(u+s*6-6,v-(rescue(k)?l-6:7),12,8,(time%0.36<.18)===(s>0)?'#ff2444':'#176cff',k===7?33:k===11?58:45)
  }
 }
 function mirror(){
  box(101,48,158,47,'#070e20',9);box(105,52,150,39,'#52607e',6);
  face('#242c46',[148,52],[212,52],[254,91],[106,91]);
  for(const j of [-1,0,1])face('#ffffff75',[180+j*16,52],[181+j*16,52],[181+j*37,91],[180+j*37,91]);
  for(const b of rows.filter(b=>b.y>457).sort((a,b)=>b.y-a.y)){
   const f=clamp(1-(b.y-457)/525,0,1),z=.35+.65*f;
   const u=180+(b.x-180)*(.22+.27*f),v=59+26*f;
   c.save();c.translate(u,v);c.scale(z,z);
   if(b.k===6){
    // Seen head-on, the two wheels line up beneath the rider.
    box(-2,0,4,8,'#080f1b',2);box(-8,-5,16,2,'#bacad4',1);
    box(-4,-8,8,12,b.color,3);dot(0,-11,5,b.color);
    box(-4,-13,8,4,'#11233e',2);dot(0,0,2.6,white)
   }else if(obstacle(b.k)){
    box(-9,-5,18,8,b.color);box(-8,-3,16,2,white)
   }else{
    const big=b.k>=12||rescue(b.k)||b.k===4||b.k===5;
    const w=big?13:10,h=big?16:10;
    box(-w,-h,2*w,h+5,b.color,3);
    box(2-w,2-h,2*w-4,h-4,'#142942',2);
    if(b.k===8){box(-1.5,-13,3,10,white);box(-5,-10,10,3,white)}
    if(b.k===11){box(-9,-19,18,3,'#ccd6e3');box(-7,-1,14,4,'#282f43');box(-6,0,12,1,gold)}
    for(const side of [-1,1]){
     dot(side*(w-3),1,2,white);
     if(b.k===7||rescue(b.k))dot(side*5,-h,3,(time%.3<.15)===(side>0)?'#ff3355':'#359bff')
    }
   }
   c.restore();
   if(b.v>speed+20&&b.y<745){
    const a=180+(b.x-180)*.49;
    label('▲',a,106,13,gold)
   }
  }
  box(9,51,86,41,'#07152ed9',8);label(Math.round(speed*.36)+' km/h',52,68,13,white);
  box(17,77,70,6,'#455572',3);box(17,77,charge*.7,6,mint,3);
  box(265,51,86,41,'#07152ed9',8);label(zones[zone()],308,68,12,white);
  label('차체 '+hp+'%',308,84,11,hp<50?pink:mint);
  box(9,96,86,22,'#07152ee6',6);label('니트로 '+Math.ceil(charge)+'%',52,111,11,mint);
  box(265,96,86,22,'#07152ee6',6);
  label(chase?'추격 '+chase+'대 · '+Math.ceil(3-escape)+'초':'수배 '+Math.floor(heat)+'%',308,111,11,chase?pink:gold);
  box(270,114,76*(chase?escape/3:heat/100),2,chase?mint:gold);
  if(draft||boostUntil>time){box(118,490,124,24,'#07152eee',10);label(draft?'니트로 충전':'추월 가속',180,507,13,mint)}
 }
 return {turn,pedal,cancel,
 tick(dt){
  for(let t=dt;t>0&&phase==='play';t-=.016)update(Math.min(.016,t));
  const gas=held.has(2),brake=held.has(1);
  highwayAudio.run(speed,gas,brake,gas&&!brake&&charge>0,zone()===4||zone()===6,crash)
 },
 draw(){
 const scene=zone(),rain=scene===4;
 const phaseOfDay=travel/13300*tau;
 const night=(1-Math.cos(phaseOfDay))*.5;
 const mist=scene===1||rain?Math.sin(Math.PI*(travel%1900)/1900):0;
 const neon=[mint,'#68cbff','#ffae63','#ec66ff','#90c4ff',gold,white][scene];
 const g=c.createLinearGradient(0,42,0,161);
 g.addColorStop(0,['#262159','#101932','#102040','#070927','#202f42','#293150','#5289b4'][scene]);g.addColorStop(.65,['#ca6297','#495e85','#734e96','#592897','#495e85','#ac7952','#b0d3e9'][scene]);g.addColorStop(1,rain?'#769ab2':'#ffb478');
 box(0,0,360,165,g);
 box(0,42,360,118,'rgba(6,12,46,'+night*.58+')');
 if(night>.6&&!rain&&scene!==2){
  dot(215,97,15,'#fff8dd');dot(221,93,14,'#171d43');
  for(let j=0;j<42;j++)dot(j*73%360,49+j*37%74,.9,white)
 }else if(!rain&&scene!==2){
  dot(180,95+night*44,39,'#ffcc7133');dot(180,95+night*44,30,'#ffe29a');
  for(let i=0;i<6;i++)box(148,93+night*44+i*5,64,1+i*.4,'#f47773')
 }
 if(scene===5){
  // Canyon mesas
  for(let layer=0;layer<2;layer++){
   c.fillStyle=layer?'#4a2824':'#7c4434';c.beginPath();c.moveTo(0,162);
   for(let i=0;i<=12;i++){
    const bx=i*34-12-((x-180)*.04*(layer+1))%34,mh=26+((i*37+layer*19)%38);
    c.lineTo(bx,162-mh);c.lineTo(bx+18,162-mh);c.lineTo(bx+26,162-mh*.55);
   }
   c.lineTo(360,162);c.closePath();c.fill()
  }
 }else if(scene===6){
  // Snow-capped alpine peaks
  for(let layer=0;layer<2;layer++){
   for(let i=-1;i<8;i++){
    const px=i*54-((x-180)*.035*(layer+1)),ph=42+((i*29+layer*17+90)%38);
    face(layer?'#3c577a':'#6989b0',[px,162],[px+30,162-ph],[px+60,162]);
    face(layer?'#dceeff':'#ffffff',[px+30,162-ph],[px+20,162-ph*.64],[px+30,162-ph*.7],[px+40,162-ph*.64]);
   }
  }
 }else if(scene!==2){
  for(let layer=0;layer<2;layer++)for(let i=0;i<28;i++){
   const a=i*14-13-layer*6-(x-180)*.04,h=(14+(i*37+i*i*11+layer*29)%74)*(.32+Math.abs(a-180)/215)*(1-layer*.28);
   box(a,160-h,15,h+1,layer?'#19203c':'#3e3363');
   if(i%4===0)box(a+7,151-h,1,10,'#201f42');
   for(let j=0;j<h-6;j+=7)if((i+j)%3)box(a+3,164-h+j,7,1.4,(i+j)%2?'#ffb68599':'#85d9ff88')
  }
 }
 if(scene===0){
  // Coastline palm silhouettes
  for(const sx of [26,64,302,334]){
   const px=sx-(x-180)*.06;
   c.strokeStyle='#15273e';c.lineWidth=3;c.beginPath();c.moveTo(px,162);c.quadraticCurveTo(px+(sx<180?-6:6),135,px,118);c.stroke();
   for(let a=0;a<5;a++){const ang=-2.6+a*.7;c.strokeStyle='#193548';c.lineWidth=2.5;c.beginPath();c.moveTo(px,118);c.quadraticCurveTo(px+Math.cos(ang)*12,112+Math.sin(ang)*6,px+Math.cos(ang)*22,126+Math.sin(ang)*10);c.stroke()}
  }
 }
 box(0,160,360,360,scene===0?'#28668a':scene===6?'#dfeef4':'#101a31');
 if(scene===0)for(let i=0;i<34;i++)box(i*83%360,161+(travel*.14+i*19)%285,30,2,'#ffffff33');
 if(scene===2){
  // Arched mountain tunnel with receding curved ribs and ceiling lights
  box(0,42,360,478,'#111322');
  const tGlow=c.createRadialGradient(180,152,14,180,152,170);
  tGlow.addColorStop(0,'#ffb66a44');tGlow.addColorStop(1,'#090b1800');
  box(0,42,360,260,tGlow);
  for(let i=8;i>=0;i--){
   const distZ=280+210*i-travel%210,k=280/distZ;
   const rw=196*k,ry=154;
   c.strokeStyle=i%2?'#2c334a':'#3b425b';c.lineWidth=Math.max(2,14*k);
   c.beginPath();c.ellipse(180,ry+24*k,rw,rw*.72,0,Math.PI,0);c.stroke();
   box(180-52*k,ry-rw*.68,104*k,Math.max(1.5,5*k),'#ffe5a8');
   c.save();c.globalAlpha=clamp(k*.35,0,.35);dot(180,ry-rw*.66,26*k,'#ffd880');c.restore();
  }
 }
 const road=c.createLinearGradient(0,152,0,520);
 road.addColorStop(0,'#876480');road.addColorStop(.22,'#374361');road.addColorStop(1,'#15182a');
 strip(28,-6000,304,6570,road);
 // Subtle asphalt grain bands
 for(let v=travel%48-2400;v<556;v+=48)if(v>-900)strip(30,v,300,24,'rgba(255,255,255,.018)');
 for(let i=0;i<4;i++)strip(45+74*i,-6000,48,6570,'#090f2933');
 if(rain||scene===6){
  // Wet/icy specular road sheen
  const sheen=c.createLinearGradient(100,160,260,520);
  sheen.addColorStop(0,'rgba(160,220,255,0)');sheen.addColorStop(.5,rain?'rgba(140,210,255,.11)':'rgba(235,248,255,.14)');sheen.addColorStop(1,'rgba(160,220,255,0)');
  strip(44,-400,272,960,sheen);
 }
 for(let v=travel%84-2700;v<556;v+=84){
  for(let i=1;i<4;i++)strip(30.5+74*i,v,3,42,'#deeaffbc');
 }
 for(const s of [-1,1]){
  const a=180+s*151;
  for(let v=-6000;v<565;){const d=Math.max(35,(694-v)*.2);face('#121b33',point(a,v),point(a,v+d),point(a,v+d,20),point(a,v,20));v+=d}
  strip(a-3,-6000,6,6565,neon,20);
  strip(a-2-s*8,-6000,4,6565,white);
  for(let v=travel%210-2730;v<555;v+=210){
   const [u,b]=point(a,v,20),[q,t]=point(a-s*24,v,121),k=280/Math.max(48,694-v);
   box(u-2*k,t,4*k,b-t,'#515976');box(Math.min(q,u),t,24*k,4*k,neon);
   dot(q,t,11*k,neon+'26');dot(q,t,3*k,white);
   strip(a-3,v,6,65,'#273052',20)
  }
 }
 if(scene===2||night>.55){
  box(0,160,360,360,'rgba(1,7,31,'+(scene===2?.34:night*.28)+')');
  const beam=c.createLinearGradient(0,225,0,375);
  beam.addColorStop(0,'#fffbc900');beam.addColorStop(1,'#fffbc967');
  for(const s of [-1,1])face(beam,point(x+s*15-6,380),point(x+s*15+6,380),point(x+s*30+62,-90),point(x+s*30-62,-90));
  if(scene===2)for(const s of [-1,1])for(let j=0;j<8;j++){
   const z=travel%170-780+j*170;strip(180+s*150-4,z,8,72,'#fff4bb',24)
  }
 }
 const haze=c.createLinearGradient(0,148,0,218);haze.addColorStop(0,rain?'#96b6dd99':'#ffb68188');haze.addColorStop(1,'#ffffff00');box(0,148,360,70,haze);
 if(kit&&kit.y<552){
  const [a,b]=point(kit.x,kit.y,16),z=clamp(280/Math.max(48,694-kit.y),.6,1.3);
  dot(a,b,18*z,'#00efadaa');dot(a,b,14*z,'#008869');
  box(a-9*z,b-2*z,18*z,4*z,white);box(a-2*z,b-9*z,4*z,18*z,white)
 }
 for(const row of [...rows,{y:414,player:true}].sort((a,b)=>a.y-b.y)){
  if(!row.player){vehicle(row);continue}
  const turbo=held.has(2)&&!held.has(1)&&charge>0;
  c.save();
  if(crash>0)c.translate((Math.random()-.5)*6,(Math.random()-.5)*4);
  else if(turbo)c.translate((Math.random()-.5)*1.4,(Math.random()-.5)*1.4);
  if(time>0&&speed>200){
   if(!this._trail)this._trail=[];
   this._trail.push({x,y:448,t:time,turbo});
   if(this._trail.length>14)this._trail.shift();
   for(let i=0;i<this._trail.length-1;i++){
    const a=this._trail[i],b=this._trail[i+1],al=(i+1)/this._trail.length*.45;
    for(const s of [-1,1]){
     const [ax,ay]=point(a.x+s*14,a.y+(this._trail.length-i)*4.5,9);
     const [bx,by]=point(b.x+s*14,b.y+(this._trail.length-i-1)*4.5,9);
     c.strokeStyle=a.turbo?'rgba(105,255,244,'+al.toFixed(2)+')':'rgba(255,48,74,'+al.toFixed(2)+')';
     c.lineWidth=2+(i/this._trail.length)*2.5;c.beginPath();c.moveTo(ax,ay);c.lineTo(bx,by);c.stroke();
    }
   }
  }
  c.translate(x,414);c.rotate(crash*5);c.translate(-x,-414);
  if(turbo){
   for(const s of [-1,1]){
    const fl=58+Math.sin(time*50+s)*14;
    const fg=c.createLinearGradient(0,450,0,450+fl);
    fg.addColorStop(0,'#e8ffff');fg.addColorStop(.35,'#5cffec');fg.addColorStop(1,'rgba(88,160,255,0)');
    strip(x+s*13-4,450,8,fl,fg);
   }
  }
  if(hp<=55)for(let i=0;i<6;i++){
   const f=(time*1.6+i/6)%1;dot(x+8*Math.sin(i*6+time)+f*15,371-f*55,4+9*f,'#39445999')
  }
  if(time<immune&&time%.16<.08)c.globalAlpha=.5;
  car(x,414,festival.worn('car')?'#27ffbe':garage[ride][5],false,true);
  if(held.has(1))for(const s of [-1,1]){
   const [bx,by]=point(x+s*14,448,12);
   const bg=c.createRadialGradient(bx,by,1,bx,by,16);
   bg.addColorStop(0,'#ffeff0');bg.addColorStop(.3,'#ff2636ee');bg.addColorStop(1,'#ff263600');
   dot(bx,by,16,bg);
  }
  c.restore()
 }
 if(held.has(2)&&!held.has(1)&&charge>0){
  c.save();
  for(let i=0;i<14;i++){
   const side=i%2?1:-1,phase=(time*6.5+i*.37)%1;
   const lx=180+side*(104+phase*95),ly=155+phase*355,len=20+phase*48;
   c.strokeStyle=i%3?'rgba(105,255,244,'+(.55*(1-phase)+.18).toFixed(2)+')':'rgba(255,112,218,'+(.45*(1-phase)+.15).toFixed(2)+')';
   c.lineWidth=1.5+phase*1.6;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+side*len*.26,ly+len);c.stroke();
  }
  c.restore();
 }
 if(rain&&travel%900<94){
  const a=travel%900;
  c.save();c.globalAlpha=(1-a/94)*.8;
  face(white,[273,98],[245,132],[257,131],[229,167],[266,126],[254,127]);
  box(0,45,360,260,'#cadbff38');c.restore()
 }
 if(time<flash){c.save();c.globalAlpha=(flash-time)*.6;box(0,42,360,478,white);c.restore()}
 mirror();
 if(scene===6)for(let i=0;i<85;i++){
  const z=.5+i%4*.26;
  dot((i*137+time*z*24)%360,45+(i*107+time*110*z)%477,z,'#ffffffbb')
 }
 if(mist>.1){
  const fog=c.createLinearGradient(0,95,0,320);
  fog.addColorStop(0,'rgba(215,237,255,0)');fog.addColorStop(.45,'rgba(215,237,255,'+mist*.48+')');fog.addColorStop(1,'#ddeeff00');
  box(0,95,360,225,fog)
 }
 if(rain){
  c.strokeStyle='rgba(195,232,255,.38)';c.lineWidth=1.2;c.beginPath();
  for(let i=0;i<78+mist*60;i++){
   const rx=(i*167-travel*.14)%360,ry=(travel*1.8+57*i)%520;
   const x0=(rx+360)%360;c.moveTo(x0,ry);c.lineTo(x0-6,ry+20);
  }
  c.stroke()
 }
 }}
}
function tower(){
 let perfect=0,pile=[{x:80,w:200}],x=0,v=102,w=200,falls=[],rings=[],pan=0;
 const tint=i=>{const h=(169+i*14)%360;return 'hsl('+h+',74%,64%)'};
 const tintDark=i=>{const h=(169+i*14)%360;return 'hsl('+h+',62%,38%)'};
 const tintTop=i=>{const h=(169+i*14)%360;return 'hsl('+h+',82%,80%)'};
 const lerp=(a,b,t)=>a+(b-a)*t;
 function mixHex(a,b,t){
  const ah=parseInt(a.slice(1),16),bh=parseInt(b.slice(1),16);
  const r=Math.round(lerp(ah>>16&255,bh>>16&255,t));
  const g=Math.round(lerp(ah>>8&255,bh>>8&255,t));
  const bl=Math.round(lerp(ah&255,bh&255,t));
  return 'rgb('+r+','+g+','+bl+')'
 }
 function slab(x,y,w,i,rot=0){
  c.save();
  if(rot){c.translate(x+w/2,y+10);c.rotate(rot);c.translate(-x-w/2,-y-10)}
  const d=7;
  // 2.5D extruded top face & right depth edge
  c.fillStyle=tintTop(i);c.beginPath();c.moveTo(x,y);c.lineTo(x+d,y-d*.62);c.lineTo(x+w+d,y-d*.62);c.lineTo(x+w,y);c.closePath();c.fill();
  c.fillStyle=tintDark(i);c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w+d,y-d*.62);c.lineTo(x+w+d,y+20-d*.62);c.lineTo(x+w,y+20);c.closePath();c.fill();
  // Front beveled face
  box(x,y,w,20,tint(i),2);
  box(x,y+14,w,6,'rgba(5,12,32,.26)',1);
  box(x,y,w,2.8,'rgba(255,255,255,.68)',1);
  if(w>16){
   for(let j=6;j<w-10;j+=13){
    const lit=(i*7+j)%5!==0;
    box(x+j,y+5,7,8,lit?(score>20?'#b8fbff':'#fff6ba'):'#173252aa',1)
   }
  }
  c.restore()
 }
 return {tick(dt){
  x+=v*dt;if(x<=0||x+w>=360){x=clamp(x,0,360-w);v*=-1}
  pan+=Math.min(1,dt*9)*(Math.max(0,score*21-208)-pan);
  for(const f of falls){f.x+=f.vx*dt;f.y+=f.v*dt;f.v+=920*dt;f.rot+=f.vr*dt}
  falls=falls.filter(f=>f.y<640);
  for(const r of rings){r.t-=dt;r.s+=dt*135}
  rings=rings.filter(r=>r.t>0);
 },
 down(){
  const top=pile.at(-1),delta=x-top.x,cut=Math.abs(delta);
  if(cut>=w)return end('블록이 빗나갔어요');
  let a=Math.max(top.x,x);
  const sy=407+pan-score*21;
  if(cut<=6){a=top.x;perfect++;
   if(perfect%3===0&&w<200){const grow=Math.min(12,200-w);w+=grow;a=clamp(a-grow/2,0,360-w);say(perfect+'연속 · 폭 회복')}
   else say('퍼펙트 ×'+perfect);
   rings.push({x:a+w/2,y:sy+10,w,s:0,t:.45});
   burst(a+w/2,sy,gold,14);kick(Math.min(5,1.5+perfect*.7));
  }else{
   perfect=0;
   const side=delta>0?1:-1;
   falls.push({x:delta>0?top.x+w:x,y:sy,w:cut,v:-40,vx:side*52,rot:0,vr:side*2.8,i:score});
   w-=cut;kick(2);
  }
  pile.push({x:a,w});add(1);hub.clack();fiveAudio.stack(perfect);
  v=(score%2?-1:1)*Math.min(315,102+score*5);x=v>0?0:360-w
 },
 draw(){
  // Smooth continuous sunset -> blue hour -> stratosphere -> aurora sky
  const k1=clamp(score/14,0,1),k2=clamp((score-14)/18,0,1);
  const topCol=score<14?mixHex('#503a83','#1b467e',k1):mixHex('#1b467e','#060921',k2);
  const botCol=score<14?mixHex('#ffaf87','#7ad0f5',k1):mixHex('#7ad0f5','#2d2163',k2);
  const g=c.createLinearGradient(0,0,0,520);g.addColorStop(0,topCol);g.addColorStop(1,botCol);box(0,0,360,520,g);
  const starAlpha=clamp((score-6)/14,0,1);
  if(starAlpha>0){c.save();c.globalAlpha=starAlpha;stars(pan*.16);c.restore()}
  if(score>18){
   const aa=clamp((score-18)/12,0,.55);
   c.save();c.globalAlpha=aa;
   for(let j=0;j<2;j++){
    const ag=c.createLinearGradient(0,65+j*32,360,155+j*32);
    ag.addColorStop(0,'#45ffd800');ag.addColorStop(.45,j?'#a268ff88':'#55ffcf88');ag.addColorStop(1,'#45ffd800');
    c.fillStyle=ag;c.beginPath();c.moveTo(0,110+j*30);
    for(let sx=0;sx<=360;sx+=20)c.lineTo(sx,105+j*30+Math.sin(sx*.022+time*1.3+j)*18);
    c.lineTo(360,155+j*30);c.lineTo(0,155+j*30);c.closePath();c.fill()
   }
   c.restore()
  }
  dot(276,118+pan*.05,48,'#ffebbb28');dot(276,118+pan*.05,34,'#fff0cc');
  if(score<26){
   c.save();c.globalAlpha=clamp(1-score/28,0,.6);
   for(let i=0;i<5;i++){
    const cx=((i*97+time*(6+i*2))%440)-40,cy=130+i*36+pan*.25;
    c.fillStyle='#ffffffbb';c.beginPath();c.ellipse(cx,cy,28+i*5,10,0,0,tau);c.ellipse(cx+16,cy-4,16,8,0,0,tau);c.fill()
   }
   c.restore()
  }
  for(let i=0;i<12;i++){let y=310+i*47%112+pan*.45;box(i*31,y,30,220,'#1b1f3b');for(let j=0;j<9;j++)box(i*31+6,y+9+15*j,8,5,'#ffd99d66')}
  for(let i=Math.max(0,score-19);i<pile.length;i++)slab(pile[i].x,428+pan-i*21,pile[i].w,i);
  for(const f of falls)slab(f.x,f.y,f.w,f.i,f.rot);
  for(const r of rings){
   c.save();c.globalAlpha=clamp(r.t/.45,0,1);c.strokeStyle=gold;c.lineWidth=3;
   c.beginPath();c.roundRect(r.x-r.w/2-r.s*.35,r.y-14-r.s*.12,r.w+r.s*.7,28+r.s*.24,6);c.stroke();c.restore()
  }
  let y=407+pan-score*21;
  box(pile.at(-1).x,y-64,w,64,'#ffffff1c');slab(x,y-64,w,score+1);
  label('▼',x+w/2,y-75,14,gold)
 }}
}
const orbitAssets=(()=>{
 let bg,planets=[],loaded=false;
 function init(){
  if(loaded)return;loaded=true;
  bg=new Image();bg.src='pl-bg.webp';
  for(let i=0;i<11;i++){const im=new Image();im.src='pl-'+i+'.webp';planets.push(im)}
 }
 return {init,get bg(){return bg},get planets(){return planets}}
})();
function orbit(){
 orbitAssets.init();
 const canvas=c.canvas;
 // 11 distinct ringed planet archetypes (varied sizes 18..39, multi-band tilted Saturn rings, mass, moons)
 const PLANETS=[
  {r:18,col:'#c6dcff',tilt:-.36,sq:.29,mass:.88,moons:0,style:'dust',bands:[[1.74,4.8,'#a6c0f055'],[1.52,2.5,'#e8f2ffaa']]},
  {r:21,col:'#d9cbb8',tilt:.28,sq:.26,mass:.91,moons:0,style:'double',bands:[[1.82,4.5,'#e3d3be66'],[1.46,3.1,'#fff3e2aa']]},
  {r:24,col:'#a9a4b8',tilt:-.52,sq:.32,mass:.95,moons:1,style:'multi',bands:[[1.88,6.2,'#c7bed855'],[1.62,2.4,'#fff4eb99'],[1.40,4,'#8d84a6aa']]},
  {r:26,col:'#ff8a6b',tilt:.34,sq:.28,mass:.98,moons:1,style:'dust',bands:[[1.90,6.8,'#ff7a5255'],[1.64,3,'#ffd0b0cc'],[1.42,2.2,'#ff9666aa']]},
  {r:28,col:'#d8c29d',tilt:-.24,sq:.25,mass:1.0,moons:0,style:'double',bands:[[1.96,7.2,'#e8d4ad66'],[1.58,3.5,'#fff4d6cc'],[1.36,2,'#c7aa7eaa']]},
  {r:30,col:'#6ee2ff',tilt:-.41,sq:.30,mass:1.04,moons:1,style:'multi',bands:[[1.94,6,'#62d8ff55'],[1.66,2.8,'#dcf9ffcc'],[1.42,4.4,'#48a8e0aa']]},
  {r:33,col:'#7ca8ff',tilt:.46,sq:.27,mass:1.08,moons:2,style:'double',bands:[[2.00,7.4,'#6f9bff55'],[1.70,2.5,'#b8ecffdd'],[1.45,4.2,'#5074d8aa']]},
  {r:32,col:'#84ffe8',tilt:.62,sq:.24,mass:1.06,moons:1,style:'multi',bands:[[2.08,8.2,'#7ef5e255'],[1.78,2.8,'#e8ffffdd'],[1.50,4.6,'#4cd0c4aa'],[1.32,2,'#b8fff499']]},
  {r:35,col:'#ffe19c',tilt:-.44,sq:.28,mass:1.12,moons:2,style:'multi',bands:[[2.14,9.2,'#ffd88a66'],[1.82,2.2,'#00000000'],[1.68,5.4,'#fff0c2dd'],[1.38,3.5,'#e0a858bb']]},
  {r:37,col:'#ffbe7a',tilt:-.18,sq:.24,mass:1.15,moons:2,style:'multi',bands:[[2.04,7.8,'#ffaa5c55'],[1.74,3.3,'#ffe7b8cc'],[1.46,5,'#d97e48aa']]},
  {r:39,col:'#ffe96a',tilt:.22,sq:.31,mass:1.18,moons:2,style:'dust',bands:[[2.10,8.8,'#ffae3355'],[1.76,3.9,'#fff4a3ee'],[1.44,3,'#ff7f24bb']]}
 ];
 const pSpec=i=>PLANETS[((i%11)+11)%11];
 let H=680,VH=1140,zm=H/VH,VW=360/zm;
 function syncSize(){
  if(canvas.clientWidth&&canvas.clientHeight){
   H=Math.max(430,Math.round(360*canvas.clientHeight/canvas.clientWidth));
  }
  const tw=Math.round(360*dpr),th=Math.round(H*dpr);
  if(canvas.width!==tw||canvas.height!==th){
   canvas.width=tw;canvas.height=th;c.setTransform(dpr,0,0,dpr,0,0);
  }
  VH=Math.max(1140,H*1.58);zm=H/VH;VW=360/zm;
 }
 syncSize();
 const anchorSY=()=>H-114;
 const toScreen=(wx,wy)=>[180+wx*zm,anchorSY()+(wy-camY)*zm];
 function fxBurst(wx,wy,col,n=12){const [sx,sy]=toScreen(wx,wy);burst(sx,sy,col,n)}

 let wTime=0,stepGen=0,lastLane=1,emptyHoles=0;
 const nodes=[],holes=[],rings=[],popups=[],trail=[];
 function makeNode(prev){
  const n=stepGen++;
  const idx=prev?(prev.idx+1+rand(10))%11:rand(11);
  const spec=pSpec(idx);
  let ax=0,y=0,lane=1;
  if(!prev){
   ax=-48+rand(97);y=0;lane=ax<-25?0:ax>25?2:1;
  }else{
   const dy=246+(n%3)*12;
   y=prev.y-dy;
   const choices=[0,1,2].filter(l=>l!==lastLane);
   lane=choices[rand(choices.length)];
   const ranges=[[-176,-86],[-48,48],[86,176]][lane];
   ax=ranges[0]+rand(ranges[1]-ranges[0]+1);
   if(Math.abs(ax-prev.ax)<82)ax=clamp(prev.ax+(ax>=prev.ax?96:-96),-182,182);
  }
  lastLane=lane;
  const amp=n<5?0:Math.min(54,20+n*1.1);
  ax=clamp(ax,-186+amp,186-amp);
  const rim=Math.max(spec.r+19,Math.min(78,Math.round(54+spec.r*.56-Math.min(15,n*.35))));
  const shSpan=n<8?0:Math.min(.98,.48+.028*(n-8));
  const nd={n,idx,pr:spec.r,ax,y,amp,spd:1.05+Math.min(.9,n*.035),phase:n*1.7+rand(6),rim,shSpan,shSpd:(n%2?1:-1)*(1.65+Math.min(.7,n*.02))};
  nodes.push(nd);
  // Leave five practice jumps and at least one clear gap between hazards.
  const wantHole=n===6||(n>6&&emptyHoles>=(n<13?2:1)&&(emptyHoles>=3||rand(3)<(n<13?1:2)));
  if(prev&&wantHole){
   emptyHoles=0;
   const mid=(prev.ax+ax)/2,side=Math.abs(mid)<22?(rand(2)?1:-1):mid>0?-1:1;
   const difficulty=clamp((n-6)/18,0,1),sway=10*difficulty;
   // Reserve perpendicular clearance even at the extremes of both planets' motion.
   const drift=prev.amp+amp,slope=(Math.abs(ax-prev.ax)+drift)/(prev.y-y);
   const offset=drift/2+sway+(103-50*difficulty)*Math.hypot(1,slope);
   const hx=clamp(mid+side*offset,-185,185);
   holes.push({
    n,x:hx,y:(prev.y+y)/2,sway,spd:.85+Math.min(.65,n*.02),phase:n*2.1,
    spin:side,coreR:21,pullR:135+63*difficulty,mass:1350000+2000000*difficulty
   });
  }else if(n>=6)emptyHoles++;
  return nd;
 }
 for(let i=0;i<6;i++)makeNode(nodes.at(-1));

 const nodeX=(nd,t)=>nd.ax+nd.amp*Math.sin(t*nd.spd+nd.phase);
 const holeX=(bh,t)=>bh.x+bh.sway*Math.sin(t*bh.spd+bh.phase);
 const shieldAng=(nd,t)=>t*nd.shSpd+nd.phase;
 const curOrbitR=()=>Math.max(54,Math.min(72,nodes[0].pr+32));
 const orbitSpeed=()=>Math.min(3.85,1.62+.11*score)*(score<3?1:1+.32*Math.sin(wTime*2.8+score));
 function blocked(nd,p,t){
  if(!nd.shSpan)return false;
  const d=Math.atan2(p.y-nd.y,p.x-nodeX(nd,t))-shieldAng(nd,t);
  return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))<nd.shSpan
 }

 let camY=nodes[0].y,a=1.8,r=curOrbitR(),vr=0,omega=1.6,flight=null,popT=0;
 function ship(){
  const cx=nodeX(nodes[0],wTime),cy=nodes[0].y;
  const x=Math.cos(a),y=Math.sin(a),v=r*omega+Math.sign(omega)*252;
  return {x:cx+r*x,y:cy+r*y,v:vr*x-v*y,u:vr*y+v*x,boosted:false,boostT:0,slingshot:false,nearHole:null}
 }

 // Shared deterministic physics for BOTH live trajectory preview and actual flight!
 function advance(p,dt,t){
  if(p.boostT>0)p.boostT=Math.max(0,p.boostT-dt);
  p.nearHole=null;
  // 1. Black Hole strong corridor gravity + rotational slingshot assist + event horizon
  for(const bh of holes){
   if(Math.abs(bh.y-p.y)>bh.pullR+24)continue;
   const hx=holeX(bh,t),dx=hx-p.x,dy=bh.y-p.y,d2=dx*dx+dy*dy,d=Math.sqrt(d2)||1;
   if(d<=bh.coreR)return {dead:'hole',bh,x:hx,y:bh.y};
   if(d<bh.pullR){
    const env=1-Math.pow(d/bh.pullR,2.5);
    const f=dt*bh.mass*env/Math.pow(d2+900,1.40);
    p.v+=dx*f;p.u+=dy*f;
    if(d<118){
     // Swirling frame-dragging slingshot whip in vortex spin direction
     const tx=-dy/d*bh.spin,ty=dx/d*bh.spin,swirl=(1-d/118)*210*dt;
     p.v+=tx*swirl;p.u+=ty*swirl;
     const sp=Math.hypot(p.v,p.u)||1;
     p.v+=p.v/sp*78*(1-d/118)*dt;p.u+=p.u/sp*78*(1-d/118)*dt;
     if(d<98)p.slingshot=true;
    }
    p.nearHole={x:hx,y:bh.y,str:env};
   }
  }
  // 2. Home planet + upcoming target planets gravity
  const home=nodes[0],hdx=nodeX(home,t)-p.x,hdy=home.y-p.y,hd2=hdx*hdx+hdy*hdy;
  if(hd2<64000){
   const hf=dt*360000*pSpec(home.idx).mass/Math.pow(hd2+1500,1.5);
   p.v+=hdx*hf;p.u+=hdy*hf;
  }
  const maxK=Math.min(4,nodes.length-1);
  for(let k=1;k<=maxK;k++){
   const nd=nodes[k],tx=nodeX(nd,t),dx=tx-p.x,dy=nd.y-p.y,d2=dx*dx+dy*dy;
   if(d2<115000){
    const env=1-d2/115000;
    const pf=dt*1720000*pSpec(nd.idx).mass*(.35+.65*env)/Math.pow(d2+1550,1.5);
    p.v+=dx*pf;p.u+=dy*pf;
   }
  }
  p.x+=dt*p.v;p.y+=dt*p.u;
  // 3. Check capture on ANY ahead planet (1st, 2nd, 3rd, or 4th!)
  for(let k=1;k<=maxK;k++){
   const nd=nodes[k],tx=nodeX(nd,t),dist=Math.hypot(p.x-tx,p.y-nd.y);
   // Mid-flight Hyper Boost lets you punch past outer grazing of Planet 1 to snipe back planets!
   const capR=(p.boostT>0&&k===1)?nd.pr+11:nd.rim;
   if(dist<=capR){
    if(blocked(nd,p,t))return {dead:'shield',k,x:p.x,y:p.y};
    return {hit:k,x:tx,y:nd.y};
   }
  }
  return null;
 }

 function triggerBoost(){
  if(!flight||flight.boosted)return;
  flight.boosted=true;flight.boostT=.44;
  const sp=Math.hypot(flight.v,flight.u)||1;
  flight.v+=flight.v/sp*168;flight.u+=flight.u/sp*168;
  rings.push({x:flight.x,y:flight.y,r:10,vr:210,t:.4,max:.4,col:'#7ef8ff'});
  fxBurst(flight.x,flight.y,mint,12);
  fiveAudio.power();hub.buzz(15);kick(2.5);
 }

 function step(dt){
  wTime+=dt;
  if(popT>0)popT=Math.max(0,popT-dt*2.4);
  const camTarget=flight?Math.min(nodes[0].y,flight.y+330):nodes[0].y;
  camY+=(camTarget-camY)*Math.min(1,dt*(flight?5.5:7.5));
  for(const rg of rings){rg.t-=dt;rg.r+=dt*(rg.vr||165)}
  while(rings.length&&rings[0].t<=0)rings.shift();
  for(const pp of popups){pp.t-=dt;pp.y-=dt*34}
  while(popups.length&&popups[0].t<=0)popups.shift();

  if(!flight){
   const targetR=curOrbitR();
   vr+=((targetR-r)*68-vr*13)*dt;r+=vr*dt;
   omega+=(Math.sign(omega)*orbitSpeed()-omega)*dt*3;a+=omega*dt;
   return;
  }
  const p=flight;
  const res=advance(p,dt,wTime);
  if(res?.dead==='hole'){
   fxBurst(res.x,res.y,'#d48eff',20);fxBurst(p.x,p.y,pink,12);
   fiveAudio.bomb();kick(8);end('블랙홀에 빨려 들어갔어요');return;
  }
  if(res?.dead==='shield'){
   fxBurst(p.x,p.y,'#ff4d72',16);
   fiveAudio.clang();kick(6);end('붉은 방어막에 부딪혔어요');return;
  }
  if(res?.hit){
   const k=res.hit,landed=nodes[k];
   const x=p.x-res.x,y=p.y-res.y,dist=Math.max(12,Math.hypot(x,y));
   a=Math.atan2(y,x);r=dist;
   vr=(p.v*x+p.u*y)/dist*.30;
   const spin=(x*p.u-y*p.v)/(dist*dist);
   omega=(spin<0?-1:1)*clamp(Math.abs(spin),1.7,4.5);
   const wasSling=p.slingshot;
   flight=null;popT=1;
   // Advance galaxy chain past all skipped planets!
   nodes.splice(0,k);
   while(nodes.length<6)makeNode(nodes.at(-1));
   while(holes.length&&holes[0].y>nodes[0].y+220)holes.shift();
   const basePts=[0,1,3,5,8][k]||(k*2);
   const totalPts=basePts+(wasSling?1:0);
   add(totalPts);
   const pCol=pSpec(landed.idx).col;
   rings.push({x:res.x,y:res.y,r:landed.pr*.65,vr:185+k*35,t:.58,max:.58,col:pCol});
   if(k>=2||wasSling)rings.push({x:res.x,y:res.y,r:landed.pr*.35,vr:260,t:.48,max:.48,col:gold});
   fxBurst(p.x,p.y,pCol,12+k*4);fxBurst(p.x,p.y,gold,6+k*4);
   hub.buzz(k>=2?24:12);fiveAudio.capture();
   if(k>=2||wasSling)fiveAudio.lv();
   kick(2.5+k*1.1);
   if(k>=2||wasSling){
    const tag=k>=3?k+'단 초장거리! +'+totalPts:k===2?'2단 직행! +'+totalPts:'중력 슬링샷! +'+totalPts;
    const sub=wasSling&&k>=2?' (슬링샷 +1)':'';
    say(tag+sub);
    popups.push({x:res.x,y:res.y-landed.pr-24,txt:'+'+totalPts+(wasSling?' ★슬링샷':''),col:k>=3?'#9efcff':gold,t:1.05,max:1.05});
   }else{
    popups.push({x:res.x,y:res.y-landed.pr-18,txt:'+1',col:mint,t:.65,max:.65});
   }
   return;
  }
  const halfW=VW*.5+65,topLim=nodes[Math.min(4,nodes.length-1)].y-190,botLim=nodes[0].y+210;
  if(Math.abs(p.x)>halfW||p.y<topLim||p.y>botLim)end('궤도를 벗어났어요');
 }

 function drawRingHalf(spec,pr,idx,isFront){
  const wobble=Math.sin(time*.55+idx*1.7)*.035;
  const start=isFront?0:Math.PI,end=isFront?Math.PI:tau;
  c.save();
  c.rotate(spec.tilt+wobble);
  c.globalAlpha=isFront?.95:.56;
  const outerR=pr*spec.bands[0][0],outerRy=outerR*spec.sq;
  c.strokeStyle=spec.col+'2a';c.lineWidth=spec.bands[0][1]+6;
  c.beginPath();c.ellipse(0,0,outerR,outerRy,0,start,end);c.stroke();
  for(let k=0;k<spec.bands.length;k++){
   const [mul,lw,col]=spec.bands[k];
   if(col==='#00000000')continue;
   const rx=pr*mul,ry=rx*spec.sq;
   c.strokeStyle=col;c.lineWidth=lw;
   c.beginPath();c.ellipse(0,0,rx,ry,0,start,end);c.stroke();
  }
  const dustN=spec.style==='dust'?8:5;
  for(let m=0;m<dustN;m++){
   const ang=time*(.55+idx*.03)*(idx%2?-1:1)+m*tau/dustN;
   const s=Math.sin(ang);
   if((isFront&&s>=0)||(!isFront&&s<0)){
    const rr=pr*(spec.bands[0][0]-.08*(m%2));
    dot(Math.cos(ang)*rr,s*rr*spec.sq,isFront?1.9:1.3,m%2?white:spec.col);
   }
  }
  c.restore();
 }

 function drawPlanetNode(nd,stepIdx,locked){
  const x=nodeX(nd,wTime),y=nd.y,idx=nd.idx,spec=pSpec(idx);
  const isHome=stepIdx===0;
  const size=isHome?curOrbitR():nd.rim;
  const pulse=!isHome?1+Math.sin(time*3.2+stepIdx)*.03:(popT>0?1+Math.sin(popT*Math.PI)*.14:1);
  const pr=spec.r*pulse;
  const tierCol=isHome?'#78d5ff':stepIdx===1?gold:stepIdx===2?'#6ef7ff':'#e09eff';
  c.save();c.translate(x,y);
  // Atmosphere glow
  const atm=c.createRadialGradient(0,0,pr*.68,0,0,pr+24);
  atm.addColorStop(0,spec.col+'58');atm.addColorStop(.55,tierCol+'26');atm.addColorStop(1,tierCol+'00');
  dot(0,0,pr+24,atm);
  // Capture/orbit ring (brighter + pulsing reticle when trajectory locks onto this planet!)
  dot(0,0,size,tierCol+(locked?'22':'0e'));
  c.strokeStyle=locked?mint:tierCol+(isHome?'88':'b5');
  c.lineWidth=locked?2.8:(isHome?1.4:1.7);
  c.setLineDash(locked?[8,4]:[5,6]);
  c.beginPath();c.arc(0,0,size,0,tau);c.stroke();c.setLineDash([]);
  if(locked){
   c.strokeStyle=mint+'66';c.lineWidth=1.4;
   c.beginPath();c.arc(0,0,size+7+Math.sin(time*9)*2.5,0,tau);c.stroke();
  }
  for(let j=0;j<3;j++)dot(size*Math.cos(time*.46+j*tau/3+stepIdx),size*Math.sin(time*.46+j*tau/3+stepIdx),!isHome?2.4:1.9,locked?mint:tierCol);
  // Back Saturn ring & back moons
  drawRingHalf(spec,pr,idx,false);
  for(let m=0;m<spec.moons;m++){
   const ma=time*(.85+m*.38)+m*2.4+idx,mr=size+(m?8:4),mx=Math.cos(ma)*mr,my=Math.sin(ma)*mr*.48;
   if(Math.sin(ma)<0){dot(mx,my,2.6+m*.7,'#e9f1ffcc');dot(mx-1,my-1,1.1,white)}
  }
  // Textured 3D planet sphere
  const img=orbitAssets.planets[idx%11];
  if(img&&img.complete&&img.naturalWidth){
   c.save();c.beginPath();c.arc(0,0,pr,0,tau);c.clip();
   const s=pr*2.2;c.rotate(time*.08*(idx%2?-1:1));c.drawImage(img,-s/2,-s/2,s,s);c.restore();
   c.save();c.beginPath();c.arc(0,0,pr,0,tau);c.clip();
   const rimG=c.createRadialGradient(-pr*.38,-pr*.4,2,0,0,pr*1.04);
   rimG.addColorStop(0,'#ffffff30');rimG.addColorStop(.66,'#0000');rimG.addColorStop(1,'#09041fcc');
   dot(0,0,pr,rimG);c.restore();
  }else{
   const g=c.createRadialGradient(-pr*.35,-pr*.4,1,0,0,pr);
   g.addColorStop(0,white);g.addColorStop(.4,spec.col);g.addColorStop(1,'#24163e');
   dot(0,0,pr,g);
  }
  c.strokeStyle=spec.col+'cc';c.lineWidth=1.2;c.beginPath();c.arc(0,0,pr,0,tau);c.stroke();
  // Front Saturn ring & front moons
  drawRingHalf(spec,pr,idx,true);
  for(let m=0;m<spec.moons;m++){
   const ma=time*(.85+m*.38)+m*2.4+idx,mr=size+(m?8:4),mx=Math.cos(ma)*mr,my=Math.sin(ma)*mr*.48;
   if(Math.sin(ma)>=0){dot(mx,my,3.0+m*.8,'#fff4e0ee');dot(mx-1,my-1,1.3,white)}
  }
  // Rotating red shield on guarded planets
  if(!isHome&&nd.shSpan){
   const sa=shieldAng(nd,wTime);
   c.save();c.strokeStyle='#ff3d63';c.lineWidth=8.5;c.lineCap='round';c.shadowColor='#ff4d72';c.shadowBlur=12;
   c.beginPath();c.arc(0,0,size,sa-nd.shSpan,sa+nd.shSpan);c.stroke();
   c.strokeStyle='#ffe2ea';c.lineWidth=2.4;
   c.beginPath();c.arc(0,0,size,sa-nd.shSpan,sa+nd.shSpan);c.stroke();c.restore();
  }
  // Multi-planet direct jump reward badge on 2nd / 3rd / 4th ahead planets!
  if(stepIdx>=2&&stepIdx<=4){
   const pts=[0,1,3,5,8][stepIdx],by=-size-14;
   box(-31,by-11,62,20,'#0b1330dd',10);
   c.strokeStyle=(locked?mint:tierCol)+'aa';c.lineWidth=1.2;c.beginPath();c.roundRect(-31,by-11,62,20,10);c.stroke();
   label((stepIdx>=3?'★★ +':'★ +')+pts,0,by+3,12.5,locked?mint:tierCol);
  }
  c.restore();
 }

 function drawBlackHole(bh){
  const x=holeX(bh,wTime),y=bh.y;
  c.save();c.translate(x,y);
  // Outer gravitational pull field boundary so players see its real pull reach!
  const fg=c.createRadialGradient(0,0,bh.coreR,0,0,bh.pullR);
  fg.addColorStop(0,'#9d4eff38');fg.addColorStop(.45,'#5e2ca81c');fg.addColorStop(1,'#5e2ca800');
  dot(0,0,bh.pullR,fg);
  c.save();c.rotate(time*.22*bh.spin);
  c.strokeStyle='#b98eff38';c.lineWidth=1.3;c.setLineDash([7,9]);
  c.beginPath();c.arc(0,0,bh.pullR*.86,0,tau);c.stroke();c.setLineDash([]);c.restore();
  // Inward-spiraling gravity dust motes
  for(let i=0;i<7;i++){
   const ph=((time*.48+i/7)%1),rad=bh.pullR*.82*(1-ph)+bh.coreR*ph;
   const ang=i*tau/7+ph*3.4*bh.spin+time*.7*bh.spin;
   c.globalAlpha=(1-ph)*.75;
   dot(Math.cos(ang)*rad,Math.sin(ang)*rad,1.4+(1-ph)*1.5,i%2?'#dfafff':'#7ef4ff');
  }
  c.globalAlpha=1;
  // Swirling accretion disk + vortex arms showing slingshot spin direction
  const ag=c.createRadialGradient(0,0,bh.coreR*.7,0,0,58);
  ag.addColorStop(0,'#04010d');ag.addColorStop(.38,'#ff8a5c99');ag.addColorStop(.68,'#a355ff66');ag.addColorStop(1,'#a355ff00');
  dot(0,0,58,ag);
  c.save();c.rotate(-.32*bh.spin);
  c.strokeStyle='#ffb978aa';c.lineWidth=4.2;c.beginPath();c.ellipse(0,0,46,15,0,0,tau);c.stroke();
  c.strokeStyle='#fff0c8dd';c.lineWidth=1.8;c.beginPath();c.ellipse(0,0,34,11,0,0,tau);c.stroke();
  c.restore();
  for(let j=0;j<3;j++){
   c.save();c.rotate(time*2.8*bh.spin+j*tau/3);
   c.strokeStyle=j===0?'#ffe09ecc':j===1?'#df9bffbb':'#7ef4ffbb';c.lineWidth=2.2;
   c.beginPath();c.arc(0,0,25+j*6,0,1.75);c.stroke();c.restore();
  }
  // Event horizon singularity + photon ring
  dot(0,0,bh.coreR+2.5,'#ffcf86');
  dot(0,0,bh.coreR,'#04010c');
  c.strokeStyle='#e5b8ff';c.lineWidth=1.6;c.beginPath();c.arc(0,0,bh.coreR,0,tau);c.stroke();
  label('블랙홀',0,52,12,'#eec8ff');
  c.restore();
 }

 return {
  down(){
   if(!flight){
    if(Math.abs(nodes[0].y-camY)>135)return;
    flight=ship();trail.length=0;hub.clack();fiveAudio.launch();
   }else{
    triggerBoost();
   }
  },
  tick(dt){
   for(let d=dt;d>0&&phase==='play';d-=1/180)step(Math.min(d,1/180));
   const p=flight||ship();
   trail.push({x:p.x,y:p.y,hot:!!(flight&&(flight.boostT>0||flight.slingshot))});
   if(trail.length>46)trail.shift();
  },
  draw(){
   syncSize();
   // Fullscreen deep-space backdrop in 360xH screen coordinates
   const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#06081d');g.addColorStop(.55,'#141238');g.addColorStop(1,'#241347');
   box(0,0,360,H,g);
   const bg=orbitAssets.bg;
   if(bg&&bg.complete&&bg.naturalWidth){
    c.save();c.globalAlpha=.68;
    const sW=bg.naturalWidth,sH=bg.naturalHeight,dh=360*sH/sW;
    const sy=-camY*zm*.55;
    const firstIdx=Math.floor(-sy/dh)-1;
    for(let idx=firstIdx;idx*dh+sy<H+dh;idx++){
     const yy=idx*dh+sy;
     if(Math.abs(idx)%2===1){c.save();c.translate(0,yy+dh);c.scale(1,-1);c.drawImage(bg,0,0,360,dh);c.restore()}
     else c.drawImage(bg,0,yy,360,dh);
    }
    c.restore();box(0,0,360,H,'#060a1f4a');
   }
   // Crisp multi-layer parallax starfield across full H
   for(let i=1;i<128;i++){
    const depth=(i%3)+1,sx=(i*173)%360;
    const sy=(((i*i*53+time*(4+depth*3)-camY*zm*(.12*depth))%H)+H)%H;
    dot(sx,sy,depth*.34+.25,i%5?'#ffffff78':white);
   }
   const camMoving=Math.abs(nodes[0].y-camY)>18;
   if(camMoving||flight){
    c.save();c.globalAlpha=flight?.28:.42;c.strokeStyle=flight?.boostT>0?'#ffe58f':'#b8ecff';c.lineWidth=1.3;
    for(let i=0;i<11;i++){
     const sx=(i*47+score*29)%344+8,sy=((i*97+time*(flight?.boostT>0?560:340))%H);
     c.beginPath();c.moveTo(sx,sy);c.lineTo(sx,sy+(flight?.boostT>0?28:16));c.stroke();
    }
    c.restore();
   }

   // Pre-simulate aiming trajectory so target lock-on highlights the destination planet!
   let previewPts=[],previewRes=null;
   if(!flight&&Math.abs(nodes[0].y-camY)<=135){
    const q=ship(),maxSteps=Math.max(165,330-score*3);
    for(let j=1;j<=maxSteps;j++){
     const t=wTime+j/180;
     previewRes=advance(q,1/180,t);
     if(j%8===0)previewPts.push([q.x,q.y,q.slingshot]);
     if(previewRes)break;
     if(Math.abs(q.x)>VW*.5+55||q.y<nodes[Math.min(4,nodes.length-1)].y-160||q.y>nodes[0].y+180)break;
    }
   }
   const lockedK=previewRes?.hit||0;

   // Enter zoomed-out high-resolution world camera
   c.save();
   c.translate(180,anchorSY()-camY*zm);
   c.scale(zm,zm);

   // Subtle constellation guide lines connecting the upcoming planet chain
   c.save();c.strokeStyle='#9cb8ff1c';c.lineWidth=1.5;c.setLineDash([6,10]);
   c.beginPath();
   for(let k=0;k<Math.min(5,nodes.length);k++){
    const nd=nodes[k],nx=nodeX(nd,wTime);
    if(k===0)c.moveTo(nx,nd.y);else c.lineTo(nx,nd.y);
   }
   c.stroke();c.setLineDash([]);c.restore();

   // Corridor Black Holes
   for(const bh of holes){
    if(bh.y>camY+260||bh.y<camY-VH-220)continue;
    drawBlackHole(bh);
   }

   // Render visible planets (back-to-front: farthest target down to current home planet)
   for(let k=Math.min(4,nodes.length-1);k>=0;k--){
    drawPlanetNode(nodes[k],k,lockedK===k);
   }

   // Expanding capture / boost shockwave rings
   for(const rg of rings){
    c.save();c.globalAlpha=clamp(rg.t/(rg.max||.55),0,1);c.strokeStyle=rg.col||gold;c.lineWidth=4;
    c.beginPath();c.arc(rg.x,rg.y,rg.r,0,tau);c.stroke();c.restore();
   }

   // Live curved trajectory preview (shows black hole bending, slingshot tint, & danger!)
   if(previewPts.length){
    const danger=!!previewRes?.dead;
    for(let i=0;i<previewPts.length;i++){
     const [px,py,sling]=previewPts[i];
     const fade=1-i/(previewPts.length+6);
     const col=danger?'#ff5c7c':lockedK>=2?(i%2?gold:'#7ef8ff'):lockedK===1?mint:sling?'#df9bff':'#c9c2eb';
     c.globalAlpha=clamp(fade*(lockedK||danger?.92:.62),.14,.95);
     dot(px,py,lockedK>=2?3.1:lockedK===1?2.7:2.0,col);
    }
    c.globalAlpha=1;
    if(danger&&previewRes){
     label('✕',previewRes.x,previewRes.y+6,18,'#ff5c7c');
    }
   }

   // Gravitational lens tether when ship is actively being pulled by a Black Hole
   const p=flight||ship();
   if(flight?.nearHole){
    c.save();c.globalAlpha=clamp(flight.nearHole.str*.65,.12,.6);
    c.strokeStyle=flight.slingshot?'#ffe08a':'#c78cff';c.lineWidth=1.8;c.setLineDash([5,5]);
    c.beginPath();c.moveTo(p.x,p.y);c.lineTo(flight.nearHole.x,flight.nearHole.y);c.stroke();
    c.setLineDash([]);c.restore();
   }

   // Glowing ship plasma wake
   if(trail.length>1){
    c.save();c.globalCompositeOperation='lighter';
    for(let i=1;i<trail.length;i++){
     const f=i/trail.length,hot=trail[i].hot;
     c.strokeStyle=hot?'rgba(255,214,115,'+(f*.62)+')':'rgba(120,235,255,'+(f*.5)+')';
     c.lineWidth=f*(hot?7.5:5.5);
     c.beginPath();c.moveTo(trail[i-1].x,trail[i-1].y);c.lineTo(trail[i].x,trail[i].y);c.stroke();
    }
    c.restore();
   }

   // Floating world bonus popups
   for(const pp of popups){
    c.save();c.globalAlpha=clamp(pp.t/pp.max,0,1);
    label(pp.txt,pp.x,pp.y,18,pp.col);c.restore();
   }

   // Spacecraft
   c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.u,p.v));
   const hot=!!(flight&&(flight.boostT>0||flight.slingshot));
   const pl=hot?30+Math.sin(time*55)*7:flight?20+Math.sin(time*45)*5:11+Math.sin(time*25)*3;
   const fg=c.createLinearGradient(-9,0,-9-pl,0);
   fg.addColorStop(0,'#ffffff');fg.addColorStop(.42,hot?'#ffd86b':'#5deeff');fg.addColorStop(1,hot?'#d45bff00':'#ff6b3500');
   c.fillStyle=fg;c.beginPath();c.moveTo(-7,-4.5);c.lineTo(-9-pl,0);c.lineTo(-7,4.5);c.closePath();c.fill();
   c.fillStyle=hot?'#88a8ff':'#5678a8';
   c.beginPath();c.moveTo(-2,0);c.lineTo(-13,12);c.lineTo(-8,2);c.closePath();c.fill();
   c.beginPath();c.moveTo(-2,0);c.lineTo(-13,-12);c.lineTo(-8,-2);c.closePath();c.fill();
   c.fillStyle=white;c.beginPath();c.moveTo(17,0);c.lineTo(-10,8.5);c.lineTo(-6,0);c.lineTo(-10,-8.5);c.closePath();c.fill();
   dot(3.2,0,3.3,'#193654');dot(4,-.8,1.5,hot?'#ffe89a':'#9beaff');
   c.restore();

   c.restore(); // Exit world camera back to 360xH screen HUD space

   // Screen-space tactical HUD prompt at bottom
   box(34,H-38,292,26,'#081026cc',13);
   if(flight){
    const msg=!flight.boosted?'탭하여 하이퍼 부스트 가동! 🚀':(flight.slingshot?'★ 중력 슬링샷 가속 중!':'하이퍼 부스트 비행 중');
    label(msg,180,H-21,12.5,!flight.boosted?mint:gold);
   }else if(previewRes?.dead==='hole'){
    label('⚠ 블랙홀 중심 주의 · 각도를 비껴 슬링샷!',180,H-21,12,'#ff8ca4');
   }else if(lockedK>=2){
    const pts=[0,1,3,5,8][lockedK];
    label('★ '+lockedK+'단 직행 조준 완료! 지금 탭하면 +'+pts+'개',180,H-21,12.5,gold);
   }else if(lockedK===1){
    label('궤도 포착 조준! · 뒷행성(★+3/+5) 직행도 가능',180,H-21,12,mint);
   }else{
    const rule=score>=8?'방어막 회피':score>=5?'이동 행성':'조준 후 발사 · 다단 도약';
    label(rule+'  ·  '+(Math.abs(omega)/1.62).toFixed(1)+'배속',180,H-21,12,white);
   }
  }
 };
}
function snake(){
 const canvas=c.canvas,size=7200,mid=size/2,colors=['#ffe678','#66f7f5','#ff709b','#b690ff','#99fb76'];
 let H,stick=null,heading=0,zoom=1,started=false;
 function resize(){
  if(!canvas.clientWidth||!canvas.clientHeight)return;
  H=Math.round(360*canvas.clientHeight/canvas.clientWidth);
  if(H>0&&canvas.height!==Math.round(dpr*H)){canvas.width=Math.round(360*dpr);canvas.height=Math.round(dpr*H);c.setTransform(dpr,0,0,dpr,0,0)}
 }
 resize();
 const food=()=>({x:25+rand(size-50),y:25+rand(size-50),k:rand(5),r:2+rand(3)});
 const dots=Array.from({length:10800},food);
 for(let i=0;i<6;i++)dots[i]={x:mid+50+i*33,y:mid+i*i*2,k:i%5,r:4};
 // Nearby food for rival navigation and pickups. Refresh once per simulation step.
 const bins=new Map(),cell=240;
 function indexFood(){
  for(const list of bins.values())list.length=0;
  for(let i=0;i<dots.length;i++){
   const f=dots[i],key=Math.floor(f.x/cell)+64*Math.floor(f.y/cell);
   let list=bins.get(key);if(!list)bins.set(key,list=[]);
   f.slot=i;list.push(f)
  }
 }
 function nearFood(h,reach){
  const result=[];
  for(let y=Math.floor((h.y-reach)/cell);y<=Math.floor((h.y+reach)/cell);y++)
   for(let x=Math.floor((h.x-reach)/cell);x<=Math.floor((h.x+reach)/cell);x++){
    const bin=bins.get(x+64*y);
    if(bin)for(const f of bin)if(!f.consumed)result.push(f)
   }
  return result
 }
 const looks=skins.map((_,i)=>i).filter(i=>i!==skin);
 for(let i=looks.length-1;i>0;i--){
  const j=rand(i+1);[looks[i],looks[j]]=[looks[j],looks[i]]
 }
 let nextLook=0;
 function worm(x,y,a,n,hue){
  // Each rival keeps its own pace, steering preferences and appetite for star trails.
  const style={pace:97+rand(36),reaction:.075+Math.random()*.1,turnCost:75+rand(210),
   caution:6+Math.random()*7,starCost:.045+Math.random()*.36,burst:12+rand(36)};
  // Item hunters, scavengers, sprinters and conservative foragers.
  Object.assign(style,[
   {reach:255,priority:.055,dash:.03,pace:114+rand(18)},
   {reach:150,priority:.14,dash:.02,starCost:.012,caution:13},
   {reach:190,priority:.095,dash:.15,pace:130+rand(20),caution:6},
   {reach:115,priority:.19,dash:.008,pace:88+rand(18),caution:16}
  ][nextLook%4]);
  return {a,hue,style,kills:0,points:0,pattern:looks[nextLook%looks.length]===12?8:(nextLook*5+rand(3))%12,ends:[0,0,0],boostEnd:0,readyAt:time+1+Math.random()*3,cost:0,look:looks[nextLook++%looks.length],body:Array.from({length:n},(_,i)=>({x:x-5*i*Math.cos(a),y:y-5*i*Math.sin(a)}))}
 }
 const adjectives='달빛 새벽 초코 바다 푸른 빨간 은빛 고요한 꼬마 번개 구름 겨울 여름 봄빛 밤하늘 불꽃 말랑 얼음 별빛 우주 민트 골든 노을 자몽 네온'.split(' ');
 const animals='용 토끼 여우 호랑이 곰 수달 냥이 상어 고래 판다 두부 감자 라떼 버터 혜성 쿠키 호두 방울 유령 별 사자 펭귄 치즈 망고'.split(' ');
 const aliases='소금빵 달콩 쪼꼬미 뭉치 라온 고수냥 로켓단 하루 코코 유자차 별똥별 한입만 콩알이 구름빵 오로라'.split(' ');
 function randomName(others){
  const taken=new Set(others.map(w=>w.name));
  for(let i=0;i<40;i++){
   const name=rand(4)?adjectives[rand(adjectives.length)]+animals[rand(animals.length)]:aliases[rand(aliases.length)];
   if(!taken.has(name))return name
  }
  let j=1;while(taken.has('별이'+j))j++;return '별이'+j
 }
 const me=worm(mid,mid,0,22,165);
 me.name=localStorage.getItem('tailNickname')||randomName([]);
 const powers=[['무료 가속','#ffdc49',5],['자석','#55eaff',7],['성장 ×2','#d595ff',6]];
 const ends=me.ends;
 const stars=Array.from({length:144},(_,i)=>{
  const col=i%12,row=Math.floor(i/12);
  return {x:col*600+100+rand(400),y:row*600+100+rand(400),a:Math.random()*tau,k:(row+col)%3,phase:rand(30)}
 });
 Object.assign(stars[78],{x:mid+116,y:mid+9,a:Math.PI,k:0});
 Object.assign(stars[65],{x:mid-94,y:mid-130,a:2,k:1});
 Object.assign(stars[77],{x:mid-112,y:mid+125,a:1,k:2});
 function hunt(dt){
  const field=death?rivals:[me,...rivals];
  for(const f of stars){
   f.a+=dt*1.2*Math.sin(f.phase+time*1.7);
   f.x+=Math.cos(f.a)*dt*43;f.y+=Math.sin(f.a)*dt*43;
   if(f.x<24||f.x>size-24){f.a=Math.PI-f.a;f.x=clamp(f.x,24,size-24)}
   if(f.y<24||f.y>size-24){f.a=-f.a;f.y=clamp(f.y,24,size-24)}
   let winner=null,nearest=Infinity;
   for(const w of field){
    const h=w.body[0],d=(h.x-f.x)**2+(h.y-f.y)**2;
    if(d<nearest&&d<=(radius(w,0)+13)**2){winner=w;nearest=d}
   }
   if(!winner)continue;
   const p=winner.body[0];
   const [name,,duration]=powers[f.k];
   winner.ends[f.k]=time+duration;
   if(winner===me){say(name+' '+duration+'초');hub.buzz(15)}
   else winner.thinkAt=0;
   const a=Math.random()*tau;
   f.x=clamp(p.x+Math.cos(a)*780,50,size-50);
   f.y=clamp(p.y+Math.sin(a)*780,50,size-50);
   if(Math.hypot(f.x-p.x,f.y-p.y)<400){f.x=mid+(p.x<mid?600:-600);f.y=mid}
  }
 }
 function drawStar(f){
  const color=powers[f.k][1];
  c.save();c.translate(f.x,f.y);
  for(let i=1;i<=4;i++)dot(-i*6*Math.cos(f.a),-i*6*Math.sin(f.a),6-i,color+'77');
  if(lagoon)dot(0,1,13,'#0d555480');dot(0,0,19,color+'22');dot(0,0,15,color+'44');
  c.rotate(.2*Math.sin(time*4+f.phase));c.beginPath();
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5-Math.PI/2,r=i%2?6:13;
   c.lineTo(r*Math.cos(a),r*Math.sin(a))
  }
  c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=white;c.lineWidth=1.6;c.stroke();
  dot(-2,-2,2,white);c.restore()
 }
 const boost=root.querySelector('.boost'),minimum=10;
 let finger=null,spent=0;
 function releaseBoost(){
  finger=null;boost.setAttribute('aria-pressed','false')
 }
 boost.onpointerdown=e=>{
  if(phase!=='play'||finger!==null||me.body.length<minimum+2)return;
  finger=e.pointerId;try{boost.setPointerCapture(finger)}catch{}started=true;
  boost.setAttribute('aria-pressed','true');hub.buzz(10)
 };
 boost.onpointerup=boost.onpointercancel=boost.onlostpointercapture=e=>{
  if(e.pointerId===finger)releaseBoost()
 };
 const rivals=Array.from({length:13},(_,i)=>worm(260+rand(size-520),260+rand(size-520),rand(6),18+rand(22),i*53%360));
 rivals[0]=worm(mid+134,mid-155,2.7,28,328);
 const titan=rivals[12]=worm(mid-810,mid+530,0,172,280);
 titan.pattern=9;titan.style.pace=94;titan.style.caution=13;
 rivals[11]=worm(mid+1140,mid-720,Math.PI,98,36);
 for(const b of rivals.slice(1))if(Math.hypot(b.body[0].x-mid,b.body[0].y-mid)<350)for(const p of b.body)p.y+=570;
 for(const b of rivals)b.name=randomName([...rivals,me]);
 titan.name='심연의 용';
 function travel(w,dir,dt,speed){
  const diff=dir-w.a;
  w.a+=clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-5.6*dt,5.6*dt);
  // Sample the head track by distance, even when it crosses itself.
  const head=w.body[0],dx=Math.cos(w.a),dy=Math.sin(w.a),distance=speed*dt;
  if(!w.path){
   w.path=w.body.map(({x,y})=>({x,y})).reverse();
   w.offset=0
  }
  const path=w.path;
  const length=w.offset+distance;
  for(let step=5;step<=length;step+=5){
   const t=step-w.offset;
   path.push({x:head.x+dx*t,y:head.y+dy*t})
  }
  w.offset=length%5;
  head.x+=dx*distance;head.y+=dy*distance;
  // Keep a short reserve for growth. Blend between consecutive 5-unit samples.
  const f=w.offset/5;
  for(let j=1;j<w.body.length;j++){
   const q=w.body[j],k=Math.max(0,path.length-j);
   const a=path[Math.max(0,k-1)],b=path[k];
   q.x=a.x+(b.x-a.x)*f;q.y=a.y+(b.y-a.y)*f
  }
  if(path.length>w.body.length+32)path.splice(0,path.length-w.body.length-16)
 }
 function move(x,y){
  if(!stick)return;
  let dx=x-stick.x,dy=y-stick.y,d=Math.hypot(dx,dy);
  if(d>4){started=true;heading=Math.atan2(dy,dx)}
  if(d>48){stick.x=x-dx*48/d;stick.y=y-dy*48/d}
  stick.len=Math.min(39,d)
 }
 const waiting=[];
 function thickness(w){
  return 1+1.85*(1-Math.exp((22-w.body.length)/165))
 }
 function radius(w,i){
  return (i===0?10:Math.min(8.7,3+(w.body.length-i)*.9))*thickness(w)
 }
 function touches(w,other){
  const head=w.body[0],reach=radius(w,0)*.84,scale=thickness(other);
  // AI trail samples are at most five units apart. Skip spans too far to touch.
  const margin=reach+8.4*scale;
  for(let i=0;i<other.body.length;){
   const q=other.body[i],d=(head.x-q.x)**2+(head.y-q.y)**2;
   if(d<(reach+.84*(i===0?10:Math.min(8.7,3+(other.body.length-i)*.9))*scale)**2)return true;
   i+=other===me?1:Math.max(1,Math.floor((Math.sqrt(d)-margin)/5))
  }
  return false
 }
 let nextWave=6;
 function respawn(){
  const due=waiting.length&&waiting[0].at<=time;
  if(!due&&time>=nextWave&&rivals.length+waiting.length>=19){
   // Keep the leaders. Only rotate a distant non-leader when the map lacks newcomers.
   if(rivals.filter(w=>w.body.length<52).length>=3){nextWave=time+6;return}
  }
  if(!due&&time<nextWave)return;
  const p=me.body[0],angle=Math.random()*tau,range=850+rand(450);
  const x=p.x+Math.cos(angle)*range,y=p.y+Math.sin(angle)*range;
  if(Math.min(x,y,size-x,size-y)<230)return;
  if(me.body.some(q=>(x-q.x)**2+(y-q.y)**2<270**2))return;
  if(rivals.some(b=>b.body.some(q=>(x-q.x)**2+(y-q.y)**2<220**2)))return;
  if(!due){
   if(rivals.length+waiting.length>=19){
    const leaders=ranking().slice(0,3);
    const far=rivals.filter(b=>b!==revenge&&!leaders.includes(b)&&b.body.every(q=>(p.x-q.x)**2+(p.y-q.y)**2>1100**2));
    const veteran=far.sort((a,b)=>a.body.length-b.body.length)[0];
    if(!veteran){nextWave=time+1;return}
    rivals.splice(rivals.indexOf(veteran),1)
   }
   nextWave=time+6;
  }
  const newcomer=worm(x,y,angle+Math.PI,22,due?waiting.shift().hue:rand(360));
  newcomer.name=randomName([...rivals,me]);rivals.push(newcomer)
 }
 let watching=false,death=null,revenge=null,zone=null,nextGold=18,record=Number(localStorage.tailHuntBest)||0;
 const feed=[];
 const marked=w=>(w===revenge?'🎯':'')+(w.kills>=2?'🔥'+w.kills+' ':'')+w.name;
 // Earned points survive boost costs. Recovered boost drops only restore length.
 const pointsOf=w=>w===me?score:w.points;
 function reward(w,n,scored=true){
  if(scored){
   if(w===me)add(n);
   else w.points+=n
  }
  for(let j=0;j<n;j++)w.body.push({...w.body.at(-1)})
 }
 function credit(w,v){
  w.kills++;
  feed.unshift({line:w.name+' › '+v.name,until:time+3});feed.length=Math.min(2,feed.length);
  if(w!==me)return;
  if(w.kills>record){record=w.kills;localStorage.tailHuntBest=record}
  const revengeWin=v===revenge;
  if(revengeWin)reward(me,30);
  const combo=[2,3,5].includes(w.kills);
  say((revengeWin?'복수 +30 · ':'')+w.kills+'연속 처치');
  hub.buzz(combo?55:18);
  if(combo){
   burst(180,160,gold);
   for(let j=0;j<w.kills;j++)setTimeout(()=>{if(phase==='play'&&game?.snakePanel&&hub.sound())hub.clack()},j*95)
  }
 }
 function goldenWave(){
  if(zone&&time>=zone.until){
   for(let i=dots.length-1;i>=0;i--)if(dots[i].festival)dots.splice(i,1);
   zone=null
  }
  if(time<nextGold)return;
  const p=me.body[0],a=Math.random()*tau;
  zone={x:clamp(p.x+680*Math.cos(a),225,size-225),y:clamp(p.y+680*Math.sin(a),225,size-225),until:time+18};
  nextGold=time+45;
  for(let i=0;i<44;i++){
   const t=i*2.4,r=24*Math.sqrt(i);
   dots.push({x:zone.x+Math.cos(t)*r,y:zone.y+Math.sin(t)*r,k:0,r:5,festival:true})
  }
  for(const b of rivals)b.thinkAt=0;
  say('황금 구슬 등장! 미니맵을 봐요')
 }
 function soul(w,first){
  const n=w.body.length,base=n>=1000?120:n>=600?80:n>=300?50:n>=100?25:10;
  const value=(base+(w.kills>=2?Math.min(50,w.kills*5):0))*(first?2:1);
  dots.push({...w.body[0],face:w===me?skin:w.look,value,first,born:time})
 }

 // Scatter one orb per pair of segments along the trail.
 function scatter(w){
  const n=w.body.length,count=Math.ceil(n/2);
  for(let i=0;i<count;i++){
   const q=w.body[Math.round(i*(n-1)/(count-1))];
   const angle=i*2.4;
   dots.push({x:q.x,y:q.y,k:i%2,r:4.6,star:true,born:time,dx:Math.cos(angle)*21,dy:Math.sin(angle)*21})
  }
 }
 function lose(reason,first=ranking()[0]===me){
  const start=dots.length;soul(me,first);scatter(me);const drops=dots.slice(start);for(const f of drops)f.reserved=true;releaseBoost();boost.disabled=true;stick=null;
  fiveAudio.kill();kick(7);burst(me.body[0].x,me.body[0].y,pink,16);
  death={reason,at:time,drops};say('별빛 구슬 '+Math.ceil(me.body.length/2)+'개')
 }
 function steer(b){
  const h=b.body[0],cx=Math.cos(b.a),cy=Math.sin(b.a);
  const style=b.style;
  let bestCost=Infinity,goal=b.a,starTrail=false;
  for(const f of nearFood(h,480)){
   const dx=f.x-h.x,dy=f.y-h.y,d2=dx*dx+dy*dy;
   if(d2>480*480||f.reserved||f.value&&time-f.born<.35)continue;
   const ahead=dx*cx+dy*cy;
   if(d2<36*36&&ahead<0)continue;
   const cost=(d2+Math.max(0,-ahead)*style.turnCost)*(f.value ? .0006 : f.festival ? .11:f.star?style.starCost:1);
   if(cost<bestCost){bestCost=cost;goal=Math.atan2(dy,dx);starTrail=!!(f.star||f.value)}
  }
  let pursuing=false;
  for(const f of stars){
   const dx=f.x-h.x,dy=f.y-h.y,d=dx*dx+dy*dy;
   if(d>style.reach**2||b.ends.some(end=>end>time))continue;
   const cost=(d+Math.max(0,-dx*cx-dy*cy)*style.turnCost)*style.priority;
   if(cost>=bestCost)continue;
   const lead=43*Math.min(.8,Math.sqrt(d)/style.pace);
   goal=Math.atan2(dy+lead*Math.sin(f.a),dx+lead*Math.cos(f.a));
   bestCost=cost;pursuing=true
  }
  if(zone&&!starTrail&&!pursuing){
   const dx=zone.x-h.x,dy=zone.y-h.y,d=dx*dx+dy*dy;
   if(d>175**2&&d<Math.min(1650,(zone.until-time)*style.pace)**2&&style.reach>=150){
    goal=Math.atan2(dy,dx);pursuing=true
   }
  }
  // Compare possible headings for food, clear space and forward momentum.
  const nearby=[];
  for(const other of death?rivals:[me,...rivals]){
   if(other===b)continue;
   for(let i=0;i<other.body.length;i+=2){
    const q=other.body[i],dx=q.x-h.x,dy=q.y-h.y;
    if(dx*dx+dy*dy<110*110)nearby.push({dx,dy})
   }
  }
  let dir=b.a,top=-Infinity,risk=0;
  for(const a of [goal,b.a,b.a+.64,b.a-.64,b.a+1.35,b.a-1.35,b.a+2.2,b.a-2.2]){
   const x=Math.cos(a),y=Math.sin(a);
   let value=2*Math.cos(a-goal)+.65*Math.cos(a-b.a);
   const margin=Math.min(h.x+90*x,h.y+90*y,size-h.x-90*x,size-h.y-90*y);
   value-=Math.max(0,35-margin)*.23;
   let danger=0;
   for(const q of nearby){
    const forward=q.dx*x+q.dy*y;
    if(forward>0)danger=Math.max(danger,(1-forward/110)*Math.max(0,1-Math.abs(q.dx*y-q.dy*x)/35))
   }
   value-=style.caution*danger;
   if(value>top){top=value;dir=a;risk=danger}
  }
  const straight=Math.cos(dir-b.a)>.84;
  const room=Math.min(h.x,h.y,size-h.x,size-h.y)>160;
  const escape=nearby.some(q=>q.dx*cx+q.dy*cy<0&&q.dx*q.dx+q.dy*q.dy<95**2);
  const chase=pursuing||starTrail||escape||Math.random()<style.dash;
  if(!room||risk>.21||!straight)b.boostEnd=0;
  else if(b.body.length>=26&&time>=b.readyAt&&chase){
   b.boostEnd=time+.55+Math.random()*.55;
   b.readyAt=b.boostEnd+1.8+Math.random()*2.6
  }
  b.dir=dir;b.thinkAt=time+(b.boostEnd>time?.07:style.reaction+Math.random()*.03);
  b.speed=style.pace+(bestCost<1600&&Math.cos(dir-b.a)>.83?style.burst:0)
 }
 function discard(w,f,i){
  if(w===me)dots.splice(i,1);
  else f.consumed=true
 }
 function eat(w,i){
  const f=dots[i];
  if(f.value||f.festival){
   const n=f.value||(w.ends[2]>time?6:3);
   discard(w,f,i);reward(w,n);
   if(w===me){hub.clack();fiveAudio.power();if(f.value)say(skins[f.face][0]+' 영혼 +'+n)}
   return
  }
  const gain=w.ends[2]>time&&!f.dropped?2:1;
  if(w===me){hub.clack();fiveAudio.pop(f.k||0)}
  if(f.dropped||f.star)discard(w,f,i);
  else Object.assign(f,food());
  reward(w,gain,!f.dropped)
 }
 // Resolve overlapping magnets before moving any food. Pickup checks stay independent.
 const pulls=new Map();
 function attract(dt){
  pulls.clear();
  function claim(w){
   const magnet=w.ends[1]>time;
   if(!magnet&&w!==me)return;
   const h=w.body[0],r=radius(w,0);
   for(const f of nearFood(h,r+(magnet?140:20))){
    if(f.value||f.reserved||(f.star&&time-f.born<.35))continue;
    const wide=magnet&&!f.dropped;
    if(!wide&&w!==me)continue;
    const reach=r+(wide?140:20),dx=h.x-f.x,dy=h.y-f.y,d2=dx*dx+dy*dy;
    if(d2>=reach*reach||d2<=(r+5)**2)continue;
    const old=pulls.get(f);
    if(!old||d2<old.d2)pulls.set(f,{dx,dy,d2,reach,wide})
   }
  }
  for(const b of rivals)claim(b);
  if(!death)claim(me);
  for(const [f,{dx,dy,d2,reach,wide}] of pulls){
   const d=Math.sqrt(d2);
   const speed=wide?Math.min(450,12*(reach-d),10*d):6*d;
   const amount=Math.min(1,speed*dt/d);
   f.x+=dx*amount;f.y+=dy*amount
  }
 }
 function advanceRivals(dt){
  indexFood();
  for(const b of rivals){
   if(!b.thinkAt||time>=b.thinkAt)steer(b);
   if(b===titan&&time>(b.chargeAt||0)){
    b.chargeAt=time+8;b.ends[0]=time+1.5;
    if(Math.hypot(b.body[0].x-me.body[0].x,b.body[0].y-me.body[0].y)<420)say('심연의 용 · 돌진')
   }
   const free=b.ends[0]>time,fast=b.boostEnd>time&&(free||b.body.length>=minimum+2);
   const speed=fast?b.style.pace*1.85:free?b.style.pace*1.55:b.speed;
   travel(b,b.dir,dt,speed);
   if(fast&&!free){
    b.cost+=speed*dt;
    if(b.cost>=60){
     b.cost-=60;
     const tail=b.body.pop();b.body.pop();
     dots.push({...tail,k:0,r:5,dropped:true,born:time});
     if(b.body.length<minimum+2)b.boostEnd=0
    }
   }
  }
  const fallen=new Map(),safe=protectedNow();
  for(const b of rivals){
   const h=b.body[0];
   if(Math.min(h.x,h.y,size-h.x,size-h.y)<radius(b,0)*.9)fallen.set(b,null);
   else{
    const killer=!death&&!safe&&touches(b,me)?me:rivals.find(other=>b!==other&&touches(b,other));
    if(killer)fallen.set(b,killer)
   }
  }
  const killer=!death&&!safe&&rivals.find(b=>touches(me,b));
  if(killer||fallen.size){
   const first=ranking()[0],p=me.body[0];
   for(const [b,k] of fallen){
    if(k&&!fallen.has(k)&&!(k===me&&killer))credit(k,b);
    const h=b.body[0];soul(b,first===b);scatter(b);
    rivals.splice(rivals.indexOf(b),1);waiting.push({at:time+4,hue:b.hue});
    burst(180+(h.x-p.x)*zoom,42+(H-42)*.44+(h.y-p.y)*zoom,gold)
   }
   if(fallen.has(revenge))revenge=null;
   if(killer){
    revenge=fallen.has(killer)?null:killer;
    if(revenge)credit(killer,me);
    lose(revenge?killer.name+'에게 탈락 · 🎯 복수 기회':'동시 탈락',first===me);
    return
   }
  }
  respawn();
  for(const b of rivals){
   if(b.feedAt>time)continue;
   const r=radius(b,0);
   b.feedAt=time+.045;
   const h=b.body[0];
   for(const f of nearFood(h,200)){
    const i=f.slot;
    if(f.reserved||(f.star||f.value)&&time-f.born<.35)continue;
    const dx=h.x-f.x,dy=h.y-f.y,d=dx*dx+dy*dy;
    if(d<(r+(f.value?14:5))**2){eat(b,i);b.thinkAt=0}
   }
  }
  attract(dt);
 }
 function step(dt){
  const p=me.body[0];
  if(watching){
   goldenWave();hunt(dt);advanceRivals(dt);
   for(let i=dots.length-1;i>=0;i--){
    const f=dots[i];if(f.consumed||(!f.reserved&&time-f.born>60))dots.splice(i,1)
   }
   const leader=ranking()[0];if(leader)Object.assign(p,leader.body[0]);
   return
  }
  if(death){if(time-death.at>.85)end(death.reason);return}
  if(shield===Infinity)shield=time+3;
  goldenWave();hunt(dt);
  const turbo=ends[0]>time;
  const speed=(104+Math.min(49,score*.42))*(finger!==null?1.85:turbo?1.55:1);
  travel(me,heading,dt,speed);trail(me.body.at(-1));
  if(finger!==null&&!turbo){
   // Keep fractional distance across taps so short presses cost the same.
   spent+=speed*dt;
   if(spent>=60){
    spent-=60;
    const tail=me.body.pop();me.body.pop();
    dots.push({...tail,k:0,r:5,dropped:true,born:time});
    if(me.body.length<minimum+2)releaseBoost()
   }
  }
  if(Math.min(p.x,p.y,size-p.x,size-p.y)<radius(me,0)*.9){
   if(!protectedNow())return lose('경계에 닿았어요');
   p.x=clamp(p.x,25,size-25);p.y=clamp(p.y,25,size-25);
   heading=me.a=Math.atan2(mid-p.y,mid-p.x)
  }
  advanceRivals(dt);
  if(death)return;
  for(let i=dots.length-1;i>=0;i--){
   const f=dots[i];
   if(f.consumed||(f.value||f.star||f.dropped)&&time-f.born>60){dots.splice(i,1);continue}
   if(f.reserved||(f.star||f.value)&&time-f.born<.35)continue;
   const dx=p.x-f.x,dy=p.y-f.y,d=dx*dx+dy*dy;
   if(d<(radius(me,0)+(f.value?14:5))**2){
    eat(me,i)
   }
  }
 }
 // Shared soft-lit sprites. The centreline still uses the full collision path.
 const gloss=new Map();
 function pearl(color){
  if(gloss.has(color))return gloss.get(color);
  const tile=document.createElement('canvas');tile.width=tile.height=192;
  const g=tile.getContext('2d');
  const disk=(x,y,r,fill)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=fill;g.fill()};
  const fog=g.createRadialGradient(98,108,48,98,108,84);
  fog.addColorStop(0,'#05263d99');fog.addColorStop(1,'#05263d00');disk(98,108,84,fog);
  disk(96,94,70,color);
  const light=g.createRadialGradient(72,58,2,84,84,84);
  light.addColorStop(0,'#ffffffb8');light.addColorStop(.36,'#ffffff1c');light.addColorStop(.62,'#49365106');
  light.addColorStop(.88,'#26133b66');light.addColorStop(1,'#1e163d94');disk(96,94,70,light);
  g.beginPath();g.ellipse(70,50,19,9.5,-.45,0,tau);g.fillStyle='#ffffff90';g.fill();
  g.beginPath();g.ellipse(62,64,6,3.5,-.45,0,tau);g.fillStyle='#ffffff55';g.fill();
  g.beginPath();g.arc(96,94,63,.5,1.5);g.strokeStyle='#ffffff70';g.lineWidth=4.5;g.stroke();
  gloss.set(color,tile);return tile
 }
 function bead(x,y,r,color){
  const d=r*192/70;c.drawImage(pearl(color),x-d*.5,y-d*.49,d,d)
 }
 const candy=['#ffc02a','#269fff','#ff4579','#aa52ff','#68cf29'];
 const pool=document.createElement('canvas');pool.width=pool.height=768;
 function pond(){
  const g=pool.getContext('2d');g.scale(2,2);
  for(let j=0;j<9;j++){
   const x=(j*139+50)%384,y=(j*89+7)%384;
   for(const dx of [-384,0,384])for(const dy of [-384,0,384]){
    const X=x+dx,Y=y+dy;
    const light=g.createRadialGradient(X,Y,0,X,Y,118);
    light.addColorStop(0,j%2?'#fffad640':'#007d9938');light.addColorStop(1,'#ffffff00');
    g.fillStyle=light;g.fillRect(X-118,Y-118,236,236);
    g.strokeStyle='#f5fffe44';g.lineWidth=1.1;
    for(let k=0;k<3;k++){
     g.beginPath();g.arc(X+9*k,Y-5*k,1.7+k*.67,0,tau);g.stroke()
    }
   }
  }
  // Soft lily pads on lagoon tile
  for(const [lx,ly,lr,ang] of [[92,126,22,.6],[286,268,26,2.3]]){
   g.save();g.translate(lx,ly);g.rotate(ang);
   g.fillStyle='#0c4f4928';g.beginPath();g.arc(2,3,lr,0,tau);g.fill();
   g.fillStyle='#45a87a4d';g.beginPath();g.moveTo(0,0);g.arc(0,0,lr,.22,tau-.22);g.closePath();g.fill();
   g.strokeStyle='#7ee8ab40';g.lineWidth=1;g.stroke();
   g.fillStyle='#ffb6d566';for(let p=0;p<5;p++){g.rotate(tau/5);g.beginPath();g.ellipse(4,0,4,2,0,0,tau);g.fill()}
   g.restore()
  }
 }
 pond();
 const patterns=[
  ['기본'],['무지개','#ff536c','#ffac35','#ffef68','#32df9a','#45baff','#bb78ff'],
  ['용비늘','#007c82','#23dbbd','#ffe089'],['별밤','#433690','#6451d3','#342973'],
  ['꿀벌','#ffbe24','#302135'],['벚꽃','#ff82ad','#ffc2da','#fff2ef'],
  ['빙정','#52b8ff','#c1fcff','#7a7eec'],['불꽃','#ff4733','#ff7824','#ffe66a','#ad2455'],
  ['우파루파','#d84e88','#ff9fc4','#ffd7e9'],['비취 뱀','#10635c','#23cc90','#b8ffbe'],
  ['아메바','#6145aa','#a774fa','#e8c6ff'],['바다 리본','#13479a','#36c7f1','#bffffa']
 ];
 let pattern=Number(localStorage.tailPattern)||0;
 if(!patterns[pattern])pattern=0;
 function segment(g,x,y,r,k,j,look){
  const palette=patterns[k],color=k?palette[1+j%(palette.length-1)]:skins[look][j%4===1?2:1];
  const d=r*192/70;
  g.drawImage(pearl(color),x-d*.5,y-d*.49,d,d);
  if(k===2||k===6||k===3&&j%2===0||k===5&&j%3===0){
   g.save();g.translate(x,y);g.scale(r,r);
   g.fillStyle=k===3?'#fff6a1':k===5?'#ff5188':'#eaffffa6';
   g.beginPath();
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4,l=i%2?(k===3 ? .16 : .29):.56;
    g.lineTo(l*Math.cos(a),l*Math.sin(a))
   }
   g.fill();g.restore()
  }
 }
 // Body samples run from head to tail. Taper width smoothly along the tail.
 function ribbon(g,pts,r,k,visible){
  const [,rim,base,light]=patterns[k],len=pts.length;
  g.save();g.lineJoin=g.lineCap='round';
  // Follow the sampled trail at any length. Share the same curves across all four layers.
  const runs=[];
  let run=null;
  for(let j=0;j<len;j++){
   const p=pts[j];
   if(visible&&!visible(p)){run=null;continue}
   const a=pts[j-1]||p,b=pts[j+1]||p;
   const taper=1-.42*(j/len)**2;
   if(!run||run.taper-taper>.015){
    run={path:new Path2D(),taper};
    run.path.moveTo((a.x+p.x)/2,(a.y+p.y)/2);
    runs.push(run)
   }
   run.path.quadraticCurveTo(p.x,p.y,(p.x+b.x)/2,(p.y+b.y)/2)
  }
  function pass(width,color,dy=0){
   g.save();g.translate(0,dy*r);g.strokeStyle=color;
   for(const {path,taper} of runs){
    g.lineWidth=r*width*taper;g.stroke(path)
   }
   g.restore()
  }
  pass(2.04,rim);pass(1.78,base,-.045);pass(.9,light+'88',-.32);pass(.18,light,-.62);
  let dist=0;
  for(let j=1;j<len;j++){
   const a=pts[j-1],b=pts[j];dist+=Math.hypot(b.x-a.x,b.y-a.y);
   if(dist<r*(k===10?1.65:2.2))continue;
   dist=0;if(visible&&!visible(b))continue;
   g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.y-a.y,b.x-a.x));g.scale(r*(1-.38*(j/len)),r*(1-.38*(j/len)));
   if(k===9){
    g.fillStyle=rim+'bb';g.beginPath();g.moveTo(-.7,0);g.lineTo(0,-.55);g.lineTo(.7,0);g.lineTo(0,.55);g.fill();
    g.fillStyle=light;g.fillRect(-.13,-.13,.26,.26)
   }else if(k===10){
    const t=Math.sin(time*4+j);
    g.fillStyle='#ecceff99';g.beginPath();g.arc(0,t*.38,.38+.08*t,0,tau);g.fill();
    g.fillStyle='#ffffffcc';g.beginPath();g.arc(.09,t*.38-.14,.12,0,tau);g.fill()
   }else{
    g.fillStyle=light;g.beginPath();g.ellipse(0,.4,.26,.13,.3,0,tau);g.fill()
   }
   g.restore()
  }
  g.restore()
 }
 function fin(g,pts,r,k,look){
  const tip=pts.at(-1);let j=pts.length-2;
  while(j>=0&&Math.hypot(tip.x-pts[j].x,tip.y-pts[j].y)<r*.7)j--;
  if(j<0)return;
  const a=pts[j];g.save();g.translate(tip.x,tip.y);g.rotate(Math.atan2(tip.y-a.y,tip.x-a.x));g.scale(r,r);
  const col=k?patterns[k][1]:skins[look][1],edge=k?patterns[k][2]:skins[look][2];
  function leaf(color,len,w){
   g.fillStyle=color;g.beginPath();g.moveTo(-.55,0);
   g.bezierCurveTo(.25,-w,len*.58,-w,len,0);g.bezierCurveTo(len*.58,w,.25,w,-.55,0);g.fill()
  }
  if(k===8){
   leaf('#e95691',2.65,1.32);leaf('#ffb1d2',2.49,1.11);leaf('#ffdfed',2.1,.45)
  }else if(k===9||k===4){
   leaf(k===4?'#2b1931':col,2.2,.94);leaf(edge,1.45,.57)
  }else if(k===10){
   for(const side of [-1,1]){g.rotate(side*.53);leaf(edge,1.75,.78);leaf('#e5d9ff',1.35,.3);g.rotate(-side*.53)}
  }else if(k===2||k===7||k===11){
   for(const s of [-1,1,0]){g.rotate(s*.63);leaf(s?edge:col,s?1.55:2.35,.63);leaf('#fff7b9',s ? .86:1.5,.2);g.rotate(-s*.63)}
  }else if(k===3||k===5||k===6){
   g.translate(.42,0);for(let i=0;i<5;i++){g.rotate(tau/5);leaf(k===3?gold:edge,1.07,k===5 ? .52:.25)}
   g.fillStyle=white;g.beginPath();g.arc(0,0,.36,0,tau);g.fill()
  }else{leaf(col,1.4,.8);leaf(edge,1,.4)}
  g.restore()
 }
 const sparks=[];
 function trail(tip){
  if(!festival.worn('tail'))return;
  const last=sparks.at(-1);
  if(!last||time-last.t>.032&&Math.hypot(last.x-tip.x,last.y-tip.y)>2){
   sparks.push({x:tip.x,y:tip.y,t:time});
  }
  while(sparks.length&&time-sparks[0].t>.84)sparks.shift()
 }
 function shimmer(){
  for(const q of sparks){
   const age=(time-q.t)/.84,seed=q.t*129;
   if(age<=.17||age>=1)continue;
   const x=q.x+Math.sin(seed)*age*12,y=q.y+Math.cos(seed)*age*14;
   const r=(3.8+1.5*Math.sin(seed+age*12))*(1-age);
   dot(x,y,r*2.1,'#8142ed66');c.fillStyle=Math.sin(seed)>0?'#fffacc':'#edfcff';
   c.beginPath();for(let j=0;j<8;j++){
    const a=j*tau/8,d=r*(j%2 ? .31:1.5);c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)
   }c.fill()
  }
 }
 function paint(w){
  const body=w.body,scale=thickness(w),look=w===me?skin:w.look;
  const stride=Math.max(2,Math.round(2.1*scale)),h=body[0],cy=42+(H-42)*.44;
  const k=w===me?pattern:w.pattern;
  if(w===me&&festival.worn('tail'))shimmer();
  const visible=q=>Math.abs(q.x-me.body[0].x)*zoom<265&&Math.abs(q.y-me.body[0].y)*zoom<H+60;
  if(!body.some(visible))return;
  const aura=w===me?[]:powers.filter((_,k)=>w.ends[k]>time);
  for(let i=body.length-1;i>0;i--){
   if(i%stride&&i!==body.length-1)continue;
   const q=body[i],sx=180+(q.x-me.body[0].x)*zoom,sy=cy+(q.y-me.body[0].y)*zoom;
   if(sx< -42||sx>402||sy<0||sy>H+42)continue;
   const r=radius(w,i)*1.08;
   if(aura.length)dot(q.x,q.y,r*1.6,aura[Math.floor(i/stride)%aura.length][1]+'55');
   else if(w!==me&&w.boostEnd>time)dot(q.x,q.y,r*1.52,'#ffe67555');
   if(k<8){
    const prev=body[i-1],next=body[i+1]||q;
    segment(c,(prev.x+q.x*2+next.x)/4,(prev.y+q.y*2+next.y)/4,r,k,Math.floor(i/stride),look)
   }
  }
  if(k>=8)ribbon(c,body,8.7*scale,k,visible);
  if(body.length>=38||w===me&&finger!==null){
   c.save();c.lineWidth=1.35;
   for(let j=3;j<body.length;j+=stride*2){
    const q=body[j],p=body[j-1];if(!visible(q))continue;
    const a=Math.atan2(p.y-q.y,p.x-q.x),r=radius(w,j);
    c.strokeStyle=w===titan?'#ffd76d':body.length>=80?'#a5faffbe':'#ffffff88';
    c.beginPath();c.arc(q.x,q.y,r*.72,a-1,a+1);c.stroke();
    if(w===titan||body.length>=100)dot(q.x,q.y,r*.27,'#ffd663');
    if(w===me&&finger!==null&&j<42){
     c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x-23*Math.cos(a),q.y-23*Math.sin(a));c.stroke()
    }
   }
   c.restore()
  }
  fin(c,body,scale*(k>=8?8:6),k,look);
  if(Math.abs(h.x-me.body[0].x)*zoom>235||Math.abs(h.y-me.body[0].y)*zoom>H)return;
  if(aura.length){
   c.save();c.lineWidth=2;
   aura.forEach((power,i)=>{
    c.strokeStyle=power[1];c.beginPath();c.arc(h.x,h.y,radius(w,0)+4+i*3,0,tau);c.stroke()
   });c.restore()
  }
  if(body.length>1)dot(h.x-Math.cos(w.a)*4*scale,h.y-Math.sin(w.a)*4*scale+2,radius(w,0)*1.05,'#04213644');
  c.save();c.translate(h.x,h.y);c.rotate(Math.sin(w.a)*.14);c.scale(scale*1.09,scale*1.09);
  c.shadowColor='#03294466';c.shadowBlur=5;c.shadowOffsetY=3;
  if(w.body.length>=100){
   const wings=w.body.length>=500?3:w.body.length>=250?2:1;
   for(const side of [-1,1])for(let j=0;j<wings;j++){
    c.save();c.scale(side,1);c.rotate(j*.44);
    c.fillStyle=['#87fff3','#ffeb93','#e8adff'][wings-1];c.beginPath();c.moveTo(8,-3);c.lineTo(17,-10);c.lineTo(12,0);c.fill();c.restore()
   }
  }
  portrait(c,look,w.a);c.restore()
 }
 // Rank by current body length. Equal lengths retain their previous order.
 let order=[],shield=0;
 const protectedNow=()=>shield>0&&(!started||time<shield);
 function ranking(){
  const active=death?rivals:[...rivals,me];
  order=order.filter(w=>active.includes(w));
  for(const w of active)if(!order.includes(w))order.push(w);
  order.sort((a,b)=>b.body.length-a.body.length);
  return order
 }
 function revivalSpot(origin){
  // Keep enough room for the entire 105-unit starting tail, not only the head.
  let best,clearance=-1;
  for(let k=0;k<48;k++){
   const x=400+rand(size-800),y=400+rand(size-800);
   if(Math.hypot(x-origin.x,y-origin.y)<size*.25)continue;
   let d=360**2;
   for(const b of rivals)for(const q of b.body)d=Math.min(d,(q.x-x)**2+(q.y-y)**2);
   if(d>clearance){best={x,y};clearance=d}
   if(d>=360**2)return best
  }
  return best||{x:origin.x<mid?size-500:500,y:origin.y<mid?size-500:500}
 }
 function revive(){
  watching=false;const {x,y}=revivalSpot(death.origin||me.body[0]),a=Math.atan2(mid-y,mid-x);
  me.body=Array.from({length:22},(_,i)=>({x:x-5*i*Math.cos(a),y:y-5*i*Math.sin(a)}));
  sparks.length=0;me.kills=0;me.path=null;me.offset=0;me.a=heading=a;
  score=spent=until=0;ends.fill(0);fx=[];zoom=1;started=false;boost.disabled=false;
  for(const f of death.drops){f.born=time;f.reserved=false}
  death=null;shield=Infinity;initial=high
 }
 function crown(x,y,r){
  c.save();c.translate(x,y);c.scale(r,r);
  c.beginPath();c.moveTo(-6,-4);c.lineTo(-3,0);c.lineTo(0,-5);c.lineTo(3,0);c.lineTo(6,-4);c.lineTo(4.5,4);c.lineTo(-4.5,4);c.closePath();
  c.fillStyle=gold;c.fill();c.strokeStyle='#9a5217';c.lineWidth=.65;c.stroke();dot(0,1,1.1,'#fc7258');c.restore()
 }
 function tags(p,cy,list){
  const used=[];
  for(const w of [me,list[0],...list]){
   if(!w||w===me&&death||used.some(b=>b.w===w))continue;
   const h=w.body[0],x=180+(h.x-p.x)*zoom,y=cy+(h.y-p.y)*zoom;
   if(x<0||x>360||y<42||y>H)continue;
   const first=w===list[0],size=w===me?11:10;
   c.font='600 '+size+'px system-ui';c.textAlign='center';
   const width=Math.min(74,c.measureText(marked(w)).width)+(first?26:11);
   const cx=clamp(x,3+width/2,357-width/2);
   let top=y-17*thickness(w)*zoom-19;
   const below=y+16*thickness(w)*zoom;
   const room=t=>t>=43&&t<=H-18&&!(cx-width/2<119&&t<145||cx+width/2>275&&t<131)
    &&!used.some(b=>Math.abs(b.x-cx)<(width+b.width)/2+2&&Math.abs(b.y-t)<18);
   top=[top,below,top-18,below+18].find(room);
   if(top===undefined)continue;
   used.push({w,x:cx,y:top,width});
   box(cx-width/2,top,width,16,'#041223b8',7);
   if(first)crown(cx-width/2+9,top+8,.93);
   c.fillStyle=first?gold:w===me?mint:'#e1edf5';c.fillText(marked(w),cx+(first?7:0),top+11.8,74)
  }
 }
 function guideLeader(leader,p,cy,row){
  if(!leader||leader===me)return;
  const h=leader.body[0],dx=(h.x-p.x)*zoom,dy=(h.y-p.y)*zoom;
  if(Math.abs(dx)<=180&&cy+dy>=42&&cy+dy<=H)return;
  c.save();c.font='bold 12px system-ui';c.textAlign='center';c.textBaseline='middle';
  const width=Math.min(84,c.measureText(leader.name).width)+48,half=width/2;
  const tx=168/Math.abs(dx),ty=(dy<0?cy-61:H-64-cy)/Math.abs(dy);
  const side=tx<=ty,left=dx<0;
  // Keep the marker clear of the leaderboard, map and touch controls.
  const x=side?(left?6+half:354-half):clamp(180+dx*ty,124+half,271-half);
  const y=side?clamp(cy+dy*tx,Math.min(cy,left?row+9:169),Math.max(cy,H-156)):(dy<0?61:H-64);
  box(x-half,y-15,width,30,gold,15);
  box(x-half+1,y-14,width-2,28,'#102037',14);
  crown(x-half+(left?32:13),y,1);
  c.fillStyle='#fff2bd';c.fillText(leader.name,x+(left?16:-3),y,width-48);
  c.translate(x+(left?13-half:half-13),y);c.rotate(Math.atan2(dy,dx));
  c.beginPath();c.moveTo(-3,-5);c.lineTo(3,0);c.lineTo(-3,5);
  c.lineWidth=3;c.lineJoin=c.lineCap='round';c.strokeStyle=gold;c.stroke();c.restore()
 }
 function leaders(list){
  const rank=list.indexOf(me)+1;
  if(!rank)return;
  const extra=rank>3;
  c.save();
  box(8,52,109,extra?91:73,lagoon?'#143849ad':'#030e20bf',10);
  label('길이 '+rank+'위 / '+list.length+'명',62,68,11,rank===1?gold:'#cbe6ff');
  function entry(w,n,y){
   if(n===1)crown(20,y-4,.91);else label(n,20,y,10,'#adbed6');
   c.fillStyle=w===me?mint:n===1?gold:white;c.font='600 10px system-ui';c.textAlign='left';c.fillText(w.name,31,y,55);
   c.textAlign='right';c.fillText(w.body.length,109,y,22)
  }
  list.slice(0,3).forEach((w,i)=>entry(w,i+1,85+i*16));
  if(extra){box(13,122,99,1,'#b7cbe533');entry(me,rank,137)}
  c.restore()
 }
 function snakePanel(a,state){
  const go=a.querySelector('.go');
  const themes=document.createElement('div');themes.className='tailThemes';
  for(const [i,title] of ['민트 라군','별빛 밤'].entries()){
   const b=document.createElement('button');b.textContent=title;b.setAttribute('aria-pressed',lagoon===(i===0));
   b.onclick=()=>{
    lagoon=i===0;localStorage.setItem('tailTheme',lagoon?'day':'night');
    root.classList.toggle('lagoon',lagoon);
    for(const el of themes.children)el.setAttribute('aria-pressed',el===b);
    draw()
   };
   themes.append(b)
  }
  go.before(themes);
  const info=document.createElement('small');
  info.textContent='이번 생 '+me.kills+'킬 · 최고 '+record+'킬';
  themes.before(info);
  if(state==='pause'){
   const details=document.createElement('details'),title=document.createElement('summary');
   title.textContent='이번 판 순위 보기';details.append(title);details.className='snakeRanks';
   const sort=document.createElement('select');
   sort.setAttribute('aria-label','순위 기준');
   for(const s of ['현재 길이 · 왕관 기준','누적 점수','킬 수'])sort.add(new Option(s));
   const rows=document.createElement('section');
   details.append(sort,rows);
   function standings(){
    const value=[w=>w.body.length,pointsOf,w=>w.kills][sort.selectedIndex];
    const list=ranking().slice().sort((a,b)=>value(b)-value(a));
    rows.replaceChildren();
    function row(cells,self){
     const line=document.createElement('div');
     if(self)line.style.color=mint;
     for(const cell of cells){
      const span=document.createElement('span');span.textContent=cell;line.append(span)
     }
     rows.append(line)
    }
    row(['순위','이름','길이','점수','킬']);
    let rank=1;
    list.forEach((w,i)=>{
     if(!sort.selectedIndex||i&&value(w)!==value(list[i-1]))rank=i+1;
     row([rank,w===me?'나 · '+w.name:w.name,w.body.length,pointsOf(w),w.kills],w===me)
    })
   }
   sort.onchange=standings;standings();
   const tips=document.createElement('p');
   tips.textContent='왕관은 현재 길이 순위예요. 가속하면 길이만 줄고 점수는 유지돼요. 가속 구슬은 길이만 회복해요. 킬은 따로 집계하고 복수하면 30점을 얻어요.';
   go.before(tips,details);return
  }
  const field=document.createElement('label'),input=document.createElement('input');
  field.className='snakeName';field.textContent='닉네임';input.value=me.name;input.maxLength=8;input.placeholder='최대 8자';
  input.autocomplete='off';input.enterKeyHint='done';
  function commit(){
   const name=input.value.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim()||me.name;
   me.name=input.value=name;localStorage.setItem('tailNickname',name);
   for(const w of rivals)if(w.name===name)w.name=randomName(rivals);
   draw()
  }
  input.onchange=commit;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)input.blur()};
  const shuffle=document.createElement('button');shuffle.type='button';shuffle.textContent='랜덤';
  shuffle.onclick=()=>{input.value=randomName([...rivals,me]);commit()};
  field.append(input,shuffle);a.querySelector('.skins').before(field);
  const faces=a.querySelector('.skins'),bodies=document.createElement('div'),tabs=document.createElement('div');
  const view=document.createElement('canvas');
  view.width=520;view.height=110;
  view.style.cssText='display:block;width:100%;height:auto;background:#102339;border-radius:14px;margin:7px auto;box-shadow:none;pointer-events:none';
  function sample(g,k,tile){
   const n=tile?12:32,r=tile?11:10;
   const pts=Array.from({length:n+1},(_,i)=>({x:(tile?107:226)-i*(tile?74:186)/n,y:(tile?36:29)+Math.sin(i/n*tau)*7}));
   if(k>=8)ribbon(g,pts,r,k);
   else for(let j=n;j>0;j-=2)segment(g,pts[j].x,pts[j].y,r,k,j/2,skin);
   fin(g,pts,r,k,skin);
   if(tile&&k<8)segment(g,pts[0].x,pts[0].y,r,k,0,skin)
  }
  function preview(){
   const g=view.getContext('2d');g.clearRect(0,0,520,110);
   g.save();g.scale(2,2);
   sample(g,pattern,false);
   g.translate(228,29);g.scale(1.35,1.35);portrait(g,skin,0);g.restore()
  }
  bodies.className='skins';tabs.className='tailThemes';
  faces.style.gridTemplateColumns='repeat(5,minmax(0,1fr))';
  faces.lastElementChild.style.gridColumn='span 2';
  faces.before(view,tabs);faces.after(bodies);
  function showBody(on){
   faces.style.display=on?'none':'grid';bodies.style.display=on?'grid':'none';
   Array.from(tabs.children).forEach((el,i)=>el.setAttribute('aria-pressed',!!i===on))
  }
  for(const name of ['얼굴','몸체 + 꼬리']){
   const btn=document.createElement('button');btn.textContent=name;tabs.append(btn);
   btn.onclick=()=>showBody(name!=='얼굴')
  }
  for(const [k,[name]] of patterns.entries()){
   const btn=document.createElement('button'),tile=document.createElement('canvas');
   tile.width=120;tile.height=72;tile.style.cssText='width:95%;height:36px';
   btn.append(tile,name);bodies.append(btn);
   btn.onclick=()=>{pattern=k;localStorage.tailPattern=k;refresh();draw()}
  }
  function refresh(){
   preview();
   Array.from(bodies.children).forEach((btn,k)=>{
    btn.setAttribute('aria-pressed',k===pattern);
    const g=btn.firstChild.getContext('2d');g.clearRect(0,0,120,72);
    sample(g,k,true)
   })
  }
  faces.addEventListener('click',e=>{
   if(e.target.closest('button')&&skin===12){pattern=8;localStorage.tailPattern=pattern}
   refresh();draw()
  });showBody(false);refresh();
  a.querySelector('p:last-of-type').textContent=state==='over'?'같은 맵의 먼 곳에서 부활 · 출발 후 3초 보호':'왕관은 길이 1위 · 일시정지에서 길이·점수·킬 순위 확인';
  if(state==='over'){
   go.textContent='랜덤 부활';
   const watch=document.createElement('button');watch.textContent='1위 관전';go.before(watch);
   watch.onclick=()=>{commit();death.origin??={...me.body[0]};watching=true;started=true;panel('play')}
   const fresh=document.createElement('button');fresh.textContent='새 맵';go.after(fresh);
   fresh.onclick=()=>{commit();reset();panel('play')}
  }
   go.classList.add('tailAction',state==='over'?'revive9':'start9');
   const article=a.querySelector('article'),options=document.createElement('div');
   options.className='reviveOptions';options.append(...article.children);article.append(options,go);
  go.onclick=()=>{commit();if(state==='over')revive();panel('play');draw()}
 }
 return {snakePanel,exitWatch(){if(!watching)return false;watching=false;end(death.reason);return true},waiting:()=>!started,tailHud(){
  c.save();c.textAlign='center';
  const stat=(x,title,value,color)=>{
   c.font='600 10px system-ui';c.fillStyle='#c2d5ea';c.fillText(title,x,13);
   c.font='bold 17px system-ui';c.fillStyle=color;c.fillText(value,x,34,109)
  };
  stat(60,'누적 점수',score+'점',mint);
  stat(180,'이번 생',me.kills+'킬','#ffac83');
  stat(300,'최고 점수',high+'점',gold);
  for(const x of [120,240])box(x,9,1,24,'#ffffff26');
  c.restore()
 },down(x,y){if(watching){watching=false;end(death.reason);return}stick={x,y,len:0}},move,up(){stick=null},cancel(){stick=null;releaseBoost()},
 tick(dt){
 if(!started)return;
 for(let d=dt;d>0&&phase==='play';d-=.012)step(Math.min(d,.012));
 zoom+=(Math.max(.61,1-score*.005)-zoom)*dt*2
 },
 draw(){
 resize();sky('#112742','#071324');
 const p=me.body[0],cy=42+(H-42)*.44,ox=p.x-180/zoom,oy=p.y-cy/zoom;
 c.save();c.translate(180,cy);c.scale(zoom,zoom);c.translate(-p.x,-p.y);
 if(lagoon){
  box(0,0,size,size,'#93dbd2');
  for(let i=Math.max(0,Math.floor(ox/384)*384);i<Math.min(size,ox+360/zoom);i+=384)
   for(let j=Math.max(0,Math.floor(oy/384)*384);j<Math.min(size,oy+H/zoom);j+=384)
    c.drawImage(pool,i,j,384,384)
 }else{
 box(0,0,size,size,'#0b1c2e');
 for(let n=0;n<3;n++){
  const nx=((Math.floor(ox/600)*600+n*420)%size),ny=((Math.floor(oy/600)*600+((n*330)%600))%size);
  const ng=c.createRadialGradient(nx,ny,10,nx,ny,220);
  ng.addColorStop(0,n%2?'#4f2d8830':'#16789828');ng.addColorStop(1,'#0000');
  box(nx-220,ny-220,440,440,ng)
 }
 c.strokeStyle='#1a3850';c.lineWidth=1;c.beginPath();
 for(let j=Math.floor(oy/39);j<=(oy+H/zoom)/39+1;j++){
 for(let x=Math.floor(ox/45)*45+(j%2?22.5:0);x<ox+360/zoom+32;x+=45){
 let y=j*39;c.moveTo(x-22.5,y-13);c.lineTo(x,y-26);c.lineTo(x+22.5,y-13);c.lineTo(x+22.5,y+13)
 }}
 c.stroke()}c.strokeStyle=pink;c.lineWidth=8;c.strokeRect(0,0,size,size);
 for(const f of dots){
 if(f.x<ox-32||f.x>ox+360/zoom+32||f.y<oy-32||f.y>oy+H/zoom+32)continue;
 if(f.value){
  c.save();c.translate(f.x,f.y+3*Math.sin(time*4));
  dot(0,0,23+Math.sin(time*6)*2,'#ffda5955');dot(0,0,18,gold);dot(0,0,16,'#402457');
  portrait(c,f.face);if(f.first)crown(0,-21,1.35);
  box(-16,17,32,14,'#201538',7);label('+'+f.value,0,28,11,gold);c.restore();continue
 }
 if(f.festival){dot(f.x,f.y,11,'#ffda5255');bead(f.x,f.y,7,'#ffbb12');dot(f.x,f.y,2,white);continue}
 if(f.star){
   const r=8+2*Math.sin(6*time+f.x);
   if(f.dx&&time-f.born<.35){
    const v=Math.sin((time-f.born)/.35*Math.PI);
    dot(f.x+v*f.dx,f.y+v*f.dy,3,'#fff1b7')
   }
   dot(f.x,f.y,r+4,'#ffcf5033');
   box(f.x-r,f.y-1,2*r,2,'#fff5b6cc');box(f.x-1,f.y-r,2,2*r,'#fff5b6cc')
  }
  if(f.dropped){
   c.strokeStyle=gold;c.lineWidth=1.3;c.beginPath();c.arc(f.x,f.y,8+Math.sin(time*6),0,tau);c.stroke()
  }
  const col=lagoon?candy[f.k]:colors[f.k],r=f.r+.35*Math.sin(time*3+f.x);
 if(f.star){
  const a=(time-f.born)*3;c.save();c.translate(f.x,f.y);c.rotate(a);
  c.fillStyle=f.k?'#5aeaff':'#ffd357';c.beginPath();c.moveTo(0,-8);c.lineTo(6,0);c.lineTo(0,8);c.lineTo(-6,0);c.closePath();c.fill();
  c.fillStyle='#fff9';c.fillRect(-2,-4,2,5);c.restore();continue
 }
 if(lagoon||f.star){bead(f.x,f.y,r*1.34,f.star?'#ffb517':col);continue}
 dot(f.x,f.y,r+6,col+'15');dot(f.x,f.y,r+3,col+'35');dot(f.x,f.y,r,col);dot(f.x-.8,f.y-1,r*.42,white)
 }
 for(const f of stars)if(f.x>ox-30&&f.x<ox+360/zoom+30&&f.y>oy-30&&f.y<oy+H/zoom+30)drawStar(f);
 if(ends[1]>time){c.beginPath();c.arc(p.x,p.y,140,0,tau);c.strokeStyle='#55eaff66';c.lineWidth=2;c.stroke()}
 if(finger!==null||ends[0]>time){const st=Math.max(2,Math.round(2.1*thickness(me)));for(let j=0;j<me.body.length;j+=st){const part=me.body[j];dot(part.x,part.y,15*thickness(me),'#ffdc652a')}}
 if(protectedNow()){c.strokeStyle=mint;c.lineWidth=1.5;c.beginPath();c.arc(p.x,p.y,19*thickness(me),0,tau);c.stroke()}
 for(const b of rivals)paint(b);if(!death)paint(me);c.restore();
 const wallDist=Math.min(p.x,p.y,size-p.x,size-p.y);
 if(!death&&wallDist<180){
  const va=clamp((180-wallDist)/180,0,1)*(.22+.14*Math.sin(time*9));
  const vg=c.createRadialGradient(180,cy,90,180,cy,H*.68);
  vg.addColorStop(0,'#ff386000');vg.addColorStop(1,'rgba(255,48,88,'+va.toFixed(2)+')');
  box(0,42,360,H-42,vg)
 }
 const list=ranking();tags(p,cy,list);leaders(list);
 box(277,55,72,72,lagoon?'#143849ad':'#020917d9',10);c.strokeStyle='#6994af';c.lineWidth=1;c.strokeRect(282,60,62,62);
 for(const f of stars)if((f.x-p.x)**2+(f.y-p.y)**2<1500**2)
  dot(282+f.x*62/size,60+f.y*62/size,1.4,powers[f.k][1]);
 for(const b of (death?rivals:[...rivals,me]))dot(282+b.body[0].x*62/size,60+b.body[0].y*62/size,b===me?3:1.4,b===me?mint:pink);
 if(zone){
  const x=282+zone.x*62/size,y=60+zone.y*62/size;
  dot(x,y,5,'#704012');dot(x,y,3.6,gold);
  box(276,184,80,19,'#382514de',9);label('황금 '+Math.ceil(zone.until-time)+'초',316,198,11,gold)
 }
 if(revenge){
  const h=revenge.body[0];label('🎯',282+h.x*62/size,65+h.y*62/size,12)
 }
 if(death){if(watching){box(58,H-79,244,40,'#122039dc',18);label('1위 관전 · 탭하면 부활 메뉴',180,H-54,15,gold)}return}
 feed.forEach((f,i)=>{
  if(f.until<=time)return;
  box(122,79+i*20,150,18,'#05172bc9',9);
  c.save();c.font='bold 10px system-ui';c.fillStyle=white;c.textAlign='center';
  c.fillText(f.line,197,92+i*20,141);c.restore()
 });
 let row=158;
 if(protectedNow())label('보호 '+(started?Math.ceil(shield-time):3)+'초',311,143,12,lagoon?'#0d4053':mint);
 for(let i=0;i<3;i++)if(ends[i]>time){
  const [name,color,duration]=powers[i],left=ends[i]-time;
  box(11,row-12,103,24,'#061223ed',8);label(name+' '+Math.ceil(left)+'초',62,row+3,12,color);
  box(18,row+7,89*left/duration,2,color);row+=28
 }
 const s=stick||{x:78,y:H-86,len:0};
 dot(s.x,s.y,51,'#ffffff45');dot(s.x,s.y,49,'#12335866');
 const jx=s.x+s.len*Math.cos(heading),jy=s.y+s.len*Math.sin(heading);
 dot(jx,jy+2,20,'#14365040');dot(jx,jy,19,'#f6ffffed');dot(jx-5,jy-6,6,white);
 if(!started){box(61,cy+54,238,39,'#040d1cde',19);label(shield?'밀어서 부활 · 3초 보호':'누르고 밀어서 출발',180,cy+80,16,mint)}
 guideLeader(list[0],p,cy,row);
 const low=me.body.length<minimum+2;
 if(boost.disabled!==low){boost.disabled=low;boost.textContent=low?'충전 필요':'가속'}
 box(136,H-45,88,30,'#09283da6',15);label('길이 '+me.body.length,180,H-25,14)
 }}
}

function city(){
 const canvas=c.canvas,[name,N,accent,lawn,water,asphalt]=cities[district],S=N*300,blocks=[],items=[],falling=[];
 root.querySelector('nav b').textContent=name;
 const kinds=['화분','가로수','자동차','주택','상가','고층 빌딩'],limits=[8,16,25,38,57,82];
 const walls=[['#ec895f','#2594ae','#8077bd','#d59345','#5293c6'],['#236988','#ef9459','#28a6a7'],['#c65e41','#d0925b','#a05b48'],['#537993','#819ddb','#cb6480'],['#9556bc','#2d6ac3','#008ca0','#bc477d'],
 ['#fa8566','#49bed9','#fcbd50'],['#ac5439','#df984a','#558e8a'],
 ['#667993','#ff932f','#39759b'],['#39536a','#934733','#267466'],
 ['#4287de','#8868da','#21c5cb']][district];
 const mid=Math.floor(N/2),start=mid*300+150;
 let x=start,y=start,H=600,r=12,area=144,zoom=1,stick=null,level=0,count=0,elapsed=0;
 let seed=7711+district*87;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function put(X,Y,k,scale=1,tall=1){
  const width=scale*(k<3?1:.78+random()*.39),height=scale*tall*(k<3?1:.74+random()*.66);
  const need=limits[k]*width;
  items.push({x:X,y:Y,k,width,height,need,top:[18,40,20,41,61,136][k]*height,
   edge:[6,7,20,28,36,40][k]*width,col:walls[Math.floor(random()*walls.length)]})
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const X=i*300+150,Y=j*300+150,dx=i-mid,dy=j-mid,center=!dx&&!dy;
  const ring=Math.max(Math.abs(dx),Math.abs(dy));
  const canal=!center&&[false,i===2||i===5,dx===Math.round(Math.sin(j)*1.6)+1,
    (i%3===1||j%3===1)&&ring>1,ring===3,i<2||j===0,(i+j)%4===0||i===0,j%4===0,i===2||i===6,ring===2&&dx*dy!==0][district];
  const park=center||[ (i+2*j)%7===0,j===0,i===0,j===mid,Math.abs(dx)===Math.abs(dy),i===2,j===2,(i+j)%9===0,dx===0||dy===0,ring===4][district];
  const bridge=canal&&(j%3===1||i===mid||!dy);
  blocks.push({X,Y,park,canal,bridge});
  if(canal){
   if(bridge)put(X,Y,2);
   else if((i+j)%2===0){put(X,Y,4,1.15,1);items.at(-1).ship=true}
   continue
  }
  const landmark=!park&&ring>1&&((i+j*3)%5===0||i===N-1&&j===N-1);
  if(landmark){
   put(X,Y,5,1.45+random()*.42,1.25);
   const icon=items.at(-1);icon.need=155;icon.landmark=true;
   if(district===3&&(i+j)%2===0){icon.plane=true;icon.top=27}
  }
  for(const a of [-1,1])for(const b of [-1,1]){
   put(X+a*96,Y+b*96,0);
   if(!landmark)put(X+a*96,Y+b*44,1);
   if(park&&!center)put(X+a*49,Y+b*53,1);
   if(!park&&!landmark){
    const k=[ring<=2?3:4,dy>0?3:4,3,4,5,3,3,4,3,5][district];
    put(X+a*44,Y+b*48,random()<.55?k:3+Math.floor(random()*3))
   }
  }
  if(park||district===1)for(let m=-1;m<=1;m++)put(X+m*64,Y+103,0);
  put(X-43,Y-135,2);if(!park)put(X+72,Y+135,2)
 }
 for(const o of items)if(!o.k){
  o.prop=Math.floor(random()*4);o.top=[18,36,30,11][o.prop]
 }
 for(let i=0;i<10;i++)put(x+52*Math.cos(i*tau/10),y+52*Math.sin(i*tau/10),0);
 // Rounded rectangular lanes keep vehicles and walkers on their own block.
 const people=[];
 function follow(o){
  const {X,Y,half,bend}=o.route,L=2*(half-bend),side=L+bend*Math.PI/2;
  const s=((o.dist%(side*4))+side*4)%(side*4),edge=Math.floor(s/side),z=s-edge*side;
  const a=edge*Math.PI/2,t=Math.max(0,z-L)/bend;
  const u=z<=L?z-L/2:L/2+bend*Math.sin(t),v=-half+bend*(1-Math.cos(t));
  o.x=X+u*Math.cos(a)-v*Math.sin(a);o.y=Y+v*Math.cos(a)+u*Math.sin(a);
  o.yaw=a+t+(o.sign<0?Math.PI:0)
 }
 for(const b of blocks){
  if(b.canal)continue;
  for(let j=0;j<3;j++){
   const o={k:6,col:['#fc645e','#2c5bb0','#ffc031','#965ee8'][(j+b.X/10+b.Y/10)%4],
    width:1,height:1,top:21,edge:5,route:{...b,half:117,bend:7},dist:j*302+random()*100,sign:j===2?-1:1,pace:19+random()*13};
   o.leave=.4+.31*random()**1.6;follow(o);people.push(o)
  }
 }
 for(const o of items)if(o.k===2){
  const X=Math.floor(o.x/300)*300+150,Y=Math.floor(o.y/300)*300+150;
  const b=blocks[Math.floor(Y/300)*N+Math.floor(X/300)];
  o.style=Math.floor(random()*5);o.top=[19,25,21,23,22][o.style];o.sign=1;o.pace=48+random()*14;
  if(b.canal){o.bridgeX=X;continue}
  o.route={X,Y,half:137,bend:18};o.dist=o.y<Y?76:724;follow(o)
 }
 // Distribute marked cars across districts without adding extra traffic.
 const cars=items.filter(o=>o.k===2);
 for(let i=0;i<cars.length;i+=9){
  const o=cars[i+Math.floor(random()*Math.min(9,cars.length-i))];
  o.power=['dash','giant','magnet'][i%5%3];o.col={dash:'#ffce25',giant:'#ce60ff',magnet:'#34ffca'}[o.power]
 }
 const effects={dash:0,giant:0,magnet:0};
 const debris=[];
 let protection=3,combo=0,lastKill=-10,prevLv=1,lvPulse=0,lvRing=0;
 const lv=n=>Math.min(30,1+Math.floor(Math.log(Math.max(12,n)/12)*9.9));
 function burst(o,lim=18){
  for(let i=0;i<lim&&debris.length<108;i++){
   const a=random()*tau,w=random()*(o.edge||6);
   debris.push({x:o.x+Math.cos(a)*w,y:o.y+Math.sin(a)*w,z:random()*(o.top||10)*.55,
    vx:Math.cos(a)*65,vy:Math.sin(a)*65,t:elapsed,col:i%3?i%2?'#ffdc84':'#b4edff':'#fff4de'})
  }
 }
 function clash(){
  const me={x,y,r,safe:protection},all=[me,...bots];
  for(const big of all)for(const small of all){
   if(elapsed<big.safe||elapsed<small.safe||big.r<small.r*1.25||Math.hypot(big.x-small.x,big.y-small.y)>big.r-small.r*.35)continue;
   if(big===me){
    combo=elapsed-lastKill<7?combo+1:1;lastKill=elapsed;
    add(combo*100+Math.round(small.r));say(small.name+' 흡수! ×'+combo);hub.buzz(35)
   }else big.points+=100+Math.round(small.r);
   const X=big.x<S/2?S-150:150,Y=big.y<S/2?S-150:150;
   const newOwner=big===me?null:big;
   for(const o of falling)if(small===me?!o.owner:o.owner===small)o.owner=newOwner;
   if(small===me){
    x=X;y=Y;area=144;r=12;level=0;effects.dash=effects.giant=effects.magnet=0;
    protection=elapsed+4;stick=null;say('흡수됐어요 · 4초 보호')
   }else Object.assign(small,{x:X,y:Y,r:12,area:144,target:null});
   small.safe=elapsed+4
  }
 }let giantStart=0;
 const baseRadius=()=>Math.min(230,Math.sqrt(area));
 function radius(){
  const remaining=effects.giant-elapsed;
  return baseRadius()*(1+clamp(Math.min(remaining,elapsed-giantStart)/.25,0,1))
 }
 const bots=duel?[{name:'루비',color:'#ff617b'},{name:'민트',color:'#54f8d1'}]:[];
 bots.forEach((b,i)=>{
  const side=i?1:-1;
  Object.assign(b,{x:start+side*80,y:start-side*36,safe:3,r:12,area:144,points:0,think:0})
 });
 function compete(b,dt){
  if(!b.target||b.target.taken||elapsed>=b.think){
   let best=Infinity;b.target=null;
   for(const o of items){
    if(o.need>b.r)continue;
    const cost=Math.hypot(o.x-b.x,o.y-b.y)/(1+o.k*.29);
    if(cost<best){best=cost;b.target=o}
   }
   b.think=elapsed+.3
  }
  let target=b.target;
  const dist=Math.hypot(x-b.x,y-b.y);
  if(dist<r+200&&r>b.r*1.25)target={x:clamp(2*b.x-x,0,S),y:clamp(2*b.y-y,0,S)};
  else if(dist<b.r+155&&b.r>r*1.25&&elapsed>protection)target={x,y};
  if(!target)return;
  const dx=target.x-b.x,dy=target.y-b.y;
  const f=Math.min(1,dt*(80+b.r*1.12)/Math.max(1,Math.hypot(dx,dy)));
  b.x+=dx*f;b.y+=dy*f
 }
 let heli=null;
 function traffic(dt){
  for(const b of bots)compete(b,dt);
  const holes=[{x,y,r},...bots],loss=count/total;
  function interval(o){
   const wait=(o.wait||0)+dt;
   if(wait<.12&&!holes.some(h=>Math.abs(h.x-o.x)<h.r+420&&Math.abs(h.y-o.y)<h.r+420)){
    o.wait=wait;return 0
   }
   o.wait=0;return wait
  }
  for(const o of cars)if(!o.taken){
   const delta=interval(o);if(!delta)continue;
   const flee=holes.some(h=>{
    const dx=o.x-h.x,dy=o.y-h.y;
    return Math.hypot(dx,dy)<h.r+96&&dx*Math.cos(o.yaw||0)+dy*Math.sin(o.yaw||0)>0
   });
   o.boost=Math.max(flee?1:0,(o.boost||0)-delta*2);
   const step=o.pace*(1+.85*o.boost)*delta;
   if(o.route){o.dist+=step;follow(o)}
   else{
    o.x+=o.sign*step;
    if(Math.abs(o.x-o.bridgeX)>120){o.sign=-Math.sign(o.x-o.bridgeX);o.yaw=o.sign<0?Math.PI:0}
   }
  }
  const danger=falling.filter(b=>b.k>=3);
  for(let i=people.length-1;i>=0;i--){
   const o=people[i],delta=interval(o);if(!delta)continue;
   let gap=Infinity,hx,hy;
   for(const h of holes){
    const d=Math.hypot(o.x-h.x,o.y-h.y)-h.r;
    if(d<gap){gap=d;hx=h.x;hy=h.y}
   }
   if(gap<0){people.splice(i,1);continue}
   const alarm=danger.find(b=>Math.hypot(b.x-o.x,b.y-o.y)<145);
   if(alarm){if(gap>65){hx=alarm.x;hy=alarm.y}}
   if(loss>=o.leave||alarm){
    // Continue along the current sidewalk to the nearest exit or canal shelter.
    if(!o.exit){
     const horizontal=Math.abs(Math.cos(o.yaw))>.7;
     const pos=horizontal?o.x:o.y;
     let sign=pos<S/2?-1:1;
     if(gap<90||alarm)sign=Math.sign(pos-(horizontal?hx:hy))||sign;
     o.exit=horizontal?'x':'y';o.dir=sign;
     o.yaw=horizontal?(sign>0?0:Math.PI):sign*Math.PI/2
    }
    const step=delta*(100+o.pace);
    o.dist+=step;o[o.exit]+=step*o.dir;
    const cell=blocks[Math.floor(o.y/300)*N+Math.floor(o.x/300)];
    if(o.x<0||o.y<0||o.x>=S||o.y>=S||cell?.canal)people.splice(i,1);
    continue
   }
   const near=gap<(loss>=.2?145:65);
   if(near&&(!o.turn||elapsed>o.turn)&&((hx-o.x)*Math.cos(o.yaw)+(hy-o.y)*Math.sin(o.yaw)>0)){
    o.sign*=-1;o.turn=elapsed+.85
   }
   o.dist+=o.sign*o.pace*(near?2.8:loss>=.2?1.65:1)*delta;follow(o)
  }
  if(loss>=.45&&people.length){
   if(!heli)heli={x:x-350,y:y+120};
   if(!people.includes(heli.target)){
    const range=o=>Math.hypot(o.x-x,o.y-y);
    heli.target=people.reduce((a,b)=>range(a)<range(b)?a:b)
   }
   const t=heli.target,dx=t.x-heli.x,dy=t.y-heli.y,d=Math.hypot(dx,dy);
   const rate=Math.min(1,dt*360/Math.max(1,d));
   heli.x+=dx*rate;heli.y+=dy*rate;
   if(d<15){people.splice(people.indexOf(t),1);heli.flash=elapsed+.6}
  }else if(heli){heli.y-=350*dt;if(heli.y<0)heli=null}
 }
 function drawRescue(){
  if(!heli)return;
  const [u,v]=project(heli.x,heli.y,115),[a,b]=project(heli.x,heli.y);
  c.save();
  c.fillStyle='#ffe99040';c.beginPath();c.moveTo(u,v);c.lineTo(a-12,b);c.lineTo(a+12,b);c.fill();
  c.translate(u,v);c.scale(.85,.85);
  box(-30,-4,29,5,'#ff653d',2);box(-32,-11,5,13,white,2);
  box(-10,-11,29,19,white,9);box(6,-9,12,11,'#19516d',5);
  box(-6,-4,10,3,'#ed4033');box(-3,-7,4,9,'#ed4033');
  box(-10,9,28,2,'#163443');box(1,-15,4,5,'#163443');
  const blade=28*Math.cos(elapsed*26);
  box(3-Math.abs(blade),-16,2*Math.abs(blade)+1,2,'#163443');
  dot(-30,-11,2,white);
  if(heli.flash>elapsed)label('구조 완료',0,-22,13,white);
  c.restore()
 }
 function standings(){
  return [{name:'나',points:score,color:white,x,y},...bots].sort((a,b)=>b.points-a.points)
 }
 function scoreboard(){
  box(7,45,346,30,'#091424ed',12);
  standings().forEach((b,i)=>label((i?'#'+(i+1):'♛')+' '+b.name+' '+b.points,64+i*116,65,12,b.color));
  
  box(278,83,73,73,'#0c173cd9',8);
  for(const b of standings())dot(284+61*b.x/S,89+61*b.y/S,3.6,b.color)
 }
 const total=items.length;
 const finale=!duel&&items.find(o=>o.landmark&&!o.plane);
 if(finale){
  finale.need=Infinity;finale.height=2.4;finale.width=1.95;finale.top=326;finale.edge=78;
 }
 // Rotate the camera around the vertical axis and pitch it toward the street.
 // World Z is height. Perspective division uses depth along the camera axis.
 const ca=Math.cos(.43),sa=Math.sin(.43),pitch=.79,slope=Math.sqrt(1-pitch*pitch);
 let cy,focal;
 function project(X,Y,Z=0){
  const dx=X-x,dy=Y-y,u=dx*ca-dy*sa,v=dx*sa+dy*ca;
  const depth=v*slope+Z*pitch;
  const k=zoom*focal/Math.max(focal*.16,focal-depth*zoom);
  return [180+u*k,cy+(pitch*v-slope*Z)*k,depth]
 }
 function clipPoly(worldPts){
  const maxD=focal*.84/Math.max(.05,zoom);
  const cam=worldPts.map(([X,Y,Z=0])=>{
   const dx=X-x,dy=Y-y,u=dx*ca-dy*sa,v=dx*sa+dy*ca;
   return [u,v,Z,v*slope+Z*pitch]
  });
  const out=[];
  for(let i=0;i<cam.length;i++){
   const a=cam[i],b=cam[(i+1)%cam.length],ain=a[3]<=maxD,bin=b[3]<=maxD;
   if(ain)out.push(a);
   if(ain!==bin){
    const t=(maxD-a[3])/(b[3]-a[3]);
    out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,maxD])
   }
  }
  if(out.length<3)return null;
  return out.map(([u,v,Z,d])=>{
   const k=zoom*focal/Math.max(focal*.16,focal-d*zoom);
   return [180+u*k,cy+(pitch*v-slope*Z)*k,d]
  })
 }
 function polygon(points,color,seam=false){
  if(!points||points.length<3)return;
  c.beginPath();for(const p of points)c.lineTo(p[0],p[1]);c.closePath();
  c.fillStyle=color;c.fill();
  if(seam){c.strokeStyle=color;c.lineWidth=.55;c.stroke()}
 }
 function floor(X,Y,w,d,color){
  polygon(clipPoly([[X,Y,0],[X+w,Y,0],[X+w,Y+d,0],[X,Y+d,0]]),color)
 }
 function disc(X,Y,w,d,col,n=28){
  const pts=[];for(let i=0;i<n;i++)pts.push([X+w*Math.cos(i*tau/n),Y+d*Math.sin(i*tau/n),0]);
  polygon(clipPoly(pts),col)
 }
 function shade(hex,s){
  const v=parseInt(hex.slice(1),16);
  return 'rgb('+[16,8,0].map(k=>Math.min(255,Math.round((v>>k&255)*s))).join(',')+')'
 }
 // Shared local-space meshes for each object type and palette.
 const meshes=new Map();
 function mesh(o){
  const gait=o.k===6?Math.round(Math.sin(o.dist*.31)*2):0;const key=[o.k,o.col,gait,o.ship,o.plane,o.landmark,o.style,o.prop].join(':');if(meshes.has(key))return meshes.get(key);
  const faces=[],k=o.k;
  function face(col,...pts){faces.push({col,pts})}
  function prism(X,Y,z,w,d,h,col){
   const a=X-w/2,b=X+w/2,l=Y-d/2,m=Y+d/2,t=z+h;
   face(shade(col,.96),[a,m,z],[b,m,z],[b,m,t],[a,m,t]);
   face(shade(col,.68),[b,m,z],[b,l,z],[b,l,t],[b,m,t]);
   face(shade(col,.77),[a,l,z],[a,m,z],[a,m,t],[a,l,t]);
   face(shade(col,.84),[b,l,z],[a,l,z],[a,l,t],[b,l,t]);
   face(shade(col,1.19),[a,l,t],[b,l,t],[b,m,t],[a,m,t])
  }
  function crown(z,r,col){
   const pt=(i,h,w)=>[Math.cos(i*tau/8)*w,Math.sin(i*tau/8)*w,h];
   for(let i=0;i<8;i++){
    const color=shade(col,.78+.24*Math.sin(i*tau/8)+.12);
    face(color,pt(i,z,r),pt(i+1,z,r),pt(i+1,z+r*.73,r*.7),pt(i,z+r*.73,r*.7));
    face(shade(col,1.14),pt(i,z+r*.73,r*.7),pt(i+1,z+r*.73,r*.7),[0,0,z+r*1.15])
   }
  }
  if(o.ship&&district===6){
   prism(0,0,0,70,26,12,'#864932');prism(0,0,12,76,29,3,'#f1bb65');
   prism(0,0,15,3,3,42,'#5e382c');
   face('#fff0c5',[-22,0,20],[21,0,20],[0,0,56])
  }else if(o.ship){
   prism(0,0,0,72,25,9,'#1b3652');prism(0,0,9,76,28,5,'#f56342');
   prism(-16,0,14,24,22,15,'#ffffff');prism(-16,0,21,25,23,4,'#2382b0');
   for(let j=0;j<3;j++)prism(3+j*11,0,14,10,20,10,['#fbaf31','#169681','#346dc7'][j])
  }else if(o.plane){
   prism(0,0,4,68,11,10,'#ecf4ff');prism(2,0,8,13,68,4,'#c2d7ed');
   prism(-26,0,9,9,27,3,o.col);prism(-28,0,12,9,3,12,o.col);
   for(const j of [-1,1])prism(5,15*j,4,16,7,6,'#4f647f')
  }else if(k===6){
   for(const side of [-1,1]){
    prism(side*gait,side*1.65,0,3,2.6,7,'#233153');
    prism(-side*gait,side*4,7,2,2,5,'#efad7d')
   }
   prism(0,0,6,5,7,8,o.col);prism(0,0,14,6,6,5,'#f5bd89');
   prism(-.6,0,18,7,7,3,'#422933')
  }else if(k===0){
   if(o.prop===1){
    prism(0,0,0,7,7,2,'#526678');prism(0,0,2,2,2,25,'#435475');
    prism(0,0,27,7,7,7,'#fff2ae');prism(0,0,34,9,9,2,'#344569')
   }else if(o.prop===2){
    prism(0,0,0,2,2,18,'#414362');prism(0,0,18,6,5,12,'#1e2941');
    for(let j=0;j<3;j++)prism(0,3,20+j*4,3,1,3,['#48ff92','#ffc832','#ff574a'][j])
   }else if(o.prop===3){
    prism(0,0,0,12,5,5,'#95512e');prism(0,-3,5,13,2,6,'#f39950')
   }else{prism(0,0,0,9,9,7,'#bd6045');prism(0,0,6,11,11,2,'#ffb779');crown(8,6,'#38ae63');prism(0,0,14,5,5,4,'#ff627e')}
  }else if(k===1){
   prism(0,0,0,6,6,20,'#905b49');crown(15,14,'#269d68');crown(26,11,'#73bd4c')
  }else if(k===2){
   for(const i of [-12,12])prism(i,0,0,7,21,7,'#25344d');
   prism(0,0,3,38,20,8,o.col);prism(-2,0,11,22,17,6,'#294665');prism(-2,0,17,18,18,2,o.col);
   if(o.style===1)prism(-7,0,11,24,20,14,'#f6ecda');
   if(o.style===2){prism(0,0,18,5,13,3,'#ff4154');prism(0,4,18,5,6,3,'#408aff')}
   if(o.style===3){prism(0,0,10,38,19,10,'#344e6c');prism(0,0,20,39,20,3,'#ffbb27')}
   if(o.style===4)prism(0,0,19,5,8,3,'#ffda39');
   for(const i of [-6,6])prism(19,i,6,1,5,3,'#fff5af')
  }else{
   const a=[0,0,0,18,25,28][k],h=[0,0,0,24,50,104][k],wall=k===3?'#fff1cc':o.col;
   prism(0,0,0,2*a,2*a,h,wall);
   if(district===8){
    for(let j=0;j<4;j++)prism(0,0,h+j*4,2*a+8-j*7,2*a+8-j*7,4,j?'#334457':'#ad4434')
   }else if(k===3){
    for(const s of [-1,1]){
     face(shade(o.col,s===1?1.1:.72),[-21,s*21,h],[21,s*21,h],[21,0,h+17],[-21,0,h+17]);
     face(shade(o.col,.65),[s*21,-21,h],[s*21,21,h],[s*21,0,h+17])
    }
   }else{
    prism(0,0,h,2*a+3,2*a+3,4,'#e6e8ee');prism(-4,0,h+4,19,16,7,'#9aaec6');
    if(o.landmark){
     const tone=['#ffca48','#5af8e7','#f5594d','#a185ff','#ff79bc','#ffe988','#cd6940','#ffa833','#e74835','#35ffff'][district];
     for(let i=0;i<=district%5;i++)prism(0,0,h+5+i*5,44-i*7,44-i*7,4,tone)
    }
    if(k===5){prism(-3,0,h+11,2,2,17,'#42506a');prism(-3,0,h+28,4,4,4,'#ff526b')}
   }
   for(let z=9;z<h-5;z+=13){
    for(const side of [-1,1]){
     const v=side*(a+.25),glass=district===4||district===9?(z%2?'#ffe088':'#59dafa'):k===3?'#417793':'#285875';
     for(const [u,b] of [[-a+4,-2],[2,a-4]]){
      face(glass,[u,v,z],[b,v,z],[b,v,z+7],[u,v,z+7]);
      face('#8dcde0',[v,u,z],[v,b,z],[v,b,z+7],[v,u,z+7])
     }
    }
   }
   if(k>3){
    for(let i=0;i<3;i++)prism(12,i*7-8,h+4,12,6,2,'#4577a3');
    prism(0,a,11,2*a,5,2,district===9?'#50ffed':'#ffdf95')
   }
   prism(0,a,0,9,2,10,'#293d57')
  }
  meshes.set(key,faces);return faces
 }
 function model(o,submerged=false){
  const t=o.t||0,k=o.k,angle=o.axis||0,u=Math.cos(angle),v=Math.sin(angle);
  const tilt=t?o.tilt:o.rock||0,sin=Math.sin(tilt),cos=Math.cos(tilt);
  const drift=t?o.travel*clamp(.22*Math.sin(tilt)+o.drop/o.edge*.8,0,1):0;
  const X=o.x+u*drift,Y=o.y+v*drift,height=o.top;
  const base=project(X,Y);
  if(base[0]<-180||base[0]>540||base[1]<-80||base[1]>H+height*zoom+120)return;
  // Small distant props use a shaded silhouette at their projected size.
  if(!t&&!o.rock&&zoom<.48&&k<2){
   const [u,v]=base,z=zoom*focal/Math.max(focal*.16,focal-base[2]*zoom);
   box(u-2*z,v-17*z,4*z,18*z,'#99583b');
   dot(u,v-10*z,(k?14:6)*z,'#19875a');
   dot(u-2*z,v-(k?17:12)*z,(k?11:4)*z,k?'#72c95c':'#ff7381');return
  }
  const yaw=o.yaw||0,cs=Math.cos(yaw),sn=Math.sin(yaw);
  function transform([a,b,z]){
   if(yaw)[a,b]=[a*cs-b*sn,a*sn+b*cs];
   a*=o.width;b*=o.width;z*=o.height;
   const along=a*u+b*v,cross=b*u-a*v;
   const forward=along*cos+z*sin;
   return [X+forward*u-cross*v,Y+forward*v+cross*u,z*cos-along*sin-(o.drop||0)]
  }
  const visible=[];
  const detail=zoom*o.width;
  for(const face of mesh(o)){
   if(detail<.26&&k>=3&&face.pts[0][2]>0&&face.pts[0][2]===face.pts[1][2]&&face.pts[2][2]-face.pts[0][2]===7)continue;
   let points=face.pts.map(transform);
   if(t&&!submerged){
    const clipped=[];
    for(let i=0;i<points.length;i++){
     const a=points[i],b=points[(i+1)%points.length];
     if(a[2]>=0)clipped.push(a);
     if((a[2]<0)!==(b[2]<0)){
      const s=a[2]/(a[2]-b[2]);clipped.push([a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s,0])
     }
    }
    points=clipped;if(points.length<3)continue
   }
   const pts=points.map(p=>project(...p));
   const [a,b,d]=pts;
   if(!t&&k!==3&&((b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]))<0&&face.pts[0][2]===0)continue;
   visible.push({pts,col:face.col,depth:pts.reduce((s,p)=>s+p[2],0)/pts.length})
  }
  const top=project(X,Y,height);
  if(submerged)c.globalAlpha=.52*clamp(1-o.drop/(height+o.edge),0,1);
  if(!t&&base[1]>cy&&top[1]<cy+r*zoom&&Math.abs(base[0]-180)<(r+limits[k])*zoom)c.globalAlpha=.38;
  for(const face of visible.sort((a,b)=>a.depth-b.depth))polygon(face.pts,face.col,detail>.48||!!t);
  c.globalAlpha=1
 }
 function move(a,b){
  if(!stick)return;
  const dx=a-stick.x,dy=b-stick.y,d=Math.hypot(dx,dy)||1;
  stick.v=dx/d*Math.min(1,d/37);stick.u=dy/d*Math.min(1,d/37);
  if(d>48){stick.x=a-48*dx/d;stick.y=b-48*dy/d}
 }
 function closest(){
  let best=Infinity,target;
  for(const o of items)if(o.need<=r){
   const d=(o.x-x)**2+(o.y-y)**2;
   if(d<best){best=d;target=o}
  }
  return target
 }
 function tick(dt){
  if(stick){
   const speed=(109+baseRadius()*1.68)*clamp(.84/zoom,1,1.45)*(elapsed<effects.dash?1.6:1);
   const u=stick.u/pitch,rate=dt*speed/Math.max(1,Math.hypot(stick.v,u));
   x=clamp(x+(ca*stick.v+sa*u)*rate,0,S);y=clamp(y+(ca*u-sa*stick.v)*rate,0,S)
  }
  elapsed+=dt;r=radius();traffic(dt);if(duel)clash();
  while(debris.length&&elapsed-debris[0].t>.65)debris.shift();
  // Model loss of support at the rim with a damped angular spring.
  for(let i=items.length-1;i>=0;i--){
   const o=items[i];
   if(elapsed<effects.magnet&&o.k<2){
    const d=Math.hypot(x-o.x,y-o.y);
    if(d<r+140&&d>r){const f=Math.min(1,dt*260/d);o.x+=(x-o.x)*f;o.y+=(y-o.y)*f}
   }
   const margin=o.edge+53;
   if(!o.rock&&(Math.abs(x-o.x)>r+margin||Math.abs(y-o.y)>r+margin)&&
      (!bots.length||!bots.some(b=>Math.abs(b.x-o.x)<=b.r+margin&&Math.abs(b.y-o.y)<=b.r+margin)))continue;
   let owner=null,dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);
   for(const b of bots){
    if(b.r<o.need)continue;
    const dist=Math.hypot(b.x-o.x,b.y-o.y);
    if(dist>b.r-o.edge*.13||!owner&&r>=o.need&&d<=r-o.edge*.13&&d/r<=dist/b.r)continue;
    if(owner&&d/owner.r<=dist/b.r)continue;
    owner=b;dx=b.x-o.x;dy=b.y-o.y;d=dist
   }
   const reach=owner?owner.r:r;
   const pull=clamp((reach-85)/90,0,1)*clamp(1-(d-reach-o.edge)/52,0,1);
   if(d>reach+o.edge&&!o.rock&&!pull)continue;
   if(pull&&o.k<2&&d>reach){
    o.x+=dx/d*pull*dt*65;o.y+=dy/d*pull*dt*65
   }
   const support=clamp((reach+o.edge-d)/(o.edge*1.7),0,1);
   const eligible=reach>=o.need;
   if(support||pull)o.axis=Math.atan2(dy,dx);
   const goal=pull*.085*Math.sin(elapsed*17+o.x)+support*support*(eligible?.39:.065)*Math.min(1,reach/o.edge);
   o.spin=(o.spin||0)+(goal-(o.rock||0))*190*dt;
   o.spin*=Math.exp(-6*dt);o.rock=(o.rock||0)+o.spin*dt;
   if(!support&&Math.abs(o.rock)<.002&&Math.abs(o.spin)<.02)o.rock=o.spin=0;
   if(!eligible||d>reach-o.edge*.13)continue;
   o.taken=true;items.splice(i,1);
   falling.push({...o,owner,t:0,tilt:o.rock,spin:o.spin+.6,drop:0,speed:0,
     axis:Math.atan2(dy,dx),travel:Math.min(d,o.edge*.88),hits:0,
     brace:(o.k>=3?.24:o.k===2?.15:.05)*clamp(1-(reach-d)/o.edge*.45,.15,1),
     rebound:0,contact:clamp(1-(reach-d)/o.edge,0,1)})
  }
  for(let i=falling.length-1;i>=0;i--){
   const o=falling[i],heavy=o.k>=3;
   const center=o.owner||{x,y,r};
   // Objects already below the lip are constrained by the moving shaft.
   const dist=Math.hypot(o.x-center.x,o.y-center.y);
   if(dist>center.r-o.edge*.2){
    const f=(center.r-o.edge*.2)/dist;
    o.x=center.x+(o.x-center.x)*f;o.y=center.y+(o.y-center.y)*f
   }
   for(let left=dt;left>0;left-=.008){
    const h=Math.min(.008,left);
    o.t+=h;
    // Pivot on the supported edge, then release the load in short slips.
    if(o.t<o.brace||o.rebound>0){
     o.rebound=Math.max(0,o.rebound-h);
     const target=o.hits?.25+.18*o.hits:.48;
     o.spin+=h*((target-o.tilt)*85-o.spin*6);
     o.tilt+=o.spin*h;
     if(!o.hits)o.drop=-o.edge*.28*Math.sin(o.tilt);
     continue
    }
    o.spin+=h*(heavy?6:12)*Math.cos(o.tilt);
    o.tilt+=o.spin*h;
    o.speed+=h*(heavy?460:630);
    o.drop+=o.speed*h;
    // Two successive corners catch on the rim. Restitution loses energy.
    const stop=o.edge*(o.hits===0?.16:.55);
    if(o.hits<(o.contact<=0?0:heavy||o.k===2?2:1)&&o.drop>=stop&&o.speed>0&&o.travel>0){
     o.drop=stop;o.speed*=-.48;o.spin=-Math.abs(o.spin)*.72;o.hits++;
     o.rebound=(heavy?.12:o.k===2?.085:.035)*o.contact;
     o.yaw=(o.yaw||0)+(o.hits===1?1:-1)*.14*o.contact;
     if(!o.owner&&time-lastSound>.085){hub.clack(heavy?o.landmark?95:175:o.k===2?365:780);fiveAudio.crumble(!!o.landmark||o.k>=4);if(heavy)kick(o.landmark?8:3.5);lastSound=time;if(heavy){burst(o);hub.buzz(o.landmark?48:15)}}
    }
    o.tilt=clamp(o.tilt,-.23,1.44)
   }
   if(o.drop<o.top*Math.cos(o.tilt)+o.edge*Math.abs(Math.sin(o.tilt))+2)continue;
   falling.splice(i,1);count++;
   if(finale&&count===total-1){
    finale.need=155;say('마지막 타워를 삼키세요!');hub.buzz(32)
   }
   if(count>=total*.8)people.length=0;
   const points=Math.round([1,3,6,15,30,60][o.k]*o.width*o.height);
   if(o.owner){
    const b=o.owner;b.points+=points;b.area+=o.need**2*(b.area<625?.32:.095);b.r=Math.min(230,Math.sqrt(144+(b.area-144)*.9));continue
   }
   add(points);fiveAudio.gulp(o.k);
   if(o.landmark){burst(o,18);kick(9);say('랜드마크 흡수!');hub.buzz(60)}
   else{burst(o,o.k>=3?8:5);if(o.k>=3)kick(3.5)}
   if(o.power){
    const fast=o.power==='dash';fiveAudio.power();
    if(o.power==="giant"&&effects.giant<=elapsed)giantStart=elapsed;
    effects[o.power]=elapsed+(o.power==="giant"?4:6);
    say(fast?'터보 가속!':o.power==='magnet'?'자석 6초!':'거대화!');hub.buzz(20)
   }
   area+=o.need**2*(level<2?.32:.095);r=radius();
   const curLv=lv(baseRadius());
   if(curLv>prevLv){prevLv=curLv;lvPulse=1;lvRing=1;burst({x,y,edge:r*.75,top:18},12);fiveAudio.lv();hub.buzz(14)}
   if(level<5&&baseRadius()>=limits[level+1]){level++;say(kinds[level]+'도 꿀꺽!');hub.buzz(18)}
  }
  lvPulse=Math.max(0,lvPulse-dt*2.4);
  lvRing=Math.max(0,lvRing-dt*1.9);
  zoom+=(Math.max(.24,1.65/(1+(r+baseRadius())/72))-zoom)*dt*5;
  if(duel&&(elapsed>=90||count===total)){
   const ranks=standings(),place=1+bots.filter(b=>b.points>score).length;
   end(place+'위 · '+ranks.map(b=>b.name+' '+b.points+'점').join(' / '));return
  }
  if(count===total){
   const seconds=Math.ceil(elapsed);
   campaign.times[district]=Math.min(seconds,campaign.times[district]||Infinity);
   campaign.at=Math.min(district+1,cities.length-1);
   campaign.open=Math.max(campaign.open,campaign.at);
   district=campaign.at;
   try{localStorage.setItem(cityKey,JSON.stringify(campaign))}catch{}
   add(Math.max(0,6000-seconds*10));end(name+' 완료! '+seconds+'초 · '+total+'개')
  }
 }
 let lastSound=-1;
 items.sort((a,b)=>a.y-b.y);
 function draw(){
  if(!canvas.clientWidth||!canvas.clientHeight)return;
  H=Math.round(360*canvas.clientHeight/canvas.clientWidth);
  if(H>0&&canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(360*dpr);canvas.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0)}
  cy=42+(H-42)*.48;focal=Math.max(640,H*1.1);
  sky(water,shade(water,.69));
  for(let j=0;j<88;j++){
   const u=((j*133+elapsed*4-x*zoom)%400+400)%400-20,v=((j*77-y*zoom)%H+H)%H;
   box(u,v,9+j%26,1.6,'#ffffff35',1)
  }
  floor(-10,-10,S+20,S+20,'#f4d6a5');floor(0,0,S,S,asphalt);
  for(const {X,Y,park,canal,bridge} of blocks){
   const p=project(X,Y);
   const pad=240*zoom*focal/Math.max(focal*.16,focal-(p[2]+140)*zoom);
   if(p[0]<-pad||p[0]>360+pad||p[1]<-pad||p[1]>H+pad)continue;
   if(p[0]<-360||p[0]>720||p[1]<-280||p[1]>H+380)continue;
   if(canal){
    floor(X-150,Y-150,300,300,water);
    for(let l=0;l<7;l++){const wx=((l*41+elapsed*18)%240)-120;floor(X+wx,Y-96+(l*73)%187,38,3.2,'#ffffff66')}
    if(bridge){
     floor(X-150,Y-35,300,70,'#f5d69a');floor(X-150,Y-30,300,60,asphalt);
     for(let k=-140;k<150;k+=30)floor(X+k,Y,14,2,gold)
    }
    continue
   }
   floor(X-123,Y-122,246,248,'#364d63');
   floor(X-123,Y-124,246,246,'#dce0d7');floor(X-111,Y-112,222,220,park?lawn:accent);
   floor(X-9,Y-111,18,219,'#f8dcaf');floor(X-111,Y-9,222,18,'#f8dcaf');
   for(let a=-140;a<150;a+=30){floor(X+a,Y-149,14,2,gold);floor(X-149,Y+a,2,14,gold)}
   for(let j=0;j<6;j++)floor(X-143+j*7,Y-117,4,14,white)
  }
  const scene=[];
  for(const o of items){
   const p=project(o.x,o.y);
   const pad=12+(o.edge+o.top*.35)*zoom*1.8;
   if(p[0]<-pad||p[0]>360+pad||p[1]<-pad||p[1]>H+o.top*zoom+pad)continue;
   scene.push(o);
   const w=o.edge;
   if(o.k>=3)polygon(clipPoly([[o.x,o.y-w,0],[o.x+w,o.y,0],[o.x+w,o.y+w,0],[o.x,o.y+w,0],[o.x-o.top*.38,o.y+w-o.top*.23,0],[o.x-o.top*.38,o.y-w-o.top*.23,0]]),'#15204338');
   else if(zoom>=.48||o.k>=2)disc(o.x+w*.38,o.y-w*.24,w,w*.81,'#20375240',10)
  }
  for(const b of bots){
   disc(b.x,b.y,b.r+4,b.r+4,b.color);disc(b.x,b.y,b.r,b.r,'#130e27')
  }
  const hue=portals[portalIndex][1],R=r*zoom;
  c.save();
  c.shadowColor=hue;c.shadowBlur=22;
  disc(x,y,r+4/zoom,r+4/zoom,hue,64);
  c.shadowBlur=0;
  c.save();
  c.translate(180,cy);c.scale(1,slope);
  const g=c.createRadialGradient(0,0,0,0,0,Math.max(4,R*1.04));
  g.addColorStop(0,'#01020e');g.addColorStop(.52,'#0c0824');g.addColorStop(.86,'#1f1a46');g.addColorStop(1,hue);
  c.fillStyle=g;c.beginPath();c.arc(0,0,Math.max(2,R),0,tau);c.fill();
  c.strokeStyle='#ffffff44';c.lineWidth=1.5;c.beginPath();c.arc(0,0,Math.max(2,R*.96),0,tau);c.stroke();
  c.restore();
  if(lvRing>0){
   c.save();c.translate(180,cy);c.scale(1,slope);c.globalAlpha=lvRing;
   c.strokeStyle='#ffe785';c.lineWidth=4*lvRing;c.beginPath();c.arc(0,0,R*(1+(1-lvRing)*1.15),0,tau);c.stroke();c.restore();
  }
  for(let j=0;j<6;j++){
   c.beginPath();
   for(let n=0;n<=32;n++){
    const t=n/32,a=time*(j<3?1.8:-1.2)+j*tau/3+t*1.88;
    const wave=[.02,.07,.1,.035,.06,.09][portalIndex];
    const f=j<3?1.02+wave*Math.sin(n*(portalIndex===2?11:.35)+time*5):.91-t*.59;
    const [u,v]=project(x+r*f*Math.cos(a),y+r*f*Math.sin(a));
    c.lineTo(u,v)
   }
   c.strokeStyle=j<3?'#ffffffbf':hue+'88';c.lineWidth=j<3?1.4:1;c.stroke()
  }
  for(let i=0;i<22;i++){
   const a=i*2.4+time*2,f=(time*.75+i*.618)%1;
   const [u,v]=project(x+r*Math.cos(a)*(1+f*.19),y+r*Math.sin(a)*(1+f*.19),f*(portalIndex===1?50:17));
   c.globalAlpha=1-f;dot(u,v,1+i%3,i%2?hue:white)
  }
  c.restore();
  // The near lip occludes the part of each mesh that has passed below street level.
  for(const hole of [null,...bots]){
   if(!falling.some(o=>o.owner===hole))continue;
   const shaft=hole||{x,y,r};
   c.save();c.beginPath();
   for(let j=0;j<56;j++){
    const a=j*tau/56,[px,py]=project(shaft.x+shaft.r*Math.cos(a),shaft.y+shaft.r*Math.sin(a));
    c.lineTo(px,py)
   }
   c.closePath();c.clip();
   for(const o of falling)if(o.owner===hole&&o.drop>=0)model(o,true);
   c.restore()
  }
  const depth=o=>(o.x-x)*sa+(o.y-y)*ca;
  for(const o of people){
   const [u,v]=project(o.x,o.y);
   if(u<0||u>360||v<42||v>H+25||Math.hypot(o.x-x,o.y-y)<r||bots.some(b=>Math.hypot(o.x-b.x,o.y-b.y)<b.r))continue;
   disc(o.x,o.y,5,3,'#0004',6);scene.push(o)
  }
  scene.push(...falling);scene.sort((a,b)=>depth(a)-depth(b));
  for(const o of scene)model(o);
  for(const o of scene)if(o.power&&!o.taken){
   const [u,v]=project(o.x,o.y,22),fast=o.power==='dash';
   if(u<0||u>360||v<110||v>H-44)continue;
   const color=fast?'#ffdf42':o.power==='magnet'?mint:'#ed9aff',py=v-12+2*Math.sin(elapsed*4);
   dot(u,py,11,color);dot(u,py,9,'#151933');label(fast?'»':o.power==='magnet'?'U':'×2',u,py+4,fast?16:11,color)
  }
  if(finale&&!finale.taken){
   const [u,v]=project(finale.x,finale.y,finale.top);
   if(u>20&&u<340&&v>65&&v<H-50){
    box(u-33,v-17,66,22,'#111733df',9);label(finale.need===Infinity?'★ 마지막':'★ 도전',u,v-2,12,gold)
   }
  }
  for(const p of debris){
   const t=elapsed-p.t,[u,v]=project(p.x+t*p.vx,p.y+t*p.vy,p.z+t*(126-240*t));
   c.globalAlpha=Math.max(0,1-t/.65);dot(u,v,2+t*6,p.col)
  }
  c.globalAlpha=1;
  drawRescue();
  const ly=Math.max(duel?100:68,cy-R*.83-23);
  c.save();c.translate(180,ly-2);const ls=1+lvPulse*.28;c.scale(ls,ls);
  box(-38,-11,76,22,lvPulse>0?'#3a2c0ccc':'#071533b8',11);
  c.strokeStyle=lvPulse>0?'#ffe278':hue+'99';c.lineWidth=1.2;c.beginPath();c.roundRect(-38,-11,76,22,11);c.stroke();
  label((duel&&elapsed<protection?'보호 ':'')+'Lv. '+lv(baseRadius()),0,4,12.5,lvPulse>0?'#fff0a8':white);
  c.restore();
  if(duel&&time<until)label(toast,180,cy+R+34,15,gold);

  for(const b of bots){
   const [u,v]=project(b.x,b.y);
   const visible=u>=24&&u<=336&&v>=105&&v<=H-58&&!(u>252&&v<187);
   let px=u,py=Math.max(90,v-b.r*zoom*.8-17);
   if(!visible){
    const angle=Math.atan2(v-cy,u-180),dx=Math.cos(angle),dy=Math.sin(angle);
    const len=Math.min(145/Math.max(.001,Math.abs(dx)),(dy<0?cy-98:H-76-cy)/Math.max(.001,Math.abs(dy)));
    px=180+dx*len;py=cy+dy*len;
    if(px>245&&py<175)px=243;
    if(b===bots[1]&&Math.abs(px-bots[0].px)<58&&Math.abs(py-bots[0].py)<24)py+=py<cy?26:-26;
    c.save();c.translate(px,py);c.rotate(angle);c.fillStyle=b.color;
    c.beginPath();c.moveTo(33,0);c.lineTo(22,-7);c.lineTo(22,7);c.fill();c.restore()
   }
   if(visible){
    px=clamp(px,32,328);
    if(Math.abs(px-180)<74&&Math.abs(py-ly)<26)py=ly-28;
    if(b===bots[1]&&Math.abs(px-bots[0].px)<62&&Math.abs(py-bots[0].py)<24)py-=26
   }
   b.px=px;b.py=py;
   box(px-30,py-11,60,22,'#101935f2',7);label(b.name+' L'+lv(b.r),px,py+4,11,b.color)
  }
  const target=closest();
  if(target){
   const [tx,ty]=project(target.x,target.y);
   const a=Math.atan2(ty-cy,tx-180),d=r*zoom+24;
   c.save();c.translate(180+Math.cos(a)*d,cy+Math.sin(a)*d);c.rotate(a);label('➤',0,6,19,'#fff989');c.restore()
  }
  box(50,H-52,260,38,'#102338dc',16);
  if(duel)scoreboard();
  let row=H-70;
  for(const power of ['dash','giant','magnet']){
   const left=effects[power]-elapsed;
   if(left<=0)continue;
   const fast=power==='dash',color=fast?'#ffdf42':power==='magnet'?mint:'#ed9aff';
   box(103,row-15,154,26,'#101935ef',8);
   label((fast?'가속 ×1.6':power==='magnet'?'자석':'반경 ×2')+'   '+Math.ceil(left)+'초',180,row+2,13,color);
   box(110,row+6,140*left/(power==='giant'?4:6),3,color);row-=29
  }
  box(62,H-28,236,7,'#080d23',4);
  if(count)box(62,H-28,236*count/total,7,gold,4);
  label('도시 흡수 '+Math.floor(100*count/total)+'%   ·   '+count+' / '+total,180,H-34,12);
  if(stick){dot(stick.x,stick.y,43,'#12244566');dot(stick.x+stick.v*31,stick.y+stick.u*31,18,'#ffffffbb')}
 }
 return {timer(){label(Math.max(0,Math.ceil(90-elapsed))+'초',180,27,16,gold);},down(a,b){stick={x:a,y:b,v:0,u:0}},move,up(){stick=null},cancel(){stick=null},tick,draw}
}
return {cards,names,records,open,stop,back,playing:()=>phase==='play'}
})();
