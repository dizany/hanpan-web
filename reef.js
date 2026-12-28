const reef=(()=>{
const key='hanpan.reef1',zones=['연안 산호초','난파선 앞바다','대륙붕','외해','상어 해역','고래 대양'],forms=['치어','물살 날개','칼날 턱','가시 갑옷'];
const species=[
 ['빛 플랑크톤','#84fbbb',5,'민첩 · 무리 지어 떠다녀요'],
 ['산호새우','#ff7557',9,'민첩 · 뒤로 튀어요'],
 ['줄무늬돔','#ffbd38',14,'포식 · 재빠르게 도망쳐요'],
 ['우산해파리','#e99aff',12,'방어 · 물결 따라 둥실'],
 ['가시성게','#9665f7',17,'방어 · 바닥을 살펴봐요'],
 ['풍선복어','#fcaf38',20,'나보다 크면 가시 주의'],
 ['청새치','#549aff',30,'포식 · 일직선으로 추격'],
 ['번개장어','#b7e442',34,'나보다 크면 방전 주의'],
 ['등불아귀','#26e7cd',26,'빛으로 시야를 넓혀요'],
 ['흑기흉상어','#648dbd',45,'포식 · 가까이 오면 추격'],
 ['왕관바라쿠다','#e84f74',35,'산호초의 수문장'],
 ['유령상어','#8696ec',60,'난파선의 수문장'],
 ['심연의 제왕','#ca55ff',90,'심해의 수문장'],
 ['대왕오징어','#ff6687',78,'촉수 범위에서 대시로 탈출'],
 ['망치상어','#509abf',83,'넓은 머리를 피해 뒤로'],
 ['초롱아귀','#cd8cea',97,'빛에 끌리면 반대로 헤엄쳐요'],
 ['범고래','#182e55',115,'동료와 위아래에서 접근'],
 ['고대 거대상어','#d73852',130,'외해의 수문장'],
 ['황다랑어','#4bb3ea',165,'외해를 누비는 사냥꾼'],
 ['청상아리','#247ab1',240,'물살을 가르는 상어'],
 ['백상아리','#467694',420,'상어 해역의 지배자'],
 ['밍크고래','#3281aa',650,'등의 푸른 빛을 따라가세요'],
 ['대왕고래','#26538b',1000,'대양 끝의 왕관 · 10m에서 꼬리 사냥'],
 ['흰수염고래 새끼','#53a2ce',330,'대양으로 향하는 무리'],
 ['장완흉상어','#5790bf',200,'상어 해역의 수문장'],
 ['산호 바라쿠다','#df6653',23,'연안 추격자 · 해초 속으로 피하세요']
];
// Save files refer to species by index. Append new entries only.
// name, pigment, typical length in cm, district, feeding band, field note
const additions=[
 ['멸치','#65bbdb',6,0,0,'수면 가까이 대열을 이룹니다'],
 ['정어리','#488cb6',9,0,0,'포식자가 오면 은빛 공처럼 뭉쳐요'],
 ['꽁치','#458ea1',17,0,1,'수면을 스치듯 달립니다'],
 ['흰동가리','#fd6c25',11,0,1,'말미잘 사이에 숨습니다'],
 ['해마','#e5a644',8,0,0,'꼬리를 감고 서서 헤엄쳐요'],
 ['나비고기','#f3c339',15,0,1,'꼬리 가까이 가짜 눈이 있어요'],
 ['청줄천사고기','#3275cd',19,0,1,'푸른 몸 위에 금빛 줄무늬'],
 ['쥐치','#90ad75',21,1,0,'등지느러미의 가시를 찾아보세요'],
 ['곰치','#8c9953',53,1,2,'바위틈에 숨어 기습해요'],
 ['참문어','#b45745',34,1,1,'바닥에 닿으면 바위색으로 위장해요'],
 ['고등어','#3ca9ae',28,1,0,'등에 굽은 물결 무늬가 있어요'],
 ['전갱이','#78b7c5',22,1,0,'해류를 타고 무리 지어 이동'],
 ['방어','#538cb4',69,2,2,'노란 띠를 두른 사냥꾼'],
 ['삼치','#567c98',82,2,2,'작은 물고기 떼를 추격해요'],
 ['날치','#77ceef',31,1,1,'수면 위로 뛰어오릅니다'],
 ['큰돌고래','#6f9ab1',210,3,2,'두 마리가 함께 무리를 몰아요'],
 ['개복치','#829aa5',155,3,1,'둥근 몸과 짧은 꼬리'],
 ['만타가오리','#264365',350,4,1,'날개처럼 넓은 가슴지느러미'],
 ['돛새치','#1964ae',170,3,2,'푸른 돛과 뾰족한 주둥이'],
 ['뱀상어','#647a77',360,4,2,'옆구리에 검은 세로 줄무늬'],
 ['고래상어','#316587',870,5,2,'하얀 반점의 온순한 여과 섭식자'],
 ['톱상어','#977d61',135,3,1,'톱니가 돋은 긴 주둥이'],
 ['환도상어','#506fb5',440,4,2,'긴 꼬리로 물고기를 몰아요'],
 ['산갈치','#bacbe0',510,5,1,'붉은 볏을 따라가면 심해의 빛을 얻어요'],
 ['심해아귀','#595f96',75,2,2,'밤에만 빛을 밝혀요'],
 ['훔볼트오징어','#ee584b',112,3,1,'붉게 빛나는 밤의 사냥꾼'],
 ['블롭피시','#e29699',32,2,0,'깊은 바닥에서 천천히 떠다녀요'],
 ['혹등고래','#425b78',1200,5,2,'새끼와 함께 연안을 지나갑니다'],
 ['향유고래','#496373',1450,5,2,'거대한 사각 머리로 깊은 잠수'],
 ['긴수염고래','#344b60',1650,5,2,'활처럼 굽은 거대한 턱'],
 ['메갈로돈','#833949',1520,5,2,'무한 성장 · 대왕고래 다음 왕관'],
 ['청소놀래기','#62d5eb',8,0,0,'큰 물고기 옆을 따라다녀요'],
 ['황금 물고기','#ffb913',10,0,0,'사냥하면 진주 20개 추가'],
 ['백색 범고래','#e6faff',390,4,1,'눈처럼 하얀 희귀 변이'],
 ['황금 고래','#e6a337',810,5,1,'사냥하면 성장량 두 배'],
 ['크라켄','#a44294',2200,5,2,'무한 성장 · 메갈로돈 다음 심연의 왕관'],
 ['야광샛비늘치','#45e1cb',18,2,0,'밤에만 떠오르는 발광어'],
 ['남방큰돌고래','#7799a6',190,3,2,'수면 위로 뛰어오르는 돌고래']
];
for(const [name,c,cm,,,hint] of additions)species.push([name,c,cm,hint]);
const schools=[26,27,28,36,37],nocturnal=[50,51,62],rareFish=[49,58,59,60],legends=[56,61];
const peaceful=i=>[23,26,27,28,29,30,31,32,33,37,40,42,43,46,49,52,53,54,55,57,58,60,62].includes(i);
const cephalopod=i=>[13,35,51,61].includes(i);

const suits=[['귤빛 열대어','#ff8536',0],['청상어','#55adff',25],['네온 심해어','#ba65ff',45],['황금 잉어','#ffc522',65],['오로라','#32ffd9',0]];
const read=()=>{try{const v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
let d,el,cv,g,ui,W,H,raf,last,t=0,state,run,stick,dash,ac,beat=0,mode=0,hiddenPause=false;
const save=()=>{try{localStorage.setItem(key,JSON.stringify(d))}catch{}},cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=n=>Math.random()*n,pi=Math.PI,TAU=pi*2;
const card=()=>collectionCard('reefOpen','물고기 키우기','작은 치어에서 심해의 제왕까지','reef.open()','<path fill="#fd8740" stroke="#ffe68d" d="M26 40Q47 3 75 40Q47 77 26 40L7 55V24Z"/><circle cx="58" cy="35" r="5" fill="#15315f" stroke="white"/><path d="M39 26Q32 40 39 54" stroke="white" stroke-width="7"/>').replace('종목 선택','게임 시작');
const rfBgs=[0,1,2].map(i=>{const im=new Image();im.src='rf-bg-'+i+'.webp';return im});
const fishCache=new Map();
let decor=Number(localStorage.getItem("reef.decor"))||0;
let noiseBuf=null,tankPellets=[],tankSwimmers=[],tankRipples=[],tankBiome=0,shakeAmt=0;
function getNoise(){
 if(!ac)return null;
 if(!noiseBuf){noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const ch=noiseBuf.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1}
 return noiseBuf
}
function ping(f,len=.15,music=false,kind=''){
 if(!ac||d.mute||!hub.sound())return;
 const now=ac.currentTime,vol=music?d.music:d.fx;
 if(vol<=0)return;
 if(kind==='chomp'){
  const o=ac.createOscillator(),g0=ac.createGain();
  o.type='triangle';o.frequency.setValueAtTime(f*1.3,now);o.frequency.exponentialRampToValueAtTime(f*.42,now+.09);
  g0.gain.setValueAtTime(.14*vol,now);g0.gain.exponentialRampToValueAtTime(.0001,now+.11);
  o.connect(g0).connect(ac.destination);o.start(now);o.stop(now+.12);
  const nb=getNoise();if(nb){const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),gn=ac.createGain();s.buffer=nb;fl.type='bandpass';fl.frequency.value=680;gn.gain.setValueAtTime(.07*vol,now);gn.gain.exponentialRampToValueAtTime(.0001,now+.08);s.connect(fl).connect(gn).connect(ac.destination);s.start(now,Math.random()*.2,.1)}
  return;
 }
 if(kind==='dash'){
  const nb=getNoise();if(nb){const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),gn=ac.createGain();s.buffer=nb;fl.type='bandpass';fl.frequency.setValueAtTime(420,now);fl.frequency.exponentialRampToValueAtTime(1400,now+.22);fl.Q.value=1.5;gn.gain.setValueAtTime(.09*vol,now);gn.gain.exponentialRampToValueAtTime(.0001,now+.28);s.connect(fl).connect(gn).connect(ac.destination);s.start(now,Math.random()*.2,.3)}
  return;
 }
 if(kind==='pearl'||kind==='evolve'){
  const notes=kind==='evolve'?[523,659,784,1047]:[f,f*1.5];
  notes.forEach((hz,idx)=>{
   const o=ac.createOscillator(),gn=ac.createGain(),st=now+idx*.055;
   o.type='sine';o.frequency.value=hz;
   gn.gain.setValueAtTime(.0001,st);gn.gain.linearRampToValueAtTime(.09*vol,st+.01);
   gn.gain.exponentialRampToValueAtTime(.0001,st+(kind==='evolve'?.45:.28));
   o.connect(gn).connect(ac.destination);o.start(st);o.stop(st+.5);
  });
  return;
 }
 const a=ac.createGain(),o=ac.createOscillator();
 o.type=music?'triangle':'sine';
 o.frequency.value=f;if(!music)o.frequency.exponentialRampToValueAtTime(Math.max(40,f*1.35),now+len);
 a.gain.value=.0001;a.gain.linearRampToValueAtTime((music?.048:.085)*vol+.0001,now+(music?.04:.012));
 a.gain.exponentialRampToValueAtTime(.0001,now+len);
 if(music){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=1200;o.connect(fl).connect(a).connect(ac.destination)}
 else o.connect(a).connect(ac.destination);
 o.start(now);o.stop(now+len+.02)
}
function oval(x,y,w,h,c,angle=0){
 g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fillStyle=c;g.fill()
}
function path(c,...pts){
 g.beginPath();g.moveTo(...pts.shift());
 for(const p of pts)p.length===2?g.lineTo(...p):p.length===6?g.bezierCurveTo(...p):g.quadraticCurveTo(...p);
 g.closePath();g.fillStyle=c;g.fill()
}
function fade(a,b,...colors){
 const l=g.createLinearGradient(0,a,0,b);colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c));return l
}
function glow(x,y,r,c){
 const l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');oval(x,y,r,r,l)
}
function text(s,x,y,size=15,c='white'){
 g.font='900 '+size+'px system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#002244bb';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)
}
// Local coordinates are shared with the bite point and swimming spine.
const cetacean=i=>[16,21,22,23,41,53,54,55,59,60,63].includes(i);
const pelagic=i=>[9,11,14,17,18,19,20,24,44,45,46,47,48,56].includes(i);
function contour(d,fill,stroke,width=.5){
 const p=new Path2D(d);
 if(fill){g.fillStyle=fill;g.fill(p)}
 if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}
 return p
}
function marineBody(i){
 const whale=cetacean(i),orca=i===16||i===59,minke=i===21,calf=i===23,tuna=i===18;
 const back=i===59?'#9ac6d9':i>=26?shadeHex(species[i][1],.52):orca?'#070f1c':minke?'#162f45':calf?'#457fa2':i===22?'#285571':i===17?'#532c39':i===11?'#475989':'#153a54';
 const flank=i>=26?species[i][1]:orca?'#172839':minke?'#526f81':calf?'#79b3ce':i===22?'#558ca5':tuna?'#239fc4':i===17?'#9b6264':'#638fa6';
 const skin=fade(-19,19,back,flank,i===59?'#f5ffff':orca?'#071221':shadeHex(flank,1.12),shadeHex(flank,.72),back);
 const fin=fade(-36,5,flank,back,flank,back);
 const silver=fade(0,22,'#8daebb','#edf6ee','#a1c1cc','#50798e');
 const edge='#bfefff88';
 g.lineJoin='round';g.lineCap='round';
 if(whale){
  // Horizontal flukes seen obliquely, with a central notch.
  contour('M-46 -2 Q-53 -11 -72 -13 Q-69 -5 -61 0 L-64 1 Q-71 6 -74 12 Q-57 12 -46 2Z',skin,edge);
  contour(orca?'M-18 -12 Q-15 -29 -19 -48 Q-6 -41 1 -13Z':
   minke?'M-37 -7 Q-36 -10 -39 -17 Q-30 -15 -26 -8Z':'M-36 -6 L-37 -12 Q-31 -12 -27 -7Z',fin,edge);
 }else{
  const tip=tuna?'#f4bf37':i===24?'#e7ece2':i===9?'#08172a':back;
  contour('M-41 0 Q-51 -5 -69 -31 Q-66 -13 -57 0 Q-60 12 -66 22 Q-54 17 -41 0Z',fin,tip,1.2);
  contour('M-17 -12 Q-21 -25 -25 -39 Q-10 -36 1 -12Z',fin,tip,1.3);
  contour('M-36 -5 L-40 -12 L-27 -7 M-36 6 L-39 11 L-26 8 M-22 10 L-29 20 L-12 13',fin);
  if(tuna)for(let k=0;k<6;k++)for(const sign of [-1,1]){
   const x=-42+4*k,y=sign*(4+1.42*k);
   path(tip,[x,y],[x-2,y+sign*3],[x+4,y+sign*1.5])
  }
 }
 contour('M20 7 Q4 33 -7 32 L7 6',back);
 if(i===44)contour('M-38 -5 Q-18 -54 12 -34 L15 -11Z',fin,edge);
 if(i===47||i===44){
  contour('M42 -4 L93 0 L42 3',skin);
  if(i===47)for(let x=56;x<89;x+=4)for(const d of [-1,1])path('#e8d4b6',[x,0],[x+2,d*5],[x+3,0])
 }
 if(i===48)contour('M-49 0 Q-67 -58 -98 -61 L-60 -4Z',fin);
 if(i===41||i===63)contour('M42 -6 Q65 -5 72 1 L44 4Z',skin);
 const outline=i===54?'M-58 -2 C-21 -5 -12 -16 28 -24 Q54 -29 59 -19 Q64 -8 59 3 C52 21 7 22 -20 9 L-58 2Z':
 i===56?'M-54 -2 Q-11 -26 19 -22 Q45 -19 62 -2 Q51 17 21 21 Q-5 24 -54 2Z':
 orca||calf?'M-59 -1 C-31 -3 -17 -23 26 -20 Q49 -19 52 -5 L58 -1 Q61 14 26 20 C-6 26 -28 5 -59 2Z':
 whale?'M-58 -2 C-36 -4 -9 -18 23 -16 Q43 -15 59 -5 Q64 8 46 14 C9 29 -13 9 -58 2Z':
 'M-51 -2 C-29 -4 -6 -23 25 -15 Q45 -11 59 0 Q47 10 25 16 C-7 22 -26 5 -51 2Z';
 const body=contour(outline,skin);
 g.save();g.clip(body);
 if(orca){
  contour('M-43 4 Q-25 8 -22 -2 Q-14 2 -17 10 Q2 18 20 8 Q39 5 60 0 L61 28 H-44Z',silver);
  contour('M15 -6 Q25 -15 34 -11 Q30 -5 15 -6','#f6fff9');
  contour('M-31 -6 Q-24 -16 -8 -12 Q-19 -10 -21 -1Z','#98adbd99');
 }else{
  contour(whale?'M-56 2 Q-21 2 4 8 Q34 9 61 -4 L62 30 H-57Z':
   'M-52 0 Q-19 3 -5 4 L0 2 L11 5 Q36 8 59 0 V25 H-52Z',silver);
  if(whale){
   contour('M-48 0 Q-12 -7 11 -4 Q-14 -5 -33 1Z','#cdefff23');
   for(let k=0;k<13;k++){
    const y=7+k*.91;
    contour('M-10 '+(y-4)+' Q24 '+(y+6)+' 62 '+(-5+k*1.23),null,'#274c63aa',.36)
   }
   if(minke)contour('M-44 1 Q-12 -11 12 -3 Q-6 -4 -21 4Z','#cde6ee88');
  }else{
   for(let k=0;k<5;k++){
    const x=11+k*2.2;
    contour('M'+x+' -6 q-2 5 0 12',null,'#0b2435bb',.92)
   }
   contour('M-47 0 Q-10 -4 11 -2',null,tuna?'#ffd342':'#dcf9ff70',tuna?1.6:.42);
  }
  // Deterministic mottling avoids flicker when a higher resolution is baked.
  let seed=i+77;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<720;j++){
   const x=rnd()*118-57,y=rnd()*32-20;
   const size=(whale?1.35:.6)*rnd()+.1;
   oval(x,y,size,size*.62,j%2?'#c4f6ff25':'#09273c1b',-.14)
  }
 }
 if(i===56){
  for(let x=-12;x<=10;x+=9)contour('M'+x+' -23 l-4 15 9 -15Z','#43182699');
  contour('M-9 -9 l13 14 M-5 -11 l12 13',null,'#ffd0a688',1.1)
 }
 if(i===46)for(let j=-4;j<3;j++)for(let k=-6;k<=6;k++)oval(k*7+j%2*3,j*4,1,1,'#e5faff');
 if(i===45)for(let x=-32;x<35;x+=9)path('#091f3366',[x,-20],[x+3,3],[x+6,-20]);
 g.strokeStyle='#dcffff66';g.lineWidth=2;g.stroke(body);
 contour('M-33 -7 Q5 -21 40 -13 Q7 -14 -33 -7','#befaff33');
 g.restore();
 if(i===14)contour('M33 -6 Q40 -12 37 -26 Q51 -29 51 -21 L52 19 Q49 26 38 24 Q42 12 33 5',skin,edge);
 const x=i===54?19:i===14?46:whale?35:39,y=i===14?-22:whale?-.5:-3;
 contour(whale?'M34 3 Q49 1 59 -2':'M32 6 Q41 3 52 4',null,'#071d30',.94);
 oval(x,y,whale?2:2.8,whale?1.6:2.5,'#132332');
 oval(x,y,1.35,1.3,'#7496a0');oval(x+.15,y,1,1,'#020e17');oval(x+.53,y-.54,.41,.41,'#fff');
 if(i===54)contour('M18 3 Q48 11 59 2',null,back,1.5);
 if(i===56){
  contour('M28 5 Q42 1 57 2 Q39 22 28 5','#320f21');
  for(let k=0;k<7;k++){
   const u=30+3.6*k,y=4-k*.25;
   path('#ffefcb',[u,y],[u+3.6,y-.4],[u+2,y+4])
  }
  oval(40,-3,1.5,1.4,'#ffb235')
 }
 const flipper=i===53?'M16 6 Q-20 19 -38 42 Q-4 36 17 12':orca?'M14 7 Q5 7 -14 24 Q-21 37 -4 34 Q9 30 15 12':
 whale?'M12 6 C0 7 -14 23 -27 28 Q-4 28 13 11':
 'M12 5 Q-4 5 -30 33 Q-1 24 13 9';
 contour(flipper,fade(6,33,flank,back,back),edge,.55);
 if(minke)contour('M-16 22 Q-9 21 -8 24 L-2 21 L-7 16Z','#eaf7ff');
 if(tuna)contour(flipper,null,'#ffcf58',.8);
 if(king(i))path(fade(-42,-27,'#fff8a8','#ffbc2b'),[9,-27],[6,-40],[15,-34],[21,-44],[27,-34],[36,-40],[33,-27]);
}

