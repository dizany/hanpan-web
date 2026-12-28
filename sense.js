const sense=(()=>{
    const titles=['색깔 구분','음 구분','절대음감 도전','멜로디 기억'];
    const instructions=['색이 다른 한 칸을 찾아요.','두 소리 중 더 높은 음을 골라요.','피아노 소리를 듣고 건반을 눌러요.','들은 순서대로 건반을 눌러요.'];
    const menuIcons=[
        '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2" opacity=".7"/><rect x="3" y="13" width="8" height="8" rx="2" opacity=".7"/><rect x="13" y="13" width="8" height="8" rx="2" fill="#ffc671"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 12v0M8 8v8M12 4v16M16 9v6M20 12v0" stroke="#81efd0"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14M15 5v14"/><rect x="7.5" y="5" width="3" height="8" fill="#ffc671" stroke="none"/><rect x="13.5" y="5" width="3" height="8" fill="#ffc671" stroke="none"/></svg>',
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="#ffc671" stroke="none"/><circle cx="17.5" cy="16" r="2.5" fill="#81efd0" stroke="none"/></svg>'
    ];
    let mode,level,lives,answer,tones,audio,bus,reverb,reverbWet,analyser,eqRaf=0,nodes=[],timers=[],generation=0;
    let locked,answered,returnScroll=0,timbre='pure',activeToneBtn=-1;
    function card(){
        return collectionCard('senseLaunch','감각 도전','미세한 색과 음 높이의 차이를 찾아요.','sense.menu()',
            '<circle cx="30" cy="25" r="18" fill="#f19765"/><circle cx="22" cy="49" r="18" fill="#4ba99e"/><circle cx="46" cy="50" r="18" fill="#8675bc"/><path d="M64 48V10L77 16" stroke-width="6"/><ellipse cx="56" cy="49" rx="9" ry="6" fill="#ffdc97"/>');
    }
    const best=i=>{try{return Number(localStorage.getItem('sense-'+i))||0}catch{return 0}};
    function ensureAudio(){
        if(!audio){
            audio=new (window.AudioContext||window.webkitAudioContext)();
            bus=audio.createDynamicsCompressor();
            bus.threshold.value=-16;bus.knee.value=12;bus.ratio.value=4;
            analyser=audio.createAnalyser();analyser.fftSize=64;
            // Short synthetic hall reverb impulse for warm piano/bell sustain
            const len=Math.floor(audio.sampleRate*0.65);
            const imp=audio.createBuffer(2,len,audio.sampleRate);
            for(let ch=0;ch<2;ch++){
                const d=imp.getChannelData(ch);
                for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.8);
            }
            reverb=audio.createConvolver();reverb.buffer=imp;
            reverbWet=audio.createGain();reverbWet.gain.value=.24;
            bus.connect(analyser);analyser.connect(audio.destination);
            bus.connect(reverb);reverb.connect(reverbWet);reverbWet.connect(audio.destination);
        }
        return audio;
    }
    function stopEq(){cancelAnimationFrame(eqRaf);eqRaf=0;activeToneBtn=-1;}
    function stop(){
        generation++;
        stopEq();
        timers.forEach(clearTimeout);timers=[];
        for(const osc of nodes)try{osc.stop()}catch{}
        nodes=[];
    }
    window.addEventListener('hanpanPause',stop);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    function later(fn,ms){timers.push(setTimeout(fn,ms))}
    function page(content){
        view.innerHTML='<div id="eye"><article>'+content+'</article></div>';
    }
    let difficulty=0;const rank=()=>Math.max(1,level+difficulty);
    function menu(){
        window.scrollTo(0,0);
        if(screen==='home')returnScroll=window.scrollY;
        stop();screen='senseMenu';
        page('<nav>'+button('목록','sense.leave()')+'한판　/　감각 도전</nav><h2>감각 도전</h2><p>맞힐수록 난이도가 올라가요.<br>세 번 틀리면 도전이 끝나요.</p><label>난이도 <select id="senseMode" style="font-size:18px;padding:8px"><option value="-3">편안하게</option><option value="0">기본</option><option value="4">도전</option></select></label>'+
            titles.map((name,i)=>`<button class="senseChoice" onclick="sense.start(${i})"><span class="s-ico">${menuIcons[i]}</span><span class="s-txt"><b>최고 ${best(i)}단계</b>${name}<small>${instructions[i]}</small></span></button>`).join('')+
            '<p>소리 게임은 미디어 볼륨을 작게 맞추고 시작해요.<br>원하는 만큼 다시 들을 수 있어요.</p>'+hub.analysis(titles));
        get('senseMode').value=difficulty;get('senseMode').onchange=e=>difficulty=+e.target.value;
    }
    function leave(){home()}
    function start(i){mode=i;level=1;lives=3;screen='sensePlay';round();}
    const get=id=>view.querySelector('#'+id);
    let practicing=false;
    function chime(ok){
        if(!hub.sound?.())return;
        try{
            const a=ensureAudio();a.resume().catch(()=>{});
            const t=a.currentTime,freqs=ok?[523,659,784]:[240,190];
            freqs.forEach((hz,i)=>{
                const o=a.createOscillator(),g=a.createGain();
                o.type=ok?'triangle':'sawtooth';o.frequency.value=hz;
                g.gain.setValueAtTime(.0001,t+i*.06);
                g.gain.linearRampToValueAtTime(ok?.06:.045,t+i*.06+.01);
                g.gain.exponentialRampToValueAtTime(.0001,t+i*.06+(ok?.2:.16));
                o.connect(g).connect(bus);o.start(t+i*.06);o.stop(t+i*.06+.22);
            });
        }catch{}
    }
    function round(){
        practicing=false;
        stop();locked=false;answered=false;
        const timbreHTML=mode===1?'<div class="timbre-row" role="group" aria-label="음색 선택">'+[['pure','순음'],['piano','피아노'],['bell','벨']].map(([id,lbl])=>`<button data-t="${id}" class="${timbre===id?'on':''}">${lbl}</button>`).join('')+'</div>':'';
        page(`<nav>${button('목록','sense.menu()')}${titles[mode]} · 최고 ${best(mode)}단계</nav>
            <div class="senseStats"><strong>${level}단계</strong><em>${'♥'.repeat(lives)}${'♡'.repeat(3-lives)}</em></div>
            <h2>${mode===3?'멜로디를 따라 쳐요':mode===2?'어떤 음일까?':mode?'어느 음이 더 높을까?':'어느 칸이 다를까?'}</h2>
            <p>${instructions[mode]}</p>${timbreHTML}<div id="choices"></div>
            <div id="feedback" class="senseFeedback" aria-live="polite"></div><div id="controls"></div>`);
        if(mode===1)view.querySelectorAll('.timbre-row button').forEach(b=>b.onclick=()=>{
            timbre=b.dataset.t;
            view.querySelectorAll('.timbre-row button').forEach(x=>x.classList.toggle('on',x===b));
            if(!locked&&!answered)listen();
        });
        if(mode===0)colors();else if(mode>=2)piano();else pitch();
    }
    function colors(){
        const size=Math.min(8,3+Math.floor((rank()-1)/4));
        const grid=get('choices');
        grid.className='swatches';
        grid.style.gridTemplateColumns='repeat('+size+',1fr)';
        answer=Math.floor(Math.random()*size*size);
        const hue=Math.floor(Math.random()*360);
        const diff=Math.max(2,Math.round(19*Math.pow(.89,rank()-1)));
        const lDiff=Math.max(.022,Math.round(16*Math.pow(.89,rank()-1))/100);
        const sign=Math.random()<.5?1:-1;
        for(let i=0;i<size*size;i++){
            const cell=document.createElement('button');
            const isAns=i===answer;
            // Perceptually uniform oklch with hsl fallback for older WebViews
            cell.style.setProperty('--tile-fallback','hsl('+hue+',62%,'+(52+(isAns?sign*diff:0))+'%)');
            cell.style.setProperty('--tile','oklch('+(0.64+(isAns?sign*lDiff:0)).toFixed(3)+' 0.14 '+hue+')');
            cell.setAttribute('aria-label',(Math.floor(i/size)+1)+'행 '+(i%size+1)+'열');
            cell.onpointerdown=e=>{
                if(e.isPrimary&&e.button===0&&e.pointerType!=='mouse')cell.setPointerCapture(e.pointerId);
            };
            cell.onpointerup=e=>{
                if(e.isPrimary&&cell.hasPointerCapture(e.pointerId))choose(i);
            };
            cell.onclick=()=>choose(i);grid.append(cell);
        }
    }
    const names=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
    function floatNote(keyEl,sym='♪'){
        const wrap=keyEl?.closest('.piano-wrap');if(!wrap)return;
        const kr=keyEl.getBoundingClientRect(),wr=wrap.getBoundingClientRect();
        const el=document.createElement('span');el.className='note-float';el.textContent=sym;
        el.style.left=(kr.left-wr.left+kr.width/2)+'px';
        el.style.top=(kr.top-wr.top+12)+'px';
        wrap.appendChild(el);setTimeout(()=>el.remove(),850);
    }
    function piano(){
        const box=get('choices'),all=mode===2&&rank()>=6;
        box.className='piano';
        const wrap=document.createElement('div');wrap.className='piano-wrap';
        box.parentNode.insertBefore(wrap,box);wrap.appendChild(box);
        const pool=[];
        let whites=0;
        names.forEach((name,i)=>{
            const sharp=name.endsWith('♯'),key=document.createElement('button');
            key.textContent=name;
            if(sharp){
                key.className='sharp';
                key.style.left=(100*whites/7)+'%';
            }else whites++;
            key.hidden=sharp&&!all;
            if(!key.hidden)pool.push(i);
            key.onclick=()=>mode===3?playKey(i):choose(i);
            box.append(key);
        });
        if(mode===3)return melody(pool);
        answer=pool[Math.floor(Math.random()*pool.length)];
        const octave=rank()<11?4:3+Math.floor(Math.random()*3);
        tones=[440*2**((answer-9)/12+octave-4)];
        view.querySelector('#eye h2 + p').textContent=all?
            (rank()<11?'검은건반까지 포함해요':'세 옥타브에서 나와요 · 음 이름만 맞히세요'):'흰건반 7개 중 골라요 · 6단계부터 검은건반 추가';
        replayControl();
    }
    let sequence,position;
    const frequency=i=>440*2**((i-9)/12);
    function melody(pool){
        sequence=[];
        for(let j=0;j<3+Math.floor((rank()-1)/2);j++){
            const options=pool.filter(i=>i!==sequence[j-1]);
            sequence.push(options[Math.floor(Math.random()*options.length)]);
        }
        view.querySelector('#eye h2 + p').textContent=sequence.length+'음 · 박자와 상관없이 순서대로 눌러요';
        replayControl();
    }
    function demonstrate(start,buttons){
        position=0;
        const beat=Math.max(340,650-25*(rank()-1));
        sequence.forEach((note,j)=>{
            const delay=j*beat;
            strike(frequency(note),start+delay/1000);
            later(()=>{buttons[note].classList.add('lit');floatNote(buttons[note],j%2?'♫':'♪');},80+delay);
            later(()=>buttons[note].classList.remove('lit'),80+delay+beat*.72);
        });
        return 80+beat*sequence.length;
    }
    function playKey(i){
        if(locked||answered)return;
        const a=ensureAudio();
        strike(frequency(i),a.currentTime);
        const key=get('choices').children[i];
        floatNote(key,'♪');
        answer=sequence[position];
        if(i===answer&&++position<sequence.length){
            key.classList.add('lit');hub.buzz?.(7);
            later(()=>key.classList.remove('lit'),160);
            get('feedback').textContent=position+' / '+sequence.length+'음 · 계속 연주해요';
            return;
        }
        const wasPracticing=practicing;
        choose(i);
        if(!wasPracticing){
            get('feedback').textContent=i===answer?'정답! '+level+'단계 통과':
                (lives?'':'도전 종료 · ')+(position+1)+'번째는 '+names[answer]+'예요';
        }
        const result=document.createElement('p');
        result.textContent=sequence.map(n=>names[n]).join(' · ');
        get('feedback').append(result);
    }
    function strike(hz,t,kind='piano'){
        const a=ensureAudio();
        if(kind==='bell'){
            [[1,.16,1.6],[2.756,.06,.85],[5.404,.025,.42]].forEach(([mul,amp,dur])=>{
                const osc=a.createOscillator(),v=a.createGain();
                osc.type='sine';osc.frequency.value=hz*mul;
                v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(amp,t+.004);
                v.gain.exponentialRampToValueAtTime(.00005,t+dur);
                osc.connect(v).connect(bus);
                osc.onended=()=>{const idx=nodes.indexOf(osc);if(idx>=0)nodes.splice(idx,1)};
                osc.start(t);osc.stop(t+dur+.02);nodes.push(osc);
            });
            return;
        }
        // Filtered hammer noise transient for percussive piano attack
        const nLen=Math.floor(a.sampleRate*.022);
        const nBuf=a.createBuffer(1,nLen,a.sampleRate),nd=nBuf.getChannelData(0);
        for(let i=0;i<nLen;i++)nd[i]=(Math.random()*2-1)*(1-i/nLen);
        const nSrc=a.createBufferSource();nSrc.buffer=nBuf;
        const flt=a.createBiquadFilter();flt.type='bandpass';flt.frequency.value=Math.min(4800,hz*3.2);flt.Q.value=1.5;
        const nGain=a.createGain();nGain.gain.setValueAtTime(.11,t);nGain.gain.exponentialRampToValueAtTime(.0001,t+.024);
        nSrc.connect(flt).connect(nGain).connect(bus);nSrc.start(t);nodes.push(nSrc);
        // Slightly inharmonic piano partials decaying faster at higher harmonics
        [.14,.065,.036,.022,.011,.006].forEach((amp,i)=>{
            const osc=a.createOscillator(),v=a.createGain(),n=i+1;
            osc.frequency.value=hz*n*Math.sqrt(1+.00014*(n*n-1));
            v.gain.setValueAtTime(.0001,t);
            v.gain.linearRampToValueAtTime(amp,t+.005);
            v.gain.exponentialRampToValueAtTime(.00005,t+1.45/(1+i*.38));
            osc.connect(v).connect(bus);
            osc.onended=()=>{const idx=nodes.indexOf(osc);if(idx>=0)nodes.splice(idx,1)};
            osc.start(t);osc.stop(t+1.48);nodes.push(osc);
        });
    }
    const baseBars=[5,11,6,16,10,17,6,11,5];
    function eqSvg(){
        return `<svg viewBox="0 0 100 40" stroke="currentColor" stroke-width="5" stroke-linecap="round">${baseBars.map((h,i)=>`<path data-h="${h}" d="M${10+i*10} ${20-h}v${h*2}"/>`).join('')}</svg>`;
    }
    function startEqLoop(){
        cancelAnimationFrame(eqRaf);
        const data=analyser?new Uint8Array(analyser.frequencyBinCount):null;
        const tick=()=>{
            if(activeToneBtn<0||!analyser){eqRaf=0;return;}
 if(!window.hanpanFrame(tick,performance.now(),'preview')){eqRaf=requestAnimationFrame(tick);return}
            const btns=get('choices')?.children;
            const btn=btns?.[activeToneBtn];
            if(!btn){eqRaf=0;return;}
            analyser.getByteFrequencyData(data);
            const avg=data.reduce((s,v)=>s+v,0)/(data.length*255);
            btn.querySelectorAll('svg path').forEach((p,i)=>{
                const h0=Number(p.dataset.h)||10;
                const bin=data[Math.min(data.length-1,1+i*2)]/255;
                const scale=.35+Math.min(1.15,(bin*.9+avg*.8)*1.7+Math.sin(performance.now()*.018+i)*.15);
                p.style.transform='scaleY('+scale.toFixed(2)+')';
            });
            eqRaf=requestAnimationFrame(tick);
        };
        eqRaf=requestAnimationFrame(tick);
    }
    function resetEqBars(){
        view.querySelectorAll('#choices svg path').forEach(p=>{p.style.transform='';});
    }
    function pitch(){
        answer=Math.floor(Math.random()*2);
        const low=260+Math.floor(Math.random()*181);
        const cents=Math.max(8,Math.round(700*Math.pow(.82,rank()-1)));
        tones=[low,low];tones[answer]=low*Math.pow(2,cents/1200);
        const box=get('choices');box.className='tones';
        box.innerHTML=['첫 번째','두 번째'].map(title=>`<button disabled>${eqSvg()}<span class="tone-lbl">${title}</span></button>`).join('');
        Array.from(box.children).forEach((b,i)=>b.onclick=()=>choose(i));
        replayControl();
    }
    function replayControl(){
        get('controls').innerHTML='<button id="replay">다시 듣기</button>';
        get('replay').onclick=listen;listen();
    }
    async function listen(){
        if(locked)return;
        stop();const id=generation;
        locked=true;
        const replay=get('replay'),buttons=get('choices').children;
        replay.disabled=true;
        Array.from(buttons).forEach(b=>b.disabled=true);
        if(mode===3){
            Array.from(buttons).forEach(b=>b.classList.remove('lit'));
            if(!answered)get('feedback').textContent='♪ 건반을 보고 멜로디를 기억해요';
        }else if(!answered)get('feedback').textContent=mode===2?'♪ 피아노 소리를 들어 보세요':'두 음을 들어 보세요';
        try{
            const a=ensureAudio();
            await a.resume();
            if(id!==generation)return;
            const start=a.currentTime+.08;
            let duration=mode===2?620:1410;
            if(mode===3)duration=demonstrate(start,buttons);
            else if(mode===2)strike(tones[0],start,'piano');
            else tones.forEach((hz,i)=>{
                const t=start+i*.8;
                if(timbre==='piano'||timbre==='bell')strike(hz,t,timbre);
                else{
                    const osc=a.createOscillator(),volume=a.createGain();
                    osc.frequency.value=hz;
                    volume.gain.setValueAtTime(0,t);
                    volume.gain.linearRampToValueAtTime(.14,t+.03);
                    volume.gain.setValueAtTime(.14,t+.40);
                    volume.gain.linearRampToValueAtTime(0,t+.49);
                    osc.connect(volume).connect(bus);
                    osc.start(t);osc.stop(t+.5);nodes.push(osc);
                }
                later(()=>{buttons[i].classList.add('playing');activeToneBtn=i;startEqLoop();},80+i*800);
                later(()=>{buttons[i].classList.remove('playing');if(activeToneBtn===i){stopEq();resetEqBars();}},580+i*800);
            });
            later(()=>{
                locked=false;replay.disabled=false;
                stopEq();resetEqBars();
                if(!answered){
                    Array.from(buttons).forEach(b=>b.disabled=false);
                    get('feedback').textContent=mode===3?'내 차례 · 0 / '+sequence.length+'음':mode===2?'들린 음의 건반을 눌러요':'높은 쪽을 눌러요';
                }
            },duration);
        }catch{
            if(id!==generation)return;
            stop();locked=false;replay.disabled=false;
            get('feedback').textContent='소리를 재생하지 못했어요. 다시 듣기를 눌러요.';
        }
    }
    function choose(i){
        if(locked||answered)return;
        answered=true;
        const right=i===answer,buttons=get('choices').children;
        Array.from(buttons).forEach(b=>b.disabled=true);
        buttons[answer].classList.add('right');
        if(mode>=2)floatNote(buttons[i],right?'★':'×');
        if(practicing){
            chime(right);hub.buzz?.(right?10:18);
            get('feedback').textContent=right?'연습 성공!':'정답을 다시 확인해 보세요';
            if(!right)buttons[i].classList.add('wrong');
            return;
        }
        if(!right){buttons[i].classList.add('wrong');lives--}
        chime(right);hub.buzz?.(right?12:[22,30,18]);
        if(mode===1){
            // Preserve the equalizer SVG by updating only .tone-lbl
            tones.forEach((hz,j)=>{
                const lbl=buttons[j].querySelector('.tone-lbl');
                const txt=(j===answer?'✓ ':'')+hz.toFixed(1)+' Hz';
                if(lbl)lbl.textContent=txt;else buttons[j].textContent=txt;
            });
        }else if(mode===0){
            buttons[answer].textContent='✓';
            if(!right)buttons[i].textContent='×';
        }
        hub.sample('ears',mode,Number(right));
        const cleared=right?level:level-1;
        festival.progress(12+mode,cleared);
        if(cleared>best(mode)){
            try{localStorage.setItem('sense-'+mode,cleared)}catch{}
        }
        view.querySelector('.senseStats em').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);
        get('feedback').textContent=!lives?'도전 종료 · '+cleared+'단계 통과':right?'정답! '+level+'단계 통과':'아쉬워요! ✓ 표시가 정답이에요';
        if(mode===2)get('feedback').textContent=(right?'정답! ':!lives?'도전 종료 · 정답은 ':'정답은 ')+names[answer]+' · '+tones[0].toFixed(1)+' Hz';
        const next=document.createElement('button');
        next.className='hot';next.textContent=!lives?'다시 도전':right?'다음 단계':'같은 단계 다시 도전';
        next.onclick=()=>{if(!lives)return start(mode);if(right)level++;round()};
        get('controls').append(next);
        if(!right&&lives){
            const retry=document.createElement('button');retry.textContent='틀린 문제 연습';
            retry.onclick=()=>{
                retry.remove();answered=false;position=0;
                Array.from(buttons).forEach((b,k)=>{
                    b.classList.remove('wrong','right','lit');b.disabled=false;
                    if(mode===0)b.textContent='';
                    if(mode===1){
                        const lbl=b.querySelector('.tone-lbl');
                        const txt=k?'두 번째':'첫 번째';
                        if(lbl)lbl.textContent=txt;else b.textContent=txt;
                    }
                });
                get('feedback').textContent='연습 · 기록과 목숨은 그대로예요';
                practicing=true;
                if(mode)listen();
            };
            get('controls').append(retry);
        }
    }
    return {card,stop,menu,start,leave,playing:()=>!answered};
})();
