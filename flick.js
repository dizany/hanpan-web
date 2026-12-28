const arena=480,arenaHeight=720,radius=17;
let animation=0,pull=null,rolling=false,selectedFlick=null,joystickPointer=null,joystickAim=null,joystickStart=null,feltCanvas=null,feltDpr=0,flickSparks=[],flickRings=[],flickTrails=[],fallingStones=[],outBadges=[],flickShake=0,slowMoGlow=0,lastSlowWhoosh=-1;
const flickDpr=()=>window.hanpanDpr(3,Math.max(1.5,window.devicePixelRatio||1));
function buildFelt(dpr){
    const f=document.createElement('canvas');f.width=Math.round(arena*dpr);f.height=Math.round(arenaHeight*dpr);
    const x=f.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
    // Recessed oak outer drop pit + brass rim
    const frame=x.createLinearGradient(0,0,arena,arenaHeight);
    frame.addColorStop(0,'#633e22');frame.addColorStop(.5,'#352010');frame.addColorStop(1,'#4d3018');
    x.fillStyle=frame;x.fillRect(0,0,arena,arenaHeight);
    // Subtle recessed pit shadow groove
    x.strokeStyle='#150b04cc';x.lineWidth=6;x.strokeRect(3,3,arena-6,arenaHeight-6);
    const felt=x.createRadialGradient(arena/2,arenaHeight/2,36,arena/2,arenaHeight/2,440);
    felt.addColorStop(0,'#427b6c');felt.addColorStop(.55,'#265047');felt.addColorStop(1,'#142d27');
    x.fillStyle=felt;x.fillRect(10,10,arena-20,arenaHeight-20);
    // Fine felt weave
    x.save();x.beginPath();x.rect(10,10,arena-20,arenaHeight-20);x.clip();
    for(let i=0;i<2200;i++){
        const px=(i*97)%arena,py=(i*173)%arenaHeight;
        x.fillStyle=i%2?'#ffffff0a':'#00000012';
        x.fillRect(px,py,2,1.5);
    }
    x.restore();
    // Crisp beveled edge rails & gold court markings
    x.strokeStyle='#d4ae6a88';x.lineWidth=2.5;x.strokeRect(10,10,arena-20,arenaHeight-20);
    x.strokeStyle='#e0c68c44';x.lineWidth=1.5;x.strokeRect(16,16,arena-32,arenaHeight-32);
    x.strokeStyle='#e0c68c5e';x.lineWidth=2;
    x.beginPath();x.moveTo(16,arenaHeight/2);x.lineTo(arena-16,arenaHeight/2);x.stroke();
    x.beginPath();x.arc(arena/2,arenaHeight/2,54,0,2*Math.PI);x.stroke();
    x.fillStyle='#efd39488';x.beginPath();x.arc(arena/2,arenaHeight/2,5,0,2*Math.PI);x.fill();
    // Inner starting lanes
    x.setLineDash([5,6]);x.strokeStyle='#e0c68c33';x.lineWidth=1.2;
    x.beginPath();x.moveTo(24,105);x.lineTo(arena-24,105);x.moveTo(24,arenaHeight-105);x.lineTo(arena-24,arenaHeight-105);x.stroke();
    x.setLineDash([]);
    for(const cx of [10,arena-10])for(const cy of [10,arenaHeight-10]){
        x.fillStyle='#dfb66c';x.beginPath();x.arc(cx,cy,6,0,Math.PI*2);x.fill();
        x.fillStyle='#523418';x.beginPath();x.arc(cx,cy,2.4,0,Math.PI*2);x.fill();
    }
    feltCanvas=f;feltDpr=dpr;
}
function rack(count=5){
    return [1,-1].flatMap(s=>Array.from({length:count},(_,i)=>({x:arena*(i+1)/(count+1),y:s===1?arenaHeight-105:105,s,vx:0,vy:0})));
}
function advance(stones,substeps=1){
    const live=stones===g.board,dtScale=1/substeps;
    const damp=Math.pow(.986,dtScale);
    for(let st=0;st<substeps;st++){
        for(const p of stones){
            if(live&&Math.hypot(p.vx,p.vy)>.12)p.roll=((p.roll||0)+(p.vx+p.vy*.3)*dtScale/radius)%(2*Math.PI);
            p.x+=p.vx*dtScale;p.y+=p.vy*dtScale;p.vx*=damp;p.vy*=damp;
        }
        for(let i=0;i<stones.length;i++)for(let j=i+1;j<stones.length;j++){
            const a=stones[i],b=stones[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
            if(d>=2*radius||!d)continue;
            const nx=dx/d,ny=dy/d,shift=(2*radius-d)/2;
            a.x-=nx*shift;a.y-=ny*shift;b.x+=nx*shift;b.y+=ny*shift;
            const impulse=((a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.95;
            if(impulse>1.5&&live){
                if(typeof boardSfx!=='undefined')boardSfx.flick(impulse/8);
                hub.clack(Math.min(1150,280+impulse*44));
                hub.buzz(Math.min(24,Math.round(4+impulse*1.4)));
                flickShake=Math.min(8,Math.max(flickShake,impulse*.55));
                const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,n=Math.min(12,5+Math.floor(impulse*.45));
                flickRings.push({x:mx,y:my,r:8,max:28+impulse*3,life:1});
                for(let s=0;s<n;s++){
                    const ang=Math.random()*Math.PI*2,sp=1.4+Math.random()*Math.min(5.5,impulse*.45);
                    flickSparks.push({x:mx,y:my,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,life:1});
                }
            }
            if(impulse>0){a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;}
        }
    }
    for(let i=stones.length-1;i>=0;i--){
        const p=stones[i];
        if(p.x<0||p.y<0||p.x>arena||p.y>arenaHeight){
            if(live){
                fallingStones.push({x:p.x,y:p.y,vx:p.vx*.55,vy:p.vy*.55,s:p.s,t:0});
                outBadges.push({x:Math.max(36,Math.min(arena-36,p.x)),y:Math.max(36,Math.min(arenaHeight-36,p.y)),s:p.s,life:1});
                if(typeof boardSfx!=='undefined')boardSfx.fall();
                hub.buzz(22);
            }
            stones.splice(i,1);
        }else{
            if(live&&Math.hypot(p.vx,p.vy)>2.2){
                flickTrails.push({x:p.x,y:p.y,s:p.s,life:.65});
                if(flickTrails.length>42)flickTrails.shift();
            }
            if(Math.hypot(p.vx,p.vy)<.12)p.vx=p.vy=0;
        }
    }
    if(live){
        flickShake*=.82;if(flickShake<.1)flickShake=0;
        for(let i=flickSparks.length-1;i>=0;i--){const s=flickSparks[i];s.x+=s.vx;s.y+=s.vy;s.vx*=.91;s.vy*=.91;s.life-=.055;if(s.life<=0)flickSparks.splice(i,1);}
        for(let i=flickRings.length-1;i>=0;i--){const rg=flickRings[i];rg.r+=(rg.max-rg.r)*.24;rg.life-=.07;if(rg.life<=0)flickRings.splice(i,1);}
        for(let i=flickTrails.length-1;i>=0;i--){flickTrails[i].life-=.065;if(flickTrails[i].life<=0)flickTrails.splice(i,1);}
        for(let i=fallingStones.length-1;i>=0;i--){const f=fallingStones[i];f.x+=f.vx;f.y+=f.vy;f.vy+=.35;f.t+=.045;if(f.t>=1)fallingStones.splice(i,1);}
        for(let i=outBadges.length-1;i>=0;i--){outBadges[i].y-=.45;outBadges[i].life-=.024;if(outBadges[i].life<=0)outBadges.splice(i,1);}
    }
    return stones.some(p=>p.vx||p.vy)||(live&&(flickSparks.length>0||fallingStones.length>0||flickRings.length>0||outBadges.length>0));
}
function stopShot(){cancelAnimationFrame(animation);pull=null;rolling=false;selectedFlick=null;joystickPointer=null;joystickAim=null;joystickStart=null;flickSparks=[];flickRings=[];flickTrails=[];fallingStones=[];outBadges=[];flickShake=0;slowMoGlow=0;}
function flipped(){return g.human===-1;}
function flickPoint(e,c){
    const r=c.getBoundingClientRect();
    const x=(e.clientX-r.left)*arena/r.width,y=(e.clientY-r.top)*arenaHeight/r.height;
    return flipped()?{x:arena-x,y:arenaHeight-y}:{x,y};
}
function flickStatus(message){
    const msg=document.querySelector('#msg'),hint=document.querySelector('#flick-hint');
    if(hint)hint.textContent=message;
    else if(msg&&!msg.hidden)msg.textContent=message;
}
function raycastHit(p,ux,uy){
    let bestT=Infinity,hitStone=null;
    for(const q of g.board){
        if(q===p)continue;
        const fx=q.x-p.x,fy=q.y-p.y,proj=fx*ux+fy*uy;
        if(proj<=0)continue;
        const perp2=fx*fx+fy*fy-proj*proj,minR=2*radius;
        if(perp2>=minR*minR)continue;
        const thc=Math.sqrt(minR*minR-perp2),t=proj-thc;
        if(t>0&&t<bestT){bestT=t;hitStone=q;}
    }
    return hitStone?{stone:hitStone,t:bestT,gx:p.x+ux*bestT,gy:p.y+uy*bestT}:null;
}
function drawAim(ctx,p,dx,dy,ratio,sling=null){
    const len=Math.hypot(dx,dy);if(len<4)return;
    const ux=dx/len,uy=dy/len;
    const col=ratio<.45?'#6ff7d0':ratio<.78?'#ffd56b':'#ff6f59';
    ctx.save();
    // Elastic sling tether when directly dragging stone
    if(sling){
        const sx=p.x-ux*Math.min(72,sling),sy=p.y-uy*Math.min(72,sling);
        ctx.strokeStyle='#ffd68acc';ctx.lineWidth=4;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(p.x-uy*11,p.y+ux*11);ctx.lineTo(sx,sy);ctx.lineTo(p.x+uy*11,p.y-ux*11);ctx.stroke();
        ctx.fillStyle=col;ctx.beginPath();ctx.arc(sx,sy,5,0,Math.PI*2);ctx.fill();
    }
    // Power ring around selected stone
    ctx.beginPath();ctx.arc(p.x,p.y,radius+9,-Math.PI/2,-Math.PI/2+Math.PI*2*ratio);
    ctx.strokeStyle=col;ctx.lineWidth=3.5;ctx.lineCap='round';ctx.stroke();
    // Raycast ghost impact circle & deflection vector
    const hit=raycastHit(p,ux,uy);
    const drawLen=hit?hit.t:len;
    ctx.strokeStyle=col;ctx.lineWidth=3.5;ctx.setLineDash([7,6]);
    ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+ux*drawLen,p.y+uy*drawLen);ctx.stroke();ctx.setLineDash([]);
    if(hit){
        ctx.strokeStyle='#ffffffaa';ctx.lineWidth=2;ctx.setLineDash([4,4]);
        ctx.beginPath();ctx.arc(hit.gx,hit.gy,radius,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
        const nx=(hit.stone.x-hit.gx)/(2*radius),ny=(hit.stone.y-hit.gy)/(2*radius);
        ctx.strokeStyle='#ffdf78';ctx.lineWidth=2.6;
        ctx.beginPath();ctx.moveTo(hit.stone.x,hit.stone.y);ctx.lineTo(hit.stone.x+nx*52,hit.stone.y+ny*52);ctx.stroke();
        const tx=ux-nx*(ux*nx+uy*ny),ty=uy-ny*(ux*nx+uy*ny),tl=Math.hypot(tx,ty);
        if(tl>.15){
            ctx.strokeStyle='#6ff7d0aa';ctx.lineWidth=2;
            ctx.beginPath();ctx.moveTo(hit.gx,hit.gy);ctx.lineTo(hit.gx+tx/tl*34,hit.gy+ty/tl*34);ctx.stroke();
        }
    }else{
        const ang=Math.atan2(dy,dx),hx=p.x+dx,hy=p.y+dy;
        ctx.fillStyle=col;ctx.beginPath();
        ctx.moveTo(hx+Math.cos(ang)*7,hy+Math.sin(ang)*7);
        ctx.lineTo(hx+Math.cos(ang+2.5)*11,hy+Math.sin(ang+2.5)*11);
        ctx.lineTo(hx+Math.cos(ang-2.5)*11,hy+Math.sin(ang-2.5)*11);
        ctx.closePath();ctx.fill();
    }
    ctx.restore();
}
function drawStone(ctx,x,y,s,scale=1,alpha=1,roll=0,moving=false,isSel=false){
    ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);ctx.scale(scale,scale);
    const grad=ctx.createRadialGradient(-5.5,-7.5,1,0,0,19);
    grad.addColorStop(0,s===1?'#7b847d':'#ffffff');grad.addColorStop(.35,s===1?'#39423e':'#f7f2e4');grad.addColorStop(1,s===1?'#0d1714':'#bbb39a');
    ctx.fillStyle=grad;ctx.shadowColor='#081612bb';ctx.shadowBlur=6;ctx.shadowOffsetY=4;
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();ctx.shadowBlur=ctx.shadowOffsetY=0;
    if(s===-1){
        ctx.save();ctx.beginPath();ctx.arc(0,0,radius-1,0,Math.PI*2);ctx.clip();
        ctx.strokeStyle='#cfc4aa44';ctx.lineWidth=.9;
        for(let k=-2;k<=2;k++){ctx.beginPath();ctx.arc(-10,k*4,22,-.5,.5);ctx.stroke();}
        ctx.restore();
    }
    ctx.fillStyle=s===1?'#ffffff44':'#ffffffcf';
    ctx.beginPath();ctx.ellipse(-5.5,-6.5,4.4,2.6,-.6,0,Math.PI*2);ctx.fill();
    if(roll&&moving){
        ctx.beginPath();ctx.arc(0,0,radius*.65,roll,roll+1.1);ctx.lineWidth=2;ctx.strokeStyle='#ffd887bb';ctx.stroke();
    }
    if(isSel){
        ctx.beginPath();ctx.arc(0,0,radius+6.5,0,Math.PI*2);
        ctx.strokeStyle='#f7d57e';ctx.lineWidth=2.5;ctx.stroke();
    }
    ctx.restore();
}
function paintFlick(){
    const c=document.querySelector('#board');if(!c)return;
    const dpr=flickDpr(),W=Math.round(arena*dpr),H=Math.round(arenaHeight*dpr);
    if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
    const ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    if(!feltCanvas||feltDpr!==dpr)buildFelt(dpr);
    ctx.save();
    if(flickShake>.1)ctx.translate((Math.random()-.5)*flickShake,(Math.random()-.5)*flickShake);
    ctx.drawImage(feltCanvas,0,0,arena,arenaHeight);
    if(flipped()&&screen!=='placement'){ctx.translate(arena,arenaHeight);ctx.rotate(Math.PI);}
    // Motion trails
    for(const tr of flickTrails){
        ctx.save();ctx.globalAlpha=Math.max(0,tr.life*.32);
        ctx.fillStyle=tr.s===1?'#5fffd2':'#fff6db';
        ctx.beginPath();ctx.arc(tr.x,tr.y,radius*tr.life*.82,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    // Falling off-edge stones
    for(const f of fallingStones){
        const sc=Math.max(.35,1-f.t*.65);
        drawStone(ctx,f.x,f.y,f.s,sc,Math.max(0,1-f.t),0,false,false);
    }
    // Live stones
    for(const p of g.board){
        drawStone(ctx,p.x,p.y,p.s,1,1,p.roll||0,Math.hypot(p.vx,p.vy)>.12,p===selectedFlick&&screen==='play');
    }
    // Shockwave rings
    for(const rg of flickRings){
        ctx.save();ctx.globalAlpha=Math.max(0,rg.life*.75);ctx.strokeStyle='#ffe89c';ctx.lineWidth=3*rg.life;
        ctx.beginPath();ctx.arc(rg.x,rg.y,rg.r,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
    // Sparks
    if(flickSparks.length){
        ctx.save();
        for(const s of flickSparks){
            ctx.globalAlpha=Math.max(0,s.life);
            ctx.fillStyle=s.life>.5?'#fff6bd':'#ffae5c';
            ctx.beginPath();ctx.arc(s.x,s.y,2.2*s.life+1,0,Math.PI*2);ctx.fill();
        }
        ctx.restore();
    }
    // Aiming overlays
    if(pull){
        const {p,x,y,startX,startY}=pull,dx=startX-x,dy=startY-y,len=Math.hypot(dx,dy);
        if(len>=12){
            const reach=Math.min(118,len);
            drawAim(ctx,p,dx*reach/len,dy*reach/len,Math.min(1,len/118),len);
        }
    }
    if(!pull&&selectedFlick&&joystickAim&&screen==='play'){
        const p=selectedFlick,{x,y}=joystickAim,len=Math.hypot(x,y);
        if(len>3){
            const flip=flipped()?-1:1,scale=Math.min(2.5,118/len);
            drawAim(ctx,p,-flip*x*scale,-flip*y*scale,Math.min(1,len/48),null);
        }
    }
    ctx.restore();
    // Upright HUD overlays: OUT! badges, slow-mo vignette, stone count pips
    for(const b of outBadges){
        ctx.save();ctx.globalAlpha=Math.max(0,b.life);
        const bx=flipped()?arena-b.x:b.x,by=flipped()?arenaHeight-b.y:b.y;
        ctx.fillStyle='#a82222ee';ctx.beginPath();ctx.roundRect(bx-32,by-14,64,28,10);ctx.fill();
        ctx.strokeStyle='#ffe28f';ctx.lineWidth=1.5;ctx.stroke();
        ctx.fillStyle='#fff6df';ctx.font='900 14px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText('OUT!',bx,by+1);ctx.restore();
    }
    if(slowMoGlow>.02){
        ctx.save();
        const vg=ctx.createRadialGradient(arena/2,arenaHeight/2,120,arena/2,arenaHeight/2,440);
        vg.addColorStop(0,'rgba(255,220,120,0)');vg.addColorStop(1,'rgba(255,140,60,'+(slowMoGlow*.35).toFixed(2)+')');
        ctx.fillStyle=vg;ctx.fillRect(0,0,arena,arenaHeight);ctx.restore();
    }
    if(screen==='play'){
        const bn=g.board.filter(q=>q.s===1).length,wn=g.board.filter(q=>q.s===-1).length;
        const topCnt=flipped()?bn:wn,botCnt=flipped()?wn:bn,topBlk=flipped();
        for(const [cnt,yy,blk] of [[topCnt,26,topBlk],[botCnt,arenaHeight-26,!topBlk]]){
            for(let k=0;k<cnt;k++){
                ctx.fillStyle=blk?'#182220':'#f7f2e4';ctx.strokeStyle='#d4b16e';ctx.lineWidth=1.2;
                ctx.beginPath();ctx.arc(34+k*15,yy,5,0,Math.PI*2);ctx.fill();ctx.stroke();
            }
        }
    }
}
function wireFlick(){
    const c=document.querySelector('#board');c.style.touchAction='none';paintFlick();
    c.onpointerdown=e=>{
        if(rolling||g.end||(!g.duo&&g.side!==g.human))return;
        const q=flickPoint(e,c),p=g.board.find(p=>p.s===g.side&&Math.hypot(q.x-p.x,q.y-p.y)<=radius+12);
        if(p){joystickAim=null;joystickPointer=null;joystickStart=null;const knob=document.querySelector('.joystick-knob');if(knob)knob.style.transform='';selectedFlick=p;pull={p,...q,startX:q.x,startY:q.y,id:e.pointerId};c.setPointerCapture(e.pointerId);paintFlick();}
    };
    c.onpointermove=e=>{if(pull&&pull.id===e.pointerId){Object.assign(pull,flickPoint(e,c));paintFlick();}};
    c.onpointercancel=()=>{pull=null;paintFlick();};
    c.onpointerup=e=>{
        if(!pull||pull.id!==e.pointerId)return;
        const p=pull.p,q=flickPoint(e,c),dx=pull.startX-q.x,dy=pull.startY-q.y,d=Math.hypot(dx,dy);pull=null;
        if(d<36){flickStatus('알 선택됨 · 조이스틱을 뒤로 당겨 놓으세요.');paintFlick();return;}
        const speed=Math.min(19,d*.16);
        shoot(p,dx/d*speed,dy/d*speed);
    };
    wireJoystick();
}
function wireJoystick(){
    const pad=document.querySelector('#flick-joystick');
    if(!pad)return;
    const knob=pad.querySelector('.joystick-knob');
    const move=e=>{
        const r=pad.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
        const length=Math.hypot(dx,dy),scale=Math.min(1,48/(length||1));
        const x=dx*scale,y=dy*scale;
        const flipKnob=pad.closest('.opposite')?-1:1;
        knob.style.transform='translate('+(x*flipKnob)+'px,'+(y*flipKnob)+'px)';
        joystickAim={x,y};
        flickStatus('힘 '+Math.round(Math.hypot(x,y)/48*100)+'% · 점선 방향으로 발사');
        paintFlick();
        return {x,y};
    };
    pad.onpointerdown=e=>{
        if(!selectedFlick||rolling||g.end||(!g.duo&&g.side!==g.human)){
            flickStatus('먼저 판에서 내 알을 눌러 선택하세요.');return;
        }
        joystickPointer=e.pointerId;joystickStart={x:e.clientX,y:e.clientY};pad.setPointerCapture(e.pointerId);move(e);
    };
    pad.onpointermove=e=>{if(joystickPointer===e.pointerId)move(e);};
    pad.onpointercancel=()=>{joystickPointer=null;joystickStart=null;joystickAim=null;knob.style.transform='';paintFlick();};
    pad.onpointerup=e=>{
        if(joystickPointer!==e.pointerId)return;
        const {x,y}=move(e),length=Math.hypot(x,y),drag=Math.hypot(e.clientX-joystickStart.x,e.clientY-joystickStart.y);
        joystickPointer=null;joystickStart=null;
        if(length<18||drag<18){joystickAim=null;knob.style.transform='';paintFlick();return;}
        const direction=flipped()?1:-1,speed=Math.min(19,length/48*19);
        shoot(selectedFlick,direction*x/length*speed,direction*y/length*speed);
    };
}
function shoot(p,vx,vy){
    selectedFlick=null;joystickAim=null;
    const knob=document.querySelector('.joystick-knob');if(knob)knob.style.transform='';
    g.history.push(snapshot());p.vx=vx;p.vy=vy;rolling=true;
    if(typeof boardSfx!=='undefined')boardSfx.whoosh();
    flickStatus('돌이 멈추면 차례가 바뀝니다.');
    let prior=0,acc=0;
    function frame(time){
 if(!window.hanpanFrame(frame,time,'play')){animation=requestAnimationFrame(frame);return}
        const lastStone=g.board.some(p=>Math.hypot(p.vx,p.vy)>1&&Math.min(p.x,p.y,arena-p.x,arenaHeight-p.y)<65&&!g.board.some(q=>q!==p&&q.s===p.s));
        if(lastStone){
            slowMoGlow=Math.min(1,slowMoGlow+.12);
            if(time-lastSlowWhoosh>1200){lastSlowWhoosh=time;if(typeof boardSfx!=='undefined')boardSfx.whoosh();}
        }else slowMoGlow=Math.max(0,slowMoGlow-.08);
        acc+=(prior?Math.min(80,time-prior):16.7)*(lastStone?.38:1);prior=time;
        let motion=true;
        while(acc>=1000/60&&motion){motion=advance(g.board,4);acc-=1000/60;}
        paintFlick();
        if(motion){animation=requestAnimationFrame(frame);return;}
        rolling=false;slowMoGlow=0;
        const black=g.board.some(q=>q.s===1),white=g.board.some(q=>q.s===-1);
        if(!black||!white)g.end=black?'흑 승리':white?'백 승리':'무승부';
        g.side=-g.side;enter();
    }
    animation=requestAnimationFrame(frame);
}
function computerShot(){
    let best=null,score=-Infinity;
    for(const p of g.board.filter(q=>q.s===g.side))for(const target of g.board.filter(q=>q.s!==g.side)){
        const angle=Math.atan2(target.y-p.y,target.x-p.x);
        for(const offset of (g.level>=3?[-.05,0,.05]:[0]))for(const speed of [9,14,19]){
            const trial=g.board.map(q=>({...q})),stone=trial[g.board.indexOf(p)];
            const vx=speed*Math.cos(angle+offset),vy=speed*Math.sin(angle+offset);
            stone.vx=vx;stone.vy=vy;
            for(let i=0;i<370&&advance(trial,1);i++){}
            const value=trial.reduce((sum,q)=>sum+(q.s===g.side?1:-1)*(100+Math.min(q.x,arena-q.x,q.y,arenaHeight-q.y)*.04),0)+Math.random()*(4-g.level)*9;
            if(value>score){score=value;best=[p,vx,vy];}
        }
    }
    if(best)shoot(...best);
}
