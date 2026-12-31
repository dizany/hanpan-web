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
 let data={draft:[],last:[],mute:false},saved=true;
 const valid=a=>Array.isArray(a)&&a.every(i=>Number.isInteger(i)&&i>=0&&i<4);
 try{
  const x=JSON.parse(localStorage.getItem(key));
  if(valid(x?.draft)&&x.draft.length<7)data.draft=x.draft;
  if(valid(x?.last)&&x.last.length===7)data.last=x.last;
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
  ${data.last.length?'<button data-last>지난 결과 보기</button>':''}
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
 function ending(){
  const a=data.last,{path,second}=outcome(a);
  const epilogue=['나무 사이로 비친 내 그림자가 고요히 고개를 끄덕여요.','멀리서 낯익은 목소리가 내 이름을 불러요.','어젯밤 지나온 길에 작은 등불들이 하나씩 켜져요.','산등성이 너머, 아직 이름 없는 길이 모습을 드러내요.'][paths.indexOf(path)];
  return `${art(8,'산 너머로 떠오르는 아침 해')}<div class="fw-copy">
   <small>${companion(a[0])} 함께한 여정　·　${path[1]}${second?' + '+second[1]:''}</small>
   <h1>${path[0]}</h1><p>${epilogue} ${path[2]}</p>
   <blockquote>${path[3]}</blockquote>
   <div class="fw-tools"><button data-save>카드 저장</button><button class="fw-gold" data-share>결과 공유</button></div>
   <div id="forestStatus" role="status"></div>
   <h2>내가 고른 일곱 가지 상징</h2>
   ${a.map((v,i)=>`<article>${art(i+1,chapters[i][0])}<div><b>${choice(a,i)[0]}</b><p>${choice(a,i)[2]}</p></div></article>`).join('')}
   <p class="fw-note">고요·연결·안정·탐색 중 가장 자주 선택한 주제를 담았어요. 횟수가 같으면 그중 나중에 고른 주제를 앞에 두었어요. 이 결과는 재미를 위한 해석이에요.</p>
   <button data-begin>다시 걷기</button><button data-menu>숲 입구로</button>
   <button class="fw-text" data-erase>지난 결과 지우기</button></div>`;
 }
 function render(next){
  page=next;
  const html=next==='intro'?intro():next==='scene'?scene():next==='end'?ending():
   `<div class="fw-copy"><h1>${next==='erase'?'지난 결과를 지울까요?':'진행한 선택을 지우고 다시 시작할까요?'}</h1>
   <button data-confirm class="fw-gold">${next==='erase'?'지우기':'다시 시작'}</button><button data-back>취소</button></div>`;
  view.innerHTML=`<div id="moonwood"><nav><button data-menu>‹ ${next==='intro'?'한판':'숲 입구'}</button>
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
   data.last=[];save();menu();return;
  }
  if('last' in d){render('end');sound();return}
  if('erase' in d)return render('erase');
  if('pick' in d){
   data.draft.push(+d.pick);
   const done=data.draft.length===7;
   if(done){data.last=data.draft;data.draft=[]}
   save();render(done?'end':'scene');return;
  }
  if('save' in d||'share' in d)exportCard('share' in d);
 }
 // Draw a self-contained postcard so Android file:// canvases stay exportable.
 function postcard(path){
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
  line('나의 숲에 남은 것  ·  '+path[1],942,40);
  line(path[3],1020,31,'#ebf2f6');line('dizany.github.io/hanpan-web/',1138,27,'#a1c9cb');
  return canvas;
 }
 async function exportCard(share){
  const path=outcome(data.last).path,el=document.getElementById('forestStatus');
  const canvas=postcard(path),name='Hanpan-Forest.png';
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
