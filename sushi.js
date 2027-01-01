// 스시 마스터 (회전초밥 머지 타이쿤)
const sushi=(()=>{
 const key='hanpan.sushi.v1';
 const ITEMS=[
  '계란초밥','유부초밥','새우초밥','연어초밥','참치초밥','광어지느러미','문어초밥',
  '장어초밥','연어알 군함','성게알 군함','참다랑어 대뱃살','와규 트러플','황금 전복·캐비어','오마카세 황제 모듬'
 ];
 const GUESTS=[
  ['🧑‍💼','단골 회사원'],['🐱','미식가 고양이'],['🧳','여행객'],['👨‍🍳','요리 평론가'],['🦦','해달 선장'],['👑','VIP 미식가']
 ];

 function sushiName(lv){
  return ITEMS[Math.min(13,lv-1)];
 }

 function sushiSvg(lv){
  const b=Math.min(14,lv),gid=`su_${lv}`;
  const h=lv<=14?[45,32,20,16,352,48,325,28,14,42,345,15,50,280][b-1]:(40+(lv-14)*55)%360;
  const c1=`hsl(${h},88%,66%)`,c2=`hsl(${(h+24)%360},78%,40%)`;
  const defs=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity=".45"/><stop offset="45%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>`;
  const aura=lv>=14?`<circle cx="24" cy="24" r="22" fill="none" stroke="${c1}" stroke-width="1.6" stroke-dasharray="4 2"/><path d="M9 10l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1zM39 10l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#fef08a"/>`:'';
  const rice=`<ellipse cx="24" cy="31" rx="14" ry="7.5" fill="#fff7ed" stroke="#e2e8f0" stroke-width="1"/>`;
  const nori=`<rect x="20" y="18" width="8" height="19" rx="2" fill="#1e293b"/>`;
  const gunkan=`<path d="M11 22h26l-2 15c-4 3-18 3-22 0z" fill="#1e293b" stroke="#0f172a" stroke-width="1.2"/><ellipse cx="24" cy="22" rx="13" ry="5" fill="#334155"/>`;
  const shapes=[
   // 1. 계란초밥
   `${rice}<rect x="9" y="18" width="30" height="12" rx="5" fill="#fde047" stroke="#eab308" stroke-width="1.2"/>${nori}`,
   // 2. 유부초밥
   `<path d="M10 21c0-6 28-6 28 0v12c0 5-28 5-28 0z" fill="#d97706" stroke="#92400e" stroke-width="1.3"/><ellipse cx="24" cy="22" rx="11" ry="4" fill="#fff7ed"/><circle cx="21" cy="22" r="1" fill="#78350f"/><circle cx="26" cy="21" r="1" fill="#78350f"/><circle cx="24" cy="24" r="1" fill="#78350f"/>`,
   // 3. 새우초밥
   `${rice}<path d="M9 26c4-11 23-12 29-3-6 7-22 8-29 3z" fill="#fb923c" stroke="#fff7ed" stroke-width="1"/><path d="M36 22l5-4v9z" fill="#ea580c"/><path d="M16 20l2 6M22 18l2 7M28 19l2 6" stroke="#fff7edaa" stroke-width="1.6" stroke-linecap="round"/>`,
   // 4. 연어초밥
   `${rice}<path d="M8 26c5-12 27-12 32 0-6 6-26 6-32 0z" fill="#fb7185" stroke="#fecdd3" stroke-width="1"/><path d="M14 21l4 6M21 19l4 7M28 20l4 6" stroke="#fff7ed99" stroke-width="1.8" stroke-linecap="round"/>`,
   // 5. 참치초밥
   `${rice}<path d="M8 26c5-12 27-12 32 0-6 6-26 6-32 0z" fill="#e11d48" stroke="#fda4af" stroke-width="1"/><ellipse cx="20" cy="21" rx="6" ry="1.8" fill="#fff4"/>`,
   // 6. 광어지느러미
   `${rice}<path d="M9 26c4-11 26-11 30 0-5 6-25 6-30 0z" fill="#fef3c7" stroke="#fde68a" stroke-width="1.2"/><path d="M15 21q9-3 18 0" fill="none" stroke="#d9770688" stroke-width="2" stroke-linecap="round"/>`,
   // 7. 문어초밥
   `${rice}<path d="M9 26c4-11 26-11 30 0-6 5-24 5-30 0z" fill="#be185d" stroke="#fbcfe8" stroke-width="1"/><circle cx="16" cy="22" r="1.7" fill="#fff7ed"/><circle cx="24" cy="20" r="1.7" fill="#fff7ed"/><circle cx="32" cy="22" r="1.7" fill="#fff7ed"/>${nori}`,
   // 8. 장어초밥
   `${rice}<path d="M8 26c4-12 28-12 32 0-6 6-26 6-32 0z" fill="#78350f" stroke="#b45309" stroke-width="1.3"/><path d="M15 21q9-2 18 0" fill="none" stroke="#fde04788" stroke-width="1.8"/>${nori}<circle cx="17" cy="23" r="1" fill="#fef08a"/><circle cx="31" cy="23" r="1" fill="#fef08a"/>`,
   // 9. 연어알 군함
   `${gunkan}<circle cx="18" cy="21" r="3" fill="#fb923c"/><circle cx="24" cy="20" r="3.2" fill="#f97316"/><circle cx="30" cy="21" r="3" fill="#fb923c"/><circle cx="21" cy="24" r="2.8" fill="#ea580c"/><circle cx="27" cy="24" r="2.8" fill="#f97316"/><circle cx="23.5" cy="19" r="1" fill="#fff9"/>`,
   // 10. 성게알 군함
   `${gunkan}<path d="M14 23c1-6 7-8 10-4 3-4 9-2 10 4-4 3-16 3-20 0z" fill="#f59e0b" stroke="#fde047" stroke-width="1.2"/><path d="M29 15l5-3-1 6z" fill="#22c55e"/>`,
   // 11. 참다랑어 대뱃살
   `${rice}<path d="M8 26c5-13 27-13 32 0-6 6-26 6-32 0z" fill="#fda4af" stroke="#ffe4e6" stroke-width="1.2"/><path d="M13 21l5 6M20 19l5 7M27 19l5 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/><polygon points="24,14 26,18 22,18" fill="#fde047"/>`,
   // 12. 와규 트러플
   `${rice}<path d="M8 26c5-12 27-12 32 0-6 6-26 6-32 0z" fill="#7f1d1d" stroke="#fca5a5" stroke-width="1.2"/><circle cx="24" cy="20" r="4" fill="#18181b" stroke="#fde047" stroke-width="1"/><circle cx="17" cy="22" r="1.4" fill="#fde047"/><circle cx="31" cy="22" r="1.4" fill="#fde047"/>`,
   // 13. 황금 전복·캐비어
   `${rice}<ellipse cx="24" cy="22" rx="14" ry="7" fill="#d97706" stroke="#fef08a" stroke-width="1.5"/><circle cx="24" cy="20" r="4.5" fill="#0f172a" stroke="#fde047" stroke-width="1.2"/><circle cx="22.5" cy="18.5" r="1.2" fill="#fff8"/>`,
   // 14+. 오마카세 황제 모듬
   `<ellipse cx="24" cy="34" rx="16" ry="5" fill="url(#${gid})" stroke="#fef08a" stroke-width="1.5"/><path d="M11 29c3-11 23-11 26 0z" fill="url(#${gid})"/><path d="M15 21l3-7 6 4 6-4 3 7z" fill="#fde047" stroke="#fff" stroke-width="1"/><circle cx="24" cy="12" r="2.2" fill="#fb7185"/>`
  ];
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${defs}${aura}${shapes[b-1]}</svg>`;
 }

 const init=()=>{
  const b=Array(16).fill(null);b[5]={lv:1};b[6]={lv:1};
  return {
   gold:80,pearls:0,xp:0,lv:1,energy:28,board:b,guests:[null,null,null],
   seen:[1],roundMaxLv:1,up:{mat:0,rice:0,price:0,luck:0,chef:0,vip:0},
   awaken:0,feverUntil:0,feverMeter:0,combo:0,lastServe:0,totalMerges:0,totalServes:0,lastSeen:Date.now()
  };
 };

 let s=init(),saved=true;
 try{
  const raw=JSON.parse(localStorage.getItem(key));
  if(raw&&Array.isArray(raw.board)&&raw.board.length===16){
   const def=init();
   const board=raw.board.map(c=>c&&Number.isInteger(c.lv)&&c.lv>=1&&c.lv<=99?{lv:c.lv}:null);
   const curMax=Math.max(1,...board.filter(Boolean).map(c=>c.lv));
   s={...def,...raw,board,roundMaxLv:Math.max(raw.roundMaxLv||1,curMax),seen:Array.isArray(raw.seen)&&raw.seen.length?raw.seen:[1],up:{...def.up,...(raw.up||{})},guests:Array.isArray(raw.guests)&&raw.guests.length===3?raw.guests:def.guests};
  }
 }catch{}

 function save(){
  s.lastSeen=Date.now();
  try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}
 }

 const maxEnergy=()=>28+s.up.rice*6;
 const maxSpawnLv=()=>Math.min(10,1+Math.floor(s.up.mat/3));
 const multAll=()=>(1+s.awaken)*(1+s.up.price*0.3);
 const needXp=lv=>40+lv*25;
 const feverOn=()=>Date.now()<s.feverUntil;

 function makeGuest(idx){
  const curMax=Math.max(1,...s.board.filter(Boolean).map(c=>c.lv));
  const top=Math.min(99,Math.max(2,s.roundMaxLv||1,curMax,...s.seen));
  const preferHigh=idx===2&&top>=6;
  const minLv=preferHigh?Math.max(2,top-1):Math.max(2,top-3);
  const span=Math.max(1,top-minLv+1);
  const lv=minLv+Math.floor(Math.random()*(preferHigh?span:Math.min(4,span)));
  const [ico,who]=GUESTS[Math.floor(Math.random()*GUESTS.length)];
  const gold=Math.round((20+Math.pow(2.02,lv)*5.2)*multAll());
  const pearls=(lv>=5?Math.max(1,Math.floor(lv/3)):0)+s.up.vip;
  return {ico,who,lv,gold,pearls};
 }
 function ensureGuests(){
  for(let i=0;i<3;i++)if(!s.guests[i])s.guests[i]=makeGuest(i);
 }
 ensureGuests();

 let modal=null,sel=null,toastText='',floatFX=null,ticker=0,audioCtx=null,isDragging=false;
 function tone(hz,dur=.08,vol=.04){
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
  const now=Date.now(),sec=Math.floor((now-s.lastSeen)/1000);
  if(sec<15)return;
  const cap=Math.min(sec,8*3600);
  const pps=s.board.reduce((sum,c)=>sum+(c&&c.lv>=2?Math.pow(1.85,c.lv-2)*0.45*multAll():0),0);
  const g=Math.floor(pps*cap);
  s.gold+=g;
  const regen=Math.floor(cap/Math.max(2,4-s.up.rice*0.3));
  s.energy=Math.min(maxEnergy(),s.energy+regen);
  s.lastSeen=now;save();
  if(g>0)toastText=`영업 수익 정산! +${g.toLocaleString()}엔`;
 }

 function hasSushi(lv){
  return s.board.some(c=>c&&(c.lv===lv||(lv>=12&&c.lv>=lv)));
 }
 function consumeSushi(lv){
  const bi=s.board.findIndex(c=>c&&c.lv===lv);
  if(bi>=0){s.board[bi]=null;return lv}
  if(lv>=12){
   let best=-1,bestLv=999;
   s.board.forEach((c,i)=>{if(c&&c.lv>=lv&&c.lv<bestLv){bestLv=c.lv;best=i}});
   if(best>=0){s.board[best]=null;return bestLv}
  }
  return 0;
 }
 function addXp(amt){
  s.xp+=amt;
  while(s.xp>=needXp(s.lv)){
   s.xp-=needXp(s.lv);s.lv++;s.pearls+=2;
   toastText=`가게 Lv.${s.lv} 승급! 진주 +2`;tone(880,.16,.05);
  }
 }

 function tryMergeOrMove(from,to){
  if(from===to)return false;
  const a=s.board[from],b=s.board[to];
  if(!a)return false;
  if(!b){s.board[to]=a;s.board[from]=null;tone(360,.05,.025);save();return true}
  if(b.lv===a.lv&&a.lv<99){
   const crit=Math.random()<Math.min(0.4,s.up.luck*0.055);
   const nextLv=Math.min(99,a.lv+(crit?2:1));
   s.board[to]={lv:nextLv};s.board[from]=null;
   s.totalMerges++;s.roundMaxLv=Math.max(s.roundMaxLv||1,nextLv);
   const fevMult=feverOn()?2:1;
   const gain=Math.round((6+nextLv*5)*multAll()*fevMult);
   s.gold+=gain;addXp(5+nextLv*2);
   if(!feverOn()){
    s.feverMeter=Math.min(100,s.feverMeter+16);
    if(s.feverMeter>=100){
     s.feverMeter=0;s.feverUntil=Date.now()+12000;
     toastText='✦ 러시아워 피버! 재료 무료 + 매출 2배!';tone(988,.2,.06);
    }
   }
   floatFX={i:to,text:(crit?'대성공! ':'+')+gain+'엔'};
   if(nextLv<=14&&!s.seen.includes(nextLv)){
    s.seen.push(nextLv);s.pearls+=1;
    toastText=`NEW! 「${sushiName(nextLv)}」 개발 완료! 진주 +1`;tone(784,.16,.05);
   }else if(crit){
    toastText=`신의 손놀림! 2단계 점프 (+${gain.toLocaleString()}엔)`;tone(740,.14,.05);
   }else{
    tone(440+Math.min(14,nextLv)*35,.09,.04);
   }
   hub.buzz?.(12);save();return true;
  }
  s.board[to]=a;s.board[from]=b;tone(320,.05,.02);save();return true;
 }

 function spawn(free=false){
  if(free&&isDragging)return false;
  const empty=s.board.map((c,i)=>c?-1:i).filter(i=>i>=0);
  if(!empty.length){if(!free){toastText='도마가 꽉 찼어요! 초밥을 합치거나 손님께 서빙하세요.';render()}return false}
  if(!free&&!feverOn()){
   if(s.energy<=0){toastText='밥통 충전 중이에요. 진주(🦪)로 즉시 충전하거나 잠시 기다려 보세요!';render();return false}
   s.energy--;
  }
  const slot=empty[Math.floor(Math.random()*empty.length)];
  const bonus=Math.min(0.35,(s.up.mat%3)*0.1+s.up.mat*0.015);
  const lv=Math.random()<bonus?Math.min(11,maxSpawnLv()+1):maxSpawnLv();
  s.board[slot]={lv};s.roundMaxLv=Math.max(s.roundMaxLv||1,lv);
  if(lv<=14&&!s.seen.includes(lv))s.seen.push(lv);
  if(!free){tone(520,.06,.035);hub.buzz?.(8);save();render();return true}
  save();
  if(!modal){
   const cell=view.querySelector(`.su-board .su-cell[data-i="${slot}"]`);
   if(cell){
    const selItem=sel!=null?s.board[sel]:null;
    const match=selItem&&lv===selItem.lv&&lv<99;
    cell.className=`su-cell has ${tierCls(lv)} ${match?'match':''} pop`;
    cell.setAttribute('aria-label',`${sushiName(lv)} 레벨 ${lv}`);
    cell.innerHTML=`${sushiSvg(lv)}<sup>${lv}</sup>`;
   }
  }
  return true;
 }

 function serveGuest(gi,fromSlot=null){
  const g=s.guests[gi];if(!g)return false;
  let usedLv=0;
  if(fromSlot!=null){
   const item=s.board[fromSlot];
   if(!item||!(item.lv===g.lv||(g.lv>=12&&item.lv>=g.lv)))return false;
   usedLv=item.lv;s.board[fromSlot]=null;
  }else{
   usedLv=consumeSushi(g.lv);
   if(!usedLv)return false;
  }
  const now=Date.now();
  s.combo=(now-s.lastServe<8000)?Math.min(10,s.combo+1):1;
  s.lastServe=now;
  const comboMult=1+(s.combo-1)*0.1;
  const fevMult=feverOn()?2:1;
  const extra=usedLv>g.lv?1+(usedLv-g.lv)*0.2:1;
  const gain=Math.round(g.gold*comboMult*fevMult*extra);
  s.gold+=gain;s.pearls+=g.pearls;s.totalServes++;
  addXp(16+g.lv*4);
  s.guests[gi]=makeGuest(gi);
  toastText=`${g.who} 서빙 완료!${s.combo>1?` (${s.combo}콤보!)`:''} +${gain.toLocaleString()}엔${g.pearls?` · 진주 +${g.pearls}`:''}`;
  tone(660,.12,.05);setTimeout(()=>tone(880,.14,.05),75);
  hub.buzz?.(16);sel=null;save();render();return true;
 }

 function sellSelected(){
  if(sel==null)return;
  const item=s.board[sel];if(!item)return;
  const gain=Math.max(5,Math.round(item.lv*6*multAll()));
  s.board[sel]=null;s.gold+=gain;sel=null;
  toastText=`레일 판매 +${gain.toLocaleString()}엔`;tone(420,.08,.03);save();render();
 }

 function refillEnergy(){
  if(s.pearls<2){toastText='진주(🦪)가 2개 필요해요!';render();return}
  if(s.energy>=maxEnergy()){toastText='밥통이 이미 가득 찼어요!';render();return}
  s.pearls-=2;s.energy=maxEnergy();
  toastText='🦪 진주 2개로 밥통을 가득 채웠어요!';tone(820,.14,.05);save();render();
 }

 function awaken(){
  if((s.roundMaxLv||1)<12){toastText='이번 회차에서 12단계(와규 트러플) 이상을 만들면 미슐랭 승급을 할 수 있어요!';render();return}
  const b=Array(16).fill(null);b[5]={lv:2};b[6]={lv:2};
  s.awaken++;s.gold=150;s.pearls+=12;s.roundMaxLv=2;
  s.up={mat:0,rice:0,price:0,luck:0,chef:0,vip:0};
  s.energy=maxEnergy();s.board=b;s.guests=[null,null,null];
  ensureGuests();
  toastText=`★ 미슐랭 ${s.awaken}성 승급! 영구 매출 ×${multAll().toFixed(1)} · 진주 +12!`;
  tone(988,.22,.06);hub.buzz?.(24);modal=null;sel=null;save();render();
 }

 function resetGame(){
  s=init();ensureGuests();
  modal=null;sel=null;toastText='초밥 가게를 처음부터 새로 시작했어요!';
  tone(360,.1,.04);save();render();
 }

 const UPG=[
  ['mat','신선한 재료','초밥 생성 기본 레벨 상승',lv=>Math.round(90*Math.pow(1.82,lv)),999],
  ['rice','대형 밥솥','최대 밥통 & 회복 속도 증가',lv=>Math.round(70*Math.pow(1.6,lv)),999],
  ['price','프리미엄 레시피','모든 초밥 매출 영구 +30%',lv=>Math.round(110*Math.pow(1.7,lv)),999],
  ['luck','신의 손놀림','합체 시 2단계 점프 확률 증가',lv=>Math.round(100*Math.pow(1.75,lv)),14],
  ['chef','보조 셰프 고용','주기적으로 도마에 초밥 자동 생성',lv=>Math.round(650*Math.pow(1.85,lv)),10],
  ['vip','VIP 단골 우대','손님 서빙 시 진주 추가 획득',lv=>Math.round(900*Math.pow(1.95,lv)),10]
 ];

 function buyUpgrade(k){
  const u=UPG.find(x=>x[0]===k);if(!u)return;
  const lv=s.up[k];if(lv>=u[4])return;
  const cost=u[3](lv);
  if(s.gold<cost){toastText='엔(매출)이 부족해요!';render();return}
  s.gold-=cost;s.up[k]++;
  if(k==='rice')s.energy=maxEnergy();
  toastText=`${u[1]} Lv.${s.up[k]} 달성!`;tone(760,.12,.05);save();render();
 }

 function bindDrag(root){
  let drag=null;
  [...root.querySelectorAll('.su-board [data-slot]')].forEach(el=>{
   el.onpointerdown=e=>{
    const i=+el.dataset.i;if(!s.board[i])return;
    e.preventDefault();
    const r=el.getBoundingClientRect();
    drag={i,lv:s.board[i].lv,sx:e.clientX,sy:e.clientY,moved:false,ghost:null,w:r.width,h:r.height};
    const onMove=ev=>{
     if(!drag)return;
     if(!drag.moved&&Math.hypot(ev.clientX-drag.sx,ev.clientY-drag.sy)>7){
      drag.moved=true;isDragging=true;
      const g=document.createElement('div');
      g.className='su-ghost';
      g.innerHTML=sushiSvg(drag.lv)+`<span>Lv.${drag.lv}</span>`;
      g.style.width=drag.w+'px';g.style.height=drag.h+'px';
      document.body.appendChild(g);drag.ghost=g;el.classList.add('dragging');
     }
     if(drag.ghost){drag.ghost.style.left=(ev.clientX-drag.w/2)+'px';drag.ghost.style.top=(ev.clientY-drag.h/2)+'px'}
    };
    const onUp=ev=>{
     window.removeEventListener('pointermove',onMove);
     window.removeEventListener('pointerup',onUp);
     window.removeEventListener('pointercancel',onUp);
     isDragging=false;
     if(!drag)return;
     drag.ghost?.remove();el.classList.remove('dragging');
     if(drag.moved){
      const elAt=document.elementFromPoint(ev.clientX,ev.clientY);
      const guest=elAt?.closest('[data-guest]');
      if(guest){
       const ok=serveGuest(+guest.dataset.guest,drag.i);
       drag=null;if(!ok)render();return;
      }
      const hit=elAt?.closest('.su-board [data-slot]');
      if(hit){sel=null;tryMergeOrMove(drag.i,+hit.dataset.i)}
      drag=null;render();return;
     }
     drag=null;
     if(sel!=null){
      if(sel===i){sel=null;render();return}
      const ok=tryMergeOrMove(sel,i);
      sel=null;if(ok){render();return}
     }
     sel=i;render();
    };
    window.addEventListener('pointermove',onMove);
    window.addEventListener('pointerup',onUp);
    window.addEventListener('pointercancel',onUp);
   };
  });
 }

 function tierCls(lv){return lv>=14?'t5':lv>=11?'t4':lv>=8?'t3':lv>=5?'t2':'t1'}

 function modalHtml(){
  if(!modal)return '';
  if(modal==='up')return `<div class="su-overlay" data-backdrop><div class="su-modal" role="dialog" aria-modal="true" aria-label="주방 업그레이드"><div class="su-mhead"><b>🍣 주방 업그레이드</b><button type="button" data-close>닫기</button></div>
   <div class="su-mwallet"><span>보유 매출 <b class="su-mgold">${Math.floor(s.gold).toLocaleString()}엔</b></span><span>진주 <b>🦪 ${s.pearls}</b></span></div>
   ${UPG.map(([k,name,sub,costFn,cap])=>{
    const lv=s.up[k],cost=costFn(lv),done=lv>=cap;
    const info=k==='mat'?`${sub} (현재 Lv.${maxSpawnLv()}~${Math.min(11,maxSpawnLv()+1)})`:sub;
    return `<div class="su-uprow"><div><b>${name} <small>Lv.${lv}${cap<99?'/'+cap:' · ∞'}</small></b><span>${info}</span></div><button type="button" data-buy="${k}" ${done||s.gold<cost?'disabled':''}>${done?'최대':cost.toLocaleString()+'엔'}</button></div>`;
   }).join('')}
   <div class="su-awaken"><div><b>★ 미슐랭 승급 (현재 ${s.awaken}성)</b><span>승급 보너스: <b>매출 ×${(1+s.awaken).toFixed(1)}</b>${s.awaken?` (+${s.awaken*100}%)`:''}<br>다음 승급 시: +100% 영구 배율 · 진주 +12</span></div><button type="button" data-awaken ${(s.roundMaxLv||1)>=12?'':'disabled'}>${(s.roundMaxLv||1)>=12?'승급하기':'Lv.'+(s.roundMaxLv||1)+'/12'}</button></div></div></div>`;
  if(modal==='book')return `<div class="su-overlay" data-backdrop><div class="su-modal" role="dialog" aria-modal="true" aria-label="초밥 도감"><div class="su-mhead"><b>📖 초밥 도감 (${s.seen.length}/14)</b><button type="button" data-close>닫기</button></div>
   <p style="margin:0 0 10px;font-size:12px;color:#fed7aa">14단계 이후에도 같은 초밥을 합치면 <b>15, 16, 17… 단계</b>로 끝없이 진화합니다!</p>
   <div class="su-book">${ITEMS.map((name,idx)=>{const lv=idx+1,has=s.seen.includes(lv);return `<div class="su-bitem ${has?'on':''}">${has?sushiSvg(lv):'<span>?</span>'}<small>Lv.${lv}</small><b>${has?name:'미개발'}</b></div>`}).join('')}</div></div></div>`;
  if(modal==='reset')return `<div class="su-overlay" data-backdrop><div class="su-modal" role="dialog" aria-modal="true" aria-label="초기화"><div class="su-mhead"><b>⚠ 처음부터 다시 시작</b><button type="button" data-close>닫기</button></div>
   <p style="margin:0 0 10px;font-size:13px;color:#ffedd5">매출, 진주, 업그레이드, 도감, 미슐랭 등급이 모두 초기화되고 <b>Lv.1</b>부터 새로 시작합니다.</p>
   <div class="su-resetActs"><button type="button" class="su-danger" data-reset>네, 처음부터 초기화할게요</button><button type="button" data-close>취소</button></div></div></div>`;
  return '';
 }

 function render(){
  if(screen!=='sushi')return;
  const fev=feverOn(),selItem=sel!=null?s.board[sel]:null;
  const pps=s.board.reduce((sum,c)=>sum+(c&&c.lv>=2?Math.pow(1.85,c.lv-2)*0.45*multAll():0),0);
  const fx=floatFX;floatFX=null;
  const body=`<div id="sushi">
   <nav><button type="button" data-back>‹ 한판</button><strong>🍣 스시 마스터</strong><span class="su-rank">${s.awaken?`★${s.awaken}성 · `:''}Lv.${s.lv}</span></nav>
   ${saved?'':'<p style="color:#fda4af;font-size:12px">저장 공간 부족으로 진행이 남지 않을 수 있어요.</p>'}
   <div class="su-hud">
    <div><small>가게 매출 (총 ×${multAll().toFixed(1)})</small><b>${Math.floor(s.gold).toLocaleString()}엔</b><em>+${pps.toFixed(1)}/초${s.awaken?` · 승급 +${s.awaken*100}%`:''}</em></div>
    <div><small>진주</small><b>🦪 ${s.pearls}</b><em>도감 ${s.seen.length}/14</em></div>
   </div>
   ${s.awaken?`<div class="su-reborn"><span>★ <b>미슐랭 ${s.awaken}성</b> 매장</span><b>승급 보너스 +${s.awaken*100}% (×${(1+s.awaken).toFixed(1)})</b></div>`:''}
   ${toastText?`<div class="su-toast" role="status">${toastText}</div>`:''}
   <div class="su-belt">${s.guests.map((g,i)=>{
    const ready=hasSushi(g.lv);
    return `<div class="su-guest ${ready?'ready':''}" data-guest="${i}">
     <div class="su-guestTop">${g.ico} ${g.who}</div>
     <div class="su-guestArt">${sushiSvg(g.lv)}</div>
     <b>Lv.${g.lv} ${sushiName(g.lv)}</b>
     <span>+${g.gold.toLocaleString()}엔${g.pearls?` · 🦪${g.pearls}`:''}</span>
     <button type="button" data-serve="${i}" ${ready?'':'disabled'}>${ready?'서빙':'대기중'}</button>
    </div>`;
   }).join('')}</div>
   <div class="su-board">${s.board.map((c,i)=>{
    const isSel=sel===i,match=selItem&&c&&c.lv===selItem.lv&&!isSel&&c.lv<99,pop=fx&&fx.i===i;
    return `<button type="button" class="su-cell ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''} ${match?'match':''} ${pop?'pop':''}" data-slot data-i="${i}" aria-label="${c?sushiName(c.lv)+' 레벨 '+c.lv:'빈 접시'}">
     ${c?`${sushiSvg(c.lv)}<sup>${c.lv}</sup>`:''}${pop?`<i class="su-float">${fx.text}</i>`:''}
    </button>`;
   }).join('')}</div>
   <div class="su-genRow">
    <button type="button" class="su-gen ${fev?'fever':''}" data-spawn>
     <div class="su-genTxt"><b>${fev?'✦ 러시아워 무료!':'🍣 초밥 만들기'}</b>
     <span>${fev?'재료 무제한 ('+Math.ceil((s.feverUntil-Date.now())/1000)+'s)':`터치해서 새 초밥 올리기 · 🍚 ${s.energy}/${maxEnergy()}`}</span></div>
    </button>
    ${selItem?`<button type="button" class="su-sell" data-sell>레일 판매<small>+${Math.max(5,Math.round(selItem.lv*6*multAll())).toLocaleString()}엔</small></button>`:`<button type="button" class="su-refill" data-refill>🍚 밥통<small>🦪 2</small></button>`}
   </div>
   <div class="su-fever"><i style="width:${fev?100:s.feverMeter}%"></i><span>${fev?'러시아워 피버! 매출 2배 중':'피버 게이지 '+s.feverMeter+'%'}</span></div>
   <div class="su-foot">
    <button type="button" data-modal="up">주방 업글</button>
    <button type="button" data-modal="book">초밥 도감 (${s.seen.length}/14)</button>
    <button type="button" class="su-resetBtn" data-modal="reset">초기화</button>
   </div>
   ${modalHtml()}
  </div>`;
  const prevWinY=window.scrollY,prevModalY=view.querySelector('.su-modal')?.scrollTop||0;
  view.innerHTML=body;
  if(prevWinY)window.scrollTo(0,prevWinY);
  const mEl=view.querySelector('.su-modal');if(mEl&&prevModalY)mEl.scrollTop=prevModalY;
  const root=view.firstElementChild;
  root.onclick=handle;
  bindDrag(root);
 }

 function handle(e){
  if('backdrop' in (e.target?.dataset||{})){modal=null;render();return}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if('back' in d)return back();
  if('spawn' in d){toastText='';spawn();return}
  if('serve' in d){serveGuest(+d.serve);return}
  if('sell' in d){sellSelected();return}
  if('refill' in d){refillEnergy();return}
  if('awaken' in d){awaken();return}
  if('reset' in d){resetGame();return}
  if('modal' in d){modal=d.modal;render();return}
  if('close' in d){modal=null;render();return}
  if('buy' in d){buyUpgrade(d.buy);return}
  if('slot' in d&&!b.classList.contains('has')&&sel!=null){
   const ok=tryMergeOrMove(sel,+b.dataset.i);
   sel=null;if(ok)render();
  }
 }

 function startTick(){
  clearInterval(ticker);
  let sec=0;
  ticker=setInterval(()=>{
   if(screen!=='sushi'||document.hidden)return;
   const pps=s.board.reduce((sum,c)=>sum+(c&&c.lv>=2?Math.pow(1.85,c.lv-2)*0.45*multAll():0),0);
   s.gold+=pps;sec++;
   const regenEvery=Math.max(2,Math.round(4-s.up.rice*0.3));
   if(sec%regenEvery===0&&s.energy<maxEnergy())s.energy++;
   if(s.up.chef>0){
    const autoEvery=Math.max(2,12-s.up.chef);
    if(sec%autoEvery===0)spawn(true);
   }
   if(sec%5===0)save();
   if(!modal){
    const hg=view.querySelector('.su-hud b');if(hg)hg.textContent=Math.floor(s.gold).toLocaleString()+'엔';
    const gs=view.querySelector('.su-gen span');
    if(gs)gs.textContent=feverOn()?`재료 무제한 (${Math.ceil((s.feverUntil-Date.now())/1000)}s)`:`터치해서 새 초밥 올리기 · 🍚 ${s.energy}/${maxEnergy()}`;
   }else{
    const mg=view.querySelector('.su-mgold');if(mg)mg.textContent=Math.floor(s.gold).toLocaleString()+'엔';
   }
  },1000);
 }

 function open(){
  screen='sushi';view.className='sushi-view';
  modal=null;sel=null;toastText='';isDragging=false;
  settleOffline();render();startTick();
 }
 function back(){
  if(modal){modal=null;render();return true}
  isDragging=false;clearInterval(ticker);save();home();return true;
 }
 const card=()=>collectionCard('sushiOpen','스시 마스터','회전초밥 머지 · 손님 서빙 타이쿤','sushi.open()','').replace('종목 선택','가게 열기');
 const unfinished=()=>s.totalMerges>0||s.gold>80||s.awaken>0||s.board.filter(Boolean).length>2;
 return {card,open,back,playing:()=>false,unfinished};
})();