function shadeHex(hex,mul){
 const v=parseInt(hex.slice(1),16),h=k=>Math.max(0,Math.min(255,Math.round(((v>>k)&255)*mul))).toString(16).padStart(2,'0');
 return '#'+h(16)+h(8)+h(0)
}
// Use the actual screen footprint, keeping only the sharpest copy per variant.
let cachePixels=0;
// Small species use distinct silhouettes, fin shapes and field markings.
function coastalArt(i,c){
 const dark=shadeHex(c,.46),light=shadeHex(c,1.42),skin=fade(-32,30,dark,c,light,'#eaffee',dark);
 const eye=(x,y)=>{oval(x,y,4.7,4.7,'#ffe9b1');oval(x+.6,y,3.6,3.8,'#06152f');oval(x+1,y-1.4,1,1,'white')};
 if(i===30){
  contour('M0 -21 C-31 -14 -28 12 -5 21 S1 49 -5 38 Q-2 33 2 38 C16 57 -38 53 -21 21 Q-3 14 -6 1 L-20 14 Q-42 -9 -9 -26Z',c);
  contour('M-12 -22 Q-3 -48 17 -26 L40 -17 L38 -10 L14 -13 Q-8 -4 -12 -22',skin);
  eye(8,-24);return
 }
 if(i===43){
  contour('M-20 1 Q-74 -7 -92 9',null,dark,2);
  contour('M-42 0 Q-14 -16 -24 -54 Q22 -37 40 -4 L54 -12 L48 0 L54 11 L39 5 Q22 42 -22 54 Q-9 22 -42 0',skin,'#d0efff');
  eye(34,-4);return
 }
 if(i===34||i===49){
  contour('M-86 4 Q20 -25 56 -5 Q64 19 14 11 L-86 5',skin,i===49?'#ef514c':dark,2);
  for(let k=0;k<20;k++)oval(25-5*k,Math.sin(k)*3,1.4,1.7,dark);
  if(i===49)for(let j=0;j<4;j++)contour('M32 -6 q-8 -22 '+(-14-j*6)+' -26',null,'#ff7774',1.2);
  eye(42,-3);return
 }
 const round=[29,31,32,33,42,52,58].includes(i);
 g.save();g.scale(1,round?1:.53);
 if(i===42)contour('M-16 -18 L-17 -60 L8 -22 M-16 17 L-15 56 L12 16',dark);
 else contour('M-28 0 L-67 -28 Q-51 0 -67 28Z',[37,38,58].includes(i)?'#ffc34b':c);
 const shape=contour(round?'M-41 0 Q-25 -47 14 -34 Q41 -26 48 0 Q24 51 -19 30Z':'M-48 0 Q20 -47 58 0 Q14 37 -48 0',skin);
 g.save();g.clip(shape);
 if([29,31,32,36,33].includes(i))for(let x=-30;x<=24;x+=i===32?9:19)
  contour('M'+x+' -38 q-14 25 2 76',null,i===29?'#fff9eb':i===32?'#ffda6b':dark,i===29?8:4);
 if(i===31)oval(-24,-6,7,7,'#122741');
 if(i===39)for(let k=0;k<9;k++)oval(-27+k*7,-6+4*Math.sin(k),2,3,dark);
 if([37,38,57].includes(i))contour('M-42 0 Q12 -5 51 1',null,i===57?'#131939':'#ffcd47',5);
 if(i===62||i===58)for(let k=0;k<11;k++)oval(k*6-31,6,1.6,2,'#fffda3');
 g.restore();
 if(i===50)contour('M6 -26 Q31 -75 43 -36',null,c,2);
 if(i===40)contour('M8 3 Q-12 -54 -59 -52 Q-41 -2 8 3','#98dcffbd','#efffff');
 eye(31,-7);g.restore();
 if(i===50)glow(43,-36,18,'#aafff9');
}

function bakeFish(i,skinId,form,rank,active,r){
 const key=i<0?[i,skinId,form,rank].join(':'):i===5&&active?'puffed':form?i+':'+form:i;
 const cap=state==='book'?1:state==='tank'?(r<82?1:2):i===d.avatar||king(i)||run?.pod?.i===i?4:2;
 const scale=Math.min(cap,Math.max(1,Math.ceil(r*3.09*window.hanpanDpr(3,devicePixelRatio||1)/280)));
 const old=fishCache.get(key);
 if(old){
  fishCache.delete(key);
  if(old.width>=280*scale&&old.width<=280*cap){fishCache.set(key,old);return old}
  cachePixels-=old.width*old.height
 }
 const cv2=document.createElement('canvas');cv2.width=280*scale;cv2.height=240*scale;
 const prevG=g;g=cv2.getContext('2d');g.scale(scale,scale);
 const me=i<0,c=me?suits[skinId][1]:species[i][1];
 const dark=shadeHex(c,.45),hi=shadeHex(c,1.45);
 const shark=me?rank>=3||skinId===1||form===2:[6,9,10,11,12,14,17,19,20,24,25].includes(i);
 const h=i===7?.33:shark||form===1?.5:i===5?.94:.69;
 g.save();g.translate(140,124);g.scale(1.16,1.16);
 const bodyGrad=fade(-52,44,hi,c,c,dark);
 if(cetacean(i)||pelagic(i)){
  marineBody(i)
 }else if(cephalopod(i)){
  mantle(i)
 }else if(i>=26){
  coastalArt(i,c)
 }else if(i===1){
  // Segmented coral shrimp with fan tail and sweeping antennae
  for(let j=0;j<6;j++){
   const u=22-10*j,v=6-j*j*.95;
   oval(u,v,15-j,16-j,fade(v-14,v+14,'#fff1e6',c,dark),-.42);
   path('#ffcaa0',[u,v],[u-6,v+17],[u-14,v+22],[u-5,v+9]);
  }
  path(c,[-24,-14],[-50,-32],[-33,-36],[-26,-48]);
  g.strokeStyle='#ffd6b8cc';g.lineWidth=1.8;
  g.beginPath();g.moveTo(26,-4);g.bezierCurveTo(50,-44,70,-34,74,-18);g.stroke();
  g.beginPath();g.moveTo(26,0);g.bezierCurveTo(52,-22,68,-8,70,6);g.stroke();
  oval(24,-7,7,7.5,'#fff');oval(25.5,-7,4.5,5,'#111c34');oval(26.5,-9,1.8,1.8,'#fff');
 }else if(i===0||i===4){
  glow(0,0,72,c+'cc');
  for(let j=0;j<16;j++){g.rotate(pi/8);path(fade(-48,0,i===0?'#eaffff':hi,c,dark),[-5,0],[0,-49],[5,0])}
  oval(0,0,28,28,fade(-28,28,hi,c,dark));
  oval(-7,-8,10,6,'#ffffff77',-.4);
  if(i===4){oval(9,-5,8,8,'#fff');oval(10.5,-5,5,5.5,'#0b1933');oval(12,-7,1.9,1.9,'#fff')}
 }else if(i===3){
  // Translucent bioluminescent umbrella jellyfish
  path(fade(-72,18,'#fff2ff',c,dark+'cc'),[-46,6],[-42,-82,30,-38],[46,-24,44,6],[0,18,-46,6]);
  g.save();g.clip();oval(-12,-34,20,9,'#ffffff77',-.35);oval(14,-22,12,6,'#ffffff44',.25);g.restore();
  oval(22,-10,5.5,6,'#fff');oval(23,-10,3.5,4,'#141536');oval(24,-12,1.3,1.3,'#fff');
 }else{
  if(form===3||i===5&&active){
   for(let j=0;j<14;j++){g.rotate(TAU/14);path(fade(-64,0,'#fff9c4','#ffbc42'),[-8,0],[0,-62],[8,0])}
  }
  const dragon=rank===4;
  // Translucent layered rayed fins
  const finGrad=fade(-38,38,hi+'dd',c+'cc',dark+'aa');
  path(finGrad,[-27,0],[-40,-18,-64,-28],[-59,-9,-53,0],[-59,9,-64,28],[-40,18,-27,0]);
  g.strokeStyle='#ffffff44';g.lineWidth=1.1;
  for(let r0=-22;r0<=22;r0+=9){g.beginPath();g.moveTo(-30,0);g.lineTo(-58,r0);g.stroke()}
  if(dragon){path(fade(-14,14,'#fff4a1',c,dark),[-22,-14],[-38,-8,-58,-5],[-58,5],[-38,8,-22,14])}
  g.scale(1,h);
  // Dorsal fin with translucent fin rays
  path(fade(-78,-22,hi,c,dark),[-36,-14],[-22,-66,shark?-24:-4,-80],[12,-74,22,-30]);
  // Main streamlined anatomical body
  const bPaint=fade(-52,48,hi,c,c,me&&skinId===4?'#845aff':dark);
  path(bPaint,[-44,0],[-20,-65,24,-43],[48,-32,52,1],[49,40,14,47],[-19,52,-44,0]);
  g.save();g.clip();
  // Soft counter-shading belly + dorsal specular gleam
  oval(0,42,48,18,fade(26,56,'#ffffff00','#fff8decc','#fffbe8'));
  oval(4,-34,30,8,'#ffffff66',-.14);
  if(me&&skinId===0||i===2){
   // Crisp clownfish / striped tang banding
   for(const u of [-20,6,28]){
    path('#1a122866',[u-4,-52],[u-18,0,u-2,52],[u+10,52],[u-6,0,u+10,-52]);
    path('#fffdf2',[u-2,-52],[u-16,0,u,52],[u+8,52],[u-8,0,u+8,-52]);
   }
  }else if(me&&skinId===3){
   // Golden Koi patches
   oval(-14,-18,16,12,'#ff6022dd',.3);oval(14,-10,14,10,'#fff5e2ee',-.2);oval(-4,10,12,8,'#ff3f20cc',.4);
  }else if(me&&skinId===4){
   // Iridescent Aurora shimmer bands
   for(let j=-1;j<=1;j++)oval(j*18,-6,14,40,'#8efaff55',.2);
  }else if(shark){
   for(let k=0;k<3;k++){g.strokeStyle='#0d224699';g.lineWidth=2.5;g.beginPath();g.moveTo(12-k*7,-14);g.quadraticCurveTo(8-k*7,4,12-k*7,18);g.stroke()}
  }else{
   for(let j=-1;j<=1;j++){const u=j*21-6;path('#fffbe855',[u,-48],[u-16,0,u,50],[u+7,50],[u-9,0,u+8,-48])}
  }
  for(let j=0;j<11;j++)for(let k=0;k<13;k++){
   const x=-42+j*6+(k%2)*3,y=-34+k*5.5;
   contour('M'+x+' '+y+' q-5 3 0 6',null,y<0?'#edffff40':'#042c512d',.68)
  }
  contour('M18 -28 Q5 1 18 32',null,'#12354388',1.2);
  contour('M-42 0 Q-9 -11 13 -3',null,'#fff8c899',.9);
  g.restore();
  // Glossy rim outline matching exact quadratic body contour
  g.strokeStyle='#0a224466';g.lineWidth=1.4;g.beginPath();
  g.moveTo(-44,0);g.quadraticCurveTo(-20,-65,24,-43);g.quadraticCurveTo(48,-32,52,1);g.quadraticCurveTo(49,40,14,47);g.quadraticCurveTo(-19,52,-44,0);
  g.closePath();g.stroke();
  // Translucent pectoral fin
  oval(-6,14,19,8.5,fade(4,24,hi+'ee',c+'cc',dark+'aa'),-.42);
  if(shark||i===8||rank>=2)for(let j=0;j<4;j++)path('#ffffff',[23+j*6,17],[29+j*6,17],[26+j*6,28]);
  if(i===8||i===15||me&&skinId===2){
   path(c,[8,-39],[10,-92,38,-76],[14,-82,13,-39]);glow(38,-76,26,'#91ffff');oval(38,-76,7.5,7.5,'#eaffff');
  }
  g.scale(1,1/h);
  if(i===14){oval(31,0,11,39,bPaint);for(const yy of [-30,30])oval(33,yy,5,5,'#fff')}
  if(i===17)for(let j=0;j<5;j++)path('#fff',[10+8*j,6],[17+8*j,6],[14+8*j,18]);
  // Glossy eye with iris depth & twin catchlights
  const ex=26,ey=-7;
  g.save();g.translate(ex,ey);g.scale(.68,.68);g.translate(-ex,-ey);
  oval(ex,ey,11.2,11.8,'#ffe4a0');
  oval(ex+2.2,ey,7.6,8.4,fade(ey-8,ey+8,shark?'#ff8f6a':'#28c8ff','#071d3a'));
  oval(ex+2.6,ey,4.8,5.4,'#050f24');
  oval(ex+4.8,ey-3.8,3.2,3.2,'#ffffff');
  oval(ex-.4,ey+3.2,1.5,1.5,'#a6ecffaa');
  g.restore();
  if(rank>=1)path(finGrad,[-16,12],[-35,38,-3,18],[3,6]);
  if(rank===4)for(const u of [0,15])path('#ffd56a',[u,-16],[u-24,-55],[u+8,-22]);
  if(king(i)||me&&skinId===4)path(fade(-74,-44,'#fff8a8','#ffbc2b'),[-18,-45],[-23,-65],[-8,-55],[0,-74],[10,-55],[23,-65],[18,-45]);
 }
 g.restore();
 g=prevG;
 cachePixels+=cv2.width*cv2.height;
 while(cachePixels>8*1024*1024&&fishCache.size){
  const [id,img]=fishCache.entries().next().value;
  cachePixels-=img.width*img.height;fishCache.delete(id)
 }
 fishCache.set(key,cv2);return cv2
}
// Draw the mantle and head as a continuous silhouette. Arms trail the head.
function mantle(i){
 const kraken=i===61,round=i===35;
 const dark=kraken?'#301541':round?'#632230':'#871334';
 const mid=kraken?'#953f92':round?'#bb5340':i===51?'#e24330':'#e65a76';
 const light=kraken?'#ef98cc':round?'#ffbe80':'#ffc193';
 const skin=fade(-31,32,dark,mid,light,mid,dark);
 if(!round){
  for(const side of [-1,1]){
   g.save();g.scale(1,side);
   contour('M8 10 C24 25 24 43 43 30 Q55 21 60 0Z',fade(0,35,mid,dark,mid),'#ffc7ab99',.7);
   g.restore()
  }
 }
 const shape=contour(round?'M-19 -12 C-8 -33 24 -46 43 -24 C75 12 26 49 -16 16Z':
  'M-22 -12 C-4 -31 35 -29 62 0 C40 27 2 33 -22 12Z',skin,'#ffd4bf77',.7);
 g.save();g.clip(shape);
 for(let k=0;k<110;k++){
  const x=-7+((k*43)%67),y=18*Math.sin(k*2.43);
  oval(x,y,1.7,.86,k%3?'#fff1de45':'#5f163756',.14)
 }
 contour('M-6 -14 Q19 -26 49 -5 Q21 -16 -6 -14','#fff5dd55');
 g.restore();
 oval(-14,0,19,18,fade(-18,18,mid,dark,mid));
 oval(-16,-3,9,9,dark);oval(-16,-3,7,7,kraken?'#ffe671':'#ffdb91');
 oval(-16,-3,5,round?1.8:5,'#0a1023');oval(-14,-6,1.6,1.6,'#fff');
 if(kraken)contour('M-14 -27 L-21 -43 L-9 -36 L-2 -49 L5 -36 L18 -44 L13 -27Z',fade(-49,-27,'#fffade','#ffaa19'))
}
function arms(i,p){
 const kraken=i===61,round=i===35;
 const color=kraken?'#bc58a9':round?'#ce614a':i===51?'#dc4934':'#e36482';
 g.save();g.translate(-18,4);g.scale(-1.16,1.16);g.lineCap='round';
 for(let j=0;j<(round?8:10);j++){
  const u=j-(round?3.5:4.5),span=!round&&Math.abs(u)===1.5?76:49+9*Math.sin(j*5);
  const wave=p+j*1.7;
  const at=q=>[q*span,u*(2+q*(kraken?8:5))+q*11*Math.sin(wave-q*4)];
  let [x,y]=at(0);
  for(let k=1;k<=12;k++){
   const [nx,ny]=at(k/12);
   g.beginPath();g.moveTo(x,y);g.lineTo(nx,ny);g.lineWidth=(kraken?8:6)*(1-k/14);
   g.strokeStyle=j%2?color:shadeHex(color,.75);g.stroke();
   if(k%2===0&&k<11)oval(nx,ny+1,1.1,.85,'#ffe4beaa');
   x=nx;y=ny
  }
 }
 g.restore()
}

function jellyThreads(phase){
 g.save();g.translate(0,4);g.scale(1.16,1.16);g.rotate(Math.PI/2);g.lineCap='round';
 for(let j=-3;j<=3;j++){
  const root=j*10,span=50+8*Math.cos(j*3),wave=phase-j*.65,tip=root+j+10*Math.sin(wave-2);
  g.beginPath();g.moveTo(0,root);
  g.bezierCurveTo(span*.36,root+6*Math.sin(wave),span*.7,tip+13*Math.sin(wave-1),span,tip);
  g.lineWidth=3;g.strokeStyle='#efbcff99';g.stroke()
 }
 g.restore()
}
function biteFrame(at){
 const u=(t-at)/.27;
 return u>=0&&u<1?Math.sin(Math.PI*Math.sqrt(u)):0
}
function swim(f,dt){
 const k=1-Math.exp(-dt*9),speed=Math.hypot(f.vx||0,f.vy||0);
 f.pace=(f.pace??0)+(cl(speed/175,0,2.4)-(f.pace??0))*k;
 f.pitch=(f.pitch||0)+(Math.atan2(f.vy||0,100+Math.abs(f.vx||0))*.72-(f.pitch||0))*k;
 f.yaw=(f.yaw??f.dir)+(f.dir-(f.yaw??f.dir))*(1-Math.exp(-dt*11));
 f.stroke=(f.stroke??f.p??0)+dt*(2.2+5.8*f.pace)*(king(f.i)?.63:schools.includes(f.i)?1.27:1)
}
function breathe(i,beat,pace){
 const fin=species[i]?.[1]||suits[d.skin][1];
 g.save();g.translate(10,9);g.rotate(-.33+.25*Math.sin(beat+.5));
 path(fade(-4,12,fin+'55',fin+'bc','#ddffff55'),[0,0],[-9,-7,-26,5],[-17,13,0,3]);
 for(let k=0;k<3;k++)contour('M-1 1 L-22 '+(3*k+1),null,'#ecffff66',.6);
 g.restore();
 contour('M22 -7 Q'+(15+2*Math.sin(t*4+pace))+' 1 22 9',null,'#06132c88',1.3)
}

