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
  ['duel','도시 AI 대결','점',()=>local('cityDuelBest')]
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
    await post('/rest/v1/rpc/hall_save',{nick:nick||s.nick,scores:delta},s.access);
    s.nick=nick||s.nick;s.sent={...s.sent,...delta};save(s)
   }
   if(filter)return post('/rest/v1/rpc/hall_top',filter,s.access)
  };
  const work=()=>navigator.locks?navigator.locks.request(key,run):run();
  const result=queue.then(work);queue=result.catch(()=>{});return result
 }
 function sync(){if(enabled&&navigator.onLine)request('sync').catch(()=>{})}
 window.addEventListener('online',sync);
 function open(){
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
  game.value=games.find(([id])=>scores[id])?.[0]||'tail';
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
    const list=await request(action,action==='join'?nick:null,{board,span:span.value});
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
 return {open,sync}
})();
