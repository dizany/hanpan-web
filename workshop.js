// 미니 공방 (별빛 연금 공방 · 디저트 카페 · 전설의 대장간): local merge & tycoon game.
const workshop=(()=>{
 const key='hanpan.workshop.v1';
 const THEMES=[
  {
   id:'alchemy',name:'별빛 연금 공방',short:'연금 공방',gen:'마력 가마솥',genSub:'별빛 재료를 소환해요',
   accent:'#c084fc',gold:'#ffd98e',bg:'linear-gradient(155deg,#251b42,#13162b)',
   guests:['해달 선장','별빛 마법사','밤의 천문학자','숲의 현자'],
   items:['별가루','작은 수정','달빛 물약','별빛 랜턴','예언의 수정구','고대 마법서','영혼의 등불','은하수 시계','성좌의 지팡이','현자의 돌','천체 오르골','태양의 왕관']
  },
  {
   id:'cafe',name:'포근한 디저트 카페',short:'디저트 카페',gen:'오븐 반죽기',genSub:'달콤한 반죽을 구워요',
   accent:'#f472b6',gold:'#fde68a',bg:'linear-gradient(155deg,#3b1d33,#1b1526)',
   guests:['단골 토끼','미식가 고양이','해달 선장','달콤 요정'],
   items:['고운 밀가루','버터 반죽','크루아상','딸기 타르트','마카롱 세트','티라미수','과일 파르페','생크림 케이크','2단 케이크','웨딩 케이크','디저트 타워','파티시에 왕관']
  },
  {
   id:'forge',name:'전설의 대장간',short:'대장간',gen:'불꽃 모루',genSub:'단단한 광석을 두드려요',
   accent:'#fb923c',gold:'#fde047',bg:'linear-gradient(155deg,#3a2018,#191522)',
   guests:['초보 모험가','왕국 기사','드래곤 헌터','해달 선장'],
   items:['철광석','구리 주괴','단검','브로드소드','기사의 방패','미스릴 창','룬 도끼','화염 마검','용비늘 갑옷','천공의 활','엑스칼리버','신화의 왕좌검']
  }
 ];

 function itemSvg(ti,lv){
  const hues=[[275,205,190,45,260,35,170,220,290,345,42,48],[35,38,32,350,320,25,335,355,305,45,50,48],[215,28,200,210,42,185,15,8,340,165,48,52]][ti];
  const h=hues[lv-1]||45,c1=`hsl(${h},82%,68%)`,c2=`hsl(${(h+28)%360},75%,46%)`;
  const shapes=[
   // Alchemy
   [`<circle cx="24" cy="28" r="7" fill="${c1}"/><circle cx="17" cy="21" r="3.5" fill="#fff8"/><circle cx="31" cy="20" r="2.8" fill="#fff9"/>`,
    `<polygon points="24,8 34,24 24,40 14,24" fill="${c1}" stroke="#fff6" stroke-width="1.5"/>`,
    `<path d="M19 10h10v6l7 14a8 8 0 0 1-7 10H19a8 8 0 0 1-7-10l7-14z" fill="${c1}" stroke="#fff8" stroke-width="1.5"/><rect x="18" y="8" width="12" height="4" rx="2" fill="#ffd98e"/>`,
    `<rect x="15" y="14" width="18" height="22" rx="4" fill="${c2}" stroke="#ffd98e" stroke-width="2"/><circle cx="24" cy="25" r="5" fill="#fff7b2"/>`,
    `<circle cx="24" cy="22" r="12" fill="${c1}" stroke="#fff8" stroke-width="1.5"/><rect x="15" y="34" width="18" height="6" rx="3" fill="#ffd98e"/>`,
    `<rect x="12" y="10" width="24" height="28" rx="3" fill="${c2}" stroke="#ffd98e" stroke-width="2"/><path d="M24 17l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8z" fill="#ffe699"/>`,
    `<path d="M24 8c7 7 10 13 10 19a10 10 0 0 1-20 0c0-6 3-12 10-19z" fill="${c1}"/><circle cx="24" cy="27" r="4" fill="#fff"/>`,
    `<circle cx="24" cy="24" r="14" fill="none" stroke="${c1}" stroke-width="3"/><circle cx="24" cy="24" r="8" fill="${c2}"/><path d="M24 16v8l5 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
    `<path d="M12 38L32 18" stroke="#ffd98e" stroke-width="3.5" stroke-linecap="round"/><circle cx="34" cy="15" r="6" fill="${c1}" stroke="#fff" stroke-width="1.5"/>`,
    `<polygon points="24,7 37,17 32,37 16,37 11,17" fill="${c1}" stroke="#fff9" stroke-width="2"/><circle cx="24" cy="24" r="5" fill="#fff6"/>`,
    `<circle cx="24" cy="24" r="13" fill="${c2}" stroke="#ffd98e" stroke-width="2.5"/><ellipse cx="24" cy="24" rx="18" ry="6" fill="none" stroke="#ffe7a8" stroke-width="1.8" transform="rotate(-22 24 24)"/>`,
    `<path d="M9 34l4-16 11 7 11-7 4 16z" fill="#ffd98e" stroke="#fff" stroke-width="1.5"/><circle cx="24" cy="14" r="4" fill="#ff758f"/>`],
   // Cafe
   [`<path d="M11 36c3-12 23-12 26 0z" fill="#f8fafc"/><circle cx="24" cy="23" r="4" fill="#fde68a"/>`,
    `<ellipse cx="24" cy="26" rx="14" ry="10" fill="${c1}" stroke="#fff4" stroke-width="1.5"/>`,
    `<path d="M10 30c4-12 24-12 28 0-5 5-23 5-28 0z" fill="${c1}" stroke="#92400e" stroke-width="1.5"/>`,
    `<rect x="12" y="24" width="24" height="12" rx="4" fill="#f59e0b"/><circle cx="24" cy="21" r="6" fill="#fb7185"/>`,
    `<ellipse cx="20" cy="20" rx="9" ry="5" fill="#f472b6"/><ellipse cx="28" cy="30" rx="9" ry="5" fill="#34d399"/>`,
    `<rect x="11" y="18" width="26" height="18" rx="4" fill="#78350f"/><rect x="11" y="18" width="26" height="6" rx="2" fill="#fef3c7"/>`,
    `<path d="M15 16h18l-3 18H18z" fill="#fbcfe8" stroke="#fff8" stroke-width="1.5"/><circle cx="24" cy="14" r="6" fill="#fb7185"/><rect x="20" y="34" width="8" height="5" rx="2" fill="#e2e8f0"/>`,
    `<rect x="11" y="20" width="26" height="16" rx="4" fill="#fff1f2"/><rect x="11" y="27" width="26" height="4" fill="#fb7185"/><circle cx="24" cy="16" r="4" fill="#ef4444"/>`,
    `<rect x="10" y="26" width="28" height="12" rx="3" fill="#fbcfe8"/><rect x="15" y="15" width="18" height="11" rx="3" fill="#fff1f2"/><circle cx="24" cy="12" r="3" fill="#ef4444"/>`,
    `<rect x="9" y="29" width="30" height="10" rx="3" fill="#fef9c3"/><rect x="13" y="20" width="22" height="9" rx="2" fill="#fbcfe8"/><rect x="17" y="12" width="14" height="8" rx="2" fill="#fff"/><circle cx="24" cy="9" r="3" fill="#fb7185"/>`,
    `<polygon points="24,8 37,37 11,37" fill="#fde047" stroke="#fff8" stroke-width="1.5"/><circle cx="24" cy="18" r="3.5" fill="#fb7185"/><circle cx="19" cy="29" r="3.5" fill="#34d399"/><circle cx="29" cy="29" r="3.5" fill="#f472b6"/>`,
    `<path d="M9 34l4-16 11 7 11-7 4 16z" fill="#fde047" stroke="#fff" stroke-width="1.5"/><circle cx="24" cy="14" r="4" fill="#f472b6"/>`],
   // Forge
   [`<polygon points="14,34 12,20 24,11 36,21 33,35" fill="#64748b" stroke="#cbd5e1" stroke-width="1.5"/>`,
    `<polygon points="12,30 18,17 36,17 30,30" fill="${c1}" stroke="#fff6" stroke-width="1.5"/>`,
    `<path d="M13 35L34 14" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/><path d="M14 28l6 6" stroke="#b45309" stroke-width="3.5" stroke-linecap="round"/>`,
    `<path d="M11 37L36 12" stroke="#93c5fd" stroke-width="5" stroke-linecap="round"/><path d="M13 27l8 8" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`,
    `<path d="M13 12h22v13c0 9-11 14-11 14s-11-5-11-14z" fill="${c2}" stroke="#fde047" stroke-width="2"/>`,
    `<path d="M10 38L34 14" stroke="#67e8f9" stroke-width="3.5"/><polygon points="36,12 28,14 34,20" fill="#cffafe"/>`,
    `<path d="M14 37L31 14" stroke="#92400e" stroke-width="4" stroke-linecap="round"/><path d="M24 12c8 0 13 6 12 14-5-2-9-6-12-14z" fill="${c1}"/>`,
    `<path d="M11 37L36 12" stroke="#fb7185" stroke-width="5.5" stroke-linecap="round"/><path d="M14 26l8 8" stroke="#fde047" stroke-width="4"/>`,
    `<path d="M14 14l10-4 10 4 3 11-5 13H16l-5-13z" fill="${c2}" stroke="#fde047" stroke-width="1.8"/>`,
    `<path d="M16 10c14 6 14 22 0 28" fill="none" stroke="${c1}" stroke-width="3.5" stroke-linecap="round"/><line x1="16" y1="10" x2="16" y2="38" stroke="#e2e8f0" stroke-width="1.5"/>`,
    `<path d="M24 7v32" stroke="#fef08a" stroke-width="5.5" stroke-linecap="round"/><path d="M15 30h18" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>`,
    `<path d="M24 6v33" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M14 29h20" stroke="#fde047" stroke-width="4.5" stroke-linecap="round"/><circle cx="24" cy="14" r="5" fill="#fb7185"/>`]
  ];
  const body=shapes[ti][lv-1]||shapes[0][0];
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
 }

 const initTheme=i=>{
  const b=Array(20).fill(null);b[6]={lv:1};b[7]={lv:1};
  return {
   gold:60,stars:0,xp:0,lv:1,energy:30,board:b,storage:[null,null,null,null],
   orders:[null,null],seen:[1],up:{spawn:0,speed:0,luck:0,price:0},
   feverUntil:0,feverMeter:0,totalMerges:0,totalOrders:0
  };
 };

 let data={active:0,lastSeen:Date.now(),themes:[0,1,2].map(initTheme)},saved=true;
 try{
  const raw=JSON.parse(localStorage.getItem(key));
  if(raw&&Array.isArray(raw.themes)&&raw.themes.length===3){
   data.active=Number.isInteger(raw.active)?Math.max(0,Math.min(2,raw.active)):0;
   data.lastSeen=Number.isFinite(raw.lastSeen)?raw.lastSeen:Date.now();
   data.themes=raw.themes.map((t,i)=>{
    const def=initTheme(i);
    if(!t||!Array.isArray(t.board)||t.board.length!==20)return def;
    return {
     ...def,...t,
     board:t.board.map(c=>c&&Number.isInteger(c.lv)&&c.lv>=1&&c.lv<=12?{lv:c.lv}:null),
     storage:Array.isArray(t.storage)&&t.storage.length===4?t.storage.map(c=>c&&Number.isInteger(c.lv)&&c.lv>=1&&c.lv<=12?{lv:c.lv}:null):def.storage,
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
 const maxEnergy=t=>30+t.up.speed*5;
 const maxSpawnLv=t=>Math.min(4,1+Math.floor(t.up.spawn/2));
 const needXp=lv=>40+lv*25;

 function makeOrder(t){
  const th=THEMES[data.active];
  const top=Math.min(11,Math.max(2,Math.max(...t.seen)));
  const minLv=Math.max(2,top-3);
  const lv=minLv+Math.floor(Math.random()*Math.min(4,top-minLv+1));
  const who=th.guests[Math.floor(Math.random()*th.guests.length)];
  const mult=1+t.up.price*0.2;
  const rewardGold=Math.round((14+Math.pow(2,lv)*4.2)*mult);
  const rewardStars=lv>=5?Math.max(1,Math.floor(lv/3)):0;
  return {who,lv,rewardGold,rewardStars};
 }
 function ensureOrders(t){
  for(let i=0;i<2;i++)if(!t.orders[i])t.orders[i]=makeOrder(t);
 }
 data.themes.forEach(ensureOrders);

 let modal=null,sel=null,offlineBanner='',toastText='',ticker=0,audioCtx=null;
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
   const pps=t.board.reduce((s,c)=>s+(c&&c.lv>=2?Math.pow(1.85,c.lv-2)*0.45:0),0);
   const g=Math.floor(pps*capSec);
   t.gold+=g;
   if(t===T())totalG=g;
   const regen=Math.floor(capSec/Math.max(2,4-t.up.speed*0.4));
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
  if(b.lv===a.lv&&a.lv<12&&toKind==='b'){
   const crit=Math.random()<(t.up.luck*0.06);
   const nextLv=Math.min(12,a.lv+(crit?2:1));
   dstArr[toIdx]={lv:nextLv};srcArr[fromIdx]=null;
   t.totalMerges++;
   const mult=feverOn(t)?2:1;
   const gGain=Math.round((4+nextLv*3)*mult);
   t.gold+=gGain;
   addXp(t,5+nextLv*2);
   if(!feverOn(t)){
    t.feverMeter=Math.min(100,t.feverMeter+16);
    if(t.feverMeter>=100){
     t.feverMeter=0;t.feverUntil=Date.now()+10000;
     toastText='✦ 피버 타임! 10초간 에너지 무제한 + 골드 2배!';
     tone(988,.22,.06);
    }
   }
   if(!t.seen.includes(nextLv)){
    t.seen.push(nextLv);t.stars+=1;
    toastText=`NEW! 「${THEMES[data.active].items[nextLv-1]}」 도감 해금! 별조각 +1`;
    tone(784,.18,.06);
   }else if(crit){
    toastText=`행운의 합체! 2단계 점프 (+${gGain}G)`;
    tone(740,.14,.05);
   }else{
    tone(440+nextLv*42,.1,.04);
   }
   hub.buzz?.(12);save();return true;
  }
  dstArr[toIdx]=a;srcArr[fromIdx]=b;tone(320,.05,.02);save();return true;
 }

 function spawn(){
  const t=T();
  const empty=t.board.map((c,i)=>c?-1:i).filter(i=>i>=0);
  if(!empty.length){toastText='작업대가 꽉 찼어요! 같은 아이템을 합치거나 보관함/판매를 이용해 보세요.';render();return}
  if(!feverOn(t)){
   if(t.energy<=0){toastText='에너지가 충전되는 중이에요. 잠깐 합체하거나 기다려 보세요!';render();return}
   t.energy--;
  }
  const slot=empty[Math.floor(Math.random()*empty.length)];
  const bonusChance=Math.min(0.45,(t.up.spawn%2)*0.22+t.up.spawn*0.05);
  const lv=Math.random()<bonusChance?Math.min(4,maxSpawnLv(t)+1):maxSpawnLv(t);
  t.board[slot]={lv};
  if(!t.seen.includes(lv))t.seen.push(lv);
  tone(520,.07,.035);hub.buzz?.(8);save();render();
 }

 function fulfill(oi){
  const t=T(),o=t.orders[oi];if(!o)return;
  if(!consumeItem(t,o.lv))return;
  const mult=feverOn(t)?2:1;
  const g=o.rewardGold*mult,st=o.rewardStars;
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
  const g=Math.max(3,item.lv*4);
  arr[sel.i]=null;t.gold+=g;sel=null;
  toastText=`아이템 판매 +${g}G`;tone(420,.08,.03);save();render();
 }

 const UPG=[
  ['spawn','가마솥 강화','더 높은 등급 재료가 나와요',lv=>Math.round(80*Math.pow(1.75,lv)),6],
  ['speed','에너지 충전','최대 에너지 & 회복 속도 증가',lv=>Math.round(70*Math.pow(1.65,lv)),6],
  ['luck','행운의 합체','합체 시 2단계 점프 확률 증가',lv=>Math.round(95*Math.pow(1.8,lv)),5],
  ['price','단골 입소문','손님 주문 납품 골드 +20%',lv=>Math.round(90*Math.pow(1.7,lv)),8]
 ];
 function buyUpgrade(k){
  const t=T(),u=UPG.find(x=>x[0]===k);if(!u)return;
  const lv=t.up[k];if(lv>=u[4])return;
  const cost=u[3](lv);
  if(t.gold<cost){toastText='골드가 부족해요!';render();return}
  t.gold-=cost;t.up[k]++;
  if(k==='speed')t.energy=maxEnergy(t);
  toastText=`${u[1]} Lv.${t.up[k]} 완료!`;tone(760,.14,.05);save();render();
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
     // Tap interaction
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

 function modalHtml(t,th){
  if(!modal)return '';
  if(modal==='up')return `<div class="ws-modal"><div class="ws-mhead"><b>✦ 공방 업그레이드</b><button type="button" data-close>닫기</button></div>
   ${UPG.map(([k,name,sub,costFn,cap])=>{
    const lv=t.up[k],cost=costFn(lv),done=lv>=cap;
    return `<div class="ws-uprow"><div><b>${name} <small>Lv.${lv}/${cap}</small></b><span>${sub}</span></div>
     <button type="button" data-buy="${k}" ${done||t.gold<cost?'disabled':''}>${done?'최대':cost.toLocaleString()+'G'}</button></div>`;
   }).join('')}</div>`;
  if(modal==='book')return `<div class="ws-modal"><div class="ws-mhead"><b>✦ ${th.short} 도감 (${t.seen.length}/12)</b><button type="button" data-close>닫기</button></div>
   <div class="ws-book">${th.items.map((name,idx)=>{
    const lv=idx+1,has=t.seen.includes(lv);
    return `<div class="ws-bitem ${has?'on':''}">${has?itemSvg(data.active,lv):'<span>?</span>'}<small>Lv.${lv}</small><b>${has?name:'미발견'}</b></div>`;
   }).join('')}</div></div>`;
  return '';
 }

 function render(){
  if(screen!=='workshop')return;
  const t=T(),th=THEMES[data.active],fev=feverOn(t),selItem=sel?(sel.k==='b'?t.board[sel.i]:t.storage[sel.i]):null;
  const pps=t.board.reduce((s,c)=>s+(c&&c.lv>=2?Math.pow(1.85,c.lv-2)*0.45:0),0);
  const body=`<div id="workshop" style="--ws-acc:${th.accent};--ws-gold:${th.gold};--ws-bg:${th.bg}">
   <nav><button type="button" data-back>‹ 한판</button><strong>✦ ${th.name}</strong><span class="ws-lv">Lv.${t.lv}</span></nav>
   ${saved?'':'<p class="ws-warn">저장 공간이 부족해 진행이 남지 않을 수 있어요.</p>'}
   <div class="ws-themes">${THEMES.map((x,i)=>`<button type="button" data-theme="${i}" aria-pressed="${i===data.active}">${x.short}</button>`).join('')}</div>
   <div class="ws-hud">
    <div><small>보유 골드</small><b>${Math.floor(t.gold).toLocaleString()}G</b><em>+${pps.toFixed(1)}/초</em></div>
    <div><small>별조각</small><b>✦ ${t.stars}</b><em>도감 ${t.seen.length}/12</em></div>
   </div>
   ${offlineBanner?`<div class="ws-banner"><span>${offlineBanner}</span><button type="button" data-clearban>확인</button></div>`:''}
   ${toastText?`<div class="ws-toast" role="status">${toastText}</div>`:''}
   <div class="ws-orders">${t.orders.map((o,i)=>{
    const ready=hasItem(t,o.lv);
    return `<div class="ws-ord ${ready?'ready':''}">
     <div class="ws-ordArt">${itemSvg(data.active,o.lv)}</div>
     <div class="ws-ordInfo"><small>${o.who}의 주문</small><b>${th.items[o.lv-1]} (Lv.${o.lv})</b><span>보상 ${(o.rewardGold*(fev?2:1)).toLocaleString()}G${o.rewardStars?' + ✦'+o.rewardStars:''}</span></div>
     <button type="button" data-order="${i}" ${ready?'':'disabled'}>${ready?'납품':'제작중'}</button>
    </div>`;
   }).join('')}</div>
   <div class="ws-board">${t.board.map((c,i)=>{
    const isSel=sel&&sel.k==='b'&&sel.i===i;
    const match=selItem&&c&&c.lv===selItem.lv&&!isSel&&c.lv<12;
    return `<button type="button" class="ws-cell ${c?'has':''} ${isSel?'sel':''} ${match?'match':''}" data-slot data-k="b" data-i="${i}" aria-label="${c?th.items[c.lv-1]+' 레벨 '+c.lv:'빈 칸'}">
     ${c?`${itemSvg(data.active,c.lv)}<sup>${c.lv}</sup>`:''}
    </button>`;
   }).join('')}</div>
   <div class="ws-storeWrap"><small>보관함</small><div class="ws-store">${t.storage.map((c,i)=>{
    const isSel=sel&&sel.k==='s'&&sel.i===i;
    return `<button type="button" class="ws-cell ${c?'has':''} ${isSel?'sel':''}" data-slot data-k="s" data-i="${i}" aria-label="보관함 ${i+1}">
     ${c?`${itemSvg(data.active,c.lv)}<sup>${c.lv}</sup>`:''}
    </button>`;
   }).join('')}</div></div>
   <div class="ws-genRow">
    <button type="button" class="ws-gen ${fev?'fever':''}" data-spawn>
     <b>${fev?'✦ 피버 생성!':th.gen}</b>
     <span>${fev?'에너지 무제한 ('+Math.ceil((t.feverUntil-Date.now())/1000)+'s)':`${th.genSub} · ⚡ ${t.energy}/${maxEnergy(t)}`}</span>
    </button>
    ${selItem?`<button type="button" class="ws-sell" data-sell>선택 판매<small>+${Math.max(3,selItem.lv*4)}G</small></button>`:''}
   </div>
   <div class="ws-fever"><i style="width:${fev?100:t.feverMeter}%"></i><span>${fev?'피버 타임 2배 수익 중!':'피버 게이지 '+t.feverMeter+'%'}</span></div>
   <div class="ws-foot">
    <button type="button" data-modal="up">업그레이드</button>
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
   const pps=t.board.reduce((s,c)=>s+(c&&c.lv>=2?Math.pow(1.85,c.lv-2)*0.45:0),0);
   t.gold+=pps;
   secCount++;
   const regenEvery=Math.max(2,Math.round(4-t.up.speed*0.4));
   if(secCount%regenEvery===0&&t.energy<maxEnergy(t))t.energy++;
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
 const unfinished=()=>data.themes.some(t=>t.totalMerges>0||t.gold>60||t.board.filter(Boolean).length>2);
 return {card,open,back,playing:()=>false,unfinished};
})();
