const cape=(()=>{
const card=()=>collectionCard('capeLaunch','별빛 망토','고양이와 다섯 세계의 별을 되찾아요.','cape.open()',`<path fill="#ed4855" d="M46 46L8 69L55 65Z"/><path fill="#ffca78" d="M16 39L19 9L34 21H48L63 9L65 42Q60 63 40 61Q18 60 16 39Z"/><path stroke="#312839" d="M31 34v8M51 34v8M38 45h6"/>`).replace('종목 선택','모험 시작');
const worlds=[
['바람 초원','#438ac9','#ffdfaa','#628b97','#79e69c','#325461'],
['수정 동굴','#191738','#9969b5','#573e82','#76ede6','#302854'],
['눈꽃 산맥','#557bbb','#e7faff','#8bb5dc','#ffffff','#45628c'],
['밤 숲','#101738','#584695','#233963','#81f5c2','#16354a'],
['달빛 성채','#111738','#6964a4','#373569','#f4be73','#29253e']];
let root,c,g,raf,ac,mode,n,w,p,tiles,foes,shots,stars,box,end,cam,t,save,muted;
let cancelledUntil=0;
const held=new Map(),slideJumps=new Set();
function down(key){
 if(key===3&&slideJumps.size)return true;
 for(const value of held.values())if(key===value)return true;
 return false;
}
const $=id=>root.querySelector('#'+id);
const capes=[
 ['노을',0,'#ff7255','#dc3049','#76163b'],
 ['비취',3,'#93ffce','#1abc9e','#124667'],
 ['라벤더',9,'#edb5ff','#a05ce9','#432477'],
 ['빙하',18,'#ecffff','#6fc6ff','#2144a4'],
 ['수호자',36,'#ffd3a1','#273861','#080b25'],
 ['태양',60,'#fff5a1','#ffad20','#bc451e'],
 ['은하',90,'#fff7fc','#f88cdc','#533ab7']
];
const totalPaws=()=>Object.values(save.medals||{}).reduce((sum,m)=>sum+pawCount(m),0);
const costume=()=>capes[save.costume]||capes[0];
function settings(el,add){
 const details=document.createElement('details');
 details.className='options';
 details.innerHTML='<summary>망토 옷장 · 소리 · 연출</summary><div class="swatches"></div><div class="caption"></div>';
 const row=details.querySelector('.swatches'),caption=details.querySelector('.caption');
 const owned=totalPaws();
 function render(){
   row.replaceChildren();
   capes.forEach(([name,need,light,base,dark],i)=>{
     const locked=owned<need;
     const item=add(locked?String(need):i===save.costume?'✓':'',()=>{
       if(locked){caption.textContent=name+' 망토 · 발바닥 '+(need-owned)+'개 더 모으기';return}
       save.costume=i;persist();render();
       const cover=$('cover');
       if(cover)cover.querySelector('canvas').replaceWith(makeBanner());
       if(mode==='pause'){draw();$('secret').hidden=true}
     },row);
     item.style.background='linear-gradient(145deg,'+light+','+base+' 45%,'+dark+')';
     item.setAttribute('aria-label',name+' 망토 · 발바닥 '+need+'개');
     item.setAttribute('aria-pressed',String(save.costume===i));
     item.classList.toggle('locked',locked);
   });
   caption.textContent=costume()[0]+' 망토 장착 중 · 황금 발바닥 '+owned+'/90';
 }
 render();
 for(const [key,label] of [['musicLevel','배경음악'],['fxLevel','효과음']]){
   const line=document.createElement('label');
   line.innerHTML=label+'<input type="range" min="0" max="100" step="5"><output></output>';
   const range=line.querySelector('input'),out=line.querySelector('output');
   range.value=save[key];out.value=range.value;
   range.oninput=()=>{save[key]=+range.value;out.value=range.value;if(deck)deck.volume=volume()};
   range.onchange=()=>{persist();tone(770)};
   details.append(line);
 }
 const toggle=add('',()=>{save.calm=!save.calm;persist();refresh()},details);
 function refresh(){toggle.textContent='화면 효과 줄이기 '+(save.calm?'켬':'끔');root.classList.toggle('calm',save.calm)}
 refresh();el.append(details);
}
function resultScreen(el,state){
 const win=state==='win',pause=state==='pause',stage=lessons[n-1][0];
 const hero=layer(330,101,()=>{
   rect(0,0,330,101,gradient(0,101,w[1],w[2],w[3]));
   glow(60,42,60,'#fffbb88c');oval(60,42,29,29,'#ffeeaf');
   for(let j=0;j<45;j++)rect((j*79)%330,(j*43)%94,1.3,1.3,cream);
   for(let j=0;j<10;j++)poly([j*47-60,101,j*47,64+18*Math.sin(j*13),j*47+60,101],w[5]);
   rect(0,0,330,101,'#16143940');
   g.save();g.translate(68,91);g.scale(2,2);
   cat({x:0,y:0,power:p.power,dir:1,v:win?3:0,grace:win?0:6,u:0,changed:-100});g.restore();
   if(win)for(let j=0;j<10;j++)spark(12+j*11,12+j*17%24,gold);
   text('WORLD  '+(region+1)+'    /    '+String(n).padStart(2,'0'),135,30,11,'#ffedaa');
   text(win?n===30?'모험 완료!':'별문 통과':pause?'잠깐 쉬기':'다시 일어날 시간',134,59,21);
   text(stage,136,82,13);
 });
 el.replaceChildren(hero);hero.className='resultArt';
 const summary=document.createElement('section');
 summary.className='report';
 const progress=Math.min(100,Math.floor(100*p.x/end));
 const best=save.best[n]||0;
 const cells=win?[['획득 점수',p.score+bonus],['깃대 보너스','+'+bonus],['완주 시간',((t+p.extra)/60).toFixed(1)+'초']]:
 [['진행률',progress+'%'],['남은 목숨','♥ '+save.lives],['저장 깃발',checkpoint?checkpoint.index+'/'+flags.length:'출발점']];
 summary.innerHTML='<div class="stats">'+cells.map(([label,value])=>'<div>'+label+'<strong>'+value+'</strong></div>').join('')+'</div>';
 const line=document.createElement('p');
 if(win){
   line.textContent=[p.newBest?'최고 점수 달성':'최고 '+best+'점',p.newTime?'최단 시간 달성':'',p.clean?'무피격':''].filter(Boolean).join(' · ');
   const stamp=document.createElement('div');stamp.className='stamps';
   for(const a of p.paws){
     const mark=layer(36,30,()=>{g.globalAlpha=a.taken?1:.22;paw(18,16,1.35)});
     stamp.append(mark);
   }
   stamp.setAttribute('aria-label','이번 도전 발바닥 '+p.paws.filter(a=>a.taken).length+'개');
   summary.append(stamp);
   if(p.reward)line.textContent+=' · '+p.reward+' 망토 해제!';
 }else line.textContent=pause?objective():reason.split(' · ')[0];
 summary.append(line);el.append(summary);
}
function effects(){
 if(save.calm)return;
 for(const e of flashes){
   const k=(t-e.time)/e.life;
   g.save();g.globalAlpha=1-k*k;
   if(e.label){
     g.font='bold 12px system-ui';g.textAlign='center';g.lineWidth=3;g.strokeStyle=ink;
     const y=e.y-17*k;g.strokeText(e.label,e.x,y);text(e.label,e.x,y,12,e.color);
   }else if(e.dust){
     for(const side of [-1,1])for(let i=0;i<3;i++)oval(e.x+side*(7+k*(11+i*4)),e.y-2-k*(3+i*3),4-i,2,e.color);
   }else{
     oval(e.x,e.y,8+24*k,8+24*k,null,e.color,2.4*(1-k));
     for(let i=0;i<7;i++)spark(e.x+Math.sin(i*tau/7)*(12+20*k),e.y+Math.cos(i*tau/7)*(12+20*k),e.color);
   }
   g.restore();
 }
}
let flashes=[];
function pulse(x,y,color,label='',dust=false){
 if(save.calm)return;
 flashes.push({x,y,color,label,time:t,life:label?42:dust?14:19,dust});
 if(flashes.length>16)flashes.shift();
}
const volume=()=>Math.min(1,(track===8?.65:.46)*save.musicLevel/75);
 function makeBanner(){return layer(330,92,()=>{
 rect(0,0,330,92,gradient(0,92,'#191f56','#63569b','#ee9674'));
 glow(72,41,90,'#ffd68f88');oval(72,40,34,34,'#ffeab9');
 for(let i=0;i<52;i++)rect(i*73%330,i*37%90,1.3,1.3,cream);
 for(let i=0;i<13;i++){
 const x=i*28;
 poly([x-29,92,x,64+14*Math.sin(i),x+39,92],'#373568')
 }
 rect(0,0,330,92,'#19153036');glow(239,49,140,'#161338ef');
 g.save();g.translate(85,83);g.scale(2.55,2.55);
 cat({x:0,y:0,power:0,dir:1,grace:6,v:2.5,inv:0,changed:-100});g.restore();
 for(let j=0;j<5;j++)spark(17+j*29,14+j*15%30,cream);
 });
}
function open(){
 if(root)return;
 root=document.createElement('div');root.id='cape';document.body.append(root);
 root.innerHTML=`<style>
 #cape{position:fixed;inset:0;z-index:9999;background:radial-gradient(ellipse at 50% 10%,#2b3161 0,#151730 52%,#090a18 100%);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:max(10px,env(safe-area-inset-top)) 0 max(12px,env(safe-area-inset-bottom));color:#fff1cc;font:bold 15px system-ui;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
 #cape::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(1.5px 1.5px at 14% 12%,#ffffff88,transparent),radial-gradient(1.2px 1.2px at 82% 18%,#ffebaa77,transparent),radial-gradient(1.5px 1.5px at 26% 86%,#9cf5ff66,transparent),radial-gradient(1.2px 1.2px at 78% 84%,#ffffff66,transparent),radial-gradient(1px 1px at 90% 42%,#ffdca255,transparent),radial-gradient(1px 1px at 8% 58%,#c6d8ff66,transparent)}
 #cape button{display:block;flex:none;min-width:0;margin:0;padding:10px;border:1px solid #ffffff38;border-radius:15px;background:#343758;color:#fff4d5;font:bold 15px system-ui;box-shadow:0 4px #090b1c;touch-action:none}
 #cape button:active:not(footer button),#cape button.on{background:#725580;transform:translateY(3px)}
 #cape nav,#cape footer{position:relative;z-index:1;width:min(96%,540px);display:flex;align-items:center;justify-content:space-between;gap:5px;margin:4px auto}
 #cape .screenWrap{position:relative;z-index:1;width:min(96vw,62vh,540px);padding:6px;border-radius:20px;background:linear-gradient(155deg,#3e4370,#1c1f3c 55%,#121329);border:1px solid #a8b4f544;box-shadow:inset 0 1px #ffffff30,inset 0 -3px 8px #08091a,0 16px 38px #03030faa}
 #cape canvas{display:block;width:100%;height:auto;image-rendering:auto;border-radius:14px;box-shadow:inset 0 0 0 1px #0006}
 #cape footer button{width:23%;white-space:pre-line;padding:3px;height:min(12vh,90px);font-size:19px;border-radius:28px}
 #cape footer button:last-child{position:relative;width:28%;height:min(14.5vh,110px);font-size:21px}
 #cape footer button:last-child::after{content:"";position:absolute;inset:-8px -6px -9px -4px}
 #cape footer button:last-child,#cape .go{background:#ffbf61;color:#351f31}
 #cape footer button:nth-child(2){margin-left:auto;background:#b13d5b}
 #cape #panel{position:absolute;z-index:4;top:50%;left:50%;transform:translate(-50%,-50%);width:min(92%,410px);max-height:94%;overflow:auto;touch-action:pan-y;text-align:center;background:#16192f;border:2px solid #f6d79977;padding:20px;border-radius:24px;box-shadow:0 16px 50px #09091888}
 #cape #secret{position:absolute;z-index:2;top:14px;right:14px;padding:5px 9px;font-size:13px;min-height:36px;background:#52408f;border-color:#ffd275}
 #cape #secret[hidden]{display:none}
 #cape #cover{position:relative;isolation:isolate;overflow:hidden;border:1px solid #ffdda655;border-radius:16px;min-height:82px;display:flex;align-items:center;justify-content:flex-end;padding-right:8%}
 #cape #cover canvas{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
 #cape #cover h2{margin:0;font-size:clamp(22px,7vw,30px);text-shadow:0 2px 4px #140f30}
 #cape #cover small{display:block;font:bold 10px system-ui;letter-spacing:3px;color:#ffeacc}
 #cape #panel{background:linear-gradient(160deg,#29294b,#14172e 60%);padding:16px}
 #cape footer button{background:linear-gradient(#484972,#2d3156);box-shadow:inset 0 2px #ffffff26,0 5px #070919}
 #cape footer button:last-child,#cape #panel button.go{background:linear-gradient(#ffdc8c,#ffae51);border-color:#ffdfaa}
 #cape #stick{position:relative;width:min(42vw,19vh,152px);height:min(42vw,19vh,152px);border-radius:50%;background:radial-gradient(circle,#14152e 25%,#35385d 67%,#59618b);border:2px solid #878fb9;box-shadow:inset 0 3px 10px #11122a,0 5px #090b1c;transform:none}
 #stick span,#stick i{position:absolute;pointer-events:none;left:50%;top:50%;translate:-50% -50%;color:#d6defc;line-height:1;font-size:min(4vw,2.5vh,18px)}
 #stick i{width:44%;height:44%;border-radius:50%;background:radial-gradient(circle at 35% 25%,#fff1ba,#ffb641 65%,#c36a22);box-shadow:0 4px 8px #101125aa,inset 0 0 0 2px #fff6}
 #cape footer button.on{box-shadow:inset 0 2px 9px #100529aa,0 1px #090b1c}
 #cape #islands{position:relative;width:100%;aspect-ratio:330/174;border-radius:15px;overflow:hidden;border:1px solid #ffebb833;box-shadow:inset 0 0 18px #08122866}
 #cape #islands canvas{width:100%;height:100%;border-radius:0;box-shadow:none}
 #cape #islands button{position:absolute;transform:translate(-50%,-50%);width:42px;height:42px;min-height:0;border-radius:50%;padding:0;border:2px solid #fff1c6;box-shadow:0 3px 0 #17182f}
 #cape #islands button.go{outline:3px solid #ffcf6790}
 #cape #islands button::after{content:attr(data-done);position:absolute;right:-8px;top:-9px;color:#ffe170;text-shadow:1px 1px 2px #20102b}
 #cape #mission{font:13px/1.65 system-ui;color:#eadac9;margin:9px 0}
 #cape #mission b{font-size:16px;color:#90f4d5}
 #cape summary{font-size:13px;padding:12px 0 0;color:#f3dbb1}
 #cape #panel{touch-action:pan-y}
 #cape #panel *{touch-action:pan-y}
 #cape h2{font:bold 29px system-ui;color:#ffda82;margin:6px auto}
 #cape p{font:14px/1.65 system-ui;color:#eee4d7;margin:12px auto}
 #cape #panel>button{width:100%;margin-top:10px}
 #cape #islands button:disabled{opacity:.87;color:#b7bcce;background:#2d344a}
 #cape #panel.cleared{animation:revealCape .38s ease-out}
 @keyframes revealCape{from{opacity:.3;transform:translate(-50%,-44%) scale(.94)}to{opacity:1;transform:translate(-50%,-50%)}}
 #cape #atlas{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;color:#8ee6d6}
 #cape #atlas button{padding:5px 14px}
 #cape button:disabled{opacity:.57}
 #cape:has(#panel:not([hidden]))>nav,#cape:has(#panel:not([hidden]))>footer{visibility:hidden}
 #cape #panel{border:1px solid #abaee657;box-shadow:0 22px 75px #08051bdd,0 0 0 120vmax #0c0c20aa;scrollbar-width:none}
 #cape #panel .resultArt{width:100%;border-radius:15px;border:1px solid #fff3}
 #cape .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:14px 0}
 #cape .stats div{border-radius:12px;background:#11152e;padding:11px 0;font:12px system-ui;color:#c7cbe4}
 #cape .stats strong{display:block;margin-top:5px;color:#ffda87;font:bold 18px system-ui}
 #cape .stamps,#cape .swatches{display:flex;justify-content:center;gap:6px}
 #cape .stamps canvas{width:39px;height:33px;animation:stamp .38s backwards}
 #cape .stamps canvas:nth-child(2){animation-delay:.12s}
 #cape .stamps canvas:nth-child(3){animation-delay:.24s}
 @keyframes stamp{from{transform:scale(.45) rotate(-20deg);opacity:0}}
 #cape .report p{color:#96ebd7;margin-bottom:5px}
 #cape .options summary{padding:14px 0}
 #cape .swatches button{width:12%;height:37px;padding:0;font-size:13px;border-radius:12px;text-shadow:0 1px 3px #000}
 #cape .swatches button[aria-pressed=true]{outline:2px solid #ffdd96}
 #cape .swatches .locked{opacity:.64}
 #cape .caption{font:13px system-ui;margin:12px 0;color:#ffd794}
 #cape .options label{display:grid;grid-template-columns:65px 1fr 32px;align-items:center;gap:6px;font-size:13px}
 #cape #panel input{width:100%;height:34px;accent-color:#ffcc74;touch-action:none}
 #cape.calm #panel,#cape.calm .stamps canvas{animation:none}
 #cape #panel button[hidden]{display:none}
 #cape #panel .options label{background:#10152e;border:0;padding:3px 9px;margin-top:6px;border-radius:10px;color:#dedff8}
 #cape #panel .options input{padding:0;margin:0}
 #cape #panel .options button:not(.swatches button){font-size:13px;margin:10px auto}
 #cape #panel .resultArt{box-shadow:0 5px 17px #10112b}
 #cape #panel .resume{border-color:#8fe4cf;color:#a6ffe9;background:#163945}
 #cape #mission{padding:9px;border-radius:14px;background:#12142d}
 #cape #islands button.go{animation:halo 2s infinite alternate}
 @keyframes halo{to{box-shadow:0 0 17px 4px #ffd483bd}}
 #cape.calm #islands button.go{animation:none}
 </style><nav><button id="exit">목록</button><span id="stage"></span><button id="audio">소리 켬</button><button id="pause">Ⅱ</button></nav>
 <div class="screenWrap"><button id="secret" hidden>비밀방 입장</button><canvas width="960" height="960"></canvas></div><footer><button id="stick" aria-label="이동 조이스틱"><span style="left:12%">◀</span><span style="left:88%">▶</span><span style="top:12%">▲</span><span style="top:88%">▼</span><i></i></button><button>불꽃</button><button>점프</button></footer><div id="panel"></div>`;
 c=root.querySelector('canvas');g=c.getContext('2d');g.scale(3,3);g.imageSmoothingEnabled=true;
 const cpBgs=[0,1,2,3,4].map(i=>{const im=new Image();im.src='cp-bg-'+i+'.webp';return im});
 window._cpBgs=cpBgs;
 let rawSave={};
 try{const parsed=JSON.parse(localStorage.getItem('cape1')||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))rawSave=parsed}catch{}
 save={at:1,best:{},...rawSave};
 if(!Number.isFinite(save.at)||save.at<1)save.at=1;
 if(!save.best||typeof save.best!=='object'||Array.isArray(save.best))save.best={};
 save.musicLevel??=75;save.fxLevel??=75;save.costume??=0;
 save.calm??=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 save.flags510??={};
 save.lives??=3;save.stars??=0;
 $('secret').onclick=()=>room?leaveRoom():openRoom();
 muted=!!save.mute;
 const sound=()=>$('audio').textContent=muted?'소리 끔':'소리 켬';
 sound();$('audio').onclick=()=>{muted=!muted;sound();persist();scoreMusic()};
 $('exit').onclick=back;$('pause').onclick=()=>{if(mode==='play')panel('pause')};
 root.oncontextmenu=e=>e.preventDefault();
 const controls=root.querySelectorAll('footer button');
 const stick=$('stick'),knob=stick.querySelector('i');
 const sync=()=>controls.forEach((button,key)=>button.classList.toggle('on',key?down(key+1):held.has(stick.pointer)));
 function steer(e){
   if(stick.pointer!==e.pointerId||!held.has(e.pointerId))return;
   const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
   const distance=Math.hypot(x,y),scale=Math.min(1,r.width*.29/(distance||1));
   knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)';
   const key=distance<r.width*.09?-1:Math.abs(x)>=Math.abs(y)?(x<0?0:1):(y<0?4:5);
   held.set(e.pointerId,key);
   sync();
 }
 stick.onpointermove=steer;
 controls.forEach((b,index)=>{
   const i=index+1;
   b.onpointerdown=e=>{
     e.preventDefault();
     if(mode!=='play')return;
     if(b===stick&&stick.pointer!=null)return;
     try{b.setPointerCapture(e.pointerId)}catch{}
     held.set(e.pointerId,i);
     if(b===stick){stick.pointer=e.pointerId;steer(e);return}
     if(i===3){p.buffer=8;p.pressY=e.clientY}
     sync();
   };
   // Keep capture on the original button. Vertical thumb drift never triggers an action key.
   // Roll the running thumb to jump, then back to rearm without losing speed.
   if(i===2)b.onpointermove=e=>{
     const id=e.pointerId;
     if(held.get(id)!==2)return;
     const rect=controls[2].getBoundingClientRect();
     if(slideJumps.has(id)){
       if(e.clientX<rect.left-6){slideJumps.delete(id);sync()}
     }else if(e.clientX>rect.left+6&&e.clientX<rect.right+10&&e.clientY>rect.top-12&&e.clientY<rect.bottom+12){
       slideJumps.add(id);p.buffer=8;sync();
     }
   };
   if(i===3)b.onpointermove=e=>{
    if(held.get(e.pointerId)!==3||room||p.grace>0||e.clientY-p.pressY<=22)return;
   p.pressY=Infinity; // Consume the swipe until the next press.
   if(!p.power){notify('달버섯으로 성장하면 내리찍을 수 있어요');return}
   p.slam=true;p.u=13;p.buffer=0;
 };
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{
     if(e.type==='pointercancel'&&held.has(e.pointerId))cancelledUntil=performance.now()+450;
     if(stick.pointer===e.pointerId){stick.pointer=null;knob.style.transform=''}
     slideJumps.delete(e.pointerId);
     if(held.delete(e.pointerId))sync();
   };
 });
 document.addEventListener('visibilitychange',hide);window.addEventListener('hanpanPause',hide);
 load(Math.min(save.at,30));draw();panel('map');loop(performance.now());
}
function releaseControls(){if(p)p.runHold=0;cancelledUntil=0;held.clear();slideJumps.clear();$('stick').pointer=null;$('stick').querySelector('i').style.transform='';root.querySelectorAll('footer .on').forEach(b=>b.classList.remove('on'))}
function hide(e){const away=document.hidden||e?.type==='hanpanPause';if(away&&mode==='play')panel('pause');else if(away)deck?.pause()}
let adventure=null;function persist(){if(adventure)return;save.mute=muted;try{localStorage.setItem('cape1',JSON.stringify(save))}catch{}}
// Android may cancel the control pointers before delivering an edge swipe as Back.
function systemBack(){
 if(mode==="play"&&(held.size||performance.now()<cancelledUntil))return true;
 return back();
}
function back(){
 if(!root)return false;
 if(room&&mode==='play')leaveRoom();
 else if(mode==='play')panel('pause');
 else if(mode!=='map')panel('map');
 else{cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',hide);window.removeEventListener('hanpanPause',hide);if(deck){deck.pause();deck.removeAttribute('src');deck.load();deck=null;track=-1}root.remove();root=null;fireButton=null;landscape=null;c=g=null;if(ac)ac.close().catch(()=>{});ac=null;home()}
 return true;
}
// One local media stream. Resume the world theme at the last playback position after a detour.
let deck,track=-1,resumeAt=0,retryMusicAt=0;
function scoreMusic(){
 const wanted=mode==='win'?8:mode!=='play'?-1:room?6:p.shine>t?7:
   n%6===0&&p.x>end-425&&foes[foes.length-1].hp>0?5:region;
 if(!hub.sound()||muted||wanted<0||document.hidden){
   if(deck&&!deck.paused)deck.pause();
   return;
 }
 if(!deck)deck=new Audio();
 if(track===wanted&&(deck.error||performance.now()<retryMusicAt))return;
 if(track===wanted&&!deck.paused)return;
 if(track!==wanted){
   if(track===region)resumeAt=deck.currentTime||0;
   deck.src='music/'+wanted+'.ogg';
   deck.loop=wanted!==8;
   const targetVol=Math.min(1,(wanted===8?.65:.46)*save.musicLevel/75);
   deck.volume=Math.min(targetVol,.08);
   let stepV=0;const fadeId=setInterval(()=>{if(!deck||track!==wanted||deck.paused||++stepV>=10){if(deck&&track===wanted)deck.volume=targetVol;clearInterval(fadeId);return}deck.volume=Math.min(targetVol,targetVol*stepV/10)},45);
   if(wanted===region&&resumeAt)deck.currentTime=resumeAt;
   track=wanted;
 }
 if(deck.ended&&wanted===8)return;
 retryMusicAt=0;
 deck.play().catch(error=>{
   if(error.name!=='AbortError'&&track===wanted)retryMusicAt=performance.now()+1500;
 });
}
let cpNoise=null;
function splashSfx(){
 if(!hub.sound()||!ac||muted||!save.fxLevel)return;
 try{
  if(!cpNoise){cpNoise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const ch=cpNoise.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1}
  const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),gn=ac.createGain(),now=ac.currentTime;
  s.buffer=cpNoise;fl.type='bandpass';fl.frequency.setValueAtTime(1100,now);fl.frequency.exponentialRampToValueAtTime(340,now+.22);
  gn.gain.setValueAtTime(.14*save.fxLevel/75,now);gn.gain.exponentialRampToValueAtTime(.0001,now+.26);
  s.connect(fl).connect(gn).connect(ac.destination);s.start(now,Math.random()*.2,.28);
 }catch{}
}
function tone(hz,len=.1,type='square'){
 if(!hub.sound())return;
 if(!ac||muted||!save.fxLevel)return;
 const at=ac.currentTime,bright=hz>=800;
 const length=Math.min(.55,len*(bright?1.8:1.25));
 const layers=bright?[1,2.01,3.02]:[1,.5];
 layers.forEach((factor,i)=>{
   const o=ac.createOscillator(),v=ac.createGain(),start=at+i*.009;
   o.type=i||bright?'sine':type==='square'?'triangle':type;
   o.frequency.setValueAtTime(hz*factor,start);
   const glide=hz===590||hz===770?1.45:hz<300?.45:bright?1:.86;
   o.frequency.exponentialRampToValueAtTime(hz*factor*glide,start+length*.7);
   v.gain.setValueAtTime(0,start);
   v.gain.linearRampToValueAtTime((bright?.075:.1)*save.fxLevel/75/(1+i*1.9),start+.006);
   v.gain.exponentialRampToValueAtTime(.0001,start+length);
   o.connect(v);v.connect(ac.destination);o.start(start);o.stop(start+length+.01);
 });
}
function play(i){
 if(i){if(!save.lives)save.lives=3;save.lastStage=i;delete save.flags510[i];load(i);persist()}
 try{if(!ac)ac=new AudioContext();ac.resume()}catch{}
 acc=0;mode='play';scoreMusic();$('panel').hidden=true;last=performance.now();
}
function panel(state){
 mode=state;scoreMusic();$('secret').hidden=true;releaseControls();
 const map=state==='map',win=state==='win',paused=state==='pause';
 const el=$('panel');el.hidden=false;el.scrollTop=0;el.classList.toggle('cleared',win);
 if(map)el.innerHTML='<h2>별빛 망토</h2><p>♥ '+save.lives+'　★ '+save.stars+'/100　·　황금 발바닥 '+totalPaws()+'/90</p>';
 const add=(label,fn,parent=el,hot=false)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;if(hot)b.className='go';parent.append(b);return b};
 if(map){
 if(adventure){save=adventure;adventure=null;persist();return panel('map')}
 const title=el.querySelector('h2');
 const cover=document.createElement('div');cover.id='cover';title.before(cover);cover.append(title);
 title.insertAdjacentHTML('beforeend','<small>STAR CAPE</small>');
 cover.prepend(makeBanner());
 let selected=Math.min(30,save.at,save.lastStage||save.at),chapter=Math.floor((selected-1)/6);
 const atlas=document.createElement('div');atlas.id='atlas';el.append(atlas);
 const grid=document.createElement('div');grid.id='islands';el.append(grid);
 const info=document.createElement('div');info.id='mission';el.append(info);
 const resume=add('',()=>{
   const snapshot=save.flags510[selected];
   if(!snapshot)return;
   n=selected;save.lastStage=n;checkpoint=snapshot;banked=snapshot.credit;retry();persist();
 },el);
 resume.className='resume';
 const go=add('출발',()=>play(selected),el,true);
 const show=()=>{
 atlas.replaceChildren();grid.replaceChildren();
 add('◀',()=>{chapter--;selected=Math.min(save.at,chapter*6+6);show()},atlas).disabled=chapter===0;
 atlas.append((chapter+1)+' · '+worlds[chapter][0]);
 add('▶',()=>{chapter++;selected=Math.min(save.at,chapter*6+1);show()},atlas).disabled=chapter===4;
 const points=[[42,136],[135,112],[242,134],[277,51],[167,30],[59,42]];
 grid.append(layer(330,174,()=>{
 const colors=worlds[chapter];
 rect(0,0,330,174,gradient(0,175,colors[1],colors[3],colors[5]));
 for(let i=0;i<36;i++){
  const wx=(i*79+18)%324,wy=(i*47+12)%166;
  g.strokeStyle='#ffffff2b';g.lineWidth=1;g.beginPath();g.arc(wx,wy,6+i%4*2,Math.PI*1.12,Math.PI*1.88);g.stroke();
 }
 for(const [x,y] of points){
  oval(x,y+4,46,29,'#c8ffff24');
  oval(x,y+3,42,26,'#ffffff38');
  oval(x,y+6,39,25,colors[5],ink);oval(x,y,40,24,colors[3],cream,.7);
  oval(x,y-3,36,20,colors[4]);
  oval(x-9,y-8,11,5,'#ffffff1f');
 }
 for(let i=0;i<points.length-1;i++){
  const [x1,y1]=points[i],[x2,y2]=points[i+1];
  const mx=(x1+x2)/2,my=(y1+y2)/2+(i%2?12:-14);
  const open=chapter*6+i+1<save.at;
  for(const [col,w,dash] of [['#251b35aa',7,[]],[open?'#b58a64':'#475274',4.5,[]],[open?cream:'#9db1d6aa',1.5,[3,5]]]){
   g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(mx,my,x2,y2);
   g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.setLineDash(dash);g.stroke();
  }
  g.setLineDash([]);
 }
 const islets=[[92,82],[184,78],[285,96],[20,88]];
 for(let k=0;k<islets.length;k++){
  const [ix,iy]=islets[k];
  oval(ix,iy+6,17,7,'#ffffff2e');oval(ix,iy+5,14,6,colors[5]);oval(ix,iy+3,12,4.5,colors[4]);
  if(chapter===1||chapter===2){
   crystal(ix-3,iy+4,15,5,colors[4]);crystal(ix+5,iy+4,10,3.5,cream);
  }else{
   for(const dx of [-5,4]){
    const ty=iy+(dx<0?0:1);
    rect(ix+dx-1,ty-2,2.5,7,'#503942');
    poly([ix+dx-7,ty-1,ix+dx,ty-11,ix+dx+7,ty-1],colors[5],ink,.6);
    poly([ix+dx-5.5,ty-6,ix+dx,ty-14,ix+dx+5.5,ty-6],colors[4]);
   }
  }
 }
 for(const [cx,cy,cw] of [[104,18,16],[228,160,20],[302,140,14]]){
  oval(cx,cy,cw,6,'#ffffff3a');oval(cx-6,cy-2,cw*.55,5,'#ffffff44');oval(cx+6,cy-1,cw*.45,4.5,'#ffffff38');
 }
 }));
 for(let k=0;k<6;k++){
 const j=chapter*6+k+1;
 const node=add(String(j),()=>{selected=j;show()},grid,j===selected);
 node.style.left=points[k][0]/3.3+'%';node.style.top=points[k][1]/1.74+'%';
 node.disabled=j>save.at;
 node.setAttribute('aria-label',j+'단계 '+lessons[j-1][0]);
 if(save.best[j]!=null)node.dataset.done='★';else if(k===5)node.dataset.done='♛';
 }
 const accessible=selected>chapter*6;
 go.disabled=!accessible;
 const snap=accessible&&save.lives&&save.flags510[selected];
 resume.hidden=!snap;
 if(snap)resume.textContent='⚑  깃발 '+snap.index+'에서 이어하기';
 if(!accessible){info.textContent='앞 월드의 보스를 쓰러뜨리면 열려요';go.textContent='잠긴 월드';return}
 const r=record(selected),count=pawCount(r),score=Number(save.best[selected]!=null)+count+Number(!!r.clean)+Number(!!r.room);
 info.innerHTML='<b>'+selected+' · '+lessons[selected-1][0]+'　'+Math.round(score/6*100)+'%</b><br>'+lessons[selected-1][1]+'<br>발바닥 '+count+'/3　'+(r.clean?'✓':'○')+' 무피격　'+(r.room?'✓':'○')+' 비밀방 · '+(r.gem?'◆':'◇')+' 보석<br>최고 '+(save.best[selected]??'–')+'점　최단 '+(r.time?(r.time/60).toFixed(1)+'초':'–');
 go.textContent=selected+(snap?'단계 처음부터':'단계 시작');
 };
 show();
 if(save.at>6)add('☾  달빛 왕관길 · '+(save.moonBest||0)+'점',()=>{
   adventure=save;save=JSON.parse(JSON.stringify(save));save.lives=3;play(6)
 });
 settings(el,add);
 const help=document.createElement('details');
 help.innerHTML='<summary>조작과 아이템 안내</summary><p>방향키를 누른 채 좌우로 밀어 방향을 바꿔요.<br>달리기 버튼을 꾹 누르고 이동하면 달려요. 성장 후 달리다가 ↓로 미끄러져요.<br>달리기에서 점프로 손가락을 밀면 속도를 유지해요. 다시 왕복하면 2단 점프!<br>푸른 문 앞에서 ↑로 탑 지름길 진입 · 푸른 바람 위에서 상승<br>점프는 길게 누르면 높게, 두 번 누르면 2단 점프!<br>벽에 닿으면 점프 · 성장 후 점프 버튼을 아래로 밀면 벽돌 한 칸 격파<br>버섯으로 성장 · 불씨 열매로 불꽃 발사<br>보라색 깃털은 점프를 누르고 활강해요.<br>얼음과 번개는 공격 버튼으로 발사해요.<br>별 100개마다 목숨 +1 · 달 벽돌에 비밀방</p>';
 el.append(help);
 add('목록',back);
 }else{
 resultScreen(el,state);
 if(state==='lost'&&checkpoint&&save.lives>0)add('깃발 '+checkpoint.index+'에서 계속',retry,el,true);
 add(paused?'계속하기':win&&!adventure&&n<30?'다음 단계':'다시 도전',()=>play(paused?0:win&&!adventure&&n<30?n+1:n),el,true);
 add('단계 선택',()=>panel('map'));
 if(paused){
   if(checkpoint)add('깃발 '+checkpoint.index+'부터 다시 시작',retry);
   add('단계 처음부터 다시 시작',()=>play(n));
   settings(el,add);
 }
 if(paused&&navigator.vibrate){
 const toggle=add('',()=>{save.haptic=!save.haptic;persist();vibrate(15);label()});
 const label=()=>toggle.textContent='진동 '+(save.haptic?'켬':'끔');label();
 }
 }
}
// Each word is a leg between safe camps. Symbols select terrain and encounters.
// Each row is a separate journey. Spaces are camps, not a repeated room template.
// + / - change altitude permanently. ^ / _ are steep tower steps.
// B cache, Y pyramid, G gold, ! fuse, ? ghost, V vine, S switch,
// C brittle, M shuttle, N narrow, R wall, k key, W water, Q shell, Z spikes.
const journeys=[
 ['새싹 벽돌길','산책','금빛 벽돌은 여러 번 쳐 보세요','e',"/GeB\\\\Q r+b-/Ye G!Hf"],
 ['등딱지 공방','별 수집','벽돌 위의 적을 아래에서 쳐 보세요','q',"QeQ=QbQ B!QYQG QZ=Q!Qr"],
 ['바람꽃 사다리','활공','덩굴과 바람을 타고 나무 위로 올라요','b',"VJ^^bV J+V^M+ bJ+P^V Jf^r"],
 ['두 갈래 언덕','갈림길','스위치를 쳐서 지름길을 여세요','z',"SrHN?N SHrZHNS H?QrgSr"],
 ['구름 위 급행열차','비행선','화살표를 따라 객차 지붕을 건너세요','f',"==f=m=bJ ===Pmf= JD==A=Lf"],
 ['숲의 돌격대','왕관전','멧돼지가 벽에 부딪힐 때가 기회예요','q',"eQG/YQ\\\\Z b!JQGfQ =SK!PH"],
 ['푸른 지하수로','잠수','물속에서 점프를 반복해 헤엄쳐요','w',"W-WW+J NW+H-WW WQJW+fW"],
 ['폭파 갱도','폭파','폭탄 벽돌에 불을 붙여 길을 열어요','c',"!B!===C =Q!CX= !bD=!=XC"],
 ['가라앉은 도시','잠수','수면의 별과 물속 보물을 찾아요','w',"_WW_WN WJW+WW+H _W_JW=W"],
 ['수정 수직탑','등반','좁은 계단과 승강기를 타고 올라요','m',"J^^LJ^^ R^V^J+L J^b^LJ^^"],
 ['빛 없는 미로','열쇠','금빛 열쇠를 챙겨 출구를 열어요','s',"N?RNSr H?NSkRN ?BNSYHs"],
 ['거미의 둥지','왕관전','거미줄을 피하고 내려온 거미를 밟아요','w',"WXJWW- XTWcW+J S!KQ=Wf"],
 ['빙판 질주','질주','미끄러운 빙판과 내리막에서는 미리 제동해요','i',"i\\\\i\\\\iD i/i/YiiD i\\\\iD\\\\ii"],
 ['빙벽 너머','활공','벽에 닿을 때 다시 점프해요','b',"V^J^RM b^L^VJ+ M^b^Rf"],
 ['유빙 조각','낙석','금 간 벽돌은 밟으면 떨어져요','c',"cCmcLC cccXMcC JmCLcXc"],
 ['눈보라 능선','역풍','맞바람 속에서 덩굴과 날개를 활용해요','i',"iVMJf=/ i+JfMV iQHf=JMi"],
 ['빙하 협곡','하강','아래쪽 착지 지점을 확인하세요','m',"_i_C__i _b_W__W _JWi__W"],
 ['얼음 갑옷','왕관전','얼음 갑옷부터 깨야 해요','i',"i!KgiQY =iTWif CiZScPi iKQTGi"],
 ['달의 정원','갈림길','달리다가 ↓로 낮은 터널에 미끄러져요','g',"NrHN?N SrHNgV N?YHNZg"],
 ['무너지는 숲','낙석','낙석과 무너지는 바닥을 동시에 피하세요','c',"XcCXcX =XcMXX cXJcKCX"],
 ['솟는 용암','용암탑','용암이 올라와요! 계속 위로 올라가세요','b',"V^J^b^L J^^VJ^^ J^m^b^f"],
 ['별빛 나무집','별 수집','위쪽 숨은 길에서 별을 모아요','f',"Hf?SrH ?GfVHH J?HfrG rH?VY"],
 ['시계 덩굴','회전날','회전하는 철퇴 사이를 통과해요','T',"TVTLTgS mTJTQG T!TVTs STJTRm"],
 ['환영의 숲','왕관전','금빛 눈을 가진 진짜 마법사를 찾으세요','z',"fNZrH?K TVgSJm QXK!VfH rHTGeS"],
 ['성벽 돌파','매복','궁수가 쏜 화살을 피해 벽을 넘어요','A',"A/R^AK^R QARA^K AHAT!R KR^AGK"],
 ['검은 비행단','비행선','움직이는 함대 사이를 건너요','f',"==AfP=J ==M=ChL =fA==Tf =DMKLP"],
 ['태엽 심장부','등반','승강기와 회전날을 지나 탑 위로 올라요','T',"TL^TJ^R ^MT^LT^ SL^K^Tm J^TL^M"],
 ['봉인된 금고','열쇠','금고의 열쇠와 비밀방을 찾아보세요','K',"N!N?SK G?N!kHR NK!NSG R?N!Y"],
 ['무너지는 회랑','낙석','낙석을 피해 움직이는 발판으로 건너세요','c',"cX=cXc XMcX!D cXccJK XMDXcD"],
 ['검은 용의 새벽','왕관전','화염을 피하고 용이 착지했을 때 공격해요','A',"YQAKR^S WJfTcMG iCR^TAL G!VZMfK TQ!KGS"]
];
const lessons=journeys.map(([title,,tip,kind])=>[title,tip,kind]);
const courses=journeys.map(([,name])=>[name]);
const routes=journeys.map(([, , , ,plan])=>({legs:plan.split(' ')}));
let route,flags,checkpoint,notice,until,bolts,region,fireButton,particles;
function notify(message){notice=message;until=t+135}
function burst(x,y,color){
 for(let j=0;j<10;j++)particles.push({x,y,v:Math.cos(j*2.4)*2,u:-1.8+Math.sin(j*2.4)*2,life:26,color});
}
// Signature sections are authored independently of the terrain between them.
// P pillars, T windmill, A archer, L lift, H high road, D dash, X falling rocks, K knight.
function objective(){
 switch(theme){
 case '별 수집':return '별 '+goal+'개로 별문 열기 · 위쪽 달은 12개';
 case '폭파':return '폭탄 벽돌을 터뜨려 통로를 여세요';
 case '비행선':return '화살표 위에서 속도를 붙여 건너세요';
 case '용암탑':return '용암이 오르기 전에 탑을 오르세요';
 case '열쇠':return '길 위의 금빛 열쇠를 찾아 문을 여세요';
 case '질주':return '제한 시간 안에 별문까지 질주하세요';
 case '활공':return '가벼운 중력 · 점프를 짧게 눌러 착지 조절';
 case '왕관전':return '왕관 보스를 밟거나 불꽃으로 쓰러뜨리세요';
 case '낙석':return '붉은 경고선에서 벗어나 바위를 피하세요';
 case '갈림길':return '위쪽 샛길로 가면 아래의 적을 피할 수 있어요';
 case '승강기':return '금빛 승강기를 타고 높은 길로 건너세요';
 case '매복':return '궁수의 화살을 뛰어넘고 방패병을 밟으세요';
 case '회전날':return '회전하는 철퇴와 가시를 피하세요';
 case '역풍':return '눈보라가 불면 맞바람이 밀어내요';
 case '분출':return '용암이 오르내려요 · 낮아지면 건너세요';
 default:return '별 상자 아래에서 점프! 달버섯을 먹고 커져요';
 }
}
function challenges(){
 if(deadline&&t>=deadline){reason='시간이 다 됐어요';p.hp=0}
 for(const h of hazards){
 if(Math.abs(h.x-p.x)>450)continue;
 const phase=t+h.x;
 if(h.type==='T'){
 h.rx=h.x+Math.cos(phase*.041)*43;h.ry=h.y-47+Math.sin(phase*.041)*43;
 }else{
 h.rx=h.x;h.ry=h.y-247+Math.max(0,phase%155-54)*4.7;
 }
 if(Math.hypot(p.x-h.rx,p.y-13-h.ry)<19)hit(-p.dir);
 }
}
function paintHazards(){
 for(const a of hazards){
 if(Math.abs(a.x-cam-160)>220)continue;
 if(a.type==='T'){
  // Linked metallic chain & ornate pivot mount
  g.save();g.strokeStyle='#241c38';g.lineWidth=3.6;g.beginPath();g.moveTo(a.x,a.y-47);g.lineTo(a.rx,a.ry);g.stroke();
  g.strokeStyle='#cfd9ea';g.lineWidth=1.8;g.setLineDash([4,3]);g.beginPath();g.moveTo(a.x,a.y-47);g.lineTo(a.rx,a.ry);g.stroke();g.setLineDash([]);g.restore();
  oval(a.x,a.y-47,6,6,gold,ink,1.2);oval(a.x,a.y-47,2.4,2.4,ink);
 }else if(a.ry<a.y-190){
  const warn=g.createLinearGradient(0,a.y-188,0,a.y);warn.addColorStop(0,'#ff4a4e00');warn.addColorStop(1,'#ff4a4e48');
  rect(a.x-10,a.y-188,20,188,warn);
  oval(a.x,a.y-168,8,8,'#ff4952',cream,1.2);rect(a.x-1.2,a.y-173,2.4,6.5,cream);oval(a.x,a.y-163.5,1.4,1.4,cream);
 }
 // Spiked iron mace / meteor boulder
 g.save();g.translate(a.rx,a.ry);if(a.type==='T')g.rotate(t*.07);
 for(let j=0;j<8;j++){const ang=j*Math.PI/4;poly([Math.cos(ang-.26)*7.5,Math.sin(ang-.26)*7.5,Math.cos(ang)*14,Math.sin(ang)*14,Math.cos(ang+.26)*7.5,Math.sin(ang+.26)*7.5],a.type==='T'?'#e7eef8':'#ff8a55',ink,.9)}
 oval(0,0,9.5,9.5,gradient(-9,18,a.type==='T'?'#8b9bb8':'#ff9966',a.type==='T'?'#3b4661':'#b52d3c',ink),ink,1.3);
 oval(-3,-3.2,3.4,2.4,'#ffffffaa',null,0,-.4);
 oval(0,0,3.2,3.2,'#ff4252');g.restore();
 }
}

