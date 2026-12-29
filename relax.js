const relax=(()=>{
const atlas=new Image();atlas.src='relax.webp';
const games=[
 ['🔨','와장창','도구를 바꿔 마음껏 깨기','두드리거나 쓸어 보세요. 연쇄는 한 번에 하나만 더 깨요.'],
 ['🏗️','건물 철거왕','미사일과 쇠공으로 철거','원하는 높이로 쇠공을 끌었다가 놓으세요.'],
 ['🌪️','토네이도','회전과 연쇄 충돌','끌어서 물건을 감고 손을 떼면 사방으로 날아가요.'],
 ['🫧','뽁뽁이','손끝으로 톡톡','여러 손가락으로 누르거나 쓸어 보세요.'],
 ['🍉','싹둑싹둑','과일과 비누 자르기','손을 떼면 잘려요. 각각 4조각 이상으로 나눠 보세요.'],
 ['⚙️','압축기','꾹 눌러 납작하게','누르면 내려가고 놓으면 다시 올라와요.'],
 ['💥','폭파 전문가','연쇄 붕괴 만들기','벽돌을 눌러 폭탄을 3개까지 놓고 터뜨리세요.'],
 ['🚿','청소왕','물줄기로 묵은 때 씻기','손가락으로 문질러 깨끗한 그림을 찾아보세요.'],
 ['🪓','장작 패기','3D 나무 자르기와 불멍','원하는 방향으로 그어 보세요. 잘린 장작도 다시 벨 수 있어요.'],
 ['🦖','괴수 대소동','3D 도시 파괴','끌어서 이동하고 탭하면 주변 건물이 부서져요.']
];
const card=()=>collectionCard('relaxLaunch','스트레스 해소','마음 가는 대로 즐기는 10가지 놀이','relax.menu()', '<circle cx="32" cy="44" r="25" fill="#50b7cc" stroke="#9afbe8"/><circle cx="60" cy="17" r="13" fill="#aa89fc" stroke="#e7dafa"/><path d="M16 42Q17 32 28 29M58 54h17M67 45v18" stroke="white" stroke-linecap="round"/>');
let endCity,frame,active=-1,audio,noise,bus,version=0,away=false;
function pauseRelax(){away=true;audio?.suspend?.().catch(()=>{})}
function resumeRelax(){if(document.hidden)return;away=false;audio?.resume?.().catch(()=>{})}
window.addEventListener('hanpanPause',pauseRelax);
window.addEventListener('focus',resumeRelax);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseRelax();else resumeRelax()});
function stop(){if(endCity){endCity();endCity=null}cancelAnimationFrame(frame);version++;active=-1}
function back(){if((active===9||active===10)&&endCity?.back)return endCity.back();if(active<0||active===9)home();else menu();return true}
 function menu(){
 stop();screen='relax';view.className='';window.scrollTo(0,0);
 view.innerHTML='<div id="rest"><nav><button onclick="home()">목록</button><b>스트레스 해소</b><small>10종</small></nav><div class="tip">시간제한 없이, 원하는 만큼 즐기세요.</div><div class="catalog"></div></div>';
 const list=view.querySelector('.catalog');
 const bubbleSvg='<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="bbG" cx=".34" cy=".28" r=".75"><stop stop-color="#f2ffff" stop-opacity=".95"/><stop offset=".45" stop-color="#86e7ff" stop-opacity=".6"/><stop offset="1" stop-color="#2c7fa8" stop-opacity=".7"/></radialGradient></defs><rect x="5" y="5" width="54" height="54" rx="13" fill="#173d59" stroke="#85e9ff" stroke-opacity=".55" stroke-width="2"/><g fill="url(#bbG)" stroke="#c8f8ff" stroke-opacity=".45" stroke-width="1"><circle cx="19" cy="19" r="7.5"/><circle cx="32" cy="19" r="7.5"/><circle cx="45" cy="19" r="7.5"/><circle cx="19" cy="32" r="7.5"/><circle cx="45" cy="32" r="7.5"/><circle cx="19" cy="45" r="7.5"/><circle cx="32" cy="45" r="7.5"/><circle cx="45" cy="45" r="7.5"/></g><circle cx="32" cy="32" r="7.2" fill="#0d2638" stroke="#9cf6ff" stroke-dasharray="3 2" stroke-width="1.3"/><path d="M32 23l1.6 3.9 4.1.4-3.1 2.7.9 4-3.5-2.1-3.5 2.1.9-4-3.1-2.7 4.1-.4z" fill="#fff6b3"/><g fill="#fff" opacity=".8"><circle cx="16.5" cy="16.5" r="1.8"/><circle cx="29.5" cy="16.5" r="1.8"/><circle cx="42.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="29.5" r="1.8"/><circle cx="42.5" cy="29.5" r="1.8"/><circle cx="16.5" cy="42.5" r="1.8"/><circle cx="29.5" cy="42.5" r="1.8"/><circle cx="42.5" cy="42.5" r="1.8"/></g></svg>';
 const randSvg='<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="7" y="7" width="50" height="50" rx="14" fill="#1d354f" stroke="#9cf8dc" stroke-opacity=".75" stroke-width="2.5"/><path d="M18 22h9l10 20h9M18 42h9l4-8M36 28l1-6h9" fill="none" stroke="#a6ffe6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M43 17l6 5-6 5M43 37l6 5-6 5" fill="none" stroke="#ffd983" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 const city=document.createElement('button');
 city.className='calderaCard';
 city.innerHTML='<svg viewBox="0 0 140 92" aria-hidden="true"><circle cx="77" cy="49" r="38" fill="#ffb057"/><path fill="#8c443f" d="M0 78 42 42 61 62 89 24 135 79"/><path fill="#361f36" d="M0 90 61 32 77 31 140 90"/><path fill="#ff7034" d="M60 32 77 31 96 55 75 40 80 62 65 38 43 58"/><path fill="#ffdf7a" d="M65 28 42 3 65 18 77 0 72 29"/><path fill="#101e36" d="M0 92V64h14v15h8V56h17v16h13V49h10v40h35V59h17v20h6V46h12v46"/></svg><b>자연재해</b><small>3D 해안 도시 · 네 가지 재난</small>';
 city.onclick=()=>play(10);list.append(city);
 games.slice(0,9).forEach(([icon,name,hint],i)=>{
  const btn=document.createElement('button');
  btn.style.setProperty('--glow',['#e78b56','#6fa4f2','#39dac8','#c697ff','#fa666c','#f1b445','#fe7251','#52d6ff','#ff9f48'][i]);
  btn.style.setProperty('--tint',['#ff946344','#98bfff40','#82ccb644','#c499ff44'][i%4]);
  const n=[6,8,24,16,15,10,9,11,7,13][i];
  const art=i===3?'<span aria-hidden="true">'+bubbleSvg+'</span>':`<span aria-hidden="true" style="background:url(relax.webp) ${n%5*25}% ${Math.floor(n/5)*25}% / 500% 500%"></span>`;
  btn.innerHTML=art+name+'<small>'+hint+'</small>';
  btn.onclick=()=>play(i);list.append(btn)
 });
 const rbtn=document.createElement('button');rbtn.className='randomCard';
 rbtn.innerHTML='<span aria-hidden="true">'+randSvg+'</span>랜덤 놀이<small>기분 따라 자동 추천</small>';
 rbtn.onclick=()=>{const n=Math.floor(Math.random()*10);play(n===9?10:n)};
 list.append(rbtn);
}
const tau=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rand=n=>Math.random()*n;
const colors=['#ff8576','#ffc458','#77ebc8','#69bcff','#ba9afa','#ff9cca'];
function play(i,round=0,mode=0,free=false,slow=false,choice=-1){
 stop();active=i;away=false;const token=version;
 if(i===10){endCity=startCaldera(view,menu);return}
 if(i===9&&round>=0){endCity=startKaiju(view,home,()=>play(9,-1));return}
 const G=games[i],tools=[['망치','방망이','쇠구슬'],['줄 길이 변경'],['회오리 강화'],['새 모양'],['재료 변경'],['물건 변경'],['폭파'],['그림 변경'],['새 장작'],['포효']];
 const dpr=window.hanpanDpr(3,window.devicePixelRatio||1);
 view.innerHTML='<div id="rest"><div class="game"><nav><button>‹ 목록</button><b>'+G[1]+'</b><button>처음부터</button></nav><canvas width="'+Math.round(360*dpr)+'" height="'+Math.round(500*dpr)+'"></canvas><div class="tip">'+G[3]+'</div><footer><button></button><button>새 판</button><button>다음 놀이 ›</button></footer></div></div>';
 const cv=view.querySelector('canvas'),buttons=view.querySelectorAll('button');
 let c=cv.getContext('2d');
 c.scale(dpr,dpr);cv.oncontextmenu=e=>e.preventDefault();
 const bar=document.createElement('div');bar.className='relaxBar';cv.before(bar);
 function control(label,fn,on=false){
  const el=document.createElement('button');el.textContent=label;el.onclick=fn;el.classList.toggle('on',on);bar.append(el);return el
 }
 let refreshHint=()=>{};
 const speed=control('느리게',()=>{slow=!slow;speed.classList.toggle('on',slow)},slow);
 if(i===4||i===3){
  const toggle=control('자유',()=>{
   if(done){play(i,round,mode,!free,slow,choice);return}
   free=!free;toggle.classList.toggle('on',free);refreshHint()
  },free)
 }
 const nextRound=()=>i===4?round:i===9?round-1:round+1;
 buttons[0].onclick=i===9?home:menu;buttons[1].onclick=()=>play(i,round,mode,free,slow,choice);buttons[3].onclick=()=>play(i,nextRound(),mode,free,slow,choice);buttons[4].onclick=()=>i===9?play(9):play((i+1)%9);
 const box=(x,y,w,h,col,r=0)=>{c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}};
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
 const line=(x,y,u,v,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
 function text(s,x,y,size=16,col='#fff'){c.font='bold '+size+'px system-ui';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
 function orb(x,y,r,col){
  const g=c.createRadialGradient(x-r*.36,y-r*.48,1,x,y,r);
  g.addColorStop(0,'#ffffff');g.addColorStop(.25,col);g.addColorStop(1,'#162037');dot(x,y,r,g)
 }
 let t=0,items=[],bits=[],bombs=[],trails=[],count=0,done=false,quiet=-1,shake=0,info='',until=0; function grad(x,y,u,v,...cols){
  const g=c.createLinearGradient(x,y,u,v);
  cols.forEach((col,j)=>g.addColorStop(j/(cols.length-1),col));return g
 }
 function metal(x,w){return grad(x,0,x+w,0,'#253650','#899bb2','#f5ffff','#8a9daf','#45536e','#bacbdf','#26334b')}
 function ellipse(x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
 }
 function shadow(x,y,w,h){ellipse(x+2,y+1,w,h,'#05092438');ellipse(x+1,y,w*.77,h*.64,'#02071855')}
 function model(k,x,y,w,angle=0,h=w){
  if(!atlas.naturalWidth)return;
  const side=atlas.naturalWidth/5;
  c.save();c.translate(x,y);c.rotate(angle);c.drawImage(atlas,k%5*side,Math.floor(k/5)*side,side,side,-w/2,-h/2,w,h);c.restore()
 }
 function face(col,...ps){
  c.beginPath();for(const p of ps)c.lineTo(...p);c.closePath();c.fillStyle=col;c.fill()
 }
 // Project the corners of a solid after yaw and pitch, then paint back to front.
 function solid(x,y,w,h,d,color,yaw,pitch,windows=0){
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
  function project(u,v,z){
   const a=u*ca-z*sa,b=z*ca+u*sa,depth=b*cb+v*sb,k=520/(520-depth);
   return [x+a*k,y+(v*cb-b*sb)*k,depth]
  }
  const pt=[0,1,2,3,4,5,6,7].map(n=>project(n&1?w:-w,n&2?h:-h,n&4?d:-d));
  for(const ix of [[0,1,3,2],[5,4,6,7],[1,5,7,3],[4,0,2,6],[0,4,5,1],[2,3,7,6]]){
   const q=ix.map(n=>pt[n]);
   if(q[0][2]+q[2][2]<=0)continue;
   const [a,b,e,f]=q;
   const side=ix[0]===0&&ix[1]===4?1:ix[0]===5?2:0;
   face(color,...q);face(side===1?'#fff7':side===2?'#06183522':'#07133277',...q);
   if(!windows)continue;
   const uv=(m,n)=>[a[0]+(b[0]-a[0])*m+(f[0]-a[0])*n,a[1]+(b[1]-a[1])*m+(f[1]-a[1])*n];
   function tile(l,r,top,bot,col){face(col,uv(l,top),uv(r,top),uv(r,bot),uv(l,bot))}
   if(side===1){
    tile(.17,.82,.15,.8,'#16273d55');tile(.22,.77,.26,.72,'#ffffff70')
   }else{
    for(let k=0;k<windows;k++){
     const top=(k+.17)/windows,bt=(k+.79)/windows;
     tile(.08,.92,top,bt,'#102843');
     for(let j=0;j<3;j++)tile(.12+j*.27,.34+j*.27,top+.04,bt-.02,(k+j+Math.floor(x))%5===0?'#ffda8b':'#5597bf');
     tile(.08,.92,top,top+.03,'#fff9')
    }
   }
  }
 }
 function backdrop(){
  box(0,0,360,500,bg);
  if(i===1||i===6){
   const night=i===6;
   box(0,0,360,500,grad(0,0,0,450,...(night?['#131832','#413e83','#fb8477']:['#226194','#88d2ec','#ffcc92'])));
   dot(279,96,53,'#ffe6b320');dot(279,96,41,'#ffefd250');dot(279,96,34,'#fff4d0');
   for(let j=0;j<16;j++){
    const x=(j*99+t*3)%450-44;
    ellipse(x,65+j*83%200,32,3,'#fff3')
   }
   for(let j=0;j<24;j++){
    const x=j*16,h=42+(j*j*31)%135;
    box(x,460-h,19,h,'#25335a66');
    for(let l=0;l<h-14;l+=13)box(x+4,467-h+l,9,3,night?'#ffe0a15a':'#e5fcff40')
   }
   box(0,397,360,103,grad(0,397,0,500,'#5e7292','#202943'));
   for(let j=-6;j<=6;j++)line(180+j*34,397,180+j*69,500,1,'#fff2')
  }else if(i===2||i===9){
   box(0,0,360,500,i===2?'#28485c':'#356f69');
   for(let j=0;j<9;j++){
    box(0,33+j*55,360,11,'#1d2b40');
    for(let k=0;k<360;k+=15)box(k,38+j*55,8,1,'#fff8')
   }
   for(let j=0;j<7;j++)box(j*58,0,11,500,'#182b40');
   for(let j=0;j<46;j++){const u=12+j%6*58,v=51+Math.floor(j/6)*55;box(u,v,45,36,'#e1eff980',4);dot(u+1,v+25,5,'#145244');dot(u,v+23,4,'#62bf74')}
  }else if(i===0||i===4||i===8){
   for(let j=0;j<10;j++){
    const x=36*j;
    box(x,0,35,500,grad(x,0,x+36,0,...(i===0?['#12283a','#1d4151']:['#5b332a','#87503c'])));
    for(let k=0;k<22;k++)line(x+2+k*13%32,k*117%500,x+2+k*13%32,k*117%500+44,1,'#ffcc9512')
   }
  }else if(i===5){
   for(let j=0;j<12;j++)for(let k=0;k<8;k++)box(k*50,45*j,48,43,'#384960',4);
   for(let j=0;j<8;j++)line(61,75+j*38,298,75+j*38,7,'#17283b')
  }
 }
 // Keep the paint cost of static scenery independent of texture density.
 const scene=document.createElement('canvas');
 function prepareScene(){
  scene.width=cv.width;scene.height=cv.height;
  const main=c;c=scene.getContext('2d');c.scale(dpr,dpr);
  try{
   backdrop();
   if(i===0||i===4){
    for(let n=0;n<460;n++){
     const x=rand(360),y=rand(500),len=16+rand(116);
     c.beginPath();c.moveTo(x,y);
     c.bezierCurveTo(x+rand(6)-3,y+len*.3,x-2,y+len*.65,x,y+len);
     c.strokeStyle=n%3?'#10071c1c':'#ffe3b322';c.lineWidth=.3+rand(.9);c.stroke()
    }
    if(i===4){
     box(9,38,342,450,'#1a091467',25);
     box(11,36,338,448,'#ffca8422',24);
     c.strokeStyle='#35172388';c.lineWidth=3;c.beginPath();c.roundRect(18,44,324,430,18);c.stroke()
    }
   }
   if(i===1||i===6){
    for(let j=0;j<340;j++){
     const x=rand(360),y=rand(275);
     if(i===6)dot(x,y,rand(.9),'#fffade9c');
     else ellipse(x,y,rand(17),rand(1.3),'#ffffff16')
    }
    halo(279,96,117,'#ffd7958a');
    for(let j=0;j<30;j++){
     const x=j*13,y=400-rand(92);
     box(x,y,13,400-y,'#15224099');
     line(x+4,y,x+4,y-rand(19),1,'#18263dcc');
     for(let k=y+4;k<395;k+=6)if(rand(1)>.3)box(x+2,k,6,2,i===6?'#ffda97a1':'#c5eeff47')
    }
   }
   if(i===2){
    for(let j=0;j<9;j++)for(let k=0;k<7;k++){
     const x=k*58,y=33+j*55;
     for(let s=0;s<4;s++)box(x+13+s*2.6,y+2,1.5,7,'#f1f3d980');
     dot(x+11,y-2,3,'#b3fff9');halo(x+11,y-2,12,'#43faff69')
    }
   }
   if(i===3){
    box(0,0,360,500,grad(0,0,300,500,'#113450','#412875','#075d75'));
    for(let n=0;n<92;n++)halo(rand(360),rand(500),8+rand(40),'#a1ebff24')
   }
   if(i===5){
    for(let j=0;j<9;j++)for(let k=0;k<8;k++){
     const x=k*50+6,y=j*45+6;
     dot(x,y,3,'#0c1425');dot(x,y-1,2,metal(x-2,4))
    }
    for(const x of [26,334]){
     box(x-9,41,18,406,metal(x-9,18),5);
     for(let j=0;j<47;j++)line(x-8,50+j*8,x-4,50+j*8,1,'#061022b0')
    }
   }
   const v=c.createRadialGradient(164,189,20,180,250,330);
   v.addColorStop(0,'#fff4cf16');v.addColorStop(.6,'#12132508');v.addColorStop(1,'#020517ad');
   box(0,0,360,500,v)
  }finally{c=main}
 }
 function halo(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)
 }
 const flashes=[];
 function pulse(x,y,tint,size,angle=null){
  if(flashes.length>=(window.hanpanReduced?6:14))flashes.shift();
  flashes.push({x,y,tint,size,angle,born:t})
 }
 function afterglow(){
  c.save();c.globalCompositeOperation='lighter';
  for(let j=flashes.length-1;j>=0;j--){
   const {x,y,tint,size,angle,born}=flashes[j],u=(t-born)/.43;
   if(u>=1){flashes.splice(j,1);continue}
   const fade=(1-u)**2,r=size*(.22+.78*Math.sqrt(u));
   c.globalAlpha=fade*.75;
   halo(x,y,r,tint+'ab');
   if(angle!==null){
    c.save();c.translate(x,y);c.rotate(angle);
    const l=size*.55;
    face(tint+'9e',[-l,0],[0,-3],[l,0],[0,3]);
    line(-l*.78,0,l*.78,0,1.3,'#fffae6');c.restore()
   }else{
    c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=tint;c.lineWidth=1.8*fade;c.stroke()
   }
   const n=window.hanpanReduced?5:11;
   for(let k=0;k<n;k++){
    const a=2.4*k+x,dx=Math.cos(a)*r,dy=Math.sin(a)*r,b=.64+.35*Math.cos(k*7);
    line(x+dx*b,y+dy*b+u*u*22,x+dx*(b+.11),y+dy*(b+.11)+u*u*22,1.3,tint)
   }
  }
  c.restore()
 }
 const chips=[];
 function fragments(a){
  if(![1,2,6,8,9].includes(i))return;
  for(let j=0;j<6&&chips.length<90;j++){
   chips.push({x:a.x,y:a.y,z:0,v:rand(280)-140,u:-rand(280),vz:rand(160),r:3+rand(6),c:a.col,life:1.6,angle:rand(6)})
  }
 }
 function debris(dt){
  for(const q of chips){
   q.life-=dt;q.x+=q.v*dt;q.y+=q.u*dt;q.u+=770*dt;q.angle+=q.v*.08*dt;
   q.z+=q.vz*dt;q.vz-=430*dt;
   if(q.z<0){q.z=0;q.vz*=-.36}
   if(q.y>469){q.y=469;q.u*=-.36;q.v*=.73}
   c.globalAlpha=Math.min(1,Math.max(0,q.life*3));shadow(q.x,q.y,q.r,2);
   solid(q.x,q.y-q.z,q.r,q.r*.6,q.r*.7,q.c,q.angle,q.angle*.7)
  }
  c.globalAlpha=1;
  for(let j=chips.length-1;j>=0;j--)if(chips[j].life<=0)chips.splice(j,1)
 }

 const hand=new Map(),cursor={x:180,y:300},dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function sound(f=320,d=.14,hard=false){
  if(!hub.sound()||t<quiet||!audio)return;quiet=t+.035;
  const a=audio,o=a.createOscillator(),g=a.createGain(),now=a.currentTime;
  o.type=hard?'triangle':'sine';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.26,now+d);
  g.gain.value=.12;g.gain.exponentialRampToValueAtTime(.001,now+d);o.connect(g).connect(a.destination);o.start();o.stop(now+d)
 }
 // Reuse a short noise sample. Filter independent layers for each impact.
 let nextFX=-1;
 function fx(kind){
  if(!audio||!hub.sound()||t<nextFX&&kind!=='boom')return;
  nextFX=t+(kind==='glass'?.083:.045);
  const a=audio,now=a.currentTime;
  if(!noise){
   noise=a.createBuffer(1,a.sampleRate*2,a.sampleRate);
   const data=noise.getChannelData(0);
   for(let j=0;j<data.length;j++)data[j]=rand(2)-1;
   bus=a.createDynamicsCompressor();bus.threshold.value=-13;bus.connect(a.destination)
  }
  function layer(delay,duration,volume,hz,end,type='sine',q=1){
   const start=now+delay,g=a.createGain(),filtered=type.endsWith('pass');
   const src=filtered?a.createBufferSource():a.createOscillator();
   const node=filtered?a.createBiquadFilter():src;
   if(filtered){src.buffer=noise;node.Q.value=q;src.connect(node)}
   node.type=type;node.frequency.setValueAtTime(hz,start);
   node.frequency.exponentialRampToValueAtTime(end,start+duration);
   g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(volume,start+.003);
   g.gain.exponentialRampToValueAtTime(.0001,start+duration);
   node.connect(g).connect(bus);src.start(start);src.stop(start+duration)
  }
  if(kind==='launch'){
   layer(0,.52,.26,510,5400,'bandpass',.7);
   layer(.03,.42,.14,210,750,'triangle')
  }else if(kind==='cable'){
   layer(0,.12,.16,920,440,'bandpass',6);
   layer(.036,.27,.06,1340,1220);
   layer(.01,.15,.17,250,100,'triangle')
  }else if(kind==='wind'){
   layer(0,.74,.31,190,1780,'bandpass',.82);
   layer(.29,.7,.23,910,105,'lowpass')
  }else if(kind==='piston'){
   layer(0,.42,.16,71,106,'triangle');
   layer(.04,.31,.12,310,920,'bandpass',1.2)
  }else if(kind==='ceramic'){
   layer(0,.25,.34,330,120,'triangle');
   for(let k=0;k<5;k++)layer(rand(.12),.19,.095,990+rand(1600),430+rand(330))
  }else if(kind==='glass'){
   layer(0,.18,.58,7200,1900,'highpass');
   layer(0,.09,.24,580,125,'triangle');
   for(let j=0;j<15;j++){
    const hz=1250+rand(5100),delay=j<5?rand(.025):.045+rand(.36);
    layer(delay,.11+rand(.29),.087/(1+delay*9),hz,hz*.995);
    if(j%3===0)layer(delay,.09,.32,hz,hz*.7,'bandpass',3)
   }
  }else if(kind==='boom'){
   layer(0,.13,.83,8500,330,'lowpass');
   layer(.008,.83,.55,178,36,'triangle');
   layer(.018,1.5,1.1,2900,85,'lowpass');
   for(let j=1;j<=4;j++)layer(.09*j,.82,.52/j,930,105,'lowpass')
  }else if(kind==='slice'||kind==='soap'){
   layer(0,.17,.46,1100,8200,'bandpass');
   layer(.045,.16,.41,5600,490,'bandpass');
   if(kind==='slice')for(let j=0;j<5;j++)layer(rand(.08),.06,.06,300+rand(400),135)
  }else if(kind==='crackle'){
   layer(0,.44,.125,510,140,'lowpass');
   for(let j=0;j<3;j++)layer(rand(.11),.025+rand(.07),.06+rand(.09),1300+rand(3200),420,'bandpass')
  }else if(kind==='wood'){
   layer(0,.28,.34,260,60,'triangle');
   for(let j=0;j<6;j++)layer(rand(.08),.13,.48,1500+rand(3100),260,'bandpass')
  }else if(kind==='water')layer(0,.28,.17,3300,5100,'bandpass',.45);
  else if(kind==='pop'){
   layer(0,.074,.21,790+rand(430),170);
   layer(.004,.035,.14,4700,880,'bandpass');
   layer(.04,.08,.05,620,440)
  }
  else{layer(0,.24,.22,180,57,'triangle');layer(0,.18,.5,1800,200,'lowpass')}
 }
 function spray(x,y,col,n=12,p=170){
  for(let j=0;j<n&&bits.length<360;j++)bits.push({x,y,col,v:rand(2*p)-p,u:-rand(p*1.6),r:2+rand(5),life:.4+rand(.5)})
 }
 let lastBuzz=-1;
 function hit(a,p=1){
  if(a.dead)return;a.dead=true;count++;fragments(a);spray(a.x,a.y,a.col,12*p);shake=Math.max(shake,p*3);
  if(i===0)fx([1,5,22].includes(a.icon)?'ceramic':[3,4,11,12,21].includes(a.icon)?'impact':'glass');
  else if(i===8)fx('wood');
  else if(i!==6)fx('impact');
  if(t>lastBuzz){hub.buzz(9);lastBuzz=t+.08}
 }
 function note(s){info=s;until=t+1}
 function grid(n,m,fn){for(let j=0;j<m;j++)for(let k=0;k<n;k++)fn(k,j)}
 function item(x,y,r,col,props={}){items.push({x,y,r,col,...props})}
 const bg=c.createLinearGradient(0,0,0,500);
 bg.addColorStop(0,['#362445','#304764','#143c53','#282955'][i%4]);bg.addColorStop(1,'#10182a');
 let tick=()=>{},draw=()=>{},touch=()=>{},up=()=>{},cancel=()=>{},action=()=>play(i,round+1,0,free,slow),status=()=>count+'개';
 function tool(s=tools[i][0]){buttons[2].textContent=s}
 tool();
 if(i===0||i===3){
  const pop=i===3;
  // Cut the original object texture into wedges radiating from the impact.
  let shards=[],chain=0,chainUntil=0;
  // Packed 39x39 silhouettes sampled from relax.webp for local WebViews without pixel readback.
  const silhouettes={
   0:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+BwAAgP8DAADA/wAAAMB/AAAA4D8AAADwHwAAAPgPAAAA/A8AAAD+DwAAgP8fAADg/x8AAPj/HwAA/v8fAAD//w8AwP//DwDg//8HAPD//wMA/P//AQD+//8AAP7/fwAA//8/AID//x8AwP//BwDA//8DAMD//wAA4P8/AADg/x8AAOD/DwAA4P8DAADgPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
   1:'AAAAAAAAAAAAAAAAAAAAAAAAAAAA4AEAAAD+BwAAgP8HAADg/w8AAPj/DwAA/v8HAAD//wMAgP//AQDg//8AAPD/fwAA+P8/AAD4/x8AAPz/DwAA/v8DAAD+/wEAAP5/AAAA/h8AAAD+AwAAAHAAAAAAMAAAAAAYAAAAAAwAAAAABgAAAAAHAAAAgAMAAADAAQAAAPw/AACA/x8AAOD/DwAA8P8DAADwPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
   2:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAwAAAMADAAAA8B8AAAD/HwiAw/8PD+Dj/8cH4PP//wPw////Afj///8A+P//PwD8//8fAPz//wcA/P//AwD8//8AAP7/PwAA/v8fAAD//wcAAP//AwAA//8AAAD/HwAAAP4DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
   3:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/fwDA//9/APD//38A/P//PwD+//8fAP///w+A////B8D///8D4P///wHw////APj///8A/P//fwD+//8/AP7//x8A////D4D///8HwP///wPg////AfD///8A+P//fwD8//8fAPz//wcA/P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
   4:'AAAAAAAAAAAAAAAAAAAAAAAAAAAA8B8AAID/PwAA8P8fAAD4/w8AAPz/BwAA/v8DAAD//wEAgP//AADA/38AAMD/PwAA4P8/AADw/x8AAPj/DwAA/P8HAAD+/wMAAP//AQCA//8AAMD/fwAA4P8/AADw/x8AAPj/DwAA+P8HAAD8/wcAAP7/AwAA//8BAID//wAAwP9/AADg/z8AAPD/HwAA+P8DAADwHwAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
   5:'AAAAAAAAAAAAAAAAAAAAAAAwAAAAADwAAAADHwAAwIMPAADg4wcAwOf7OwDg//8fAOD//w8A8P//BwD4//8BAPz//wAA/P8/AAD8/w8AAPz/BwAA/P8BAAD4fwAAAPgfAAAA+D8AAAD+fwAAwP9/AADw/z8AAPj/DwAA/P8HAAD8/wMAAP7/AwAA//8BAID//wAAwP9/AADg/z8AAPD/HwAA+P8HAAD4/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
   11:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID/PwAA8P8fAAD+/w8AgP//BwDg//8DAPD//wEA8P//AQD4//8DAPz//wEA/v//AAD///8A4P//fwD4//8/AP7//x8A////H4D///8PwP///wfg///vA/D//+MA+P//AQD8//8AAB4AfAAADgAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
   12:'AAAAAAAAAAAAAAAAAAAAAMABAAAA+AMAAAD+AwAAAP8BAADA/wEAAOD/AAAA8P8AAAD4fwAAAP5/AAAA/z8AAID/HwAAwP8PAADg/wcAAPD/BwAA+P8DAAD8/wEAAP7/AAAA/38AAAD/HwAAgP8PAADA/w8AAOD/DwAA+P8HAAD8/wcAAP//AwCA//8DAMD77wEA4Pz3AAAw/mEAAAA+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
   21:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP//BwDw//8HAPz//wcA/v//A4D///8BwP///wDg//9/AOD//z8A8P//HwD4//8PAPz//w8A/v//BwD///8DgP///wDA//9/AMD//x8AwP//BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=',
   22:'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAEAAADwAwAAAPwDAAAA/w8AAID/HwAAwP8fAADg/w8AAP//BwDA//8HAPD//wEA+P//AAD8/z8AAP7/DwAA//8HAAD//wcAAP//BwAA8v8DAAD8/wMAAP7/AQAA/38AAID/PwAAgP8PAADAPwAAAMAPAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='
  };
  const surfaces=new Map();
  let chains=false,stroke,energy=0,stamp=0;
  function surface(icon){
   if(!atlas.naturalWidth)return null;
   if(surfaces.has(icon))return surfaces.get(icon);
   const tile=document.createElement('canvas'),side=atlas.naturalWidth/5;
   tile.width=tile.height=156;
   const g=tile.getContext('2d');
   g.drawImage(atlas,icon%5*side,Math.floor(icon/5)*side,side,side,0,0,156,156);
   let mask;
   try{mask=g.getImageData(0,0,156,156).data}catch{}
   const result={tile,mask,shape:atob(silhouettes[icon])};surfaces.set(icon,result);return result
  }
  // Snap near-edge touches to the nearest opaque point, never to an empty slot.
  function contact(a,p,pad){
   const src=surface(a.icon);
   if(!src)return null;
   const x=Math.round(p.x-a.x+39),y=Math.round(p.y-a.y+42);
   let best=pad*pad+1,point=null;
   for(let v=Math.max(1,y-pad);v<=Math.min(76,y+pad);v++)
    for(let u=Math.max(1,x-pad);u<=Math.min(76,x+pad);u++){
     const d=(u-x)**2+(v-y)**2;
     if(d>=best)continue;
     const pixel=(v>>1)*39+(u>>1);
     if(src.mask?src.mask[(v*312+2*u)*4+3]<195:!(src.shape.charCodeAt(pixel>>3)&(1<<(pixel%8))))continue;
     best=d;point={x:u-39,y:v-42};
     if(!d)return point
    }
   return point
  }
  function damage(a,point){
   const src=surface(a.icon),tile=document.createElement('canvas');
   tile.width=tile.height=156;
   const g=tile.getContext('2d');
   g.drawImage(src.tile,0,0);
   // Preserve the original alpha even across gaps in handles, stems and leaves.
   g.globalCompositeOperation='source-atop';
   g.scale(2,2);g.translate(point.x+39,point.y+42);
   g.lineJoin=g.lineCap='round';
   const angle=Math.atan2(-point.y-3,-point.x)+rand(.8)-.4;
   function fissure(x,y,dir,len,branch){
    const path=new Path2D();path.moveTo(x,y);
    for(let step=0;step<len;step++){
     const r=dir+rand(.96)-.48,d=2+rand(3);
     x+=Math.cos(r)*d;y+=Math.sin(r)*d;path.lineTo(x,y);
     if(!branch&&step===2)fissure(x,y,dir+(rand(1)>.5?1:-1)*.82,2+Math.floor(rand(3)),true)
    }
    g.save();g.translate(.45,.5);g.lineWidth=branch?.65:1.1;g.strokeStyle='#fffbdaaf';g.stroke(path);g.restore();
    g.lineWidth=branch?.55:1;g.strokeStyle='#31192acd';g.stroke(path)
   }
   if([4,11,12,21].includes(a.icon)){
    g.rotate(angle);
    const dent=g.createLinearGradient(0,-6,0,6);
    dent.addColorStop(0,'#0f0b1bba');dent.addColorStop(.76,'#33192736');dent.addColorStop(1,'#ffffffab');
    g.fillStyle=dent;g.beginPath();g.ellipse(4,0,13,6,0,0,tau);g.fill()
   }else{
    for(let j=0;j<4;j++)fissure(0,0,angle+j*1.57+rand(.6)-.3,j?3+Math.floor(rand(4)):8,false);
    g.fillStyle='#fff5d3c9';g.beginPath();g.arc(0,0,1.6,0,tau);g.fill()
   }
   a.crack={...point,tile};a.struck=t;
   sound(a.icon===4?310:1150+rand(270),.18,true);hub.buzz(5)
  }
  function breakObject(a,p,depth=0){
   if(a.dead)return;
   const ox=clamp(p.x-a.x,-15,15),oy=clamp(p.y-a.y,-16,12);
   const metalCan=a.icon===4,soil=a.icon===5;
   hit(a,.5);
   pulse(p.x,p.y,metalCan?'#ffb456':soil?'#ffa875':'#93ecff',38+energy*28);
   for(const b of items)if(!b.dead&&dist(a,b)<108)b.rattle=t;
   if(depth){chain++;chainUntil=t+.9}
   else if(t>chainUntil)chain=0;
   if(soil)spray(a.x,a.y,'#743c23',25,140);
   if([3,11,12].includes(a.icon)){
    spray(p.x,p.y,'#76faff',14,210);spray(p.x,p.y,'#ffdc61',9,160)
   }
   if([1,5,22].includes(a.icon))spray(p.x,p.y,'#ffdfbb',14,95);
   const rays=Array.from({length:10},(_,j)=>(j+rand(.55))*tau/10);
   rays.forEach((angle,j)=>{
    const end=rays[(j+1)%10]+(j===9?tau:0),mid=(angle+end)/2;
    const dx=Math.cos(mid),dy=Math.sin(mid);
    const speed=(depth?86:[128,150,174][mode]+energy*68)+rand(36);
    const cx=ox+dx*15,cy=oy+dy*15;
    shards.push({icon:a.icon,x:a.x+cx,y:a.y+cy,cx,cy,ox,oy,angle,end,
     vx:speed*dx-ox*2,vy:speed*dy-115,spin:rand(15)-7.5,rotation:0,age:0,
     stroke,canHit:chains&&!depth&&(j===2||j===3||j===9),bounce:metalCan?.55:.31})
   });
   if(shards.length>170)shards.splice(0,shards.length-170)
  }
  function updateShards(dt){
   const impacts=[];
   for(const s of shards){
    s.age+=dt;s.vy+=830*dt;s.y+=s.vy*dt;s.x+=s.vx*dt;s.rotation+=s.spin*dt;
    if(s.x<6||s.x>354){s.vx*=-.55;s.x=clamp(s.x,6,354)}
    if(s.y>478){
     if(s.vy>185&&s.age<1.5)sound((s.bounce>.45?1300:670)+Math.min(500,s.vy),.045,true);
     s.y=478;s.vy=-Math.abs(s.vy)*s.bounce;s.vx*=s.bounce>.45?.84:.64;s.spin*=s.bounce>.45?.75:.5}
    if(chains&&s.canHit&&!s.stroke.used&&s.age>.08&&s.age<.44){
     const target=items.find(a=>!a.dead&&dist(a,s)<34&&contact(a,s,1));
     if(target){
      s.stroke.used=true;impacts.push([target,s]);s.canHit=false;s.vy*=-.25;s.vx*=-.35
     }
    }
   }
   shards=shards.filter(s=>s.age<2.7);
   for(const [target,s] of impacts){
    if(target.dead)continue;
    if(delicate&&!target.crack)damage(target,contact(target,s,1));
    else breakObject(target,s,1)
   }
  }
  function drawShards(){
   for(const s of shards){
    c.save();c.globalAlpha=clamp((2.7-s.age)*2,0,1);
    c.translate(s.x,s.y);c.rotate(s.rotation);c.scale(.74+.26*Math.cos(s.rotation),1);
    c.translate(-s.cx,-s.cy);c.beginPath();c.moveTo(s.ox,s.oy);
    c.arc(s.ox,s.oy,90,s.angle,s.end);c.closePath();c.clip();
    model(s.icon,0,-3,78);c.restore()
   }
   if(t<chainUntil)text('연쇄 파괴 × '+chain,285,22,15,'#ffe7a8')
  }
  let powerMode=false;
  const sweep=control(pop?'물결 터뜨리기':'충격파',()=>{
   powerMode=!powerMode;sweep.classList.toggle('on',powerMode);
   note(powerMode?(pop?'주변으로 퍼져 나가요':'주변 물건까지 깨져요'):'직접 터치 모드')
  });
  function popOne(a){
   for(const b of items)if(!b.dead&&dist(a,b)<94)b.wave=t+dist(a,b)/670;
   a.popped=t;a.dead=true;a.due=0;count++;fx('pop');hub.buzz(4);spray(a.x,a.y,a.col,4,45)
  }
  tick=dt=>{
   if(!pop)updateShards(dt);
   for(const a of items)if(a.due&&a.due<=t){
    a.due=0;
    if(!a.dead){if(pop)popOne(a);else breakObject(a,a,1)}
   }
  };
  let delicate=false,swing=new Set();
  if(!pop){
   const chainButton=control('연쇄',()=>{
    chains=!chains;chainButton.classList.toggle('on',chains);
    if(!chains)for(const s of shards)s.canHit=false;
    note(chains?'한 번 쓸 때 최대 하나 더':'직접 친 물건만 깨져요')
   });
   const crack=control('금 가기',()=>{delicate=!delicate;crack.classList.toggle('on',delicate);note(delicate?'두 번 쳐서 깨기':'한 번에 깨기')})
  }
  const rooms=[[0,1,2,0,1],[3,11,4,12,3],[5,4,21,1,22]];
  if(pop)grid(7,10,(k,j)=>{
   if(round%3===1&&Math.hypot(k-3,(j-4.5)*.7)>3.43)return;
   if(round%3===2&&(j<2&&k===3||j>5&&Math.abs(k-3)>9-j))return;
   item(42+k*46,63+j*42,20,colors[(j+round)%6])
  });
  else grid(4,4,(k,j)=>item(51+k*86,100+j*101,32,colors[j],{icon:rooms[round%3][(k+3*j)%5]}));
  if(!pop){
   tool(tools[0][mode]+' ↻');
   action=()=>{mode=(mode+1)%3;tool(tools[0][mode]+' ↻')}
  }
  touch=(p,old)=>{
   if(!old){
    swing.clear();stroke={used:false};energy=0;stamp=performance.now();
    if(!pop)for(const s of shards)if(s.age>.12&&s.age<2.7&&dist(s,p)<18){
     s.age=3;s.canHit=false;spray(s.x,s.y,'#ffe7bf',6,80);fx('glass')
    }
   }
   if(!pop&&old){
    const now=performance.now();
    energy=clamp(dist(p,old)/Math.max(12,now-stamp)/1.6,0,1);stamp=now
   }
   for(const a of items)if(!a.dead&&dist(p,a)<(pop?22:41)){
    if(pop){
     popOne(a);
     if(powerMode&&!old){
      pulse(a.x,a.y,'#88eaff',146);
      for(const b of items)if(!b.dead&&dist(a,b)<141)b.due=t+dist(a,b)/410
     }
    }
    else if(!swing.has(a)){
     const point=contact(a,p,[3,5,7][mode]);
     if(!point)continue;
     swing.add(a);
     if(delicate&&!a.crack){
      damage(a,point)
     }else{
      const impact=a.crack||point;
      breakObject(a,{x:a.x+impact.x,y:a.y+impact.y});
      if(powerMode&&!stroke.shock){
       stroke.shock=true;pulse(a.x,a.y,'#ffeaa9',144);shake=6;
       for(const b of items)if(!b.dead&&dist(a,b)<115)b.due=t+dist(a,b)/670
      }
     }
    }
   }
  };
  draw=()=>{
   if(!pop)for(let j=0;j<4;j++){
    const y=132+j*101;
    face('#dca36f',[17,y-14],[343,y-14],[356,y],[4,y]);
    box(4,y,352,15,grad(0,y,0,y+15,'#ffe0a4','#a05b38','#351529'),3);
    box(18,y+11,324,2,'#ffe2a0')
   }
   for(const a of items){
    if(pop){
     const {x,y,col}=a;
     dot(x,y,21,grad(x,y-20,x,y+20,'#16203b','#a4dcff'));
     if(a.dead){const age=Math.max(0,t-(a.popped||0));const sc=age<.18?1-.16*Math.sin(age/.18*Math.PI):1;c.save();c.translate(x,y);c.scale(sc,2-sc);dot(0,0,19,grad(0,-18,0,18,'#10172b',col+'88'));ellipse(0,12,6,2,'#ffffff55');c.restore();if(age<.38){c.save();c.globalAlpha=(1-age/.38)*.75;c.strokeStyle='#b8f9ff';c.lineWidth=2.5;c.beginPath();c.arc(x,y,18+age*46,0,tau);c.stroke();c.restore()}}
     else{c.save();
      const age=t-(a.wave??-1);
      const wave=age>0&&age<.4?.6*Math.sin(age*31)*Math.exp(-age*6):0;
      const press=wave+(hand.size?clamp(1-dist(a,cursor)/62,0,1):0);
      c.translate(x,y);c.scale(1+press*.12,1-press*.22);c.translate(-x,-y);
      const shell=c.createRadialGradient(x-6,y-9,1,x,y,20);
      shell.addColorStop(0,'#fff');shell.addColorStop(.22,col);shell.addColorStop(.73,col+'88');shell.addColorStop(.9,'#122354');shell.addColorStop(1,col);
      dot(x,y,19,shell);
      const a0=t*.85+x*.02+y*.01;
      dot(x+Math.cos(a0)*15,y+Math.sin(a0)*15,1.4,'#fff');
      c.beginPath();c.arc(x,y,17,3.4,5.3);c.strokeStyle='#fff9';c.lineWidth=1;c.stroke();
      c.beginPath();c.arc(x,y,16,.3,2.2);c.strokeStyle='#8affff88';c.lineWidth=1.6;c.stroke();ellipse(x-5,y-10,7,3,'#ffffffac');dot(x+8,y-9,2,'white');ellipse(x+4,y+13,7,2,col);c.restore()}
    }
    else if(!a.dead){
     shadow(a.x,a.y+27,32,7);
     if(a.crack){
      const age=t-a.struck;
      c.save();c.translate(a.x,a.y+26);
      c.rotate(.075*Math.sin(age*42)*Math.exp(-age*12));
      c.drawImage(a.crack.tile,-39,-68,78,78);c.restore()
     }else{
      const age=t-(a.rattle??-2);
      const wobble=age<.45?.14*Math.sin(age*41)*Math.exp(-8*age):0;
      model(a.icon,a.x,a.y-3,78,wobble)
     }
    }
   }
   if(!pop)drawShards();
   if(!pop&&hand.size){
    const {x,y}=cursor;
    if(mode===1){line(x,y,x+35,y+47,12,'#673028');line(x,y,x+23,y+31,21,'#d79448');line(x-4,y,x+18,y+30,5,'#ffda94')}
    else model(mode?8:6,x+10,y+12,88,-.55)
   }
  }
 }
 if(i===1||i===6){
  const wreck=i===1;
  const width=6+round%3,left=180-(width-1)*18;
  grid(width,9,(k,j)=>{
   if(j>=7&&round%3===1&&k%2)return;
   if(round%3===2&&j>8-Math.abs(k-3))return;
   item(left+k*36,447-j*33,17,['#ef936d','#84c9df','#f9c05f'][j%3],{vy:0,k,j})
  });
  let angle=-.7,w=0,len=223,held=false,released=false;
  const ball=()=>({x:180+len*Math.sin(angle),y:23+len*Math.cos(angle)});
  let waves=[],dust=[];
  let missiles=wreck,aim=null,salvo=false,stagger=false;
  const flights=[],fuses=[],rubble=[];
  function setWeapon(){
   held=released=false;aim=null;
   tool(missiles?(salvo?'3연발 ↻':'단발 ↻'):'줄 길이 변경');
   view.querySelector('.tip').textContent=missiles?'탭하거나 끌어 조준하고 놓으면 발사해요. 아래층을 노려 보세요.':'쇠공을 끌었다 놓아 기둥을 치세요. 하중을 켜면 중심이 보여요.'
  }
  function launch(p){
   const n=salvo?3:1;
   if(flights.length+n>6)return;
   for(let j=0;j<n;j++){
    const side=salvo?j-1:0;
    flights.push({x:clamp(p.x+side*65,12,348),y:p.y,from:side===0?180:180+side*142,start:t+j*.14})
   }
  }
  function pathAt(m,u){
   const v=1-u;
   return {x:m.from*v*v+2*u*v*(m.x<180?336:24)+m.x*u*u,y:515*v*v+2*u*v*14+m.y*u*u}
  }
  function detonate(p,r){
   fx('boom');blast(p,r);
   for(let j=0;j<22&&rubble.length<96;j++){
    const a=rand(tau),speed=95+rand(245);
    rubble.push({x:p.x,y:p.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-138,
     spin:rand(10)-5,r:2+rand(6),start:t,col:j%3?'#33405b':'#ee944f'})
   }
  }
  function ordnance(){
   for(let j=flights.length-1;j>=0;j--){
    const m=flights[j];
    if(t<m.start)continue;
    if(!m.fired){m.fired=true;fx('launch')}
    if(t-m.start>=.62){detonate(m,78);flights.splice(j,1)}
   }
   for(let j=fuses.length-1;j>=0;j--){
    const f=fuses[j];
    if(t>=f.at){detonate(f,97);fuses.splice(j,1)}
   }
  }
  function reticle(p,r,col){
   c.save();c.translate(p.x,p.y);
   c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle='#ff43241a';c.fill();
   c.lineWidth=1.5;c.strokeStyle=col;c.setLineDash([6,5]);c.lineDashOffset=-t*20;c.stroke();
   c.setLineDash([]);
   for(let j=0;j<4;j++){c.rotate(Math.PI/2);line(7,0,19,0,4,'#06122b');line(7,0,19,0,2,col)}
   dot(0,0,3,'#fff');c.restore()
  }
  function paintFlights(){
   for(const f of fuses)reticle(f,97,'#ff9e64');
   if(aim){
    reticle(aim,78,'#fff7a1');
    if(salvo)for(const dx of [-65,65])reticle({x:clamp(aim.x+dx,12,348),y:aim.y},24,'#ffd998')
   }
   for(const m of flights){
    const u=clamp((t-m.start)/.62,0,1);
    reticle(m,23+20*(1-u),'#ffe886');
    if(!u)continue;
    const p=pathAt(m,u),q=pathAt(m,u+.01);
    c.save();
    for(let k=1;k<=20;k++){
     const v=u-k*.022;if(v<0)break;
     const a=pathAt(m,v);
     c.globalAlpha=(1-k/21)*.8;
     halo(a.x+Math.sin(k*2)*k*.32,a.y-k*.6,9+k,'#ffede7ba')
    }
    c.restore();c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
    halo(-20,0,29,'#ff7315de');
    face('#ff7921',[-13,-5],[-42-6*Math.sin(t*54),0],[-13,5]);
    face('#fffad1',[-12,-3],[-33,0],[-12,3]);
    for(const s of [-1,1])face('#af2e2b',[-15,0],[-18,12*s],[-3,4*s]);
    box(-15,-5,25,10,grad(0,-5,0,5,'#8998b1','#fff','#39475e'),2);
    face('#ff5533',[10,-5],[22,0],[10,5]);box(4,-5,3,10,'#222e43');c.restore()
   }
   for(let j=rubble.length-1;j>=0;j--){
    const a=rubble[j],v=t-a.start,x=a.x+a.vx*v,y=a.y+a.vy*v+410*v*v;
    if(y>510||v>1.3){rubble.splice(j,1);continue}
    c.save();c.translate(x,y);c.rotate(a.spin*v);
    box(-a.r,-a.r*.7,2*a.r,1.4*a.r,a.col);line(-a.r,-a.r*.7,a.r,-a.r*.7,1.4,'#ffd68f');c.restore()
   }
  }

  // Check connected sections above each floor against their remaining supports.
  const groups=[];
  let inspected=-1,showLoads=false,loadMarks=[];
  if(wreck){
   for(const [name,value] of [['미사일',true],['쇠공',false]]){
    const btn=control(name,()=>{
     missiles=value;setWeapon();
     for(const b of bar.querySelectorAll('.weapon'))b.classList.toggle('on',b===btn)
    },missiles===value);
    btn.classList.add('weapon')
   }
   const overlay=control('하중 보기',()=>{showLoads=!showLoads;overlay.classList.toggle('on',showLoads)});
   setWeapon()
  }else{
   const delay=control('순차 폭파',()=>{stagger=!stagger;delay.classList.toggle('on',stagger);note(stagger?'설치 순서대로 폭발해요':'동시에 폭발해요')})
  }
  function inspectTower(){
   inspected=count;loadMarks=[];
   for(let level=1;level<9;level++){
    const fixed=items.filter(a=>!a.dead&&!a.group);
    const pool=new Set(fixed.filter(a=>a.j>=level));
    while(pool.size){
     const section=[pool.values().next().value];pool.delete(section[0]);
     for(const a of section)for(const b of pool){
      if(Math.abs(a.k-b.k)+Math.abs(a.j-b.j)===1){section.push(b);pool.delete(b)}
     }
     const bottom=section.filter(a=>a.j===level);
     if(!bottom.length)continue;
     const supports=bottom.filter(a=>fixed.some(b=>b.k===a.k&&b.j===level-1));
     const center=section.reduce((m,a)=>m+a.x,0)/section.length;
     const lo=Math.min(...supports.map(a=>a.x))-15,hi=Math.max(...supports.map(a=>a.x))+15;
     const y=bottom[0].y+16;
     if(center>=lo&&center<=hi){
      if(level===1||bottom.length>supports.length)loadMarks.push({lo,hi,center,y});
      continue
     }
     const pivot=supports.length?clamp(center,lo,hi):center;
     const g={section,pivot,y,angle:0,omega:0,fall:0,speed:0,arm:center-pivot,age:0};
     for(const a of section){a.group=g;a.x0=a.x;a.y0=a.y}
     groups.push(g)
    }
   }
  }
  function collapse(dt){
   if(inspected!==count)inspectTower();
   for(const g of groups){
    g.age+=dt;
    if(g.arm){
     g.omega+=Math.sign(g.arm)*(2+Math.abs(g.arm)*.07)*dt;
     g.angle+=g.omega*dt
    }
    if(!g.arm||Math.abs(g.angle)>.32){g.speed+=940*dt;g.fall+=g.speed*dt}
    const cs=Math.cos(g.angle),sn=Math.sin(g.angle);
    for(const a of g.section)if(!a.dead){
     const x=a.x0-g.pivot,y=a.y0-g.y;
     a.x=g.pivot+x*cs-y*sn;a.y=g.y+y*cs+x*sn+g.fall;
     const below=items.find(b=>!b.dead&&!b.group&&Math.abs(a.x-b.x)<30&&b.y>a.y&&b.y-a.y<30);
     if(a.y>=448||a.x<6||a.x>354||below||g.age>1.8){
      if(below&&g.speed+Math.abs(g.omega*x)>215)crumble(below);
      crumble(a)
     }
    }
   }
   for(let j=groups.length-1;j>=0;j--)if(groups[j].section.every(a=>a.dead))groups.splice(j,1)
  }

  function crumble(a){
   for(let k=0;k<4&&dust.length<70;k++)dust.push({x:a.x+rand(30)-15,y:a.y,v:rand(60)-30,start:t});
   if(wreck&&a.group&&a.group.speed>130&&t>quiet){
    quiet=t+.1;hub.buzz(13);spray(a.x,a.y,'#edaa6c',8,100)
   }
   hit(a)
  }
  function blast(p,r){
   pulse(p.x,p.y,'#ffae56',142);
   waves.push({x:p.x,y:p.y,start:t});hub.buzz(32)
   for(const a of items)if(!a.dead&&dist(p,a)<r)hit(a);
   spray(p.x,p.y,'#ffce62',26,280);shake=9
  }
  touch=(p,old)=>{
   if(missiles){aim={x:clamp(p.x,12,348),y:clamp(p.y,40,465)};return}
   if(wreck){held=true;
    const dx=clamp(p.x-180,-151,151),dy=clamp(p.y-23,12,420);
    len=clamp(Math.hypot(dx,dy),124,425);angle=Math.atan2(dx,dy);w=0}
   else if(!old){
    const target=items.filter(a=>!a.dead).sort((a,b)=>dist(a,p)-dist(b,p))[0];
    if(!target)return;
    if(bombs.includes(target))bombs.splice(bombs.indexOf(target),1);
    else{if(bombs.length===3)bombs.shift();bombs.push(target)}
    sound(850,.065);tool('폭파 '+bombs.length+'/3')
   }
  };
  cancel=()=>{aim=null;held=false};
  up=()=>{
   if(missiles){if(aim)launch(aim);aim=null;return}
   if(wreck)fx('cable');held=false;released=true};
  action=()=>{
   if(missiles){salvo=!salvo;setWeapon();note(salvo?'한 번에 미사일 3발':'한 곳에 정밀 타격');return}
   if(wreck){len=len<250?336:len<380?425:223;angle=-Math.asin(150/len);w=0;released=true;note('줄 길이 '+len)}
   else{
    if(!bombs.length)return note('벽돌을 먼저 눌러 주세요');
    if(fuses.length)return;
    bombs.forEach((a,j)=>fuses.push({x:a.x,y:a.y,at:t+(stagger?j*.32:0)}));
    bombs=[];tool()
   }
  };
  tick=dt=>{
   ordnance();
   if(wreck&&released&&!held&&!done){
    w+=(-1650/len*Math.sin(angle)-w*.12)*dt;angle+=w*dt;
    for(const a of items)if(!a.dead&&dist(ball(),a)<42){
     const speed=Math.abs(w*len);
     pulse(a.x,a.y,'#ffda91',32+Math.min(42,speed*.08));
     for(let j=0;j<6&&dust.length<70;j++)dust.push({x:a.x,y:a.y,v:Math.cos(angle)*w*len*.24+rand(74)-37,start:t});
     hit(a);w*=.97
    }
   }
   if(wreck){collapse(dt);return}
   for(const a of items)if(!a.dead){if(a.vy>8){a.vr??=(rand(2)-1)*2.4;a.rot=(a.rot||0)+a.vr*dt}else a.rot=(a.rot||0)*.82;
    const floor=items.find(b=>!b.dead&&b.k===a.k&&b.j<a.j&&b.y>=a.y&&b.y-a.y<33.1);
    if(floor||a.y>=447){
     if(a.vy>215){
      const idx=bombs.indexOf(a);
      if(idx>=0){bombs.splice(idx,1);tool(bombs.length?'폭파 '+bombs.length+'/3':undefined)}
      crumble(a);continue
     }
     a.vy=0;a.y=floor?floor.y-33:447
    }else{a.vy+=900*dt;a.y=Math.min(447,a.y+a.vy*dt)}
   }
  };
  draw=()=>{
   box(0,464,360,36,grad(0,464,0,500,'#afbdcd','#354356','#141829'));shadow(180,463,151,12)
   for(const a of items)if(!a.dead){
    c.save();c.translate(a.x,a.y);c.rotate(a.group?.angle||a.rot||0);
    solid(0,0,16.6,15.5,10,a.col,.16+Math.sin(a.k+4)*a.vy*.001,.23+a.vy*.0007,1);
    c.restore()

    if(bombs.includes(a)){
     c.save();c.setLineDash([6,5]);c.lineDashOffset=-t*18;c.lineWidth=1.4;c.strokeStyle='#ffbe70ac';
     c.beginPath();c.arc(a.x,a.y,97,0,tau);c.stroke();c.restore();
     halo(a.x+4,a.y-16,26+Math.sin(t*17)*6,'#ff7219e8');model(9,a.x,a.y,39);dot(a.x+4,a.y-16,3+Math.sin(t*17),"#ffe55b")}
   }
   if(showLoads)for(const {lo,hi,center,y} of loadMarks){
    line(lo,y,hi,y,4,'#46ffbc');line(center,y-20,center,y,2,'#fff3af');dot(center,y,5,'#ffbb34')
   }
   dust=dust.filter(p=>t-p.start<.76);
   for(const p of dust){
    const age=t-p.start;c.globalAlpha=.23*(1-age/.76);
    dot(p.x+p.v*age,p.y-age*51,7+age*32,'#dbc0ac')
   }
   c.globalAlpha=1;
   waves=waves.filter(w=>t-w.start<1.15);
   for(const {x,y,start} of waves){
    const life=(t-start)/1.15;
    c.save();c.globalAlpha=Math.sin(life*Math.PI)*.45;
    for(let j=0;j<12;j++){
     const u=x+Math.cos(j*4)*life*96,v=y-112*life+Math.sin(j*4)*life*57;
     const rad=10+life*34;
     const haze=c.createRadialGradient(u-3,v-5,0,u,v,rad);
     haze.addColorStop(0,'#c3afb0');haze.addColorStop(.5,'#513745cc');haze.addColorStop(1,'#412d4100');
     dot(u,v,rad,haze)
    }
    c.restore();if(t-start>=.55)continue;
    const age=(t-start)/.55,r=6+105*Math.sqrt(age);
    c.save();c.globalAlpha=1-age;
    const fire=c.createRadialGradient(x,y,0,x,y,r);
    fire.addColorStop(0,'#fffde5');fire.addColorStop(.48,'#ffb122');fire.addColorStop(1,'#ff380000');
    dot(x,y,r,fire);c.strokeStyle='#fff1bb';c.lineWidth=5*(1-age);c.stroke();c.restore()
   }
   paintFlights();
   if(wreck&&!missiles){const p=ball();
    if(held){
     let theta=angle,v=0;
     for(let k=1;k<=60;k++){
      v+=(-1650/len*Math.sin(theta)-v*.12)*.015;theta+=v*.015;
      if(k%4===0)dot(180+len*Math.sin(theta),23+len*Math.cos(theta),2.8-k*.026,'#ffeda5cd')
     }
    }
    line(180,22,p.x,p.y,5,'#d4d9e0');for(let k=0;k<1;k+=10/len)orb(180+(p.x-180)*k,22+(p.y-22)*k,4,'#8599b6');model(8,p.x,p.y,74,-angle);dot(180,22,9,'#ffd372')}
  }
 }
 if(i===2||i===9){
  const wind=i===2;
  let force=0,roar=0;
  const bolts=[];
  if(wind)control('벼락',()=>{
   if(done||bolts.length)return;
   const targets=items.filter(a=>!a.dead).sort((a,b)=>dist(a,cursor)-dist(b,cursor)).slice(0,4);
   for(const [j,a] of targets.entries()){
    const from=j?targets[j-1]:{x:cursor.x,y:-4};
    const path=[{x:from.x,y:from.y}];
    for(let k=1;k<9;k++)path.push({x:from.x+(a.x-from.x)*k/9+rand(26)-13,y:from.y+(a.y-from.y)*k/9+rand(12)-6});
    path.push({x:a.x,y:a.y});bolts.push({a,path,at:t+.09*j})
   }
  });
  grid(6,8,(k,j)=>{
   if(k===3&&j===4)return;
   item(35+58*k,66+55*j,19,colors[((k+j+round)%6+6)%6],{prop:wind?(k+j*3)%5:0,h:15+rand(22),vx:0,vy:0,spin:0,air:0})
  });
  const monster={x:209,y:286};
  const lots=items.map(a=>({x:a.x,y:a.y,a}));
  let beam=0;
  if(!wind)control('광선',()=>{
   beam=t+.42;fx('boom');shake=4;
   for(const a of items)if(!a.dead&&Math.abs(a.x-monster.x)<34&&a.y<=monster.y)hit(a)
  });
  function stomp(r){
   for(const a of items)if(!a.dead&&dist(a,monster)<r)hit(a);
   roar=r;sound(130,.32,true);shake=6
  }
  action=()=>{if(wind){force=t+5;note('강풍 5초')}else stomp(108)};
  function capture(a,p){
   if(a.dead||a.air||a.spin||dist(a,p)>=(force>t?147:95))return;
   a.spin=Math.atan2(a.y-p.y,a.x-p.x)||.01;sound(280,.25)
  }
  touch=(p,old)=>{
   if(wind){if(!old)fx('wind');for(const a of items)capture(a,p);return}
   monster.x=clamp(p.x,0,360);monster.y=clamp(p.y,0,500);
   if(!old)stomp(62);
   else for(const a of items)if(!a.dead&&dist(a,monster)<39)hit(a)
  };
  up=()=>{
   if(!wind)return;
   for(const a of items)if(a.spin){
    const angle=a.spin+1.1;
    a.spin=0;a.air=.85;
    a.vx=430*Math.cos(angle);a.vy=430*Math.sin(angle)
   }
   pulse(cursor.x,cursor.y,'#abfbff',force>t?147:95);
   sound(180,.4,true)
  };
  tick=dt=>{
   roar=Math.max(0,roar-160*dt);
   if(!wind)return;
   for(let j=bolts.length-1;j>=0;j--){
    const b=bolts[j];
    if(t<b.at)continue;
    if(!b.struck){
     b.struck=true;
     if(!b.a.dead){hit(b.a);pulse(b.a.x,b.a.y,'#a8d9ff',47)}
    }
    if(t>b.at+.34)bolts.splice(j,1)
   }
   for(const a of items)if(!a.dead){
    if(hand.size)capture(a,cursor);
    if(hand.size&&a.spin){
     a.spin+=dt*(force>t?10:7);
     const r=38+a.h;
     a.x+=(cursor.x+r*Math.cos(a.spin)-a.x)*dt*14;
     a.y+=(cursor.y+r*Math.sin(a.spin)-a.y)*dt*14
    }
    if(a.air>0){
     a.x+=a.vx*dt;a.y+=a.vy*dt;a.air-=dt;
     for(const b of items)if(b!==a&&!b.dead&&!b.air&&!b.spin&&dist(a,b)<29){
      b.vx=a.vx*.85;b.vy=a.vy*.85;b.air=.6;hit(a);break
     }
     if(a.air<=0||a.x<0||a.x>360||a.y<0||a.y>500)hit(a)
    }
   }
  };
  draw=()=>{

   for(const {x,y,a} of lots)if(a.dead||a.spin||a.air){
    shadow(x,y,22,12);
    for(let j=0;j<5;j++)box(x-16+(j*21)%28,y-8+(j*13)%14,6+j,4,j%2?'#58647b':'#9994a1',1)
   }
   for(const a of items)if(!a.dead){
    shadow(a.x,a.y+a.h/2,21,8);
    if(a.prop===1||a.prop===2){
     c.save();c.translate(a.x,a.y-(a.spin||a.air?16:0));c.rotate(a.spin||a.air*8||0);
     if(a.prop===1){
      box(-18,-10,36,20,a.col,6);box(-10,-8,20,16,metal(-10,20),4);
      for(const x of [-12,9])for(const y of [-11,8])box(x,y,6,4,'#161827',2)
     }else{
      line(0,15,0,-9,6,'#663628');
      for(let n=0;n<3;n++)face(['#105c50','#25885c','#79ce78'][n],[-17+n*3,8-n*10],[0,-15-n*9],[17-n*3,8-n*10])
     }
     c.restore();continue
    }
    if(a.prop===3&&(a.spin||a.air))face('#ec7043',[a.x-21,a.y-42],[a.x,a.y-62],[a.x+21,a.y-42]);
    solid(a.x,a.y-(a.spin||a.air?14:0),14,a.h*.5,11,a.col,a.spin||a.air*8||.30,.5+a.air*6,2)

   }
   if(wind){
    for(const b of bolts)if(t>=b.at){
     c.save();c.globalAlpha=clamp(1-(t-b.at)/.34,0,1);
     for(let j=1;j<b.path.length;j++){
      const a=b.path[j-1],p=b.path[j];
      line(a.x,a.y,p.x,p.y,9,'#66b8ff66');line(a.x,a.y,p.x,p.y,2,'#efffff')
     }
     c.restore()
    }
    const storm=force>t,spin=t*(storm?12:7);
    c.save();c.translate(cursor.x,cursor.y);
    shadow(0,26,39,12);
    const levels=window.hanpanReduced?12:22;
    for(let j=0;j<levels;j++){
     const u=j/levels,y=28-u*112,r=(9+55*u*u)*(storm?1.32:1);
     const x=Math.sin(u*5+t*3)*u*14;
     ellipse(x,y,r,r*.29+3,storm?'#ffcc7019':'#9bdeff20');
     for(let k=0;k<2;k++){
      const a=spin-u*10+k*Math.PI;
      c.beginPath();c.ellipse(x,y,r,r*.29+3,Math.sin(t+u)*.12,a,a+1.85);
      c.strokeStyle=k?'#fff9':storm?'#ffcd67cc':'#62d9ffb2';c.lineWidth=1+u*2;c.stroke()
     }
    }
    for(let j=0;j<32;j++){
     const u=(j*.618+t*.85)%1,r=12+u*64,a=spin+j*7;
     line(Math.cos(a)*r,23-u*99+Math.sin(a)*r*.3,Math.cos(a+.13)*r,22-u*99+Math.sin(a+.13)*r*.3,2,j%3?'#eafcff':'#ffbd64')
    }
    c.restore()
   }else{
    if(beam>t){
     const w=(beam-t)*54;
     line(monster.x,monster.y,monster.x,-5,w*2,'#70feff5c');line(monster.x,monster.y,monster.x,-5,w,'#e5ffff')
    }
    if(roar){c.beginPath();c.arc(monster.x,monster.y,roar,0,tau);c.strokeStyle='#ffec98';c.stroke()}
    shadow(monster.x,monster.y+25,41,12);model(13,monster.x,monster.y-10+4*Math.sin(t*9),103,.09*Math.sin(t*7))
   }
  }
 }
 if(i===4){
  tool('재료 선택');
  action=()=>{
   const panel=document.createElement('div');panel.className='fruitPicker';
   const labels=['모둠 과일','열대 모둠','비누','수박','오렌지','키위','복숭아','구아바','레몬','토마토','코코넛','아보카도','자몽','용과','무화과','닫기'];
   labels.forEach((label,n)=>{
    const btn=document.createElement('button');btn.textContent=label;
    btn.onclick=()=>{panel.remove();if(n!==15)play(4,n===2?1:n===1?2:0,0,free,slow,n-3)};
    panel.append(btn)
   });
   view.querySelector('#rest').append(panel)
  }
 }
 if(i===4&&round%2===0){
  // A sphere intersected with half-spaces. The frontmost ray hit is either rind or flesh.
  const R=46,skins=[[49,154,62],[252,128,8],[138,91,48],[221,43,74],[63,170,49],[246,199,17],[218,34,16],[114,65,40],[55,99,28],[250,138,36],[230,39,101],[101,45,104]];
  const flesh=[[251,59,80],[255,155,23],[152,211,52],[255,225,164],[255,142,166],[255,224,71],[252,66,37],[250,241,215],[177,211,72],[255,98,88],[255,250,243],[212,53,78]];
  function piece(x,y,kind,planes=[]){
   return {x,y,kind,planes,vx:0,vy:0,spin:0,dx:0,dy:0,r:R,dirty:true,canvas:document.createElement('canvas')}
  }
  grid(2,3,(k,j)=>{
   const x=93+174*k,y=108+143*j,kind=choice>=0?choice:2*j+k+(round===2?6:0);
   item(x,y,R,colors[kind],{parts:[piece(x,y,kind)]});count++
  });
  status=()=>count+'조각';
  // Stable texture samples without periodic rows or columns.
  const detail=dpr>2&&window.hanpanQuality!==0?282:188;
  const texture=new Float32Array(detail*detail);
  let seed=71413;
  for(let k=0;k<texture.length;k++){
   seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;
   texture[k]=(seed>>>0)/4294967296
  }
  function render(b){
   if(!b.dirty)return;
   // Keep cut surfaces sharp while turning. Reuse the backing store between frames.
   const size=b.spin?188:detail,scale=94/size;
   const cv=b.canvas;if(cv.width!==size)cv.width=cv.height=size;
   const ctx=cv.getContext('2d');
   if(b.image?.width!==size)b.image=ctx.createImageData(size,size);
   const img=b.image,data=img.data;
   data.fill(0);
   const kind=b.kind,skin=skins[kind],inside=flesh[kind];
   let sx=0,sy=0,n=0,minX=47,minY=47,maxX=-47,maxY=-47;
   for(let j=0;j<size;j++)for(let k=0;k<size;k++){
    const x=(k+.5)*scale-47,y=(j+.5)*scale-47,h=R*R-x*x-y*y;
    if(h<=0)continue;
    let z=Math.sqrt(h),low=-z,face=null;
    for(const p of b.planes){
     const d=p.d-p.x*x-p.y*y;
     if(Math.abs(p.z)<.00001){if(d<0){low=100;break}}
     else if(p.z>0){if(d/p.z<z){z=d/p.z;face=p}}
     else low=Math.max(low,d/p.z)
    }
    if(z<=low)continue;
    sx+=x;sy+=y;n++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
    let col=skin,light=1,shine=0;
    const grain=texture[Math.floor(j*detail/size)*detail+Math.floor(k*detail/size)];
    if(face){
     const rad=Math.sqrt(Math.max(1,R*R-face.d*face.d));
     const u=x-face.d*face.x,v=y-face.d*face.y,w=z-face.d*face.z;
     const r=Math.sqrt(u*u+v*v+w*w)/rad;
     const angle=Math.atan2(w,v*face.x-u*face.y);
     col=inside;
     light=.81+.16*face.z+.045*grain-.14*(face.x+face.y)-.09*r*r;
     shine=grain>.975?14:0;
     if(kind===6){
      const chamber=Math.sin(angle*3);
      if(r<.21||Math.abs(chamber)<.16)shine=42;
      else if(r<.78){light*=.78;if(Math.cos(18*angle+r*2)>.78&&r>.46&&r<.64)col=[255,206,105]}
     }else if(kind===7){
      if(r<.63){col=[161,190,187];light=.64+.28*r;shine=grain*10}
     }else if(kind===8){
      if(r<.46&&Math.abs(face.d)<22){
       const bulge=Math.sqrt(1-(r/.46)**2);
       if(face.pit){col=[164,78,33];light=.49+.65*bulge-.021*(u+v)}
       else{col=[207,208,98];light=1-.35*bulge+.015*(u+v)}
      }
      else shine=(1-r)*90
     }else if(kind>=10){
      if(grain>.966)col=kind===10?[33,24,41]:[255,217,125];
      if(kind===11)light+=.16*Math.sin(18*angle+8*r)
     }else if(kind===1||kind===5||kind===9){
      if(Math.abs(Math.sin(angle*5))<.044/Math.max(.1,r)||r<.1)shine=70;
      const vein=Math.abs(Math.sin(angle*5));
      light+=.07*Math.sin(angle*80)+.105*Math.sin(42*r+angle*4)*Math.sin(angle*39);
      if(r>.15&&r<.85&&vein>.25&&grain>.89)shine+=37
     }else if(kind===3){
      const edge=.255+.014*Math.sin(13*angle)+.008*Math.sin(21*angle);
      if(r<edge&&Math.abs(face.d)<15){
       col=face.pit?[163,74,31]:[240,147,82];
       light+=.14*Math.sin(22*angle+r*14)-.27*r/edge
      }else if(r<.43){col=[255,170+115*r,125+85*r];light+=.05*Math.sin(angle*42)}
     }else{
      const m=kind===2?14:8;
      if(kind===2){
       light+=.04*Math.cos(angle*75+2*r);
       if(r<.24+.018*Math.cos(angle*8))col=[239,247,171]
      }
      if(Math.abs(r-(kind===2?.39:.62)-.04*Math.sin(3*angle))<.095&&Math.abs(Math.sin(angle*m))<.39)col=[52,30,29];
      light+=.04*Math.cos(angle*35)
     }
     if(r>.96)col=skin;
     else if(r>.88&&kind!==2)col=[255,237,177]
    }else{
     const l=(-.42*x-.55*y+.72*z)/R;
     light=.47+.60*Math.max(0,l)+grain*.025;
     if(kind===0)light+=.17*Math.sin(14*Math.atan2(x,z)+.4*Math.sin(y*.4));
     if(kind===2||kind===7||kind===8)light+=.09+grain*.105;
     if(kind===7)light+=.13*Math.sin(x*2+y*.19);
     if(kind===6)light+=.055*Math.sin(8*Math.atan2(x,z));
     if(kind===10)light+=.15*Math.cos(.37*x+.09*y)*Math.sin(.29*y);
     // Pores, varying pigment and a broad reflection from the cutting board.
     const rim=1-z/R;
     if(kind===1||kind===5||kind===9){
      light+=.04*(grain-.5);
      if(grain<.04)light-=.05
     }
     if(kind===3||kind===4){
      light+=.09*Math.sin(13*Math.atan2(x,z)+y*.05)+.06*Math.cos(y*.14+x*.32);
      if(grain>.985)shine+=22
     }
     if(kind===2)light+=.035*Math.sin(x*3+y*.4);
     light+=rim*rim*(.12+.16*y/R);
     const spec=Math.max(0,(-.29*x-.39*y+.873*z)/R);
     shine+=(kind===2?18:110)*Math.pow(spec,48)+18*Math.pow(spec,6)+rim*rim*26
    }
    const idx=(j*size+k)*4;
    for(let m=0;m<3;m++)data[idx+m]=col[m]*light+shine;
    data[idx+3]=255*Math.min(1,h/(2*R*scale),(z-low)/scale)
   }
   ctx.putImageData(img,0,0);b.mask=data;b.dirty=false;
   Object.assign(b,{minX,minY,maxX,maxY});b.dx=sx/(n||1);b.dy=sy/(n||1);b.r=Math.sqrt(n/Math.PI)*scale
  }
  let start;
  // Bake the board once instead of repainting grain every frame.
  const wood=document.createElement('canvas');wood.width=720;wood.height=1000;
  const wc=wood.getContext('2d');wc.scale(2,2);
  wc.fillStyle='#653727';wc.fillRect(0,0,360,500);
  for(let k=0;k<6;k++){
   const gradient=wc.createLinearGradient(k*60,0,k*60+60,0);
   gradient.addColorStop(0,'#985d3d');gradient.addColorStop(.5,k%2?'#aa714b':'#ac6a43');gradient.addColorStop(1,'#975835');
   wc.fillStyle=gradient;wc.fillRect(k*60,0,60,500);
   for(let j=0;j<72;j++){
    const x=60*k+3+rand(54),y=rand(500)-60;
    wc.strokeStyle=j%3?'#44210d19':'#ffe6b223';wc.lineWidth=.3+rand(.6);
    wc.beginPath();wc.moveTo(x,y);wc.bezierCurveTo(x-4,y+50,x+4,y+90,x,y+100+rand(165));wc.stroke()
   }
  }
  const shade=wc.createRadialGradient(175,210,70,180,240,310);
  shade.addColorStop(0,'#ffce8c11');shade.addColorStop(1,'#21090d88');
  wc.fillStyle=shade;wc.fillRect(0,0,360,500);
  for(let k=0;k<2;k++){
   wc.strokeStyle=k?'#33130888':'#ffe7b958';wc.lineWidth=2;wc.beginPath();wc.roundRect(10,42-k*2,340,450,16);wc.stroke()
  }
  const history=[],drops=[],stains=[];
  let moving=false,held=null,started=0,force=0;
  const tip=view.querySelector('.tip');
  function hint(){
   tip.textContent=moving?'조각을 잡아 옮기거나 휙 던져 보세요.':free?'계속 잘라 보세요. 재료를 누르면 새로 채워요.':'과일마다 4조각씩 · 빠르게 그으면 멀리 튀어요.'
  }
  refreshHint=hint;hint();
  const moveButton=control('손으로',()=>{moving=!moving;moveButton.textContent=moving?'칼로':'손으로';moveButton.classList.toggle('on',moving);hint()});
  const undo=control('되돌리기',()=>{
   if(!history.length)return note('첫 상태예요');
   const snap=history.pop();
   items.forEach((a,j)=>{
    a.parts=snap.groups[j].map(b=>Object.assign(piece(b.x,b.y,b.kind),b));
    a.dead=a.parts.length>=4
   });
   count=snap.count;stains.splice(0,stains.length,...snap.stains);
   done=false;celebrated=false;bits=[];drops.length=0;trails=[];tool('재료 선택');undo.disabled=!history.length
  });
  undo.disabled=true;
  function snapshot(){
   return {count,stains:stains.slice(),groups:items.map(a=>a.parts.map(({x,y,planes,kind,ax,ay,spin,vx,vy})=>
    ({x,y,planes:planes.map(p=>({...p})),kind,ax,ay,spin,vx,vy})))}
  }
  function save(snap){
   history.push(snap);if(history.length>12)history.shift();undo.disabled=false
  }
  function splash(x,y,kind){
   const juice='rgb('+flesh[kind]+')';
   const size=kind===7?5:kind===6?22:12;
   stains.push({x,y,r:size,col:juice,mark:true,angle:Math.atan2(cursor.y-start.y,cursor.x-start.x)});
   for(let n=0;n<16&&drops.length<150;n++){
    const angle=rand(tau),v=(55+rand(150))*(.6+force);
    drops.push({x,y,z:1,vx:v*Math.cos(angle),vy:v*Math.sin(angle),vz:65+rand(145),
     col:juice,r:1+rand(2.7),seed:(kind===0||kind===6)&&n<4,angle})
   }
   if(kind===7)fx('wood');
   else if(kind===8||kind===2)fx('soap');
   else{fx('slice');if(kind===6||kind===0)sound(470+rand(130),.13)}
  }
  function drawJuice(dt){
   for(const s of stains){
    c.save();c.translate(s.x,s.y);c.rotate(s.angle);
    c.globalAlpha=s.seed?1:s.mark?.38:.68;
    ellipse(0,0,s.r*1.4,s.r*.86,s.seed?'#302022':s.col);
    ellipse(-s.r*.4,-s.r*.4,s.r*.35,s.r*.13,'#ffffffa1');c.restore()
   }
   for(let j=drops.length-1;j>=0;j--){
    const d=drops[j];
    d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.vz-=760*dt;
    if(d.z<=0){
     if(d.seed&&Math.abs(d.vz)>60){d.vz*=-.45;d.z=1;d.vx*=.63;d.vy*=.63}
     else{stains.push(d);drops.splice(j,1);continue}
    }
    if(!d.seed&&d.z>12)line(d.x,d.y-d.z,d.x-d.vx*.035,d.y-d.z+(d.vz-d.vy)*.035,d.r*.85,d.col);
    shadow(d.x,d.y,3,1.5);ellipse(d.x,d.y-d.z,d.r*1.3,d.r,d.seed?'#302022':d.col);
    dot(d.x-1,d.y-d.z-1,.75,'#fff9')
   }
   if(stains.length>200)stains.splice(0,stains.length-200)
  }
  function pick(p){
   return items.flatMap(a=>a.parts).reverse().find(b=>{
    render(b);
    const s=b.canvas.width,x=Math.floor((p.x-b.x+47)*s/94),y=Math.floor((p.y-b.y+47)*s/94);
    return x>=0&&x<s&&y>=0&&y<s&&b.mask[4*(y*s+x)+3]
   })
  }
  let prior,previousTime;
  touch=(p,old)=>{
   const now=performance.now();
   if(!old){
    start=p;started=previousTime=now;prior=snapshot();
    held=moving?pick(p):null;
    if(held){held.vx=held.vy=0;held.spin=0;held.dirty=true}
   }else if(held){
    const dx=p.x-held.pointerX,dy=p.y-held.pointerY;
    const dt=Math.max(.012,(now-previousTime)/1000);
    held.x+=dx;held.y+=dy;
    if(dx||dy){
     held.vx=clamp(dx/dt,-520,520);held.vy=clamp(dy/dt,-520,520);previousTime=now
    }
   }
   if(held){held.pointerX=p.x;held.pointerY=p.y}
  };

  function slice(b){
   render(b);
   const len=dist(start,cursor);
   if(len<13||b.r<10)return [b];
   const nx=(start.y-cursor.y)/len,ny=(cursor.x-start.x)/len;
   const d=(start.x-b.x)*nx+(start.y-b.y)*ny;
   if(Math.abs(d)>R-3)return [b];
   const size=b.canvas.width;
   let crossed=0;
   for(let s=0;s<=len;s+=2){
    const x=Math.floor((start.x+s*ny-b.x+47)*size/94),y=Math.floor((start.y-s*nx-b.y+47)*size/94);
    if(x>=0&&x<size&&y>=0&&y<size&&b.mask[(y*size+x)*4+3])crossed++
   }
   if(crossed<5)return [b];
   const impulse=(47+force*128)*(b.kind===7?.7:1);
   const pair=[-1,1].map(sign=>{
    const x=nx*sign,y=ny*sign;
    const child=piece(b.x-x*3,b.y-y*3,b.kind,[...b.planes.map(p=>({...p})),{x,y,z:0,d:d*sign,pit:sign===1}]);
    Object.assign(child,{vx:-x*impulse+ny*force*43,vy:-y*impulse-nx*force*43,spin:2.5+force*1.3+.36*sign,ax:x,ay:y});
    render(child);return child
   });
   if(pair.some(q=>q.r<7))return [b];
   count++;splash(b.x+nx*d,b.y+ny*d,b.kind);
   return pair
  }
  up=()=>{
   if(moving){
    if(held){
     if(performance.now()-previousTime>110)held.vx=held.vy=0;
     save(prior);held=null
    }
    return
   }
   force=clamp(dist(start,cursor)/Math.max(75,performance.now()-started)/1.65,.04,1);
   const before=count;
   for(const a of items){
    if(a.parts.length>=16){
     if(free&&dist(start,cursor)<8&&a.parts.includes(pick(start))){
      count-=a.parts.length-1;a.dead=false;a.parts=[piece(a.x,a.y,a.parts[0].kind)]
     }
     continue
    }
    a.parts=a.parts.flatMap(slice);
    a.dead=a.parts.length>=4
   }
   if(count!==before){
    pulse((start.x+cursor.x)/2,(start.y+cursor.y)/2,'#afffff',dist(start,cursor),Math.atan2(cursor.y-start.y,cursor.x-start.x));
    save(prior);hub.buzz(5+Math.round(force*9))}
   else if(free&&items.some(a=>a.parts.length>=16))note('작은 조각을 탭해 새 과일 받기')
  };
  function roll(b,dt){
   b.x+=b.vx*dt;b.y+=b.vy*dt;
   const drag=Math.exp(-4*dt);b.vx*=drag;b.vy*=drag;
   if(!b.spin)return;
   const angle=b.spin*dt,cs=Math.cos(angle),sn=Math.sin(angle);
   for(const p of b.planes){
    const dot=p.x*b.ax+p.y*b.ay,delta=dot*(cs-1)-sn*p.z;
    p.x+=delta*b.ax;p.y+=delta*b.ay;p.z=p.z*cs+sn*dot
   }
   b.spin*=drag;if(b.spin<.14)b.spin=0;
   b.dirty=true
  }
  draw=()=>{
   const parts=items.flatMap(a=>a.parts);
   const dt=Math.min(.05,t-lastRoll);lastRoll=t;
   c.drawImage(wood,0,0,360,500);drawJuice(dt);
   for(const b of parts){
    if(!hand.size)roll(b,dt);
    render(b)
   }
   for(let j=0;j<parts.length&&!hand.size;j++){
    const b=parts[j];
    for(let k=j+1;k<parts.length;k++){
     const q=parts[k];
     const x=b.x+b.dx-q.x-q.dx,y=b.y+b.dy-q.y-q.dy,l=Math.hypot(x,y)||1;
     const push=((b.r+q.r)*.94-l)*.28;
     if(push>0){
      const approach=((b.vx-q.vx)*x+(b.vy-q.vy)*y)/l;
      if(approach<0){
       const mass=b.r*b.r/(b.r*b.r+q.r*q.r),imp=-1.48*approach/l;
       b.vx+=imp*x*(1-mass);b.vy+=imp*y*(1-mass);
       q.vx-=imp*x*mass;q.vy-=imp*y*mass
      }
      b.x+=push*x/l;b.y+=push*y/l;q.x-=push*x/l;q.y-=push*y/l
     }
    }
   }
   for(const b of parts){
    for(const key of ['x','y']){
     const horiz=key==='x',axis=horiz?'X':'Y';
     const pos=clamp(b[key],(horiz?4:37)-b['min'+axis],(horiz?356:496)-b['max'+axis]);
     if(Math.abs(pos-b[key])>.01)b['v'+key]*=-.44;
     b[key]=pos
    }
   }
   for(const b of parts){
    c.save();c.translate(b.x+b.dx+5,b.y+b.dy+b.r*.48);c.scale(1,.71);
    halo(0,0,Math.max(1,b.r*1.3),'#170612db');c.restore()
   }
   for(const b of parts){
    c.drawImage(b.canvas,b.x-47,b.y-47,94,94);
    if(!b.planes.length&&b.kind!==7&&b.kind!==2){
     c.save();c.translate(b.x,b.y-41);c.rotate(-.42);
     if(b.kind===6){
      for(let k=0;k<5;k++){c.rotate(tau/5);ellipse(6,0,10,3,'#447123')}
     }else{
      line(0,3,2,-10,4,'#683d21');ellipse(12,-6,12,5,'#8ccc39');line(3,-5,20,-6,1,'#dffa8f')
     }
     c.restore()
    }
   }
   if(!free){
    for(const a of items)if(a.dead){
     const b=a.parts.reduce((p,q)=>p.r>q.r?p:q);
     dot(b.x+b.dx,b.y+b.dy,8,'#053531ad');text('✓',b.x+b.dx,b.y+b.dy,11,'#c3fff5')
    }
    text(items.filter(a=>a.dead).length+' / 6 완료',304,21,14,'#fff3cb')
   }
   if(hand.size&&!moving){line(start.x,start.y,cursor.x,cursor.y,4,'#93ffff44');line(start.x,start.y,cursor.x,cursor.y,1.4,'#ffffff')}
  };
  let lastRoll=0;
 }
 else if(i===4){
  const soap=true;
  refreshHint=()=>{view.querySelector('.tip').textContent=free?'비누를 원하는 크기로 잘라 보세요.':'각각 4조각 이상으로 나눠 보세요.'};refreshHint();
  status=()=>count+'조각';
  // Keep each polygon in the original texture coordinates, translating it after cuts.
  grid(2,3,(k,j)=>{
   const poly=Array.from({length:48},(_,n)=>{
    const u=Math.cos(n*tau/48),v=Math.sin(n*tau/48);
    const edge=z=>Math.sign(z)*Math.sqrt(Math.abs(z));
    return soap?[52*edge(u),37*edge(v)]:[51*u,51*v+5]
   });
   item(93+k*174,108+j*143,56,colors[2*j+k],{fruit:15+(2*j+k+round)%6,parts:[{poly,x:0,y:0}]});
   count++
  });
  function area(poly){
   return Math.abs(poly.reduce((v,[x,y],j)=>{
    const [u,w]=poly[(j+1)%poly.length];return v+x*w-y*u
   },0))/2
  }
  function split(a,b,p,q){
   const len=dist(p,q);
   if(len<14)return [b];
   const nx=(p.y-q.y)/len,ny=(q.x-p.x)/len;
   const x=p.x-a.x-b.x,y=p.y-a.y-b.y;
   const gap=([u,v])=>(u-x)*nx+(v-y)*ny;
   const halves=[[],[]],cuts=[];
   b.poly.forEach((m,j)=>{
    const n=b.poly[(j+1)%b.poly.length],d=gap(m),e=gap(n);
    halves[d<0?0:1].push(m);
    if((d<0)!==(e<0)){
     const z=m.map((u,k)=>u+(n[k]-u)*d/(d-e));
     cuts.push((z[0]-x)*ny-(z[1]-y)*nx);
     halves.forEach(h=>h.push(z))
    }
   });
   // A short stroke on one side must not slice a distant piece.
   if(cuts.length!==2||Math.min(...cuts)>len+2||Math.max(...cuts)<-2||halves.some(h=>area(h)<150))return [b];
   count++;
   const mid=clamp((cuts[0]+cuts[1])/2,0,len);
   spray(p.x+ny*mid,p.y-nx*mid,soap?'#efffff':a.col,7,85);
   pulse(p.x+ny*mid,p.y-nx*mid,'#acffff',86,Math.atan2(-nx,ny));fx(soap?'soap':'slice');
   if(t>lastBuzz){hub.buzz(6);lastBuzz=t+.07}
   return halves.map((poly,j)=>({
    poly,x:clamp(b.x+nx*(j?4:-4),-19,19),y:clamp(b.y+ny*(j?4:-4),-16,16)
   }))
  }
  touch=(p,old)=>{
   for(const a of items){
    if(!old)a.path=[];
    if(dist(a,p)<78)a.path.push(p)
   }
  };
  up=()=>{
   for(const a of items){
    if(a.path.length<2)continue;
    a.parts=a.parts.flatMap(b=>split(a,b,a.path[0],a.path[a.path.length-1]));
    a.dead=a.parts.length>=4
   }
  };
  draw=()=>{
   for(const a of items){
    for(const b of a.parts){
     c.save();c.translate(a.x+b.x,a.y+b.y);
     c.beginPath();b.poly.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
     c.save();c.translate(0,5);c.fillStyle='#230c1855';c.fill();c.restore();
     c.clip();model(soap?21:a.fruit,0,0,136);if(soap){c.strokeStyle='#ffffffaa';c.lineWidth=2.2;c.beginPath();b.poly.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.stroke();c.fillStyle='rgba(255,255,255,.12)';c.fillRect(-55,-45,110,16)}c.restore()
    }
    if(a.dead)text('✓',a.x+64,a.y-46,16,'#9affd2')
   }
  }
 }
 if(i===5){
  const stock=[
   ['햄버거',10,75,'#ffb437'],['고무공',-1,149,'#57eadc'],['탄산 캔',4,50,'#ff7951'],
   ['수박',-2,72,'#ff4456'],['젤리',-3,124,'#ed61b8'],['물풍선',-4,84,'#6ddfff'],
   ['브라운관',3,40,'#95efff'],['장난감 로켓',12,86,'#ed7952'],['미니 자동차',11,68,'#ffcf62']
  ];
  const [label,object,limit,tint]=stock[round%stock.length];
  const elastic=object===-1||object===-3;
  let height=170,pressed=0,peak=0,burst=false,rate=0,spills=[];
  item(180,345,90,tint);
  const strip=document.createElement('canvas');strip.width=strip.height=216;
  let loaded=false,top=0,bottom=216;
  view.querySelector('.tip').textContent=elastic?'꾹 눌렀다 놓아 보세요. 끝까지 누르면 터져요.':'놓으면 압축판이 올라가요. 흰 눈금에서 재료가 터져요.';
  tool('재료 선택');
  function picker(){
   const panel=document.createElement('div');panel.className='fruitPicker';
   [...stock,['닫기']].forEach(([name],n)=>{
    const btn=document.createElement('button');btn.textContent=name;
    btn.onclick=()=>{panel.remove();if(n<stock.length)play(5,n,0,false,slow)};
    panel.append(btn)
   });
   view.querySelector('#rest').append(panel)
  }
  action=picker;
  control('다음 물건',()=>play(5,round+1,0,false,slow));
  let slam=false;
  control('급강하',()=>{
   if(done||slam)return;
   slam=true;fx('cable');note('급강하')
  });
  function rupture(){
   for(const side of [-1,1])pulse(180+side*72,height,elastic?'#88eefa':'#ffce76',62);
   burst=true;shake=elastic?4:8;hub.buzz(elastic?11:24);
   fx(object===3?'glass':object===-4?'water':object===-2?'slice':elastic?'pop':'impact');
   const n=object===-4?72:object===-2?58:34;
   for(let k=0;k<n;k++){
    const side=k%2?1:-1;
    spills.push({x:180+side*65,y:height+rand(22),vx:side*(90+rand(310)),vy:-40-rand(220),
     angle:rand(tau),size:1+rand(4),col:object===-2&&k%6===0?'#281422':object===10?['#ffb330','#77bc42','#e9472a'][k%3]:tint})
   }
  }
  tick=dt=>{
   if(hand.size&&height<410&&t>quiet){fx('piston');quiet=t+.38}
   height=clamp(height+dt*(slam?940:hand.size?178*(burst?1:1-.48*clamp(pressed/limit,0,1)):-290),170,411);
   const contact=Math.max(0,height-260);
   if(contact>peak){
    peak=contact;
    if(Math.floor(peak/18)>count){count++;sound(260-count*11,.1,true);hub.buzz(6)}
   }
   if(elastic&&!burst){
    rate+=(-160*pressed-13*rate)*dt;pressed+=rate*dt;
    if(pressed<contact){pressed=contact;rate=0}
   }else pressed=Math.max(pressed,contact);
   if(!burst&&pressed>=limit)rupture();
   if(contact>=150){
    if(slam){pulse(180,414,'#ffba58',155);shake=10;fx('boom');slam=false}
    hit(items[0],1)
   }
  };
  status=()=>label;
  function softBody(crush){
   const jelly=object===-3,water=object===-4;
   const h=81-pressed/2,w=Math.min(138,81/Math.sqrt(Math.max(.1,1-crush)));
   c.save();c.translate(180,422-h);
   if(jelly)c.transform(1,0,clamp(rate*.0009,-.18,.18),1,0,0);
   c.scale(w/81,h/81);
   const g=c.createRadialGradient(-31,-41,2,-6,-9,95);
   g.addColorStop(0,'#ffffff');g.addColorStop(.19,jelly?'#ffb1d9':water?'#cdf7ff':'#92fff2');
   g.addColorStop(.55,tint);g.addColorStop(1,jelly?'#830c70':water?'#135cbe':'#006168');
   if(jelly){
    box(-81,-81,162,162,g,34);
    for(let k=0;k<14;k++)dot(k*53%121-60,k*31%127-63,2+k%4,'#ffffff59');
    box(-55,-71,93,7,'#fff8',4)
   }else{
    dot(0,0,81,g);
    if(water){
     ellipse(0,24,72,13,'#c9ffff44');ellipse(0,25,64,7,'#154bd53c')
    }else{
     c.save();c.beginPath();c.arc(0,0,81,0,tau);c.clip();c.rotate(-.39);
     for(const y of [-9,9])line(-84,y,84,y,8,'#fff2bd');c.restore()
    }
    ellipse(-32,-49,19,7,'#ffffffa6')
   }
   c.restore()
  }
  function crushModel(crush){
   if(!loaded&&atlas.naturalWidth){
    const side=atlas.naturalWidth/5;
    const ctx=strip.getContext('2d');
    ctx.drawImage(atlas,object%5*side,Math.floor(object/5)*side,side,side,0,0,216,216);
    // Fit both platens to opaque rows, ignoring the transparent atlas margin.
    try{
     const alpha=ctx.getImageData(0,0,216,216).data;
     let first=216,last=-1;
     for(let y=0;y<216;y++)for(let x=0;x<216;x++)if(alpha[(216*y+x)*4+3]>110){
      first=Math.min(y,first);last=y;break
     }
     if(last>first){top=first;bottom=last+1}
    }catch{top=27;bottom=189}
    loaded=true
   }
   c.save();c.translate(180,422);c.scale(1,Math.max(10,162-pressed)/(bottom-top));
   for(let y=top;y<bottom;y+=2){
    const fold=object===4?Math.cos(y*.215)*.39:.24;
    const width=213*(1+crush*fold*(1-Math.abs(y-108)/125));
    const shift=crush*(object===10?26*Math.sin(y*.08):object===11?(110-y)*.31:10*Math.cos(.12*y));
    c.drawImage(strip,0,y,216,2,shift-width/2,y-bottom,width,2.4)
   }
   if(burst&&object===3){
    for(let j=0;j<9;j++)line(-24,-80,-24+45*Math.cos(j*2.4),-80+37*Math.sin(j*2.4),2,'#e4feff')
   }
   c.restore()
  }
  draw=()=>{
   const dt=Math.min(.05,t-lastDraw);lastDraw=t;
   for(const x of [23,311])box(x,46,26,398,metal(x,26));
   box(132,0,96,height-30,metal(132,96));shadow(180,422,118,14);
   const crush=clamp(pressed/150,0,1);
   if(object>=0)crushModel(crush);
   else if(!burst){
    if(object===-2){
     c.save();c.translate(180,422);c.scale(1+crush*.64,1-pressed/162);
     orb(0,-81,81,'#7ace43');
     for(let j=-2;j<=2;j++){
      c.strokeStyle='#12592ead';c.lineWidth=7;c.beginPath();c.moveTo(0,-161);
      c.bezierCurveTo(j*45,-132,j*45,-32,0,-2);c.stroke()
     }
     c.restore()
    }else softBody(crush)
   }else{
    ellipse(180,418,105,5,tint);
    if(object===-2)for(const side of [-1,1]){
     c.save();c.translate(180+side*73,419);c.scale(1,Math.min((421-height)/56,.85));c.rotate(side*.2);
     ellipse(0,-20,55,20,'#22794d');ellipse(0,-25,51,16,'#ffc88e');ellipse(0,-26,48,13,tint);c.restore()
    }
   }
   for(const d of spills){
    d.vy+=630*dt;d.y+=d.vy*dt;d.x+=d.vx*dt;d.angle+=d.vx*.03*dt;
    if(d.y>419){d.y=419;d.vy=-Math.abs(d.vy)*.24;d.vx*=.68}
    if(d.x<12||d.x>348){d.vx*=-.28;d.x=clamp(d.x,12,348)}
    c.save();c.translate(d.x,d.y);c.rotate(d.angle);
    if(object===3||object>4)box(-d.size,-2,d.size*2,5,d.col,1);
    else ellipse(0,0,d.size,d.size*.68,d.col);
    c.restore()
   }
   const pressure=clamp((height-260)/150,0,1);
   box(55,49,250,16,'#101827',6);
   if(pressure>0)box(58,52,244*pressure,10,grad(58,0,302,0,'#71efd4','#f8db60','#ff5d41'),3);
   line(58+244*limit/150,48,58+244*limit/150,66,2,'#fff');
   box(122,71,116,24,'#101827df',9);text('압력 '+Math.round(pressure*100)+'%',180,83,14);
   for(const y of [height-35,422]){
    box(14,y,332,35,grad(0,y,0,y+35,'#ffefad','#ffba25','#945218'),6);
    for(let x=30;x<336;x+=35)line(x,y+29,x+16,y+6,12,'#182139');
    line(18,y+2,342,y+2,2,'#fff9');line(18,y+33,342,y+33,2,'#451700cc');
    for(const x of [23,337]){
     dot(x,y+17,7,'#111928');dot(x,y+17,5,metal(x-5,10));line(x-2,y+19,x+2,y+15,1.4,'#26334b')
    }
    if(pressure>.45&&!burst)halo(180,y+17,90,'#ff4a1855')
   }
  };
  let lastDraw=0
 }
 if(i===7){
  let wide=false,scan=-1;
  control('세척 파도',()=>{
   if(done||scan>=0)return;
   scan=0;fx('water')
  });
  const nozzle=control('넓게 분사',()=>{wide=!wide;nozzle.classList.toggle('on',wide);nozzle.textContent=wide?'집중 분사':'넓게 분사'});
  const water=[];let lastWash=null;
  const lw=Math.round(360*dpr),lh=Math.round(500*dpr),foam=[];
  const layer=document.createElement('canvas');layer.width=lw;layer.height=lh;const g=layer.getContext('2d');
  g.scale(dpr,dpr);
  const grime=g.createLinearGradient(24,54,336,452);grime.addColorStop(0,'#6e4a33');grime.addColorStop(.5,'#82593f');grime.addColorStop(1,'#533626');
  g.fillStyle=grime;g.fillRect(24,54,312,398);
  for(let j=0;j<2400;j++){g.fillStyle=['#46281e77','#c4966a55','#2a1f1980','#8f644855'][j%4];g.beginPath();g.arc(28+rand(304),58+rand(390),1+rand(8.5),0,tau);g.fill()}
  for(let j=0;j<320;j++){
   const x=30+rand(302),y=59+rand(352),h=4+rand(31);
   g.fillStyle=j%3?'#34170824':'#e5a46626';
   g.beginPath();g.roundRect(x,y,1+rand(4),h,3);g.fill()
  }
  g.globalCompositeOperation='destination-out';
  g.save();g.translate(171,262);g.rotate(-.45);const rg0=g.createRadialGradient(0,0,22,0,0,115);rg0.addColorStop(0,'rgba(0,0,0,1)');rg0.addColorStop(.78,'rgba(0,0,0,.95)');rg0.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg0;g.scale(1,.42);g.beginPath();g.arc(0,0,115,0,tau);g.fill();g.restore();
  grid(26,33,(k,j)=>item(30+12*k,60+12*j,6,'#fff'));
  const dirt=g.getImageData(0,0,lw,lh).data;
  for(const a of items){const px=Math.min(lw-1,Math.max(0,Math.round(a.x*dpr))),py=Math.min(lh-1,Math.max(0,Math.round(a.y*dpr)));if(!dirt[4*(lw*py+px)+3]){a.dead=true;count++}}
  status=()=>Math.round(100*count/items.length)+'%';
  touch=p=>{
   if(lastWash&&dist(p,lastWash)<4&&t-lastWash.at<.025)return;
   lastWash={...p,at:t};
   const rx=wide?57:34,ry=wide?25:34;
   g.save();g.translate(p.x,p.y);g.scale(1,ry/rx);
   const br=g.createRadialGradient(0,0,rx*.35,0,0,rx);br.addColorStop(0,'rgba(0,0,0,1)');br.addColorStop(.75,'rgba(0,0,0,.85)');br.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=br;g.beginPath();g.arc(0,0,rx,0,tau);g.fill();g.restore();
   for(const a of items)if(!a.dead&&Math.hypot((p.x-a.x)/rx,(p.y-a.y)/ry)<.92){a.dead=true;count++}
   if(foam.length<48)foam.push({x:p.x+rand(rx)-rx/2,y:p.y+rand(ry)-ry/2,r:4+rand(7),start:t});
   if(water.length<120)water.push({x:p.x+rand(36)-18,y:p.y,r:1.2+rand(3),start:t});
   spray(p.x,p.y,'#a6eaff',3,82);
   if(t>quiet){fx('water');quiet=t+.09}
   if(count>=items.length*.975){count=items.length;done=true;g.clearRect(0,0,360,500)}
  };
  tick=dt=>{
   if(scan>=0&&!done){
    const y=54+scan*398;
    g.fillRect(24,y-6,312,12);
    for(const a of items)if(!a.dead&&a.y<=y+5){a.dead=true;count++}
    scan+=dt*.58;
    if(scan>=1){g.clearRect(0,0,360,500);count=items.length;done=true;scan=-1}
   }
   if(hand.size&&!done&&(!lastWash||t-lastWash.at>.06))touch(cursor)
  };
  draw=()=>{
   box(18,48,324,410,metal(18,324),8);box(24,54,312,398,grad(0,54,0,360,'#336bcb','#8ae6ff','#ffca90'));
   if(round%2===0){
    // A glazed scooter behind the dirt mask.
    box(24,54,312,398,grad(0,54,0,452,'#244870','#94d8dd','#e1b77c'));
    for(let j=0;j<9;j++)line(25,66+j*48,335,66+j*48,1,'#fff4');
    shadow(178,362,143,15);
    for(const x of [95,268]){
     dot(x,315,47,'#182338');dot(x,315,35,metal(x-36,72));dot(x,315,26,'#23405c');
     for(let j=0;j<8;j++)line(x,315,x+25*Math.cos(j*tau/8),315+25*Math.sin(j*tau/8),4,'#ccd6da');
     dot(x,315,10,metal(x-10,20))
    }
    line(268,315,226,164,14,metal(217,45));
    line(116,312,207,312,13,'#682b34');line(210,310,232,193,24,'#f35334');
    const enamel=grad(0,220,0,318,'#ffd29c','#ff7546','#d12b26','#5f1b33');
    ellipse(117,268,78,43,enamel);ellipse(125,224,57,13,'#1c2136');
    ellipse(102,245,32,4,'#fff6');line(208,166,244,166,11,'#1c2136');
    dot(246,183,22,metal(224,44));dot(249,182,16,'#fff8c4');
    line(224,157,215,117,4,'#a7bbc9');ellipse(210,117,17,11,metal(193,34))
   }else{
   dot(255,138,52,'#ffe79d');
   for(let j=0;j<5;j++)for(let k=-1;k<=1;k++)ellipse(58+j*60+k*13,123+j%3*40+7*Math.abs(k),18,13,'#ffffffbd');
   box(24,337,312,115,grad(0,337,0,452,'#89efc2','#127185'));shadow(180,346,118,18);model([11,14,12,23][round%4],180,263,240);
   for(let j=0;j<6;j++)model(22,50+j*51,396,46);
   }
   c.save();c.beginPath();c.rect(24,54,312,398);c.clip();
   const glint=(t*.24%1)*680-150;
   box(24,54,312,398,grad(glint-90,180,glint+90,270,'#ffffff00','#ffffff09','#ffffff55','#ffffff09','#ffffff00'));
   c.restore();
   c.drawImage(layer,0,0,360,500);for(let j=foam.length-1;j>=0;j--){const f=foam[j],age=t-f.start;if(age>.55){foam.splice(j,1);continue}c.save();c.globalAlpha=(1-age/.55)*.65;dot(f.x,f.y,f.r*(1+age*.5),'#eaffff');c.strokeStyle='#ffffffaa';c.lineWidth=1;c.beginPath();c.arc(f.x,f.y,f.r*(1+age*.5),0,tau);c.stroke();c.restore()}
   if(scan>=0&&!done){
    const y=54+scan*398;
    box(24,y-38,312,42,grad(0,y-38,0,y+4,'#66dfff00','#34b7efac','#eaffff'));
    for(let j=0;j<58;j++){
     const x=29+j*5.25,v=(j*.618+t*2)%1;
     dot(x,y-32*v+Math.sin(x*.13+t*14)*3,4*(1-v)+.4,'#eeffffad')
    }
    if(t>quiet){fx('water');quiet=t+.14}
   }
   for(let j=water.length-1;j>=0;j--){
    const w=water[j],age=t-w.start,Y=w.y+age*age*120;
    if(age>1||Y>454){water.splice(j,1);continue}
    line(w.x,w.y,w.x,Y,w.r*.85,'#dcffff46');
    ellipse(w.x,Y,w.r,w.r*1.6,'#a4edff77');dot(w.x-1,Y-2,1,'#fff')
   }
   if(hand.size){
    const {x,y}=cursor;
    c.save();c.translate(x,y);c.scale(wide?1.65:1,.55);
    halo(0,0,44,'#b1faffba');
    for(let j=0;j<3;j++){
     const wave=(t*2+j/3)%1;
     c.globalAlpha=1-wave;c.beginPath();c.arc(0,0,9+wave*33,0,tau);
     c.strokeStyle='#f1ffff';c.lineWidth=1.5;c.stroke()
    }
    c.restore();
    for(let j=0;j<12;j++){
     const v=(t*3+j*.618)%1;
     c.globalAlpha=1-v;ellipse(x+Math.sin(j*3.7)*v*(wide?62:39),y-42*v*(1-v)*3,2,3,'#f1ffff')
    }
    c.globalAlpha=1;
    face('#a5eaff48',[x+39,y+60],[x-(wide?50:20),y],[x+(wide?50:20),y]);
    for(let k=-8;k<=8;k++){
     const u=(t*5+k*.647)%1+1,v=u%1,dx=k*(wide?6:2.5)-39;
     line(x+39+dx*v,y+60-60*v,x+39+dx*(v+.12),y+53-60*v,1.6,'#e6ffffce')
    }
   }
   if(hand.size)line(cursor.x+39,cursor.y+60,cursor.x+74,cursor.y+101,21,metal(cursor.x+32,41))
  }
 }
 if(i===8){
  let fire=false,nextSnap=0,wind=0,breath=0;
  const embers=[];
  function fan(x,y){
   gust=t;fx('crackle');hub.buzz(5);
   const base=clamp(x,100,260);
   for(let j=0;j<30&&embers.length<90;j++){
    embers.push({x:base+rand(32)-16,y:clamp(y,290,378),vx:rand(124)-62,
     vy:-90-rand(200),life:.6+rand(1.2),phase:rand(tau)})
   }
  }
  action=()=>{if(fire)fan(180,356);else play(i,round+1,0,free,slow)};
  const camp=control('불멍',()=>{
   start=null;trails.length=bits.length=flashes.length=embers.length=0;
   wind=breath=0;gust=-10;shake=0;tool(fire?'새 장작':'불씨 살리기');
   fire=!fire;view.querySelector('.tip').textContent=fire?'탭하면 불씨가 날리고 좌우로 쓸면 바람이 불어요.':G[3];camp.textContent=fire?'장작 패기':'불멍';camp.classList.toggle('on',fire)
  });
  // Cache detailed scenery and timber once per round.
  function layer(w,h,paint){
   const surface=document.createElement('canvas'),main=c;
   surface.width=w*2;surface.height=h*2;
   c=surface.getContext('2d');c.scale(2,2);
   try{paint()}finally{c=main}
   return surface
  }
  function light(x,y,r,color){
   const glow=c.createRadialGradient(x,y,0,x,y,r);
   glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00');dot(x,y,r,glow)
  }
  const forest=layer(360,500,()=>{
   box(0,0,360,280,grad(0,0,0,260,'#050e24','#214269','#a16f87','#ffbf89'));
   for(let k=0;k<240;k++)dot(rand(360),rand(170),.2+rand(.7),'#efffffaa');
   light(252,83,92,'#ffedc669');dot(252,83,22,'#fff4d6');
   for(let k=0;k<31;k++)ellipse(rand(360),97+rand(66),rand(70),rand(3),'#ffc7ae13');
   for(let j=0;j<3;j++){
    let h=0;
    for(let x=0;x<360;x++){
     h=.96*h+rand(4)-2;
     const y=153+31*j+19*Math.sin(x*.029+j*4)+h+10*Math.cos(x*.071);
     box(x,y,1.2,265-y,['#515074','#303958','#162943'][j])
    }
   }
   box(0,248,360,110,grad(0,248,0,340,'#dc967e','#465075','#172639'));
   for(let k=0;k<470;k++){
    const y=248+rand(84);
    ellipse(k%3?rand(360):252+rand(40)-20,y,rand(19),rand(.8),k%3?'#111d3c48':'#ffda9266')
   }
   for(let j=0;j<70;j++){
    const x=rand(360),near=j>49,y=near?330:250,h=near?100+rand(250):15+rand(48);
    if(near&&x>64&&x<311)continue;
    const col=near?'#071521':'#112536';
    line(x,y,x,y-h,h*.024,col);
    for(let k=1;k<65;k++){
     const v=k/75,w=h*v*(.08+rand(.12)),z=y-h+h*v;
     for(const s of [-1,1])face(col,[x,z-h*.08],[x+s*w,z+h*.04],[x,z])
    }
   }
   box(0,318,360,182,grad(0,318,0,500,'#101b26','#3c2625','#0d101b'));
   for(let k=0;k<2900;k++)ellipse(rand(360),314+rand(186),rand(4),rand(1.7),k%3?'#08091c66':'#fab98428')
  });
  function rings(x,y,r,h){
   ellipse(x,y,r,h,'#46211a');ellipse(x,y,r*.94,h*.94,grad(x-r,y,x+r,y,'#ab572a','#ffdb90','#e7a15b','#b36636'));
   c.save();c.translate(x,y);c.scale(1,h/r);
   for(let k=2;k<r*.91;k+=1+rand(4)){
    c.beginPath();
    for(let n=0;n<=100;n++){
     const a=tau*n/100,v=k*(1+.027*Math.sin(5*a+k*.08)+.017*Math.cos(9*a));
     c.lineTo(v*Math.cos(a)-r*.025,v*Math.sin(a))
    }
    c.strokeStyle='#78350e85';c.lineWidth=.6+rand(1.5);c.stroke()
   }
   for(let n=0;n<11;n++){
    c.rotate(rand(tau));face('#55230caa',[r*.93,-1],[r*(.4+rand(.44)),0],[r*.93,1])
   }
   c.restore()
  }
  const stump=layer(360,140,()=>{
   box(4,49,352,88,grad(4,0,356,0,'#201216','#80432a','#36171a'),22);
   for(let k=0;k<280;k++){const x=7+rand(346);line(x,52,x+rand(9)-5,134,rand(6)+.4,'#160d164f')}
   rings(180,50,177,49)
  });
  const charred=layer(228,44,()=>{
   box(9,2,213,40,grad(0,2,0,42,'#ffac3d','#773016','#25141a','#110e16'),8);
   for(let k=0;k<240;k++){
    const x=12+rand(189),y=4+rand(35);
    line(x,y,x+rand(20),y+rand(4)-2,1+rand(4),k%9?'#160e14a6':'#ff6719b0')
   }
   // Plates of charcoal leave narrow incandescent gaps along the grain.
   for(let row=0;row<5;row++){
    for(let x=18+rand(10);x<210;){
     const w=7+rand(20),y=4+row*7+rand(2);
     face(row<2?'#37181bba':'#110f17e0',[x,y+2],[x+w*.65,y],[x+w,y+1],[x+w-2,y+6],[x+3,y+7]);
     if(rand(1)>.54)line(x,y+1,x+w*.65,y,.8,row<2?'#ffc077':'#992915');
     x+=w
    }
   }
   rings(13,22,13,20)
  });
  const hearth=layer(360,500,()=>{
   shadow(180,390,163,52);
   for(let k=0;k<32;k++){
    const a=k*tau/32,x=180+144*Math.cos(a),y=382+53*Math.sin(a);
    ellipse(x,y,15+rand(9),10+rand(7),grad(x,369,x,434,'#141220','#65413a','#241a24'));
    ellipse(x,y-7,13,5,'#fa956739')
   }
   for(let j=0;j<7;j++){
    c.save();c.translate(180+Math.sin(j*3.8)*16,349+j*8);c.rotate((j%2?1:-1)*(.24+rand(.22)));
    const w=76+rand(34);
    box(-w,-15,w*2,30,grad(0,-15,0,15,'#ffb554','#983e1b','#411917','#1d0d13'),6);
    for(let k=0;k<110;k++){
     const x=rand(w*2-18)-w,y=rand(27)-14;
     line(x,y,x+rand(18),y+rand(3),1+rand(3),k%8?'#130d1377':'#ff7725ba')
    }
    rings(-w,0,11,15);c.restore()
   }
  });
  // Smooth periodic noise carried up the fire at three different scales.
  const flame=document.createElement('canvas'),fw=184,fh=208;
  flame.width=fw;flame.height=fh;
  const ctx=flame.getContext('2d'),pixels=ctx.createImageData(fw,fh);
  const noiseMap=Float32Array.from({length:65536},()=>Math.random()-.5);
  function smoke(x,y){
   const i=Math.floor(x),j=Math.floor(y),l=i&255,r=(i+1)&255,a=(j&255)*256,b=((j+1)&255)*256;
   let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
   return (noiseMap[a+l]*(1-u)+noiseMap[a+r]*u)*(1-v)+(noiseMap[b+l]*(1-u)+noiseMap[b+r]*u)*v
  }
  let lastHeat=-1;
  function burn(){
   const d=pixels.data;
   for(let y=0;y<fh;y++){
    const h=1-y/fh,drift=h*(10*Math.sin(t*2+h*7)+7*Math.sin(t*3.7+h*14)-wind*48);
    const left=-37+h*28+8*Math.sin(t*4+h*8),right=41-h*22+9*Math.cos(t*3+h*10);
    const rise=h*6-t*(4.2+breath*.6);
    for(let x=0;x<fw;x++){
     const p=4*(y*fw+x),q=x-92+drift;
     const flow=smoke(q*.035,h*4-t*2.8),u=q+flow*(12+22*h);
     const f=smoke(u*.079,rise)+.34*smoke(u*.19,h*14-t*8);
     const r=Math.abs(u)/83;
     const jets=Math.max(.78-Math.abs(u-left)*.024,.98-Math.abs(u)*.022,.69-Math.abs(u-right)*.026);
     const heat=Math.max(0,.51*jets+.41-h*.99-r*.38+flow*.5+f*.53+breath*.09);
     const blue=Math.max(0,1-h*8)*Math.max(0,1-heat*2.6);
     d[p]=255-blue*171;d[p+1]=36+heat*438+blue*90;
     d[p+2]=Math.max(0,heat-.32)*430+blue*245;
     d[p+3]=Math.min(248,heat*1180)*Math.max(0,Math.min(1,h*13,(1-h)*12,(1-r)*7))
    }
   }
   ctx.putImageData(pixels,0,0)
  }
  let gust=-10;
  function campfire(){
   const power=breath=Math.max(0,1-(t-gust)/2),flicker=6*Math.sin(t*12)+4*Math.cos(t*21);
   box(0,0,360,500,grad(0,0,0,500,'#020a2455','#090c26bb','#09041188'));
   for(let j=0;j<10;j++){
    const v=(t*.19+j*.1)%1;
    c.save();c.globalAlpha=.13*Math.sin(v*Math.PI);
    light(180+v*(wind*80+42*Math.sin(t*.9+j)),324-v*295,28+v*59,'#bea6bfff');c.restore()
   }
   light(180,357,216+flicker,'#ff6319ad');
   c.drawImage(hearth,0,0,360,500);

   if(t-lastHeat>=(window.hanpanReduced||window.hanpanQuality===0?.052:.032)){burn();lastHeat=t}
   c.save();c.globalCompositeOperation='lighter';
   light(180,319,148+flicker+power*35,'#ff5e147a');
   const h=278+power*56;
   c.globalCompositeOperation="source-over";
   c.drawImage(flame,52,382-h,256,h);
   c.globalCompositeOperation="lighter";c.globalAlpha=.36;
   c.translate(360,0);c.scale(-1,1);
   c.drawImage(flame,82,238,196,153);
   c.restore();
   for(let j=0;j<84;j++){
    const x=180+Math.sin(j*37.48)*Math.cos(j*7.63)*84,y=384+Math.cos(j*11.27)*13;
    const w=7+5*Math.sin(j*3.31),h=3+2*Math.cos(j);
    face('#2c1519',[x-w,y],[x-w*.4,y-h],[x+w,y-1],[x+w*.6,y+h],[x-3,y+h]);
    line(x-w,y,x-w*.4,y-h,1.6,Math.sin(j+t*5)>.1?'#ffb83d':'#bf3517')
   }
   c.save();c.globalCompositeOperation='lighter';
   light(180,376,92,'#ff5a1588');
   for(let j=0;j<24;j++){
    const v=(t*.5+j*.618)%1;
    c.globalAlpha=.6*(1-v);
    light(180+Math.sin(j*42)*69+17*v*Math.cos(t+j),377-v*220,4+v*3,'#ff8918cc')
   }
   for(let k=0;k<(window.hanpanReduced?30:64);k++){
    const v=(t*(.27+k%5*.06)+k*.618)%1,x=180+Math.sin(k*57)*83+v*(28*Math.sin(t*2+k)+wind*75),y=381-v*(210+k%7*23);
    c.globalAlpha=(1-v)*(.62+power*.36);line(x,y,x+Math.sin(k),y-1-k%4,1+k%2,'#ff932c')
   }
   c.restore();
   for(const sign of [-1,1]){
    c.save();c.translate(180,407);c.scale(sign,1);c.rotate(-.19);
    c.drawImage(charred,-114,-19,208,40);c.restore()
   }
   light(180,383,99,'#ff671653');
   for(let j=0;j<16;j++){
    const x=100+j*11,y=416+Math.sin(j)*5;
    light(x,y,10+5*Math.sin(t*6+j),'#ff52173a')
   }
   c.save();c.globalCompositeOperation='lighter';
   for(const e of embers){
    c.globalAlpha=Math.min(1,e.life*2);
    halo(e.x,e.y,6,'#ff7b19b0');
    line(e.x,e.y,e.x-e.vx*.024,e.y-e.vy*.026,1.3,'#ffce64')
   }
   c.restore();
   if(t>nextSnap){nextSnap=t+.14+rand(.48);fx('crackle')}
  }
  // Convex solids in camera space, with per-face texture coordinates.
  const species=[
   ['소나무','#502417','#bd6936',[255,195,119],6.8],
   ['참나무','#2d1c19','#856049',[229,165,104],5.1],
   ['자작나무','#b9a897','#fff5d9',[255,224,173],4.6]
  ];
  let kind=-1,seed,timber;
  function bark(){
   const [,dark,pale]=species[kind];
   return layer(432,210,()=>{
    box(0,0,432,210,grad(0,0,0,210,pale,dark,pale,dark));
    for(let n=0;n<3200;n++){
     const x=rand(432),y=rand(220)-10;
     const col=n%3?dark+'88':pale+'bb';
     if(kind===2)line(x,y,x+rand(14),y+rand(2),rand(2)+.3,n%28?col:'#362622dd');
     else line(x,y,x+rand(8)-4,y+rand(35),rand(4)+.3,col)
    }
    if(kind!==2)for(let j=0;j<84;j++){
     let x=rand(432),y=rand(172);
     for(let k=0;k<8;k++){
      const a=x+rand(6)-3,b=y+rand(11);
      line(x+1,y,a+1,b,1.5,pale+'a0');line(x,y,a,b,1.5,'#190e0dbb');x=a;y=b
     }
    }
    for(const x of [94,305]){
     const y=120+24*Math.sin(seed+x);
     for(let n=8;n>0;n--)ellipse(x,y,n*1.4,n*2,n%2?dark:pale+'88');
     ellipse(x,y,5,8,'#341816')
    }
   })
  }
  // Vertices carry camera XYZ, surface UV and immutable trunk coordinates.
  // Bake each plane once. Opposite sides share its texture, including on recuts.
  function section(ps){
   const xs=ps.map(p=>p[3]),ys=ps.map(p=>p[4]);
   const left=Math.floor(Math.min(...xs))-2,top=Math.floor(Math.min(...ys))-2;
   const tex=document.createElement('canvas');
   tex.width=Math.ceil(Math.max(...xs))-left+2;tex.height=Math.ceil(Math.max(...ys))-top+2;
   for(const p of ps){p[3]-=left;p[4]-=top}
   const a=ps[0],diff=p=>p.map((v,k)=>v-a[k]);
   let det=0,b,d;
   for(let j=2;j<ps.length;j++){
    const u=diff(ps[j-1]),v=diff(ps[j]),cross=u[3]*v[4]-u[4]*v[3];
    if(Math.abs(cross)>Math.abs(det)){det=cross;b=u;d=v}
   }
   if(!det)return tex;
   const du=b.map((v,k)=>(v*d[4]-d[k]*b[4])/det),dv=b.map((v,k)=>(d[k]*b[3]-v*d[3])/det);
   const g=tex.getContext('2d'),img=g.createImageData(tex.width,tex.height),data=img.data;
   const [,,,rgb,pitch]=species[kind];
   for(let j=0,p=0;j<tex.height;j++){
    const base=k=>a[k]+(.5-a[3])*du[k]+(j+.5-a[4])*dv[k];
    let x=base(5),z=base(6),h=base(7);
    for(let i=0;i<tex.width;i++,x+=du[5],z+=du[6],h+=du[7]){
     const X=x-5*Math.sin(seed+h*.012),Z=z-3*Math.cos(seed+h*.018);
     const radius=Math.sqrt(X*X+Z*Z),knot=Math.sqrt((x-12)**2+(h-18-z*.25)**2);
     const warp=smoke(X*.038+seed,Z*.038+h*.006)*3+smoke(X*.12,Z*.12)*.85;
     const r=radius+warp+Math.max(0,23-knot)*.49;
     const phase=r/pitch+.24*Math.sin(r*.17+seed);
     const f=phase-Math.floor(phase);
     const band=Math.max(0,1-Math.abs(f-.73)*4.6);
     const fibre=smoke(x*1.27+seed,z*1.27+h*.045);
     let shade=1-.32*band-.13*f+.12*fibre+.044*Math.cos(phase*12.566);
     if(radius<3)shade*=.61;
     if(knot<10)shade*=.51+.21*Math.cos(knot*2);
     if(x*x+z*z>108*108)shade*=kind===2 ? .85 : .44;
     data[p++]=rgb[0]*shade;data[p++]=rgb[1]*shade*shade;data[p++]=rgb[2]*shade*shade;data[p++]=255
    }
   }
   g.putImageData(img,0,0);return tex
  }
  const center=ps=>[0,1,2].map(k=>ps.reduce((s,p)=>s+p[k],0)/ps.length);
  const vertices=solid=>solid.flatMap(f=>f.ps);
  function log(){
   kind=kind<0?Math.floor(rand(3)):(kind+1+Math.floor(rand(2)))%3;
   seed=rand(100);timber=bark();
   const ends=[-1,1].map(sign=>Array.from({length:36},(_,j)=>{
    const a=tau*j/36,x=Math.cos(a),z=Math.sin(a);
    return [180+113*x,250+sign*81+z*58,z*97-sign*48,110+110*x,110+110*z,113*x,113*z,sign*94]
   }));
   const solid=ends.map(ps=>({ps,tex:section(ps)}));
   for(let j=0;j<36;j++){
    const k=(j+1)%36;
    solid.push({tex:timber,ps:[[0,j],[0,k],[1,k],[1,j]].map(([e,n],m)=>
     [...ends[e][n].slice(0,3),(j+(m===1||m===2?1:0))*12,48+e*161,...ends[e][n].slice(5)])})
   }
   return {solid,vx:0,vy:0,spin:0,axis:[1,0]}
  }
  let chunks=[log()],start=null,tip=null,refill=Infinity;
  status=()=>fire?'불멍':count+'회';
  // Clip every face against the plane through the gesture and the view axis.
  function chop(b,p,nx,ny,len){
   const sides=[[],[]],rim=[],along=[],depth=[0,0];
   const gap=v=>(v[0]-p.x)*nx+(v[1]-p.y)*ny;
   for(const f of b.solid){
    const parts=[[],[]];
    f.ps.forEach((v,j)=>{
     const w=f.ps[(j+1)%f.ps.length],d=gap(v),e=gap(w),s=+(d>=0);
     depth[s]=Math.max(depth[s],Math.abs(d));parts[s].push(v);
     if(s!==+(e>=0)){
      const q=v.map((a,k)=>a+(w[k]-a)*d/(d-e));
      parts.forEach(ps=>ps.push(q.slice()));
      const u=(q[0]-p.x)*ny-(q[1]-p.y)*nx;
      along.push(u);
      if(!rim.some(a=>Math.hypot(a[0]-q[0],a[1]-q[1],a[2]-q[2])<.01))rim.push(q)
     }
    });
    parts.forEach((ps,j)=>{if(ps.length>=3)sides[j].push({ps,tex:f.tex})})
   }
   if(rim.length<3||Math.min(...depth)<7||Math.min(...along)>len||Math.max(...along)<0)return [b];
   const [x,y,z]=center(rim);
   const angle=v=>Math.atan2(v[2]-z,(v[0]-x)*ny-(v[1]-y)*nx);
   rim.sort((a,b)=>angle(a)-angle(b));
   const ps=rim.map(v=>[...v.slice(0,3),v[2]-z,(v[0]-x)*ny-(v[1]-y)*nx,...v.slice(5)]);
   const grain=section(ps);
   spray(x,y,'#ffd18a',9,144);
   const length=Math.min(len,Math.max(...along)-Math.min(...along));
   pulse(x,y,'#ffce79',length,Math.atan2(-nx,ny));
   for(let k=0;k<10&&bits.length<180;k++){
    const u=(rand(1)-.5)*length,side=k%2?1:-1;
    bits.push({x:x+ny*u,y:y-nx*u,col:k%3?'#ffe0a1':'#a35a31',
     v:side*nx*(85+rand(105))+rand(36)-18,u:side*ny*90-100-rand(130),r:1+rand(2.7),life:.4+rand(.45)})
   }
   return sides.map((solid,j)=>{
    solid.push({ps:ps.map(v=>v.slice()),tex:grain});
    const s=j?1:-1;
    return {solid,vx:s*nx*134,vy:s*ny*134-12,spin:-s*1.55,axis:[ny,-nx]}
   })
  }
  touch=(p,old)=>{
   if(fire){
    if(!old)fan(p.x,p.y);
    else{wind=clamp(wind+(p.x-old.x)*.014,-1,1);if(dist(p,old)>3)gust=t}
    return
   }
   if(!old)start=p;
   tip=p
  };
  up=()=>{
   if(!start||fire||chunks.length>=36)return;
   const p=start,q=tip,len=dist(p,q);start=null;
   if(len<12)return;
   const before=chunks.length;
   chunks=chunks.flatMap(b=>chop(b,p,(p.y-q.y)/len,(q.x-p.x)/len,len));
   if(chunks.length===before)return;
   const power=clamp(len/230+(chunks.length-before)*.12,.25,1);
   count++;shake=2+power*5;hub.buzz(Math.round(7+power*16));fx('wood');
   if(chunks.length>=18)refill=Math.min(refill,t+.65)
  };
  tick=dt=>{
   if(fire){
    wind*=Math.exp(-dt*(hand.size?1.2:3.2));
    for(let j=embers.length-1;j>=0;j--){
     const e=embers[j];
     e.life-=dt;
     if(e.life<=0){embers.splice(j,1);continue}
     e.vx+=(wind*180+Math.sin(t*6+e.phase)*62-e.vx)*dt*2;
     e.vy+=dt*73;e.x+=dt*e.vx;e.y+=dt*e.vy
    }
    return
   }
   if(t>=refill){chunks=[log()];refill=Infinity;start=null;note("새 장작")}
   for(const b of chunks){
    if(!b.spin)continue;
    const vs=vertices(b.solid),[x,y,z]=center(vs),[u,v]=b.axis;
    const a=b.spin*dt,cs=Math.cos(a),sn=Math.sin(a),drag=Math.exp(-6*dt);
    const dx=b.vx*dt+clamp(x,54,306)-x,dy=b.vy*dt+clamp(y,91,393)-y;
    // Shared intersection vertices move exactly once.
    for(const m of new Set(vs)){
     const h=(m[1]-y)*u-(m[0]-x)*v,w=m[2]-z,d=h*(cs-1)-w*sn;
     m[0]+=dx-v*d;m[1]+=dy+u*d;m[2]=z+h*sn+w*cs
    }
    b.spin*=drag;b.vx*=drag;b.vy*=drag;
    if(Math.abs(b.spin)<.005)b.spin=0
   }
  };
  function paintSolid(b){
   const [x,y,z]=center(vertices(b.solid));
   for(const {ps,tex} of b.solid){
    const a=ps[0],d=ps[1].map((n,k)=>n-a[k]);
    let e,det;
    for(let i=2;i<ps.length;i++){
     e=ps[i].map((n,k)=>n-a[k]);det=d[3]*e[4]-d[4]*e[3];
     if(Math.abs(det)>.001)break
    }
    if(Math.abs(det)<.001)continue;
    const nx=d[1]*e[2]-d[2]*e[1],ny=d[2]*e[0]-d[0]*e[2],nz=d[0]*e[1]-d[1]*e[0];
    if(nz*(nx*(a[0]-x)+ny*(a[1]-y)+nz*(a[2]-z))<=0)continue;
    const A=(d[0]*e[4]-e[0]*d[4])/det,B=(d[1]*e[4]-e[1]*d[4])/det;
    const C=(e[0]*d[3]-d[0]*e[3])/det,D=(e[1]*d[3]-d[1]*e[3])/det;
    c.save();c.beginPath();for(const v of ps)c.lineTo(v[0],v[1]);c.closePath();
    c.strokeStyle=tex!==timber?'#ffdf99':['#79432b','#513425','#b3a38e'][kind];c.lineWidth=1;c.stroke();c.clip();
    c.save();c.transform(A,B,C,D,a[0]-A*a[3]-C*a[4],a[1]-B*a[3]-D*a[4]);
    if(tex===timber)c.drawImage(tex,0,0,tex.width/2,tex.height/2);else c.drawImage(tex,0,0);c.restore();
    const lit=Math.sign(nz)*(.36*nz-.39*nx-.8*ny)/Math.hypot(nx,ny,nz);
    c.globalAlpha=clamp(.35-.42*lit,0,.64);c.fillStyle='#270e0a';c.fill();c.restore()
   }
  }
  draw=()=>{
   c.drawImage(forest,0,0,360,500);
   if(fire)return campfire();
   box(269,5,84,30,'#101827bb',13);text(species[kind][0],311,21,14,'#ffdfa2');
   c.drawImage(stump,0,342,360,140);shadow(180,391,134,32);
   chunks.sort((a,b)=>center(vertices(a.solid))[2]-center(vertices(b.solid))[2]);
   for(const b of chunks){
    const vs=vertices(b.solid),[x,y,z]=center(vs);
    const w=Math.max(...vs.map(v=>v[0]))-Math.min(...vs.map(v=>v[0]));
    ellipse(x+z*.055,387+(y-250)*.18,w*.53,Math.max(3,w*.084),'#1d08157a')
   }
   chunks.forEach(paintSolid);
   if(start){
    halo(tip.x,tip.y,19,'#ffbb4eae');
    line(start.x,start.y,tip.x,tip.y,7,'#ffb63770');line(start.x,start.y,tip.x,tip.y,2,'#fffadb')}
  }

 }
 buttons[2].onclick=()=>{if(done&&i!==5)play(i,nextRound(),0,free,slow,choice);else action()};
 function input(e){
  const rect=cv.getBoundingClientRect(),p={x:(e.clientX-rect.left)*360/rect.width,y:(e.clientY-rect.top)*500/rect.height};
  const old=hand.get(e.pointerId);Object.assign(cursor,p);hand.set(e.pointerId,p);
  if(!old){touch(p,null);return}
  if(i===4&&round%2)trails.push({...p,old,life:.18});
  if(i===1||i===8||i===4&&round%2===0){touch(p,old);return}
  const n=Math.min(100,Math.ceil(dist(old,p)/9));
  for(let k=1;k<=n;k++)touch({x:old.x+(p.x-old.x)*k/n,y:old.y+(p.y-old.y)*k/n},old)
 }
 cv.onpointerdown=e=>{
  if(away){away=false;last=performance.now()}
  if((done&&i!==5)||hand.size&&i!==3)return;
  try{if(hub.sound()){audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}}catch{}
  try{cv.setPointerCapture(e.pointerId)}catch{}input(e)
 };
 cv.onpointermove=e=>{if(hand.has(e.pointerId)&&(!done||i===5))input(e)};
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(hand.has(e.pointerId)&&e.type==='pointerup'&&(!done||i===5))input(e);if(hand.delete(e.pointerId)&&!hand.size){
   if(e.type!=='pointerup'&&i===1)cancel();
   else if((i!==4&&i!==8)||e.type==='pointerup')up()
  }};
 if(i!==8&&!(i===4&&round%2===0))prepareScene();
 const matchMediaReduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let celebrated=false,last=performance.now();
 function loop(now){
  if(token!==version)return;
 if(!window.hanpanFrame(loop,now,'play')){frame=requestAnimationFrame(loop);return}
  if(away||document.hidden){last=now;frame=requestAnimationFrame(loop);return}
  const dt=Math.min(.05,Math.max(0,(now-last)/1000))*(slow?.34:1);last=now;t+=dt;
  if(!done||[1,2,5,6].includes(i))for(let left=dt;left>0;left-=.01)tick(Math.min(.01,left));
  if(i!==8&&!done&&!free&&items.every(a=>a.dead))done=true;
  if(free&&i===3)for(const a of items)if(a.dead&&t-a.popped>1.6)a.dead=false;
  if(done&&!celebrated){
   celebrated=true;if(i!==5)tool('한 번 더');sound(1120,.32);hub.buzz(22);
   if(i!==8)for(let j=0;j<6;j++)spray(30+j*60,180,colors[j],10)
  }
  if(i!==8&&!(i===4&&round%2===0))c.drawImage(scene,0,0,360,500);
  c.save();
  const kick=matchMediaReduced||i===4||i===8?0:shake;
  c.translate((Math.random()-.5)*kick,(Math.random()-.5)*kick);shake*=Math.exp(-12*dt);
  if(done&&i===0)tick(dt);draw();debris(dt);afterglow();c.restore();
  for(const p of bits){p.x+=p.v*dt;p.u+=610*dt;p.y+=p.u*dt;p.life-=dt;c.globalAlpha=clamp(p.life*3,0,1);if(i===7||i===3){
   dot(p.x,p.y,p.r*.65,p.col);dot(p.x-1,p.y-1,p.r*.2,'#fff')
  }else{
   c.save();c.translate(p.x,p.y);c.rotate(p.v*.05+t*p.r*2);
   const w=p.r*(i===8?2.3:1),h=p.r*.53;
   face(p.col,[-w,0],[0,-h],[w,h*.5],[-w*.4,h]);line(-w,0,0,-h,.75,'#fff9');c.restore()
  }}
  c.globalAlpha=1;bits=bits.filter(p=>p.life>0);
  for(const p of trails){line(p.old.x,p.old.y,p.x,p.y,p.life*25,'#ddffff');p.life-=dt}
  trails=trails.filter(p=>p.life>0);
  const label=status();
  if(label!=='불멍'){
   box(8,7,124,29,'#060f21db',14);
   dot(22,21,3.5,'#76ffe1');
   text(label,74,21,13,'#e1fff7')
  }
  if(t<until||done&&i!==8){
   const y=i===5?106:42;
   box(76,y,208,36,'#101827ec',14);text(done?'시원하게 완료!':info,180,y+18,16,'#ffe197')
  }
  frame=requestAnimationFrame(loop)
 }
 frame=requestAnimationFrame(loop)
}
function monster(){screen='relax';view.className='';window.scrollTo(0,0);play(9)}
const monsterCard=()=>collectionCard('monsterLaunch','괴수 대소동','괴수 6종으로 9개 도시를 공략하세요.','relax.monster()', '<path fill="#1ba598" d="M7 5L29 18H51L73 5L66 35L71 55L51 73H29L9 55L14 35Z"/><path fill="#19405d" d="M13 33L35 40L30 49L14 43ZM67 33L45 40L50 49L66 43Z"/><path fill="#ff9556" d="M30 20L40 3L50 20L40 32Z"/><path d="M24 55L40 61L56 55"/>').replace('종목 선택','도시 선택');
function playing(){
 if(active===10)return false;
 if(active<0||view.querySelector('.fruitPicker'))return false;
 if(active===9&&view.querySelector('#rampage'))return !!endCity?.playing?.();
 return true
}
return {card,menu,back,stop,monsterCard,monster,playing}
})();
