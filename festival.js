// Local challenges, cosmetic unlocks and portable saves.
const festival=(()=>{
 const key='hanpan.festival9',read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
 const data={claimed:[],owned:[],equipped:{},coins:0,...read(key)};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch{}};
 const monster=()=>Math.max(0,...Object.keys(localStorage).filter(k=>k.startsWith('kaiju.city.')).map(k=>+localStorage[k]||0));
 let today9,midnight=0;
 function date(){
  const now=Date.now();
  if(now>=midnight){
   const d=new Date(now);today9=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
   midnight=d.setHours(24,0,0,0)
  }
  return today9
 }
 function tasks(){
  const today=date();
  if(data.day!==today){
   const seed=+today.replaceAll('-','');
   data.claimed=data.claimed.filter(k=>!k.startsWith('day'));data.day=today;data.today={};data.missions=[seed%6,6+(seed*7+Math.floor(seed/10))%6,12+seed%4];save()
  }
  const all=[...['벽돌 포격','무한 질주','타워 쌓기','궤도 탈출','꼬리 키우기','도시 꿀꺽'].map((n,i)=>[n,[50,300,5,3,30,100][i],['점','m','층','개','점','점'][i]]),
   ...challenges.map(([n])=>[n,30,'m']),...['색깔','음 높이','절대음감','멜로디'].map(n=>[n,2,'단계'])];
  return data.missions.map(i=>[...all[i],data.today[i]||0,'day'+today+'-'+i])
 }
 function progress(i,n){
  if(data.day!==date())tasks();
  if(!data.missions.includes(i)||n<=(data.today[i]||0))return;
  data.today[i]=n;
  const goal=tasks().find(a=>a[4].endsWith('-'+i))[1];
  if(n>=goal&&!data.today['done'+i]){data.today['done'+i]=true;save();hub.toast('오늘의 도전 달성! 보상을 받아가세요','🏆')}
 }
 window.addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
 const stats=()=>{
  const s=hub.d.stats,cap=read('cape1'),block=read('hanpan.stardrop.v1');
  return [
   ...['오목','장기','알까기'].map((n,i)=>[n+' AI',s[i]?.w,'승',[1,10]]),
   ['가위바위보',hub.d.seriesBest,'연승',[2,5]],['활쏘기',hub.d.arch,'점',[25,50]],
   ['별빛 망토',Math.max(0,(cap.at||1)-1),'단계',[5,30]],['별빛 블록',block.best,'점',[500,5000]],
   ['네 줄 삭제',hub.d.quad,'회',[1,10]],['눈대중 종합',localStorage['eye-all'],'%',[85,99]],
   ...five.names.map((n,i)=>[n,localStorage['solo61-'+i],['점','m','층','개','점','점'][i],[[300,1500],[1000,10000],[10,50],[10,40],[100,1000],[500,5000]][i]]),
   ...challenges.map(([n],i)=>[n,recordBest(i),'m',[50,250]]),
   ...['색깔','음 높이','절대음감','멜로디'].map((n,i)=>[n,localStorage['sense-'+i],'단계',[5,20]]),
   // Appended flagship achievements (preserves existing goal0..goal24 IDs)
   ['별빛 서바이버',survivor.best(),'점',[500,3000]],
   ['네온 디펜스',defense.bestWave(),'W',[5,20]],
   ['행성 합체',planet.best(),'점',[600,2500]],
   ['물고기 키우기',reef.best(),'점',[300,1500]]
  ]
 }
 function goals(){
  return stats().flatMap(([n,v,u,targets],i)=>targets.map((t,j)=>[n,t,u,+v||0,'goal'+i+'-'+j]))
 }
 const achieved=()=>goals().filter(a=>a[3]>=a[1]).length;
 const barHtml=(v,t,cls='')=>`<div class="barTrack ${cls}"><div class="barFill" style="width:${Math.min(100,Math.round((v/Math.max(1,t))*100))}%"></div></div>`;
 function rows(list){
  return list.map(([n,t,u,v,id])=>{
   const done=data.claimed.includes(id),ready=!done&&v>=t,amount=id.startsWith('day')?30:15;
   const target=n+' · '+t+u;
   const title=id.startsWith('day')?'<button class="play9" data-mission="'+Number(id.split('-').at(-1))+'">'+target+' ›</button>':'<b>'+target+'</b>';
   return `<div class="medal9 ${done?'done':ready?'ready':''}"><div class="mBody">${title}${barHtml(v,t,done||ready?'mint':'')}</div><button class="mBtn ${ready?'claim':''}" data-claim="${id}" ${done||v<t?'disabled':''}>${done?'완료':ready?'+'+amount+' 코인':v+u}</button></div>`
  }).join('')
 }
 function questMarkup(){
  const list=goals(),day=tasks();
  const readyCount=[...day,...list].filter(a=>a[3]>=a[1]&&!data.claimed.includes(a[4])).length;
  const dayDone=day.filter(a=>a[3]>=a[1]).length;
  return `<div class="questSum">
     <div><b>${data.coins}</b><small>보유 코인</small></div>
     <div><b>${dayDone}/${day.length}</b><small>일일 달성</small></div>
     <div><b>${readyCount}</b><small>수령 가능</small></div>
    </div>
    <h3 class="secTitle">일일 미션 <small>매일 자정 갱신</small></h3>
    ${rows(day)}
    <h3 class="secTitle">누적 업적 <small>${list.filter(a=>a[3]>=a[1]).length} / ${list.length}</small></h3>
    ${rows(list)}`;
 }
 function bindQuestHandlers(body,art){
  body.querySelectorAll('[data-mission]').forEach(btn=>btn.onclick=()=>{
   hub.sfx('tap');
   const i=+btn.dataset.mission,idx=i<6?14+i:i<12?10:11;
   const card=[...view.querySelectorAll(':scope>.card')].find(c=>hub.index(c)===idx);
   hub.close(true);card?.querySelector('button:not(.fav)')?.click();
   if(i>=12)sense.start(i-12);else if(i>=6)playRecord(i-6)
  });
  body.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{
   const id=b.dataset.claim,a=[...tasks(),...goals()].find(x=>x[4]===id);
   if(!a||data.claimed.includes(id)||a[3]<a[1])return;
   const amt=id.startsWith('day')?30:15;
   data.claimed.push(id);data.coins+=amt;save();refresh();
   hub.sfx('coin');hub.buzz(18);
   hub.toast('+'+amt+' 코인 획득! (보유 '+data.coins+')','★');
   const y=art.scrollTop;
   body.innerHTML=questMarkup();
   art.scrollTop=y;
   bindQuestHandlers(body,art);
  });
 }
 function challenge(){
  hub.sheet('오늘의 도전',questMarkup());
  const art=document.querySelector('#sheet6 article');
  bindQuestHandlers(art.querySelector('.sheetBody'),art);
 }
 const items=[['home','심해 청록','바탕 화면'],['board','호두나무','오목 · 장기'],['car','네온 민트','무한 질주'],['tail','은하수','꼬리 키우기 · 모든 몸체'],['beast','자수정','괴수 대소동']];
 const worn=k=>!!data.equipped[k];
 const details={
  home:'심해빛 배경에 물방울이 떠오르고 버튼에 청록빛이 번져요.',
  board:'금장 테두리와 나뭇결이 생겨요. 오목에는 금테를 두른 돌도 적용돼요.',
  car:'민트색 차체와 대형 날개, 하부 조명이 생기고 가속하면 불꽃이 나와요.',
  tail:'몸체와 꼬리는 그대로, 지나간 자리에 별빛이 반짝여요.',
  beast:'등에 자수정이 돋고 주위를 도는 결정들이 특수 공격 때 퍼져요.'
 };
 function shop(){
  const first=items.find(([id])=>worn(id))||items[0];
  hub.sheet('꾸미기 상점','<section id="boutique"><div id="display9"></div><div id="swatch9"></div></section>');
  const display=document.querySelector('#display9'),swatches=document.querySelector('#swatch9');
  function show(item,after=true,note=''){
   const [id,name,game]=item,owned=data.owned.includes(id),on=worn(id);
   display.innerHTML=`
    <div class="shopLine"><strong>${name}</strong><span class="coinPill"><i class="cDot"></i>${data.coins}</span></div>
    <img class="scene9" src="shop-${id}${+after}.webp" alt="${name} ${after?'적용':'기본'} 예시">
    <div class="shopTabs"><button aria-pressed="${!after}">기본 모습</button><button aria-pressed="${after}">착용 미리보기</button></div>
    <p class="info9">${details[id]}</p>
    <div class="shopLine"><span id="notice9" role="status">${note||(on?'✓ 착용 중':owned?'보유 중 · 바로 착용 가능':'구매 시 바로 착용')}</span>
    <button data-buy="${id}" class="buyBtn ${!owned&&data.coins>=30?'gold':''}">${on?'해제':owned?'착용':'30 코인 구매'}</button></div>`;
   display.querySelectorAll('.shopTabs button').forEach((b,i)=>b.onclick=()=>{hub.sfx('tab');show(item,!!i)});
   swatches.innerHTML='';
   for(const option of items){
    const [k,n,g]=option,b=document.createElement('button');
    b.dataset.item=k;b.setAttribute('aria-pressed',k===id);
    b.innerHTML=`<img src="shop-${k}1.webp" alt=""><span>${n}<small>${g}</small></span><em>${worn(k)?'✓ 착용':data.owned.includes(k)?'보유':'30 코인'}</em>`;
    b.onclick=()=>{hub.sfx('tab');show(option);display.closest('article').scrollTop=0};
    swatches.append(b)
   }
   const buyBtn=display.querySelector('[data-buy]');
   buyBtn.onclick=()=>{
    if(!data.owned.includes(id)){
     if(data.coins<30){hub.sfx('close');display.querySelector('#notice9').textContent=(30-data.coins)+' 코인 더 필요해요';return}
     if(buyBtn.dataset.confirm!=='1'){
      hub.sfx('tap');
      buyBtn.dataset.confirm='1';
      buyBtn.textContent='정말 구매? (−30)';
      buyBtn.classList.add('confirm');
      display.querySelector('#notice9').textContent='한 번 더 누르면 바로 구매·착용돼요';
      return;
     }
     data.coins-=30;data.owned.push(id);
     data.equipped[id]=true;save();refresh();
     hub.sfx('coin');hub.buzz(20);
     hub.toast(name+' 구매 및 착용 완료!','✦');
     show(item,true,'✓ 구매·착용 완료');
     display.closest('article').scrollTop=0;
     return;
    }
    data.equipped[id]=!on;save();refresh();
    hub.sfx('toggle');hub.buzz(14);
    hub.toast(name+(on?' 기본 모습 복귀':' 착용 완료!'),on?'○':'✦');
    show(item,!on,on?'기본 모습으로 복귀':'✓ 착용 중');
    display.closest('article').scrollTop=0
   }
  }
  show(first)
 }
 function refresh(){
  document.body.classList.toggle('ocean9',worn('home'));
  if(worn('home')&&!view.querySelector('.bubbles9')){
   const bubbles=document.createElement('div');bubbles.className='bubbles9';bubbles.setAttribute('aria-hidden','true');
   bubbles.innerHTML=Array.from({length:16},(_,i)=>'<i style="left:'+((i*37)%100)+'%;width:'+(6+i%5*4)+'px;animation-delay:-'+i*2.7+'s;animation-duration:'+(9+i%7)+'s"></i>').join('');
   view.append(bubbles)
  }
  if(!worn('home'))view.querySelector('.bubbles9')?.remove();
  const qBtn=document.querySelector('#quest9');
  if(qBtn){
   const hasClaim=[...tasks(),...goals()].some(a=>a[3]>=a[1]&&!data.claimed.includes(a[4]));
   qBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg><span>도전</span>'+(hasClaim?'<i class="dot9" aria-label="수령 가능"></i>':'');
   qBtn.classList.toggle('hasDot',hasClaim);
  }
  const cBtn=document.querySelector('#coins9');
  if(cBtn){
   cBtn.innerHTML='<i class="cDot"></i><b>'+data.coins+'</b>';
   cBtn.setAttribute('aria-label','꾸미기 상점 · 보유 '+data.coins+' 코인');
  }
  const fBtn=document.querySelector('#file9');
  if(fBtn&&!fBtn.innerHTML){
   fBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>';
  }
 }
 const TAGS={
  '별빛 서바이버':'자동 사격 · 3분 보스 격파 로그라이트',
  '네온 디펜스':'포탑 5종 조합 · 20웨이브 전략 방어',
  '행성 합체':'11단계 천체 진화 · 물리 합체 퍼즐',
  '물고기 키우기':'산호초 생태계 · 도감 수집 힐링',
  '괴수 대소동':'3D 도시 파괴 · 괴수 6종 대난투',
  '별빛 블록':'보석 3× HiDPI · 40줄 속도전',
  '별빛 망토':'30단계 점프 액션 · 별빛 수집',
  '오목':'금수 규칙 지원 · AI 5단계 대국',
  '장기':'차림 선택 · 복기 및 AI 대국',
  '무한 질주':'니트로 추월 · 경찰 추격 레이싱'
 };
 function spotIcon(idx,name){
  if(idx===23)return '<img class="spotImg" src="survivor-icon.webp" alt="">';
  if(idx===24)return '<img class="spotImg" src="defense-icon.webp" alt="">';
  if(idx===25)return '<img class="spotImg" src="planet-icon.webp" alt="">';
  if(idx===22)return '<img class="spotImg" src="reef-icon.webp" alt="">';
  const pos=(idx%5)*25+'% '+Math.floor(idx/5)*25+'%';
  return `<div class="spotSprite" style="background-position:${pos}" aria-hidden="true"></div>`;
 }
 function mount(){
  tasks();save();
  const el=id=>view.querySelector('#'+id),cards=[...view.querySelectorAll(':scope>.card')];
  const records=new Map(stats().map(([n,v,u])=>[n.replace(' AI',''),(+v||0)+u]));
  records.set('물고기 키우기',reef.best()+'점');
  records.set('별빛 서바이버',survivor.best()+'점');
  records.set('네온 디펜스',defense.bestWave()+'W');
  records.set('행성 합체',planet.best()+'점');
  records.set('괴수 대소동',monster()+'동');records.set('눈대중 테스트',records.get('눈대중 종합'));
  records.set('기록 도전',Math.max(...challenges.map((_,i)=>recordBest(i)))+'m');
  records.set('감각 도전',Math.max(...[0,1,2,3].map(i=>+localStorage['sense-'+i]||0))+'단계');
  for(const card of cards){
   const idx=hub.index(card);
   card.style.setProperty('--tint9',idx<3?'#5a3b2a':idx<9?'#4b345b':idx<12?'#22534d':idx===21?'#653344':idx===22?'#19566e':idx===23?'#4e3170':idx===24?'#1a4f66':idx===25?'#604224':'#2f4464');
   const n=card.dataset.game,v=records.get(n),title=card.querySelector('h2');
   if(title&&!title.querySelector('.cat9')){
    title.insertAdjacentHTML('beforeend',`<span class="cardMeta"><small class="cat9">${hub.genre(idx)}</small>${v&&parseFloat(v)>0?`<small class="best9">★ ${v}</small>`:''}</span>`);
   }
   if(['꼬리 키우기','도시 꿀꺽','눈대중 테스트','별빛 서바이버','네온 디펜스','행성 합체'].includes(n)&&!localStorage['seen9'+n]){
    card.classList.add('new9');card.addEventListener('click',e=>{if(e.target.closest('button:not(.fav)'))localStorage['seen9'+n]='1'})
   }
  }
  // Build featured spotlight card
  const spot=view.querySelector('.heroSpot');
  if(spot){
   const recent=hub.d.recent[0];
   const seed=+date().replaceAll('-','');
   const pickIdx=(recent!=null&&cards.some(c=>hub.index(c)===recent))?recent:[23,24,25][seed%3];
   const targetCard=cards.find(c=>hub.index(c)===pickIdx)||cards[0];
   if(targetCard){
    const name=targetCard.dataset.game;
    const isRecent=recent!=null&&hub.index(targetCard)===recent;
    const recVal=records.get(name);
    const hasRec=recVal&&parseFloat(recVal)>0;
    const desc=TAGS[name]||(hasRec?'최고 기록 '+recVal+' · 다시 도전해 보세요':'지금 가볍게 한 판 즐겨보세요');
    const theme=pickIdx===23?'sv':pickIdx===24?'df':pickIdx===25?'pl':pickIdx===22?'rf':'df2';
    spot.innerHTML=`<div class="spotCard ${theme}">
     ${spotIcon(pickIdx,name)}
     <div class="spotInfo">
      <span class="spotEyebrow">${isRecent?'최근 플레이':'오늘의 추천'} · ${hub.genre(pickIdx)}</span>
      <strong>${name}</strong>
      <small>${desc}</small>
     </div>
     <div class="spotActions">
      <button class="spotCta" type="button" id="spotPlay9">${isRecent?'이어하기':'플레이'} ▶</button>
      <button class="spotRand" type="button" id="pick9" aria-label="랜덤 한 판">랜덤</button>
     </div>
    </div>`;
    el('spotPlay9').onclick=()=>{
     hub.sfx('tap');
     if(isRecent){
      if(pickIdx<3&&saved('ojf'[pickIdx])&&!saved('ojf'[pickIdx]).end)return hub.resume(pickIdx);
      if(pickIdx===13&&read('hanpan.stardrop.v1').run||pickIdx===12&&read('cape1').lastStage||pickIdx===25&&read('hanpan.planet1').run)return hub.resume(pickIdx);
     }
     targetCard.querySelector('button:not(.fav)')?.click();
    };
   }
  }
  el('quest9').onclick=challenge;
  el('coins9').onclick=shop;
  el('file9').onclick=backup;
  el('find9').oninput=e=>{
   const text=e.target.value;hub.apply(0,false);e.target.value=text;
   for(const c of cards)c.hidden=!c.dataset.game.replaceAll(' ','').includes(text.replaceAll(' ',''));
   if(!cards.some(c=>!c.hidden))view.querySelector('.orderHint').textContent='일치하는 게임이 없어요.'
  };
  const pickBtn=el('pick9');
  if(pickBtn)pickBtn.onclick=()=>{
   hub.sfx('tap');
   const pool=cards.filter(c=>!c.hidden);
   if(pool.length)pool[Math.floor(Math.random()*pool.length)].querySelector('button:not(.fav)').click()
  };
  refresh()
 }
 const allowed=/^(hanpan[.\-]|cape1$|cityDuelBest$|cityPortal$|distance-|eye-|game-|ghost6-|kaiju[.8]|roadFX$|roadMusic$|roadRide$|sense-|snakeSkin$|solo61-|tail|seen9)/;
 const snapshot=()=>Object.fromEntries(Object.keys(localStorage).filter(k=>allowed.test(k)).map(k=>[k,localStorage[k]]));
 const encode=bytes=>{let s='';for(const x of bytes)s+=String.fromCharCode(x);return btoa(s)};
 const decode=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
 async function derive(password,salt){
  const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:220000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 }
 function backup(){
  hub.sheet('기록 백업',
   '<p class="bkDesc">기록과 설정, 진행 상황, 코인을 암호화된 한 파일에 저장해요. 비밀번호는 복원할 때 필요하며 분실하면 복구할 수 없어요.</p>'+
   '<input id="pass9" type="password" autocomplete="new-password" placeholder="백업 비밀번호 6자 이상">'+
   '<div class="bkBtns"><button id="save9" class="bkPri">내보내기</button><button id="load9">복원하기</button></div>'+
   '<input hidden id="import9" type="file" accept=".json,application/json">'+
   '<p id="msg9" role="status">직접 만든 백업 파일만 선택해 주세요.</p>');
  const el=id=>document.getElementById(id),msg=el('msg9'),file=el('import9'),pw=el('pass9');
  const valid=()=>{if(pw.value.length>=6)return true;msg.textContent='비밀번호를 6자 이상 입력해 주세요.';return false};
  el('save9').onclick=async()=>{
   if(!valid())return;
   try{
    hub.flush();hub.write();save();
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const payload=await crypto.subtle.encrypt({name:'AES-GCM',iv},await derive(pw.value,salt),new TextEncoder().encode(JSON.stringify(snapshot())));
    const text=JSON.stringify({version:1,salt:encode(salt),iv:encode(iv),data:encode(new Uint8Array(payload))});
    if(!msg.isConnected)return;
    if(location.protocol==='file:'&&/; wv\)/.test(navigator.userAgent)){
     msg.textContent='파일 저장 위치를 선택해 주세요.';prompt('hanpan-save9',text);return
    }
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download='Hanpan-'+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    hub.sfx('coin');hub.toast('백업 파일을 저장했어요','✓');
    msg.textContent='다운로드 폴더를 확인해 주세요.'
   }catch{msg.textContent='백업을 만들 수 없어요. 브라우저 또는 Android WebView를 업데이트해 주세요.'}
  };
  el('load9').onclick=()=>{if(valid()){file.value='';file.click()}};
  file.onchange=async()=>{
   const selected=file.files[0];if(!selected)return;
   try{
    if(selected.size>12000000)throw Error();
    const f=JSON.parse(await selected.text());if(f.version!==1)throw Error();
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(f.iv)},await derive(pw.value,decode(f.salt)),decode(f.data));
    const incoming=JSON.parse(new TextDecoder().decode(raw));
    if(!incoming||typeof incoming!=='object'||!incoming[key]||!incoming['hanpan.hub.6']||Object.entries(incoming).some(([k,v])=>!allowed.test(k)||typeof v!=='string'))throw Error();
    for(const k of [key,'hanpan.hub.6','cape1','hanpan.stardrop.v1','hanpan.city64','hanpan.reef1','hanpan.survivor1','hanpan.defense1','hanpan.planet1']){
     if(incoming[k]){const parsed=JSON.parse(incoming[k]);if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error()}
    }
    if(!msg.isConnected||!confirm('현재 한판 기록과 설정을 백업 파일의 '+Object.keys(incoming).length+'개 항목으로 교체할까요? 기존 기록은 먼저 내보내 주세요.'))return;
    const previous=snapshot();
    function replace(all){
     for(const k of Object.keys(snapshot()))localStorage.removeItem(k);
     for(const [k,v] of Object.entries(all))localStorage.setItem(k,v)
    }
    try{replace(incoming)}catch{replace(previous);throw Error()}
    window.addEventListener('pagehide',()=>replace(incoming),{once:true});
    location.reload()
   }catch{msg.textContent='복원 실패 · 비밀번호, 파일 또는 저장 공간을 확인해 주세요.'}
  }
 }
 return {mount,progress,worn,monster,achieved}
})();