// All coordinates are in the scrolling world. Blocks are 24px squares, items use foot positions.
let drops,shards;
const bodyHeight=()=>p.power?(p.duck?18:32):24;
// The room arch has 26 units of headroom. The kitten is 24 tall, the adult 32.
const arch={left:156,right:228,top:215,bottom:239};
function underArch(x){return x>arch.left-8&&x<arch.right+8}
function moveHorizontal(actor,dir,swimming=false){
 const main=actor===p;
 const low=!actor.tower&&actor.duck&&(main?box.some(b=>!b.broken&&!b.off&&Math.abs(b.x-p.x)<20&&b.y+12>p.y-32&&b.y-12<p.y-18):
   underArch(actor.x)&&actor.y>arch.bottom);
 if(low)p.buffer=0;
 actor.duck=!!(p.power&&(low||(down(5)&&actor.floor&&p.buffer<=0&&!actor.climb)));
 p.runHold=down(2)?Math.min(10,(p.runHold||0)+1):0;
 const ice=actor.floor?.kind==='i',slow=main&&(p.web>t||swimming);
 const sprint=p.runHold>=9&&!slow&&!actor.climb;
 if(sprint&&dir)actor.running=true;
 else if(Math.abs(actor.v)<3.5)actor.running=false;
 if(dir)actor.dir=dir;
 if(actor.v*dir>0)actor.brake=false;
 if(actor.duck){
   // Preserve momentum on entry. Allow a slow crawl if the slide stops under cover.
   if(low&&dir&&actor.v*dir<1.2)actor.v+=(dir*1.2-actor.v)*.24;
   else actor.v=Math.sign(actor.v)*Math.max(0,Math.abs(actor.v)-(ice?.045:main&&low?.05:.10));
   return;
 }
 const speed=slow?(p.web>t?1.7:2.35):sprint?5.1:main?3.45:3;
 if(actor.running&&Math.abs(actor.v)>3.5&&!ice&&(!dir||dir*actor.v<0)){
   actor.brake=true;
 }
 if(actor.brake&&!ice&&!slow){
   actor.v-=Math.sign(actor.v)*(dir?.52:.38);
   if(Math.abs(actor.v)<.53){actor.v=0;actor.brake=false}
 }else{
   actor.brake=false;
   actor.v+=(speed*dir-actor.v)*(ice?(dir?.063:.022):main?(dir?.112:.28):.22);
 }
}
function chest(base,offset){
 box.push({x:base.x+offset,y:base.y-86,base,kind:'chest'});
}
function vault(base,center,count){
 const x=base.x+center,y=base.y-86;
 for(let k=-count;k<=count;k++){
 const block={x:x+24*k,y,kind:k?'brick':'seal',base};
 box.push(block);
 if(!k){
 // Build once so checkpoint star indices never depend on the order of discovery.
 block.path=[];
 for(let j=0;j<3;j++){
 const h=y-48-13*(j%2),left=x+36+j*76;
 const ledge={x:left,y:h,base:h,len:58,ledge:true,kind:'starlight',gone:true};
 const rewards=[14,42].map(dx=>({x:left+dx,y:h-19,locked:true}));
 stars.push(...rewards);tiles.push(ledge);block.path.push({ledge,rewards});
 }
 }
 }
}
function reveal(block){
 for(const {ledge,rewards} of block.path){
 ledge.gone=false;
 for(const star of rewards)star.locked=false;
 }
}
function bump(a){
 a.bump=t;if(special(a))return;
 if(a.kind==='chest'){
 if(a.used){tone(125);return}
 a.used=true;
 const kind=['cap','ember','jewel'][p.power];
 drops.push({x:a.x,y:a.y+9,u:0,v:1.13,age:0,kind,origin:a});
 tone(470,.18);
 notify(kind==='cap'?'달버섯이 나왔어요! 닿으면 어른이 돼요':kind==='ember'?'불씨 열매를 잡으면 불꽃을 쏴요':'별보석을 잡으면 별 10개!');
 return;
 }
 if(!p.power){tone(140);notify('달버섯을 먹고 커지면 벽돌을 깰 수 있어요');return}
 a.broken=true;collect(2);tone(113,.23,'sawtooth');burst(a.x,a.y,'#ffd38e');
 for(const d of [-1,1])for(const row of [0,1])shards.push({x:a.x+6*d,y:a.y+row*10-5,v:d*(1.3+row),u:-4+row*2,life:34});
 if(a.path){
 reveal(a);
 if(a.base.x===0&&p.power===1){
 const last=a.path[2].ledge;
 drops.push({kind:'ember',x:last.x+31,y:last.y-4,v:0,u:0,age:19,perch:last});
 }
 tone(970,.44,'triangle');notify(a.base.x===0&&p.power===1?'별길 끝에 불씨 열매! 두 번 점프해 올라가세요':'달의 봉인 해제! 오른쪽 위에 별길이 열렸어요')}
 else notify('벽돌 격파 +2 · 달 문양을 깨면 별길이 열려요');
}
function blockMotion(oldX,oldY){
 const h=bodyHeight();
 let ceiling;
 for(const a of box){
 if(a.broken||a.off||Math.abs(a.x-p.x)>24)continue;
 if(a.kind==='ghost'&&!a.used&&p.u>=0)continue;
 if(a.kind==='vine'&&a.used&&p.climb)continue;
 const top=a.y-12,bottom=a.y+12;
 if(oldY>top&&oldY-h<bottom&&Math.abs(oldX-a.x)>=20&&Math.abs(p.x-a.x)<20){
 p.x=a.x+Math.sign(oldX-a.x)*20;p.v=0;
 if(p.grace<=0){p.wallDir=Math.sign(oldX-a.x);p.wallTime=t+5;p.u=Math.min(p.u,2.2)}
 }
 if(Math.abs(p.x-a.x)>=20)continue;
 const prevTop=(a.prevY??a.y)-12;
 if(oldY<=prevTop&&p.y>=top){
 if(p.slam&&p.floor&&p.floor.y-12===top&&Math.abs(p.floor.x-p.x)<=Math.abs(a.x-p.x))continue;
 if(!p.slam&&a.kind==='fragile'&&!a.crack)a.crack=t;
 p.y=top;p.floor=a;p.u=0;p.air=false;p.grace=6;
 }else if(p.u<0&&oldY-h>=bottom&&p.y-h<=bottom){
 if(!ceiling||Math.abs(p.x-a.x)<Math.abs(p.x-ceiling.x))ceiling=a;
 }
 }
 // Resolve the first landing surface before consuming a single downward strike.
 if(p.slam&&p.power&&p.floor&&['brick','fragile','bomb'].includes(p.floor.kind)){
   breakBlock(p.floor,false);
   p.slam=false;p.floor=null;p.grace=0;p.u=1;
   vibrate(12);
 }
 if(ceiling){
 p.y=ceiling.y+12+h;p.u=1;p.grace=0;
 bump(ceiling);
 }
}
function collectDrop(item){
 const before=p.power;
 if(item.kind==='jewel'||p.power===2)collect(10);
 else if(item.kind==='cap'&&p.power===1)collect(5);
 else p.power++;
 item.taken=true;
 if(before!==p.power){
 p.changed=t;p.inv=Math.max(p.inv,48);
 if(!before){
  const floorLimit=p.floor?(p.floor.len!=null?surfaceAt(p.floor,p.x):p.floor.y-12):Infinity;
  for(const b of box)if(!b.broken&&!b.off&&!(b.kind==='ghost'&&!b.used)&&Math.abs(p.x-b.x)<20&&p.y>=b.y+36&&p.y<b.y+44)p.y=Math.min(floorLimit,b.y+44);
 }
 }
 burst(p.x,p.y-18,'#adefff');tone(785,.3,'triangle');
 notify(before===p.power?'별 보너스 획득!':p.power===1?'어른 고양이! 달 문양 벽돌을 아래에서 깨 보세요':'불꽃 장착! 불꽃 버튼을 꾹 눌러 연속 발사');
}
function moveDrops(){
 for(const s of shards){s.x+=s.v;s.y+=s.u;s.u+=.29;s.life--}
 shards=shards.filter(s=>s.life>0);
 for(const d of drops){
 if(d.perch){
 d.y=d.perch.y-3+Math.sin(t*.09)*3;
 if(Math.abs(d.x-p.x)<18&&p.y>=d.y-19&&p.y-bodyHeight()<=d.y)collectDrop(d);
 continue;
 }
 const b=d.origin,base=b.base;
 if(++d.age<=18){d.y=b.y+9-21*d.age/18;continue}
 if(d.age===19)d.u=-2.4;
 d.x+=d.v;d.u+=.27;
 if(d.x>base.x+base.len-13||d.x<base.x+13)d.v*=-1;
 const prev=d.y;d.y+=d.u;
 if(prev<=b.y-12&&d.y>=b.y-12&&Math.abs(d.x-b.x)<18){d.y=b.y-12;d.u=0}
 if(d.y>=base.y){d.y=base.y;d.u=-2.05}
 if(Math.abs(d.x-p.x)<18&&p.y>=d.y-19&&p.y-bodyHeight()<=d.y)collectDrop(d);
 }
 drops=drops.filter(d=>!d.taken);
}
const masonry={
 steel:['#93aabb','◆'],rich:['#ffbc44','★'],bomb:['#f05b47','✹'],switch:['#aa78ff','S'],
 bridge:['#49dbc5','◇'],vine:['#8ece46','♧'],fragile:['#ec9970',''],lift:['#699ef1','↕'],ghost:['#a79bdc','?']
};
function face(b,x,y){
 const style=masonry[b.kind];if(!style)return false;
 if(b.off||b.kind==='ghost'&&!b.used){
 g.save();g.setLineDash([2,3]);g.strokeStyle=b.off?'#d3fffc99':'#fff3';g.lineWidth=.9;g.strokeRect(x-11,y-11,22,22);g.restore();return true;
 }
 const color=b.used&&b.kind!=='switch'?'#927f89':style[0];
 rect(x-12,y-12,24,24,ink);rect(x-11,y-11,22,22,gradient(y-11,24,cream,color,color,ink));
 rect(x-9,y-8,18,16,'#31183091');
 for(const d of [-1,1])for(const h of [-1,1])oval(x+d*9,y+h*9,1,1,ink);
 if(b.kind==='fragile')poly([x+4,y-11,x-3,y-2,x+1,y,x-5,y+11],null,b.crack?'#ff2600':ink,2);
 else if(b.used&&b.kind!=='switch'){oval(x,y,2.5,2.5,'#5e4f58')}
 else if(b.kind==='rich')gem(x,y,6.5,gold);
 else if(b.kind==='steel'){poly([x,y-6,x+6,y,x,y+6,x-6,y],'#d8f1ff',ink,.8)}
 else if(b.kind==='bomb'){oval(x,y+1,5,5,'#231b30',cream,.7);poly([x,y-4,x+3,y-7],null,gold,1.2);spark(x+4,y-7,'#ffe075')}
 else if(b.kind==='bridge'){poly([x-6,y,x,y-5,x+6,y,x,y+5],'#a8fff0','#155861',.9)}
 else if(b.kind==='vine'){oval(x-3,y+1,3.5,2,'#c8ff99',null,0,-.6);oval(x+3,y+1,3.5,2,'#90e85c',null,0,.6);rect(x-.8,y-5,1.6,10,'#41995d')}
 else if(b.kind==='lift'){poly([x,y-7,x+4,y-2,x-4,y-2],cream);poly([x,y+7,x+4,y+2,x-4,y+2],cream)}
 else if(b.kind==='ghost'){g.save();g.textAlign='center';text('?',x,y+5,14,cream);g.restore()}
 else text(style[1],x-4,y+5,12,cream);
 if(b.kind==='vine'&&b.used){
 for(let j=0;j<10;j++){
 const v=y-18-10*j;rect(x-2,v,4,10,'#389968');oval(x+(j%2?4:-4),v,6,3,'#b1ec7f','#17463c',.6,j%2?-.6:.6)
 }
 }
 return true;
}
function paw(x,y,r=1){
 g.save();g.translate(x,y);g.scale(r,r);glow(0,0,15,'#ffd442ae');
 oval(0,3,6,4.8,gold,ink);
 for(let j=0;j<4;j++)oval(j*4.5-6.75,j===0||j===3?-2:-6,2.35,3.1,cream,ink);
 g.restore()
}
function extras(){
 for(const a of p.paws)if(!a.taken&&Math.abs(a.x-p.x)<320)paw(a.x,a.y+2*Math.sin(t*.08));
 if(p.keyAt&&!p.key){
 const {x,y}=p.keyAt;
 glow(x,y,24,'#ffef79ce');oval(x,y,9,9,ink,gold,3);rect(x-2,y+9,4,17,gold);rect(x,y+21,9,4,gold)
 }
 if(theme==='용암탑'){
 rect(cam,p.lava,322,350,gradient(p.lava,60,gold,'#ef5331','#8a1532'));
 for(let j=0;j<34;j++)oval(cam+j*10,p.lava+4*Math.sin(t*.09+j),9,6,'#ffad27');
 }
 if(p.glide>t&&down(3)&&p.u>0)for(const d of [-1,1])oval(p.x+d*16,p.y-12,13,3,'#e5feff',ink,1,-d*.35);
}
function crownArt(f){
 const x=f.x,y=f.y,pulse=Math.sin(t*.18),dir=p.x<x?1:-1;
 if(f.exposed&&t>=f.shield)glow(x,y-20,36,'#fdf6bdac');
 if(f.warn)glow(x,y-21,44,'#ff324aab');
 function eyes(color){
 for(const d of [-1,1]){
 oval(7*d,-20,4,5,ink);oval(d*7-1,-20,2,3,color);
 poly([d*3,-23,d*11,-27],null,ink,2);
 }
 }
 function mage(color){
 poly([0,-32,-17,-12,-21,0,-9,-5,-4,0,3,-5,14,0,10,-7,22,-3,14,-26],gradient(-30,32,'#7368bc','#312359'),ink,2);
 oval(0,-20,16,12,ink,'#915eb7',2);eyes(color);
 poly([-23,-26,-11,-33,-5,-52,5,-48,9,-36,22,-29,10,-26],gradient(-48,22,'#ba84e1','#613ea7'),ink,2);
 poly([-11,-34,9,-37,13,-32,-13,-29],color,ink);
 gem(-2,-34,5,color);
 for(const d of [-1,1]){glow(d*20,-12,10,'#b689fcac');oval(d*20,-12,4,4,color,ink)}
 }
 if(region===3){
 for(const dx of [93,186]){
 const a=f.left+26+((f.x-f.left-26+dx)%279);
 g.save();g.translate(a,y);mage('#7aa8ed');g.restore();
 }
 }
 g.save();g.translate(x,y);g.scale(dir,1);
 if(region===0){
 if(f.exposed)for(let j=0;j<3;j++)gem(16*Math.sin(t*.1+j*2),-48+4*Math.cos(t*.1+j*2),4);
 for(const z of [-15,11])oval(z,-4+Math.sin(z+t*.29),6,5,'#733646',ink,1.5);
 poly([-16,-30,-2,-43,1,-38,12,-46,11,-35,24,-36,20,-15], '#8c3733',ink,2);
 oval(1,-21,23,18,gradient(-39,36,'#f9aa58','#b55335','#73354b'),ink,2);
 poly([0,-31,9,-42,14,-32,7,-26],'#e98e64',ink,2);
 oval(-11,-19,15,13,'#cb634c',ink,1.5);
 oval(-18,-12,12,8,'#ffa18c',ink,1.5);
 for(const d of [-1,1])oval(-18+d*5,-12,2,3,ink);
 poly([-9,-10,-1,-23,-1,-11,-5,-6],cream,ink,1.5);
 oval(-9,-23,4,4,ink);oval(-10,-23,2,2,gold);poly([-15,-24,-3,-30],null,ink,3);
 }else if(region===1){
 poly([0,-182,0,-26],null,cream,1.8);
 for(const d of [-1,1])for(let j=0;j<4;j++){
 const q=[0,-15,d*(21+j*3),-41+j*9+pulse*3,d*(31+j*2),-25+j*8];
 poly(q,null,ink,5);poly(q,null,'#bca5ef',2);
 }
 oval(0,-23,19,17,gradient(-40,37,'#91faff','#5d47af','#282458'),ink,2);
 for(let i=-1;i<=1;i++)crystal(i*8,-26,14-i*i*5,5,'#a994ff');
 oval(0,-13,15,11,'#29224e',ink,2);
 for(let j=0;j<4;j++)oval(-10+j*6.6,-15,j===1||j===2?3:1.6,3,'#7cfff4');
 for(const d of [-1,1])poly([d*3,-7,d*7,-8,d*4,0],cream);
 }else if(region===2){
 for(const d of [-1,1]){
 rect(d*11-7,-9,14,9,ink);
 crystal(d*19,-4,27,9,'#6098c9');oval(d*22,-7,9,7,'#a2f5ff',ink,2)
 }
 poly([-19,-25,-12,-40,9,-41,19,-31,15,-8,0,-4,-16,-11],gradient(-42,38,'#bdfbff','#609bd8','#40428d'),ink,2);
 poly([-13,-23,-8,-30,12,-29,14,-17,0,-11,-13,-17],ink);
 eyes('#a8fcff');gem(0,-10,5);
 if(f.armor){oval(0,-18,29,27,'#bcffff50','#c0ffff',2);poly([-20,-30,-12,-40,-17,-22,0,-15],'#eaffff86')}
 }else if(region===3)mage(gold);
 else{
 for(const d of [-1,1]){
 const tip=-44+pulse*15;
 poly([d*6,-15,d*31,tip-8,d*49,tip,d*41,-8,d*26,-17,d*19,-5],gradient(-50,46,'#bc4058','#572353'),ink,2);
 poly([d*6,-15,d*31,tip-8,d*26,-17],null,ink,1.8);
 poly([d*15,-26,d*21,-45,d*5,-31],gold,ink,2);
 }
 oval(0,-15,16,14,'#452657',ink,2);
 oval(0,-24,17,13,'#463461',ink,2);eyes('#ffb342');
 oval(-6,-12,15,8,'#30213d',ink,1.7);
 for(const d of [-1,1])poly([-7+d*5,-10,-4+d*5,-10,-6+d*5,-4],cream);
 if(!f.exposed)glow(-17,-9,13,'#ff7733ff');
 }
 if(region!==3){
 poly([-9,-35,-12,-46,-6,-42,0,-50,6,-42,12,-46,9,-35],gradient(-48,14,cream,gold,'#d86421'),ink,1.5);
 oval(0,-39,2,3,'#cb3150')
 }
 if(f.warn)text('!',13,-49,15,'#fff091');
 if(f.shield>t)oval(0,-19,30,26,'#ffffff38',cream);
 if(f.exposed&&t>=f.shield)text('▼',-5,-54,11,gold);
 g.restore();
}
function landmarks(){
 const x=210-(cam*.18+210)%560+220;
 if(theme==='비행선'){
 for(let i=0;i<3;i++){
 const u=(i*207-cam*.25+50000)%620-110;
 oval(u,124,55,21,'#b85e42',ink);oval(u,124,32,21,'#eaa557',ink);
 poly([u-24,143,u-18,170,u+18,170,u+24,143],null,ink);
 rect(u-25,166,50,12,'#4e3841');
 }
 }else if(region===0){
 const a=t*.017;
 oval(x,212,18,4,'#1a122c55');
 poly([x-11,212,x-7,164,x+7,164,x+11,212],gradient(164,48,'#fff0cc','#d8b580'),ink,1);
 rect(x-2.5,197,5,15,'#6b3d2b',ink,.8);oval(x,197,2.5,2.5,'#6b3d2b');
 rect(x-3,178,6,7,'#ffdf8a',ink,.8);rect(x-.5,178,1,7,'#7a4c28');
 poly([x-13,167,x,148,x+13,167],gradient(148,19,'#d46958','#8d3538'),ink,1.1);
 g.save();g.translate(x,166);g.rotate(a);
 for(let j=0;j<4;j++){
  g.rotate(Math.PI/2);rect(-1,-28,2,28,'#4b2e26');
  rect(1,-27,7,19,'#fff5dc',ink,.8);
  for(let k=1;k<4;k++)rect(1,-27+k*4.8,7,.8,'#bfa273');
 }
 oval(0,0,3.2,3.2,'#6b432c',gold,.9);
 g.restore()
 }
 if(region===1||region===2){
 rect(x,98,34,180,'#83dbff70');for(let i=0;i<10;i++)rect(x+3*i,98+(i*21+t*2)%157,2,23,'#e1ffffa0')
 }
}

