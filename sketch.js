// 마음의 도화지: local projective drawing reflection. Drawings and analyses stay on the device.
const sketch=(()=>{
 const key='sketch.v1';
 const palette=[
  ['#fff1c2','달빛 금','#ffd98e','warm'],
  ['#ff8f70','노을 산호','#ff8f70','warm'],
  ['#f472b6','장미빛','#f472b6','warm'],
  ['#7dd3fc','새벽 하늘','#7dd3fc','cool'],
  ['#818cf8','별빛 남색','#818cf8','cool'],
  ['#6ee7b7','숲의 민트','#6ee7b7','cool'],
  ['#c084fc','보라 안개','#c084fc','mystic'],
  ['#f8f4e8','하얀 분필','#f8f4e8','neutral'],
  ['#94a3b8','빗물 회색','#94a3b8','neutral'],
  ['#475569','먹빛 먹색','#94a3b8','neutral']
 ];
 const sizes=[['가는 펜',3],['보통 펜',7],['굵은 붓',14]];
 const themes=[
  {
   id:'rain',tag:'스트레스 · 대처 방식',name:'빗속의 사람',
   ask:'갑자기 비가 내리는 길 위, 그 안의 나를 자유롭게 그려 보세요.',
   hint:'졸라맨이어도 좋고 우산이나 구름만 그려도 충분해요.',
   qs:[
    ['그림 속 비는 어떤 느낌으로 내리고 있나요?',['금방 그칠 가벼운 소나기','차분히 마음을 적시는 밤비','오래 이어질 것 같은 굵은 비']],
    ['그림 속 인물은 지금 어떤 마음일까요?',['우산 아래서 안도하는 중','묵묵히 걸어가며 버티는 중','잠시 멈춰 쉬고 싶은 중']]
   ]
  },
  {
   id:'htp',tag:'간편 HTP · 안정감과 성장',name:'달빛 아래 집과 나무',
   ask:'내가 쉬고 싶은 집 한 채와, 그 곁에 서 있는 나무를 그려 보세요.',
   hint:'지붕, 문, 나뭇가지 모양에 정답은 없어요.',
   qs:[
    ['내가 그린 집은 어떤 분위기에 가깝나요?',['따뜻한 불빛이 켜진 아늑한 집','혼자 조용히 숨 고르기 좋은 집','누군가를 반갑게 기다리는 집']],
    ['집 곁의 나무는 어떤 계절을 닮았나요?',['새싹이 돋는 봄의 나무','잎이 무성한 여름의 나무','열매가 익는 가을·겨울의 나무']]
   ]
  },
  {
   id:'mandala',tag:'그림 실력 0% · 자유 추상',name:'오늘의 감정 만다라',
   ask:'원 안팎을 따라 오늘 기분과 닮은 선과 색을 자유롭게 채워 보세요.',
   hint:'점, 물결, 빗금, 동그라미 무엇이든 손이 가는 대로 그려요.',
   qs:[
    ['선을 긋는 동안 마음은 어떻게 움직였나요?',['복잡하던 생각이 차분해졌어요','답답한 감정을 바깥으로 비웠어요','작은 에너지가 다시 솟는 느낌이에요']],
    ['이 그림을 다 그린 지금, 가장 필요한 건 무엇인가요?',['아무 방해도 받지 않는 조용한 쉼','누군가의 다정한 공감과 응원','방향을 정하는 명쾌한 결단']]
   ]
  }
 ];
 let data={log:[]},saved=true;
 try{
  const raw=JSON.parse(localStorage.getItem(key)||'{}');
  if(raw&&Array.isArray(raw.log))data.log=raw.log.slice(0,24);
 }catch{}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
 }
 let page='home',themeIdx=0,strokes=[],redoUndo=0,colorIdx=0,sizeIdx=1,eraser=false,qAns=[0,0],current=null,fromLog=false,drawing=false,curStroke=null,audioCtx=null;
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const card=()=>collectionCard('sketchOpen','마음의 도화지','선과 색으로 읽어 보는 내 마음의 스케치','sketch.open()','').replace('종목 선택','그림 그리기');
 function chime(){
  if(!hub.sound())return;
  try{
   audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
   audioCtx.resume?.().catch(()=>{});
   const t=audioCtx.currentTime;
   [[440,.035,0],[554,.032,.07],[659,.03,.14]].forEach(([hz,vol,delay])=>{
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type='sine';o.frequency.setValueAtTime(hz,t+delay);
    g.gain.setValueAtTime(.0001,t+delay);g.gain.linearRampToValueAtTime(vol,t+delay+.02);
    g.gain.exponentialRampToValueAtTime(.0001,t+delay+.5);
    o.connect(g).connect(audioCtx.destination);o.start(t+delay);o.stop(t+delay+.55);
   });
  }catch{}
 }
 function drawGuide(ctx,W){
  ctx.save();
  ctx.fillStyle='#121528';ctx.fillRect(0,0,W,W);
  ctx.strokeStyle='rgba(255,217,142,0.12)';ctx.lineWidth=1.2;
  if(themeIdx===2){
   ctx.beginPath();ctx.arc(W/2,W/2,W*0.42,0,Math.PI*2);ctx.stroke();
   ctx.beginPath();ctx.arc(W/2,W/2,W*0.21,0,Math.PI*2);ctx.stroke();
   ctx.beginPath();ctx.arc(W/2,W/2,3,0,Math.PI*2);ctx.fillStyle='rgba(255,217,142,0.28)';ctx.fill();
  }else if(themeIdx===0){
   ctx.beginPath();ctx.moveTo(W*0.08,W*0.86);ctx.lineTo(W*0.92,W*0.86);ctx.stroke();
  }else{
   ctx.beginPath();ctx.moveTo(W*0.06,W*0.82);ctx.quadraticCurveTo(W*0.5,W*0.77,W*0.94,W*0.82);ctx.stroke();
  }
  ctx.restore();
 }
 function paintCanvas(canvas){
  if(!canvas)return;
  const ctx=canvas.getContext('2d'),W=canvas.width;
  drawGuide(ctx,W);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const s of strokes){
   if(!s.pts.length)continue;
   ctx.save();
   ctx.strokeStyle=s.er?'#121528':s.col;
   ctx.lineWidth=s.sz;
   ctx.beginPath();
   if(s.pts.length===1){
    ctx.fillStyle=ctx.strokeStyle;ctx.arc(s.pts[0][0],s.pts[0][1],s.sz/2,0,Math.PI*2);ctx.fill();
   }else{
    ctx.moveTo(s.pts[0][0],s.pts[0][1]);
    for(let i=1;i<s.pts.length-1;i++){
     const mx=(s.pts[i][0]+s.pts[i+1][0])/2,my=(s.pts[i][1]+s.pts[i+1][1])/2;
     ctx.quadraticCurveTo(s.pts[i][0],s.pts[i][1],mx,my);
    }
    const last=s.pts[s.pts.length-1];
    ctx.lineTo(last[0],last[1]);
    ctx.stroke();
   }
   ctx.restore();
  }
 }
 function analyze(){
  const W=480;
  const active=strokes.filter(s=>!s.er&&s.pts.length);
  let minX=W,maxX=0,minY=W,maxY=0,totalLen=0,turns=0,segs=0;
  const famCount={warm:0,cool:0,mystic:0,neutral:0};
  let sumX=0,sumY=0,ptN=0;
  for(const s of active){
   const fam=(palette.find(p=>p[0]===s.col)||['','','','neutral'])[3];
   famCount[fam]+=s.pts.length;
   for(let i=0;i<s.pts.length;i++){
    const [x,y]=s.pts[i];
    if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
    sumX+=x;sumY+=y;ptN++;
    if(i>0){
     const dx=x-s.pts[i-1][0],dy=y-s.pts[i-1][1];
     totalLen+=Math.hypot(dx,dy);segs++;
     if(i>1){
      const dx0=s.pts[i-1][0]-s.pts[i-2][0],dy0=s.pts[i-1][1]-s.pts[i-2][1];
      const dot=dx*dx0+dy*dy0,m1=Math.hypot(dx,dy),m0=Math.hypot(dx0,dy0);
      if(m1>2&&m0>2&&dot/(m1*m0)<0.65)turns++;
     }
    }
   }
  }
  const areaPct=ptN?Math.min(100,Math.max(4,Math.round(((maxX-minX)*(maxY-minY))/(W*W)*100))):10;
  const cx=ptN?sumX/ptN/W:0.5,cy=ptN?sumY/ptN/W:0.5;
  const avgLen=active.length?Math.round(totalLen/active.length):0;
  const turnRatio=segs?turns/segs:0;
  const topFam=Object.entries(famCount).sort((a,b)=>b[1]-a[1])[0][0];
  const colorLabel={warm:'따뜻한 난색',cool:'차분한 한색',mystic:'신비로운 보라빛',neutral:'담백한 무채색'}[topFam];
  const lineLabel=turnRatio>0.22?'또렷한 직선·각진 결':avgLen>180?'유연하게 이어지는 긴 호흡':'섬세하게 끊어 그리는 관찰형';
  const spaceDesc=areaPct>=45
   ?`도화지의 ${areaPct}%를 넓게 채워, 지금 마음속에 표현하고 싶은 에너지와 자기 주장이 비교적 시원하게 뻗어 나온 구도예요.`
   :areaPct>=18
   ?`도화지의 ${areaPct}% 정도로 적당한 여백을 남기며 균형을 잡았어요. 주변 상황과 내 페이스를 함께 살피는 안정적인 거리감이 느껴집니다.`
   :`도화지의 ${areaPct}% 영역에 아담하게 모여 있어, 바깥으로 크게 드러내기보다 내 안의 안전한 공간에서 조용히 에너지를 지키는 모습이에요.`;
  const posDesc=cy<0.42
   ?'시선이 위쪽에 머물러 있어 현실적인 계산보다 이상·상상·앞날의 가능성을 많이 떠올리고 있어요.'
   :cy>0.62
   ?'무게중심이 아래쪽에 안정적으로 놓여 있어, 당장 발을 디딜 현실적 기반과 실질적인 안정을 중시하는 상태입니다.'
   :(cx<0.42?'중심에서 왼쪽 편에 손이 많이 머물러, 지나온 기억이나 내면의 감정을 조용히 되짚는 흐름이 보입니다.':
     cx>0.58?'중심에서 오른쪽 편으로 시선이 열려 있어, 앞으로 다가올 일이나 바깥과의 연결을 바라보는 상태예요.':
     '중심부에 고르게 자리 잡아, 지금의 내 상태를 스스로 차분히 붙잡으려는 중심감이 돋보입니다.');
  const rhythmDesc=`총 ${active.length}번의 획이 ${lineLabel}로 이어졌어요. `+(
   turnRatio>0.22
    ?'방향이 또렷하게 꺾이는 선이 많아, 모호한 상태를 정리하고 분명한 기준을 세우고 싶은 긴장감과 결단력이 묻어납니다.'
    :avgLen>180
    ?'한 번 잡은 선을 길고 부드럽게 이어 간 편이라, 감정의 흐름을 자연스럽게 풀어내며 유연하게 적응하려는 힘이 보입니다.'
    :'짧은 획을 여러 번 나누어 쌓아 올려, 서두르기보다 하나씩 확인하며 신중하게 마음을 다지는 섬세함이 느껴져요.'
  )+(redoUndo>=2?` 중간에 ${redoUndo}번 고쳐 그린 흔적은 더 잘 맞추고 싶은 신중함과 자기 점검의 마음이에요.`:'');
  const colorDesc={
   warm:'따뜻한 금빛·산호색 계열이 중심을 이루어, 관계나 일에서 온기와 생기를 되찾고 싶은 마음이 살아 있어요.',
   cool:'시원한 하늘·민트·남색 계열이 중심을 이루어, 복잡하던 머릿속을 차분히 식히고 명료함을 되찾으려는 상태입니다.',
   mystic:'보라빛 계열이 두드러져, 겉으로 보이는 사실 너머의 의미와 직관, 감수성이 깊어진 시간을 지나고 있어요.',
   neutral:'담백한 무채색 위주로 절제해 표현하여, 화려함보다 본질과 담담한 객관성을 지키고 싶은 마음이 보입니다.'
  }[topFam];
  const th=themes[themeIdx];
  const titleMap={
   'rain_warm':'비 구름 아래 따뜻한 등불을 켠 수호자',
   'rain_cool':'빗소리를 들으며 숨을 고르는 차분한 산책자',
   'rain_mystic':'안개 낀 빗길에서 직관을 믿는 사색가',
   'rain_neutral':'비바람 속에서도 중심을 지키는 단단한 여행자',
   'htp_warm':'창가에 온기를 밝히고 뿌리를 내리는 건축가',
   'htp_cool':'맑은 밤공기 아래 고요한 정원을 가꾸는 숲지기',
   'htp_mystic':'달빛 아래 비밀의 정원을 품은 이야기꾼',
   'htp_neutral':'담백한 선으로 내일을 설계하는 정직한 기록자',
   'mandala_warm':'내면의 온기를 원 안에 피워 올린 발화자',
   'mandala_cool':'흩어진 마음을 고요한 파동으로 모은 조율자',
   'mandala_mystic':'보라빛 별자리로 마음을 엮는 직관의 화가',
   'mandala_neutral':'비움과 채움의 균형을 찾는 미니멀리스트'
  };
  const q0Text=th.qs[0][1][qAns[0]],q1Text=th.qs[1][1][qAns[1]];
  const storyDesc=`‘${th.name}’ 주제에서 당신은 그림 속 장면을 “${q0Text}”, 그리고 “${q1Text}”로 바라보았어요. `+(
   themeIdx===0?'지금 마주한 부담을 피하기보다 나만의 리듬으로 감당하고 있는 상태이니, 오늘 밤에는 스스로에게 잠깐 우산을 접고 쉴 틈을 허락해 주세요.':
   themeIdx===1?'내 삶에서 편안히 기댈 수 있는 공간과 꾸준히 자라나는 힘을 동시에 바라고 있어요. 오늘 내 방이나 책상 한 칸을 정돈하는 작은 행동이 큰 안정감을 줄 거예요.':
   '손끝을 따라 선을 긋는 짧은 시간만으로도 마음의 소음이 한결 정리되었습니다. 오늘 하루는 방금 느낀 그 호흡의 속도를 기억하며 움직여 보세요.'
  );
  const tmp=document.createElement('canvas');tmp.width=480;tmp.height=480;paintCanvas(tmp);
  const c=document.createElement('canvas');c.width=240;c.height=240;
  c.getContext('2d').drawImage(tmp,0,0,240,240);
  const entry={
   theme:themeIdx,title:titleMap[`${th.id}_${topFam}`]||'고요한 밤의 스케치북',
   areaPct,lineLabel,colorLabel,
   space:`${spaceDesc} ${posDesc}`,rhythm:rhythmDesc,color:colorDesc,story:storyDesc,
   thumb:c.toDataURL('image/png'),date:Date.now()
  };
  current=entry;fromLog=false;
  data.log=[entry,...data.log].slice(0,24);
  save();chime();hub.buzz?.(15);
 }
 function lobby(){
  const rec=data.log.length?`<button type="button" class="sk-link" data-go="log">내 화첩 기록 보기 (${data.log.length}점) ›</button>`:'';
  return `<div class="sk-banner">
   <small>제5장 · 마음의 화첩</small>
   <h1>마음의 도화지</h1>
   <p>잘 그리려 하지 않아도 괜찮아요. 선의 속도와 구도, 색채의 온도로 지금 내 마음의 풍경을 읽어 봅니다.</p>
   <img class="sk-emblem" src="sketch.svg" alt="">
  </div>
  <h2>어떤 도화지를 펼칠까요?</h2>
  <div class="sk-themes">${themes.map((t,i)=>`<button type="button" class="sk-theme" data-theme="${i}"><small>${t.tag}</small><b>${t.name}</b><span>${t.ask}</span></button>`).join('')}</div>
  ${rec}
  <p class="sk-fine">그린 그림과 분석 기록은 기기 안에만 남고 외부로 전송되지 않습니다.</p>`;
 }
 function studio(){
  const t=themes[themeIdx];
  return `<small>${t.name} · 1단계 그림 그리기</small>
  <h2>${t.ask}</h2>
  <p>${t.hint}</p>
  <div class="sk-padWrap"><canvas id="skCanvas" width="480" height="480" aria-label="마음의 도화지 캔버스"></canvas></div>
  <div class="sk-tools">
   <div class="sk-colors">${palette.map((c,i)=>`<button type="button" data-col="${i}" aria-label="${c[1]}" aria-pressed="${!eraser&&colorIdx===i}" style="background:${c[0]}"></button>`).join('')}</div>
   <div class="sk-sizes">
    ${sizes.map((s,i)=>`<button type="button" data-sz="${i}" aria-pressed="${!eraser&&sizeIdx===i}">${s[0]}</button>`).join('')}
    <button type="button" data-eraser aria-pressed="${eraser}">지우개</button>
   </div>
  </div>
  <div class="sk-row">
   <button type="button" data-undo ${strokes.length?'':'disabled'}>되돌리기</button>
   <button type="button" data-clear ${strokes.length?'':'disabled'}>지우기</button>
   <button type="button" class="sk-gold" data-next ${strokes.some(s=>!s.er)?'':'disabled'}>다음 · 마음 읽기 ›</button>
  </div>`;
 }
 function questions(){
  const t=themes[themeIdx];
  return `<small>${t.name} · 2단계 그림 속 단서</small>
  <h1>방금 그린 그림을 바라보며</h1>
  <p>두 가지만 가볍게 고르면 그림 지표와 함께 더 깊이 읽어 드려요.</p>
  ${t.qs.map(([q,opts],qi)=>`<section class="sk-q"><b>${qi+1}. ${q}</b><div class="sk-opts">${opts.map((o,oi)=>`<button type="button" class="sk-opt" data-q="${qi}" data-o="${oi}" aria-pressed="${qAns[qi]===oi}">${o}</button>`).join('')}</div></section>`).join('')}
  <button type="button" class="sk-gold" style="width:100%" data-analyze>심리 분석 보기 ✦</button>`;
 }
 function result(){
  const r=current||data.log[0];
  if(!r)return lobby();
  const th=themes[r.theme]||themes[0];
  return `<small>${th.name} · ${new Date(r.date).toLocaleDateString('ko-KR')}</small>
  <h1>${esc(r.title)}</h1>
  <img class="sk-preview" src="${r.thumb}" alt="내가 그린 마음의 도화지">
  <div class="sk-metrics"><span>채움 ${r.areaPct}%</span><span>${esc(r.lineLabel)}</span><span>${esc(r.colorLabel)}</span></div>
  <div class="sk-card"><small>01 · 공간의 시선</small><h3>에너지의 방향과 여백</h3><p>${esc(r.space)}</p></div>
  <div class="sk-card"><small>02 · 선의 리듬</small><h3>마음의 호흡과 신중함</h3><p>${esc(r.rhythm)}</p></div>
  <div class="sk-card"><small>03 · 색채의 온도</small><h3>지금 머무는 감정의 결</h3><p>${esc(r.color)}</p></div>
  <div class="sk-card"><small>04 · 그림 속 이야기</small><h3>오늘의 돌봄 한 마디</h3><p>${esc(r.story)}</p></div>
  <div class="sk-row">
   <button type="button" class="sk-gold" data-save>엽서 저장</button>
   <button type="button" data-share>공유하기</button>
  </div>
  <p id="sk-status" role="status"></p>
  <div class="sk-row">
   <button type="button" data-again>새 그림 그리기</button>
   <button type="button" data-go="log">내 화첩 (${data.log.length})</button>
  </div>
  ${fromLog?'<button type="button" class="sk-link" data-remove>이 그림 기록 삭제</button>':''}
  <p class="sk-fine">자기 이해를 돕기 위한 감성 스케치 분석이며 의학적 진단을 대신하지 않습니다.</p>`;
 }
 function gallery(){
  if(!data.log.length)return '<section><h2>화첩이 비어 있어요</h2><p>첫 번째 마음의 그림을 그려 보세요.</p><button type="button" class="sk-gold" data-go="home">도화지 펼치기</button></section>';
  return `<h2>내 화첩 · ${data.log.length}점</h2>
   ${data.log.map((r,i)=>`<button type="button" data-record="${i}"><img src="${r.thumb}" alt=""><span><b>${esc(r.title)}</b><small>${themes[r.theme]?.name||'스케치'} · ${new Date(r.date).toLocaleDateString('ko-KR')}</small></span></button>`).join('')}
   <button type="button" class="sk-link" data-go="home">새 그림 그리러 가기 ›</button>`;
 }
 async function poster(r){
  const c=document.createElement('canvas');c.width=900;c.height=1200;
  const g=c.getContext('2d'),bg=g.createLinearGradient(0,0,0,1200);
  bg.addColorStop(0,'#13152c');bg.addColorStop(.55,'#251f42');bg.addColorStop(1,'#111326');
  g.fillStyle=bg;g.fillRect(0,0,900,1200);
  g.strokeStyle='rgba(255,217,142,0.45)';g.lineWidth=3;g.strokeRect(46,46,808,1108);
  g.textAlign='center';
  g.fillStyle='#ffd98e';g.font='700 28px sans-serif';g.fillText('한판   ✦   마음의 도화지',450,118);
  g.fillStyle='#fff3d4';g.font='700 40px serif';g.fillText(r.title,450,192,780);
  const img=new Image();
  await new Promise(res=>{img.onload=res;img.onerror=res;img.src=r.thumb});
  g.fillStyle='#121528';g.fillRect(210,240,480,480);
  g.drawImage(img,210,240,480,480);
  g.strokeStyle='rgba(255,217,142,0.55)';g.lineWidth=2;g.strokeRect(210,240,480,480);
  g.fillStyle='#ffe6b3';g.font='600 26px sans-serif';
  g.fillText(`채움 ${r.areaPct}%  ·  ${r.lineLabel}  ·  ${r.colorLabel}`,450,775,780);
  g.fillStyle='#dcd5ec';g.font='500 27px sans-serif';
  const words=r.story.split(' '),lines=[];let cur='';
  for(const w of words){if((cur+' '+w).trim().length>26){lines.push(cur.trim());cur=w}else cur=(cur+' '+w).trim()}
  if(cur)lines.push(cur);
  lines.slice(0,5).forEach((ln,i)=>g.fillText(ln,450,845+i*44,760));
  g.fillStyle='#a89dc8';g.font='600 24px sans-serif';g.fillText('dizany.github.io/hanpan-web/',450,1115);
  return c;
 }
 async function send(share){
  const status=document.getElementById('sk-status'),r=current||data.log[0];
  if(!r)return;
  try{
   const c=await poster(r);
   if(location.href.startsWith('file:///android_asset/')){
    window.prompt(share?'sketch-share':'sketch-save',c.toDataURL().split(',')[1]);return;
   }
   const blob=await new Promise(res=>c.toBlob(res,'image/png'));
   const file=new File([blob],'Hanpan-Sketch.png',{type:'image/png'});
   if(share&&navigator.share){
    if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:r.title});
    else await navigator.share({text:'마음의 도화지 · '+r.title,url:'https://dizany.github.io/hanpan-web/'});
   }else{
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    status.textContent=share?'이미지를 내려받아 공유해 주세요.':'엽서 이미지를 저장했어요.';
   }
  }catch(e){status.textContent=e.name==='AbortError'?'공유를 취소했어요.':'이미지를 내보내지 못했어요.'}
 }
 function bindCanvas(canvas){
  if(!canvas)return;
  paintCanvas(canvas);
  const pos=e=>{
   const r=canvas.getBoundingClientRect();
   return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height];
  };
  canvas.onpointerdown=e=>{
   e.preventDefault();canvas.setPointerCapture?.(e.pointerId);
   drawing=true;
   curStroke={pts:[pos(e)],col:palette[colorIdx][0],sz:eraser?sizes[sizeIdx][1]*2.4:sizes[sizeIdx][1],er:eraser};
   strokes.push(curStroke);
   paintCanvas(canvas);
  };
  canvas.onpointermove=e=>{
   if(!drawing||!curStroke)return;
   const p=pos(e),last=curStroke.pts[curStroke.pts.length-1];
   if(Math.hypot(p[0]-last[0],p[1]-last[1])>=2){
    curStroke.pts.push(p);paintCanvas(canvas);
   }
  };
  const end=()=>{
   if(!drawing)return;
   drawing=false;curStroke=null;
   const root=view.firstElementChild;
   if(root){
    const has=strokes.length>0,hasInk=strokes.some(s=>!s.er);
    root.querySelector('[data-undo]')?.toggleAttribute('disabled',!has);
    root.querySelector('[data-clear]')?.toggleAttribute('disabled',!has);
    root.querySelector('[data-next]')?.toggleAttribute('disabled',!hasInk);
   }
  };
  canvas.onpointerup=end;canvas.onpointercancel=end;
 }
 function render(next){
  page=next;drawing=false;curStroke=null;
  const body=({home:lobby,draw:studio,ask:questions,result,log:gallery})[page]();
  view.innerHTML=`<div id="sketch"><nav><button type="button" data-back>‹ ${page==='home'?'한판':'뒤로'}</button><strong>✦ 마음의 도화지</strong><span></span></nav>${saved?'':'<p>저장 공간이 부족해 화첩이 남지 않을 수 있어요.</p>'}${body}</div>`;
  const root=view.firstElementChild;
  if(page==='draw')bindCanvas(root.querySelector('#skCanvas'));
  root.onclick=handle;
  window.scrollTo(0,0);
 }
 function back(){
  if(page==='home'){home()}
  else if(page==='ask')render('draw');
  else if(page==='result'&&fromLog)render('log');
  else render('home');
  return true;
 }
 function handle(e){
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if('back' in d)return back();
  if('theme' in d){themeIdx=+d.theme;strokes=[];redoUndo=0;qAns=[0,0];eraser=false;render('draw');return}
  if('col' in d){colorIdx=+d.col;eraser=false;render('draw');return}
  if('sz' in d){sizeIdx=+d.sz;eraser=false;render('draw');return}
  if('eraser' in d){eraser=!eraser;render('draw');return}
  if('undo' in d){if(strokes.length){strokes.pop();redoUndo++;render('draw')}return}
  if('clear' in d){strokes=[];redoUndo++;render('draw');return}
  if('next' in d){render('ask');return}
  if('q' in d){qAns[+d.q]=+d.o;render('ask');return}
  if('analyze' in d){analyze();render('result');return}
  if(d.go)return render(d.go);
  if('again' in d){strokes=[];redoUndo=0;render('draw');return}
  if('record' in d){current=data.log[+d.record];fromLog=true;render('result');return}
  if('remove' in d){data.log=data.log.filter(x=>x!==current);save();render('log');return}
  if('save' in d||'share' in d)send('share' in d);
 }
 function open(){screen='sketch';view.className='sketch-view';render('home')}
 return {card,open,back,playing:()=>false,count:()=>data.log.length};
})();
