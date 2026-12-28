'use strict';
function aiOdds(){
    if(g.duo||g.end)return '';
    const b=g.board, ai=-g.human;
    function strength(s){
        if(g.kind==='f')return b.reduce((sum,p)=>sum+(p.s===s?.86+.34*Math.min(1,Math.min(p.x,arena-p.x,p.y,arenaHeight-p.y)/130):0),0);
        if(g.kind==='j')return (b.reduce((sum,v,i)=>sum+(v*s>0?values[Math.abs(v)]+(Math.abs(v)===7?2*(s===1?9-Math.floor(i/9):Math.floor(i/9)):0):0),0)-(check(b,s)?32:0))/115;
        let total=0, wins=0;
        b.forEach((v,i)=>{
            if(!v&&b.some((w,j)=>w===s&&Math.abs(i%15-j%15)<=1&&Math.abs(Math.floor(i/15)-Math.floor(j/15))<=1)){
                if(stone(b,i,s,g.rule).win)wins++;
            }
            if(v!==s)return;
            for(const l of lines(b,i,s)){
                if(l[4]==='X')continue;
                const n=l.slice(5).match(/^X+/)[0].length;
                const open=Number(l[4]==='.')+Number(l[5+n]==='.');
                total+=([0,.006,.095,.59,1.25][n]||0)*open;
            }
        });
        return total+(wins?(g.side===s?6:wins>1?3.5:1):0);
    }
    const diff=strength(ai)-strength(-ai)+(g.history.length?(g.side===ai?.12:-.12):0);
    return '<b style="color:#f5d292;white-space:nowrap"> · AI 예상 승률 '+Math.max(1,Math.min(99,Math.round(100/(1+Math.exp(-diff)))))+'%</b>';
}
const crewColors=['#ff6757','#68baff','#ffd15d','#5ee0a0'];
const capSprites={sleep:'captain-sleep.webp',tense:'captain-tense.webp',pop:'captain-pop.webp'};
let voyage,seaFrame=0,seaAudio=null,seaNoise=null,seaCleanup=null;
const captainArt=new Image();captainArt.src='captain.webp';
const capImgs={};Object.entries(capSprites).forEach(([k,src])=>{const im=new Image();im.src=src;capImgs[k]=im;});
function stopSea(){
    cancelAnimationFrame(seaFrame);seaFrame=0;
    if(seaCleanup){try{seaCleanup();}catch{}seaCleanup=null;}
}
function ensureSeaAudio(){
    if(!hub.sound())return null;
    try{
        if(!seaAudio){
            seaAudio=new (window.AudioContext||window.webkitAudioContext)();
            const n=seaAudio.sampleRate;seaNoise=seaAudio.createBuffer(1,n,seaAudio.sampleRate);
            const ch=seaNoise.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1;
        }
        if(seaAudio.state==='suspended')seaAudio.resume().catch(()=>{});
        return seaAudio;
    }catch{return null;}
}
function seaSound(freq,dur,finish,kind='tone'){
    const ctx=ensureSeaAudio();if(!ctx)return;
    const t=ctx.currentTime;
    if(kind==='ratchet'){
        const o=ctx.createOscillator(),a=ctx.createGain();o.type='square';
        o.frequency.setValueAtTime(920,t);o.frequency.exponentialRampToValueAtTime(320,t+.025);
        a.gain.setValueAtTime(.05,t);a.gain.exponentialRampToValueAtTime(.0001,t+.028);
        o.connect(a).connect(ctx.destination);o.start(t);o.stop(t+.03);return;
    }
    if(kind==='thunk'){
        const o=ctx.createOscillator(),a=ctx.createGain();o.type='triangle';
        o.frequency.setValueAtTime(280,t);o.frequency.exponentialRampToValueAtTime(86,t+.12);
        a.gain.setValueAtTime(.22,t);a.gain.exponentialRampToValueAtTime(.0001,t+.14);
        o.connect(a).connect(ctx.destination);o.start(t);o.stop(t+.15);
        if(seaNoise){
            const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
            s.buffer=seaNoise;f.type='bandpass';f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(380,t+.09);f.Q.value=1.2;
            g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.0001,t+.1);
            s.connect(f).connect(g).connect(ctx.destination);s.start(t);s.stop(t+.11);
        }
        return;
    }
    if(kind==='heart'){
        [0,.14].forEach((dl,i)=>{
            const o=ctx.createOscillator(),a=ctx.createGain();o.type='sine';
            o.frequency.setValueAtTime(i?78:92,t+dl);o.frequency.exponentialRampToValueAtTime(42,t+dl+.11);
            a.gain.setValueAtTime(.0001,t+dl);a.gain.linearRampToValueAtTime(i?.16:.2,t+dl+.015);a.gain.exponentialRampToValueAtTime(.0001,t+dl+.13);
            o.connect(a).connect(ctx.destination);o.start(t+dl);o.stop(t+dl+.14);
        });return;
    }
    if(kind==='cannon'){
        const o=ctx.createOscillator(),a=ctx.createGain();o.type='sine';
        o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(42,t+.38);
        a.gain.setValueAtTime(.3,t);a.gain.exponentialRampToValueAtTime(.0001,t+.4);
        o.connect(a).connect(ctx.destination);o.start(t);o.stop(t+.42);
        if(seaNoise){
            const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
            s.buffer=seaNoise;f.type='lowpass';f.frequency.setValueAtTime(1600,t);f.frequency.exponentialRampToValueAtTime(160,t+.42);
            g.gain.setValueAtTime(.26,t);g.gain.exponentialRampToValueAtTime(.0001,t+.45);
            s.connect(f).connect(g).connect(ctx.destination);s.start(t);s.stop(t+.46);
        }
        [523.25,659.25,783.99].forEach((hz,i)=>{
            const p=ctx.createOscillator(),pg=ctx.createGain();p.type='triangle';
            p.frequency.setValueAtTime(hz,t+.16+i*.065);
            pg.gain.setValueAtTime(.0001,t+.16+i*.065);pg.gain.linearRampToValueAtTime(.11,t+.18+i*.065);
            pg.gain.exponentialRampToValueAtTime(.0001,t+.58+i*.065);
            p.connect(pg).connect(ctx.destination);p.start(t+.16+i*.065);p.stop(t+.6+i*.065);
        });return;
    }
    const o=ctx.createOscillator(),a=ctx.createGain();
    o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(40,finish),t+dur);
    a.gain.setValueAtTime(.2,t);a.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(a).connect(ctx.destination);o.start(t);o.stop(t+dur+.02);
}
function pirateSetup(){
    stopSea();screen='pirate';voyage=null;
    view.className='sea';
    view.innerHTML='<div class="row sea-head"><h1>해달 선장의 비밀</h1>'+button('목록','home()')+'</div><div class="deck welcome"><img src="captain-sleep.webp" alt="해달 선장"><h2>선장을 깨우면 패배!</h2><p>3D 오크통을 돌려 빈칸에 장난감 칼을 꽂으세요.<br>24칸 중 한 곳에서 선장이 튀어 올라요.</p><div class="row">'+[2,3,4].map(n=>button(n+'인','sail('+n+')',true)).join('')+'</div></div>';
}
function sail(n){
    stopSea();screen='pirate';view.className='sea';seaSound(320,.12,570);
    const s=voyage={n,angle:0,used:Array(24).fill(null),trap:0,turn:0,last:-1,busy:false,over:false,bang:false,start:0,goal:null,vel:0};
    s.trap=(randomDie()-1)*4+2*(randomDie()%2)+randomDie()%2;
    const T=window.THREE;
    if(!T){sail2d(n,s);return;}
    view.innerHTML='<div class="row sea-head"><h2>해달 선장의 비밀</h2>'+button('설정','pirateSetup()')+'</div><div class="deck"><div id="crew"></div><div class="barrel-stage"><div class="barrel-cap-clip"><img class="barrel-cap" src="captain-sleep.webp" alt="해달 선장"></div><canvas class="gl" aria-label="좌우로 돌리는 3D 해적통"></canvas><canvas class="fx"></canvas></div><div class="row" id="helm"></div></div>';
    const stage=view.querySelector('.barrel-stage'),glCv=stage.querySelector('.gl'),fxCv=stage.querySelector('.fx');
    const fxCtx=fxCv.getContext('2d'),capClip=stage.querySelector('.barrel-cap-clip'),capImg=stage.querySelector('.barrel-cap');
    const crew=view.querySelector('#crew'),helm=view.querySelector('#helm');
    let renderer;
    try{renderer=new T.WebGLRenderer({canvas:glCv,alpha:true,antialias:true,powerPreference:'high-performance'});}
    catch{sail2d(n,s);return;}
    renderer.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1));
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
    const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,420/500,0.1,40);
    cam.position.set(0,1.45,7.2);cam.lookAt(0,0.08,0);
    const resources=new Set(),keep=o=>{resources.add(o);return o;};
    scene.add(new T.HemisphereLight(0xfff1d6,0x1f3a44,1.1));
    const key=new T.DirectionalLight(0xfff0d0,1.9);key.position.set(-4,6,6);scene.add(key);
    const rim=new T.DirectionalLight(0x6bd8ff,0.9);rim.position.set(5,2,-4);scene.add(rim);

    // Procedural oak staves CanvasTexture + bump map
    const wCv=document.createElement('canvas');wCv.width=512;wCv.height=512;
    const wg=wCv.getContext('2d');
    const bCv=document.createElement('canvas');bCv.width=512;bCv.height=512;
    const bg=bCv.getContext('2d');
    const staves=16,sw=512/staves;
    for(let i=0;i<staves;i++){
        const x=i*sw,hue=25+(i*7)%8,lit=31+(i*13)%11;
        wg.fillStyle=`hsl(${hue},58%,${lit}%)`;wg.fillRect(x,0,sw,512);
        bg.fillStyle='#c8c8c8';bg.fillRect(x,0,sw,512);
        for(let g0=0;g0<22;g0++){
            const gx=x+((g0*19+i*7)%Math.max(1,sw-2));
            wg.fillStyle=g0%2?'rgba(55,26,10,.16)':'rgba(255,212,150,.08)';
            wg.fillRect(gx,0,1.5,512);
            bg.fillStyle=g0%2?'#999':'#dcdcdc';bg.fillRect(gx,0,1.5,512);
        }
        wg.fillStyle='rgba(26,11,4,.75)';wg.fillRect(x,0,2.5,512);
        bg.fillStyle='#1a1a1a';bg.fillRect(x,0,3,512);
    }
    const woodTex=keep(new T.CanvasTexture(wCv));woodTex.wrapS=T.RepeatWrapping;woodTex.colorSpace=T.SRGBColorSpace;
    const bumpTex=keep(new T.CanvasTexture(bCv));bumpTex.wrapS=T.RepeatWrapping;

    const barrel=new T.Group();barrel.position.set(0,-0.45,0);scene.add(barrel);
    const prof=[];
    for(let i=0;i<=16;i++){
        const u=i/16,y=(u-.5)*2.65,r=1.08+.26*Math.sin(u*Math.PI);
        prof.push(new T.Vector2(r,y));
    }
    const bodyGeo=keep(new T.LatheGeometry(prof,40));
    const woodMat=keep(new T.MeshStandardMaterial({map:woodTex,bumpMap:bumpTex,bumpScale:.045,roughness:.66,metalness:.06}));
    barrel.add(new T.Mesh(bodyGeo,woodMat));
    // Dark inner cavity & thick oak lip
    const rimMat=keep(new T.MeshStandardMaterial({color:0xd89f54,roughness:.58,metalness:.1}));
    const lip=new T.Mesh(keep(new T.TorusGeometry(1.06,.058,12,40)),rimMat);lip.rotation.x=Math.PI/2;lip.position.y=1.32;barrel.add(lip);
    const holeMat=keep(new T.MeshBasicMaterial({color:0x1b0e08}));
    const pit=new T.Mesh(keep(new T.CircleGeometry(1.04,32)),holeMat);pit.rotation.x=-Math.PI/2;pit.position.y=1.28;barrel.add(pit);
    const bot=new T.Mesh(keep(new T.CircleGeometry(1.08,32)),new T.MeshBasicMaterial({color:0x2c160b}));bot.rotation.x=Math.PI/2;bot.position.y=-1.32;barrel.add(bot);

    // Metallic brass hoops & rivets
    const brassMat=keep(new T.MeshStandardMaterial({color:0xd8ad59,roughness:.3,metalness:.82}));
    const rivetGeo=keep(new T.SphereGeometry(.032,8,8));
    for(const hy of [-1.06,-0.52,0.52,1.06]){
        const u=(hy+1.325)/2.65,hr=1.08+.26*Math.sin(u*Math.PI)+.018;
        const hoop=new T.Mesh(keep(new T.CylinderGeometry(hr,hr,.16,40,1,true)),brassMat);
        hoop.position.y=hy;barrel.add(hoop);
        if(Math.abs(hy)>0.8)for(let k=0;k<12;k++){
            const a=k*Math.PI/6,rv=new T.Mesh(rivetGeo,brassMat);
            rv.position.set(Math.sin(a)*(hr+.015),hy,Math.cos(a)*(hr+.015));barrel.add(rv);
        }
    }

    // 24 staggered sword slots + raycast hit proxies + sword meshes
    const slotCollarGeo=keep(new T.TorusGeometry(.13,.026,10,18));
    const slotInnerGeo=keep(new T.CircleGeometry(.125,18));
    const slotHitGeo=keep(new T.SphereGeometry(.26,8,8));
    const slotHitMat=keep(new T.MeshBasicMaterial({visible:false}));
    const collarMat=keep(new T.MeshStandardMaterial({color:0xe2b165,roughness:.42,metalness:.55}));
    const socketMat=keep(new T.MeshBasicMaterial({color:0x140a05}));
    const bladeMat=keep(new T.MeshStandardMaterial({color:0xe4ecf2,roughness:.22,metalness:.9}));
    const slotHits=[],swordObjs=[];
    function makeSword(colorHex){
        const grp=new T.Group();
        const cMat=keep(new T.MeshStandardMaterial({color:new T.Color(colorHex),roughness:.35,metalness:.25}));
        const blade=new T.Mesh(keep(new T.BoxGeometry(.09,.035,.85)),bladeMat);blade.position.z=-.38;grp.add(blade);
        const guard=new T.Mesh(keep(new T.TorusGeometry(.15,.038,8,14)),cMat);guard.position.z=.05;guard.scale.set(1.2,.65,1);grp.add(guard);
        const grip=new T.Mesh(keep(new T.CylinderGeometry(.055,.065,.42,10)),cMat);grip.rotation.x=Math.PI/2;grip.position.z=.28;grp.add(grip);
        const pommel=new T.Mesh(keep(new T.SphereGeometry(.095,12,12)),brassMat);pommel.position.z=.5;grp.add(pommel);
        const gem=new T.Mesh(keep(new T.OctahedronGeometry(.065)),keep(new T.MeshStandardMaterial({color:new T.Color(colorHex),emissive:new T.Color(colorHex),emissiveIntensity:.35,roughness:.18,metalness:.1})));
        gem.position.z=.56;grp.add(gem);
        return grp;
    }
    for(let i=0;i<24;i++){
        const row=Math.floor(i/8),a=i*Math.PI/4+(row%2)*Math.PI/8;
        const y=-0.68+row*0.68,u=(y+1.325)/2.65,r=1.08+.26*Math.sin(u*Math.PI);
        const anchor=new T.Group();
        anchor.position.set(Math.sin(a)*r,y,Math.cos(a)*r);
        anchor.lookAt(Math.sin(a)*(r+2),y,Math.cos(a)*(r+2));
        const collar=new T.Mesh(slotCollarGeo,collarMat);collar.position.z=.01;anchor.add(collar);
        const inner=new T.Mesh(slotInnerGeo,socketMat);inner.position.z=.008;anchor.add(inner);
        const hit=new T.Mesh(slotHitGeo,slotHitMat);hit.position.z=.08;hit.userData.slot=i;anchor.add(hit);
        slotHits.push(hit);barrel.add(anchor);
        swordObjs[i]={anchor,mesh:null,t:1};
    }

    const raycaster=new T.Raycaster(),ptr=new T.Vector2();
    let confetti=[],lastRatchet=0,lastHeart=0,activeAnim=true,lastTs=performance.now();
    function alignCaptainToRim(w,h){
        cam.updateMatrixWorld();
        const rimY=barrel.position.y+1.30,rimR=1.00,v=new T.Vector3(),arc=[];
        for(let k=0;k<=20;k++){
            const a=(k/20)*Math.PI;
            v.set(Math.cos(a)*rimR,rimY,Math.sin(a)*rimR).project(cam);
            arc.push([(v.x*.5+.5)*100,(0.5-v.y*.5)*100]);
        }
        const rightPt=arc[0],leftPt=arc[arc.length-1],frontPt=arc[10];
        const poly=['0% 0%','100% 0%',`100% ${rightPt[1].toFixed(2)}%`,...arc.map(([ux,uy])=>`${ux.toFixed(2)}% ${uy.toFixed(2)}%`),`0% ${leftPt[1].toFixed(2)}%`];
        capClip.style.clipPath=`polygon(${poly.join(',')})`;
        const openPx=(rightPt[0]-leftPt[0])/100*w;
        const capW=openPx*.82,capH=capW*(544/512);
        const frontY=frontPt[1]/100*h;
        // Seat otter deep inside barrel cavity so boots/belt stay hidden behind the oak rim
        capImg.style.width=capW.toFixed(1)+'px';
        capImg.style.top=(frontY-capH*.66).toFixed(1)+'px';
    }
    function resize(){
        const r=stage.getBoundingClientRect();
        if(!r.width||!r.height)return;
        const dpr=Math.min(1.75,window.devicePixelRatio||1);
        renderer.setPixelRatio(dpr);renderer.setSize(r.width,r.height,false);
        fxCv.width=Math.round(r.width*dpr);fxCv.height=Math.round(r.height*dpr);
        fxCtx.setTransform(dpr,0,0,dpr,0,0);
        cam.aspect=r.width/r.height;cam.updateProjectionMatrix();
        alignCaptainToRim(r.width,r.height);
        renderer.render(scene,cam);
        wake();
    }
    function setCaption(){
        const count=s.used.filter(x=>x!==null).length;
        const tense=!s.over&&count>=6;
        crew.innerHTML='<b style="color:'+crewColors[s.turn]+'">'+(s.turn+1)+'번 '+(s.over?'패배!':'차례')+'</b>'+(tense?'<span class="sea-tension">두근두근!</span>':'')+'<small>'+(s.over?'선장이 깨어났어요':(24-count)+'칸 남음')+'</small>';
        helm.innerHTML=s.over?button('한 판 더','sail('+n+')',true)+button('목록','home()'):'<button aria-label="왼쪽 회전">↶</button><small>통을 돌리고 빈칸을 터치</small><button aria-label="오른쪽 회전">↷</button>';
        if(!s.over)helm.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
            if(s.busy||drag)return;
            s.vel=(i?1:-1)*3.6;seaSound(0,0,0,'ratchet');wake();
        });
    }
    function updateCaptain(now){
        const count=s.used.filter(x=>x!==null).length;
        const elapsed=now-s.start,pop=s.last===s.trap&&elapsed>180;
        const mode=pop?'pop':count>=6?'tense':'sleep';
        if(capImg.dataset.mode!==mode){capImg.dataset.mode=mode;capImg.src=capSprites[mode];}
        capClip.classList.toggle('popped',pop);
        if(pop){
            const t=Math.min(1,(elapsed-180)/920);
            const y=-140*Math.sin(t*Math.PI)+40*t;
            const rot=Math.sin(t*14)*16*(1-t)+t*24;
            const sc=1+0.25*Math.sin(t*Math.PI);
            capImg.style.transform=`translate(-50%, ${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(2)})`;
        }else if(mode==='tense'){
            const sx=Math.sin(now*.045)*2.6,bob=Math.sin(now*.01)*2;
            capImg.style.transform=`translate(calc(-50% + ${sx.toFixed(1)}px), ${bob.toFixed(1)}px)`;
        }else{
            const breath=1+Math.sin(now*.0028)*.025;
            capImg.style.transform=`translate(-50%, 0) scaleY(${breath.toFixed(3)})`;
        }
    }
    function drawFx(now,dt){
        const w=stage.clientWidth||420,h=stage.clientHeight||500;
        fxCtx.clearRect(0,0,w,h);
        const count=s.used.filter(x=>x!==null).length;
        if(!s.over&&count<6){
            // Floating peaceful Zzz
            fxCtx.save();fxCtx.font='900 18px system-ui';fxCtx.textAlign='center';
            for(let j=0;j<3;j++){
                const ph=((now*.00045)+j/3)%1;
                fxCtx.globalAlpha=Math.sin(ph*Math.PI)*.85;
                fxCtx.fillStyle='#ffe89c';
                fxCtx.fillText(j===0?'z':'Z',w*.67+Math.sin(ph*5+j)*10+ph*14,h*.2-ph*52);
            }
            fxCtx.restore();
        }
        if(confetti.length){
            fxCtx.save();
            for(let i=confetti.length-1;i>=0;i--){
                const p=confetti[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=460*dt;p.rot+=p.vr*dt;p.life-=dt;
                if(p.life<=0){confetti.splice(i,1);continue;}
                fxCtx.save();fxCtx.globalAlpha=Math.max(0,Math.min(1,p.life*1.8));
                fxCtx.translate(p.x,p.y);fxCtx.rotate(p.rot);fxCtx.fillStyle=p.col;
                fxCtx.fillRect(-p.w/2,-p.h/2,p.w,p.h);fxCtx.restore();
            }
            fxCtx.restore();
        }
    }
    function spawnConfetti(){
        const w=stage.clientWidth||420,h=stage.clientHeight||500;
        for(let i=0;i<44;i++){
            const a=-Math.PI*.15-Math.random()*Math.PI*.7,sp=180+Math.random()*280;
            confetti.push({x:w*.5,y:h*.26,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-90,w:6+Math.random()*6,h:4+Math.random()*4,rot:Math.random()*6,vr:(Math.random()-.5)*12,col:['#ffe278','#ff6e59','#68e8ff','#7cffbc','#ff9ce2'][i%5],life:1.1+Math.random()*.5});
        }
    }
    function render(now){
        if(screen!=='pirate'||voyage!==s)return;
 if(!window.hanpanFrame(render,now,'play')){seaFrame=requestAnimationFrame(render);return}
        const dt=Math.min(.05,Math.max(0,(now-lastTs)/1000));lastTs=now;
        let moving=false;
        if(Math.abs(s.vel)>.005){
            s.angle+=s.vel*dt;s.vel*=Math.pow(.04,dt);moving=true;
            if(Math.floor(s.angle*3.8)!==lastRatchet){lastRatchet=Math.floor(s.angle*3.8);seaSound(0,0,0,'ratchet');}
        }else s.vel=0;
        barrel.rotation.y=s.angle;
        // Sword thrust recoil animation
        for(const swObj of swordObjs){
            if(swObj.mesh&&swObj.t<1){
                swObj.t=Math.min(1,swObj.t+dt*4.5);
                const e=1-(1-swObj.t)*(1-swObj.t)*(1-swObj.t);
                const recoil=Math.sin(swObj.t*Math.PI*2)*0.04*(1-swObj.t);
                swObj.mesh.position.z=(1-e)*.95+recoil;moving=true;
            }
        }
        const elapsed=now-s.start;
        if(s.busy){
            moving=true;
            const pop=s.last===s.trap&&elapsed>180;
            if(pop&&!s.bang){s.bang=true;seaSound(0,0,0,'cannon');hub.buzz([65,35,85]);spawnConfetti();}
            if(pop){const t=Math.min(1,(elapsed-180)/920);barrel.position.x=Math.sin(t*56)*.12*(1-t)**2;}
            else barrel.position.x=0;
            if(elapsed>=(s.last===s.trap?1150:260)){
                s.busy=false;s.over=s.last===s.trap;barrel.position.x=0;
                if(!s.over)s.turn=(s.turn+1)%n;
                setCaption();
            }
        }
        const count=s.used.filter(x=>x!==null).length;
        if(!s.over&&count>=6&&now-lastHeart>1350){lastHeart=now;seaSound(0,0,0,'heart');}
        updateCaptain(now);
        renderer.render(scene,cam);
        drawFx(now,dt);
        if(moving||s.busy||confetti.length||drag||(!s.over&&count>=6)){
            seaFrame=requestAnimationFrame(render);
        }else{
            // Calm idle breathing tick at low frequency (~12fps) for Zzz without stressing CPU
            activeAnim=false;
            seaFrame=setTimeout(()=>{if(screen==='pirate'&&voyage===s&&!activeAnim)seaFrame=requestAnimationFrame(render);},85);
        }
    }
    function wake(){
        activeAnim=true;clearTimeout(seaFrame);cancelAnimationFrame(seaFrame);
        lastTs=performance.now();seaFrame=requestAnimationFrame(render);
    }
    let drag=null;
    glCv.onpointerdown=e=>{
        if(s.busy||s.over||drag)return;
        ensureSeaAudio();glCv.setPointerCapture(e.pointerId);
        drag={id:e.pointerId,x:e.clientX,lastX:e.clientX,moved:false,t:performance.now()};s.vel=0;wake();
    };
    glCv.onpointermove=e=>{
        if(drag?.id!==e.pointerId)return;
        const dx=e.clientX-drag.lastX;drag.lastX=e.clientX;
        if(Math.abs(e.clientX-drag.x)>6)drag.moved=true;
        if(drag.moved){
            s.angle+=dx/105;
            const now=performance.now();s.vel=(dx/105)/Math.max(.016,(now-drag.t)/1000)*.35;drag.t=now;
            barrel.rotation.y=s.angle;renderer.render(scene,cam);
        }
    };
    glCv.onpointercancel=()=>drag=null;
    glCv.onpointerup=e=>{
        if(drag?.id!==e.pointerId)return;
        const old=drag;drag=null;if(old.moved){wake();return;}
        const r=glCv.getBoundingClientRect();
        ptr.x=((e.clientX-r.left)/r.width)*2-1;
        ptr.y=-((e.clientY-r.top)/r.height)*2+1;
        raycaster.setFromCamera(ptr,cam);
        const hits=raycaster.intersectObjects(slotHits,false);
        const pick=hits.find(h=>s.used[h.object.userData.slot]===null);
        if(!pick)return;
        const idx=pick.object.userData.slot;
        s.busy=true;s.last=idx;s.used[idx]=s.turn;s.start=performance.now();
        const mesh=makeSword(crewColors[s.turn]);mesh.position.z=.95;
        swordObjs[idx].anchor.add(mesh);swordObjs[idx].mesh=mesh;swordObjs[idx].t=0;
        seaSound(0,0,0,'thunk');hub.buzz(14);setCaption();wake();
    };
    const onHide=()=>{
        clearTimeout(seaFrame);cancelAnimationFrame(seaFrame);activeAnim=false;
        seaAudio?.suspend?.().catch(()=>{});
    };
    const onShow=()=>{
        if(!document.hidden&&screen==='pirate'&&voyage===s){
            seaAudio?.resume?.().catch(()=>{});wake();
        }
    };
    const onVis=()=>{if(document.hidden)onHide();else onShow();};
    window.addEventListener('resize',resize);
    window.addEventListener('hanpanPause',onHide);
    document.addEventListener('visibilitychange',onVis);
    seaCleanup=()=>{
        clearTimeout(seaFrame);cancelAnimationFrame(seaFrame);
        window.removeEventListener('resize',resize);
        window.removeEventListener('hanpanPause',onHide);
        document.removeEventListener('visibilitychange',onVis);
        resources.forEach(o=>o.dispose?.());scene.clear();
        renderer.dispose();renderer.forceContextLoss();
    };
    setCaption();resize();
}
function sail2d(n,s){
    view.innerHTML='<div class="row sea-head"><h2>해달 선장의 비밀</h2>'+button('설정','pirateSetup()')+'</div><div class="deck"><div id="crew"></div><canvas class="fallback" width="840" height="1040"></canvas><div class="row" id="helm"></div></div>';
    const c=view.querySelector('canvas'),ctx=c.getContext('2d');ctx.scale(2,2);
    const crew=view.querySelector('#crew'),helm=view.querySelector('#helm');
    function status(){
        crew.innerHTML='<b style="color:'+crewColors[s.turn]+'">'+(s.turn+1)+'번 '+(s.over?'패배!':'차례')+'</b><small>'+(s.over?'선장이 깨어났어요':s.used.filter(x=>x===null).length+'칸 남음')+'</small>';
        helm.innerHTML=s.over?button('한 판 더','sail('+n+')',true)+button('목록','home()'):'<button>↶</button><small>통을 돌리고 빈칸을 터치</small><button>↷</button>';
        if(!s.over)helm.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{s.angle+=(i?1:-1)*Math.PI/8;paint()});
    }
    function paint(){
        ctx.clearRect(0,0,420,520);ctx.fillStyle='#5c3318';ctx.beginPath();ctx.roundRect(105,170,210,270,32);ctx.fill();
        const img=s.over?capImgs.pop:s.used.filter(x=>x!==null).length>=6?capImgs.tense:capImgs.sleep;
        if(img?.naturalWidth)ctx.drawImage(img,130,30,160,170);
        s.targets=[];
        s.used.forEach((own,i)=>{
            const row=Math.floor(i/8),a=s.angle+i*Math.PI/4+(row%2)*Math.PI/8;
            if(Math.cos(a)<.1)return;
            const x=210+105*Math.sin(a),y=230+row*70;
            ctx.fillStyle='#190c06';ctx.beginPath();ctx.arc(x,y,14,0,Math.PI*2);ctx.fill();
            if(own!==null){ctx.fillStyle=crewColors[own];ctx.fillRect(x-6,y-6,12,26)}
            else s.targets.push({x,y,i});
        });
    }
    c.onclick=e=>{
        if(s.over)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*420/r.width,y=(e.clientY-r.top)*520/r.height;
        const h=s.targets.find(t=>Math.hypot(t.x-x,t.y-y)<26);if(!h)return;
        s.used[h.i]=s.turn;s.last=h.i;s.over=h.i===s.trap;if(!s.over)s.turn=(s.turn+1)%n;
        seaSound(0,0,0,s.over?'cannon':'thunk');status();paint();
    };
    status();paint();
}
