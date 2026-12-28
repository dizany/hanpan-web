"use strict";
const handNames={rock:'바위',scissors:'가위',paper:'보'};
const handFiles={rock:'hand-rock-hd.webp',scissors:'hand-scissors-hd.webp',paper:'hand-paper-hd.webp'};
const dieCells={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const diceSkins=[
    {id:'ivory',name:'아이보리',base:'#f4ead4',edge:'#c8b187',pip:'#1e2529',one:'#c9362d',rough:.26,metal:.06},
    {id:'obsidian',name:'흑요석',base:'#1f242c',edge:'#3a4250',pip:'#f0c975',one:'#ff5a4e',rough:.16,metal:.35},
    {id:'jade',name:'비취',base:'#1e735c',edge:'#44a588',pip:'#f8efd2',one:'#ff784f',rough:.2,metal:.18},
    {id:'gold',name:'골드',base:'#d4a23f',edge:'#f5d882',pip:'#1a1b20',one:'#a8181f',rough:.22,metal:.86}
];
let rpsState=null,rpsTimer=0,rpsSpinRaf=0,diceTimer=0,diceClackTimers=[];
let diceState={count:1,values:[],history:[],rolling:false,skin:'ivory'};
let dice3d=null;
const partyAudio=(()=>{
    let ctx=null;
    const ok=()=>{
        if(typeof hub==='undefined'||!hub.sound?.())return null;
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
        if(!ctx)ctx=new AC();
        if(ctx.state==='suspended')ctx.resume().catch(()=>{});
        return ctx;
    };
    const tone=(f1,f2,dur,vol=.09,type='triangle',delay=0)=>{
        const c=ok();if(!c)return;
        const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
        o.type=type;o.frequency.setValueAtTime(f1,t);
        if(f2&&f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(40,f2),t+dur);
        g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);
        g.gain.exponentialRampToValueAtTime(.0001,t+dur);
        o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.02);
    };
    const noise=(dur,freq,vol=.08,delay=0)=>{
        const c=ok();if(!c)return;
        const t=c.currentTime+delay,len=Math.max(1,Math.floor(c.sampleRate*dur));
        const buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);
        for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
        const src=c.createBufferSource();src.buffer=buf;
        const flt=c.createBiquadFilter();flt.type='bandpass';flt.frequency.value=freq;flt.Q.value=2.4;
        const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
        src.connect(flt);flt.connect(g);g.connect(c.destination);src.start(t);
    };
    return{
        clack(hard=1){
            const v=.07+.08*Math.min(1,hard),p=260+Math.random()*140+hard*90;
            tone(p,p*.45,.055,v,'triangle');noise(.045,1400+Math.random()*600,v*.6);
        },
        double(){[523,659,784,1047].forEach((f,i)=>tone(f,f*1.01,.28,.075,'sine',i*.065));},
        tick(){tone(640,420,.035,.04,'square');},
        beat(n){tone(n===2?310:210,n===2?160:110,.11,n===2?.12:.09,'triangle');noise(.06,n===2?1800:900,.06);},
        clash(){noise(.14,2200,.11);tone(520,180,.14,.1,'sawtooth');},
        fanfare(){[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.32,.08,'triangle',i*.075));},
        draw(){tone(330,294,.16,.07,'sine');tone(294,262,.2,.06,'sine',.14);}
    };
})();
function disposeDice3D(){
    if(!dice3d)return;
    const d=dice3d;dice3d=null;
    cancelAnimationFrame(d.raf);d.raf=0;
    try{
        d.scene.traverse(o=>{
            if(o.geometry)o.geometry.dispose();
            if(o.material){
                const arr=Array.isArray(o.material)?o.material:[o.material];
                arr.forEach(m=>{m.map?.dispose();m.bumpMap?.dispose();m.roughnessMap?.dispose();m.dispose();});
            }
        });
        d.renderer.dispose();
        d.renderer.forceContextLoss?.();
    }catch(_){}
}
function cancelPartyAnimations(){
    clearTimeout(rpsTimer);rpsTimer=0;
    cancelAnimationFrame(rpsSpinRaf);rpsSpinRaf=0;
    clearTimeout(diceTimer);diceTimer=0;
    diceClackTimers.forEach(clearTimeout);diceClackTimers=[];
    diceState.rolling=false;
    disposeDice3D();
}
function partyCardsHTML(){
    return '<section class="card party-card rps-card"><div class="party-card-art"><img src="hand-rock-hd.webp" alt=""><img src="hand-scissors-hd.webp" alt=""></div><h2>가위바위보</h2><p>차례로 직접 고르거나 빠른 랜덤 손을 멈추세요.</p><div class="row">'+button('2인 대결','openRps()',true)+'</div></section>'+
           '<section class="card party-card dice-card"><div class="party-card-art dice-art-preview">'+dieMarkup(3,false)+'</div><h2>주사위</h2><p>한 개 또는 두 개를 골라 굴려보세요.</p><div class="row">'+button('주사위 던지기','openDice()',true)+'</div></section>';
}
function spawnPartyConfetti(host,count=28){
    if(!host)return;
    const box=document.createElement('div');box.className='party-confetti';
    const colors=['#ffd76a','#ff7a66','#63f5d0','#84b8ff','#fff1b8'];
    for(let i=0;i<count;i++){
        const p=document.createElement('i');
        const ang=(Math.PI*2*i/count)+(Math.random()-.5)*.4,dist=85+Math.random()*135;
        p.style.cssText='background:'+colors[i%colors.length]+';--dx:'+Math.cos(ang)*dist+'px;--dy:'+(Math.sin(ang)*dist-40)+'px;--rot:'+(Math.random()*540-270)+'deg;animation-delay:'+(Math.random()*.12).toFixed(3)+'s';
        box.appendChild(p);
    }
    host.appendChild(box);setTimeout(()=>box.remove(),1200);
}
function openRps(){
    cancelPartyAnimations();screen='rps-setup';renderRpsSetup();
}
function renderRpsSetup(){
    document.body.classList.remove('flick-active');
    view.className='party-screen rps-setup';
    view.innerHTML='<div class="row party-title"><h1>가위바위보</h1>'+button('목록','home()')+'</div><p class="party-lead">두 사람이 어떤 방식으로 대결할까요?</p><div class="rps-modes">'+
        '<button onclick="startRps(\'secret\')"><span class="mode-art"><img src="hand-rock-hd.webp" alt=""><img src="hand-paper-hd.webp" alt=""></span><strong>차례로 직접 선택</strong><small>1번이 고른 뒤 2번이 고르고 함께 공개</small></button>'+
        '<button onclick="startRps(\'random\')"><span class="mode-art"><img src="hand-scissors-hd.webp" alt=""><img src="hand-rock-hd.webp" alt=""></span><strong>랜덤 멈추기</strong><small>빠르게 바뀌는 손을 각자 터치해서 멈추기</small></button></div>';
}
function startRps(mode){
    if(!['secret','random'].includes(mode))return;
    cancelPartyAnimations();screen='rps';
    rpsState={mode,choices:[null,null],spin:[0,1],spinNext:[0,0],spinEase:[null,null],score:[0,0],draws:0,round:1,revealed:false,clashing:false,winner:-1,result:''};
    renderRps();
    if(mode==='random')startRpsSpin();
}
function startRpsSpin(){
    cancelAnimationFrame(rpsSpinRaf);
    const seq=['rock','scissors','paper'];
    const now0=performance.now();
    rpsState.spinNext=[now0+36,now0+44];
    const loop=t=>{
        if(screen!=='rps'||!rpsState||rpsState.mode!=='random'||rpsState.revealed||rpsState.clashing){rpsSpinRaf=0;return;}
        if(!window.hanpanFrame(loop,t)){rpsSpinRaf=requestAnimationFrame(loop);return}
        let active=false;
        [0,1].forEach(side=>{
            if(rpsState.choices[side]){
                const ease=rpsState.spinEase[side];
                if(ease&&t<ease.end){
                    active=true;
                    const p=(t-ease.start)/(ease.end-ease.start);
                    if(t>=ease.next){
                        ease.step++;
                        const rem=1-p;
                        ease.next=t+45+120*(1-rem*rem);
                        const idx=ease.step>=ease.steps?seq.indexOf(rpsState.choices[side]):(rpsState.spin[side]+1)%3;
                        rpsState.spin[side]=idx;
                        const img=view.querySelector('.rps-panel[data-side="'+side+'"] .slot-hand img');
                        if(img){img.src=handFiles[seq[idx]];img.classList.remove('reel-pop');void img.offsetWidth;img.classList.add('reel-pop');}
                    }
                }else if(ease){
                    const img=view.querySelector('.rps-panel[data-side="'+side+'"] .slot-hand img');
                    if(img)img.src=handFiles[rpsState.choices[side]];
                    rpsState.spinEase[side]=null;
                }
                return;
            }
            active=true;
            if(t>=rpsState.spinNext[side]){
                rpsState.spinNext[side]=t+(side===0?52:60);
                rpsState.spin[side]=(rpsState.spin[side]+1+randomDie()%2)%3;
                const img=view.querySelector('.rps-panel[data-side="'+side+'"] .slot-hand img');
                if(img){
                    img.src=handFiles[seq[rpsState.spin[side]]];
                    img.classList.remove('reel-pop');void img.offsetWidth;img.classList.add('reel-pop');
                }
            }
        });
        if(active)rpsSpinRaf=requestAnimationFrame(loop);else rpsSpinRaf=0;
    };
    rpsSpinRaf=requestAnimationFrame(loop);
}
function handButton(side,move){
    return '<button class="hand-choice" type="button" onpointerdown="chooseRps('+side+',\''+move+'\')" onclick="if(event.detail===0)chooseRps('+side+',\''+move+'\')" aria-label="'+handNames[move]+' 선택"><img src="'+handFiles[move]+'" alt=""><span>'+handNames[move]+'</span></button>';
}
function rpsPanel(side){
    const choice=rpsState.choices[side],revealed=rpsState.revealed,clashing=rpsState.clashing;
    const isWin=revealed&&rpsState.winner===side,isLose=revealed&&rpsState.winner>=0&&rpsState.winner!==side;
    const content=revealed?'<div class="revealed-hand '+(isWin?'winner-hand':'')+'"><img src="'+handFiles[choice]+'" alt="'+handNames[choice]+'"><strong>'+handNames[choice]+(isWin?' · 승!':'')+'</strong></div>':
        clashing?'<div class="clash-fist"><img src="hand-rock-hd.webp" alt=""><strong>'+(side===0?'준비!':'대결!')+'</strong></div>':
        rpsState.mode==='random'?'<button class="slot-hand" type="button" onpointerdown="stopRpsSlot('+side+')" onclick="if(event.detail===0)stopRpsSlot('+side+')" '+(choice?'disabled':'')+'><img src="'+handFiles[choice||['rock','scissors','paper'][rpsState.spin[side]]]+'" alt="'+(choice?handNames[choice]:'돌아가는 손')+'"><span>'+(choice?'멈춤 · '+handNames[choice]:'터치해서 멈추기')+'</span></button>':
        '<div class="rps-choices">'+['rock','scissors','paper'].map(move=>handButton(side,move)).join('')+'</div>';
    return '<section class="rps-panel '+(side===0?'opposite ':'')+(isWin?'won ':'')+(isLose?'lost ':'')+(clashing?'clashing ':'')+(choice&&!revealed&&!clashing?(rpsState.mode==='random'?'stopped':'locked'):'')+'" data-side="'+side+'"><div class="rps-player"><b>'+(side===0?'1번 · 위쪽':'2번 · 아래쪽')+' 플레이어</b><span class="rps-status">'+(revealed?(isWin?'승리!':isLose?'패배':'무승부'):clashing?'가위! 바위! 보!':choice?'선택 완료 · 상대를 기다리는 중':rpsState.mode==='random'?'돌아가는 손을 터치':'가위 · 바위 · 보 중 하나 선택')+'</span></div>'+content+'</section>';
}
function renderRps(){
    document.body.classList.remove('flick-active');
    view.className='party-screen rps-screen '+(rpsState.mode==='random'?'random-mode':'secret-mode'+(rpsState.revealed||rpsState.clashing?'':' choosing'));
    const s=rpsState;
    if(s.mode==='secret'&&!s.revealed&&!s.clashing){
        const side=s.choices[0]?1:0;
        view.innerHTML='<div class="row party-title"><h1>가위바위보</h1>'+button('목록','home()')+'</div><div class="rps-score">'+s.round+'번째 판 · '+(side+1)+'번 플레이어 차례</div>'+rpsPanel(side)+
            '<div class="rps-center"><strong>'+(side===0?'1번 플레이어가 먼저 선택하세요':'2번 플레이어가 선택하세요')+'</strong><small>선택하면 다음 화면으로 넘어갑니다</small></div><div class="row party-actions">'+button('모드 설정','openRps()')+'</div>';
        if(s.lastHands){
            const hint=document.createElement('small');
            hint.textContent='지난 판 상대는 '+handNames[s.lastHands[1-side]]+' · 이번에도 같은 손일까요?';
            view.querySelector('.rps-center').append(hint);
        }
        return;
    }
    view.innerHTML='<div class="row party-title"><h1>가위바위보</h1>'+button('목록','home()')+'</div><div class="rps-score">2선승 · 위쪽 '+s.score[0]+'승 <span>· '+s.round+'번째 판 ·</span> 아래쪽 '+s.score[1]+'승</div>'+rpsPanel(0)+
        '<div class="rps-center"><div class="rps-sparks" aria-hidden="true"></div><strong class="rps-headline">'+(s.revealed?s.result:s.clashing?'가위!':s.choices.every(Boolean)?'선택 완료! 공개합니다':'각자 터치해서 멈추세요')+'</strong><small>'+(s.revealed?'무승부 '+s.draws+'회':s.clashing?'두 손을 공개합니다':s.mode==='random'?'두 손은 서로 독립적으로 바뀝니다':'')+'</small></div>'+rpsPanel(1)+
        '<div class="row party-actions">'+(s.revealed?button(s.score.includes(2)?'새 대결':'다음 판','nextRps()',true):'')+button('모드 설정','openRps()')+'</div>';
}
function stopRpsSlot(side){
    if(screen!=='rps'||!rpsState||rpsState.mode!=='random'||rpsState.choices[side])return;
    chooseRps(side,['rock','scissors','paper'][rpsState.spin[side]]);
}
function chooseRps(side,move){
    if(screen!=='rps'||!rpsState||rpsState.revealed||rpsState.clashing||rpsState.choices[side]||!handNames[move])return;
    if(rpsState.mode==='secret'){
        if(side!==(rpsState.choices[0]?1:0))return;
        partyAudio.tick();hub.buzz?.(12);
        rpsState.choices[side]=move;
        if(rpsState.choices.every(Boolean))startRpsClash();else renderRps();
        return;
    }
    rpsState.choices[side]=move;
    const t0=performance.now();
    rpsState.spinEase[side]={start:t0,end:t0+260,next:t0+40,step:0,steps:3};
    partyAudio.tick();hub.buzz?.(14);
    const panel=view.querySelector('.rps-panel[data-side="'+side+'"]');
    if(panel){
        panel.classList.add('stopped');
        panel.querySelector('.rps-status').textContent='멈춤 · '+handNames[move];
        const stopped=panel.querySelector('.slot-hand');
        if(stopped){stopped.disabled=true;stopped.querySelector('span').textContent='멈춤 · '+handNames[move];}
    }
    if(rpsState.choices.every(Boolean)){
        rpsTimer=setTimeout(startRpsClash,290);
    }
}
function startRpsClash(){
    if(screen!=='rps'||!rpsState||rpsState.revealed||rpsState.clashing||!rpsState.choices.every(Boolean))return;
    cancelAnimationFrame(rpsSpinRaf);rpsSpinRaf=0;
    rpsState.clashing=true;renderRps();
    const beats=['가위!','바위!','보!'];
    let i=0;
    const step=()=>{
        if(screen!=='rps'||!rpsState||!rpsState.clashing)return;
        const hl=view.querySelector('.rps-headline');
        if(hl){hl.textContent=beats[i];hl.classList.remove('beat-pop');void hl.offsetWidth;hl.classList.add('beat-pop');}
        view.querySelectorAll('.clash-fist').forEach(el=>{el.classList.remove('pump');void el.offsetWidth;el.classList.add('pump');});
        partyAudio.beat(i);hub.buzz?.(i===2?22:10);
        i++;
        if(i<3)rpsTimer=setTimeout(step,230);
        else rpsTimer=setTimeout(revealRps,180);
    };
    step();
}
function revealRps(){
    if(screen!=='rps'||!rpsState||rpsState.revealed||!rpsState.choices.every(Boolean))return;
    const [top,bottom]=rpsState.choices;
    let winner=-1;
    if(top!==bottom)winner=({rock:'scissors',scissors:'paper',paper:'rock'}[top]===bottom)?0:1;
    rpsState.winner=winner;rpsState.clashing=false;
    if(winner<0){rpsState.draws++;rpsState.result='무승부 · 같은 손';}
    else{rpsState.score[winner]++;rpsState.result=(winner===0?'위쪽':'아래쪽')+' 플레이어 승리';}
    if(winner>=0&&rpsState.score[winner]===2){
        const d=hub.d;d.series=d.lastWinner===winner?d.series+1:1;d.lastWinner=winner;d.seriesBest=Math.max(d.seriesBest||0,d.series);hub.write();
        rpsState.result+=' · 2선승! '+d.series+'연승 (최고 '+d.seriesBest+')';
    }
    rpsState.lastHands=[top,bottom];
    rpsState.revealed=true;renderRps();
    const sparks=view.querySelector('.rps-sparks');
    if(sparks)sparks.classList.add('burst');
    if(winner<0){partyAudio.draw();hub.buzz?.(18);}
    else if(rpsState.score.includes(2)){
        partyAudio.clash();partyAudio.fanfare();hub.buzz?.([24,40,42]);
        spawnPartyConfetti(view.querySelector('.rps-center'),32);
    }else{partyAudio.clash();hub.buzz?.(26);}
    view.querySelectorAll('.revealed-hand,.rps-headline').forEach(el=>el.animate?.([{transform:'scale(.88)',opacity:.65},{transform:'scale(1.04)',opacity:1},{transform:'scale(1)',opacity:1}],{duration:280,easing:'cubic-bezier(.2,.8,.3,1)'}));
}
function nextRps(){
    if(!rpsState||!rpsState.revealed)return;
    if(rpsState.score.includes(2))return startRps(rpsState.mode);
    rpsState.round++;rpsState.choices=[null,null];rpsState.spin=[0,1];rpsState.spinEase=[null,null];
    rpsState.revealed=false;rpsState.clashing=false;rpsState.winner=-1;rpsState.result='';
    renderRps();if(rpsState.mode==='random')startRpsSpin();
}

