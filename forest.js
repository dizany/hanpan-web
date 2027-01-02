// A short, fictional reflection exercise. No responses leave the device.
const forest=(()=>{
 const key='moonwood:v1';
 const companion=i=>['사슴과','토끼와','곰과','늑대와'][i];
 // Each option carries an independent motif: stillness, connection, grounding, exploration.
 const chapters=[
  ['안개 속의 눈빛','달빛이 내려앉은 숲. 안개 사이로 네 동물이 나타납니다. 누구와 함께 걸어갈까요?',[
   ['가만히 눈을 맞추는 사슴',0,'말없이 나란히 있어도 편안한 관계를 떠올렸어요.'],
   ['발치까지 다가온 토끼',1,'먼저 다가오는 작은 친절에 마음의 문을 열었어요.'],
   ['든든히 길을 지키는 곰',2,'예측하기 어려운 길에서 의지할 수 있는 존재를 골랐어요.'],
   ['먼 곳을 향해 우는 늑대',3,'아직 보이지 않는 세계로 부르는 목소리에 끌렸어요.']
  ]],
  ['불이 켜진 오두막','오두막은 비어 있고 난롯불은 아직 따뜻해요. 잠시 머문다면 무엇을 할까요?',[
   ['벽에 걸린 지도를 펼친다',3,'낯선 곳에 도착하자마자 다음 가능성을 살펴봤어요.'],
   ['창가에서 숲을 바라본다',0,'새 환경을 내 속도대로 받아들일 시간을 골랐어요.'],
   ['난로에 장작을 더 넣는다',2,'온기를 오래 지킬 수 있는 행동을 먼저 떠올렸어요.'],
   ['다음 손님에게 쪽지를 남긴다',1,'만난 적 없는 사람에게도 흔적을 남기고 싶었어요.']
  ]],
  ['이끼 위의 열쇠','꽃 사이에 금빛 열쇠가 놓여 있어요. 손끝이 닿자 열쇠에 무늬가 떠오릅니다. 어떤 모양인가요?',[
   ['서로 맞잡은 두 손',1,'혼자서는 열기 어려운 문도 함께라면 열 수 있다는 상징이에요.'],
   ['땅속으로 뻗은 뿌리',2,'나를 지탱하는 익숙한 일상과 기반을 뜻해요.'],
   ['날개를 펼친 새',3,'익숙한 경계를 한 번 넘어 보고 싶은 마음을 담았어요.'],
   ['잔잔한 초승달',0,'조용한 시간 속에서 조금씩 차오르는 힘을 뜻해요.']
  ]],
  ['별을 담은 호수','물 위로 별똥별이 길게 지나갑니다. 건너편에서 작은 빛이 반짝여요. 어떻게 건널까요?',[
   ['발밑의 징검돌을 확인한다',2,'큰 결정을 감당할 수 있는 작은 단계로 나누었어요.'],
   ['물결이 잠잠해질 때까지 쉰다',0,'서두르지 않고 주변이 선명해질 때를 기다렸어요.'],
   ['길잡이와 나란히 배를 젓는다',1,'함께 리듬을 맞추는 방법을 골랐어요.'],
   ['별빛이 닿는 물길을 따라간다',3,'확실한 표지판이 없어도 호기심을 따라갔어요.']
  ]],
  ['나무 아래의 보물','아름드리나무 아래에서 상자를 발견했어요. 열쇠를 돌리자 꼭 필요했던 물건 하나가 보입니다.',[
   ['잊고 지낸 사람의 편지',1,'오래 남아 있는 말과 관계에 소중한 자리를 내주었어요.'],
   ['가 본 적 없는 곳의 승차권',3,'새로운 출발을 할 수 있는 기회를 보물로 골랐어요.'],
   ['아무것도 적히지 않은 책',0,'내 목소리로 채워 나갈 여백에 가치를 두었어요.'],
   ['꺼지지 않는 작은 등불',2,'내일도 변함없이 곁을 밝힐 무언가를 원했어요.']
  ]],
  ['바람이 지나는 다리','다리 아래로 아침 안개가 흘러요. 한가운데 서자 바람이 걱정 하나를 가져가겠다고 해요.',[
   ['늘 잘해야 한다는 부담',0,'평가에서 잠시 떨어져 숨을 돌리고 싶은 장면이에요.'],
   ['새로운 일을 시작할 두려움',3,'망설임을 내려놓고 한 걸음 내딛을 자리를 만들었어요.'],
   ['내일이 불확실하다는 불안',2,'다음 발을 디딜 곳이 분명하면 좋겠다는 바람이에요.'],
   ['마음을 전하지 못한 아쉬움',1,'말로 전하지 못한 감정과 화해할 기회를 골랐어요.']
  ]],
  ['마지막 별의 문','문 너머로 해가 떠올라요. 숲을 떠나며 한 문장만 간직할 수 있다면요?',[
   ['작은 걸음도 길이 된다',2,'반복해서 쌓아 가는 힘을 마지막 약속으로 골랐어요.'],
   ['다시 만날 사람은 꼭 만난다',1,'헤어져도 이어지는 마음을 품고 돌아왔어요.'],
   ['천천히 가도 내 길이다',0,'나에게 맞는 속도를 스스로 정할 여지를 남겼어요.'],
   ['아직 가 보지 않은 길이 있다',3,'끝나는 순간에도 새로운 출발을 바라보았어요.']
  ]]
 ];
 const paths=[
  ['달빛을 모으는 관찰자','고요','한발 물러나 마음이 가라앉기를 기다리는 순간이 많았어요. 조용해져야 비로소 들리는 내 생각을 소중히 여긴 여정이에요.','오늘 10분만 알림을 끄고 창밖을 바라보세요.'],
  ['온기를 잇는 편지지기','연결','누군가와 마음이 닿는 순간을 골랐어요. 말 한마디, 보폭을 맞추는 일처럼 작은 교류가 이 숲에서 당신의 이정표였어요.','문득 떠오른 사람에게 짧은 안부를 건네 보세요.'],
  ['등불을 지키는 숲지기','안정','눈앞에서 할 수 있는 일을 찾아 길을 밝혔어요. 손에 잡히는 작은 확신이 다음 발걸음을 편안하게 해 준 여정이에요.','내일 아침을 편하게 할 작은 준비 하나를 해 보세요.'],
  ['별길을 여는 탐험가','탐색','정답을 미리 알 수 없는 순간에도 낯선 가능성을 따라갔어요. 아직 펼쳐지지 않은 장면을 기대하는 마음이 길을 열었어요.','익숙한 길에서 한 골목만 다르게 걸어 보세요.']
 ];
 const echoes=[
  ['사슴이 뿔로 덩굴을 걷자 지붕이 보입니다.','토끼의 발자국이 작은 현관에서 멈췄어요.','곰이 통나무를 밀어내자 좁은 샛길이 드러나요.','늑대가 울음을 멈춘 곳에서 굴뚝 연기가 피어올라요.'],
  ['지도에 표시된 꽃밭에 도착했어요.','창밖에서 반짝이던 것을 찾아 나왔어요.','장작 틈에 있던 꽃잎이 문밖까지 이어져요.','쪽지 뒷면에 ‘꽃을 따라와’라는 글씨가 번집니다.'],
  ['두 손 무늬가 빛나자 물가에서 노 젓는 소리가 나요.','뿌리 무늬가 가리킨 길은 호숫가로 이어져요.','열쇠에서 날아오른 새가 물 위를 스쳐요.','초승달 무늬를 비추자 숨어 있던 호수가 드러나요.'],
  ['마지막 돌을 밟자 땅속에서 딸깍 소리가 나요.','잔잔해진 수면에 비친 나무를 따라 건너왔어요.','배를 묶은 밧줄 끝에 낡은 자물쇠가 매달려 있어요.','별빛 물길이 끝나는 곳에 뭍이 나타났어요.'],
  ['편지 끝에 그려진 다리가 눈앞에 펼쳐져요.','승차권에 적힌 출발지는 다리 건너편이에요.','빈 책 첫 장에 보랏빛 다리가 그려져요.','등불이 안개에 가려진 다리를 밝혀 줍니다.'],
  ['무거웠던 어깨가 가벼워지자 돌문이 보여요.','딛고 선 발끝에서 문까지 별빛이 이어져요.','불안이 안개처럼 걷히자 돌문이 나타나요.','못다 한 말들이 문 가장자리에서 별이 됐어요.']
 ];
 // The key unlocks a different way over the lake, keeping the motif IDs stable.
 const crossings=[
  ['물 위로 내민 손을 잡는다','도움의 손길에 응답하고 함께 건너는 쪽을 택했어요.','맞잡은 손이 당신을 나무 그늘로 이끌었어요.'],
  ['굵은 뿌리를 엮어 다리를 놓는다','주변에 있는 자원을 활용해 믿을 만한 길을 만들었어요.','뿌리 다리 끝에 오래된 나무 한 그루가 서 있어요.'],
  ['새의 그림자를 따라 물 위를 달린다','가능한지 따져 보기 전에 상상 속 길을 직접 시험했어요.','새가 사라진 자리에 금빛 깃털 하나가 떨어져요.'],
  ['달에 비친 내 얼굴을 들여다본다','발을 떼기 전에 지금 내 표정을 살피고 싶었어요.','물에 비친 내가 미소 짓는 순간 건너편 숲에 도착했어요.']
 ];
 function option(a,i,j){
  const item=chapters[i][2][j];
  if(i!==3)return item;
  if(item[1]===choice(a,2)[1]){
   const [text,meaning]=crossings[a[2]];
   return [text,item[1],meaning];
  }
  return j===2?[companion(a[0])+' 나란히 배를 젓는다',item[1],item[2]]:item;
 }
 const choice=(a,i)=>option(a,i,a[i]);
 function outcome(a){
  const points=[0,0,0,0];
  a.forEach((_,i)=>points[choice(a,i)[1]]++);
  // Break ties with the most recent choice among the tied themes.
  const rank=[...new Set(a.map((_,i)=>choice(a,i)[1]).reverse())].sort((x,y)=>points[y]-points[x]);
  return {path:paths[rank[0]],second:paths[rank[1]],points};
 }
 let data={draft:[],last:[],log:[],mute:false},saved=true,selectedLog=0,fromLog=false;
 const valid=a=>Array.isArray(a)&&a.every(i=>Number.isInteger(i)&&i>=0&&i<4);
 try{
  const x=JSON.parse(localStorage.getItem(key));
  if(valid(x?.draft)&&x.draft.length<7)data.draft=x.draft;
  if(valid(x?.last)&&x.last.length===7)data.last=x.last;
  if(Array.isArray(x?.log))data.log=x.log.filter(r=>r&&valid(r.a)&&r.a.length===7).slice(0,24);
  if(data.last.length===7&&!data.log.length)data.log=[{a:data.last,date:Date.now()}];
  data.mute=x?.mute===true;
 }catch{}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
 }
 let page='intro',audio,timer;
 function stop(){
  clearInterval(timer);audio?.close();audio=null;
 }
 function sound(){
  stop();
  if(page==='intro'||data.mute||!hub.sound()||document.hidden||screen!=='forest')return;
  try{
   const ac=audio=new AudioContext(),vol=ac.createGain();
   vol.gain.value=.28;vol.connect(ac.destination);
   const wind=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);
   const samples=buf.getChannelData(0);
   let v=0;
   for(let i=0;i<samples.length;i++){v=.985*v+.018*(Math.random()-.5);samples[i]=v}
   wind.buffer=buf;wind.loop=true;wind.connect(vol);wind.start();
   function note(hz,duration,level,delay=0,end=hz){
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
    o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+duration);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+duration*.12);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g);g.connect(vol);o.start(t);o.stop(t+duration);
   }
   let beat=0;
   const play=()=>{
    if(ac.state!=='running')return;
    const n=beat++%16;
    note([294,440,587,659,494,440,370,330,247,370,494,587,440,370,330,220][n],3,.16);
    if(n%4===0)note([147,123,98,110][n/4],5,.12);
    if(n===3||n===12){note(1700,.23,.045,.2,2600);note(2250,.16,.035,.49,1800)}
   };
   play();timer=setInterval(play,1050);
  }catch{stop()}
 }
 function suspend(){if(screen==='forest')audio?.suspend()}
 function resume(){if(screen==='forest'&&!document.hidden)audio?.resume()}
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
 window.addEventListener('hanpanPause',suspend);
 window.addEventListener('hanpanResume',resume);
 const card=()=>collectionCard('forestOpen','무의식의 숲','달빛 아래 일곱 번의 선택','forest.open()','').replace('종목 선택','숲으로');
 const art=(i,title)=>`<div class="fw-art" role="img" aria-label="${title}" style="--x:${i%3*50}%;--y:${Math.floor(i/3)*50}%"></div>`;
 function intro(){
  return `${art(0,'달빛과 반딧불이 비추는 숲길')}<div class="fw-copy"><small>이야기 심리테스트 · 약 2분</small>
  <h1>무의식의 숲</h1><p>밤이 깊어지면 지도에 없는 숲이 열려요.<br>일곱 번의 선택 끝에 무엇을 만나게 될까요?</p>
  ${data.draft.length?`<button data-continue class="fw-gold">이어서 걷기 · ${data.draft.length} / 7</button>`:''}
  <button data-begin class="${data.draft.length?'':'fw-gold'}">${data.draft.length?'처음부터 다시':'숲으로 들어가기'}　→</button>
  ${data.last.length?'<button data-last>최근 결과 보기</button>':''}
  ${data.log.length?`<button data-log>숲 여정 기록장 (${data.log.length}건)</button>`:''}
  <p class="fw-note">재미와 자기이해를 위한 상징 이야기예요. 심리 진단에 사용하지 마세요. 진행 상황과 최근 결과는 이 기기에만 남아요.</p></div>`;
 }
 function scene(){
  const a=data.draft,i=a.length,[title,body,opts]=chapters[i];
  const special=i===4&&choice(a,2)[1]===choice(a,3)[1];
  const lead=special?crossings[a[2]][2]:i?echoes[i-1][a[i-1]]:'';
  return `${art(i+1,title)}<div class="fw-copy"><small>제${i+1}장　·　${title}</small>
   <div class="fw-progress">${chapters.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div>
   <h1>${lead} ${body}</h1>
   ${opts.map((_,j)=>`<button data-pick="${j}"><em>${'ABCD'[j]}</em>${option(a,i,j)[0]}</button>`).join('')}
   <button class="fw-text" data-back>‹ ${i?'이전 장면':'숲 입구'}</button></div>`;
 }
 // Rows and columns follow the saved option indices, including special lake routes.
 const readings=[
  [
   '말없이 눈을 맞춰 주는 사슴 곁에서 지도를 펼쳤어요. 누군가 옆에 있어 주면 오히려 혼자서도 멀리 갈 계획을 세울 수 있는 모습이에요. 새로운 일을 앞두고 조언보다 “일단 들어 줄래?”라는 부탁이 더 잘 맞을 때가 있겠어요.',
   '사슴과 눈을 맞춘 뒤 창가에 자리를 잡았어요. 두 장면 모두 서둘러 무언가를 말할 필요가 없었죠. 같은 공간에서 각자 책을 읽다가 눈이 마주치면 웃는 사이, 그런 거리에서 마음이 풀리는지 떠올려 보세요.',
   '사슴이 조용히 곁을 지켜 주자 이번에는 당신이 불을 살렸어요. 마음을 길게 설명하기보다 식어 가는 찻잔을 다시 채우는 식으로 애정을 건네는 모습이 보여요. 오늘 누군가 알아줬으면 하는 작은 수고도 있었나요?',
   '사슴과는 눈빛을 나누고, 처음 보는 사람에게는 글을 남겼어요. 가까운 사람과 나누는 침묵도, 시간을 두고 다듬은 말도 소중한가 봐요. 대화가 끝난 뒤에야 생각난 진심을 짧은 글로 보내 봐도 좋겠어요.',
   '토끼가 먼저 다가오자 지도를 함께 볼 여유가 생겼어요. 처음 한마디를 건네는 건 어색해도 반겨 주는 사람이 있으면 금세 다음 약속을 제안하는 모습이에요. 최근 당신의 긴장을 풀어 준 첫마디는 무엇이었나요?',
   '토끼의 반가운 인사를 받아들이고 창가에 앉았어요. 만남의 기쁨과 혼자 쉬는 시간이 모두 필요한 장면이에요. 즐거운 약속 뒤에 잠깐 혼자 걷는 시간을 남겨 두면 어떤 기분일까요?',
   '작은 토끼가 먼저 다가왔고 당신은 따뜻한 자리를 만들었어요. 반가움을 느끼면 상대가 편히 머물 방법까지 생각하는 모습이에요. 손님을 맞을 때 나도 그 옆에 앉아 쉴 자리를 남겨 두는지 살펴보세요.',
   '토끼에게서 받은 환대를 다음 손님에게 쪽지로 돌려줬어요. 낯선 곳에서 먼저 아는 척해 준 한 사람의 힘을 기억하는 선택이에요. 지금 주변에 그런 첫인사가 필요한 사람이 떠오르나요?',
   '곰에게 길을 맡길 수도 있었지만 오두막에서는 직접 지도를 펼쳤어요. 든든한 동행이 있을 때 오히려 내 판단을 시험해 보고 싶은 마음이 보여요. 도움받고 싶은 부분과 내가 정하고 싶은 부분을 따로 말해 보세요.',
   '곰이 길목을 지키는 동안 창밖을 볼 수 있었어요. 마음 놓고 쉬려면 먼저 누군가와 책임을 나눌 필요가 있었는지도 몰라요. 평소 혼자 맡던 일 중 오늘 한 가지만 부탁한다면 무엇일까요?',
   '바깥에서는 곰이 길을 지키고 안에서는 당신이 불을 지켜요. 서로 다른 일을 맡아도 한쪽에만 부담이 쏠리지 않는 관계가 그려져요. 가까운 사이일수록 각자 무엇을 맡고 있는지 한 번 말로 확인해 보세요.',
   '곰이 지켜 준 길을 지나 다음 손님에게 말을 남겼어요. 나를 안심시켜 준 경험을 다른 사람의 길잡이로 바꾸는 선택이에요. 처음 온 사람에게 꼭 알려 주고 싶은 작은 요령이 있나요?',
   '먼 곳을 부르는 늑대의 목소리에 이끌려 지도를 펼쳤어요. 함께 꿈을 크게 이야기할 수 있는 사람 곁에서 호기심이 커지는 모습이에요. 둘이 나눈 근사한 계획 하나에 날짜를 붙여 보면 어떨까요?',
   '늑대가 부르는 먼 길을 택하고도 창밖을 바라볼 시간을 냈어요. 설레는 제안을 받아도 답하기 전에 그 안에 있는 내 모습을 가만히 그려 보고 싶은 마음이 보여요. 잠깐의 침묵이 망설임인지 기대인지 살펴보세요.',
   '늑대를 따라 모험에 나선 당신이 오두막에서는 장작을 넣었어요. 돌아와 쉴 자리를 마련해 두면 더 멀리 떠날 수 있다는 이야기로 읽혀요. 새 도전을 해도 꼭 지키고 싶은 일상 한 가지는 무엇인가요?',
   '먼 곳의 울음에 이끌린 사람이 이번에는 누군가에게 쪽지를 남겼어요. 내 발견을 다음 사람과 나눌 때 여행이 완성되는 장면이에요. 요즘 혼자 알고 있기 아까웠던 장소를 누구에게 소개하고 싶나요?'
  ],
  [
   '열쇠에는 두 손이 있었지만 호수 앞에서는 직접 돌을 짚었어요. 곁에 사람이 있다는 안도감과 내 발로 확인하고 싶은 마음이 함께 있네요. 함께 일할 때 각자 결정할 수 있는 범위를 정해 보면 어떨까요?',
   '두 손을 고르고도 물결이 잦아들 때까지 기다렸어요. 도움을 받고 싶어도 먼저 마음을 정리할 시간이 필요한 장면이에요. “조금만 기다려 줘. 정리되면 같이 얘기하자”라는 말이 어울려요.',
   '열쇠에 새겨진 손이 실제로 눈앞에 나타나자 그 손을 잡았어요. 막연히 함께하고 싶다는 바람을 도움을 받아들이는 행동으로 옮겼네요. 누군가 도와주겠다고 할 때 떠오르는 첫 대답은 무엇인가요?',
   '두 손을 마음에 품은 채 길이 없는 물 위에서 별을 따라갔어요. 믿어 주는 사람이 있다는 감각이 새로운 시도를 가능하게 했을지도 몰라요. 모험을 떠날 때 가장 먼저 소식을 전하고 싶은 사람을 떠올려 보세요.',
   '뿌리는 땅속에 있을 때 나무를 지탱하지만 당신은 그 뿌리로 다리를 만들었어요. 익숙한 기술을 다른 용도로 써서 난관을 넘는 모습이에요. 지금의 문제와 닮은 일을 예전에 어떻게 해결했는지 돌아보세요.',
   '뿌리를 고른 뒤 물결부터 살폈어요. 흔들리지 않을 조건을 찾는 동안 성급한 결정을 피할 수 있죠. 다만 물결이 완전히 멎지 않는 날도 있어요. 어느 정도면 출발해도 괜찮을지 기준 하나를 세워 보세요.',
   '뿌리에서 찾은 든든함이 호수에서는 둘이 맞추는 노 젓는 박자로 바뀌었어요. 혼자 계획을 완성하기보다 약속을 지키는 동료가 있을 때 안심되는 장면이에요. 같이 정한 작은 약속부터 시작해 보세요.',
   '뿌리 무늬를 따라와서 마지막에는 별빛을 골랐어요. 평소 익힌 것이 받쳐 주면 정해진 길 밖으로도 발을 내딛을 수 있겠어요. 지금 가진 경험 중 어떤 것이 새 시도를 뒷받침해 주나요?',
   '날개를 떠올리면서도 한 칸씩 돌을 확인했어요. 원하는 변화의 크기와 오늘 내딛는 걸음의 크기는 달라도 괜찮아요. 큰 계획을 이번 주 안에 끝낼 수 있는 작은 실험으로 줄여 보세요.',
   '새는 앞서 날아갔지만 당신은 물결 앞에서 멈췄어요. 변화가 기대되는 마음과 지금은 조금 더 살펴보고 싶은 마음이 공존해요. 기다리는 동안 꼭 확인하고 싶은 게 한 가지 있다면 무엇일까요?',
   '혼자 날아갈 수 있는 새를 고르고도 배에서는 박자를 맞췄어요. 내 방향을 지키면서 동행의 속도도 살피는 모습이에요. 이번엔 둘이 같은 목적지를 떠올리고 있는지 먼저 물어보세요.',
   '열쇠에서 튀어나온 새의 그림자가 물 위의 길이 됐어요. 상상한 장면을 곧바로 시험해 보는 힘이 돋보여요. 흥미가 확 생긴 아이디어일수록 돌아올 수 있는 작은 규모로 먼저 해 보면 좋겠어요.',
   '초승달이 비춘 물가에서 징검돌을 살폈어요. 마음을 들여다본 뒤에는 구체적으로 확인할 단서가 필요했나 봐요. 막연히 걱정되는 일과 오늘 확인할 수 있는 사실을 한 줄씩 나눠 적어 보세요.',
   '초승달이 비춘 호수에서 마주한 건 내 얼굴이었어요. 결정을 앞두고 몸이 먼저 보내는 신호를 알아차릴 시간을 가졌네요. 두 선택지를 소리 내어 읽을 때 어느 쪽에서 어깨가 편해지는지 느껴 보세요.',
   '달을 바라보던 고요함을 배 위에서는 누군가와 나눴어요. 어려운 이야기도 마주 앉기보다 같은 방향을 보며 걸을 때 더 쉽게 풀릴 수 있어요. 산책을 함께하고 싶은 사람이 있나요?',
   '초승달의 가느다란 빛에서 시작해 별이 가리키는 물길을 골랐어요. 혼자 생각하는 동안 생긴 작은 호기심을 따라 움직이는 모습이에요. 최근 자꾸 눈에 밟히던 일 하나에 시간을 내어 보세요.'
  ]
 ];
 const wishes=[
  '편지 한 통을 간직하면서 완벽해야 한다는 부담을 내려놨어요. 잘 다듬은 답장보다 “네 얘기가 생각났어”라는 한마디가 먼저 필요한 관계도 있어요.',
  '편지를 품고 시작의 두려움을 흘려보냈어요. 오래 뜸했던 사람에게 먼저 말을 거는 일도 새로운 시작이 될 수 있어요. 답을 기대하지 않고 전하고 싶은 소식이 있나요?',
  '앞날을 다 알 수 없는 순간에 손에 남은 건 한 사람의 글씨였어요. 앞으로의 약속보다 이미 나눈 기억에서 위안을 얻었던 날을 떠올려 보세요.',
  '편지는 남았고 미처 못 한 말의 무게는 가벼워졌어요. 편지 속 누군가에게 지금 한 줄을 보탠다면 고맙다는 말, 미안하다는 말, 보고 싶다는 말 중 어디서 시작하고 싶나요?',
  '승차권은 챙기고 잘해야 한다는 마음은 두고 왔어요. 처음 가는 곳에서 길을 헤매도 된다는 허락이 이번 여행의 진짜 선물일지 몰라요.',
  '출발할 표는 이미 손에 있었고 다리에서 남겨 둔 건 시작에 대한 두려움이었어요. 준비를 하나 더 하기 전에 첫발을 내디딜 날짜부터 골라 보면 어떨까요?',
  '목적지가 낯선 표를 고른 사람이 내일의 불안을 내려놓았어요. 모르는 게 많아도 내 마음대로 바꿀 수 있는 일정 하나가 있으면 훨씬 편하게 떠날 수 있겠어요.',
  '새로운 곳으로 가는 표와 전하지 못한 말이 함께 등장했어요. 다음 장으로 넘어가기 전에 어떤 인사를 남기고 싶은지, 보내지 않을 편지에라도 적어 보세요.',
  '빈 책을 고른 뒤 잘 써야 한다는 부담을 내려놓았어요. 첫 페이지에 누구에게도 보여 줄 필요 없는 엉뚱한 문장 하나를 적는다면 무엇이 좋을까요?',
  '마음대로 채울 수 있는 책은 처음 한 줄이 가장 어렵기도 하죠. 제목이나 목차를 정하기 전에 오늘 유독 기억에 남은 장면부터 그려 보세요.',
  '빈 페이지를 간직하면서 내일을 걱정하는 마음을 보내 줬어요. 아직 정해지지 않은 일이 하나 있다면, 그 덕분에 여전히 가능한 선택도 한 가지 찾아보세요.',
  '전하지 못한 마음과 빈 종이가 만났어요. 상대에게 꼭 보여 줄 필요는 없어요. 그때 차마 끝내지 못했던 문장을 내 말로 끝까지 써 보는 것만으로도 의미가 있어요.',
  '등불을 꺼뜨리지 않고도 늘 잘해야 한다는 부담은 놓을 수 있었어요. 하루쯤 밝기가 약해져도 오래 이어 가고 싶은 일이 무엇인지 떠올려 보세요.',
  '새 길의 끝까지 보이지 않아도 등불은 발앞을 밝혀 줘요. 첫 시도가 잘 풀리지 않아도 다시 해 볼 수 있도록 무엇을 가까이 두면 좋을까요?',
  '꺼지지 않는 등불을 챙기고 앞날의 불안을 흘려보냈어요. 계획이 달라진 날에도 나를 붙잡아 주는 식사나 산책 같은 익숙한 습관을 하나 꼽아 보세요.',
  '등불을 들고 다리 위에 선 장면은 늦게까지 누군가를 기다리는 창가를 닮았어요. 오래 묵은 이야기를 꺼내기 어렵다면 먼저 “요즘 어떻게 지내?”라고 물어도 좋아요.'
 ];
 const promises=[
  ['일주일 뒤 돌아봤을 때 무엇이 조금 달라져 있으면 좋을까요?','미뤄 둔 일에서 5분이면 되는 첫 단계만 해 보세요.'],
  ['언젠가 다시 만난다면 어떤 모습으로 반겨 주고 싶나요?','같이 웃었던 기억 하나를 적어 두세요.'],
  ['누구의 시계도 신경 쓰지 않는다면 어떤 속도로 걷고 싶나요?','오늘 한 가지는 서두르지 않고 끝낼 시간을 남겨 두세요.'],
  ['실패해도 아무에게도 설명할 필요가 없다면 무엇부터 해 보고 싶나요?','평소 궁금했던 곳 한 군데를 지도에 표시해 보세요.']
 ];
 const reminders=[
  '혼자 정리하는 시간이 길어지면 가까운 사람은 당신이 어떤 도움을 원하는지 알기 어려울 수 있어요. 생각 중이라고 한마디만 알려 줘도 기다리기가 쉬워져요.',
  '상대의 기분을 먼저 살핀 날에는 내 몫의 바람이 뒤로 밀릴 수도 있어요. “나는 이게 좋아”라고 말할 기회도 한 번 남겨 두세요.',
  '준비를 잘하는 만큼 아직 정해지지 않은 부분이 유난히 크게 보일 수 있어요. 지금 꼭 알아야 할 것과 가면서 알아도 될 것을 구분해 보세요.',
  '다음 길이 궁금해질 때 지금 걷는 길에서 무엇이 좋았는지 놓치기 쉬워요. 새로운 계획을 더하기 전에 끝까지 가져갈 일 하나를 골라 보세요.'
 ];
 function interpret(a){
  const {path,second,points}=outcome(a);
  const pairs=[readings[0][4*a[0]+a[1]],readings[1][4*a[2]+a[3]],wishes[4*a[4]+a[5]]];
  const promise=promises[a[6]],main=paths.indexOf(path);
  const ties=paths.filter((_,i)=>points[i]===points[main]);
  const reason=ties.length>1
   ?`${ties.map(p=>p[1]).join('·')} 주제가 각각 ${points[main]}번으로 나란히 나왔어요. 그중 가장 나중에 선택한 ‘${path[1]}’에서 이번 이야기의 제목을 가져왔어요.`
   :`일곱 장면 중 ${points[main]}번, ‘${path[1]}’ 쪽으로 마음이 기울었어요.`;
  return {path,second,points,pairs,promise,reason,reminder:reminders[main]};
 }
 function section(a,i,text){
  const titles=['나를 편하게 하는 관계','낯선 문제를 만났을 때','간직할 것과 내려놓을 것'];
  const j=i*2;
  return `<section class="fw-reading"><small>0${i+1}　${chapters[j][0]} × ${chapters[j+1][0]}</small>
   <h2>${titles[i]}</h2><p>${text}</p>
   ${[j,j+1].map(k=>symbol(a,k)).join('')}</section>`;
 }
 function symbol(a,i){
  const [label,,meaning]=choice(a,i);
  return `<article>${art(i+1,chapters[i][0])}<div><b>${label}</b><p>${meaning}</p></div></article>`;
 }
 function ending(){
  const entry=(fromLog&&data.log[selectedLog])?data.log[selectedLog]:{a:data.last,date:Date.now()};
  const a=entry.a,{path,second,points,pairs,promise,reason,reminder}=interpret(a);
  const epilogue=['나무 사이로 비친 내 그림자가 고요히 고개를 끄덕여요.','멀리서 낯익은 목소리가 내 이름을 불러요.','어젯밤 지나온 길에 작은 등불들이 하나씩 켜져요.','산등성이 너머, 아직 이름 없는 길이 모습을 드러내요.'][paths.indexOf(path)];
  return `${art(8,'산 너머로 떠오르는 아침 해')}<div class="fw-copy">
   <small>${companion(a[0])} 함께한 여정　·　${path[1]}${second?' + '+second[1]:''}</small>
   <h1>${path[0]}</h1><p>${epilogue} ${path[2]}</p>
   <div class="fw-counts">${paths.map((p,i)=>`<span>${p[1]} <b>${points[i]}회</b></span>`).join('')}</div>
   <p class="fw-note">${reason}</p>
   <div class="fw-tools"><button data-save>카드 저장</button><button class="fw-gold" data-share>결과 공유</button></div>
   <div id="forestStatus" role="status"></div>
   ${pairs.map((text,i)=>section(a,i,text)).join('')}
   <section class="fw-reading"><small>04　마지막 별의 문</small><h2>숲에서 가져온 한마디</h2>
    ${symbol(a,6)}<p>${promise[0]}</p>
    <h2>놓치기 쉬운 마음</h2><p>${reminder}</p>
    <blockquote>오늘 해 볼 작은 일<br>${path[3]} ${promise[1]}</blockquote>
   </section>
   <p class="fw-note">오늘 고른 장면을 엮은 상징 이야기예요. 마음에 닿는 대목만 가볍게 간직하세요.</p>
   <button data-begin>다시 걷기</button>${data.log.length?`<button data-log>여정 기록장 (${data.log.length}건)</button>`:''}<button data-menu>숲 입구로</button>
   <button class="fw-text" data-erase>이 결과 지우기</button></div>`;
 }
 function journal(){
  return `<div class="fw-copy"><small>무의식의 숲</small><h1>숲 여정 기록장</h1>
   <p>지나온 밤의 선택들을 날짜별로 다시 꺼내 볼 수 있어요. (최근 24건 보관)</p>
   ${data.log.map((r,i)=>{
    const {path}=outcome(r.a),dt=new Date(r.date).toLocaleDateString('ko-KR',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
    return `<button data-record="${i}"><em>${i+1}</em><div><b>${path[0]}</b><br><small>${dt} · ${companion(r.a[0])} 여정</small></div></button>`;
   }).join('')||'<p class="fw-note">아직 완주한 여정이 없어요.</p>'}
   <button class="fw-text" data-menu>‹ 숲 입구로</button></div>`;
 }
 function render(next){
  page=next;
  const html=next==='intro'?intro():next==='scene'?scene():next==='log'?journal():next==='end'?ending():
   `<div class="fw-copy"><h1>${next==='erase'?'이 결과를 지울까요?':'진행한 선택을 지우고 다시 시작할까요?'}</h1>
   <button data-confirm class="fw-gold">${next==='erase'?'지우기':'다시 시작'}</button><button data-back>취소</button></div>`;
  view.innerHTML=`<div id="moonwood"><nav><button data-menu>‹ ${next==='intro'?(hub.inMind?.()?'달빛 서재':'한판'):'숲 입구'}</button>
   <button data-audio ${hub.sound()?'':'disabled'}>${!hub.sound()?'한판 소리 꺼짐':data.mute?'소리 켜기':'♫ 소리 끄기'}</button></nav>
   ${saved?'':'<p role="alert">이 기기에 저장하지 못했어요.</p>'}${html}</div>`;
  view.firstElementChild.onclick=handle;
  window.scrollTo(0,0);
  const h=view.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});
 }
 function open(){screen='forest';view.className='woodland';render('intro')}
 function menu(){stop();if(page==='intro')home();else render('intro')}
 function back(){
  if(page==='scene'&&data.draft.length){data.draft.pop();save();render('scene')}
  else if(page==='erase')render('end');
  else if(page==='end'&&fromLog)render('log');
  else menu();
  return true;
 }
 function start(){data.draft=[];save();render('scene');sound()}
 function handle(e){
  const btn=e.target.closest('button');if(!btn)return;
  const d=btn.dataset;
  if('menu' in d)return menu();
  if('back' in d)return back();
  if('audio' in d){data.mute=!data.mute;save();sound();btn.textContent=data.mute?'소리 켜기':'♫ 소리 끄기';return}
  if('continue' in d){render('scene');sound();return}
  if('begin' in d)return data.draft.length?render('reset'):start();
  if('confirm' in d){
   if(page==='reset')return start();
   if(fromLog&&data.log[selectedLog]){
    data.log.splice(selectedLog,1);
    data.last=data.log[0]?.a||[];
    save();
    return render(data.log.length?'log':'intro');
   }
   data.last=[];if(data.log.length)data.log.shift();data.last=data.log[0]?.a||[];save();menu();return;
  }
  if('last' in d){fromLog=false;render('end');sound();return}
  if('log' in d){render('log');return}
  if('record' in d){selectedLog=+d.record;fromLog=true;render('end');sound();return}
  if('erase' in d)return render('erase');
  if('pick' in d){
   data.draft.push(+d.pick);
   const done=data.draft.length===7;
   if(done){data.last=data.draft;data.log=[{a:data.draft,date:Date.now()},...data.log].slice(0,24);data.draft=[];fromLog=false;selectedLog=0}
   save();render(done?'end':'scene');return;
  }
  if('save' in d||'share' in d)exportCard('share' in d);
 }
 // Draw a self-contained postcard so Android file:// canvases stay exportable.
 function postcard(path,second){
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1200;
  const c=canvas.getContext('2d'),sky=c.createLinearGradient(0,0,0,800);
  sky.addColorStop(0,'#081329');sky.addColorStop(.7,['#597bb4','#9e6688','#347570','#7560b2'][paths.indexOf(path)]);sky.addColorStop(1,'#ffc889');
  c.fillStyle=sky;c.fillRect(0,0,900,1200);
  c.fillStyle='#fff2ce';
  for(let n=0;n<190;n++){c.beginPath();c.arc(n*337%900,n*n*23%530,1+n%3*.55,0,7);c.fill()}
  c.shadowBlur=52;c.shadowColor='#ffddb4';c.beginPath();c.arc(450,460,112,0,7);c.fill();c.shadowBlur=0;
  for(let j=0;j<3;j++){
   c.fillStyle=['#444067','#222e49','#0b1e2b'][j];
   c.beginPath();c.moveTo(0,1200);
   for(let x=0;x<=900;x+=3)c.lineTo(x,610+j*90+63*Math.sin(x*.009+2*j)+14*Math.sin(x*.034+j));
   c.lineTo(900,1200);c.fill();
  }
  for(let x=0;x<=900;x+=25){
   const h=80+Math.abs(x-450)*.65+45*Math.cos(x);
   for(let i=0;i<6;i++){
    const y=880-h+i*h*.14,w=h*(.05+i*.025);
    c.beginPath();c.moveTo(x,y);c.lineTo(x-w,y+h*.35);c.lineTo(x+w,y+h*.35);c.fill();
   }
  }
  c.textAlign='center';
  function line(t,y,size,ink='#fff2ce'){
   c.font='bold '+size+'px sans-serif';c.fillStyle=ink;c.fillText(t,450,y,804);
  }
  line('한판    ✦    무의식의 숲',110,32);line(path[0],238,64);
  line('나의 숲에 남은 것  ·  '+path[1]+(second?' + '+second[1]:''),910,36);
  const summary=[
   ['잠시 멈추면 작은 소리까지 들려요.','내 속도대로 걸을 때 방향이 또렷해져요.'],
   ['서로 보폭을 맞추는 순간을 아껴요.','내가 건넨 작은 온기가 누군가의 길을 밝혀요.'],
   ['오늘의 작은 준비가 내일의 나를 도와요.','한 걸음씩 디딜 곳을 찾으며 길을 만들어요.'],
   ['처음 보는 풍경 앞에서 눈이 반짝여요.','작은 호기심 하나가 다음 여행의 시작이에요.']
  ][paths.indexOf(path)];
  summary.forEach((text,i)=>line(text,974+i*43,31,'#ebf2f6'));
  line(path[3],1088,28,'#ebf2f6');line('dizany.github.io/hanpan-web/',1160,27,'#a1c9cb');
  return canvas;
 }
 async function exportCard(share){
  const active=(fromLog&&data.log[selectedLog])?data.log[selectedLog].a:data.last;
  const {path,second}=outcome(active),el=document.getElementById('forestStatus');
  const canvas=postcard(path,second),name='Hanpan-Forest.png';
  try{
   if(location.href.startsWith('file:///android_asset/')){
    window.prompt(share?'forest-share':'forest-save',canvas.toDataURL().split(',')[1]);return;
   }
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(!blob)throw Error();
   if(share&&navigator.share){
    const file=new File([blob],name,{type:'image/png'});
    if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:path[0]});
    else await navigator.share({text:'무의식의 숲 · '+path[0],url:'https://dizany.github.io/hanpan-web/'});
    return;
   }
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   el.textContent=share?'공유 메뉴를 지원하지 않아 카드를 다운로드했어요. 이미지 파일을 공유해 주세요.':'카드 다운로드를 요청했어요.';
  }catch(e){el.textContent=e.name==='AbortError'?'공유를 취소했어요.':'저장 또는 공유할 수 없어요. 브라우저 설정을 확인해 주세요.'}
 }
 return {card,open,back,playing:()=>false,unfinished:()=>!!data.draft.length};
})();