function fish(i,x,y,r,dir=1,tilt=0,form=0,active=false,phase=0,bite=0,motion=null){
 const rank=i<0&&run&&state==='play'?stage(run):0;
 const sp=bakeFish(i,i<0?d.skin:0,form,rank,active,r),res=sp.width/280;
 const unit=r*3.09/280;
 const yaw=motion?.yaw??dir,turn=1-Math.abs(yaw);
 const facing=Math.sign(yaw)||Math.sign(dir);
 const pace=motion?.pace??.75;
 g.save();g.translate(x,y);g.rotate((motion?.pitch??tilt)*yaw);g.scale(facing*(1-.84*turn)*unit,unit);
 if(i===43)g.scale(1,.74+.24*Math.sin(t*3+phase));
 if(i===3||cephalopod(i)){
  const jelly=i===3,p=t*(jelly?3.4:3.9)+phase,pump=Math.sin(p);
  if(jelly)jellyThreads(p);else arms(i,p);
  if(jelly)g.scale(1-.14*pump,1+.16*pump);
  else g.scale(1+.06*pump,1-.1*pump);
  g.drawImage(sp,-140,-120,280,240)
 }else if(i===0||i===4){
  g.rotate(.09*Math.sin(t*3+phase));g.drawImage(sp,-140,-120,280,240)
 }else{
  const whale=cetacean(i),eel=i===7||i===34||i===49;
  const beat=motion?(motion.stroke??phase)*(whale?.65:eel?1.35:1):t*(whale?3:eel?10:i>=9?5:8)+phase;
  const sway=(whale?48:eel?61:34)*(.53+pace*.49);
  const curl=turn*49+(motion?.pitch||0)*19;
  // Keep the head steady. Join successive spine segments at their exact endpoints.
  const n=r<12?4:r>70?20:window.hanpanReduced&&r<32?6:8,end=eel?160:140,step=end/n;
  const bend=u=>u*u*sway*Math.sin(beat-u*(eel?7:whale?2.6:3.7))+curl*u*(2-u);
  if(!whale&&!eel)g.scale(1-.042*(1-Math.cos(beat*2)),1);
  // Overlap by one physical pixel without stretching the texture on each strip.
  const bleed=Math.min(step*.25,1.15/(unit*window.hanpanDpr(3,devicePixelRatio||1)));
  let y0=bend(1);
  for(let s=0;s<n;s++){
   const left=s*step,y1=bend(1-(s+1)/n);
   g.save();g.translate(left-140,y0);g.transform(1,(y1-y0)/step,0,1,0,0);
   g.drawImage(sp,left*res,0,(step+bleed)*res,sp.height,0,-120,step+bleed,240);
   g.restore();y0=y1
  }
  g.drawImage(sp,end*res,0,sp.width-end*res,sp.height,end-140,-120,280-end,240);
  if(!whale&&![1,30,43,49].includes(i)&&r>=13)breathe(i,beat,pace);
  if(whale||pelagic(i)){
   if(i!==56&&bite>0)oval(52,whale?5:10,11,bite*6,'#401a26',-.16)
  }else if(i!==1&&i<26){
   const jaw=2+bite*(whale?15:11);
   g.translate(whale?46:49,whale?8:13);
   oval(0,0,10,jaw-1,'#431933',-.18);
   if(bite>.25)oval(1,jaw*.45,7,jaw*.33,'#ff8b94',-.18)
  }
 }
 g.restore()
}
let water;
function ocean(z,scroll,bottom=H,depth=0){
 const bgIdx=Math.min(2,z===3?0:z);
 const bg=rfBgs[bgIdx];
 if(!water||water.g!==g||water.z!==z||water.H!==H){
  water={g,z,H,light:fade(0,H*.78,z===2?'#68dfff18':'#98fff422','#68fff400'),
   base:fade(0,H,...[['#1fa6c4','#065a8a','#031d42'],['#165d85','#0a2b52','#04102b'],['#111e52','#081033','#020518'],['#2380be','#0a3c74','#02112f']][z])};
 }
 g.fillStyle=water.base;
 g.fillRect(0,0,W,H);
 if(bg.complete&&bg.naturalWidth>0){
  const aspect=bg.naturalWidth/bg.naturalHeight;
  const dh=Math.max(H*1.08,W/aspect),dw=dh*aspect;
  const px=-(((scroll*.16)%dw)+dw)%dw;
  const py=cl(-depth*.08,-(dh-H)*.55,0);
  g.save();g.globalAlpha=z===2?.9:.94;
  g.drawImage(bg,px,py,dw,dh);
  if(px+dw<W)g.drawImage(bg,px+dw-1,py,dw,dh);
  if(px>0)g.drawImage(bg,px-dw+1,py,dw,dh);
  g.restore();
 }
 // Animated caustic shimmer bands drifting across upper water column
 g.save();g.globalCompositeOperation='screen';
 for(let j=0;j<8;j+=window.hanpanReduced?2:1){
  const x0=(j*W/6+Math.sin(t*.38+j*1.7)*38-scroll*.08)%W;
  path(water.light,[x0,0],[x0+34,0],[x0-92,H*.8],[x0-220,H*.8]);
 }
 g.restore();
 if(z===2){
  g.fillStyle='#00051c40';g.fillRect(0,0,W,H)
 }
 const detail=window.hanpanReduced?0:(window.hanpanQuality??1);
 for(let j=0;j<12+detail*10;j++){
  const x=((j*89-scroll*.32)%W+W)%W,y=bottom+4;
  const h=19+j%6*7,lean=9*Math.sin(t*1.6+j*.73);
  path(z===2?'#41e3eb46':'#076c6099',[x-4,y],[x-7,y-h*.6,x+lean,y-h],[x+6,y-h*.6,x+4,y]);
  if(z===2)oval(x+lean,y-h,2,3,'#92fff5ab')
 }
 if(detail&&z!==2)for(let j=0;j<16*detail;j++){
  const x=((j*123-scroll*.11)%W+W)%W,y=H*(.14+.09*(j%8))+9*Math.sin(j+t);
  oval(x,y,15+9*Math.cos(t+j),1.2,'#abffff1c',.13*Math.cos(t+j))
 }
 // Glossy bubbles & bioluminescent marine snow
 for(let j=0;j<(detail?58:26);j++){
  const x=((j*137-scroll*.22)%W+W)%W,y=H-(j*43+depth*.38+t*(10+j%12))%H;
  const rad=1+j%3.5;
  oval(x,y,rad,rad,z===2&&j%3===0?'#7df9ff66':'#c9ffff38');
  if(rad>1.8)oval(x-rad*.32,y-rad*.32,rad*.35,rad*.35,'#ffffffaa');
 }
}
// Coordinates are in world units. Each basin has several descending passages.
const ceiling=z=>[0,-700,-1100,-1400][z];
const floorY=1050,shaftWidth=175,spacing=1580;
const shaft=x=>360+spacing*Math.round((x-360)/spacing);
const threshold=a=>[35,60,90,Infinity][a.z];
const region=a=>a.z===3?3+(a.sea||0):a.z;
const crowns=[10,11,12,17,24,22],king=i=>crowns.includes(i)||legends.includes(i);
const mix=[[50,21,29],[46,26,28],[44,27,29],[44,26,30],[43,26,31],[43,26,31]];
const pools=[
 [[0,0,1],[2,3,4],[5,25,25,6,6]],
 [[2,3,5],[6,7],[9]],
 [[5,8,6],[7,9],[13,14]],
 [[7,9,8],[13,14,15],[16,18]],
 [[13,14,15],[16,18],[19,23]],
 [[16,18,19],[23,20],[21]]
];
additions.forEach(([, , ,b,k],j)=>{
 const i=j+26;
 if(!legends.includes(i)&&!rareFish.includes(i)&&!nocturnal.includes(i))pools[b][k].push(i)
});
const nextSize=a=>[35,60,90,180,380,1000][region(a)];
const tier=(r,size)=>r<size*.9?0:r<=size*1.1?1:2;
// Choose a local species, never a length relative to the player.
function spawn(i,x,y,requested){
 const a=run,sign=rnd(1)<.5?-1:1,b=region(a);
 if(i==null){
  const count=[0,0,0];
  for(const f of a.fish)if(!king(f.i)&&!f.event)count[f.band]++;
  const want=mix[b].map((w,j)=>w*(1+count[0]+count[1]+count[2])/100-count[j]);
  requested=requested??want.indexOf(Math.max(...want));
  const pool=pools[b][requested];
  i=pool[Math.floor(rnd(pool.length))];
 }
 const band=i>=26?additions[i-26][4]:pools[b].findIndex(group=>group.includes(i));
 // Fixed local lengths. Keep the opening tutorial and crown fights predictable.
 const base=species[i][2];
 const cm=i>=26||king(i)?base:band<0||(!b&&a.fish.length<7)?base:
  band===2&&rnd(1)<.32?Math.round([49,80,127,255,530,970][b]*(.9+rnd(.1))):
  Math.round(base*(band===2?.94+rnd(.32):.74+rnd(.46)));
 const r=cm/a.unit;
 a.fish.push({i,cm,r,band,x:x??a.x+sign*(W/2+100+rnd(200))/a.zoom,y:i===4?floorY-38:y??(ceiling(a.z)+75+rnd(floorY-ceiling(a.z)-145)),dir:-sign,p:rnd(6),hit:0})
}
function populate(){
 const a=run;a.fish=[];a.grab=0;
 a.intro=null;a.nextThink=a.age+1;a.afterDark=false;a.pod=null;a.podAt=a.age+1;a.shoal=null;a.schoolAt=a.age+.35;a.eventAt=a.age+9;
 if(mode===2){
  a.guard=Infinity;a.unit=[1,1.5,2,4,7,11][region(a)]
 }
 const n=mode===2?25:[64,52,44,40][a.z];
 a.nextBalance=a.age+2;
 // Spread the first school across both flanks, leaving a clear starting lane.
 const school=a.z===1?[0,0,1,0,2,1,0,2]:[0,0,1,2,2,1,0,2];
 const opening=[0,1,3,2,4,25,6];
 for(let j=0;j<n;j++){
  if(a.z&&j<school.length){
   const side=j%2?1:-1,band=school[j];
   const distance=[.16,.27,.4][band]*W;
   const y=a.y+[-.18,.14,.24,-.21,.12,-.25,-.34,.33][j]*H/a.zoom;
   spawn(null,a.x+side*distance/a.zoom,cl(y,ceiling(a.z)+70,floorY-80),band);
   const f=a.fish.at(-1);
   if(band===2)f.dir=-side;
   continue
  }
  const flank=!a.z&&j>=5&&j<opening.length;
  const distance=flank?Math.min(W*.34,260):105+j*(W/2+170)/n;
  spawn(a.z?null:opening[j]??null,a.x+(j%2?1:-1)*distance/a.zoom,
    j<(a.z?2:opening.length)?a.y+Math.sin(j)*85:undefined)
 }
 if((mode!==1||region(a)===5)&&!a.defeated.has(region(a)))spawn(crowns[region(a)],a.x+W/a.zoom,650)
}
// Bring missing size classes in from beyond the viewport, never resize visible fish.
function balanceSchool(a){
 if(a.age<a.nextBalance)return;
 a.nextBalance=a.age+1.6;
 const cohort=f=>f.band;
 const count=[0,0,0],near=[0,0,0],reserve=[];
 for(const f of a.fish){
  if(king(f.i))continue;
  if(f.event)continue;
  const k=cohort(f),dx=(f.x-a.x)*a.zoom-a.look,dy=(f.y-a.y)*a.zoom;
  count[k]++;
  if(Math.abs(dx)<W*.5&&Math.abs(dy)<H*.4)near[k]++;
  if(!(a.age<f.keep)&&(Math.abs(dx)>W*.5+f.r*a.zoom+150||Math.abs(dy)>H+f.r*a.zoom))reserve.push(f)
 }
 const target=mix[region(a)],total=count[0]+count[1]+count[2];
 const deficit=target.map((v,k)=>v*total/100-count[k]);
 const missing=near[2]<(a.z?3:2)?2:near.findIndex(n=>!n);
 const k=missing<0?deficit.indexOf(Math.max(...deficit)):missing;
 if(missing<0&&deficit[k]<1.5)return;
 const old=reserve.find(f=>deficit[cohort(f)]<-.5)||reserve.find(f=>cohort(f)===k);
 if(!old)return;
 const side=a.vx>50?1:a.vx<-50?-1:rnd(1)<.5?-1:1;
 const x=a.x+(a.look+side*(W/2+65+a.r*a.zoom*1.8))/a.zoom;
 const y=cl(a.y+(rnd(.58)-.29)*H/a.zoom,ceiling(a.z)+70,floorY-85);
 a.fish.splice(a.fish.indexOf(old),1);spawn(null,x,y,k);
 a.fish.at(-1).dir=-side
}
// Reconsider neighbours at 5 Hz, outside the rendering loop.
function ecology(a){
 if(a.age<a.nextThink)return;
 a.nextThink=a.age+.2;balanceSchool(a);
 const eaten=new Set();
 const small=a.fish.filter(f=>!king(f.i)&&f.r<a.r*.9).length;
 for(const e of a.fish){
  if(eaten.has(e)||king(e.i)||e.i===4)continue;
  let best=260,prey,friend,near=300;
  const schooling=[1,2,6,18,25,...schools].includes(e.i);
  let sx=0,sy=0,align=0,count=0,escapeX=0,escapeY=0;
  for(const f of a.fish){
   if(e===f||king(f.i)||eaten.has(f)||f.event)continue;
   const dx=f.x-e.x,dy=f.y-e.y;
   if(Math.abs(dx)>320)continue;
   const dist=Math.hypot(dx,dy);
   if(schooling&&dist<200){
    if(f.i===e.i){
     // Short-range separation and longer-range alignment/cohesion.
     const gap=e.r*2+14,k=dist<gap?-2:.28;
     sx+=dx*k;sy+=dy*k;align+=f.dir;count++
    }else if([9,14,16,19,20].includes(f.i)&&f.r>e.r*1.25){
     const away=(200-dist)/(Math.max(1,dist)*1.4);
     escapeX-=dx*away;escapeY-=dy*away
    }
   }
   if(dist<near&&((e.i===16&&f.i===16)||(e.r<a.r*.9&&f.r<a.r*.9))){friend=f;near=dist}
   if(!peaceful(e.i)&&f.i!==57&&e.i>=2&&e.i!==3&&f.r<e.r*.74&&dist<best&&a.age>(e.full||0)){
    best=dist;prey=f
   }
  }
  e.follow=null;e.school=null;
  if(schooling&&(count||escapeX||escapeY)){
   const flee=!!(escapeX||escapeY);
   e.school={x:flee?escapeX:cl((sx+align*34)/count,-48,48),
             y:flee?escapeY:cl(sy/count,-44,44),flee}
  }
  if(prey){
   if(!eaten.size&&!(a.meal>a.age)&&(prey.r>=a.r*.9||small>2)&&best<(e.r+prey.r)*.63&&Math.hypot(prey.x-a.x,prey.y-a.y)>a.r*2+50){
    a.meal=a.age+.85;eaten.add(prey);e.biteAt=t;e.full=a.age+4;
   }else e.follow={x:prey.x,y:prey.y}
  }else if(friend){
   e.follow={x:friend.x+friend.dir*(e.r+20),y:friend.y+(e.y<friend.y?-1:1)*(e.r+8)}
  }
 }
 if(eaten.size){a.fish=a.fish.filter(e=>!eaten.has(e));for(const f of eaten)if(!f.event)spawn()}
}
function duelContact(a,e,dx,dy){
 const side=Math.abs(dy)>Math.abs(dx)*.65;
 if(!side&&e.dir===a.dir&&dx*e.dir<0)return true;
 if(side&&a.boosting&&dx*a.dir<=a.r*.12){
  e.hit++;
  if(e.hit>=2||a.form===2)return true;
  tip('측면 적중 · 한 번 더!')
 }else if(!side&&e.dir===a.dir&&dx*e.dir>0)hurt(e,'뒤를 잡힘');
 else tip('튕김 · 뒤로 돌아가세요');
 const sign=Math.sign(dx)||a.dir;
 a.vx=sign*310;e.dir=-sign;e.vx=-sign*165;e.rest=a.age+1;e.until=0;e.bounce=a.age+.65;
 return false
}
const stages=['치어','열대어','육식어','상어','고대 해룡'];
const stage=a=>[20,40,75,130].filter(n=>a.r*a.unit>=n).length;
const night=a=>cl((Math.sin(a.age*.087-1.57)+.1)*1.4,0,1);
const den=x=>Math.round((x+185)/spacing)*spacing-185;
const denY=z=>[650,450,215,-170][z];
function revive(){
 const a=run;
 const cm=Math.max(11,a.r*a.unit*.8);
 a.r=cm<=130?cm:130+85*(cm-130)/(cm+115);
 const unit=cm/a.r;
 for(const e of a.fish)e.r*=a.unit/unit;
 Object.assign(a,{unit,revived:true,guard:6,stun:0,st:1,tired:false,grab:0,vx:0,vy:0,transition:0,y:185,wake:[],rings:[],fever:0});
 changeLife(a,4);tip('부활 · 6초 보호');show('play')
}
function expedition(a,dt){
 const x=den(a.x),y=denY(a.z),id=a.z+'-'+x;
 const near=Math.abs(a.x-x)<115&&Math.abs(a.y-y)<66;
 a.den=near&&a.r<85;
 if(mode<2&&!a.opened.has(id)&&Math.hypot(a.x-x,a.y-y)<a.r+31){
  a.opened.add(id);a.earned+=8;d.money+=8;const healed=changeLife(a,1);save();
  tip('보물 발견 · 진주 +8'+(healed?' · 체력 +1':''));ping(990,.45)
 }
 if(a.z===3){
  const forward=stick?.u>.25&&a.vx>0&&a.x-a.origin>=2600&&a.sea<2&&a.r*a.unit>=nextSize(a);
  const back=mode!==4&&stick?.u<-.25&&a.vx<0&&a.x-a.origin<=-2600&&a.sea>0;
  if((forward||back)&&!a.transition){
   a.cross=forward?1:-1;a.transition=1.3;a.guard=5;return true
  }
 }
 if(!a.sea&&a.z&&Math.abs(a.x-shaft(a.x))<shaftWidth&&a.y<=ceiling(a.z)+a.r+38&&stick?.v<-.55){
  a.up=true;a.transition=1.3;a.guard=5;return true
 }
 if(a.age>=a.nextShark){
  a.shark={start:a.age,duration:4+rnd(1.8),dir:rnd(1)<.5?-1:1,height:.26+rnd(.43),scale:.9+rnd(.35)};
  a.nextShark=a.age+23+rnd(20)
 }
 const phase=a.age%44;
 a.whaleX=a.whaleOrigin+(phase-12)*125;
 a.whaleY=ceiling(a.z)+335;
 if(phase>30)a.whaleOrigin=a.x;
 if(mode<2&&a.z<3&&phase<27&&!a.rare.has(Math.floor(a.age/44))&&Math.hypot(a.whaleX+340-a.x,a.whaleY+95-a.y)<a.r+25){
  a.rare.add(Math.floor(a.age/44));a.earned+=15;d.money+=15;a.light=14;save();ping(1200,.4);tip('별빛 가오리 발견 · 진주 +15')
 }
 a.danger=false
}
const attacks={22:'꼬리 파동',56:'연속 돌진',61:'촉수 포위'};
const strikeRadius=e=>Math.min(142,e.r*.4+32);
const waveRadius=(e,a)=>e.r*.42+Math.max(0,a.age-e.attackAt)*430;
function bossMove(e,a,dx,dy,dt){
 const dist=Math.hypot(dx,dy);
 const set=(p,s)=>{e.phase=p;e.duration=s;e.untilBoss=a.age+s;if(p==='aim')ping(330,.2)};
 const aim=()=>{
  e.dir=Math.sign(dx)||1;
  e.cx=dx/Math.max(dist,1);e.cy=dy/Math.max(dist,1);
  if(e.i===61){
   const gap=strikeRadius(e)*2.8;
   e.marks=[-1,0,1].map(k=>({x:a.x+k*gap,y:a.y-k*gap*.35}))
  }
  set('aim',e.second?.78:1.25)
 };
 if(!e.phase)set('stalk',1);
 if(!e.announced&&attacks[e.i]&&mode!==2&&Math.abs(dx*a.zoom+a.look)<W*.58+e.r*a.zoom){
  e.announced=true;a.intro={at:a.age,id:e.i,cm:e.cm};ping(146,.55)
 }
 if(e.phase==='stalk'){
  e.dir=Math.sign(dx)||1;
  const speed=Math.min(210,dist*.9);
  e.x+=dx/Math.max(1,dist)*speed*dt;e.y+=dy/Math.max(1,dist)*speed*dt;
  if(dist<e.r*2+315&&a.age>e.untilBoss&&!a.hidden&&a.guard<1)aim()
 }else if(a.age>=e.untilBoss){
  if(e.phase==='aim'){
   e.attackAt=a.age;
   set('rush',e.i===22?1.45:e.i===61?.58:e.i===56?.56:.7)
  }else if(e.phase==='rush'){
   if(e.i===56&&!e.second){e.second=true;aim()}
   else{e.second=false;set('weak',3.6)}
  }else set('stalk',1.5)
 }else if(e.phase==='rush'&&e.i!==22&&e.i!==61){
  const speed=e.i===56?780:530;
  e.x+=e.cx*speed*dt;e.y+=e.cy*speed*dt
 }
 e.y=cl(e.y,ceiling(a.z)+e.r,floorY-e.r)
}
function bossHit(e,a,dx,dy){
 if(e.i===22)return !a.boosting&&Math.abs(Math.hypot(dx,dy)-waveRadius(e,a))<18+a.r*.26;
 if(e.i===61)return e.marks.some(m=>Math.hypot(a.x-m.x,a.y-m.y)<strikeRadius(e)+a.r*.18);
 return Math.hypot(dx-e.dir*e.r*.6,dy*1.3)<a.r*.84+e.r*.68
}
function dangerArt(e,a,X,Y,z){
 const x=X(e.x),y=Y(e.y),aim=e.phase==='aim';
 g.save();g.lineCap='round';
 if(aim)g.setLineDash([9,6]);
 if(e.i===22){
  const r=(aim?e.r*.42:waveRadius(e,a))*z;
  ring(x,y,r,aim?'#ffb24a':'#8cffff',aim?3:7);
  if(!aim)ring(x,y,Math.max(1,r-10),'#dbffff99',2)
 }else if(e.i===61){
  for(const m of e.marks){
   const u=X(m.x),v=Y(m.y),r=strikeRadius(e)*z;
   oval(u,v,r,r,aim?'#ff383449':'#f74bb580');
   ring(u,v,r,'#ffb8ad',3);
   if(!aim){
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2,v+60,u,v);
    g.strokeStyle='#822960';g.lineWidth=14;g.stroke();g.strokeStyle='#ff8fbb';g.lineWidth=4;g.stroke()
   }
  }
 }else if(aim){
  const len=(e.i===56?437:375)*z;
  g.strokeStyle='#ff744c';g.lineWidth=4;g.beginPath();g.moveTo(x,y);g.lineTo(x+e.cx*len,y+e.cy*len);g.stroke()
 }
 g.restore()
}
// A distant silhouette has no hitbox and never enters the feeding simulation.
function passingShark(a){
 const s=a.shark;
 if(!s)return;
 const u=(a.age-s.start)/s.duration;
 if(u>=1)return;
 const k=Math.min(W/720,H/340)*s.scale;
 const phase=u*23,tail=12*Math.sin(phase);
 g.save();g.translate(W/2+s.dir*(u-.5)*(W+410*k),H*s.height+12*Math.sin(u*5));
 g.scale(k*s.dir,k);g.rotate(.045*Math.cos(phase*.5));
 g.globalAlpha=.46;
 const ink=a.z>1?'#02051c':'#022744';
 g.beginPath();g.moveTo(153,0);
 g.bezierCurveTo(126,-23,77,-33,19,-32);
 g.quadraticCurveTo(3,-61,-32,-81);g.quadraticCurveTo(-24,-49,-36,-27);
 g.quadraticCurveTo(-87,-16,-127,tail-7);
 g.quadraticCurveTo(-150,tail-58,-186,tail-72);
 g.lineTo(-151,tail);g.lineTo(-176,tail+42);
 g.quadraticCurveTo(-151,tail+38,-126,tail+6);
 g.quadraticCurveTo(-57,10,5,21);
 g.quadraticCurveTo(-6,48,-41,66);g.quadraticCurveTo(14,60,50,24);
 g.quadraticCurveTo(101,24,127,10);g.lineTo(108,6);g.quadraticCurveTo(140,6,153,0);
 g.fillStyle=ink;g.fill();
 oval(115,-7,2.5,2,'#9adce8');
 for(let j=0;j<4;j++)oval(62+j*6,-2,1.3,10,'#467593',.2);
 g.restore()
}
function adventureArt(a,X,Y,z){
 const dark=night(a);
 g.fillStyle='rgba(9,3,52,'+dark*.38+')';g.fillRect(0,0,W,H);
 if(a.z<3&&!a.pod)passingShark(a);
 if(mode<2&&a.z<3&&a.age%44<27){
  const x=X(a.whaleX),y=Y(a.whaleY);
  g.save();g.translate(x,y);g.scale(z,z);g.globalAlpha=.47;
  path(fade(-128,100,'#58acbf','#083759','#01142b'),[-290,0],[-70,-180,165,-102],[300,-85,302,4],[285,143,37,77],[-150,22,-290,0]);
  path('#103553',[-225,0],[-365,-98,-412,-68],[-350,-7,-310,1],[-399,46,-395,103],[-303,78,-225,0]);
  path('#082740',[45,16],[-19,141,-129,119],[-76,78,-60,28]);
  for(let j=0;j<6;j++)oval(108+j*25,38,2,37,'#b7faff66',.42);
  oval(192,-13,7,7,'#dfffff');g.restore();
  if(!a.rare.has(Math.floor(a.age/44))){
   g.save();g.translate(X(a.whaleX+340),Y(a.whaleY+95));glow(0,0,38,'#ffc838');
   g.scale(1,.8+Math.sin(t*4)*.25);path('#fff8ae',[-38,0],[-7,-3],[-4,-19],[15,0],[-4,19],[-7,3]);g.restore()
  }
 }
 const base=den(a.x);
 for(let j=-1;j<=1;j++){
  const u=base+j*spacing,x=X(u),y=Y(denY(a.z));
  if(x<-200||x>W+200||y<-90||y>H+150)continue;
  g.save();g.translate(x,y);g.scale(z,z);
  oval(0,0,148,90,'#021632d9');
  if(a.z===1){
   for(let k=0;k<10;k++){g.fillStyle=k%2?'#613f32':'#815136';g.fillRect(-148,-99+k*19,296,16)}
   g.fillStyle='#071934';g.fillRect(-145,-53,290,107);g.fillStyle='#483237';g.fillRect(-23,-198,10,115);
   path('#b4bfad',[-13,-192],[78,-111],[-13,-115])
  }else if(a.z===2){
   for(let k=-2;k<=2;k++){
    g.fillStyle='#355473';g.fillRect(k*58-10,-79,20,156);g.fillStyle='#679ba9';g.fillRect(k*58-16,-83,32,13)
   }
   path('#557587',[-166,-76],[0,-160],[166,-76])
  }else{
   for(let k=0;k<14;k++)oval(k*22-143,-44-35*Math.sin(k*.24),28,36,fade(-110,-31,'#358e95','#102c53'));
   for(let k=0;k<14;k++)oval(k*22-143,63,29,22,'#103251')
  }
  for(let k=0;k<10;k++)oval(k*29-130,67,24,12,'#235572');
  g.restore();
  if(mode<2&&!a.opened.has(a.z+'-'+u)){
   glow(x,y,a.hp===1?57:38,a.hp===1?'#35ff9a':'#ffd652');
   if(a.hp===1){ring(x,y,22,'#64ffb7',3);heart(x,y-30,16,'#37ec92')}g.fillStyle='#873919';g.fillRect(x-14,y-9,28,20);
   g.fillStyle='#ffce42';g.fillRect(x-14,y-4,28,4);g.fillRect(x-3,y-8,6,18)
  }
  text(a.r<85?'은신처':['산호 동굴','난파선','해저 신전','해구 동굴'][a.z],x,y-27,11)
 }
 if(a.z&&!a.sea){
  const x=X(shaft(a.x)),y=Y(ceiling(a.z)+a.r+48);
  if(y>43&&y<H+15){glow(x,y,75,'#68d6ff');text('↑ '+zones[a.z-1],x,Math.max(80,y),14)}
 }
}
function rrect(x,y,w,h,r){
 g.beginPath();g.roundRect(x,y,w,h,r);
}
function sonar(a){
 const x=W-138,y=54,w=130,h=62;
 g.save();
 const bg=g.createLinearGradient(x,y,x,y+h);
 bg.addColorStop(0,'#062547cc');bg.addColorStop(1,'#021329dc');
 rrect(x,y,w,h,12);g.fillStyle=bg;g.fill();
 g.strokeStyle='#7ff5ff66';g.lineWidth=1.2;g.stroke();
 g.clip();
 g.strokeStyle='#7ff5ff1e';g.lineWidth=1;
 g.beginPath();g.moveTo(x+w/2,y+4);g.lineTo(x+w/2,y+h-4);g.moveTo(x+6,y+h/2);g.lineTo(x+w-6,y+h/2);g.stroke();
 const pt=(u,v)=>[x+cl(w/2+(u-a.x)/15,9,w-9),y+10+cl((v-ceiling(a.z))/(floorY-ceiling(a.z)),0,1)*(h-20)];
 const u=shaft(a.x),b=den(a.x);
 if(a.z&&!a.sea){
  const [px,py]=pt(u,ceiling(a.z));g.fillStyle='#82dcff';g.beginPath();g.moveTo(px,py-4);g.lineTo(px-4,py+3);g.lineTo(px+4,py+3);g.closePath();g.fill();
 }
 if(a.z<3){
  const [px,py]=pt(u,floorY);g.fillStyle=a.r>=threshold(a)?'#66ffba':'#9eb0c8';g.beginPath();g.moveTo(px,py+4);g.lineTo(px-4,py-3);g.lineTo(px+4,py-3);g.closePath();g.fill();
 }
 if(mode<2&&!a.opened.has(a.z+'-'+b)){
  const [px,py]=pt(b,denY(a.z));if(a.hp===1)glow(px,py,12,'#27ff9f');g.fillStyle=a.hp===1?'#57ff9e':'#ffdd58';g.beginPath();g.moveTo(px,py-4.5);g.lineTo(px+4.5,py);g.lineTo(px,py+4.5);g.lineTo(px-4.5,py);g.closePath();g.fill();
 }
 for(const e of a.fish){
  if(king(e.i)){
   const [px,py]=pt(e.x,e.y);glow(px,py,9,'#ff8c66');g.fillStyle='#ffe166';g.beginPath();g.moveTo(px,py-5);g.lineTo(px+5,py);g.lineTo(px,py+5);g.lineTo(px-5,py);g.closePath();g.fill();
  }else if(!e.can){
   const [px,py]=pt(e.x,e.y);g.fillStyle='#ff5e7399';g.beginPath();g.arc(px,py,2,0,pi*2);g.fill();
  }
 }
 const [qx,qy]=pt(a.x,a.y);glow(qx,qy,8,'#78ffeb');g.fillStyle='#e6fffb';g.beginPath();g.arc(qx,qy,3.2,0,pi*2);g.fill();
 g.restore();
}

