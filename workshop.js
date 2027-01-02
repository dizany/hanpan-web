// 미니 공방 (별빛 연금 공방 · 디저트 카페 · 전설의 대장간): endless merge & tycoon game.
const workshop=(()=>{
 const key='hanpan.workshop.v1';
 const THEMES=[
  {
   id:'alchemy',name:'달빛 마법사의 유리 온실',short:'연금 공방',compact:'달빛 유리 온실',gen:'마력 가마솥',genSub:'별빛 재료를 소환해요',
   accent:'#c084fc',gold:'#ffd98e',bg:'linear-gradient(120deg,#192342,#151d34)',
   guests:['해달 선장','별빛 마법사','밤의 천문학자','숲의 현자'],
   items:['별가루','월광석 수정','달빛 물약','발광 약초 화분','별자리 나침반','봉인 두루마리','영혼의 천칭','은하수 손거울','성좌의 지팡이','현자의 돌','성좌 드림캐처','태양의 황금 열쇠','오로라 프리즘','불사조 연금 성배','피닉스 깃펜 & 잉크','시공의 모래시계','천상의 별빛 하프','마력의 호롱램프','부유 연금 첨탑','별빛 세계수']
  },
  {
   id:'cafe',name:'포근한 디저트 카페',short:'디저트 카페',gen:'오븐 반죽기',genSub:'달콤한 반죽을 구워요',
   accent:'#f472b6',gold:'#fde68a',bg:'linear-gradient(155deg,#441d38,#191326)',
   guests:['단골 토끼','미식가 고양이','해달 선장','달콤 요정'],
   items:['고운 밀가루','버터 반죽','크루아상','딸기 타르트','마카롱 세트','티라미수','과일 파르페','생크림 케이크','2단 케이크','웨딩 케이크','디저트 타워','파티시에 왕관','에메랄드 보석 파르페','로열 초코 분수 타워','은하수 크레페 케이크','천상의 티 파티 세트','그랑 크라운 케이크','별빛 샹들리에 케이크','신화의 슈가 캐슬','영원의 오로라 뷔페']
  },
  {
   id:'forge',name:'전설의 대장간',short:'대장간',gen:'불꽃 모루',genSub:'단단한 광석을 두드려요',
   accent:'#fb923c',gold:'#fde047',bg:'linear-gradient(155deg,#442216,#171321)',
   guests:['초보 모험가','왕국 기사','드래곤 헌터','해달 선장'],
   items:['철광석','구리 주괴','단검','브로드소드','기사의 방패','미스릴 창','룬 도끼','화염 마검','용비늘 갑옷','천공의 활','엑스칼리버','신화의 왕좌검','드래곤 할버드','천공의 성운 방패','심판의 룬 대검','아스트랄 전신 갑옷','창세의 신기 트라이던트','태초의 용신 대검','성좌의 무한 건틀릿','우주의 제네시스 해머']
  }
 ];

 function itemName(ti,lv){
  const list=THEMES[ti].items;
  if(lv<=20)return list[lv-1]||list[list.length-1];
  return `${lv>=41?'무한':'신화'} ${list[(lv-21)%20]}`;
 }

 // Source rectangles in workshop-cafe.webp, in the same order as THEMES[1].items.
 const cafeTiles=[
  [0,18,278,258],[284,29,271,248],[560,25,280,248],[843,22,277,250],
  [9,290,270,256],[290,282,268,266],[579,283,236,268],[840,284,278,267],
  [13,557,267,268],[284,555,267,270],[568,554,248,285],[830,563,284,256],
  [45,830,209,260],[289,830,244,261],[552,844,262,229],[820,820,298,260],
  [16,1097,261,286],[284,1095,253,289],[547,1076,272,305],[820,1088,294,297]
 ];
 // Rectangles in workshop-forge.webp ordered by forge level.
 const forgeTiles=[
  [7,21,267,243],[285,32,272,232],[561,8,264,264],[836,5,264,267],
  [20,276,249,278],[280,276,276,277],[559,277,267,276],[835,275,278,279],
  [5,557,273,271],[289,555,259,274],[558,558,268,271],[841,554,259,274],
  [5,830,273,266],[285,831,274,264],[562,830,267,265],[849,829,265,266],
  [7,1097,264,291],[278,1098,281,291],[561,1098,253,287],[839,1097,281,292]
 ];
 const alchemyTiles=[
  [2,5,275,264],[294,3,245,265],[586,3,222,265],[843,5,273,268],
  [2,273,267,282],[282,274,274,278],[560,276,280,277],[847,275,270,280],
  [22,556,265,284],[289,565,270,265],[586,556,225,285],[850,555,271,266],
  [3,846,277,240],[294,834,258,266],[583,841,251,253],[892,822,188,275],
  [0,1097,285,295],[327,1101,184,293],[565,1094,236,305],[839,1099,278,300]
 ];
 const sheets={alchemy:alchemyTiles,cafe:cafeTiles,forge:forgeTiles};
 // Motion is enabled only on active game pieces and the enlarged illustration.
 function enchantment(level){
  switch(level){
   case 2:return '<path class="ws-glint" fill="#fff" d="M26 7l1.7 7L34 16l-6.3 1.5L26 25l-1.6-7.5L18 16l6.4-2z"/>';
   case 3:return '<g class="ws-bubbles" stroke="#d5ffff" stroke-width=".45" fill="#9affff55"><circle cx="18" cy="36" r="1.5"/><circle cx="28" cy="34" r="1"/><circle cx="24" cy="39" r=".8"/></g>';
   case 16:return '<path class="ws-sand" stroke="#fffab2" stroke-width=".85" stroke-dasharray=".8 1.4" d="M24 21v12"/>';
   default:return '';
  }
 }
 // Alchemy inventory sprites. The detailed sheet remains in the book preview.
 const iconTiles=[
  [17,12,263,264],[312,13,242,265],[601,11,223,267],[862,6,250,270],
  [27,284,230,278],[285,285,269,270],[560,284,276,278],[883,276,204,287],
  [50,563,232,273],[295,575,259,242],[592,564,216,270],[840,563,258,264],
  [17,847,269,226],[314,817,221,270],[591,834,237,255],[880,827,201,260],
  [8,1092,278,299],[328,1091,188,292],[570,1089,225,308],[825,1088,297,308]
 ];
 const ringStart=21;
 function ringColor(lv){
  return lv>=41?'#94eada':'#cfb2ff';
 }
 function levelRing(lv){
  if(lv<ringStart)return '';
  const tint=ringColor(lv);
  return `<g fill="none" stroke="${tint}">
   <circle cx="24" cy="24" r="21.5" opacity=".42" stroke-width="1"/>
   <g class="ws-ring" style="animation-delay:-${Math.floor(performance.now()%7000)}ms" stroke-linecap="round">
    <path d="M7 10.83A21.5 21.5 0 0 1 24 2.5" stroke-width="1.5"/>
    <circle cx="24" cy="2.5" r="1.7" fill="#fff" stroke-width=".7"/>
    <circle cx="24" cy="45.5" r="1.15" fill="${tint}" stroke="none"/>
    <path d="M34 43A21.5 21.5 0 0 1 24 45.5" stroke-width="1.4"/>
   </g>
  </g>`;
 }
 // Small storage and display slots use an independent HTML ring so the
 // WebView can animate it without repainting the clipped SVG sprite.
 function heldArt(lv){
  if(lv<ringStart)return itemSvg(data.active,lv);
  return `<i class="ws-held" aria-hidden="true" style="--rim:${ringColor(lv)};--phase:-${Math.floor(performance.now()%5000)}ms">
   ${itemSvg(data.active,lv,'held')}
  </i>`;
 }
 function itemSvg(ti,lv,context='default'){
  const detail=context==='detail';
  const theme=THEMES[ti].id,tiles=sheets[theme],idx=(lv-1)%tiles.length;
  const simple=theme==='alchemy'&&!detail;
  const [x,y,w,h]=simple?iconTiles[idx]:tiles[idx];
  const scale=(lv>=ringStart?38:simple?42:46)/Math.max(w,h);
  return `<svg viewBox="0 0 48 48" aria-hidden="true" class="${simple?'ws-icon':''}">
   <g class="${theme==='alchemy'&&detail&&lv>=13?'ws-hover':''}">
    <svg x="${24-w*scale/2}" y="${24-h*scale/2}" width="${w*scale}" height="${h*scale}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden">
     <image href="workshop-${simple?'icons':theme}.webp" width="1122" height="1402"/>
    </svg>
    ${theme==='alchemy'&&detail?enchantment(idx+1):''}
   </g>
   ${context==='held'?'':levelRing(lv)}
  </svg>`;
 }

 function genSvg(ti){
  if(ti===0)return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 22c0 12 6 19 14 19s14-7 14-19H10z" fill="#6d28d9" stroke="#ffd98e" stroke-width="2"/><ellipse cx="24" cy="22" rx="14" ry="4.5" fill="#c084fc" stroke="#ffd98e" stroke-width="1.6"/><circle cx="20" cy="12" r="3" fill="#fde047"/><circle cx="28" cy="9" r="2.2" fill="#f472b6"/></svg>`;
  if(ti===1)return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="13" width="30" height="26" rx="5" fill="#9d174d" stroke="#fde68a" stroke-width="2"/><rect x="14" y="19" width="20" height="12" rx="3" fill="#fef3c7"/><circle cx="17" cy="35" r="2" fill="#fde68a"/><circle cx="24" cy="35" r="2" fill="#fde68a"/><circle cx="31" cy="35" r="2" fill="#fde68a"/></svg>`;
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 20h32l-5 8H16z" fill="#475569" stroke="#fde047" stroke-width="1.8"/><rect x="19" y="28" width="10" height="8" fill="#334155"/><rect x="13" y="36" width="22" height="4" rx="2" fill="#64748b"/><circle cx="24" cy="12" r="4" fill="#fb923c"/></svg>`;
 }

 const initTheme=()=>{
  const b=Array(20).fill(null);b[6]={lv:1};b[7]={lv:1};
  return {
   gold:60,stars:0,xp:0,lv:1,energy:30,board:b,storage:[null,null,null,null],showcase:[],
   orders:[null,null],seen:[1],roundMaxLv:1,up:{spawn:0,speed:0,luck:0,price:0,store:0,auto:0,gold:0,fev:0,star:0},
   awaken:0,autoOn:true,feverUntil:0,feverMeter:0,totalMerges:0,totalOrders:0
  };
 };

 let data={active:0,lastSeen:Date.now(),themes:[0,1,2].map(initTheme)},saved=true;
 try{
  const raw=JSON.parse(localStorage.getItem(key));
  if(raw&&Array.isArray(raw.themes)&&raw.themes.length===3){
   data.active=Number.isInteger(raw.active)?Math.max(0,Math.min(2,raw.active)):0;
   data.lastSeen=Number.isFinite(raw.lastSeen)?raw.lastSeen:Date.now();
   data.themes=raw.themes.map(t=>{
    const def=initTheme();
    if(!t||!Array.isArray(t.board)||t.board.length!==20)return def;
    const up={...def.up,...(t.up||{})};
    const cap=Math.min(12,4+(up.store||0)*2);
    const board=t.board.map(c=>c&&Number.isInteger(c.lv)&&c.lv>=1?{lv:c.lv}:null);
    const storage=Array.from({length:cap},(_,i)=>{const c=Array.isArray(t.storage)?t.storage[i]:null;return c&&Number.isInteger(c.lv)&&c.lv>=1?{lv:c.lv}:null});
    const showcase=Array.isArray(t.showcase)?t.showcase.filter(c=>c&&Number.isInteger(c.lv)&&c.lv>=13).slice(0,3).map(c=>({lv:c.lv})):[];
    const curMax=Math.max(1,...board.filter(Boolean).map(c=>c.lv),...storage.filter(Boolean).map(c=>c.lv),...showcase.map(c=>c.lv));
    const seen=Array.isArray(t.seen)&&t.seen.length?[...t.seen]:[1];
    board.concat(storage,showcase).forEach(c=>{if(c&&!seen.includes(c.lv))seen.push(c.lv)});
    return {
     ...def,...t,
     board,storage,showcase,
     autoOn:t.autoOn!==false,
     roundMaxLv:Number.isInteger(t.roundMaxLv)?Math.max(t.roundMaxLv,curMax):curMax,
     orders:Array.isArray(t.orders)&&t.orders.length===2?t.orders:def.orders,
     seen,
     up
    };
   });
  }
 }catch{}

 function save(){
  data.lastSeen=Date.now();
  try{localStorage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
 }

 const T=()=>data.themes[data.active];
 const maxEnergy=t=>30+t.up.speed*6;
 const maxSpawnLv=t=>Math.min(12,1+Math.floor(t.up.spawn/3));
 const storageCap=t=>Math.min(12,4+(t.up.store||0)*2);
 const needXp=lv=>40+lv*25;
 const multAll=t=>(1+t.awaken*1.0)*(1+t.up.gold*0.35)*(1+(t.showcase?.length||0)*0.35);
 const calcPps=t=>t.board.concat(t.storage).reduce((s,c)=>s+(c&&c.lv>=2?Math.pow(1.9,c.lv-2)*0.5*multAll(t):0),0);
 const tier2Unlocked=t=>t.up.spawn>=4&&t.up.speed>=4&&t.up.luck>=3&&t.up.price>=4;

 const orderDur=(lv,preferHigh)=>(preferHigh?180+Math.min(20,lv)*6:90+Math.min(20,lv)*4)*1000;
 function fmtOrderTime(ms){
  const sec=Math.max(0,Math.ceil(ms/1000)),m=Math.floor(sec/60),s=sec%60;
  return m?`${m}:${String(s).padStart(2,'0')}`:`${s}s`;
 }
 function makeOrder(t,preferHigh=false){
  const ti=Math.max(0,data.themes.indexOf(t));
  const th=THEMES[ti>=0?ti:data.active];
  const curMax=Math.max(1,...t.board.filter(Boolean).map(c=>c.lv),...t.storage.filter(Boolean).map(c=>c.lv));
  const top=Math.max(2,t.roundMaxLv||1,curMax),base=maxSpawnLv(t);
  let minLv,maxLv;
  if(preferHigh){
   minLv=top>=6?Math.max(2,top-3):2;
   maxLv=top;
  }else{
   minLv=top<=5?2:Math.max(2,Math.min(top-2,base));
   maxLv=top<=4?top:Math.max(minLv,Math.min(top-2,base+4));
  }
  const lv=minLv+Math.floor(Math.random()*(maxLv-minLv+1));
  const who=th.guests[Math.floor(Math.random()*th.guests.length)];
  const mult=(1+t.up.price*0.25)*multAll(t);
  const rewardGold=Math.round((16+Math.pow(2.05,lv)*4.5)*mult);
  const rewardStars=(lv>=5?Math.max(1,Math.floor(lv/3)):0)+t.up.star;
  return {who,lv,rewardGold,rewardStars,expiresAt:Date.now()+orderDur(lv,preferHigh)};
 }
 function ensureOrders(t){
  for(let i=0;i<2;i++){
   if(!t.orders[i])t.orders[i]=makeOrder(t,i===1);
   else if(!t.orders[i].expiresAt)t.orders[i].expiresAt=Date.now()+orderDur(t.orders[i].lv,i===1);
  }
 }
 data.themes.forEach(ensureOrders);

 let modal=null,bookLv=null,sel=null,offlineBanner='',toastText='',floatFX=null,ticker=0,audioCtx=null,isDragging=false,sortUndo=null;
 const clearSort=()=>{sortUndo=null};
 function applyAutoSort(t=T()){
  const mode=t.sortMode||'off';
  if(mode==='off')return false;
  const b=t.board,items=b.filter(Boolean);
  if(mode==='high'){
   items.sort((x,y)=>y.lv-x.lv);
   for(let i=0;i<b.length;i++)b[i]=items[i]||null;
  }else{
   items.sort((x,y)=>x.lv-y.lv);
   const off=b.length-items.length;
   for(let i=0;i<b.length;i++)b[i]=i>=off?items[i-off]:null;
  }
  return true;
 }
 function tone(hz,dur=.09,vol=.04){
  if(!hub.sound())return;
  try{
   audioCtx??=new AudioContext();audioCtx.resume();
   const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;
   o.type='triangle';o.frequency.setValueAtTime(hz,t);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.015);
   g.gain.exponentialRampToValueAtTime(.0001,t+dur);
   o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+dur+.02);
  }catch{}
 }

 function settleOffline(){
  const now=Date.now(),sec=Math.floor((now-data.lastSeen)/1000);
  if(sec<12)return;
  const capSec=Math.min(sec,8*3600);
  let totalG=0;
  data.themes.forEach(t=>{
   const pps=calcPps(t);
   const g=Math.floor(pps*capSec);
   t.gold+=g;
   if(t===T())totalG=g;
   const regen=Math.floor(capSec/Math.max(1.5,4-t.up.speed*0.35));
   t.energy=Math.min(maxEnergy(t),t.energy+regen);
  });
  data.lastSeen=now;save();
  if(totalG>0){
   const min=Math.max(1,Math.floor(capSec/60));
   offlineBanner=`${min}분 동안 공방이 돌아가 +${totalG.toLocaleString()}G를 모았어요!`;
  }
 }

 function hasItem(t,lv){
  const match=c=>c&&(c.lv===lv||(lv>=12&&c.lv>=lv));
  return t.board.some(match)||t.storage.some(match);
 }
 function consumeItem(t,lv){
  const bi=t.board.findIndex(c=>c&&c.lv===lv);
  if(bi>=0){t.board[bi]=null;return lv}
  const si=t.storage.findIndex(c=>c&&c.lv===lv);
  if(si>=0){t.storage[si]=null;return lv}
  if(lv>=12){
   let bestArr=null,bestIdx=-1,bestLv=Infinity;
   [t.board,t.storage].forEach(arr=>arr.forEach((c,i)=>{if(c&&c.lv>=lv&&c.lv<bestLv){bestLv=c.lv;bestArr=arr;bestIdx=i}}));
   if(bestArr){bestArr[bestIdx]=null;return bestLv}
  }
  return 0;
 }
 function addXp(t,amt){
  t.xp+=amt;
  while(t.xp>=needXp(t.lv)){
   t.xp-=needXp(t.lv);t.lv++;t.stars+=2;
   toastText=`공방 Lv.${t.lv} 달성! 별조각 +2`;
   tone(880,.18,.06);
  }
 }
 function feverOn(t){return Date.now()<t.feverUntil}

 function tryMergeOrMove(fromKind,fromIdx,toKind,toIdx){
  if(fromKind===toKind&&fromIdx===toIdx)return false;
  const t=T(),srcArr=fromKind==='b'?t.board:t.storage,dstArr=toKind==='b'?t.board:t.storage;
  const a=srcArr[fromIdx],b=dstArr[toIdx];
  if(!a)return false;
  if(!b){
   dstArr[toIdx]=a;srcArr[fromIdx]=null;clearSort();applyAutoSort(t);tone(360,.06,.025);save();return true;
  }
  if(b.lv===a.lv&&toKind==='b'){
   const crit=Math.random()<Math.min(0.45,t.up.luck*0.06);
   const nextLv=a.lv+(crit?2:1);
   dstArr[toIdx]={lv:nextLv};srcArr[fromIdx]=null;
   t.totalMerges++;
   t.roundMaxLv=Math.max(t.roundMaxLv||1,nextLv);
   const fevMult=feverOn(t)?(2+Math.floor(t.up.fev/2)):1;
   const gGain=Math.round((5+nextLv*4)*multAll(t)*fevMult);
   t.gold+=gGain;
   addXp(t,5+nextLv*2);
   if(!feverOn(t)){
    t.feverMeter=Math.min(100,t.feverMeter+16+t.up.fev*3);
    if(t.feverMeter>=100){
     t.feverMeter=0;t.feverUntil=Date.now()+10000+t.up.fev*2000;
     toastText=`✦ 피버 타임! 에너지 무제한 + 골드 ${2+Math.floor(t.up.fev/2)}배!`;
     tone(988,.22,.06);
    }
   }
   floatFX={i:toIdx,targets:[...(floatFX?.targets||[]),toIdx],text:(crit?'CRIT! ':'+')+gGain+'G'};
   const starGain=nextLv>=21?3:nextLv>12?2:1;
   if(!t.seen.includes(nextLv)){
    t.seen.push(nextLv);t.stars+=starGain;
    toastText=`NEW! 「${itemName(data.active,nextLv)}」 (Lv.${nextLv}) 도감 해금! 별조각 +${starGain}`;
    tone(nextLv>=21?988:nextLv>12?880:784,.18,.06);
   }else if(nextLv>=21){
    toastText=`✦✦ Lv.${nextLv} 무한 진화! 「${itemName(data.active,nextLv)}」 (+${gGain.toLocaleString()}G)`;
    tone(988,.16,.05);
   }else if(nextLv>12){
    toastText=`✦ Lv.${nextLv} 초월 진화! 「${itemName(data.active,nextLv)}」 (+${gGain.toLocaleString()}G)`;
    tone(880,.16,.05);
   }else if(crit){
    toastText=`행운의 합체! 2단계 점프 (+${gGain.toLocaleString()}G)`;
    tone(740,.14,.05);
   }else{
    tone(440+Math.min(12,nextLv)*40,.1,.04);
   }
   applyAutoSort(t);hub.buzz?.(12);save();return true;
  }
  dstArr[toIdx]=a;srcArr[fromIdx]=b;clearSort();applyAutoSort(t);tone(320,.05,.02);save();return true;
 }

 function spawn(free=false){
  if(free&&isDragging)return false;
  const t=T();
  const empty=t.board.map((c,i)=>c?-1:i).filter(i=>i>=0);
  if(!empty.length){if(!free){toastText='작업대가 꽉 찼어요! 합치거나 보관함/판매를 이용해 보세요.';refreshDom()}return false}
  if(!free&&!feverOn(t)){
   if(t.energy<=0){toastText='에너지가 충전 중이에요. 별조각(✦)으로 즉시 충전하거나 기다려 보세요!';refreshDom();return false}
   t.energy--;
  }
  const slot=empty[Math.floor(Math.random()*empty.length)];
  const bonusChance=Math.min(0.35,(t.up.spawn%3)*0.1+t.up.spawn*0.015);
  const lv=Math.random()<bonusChance?Math.min(13,maxSpawnLv(t)+1):maxSpawnLv(t);
  t.board[slot]={lv};clearSort();
  const sorted=applyAutoSort(t);
  t.roundMaxLv=Math.max(t.roundMaxLv||1,lv);
  if(!t.seen.includes(lv))t.seen.push(lv);
  if(!free){tone(520,.07,.035);hub.buzz?.(8);save();refreshDom();return true}
  save();
  if(!modal){if(sorted)refreshDom();else updateSlotDom('b',slot,null)}
  return true;
 }

 function fulfill(oi){
  const t=T(),o=t.orders[oi];if(!o)return;
  const usedLv=consumeItem(t,o.lv);
  if(!usedLv)return;
  const fevMult=feverOn(t)?(2+Math.floor(t.up.fev/2)):1;
  const extra=usedLv>o.lv?1+(usedLv-o.lv)*0.2:1;
  const g=Math.round(o.rewardGold*fevMult*extra),st=o.rewardStars;
  t.gold+=g;t.stars+=st;t.totalOrders++;
  addXp(t,18+o.lv*4);
  t.orders[oi]=makeOrder(t,oi===1);
  toastText=`납품 완료! +${g.toLocaleString()}G${st?' · 별조각 +'+st:''}`;
  tone(660,.14,.05);setTimeout(()=>tone(880,.16,.05),80);
  hub.buzz?.(16);sel=null;save();refreshDom(true);
 }

 function sellSelected(){
  if(!sel)return;
  const t=T(),arr=sel.k==='b'?t.board:t.storage,item=arr[sel.i];
  if(!item)return;
  const g=Math.max(4,Math.round(item.lv*5*multAll(t)));
  arr[sel.i]=null;t.gold+=g;sel=null;clearSort();applyAutoSort(t);
  toastText=`아이템 판매 +${g.toLocaleString()}G`;tone(420,.08,.03);save();refreshDom();
 }

 function mergeAllSame(){
  if(!sel)return;
  const t=T(),arr=sel.k==='b'?t.board:t.storage,item=arr[sel.i];
  if(!item)return;
  const targetLv=item.lv;
  const idxs=t.board.map((c,i)=>c&&c.lv===targetLv?i:-1).filter(i=>i>=0);
  const pairs=Math.floor(idxs.length/2);
  if(pairs<1)return;
  toastText='';
  for(let k=0;k<pairs*2;k+=2){
   tryMergeOrMove('b',idxs[k+1],'b',idxs[k]);
  }
  if(!toastText)toastText=`⚡ Lv.${targetLv} 재료 ${pairs}쌍을 한 단계 합쳤어요!`;
  sel=null;clearSort();applyAutoSort(t);save();refreshDom();
 }

 function cycleSort(){
  const t=T(),b=t.board,cur=t.sortMode||'off';
  if(cur==='off'){
   sortUndo=b.map(c=>c?{...c}:null);
   t.sortMode='high';applyAutoSort(t);
   toastText='↕ 자동정렬: 높은 레벨순 ON (계속 자동 유지)';
  }else if(cur==='high'){
   t.sortMode='low';applyAutoSort(t);
   toastText='↕ 자동정렬: 낮은 레벨순 ON (계속 자동 유지)';
  }else{
   t.sortMode='off';
   if(sortUndo){
    for(let i=0;i<b.length;i++)b[i]=sortUndo[i]?{...sortUndo[i]}:null;
    toastText='자동정렬을 끄고 원래 자리로 돌렸어요.';
   }else{
    toastText='자동정렬을 껐어요.';
   }
   clearSort();
  }
  sel=null;tone(540,.07,.03);hub.sfx?.('tap');save();refreshDom();
 }

 function refillEnergy(){
  const t=T();
  if(t.stars<2){toastText='별조각(✦)이 2개 필요해요!';refreshDom();return}
  if(t.energy>=maxEnergy(t)){toastText='에너지가 이미 가득 찼어요!';refreshDom();return}
  t.stars-=2;t.energy=maxEnergy(t);
  toastText='✦ 별조각 2개로 에너지를 가득 채웠어요!';tone(820,.14,.05);save();refreshDom();
 }

 const awakenReq=t=>Math.min(20,12+(t.awaken||0));
 function awaken(){
  const t=T(),req=awakenReq(t);
  if((t.roundMaxLv||1)<req){toastText=`이번 회차에서 ${req}단계 아이템을 만들면 별빛 각성을 할 수 있어요!`;render();return}
  const b=Array(20).fill(null);b[6]={lv:2};b[7]={lv:2};
  t.awaken++;
  t.gold=120;t.stars+=10;t.roundMaxLv=2;
  t.up={spawn:0,speed:0,luck:0,price:0,store:0,auto:0,gold:0,fev:0,star:0};
  t.energy=maxEnergy(t);
  t.board=b;t.storage=[null,null,null,null];t.showcase=[];t.orders=[null,null];
  ensureOrders(t);
  toastText=`✦ 제${t.awaken}차 별빛 각성 완료! 영구 수익 배율 ×${multAll(t).toFixed(1)} · 별조각 +10!`;
  tone(988,.25,.06);hub.buzz?.(24);modal=null;sel=null;save();render();
 }

 function addToShowcase(k,idx){
  const t=T(),arr=k==='s'?t.storage:t.board,item=arr[idx];if(!item||item.lv<13)return;
  if(t.showcase.length>=3){toastText='🌟 초월 전시대(최대 3개)가 가득 찼어요!';render();return}
  t.showcase.push({lv:item.lv});arr[idx]=null;if(sel&&sel.k===k&&sel.i===idx)sel=null;
  toastText=`🌟 ${itemName(data.active,item.lv)} 전시! 모든 수익 +35% 영구 증가!`;
  tone(880,.14,.05);hub.buzz?.(14);save();render();
 }

 function removeFromShowcase(idx){
  const t=T(),item=t.showcase[idx];if(!item)return;
  const empty=t.board.findIndex(c=>!c);
  if(empty<0){toastText='작업대가 꽉 찼어요! 빈 칸을 만든 후 회수하세요.';render();return}
  t.showcase.splice(idx,1);t.board[empty]={lv:item.lv};
  toastText=`🌟 ${itemName(data.active,item.lv)}를 작업대로 회수했어요.`;
  tone(480,.08,.035);save();render();
 }

 const promoCost=lv=>lv<=8?Math.max(3,lv*2):lv<=13?16+(lv-8)*8:Math.round(56*Math.pow(1.42,lv-13));

 function catalystPromote(idx){
  const t=T(),item=t.board[idx];if(!item)return;
  const cost=promoCost(item.lv);
  if(t.stars<cost){toastText=`별조각(✦)이 ${cost.toLocaleString()}개 필요해요!`;render();return}
  t.stars-=cost;
  const nextLv=item.lv+1;
  t.board[idx]={lv:nextLv};
  t.roundMaxLv=Math.max(t.roundMaxLv||1,nextLv);
  if(!t.seen.includes(nextLv)){t.seen.push(nextLv);t.stars+=(nextLv>=21?3:nextLv>12?2:1)}
  toastText=`✨ 연금 촉매 승급! 「${itemName(data.active,nextLv)}」 (Lv.${nextLv}) 달성!`;
  tone(920,.16,.05);hub.buzz?.(16);save();render();
 }

 function resetWorkshop(all){
  if(all){
   data.themes=[0,1,2].map(initTheme);
   data.themes.forEach(ensureOrders);
   data.active=0;
   toastText='전체 공방을 처음부터 초기화했어요!';
  }else{
   data.themes[data.active]=initTheme();
   ensureOrders(data.themes[data.active]);
   toastText=`${THEMES[data.active].short} 공방을 처음부터 초기화했어요!`;
  }
  offlineBanner='';modal=null;sel=null;
  tone(360,.12,.04);save();render();
 }

 // Infinite upgrades! Tier 1 has no hard cap, and reaching Tier 1 milestones unlocks Tier 2 Transcendent upgrades.
 const UPG1=[
  ['spawn','가마솥 강화','더 높은 등급 재료 출현',lv=>Math.round(120*Math.pow(1.9,lv)),999],
  ['speed','에너지 충전','최대 에너지 & 회복 속도 증가',lv=>Math.round(90*Math.pow(1.7,lv)),999],
  ['luck','행운의 합체','합체 시 2단계 점프 확률 증가',lv=>Math.round(180*Math.pow(1.82,lv)),15],
  ['price','단골 입소문','손님 주문 납품 골드 +25%',lv=>Math.round(150*Math.pow(1.72,lv)),999],
  ['store','보관함 확장','보관함 +2칸 (최대 12칸)',lv=>Math.round(1500*Math.pow(3.2,lv)),4]
 ];
 const UPG2=[
  ['auto','자동 소환진','주기적으로 빈 칸에 재료 자동 생성',lv=>Math.round(3500*Math.pow(2.15,lv)),10],
  ['gold','황금 연금술','모든 골드 수익 영구 +35%',lv=>Math.round(3200*Math.pow(1.95,lv)),999],
  ['fev','피버 마스터','피버 배율·지속시간·충전 강화',lv=>Math.round(4000*Math.pow(2.1,lv)),10],
  ['star','별조각 세공','주문 완료 시 별조각 추가 획득',lv=>Math.round(5000*Math.pow(2.25,lv)),10]
 ];

 function buyUpgrade(k){
  const t=T(),u=[...UPG1,...UPG2].find(x=>x[0]===k);if(!u)return;
  const lv=t.up[k];if(lv>=u[4])return;
  const cost=u[3](lv);
  if(t.gold<cost){toastText='골드가 부족해요!';render();return}
  t.gold-=cost;t.up[k]++;
  if(k==='speed')t.energy=maxEnergy(t);
  if(k==='store')while(t.storage.length<storageCap(t))t.storage.push(null);
  toastText=`${u[1]} Lv.${t.up[k]} 달성!`;tone(760,.14,.05);save();render();
 }

 function bindDrag(root){
  let drag=null;
  const cells=[...root.querySelectorAll('[data-slot]')];
  cells.forEach(el=>{
   el.onpointerdown=e=>{
    const k=el.dataset.k,i=+el.dataset.i,t=T(),arr=k==='b'?t.board:t.storage;
    if(!arr[i])return;
    if(k!=='s'||e.pointerType==='mouse')e.preventDefault();
    const r=el.getBoundingClientRect();
    drag={k,i,lv:arr[i].lv,sx:e.clientX,sy:e.clientY,moved:false,ghost:null,w:r.width,h:r.height};
    const onMove=ev=>{
     if(!drag)return;
     const dx=ev.clientX-drag.sx,dy=ev.clientY-drag.sy;
     if(!drag.moved&&Math.hypot(dx,dy)>7){
      if(k==='s'&&ev.pointerType!=='mouse'&&Math.abs(dx)>Math.abs(dy))return;
      drag.moved=true;isDragging=true;
      const g=document.createElement('div');
      g.className='ws-ghost '+tierCls(drag.lv);
      g.innerHTML=itemSvg(data.active,drag.lv)+`<span>Lv.${drag.lv}</span>`;
      g.style.width=drag.w+'px';g.style.height=drag.h+'px';
      document.body.appendChild(g);drag.ghost=g;
      el.classList.add('dragging');
     }
     if(drag.ghost){
      drag.ghost.style.left=(ev.clientX-drag.w/2)+'px';
      drag.ghost.style.top=(ev.clientY-drag.h/2)+'px';
     }
    };
    const onUp=ev=>{
     window.removeEventListener('pointermove',onMove);
     window.removeEventListener('pointerup',onUp);
     window.removeEventListener('pointercancel',onUp);
     isDragging=false;
     if(!drag)return;
     drag.ghost?.remove();el.classList.remove('dragging');
     if(ev.type==='pointercancel'){drag=null;return}
     if(drag.moved){
      const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-slot]');
      if(hit){
       sel=null;tryMergeOrMove(drag.k,drag.i,hit.dataset.k,+hit.dataset.i);
      }
      drag=null;refreshDom();return;
     }
     drag=null;
     if(sel){
      if(sel.k===k&&sel.i===i){sel=null;refreshDom();return}
      const ok=tryMergeOrMove(sel.k,sel.i,k,i);
      sel=null;if(ok){refreshDom();return}
     }
     sel={k,i};refreshDom();
    };
    window.addEventListener('pointermove',onMove);
    window.addEventListener('pointerup',onUp);
    window.addEventListener('pointercancel',onUp);
   };
  });
 }

 function upListHtml(list,t){
  return list.map(([k,name,sub,costFn,cap])=>{
   const lv=t.up[k],cost=costFn(lv),done=lv>=cap;
   const info=k==='spawn'?`${sub} (현재 Lv.${maxSpawnLv(t)}~${Math.min(13,maxSpawnLv(t)+1)})`:sub;
   return `<div class="ws-uprow"><div><b>${name} <small>Lv.${lv}${cap<99?'/'+cap:' · ∞'}</small></b><span>${info}</span></div>
    <button type="button" data-buy="${k}" ${done||t.gold<cost?'disabled':''}>${done?'최대':cost.toLocaleString()+'G'}</button></div>`;
  }).join('');
 }

 function modalHtml(t,th){
  if(!modal)return '';
  if(modal==='up'){
   const t2=tier2Unlocked(t);
   return `<div class="ws-overlay" data-backdrop><div class="ws-modal" role="dialog" aria-modal="true" aria-label="공방 업그레이드"><div class="ws-mhead"><b>✦ 공방 업그레이드</b><button type="button" data-close>닫기</button></div>
   <div class="ws-mwallet"><span>보유 골드 <b class="ws-mgold">${Math.floor(t.gold).toLocaleString()}G</b></span><span>별조각 <b>✦ ${t.stars}</b></span></div>
   <div class="ws-secTag">기본 연구 (무한 강화)</div>
   ${upListHtml(UPG1,t)}
   <div class="ws-secTag ${t2?'on':''}">${t2?'✦ 초월 연구 해금됨!':'🔒 초월 연구 (기본 연구 Lv.4·4·3·4 달성 시 해금)'}</div>
   ${t2?upListHtml(UPG2,t):''}
   <div class="ws-awaken">
    <div><b>✦ 별빛 각성 (환생 ${t.awaken}회)</b><span>현재 환생 보너스: <b>모든 수익 ×${(1+t.awaken).toFixed(1)}</b>${t.awaken?` (+${t.awaken*100}%)`:''}<br>다음 각성 시: 영구 배율 ×${(2+t.awaken).toFixed(1)} · 별조각 +10 · 조건 Lv.${awakenReq(t)}</span></div>
    <button type="button" data-awaken ${(t.roundMaxLv||1)>=awakenReq(t)?'':'disabled'}>${(t.roundMaxLv||1)>=awakenReq(t)?'각성하기':'이번 회차 Lv.'+(t.roundMaxLv||1)+'/'+awakenReq(t)}</button>
   </div></div></div>`;
  }
  if(modal==='book'){
   const maxBook=Math.max(20,...t.seen);
   const list=Array.from({length:maxBook},(_,idx)=>idx+1);
   const curLv=(bookLv&&t.seen.includes(bookLv))?bookLv:null;
   let detailHtml='';
   if(curLv){
    const m=multAll(t),perSec=curLv>=2?Math.pow(1.9,curLv-2)*0.5*m:0;
    const bCnt=t.board.filter(c=>c&&c.lv===curLv).length;
    const sCnt=t.storage.filter(c=>c&&c.lv===curLv).length;
    const vCnt=(t.showcase||[]).filter(c=>c&&c.lv===curLv).length;
    const curSec=perSec*(bCnt+sCnt);
    const ordG=Math.round((16+Math.pow(2.05,curLv)*4.5)*(1+t.up.price*0.25)*m);
    const sellG=Math.max(4,Math.round(curLv*5*m));
    const fmtS=v=>v>=100?Math.round(v).toLocaleString():v.toFixed(1);
    detailHtml=`<div class="ws-bookPop" data-closebook><div class="ws-bookPopCard" role="dialog" aria-modal="true">
     <div class="ws-bookPopHead"><div class="ws-bookDetailIco">${itemSvg(data.active,curLv,'detail')}</div><div><b>${itemName(data.active,curLv)}</b><small>Lv.${curLv} · ${curLv>=21?'신화 등급':curLv>=13?'초월 등급':'일반 등급'}</small></div></div>
     <div class="ws-bookPopStats">
      <div>개당 방치 수익: <b>+${fmtS(perSec)}G/초</b></div>
      <div>현재 보유: <b>${bCnt+sCnt+vCnt}개</b>${bCnt+sCnt>0?` (현재 합계 <b>+${fmtS(curSec)}G/초</b>)`:''}${vCnt>0?` · 전시 ${vCnt}개(+${vCnt*35}%)`:''}</div>
      <div>예상 납품 보상: <b>${ordG.toLocaleString()}G</b> · 판매: <b>${sellG.toLocaleString()}G</b></div>
     </div>
     <button type="button" class="ws-bookPopClose" data-closebook>확인</button>
    </div></div>`;
   }
   return `<div class="ws-overlay" data-backdrop><div class="ws-modal" role="dialog" aria-modal="true" aria-label="${th.short} 도감"><div class="ws-mhead"><b>✦ ${th.short} 도감 (${t.seen.length}/${maxBook})</b><button type="button" data-close>닫기</button></div>
   <p class="ws-bookNote">발견한 재료를 누르면 수익 정보를 볼 수 있어요. 13~20단계는 <b>초월</b>, 21단계+는 <b>신화 등급</b>입니다!</p>
   <div class="ws-book">${list.map(lv=>{
    const has=t.seen.includes(lv);
    return has?`<button type="button" class="ws-bitem on ${tierCls(lv)} ${curLv===lv?'sel':''}" data-booklv="${lv}">${itemSvg(data.active,lv)}<small>Lv.${lv}</small><b>${itemName(data.active,lv)}</b></button>`
     :`<div class="ws-bitem"><span>?</span><small>Lv.${lv}</small><b>미발견</b></div>`;
   }).join('')}</div></div>${detailHtml}</div>`;
  }
  if(modal==='vault'){
   const boardHigh=[
    ...t.board.map((c,i)=>c&&c.lv>=13?{k:'b',i,lv:c.lv}:null),
    ...t.storage.map((c,i)=>c&&c.lv>=13?{k:'s',i,lv:c.lv}:null)
   ].filter(Boolean).sort((a,b)=>b.lv-a.lv);
   const boardSorted=t.board.map((c,i)=>c?{i,lv:c.lv}:null).filter(Boolean).sort((a,b)=>b.lv-a.lv).slice(0,6);
   return `<div class="ws-overlay" data-backdrop><div class="ws-modal" role="dialog" aria-modal="true" aria-label="초월 전시대 · 연금 촉매"><div class="ws-mhead"><b>🏛 초월 전시대 · 연금 촉매</b><button type="button" data-close>닫기</button></div>
   <div class="ws-mwallet"><span>전시 보너스 <b>+${(t.showcase?.length||0)*35}%</b> (${t.showcase?.length||0}/3)</span><span>별조각 <b>✦ ${t.stars}</b></span></div>
   <div class="ws-secTag on">🌟 초월 전시대 (Lv.13+ 전용 · 1개당 모든 수익 +35%)</div>
   <div class="ws-book" style="margin-bottom:8px">${[0,1,2].map(i=>{const it=t.showcase?.[i];return it?`<button type="button" class="ws-bitem on ${tierCls(it.lv)}" data-showrm="${i}">${heldArt(it.lv)}<small>Lv.${it.lv} (회수)</small><b>${itemName(data.active,it.lv)}</b></button>`:`<div class="ws-bitem"><span>★</span><small>빈 슬롯</small><b>+35% 수익</b></div>`}).join('')}</div>
   ${(t.showcase?.length||0)<3&&boardHigh.length?`<div class="ws-quickRow">${boardHigh.slice(0,6).map(x=>`<button type="button" class="ws-chipBtn" data-showadd="${x.k}:${x.i}">Lv.${x.lv}${x.k==='s'?'(보관)':''} 전시</button>`).join('')}</div>`:''}
   <div class="ws-secTag">✨ 연금 촉매 (별조각으로 작업대 재료 +1단계 즉시 승급)</div>
   ${boardSorted.length?boardSorted.map(x=>{const cost=promoCost(x.lv);return `<div class="ws-uprow"><div><b>${itemName(data.active,x.lv)} <small>Lv.${x.lv} → Lv.${x.lv+1}</small></b><span>짝이 안 맞는 고레벨 즉시 승급</span></div><button type="button" data-catalyst="${x.i}" ${t.stars<cost?'disabled':''}>✦ ${cost.toLocaleString()}</button></div>`}).join(''):'<p class="ws-bookNote">작업대에 승급할 재료가 없어요.</p>'}
   </div></div>`;
  }
  if(modal==='reset')return `<div class="ws-overlay" data-backdrop><div class="ws-modal" role="dialog" aria-modal="true" aria-label="공방 초기화"><div class="ws-mhead"><b>⚠ 처음부터 다시 시작</b><button type="button" data-close>닫기</button></div>
   <p class="ws-resetNote">초기화하면 <b>골드, 별조각, 업그레이드, 도감, 환생 기록</b>이 모두 삭제되고 <b>Lv.1</b>부터 새로 시작합니다.</p>
   <div class="ws-resetActs">
    <button type="button" class="ws-danger" data-reset="one">${th.short}만 초기화</button>
    <button type="button" class="ws-dangerAll" data-reset="all">전체 공방 초기화 (3종 모두)</button>
    <button type="button" data-close>취소</button>
   </div></div></div>`;
  return '';
 }

 function tierCls(lv){
  return lv>=41?'t6 ws-infinite':lv>=ringStart?'t6':lv>=14?'t5 ws-gilded':lv>=13?'t5':lv>=12?'t4':lv>=9?'t3':lv>=5?'t2':'t1';
 }

 function updateSlotDom(k,i,fx){
  const t=T(),arr=k==='b'?t.board:t.storage;
  const cell=view.querySelector(`${k==='b'?'.ws-board':'.ws-store'} .ws-cell[data-i="${i}"]`);
  if(!cell)return;
  const c=arr[i],selItem=sel?(sel.k==='b'?t.board[sel.i]:t.storage[sel.i]):null;
  const isSel=sel&&sel.k===k&&sel.i===i;
  const match=k==='b'&&selItem&&c&&c.lv===selItem.lv&&!isSel;
  const pop=k==='b'&&fx&&fx.i===i;
  const newLv=c?c.lv:0;
  cell.className=`ws-cell ${k==='b'&&fx?.targets.includes(i)?'ws-fused':''} ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''} ${match?'match':''}`;
  cell.setAttribute('aria-label',k==='b'?(c?itemName(data.active,c.lv)+' 레벨 '+c.lv:'빈 칸'):`보관함 ${i+1}`);
  if(cell.dataset.lv!==String(newLv)){
   cell.dataset.lv=String(newLv);
   cell.innerHTML=c?`${k==='s'?heldArt(c.lv):itemSvg(data.active,c.lv)}<sup>${c.lv}</sup>`:'';
  }
  const oldFx=cell.querySelector('.ws-float');if(oldFx)oldFx.remove();
  if(pop){const el=document.createElement('i');el.className='ws-float';el.textContent=fx.text;cell.appendChild(el)}
 }

 function refreshDom(ordersChanged=false){
  if(screen!=='workshop'||modal||!view.querySelector('.ws-board')){render();return}
  const t=T(),th=THEMES[data.active],fev=feverOn(t),selItem=sel?(sel.k==='b'?t.board[sel.i]:t.storage[sel.i]):null;
  const pps=calcPps(t);
  const maxBook=Math.max(20,...t.seen);
  const fx=floatFX;floatFX=null;
  for(let i=0;i<20;i++)updateSlotDom('b',i,fx);
  for(let i=0;i<t.storage.length;i++)updateSlotDom('s',i,null);
  const navLv=view.querySelector('.ws-lv');
  if(navLv)navLv.textContent=`${t.awaken?`★환생 ${t.awaken} · `:''}Lv.${t.lv}`;
  const hudBoxes=view.querySelectorAll('.ws-hud>div');
  if(hudBoxes[0]){
   const sm=hudBoxes[0].querySelector('small'),b=hudBoxes[0].querySelector('b'),em=hudBoxes[0].querySelector('em');
   if(sm)sm.textContent=`보유 골드 (총 ×${multAll(t).toFixed(1)})`;
   if(b)b.textContent=`${Math.floor(t.gold).toLocaleString()}G`;
   if(em)em.textContent=`+${pps.toFixed(1)}/초${t.awaken?` · 환생 +${t.awaken*100}%`:''}`;
  }
  if(hudBoxes[1]){
   const b=hudBoxes[1].querySelector('b'),em=hudBoxes[1].querySelector('em');
   if(b)b.textContent=`✦ ${t.stars}`;
   if(em)em.textContent=`도감 ${t.seen.length}/${maxBook}`;
  }
  const toast=view.querySelector('.ws-toast');
  if(toast){toast.className=`ws-toast ${toastText?'on':''}`;toast.textContent=toastText||''}
  function orderCardHtml(t,fev,o,i){
   const ready=hasItem(t,o.lv);
   const rem=Math.max(0,(o.expiresAt||Date.now())-Date.now());
   return `<div class="ws-ord ${ready?'ready':''}">
    <div class="ws-ordArt">${itemSvg(data.active,o.lv)}</div>
    <div class="ws-ordInfo"><div class="ws-ordTop"><i class="ws-ordLv">Lv.${o.lv}</i><small>${o.who}</small></div><b>${itemName(data.active,o.lv)}</b><span>${(g=>g>=1e8?(g/1e8).toFixed(1).replace(/\.0$/,'')+'억':g>=1e5?Math.round(g/1e4).toLocaleString()+'만':g.toLocaleString()+'G')(o.rewardGold*(fev?2+Math.floor(t.up.fev/2):1))}${o.rewardStars?' ✦'+o.rewardStars:''}</span></div>
    <div class="ws-ordAct"><button type="button" data-order="${i}" ${ready?'':'disabled'}>${ready?'납품':'제작중'}</button><em class="ws-ordTime ${rem<=15000?'low':''}">⏱${fmtOrderTime(rem)}</em></div>
   </div>`;
  }
  const ordWrap=view.querySelector('.ws-orders');
  if(ordWrap){
   if(ordersChanged){
    ordWrap.innerHTML=t.orders.map((o,i)=>orderCardHtml(t,fev,o,i)).join('');
   }else{
    const cards=ordWrap.querySelectorAll('.ws-ord');
    t.orders.forEach((o,i)=>{
     const card=cards[i];if(!card)return;
     const ready=hasItem(t,o.lv);
     card.className=`ws-ord ${ready?'ready':''}`;
     const btn=card.querySelector('button[data-order]');
     if(btn){btn.disabled=!ready;btn.textContent=ready?'납품':'제작중'}
    });
   }
  }
  const genRow=view.querySelector('.ws-genRow');
  if(genRow)genRow.innerHTML=genRowHtml(t,th,fev,selItem);
  const fevBar=view.querySelector('.ws-fever');
  if(fevBar){
   const fi=fevBar.querySelector('i'),fs=fevBar.querySelector('span');
   if(fi)fi.style.width=(fev?100:t.feverMeter)+'%';
   if(fs)fs.textContent=fev?`피버 타임 ${2+Math.floor(t.up.fev/2)}배 수익 중!`:'피버 게이지 '+t.feverMeter+'%';
  }
  const bookBtn=view.querySelector('[data-modal="book"]');
  if(bookBtn)bookBtn.textContent=`도감 (${t.seen.length}/${maxBook})`;
  const autoBtn=view.querySelector('[data-toggleauto]');
  if(autoBtn){
   const on=t.autoOn!==false;
   autoBtn.className=`ws-autoBtn ${on?'on':''}`;
   autoBtn.textContent=on?'🤖 자동 ON':'⏸ 자동 OFF';
  }
  const sortBtn=view.querySelector('[data-sort]');
  if(sortBtn){
   const sm=t.sortMode||'off';
   sortBtn.className=`ws-sortBtn ${sm==='off'?'':'on'}`;
   sortBtn.textContent=sm==='high'?'↕ 높은순':sm==='low'?'↕ 낮은순':'↕ 정렬';
  }
 }

 function genRowHtml(t,th,fev,selItem){
  const sameCnt=selItem?t.board.filter(c=>c&&c.lv===selItem.lv).length:0,pairs=Math.floor(sameCnt/2);
  const sub=fev?'에너지 무제한 ('+Math.ceil((t.feverUntil-Date.now())/1000)+'s)':selItem?`⚡ ${t.energy}/${maxEnergy(t)}`:`${th.genSub} · ⚡ ${t.energy}/${maxEnergy(t)}`;
  return `<button type="button" class="ws-gen ${fev?'fever':''}" data-spawn>
   <div class="ws-genIco">${genSvg(data.active)}</div>
   <div class="ws-genTxt"><b>${fev?'✦ 피버 생성!':th.gen}</b><span>${sub}</span></div>
  </button>
  ${selItem?`${pairs>=1?`<button type="button" class="ws-mergeAll" data-mergeall>⚡ 전부 합치기<small>${pairs}쌍 → Lv.${selItem.lv+1}</small></button>`:''}<button type="button" class="ws-sell" data-sell>선택 판매<small>+${Math.max(4,Math.round(selItem.lv*5*multAll(t))).toLocaleString()}G</small></button>`:`<button type="button" class="ws-refill" data-refill title="별조각 2개로 에너지 충전">⚡ 충전<small>✦ 2</small></button>`}`;
 }

 function render(){
  if(screen!=='workshop')return;
  const t=T(),th=THEMES[data.active],fev=feverOn(t),selItem=sel?(sel.k==='b'?t.board[sel.i]:t.storage[sel.i]):null;
  const pps=calcPps(t);
  const maxBook=Math.max(20,...t.seen);
  const fx=floatFX;floatFX=null;
  const body=`<div id="workshop" data-workshop="${th.id}" style="--ws-acc:${th.accent};--ws-gold:${th.gold};--ws-bg:${th.bg}">
   <nav><button type="button" data-back>‹ 한판</button><strong title="${th.name}" aria-label="${th.name}"><span class="ws-fullName">✦ ${th.name}</span><span class="ws-shortName">${th.compact||th.short}</span></strong><span class="ws-lv">${t.awaken?`★환생 ${t.awaken} · `:''}Lv.${t.lv}</span></nav>
   ${saved?'':'<p class="ws-warn">저장 공간이 부족해 진행이 남지 않을 수 있어요.</p>'}
   <div class="ws-themes">${THEMES.map((x,i)=>`<button type="button" data-theme="${i}" aria-pressed="${i===data.active}">${x.short}</button>`).join('')}</div>
   <div class="ws-hud">
    <div><small>보유 골드 (총 ×${multAll(t).toFixed(1)})</small><b>${Math.floor(t.gold).toLocaleString()}G</b><em>+${pps.toFixed(1)}/초${t.awaken?` · 환생 +${t.awaken*100}%`:''}</em></div>
    <div><small>별조각</small><b>✦ ${t.stars}</b><em>도감 ${t.seen.length}/${maxBook}</em></div>
   </div>
   ${t.awaken?`<div class="ws-reborn"><span>✦ <b>${t.awaken}차 환생</b> 적용 중</span><b>환생 보너스 +${t.awaken*100}% (×${(1+t.awaken).toFixed(1)})</b></div>`:''}
   ${offlineBanner?`<div class="ws-banner"><span>${offlineBanner}</span><button type="button" data-clearban>확인</button></div>`:''}
   <div class="ws-toast ${toastText?'on':''}" role="status">${toastText||''}</div>
   <div class="ws-orders">${t.orders.map((o,i)=>{
    const ready=hasItem(t,o.lv),rem=Math.max(0,(o.expiresAt||Date.now())-Date.now());
    return `<div class="ws-ord ${ready?'ready':''}">
     <div class="ws-ordArt">${itemSvg(data.active,o.lv)}</div>
     <div class="ws-ordInfo"><div class="ws-ordTop"><i class="ws-ordLv">Lv.${o.lv}</i><small>${o.who}</small></div><b>${itemName(data.active,o.lv)}</b><span>${(g=>g>=1e8?(g/1e8).toFixed(1).replace(/\.0$/,'')+'억':g>=1e5?Math.round(g/1e4).toLocaleString()+'만':g.toLocaleString()+'G')(o.rewardGold*(fev?2+Math.floor(t.up.fev/2):1))}${o.rewardStars?' ✦'+o.rewardStars:''}</span></div>
     <div class="ws-ordAct"><button type="button" data-order="${i}" ${ready?'':'disabled'}>${ready?'납품':'제작중'}</button><em class="ws-ordTime ${rem<=15000?'low':''}">⏱${fmtOrderTime(rem)}</em></div>
    </div>`;
   }).join('')}</div>
   <div class="ws-board">${t.board.map((c,i)=>{
    const isSel=sel&&sel.k==='b'&&sel.i===i;
    const match=selItem&&c&&c.lv===selItem.lv&&!isSel;
    const pop=fx&&fx.i===i;
    return `<button type="button" class="ws-cell ${fx?.targets.includes(i)?'ws-fused':''} ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''} ${match?'match':''}" data-slot data-k="b" data-i="${i}" data-lv="${c?c.lv:0}" aria-label="${c?itemName(data.active,c.lv)+' 레벨 '+c.lv:'빈 칸'}">
     ${c?`${itemSvg(data.active,c.lv)}<sup>${c.lv}</sup>`:''}
     ${pop?`<i class="ws-float">${fx.text}</i>`:''}
    </button>`;
   }).join('')}</div>
   <div class="ws-storeWrap"><div class="ws-storeSide"><small>보관함 (${t.storage.length})</small><button type="button" class="ws-vaultBtn" data-modal="vault">🏛 전시·촉매</button></div><div class="ws-store">${t.storage.map((c,i)=>{
    const isSel=sel&&sel.k==='s'&&sel.i===i;
    return `<button type="button" class="ws-cell ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''}" data-slot data-k="s" data-i="${i}" data-lv="${c?c.lv:0}" aria-label="보관함 ${i+1}">
     ${c?`${heldArt(c.lv)}<sup>${c.lv}</sup>`:''}
    </button>`;
   }).join('')}</div></div>
   <div class="ws-genRow">${genRowHtml(t,th,fev,selItem)}</div>
   <div class="ws-fever"><i style="width:${fev?100:t.feverMeter}%"></i><span>${fev?`피버 타임 ${2+Math.floor(t.up.fev/2)}배 수익 중!`:'피버 게이지 '+t.feverMeter+'%'}</span></div>
   <div class="ws-foot ${t.up.auto>0?'has-auto':''}">
    <button type="button" data-modal="up">업그레이드 ${tier2Unlocked(t)?'✦':''}</button>
    <button type="button" data-modal="book">도감 (${t.seen.length}/${maxBook})</button>
    ${t.up.auto>0?`<button type="button" class="ws-autoBtn ${t.autoOn!==false?'on':''}" data-toggleauto>${t.autoOn!==false?'🤖 자동 ON':'⏸ 자동 OFF'}</button>`:''}
    <button type="button" class="ws-sortBtn ${(t.sortMode||'off')==='off'?'':'on'}" data-sort>${t.sortMode==='high'?'↕ 높은순':t.sortMode==='low'?'↕ 낮은순':'↕ 정렬'}</button>
    <button type="button" class="ws-resetBtn" data-modal="reset">초기화</button>
   </div>
   ${modalHtml(t,th)}
  </div>`;
  const prevWinY=window.scrollY,prevModalY=view.querySelector('.ws-modal')?.scrollTop||0;
  view.innerHTML=body;
  if(prevWinY)window.scrollTo(0,prevWinY);
  const mEl=view.querySelector('.ws-modal');if(mEl&&prevModalY)mEl.scrollTop=prevModalY;
  const root=view.firstElementChild;
  root.onclick=handle;
  bindDrag(root);
 }

 function handle(e){
  if('closebook' in (e.target?.dataset||{})){bookLv=null;render();return}
  if('backdrop' in (e.target?.dataset||{})){modal=null;bookLv=null;render();return}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if('back' in d)return back();
  if('theme' in d){data.active=+d.theme;sel=null;modal=null;bookLv=null;toastText='';clearSort();save();hub.sfx?.('tap');render();return}
  if('spawn' in d){toastText='';spawn();return}
  if('sort' in d){cycleSort();return}
  if('mergeall' in d){mergeAllSame();return}
  if('toggleauto' in d){const t=T();t.autoOn=t.autoOn===false;toastText=t.autoOn?'🤖 자동 소환진을 켰어요!':'⏸ 자동 소환진을 일시정지했어요.';save();refreshDom();return}
  if('order' in d){fulfill(+d.order);return}
  if('sell' in d){sellSelected();return}
  if('refill' in d){refillEnergy();return}
  if('showadd' in d){const [k,i]=d.showadd.split(':');addToShowcase(k,+i);return}
  if('showrm' in d){removeFromShowcase(+d.showrm);return}
  if('catalyst' in d){catalystPromote(+d.catalyst);return}
  if('awaken' in d){awaken();return}
  if('reset' in d){resetWorkshop(d.reset==='all');return}
  if('booklv' in d){const lv=+d.booklv;bookLv=bookLv===lv?null:lv;render();return}
  if('modal' in d){modal=d.modal;bookLv=null;render();return}
  if('close' in d){modal=null;bookLv=null;render();return}
  if('buy' in d){buyUpgrade(d.buy);return}
  if('clearban' in d){offlineBanner='';render();return}
  if('slot' in d&&!b.classList.contains('has')&&sel){
   const k=b.dataset.k,i=+b.dataset.i;
   const ok=tryMergeOrMove(sel.k,sel.i,k,i);
   sel=null;if(ok)refreshDom();
  }
 }

 function startTick(){
  clearInterval(ticker);
  let secCount=0;
  ticker=setInterval(()=>{
   if(screen!=='workshop'||document.hidden)return;
   const t=T();
   const pps=calcPps(t);
   t.gold+=pps;
   secCount++;
   const regenEvery=Math.max(2,Math.round(4-t.up.speed*0.35));
   if(secCount%regenEvery===0&&t.energy<maxEnergy(t))t.energy++;
   if(t.up.auto>0&&t.autoOn!==false){
    const autoEvery=Math.max(2,12-t.up.auto);
    if(secCount%autoEvery===0)spawn(true);
   }
   const now=Date.now();
   let ordExpired=false;
   t.orders.forEach((o,i)=>{
    if(!o||!o.expiresAt){t.orders[i]=makeOrder(t,i===1);ordExpired=true;return}
    if(now>=o.expiresAt){t.orders[i]=makeOrder(t,i===1);ordExpired=true}
   });
   if(ordExpired){toastText='⏰ 시간 초과로 새 주문이 도착했어요!';save();if(!modal)refreshDom(true)}
   if(secCount%5===0)save();
   if(!modal){
    const hudGold=view.querySelector('.ws-hud b');
    if(hudGold)hudGold.textContent=Math.floor(t.gold).toLocaleString()+'G';
    if(!ordExpired){
     const ordTimes=view.querySelectorAll('.ws-ordTime');
     t.orders.forEach((o,i)=>{
      const el=ordTimes[i];if(!el||!o)return;
      const rem=Math.max(0,(o.expiresAt||now)-now);
      el.className=`ws-ordTime ${rem<=15000?'low':''}`;
      el.textContent='⏱'+fmtOrderTime(rem);
     });
    }
    const genBtn=view.querySelector('.ws-gen');
    if(genBtn){
     const fev=feverOn(t),th=THEMES[data.active];
     genBtn.classList.toggle('fever',fev);
     const genB=genBtn.querySelector('b');
     if(genB)genB.textContent=fev?'✦ 피버 생성!':th.gen;
     const genSpan=genBtn.querySelector('span');
     if(genSpan)genSpan.textContent=fev?`에너지 무제한 (${Math.ceil((t.feverUntil-Date.now())/1000)}s)`:sel?`⚡ ${t.energy}/${maxEnergy(t)}`:`${th.genSub} · ⚡ ${t.energy}/${maxEnergy(t)}`;
    }
    const fevBar=view.querySelector('.ws-fever');
    if(fevBar){
     const fev=feverOn(t);
     const fi=fevBar.querySelector('i'),fs=fevBar.querySelector('span');
     if(fi)fi.style.width=(fev?100:t.feverMeter)+'%';
     if(fs)fs.textContent=fev?`피버 타임 ${2+Math.floor(t.up.fev/2)}배 수익 중!`:'피버 게이지 '+t.feverMeter+'%';
    }
   }else{
    const mGold=view.querySelector('.ws-mgold');
    if(mGold)mGold.textContent=Math.floor(t.gold).toLocaleString()+'G';
   }
  },1000);
 }

 function open(){
  screen='workshop';view.className='workshop-view';
  modal=null;sel=null;toastText='';
  settleOffline();render();startTick();
 }
 function back(){
  if(modal){modal=null;render();return true}
  clearInterval(ticker);save();home();return true;
 }
 const card=()=>collectionCard('workshopOpen','미니 공방','연금 · 카페 · 대장간 합체 타이쿤','workshop.open()','').replace('종목 선택','공방 열기');
 const unfinished=()=>data.themes.some(t=>t.totalMerges>0||t.gold>60||t.awaken>0||t.board.filter(Boolean).length>2);
 return {card,open,back,playing:()=>false,unfinished};
})();
