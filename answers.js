// Book of Answers: local reflective decision oracle. No questions or entries leave the device.
const answers=(()=>{
 const key='answers.v1';
 const topics=['직감','선택과 도전','관계와 마음','일과 진로','잠시 멈춤'];
 // [page, verdict, reflection, action, topicMask]
 const pages=[
  [14,'망설일 이유가 전혀 없습니다.','이미 마음 한쪽에서는 충분히 저울질이 끝났어요. 이제는 생각보다 첫 발을 떼는 쪽이 답에 가깝습니다.','오늘 안에 가장 작은 실행 한 가지를 바로 시작해 보세요.'],
  [21,'지금은 한 걸음 물러서서 지켜보세요.','서두르면 보이지 않던 빈틈이 잠깐의 여유 속에서 선명해집니다. 오늘의 침묵이 내일의 유리한 패가 될 수 있어요.','결론을 내리기 전, 내일 아침까지 한 번만 더 미뤄 보세요.'],
  [28,'예상치 못한 곳에서 실마리가 풀립니다.','지금 정면으로만 보던 문제를 살짝 비틀어 바라볼 때예요. 전혀 다른 사람이나 취미에서 힌트가 올 수 있습니다.','평소 잘 찾지 않던 사람이나 메모를 한 번 들여다보세요.'],
  [35,'오늘은 결론을 내리지 마세요.','감정이 조금 앞섰거나 정보가 아직 다 모이지 않았을 가능성이 큽니다. 빈칸을 남겨 두는 것도 현명한 선택이에요.','판단 대신 확인해야 할 사실 두 가지만 적어 두세요.'],
  [42,'이미 마음속으로는 답을 정해 두셨군요.','누군가의 허락이나 확신을 기다리고 있을 뿐, 당신이 원하는 방향은 꽤 분명합니다. 스스로의 감각을 믿어도 좋아요.','누구에게도 묻지 않고 내 마음의 1순위만 종이에 적어 보세요.'],
  [49,'가벼운 시도로 먼저 두드려 보세요.','전부를 걸기 전에 작게 시험해 볼 수 있는 길이 열려 있습니다. 실패해도 돌아올 수 있는 크기로 시작하면 부담이 줄어요.','10분 안에 끝낼 수 있는 작은 테스트 버전을 만들어 보세요.'],
  [56,'먼저 마음을 건네는 쪽이 분위기를 바꿉니다.','상대도 망설이고 있을 확률이 높습니다. 거창한 말보다 담백한 안부나 솔직한 한 문장이 굳은 공기를 녹여요.','길게 설명하려 하지 말고 짧은 첫 문장 하나만 보내 보세요.'],
  [63,'이번에는 익숙한 기준을 잠시 내려놓으세요.','예전에 통했던 방식이 지금의 당신에게는 꼭 맞지 않을 수 있습니다. 새로운 조건에 맞춰 기준을 다시 세울 때예요.','남들의 평균이 아니라 지금 내 형편에 맞는 조건을 하나 고르세요.'],
  [70,'기다리던 소식은 생각보다 가까이 있습니다.','조바심에 문을 여러 번 두드리기보다 이미 보낸 신호가 닿을 시간을 주세요. 흐름이 서서히 당신 쪽으로 기울고 있어요.','초조함을 달랠 다른 할 일 하나를 지금 손에 쥐어 보세요.'],
  [77,'아니오, 지금은 잠시 멈추는 편이 좋습니다.','당장의 매력에 비해 뒤따르는 비용과 피로가 클 수 있어요. 거절이나 보류는 포기가 아니라 나중을 위한 보호입니다.','하지 않기로 했을 때 얻게 되는 시간과 여유를 먼저 떠올려 보세요.'],
  [84,'분명하게 선을 그을 때가 되었습니다.','모호한 태도가 오히려 서로를 지치게 만들고 있을지 모릅니다. 내가 감당할 수 있는 범위를 차분히 밝히는 편이 좋아요.','지키고 싶은 경계 한 가지를 부드럽지만 분명한 말로 정리해 보세요.'],
  [91,'혼자 껴안지 말고 신뢰하는 한 사람에게 털어놓으세요.','머릿속에서만 맴돌던 걱정은 입 밖으로 꺼내는 순간 크기가 절반으로 줄어듭니다. 조언보다 들어주는 귀가 필요해요.','가장 편하게 이야기할 수 있는 사람 한 명을 떠올려 연락해 보세요.'],
  [98,'준비는 이미 충분합니다. 완벽을 기다리지 마세요.','100% 확신이 드는 날은 생각보다 늦게 옵니다. 지금 가진 70%의 준비로도 부딪히며 나머지를 채워 갈 수 있어요.','부족한 목록 대신 이미 갖추어진 강점 세 가지를 먼저 써 보세요.'],
  [105,'속도를 절반으로 줄이면 진짜 원하는 게 보입니다.','남의 속도에 맞추느라 내 호흡을 놓치고 있을지도 몰라요. 잠깐 느려진다고 해서 중요한 기회가 사라지지는 않습니다.','오늘 일정 중 덜 급한 일 하나를 내일로 옮겨 숨을 고르세요.'],
  [112,'작은 우연을 그냥 지나치지 마세요.','오늘 스친 문장, 우연히 겹친 일정, 문득 떠오른 이름에 작은 힌트가 숨어 있을 수 있습니다. 호기심을 열어 두세요.','오늘 하루 눈에 띈 인상적인 장면 하나를 기록해 두세요.'],
  [119,'돌아가더라도 정직한 길을 택하세요.','당장은 지름길이 달콤해 보여도, 마음이 찜찜한 선택은 나중에 더 큰 에너지로 돌아옵니다. 떳떳한 쪽이 결국 가장 빨라요.','스스로에게 숨기고 싶은 구석이 없는지 한 번만 되물어 보세요.'],
  [126,'과거의 실수에 발목 잡히지 마세요.','그때의 당신은 그때 알 수 있는 만큼만 알고 선택했습니다. 이제는 다른 경험을 가진 지금의 당신이 새로 고를 차례예요.','지나간 후회 대신 오늘 새로 바꿀 수 있는 첫 행동만 남겨 두세요.'],
  [133,'두 갈래 중 마음이 조금 더 따뜻해지는 쪽을 고르세요.','논리적인 점수가 비슷하다면, 오래 버틸 힘을 주는 건 결국 애정과 호기심입니다. 설렘이 남는 쪽이 길게 갑니다.','두 선택지를 떠올렸을 때 호흡이 편해지는 쪽을 체크해 보세요.'],
  [140,'당신의 노력이 곧 눈에 보이는 모양을 갖출 것입니다.','아직 겉으로 드러나지 않았을 뿐, 보이지 않는 곳에서 기반이 단단히 쌓이고 있어요. 방향을 흔들지 말고 조금만 더 이어 가세요.','지금까지 해 온 기록을 훑어보며 스스로를 한 번 칭찬해 주세요.'],
  [147,'조건을 바꾸면 의외로 쉽게 합의할 수 있습니다.','전부 아니면 전무로 보였던 문제가 사실은 시간, 분량, 순서만 조금 조정해도 풀리는 일일 수 있어요.','대안 B를 하나 더 적어 상대나 스스로에게 제안해 보세요.'],
  [154,'오늘은 받는 것보다 먼저 건네는 날로 삼아 보세요.','작은 친절이나 정보, 응원을 먼저 나누면 막혀 있던 관계와 일의 흐름이 자연스럽게 풀리기 시작합니다.','고마웠던 사람에게 짧은 감사 한 줄을 남겨 보세요.'],
  [161,'굳이 지금 모든 사람을 납득시킬 필요는 없습니다.','모두의 박수를 받으려다 정작 내 핵심을 잃어버릴 수 있어요. 지금 이 선택의 책임을 질 사람은 결국 당신 자신입니다.','내 편이 되어 줄 한 사람과 내 기준 하나만 먼저 챙기세요.'],
  [168,'환경을 살짝 바꾸면 생각도 함께 달라집니다.','같은 자리에서 같은 고민만 반복할수록 시야가 좁아져요. 산책길, 카페, 책상 정리처럼 물리적 전환이 해답을 데려옵니다.','잠시 자리에서 일어나 다른 공간으로 15분만 이동해 보세요.'],
  [175,'그 질문은 아직 조금 이릅니다. 기본부터 다지세요.','먼 미래의 결과까지 한 번에 당겨 쓰려다 지금 해야 할 첫 단추가 흔들릴 수 있어요. 오늘 할 수 있는 한 칸에 집중하세요.','오늘 밤 전까지 끝낼 수 있는 가장 기초적인 일 하나만 고르세요.'],
  [182,'뜻밖의 거절이 더 좋은 길로 안내할 수도 있습니다.','원하던 문이 닫히는 순간 당황스럽지만, 그 덕분에 내게 정말 맞는 다른 문이 눈에 들어오곤 합니다. 너무 자책하지 마세요.','만약 이 길이 안 되더라도 쓸 수 있는 예비 계획 하나를 적어 두세요.'],
  [189,'말보다 숫자와 기록을 먼저 확인하세요.','느낌만으로는 낙관하거나 불안해지기 쉽습니다. 실제 날짜, 비용, 시간표를 펼쳐 보면 의외로 답이 깔끔해져요.','막연한 감정을 구체적인 숫자와 기한으로 바꿔 적어 보세요.'],
  [196,'예, 하지만 조건 하나를 분명히 해 두세요.','좋은 흐름이지만 모호한 약속은 나중에 서운함으로 돌아옵니다. 기한이나 역할을 먼저 정해 두면 훨씬 단단해져요.','시작하기 전에 꼭 지킬 한 가지 원칙을 메모해 두세요.'],
  [203,'지금은 욕심을 한 가지 덜어낼 때입니다.','손에 쥔 게 너무 많으면 정작 중요한 기회가 왔을 때 잡을 손이 남지 않습니다. 덜 중요한 것부터 내려놓으세요.','이번 주 할 일 목록에서 한 가지를 과감히 지워 보세요.'],
  [210,'당신이 생각하는 것보다 상대는 훨씬 호의적입니다.','지레짐작으로 방어막을 치고 있지는 않나요? 조금 더 부드러운 표정으로 다가가도 괜찮은 순간입니다.','걱정하던 최악의 가정 대신 가장 담백한 질문 하나를 건네 보세요.'],
  [217,'배운 것을 써먹을 무대가 바로 눈앞에 있습니다.','더 준비해야 한다는 생각은 이제 핑계일 수 있어요. 서툴더라도 직접 부딪히며 다듬어 가는 편이 훨씬 빠릅니다.','오늘 배웠거나 알고 있는 내용으로 작은 결과물 하나를 내 보세요.'],
  [224,'잠깐의 쉼이 없으면 좋은 판단도 나오지 않습니다.','피곤할수록 사람은 극단적인 선택을 하기 쉽습니다. 지금 필요한 건 대단한 결단이 아니라 따뜻한 식사와 충분한 잠이에요.','고민을 메모장에 내려놓고 오늘 밤은 푹 쉬는 데 집중하세요.'],
  [231,'오래 미뤄 둔 약속이나 숙제를 먼저 끝내세요.','새 일을 벌여도 마음이 개운하지 않은 이유는 뒤에 남은 작은 빚 때문일지 모릅니다. 하나만 정리해도 머리가 맑아져요.','5분 안에 정리할 수 있는 미뤄 둔 일 한 가지를 지금 처리하세요.'],
  [238,'당신의 직감이 이번엔 꽤 정확합니다.','설명하기 어렵지만 찜찜하거나, 반대로 이유 없이 끌리는 감각에는 그동안 쌓인 경험이 압축되어 있어요. 무시하지 마세요.','첫 느낌이 왜 들었는지 키워드 세 개만 적어 보세요.'],
  [245,'혼자 빛나기보다 함께 맞출 때 더 커집니다.','내 방식만 고집하면 속도는 나지만 오래 가기 어렵습니다. 상대의 강점을 빌릴 수 있는 지점을 찾아보세요.','도움을 청하거나 역할을 나눌 수 있는 사람 한 명을 떠올려 보세요.'],
  [252,'다시 시작해도 결코 늦지 않았습니다.','지금까지 들인 시간이 아까워 억지로 이어 가고 있다면, 방향을 트는 용기가 오히려 시간을 아껴 줍니다.','오늘이 첫날이라면 무엇을 다르게 고를지 상상해 보세요.'],
  [259,'분위기에 휩쓸리지 말고 내 리듬을 지키세요.','주변이 바쁘게 움직인다고 나까지 급해질 필요는 없습니다. 내 보폭대로 걸어야 끝까지 완주할 수 있어요.','남과 비교하게 만드는 소식을 오늘 하루만 잠시 멀리해 보세요.'],
  [266,'사소한 디테일 하나가 결과를 갈라놓습니다.','큰 틀은 이미 괜찮습니다. 마지막 점검, 오타 하나, 약속 시간 5분 여유 같은 작은 정성이 신뢰를 완성해요.','제출하거나 말하기 전에 마지막 확인 한 번만 더 거쳐 보세요.'],
  [273,'지금의 고민은 성장하고 있다는 신호입니다.','아무런 고민이 없다면 새로운 경계에 서 있지도 않을 거예요. 흔들리는 만큼 더 단단한 기준이 만들어지고 있습니다.','한 달 전의 나와 비교해 달라진 점 한 가지를 떠올려 보세요.'],
  [280,'결국 웃게 될 선택 쪽으로 발걸음을 옮기세요.','눈앞의 체면이나 단기 이익보다 한 달 뒤, 일 년 뒤의 내가 고마워할 결정을 내릴 시간입니다.','일주일 뒤의 내가 오늘의 나에게 건넬 한 마디를 적어 보세요.'],
  [287,'열려 있는 문이 하나 더 있습니다. 아직 다 보지 않았어요.','A와 B 사이에서만 고민하고 있다면, 아예 다른 C라는 선택지가 숨어 있을 수 있습니다. 시야를 조금만 넓혀 보세요.','전혀 다른 세 번째 대안을 억지로라도 하나만 만들어 보세요.'],
  [294,'오늘의 답은 ‘조금 더 솔직해지기’입니다.','괜찮은 척, 상관없는 척이 문제를 길게 끌고 있을 수 있어요. 내가 진짜 원하는 바를 인정하는 순간 길이 열립니다.','속마음을 포장하지 않고 한 문장으로 솔직하게 적어 보세요.'],
  [301,'시간이 해결해 줄 부분과 내가 풀 부분을 나누세요.','내가 바꿀 수 없는 남의 반응까지 떠안으려 애쓰지 마세요. 내 손에 쥔 몫만 챙겨도 충분합니다.','내가 직접 통제할 수 있는 행동 한 가지에만 표시를 해 두세요.'],
  [308,'반드시 가 봐야 후회가 남지 않습니다.','해서 남는 후회보다 하지 않아서 오래 남는 미련이 더 무겁습니다. 설령 결과가 달라도 경험이 당신 편이 되어 줘요.','가장 두려워하는 결과가 실제로 일어나면 어떻게 할지 한 줄만 적어 두세요.'],
  [315,'지금은 지키는 편이 얻는 것보다 큽니다.','새로운 확장보다 이미 가진 건강, 관계, 신뢰를 단단히 묶어 두는 시기가 더 값질 때가 있습니다.','이미 내 곁에 있는 소중한 것 세 가지를 먼저 세어 보세요.'],
  [322,'기분 좋은 변화가 문턱까지 와 있습니다.','오래 묵은 답답함이 서서히 걷히고 있어요. 작은 초대나 새로운 제안을 너무 경계하지 말고 가볍게 맞아 보세요.','오늘 들어오는 작은 제안 하나를 긍정적으로 검토해 보세요.'],
  [329,'질문을 바꾸면 답도 금세 바뀝니다.','‘될까?’ 대신 ‘되게 하려면 무엇부터 할까?’로 물어보세요. 막막함이 구체적인 순서로 바뀌기 시작합니다.','고민의 문장을 “어떻게 하면 ~할 수 있을까?”로 고쳐 써 보세요.'],
  [336,'조용히 준비한 사람이 결국 판을 가져갑니다.','미리 크게 소문내기보다 내실이 채워질 때까지 묵묵히 다듬어 보세요. 조용한 집중이 가장 큰 힘을 발휘합니다.','공개하기 전까지 나만 아는 연습 목표 하나를 세워 보세요.'],
  [343,'마음이 가벼워지는 쪽이 이번엔 정답입니다.','올바름을 따지느라 숨이 막히고 있다면, 지금은 숨통이 트이는 선택이 필요할 때예요. 내 마음의 무게를 덜어 주세요.','오늘 하루 나에게 죄책감 없이 작은 선물 하나를 허락해 보세요.'],
  [350,'분명히 해낼 수 있습니다. 첫 문장만 넘기세요.','가장 어려운 건 언제나 시작하는 3분입니다. 일단 한 줄을 쓰고, 한 통을 보내고, 한 걸음을 떼면 관성이 당신을 밀어 줄 거예요.','타이머를 5분만 맞추고 지금 바로 첫 동작을 시작해 보세요.'],
  [357,'이 책장을 덮고 나면 무엇이 가장 먼저 떠오르나요?','사실 해답은 책 속 문장이 아니라, 이 글귀를 읽는 순간 당신 머릿속에 스친 그 생각에 있습니다. 그 마음을 따라가 보세요.','방금 가장 먼저 떠오른 생각 하나를 잊기 전에 붙잡아 두세요.']
 ];
 let data={log:[]};
 let saved=true;
 try{
  const raw=JSON.parse(localStorage.getItem(key)||'{}');
  if(raw&&Array.isArray(raw.log))data.log=raw.log.slice(0,40);
 }catch{}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
 }
 let page='home',topic=0,question='',current=null,fromLog=false,opening=false,audioCtx=null;
 const card=()=>collectionCard('answersOpen','결정의 책','망설이는 순간, 랜덤하게 펼치는 내면의 해답','answers.open()','').replace('종목 선택','책 펼치기');
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function chime(){
  if(!hub.sound())return;
  try{
   audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
   audioCtx.resume?.().catch(()=>{});
   const t=audioCtx.currentTime;
   [[528,.045,0],[660,.038,.06],[792,.035,.13]].forEach(([hz,vol,delay])=>{
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type='sine';o.frequency.setValueAtTime(hz,t+delay);
    g.gain.setValueAtTime(.0001,t+delay);g.gain.linearRampToValueAtTime(vol,t+delay+.02);
    g.gain.exponentialRampToValueAtTime(.0001,t+delay+.55);
    o.connect(g).connect(audioCtx.destination);o.start(t+delay);o.stop(t+delay+.58);
   });
  }catch{}
 }
 function pickRandom(){
  const idx=Math.floor(Math.random()*pages.length);
  const p=pages[idx];
  const entry={page:p[0],verdict:p[1],note:p[2],action:p[3],topic:topics[topic],q:question.trim().slice(0,60),date:Date.now()};
  current=entry;fromLog=false;
  data.log=[entry,...data.log].slice(0,40);
  save();chime();hub.buzz?.(14);
 }
 function lobby(){
  const recent=data.log.length?`<button class="ans-link" data-go="log">책갈피 기록 보기 (${data.log.length}건) ›</button>`:'';
  return `<div class="ans-banner">
   <small>제1장 · 결단의 서</small>
   <h1>결정의 책</h1>
   <p>망설이는 질문을 마음에 품고 책장을 펼치면, 지금 필요한 한 페이지가 조용히 답을 건넵니다.</p>
   <img class="ans-emblem" src="answers.svg" alt="">
  </div>
  <section>
   <h2>1. 어떤 고민을 품고 있나요?</h2>
   <div class="ans-topics">${topics.map((t,i)=>`<button type="button" data-topic="${i}" aria-pressed="${i===topic}">${t}</button>`).join('')}</div>
   <input id="ansInput" class="ans-input" type="text" maxlength="60" value="${esc(question)}" placeholder="예: 지금 먼저 연락해 볼까? (비워도 좋아요)" aria-label="마음속 질문">
  </section>
  <div class="ans-book-wrap">
   <button type="button" class="ans-tome${opening?' opening':''}" data-draw>
    <span class="ans-seal">✦</span>
    <b>심호흡을 하고 책장을 펼치세요</b>
    <span>잠시 질문을 떠올린 뒤 여기를 누르면<br>50개의 깊은 해답 페이지 중 하나가 열립니다</span>
   </button>
  </div>
  ${recent}
  <p class="ans-fine">입력한 질문과 책갈피는 기기 안에만 남고 외부로 전송되지 않습니다.</p>`;
 }
 function result(){
  const r=current||data.log[0];
  if(!r)return lobby();
  const qLine=r.q?`<div class="ans-qchip">“${esc(r.q)}”</div>`:`<div class="ans-qchip">${esc(r.topic||'직감')}에 대한 해답</div>`;
  return `<div class="ans-page">
   <span class="ans-pageNum">PAGE ${r.page}</span><br>
   ${qLine}
   <h1 class="ans-verdict">${esc(r.verdict)}</h1>
   <p class="ans-note">${esc(r.note)}</p>
   <div class="ans-action"><small>오늘의 작은 행동</small><p>${esc(r.action)}</p></div>
  </div>
  <div class="ans-row">
   <button type="button" class="ans-gold" data-save>카드로 저장</button>
   <button type="button" data-share>공유하기</button>
  </div>
  <p id="ans-status" role="status"></p>
  <div class="ans-row">
   <button type="button" data-again>다른 질문 펼치기</button>
   <button type="button" data-go="log">책갈피 (${data.log.length})</button>
  </div>
  ${fromLog?'<button type="button" class="ans-link" data-remove>이 책갈피 지우기</button>':''}
  <p class="ans-fine">스스로의 결정을 돕기 위한 사색의 문장입니다.</p>`;
 }
 function journal(){
  if(!data.log.length)return '<section><h2>책갈피가 비어 있어요</h2><p>마음이 망설여질 때 첫 페이지를 펼쳐 보세요.</p><button class="ans-gold" data-go="home">책 펼치러 가기</button></section>';
  return `<h2>저장된 책갈피 · ${data.log.length}건</h2>
   ${data.log.map((r,i)=>`<button type="button" data-record="${i}"><b>p.${r.page} · ${esc(r.verdict)}</b><small>${esc(r.q||r.topic)} · ${new Date(r.date).toLocaleDateString('ko-KR')}</small></button>`).join('')}
   <button type="button" class="ans-link" data-go="home">새 질문 펼치기 ›</button>`;
 }
 function poster(r){
  const c=document.createElement('canvas');c.width=900;c.height=1200;
  const g=c.getContext('2d'),bg=g.createLinearGradient(0,0,0,1200);
  bg.addColorStop(0,'#131128');bg.addColorStop(.55,'#2a1d44');bg.addColorStop(1,'#141226');
  g.fillStyle=bg;g.fillRect(0,0,900,1200);
  g.strokeStyle='rgba(255,217,142,0.45)';g.lineWidth=3;g.strokeRect(48,48,804,1104);
  g.strokeStyle='rgba(255,217,142,0.2)';g.lineWidth=1.5;g.strokeRect(66,66,768,1068);
  g.fillStyle='#ffe7a8';
  for(let i=0;i<70;i++){g.beginPath();g.arc((i*197)%820+40,(i*313)%1100+50,1+(i%3)*.5,0,7);g.fill()}
  g.textAlign='center';
  g.fillStyle='#ffd98e';g.font='700 28px sans-serif';g.fillText('한판   ✦   결정의 책',450,130);
  g.font='700 26px serif';g.fillText('PAGE '+r.page+'  ·  '+(r.topic||'직감'),450,210);
  if(r.q){g.fillStyle='#d8cef0';g.font='600 30px sans-serif';g.fillText('“'+r.q+'”',450,285,740)}
  g.fillStyle='#fff3d4';g.font='700 52px serif';
  const words=r.verdict.split(' '),lines=[];let cur='';
  for(const w of words){
   if((cur+' '+w).trim().length>15){lines.push(cur.trim());cur=w}else cur=(cur+' '+w).trim();
  }
  if(cur)lines.push(cur);
  lines.forEach((ln,i)=>g.fillText(ln,450,450+i*72,760));
  g.fillStyle='#dcd5ec';g.font='500 30px sans-serif';
  const nLines=[];let nc='';
  for(const w of r.note.split(' ')){
   if((nc+' '+w).trim().length>26){nLines.push(nc.trim());nc=w}else nc=(nc+' '+w).trim();
  }
  if(nc)nLines.push(nc);
  nLines.slice(0,4).forEach((ln,i)=>g.fillText(ln,450,700+i*46,740));
  g.fillStyle='#ffd98e';g.font='700 24px sans-serif';g.fillText('오늘의 작은 행동',450,960);
  g.fillStyle='#f4ecff';g.font='600 28px sans-serif';g.fillText(r.action,450,1010,740);
  g.fillStyle='#a89dc8';g.font='600 24px sans-serif';g.fillText('dizany.github.io/hanpan-web/',450,1115);
  return c;
 }
 async function send(share){
  const status=document.getElementById('ans-status'),r=current||data.log[0];
  if(!r)return;
  try{
   const c=poster(r);
   if(location.href.startsWith('file:///android_asset/')){
    window.prompt(share?'answers-share':'answers-save',c.toDataURL().split(',')[1]);return;
   }
   const blob=await new Promise(res=>c.toBlob(res,'image/png'));
   const file=new File([blob],'Hanpan-Answers.png',{type:'image/png'});
   if(share&&navigator.share){
    if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:'결정의 책 · p.'+r.page});
    else await navigator.share({text:'결정의 책 p.'+r.page+' · '+r.verdict,url:'https://dizany.github.io/hanpan-web/'});
   }else{
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    status.textContent=share?'이미지를 내려받아 공유해 주세요.':'카드 이미지를 저장했어요.';
   }
  }catch(e){status.textContent=e.name==='AbortError'?'공유를 취소했어요.':'이미지를 내보내지 못했어요.'}
 }
 function render(next){
  page=next;opening=false;
  const body=({home:lobby,result,log:journal})[page]();
  view.innerHTML=`<div id="answers"><nav><button type="button" data-back>‹ ${page==='home'?'한판':'뒤로'}</button><strong>✦ 결정의 책</strong><span></span></nav>${saved?'':'<p>저장 공간이 부족해 책갈피가 남지 않을 수 있어요.</p>'}${body}</div>`;
  const root=view.firstElementChild;
  const inp=root.querySelector('#ansInput');
  if(inp)inp.oninput=()=>{question=inp.value};
  root.onclick=handle;
  window.scrollTo(0,0);
 }
 function back(){
  if(page==='home'){home()}
  else if(page==='result'&&fromLog)render('log');
  else render('home');
  return true;
 }
 function handle(e){
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('back' in d)return back();
  if('topic' in d){topic=+d.topic;hub.sfx?.('tap');render('home');return}
  if('draw' in d){
   if(opening)return;
   opening=true;b.classList.add('opening');
   setTimeout(()=>{pickRandom();render('result')},260);
   return;
  }
  if(d.go)return render(d.go);
  if('again' in d){question='';render('home');return}
  if('record' in d){current=data.log[+d.record];fromLog=true;render('result');return}
  if('remove' in d){data.log=data.log.filter(x=>x!==current);save();render('log');return}
  if('save' in d||'share' in d)send('share' in d);
 }
 function open(){screen='answers';view.className='answers-view';render('home')}
 return {card,open,back,playing:()=>false,count:()=>data.log.length};
})();
