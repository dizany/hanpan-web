const fortress=(()=>{
 const KEY='hanpan.fortress1',WORLD_W=1440,WORLD_H=680,WATER_Y=626,GRAVITY=380,TAU=Math.PI*2;
 const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a,ri=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
 const card=()=>collectionCard('fortressOpen','포트리스','바람을 읽고 지형을 부수는 턴제 포격전','fortress.open()',
  '<rect x="10" y="10" width="60" height="60" rx="14" fill="#132946" stroke="#ffd478" stroke-opacity=".65"/>'+
  '<path d="M10 56 Q28 45 45 53 T70 50 L70 70 L10 70Z" fill="#3a6b48"/>'+
  '<rect x="17" y="44" width="24" height="7" rx="3.5" fill="#1b2432"/>'+
  '<path d="M19 45 L23 39 L36 39 L39 45Z" fill="#4ca4ff"/>'+
  '<line x1="33" y1="40" x2="48" y2="29" stroke="#dceeff" stroke-width="3.8" stroke-linecap="round"/>'+
  '<circle cx="57" cy="23" r="5.5" fill="#ff7838"/>').replace('종목 선택','게임 시작');

 const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
 const d={tank:0,allyTank:1,pvpTeam:1,pvpTanks:[0,1,4,5],mode:'campaign',stage:0,map:0,diff:1,team:0,wins:0,games:0,bestScore:0,stars:{},mute:false,...read()};
 if(!Array.isArray(d.pvpTanks)||d.pvpTanks.length<4)d.pvpTanks=[d.tank||0,1,4,5];
 d.pvpTanks=d.pvpTanks.slice(0,4).map(v=>cl(Number(v)||0,0,14));
 d.tank=cl(Number(d.tank)||0,0,14);
 d.allyTank=cl(Number(d.allyTank??1)||0,0,14);
 d.pvpTeam=d.pvpTeam===0?0:1;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};

 const TANKS=[
  {id:'cannon',code:'M-80',name:'캐논',role:'고대 · 고폭포',col:'#4ca4ff',dark:'#1e4f9c',trim:'#d6ecff',hp:92,defense:89,move:96,minAng:25,maxAng:45,delay:580,
   w0:{name:'흑철탄',shape:'black',dmg:14,rad:78,col:'#b2ccff',spd:1,trail:'#b2ccff',desc:'넓게 땅을 깎아 발판 파괴'},
   w1:{name:'적색 고폭탄',shape:'heavy_shell',dmg:42,rad:35,col:'#ff475b',spd:.99,cool:2,trail:'#ff475b',desc:'좁은 반경에 집중하는 강한 한 방'}},
  {id:'missile',code:'K-9',name:'미사일',role:'현대 · 유도탄',col:'#38dba8',dark:'#166e58',trim:'#cefff0',hp:110,defense:117,move:114,minAng:20,maxAng:45,delay:560,
   w0:{name:'4단 관통탄',shape:'missile',dmg:30,rad:45,col:'#5ceeff',spd:1.06,windFactor:.5,rocket:true,chain:4,trail:'#5ceeff',desc:'바람 영향 ½ · 지면을 뚫으며 4회 폭발'},
   w1:{name:'근접 유도탄',shape:'homing',dmg:9,rad:32,col:'#ff6be2',spd:1,homing:560,rocket:true,cool:2,trail:'#ff6be2',desc:'하강 중 150 이내 가장 가까운 전차 추적 · 아군 주의'}},
  {id:'multi',code:'V-3',name:'멀티',role:'현대 · 다연장',col:'#ffb340',dark:'#9c5811',trim:'#ffefc7',hp:105,defense:115,move:110,minAng:25,maxAng:50,delay:570,
   w0:{name:'3연장 로켓',shape:'missile',dmg:17.5,rad:40,col:'#ffd466',spd:1,rocket:true,spread:3,trail:'#ffd466',desc:'로켓 3발을 부채꼴로 동시 발사'},
   w1:{name:'9연장 로켓',shape:'missile',dmg:6,rad:28,col:'#ff8438',spd:1,rocket:true,spread:9,cool:2,trail:'#ff8438',desc:'로켓 9발을 부채꼴로 동시 발사'}},
  {id:'laser',code:'X-07',name:'레이저',role:'미래 · 레일건',col:'#b870ff',dark:'#542296',trim:'#f0dcff',hp:99,defense:95,move:160,minAng:5,maxAng:36,delay:540,
   w0:{name:'광자포',shape:'ion_bolt',dmg:22,rad:70,col:'#d69eff',spd:1.36,noWind:true,pierce:18,trail:'#d69eff',desc:'바람을 무시하는 광역 관통 빔'},
   w1:{name:'삼중 파동',shape:'ion_bolt',dmg:10,rad:40,col:'#ff4db2',spd:1.25,noWind:true,wave:3,cool:2,trail:'#ff4db2',desc:'서로 다른 파동을 그리는 빛줄기 3발'}},
  {id:'bungee',code:'D-99',name:'번지',role:'특수 · 굴착',col:'#ff5c6c',dark:'#8f1d2c',trim:'#ffd6db',hp:118,defense:109,move:120,minAng:18,maxAng:84,delay:565,
   w0:{name:'드릴 굴착탄',shape:'drill',dmg:22,rad:58,col:'#ff7d54',spd:.95,rocket:true,trail:'#ffb396',desc:'회전 오거 드릴로 지형을 깊게 굴착'},
   w1:{name:'충격파탄',shape:'sonic',dmg:30,rad:48,col:'#ffe054',spd:1,knock:275,cool:2,trail:'#fff3ad',desc:'중력 음파로 적을 공중에 띄워 번지 유도'}},
  {id:'meteor',code:'F-66',name:'메테오',role:'특수 · 유성포',col:'#ff7338',dark:'#7d2310',trim:'#ffdec7',hp:108,defense:98,move:124,minAng:22,maxAng:85,delay:575,
   w0:{name:'화염 소이탄',shape:'napalm',dmg:32,rad:33,col:'#ff6224',spd:1,ember:4,fire:true,trail:'#ffa366',desc:'착탄 시 용암 불꽃 파편 4개 비산'},
   w1:{name:'5연발 유성우',shape:'meteor',dmg:17,rad:27,col:'#ff4772',spd:.98,meteor:5,fire:true,cool:3,trail:'#ff94ae',desc:'상공에서 5개 화염 운석으로 분열 낙하'}},
  {id:'catapult',code:'A-01',name:'캐터펄트',role:'고대 · 투석기',col:'#c98b4b',dark:'#69401a',trim:'#ffe4bd',hp:95,defense:100,move:100,minAng:0,maxAng:90,delay:560,
   w0:{name:'거석',shape:'rock',dmg:30,rad:45,col:'#b89d82',spd:.96,trail:'#b89d82',desc:'60° 이상 고각 사격 시 위력 증가'},
   w1:{name:'화염석',shape:'fire_rock',dmg:15,rad:40,col:'#ff7426',spd:.96,fire:true,zone:'fire',cool:2,trail:'#ff7426',desc:'3턴간 지면 화염 · 설원에서는 불이 꺼짐'}},
  {id:'crossbow',code:'A-02',name:'크로스보우',role:'고대 · 독화살',col:'#59d468',dark:'#1b6629',trim:'#d4ffdb',hp:94,defense:99,move:114,minAng:15,maxAng:80,delay:570,
   w0:{name:'강철 화살',shape:'fire_arrow',dmg:33,rad:31,col:'#ffe59d',spd:1.12,pierce:8,trail:'#ffe59d',desc:'좁은 반경에 강한 직격 피해'},
   w1:{name:'독화살',shape:'poison_arrow',dmg:10,rad:28,col:'#73ff7e',spd:1.08,poison:1,cool:2,trail:'#73ff7e',desc:'피아 구분 없이 중독 · HP 30% 이하 해제'}},
  {id:'carrot',code:'C-01',name:'캐롯',role:'근대 · 삼연포',col:'#ff8c2b',dark:'#944108',trim:'#ffe8c4',hp:100,defense:118,move:120,minAng:0,maxAng:40,delay:560,
   w0:{name:'표준탄',shape:'shell',dmg:23,rad:57,col:'#ff8f26',spd:1.02,trail:'#ff8f26',desc:'넓은 범위를 노리는 단발 포격'},
   w1:{name:'삼연포',shape:'pellet',dmg:15,rad:38,col:'#ff5a1f',spd:1.02,burst:3,cool:2,trail:'#ff5a1f',desc:'짧은 간격으로 같은 궤도에 3발 발사'}},
  {id:'duke',code:'C-02',name:'듀크',role:'근대 · 맹독포',col:'#87a660',dark:'#3d5224',trim:'#e5f5c6',hp:100,defense:123,move:120,minAng:0,maxAng:40,delay:560,
   w0:{name:'중전차포',shape:'shell',dmg:24,rad:55,col:'#c4d979',spd:1,trail:'#c4d979',desc:'경사 장갑으로 간접 피해 감소'},
   w1:{name:'독안개',shape:'gas',dmg:15,rad:43,col:'#79ff5e',spd:.98,zone:'gas',cool:2,trail:'#79ff5e',desc:'5턴 동안 바람에 흐르는 독구름'}},
  {id:'minelander',code:'C-03',name:'마인랜더',role:'근대 · 지뢰',col:'#e6be3c',dark:'#735a0d',trim:'#fff4bf',hp:115,defense:115,move:112,minAng:5,maxAng:40,delay:560,
   w0:{name:'공병 유탄',shape:'shell',dmg:22,rad:52,col:'#ffd24d',spd:1.02,trail:'#ffd24d',desc:'묵직한 단발 유탄'},
   w1:{name:'쌍지뢰',shape:'mine',dmg:16,rad:30,col:'#ff4d5e',spd:.98,isMine:true,spread:2,cool:2,trail:'#ff4d5e',desc:'2개 매설 · 중장갑에 강함 · 호버 무시'}},
  {id:'supertank',code:'M-99',name:'슈퍼탱크',role:'현대 · 초중',col:'#ffca47',dark:'#ac5518',trim:'#ffffff',hp:100,defense:125,move:120,minAng:20,maxAng:45,delay:550,
   w0:{name:'황금 연쇄탄',shape:'missile',dmg:33.6,rad:45,col:'#ffce45',spd:1.06,rocket:true,spread:3,chain:3,trail:'#ffce45',desc:'3발이 각각 3단 연쇄 폭발'},
   w1:{name:'황금 유도탄',shape:'homing',dmg:8,rad:28,col:'#ffb838',spd:1.03,rocket:true,spread:9,homing:420,cool:3,trail:'#ffb838',desc:'적을 추적하는 유도탄 9발'}},
  {id:'ion',code:'F-01',name:'이온어태커',role:'미래 · 번개',col:'#5ce1ff',dark:'#185f8c',trim:'#e0fbff',hp:97,defense:91,move:140,minAng:20,maxAng:55,delay:550,
   w0:{name:'이온탄',shape:'lightning',dmg:20,rad:48,col:'#75eaff',spd:1.04,trail:'#75eaff',desc:'전하를 모아 지면 파괴'},
   w1:{name:'위성 신호탄',shape:'ion_storm',dmg:27,rad:66,col:'#b380ff',spd:1,orbital:true,cool:3,trail:'#b380ff',desc:'신호탄 착탄 0.7초 후 수직 빔 강타'}},
  {id:'poseidon',code:'F-02',name:'포세이돈',role:'미래 · 해신',col:'#3b9eff',dark:'#12437d',trim:'#c7eeff',hp:100,defense:105,move:108,minAng:15,maxAng:50,delay:550,
   w0:{name:'물대포',shape:'water_orb',dmg:23,rad:54,col:'#4dc9ff',spd:1,snowBonus:true,trail:'#4dc9ff',desc:'설원에서 위력과 반경 25% 증가'},
   w1:{name:'보라 물감옥',shape:'tidal',dmg:19,rad:43,col:'#bc7aff',spd:.98,snowBonus:true,bind:3,cool:2,trail:'#bc7aff',desc:'3회 이동 봉쇄 · 설원에서 25% 강화'}},
  {id:'secwind',code:'F-03',name:'세크윈드',role:'미래 · 광풍',col:'#2ce6c8',dark:'#0d6358',trim:'#c9fff5',hp:99,defense:92,move:160,minAng:0,maxAng:40,delay:530,
   w0:{name:'회전 광륜',shape:'wind_blade',dmg:22,rad:65,col:'#4fffe0',spd:1.08,berserk:true,trail:'#4fffe0',desc:'체력 절반 이하 위력 +50% · 반경 +10%'},
   w1:{name:'쌍성 나선',shape:'cyclone',dmg:17,rad:42,col:'#ffdf66',spd:1.04,berserk:true,wave:2,cool:2,trail:'#ffdf66',desc:'두 에너지탄이 교차하며 회전 · 폭주 적용'}}
 ];

 const goldIndex=TANKS.findIndex(t=>t.id==='supertank');
 const eras=['고대','근대','현대','미래'];
 for(const spec of TANKS){
  spec.era=eras.indexOf(spec.role.split(' ')[0]);
  spec.hover=['laser','poseidon'].includes(spec.id);
  spec.antidote=['crossbow','duke','poseidon','supertank'].includes(spec.id);
 }
 function affinity(a,b){
  if(!a)return 1;
  if(a.id==='supertank'&&b.id!=='supertank')return 1.1;
  if(b.id==='supertank')return .8;
  if(a.era<0||b.era<0)return 1;
  if(a.era===b.era)return .8;
  return (b.era+1)%4===a.era?1.1:1;
 }
 const countShots=w=>w.spread||w.burst||w.wave||w.meteor||1;
 const MAPS=[
  {id:'canyon',name:'녹색 협곡',sky:['#184378','#549ed1','#c4e7fa'],top:'#5dc964',dirt:'#704e36',rock:'#483328',water:'#1f7ec9',foam:'#9de8ff',amb:'#fff'},
  {id:'neon',name:'네온 요새',sky:['#090e24','#192352','#37296b'],top:'#3beeff',dirt:'#212b4a',rock:'#121830',water:'#133669',foam:'#64f5ff',amb:'#8beeff'},
  {id:'volcano',name:'화산 분화구',sky:['#240a10','#691f18','#c95226'],top:'#c94a2b',dirt:'#3d2726',rock:'#241618',water:'#d94316',foam:'#ffbe54',amb:'#ff9c54'},
  {id:'glacier',name:'빙하 설원',sky:['#0a1e36','#214a75','#6ba6c9'],top:'#eef9ff',dirt:'#5c83a6',rock:'#395878',water:'#184d7a',foam:'#d9f7ff',amb:'#e6f8ff'},
  {id:'mills',name:'노을 풍차',sky:['#854990','#ff9b68','#ffe49b'],top:'#ffce66',dirt:'#a95446',rock:'#643449',water:'#b54c76',foam:'#ffd692',wind:3},
  {id:'orbit',name:'별빛 군도',sky:['#101337','#443681','#e697bb'],top:'#7bfcdf',dirt:'#684694',rock:'#35265b',water:'#2e498b',foam:'#93ffee',wind:13}
 ];

 const STAGES=[
  {name:'1. 첫 출격',map:0,enemies:[0],wind:2,hpMul:.78,ai:0,desc:'바람이 약한 녹색 협곡 · 기본 포격 연습'},
  {name:'2. 협곡의 추격자',map:0,enemies:[1],wind:5,hpMul:.9,ai:1,desc:'유도 미사일 장갑차와의 1:1 정밀 포격전'},
  {name:'3. 쌍둥이 화망',map:1,enemies:[0,2],wind:6,hpMul:.88,ai:1,desc:'네온 요새 1:2 전투 · 각도와 엄폐 활용'},
  {name:'4. 번지 절벽',map:2,enemies:[4,0],wind:8,hpMul:.95,ai:1,desc:'화산 용암 위 절벽 · 드릴 지형 파괴 주의'},
  {name:'5. 팀워크 2:2',map:0,enemies:[1,3],ally:0,wind:7,hpMul:1,ai:1,desc:'아군 캐논 전차와 함께 2:2 협곡 팀전'},
  {name:'6. 이온 포탑대',map:1,enemies:[3,2],ally:1,wind:9,hpMul:1.05,ai:2,desc:'네온 요새 정예 프리즘 레이저·멀티 부대'},
  {name:'7. 화산 대격돌',map:2,enemies:[5,4],ally:2,wind:10,hpMul:1.1,ai:2,desc:'메테오 자주포와 번지 도저가 맞붙는 화산 결전'},
  {name:'8. 설원의 3인조',map:3,enemies:[1,3,2],ally:4,wind:11,hpMul:1,ai:2,desc:'거센 강풍이 부는 빙하 설원 2:3 열세전'},
  {name:'9. 강철 사령부',map:1,enemies:[5,3,1],ally:5,wind:11,hpMul:1.12,ai:2,desc:'네온 요새 최정예 기갑 3기 요격'},
  {name:'10. 타이탄 보스전',map:2,enemies:[5,4],ally:1,boss:true,wind:12,hpMul:1.2,ai:3,desc:'HP 234 초중전차 타이탄 오버로드 + 호위대 결전'}
 ];

 const ITEMS=[
  {id:'double',name:'×2 더블',desc:'이번 턴 2연속 사격'},
  {id:'power',name:'+35% 화력',desc:'이번 턴 공격력·폭발반경 강화'},
  {id:'heal',name:'수리 +35',desc:'즉시 내 전차 체력 35 회복'},
  {id:'tele',name:'이동탄',desc:'다음 탄 착탄 지점으로 순간이동'}
 ];

 let el,cv,g,hudEl,dockEl,sheetEl,bannerEl,ammoCv,hangarCv,raf=0,last=0,state='closed',ac=null,run=null,hiddenPause=false;
 let W=844,H=390,dpr=1,zoomMode=1,draftSlot=0,lastAmmoKey='',solid=new Uint8Array(WORLD_W*WORLD_H),tCv,tCtx;
 const keys=new Set();

 function lobbySlots(){
  if(d.mode==='pvp'){
   return d.pvpTeam===1
    ? [
       {label:'1P-1',team:0,tank:d.pvpTanks[0],set:v=>{d.pvpTanks[0]=v}},
       {label:'1P-2',team:0,tank:d.pvpTanks[1],set:v=>{d.pvpTanks[1]=v}},
       {label:'2P-1',team:1,tank:d.pvpTanks[2],set:v=>{d.pvpTanks[2]=v}},
       {label:'2P-2',team:1,tank:d.pvpTanks[3],set:v=>{d.pvpTanks[3]=v}}
      ]
    : [
       {label:'1P',team:0,tank:d.pvpTanks[0],set:v=>{d.pvpTanks[0]=v}},
       {label:'2P',team:1,tank:d.pvpTanks[2],set:v=>{d.pvpTanks[2]=v}}
      ];
  }
  if(d.mode==='skirmish'&&d.team===1){
   return [
    {label:'1P-1',team:0,tank:d.tank,set:v=>{d.tank=v}},
    {label:'1P-2',team:0,tank:d.allyTank,set:v=>{d.allyTank=v}}
   ];
  }
  return [{label:'내 전차',team:0,tank:d.tank,set:v=>{d.tank=v}}];
 }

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
   else if(kind==='rocket'){tone(320,140,.26,'sawtooth',.06);noiseBurst(.26,1500,.09)}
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

 // Commercial Ordnance & Missile Renderer (oriented toward +X at origin)
 function drawWarhead(ctx,shape,col='#ffb84d',trail='#ffe299',age=0,inFlight=true){
  ctx.save();
  const flk=inFlight?Math.sin(age*52)*2.2:0;
  if(shape==='black'){
   const iron=ctx.createRadialGradient(-3,-3,0,0,0,8);
   iron.addColorStop(0,'#edf4ff');iron.addColorStop(.27,'#55647f');iron.addColorStop(.86,'#090f1c');iron.addColorStop(1,'#a3caff');
   ctx.fillStyle=iron;ctx.beginPath();ctx.arc(0,0,8,0,TAU);ctx.fill();
  }else if(shape==='missile'||shape==='homing'){
   const guided=shape==='homing',ink='#0a1025';
   const panel=(fill,pts,width=0)=>{
    ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    if(width){ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.stroke()}
   };
   ctx.lineJoin='round';
   const hull=ctx.createLinearGradient(0,-4,0,4);
   (guided?['#f4cfff','#ac87fa','#533886','#211944','#805bd4']:['#fff','#edfaff','#9eddf5','#2a609a','#83d6fb']).forEach((v,i)=>hull.addColorStop(i/4,v));
   for(const y of guided?[-3,3]:[0]){
    ctx.save();ctx.translate(0,y);
    if(inFlight){
     const flame=ctx.createLinearGradient(-10,0,-29,0);
     flame.addColorStop(0,'#fff');flame.addColorStop(.28,col);flame.addColorStop(1,'transparent');
     panel(flame,[-10,-2.3,-20,-1.7,-29+flk,0,-19,1.8,-10,2.3]);
     panel('#fff',[-10,-1.1,-21+flk,0,-10,1.1]);
    }
    panel(ink,[-8,-1.8,-12,-2.3,-12,2.3,-8,1.8]);
    ctx.fillStyle=col;ctx.fillRect(-12,-1.6,1,3.2);ctx.restore();
   }
   for(const side of [-1,1]){
    ctx.save();ctx.scale(1,side);
    panel(hull,guided?[-9,2,-14,9,-5,7,3,2]:[-9,1,-11,7,-7,7,0,2],1.1);
    panel(col,guided?[-12.6,8,-6,6.4,-9,5]:[-10,6.3,-7,6.3,-9,4]);
    ctx.restore();
   }
   panel(hull,[-10,-2.7,-5,-3.9,6,-3.9,11,-2.5,15,0,11,2.5,6,3.9,-5,3.9,-10,2.7],1.2);
   for(const x of [-7,-4]){
    ctx.fillStyle=ink;ctx.fillRect(x,-3.4,2,6.8);
    ctx.fillStyle=col;ctx.fillRect(x+.4,-2.9,1.2,4.6);
   }
   if(guided){
    ctx.shadowColor=col;ctx.shadowBlur=6;
    for(const [radius,color] of [[5,ink],[4,col],[3,'#9d146f'],[2+.6*Math.sin(age*10),'#fff']]){
     ctx.beginPath();ctx.arc(7,0,radius,0,TAU);ctx.fillStyle=color;ctx.fill();
    }
   }else{
    panel('#ffac39',[8,-3.5,15,0,8,3.5],.9);
    panel('#fff6ba',[8.6,-2.5,13,0,8.6,-.7]);
    panel('#18518b',[0,-1.3,4,-1.3,6,0,4,1.3,0,1.3,2,0]);
   }
  }else if(shape==='heavy_shell'){
   if(inFlight){
    ctx.fillStyle='rgba(255,115,35,0.85)';
    ctx.beginPath();ctx.arc(-9.5,0,4.2,0,TAU);ctx.fill();
   }
   // Rear stabilizer fins
   ctx.fillStyle='#242c38';
   ctx.beginPath();ctx.moveTo(-9,-3.5);ctx.lineTo(-11.5,-7);ctx.lineTo(-5,-4.4);ctx.closePath();ctx.fill();
   ctx.beginPath();ctx.moveTo(-9,3.5);ctx.lineTo(-11.5,7);ctx.lineTo(-5,4.4);ctx.closePath();ctx.fill();
   // Heavy armor-piercing body
   const sg=ctx.createLinearGradient(0,-4.8,0,4.8);
   sg.addColorStop(0,'#9eb2c9');sg.addColorStop(.45,'#3c4b5e');sg.addColorStop(1,'#171e28');
   ctx.fillStyle=sg;ctx.beginPath();ctx.roundRect(-8.5,-4.7,12,9.4,2.2);ctx.fill();
   // Hazard band
   ctx.fillStyle='#ffd24d';ctx.fillRect(.5,-4.7,2.6,9.4);
   // Explosive ballistic nose cap
   ctx.fillStyle=col;
   ctx.beginPath();ctx.moveTo(3.1,-4.7);ctx.quadraticCurveTo(9.8,-4,12.5,0);ctx.quadraticCurveTo(9.8,4,3.1,4.7);ctx.closePath();ctx.fill();
   ctx.fillStyle='#fff4d4';ctx.beginPath();ctx.ellipse(6.8,-1.5,2.6,.9,-.2,0,TAU);ctx.fill();
  }else if(shape==='pellet'||shape==='ap_round'){
   const long=shape==='ap_round';
   if(inFlight&&long){
    ctx.strokeStyle='rgba(255,255,255,0.45)';ctx.lineWidth=1.1;
    ctx.beginPath();ctx.moveTo(-3,-6.2);ctx.lineTo(11,0);ctx.lineTo(-3,6.2);ctx.stroke();
   }
   ctx.fillStyle='#2a3342';
   ctx.beginPath();ctx.moveTo(-7.5,-1.8);ctx.lineTo(-9.5,-4.6);ctx.lineTo(-4.2,-2);ctx.closePath();ctx.fill();
   ctx.beginPath();ctx.moveTo(-7.5,1.8);ctx.lineTo(-9.5,4.6);ctx.lineTo(-4.2,2);ctx.closePath();ctx.fill();
   const pg=ctx.createLinearGradient(0,-2.4,0,2.4);
   pg.addColorStop(0,'#fff6cc');pg.addColorStop(.5,col);pg.addColorStop(1,'#7a4110');
   ctx.fillStyle=pg;
   ctx.beginPath();ctx.moveTo(-7.5,-2.3);ctx.lineTo(2.5,-2.3);ctx.lineTo(long?11.5:9,0);ctx.lineTo(2.5,2.3);ctx.lineTo(-7.5,2.3);ctx.closePath();ctx.fill();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(long?7:5,0,1.3,0,TAU);ctx.fill();
  }else if(shape==='ion_bolt'||shape==='orbital'){
   // Sci-fi crackling plasma lance
   ctx.fillStyle='rgba(196,115,255,0.38)';
   ctx.beginPath();ctx.ellipse(0,0,13.5,5.2,0,0,TAU);ctx.fill();
   ctx.fillStyle=col;
   ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(-1,-3.4);ctx.lineTo(13.5,0);ctx.lineTo(-1,3.4);ctx.closePath();ctx.fill();
   ctx.fillStyle='#fff';
   ctx.beginPath();ctx.moveTo(-8,0);ctx.lineTo(0,-1.8);ctx.lineTo(10.5,0);ctx.lineTo(0,1.8);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#8efbff';ctx.lineWidth=1.2;
   ctx.beginPath();
   for(let x=-9;x<=9;x+=3){
    const y=Math.sin(x*.7+age*38)*3.6;
    x===-9?ctx.moveTo(x,y):ctx.lineTo(x,y);
   }
   ctx.stroke();
  }else if(shape==='drill'){
   // Bunker-buster spinning auger drill warhead
   if(inFlight){
    ctx.fillStyle='rgba(255,150,60,0.85)';
    ctx.beginPath();ctx.moveTo(-10,-2.6);ctx.lineTo(-18-flk,0);ctx.lineTo(-10,2.6);ctx.closePath();ctx.fill();
   }
   ctx.fillStyle='#8c202c';ctx.beginPath();ctx.roundRect(-10,-4.2,9.5,8.4,1.8);ctx.fill();
   ctx.fillStyle='#ffd04d';ctx.fillRect(-3,-4.2,2.2,8.4);
   // Conical steel drill head
   const dg=ctx.createLinearGradient(0,-4.5,0,4.5);
   dg.addColorStop(0,'#eef5fc');dg.addColorStop(.5,'#8b9db5');dg.addColorStop(1,'#323e4f');
   ctx.fillStyle=dg;
   ctx.beginPath();ctx.moveTo(-.8,-4.5);ctx.lineTo(12.8,0);ctx.lineTo(-.8,4.5);ctx.closePath();ctx.fill();
   // Animated spiral cutting flutes
   const ph=(age*22)%3.6;
   ctx.strokeStyle='#222c3a';ctx.lineWidth=1.5;
   for(let f=0;f<3;f++){
    const x0=-.2+f*3.4+(ph*.6);
    if(x0<10.5){
     const h=4.2*(1-x0/13);
     ctx.beginPath();ctx.moveTo(x0,-h);ctx.lineTo(x0+1.8,h);ctx.stroke();
    }
   }
  }else if(shape==='sonic'){
   // Trailing sonic boom wave arcs + gyro core
   ctx.strokeStyle='rgba(140,248,255,0.7)';ctx.lineWidth=1.7;
   for(const ox of [-5,-9.5]){
    ctx.beginPath();ctx.arc(ox,0,6.5,Math.PI*.68,Math.PI*1.32);ctx.stroke();
   }
   ctx.strokeStyle=col;ctx.lineWidth=1.8;
   ctx.beginPath();ctx.ellipse(1,0,7.2,3.4,age*8,0,TAU);ctx.stroke();
   ctx.beginPath();ctx.ellipse(1,0,7.2,3.4,-age*8+.9,0,TAU);ctx.stroke();
   ctx.fillStyle='#fff9c4';ctx.beginPath();ctx.arc(1,0,3.8,0,TAU);ctx.fill();
  }else if(shape==='napalm'){
   // Incendiary molten fire canister
   if(inFlight){
    ctx.fillStyle='rgba(255,100,25,0.72)';
    ctx.beginPath();ctx.moveTo(2,-5.2);ctx.quadraticCurveTo(-15,0,-17-flk,0);ctx.quadraticCurveTo(-15,0,2,5.2);ctx.arc(2,0,5.2,Math.PI*.5,-Math.PI*.5,true);ctx.fill();
   }
   ctx.fillStyle='#2b1816';
   ctx.beginPath();ctx.moveTo(-9,-4.5);ctx.lineTo(-6,-2.5);ctx.lineTo(-6,2.5);ctx.lineTo(-9,4.5);ctx.closePath();ctx.fill();
   ctx.beginPath();ctx.ellipse(1,0,7.5,4.8,0,0,TAU);ctx.fill();
   ctx.strokeStyle='#ffae38';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(-3,-2);ctx.lineTo(1,1.5);ctx.lineTo(5,-1.5);ctx.moveTo(0,1);ctx.lineTo(3,3.2);ctx.stroke();
   ctx.fillStyle='#fff099';ctx.beginPath();ctx.arc(5,0,1.8,0,TAU);ctx.fill();
  }else if(shape==='meteor'){
   // Blazing craggy volcanic asteroid
   const mg=ctx.createRadialGradient(1,0,1,0,0,11);
   mg.addColorStop(0,'rgba(255,230,120,0.9)');mg.addColorStop(.5,'rgba(255,75,40,0.55)');mg.addColorStop(1,'rgba(255,40,60,0)');
   ctx.fillStyle=mg;ctx.beginPath();ctx.ellipse(-2,0,12,7.5,0,0,TAU);ctx.fill();
   ctx.save();ctx.rotate(age*5);
   ctx.fillStyle='#2e181b';
   ctx.beginPath();
   for(let i=0;i<7;i++){
    const a=i*TAU/7,r=i%2?4.6:6.4;
    i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);
   }
   ctx.closePath();ctx.fill();
   ctx.strokeStyle='#ffbe4d';ctx.lineWidth=1.4;
   ctx.beginPath();ctx.moveTo(-3,-2);ctx.lineTo(1,0);ctx.lineTo(3.5,-2.5);ctx.moveTo(1,0);ctx.lineTo(0,3.8);ctx.stroke();
   ctx.restore();
  }else if(shape==='rock'||shape==='fire_rock'){
   const fire=shape==='fire_rock';
   if(fire&&inFlight){
    ctx.fillStyle='rgba(255,115,30,0.65)';
    ctx.beginPath();ctx.ellipse(-2,0,10.5,6.8,0,0,TAU);ctx.fill();
   }
   ctx.save();ctx.rotate(age*4);
   ctx.fillStyle=fire?'#4a2820':'#6e5c4e';
   ctx.beginPath();
   for(let i=0;i<7;i++){
    const a=i*TAU/7,r=i%2?4.5:6.5;
    i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);
   }
   ctx.closePath();ctx.fill();
   ctx.strokeStyle=fire?'#ffae42':'#c4b09b';ctx.lineWidth=1.3;ctx.stroke();
   ctx.restore();
  }else if(shape==='poison_arrow'||shape==='fire_arrow'){
   const fire=shape==='fire_arrow';
   ctx.fillStyle=fire?'#ff6a2b':'#39e65e';
   ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(-14,-4);ctx.lineTo(-7,-1.2);ctx.lineTo(-7,1.2);ctx.lineTo(-14,4);ctx.closePath();ctx.fill();
   ctx.fillStyle='#c9935b';ctx.fillRect(-9.5,-1.1,16,2.2);
   ctx.fillStyle=fire?'#ffe075':'#9effa8';
   ctx.beginPath();ctx.moveTo(6,-3.2);ctx.lineTo(13,0);ctx.lineTo(6,3.2);ctx.closePath();ctx.fill();
  }else if(shape==='carrot'||shape==='big_carrot'){
   const sc=shape==='big_carrot'?1.28:1;
   ctx.save();ctx.scale(sc,sc);
   // Green carrot leaves at tail
   ctx.fillStyle='#4cd964';
   ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(-12,-4.5);ctx.lineTo(-9,0);ctx.lineTo(-13,0);ctx.lineTo(-9,0);ctx.lineTo(-12,4.5);ctx.closePath();ctx.fill();
   ctx.fillRect(-11.5,-1.2,5,2.4);
   // Orange tapered carrot body + stripes
   const cg=ctx.createLinearGradient(0,-4.2,0,4.2);
   cg.addColorStop(0,'#ffc66e');cg.addColorStop(.5,'#ff7e1f');cg.addColorStop(1,'#a83d07');
   ctx.fillStyle=cg;
   ctx.beginPath();ctx.moveTo(-7,-3.8);ctx.quadraticCurveTo(3,-3.8,11.5,0);ctx.quadraticCurveTo(3,3.8,-7,3.8);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#7a2804';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(-2,-2.5);ctx.lineTo(-2,1.2);ctx.moveTo(3,-2);ctx.lineTo(3,1.5);ctx.stroke();
   ctx.restore();
  }else if(shape==='gas'){
   ctx.fillStyle='rgba(110,255,90,0.32)';ctx.beginPath();ctx.arc(0,0,8.5,0,TAU);ctx.fill();
   ctx.fillStyle='#2a3b28';ctx.beginPath();ctx.roundRect(-7,-4,14,8,3.5);ctx.fill();
   ctx.fillStyle='#79ff5e';ctx.fillRect(-3,-4,6,8);
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,1.6,0,TAU);ctx.fill();
  }else if(shape==='mine'){
   ctx.save();ctx.rotate(age*3);
   ctx.fillStyle='#2d3440';ctx.strokeStyle='#a8b8cc';ctx.lineWidth=1.2;
   for(let i=0;i<6;i++){
    const a=i*TAU/6;
    ctx.beginPath();ctx.moveTo(Math.cos(a)*4,Math.sin(a)*4);ctx.lineTo(Math.cos(a)*8.2,Math.sin(a)*8.2);ctx.stroke();
   }
   ctx.beginPath();ctx.arc(0,0,5.2,0,TAU);ctx.fill();ctx.stroke();
   ctx.fillStyle=Math.sin(age*16)>0?'#ff3b52':'#ff9aa6';
   ctx.beginPath();ctx.arc(0,0,2.2,0,TAU);ctx.fill();
   ctx.restore();
  }else if(shape==='lightning'||shape==='ion_storm'){
   const st=shape==='ion_storm';
   ctx.fillStyle=st?'rgba(180,120,255,0.45)':'rgba(100,235,255,0.42)';
   ctx.beginPath();ctx.arc(0,0,st?9.5:7.5,0,TAU);ctx.fill();
   ctx.strokeStyle='#fff';ctx.lineWidth=1.5;
   ctx.beginPath();
   for(let i=0;i<4;i++){
    const a=age*9+i*TAU/4;
    ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*(st?9:7),Math.sin(a)*(st?9:7));
   }
   ctx.stroke();
   ctx.fillStyle='#e6fbff';ctx.beginPath();ctx.arc(0,0,st?4.2:3.2,0,TAU);ctx.fill();
  }else if(shape==='water_orb'||shape==='tidal'){
   const td=shape==='tidal';
   const wg=ctx.createRadialGradient(1,-1,1,0,0,td?8.5:6.8);
   wg.addColorStop(0,'#fff');wg.addColorStop(.45,col);wg.addColorStop(1,'#0d4c8a');
   ctx.fillStyle=wg;
   ctx.beginPath();ctx.moveTo(-9,0);ctx.quadraticCurveTo(0,-6.5,td?9:7.5,0);ctx.quadraticCurveTo(0,6.5,-9,0);ctx.fill();
   ctx.fillStyle='rgba(255,255,255,0.75)';ctx.beginPath();ctx.arc(2.5,-1.5,1.5,0,TAU);ctx.fill();
  }else if(shape==='wind_blade'||shape==='cyclone'){
   const cy=shape==='cyclone';
   ctx.save();ctx.rotate(age*(cy?14:10));
   ctx.strokeStyle=col;ctx.lineWidth=cy?2.4:2;
   ctx.beginPath();ctx.arc(0,0,cy?7.5:6,0,Math.PI*1.35);ctx.stroke();
   ctx.beginPath();ctx.arc(0,0,cy?4.5:3.5,Math.PI*.6,Math.PI*1.9);ctx.stroke();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,2,0,TAU);ctx.fill();
   ctx.restore();
  }else if(shape==='tele'){
   ctx.strokeStyle='#7efcff';ctx.lineWidth=1.6;
   ctx.beginPath();ctx.ellipse(0,0,8,3.4,age*7,0,TAU);ctx.stroke();
   ctx.beginPath();ctx.ellipse(0,0,8,3.4,-age*7+1.1,0,TAU);ctx.stroke();
   ctx.fillStyle='#e0ffff';
   ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(0,-4);ctx.lineTo(-6,0);ctx.lineTo(0,4);ctx.closePath();ctx.fill();
  }else if(shape==='ember'){
   ctx.fillStyle='rgba(255,105,30,0.85)';
   ctx.beginPath();ctx.moveTo(-7,0);ctx.quadraticCurveTo(0,-4,4.5,0);ctx.quadraticCurveTo(0,4,-7,0);ctx.fill();
   ctx.fillStyle='#fff4a8';ctx.beginPath();ctx.arc(1.5,0,2,0,TAU);ctx.fill();
  }else{
   // Default 'shell': classic brass-and-steel pointed artillery shell
   if(inFlight){
    ctx.fillStyle='rgba(255,175,65,0.82)';
    ctx.beginPath();ctx.arc(-8.2,0,3.1,0,TAU);ctx.fill();
   }
   const cg=ctx.createLinearGradient(0,-3.6,0,3.6);
   cg.addColorStop(0,'#dce8f5');cg.addColorStop(.48,'#5b6e85');cg.addColorStop(1,'#1e2733');
   ctx.fillStyle=cg;
   ctx.beginPath();ctx.moveTo(-8,-2.6);ctx.lineTo(-5.5,-3.6);ctx.lineTo(2.5,-3.6);ctx.lineTo(2.5,3.6);ctx.lineTo(-5.5,3.6);ctx.lineTo(-8,2.6);ctx.closePath();ctx.fill();
   // Copper driving band
   ctx.fillStyle='#e08a44';ctx.fillRect(-3.4,-3.7,1.8,7.4);
   // Pointed golden-orange HE warhead ogive
   ctx.fillStyle=col;
   ctx.beginPath();ctx.moveTo(2.5,-3.6);ctx.quadraticCurveTo(8.5,-3.1,11.2,0);ctx.quadraticCurveTo(8.5,3.1,2.5,3.6);ctx.closePath();ctx.fill();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(6,-1.1,2.2,.75,-.18,0,TAU);ctx.fill();
  }
  ctx.restore();
 }

 // Commercial Mecha Tank Renderer (6 distinct vehicles + Titan Dreadnought Boss)
 // Each crew's equipment is visible at both battle and hangar scale.
 const crews={
  cannon:['성벽','정지 사격 +10%'],
  missile:['정찰','이동 후 위력 +9%'],
  multi:['속사','이동 연료 20% 절약'],
  laser:['광학','저각 30° 이하 +12%'],
  bungee:['굴착','폭발 반경 +12%'],
  meteor:['화로','고각 65° 이상 +12%'],
  catapult:['활공','고각 60° 이상 +15%'],
  crossbow:['숲지기','이동 후 위력 +10%'],
  carrot:['뿌리','밀림 50% 감소'],
  duke:['철벽','간접 피해 20% 감소'],
  minelander:['탐사','이동 연료 25% 절약'],
  supertank:['중갑','밀림 65% 감소'],
  ion:['전하','강풍 6 이상 위력 +12%'],
  poseidon:['파도','낙하 피해 면역'],
  secwind:['질풍','강풍 6 이상 연료 절반']
 };
 function shotBoost(t,a){
  const moved=!t.held&&t.maxFuel-t.fuel>1;
  switch(t.spec.id){
   case 'cannon':return !moved?1.1:1;
   case 'missile':return moved?1.09:1;
   case 'laser':return a<=30?1.12:1;
   case 'meteor':return a>=65?1.12:1;
   case 'catapult':return a>=60?1.15:1;
   case 'crossbow':return moved?1.1:1;
   case 'ion':return Math.abs(run.wind)>=6?1.12:1;
   default:return 1;
  }
 }
 // Side elevation. All attachments use the same world-space pivot as aim().
 function drawTankUnit(c,spec,opts){
  const {facing=1,tilt=0,ang=45,recoil=0,hitFlash=0,boss=false,team=0,now=0,id=0,ammo=0,travel=0}=opts;
  const type=boss?'titan':spec.id;
  const {col,dark,trim}=boss?{col:'#e43e42',dark:'#701e32',trim:'#ffa772'}:spec;
  const ink='#080f1d',steel='#495d72',edge='#bdcfe0',black='#142335',white='#f6fbff';
  const light=team?'#ff5263':'#38e6ff',brass='#e8a849';
  const clock=now*3+id,pulse=.5+.5*Math.sin(clock);
  const detail=!!opts.detail;
  const pose=gunPose(spec,boss,tilt,facing,ang);
  const ancient=spec.era===0&&!boss,air=spec.hover&&!boss;
  const lift=air?-2.5+Math.sin(clock)*1.1:0;
  const metal=(top,bottom,...colors)=>{
   const gradient=c.createLinearGradient(0,top,0,bottom);
   colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v));
   return gradient;
  };
  const path=pts=>{
   c.beginPath();c.moveTo(pts[0],pts[1]);
   for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  };
  const finish=(color,border,width)=>{
   if(color){c.fillStyle=color;c.fill()}
   if(border){c.strokeStyle=border;c.lineWidth=detail?width*.8:width;c.stroke()}
  };
  const plate=(color,pts,border=ink,width=.75)=>{
   path(pts);c.closePath();finish(color,border,width);
  };
  const line=(color,width,...pts)=>{path(pts);finish(null,color,width)};
  const box=(color,x,y,w,h,r=0,border=null,width=.55)=>{
   c.beginPath();c.roundRect(x,y,w,h,r);finish(color,border,width);
  };
  const disc=(color,x,y,r,border=null,width=.55)=>{
   c.beginPath();c.arc(x,y,r,0,TAU);finish(color,border,width);
  };
  const lamp=(x,y,w,color)=>{
   box(ink,x-.6,y-.5,w+1.2,2.2,.65);
   box(color,x,y,w,1.2,.42);
   box(white,x+.12,y+.14,w*.65,.38,.15);
  };
  const wheel=(x,r,spokes=false)=>{
   c.save();c.translate(x,-r);c.rotate(travel/r);
   disc(ink,0,0,r);
   disc(spokes?'#59341f':black,0,0,r*.81,spokes?brass:steel,.5);
   if(detail||spokes){
    const n=spokes?8:6;
    for(let i=0;i<n;i++){
     c.rotate(TAU/n);
     line(spokes?'#dc984b':steel,spokes?.9:.48,r*.27,0,r*.75,0);
    }
   }
   disc(ink,0,0,r*.42,spokes?brass:edge,.32);
   disc(spokes?brass:steel,0,0,r*.23);c.restore();
  };
  const track=(x,length,count)=>{
   c.save();c.translate(x,0);
   const a=length*.5;
   plate(black,[-a,-7,-a+3,-10,a-3,-10,a,-7,a-1,-3,a-5,0,4-a,0,1-a,-3],ink,1.1);
   line(steel,.65,1-a,-6,2-a,-3,5-a,-.5,a-5,-.5,a-2,-3,a-1,-6);
   const step=(length-7)/count;
   for(let i=0;i<count;i++){
    const wx=-a+3.5+(i+.5)*step;
    c.save();c.translate(0,-.8);wheel(wx,Math.min(3.6,step*.47));c.restore();
   }
   if(detail)for(let i=-a+4+travel%2.2;i<a-4;i+=2.2)box('#738494',i,-.7,1.2,.68,.12);
   c.restore();
  };
  c.save();c.lineCap='round';c.lineJoin='round';
  c.fillStyle='#03091870';c.beginPath();c.ellipse(0,.1,boss?27:19,3.3,tilt,0,TAU);c.fill();
  c.save();c.translate(0,lift);c.rotate(tilt);
  const sc=boss?1.42:1;c.scale(sc*facing,sc);
  const hull=metal(-17,-6,trim,col,dark,black);
  const gunmetal=metal(-19,-7,edge,steel,black,ink);
  const wood=metal(-17,-6,'#ffc579','#98502a','#462222');
  if(air||type==='ion'){
   const glow=type==='laser'?'#ed97ff':light;
   const wash=metal(-7,2,glow,'transparent');
   c.globalAlpha=.4+.24*pulse;
   plate(wash,[-14,-6,13,-6,18,2,-18,2],null);c.globalAlpha=1;
   for(const x of [-10,6]){
    box(ink,x-3,-9,10,5,2);lamp(x-2,-5.8,8,glow);
   }
  }else if(type==='secwind'){
   for(let i=0;i<6;i++){
    const side=i<3?-1:1,k=i%3,phase=i*Math.PI+travel*.28+clock*.5;
    const x=side*(6+k*6),y=-9-k*.9+Math.sin(phase);
    const foot=x+side*1.5+Math.cos(phase)*1.5;
    const pts=[side*4,-13,x,y,foot,-1.5+Math.min(0,Math.sin(phase)*2)];
    line(ink,4,...pts);line(k===1?steel:col,2.1,...pts);
    disc(black,x,y,1.7,edge);disc(col,x,y,.75);line(ink,1.6,foot-1,pts[5],foot+1,pts[5]);
   }
  }else if(type==='multi'){
   for(const x of [-13,-2,12])wheel(x,5.5);
  }else if(ancient){
   box(wood,-16,-11,32,6,1,ink);
   for(const x of [-10,10])wheel(x,type==='cannon'?7.1:6.1,true);
  }else if(['titan','minelander','supertank'].includes(type)){
   track(-10,19,3);track(10,19,3);
  }else track(0,type==='duke'?39:36,5);
  // The silhouette is defined by the load-bearing deck, not a shared cockpit.
  if(ancient){
   plate(wood,[-16,-11,-11,-15,11,-15,16,-10,12,-8,-13,-8]);
   for(const x of [-12,10])box(brass,x,-14,2,5,.3,ink);
   if(type==='catapult'){
    line(ink,4,-13,-11,-7,-24,5,-11);line('#df954f',2,-13,-11,-7,-24,5,-11);
    line('#ffdfa3',.65,-7,-24,10,-11);
    box(brass,-9,-26,4,4,1,ink);
   }
   if(type==='crossbow'){
    for(let i=0;i<3;i++){
     line('#d5bc83',.8,-13+i*2,-12,-18+i*2,-21);
     line(col,1.5,-18+i*2,-21,-19+i*2,-24);
    }
    box(steel,-16,-17,8,6,1,ink);
   }
  }else if(air||type==='ion'||type==='secwind'){
   if(type==='poseidon'){
    for(let i=0;i<3;i++)plate(i===0?col:steel,[-14+i*4,-12,-21+i*4,-23+i*2,-7+i*4,-15]);
    plate(hull,[-20,-13,-12,-17,6,-17,21,-12,15,-7,-7,-6]);
    plate(white,[-13,-11,1,-10,18,-12,12,-8,-6,-7],null);
   }else if(type==='ion'){
    c.save();c.translate(-10,-20);c.rotate(Math.sin(clock)*.16);
    for(const r of [8,5]){
     c.strokeStyle=r===8?ink:col;c.lineWidth=2;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
    }
    disc(white,0,0,2+pulse,col);c.restore();
    plate(hull,[-18,-15,10,-16,16,-10,7,-6,-10,-7]);
   }else{
    plate(hull,[-20,-17,-10,-14,5,-16,21,-10,12,-6,-6,-7,-16,-10]);
    plate(edge,[-19,-16,-8,-13,17,-10,6,-9,-12,-11],null);
    if(type==='laser')plate(hull,[-16,-12,-19,-25,-13,-24,-5,-12]);
   }
   line(ink,2,-8,-8,8,-8,14,-10);line(col,.85,-8,-8,8,-8,14,-10);
  }else{
   const heavy=['duke','titan','supertank','minelander'].includes(type);
   const length=heavy?20:18;
   plate(gunmetal,[-length,-9,-length+1,-15,-8,-17,10,-16,length,-12,length-2,-7,-14,-6]);
   plate(hull,[-length,-12,-15,-16,9,-16,length,-12,length-3,-9,-16,-9]);
   plate(trim,[-16,-15.5,8,-15.5,length-1,-12,8,-14,-17,-14],null);
   plate(dark,[8,-14,length-1,-12,length-3,-9,5,-9],null);
   for(let i=-14;i<=7;i+=7){
    plate(i===-7?gunmetal:hull,[i,-12,i+6,-12,i+5,-7.5,i-1,-7.5],ink,.45);
    if(detail)line('#ffffff85',.32,i,-11.5,i+4.8,-11.5);
   }
   lamp(12,-12,3,white);
   if(type==='missile'||type==='multi'){
    plate(hull,[5,-14,6,-20,12,-20,18,-14]);
    plate(black,[8,-19,12,-19,15,-15,8,-15],ink,.45);
    line(light,.65,9,-18.6,12,-18.6,14,-16);
    box(steel,-17,-18,11,4,1,ink);
    for(let i=0;i<4;i++)line(ink,.9,-15+i*2,-17,-15+i*2,-15);
   }
   if(type==='duke'||type==='carrot'){
    plate(hull,[-15,-15,-11,type==='duke'?-21:-18,7,-19,15,-14]);
    for(let i=0;i<2;i++)box(steel,-18+i*3,-19-i*2,2.5,6+i*2,.5,ink);
   }
   if(type==='minelander'){
    for(let i=0;i<3;i++){disc(black,-16+4*i,-17,2.7,col);disc('#ff5252',-16+4*i,-17,1)}
   }
   if(type==='bungee'||type==='minelander'){
    line(ink,3,8,-9,19,-6);
    plate(gunmetal,[15,-16,19,-16,21,-5,24,-2,17,-2,14,-7]);
    line(col,1.6,16,-15,18,-6,21,-3);
    for(let i=0;i<3;i++)line(ink,.9,16,-14+i*3,19,-13+i*3);
   }
   if(type==='meteor'||type==='titan'){
    for(let i=0;i<3;i++){
     box(black,-18+i*4,-24+i*2,3.8,10-i*2,.7,ink);
     box('#ff8e42',-17+i*4,-23+i*2,1.8,4,.4);
    }
   }
   if(type==='supertank')for(let i=0;i<3;i++)plate(hull,[-16+i*4,-14,-19+i*5,-26+i*2,-8+i*4,-14]);
  }
  if(detail){
   if(ancient){
    line('#ecc88d',.5,-14,-11,13,-11);
    for(const x of [-11,-5,5,11])disc('#231520',x,-10,.44);
   }else if(!air&&type!=='ion'&&type!=='secwind'){
    for(const x of [-14,-7,0,7]){
     line('#040e21',.44,x,-8,x+5,-8);
     for(const u of [x+.5,x+4])disc('#d1dce8',u,-10.8,.31);
    }
    for(const x of [9,11,13])line('#101b2d',.8,x,-9.5,x+1,-11);
    line(edge,.48,-13,-14,4,-14);
    box('#ab3130',-17,-11,2.4,1.3,.3,ink,.32);
   }else{
    line(white,.4,-11,-11,-4,-9,6,-9);
    for(const x of [-6,-3,0,3])box(ink,x,-12,1.6,1,.2);
   }
  }
  c.restore();
  // Articulated weapon assembly. Pivot stays fixed through recoil.
  c.save();c.translate(pose.x,pose.y);c.scale(facing,1);
  c.rotate(-pose.rad-(type==='catapult'?.68*Math.sin(Math.PI*recoil):0));
  c.translate(-recoil*4,0);
  const tube=metal(-4,4,edge,'#668198','#273547',ink);
  const enamel=metal(-6,6,trim,col,dark);
  const hot=ammo?'#ff765c':brass;
  if(type==='missile'){
   plate(tube,[-9,1,21,1,18,4,-7,4]);
   line(col,1,-4,2.5,17,2.5);
   if(!recoil){
    plate(steel,[-6,-3,-8,-10,-5,-10,2,-4]);
    plate(metal(-7,1,white,'#c5d9e5','#486585'),[-6,-6,14,-6,24,-2.5,14,1,-6,1]);
    plate(enamel,[12,-6,16,-5.5,24,-2.5,16,.5,12,1]);
    for(const x of [-5,6,8])box(black,x,-6,1.3,7);
    lamp(0,-4,4,ammo?'#ff78ff':light);
   }
  }else if(type==='multi'||type==='supertank'||boss){
   const l=boss?29:24;
   plate(enamel,[-6,-6,0,-8,l-4,-8,l,-5,l,6,-4,6]);
   box(black,1,-5,l-10,9,1,ink);
   for(let i=0;i<3;i++)box(i===1?col:steel,2,-4+i*2.8,l-12,1.4,.4);
   box(tube,l-10,-6,11,13,1.7,ink);
   for(let i=0;i<9;i++){
    const x=l-8+i%3*3.5,y=-3.3+Math.floor(i/3)*3.7;
    disc(ink,x,y,1.52,edge,.32);disc(ammo||i%3===2?hot:steel,x,y,.84);
   }
  }else if(type==='catapult'){
   line('#ffd694',.6,-7,-4,19,-4);
   box('#98502b',-10,-2,31,4,.7,ink);line('#ffd181',.7,-8,-1,18,-1);
   for(const x of [-8,8,15])box(brass,x,-2.5,2,5,.4,ink);
   plate(tube,[16,-4,19,0,24,-3,23,3,17,4,14,1]);
   if(!recoil)plate(ammo?'#ff833e':metal(-10,1,'#e6d7bb','#544944'),[14,-5,16,-10,21,-10,24,-6,22,-1,17,0]);
  }else if(type==='crossbow'){
   line('#fbe4b0',.65,10,-9,4+recoil*8,0,10,9);
   box('#975332',-12,-1.6,33,3.2,.5,ink);
   line(ink,3,9,-10,15,-5,16,0,15,5,9,10);
   line(brass,1.6,9,-10,15,-5,16,0,15,5,9,10);
   line(white,1,1,0,22,0);
   plate(ammo?'#8eff71':trim,[18,-2.6,25,0,18,2.6,19,0]);
  }else if(type==='bungee'){
   box(tube,2,-4,10,8,1,ink);
   for(let i=0;i<5;i++){
    const x=7+i*3.2,h=5.5-i;
    plate(i%2?tube:enamel,[x,-h,x+6,-h+2,x+5,h-1,x-1,h]);
   }
  }else if(type==='cannon'||type==='meteor'||type==='minelander'){
   const fire=type==='meteor';
   box(tube,-5,-5,28,10,3,ink);
   for(const x of [6,17,21])box(fire?enamel:metal(-6,6,'#fff5b2',brass,'#774228'),x,-6,2.7,12,.7,ink);
   for(let i=0;i<3;i++)line(fire?'#ff9c42':ink,1.2,10+i*2.4,-2,10+i*2.4,2);
   box(ammo?'#ff5847':ink,23,-4.5,1.5,9,.4);
  }else if(type==='laser'||type==='ion'||type==='secwind'||type==='poseidon'){
   for(const side of [-1,1]){
    c.save();c.scale(1,side);
    const l=type==='poseidon'?19:type==='ion'?16:24;
    plate(enamel,[1,1,12,2,l,4,l-5,6,3,5]);
    line(white,.62,6,2.6,l-1,4.3);c.restore();
   }
   line(ink,3,3,0,19,0);line(col,1.8,3,0,19,0);
   if(type==='secwind'||type==='ion'){
    disc(black,17,0,6,edge,.6);disc(col,17,0,4.4);
    disc(white,17,0,2+pulse);disc(ink,17,0,1.1);
   }else{
    disc(white,20,0,1.5+pulse,ammo?'#ff7bff':col,1.1);
   }
  }else{
   box(tube,-3,-2.2,26,4.4,.6,ink);
   line(white,.52,4,-1.6,22,-1.6);
   box(enamel,8,-3,4,6,.4,ink);box(tube,19,-3,6,6,.6,ink);
   line(ink,1,21,-1,21,1);line(ink,1,23,-1,23,1);
  }
  c.restore();

  c.translate(pose.x,pose.y);c.rotate(tilt);c.scale(sc*facing,sc);
  const turret=metal(-8,5,trim,col,dark,black);
  const armor=metal(-8,4,'#b7cada','#607c90','#2a3c52','#0a1728');
  if(ancient){
   if(type==='cannon'){
    plate(tube,[-11,3,-8,-5,-2,-7,7,-3,10,4,-9,5]);
    line(brass,.65,-10,3,-7,-4,-2,-6,6,-3);
   }
   disc(wood,0,0,5,ink);disc(black,0,0,4,brass,.65);
   for(let i=0;i<6;i++)disc(brass,3*Math.cos(i*TAU/6),3*Math.sin(i*TAU/6),.38);
   disc(brass,0,0,1.8);line(white,.45,-1,-.8,1,-.8);
   if(detail)for(let i=-9;i<=9;i+=3)disc('#ffdfa4',i,5,.3);
  }else if(type==='missile'||type==='multi'){
   plate(armor,[-10,-1,-6,-5,0,-6,6,0,4,4,-10,4]);
   disc(ink,0,0,4.3,edge,.45);disc(steel,0,0,3.1);disc(col,0,0,1.85);
   line(white,.6,-1,-1,1,-1);
   line(ink,2.4,-14,2,-5,-1);line(edge,1,-14,2,-5,-1);
   lamp(-10,2,4,light);
  }else if(type==='duke'){
   plate(turret,[-16,3,-12,-5,4,-6,14,3]);
   plate(dark,[-12,-4,2,-5,-1,2,-14,2],ink,.35);
   box(black,-10,-6.6,6,1.8,.35);line(trim,.48,-12,-5,4,-6,13,2);
   for(let i=0;i<3;i++)line(edge,.48,3+i*2,-3+i,1+i*2,2);
   lamp(-11,-3,5,light);
  }else if(type==='meteor'){
   plate(armor,[-11,-4,-3,-8,6,-5,6,4,-8,4]);
   for(let i=0;i<4;i++){
    const x=-8+i*3;
    plate(i===3?turret:tube,[x,-4,x+3,-5,x+4,2,x+1,3],ink,.5);
    line('#ff8842',.8,x+1.7,-2,x+2.2,.7);
   }
   lamp(-6,3,5,light);
  }else if(type==='bungee'||type==='minelander'){
   plate(turret,[-10,2,-9,-6,-3,-9,4,-7,9,2]);
   plate(black,[-7,-5,-3,-8,3,-6,5,-3,-6,-3]);
   line('#a1ebff',.55,-5,-5,-2,-7,2,-6);
   for(let i=0;i<4;i++)line(brass,1,-7+i*3,2,-5+i*3,0);
   lamp(-4,3,4,light);
  }else if(type==='laser'||type==='poseidon'||type==='secwind'){
   if(type==='poseidon'){
    c.beginPath();c.moveTo(-16,0);c.bezierCurveTo(-9,-11,4,-10,13,-1);
    c.quadraticCurveTo(5,6,-12,3);c.closePath();finish(turret,ink,.9);
    line(trim,1,-11,1,-4,2,9,0);
    for(let i=0;i<3;i++)line(black,1,-9+i*2,-2,-8+i*2,0);
   }else if(type==='laser'){
    plate(turret,[-14,-7,-2,-6,13,1,6,4,-10,3]);
    plate(black,[-12,-5,-4,-5,10,1,-6,0]);
    line(trim,.8,-8,-4,0,-2,5,0);
   }else{
    plate(turret,[-10,2,-9,-6,-2,-10,5,-8,9,1,1,4]);
    plate(black,[-8,-4,-3,-8,4,-6,6,-3,-5,0]);
    for(let i=0;i<3;i++)line(col,1,-4+i*3,-4,-3+i*3,-2);
   }
   lamp(0,-3,5,light);
  }else{
   const h=type==='carrot'?6:8;
   plate(turret,[-14,-h+1,-8,-h-1,3,-h,9,-2,7,3,-10,3]);
   plate(armor,[-14,-h+1,-7,-h+1,-4,2,-12,2]);
   plate(dark,[3,-h,9,-2,7,3,3,1],ink,.4);
   line('#ffffffad',.43,-13,-h+1,-7,-h,3,-h+1,7,-3);
   box(black,-7,-h-2.6,7,2,.4,ink);
   lamp(-6,-h-2.1,4,light);
   if(type==='ion'){
    disc(black,0,-1,4.5,trim);disc(col,0,-1,3.2);disc(white,0,-1,1.6+pulse);
   }else{
    box(armor,3,-5,4,7,.7,ink);
    if(detail){
     c.save();c.translate(-2,-2.7);c.scale(facing,1);c.textAlign='center';c.textBaseline='middle';
     c.fillStyle='#f6fafc';c.font='bold 3.5px monospace';c.fillText(spec.code.slice(-2),0,0);c.restore();
    }
   }
   for(let i=0;i<3;i++)line(ink,.7,-12+i*1.6,-3,-11+i*1.6,0);
  }
  if(hitFlash>0){
   c.globalAlpha=cl(hitFlash*3,0,.9);
   line(white,2,-12,4,0,-6,9,2);
   disc(white,1,0,4);
  }
  c.restore();
 }

 function paintWarheadBadge(canvas,w,isTele=false){
  if(!canvas||!w)return;
  const cw=canvas.clientWidth||38,ch=canvas.clientHeight||22,r=window.hanpanDpr(2,devicePixelRatio||1);
  canvas.width=Math.round(cw*r);canvas.height=Math.round(ch*r);
  const c=canvas.getContext('2d');
  c.setTransform(r,0,0,r,0,0);
  c.clearRect(0,0,cw,ch);
  c.save();
  c.translate(cw*.52,ch*.52);
  c.scale(.95,.95);
  drawWarhead(c,isTele?'tele':w.shape,w.col,w.trail,1.2,true);
  c.restore();
 }

 // Prepare terrain once per selection. The first battle uses exactly this surface.
 let inspected=-1,previewTerrain=null,overview=false;
 function prepareField(){
  const stage=d.mode==='campaign'?d.stage:-1;
  const map=stage<0?d.map:STAGES[stage].map;
  if(previewTerrain?.map!==map||previewTerrain.stage!==stage){
   previewTerrain={map,stage,heights:makeTerrain(map,stage<0?rnd(10):stage*1.37)};
  }
  return MAPS[map];
 }
 // Illustrative loop in the hangar, isolated from the live collision mask.
 function showVolley(c,w,width,height,time){
  const n=countShots(w),base=height*.58;
  c.save();c.lineWidth=1.5;c.strokeStyle='#4e7095';
  c.beginPath();c.moveTo(0,base+9);c.lineTo(width,base+9);c.stroke();
  for(let j=0;j<n;j++){
   const k=j-(n-1)/2,t=time-(w.burst?j*.12:0);
   if(t<0)continue;
   const end=width*(.78+(w.spread||w.meteor?k*.04:0));
   const pos=u=>[width*.09+(end-width*.09)*u,base-height*.98*u*(1-u)+(w.wave?Math.sin(u*14+j*TAU/n)*height*.08:k*height*.12*u*(1-u))];
   if(t<1){
    const [x,y]=pos(t),[a,b]=pos(t-.07);
    c.strokeStyle=w.col;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();
    c.save();c.translate(x,y);c.rotate(Math.atan2(y-b,x-a));
    const size=n>4?.5:n>1?.72:1.1;c.scale(size,size);
    drawWarhead(c,w.shape,w.col,w.trail,t,true);c.restore();
   }else{
    c.fillStyle=w.col;c.strokeStyle=w.col;
    if(w.isMine){c.fillRect(end-5,base+4,10,5);continue}
    if(w.orbital)c.fillRect(end-2,0,t<1.5?1:5,base);
    for(let h=0;h<(w.chain||1);h++){
     const u=t-1-h*.14-(w.orbital?.5:0);
     if(u<0||u>.58)continue;
     c.globalAlpha=1-u/.58;c.beginPath();c.arc(end,base+h*5,3+w.rad*u,0,TAU);c.stroke();c.globalAlpha=1;
    }
   }
  }
  c.restore();
 }
 function pickTank(){
  const pool=TANKS.map((_,i)=>i).filter(i=>i!==goldIndex);
  return Math.random()<.03?goldIndex:pool[ri(0,pool.length-1)];
 }
 function compareTanks(sel){
  const panel=document.createElement('section');
  panel.className='ft-compare';
  panel.innerHTML=`<header><b>전차 비교 · ${sel.name} 기준</b><button>닫기 ✕</button></header>
   <p>고대 → 미래 → 현대 → 근대 → 고대　유리 ×1.1 · 같은 계열 ×0.8 · 특수 계열은 중립</p>
   <p>지연이 낮을수록 다음 차례가 빠릅니다. 특수탄 +80 · 추가 사격 +100 · 무작위 선택 시 슈퍼탱크 3%</p>
   <table><thead><tr><th>전차</th><th>체력</th><th>방어</th><th>기동</th><th>포각</th><th>지연</th><th>내 공격</th><th>특수탄</th></tr></thead>
   <tbody>${TANKS.map(t=>`<tr class="${sel===t?'selected':''}"><td style="color:${t.col}">${t.name}</td><td>${t.hp}</td><td>${t.defense}</td><td>${t.move}</td><td>${t.minAng}~${t.maxAng}°</td><td>${t.delay}</td><td>×${affinity(sel,t)}</td><td>${t.w1.name}</td></tr>`).join('')}</tbody></table>`;
  sheetEl.append(panel);
  panel.querySelector('button').onclick=()=>panel.remove();
 }
 let inspectAt=0;
 function drawHangarPreview(nowSec){
  if(!hangarCv||state!=='menu')return;
  const cw=hangarCv.clientWidth||240,ch=hangarCv.clientHeight||106;
  if(!cw||!ch)return;
  const r=window.hanpanDpr(2,devicePixelRatio||1);
  if(hangarCv.width!==Math.round(cw*r)||hangarCv.height!==Math.round(ch*r)){
   hangarCv.width=Math.round(cw*r);hangarCv.height=Math.round(ch*r);
  }
  const c=hangarCv.getContext('2d');
  c.setTransform(r,0,0,r,0,0);
  c.clearRect(0,0,cw,ch);

  const slots=lobbySlots(),curSlot=slots[cl(draftSlot,0,slots.length-1)],spec=TANKS[curSlot.tank];
  if(inspected>=0){
   const w=inspected?spec.w1:spec.w0;
   const tick=(nowSec-inspectAt)%4;
   if(tick>1.6){showVolley(c,w,cw,ch,tick-1.6);return}
   c.save();c.translate(cw*.54,ch*.45+Math.sin(nowSec*3)*2);
   const halo=c.createRadialGradient(0,0,0,0,0,cw*.44);
   halo.addColorStop(0,w.col);halo.addColorStop(1,'transparent');
   c.fillStyle=halo;c.globalAlpha=.38;c.fillRect(-cw,-ch,cw*2,ch*2);
   c.rotate(-.16);
   for(let i=0;i<14;i++){
    c.globalAlpha=.13+i%4*.05;c.fillStyle=w.trail;
    c.fillRect(cw*(.5-((nowSec*.58+i*.381)%1)),ch*(i-7)*.032,10+i*2,1);
   }
   c.globalAlpha=1;
   const scale=Math.min(cw/54,ch/38);
   c.scale(scale,scale);drawWarhead(c,w.shape,w.col,w.trail,nowSec,true);
   c.restore();return;
  }
  const isRed=curSlot.team===1;
  // Keep sky features round regardless of the panel's aspect ratio.
  c.save();
  const unit=ch/400;
  c.scale(unit,unit);
  drawBackdrop(c,Math.round(cw/unit),400,previewTerrain.map,nowSec);
  c.restore();
  if(overview)return;
  const shade=c.createLinearGradient(0,0,0,ch);
  shade.addColorStop(0,'#031328ea');shade.addColorStop(.26,'#0313281a');
  shade.addColorStop(.65,'#03132826');shade.addColorStop(1,'#031328eb');
  c.fillStyle=shade;c.fillRect(0,0,cw,ch);
  const px=cw*.5,py=ch*.79;
  const scale=Math.min(5.3,cw/56,(py-21)/40);
  c.save();c.translate(px,py);c.scale(scale,scale);
  const floor=c.createLinearGradient(0,-4,0,6);
  floor.addColorStop(0,'#526781');floor.addColorStop(.4,'#20354e');floor.addColorStop(1,'#081222');
  c.fillStyle=floor;c.beginPath();c.ellipse(0,0,25,4.6,0,0,TAU);c.fill();
  c.lineWidth=.45;c.strokeStyle=spec.col;c.beginPath();c.ellipse(0,0,25,4.6,0,.24,Math.PI-.24);c.stroke();
  c.restore();
  const demoAng=cl(34+Math.sin(nowSec*1.5)*14,spec.minAng,spec.maxAng);
  c.save();
  c.translate(px,py-1);
  c.scale(scale,scale);
  drawTankUnit(c,spec,{detail:true,facing:isRed?-1:1,tilt:0,ang:demoAng,recoil:0,hitFlash:0,boss:false,team:curSlot.team,now:nowSec,id:0});
  c.restore();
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
   if(mapIdx===2&&Math.abs(nx-.5)<.11)y+=95*(1-Math.abs(nx-.5)/.11);
   if(mapIdx===1&&Math.abs(nx-.5)<.22)y=Math.min(y,380+Math.abs(nx-.5)*140);
   if(mapIdx===4){
    y=399+12*Math.cos(nx*TAU*3)-47*Math.exp(-(((nx-.5)/.074)**2));
    // Rear ramps beyond the two starting slots, with a gentle far side.
    const rear=Math.max(140-x,x-1100);
    y-=Math.min(cl(rear,0,34)*2.2,Math.max(0,124-rear));
   }
   if(mapIdx===5)y=365+28*Math.cos(nx*TAU*4)-102*Math.exp(-(((nx-.5)/.10)**2));
   heights[x]=cl(Math.round(y),215,WATER_Y-16);
  }
  const grad=tCtx.createLinearGradient(0,200,0,WORLD_H);
  grad.addColorStop(0,m.dirt);grad.addColorStop(.45,m.rock);grad.addColorStop(1,'#0c0910');
  tCtx.beginPath();tCtx.moveTo(0,WORLD_H);
  for(let x=0;x<WORLD_W;x++)tCtx.lineTo(x,heights[x]);
  tCtx.lineTo(WORLD_W,WORLD_H);tCtx.closePath();
  tCtx.fillStyle=grad;tCtx.fill();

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
  for(let i=0;i<220;i++){
   const rx=rnd(WORLD_W),ry=heights[Math.floor(rx)]+18+rnd(250);
   const rw=4+rnd(13),rh=2.5+rnd(6),ang=rnd(Math.PI);
   tCtx.fillStyle='rgba(0,0,0,0.26)';
   tCtx.beginPath();tCtx.ellipse(rx+1,ry+1.8,rw,rh,ang,0,TAU);tCtx.fill();
   tCtx.fillStyle=i%3?'rgba(255,255,255,0.06)':'rgba(255,255,255,0.11)';
   tCtx.beginPath();tCtx.ellipse(rx,ry,rw,rh,ang,0,TAU);tCtx.fill();
  }
  if(mapIdx===1){
   tCtx.strokeStyle='rgba(59,238,255,0.22)';tCtx.lineWidth=1.6;
   for(let i=0;i<28;i++){
    const cx=rnd(WORLD_W),cy=heights[Math.floor(cx)]+30+rnd(180),len=24+rnd(55);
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

  // Top surface crust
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

  // Destructible surface props
  for(let x=14;x<WORLD_W-14;x+=12){
   const y=heights[x];
   if(mapIdx===4){
    tCtx.strokeStyle='#ffcb5c';tCtx.lineWidth=1.7;
    for(let j=0;j<3;j++){
     const len=4+rnd(6);
     tCtx.beginPath();tCtx.moveTo(x+j*3,y);tCtx.lineTo(x+j*3+2,y-len);tCtx.stroke();
     tCtx.fillStyle='#fff0a5';tCtx.fillRect(x+j*3+1,y-len-1,2.5,4);
    }
   }else if(mapIdx===5&&x%48===14){
    tCtx.fillStyle='#4dd7ce';tCtx.beginPath();tCtx.moveTo(x-4,y+1);tCtx.lineTo(x-2,y-7);tCtx.lineTo(x+3,y-11);tCtx.lineTo(x+4,y);tCtx.fill();
    tCtx.fillStyle='#d1fff7';tCtx.fillRect(x,y-8,2,7);
   }else if(mapIdx===0){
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

  for(let x=0;x<WORLD_W;x++){
   const top=heights[x];
   let bottom=WORLD_H;
   if(mapIdx===5){
    // Five separate platforms. Draw and collide against the same underside.
    const mid=x<WORLD_W/2?x:WORLD_W-1-x;
    const u=mid<248?(mid-164)/80:mid<485?(mid-355)/104:(mid-720)/188;
    bottom=Math.abs(u)>=1?0:top+Math.round(26+64*(1-u*u)+6*Math.sin(x*.13));
    tCtx.clearRect(x,bottom,1,WORLD_H);
    if(!bottom){heights[x]=WORLD_H;continue}
    tCtx.fillStyle='#241b48';tCtx.fillRect(x,bottom-5,1,5);
    tCtx.fillStyle='#956bcd';tCtx.fillRect(x,bottom-6,1,1);
   }
   for(let y=top;y<bottom;y++)solid[y*WORLD_W+x]=1;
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
  // A crater can remove support under one track without moving the centre.
  for(const t of run.tanks){
   if(t.alive&&Math.abs(t.x-cx)<=r+11&&isSolid(t.x,t.y+1))updateTankTilt(t);
  }
 }

 function bestScore(){return d.bestScore||0}
 function winsCount(){return d.wins||0}
 function baseZoom(){return cl(Math.min(W/1020,H/460),.66,1.02)}
 function calcZoom(mode){
  if(mode===0)return cl(W/WORLD_W,.52,.82);
  if(mode===2)return 1.18;
  return baseZoom();
 }

 function newMatch(cfg){
  const isCamp=cfg.mode==='campaign',isPvp=cfg.mode==='pvp',st=isCamp?STAGES[cfg.stage]:null;
  const mapIdx=isCamp?st.map:cfg.map;
  const heights=previewTerrain?.map===mapIdx&&previewTerrain.stage===(isCamp?cfg.stage:-1)
   ?previewTerrain.heights:makeTerrain(mapIdx,isCamp?cfg.stage*1.37:rnd(10));
  previewTerrain=null;
  const teamFlag=isPvp?(cfg.pvpTeam??d.pvpTeam):cfg.team;
  const teamSize=isCamp?(st.ally!=null?2:1):(teamFlag===1?2:1);
  const blueList=isPvp
   ?(teamSize===2?[d.pvpTanks[0],d.pvpTanks[1]]:[d.pvpTanks[0]])
   :(teamSize===2?[d.tank,isCamp?st.ally:d.allyTank]:[d.tank]);
  const enemyList=isCamp?st.enemies:isPvp
   ?(teamSize===2?[d.pvpTanks[2],d.pvpTanks[3]]:[d.pvpTanks[2]])
   :(teamSize===2?[pickTank(),pickTank()]:[pickTank()]);
  const tanks=[];
  const makeTank=(team,typeIdx,label,x,isAi,boss=false,hpMul=1)=>{
   const spec=TANKS[typeIdx],hp=Math.round((boss?195:spec.hp)*hpMul);
   return {
    id:0,team,type:typeIdx,spec,isAi,boss,
    name:label+' '+spec.name,
    x,y:heights[Math.round(x)]-1,vy:0,tilt:0,facing:team===0?1:-1,
    ang:cl(42,spec.minAng,spec.maxAng),ready:0,extra:0,bind:0,held:false,pwr:56,prevShot:null,prevPwr:null,
    hp,maxHp:hp,alive:true,fuel:spec.move,maxFuel:spec.move,
    ammo:0,cool:[0,0],
    items:[1,1,1,1],
    activeItem:null,
    shotsLeft:1,pwrBuff:1,teleArm:false,
    hitFlash:0,deadTimer:0,recoil:0,poison:0
   };
  };

  const leftSlots=[170,310],rightSlots=enemyList.length>=3?[930,1110,1270]:[1070,1260];
  const blueTanks=blueList.map((tIdx,i)=>{
   const lbl=teamSize===1?'1P':(isCamp&&i===1?'아군':'1P-'+(i+1));
   return makeTank(0,tIdx,lbl,leftSlots[i]+ri(-25,25),false,false,1);
  });
  const redTanks=enemyList.map((tIdx,i)=>{
   const isBoss=!!(isCamp&&st.boss&&i===0);
   const isAi=!isPvp;
   const lbl=isBoss?'타이탄':isPvp?(teamSize===1?'2P':'2P-'+(i+1)):(enemyList.length>1?'CPU '+(i+1):'CPU');
   return makeTank(1,tIdx,lbl,rightSlots[i%rightSlots.length]+ri(-25,25),isAi,isBoss,isCamp?st.hpMul:1);
  });
  // Interleave teams (1P-1 -> 2P-1 -> 1P-2 -> 2P-2) for fair alternating turns
  const maxN=Math.max(blueTanks.length,redTanks.length);
  for(let i=0;i<maxN;i++){
   if(blueTanks[i]){blueTanks[i].id=tanks.length;tanks.push(blueTanks[i])}
   if(redTanks[i]){redTanks[i].id=tanks.length;tanks.push(redTanks[i])}
  }

  for(const t of tanks)updateTankTilt(t);

  const windLim=isCamp?st.wind:(MAPS[mapIdx].wind||9);
  const ambParticles=Array.from({length:36},()=>({x:rnd(WORLD_W),y:rnd(WATER_Y),s:1+rnd(2.2),a:.25+rnd(.55)}));
  const clouds=Array.from({length:9},(_,i)=>({x:i*180+rnd(80),y:45+rnd(120),w:70+rnd(90),sp:6+rnd(10)}));
  zoomMode=1;
  const zm=calcZoom(zoomMode);
  lastAmmoKey='';
  return {
   cfg,st,mapIdx,m:MAPS[mapIdx],tanks,turn:0,millAngle:0,
   wind:ri(-Math.max(2,Math.round(windLim*.6)),Math.max(2,Math.round(windLim*.6))),windLim,
   phase:'aim',
   timer:20,aiDelay:0,aiPlan:null,
   charge:0,chargeDir:1,charging:false,aimPointer:null,firePointer:null,dragCam:null,
   projs:[],particles:[],popups:[],beams:[],mines:[],zones:[],events:[],
   cam:{x:tanks[0].x+80,y:tanks[0].y-52,zoom:zm,tx:tanks[0].x+80,ty:tanks[0].y-52,manual:0,shake:0},
   ambParticles,clouds,
   score:0,turnsPlayed:0,directHits:0,bungis:0,winner:-1,overDelay:0
  };
 }

 // Trace connected ground one column at a time. Never snap across a gap
 // or treat the inside of a cliff as a drivable surface.
 function trackHeight(x,y){
  for(let h=Math.round(y)-10;h<=y+12;h++){
   if(isSolid(x,h)&&!isSolid(x,h-1))return h;
  }
  return null;
 }
 function updateTankTilt(t){
  const center=trackHeight(t.x,t.y)??t.y;
  function contact(dir){
   let y=center,n=0;
   while(n<10){
    const h=trackHeight(Math.round(t.x)+dir*(n+1),y);
    if(h===null)break;
    y=h;n++;
   }
   return {y,n};
  }
  const l=contact(-1),r=contact(1);
  t.tilt=cl(Math.atan2(r.y-l.y,l.n+r.n),-70*DEG,70*DEG);
 }

 // Canvas Y grows downward. Local elevation stays within the vehicle's limits.
 const DEG=Math.PI/180;
 function gunPose(spec,boss,tilt,facing,angle){
  const height=boss?17.5:15.5,length=boss?30:23;
  const x=height*Math.sin(tilt),y=-height*Math.cos(tilt)-(spec.hover?2.5:0);
  const rad=angle*DEG-facing*tilt;
  const dx=facing*Math.cos(rad),dy=-Math.sin(rad);
  return {x,y,rad,dx,dy,mx:x+length*dx,my:y+length*dy};
 }
 function aim(t,angle=t.ang,dir=t.facing){
  return gunPose(t.spec,t.boss,t.tilt,dir,angle);
 }
 function dragAim(t,dx,dy){
  const c=Math.cos(t.tilt),s=Math.sin(t.tilt);
  const along=dx*c+dy*s,up=dx*s-dy*c;
  t.facing=along>=0?1:-1;
  t.ang=cl(Math.round(Math.atan2(up,Math.abs(along))/DEG),t.spec.minAng,t.spec.maxAng);
 }

 function spawnPopup(x,y,txt,col='#fff',big=false){
  run.popups.push({x,y,txt,col,big,life:1.25,max:1.25});
 }

 function spawnExplosion(x,y,rad,col,isBungi=false){
  const cnt=Math.min(40,Math.round(rad*.8));
  for(let i=0;i<cnt;i++){
   const a=rnd(TAU),sp=42+rnd(rad*4.5);
   run.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-48,r:2+rnd(4.8),col:i%3?col:(isBungi?'#9ef0ff':'#fff6d1'),life:.44+rnd(.45),max:.9,g:220});
  }
  if(!isBungi){
   for(let i=0;i<10;i++){
    const a=rnd(TAU),sp=16+rnd(rad*1.15);
    run.particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-38,r:7+rnd(rad*.26),col:'rgba(36,32,38,0.58)',life:.62+rnd(.42),max:1.04,g:-30,smoke:true});
   }
  }
  run.particles.push({flash:true,x,y,r:rad*1.05,col:isBungi?'#c9f7ff':'#fff7d6',life:.15,max:.15});
  run.particles.push({ring:true,x,y,r:4,maxR:rad*1.38,col,life:.34,max:.34});
  run.particles.push({ring:true,x,y,r:2,maxR:rad*.88,col:'#fff',life:.22,max:.22});
  run.cam.shake=Math.max(run.cam.shake,Math.min(18,rad*.32));
 }

 function explode(cx,cy,rad,dmg,knock=0,ember=0,col='#ffb84d',shooter=null,isTele=false,poison=0,bind=0){
  if(isTele&&shooter&&shooter.alive&&cy<WATER_Y-10){
   shooter.x=cl(cx,24,WORLD_W-24);shooter.y=cy-4;shooter.vy=0;shooter.teleArm=false;updateTankTilt(shooter);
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
    const armor=t.spec.id==='duke'&&dist>=18?.8:1;
    const resist=shooter?.spec.id==='laser'&&t.spec.id==='laser'?.75:1;
    const actual=Math.max(1,Math.round(dmg*ratio*armor*resist*100/t.spec.defense*affinity(shooter?.spec,t.spec)));
    if(bind)t.bind=Math.max(t.bind,bind);
    t.hp=Math.max(0,t.hp-actual);
    t.hitFlash=.3;
    if(t.hp<=t.maxHp*.3)t.poison=0;
    if(poison>0&&t.hp>t.maxHp*.3){
     t.poison=Math.max(t.poison,poison);
     spawnPopup(t.x,t.y-48,'POISON!','#7dff6b',false);
    }
    if(dist<18){
     spawnPopup(t.x,t.y-36,'DIRECT -'+actual,'#ffef6e',true);
     if(shooter&&t.team!==shooter.team)run.directHits++;
    }else{
     spawnPopup(t.x,t.y-30,'-'+actual,t.team===0?'#ff8799':'#ffd066',false);
    }
    if(shooter&&t.team!==shooter.team)run.score+=actual*(dist<18?15:10);
    if(knock>0){
     const dir=t.x>=cx?1:-1;
     const push=ratio*(t.spec.id==='supertank'?.35:t.spec.id==='carrot'?.5:1);
     t.vy=-knock*push;
     t.x=cl(t.x+dir*24*push,16,WORLD_W-16);
     t.y-=4;
    }
    if(t.hp<=0){
     t.alive=false;t.deadTimer=.8;
     spawnExplosion(t.x,t.y-10,46,'#ff6a38');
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
     rad:16,dmg:10,col:'#ff6a2b',trail:'#ffae66',shape:'ember',trailPts:[],owner:shooter,noWind:false,isEmber:true,age:0
    });
   }
  }
 }

 function impact(p){
  const {x,y,rad,dmg,col,owner}=p;
  if(p.orbital){
   run.events.push({x,y,rad,dmg,col,owner,time:.7,beam:true});
   return;
  }
  if(p.chain){
   const n=p.chain;
   for(let i=0;i<n;i++){
    const factor=(n-i)/n;
    run.events.push({x,y:y+rad*.43*i,rad:rad*factor,dmg:dmg*factor*2/(n+1),col,owner,time:.13*i});
   }
   return;
  }
  explode(x,y,rad,dmg,p.knock,p.ember,col,owner,p.isTele,p.poison,p.bind);
  if(p.zone&&!(p.zone==='fire'&&run.mapIdx===3)){
   const gas=p.zone==='gas';
   run.zones.push({x,y:surfaceY(Math.round(cl(x,0,WORLD_W-1)))-8,gas,r:gas?62:42,left:gas?5:3});
  }
 }
 function resolveEvents(dt){
  run.events=run.events.filter(e=>{
   e.time-=dt;
   if(e.time>0)return true;
   if(e.beam){
    run.beams.push({x0:e.x,y0:0,x1:e.x,y1:e.y,col:e.col,life:.48,max:.48});
    sfx('laser');
   }
   explode(e.x,e.y,e.rad,e.dmg,0,0,e.col,e.owner);
   return false;
  });
 }
 function tickZones(){
  for(const t of run.tanks){t.burning=false;t.gassed=false}
  run.zones=run.zones.filter(z=>{
   if(z.gas)z.x+=run.wind*3;
   z.y=surfaceY(Math.round(cl(z.x,0,WORLD_W-1)))-8;
   if(z.y>=WATER_Y||z.x<0||z.x>=WORLD_W)return false;
   for(const t of run.tanks){
    if(!t.alive||Math.hypot(t.x-z.x,t.y-8-z.y)>z.r)continue;
    if(z.gas)t.gassed=true;else t.burning=true;
    const loss=z.gas?(t.spec.antidote?2:4):(t.spec.id==='poseidon'?12:6);
    t.hp=Math.max(0,t.hp-loss);
    spawnPopup(t.x,t.y-40,(z.gas?'가스 ':'화상 ')+(-loss),z.gas?'#aeff73':'#ffa555');
    if(!t.hp){t.alive=false;t.deadTimer=.8;spawnExplosion(t.x,t.y,36,'#ff8554')}
   }
   return --z.left>0;
  });
 }
 function nextUnit(){
  return run.tanks.filter(t=>t.alive).sort((a,b)=>a.ready-b.ready||a.id-b.id)[0];
 }

 function fireWeapon(t,angDeg,pwrPct){
  const w=t.ammo===1?t.spec.w1:t.spec.w0;
  if(!t.teleArm&&t.ammo===1&&w.cool)t.cool[1]=w.cool;
  t.ang=angDeg;
  const pose=aim(t);
  t.prevShot={dx:pose.dx,dy:pose.dy};t.prevPwr=Math.round(pwrPct);
  t.recoil=1;
  t.extra+=t.ammo&&!t.teleArm?80:0;
  const rad=pose.rad;
  const dir=t.facing;
  const spd=(230+pwrPct*6.4)*(w.spd||1);
  const mx=t.x+pose.mx,my=t.y+pose.my;
  const snowMul=(w.snowBonus&&run.mapIdx===3)?1.25:1;
  const berserkDmg=(w.berserk&&t.hp<=t.maxHp*.5)?1.5:1;
  const berserkRad=(w.berserk&&t.hp<=t.maxHp*.5)?1.1:1;
  const pwrMul=(t.pwrBuff||1)*snowMul;
  const boost=shotBoost(t,angDeg);
  const isTele=t.teleArm;
  if(!isTele&&boost>1)spawnPopup(t.x,t.y-55,crews[t.spec.id][0]+' +'+Math.round((boost-1)*100)+'%','#ffe68a');
  t.teleArm=false;

  const spawnOne=(aOffset=0,spdMul=1,delay=0)=>{
   const r=rad+aOffset*DEG;
   const p={
    x:mx,y:my,vx:Math.cos(r)*dir*spd*spdMul,vy:-Math.sin(r)*spd*spdMul,
    rad:(w.rad||30)*(isTele?.1:pwrMul*berserkRad*(t.spec.id==='bungee'?1.12:1)),dmg:(w.dmg||30)*pwrMul*berserkDmg*boost,
    col:isTele?'#7efcff':w.col,trail:isTele?'#b5ffff':w.trail,
    shape:isTele?'tele':(w.shape||'shell'),
    rocket:!!w.rocket&&!isTele,fire:!!w.fire&&!isTele,
    poison:isTele?0:(w.poison||0),isMine:!!w.isMine&&!isTele,
    owner:t,noWind:!!w.noWind,windFactor:isTele?1:w.windFactor,homing:isTele?0:w.homing||0,pierce:isTele?0:w.pierce||0,
    knock:isTele?0:w.knock||0,ember:isTele?0:w.ember||0,meteor:isTele?0:w.meteor||0,
    orbital:!isTele&&w.orbital,chain:!isTele&&w.chain,zone:!isTele&&w.zone,bind:isTele?0:w.bind,
    isTele,delay,split:false,age:0,trailPts:[{x:mx,y:my}]
   };
   run.projs.push(p);
  };

  const n=isTele?1:w.spread||w.wave||w.burst||1;
  for(let j=0;j<n;j++){
   const offset=j-(n-1)/2;
   spawnOne(w.spread?offset*(n>3?2.6:5):0,w.spread?1+.018*offset:1,w.burst?j*.14:0);
   if(!isTele&&w.wave)run.projs[run.projs.length-1].phase=TAU*j/n;
  }
  sfx(w.noWind?'laser':w.rocket?'rocket':'fire');
  run.particles.push({flash:true,x:mx,y:my,r:18,col:w.noWind?'#e8b8ff':'#fff2b2',life:.11,max:.11});
  for(let i=0;i<10;i++){
   const a=-rad+(rnd(.6)-.3);
   run.particles.push({x:mx,y:my,vx:Math.cos(a)*dir*(75+rnd(95)),vy:Math.sin(a)*(75+rnd(95)),r:2+rnd(3.2),col:'#ffe08a',life:.24,max:.24,g:0});
  }
  run.phase='proj';
  t.shotsLeft=Math.max(0,t.shotsLeft-1);
 }

 function simShot(shooter,angDeg,pwrPct,target){
  const w=shooter.ammo===1?shooter.spec.w1:shooter.spec.w0;
  const pose=aim(shooter,angDeg);
  const spd=(230+pwrPct*6.4)*(w.spd||1);
  let x=shooter.x+pose.mx,y=shooter.y+pose.my;
  let vx=pose.dx*spd,vy=pose.dy*spd;
  const dt=.025,wAcc=w.noWind?0:run.wind*10.5*(w.windFactor??1);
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

 function finishIfDecided(){
  if(run.phase==='over')return true;
  const alive0=run.tanks.some(t=>t.alive&&t.team===0);
  const alive1=run.tanks.some(t=>t.alive&&t.team===1);
  if(!alive0||!alive1){
   cancelInput();
   run.phase='over';run.winner=alive0?0:alive1?1:-1;run.overDelay=1.1;
   run.aiPlan=null;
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
   }else if(run.winner===1){
    sfx(run.cfg.mode==='pvp'?'win':'lose');
   }
   d.games++;save();
   syncHud();syncDock();
   setBanner(run.winner===-1?'동시 전멸 · 무승부':'전투 종료');
   return true;
  }
  return false;
 }

 function nextTurn(){
  if(run.phase==='over')return;
  cancelInput();
  const ending=activeTank();
  if(!ending.alive||ending.shotsLeft===0)tickZones();
  if(finishIfDecided())return;

  const cur=run.tanks[run.turn];
  if(cur&&cur.alive&&cur.shotsLeft>0){
   if(!cur.held)cur.fuel=Math.min(cur.maxFuel,cur.fuel+25);
   cur.extra+=100;
   run.phase=cur.isAi?'ai':'aim';
   run.timer=16;
   if(cur.isAi){run.aiDelay=.65;run.aiPlan=planAiShot(cur)}
   setBanner(`${cur.name} · 추가 사격!`,false);
   syncHud();syncDock();
   return;
  }

  cur.ready+=cur.spec.delay+cur.extra;cur.extra=0;cur.held=false;
  const nt=nextUnit();
  run.turn=nt.id;
  if(nt.poison){
   const pd=nt.spec.antidote?2:4;
   if(nt.hp>nt.maxHp*.3){
    nt.hp=Math.max(1,nt.hp-pd);
    spawnPopup(nt.x,nt.y-36,'중독 -'+pd,'#7dff6b',false);
   }
   if(nt.hp<=nt.maxHp*.3)nt.poison=0;
  }
  nt.held=nt.bind>0;
  if(nt.held)nt.bind--;
  nt.fuel=nt.held?0:nt.maxFuel;nt.shotsLeft=1;nt.pwrBuff=1;nt.teleArm=false;
  nt.cool=nt.cool.map(c=>Math.max(0,c-1));
  if(nt.cool[nt.ammo]>0)nt.ammo=0;
  const shift=run.mapIdx===5?ri(-8,8):ri(-4,4);
  run.wind=cl(run.wind+shift,-run.windLim,run.windLim);
  run.turnsPlayed++;
  run.timer=20;
  run.charge=0;run.charging=false;
  run.cam.manual=0;
  run.cam.tx=nt.x+nt.facing*75;run.cam.ty=nt.y-52;
  if(nt.isAi){
   run.phase='ai';run.aiDelay=.85;run.aiPlan=planAiShot(nt);
   setBanner(`${nt.name} 조준 중...`,true);
  }else{
   run.phase='aim';
   setBanner(`${nt.name}의 턴! 전차 드래그로 조준 · 발사 버튼을 길게 누르세요`,false);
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
  const cost=t.spec.id==='multi'?.8:t.spec.id==='minelander'?.75:t.spec.id==='secwind'&&Math.abs(run.wind)>=6?.5:1;
  const distance=Math.min(Math.abs(dx),t.fuel/cost),dir=t.facing;
  const start=t.x;
  for(let i=1;i<=Math.ceil(distance);i++){
   const nx=cl(start+dir*Math.min(i,distance),18,WORLD_W-18);
   const h=trackHeight(nx,t.y);
   if(h===null)break;
   t.x=nx;t.y=h;
  }
  const moved=Math.abs(t.x-start);
  if(!moved)return;
  t.travel=(t.travel||0)+moved;
  t.fuel=Math.max(0,t.fuel-moved*cost);
  if(t.fuel<1e-6)t.fuel=0;
  updateTankTilt(t);
  if(!t.spec.hover)run.particles.push({x:t.x-dir*13,y:t.y-2,vx:-dx*3,vy:-18,r:2,col:run.m.top,life:.21,max:.21,g:0});
  if(Math.random()<.28)sfx('move');
 }

 function step(dt){
  if(!run||state==='pause'||state==='menu'||state==='over')return;
  run.millAngle+=run.wind*.28*dt;
  for(const c of run.clouds){c.x+=(c.sp+run.wind*2.8)*dt;if(c.x>WORLD_W+120)c.x=-120;if(c.x<-120)c.x=WORLD_W+120}
  for(const a of run.ambParticles){
   a.x+=(run.wind*14+8)*dt;a.y+=(run.mapIdx===3?34:run.mapIdx===2?-24:12)*dt;
   if(a.x>WORLD_W)a.x-=WORLD_W;if(a.x<0)a.x+=WORLD_W;
   if(a.y>WATER_Y)a.y=0;if(a.y<0)a.y=WATER_Y-2;
  }

  for(const t of run.tanks){
   if(!t.alive){t.deadTimer=Math.max(0,t.deadTimer-dt);continue}
   if(run.phase==='over')continue;
   if(t.hitFlash>0)t.hitFlash=Math.max(0,t.hitFlash-dt);
   if(t.recoil>0)t.recoil=Math.max(0,t.recoil-dt*5.5);
   if(!isSolid(t.x,t.y+1)){
    t.vy=Math.min(540,t.vy+GRAVITY*dt);
    t.y+=t.vy*dt;
    const sy=surfaceY(t.x,Math.max(0,t.y-12));
    if(sy<=t.y+1&&t.vy>0){
     if(t.vy>260&&t.spec.id!=='poseidon'){
      const fd=Math.round((t.vy-240)*.05);
      if(fd>0){t.hp=Math.max(0,t.hp-fd);spawnPopup(t.x,t.y-28,'-'+fd,'#ffaa7a')}
     }
     t.y=sy;t.vy=0;updateTankTilt(t);
     if(t.hp<=0){t.alive=false;t.deadTimer=.8;spawnExplosion(t.x,t.y-10,36,'#ff6a38')}
    }
   }else{
    if(t.vy!==0)updateTankTilt(t);
    t.vy=0;
   }
   if(t.y>=WATER_Y&&t.alive){
    t.alive=false;t.hp=0;t.deadTimer=.9;
    spawnExplosion(t.x,WATER_Y,46,run.m.foam,true);
    spawnPopup(t.x,WATER_Y-44,'BUNGI!','#78f0ff',true);
    sfx('bungi');
    if(t.team===1){run.score+=450;run.bungis++}
   }
   if(t.hp<=t.maxHp*.3)t.poison=0;
   if(t.alive&&!t.spec.hover&&run.mines.length){
    for(let mi=run.mines.length-1;mi>=0&&t.alive;mi--){
     const m=run.mines[mi];
     if((run.turnsPlayed>=m.armTurn||t.team!==m.owner?.team)&&Math.hypot(t.x-m.x,(t.y-8)-m.y)<25){
      run.mines.splice(mi,1);
      spawnPopup(m.x,m.y-24,'MINE BOOM!','#ff5e6c',true);
      explode(m.x,m.y,m.rad,m.dmg*2*(t.spec.defense/100)**2,80,0,m.col,m.owner,false,0);
     }
    }
   }
  }

  const cur=activeTank();
  // Mines and falls can eliminate a non-active tank between shots.
  if(run.phase==='aim'||run.phase==='charging'||run.phase==='ai'){
   if(finishIfDecided())return;
   if(!cur.alive){nextTurn();return}
  }
  if(run.phase==='aim'&&cur&&!cur.isAi){
   if(keys.has('ArrowLeft')||keys.has('KeyA')){moveTank(cur,-95*dt);run.cam.manual=0;syncDock()}
   if(keys.has('ArrowRight')||keys.has('KeyD')){moveTank(cur,95*dt);run.cam.manual=0;syncDock()}
   if(keys.has('ArrowUp')||keys.has('KeyW')){cur.ang=cl(cur.ang+44*dt,cur.spec.minAng,cur.spec.maxAng);syncDock()}
   if(keys.has('ArrowDown')||keys.has('KeyS')){cur.ang=cl(cur.ang-44*dt,cur.spec.minAng,cur.spec.maxAng);syncDock()}
   run.timer=Math.max(0,run.timer-dt);
   if(run.timer<=5&&Math.ceil(run.timer)!==Math.ceil(run.timer+dt))sfx('tick');
   if(run.timer<=0){cur.shotsLeft=0;nextTurn()}
  }else if(run.phase==='charging'&&cur&&!cur.isAi){
   run.charge+=(run.chargeDir||1)*34*dt;
   if(run.charge>=100){run.charge=100;run.chargeDir=-1}
   else if(run.charge<=4){run.charge=4;run.chargeDir=1}
   syncDock();
  }else if(run.phase==='ai'&&cur&&cur.isAi){
   run.aiDelay-=dt;
   if(run.aiPlan)cur.ang+=(run.aiPlan.ang-cur.ang)*Math.min(1,dt*8);
   if(run.aiDelay<=0&&run.aiPlan){
    fireWeapon(cur,run.aiPlan.ang,run.aiPlan.pwr);
    run.aiPlan=null;
   }
  }

  resolveEvents(dt);
  const stillProjs=[];
  for(const p of run.projs){
   if(p.delay>0){p.delay-=dt;stillProjs.push(p);continue}
   p.age+=dt;
   if(p.homing>0&&p.vy>=0&&!p.lock){
    const foes=run.tanks.filter(o=>o.alive&&(p.owner.spec.id==='missile'?
     Math.hypot(o.x-p.x,o.y-12-p.y)<=150:o.team!==p.owner.team));
    if(foes.length){
     p.lock=foes.reduce((a,b)=>Math.hypot(b.x-p.x,b.y-p.y)<Math.hypot(a.x-p.x,a.y-p.y)?b:a);
    }
   }
   if(p.lock?.alive){
     const tgt=p.lock;
     const dx=tgt.x-p.x,dy=(tgt.y-12)-p.y,len=Math.hypot(dx,dy)||1;
     p.vx+=dx/len*p.homing*dt;p.vy+=dy/len*p.homing*dt;
   }
   if(p.meteor>0&&!p.split&&p.vy>18){
    p.split=true;
    for(let k=-2;k<=2;k++){
     if(k===0)continue;
     run.projs.push({
      x:p.x,y:p.y,vx:p.vx+k*46,vy:p.vy-15,rad:p.rad,dmg:p.dmg,
      col:p.col,trail:p.trail,shape:'meteor',fire:true,trailPts:[],owner:p.owner,noWind:false,homing:0,pierce:0,knock:0,ember:0,meteor:0,delay:0,age:0
     });
    }
   }
   if(!p.noWind)p.vx+=run.wind*10.5*(p.windFactor??1)*dt;
   p.vy+=GRAVITY*dt;
   const wave=p.phase==null?0:13*(Math.sin(p.age*13+p.phase)-Math.sin((p.age-dt)*13+p.phase));
   const steps=Math.max(1,Math.ceil((Math.hypot(p.vx,p.vy)*dt+Math.abs(wave))/4));
   let hit=false;
   for(let s=0;s<steps;s++){
    p.x+=p.vx*dt/steps;p.y+=(p.vy*dt+wave)/steps;
    if(p.x<-40||p.x>WORLD_W+40||p.y>WATER_Y+14){
     if(p.y>=WATER_Y&&p.x>=0&&p.x<=WORLD_W){
      spawnExplosion(p.x,WATER_Y,22,run.m.foam,true);sfx('bungi');
     }
     hit=true;break;
    }
    const hitTank=run.tanks.find(t=>t.alive&&(p.age>.14||t!==p.owner)&&Math.hypot(t.x-p.x,(t.y-12)-p.y)<(t.boss?24:15));
    if(hitTank&&!p.isMine){
     impact(p);
     hit=true;break;
    }
    if(isSolid(p.x,p.y)){
     if(p.isMine){
      run.mines.push({x:p.x,y:p.y,rad:p.rad,dmg:p.dmg,col:p.col,owner:p.owner,armTurn:run.turnsPlayed+1});
      spawnPopup(p.x,p.y-20,'MINE SET!','#ffd24d',false);sfx('item');
      hit=true;break;
     }else if(p.pierce>0){
      p.pierce-=4;
      carveCrater(p.x,p.y,7);
      if(p.pierce<=0){impact(p);hit=true;break}
     }else{
      impact(p);
      hit=true;break;
     }
    }
   }
   if(!hit){
    p.trailPts??=[];
    p.trailPts.push({x:p.x,y:p.y});
    if(p.trailPts.length>16)p.trailPts.shift();
    if(p.rocket){
     // Propellant smoke puffs trailing behind rocket missiles
     const ang=Math.atan2(p.vy,p.vx),bx=p.x-Math.cos(ang)*11,by=p.y-Math.sin(ang)*11;
     run.particles.push({x:bx+(rnd(4)-2),y:by+(rnd(4)-2),vx:-Math.cos(ang)*22,vy:-Math.sin(ang)*22-8,r:2.6+rnd(2),col:p.homing?'rgba(245,205,255,0.42)':'rgba(225,242,255,0.45)',life:.34,max:.34,g:-15,smoke:true});
    }else if(p.fire){
     run.particles.push({x:p.x+(rnd(5)-2.5),y:p.y+(rnd(5)-2.5),vx:(rnd(2)-1)*22,vy:-15-rnd(20),r:1.8+rnd(2),col:Math.random()<.5?'#ffbe4d':'#ff5729',life:.24,max:.24,g:40});
    }else{
     run.particles.push({x:p.x,y:p.y,vx:0,vy:0,r:p.isEmber?2:2.4,col:p.trail,life:.16,max:.16,g:0});
    }
    stillProjs.push(p);
   }
  }
  run.projs=stillProjs;

  if(run.phase==='proj'&&!run.events.length&&run.projs.length===0&&run.beams.length===0){
   // An impact can remove support after this frame's gravity update.
   const anyoneFalling=run.tanks.some(t=>t.alive&&!isSolid(t.x,t.y+1));
   if(!anyoneFalling)nextTurn();
  }
  if(run.phase==='over'){
   run.overDelay-=dt;
   if(run.overDelay<=0&&sheetEl.hidden)showResult();
  }

  run.particles=run.particles.filter(pt=>{
   pt.life-=dt;if(pt.life<=0)return false;
   if(!pt.ring&&!pt.flash){
    pt.vy+=(pt.g||0)*dt;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;
    if(pt.smoke)pt.r+=9*dt;
   }
   return true;
  });
  run.beams=run.beams.filter(b=>(b.life-=dt)>0);
  run.popups=run.popups.filter(pp=>{pp.y-=26*dt;pp.life-=dt;return pp.life>0});

  // Widescreen camera follow
  if(run.cam.manual>0)run.cam.manual-=dt;
  if(run.cam.shake>0)run.cam.shake=Math.max(0,run.cam.shake-38*dt);
  if(run.projs.length){
   const middle=run.projs[Math.floor(run.projs.length/2)];
   const lead=middle.delay>0?run.projs[0]:middle;
   run.cam.tx=lead.x;run.cam.ty=lead.y;
  }else if(run.events.length||run.beams.length){
   const marker=run.events[0]||run.beams[0];
   run.cam.tx=marker.x??marker.x1;run.cam.ty=(marker.y??marker.y1)-40;
  }else if(run.cam.manual<=0&&cur&&cur.alive){
   run.cam.tx=cur.x+(cur.facing*80);run.cam.ty=cur.y-52;
  }
  const viewW=W/run.cam.zoom,viewH=H/run.cam.zoom;
  const minX=viewW*.5,maxX=Math.max(minX,WORLD_W-viewW*.5);
  const minY=viewH*.5,maxY=Math.max(minY,WORLD_H-viewH*.5);
  const goalX=viewW>=WORLD_W?WORLD_W*.5:cl(run.cam.tx,minX,maxX);
  const goalY=viewH>=WORLD_H?WORLD_H*.5:cl(run.cam.ty,minY,maxY);
  if(run.aimPointer===null){
   run.cam.x+=(goalX-run.cam.x)*Math.min(1,dt*6.5);
   run.cam.y+=(goalY-run.cam.y)*Math.min(1,dt*6.5);
  }
  if(run.phase==='aim')syncHud();
  if(run.phase!=='over'&&run.phase!=='charging')syncAngles(activeTank());
 }

 // Layered silhouettes in screen space, separate from the destructible ground.
 function drawScenery(g,W,H,idx,cam,now){
  g.save();
  // Foreground ridges have a different parallax rate from distant features.
  const dusk=idx===5,step=idx===1?116:idx===2?195:idx===4?78:idx===5?133:54;
  const shift=cam*.29,first=Math.floor(shift/step);
  for(let i=first-1;i<=first+W/step+1;i++){
   const x=i*step-shift,n=.5+.5*Math.sin(13.91*i+1),y=H*(.55+.1*Math.sin(i*1.1));
   g.save();g.translate(x,y);g.scale(.5+n*.65,.5+n*.65);
   if(idx===0||idx===3){
    g.fillStyle=idx===3?'#243866':'#1d5260';
    for(let j=-2;j<=2;j++){
     const h=42+Math.sin(j*14+i)*19;
     g.beginPath();g.moveTo(j*14,-h);g.lineTo(j*14-16,15);g.lineTo(j*14+16,15);g.fill();
     if(idx===3){g.fillStyle='#93c9e1';g.beginPath();g.moveTo(j*14,-h);g.lineTo(j*14-6,-h*.63);g.lineTo(j*14+6,-h*.63);g.fill();g.fillStyle='#243866'}
    }
    g.fillRect(-38,14,76,H);
   }else if(idx===1){
    g.fillStyle='#101c43';g.fillRect(-12,0,24,H);g.fillRect(-2,-56,4,60);
    g.strokeStyle='#57e5ff';g.lineWidth=1.6;g.beginPath();g.ellipse(0,-28,18,5,-.3,0,TAU);g.stroke();
    g.fillStyle=Math.sin(now*4+i)>0?'#ff4391':'#973665';g.fillRect(-2,-59,4,5)
   }else if(idx===2){
    g.fillStyle='#431628';g.beginPath();g.moveTo(-94,H);g.lineTo(-12,-40);g.lineTo(12,-40);g.lineTo(94,H);g.fill();
    g.strokeStyle='#ff8a44';g.lineWidth=3;g.beginPath();g.moveTo(-12,-40);g.lineTo(8,-40);g.lineTo(0,-17);g.lineTo(9,2);g.lineTo(2,46);g.stroke();
    for(let a=0;a<8;a++){
     const f=(now*.46+a*.127+n)%1;
     g.fillStyle='#ffaf55';g.globalAlpha=1-f;
     g.fillRect(24*Math.sin(i+a)*f,-40-114*f,3,4);
    }
   }else if(dusk){
    g.fillStyle='#342a60';g.beginPath();g.moveTo(-32,0);g.lineTo(-17,-12);g.lineTo(13,-12);g.lineTo(30,1);g.lineTo(6,27);g.lineTo(-12,19);g.fill();
    g.fillStyle='#8961bc';g.fillRect(-20,-12,36,4);
    g.fillStyle='#79e7fa';g.fillRect(-7,-35,3,23);g.fillRect(-10,-29,9,10);
    g.fillStyle='#c9ffff';g.fillRect(-7,-37,3,6)
   }else{
    g.fillStyle='#83405b';g.fillRect(-22,0,44,H);
    g.fillStyle='#642e4c';g.beginPath();g.moveTo(-28,0);g.lineTo(-3,-16);g.lineTo(29,0);g.fill();
    g.fillStyle='#ffc475';for(let k=-1;k<=1;k++)g.fillRect(k*12,5,5,9)
   }
   g.restore();
  }
  g.restore()
 }

 function drawHorizon(g,W,H,idx,cam,now){
  const dusk=idx===5;
  g.save();
  const horizon=H*.41;
  for(let j=0;j<3;j++){
   const stride=180-j*26,scroll=-cam*(.045+j*.057);
   g.fillStyle=(dusk?['#936cb0','#594888','#302960']:['#ed9b77','#bb6673','#6f4467'])[j];
   g.beginPath();g.moveTo(0,H);
   for(let x=-stride;x<W+stride;x+=stride){
    const xx=x+scroll%stride,h=horizon+j*H*.095;
    g.quadraticCurveTo(xx+stride*.5,h-46-22*Math.sin((xx-scroll)/stride*4),xx+stride,h);
   }
   g.lineTo(W,H);g.fill();
  }
  const windAngle=run?run.millAngle:now*.15;
  for(let i=-1;i<W/235+2;i++){
   const x=i*235-((cam*.21)%235),y=horizon+Math.cos(i+Math.floor(cam*.21/235))*24;
   g.save();g.translate(x,y);const size=.65+.2*Math.sin(i+Math.floor(cam*.21/235));g.scale(size,size);
   g.fillStyle=dusk?'#302452':'#753954';
   g.beginPath();g.moveTo(-21,90);g.lineTo(-11,0);g.lineTo(11,0);g.lineTo(21,90);g.fill();
   if(dusk){
    g.beginPath();g.arc(0,0,26,Math.PI,TAU);g.fill();
    g.fillStyle='#bf8bda';g.fillRect(-28,0,56,4);
    g.rotate(-.6);g.fillStyle='#34204a';g.fillRect(0,-6,48,12);g.fillStyle='#7aeafa';g.fillRect(44,-7,4,14);g.rotate(.6);
   }else{
    g.fillStyle='#f6af72';g.fillRect(-10,2,15,52);
    g.rotate(windAngle+i);
    for(let k=0;k<4;k++){
     g.fillStyle='#723553';g.fillRect(-1,-58,3,58);
     g.fillStyle='#fff1bb';g.fillRect(2,-58,10,36);
     g.fillStyle='#e26349';g.fillRect(2,-52,10,5);g.rotate(Math.PI*.5);
    }
    g.fillStyle='#ffcd6e';g.beginPath();g.arc(0,0,6,0,TAU);g.fill();
    g.rotate(-windAngle-i)
   }
   g.fillStyle='#ffd477';for(let k=0;k<3;k++)g.fillRect(-2,12+k*15,5,8);
   g.restore();
  }
  // Birds or orbiting lights carry the eye across the sky.
  for(let i=0;i<10;i++){
   const x=(W*2+i*31-cam*.13+now*9)%(W+240)-100,y=H*.31-22*Math.sin(.48*i);
   g.strokeStyle=dusk?'#fff5bf':'#64324d';g.lineWidth=1.4;
   g.beginPath();g.moveTo(x-5,y-2);g.lineTo(x,y+Math.sin(now*3+i)*2);
   g.lineTo(x+5,y-2);g.stroke();
  }
  const mist=g.createLinearGradient(0,H*.42,0,H*.67);
  mist.addColorStop(0,'transparent');mist.addColorStop(1,dusk?'#46366b':'#935068');
  g.fillStyle=mist;g.fillRect(0,H*.42,W,H*.58);
  g.restore()
 }

 function drawBackdrop(g,W,H,mIdx,now){
  const m=MAPS[mIdx];
  const sky=g.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,m.sky[0]);sky.addColorStop(.55,m.sky[1]);sky.addColorStop(1,m.sky[2]);
  g.fillStyle=sky;g.fillRect(0,0,W,H);

  // Celestial stars, sun/moon glow & aurora
  g.save();
  if(mIdx!==0&&mIdx!==4){
   g.fillStyle='rgba(255,255,255,0.58)';
   for(let i=0;i<42;i++){
    const sx=((i*197)%W),sy=((i*89)%(H*.5));
    const tw=.35+.65*Math.abs(Math.sin(now*1.4+i));
    g.globalAlpha=tw*(mIdx===2?.3:.75);
    g.fillRect(sx,sy,i%3?1.2:2,i%3?1.2:2);
   }
   g.globalAlpha=1;
  }
  const sunX=W*(mIdx===1?.8:mIdx===2?.22:.78),sunY=H*.22;
  const sunGlow=g.createRadialGradient(sunX,sunY,4,sunX,sunY,mIdx===2?150:125);
  if(mIdx===0||mIdx===4){sunGlow.addColorStop(0,'rgba(255,250,220,0.96)');sunGlow.addColorStop(.2,'rgba(255,220,130,0.42)');sunGlow.addColorStop(1,'rgba(255,200,100,0)')}
  else if(mIdx===1){sunGlow.addColorStop(0,'rgba(180,248,255,0.9)');sunGlow.addColorStop(.25,'rgba(120,90,255,0.36)');sunGlow.addColorStop(1,'rgba(60,40,160,0)')}
  else if(mIdx===2){sunGlow.addColorStop(0,'rgba(255,145,75,0.9)');sunGlow.addColorStop(.3,'rgba(255,55,20,0.36)');sunGlow.addColorStop(1,'rgba(120,20,10,0)')}
  else{sunGlow.addColorStop(0,'rgba(235,252,255,0.92)');sunGlow.addColorStop(.25,'rgba(110,220,255,0.34)');sunGlow.addColorStop(1,'rgba(40,120,190,0)')}
  g.fillStyle=sunGlow;g.beginPath();g.arc(sunX,sunY,150,0,TAU);g.fill();
  g.fillStyle=mIdx===2?'#ffad66':mIdx===1?'#dffaff':'#fffbe6';
  g.beginPath();g.arc(sunX,sunY,mIdx===2?22:18,0,TAU);g.fill();
  if(mIdx===5){
   g.save();g.translate(sunX,sunY);g.rotate(-.38);
   g.strokeStyle='#ffc782';g.lineWidth=3;g.beginPath();g.ellipse(0,0,43,9,0,0,Math.PI);g.stroke();
   for(let i=0;i<3;i++){g.rotate(now*.07+i*2);g.fillStyle='#9affe3';g.fillRect(46,0,3,3)}
   g.restore();
  }
  if(mIdx===1||mIdx===3){
   g.globalAlpha=.26;
   const aur=g.createLinearGradient(0,H*.06,W,H*.44);
   aur.addColorStop(0,mIdx===1?'#3beeff':'#5effc8');aur.addColorStop(.5,'#8d66ff');aur.addColorStop(1,'transparent');
   g.fillStyle=aur;
   g.beginPath();g.moveTo(0,H*.28);
   for(let x=0;x<=W;x+=28)g.lineTo(x,H*.21+Math.sin(x*.011+now*.65)*22+Math.cos(x*.024-now*.42)*11);
   g.lineTo(W,H*.44);g.lineTo(0,H*.44);g.closePath();g.fill();
   g.globalAlpha=1;
  }
  g.restore();

  // Dual-layer parallax backdrop (also animates gently behind Hangar menu!)
  const camX=run?run.cam.x:(WORLD_W*.5+Math.sin(now*.25)*120);
  if(mIdx>=4)drawHorizon(g,W,H,mIdx,camX,now);
  else for(let layer=0;layer<2;layer++){
   g.save();
   const px=-camX*(layer===0?.11:.23);
   if(mIdx===1){
    g.fillStyle=layer===0?'rgba(16,24,64,0.72)':'rgba(24,36,88,0.88)';
    const bw=layer===0?42:34;
    for(let i=-2;i<Math.ceil(W/bw)+4;i++){
     const idx=i-Math.floor(px/bw),wx=i*bw+(px%bw);
     const bh=H*(layer===0?.34:.25)+Math.abs(Math.sin(idx*12.7+layer*3))*H*.18;
     const by=H-bh;
     g.fillRect(wx,by,bw-3,bh);
     if(layer===1&&idx%3===0){
      g.fillStyle='rgba(80,240,255,0.28)';
      for(let wy=by+10;wy<H-34;wy+=14)g.fillRect(wx+6,wy,bw-15,4);
      g.fillStyle='rgba(24,36,88,0.88)';
     }
    }
   }else if(mIdx===3){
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
    g.fillStyle=layer===0
     ?(mIdx===2?'rgba(48,14,16,0.56)':'rgba(20,52,78,0.32)')
     :(mIdx===2?'rgba(72,22,18,0.74)':'rgba(24,66,86,0.48)');
    g.beginPath();g.moveTo(0,H);
    const baseH=layer===0?H*.5:H*.62,amp1=layer===0?56:40,amp2=layer===0?26:18;
    for(let x=0;x<=W+40;x+=28){
     const wx=x-px;
     const my=baseH+Math.sin(wx*(layer===0?.0042:.0068)+layer*1.8)*amp1+Math.cos(wx*(layer===0?.011:.016))*amp2;
     g.lineTo(x,my);
    }
    g.lineTo(W,H);g.closePath();g.fill();
    if(mIdx===0&&layer===0){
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
  drawScenery(g,W,H,mIdx,camX,now);
  if(state==='menu'&&previewTerrain){
    const h=H*.78,y=H-h;
    g.drawImage(tCv,0,y,W,h);
    const level=y+h*WATER_Y/WORLD_H;
    g.fillStyle=m.water;g.fillRect(0,level,W,H-level);
    g.fillStyle=m.foam;g.fillRect(0,level,W,2);
  }
 }

 // The scale is in world degrees. Keep its ticks legible at every camera zoom.
 function elevationLabel(rad){
  return (rad>Math.PI/2+1e-9?'빽샷 ':'실제 ')+Math.round(rad/DEG)+'°';
 }
 function drawElevation(t){
  const pose=aim(t),z=run.cam.zoom,dir=t.facing;
  const low=aim(t,t.spec.minAng).rad,high=aim(t,t.spec.maxAng).rad;
  const start=Math.min(0,Math.floor(low/(15*DEG))*15);
  const end=Math.max(90,Math.ceil(high/(15*DEG))*15);
  const r=cl(H*.235,76,104),ink='#061426',gold='#ffda63';
  g.save();
  g.translate(pose.x,pose.y);g.scale(1/z,1/z);
  const point=(a,d)=>[dir*d*Math.cos(a),-d*Math.sin(a)];
  function stroke(a,b,width,color){
   g.strokeStyle=color;g.lineWidth=width;g.beginPath();
   g.moveTo(...a);g.lineTo(...b);g.stroke();
  }
  function band(from,to,width,color){
   g.save();g.scale(dir,1);
   g.strokeStyle=color;g.lineWidth=width;
   g.beginPath();g.arc(0,0,r,-to,-from);g.stroke();g.restore();
  }
  g.lineCap='round';
  band(start*DEG,end*DEG,16,'rgba(4,16,36,.74)');
  band(start*DEG,end*DEG,1,'#8099ae');
  band(low,high,12,'#126378');
  band(low,high,3,'#70f6ff');
  if(high>90*DEG)band(Math.max(low,90*DEG),high,6,'#ffa437');
  g.font='bold 11px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.lineJoin='round';
  for(let n=start;n<=end;n+=5){
   const a=n*DEG,major=n%15===0;
   stroke(point(a,r-(major?6:3)),point(a,r+5),major?2:1,major?'#ffffff':'#afc7d9');
   if(major){
    const [x,y]=point(a,r+19);
    g.strokeStyle=ink;g.lineWidth=3;g.strokeText(n+'°',x,y);
    g.fillStyle='#f5fbff';g.fillText(n+'°',x,y);
   }
  }
  // A short needle leaves the outer trajectory dots visible while charging.
  const a=pose.rad,base=point(a,Math.max(26,25*z)),tip=point(a,r+6);
  stroke(base,tip,4,ink);stroke(base,tip,2,gold);
  g.beginPath();g.moveTo(...tip);
  g.lineTo(...point(a-.085,r-10));g.lineTo(...point(a+.085,r-10));g.closePath();
  g.strokeStyle=ink;g.lineWidth=2;g.stroke();g.fillStyle=gold;g.fill();
  const screenX=W*.5+(t.x+pose.x-run.cam.x)*z;
  const bx=cl(screenX-dir*82,40,W-40)-screenX,by=-6;
  g.fillStyle='#081628ed';g.strokeStyle=gold;g.lineWidth=1.5;
  g.beginPath();g.roundRect(bx-34,by-14,68,28,9);g.fill();g.stroke();
  g.fillStyle=gold;g.font='bold 13px system-ui';
  g.fillText(elevationLabel(a),bx,by);
  g.restore();
  return {x:pose.x+bx/z,y:pose.y+by/z};
 }

 function draw(){
  if(!g)return;
  const mIdx=run?run.mapIdx:previewTerrain?.map??d.map,m=MAPS[mIdx];
  const now=performance.now()*.001;
  drawBackdrop(g,W,H,mIdx,now);
  if(!run)return;
  g.save();
  const sx=run.cam.shake?(rnd(2)-1)*run.cam.shake:0,sy=run.cam.shake?(rnd(2)-1)*run.cam.shake:0;
  g.translate(W*.5+sx,H*.5+sy);
  g.scale(run.cam.zoom,run.cam.zoom);
  g.translate(-run.cam.x,-run.cam.y);

  // Volumetric clouds
  for(const c of run.clouds){
   const cg=g.createLinearGradient(0,c.y-c.w*.25,0,c.y+c.w*.22);
   if(mIdx>=4)continue;
   if(mIdx===2){cg.addColorStop(0,'rgba(255,165,110,0.22)');cg.addColorStop(1,'rgba(70,22,18,0.12)')}
   else{cg.addColorStop(0,'rgba(255,255,255,0.34)');cg.addColorStop(1,'rgba(170,205,235,0.12)')}
   g.fillStyle=cg;
   g.beginPath();
   g.ellipse(c.x,c.y,c.w,c.w*.21,0,0,TAU);
   g.ellipse(c.x-c.w*.35,c.y+2,c.w*.54,c.w*.18,0,0,TAU);
   g.ellipse(c.x+c.w*.32,c.y+3,c.w*.48,c.w*.17,0,0,TAU);
   g.fill();
  }

  // Wind streaks
  g.strokeStyle=m.amb;g.lineCap='round';
  const streak=Math.abs(run.wind)*1.7;
  for(const a of run.ambParticles){
   g.globalAlpha=a.a;g.lineWidth=a.s;
   g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.x+(run.wind>=0?streak:-streak)+1.5,a.y+(mIdx===3?3:mIdx===2?-2:1));g.stroke();
  }
  g.globalAlpha=1;

  // Destructible terrain
  g.drawImage(tCv,0,0);

  // Water / Lava sea
  if(mIdx===2){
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

  for(const z of run.zones){
   g.save();g.translate(z.x,z.y);g.fillStyle=z.gas?'#82ee59':'#ff7b23';
   for(let i=0;i<12;i++){
    const x=(i/11-.5)*z.r*1.75,h=10+7*Math.sin(now*6+i*3.5);
    g.globalAlpha=z.gas?.26:.74;
    g.beginPath();g.ellipse(x,-h*.55,z.gas?16:5,z.gas?14:h,Math.sin(i+now)*.3,0,TAU);g.fill();
   }
   g.globalAlpha=1;g.font='bold 11px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#081322';
   const label=(z.gas?'독구름 ':'화염 ')+z.left;
   g.strokeText(label,0,-28);g.fillText(label,0,-28);g.restore();
  }
  for(const e of run.events){
   if(!e.beam)continue;
   g.save();g.translate(e.x,e.y);g.strokeStyle='#94faff';g.lineWidth=3;
   g.beginPath();g.ellipse(0,0,10+42*e.time,6,0,0,TAU);g.stroke();
   g.setLineDash([8,6]);g.beginPath();g.moveTo(0,0);g.lineTo(0,-900);g.stroke();g.restore();
  }
  // Planted proximity mines
  for(const mn of run.mines){
   g.save();g.translate(mn.x,mn.y);
   g.fillStyle='#2b323d';g.strokeStyle='#b8c7d9';g.lineWidth=1.1;
   for(let i=0;i<5;i++){
    const a=-Math.PI*(.15+i*.175);
    g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*7.5,Math.sin(a)*7.5);g.stroke();
   }
   g.beginPath();g.arc(0,0,5,Math.PI,0);g.fill();g.stroke();
   g.fillStyle=Math.sin(now*8)>0?'#ff364d':'#ff9aa6';
   g.beginPath();g.arc(0,-2.5,2.1,0,TAU);g.fill();
   g.restore();
  }

  // Tanks
  const cur=activeTank();
  for(const t of run.tanks){
   if(!t.alive){
    if(t.deadTimer>0){
     g.save();g.globalAlpha=t.deadTimer;
     const life=.9-t.deadTimer;
     for(let i=0;i<7;i++){
      g.save();g.translate(t.x+(i-3)*life*26,t.y-14-95*life+125*life*life+i*3);
      g.rotate(life*(i-3)*6);g.fillStyle=i%2?t.spec.col:'#0f1a2a';g.fillRect(-4,-3,9,6);g.restore();
     }
     g.restore();
    }
    continue;
   }
   g.save();
   g.translate(t.x+Math.sin(now*96)*t.hitFlash*7,t.y);
   if(t.bind||t.held){
    g.strokeStyle='#d894ff';g.lineWidth=2;
    for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,-6-i*5,22,5,.14*Math.sin(now*4+i),0,TAU);g.stroke()}
   }
   if(t.spec.id==='secwind'&&t.hp<=t.maxHp*.5){
    g.save();g.globalCompositeOperation='lighter';
    g.strokeStyle=`rgba(79,255,224,${.45+.35*Math.sin(now*9)})`;g.lineWidth=2.5;
    g.beginPath();g.arc(0,-14,26+Math.sin(now*7)*2,0,TAU);g.stroke();
    g.restore();
   }
   if(t===cur&&t.prevShot&&(run.phase==='aim'||run.phase==='charging')){
     const {dx,dy}=t.prevShot,pose=aim(t),len=(t.boss?30:23);
     const px=pose.x+dx*len,py=pose.y+dy*len,plen=20+t.prevPwr*.3;
     const px2=px+dx*plen,py2=py+dy*plen;
     g.strokeStyle='rgba(255,240,170,0.72)';g.lineWidth=1.6;g.setLineDash([3,3]);
     g.beginPath();g.moveTo(px,py);g.lineTo(px2,py2);g.stroke();
     g.setLineDash([]);
     g.fillStyle='#ffe680';g.beginPath();g.arc(px2,py2,2.8,0,TAU);g.fill();
   }

   const gauge=t===cur&&!t.isAi&&(run.phase==='aim'||run.phase==='charging')?drawElevation(t):null;
   drawTankUnit(g,t.spec,{
    facing:t.facing,tilt:t.tilt,ang:t.ang,recoil:t.recoil||0,
    travel:t.travel,ammo:t.ammo,hitFlash:t.hitFlash,boss:t.boss,team:t.team,now,id:t.id
   });

   // HP bar & team nameplate
   if(gauge){
    g.translate(gauge.x,gauge.y);
    g.scale(1/run.cam.zoom,1/run.cam.zoom);
   }
   const bw=48,bh=7,tagY=gauge?-26:t.boss?-51:-43;
   g.fillStyle='rgba(5,10,18,0.85)';
   g.beginPath();g.roundRect(-bw/2,tagY,bw,bh,3.5);g.fill();
   g.strokeStyle='rgba(255,255,255,0.25)';g.lineWidth=1;g.stroke();
   const hpW=Math.max(0,(bw-2)*(t.hp/t.maxHp));
   if(hpW>0){
    g.fillStyle=t.team===0?'#4ef2a8':'#ff6678';
    g.beginPath();g.roundRect(-bw/2+1,tagY+1,hpW,bh-2,2.4);g.fill();
   }
   if(t.poison>0){
    g.fillStyle='#7dff6b';g.beginPath();g.arc(bw/2+5,tagY+3.5,3,0,TAU);g.fill();
   }
   g.font='800 10px system-ui';g.textAlign='center';
   g.strokeStyle='rgba(0,0,0,0.88)';g.lineWidth=2.8;
   const status=[t.held||t.bind?'속박'+(t.bind+Number(t.held)):'',t.poison?'중독':'',t.burning?'화상':'',t.gassed?'가스':'',t.spec.id==='secwind'&&t.hp<=t.maxHp*.5?'폭주':''].filter(Boolean).join(' ');
   const tag=t.name+' '+t.hp+(status?' · '+status:'');
   g.strokeText(tag,0,tagY-5);
   g.fillStyle=t.team===0?'#d9f7ff':'#ffdce0';
   g.fillText(tag,0,tagY-5);

   if(t===cur&&run.phase==='charging'){
    const cw=58,ch=7.5,pct=cl(run.charge,0,100),cy=tagY-23;
    g.fillStyle='rgba(6,14,28,0.92)';
    g.beginPath();g.roundRect(-cw/2,cy,cw,ch,3.8);g.fill();
    g.strokeStyle='#ffe28a';g.lineWidth=1.1;g.stroke();
    g.fillStyle=pct>70?'#ff6b4a':pct>35?'#ffd65c':'#45e8ff';
    g.beginPath();g.roundRect(-cw/2+1,cy+1,(cw-2)*pct/100,ch-2,2.6);g.fill();
    g.font='900 11px ui-monospace,monospace';g.fillStyle='#fff6cc';
    g.strokeText(Math.round(pct)+'%',0,cy-4);
    g.fillText(Math.round(pct)+'%',0,cy-4);
   }
   g.restore();
  }

  // Aiming trajectory preview
  if(cur&&!cur.isAi&&run.charging){
   const pwr=Math.max(10,run.charge);
   const w=cur.ammo===1?cur.spec.w1:cur.spec.w0;
   const pose=aim(cur),spd=(230+pwr*6.4)*(w.spd||1);
   let px=cur.x+pose.mx,py=cur.y+pose.my;
   let vx=pose.dx*spd,vy=pose.dy*spd;
   g.fillStyle=cur.teleArm?'#7efcff':'rgba(255,235,140,0.94)';
   for(let i=0;i<16;i++){
    if(!w.noWind)vx+=run.wind*10.5*(cur.teleArm?1:w.windFactor??1)*.032;
    vy+=GRAVITY*.032;px+=vx*.032;py+=vy*.032;
    if(isSolid(px,py)||py>=WATER_Y)break;
    g.globalAlpha=1-i/17;
    g.beginPath();g.arc(px,py,3.4-i*.13,0,TAU);g.fill();
   }
   g.globalAlpha=1;
  }

  // Orbital strike plasma pillars (HDR additive)
  if(run.beams.length){
   g.save();g.globalCompositeOperation='lighter';
   for(const b of run.beams){
    const k=b.life/b.max;
    g.globalAlpha=k;
    g.strokeStyle='rgba(255,60,175,0.45)';g.lineWidth=34*k;
    g.beginPath();g.moveTo(b.x0,b.y0);g.lineTo(b.x1,b.y1);g.stroke();
    g.strokeStyle=b.col;g.lineWidth=16*k;g.stroke();
    g.strokeStyle='#fff';g.lineWidth=5.5*k;g.stroke();
    // Descending plasma shock rings along orbital pillar
    g.strokeStyle='#9efaff';g.lineWidth=2;
    for(let ry=((1-k)*240)%70;ry<b.y1;ry+=70){
     g.beginPath();g.ellipse(b.x0,ry,16*k,4.5*k,0,0,TAU);g.stroke();
    }
   }
   g.restore();
  }

  // Projectiles (HDR ribbon trails + Commercial Warhead / Missile Models!)
  for(const p of run.projs){
   if(p.delay>0)continue;
   if(p.trailPts&&p.trailPts.length>1){
    g.save();g.globalCompositeOperation='lighter';
    for(let i=1;i<p.trailPts.length;i++){
     const a=p.trailPts[i-1],b=p.trailPts[i],frac=i/p.trailPts.length;
     g.strokeStyle=p.rocket?p.col:p.trail;g.globalAlpha=frac*.76;
     g.lineWidth=(p.rocket?8:p.isEmber?2.6:5.2)*frac;g.lineCap='round';
     g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();
    }
    g.restore();
   }
   g.save();
   const size=cl(1.22/run.cam.zoom,1,2);
   if(p.lock?.alive&&p.owner.spec.id!=='supertank'){
    g.save();g.translate(p.lock.x,p.lock.y-13);
    const r=24+2*Math.sin(p.age*12);
    for(let i=0;i<4;i++){
     g.rotate(Math.PI/2);g.beginPath();g.moveTo(r-10,r);g.lineTo(r,r);g.lineTo(r,r-10);
     g.strokeStyle='#301137';g.lineWidth=5;g.stroke();
     g.strokeStyle=p.col;g.lineWidth=2.6;g.stroke();
    }
    g.restore();
   }
   g.translate(p.x,p.y);g.scale(size,size);
   if(p.homing&&p.owner.spec.id!=='supertank'){
    g.fillStyle='#180e30';g.strokeStyle=p.col;g.lineWidth=1;
    g.beginPath();g.roundRect(-17,-34,34,16,6);g.fill();g.stroke();
    g.fillStyle='#fff';g.font='bold 10px sans-serif';g.textAlign='center';
    g.fillText(!p.lock?(p.vy>=0?'탐색':'상승'):p.lock.alive?'추적':'해제',0,-22);
   }
   g.rotate(Math.atan2(p.vy,p.vx));
   drawWarhead(g,p.shape||'shell',p.col,p.trail,p.age,true);
   g.restore();
  }

  // Particles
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

  // Popups
  for(const pp of run.popups){
   g.save();g.globalAlpha=cl(pp.life/pp.max,0,1);
   g.font=(pp.big?'900 16px':'800 13px')+' system-ui';g.textAlign='center';
   g.strokeStyle='rgba(0,0,0,0.85)';g.lineWidth=3.5;g.strokeText(pp.txt,pp.x,pp.y);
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
  const cur=activeTank(),uEl=hudEl.querySelector('.ft-unit');
  const order=hudEl.querySelector('.ft-order');
  if(cur&&order){
   const ready=t=>t.ready+(t===cur?t.spec.delay+t.extra+(run.phase==='aim'&&t.ammo&&!t.teleArm?80:0):0);
   const line=run.tanks.filter(t=>t.alive).sort((a,b)=>ready(a)-ready(b)||a.id-b.id);
   const msg=run.phase==='over'?'전투 종료':'다음  '+(cur.shotsLeft>1?cur.name+' 추가 사격':line[0]?.name||'—');
   if(order.textContent!==msg)order.textContent=msg;
  }
  if(cur&&uEl)uEl.textContent=`${cur.name} · HP ${cur.hp}`;
  const zBtn=hudEl.querySelector('[data-a=zoom]');
  if(zBtn)zBtn.textContent='🔍 '+['광각','표준','확대'][zoomMode]+' '+Math.round(run.cam.zoom*100)+'%';
 }

 function syncAngles(t){
  const el=dockEl.querySelector('.ft-ang');
  const local='포각 '+Math.round(t.ang)+'°',actual=elevationLabel(aim(t).rad);
  if(el.firstChild.textContent!==local)el.firstChild.textContent=local;
  if(el.lastChild.textContent!==actual)el.lastChild.textContent=actual;
 }
 function syncDock(){
  if(!dockEl||!run)return;
  const cur=activeTank(),locked=!cur||cur.isAi||run.phase!=='aim';
  if(cur){
   syncAngles(cur);
   dockEl.querySelector('.ft-bar.fuel i').style.width=Math.round((cur.fuel/cur.maxFuel)*100)+'%';
   dockEl.querySelector('.ft-bar.fuel em').textContent='연료 '+Math.round(cur.fuel);
   const pwrVal=run.charging?run.charge:(cur.prevPwr||0);
   dockEl.querySelector('.ft-bar.pwr i').style.width=Math.round(pwrVal)+'%';
   dockEl.querySelector('.ft-bar.pwr em').textContent=run.charging?'파워 '+Math.round(pwrVal)+'%':(cur.prevPwr!=null?`파워 (직전 ${cur.prevPwr}%)`:'파워 (길게 누름)');
   const prevEl=dockEl.querySelector('.ft-prev');
   if(cur.prevPwr!=null){prevEl.hidden=false;prevEl.style.left=cur.prevPwr+'%'}else prevEl.hidden=true;

   const ammoBtn=dockEl.querySelector('.ft-ammo');
   const w=cur.ammo===1?cur.spec.w1:cur.spec.w0;
   const aName=ammoBtn.querySelector('b'),aSub=ammoBtn.querySelector('small');
   if(aName)aName.textContent=(cur.ammo===1?'★ ':'')+w.name;
   if(aSub)aSub.textContent=cur.teleArm?'순간이동 장전':(cur.ammo===0&&cur.cool[1]>0?`특수탄 ${cur.cool[1]}턴`:(w.homing?(cur.spec.id==='missile'?'피아 구분 없음':'적 추적'):w.windFactor?'바람 영향 ½':cur.ammo===1?'특수탄 장전':'탄종 전환'));
   ammoBtn.classList.toggle('sp',cur.ammo===1);
   ammoBtn.disabled=locked||(cur.cool[1]>0&&cur.ammo===0);

   const aKey=`${cur.type}:${cur.ammo}:${cur.teleArm?1:0}`;
   if(aKey!==lastAmmoKey){
    lastAmmoKey=aKey;
    paintWarheadBadge(ammoCv,w,cur.teleArm);
   }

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
  else if(idx===2){cur.hp=Math.min(cur.maxHp,cur.hp+35);spawnPopup(cur.x,cur.y-36,'REPAIR +35','#6effa8',true);syncHud()}
  else if(idx===3){cur.teleArm=true;spawnPopup(cur.x,cur.y-36,'TELEPORT ARMED','#7efcff',true);setBanner('텔레포트 탄 장전! 착탄 지점으로 이동합니다')}
  syncDock();
 }

 function showSheet(html,wide=false){
  sheetEl.classList.toggle('lobby',wide);
  sheetEl.innerHTML=`<div class="ft-card${wide?' wide':''}">${html}</div>`;
  sheetEl.hidden=false;
 }
 function hideSheet(){sheetEl.hidden=true;hangarCv=null}

 function showLobby(){
  inspected=-1;
  state='menu';
  const field=prepareField();
  const windLimit=d.mode==='campaign'?STAGES[d.stage].wind:field.wind||9;
  if(hudEl)hudEl.hidden=true;
  if(dockEl)dockEl.hidden=true;
  const slots=lobbySlots();
  draftSlot=cl(draftSlot,0,slots.length-1);
  const curSlot=slots[draftSlot],sel=TANKS[curSlot.tank],multi=slots.length>1;
  const curTm=d.mode==='pvp'?d.pvpTeam:d.team;
  const totalStars=Object.values(d.stars).reduce((a,b)=>a+b,0);
  const stageCards=STAGES.map((st,i)=>{
   const stars='★'.repeat(d.stars[i]||0)+'☆'.repeat(3-(d.stars[i]||0));
   return `<button class="ft-st ${d.stage===i?'on':''}" data-st="${i}"><b>${i+1}탄</b><span>${stars}</span></button>`;
  }).join('');
  const tankCards=TANKS.map((t,i)=>{
   const tags=multi?slots.filter(s=>s.tank===i).map(s=>`<span class="${s.team===1?'t1':''}">${s.label}</span>`).join(''):'';
   return `<button class="ft-tank ${curSlot.tank===i?'on':''}" style="--tk:${t.col}" data-tk="${i}"><i></i><canvas aria-hidden="true" width="96" height="72"></canvas>${tags?`<span class="ft-tk-tags">${tags}</span>`:''}<b>${i===goldIndex&&curSlot.tank!==i?'🎲 랜덤':t.name}</b><small>${i===goldIndex?'황금 3%':t.role}</small></button>`;
  }).join('');
  let slotBar='';
  if(multi){
   let vsDone=false;
   const pills=slots.map((s,idx)=>{
    let pre='';
    if(s.team===1&&!vsDone){vsDone=true;pre='<span class="ft-vs">VS</span>'}
    return `${pre}<button class="ft-slot ${s.team===1?'t1':''} ${idx===draftSlot?'cur':''}" data-sl="${idx}"><em>${s.label}</em><b>${TANKS[s.tank].name}</b></button>`;
   }).join('');
   slotBar=`<div class="ft-slots">${pills}<button class="ft-rand" data-a="randSlots" title="랜덤 편성">🎲</button></div>`;
  }

  showSheet(`
   <div class="ft-top">
    <button data-a="exit">‹ 목록</button>
    <div class="ft-brand">
     <img src="fortress-icon.webp" alt="">
     <h2>포트리스 캐논</h2><button data-a="compare">전차 비교</button>
     <div class="ft-kpis">
      <span>승리<b>${d.wins}승</b></span>
      <span>최고<b>${bestScore().toLocaleString()}</b></span>
      <span>별점<b>★ ${totalStars}/30</b></span>
     </div>
    </div>
    <button data-a="mute">${d.mute?'🔇 음소거':'🔊 효과음'}</button>
   </div>
   <div class="ft-body">
    <div class="ft-hangar">
     <div class="ft-bay">
      <canvas id="ftPreviewCv"></canvas>
      <button class="ft-inspect" type="button" aria-label="전차로 돌아가기"><b></b><span>전차 보기 ↩</span><small></small><strong></strong></button>
      <div class="ft-bay-tag"><em>${multi?curSlot.label+' · ':''}${sel.code}</em><span>${sel.name} · ${sel.role}</span></div>
      <div class="ft-skill">${crews[sel.id][1]}</div><div class="ft-bay-specs"><span>HP ${sel.hp}</span><span>기동 ${sel.move}</span><span>포각 ${sel.minAng}°~${sel.maxAng}°</span></div>
     </div>
     <button class="ft-field" aria-pressed="${overview}"><b>${field.name}</b><span>최대 풍속 ${windLimit}</span><em>${overview?'전차 보기':'지형 보기'} ⤢</em></button>
     <div class="ft-weaps">
      <div class="ft-wcard" role="button" tabindex="0" aria-pressed="false">
       <div class="ft-whead"><canvas data-wcv="0"></canvas><div><b>● ${sel.w0.name}</b><small>위력 ${sel.w0.dmg}${sel.w0.spread||sel.w0.burst?'×'+(sel.w0.spread||sel.w0.burst):''} · 반경 ${sel.w0.rad}</small></div></div>
       <p>${sel.w0.desc}</p>
      </div>
      <div class="ft-wcard sp" role="button" tabindex="0" aria-pressed="false">
       <div class="ft-whead"><canvas data-wcv="1"></canvas><div><b>★ ${sel.w1.name}</b><small>위력 ${sel.w1.dmg}${countShots(sel.w1)>1?'×'+countShots(sel.w1):''} · 쿨 ${sel.w1.cool||2}턴</small></div></div>
       <p>${sel.w1.desc}</p>
      </div>
     </div>
    </div>
    <div class="ft-mission">
     <div class="ft-tabs">
      <button class="${d.mode==='campaign'?'on':''}" data-md="campaign">캠페인</button>
      <button class="${d.mode==='skirmish'?'on':''}" data-md="skirmish">AI 대전</button>
      <button class="${d.mode==='pvp'?'on':''}" data-md="pvp">2인 대전</button>
     </div>
     ${slotBar}
     <div class="ft-tanks">${tankCards}</div>
     ${d.mode==='campaign'?`<div class="ft-stages">${stageCards}</div><p class="ft-st-desc">${STAGES[d.stage].name} — ${STAGES[d.stage].desc}</p>`:`
     <div class="ft-opts">
      <div class="ft-opt"><span>전장</span><div class="ft-pills ft-maps">${MAPS.map((m,i)=>`<button class="${d.map===i?'on':''}" data-map="${i}">${m.name}</button>`).join('')}</div></div>
      <div class="ft-opt"><span>대진 편성</span><div class="ft-pills"><button class="${curTm===0?'on':''}" data-tm="0">${d.mode==='pvp'?'1:1 (2대)':'1 vs 1'}</button><button class="${curTm===1?'on':''}" data-tm="1">${d.mode==='pvp'?'2:2 (4대)':'2 vs 2 (아군 2대)'}</button></div></div>
      ${d.mode==='skirmish'?`<div class="ft-opt"><span>AI 난이도</span><div class="ft-pills">${['쉬움','보통','어려움','마스터'].map((s,i)=>`<button class="${d.diff===i?'on':''}" data-df="${i}">${s}</button>`).join('')}</div></div>`:''}
     </div>`}
     <button class="go" data-a="start">전투 출격 ▶</button>
    </div>
   </div>
  `,true);

  sheetEl.querySelectorAll('.ft-tank canvas').forEach((cv,i)=>{
   const c=cv.getContext('2d');c.translate(44,68);c.scale(1.8,1.8);
   drawTankUnit(c,TANKS[i],{ang:35,now:1});
  });
  hangarCv=sheetEl.querySelector('#ftPreviewCv');
  const fieldBtn=sheetEl.querySelector('.ft-field');
  function setOverview(value){
   overview=value;
   hangarCv.parentElement.classList.toggle('overview',value);
   fieldBtn.setAttribute('aria-pressed',String(value));
   fieldBtn.querySelector('em').textContent=(value?'전차 보기':'지형 보기')+' ⤢';
  }
  setOverview(overview);
  fieldBtn.onclick=()=>{if(inspected>=0)inspect(-1);setOverview(!overview);drawHangarPreview(performance.now()*.001)};
  draw();
  const detail=sheetEl.querySelector('.ft-inspect'),cards=sheetEl.querySelectorAll('.ft-wcard');
  function inspect(index){
   setOverview(false);
   inspectAt=performance.now()*.001;
   inspected=index===inspected?-1:index;
   detail.parentElement.classList.toggle('inspect',inspected>=0);
   cards.forEach((card,i)=>card.setAttribute('aria-pressed',String(i===inspected)));
   if(inspected>=0){
    const w=inspected?sel.w1:sel.w0;
    detail.style.color=w.col;
    detail.querySelector('b').textContent=w.name;
    detail.querySelector('small').textContent=cards[index].querySelector('small').textContent+(index?' · 반경 '+w.rad:'');
    detail.querySelector('strong').textContent=w.desc;
   }
   drawHangarPreview(performance.now()*.001);
  }
  detail.onclick=()=>inspect(-1);
  cards.forEach((card,i)=>{
   card.onclick=()=>inspect(i);
   card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click()}};
  });
  paintWarheadBadge(sheetEl.querySelector('[data-wcv="0"]'),sel.w0,false);
  paintWarheadBadge(sheetEl.querySelector('[data-wcv="1"]'),sel.w1,false);
  drawHangarPreview(performance.now()*.001);

  sheetEl.querySelector('[data-a=exit]').onclick=close;
  sheetEl.querySelector('[data-a=mute]').onclick=()=>{d.mute=!d.mute;save();showLobby()};
  sheetEl.querySelectorAll('[data-md]').forEach(b=>b.onclick=()=>{d.mode=b.dataset.md;draftSlot=0;save();showLobby()});
  sheetEl.querySelectorAll('[data-sl]').forEach(b=>b.onclick=()=>{draftSlot=+b.dataset.sl;sfx('tick');showLobby()});
  sheetEl.querySelector('[data-a=compare]').onclick=()=>compareTanks(sel);
  const randBtn=sheetEl.querySelector('[data-a=randSlots]');
  if(randBtn)randBtn.onclick=()=>{
   slots.forEach(s=>s.set(pickTank()));
   save();sfx('item');showLobby();
  };
  sheetEl.querySelectorAll('[data-tk]').forEach(b=>b.onclick=()=>{
   overview=false;
   curSlot.set(+b.dataset.tk===goldIndex?pickTank():+b.dataset.tk);
   if(multi)draftSlot=(draftSlot+1)%slots.length;
   save();sfx('tick');showLobby();
  });
  sheetEl.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{d.stage=+b.dataset.st;save();showLobby()});
  sheetEl.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>{d.map=+b.dataset.map;save();showLobby()});
  sheetEl.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{
   if(d.mode==='pvp')d.pvpTeam=+b.dataset.tm;else d.team=+b.dataset.tm;
   draftSlot=0;save();showLobby();
  });
  sheetEl.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{d.diff=+b.dataset.df;save();showLobby()});
  sheetEl.querySelector('[data-a=start]').onclick=()=>{
   if(hudEl)hudEl.hidden=false;
   if(dockEl)dockEl.hidden=false;
   resize();
   run=newMatch({mode:d.mode,stage:d.stage,map:d.map,team:d.team,pvpTeam:d.pvpTeam,diff:d.diff});
   overview=false;state='play';hideSheet();syncHud();syncDock();
   setBanner(run.mapIdx===5?'별빛 군도 · 강풍과 발판 추락 주의':run.mapIdx===4?'노을 풍차 · 뒤쪽 언덕에서 90°를 넘기면 빽샷!':`${activeTank().name}의 턴! 전차 드래그로 조준 · 발사 버튼을 길게 누르세요`);
   sfx('item');
  };
 }

 function showPause(){
  if(state==='pause'||!run||run.phase==='over')return;
  cancelInput();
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
  const win=run.winner===0,isPvp=run.cfg.mode==='pvp';
  const drawMatch=run.winner===-1;
  const titleTxt=drawMatch?'무승부':isPvp?(win?'1P (청팀) 승리!':'2P (홍팀) 승리!'):(win?'전투 승리!':'아군 전멸...');
  const descTxt=drawMatch?'양 팀의 전차가 모두 파괴됐습니다.':isPvp
   ?`${win?'1P 청팀':'2P 홍팀'} 전차 부대가 전장을 완벽히 제압했습니다!`
   :(win?(run.cfg.mode==='campaign'?STAGES[run.cfg.stage].name+' 클리어!':'완벽한 포격으로 전장을 제압했습니다!'):'바람과 지형을 다시 읽어 재도전해 보세요.');
  showSheet(`
   <h2>${titleTxt}</h2>
   <p>${descTxt}</p>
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
  if(!cv||!el)return;
  const st=cv.parentElement;
  const nw=st.clientWidth||el.clientWidth,nh=st.clientHeight||el.clientHeight;
  if(!nw||!nh)return;
  W=Math.max(320,Math.floor(nw));H=Math.max(200,Math.floor(nh));
  dpr=window.hanpanDpr(2,devicePixelRatio||1);
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  if(state==='menu'&&previewTerrain)draw();
  if(run){
   run.cam.zoom=calcZoom(zoomMode);
   syncHud();
  }
  lastAmmoKey='';
  if(run&&state==='play')syncDock();
 }

 // Converts client coordinates to logical landscape canvas coordinates (supports portrait 90° CSS fallback)
 function localPoint(cx,cy){
  const box=cv.getBoundingClientRect();
  return getComputedStyle(el).getPropertyValue('--ft-rotated').trim()==='1'
   ? {x:cy-box.top,y:box.right-cx}
   : {x:cx-box.left,y:cy-box.top};
 }

 function screenToWorld(cx,cy){
  const p=localPoint(cx,cy);
  return {
   x:(p.x-W*.5)/run.cam.zoom+run.cam.x,
   y:(p.y-H*.5)/run.cam.zoom+run.cam.y
  };
 }

 function cancelInput(){
  if(!run)return;
  run.aimPointer=null;run.dragCam=null;run.firePointer=null;
  if(run.charging){
   run.charging=false;run.charge=0;
   if(run.phase==='charging')run.phase='aim';
   dockEl.querySelector('.ft-fire').classList.remove('charging');
   syncDock();
  }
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
  for(const [control,sign] of [['up',1],['down',-1]]){
   const btn=dockEl.querySelector('[data-c='+control+']');
   let timer;
   const stop=()=>clearTimeout(timer);
   const adjust=step=>{
    const t=activeTank();
    if(state!=='play'||!t||t.isAi||run.phase!=='aim'||!btn.isConnected)return;
    t.ang=cl(Math.round(t.ang)+sign*step,t.spec.minAng,t.spec.maxAng);
    syncDock();
    if(t.ang!==(sign>0?t.spec.maxAng:t.spec.minAng))timer=setTimeout(()=>adjust(2),step===1?260:70);
   };
   btn.addEventListener('pointerdown',e=>{
    e.preventDefault();stop();btn.setPointerCapture(e.pointerId);adjust(1);
   });
   for(const event of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(event,stop);
  }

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
   if(e.button!==0||state!=='play'||!t||t.isAi||run.phase!=='aim')return;
   fireBtn.setPointerCapture(e.pointerId);
   run.aimPointer=null;run.dragCam=null;run.firePointer=e.pointerId;
   run.phase='charging';run.charge=4;run.chargeDir=1;run.charging=true;
   fireBtn.classList.add('charging');syncDock();
  });
  fireBtn.addEventListener('pointerup',e=>{
   if(!run||run.firePointer!==e.pointerId||!run.charging)return;
   run.firePointer=null;run.charging=false;fireBtn.classList.remove('charging');
   const t=activeTank();
   if(state==='play'&&run.phase==='charging'&&t&&!t.isAi)fireWeapon(t,t.ang,Math.max(10,run.charge));
   syncDock();
  });
  for(const event of ['pointercancel','lostpointercapture']){
   fireBtn.addEventListener(event,e=>{if(run?.firePointer===e.pointerId)cancelInput()});
  }

  // Drag from the tank toward the desired heading. Only the button controls power.
  cv.addEventListener('pointerdown',e=>{
   if(!run||state!=='play'||run.charging||run.aimPointer!==null||run.dragCam)return;
   cv.setPointerCapture(e.pointerId);
   const w=screenToWorld(e.clientX,e.clientY),p=localPoint(e.clientX,e.clientY),t=activeTank();
   if(run.phase==='aim'&&t&&!t.isAi&&Math.hypot(w.x-t.x,w.y-(t.y-15))*run.cam.zoom<62){
    run.aimPointer=e.pointerId;
   }else{
    run.dragCam={id:e.pointerId,lx:p.x,ly:p.y};
    run.cam.manual=3.5;
   }
  });
  cv.addEventListener('pointermove',e=>{
   if(!run||state!=='play')return;
   if(run.aimPointer===e.pointerId&&run.phase==='aim'){
    const w=screenToWorld(e.clientX,e.clientY),t=activeTank();
    if(!t||t.isAi)return;
    const pose=aim(t),dx=w.x-t.x-pose.x,dy=w.y-t.y-pose.y;
    if(Math.hypot(dx,dy)*run.cam.zoom>10){
     dragAim(t,dx,dy);
     syncAngles(t);
    }
   }else if(run.dragCam&&run.dragCam.id===e.pointerId){
    const p=localPoint(e.clientX,e.clientY);
    const dx=p.x-run.dragCam.lx,dy=p.y-run.dragCam.ly;
    run.dragCam.lx=p.x;run.dragCam.ly=p.y;
    run.cam.tx=cl(run.cam.tx-dx/run.cam.zoom,160,WORLD_W-160);
    run.cam.ty=cl(run.cam.ty-dy/run.cam.zoom,100,WORLD_H-100);
    run.cam.x=run.cam.tx;run.cam.y=run.cam.ty;
    run.cam.manual=3.5;
   }
  });
  const endCv=e=>{
   if(!run)return;
   if(run.aimPointer===e.pointerId)run.aimPointer=null;
   if(run.dragCam&&run.dragCam.id===e.pointerId)run.dragCam=null;
  };
  cv.addEventListener('pointerup',endCv);
  cv.addEventListener('pointercancel',endCv);
  cv.addEventListener('lostpointercapture',endCv);

  hudEl.querySelector('[data-a=zoom]').onclick=()=>{
   if(!run)return;
   zoomMode=(zoomMode+1)%3;
   run.cam.zoom=calcZoom(zoomMode);
   syncHud();
  };
  hudEl.querySelector('[data-a=focus]').onclick=()=>{
   const t=activeTank();if(!run||!t)return;
   run.cam.manual=0;run.cam.tx=t.x+t.facing*80;run.cam.ty=t.y-52;
  };
  hudEl.querySelector('[data-a=pause]').onclick=showPause;
 }

 function onKeyDown(e){
  if(state!=='play'||!run)return;
  keys.add(e.code);
  const t=activeTank();
  if(e.code==='Tab'&&t&&!t.isAi&&run.phase==='aim'){
   e.preventDefault();dockEl.querySelector('.ft-ammo')?.click();
  }else if(['Digit1','Digit2','Digit3','Digit4'].includes(e.code)){
   useItem(Number(e.code.slice(5))-1);
  }
 }
 function onKeyUp(e){
  keys.delete(e.code);
 }

 function loop(now){
  raf=requestAnimationFrame(loop);
  if(hiddenPause||document.hidden||!window.hanpanFrame(loop,now,state==='menu'?'preview':'play'))return;
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(state==='menu'){drawHangarPreview(now*.001);return}
  step(dt);draw();
 }

 function open(){
  if(el)return;
  screen='fortress';
  document.title='한판 · 포트리스';
  hiddenPause=false;
  el=document.createElement('div');el.id='fortress';
  el.innerHTML=`
   <div class="ft-stage"><canvas></canvas><div class="ft-banner" style="opacity:0"></div></div>
   <div class="ft-hud" hidden>
    <div class="ft-order"></div><div class="ft-hud-l"><button data-a="pause">⏸</button><span class="ft-pill ft-score">0점</span><span class="ft-pill ft-unit">P1 캐논</span></div>
    <div class="ft-hud-c"><div class="ft-wind">바람 <b>0</b></div><span class="ft-pill ft-timer">20s</span></div>
    <div class="ft-hud-r"><button data-a="focus">🎯 내 전차</button><button data-a="zoom">🔍 표준 100%</button></div>
   </div>
   <div class="ft-dock" hidden>
    <div class="ft-dock-l">
     <div class="ft-bar fuel"><i></i><em>연료</em></div>
     <div class="ft-pads">
      <div class="ft-pad"><button data-c="left">◀</button><button data-c="right">▶</button></div>
      <div class="ft-pad"><button data-c="down">▼</button><span class="ft-ang"><small></small><b></b></span><button data-c="up">▲</button></div>
     </div>
    </div>
    <div class="ft-dock-c">
     <div class="ft-it-row">${ITEMS.map((it,i)=>`<button class="ft-it" data-it="${i}" title="${it.desc}">${it.name}</button>`).join('')}</div>
     <div class="ft-bar pwr"><i></i><span class="ft-prev" hidden></span><em>파워 (길게 누름)</em></div>
    </div>
    <div class="ft-dock-r">
     <button class="ft-ammo"><canvas></canvas><span><b>고폭탄</b><small>탄종 전환</small></span></button>
     <button class="ft-fire">발사<small>길게 눌렀다 떼기</small></button>
    </div>
   </div>
   <div class="ft-sheet" hidden></div>`;
  document.body.append(el);
  cv=el.querySelector('.ft-stage>canvas');hudEl=el.querySelector('.ft-hud');dockEl=el.querySelector('.ft-dock');
  sheetEl=el.querySelector('.ft-sheet');bannerEl=el.querySelector('.ft-banner');ammoCv=dockEl.querySelector('.ft-ammo canvas');
  el.oncontextmenu=e=>e.preventDefault();
  bindInput();resize();
  window.reefDisplay?.enter(el,resize);
  window.addEventListener('resize',resize);
  window.addEventListener('blur',cancelInput);
  window.addEventListener('keydown',onKeyDown);
  window.addEventListener('keyup',onKeyUp);
  showLobby();
  last=performance.now();raf=requestAnimationFrame(loop);
 }

 function close(){
  window.reefDisplay?.exit();
  cancelAnimationFrame(raf);raf=0;keys.clear();
  window.removeEventListener('resize',resize);
  window.removeEventListener('blur',cancelInput);
  window.removeEventListener('keydown',onKeyDown);
  window.removeEventListener('keyup',onKeyUp);
  previewTerrain=null;overview=false;
  el?.remove();el=cv=g=hudEl=dockEl=sheetEl=bannerEl=ammoCv=hangarCv=null;run=null;state='closed';
  home();
 }

 function back(){
  if(!el)return false;
  if(state==='menu'){
   const panel=sheetEl.querySelector('.ft-compare');
   if(panel){panel.remove();return true}
   if(inspected>=0){sheetEl.querySelector('.ft-inspect').click();return true}
   if(overview){sheetEl.querySelector('.ft-field').click();return true}
  }
  if(state==='menu'||state==='over'){close();return true}
  if(state==='pause'){state='play';hideSheet();return true}
  showPause();return true;
 }

 window.addEventListener('hanpanPause',()=>{hiddenPause=true;ac?.suspend?.().catch(()=>{});if(state==='play')showPause()});
 window.addEventListener('hanpanResume',()=>{hiddenPause=false;if(!d.mute)ac?.resume?.().catch(()=>{})});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenPause=true;if(state==='play')showPause()}else hiddenPause=false});

 return {card,open,close,back,best:bestScore,wins:winsCount,playing:()=>state==='play'||state==='pause'||state==='menu'||state==='over'};
})();
