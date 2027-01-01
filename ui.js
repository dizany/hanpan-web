const view=document.querySelector('#view');
const titles={o:'오목',j:'장기',f:'알까기'}, levels=['입문','쉬움','보통','어려움','최고수'];
let screen='',g=null,selected=-1,timer,boardAnim=0,janggiAnim=null,janggiDust=[];
const boardDpr=()=>window.hanpanDpr(3,Math.max(1.5,window.devicePixelRatio||1));
const boardCache={};
const pieceMip=new Map();
const pieceImage=new Image();
pieceImage.src='piece-ivory.webp';
pieceImage.onload=()=>{pieceMip.clear();if(screen==='play'&&g?.kind==='j')draw();};
if(document.fonts?.load)document.fonts.load('32px JanggiBrush').then(()=>{if(screen==='play'&&g?.kind==='j')draw();}).catch(()=>{});
const boardSfx=(()=>{
 let ctx,noise;
 function ensure(){
  if(!hub.sound())return null;
  if(!ctx){
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const n=ctx.sampleRate;noise=ctx.createBuffer(1,n,ctx.sampleRate);
    const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
   }catch{return null}
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  return ctx;
 }
 function burst(f0,f1,len,vol,q=1.8){
  const a=ensure();if(!a||!noise)return;
  const t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
  s.buffer=noise;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);
  f.frequency.exponentialRampToValueAtTime(Math.max(80,f1),t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  s.connect(f).connect(g).connect(a.destination);s.start(t);s.stop(t+len+.02);
 }
 function tone(f0,f1,len,vol,type='triangle'){
  const a=ensure();if(!a)return;
  const t=a.currentTime,o=a.createOscillator(),g=a.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g).connect(a.destination);o.start(t);o.stop(t+len+.02);
 }
 return {
  stone(){tone(1650,820,.042,.13,'triangle');burst(3400,1200,.038,.18,2.2)},
  wood(big=false){tone(big?230:310,big?78:115,big?.12:.085,big?.24:.18,'triangle');burst(big?980:1350,320,big?.09:.06,big?.22:.16,1.4)},
  capture(){tone(190,62,.15,.26,'sine');burst(2100,450,.11,.28,1.2)},
  gong(){tone(196,192,.72,.22,'sine');tone(392,388,.55,.11,'triangle');tone(588,582,.4,.06,'sine')},
  flick(p=1){const v=Math.min(.26,.09+p*.09);tone(1900,900,.04,v,'triangle');burst(4200,1500,.032,v*.9,2.8)},
  fall(){tone(340,115,.28,.12,'sine');burst(820,240,.22,.08,.9)},
  whoosh(){burst(380,1100,.24,.09,.8)}
 };
})();
function getPieceSprite(px){
 if(!pieceImage.complete||!pieceImage.naturalWidth)return null;
 const key=Math.round(px);
 if(pieceMip.has(key))return pieceMip.get(key);
 let cur=pieceImage,w=cur.naturalWidth,h=cur.naturalHeight;
 while(w*0.5>key){
  const nw=Math.max(key,Math.round(w*0.5)),nh=Math.max(key,Math.round(h*0.5));
  const c=document.createElement('canvas');c.width=nw;c.height=nh;
  c.getContext('2d').drawImage(cur,0,0,nw,nh);cur=c;w=nw;h=nh;
 }
 const out=document.createElement('canvas');out.width=out.height=key;
 const ctx=out.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(cur,0,0,key,key);pieceMip.set(key,out);return out;
}
function button(label,action,primary=false){return '<button class="'+(primary?'primary':'')+'" onclick="'+action+'">'+label+'</button>';}
function saved(k){try{return JSON.parse(localStorage.getItem('game-'+k))}catch{return null}}
function collectionCard(id,name,description,action,art){
    return `<section class="card arcade collection">
        <svg class="badge" aria-hidden="true" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round">${art}</svg>
        <h2>${name}</h2><p>${description}</p>
        <div class="row"><button class="primary" id="${id}" onclick="${action}">종목 선택</button></div></section>`;
}
function home(){
    relax.stop();five.stop();
    if(typeof stopSea==='function')stopSea();
    cancelAnimationFrame(boardAnim);janggiAnim=null;janggiDust=[];
    document.title="한판";
    stopRecord();
    eye.stop();
    sense.stop();
    cancelThinking();stopShot();cancelPartyAnimations();screen='home';
    document.body.classList.remove('flick-active','board-active','omok-active');view.className='';
    view.innerHTML='<h1>오늘의 한 판</h1>'+survivor.card()+defense.card()+fortress.card()+workshop.card()+sushi.card()+collectionCard('mindPortalOpen','심리테스트','결정의 책 · 타로 · 숲 · MBTI · 그림','hub.openMind()','').replace('종목 선택','서재 입장')+answers.card()+tarot.card()+forest.card()+personality.card()+sketch.card()+planet.card()+g2048.card()+blast.card()+mine.card()+solitaire.card()+bubble.card()+sudoku.card()+relax.monsterCard()+reef.card()+Object.keys(titles).map(k=>{
        const old=saved(k);
        return '<section class="card"><div class="art '+k+'" aria-hidden="true"><i>'+(k==='j'?'<span>楚</span>':'')+'</i><b>'+(k==='j'?'<span>漢</span>':'')+'</b></div><h2>'+titles[k]+'</h2><p>'+(k==='o'?'흑백의 돌로 다섯 점을 이으세요.':k==='j'?'차림을 정하고 상대 궁을 공략하세요.':'돌을 튕겨 상대 돌을 판 밖으로 밀어내세요.')+'</p><div class="row">'+button('새 대국',"settings('"+k+"')",true)+(old?button(old.end?'마지막 판 보기':'이어 두기',"resume('"+k+"')"):'')+'</div></section>';
    }).join('')+partyCardsHTML()+'<section class="card captain"><img src="barrel.svg" alt=""><h2>해적통</h2><p>잠든 해달 선장을 깨우면 패배!</p><div class="row">'+button('2~4인 대결','pirateSetup()',true)+'</div></section>'+arcadeCards()+eye.card()+recordCard()+sense.card()+cape.card()+stardrop.card()+five.cards()+relax.card();
    homeOrder.restore();
    hub.home();
}
function field(id,label,opts,index){return '<label>'+label+'<select id="'+id+'">'+opts.map((v,i)=>'<option '+(i===index?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';}
let formation={};
function formationHTML(){
    return ['han','cho'].map(id=>{
        const pair=layouts[formation[id]].replace(/마/g,'馬').replace(/상/g,'象');
        const cells=['車',pair[0],pair[1],'士','·','士',pair[2],pair[3],'車'];
        const rank=cells.map((v,i)=>[1,2,6,7].includes(i)?button(v,"swapPair('"+id+"',"+(i<3?0:2)+")"):'<span>'+v+'</span>').join('');
        return '<div class="formation '+id+'"><small>'+(id==='han'?'漢 한':'楚 초')+' · 내 자리에서 본 차림</small><div class="rank">'+rank+'</div></div>';
    }).join('');
}
function swapPair(id,start){
    const pieces=layouts[formation[id]].split('');
    [pieces[start],pieces[start+1]]=[pieces[start+1],pieces[start]];
    formation[id]=layouts.indexOf(pieces.join(''));
    document.querySelector('#formation').innerHTML=formationHTML();
}
function rematch(){
    g.counted=false;
    g.human=-g.human;
    if(g.kind==='j')[g.a,g.b]=[g.b,g.a];
    g.board=g.kind==='f'?(g.flickLayout?[]:rack(g.flickCount||5)):setup(g.kind,g.a,g.b);
    Object.assign(g,{side:1,history:[],last:-1,passes:0,captures:0,end:''});
    if(g.kind==='f'&&g.flickLayout){placingSide=1;placeFlickStones();}else enter();
}
function settings(k){
    screen='setup';const old=saved(k)||{},r=old.rule||{};
    document.body.classList.remove('flick-active','board-active','omok-active');view.className='';
    formation={cho:old.a||0,han:old.b||0};
    const lvBox=(k==='o'||k==='j')?`<div class="lvBox"><small>난이도별 AI 승률</small>${hub.boardStatsHtml(k)}</div>`:'';
    view.innerHTML='<h1>'+titles[k]+' 대국 설정</h1>'+field('mode','대국 상대',['컴퓨터','한 기기 2인'],old.duo?1:0)+field('lv','컴퓨터 난이도',levels,old.level??2)+field('seat','내 편',k==='j'?['초 · 선수','한 · 후수','무작위']:['흑 · 선수','백 · 후수','무작위'],old.seat||0)+(k==='o'?
    field('three','양쪽 3·3',['허용','금지'],r.three===false?0:1)+field('four','양쪽 4·4',['허용','금지'],r.four?1:0)+field('long','양쪽 장목',['승리','계속 진행','금지'],['승리','계속 진행','금지'].indexOf(r.long)):
    k==='j'?'<div id="formation">'+formationHTML()+'</div>':k==='f'?field('flickLayout','시작 위치',['기본 배치','직접 놓기'],old.flickLayout||0)+field('flickCount','한쪽 알 수',['3알','4알','5알','6알','7알','8알'],Math.max(0,Math.min(5,(old.flickCount||5)-3))):'')+lvBox+'<p><small>'+(k==='j'?'馬나 象을 누르면 그쪽의 두 말이 자리를 바꿉니다.':k==='o'?'흑이 먼저 둡니다. 자리를 고른 뒤 착수를 누르세요.':'내 돌을 누르고 뒤로 당겼다가 놓으세요.')+'</small></p><div class="row">'+button('대국 시작',"start('"+k+"')",true)+button('목록','home()')+'</div>';
    const mode=document.querySelector('#mode'),lv=document.querySelector('#lv');
    mode.onchange=()=>{lv.disabled=mode.selectedIndex===1;document.querySelector('#seat').disabled=lv.disabled;};mode.onchange();
}
function start(k){
    const old=saved(k);
    if(old&&!old.end&&!confirm('진행 중인 '+titles[k]+'을 새 판으로 바꿀까요?'))return;
    const idx=id=>document.getElementById(id).selectedIndex;
    const a=formation.cho,b=formation.han,seat=idx('seat');
    const human=idx('mode')?1:seat===2?(Math.random()<.5?1:-1):seat===1?-1:1;
    const flickCount=k==='f'?idx('flickCount')+3:5,flickLayout=k==='f'?idx('flickLayout'):0;
    g={kind:k,human,seat,duo:!!idx('mode'),level:idx('lv'),a,b,side:1,board:k==='f'?(flickLayout?[]:rack(flickCount)):setup(k,a,b),flickCount,flickLayout,last:-1,history:[],end:'',passes:0,captures:0,rule:k==='o'?{three:!!idx('three'),four:!!idx('four'),long:document.querySelector('#long').value}:{}};
    if(k==='f'&&flickLayout){placingSide=1;placeFlickStones();}else enter();
}
let placingSide=1;
function placeFlickStones(note=''){
    screen='placement';
    document.body.classList.remove('flick-active','board-active','omok-active');view.className='';
    view.innerHTML='<h1>알까기 돌 놓기</h1><p>흑은 아래쪽, 백은 위쪽에 각각 '+g.flickCount+'알을 놓으세요. 돌을 누르면 다시 뺄 수 있습니다.</p><canvas id="board"></canvas><p id="msg">'+note+'</p><div class="row">'+button('흑 놓기','choosePlacing(1)',placingSide===1)+button('백 놓기','choosePlacing(-1)',placingSide===-1)+button('기본 배치','defaultFlickPlacement()')+button('이 배치로 시작','finishFlickPlacement()',true)+'</div>';
    paintFlick();
    const c=document.querySelector('#board');c.style.touchAction='manipulation';
    c.onclick=e=>{
        const rect=c.getBoundingClientRect(),q={x:(e.clientX-rect.left)*arena/rect.width,y:(e.clientY-rect.top)*arenaHeight/rect.height},hit=g.board.findIndex(p=>Math.hypot(p.x-q.x,p.y-q.y)<radius+9);
        if(hit>=0){g.board.splice(hit,1);placeFlickStones('돌을 뺐습니다.');return;}
        const side=q.y>arenaHeight/2?1:-1;
        if(side!==placingSide){document.querySelector('#msg').textContent='선택한 색의 진영에 놓아 주세요.';return;}
        if(q.x<radius+14||q.x>arena-radius-14||q.y<radius+14||q.y>arenaHeight-radius-14||Math.abs(q.y-arenaHeight/2)<radius+14){document.querySelector('#msg').textContent='가장자리와 중앙선에서 조금 떨어진 곳에 놓아 주세요.';return;}
        if(g.board.filter(p=>p.s===side).length>=g.flickCount){document.querySelector('#msg').textContent='이쪽 알은 모두 놓았습니다.';return;}
        if(g.board.some(p=>Math.hypot(p.x-q.x,p.y-q.y)<radius*2+8)){document.querySelector('#msg').textContent='다른 알과 간격을 두고 놓아 주세요.';return;}
        g.board.push({x:q.x,y:q.y,s:side,vx:0,vy:0});
        if(g.board.filter(p=>p.s===side).length===g.flickCount)placingSide=-side;
        placeFlickStones();
    };
}
function choosePlacing(side){placingSide=side;placeFlickStones();}
function defaultFlickPlacement(){g.board=rack(g.flickCount);placeFlickStones('기본 배치를 불러왔습니다.');}
function finishFlickPlacement(){
    if([1,-1].some(side=>g.board.filter(p=>p.s===side).length!==g.flickCount)){document.querySelector('#msg').textContent='흑과 백을 각각 '+g.flickCount+'알씩 놓아 주세요.';return;}
    enter();
}
function save(){hub.board();try{localStorage.setItem('game-'+g.kind,JSON.stringify(g))}catch{}}
function resume(k){g=saved(k);if(g.end)g.counted=true;g.human=g.human||1;enter();}
function enter(){
    if(g.kind==='j'&&!g.end&&g.history.filter(p=>p.side===g.side&&p.board.every((v,i)=>v===g.board[i])).length>=3)g.end=sideName(g.side)+' 승리 · 같은 국면 4회 반복';
    if(screen!=="play")window.scrollTo(0,0);screen="play";selected=-1;if(g.kind==='f'){selectedFlick=null;joystickAim=null;}save();render();think();}
// Both Android edge exclusion and the fallback Back callback use the same policy.
function backModule(){
    if(stardrop.active())return stardrop;
    if(cape.active())return cape;
    return ({survivor,defense,fortress,workshop,sushi,answers,tarot,forest,personality,sketch,planet,g2048,blast,mine,solitaire,bubble,sudoku,reef,relax,five})[screen];
}
function playingNow(){
    if(document.getElementById('sheet6'))return false;
    const module=backModule();
    if(module)return module.playing();
    switch(screen){
        case 'play': return !!g&&!g.end;
        case 'record': return !!view.querySelector('canvas')?.isPlaying?.();
        case 'mini': return !!view.querySelector('canvas')&&mini?.phase!=='end';
        case 'eyePlay': return !!view.querySelector('canvas')&&!view.querySelector('#advance,#againEye');
        case 'sensePlay': return sense.playing();
        case 'pirate': return !!voyage&&!voyage.over;
        case 'rps': return !!rpsState&&!rpsState.revealed;
        case 'dice': return !!diceState.rolling;
        default: return false;
    }
}
function backHome(){
    if(hub.close()||playingNow())return true;
    const picker=view.querySelector('.fruitPicker');
    if(picker){picker.remove();return true}
    const module=backModule();
    if(module){module.back();return true}
    if(screen==='home')return hub.exitMind();
    if(screen==='placement')settings('f');
    else if(screen==='mini'&&view.querySelector('canvas'))miniSetup(mini.k);
    else if(screen==='pirate'&&voyage)pirateSetup();
    else if(screen==='rps')openRps();
    else if(screen==='eyePlay')eye.menu();
    else if(screen==='sensePlay')sense.menu();
    else if(screen==='record')openRecords();
    else home();
    return true;
}
if(location.href==='file:///android_asset/index.html'){
    window.addEventListener('DOMContentLoaded',()=>{
        let last=false;
        function sync(){
            const active=playingNow();
            if(active===last)return;
            last=active;
            window.prompt('hanpan-edges',active?'1':'0');
        }
        new MutationObserver(sync).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
        // Canvas-only transitions can change state without changing markup.
        setInterval(sync,150);
    });
}
function sideName(s){return g.kind!=='j'?(s===1?'흑':'백'):(s===1?'초':'한');}
function janggiStats(s){
    let lost='',score=s===1?0:1.5;
    for(let i=1;i<=7;i++){
        const n=g.board.filter(v=>v===s*i).length;score+=n*[0,0,13,7,5,3,3,2][i];
        lost+=' 궁차포마상사졸'[i].repeat(Math.max(0,[0,1,2,2,2,2,2,5][i]-n));
    }
    const taken=16-g.board.filter(v=>v*s<0).length;
    return {score,lost:lost||'없음',taken};
}
function janggiBar(s){
    const st=janggiStats(s),turn=!g.end&&g.side===s,human=g.duo||s===g.human,inCheck=turn&&check(g.board,s);
    const cls='janggi-bar '+(s===1?'cho':'han')+(turn?' active':'')+(turn&&!human?' ponder9':'');
    const state=g.end?'':inCheck?'<span class="janggi-check">장군!</span>':turn?'<span class="janggi-state">'+(human?'내 차례':'생각 중…')+'</span>':'';
    return '<div class="'+cls+'"><div class="janggi-side"><span class="janggi-badge">'+(s===1?'楚':'漢')+'</span><div class="janggi-info"><strong>'+sideName(s)+' <span class="janggi-score">'+st.score+'점</span></strong><span class="janggi-lost">잡음 '+st.taken+' · 잃은 말 '+st.lost+'</span></div></div>'+state+'</div>';
}
function omokPanel(side,top,note){
    const turn=!g.end&&g.side===side;
    const status=g.end?g.end:turn?(selected>=0?'선택한 자리 착수':'돌을 놓을 자리 선택'):'상대 차례';
    return '<div class="omok-panel '+(top?'opposite ':'')+(turn?'active':'')+'"><div class="omok-player"><span class="omok-stone '+(side===1?'black':'white')+'"></span><div><strong>'+(side===1?'흑':'백')+' 플레이어</strong><small>'+(turn&&note?note:status)+'</small></div></div><button class="primary" onclick="placeFor('+side+')" '+(turn?'':'disabled')+'>착수</button></div>';
}
function placeFor(side){if(g.kind==='o'&&g.duo&&g.side===side&&!g.end)place();}
function flickControl(side,top,note){
    const message=note||'내 알 선택 → 조이스틱을 뒤로 당기기';
    return '<div class="joystick-panel '+(top?'opposite':'')+'"><div class="joystick-heading"><strong>'+(side===1?'흑':'백')+' 차례</strong><small id="flick-hint">'+message+'</small></div><div id="flick-joystick" class="joystick-pad" role="group" aria-label="'+(side===1?'흑':'백')+' 알까기 조이스틱"><div class="joystick-knob"></div></div></div>';
}
function renderFlick(note=''){
    const human=g.duo||g.side===g.human,top=g.duo&&g.side===-1;
    document.body.classList.remove('board-active','omok-active');
    document.body.classList.add('flick-active');view.className='flick-game';
    const hideMsg=human&&!g.end;
    view.innerHTML='<div class="row flick-title"><h2>알까기</h2>'+button('목록','home()')+'</div><small class="flick-meta">'+(g.duo?'한 기기 2인':'컴퓨터 · '+levels[g.level])+' · '+g.history.length+'수'+aiOdds()+'</small>'+(human&&!g.end&&top?flickControl(-1,true,note):'')+'<canvas id="board"></canvas>'+(human&&!g.end&&!top?flickControl(g.side,false,note):'')+'<p id="msg"'+(hideMsg?' hidden':'')+'>'+(note||(g.end?g.end:human?'':'상대가 두는 중입니다.'))+'</p><div class="row flick-actions">'+button('무르기','undo()')+(g.end?button(g.duo?'선후 교대 재대국':'편 바꿔 한 판 더','rematch()',true):'')+'</div>';
    wireFlick();
}
let justMoved=false;
function render(note=''){
    if(g.kind==='f'){justMoved=false;renderFlick(note);return;}
    const animateMove=justMoved;justMoved=false;
    const om=g.kind==='o',human=g.duo||g.side===g.human;
    const twoOmok=om&&g.duo;
    document.body.classList.remove('flick-active');
    document.body.classList.add('board-active');
    document.body.classList.toggle('omok-active',om);
    view.className='';
    const metaRight=om&&!g.end?'빨간 × 금수':g.kind==='j'?(check(g.board,g.side)?'장군!':''):'';
    const topSide=flipped()?1:-1,botSide=flipped()?-1:1;
    const topSlot=om?(twoOmok?omokPanel(-1,true,note):'<div class="board-turn">'+(g.end||sideName(g.side)+(human?' 차례':' 생각 중…'))+'</div>'):janggiBar(topSide);
    const botSlot=om?(twoOmok?omokPanel(1,false,note):''):janggiBar(botSide);
    const endBanner=!om&&g.end?'<div class="board-end">'+g.end+'</div>':'';
    const msgText=note||(g.end?'대국이 끝났습니다.':om?'교차점을 선택하세요.':check(g.board,g.side)?'장군! 궁을 보호하세요.':'움직일 기물을 선택하세요.');
    view.innerHTML='<div class="board-head"><h2>'+titles[g.kind]+'</h2>'+button('목록','home()')+'</div><div class="board-meta"><span>'+(g.duo?'한 기기 2인':'컴퓨터 · '+levels[g.level])+' · '+g.history.length+'수'+aiOdds()+'</span><span>'+metaRight+'</span></div>'+endBanner+topSlot+'<canvas id="board"></canvas>'+botSlot+'<p id="msg">'+msgText+'</p><div class="board-actions">'+(human&&!g.end?(om?(twoOmok?'':button('착수','place()',true)):button('한 수 쉼','pass()')):'')+(human&&!g.end&&g.kind==='j'&&kingsFace()&&g.captures>0&&!check(g.board,g.side)?button('빅장 판정','acceptDraw()'):'')+button('무르기','undo()')+(g.end?button(g.duo?'선후 교대 재대국':'편 바꿔 한 판 더','rematch()',true):'')+'</div>';
    draw();hub.tools();
    if(om&&!human&&!g.end)view.querySelector('.board-turn')?.classList.add('ponder9');
    if(!om&&animateMove&&g.last>=0){
        const last=g.history.at(-1)?.board;
        const from=last?.findIndex((v,i)=>v&&!g.board[i]);
        if(from>=0){
            const captured=!!last[g.last];
            janggiAnim={from,to:g.last,piece:g.board[g.last],start:performance.now(),dur:210,captured,inCheck:check(g.board,g.side)};
            if(captured){
                const {step,pad,n}=geometry(),disp=flipped()?89-g.last:g.last;
                const cx=pad+disp%n*step,cy=pad+Math.floor(disp/n)*step;
                janggiDust=Array.from({length:12},(_,i)=>({x:cx,y:cy,vx:Math.cos(i*Math.PI/6)*(1.8+Math.random()*2.2),vy:Math.sin(i*Math.PI/6)*(1.8+Math.random()*2.2),r:3+Math.random()*2.5,life:1}));
            }
            cancelAnimationFrame(boardAnim);
            const tick=()=>{
                if(screen!=='play'||g?.kind!=='j')return;
 if(!window.hanpanFrame(tick,performance.now(),'play')){boardAnim=requestAnimationFrame(tick);return}
                draw();
                if(janggiAnim||janggiDust.length)boardAnim=requestAnimationFrame(tick);
            };
            boardAnim=requestAnimationFrame(tick);
        }
    }
}
function kingsFace(){
    const a=g.board.indexOf(1),b=g.board.indexOf(-1);
    if(a<0||b<0||a%9!==b%9)return false;
    for(let i=Math.min(a,b)+9;i<Math.max(a,b);i+=9)if(g.board[i])return false;
    return true;
}
function janggiResult(reason){
    const points={2:13,3:7,4:5,5:3,6:3,7:2};
    const score=g.board.reduce((sum,v)=>v?sum+(v>0?1:-1)*(points[Math.abs(v)]||0):sum,0)-1.5;
    g.end=reason+' · '+(score>0?'초':score<0?'한':'양쪽')+' 점수승';enter();
}
function acceptDraw(){janggiResult('빅장');}
function geometry(){const o=g.kind==='o';return {n:o?15:9,m:o?15:10,step:o?30:50,pad:o?20:28};}
function getBoardBase(n,m,step,pad,w,h,dpr){
    const skin=festival.worn('board')?'royal':'kaya',key=n+'-'+skin+'-'+dpr;
    if(boardCache[key])return boardCache[key];
    const bc=document.createElement('canvas');bc.width=Math.round(w*dpr);bc.height=Math.round(h*dpr);
    const ctx=bc.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    const wood=ctx.createLinearGradient(0,0,w,h);
    if(skin==='royal'){
        wood.addColorStop(0,'#8d4f30');wood.addColorStop(.52,'#dca270');wood.addColorStop(1,'#a76944');
    }else{
        wood.addColorStop(0,'#d4a05b');wood.addColorStop(.48,'#eed098');wood.addColorStop(1,'#c28a49');
    }
    ctx.fillStyle=wood;ctx.fillRect(0,0,w,h);
    ctx.save();
    for(let j=6;j<h-6;j+=skin==='royal'?2:2.6){
        ctx.beginPath();
        for(let i=6;i<w-5;i+=skin==='royal'?5:7){
            const knot=skin==='royal'?Math.exp(-((i/w-.72)**2*60+(j/h-.32)**2*120)):Math.exp(-((i/w-.25)**2*80+(j/h-.68)**2*120));
            ctx.lineTo(i,j+Math.sin(i*.02+j*.022)*2.2+Math.sin(i*.009+j*.1)*1.05+knot*9*Math.sin(j*.12));
        }
        ctx.strokeStyle=skin==='royal'?(j%6?'#43180720':'#ffde9d35'):(j%9?'#6e411c16':'#fff3d124');ctx.lineWidth=1.05;ctx.stroke();
    }
    const vig=ctx.createRadialGradient(w/2,h/2,w*.2,w/2,h/2,Math.max(w,h)*.74);
    vig.addColorStop(0,'#fff8e116');vig.addColorStop(1,'#3a200a3c');
    ctx.fillStyle=vig;ctx.fillRect(0,0,w,h);
    if(skin==='royal'){
        ctx.strokeStyle='#3a2518';ctx.lineWidth=7;ctx.strokeRect(3,3,w-6,h-6);
        const gold=ctx.createLinearGradient(0,0,w,h);
        ['#a26329','#ffe6a0','#b67a34','#ffdb82','#a66829'].forEach((v,i)=>gold.addColorStop(i/4,v));
        ctx.strokeStyle=gold;ctx.lineWidth=5;ctx.strokeRect(4,4,w-8,h-8);
        ctx.lineWidth=1.5;ctx.strokeRect(10,10,w-20,h-20);
        for(const x of [12,w-12])for(const y of [12,h-12]){
            ctx.fillStyle='#532809';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();ctx.stroke();
        }
    }else{
        ctx.strokeStyle='#3b2211';ctx.lineWidth=7;ctx.strokeRect(3,3,w-6,h-6);
        ctx.strokeStyle='#8e6234aa';ctx.lineWidth=2;ctx.strokeRect(7,7,w-14,h-14);
        ctx.strokeStyle='#ffebc255';ctx.lineWidth=1;ctx.strokeRect(9.5,9.5,w-19,h-19);
    }
    ctx.restore();
    const ln=(x,y,X,Y)=>{ctx.beginPath();ctx.moveTo(pad+x*step,pad+y*step);ctx.lineTo(pad+X*step,pad+Y*step);ctx.stroke();};
    ctx.strokeStyle='#482a14';ctx.lineWidth=1.45;
    for(let x=0;x<n;x++)ln(x,0,x,m-1);
    for(let y=0;y<m;y++)ln(0,y,n-1,y);
    ctx.lineWidth=2.4;ctx.strokeRect(pad,pad,(n-1)*step,(m-1)*step);
    ctx.lineWidth=1.45;
    if(n===9){for(const y of [0,7]){ln(3,y,5,y+2);ln(5,y,3,y+2);}}
    if(n===15)for(const a of [3,7,11])for(const b of [3,7,11]){
        ctx.beginPath();ctx.arc(pad+a*step,pad+b*step,3.3,0,Math.PI*2);ctx.fillStyle='#4a2c15';ctx.fill();
    }
    boardCache[key]=bc;return bc;
}
function paintPiece(ctx,v,x,y,step,n,dpr,alpha=1){
    ctx.save();ctx.globalAlpha=alpha;
    const circle=(cx,cy,r,fill)=>{ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();};
    if(n===15){
        ctx.shadowColor='#2b1a0c78';ctx.shadowBlur=5;ctx.shadowOffsetY=3.2;
        if(festival.worn('board')){
            const gem=ctx.createRadialGradient(x-step*.15,y-step*.18,0,x,y,step*.4);
            (v===1?['#abd5e8','#325069','#091326','#020519']:['#fff','#fff8dc','#ffde9d','#a56933']).forEach((col,i)=>gem.addColorStop([0,.22,.8,1][i],col));
            circle(x,y,step*.44,'#502708');circle(x,y,step*.415,'#ffdb82');circle(x,y,step*.37,gem);
        }else{
            const shade=ctx.createRadialGradient(x-step*.15,y-step*.22,1,x,y,step*.44);
            if(v===1){shade.addColorStop(0,'#6c7472');shade.addColorStop(.38,'#262e2c');shade.addColorStop(1,'#0b1110');}
            else{shade.addColorStop(0,'#ffffff');shade.addColorStop(.45,'#f7f2e4');shade.addColorStop(1,'#c6beaa');}
            circle(x,y,step*.425,shade);
            ctx.shadowBlur=ctx.shadowOffsetY=0;
            if(v===-1){
                // Subtle clamshell striations on white Go stone
                ctx.save();ctx.beginPath();ctx.arc(x,y,step*.41,0,Math.PI*2);ctx.clip();
                ctx.strokeStyle='#cfc4aa55';ctx.lineWidth=.9;
                for(let s=-3;s<=3;s++){ctx.beginPath();ctx.arc(x-step*.55,y+s*step*.13,step*.95,-.5,.5);ctx.stroke();}
                ctx.restore();
            }
            ctx.fillStyle=v===1?'#ffffff4a':'#ffffffd4';
            ctx.beginPath();ctx.ellipse(x-step*.14,y-step*.16,step*.115,step*.065,-.6,0,Math.PI*2);ctx.fill();
        }
    }else{
        const size=Math.abs(v)===1?step*1.04:[6,7].includes(Math.abs(v))?step*.72:step*.88;
        ctx.shadowColor='#2e1a0b7a';ctx.shadowBlur=5;ctx.shadowOffsetY=3.2;
        const sprite=getPieceSprite(size*dpr);
        if(sprite)ctx.drawImage(sprite,x-size/2,y-size/2,size,size);
        else{circle(x,y,size*.45,'#e9d4aa');ctx.strokeStyle='#8e704a';ctx.lineWidth=2;ctx.stroke();}
        ctx.shadowBlur=ctx.shadowOffsetY=0;
        const glyph=(v>0?' 楚車包馬象士卒':' 漢車包馬象士兵')[Math.abs(v)];
        ctx.font=(Math.abs(v)===1?34:[6,7].includes(Math.abs(v))?22:28)+'px JanggiBrush,"Noto Serif CJK KR",serif';
        ctx.textAlign='center';ctx.textBaseline='alphabetic';
        const m=ctx.measureText(glyph);
        const gy=Number.isFinite(m.actualBoundingBoxAscent)&&Number.isFinite(m.actualBoundingBoxDescent)?y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2:y-2;
        ctx.fillStyle='#fff4d688';ctx.fillText(glyph,x+.6,gy+.8);
        ctx.fillStyle=v>0?'#11586a':'#9c2f27';
        ctx.lineWidth=.55;ctx.strokeStyle=ctx.fillStyle;ctx.strokeText(glyph,x,gy);ctx.fillText(glyph,x,gy);
    }
    ctx.restore();
}
function octPath(ctx,x,y,r){
    ctx.beginPath();
    for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;const px=x+r*Math.cos(a),py=y+r*Math.sin(a);if(!k)ctx.moveTo(px,py);else ctx.lineTo(px,py);}
    ctx.closePath();
}
function draw(){
    const c=document.querySelector('#board');if(!c)return;
    const {n,m,step,pad}=geometry(),w=pad*2+(n-1)*step,h=pad*2+(m-1)*step,dpr=boardDpr();
    const W=Math.round(w*dpr),H=Math.round(h*dpr);
    if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
    const ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.drawImage(getBoardBase(n,m,step,pad,w,h,dpr),0,0,w,h);
    const circle=(x,y,r,fill)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();};
    const line=(x,y,X,Y)=>{ctx.beginPath();ctx.moveTo(pad+x*step,pad+y*step);ctx.lineTo(pad+X*step,pad+Y*step);ctx.stroke();};
    const now=performance.now();
    let animT=1;
    if(janggiAnim){
        animT=Math.min(1,(now-janggiAnim.start)/janggiAnim.dur);
        if(animT>=1)janggiAnim=null;
    }
    // Draw origin dot for Janggi last move
    if(n===9&&g.history.length){
        const prevBoard=g.history.at(-1)?.board;
        const fromIdx=prevBoard?.findIndex((pv,idx)=>pv&&!g.board[idx]);
        if(fromIdx>=0){
            const fd=flipped()?89-fromIdx:fromIdx;
            circle(pad+(fd%n)*step,pad+Math.floor(fd/n)*step,4.5,'#ffbe3799');
        }
    }
    g.board.forEach((v,i)=>{
        const display=g.kind==='j'&&flipped()?89-i:i;
        const x=pad+(display%n)*step,y=pad+Math.floor(display/n)*step;
        if(n===15&&!v&&!g.end&&stone(g.board,i,g.side,g.rule).bad){ctx.fillStyle="#a42116";ctx.font="bold 20px sans-serif";ctx.textAlign='center';ctx.fillText("×",x,y+7)}
        if(v&&!(janggiAnim&&i===janggiAnim.to)){
            paintPiece(ctx,v,x,y,step,n,dpr,1);
        }
        if(n===15&&i===selected&&!v&&!g.end){
            paintPiece(ctx,g.side,x,y,step,n,dpr,.46);
            ctx.save();ctx.strokeStyle='#0ef5c6';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,step*.44,0,Math.PI*2);ctx.stroke();ctx.restore();
        }
        if(i===g.last&&v&&!(janggiAnim&&i===janggiAnim.to)){
            ctx.save();ctx.strokeStyle='#ffbe37';ctx.lineWidth=2.6;
            if(n===9){
                const r=Math.abs(v)===1?step*.52:[6,7].includes(Math.abs(v))?step*.36:step*.44;
                octPath(ctx,x,y,r);ctx.stroke();
            }else{
                ctx.beginPath();ctx.arc(x,y,step*.465,0,Math.PI*2);ctx.stroke();
            }
            ctx.restore();
        }
        if(i===selected&&n===9){
            const s=step*.45,b=step*.18;
            ctx.save();ctx.strokeStyle='#0ef5c6';ctx.lineWidth=3;ctx.lineCap='round';
            ctx.shadowColor='#0ef5c688';ctx.shadowBlur=6;
            for(const sx of [-1,1])for(const sy of [-1,1]){
                ctx.beginPath();ctx.moveTo(x+sx*s,y+sy*(s-b));ctx.lineTo(x+sx*s,y+sy*s);ctx.lineTo(x+sx*(s-b),y+sy*s);ctx.stroke();
            }
            ctx.restore();
        }
        if(n===9&&selected>=0&&legal(g.board,selected,i)){
            ctx.save();
            if(g.board[i]){
                ctx.strokeStyle='#ff4842';ctx.lineWidth=3;ctx.shadowColor='#ff484288';ctx.shadowBlur=6;
                ctx.beginPath();ctx.arc(x,y,step*.46,0,Math.PI*2);ctx.stroke();
            }else{
                ctx.strokeStyle='#157a63bb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,7.8,0,Math.PI*2);ctx.stroke();circle(x,y,4.2,'#1dd3a8');
            }
            ctx.restore();
        }
    });
    // Animated flying Janggi piece arc
    if(janggiAnim){
        const e=1-(1-animT)*(1-animT)*(1-animT);
        const fDisp=flipped()?89-janggiAnim.from:janggiAnim.from;
        const tDisp=flipped()?89-janggiAnim.to:janggiAnim.to;
        const fx=pad+(fDisp%n)*step,fy=pad+Math.floor(fDisp/n)*step;
        const tx=pad+(tDisp%n)*step,ty=pad+Math.floor(tDisp/n)*step;
        const px=fx+(tx-fx)*e,py=fy+(ty-fy)*e-Math.sin(e*Math.PI)*14;
        const lift=1+Math.sin(e*Math.PI)*.14;
        ctx.save();ctx.translate(px,py);ctx.scale(lift,lift);paintPiece(ctx,janggiAnim.piece,0,0,step,n,dpr,1);ctx.restore();
    }
    // Capture dust particles
    if(janggiDust.length){
        ctx.save();
        for(const d of janggiDust){
            d.x+=d.vx;d.y+=d.vy;d.vx*=.9;d.vy*=.9;d.life-=.065;
            ctx.globalAlpha=Math.max(0,d.life);circle(d.x,d.y,d.r*d.life,'#ffe6ab');
        }
        ctx.restore();
        janggiDust=janggiDust.filter(d=>d.life>0);
    }
    // Check banner pulse on canvas
    if(n===9&&janggiAnim&&janggiAnim.inCheck){
        ctx.save();ctx.globalAlpha=Math.sin(Math.min(1,animT)*Math.PI)*.9;
        ctx.fillStyle='#a81b1bcc';ctx.beginPath();ctx.roundRect(w/2-68,h/2-24,136,48,14);ctx.fill();
        ctx.strokeStyle='#ffdc8c';ctx.lineWidth=2;ctx.stroke();
        ctx.fillStyle='#fff6dc';ctx.font='800 24px JanggiBrush,"Noto Serif CJK KR",serif';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText('장 군 !',w/2,h/2+1);ctx.restore();
    }
    if(n===15&&g.end&&g.last>=0&&g.board[g.last]){
        const j=g.last,a=j%n,b=Math.floor(j/n);
        for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
            const same=k=>a+k*dx>=0&&a+k*dx<n&&b+k*dy>=0&&b+k*dy<m&&g.board[j+k*(dx+dy*n)]===g.board[j];
            let l=0,r=0;while(same(l-1))l--;while(same(r+1))r++;
            if(r-l>=4){
                ctx.save();ctx.strokeStyle='#ffb84d66';ctx.lineWidth=11;ctx.lineCap='round';ctx.shadowColor='#ff8c2b';ctx.shadowBlur=12;
                line(a+l*dx,b+l*dy,a+r*dx,b+r*dy);
                ctx.strokeStyle='#fff0a6';ctx.lineWidth=4;line(a+l*dx,b+l*dy,a+r*dx,b+r*dy);ctx.restore();
            }
        }
    }
    c.onclick=e=>{const r=c.getBoundingClientRect(),x=Math.round(((e.clientX-r.left)*w/r.width-pad)/step),y=Math.round(((e.clientY-r.top)*h/r.height-pad)/step);
        if(x>=0&&x<n&&y>=0&&y<m)tap(g.kind==='j'&&flipped()?89-(y*n+x):y*n+x);
    };
}
function tap(i){
    if(g.end||!g.duo&&g.side!==g.human)return;
    if(g.kind==='o'){if(!g.board[i]){selected=i;boardSfx.tone?.(520,580,.03,.04);render('선택한 자리에 두려면 착수를 누르세요.');}return;}
    if(g.board[i]*g.side>0){selected=i;render('표시된 도착점을 누르세요.');}
    else if(selected>=0&&legal(g.board,selected,i))commit(selected,i);
}
function place(){if(selected>=0)commit(-1,selected);else render('먼저 교차점을 선택하세요.');}
function snapshot(){return {board:g.kind==='f'?g.board.map(p=>({...p})):g.board.slice(),side:g.side,last:g.last,passes:g.passes,captures:g.captures,end:g.end};}
function commit(i,j){
    const hit=g.kind==='o'?stone(g.board,j,g.side,g.rule):{};
    if(hit.bad){render(hit.bad+' 자리입니다. 다른 곳을 선택하세요.');return;}
    g.history.push(snapshot());g.passes=0;
    const cap=g.kind==='j'&&!!g.board[j];
    if(cap)g.captures=(g.captures||0)+1;
    if(i===-1)g.board[j]=g.side;else g.board=moved(g.board,i,j);
    g.last=j;
    if(g.kind==='o'){boardSfx.stone();hub.buzz(10);}
    else if(cap){boardSfx.capture();hub.buzz(20);}
    else{boardSfx.wood(Math.abs(g.board[j])<=2);hub.buzz(12);}
    if(hit.win){g.end=sideName(g.side)+' 승리';boardSfx.gong();}
    g.side=-g.side;
    if(g.kind==='o'&&!g.end&&g.board.every(Boolean))g.end='무승부';
    if(g.kind==='j'&&check(g.board,g.side)){boardSfx.gong();hub.buzz([20,30,20]);if(!moves(g.board,g.side).length)g.end=sideName(-g.side)+' 외통 승리';}
    justMoved=true;
    enter();
}
function pass(){if(check(g.board,g.side)){render('장군을 먼저 피해야 합니다.');return;}
    g.history.push(snapshot());g.side=-g.side;g.last=-1;if(++g.passes===2&&g.kind==='j'){janggiResult('연속 한 수 쉼');return;}enter();
}
function undo(){
    if(rolling||!g.history.length)return;
    if(g.duo&&!confirm('두 분 모두 한 수 무르기에 동의하나요?'))return;
    clearTimeout(timer);do{Object.assign(g,g.history.pop());}while(!g.duo&&g.side!==g.human&&g.history.length);
    enter();
}
let searchWorker=null,workerUrl='';
function cancelThinking(){
    clearTimeout(timer);
    if(searchWorker){searchWorker.terminate();searchWorker=null;}
}
function applyReply(m){
    if(m)commit(...m);else if(g.kind==='j')pass();else{g.end='합법 착수 없음 · 무승부';enter();}
}
function think(){cancelThinking();if(!g.duo&&g.side!==g.human&&!g.end)timer=setTimeout(()=>{
    if(g.kind==='f'){computerShot();return;}
    if(g.level!==4){applyReply(choose(g));return;}
    try{
        if(!workerUrl){
            const source=[lines,stone,palace,diagonal,reaches,moved,check,legal,moves,expertMove].map(fn=>fn.toString()).join('\n');
            const constants='const directions='+JSON.stringify(directions)+',values='+JSON.stringify(values)+';';
            workerUrl=URL.createObjectURL(new Blob([constants,source,'\nonmessage=e=>postMessage(expertMove(e.data));'],{type:'text/javascript'}));
        }
        const worker=new Worker(workerUrl);searchWorker=worker;
        worker.onmessage=e=>{if(searchWorker===worker)applyReply(e.data);};
        worker.onerror=()=>{if(searchWorker===worker){cancelThinking();applyReply(expertMove(g));}};
        worker.postMessage({kind:g.kind,board:g.board,side:g.side,rule:g.rule});
    }catch{applyReply(expertMove(g));}
},300);}
home();
