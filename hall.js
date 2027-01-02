// Only a Supabase project URL and publishable key belong in this file.
const hall=(()=>{
 const url='https://efvuowspjbvwrzuiuali.supabase.co', apikey='sb_publishable_tVh0_4H6D2JXzTMhI8IvFg_bfrTM4ql';
 const enabled=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&apikey.startsWith('sb_publishable_');
 const key='publicHall1:'+url;
 const local=k=>Number(localStorage.getItem(k))||0;
 const data=k=>JSON.parse(localStorage.getItem(k)||'{}');
 const games=[
  ...['brick','road','tower','orbit','tail','city'].map((id,i)=>[id,
   ['벽돌 포격','무한 질주','타워 쌓기','궤도 탈출','꼬리 키우기','도시 꿀꺽'][i],
   ['점','m','층','개','점','점'][i],()=>local('solo61-'+i)]),
  ...['cave','jump','gravity','roof','wall','rope'].map((id,i)=>[id,challenges[i][0],'m',()=>local('distance-'+i)]),
  ['block','별빛 블록','점',()=>data('hanpan.stardrop.v1').best],
  ['timed','별빛 블록 120초','점',()=>data('hanpan.stardrop.v1').timed],
  ['reef','물고기 키우기','점',()=>reef.best()],
  ['length','물고기 최대 길이','cm',()=>data('hanpan.reef1').longest],
  ['survivor','별빛 서바이버','점',()=>survivor.best()],
  ['defense','네온 디펜스','웨이브',()=>defense.bestWave()],
  ['planet','행성 합체','점',()=>planet.best()],
  ['monster','괴수 대소동','동',()=>festival.monster()],
  ['tile','별빛 2048','타일',()=>g2048.maxTile()],
  ['blast','블록 블라스트','점',()=>blast.best()],
  ['bubble','별빛 버블','점',()=>bubble.best()],
  ['eye','눈대중 종합','%',()=>local('eye-all')],
  ['hunt','꼬리 키우기 처치','킬',()=>local('tailHuntBest')],
  ['duel','도시 AI 대결','점',()=>local('cityDuelBest')],
  ['workshop_lv','공방 최고 등급','단계',()=>Math.max(0,...(data('hanpan.workshop.v1').themes||[]).flatMap(t=>t?.seen||[]))],
  ['workshop_master','공방 마스터','점',()=>(data('hanpan.workshop.v1').themes||[]).reduce((sum,t)=>sum+(t?((t.awaken||0)*100+(t.seen?.length||0)):0),0)],
  ['sushi_lv','스시 최고 등급','단계',()=>Math.max(0,...(data('hanpan.sushi.v2').seen||[]))],
  ['sushi_serve','스시 누적 서빙','접시',()=>data('hanpan.sushi.v2').totalServed||0]
 ];
 function records(){
  const out={};
  for(const [id,,,read] of games){
   try{
    const v=Math.floor(read());
    if(v>0&&v<=2147483647&&!(id==='length'&&v>1800)&&!(id==='eye'&&v>100))out[id]=v;
   }catch{} // One damaged game save should not hide other records.
  }
  return out
 }
 async function post(path,body,token){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
  try{
   const headers={apikey,'Content-Type':'application/json'};
   if(token)headers.Authorization='Bearer '+token;
   const r=await fetch(url+path,{method:'POST',headers,body:JSON.stringify(body),signal:ctrl.signal,redirect:'error'});
   if(!r.ok)throw Error(String(r.status));
   const raw=await r.text();return raw?JSON.parse(raw):null
  }catch(err){
   const stage=path.includes('signup')?'익명 가입':path.includes('token')?'로그인 갱신':
    path.includes('hall_top')?'순위 조회':body.nick===null?'공개 기록 삭제':'기록 등록';
   const reason=/^\d{3}$/.test(err.message)?'HTTP '+err.message:
    ctrl.signal.aborted?'시간 초과':'네트워크 오류';
   throw Object.assign(new Error(stage),{hint:stage+' 실패 ('+reason+')'})
  }finally{clearTimeout(timer)}
 }
 const save=s=>localStorage.setItem(key,JSON.stringify(s));
 let queue=Promise.resolve();
 function request(action,nick,filter){
  const run=async()=>{
   const s=data(key);
   const summaryPath='/rest/v1/rpc/hall_summary';
   if(enabled&&action==='summary'&&!s.nick)return post(summaryPath,{});
   if(!enabled||(!s.nick&&action!=='join'))return;
   const scores=records(),delta={};
   for(const [id,n] of Object.entries(scores))if(n>(s.sent?.[id]||0))delta[id]=n;
   if(action==='sync'&&!Object.keys(delta).length)return;
   if(!s.access||Date.now()>s.until){
    if(s.nick&&!s.refresh)throw Error('session');
    const auth=s.refresh?await post('/auth/v1/token?grant_type=refresh_token',{refresh_token:s.refresh}):
     await post('/auth/v1/signup',{data:{}});
    if(!auth.access_token||!auth.refresh_token)throw Error('session');
    s.access=auth.access_token;s.refresh=auth.refresh_token;s.until=Date.now()+1000*(auth.expires_in-90);save(s)
   }
   if(action==='leave'){
    await post('/rest/v1/rpc/hall_save',{nick:null,scores:{}},s.access);
    localStorage.removeItem(key);return
   }
   if(action==='join'||Object.keys(delta).length){
    try{
     await post('/rest/v1/rpc/hall_save',{nick:nick||s.nick,scores:delta},s.access);
     leaders.clear();s.nick=nick||s.nick;s.sent={...s.sent,...delta};save(s)
    }catch(err){
     const core={};
     for(const [id,n] of Object.entries(delta))if(!/^(workshop|sushi)_/.test(id))core[id]=n;
     if(Object.keys(core).length!==Object.keys(delta).length&&(action==='join'||Object.keys(core).length)){
      try{
       await post('/rest/v1/rpc/hall_save',{nick:nick||s.nick,scores:core},s.access);
       leaders.clear();s.nick=nick||s.nick;s.sent={...s.sent,...core};save(s)
      }catch(e2){if(action==='join')throw e2}
     }else if(action==='join'){throw err}
    }
   }
   if(action==='summary')return post(summaryPath,{},s.access);
   if(filter)return post('/rest/v1/rpc/hall_top',filter,s.access)
  };
  const work=()=>navigator.locks?navigator.locks.request(key,run):run();
  const result=queue.then(work);queue=result.catch(()=>{});return result
 }
 // Card indices follow hub.names. A single card can host several boards.
 const byCard={
  9:['eye'],10:['cave','jump','gravity','roof','wall','rope'],13:['block','timed'],
  14:['brick'],15:['road'],16:['tower'],17:['orbit'],18:['tail','hunt'],19:['city','duel'],
  21:['monster'],22:['reef','length'],23:['survivor'],24:['defense'],25:['planet'],
  26:['tile'],27:['blast'],30:['bubble'],
  39:['workshop_lv','workshop_master'],40:['sushi_lv','sushi_serve']
 };
 let summary=[],generation=0;
 // Summary deployments use different column names. Never use my_score as the leader's score.
 function leaderOf(row){
  for(const prefix of ['top','first','leader','best','winner','champion','top1','rank1']){
   const nick=row[prefix+'_nick']||row[prefix+'_nickname']||row[prefix+'_name'];
   const points=row[prefix+'_points']??row[prefix+'_score'];
   if(nick&&points>0)return {nick,points}
  }
  if(row.nick&&row.points>0)return {nick:row.nick,points:row.points}
 }
 const leaders=new Map();
 function remember(board,list){
  const first=list.find(r=>Number(r.pos)===1);
  const leader=first?.nick&&first.points>0?{nick:first.nick,points:first.points}:null;
  leaders.set(board,{leader,until:Date.now()+60000});
  return leader
 }
 async function fillMissing(n){
  const {access,nick}=data(key);
  if(!nick||!access)return;
  const pending=summary.filter(row=>row.leader===undefined&&byBoard.has(row.game));
  async function worker(){
   while(n===generation&&pending.length){
    const row=pending.shift(),board=row.game;
    try{
     const list=await post('/rest/v1/rpc/hall_top',{board,span:'all'},access);
     if(n!==generation)return;
     row.leader=remember(board,list);
     paint()
    }catch{} // Keep the summary rank even if a detail lookup fails.
   }
  }
  await Promise.all([worker(),worker()])
 }
 const byBoard=new Set(games.map(([id])=>id));
 function paint(){
  const scores=records();
  for(const card of document.querySelectorAll('#view.hub>.card')){
   let first=false;
   for(const button of card.querySelectorAll('.hallRank')){
    const id=button.dataset.board,row=summary.find(r=>r.game===id);
    const [,title,unit]=games.find(g=>g[0]===id);
    const format=n=>n>0?Number(n).toLocaleString()+unit:'—';
    const rank=Number(row?.my_rank??row?.my_pos);
    const top=row?.leader;
    const leader=top?'1위 '+top.nick+' · '+format(top.points):'1위 —';
    const mine='내 기록 '+format(scores[id])+' · '+(rank>0?rank+'위':'순위 —')+' ›';
    button.children[0].textContent=leader;
    button.children[1].textContent=mine;
    button.setAttribute('aria-label',title+' 랭킹, '+leader+', '+mine);
    button.classList.toggle('first',rank===1);
    if(rank===1)first=true
   }
   card.classList.toggle('hallFirst',first)
  }
 }
 let previous;
 function cards(list){
  const scores=records();
  const improved=previous&&games.find(([id])=>scores[id]>(previous[id]||0));
  previous=scores;
  if(improved){
   const [id,title,unit]=improved,banner=document.createElement('div');
   banner.className='recordGold';banner.setAttribute('role','status');
   banner.textContent='★ '+title+' 최고 기록 '+scores[id].toLocaleString()+unit;
   document.body.append(banner);setTimeout(()=>banner.remove(),2400)
  }
  for(const card of list){
   const ids=byCard[hub.index(card)];
   if(!ids)continue;
   if(ids.length>2)card.classList.add('hallMulti');
   for(const id of ids){
    const button=document.createElement('button');
    button.type='button';button.className='hallRank';button.dataset.board=id;
    if(ids.length>1)button.append(games.find(g=>g[0]===id)[1]);
    button.append(document.createElement('span'),document.createElement('span'));
    button.onclick=()=>open(id);
    card.append(button)
   }
  }
  paint();sync()
 }
 async function sync(){
  const n=++generation;
  let rows=[];
  if(enabled&&navigator.onLine){
   try{rows=await request('summary')}catch{}
  }
  if(n!==generation)return;
  summary=Array.isArray(rows)?rows:[];
  for(const row of summary){
   const cached=leaders.get(row.game);
   row.leader=leaderOf(row)??(cached?.until>Date.now()?cached.leader:undefined)
  }
  paint();
  if(summary.length)await fillMissing(n)
 }
 window.addEventListener('online',sync);
 window.addEventListener('offline',sync);
 function open(selected){
  const s=data(key),scores=records();
  const boards=enabled?[...games,['champion','종합 챔피언','P']]:games;
  hub.sheet('🏆 명예의 전당',`<section id="hallBox">
  <style>
  #hallBox{color:#f6e8cc;line-height:1.55;font-size:14px}
  #hallBox select,#hallBox input{box-sizing:border-box;width:100%;border:1px solid #997953;border-radius:12px;background:#191c2c;color:white;padding:12px;font-size:16px}
  #hallBox button{min-height:44px;padding:8px 12px;font-size:14px}
  #hallBox .line{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:8px 0}
  #hallBox .item{padding:8px 4px;border-bottom:1px solid #ffffff21}
  #hallBox strong{color:#ffe08d} #hallBox .mine{color:#87fadd;background:#134044;border-radius:9px}
  #hallBox summary{cursor:pointer;padding:12px 0}
  </style>
  <select aria-label="종목">${boards.map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('')}</select>
  <div class="line"><b>내 기기 최고 기록</b><strong></strong></div>
  <div id="hallOnline" ${enabled?'':'hidden'}>
  <div class="line"><select aria-label="집계 기간"><option value="all">전체</option><option value="week">이번 주 신기록</option><option value="month">이번 달 신기록</option></select><button id="hallLoad">갱신</button></div>
  <details ${s.nick?'':'open'}><summary>온라인 참여 · 닉네임 설정</summary>
  닉네임과 이 기기의 기존 최고 기록 및 이후 신기록이 공개돼요. 익명 계정은 기기별로 다르며 앱 삭제나 데이터 초기화 시 접근을 잃을 수 있어요.
  <input aria-label="닉네임" maxlength="10" placeholder="한글·영문·숫자·밑줄 2~10자">
  <div class="line"><button id="hallJoin">동의하고 등록</button><button id="hallLeave" ${s.nick?'':'hidden'}>공개 기록 삭제</button></div>
  </details>
  <small>한국 시간 기준 등록·갱신일로 집계해요. 종합은 종목별 1~100위에 100~1점을 부여해요.</small></div>
  <p role="status"></p><div id="hallRows"></div>
  <details ${enabled?"":"open"}><summary>내 기록 전체 보기 · ${games.length}종목</summary>
  ${games.map(([id,name,u])=>'<div class="line item">'+name+'<b>'+(scores[id]?scores[id].toLocaleString()+u:'—')+'</b></div>').join('')}</details></section>`);
  const root=document.getElementById('hallBox'),q=k=>root.querySelector(k);
  const [game,span]=root.querySelectorAll('select'),rows=q('#hallRows'),status=q('p');
  q('input').value=s.nick||'';
  game.value=selected||games.find(([id])=>scores[id])?.[0]||'tail';
  let seq=0;
  async function refresh(action='load'){
   const n=++seq,board=game.value,unit=boards.find(b=>b[0]===board)[2];
   rows.replaceChildren();
   q('strong').textContent=scores[board]?scores[board].toLocaleString()+unit:'—';
   if(!enabled){status.textContent='온라인 순위 준비 중 · 이 기기 기록만 표시해요.';return}
   const nick=q('input').value.trim();
   if(action==='join'&&!/^[가-힣A-Za-z0-9_]{2,10}$/.test(nick)){status.textContent='닉네임은 한글, 영문, 숫자, 밑줄 2~10자로 입력해 줘요.';return}
   if(action==='leave'&&!confirm('서버에서 닉네임과 전체 순위를 삭제할까요? 이 기기 기록은 남아요.'))return;
   status.textContent='순위 확인 중…';
   try{
    const period=span.value;
    const list=await request(action,action==='join'?nick:null,{board,span:period});
    if(action==='leave'||action==='join')leaders.clear();
    if(list&&period==='all'&&board!=='champion')remember(board,list);
    if(action==='leave'){summary=[];paint()}
    if(action!=='load'||list)sync();
    if(n!==seq||!root.isConnected)return;
    if(action==='leave'){open();return}
    if(!list){status.textContent='닉네임을 등록하면 온라인 순위를 볼 수 있어요.';return}
    q('#hallLeave').hidden=false;q('details').open=false;
    const me=list.find(x=>x.mine);
    status.textContent=me?'내 순위 '+me.pos+'위 / '+me.total+'명 · 상위 '+Math.ceil(me.pos*100/me.total)+'%':list.length?'TOP 100 · 내 순위 없음':'아직 등록된 기록이 없어요.';
    for(const r of list){
     const el=document.createElement('div');el.className='line item'+(r.mine?' mine':'');
     el.textContent=([null,'🥇','🥈','🥉'][r.pos]||r.pos+'위')+' '+r.nick+(r.mine?' (나)':'');
     const b=document.createElement('b');b.textContent=Number(r.points).toLocaleString()+unit;el.append(b);rows.append(el)
    }
   }catch(err){if(n===seq)status.textContent=(err.hint||'온라인 연결 실패')+' · 기기 기록은 유지돼요. 잠시 후 다시 시도해 주세요.'}
  }
  game.onchange=span.onchange=q('#hallLoad').onclick=()=>refresh();
  q('#hallJoin').onclick=()=>refresh('join');q('#hallLeave').onclick=()=>refresh('leave');
  refresh()
 }
 return {open,sync,cards}
})();