// ── 3D Physics Dice Tray ──────────────────────────────────────────────────────
function openDice(){document.title='한판 · 주사위';cancelPartyAnimations();screen='dice';renderDice();}
function setDiceCount(count){
    if(screen!=='dice'||diceState.rolling||![1,2].includes(count))return;
    diceState.count=count;diceState.values=[];
    if(dice3d)syncDiceCount3D(count);
    updateDiceUI();
}
function setDiceSkin(skin){
    if(screen!=='dice'||!diceSkins.some(s=>s.id===skin))return;
    diceState.skin=skin;
    view.querySelectorAll('.dice-skins button').forEach(b=>b.classList.toggle('selected',b.dataset.skin===skin));
    if(dice3d)applyDiceSkin(skin);
    else{
        view.querySelectorAll('.die-cube').forEach(el=>{el.dataset.skin=skin;});
    }
}
function dieMarkup(value,rolling){
    const rotations={1:'rotateX(90deg) rotateY(0deg)',2:'rotateX(90deg) rotateY(-90deg)',3:'rotateX(0deg) rotateY(0deg)',4:'rotateX(180deg) rotateY(0deg)',5:'rotateX(90deg) rotateY(90deg)',6:'rotateX(90deg) rotateY(180deg)'};
    return '<div class="die-scene '+(rolling?'rolling':'')+'"><div class="die-cube '+(rolling?'tumbling':'')+'" style="--landing:'+rotations[value||1]+'" role="img" aria-label="'+(rolling?'굴리는 중':value?value+' 눈':'굴리기 전')+'">'+
        [1,2,3,4,5,6].map((face)=>'<div class="die-face face-'+face+'"><div class="die-pips">'+Array.from({length:9},(_,i)=>'<span class="pip-cell '+(dieCells[face].includes(i)?'lit':'')+'"></span>').join('')+'</div></div>').join('')+'</div></div>';
}
function diceStageResultText(){
    const s=diceState,v=s.values;
    if(s.rolling)return '굴리는 중…';
    if(!v.length)return '주사위를 굴려보세요';
    if(s.count===2){
        const sum=v[0]+v[1];
        return v[0]+' + '+v[1]+' = '+sum+(v[0]===v[1]?' · 더블!':'');
    }
    return v[0]+' 눈';
}
function diceStatsHTML(){
    return '휴대폰을 가볍게 흔들어도 던져요<br>'+hub.d.dice.map((v,i)=>(i+1)+'눈 '+v+'회').join(' · ');
}
function diceHistoryHTML(){
    if(!diceState.history.length)return '';
    return '<small>최근 결과</small><div>'+diceState.history.slice(-5).reverse().map(v=>'<span>'+v.join(' + ')+(v.length===2&&v[0]===v[1]?' ★':'')+'</span>').join('')+'</div>';
}
function renderDice(){
    document.body.classList.remove('flick-active');
    view.className='party-screen dice-screen';
    const s=diceState;
    view.innerHTML='<div class="row party-title"><h1>주사위</h1>'+button('목록','home()')+'</div>'+
        '<div class="dice-controls"><div class="dice-count">'+
        [1,2].map(n=>'<button data-count="'+n+'" class="'+(s.count===n?'selected':'')+'" onclick="setDiceCount('+n+')" '+(s.rolling?'disabled':'')+'>'+n+'개</button>').join('')+
        '</div><div class="dice-skins" role="group" aria-label="주사위 재질">'+
        diceSkins.map(k=>'<button data-skin="'+k.id+'" class="skin-'+k.id+(s.skin===k.id?' selected':'')+'" onclick="setDiceSkin(\''+k.id+'\')">'+k.name+'</button>').join('')+
        '</div></div>'+
        '<div class="dice-stage" id="diceStage"><div class="dice-fallback">'+Array.from({length:s.count},(_,i)=>dieMarkup(s.values[i],s.rolling)).join('')+'</div></div>'+
        '<div class="dice-result" aria-live="polite">'+diceStageResultText()+'</div>'+
        '<div class="row dice-actions"><button class="primary" id="diceRollBtn" onclick="rollDice()" '+(s.rolling?'disabled':'')+'>주사위 던지기</button></div>'+
        '<div class="dice-history" id="diceHistory"'+(s.history.length?'':' hidden')+'>'+diceHistoryHTML()+'</div>'+
        '<p class="party-lead" id="diceStats">'+diceStatsHTML()+'</p>';
    initDice3D();
}
function updateDiceUI(){
    const res=view.querySelector('.dice-result'),btn=view.querySelector('#diceRollBtn'),hist=view.querySelector('#diceHistory'),stats=view.querySelector('#diceStats');
    view.querySelectorAll('.dice-count button').forEach(b=>{b.classList.toggle('selected',Number(b.dataset.count)===diceState.count);b.disabled=diceState.rolling;});
    if(res){res.textContent=diceStageResultText();res.classList.toggle('doubles',!diceState.rolling&&diceState.values.length===2&&diceState.values[0]===diceState.values[1]);}
    if(btn)btn.disabled=diceState.rolling;
    if(hist){hist.hidden=!diceState.history.length;hist.innerHTML=diceHistoryHTML();}
    if(stats)stats.innerHTML=diceStatsHTML();
    if(!dice3d){
        const fb=view.querySelector('.dice-fallback');
        if(fb)fb.innerHTML=Array.from({length:diceState.count},(_,i)=>dieMarkup(diceState.values[i],diceState.rolling)).join('');
    }
}
function roundedBoxGeo(T,size,radius,seg=5){
    const g=new T.BoxGeometry(size,size,size,seg,seg,seg);
    const pos=g.attributes.position,half=size/2,inner=half-radius,v=new T.Vector3(),c=new T.Vector3();
    for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i);
        c.set(Math.max(-inner,Math.min(inner,v.x)),Math.max(-inner,Math.min(inner,v.y)),Math.max(-inner,Math.min(inner,v.z)));
        const d=v.clone().sub(c);
        if(d.lengthSq()>1e-8){d.normalize().multiplyScalar(radius);v.copy(c).add(d);pos.setXYZ(i,v.x,v.y,v.z);}
    }
    g.computeVertexNormals();return g;
}
function makeDieFaceTextures(T,skinDef){
    const sz=256,pipsMap={1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.26,.26],[.5,.5],[.74,.74]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.26,.26],[.74,.26],[.5,.5],[.26,.74],[.74,.74]],6:[[.27,.23],[.73,.23],[.27,.5],[.73,.5],[.27,.77],[.73,.77]]};
    // BoxGeometry material index order: 0:+X, 1:-X, 2:+Y, 3:-Y, 4:+Z, 5:-Z
    const order=[2,5,1,6,3,4];
    return order.map(face=>{
        const c=document.createElement('canvas');c.width=c.height=sz;const x=c.getContext('2d');
        if(skinDef.id==='ivory'){
            const bg=x.createLinearGradient(0,0,sz,sz);
            bg.addColorStop(0,'#fdf7e7');bg.addColorStop(.55,'#f3e5c7');bg.addColorStop(1,'#dec89e');
            x.fillStyle=bg;x.fillRect(0,0,sz,sz);
            // Pure procedural carved-ivory bone grain (never taints WebGL on file://)
            x.strokeStyle='rgba(155,118,68,.075)';x.lineWidth=2.5;
            for(let i=0;i<14;i++){
                const yy=14+i*18+Math.sin(i*1.9)*5;
                x.beginPath();x.moveTo(0,yy);x.bezierCurveTo(sz*.33,yy+Math.sin(i)*10,sz*.66,yy-Math.cos(i)*10,sz,yy+Math.sin(i*1.3)*6);x.stroke();
            }
        }else{
            x.fillStyle=skinDef.base;x.fillRect(0,0,sz,sz);
        }
        // Subtle mineral / brushed texture
        for(let i=0;i<180;i++){
            x.fillStyle=skinDef.id==='obsidian'?'rgba(255,255,255,'+(Math.random()*.045).toFixed(3)+')':skinDef.id==='gold'?'rgba(255,248,200,'+(Math.random()*.09).toFixed(3)+')':skinDef.id==='jade'?'rgba(140,255,215,'+(Math.random()*.07).toFixed(3)+')':'rgba(130,96,52,'+(Math.random()*.04).toFixed(3)+')';
            if(skinDef.id==='gold')x.fillRect(0,Math.random()*sz,sz,1.5);
            else x.beginPath(),x.arc(Math.random()*sz,Math.random()*sz,2+Math.random()*9,0,Math.PI*2),x.fill();
        }
        const vg=x.createRadialGradient(sz*.4,sz*.36,sz*.15,sz*.5,sz*.5,sz*.72);
        vg.addColorStop(0,'rgba(255,255,255,.16)');vg.addColorStop(.75,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.22)');
        x.fillStyle=vg;x.fillRect(0,0,sz,sz);
        x.strokeStyle=skinDef.edge+'88';x.lineWidth=10;x.strokeRect(5,5,sz-10,sz-10);
        const r=face===1?30:22,col=face===1?skinDef.one:skinDef.pip;
        for(const [px,py] of pipsMap[face]){
            const cx=px*sz,cy=py*sz;
            // Concave rim glow
            x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.arc(cx+1.5,cy+2,r+2,0,Math.PI*2);x.fill();
            x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(cx,cy,r+1,0,Math.PI*2);x.fill();
            const pg=x.createRadialGradient(cx-r*.25,cy-r*.25,r*.1,cx,cy,r);
            pg.addColorStop(0,face===1?'#ff8d7a':skinDef.id==='obsidian'?'#fff2bd':skinDef.id==='jade'?'#fffef2':'#4e555e');
            pg.addColorStop(.45,col);
            pg.addColorStop(1,'rgba(0,0,0,.85)');
            x.fillStyle=pg;x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill();
        }
        const tex=new T.CanvasTexture(c);
        tex.colorSpace=T.SRGBColorSpace;
        tex.anisotropy=4;
        return new T.MeshStandardMaterial({map:tex,roughness:skinDef.rough,metalness:skinDef.metal});
    });
}
function makeFeltTexture(T){
    const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
    const rg=x.createRadialGradient(256,240,40,256,256,340);
    rg.addColorStop(0,'#2c6552');rg.addColorStop(.68,'#1b4639');rg.addColorStop(1,'#0e2922');
    x.fillStyle=rg;x.fillRect(0,0,512,512);
    for(let i=0;i<6000;i++){
        x.fillStyle=i%2?'rgba(255,255,255,.022)':'rgba(0,0,0,.045)';
        x.fillRect(Math.random()*512,Math.random()*512,2,2);
    }
    x.strokeStyle='rgba(232,198,125,.32)';x.lineWidth=3;x.strokeRect(26,26,460,460);
    x.strokeStyle='rgba(232,198,125,.18)';x.lineWidth=1.5;x.beginPath();x.arc(256,256,115,0,Math.PI*2);x.stroke();
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
function makeOakTexture(T){
    const c=document.createElement('canvas');c.width=256;c.height=256;const x=c.getContext('2d');
    x.fillStyle='#5c3a21';x.fillRect(0,0,256,256);
    for(let i=0;i<90;i++){
        x.fillStyle=i%3?'rgba(26,14,6,.22)':'rgba(164,116,68,.16)';
        x.fillRect(0,Math.random()*256,256,1+Math.random()*4);
    }
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
function targetEulerForFace(v,yaw=0){
    if(v===1)return[0,yaw,0];
    if(v===6)return[Math.PI,yaw,0];
    if(v===3)return[-Math.PI/2,yaw,0];
    if(v===4)return[Math.PI/2,yaw,0];
    if(v===2)return[0,yaw,Math.PI/2];
    return[0,yaw,-Math.PI/2];
}
function initDice3D(){
    const stage=view.querySelector('#diceStage');
    const T=window.THREE;
    if(!stage||!T)return;
    disposeDice3D();
    let renderer;
    try{
        renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'default'});
    }catch(_){return;}
    const w=Math.max(260,stage.clientWidth||340),h=Math.max(220,stage.clientHeight||250);
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    renderer.setSize(w,h,false);
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.1;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.domElement.className='dice-3d';
    stage.innerHTML='';stage.appendChild(renderer.domElement);

    const scene=new T.Scene();scene.background=new T.Color('#0f1d1b');
    const camera=new T.PerspectiveCamera(37,w/h,.1,40);
    camera.position.set(0,6.8,5.1);camera.lookAt(0,.2,0);

    scene.add(new T.HemisphereLight('#fff3da','#1b332d',.95));
    const sun=new T.DirectionalLight('#fff6e5',1.95);
    sun.position.set(3.4,8.6,4.2);sun.castShadow=true;
    sun.shadow.mapSize.set(512,512);
    sun.shadow.camera.left=-4.5;sun.shadow.camera.right=4.5;
    sun.shadow.camera.top=4.5;sun.shadow.camera.bottom=-4.5;
    sun.shadow.bias=-.001;
    scene.add(sun);
    const rim=new T.PointLight('#6ce4c4',.85,18);rim.position.set(-4,3,-3.5);scene.add(rim);

    // Tray floor & beveled oak walls
    const tw=5.6,td=4.0,wh=.72,wt=.36;
    const felt=new T.Mesh(new T.PlaneGeometry(tw,td),new T.MeshStandardMaterial({map:makeFeltTexture(T),roughness:.92,metalness:.02}));
    felt.rotation.x=-Math.PI/2;felt.receiveShadow=true;scene.add(felt);
    const oakMat=new T.MeshStandardMaterial({map:makeOakTexture(T),roughness:.46,metalness:.08});
    const wallSpecs=[
        [tw+wt*2,wh,wt,0,wh/2,-td/2-wt/2],
        [tw+wt*2,wh,wt,0,wh/2,td/2+wt/2],
        [wt,wh,td,-tw/2-wt/2,wh/2,0],
        [wt,wh,td,tw/2+wt/2,wh/2,0]
    ];
    for(const [sx,sy,sz,x,y,z] of wallSpecs){
        const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),oakMat);
        m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);
    }
    const brassMat=new T.MeshStandardMaterial({color:'#cfa255',roughness:.28,metalness:.85});
    for(const sx of [-1,1])for(const sz of [-1,1]){
        const cap=new T.Mesh(new T.CylinderGeometry(.09,.09,.06,12),brassMat);
        cap.position.set(sx*(tw/2+wt/2),wh+.03,sz*(td/2+wt/2));scene.add(cap);
    }

    // Two rounded dice meshes (visibility toggled by count)
    const size=1.08;
    const dieGeo=roundedBoxGeo(T,size,.17,5);
    const skinDef=diceSkins.find(s=>s.id===diceState.skin)||diceSkins[0];
    const mats=makeDieFaceTextures(T,skinDef);
    const dice=[];
    for(let i=0;i<2;i++){
        const mesh=new T.Mesh(dieGeo,mats);
        mesh.castShadow=true;mesh.receiveShadow=true;mesh.rotation.order='YXZ';
        scene.add(mesh);
        dice.push({mesh,pos:new T.Vector3(),vel:new T.Vector3(),ang:new T.Vector3(),targetQ:new T.Quaternion(),half:size/2,yaw:(i?-.22:.18)});
    }
    // Gold sparkle burst particles for doubles
    const pCount=48,pPos=new Float32Array(pCount*3),pVel=[];
    for(let i=0;i<pCount;i++)pVel.push(new T.Vector3());
    const pGeo=new T.BufferGeometry();pGeo.setAttribute('position',new T.BufferAttribute(pPos,3));
    const pMat=new T.PointsMaterial({color:'#ffe27a',size:.18,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
    const sparks=new T.Points(pGeo,pMat);sparks.visible=false;scene.add(sparks);

    dice3d={T,renderer,scene,camera,dice,mats,sparks,pPos,pVel,pMat,tw,td,half:size/2,raf:0,active:false,sparkLife:0,rollStart:0,lastT:0,result:null,doubles:false,onSettled:null};
    syncDiceCount3D(diceState.count,diceState.values);
    renderer.render(scene,camera);
}
function applyDiceSkin(skinId){
    if(!dice3d)return;
    const def=diceSkins.find(s=>s.id===skinId)||diceSkins[0];
    const nextMats=makeDieFaceTextures(dice3d.T,def);
    dice3d.mats.forEach(m=>{m.map?.dispose();m.dispose();});
    dice3d.mats=nextMats;
    dice3d.dice.forEach(d=>{d.mesh.material=nextMats;});
    dice3d.renderer.render(dice3d.scene,dice3d.camera);
}
function syncDiceCount3D(count,vals=[]){
    if(!dice3d)return;
    const d=dice3d;
    for(let i=0;i<2;i++){
        const item=d.dice[i];
        item.mesh.visible=i<count;
        const x=count===1?0:(i===0?-.96:.96);
        item.pos.set(x,d.half,0);
        const face=vals[i]||(i===0?3:5);
        const e=targetEulerForFace(face,i===0?.18:-.22);
        item.mesh.position.copy(item.pos);
        item.mesh.rotation.set(e[0],e[1],e[2],'YXZ');
    }
    d.renderer.render(d.scene,d.camera);
}
function inspectDiePose(m4,q,inner,bevel){
    const m=m4.makeRotationFromQuaternion(q).elements;
    const ay0=Math.abs(m[1]),ay1=Math.abs(m[5]),ay2=Math.abs(m[9]);
    const supportY=inner*(ay0+ay1+ay2)+bevel;
    let face,nx,ny,nz;
    // BoxGeometry material order: 0:+X(2), 1:-X(5), 2:+Y(1), 3:-Y(6), 4:+Z(3), 5:-Z(4)
    if(ay0>=ay1&&ay0>=ay2){
        const s=m[1]>=0?1:-1;
        face=s>0?2:5;nx=s*m[0];ny=ay0;nz=s*m[2];
    }else if(ay1>=ay2){
        const s=m[5]>=0?1:-1;
        face=s>0?1:6;nx=s*m[4];ny=ay1;nz=s*m[6];
    }else{
        const s=m[9]>=0?1:-1;
        face=s>0?3:4;nx=s*m[8];ny=ay2;nz=s*m[10];
    }
    return{supportY,face,nx,ny,nz};
}
function launchDice3D(count,onSettled){
    if(!dice3d)return false;
    const d=dice3d,T=d.T;
    cancelAnimationFrame(d.raf);
    d.result=null;d.onSettled=onSettled;d.doubles=false;
    d.rollStart=performance.now();d.lastT=d.rollStart;d.active=true;d.sparkLife=0;
    d.sparks.visible=false;d.pMat.opacity=0;
    const boundX=d.tw/2-d.half-.10,boundZ=d.td/2-d.half-.10;
    const bevel=.17,inner=d.half-bevel;
    const tmpM=new T.Matrix4(),tmpAxis=new T.Vector3(),tmpQ=new T.Quaternion(),tmpN=new T.Vector3(),upVec=new T.Vector3(0,1,0);
    for(let i=0;i<2;i++){
        const item=d.dice[i];
        item.mesh.visible=i<count;
        const u1=randUnit(),u2=randUnit()*Math.PI*2,u3=randUnit()*Math.PI*2;
        const s1=Math.sqrt(1-u1),s2=Math.sqrt(u1);
        item.mesh.quaternion.set(s1*Math.sin(u2),s1*Math.cos(u2),s2*Math.sin(u3),s2*Math.cos(u3));
        const side=count===1?(randUnit()<.5?-1:1):(i===0?-1:1);
        item.pos.set(side*(1.2+randUnit()*.45),2.35+i*.32+randUnit()*.25,1.15-randUnit()*.42);
        item.vel.set(-side*(2.5+randUnit()*1.35)+(randUnit()-.5)*1.1,.85+randUnit()*.7,-(3.0+randUnit()*1.4));
        item.ang.set((randUnit()<.5?-1:1)*(10+randUnit()*7),(randUnit()<.5?-1:1)*(6+randUnit()*5),(randUnit()<.5?-1:1)*(10+randUnit()*7));
        item.wasTilted=true;item.restTime=0;
        item.mesh.position.copy(item.pos);
    }
    let lastClack=0,simTime=0;
    d.simTime=0;
    const step=t=>{
        if(!dice3d||dice3d!==d||screen!=='dice'){return;}
 if(!window.hanpanFrame(step,t,'play')){d.raf=requestAnimationFrame(step);return}
        const dt=Math.min(.05,Math.max(.004,(t-d.lastT)/1000));d.lastT=t;
        simTime+=dt;d.simTime=simTime;
        if(d.active){
            const sub=Math.max(2,Math.ceil(dt/.012)),h=dt/sub;
            for(let s=0;s<sub;s++){
                for(let i=0;i<count;i++){
                    const item=d.dice[i];
                    item.vel.y+=-20*h;
                    item.pos.addScaledVector(item.vel,h);
                    const wMag=item.ang.length();
                    if(wMag>1e-5){
                        tmpAxis.copy(item.ang).divideScalar(wMag);
                        tmpQ.setFromAxisAngle(tmpAxis,wMag*h);
                        item.mesh.quaternion.premultiply(tmpQ).normalize();
                    }
                    const pose=inspectDiePose(tmpM,item.mesh.quaternion,inner,bevel);
                    if(item.pos.y<=pose.supportY){
                        item.pos.y=pose.supportY;
                        if(item.vel.y<-.55){
                            const impact=Math.min(1,Math.abs(item.vel.y)/7.5);
                            item.vel.y=-item.vel.y*(Math.abs(item.vel.y)>2.2?.44:.30);
                            item.vel.x*=.82;item.vel.z*=.82;
                            const tilt=1-pose.ny;
                            item.ang.x=item.ang.x*.78+item.vel.z*.55+(Math.random()-.5)*impact*(1.8+4*tilt);
                            item.ang.y*=.80;
                            item.ang.z=item.ang.z*.78-item.vel.x*.55+(Math.random()-.5)*impact*(1.8+4*tilt);
                            if(t-lastClack>65){lastClack=t;partyAudio.clack(impact);if(impact>.42)hub.buzz?.(8);}
                        }else{
                            item.vel.y=0;
                            const rollVx=-item.ang.z*d.half,rollVz=item.ang.x*d.half;
                            const couple=1-Math.exp(-4.5*h);
                            item.vel.x+=(rollVx-item.vel.x)*couple*.35;
                            item.vel.z+=(rollVz-item.vel.z)*couple*.35;
                            item.ang.z+=(-item.vel.x/d.half-item.ang.z)*couple*.25;
                            item.ang.x+=(item.vel.z/d.half-item.ang.x)*couple*.25;
                            const linSpd=Math.hypot(item.vel.x,item.vel.z);
                            const linDrag=linSpd<.45?6.8:3.4;
                            const linDecay=Math.exp(-linDrag*h);
                            item.vel.x*=linDecay;item.vel.z*=linDecay;
                            const extra=simTime>1.35?1+(simTime-1.35)*1.5:1;
                            const torqueK=36*extra;
                            item.ang.x+=(-pose.nz)*torqueK*h;
                            item.ang.z+=(pose.nx)*torqueK*h;
                            if(pose.ny<.86&&item.ang.length()<.8){
                                item.ang.x+=(pose.nz>=0?-1:1)*3.5*h;
                                item.ang.z+=(pose.nx>=0?1:-1)*3.5*h;
                            }
                            const angSpd=item.ang.length();
                            const angDrag=(pose.ny>.98&&angSpd<2.6?10.5:4.8)*extra;
                            const angDecay=Math.exp(-angDrag*h);
                            item.ang.x*=angDecay;item.ang.z*=angDecay;
                            item.ang.y*=Math.exp(-5.6*extra*h);
                            if(item.wasTilted&&pose.ny>.992&&angSpd>.35&&t-lastClack>85){
                                lastClack=t;partyAudio.clack(Math.min(.32,angSpd*.09));item.wasTilted=false;
                            }else if(pose.ny<.95)item.wasTilted=true;
                        }
                    }
                    if(item.pos.x<-boundX){
                        item.pos.x=-boundX;
                        const spd=Math.abs(item.vel.x);
                        item.vel.x=spd*.58;item.ang.z-=item.vel.x*.35;
                        if(spd>.35&&t-lastClack>75){lastClack=t;partyAudio.clack(Math.min(.65,spd/6));}
                    }else if(item.pos.x>boundX){
                        item.pos.x=boundX;
                        const spd=Math.abs(item.vel.x);
                        item.vel.x=-spd*.58;item.ang.z-=item.vel.x*.35;
                        if(spd>.35&&t-lastClack>75){lastClack=t;partyAudio.clack(Math.min(.65,spd/6));}
                    }
                    if(item.pos.z<-boundZ){
                        item.pos.z=-boundZ;
                        const spd=Math.abs(item.vel.z);
                        item.vel.z=spd*.58;item.ang.x+=item.vel.z*.35;
                        if(spd>.35&&t-lastClack>75){lastClack=t;partyAudio.clack(Math.min(.65,spd/6));}
                    }else if(item.pos.z>boundZ){
                        item.pos.z=boundZ;
                        const spd=Math.abs(item.vel.z);
                        item.vel.z=-spd*.58;item.ang.x+=item.vel.z*.35;
                        if(spd>.35&&t-lastClack>75){lastClack=t;partyAudio.clack(Math.min(.65,spd/6));}
                    }
                }
                if(count===2){
                    const a=d.dice[0],b=d.dice[1],dx=b.pos.x-a.pos.x,dy=b.pos.y-a.pos.y,dz=b.pos.z-a.pos.z;
                    const minD=d.half*2.06,dist=Math.hypot(dx,dy,dz);
                    if(dist>1e-4&&dist<minD){
                        const nx=dx/dist,ny=dy/dist,nz=dz/dist,push=(minD-dist)*.5;
                        a.pos.x-=nx*push;a.pos.y=Math.max(d.half,a.pos.y-ny*push);a.pos.z-=nz*push;
                        b.pos.x+=nx*push;b.pos.y=Math.max(d.half,b.pos.y+ny*push);b.pos.z+=nz*push;
                        const rvn=(b.vel.x-a.vel.x)*nx+(b.vel.y-a.vel.y)*ny+(b.vel.z-a.vel.z)*nz;
                        if(rvn<0){
                            const j=-rvn*.76;
                            a.vel.x-=j*nx;a.vel.y-=j*ny;a.vel.z-=j*nz;
                            b.vel.x+=j*nx;b.vel.y+=j*ny;b.vel.z+=j*nz;
                            const spinKick=Math.min(2.2,-rvn*.45);
                            a.ang.x-=nz*spinKick;a.ang.z+=nx*spinKick;
                            b.ang.x+=nz*spinKick;b.ang.z-=nx*spinKick;
                            if(-rvn>.35&&t-lastClack>65){lastClack=t;partyAudio.clack(Math.min(.8,-rvn/6));hub.buzz?.(10);}
                        }
                    }
                }
            }
            let allSettled=true;
            for(let i=0;i<count;i++){
                const item=d.dice[i];
                item.mesh.position.copy(item.pos);
                const pose=inspectDiePose(tmpM,item.mesh.quaternion,inner,bevel);
                const isStill=item.pos.y<=pose.supportY+.015&&
                    Math.abs(item.vel.y)<.08&&
                    Math.hypot(item.vel.x,item.vel.z)<.06&&
                    item.ang.length()<.16&&
                    pose.ny>.9992;
                item.restTime=isStill?item.restTime+dt:0;
                if(item.restTime<.10)allSettled=false;
            }
            if((simTime>.55&&allSettled)||simTime>=3.2){
                d.active=false;
                const actualResult=[];
                for(let i=0;i<count;i++){
                    const item=d.dice[i];
                    const pose=inspectDiePose(tmpM,item.mesh.quaternion,inner,bevel);
                    actualResult.push(pose.face);
                    if(pose.ny<.99999){
                        tmpN.set(pose.nx,pose.ny,pose.nz).normalize();
                        tmpQ.setFromUnitVectors(tmpN,upVec);
                        item.mesh.quaternion.premultiply(tmpQ).normalize();
                    }
                    item.pos.y=d.half;
                    item.mesh.position.copy(item.pos);
                }
                d.result=actualResult;
                d.doubles=count===2&&actualResult[0]===actualResult[1];
                if(d.doubles){
                    d.sparkLife=1;d.sparks.visible=true;
                    const midX=(d.dice[0].pos.x+d.dice[1].pos.x)*.5,midZ=(d.dice[0].pos.z+d.dice[1].pos.z)*.5;
                    for(let i=0;i<d.pVel.length;i++){
                        const ang=Math.random()*Math.PI*2,sp=1.4+Math.random()*2.8;
                        d.pPos[i*3]=midX;d.pPos[i*3+1]=d.half+.35;d.pPos[i*3+2]=midZ;
                        d.pVel[i].set(Math.cos(ang)*sp,2.2+Math.random()*2.6,Math.sin(ang)*sp);
                    }
                    d.sparks.geometry.attributes.position.needsUpdate=true;
                    partyAudio.double();hub.buzz?.([20,30,28]);
                }
                d.renderer.render(d.scene,d.camera);
                const cb=d.onSettled;d.onSettled=null;cb?.(actualResult);
                if(d.sparkLife>0)d.raf=requestAnimationFrame(step);
                else d.raf=0;
                return;
            }
            d.renderer.render(d.scene,d.camera);
            d.raf=requestAnimationFrame(step);
            return;
        }
        if(d.sparkLife>0){
            d.sparkLife=Math.max(0,d.sparkLife-dt*1.15);
            for(let i=0;i<d.pVel.length;i++){
                d.pVel[i].y-=5.4*dt;
                d.pPos[i*3]+=d.pVel[i].x*dt;
                d.pPos[i*3+1]=Math.max(.08,d.pPos[i*3+1]+d.pVel[i].y*dt);
                d.pPos[i*3+2]+=d.pVel[i].z*dt;
            }
            d.sparks.geometry.attributes.position.needsUpdate=true;
            d.pMat.opacity=d.sparkLife;
            d.renderer.render(d.scene,d.camera);
            if(d.sparkLife>0)d.raf=requestAnimationFrame(step);
            else{d.sparks.visible=false;d.raf=0;}
        }
    };
    d.raf=requestAnimationFrame(step);
    return true;
}
function randUnit(){
    if(!globalThis.crypto?.getRandomValues)return Math.random();
    const n=new Uint32Array(1);
    crypto.getRandomValues(n);
    return n[0]/4294967296;
}
function randomDie(){
    if(!globalThis.crypto?.getRandomValues)return Math.floor(Math.random()*6)+1;
    const n=new Uint32Array(1),limit=4294967292;
    do{crypto.getRandomValues(n);}while(n[0]>=limit);
    return n[0]%6+1;
}
function finishDiceRoll(result){
    if(screen!=='dice')return;
    diceState.values=result;
    result.forEach(v=>hub.d.dice[v-1]++);
    hub.write();
    diceState.history.push(result);
    diceState.rolling=false;
    updateDiceUI();
}
function rollDice(){
    if(screen!=='dice'||diceState.rolling)return;
    if(dice3d){
        diceState.values=[];diceState.rolling=true;
        updateDiceUI();
        partyAudio.clack(.9);hub.buzz?.(14);
        if(launchDice3D(diceState.count,actual=>finishDiceRoll(actual)))return;
    }
    const result=Array.from({length:diceState.count},randomDie);
    diceState.values=result;diceState.rolling=true;
    updateDiceUI();
    partyAudio.clack(.9);hub.buzz?.(14);
    const roll=diceState.values;
    diceClackTimers=[390,670,875,1030,1150].map((ms,i)=>setTimeout(()=>{
        if(screen==='dice'&&diceState.values===roll&&diceState.rolling){
            partyAudio.clack(.8-i*.12);if(i<2)hub.buzz?.(10);
        }
    },ms));
    diceTimer=setTimeout(()=>finishDiceRoll(result),1250);
}
window.addEventListener('hanpanPause',()=>{cancelAnimationFrame(rpsSpinRaf);rpsSpinRaf=0;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(rpsSpinRaf);rpsSpinRaf=0;}});