const traits={
 turn:'방향 전환 +25%',dash:'대시 속도 +10%',shell:'20초마다 피해 1회 방어',
 shock:'전기 공격 면역',light:'심해 시야 +35%',pull:'먹이 흡수 거리 +30%',rest:'대시 회복 +20%'
};
function trait(i){
 if(i<0)return '';
 const name=species[i][0];
 if(name.includes('상어')||name.includes('상아리')||i===6)return 'dash';
 if(name.includes('고래'))return 'pull';
 if([4,5].includes(i))return 'shell';
 if([3,7].includes(i))return 'shock';
 if([8,12,15].includes(i))return 'light';
 return [0,1,2,13].includes(i)?'turn':'rest'
}
function start(){
 run={perk:trait(d.avatar),opened:new Set(),rare:new Set(),defeated:new Set(),sea:0,origin:0,whaleOrigin:0,nextShark:8+rnd(7),look:0,z:0,x:0,y:430,vx:0,vy:0,dir:1,r:11+d.up[0],unit:1,zoom:1.5,hp:4,st:1,form:0,diet:[0,0,0],
 score:0,earned:0,chain:0,timer:0,fever:0,light:0,guard:3,stun:0,scroll:0,transition:0,wake:[],boost:0,age:0,rings:[],popups:[],tips:2.8,msg:'빨간 ! 추격 주의 · 바닥 해초에 숨으세요'};
 run.visits=0;
 if(mode===4){
  Object.assign(run,{z:3,sea:2,r:180,unit:1000/180,zoom:.46,msg:'거대 생물 · 공격이 끝나면 빛나는 약점을 노리세요'})
 }else if(mode===2)run.msg='자유 관찰 · 해역 이동으로 모든 바다를 여행하세요';
 populate();show('play')
}
function finish(win){
 const a=run;a.win=win;a.record=mode<2&&a.score>d.best;
 if(mode<2){d.best=Math.max(d.best,a.score);d.last=a.form}
 save();ping(win?740:118,.6);show('end')
}
function tip(msg){run.msg=msg;run.tips=1.65}
// Combat feedback uses simulation time so pausing also freezes the effects.
const calm=window.matchMedia?.('(prefers-reduced-motion: reduce)');
function changeLife(a,amount){
 const old=a.hp;
 a.hp=cl(old+amount,0,4);
 if(old===a.hp)return 0;
 a.life={old,at:a.age,delta:a.hp-old};
 if(amount<0){
  shakeAmt=calm?.matches?0:8;hub.buzz(34);ping(110,.3,false,'chomp')
 }else ping(760,.22,false,'pearl');
 if(a.hp===1)a.beatAt=a.age+.45;
 return a.hp-old
}
function heart(x,y,size,fill,split=0){
 g.save();g.translate(x,y);g.scale(size/20,size/20);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);g.translate(split*9,-split*3);g.rotate(split*.65);
  g.beginPath();g.moveTo(0,9);g.bezierCurveTo(3,6,10,1,10,-4);
  g.bezierCurveTo(10,-10,3,-12,0,-6);
  if(split){g.lineTo(2,-2);g.lineTo(-1,1);g.lineTo(1,4);g.lineTo(0,9)}
  g.fillStyle=fill;g.fill();g.strokeStyle='#ffdde5bb';g.lineWidth=1.1;g.stroke();g.restore()
 }
 oval(-4,-5,2.2,1.1,'#ffffff82',-.5);g.restore()
}
function lifeRow(a,x,y){
 const ev=a.life,age=ev?a.age-ev.at:10,hit=age<.68&&ev.delta<0;
 const pulse=calm?.matches?0:Math.pow(.5+.5*Math.cos(a.age*TAU),4);
 const size=15,step=size+3;
 g.save();
 for(let k=0;k<4;k++){
  const hx=x+(k-1.5)*step,critical=a.hp===1&&!k;
  heart(hx,y,size*(critical?1+.24*pulse:1),k>=a.hp?'#293545':critical&&pulse>.45?'#ff9a7d':'#ff334f');
  if(hit&&k===a.hp&&!calm?.matches){
   const u=age/.68;
   g.save();g.globalAlpha=1-u;heart(hx,y+12*u,size,'#ff5262',u);g.restore()
  }
 }
 g.restore()
}
function healthFX(a,x,y,r,rim){
 const ev=a.life,age=ev?a.age-ev.at:10,hit=age<.62&&ev.delta<0;
 const pulse=calm?.matches ? .25 : .5+.5*Math.cos(a.age*TAU);
 const alpha=hit?.64*(1-age/.62):a.hp===1?.13+.21*pulse:0;
 g.save();
 if(alpha){
  g.globalAlpha=alpha;
  const width=Math.min(60,H*.15);
  for(const [dx,dy] of [[width,0],[0,width],[-width,0],[0,-width]]){
   const l=dx<0?W:0,b=dy<0?H:0;
   const grad=g.createLinearGradient(l,b,l+dx,b+dy);
   grad.addColorStop(0,'#ff1837');grad.addColorStop(1,'#ff183700');
   g.fillStyle=grad;g.fillRect(Math.min(l,l+dx),Math.min(b,b+dy),Math.abs(dx)||W,Math.abs(dy)||H)
  }
  g.globalAlpha=1
 }
 if(a.guard>0){
  const shield=Math.max(20,r*.94+6);
  ring(x,y,shield,'#39caffaa',3);
  g.beginPath();g.arc(x,y,shield,-pi/2,-pi/2+TAU*Math.min(1,a.guard/3));
  g.strokeStyle='#cbffff';g.lineWidth=2;g.stroke()
 }
 if(hit){
  const flash=calm?.matches ? .3 : .33+.23*Math.cos(age*16);
  g.globalAlpha=flash;oval(x,y,Math.max(14,r*.84),rim,'#ff1b31',a.pitch*a.yaw||0)
 }else if(age<1&&ev.delta>0){
  g.globalAlpha=1-age;
  ring(x,y,r+12+age*42,'#65ffb4',4);
  const yy=y-rim-34-age*26;
  heart(x,yy,19,'#20ed8c');text('+'+ev.delta,x+21,yy+4,14,'#9dffb9')
 }
 g.restore()
}
function bossMeter(a,e){
 // One weak-point hit defeats a boss. The thin line below HP times its current move.
 const fallen=a.fallen&&a.age-a.fallen.at<.9;
 if(!fallen&&(!e||Math.abs(e.x-a.x)*a.zoom>W*.72+e.r*a.zoom))return;
 const id=fallen?a.fallen.id:e.i,phase=fallen?'down':e.phase;
 const danger=phase==='aim'||phase==='rush',weak=phase==='weak';
 const sec=fallen?0:Math.max(0,e.untilBoss-a.age);
 const action=fallen?'격파':phase==='aim'?(attacks[id]||'돌진')+' '+sec.toFixed(1)+'초':
  phase==='rush'?'회피!':weak&&e.can?'약점 '+sec.toFixed(1)+'초':
  !e.can?lengthLabel(e.cm)+' 필요':'접근 중';
 const color=danger?'#ff866f':weak&&e.can?'#66ffd4':'#ffe292';
 const w=Math.min(230,W-165),x=12,y=56;
 g.save();rrect(x,y,w,39,10);g.fillStyle='#02142ce8';g.fill();
 g.font='800 12px system-ui';g.textAlign='left';g.fillStyle='#fff';
 g.fillText(species[id][0],x+9,y+15,w*.44);
 g.textAlign='right';g.fillStyle=color;g.fillText(action,x+w-8,y+15,w*.5);
 g.fillStyle='#47536a';g.fillRect(x+9,y+21,w-18,6);
 g.fillStyle='#ff4663';g.fillRect(x+9,y+21,(w-18)*(fallen?Math.max(0,1-(a.age-a.fallen.at)*4):1),6);
 if(danger||weak){
  g.fillStyle=color;g.fillRect(x+9,y+31,(w-18)*cl(sec/e.duration,0,1),3)
 }
 g.restore()
}
function hurt(e,reason='충돌'){
 const a=run;
 if(mode===2||a.guard>0||(!e.rival&&e.r<=a.r)||e.can)return;
 if(a.perk==='shell'&&a.age>=(a.shellReady||0)){
  a.shellReady=a.age+20;a.guard=1.5;a.stun=0;tip('가시 방패 · 피해 방어!');return
 }
 a.cause=species[e.i][0]+' '+lengthLabel(e.cm)+' · '+reason;
 a.guard=3.3;a.vx=(a.x>e.x?1:-1)*300;
 if(a.form===3&&!king(e.i)&&a.age>=(a.reflect||0)){a.reflect=a.age+7;e.dir=-e.dir;e.x+=e.dir*140;a.score+=12;a.popups?.push({x:a.x,y:a.y-a.r,txt:'가시 반격!',life:1.1,col:'#a8ffe8'});tip('가시 반격!');return}
 a.popups?.push({x:a.x,y:a.y-a.r,txt:'−1 ♥',life:1.1,col:'#ff7a88'});
 e.biteAt=t;changeLife(a,-1);tip(a.cause+"  ♥ −1");a.chain=a.timer=0;if(!a.hp)finish(false)
}
const maxLength=1800;
const lengthLabel=cm=>cm<200?Math.floor(cm)+'cm':(Math.floor(cm)/100).toFixed(2)+'m';
const openGrowth=a=>mode>=3&&region(a)===5;
const areaLimit=a=>openGrowth(a)?Infinity:[40,70,105,210,450,maxLength][region(a)];
function grow(a,e){
 const before=a.r*a.unit;
 const limit=areaLimit(a);
 // Returning to a shallow area never takes length away.
 if(before>=limit-1e-7)return;
 const share=e.cm/before;
 if(!openGrowth(a)&&share<=.25+1e-9){
  if(!a.tips&&a.age>=(a.smallHint||0)){
   tip('성장하려면 '+(Math.floor(before/4+1e-7)+1)+'cm 이상을 사냥하세요');
   a.smallHint=a.age+18
  }
  return
 }
 const efficiency=cl((share-.25)/.20,.15,1);
 const ratio=cl(e.r/a.r,.12,1.4);
 const base=king(e.i)?3:a.z===0?(.45+e.cm/36)*cl(ratio*1.5,.25,1):.7+Math.min(1.65,e.cm/25);
 const nutrition=king(e.i)?1:cl(e.r*a.unit/(before*.38),.1,1);
 const normal=nutrition*(base+Math.max(0,before-115)*.012*ratio);

 const late=cl((before-60)/70,0,1);
 const floor=late*(.65+a.z*.35+Math.sqrt(before/100)*.42+ratio*1.5);
 const gain=Math.min(limit-before,(e.i===60?2:1)*(openGrowth(a)?Math.max(.08,efficiency):efficiency)*Math.max(floor,normal*(1+.55*late),a.z===3?e.cm*.094:0));
 const cm=before+gain;
 a.gain=(a.age<a.gainUntil?a.gain:0)+gain;
 a.gainUntil=a.age+.85;
 // Keep the entire local food chain in the same units while zooming out.
 const radius=cm<=130?cm:130+85*(cm-130)/(cm+115);
 const unit=cm/radius;
 for(const f of a.fish)f.r=f.cm/unit;
 a.r=radius;a.unit=unit;if(mode>=3){
  const record=mode===3?'fryBest':'endless';
  d[record]=Math.max(d[record]||0,Math.floor(cm))
 }else d.longest=Math.max(d.longest||0,Math.floor(cm));
 if(cm>=limit&&limit<maxLength){
  tip('해역 성장 한도 · '+zones[region(a)+1]+(a.z<3?' ↓':' →'))
 }else if(Math.floor(cm/100)>Math.floor(before/100)){
  tip(!openGrowth(a)&&cm>=maxLength?'최대 크기 달성! 18m': '거대 성장!  '+lengthLabel(cm));hub.buzz(30);ping(880,.45,false,'evolve')
 }
}
function eat(e,school=false){
 discover(e);
 const a=run,i=e.i;
 a.biteAt=t;
 a.rings.push({x:e.x,y:e.y,life:1});ping(360+45*Math.min(8,a.chain),.14,false,'chomp');
 if(!a.fever){
  a.chain++;a.timer=3.4;
  if(a.chain>=6){a.fever=6;const healed=changeLife(a,1);a.popups?.push({x:a.x,y:a.y-a.r-12,txt:healed?'FEVER! ♥+1':'FEVER!',life:1.2,col:'#ffe875'});tip('피버!  6초 동안 큰 먹이 사냥');ping(1040,.6,false,'evolve')}
 }
 const bonus=d.seen.includes(i)?0:3;
 if(bonus){d.seen.push(i);if(d.seen.length===species.length){if(!d.owned.includes(4))d.owned.push(4);tip('도감 완성 · 오로라 스킨 획득')}}
 const pearls=mode>=3?0:bonus+(i===58?21:king(i)?10:1);a.earned+=pearls;d.money+=pearls;
 const pts=Math.ceil(e.cm*(a.fever?5:Math.min(3,a.chain)));
 a.score+=pts;
 a.popups?.push({x:e.x,y:e.y-e.r*.6,txt:'+'+pts+(pearls>1?'  ◉+'+pearls:''),life:1,col:pearls>1?'#ffe98a':'#b8fff0'});
 if(bonus)ping(980,.28,false,'pearl');
 if(i===8||i===49){a.light=14;if(i===49)tip('산갈치의 빛 · 심해 시야 확장')}
 if(!a.form){
  a.diet[i<=1?0:i===3||i===4?2:1]++;
  if(a.diet.reduce((s,v)=>s+v)===10){
   a.form=1+a.diet.indexOf(Math.max(...a.diet));tip(forms[a.form]+' 진화!');a.popups?.push({x:a.x,y:a.y-a.r-20,txt:forms[a.form]+'!',life:1.3,col:'#93ffe8'});ping(880,.5,false,'evolve');hub.buzz(22)
  }
 }
 const prev=stage(a);grow(a,e);
 if(e.r>a.r*.66){shakeAmt=Math.max(shakeAmt,5);ping(152,.35,false,'chomp');hub.buzz(18);a.splash=a.age}
 if(stage(a)>prev){tip(stages[stage(a)]+' 진화!');ping(1150,.75,false,'evolve')}
 save();
 if(king(i)){a.fallen={id:i,at:a.age};a.defeated.add(i===56?6:i===61?7:region(a));shakeAmt=11;a.popups?.push({x:e.x,y:e.y-30,txt:mode>=3?'왕관 격파!':'왕관 격파! +10◉',life:1.4,col:'#ffe477'});tip(mode>=3?species[i][0]+' 격파!': '왕관 사냥! 진주 +10')}
 else if(!school&&!e.event)spawn();
 if(i===22&&!mode){finish(true);return}
 if(!a.unlocked&&a.r>=threshold(a)){
  a.unlocked=true;tip('절벽 개방! 빛나는 틈으로 내려가세요');ping(880,.5,false,'pearl')
 }
}
function discover(e){
 if(e.logged||e.i<0)return;
 e.logged=true;
 const s=d.sights[e.i]??={count:0,max:0};
 s.count++;s.max=Math.max(s.max,e.cm);
 if((mode===2||e.visitor)&&!d.seen.includes(e.i)){
  d.seen.push(e.i);tip('도감 등록 · '+species[e.i][0]);
  if(d.seen.length===species.length&&!d.owned.includes(4))d.owned.push(4)
 }
 run.dirty=true
}
function newShoal(a){
 const i=[26,27,36,37,28][Math.floor(rnd(a.z?5:2))],cm=species[i][2];
 const n=10+Math.floor(rnd(31)),side=a.dir;
 const x=a.x+side*W*.34/a.zoom,y=cl(a.y-45/a.zoom,ceiling(a.z)+70,floorY-80);
 a.shoal={x,y,i,dir:-side,until:a.age+19,items:Array.from({length:n},(_,j)=>({
  x:x+Math.cos(j*2.4)*Math.sqrt(j)*12,y:y+Math.sin(j*2.4)*Math.sqrt(j)*7,
  i,cm,dir:-side,vx:-side*44,vy:0,p:j*2.4,spacing:Math.sqrt(j+1)
 }))};
 if(a.z===3||mode===2){
  const id=a.z===3?41:63;
  a.shoal.hunters=[-1,1].map(dir=>({i:id,visitor:true,cm:species[id][2],x:x+dir*W*.45/a.zoom,y:y+dir*85,dir:-dir,p:dir}))
 }
}
function wildlife(a,dt){
 const z=a.zoom,view=W/z,near=(e,pad=0)=>Math.abs((e.x-a.x)*z-a.look)<W*.5+pad&&Math.abs(e.y-a.y)*z<H*.4+pad;
 const b=region(a);
 if(a.dirty&&a.age>=(a.flushAt||0)){save();a.dirty=false;a.flushAt=a.age+4}
 if(a.age>=a.eventAt){
  a.eventAt=a.age+16+rnd(10);
  const options=[[58],[58],[49],[59],[59],[49,60]][b],i=options[Math.floor(rnd(options.length))];
  if(!a.fish.some(f=>f.i===i)){
   spawn(i,a.x+a.dir*view*.4,a.y-32/z);
   const f=a.fish.at(-1);f.event=true;f.dir=-a.dir;
   tip('✦ '+species[i][0]+' 출현')
  }
 }
 if(!a.pod&&a.age>=a.podAt){
  const i=[53,54,55,46,59,60][a.visits++%6],dir=-a.dir;
  a.pod={i,cm:species[i][2],visitor:true,x:a.x-dir*view*.85,y:a.y-H*.16/z,dir,born:a.age};
 }
 const m=a.pod;
 if(m){
  m.x+=m.dir*view*.112*dt;
  m.y+=(a.y-H*.16/z-m.y)*dt*.35;
  m.close=cl(1-Math.abs((m.x-a.x)*z-a.look)/W,0,1);
  if(near(m)){
   discover(m);
   if(m.i===53){m.calf??={i:23,cm:330,visitor:true};discover(m.calf)}
   const force=1-Math.min(1,Math.abs(m.y-a.y)*z/(H*.6));
   a.x+=dt*m.dir*force*16/z
  }
  if(a.age-m.born>22||Math.abs(m.x-a.x)>view*1.65){a.pod=null;a.podAt=a.age+12+rnd(11)}
 }
 if(openGrowth(a)&&a.defeated.has(5)&&!a.fish.some(e=>king(e.i))){
  const id=!a.defeated.has(6)?56:61;
  spawn(id,a.x+view*.7,a.y);
  const boss=a.fish.at(-1);
  if(id===61&&a.defeated.has(7)){
   boss.cm=Math.max(boss.cm,Math.floor(a.r*a.unit*.95));boss.r=boss.cm/a.unit
  }
  tip('왕관 출현 · '+species[id][0])
 }
 for(const f of a.fish){
  if(near(f))discover(f);
  if(f.i===57&&a.age>=(f.cleanAt||0)){
   f.cleanAt=a.age+1;f.host=a.fish.find(h=>h.r>f.r*3&&Math.abs(h.x-f.x)<220&&!king(h.i))
  }
 }
 if(!a.shoal&&a.age>=a.schoolAt)newShoal(a);
 const s=a.shoal;if(!s)return;
 if(!s.items.length||a.age>s.until||Math.abs(s.x-a.x)>view){
  a.shoal=null;a.schoolAt=a.age+3;return
 }
 s.x+=s.dir*46*dt;s.y=cl(s.y+dt*26*Math.sin(a.age*.9),ceiling(a.z)+75,floorY-65);
 const sharks=a.fish.filter(f=>[6,9,14,19,20,25,38,39,45].includes(f.i)&&Math.abs(f.x-s.x)<380&&Math.abs(f.y-s.y)<240);
 for(const f of sharks)if(!(a.age<f.full))f.follow=s;
 for(const h of s.hunters||[]){
  const u=a.age*1.5+h.p*1.57;
  h.vx=(s.x+Math.sin(u)*128-h.x)*2;h.vy=(s.y+Math.cos(u)*55-h.y)*2;
  h.x+=h.vx*dt;h.y+=h.vy*dt;h.dir=h.vx>0?1:-1;swim(h,dt);if(near(h))discover(h);
  sharks.push(h)
 }
 const threats=[...sharks];
 if(m)threats.push(m);
 if(mode!==2)threats.push(a);
 const ball=s.i===27&&sharks.length>0;
 for(let j=s.items.length-1;j>=0;j--){
  const f=s.items[j],angle=f.p+a.age*(ball?2:.18),radius=f.spacing*(ball?6:14);
  const tx=s.x+Math.cos(angle)*radius,ty=s.y+Math.sin(angle)*radius*(ball?1:.52);
  let vx=46*s.dir+(tx-f.x)*2,vy=(ty-f.y)*2,dead=false;
  for(const h of threats){
   const dx=f.x-h.x,dy=f.y-h.y,dist=Math.max(1,Math.hypot(dx,dy));
   const limit=h===m?view*.32:king(h.i)?155:96;
   if(dist>limit)continue;
   if(!f.hidden&&h!==a&&h!==m&&dist<21&&!(h.full>a.age)){
    h.full=a.age+1.4;h.biteAt=t;dead=true;break
   }
   const force=(limit-dist)/limit*185/dist;
   const scatter=force*(j%2?.48:-.48);
   vx+=dx*force-dy*scatter;vy+=dy*force+dx*scatter
  }
  if(dead){s.items.splice(j,1);continue}
  for(let k=0;k<s.items.length;k++){
   const other=s.items[k],dx=f.x-other.x,dy=f.y-other.y;
   if(Math.abs(dx)>13||Math.abs(dy)>9)continue;
   vx+=dx*3;vy+=dy*4
  }
  f.vx+=(vx-f.vx)*dt*5;f.vy+=(vy-f.vy)*dt*5;
  f.x+=dt*f.vx;f.y=cl(f.y+dt*f.vy,ceiling(a.z)+14,floorY-12);f.dir=f.vx>0?1:-1;swim(f,dt);
  if(near(f))discover(f);
  if(!a.z&&f.y>floorY-145&&Math.abs(f.x-Math.round(f.x/440)*440)<74&&sharks.length){
   f.vy+=(floorY-40-f.y)*dt*4;f.hidden=true
  }else f.hidden=false;
  f.r=f.cm/a.unit;
  if(mode!==2&&f.r<a.r*.9&&Math.hypot(f.x-a.x-a.dir*a.r*.74,f.y-a.y)<a.r*.48+f.r){
   s.items.splice(j,1);eat(f,true)
  }
 }
}
function shallows(a,X,Y,z){
 const surface=Y(ceiling(a.z));
 if(!a.z){
  const y=Y(245);
  if(y>-65&&y<H+65)for(let j=0;j<19;j++){
   const x=((j*97+t*104-a.scroll)%(W+80)+W+80)%(W+80)-40;
   const h=y+43*Math.sin(j*9+t*.7);
   contour('M'+x+' '+h+' q12 -4 31 0 l-6 -3',null,'#a4ffee7a',1.2)
  }
 }
 if(surface>0&&(!a.z||a.z===3)){
  g.fillStyle=fade(0,surface,'#499ed8','#ffefc4');g.fillRect(0,0,W,surface);
  for(let j=0;j<W+30;j+=24){
   const y=surface+Math.sin(t*3+j*.08)*2;
   oval(j,y,16,2,'#eaffffba')
  }
  const u=(a.age%7)/2.6;
  if(u<1){
   const dx=W*u,dy=surface+19-60*Math.sin(u*pi),i=a.z===3?41:40;
   fish(i,dx,dy,i===41?38:19,1,-.64*Math.cos(u*pi));
   if(u<.2||u>.8)for(let k=0;k<9;k++)oval(dx-k*3,surface-14*Math.sin(k),1,2,'#dfffff')
  }
 }
 const bed=Y(floorY);
 if(bed<H+140&&bed>0)for(let j=-3;j<=3;j++){
  const xx=Math.round(a.x/230)*230+j*230;
  if(Math.abs(xx-shaft(xx))<shaftWidth)continue;
  const x=X(xx);
  for(let k=-4;k<=4;k++){
   const h=(52+23*Math.sin(k*5))*z,dx=Math.sin(t*1.4+k*.25+j)*16;
   path(k%2?'#12958bab':'#328e7888',[x+k*6,bed],[x+k*7-10,bed-h*.6,x+k*9+dx,bed-h],[x+k*7+9,bed-h*.5,x+k*6,bed])
  }
 }
}
// Screen-space artwork offsets only. Collision and attack distances stay in world space.
function backHeight(e,r){
 if(king(e.i))return r*(e.i===22 ? .53 : .86);
 if(!cetacean(e.i)&&e.i!==46)return r*.63;
 const fin=(e.i===16||e.i===59) ? .58 : e.i===46 ? .48 : .23;
 return r*(fin+.22*Math.abs(Math.sin(e.pitch||0)))
}
function foodMark(x,y,kind,small=false){
 const size=small?2.1:3.2;
 g.save();g.lineWidth=1.15;g.strokeStyle='#032332e6';g.beginPath();
 if(kind==='danger'){
  g.moveTo(x,y-size-1);g.lineTo(x+size+1,y+size);g.lineTo(x-size-1,y+size);g.closePath();
  g.fillStyle='#ff695f'
 }else{
  g.arc(x,y,size,0,TAU);g.fillStyle=kind==='food'?'#52ffc0':'#11364d';
  if(kind==='neutral')g.strokeStyle='#91d9ff'
 }
 g.fill();g.stroke();g.restore()
}
function drawWild(a,X,Y,z){
 shallows(a,X,Y,z);
 const m=a.pod;
 if(m){
  const x=X(m.x),y=Y(m.y)+12*Math.sin(a.age),r=Math.min(W*.51,H*.98);
  g.save();g.globalAlpha=.23;
  oval(x+m.dir*r*.27,y+H*.14,r*.9,r*.19,'#001527');
  g.globalAlpha=.2+.61*m.close;
  fish(m.i,x,y,r,m.dir,.04*Math.cos(a.age));
  if(m.i===53)fish(23,x-m.dir*r*.5,y+r*.32,r*.31,m.dir,.08*Math.sin(t));
  for(let j=0;j<18;j++){
   const u=(j/18+t*.38)%1;
   ring(x-m.dir*r*(.71+.3*u),y+r*(.1*Math.sin(j)-u*.38),1+u*3,'#c4ffffaa')
  }
  if(m.close>.65)text(species[m.i][0]+' · '+lengthLabel(m.cm)+' · 통과 가능',cl(x,112,W-168),cl(y+r*.4,96,H-42),12,'#ceffff');
  g.restore()
 }
 const s=a.shoal;
 if(s){
  for(const f of s.items){
   const x=X(f.x),y=Y(f.y);
   if(x>-24&&x<W+24&&y>30&&y<H+20){
    const r=cl(f.cm*z/a.unit*1.32,2,19);
    fish(f.i,x,y,r,f.dir,0,0,false,f.p,0,f);
    if(mode!==2&&r>=4&&y-r*.6>57)foodMark(x,y-r*.6-4,f.cm/a.unit<a.r*.9?'food':'neutral',true)
   }
  }
  for(const h of s.hunters||[]){
   const jump=Math.max(0,Math.sin(t*1.4+h.p)-.75)*H*.65;
   fish(h.i,X(h.x),Y(h.y)-jump,Math.min(68,W*.115),h.dir,cl(h.vy/200,-.55,.55),0,false,h.p,biteFrame(h.biteAt),h)
  }
 }
}

