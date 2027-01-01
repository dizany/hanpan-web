const hub=(()=>{
function quality(n){
 window.hanpanQuality=[0,1,2].includes(n)?n:1;
 document.documentElement.dataset.quality=window.hanpanQuality
}
quality(Number(localStorage.getItem('hanpan.quality')??1));
window.hanpanDpr=(cap,ratio)=>Math.min([1.25,Math.min(cap,2.5),Math.max(cap,3)][window.hanpanQuality],ratio);
// Each game keeps its own cancellable RAF. Pace only active game loops, never
// browser callbacks, clocks or inputs. Carry deadlines forward on 90/120 Hz panels.
const pacing=new WeakMap();
let away=false,revision=0;
function background(value){away=value;revision++}
window.addEventListener('hanpanPause',()=>background(true));
window.addEventListener('hanpanResume',()=>background(false));
window.addEventListener('focus',()=>background(false));
document.addEventListener('visibilitychange',()=>background(document.hidden));
window.addEventListener('resize',()=>revision++);
const batteryKey='hanpan.powerSave';
let battery=localStorage.getItem(batteryKey)==='1';
window.hanpanFrame=(loop,now,mode='play')=>{
 if(away||document.hidden)return false;
 let f=pacing.get(loop);
 if(!f||f.revision!==revision||f.mode!==mode||(mode!=='pause'&&now-f.last>500)){
  f={revision,mode,last:now,next:now,late:0,until:0};
  pacing.set(loop,f)
 }else if(mode==='pause')return false;
 if(now+.65<f.next)return false;
 const elapsed=now-f.last;
 if(mode==='play'&&!battery&&now>=f.until){
  // Require sustained slow delivery. A single load or GC spike is not heat.
  f.late=Math.max(0,f.late+(elapsed>24?Math.min(65,elapsed):-elapsed*1.5));
  if(f.late>=1400){f.until=now+15000;f.late=0}
 }
 const reduced=battery||now<f.until;
 window.hanpanReduced=reduced;
 const period=1000/(mode==='preview'?15:reduced?30:60);
 f.next=now-f.next>=period?now+period:f.next+period;
 f.last=now;
 return true
};
const read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
const key='hanpan.hub.6',d={fav:[],recent:[],stats:{},eyes:{},ears:{},dice:Array(6).fill(0),quad:0,...read(key)};
const write=()=>{try{localStorage.setItem(key,JSON.stringify(d))}catch{}};
let current,at,offset=0,filter=0,ctx,toastTimer,reviewTimer=0;
const names='오목|장기|알까기|가위바위보|주사위|해적통|구슬 경주|주차 대결|활쏘기|눈대중 테스트|기록 도전|감각 도전|별빛 망토|별빛 블록'.split('|').concat(five.names,'스트레스 해소','괴수 대소동','물고기 키우기','별빛 서바이버','네온 디펜스','행성 합체','별빛 2048','블록 블라스트','네온 지뢰찾기','별빛 솔리테어','별빛 버블','별빛 스도쿠','포트리스','MBTI 성격 테스트','무의식의 숲','별빛 타로','결정의 책','심리테스트','마음의 도화지','미니 공방','스시 마스터');
const genres=['보드','보드','아케이드','파티','파티','파티','파티','파티','파티','감각','액션','감각','액션','퍼즐','아케이드','액션','퍼즐','액션','액션','액션','힐링','액션','힐링','액션','전략','퍼즐','퍼즐','퍼즐','두뇌','카드','아케이드','두뇌','전략','심리테스트','심리테스트','심리테스트','심리테스트','심리테스트','심리테스트','퍼즐','퍼즐'];
const genre=i=>genres[i]||'게임';
const stat=i=>d.stats[i]??={count:0,time:0,w:0,total:0,run:0,peak:0};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
function flush(){
 const now=performance.now();
 if(current!=null&&at!=null){stat(current).time+=now-at;write()}
 at=document.hidden?null:now
}
setInterval(flush,10000);
document.addEventListener('visibilitychange',flush);
window.addEventListener('pagehide',flush);
document.addEventListener('click',e=>{
 const card=e.target.closest('#view>.card');
 if(!card||!e.target.closest('button')||e.target.closest('.fav,.hallRank'))return;
 offset=scrollY;current=names.indexOf(card.dataset.game);
 if(current<0)return;
 if(card.classList.contains('hallFirst')){
  const welcome=document.createElement('div');
  welcome.className='recordGold';welcome.textContent='♛ '+names[current]+' · 1위 입장';
  document.body.append(welcome);setTimeout(()=>welcome.remove(),2100)
 }
 sfx('tap');
 at=performance.now();
 stat(current).count++;d.recent=[current,...d.recent.filter(x=>x!==current)];write();
 if(current<12){view.className="";window.scrollTo(0,0)}
},true);
document.addEventListener('click',e=>{
 if(screen!=='home'||!view.classList.contains('tiles'))return;
 const card=e.target.closest('#view.hub.tiles>.card[data-game]');
 if(!card||e.target.closest('button'))return;
 card.querySelector('button:not(.fav)')?.click();
});
function sound(){return !d.quiet}
function buzz(ms){if(!d.still)navigator.vibrate?.(ms)}
function sfx(kind='tap'){
 if(!sound())return;
 try{
  ctx??=new AudioContext();ctx.resume?.().catch(()=>{});
  const t=ctx.currentTime;
  const tone=(f1,f2,len,type='sine',vol=.045,delay=0)=>{
   const o=ctx.createOscillator(),a=ctx.createGain(),st=t+delay;
   o.type=type;o.frequency.setValueAtTime(f1,st);
   if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(40,f2),st+len);
   a.gain.setValueAtTime(.0001,st);a.gain.linearRampToValueAtTime(vol,st+.006);
   a.gain.exponentialRampToValueAtTime(.0001,st+len);
   o.connect(a).connect(ctx.destination);o.start(st);o.stop(st+len+.015);
  };
  if(kind==='tap')tone(540,700,.035,'triangle',.05);
  else if(kind==='tab')tone(740,960,.032,'sine',.04);
  else if(kind==='open'){tone(440,560,.085,'sine',.042);tone(660,820,.095,'sine',.035,.03)}
  else if(kind==='close')tone(480,300,.06,'sine',.04);
  else if(kind==='toggle')tone(600,860,.045,'triangle',.05);
  else if(kind==='coin'){tone(880,988,.075,'sine',.055,0);tone(1318,1396,.085,'sine',.05,.045);tone(1760,1860,.13,'sine',.05,.09)}
  else if(kind==='win'){[523,659,784,1046].forEach((hz,i)=>tone(hz,hz,.15,'triangle',.052,i*.055))}
 }catch{}
}
function toast(text,icon='✦'){
 let el=document.getElementById('hanpanToast');
 if(!el){
  el=document.createElement('div');
  el.id='hanpanToast';
  el.setAttribute('role','status');
  el.setAttribute('aria-live','polite');
  document.body.append(el);
 }
 el.innerHTML=`<span class="tIco">${icon}</span><span>${text}</span>`;
 el.classList.remove('show');
 void el.offsetWidth;
 el.classList.add('show');
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>el?.classList.remove('show'),2300);
}
function siren(){
 if(!sound())return;
 try{
  ctx??=new AudioContext();ctx.resume();
  const o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime;
  o.frequency.setValueAtTime(610,t);
  for(let i=1;i<=4;i++)o.frequency.linearRampToValueAtTime(i%2?970:610,t+i*.16);
  a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(.04,t+.05);a.gain.exponentialRampToValueAtTime(.001,t+.66);
  o.connect(a).connect(ctx.destination);o.start();o.stop(t+.67)
 }catch{}
}
function clack(hz=850){
 if(!sound())return;
 try{ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime;
 o.frequency.value=typeof hz==="number"?hz:850;a.gain.setValueAtTime(.12,t);a.gain.exponentialRampToValueAtTime(.001,t+.07);o.connect(a).connect(ctx.destination);o.start();o.stop(t+.08)}catch{}
}
function getAwards(){
 const cap=read('cape1'),sense=[0,1,2,3].map(i=>+localStorage.getItem('sense-'+i)||0);
 const eye=+localStorage.getItem('eye-all')||0;
 return [
  ['백발백중','활쏘기 50점',d.arch||0,50,'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'],
  ['장군멍군','장기 AI 10승',stat(1).w,10,'<path d="M4 18h16l-1.5-9-4.5 3L12 5l-2 7-4.5-3z"/>'],
  ['매의 눈','눈대중 종합 99%',eye,99,'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'],
  ['절대음감','절대음감 20단계',sense[2],20,'<path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'],
  ['별빛의 전설','망토 30단계 완료',Math.max(0,(cap.at||1)-1),30,'<path d="M12 3l2.7 5.5L21 9.4l-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.4l6.3-.9z"/>'],
  ['블록의 신','4줄 동시 삭제 10회',d.quad||0,10,'<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/>']
 ];
}
function rankInfo(){
 const totals=Object.values(d.stats),sum=k=>totals.reduce((a,b)=>a+(b[k]||0),0);
 const totalOpens=sum('count'),totalMin=Math.floor(sum('time')/60000);
 const masterEarned=getAwards().filter(a=>a[2]>=a[3]).length;
 const festCount=(typeof festival!=='undefined'&&festival.achieved)?festival.achieved():0;
 const earnedCount=masterEarned+festCount;
 const xp=totalOpens*8+totalMin*10+earnedCount*25;
 const lv=Math.min(99,1+Math.floor(Math.sqrt(xp/25)));
 const title=lv>=16?'그랜드마스터':lv>=10?'챔피언':lv>=6?'마스터':lv>=3?'도전자':'새싹';
 const prevXp=Math.pow(lv-1,2)*25,nextXp=Math.pow(lv,2)*25;
 const pctVal=cl((xp-prevXp)/Math.max(1,nextXp-prevXp),0,1);
 return {lv,title,xp,nextXp,prevXp,pct:pctVal,totalOpens,totalMin,masterEarned,earnedCount};
}
function close(silent=false){
 clearInterval(reviewTimer);reviewTimer=0;
 const x=document.getElementById('sheet6');
 if(!x)return false;
 x.remove();document.body.classList.remove('sheetOpen');
 if(!silent)sfx('close');
 return true;
}
function sheet(title,body){
 close(true);document.body.classList.add('sheetOpen');
 document.body.insertAdjacentHTML('beforeend',
  '<aside id="sheet6" role="dialog" aria-modal="true"><article><div class="sheetHead"><h2>'+title+'</h2><button class="sheetX" aria-label="닫기" onclick="hub.close()">✕</button></div><div class="sheetBody">'+body+'</div></article></aside>');
 const el=document.getElementById('sheet6');
 el.onclick=e=>{if(e.target===el)close()};
 sfx('open');
}
const cards=()=>[...view.querySelectorAll(':scope>.card')];
const id=c=>names.indexOf(c.dataset.game);
const mindIds=[33,34,35,36,38];
const mindChapters={
 36:'제1장 · 결단의 서',
 35:'제2장 · 별빛의 점괘',
 34:'제3장 · 숲의 우화',
 33:'제4장 · 기질의 지도',
 38:'제5장 · 마음의 화첩'
};
function mindGreeting(){
 const h=new Date().getHours();
 if(h<6)return '고요한 새벽의 서재';
 if(h<12)return '맑은 아침의 서재';
 if(h<18)return '빛이 머무는 오후의 서재';
 return '달빛이 내린 밤의 서재';
}
function syncMindHero(active){
 let nav=view.querySelector('.mindNav');
 let hero=view.querySelector('.mindHero');
 if(!active){nav?.remove();hero?.remove();return}
 const ansCount=typeof answers!=='undefined'&&answers.count?answers.count():0;
 const tarCount=(read('tarot.v1').journal||[]).length;
 const forDone=read('moonwood:v1').last?1:0;
 const mbtiHist=read('mind16:v1').history||[];
 const mbtiCount=mbtiHist.length;
 const mbtiLast=mbtiHist[0]?.p?mbtiHist[0].p.map((v,i)=>v===50?'X':v>50?'ESTJ'[i]:'INFP'[i]).join(''):'';
 const skCount=typeof sketch!=='undefined'&&sketch.count?sketch.count():0;
 const doneSteps=(ansCount>0)+(tarCount>0)+forDone+(mbtiCount>0)+(skCount>0);
 if(!nav){
  nav=document.createElement('nav');
  nav.className='mindNav';
  nav.innerHTML='<button type="button" onclick="hub.apply(0,true)">‹ 한판</button><strong>✦ 달빛 서재 · 심리테스트</strong><span></span>';
  view.prepend(nav);
 }
 if(!hero){
  hero=document.createElement('section');
  hero.className='mindHero';
  nav.after(hero);
 }
 const summary=doneSteps===5
  ?`<div class="mhSummary"><b>✦ 다섯 개의 거울을 모두 비춰 보았어요</b><span>${mbtiLast?`기질 ${mbtiLast} · `:''}책갈피 ${ansCount} · 타로 ${tarCount} · 화첩 ${skCount}의 기록이 서재에 쌓여 있어요.</span></div>`
  :doneSteps>0
   ?`<div class="mhSummary"><b>✦ 서재 여정 ${doneSteps} / 5</b><span>아직 열지 않은 거울을 눌러 오늘의 마음 기록을 채워 보세요.</span></div>`
   :'';
 hero.innerHTML=`<div class="mhTop"><span class="mhTag">✦ ${mindGreeting()}</span><strong>내면을 비추는 다섯 개의 거울</strong></div>
  <p class="mhStory">잠시 게임의 속도를 멈추고 내 마음의 문장을 읽어 보세요. 망설임에는 <b>결정의 책</b>이, 흐름에는 <b>별빛 타로</b>가, 감정의 풍경에는 <b>무의식의 숲</b>이, 기질에는 <b>MBTI 지도</b>가, 말로 다 못 한 감정은 <b>마음의 도화지</b>가 조용히 비춰 줍니다.</p>
  <div class="mhJourney">
   <button type="button" class="${ansCount?'on':''}" onclick="answers.open()">책갈피 ${ansCount}</button>
   <button type="button" class="${tarCount?'on':''}" onclick="tarot.open()">타로 ${tarCount}</button>
   <button type="button" class="${forDone?'on':''}" onclick="forest.open()">숲 ${forDone?'완주':'미방문'}</button>
   <button type="button" class="${mbtiCount?'on':''}" onclick="personality.open()">${mbtiLast?'성격 '+mbtiLast:'성격 0'}</button>
   <button type="button" class="${skCount?'on':''}" onclick="sketch.open()">화첩 ${skCount}</button>
  </div>${summary}`;
}
function apply(k,fromUser=false){
 filter=k;
 const query=view.querySelector('#find9');
 if(query)query.value='';view.classList.toggle('filtered',!!k);
 view.classList.toggle('mind-tab',k===7);
 view.querySelectorAll('.filters button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));
 let count=0;
 for(const c of cards()){
  const i=id(c);
  if(mindChapters[i])c.dataset.chapter=mindChapters[i];
  c.hidden=(k===0&&mindIds.includes(i))||(k>0&&![[],d.fav,d.recent,[0,1,13,24,25,26,27,28,29,31,39],[2,10,12,14,15,16,17,18,19,20,21,22,23,30],[3,4,5,6,7,8],[9,11,20],mindIds][k].includes(i));
  c.style.order=k===2?d.recent.indexOf(i)+1:'';
  if(!c.hidden)count++;
  let b=c.querySelector('.fav');b.textContent=d.fav.includes(i)?'★':'☆';b.setAttribute('aria-pressed',d.fav.includes(i))
 }
 syncMindHero(k===7);
 const hint=view.querySelector('.orderHint');
 if(hint)hint.textContent=count?(k===7?'이야기 순서대로 천천히 마음을 들여다보세요.':k?'전체 탭에서 카드를 길게 눌러 순서를 바꿀 수 있어요.':'카드를 꾹 눌러 순서 변경 · ☆ 즐겨찾기'):k===1?'게임 옆 ☆을 누르면 여기에 모여요.':'최근에 연 게임이 여기에 표시돼요.';
 if(fromUser)sfx('tab');
}
function refreshRankChip(){
 const chip=view.querySelector('.rankChip');
 if(!chip)return;
 const r=rankInfo();
 chip.innerHTML=`<b class="rkLv">Lv.${r.lv}</b><span>${r.title}</span><i class="rkBar"><em style="width:${Math.round(r.pct*100)}%"></em></i>`;
}
function home(){
 flush();current=null;
 view.className='hub '+(d.big?'':'tiles');
 for(const c of cards()){
  const i=id(c);
  c.insertAdjacentHTML('beforeend','<button class="fav" aria-label="'+names[i]+' 즐겨찾기"></button>');
  c.querySelector('.fav').onclick=()=>{d.fav=d.fav.includes(i)?d.fav.filter(x=>x!==i):[...d.fav,i];write();sfx('toggle');buzz(12);apply(filter)};
  if(i>=0){
   c.style.setProperty('--cover-pos',(i%5)*25+'% '+Math.floor(i/5)*25+'%');
   c.classList.add('illustrated')
  }
 }
 hall.cards(cards());
 const keep=['o','j','f'].map(k=>saved(k)&&!saved(k).end);
 const cap=read('cape1');keep[12]=cap.lastStage||cap.at>1;keep[13]=read('hanpan.stardrop.v1').run;keep[25]=!!read('hanpan.planet1').run;
 keep[26]=!!read('hanpan.g2048.v1').run;keep[27]=!!read('hanpan.blast1').run;keep[28]=!!read('hanpan.mine1').run;keep[29]=!!read('hanpan.solitaire1').run;keep[31]=!!read('hanpan.sudoku1').run;
 keep[33]=personality.unfinished();keep[34]=forest.unfinished();keep[39]=typeof workshop!=='undefined'&&workshop.unfinished();keep[40]=typeof sushi!=='undefined'&&sushi.unfinished();
 const h1=view.querySelector('h1');
 const orderHint=view.querySelector('.orderHint');
 const lobbyTop=document.createElement('div');
 lobbyTop.className='lobbyTop';
 const ident=document.createElement('div');
 ident.className='lobbyIdentity';
 h1.before(lobbyTop);
 ident.append(h1);
 ident.insertAdjacentHTML('beforeend','<button class="rankChip" type="button" aria-label="프로필과 기록실" onclick="hub.report()"></button>');
 const btns=document.createElement('div');
 btns.className='lobbyBtns';
 btns.innerHTML='<button id="quest9" type="button" aria-label="오늘의 도전"></button><button id="coins9" type="button" aria-label="꾸미기 상점"></button><button id="file9" type="button" class="icoBtn" aria-label="기록 백업"></button><button id="set9" type="button" class="icoBtn" aria-label="환경 설정" onclick="hub.settings()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.42 1.08H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></button>';
 lobbyTop.append(ident,btns);
 // Insert lobby chrome directly beneath lobbyTop
 lobbyTop.insertAdjacentHTML('afterend',
  (keep.some(Boolean)?'<div class="keeps"><span class="keepTag">이어서</span>'+keep.map((x,i)=>x?'<button onclick="hub.resume('+i+')">'+names[i]+(i===12?' '+Math.min(30,cap.lastStage||cap.at)+'단계':'')+'</button>':'').join('')+'</div>':'')+
  '<button type="button" onclick="hall.open()" style="width:100%;margin:6px 0;color:#ffe5a0;background:linear-gradient(110deg,#322551,#1a304e);border:1px solid #a68153">🏆 명예의 전당　›</button>'+
  '<div class="heroSpot"></div>'+
  '<div class="lookup9"><svg class="findIco" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="find9" aria-label="게임 찾기" placeholder="'+names.length+'종 게임 빠르게 검색..."></div>'+
  '<div class="filters">'+['전체','즐겨찾기','최근 게임','두뇌','액션','파티','감각','심리테스트'].map((v,i)=>'<button onclick="hub.apply('+i+',true)">'+v+'</button>').join('')+'</div>');
 if(orderHint){
  const filtersEl=view.querySelector('.filters');
  if(filtersEl)filtersEl.after(orderHint);
 }
 festival.mount();refreshRankChip();apply(filter,false);window.scrollTo(0,offset)
}
function resume(i){
 sfx('tap');
 cards().find(c=>id(c)===i)?.querySelectorAll('button')[i<3?1:0]?.click();
 if(i===13)document.querySelector('#sdDialog button.go')?.click();
 if(i===12)(document.querySelector('#panel>.resume:not([hidden])')||document.querySelector('#panel>.go'))?.click();
 if(i===25)document.querySelector('#planet .resume')?.click();
 if(i===26)document.querySelector('#g2048 .resume')?.click();
 if(i===27)document.querySelector('#blast .resume')?.click();
 if(i===28)document.querySelector('#mine .resume')?.click();
 if(i===29)document.querySelector('#solitaire .resume')?.click();
 if(i===31)document.querySelector('#sudoku .resume')?.click();
 if(i===34)document.querySelector("#moonwood [data-continue]")?.click();
 if(i===33)document.querySelector('#mind16 [data-go=quiz]')?.click();
 if(i===39)workshop.open();
 if(i===40)sushi.open();
}
function settings(){
 const items=[
  ['big','큰 카드 보기','설명이 함께 보이는 넓은 카드 레이아웃'],
  ['quiet','음악과 효과음 끄기','전체 앱의 UI·게임 소리를 음소거합니다'],
  ['still','진동 끄기','터치 및 타격 햅틱 피드백을 끕니다'],
  ['noGhost','기록 도전 고스트 끄기','이전 최고 기록 안내선을 숨깁니다']
 ];
 sheet('환경 설정',
  '<label class="setRow"><span><b>그래픽 품질</b><small>다음 게임부터 적용됩니다</small></span><select id="renderQuality"><option>저사양</option><option>표준</option><option>고품질</option></select></label>'+
  '<label class="setRow"><span><b>절전 모드 · 30 FPS</b><small>끄면 최대 60 FPS · 느려지면 자동으로 부하를 낮춰요</small></span><input id="powerSave" type="checkbox"></label>'+
  '<div class="setList">'+items.map(([k,name,sub])=>`<label class="setRow"><span><b>${name}</b><small>${sub}</small></span><input type="checkbox" ${d[k]?'checked':''} onchange="hub.toggle('${k}')"></label>`).join('')+'</div>'+
  '<p class="setNote">감각 도전의 문제 음은 계속 들려요. 각 게임 안에서 따로 끈 소리와 진동 설정은 그대로 유지돼요.</p>')
 const saver=document.getElementById('powerSave');
 saver.checked=battery;
 saver.onchange=()=>{battery=saver.checked;revision++;localStorage.setItem(batteryKey,battery?'1':'0');buzz(8)};
 const select=document.getElementById('renderQuality');
 select.selectedIndex=window.hanpanQuality;
 select.onchange=()=>{quality(select.selectedIndex);localStorage.setItem('hanpan.quality',String(select.selectedIndex));buzz(8)}
}
function toggle(k){
 d[k]=!d[k];write();
 view.classList.toggle('tiles',!d.big);
 sfx('toggle');buzz(15);
 const labels={
  big:d.big?'큰 카드 모드 켬':'타일 카드 모드 켬',
  quiet:d.quiet?'전체 소리 끔':'전체 소리 켬',
  still:d.still?'진동 끔':'진동 켬',
  noGhost:d.noGhost?'고스트 숨김':'고스트 표시'
 };
 toast(labels[k]||'설정 저장됨',d[k]?'●':'○');
}
const pct=x=>Math.round(x*100)+'%';
const bar=(val,max,cls='')=>'<div class="barTrack '+cls+'"><div class="barFill" style="width:'+Math.round(cl(val/Math.max(1,max),0,1)*100)+'%"></div></div>';
function boardStatsHtml(kind){
 const lvData=d.boardLv?.[kind]||{};
 const lvs=typeof levels!=='undefined'?levels:['입문','쉬움','보통','어려움','최고수'];
 const has=Object.values(lvData).some(x=>x&&x.t>0);
 if(!has)return '<small class="muted">아직 난이도별 대국 기록이 없어요.</small>';
 return '<div class="lvStats">'+lvs.map((name,i)=>{
  const s=lvData[i];
  if(!s||!s.t)return `<span class="lvPill"><b>${name}</b> —</span>`;
  return `<span class="lvPill"><b>${name}</b> ${s.w}/${s.t} (${pct(s.w/s.t)})</span>`;
 }).join('')+'</div>';
}
function report(){
 const cap=read('cape1'),block=read('hanpan.stardrop.v1');
 const eye=+localStorage.getItem('eye-all')||0;
 const awards=getAwards();
 const r=rankInfo();
 const recItems=[
  ['별빛 서바이버',survivor.best().toLocaleString()+'점'],
  ['네온 디펜스',defense.bestWave()+'W'],
  ['포트리스',fortress.wins()+'승 · '+fortress.best().toLocaleString()+'점'],
  ['행성 합체',planet.best().toLocaleString()+'점'],
  ['물고기 키우기',reef.best().toLocaleString()+'점'],
  ['괴수 대소동',festival.monster()+'동'],
  ['별빛 2048',g2048.maxTile().toLocaleString()+'타일'],
  ['블록 블라스트',blast.best().toLocaleString()+'점'],
  ['네온 지뢰찾기',mine.best().toLocaleString()+'승'],
  ['별빛 솔리테어',solitaire.best().toLocaleString()+'승'],
  ['별빛 버블',bubble.best().toLocaleString()+'점'],
  ['별빛 스도쿠',sudoku.best().toLocaleString()+'승'],
  ['별빛 블록',(block.best||0).toLocaleString()+'점'],
  ['별빛 망토',Math.min(30,(cap.at||1)-1)+'단계'],
  ['눈대중 평균',eye+'%'],
  ['활쏘기',(d.arch||0)+'점'],
  ['가위바위보',(d.seriesBest||0)+'연승'],
  ['도시 AI 대결',(+localStorage.cityDuelBest||0).toLocaleString()+'점'],
  ['꼬리 최고',(+localStorage.tailHuntBest||0)+'킬'],
  ['40줄 속도전',block.fast?(block.fast/1000).toFixed(2)+'초':'—'],
  ['120초 블록',(block.timed||0).toLocaleString()+'점']
 ];
 sheet('나의 기록실',
  `<div class="profHero">
    <div class="profTop">
     <div class="profEmblem"><b>${r.lv}</b><small>LV</small></div>
     <div class="profMeta"><strong>${r.title} 플레이어</strong><span>다음 레벨까지 ${Math.max(0,r.nextXp-r.xp)} XP</span>${bar(r.pct*100,100,'gold')}</div>
    </div>
    <div class="kpiRow">
     <div><b>${r.totalOpens}</b><small>총 플레이</small></div>
     <div><b>${r.totalMin}분</b><small>누적 시간</small></div>
     <div><b>${r.masterEarned}/6</b><small>마스터 트로피</small></div>
    </div>
   </div>
   <h3 class="secTitle">마스터 트로피</h3>
   <div class="trophyGrid">${awards.map(([a,b,n,m,ico])=>{const ok=n>=m;return `<div class="trophy ${ok?'ok':''}"><div class="trHead"><i class="trIco"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ico}</svg></i><span><b>${a}</b><small>${b}</small></span></div>${bar(n,m,ok?'mint':'')}<em class="trVal">${ok?'달성 완료':Math.min(n,m)+' / '+m}</em></div>`}).join('')}</div>
   <h3 class="secTitle">주요 최고 기록</h3>
   <div class="recGrid">${recItems.map(([k,v])=>`<div class="recCell"><small>${k}</small><b>${v}</b></div>`).join('')}</div>
   <p class="recInline">${five.records()} · ${challenges.map(([name],i)=>name+' '+recordBest(i)+'m').join(' · ')}</p>
   <h3 class="secTitle">감각별 정답률</h3>
   <div class="earBox">${analysis(['색깔','음 높이','절대음감','멜로디'])}</div>
   <h3 class="secTitle">오목 · 장기 난이도별 승률</h3>
   <div class="lvWrap">
    <div class="lvGroup"><small>오목</small>${boardStatsHtml('o')}</div>
    <div class="lvGroup"><small>장기</small>${boardStatsHtml('j')}</div>
   </div>
   <details class="recDetails"><summary>전체 게임별 상세 이용 기록 (${names.length}종)</summary><div class="histList">${names.map((v,i)=>{let s=stat(i);return `<div class="histRow"><span><b>${v}</b><small>${s.count}회 · ${Math.floor(s.time/1000)}초${s.total?' · '+s.w+'승/'+s.total+'판 ('+pct(s.w/s.total)+', 최고 '+s.peak+'연승)':''}</small></span></div>`}).join('')}</div></details>`)
}
function analysis(labels){
 let rows=labels.map((v,i)=>[v,d.ears[i]]).filter(r=>r[1]);
 if(!rows.length)return '<small class="muted">감각 도전 문제를 풀면 영역별 정답률이 분석돼요.</small>';
 const rate=s=>s.sum/s.n;
 rows.sort((a,b)=>rate(a[1])-rate(b[1]));
 return rows.map(([v,s])=>`<div class="earRow"><span><b>${v}</b> <em>${pct(rate(s))} (${s.n}문제)</em></span>${bar(s.sum,s.n,'mint')}</div>`).join('')+(rows.length>1&&rate(rows[0][1])<rate(rows.at(-1)[1])?'<div class="earHint">연습 추천 · '+rows[0][0]+'</div>':'')
}
function sample(type,i,v){let s=d[type][i]??={sum:0,n:0};s.sum+=v;s.n++;write()}
function board(){
 if(!g.end||g.duo||g.counted)return;
 g.counted=true;let s=stat('ojf'.indexOf(g.kind));s.total++;
 const won=g.end.startsWith(sideName(g.human)+' ')||g.end.includes('· '+sideName(g.human)+' 점수승');
 if(won){s.w++;s.peak=Math.max(s.peak,++s.run)}else s.run=0;
 if(g.kind==='o'||g.kind==='j'){
  d.boardLv??={};const b=d.boardLv[g.kind]??={};const lv=b[g.level]??={w:0,t:0};
  lv.t++;if(won)lv.w++;
 }
 write()
}
function tools(){
 const barEl=view.querySelector('.board-actions');
 const btns=(g.kind==='o'&&!g.end&&(g.duo||g.side===g.human)?'<button onclick="hub.hint()">추천 수</button>':'')+(g.history.length?'<button onclick="hub.review()">복기</button>':'');
 if(barEl){
  if(btns)barEl.insertAdjacentHTML('beforeend',btns);
  return;
 }
 let text='';
 if(g.kind==='j')text=[1,-1].map(s=>{
 let lost='',score=s===1?0:1.5;
 for(let i=1;i<=7;i++){
 let n=g.board.filter(v=>v===s*i).length;score+=n*[0,0,13,7,5,3,3,2][i];
 lost+=' 궁차포마상사졸'[i].repeat(Math.max(0,[0,1,2,2,2,2,2,5][i]-n))
 }
 return sideName(s)+' '+score+'점 · 잃은 말 '+(lost||'없음')
 }).join('<br>');
 else if(!g.end&&(g.duo||g.side===g.human))text='<button onclick="hub.hint()">추천 수</button>　빨간 × 금수';
 view.insertAdjacentHTML('beforeend','<div class="review6">'+text+(g.history.length?' <button onclick="hub.review()">복기</button>':'')+'</div>')
}
function hint(){let m=choose({...g,level:3});if(m){selected=m[1];render('추천 위치를 확인하고 착수하세요.')}}
function review(){
 clearInterval(reviewTimer);reviewTimer=0;
 const states=[...g.history,snapshot()],last=states.length-1;
 sheet('대국 복기',
  '<output class="revOut" style="display:block;text-align:center;margin:0 0 8px;color:#ffe29b;font-weight:800"></output>'+
  '<canvas style="width:100%;border-radius:12px"></canvas>'+
  '<input type="range" min="0" max="'+last+'" value="'+last+'" style="width:100%;margin-top:9px;accent-color:#e5c378">'+
  '<div class="revBar"><button type="button" data-rev="first" aria-label="처음">⏮</button><button type="button" data-rev="prev" aria-label="이전 수">◀</button><button type="button" class="revPlay" data-rev="play">▶ 자동</button><button type="button" data-rev="next" aria-label="다음 수">▶</button><button type="button" data-rev="last" aria-label="마지막">⏭</button></div>');
 const el=document.querySelector('#sheet6'),slider=el.querySelector('input'),copy=el.querySelector('canvas'),out=el.querySelector('.revOut');
 const playBtn=el.querySelector('[data-rev="play"]'),btnFirst=el.querySelector('[data-rev="first"]'),btnPrev=el.querySelector('[data-rev="prev"]'),btnNext=el.querySelector('[data-rev="next"]'),btnLast=el.querySelector('[data-rev="last"]');
 const stopAuto=()=>{clearInterval(reviewTimer);reviewTimer=0;if(playBtn)playBtn.textContent='▶ 자동'};
 const paint=()=>{
  const idx=Math.max(0,Math.min(last,+slider.value||0));
  slider.value=idx;
  const st=states[idx];
  const live=g,sel=selected;
  try{g={...live,...st};selected=-1;draw();const src=document.querySelector('#board');copy.width=src.width;copy.height=src.height;copy.getContext('2d').drawImage(src,0,0)}finally{g=live;selected=sel;draw()}
  const turn=st.end?'종국':(idx===0?'초기 국면':sideName(-(st.side||1))+' 착수 후 · '+sideName(st.side||1)+' 차례');
  out.textContent=idx+' / '+last+'수 · '+turn;
  btnFirst.disabled=btnPrev.disabled=idx<=0;
  btnNext.disabled=btnLast.disabled=idx>=last;
 };
 slider.oninput=()=>{stopAuto();paint()};
 btnFirst.onclick=()=>{stopAuto();slider.value=0;paint()};
 btnPrev.onclick=()=>{stopAuto();slider.value=Math.max(0,+slider.value-1);paint()};
 btnNext.onclick=()=>{stopAuto();slider.value=Math.min(last,+slider.value+1);paint()};
 btnLast.onclick=()=>{stopAuto();slider.value=last;paint()};
 playBtn.onclick=()=>{
  if(reviewTimer){stopAuto();return}
  if(+slider.value>=last){slider.value=0;paint()}
  playBtn.textContent='⏸ 정지';
  reviewTimer=setInterval(()=>{
   if(!el.isConnected){stopAuto();return}
   const next=+slider.value+1;
   if(next>last){stopAuto();return}
   slider.value=next;paint();
   if(next>=last)stopAuto();
  },650);
 };
 paint()
}
function openMind(){
 apply(7,true);
 window.scrollTo(0,0);
}
function exitMind(){
 if(filter===7){apply(0,true);window.scrollTo(0,0);return true}
 return false;
}
return {index:id,sheet,flush,home,settings,toggle,close,report,apply,openMind,exitMind,inMind:()=>filter===7,resume,board,tools,review,hint,analysis,sample,d,write,sound,buzz,clack,siren,sfx,toast,rankInfo,genre,names,boardStatsHtml}
})();