function drawBlocks(){
 for(const d of drops){
 if(d.x<cam-20||d.x>cam+340)continue;
 const x=d.x,y=d.y;
 if(d.kind==='cap'){
 glow(x,y-10,18,'#75eaff79');
 oval(x,y-5,5,5,cream,ink);
 oval(x,y-10,11,3,'#b3fff1',ink);
 g.beginPath();g.moveTo(x-11,y-10);g.bezierCurveTo(x-9,y-25,x+8,y-25,x+11,y-10);
 paint(gradient(y-21,12,'#efd3fd','#a05afa','#4160ee'),ink,1.2);
 for(const z of [-6,0,6])oval(x+z,y-16+Math.abs(z)/2,1.6,1.4,cream);
 }else if(d.kind==='ember'){
 glow(x,y-10,17,'#ffbf4088');
 oval(x,y-9,7,8,gradient(y-17,15,gold,'#ff6733','#a92340'),ink);
 oval(x+3,y-18,5,2,'#8ce878',ink,1,-.48);spark(x-2,y-10,cream);
 }else{rect(x-8,y-17,16,16,ink);spark(x,y-9,gold)}
 if(d.age>18&&t%36<24)spark(x+8,y-25,cream);
 }
 for(const b of box){
 if(b.broken||Math.abs(b.x-cam-160)>180)continue;
 const x=b.x,y=b.y-(b.bump&&t-b.bump<12?Math.sin((t-b.bump)*Math.PI/12)*5:0);
 if(face(b,x,y))continue;
 rect(x-12,y-12,24,24,ink);
 if(b.kind==='chest'){
 rect(x-10,y-10,20,20,b.used?'#554358':'#b35528');
 rect(x-10,y-10,20,16,b.used?'#796274':'#ffc958');
 rect(x-8,y-9,16,2,b.used?'#a7858b':cream);
 if(!b.used){
 rect(x-10,y-10,20,19,gradient(y-10,19,cream,gold,'#dd662e'));
 for(const d of [-1,1])for(const h of [-1,1])oval(x+d*8,y+h*7,1,1,'#844025');
 oval(x,y,7.8,7.8,'#783649',cream,.7);gem(x,y,6.6);
 glow(x,y,19,'#ffdf682f');
 }
 else rect(x-3,y-3,6,5,ink);
 }else{
 for(let row=0;row<3;row++){
 const yy=y-11+row*8;
 rect(x-11,yy,22,7,gradient(yy,7,'#ffbc77','#d6664a','#883747'));
 rect(x-9,yy+2,3,1,'#ffed9966');rect(x+6,yy+4,2,1,'#45183488');
 rect(x+(row===1?4:-5),yy,2,6,ink);
 }
 if(b.path){
 oval(x,y,9,9,'#39315a',gold);oval(x,y,6,6,gold);oval(x+2,y-2,5.5,5.5,'#39315a');
 rect(x+3,y-4,2,2,cream);
 }
 }
 }
 for(const s of shards){g.save();g.translate(s.x,s.y);g.rotate(s.life*s.v*.17);
 poly([-5,-3,3,-5,5,1,1,5,-4,3],gradient(-4,9,'#ffd397','#b03c39'),ink);g.restore()}
}

