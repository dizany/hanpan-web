const eye=(()=>{
    const names=['정확히 반으로','피자 자르기','중심 찾기','각도 맞추기','물 따르기','비율 맞추기','길이 맞추기','시간 감각','구슬 개수','정사각형 만들기'];
    const mint='#81efd0',gold='#ffc671',white='#f9f4de';
    const icons=[
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h18"/><path d="M12 4v16" stroke-dasharray="2.5 2.5" stroke="#ffc671"/><circle cx="3" cy="12" r="2" fill="currentColor"/><circle cx="21" cy="12" r="2" fill="currentColor"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" stroke="#ffc671" stroke-dasharray="2 2"/><path d="M12 12l6.5-5.5" stroke-opacity=".5"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5" stroke="#ffc671"/><circle cx="12" cy="12" r="1" fill="#ffc671" stroke="none"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 18h16M4 18L16 6"/><path d="M10 18a6 6 0 0 0-1.8-4.2" stroke="#ffc671"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 4h12l-1 16H7z"/><path d="M6.7 13h10.6l-.4 6.5H7.1z" fill="#279bd4" fill-opacity=".65" stroke="none"/><path d="M7 13h10" stroke="#7ff0ff"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="9" width="18" height="6" rx="2"/><path d="M3 9h11v6H3z" fill="currentColor" fill-opacity=".45" stroke="none"/><path d="M14 6v12" stroke="#ffc671" stroke-linecap="round"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8h10M4 16h16"/><path d="M4 6v4M14 6v4M4 14v4M20 14v4" stroke="#ffc671"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 13V9l3 2" stroke="#ffc671"/><path d="M9 2h6M12 2v3"/></svg>',
        '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="7" cy="8" r="2.6"/><circle cx="16.5" cy="7.5" r="2.4" opacity=".8"/><circle cx="12" cy="13" r="2.6" fill="#ffc671"/><circle cx="7.5" cy="17.5" r="2.3" opacity=".85"/><circle cx="17" cy="16.5" r="2.6"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M5 19h14" stroke="#ffc671" stroke-width="2.5"/></svg>'
    ];
    const tierClass=n=>'t'+Math.min(4,[99.9,99,97,95].filter(v=>n<v).length);
    const random=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
    const clamp=(n,max)=>Math.min(max,Math.max(0,n));
    const fmt=n=>n.toFixed(2);
    const grade=n=>['전자현미경','인간 자','매의 눈','금손','평범한 인간','대충대충','눈 감고 했냥?'][[99.9,99,97,95,90,80].filter(v=>n<v).length];
    const best=k=>{try{return Number(localStorage.getItem('eye-'+k))||0}catch{return 0}};
    const save=(k,n)=>{try{if(n>best(k))localStorage.setItem('eye-'+k,n)}catch{}};
    const eyeSfx=(()=>{
        let ctx=null;
        const play=(f1,f2,dur,vol=.06,type='sine',delay=0)=>{
            if(!hub.sound?.())return;
            try{
                const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
                ctx??=new AC();if(ctx.state==='suspended')ctx.resume().catch(()=>{});
                const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
                o.type=type;o.frequency.setValueAtTime(f1,t);
                if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(60,f2),t+dur);
                g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);
                g.gain.exponentialRampToValueAtTime(.0001,t+dur);
                o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur+.02);
            }catch{}
        };
        return{
            tick:()=>play(620,760,.04,.025,'triangle'),
            snap:()=>play(480,680,.08,.05,'triangle'),
            score:s=>s>=95?[523,659,784,1047].forEach((f,i)=>play(f,f,.26,.06,'triangle',i*.06)):play(s>=85?523:330,s>=85?659:270,.2,.05,'sine')
        };
    })();
    function burstConfetti(host,n=24){
        if(!host)return;
        const box=document.createElement('div');box.className='eye-confetti';
        const cols=['#81efd0','#ffc671','#ff8e72','#8ad0ff','#fff4ba'];
        for(let i=0;i<n;i++){
            const el=document.createElement('i'),ang=Math.PI*2*i/n+(Math.random()-.5)*.3,d=58+Math.random()*92;
            el.style.cssText='background:'+cols[i%cols.length]+';--dx:'+Math.cos(ang)*d+'px;--dy:'+(Math.sin(ang)*d-28)+'px;--rot:'+(Math.random()*480-240)+'deg';
            box.appendChild(el);
        }
        host.appendChild(box);setTimeout(()=>box.remove(),1000);
    }
    let interrupted;
    document.addEventListener('freeze',()=>interrupted?.());
    window.addEventListener('hanpanPause',()=>interrupted?.());
    window.addEventListener('blur',()=>interrupted?.());
    window.addEventListener('pagehide',()=>interrupted?.());
    document.addEventListener('visibilitychange',()=>{
        if(document.hidden&&screen==='eyePlay'&&interrupted)interrupted()
    });
    let players,single,deck,round,player,sums,q,frame,timer,animRaf=0;
    const stop=()=>{interrupted=null;cancelAnimationFrame(frame);cancelAnimationFrame(animRaf);animRaf=0;clearTimeout(timer)};
    function card(){
        return collectionCard('eyeLaunch','눈대중 테스트','10가지 감각 테스트와 2~4인 대결','eye.menu()',
            '<path d="M3 40 Q40 -9 77 40 Q40 89 3 40Z" fill="#f6e6bd"/><circle cx="40" cy="40" r="19" fill="#337d74"/><circle cx="40" cy="40" r="10" fill="#12262b" stroke="none"/><circle cx="34" cy="33" r="4" fill="white" stroke="none"/>');
    }
    function page(title,body){
        stop();window.scrollTo(0,0);screen=title?'eyePlay':'eyeMenu';
        view.innerHTML='<div id="eye"><article><nav><button id="leave">'+(title?'종목':'목록')+'</button>'+(title||'한판　/　감각 실험실')+'<span>◎</span></nav>'+body+'</article></div>';
        document.querySelector('#leave').onclick=title?menu:home;
    }
    function menu(){
        const all=best('all');
        page('',`<h2>눈대중 테스트</h2><p>10가지 감각을 시험해 봐요 · 최고 평균 ${fmt(all)}%</p>${all>0?`<span class="eye-top-badge eye-tier ${tierClass(all)}">✦ ${grade(all)}</span>`:''}
        <button class="hot" id="mix">랜덤 10문제 시작</button>
        <h2>눈대중 대결</h2><p>한 기기로 돌아가며 같은 10문제를 풀어요.</p>
        <div class="options">${[2,3,4].map(n=>'<button data-n="'+n+'">'+n+'인</button>').join('')}</div>
        <h2>종목별 무한 도전</h2><p>종목을 고르면 바로 시작해요.</p>
        <div class="grid">${names.map((n,i)=>{const b=best(i);return `<button class="eye-card" data-k="${i}"><div class="eye-head"><span class="eye-ico">${icons[i]}</span>${b>0?`<span class="eye-tier ${tierClass(b)}">${grade(b)}</span>`:'<span class="eye-tier">미도전</span>'}</div><span class="eye-name"><b>${String(i+1).padStart(2,'0')}</b>${n}</span><small>최고 ${fmt(b)}%${hub.d.eyes[i]?" · 평균 "+fmt(hub.d.eyes[i].sum/hub.d.eyes[i].n)+"%":""}</small></button>`}).join('')}</div>`);
        document.querySelector('#mix').onclick=()=>start(1);
        view.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>start(+b.dataset.n));
        view.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>start(1,+b.dataset.k));
    }
    function start(n,k=-1){
        players=n;single=k;round=0;sums=Array(n).fill(0);
        deck=names.map((_,i)=>i);
        for(let i=9;i>0;i--){const j=random(0,i);[deck[i],deck[j]]=[deck[j],deck[i]]}
        next();
    }
    function next(){
        player=0;
        const k=single<0?deck[round]:single;
        const goal=[50,50,0,random(20,160),random(12,44)*10,random(15,85),random(80,194),random(3,7),random(8,24),random(85,165)][k];
        const slots=Array.from({length:30},(_,i)=>i),dots=[];
        while(dots.length<goal&&k===8){
            const a=slots.splice(random(0,slots.length-1),1)[0];
            dots.push([34+a%6*46+random(-8,8),34+Math.floor(a/6)*46+random(-8,8)]);
        }
        q={k,goal,dots,triangle:Math.random()<.5,answers:[],cx:random(119,181),cy:random(105,155),left:random(18,55),len:random(185,225),r:random(66,88),tilt:Math.random()*Math.PI};
        turn();
    }
    const progress=()=>single<0?(round+1)+' / 10':(round+1)+'번째 도전';
    function turn(){
        if(players===1)return play();
        page(progress(),`<h2>${player+1}번 차례</h2><p>${names[q.k]} · 휴대폰을 넘겨주세요.</p><button id="readyEye" class="hot">준비 완료</button>`);
        document.querySelector('#readyEye').onclick=play;
    }
    function play(){
        const {k,goal:g,cx,cy,left,len,r,tilt,dots}=q;
        const hint=['선의 한가운데를 찍어 봐요','좌우 넓이가 같도록 자를 위치를 골라요',q.triangle?'삼각형의 무게중심을 찍어 봐요':'원의 중심을 찍어 봐요',g+'°가 되도록 선을 돌려요','500mL 컵에 '+g+'mL만 채워요','왼쪽부터 '+g+'% 지점을 찍어요','아래 선을 위와 같은 길이로 만들어요',g+'초가 지났다고 느끼면 멈춰요','1초 동안 보이는 구슬 수를 기억해요','아래쪽 변을 움직여 정사각형을 만들어요'][k];
        const dpr=window.hanpanDpr(3,window.devicePixelRatio||1);
        page(progress()+(players>1?' · '+(player+1)+'번':''),`<h2>${names[k]}</h2><p>${hint}</p><canvas width="${Math.round(300*dpr)}" height="${Math.round(260*dpr)}"></canvas><div id="actions"></div>`);
        const canvas=view.querySelector('canvas'),c=canvas.getContext('2d'),actions=document.querySelector('#actions');
        let answer=null,show=false,startTime=0,done=false,pizzaGap=0,marbleReveal=0,marbleStart=0,pouring=false,lastTick=0;
        const bubbles=Array.from({length:12},(_,i)=>({x:102+(i*19)%96,y:Math.random()*180,s:1.4+(i%3)*.8,sp:28+(i%4)*12}));
        function resetBase(){c.setTransform(dpr,0,0,dpr,0,0);}
        function dot(x,y,size,color){c.beginPath();c.arc(x,y,size,0,Math.PI*2);c.fillStyle=color;c.fill();}
        function line(x,y,u,v,color,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke();}
        function text(s,y,size=18,color=white){c.font='bold '+size+'px system-ui';c.textAlign='center';c.fillStyle=color;c.fillText(s,150,y);}
        function gridBackdrop(){
            const bg=c.createRadialGradient(150,120,20,150,130,190);
            bg.addColorStop(0,'#12313d');bg.addColorStop(1,'#091a22');
            c.fillStyle=bg;c.fillRect(0,0,300,260);
            c.strokeStyle='#81efd012';c.lineWidth=.7;
            c.beginPath();
            for(let x=0;x<=300;x+=20){c.moveTo(x,0);c.lineTo(x,260);}
            for(let y=0;y<=260;y+=20){c.moveTo(0,y);c.lineTo(300,y);}
            c.stroke();
        }
        function drawPizzaHalf(offsetX,clipLeft){
            c.save();
            c.beginPath();
            if(answer!==null){
                if(clipLeft)c.rect(0,0,answer,260);else c.rect(answer,0,300-answer,260);
                c.clip();
            }
            c.translate(offsetX,0);
            // Outer shadow & baked crust gradient
            dot(cx,cy+3,r+1,'#00000055');
            const crust=c.createRadialGradient(cx-r*.25,cy-r*.25,r*.6,cx,cy,r);
            crust.addColorStop(0,'#e89443');crust.addColorStop(.82,'#c76c2e');crust.addColorStop(1,'#8c4119');
            dot(cx,cy,r,crust);
            dot(cx,cy,r-6,'#ffba52');
            const cheese=c.createRadialGradient(cx-r*.2,cy-r*.2,8,cx,cy,r-10);
            cheese.addColorStop(0,'#fff0a6');cheese.addColorStop(.7,'#ffd96b');cheese.addColorStop(1,'#e9a83c');
            dot(cx,cy,r-10,cheese);
            for(let i=0;i<11;i++){
                const d=i<7?r*.66:r*.31,t=tilt+i*2*Math.PI/(i<7?7:4);
                const x=cx+Math.cos(t)*d,y=cy+Math.sin(t)*d;
                dot(x,y+1.5,10.5,'#5e1b1055');
                const pep=c.createRadialGradient(x-3,y-3,1,x,y,10);
                pep.addColorStop(0,'#e46246');pep.addColorStop(1,'#9f2e22');
                dot(x,y,10,pep);dot(x-2.5,y-3,2,'#ffb88c');dot(x+4,y+2,1.6,'#ffbe91');
                if(i%3===0){
                    c.save();c.translate(x+Math.cos(t+1.4)*14,y+Math.sin(t+1.4)*14);c.rotate(t);
                    c.fillStyle='#3d8b46';c.beginPath();c.ellipse(0,0,5.5,3,0,0,Math.PI*2);c.fill();c.restore();
                }
            }
            c.restore();
        }
        function marker(a,color,w){
            if(k===0||k===5){const x=left+len*a/100;line(x,94,x,166,color,w);}
            else if(k===1)line(a,cy-r-9,a,cy+r+9,color,w);
            else if(k===2){dot(a.x,a.y,w+1.5,color);dot(a.x,a.y,1,'#09202b');}
            else if(k===3){
                const rad=a*Math.PI/180;
                line(150,192,150+125*Math.cos(rad),192-125*Math.sin(rad),color,w);
                c.beginPath();c.arc(150,192,28,-rad,0);c.strokeStyle=color+'88';c.lineWidth=1.8;c.stroke();
            }
            else if(k===4)line(93,223-a*.38,207,223-a*.38,color,w);
            else if(k===6)line(24+a,145,24+a,195,color,w);
            else if(k===9)line(left,26+a,left+g,26+a,color,w);
        }
        function renderScene(result=false){
            gridBackdrop();
            if(k===0||k===5){
                line(left,132,left+len,132,'#00000055',7);
                line(left,130,left+len,130,white,5);
                for(const x of [left,left+len]){dot(x,130,8,white);dot(x,130,2.5,'#0b202a');}
            }else if(k===1){
                const gap=result?pizzaGap:0;
                if(gap>0.2){drawPizzaHalf(-gap,true);drawPizzaHalf(gap,false);}
                else drawPizzaHalf(0,true),drawPizzaHalf(0,false);
            }else if(k===2){
                if(q.triangle){
                    c.save();c.beginPath();
                    for(let i=0;i<3;i++){const a=tilt+i*2*Math.PI/3;c.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));}
                    c.closePath();c.fillStyle='#00000044';c.translate(0,4);c.fill();c.restore();
                    c.beginPath();
                    for(let i=0;i<3;i++){const a=tilt+i*2*Math.PI/3;c.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));}
                    c.closePath();
                    const tg=c.createLinearGradient(cx-r,cy-r,cx+r,cy+r);
                    tg.addColorStop(0,'#59a9b9');tg.addColorStop(1,'#295e70');
                    c.fillStyle=tg;c.fill();c.strokeStyle='#9be6f0aa';c.lineWidth=2;c.stroke();
                }else{
                    dot(cx,cy+3,r,'#00000044');
                    const cg=c.createRadialGradient(cx-r*.25,cy-r*.25,4,cx,cy,r);
                    cg.addColorStop(0,'#69bfd0');cg.addColorStop(1,'#28596b');
                    dot(cx,cy,r,cg);c.strokeStyle='#a4edf4aa';c.lineWidth=2;c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.stroke();
                }
            }else if(k===3){
                c.strokeStyle='#81efd033';c.lineWidth=1.2;c.beginPath();c.arc(150,192,125,-Math.PI,0);c.stroke();
                line(150,192,275,192,white,4);dot(150,192,6,white);
            }else if(k===4){
                const ml=answer||0,topY=223-ml*.38,now=performance.now()*.006;
                c.fillStyle='#0c2432';c.fillRect(93,33,114,190);
                if(pouring){
                    const sg=c.createLinearGradient(144,0,156,0);
                    sg.addColorStop(0,'#66dcffaa');sg.addColorStop(.5,'#e0fbff');sg.addColorStop(1,'#38b2e6aa');
                    c.fillStyle=sg;c.fillRect(146,0,8,Math.max(12,topY));
                }
                if(ml>0.5){
                    c.save();c.beginPath();c.rect(93,33,114,190);c.clip();
                    c.beginPath();c.moveTo(93,223);
                    for(let x=93;x<=207;x+=6)c.lineTo(x,topY+Math.sin(now+x*.09)*(pouring?2.8:1.1));
                    c.lineTo(207,223);c.closePath();
                    const wg=c.createLinearGradient(0,topY,0,223);
                    wg.addColorStop(0,'#5ae0ff');wg.addColorStop(.35,'#2595d6');wg.addColorStop(1,'#0e4f86');
                    c.fillStyle=wg;c.fill();
                    c.fillStyle='#d8faff88';
                    for(const b of bubbles){
                        const by=223-((b.y+now*b.sp)%Math.max(8,223-topY));
                        if(by>topY+3){c.beginPath();c.arc(b.x,by,b.s,0,Math.PI*2);c.fill();}
                    }
                    c.restore();
                }
                c.font='bold 9px system-ui';c.textAlign='left';c.fillStyle='#c8ecee99';
                for(let m=100;m<=400;m+=100){
                    const ty=223-m*.38;
                    line(93,ty,m===500?115:108,ty,'#b8eaf0aa',1.5);
                    if(m%200===0)c.fillText(m+'',112,ty+3);
                }
                c.lineWidth=4;c.strokeStyle='#dcf8f8dd';c.strokeRect(91,31,118,194);
                c.fillStyle='#ffffff22';c.fillRect(98,38,7,180);
            }else if(k===6){
                line(62,88,62+g,88,'#00000044',8);
                line(62,86,62+g,86,white,6);dot(62,86,4,white);dot(62+g,86,4,white);
                line(24,170,24+(answer||0),170,gold,6);dot(24,170,5.5,gold);
            }else if(k===7){
                c.strokeStyle='#5a9ba644';c.lineWidth=6;c.beginPath();c.arc(150,140,74,0,Math.PI*2);c.stroke();
                for(let i=0;i<12;i++){
                    const a=i*Math.PI/6-Math.PI/2;
                    line(150+Math.cos(a)*64,140+Math.sin(a)*64,150+Math.cos(a)*73,140+Math.sin(a)*73,'#9ee4e877',i%3?1.2:2.4);
                }
                if(result){
                    const ang=(answer/Math.max(1,g))*Math.PI*2-Math.PI/2;
                    line(150,140,150+Math.cos(ang)*58,140+Math.sin(ang)*58,gold,3.5);
                    dot(150,140,5,gold);
                    text(fmt(answer)+'초',46,32,gold);
                }else{
                    dot(150,140,5,mint);
                    text(startTime?'시간이 흐르고 있어요':g+'초',146,24,startTime?gold:white);
                }
            }else if(k===8){
                if(show){
                    dots.forEach(([x,y])=>{
                        dot(x,y+2,12,'#00000044');
                        const mg=c.createRadialGradient(x-4,y-4,1,x,y,12);
                        mg.addColorStop(0,'#ffffff');mg.addColorStop(.38,mint);mg.addColorStop(1,'#186f68');
                        dot(x,y,12,mg);
                    });
                    const rem=Math.max(0,1-(performance.now()-marbleStart)/1000);
                    c.strokeStyle=gold;c.lineWidth=4;c.beginPath();c.arc(272,28,15,-Math.PI/2,-Math.PI/2+Math.PI*2*rem);c.stroke();
                }else if(result){
                    dots.forEach(([x,y],idx)=>{
                        if(idx<marbleReveal){
                            const mg=c.createRadialGradient(x-4,y-4,1,x,y,12);
                            mg.addColorStop(0,'#ffffff');mg.addColorStop(.4,mint);mg.addColorStop(1,'#186f68');
                            dot(x,y,12,mg);c.font='bold 9px system-ui';c.textAlign='center';c.fillStyle='#062727';c.fillText(idx+1,x,y+3);
                        }else dot(x,y,11,'#1f4852');
                    });
                }else text(answer===null?'기억할 준비가 됐나요?':'몇 개였나요?',136);
            }else{
                c.fillStyle='#19404b55';c.fillRect(left,26,g,answer??46);
                c.lineWidth=3;c.strokeStyle=white;c.strokeRect(left,26,g,answer??46);
            }
            if(answer!==null)marker(answer,gold,k===1?3.0:3.6);
            if(result)marker(k===1?cx:k===2?{x:cx,y:cy}:g,mint,2.2);
        }
        function draw(result=false){resetBase();renderScene(result);}
        function submit(){
            if(done||answer===null)return;
            done=true;stop();pouring=false;
            let value=answer,unit=['%','%','px','°','mL','%','px','초','개','px'][k];
            if(k===1){
                const d=(answer-cx)/r;
                value=100*(.5+(Math.asin(d)+d*Math.sqrt(Math.max(0,1-d*d)))/Math.PI);
            }
            if(k===2)value=Math.hypot(answer.x-cx,answer.y-cy);
            const delta=value-g;
            const scale=k===2?r:k===3?180:k===4?500:g;
            const score=+fmt(Math.max(0,100-100*Math.abs(delta)/scale));
            const result={answer,value,delta,unit,score};
            q.answers.push(result);sums[player]+=score;
            if(players===1){save(k,score);hub.sample('eyes',k,score)}
            if(++player<players)return turn();
            canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onclick=null;
            function reveal(index){
                cancelAnimationFrame(animRaf);animRaf=0;
                const a=q.answers[index];
                show=false;answer=a.answer;pizzaGap=0;marbleReveal=k===8?0:dots.length;
                const avg=sums[0]/(round+1);
                actions.innerHTML=(players>1?'<div class="options">'+q.answers.map((v,i)=>`<button data-i="${i}">${i===index?'● ':''}${i+1}번<br>${fmt(v.score)}%</button>`).join('')+'</div>':'')+
                `<div class="result"><strong id="eyeRollScore">0.00%</strong><span class="tier-stamp eye-tier ${tierClass(a.score)}">${grade(a.score)}</span><br>
                <b>${k===2?'중심':'정답'} ${fmt(g)}${a.unit}</b>　<em>${players>1?(index+1)+'번':'내 선택'} ${fmt(a.value)}${a.unit}</em>
                <br>오차 ${fmt(Math.abs(a.delta))}${a.unit==='%'?'%p':a.unit}
                ${single>=0?' · 평균 '+fmt(avg)+'%':''}</div>
                <button class="hot" id="advance">${single<0&&round===9?'최종 결과':'다음 문제'}</button>
                ${single>=0?'<button id="endEye">여기까지 · 결과 보기</button>':''}`;
                actions.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>reveal(+b.dataset.i));
                document.querySelector('#advance').onclick=()=>{round++;if(single<0&&round===10)finish();else next()};
                if(single>=0)document.querySelector('#endEye').onclick=()=>{round++;finish()};
                eyeSfx.score(a.score);hub.buzz?.(a.score>=95?[14,24,18]:10);
                if(a.score>=95)burstConfetti(actions.querySelector('.result'),26);
                const renderReveal=()=>{
                    resetBase();
                    renderScene(true);
                    if(k!==7&&k!==8){
                        c.fillStyle='#091a22cc';c.beginPath();c.roundRect(8,8,120,20,7);c.fill();
                        c.font='bold 10px system-ui';c.textAlign='left';
                        c.fillStyle=mint;c.fillRect(14,16,10,3);c.fillStyle='#dff8f2';c.fillText('정답',28,21);
                        c.fillStyle=gold;c.fillRect(60,16,10,3);c.fillStyle='#ffe8bd';c.fillText('내 선택',74,21);
                    }
                };
                const t0=performance.now(),scoreEl=actions.querySelector('#eyeRollScore');
                const animLoop=now=>{
 if(!window.hanpanFrame(animLoop,now,'play')){animRaf=requestAnimationFrame(animLoop);return}
                    const u=Math.min(1,(now-t0)/460);
                    if(scoreEl)scoreEl.textContent=fmt(a.score*(1-Math.pow(1-u,3)))+'%';
                    if(k===1)pizzaGap=8*(1-Math.pow(1-u,3));
                    if(k===8)marbleReveal=Math.ceil(dots.length*Math.min(1,(now-t0)/650));
                    renderReveal();
                    if(u<1||(k===8&&marbleReveal<dots.length))animRaf=requestAnimationFrame(animLoop);
                    else animRaf=0;
                };
                animRaf=requestAnimationFrame(animLoop);
            }
            reveal(0);
        }
        draw();
        actions.innerHTML='<button class="hot" id="answerEye">결정</button>';
        const ok=document.querySelector('#answerEye');
        interrupted=()=>{if(!done&&canvas.isConnected&&((k===8&&show)||(k===7&&startTime)))play();};
        if(k===7){
            ok.textContent='시작';
            ok.onclick=()=>{
                if(!startTime){startTime=performance.now();ok.textContent='멈추기';eyeSfx.snap();draw();}
                else{answer=(performance.now()-startTime)/1000;submit();}
            };
        }else if(k===8){
            ok.textContent='구슬 보기';
            ok.onclick=()=>{
                const shownAt=performance.now();marbleStart=shownAt;show=true;ok.disabled=true;eyeSfx.snap();
                const tickRing=()=>{
                    if(!show||done)return;
                    if(window.hanpanFrame(tickRing,performance.now()))draw();
                    if(performance.now()-shownAt<1000)frame=requestAnimationFrame(tickRing);
                };
                tickRing();
                timer=setTimeout(()=>{
                    cancelAnimationFrame(frame);
                    if(document.hidden||performance.now()-shownAt>1350)return play();
                    show=false;answer=0;draw();
                    const input=document.createElement('input');
                    input.type='number';input.inputMode='numeric';input.placeholder='개수';input.min=0;input.max=99;
                    actions.prepend(input);ok.textContent='결정';
                    input.oninput=()=>{ok.disabled=!/^\d{1,2}$/.test(input.value)};
                    ok.onclick=()=>{answer=Number(input.value);submit()};
                },1000);
            };
        }else if(k===4){
            ok.textContent='';
            ok.classList.add('pour');
            ok.setAttribute('aria-label','누르면 차고 빠져요 · 손 떼면 결정');
            ok.oncontextmenu=ok.onselectstart=e=>e.preventDefault();
            ok.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
            const fill=()=>{
                const progress=(performance.now()-startTime)%5000;
                answer=500-Math.abs(progress-2500)/5;
                draw();
            };
            ok.onpointerdown=e=>{
                if(!e.isPrimary)return;e.preventDefault();
                ok.setPointerCapture(e.pointerId);startTime=performance.now();pouring=true;
                function flow(){if(window.hanpanFrame(flow,performance.now()))fill();frame=requestAnimationFrame(flow)}
                flow();
            };
            ok.onpointerup=e=>{if(e.isPrimary&&startTime){pouring=false;fill();submit()}};
            ok.onpointercancel=()=>{stop();pouring=false;startTime=0;answer=null;draw()};
        }else{
            ok.disabled=true;ok.onclick=submit;
            function place(e){
                const box=canvas.getBoundingClientRect();
                const x=clamp((e.clientX-box.left)*300/box.width,300),y=clamp((e.clientY-box.top)*260/box.height,260);
                if(k===0||k===5)answer=clamp((x-left)*100/len,100);
                if(k===1)answer=cx-r+clamp(x-cx+r,2*r);
                if(k===2)answer={x,y};
                if(k===3)answer=Math.atan2(Math.max(0,192-y),x-150)*180/Math.PI;
                if(k===6)answer=clamp(x-24,270);
                if(k===9)answer=clamp(y-26,230);
                const now=performance.now();if(now-lastTick>90){lastTick=now;eyeSfx.tick();}
                ok.disabled=false;draw();
            }
            canvas.onpointerdown=e=>{if(e.isPrimary){canvas.setPointerCapture(e.pointerId);place(e);}};
            canvas.onpointermove=e=>{if(e.isPrimary&&canvas.hasPointerCapture(e.pointerId))place(e);};
        }
    }
    function finish(){
        const ranks=sums.map((sum,i)=>({name:players===1?'평균':(i+1)+'번',avg:+fmt(sum/round)})).sort((a,b)=>b.avg-a.avg);
        if(single<0&&players===1)save('all',ranks[0].avg);
        const winners=ranks.filter(v=>v.avg===ranks[0].avg);
        const title=players>1?winners.map(v=>v.name).join(' · ')+(winners.length>1?' 공동 우승':' 우승'):single<0?'종합 결과':names[single];
        page(round+'문제 완료',`<h2>${title}</h2>`+ranks.map(v=>`<div class="result">${v.name}　<strong>${fmt(v.avg)}%</strong><span class="tier-stamp eye-tier ${tierClass(v.avg)}">${grade(v.avg)}</span></div>`).join('')+
            '<button class="hot" id="againEye">다시 도전</button><button onclick="eye.menu()">종목 선택</button>');
        if(ranks[0].avg>=95)burstConfetti(view.querySelector('.result'),30);
        document.querySelector('#againEye').onclick=()=>start(players,single);
    }
    return {menu,stop,card};
})();
