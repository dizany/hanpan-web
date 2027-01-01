// 미니 공방 (별빛 연금 공방 · 디저트 카페 · 전설의 대장간): endless merge & tycoon game.
const workshop=(()=>{
 const key='hanpan.workshop.v1';
 const THEMES=[
  {
   id:'alchemy',name:'별빛 연금 공방',short:'연금 공방',gen:'마력 가마솥',genSub:'별빛 재료를 소환해요',
   accent:'#c084fc',gold:'#ffd98e',bg:'linear-gradient(155deg,#2a1c4d,#12152b)',
   guests:['해달 선장','별빛 마법사','밤의 천문학자','숲의 현자'],
   items:['별가루','작은 수정','달빛 물약','별빛 랜턴','예언의 수정구','고대 마법서','영혼의 등불','은하수 시계','성좌의 지팡이','현자의 돌','천체 오르골','태양의 왕관']
  },
  {
   id:'cafe',name:'포근한 디저트 카페',short:'디저트 카페',gen:'오븐 반죽기',genSub:'달콤한 반죽을 구워요',
   accent:'#f472b6',gold:'#fde68a',bg:'linear-gradient(155deg,#441d38,#191326)',
   guests:['단골 토끼','미식가 고양이','해달 선장','달콤 요정'],
   items:['고운 밀가루','버터 반죽','크루아상','딸기 타르트','마카롱 세트','티라미수','과일 파르페','생크림 케이크','2단 케이크','웨딩 케이크','디저트 타워','파티시에 왕관']
  },
  {
   id:'forge',name:'전설의 대장간',short:'대장간',gen:'불꽃 모루',genSub:'단단한 광석을 두드려요',
   accent:'#fb923c',gold:'#fde047',bg:'linear-gradient(155deg,#442216,#171321)',
   guests:['초보 모험가','왕국 기사','드래곤 헌터','해달 선장'],
   items:['철광석','구리 주괴','단검','브로드소드','기사의 방패','미스릴 창','룬 도끼','화염 마검','용비늘 갑옷','천공의 활','엑스칼리버','신화의 왕좌검']
  }
 ];

 function itemName(ti,lv){
  const base=THEMES[ti].items[Math.min(11,lv-1)];
  return lv>12?`${base} +${lv-12}`:base;
 }

 function itemSvg(ti,lv){
  const baseLv=Math.min(12,lv);
  const hues=[[275,205,190,45,260,35,170,220,290,345,42,48],[35,38,32,350,320,25,335,355,305,45,50,48],[215,28,200,210,42,185,15,8,340,165,48,52]][ti];
  const h=hues[baseLv-1]||45,c1=`hsl(${h},88%,72%)`,c2=`hsl(${(h+26)%360},78%,44%)`,gid=`wg_${ti}_${baseLv}`;
  const defs=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity=".45"/><stop offset="40%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>`;
  const aura=lv>=12?'<circle cx="24" cy="24" r="21" fill="none" stroke="#fde047" stroke-width="1.4" stroke-dasharray="3 3" opacity=".8"/>':
             lv>=8?'<circle cx="24" cy="24" r="20" fill="none" stroke="#fff" stroke-width="1" opacity=".28"/>':'';
  const shapes=[
   // Alchemy
   [`<circle cx="24" cy="28" r="8" fill="url(#${gid})"/><circle cx="16" cy="20" r="3.5" fill="#fffb"/><circle cx="32" cy="18" r="2.8" fill="#fffb"/><path d="M24 11l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#ffe699"/>`,
    `<polygon points="24,6 35,24 24,42 13,24" fill="url(#${gid})" stroke="#fff9" stroke-width="1.5"/><polygon points="24,10 29,24 24,36 19,24" fill="#fff4"/>`,
    `<path d="M19 11h10v6l7 13a8 8 0 0 1-7 11H19a8 8 0 0 1-7-11l7-13z" fill="url(#${gid})" stroke="#fff9" stroke-width="1.5"/><rect x="17" y="7" width="14" height="4.5" rx="2" fill="#ffd98e"/><ellipse cx="21" cy="29" rx="3" ry="5" fill="#fff4" transform="rotate(-18 21 29)"/>`,
    `<rect x="14" y="13" width="20" height="24" rx="5" fill="url(#${gid})" stroke="#ffd98e" stroke-width="2"/><circle cx="24" cy="25" r="5.5" fill="#fff7b2"/><path d="M18 10h12" stroke="#ffd98e" stroke-width="3" stroke-linecap="round"/>`,
    `<circle cx="24" cy="21" r="12.5" fill="url(#${gid})" stroke="#fff9" stroke-width="1.6"/><ellipse cx="20" cy="16" rx="4.5" ry="2.5" fill="#fff7" transform="rotate(-25 20 16)"/><rect x="14" y="34" width="20" height="6" rx="3" fill="#ffd98e"/>`,
    `<rect x="11" y="9" width="26" height="30" rx="4" fill="url(#${gid})" stroke="#ffd98e" stroke-width="2"/><rect x="14" y="12" width="4" height="24" fill="#0003"/><path d="M25 17l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8z" fill="#ffe699"/>`,
    `<path d="M24 7c8 7 11 14 11 20a11 11 0 0 1-22 0c0-6 3-13 11-20z" fill="url(#${gid})" stroke="#fff8" stroke-width="1.3"/><circle cx="24" cy="27" r="4.5" fill="#fff"/>`,
    `<circle cx="24" cy="24" r="14" fill="#13162b" stroke="url(#${gid})" stroke-width="3.2"/><circle cx="24" cy="24" r="9" fill="url(#${gid})"/><path d="M24 16v8l5 3" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`,
    `<path d="M11 39L32 18" stroke="#ffd98e" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="14" r="6.5" fill="url(#${gid})" stroke="#fff" stroke-width="1.6"/><circle cx="34" cy="14" r="2.2" fill="#fff"/>`,
    `<polygon points="24,6 38,16 33,38 15,38 10,16" fill="url(#${gid})" stroke="#fffb" stroke-width="2"/><circle cx="24" cy="24" r="5" fill="#fff8"/>`,
    `<circle cx="24" cy="24" r="12.5" fill="url(#${gid})" stroke="#ffd98e" stroke-width="2.5"/><ellipse cx="24" cy="24" rx="19" ry="6.5" fill="none" stroke="#ffe7a8" stroke-width="2" transform="rotate(-22 24 24)"/>`,
    `<path d="M8 35l4-17 12 7 12-7 4 17z" fill="url(#${gid})" stroke="#fff" stroke-width="1.6"/><circle cx="24" cy="13" r="4.2" fill="#fb7185"/><circle cx="13" cy="17" r="2.5" fill="#fff"/><circle cx="35" cy="17" r="2.5" fill="#fff"/>`],
   // Cafe
   [`<path d="M10 36c3-13 25-13 28 0z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.4"/><circle cx="24" cy="22" r="4.5" fill="#fde68a"/>`,
    `<ellipse cx="24" cy="26" rx="14.5" ry="10.5" fill="url(#${gid})" stroke="#fff6" stroke-width="1.5"/><path d="M18 22q6-3 12 0" fill="none" stroke="#fff6" stroke-width="2" stroke-linecap="round"/>`,
    `<path d="M9 30c4-13 26-13 30 0-5 5-25 5-30 0z" fill="url(#${gid})" stroke="#92400e" stroke-width="1.5"/><path d="M17 22l2 7M24 20v9M31 22l-2 7" stroke="#78350f66" stroke-width="1.6"/>`,
    `<rect x="11" y="24" width="26" height="12" rx="4" fill="#f59e0b" stroke="#fde68a" stroke-width="1.3"/><circle cx="24" cy="20" r="6.5" fill="#fb7185"/><circle cx="22" cy="18" r="2" fill="#fff7"/>`,
    `<ellipse cx="19" cy="19" rx="9.5" ry="5.5" fill="#f472b6" stroke="#fff6" stroke-width="1.2"/><ellipse cx="29" cy="30" rx="9.5" ry="5.5" fill="#34d399" stroke="#fff6" stroke-width="1.2"/>`,
    `<rect x="11" y="17" width="26" height="19" rx="4" fill="#78350f"/><rect x="11" y="17" width="26" height="6.5" rx="2" fill="#fef3c7"/><circle cx="24" cy="14" r="3" fill="#a16207"/>`,
    `<path d="M14 16h20l-3.5 18H17.5z" fill="url(#${gid})" stroke="#fff9" stroke-width="1.5"/><circle cx="24" cy="14" r="6" fill="#fb7185"/><rect x="19" y="34" width="10" height="5" rx="2" fill="#e2e8f0"/>`,
    `<rect x="10" y="19" width="28" height="17" rx="4" fill="#fff1f2"/><rect x="10" y="26" width="28" height="4.5" fill="#fb7185"/><circle cx="24" cy="15" r="4.5" fill="#ef4444"/><circle cx="22" cy="13.5" r="1.5" fill="#fff"/>`,
    `<rect x="9" y="26" width="30" height="12" rx="3" fill="#fbcfe8"/><rect x="14" y="15" width="20" height="11" rx="3" fill="#fff1f2"/><circle cx="24" cy="11.5" r="3.5" fill="#ef4444"/>`,
    `<rect x="8" y="29" width="32" height="10" rx="3" fill="#fef9c3"/><rect x="12" y="20" width="24" height="9" rx="2" fill="#fbcfe8"/><rect x="16" y="12" width="16" height="8" rx="2" fill="#fff"/><circle cx="24" cy="8.5" r="3.5" fill="#fb7185"/>`,
    `<polygon points="24,7 38,38 10,38" fill="url(#${gid})" stroke="#fff9" stroke-width="1.5"/><circle cx="24" cy="17" r="3.5" fill="#fb7185"/><circle cx="19" cy="29" r="3.5" fill="#34d399"/><circle cx="29" cy="29" r="3.5" fill="#f472b6"/>`,
    `<path d="M8 35l4-17 12 7 12-7 4 17z" fill="url(#${gid})" stroke="#fff" stroke-width="1.6"/><circle cx="24" cy="13" r="4.2" fill="#f472b6"/>`],
   // Forge
   [`<polygon points="13,34 11,19 24,10 37,20 33,36" fill="url(#${gid})" stroke="#cbd5e1" stroke-width="1.5"/><polygon points="17,22 24,15 30,22" fill="#fff4"/>`,
    `<polygon points="11,31 17,16 37,16 31,31" fill="url(#${gid})" stroke="#fff8" stroke-width="1.5"/><line x1="18" y1="21" x2="32" y2="21" stroke="#fff6" stroke-width="2"/>`,
    `<path d="M12 36L35 13" stroke="#e2e8f0" stroke-width="4.5" stroke-linecap="round"/><path d="M13 28l7 7" stroke="#b45309" stroke-width="3.8" stroke-linecap="round"/>`,
    `<path d="M10 38L37 11" stroke="url(#${gid})" stroke-width="5.5" stroke-linecap="round"/><path d="M13 27l8 8" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`,
    `<path d="M12 11h24v14c0 10-12 15-12 15s-12-5-12-15z" fill="url(#${gid})" stroke="#fde047" stroke-width="2"/><path d="M24 15v19M17 22h14" stroke="#fff5" stroke-width="2"/>`,
    `<path d="M10 38L34 14" stroke="#67e8f9" stroke-width="3.8"/><polygon points="37,11 27,13 35,21" fill="#cffafe" stroke="#fff" stroke-width="1"/>`,
    `<path d="M13 38L32 13" stroke="#92400e" stroke-width="4.2" stroke-linecap="round"/><path d="M23 11c9 0 14 7 13 15-5-2-9-6-13-15z" fill="url(#${gid})" stroke="#fff8" stroke-width="1.4"/>`,
    `<path d="M10 38L37 11" stroke="url(#${gid})" stroke-width="6" stroke-linecap="round"/><path d="M13 26l9 9" stroke="#fde047" stroke-width="4.2"/>`,
    `<path d="M13 13l11-4 11 4 3 12-5 13H15l-5-13z" fill="url(#${gid})" stroke="#fde047" stroke-width="2"/>`,
    `<path d="M16 9c15 7 15 23 0 30" fill="none" stroke="url(#${gid})" stroke-width="4" stroke-linecap="round"/><line x1="16" y1="9" x2="16" y2="39" stroke="#e2e8f0" stroke-width="1.6"/>`,
    `<path d="M24 6v33" stroke="#fef08a" stroke-width="6" stroke-linecap="round"/><path d="M14 30h20" stroke="#f59e0b" stroke-width="4.2" stroke-linecap="round"/><circle cx="24" cy="14" r="3" fill="#fff"/>`,
    `<path d="M24 5v34" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/><path d="M13 29h22" stroke="#fde047" stroke-width="4.8" stroke-linecap="round"/><circle cx="24" cy="13" r="5" fill="#fb7185" stroke="#fff" stroke-width="1.3"/>`]
  ];
  const body=shapes[ti][baseLv-1]||shapes[0][0];
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${defs}${aura}${body}</svg>`;
 }

 function genSvg(ti){
  if(ti===0)return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 22c0 12 6 19 14 19s14-7 14-19H10z" fill="#6d28d9" stroke="#ffd98e" stroke-width="2"/><ellipse cx="24" cy="22" rx="14" ry="4.5" fill="#c084fc" stroke="#ffd98e" stroke-width="1.6"/><circle cx="20" cy="12" r="3" fill="#fde047"/><circle cx="28" cy="9" r="2.2" fill="#f472b6"/></svg>`;
  if(ti===1)return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="13" width="30" height="26" rx="5" fill="#9d174d" stroke="#fde68a" stroke-width="2"/><rect x="14" y="19" width="20" height="12" rx="3" fill="#fef3c7"/><circle cx="17" cy="35" r="2" fill="#fde68a"/><circle cx="24" cy="35" r="2" fill="#fde68a"/><circle cx="31" cy="35" r="2" fill="#fde68a"/></svg>`;
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 20h32l-5 8H16z" fill="#475569" stroke="#fde047" stroke-width="1.8"/><rect x="19" y="28" width="10" height="8" fill="#334155"/><rect x="13" y="36" width="22" height="4" rx="2" fill="#64748b"/><circle cx="24" cy="12" r="4" fill="#fb923c"/></svg>`;
 }

 const initTheme=()=>{
  const b=Array(20).fill(null);b[6]={lv:1};b[7]={lv:1};
  return {
   gold:60,stars:0,xp:0,lv:1,energy:30,board:b,storage:[null,null,null,null],
   orders:[null,null],seen:[1],roundMaxLv:1,up:{spawn:0,speed:0,luck:0,price:0,auto:0,gold:0,fev:0,star:0},
   awaken:0,feverUntil:0,feverMeter:0,totalMerges:0,totalOrders:0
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
    const board=t.board.map(c=>c&&Number.isInteger(c.lv)&&c.lv>=1&&c.lv<=30?{lv:c.lv}:null);
    const storage=Array.isArray(t.storage)&&t.storage.length===4?t.storage.map(c=>c&&Number.isInteger(c.lv)&&c.lv>=1&&c.lv<=30?{lv:c.lv}:null):def.storage;
    const curMax=Math.max(1,...board.filter(Boolean).map(c=>c.lv),...storage.filter(Boolean).map(c=>c.lv));
    return {
     ...def,...t,
     board,storage,
     roundMaxLv:Number.isInteger(t.roundMaxLv)?Math.max(t.roundMaxLv,curMax):curMax,
     orders:Array.isArray(t.orders)&&t.orders.length===2?t.orders:def.orders,
     seen:Array.isArray(t.seen)&&t.seen.length?t.seen:[1],
     up:{...def.up,...(t.up||{})}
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
 const maxSpawnLv=t=>Math.min(6,1+Math.floor(t.up.spawn/2));
 const needXp=lv=>40+lv*25;
 const multAll=t=>(1+t.awaken*1.0)*(1+t.up.gold*0.35);
 const tier2Unlocked=t=>t.up.spawn>=4&&t.up.speed>=4&&t.up.luck>=3&&t.up.price>=4;

 function makeOrder(t){
  const th=THEMES[data.active];
  const top=Math.min(14,Math.max(2,Math.max(...t.seen)));
  const minLv=Math.max(2,top-3);
  const lv=minLv+Math.floor(Math.random()*Math.min(4,top-minLv+1));
  const who=th.guests[Math.floor(Math.random()*th.guests.length)];
  const mult=(1+t.up.price*0.25)*multAll(t);
  const rewardGold=Math.round((16+Math.pow(2.05,lv)*4.5)*mult);
  const rewardStars=(lv>=5?Math.max(1,Math.floor(lv/3)):0)+t.up.star;
  return {who,lv,rewardGold,rewardStars};
 }
 function ensureOrders(t){
  for(let i=0;i<2;i++)if(!t.orders[i])t.orders[i]=makeOrder(t);
 }
 data.themes.forEach(ensureOrders);

 let modal=null,sel=null,offlineBanner='',toastText='',floatFX=null,ticker=0,audioCtx=null;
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
   const pps=t.board.reduce((s,c)=>s+(c&&c.lv>=2?Math.pow(1.9,c.lv-2)*0.5*multAll(t):0),0);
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
  return t.board.some(c=>c&&c.lv===lv)||t.storage.some(c=>c&&c.lv===lv);
 }
 function consumeItem(t,lv){
  const bi=t.board.findIndex(c=>c&&c.lv===lv);
  if(bi>=0){t.board[bi]=null;return true}
  const si=t.storage.findIndex(c=>c&&c.lv===lv);
  if(si>=0){t.storage[si]=null;return true}
  return false;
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
   dstArr[toIdx]=a;srcArr[fromIdx]=null;tone(360,.06,.025);save();return true;
  }
  if(b.lv===a.lv&&a.lv<30&&toKind==='b'){
   const crit=Math.random()<Math.min(0.45,t.up.luck*0.06);
   const nextLv=Math.min(30,a.lv+(crit?2:1));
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
   floatFX={i:toIdx,text:(crit?'CRIT! ':'+')+gGain+'G',pop:true};
   if(nextLv<=12&&!t.seen.includes(nextLv)){
    t.seen.push(nextLv);t.stars+=1;
    toastText=`NEW! 「${itemName(data.active,nextLv)}」 도감 해금! 별조각 +1`;
    tone(784,.18,.06);
   }else if(nextLv>12){
    toastText=`✦ 초월 강화! 「${itemName(data.active,nextLv)}」 (+${gGain.toLocaleString()}G)`;
    tone(880,.16,.05);
   }else if(crit){
    toastText=`행운의 합체! 2단계 점프 (+${gGain.toLocaleString()}G)`;
    tone(740,.14,.05);
   }else{
    tone(440+Math.min(12,nextLv)*40,.1,.04);
   }
   hub.buzz?.(12);save();return true;
  }
  dstArr[toIdx]=a;srcArr[fromIdx]=b;tone(320,.05,.02);save();return true;
 }

 function spawn(free=false){
  const t=T();
  const empty=t.board.map((c,i)=>c?-1:i).filter(i=>i>=0);
  if(!empty.length){if(!free)toastText='작업대가 꽉 찼어요! 합치거나 보관함/판매를 이용해 보세요.';render();return false}
  if(!free&&!feverOn(t)){
   if(t.energy<=0){toastText='에너지가 충전 중이에요. 별조각(✦)으로 즉시 충전하거나 기다려 보세요!';render();return false}
   t.energy--;
  }
  const slot=empty[Math.floor(Math.random()*empty.length)];
  const bonusChance=Math.min(0.55,(t.up.spawn%2)*0.22+t.up.spawn*0.04);
  const lv=Math.random()<bonusChance?Math.min(6,maxSpawnLv(t)+1):maxSpawnLv(t);
  t.board[slot]={lv};
  if(lv<=12&&!t.seen.includes(lv))t.seen.push(lv);
  if(!free){tone(520,.07,.035);hub.buzz?.(8)}
  save();render();return true;
 }

 function fulfill(oi){
  const t=T(),o=t.orders[oi];if(!o)return;
  if(!consumeItem(t,o.lv))return;
  const fevMult=feverOn(t)?(2+Math.floor(t.up.fev/2)):1;
  const g=o.rewardGold*fevMult,st=o.rewardStars;
  t.gold+=g;t.stars+=st;t.totalOrders++;
  addXp(t,18+o.lv*4);
  t.orders[oi]=makeOrder(t);
  toastText=`납품 완료! +${g.toLocaleString()}G${st?' · 별조각 +'+st:''}`;
  tone(660,.14,.05);setTimeout(()=>tone(880,.16,.05),80);
  hub.buzz?.(16);sel=null;save();render();
 }

 function sellSelected(){
  if(!sel)return;
  const t=T(),arr=sel.k==='b'?t.board:t.storage,item=arr[sel.i];
  if(!item)return;
  const g=Math.max(4,Math.round(item.lv*5*multAll(t)));
  arr[sel.i]=null;t.gold+=g;sel=null;
  toastText=`아이템 판매 +${g.toLocaleString()}G`;tone(420,.08,.03);save();render();
 }

 function refillEnergy(){
  const t=T();
  if(t.stars<2){toastText='별조각(✦)이 2개 필요해요!';render();return}
  if(t.energy>=maxEnergy(t)){toastText='에너지가 이미 가득 찼어요!';render();return}
  t.stars-=2;t.energy=maxEnergy(t);
  toastText='✦ 별조각 2개로 에너지를 가득 채웠어요!';tone(820,.14,.05);save();render();
 }

 function awaken(){
  const t=T();
  if((t.roundMaxLv||1)<12){toastText='이번 회차에서 12단계 아이템을 만들면 별빛 각성을 할 수 있어요!';render();return}
  const b=Array(20).fill(null);b[6]={lv:2};b[7]={lv:2};
  t.awaken++;
  t.gold=120;t.stars+=10;t.roundMaxLv=2;
  t.up={spawn:0,speed:0,luck:0,price:0,auto:0,gold:0,fev:0,star:0};
  t.energy=maxEnergy(t);
  t.board=b;t.storage=[null,null,null,null];t.orders=[null,null];
  ensureOrders(t);
  toastText=`✦ 제${t.awaken}차 별빛 각성 완료! 영구 수익 배율 ×${multAll(t).toFixed(1)} · 별조각 +10!`;
  tone(988,.25,.06);hub.buzz?.(24);modal=null;sel=null;save();render();
 }

 // Infinite upgrades! Tier 1 has no hard cap, and reaching Tier 1 milestones unlocks Tier 2 Transcendent upgrades.
 const UPG1=[
  ['spawn','가마솥 강화','더 높은 등급 재료 출현',lv=>Math.round(70*Math.pow(1.68,lv)),999],
  ['speed','에너지 충전','최대 에너지 & 회복 속도 증가',lv=>Math.round(65*Math.pow(1.6,lv)),999],
  ['luck','행운의 합체','합체 시 2단계 점프 확률 증가',lv=>Math.round(90*Math.pow(1.75,lv)),15],
  ['price','단골 입소문','손님 주문 납품 골드 +25%',lv=>Math.round(85*Math.pow(1.62,lv)),999]
 ];
 const UPG2=[
  ['auto','자동 소환진','주기적으로 빈 칸에 재료 자동 생성',lv=>Math.round(1200*Math.pow(1.9,lv)),10],
  ['gold','황금 연금술','모든 골드 수익 영구 +35%',lv=>Math.round(1500*Math.pow(1.85,lv)),999],
  ['fev','피버 마스터','피버 배율·지속시간·충전 강화',lv=>Math.round(1800*Math.pow(1.95,lv)),10],
  ['star','별조각 세공','주문 완료 시 별조각 추가 획득',lv=>Math.round(2200*Math.pow(2.1,lv)),10]
 ];

 function buyUpgrade(k){
  const t=T(),u=[...UPG1,...UPG2].find(x=>x[0]===k);if(!u)return;
  const lv=t.up[k];if(lv>=u[4])return;
  const cost=u[3](lv);
  if(t.gold<cost){toastText='골드가 부족해요!';render();return}
  t.gold-=cost;t.up[k]++;
  if(k==='speed')t.energy=maxEnergy(t);
  toastText=`${u[1]} Lv.${t.up[k]} 달성!`;tone(760,.14,.05);save();render();
 }

 function bindDrag(root){
  let drag=null;
  const cells=[...root.querySelectorAll('[data-slot]')];
  cells.forEach(el=>{
   el.onpointerdown=e=>{
    const k=el.dataset.k,i=+el.dataset.i,t=T(),arr=k==='b'?t.board:t.storage;
    if(!arr[i])return;
    e.preventDefault();
    const r=el.getBoundingClientRect();
    drag={k,i,lv:arr[i].lv,sx:e.clientX,sy:e.clientY,moved:false,ghost:null,w:r.width,h:r.height};
    const onMove=ev=>{
     if(!drag)return;
     if(!drag.moved&&Math.hypot(ev.clientX-drag.sx,ev.clientY-drag.sy)>7){
      drag.moved=true;
      const g=document.createElement('div');
      g.className='ws-ghost';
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
     if(!drag)return;
     drag.ghost?.remove();el.classList.remove('dragging');
     if(drag.moved){
      const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-slot]');
      if(hit){
       sel=null;tryMergeOrMove(drag.k,drag.i,hit.dataset.k,+hit.dataset.i);
      }
      drag=null;render();return;
     }
     drag=null;
     if(sel){
      if(sel.k===k&&sel.i===i){sel=null;render();return}
      const ok=tryMergeOrMove(sel.k,sel.i,k,i);
      sel=null;if(ok){render();return}
     }
     sel={k,i};render();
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
   return `<div class="ws-uprow"><div><b>${name} <small>Lv.${lv}${cap<99?'/'+cap:' · ∞'}</small></b><span>${sub}</span></div>
    <button type="button" data-buy="${k}" ${done||t.gold<cost?'disabled':''}>${done?'최대':cost.toLocaleString()+'G'}</button></div>`;
  }).join('');
 }

 function modalHtml(t,th){
  if(!modal)return '';
  if(modal==='up'){
   const t2=tier2Unlocked(t);
   return `<div class="ws-modal"><div class="ws-mhead"><b>✦ 공방 업그레이드</b><button type="button" data-close>닫기</button></div>
   <div class="ws-secTag">기본 연구 (무한 강화)</div>
   ${upListHtml(UPG1,t)}
   <div class="ws-secTag ${t2?'on':''}">${t2?'✦ 초월 연구 해금됨!':'🔒 초월 연구 (기본 연구 Lv.4·4·3·4 달성 시 해금)'}</div>
   ${t2?upListHtml(UPG2,t):''}
   <div class="ws-awaken">
    <div><b>✦ 별빛 각성 (환생 ${t.awaken}회)</b><span>이번 회차 Lv.12 달성 시 영구 배율 +100% & 별조각 +10</span></div>
    <button type="button" data-awaken ${(t.roundMaxLv||1)>=12?'':'disabled'}>${(t.roundMaxLv||1)>=12?'각성하기':'이번 회차 Lv.'+(t.roundMaxLv||1)+'/12'}</button>
   </div></div>`;
  }
  if(modal==='book')return `<div class="ws-modal"><div class="ws-mhead"><b>✦ ${th.short} 도감 (${t.seen.length}/12)</b><button type="button" data-close>닫기</button></div>
   <p class="ws-bookNote">12단계 달성 후에도 같은 아이템을 합치면 <b>+1, +2… 초월 등급</b>으로 끝없이 진화합니다!</p>
   <div class="ws-book">${th.items.map((name,idx)=>{
    const lv=idx+1,has=t.seen.includes(lv);
    return `<div class="ws-bitem ${has?'on':''}">${has?itemSvg(data.active,lv):'<span>?</span>'}<small>Lv.${lv}</small><b>${has?name:'미발견'}</b></div>`;
   }).join('')}</div></div>`;
  return '';
 }

 function tierCls(lv){
  return lv>=12?'t4':lv>=9?'t3':lv>=5?'t2':'t1';
 }

 function render(){
  if(screen!=='workshop')return;
  const t=T(),th=THEMES[data.active],fev=feverOn(t),selItem=sel?(sel.k==='b'?t.board[sel.i]:t.storage[sel.i]):null;
  const pps=t.board.reduce((s,c)=>s+(c&&c.lv>=2?Math.pow(1.9,c.lv-2)*0.5*multAll(t):0),0);
  const fx=floatFX;floatFX=null;
  const body=`<div id="workshop" style="--ws-acc:${th.accent};--ws-gold:${th.gold};--ws-bg:${th.bg}">
   <nav><button type="button" data-back>‹ 한판</button><strong>✦ ${th.name}</strong><span class="ws-lv">${t.awaken?`★${t.awaken} `:''}Lv.${t.lv}</span></nav>
   ${saved?'':'<p class="ws-warn">저장 공간이 부족해 진행이 남지 않을 수 있어요.</p>'}
   <div class="ws-themes">${THEMES.map((x,i)=>`<button type="button" data-theme="${i}" aria-pressed="${i===data.active}">${x.short}</button>`).join('')}</div>
   <div class="ws-hud">
    <div><small>보유 골드 (×${multAll(t).toFixed(1)})</small><b>${Math.floor(t.gold).toLocaleString()}G</b><em>+${pps.toFixed(1)}/초</em></div>
    <div><small>별조각</small><b>✦ ${t.stars}</b><em>도감 ${t.seen.length}/12</em></div>
   </div>
   ${offlineBanner?`<div class="ws-banner"><span>${offlineBanner}</span><button type="button" data-clearban>확인</button></div>`:''}
   ${toastText?`<div class="ws-toast" role="status">${toastText}</div>`:''}
   <div class="ws-orders">${t.orders.map((o,i)=>{
    const ready=hasItem(t,o.lv);
    return `<div class="ws-ord ${ready?'ready':''}">
     <div class="ws-ordArt">${itemSvg(data.active,o.lv)}</div>
     <div class="ws-ordInfo"><small>${o.who}의 주문</small><b>${itemName(data.active,o.lv)} (Lv.${o.lv})</b><span>보상 ${(o.rewardGold*(fev?2+Math.floor(t.up.fev/2):1)).toLocaleString()}G${o.rewardStars?' + ✦'+o.rewardStars:''}</span></div>
     <button type="button" data-order="${i}" ${ready?'':'disabled'}>${ready?'납품':'제작중'}</button>
    </div>`;
   }).join('')}</div>
   <div class="ws-board">${t.board.map((c,i)=>{
    const isSel=sel&&sel.k==='b'&&sel.i===i;
    const match=selItem&&c&&c.lv===selItem.lv&&!isSel&&c.lv<30;
    const pop=fx&&fx.i===i;
    return `<button type="button" class="ws-cell ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''} ${match?'match':''} ${pop?'pop':''}" data-slot data-k="b" data-i="${i}" aria-label="${c?itemName(data.active,c.lv)+' 레벨 '+c.lv:'빈 칸'}">
     ${c?`${itemSvg(data.active,c.lv)}<sup>${c.lv>12?'+'+(c.lv-12):c.lv}</sup>`:''}
     ${pop?`<i class="ws-float">${fx.text}</i>`:''}
    </button>`;
   }).join('')}</div>
   <div class="ws-storeWrap"><small>보관함</small><div class="ws-store">${t.storage.map((c,i)=>{
    const isSel=sel&&sel.k==='s'&&sel.i===i;
    return `<button type="button" class="ws-cell ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''}" data-slot data-k="s" data-i="${i}" aria-label="보관함 ${i+1}">
     ${c?`${itemSvg(data.active,c.lv)}<sup>${c.lv>12?'+'+(c.lv-12):c.lv}</sup>`:''}
    </button>`;
   }).join('')}</div></div>
   <div class="ws-genRow">
    <button type="button" class="ws-gen ${fev?'fever':''}" data-spawn>
     <div class="ws-genIco">${genSvg(data.active)}</div>
     <div class="ws-genTxt"><b>${fev?'✦ 피버 생성!':th.gen}</b>
     <span>${fev?'에너지 무제한 ('+Math.ceil((t.feverUntil-Date.now())/1000)+'s)':`${th.genSub} · ⚡ ${t.energy}/${maxEnergy(t)}`}</span></div>
    </button>
    ${selItem?`<button type="button" class="ws-sell" data-sell>선택 판매<small>+${Math.max(4,Math.round(selItem.lv*5*multAll(t))).toLocaleString()}G</small></button>`:`<button type="button" class="ws-refill" data-refill title="별조각 2개로 에너지 충전">⚡ 충전<small>✦ 2</small></button>`}
   </div>
   <div class="ws-fever"><i style="width:${fev?100:t.feverMeter}%"></i><span>${fev?`피버 타임 ${2+Math.floor(t.up.fev/2)}배 수익 중!`:'피버 게이지 '+t.feverMeter+'%'}</span></div>
   <div class="ws-foot">
    <button type="button" data-modal="up">업그레이드 ${tier2Unlocked(t)?'✦':''}</button>
    <button type="button" data-modal="book">도감 (${t.seen.length}/12)</button>
   </div>
   ${modalHtml(t,th)}
  </div>`;
  view.innerHTML=body;
  const root=view.firstElementChild;
  root.onclick=handle;
  bindDrag(root);
 }

 function handle(e){
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if('back' in d)return back();
  if('theme' in d){data.active=+d.theme;sel=null;modal=null;toastText='';save();hub.sfx?.('tap');render();return}
  if('spawn' in d){toastText='';spawn();return}
  if('order' in d){fulfill(+d.order);return}
  if('sell' in d){sellSelected();return}
  if('refill' in d){refillEnergy();return}
  if('awaken' in d){awaken();return}
  if('modal' in d){modal=d.modal;render();return}
  if('close' in d){modal=null;render();return}
  if('buy' in d){buyUpgrade(d.buy);return}
  if('clearban' in d){offlineBanner='';render();return}
  if('slot' in d&&!b.classList.contains('has')&&sel){
   const k=b.dataset.k,i=+b.dataset.i;
   const ok=tryMergeOrMove(sel.k,sel.i,k,i);
   sel=null;if(ok)render();
  }
 }

 function startTick(){
  clearInterval(ticker);
  let secCount=0;
  ticker=setInterval(()=>{
   if(screen!=='workshop'||document.hidden)return;
   const t=T();
   const pps=t.board.reduce((s,c)=>s+(c&&c.lv>=2?Math.pow(1.9,c.lv-2)*0.5*multAll(t):0),0);
   t.gold+=pps;
   secCount++;
   const regenEvery=Math.max(2,Math.round(4-t.up.speed*0.35));
   if(secCount%regenEvery===0&&t.energy<maxEnergy(t))t.energy++;
   if(t.up.auto>0){
    const autoEvery=Math.max(2,12-t.up.auto);
    if(secCount%autoEvery===0){spawn(true);return}
   }
   if(secCount%5===0)save();
   if(!modal){
    const hudGold=view.querySelector('.ws-hud b');
    if(hudGold)hudGold.textContent=Math.floor(t.gold).toLocaleString()+'G';
    const genSpan=view.querySelector('.ws-gen span');
    if(genSpan){
     const fev=feverOn(t);
     genSpan.textContent=fev?`에너지 무제한 (${Math.ceil((t.feverUntil-Date.now())/1000)}s)`:`${THEMES[data.active].genSub} · ⚡ ${t.energy}/${maxEnergy(t)}`;
    }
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
