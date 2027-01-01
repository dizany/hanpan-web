// 마음의 도화지: local projective drawing reflection. Drawings and analyses stay on the device.
const sketch=(()=>{
 const key='sketch.v1';
 const palette=[
  ['#fff1c2','달빛 금','#ffd98e','warm'],
  ['#ff6b6b','선홍빛','#ff6b6b','warm'],
  ['#ff9f43','노을 주황','#ff9f43','warm'],
  ['#f472b6','장미빛','#f472b6','warm'],
  ['#fde047','햇살 노랑','#fde047','warm'],
  ['#4ade80','풀잎 초록','#4ade80','cool'],
  ['#2dd4bf','숲의 민트','#2dd4bf','cool'],
  ['#38bdf8','새벽 하늘','#38bdf8','cool'],
  ['#6366f1','별빛 남색','#6366f1','cool'],
  ['#a855f7','보라 안개','#a855f7','mystic'],
  ['#f8f4e8','하얀 분필','#f8f4e8','neutral'],
  ['#94a3b8','빗물 회색','#94a3b8','neutral'],
  ['#334155','먹빛 먹색','#94a3b8','neutral']
 ];
 function classifyHex(hex){
  const found=palette.find(p=>p[0].toLowerCase()===String(hex).toLowerCase());
  if(found)return found[3];
  const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex||'');
  if(!m)return 'neutral';
  const r=parseInt(m[1],16)/255,g=parseInt(m[2],16)/255,b=parseInt(m[3],16)/255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
  if(d<0.12||l<0.12||l>0.93)return 'neutral';
  let h=max===r?(g-b)/d+(g<b?6:0):max===g?(b-r)/d+2:(r-g)/d+4;
  h*=60;
  if(h>=255&&h<330)return 'mystic';
  if(h>=85&&h<255)return 'cool';
  return 'warm';
 }
 function hslToHex(h,s,l){
  s/=100;l/=100;
  const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l);
  const f=n=>Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1))))).toString(16).padStart(2,'0');
  return `#${f(0)}${f(8)}${f(4)}`;
 }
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
 let page='home',themeIdx=0,strokes=[],redoUndo=0,colorIdx=0,customColor=null,pickerOpen=false,sizeIdx=1,eraser=false,qAns=[0,0],current=null,fromLog=false,drawing=false,curStroke=null,audioCtx=null;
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
  let upperPts=0,lowerPts=0,leftPts=0,rightPts=0,centerPts=0,outerPts=0;
  let rainStreaks=0,wideArches=0,detailStrokes=0,szSum=0;
  const famCount={warm:0,cool:0,mystic:0,neutral:0};
  const usedColors=new Set();
  let sumX=0,sumY=0,ptN=0;
  for(const s of active){
   usedColors.add(s.col);szSum+=s.sz;
   const fam=classifyHex(s.col);
   famCount[fam]+=s.pts.length;
   let sMinX=W,sMaxX=0,sMinY=W,sMaxY=0,sLen=0;
   for(let i=0;i<s.pts.length;i++){
    const [x,y]=s.pts[i];
    if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
    if(x<sMinX)sMinX=x;if(x>sMaxX)sMaxX=x;if(y<sMinY)sMinY=y;if(y>sMaxY)sMaxY=y;
    sumX+=x;sumY+=y;ptN++;
    if(y<W*0.44)upperPts++;else if(y>W*0.62)lowerPts++;
    if(x<W*0.48)leftPts++;else rightPts++;
    const dist=Math.hypot(x-W/2,y-W/2);
    if(dist<W*0.21)centerPts++;else if(dist>W*0.26)outerPts++;
    if(i>0){
     const dx=x-s.pts[i-1][0],dy=y-s.pts[i-1][1];
     const seg=Math.hypot(dx,dy);
     totalLen+=seg;sLen+=seg;segs++;
     if(i>1){
      const dx0=s.pts[i-1][0]-s.pts[i-2][0],dy0=s.pts[i-1][1]-s.pts[i-2][1];
      const dot=dx*dx0+dy*dy0,m1=seg,m0=Math.hypot(dx0,dy0);
      if(m1>2&&m0>2&&dot/(m1*m0)<0.65)turns++;
     }
    }
   }
   const sw=sMaxX-sMinX,sh=sMaxY-sMinY;
   if(sLen<75)detailStrokes++;
   if(sMinY<W*0.58&&sh>12&&sLen<135&&sh>=sw*1.1)rainStreaks++;
   if(sMinY<W*0.62&&sw>46&&sw>=sh*1.35)wideArches++;
  }
  const areaPct=ptN?Math.min(100,Math.max(4,Math.round(((maxX-minX)*(maxY-minY))/(W*W)*100))):10;
  const cx=ptN?sumX/ptN/W:0.5,cy=ptN?sumY/ptN/W:0.5;
  const avgLen=active.length?Math.round(totalLen/active.length):0;
  const avgSz=active.length?szSum/active.length:7;
  const turnRatio=segs?turns/segs:0;
  const topFam=Object.entries(famCount).sort((a,b)=>b[1]-a[1])[0][0];
  const colorCount=usedColors.size||1;
  const colorLabel={warm:'따뜻한 난색',cool:'차분한 한색',mystic:'신비로운 보라빛',neutral:'담백한 무채색'}[topFam];
  const lineLabel=turnRatio>0.22?'또렷한 직선·각진 결':avgLen>180?'유연하게 이어지는 긴 호흡':'섬세하게 끊어 그리는 관찰형';
  const th=themes[themeIdx];
  const q0Text=th.qs[0][1][qAns[0]],q1Text=th.qs[1][1][qAns[1]];
  let leadReading='',cards=[];
  if(themeIdx===0){
   const smallSelf=areaPct<24,bigSelf=areaPct>=46;
   const heavyRain=rainStreaks>=4||upperPts>ptN*0.42;
   const hasShield=wideArches>=1||qAns[1]===0;
   leadReading=`이 그림을 처음 마주했을 때 가장 먼저 읽히는 건, 당신이 지금 겪고 있는 현실적인 부담을 “겉으로는 무덤덤하게 넘기면서도 속으로는 꽤 오래 곱씹고 있다”는 점이에요. `
    +(smallSelf
      ?`특히 도화지 전체에서 그림이 차지하는 비중이 ${areaPct}%로 작고 조심스럽게 모여 있어, 요즘 스스로를 조금 낮추거나 눈치를 보며 조용히 위축되는 순간이 있었을 가능성이 큽니다. `
      :bigSelf
      ?`도화지의 ${areaPct}%를 과감하게 채운 구도를 보면, 힘든 상황 앞에서도 쉽게 주저앉지 않고 자기 존재감을 지키려는 의지가 강하게 살아 있어요. `
      :`도화지의 ${areaPct}%를 균형 있게 사용한 걸 보면, 감정에 휩쓸리기보다 상황을 한 발 떨어져 관리하려는 냉정함이 돋보입니다. `)
    +(hasShield
      ?`게다가 상단에 우산이나 지붕처럼 자신을 감싸는 방어막(${wideArches}개)과 “${q1Text}”이라는 시선이 겹쳐 있어, 나만의 피난처와 대처 기준만큼은 분명히 쥐고 있는 사람입니다. `
      :`반면 비를 가려 주는 뚜렷한 보호막보다 인물이 비를 직접 맞는 구도에 가까워, 요즘은 “누군가 날 좀 챙겨줬으면” 하는 막연한 피로감이 쌓여 있을 수 있어요. `)
    +`결국 이 그림은 당신이 약해서 흔들리는 게 아니라, “${q0Text}” 같은 상황 속에서도 끝까지 내 리듬을 잃지 않으려 애쓰고 있다는 솔직한 내면의 기록입니다.`;
   cards=[
    ['근거 01 · 인물의 크기와 존재감',
     smallSelf?'조심스러운 자기 축소 · 내면의 위축':bigSelf?'당당한 자기 주장 · 버티는 힘':'균형 잡힌 자아 거리감',
     `근거: 그림이 도화지의 ${areaPct}%만 차지하고 중심(${cy>0.58?'하단':'중앙'})에 모였습니다. `
     +(smallSelf?'투사 검사에서 인물을 작게 그릴수록 현재 자신감이 살짝 내려앉았거나, 타인의 시선 앞에서 조심스럽고 소심해지는 심리·우울감이 반영되곤 해요. 오늘은 스스로를 너무 작게 평가하지 마세요.':
       bigSelf?'인물과 구조물을 크게 배치한 건 압박 속에서도 내 자리를 뺏기지 않겠다는 강한 자기 확신과 돌파 의지를 뜻합니다.':'과하게 위축되지도, 과장되지도 않은 크기라 지금 자신의 한계와 힘을 비교적 객관적으로 바라보고 있어요.')],
    ['근거 02 · 비의 기세와 스트레스 밀도',
     heavyRain?'압박감의 체감 · 예민해진 레이더':'감당 가능한 긴장 · 잔잔한 여운',
     `근거: 상단 영역 점유율 ${Math.round(upperPts/Math.max(1,ptN)*100)}%와 빗줄기·사선 획 ${rainStreaks}개, 그리고 “${q0Text}” 선택이 결합되었습니다. `
     +(heavyRain?'상단에 선과 빗줄기가 몰릴수록 머릿속에서 해야 할 일과 걱정이 동시에 쏟아지는 스트레스 체감도가 높다는 신호예요.':'빗줄기가 과하게 화면을 뒤덮지 않아, 지금 겪는 불편함은 충분히 내 힘으로 소화할 수 있는 범위 안에 있어요.')],
    ['근거 03 · 우산과 보호막(방어 자원)',
     hasShield?'스스로를 지키는 단단한 방어막':'맨몸으로 맞서는 솔직함·피로 누적',
     `근거: 상중단 보호 아치/덮개 획 ${wideArches}개와 인물 심리(“${q1Text}”)에서 도출했습니다. `
     +(hasShield?'위쪽을 덮어 주는 호나 지붕 형태의 선은 현실에서 나를 보호하는 취미, 원칙, 혹은 믿을 만한 사람이 작동하고 있다는 든든한 근거예요.':'뚜렷한 가림막 없이 비 속에 서 있다는 건, 문제를 피하지 않고 정면으로 부딪치는 용기이자 동시에 휴식이 절실하다는 신호입니다.')],
    ['근거 04 · 필압(굵기)과 색채의 숨은 뜻',
     `${colorLabel} · ${avgSz>=9?'강한 에너지':'섬세한 터치'}`,
     `근거: 평균 선 굵기 ${avgSz.toFixed(1)}px, 총 ${active.length}획(${colorCount}색, ${colorLabel})을 사용했습니다. `
     +(avgSz>=9?'굵은 선은 억눌렸던 감정을 속 시원히 밖으로 내보내고 싶은 욕구가 크다는 뜻이며, ':'가늘고 정교한 선은 작은 변화에도 민감하게 반응하는 섬세한 기질을 뜻하며, ')
     +{warm:'따뜻한 난색 선택은 관계 속에서 온기와 위로를 갈망하고 있음을 보여 줍니다.',cool:'차분한 한색 선택은 복잡한 감정을 이성적으로 식히고 싶어 하는 마음을 비춥니다.',mystic:'보라빛 계열은 직관과 감수성이 예민하게 열려 있음을 뜻해요.',neutral:'무채색 절제는 감정을 드러내기보다 담담히 상황을 정리하려는 태도입니다.'}[topFam]]
   ];
  }else if(themeIdx===1){
   const lushTree=upperPts>ptN*0.36||detailStrokes>=4||active.length>=10;
   const bigHouse=areaPct>=42||wideArches>=2;
   const rightHeavy=rightPts>leftPts*1.25,leftHeavy=leftPts>rightPts*1.25;
   leadReading=`집과 나무 그림은 내가 세상에서 ‘어디에 기대고(집), 앞으로 얼마나 뻗어 나가고 싶은지(나무)’를 가장 솔직하게 드러내는 창문이에요. `
    +(lushTree
      ?`당신의 그림을 보면 상단과 가지·잎 영역에 손이 여러 번 머물며(${detailStrokes}개의 세밀한 획, 총 ${active.length}획) 풍성하게 채워졌는데, 이는 지금 마음속에 이루고 싶은 목표와 욕심, 그리고 더 많은 인정과 성취를 얻고 싶다는 성장 에너지가 아주 크게 꿈틀대고 있다는 뜻입니다! `
      :`반면 전체적으로 군더더기 없이 담백하고 정갈한 선(${active.length}획)으로 그려져, 지금은 욕심을 넓히기보다 정말 필요한 것 몇 가지만 남기고 내실을 다지고 싶어 하는 상태예요. `)
    +(bigHouse
      ?`동시에 화면의 ${areaPct}%를 안정적으로 채운 구도와 “${q0Text}”라는 이미지가 겹쳐, 흔들리지 않는 내 편과 따뜻한 보금자리에 대한 애착이 매우 강하게 읽힙니다. `
      :`집과 나무가 비교적 아담하게(${areaPct}%) 자리 잡아, 바깥으로 크게 과시하기보다 나만의 조용한 울타리 안에서 평온을 지키려는 성향이 뚜렷합니다. `)
    +`“${q1Text}”을 떠올린 지금, 당신은 현실적인 안정감과 미래를 향한 확장 욕구 사이에서 균형을 맞추며 다음 계절을 준비하고 있습니다.`;
   cards=[
    ['근거 01 · 나무의 수관과 잎의 밀도',
     lushTree?'풍성한 수관 · 큰 성취욕과 확장 욕구':'단출한 가지 · 절제와 내면 휴식',
     `근거: 상단(수관) 점유율 ${Math.round(upperPts/Math.max(1,ptN)*100)}%, 세부 획 ${detailStrokes}개, 총 ${active.length}획이 관찰되었습니다. `
     +(lushTree?'HTP 해석에서 나무가 크고 잎·가지 획이 많을수록 하고 싶은 일도 많고 욕심과 생활 에너지가 넘치며, 타인과의 교류에서 존재감을 드러내고 싶어 하는 심리가 강합니다.':
       '가지와 잎을 간결하게 그린 건 불필요한 인간관계나 감정 소모를 줄이고, 지금 꼭 지켜야 할 에너지부터 아끼려는 방어적 지혜를 뜻해요.')],
    ['근거 02 · 집의 크기와 마음의 문',
     bigHouse?'넓고 안락한 보금자리 · 소속감 갈망':'아담한 성채 · 독립성과 경계 유지',
     `근거: 전체 점유율 ${areaPct}%, 지붕·틀 가로 획 ${wideArches}개 및 집 분위기(“${q0Text}”)를 반영했습니다. `
     +(bigHouse?'집의 비중이 크고 디테일이 있을수록 가정·팀·가까운 관계에서 따뜻한 교류와 심리적 안전을 중요하게 여깁니다.':
       '집을 작고 단정하게 그린 건 타인에게 내 속내를 쉽게 다 열어 보이기보다, 검증된 몇 사람에게만 문을 여는 신중함을 보여 줍니다.')],
    ['근거 03 · 좌우 배치와 시간의 시선',
     rightHeavy?'미래·바깥을 향한 전진 시선':leftHeavy?'과거·내면을 되짚는 회고 시선':'현재에 뿌리내린 균형감',
     `근거: 좌측 획 비율 ${Math.round(leftPts/Math.max(1,ptN)*100)}% 대 우측 비율 ${Math.round(rightPts/Math.max(1,ptN)*100)}%로 분포했습니다. `
     +(rightHeavy?'도화지 오른쪽에 무게가 실릴수록 다가올 계획, 새로운 출발, 미래에 대한 기대가 큽니다.':
       leftHeavy?'왼쪽에 무게가 실릴수록 지나온 기억, 익숙한 기준, 마음의 안전지대를 먼저 확인하려는 경향이 강해요.':
       '좌우가 고르게 배치되어 과거의 경험과 앞날의 계획 사이에서 균형을 잘 잡고 있어요.')],
    ['근거 04 · 계절감과 색채가 말하는 욕망',
     `${colorLabel} · ${colorCount}가지 색채`,
     `근거: ${colorCount}가지 색상(${colorLabel})과 계절 이미지(“${q1Text}”)가 선택되었습니다. `
     +(colorCount>=3?'여러 색을 섞어 그린 건 다채로운 변화와 새로운 자극을 받아들일 준비가 되었다는 뜻이고, ':'단일하거나 절제된 색감은 지금 한 가지 중요한 목표에 마음을 모으고 싶다는 뜻이며, ')
     +{warm:'난색은 따뜻한 정서적 보상을 바라는 마음입니다.',cool:'한색은 차분한 이성과 회복을 원하는 신호예요.',mystic:'보라빛은 남다른 감수성과 영감을 뜻합니다.',neutral:'무채색은 있는 그대로의 본질을 보려는 태도입니다.'}[topFam]]
   ];
  }else{
   const inward=centerPts>=outerPts*1.1,outward=outerPts>centerPts*1.4;
   const angular=turnRatio>0.22;
   leadReading=`아무 형태도 정해져 있지 않은 만다라는 의식적인 검열을 피해 무의식의 리듬이 가장 적나라하게 드러나는 거울이에요. `
    +(inward
      ?`당신의 선들은 원의 중심(${Math.round(centerPts/Math.max(1,ptN)*100)}%)에 강하게 모여 있어, 지금 바깥 세상에 에너지를 흩뿌리기보다 내 안의 핵심과 감정을 단단히 붙잡고 스스로를 보호하려는 심리가 강하게 읽힙니다. `
      :outward
      ?`당신의 선들은 원의 중심을 벗어나 바깥쪽(${Math.round(outerPts/Math.max(1,ptN)*100)}%)으로 시원하게 뻗어 있어, 답답했던 틀을 깨고 내 생각과 감정을 밖으로 표출·해방하고 싶은 욕구가 크게 일렁이고 있어요. `
      :`원의 안쪽과 바깥쪽을 고르게 오가며 채운 모습에서, 내면의 욕구와 현실적인 선 사이의 균형을 본능적으로 맞추려는 조율 능력이 돋보입니다. `)
    +(angular
      ?`또한 직선과 꺾이는 각이 두드러져, “${q0Text}” 속에서도 머릿속으로는 분명한 흑백을 가리고 결단을 내리고 싶어 하는 긴장감이 느껴집니다. `
      :`부드럽게 이어지는 선의 호흡이 길어, 지금은 억지로 답을 쪼개기보다 감정이 자연스럽게 흘러가길 기다리는 유연한 회복 단계에 있어요. `)
    +`그림을 마친 뒤 “${q1Text}”을 고른 것 역시, 방금 손끝이 가리킨 그 마음의 빈칸을 채우라는 정확한 신호입니다.`;
   cards=[
    ['근거 01 · 중심과 외곽의 힘 겨루기',
     inward?'중심 응축 · 자기 보호와 내면 집중':outward?'외곽 확산 · 해방과 표출 욕구':'안팎의 조화 · 균형 잡힌 호흡',
     `근거: 원 중심부 점유 ${Math.round(centerPts/Math.max(1,ptN)*100)}% vs 외곽부 점유 ${Math.round(outerPts/Math.max(1,ptN)*100)}%로 측정되었습니다. `
     +(inward?'중심에 선이 몰릴수록 “내 핵심을 지키고 싶다”, 혹은 외부 자극을 잠시 차단하고 혼자 정리하고 싶다는 심리가 강합니다.':
       outward?'바깥쪽으로 뻗어 나가는 획은 현재의 답답함을 털어내고 새로운 영역으로 확장하고 싶은 에너지를 뜻해요.':
       '중심과 테두리가 어우러져 안정감과 개방성이 건강하게 공존합니다.')],
    ['근거 02 · 곡선의 유영 vs 직선의 날',
     angular?'또렷한 각과 결단의 긴장감':'부드러운 곡선 · 감정의 수용',
     `근거: 방향 전환 비율 ${Math.round(turnRatio*100)}%, 평균 획 길이 ${avgLen}px로 분석되었습니다. `
     +(angular?'뾰족하거나 꺾이는 선이 많다는 건 현재 풀고 싶은 갈등이나 결단해야 할 과제가 머릿속에 선명하게 자리 잡고 있다는 증거예요.':
       '둥글고 완만한 선은 갈등을 정면 충돌하기보다 둥글게 감싸 안으며 타협점을 찾으려는 유연한 태도를 보여 줍니다.')],
    ['근거 03 · 획의 밀도와 수정 흔적',
     `${active.length}획 · ${redoUndo>=2?'신중한 완벽주의':'솔직한 즉흥성'}`,
     `근거: 총 ${active.length}획, 채움 ${areaPct}%, 되돌리기/수정 ${redoUndo}회가 기록되었습니다. `
     +(redoUndo>=2?'중간에 여러 번 고쳐 그린 흔적은 사소한 어긋남도 그냥 넘기지 않으려는 꼼꼼함과 스스로에 대한 높은 기준을 드러냅니다.':
       '망설임 없이 한 번에 그어 나간 리듬은 지금 내 직관과 감정에 비교적 솔직하게 반응하고 있다는 뜻이에요.')],
    ['근거 04 · 색채 스펙트럼과 내면 처방',
     `${colorLabel} · ${colorCount}색 조화`,
     `근거: ${colorCount}색(${colorLabel}) 사용 및 필요 욕구(“${q1Text}”)가 결합되었습니다. `
     +`지금 당신에게 가장 와닿는 처방은 “${q1Text}”입니다. `
     +{warm:'따뜻한 색감처럼 오늘 하루는 나 자신에게 다정한 말 한마디를 먼저 건네 보세요.',cool:'시원한 색감처럼 잠시 알림을 끄고 10분간 머리를 식히는 시간이 큰 도움이 됩니다.',mystic:'보라빛 색감처럼 이유 없이 끌리는 직관이나 영감을 메모장에 꼭 남겨 두세요.',neutral:'담백한 색감처럼 복잡한 선택지를 딱 두 가지로만 줄여 보면 마음이 훨씬 가벼워집니다.'}[topFam]]
   ];
  }
  const tmp=document.createElement('canvas');tmp.width=480;tmp.height=480;paintCanvas(tmp);
  const c=document.createElement('canvas');c.width=240;c.height=240;
  c.getContext('2d').drawImage(tmp,0,0,240,240);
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
  const entry={
   theme:themeIdx,title:titleMap[`${th.id}_${topFam}`]||'고요한 밤의 스케치북',
   areaPct,lineLabel,colorLabel,leadReading,cards,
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
  const popHtml=pickerOpen?`<div class="sk-pop" role="dialog" aria-label="채도 100% 색상 팔레트">
   <div class="sk-popHead"><span>✦ 채도 100% 색상 팔레트</span><button type="button" data-popclose>닫기</button></div>
   <div class="sk-popGrid">${[80,66,52,40,28].flatMap(l=>Array.from({length:12},(_,hi)=>{const hex=hslToHex(hi*30,100,l);return `<button type="button" data-pickcol="${hex}" aria-label="색상 ${hex}" aria-pressed="${customColor===hex}" style="background:${hex}"></button>`})).join('')}</div>
   <div class="sk-popMono">${['#ffffff','#cbd5e1','#94a3b8','#64748b','#334155','#0f172a'].map(hex=>`<button type="button" data-pickcol="${hex}" aria-label="무채색 ${hex}" aria-pressed="${customColor===hex}" style="background:${hex}"></button>`).join('')}</div>
  </div>`:'';
  return `<small>${t.name} · 1단계 그림 그리기</small>
  <h2>${t.ask}</h2>
  <p>${t.hint}</p>
  <div class="sk-padWrap"><canvas id="skCanvas" width="480" height="480" aria-label="마음의 도화지 캔버스"></canvas></div>
  <div class="sk-tools">
   <div class="sk-colors">${palette.map((c,i)=>`<button type="button" data-col="${i}" aria-label="${c[1]}" aria-pressed="${!eraser&&customColor===null&&colorIdx===i}" style="background:${c[0]}"></button>`).join('')}<button type="button" id="skColorPickBtn" class="sk-picker" data-pop aria-label="채도 100% 색상 팔레트 열기" aria-pressed="${!eraser&&customColor!==null}" style="${customColor?`background:${customColor};color:${classifyHex(customColor)==='neutral'?'#fff':'#111326'}`:''}">+</button></div>
   ${popHtml}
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
  const list=Array.isArray(r.cards)?r.cards:[
   ['01 · 공간의 시선','에너지의 방향과 여백',r.space||''],
   ['02 · 선의 리듬','마음의 호흡과 신중함',r.rhythm||''],
   ['03 · 색채의 온도','지금 머무는 감정의 결',r.color||''],
   ['04 · 그림 속 이야기','오늘의 돌봄 한 마디',r.story||'']
  ];
  return `<small>${th.name} · ${new Date(r.date).toLocaleDateString('ko-KR')}</small>
  <h1>${esc(r.title)}</h1>
  <img class="sk-preview" src="${r.thumb}" alt="내가 그린 마음의 도화지">
  <div class="sk-metrics"><span>채움 ${r.areaPct}%</span><span>${esc(r.lineLabel)}</span><span>${esc(r.colorLabel)}</span></div>
  ${r.leadReading?`<section class="sk-lead"><small>✦ 종합 심리 리딩 · 그림 전체에서 읽히는 마음</small><p>${esc(r.leadReading)}</p></section>`:''}
  ${list.map(([b,t,body])=>`<div class="sk-card"><small>${esc(b)}</small><h3>${esc(t)}</h3><p>${esc(body)}</p></div>`).join('')}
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
  const words=(r.leadReading||r.story||'').split(' '),lines=[];let cur='';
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
   curStroke={pts:[pos(e)],col:customColor||palette[colorIdx][0],sz:eraser?sizes[sizeIdx][1]*2.4:sizes[sizeIdx][1],er:eraser};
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
  if('theme' in d){themeIdx=+d.theme;strokes=[];redoUndo=0;qAns=[0,0];eraser=false;customColor=null;pickerOpen=false;render('draw');return}
  if('pop' in d){pickerOpen=!pickerOpen;render('draw');return}
  if('popclose' in d){pickerOpen=false;render('draw');return}
  if('pickcol' in d){customColor=d.pickcol;eraser=false;pickerOpen=false;render('draw');return}
  if('col' in d){colorIdx=+d.col;customColor=null;eraser=false;pickerOpen=false;render('draw');return}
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