// A short lesson and a protected practice strip precede the main route.
const buffs={shine:['별빛 무적',420,'#ffe969','★'],wing:['점프 강화',660,'#99f9ed','↑'],pull:['별 자석',840,'#ff9bc9','U']};
let pools,pits,orbs,room,lesson,bonus,banked,entry;
function courseIntro(ground,kind,safe){
 const length=kind==='w'?390:kind==='q'?364:275;
 const a=ground(length,kind==='g'?'pit':kind,safe?18:48);
 const x=a.x,y=a.y;
 if(kind==='w'){
 pools.push({x,y:y-99,len:length});
 for(let k=0;k<10;k++)stars.push({x:x+33+k*35,y:y-43-29*Math.sin(k*.96)});
 }else if(kind==='g'){
 pits.push({x:x+100,y,width:safe?48:83});
 }else if(kind==='b')a.pad=x+138;
 else if(kind==='s')a.trap=x+138;
 else if(kind==='T')hazards.push({type:'T',x:x+140,y,rx:x+140,ry:y});
 else if('eqzfAK'.includes(kind)){
 foes.push({x:x+122,base:y,y,left:x+86,right:x+177,v:kind==='A'?0:safe?.48:1.22,kind,hp:1});
 if(kind==='q')foes.push({x:x+290,base:y,y,left:x+251,right:x+321,v:.5,kind:'e',hp:1});
 }
 if(safe){
 a.safe=true;
 if(kind==='m'||kind==='c')tiles.push({x,y:y+27,base:y+27,len:length,kind:'net',ledge:true});
 }
 return a;
}
function effect(type){
 if(type==='life'){save.lives++;persist();notify('초록 달버섯 · 목숨 +1');tone(1260);return}
 if(type==='spark')p.ice=0;
 if(type==='ice')p.spark=0;
 p[type]=t+buffs[type][1];burst(p.x,p.y-18,buffs[type][2]);tone(1120,.28);
 notify(buffs[type][0]+' · '+buffs[type][1]/60+'초');
}
function collect(amount){
 p.score+=amount;
 // Credit only the newly reached score after a checkpoint restart.
 if(p.score<=banked)return;
 save.stars+=p.score-banked;banked=p.score;if(checkpoint)checkpoint.credit=banked;
 if(save.stars>=100){
 save.stars-=100;save.lives++;tone(1320,.5);notify('별 100개! 목숨 +1');
 }
 persist();
}
function shell(f){
 if(!f.rolling)return;
 f.x+=f.rolling;
 for(const other of foes){
 if(other===f||!other.hp||other.boss)continue;
 if(Math.abs(other.x-f.x)<25&&Math.abs(other.y-f.y)<25){
 other.hp=0;burst(other.x,other.y-10,gold);tone(265);
 }
 }
 if(f.x<f.left-90||f.x>f.right+200)f.hp=0;
}
const kings=['바위엄니','수정 거미','빙하 골렘','환영술사','검은 용'];
const powers={ice:['얼음',720,'#73eaff','❄'],spark:['번개',720,'#ffdb42','ϟ'],life:['초록 달버섯',0,'#94ec68','+'],glide:['활강',900,'#faaaff','▽']};
Object.assign(buffs,powers);
function bossPattern(f){
 if(p.x<end-418)return;
 const phase=f.hp<=1,rate=phase?120:162,beat=f.clock++%rate;
 const dir=Math.sign(p.x-f.x)||1;
 f.warn=beat<26;
 const shot=(u,v=2.3,web=false)=>bolts.push({x:f.x,y:f.y-17,v:v*dir,u,web});
 const cycle=Math.floor((f.clock-1)/rate);
 if(adventure&&beat===30){shot(-1.25,2.1);shot(.15,3.25);tone(200)}
 if(!beat){f.v=0;f.y=f.base;f.exposed=false}
 switch(region){
 case 0:
 if(beat===26)f.v=dir*(phase?6.5:5);
 if(beat>26&&(f.x<=f.left+4||f.x>=f.right-4)){
 if(!f.exposed){burst(f.x,f.y-20,gold);tone(115);if(phase)shot(0)}
 f.v=0;f.exposed=true;
 }
 break;
 case 1:
 f.y=f.base-108*Math.max(0,1-Math.max(0,beat-42)/35);
 if(beat<43)f.x+=Math.max(-3,Math.min(3,(p.x-f.x)*.13));
 if(beat===23||phase&&beat===42)shot(2,1.55,true);
 if(beat===56)bolts.push({x:p.x,y:f.base-187,u:3.2,v:0});
 f.exposed=beat>70;break;
 case 2:
 f.v=dir*.62;f.y=f.base-Math.max(0,Math.sin((beat-26)*Math.PI/54))*48;
 if(beat===80){shot(0);if(phase)shot(-.85)}
 f.exposed=true;break;
 case 3:
 if(beat===1)f.x=f.left+26+((cycle*2+1)%3)*93;
 f.y=f.base-18+14*Math.sin(beat*.065);f.exposed=true;
 if(beat===33||phase&&beat===87)shot(0);
 break;
 case 4:
 f.y=f.base-Math.max(0,Math.sin(beat*Math.PI/87))*100;
 if(beat===18)f.v=dir*2;
 if(beat===38||beat===58||phase&&beat===70)shot(1.6);
 if(beat===87)f.v=0;
 f.exposed=beat>=84;
 }
}
function hurtBoss(f){
 if(t<f.shield||!f.exposed)return;
 pulse(f.x,f.y-21,'#ffe9aa');vibrate(15);f.shield=t+38;
 if(f.armor){f.armor--;notify('얼음 갑옷 파괴!');burst(f.x,f.y-15,'#75efff');return}
 f.hp--;burst(f.x,f.y-24,gold);
 if(!f.hp){bolts=[];vibrate(38);notify('왕관을 되찾았어요! 깃대에 높이 닿으세요')}
}
function breakBlock(a,chain=true){
 if(a.broken)return;
 a.broken=true;burst(a.x,a.y,'#ffaa5f');tone(132,.14);collect(1);
 if(chain&&a.kind==='bomb'){
 vibrate(18);
 for(const b of box)if(b!==a&&b.base===a.base&&['brick','bomb','rich'].includes(b.kind)&&Math.abs(a.x-b.x)<160)breakBlock(b);
 }
}
function special(a){
 for(const f of foes)if(f.hp&&!f.boss&&Math.abs(f.x-a.x)<23&&Math.abs(f.y-a.y+12)<10){
 f.hp=0;burst(f.x,f.y-10,gold);collect(2);
 }
 switch(a.kind){
 case 'steel':case 'lift':case 'bridge':tone(145);break;
 case 'rich':case 'ghost':
 if(!a.used){a.count=(a.count||0)+1;collect(a.kind==='rich'?3:6);a.used=a.kind==='ghost'||a.count>=4;tone(1140);burst(a.x,a.y-17,gold)}
 break;
 case 'fragile':case 'bomb':breakBlock(a);break;
 case 'switch':a.used=!a.used;for(const b of a.links)b.off=!a.used;tone(760);notify(a.used?'별다리 연결!':'별다리 해제');break;
 case 'vine':
 if(!a.used){a.used=true;stars.push({x:a.x,y:a.y-109,moon:true});tone(745)}
 notify('블록 위에서 ↑↓ 이동 · 점프로 뛰어내리기');break;
 default:return false;
 }
 return true;
}
function vibrate(ms){if(navigator.vibrate&&save.haptic)hub.buzz(ms)}
function updateLevel(){
 for(const b of box){
 if(b.kind==='lift'){
 const y=b.home+Math.sin(t*.042+b.x)*32;
 b.prevY=b.y;
 if(p.floor===b)p.y+=y-b.y;
 b.y=y;
 }
 if(b.crack&&t-b.crack>=24)breakBlock(b);
 }
 const floor=tiles.find(a=>a.main&&p.x<=a.x+a.len+9);
 p.line=floor?.slope?surfaceAt(floor,p.x):floor?floor.base:p.exitY;
 if(theme==='용암탑'){
 p.lava=Math.max(p.exitY+36,Math.min(p.line+202,p.lava-.29));
 if(p.y>p.lava){p.hp=0;reason='용암이 따라잡았어요'}
 }
 if(p.keyAt&&!p.key&&Math.hypot(p.x-p.keyAt.x,p.y-p.keyAt.y-13)<47){p.key=true;tone(1040);notify('금고 열쇠를 얻었어요')}
 for(const [i,a] of p.paws.entries())if(!a.taken&&Math.hypot(p.x-a.x,p.y-12-a.y)<23){
 const before=totalPaws();
 a.taken=true;record().paws|=1<<i;
 const reward=capes.find(c=>c[1]>before&&c[1]<=totalPaws());
 if(reward)p.reward=reward[0];
 pulse(a.x,a.y-16,gold,reward?reward[0]+' 망토 해제!':'+8');
 persist();collect(8);tone(1240);notify('황금 발바닥 '+pawCount(record())+' / 3')
 }
}
function record(i=n){
 save.medals??={};
 return save.medals[i]??={paws:0};
}
function pawCount(r){return [1,2,4].filter(bit=>bit&r.paws).length}
function weapon(){return p.ice>t?'얼음':p.spark>t?'번개':p.power===2?'불꽃':''}
// Each row lists landing centres from bottom to summit. The regular path stays open.
const towers={
 3:['바람꽃 나무',76,164,248,149,57,158,249],
 10:['수정 첨탑',236,122,65,175,251,146,64,172,239],
 14:['서리 절벽',66,154,247,132,52,156,256,165,62,175],
 21:['반딧불 등대',214,116,201,105,180,244,145,63,151,239,148],
 27:['왕실 종탑',68,160,248,154,66,159,76,167,247,154,65,156]
};
function towerAvailable(){return towers[n]&&!p.towerUsed&&!checkpoint&&p.x<400}
function towerEnter(){
 const [name,...layout]=towers[n];
 const steps=layout.map((x,i)=>({x,home:x,y:265-(i+1)*(70+region*3),len:90-region*6}));
 room={tower:true,name,steps,x:160,y:265,u:0,v:0,dir:1,air:false,floor:true,clock:0,scroll:0};
 p.towerUsed=true;p.buffer=0;releaseControls();tone(770);
}
function towerStep(r){
 r.clock++;
 const last=r.steps[r.steps.length-1];
 for(const [j,a] of r.steps.entries()){
   const old=a.x;
   if(j%2&&a!==last)a.x=a.home+Math.sin(r.clock*.034+j)*(10+region*3);
   if(r.floor===a)r.x+=a.x-old;
 }
 const dir=+down(1)-down(0);
 moveHorizontal(r,dir);
 r.x=Math.max(10,Math.min(310,r.x+r.v));
 if(p.buffer>0&&(r.floor||!r.air)){
   if(!r.floor)r.air=true;
   r.u=-9.6;tone(590);
 }
 p.buffer=0;
 const prev=r.y;r.floor=false;
 r.u=Math.min(11,r.u+(down(3)&&r.u<0?.43:.73));r.y+=r.u;
 if(r.y>=265){r.y=265;r.u=0;r.air=false;r.floor=true}
 for(const a of r.steps){
   if(prev<=a.y&&r.y>=a.y&&Math.abs(r.x-a.x)<=a.len/2+5){
     r.floor=a;r.y=a.y;r.u=0;r.air=false;
     if(!a.taken){a.taken=true;collect(2);tone(980)}
   }
 }
 r.scroll+=Math.max(-9,Math.min(11,(Math.min(0,r.y-176)-r.scroll)*.22));
 if(r.floor===last){
   const flag=flags[0];
   leaveRoom();
   Object.assign(p,{x:flag.x,y:flag.y,line:flag.y,camera:flag.y-240,u:0,v:0,floor:null,air:false,grace:6,slam:false});
   cam=p.x-98;
   collect(12);tone(1320);notify('정상 도착! 첫 깃발로 이동 · 별 +12');
 }
}
function towerDraw(r){
 rect(0,0,320,320,gradient(0,320,w[1],w[2],ink));
 for(let i=0;i<56;i++){
   const x=i*113%320,y=(i*97-r.scroll*.4)%320;
   oval(x,y,1.2+Math.sin(i+r.clock*.04),1,cream);
 }
 g.save();g.translate(0,-r.scroll);
 for(let i=0;i<2;i++){
   const u=i?294:0;
   rect(u,-960,26,1240,gradient(-900,1170,w[3],ink));
   for(let y=-950;y<280;y+=44){
     rect(u,y,26,3,w[4]);crystal(u+12,y+37,23,7,w[4]);
   }
 }
 rect(0,265,320,60,ink);
 for(const [j,a] of r.steps.entries()){
   const x=a.x-a.len/2,y=a.y;
   const last=j===r.steps.length-1;
   if(last){glow(a.x,y-26,42,'#ffd373aa');text('⚑',a.x-12,y-6,28,gold)}
   else if(!a.taken)gem(a.x,y-17,6);
   poly([x,y,x+a.len,y,x+a.len-11,y+14,x+9,y+14],ink);
   rect(x,y,a.len,5,last?gold:w[4]);
   if(j%2&&!last)text('↔',a.x-6,y+13,11,cream);
 }
 g.translate(r.x-p.x,r.y-p.y);cat();g.restore();
 panelFill(8,9,211,26);text(r.name+'   '+r.steps.filter(a=>a.taken).length+' / '+r.steps.length,19,26,13);
 panelFill(5,288,310,26);text('정상 깃발에 착지하면 첫 구간을 건너뛰어요',22,305,11);
}
function towerGate(){
 const x=265,y=250;
 glow(x,y-26,41,'#81f8ffaa');
 oval(x,y-29,18,27,ink,'#9dffff',3);
 oval(x,y-29,13,22,'#43569b','#5caecb',2);
 text('↑',x-9,y-20,24,cream);
 panelFill(x-45,y-83,90,19);text(towers[n][0],x-36,y-69,11,gold);
}
function openRoom(){
 if(room||!entry||mode!=='play')return;
 record().room=true;persist();entry.visited=true;entry=null;releaseControls();
 room={x:35,y:265,dir:1,v:0,u:0,air:false,floor:true,steps:[[0,265,320],[52,200,100],[175,140,110],[32,88,88]],loot:[]};
 if(!record().gem)room.loot.push({x:49,y:64,gem:true});
 for(let x=168;x<228;x+=24)room.loot.push({x,y:256});
 for(const [x,y,len] of room.steps.slice(1))for(let i=0;i<4;i++)room.loot.push({x:x+15+i*(len-30)/3,y:y-19});
 $('secret').textContent='돌아가기';
}
function leaveRoom(){
 room=null;releaseControls();p.inv=Math.max(p.inv,65);p.buffer=0;entry=null;$('secret').hidden=true;
 notify('원래 길로 돌아왔어요');
}
function roomStep(){
 const r=room;
 const dir=Number(down(1))-Number(down(0));
 moveHorizontal(r,dir);
 const oldX=r.x;
 r.x=Math.max(10,Math.min(310,r.x+r.v));
 const height=r.duck?18:p.power?32:24;
 if(underArch(r.x)&&!underArch(oldX)&&r.y>arch.top&&r.y-height<arch.bottom){
   r.x=oldX<arch.left?arch.left-8:arch.right+8;r.v=0;
 }
 if(p.buffer>0&&(r.floor||!r.air)){
 if(!r.floor)r.air=true;
 r.u=-9.6;
 }
 p.buffer=0;
 const old=r.y;r.floor=false;r.u+=down(3)&&r.u<0?.43:.73;r.y+=r.u;
 if(underArch(r.x)){
   if(old<=arch.top&&r.y>=arch.top){r.y=arch.top;r.floor=true;r.u=0;r.air=false}
   if(old-height>=arch.bottom&&r.y-height<arch.bottom){r.y=arch.bottom+height;r.u=0}
 }
 if(r.y<53){r.y=53;r.u=0}
 for(const [x,y,len] of r.steps)if(r.x>x-5&&r.x<x+len+5&&old<=y&&r.y>=y){
 r.y=y;r.u=0;r.air=false;r.floor=true;
 }
 for(const a of r.loot)if(!a.used&&Math.hypot(a.x-r.x,a.y-r.y+12)<19){a.used=true;if(a.gem){record().gem=true;p.score+=500;persist();tone(1440)}else{collect(2);tone(980)}}
 if(r.x>287&&r.y>222)leaveRoom();
}
function roomDraw(){
 rect(0,0,320,320,gradient(0,320,'#11112c','#583776','#25183b'));
 glow(243,90,76,'#f4b7ee79');oval(243,90,25,25,'#ffe6ba');oval(251,82,23,23,'#543672');
 for(let i=0;i<16;i++)crystal(i*22,268,18+(i*37)%61,12,'#725cd1');
 for(let i=0;i<36;i++)rect(i*83%320,45+i*71%210,2,2,'#7583cd');
 text('달의 비밀방     ★ '+p.score,16,26,14,gold);
 for(const [x,y,len] of room.steps){rect(x,y,len,13,'#64539e');rect(x,y,len,3,'#8af7e3')}
 for(let x=arch.left;x<arch.right;x+=24)face({kind:'steel'},x+12,arch.top+12);
 text('↓',134,239,16,gold);
 for(const a of room.loot)if(!a.used){
  if(a.gem){glow(a.x,a.y,17,'#51ffedaa');crystal(a.x,a.y+7,16,10,'#8effef')}
  else spark(a.x,a.y,gold)
 }
 rect(285,218,31,47,gold);rect(288,221,25,44,ink);text('→',291,250,18);
 g.save();g.translate(room.x-p.x,room.y-p.y);cat();g.restore();status();
 text('달리다가 ↓ 미끄러지기 · 오른쪽 문으로 나가기',22,302);
}

