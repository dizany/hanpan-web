// 스시 마스터 (실시간 회전초밥 머지 타이쿤)
const sushi=(()=>{
 const key='hanpan.sushi.v2';
 const ITEMS=[
  '계란초밥','유부초밥','새우초밥','연어초밥','참치초밥','광어지느러미','문어초밥',
  '장어초밥','연어알 군함','성게알 군함','참다랑어 대뱃살','와규 트러플','황금 전복·캐비어','오마카세 황제 모듬',
  '방어 뱃살 초밥','대게 다리살 초밥','도화새우 캐비어','트러플 랍스터','진주 전복 스페셜','천상의 용신 오마카세'
 ];
 const GUEST_TYPES=[
  {name:'회사원',col:'#60a5fa',hair:'#1e293b'},
  {name:'고양이',col:'#f472b6',hair:'#fbbf24'},
  {name:'여행객',col:'#34d399',hair:'#92400e'},
  {name:'미식가',col:'#c084fc',hair:'#312e81'},
  {name:'해달선장',col:'#fb923c',hair:'#78350f'},
  {name:'VIP',col:'#fde047',hair:'#991b1b'}
 ];

 function sushiName(lv){
  if(lv<=20)return ITEMS[lv-1]||ITEMS[ITEMS.length-1];
  return `${lv>=41?'무한':'신화'} ${ITEMS[(lv-21)%20]}`;
 }

 function sushiSvg(lv){
  const idx=lv<=20?lv-1:(lv-21)%20,gid=`su_${lv}`;
  const h=lv<=20?[45,32,20,16,352,48,325,28,14,42,345,15,50,280,195,8,350,25,165,265][idx]:(40+(lv-21)*53)%360;
  const c1=`hsl(${h},88%,66%)`,c2=`hsl(${(h+24)%360},78%,40%)`;
  const defs=`<defs>
   <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity=".45"/><stop offset="45%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient>
   <linearGradient id="${gid}_r" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#f3efe6"/><stop offset="100%" stop-color="#cbd5e1"/></linearGradient>
   <linearGradient id="${gid}_g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/></linearGradient>
  </defs>`;
  const aura=lv>=21?`<circle cx="24" cy="24" r="22.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 3" opacity=".9"><animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="7s" repeatCount="indefinite"/></circle><circle cx="24" cy="24" r="19.8" fill="none" stroke="${c1}" stroke-width="1.5" opacity=".9"/><path d="M9 10l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1zM39 10l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1zM39 37l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" fill="#fff"/>`:
             lv>=14?`<circle cx="24" cy="24" r="22" fill="none" stroke="${c1}" stroke-width="1.6" stroke-dasharray="4 2"/><path d="M9 10l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1zM39 10l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" fill="#fef08a"/>`:'';
  const rice=`<ellipse cx="24" cy="36" rx="14" ry="3.5" fill="#0006"/><path d="M11 31c0-6 26-6 26 0 0 5-5 7-13 7s-13-2-13-7z" fill="url(#${gid}_r)" stroke="#94a3b8" stroke-width=".9"/><path d="M16 33q2 1 4 0M23 34q2 1 4 0M29 33q2 1 3 0" stroke="#cbd5e1" stroke-width="1" stroke-linecap="round"/>`;
  const nori=`<rect x="20.5" y="18" width="7" height="20" rx="1.6" fill="#0f172a" stroke="#334155" stroke-width=".7"/><line x1="22.5" y1="19" x2="22.5" y2="37" stroke="#1e293b" stroke-width="1"/>`;
  const gunkan=`<ellipse cx="24" cy="37" rx="13" ry="3" fill="#0006"/><path d="M11 22c4-2 22-2 26 0l-2 14c-4 3-18 3-22 0z" fill="#0f172a" stroke="#334155" stroke-width="1"/><ellipse cx="24" cy="22" rx="12.5" ry="4.5" fill="#1e293b"/>`;
  const shapes=[
   // 1. 계란초밥 (폭신한 겹달걀 + 김띠)
   `${rice}<rect x="9" y="18" width="30" height="12" rx="4.5" fill="#facc15" stroke="#ca8a04" stroke-width="1.1"/><path d="M11 22h26M11 26h26" stroke="#eab308" stroke-width="1"/><ellipse cx="17" cy="20.5" rx="4.5" ry="1.3" fill="#fef9c3aa"/>${nori}`,
   // 2. 유부초밥 (주름진 달콤 유부 + 초밥밥 + 검은깨)
   `<ellipse cx="24" cy="38" rx="13" ry="3" fill="#0006"/><path d="M10 21c0-6 28-6 28 0v12c0 5-28 5-28 0z" fill="#d97706" stroke="#78350f" stroke-width="1.2"/><path d="M11 27q13 4 26 0" fill="none" stroke="#92400e66" stroke-width="1.5"/><ellipse cx="24" cy="21.5" rx="10.5" ry="3.8" fill="url(#${gid}_r)"/><circle cx="20" cy="21" r=".9" fill="#1e293b"/><circle cx="25" cy="20" r=".9" fill="#1e293b"/><circle cx="27" cy="22.5" r=".9" fill="#1e293b"/>`,
   // 3. 새우초밥 (분홍-주황 줄무늬 찐새우 + 부채꼴 꼬리)
   `${rice}<path d="M9 27c3-11 22-12 28-3-6 7-21 8-28 3z" fill="#fb923c" stroke="#fed7aa" stroke-width="1"/><path d="M35 23l7-5c1 3 1 6-1 9z" fill="#ea580c" stroke="#fed7aa" stroke-width=".8"/><path d="M15 21l2 6M21 19l2 7M27 19l2 7" stroke="#fff7edcc" stroke-width="2" stroke-linecap="round"/><ellipse cx="21" cy="20.5" rx="5" ry="1.5" fill="#fff5"/>`,
   // 4. 연어초밥 (선명한 오렌지 연어 + 백색 지방결 + 윤기)
   `${rice}<path d="M7 27c5-13 29-13 34 0-6 6-28 6-34 0z" fill="#fb7185" stroke="#fecdd3" stroke-width="1"/><path d="M12 22l5 6M19 19l5 8M26 19l5 8M32 21l4 5" stroke="#fff7edcc" stroke-width="2.1" stroke-linecap="round"/><ellipse cx="20" cy="20" rx="6" ry="1.8" fill="#fff6"/>`,
   // 5. 참치초밥 (깊은 아카미 홍색 + 윤기)
   `${rice}<path d="M7 27c5-13 29-13 34 0-6 6-28 6-34 0z" fill="#dc2626" stroke="#fca5a5" stroke-width=".9"/><path d="M14 21q10-4 20 0" fill="none" stroke="#991b1b66" stroke-width="1.6"/><ellipse cx="19" cy="20" rx="6.5" ry="2" fill="#fff5"/>`,
   // 6. 광어지느러미 (반투명 크림빛 + 토치 그을림)
   `${rice}<path d="M8 27c4-12 28-12 32 0-5 6-27 6-32 0z" fill="#fef3c7" stroke="#fde68a" stroke-width="1.1"/><path d="M14 21q5-3 10 0t10 0" fill="none" stroke="#b45309aa" stroke-width="2.2" stroke-linecap="round"/><path d="M15 24l18 1" stroke="#cbd5e166" stroke-width="1.2"/>`,
   // 7. 문어초밥 (자주빛 껍질 + 하얀 속살 + 빨판 + 김띠)
   `${rice}<path d="M9 27c4-11 26-11 30 0-6 5-24 5-30 0z" fill="#be185d" stroke="#fbcfe8" stroke-width="1"/><path d="M12 25c4-4 20-4 24 0" fill="#fce7f344"/><circle cx="15.5" cy="22.5" r="1.8" fill="#fff" stroke="#9d174d" stroke-width=".7"/><circle cx="24" cy="20.5" r="1.9" fill="#fff" stroke="#9d174d" stroke-width=".7"/><circle cx="32.5" cy="22.5" r="1.8" fill="#fff" stroke="#9d174d" stroke-width=".7"/>${nori}`,
   // 8. 장어초밥 (데리야끼 윤기 + 그릴 자국 + 참깨 + 김띠)
   `${rice}<path d="M7 27c4-12 30-12 34 0-6 6-28 6-34 0z" fill="#78350f" stroke="#d97706" stroke-width="1.1"/><path d="M13 21l4 5M21 19l4 7M29 20l4 6" stroke="#451a03" stroke-width="2" stroke-linecap="round"/><ellipse cx="20" cy="20" rx="6" ry="1.4" fill="#fde68a55"/>${nori}<circle cx="16" cy="23" r=".9" fill="#fef08a"/><circle cx="32" cy="23" r=".9" fill="#fef08a"/>`,
   // 9. 연어알 군함 (빛나는 주황 이쿠라 + 오이)
   `${gunkan}<path d="M14 19l5-3 3 5z" fill="#22c55e"/><circle cx="17" cy="21" r="3" fill="#f97316"/><circle cx="23" cy="19.5" r="3.2" fill="#ea580c"/><circle cx="29" cy="20.5" r="3" fill="#f97316"/><circle cx="20" cy="24" r="2.9" fill="#fb923c"/><circle cx="26.5" cy="24" r="2.9" fill="#ea580c"/><circle cx="31.5" cy="23" r="2.5" fill="#fb923c"/><circle cx="16" cy="20" r="1" fill="#fffb"/><circle cx="22" cy="18.5" r="1.1" fill="#fffb"/><circle cx="28" cy="19.5" r="1" fill="#fffb"/>`,
   // 10. 성게알 군함 (진한 황금 우니 + 시소 잎)
   `${gunkan}<path d="M30 16l6-4-2 7z" fill="#16a34a" stroke="#86efac" stroke-width=".7"/><path d="M13 23c1-6 6-8 11-5 5-3 10-1 11 5-4 3-18 3-22 0z" fill="#f59e0b" stroke="#fde047" stroke-width="1.1"/><path d="M16 21q8-3 16 0M17 24q7-2 14 0" fill="none" stroke="#b4530999" stroke-width="1.2"/>`,
   // 11. 참다랑어 대뱃살 (분홍 오토로 + 촘촘한 마블링 + 금박)
   `${rice}<path d="M7 27c5-13 29-13 34 0-6 6-28 6-34 0z" fill="#fda4af" stroke="#ffe4e6" stroke-width="1.1"/><path d="M12 22l4 6M17 20l4 7M22 19l4 8M27 19l4 8M32 21l4 5" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/><polygon points="24,14 26.5,18.5 21.5,18.5" fill="#fde047" stroke="#fff" stroke-width=".6"/>`,
   // 12. 와규 트러플 (토치 구운 와규 + 블랙 트러플 + 금가루)
   `${rice}<path d="M7 27c5-12 29-12 34 0-6 6-28 6-34 0z" fill="#7f1d1d" stroke="#fca5a5" stroke-width="1.1"/><path d="M13 21l4 5M29 21l4 5" stroke="#fca5a588" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="19.5" r="4.5" fill="#18181b" stroke="#fde047" stroke-width="1.1"/><path d="M22 19.5q2-2 4 0" stroke="#52525b" stroke-width="1"/><circle cx="16" cy="21" r="1.2" fill="#fde047"/><circle cx="32" cy="21" r="1.2" fill="#fde047"/>`,
   // 13. 황금 전복·캐비어 (결이 살아있는 전복 + 캐비어 진주)
   `${rice}<ellipse cx="24" cy="22" rx="15" ry="7.5" fill="url(#${gid}_g)" stroke="#fef08a" stroke-width="1.3"/><path d="M13 22q11-5 22 0" fill="none" stroke="#78350f88" stroke-width="1.5"/><circle cx="24" cy="19.5" r="4.8" fill="#0f172a" stroke="#fde047" stroke-width="1.2"/><circle cx="22.5" cy="18" r="1.3" fill="#fffb"/><circle cx="25.5" cy="20.5" r=".9" fill="#fff8"/>`,
   // 14. 오마카세 황제 모듬 (오케 나무 통 + 왕관 + 보석 네타)
   `<ellipse cx="24" cy="36" rx="17" ry="4" fill="#0007"/><path d="M8 27h32l-3 9c-4 3-22 3-26 0z" fill="#78350f" stroke="#fde047" stroke-width="1.3"/><ellipse cx="24" cy="27" rx="16" ry="5" fill="url(#${gid})"/><path d="M14 23l4-9 6 5 6-5 4 9z" fill="url(#${gid}_g)" stroke="#fff" stroke-width="1.1"/><circle cx="24" cy="13" r="2.5" fill="#fb7185" stroke="#fff" stroke-width=".8"/>`,
   // 15. 방어 뱃살 초밥 (은빛 테두리 + 진주빛 뱃살 + 무순 포인트)
   `${rice}<path d="M7 27c5-13 29-13 34 0-6 6-28 6-34 0z" fill="#fbcfe8" stroke="#94a3b8" stroke-width="1.3"/><path d="M10 25c6-7 22-7 28 0" fill="#fff5"/><path d="M23 18l-2-5M25 18l3-5" stroke="#22c55e" stroke-width="1.5" stroke-linecap="round"/><circle cx="21" cy="13" r="1.2" fill="#86efac"/><circle cx="28" cy="13" r="1.2" fill="#86efac"/>`,
   // 16. 대게 다리살 초밥 (선홍빛 대게살 + 게 내장 카니미소)
   `${rice}<path d="M8 27c3-11 28-11 32 0-6 5-26 5-32 0z" fill="#ef4444" stroke="#fecaca" stroke-width="1.1"/><path d="M12 24h24" stroke="#fff7edbb" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="24" cy="18.5" rx="5.5" ry="2.6" fill="#854d0e" stroke="#fde047" stroke-width=".9"/>`,
   // 17. 도화새우 캐비어 (투명 붉은 단새우 + 머리 뿔 + 캐비어)
   `${rice}<path d="M8 27c4-12 23-12 29-2-7 7-22 7-29 2z" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.1"/><path d="M35 24l7-6c1 3 0 7-2 9z" fill="#e11d48"/><circle cx="22" cy="19" r="3.6" fill="#0f172a" stroke="#fde047" stroke-width="1"/><circle cx="21" cy="18" r="1" fill="#fff"/>`,
   // 18. 트러플 랍스터 (큼직한 랍스터 꼬리살 + 버터 글레이즈 + 트러플)
   `${rice}<path d="M7 27c4-12 29-13 34-1-6 7-27 7-34 1z" fill="#ea580c" stroke="#fed7aa" stroke-width="1.2"/><path d="M13 21l3 6M20 19l3 7M27 19l3 7" stroke="#fef08acc" stroke-width="1.8" stroke-linecap="round"/><circle cx="24" cy="18" r="3.8" fill="#18181b" stroke="#fde047" stroke-width="1"/>`,
   // 19. 진주 전복 스페셜 (에메랄드 전복 + 진주알 + 황금 김띠)
   `${rice}<ellipse cx="24" cy="22" rx="15" ry="7" fill="#10b981" stroke="#a7f3d0" stroke-width="1.3"/><path d="M13 22q11-4 22 0" fill="none" stroke="#065f46" stroke-width="1.5"/><circle cx="24" cy="18.5" r="4" fill="#f8fafc" stroke="#fde047" stroke-width="1.2"/><circle cx="22.5" cy="17.2" r="1.2" fill="#fff"/>${nori}`,
   // 20. 천상의 용신 오마카세 (황금 용선 + 삼색 보석 네타 + 용뿔 장식)
   `<ellipse cx="24" cy="37" rx="17" ry="3.5" fill="#0007"/><path d="M6 26c6 9 30 9 36 0l-4 9H10z" fill="url(#${gid}_g)" stroke="#fff" stroke-width="1.2"/><circle cx="16" cy="23" r="4" fill="#fb7185" stroke="#fff" stroke-width=".9"/><circle cx="24" cy="21" r="4.5" fill="#c084fc" stroke="#fef08a" stroke-width="1"/><circle cx="32" cy="23" r="4" fill="#38bdf8" stroke="#fff" stroke-width=".9"/><polygon points="24,8 27,15 21,15" fill="#fef08a" stroke="#fff" stroke-width=".8"/>`
  ];
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${defs}${aura}${shapes[idx]}</svg>`;
 }

 const init=()=>{
  const b=Array(20).fill(null);b[6]={lv:1};b[7]={lv:1};
  return {
   gold:100,pearls:0,xp:0,lv:1,energy:30,board:b,belt:[],storage:[],showcase:[],
   seen:[1],roundMaxLv:1,up:{mat:0,seats:0,belt:0,price:0,luck:0,chef:0,hall:0,store:0},
   awaken:0,autoOn:true,feverUntil:0,feverMeter:0,totalMerges:0,totalServed:0,lastSeen:Date.now()
  };
 };

 let s=init(),saved=true;
 try{
  const raw=JSON.parse(localStorage.getItem(key));
  if(raw&&Array.isArray(raw.board)&&(raw.board.length===20||raw.board.length===12)){
   const def=init();
   const board=Array(20).fill(null);
   raw.board.forEach((c,i)=>{if(i<20&&c&&Number.isInteger(c.lv)&&c.lv>=1)board[i]={lv:c.lv}});
   const belt=Array.isArray(raw.belt)?raw.belt.filter(p=>p&&Number.isInteger(p.lv)&&Number.isFinite(p.t)).map(p=>({id:p.id||1,lv:p.lv,t:p.t%1})):[];
   const storage=Array.isArray(raw.storage)?raw.storage.filter(c=>c&&Number.isInteger(c.lv)&&c.lv>=1).map(c=>({lv:c.lv})):[];
   const showcase=Array.isArray(raw.showcase)?raw.showcase.filter(c=>c&&Number.isInteger(c.lv)&&c.lv>=14).slice(0,3).map(c=>({lv:c.lv})):[];
   const curMax=Math.max(1,...board.filter(Boolean).map(c=>c.lv),...storage.map(c=>c.lv),...showcase.map(c=>c.lv));
   const seen=Array.isArray(raw.seen)&&raw.seen.length?[...raw.seen]:[1];
   board.concat(storage,showcase).forEach(c=>{if(c&&!seen.includes(c.lv))seen.push(c.lv)});
   s={...def,...raw,board,belt,storage,showcase,autoOn:raw.autoOn!==false,roundMaxLv:Math.max(raw.roundMaxLv||1,curMax),seen,up:{...def.up,...(raw.up||{})}};
  }
 }catch{}

 function save(){
  s.lastSeen=Date.now();
  s.belt=beltPlates.map(p=>({id:p.id,lv:p.lv,t:p.t}));
  try{localStorage.setItem(key,JSON.stringify(s));saved=true}catch{saved=false}
 }

 const seatCount=()=>Math.min(6,2+s.up.seats);
 const beltCapacity=()=>6+s.up.belt*2;
 const beltSpeed=()=>0.12+s.up.belt*0.025;
 const maxEnergy=()=>30+s.up.mat*3;
 const maxSpawnLv=()=>Math.min(10,1+Math.floor(s.up.mat/3));
 const storageCap=()=>4+(s.up.store||0)*2;
 const seatBonus=()=>1+(seatCount()-2)*0.25;
 const showcaseBonus=()=>1+(s.showcase?.length||0)*0.3;
 const multAll=()=>(1+s.awaken)*(1+s.up.price*0.35)*seatBonus()*showcaseBonus();
 const needXp=lv=>40+lv*25;
 const feverOn=()=>Date.now()<s.feverUntil;
 const dishPrice=lv=>Math.round((25+Math.pow(2.08,lv)*6.5)*multAll());
 const idlePps=()=>{
  const boardPps=s.board.concat(s.storage||[]).reduce((sum,c)=>sum+(c?Math.pow(1.85,Math.max(0,c.lv-1))*0.6:0),0);
  const seatPps=seatCount()*(2.5+Math.max(1,s.roundMaxLv||1)*1.4);
  return (boardPps+seatPps)*multAll()*(feverOn()?2:1);
 };

 // Live Conveyor Belt & Seated Customers State
 // Belt loop normalized t in [0, 1)
 let beltPlates=Array.isArray(s.belt)?s.belt:[]; // {id, lv, t}
 let seats=[];      // {wantLv, type, plates, tip, cooldown, moodTimer}
 let floats=[];     // {x, y, text, life, col}
 let nextPlateId=Math.max(1,...beltPlates.map(p=>(p.id||0)+1));
 let modal=null,bookLv=null,sel=null,toastText='',raf=0,lastFrame=0,secAccum=0,autoAccum=0,regenAccum=0,rerollAt=0,audioCtx=null,isDragging=false;

 function makeSeat(idx){
  const curMax=Math.max(1,...s.board.filter(Boolean).map(c=>c.lv));
  const top=Math.max(2,s.roundMaxLv||1,curMax);
  const base=maxSpawnLv();
  const minLv=Math.max(base,top-Math.max(3,seatCount()));
  const used=new Set(seats.filter((_,si)=>si!==idx).map(st=>st.wantLv));
  const orphan=beltPlates.find(p=>!used.has(p.lv));
  let wantLv=orphan?orphan.lv:minLv;
  if(!orphan){
   const hasLow=[...used].some(lv=>lv<base);
   if(base>1&&!hasLow&&Math.random()<0.12){
    const lowMin=Math.max(1,base-2);
    wantLv=lowMin+Math.floor(Math.random()*(base-lowMin));
   }else{
    const pool=[];
    for(let lv=minLv;lv<=top;lv++)if(!used.has(lv))pool.push(lv);
    wantLv=pool.length?pool[Math.floor(Math.random()*pool.length)]:minLv+Math.floor(Math.random()*Math.max(1,top-minLv+1));
   }
  }
  const type=GUEST_TYPES[(idx+Math.floor(Math.random()*GUEST_TYPES.length))%GUEST_TYPES.length];
  return {wantLv,type,plates:0,tip:0,cooldown:0.4+Math.random()*0.8,moodTimer:0};
 }

 function syncSeats(){
  const n=seatCount();
  while(seats.length<n)seats.push(makeSeat(seats.length));
  if(seats.length>n)seats.length=n;
 }
 syncSeats();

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
  const g=Math.floor(idlePps()*cap*0.6);
  if(g>0){s.gold+=g;toastText=`부재중 회전초밥 매출 +${g.toLocaleString()}엔!`}
  s.energy=Math.min(maxEnergy(),s.energy+Math.floor(cap/3));
  s.lastSeen=now;save();
 }

 function addXp(amt){
  s.xp+=amt;
  while(s.xp>=needXp(s.lv)){
   s.xp-=needXp(s.lv);s.lv++;s.pearls+=2;
   toastText=`가게 Lv.${s.lv} 승급! 진주 +2`;tone(880,.16,.05);
  }
 }

 // Seat positions around U-shaped oval belt (top + left + right)
 // Normalized t on belt [0..1): top-left(0) -> top-right(0.5) -> bottom-right(0.75) -> bottom-left(1.0)
 function beltPoint(t,w,h){
  const padX=48,rx=Math.max(70,w/2-padX),ry=Math.max(28,h*0.24);
  const cx=w/2,cy=h*0.62;
  const ang=t*Math.PI*2-Math.PI;
  return {x:cx+Math.cos(ang)*rx,y:cy+Math.sin(ang)*ry};
 }

 function seatAnchor(idx,total,w,h){
  const span=total<=2?[0.18,0.34]:total===3?[0.12,0.25,0.38]:total===4?[0.09,0.2,0.31,0.42]:total===5?[0.07,0.16,0.25,0.34,0.43]:[0.05,0.13,0.21,0.29,0.37,0.45];
  const bt=span[idx]||0.25;
  const p=beltPoint(bt,w,h);
  const ang=bt*Math.PI*2-Math.PI;
  const sx=Math.max(32,Math.min(w-32,p.x+Math.cos(ang)*28));
  const sy=Math.max(44,p.y+Math.sin(ang)*26);
  return {bt,sx,sy,px:p.x,py:p.y};
 }

 function sendToBelt(slotIdx){
  const item=s.board[slotIdx];if(!item)return false;
  if(beltPlates.length>=beltCapacity()){
   toastText='회전 레일이 꽉 찼어요! 손님이 먹을 때까지 기다리거나 레일을 확장하세요.';render();return false;
  }
  s.board[slotIdx]=null;
  beltPlates.push({id:nextPlateId++,lv:item.lv,t:0.02});
  tone(580,.08,.04);hub.buzz?.(10);sel=null;save();
  updateBoardSlotDom(slotIdx);
  updateHudDom();
  return true;
 }

 function tryMergeOrMove(from,to){
  if(from===to)return false;
  const a=s.board[from],b=s.board[to];
  if(!a)return false;
  if(!b){s.board[to]=a;s.board[from]=null;tone(360,.05,.025);save();return true}
  if(b.lv===a.lv){
   const crit=Math.random()<Math.min(0.4,s.up.luck*0.055);
   const nextLv=a.lv+(crit?2:1);
   s.board[to]={lv:nextLv};s.board[from]=null;
   s.totalMerges++;s.roundMaxLv=Math.max(s.roundMaxLv||1,nextLv);
   if(!feverOn()){
    s.feverMeter=Math.min(100,s.feverMeter+14);
    if(s.feverMeter>=100){
     s.feverMeter=0;s.feverUntil=Date.now()+12000;
     toastText='✦ 오마카세 러시! 재료 무료 + 손님 식사 2배!';tone(988,.2,.06);
    }
   }
   const pearlReward=nextLv>=21?3:nextLv>14?2:1;
   if(!s.seen.includes(nextLv)){
    s.seen.push(nextLv);s.pearls+=pearlReward;
    toastText=`NEW! 「${sushiName(nextLv)}」 (Lv.${nextLv}) 개발! 진주 +${pearlReward}`;tone(nextLv>=21?988:784,.16,.05);
   }else if(crit){
    toastText=`신의 손놀림! Lv.${nextLv} 대성공!`;tone(740,.14,.05);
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
  if(!empty.length){if(!free){toastText='도마가 꽉 찼어요! 합치거나 초밥을 레일에 올리세요.';refreshBoardDom()}return false}
  if(!free&&!feverOn()){
   if(s.energy<=0){toastText='밥통 충전 중이에요. 진주(🦪)로 즉시 채우거나 기다려 보세요!';refreshBoardDom();return false}
   s.energy--;
  }
  const slot=empty[Math.floor(Math.random()*empty.length)];
  const bonus=Math.min(0.35,(s.up.mat%3)*0.1+s.up.mat*0.015);
  const lv=Math.random()<bonus?Math.min(11,maxSpawnLv()+1):maxSpawnLv();
  s.board[slot]={lv};s.roundMaxLv=Math.max(s.roundMaxLv||1,lv);
  if(!s.seen.includes(lv))s.seen.push(lv);
  if(!free){tone(520,.06,.035);hub.buzz?.(8);save();refreshBoardDom();return true}
  save();
  if(!modal)updateBoardSlotDom(slot);
  return true;
 }

 function updateBoardSlotDom(slot){
  const cell=view.querySelector(`.su-board .su-cell[data-i="${slot}"]`);
  if(!cell)return;
  const c=s.board[slot],selItem=sel!=null?s.board[sel]:null;
  const match=c&&selItem&&c.lv===selItem.lv&&sel!==slot;
  cell.className=`su-cell ${c?'has '+tierCls(c.lv):''} ${sel===slot?'sel':''} ${match?'match':''}`;
  cell.setAttribute('aria-label',c?`${sushiName(c.lv)} 레벨 ${c.lv}`:'빈 도마');
  cell.innerHTML=c?`${sushiSvg(c.lv)}<sup>${c.lv}</sup>`:'';
 }

 function updateHudDom(){
  const hg=view.querySelector('.su-hud b');if(hg)hg.textContent=Math.floor(s.gold).toLocaleString()+'엔';
  const beltInfo=view.querySelector('.su-beltInfo');
  if(beltInfo)beltInfo.textContent=`+${idlePps().toFixed(1)}/초 · 레일 ${beltPlates.length}/${beltCapacity()} · ${seatCount()}석`;
  const fev=feverOn();
  const genBtn=view.querySelector('.su-gen');
  if(genBtn){
   genBtn.classList.toggle('fever',fev);
   const gb=genBtn.querySelector('b');
   if(gb)gb.textContent=fev?'✦ 오마카세 피버!':'🍣 초밥 만들기';
   const gs=genBtn.querySelector('span');
   if(gs)gs.textContent=fev?`재료 무제한 (${Math.ceil((s.feverUntil-Date.now())/1000)}s)`:sel!=null?`🍚 ${s.energy}/${maxEnergy()}`:`도마에 새 초밥 만들기 · 🍚 ${s.energy}/${maxEnergy()}`;
  }
  const fevBar=view.querySelector('.su-fever');
  if(fevBar){
   const fi=fevBar.querySelector('i'),fs=fevBar.querySelector('span');
   if(fi)fi.style.width=(fev?100:s.feverMeter)+'%';
   if(fs)fs.textContent=fev?'오마카세 피버! 식사 2배속 · 매출 2배':'피버 게이지 '+s.feverMeter+'% (도마 합체로 충전)';
  }
 }

 function genRowHtml(fev,selItem){
  const sameCnt=selItem?s.board.filter(c=>c&&c.lv===selItem.lv).length:0,pairs=Math.floor(sameCnt/2);
  const sub=fev?`재료 무제한 (${Math.ceil((s.feverUntil-Date.now())/1000)}s)`:selItem?`🍚 ${s.energy}/${maxEnergy()}`:`도마에 새 초밥 만들기 · 🍚 ${s.energy}/${maxEnergy()}`;
  return `<button type="button" class="su-gen ${fev?'fever':''}" data-spawn>
   <div class="su-genTxt"><b>${fev?'✦ 오마카세 피버!':'🍣 초밥 만들기'}</b><span>${sub}</span></div>
  </button>
  ${selItem?`${pairs>=1?`<button type="button" class="su-mergeAllBtn" data-mergeall>⚡ 전부 합치기<small>${pairs}쌍 → Lv.${selItem.lv+1}</small></button>`:''}${selItem.lv>=2?`<button type="button" class="su-splitBtn" data-split>✂ 쪼개기<small>Lv.${selItem.lv-1}×2</small></button>`:''}<button type="button" class="su-discardBtn" data-discard>🗑 제거<small>비우기</small></button>`:`<button type="button" class="su-refill" data-refill>🍚 밥통<small>🦪 2</small></button>`}`;
 }

 function refreshBoardDom(){
  if(screen!=='sushi'||modal||!view.querySelector('.su-board')){render();return}
  for(let idx=0;idx<20;idx++)updateBoardSlotDom(idx);
  updateHudDom();
  const maxBook=Math.max(20,...s.seen);
  const hudBoxes=view.querySelectorAll('.su-hud>div');
  if(hudBoxes[1]){
   const pb=hudBoxes[1].querySelector('b'),pe=hudBoxes[1].querySelector('em');
   if(pb)pb.textContent=`🦪 ${s.pearls}`;
   if(pe)pe.textContent=`도감 ${s.seen.length}/${maxBook} · 서빙 ${s.totalServed}`;
  }
  const toast=view.querySelector('.su-toast');
  if(toast){toast.className=`su-toast ${toastText?'on':''}`;toast.textContent=toastText||''}
  const fev=feverOn(),selItem=sel!=null?s.board[sel]:null;
  const genRow=view.querySelector('.su-genRow');
  if(genRow)genRow.innerHTML=genRowHtml(fev,selItem);
  const fevBar=view.querySelector('.su-fever');
  if(fevBar){
   const fi=fevBar.querySelector('i'),fs=fevBar.querySelector('span');
   if(fi)fi.style.width=(fev?100:s.feverMeter)+'%';
   if(fs)fs.textContent=fev?'오마카세 피버! 식사 2배속 · 매출 2배':'피버 게이지 '+s.feverMeter+'% (도마 합체로 충전)';
  }
  const bookBtn=view.querySelector('[data-modal="book"]');
  if(bookBtn)bookBtn.textContent=`초밥 도감 (${s.seen.length}/${maxBook})`;
  const storeBtn=view.querySelector('[data-storebtn]');
  if(storeBtn)storeBtn.textContent=`${selItem?'🧊 보관':'🧊 숙성고'} (${s.storage.length}/${storageCap()})`;
  const autoBtn=view.querySelector('[data-toggleauto]');
  if(autoBtn){
   const on=s.autoOn!==false;
   autoBtn.classList.toggle('on',on);
   autoBtn.textContent=on?'🤖 자동 ON':'⏸ 자동 OFF';
  }
 }

 function collectTips(){
  let total=0;
  seats.forEach(st=>{if(st.tip>0){total+=st.tip;st.tip=0}});
  if(total>0){
   s.gold+=total;toastText=`테이블 팁 정산! +${total.toLocaleString()}엔`;
   view.querySelector('.su-tipBtn')?.remove();
   tone(780,.12,.05);save();updateHudDom();
  }
 }

 function rerollOrders(){
  const now=Date.now(),rem=Math.ceil((5000-(now-rerollAt))/1000);
  if(rerollAt&&now-rerollAt<5000){
   toastText=`🔄 ${rem}초 후에 손님 주문을 다시 바꿀 수 있어요.`;refreshBoardDom();return;
  }
  rerollAt=now;
  const have=[...new Set([...s.board.filter(Boolean).map(c=>c.lv),...beltPlates.map(p=>p.lv)])];
  const used=new Set();
  seats.forEach((st,idx)=>{
   const cand=have.filter(lv=>!used.has(lv));
   let nextLv=cand.length?cand[Math.floor(Math.random()*cand.length)]:0;
   if(!nextLv&&have.length)nextLv=have[Math.floor(Math.random()*have.length)];
   if(!nextLv)nextLv=makeSeat(idx).wantLv;
   st.wantLv=nextLv;used.add(nextLv);
  });
  toastText='🔄 손님 주문을 현재 초밥에 맞춰 바꿨어요!';
  tone(640,.1,.04);hub.buzz?.(10);refreshBoardDom();
 }

 function mergeAllSame(){
  if(sel==null)return;
  const item=s.board[sel];if(!item)return;
  const targetLv=item.lv;
  const idxs=s.board.map((c,i)=>c&&c.lv===targetLv?i:-1).filter(i=>i>=0);
  const pairs=Math.floor(idxs.length/2);
  if(pairs<1)return;
  toastText='';
  for(let k=0;k<pairs*2;k+=2){
   tryMergeOrMove(idxs[k+1],idxs[k]);
  }
  if(!toastText)toastText=`⚡ Lv.${targetLv} 초밥 ${pairs}쌍을 한 단계 합쳤어요!`;
  sel=null;save();refreshBoardDom();
 }

 function storeSelected(){
  if(sel==null)return;
  const item=s.board[sel];if(!item)return;
  if(s.storage.length>=storageCap()){
   toastText=`🧊 숙성고가 가득 찼어요! (${s.storage.length}/${storageCap()})`;
   if(modal)render();else refreshBoardDom();
   return;
  }
  s.storage.push({lv:item.lv});s.board[sel]=null;sel=null;
  toastText=`🧊 ${sushiName(item.lv)} (Lv.${item.lv})를 숙성고에 보관했어요!`;
  tone(540,.08,.035);hub.buzz?.(8);save();
  if(modal)render();else refreshBoardDom();
 }

 function withdrawStored(idx){
  const item=s.storage[idx];if(!item)return;
  const empty=s.board.findIndex(c=>!c);
  if(empty<0){toastText='도마가 꽉 찼어요! 빈 칸을 만든 후 꺼내세요.';render();return}
  s.storage.splice(idx,1);s.board[empty]={lv:item.lv};
  toastText=`🍣 ${sushiName(item.lv)} (Lv.${item.lv})를 도마로 꺼냈어요!`;
  tone(600,.08,.035);save();render();
 }

 function addToShowcase(k='b',idx=sel){
  if(idx==null)return;
  const item=k==='s'?s.storage[idx]:s.board[idx];if(!item||item.lv<14)return;
  if(s.showcase.length>=3){toastText='🌟 오마카세 쇼케이스(최대 3개)가 가득 찼어요!';render();return}
  s.showcase.push({lv:item.lv});
  if(k==='s')s.storage.splice(idx,1);else{s.board[idx]=null;if(sel===idx)sel=null}
  toastText=`🌟 ${sushiName(item.lv)} 전시! 모든 매출 +30% 영구 증가!`;
  tone(880,.14,.05);hub.buzz?.(14);save();render();
 }

 function removeFromShowcase(idx){
  const item=s.showcase[idx];if(!item)return;
  const empty=s.board.findIndex(c=>!c);
  if(empty<0){toastText='도마가 꽉 찼어요! 빈 칸을 만든 후 회수하세요.';render();return}
  s.showcase.splice(idx,1);s.board[empty]={lv:item.lv};
  toastText=`🌟 ${sushiName(item.lv)}를 도마로 회수했어요.`;
  tone(480,.08,.035);save();render();
 }

 const promoCost=lv=>lv<=8?Math.max(3,lv*2):lv<=13?16+(lv-8)*8:Math.round(56*Math.pow(1.42,lv-13));

 function promoteSelected(idx=sel){
  if(idx==null)return;
  const item=s.board[idx];if(!item)return;
  const cost=promoCost(item.lv);
  if(s.pearls<cost){toastText=`진주(🦪)가 ${cost.toLocaleString()}개 필요해요!`;render();return}
  s.pearls-=cost;
  const nextLv=item.lv+1;
  s.board[idx]={lv:nextLv};
  s.roundMaxLv=Math.max(s.roundMaxLv||1,nextLv);
  if(!s.seen.includes(nextLv)){s.seen.push(nextLv);s.pearls+=(nextLv>=21?3:nextLv>14?2:1)}
  toastText=`✨ 만능 와사비 승급! 「${sushiName(nextLv)}」 (Lv.${nextLv}) 달성!`;
  tone(920,.16,.05);hub.buzz?.(16);save();render();
 }

 function splitSelected(){
  if(sel==null)return;
  const item=s.board[sel];if(!item||item.lv<2)return;
  const empty=s.board.findIndex(c=>!c);
  if(empty<0){toastText='반으로 쪼개려면 도마에 빈 칸이 1개 필요해요!';refreshBoardDom();return}
  const low=item.lv-1;
  s.board[sel]={lv:low};s.board[empty]={lv:low};
  if(!s.seen.includes(low))s.seen.push(low);
  toastText=`✂ ${sushiName(item.lv)}를 Lv.${low} 2개로 쪼갰어요!`;
  tone(500,.08,.035);hub.buzz?.(10);sel=null;save();refreshBoardDom();
 }

 function discardSelected(){
  if(sel==null)return;
  const item=s.board[sel];if(!item)return;
  s.board[sel]=null;sel=null;
  toastText=`🗑 ${sushiName(item.lv)}를 도마에서 제거했어요.`;
  tone(340,.07,.03);hub.buzz?.(8);save();render();
 }

 function refillEnergy(){
  if(s.pearls<2){toastText='진주(🦪)가 2개 필요해요!';render();return}
  if(s.energy>=maxEnergy()){toastText='밥통이 이미 가득 찼어요!';render();return}
  s.pearls-=2;s.energy=maxEnergy();
  toastText='🦪 진주 2개로 밥통을 가득 채웠어요!';tone(820,.14,.05);save();render();
 }

 const awakenReq=()=>Math.min(20,12+(s.awaken||0));
 function awaken(){
  const req=awakenReq();
  if((s.roundMaxLv||1)<req){toastText=`이번 회차에서 ${req}단계 이상 초밥을 만들면 미슐랭 승급을 할 수 있어요!`;render();return}
  const b=Array(20).fill(null);b[6]={lv:2};b[7]={lv:2};
  s.awaken++;s.gold=150;s.pearls+=12;s.roundMaxLv=2;
  s.up={mat:0,seats:0,belt:0,price:0,luck:0,chef:0,hall:0,store:0};
  s.energy=maxEnergy();s.board=b;s.storage=[];s.showcase=[];beltPlates=[];seats=[];syncSeats();
  toastText=`★ 미슐랭 ${s.awaken}성 승급! 영구 매출 ×${multAll().toFixed(1)} · 진주 +12!`;
  tone(988,.22,.06);hub.buzz?.(24);modal=null;sel=null;save();render();
 }

 function resetGame(){
  s=init();beltPlates=[];seats=[];syncSeats();
  modal=null;sel=null;toastText='초밥 가게를 처음부터 새로 시작했어요!';
  tone(360,.1,.04);save();render();
 }

 const UPG=[
  ['seats','카운터 좌석 증설','좌석 +1석 · 모든 매출 +25% (최대 6석)',lv=>Math.round(800*Math.pow(3.5,lv)),4],
  ['belt','회전 레일 확장','레일 접시 용량 +2 & 속도 증가',lv=>Math.round(350*Math.pow(2.05,lv)),10],
  ['store','숙성고 확장','냉장 숙성고 +2칸 (최대 12칸)',lv=>Math.round(1200*Math.pow(3.2,lv)),4],
  ['mat','신선한 재료','도마 생성 기본 레벨 & 밥통 증가',lv=>Math.round(140*Math.pow(1.9,lv)),999],
  ['price','프리미엄 네타','모든 초밥 접시 가격 영구 +35%',lv=>Math.round(220*Math.pow(1.85,lv)),999],
  ['luck','신의 손놀림','합체 시 2단계 점프 확률 증가',lv=>Math.round(240*Math.pow(1.85,lv)),14],
  ['chef','보조 셰프 고용','도마에 자동으로 초밥 생성',lv=>Math.round(1800*Math.pow(2.15,lv)),10],
  ['hall','홀 스태프 고용','손님 팁 자동 수거 & 진주 보너스',lv=>Math.round(2400*Math.pow(2.25,lv)),8]
 ];

 function buyUpgrade(k){
  const u=UPG.find(x=>x[0]===k);if(!u)return;
  const lv=s.up[k];if(lv>=u[4])return;
  const cost=u[3](lv);
  if(s.gold<cost){toastText='매출(엔)이 부족해요!';render();return}
  s.gold-=cost;s.up[k]++;
  if(k==='seats')syncSeats();
  if(k==='mat')s.energy=maxEnergy();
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
      if(elAt?.closest('.su-stage')){
       sendToBelt(drag.i);drag=null;return;
      }
      const hit=elAt?.closest('.su-board [data-slot]');
      if(hit){sel=null;tryMergeOrMove(drag.i,+hit.dataset.i)}
      drag=null;refreshBoardDom();return;
     }
     drag=null;
     if(sel!=null){
      if(sel===i){sendToBelt(i);return}
      const ok=tryMergeOrMove(sel,i);
      sel=null;if(ok){refreshBoardDom();return}
     }
     sel=i;refreshBoardDom();
    };
    window.addEventListener('pointermove',onMove);
    window.addEventListener('pointerup',onUp);
    window.addEventListener('pointercancel',onUp);
   };
  });
 }

 function drawStage(dt){
  const cv=view.querySelector('#suCanvas');if(!cv)return;
  const ctx=cv.getContext('2d');
  const w=cv.clientWidth||380,h=cv.clientHeight||210;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);

  // Update belt & seats simulation
  const spd=beltSpeed()*(feverOn()?1.4:1);
  beltPlates.forEach(p=>{
   p.t+=spd*dt;
   if(p.t>=1){p.t-=1;p.laps=(p.laps||0)+1}
  });

  const n=seats.length;
  for(let idx=0;idx<n;idx++){
   const st=seats[idx],anc=seatAnchor(idx,n,w,h);
   if(st.cooldown>0)st.cooldown=Math.max(0,st.cooldown-dt);
   if(st.moodTimer>0)st.moodTimer=Math.max(0,st.moodTimer-dt);
   if(st.cooldown<=0&&beltPlates.length){
    let hitIdx=-1,bestDist=0.07;
    for(let pi=0;pi<beltPlates.length;pi++){
     const p=beltPlates[pi];
     let dist=Math.abs(p.t-anc.bt);
     if(dist>0.5)dist=1-dist;
     if(dist<bestDist){
      if(p.lv===st.wantLv){bestDist=dist;hitIdx=pi}
     }
    }
    if(hitIdx>=0){
     const eaten=beltPlates.splice(hitIdx,1)[0];
     const finish=st.plates+1>=3;
     const gain=Math.round(dishPrice(eaten.lv)*2.5*(finish?1.5:1)*(feverOn()?2:1));
     s.gold+=gain;s.totalServed++;addXp(10+eaten.lv*4);
     st.plates++;
     if(s.up.hall>0){s.gold+=Math.round(gain*(0.15+s.up.hall*0.05))}else{st.tip+=Math.round(gain*0.2)}
     const pearlGain=(eaten.lv>=5?(eaten.lv>=16?4:eaten.lv>=12?3:eaten.lv>=8?2:1):0)+(s.up.hall>0&&Math.random()<s.up.hall*0.08?1:0);
     if(pearlGain>0){s.pearls+=pearlGain;floats.push({x:anc.sx,y:anc.sy-24,text:`🦪+${pearlGain}`,life:1.2,col:'#a5f3fc'})}
     floats.push({x:anc.sx,y:anc.sy-10,text:`${finish?'완식! ':''}★ +`+gain.toLocaleString()+'엔',life:1.0,col:'#fde047'});
     st.cooldown=feverOn()?1.0:2.1;st.moodTimer=1.2;
     if(st.plates>=3){seats[idx]=makeSeat(idx)}
     else{st.wantLv=makeSeat(idx).wantLv}
     tone(760,.07,.025);
    }
   }
  }

  // Draw wood counter & oval conveyor belt
  const padX=48,rx=Math.max(70,w/2-padX),ry=Math.max(28,h*0.24),cx=w/2,cy=h*0.62;
  ctx.fillStyle='#2a1a14';ctx.beginPath();ctx.ellipse(cx,cy,rx+20,ry+18,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#b45309';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#1b1520';ctx.beginPath();ctx.ellipse(cx,cy,rx-15,ry-14,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#475569';ctx.lineWidth=18;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#94a3b866';ctx.lineWidth=1.5;ctx.setLineDash([6,6]);ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);

  // Center Master Sushi Chef behind hinoki counter
  ctx.fillStyle='#0f172a';ctx.beginPath();ctx.ellipse(cx,cy+10,18,10,0,Math.PI,Math.PI*2);ctx.fill();
  ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.ellipse(cx,cy+10,16.5,9,0,Math.PI,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#1e293b';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(cx-5,cy+2);ctx.lineTo(cx,cy+9);ctx.lineTo(cx+5,cy+2);ctx.stroke();
  ctx.fillStyle='#e2b488';ctx.fillRect(cx-3,cy-1,6,4);
  // Chef ears & head
  ctx.fillStyle='#f4c69c';ctx.beginPath();ctx.arc(cx-10.5,cy-6,2.3,0,Math.PI*2);ctx.arc(cx+10.5,cy-6,2.3,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fed7aa';ctx.beginPath();ctx.arc(cx,cy-7,10.5,0,Math.PI*2);ctx.fill();
  // Hair & hachimaki headband
  ctx.fillStyle='#1e293b';ctx.beginPath();ctx.arc(cx,cy-9.5,10.5,Math.PI*0.95,Math.PI*2.05);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(cx-10.5,cy-14,21,4.2,2);ctx.fill();
  ctx.fillStyle='#dc2626';ctx.beginPath();ctx.arc(cx+9.5,cy-12,2.2,0,Math.PI*2);ctx.fill();
  // Eyebrows, eyes with catchlight, nose & friendly smile
  ctx.strokeStyle='#1e293b';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(cx-5.5,cy-9);ctx.lineTo(cx-2,cy-9.4);ctx.moveTo(cx+2,cy-9.4);ctx.lineTo(cx+5.5,cy-9);ctx.stroke();
  ctx.fillStyle='#1e293b';ctx.beginPath();ctx.arc(cx-3.5,cy-6.5,1.4,0,Math.PI*2);ctx.arc(cx+3.5,cy-6.5,1.4,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx-3.9,cy-7,0.5,0,Math.PI*2);ctx.arc(cx+3.1,cy-7,0.5,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#78350f';ctx.lineWidth=1.1;ctx.beginPath();ctx.arc(cx,cy-3.5,2.8,0.15,Math.PI-0.15);ctx.stroke();
  // Hinoki cutting board in front of chef
  ctx.fillStyle='#d97706';ctx.beginPath();ctx.roundRect(cx-20,cy+9,40,6,2);ctx.fill();
  ctx.fillStyle='#fde68a';ctx.fillRect(cx-18,cy+10,36,2);
  ctx.fillStyle=beltPlates.length?'#fde047':'#fed7aa';ctx.font='700 10.5px system-ui';ctx.textAlign='center';
  ctx.fillText(beltPlates.length?`${feverOn()?'✦ 피버! ':''}회전 레일 ${beltPlates.length}/${beltCapacity()}`:'초밥을 두 번 누르거나 위로 드래그!',cx,cy+24);

  const plateCols=['#facc15','#d97706','#fb923c','#fb7185','#dc2626','#fef3c7','#be185d','#78350f','#f97316','#f59e0b','#fda4af','#7f1d1d','#eab308','#c084fc','#fbcfe8','#ef4444','#f43f5e','#ea580c','#10b981','#a855f7'];
  const drawMiniSushi=(x,y,lv,sc=1)=>{
   const col=plateCols[(lv-1)%plateCols.length];
   if(lv===9||lv===10){
    ctx.fillStyle='#0f172a';ctx.beginPath();ctx.roundRect(x-5*sc,y-3*sc,10*sc,6.5*sc,2*sc);ctx.fill();
    ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y-2*sc,4.5*sc,2.2*sc,0,0,Math.PI*2);ctx.fill();
   }else if(lv===14||lv>=20){
    ctx.fillStyle='#78350f';ctx.beginPath();ctx.ellipse(x,y+1.4*sc,6.2*sc,3*sc,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y-1.2*sc,5.4*sc,2.6*sc,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fef08a';ctx.beginPath();ctx.arc(x,y-2.5*sc,1.6*sc,0,Math.PI*2);ctx.fill();
   }else{
    ctx.fillStyle='#fff7ed';ctx.beginPath();ctx.ellipse(x,y+1.8*sc,5.5*sc,2.8*sc,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y-1.2*sc,6*sc,2.8*sc,0,0,Math.PI*2);ctx.fill();
    if(lv===1||lv===7||lv===8||lv===19){ctx.fillStyle='#0f172a';ctx.fillRect(x-1.2*sc,y-3.8*sc,2.4*sc,7.2*sc)}
    if(lv>=15){ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(x+2.6*sc,y-1.8*sc,1.1*sc,0,Math.PI*2);ctx.fill()}
   }
  };

  // Draw Seated Customers with realistic portraits, hunger state & sushi thought bubble
  const maxCd=feverOn()?1.0:2.1;
  for(let idx=0;idx<n;idx++){
   const st=seats[idx],anc=seatAnchor(idx,n,w,h),hungry=st.cooldown<=0;
   const hasMatch=s.board.some(c=>c&&c.lv===st.wantLv)||beltPlates.some(p=>p.lv===st.wantLv);
   const x=anc.sx,y=anc.sy;
   // Shoulders, shirt collar & outfit details
   ctx.fillStyle=st.type.col;ctx.beginPath();ctx.ellipse(x,y+6,13.5,8,0,Math.PI,Math.PI*2);ctx.fill();
   if(st.type.name==='회사원'){
    ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x,y+5.5);ctx.lineTo(x+4,y);ctx.fill();
    ctx.fillStyle='#dc2626';ctx.fillRect(x-1.3,y+1,2.6,5);
   }else if(st.type.name==='여행객'){
    ctx.strokeStyle='#78350f';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x-7,y);ctx.lineTo(x-5,y+6);ctx.moveTo(x+7,y);ctx.lineTo(x+5,y+6);ctx.stroke();
   }else if(st.type.name==='해달선장'){
    ctx.fillStyle='#fde047';ctx.fillRect(x-11,y+1,4,2);ctx.fillRect(x+7,y+1,4,2);
   }
   // Neck & ears
   ctx.fillStyle='#e5b887';ctx.fillRect(x-2.5,y-1,5,3);
   ctx.fillStyle='#f7cfa0';ctx.beginPath();ctx.arc(x-9.5,y-4,2,0,Math.PI*2);ctx.arc(x+9.5,y-4,2,0,Math.PI*2);ctx.fill();
   // Head
   ctx.fillStyle='#fed7aa';ctx.beginPath();ctx.arc(x,y-4.5,9,0,Math.PI*2);ctx.fill();
   // Hair / Hat / Ears per character
   if(st.type.name==='고양이'){
    ctx.fillStyle='#1e293b';ctx.beginPath();ctx.arc(x,y-7,9,Math.PI*0.95,Math.PI*2.05);ctx.fill();
    ctx.fillStyle='#fbbf24';
    ctx.beginPath();ctx.moveTo(x-8,y-8);ctx.lineTo(x-5,y-16);ctx.lineTo(x-1,y-11);ctx.fill();
    ctx.beginPath();ctx.moveTo(x+8,y-8);ctx.lineTo(x+5,y-16);ctx.lineTo(x+1,y-11);ctx.fill();
    ctx.fillStyle='#f472b6';
    ctx.beginPath();ctx.moveTo(x-6.5,y-9.5);ctx.lineTo(x-5,y-14);ctx.lineTo(x-2.5,y-10.5);ctx.fill();
    ctx.beginPath();ctx.moveTo(x+6.5,y-9.5);ctx.lineTo(x+5,y-14);ctx.lineTo(x+2.5,y-10.5);ctx.fill();
   }else if(st.type.name==='VIP'){
    ctx.fillStyle='#451a03';ctx.beginPath();ctx.arc(x,y-7,9,Math.PI*0.95,Math.PI*2.05);ctx.fill();
    ctx.fillStyle='#fde047';ctx.strokeStyle='#b45309';ctx.lineWidth=.8;
    ctx.beginPath();ctx.moveTo(x-6.5,y-11.5);ctx.lineTo(x-6.5,y-17);ctx.lineTo(x-2.5,y-13.5);ctx.lineTo(x,y-18.5);ctx.lineTo(x+2.5,y-13.5);ctx.lineTo(x+6.5,y-17);ctx.lineTo(x+6.5,y-11.5);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#ef4444';ctx.beginPath();ctx.arc(x,y-14.5,1.2,0,Math.PI*2);ctx.fill();
   }else if(st.type.name==='해달선장'){
    ctx.fillStyle='#78350f';ctx.beginPath();ctx.arc(x,y-7,9,Math.PI*0.95,Math.PI*2.05);ctx.fill();
    ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.roundRect(x-9,y-15.5,18,5.5,2.5);ctx.fill();
    ctx.fillStyle='#0f172a';ctx.fillRect(x-9,y-11,18,2);
    ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(x,y-13,1.5,0,Math.PI*2);ctx.fill();
   }else if(st.type.name==='여행객'){
    ctx.fillStyle='#15803d';ctx.beginPath();ctx.arc(x,y-8,9,Math.PI,Math.PI*2);ctx.fill();
    ctx.fillStyle='#22c55e';ctx.beginPath();ctx.ellipse(x,y-8.5,11,2.5,0,0,Math.PI*2);ctx.fill();
   }else{
    ctx.fillStyle=st.type.hair;ctx.beginPath();ctx.arc(x,y-7.2,9,Math.PI*0.92,Math.PI*2.08);ctx.fill();
    if(st.type.name==='미식가'){
     ctx.fillStyle='#581c87';ctx.beginPath();ctx.ellipse(x-1,y-12.5,9.5,4,-.15,0,Math.PI*2);ctx.fill();
     ctx.strokeStyle='#fbbf24';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x-3.5,y-4.5,2.5,0,Math.PI*2);ctx.arc(x+3.5,y-4.5,2.5,0,Math.PI*2);ctx.stroke();
    }
   }
   // Eyes & expression: happy closed eyes when eating/full, bright catchlight eyes when hungry
   if(!hungry){
    ctx.strokeStyle='#1e293b';ctx.lineWidth=1.4;
    ctx.beginPath();ctx.arc(x-3,y-4,2,Math.PI,0);ctx.stroke();
    ctx.beginPath();ctx.arc(x+3,y-4,2,Math.PI,0);ctx.stroke();
    ctx.fillStyle='#fb718566';ctx.beginPath();ctx.arc(x-5.5,y-2,1.8,0,Math.PI*2);ctx.arc(x+5.5,y-2,1.8,0,Math.PI*2);ctx.fill();
   }else{
    ctx.fillStyle='#1e293b';ctx.beginPath();ctx.arc(x-3,y-4.5,1.3,0,Math.PI*2);ctx.arc(x+3,y-4.5,1.3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-3.4,y-4.9,.45,0,Math.PI*2);ctx.arc(x+2.6,y-4.9,.45,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#be123c';ctx.beginPath();ctx.arc(x,y-1,1.6,0,Math.PI);ctx.fill();
   }
   // Plate progress dots (0..3)
   for(let d=0;d<3;d++){
    ctx.fillStyle=d<st.plates?'#fde047':'#475569';
    ctx.beginPath();ctx.arc(x-5+d*5,y+8.5,1.5,0,Math.PI*2);ctx.fill();
   }
   // Craving / Mood Speech Bubble
   const bx=anc.sx-24,by=anc.sy-38,bw=48,bh=20;
   ctx.fillStyle=!hungry?'#fde047':hasMatch?'#1e293b':'#18121eee';
   ctx.strokeStyle=!hungry?'#fff':hasMatch?'#4ade80':'#f59e0b99';
   ctx.lineWidth=hasMatch&&hungry?1.6:1;
   ctx.beginPath();ctx.roundRect(bx,by,bw,bh,7);ctx.fill();ctx.stroke();
   if(!hungry){
    ctx.fillStyle='#2b160c';ctx.font='800 9.5px system-ui';ctx.textAlign='center';
    ctx.fillText('냠냠!',anc.sx,by+12.5);
    const pct=Math.max(0,Math.min(1,st.cooldown/maxCd));
    ctx.fillStyle='#92400e44';ctx.fillRect(bx+6,by+bh-4,bw-12,2.2);
    ctx.fillStyle='#b45309';ctx.fillRect(bx+6,by+bh-4,(bw-12)*pct,2.2);
   }else{
    drawMiniSushi(bx+14,by+10.5,st.wantLv,1.12);
    ctx.fillStyle=hasMatch?'#4ade80':'#fde047';
    ctx.font='800 9.5px system-ui';ctx.textAlign='left';
    ctx.fillText('Lv.'+st.wantLv,bx+25,by+13.5);
   }
   if(st.tip>0){
    ctx.fillStyle='#4ade80';ctx.font='800 10px system-ui';ctx.textAlign='center';
    ctx.fillText('💰',anc.sx+15,anc.sy+2);
   }
  }

  // Draw Moving Plates with mini sushi on Belt
  beltPlates.forEach(p=>{
   const pt=beltPoint(p.t,w,h),col=plateCols[(p.lv-1)%plateCols.length];
   ctx.fillStyle='#1e2430';ctx.beginPath();ctx.arc(pt.x,pt.y,15,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=col;ctx.lineWidth=2.2;ctx.stroke();
   drawMiniSushi(pt.x,pt.y-1.5,p.lv,1.34);
   ctx.fillStyle='#fff';ctx.font='800 8.5px system-ui';ctx.textAlign='center';
   ctx.fillText(String(p.lv),pt.x,pt.y+12);
  });

  // Floating rewards
  for(let fi=floats.length-1;fi>=0;fi--){
   const f=floats[fi];f.y-=22*dt;f.life-=dt;
   if(f.life<=0){floats.splice(fi,1);continue}
   ctx.globalAlpha=Math.min(1,f.life);
   ctx.fillStyle=f.col;ctx.font='800 11.5px system-ui';ctx.textAlign='center';
   ctx.fillText(f.text,f.x,f.y);
   ctx.globalAlpha=1;
  }
 }

 function tierCls(lv){return lv>=21?'t6':lv>=14?'t5':lv>=11?'t4':lv>=8?'t3':lv>=5?'t2':'t1'}

 function modalHtml(){
  if(!modal)return '';
  if(modal==='up')return `<div class="su-overlay" data-backdrop><div class="su-modal" role="dialog" aria-modal="true" aria-label="매장 업그레이드"><div class="su-mhead"><b>🍣 매장·주방 업그레이드</b><button type="button" data-close>닫기</button></div>
   <div class="su-mwallet"><span>보유 매출 <b class="su-mgold">${Math.floor(s.gold).toLocaleString()}엔</b></span><span>진주 <b>🦪 ${s.pearls}</b></span></div>
   ${UPG.map(([k,name,sub,costFn,cap])=>{
    const lv=s.up[k],cost=costFn(lv),done=lv>=cap;
    const info=k==='mat'?`${sub} (현재 Lv.${maxSpawnLv()}${lv>0?`~${Math.min(11,maxSpawnLv()+1)}`:''})`:k==='hall'?`팁 자동 수거 +${15+lv*5}% · 추가 진주 ${lv*8}%`:sub;
    return `<div class="su-uprow"><div><b>${name} <small>Lv.${lv}${cap<99?'/'+cap:' · ∞'}</small></b><span>${info}</span></div><button type="button" data-buy="${k}" ${done||s.gold<cost?'disabled':''}>${done?'최대':cost.toLocaleString()+'엔'}</button></div>`;
   }).join('')}
   <div class="su-awaken"><div><b>★ 미슐랭 승급 (현재 ${s.awaken}성)</b><span>승급 보너스: <b>매출 ×${(1+s.awaken).toFixed(1)}</b>${s.awaken?` (+${s.awaken*100}%)`:''}<br>다음 승급 시: +100% 영구 배율 · 진주 +12 · 조건 Lv.${awakenReq()}</span></div><button type="button" data-awaken ${(s.roundMaxLv||1)>=awakenReq()?'':'disabled'}>${(s.roundMaxLv||1)>=awakenReq()?'승급하기':'Lv.'+(s.roundMaxLv||1)+'/'+awakenReq()}</button></div></div></div>`;
  if(modal==='book'){
   const maxBook=Math.max(20,...s.seen);
   const list=Array.from({length:maxBook},(_,idx)=>idx+1);
   const curLv=(bookLv&&s.seen.includes(bookLv))?bookLv:null;
   let detailHtml='';
   if(curLv){
    const m=multAll(),perSec=Math.pow(1.85,Math.max(0,curLv-1))*0.6*m;
    const bCnt=s.board.filter(c=>c&&c.lv===curLv).length;
    const sCnt=(s.storage||[]).filter(c=>c&&c.lv===curLv).length;
    const vCnt=(s.showcase||[]).filter(c=>c&&c.lv===curLv).length;
    const rCnt=beltPlates.filter(p=>p.lv===curLv).length;
    const curSec=perSec*(bCnt+sCnt);
    const serveG=Math.round(dishPrice(curLv)*2.5),finG=Math.round(serveG*1.5);
    const fmtS=v=>v>=100?Math.round(v).toLocaleString():v.toFixed(1);
    detailHtml=`<div class="su-bookPop" data-closebook><div class="su-bookPopCard" role="dialog" aria-modal="true">
     <div class="su-bookPopHead"><div class="su-bookDetailIco">${sushiSvg(curLv)}</div><div><b>${sushiName(curLv)}</b><small>Lv.${curLv} · ${curLv>=21?'신화 초밥':curLv>=14?'오마카세':'일반 초밥'}</small></div></div>
     <div class="su-bookPopStats">
      <div>개당 도마 수익: <b>+${fmtS(perSec)}엔/초</b></div>
      <div>현재 보유: <b>${bCnt+sCnt+vCnt+rCnt}개</b>${bCnt+sCnt>0?` (현재 합계 <b>+${fmtS(curSec)}엔/초</b>)`:''}${vCnt>0?` · 쇼케이스 ${vCnt}개(+${vCnt*30}%)`:''}</div>
      <div>서빙 보상: <b>${serveG.toLocaleString()}엔</b> · 완식: <b>${finG.toLocaleString()}엔</b></div>
     </div>
     <button type="button" class="su-bookPopClose" data-closebook>확인</button>
    </div></div>`;
   }
   return `<div class="su-overlay" data-backdrop><div class="su-modal" role="dialog" aria-modal="true" aria-label="초밥 도감"><div class="su-mhead"><b>📖 초밥 도감 (${s.seen.length}/${maxBook})</b><button type="button" data-close>닫기</button></div>
   <p style="margin:0 0 10px;font-size:12px;color:#fed7aa">개발한 초밥을 누르면 수익 정보를 볼 수 있어요. (두 번 누르거나 레일로 드래그해 서빙)</p>
   <div class="su-book">${list.map(lv=>{
    const has=s.seen.includes(lv);
    return has?`<button type="button" class="su-bitem on ${tierCls(lv)} ${curLv===lv?'sel':''}" data-booklv="${lv}">${sushiSvg(lv)}<small>Lv.${lv}</small><b>${sushiName(lv)}</b></button>`
     :`<div class="su-bitem"><span>?</span><small>Lv.${lv}</small><b>미개발</b></div>`;
   }).join('')}</div></div>${detailHtml}</div>`;
  }
  if(modal==='store'){
   const cap=storageCap();
   const boardHigh=[
    ...s.board.map((c,i)=>c&&c.lv>=14?{k:'b',i,lv:c.lv}:null),
    ...s.storage.map((c,i)=>c&&c.lv>=14?{k:'s',i,lv:c.lv}:null)
   ].filter(Boolean).sort((a,b)=>b.lv-a.lv);
   const boardSorted=s.board.map((c,i)=>c?{i,lv:c.lv}:null).filter(Boolean).sort((a,b)=>b.lv-a.lv).slice(0,6);
   return `<div class="su-overlay" data-backdrop><div class="su-modal" role="dialog" aria-modal="true" aria-label="냉장 숙성고 · 쇼케이스"><div class="su-mhead"><b>🧊 숙성고 · 오마카세 쇼케이스</b><button type="button" data-close>닫기</button></div>
    <div class="su-mwallet"><span>숙성고 <b>${s.storage.length}/${cap}</b> · 쇼케이스 <b>${s.showcase.length}/3</b></span><span>진주 <b>🦪 ${s.pearls}</b></span></div>
    <div class="su-secTag">🌟 오마카세 쇼케이스 (Lv.14+ 전용 · 1개당 매출 +30%)</div>
    <div class="su-book" style="margin-bottom:8px">${[0,1,2].map(i=>{const it=s.showcase[i];return it?`<button type="button" class="su-bitem on ${tierCls(it.lv)}" data-showrm="${i}">${sushiSvg(it.lv)}<small>Lv.${it.lv} (회수)</small><b>${sushiName(it.lv)}</b></button>`:`<div class="su-bitem"><span>★</span><small>빈 슬롯</small><b>+30% 매출</b></div>`}).join('')}</div>
    ${s.showcase.length<3&&boardHigh.length?`<div class="su-quickRow">${boardHigh.slice(0,6).map(x=>`<button type="button" class="su-chipBtn" data-showadd="${x.k}:${x.i}">Lv.${x.lv}${x.k==='s'?'(숙성)':''} 전시</button>`).join('')}</div>`:''}
    <div class="su-secTag">🧊 냉장 숙성고 (${s.storage.length}/${cap} · 보관 중에도 초당 매출 유지)</div>
    <div class="su-book" style="margin-bottom:8px">${Array.from({length:cap},(_,i)=>{const it=s.storage[i];return it?`<button type="button" class="su-bitem on ${tierCls(it.lv)}" data-withdraw="${i}">${sushiSvg(it.lv)}<small>Lv.${it.lv} (꺼내기)</small><b>${sushiName(it.lv)}</b></button>`:`<div class="su-bitem"><span>🧊</span><small>빈 칸</small><b>보관 가능</b></div>`}).join('')}</div>
    <div class="su-secTag">✨ 만능 와사비 승급 (진주로 도마 위 초밥 +1단계)</div>
    ${boardSorted.length?boardSorted.map(x=>{const cost=promoCost(x.lv);return `<div class="su-uprow"><div><b>${sushiName(x.lv)} <small>Lv.${x.lv} → Lv.${x.lv+1}</small></b><span>짝이 안 맞는 고레벨 즉시 승급</span></div><button type="button" data-wasabi="${x.i}" ${s.pearls<cost?'disabled':''}>🦪 ${cost.toLocaleString()}</button></div>`}).join(''):'<p style="font-size:12px;color:#fed7aa;margin:6px 0">도마에 승급할 초밥이 없어요.</p>'}
   </div></div>`;
  }
  if(modal==='reset')return `<div class="su-overlay" data-backdrop><div class="su-modal" role="dialog" aria-modal="true" aria-label="초기화"><div class="su-mhead"><b>⚠ 처음부터 다시 시작</b><button type="button" data-close>닫기</button></div>
   <p style="margin:0 0 10px;font-size:13px;color:#ffedd5">매출, 진주, 좌석, 업그레이드, 도감, 미슐랭 등급이 모두 초기화되고 <b>Lv.1</b>부터 새로 시작합니다.</p>
   <div class="su-resetActs"><button type="button" class="su-danger" data-reset>네, 처음부터 초기화할게요</button><button type="button" data-close>취소</button></div></div></div>`;
  return '';
 }

 function render(){
  if(screen!=='sushi')return;
  const fev=feverOn(),selItem=sel!=null?s.board[sel]:null;
  const tipSum=seats.reduce((a,st)=>a+st.tip,0);
  const maxBook=Math.max(20,...s.seen);
  const body=`<div id="sushi">
   <nav><button type="button" data-back>‹ 한판</button><strong>🍣 스시 마스터</strong><span class="su-rank">${s.awaken?`★${s.awaken}성 · `:''}Lv.${s.lv}</span></nav>
   ${saved?'':'<p style="color:#fda4af;font-size:12px">저장 공간 부족으로 진행이 남지 않을 수 있어요.</p>'}
   <div class="su-hud">
    <div><small>가게 매출 (총 ×${multAll().toFixed(1)})</small><b>${Math.floor(s.gold).toLocaleString()}엔</b><em class="su-beltInfo">+${idlePps().toFixed(1)}/초 · 레일 ${beltPlates.length}/${beltCapacity()} · ${seatCount()}석</em></div>
    <div><small>진주</small><b>🦪 ${s.pearls}</b><em>도감 ${s.seen.length}/${maxBook} · 서빙 ${s.totalServed}</em></div>
   </div>
   ${s.awaken?`<div class="su-reborn"><span>★ <b>미슐랭 ${s.awaken}성</b> 매장</span><b>승급 보너스 +${s.awaken*100}% (×${(1+s.awaken).toFixed(1)})</b></div>`:''}
   <div class="su-toast ${toastText?'on':''}" role="status">${toastText||''}</div>
   <div class="su-stage">
    <canvas id="suCanvas"></canvas>
    <button type="button" class="su-rerollBtn" data-reroll title="손님 주문을 현재 초밥에 맞춰 새로고침">🔄 주문 변경</button>
    <button type="button" class="su-storeBtn" data-storebtn title="선택한 초밥 보관 또는 숙성고·쇼케이스 열기">${selItem?'🧊 보관':'🧊 숙성고'} (${s.storage.length}/${storageCap()})</button>
    ${tipSum>0?`<button type="button" class="su-tipBtn" data-tip>💰 팁 수거 +${tipSum.toLocaleString()}엔</button>`:''}
   </div>
   <div class="su-board">${s.board.map((c,i)=>{
    const isSel=sel===i,match=selItem&&c&&c.lv===selItem.lv&&!isSel;
    return `<button type="button" class="su-cell ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''} ${match?'match':''}" data-slot data-i="${i}" aria-label="${c?sushiName(c.lv)+' 레벨 '+c.lv:'빈 도마'}">
     ${c?`${sushiSvg(c.lv)}<sup>${c.lv}</sup>`:''}
    </button>`;
   }).join('')}</div>
   <div class="su-genRow">${genRowHtml(fev,selItem)}</div>
   <div class="su-fever"><i style="width:${fev?100:s.feverMeter}%"></i><span>${fev?'오마카세 피버! 식사 2배속 · 매출 2배':'피버 게이지 '+s.feverMeter+'% (도마 합체로 충전)'}</span></div>
   <div class="su-foot ${s.up.chef>0?'has-auto':''}">
    <button type="button" data-modal="up">매장 업글</button>
    <button type="button" data-modal="book">초밥 도감 (${s.seen.length}/${maxBook})</button>
    ${s.up.chef>0?`<button type="button" class="su-autoBtn ${s.autoOn!==false?'on':''}" data-toggleauto>${s.autoOn!==false?'🤖 자동 ON':'⏸ 자동 OFF'}</button>`:''}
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
  drawStage(0);
 }

 function handle(e){
  if('closebook' in (e.target?.dataset||{})){bookLv=null;render();return}
  if('backdrop' in (e.target?.dataset||{})){modal=null;bookLv=null;render();return}
  if(e.target?.id==='suCanvas'&&beltPlates.length){
   const r=e.target.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,w=r.width,h=r.height;
   let hit=-1,best=20;
   beltPlates.forEach((p,pi)=>{const pt=beltPoint(p.t,w,h),d=Math.hypot(px-pt.x,py-pt.y);if(d<best){best=d;hit=pi}});
   if(hit>=0){
    const rm=beltPlates.splice(hit,1)[0],gain=Math.max(5,Math.round(dishPrice(rm.lv)*0.5));
    s.gold+=gain;
    const pt=beltPoint(rm.t,w,h);
    floats.push({x:pt.x,y:pt.y-8,text:`+${gain.toLocaleString()}엔 (회수)`,life:0.9,col:'#cbd5e1'});
    tone(420,.07,.03);save();updateHudDom();return;
   }
  }
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if('back' in d)return back();
  if('spawn' in d){toastText='';spawn();return}
  if('toggleauto' in d){s.autoOn=s.autoOn===false;toastText=s.autoOn?'🤖 보조 셰프 자동 생성을 켰어요!':'⏸ 보조 셰프 자동 생성을 일시정지했어요.';save();refreshBoardDom();return}
  if('mergeall' in d){mergeAllSame();return}
  if('discard' in d){discardSelected();return}
  if('split' in d){splitSelected();return}
  if('reroll' in d){rerollOrders();return}
  if('storebtn' in d){if(sel!=null)storeSelected();else{modal='store';render()}return}
  if('withdraw' in d){withdrawStored(+d.withdraw);return}
  if('showadd' in d){const [k,i]=d.showadd.split(':');addToShowcase(k,+i);return}
  if('showrm' in d){removeFromShowcase(+d.showrm);return}
  if('wasabi' in d){promoteSelected(+d.wasabi);return}
  if('tip' in d){collectTips();return}
  if('refill' in d){refillEnergy();return}
  if('awaken' in d){awaken();return}
  if('reset' in d){resetGame();return}
  if('booklv' in d){const lv=+d.booklv;bookLv=bookLv===lv?null:lv;render();return}
  if('modal' in d){modal=d.modal;bookLv=null;render();return}
  if('close' in d){modal=null;bookLv=null;render();return}
  if('buy' in d){buyUpgrade(d.buy);return}
  if('slot' in d&&!b.classList.contains('has')&&sel!=null){
   const ok=tryMergeOrMove(sel,+b.dataset.i);
   sel=null;if(ok)render();
  }
 }

 function loop(now){
  if(screen!=='sushi')return;
  raf=requestAnimationFrame(loop);
  if(document.hidden){lastFrame=now;return}
  const dt=Math.min(0.1,(now-(lastFrame||now))/1000);
  lastFrame=now;
  if(!modal){
   drawStage(dt);
   s.gold+=idlePps()*dt;
   secAccum+=dt;regenAccum+=dt;autoAccum+=dt;
   const regenEvery=Math.max(2,Math.round(4-s.up.mat*0.15));
   if(regenAccum>=regenEvery){regenAccum=0;if(s.energy<maxEnergy())s.energy++}
   if(s.up.chef>0&&s.autoOn!==false){
    const autoEvery=Math.max(2,12-s.up.chef);
    if(autoAccum>=autoEvery){autoAccum=0;spawn(true)}
   }
   if(secAccum>=1){
    secAccum=0;
    updateHudDom();
    const tipSum=seats.reduce((a,st)=>a+st.tip,0);
    const tipBtn=view.querySelector('.su-tipBtn');
    if(tipSum>0&&!tipBtn){
     const stg=view.querySelector('.su-stage');
     if(stg){const btn=document.createElement('button');btn.type='button';btn.className='su-tipBtn';btn.dataset.tip='';btn.textContent=`💰 팁 수거 +${tipSum.toLocaleString()}엔`;stg.appendChild(btn)}
    }else if(tipBtn){
     if(tipSum>0)tipBtn.textContent=`💰 팁 수거 +${tipSum.toLocaleString()}엔`;else tipBtn.remove();
    }
    if(Math.random()<0.2)save();
   }
  }else{
   const mg=view.querySelector('.su-mgold');if(mg)mg.textContent=Math.floor(s.gold).toLocaleString()+'엔';
  }
 }

 function open(){
  screen='sushi';view.className='sushi-view';
  modal=null;sel=null;toastText='';isDragging=false;
  syncSeats();settleOffline();render();
  cancelAnimationFrame(raf);lastFrame=0;raf=requestAnimationFrame(loop);
 }
 function back(){
  if(modal){modal=null;render();return true}
  isDragging=false;cancelAnimationFrame(raf);save();home();return true;
 }
 const card=()=>collectionCard('sushiOpen','스시 마스터','움직이는 회전초밥 레일 · 머지 타이쿤','sushi.open()','').replace('종목 선택','가게 열기');
 const unfinished=()=>s.totalMerges>0||s.totalServed>0||s.gold>100||s.awaken>0||s.board.filter(Boolean).length>2;
 return {card,open,back,playing:()=>false,unfinished};
})();
