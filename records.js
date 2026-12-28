const challenges=[
    ['동굴 탈출','누르면 상승 · 떼면 하강','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 14c3-8 6 8 10 0s7 8 10-4"/><path d="M2 5h20M2 19h20" opacity=".45" stroke-width="1.5"/></svg>','#184557','#68ffdb'],
    ['무한 점프','탭으로 점프 · 공중에서 한 번 더','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16"/><path d="M6 15c2-7 5-10 8-10 2 0 3 2 4 4"/><path d="M15 6l3 3-4 1"/></svg>','#713849','#ffdb72'],
    ['중력 반전','탭할 때마다 천장과 바닥 전환','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4v16m0-16L5 7m3-3l3 3"/><path d="M16 20V4m0 16l-3-3m3 3l3-3"/></svg>','#453772','#cfadff'],
    ['옥상 점프','꾹 눌러 왕복 · 민트색에서 떼면 퍼펙트','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="13" width="6" height="8" rx="1"/><rect x="15" y="9" width="6" height="12" rx="1"/><path d="M6 11c2-5 9-6 12-4" stroke="#55ffcf" stroke-width="2.2"/></svg>','#974d58','#ffda78'],
    ['무한 벽타기','탭으로 벽 바꾸기 · 가시와 낙석 주의','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v18M19 3v18"/><path d="M7 17l10-6-10-4"/></svg>','#255681','#76edff'],
    ['고양이 줄타기','꾹 누르면 줄이 왕복 · 앞으로 갈 때 떼기','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="4" r="2"/><path d="M12 6l4 10"/><path d="M6 15a8 8 0 0 0 12 0" stroke-dasharray="2 2" opacity=".65"/></svg>','#563074','#ffbad9']
];
let stopRecord=()=>{};
function recordBest(mode){
    try{return Number(localStorage.getItem('distance-'+mode))||0}catch{return 0}
}
function recordCard(){
    return collectionCard('recordLaunch','기록 도전','고양이와 함께 6종 최고 기록에 도전해요.','openRecords()',
        '<path d="M20 19H5Q5 45 29 45M60 19H75Q75 45 51 45M40 51V66M23 70H57" stroke-width="6"/><path d="M18 10H62Q62 54 40 54Q18 54 18 10Z" fill="#df942e"/><path d="M40 17L44 25L53 26L46 33L48 42L40 37L32 42L34 33L27 26L36 25Z" fill="#fff4ca" stroke="none"/>');
}
let recordHomeScroll=0,recordListScroll=0;
function openRecords(){
    if(screen==='home'){
        recordHomeScroll=window.scrollY;
        recordListScroll=0;
    }
    stopRecord();
    screen='recordList';
    view.innerHTML=recordCards();
    window.scrollTo(0,recordListScroll);
}
function recordCards(){
    return '<div id="recordMenu"><div class="recordTitle"><h1>기록 도전</h1><button onclick="home()">목록</button></div>'+challenges.map(([name,hint,icon,shade,light],i)=>
        `<button style="--shade:${shade};--light:${light}" onclick="playRecord(${i})"><i>${icon}</i><span>${name}<small>${hint}${localStorage['distance-split-'+i+'-100']?' · 첫 100m '+Number(localStorage['distance-split-'+i+'-100']).toFixed(1)+'초':''}</small></span><b>최고 ${recordBest(i)}m ›</b></button>`
    ).join('')+'</div>';
}
const recAudio=(()=>{
    let ctx=null,bgm=0,step=0;
    const ensure=()=>{
        if(typeof hub==='undefined'||!hub.sound?.())return null;
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
        ctx??=new AC();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
        return ctx;
    };
    const tone=(f1,f2,dur,vol=.06,type='triangle',delay=0)=>{
        const c=ensure();if(!c)return;
        const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
        o.type=type;o.frequency.setValueAtTime(f1,t);
        if(f2&&f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(40,f2),t+dur);
        g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);
        g.gain.exponentialRampToValueAtTime(.0001,t+dur);
        o.connect(g).connect(c.destination);o.start(t);o.stop(t+dur+.02);
    };
    const notes=[220,261.6,329.6,293.7,220,392,329.6,261.6];
    return{
        startBgm(mode){
            this.stopBgm();step=0;
            const scale=1+(mode%3)*.06;
            bgm=setInterval(()=>{
                if(screen!=='record'||!hub.sound?.())return;
                const f=notes[step++%notes.length]*scale;
                tone(f,f,.18,.018,'sine');
                if(step%4===0)tone(f*.5,f*.5,.24,.02,'triangle');
            },280);
        },
        stopBgm(){clearInterval(bgm);bgm=0;},
        jump:()=>tone(340,620,.1,.065,'triangle'),
        flip:()=>tone(480,280,.09,.06,'sine'),
        perfect:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.2,.055,'triangle',i*.045)),
        grapple:()=>tone(580,940,.08,.05,'sine'),
        crash:()=>{tone(180,48,.28,.11,'sawtooth');hub.buzz?.([24,25,38]);},
        split:()=>tone(784,1047,.16,.06,'triangle')
    };
})();
function playRecord(mode){
    screen='record';
    const [name,hint,,shade,light]=challenges[mode];
    recordListScroll=window.scrollY;
    const dpr=window.hanpanDpr(3,window.devicePixelRatio||1);
    view.innerHTML=`<div id="recordPlay"><nav>${button('목록','openRecords()')}<strong>${name}</strong><button id="pauseRun">일시정지</button></nav><canvas width="${Math.round(360*dpr)}" height="${Math.round(540*dpr)}" aria-label="${hint}"></canvas></div>`;
    const canvas=view.querySelector('canvas'), c=canvas.getContext('2d'), pause=view.querySelector('#pauseRun');
    c.scale(dpr,dpr);
    const sky=c.createLinearGradient(0,0,0,540);
    sky.addColorStop(0,'#0a0e22');sky.addColorStop(.62,shade);sky.addColorStop(1,'#161529');
    let x=76;
    const radius=11, ceiling=94, floor=446;
    let phase='ready',best=recordBest(mode),distance,y,v,gravity,jumps,held,blocks,next,seed,frame,last;
    const perfectRadius=13,perfectColor='#55ffcf';
    let charge,pan,flying,range,time,combo,target,width,platform,offset,goal,squash=0,sparks=[];
    let waitingForInput,hitstop=0,shake=0,crashRot=0,crashVy=0,crashDone=false;
    let holdPhase,reeling,shortest,longest;
    canvas.isPlaying=()=>phase==='running';
    function rrect(x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
    function emitSparks(px,py,col,n=8,spread=150){
        for(let i=0;i<n;i++){
            const ang=-Math.PI+Math.random()*Math.PI*2,sp=35+Math.random()*spread;
            sparks.push({x:px,y:py,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-35,r:1.8+Math.random()*2.2,col,life:1});
        }
        if(sparks.length>64)sparks.splice(0,sparks.length-64);
    }
    function advanceHold(dt,rate){
        holdPhase+=dt*rate*Math.min(2.25,1+Math.floor(holdPhase)*.2);
        return 1-Math.abs(holdPhase%2-1);
    }
    let anchor,length,angle,omega,vx,far;
    let elapsed,stage,notice,roof,landing,baseTarget,move;
    const tiers=['입문','쉬움','보통','어려움','매우 어려움','극한'];
    const biomeTops=['#090f28','#071929','#241029','#110e30','#081f1d','#261224'];
    const biomeMids=[shade,'#137b91','#bf5856','#5052ac','#217761','#ae477b'];
    const skies=biomeMids.map((color,idx)=>{
        const g=c.createLinearGradient(0,0,0,540);
        g.addColorStop(0,biomeTops[idx]);g.addColorStop(.62,color);g.addColorStop(1,'#14152b');
        return g;
    });
    const ghostHz=8;
    let trace=[],previous=[],ghostTime=0,stored=0,savedFallbackScore=-1;
    const traceKey='ghost6-'+mode;
    function saveFallbackGhost(){
        if(previous.length>1||trace.length<2||score()<=0)return;
        try{localStorage.setItem(traceKey,JSON.stringify(trace));savedFallbackScore=score()}catch{}
    }
    function capture(dt){
        ghostTime+=dt;
        if(dt>0&&score()>0){
            festival.progress(6+mode,score());
            if(score()>=split+100){
                split+=100;
                const seconds=ghostTime-splitStart,key='distance-split-'+mode+'-'+split;
                splitStart=ghostTime;
                const pb=Number(localStorage[key])||Infinity;
                if(seconds<pb)try{localStorage[key]=seconds}catch{}
                splitMsg=split+'m · 구간 '+seconds.toFixed(1)+'초'+(seconds<pb?' ★':'');splitUntil=ghostTime+1.8;
                recAudio.split();
            }
        }
        if(trace.length<6000&&trace.length<=ghostTime*ghostHz)trace.push([Math.round(x),Math.round(y),score()]);
        if(score()>stored){
            stored=score();
            try{localStorage.setItem('distance-'+mode,stored);
            if(phase==='over'||stored%20===0)localStorage.setItem(traceKey,JSON.stringify(trace))}catch{}
        }else if(previous.length<2&&score()>0&&trace.length>1&&(phase==='over'||(score()%20===0&&score()!==savedFallbackScore))){
            saveFallbackGhost();
        }
    }
    let priorBest=0,split=0,splitStart=0,splitMsg='',splitUntil=0;
    function reset(){
        split=splitStart=splitUntil=0;splitMsg='';squash=0;sparks=[];
        hitstop=0;shake=0;crashRot=0;crashVy=0;crashDone=false;
        priorBest=best=stored=recordBest(mode);trace=[];ghostTime=0;savedFallbackScore=-1;
        try{const raw=JSON.parse(localStorage.getItem(traceKey));previous=Array.isArray(raw)?raw:[]}catch{previous=[]}
        elapsed=stage=notice=0;roof=360;
        waitingForInput=mode===0||mode===5;
        distance=v=jumps=0;gravity=1;held=false;
        y=mode?floor-radius:270;
        blocks=[];next=410;seed=Math.random()*6;
        if(mode===3){charge=pan=combo=offset=0;platform=96;flying=false;x=64;y=348;prepareRoof();}
        if(mode===4){x=goal=60;y=382;next=280}
        if(mode===5){x=89;y=290;vx=215;far=0;next=680}
    }
    function toggle(){
        if(phase==='running'){
            phase='paused';recAudio.stopBgm();
            if(stored>best)try{localStorage.setItem(traceKey,JSON.stringify(trace))}catch{}
            else saveFallbackGhost();
            held=false;if(mode===3)charge=0;pause.textContent='계속';
        }else if(phase==='paused'){
            phase='running';pause.textContent='일시정지';last=performance.now();recAudio.startBgm(mode);
        }
        draw();
    }
    pause.onclick=toggle;
    function blur(){if(phase==='running')toggle()}
    window.addEventListener('blur',blur);
    window.addEventListener('hanpanPause',blur);
    document.addEventListener('visibilitychange',blur);
    stopRecord=()=>{
        recAudio.stopBgm();
        if(stored>best)try{localStorage.setItem(traceKey,JSON.stringify(trace))}catch{}
        cancelAnimationFrame(frame);
        window.removeEventListener('blur',blur);
        window.removeEventListener('hanpanPause',blur);
        document.removeEventListener('visibilitychange',blur);
        stopRecord=()=>{};
    };
    canvas.onpointerdown=e=>{
        if(!e.isPrimary)return;
        canvas.setPointerCapture(e.pointerId);
        if(phase==='paused'){toggle();return}
        if(phase!=='running'){
            reset();phase='running';last=performance.now();recAudio.startBgm(mode);
            return;
        }
        if(mode===3&&(pan||flying))return;
        if(mode===4&&x===goal){goal=360-goal;emitSparks(x,y,light,7,115);recAudio.flip();hub.buzz?.(6);}
        holdPhase=0;
        if(mode===5){hook();recAudio.grapple();hub.buzz?.(7);}
        waitingForInput=false;
        held=true;
        if(mode===1&&jumps<2){v=-530;jumps++;emitSparks(x,y+9,jumps===2?light:'#ffffffcc',jumps===2?10:6,110);recAudio.jump();hub.buzz?.(6);}
        if(mode===2){gravity*=-1;v=gravity*450;emitSparks(x,y,light,8,120);recAudio.flip();hub.buzz?.(7);}
    };
    canvas.onpointerup=e=>{if(e.isPrimary)release()};
    canvas.onpointercancel=e=>{if(e.isPrimary)blur()};
    canvas.onlostpointercapture=e=>{if(e.isPrimary&&held&&phase==='running')release()};
    const score=()=>Math.floor((mode===5?far:distance)/10);
    const tier=()=>[50,100,200,300,500].filter(m=>score()>=m).length;
    const pressure=()=>1-Math.exp(-score()/450);
    reset();
    function prepareRoof(){
        const level=tier();
        baseTarget=target=155+Math.random()*80;
        width=108-level*9-22*pressure();
        landing=level?325+(Math.random()-.5)*(38+level*11):360;
        move=level>=3?12+20*pressure():0;
    }
    function roofAt(t){return baseTarget+move*Math.sin(t*(1.4+pressure()*1.4));}
    function release(){
        if(mode===3&&held&&phase==='running'&&!flying&&!pan){
            range=55+charge*280;
            flying=true;v=-430;time=0;emitSparks(x,y+10,light,8,110);recAudio.jump();
        }
        if(mode===5&&held&&phase==='running'){
            const lift=Math.min(310,Math.max(0,(y-170)*2.1));
            v=Math.max(-Math.sqrt(2*720*Math.max(0,y-110)),Math.min(v*1.18,-lift));
            vx=Math.min(340,Math.max(210,vx));
        }
        held=false;
    }
    function advanceRoof(dt){
        target=roofAt(elapsed);
        if(pan){
            const shift=Math.min(pan,dt*520);
            x-=shift;pan-=shift;
            if(!pan){x=64;prepareRoof()}
        }else if(flying){
            target=roofAt(elapsed-Math.max(0,time+dt-.8));
            time=Math.min(.8,time+dt);
            x=64+range*time/.8;
            y=roof-12+(landing-roof)*time/.8-537.5*time*(.8-time);
            v=(landing-roof)/.8+1075*(time-.4);
            if(time>=.8){
                const error=Math.abs(range-target);
                if(error<=width/2){
                    const perfect=error<=perfectRadius;
                    combo=perfect?combo+1:0;squash=1;
                    if(perfect){recAudio.perfect();hub.buzz?.([12,18,12]);}else recAudio.jump();
                    emitSparks(x,landing-4,perfect?perfectColor:light,perfect?20:9,perfect?190:110);
                    distance+=range;pan=range;x=64+range;roof=landing;y=roof-12;
                    offset=target-range;platform=width;flying=false;v=0;charge=0;
                }else return true;
            }
        }else if(held)charge=advanceHold(dt,1+tier()*.06+pressure()*.38);
        return false;
    }
    function climb(dt){
        distance+=dt*(125+15*tier()+76*pressure());
        x+=Math.sign(goal-x)*Math.min(880*dt,Math.abs(goal-x));
        if(next<distance+430){
            const level=tier();
            const rock=level>=2&&Math.random()<.09+.055*level;
            const side=next===280?1:Math.random()<.5?-1:1;
            const moving=level>=3&&!rock&&Math.random()<.65;
            blocks.push({at:next,side,rock,moving});
            if(!rock&&level>=2&&Math.random()<.12*level){
                next+=54;
                blocks.push({at:next,side,rock:false,moving});
            }
            next+=244-11*level-20*pressure()+Math.random()*70;
        }
        blocks=blocks.filter(b=>b.at>distance-160);
        return blocks.some(b=>{
            const dy=distance-b.at+drift(b);
            if(b.rock)return Math.hypot(dy*1.25,x-180-b.side*55)<25;
            return Math.abs(dy)<36&&(b.side<0?x<83:x>277);
        });
    }
    function drift(b){return b.moving?Math.sin(elapsed*2.3+b.at*.003)*16:0;}
    function hookReach(){return Math.min(145,(y-78)*.85);}
    function hook(){
        const reach=hookReach();
        anchor=distance+reach;
        length=Math.hypot(reach,y-78);
        longest=Math.min(length,267);
        shortest=longest*229/267;
        reeling=true;
        angle=Math.atan2(-reach,y-78);
        omega=Math.max(200,Math.min(330,vx*Math.cos(angle)-v*Math.sin(angle)))/length;
        emitSparks(x+reach,78,light,6,90);
    }
    function swing(dt){
        if(held){
            if(reeling){
                length=Math.max(shortest,length-dt*Math.min(285,1.3*longest));
                reeling=length>shortest;
            }else{
                const wave=advanceHold(dt,1.15);
                length=shortest+(longest-shortest)*wave;
            }
            const tick=dt*Math.min(1.65,1+Math.floor(holdPhase)*.08);
            omega-=tick*840*Math.sin(angle)/length;
            const limit=Math.sqrt(Math.max(0,1680*(Math.cos(angle)-Math.cos(1.16))/length));
            if(Math.abs(angle)<1.16&&omega*angle>=0)omega=Math.sign(omega)*Math.min(Math.abs(omega),limit);
            angle+=omega*tick;
            const turn=Math.acos(Math.min(1,17/shortest));
            if(Math.abs(angle)>turn){angle=Math.sign(angle)*turn;omega=0;}
            distance=anchor+length*Math.sin(angle);
            y=78+length*Math.cos(angle);
            vx=length*omega*Math.cos(angle);
            v=-length*omega*Math.sin(angle);
        }else{
            v+=720*dt;y+=v*dt;distance+=vx*dt;
        }
        far=Math.max(far,distance);
        if(next<distance+320){
            const level=tier();
            const gap=342-level*24-58*pressure();
            const top=level<2?78:96+Math.random()*35+level*6;
            blocks.push({at:next,top,bottom:Math.min(425,top+gap),moving:level>=3});
            next+=545-level*34-50*pressure()+Math.random()*80;
        }
        blocks=blocks.filter(b=>b.at>distance-380);
        return y<94||y>452||blocks.some(b=>Math.abs(b.at-distance)<33&&(y+10>=b.bottom+drift(b)||y-10<=b.top+drift(b)));
    }
    function tower(mid,w,top,color){
        c.fillStyle='#10152b';c.fillRect(mid-w/2,top,w,540-top);
        c.fillStyle=color;c.fillRect(mid-w/2-2,top,w+4,5);
        for(let i=10;i<w-6;i+=16)for(let j=20;top+j<540;j+=23){
            c.fillStyle=(i+j)%5<2?'#ffd390bb':'#2e3a5e';
            c.fillRect(mid-w/2+i,top+j,7,11);
        }
    }
    function drawExtra(){
        c.textAlign='center';
        if(mode===3){
            tower(64+pan+offset,platform,roof,light);
            if(!pan){
                tower(64+target,width,landing,light);
                const center=64+target;
                c.fillStyle=perfectColor;c.fillRect(center-perfectRadius,landing-4,perfectRadius*2,10);
                c.fillStyle='#102634';c.fillRect(center-1,landing-4,2,10);
                if(!flying&&phase==='running'){
                    c.fillRect(center-29,landing-44,58,21);
                    label('퍼펙트',center,landing-29,13,perfectColor);label('▼',center,landing-10,13,perfectColor);
                }
            }
            if(combo)label('퍼펙트 × '+combo,180,105,22,light);
            if(!flying&&!pan){
                c.save();
                rrect(38,411,284,16,8);c.fillStyle='#080e25cc';c.fill();c.strokeStyle='#ffffff2b';c.lineWidth=1;c.stroke();
                if(charge>0.01){rrect(40,413,280*charge,12,6);c.fillStyle=light;c.fill()}
                const middle=40+roofAt(elapsed+.8)-55;
                c.strokeStyle='#fff';c.lineWidth=2;rrect(middle-width/2,410,width,18,6);c.stroke();
                c.shadowColor=perfectColor;c.shadowBlur=8;c.fillStyle=perfectColor;rrect(middle-perfectRadius,413,2*perfectRadius,12,5);c.fill();c.shadowBlur=0;
                c.fillStyle='#102634';c.fillRect(middle-1,413,2,12);
                label('▼',middle,406,13,perfectColor);
                const cursor=40+280*charge;
                c.fillStyle='#101425';rrect(cursor-3,406,6,26,3);c.fill();
                c.fillStyle='#fff';rrect(cursor-1.5,406,3,26,1.5);c.fill();
                c.restore();
            }
        }else if(mode===4){
            if(distance<1400){
                for(let i=0;i<6;i++)tower(30+i*60,59,300+80*Math.sin(i*4)+distance*.18,'#697194');
            }else if(distance<3200){
                for(let i=0;i<6;i++)for(let j=-1;j<=1;j++)
                    dot(70+i*43+j*19,(distance*.25+i*112)%620-40+Math.abs(j)*9,26,'#ffffff38');
            }else{
                dot(237,151,36,'#ffb581');c.strokeStyle='#fff3b3';c.lineWidth=4;
                c.beginPath();c.ellipse(237,151,57,9,-.4,0,Math.PI*2);c.stroke();
            }
            for(const a of [0,312]){
                c.fillStyle='#11172d';c.fillRect(a,0,48,540);
                c.fillStyle=light;c.fillRect(a?312:44,0,4,540);
                for(let i=distance%38;i<540;i+=38)c.fillRect(a+14,i,16,3);
            }
            for(const b of blocks){
                const dy=distance-b.at+drift(b);
                if(b.rock){
                    const cx=180+b.side*55,cy=y+dy*1.25;
                    dot(cx,cy,15,'#ff877b');dot(cx,cy,12,'#723e52');dot(cx-4,cy-4,5,'#bc6364');
                }else{
                    c.save();c.translate(180+b.side*132,y+dy);c.scale(-b.side,1);
                    c.fillStyle='#ff817d';
                    for(let i=-27;i<27;i+=18){c.beginPath();c.moveTo(0,i);c.lineTo(28,i+9);c.lineTo(0,i+18);c.fill();}
                    c.restore();
                }
            }
        }else{
            c.fillStyle='#161429';c.fillRect(0,60,360,18);
            for(let i=0;i<400;i+=32)dot(i-distance%32,69,3,light);
            for(const b of blocks){
                const mid=x+b.at-distance,dy=drift(b);
                tower(mid,44,b.bottom+dy,'#ff826b');
                if(b.top>78){
                    c.fillStyle='#311c3b';c.fillRect(mid-22,78,44,b.top+dy-78);
                    c.fillStyle='#ff826b';c.fillRect(mid-24,b.top+dy-5,48,5);
                }
            }
            c.fillStyle='#10142f';c.fillRect(0,465,360,75);
            c.fillStyle=light;c.fillRect(0,465,360,3);
            const pin=x+(held?anchor-distance:hookReach());
            if(held){
                // Glowing energy grapple beam
                c.save();
                c.shadowColor=light;c.shadowBlur=14;
                c.strokeStyle=light;c.lineWidth=5;c.beginPath();c.moveTo(pin,78);c.lineTo(x,y);c.stroke();
                c.strokeStyle='#ffffff';c.lineWidth=1.8;c.beginPath();c.moveTo(pin,78);c.lineTo(x,y);c.stroke();
                c.restore();
            }
            dot(pin,78,8,light);dot(pin,78,3.5,'#18152a');
        }
    }
    function cave(at){
        const mid=270+Math.min(1,at/480)*(74*Math.sin(at/162+seed)+27*Math.sin(at/67));
        const gap=130-52*Math.min(1,at/6800)+10*Math.cos(at/59+seed);
        return [mid-gap,mid+gap];
    }
    function step(dt){
        squash=Math.max(0,squash-dt*5.5);
        shake=Math.max(0,shake-dt*28);
        for(let i=sparks.length-1;i>=0;i--){
            const s=sparks[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=340*dt;s.life-=dt*2.4;
            if(s.life<=0)sparks.splice(i,1);
        }
        if(phase==='over'){
            if(hitstop>0){hitstop-=dt;return;}
            if(!crashDone){
                crashRot+=dt*9;crashVy+=980*dt;y+=crashVy*dt;
                if(y>560)crashDone=true;
            }
            return;
        }
        if(waitingForInput)return;
        const sec=Math.floor(score()/100);
        if(sec>stage){stage=sec;notice=(elapsed||ghostTime)+1.65;}
        if(mode>=3){
            elapsed+=dt;
            if(mode===3?advanceRoof(dt):mode===4?climb(dt):swing(dt))finish();
            return;
        }
        const ramp=mode===1?Math.min(1,Math.max(0,(distance-1000)/2500)):1;
        const speed=mode===1?140+Math.min(119,distance/75)+36*ramp:160+Math.min(135,distance/55);
        distance+=speed*dt;
        let hit=false;
        if(!mode){
            v=Math.max(-315,Math.min(315,v+(held?-980:830)*dt));
            y+=v*dt;
            const [top,bottom]=cave(distance+x);
            hit=y-radius<=top||y+radius>=bottom;
        }else{
            const prevV=v;
            v+=gravity*1350*dt;y+=v*dt;
            if(y>=floor-radius||y<=ceiling+radius){
                if(Math.abs(prevV)>180){squash=1;emitSparks(x,y>=floor-radius?floor-2:ceiling+2,light,5,90)}
                y=Math.max(ceiling+radius,Math.min(floor-radius,y));v=jumps=0;
            }
            if(next<distance+400){
                const high=mode===2&&Math.random()<.48;
                const h=mode===2?100+Math.random()*80:22+18*ramp+Math.random()*(16+ramp*Math.min(89,16+distance/60));
                const w=16+12*ramp+Math.random()*(8+17*ramp);
                blocks.push({at:next,top:high?ceiling:floor-h,bottom:high?ceiling+h:floor,w});
                next+=speed*(1.09+.64*(1-ramp)+Math.random()*.55);
            }
            blocks=blocks.filter(b=>b.at+b.w>distance);
            hit=blocks.some(b=>x+radius>b.at-distance&&x-radius<b.at+b.w-distance&&y+radius>b.top&&y-radius<b.bottom);
        }
        if(hit)finish();
    }
    function finish(){
        phase='over';recAudio.stopBgm();recAudio.crash();
        hitstop=.09;shake=10;crashVy=-210;crashRot=0;crashDone=false;
        emitSparks(x,y,'#ff8a6b',22,220);emitSparks(x,y,light,12,170);
        capture(0);if(score()>=stored)try{localStorage.setItem(traceKey,JSON.stringify(trace))}catch{}
        else saveFallbackGhost();
        if(score()>best){best=score();try{localStorage.setItem('distance-'+mode,best)}catch{}}
    }
    function dot(a,b,r,color){c.fillStyle=color;c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.fill();}
    function label(str,a,b,size,color='white'){c.font='bold '+size+'px sans-serif';c.fillStyle=color;c.fillText(str,a,b);}
    function drawKitten(px=x,py=y,alpha=1,ghostLabel=''){
        const ink='#261e39',fur='#fff3d6',patch=['#4ec8bb','#f89440','#ae83ec','#df6840','#4389da','#e77bb4'][mode];
        const airborne=!mode||v!==0,tAnim=performance.now()*.01;
        c.save();c.globalAlpha=alpha;c.translate(px,py);
        if(!ghostLabel){
            if(phase==='over')c.rotate(crashRot);
            else if(squash>0)c.scale(1+squash*.22,1-squash*.22);
            if(mode===3&&held&&!flying){c.translate(0,4*charge);c.scale(1+.16*charge,1-.32*charge)}
            if(mode===4&&phase!=='over'){
                if(x===60){c.rotate(Math.PI/2);c.scale(-1,1);}
                else if(x===300)c.rotate(-Math.PI/2);
                else if(goal===60)c.scale(-1,1);
            }
            c.scale(1,gravity);
            if(airborne&&phase==='running')c.rotate(Math.max(-.28,Math.min(.28,v*gravity/1400)));
            // Animated tail wagging behind kitten
            c.strokeStyle=fur;c.lineWidth=4;c.lineCap='round';
            const wag=Math.sin(tAnim*1.4)*5;
            c.beginPath();c.moveTo(-9,3);c.quadraticCurveTo(-18,-2+wag,-22,-9+wag);c.stroke();
            // Animated trailing scarf ribbon
            c.strokeStyle=light;c.lineWidth=4.5;
            const sw=Math.sin(tAnim*1.8)*4.5,sw2=Math.cos(tAnim*1.8)*6;
            c.beginPath();c.moveTo(-5,2);c.bezierCurveTo(-14,4+sw,-22,-1+sw2,-30,4-sw);c.stroke();
            if(airborne&&phase==='running')for(const side of [-1,1]){
                c.save();c.translate(side*17,side*9);
                const size=3+side*Math.sin(distance/11);c.scale(size,size);c.fillStyle=light;
                c.beginPath();c.moveTo(0,-1.4);c.lineTo(.25,-.25);c.lineTo(1,0);c.lineTo(.25,.25);c.lineTo(0,1.4);c.lineTo(-.25,.25);c.lineTo(-1,0);c.lineTo(-.25,-.25);c.fill();c.restore();
            }
        }
        for(const side of [-1,1]){
            const lift=airborne?0:Math.max(0,side*Math.sin(distance/5))*3;
            dot(side*6,8-lift,4,ink);dot(side*6,8-lift,2.7,ghostLabel?'#92fff7':fur);
        }
        c.lineJoin='round';c.strokeStyle=ghostLabel?'#92fff7':ink;c.lineWidth=1.6;
        c.beginPath();c.moveTo(-11,-4);c.lineTo(-10,-14);c.lineTo(-3,-9);
        c.lineTo(3,-9);c.lineTo(10,-14);c.lineTo(11,-4);
        c.bezierCurveTo(17,12,-17,12,-11,-4);c.closePath();
        c.fillStyle=ghostLabel?'#92fff7aa':fur;c.fill();c.stroke();
        if(!ghostLabel){
            c.fillStyle=patch;c.beginPath();c.moveTo(-9,-12);c.lineTo(-2,-8);c.quadraticCurveTo(-4,-3,-10,-4);c.fill();
            c.fillStyle='#ff9696';c.beginPath();c.moveTo(9,-11);c.lineTo(9,-6);c.lineTo(5,-8);c.fill();
            for(const side of [-1,1]){dot(1+side*5,-1,1.85,ink);dot(1.5+side*5,-1.6,.6,'white');dot(1+side*8,2,1.55,'#ff9794');}
            c.lineWidth=1.2;c.beginPath();c.moveTo(-2,2);c.quadraticCurveTo(0,5,1,2);c.quadraticCurveTo(2,5,4,2);c.stroke();
        }
        c.restore();
        if(ghostLabel){c.save();c.globalAlpha=.72;c.textAlign='center';label(ghostLabel,px,py-19,10.5,'#a6fff8');c.restore();}
    }
    function drawBestLine(){
        if(!best||phase==='over')return;
        const climb=mode===4,remaining=best*10-distance;
        const origin=mode===3?64+pan:x,pos=climb?y-remaining:origin+remaining;
        if(climb?(pos<58||pos>474):(pos<0||pos>360))return;
        c.save();c.beginPath();
        if(climb){c.moveTo(0,pos);c.lineTo(360,pos)}else{c.moveTo(pos,60);c.lineTo(pos,mode===3?390:474)}
        c.setLineDash([7,5]);c.lineWidth=4;c.strokeStyle='#17112399';c.stroke();c.lineWidth=2;c.strokeStyle='#ffdb72';c.stroke();
        const caption='최고 '+best+'m';c.font='bold 12px sans-serif';
        const half=Math.ceil(c.measureText(caption).width/2)+7,cx=climb?180:Math.max(half+3,Math.min(357-half,pos)),cy=climb?Math.max(70,pos-14):mode===5?100:72;
        rrect(cx-half,cy-10,2*half,20,10);c.fillStyle='#191529dd';c.fill();c.textAlign='center';label(caption,cx,cy+4,12,'#ffdb72');c.restore();
    }
    function drawBackdrop(){
        const curStage=Math.floor(score()/100);
        c.fillStyle=skies[curStage%skies.length];c.fillRect(0,0,360,540);
        // Ambient moon/sun halo & nebula wisps
        const mx=((269-distance*.015)%460+460)%460-50;
        const mg=c.createRadialGradient(mx,150,8,mx,150,90);
        mg.addColorStop(0,'#fff3d055');mg.addColorStop(.5,light+'22');mg.addColorStop(1,'transparent');
        dot(mx,150,90,mg);dot(mx,150,24,'#fff4d8cc');
        // Parallax stars with gentle twinkle
        for(let i=0;i<72;i++){
            const sx=((i*137-distance*.16)%360+360)%360,sy=i*89%480;
            const tw=.45+.5*Math.sin(performance.now()*.003+i);
            c.fillStyle='rgba(255,255,255,'+(tw*.65).toFixed(2)+')';
            c.fillRect(sx,sy,i%3===0?2:1.2,i%3===0?2:1.2);
        }
        // Parallax clouds
        for(let i=0;i<5;i++){
            const cx=((i*108-distance*.08)%460+460)%460-50,cy=95+(i*53)%150;
            c.fillStyle='#ffffff14';c.beginPath();c.ellipse(cx,cy,38,10,0,0,Math.PI*2);c.fill();
        }
        // Layered silhouette ridges
        for(let layer=1;layer<=3;layer++){
            c.beginPath();c.moveTo(0,540);
            for(let i=0;i<=380;i+=16){
                const t=i+distance*.12*layer;
                c.lineTo(i,262+layer*48+32*Math.sin(t/63+layer+mode)+17*Math.sin(t/19+curStage));
            }
            c.lineTo(360,540);
            c.fillStyle=['#0d143066','#0a102688','#080b1ca8'][layer-1];c.fill();
        }
    }
    function draw(){
        c.save();
        if(shake>.2)c.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
        drawBackdrop();
        if(mode>=3)drawExtra();else{
            for(let side=0;side<2;side++){
                const edge=side?540:0;
                c.beginPath();c.moveTo(-6,edge);
                for(let i=-6;i<=366;i+=6)c.lineTo(i,mode?(side?floor:ceiling):cave(distance+i)[side]);
                c.lineTo(366,edge);c.fillStyle='#0c1021';c.fill();c.strokeStyle=light;c.lineWidth=2.2;c.stroke();
            }
            for(const b of blocks){
                const a=b.at-distance,h=b.bottom-b.top;
                c.fillStyle='#923752';c.fillRect(a,b.top,b.w,h);
                c.strokeStyle='#ff9484';c.lineWidth=1.4;c.strokeRect(a,b.top,b.w,h);
                c.fillStyle='#ff9484';for(let i=7;i<h-4;i+=12)c.fillRect(a+4,b.top+i,b.w-8,3);
            }
        }
        drawBestLine();
        // stored follows live records. Compare with the best at the start of this run.
        const fg=ghostTime*ghostHz;
        if(!hub.d.noGhost&&phase==='running'&&priorBest>0&&score()<=priorBest&&
           previous.length>1&&fg<=previous.length-1){
            const i0=Math.floor(fg),i1=Math.min(previous.length-1,i0+1),f=fg-i0;
            const g0=previous[i0],g1=previous[i1];
            drawKitten(g0[0]+(g1[0]-g0[0])*f,g0[1]+(g1[1]-g0[1])*f,.44,'BEST '+g0[2]);
        }
        if(sparks.length){
            c.save();
            for(const s of sparks){c.globalAlpha=Math.max(0,s.life);dot(s.x,s.y,s.r*Math.max(.3,s.life),s.col);}
            c.restore();
        }
        drawKitten();
        c.restore();
        if(waitingForInput&&phase==='running'){
            c.save();c.textAlign='center';
            const pt=mode===5?'꾹 눌러 첫 줄 잡기':'꾹 눌러 비행 시작';
            c.font='bold 17px sans-serif';
            const pw=c.measureText(pt).width+28;
            rrect(180-pw/2,110,pw,34,17);c.fillStyle='#0c1024cc';c.fill();
            c.strokeStyle=light+'66';c.lineWidth=1.2;c.stroke();
            label(pt,180,133,17,light);c.restore();
        }
        if(mode===4){c.fillStyle='#0c1021ee';c.fillRect(0,0,360,57);c.fillRect(0,475,360,65)}
        c.textAlign='left';label(score()+'m',18,40,25);
        c.textAlign='right';label('최고 '+stored+'m',342,38,16,light);
        c.textAlign='center';label(hint,180,510,14.5);
        if(mode>=3&&phase==='running'){
            const announcement=elapsed<notice;
            label(announcement?stage*100+'m · 난이도 ↑':tiers[tier()],180,36,announcement?14:13,light);
        }
        if(phase==='running'&&ghostTime<splitUntil)label(splitMsg,180,87,15,'#ffdf86');
        if(phase!=='running'&&(phase!=='over'||hitstop<=0)){
            c.save();rrect(32,196,296,144,22);
            const cardBg=c.createLinearGradient(0,196,0,340);
            cardBg.addColorStop(0,'rgba(28,34,68,0.92)');cardBg.addColorStop(1,'rgba(12,15,34,0.95)');
            c.fillStyle=cardBg;c.shadowColor=light+'55';c.shadowBlur=22;c.fill();c.shadowBlur=0;
            c.strokeStyle=light+'88';c.lineWidth=1.5;c.stroke();
            if(phase==='over'&&score()>0&&score()>priorBest)label('★ 새로운 기록',180,224,14,'#ffda74');
            label(phase==='over'?score()+'m  ·  최고 '+best+'m':phase==='paused'?'일시정지':name,180,256,23,'#fff9eb');
            rrect(86,282,188,36,18);c.fillStyle=light+'2b';c.fill();c.strokeStyle=light+'99';c.lineWidth=1;c.stroke();
            label(phase==='over'?'탭해서 다시 도전':phase==='paused'?'탭해서 계속':'화면을 눌러 시작',180,305,15,light);
            c.restore();
        }
    }
    function loop(now){
 if(!window.hanpanFrame(loop,now,'play')){frame=requestAnimationFrame(loop);return}
        let dt=Math.min(.06,(now-last)/1000);last=now;
        if(phase==='running'){
            while(dt>0&&phase==='running'){const tick=Math.min(dt,1/120);step(tick);capture(tick);dt-=tick;}
            draw();
        }else if(phase==='over'&&(!crashDone||sparks.length||shake>.2)){
            step(dt);draw();
        }
        frame=requestAnimationFrame(loop);
    }
    draw();frame=requestAnimationFrame(loop);
}