function growth(a){return Math.sqrt(cl((a.r*a.unit-11)/989,0,1))}
function drive(a,dt,held){
 const mass=growth(a);
 if(a.st>.36)a.tired=false;
 const fast=held&&!a.tired;
 const duration=1/.37+(5-1/.37)*mass;
 const recovery=(.26+.035*d.up[1]+(a.form===1?.14:0))*(a.perk==='rest'?1.2:1)*(1+.3*mass);
 a.st=cl(a.st+dt*(fast?-1/duration:recovery),0,1);
 if(a.st<1e-8){a.st=0;a.tired=true}
 if(fast)a.grab=0;
 const cruise=229.25-(a.r-11)*.08;
 const burst=(229.25*2.15+230*mass)*(a.perk==='dash'?1.1:1);
 const speed=(a.grab>a.age?.35:1)*(fast?burst:cruise*(a.tired?.68:1))*(a.form===1?1.25:1)*(a.stun?0:1);
 return {fast,speed}
}
function step(dt){
 const a=run;
 if(a.transition>0){
  const prev=a.transition;
  a.transition=Math.max(0,prev-dt);
  if(prev>.65&&a.transition<=.65){
   a.shark=null;
   const horizontal=!!a.cross;
   if(horizontal){a.sea+=a.cross;a.cross=0}
   else{a.z+=a.up?-1:1;a.sea=0}
   a.origin=a.x;
   if(a.z>(a.deepest||0)){changeLife(a,2);a.deepest=a.z}a.guard=4;a.stun=0;a.rings=[];
   if(!horizontal){a.vx=0;a.vy=a.up?-60:60;a.y=a.up?floorY-290:185}
   a.up=false;a.look=0;a.wake=[];a.boost=0;a.whirl=undefined;a.unlocked=false;a.light=0;
   populate();tip(zones[region(a)]+' · 4초 보호')
  }
  if(a.transition>.65)return
 }
 a.age+=dt;
 if(a.hp===1&&a.age>=a.beatAt){ping(79,.19);a.beatAt=a.age+1}
 wildlife(a,dt);ecology(a);
 for(const k of ['guard','timer','fever','light','tips','stun'])a[k]=Math.max(0,a[k]-dt);
 if(!a.timer&&!a.fever)a.chain=0;
 if(mode===1&&Math.floor(a.age)>Math.floor(a.age-dt))a.score+=5;
 if(mode<2&&a.form&&a.form!==d.last){d.last=a.form;save()}
 const {fast,speed}=drive(a,dt,dash!=null);
 const blend=1-Math.exp(-dt*(a.perk==='turn'?20:16)/(1+a.r*.012));
 a.vx+=((stick?.u||0)*speed-a.vx)*blend;a.vy+=((stick?.v||0)*speed-a.vy)*blend;
 if(Math.abs(a.vx)>6)a.dir=Math.sign(a.vx);
 swim(a,dt);
 const high=cl((720-a.y)/(720-ceiling(a.z)),0,1);
 const wide=cl((a.r-11)/140,0,1);
 const giant=cl((a.r*a.unit-130)/500,0,1);
 // Keep the zoom stable during ordinary turns and ease back near a large hunter.
 const alert=a.fish.some(f=>f.r>a.r*1.55&&f.i>=6&&
  (a.x-f.x)*f.dir>0&&Math.hypot(f.x-a.x,f.y-a.y)<f.r+220);
 const framing=(1-.18*(a.pod?.close||0))*(1.25+.05*(1-wide))*(1-.095*a.boost)*(alert?.94:1);
 // All swimmers share one camera scale. Length is independent of player size.
 const targetZoom=Math.min((H-54)*.34/a.r,framing*Math.min(W*(.107+.035*giant)/a.r,(H-54)*(.245+.05*giant)/a.r,
  (.94-.26*high)*(1.18+.18*Math.exp(-Math.max(0,a.r-11)/32))*(1+.42*giant)/(1+(a.r-11)*.011+wide*.28)));
 a.zoom+=(targetZoom-a.zoom)*(1-Math.exp(-dt*3));
 const X=u=>W*.5+(u-a.x)*a.zoom;
 const vortex=x=>550+1400*Math.round((x-550)/1400);
 const current=(x,y)=>{
  if(!a.z)return [58*cl(1-Math.abs(y-245)/62,0,1),0];
  const dx=x-vortex(x),dy=y-585,force=Math.max(0,1-Math.hypot(dx,dy)/215);
  return [48*cl((y/floorY-.63)/.12,0,1)-dy*force*1.35,dx*force*1.35]
 };
 const drift=current(a.x,a.y);
 // Accumulate camera travel so changing zoom never shifts the entire backdrop.
 const offset=shaft(a.x)-a.x;
 const guide=a.r>=threshold(a)&&stick?.v>.6&&Math.abs(stick.u)<.35&&Math.abs(offset)<shaftWidth
  ?cl((a.y-550)/240,0,1):0;
 const travel=dt*(a.vx+drift[0]*(1-guide)+offset*guide*1.8);
 a.x+=travel;a.scroll+=travel*a.zoom;
 const mouth=shaft(a.x),inside=Math.abs(a.x-mouth)<shaftWidth-a.r*.48;
 const open=a.r>=threshold(a);
 if(a.y>floorY-a.r&&!inside){a.x-=travel;a.scroll-=travel*a.zoom}
 const diving=open&&Math.abs(a.x-shaft(a.x))<shaftWidth-a.r*.48;
 a.y=cl(a.y+dt*(a.vy+drift[1]),ceiling(a.z)+30+a.r,diving?floorY+155:floorY-a.r);
 if(diving&&a.y>=floorY+150){
  a.transition=1.3;a.guard=5;return
 }
 if(expedition(a,dt))return;
 a.look+=(cl(a.vx/340,-1,1)*W*.14-a.look)*(1-Math.exp(-dt*4));
 const moving=fast&&!a.stun&&Math.hypot(a.vx,a.vy)>70;
 if(moving&&!a.boosting){
  a.surge=a.age;ping(210,.23);
 }
 a.boosting=moving;
 a.boost+=(Number(moving)-a.boost)*(1-Math.exp(-dt*13));
 if(moving&&(!a.wake.length||a.age-a.wake[0].at>.015)){
  a.wake.unshift({x:a.x,y:a.y,at:a.age});
 }
 while(a.wake.length&&a.age-a.wake.at(-1).at>.48)a.wake.pop();
 const cover=a.den||!a.z&&a.y>floorY-125&&Math.abs(a.x-Math.round(a.x/440)*440)<78&&Math.abs(Math.round(a.x/440)*440-shaft(a.x))>=shaftWidth+50;
 a.hidden=cover;
 // Only the two nearest coastal hunters commit, with a cooldown after a miss.
 const pack=!a.z&&!cover&&!a.fever&&a.guard<1?a.fish
  .filter(f=>(f.i===6||f.i===25)&&f.r>a.r*1.1&&(a.age<(f.until||0)||a.age>=(f.rest||0)))
  .sort((f,h)=>Math.hypot(f.x-a.x,f.y-a.y)-Math.hypot(h.x-a.x,h.y-a.y)).slice(0,2):[];
 const frameDt=dt;
 for(const e of [...a.fish]){
  const i=e.i,boss=king(i);
  // Accumulate simulation time only for distant, unengaged swimmers.
  const dt=frameDt+(e.deferred||0);
  const off=Math.abs((e.x-a.x)*a.zoom-a.look)-W*.5-e.r*a.zoom;
  if(!boss&&!e.event&&!(a.age<e.until||a.age<e.keep||a.age<e.bounce)&&
     off>90&&off<410&&Math.abs(e.x-a.x)>e.r+a.r+140&&dt<.09){
   e.deferred=dt;continue
  }
  e.deferred=0;
  const oldDir=e.dir;
  const pulse=Math.sin(a.age*2+e.p);
  const band=tier(e.r,a.r);
  e.rival=mode!==2&&!peaceful(i)&&!boss&&band===1&&!a.fever;
  e.active=!boss&&band===2&&(i===5||i===7)&&pulse>.62;
  e.can=boss?a.r>=e.r:peaceful(i)?e.r<=a.r:!e.active&&(band===0||a.fever&&e.r<=a.r*1.4);
  if(e.bounce>a.age){e.x+=e.vx*dt;e.vx*=Math.exp(-5*dt);continue}
  let dx=a.x-e.x,dy=a.y-e.y,dist=Math.hypot(dx,dy)*a.zoom;
  if(mode!==2&&!peaceful(i)&&!e.can&&dist<180)a.danger=true;
  const coastal=!a.z&&(i===6||i===25);
  if(cover&&coastal){e.until=0;e.rest=a.age+1.25}
  const hunting=!peaceful(i)&&!boss&&!cover&&!e.can&&!e.rival&&i>=6&&i!==8&&(coastal?pack.includes(e)&&dist<285:dist<(310+night(a)*55))&&a.guard<1&&a.y<floorY;
  if(hunting&&a.age>=(e.rest||0)){e.until=a.age+(coastal?2.15:2.25);e.rest=e.until+3.35}
  const chase=hunting&&a.age<e.until;
  if(chase)e.keep=a.age+3;
  const committed=dist<(e.r+a.r)*a.zoom*1.3;
  if(chase&&(!committed||a.age-e.until+(coastal?2.15:2.25)<dt))e.dir=Math.sign(dx)||1;
  else if(hunting&&!committed)e.dir=-Math.sign(dx)||1;
  else if(i===2&&dist<74&&e.can)e.dir=-Math.sign(dx)||1;
  const flow=current(e.x,e.y);
  if(cover&&coastal&&dist<190){e.dir=dx>0?-1:1;flow[0]+=e.dir*75}
  else if(!hunting&&e.school&&!committed&&(e.school.flee||!e.follow||e.can)){
   const school=e.school;
   if(Math.abs(school.x)>12)e.dir=Math.sign(school.x);
   flow[0]+=cl(school.x,-120,120);flow[1]+=cl(school.y,-95,95)
  }
  else if(!hunting&&e.follow){
   if(!committed&&(dist>90||!e.rival))e.dir=Math.sign(e.follow.x-e.x)||e.dir;
   flow[1]+=cl(e.follow.y-e.y,-54,54)
  }
  if(e.can&&!boss&&i!==4&&dist<95){
   e.dir=-Math.sign(dx)||1;flow[0]+=e.dir*22;flow[1]-=Math.sign(dy)*18
  }
  if(chase&&i===16){
   const partner=a.fish.find(f=>f!==e&&f.i===16&&Math.abs(f.x-e.x)<450);
   if(partner)flow[1]+=e.y<partner.y?-55:55
  }
  if(!cover&&!e.can&&!e.rival&&!a.guard){
   if(i===13&&dist<e.r*a.zoom*1.6&&pulse>.6&&!fast){
    if(!(a.grab>a.age))tip('촉수! 대시로 탈출');
    a.grab=a.age+.5
   }
   if(i===15&&dist<160&&pulse>0&&!fast){a.vx-=Math.sign(dx)*dt*560;a.vy-=Math.sign(dy)*dt*560}
  }
  if(i===57&&e.host){e.follow=e.host;flow[1]+=cl(e.host.y-e.y,-70,70)}
  if(boss)bossMove(e,a,dx,dy,dt);
  else if(i!==4){
   if((i===9||i===15)&&!hunting&&dist<230&&!e.can){flow[0]=0;e.dir=Math.sign(dx)||1}
   const lurking=((i===34||i===35)&&!chase)||(i===9||i===15)&&!hunting&&dist<230&&!e.can;
   const mass=cl(e.cm/200,0,1);
   const cruise=i===13?72+45*Math.sin(t*4.6+e.p):i===3?16:i===25?74:i===1&&pulse>.8?102:Math.min(85,20+i*4);
   const pursuit=i===34?295:(coastal?(i===25?188:177):i===16?166:158-16*mass)+(mode?Math.min(45,a.age*.36):0);
   if(i===34||i===35){
    e.y+=(floorY-72-e.y)*dt*(chase?0:1.3);
    if(!chase)e.x+=(Math.round(e.x/230)*230-e.x)*dt*1.6
   }
   const tx=flow[0]+(lurking?0:e.dir*(chase?pursuit:cruise));
   let ty=flow[1]+(chase?cl(dy*2,-138,138):Math.sin(a.age+e.p)*21);
   if(i===3&&!chase)ty-=36*Math.cos(t*3.4+e.p);
   // Steer around cover and past the player's flank without teleporting.
   if((e.r>85||a.den)&&!e.can){
    const gap=e.y-denY(a.z);
    ty+=(gap<0?-1:1)*210*cl(1-Math.abs(e.x-den(e.x))/210,0,1)*cl(1-Math.abs(gap)/105,0,1)
   }
   if(e.can&&Math.abs(dx)<a.r+e.r&&Math.abs(dy)<a.r*.55+e.r*.7&&dx*a.dir>0)
    ty+=(dy>0?-1:1)*92;
   const blend=1-Math.exp(-dt/(.085+.29*mass));
   e.vx=(e.vx??oldDir*cruise)*(1-blend)+tx*blend;
   e.vy=(e.vy||0)*(1-blend)+ty*blend;
   e.dir=Math.abs(e.vx)>5?Math.sign(e.vx):oldDir;
   e.x+=e.vx*dt;
   e.y=cl(e.y+dt*e.vy,ceiling(a.z)+40,floorY-55)
  }
  if(boss){
   const speed=e.i===56?780:e.i===22||e.i===61?0:530;
   e.vx=e.phase==='rush'?e.cx*speed:dx*.4;e.vy=e.phase==='rush'?e.cy*speed:dy*.4
  }
  swim(e,dt);
  if(!boss&&!(a.age<e.keep)&&Math.abs(X(e.x)-W/2-a.look)>W/2+e.r*a.zoom+440){
   a.fish.splice(a.fish.indexOf(e),1);if(!e.event)spawn();continue
  }
  dx=a.x-e.x;dy=a.y-e.y;dist=Math.hypot(dx,dy)*a.zoom;
  if(mode===2||(peaceful(i)&&!e.can)||cover&&(!e.can||boss))continue;
  if(e.active&&i===7&&a.perk!=='shock'&&dist<64*a.zoom&&!a.guard){
   a.stun=.32;hurt(e,'감전');if(state!=='play')return
  }
  // Use the same point for attraction and bite detection. Never tow prey behind the tail.
  const lipX=(a.yaw??a.dir)*a.r*.74,lipY=Math.sin(a.pitch||0)*a.r*.74;
  let mouthX=dx+lipX,mouthY=dy+lipY;
  if(e.can&&!boss&&e.r<16&&dx*a.dir<=a.r*.12&&
     Math.hypot(mouthX,mouthY)*a.zoom<(40+d.up[2]*18)*(a.perk==='pull'?1.3:1)){
   const pull=1-Math.exp(-12*dt);
   e.x+=mouthX*pull;e.y+=mouthY*pull;
   dx=a.x-e.x;dy=a.y-e.y;
   mouthX=dx+lipX;mouthY=dy+lipY
  }
  const bite=dx*a.dir<a.r*.12&&Math.hypot(mouthX,mouthY*1.24)<a.r*.53+e.r*.87;
  if(boss){
   if(e.phase==='weak'&&e.can){
    if((dx+e.dir*e.r*.55)*a.dir<=0&&Math.hypot(mouthX+e.dir*e.r*.55,mouthY)<a.r*.52+e.r*.47){
     a.fish.splice(a.fish.indexOf(e),1);eat(e);return
    }
   }else if(e.phase==='rush'&&bossHit(e,a,dx,dy)){
    if(a.guard<=0){e.biteAt=t;a.guard=3;changeLife(a,-1);a.cause=species[i][0]+' '+(attacks[i]||'돌진');tip(a.cause);if(!a.hp){finish(false);return}}
   }
   continue
  }
  if(e.can&&!bite)continue;
  if(!e.can&&!e.rival&&!e.active){
   if(dx*e.dir<0||Math.hypot(dx-e.dir*e.r*.74,dy*1.25)>a.r*.84+e.r*(i===14?.7:.38))continue
  }
  // Tighter vertical contact for the slender profiles.
  const contact=(a.r+e.r)*a.zoom*(i===14&&!e.can&&!e.rival?1.18:1);
  if(!e.can&&Math.hypot(dx,dy/.61)*a.zoom>contact*.84)continue;
  if(e.rival&&(cover||!duelContact(a,e,dx,dy))){
   if(state!=='play')return;
   continue
  }
  if(e.can||e.rival){
   a.fish.splice(a.fish.indexOf(e),1);eat(e);
   if(boss||state!=='play')return
  }else if(!cover||e.active){hurt(e,e.active?'복어 가시':'충돌');if(state!=='play')return}
 }
 for(const p of a.rings)p.life-=dt*2.6;
 a.rings=a.rings.filter(p=>p.life>0)
}
function ring(x,y,r,c,w=1,n=1){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,-pi/2,TAU*n-pi/2);g.stroke()
}
function trail(e,x,y,r){
 if(r<19||e.i===4)return;
 const size=Math.min(1,r/100),n=2+Math.floor(size*8);
 const tail=x-e.dir*r*.68;
 g.save();g.globalAlpha=.24+.2*size;
 for(let j=0;j<n;j++){
  const k=(t*.83+j/n+e.p)%1;
  ring(tail-e.dir*k*(28+r*.55),y+Math.sin(e.p+j*17+t*3)*r*.15-k*k*24,
       .7+size*2.6*k,'#cafaff',1)
 }
 g.strokeStyle='#acf6ff77';g.lineWidth=1+size;
 for(const sign of [-1,1]){
  g.beginPath();g.moveTo(tail,y+sign*r*.09);
  g.quadraticCurveTo(tail-e.dir*r*.35,y+sign*r*.26,tail-e.dir*r*.68,y+sign*r*.24+Math.sin(t*5+e.p)*4);
  g.stroke()
 }
 g.restore()
}
function drawWake(a,X,Y,r){
 const b=a.boost;
 if(b<.015&&!a.wake.length)return;
 g.save();g.lineCap='round';
 const hue=a.fever?'#ffd341':'#50faff';
 const age=a.age-a.surge,mass=growth(a);
 if(mass>.45&&age<.5){
  g.globalAlpha=(1-age*2)*mass*.65;
  ring(W/2-a.look,Y(a.y),r+age*340,'#cbffff',4*mass)
 }
 if(age<.34){
  g.globalAlpha=1-age/.34;
  ring((W/2-a.look),Y(a.y),r+age*210,hue,3)
 }
 // Trail samples stay in world space even during a sharp turn.
 for(let i=1;i<a.wake.length;i++){
  const p=a.wake[i],q=a.wake[i-1],x=X(p.x),y=Y(p.y);
  const f=1-(a.age-p.at)/.48;
  g.globalAlpha=f*.4;g.lineWidth=(r+10+mass*8)*f;g.strokeStyle=hue;
  g.beginPath();g.moveTo(x,y);g.lineTo(X(q.x),Y(q.y));g.stroke();
  g.globalAlpha=f*.86;g.lineWidth=3*f;g.strokeStyle='#eeffff';g.stroke();
  const k=p.at*115;
  if(!window.hanpanReduced||i%2)ring(x+Math.sin(k)*(r+13),y+Math.cos(k)*(r+13)-(1-f)*18,1.4+2*Math.sin(k*2)**2,'#bdffff',1.3)
 }
 g.translate((W/2-a.look),Y(a.y));g.rotate(Math.atan2(a.vy,a.vx));
 g.globalAlpha=b;glow(0,0,r+20,hue);
 for(let i=0;i<14;i++){
  const phase=(a.age*3+i*.382)%1;
  const x=-r-phase*(112+r),y=(i%2?1:-1)*(r*.58+5+(i%7)*3);
  g.globalAlpha=b*(1-phase);
  path(i%3?'#ffffff':hue,[x,y-1.6],[x-24-i,y],[x,y+1.6])
 }
 g.restore()
}
function play(){
 const a=run,z=a.zoom,X=u=>W*.5-a.look+(u-a.x)*z;
 const top=ceiling(a.z);
 const py=cl(102+(a.y-top-30)*z,Math.min(H*.54,78+a.r*z),H*.54),Y=v=>py+(v-a.y)*z;
 const bottom=Y(floorY);
 ocean(a.z===3?[1,0,3][a.sea]:a.z,a.scroll,bottom,(a.y-top)*.63);
 const depth=cl((a.y-top)/(floorY-top),0,1);
 g.save();g.globalAlpha=depth*(a.z===2?.38:.24);
 g.fillStyle=fade(0,H,'#00608344','#000e32');g.fillRect(0,0,W,H);g.restore();
 // Project a deeper moving silhouette, leaving the actual hunt target at world scale.
 for(const whale of a.fish){
  if(whale.i<21||whale.i>23)continue;
  const x=X(whale.x),y=Y(whale.y),r=whale.r*z;
  if(x < -W||x>W*2||y < -H||y>H*2)continue;
  const shadow=whale.i===22?Math.max(W*.82,r*1.5):r*1.6;
  g.save();g.translate(x,y+H*.18);g.scale(whale.dir*shadow,shadow);
  g.globalAlpha=.26;
  path('#001430',[-.61,0],[-.2,-.35,.68,-.28,.7,-.04],[.74,.25,.32,.35,-.61,0]);
  const wave=.055*Math.sin(t*2+whale.p);
  path('#001430',[-.58,0],[-.95,-.21+wave],[-.8,wave],[-.95,.21+wave]);g.restore()
 }
 // Distant shoals and suspended particles give vertical travel a fixed depth reference.
 for(let j=0;j<21;j++){
  const u=((j*259-a.scroll*.24+t*12)%(W+140)+W+140)%(W+140)-70;
  const v=125+j*87-(a.y-top)*.52;
  if(v<55||v>Math.min(bottom-42,H))continue;
  for(let k=0;k<5;k++){
   const x=u-k*13,y=v+Math.sin(j+k*2+t)*6;
   oval(x,y,5,2,'#00385c42');path('#00385c42',[x-4,y],[x-8,y-3],[x-8,y+3])
  }
 }
 if(Y(top)>0){
  g.fillStyle=a.z?fade(0,Y(top),'#041429','#33729b'):fade(0,Y(top),'#044e78','#90ffff');g.fillRect(0,0,W,Y(top));
  for(let j=0;j<W+30;j+=24)oval(j,Y(top)+2*Math.sin(j+t),17,3,'#d7ffffbb')
 }
 if(bottom<H+150){
  const goal=threshold(a),ready=a.r>=goal;
  const light=ready?1:.36*cl((a.r-goal*.62)/(goal*.38),0,1);
  const span=Math.ceil(W/(spacing*z))+1;
  for(let j=-span;j<=span;j++){
   const cx=shaft(a.x)+j*spacing,x=X(cx),w=shaftWidth*z;
   const left=x+w,right=X(cx+spacing)-w;
   if(a.z<3&&x+w>=0&&x-w<W){
    g.fillStyle=fade(bottom-60,bottom+160,'#01072200','#021028','#010413');
    g.fillRect(x-w-8,bottom-60,2*w+16,H+160);
    if(light>0){
     g.save();g.globalAlpha=light;
     glow(x,bottom+35,w*1.4,'#28ffe3');
     for(let n=0;n<32;n++){
      const u=x+Math.sin(n*41)*w*.81,v=bottom+140-(t*48+n*111)%190;
      oval(u,v,2,3,'#b3fffb')
     }
     g.restore()
    }
    for(let k=0;k<3;k++)text(ready?'▼':'×',x,bottom+35+k*28+5*Math.sin(t*3),19,ready?'#ddffff':'#63758b');
    text(ready?'↓ '+zones[a.z+1]:goal+'cm 필요',x,bottom+12,14,ready?'#77ffde':'#ffcd94')
   }
   const l=a.z===3?x:left,r=a.z===3?X(cx+spacing):right;
   if(l>W||r<0)continue;
   path(fade(bottom,bottom+125,'#1c6876','#0a2041','#030f27'),[l,bottom],[r,bottom],[r+12,bottom+35],[r-5,bottom+78],[r+20,H+300],[l-20,H+300],[l+8,bottom+64],[l-11,bottom+31]);
   for(let n=0;n<24;n++){
    const u=l+(n+.5)*(r-l)/24;
    oval(u,bottom+7,32*z,12+6*Math.sin(n*8),'#154762');
    oval(u,bottom,29*z,6+3*Math.cos(n),'#32858a')
   }
  }
  if(!a.z)for(let k=Math.round(a.x/440)-4;k<=Math.round(a.x/440)+4;k++){
   if(Math.abs(k*440-shaft(k*440))<shaftWidth+50)continue;
   const x=X(k*440);
   for(let j=-6;j<=6;j++)oval(x+j*11*z,bottom-50*z,10*z,70*z,'#19ba9299',.22*Math.sin(j+t));
   text('은신',x,bottom-87*z,11)
  }
 }
 if(a.z){
  if(a.z===1){
   const x=X(Math.round(a.x/1000)*1000);
   g.save();g.translate(x,bottom-10);g.scale(z,z);g.rotate(-.24);
   path('#123456',[-150,-70],[150,-70],[92,20],[-105,20]);
   g.fillStyle='#19374b';g.fillRect(-13,-208,9,161);
   path('#54949788',[-9,-202],[119,-98],[-9,-119]);
   for(let j=-3;j<=3;j++)oval(j*30,-42,8,8,'#d6a453');g.restore()
  }
  for(let j=0;j<6;j++){
   const cx=(j*W/5+t*82)%(W+80)-40,cy=Y(785);
   g.save();g.strokeStyle='#88f6ff88';g.lineWidth=3.5;g.lineCap='round';g.beginPath();
   g.moveTo(cx-12,cy-10);g.quadraticCurveTo(cx+8,cy,cx-12,cy+10);g.stroke();
   g.strokeStyle='#d4ffffaa';g.lineWidth=2;g.beginPath();
   g.moveTo(cx-2,cy-7);g.quadraticCurveTo(cx+14,cy,cx-2,cy+7);g.stroke();g.restore()
  }
  for(let cx=550+1400*Math.floor((a.x+(a.look-W/2)/z-765)/1400);X(cx)<W+215*z;cx+=1400){
   for(let j=0;j<40;j++){
    const u=t*2+j*.35,rad=j*5*z;
    oval(X(cx)+Math.cos(u)*rad,Y(585)+Math.sin(u)*rad,5*z,2*z,'#83fcffae',u)
   }
  }
 }
 adventureArt(a,X,Y,z);drawWild(a,X,Y,z);
 const ruler=a.fish.find(f=>king(f.i));
 if(ruler&&!ruler.announced&&Math.abs(X(ruler.x)-W/2)<W*1.4){
  const x=cl(X(ruler.x),W*.14,W*.86);
  oval(x,H*.36,W*.21,H*.084,'#03102755',.09);
  path('#03102755',[x-W*.19,H*.36],[x-W*.27,H*.29],[x-W*.27,H*.43])
 }
 if(ruler&&['aim','rush'].includes(ruler.phase))dangerArt(ruler,a,X,Y,z);
 const ordered=ruler?[...a.fish.filter(f=>f!==ruler),ruler]:a.fish;
 const dashEl=ui.querySelector('.dash'),dashPad=dashEl?dashEl.offsetHeight+40:110;
 const sonarBox={x:W-146,y:48,w:146,h:74};
 const labelBoxes=[sonarBox];
 const overlaps=(b1,b2)=>b1.x<b2.x+b2.w&&b1.x+b1.w>b2.x&&b1.y<b2.y+b2.h&&b1.y+b1.h>b2.y;
 function pillLabel(str,cx,cy,size,fg,bg='#021830c9',stroke=''){
  g.save();g.font='700 '+size+'px system-ui';
  const tw=g.measureText(str).width,bw=tw+12,bh=size+7;
  let bx=cl(cx-bw/2,4,W-bw-4),by=cl(cy-bh/2,53,H-bh-22);
  if(by<sonarBox.y+sonarBox.h&&bx+bw>sonarBox.x&&bx+bw-sonarBox.x<36)bx=sonarBox.x-bw-4;
  let box={x:bx,y:by,w:bw,h:bh};
  if(labelBoxes.some(b=>overlaps(box,b))){
   box={x:bx,y:by+bh+4,w:bw,h:bh};
   if(box.y+bh>H-22||labelBoxes.some(b=>overlaps(box,b))){g.restore();return false;}
  }
  labelBoxes.push(box);
  rrect(box.x,box.y,box.w,box.h,bh/2);g.fillStyle=bg;g.fill();
  if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke();}
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(str,box.x+bw/2,box.y+bh/2+.5);
  g.restore();return true;
 }
 const labels=[];
 for(const e of ordered){
  const x=X(e.x),r=Math.max(3,e.r*z);
  const sy=Y(e.y),back=backHeight(e,r);
  if(x<-r||x>W+r||sy<50-r||sy>H+r){
   if(mode===2||peaceful(e.i))continue;
   let u=cl(x,42,W-42),v=cl(sy,68,H-28);
   if(u>W-152&&v<128)v=134;
   if(u>W-dashPad-40&&v>H-dashPad-16)v=Math.max(134,H-dashPad-22);
   if(king(e.i)){
    const s=(sy<50?'↑ ':sy>H?'↓ ':x<0?'◀ ':'▶ ')+'왕관';
    pillLabel(s,u,v,12,'#fff3a1','#3d2209dc','#ffb347aa');
   }else if(!e.can&&Math.hypot(x-(W/2-a.look),sy-py)<240&&e.dir===Math.sign((W/2-a.look)-x)){
    pillLabel('!',u,v,14,'#ffd8d8','#7e1622dd','#ff6b6baa');
   }
   continue
  }
  if(king(e.i)){
   if(e.phase==='aim'){
    labels.push({p:0,s:e.i===22?'파동 · 대시로 통과':(attacks[e.i]||'돌진')+(e.second?' ②':' 예고'),x:cl(x,70,W-70),y:cl(sy+(cetacean(e.i)?r*.39:r)+16,94,H-42),sz:12,fg:'#ffd089',bg:'#4a1e0ed8',st:'#ff914d88'});
   }
   if(e.phase==='weak'&&e.can)labels.push({p:0,s:'빛나는 약점 공격!',x:cl(x,78,W-78),y:cl(sy+(cetacean(e.i)?r*.39:r)+19,94,H-39),sz:12,fg:'#9cffdd',bg:'#0b3c37dc',st:'#58ffc799'});
  }
  if(mode!==2&&!a.z&&!a.hidden&&!e.can&&e.until>a.age)text('!',x,sy+r+16,17,'#ff7654');
  const color=mode===2||peaceful(e.i)&&!e.can?'#a0eaff':king(e.i)&&e.phase!=='weak'?'#ff8060':e.rival?'#ffdb39':e.can?'#80ffc0':'#ff5869';
  if(e.i===15)glow(x+e.dir*r*.7,sy-r,30,'#ffed83');
  if(mode!==2&&e.rival)text(e.hit?'◆':e.dir>0?'▶':'◀',x-e.dir*(r+9),sy+4,11,color);
  if(mode!==2&&e.i===13&&!e.can&&!e.rival&&Math.sin(a.age*2+e.p)>.6){
   ring(x,sy,r*1.6,'#ff8795aa',2);
   for(let j=-1;j<=1;j++){
    const angle=Math.atan2(py-sy,(W/2-a.look)-x)+j*.32;
    g.strokeStyle='#ff87ac';g.lineWidth=3;g.beginPath();g.moveTo(x,sy);
    g.quadraticCurveTo(x+r*Math.cos(angle+.36),sy+r*Math.sin(angle+.36),x+1.6*r*Math.cos(angle),sy+1.6*r*Math.sin(angle));g.stroke()
   }
  }
  if(e.i===8)glow(x,sy,66,'#55ffe999');
  if(mode!==2&&!peaceful(e.i)&&(king(e.i)||e.rival)){
   const pulse=.55+.35*Math.sin(t*5);
   glow(x,sy,r+14+pulse*6,e.rival?'#ffd84d':'#ff784f');
  }else if(mode!==2&&!peaceful(e.i)&&!e.can){
   const pulse=.45+.3*Math.sin(t*6+e.p);
   g.save();g.globalAlpha=pulse;glow(x,sy,r+11,'#ff4d63');g.restore();
  }
  if(e.active&&e.i===7)ring(x,sy,64*z,'#ffff75',3);
  trail(e,x,sy,r);
  if(nocturnal.includes(e.i)||rareFish.includes(e.i))glow(x,sy,r*1.6,rareFish.includes(e.i)?'#ffd35a':'#38ffe9');
  g.save();
  if((e.i===35||e.i===34)&&e.y>floorY-105&&!e.can&&!(a.age<e.until))g.globalAlpha=.41;
  fish(e.i,x,sy,r,e.dir,cl((e.vy||0)/450,-.28,.28),0,e.active,e.p,biteFrame(e.biteAt),e);g.restore();

  if(mode===2){
   const dist=Math.hypot(x-X(a.x),sy-py);
   if(dist<W*.3)labels.push({p:1,d:dist,s:species[e.i][0]+' · '+lengthLabel(e.cm),x,y:sy-back-12,sz:12,fg:'#bffff5',bg:'#062c41dd',st:'#88eccc99'});
   continue
  }
  const neutral=peaceful(e.i)&&!e.can;
  const marked=!king(e.i)&&!e.rival;
  const below=marked&&sy-back<75&&sy+back+30<H-22;
  const side=below?1:-1;
  if(marked)foodMark(x,sy+side*(back+5),e.can?'food':neutral?'neutral':'danger',r<10);
  if((!e.can||king(e.i)||e.i>=18)&&(!ruler||e===ruler||Math.hypot(x-X(ruler.x),sy-Y(ruler.y))>ruler.r*z+r+36)){
   const lbl=king(e.i)?'왕관 '+species[e.i][0]+' '+lengthLabel(e.cm):e.rival?'대결':e.active?(e.i===7?'방전':'가시'):(e.i>=18?species[e.i][0]+' ':'')+lengthLabel(e.cm);
   const pr=king(e.i)?0:e.rival?1:!e.can?2:3;
   const dist=Math.hypot(x-(W/2-a.look),sy-py);
   const beside=e.i===22&&r>145&&Math.abs(e.yaw??e.dir)>.9;
   const lx=beside?x-e.dir*r*.33:x;
   labels.push({p:pr,d:dist,s:lbl,x:lx,y:beside?sy-r*.27-12:sy+side*(back+(marked?19:12)),sz:11,
    fg:king(e.i)?'#ffe99a':e.rival?'#ffe87e':neutral?'#c9ecff':e.can?'#c7ffe6':'#ffd2d7',
    bg:king(e.i)||e.rival?'#3d1e0ad8':neutral?'#08283cda':e.can?'#062e27d9':'#3b1019d8',
    st:king(e.i)||e.rival?'#ffc95488':neutral?'#91d9ff77':e.can?'#52ffc080':'#ff756588'});
  }
 }
 labels.sort((u,v)=>u.p-v.p||(u.d||0)-(v.d||0));
 for(let i=0;i<labels.length&&i<(mode===2?2:7);i++){
  const lb=labels[i];pillLabel(lb.s,lb.x,lb.y,lb.sz,lb.fg,lb.bg,lb.st);
 }
 for(const p of a.rings)ring(X(p.x),Y(p.y),4+(1-p.life)*48,'#c3ffffaa',2*p.life);
 if(a.popups)for(let i=a.popups.length-1;i>=0;i--){
  const q=a.popups[i];q.y-=0.7;q.life-=0.022;
  if(q.life<=0){a.popups.splice(i,1);continue}
  g.save();g.globalAlpha=Math.min(1,q.life*1.4);
  text(q.txt,X(q.x),Y(q.y),13,q.col);g.restore();
 }
 const r=a.r*z;
 if(a.age-a.splash<.55){
  const life=(a.age-a.splash)/.55;
  g.save();g.globalAlpha=1-life;
  for(let j=0;j<20;j++){
   const u=j*2.4,R=r+life*(32+j*3);
   oval(X(a.x)+Math.cos(u)*R,py+Math.sin(u)*R,4,1.8,j%2?'#ffe477':'#adffff',u)
  }
  ring(X(a.x),py,r+life*84,'#98fffe',3);g.restore()
 }
 drawWake(a,X,Y,r);
 // Fit the marker to the body and follow its pitch.
 const pitch=(a.pitch||0)*(a.yaw??a.dir);
 const rimY=r*.59+4;
 g.beginPath();g.ellipse(W/2-a.look,py,r*.87+4,rimY,pitch,0,TAU);
 g.strokeStyle=a.guard?'#a4fbff':'#ffe170';g.lineWidth=2;g.stroke();
 if(a.fever||a.guard||a.light)glow((W/2-a.look),py,r+36,a.fever?'#ffce29': '#65fdff');
 const bubbles=6+Math.floor(Math.min(12,r/8));
 for(let j=0;j<bubbles;j++){const k=(t*1.3+j/bubbles)%1;ring((W/2-a.look)-a.dir*(r+60*k),py-k*k*38+5*Math.sin(j),1+3*k,'#dfffff99')}
 fish(d.avatar,(W/2-a.look),py,r,a.dir,cl(a.vy/390,-.5,.5),a.form,false,0,biteFrame(a.biteAt),a);
 if(mode!==2)healthFX(a,X(a.x),py,r,rimY);
 if(a.hidden)pillLabel('은신 중',W/2-a.look,py-rimY-43,11,'#fff2a2','#0e3336cc','#71ffd477');
 else if(mode===2)text('▼',(W/2-a.look),py-rimY-7,11,'#ffdf4a');
 if(a.z===2){
  const l=g.createRadialGradient((W/2-a.look),py,50,(W/2-a.look),py,a.light?W*.85:W*(a.perk==='light'?.5265:.39));
  l.addColorStop(0,'#00001800');l.addColorStop(1,'#00001884');g.fillStyle=l;g.fillRect(0,0,W,H)
 }
 if(ruler?.phase==='weak'&&ruler.can){
  const u=X(ruler.x-ruler.dir*ruler.r*.55),v=Y(ruler.y);
  glow(u,v,28,'#ffcc26');ring(u,v,12+3*Math.sin(t*8),'white',2);
  text('✦',u,v+5,15,'#fff496')
 }
 g.fillStyle='#001838bc';g.fillRect(0,0,W,50);
 const cm=a.r*a.unit+1e-7;
 // Anchor the size to the lower rim, even when nearby labels overlap.
 const labelY=cl(py+rimY+9,65,H-31);
 text(lengthLabel(cm),W/2-a.look,labelY,12,'#fff19c');
 const target=nextSize(a);
 const limit=areaLimit(a),full=cm>=limit;
 const goal=openGrowth(a)?Math.max(1000,Math.ceil((cm+1)/500)*500):cm>=target?limit:target;
 const progress=Math.min(1,cm/goal);
 const narrow=W<480;
 const barX=narrow?10:W*.065,barW=narrow?Math.min(132,W*.34):W*.21;
 g.save();g.textAlign='left';
 g.font='900 '+(narrow?11:13)+'px system-ui';g.lineWidth=3;g.strokeStyle='#002244bb';
 const zTxt=zones[region(a)]+' · '+lengthLabel(cm)+(full?' · 한도':' / '+lengthLabel(goal));
 g.strokeText(zTxt,barX,18,narrow?W*.48:W*.34);g.fillStyle='white';g.fillText(zTxt,barX,18,narrow?W*.48:W*.34);
 g.font='900 '+(narrow?10.5:12)+'px system-ui';
 const sTxt=mode===2?'자유 관찰 · 무적':mode>=3?(mode===3?'무한 성장':'거대 생물'):stages[stage(a)]+(a.form?' '+forms[a.form]:'');
 if(mode!==2)lifeRow(a,barX+36,40);
 if(!narrow||mode===2){
  g.fillStyle='#eaffff';g.fillText(sTxt,barX+(mode===2?0:80),44,W*.32-74)
 }
 g.restore();
 const cx=narrow?W*.56:W/2;
 text(mode===2?(night(a)>.5?'달빛 바다':'햇빛 바다'):a.score+'점  ×'+(a.fever?5:cl(a.chain,1,3)),cx,21,narrow?15:18,'#ffe589');
 text(mode===2?'기록 집계 제외':a.fever?'피버 '+Math.ceil(a.fever)+'초':!a.form?'민첩 '+a.diet[0]+' · 포식 '+a.diet[1]+' · 방어 '+a.diet[2]:a.defeated.has(5)?'자유 탐험':mode?Math.floor(a.age)+'초 생존':a.z===3?(cm<target?'대양 탐험':a.sea<2?'오른쪽으로 이동':'고래 사냥'):cm<target?'절벽 개방까지 '+Math.ceil(target-cm)+'cm':'절벽 개방',narrow?W*.56:W/2,45,narrow?10.5:12);
 for(const [bx,bw,n] of [[barX,barW,progress],[cx-barW/2,barW,a.fever?a.fever/6:a.chain/6]]){
  g.fillStyle='#001833';g.fillRect(bx,24,bw,5);g.fillStyle=bx===barX?'#4cffcb':'#ffbd42';g.fillRect(bx,24,bw*Math.min(1,n),5)
 }
 if(mode!==2)sonar(a);
 text('◉ '+a.earned,W-(narrow?78:112),29,narrow?13:15);
 if(mode===2){
  text('관찰한 생물 '+d.seen.length+' / '+species.length+'종',W/2,H-16,13,'#bcffff')
 }else if(a.z&&!a.sea&&a.y-ceiling(a.z)<450&&(a.z<3||stick?.v<-.55)){
  const d=shaft(a.x)-a.x;
  text((Math.abs(d)<shaftWidth?'↑':d>0?'↗':'↖')+' '+zones[a.z-1]+' 복귀',W/2,H-16,14,'#afffff')
  }else if(a.z===3){
  const meters=Math.ceil(Math.max(0,2600-(a.x-a.origin))/10);
  const route=openGrowth(a)?(ruler?species[ruler.i][0]+' · '+lengthLabel(ruler.cm)+' 이상에서 빛나는 약점 공략':'다음 왕관 대기'):a.sea===2&&a.defeated.has(5)?'대왕고래 격파 ✓':a.sea===2?'대왕고래 · 10m가 되면 빛나는 꼬리 사냥':
   '→ '+zones[region(a)+1]+'  '+(cm<target?lengthLabel(target)+'부터':meters+'m');
  text((a.sea&&mode!==4?'← '+zones[region(a)-1]+'    ':'')+route,W/2,H-16,14,'#aaffee')
 }else if(a.z<3){
  const dx=shaft(a.x)-a.x,aligned=Math.abs(dx)<shaftWidth-a.r*.48;
  const msg=(aligned?'↓':dx>0?'↘':'↙')+' '+(cm>=target?'열린 절벽':'절벽 '+target+'cm')+' · '+Math.round(Math.hypot(aligned?0:dx,Math.max(0,floorY-a.y))/10)+'m';
  text(aligned&&a.y>=floorY-60&&cm>=target?'↓ 계속 내려가세요':msg,W/2,H-16,14,cm>=target?'#78ffe8':'#ffdfa0')
 }
 if(a.age<a.gainUntil)text('+'+a.gain.toFixed(2)+'cm',W*.17,70,15,'#90ffbf');
 if(a.intro&&a.age-a.intro.at<2.5){
  const {at,id,cm}=a.intro,elapsed=a.age-at;
  const w=Math.min(284,W-24),y=H*.28-10*Math.min(1,elapsed*3);
  g.save();g.globalAlpha=cl(Math.min(elapsed*5,(2.5-elapsed)*3),0,1);
  for(let j=0;j<10;j++){
   const u=(elapsed*.83+j*.1)%1,x=W*(j+.5)/10;
   if(id===61)path('#c979ff83',[x-8,H],[x+35,H-95*u,x,H-142*u],[x-18,H-75*u,x+8,H]);
   else if(id===56)path('#ff655558',[W*u,H*.38+j*10],[W*u-85,H*.38+j*10+8],[W*u,H*.38+j*10+3]);
   else oval(x,H*(1-u),3+j%5,4+j%5,'#a0ffff88')
  }
  rrect(W/2-w/2,y,w,48,14);g.fillStyle='#041531e8';g.fill();
  g.lineWidth=1.5;g.strokeStyle='#fbc965';g.stroke();
  text('♛ '+species[id][0]+' · '+lengthLabel(cm),W/2,y+20,16,'#ffe392');
  text(attacks[id]+' · 공격 후 빛나는 약점',W/2,y+38,12,'#c2fff7');g.restore()
 }else if(a.tips){
  const busy=ruler&&Math.abs(ruler.x-a.x)*z<W*.72+ruler.r*z;
  const tipX=busy?W/2:W<560?(W-146)/2:W/2;
  g.save();if(busy)g.translate(0,H-166);g.font='700 12.5px system-ui';
  const tw=Math.min(W-162,g.measureText(a.msg).width+20);
  rrect(tipX-tw/2,57,tw,26,13);g.fillStyle='#031b35d0';g.fill();
  g.strokeStyle='#ffe78a55';g.lineWidth=1;g.stroke();
  g.fillStyle='#fff6a6';g.textAlign='center';g.textBaseline='middle';
  g.fillText(a.msg,tipX,70,tw-14);g.restore();
 }
 if(mode!==2)bossMeter(a,ruler);
 if(stick){
  g.globalAlpha=d.opacity;oval(stick.x,stick.y,42,42,'#00305f');ring(stick.x,stick.y,42,'white',2);oval(stick.x+stick.u*32,stick.y+stick.v*32,18,18,'white');g.globalAlpha=1
 }
 const b=ui.querySelector('.dash');
 if(b){
  const level=Math.round(a.st*120)*3,style=String(a.tired)+level;
  if(b.dataset.level!==style){
   b.dataset.level=style;
   b.style.background='radial-gradient(circle,#06427a 58%,transparent 60%),conic-gradient('+(a.tired?'#ff6363':'#68ffeb')+' '+level+'deg,#001b44 0deg)';
  }
  const caption=a.tired?'회복':a.boosting?'가속 중':'대시';
  if(b.textContent!==caption)b.textContent=caption;
 }
 if(a.transition>0){
  g.fillStyle='rgba(4,32,65,'+Math.sin(pi*a.transition/1.3)+')';g.fillRect(0,0,W,H)
 }
}
// Compress the 5–1000 cm range to keep plankton visible even on small screens.
let tankX=0,tankDrag=null;
function tankWidth(){return W*3}
function tankMap(){
 const w=Math.min(180,W*.34),x=(W-w)/2,y=H-21;
 g.save();
 g.fillStyle='#00192eca';g.fillRect(x-4,y-3,w+8,20);
 for(const f of tankSwimmers){
  g.fillStyle=f.whale?'#ffdb83':'#8cdddd';
  g.fillRect(x+w*f.x/tankWidth()-1,y+11*(f.y-60)/(H-60),f.whale?4:2,2)
 }
 g.lineWidth=1.5;g.strokeStyle='#eeffff';
 g.strokeRect(x+w*tankX/tankWidth(),y,w/3,14);
 g.restore()
}
function moveTank(e){
 const drag=tankDrag,p=pointer(e),dx=drag.x-p.x;
 if(Math.hypot(dx,p.y-drag.y)>7)drag.moved=true;
 if(drag.moved)tankX=cl(drag.start+dx,0,tankWidth()-W)
}
function tankBounds(f){
 const scale=cl(Math.min(W/800,(H-64)/310),.55,1.35);
 const r=f.r=Math.min(H*.20,W*.18,(f.i<0?34:7+2.4*Math.pow(f.cm,.54))*scale*.84);
 const mx=Math.min(W*.44,r*1.14+4),my=Math.min((H-64)*.44,r*(f.whale?.61:1.02)+4);
 f.left=mx;f.right=tankWidth()-mx;f.top=60+my;f.bottom=H-my;
 f.lane=f.top+(f.bottom-f.top)*f.depth;
 f.speed=(60-34*Math.sqrt(f.cm/1000))*scale
}
function tankGoal(f){
 const span=f.right-f.left;
 f.gx=f.left+span*(f.whale?(f.x<tankWidth()/2?.95:.05):rnd(1));
 f.gy=f.whale?cl(f.lane+rnd(24)-12,f.top,f.bottom):f.top+rnd(f.bottom-f.top);
 f.wt=f.whale?30:2+rnd(4)
}
function initTank(){
 tankX=W;tankDrag=null;
 tankPellets=[];tankRipples=[];
 const src=d.seen.length?d.seen:[-1];
 tankSwimmers=src.map(i=>({i,cm:i<0?90:species[i][2],whale:cetacean(i)}))
  .sort((a,b)=>b.cm-a.cm);
 let layer=0;
 tankSwimmers.forEach((f,j)=>{
  f.depth=f.whale?[.18,.8,.49][layer++%3]:(j*.414+.2)%1;
  tankBounds(f);
  f.x=f.left+(f.right-f.left)*((.31+j*.618)%1);f.y=f.lane;
  if(!j&&tankSwimmers.length<6)f.x=1.5*W;
  // Spread the opening view across empty water before free swimming starts.
  if(j){
   let best=-1;
   for(let k=0;k<32;k++){
    const x=f.left+rnd(f.right-f.left),y=f.whale?f.lane:f.top+rnd(f.bottom-f.top);
    let gap=Infinity;
    for(let n=0;n<j;n++){
     const other=tankSwimmers[n];
     gap=Math.min(gap,Math.hypot(x-other.x,1.6*(y-other.y))/(f.r+other.r))
    }
    if(gap>best){best=gap;f.x=x;f.y=y}
   }
  }
  f.dir=f.x<tankWidth()/2?1:-1;f.vx=f.dir*f.speed;f.vy=0;f.phase=rnd(TAU);
  tankGoal(f)
 })
}
function show(next){
 if(run?.dirty)save();
 const prevState=state;
 state=next;stick=dash=null;ui.innerHTML='';
 function button(parent,s,fn,cls=''){
  const b=document.createElement('button');b.className=cls;b.textContent=s;parent.append(b);
  b.onclick=()=>{ping(520);fn()};return b
 }
 const node=(kind,html='',p=ui)=>{const n=document.createElement(kind);p.append(n);n.innerHTML=html;return n};
 const go=s=>()=>show(s);
 if(next==='play'){
  if(mode===2)button(ui,'해역 이동',()=>{
   const b=(region(run)+1)%6;
   Object.assign(run,{z:Math.min(3,b),sea:Math.max(0,b-3),y:360,origin:run.x,vx:0,vy:0,transition:0,cross:0});
   populate();tip(zones[b])
  },'travel');
  button(ui,'Ⅱ',go('pause'),'pause');button(ui,'대시',()=>{},'dash');return
 }
 if(next==='title'){
  const top=node('header');button(top,'목록',leave);
  node('span','◉ '+d.money+' 진주　최고 '+d.best+'점　최대 '+lengthLabel(d.longest||0),top);
  const right=node('span','',top);button(right,d.mute?'소리 꺼짐':'소리 켜짐',()=>{d.mute=!d.mute;save();show('title')});button(right,'⚙ 설정',go('settings'));
  node('strong','물고기 키우기');
  const caption=node('div',['왕관을 사냥하며 여섯 바다를 탐험하세요','오래 버틸수록 더 높은 점수','자유롭게 해역을 바꾸며 도감을 완성하세요','치어부터 시작 · 최고 '+lengthLabel(d.fryBest||0)+' · 순위 제외','10m부터 시작 · 최고 '+lengthLabel(d.endless||0)+' · 순위 제외'][mode]);caption.className='seaCaption';
  const modes=node('div');modes.className='modes';
  ['구역 도전','무한 생존','자유 관찰','무한 성장','거대 생물'].forEach((s,i)=>button(modes,s,()=>{mode=i;show('title')},mode===i?'on':''));
  const bar=node('footer');button(bar,'▤ 도감',go('book'));button(bar,'수족관',go('tank'));button(bar,'게임 시작',start,'go');button(bar,'캐릭터·상점',go('shop'));button(bar,'도움말',go('help'));return
 }
 if(next==='tank'){
  if(prevState!=='tank'||!tankSwimmers.length)initTank();
  const bar=node('header');button(bar,'‹ 돌아가기',go('title'));
  node('span','수족관 · '+d.seen.length+'종 · 희귀 '+rareFish.filter(i=>d.seen.includes(i)).length+'/'+rareFish.length+' · 좌우 드래그 · 탭 먹이',bar);
  button(bar,['기본','진주','수정'][decor],()=>{decor=(decor+1)%3;localStorage.setItem('reef.decor',decor);show('tank')});
  button(bar,['산호초','황혼','심해'][tankBiome],()=>{tankBiome=(tankBiome+1)%3;show('tank')});return
 }
 const panel=node('section'),btn=(s,f,c)=>button(panel,s,f,c),title=s=>node('h2',s,panel),line=s=>node('p',s,panel);
 if(next==='book'||next==='shop'){
  btn('기본 캐릭터',go('shop'),next==='shop'?'on':'');
  btn('도감 캐릭터',go('book'),next==='book'?'on':'');
  btn('게임 메뉴',go('title'));
 }
 if(next==='pause'||next==='settings'){
  title(next==='pause'?'잠시 쉬기':'바다 설정');
  for(const [k,n] of [['music','배경음'],['fx','효과음'],['opacity','조이스틱 투명도']]){
   const range=node('label',n+'　<input type="range" min="0" max="100" value="'+100*(k==='opacity'?1-d[k]:d[k])+'">',panel).lastChild;
   range.oninput=()=>{d[k]=k==='opacity'?1-range.value/100:range.value/100;save()}
  }
  if(next==='pause'){btn('계속하기',go('play'),'on');btn('다시 시작',start)}
 }else if(next==='help'){
  title('물고기 키우기 · 대양 탐험');
  line('자유 관찰 · 해역 이동으로 여섯 바다를 돌며 도감을 채워요. 피해와 사냥은 없어요.<br>무한 성장 · 연안 치어부터 여섯 해역을 거쳐 고래 대양에서 제한 없이 성장해요.<br>거대 생물 · 10m로 고래 대양에서 바로 시작해요. 대왕고래 → 메갈로돈 → 크라켄 순서로 등장해요. 자유 관찰과 두 성장 모드는 순위와 진주 보상에서 제외돼요.');
  line('얕은 물의 반짝이는 해류를 타고, 무리 속으로 대시해 보세요. 멀리 지나가는 고래와 돌고래는 통과할 수 있어요. 밤에는 발광어를 찾아보세요.');
  line('빈 하트는 잃은 체력, 파란 고리는 보호 시간이에요. 마지막 하트에서는 회복 가능한 보물이 초록색으로 빛나요. 보스 체력은 한 칸이며 아래 선은 공격과 약점 시간을 알려줘요.');
  line('대왕고래의 파동은 대시로 통과하고, 메갈로돈은 두 번 돌진하니 방향을 바꿔 피하세요. 크라켄의 붉은 원 밖으로 이동하세요.');
  line('입으로 먹이를 잡고, 왕관 보스의 돌진을 피한 뒤 목표 크기에서 빛나는 꼬리를 물어요.<br>지도 ◆ 보물 · ♛ 보스 · ▲ 위로 돌아가기 · ▼ 아래 절벽<br>고래 옆 황금 가오리를 찾아보세요. 한 판에 한 번 80% 크기로 부활할 수 있어요.');
  line('왼쪽을 누르고 밀어 이동 · 오른쪽 대시를 길게 눌러 가속<br>커질수록 대시가 빨라지고 최대 5초까지 지속돼요<br>민트색 ● 먹이 · 빨간 ▲ 위험 · 하늘색 ○ 먹을 수 없는 온순한 생물<br>6연속 사냥하면 피버 6초 · 체력 +1<br>처음 10마리로 진화가 결정돼요. 같은 수면 민첩 → 포식 → 방어 순서예요.');
  line('새우·플랑크톤 → 물살 날개　｜　물고기 → 칼날 턱<br>성게·해파리 → 7초마다 가시 반격　｜　노랑은 크기 차이 10% 이내의 경쟁자예요.<br>뒤에서 먹기 · 정면은 튕김 · 측면 대시 두 번 (칼날 턱은 한 번) · 뒤를 잡히면 피해');
  line('내 길이의 ¼ 이하인 먹이는 점수와 진주만 얻고 성장하지 않아요. 45% 이상이면 성장량이 온전히 적용돼요.<br>해역별 성장 한도　40cm → 70cm → 105cm → 2.1m → 4.5m → 18m<br>이전 해역으로 돌아가도 몸길이는 유지돼요.')
  line('위로 갈수록 시야가 넓어져요. 아래 화살표를 따라 35cm, 60cm, 90cm에 절벽으로 내려가세요.<br>외해부터 오른쪽으로 이동하세요. 1.8m에 상어 해역, 3.8m에 고래 대양으로 갈 수 있어요. 10m가 되면 대왕고래의 빛나는 꼬리를 노리세요. 최대 18m까지 성장하고 이후에도 점수와 진주는 계속 모여요.<br>심해에서 등불아귀를 먹으면 10초 동안 시야가 넓어져요.')
 }else if(next==='book'){
  title('바다 도감　'+d.seen.length+' / '+species.length);
  line('첫 사냥 또는 자유 관찰로 해금 · 모두 모으면 오로라 스킨');
  const ref=Math.max(11+d.up[0],d.longest||0,d.endless||0,d.fryBest||0);
  line('길이 비교 · 금색은 내 최대 '+lengthLabel(ref)+' · 민트색은 발견한 크기');
  const list=node('div','',panel);list.className='book';
  species.forEach(([name,c,r,h],i)=>{
   const found=d.seen.includes(i),box=node('article','',list),img=node('canvas','',box);
   img.width=280;img.height=160;const old=g;g=img.getContext('2d');fish(i,140,80,46);g=old;
   if(!found)img.style.filter='brightness(0)';
   const stats=d.sights[i],size=stats?.max||r;
   const rarity=legends.includes(i)?'전설':rareFish.includes(i)?'희귀':nocturnal.includes(i)?'야행성':king(i)?'왕관':'일반';
   node('small',rarity+' · 발견 '+(stats?.count||0)+'회'+(stats?' · 최대 '+lengthLabel(size):''),box);
   if(stats||found){
    const scale=Math.max(ref,size);
    node('div','<i style="width:'+100*ref/scale+'%"></i><i style="width:'+100*size/scale+'%"></i>내 길이의 '+(size/ref).toFixed(2)+'배',box).className='lengthBars'
   }
   node('b',found?name+(king(i)?' · ':' · 기준 ')+lengthLabel(r):'???',box);
   if(found){
    const chosen=d.avatar===i;
    node('div',traits[trait(i)],box).className='fishTrait';
    button(box,chosen?'선택 중 ✓':'내 캐릭터로',()=>{d.avatar=i;save();show('title')},chosen?'on':'go')
   }
   lineIn(box,(i>=26?zones[additions[i-26][3]]:king(i)?zones[crowns.indexOf(i)]:pools.map((p,j)=>p.some(b=>b.includes(i))?zones[j]:'').filter(Boolean).join(' · '))+'<br>'+h)
  })
 }else if(next==='shop'){
  title('산호 상점　◉ '+d.money);
  const previewCv=node('canvas','',panel);previewCv.width=360;previewCv.height=140;
  previewCv.style.cssText='width:100%;max-width:260px;height:auto;display:block;margin:4px auto;border-radius:16px;background:radial-gradient(ellipse,#136c98,#042340)';
  const oldG=g;g=previewCv.getContext('2d');fish(d.avatar,180,72,40,1,0,d.last||0);g=oldG;
  line('현재 · '+(d.avatar<0?suits[d.skin][0]:species[d.avatar][0]+' · '+traits[trait(d.avatar)]));
  suits.forEach(([n,c,cost],i)=>{
   const has=d.owned.includes(i);
   const b=btn(n+(has?d.avatar<0&&d.skin===i?' ✓':'':i===4?' · 도감': ' ◉'+cost),()=>{
    if(!has){d.owned.push(i);d.money-=cost}
    d.avatar=-1;d.skin=i;save();ping(880,.2,false,'pearl');show(next)
   },d.avatar<0&&i===d.skin?'on':'');b.disabled=!has&&(i===4||cost>d.money);b.style.borderColor=c;b.style.opacity=b.disabled?.62:1
  });
  line('영구 강화 · 최대 3단계');
  ['시작 크기','대시 회복','먹이 자석'].forEach((n,i)=>{
   const v=d.up[i],cost=15*(v+1);
   const b=btn(n+' '+v+(v<3?' ◉'+cost:' MAX'),()=>{d.money-=cost;d.up[i]++;save();ping(880,.2,false,'pearl');show(next)});
   b.disabled=v>=3||cost>d.money;b.style.opacity=b.disabled?.6:1
  });line(' ')
 }else if(next==='end'){
  const a=run;title(a.win?'대왕고래 격파!':'바다 여행 종료');
  if(!a.win&&a.cause)line('마지막 피해 · '+a.cause);
  line((a.record?'★ 신기록　':'')+a.score+'점　·　진주 +'+a.earned);
  line(zones[region(a)]+'　'+forms[a.form]+'　'+lengthLabel(a.r*a.unit)+'　'+Math.floor(a.age)+'초');
  if(!a.win&&!a.revived)btn('80% 크기로 부활',revive,'go');
  if(a.win)btn('계속하기',()=>{
   a.guard=Math.max(a.guard,3);
   show('play');tip('자유 탐험 · 3초 보호')
  },'go');
  btn('다시 하기',start,!a.win&&a.revived?'go':'')
 }
 if(next!=='shop'&&next!=='book')btn('게임 메뉴',go('title'));
 function lineIn(p,s){node('p',s,p)}
}
function resize(){
 if(!el)return;
 const w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return;
 const ratio=window.hanpanDpr(3,devicePixelRatio||1);
 if(w!==W||h!==H)stick=dash=null;
 if(state==='tank'&&W&&H&&(w!==W||h!==H)){
  tankDrag=null;tankX*=w/W;
  for(const item of [...tankSwimmers,...tankPellets,...tankRipples]){
   item.x*=w/W;item.y*=h/H
  }
 }
 W=w;H=h;cv.width=W*ratio;cv.height=H*ratio;g.setTransform(ratio,0,0,ratio,0,0);
 if(state==='tank')for(const f of tankSwimmers){tankBounds(f);f.x=cl(f.x,f.left,f.right);f.y=cl(f.y,f.top,f.bottom);tankGoal(f)}
 if(['pause','end'].includes(state)&&run)play()
}
function frame(now){
 if(state==='closed')return;
 if(hiddenPause||!window.hanpanFrame(frame,now,state==='title'?'preview':state)){
  if(hiddenPause||state==='pause'||document.hidden)last=now;
  raf=requestAnimationFrame(frame);return
 }
 const dt=cl((now-last)/1000,0,.05);last=now;
 const active=!hiddenPause&&!document.hidden;
 if(active&&state!=='pause')t+=dt;
 if(active&&t>=beat&&state!=='pause'){
  const alert=state==='play'&&run.danger;
  const z=state==='play'?run.z:state==='tank'?tankBiome:0;
  const notes=alert?[110,165,117,165,110,220,117,147]:[
   [294,440,554,659,587,440,370,330],[247,370,440,494,370,294,330,370],
   [196,294,392,466,440,349,294,233],[165,247,330,392,370,294,262,247]][z];
  const index=Math.floor(t*2)%8;
  ping(notes[index],alert?.32:1.25,true);if(!alert&&index%4===0)ping(notes[index]/2,2.1,true);
  beat=t+(alert?.25:.5)
 }
 if(active&&state==='play'){step(dt);shakeAmt=Math.max(0,shakeAmt-dt*26)}
 if(['play','pause','end'].includes(state)&&run){
  if(state==='play'){
   g.save();
   if(shakeAmt>.2)g.translate((Math.random()-.5)*shakeAmt,(Math.random()-.5)*shakeAmt);
   play();g.restore()
  }
 }else if(state==='tank'){
  if(!tankSwimmers.length)initTank();
  ocean(tankBiome,t*24+tankX*2);
  g.save();g.translate(-tankX,0);
  if(decor)for(let j=0;j<48;j++){
   const x=W*(Math.floor(j/16)+.05+.28*(j%4)+.027*Math.floor(j%16/4)),y=H-10-j%3*7;
   if(decor===1){oval(x,y,11,10,'#decfff');oval(x-3,y-4,5,3,'#fff')}
   else{path('#6386e6',[x-9,y],[x,y-31-j%4*8],[x+12,y]);path('#9ffbff',[x-9,y],[x,y-31-j%4*8],[x+1,y])}
  }
  for(let k=tankRipples.length-1;k>=0;k--){
   const rp=tankRipples[k];rp.r+=dt*65;rp.life-=dt*1.8;
   if(rp.life<=0){tankRipples.splice(k,1);continue}
   g.save();g.globalAlpha=rp.life*.65;ring(rp.x,rp.y,rp.r,rp.col||'#bffaff',2);g.restore()
  }
  for(let k=tankPellets.length-1;k>=0;k--){
   const fp=tankPellets[k];fp.y+=dt*26;fp.x=cl(fp.x+Math.sin(t*3.2+k)*dt*9,16,tankWidth()-16);fp.life-=dt;
   glow(fp.x,fp.y,11,'#ffe98888');oval(fp.x,fp.y,4,4,'#fff4a6');
   if(fp.life<=0||fp.y>H-14)tankPellets.splice(k,1)
  }
  for(const f of tankSwimmers){
   let target=null,bestD=W*.75;
   for(const fp of tankPellets){
    if(fp.life<=0)continue;
    const dd=Math.hypot(fp.x-f.x,fp.y-f.y);
    if(dd<bestD){bestD=dd;target=fp}
   }
   if(target){
    const dx=target.x-f.x,dy=target.y-f.y,dd=Math.max(1,bestD);
    const spd=Math.min(f.whale?95:155,65+dd*.55);
    const tx=dx/dd*spd,ty=dy/dd*spd;
    f.vx+=(tx-f.vx)*Math.min(1,dt*4.5);
    f.vy+=(ty-f.vy)*Math.min(1,dt*4.5);
    if(dd<Math.max(24,f.r*1.22)){
     f.biteAt=t;target.life=0;
     tankRipples.push({x:target.x,y:target.y,r:6,life:1,col:'#ffe988'});
     ping(620,.11,false,'chomp');
    }
   }else{
    f.wt-=dt;
    const dx=f.gx-f.x,dy=f.gy-f.y,dd=Math.hypot(dx,dy);
    if(f.wt<=0||dd<22)tankGoal(f);
    let tx=dx/Math.max(1,dd)*f.speed,ty=dy/Math.max(1,dd)*f.speed;
    // Steer away from nearby neighbours without pushing the larger swimmers off course.
    for(const other of tankSwimmers){
     if(other===f||other.r<f.r*.7)continue;
     if((f.i===57||f.i===23&&other.i===53)&&other.r>f.r*1.7){
      tx+=cl(other.x-f.x,-35,35);ty+=cl(other.y+other.r*.6-f.y,-25,25)
     }
     const sx=f.x-other.x,sy=(f.y-other.y)*1.6;
     const range=(f.r+other.r)*.92;
     if(Math.abs(sx)>=range)continue;
     const dist=Math.sqrt(sx*sx+sy*sy);
     if(dist>=range)continue;
     const repel=f.speed*1.6*(1-dist/range)/Math.max(dist,1);
     tx+=sx*repel;ty+=sy*repel
    }
    f.vx+=(tx-f.vx)*Math.min(1,dt*2.2);
    f.vy+=(ty-f.vy)*Math.min(1,dt*2.2);
   }
   f.x=cl(f.x+f.vx*dt,f.left,f.right);f.y=cl(f.y+f.vy*dt,f.top,f.bottom);
   if(Math.abs(f.vx)>8)f.dir=f.vx>=0?1:-1;
   if(Math.abs(f.x-tankX-W/2)>W/2+f.r*2.5)continue;
   swim(f,dt);
   const tilt=cl(f.vy/280,-.32,.32);
   fish(f.i,f.x,f.y,f.r,f.dir,tilt,f.i<0?d.last:0,false,f.phase,biteFrame(f.biteAt),f);
  }
  g.restore();tankMap();
 }else{
  ocean(0,t*32);
  [2,1,3,5,6,2,3,0,2].forEach((i,j)=>{
   const dir=j%2?-1:1,x=(t*(17+j*2)+j*191)%(W+200)-100;
   fish(i,dir===1?x:W-x,H*(.25+.46*(j*7%13)/13)+15*Math.sin(t+j),13+j%4*4,dir)
  });
  fish(d.avatar,W/2+Math.sin(t*.61)*W*.067,H*.47+Math.sin(t*2)*6,H*.164,1,.06*Math.cos(t*2),d.last)
 }
 raf=requestAnimationFrame(frame)
}
// Web only. A portrait browser can still present a logical landscape canvas.
function pointer(e){
 const box=cv.getBoundingClientRect();
 return getComputedStyle(el).getPropertyValue('--reef-rotated').trim()==='1'
  ? {x:e.clientY-box.top,y:box.right-e.clientX}
  : {x:e.clientX-box.left,y:e.clientY-box.top}
}
function open(){
 if(el)return;
 d={sights:{},best:0,money:0,seen:[],owned:[0],skin:0,up:[0,0,0],last:0,music:.35,fx:.65,opacity:.65,...read()};
 if(!Number.isInteger(d.avatar)||!species[d.avatar]||!d.seen.includes(d.avatar))d.avatar=-1;
 screen='reef';document.title='한판 · 물고기 키우기';hiddenPause=false;tankPellets=[];tankSwimmers=[];tankRipples=[];
 el=document.createElement('div');el.id='reef';document.body.append(el);
 el.innerHTML='<canvas></canvas><div></div>';cv=el.firstChild;ui=el.lastChild;g=cv.getContext('2d');resize();window.reefDisplay?.enter(el,resize);
 if(window.AudioContext){ac??=new AudioContext();ac.resume?.().catch(()=>{})}
 el.oncontextmenu=e=>e.preventDefault();
 el.onpointerdown=e=>{
  const point=pointer(e);
  if(hiddenPause){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}
  if(state==='tank'&&!e.target.closest('header,button')){
   if(!e.isPrimary)return;
   tankDrag={...point,start:tankX,id:e.pointerId,moved:false};
   try{el.setPointerCapture(e.pointerId)}catch{}
   return
  }
  if(state!=='play'||e.target.closest('.travel'))return;
  if(e.target.closest('.dash')){dash=e.pointerId;ping(260,.2,false,'dash')}
  else if(point.x<W*.64&&!stick)stick={id:e.pointerId,...point,u:0,v:0};
  else return;
  try{e.target.setPointerCapture(e.pointerId)}catch{}
 };
 el.onpointermove=e=>{
  if(state==='tank'&&tankDrag?.id===e.pointerId){moveTank(e);return}
  if(e.pointerId!==stick?.id)return;
  const point=pointer(e),x=point.x-stick.x,y=point.y-stick.y,n=Math.max(36,Math.hypot(x,y));stick.u=x/n;stick.v=y/n
 };
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(tankDrag?.id===e.pointerId){
   const point=tankDrag;tankDrag=null;
   if(state!=='tank'||e.type!=='pointerup')return;
   const end=pointer(e);
   if(point.moved||Math.hypot(end.x-point.x,end.y-point.y)>7)return;
   const tx=tankX+cl(point.x,20,W-20),ty=cl(point.y,64,H-28);
   tankPellets.push({x:tx,y:ty,life:8});if(tankPellets.length>10)tankPellets.shift();
   tankRipples.push({x:tx,y:ty,r:5,life:1,col:'#c6ffff'});
   ping(660,.12,false,'pearl');hub.buzz(8);return
  }
  if(e.pointerId===stick?.id)stick=null;if(e.pointerId===dash)dash=null
 };
 window.addEventListener('resize',resize);last=performance.now();show('title');raf=requestAnimationFrame(frame)
}
function leave(){
 if(run?.dirty)save();
 window.reefDisplay?.exit();
 cancelAnimationFrame(raf);window.removeEventListener('resize',resize);el?.remove();el=run=null;state='closed';hiddenPause=false;ac?.suspend?.().catch(()=>{});home()
}
function back(){

 if(state==='title')leave();else show(state==='play'?'pause':state==='pause'?'play':'title');return true
}
function pause(){
 if(!el)return;
 if(run?.dirty)save();
 hiddenPause=true;ac?.suspend?.().catch(()=>{});
 if(state==='play')show('pause')
}
function resumeAudio(){
 if(!el||document.hidden)return;
 hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})
}
window.addEventListener('hanpanPause',pause);window.addEventListener('focus',resumeAudio);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else resumeAudio()});
return {playing:()=>state==='play',open,back,card,best:()=>read().best||0}
})();
