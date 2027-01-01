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
   ask:'비, 우산, 그리고 비 속의 나를 순서대로 그려 보세요.',
   layers:[
    ['① 비 속의 나','먼저 지면 위에 서 있는 나를 그려 보세요.','위쪽에 우산과 비가 올 공간을 조금 남겨 두고 그려 보세요.',false],
    ['② 우산·피난처','나를 지켜 줄 우산이나 지붕을 그려 주세요.','비를 그대로 맞고 싶다면 건너뛰어도 좋아요.',true],
    ['③ 비·구름','이제 인물과 우산 주변의 하늘에 비와 구름을 그려 보세요.','비의 양과 굵기로 지금 느끼는 부담감을 표현해도 좋아요.',false]
   ],
   qs:[
    ['그림 속 비는 어떤 느낌으로 내리고 있나요?',['금방 그칠 가벼운 소나기','차분히 마음을 적시는 밤비','오래 이어질 것 같은 굵은 비']],
    ['그림 속 인물은 지금 어떤 마음일까요?',['우산 아래서 안도하는 중','묵묵히 걸어가며 버티는 중','잠시 멈춰 쉬고 싶은 중']]
   ]
  },
  {
   id:'htp',tag:'간편 HTP · 안정감과 성장',name:'달빛 아래 집과 나무',
   ask:'집, 나무, 그리고 주변 풍경을 순서대로 그려 보세요.',
   layers:[
    ['① 집','도화지 한쪽에 내가 쉬고 싶은 집을 그려 보세요.','옆에 나무가 설 공간을 조금 남겨 두고 그려 보세요.',false],
    ['② 나무','집 옆 빈 공간에 서 있는 나무를 그려 보세요.','기둥과 가지, 잎사귀를 원하는 만큼 채워 보세요.',false],
    ['③ 하늘·길','해나 달, 집으로 이어지는 길을 더해 보세요.','지금 모습만으로 충분하다면 건너뛰어도 좋아요.',true]
   ],
   qs:[
    ['내가 그린 집은 어떤 분위기에 가깝나요?',['따뜻한 불빛이 켜진 아늑한 집','혼자 조용히 숨 고르기 좋은 집','누군가를 반갑게 기다리는 집']],
    ['집 곁의 나무는 어떤 계절을 닮았나요?',['새싹이 돋는 봄의 나무','잎이 무성한 여름의 나무','열매가 익는 가을·겨울의 나무']]
   ]
  },
  {
   id:'mandala',tag:'그림 실력 0% · 자유 추상',name:'오늘의 감정 만다라',
   ask:'중심, 퍼지는 무늬, 테두리를 순서대로 채워 보세요.',
   layers:[
    ['① 중심 핵','원 한가운데에 마음의 중심 모양을 그려 보세요.','점, 원, 별 무엇이든 좋아요.',false],
    ['② 퍼지는 무늬','중심에서 바깥으로 번지는 선이나 무늬를 채워 보세요.','감정의 결이 뻗어 나가는 대로 그려요.',false],
    ['③ 테두리','전체를 감싸는 테두리나 마무리를 더해 보세요.','열어 두고 싶다면 건너뛰어도 좋아요.',true]
   ],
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
 let page='home',themeIdx=0,layerIdx=0,strokes=[],redoStack=[],soloLayer=false,redoUndo=0,colorIdx=0,customColor=null,pickerOpen=false,sizeIdx=1,eraser=false,qAns=[0,0],current=null,fromLog=false,drawing=false,curStroke=null,audioCtx=null;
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
   ctx.setLineDash([6,8]);ctx.strokeStyle='rgba(255,217,142,0.08)';
   ctx.beginPath();ctx.moveTo(W*0.14,W*0.24);ctx.lineTo(W*0.86,W*0.24);ctx.stroke();
   ctx.setLineDash([]);
  }else{
   ctx.beginPath();ctx.moveTo(W*0.06,W*0.82);ctx.quadraticCurveTo(W*0.5,W*0.77,W*0.94,W*0.82);ctx.stroke();
   ctx.setLineDash([6,8]);ctx.strokeStyle='rgba(255,217,142,0.07)';
   ctx.beginPath();ctx.moveTo(W*0.5,W*0.2);ctx.lineTo(W*0.5,W*0.78);ctx.stroke();
   ctx.setLineDash([]);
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
   const isOther=(s.layer??0)!==layerIdx;
   if(soloLayer&&canvas.id==='skCanvas'&&isOther)continue;
   ctx.save();
   if(!soloLayer&&canvas.id==='skCanvas'&&isOther)ctx.globalAlpha=0.42;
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
  function layerStats(li){
   const ls=active.filter(s=>(s.layer??0)===li);
   let lx0=W,lx1=0,ly0=W,ly1=0,sx=0,sy=0,pn=0,slen=0,ssz=0;
   const cols=new Set();
   for(const s of ls){
    cols.add(s.col);ssz+=s.sz;
    for(let i=0;i<s.pts.length;i++){
     const [x,y]=s.pts[i];
     if(x<lx0)lx0=x;if(x>lx1)lx1=x;if(y<ly0)ly0=y;if(y>ly1)ly1=y;
     sx+=x;sy+=y;pn++;
     if(i>0)slen+=Math.hypot(x-s.pts[i-1][0],y-s.pts[i-1][1]);
    }
   }
   const w=pn?lx1-lx0:0,h=pn?ly1-ly0:0;
   return {
    count:ls.length,pts:pn,w,h,
    areaPct:pn?Math.max(1,Math.round((w*h)/(W*W)*100)):0,
    cx:pn?sx/pn/W:0.5,cy:pn?sy/pn/W:0.5,
    len:Math.round(slen),avgSz:ls.length?ssz/ls.length:0,cols:cols.size
   };
  }
  const L0=layerStats(0),L1=layerStats(1),L2=layerStats(2);
  let leadReading='',cards=[];
  if(themeIdx===0){
   // L0: 나, L1: 우산·피난처, L2: 비·구름
   const hasUmb=L1.count>0,hasMe=L0.count>0;
   const umbCovers=hasUmb&&hasMe&&L1.w>=L0.w*0.85&&Math.abs(L1.cx-L0.cx)<=0.18;
   const hugeUmb=hasUmb&&hasMe&&L1.areaPct>=Math.max(12,L0.areaPct*1.3);
   const smallMe=hasMe&&L0.areaPct<10;
   const heavyRain=L2.count>=5||L2.areaPct>=28;
   leadReading=`나 자신과 우산, 그리고 내리는 비를 나누어 그린 이 그림에서는 지금 현실의 스트레스(‘비’)와 스스로를 지키는 힘(‘우산’), 그리고 그 안에 선 당신의 태도(‘나’)가 아주 또렷하게 비교됩니다. `
    +(hasUmb
      ?(umbCovers
        ?`비(면적 ${L2.areaPct}%, ${L2.count}획)가 내리는 아래에서 우산(${L1.areaPct}%)을 인물(${L0.areaPct}%) 위쪽으로 정확히 씌워 두어, 압박 속에서도 스스로를 보호하는 기준과 대처 능력이 실제로 잘 작동하고 있어요. `
        :`우산(${L1.count}획)을 그리긴 했지만 인물 중심(가로 ${Math.round(L0.cx*100)}%)과 조금 어긋나거나 폭이 좁아, “나름 버티고는 있는데 어딘가 비가 새어 들어오는 듯한” 버거움이 느껴집니다. `)
      :`특히 우산이나 피난처를 그리지 않고 비(${L2.count}획)를 그대로 맞는 구도를 택한 건, 지금 문제를 피하기보다 맨몸으로 버텨 내고 있거나 도움을 청할 틈 없이 지쳐 있다는 솔직한 신호예요. `)
    +(smallMe
      ?`더불어 인물 자체의 크기가 도화지의 ${L0.areaPct}%로 작게 자리 잡아, 요즘 타인의 시선 앞에서 조심스럽게 위축되거나 마음이 조금 가라앉아 있을 가능성이 큽니다. `
      :`인물을 화면의 ${L0.areaPct}% 비중으로 분명하게 그려 넣은 걸 보면, 힘든 상황 속에서도 내 존재감과 주도권을 잃지 않으려는 힘이 살아 있어요. `)
    +`결국 “${q0Text}”과 “${q1Text}”을 떠올린 지금, 당신에게 필요한 건 더 강해지는 게 아니라 이미 버티고 있는 자신을 먼저 다독여 주는 일입니다.`;
   cards=[
    ['근거 01 · 나(인물)의 실제 크기와 위치',
     smallMe?'조심스러운 위축 · 작아진 자아감':hasMe&&L0.areaPct>=22?'당당한 존재감 · 버티는 힘':'차분하고 객관적인 자기 거리',
     `근거: ‘나’ 레이어가 도화지의 ${L0.areaPct}%(${L0.count}획, 세로 위치 ${Math.round(L0.cy*100)}%)를 차지했습니다. `
     +(smallMe?'비나 배경에 비해 인물을 작게 그릴수록 현재 자신감이 살짝 내려앉았거나, 소심해지고 우울감이 스며든 상태일 때가 많아요.':
       hasMe&&L0.areaPct>=22?'인물을 큼직하게 그린 건 외부 압박에도 내 자리를 뺏기지 않겠다는 강한 자기 확신을 뜻해요.':'과장되거나 너무 작지 않은 적당한 크기로, 지금 자신의 상태를 비교적 냉정하게 바라보고 있습니다.')],
    ['근거 02 · 우산(보호막) vs 나 크기 비교',
     !hasUmb?'우산 없음 · 맨몸으로 맞서는 피로':umbCovers?(hugeUmb?'커다란 우산 · 강한 자기 방어':'적절한 우산 · 안정적인 대처'):'어긋난 우산 · 불완전한 보호막',
     `근거: ‘우산’(${L1.count}획, 너비 ${Math.round(L1.w)}px) vs ‘나’(${L0.count}획, 너비 ${Math.round(L0.w)}px, 중심 거리 ${Math.round(Math.abs(L1.cx-L0.cx)*100)}%) 비교 결과입니다. `
     +(!hasUmb?'우산을 건너뛴 건 스스로 피할 곳 없이 책임이나 감정을 정면으로 다 떠안고 있다는 뜻이니, 현실에서도 작은 쉼터를 꼭 만들어야 해요.':
       umbCovers?(hugeUmb?'인물보다 훨씬 큰 우산은 상처받지 않으려는 방어 기제가 아주 단단하게 작동하고 있음을 보여 줍니다.':'우산이 인물 위를 알맞게 덮고 있어, 위기 상황에서도 스스로를 지킬 현실적인 대처 자원을 잘 갖추고 있어요.'):
       '우산과 인물의 위치·크기가 살짝 어긋나 있어, 지금 쓰는 해결책이 내 마음을 100% 편하게 해 주지는 못하고 있음을 뜻합니다.')],
    ['근거 03 · 비의 양과 스트레스 체감도',
     heavyRain?'짙은 비 · 높은 스트레스 밀도':'가벼운 비 · 감당 가능한 긴장',
     `근거: ‘비·구름’ 레이어에 ${L2.count}획(면적 ${L2.areaPct}%)이 그려졌고 “${q0Text}”를 선택했습니다. `
     +(heavyRain?'비 영역의 획과 면적이 넓을수록 지금 머릿속에서 동시에 신경 써야 할 걱정과 압박감이 꽤 크다는 증거예요.':'비의 밀도가 과하지 않아, 지금 겪는 불편함은 충분히 내 호흡으로 소화할 수 있는 범위 안에 있습니다.')],
    ['근거 04 · 선의 강도와 색채의 온도',
     `${colorLabel} · ${avgSz>=9?'강한 필압':'섬세한 터치'}`,
     `근거: 전체 ${active.length}획(${colorCount}색, 평균 굵기 ${avgSz.toFixed(1)}px)과 “${q1Text}” 답변이 결합되었습니다. `
     +{warm:'따뜻한 난색이 중심이라, 관계 속에서 온기와 위로를 가장 갈망하고 있어요.',cool:'차분한 한색이 중심이라, 복잡한 감정을 이성적으로 식히고 싶어 합니다.',mystic:'보라빛 계열은 직관과 감수성이 예민하게 열려 있음을 뜻해요.',neutral:'무채색 위주의 절제는 감정을 드러내기보다 담담히 상황을 정리하려는 태도입니다.'}[topFam]]
   ];
  }else if(themeIdx===1){
   // L0: 집, L1: 나무, L2: 하늘·길
   const treeBigger=L1.areaPct>L0.areaPct*1.15||L1.count>=L0.count+4;
   const houseBigger=L0.areaPct>L1.areaPct*1.35;
   const gapPct=Math.round(Math.abs(L0.cx-L1.cx)*100);
   const lushTree=L1.count>=6||L1.areaPct>=22;
   leadReading=`집과 나무를 차례로 그린 이 그림에서는 내가 쉬고 싶은 ‘안정감(집)’과 앞으로 더 뻗어 나가고 싶은 ‘성장·욕망(나무)’ 사이의 힘의 균형이 선명히 드러납니다. `
    +(treeBigger
      ?`집(${L0.areaPct}%, ${L0.count}획)보다 나무(${L1.areaPct}%, ${L1.count}획)를 더 크고 풍성하게 그린 점을 보면, 지금은 편히 쉬는 것보다 이루고 싶은 목표와 성취욕, 관계에서 인정받고 싶은 욕심과 에너지가 훨씬 크게 앞서는 시기예요! `
      :houseBigger
      ?`나무(${L1.areaPct}%)보다 집(${L0.areaPct}%, ${L0.count}획)을 훨씬 묵직하고 크게 그린 걸 보면, 바깥에서 무리하게 확장하기보다 내 편과 따뜻한 보금자리, 생활의 안전을 지키는 게 최우선인 상태입니다. `
      :`집(${L0.areaPct}%)과 나무(${L1.areaPct}%)가 비슷한 비중으로 어우러져, 일상의 안정과 미래의 성장 사이에서 균형 감각을 아주 잘 잡고 있어요. `)
    +(gapPct<22
      ?`또한 집과 나무의 간격이 가까이(${gapPct}%) 붙어 있어, 내가 하는 일·성장과 휴식 공간이 서로 따뜻하게 연결되길 바라는 마음이 읽힙니다. `
      :`집과 나무 사이에 뚜렷한 간격(${gapPct}%)을 둔 것은, 공적인 성장(일)과 사적인 휴식(집)의 경계를 분명히 나누어 지키고 싶은 성향 때문이에요. `)
    +`“${q0Text}”과 “${q1Text}”의 이미지를 품고 있는 지금, 당신은 자신만의 속도로 다음 계절을 단단히 준비하고 있습니다.`;
   cards=[
    ['근거 01 · 집 vs 나무 크기·밀도 비교',
     treeBigger?'나무 우세 · 큰 성취욕과 확장 욕심':houseBigger?'집 우세 · 안정감과 휴식 우선':'균형 잡힌 집과 나무',
     `근거: ‘집’(${L0.areaPct}%, ${L0.count}획) vs ‘나무’(${L1.areaPct}%, ${L1.count}획)를 직접 비교했습니다. `
     +(treeBigger?'나무가 집보다 크거나 획(가지·잎)이 많을수록 하고 싶은 일도 많고 욕심과 도전 에너지가 넘치는 상태예요.':
       houseBigger?'집이 나무보다 훨씬 크다는 건, 지금 마음속에서 심리적 안식처와 소속감을 가장 절실히 원하고 있다는 뜻입니다.':
       '두 요소의 비중이 고르게 맞물려 안정과 도전이 조화를 이루고 있어요.')],
    ['근거 02 · 집과 나무 사이의 거리',
     gapPct<22?'밀착형 · 일상과 성장이 맞닿은 구도':'분리형 · 일과 쉼의 경계 유지',
     `근거: 집 중심(가로 ${Math.round(L0.cx*100)}%)과 나무 중심(가로 ${Math.round(L1.cx*100)}%) 간격이 ${gapPct}%입니다. `
     +(gapPct<22?'두 대상이 가까이 붙어 있을수록 내가 아끼는 관계와 성취가 한 울타리 안에서 함께 자라길 바랍니다.':
       '적당한 거리를 둔 배치는 누구에게도 치우치지 않고 내 개인 공간을 확보하려는 독립적인 태도를 보여 줘요.')],
    ['근거 03 · 수관(잎·가지)과 세부 묘사',
     lushTree?'풍성한 수관 · 활발한 교류 욕구':'단출한 수관 · 에너지 절약 모드',
     `근거: 나무 레이어에 ${L1.count}획(길이 ${L1.len}px)과 “${q1Text}” 선택이 반영되었습니다. `
     +(lushTree?'가지와 잎을 여러 번 채운 건 타인과의 교류와 성취에서 더 많은 열매를 거두고 싶은 의욕의 표현이에요.':
       '나무를 간결하게 그린 건 불필요한 감정 소모를 줄이고 핵심만 남기려는 담백한 선택입니다.')],
    ['근거 04 · 주변 풍경과 색채의 분위기',
     L2.count?`풍경 ${L2.count}획 추가 · ${colorLabel}`:`여백 유지 · ${colorLabel}`,
     `근거: ‘하늘·길’ 레이어 ${L2.count}획, 총 ${colorCount}색(${colorLabel}) 및 “${q0Text}” 답변을 반영했습니다. `
     +(L2.count?'해·달이나 길을 그려 넣은 건 앞으로 나아갈 방향과 희망의 신호를 스스로 연결해 둔 긍정적인 근거예요.':
       '배경을 비워 두고 집과 나무에만 집중한 건 지금 내 핵심 문제에 시선을 모으고 싶다는 뜻입니다.')]
   ];
  }else{
   // L0: 중심 핵, L1: 퍼지는 무늬, L2: 테두리
   const closedBorder=L2.count>0;
   const richMid=L1.count>=L0.count*1.5||L1.areaPct>=35;
   leadReading=`중심에서 시작해 바깥 테두리로 이어진 이 만다라는 ‘내 마음의 핵심(중심 핵)’이 ‘바깥 세상(퍼지는 무늬와 테두리)’과 어떻게 만나고 있는지를 정확히 보여 줍니다. `
    +(richMid
      ?`중심 핵(${L0.count}획)에서 뻗어 나온 중간 무늬(${L1.count}획, 면적 ${L1.areaPct}%)가 아주 활발하게 퍼져 있어, 지금 내 안의 감정과 아이디어를 바깥으로 표현하고 움직이고 싶은 에너지가 크게 살아 있어요. `
      :`중심 핵(${L0.count}획, 면적 ${L0.areaPct}%)에 비해 퍼지는 무늬(${L1.count}획)가 차분하게 절제되어 있어, 지금은 바깥으로 흩어지기보다 내 안의 중심을 고요히 다잡는 데 집중하는 시기입니다. `)
    +(closedBorder
      ?`특히 마지막에 바깥 테두리(${L2.count}획)를 둘러 그림을 감싼 것은, 외부의 불필요한 간섭으로부터 내 마음을 안전하게 지켜 내려는 건강한 경계 설정을 뜻해요. `
      :`반면 바깥 테두리를 닫지 않고 열어 둔 것은, 지금의 감정을 가두기보다 새로운 변화와 소통을 향해 마음을 열어 두고 싶다는 신호입니다. `)
    +`“${q0Text}” 끝에 “${q1Text}”을 고른 것 역시 지금 내 마음이 스스로에게 건네는 가장 정확한 처방이에요.`;
   cards=[
    ['근거 01 · 중심 핵 vs 퍼지는 무늬 비율',
     richMid?'바깥 확산형 · 표출과 움직임':'중심 응축형 · 내면 정리와 집중',
     `근거: ‘중심 핵’(${L0.count}획, ${L0.areaPct}%) vs ‘퍼지는 무늬’(${L1.count}획, ${L1.areaPct}%) 비교 결과입니다. `
     +(richMid?'중간 무늬가 중심보다 훨씬 넓고 활발할수록 답답함을 털어내고 밖으로 나아가려는 욕구가 강합니다.':
       '중심 부근에 무게가 실릴수록 외부 자극을 잠시 줄이고 내 안의 생각부터 차분히 정리하고 싶다는 뜻이에요.')],
    ['근거 02 · 바깥 테두리(경계) 유무',
     closedBorder?'닫힌 테두리 · 자기 보호와 완결감':'열린 테두리 · 자유로움과 소통',
     `근거: ‘테두리’ 레이어 ${L2.count}획(면적 ${L2.areaPct}%)이 기록되었습니다. `
     +(closedBorder?'테두리를 그려 감싼 건 “여기까지는 내 영역”이라는 심리적 울타리와 마무리의 안정감을 중요하게 여긴다는 증거예요.':
       '테두리를 건너뛴 건 틀에 갇히지 않고 유연하게 흘러가고 싶은 해방감의 표현입니다.')],
    ['근거 03 · 선의 각짐과 수정 흔적',
     turnRatio>0.22?'직선·각진 결단형':'부드러운 곡선·수용형',
     `근거: 방향 전환 비율 ${Math.round(turnRatio*100)}%, 되돌리기/수정 ${redoUndo}회가 기록되었습니다. `
     +(turnRatio>0.22?'꺾이는 선이 많을수록 모호한 문제를 깔끔하게 정리하고 싶은 긴장감이 느껴집니다.':
       '완만한 곡선 위주의 흐름은 갈등을 둥글게 감싸 안으려는 유연한 회복 탄력성을 보여 줍니다.')],
    ['근거 04 · 색채의 온도와 내면 처방',
     `${colorLabel} · ${colorCount}색 사용`,
     `근거: ${colorCount}색(${colorLabel}) 사용 및 필요 욕구(“${q1Text}”)가 결합되었습니다. `
     +`오늘 당신의 마음이 가장 바라는 “${q1Text}”을 위해 작은 휴식을 선물해 주세요.`]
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
  const t=themes[themeIdx],cur=t.layers[layerIdx];
  const layerInk=i=>strokes.some(s=>!s.er&&(s.layer??0)===i);
  const curHas=strokes.some(s=>(s.layer??0)===layerIdx);
  const curInk=layerInk(layerIdx),anyInk=strokes.some(s=>!s.er);
  const popHtml=pickerOpen?`<div class="sk-pop" role="dialog" aria-label="채도 100% 색상 팔레트">
   <div class="sk-popHead"><span>✦ 채도 100% 색상 팔레트</span><button type="button" data-popclose>닫기</button></div>
   <div class="sk-popGrid">${[80,66,52,40,28].flatMap(l=>Array.from({length:12},(_,hi)=>{const hex=hslToHex(hi*30,100,l);return `<button type="button" data-pickcol="${hex}" aria-label="색상 ${hex}" aria-pressed="${customColor===hex}" style="background:${hex}"></button>`})).join('')}</div>
   <div class="sk-popMono">${['#ffffff','#cbd5e1','#94a3b8','#64748b','#334155','#0f172a'].map(hex=>`<button type="button" data-pickcol="${hex}" aria-label="무채색 ${hex}" aria-pressed="${customColor===hex}" style="background:${hex}"></button>`).join('')}</div>
  </div>`:'';
  const curRedo=redoStack.some(s=>(s.layer??0)===layerIdx);
  const nextBtn=layerIdx<2
   ?`<button type="button" class="sk-gold" data-nextlayer ${curInk||cur[3]?'':'disabled'}>${curInk?'다음 단계 ›':'건너뛰기 ›'}</button>`
   :`<button type="button" class="sk-gold" data-next ${anyInk?'':'disabled'}>다음 · 마음 읽기 ›</button>`;
  return `<div class="sk-subrow"><small>${t.name} · ${layerIdx+1}/3 단계</small><button type="button" class="sk-solo" data-solo aria-pressed="${soloLayer}">${soloLayer?'이 단계만 보기':'전체 겹쳐보기'}</button></div>
  <div class="sk-steps">${t.layers.map((ly,i)=>`<button type="button" data-layer="${i}" class="${layerInk(i)?'done':''}" ${i===layerIdx?'aria-current="step"':''}>${ly[0]}${layerInk(i)?' ✓':''}</button>`).join('')}</div>
  <h2>${cur[1]}</h2>
  <p>${cur[2]}</p>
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
   <button type="button" data-undo ${curHas?'':'disabled'}>되돌리기</button>
   <button type="button" data-redo ${curRedo?'':'disabled'}>다시 실행</button>
   <button type="button" data-clear ${curHas?'':'disabled'}>이 단계 지우기</button>
   ${nextBtn}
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
   drawing=true;redoStack=redoStack.filter(s=>(s.layer??0)!==layerIdx);
   curStroke={layer:layerIdx,pts:[pos(e)],col:customColor||palette[colorIdx][0],sz:eraser?sizes[sizeIdx][1]*2.4:sizes[sizeIdx][1],er:eraser};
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
    const curHas=strokes.some(s=>(s.layer??0)===layerIdx);
    const curInk=strokes.some(s=>!s.er&&(s.layer??0)===layerIdx);
    const anyInk=strokes.some(s=>!s.er);
    root.querySelector('[data-undo]')?.toggleAttribute('disabled',!curHas);
    root.querySelector('[data-redo]')?.toggleAttribute('disabled',!redoStack.some(s=>(s.layer??0)===layerIdx));
    root.querySelector('[data-clear]')?.toggleAttribute('disabled',!curHas);
    const nl=root.querySelector('[data-nextlayer]');
    if(nl){
     const opt=themes[themeIdx].layers[layerIdx][3];
     nl.toggleAttribute('disabled',!(curInk||opt));
     nl.textContent=curInk?'다음 단계 ›':'건너뛰기 ›';
    }
    root.querySelector('[data-next]')?.toggleAttribute('disabled',!anyInk);
   }
  };
  canvas.onpointerup=end;canvas.onpointercancel=end;
 }
 function render(next){
  page=next;drawing=false;curStroke=null;
  const body=({home:lobby,draw:studio,ask:questions,result,log:gallery})[page]();
  view.innerHTML=`<div id="sketch"><nav><button type="button" data-back>‹ ${page==='home'?(hub.inMind?.()?'달빛 서재':'한판'):'뒤로'}</button><strong>✦ 마음의 도화지</strong><span></span></nav>${saved?'':'<p>저장 공간이 부족해 화첩이 남지 않을 수 있어요.</p>'}${body}</div>`;
  const root=view.firstElementChild;
  if(page==='draw')bindCanvas(root.querySelector('#skCanvas'));
  root.onclick=handle;
  window.scrollTo(0,0);
 }
 function back(){
  if(page==='home'){home()}
  else if(page==='draw'&&layerIdx>0){layerIdx--;render('draw')}
  else if(page==='ask')render('draw');
  else if(page==='result'&&fromLog)render('log');
  else render('home');
  return true;
 }
 function handle(e){
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if('back' in d)return back();
  if('theme' in d){themeIdx=+d.theme;layerIdx=0;strokes=[];redoStack=[];soloLayer=false;redoUndo=0;qAns=[0,0];eraser=false;customColor=null;pickerOpen=false;render('draw');return}
  if('layer' in d){layerIdx=+d.layer;pickerOpen=false;render('draw');return}
  if('solo' in d){soloLayer=!soloLayer;render('draw');return}
  if('nextlayer' in d){if(layerIdx<2){layerIdx++;pickerOpen=false;render('draw')}return}
  if('pop' in d){pickerOpen=!pickerOpen;render('draw');return}
  if('popclose' in d){pickerOpen=false;render('draw');return}
  if('pickcol' in d){customColor=d.pickcol;eraser=false;pickerOpen=false;render('draw');return}
  if('col' in d){colorIdx=+d.col;customColor=null;eraser=false;pickerOpen=false;render('draw');return}
  if('sz' in d){sizeIdx=+d.sz;eraser=false;render('draw');return}
  if('eraser' in d){eraser=!eraser;render('draw');return}
  if('undo' in d){
   for(let i=strokes.length-1;i>=0;i--){if((strokes[i].layer??0)===layerIdx){redoStack.push(strokes.splice(i,1)[0]);redoUndo++;break}}
   render('draw');return;
  }
  if('redo' in d){
   for(let i=redoStack.length-1;i>=0;i--){if((redoStack[i].layer??0)===layerIdx){strokes.push(redoStack.splice(i,1)[0]);break}}
   render('draw');return;
  }
  if('clear' in d){strokes=strokes.filter(s=>(s.layer??0)!==layerIdx);redoStack=redoStack.filter(s=>(s.layer??0)!==layerIdx);redoUndo++;render('draw');return}
  if('next' in d){render('ask');return}
  if('q' in d){qAns[+d.q]=+d.o;render('ask');return}
  if('analyze' in d){analyze();render('result');return}
  if(d.go)return render(d.go);
  if('again' in d){layerIdx=0;strokes=[];redoStack=[];soloLayer=false;redoUndo=0;render('draw');return}
  if('record' in d){current=data.log[+d.record];fromLog=true;render('result');return}
  if('remove' in d){data.log=data.log.filter(x=>x!==current);save();render('log');return}
  if('save' in d||'share' in d)send('share' in d);
 }
 function open(){screen='sketch';view.className='sketch-view';render('home')}
 return {card,open,back,playing:()=>false,count:()=>data.log.length};
})();