function load(i){
 // Enter each world arrangement at different four-bar boundaries.
 resumeAt=[0,8,16,4,12,20][(i-1)%6]*240/[120,96,108,100,126][Math.floor((i-1)/6)];
 track=-1;
 n=i;region=Math.floor((n-1)/6);w=worlds[region].slice();
 const light=(n-1)%6;
 const skies=[
 ['#468bcb','#ffe4a1'],['#455a9e','#ffb48a'],['#287bb0','#dbfff5'],['#226b78','#f6da8d'],['#312759','#bd88cc'],['#592644','#ffae69'],
 ['#15123c','#9374d6'],['#211a33','#d27f53'],['#093458','#42b8c6'],['#25203a','#ffb061'],['#2e1643','#cd519e'],['#141331','#5b4dd0'],
 ['#7dace1','#fff3cd'],['#3547a2','#cfbbff'],['#116187','#acebf5'],['#283a58','#abc8df'],['#262151','#5bb2c5'],['#151840','#6deaec'],
 ['#701439','#ffb858'],['#361a3a','#ff7351'],['#531534','#ffca68'],['#4c1835','#df7688'],['#322037','#b86645'],['#270f22','#fb4529'],
 ['#262359','#c48498'],['#071431','#436d98'],['#1b133f','#816fda'],['#17153f','#c563ae'],['#28122d','#bd525f'],['#322861','#ffb780']];
 [w[1],w[2]]=skies[region*6+light];if(region===3){w[1]='#161438';w[2]=['#435285','#685390','#315579','#384671','#523665','#391f52'][light]}
 lesson=lessons[n-1];room=entry=null;bonus=banked=0;pools=[];pits=[];orbs=[];
 route={...routes[i-1],title:lesson[0]};theme=courses[i-1][0];reason='';hazards=[];
 if(adventure){
   route={title:'달빛 왕관길',legs:['GJ+b-M','QYVJf','B!QZ=H']};
   w[1]='#201741';w[2]='#945189';lesson=['달빛 왕관길','왕관이 번쩍이면 이중 탄을 피해요','q'];
 }
 goal=theme==='별 수집'?34+region*6:0;deadline=0;
 $('stage').textContent=n+' · '+route.title;
 fireButton=root.querySelector('footer button:nth-child(2)');
 p={paws:[],combo:0,clean:true,extra:0,x:38,y:250,v:0,u:0,dir:1,hp:1,power:0,score:0,grace:6,buffer:0,inv:0,cool:0};
 flashes=[];landing=jumpAt=dblAt=waterTime=-100;slamShake=0;splashX=splashY=0;cam=t=0;tiles=[];foes=[];shots=[];stars=[];box=[];drops=[];shards=[];flags=[];particles=[];bolts=[];checkpoint=null;
 let x=0,y=250;
 const ground=(len,kind,gap=36)=>{
 const a={x,y,base:y,len,kind,ledge:'mchPL^_'.includes(kind),main:true};
 tiles.push(a);x+=len+gap;return a;
 };
 const trail=(u,v,count)=>{for(let i=0;i<count;i++)stars.push({x:u+23*i,y:v-13*Math.sin(i*Math.PI/(count-1))})};
 function brick(a,dx,h,kind,extra={}){
 const b={x:a.x+dx,y:a.y-h,home:a.y-h,base:a,kind,...extra};
 box.push(b);return b
 }
 function guard(a,kind,dx,width=94,height=0){
 const base=a.y-height;
 const f={x:a.x+dx,y:base,base,left:a.x+dx-width/2,right:a.x+dx+width/2,v:kind==='A'?0:.68+n*.026,hp:1,kind};
 foes.push(f);return f;
 }
 function prize(a,dx,h,kind){orbs.push({x:a.x+dx,y:a.y-h,kind})}
 const start=ground(310+(n*37)%82,'.',26);
 chest(start,95);
 if(n%3===1)brick(start,196,80,'rich');
 if(n%3===2)brick(start,201,84,'ghost');
 if(n%3===0)brick(start,204,78,'vine');
 prize(start,start.len-40,31,['pull','wing','shine'][region%3]);
 if([7,9].includes(n))pools.push({x:0,y:148,len:start.len});
 courseIntro(ground,lesson[2],true);
 const tokens=route.legs.join('').length;
 let order=0;
 route.legs.forEach((seq,index)=>{
 for(const kind of seq){
 const seed=(order*47+n*29)%61;
 order++;
 if('+-^_'.includes(kind))y+=({'+':-55,'-':55,'^':-78,'_':78})[kind];
 const span=({'/':224,'\\':224,'=':258,J:145,B:304,Y:358,G:260,'!':327,'?':244,V:253,S:341,C:249,M:237,N:324,R:313,k:259,W:425,Q:382,Z:232,H:380,r:301,b:198,i:244,c:104,P:85,L:115,m:146,'+':129,'-':139,'^':82,'_':107,A:279,D:185,T:246})[kind]||190;
 const gap=kind==='D'?107:kind==='b'?95:'^_'.includes(kind)?27:28+region*4+seed%30;
 const a=ground(span+seed%29,kind,gap);
 if(kind==='/'||kind==='\\'){
   a.slope=kind==='/'?-68:68;
   if([.19,.5,.82].some(f=>order===Math.ceil(tokens*f)))p.paws.push({x:a.x+a.len*.5,y:y+a.slope*.5-77});
   for(let j=1;j<=7;j++)stars.push({x:a.x+a.len*j/8,y:y+a.slope*j/8-24});
   y+=a.slope;
   continue;
 }
 if(kind==='='){
   a.ledge=true;
   if(order%2)guard(a,'e',165);
   else for(let j=0;j<3;j++)brick(a,84+24*j,79,j===1?'rich':'brick');
 }
 if(kind==='J'){
   a.ledge=true;
   for(let j=0;j<6;j++)stars.push({x:a.x+65,y:y-34-j*28});
   tiles.push({kind:'roof',ledge:true,x:a.x+108,len:85,y:y-144,base:y-144});
   stars.push({moon:true,x:a.x+151,y:y-163});
 }
 if(kind==='W'){
 pools.push({x:a.x,y:y-104,len:a.len});
 for(let k=0;k<12;k++)stars.push({x:a.x+25+k*32,y:y-49-30*Math.sin(k*.65)});
 }
 if(kind==='Q'){guard(a,'q',103);guard(a,'e',265)}
 if(kind==='Z')guard(a,'z',122);
 if(kind==='g')pits.push({x:a.x+69,y,width:79});
 if('ejfAK'.includes(kind))guard(a,kind,span*.54);
 if(kind==='s'||kind==='v')a.trap=a.x+span/2;
 if(kind==='b')a.pad=a.x+span-42;
 if('TX'.includes(kind))hazards.push({type:kind,x:a.x+117,y,rx:a.x+117,ry:y-240});
 if('rH'.includes(kind)){
 for(let z=0;z<3;z++){
 const h=z===1?119:69;
 const top=y-h,xx=a.x+30+z*91;
 tiles.push({x:xx,y:top,base:top,len:76,ledge:true,kind:'roof'});
 trail(xx+12,top-16,3)
 }
 stars.push({x:a.x+157,y:y-142,moon:true});if(kind==='H')guard(a,'K',190);
 }else if('BG!'.includes(kind)){
 const count=kind==='G'?5:8;
 for(let j=0;j<count;j++)brick(a,55+j*24,82,j===2?(kind==='!'?'bomb':'rich'):'brick');
 guard(a,'e',104,74,94);
 }else if(kind==='Y'){
 for(let j=0;j<9;j++)for(let k=0;k<1+Math.min(j,8-j);k++)brick(a,72+j*24,k*24+12,k===0?'steel':j===4&&k===4?'rich':'brick');
 trail(a.x+145,y-142,4)
 }else if(kind==='R'){
 for(let z=0;z<5;z++)brick(a,136,12+24*z,'steel');
 brick(a,218,93,'vine');
 }else if(kind==='N'){
 for(let z=0;z<7;z++)brick(a,68+z*24,39,'steel');
 stars.push({x:a.x+145,y:y-14,moon:true});
 }else if(kind==='C'){
 for(let z=0;z<6;z++)brick(a,46+24*z,68,'fragile');
 if(n>7)a.trap=a.x+109;
 }else if(kind==='M'){
 brick(a,106,77,'lift');trail(a.x+93,y-153,3)
 }else if(kind==='V'){
 brick(a,91,78,'vine');trail(a.x+123,y-157,4)
 }else if(kind==='?'){
 for(let j=0;j<3;j++)brick(a,66+j*48,71+j*22,'ghost');
 }else if(kind==='S'){
 const trigger=brick(a,51,78,'switch');trigger.links=[];
 for(let j=0;j<6;j++)trigger.links.push(brick(a,133+j*24,76+(j>2?24:0),'bridge',{off:true}));
 guard(a,'j',205);
 }else if(kind==='k')p.keyAt={x:a.x+140,y:y-41};
 if(!'rHWY'.includes(kind))trail(a.x+span-65,y-(order%2?26:49),3);
 if(order%5===1)prize(a,34,42,['ice','spark','life','glide','shine','wing','pull'][(Math.floor(order/5)+n)%7]);
 if([.19,.5,.82].some(f=>order===Math.ceil(tokens*f)))p.paws.push({x:a.x+span*.56,y:y-('RNYBSC!'.includes(kind)?149:86)});
 }
 const last=index===route.legs.length-1;
 const secret=index===1||(!index&&n%2===1);
 const camp=ground(secret?462:last?365:259,'camp',24);
 flags.push({x:camp.x+34,y,index:index+1});
 chest(camp,91);
 if(secret)vault(camp,245,2);
 if(last)chest(camp,camp.len-75);
 });
 end=x+380;
 foes.push({x:x+240,y,base:y,left:x+67,right:x+320,v:-1.45,clock:0,shield:0,hp:n%6===0?3:0,boss:true,kind:'boss',armor:region===2?1:0});
 ground(445,'arena',0);
 p.exitY=y;p.camera=0;p.lava=402;p.leftLimit=10;
 if(theme==='질주')deadline=Math.ceil(end/2.26);
 notify(lesson[1]);
}
function retry(){
 const snap=checkpoint,credit=banked;
 load(n);
 if(snap&&flags[snap.index-1]){
 checkpoint=snap;banked=credit;
 const flag=flags[snap.index-1];
 p.clean=false;p.extra=snap.elapsed;p.key=snap.key;p.lava=flag.y+165;
 p.camera=flag.y-240;p.x=flag.x;p.y=flag.y;p.score=snap.score;p.power=0;if(deadline)deadline=Math.ceil((end-p.x)/2.48)+150;
 cam=p.x-98;
 stars.forEach((a,i)=>a.used=snap.collected[i]);orbs.forEach(a=>a.used=a.x<p.x);
 box.forEach((a,i)=>{
 if(a.x>=p.x)return;
 a.used=true;a.visited=true;a.broken=snap.broken[i];
 if(a.broken&&a.path)reveal(a);
 });
 notify('깃발 '+snap.index+'에서 다시 출발!');
 }
 play();
}
function hit(direction){
 if(p.inv>0||p.shine>t)return;
 pulse(p.x,p.y-14,'#ff776e');p.hurtAt=t;p.clean=false;p.climb=p.duck=false;p.slam=false;vibrate(26);
 p.inv=90;p.v=direction*4;p.u=-4;
 if(p.power>0){
 p.power--;p.changed=-100;shots=[];p.ice=p.spark=0;notify(p.power?'불꽃이 꺼졌어요! 불씨 열매를 먹으세요':'아기 고양이! 한 번 더 맞으면 실패');
 }else{p.hp=0;reason='아기 고양이가 공격을 받았어요'}
 tone(120,.3);burst(p.x,p.y-12,'#ff6369');
}
function surfaceAt(a,x){
 return a.slope?a.base+a.slope*Math.max(0,Math.min(1,(x-a.x)/a.len)):a.y;
}
function terrain(){
 for(const a of tiles){
 if(Math.abs(a.x-p.x)>650)continue;
 if(a.kind==='m'||a.kind==='L'){
 const next=a.base+(a.kind==='L'?53:24)*Math.sin((t+a.x)*.036);
 a.prevY=a.y;
 if(p.floor===a)p.y+=next-a.y;
 a.y=next;
 }
 if(a.kind==='c'&&a.crack&&t>=a.crack+150)a.crack=0;
 if(a.kind==='c'){
 const fall=a.crack?Math.max(0,t-a.crack-31):0;
 a.y=a.base+.48*fall*fall;a.gone=a.y>a.base+88;
 }
 if(a.gone&&p.floor===a)p.floor=null;
 if(a.trap){
 a.height=a.kind==='s'?15:Math.max(0,Math.sin((t+a.x)*.045))*76;
 if(a.height>4&&Math.abs(a.trap-p.x)<21&&p.y>a.y-a.height&&p.y<a.y+16)hit(-p.dir);
 }
 }
}
function encounters(){
 for(const f of foes){
 if(f.hp<=0||f.frozen>t)continue;
 const phase=t+Math.floor(f.left);
 if(f.kind==='A'&&Math.abs(p.x-f.x)<210&&phase%104===0)bolts.push({x:f.x,y:f.y-14,v:p.x<f.x?-2.5:2.5,u:0,arrow:true});
 if(f.kind==='f')f.y=f.base-54+Math.sin(phase*.052)*33;
 if(f.kind==='j')f.y=f.base-Math.max(0,Math.sin(phase*.055))*62;
 if(f.boss)bossPattern(f);
 }
 for(const a of bolts){
 a.x+=a.v;a.y+=a.u;
 if((!p.duck||a.y>=p.y-21)&&Math.hypot(p.x-a.x,p.y-12-a.y)<15){if(a.web)p.web=t+52;hit(Math.sign(a.v));a.hit=true}
 }
 bolts=bolts.filter(a=>!a.hit&&Math.abs(a.x-p.x)<345&&a.y<p.line+100);
}
function climbVine(dir){
 const vertical=Number(down(5))-Number(down(4));
 if(!vertical)p.detach=false;
 if(p.climb&&p.buffer>0)p.detach=true;
 if(p.detach)return null;
 if(dir||p.slam||p.buffer>0||(!vertical&&!p.climb))return null;
 const vine=box.find(b=>b.kind==='vine'&&b.used&&!b.broken&&Math.abs(b.x-p.x)<14&&
   p.y<=b.y-12&&p.y>=b.y-110&&(vertical<0||p.y<b.y-12));
 if(!vine)return null;
 p.v=0;p.air=false;p.grace=6;
 return Math.max(vine.y-108,Math.min(vine.y-12,p.y+vertical*2.8))-p.y;
}
// Two viewports of backtracking. Keep required pickups accessible until collected.
function advanceLimit(){
 if(p.score<goal)return;
 const safeLeft=p.keyAt&&!p.key?p.keyAt.x-240:Infinity;
 p.leftLimit=Math.max(p.leftLimit,Math.min(p.x-640,safeLeft));
}
function step(){
 if(room){if(room.tower)towerStep(room);else roomStep();return}
 if(towerAvailable()&&Math.abs(p.x-265)<28&&p.y>=232&&down(4)){towerEnter();return}
 const wasFlying=p.u>1;updateLevel();
 t++;flashes=flashes.filter(e=>t-e.time<e.life);terrain();encounters();challenges();
 for(const f of foes)if(f.hp<=0&&f.defeated==null){f.defeated=t;if(!f.boss&&Math.abs(f.x-p.x)<350)burst(f.x,f.y-10,'#f9c697')}
 for(const v of particles){v.x+=v.v;v.y+=v.u;v.u+=.13;v.life--}
 particles=particles.filter(v=>v.life>0);
 for(const flag of flags)if(p.x>=flag.x&&p.y<flag.y+29&&(!checkpoint||flag.index>checkpoint.index)){
 checkpoint={elapsed:t+p.extra,key:p.key,index:flag.index,score:p.score,collected:stars.map(a=>!!a.used),broken:box.map(b=>!!b.broken)};
 checkpoint.credit=banked;save.flags510[n]=checkpoint;persist();
 pulse(flag.x,flag.y-48,'#a7ffe1','저장 완료');
 burst(flag.x,flag.y-35,'#7effcf');tone(830,.28);notify('깃발 '+flag.index+' · 재도전 위치 저장');
 }

 const pool=pools.find(a=>p.x>=a.x&&p.x<a.x+a.len&&p.y>a.y);
 const swimming=!!pool;
 if(swimming&&p.buffer>0){p.u=-5.7;p.buffer=0;p.air=false;p.grace=0;p.slam=false;tone(490)}
 const dir=Number(down(1))-Number(down(0));
 const climbSpeed=climbVine(dir);
 p.climb=climbSpeed!==null;
 moveHorizontal(p,dir,swimming);
 if(p.buffer>0&&p.wallTime>=t&&p.grace<=0){p.buffer=0;p.u=-9.9;p.v=p.wallDir*5;p.air=false;p.wallTime=0;p.slam=false;jumpAt=t;pulse(p.x,p.y-8,'#fff2cbab','',true);tone(770)}
 if(p.buffer-->0&&(p.grace>0||!p.air)){p.buffer=0;const air=p.grace<=0;if(air){p.air=true;dblAt=t;pulse(p.x,p.y-4,'#ffe492','',true)}else{jumpAt=t;pulse(p.x,p.y,'#fff2cbab','',true)}p.u=(!air&&Math.abs(p.v)>2.8?-9.9:-9.6)*(p.wing>t?1.16:1);p.grace=0;p.slam=false;tone(590)}
 p.grace--;p.inv--;p.cool--;
 const prev=p.y,oldX=p.x;
 // The starting grove and flag shelters are protected from wind.
 const sheltered=theme==='역풍'&&box.some(b=>p.x>=b.base.x&&p.x<b.base.x+b.base.len-42);
 const riding=p.floor;
 if(riding?.slope&&p.duck)p.v=Math.max(-6,Math.min(6,p.v+Math.sign(riding.slope)*.25));
 p.floor=null;
 advanceLimit();
 p.x=Math.min(end+15,Math.max(p.leftLimit,p.x+p.v+(riding?.kind==="="?1.12:0)-(theme==="역풍"&&!sheltered&&t%240<114?.62:0)));
 if(p.x===p.leftLimit&&p.v<0){p.v=0;if(dir<0&&p.leftLimit>10&&t>=until)notify("여기까지만 돌아갈 수 있어요 →")}
 if(swimming)p.u=Math.min(2.8,p.u+.22);else p.u+=(down(3)&&p.u<0?.43:.73)*(theme==='활공'?.79:1);if(p.glide>t&&down(3)&&!p.slam)p.u=Math.min(2.1,p.u);
 if(!p.slam&&tiles.some(a=>a.kind==='J'&&Math.abs(a.x+65-p.x)<34&&p.y<=a.y+1&&p.y>a.y-181)){
   p.u=Math.max(-7,p.u-1.75);p.air=false;
 }
 if(p.climb){p.x=oldX;p.u=climbSpeed}
 p.y+=p.u;if(p.y<p.line-218){p.y=p.line-218;p.u=Math.max(0,p.u)}
 if(down(2)&&weapon()&&p.cool<0&&shots.length<2){shots.push({element:weapon(),x:p.x,y:p.y-14,v:p.dir*5.3,u:1,life:46});p.cool=24;tone(870)}
 for(const a of tiles)if(!a.gone&&Math.abs(p.x-a.x-a.len/2)<a.len/2+6&&
 (prev<=(a.prevY??surfaceAt(a,oldX))&&p.y>=surfaceAt(a,p.x)||a.slope&&riding===a&&p.u>=0)){
 p.y=surfaceAt(a,p.x);p.u=0;p.grace=6;p.air=false;p.floor=a;
 if(a.kind==='c'&&!a.crack)a.crack=t;
 if(a.pad&&Math.abs(p.x-a.pad)<21){p.u=-12;p.grace=0;p.floor=null;p.slam=false;jumpAt=t;tone(705);burst(p.x,p.y,'#94ffac')}

 }
 for(const f of foes)if(f.hp>0&&f.frozen>t&&Math.abs(p.x-f.x)<19&&prev<=f.y-21&&p.y>=f.y-21){p.y=f.y-21;p.air=false;p.grace=6;p.u=0;p.floor=f}
 blockMotion(oldX,prev);moveDrops();
 if(p.floor){p.combo=0;if(p.slam){vibrate(12);slamShake=7;burst(p.x,p.y,cream)}p.slam=false}
 if(wasFlying&&p.floor){
   landing=t;
   pulse(p.x,p.y,'#fff2cbab','',true);
 }
 if(slamShake>0)slamShake--;
 if(p.floor&&p.brake&&t%4===0)pulse(p.x+p.dir*6,p.y,'#fff2cb88','',true);
 const surface=pools.find(a=>p.x>=a.x&&p.x<a.x+a.len&&((prev-a.y)*(p.y-a.y)<=0||oldX<a.x||oldX>=a.x+a.len));
 if(surface&&p.y>=surface.y-12&&t-waterTime>13){
 waterTime=t;splashX=p.x;splashY=surface.y;splashSfx();
 }
 for(const pit of pits)if(p.x>pit.x&&p.x<pit.x+pit.width&&p.y>=pit.y-4&&p.y<=pit.y+12)hit(-p.dir);
 entry=box.find(b=>b.path&&b.broken&&!b.visited&&Math.abs(p.x-b.x)<36&&p.y>b.y+10);
 if(entry&&down(5)){openRoom();return}
 for(const a of orbs)if(!a.used&&Math.hypot(a.x-p.x,a.y-p.y+14)<24){a.used=true;effect(a.kind)}
 if(p.pull>t)for(const a of stars)if(!a.used&&!a.locked&&Math.abs(a.x-p.x)<130){
 const d=Math.hypot(a.x-p.x,a.y-p.y+12);
 if(d<130){a.x+=(p.x-a.x)*.22;a.y+=(p.y-12-a.y)*.22}
 }

 for(const a of stars)if(!a.locked&&!a.used&&Math.hypot(a.x-p.x,a.y-p.y+12)<20){
 a.used=true;collect(a.moon?12:1);tone(a.moon?1320:1100);burst(a.x,a.y,'#ffe492');
 if(a.moon)pulse(a.x,a.y-14,gold,'+12');
 if(a.moon)notify('달빛 보너스!  별 +12');
 }
 for(const s of shots){
 s.x+=s.v;
 const old=s.y;s.y+=s.u;s.u+=.38;s.life--;
 for(const a of tiles)if(!a.gone&&s.x>=a.x&&s.x<=a.x+a.len&&old<=surfaceAt(a,s.x-s.v)&&s.y>=surfaceAt(a,s.x)){s.y=surfaceAt(a,s.x)-1;s.u=-3.8;break}
 }
 shots=shots.filter(s=>!s.hit&&s.life>0&&s.y<p.line+110);
 for(const f of foes){
 if(f.hp<=0||f.frozen>t)continue;
 if(f.rolling){shell(f);if(!f.hp)continue}
 else{f.x+=f.v;if(f.x<f.left||f.x>f.right)f.v*=-1}
 const h=f.boss?38:20,r=f.boss?26:16;
 for(const s of shots)if((!f.boss||p.x>end-425)&&f.hp>0&&!s.hit&&Math.abs(s.x-f.x)<r&&s.y>=f.y-h&&s.y<=f.y){s.hit=true;if(f.boss)hurtBoss(f);else if(s.element==='얼음'){f.frozen=t+230}
 else if(s.element==='번개'){
 for(const e of foes)if(!e.boss&&e.hp&&Math.hypot(f.x-e.x,f.y-e.y)<195){e.hp=0;burst(e.x,e.y-8,'#93fcff')}
 }else if(f.kind!=='K')f.hp--;burst(f.x,f.y-15,gold);tone(165)}
 if(f.frozen>t||f.hp<=0||Math.abs(p.x-f.x)>r||p.y<f.y-h||p.y-(bodyHeight()-2)>f.y)continue;
 if((p.shine>t||(p.floor?.slope&&p.duck&&Math.abs(p.v)>4.2&&f.kind!=='z'))&&!f.boss){f.hp=0;burst(f.x,f.y-10,gold);continue}
 if(f.kind==='z'){hit(p.x<f.x?-1:1);continue}
 if(f.ignore>t)continue;
 if(f.kind==='shell'&&!f.rolling){
 f.rolling=(p.x<f.x?1:-1)*5;f.ignore=t+15;tone(430);continue;
 }
 if(prev<=f.y-h+6&&p.u>=0){
 if(f.boss){hurtBoss(f);slamShake=7;vibrate(20)}
 else if(f.kind==='q'||f.kind==='shell'){f.kind='shell';f.v=f.rolling=0;f.ignore=t+12;slamShake=4;tone(390)}
 else{f.hp--;slamShake=4;vibrate(10)}
 p.slam=false;if(!f.boss&&++p.combo>1){collect(p.combo*2);pulse(p.x,p.y-35,gold,'×'+p.combo);notify(p.combo+'연속 밟기!')}
 p.u=down(3)?-10.2:-6.1;p.air=false;burst(f.x,f.y-h,gold);p.y=f.y-h;p.grace=0;tone(310)}
 else hit(p.x<f.x?-1:1)
 }
 cam=Math.max(0,p.leftLimit-10,Math.min(end-246,p.x-98))+(slamShake>0?(Math.random()-.5)*4:0);
 const follow=Math.min(p.line-236,p.y-98);
 p.camera+=Math.max(-6,Math.min(6,(follow-p.camera)*.14))+(slamShake>0?(Math.random()-.5)*3.5:0);
 if(p.y>p.line+85||!p.hp){if(!reason)reason='구덩이에 떨어졌어요';save.lives=Math.max(0,save.lives-1);if(!save.lives)delete save.flags510[n];reason+=save.lives?' · 목숨 '+save.lives:' · 목숨 소진, 단계 처음부터';persist();tone(95,.5);panel('lost')}
 else if((!p.keyAt||p.key)&&p.x>=end-14&&p.score>=goal&&foes[foes.length-1].hp<=0){
 bonus=50+50*Math.min(5,Math.max(0,Math.floor((p.exitY-p.y)/30)));
 if(adventure){
   adventure.moonBest=Math.max(adventure.moonBest||0,p.score+bonus);
   try{localStorage.setItem('cape1',JSON.stringify(adventure))}catch{}tone(1046,.5);panel('win');return
 }
 delete save.flags510[n];save.lastStage=Math.min(n+1,30);
 const r=record();p.newBest=p.score+bonus>(save.best[n]||0);p.newTime=p.extra+t<(r.time||Infinity);r.clear=true;r.clean=!!(r.clean||p.clean);r.time=Math.min(r.time||Infinity,p.extra+t);
 save.at=Math.max(save.at,n+1);save.best[n]=Math.max(save.best[n]||0,p.score+bonus);persist();tone(1046,.5);panel('win');
 }
}
const ink='#251c38',gold='#ffcd54',cream='#fff3cd';
function rect(x,y,a,b,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),a,b)}
function text(s,x,y,size=12,col=cream){g.fillStyle=col;g.font='bold '+size+'px sans-serif';g.fillText(s,x,y)}
// The scene uses logical world units. Only the rendering surface is supersampled.
const tau=Math.PI*2;
function gradient(y,height,...colors){
 const fill=g.createLinearGradient(0,y,0,y+height);
 colors.forEach((c,i)=>fill.addColorStop(i/(colors.length-1),c));return fill;
}
function paint(fill,line,weight=1){
 if(fill){g.fillStyle=fill;g.fill()}
 if(line){g.strokeStyle=line;g.lineWidth=weight;g.lineJoin='round';g.lineCap='round';g.stroke()}
}
function oval(x,y,rx,ry,fill,line,weight,rotation=0){
 g.beginPath();g.ellipse(x,y,rx,ry,rotation,0,tau);paint(fill,line,weight);
}
function poly(points,fill,line,weight){
 g.beginPath();g.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
 if(fill)g.closePath();paint(fill,line,weight)
}
function glow(x,y,r,color){
 const fog=g.createRadialGradient(x,y,0,x,y,r);
 fog.addColorStop(0,color);fog.addColorStop(1,color.slice(0,7)+'00');
 g.fillStyle=fog;g.fillRect(x-r,y-r,r*2,r*2);
}
function gem(x,y,r,color=gold){
 const pts=[];
 for(let k=0;k<10;k++){
 const a=tau*k/10-Math.PI/2,s=k%2?r*.5:r;
 pts.push(x+s*Math.cos(a),y+s*Math.sin(a));
 }
 poly(pts,color,'#743b38',.75);
 poly([x,y-r*.82,x+.6,y,x-r*.72,y-r*.23,x-r*.27,y-r*.29],cream);
}
function spark(x,y,col){
 poly([x,y-5,x+1,y-1,x+4,y,x+1,y+1,x,y+5,x-1,y+1,x-4,y,x-1,y-1],col);
 oval(x,y,.9,.9,'#fff');
}
let landing=-100,jumpAt=-100,dblAt=-100,slamShake=0,waterTime=-100,splashX=0,splashY=0;
function cat(model=p){
 const isLive=model===p,actor=isLive&&room?room:model,air=actor===room?!room.floor:model.grace<=0;
 const run=air?0:Math.min(1,Math.abs(actor.v)*.4),walk=Math.sin(t*.38)*run;
 const grow=model.changed!=null&&t>=model.changed&&t-model.changed<27;
 const land=isLive&&t>=landing&&t-landing<8?1-(t-landing)/8:0;
 const jump=isLive&&t>=jumpAt&&t-jumpAt<8?1-(t-jumpAt)/8:0;
 const dbl=isLive&&t>=dblAt&&t-dblAt<12?1-(t-dblAt)/12:0;
 const scale=(model.power?1.22:.94)+(grow?.12*Math.sin((t-model.changed)*.5):0);
 const fire=model.power===2,fur=fire?'#ff7237':'#ffb347',shade=fire?'#ba3632':'#b95125',milk='#fff5d4';
 const sway=Math.sin(t*.19)*2+(air?actor.u*.34:0);
 const shadowBase=isLive&&actor===p&&p?.line!=null?Math.max(model.y,p.line):model.y;
 const heightAbove=Math.max(0,shadowBase-model.y);
 const shScale=Math.max(.32,1-heightAbove/120);
 if(heightAbove<110)oval(model.x,shadowBase,10*scale*shScale,2*shScale,'rgba(29,19,45,'+(0.4*shScale).toFixed(2)+')');
 g.save();g.translate(model.x,model.y);
 const sx=actor.dir*scale*(1+land*.16-jump*.14)*(actor.slam?.82:1);
 const sy=scale*(1-land*.22+jump*.20)*(actor.slam?1.22:1);
 g.scale(sx,sy);
 if(dbl>0&&actor===p)g.rotate((1-dbl)*Math.PI*2);
 if(actor.floor&&Math.abs(actor.v)>3.6){
   for(let i=0;i<3;i++)rect(-24-i*3,-4-i*4,6+i*2,1,'#fff1bba8');
 }
 if(actor.duck)g.scale(1.08,.56);
 if(!grow&&model.inv>0&&t%8<3)g.globalAlpha=.42;
 if(fire)glow(0,-14,22,'#ff803370');
 if(isLive&&(p.ice>t||p.spark>t||p.wing>t||p.pull>t)){
  const auraCol=p.spark>t?'#ffe866':p.ice>t?'#7aeaff':p.wing>t?'#98ffce':'#f294ff';
  g.save();g.strokeStyle=auraCol+'aa';g.lineWidth=1.4;g.setLineDash([4,4]);g.beginPath();g.arc(0,-13,18+Math.sin(t*.16)*2,t*.07,t*.07+tau);g.stroke();g.restore();
 }
 // Striped tail follows the hind legs.
 const tail=-10+sway+run*3;
 for(const [color,width] of [[ink,5],[fur,3.4]]){
 g.beginPath();g.moveTo(-4,-5);g.bezierCurveTo(-10,-1,-17,-3,-16,tail);paint(null,color,width);
 }
 oval(-16,tail,1.8,1.8,milk);
 poly([-14,-5,-16,-4],null,shade,1.5);
 for(const side of [-1,1]){
 const x=side*(air?5:3.4+3.1*walk),y=-2-(air?side<0?2:0:Math.max(0,side*walk)*3);
 oval(x,y,3,2,milk,ink,1.15);
 }
 g.translate(0,air?0:-Math.abs(walk)*1.2+Math.sin(t*.085)*.45);
 oval(0,-8,6,5.9,gradient(-14,12,fur,shade),ink,1.3);
 oval(1.8,-7,3.9,4.3,milk);
 // Multi-segment flowing cloth cape with golden starlight hem
 const segLen=4.2+run*2.2+(air?1.5:0),cPts=[[-3,-14]];
 for(let s=1;s<=5;s++){
  const u=s/5,wave=Math.sin(t*.26-s*1.05)*(1.8+run*2.4)*u;
  cPts.push([-3-segLen*s,-14+sway*1.5*u+wave+s*.9]);
 }
 const hemTop=cPts.map(([cx,cy])=>[cx,cy-1.6]);
 const hemBot=cPts.slice().reverse().map(([cx,cy],ri)=>{const s=5-ri;return [cx,cy+2.2+s*1.15]});
 g.beginPath();g.moveTo(hemTop[0][0],hemTop[0][1]);
 for(let i=1;i<hemTop.length;i++)g.lineTo(hemTop[i][0],hemTop[i][1]);
 for(let i=0;i<hemBot.length;i++)g.lineTo(hemBot[i][0],hemBot[i][1]);
 g.closePath();paint(gradient(-16,16,...costume().slice(2)),ink,1.05);
 const lastC=cPts[5];poly([lastC[0]+1,lastC[1]-1,lastC[0]+4,lastC[1]+4,lastC[0],lastC[1]+6],gold);
 if(t%6<3&&Math.abs(actor.v)>1.5)spark(lastC[0]-2,lastC[1]+1,cream);
 for(const side of [-1,1])oval(side*5.4,-8-(air?side*2:side*walk*2),2.1,3,fur,ink,1,side*.52);
 oval(.5,-12,7.2,2.3,costume()[3],ink,1);gem(3,-11,2.4);
 // Ears have a separate idle twitch, and the eyes blink independently.
 g.translate(1,0);
 const twitch=t%187<9?1.5:0;
 for(const d of [-1,1]){
 const a=d*(9+(d<0?twitch:0));
 poly([d*9,-18,a,-28,d*2,-23],fur,ink,1.15);
 poly([d*7.6,-21,a*.85,-25.4,d*4,-22],'#ea7770');
 }
 oval(0,-18.7,9.8,7.65,gradient(-26,14,'#ffe38a',fur,'#ec8138'),ink,1.2);
 for(let j=-1;j<=1;j++)poly([j*3-1,-25+Math.abs(j),j*3+.4,-22+Math.abs(j),j*3+1,-25+Math.abs(j)],shade);
 oval(1.5,-15.6,7.6,3.8,milk);
 for(const d of [-1,1]){
 const x=1.6+d*4;
 if(t%160>154)poly([x-1.3,-19,x+1.3,-19],null,ink,1);
 else{oval(x,-19,1.65,2.5,ink);oval(x+.45,-20,.65,.82,'white')}
 oval(d*7,-16.7,1.5,.7,'#ff9982');
 for(let h=0;h<2;h++)poly([d*7,-16+h*1.4,d*11,-16.6+h*2],null,ink,.55)
 }
 poly([.5,-17,3,-17,1.8,-15.6],ink);poly([.4,-15,1.8,-15.6,3.1,-15],null,ink,.6);
 g.restore();
}
function enemy(f){
 const k=f.kind,beat=Math.sin((t+f.left)*.18),dir=f.v>0?-1:1;
 const color=f.boss?['#d54165','#439db6','#4985cd','#8957ae','#e26134'][region]:
 ({q:'#39b3a0',shell:'#39b3a0',f:'#e56eb4',K:'#537692',A:'#af4e4c',z:'#e23d53',j:'#4cb689'})[k]||'#946bd1';
 g.save();g.translate(f.x,f.y);
 if(f.boss){
 if(f.warn)glow(0,-37,34,'#ff5545c0');
 if(f.shield>t)oval(0,-20,27,24,'#80ddff44','#92ebff',1.2);
 oval(0,-58,17,7,'#291738de');
 for(let i=-1;i<2;i++)oval(9*i,-58,3.2,3.2,i+2<=f.hp?'#ff7468':'#594366');
 if(f.warn)text('!',20,-42,16);
 g.scale(1.8,1.8);
 }
 g.scale(dir,1);
 if(k!=='f')oval(0,0,12,2.1,'#140d275e');
 if(k==='shell'||k==='q'){
 if(k==='shell'&&f.rolling)poly([-26,-6,-4,-7,-10,-3],cream);
 oval(0,-7,12,7.5,gradient(-15,16,'#9bffb8',color,'#114760'),ink,1.4);
 for(let d=-1;d<=1;d++)poly([d*6-3,-5,d*6,-12,d*6+3,-5],null,'#136272',1);
 oval(0,-3,13,2.5,'#fff1c6',ink,1);
 if(k==='shell'){g.restore();return}
 }
 if(k==='q')g.translate(-6,-3);
 for(const d of [-1,1]){
 if(k==='f'||f.boss&&(region===1||region===4)){
 const y=-16+beat*7;
 poly([d*5,-13,d*21,y-5,d*18,y+4,d*14,y+3,d*11,-6],gradient(-20,15,'#fffacb','#dc99da'),ink,1);
 }
 if(k==='j')oval(d*5,-21,3,8,color,ink,1,d*.25);
 if(k!=='f')oval(d*6,-2-Math.max(0,beat*d)*1.8,3.6,2.5,'#512544',ink,.9);
 }
 if(k==='z')for(let j=-2;j<=2;j++){
 const x=j*5,y=-30+Math.abs(j)*4;
 poly([x-4,-12,x*1.5,y,x+4,-12],gradient(y,15,cream,'#fb7058'),ink,1);
 }
 g.scale(1,1+beat*.045);
 oval(0,-10,10.7,10,gradient(-21,20,'#fff5bf',color, color,'#44204b'),ink,1.2);
 oval(-1,-9,8.7,5.6,'#2e2142');
 for(const d of [-1,1])oval(-1+d*4,-10,1.5,2.6,f.boss?'#ffca49':cream,null,1,d*.28);
 if(k==='e'||k==='j')oval(-4,-20,5,2.2,'#92db75',ink,.8,.52);
 if(k==='f')poly([-4,-7,-1,-3,2,-7],gold);
 if(k==='K'){
 poly([-11,-11,-7,-20,4,-23,11,-15,11,-10,1,-12,-1,-6,-4,-12],gradient(-23,15,cream,'#648bb0'),ink,1);
 poly([-14,-12,-4,-12,-4,-4,-9,0,-14,-4],'#407590',gold,1.2);
 }
 if(k==='A'){
 poly([-12,-16,-8,-23,11,-19,16,-12,9,-15,-10,-14],'#d33c39',ink,1);
 g.beginPath();g.arc(-10,-9,8,Math.PI*.55,Math.PI*1.45);paint(null,gold,1.5);
 poly([-14,-16,-11,-9,-14,-2],null,cream,.65);
 }
 if(f.boss){
 poly([-9,-18,-11,-26,-5,-22,0,-29,5,-22,11,-26,9,-18],gradient(-29,12,cream,gold,'#c6602f'),ink,1.1);
 oval(0,-22,2,2.6,'#cc2248',cream,.6);
 for(const d of [-1,1])poly([d*6,-6,d*3,-6,d*5,-2],cream);
 }
 g.restore();
}
// Render repeating scenery once per level, then scroll at three depths.
let landscape;
function layer(width,height,drawLayer){
 const surface=document.createElement('canvas'),screen=g;
 surface.width=width*2;surface.height=height*2;g=surface.getContext('2d');g.scale(2,2);
 try{drawLayer()}finally{g=screen}
 return surface;
}
function crystal(x,y,h,r,shade){
 poly([x-r,y,x-r,y-h*.68,x,y-h,x+r,y-h*.74,x+r,y],gradient(y-h,h,'#fcfaff',shade,'#393679'));
 poly([x,y-h,x+r,y-h*.74,x+r,y,x-1,y],'#19135355');
 poly([x-r,y-h*.68,x,y-h*.57,x+r,y-h*.74,x,y-h],'#ffffff65');
 rect(x-r+1,y-h*.62,1,h*.6,'#ffffff80');
}
function backdrop(){
 const snow=region===2,night=region===3,castle=region===4,cave=region===1;
 let seed=n*7121;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function repeat(x,drawOne){
 for(const shift of [x,x-480,x+480])if(shift>-100&&shift<580)drawOne(shift)
 }
 const sky=layer(320,320,()=>{
 rect(0,0,320,320,gradient(0,248,w[1],w[2],night?'#7876a3':cave?'#655897':castle?'#eb9679':'#fff2cd'));
 const mx=222+n%4*16;
 if(!cave){
 glow(mx,82,100,night?'#a0ebff86':'#fff5aec9');
 oval(mx,82,22,22,night?'#e4faff':'#fff7d6');
 if(night)for(let i=0;i<7;i++)oval(mx-11+rand()*22,71+rand()*22,rand()*4,2,'#7fa3bc33');
 for(let j=0;j<80;j++)rect(rand()*320,rand()*151,rand()+.5,1,'#ffffff80');
 }
 });
 const far=layer(480,320,()=>{
 if(!cave)for(let k=0;k<9;k++){
 const y=55+rand()*90,r=18+rand()*18;
 repeat(rand()*480,x=>{
 oval(x,y,r*2.1,3,'#fff6df50');oval(x-r*.4,y-4,r,7,'#fff6df60');
 oval(x,y-8,r*.58,11,'#fff6df66');oval(x+r*.8,y-3,r*.71,5,'#fff6df66');
 });
 }
 for(let j=0;j<2;j++){
 const base=night?['#5c588e','#393d73']:cave?['#584a83','#38346a']:castle?['#75598b','#574676']:snow?['#91aed9','#5d86bc']:['#81aebe','#539598'];
 for(let i=0;i<10;i++){
 const y=93+rand()*45+j*44,r=52+rand()*30;
 repeat(i*48+j*23,x=>{
 poly([x-r,240,x-27,y+33,x-13,y+23,x,y,x+25,y+30,x+r,240,x+r,320,x-r,320],base[j]);
 poly([x,y,x+25,y+30,x+r,240,x+7,y+48,x+14,y+35], '#2c326b33');
 if(snow||(!night&&!cave&&j===0))poly([x-26,y+32,x-13,y+23,x,y,x+25,y+30,x+11,y+21,x+12,y+29,x-2,y+14,x-10,y+25,x-12,y+22],snow?'#effbff':'#ecf4deae');
 });
 }
 }
 if(cave)for(let i=0;i<14;i++)crystal(i*36,219,70+rand()*95,17,'#9688d2');
 if(!night&&!cave&&!castle){
 rect(0,196,480,124,gradient(196,87,snow?'#d3f6ff':'#97e4d8','#387a9b'));
 for(let k=0;k<180;k++)rect(rand()*480,197+rand()*70,rand()*21,1,'#ffffff55')
 }
 });
 const mid=layer(480,320,()=>{
 for(let i=0;i<16;i++){
 const x=i*30,y=135+rand()*65;
 if(cave){
 const h=30+rand()*135;
 repeat(x,u=>{
 poly([u-32,0,u-10,h-20,u,h,u+18,h*.42,u+21,0],'#241c4c');
 crystal(u,270,h*.75+13,15,'#6b5dcb');
 });
 }else if(castle){
 const a=y-55;
 repeat(x,u=>{
 rect(u-16,a,32,300-a,gradient(a,140,'#50436d','#2b274c'));
 poly([u-19,a,u,a-38,u+19,a], '#342648');
 rect(u,a-51,1,17,ink);poly([u,a-51,u+14,a-47,u,a-43],'#db6451');
 for(let l=0;l<4;l++){rect(u-5,a+9+l*26,10,16,'#302640');rect(u-3,a+12+l*26,5,11,l%3?'#eea453':'#52406c')}
 });
 }else if(night){
 repeat(x,u=>{
 poly([u-20,280,u-8,121,u-21,16,u+10,0,u+6,160,u+22,280],'#232445');
 poly([u,157,u-32,106,u-48,92,u-26,100,u,129,u+30,92,u+42,91,u+10,149],'#232445');
 for(let j=0;j<8;j++)oval(u-30+j*8,91+6*Math.sin(j),10,9,'#202348');
 for(let a=0;a<5;a++)oval(u+a*7-13,40+14*Math.sin(i+a),31,37,'#202248');
 });
 }else if(snow){
 repeat(x,u=>{
 for(let j=0;j<5;j++){
 const h=y-20+j*13,r=8+3*j;
 poly([u-r,h+23,u,h,u+r,h+23,u,h+18],'#36688b');
 poly([u-r*.8,h+19,u,h,u+r*.8,h+19,u,h+13],'#d3f2ff');
 }
 })
 }else{
 repeat(x,u=>{
 oval(u,y+115,74,92,'#397d79');
 oval(u,y+80,40,55,'#469683');
 for(let j=0;j<9;j++)oval(u-24+6*j,y+35+Math.sin(i+j)*7,11,11,'#63b17c');
 });
 }
 }
 if(cave)for(let i=0;i<18;i++)glow(rand()*480,rand()*200,27,'#aa7dff4d');
 });
 const close=layer(480,320,()=>{
 for(let i=0;i<8;i++){
 const y=148+rand()*75,x=i*60+25;
 if(castle){
 if(i%3)continue;
 rect(x,54,13,247,'#261f41');rect(x-6,64,25,7,'#40345b');
 poly([x+2,76,x+30,76,x+30,151,x+16,139,x+2,151],'#862d52');
 gem(x+16,95,9)
 }else if(cave){
 glow(x,y+20,54,'#5fd9fa60');crystal(x,270,260-y,13,'#50cde3');crystal(x+15,270,242-y,7,'#7875ff')
 }else if(snow){
 for(let j=0;j<3;j++)crystal(x+j*9,277,280-y-rand()*40,7,'#69b4db')
 }else{
 const c=night?'#191936':'#2c6057';
 poly([x-18,280,x-4,y,x+5,y-25,x+7,230,x+22,280],c);
 poly([x,y+33,x-24,y-11,x+3,y+17,x+27,y-12],c);
 for(let a=0;a<6;a++)poly([x+a-3,y+24,x+a-5,y+47+a*3,x-5+a,253],null,a%2?'#113d484f':'#aaffdd17',1.2);
 for(let l=0;l<3;l++)for(let j=0;j<15;j++){
 const u=x-28+rand()*57,v=y-12+rand()*27-l*9;
 const leaf=night?['#182442','#234060','#27606b'][l]:['#20716b','#379464','#81c751'][l];
 oval(u,v,11,12,gradient(v-12,24,leaf,leaf,night?'#162a46':l===2?'#3e9e5a':'#217665'));
 for(let m=0;m<17;m++){
 const px=u+Math.sin(m*16+v)*10,py=v-10+Math.cos(m*21+u)*5;
 oval(px,py,2+m%3,2+m%2,leaf);
 if(m%3===0)oval(px-1,py-1.7,1.9,.9,night?'#72bcaf55':'#efff963f',null,0,-.45)
 }
 }
 }
 }
 });
 return {sky,far,mid,close,n,moon:!!adventure};
}
function panorama(){
 const bg=window._cpBgs?.[region];
 if(bg&&bg.complete&&bg.naturalWidth>0){
  const aspect=bg.naturalWidth/bg.naturalHeight;
  const dh=320,dw=dh*aspect;
  const px=-(((cam*.18)%dw)+dw)%dw;
  const py=Math.max(-24,Math.min(12,-(p.camera||0)*.09));
  g.drawImage(bg,px,py,dw,dh);
  if(px+dw<320)g.drawImage(bg,px+dw-1,py,dw,dh);
  if(px>0)g.drawImage(bg,px-dw+1,py,dw,dh);
  // Subtle stage tint wash so each stage feels distinct while showcasing painterly art
  const wash=['#ffb88c14','#72d8ff10','#a4e4ff12','#2c18541f','#20104a1e'][region];
  rect(0,0,320,320,wash);
 }else{
  if(!landscape||landscape.n!==n||landscape.moon!==!!adventure)landscape=backdrop();
  g.drawImage(landscape.sky,0,0,320,320);
  for(const [layer,speed] of [[landscape.far,.09],[landscape.mid,.28],[landscape.close,.54]]){
   const x=-Math.round((cam*speed+(speed===.09?t*.06:0))*3%1440)/3;
   g.drawImage(layer,x,0,480,320);
   if(x<-159)g.drawImage(layer,x+480,0,480,320);
  }
 }
 const snow=region===2,night=region===3;
 if(region===0){
  for(let j=0;j<3;j++){
   const x=(t*.27+50+j*16+32000-cam*.12)%360-10,y=85+j%2*6;
   poly([x-4,y+2*Math.sin(t*.18+j),x,y+2,x+4,y+2*Math.sin(t*.18+j)],null,'#42517c',1);
  }
 }
 for(let i=0;i<(snow?64:26);i++){
  const x=(i*83+34000-cam*.68+Math.sin(t*.016+i)*8)%340-10,y=snow?(i*139+t*(.27+i%5*.12))%280:46+i*71%205+8*Math.sin(t*.029+i);
  if(night||region===1||region===4)glow(x,y,5+3*Math.sin(t*.08+i),night?'#e6ff68bf':region===1?'#70eafdb0':'#ffe48899');
  oval(x,y,snow?1.1:.9,.9,night?'#ffffab':'#fffcdfd2')
 }
}
function atmosphere(){
 const progress=Math.min(1,p.x/end);
 if(region===0||region===2){
   const dusk=g.createLinearGradient(0,0,0,275);
   dusk.addColorStop(0,'#522c93');dusk.addColorStop(.68,'#ff8746');dusk.addColorStop(1,'#ffda6b00');
   g.save();g.globalAlpha=progress*.54;rect(0,0,320,285,dusk);g.restore();
 }
 if(region===0||region===3)for(let j=0;j<6;j++){
   const x=(34700+j*71+t*.32-cam*.36)%365-18,y=117+Math.sin(t*.043+j)*13+j*19;
   const wing=1.2+Math.abs(Math.sin(t*.22+j))*2.4;
   for(const d of [-1,1])oval(x+d*wing*.7,y,wing,2.4,region===0?'#fff2a9':'#8afbe6',null,0,d*.6);
   oval(x,y,1,2,'#503353');
 }
 if(region===1){
   for(let i=0;i<10;i++){
     const x=(i*41+30000-cam*.49)%340-10,h=26+(i*71)%75;
     poly([x-16,0,x+11,0,x,h],'#17112f94');
     poly([x-9,0,x+3,0,x,h-5],'#57438188');
     const drop=(t+i*49)%140;
     if(drop<54)oval(x,h+drop*drop*.08,1,2,'#95deff9e');
   }
 }
 if(region===4||n===20){
   for(let j=0;j<45;j++){
     const x=(j*53+75000-t*.84-cam*.6)%350,y=(j*137+t*4)%300;
     poly([x,y,x-2,y+9],null,'#a7d5ff55',.8);
   }
   if(!save.calm&&t%487<14){
     const x=80+n*31%157;
     poly([x,0,x-22,42,x+3,39,x-36,102,x-9,46,x-31,52],'#ecf8ffaa');
     rect(0,0,320,290,'#dddfff12');
   }
 }
}
function specialTerrain(a){
 const {x,y,len,kind}=a;
 if(a.slope){
   const z=y+a.slope,bottom=Math.max(y,z,p.camera+320)+20;
   poly([x,y,x+len,z,x+len,bottom,x,bottom],gradient(Math.min(y,z),165,w[4],w[3],ink));
   const rim=region===2?'#e6ffff':'#caee73';
   for(let j=4;j<len-7;j+=12){
     const h=surfaceAt(a,x+j);
     poly([x+j,h+2,x+j+4,h+11+j%5,x+j+10,h+3],w[3]);
     if(region===0)poly([x+j,h,x+j+Math.sin(t*.05+j)*3,h-5],null,'#c6f56b',1.5);
   }
   poly([x,y,x+len,z],null,rim,4);
   poly([x,y+17,x+len,z+17],null,'#ffffff55',1);
   return true;
 }
 if(kind==='='){
   const hue=['#b93144','#536087','#238caa','#4f497f','#982d42'][region];
   rect(x,y,len,54,ink);rect(x+3,y+5,len-6,42,gradient(y+4,43,hue,ink));
   for(let j=10;j<len-28;j+=33){
     rect(x+j,y+12,24,19,ink);rect(x+j+2,y+14,20,15,gradient(y+14,15,cream,'#ff9638'));
     rect(x+j+11,y+14,2,15,ink);
   }
   rect(x+1,y+37,len-2,3,gold);rect(x,y,len,4,'#75fff2');
   for(let j=t%21;j<len-6;j+=21)poly([x+j,y-3,x+j+5,y+1,x+j,y+5],null,cream,1.6);
   for(const j of [23,48,len-48,len-23]){
     oval(x+j,y+52,10,10,ink,'#969cb8',2);
     oval(x+j+5*Math.cos(t*.12),y+52+5*Math.sin(t*.12),2,2,gold);
   }
   return true;
 }
 if(kind==='J'){
   const col=g.createLinearGradient(0,y-185,0,y);
   col.addColorStop(0,'#73eeff00');col.addColorStop(1,'#5deeff77');
   rect(x+31,y-185,68,185,col);
   for(let j=0;j<8;j++){
     const v=y-(t*2+j*23)%184,u=x+65+17*Math.sin(t*.04+j);
     poly([u-6,v+4,u,v,u+6,v+4],null,'#d3ffffaa',1.6);
   }
   rect(x+26,y,78,15,ink);rect(x+29,y,72,3,'#98fff4');
   for(let j=0;j<4;j++)oval(x+39+17*j,y+9,7,2,'#70e9ff',null,0,t*.22);
 }
 return false;
}
function earth(a){
 const {x,y,len,kind}=a,h=a.ledge?14:Math.max(14,320+p.camera-y);
 const snow=region===2||kind==='i';
 const soil=['#7e4942','#3c3476','#436597','#303553','#513f5e'][region];
 const top=({i:'#78dfff',m:'#8ce2ce',c:a.crack?'#ff7267':'#de9766',roof:'#efb45e'})[kind]||['#7fd245','#82afff','#dafaff','#42c7b2','#e5b375'][region];
 rect(x,y,len,h,gradient(y,h,soil,ink));
 if(!a.ledge){
 g.save();g.beginPath();g.rect(x,y,len,h);g.clip();
 for(let j=0;j<h/13;j++)for(let k=0;k<len+24;k+=24){
 const left=x+k-(j%2)*12,yy=y+5+j*13;
 rect(left,yy,23,12,'#130e252b');
 rect(left+1,yy+1,21,10,(j+k)%5?'#ffffff12':'#ffffff22');
 rect(left+1,yy,21,1,'#ffc99040');
 rect(left+6,yy+2,3,2,'#fff4bb25');
 }
 g.restore();
 }
 for(let j=0;j<len-5;j+=6){
 const u=x+j,seed=(u*19)%17;
 oval(u+3,y+5,3.6,2+seed%4,region===0?'#397341':soil);
 if(a.ledge||kind==='i'||kind==='w'||kind==='pit'||region===4)continue;
 if(region===1&&seed<2)crystal(u+5,y,9+seed*5,3,'#845afc');
 if(snow)oval(u+3,y,5,2+seed%3,'#def7ff');
 if(region!==0&&region!==3)continue;
 const dx=2*Math.sin(t*.046+u*.07),v=y-4-seed*.38;
 poly([u,y,u+dx,v,u+3,y,u+4+dx,v+2,u+5,y],seed%2?top:'#37a676');
 if(seed%5===0){
 const flower=region===3?'#f6a4ec':seed===5?'#ff8570':cream;
 for(let d=0;d<5;d++)oval(u+dx+Math.cos(d*1.257)*1.6,v+Math.sin(d*1.257)*1.6,1.2,1.2,flower);
 oval(u+dx,v,1,1,gold);
 }
 }
 rect(x,y,len,6,gradient(y,7,cream,top,top,'#212445'));
 rect(x,y+7,len,1,'#16123188');
}
function decorations(){
 for(const a of pools){
 if(a.x>cam+320||a.x+a.len<cam)continue;
 rect(a.x,a.y,a.len,99,gradient(a.y,99,'#37efff88','#078ddfc7','#224281da'));
 for(let j=0;j<a.len-40;j+=47){
 const z=a.x+j;poly([z,a.y,z+22,a.y,z+36,a.y+98,z+31,a.y+98],'#9efaff24')
 }
 for(let i=0;i<a.len;i+=2){
 const dy=Math.sin((t+i)*.1)*1.7+Math.sin(i*.19-t*.065);
 rect(a.x+i,a.y+dy,2,2,'#92f4fb');if(i%18<8)rect(a.x+i,a.y+dy+5,2,1,'#b2fffd86');
 }
 for(let i=0;i<21;i++){
 const z=a.x+10+17*i;
 const yy=a.y+9+((i*23+100000-t*.48)%83);
 oval(z+3*Math.sin(yy*.08+i),yy,1+i%3,1+i%3,'#86e7ff42','#d2ffffa8',.65);
 for(let k=0;k<4;k++)rect(z+Math.sin(i+t*.09+k)*3,a.y+93-4*k,4,6,'#23bba0');
 }
 }
 if(t>=waterTime&&t-waterTime<23)for(let j=0;j<11;j++){
 const age=t-waterTime;
 oval(splashX+(j-5)*age*.28,splashY-(2+j%4*.7)*age+.19*age*age,1.35,1.9,'#ccfaff');
 }
 for(const a of pits){
 rect(a.x,a.y-1,a.width,45,ink);
 for(let x=6;x<a.width;x+=12)for(let k=0;k<6;k++)rect(a.x+x-k,a.y-4+k*3,1+2*k,3,k<2?cream:'#ff5769');
 }
 for(const a of orbs)if(!a.used&&Math.abs(a.x-p.x)<345){
 const y=a.y+3*Math.sin(t*.075),[,,color,mark]=buffs[a.kind];
 glow(a.x,y,23,color+'88');oval(a.x,y,11,11,ink,cream,.8);
 oval(a.x,y,9,9,gradient(y-9,18,cream,color),color);
 if(a.kind==='life'){
 oval(a.x,y+4,4,5,cream,ink);
 oval(a.x,y-3,8,5,'#49aa4c',ink);
 text('+',a.x-4,y,10,cream)
 }else if(powers[a.kind])text(mark,a.x-5,y+5,14,ink);
 else if(a.kind==='shine')gem(a.x,y,7,'#f79b21');
 else if(a.kind==='pull'){
 g.beginPath();g.arc(a.x,y,4,0,Math.PI);paint(null,'#ae2355',3);
 for(const d of [-1,1])rect(a.x+d*4-1,y-5,3,6,'#803359');
 }else for(let i=0;i<3;i++)oval(a.x+i-1,y+i*3-3,6-i,1.45,'#21668f',null,0,-.4);
 if(t%40<18)spark(a.x+11,y-11,cream);
 }
 for(const b of box)if(b.path&&b.broken&&!b.visited){
 rect(b.x-15,b.base.y-42,30,42,'#794a9d');rect(b.x-11,b.base.y-38,22,38,'#251a49');
 text('☾',b.x-9,b.base.y-16,20,gold);
 }
 if(p.shine>t){
 for(let i=0;i<4;i++)spark(p.x+22*Math.cos(t*.085+i*1.57),p.y-16+20*Math.sin(t*.085+i*1.57),i%2?gold:cream);
 }
}
function finishPole(boss){
 const ready=boss.hp<=0&&p.score>=goal&&(!p.keyAt||p.key);g.save();g.translate(0,p.exitY-244);
 rect(end-3,72,6,172,ink);rect(end-1,72,2,172,cream);
 for(let i=0;i<6;i++)rect(end-5,241-30*i,10,2,gold);
 spark(end,68,gold);
 for(let j=0;j<36;j++)rect(end+3+j,78+Math.sin(t*.11+j*.18)*2,1,24-j%36*.24,ready?'#1fc592':'#c64660');
 text(ready?'★':'×',end+9,95,14);g.restore();
}
function panelFill(x,y,width,height){
 g.beginPath();
 if(g.roundRect)g.roundRect(x,y,width,height,5);else g.rect(x,y,width,height);
 paint(gradient(y,height,'#181930dc','#13132ce8'),'#fcebb553',.55);
}
function status(){
 if(region===1&&!room){
 const x=p.x-cam,y=p.y-p.camera-14;
 const light=g.createRadialGradient(x,y,45,x,y,p.shine>t?310:225);
 light.addColorStop(0,'#7ff4ff12');light.addColorStop(.55,'#0b103028');light.addColorStop(1,'#05071e88');
 rect(0,0,320,290,light);
 }
 panelFill(9,36,98,16);text('♥ '+save.lives,15,47,10,'#ff958b');text('★ '+save.stars+'/100',43,47,10,gold);
 let left=112;
 for(const [key,[name,,color,mark]] of Object.entries(buffs))if(p[key]>t){
 rect(left,35,57,17,ink);text(mark+' '+Math.ceil((p[key]-t)/60)+'초',left+5,47,10,color);left+=61;
 }
}

function draw(){
 $('secret').hidden=mode!=='play'||(!entry&&!room);
 if(room?.tower){$('secret').textContent='원래 길';towerDraw(room);return}
 if(room){$('secret').textContent='돌아가기';roomDraw();return}
 $('secret').textContent='↓ 비밀방 입장';

 panorama();landmarks();atmosphere();g.save();g.translate(-Math.round(cam*3)/3,-Math.round(p.camera*3)/3);
 for(const a of tiles){
 const {x,y,len}=a;if(x>cam+320||x+len<cam||a.gone)continue;
 if(a.kind==='starlight'){
 rect(x,y,len,8,ink);rect(x+2,y+1,len-4,4,'#92f3de');rect(x+6,y+6,len-12,3,'#6759ad');
 for(let i=8;i<len;i+=20)rect(x+i,y+10+Math.sin(t*.06+i)*2,2,3,cream);
 continue;
 }
 if(specialTerrain(a))continue;
 earth(a);
 if(a.kind==='net')rect(x,y,len,6,'#76d9d7');
 if(a.kind==='c')for(let z=8;z<len;z+=20){rect(x+z,y,2,8,ink);rect(x+z+3,y+7,2,6,ink)}
 if(a.kind==='L'){rect(x,y,len,6,gold);poly([x+len/2,y+1,x+len/2+4,y+5,x+len/2-4,y+5],ink)}
 if(a.kind==='m'){poly([x+len/2,y+6,x+len/2+4,y+10,x+len/2-4,y+10],cream)}
 if(a.kind==='i')for(let z=7;z<len-10;z+=19)rect(x+z,y+4,9,2,cream);
 if(a.pad){
  // Coiled brass spring pad
  rect(a.pad-17,y-3,34,4,'#4d5b75');
  g.strokeStyle='#ffe27d';g.lineWidth=1.8;g.beginPath();
  for(let k=0;k<4;k++){const sy=y-3-k*1.6;g.moveTo(a.pad-11,sy);g.lineTo(a.pad+11,sy-1.2)}g.stroke();
  rect(a.pad-19,y-9,38,5,gradient(y-9,5,'#a6ffce','#1faa75'));rect(a.pad-19,y-9,38,1.5,'#eafff4');
 }
 if(a.trap){
 if(a.kind==='s')for(let z=-14;z<18;z+=11)for(let j=0;j<6;j++)rect(a.trap+z-j,y-16+j*3,1+2*j,3,j<2?cream:'#ed5c6b');
 else{rect(a.trap-20,y-3,40,5,'#ed4946');for(let j=0;j<a.height;j+=4){rect(a.trap-15,y-j,30,4,'#fa5738');rect(a.trap-8+3*Math.sin(j+t*.1),y-j,14,4,gold)}}
 }
 }
 for(const a of stars)if(!a.locked&&!a.used&&Math.abs(a.x-cam-160)<180){
  if(a.moon){
   const my=a.y+2.5*Math.sin(t*.07+a.x);
   glow(a.x,my,18,'#ffdf68aa');
   g.save();g.translate(a.x,my);g.beginPath();g.arc(0,0,9,0,tau);g.fillStyle=gold;g.fill();
   g.strokeStyle=ink;g.lineWidth=1.1;g.stroke();
   g.globalCompositeOperation='source-over';g.fillStyle='#24224a';g.beginPath();g.arc(3.5,-1.5,7,0,tau);g.fill();
   g.restore();
  }else gem(a.x,a.y+2*Math.sin(t*.08+a.x),6);
 }
 drawBlocks();
 for(const a of flags){
 if(Math.abs(a.x-cam-160)>205)continue;
 const raised=checkpoint&&checkpoint.index>=a.index;
 rect(a.x-1,a.y-56,4,56,ink);rect(a.x,a.y-56,1,56,cream);oval(a.x+1,a.y-57,3,3,gold,ink);
 const wave=3*Math.sin(t*.12);
 poly([a.x+3,a.y-55,a.x+17,a.y-56,a.x+34,a.y-54+wave,a.x+27,a.y-47+wave,a.x+34,a.y-38+wave,a.x+20,a.y-39,a.x+3,a.y-37],raised?'#138471':'#c93852',cream,.85);
 if(raised)poly([a.x+10,a.y-46,a.x+14,a.y-42,a.x+22,a.y-51],null,'#c8ffea',2);
 else text(String(a.index),a.x+11,a.y-42);
 }
 for(const b of bolts){
 if(b.web){for(let i=0;i<6;i++){const u=i*Math.PI/3;poly([b.x,b.y,b.x+10*Math.sin(u),b.y+10*Math.cos(u)],null,cream,1)}oval(b.x,b.y,6,6,'#bbfeff4c',cream);continue}
 if(region===4)glow(b.x,b.y,18,'#ff9834cd');rect(b.x-6,b.y-6,12,12,'#ff4e65');spark(b.x,b.y,cream)}
 for(const a of particles)oval(a.x,a.y,1.7,a.life*.065,a.color);
 paintHazards();const boss=foes[foes.length-1];
 finishPole(boss);
 decorations();extras();
 for(const f of foes)if(f.hp>0&&Math.abs(f.x-cam-160)<200){
 if(f.boss)crownArt(f);else enemy(f);
 if(f.frozen>t){rect(f.x-16,f.y-21,32,22,'#82ddffb8');rect(f.x-16,f.y-21,32,3,cream)}
 }
 for(const f of foes)if(!f.boss&&f.defeated&&t-f.defeated<22){
 const age=t-f.defeated;
 g.save();g.translate(f.x,f.y-7-age*3+.13*age*age);g.rotate(age*.22);g.scale(1-age/23,1-age/23);g.translate(-f.x,-f.y);enemy(f);g.restore();
 }
 for(const s of shots)if(!s.hit){
 const dir=Math.sign(s.v);
 glow(s.x,s.y,15,'#ffb32aaa');
 poly([s.x-dir*17,s.y-4,s.x,s.y-5,s.x,s.y+5,s.x-dir*10,s.y+2], '#fa5132');
 oval(s.x,s.y,6,5,s.element==='얼음'?'#6aedff':s.element==='번개'?gold:'#ff9932','#d13723');oval(s.x+dir,s.y,3,3,cream);
 }
 if(towerAvailable())towerGate();
 cat();effects();g.restore();
 if(!save.calm&&p.hurtAt!=null&&t>=p.hurtAt&&t-p.hurtAt<15){
   g.save();g.globalAlpha=1-(t-p.hurtAt)/15;
   const rim=g.createRadialGradient(160,150,87,160,150,206);
   rim.addColorStop(0,'#ff415400');rim.addColorStop(1,'#ff415488');rect(0,0,320,290,rim);g.restore();
 }
 status();
 panelFill(9,9,302,25);text(deadline?Math.ceil((deadline-t)/60)+'초':theme,16,26,11,cream);text('★'+p.score+(goal?'/'+goal:''),65,26,11,gold);
 rect(124,20,99,3,'#534961');rect(124,20,99*p.x/end,3,w[4]);oval(124+99*p.x/end,21.5,3.1,3.1,cream,ink,.6);
 text(weapon()|| (p.power?'어른 냥':'아기 냥'),240,26);
 rect(0,290,320,30,'#101326df');
 const ability=weapon()?weapon()+'\n달리기':'달리기';
 
 if(fireButton.textContent!==ability){fireButton.textContent=ability;fireButton.style.background=weapon()?'#c83747':'#403e5b';fireButton.style.fontSize='14px'}
 const tips={'/':'비탈 위의 별을 따라 올라가요','\\':'성장 후 ↓를 누르면 내리막에서 가속해요',J:'푸른 상승 기류를 타고 위로 올라요', '=':'화살표 지붕 위에서는 오른쪽으로 가속해요',N:'낮은 통로 · 달리다가 ↓로 슬라이딩',m:'움직이는 발판 · 올라올 때 건너세요',c:'균열이 생기면 곧 무너져요!',s:'붉은 가시를 뛰어넘으세요',v:'용암이 가라앉을 때 건너세요',i:'얼음길 · 미리 방향을 바꿔 멈춰요',r:'위쪽 길의 초승달은 별 12개!',b:'초록 발판에 착지하면 높이 튀어 올라요'};
 const near=tiles.find(a=>a.x+a.len>p.x&&a.x<p.x+120&&a.kind!=='roof');
 if(t<90){
 panelFill(67,76,186,24);const label=n+' · '+route.title;g.textAlign='center';text(label,160,92,13,gold);g.textAlign='start';
 }
 if(boss.hp&&boss.clock){
 panelFill(82,54,156,19);text(kings[region],88,67,11);for(let h=0;h<3;h++)rect(173+h*19,61,17,6,h<boss.hp?'#ff7367':'#59344b');if(boss.armor)text('◆',159,67,10,'#78f7ff')
 }
 for(let i=0;i<3;i++){if(p.paws[i].taken||(save.medals?.[n]?.paws&(1<<i))) paw(271+i*15,43,.65);else oval(271+i*15,43,4,4,'#352a477f',cream,.6)}
 const hint=towerAvailable()&&p.x>103?'푸른 문에서 ↑ 탑 지름길 · → 일반 길':n===1&&p.x>110&&p.x<300?'달리기 꾹 + → · 성장 후 ↓로 슬라이딩':p.x>end-405&&boss.hp?['돌진 뒤 벽에 부딪힐 때 밟아요','내려오면 거미의 등을 밟아요','갑옷부터 깨고 공격하세요','금빛 눈이 진짜예요','용이 땅에 내려올 때 공격하세요'][region]:p.keyAt&&!p.key&&p.x>p.keyAt.x+50?'왼쪽으로 돌아가 금빛 열쇠를 챙기세요':near?.safe?lesson[1]:t<until&&p.x<end-405?notice:p.x>end-405?p.score<goal?'별 '+(goal-p.score)+'개 더 필요해요! 왼쪽에서 모아 오세요':boss.hp>0?'왕관을 밟거나 불꽃으로 공격하세요!':'깃대에 높이 닿을수록 보너스가 커져요 →':foes.some(f=>f.kind==='K'&&f.hp&&Math.abs(f.x-p.x)<150)?'방패병은 불꽃을 막아요 · 머리를 밟으세요':tips[near?.kind]||(p.power<2?'별 상자를 아래에서 치고 아이템을 잡으세요':'공중에서도 한 번 더 점프할 수 있어요');
 g.font='bold 11px sans-serif';text(hint,Math.max(6,(320-g.measureText(hint).width)/2),309,11);
 for(const a of flags)oval(124+99*a.x/end,21.5,1.8,3.3,a.x<p.x?gold:cream);
}

let last=0,acc=0;
function loop(now){
 if(!window.hanpanFrame(loop,now,mode==='play'?'play':'pause')){raf=requestAnimationFrame(loop);return}
 if(mode==='play'){
 acc+=Math.min(65,now-last);
 while(acc>=1000/60&&mode==='play'){step();acc-=1000/60}
 draw();if(mode==="play")scoreMusic();
 }
 last=now;raf=requestAnimationFrame(loop);
}
return {card,open,back,systemBack,active:()=>!!root,playing:()=>mode==='play'};
})();
