// Coordinates are metres. Heading zero points down the negative Z axis.
function startKaiju(view,exit,classic){
 const T=window.THREE,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),{sin,cos,hypot,PI}=Math;
 const cities=['해오름 도심','노을 부두','철강 단지','산호 해안','설원 신도시','네온 시티','용암 분지','터보 시티','수정 왕국'];
 const beasts=['화염룡','강철 로봇','바위 골렘','전기 도마뱀','심해 괴수','거대 유인원'];
 const skills=['열선','레이저','지진','번개','물대포','강타'];
 const traits=['화염으로 빌딩 중간층 절단','쌍포로 장거리 관통','주변 건물을 층층이 붕괴','인접 건물로 번개 전이','방어 병력 밀어내기','두 주먹으로 건물 쪼개기'];
 const kicons=[
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v4M14 10V4a2 2 0 0 0-4 0v6M10 10V5a2 2 0 0 0-4 0v9a6 6 0 0 0 12 0v-3"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6M5 20h14"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" fill="currentColor" fill-opacity=".22"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 4.8L19 9l-3.6 3.5.9 5-4.3-2.3-4.3 2.3.9-5L5 9l4.8-1.2z" fill="currentColor" fill-opacity=".28"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h14M13 6l6 6-6 6"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10v4h4l5 4V6l-5 4H5z"/><path d="M17.5 9a4 4 0 0 1 0 6M19.8 6.8a7 7 0 0 1 0 10.4"/></svg>',
  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c.7 3.8 4 6.2 4 10a4 4 0 1 1-8 0c0-1.5.5-2.8 1.4-4 .3 1.4 1.1 2.2 1.8 2.2C10.5 7 11.2 4.5 12 2z"/></svg>'
 ];
 const kbtn=(k,lbl)=>'<button data-k="'+k+'"><span class="kico">'+kicons[k]+'</span><span class="klbl">'+lbl+'</span><i class="kcd"></i></button>';
 view.innerHTML=`<main id="rampage"><canvas class="world"></canvas><div class="vignette"></div>
 <div class="kh"><button class="leave">‹ 홈</button><strong></strong><button class="pause">Ⅱ</button></div>
 <div class="enemy"></div><button data-k="7" class="ult"><span class="kico">${kicons[7]}</span><span class="klbl">분노</span></button><div class="stats"></div><canvas class="radar" width="164" height="164"></canvas>
 <div class="extra">${kbtn(5,'돌진')}${kbtn(6,'포효')}</div><div class="msg"></div><div class="stick"><i></i></div>
 <div class="moves">${['잡기','점프','꼬리','열선','주먹'].map((l,j)=>kbtn(j,l)).join('')}</div>
 <div class="sheet"></div></main>`;
 const root=view.querySelector('#rampage'),$=s=>root.querySelector(s),cv=$('.world'),sheet=$('.sheet'),map=$('.radar').getContext('2d'),statsEl=$('.stats'),enemyEl=$('.enemy'),msgEl=$('.msg'),vigEl=$('.vignette');
 const setBtnLabel=(b,txt)=>{const el=b.querySelector('.klbl');if(el){if(el.textContent!==txt)el.textContent=txt}else b.textContent=txt};
 $('.leave').onclick=exit;
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'})}catch{
  sheet.innerHTML='<p>이 기기에서 3D 화면을 열 수 없어요.</p><button>기존 모드로 시작</button>';
  sheet.querySelector('button').onclick=classic;return
 }
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.12;
 renderer.outputColorSpace=T.SRGBColorSpace;
 let world=0,skin=0,mode=0,frame,session,ac,noiseBuf,bgmTimer=null,bgmStep=0,paused=true,prev=0,backAction=null,previewing=false;
 function ensureAudio(){
  try{
   if(!hub.sound())return null;
   ac??=new (window.AudioContext||window.webkitAudioContext)();
   ac.resume?.().catch(()=>{});
   if(!noiseBuf){
    noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
    const data=noiseBuf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   }
   return ac
  }catch{return null}
 }
 function noiseBurst(dur,freq,q,vol,type='lowpass',endFreq=null){
  const ctx=ensureAudio();if(!ctx||!noiseBuf)return;
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime;
  src.buffer=noiseBuf;f.type=type;f.frequency.setValueAtTime(freq,t);f.Q.value=q;
  if(endFreq)f.frequency.exponentialRampToValueAtTime(Math.max(30,endFreq),t+dur);
  g.gain.setValueAtTime(Math.max(.0001,vol),t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  src.connect(f).connect(g).connect(ctx.destination);src.start(t,Math.random()*.2,dur+.02);
 }
 function tone(type,f1,f2,dur,vol,delay=0){
  const ctx=ensureAudio();if(!ctx)return;
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(Math.max(24,f1),t);
  if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(24,f2),t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);
  g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur+.02);
 }
 function sound(f,d,volume=.1,kind=''){
  if(!hub.sound())return;
  const ctx=ensureAudio();if(!ctx)return;
  if(kind==='step'){
   tone('sine',Math.max(48,f),28,d,volume*1.3);
   noiseBurst(d*.9,160,.9,volume*.85,'lowpass',55);return;
  }
  if(kind==='collapse'){
   tone('sine',95,28,d*1.1,volume*1.25);
   noiseBurst(d*1.25,420,.8,volume*1.1,'lowpass',75);
   noiseBurst(d*.55,2200,1.2,volume*.38,'bandpass',900);return;
  }
  if(kind==='roar'){
   tone('sawtooth',f*1.1,f*.42,d,volume*.42);
   tone('sawtooth',f*.85,f*.35,d,volume*.36,.02);
   noiseBurst(d,900,1.8,volume*.5,'bandpass',260);return;
  }
  if(kind==='beam'){
   tone('sawtooth',f,f*1.4,d*.25,volume*.35);
   tone('sawtooth',f*1.2,f*.55,d*.85,volume*.32,d*.12);
   noiseBurst(d,1600,1.4,volume*.42,'bandpass',420);return;
  }
  if(kind==='impact'){
   tone('sine',Math.max(60,f*.55),30,d,volume*.95);
   noiseBurst(d*.7,700,.9,volume*.6,'lowpass',110);return;
  }
  if(kind==='siren'){
   tone('sawtooth',f,f*1.12,d*.9,volume*.25);return;
  }
  if(kind==='chime'){
   tone('triangle',f,f*1.01,d*.65,volume*.6);
   tone('sine',f*1.5,f*1.5,d*.85,volume*.45,.045);return;
  }
  if(kind==='thunder'){
   noiseBurst(d,360,.6,volume*1.2,'lowpass',48);
   tone('sine',65,26,d*.8,volume*.7);return;
  }
  tone('triangle',f,32,d,volume);
 }
 function startBgm(){
  stopBgm();
  if(!hub.sound())return;
  bgmTimer=setInterval(()=>{
   if(paused||previewing||!hub.sound()||document.hidden||!ac||ac.state!=='running')return;
   const root=[55,61.74,58.27,49,65.41,51.91,46.25,61.74,55][world];
   const bass=[1,1,1.19,1,1.33,1,1.5,1.19][bgmStep%8];
   if(bgmStep%2===0)tone('sine',110,42,.18,.085);
   if(bgmStep%4===2)noiseBurst(.09,1800,.9,.035,'bandpass',650);
   tone('sawtooth',root*bass,root*bass*.98,.2,.028);
   if(bgmStep%4===0){
    const hit=bgmStep%8===0?1:1.19;
    tone('sawtooth',root*2*hit,root*2*hit,.34,.016);
    tone('triangle',root*3*hit,root*3*hit,.34,.012);
   }
   bgmStep++;
  },220);
 }
 function stopBgm(){if(bgmTimer){clearInterval(bgmTimer);bgmTimer=null}}
 const modes=['자유 파괴','생존 도전','시간 공격','괴수 대전','파괴 경쟁','보스 러시'];
 const objectives=['무적 상태로 도시 전체 파괴','체력이 다하기 전 도시 정복','180초 동안 최대한 많이 파괴','상대 괴수의 체력을 먼저 소진','180초 동안 AI보다 많이 파괴','방어 로봇 3대 연속 격파'];
 const powers=['화염 폭풍','미사일 포화','대지진','낙뢰 폭풍','해일','대지 분쇄'];
 const prefs={size:100,lift:0,mirror:false,follow:true,aim:true,weather:0};
 try{Object.assign(prefs,JSON.parse(localStorage.getItem('kaiju80')||'{}'))}catch{}
 function layout(){
  root.style.setProperty('--ks',prefs.size/100);root.style.setProperty('--lift',prefs.lift+'px');
  root.classList.toggle('mirror',prefs.mirror)
 }
 layout();
 function guide(back){
  backAction=back;
  sheet.innerHTML='<h1>도시 보급품</h1><p>미니맵의 색깔 점을 따라 보석에 다가가세요.<br>건물 5동을 더 부술 때마다 보석이 추가돼요.</p>';
  for(const [color,label,info] of [
   ['#39ffcd','질주','9초간 이동 속도 50% 증가'],
   ['#ff675c','괴력','10초간 공격력 2배'],
   ['#ffbd32','분노','즉시 최대 충전 · 가득 찼다면 괴력'],
   ['#5acaff','급속 충전','즉시 기술 준비 · 12초간 대기 시간 절반'],
   ['#c796ff','보호막','체력 25 회복 · 9초간 무적<br>기본 무적 모드에서는 급속 충전']
  ]){
   const row=document.createElement('p');row.className='lootHelp';
   row.innerHTML='<b style="color:'+color+'">◆　'+label+'</b><br>'+info;sheet.append(row)
  }
  const ok=document.createElement('button');ok.textContent='돌아가기';ok.className='launch';ok.onclick=back;sheet.append(ok);sheet.scrollTop=0
 }
 function settings(back){
  backAction=back;
  sheet.innerHTML='<h1>조작 · 날씨</h1>';
  for(const [key,label,min,max] of [['size','버튼 크기',80,110],['lift','버튼 높이',0,70]]){
   const l=document.createElement('label');l.textContent=label;
   const range=document.createElement('input');range.type='range';range.min=min;range.max=max;range.value=prefs[key];
   range.oninput=()=>{prefs[key]=+range.value;layout()};l.append(range);sheet.append(l)
  }
  for(const [key,label] of [['mirror','왼손 공격'],['follow','카메라 따라가기'],['aim','공격 자동 조준'],['weather','날씨']]){
   const b=document.createElement('button');
   const update=()=>b.textContent=label+' · '+(key==='weather'?['자동','맑음','폭우','눈보라','안개'][prefs.weather]:prefs[key]?'켜짐':'꺼짐');
   b.onclick=()=>{prefs[key]=key==='weather'?(prefs[key]+1)%5:!prefs[key];layout();update()};update();sheet.append(b)
  }
  const ok=document.createElement('button');ok.textContent='적용';ok.className='launch';ok.onclick=()=>{try{localStorage.setItem('kaiju80',JSON.stringify(prefs))}catch{}back()};sheet.append(ok)
 }
 function buildPreview(){
  session?.dispose();
  session=city(true);
  session.resize();
 }
 function choose(){
  backAction=null;paused=false;previewing=true;root.classList.add('picking');sheet.hidden=false;stopBgm();
  if(!session||!session.isPreview)buildPreview();
  sheet.innerHTML=`<small>HANPAN · 3D MONSTER CITY</small><h1>괴수 대소동</h1>
  <div class="pickMeta"><span class="pickTown">도시</span><div class="town"></div></div>
  <div class="pickMeta"><span class="pickTown">괴수</span><div class="species"></div></div>
  <div class="rules"></div><p class="desc"></p><button class="launch">도시 진입　→</button>
  <div class="links"><button class="options">조작 · 날씨</button><button class="guide">아이템</button><button class="old">기존 모드</button></div>`;
  function buttons(el,list,selected,apply){
   list.forEach((name,k)=>{
    const b=document.createElement('button');b.textContent=name;b.classList.toggle('sel',k===selected);
    b.onclick=()=>{el.querySelector('.sel')?.classList.remove('sel');b.classList.add('sel');hub.sfx('tap');apply(k);desc()};
    el.append(b)
   })
  }
  function desc(){
   const tip=['열선으로 빌딩을 관통하세요','부두의 낮은 창고를 쓸어버리세요','공장 사이에서 연쇄 붕괴를 노리세요','해변의 테라스 빌딩을 공략하세요','눈보라 속 미니맵을 확인하세요','야간 전투에서 번개를 활용하세요','용암 강에 서면 분노가 차요','청록색 도로에서 자동 가속','수정탑이 무너지면 주변 건물도 피해'][world];
   let best=0;try{best=Number(localStorage.getItem('kaiju.city.'+world))||0}catch{}
   $('.desc').textContent=tip+(best?' · 최고 '+best+'동':'')+'\n'+traits[skin]+' · '+powers[skin]+'\n'+objectives[mode]
  }
  buttons($('.town'),cities,world,n=>{world=n;buildPreview()});
  buttons($('.species'),beasts,skin,n=>{skin=n;buildPreview()});
  buttons($('.rules'),modes,mode,n=>{mode=n});desc();$('.options').onclick=()=>settings(choose);
  $('.guide').onclick=()=>guide(choose);$('.old').onclick=classic;$('.launch').onclick=launch;
  prev=performance.now();
 }
 function launch(){
  backAction=null;previewing=false;
  ensureAudio();
  session?.dispose();root.classList.remove('picking');sheet.hidden=true;
  session=city(false);paused=false;prev=performance.now();session.resize();
  sound(170,.7,.18,'roar');startBgm()
 }
 function panel(title,finished=false){
  backAction=null;previewing=false;stopBgm();
  session.saveProgress();paused=true;session.reset();sheet.hidden=false;
  sheet.innerHTML='<h1>'+title+'</h1><p>'+session.summary()+'</p>';
  function option(name,fn){
   const b=document.createElement('button');b.textContent=name;b.onclick=fn;sheet.append(b)
  }
  if(finished){
   const left=session.left(),badge=document.createElement('small');
   badge.className='outcome';
   badge.textContent=(left?'경기 종료':'도시 파괴 100%')+'　 •　남은 건물 '+left+'동';
   sheet.prepend(badge);
   if(left){
    option('계속하기 · 남은 도시 자유 파괴',()=>{
     session.free();sheet.hidden=true;paused=false;prev=performance.now();startBgm()
    });
    sheet.lastChild.className='launch'
   }
   sheet.scrollTop=0
  }
  if(!finished)option('계속하기',()=>{sheet.hidden=true;paused=false;prev=performance.now();startBgm()});
  if(!finished)option('괴수 둘러보기',()=>{sheet.hidden=true;paused=false;prev=performance.now();session.inspect()});
  if(session.hasReplay())option('도시 전후 비교',()=>{sheet.hidden=true;paused=false;prev=performance.now();session.compare()});
  if(session.hasReplay())option('최근 붕괴 다시 보기',()=>{sheet.hidden=true;paused=false;prev=performance.now();session.replay()});
  option('아이템 안내',()=>guide(()=>panel(title,finished)));option('조작 · 날씨',()=>settings(()=>panel(title,finished)));option('다시 시작',launch);option('도시 · 괴수 선택',choose);option('목록',exit)
 }
 $('.pause').onclick=()=>{if(!paused&&!previewing){const w=session?.winner?.();panel(w||'잠시 멈춤',!!w)}};
 function city(isPreview=false){
  let hard=[1,3,5].includes(mode);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(isPreview?52:66,1,.15,1000),resources=new Set();
  const keep=o=>{resources.add(o);return o};
  let seed=(Math.random()*4294967296)>>>0;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const night=world===5||world===7||world===8,snow=world===4;
  const sky=['#9ed6ff','#ffc397','#efb690','#91f4ef','#c5dbf4','#292149','#ff9562','#21619b','#bd91fa'][world];
  const zenithHex=['#286ac4','#833074','#6d4d58','#0f79b8','#4f70a4','#070a24','#4a0f1f','#06123e','#1f0e47'][world];
  const sunDir=new T.Vector3(-.48,.62,-.62).normalize();
  const skyUniforms={
   uZenith:{value:new T.Color(zenithHex)},
   uHorizon:{value:new T.Color(sky)},
   uSunDir:{value:sunDir},
   uSunCol:{value:new T.Color(night?0xa4d8ff:world===6?0xffc66e:0xfff1cc)},
   uTime:{value:0},
   uNight:{value:night?1.0:0.0}
  };
  const skyMat=keep(new T.ShaderMaterial({
   uniforms:skyUniforms,
   side:T.BackSide,depthWrite:false,fog:false,
   vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
   fragmentShader:`uniform vec3 uZenith,uHorizon,uSunDir,uSunCol;uniform float uTime,uNight;varying vec3 vDir;
    void main(){
     vec3 d=normalize(vDir);
     float h=clamp(d.y,0.0,1.0);
     vec3 col=mix(uHorizon,uZenith,pow(h,0.58));
     col=mix(col,uHorizon*0.32,clamp(-d.y*3.0,0.0,1.0));
     float s=max(dot(d,normalize(uSunDir)),0.0);
     col+=uSunCol*(pow(s,220.0)*1.3+pow(s,16.0)*0.24+pow(s,4.0)*0.08);
     if(d.y>0.02){
      vec2 cuv=d.xz/(d.y+0.32)*1.6+vec2(uTime*0.015,uTime*0.006);
      float c=sin(cuv.x*2.1)*cos(cuv.y*1.9)+0.5*sin(cuv.x*4.3-cuv.y*3.1);
      float cloud=smoothstep(0.35,1.05,c)*smoothstep(0.02,0.22,d.y)*(1.0-uNight*0.45);
      col=mix(col,mix(vec3(0.95,0.96,1.0),uSunCol,0.32),cloud*0.42);
     }
     if(uNight>0.05&&d.y>0.06){
      vec2 sp=floor(d.xz/(d.y+0.15)*70.0);
      float st=fract(sin(dot(sp,vec2(127.1,311.7)))*43758.5453);
      if(st>0.989){col+=vec3(0.88,0.94,1.0)*(0.6+0.4*sin(uTime*2.8+st*90.0))*uNight*0.85;}
     }
     gl_FragColor=vec4(col,1.0);
    }`
  }));
  const skyDome=new T.Mesh(keep(new T.SphereGeometry(460,20,14)),skyMat);
  skyDome.frustumCulled=false;scene.add(skyDome);
  // Build lightweight procedural IBL so glass facades and metallic robots reflect real sky tones
  try{
   const pmrem=new T.PMREMGenerator(renderer),envScene=new T.Scene();
   const envMat=skyMat.clone();envScene.add(new T.Mesh(new T.SphereGeometry(20,12,8),envMat));
   const envRT=pmrem.fromScene(envScene,.04);
   scene.environment=envRT.texture;keep(envRT);envMat.dispose();envScene.clear();pmrem.dispose();
  }catch{}
  scene.fog=new T.Fog(sky,48,168);
  const hemi=new T.HemisphereLight(night?0x9ec0ff:0xeef7ff,night?0x2d2850:0x786f88,night?.85:1.15);
  scene.add(hemi);
  const sun=new T.DirectionalLight(night?0xa4d8ff:world===6?0xffcda0:0xfff0d4,night?1.5:2.3);
  sun.position.set(-38,62,-44);
  sun.castShadow=!isPreview;sun.shadow.mapSize.set(512,512);sun.shadow.bias=-0.001;sun.shadow.normalBias=.05;
  sun.shadow.camera.near=5;sun.shadow.camera.far=165;
  sun.shadow.camera.left=sun.shadow.camera.bottom=-42;
  sun.shadow.camera.right=sun.shadow.camera.top=42;
  scene.add(sun);scene.add(sun.target);
  const backLight=new T.DirectionalLight(night?0x66beff:0xbadfff,night?1.9:.88);
  backLight.position.set(28,18,36);scene.add(backLight);
  const cube=keep(new T.BoxGeometry()),sphere=keep(new T.SphereGeometry(.5,22,15)),cone=keep(new T.ConeGeometry(.5,1,7));
  const mats=new Map();
  function paint(color){
   if(color.isMaterial)return color;
   if(!mats.has(color))mats.set(color,keep(new T.MeshLambertMaterial({color})));
   return mats.get(color)
  }
  function put(parent,mesh,x,y,z){mesh.position.set(x,y,z);parent.add(mesh);return mesh}
  function group(parent,x=0,y=0,z=0){return put(parent,new T.Group(),x,y,z)}
  function shape(parent,geo,color,x,y,z,w,h,d){
   const obj=put(parent,new T.Mesh(geo,paint(color)),x,y,z);
   obj.scale.set(w,h,d);return obj
  }
  const box=(p,...args)=>shape(p,cube,...args),oval=(p,...args)=>shape(p,sphere,...args);
  const glow=color=>keep(new T.MeshBasicMaterial({color}));
  const lamp=glow(0xffeb9c),aqua=glow(0x70fffe),red=glow(0xff413d);
  // Batch static street furniture to keep draw calls low on mobile GPUs.
  const blocks=[],dummy=new T.Object3D();
  function street(color,x,y,z,w,h,d){blocks.push({color,x,y,z,w,h,d})}
  street(world===6?0x501815:0x1c6890,0,-1.1,0,400,1,400);
  const road=document.createElement('canvas');road.width=road.height=512;
  const asphalt=road.getContext('2d');
  asphalt.fillStyle=night?'#1f243b':'#3c4657';asphalt.fillRect(0,0,512,512);
  for(let i=0;i<26000;i++){
   asphalt.fillStyle=i%2?'#09122130':'#ffffff16';
   asphalt.fillRect(rand()*512,rand()*512,1.6,1.6)
  }
  for(const k of [184,218,294,328]){
   asphalt.fillStyle='#08122436';asphalt.fillRect(k,0,6,512);asphalt.fillRect(0,k,512,6)
  }
  const paving=keep(new T.CanvasTexture(road));paving.colorSpace=T.SRGBColorSpace;
  paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(13,13);
  const groundMesh=box(scene,keep(new T.MeshStandardMaterial({map:paving,roughness:night?.42:.84,metalness:night?.22:.04})),0,-.34,0,286,.68,286);
  groundMesh.receiveShadow=true;
  for(let j=-132;j<=132;j+=22)for(let k=-136;k<=136;k+=4){
   if(Math.abs(k+55)<9)continue;
   street(0xffd578,j,.015,k,.12,.02,2);street(0xfde6ac,k,.023,j,2,.02,.12)
  }
  const facades=[],windowLights=[],roughMaps=[];
  for(let n=0;n<6;n++){
   const tile=document.createElement('canvas');tile.width=512;tile.height=1024;
   const litCv=document.createElement('canvas');litCv.width=512;litCv.height=1024;
   const roughCv=document.createElement('canvas');roughCv.width=512;roughCv.height=1024;
   const g=tile.getContext('2d'),lit=litCv.getContext('2d'),rg=roughCv.getContext('2d');
   g.fillStyle=['#4e7a99','#c8d8e3','#c07249','#36526d','#7ca3b0','#59718a'][n];g.fillRect(0,0,512,1024);
   rg.fillStyle='#c9c9c9';rg.fillRect(0,0,512,1024);
   // subtle masonry/panel shading
   for(let y=0;y<1024;y+=64){g.fillStyle='#00000018';g.fillRect(0,y,512,3);g.fillStyle='#ffffff14';g.fillRect(0,y+3,512,2)}
   for(let y=0;y<1024;y+=64)for(let x=0;x<512;x+=64){
    g.fillStyle='#101f36';g.fillRect(x+4,y+6,56,52);
    const on=rand()<(night?.58:.16);
    const wcol=on?['#ffe69c','#ffb86c','#bef8ff'][n%3]:['#2b7ea6','#3a6c94','#4595b5','#244466'][Math.floor(rand()*4)];
    if(on){lit.fillStyle=wcol;lit.fillRect(x+8,y+11,48,40)}
    g.fillStyle=wcol;g.fillRect(x+6,y+9,48,44);
    g.fillStyle='#ffffff38';g.fillRect(x+8,y+10,44,9);
    g.fillStyle='#0b1a2d44';g.fillRect(x+8,y+42,44,10);
    if(n%2)g.fillRect(x+30,y+9,4,44);
    // Low roughness on glass panes for crisp IBL sky reflections
    rg.fillStyle='#242424';rg.fillRect(x+6,y+9,48,44);
   }
   const reflection=g.createLinearGradient(0,0,220,1024);
   reflection.addColorStop(0,night?'#7c6eff44':'#dff8ff66');reflection.addColorStop(.54,'#ffffff06');reflection.addColorStop(1,'#0813227a');
   g.fillStyle=reflection;g.fillRect(0,0,512,1024);
   for(let i=0;i<512;i+=128){
    g.fillStyle='#10203866';g.fillRect(i,0,7,1024);g.fillStyle='#ffffff4a';g.fillRect(i+7,0,3,1024)
   }
   const tex=keep(new T.CanvasTexture(tile));tex.colorSpace=T.SRGBColorSpace;tex.wrapT=T.RepeatWrapping;
   tex.repeat.y=n<3?.5:1;facades.push(tex);
   const litMap=keep(new T.CanvasTexture(litCv));litMap.colorSpace=T.SRGBColorSpace;
   litMap.wrapT=T.RepeatWrapping;litMap.repeat.y=tex.repeat.y;windowLights.push(litMap);
   const rMap=keep(new T.CanvasTexture(roughCv));rMap.wrapT=T.RepeatWrapping;rMap.repeat.y=tex.repeat.y;roughMaps.push(rMap)
  }
  const towers=[],vehicles=[],props=[];
  for(let ix=0;ix<12;ix++)for(let iz=0;iz<12;iz++){
   if(iz===3||ix===2)continue;
   const cx=ix*22-121,cz=iz*22-121,k=ix*12+iz;
   if((cx===33&&cz===-33)||(cx===-33&&cz===33)||(cx===11&&cz===11))continue;
   if(world===6&&hypot(cx,cz)<35||world===7&&ix%3===1&&iz%4!==0||world===8&&Math.abs(Math.abs(cx)-Math.abs(cz))<5)continue;
   if(rand()<.054&&Math.abs(cx)>14){street(0x4b946f,cx,.1,cz,14,.18,14);continue}
   const x=cx+rand()*2-1,z=cz+rand()*2-1;
   const h=world===6?6+rand()*13:world===7?16+rand()*25:world===8?7+Math.max(0,31-hypot(cx,cz)*.2):world===1?5+rand()*14:world===2?7+rand()*11:world===3?6+rand()*16:8+rand()*31;
   const w=8+rand()*6,base=group(scene,x,0,z);
   street(snow?0xe3f5ff:0x8996a4,x,.08,z,15,.16,15);
   // Static ground shadow plate removed: real directional PCFSoftShadowMap casts dynamic shadows that vanish on collapse
   const fIdx=(h>20?3:0)+k%3;
   const mat=keep(new T.MeshStandardMaterial({map:facades[fIdx],roughnessMap:roughMaps[fIdx],roughness:.92,metalness:.36,envMapIntensity:.72,emissive:0xffffff,emissiveMap:windowLights[fIdx],emissiveIntensity:night?.88:.26,transparent:false,depthWrite:true}));
   const wall=box(base,mat,0,h/2,0,w,h,w);wall.castShadow=false;wall.receiveShadow=true;
   const roof=keep(new T.MeshStandardMaterial({color:snow?0xf4f9ff:night?0x4cc4e6:0xcad4dc,roughness:world>=7?.28:.62,metalness:world>=7?.55:.2,envMapIntensity:.72,transparent:false,depthWrite:true}));
   const rf0=box(base,roof,0,h+.2,0,w+.45,.55,w+.45);rf0.castShadow=false;rf0.receiveShadow=true;
   box(base,roof,0,h+.95,1,w*.42,1.4,w*.37);
   box(base,roof,0,1,0,w+.2,1.8,w+.2);
   if(world===2||world===1){
    box(base,roof,3,h+3,2,1,6,1);
    if(world===1)box(base,roof,0,h+6,2,12,.6,.6)
   }
   if(world===3){
    for(let j=4;j<h;j+=4)box(base,roof,0,j,0,w+.95,.27,w+.95)
   }
   if(world===4)shape(base,cone,roof,0,h+1.8,0,w*1.25,4,w*1.25);
   if(world===5||k%4===0)box(base,roof,-2,h+3,0,.24,6,.24);
   if(k%11===0){
    for(let j=0;j<5;j++)box(base,roof,-4+j*2,3,w/2+.4,1.94,.49,1.45)
   }
   const crystal=world===8&&k%3===1;
   if(world===6){
    box(base,roof,0,h+1,0,w*.8,1.9,w*.8);
    box(base,roof,0,h+2.5,0,w*.5,1.3,w*.5)
   }
   if(world===7)for(let a=5;a<h;a+=9)box(base,roof,0,a,0,w+.4,.42,w+.4);
   if(world===8)shape(base,cone,roof,0,h+4,0,w*1.3,9,w*1.3);
   if(world>=6){
    const color=world===6?0xff5720:world===7?0x32ffff:crystal?0xff49da:0xb1a6ff;
    roof.color.setHex(color);roof.emissive.setHex(color);roof.emissiveIntensity=.68
   }
   const hp=Math.ceil(h/8)+1;
   towers.push({crystal,x,z,h,w,base,wall,mat,roof,hp,max:hp,fall:0});
   for(const side of [-1,1]){
    const px=x+side*6.8,pz=z-6.8;
    const tree=group(scene,px,0,pz);
    box(tree,0x695044,0,1,0,.23,2,.23);
    shape(tree,cone,snow?0xeef8ff:world===3?0x48be5a:0x219272,0,2.35,0,1.9,3,1.9);
    props.push({x:px,z:pz,obj:tree})
   }
   street(0x303748,x+6.9,2,z+6.9,.14,4,.14);
   street(0xffcf68,x+7,4,z+6.9,.85,.24,.4);
   for(let j=-2;j<=2;j++)street(0xe6e7e2,x+8,.035,z+11+j*1.14,1.8,.025,.52)
  }
  const bridges=[],landmarks=[];
  const riverZ=-55;
  const riverUniforms={
   uTime:{value:0},
   uBase:{value:new T.Color(world===6?0xc82b0c:world===8?0x582ca8:0x14709e)},
   uHigh:{value:new T.Color(world===6?0xffc93c:world===8?0xc87eff:0x66e8ff)},
   uFoam:{value:new T.Color(world===6?0xfff2a8:0xe8fbff)}
  };
  const riverMat=keep(new T.ShaderMaterial({
   uniforms:riverUniforms,
   vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
   fragmentShader:`uniform float uTime;uniform vec3 uBase,uHigh,uFoam;varying vec2 vUv;
    void main(){
     vec2 p=vec2(vUv.x*32.0-uTime*0.85,vUv.y*6.0);
     float w=sin(p.x*1.4+sin(p.y*2.4+uTime))*0.5+0.5;
     float w2=cos(p.x*2.6-p.y*3.2+uTime*1.6)*0.5+0.5;
     float crest=pow(w*w2,2.1);
     float edge=smoothstep(0.42,0.5,abs(vUv.y-0.5));
     vec3 col=mix(uBase,uHigh,w*0.5+crest*0.55);
     col=mix(col,uFoam,edge*0.52+smoothstep(0.72,0.95,crest)*0.45);
     gl_FragColor=vec4(col,1.0);
    }`
  }));
  const water=new T.Mesh(keep(new T.PlaneGeometry(278,17)),riverMat);
  water.rotation.x=-PI/2;water.position.set(0,.105,riverZ);water.receiveShadow=true;scene.add(water);
  for(let n=-3;n<=3;n++){
   const obj=group(scene,n*44,0,riverZ);
   box(obj,0x607081,0,.16,0,8,.26,20);
   for(const s of [-1,1]){
    box(obj,0xffdc75,s*3.8,.53,0,.18,.55,19);
    box(obj,0x37475b,s*3.6,2,0,.6,4,.8)
   }
   bridges.push({x:n*44,z:riverZ,obj,hp:4})
  }
  // A raised avenue runs down the west district.
  for(let k=-5;k<=5;k++){
   const obj=group(scene,-77,0,k*22);
   box(obj,0x6e8090,0,5,0,8,.7,21.9);
   for(const s of [-1,1])box(obj,0xb8cad7,s*3.4,2.4,0,.72,5,1.2);
   box(obj,0xffc459,0,5.375,0,.16,.02,20);
   bridges.push({x:-77,z:k*22,obj,hp:6,high:true})
  }
  for(let n=-3;n<=3;n++)street(0xffd780,-66+n*3,.03,0,.12,.02,272);
  for(let j=0;j<10;j++){
   const x=-77,z=j*22-99;
   if(Math.abs(z-riverZ)<12)continue;
   const obj=group(scene,x-7,0,z);
   box(obj,0xffcc42,0,3,0,5,.56,6);
   for(const s of [-1,1])box(obj,0xd43d35,0,1.42,s*1.8,.76,2.9,.76);
   landmarks.push({obj,x:x-7,z,hp:2,fuel:true})
  }
  const wheel=group(scene,33,13,-33);
  const rim=keep(new T.TorusGeometry(11,.32,6,42));
  put(wheel,new T.Mesh(rim,aqua),0,0,0);
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   box(wheel,0xcadcea,0,0,0,.16,22,.17).rotation.z=a;
   box(wheel,j%2?red:lamp,sin(a)*11,cos(a)*11,0,1.5,1.75,1.7)
  }
  landmarks.push({x:33,z:-33,obj:wheel,hp:6,wheel:true});
  const stadium=group(scene,-33,0,33);
  box(stadium,0x4fc27d,0,.16,0,18,.31,13);
  for(let j=0;j<24;j++){
   const a=j*PI/12;
   box(stadium,j%3?0xdce9fa:0x3675a2,sin(a)*10,2,cos(a)*7.6,2.9,4,1.4).rotation.y=a
  }
  landmarks.push({x:-33,z:33,obj:stadium,hp:7});
  const mast=group(scene,11,0,11);
  for(const s of [-1,1]){
   box(mast,0xe25131,s*2,13,0,.9,27,1).rotation.z=s*.14;
   box(mast,0xf6c192,0,13,s*2,1,27,.9).rotation.x=-s*.14
  }
  box(mast,0x354663,0,19,0,6,3,6);box(mast,red,0,29,0,.4,17,.4);
  landmarks.push({x:11,z:11,obj:mast,hp:6});
  // Shoreline landmarks, outside the playable street grid.
  for(let j=0;j<12;j++){
   const px=-66+12*j;
   if(world===1){
    for(let k=0;k<3;k++)street([0xd95439,0x387997,0xdfa444][(j+k)%3],px,1+k*2.3,-143,9,2.2,3);
    if(j%3===1){street(0xffad24,px,12,-151,1,25,1);street(0xffad24,px,24,-143,1,1,26)}
   }else if(world===3){
    street(0xf3d394,px,-.2,-146,12,.6,12);
    shape(scene,cone,j%2?0xfa7042:0x28c8cc,px,3,-145,5,1.5,5);street(0xffddae,px,1.5,-145,.13,3,.13)
   }else if(world===4){
    shape(scene,cone,0xe8f5ff,px,0,-168,44,50+rand()*58,44)
   }else{
    const h=12+rand()*37;
    street(night?0x362b57:0x496888,px,h/2,-160,9,h,10)
   }
  }
  for(let i=-132;i<=132;i+=22)for(let j=-121;j<=121;j+=22){
   if(Math.abs(j+55)<9||i===-66)continue;
   for(const side of [-1,1]){
    street(0xcbd1ce,i+side*3.3,.022,j,.09,.012,14);
    street(0xcbd1ce,j,.022,i+side*3.3,14,.012,.09)
   }
  }
  if(world===7)for(let i=-132;i<=132;i+=44)for(const side of [-1,1]){
   box(scene,aqua,i+side*3.12,.045,0,.19,.025,276);
   for(let j=-128;j<136;j+=12)street(0x50ffff,i+side*2.7,.045,j,.29,.03,4)
  }
  if(world===6)for(let j=-3;j<=3;j++){
   shape(scene,cone,0x542c37,j*46,0,-145,73,78,73);
   shape(scene,cone,red,j*46,33,-145,16,14,16)
  }
  const streetMesh=keep(new T.InstancedMesh(cube,paint(0xffffff),blocks.length));
  blocks.forEach((b,j)=>{
   dummy.position.set(b.x,b.y,b.z);dummy.scale.set(b.w,b.h,b.d);dummy.updateMatrix();
   streetMesh.setMatrixAt(j,dummy.matrix);streetMesh.setColorAt(j,new T.Color(b.color))
  });
  scene.add(streetMesh);
  for(let n=0;n<44;n++){
   const obj=group(scene),vertical=n%2,dir=n%4<2?1:-1;
   const lane=22*((n%13)-6)+dir*1.65,pos=n===0?0:rand()*268-134;
   const car={obj,x:vertical?lane:pos,z:vertical?pos:lane,vertical,v:dir*(4+rand()*4)};
   if(!n)car.z=41;
   obj.rotation.y=vertical?0:PI/2;
   box(obj,[0xff6232,0x42a5cf,0xffbc22,0xffffff][n%4],0,.62,0,1.55,.74,3.15);
   box(obj,0x223653,0,1.14,.08,1.34,.64,1.82);
   for(const s of [-1,1])box(obj,lamp,s*.49,.62,dir*1.59,.35,.2,.08);
   for(const side of [-1,1]){
    box(obj,red,side*.52,.68,-dir*1.59,.37,.18,.08);
    for(const end of [-1,1])oval(obj,0x151c28,side*.73,.36,end*.97,.31,.66,.66)
   }
   vehicles.push(car)
  }
  const hero=group(scene),torso=group(hero),arms=[],legs=[],tail=[],wings=[],tendrils=[];
  const hide=festival.worn("beast")?0x9839cf:[0x158887,0x355376,0x5a4c53,0x196d52,0x5843ae,0x442c32][skin];
  const accent=glow([0xff9b40,0x46efff,0xff732a,0xf7ff55,0x67fbff,0xffbc6c][skin]);
  const basalt=keep(new T.DodecahedronGeometry(.56)),stone=(p,...args)=>shape(p,basalt,...args);
  const spike=(p,...args)=>shape(p,cone,...args);
  const ivory=0xffebb0,iron=0xc7d4df,black=0x172036;
  const body=[oval,box,stone,oval,oval,oval][skin];
  const [hips,shoulders,neck]=[[.76,1.2,3.2],[.7,1.53,3.6],[1,1.8,3.1],[.69,1,2.4],[.6,1.1,2.96],[.8,1.71,3]][skin];
  const shards9=[];
  if(festival.worn('beast')){
   const jewel=keep(new T.OctahedronGeometry(.5)),violet=keep(new T.MeshPhongMaterial({color:0x9b35ff,emissive:0x461080,flatShading:true,shininess:80})),shine=glow(0xffbcff);
   for(let i=-3;i<=3;i++){
    const h=3.6-.52*Math.abs(i);
    const gem=group(torso,i*.48,neck+.44-Math.abs(i)*.18,1.14);
    gem.rotation.x=.67;gem.rotation.z=-i*.29;
    shape(gem,jewel,violet,0,.35,0,.9,h,1);
    shape(gem,jewel,shine,0,.35+h*.17,.15,.43,h*.62,.58)
   }
   for(let i=0;i<12;i++)shards9.push(shape(hero,jewel,i%2?shine:violet,0,0,0,.22,.54,.22))
  }
  for(const s of [-1,1]){
   const leg=group(hero,s*hips,1.55,0),arm=group(torso,s*shoulders,neck,0);
   legs.push(leg);arms.push(arm);
   if(skin!==4){
    const size=[1,1.05,1.28,.8,1,1.03][skin];
    body(leg,hide,0,-.54,0,1.13*size,1.87,1.16);
    body(leg,skin===1?black:hide,0,-1.26,-.32,1.16*size,.61,1.5);
    if(skin===0||skin===3)for(let k=-1;k<=1;k++)spike(leg,ivory,k*.33,-1.33,-1.03,.24,.54,.25).rotation.x=-PI/2
   }
   const thick=[.87,.92,1.47,.63,.57,1.55][skin],length=[1.45,1.97,1.78,1.34,2,2.45][skin];
   body(arm,hide,0,-length*.39,0,thick,length,thick);
   body(arm,skin===1||skin===5?black:hide,0,-length*.87,-.15,thick*1.13,thick,thick*1.13)
  }
  if(skin===0){
   oval(torso,hide,0,2.34,0,2.65,3.18,2.22);oval(torso,0xffcd7c,0,2.45,-.67,1.85,2.56,1);
   oval(torso,hide,0,3.77,-.38,1.76,2.44,1.75);
   oval(torso,hide,0,4.75,-1,2.18,1.61,2.15);oval(torso,hide,0,4.41,-1.94,1.7,.89,1.51);
   for(const s of [-1,1]){
    spike(torso,ivory,s*.71,5.53,-.55,.51,1.48,.52).rotation.set(.63,0,-s*.38);
    const wing=group(torso,s*.7,3.48,.67);wings.push(wing);
    const points=[[0,0,0],[1.15,1.68,.24],[2.79,1.05,.57],[2.43,-.47,1],[1.65,.02,.99],[1.23,-.85,.91],[.74,-.42,.8],[.19,-1.11,.62]];
    const geo=keep(new T.BufferGeometry().setFromPoints(points.map(([a,b,c])=>new T.Vector3(a*s,b,c))));
    geo.setIndex([0,1,4,1,2,4,2,3,4,0,4,6,6,4,5,0,6,7]);geo.computeVertexNormals();
    wing.add(new T.Mesh(geo,keep(new T.MeshLambertMaterial({color:0xd74926,side:T.DoubleSide,flatShading:true}))));
    for(const [a,b] of [[0,1],[1,2],[2,3],[1,5],[1,7]]){
     const f=new T.Vector3().fromBufferAttribute(geo.attributes.position,a),v=new T.Vector3().fromBufferAttribute(geo.attributes.position,b).sub(f);
     const m=f.addScaledVector(v,.5),rib=oval(wing,0x093e51,m.x,m.y,m.z,.2,v.length()+.18,.22);
     rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
    }
    spike(wing,ivory,1.15*s,1.82,.24,.25,.69,.28)
   }
  }else if(skin===1){
   box(torso,black,0,2.46,0,1.83,2,1.24);box(torso,iron,0,3.34,0,2.73,1.44,1.69);
   box(torso,black,0,4.57,-.21,1.52,1.04,1.4);box(torso,accent,0,4.64,-.94,1.41,.24,.18);
   for(const s of [-1,1]){
    box(torso,0xb63231,s*1.65,3.74,0,1.06,.97,1.72);
    box(torso,hide,s*.78,3.39,1.12,.86,2.48,.95);
    for(let j=0;j<3;j++)box(torso,accent,s*.78,3.12+j*.32,1.61,.62,.13,.05);
    box(torso,black,s*1.02,4.67,.75,.52,2.29,.53).rotation.z=-s*.17;
    box(torso,ivory,s*.85,5.27,-.11,.12,1.24,.15).rotation.z=-s*.46;
    box(torso,accent,s*.78,2.1,1.1,.63,.27,.71)
   }
  }else if(skin===2){
   stone(torso,hide,0,2.59,0,3.64,3,2.78);stone(torso,0x94847b,0,4.03,-.57,1.88,1.62,1.82);
   for(let j=0;j<9;j++){
    const a=j*PI*2/9;
    stone(torso,0x7c7376,1.35*sin(a),3.34,1.12*cos(a),1.52,1.21,1.4).rotation.z=a;
    spike(torso,j%2?0x8b4850:accent,1.64*sin(a),4.08,1.34*cos(a),.68,1.14+.59*cos(3*a),.83).rotation.set(.48*cos(a),0,-.48*sin(a))
   }
   stone(torso,accent,0,2.52,1.4,1.18,1.41,.62);
   for(const arm of arms)stone(arm,accent,0,-1,0,1.5,.35,1.53)
  }else if(skin===3){
   torso.rotation.x=-.32;
   oval(torso,hide,0,2.04,.5,2.23,2.78,2.17);oval(torso,0x57bc58,0,3.17,-.48,2.52,1.32,2.42);
   for(const s of [-1,1])for(let j=0;j<5;j++){
    spike(torso,j%2?0x86ca35:accent,s*(1.1+j*.11),3.03-j*.27,.74+j*.26,.46,1.67-j*.14,.54).rotation.z=-s*(1+j*.18)
   }
  }else if(skin===4){
   oval(torso,hide,0,3.36,0,3.32,4.02,3.33);
   oval(torso,0x9473e0,0,4.66,0,2.87,2.26,2.74);
   for(let j=0;j<8;j++){
    const a=j*PI/4,tentacle=group(torso,0,2.36,0);tentacle.rotation.y=a;tendrils.push(tentacle);
    oval(torso,accent,sin(a)*1.47,3.96,cos(a)*1.47,.36,.31,.36);
    for(let k=0;k<6;k++){
     const r=.88-k*.106;
     oval(tentacle,k===5?accent:hide,0,-.43*k,.92+k*.34,r,r+.27,r+.17)
    }
   }
  }else{
   oval(torso,hide,0,2.48,.17,3.54,3.22,2.44);
   oval(torso,0x79676b,0,3.04,.72,3.32,2.03,1.66);
   oval(torso,hide,0,3.72,-1.09,2.38,2.4,2.12);oval(torso,0x997564,0,3.42,-1.92,1.71,1.23,1);
   for(const s of [-1,1]){
    oval(torso,hide,s*1.11,3.89,-1.04,.73,.79,.41);
    oval(torso,hide,s*1.64,3.08,.06,1.94,2.03,2.15);
    for(let j=0;j<3;j++)spike(torso,0x79676b,s*(.3+j*.32),2.28+j*.15,1.24,.69,1.24,.51).rotation.x=PI
   }
  }
  const eyes=[[.86,4.96,-1.56],null,[.52,4.08,-1.44],[.96,3.47,-1.11],[.77,3.1,-1.45],[.51,3.99,-2]];
  if(eyes[skin])for(const side of [-1,1]){
   const [a,b,c]=eyes[skin];oval(torso,lamp,side*a,b,c,.44,.45,.47);oval(torso,black,side*a,b,c-.17,.2,.3,.21)
  }
  if(!skin||skin===3){
   for(let j=0;j<(skin?10:7);j++){
    const part=group(hero,0,1.52-j*.112,.75+j*.41);tail.push(part);
    const r=1.24-j*(skin?.106:.15);
    oval(part,hide,0,0,0,r,r,1.14);spike(part,accent,0,r*.56,0,.4,.64-j*.045,.48)
   }
   for(let j=0;j<5;j++)spike(torso,accent,0,2+j*.48,1.15-j*.13,.48,.94,.56).rotation.x=.75
  }
  const bumpCv=document.createElement('canvas');bumpCv.width=bumpCv.height=128;
  const bg=bumpCv.getContext('2d');bg.fillStyle='#808080';bg.fillRect(0,0,128,128);
  for(let y=0;y<128;y+=16)for(let x=0;x<128;x+=16){
   if(skin===1){bg.fillStyle='#b8b8b8';bg.fillRect(x+1,y+1,14,14);bg.fillStyle='#454545';bg.strokeRect(x,y,16,16)}
   else{const ox=(y/16)%2?8:0;bg.fillStyle='#c4c4c4';bg.beginPath();bg.arc((x+ox)%128+8,y+8,6.5,0,PI*2);bg.fill();bg.fillStyle='#4a4a4a';bg.beginPath();bg.arc((x+ox)%128+8,y+9,4,0,PI*2);bg.fill()}
  }
  const bumpTex=keep(new T.CanvasTexture(bumpCv));bumpTex.wrapS=bumpTex.wrapT=T.RepeatWrapping;bumpTex.repeat.set(3,3);
  const enamel=keep(new T.MeshStandardMaterial({color:hide,bumpMap:bumpTex,bumpScale:skin===1?.06:.045,roughness:skin===1?.28:.56,metalness:skin===1?.78:.12}));
  hero.traverse(m=>{if(m.isMesh){m.castShadow=true;if(m.material===paint(hide))m.material=enamel}});
  const shade=oval(scene,0x24293b,0,.083,0,3.8,.07,4.2);shade.visible=false;
  let special=0,aim=0,origin,combo=0,best=0,lastBreak=-10;
  function cast(){
   special=.66;aim=facing;origin={x,y,z,scale};
   sound([220,760,90,980,330,118][skin],.68,.16,skin===2||skin===5?'impact':'beam');
   if(skin===2||skin===5){
    const r=skin===2?19:15;
    wave(r*scale);strike(r*scale,(skin===2?5:8)+level,false,true,skin===2?'quake':'heavy')
   }else{
    const length=[42,60,0,40,39][skin];
    strike(length*scale,(skin===1?7:5)+level,true,false,skin===3?'shock':'beam');
    if(skin===3){
     const linked=towers.filter(b=>b.hp>0&&hypot(b.x-x,b.z-z)<19*scale);
     linked.sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z));
     for(const b of linked.slice(0,2))damage(b,4+level,x,z,'shock')
    }
    if(skin===4)for(const g of guards){
     const dx=g.x-x,dz=g.z-z;
     if(dx*sin(aim)-dz*cos(aim)>0&&Math.abs(dx*cos(aim)+dz*sin(aim))<6*scale){
      g.fire=time+4;g.z-=cos(aim)*6;g.x+=sin(aim)*6
     }
    }
   }
  }
  const ring=put(scene,new T.Mesh(keep(new T.TorusGeometry(1,.029,5,56)),accent),0,.28,0);
  ring.rotation.x=PI/2;
  const rubble=keep(new T.InstancedMesh(cube,paint(0xbeb7a9),360));rubble.frustumCulled=false;scene.add(rubble);
  const fragments=[],guards=[],shots=[];
  let x=0,z=world===6?-34:45,y=0,vy=0,yaw=0,facing=0,pitch=.5,scale=1,level=1,hp=100,prevHp=100,score=0,destroyed=0,
   time=0,walk=0,shake=0,hitstop=0,hitFlash=0,skyCss='',punch=0,spin=0,blast=0,blastSize=0,charging=null,
   nextGuard=2,boss=false,bossStage=0,cleanup=false,noticeUntil=0,heldCar=null,step=0;
  const stick=$('.stick'),knob=$('.stick i'),buttons=[...root.querySelectorAll('[data-k]')].sort((a,b)=>a.dataset.k-b.dataset.k),cd=Array(8).fill(0),cdDur=Array(8).fill(1);
  setBtnLabel(buttons[2],['꼬리','회전','회전','꼬리','촉수','회전'][skin]);
  setBtnLabel(buttons[3],skills[skin]);setBtnLabel(buttons[0],'잡기');
  $('.kh strong').textContent=cities[world]+' · '+beasts[skin];
  function notice(str,d=1.8){noticeUntil=time+d;msgEl.textContent=str}
  notice(['다리 옆 용암 강에서 분노 충전','청록 도로를 따라 달리면 가속','분홍 수정탑부터 공격하세요'][world-6]||'왼쪽 이동 · 화면을 밀어 시점 조절 · 주먹 꾹',4);
  function debris(px,py,pz,n){
   for(let k=0;k<n;k++){
    const radius=rand()*2;
    fragments.push({glass:n===8&&k%2,x:px+sin(k)*radius,y:py+rand()*2,z:pz+cos(k)*radius,vx:rand()*15-7.5,vy:rand()*10+2,vz:rand()*15-7.5,size:.2+rand()*.92,life:3+rand()*2})
   }
   if(fragments.length>330)fragments.splice(0,fragments.length-330)
  }
  // Subdivide only damaged towers. Preserve the original facade's UV range on each slab.
  const collapseNames=['옆으로 전도','층간 붕괴','중간층 절단','양쪽 분리','상층 파쇄'];
  const axis=new T.Vector3();
  function fracture(b,kind,impact){
   b.kind=kind;
   if(!kind)return;
   const slices=group(scene,b.x,0,b.z);b.slices=slices;
   const cut=clamp(impact/b.h,.26,.73);
   const rows=kind===2?[0,cut,1]:kind===3?[0,1]:[0,.2,.4,.6,.8,1];
   const columns=kind===3?2:1;
   if(kind===3)slices.rotation.y=Math.abs(b.x-x)>Math.abs(b.z-z)?PI/2:0;
   b.parts=[];
   for(let i=1;i<rows.length;i++)for(let j=0;j<columns;j++){
    const lo=rows[i-1],hi=rows[i],span=hi-lo,w=b.w/columns,h=span*b.h;
    const geom=keep(cube.clone()),uv=geom.attributes.uv;
    for(let k=0;k<uv.count;k++)uv.setXY(k,(uv.getX(k)+j)/columns,lo+uv.getY(k)*span);
    const obj=shape(slices,geom,b.mat,0,0,0,w,h,b.w);
    b.parts.push({obj,h,lo:lo*b.h,side:columns===2?j*2-1:0,jitter:rand()-.5})
   }
  }
  function pose(b,angle){
   const u=angle*2/PI;
   if(!b.kind){
    b.base.quaternion.setFromAxisAngle(axis.set(b.nz,0,-b.nx),angle);
    b.base.scale.set(1,Math.max(.21,1-angle*.47),1);
    b.base.position.y=-b.w*.39*sin(angle);return
   }
   b.base.visible=false;b.slices.visible=true;
   let floor=0;
   b.parts.forEach(({obj,h,lo,side,jitter},j)=>{
    const p=clamp((u-(b.kind===4?4-j:j)*.105)/.58,0,1);
    const fall=p*p,settle=1-Math.pow(1-p,3);
    const pos=obj.position;
    obj.rotation.set(0,0,0);
    if(b.kind===1||b.kind===4){
     const blast=b.kind===4,dist=blast?b.w*(.25+.58*j/4):b.w*.18;
     const dir=j*2.4+jitter;
     obj.scale.y=h*(1-.83*fall);
     const elevation=blast?lo*(1-fall)+j*.21*fall:floor;
     pos.set(dist*settle*sin(dir),elevation+obj.scale.y/2,dist*settle*cos(dir));
     floor+=obj.scale.y;
     obj.rotation.set(jitter*settle*.44,jitter*settle*.93,.13*sin(p*PI*2))
    }else if(b.kind===2){
     const a=u*PI*.49,half=h*(1-.42*u)*.5;
     obj.scale.y=half*2;
     if(j===0){pos.set(0,half,0);obj.rotation.y=.23*u}
     else{
      const offset=sin(a)*(half+b.w*.91);
      obj.quaternion.setFromAxisAngle(axis.set(b.nz,0,-b.nx),a);
      pos.set(b.nx*offset,(lo*(1-.42*u)+half)*cos(a)+sin(a)*b.w*.32,b.nz*offset)
     }
    }else{
     const a=u*(1.28+jitter*.4);
     obj.scale.y=h*(1-.63*u);
     obj.rotation.z=-side*a;
     pos.set(side*(b.w*.25+sin(a)*obj.scale.y*.52),obj.scale.y*.5*cos(a)+b.w*.2*sin(a),b.w*jitter*u)
    }
   })
  }
  

  const clouds=[];
  function puff(px,py,pz){
   for(let j=0;j<9;j++)clouds.push({x:px,y:py,z:pz,dx:sin(j*2.4)*9,dz:cos(j*2.4)*9,at:time,r:2+rand()*4});
   if(clouds.length>90)clouds.splice(0,clouds.length-90)
  }

  let rage=0,ult=0,evolve=0,streak=0,lastPunch=-5,slam=false,zoom=1,followAt=0,alignUntil=0,tailLag=0,previousFacing=0;
  let kills=0,theirs=0,winner='',lastSiren=0,slowWeather=0;
  let versus=mode===3,race=mode===4,rush=mode===5,timed=mode===2||race;
  const rival=group(scene),enemy={x:0,z:versus?23:-12,hp:130,next:1.5,attack:0,angle:0};
  rival.visible=versus||race;
  const danger=keep(new T.RingGeometry(.87,1,36));
  const warn=keep(new T.MeshBasicMaterial({color:0xff492f,transparent:true,opacity:.85,side:T.DoubleSide}));
  const attacks=[];
  function telegraph(px,pz,radius,power,delay,owner){
   const disc=put(scene,new T.Mesh(danger,warn),px,.39,pz);disc.rotation.x=-PI/2;
   attacks.push({disc,px,pz,radius,power,delay,left:delay,owner})
  }
  function hurt(power){
   rage=Math.min(100,rage+power);shake=.16;
   if(hard&&ult<=0&&expiry[4]<=time)hp=Math.max(0,hp-power)
  }
  if(rival.visible){
   stone(rival,0x832445,0,2.64,0,3.8,4,3.4);stone(rival,0x351933,0,4.32,.38,3.36,2.08,2.86);
   for(const s of [-1,1]){
    spike(rival,0xffb977,1.36*s,5.52,0,.83,2.48,.82).rotation.z=-s*.48;
    oval(rival,red,.76*s,4.64,1.53,.89,.32,.5);
    stone(rival,0xb24541,1.85*s,2.54,.31,1.85,2.61,1.8);
    stone(rival,black,s,.85,0,1.63,2.05,1.95)
   }
   stone(rival,red,0,2.68,1.7,1.18,.88,.51)
  }
  function enemyStep(dt){
   if(!rival.visible)return;
   const e=enemy,sz=versus?Math.min(2.35,1.35+time*.007):1+Math.min(2,theirs*.065);
   const dist=hypot(e.x-x,e.z-z);
   if(!e.target||e.target.hp<=0){
    e.target=towers.reduce((best,b)=>{
     if(b.hp<=0)return best;
     return !best||hypot(b.x-e.x,b.z-e.z)<hypot(best.x-e.x,best.z-e.z)?b:best
    },null)
   }
   const goal=versus?{x,z}:e.target;
   if(!goal)return;
   const dx=goal.x-e.x,dz=goal.z-e.z,d=hypot(dx,dz)||1;
   e.angle=Math.atan2(dx,dz);
   if(d>(versus?6*sz:10)){
    const amount=(versus?8:7)*dt/d;e.x+=dx*amount;e.z+=dz*amount
   }
   let obstacle=null;
   for(const b of towers)if(b.hp>0){
    const a=e.x-b.x,c=e.z-b.z,r=b.w*.5+1.7*sz;
    if(Math.abs(a)<r&&Math.abs(c)<r){
     if(Math.abs(a)>Math.abs(c))e.x=b.x+Math.sign(a||1)*r;
     else e.z=b.z+Math.sign(c||1)*r;
     obstacle=b
    }
   }
   if(time>=e.next){
    if(versus&&dist<15*sz){telegraph(x,z,5+sz,13,.94,e);e.next=time+2.35}
    else if(obstacle||!versus&&d<13){damage(obstacle||goal,3+sz,e.x,e.z,'heavy',true);e.next=time+1.55}
    if(e.next>time)e.attack=.5
   }
   e.attack=Math.max(0,e.attack-dt);
   rival.position.set(e.x,.14+Math.abs(sin(time*5))*.23,e.z);rival.scale.setScalar(sz);
   rival.rotation.set(0,e.angle,0);rival.rotateX(sin(e.attack*6.28)*.38)
  }
  function bossStep(dt){
   const large=guards.find(g=>g.kind===3);
   if(rush&&!large&&kills<3)spawn(3);
   if(time>lastSiren&&guards.some(g=>g.kind===0&&hypot(g.x-x,g.z-z)<20)){
    sound(Math.floor(time*2)%2?740:540,.38,.038);lastSiren=time+.5
   }
   for(let j=attacks.length-1;j>=0;j--){
    const a=attacks[j];a.left-=dt;
    a.disc.scale.setScalar(a.radius*(1+.04*sin(time*22)));
    if(a.left<=0||a.owner.hp<=0){
     scene.remove(a.disc);attacks.splice(j,1);
     if(a.owner.hp<=0)continue;
     debris(a.px,1,a.pz,9);puff(a.px,.6,a.pz);sound(91,.28);
     if(hypot(a.px-x,a.pz-z)<a.radius&&y<2*scale)hurt(a.power)
    }
   }
  }
  const evolveParts=[];
  function upgrade(part,stage){part.visible=false;evolveParts.push({part,stage});return part}
  for(const s of [-1,1])for(let j=0;j<5;j++){
   const stage=j+2;
   if(skin===0)upgrade(spike(torso,accent,s*(.28+.31*j),4.73-j*.25,.66,.37,1.7,.45),stage).rotation.z=-s*.5;
   if(skin===1){
    upgrade(box(torso,iron,s*(1.16+.19*j),4,.64,.22,1.68,.62),stage).rotation.x=-.4;
    upgrade(spike(torso,red,s*(1.16+.19*j),4.82,.28,.26,.61,.38),stage)
   }
   if(skin===2)upgrade(stone(torso,accent,s*(.4+.28*j),1.68+j*.42,1.11,.49,.81,.77),stage);
   if(skin===3)upgrade(spike(torso,accent,s*(1+j*.14),3.39-.25*j,.86+j*.31,.29,2,.32),stage).rotation.z=-s*1.23;
   if(skin===4)upgrade(oval(torso,aqua,s*(1.01-.19*j),4.37+.26*sin(j),1.2+.1*j,.23,.21,.25),stage);
   if(skin===5)upgrade(spike(torso,0xd4d9de,s*(.36+j*.33),3.2,.97,.65,1.18,.81),stage).rotation.x=2.43
  }
  const ultimate=new T.Object3D();
  function unleash(){
   if(rage<100||ult>0)return notice('건물을 부수면 분노가 차요');
   rage=0;ult=2;ultimate.position.set(x,.28,z);ultimate.rotation.y=-facing;ultimate.scale.setScalar(scale);
   notice(powers[skin],2);wave(34*scale);hub.buzz(45);sound(820,1.66,.22);
   const r=[30,45,34,39,37,32][skin]*Math.sqrt(scale);
   strike(r,14,false,true,['shock','impact','quake','shock','dash','heavy'][skin]);
   if(skin===4)for(const g of guards)g.fire=time+5
  }
  function evolveHero(){
   for(const a of evolveParts)a.part.visible=level>=a.stage;
   for(const w of wings)w.scale.setScalar(1+.06*(level-1));
   if(skin===5)for(const a of arms)a.scale.setScalar(1+.07*(level-1));
   if(skin===4)for(const a of tendrils)a.scale.z=1+.17*(level-1);
  }
  const tracks=[],fires=[],waterDrops=[];
  const weatherGeo=keep(new T.BufferGeometry()),flakes=new Float32Array(540*3);
  for(let j=0;j<flakes.length;j+=3){
   flakes[j]=rand()*64-32;flakes[j+1]=rand()*39;flakes[j+2]=rand()*64-32
  }
  weatherGeo.setAttribute('position',new T.BufferAttribute(flakes,3));
  const precip=put(scene,new T.Points(weatherGeo,keep(new T.PointsMaterial({color:0xeafaff,size:.16,transparent:true,opacity:.78}))),0,0,0);
  precip.frustumCulled=false;
  const light=scene.children.find(o=>o.isHemisphereLight),fogColor=new T.Color(sky);
  const roadMark=keep(new T.CircleGeometry(1,10)),scorch=paint(0x252534);
  const storm=keep(new T.MeshBasicMaterial({color:0xafdfff,transparent:true,opacity:.64}));
  // Bake turbulent edges once. All fires share three batches of camera-facing quads.
  const quad=keep(new T.PlaneGeometry());
  function plumeTexture(kind){
   const c=document.createElement('canvas');c.width=c.height=128;
   const ctx=c.getContext('2d'),img=ctx.createImageData(128,128);
   for(let j=0;j<128;j++)for(let i=0;i<128;i++){
    const h=1-j/127,u=i/63.5-1,v=h*2-1;
    const noise=sin(12*u+sin(13*v))*cos(9*v+u*4)+.53*sin(28*v+sin(u*22)*2+7*u)+.25*cos(47*u+sin(32*v)*3);
    const r=hypot(u,v),f=clamp(1-r,0,1);
    let color;
    if(kind==='fire'){
     const edge=Math.abs(u+.14*h*sin(h*13)+.078*noise);
     const heat=clamp(1.18-h-edge*(1.15+h)+.11*noise,0,1);
     color=[255,54+205*heat,6+180*heat**3,255*clamp(heat*4,0,1)*clamp(h*9,0,1)*clamp(f*6,0,1)]
    }else if(kind==='cloud'){
     const l=175+noise*27+v*38;
     color=[l,l,l,218*clamp((f+.14*noise)*1.65,0,1)*clamp(f*4,0,1)]
    }else color=[255,213,123,255*f*f];
    img.data.set(color,(j*128+i)*4)
   }
   ctx.putImageData(img,0,0);
   const tex=keep(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;return tex
  }
  const sootMap=plumeTexture('cloud'),sparkMap=plumeTexture('spark');
  function batch(tex,capacity,order,opacity,add=false){
   const material=keep(new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));
   const mesh=keep(new T.InstancedMesh(quad,material,capacity));
   mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=order;scene.add(mesh);return mesh
  }
  const smokePuffs=batch(sootMap,108,2,.56),flames=batch(plumeTexture('fire'),96,3,.9),sparks=batch(sparkMap,204,4,.93,true);
  const dust=batch(sootMap,90,1,.44);dust.material.color.setHex(0xe4d6c3);
  const fireLight=put(scene,new T.PointLight(0xff661c,0,23,1.6),0,0,0);
  const tint=new T.Color();
  function sprite(mesh,px,py,pz,w,h,tilt,color){
   if(mesh.count>=mesh.instanceMatrix.count)return;
   dummy.position.set(px,py,pz);dummy.quaternion.copy(camera.quaternion);dummy.rotateZ(tilt);
   dummy.scale.set(w,h,1);dummy.updateMatrix();
   mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count++,tint.setHex(color))
  }
  // Shared batches for both skill slots. Coordinates are local to the cast point.
  const magic=group(scene),tone=[0xff5815,0x17cfff,0xff4209,0x99ff25,0x00aaff,0xff951d][skin];
  root.style.setProperty('--skill-color','#'+tone.toString(16).padStart(6,'0'));
  const hot=[0xffed87,0xe3ffff,0xffcd44,0xfbffad,0x9cffff,0xfff0ac][skin];
  const halo=batch(sparkMap,440,7,.86,true),spray=batch(sparkMap,400,8,.95,true);

  const vapor=batch(sootMap,224,5,.6),tongue=batch(flames.material.map,180,6,.91);
  function pool(geo,mat,n,order){
   const m=keep(new T.InstancedMesh(geo,keep(mat),n));m.renderOrder=order;m.frustumCulled=false;return m
  }
  const filaments=pool(cube,new T.MeshBasicMaterial({transparent:true,depthWrite:false}),650,6);
  const shards=pool(basalt,new T.MeshPhongMaterial({shininess:35}),150,0);
  const loops=pool(keep(new T.TorusGeometry(1,.015,5,64)),new T.MeshBasicMaterial({transparent:true,opacity:.78,depthWrite:false}),32,6);
  const layers=[halo,spray,vapor,tongue,filaments,shards,loops];
  layers.forEach(m=>magic.add(m));
  const dir=new T.Vector3(),forward=new T.Vector3(0,0,1),tau=PI*2;
  const field=new T.Object3D();
  let factor=1;
  function stamp(m,c){
   if(m.count>=m.instanceMatrix.count)return;
   dummy.updateMatrix();dummy.matrix.premultiply(field.matrix);
   m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,tint.setHex(c))
  }
  function shine(m,a,b,c,w,h,angle,color){
   dir.set(a,b,c).applyMatrix4(field.matrix);
   // Keep the near side of the vortex open around the player's silhouette.
   const behind=(dir.z-z)*cos(yaw)-(dir.x-x)*sin(yaw);
   const fade=clamp(1-Math.max(0,behind/scale-1.5)/6,0,1);
   if(fade>.02)sprite(m,dir.x,dir.y,dir.z,w*factor*fade,h*factor*fade,angle,color)
  }
  function ray(a,b,c,d,e,f,w,color){
   dir.set(d-a,e-b,f-c);const len=dir.length();if(len<.001)return;
   dummy.position.set((a+d)/2,(b+e)/2,(c+f)/2);
   dummy.quaternion.setFromUnitVectors(forward,dir.normalize());
   dummy.scale.set(w,w,len+w*.38);stamp(filaments,color)
  }
  function circle(a,b,c,r,vertical,color){
   dummy.position.set(a,b,c);dummy.rotation.set(vertical?0:PI/2,0,0);
   dummy.scale.setScalar(r);stamp(loops,color)
  }
  function arc(a,b,c,d,e,f,seed,w){
   let u=a,v=b,k=c;
   for(let j=1;j<=12;j++){
    const t=j/12,q=sin(t*PI),p=seed+j*67+Math.floor(time*19)*11;
    const X=a+(d-a)*t+q*sin(p)*1.54,Y=b+(e-b)*t+q*cos(p*3),Z=c+(f-c)*t+q*sin(p*7);
    ray(u,v,k,X,Y,Z,w,hot);
    shine(halo,X,Y,Z,21*w,17*w,0,tone);
    if(j%4===2)ray(X,Y,Z,X+sin(p)*3,Y-1.8,Z+cos(p)*3,w*.38,tone);
    u=X;v=Y;k=Z
   }
  }
  function drawEnergy(big){
   const t=big?1-ult/2:1-special/.66,g=Math.pow(Math.max(0,sin(PI*t)),.58);
   factor=big?Math.sqrt(ultimate.scale.x):origin.scale;
   if(big)field.position.copy(ultimate.position);else field.position.set(origin.x,origin.y,origin.z);
   field.rotation.set(0,big?ultimate.rotation.y:-aim,0);field.scale.setScalar(factor);field.updateMatrix();
   const area=big||skin===2||skin===5;
   const radius=big?[30,45,34,39,37,32][skin]:skin===2?19:15;
   const radiusNow=radius*(1-(1-t)**2);
   if(area){
    for(let j=0;j<3;j++)circle(0,.32+j*.17,0,radiusNow*(1-j*.068),false,j===1?hot:tone);
   }else{
    const height=[4.35,4.75,0,3.23,3.3][skin],length=[42,60,0,40,39][skin];
    for(let j=0;j<4;j++)circle(0,height,-2-((t*2+j*.25)%1)*length,1.7*g,true,j%2?tone:hot);
    shine(halo,0,height,-2,9*g,8*g,0,tone);
    if(skin===3){
     for(let j=-1;j<=1;j++)arc(0,height,-1,j*4,1,-length+Math.abs(j)*10,j*44,.21*g)
    }
    for(let j=0;j<64;j++){
     const f=(j/64+t*2)%1,a=j*2.4+time*10,z=-2-f*(length-2),r=(.4+f*2)*g;
     if(skin===0){
      shine(tongue,sin(a)*r,height+cos(a)*r,z,3*g,(3+3*f)*g,sin(a),0xffecc9);
      shine(halo,0,height,z,5*g,4*g,0,tone)
     }else if(skin===1){
      const side=j%2?1:-1;
      if(j<2)ray(side*1.12,height,-1,side*1.12,height,-60,.27*g,0xffffff);
      shine(halo,side*1.12,height,z,3.2*g,3.2*g,0,tone)
     }else if(skin===4){
      const angle=f*21-time*13+j%2*PI;
      const X=r*sin(angle),Y=height+r*cos(angle);
      ray(X,Y,z,r*sin(angle+.65),height+r*cos(angle+.65),z-1.18,.43*g,j%2?hot:tone);
      shine(halo,X,Y,z,4*g,4*g,0,tone)
     }
     shine(spray,sin(a)*r*1.7,height+cos(a)*r*1.7,z,.24*g,1.4*g,a,hot)
    }
   }
   if(big&&skin===0){
    hero.position.y+=g*scale*4;
    for(let j=0;j<108;j++){
     const h=(j/108+time*.68)%1,a=h*5+time*5+j%4*PI*.5,r=(6+14*h)*g;
     const X=cos(a)*r,Z=sin(a)*r,Y=1+h*15;
     shine(tongue,X,Y,Z,5*g,9*g,.56*sin(a),j%3?0xffe9a9:0xff8044);
     shine(halo,X,Y,Z,8*g,7*g,0,tone)
    }
   }else if(big&&skin===1){
    for(let j=0;j<18;j++){
     const a=j*2.4,r=7+j%7*4,u=(t*2+j*.382)%1,X=cos(a)*r,Z=sin(a)*r,Y=Math.max(0,34-45*u);
     if(u<.75){
      ray(X,Y,Z,X+1,Y+4,Z,.46*g,hot);
      ray(X+1,Y+4,Z,X+3,Y+12,Z,.27*g,tone);
      for(let k=0;k<6;k++)shine(vapor,X+k*.5,Y+k*2,Z,2*g,3*g,k,0xaddfff)
     }else{
      circle(X,.5,Z,(u-.75)*22,false,hot);
      shine(tongue,X,2,Z,6*g,10*g,0,0xffe4ab)
     }
     shine(halo,X,Y+1,Z,9*g,9*g,0,tone)
    }
   }else if(big&&skin===3){
    for(let j=0;j<10;j++){
     const a=j*2.4,r=7+j%5*5,X=cos(a)*r,Z=sin(a)*r;
     arc(X+5,34,Z,X,.4,Z,j,.29*g);circle(X,.42,Z,3*g,false,hot);
     shine(halo,X,1,Z,11*g,12*g,0,tone)
    }
   }else if(big&&skin===4){
    for(let j=0;j<110;j++){
     const a=j*tau/110,r=radiusNow+sin(5*a+time*6),h=(6+2*sin(a*7+time*5))*g;
     const X=cos(a)*r,Z=sin(a)*r;
     shine(vapor,X,h*.55,Z,7*g,h*2,0,0x14bfff);
     shine(vapor,X,h,Z,5*g,3*g,a,0xedffff);
     shine(halo,X,h*.7,Z,6*g,h*2,0,tone);
     shine(spray,X,h*(1.2+.44*cos(j)),Z,.48*g,2*g,a,hot)
    }
   }else if(area){
    for(let j=0;j<72;j++){
     const a=j*2.4,r=radiusNow*(.42+.58*(j%9)/8),X=cos(a)*r,Z=sin(a)*r;
     const h=g*(skin===2?3+j%6:1+j%4);
     dummy.position.set(X,h*(skin===2?.26:.9),Z);dummy.rotation.set(t*j,.2*j,cos(a)*.55);
     dummy.scale.set(1.7*g,h,1.8*g);stamp(shards,j%4?0x624642:tone);
     ray(X,.36,Z,cos(a+.09)*r*.55,.38,sin(a+.09)*r*.55,.18*g,j%3?tone:hot);
     shine(halo,X,1,Z,6*g,4*g,0,tone);
     if(skin===2)shine(tongue,X,h*.5,Z,2*g,h,0,0xffab67)
    }
   }
   if(area)for(let j=0;j<100;j++){
    const a=j*2.4,f=(t*2+j*.391)%1,r=radiusNow*(.35+f*.65);
    shine(spray,cos(a)*r,1+g*f*(j%11),sin(a)*r,.44*g,2*g,sin(a),hot)
   }
  }
  function drawCast(){
   magic.visible=!overview&&!replaying&&(special>0||ult>0||blast>0);
   const intensity=magic.visible?(ult>0?sin(PI*ult*.5):special>0?.58*sin(PI*special/.66):0):0;
   backLight.color.setHex(night?0x73bbff:0xb4deff).lerp(tint.setHex(tone),intensity);
   backLight.intensity=(night?2.4:1.06)+intensity*3;
   if(!magic.visible)return;
   for(const m of layers)m.count=0;
   if(special>0)drawEnergy(false);
   if(ult>0)drawEnergy(true);
   if(blast>0){
    const f=1-blast/.48;
    for(let j=0;j<48;j++){
     const a=j*tau/48,r=f*blastSize;
     sprite(spray,ring.position.x+r*cos(a),.5+sin(f*PI)*(1+j%4),ring.position.z+r*sin(a),.5,2*(1-f),cos(a),hot)
    }
   }
   for(const m of layers){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
  }
  function drawFires(){
   const rainy=(prefs.weather||[1,2,4,1,3,2,1,1,1][world])===2;
   const wind=(rainy?5:2.4)+sin(time*.61)*1.1;
   let nearest=Infinity;
   fireLight.intensity=0;flames.count=sparks.count=smokePuffs.count=0;
   for(const b of fires){
    const age=time-b.burn,dist=hypot(b.x-x,b.z-z);
    if(b.obscures||dist>88||overview||replaying||b.cleared)continue;
    const power=clamp((rainy?6:10)-age,0,2)*.5;
    const size=(b.car?.42:b.w?b.w*.11:1.45)*(rainy?.85:1)*clamp(hypot(camera.position.x-b.x,camera.position.z-b.z)/6,.12,1);
    const shift=b.w?b.w*.49:0,px=b.x+shift*b.fx,pz=b.z+shift*b.fz;
    const py=b.hp>0?b.fireY:b.car?.1:.42;
    const pulse=.92+.1*sin(14*time+b.x)+.07*sin(23*time+b.z);
    const strength=power*pulse*size;
    if(strength>0&&dist<nearest){
     nearest=dist;fireLight.position.set(px+b.fx,py+2,pz+b.fz);fireLight.intensity=135*strength
    }
    if(power){
     sprite(sparks,px,py+1.5*size,pz,11*strength,10*strength,0,0xff5712);
     for(let j=0;j<8;j++){
      const a=j*2.4+b.x,t=time*(4+j*.15)+a;
      const h=strength*(4.3+1.5*sin(t)+.9*cos(2*t)+1.1*cos(a));
      sprite(flames,px+size*1.6*sin(a)+.17*sin(t),py+h*.42,pz+size*1.3*cos(a),size*(2.3+.56*sin(a)),h,.21*sin(t)-wind*.045,j%3?0xffc991:0xffffff)
     }
     for(let j=0;j<16;j++){
      const f=(age*(.5+j*.021)+j*.619)%1,a=j*12.7+b.z;
      sprite(sparks,px+sin(a+f*3)*size*1.8+f*f*wind,py+f*size*(6+j%5),pz+cos(a+f)*size*2,.25*strength,.65*strength*(1-f),sin(a)*.54,0xff982b)
     }
    }
    const fade=clamp(((rainy?9:13)-age)/3,0,1);
    for(let j=0;j<9;j++){
     const f=(age*.32+j/9)%1,a=j*2.4+b.x;
     if(f>age*.32)continue;
     const r=size*(3+f*6)*fade*clamp((1-f)*4,0,1);
     sprite(smokePuffs,px+wind*f*f*2.4+sin(a+f*4)*size,py+size*(2+f*13),pz+cos(a+f*3)*size,r,r,a+f*1.4,f<.18&&power?0xbc623f:f<.55?0x494552:0x878493)
    }
   }
   for(const m of [flames,sparks,smokePuffs]){
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true
   }
  }
  function foot(){
   sound(90-level*6,.18+.02*level,.09+.02*level,'step');
   if(level>2)hub.buzz(4+level);
   shake=Math.max(shake,.03+.012*level);
   const wet=Math.abs(z-riverZ)<8&&!bridges.some(b=>!b.high&&b.hp>0&&Math.abs(x-b.x)<4);
   if(wet){
    sound(360,.39,.09);
    for(let k=0;k<8;k++){
     const m=oval(scene,storm,x,.24,z,.28,.72,.28);
     waterDrops.push({m,angle:k*.79,age:0})
    }
   }else{
    const m=tracks.length>=38?tracks.shift():put(scene,new T.Mesh(roadMark,scorch),0,0,0);
    const s=tracks.length%2?1:-1;
    const fx=x+s*cos(facing)*scale*.7,fz=z+s*sin(facing)*scale*.7;
    m.position.set(fx,.206,fz);m.rotation.set(-PI/2,0,-facing);
    m.scale.set(.46*scale,.77*scale,1);tracks.push(m);
    if(clouds.length<82)puff(fx,.3,fz);
   }
  }
  function ambient(dt){
   const weather=prefs.weather||[1,2,4,1,3,2,1,1,1][world];
   const day=.5+.5*cos(time*.045+(night?PI:world===1?1.22:0));
   const flash=weather===2&&time%13>12.76;
   sun.intensity=flash?4.2:.6+1.85*day;hemi.intensity=.65+day*.75;
   scene.fog.far=weather===4?88:weather===3?112:168;
   scene.fog.color.copy(fogColor).multiplyScalar(.32+day*.68);
   skyUniforms.uTime.value=time;
   skyUniforms.uNight.value=night?1.0:clamp(1-day*1.3,0,1);
   riverUniforms.uTime.value=time;
   if(flash&&time>slowWeather){sound(87,1.4,.2,'thunder');slowWeather=time+1}
   precip.visible=weather===2||weather===3;
   if(precip.visible){
    precip.position.set(x,0,z);precip.material.size=weather===3?.21:.1;
    for(let j=0;j<flakes.length;j+=3){
     flakes[j+1]-=dt*(weather===2?31:6);
     flakes[j]+=dt*(weather===2?2:5);
     if(flakes[j+1]<0)flakes[j+1]+=39;
     if(flakes[j]>32)flakes[j]-=64
    }
    weatherGeo.attributes.position.needsUpdate=true
   }
   for(let j=waterDrops.length-1;j>=0;j--){
    const p=waterDrops[j],t=p.age+=dt;
    p.m.position.x+=sin(p.angle)*dt*6;p.m.position.z+=cos(p.angle)*dt*6;p.m.position.y=.2+12*t-19*t*t;
    if(t>.65){scene.remove(p.m);waterDrops.splice(j,1)}
   }
   for(const l of [...bridges,...landmarks])if(l.hp<=0){
    l.obj.rotation.z=Math.min(1.15,l.obj.rotation.z+dt*1.4);
    l.obj.position.y-=dt*(l.wheel?14:4);
    if(l.obj.position.y< -6)l.obj.visible=false
   }else if(l.wheel)l.obj.rotation.z=time*.17;
   for(const p of props)p.obj.visible=!p.broken&&hypot(p.x-x,p.z-z)<61;
   while(fires.length&&time-fires[0].burn>=13)fires.shift()
  }
  function ruin(target){
   target.hp=0;debris(target.x,2,target.z,18);puff(target.x,1,target.z);rage=Math.min(100,rage+4);
   if(target.fuel){
    ignite(target);for(const b of towers)if(hypot(target.x-b.x,target.z-b.z)<21)damage(b,5,target.x,target.z,'shock')
   }
  }
  function ignite(b,ax=x,az=z){
   if(fires.includes(b))return;
   const side=Math.abs(ax-b.x)>Math.abs(az-b.z);
   b.fx=side?Math.sign(ax-b.x):0;b.fz=side?0:Math.sign(az-b.z)||1;
   b.fireY=b.h?Math.min(b.h*.46,2.35*scale)-1:0;b.burn=time;fires.push(b);
   if(fires.length>12)fires.shift()
  }

  function damage(b,amount,fromX=x,fromZ=z,cause='impact',ai=false){
   if(b.hp<=0)return;
   b.hp-=amount;b.flash=.18;
   if(!ai&&!ult)rage=Math.min(100,rage+3);
   if(b.hp>0&&b.hp<=b.max*.5){b.weakened=true;ignite(b,fromX,fromZ)}
   const dx=b.x-fromX,dz=b.z-fromZ,d=hypot(dx,dz)||1;
   debris(b.x-dx/d*b.w*.5,2*scale,b.z-dz/d*b.w*.5,8);
   if(!b.scar&&b.hp>0){
    const side=Math.abs(dx)>Math.abs(dz),normal=-Math.sign((side?dx:dz)||1);
    const frame=b.scar=group(b.base),r=b.w/2,c=clamp(normal*(side?dz:-dx),-r*.42,r*.42);
    frame.rotation.y=side?normal*PI/2:normal<0?PI:0;
    const mid=Math.min(b.h*.46,2.35*scale),lo=mid-1.28,hi=mid+1.28;
    function panelPiece(l,h,bottom,top,depth=b.w){
     const geo=keep(cube.clone()),uv=geo.attributes.uv;
     for(let k=0;k<uv.count;k++)uv.setXY(k,(r+l+uv.getX(k)*(h-l))/b.w,(bottom+uv.getY(k)*(top-bottom))/b.h);
     shape(frame,geo,b.mat,(l+h)/2,(top+bottom)/2,(depth-b.w)/2,h-l,top-bottom,depth)
    }
    panelPiece(-r,r,0,lo);panelPiece(-r,r,hi,b.h);
    panelPiece(-r,c-1.6,lo,hi);panelPiece(c+1.6,r,lo,hi);
    panelPiece(c-1.6,c+1.6,lo,hi,b.w-2);
    box(frame,0x161822,c,mid,r-1.97,3.2,2.56,.1);
    box(frame,0x535367,c,lo,r-1,3.24,.16,2.25);
    for(let j=-1;j<=1;j++)box(frame,0x77828b,c+j,mid,r-.32,.13,2.86,.14).rotation.z=j*.39+.19;
   }
   if(b.hp>0)return;
   destroyed++;b.ai=ai;
   if(ai)theirs++;
   else{
    if(!ult)rage=Math.min(100,rage+7);combo=time-lastBreak<2.4?combo+1:1;lastBreak=time;best=Math.max(best,combo);score+=4;shake=Math.max(shake,.28);hitstop=Math.max(hitstop,.045);sound(112,.58,.24,'collapse');hub.buzz(25) }
   if(cause==="beam"||cause==="shock"||cause==="chain"&&b.h>20)ignite(b,fromX,fromZ);
   const lateral=Math.abs(dx*cos(facing)+dz*sin(facing))/b.w;
   const style=cause==='quake'?1:cause==='beam'?2:cause==='heavy'?3:cause==='shock'?4:
    cause==='chain'?(b.h>23?0:1):cause==='dash'?0:lateral>.45?0:b.h<14?4:3;
   fracture(b,style,y+3.9*scale);
   b.record=[];b.start=time;b.nx=dx/d;b.nz=dx||dz?dz/d:-1;b.omega=.32;b.fall=.01;
   if(b.crystal){
    for(const q of towers)if(q.hp>0&&hypot(q.x-b.x,q.z-b.z)<25)damage(q,3,b.x,b.z,'shock',ai)
   }
  }
  function spawn(kind){
   const obj=group(scene),air=kind===2,big=kind===3;
   const a=rand()*PI*2,px=clamp(x+sin(a)*22,-136,136),pz=clamp(z+cos(a)*22,-136,136);
   const hull=kind===0?0xecebe4:big?[0x433d5a,0x156b82,0xa55436,0x337868,0x87aec6,0x673da3][world%6]:0x455747;
   box(obj,hull,0,1,0,2,1.3,3);box(obj,0x11253a,0,1.91,0,1.8,.79,1.72);
   box(obj,red,0,2.42,0,1.35,.26,.35);
   if(kind===1)box(obj,hull,0,1.87,1.7,.37,.45,3);
   const rotor=air?box(obj,0x233552,0,2.74,0,7,.12,.33):null;
   if(big){
    const bs=Math.max(1,bossStage);
    obj.scale.setScalar(3+(bs-1)*.45);
    for(const side of [-1,1]){
     const wing=box(obj,hull,side*1.5,2.1,0,.4,1+world*.18,.8);
     wing.rotation.z=side*(world%3)*.38;
     box(obj,aqua,side*1.45,2.2,.5,.24,.28,.36);
     if(bs>=2)box(obj,0xff5288,side*1.1,2.65,.3,.42,.42,1.6);
    }
    box(obj,bs>=2?0xff5288:aqua,0,1.6,1.52,.78,.58,.24);
    for(const s of [-1,1])box(obj,hull,s*1.28,1,0,.65,2.2,1)
   }
   if(kind===4){
    for(const sign of [-1,1]){
     const wing=box(obj,0x798ab0,sign*1.6,1.34,-.32,4,.22,1.22);
     wing.rotation.y=sign*.43;
     box(obj,red,sign*.67,1,-1.75,.38,.4,.62)
    }
    box(obj,0x9aabbe,0,1.24,0,8,.22,1.32);box(obj,0xf25027,0,1.8,-1.5,.23,2,1)
   }
   if(!kind)box(obj,aqua,.55,2.45,0,.65,.26,.4);
   const max=[2,5,4,30+bossStage*22+kills*12,7][kind];
   guards.push({obj,kind,rotor,x:px,z:pz,hp:max,max,fire:time+2,phase:0,heading:a,mk:big?Math.max(1,bossStage):0})
   notice([ '경찰 출동','전차 진입','공격 헬기 접근',bossStage>=3?'기가 메카 Mk.III 출현!':bossStage===2?'강화 메카 Mk.II 출현!':'방어 로봇 출현','전투기 접근'][kind])
  }
  function strike(radius,power,line=false,all=false,cause="impact"){
   if(expiry[1]>time)power*=2;
   function reaches(px,pz,r){
    const dx=px-x,dz=pz-z,f=sin(facing)*dx-cos(facing)*dz;
    if(line)return f>=-r&&f<radius+r&&Math.abs(dx*cos(facing)+dz*sin(facing))<r+1.4*scale;
    return hypot(dx,dz)<=radius+r&&(all||f>=-.25*r)
   }
   for(const b of towers)if(reaches(b.x,b.z,b.w*.65))damage(b,power,x,z,cause);
   if(versus&&reaches(enemy.x,enemy.z,3))enemy.hp=Math.max(0,enemy.hp-power*1.8);
   for(const l of [...bridges,...landmarks])if(l.hp>0&&reaches(l.x,l.z,4)){
    l.hp-=power;if(l.hp<=0)ruin(l)
   }
   for(const b of towers)if(b.fall>=PI/2&&!b.cleared&&reaches(b.x,b.z,5)){
    b.cleared=true;debris(b.x,1,b.z,13);puff(b.x,.2,b.z)
   }
   for(const g of guards)if(reaches(g.x,g.z,2))g.hp-=power;
   for(const v of vehicles)if(!v.dead&&!v.flying&&v!==heldCar&&reaches(v.x,v.z,1.5))smashCar(v);
   for(const p of props)if(p.obj.visible&&reaches(p.x,p.z,1)){
    p.broken=true;p.obj.visible=false;score+=.4;debris(p.x,1,p.z,4)
   }
   shake=Math.max(shake,.14);sound(line?450:130,.3);hub.buzz(9)
  }
  function smashCar(v){if(!v.dead&&fires.length<9)ignite({x:v.x,z:v.z,car:true});v.dead=true;v.obj.visible=false;score+=1;debris(v.x,1,v.z,7)}
  function wave(r){blast=.48;blastSize=r;ring.position.set(x,.35,z)}
  function attack(n,power=0){
   if(winner||time<cd[n]||paused)return;
   if(n===7){unleash();return}
   if(prefs.aim&&(n===3||n===4)){
    const list=[...(versus?[enemy]:[]),...guards,...towers].filter(a=>a.hp>0);
    let best=.68,targetAim=facing;
    for(const a of list){
     const dx=a.x-x,dz=a.z-z,d=hypot(dx,dz);
     if(d>(n===4?15:42)*scale)continue;
     const off=Math.abs(Math.atan2(sin(Math.atan2(dx,-dz)-facing),cos(Math.atan2(dx,-dz)-facing)));
     const rank=off+d*.004;
     if(rank<best){best=rank;targetAim=Math.atan2(dx,-dz)}
    }
    if(best<.68)facing=targetAim
   }
   const strength=1+level*.56;
   if(n===0){
    if(heldCar){
     const v=heldCar;heldCar=null;v.flying=true;v.vx=sin(facing)*38;v.vz=-cos(facing)*38;v.vy=7;
     setBtnLabel(buttons[0],'잡기');sound(280,.2)
    }else{
     heldCar=vehicles.filter(v=>!v.dead&&!v.flying&&hypot(v.x-x,v.z-z)<7*scale).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0];
     if(!heldCar)return notice('차량 가까이에서 잡아 보세요');
     setBtnLabel(buttons[0],'던지기')
    }
   }
   if(n===1){if(y>0)return;vy=14*Math.sqrt(scale);sound(155,.2)}
   if(n===2){spin=.52;wave(9*scale);strike(9*scale,strength*1.4,false,true)}
   if(n===3)cast();
   if(n===4){
    if(y>.4){slam=true;vy=-32;return}
    streak=time-lastPunch<.8?streak%3+1:1;lastPunch=time;
    if(streak===3){power=Math.max(.85,power);notice('3연타 · 강타',.65)}
    punch=.38;strike((6.2+power*4)*scale,strength*(1+power*2),false,false,power>.6?"heavy":"impact");
    if(power>.7){wave(7*scale);hitstop=Math.max(hitstop,.04)}
   }
   if(n===5){dash=.4;sound(190,.42)}
   if(n===6){
    wave(14*scale);strike(14*scale,1.1*level,false,true,"shock");sound(240,.8,.25);
    for(const g of guards){g.fire=time+3;g.x+=(g.x-x)*.22;g.z+=(g.z-z)*.22}
   }
   const dur=(expiry[3]>time?.5:1)*[.3,1.25,2.1,3.6,.24,2.5,4.5][n];
   cdDur[n]=dur;cd[n]=time+dur
  }
  let dash=0,replaying=null,replayTime=0,latest=null,overview=0,inspectTime=0;
  let pinch=null,lastTap=-1,panStart=null,moveID=null,lookID=null,mx=0,mz=0,lx=0,ly=0;
  function reset(){
   pinch=panStart=moveID=lookID=charging=null;mx=mz=0;knob.style.transform='';
   for(const b of buttons)b.classList.remove('held')
  }
  function move(e){
   if(pinch&&(e.pointerId===pinch.id||e.pointerId===lookID)){
    if(e.pointerId===pinch.id){pinch.x=e.clientX;pinch.y=e.clientY}else{lx=e.clientX;ly=e.clientY}
    zoom=clamp(pinch.base/Math.max(8,hypot(lx-pinch.x,ly-pinch.y)),.78,1.85);return
   }
   if(e.pointerId===moveID){
    const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dz=e.clientY-r.top-r.height/2;
    const bound=(stick.offsetWidth||r.width)*.33,scaleFactor=(r.width||1)/(stick.offsetWidth||r.width||1);
    const localX=dx/scaleFactor,localZ=dz/scaleFactor,d=Math.max(bound,hypot(localX,localZ));
    mx=localX/d;mz=localZ/d;knob.style.transform='translate('+mx*bound+'px,'+mz*bound+'px)'
   }else if(e.pointerId===lookID){
    const change=(e.clientX-lx)*.008;
    yaw+=change;facing+=change;followAt=time+1.4;pitch=clamp(pitch+(e.clientY-ly)*.004,.12,1.08);lx=e.clientX;ly=e.clientY
   }
  }
  root.onpointerdown=e=>{
   if(paused||replaying||overview||inspectTime||e.target.closest('.kh'))return;
   const button=e.target.closest('[data-k]');
   if(button){
    const n=+button.dataset.k;
    if(n===4){
     if(charging||cd[n]>time)return;
     charging={start:time,id:e.pointerId};button.classList.add('held')
    }else attack(n)
   }else if(stick.contains(e.target)&&moveID===null)moveID=e.pointerId;
   else if(e.target===cv&&lookID===null){lookID=e.pointerId;lx=e.clientX;ly=e.clientY;panStart={x:lx,y:ly,t:time}}
   else if(e.target===cv&&!pinch){panStart=null;pinch={id:e.pointerId,x:e.clientX,y:e.clientY,base:zoom*hypot(lx-e.clientX,ly-e.clientY)}}
   else return;
   root.setPointerCapture(e.pointerId);move(e)
  };
  root.onpointermove=move;
  root.onpointerup=root.onpointercancel=root.onlostpointercapture=e=>{
   if(e.pointerId===moveID){if(mz<-.22&&time>followAt)alignUntil=time+.52;mx=mz=0;moveID=null;knob.style.transform=''}
   if(e.pointerId===pinch?.id)pinch=null;
   if(e.pointerId===lookID){
    if(e.type==='pointerup'&&panStart&&time-panStart.t<.3&&hypot(e.clientX-panStart.x,e.clientY-panStart.y)<14){
     if(time-lastTap<.32){attack(5);lastTap=-1}else lastTap=time
    }
    lookID=null;pinch=null;panStart=null
   }
   if(charging?.id===e.pointerId){
    if(e.type==='pointerup')attack(4,clamp((time-charging.start)/.88,0,1));
    charging=null;buttons[4].classList.remove('held')
   }
  };
  const loot=[],perks=['질주','괴력','분노','충전','보호막'],expiry=[0,0,0,0,0];
  const colors84=[0x39ffcd,0xff675c,0xffbd32,0x5acaff,0xc796ff];
  const key84='kaiju.city.'+world;
  let collected=0,nextLoot=5,lootNote=0,record=0,previousRecord=0;
  try{record=previousRecord=Number(localStorage.getItem(key84))||0}catch{}
  const gemGeo=keep(new T.OctahedronGeometry(1)),orbitGeo=keep(new T.TorusGeometry(1.36,.075,5,28));
  const gems=colors84.map(c=>glow(c));
  function drop(px,pz,type){
   const node=group(scene,px,0,pz),mat=gems[type];
   const gem=shape(node,gemGeo,mat,0,0,0,.94,1.4,.94);
   shape(node,orbitGeo,mat,0,0,0,1,1,1).rotation.x=1.17;
   shape(node,orbitGeo,lamp,0,0,0,.94,.94,.94).rotation.x=-1.17;
   const item={px,pz,node,gem,type};loot.push(item);
   if(loot.length>24)scene.remove(loot.shift().node)
  }
  for(let i=0;i<15;i++)drop(i?((i*5)%11-5)*22:0,i?((i*3)%13-6)*22:z-15,i%5);
  function pickupStep(dt){
   while(destroyed>=nextLoot){
    nextLoot+=5;
    const px=clamp(Math.round((x+sin(facing)*14+(rand()-.5)*40)/22)*22,-132,132);
    drop(px,clamp(z-cos(facing)*14+(rand()-.5)*18,-130,130),Math.floor(rand()*5))
   }
   if(world===6&&Math.abs(z-riverZ)<8&&y<.6&&Math.abs(x-Math.round(x/44)*44)>4)rage=Math.min(100,rage+dt*12);
   if(world===7&&Math.abs(x-Math.round(x/44)*44)<3.4)expiry[0]=Math.max(expiry[0],time+.8);
   for(let j=loot.length-1;j>=0;j--){
    const q=loot[j],d=hypot(x-q.px,z-q.pz);
    q.node.visible=d<78;
    if(q.node.visible){q.node.position.y=2.25+.5*sin(time*3+j);q.node.rotation.y=time*2+j;q.gem.rotation.z=.28*sin(time*4)}
    if(d>2.9+scale||y>5)continue;
    scene.remove(q.node);loot.splice(j,1);collected++;
    let k=q.type;
    if(k===2&&rage>=100)k=1;
    if(k===4&&!hard)k=3;
    if(k===2)rage=100;
    else expiry[k]=Math.max(expiry[k],time)+[9,10,0,12,9][k];
    if(k===3)cd.fill(0);
    if(k===4)hp=Math.min(100,hp+25);
    lootNote=time+1.45;
    notice(['질주 · 이동 속도 +50%','괴력 · 공격력 2배','분노 충전 · 궁극기 준비','급속 충전 · 대기 시간 절반','보호막 · 체력 +25'][k],1.45);
    sound(1080,.32,.09);hub.buzz(15)
   }
  }
  function saveProgress(){
   const n=destroyed-theirs;
   if(n>record){record=n;try{localStorage.setItem(key84,String(n))}catch{}}
  }
  function physics(dt){
   if(winner)return;
   if(hitstop>0){hitstop=Math.max(0,hitstop-dt);shake*=Math.exp(-3*dt);return}
   if(hp<prevHp)hitFlash=.28;
   prevHp=hp;hitFlash=Math.max(0,hitFlash-dt);
   time+=dt;ult=Math.max(0,ult-dt);evolve=Math.max(0,evolve-dt);
   pickupStep(dt);ambient(dt);enemyStep(dt);bossStep(dt);
   const dx=cos(yaw)*mx-sin(yaw)*mz,dz=sin(yaw)*mx+cos(yaw)*mz,speed=hypot(dx,dz);
   if(dash>0){
    dash-=dt;x+=sin(facing)*dt*36;z-=cos(facing)*dt*36;
    if(clouds.length<84&&Math.random()<.45)puff(x-sin(facing)*scale,.4,z+cos(facing)*scale);
    for(const b of towers)if(b.hp>0&&hypot(b.x-x,b.z-z)<b.w*.6+2*scale)damage(b,10,x,z,"dash")
   }else if(speed>.08){
    facing=Math.atan2(dx,-dz);walk+=dt*speed*(speed>.9?10:6);
    alignUntil=0;
    const travel=(speed>.9?15:9)*(expiry[0]>time?1.5:1)*dt*Math.sqrt(scale);
    x+=dx*travel;z+=dz*travel;
    if(walk>step&&y===0){foot();step=walk+PI}
   }
   if(charging&&Math.random()<.35&&clouds.length<86)puff(x+(rand()-.5)*1.5*scale,y+1.6*scale,z+(rand()-.5)*1.5*scale);
   if(prefs.follow&&time<alignUntil&&time>followAt&&lookID===null)yaw+=Math.atan2(sin(facing-yaw),cos(facing-yaw))*dt*5;
   const turn=Math.atan2(sin(facing-previousFacing),cos(facing-previousFacing));
   tailLag=clamp(tailLag+turn,-1,1)*Math.exp(-dt*4);previousFacing=facing;
   if(y>0||vy>0){
    y+=vy*dt;vy-=32*dt;
    if(y<=0){y=vy=0;wave(scale*(slam?15:10));strike(scale*(slam?15:10),(slam?6:2)+level,false,true,"quake");if(slam)hitstop=Math.max(hitstop,.045);slam=false;shake=Math.max(shake,.32)}
   }
   for(const b of towers){
    b.flash=Math.max(0,(b.flash||0)-dt);
    if(b.hp>0){
     const limit=b.w/2+1.35*scale,ox=x-b.x,oz=z-b.z;
     if(Math.abs(ox)<limit&&Math.abs(oz)<limit&&y<b.h){
      if(scale*4>b.h)damage(b,100);
      else if(Math.abs(ox)>Math.abs(oz))x=b.x+Math.sign(ox||1)*limit;
      else z=b.z+Math.sign(oz||1)*limit
     }
    }else if(b.fall<PI/2){
     b.omega+=dt*(1.4+4*sin(b.fall));b.fall=Math.min(PI/2,b.fall+b.omega*dt);
     const reach=sin(b.fall)*b.h*(b.kind===2?.65:1);
     if(!b.kind||b.kind===2)
     for(const q of towers)if(q.hp>0&&hypot(q.x-b.x-b.nx*reach,q.z-b.z-b.nz*reach)<q.w*.75&&q.h>b.h*cos(b.fall))damage(q,100,b.x,b.z,"chain",b.ai);
     const stage=Math.floor(b.fall*6/PI);
     if(stage&&stage!==b.phase){
      b.phase=stage;const offset=b.kind===0||b.kind===2?reach*.62:0;
      puff(b.x+b.nx*offset,stage===1&&b.kind===4?b.h*.65:1,b.z+b.nz*offset)
     }
     b.record.push([time-b.start,b.fall]);
     if(b.fall===PI/2){
      for(const g of guards)if(g.kind!==2&&g.kind!==4&&hypot(g.x-b.x-b.nx*reach*.5,g.z-b.z-b.nz*reach*.5)<b.w)g.hp-=9;
      latest=b;debris(b.x,b.h*.15,b.z,30);ring.position.set(b.x,.35,b.z);blast=Math.max(blast,.42);blastSize=Math.max(blastSize,b.w*1.6);sound(93,.47);shake=Math.max(shake,.24)}
    }
   }
   x=clamp(x,-136,136);z=clamp(z,-136,136);
   for(const v of vehicles)if(!v.dead){
    if(v===heldCar){v.x=x+sin(facing)*scale;v.z=z-cos(facing)*scale;v.obj.position.y=y+5.7*scale}
    else if(v.flying){
     v.x+=v.vx*dt;v.z+=v.vz*dt;v.vy-=25*dt;v.obj.position.y+=v.vy*dt;v.obj.rotation.x+=dt*7;
     const b=towers.find(q=>q.hp>0&&Math.abs(q.x-v.x)<q.w/2+1&&Math.abs(q.z-v.z)<q.w/2+1&&q.h>=v.obj.position.y);
     if(b)damage(b,9);
     if(b||v.obj.position.y<=0)smashCar(v)
    }else{
     const k=v.vertical?'z':'x',d=hypot(v.x-x,v.z-z);
     v[k]+=v.v*dt*(d<10?1.45:1);
     if(Math.abs(v[k])>137)v[k]=-Math.sign(v[k])*136;
     if(d<1.55*scale&&y<1)smashCar(v)
    }
    if(!v.flying&&v!==heldCar){
     if(v.vertical&&Math.abs(v.z-riverZ)<8&&!bridges.some(b=>!b.high&&b.hp>0&&Math.abs(b.x-v.x)<5)){v.v*=-1;v.z=riverZ+Math.sign(v.z-riverZ||1)*9}
     if(hypot(v.x-x,v.z-z)<12)for(const u of vehicles)if(u!==v&&!u.dead&&u!==heldCar&&hypot(u.x-v.x,u.z-v.z)<1.8){smashCar(v);smashCar(u);break}
    }
    v.obj.visible=!v.dead&&(overview>0||hypot(v.x-x,v.z-z)<76);
    v.obj.position.x=v.x;v.obj.position.z=v.z
   }
   const threatLv=1+[10,22,38,55].filter(n=>destroyed>=n).length;
   if(!cleanup&&!versus&&!race&&!rush&&score>=nextGuard&&guards.length<5+threatLv){
    spawn(destroyed<4?0:destroyed<12?1:destroyed<22?2:4);
    if(threatLv>=4&&guards.length<5+threatLv)spawn(threatLv>=5?2:1);
    nextGuard=score+Math.max(5,10-threatLv);
   }
   if(!cleanup&&!rush&&!versus&&!race){
    const nextBossAt=[25,55,85][bossStage];
    if(nextBossAt&&destroyed>=nextBossAt&&!guards.some(g=>g.kind===3)){bossStage++;boss=true;spawn(3)}
   }
   for(let j=guards.length-1;j>=0;j--){
    const g=guards[j],air=g.kind===2||g.kind===4;
    if(g.hp<=0){
     if(g.kind===3){
      kills++;hp=Math.min(100,hp+25);rage=Math.min(100,rage+35);hitstop=Math.max(hitstop,.08);
      wave(18);debris(g.x,3,g.z,24);sound(85,.7,.28,'collapse');shake=Math.max(shake,.45);
      notice('거대 메카 격파! +25 HP · 분노 충전',2.2);
     }
     score+=2;debris(g.x,2,g.z,11);scene.remove(g.obj);guards.splice(j,1);continue
    }
    const d=hypot(x-g.x,z-g.z)||1;
    if(air){
     g.heading+=dt*(g.kind===4?1.28+.35*sin(time*1.7):.58);
     const radius=g.kind===4?24:16;
     g.x+=(x+sin(g.heading)*radius-g.x)*dt*2;g.z+=(z+cos(g.heading)*radius-g.z)*dt*2
    }else if(d>(g.kind===3?6:8)*scale){
     const amount=dt*5/d;g.x+=(x-g.x)*amount;g.z+=(z-g.z)*amount
    }
    if(!air)for(const b of towers)if(b.hp>0){
     const a=g.x-b.x,c=g.z-b.z,r=b.w*.5+1.3;
     if(Math.abs(a)<r&&Math.abs(c)<r){
      if(Math.abs(a)>Math.abs(c))g.x=b.x+Math.sign(a||1)*r;
      else g.z=b.z+Math.sign(c||1)*r
     }
    }
    g.obj.position.set(g.x,air?(g.kind===4?13+3*cos(g.heading*2):8)+sin(time*2):0,g.z);g.obj.lookAt(x,g.obj.position.y,z);
    if(g.rotor)g.rotor.rotation.y=time*24;
    if(time>=g.fire&&d<30*scale){
     g.fire=time+(g.kind===3?Math.max(1.65,2.45-kills*.19):4);
     if(g.kind===3||g.kind===4){
      const pattern=(g.phase++ + world)%(g.kind===3&&g.mk>=2?4:3);
      if(g.kind===3&&pattern===3){
       for(const ang of [0,PI/2])for(let k=-2;k<=2;k++)telegraph(x+cos(ang)*k*6,z+sin(ang)*k*6,3.4,11,1.08+.08*Math.abs(k),g);
       continue
      }
      if(g.kind===3&&world>0&&pattern===2){
       const angle=world*Math.PI/5+time*.3;
       for(let j=-2;j<=2;j++)telegraph(x+j*6*cos(angle),z+j*6*sin(angle),3.4,9,1.15+.16*Math.abs(j),g);
       continue
      }
      if(g.kind===4||pattern===0)telegraph(x,z,5,10,.98,g);
      else if(pattern===1)for(let k=-1;k<=1;k++)telegraph(x+k*7,z,3.8,9,1+k*.18,g);
      else for(let k=0;k<6;k++)telegraph(g.x+sin(k*PI/3)*7,g.z+cos(k*PI/3)*7,4.1,12,1.15,g);
      continue
     }
     const obj=oval(scene,red,g.x,g.obj.position.y+1.8,g.z,.65,.65,.65);
     shots.push({obj,vx:(x-g.x)/d*15,vz:(z-g.z)/d*15,vy:(2-obj.position.y)/d*15,life:3,power:[2,5,4,10][g.kind]})
    }
   }
   for(let j=shots.length-1;j>=0;j--){
    const q=shots[j],p=q.obj.position;p.x+=q.vx*dt;p.z+=q.vz*dt;p.y+=q.vy*dt;q.life-=dt;
    if(hypot(x-p.x,z-p.z)<scale*1.6&&p.y>y&&p.y<y+scale*6){
     hurt(q.power);q.life=0;shake=.08
    }
    if(q.life<=0){scene.remove(q.obj);shots.splice(j,1)}
   }
   const target=1+[6,29,76,148,245].filter(n=>score>=n).length;
   if(target>level){level=target;evolve=1;wave(scale*7);sound(160,.85);notice('성장  ·  단계 '+level);sound(680,.48);if(hard)hp=Math.min(100,hp+12)}
   scale+=([1,1.22,1.54,1.94,2.53,3.3][level-1]-scale)*dt*3;
   for(let j=fragments.length-1;j>=0;j--){
    const p=fragments[j];p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=26*dt;
    if(p.y<.38){p.y=.38;p.vy*=-.28;p.vx*=.76;p.vz*=.76}
    if((p.life-=dt)<0)fragments.splice(j,1)
   }
   punch=Math.max(0,punch-dt);spin=Math.max(0,spin-dt);special=Math.max(0,special-dt);blast=Math.max(0,blast-dt);shake*=Math.exp(-7*dt);
   if(!winner){
    if(hp<=0)winner='도전 종료';
    else if(versus&&enemy.hp<=0)winner='괴수 대전 승리';
    else if(rush&&kills>=3)winner='보스 3대 격파';
    else if(!versus&&!rush&&(destroyed===towers.length||timed&&time>=180))
     winner=race?(destroyed===theirs*2?'무승부':destroyed>theirs*2?'파괴 경쟁 승리':'AI 승리'):timed?'시간 공격 완료':'도시 파괴 완료'
   }
   if(winner){panel(winner,true);hub.buzz(38)}
  }
  let lastHudHtml='';
  function render(){
   if(isPreview){
    const ang=PI+sin(time*.55)*.65;
    const pz=world===6?-28:28;
    hero.position.set(0,.15,pz);hero.scale.setScalar(1.18);hero.rotation.y=ang;
    torso.position.y=.12*sin(time*2.6);
    torso.rotation.set((skin===3?-.32:0)+sin(time*1.8)*.04,sin(time*1.1)*.18,0);
    wings.forEach((m,j)=>{m.rotation.y=(j?1:-1)*(.32*sin(time*3));m.rotation.z=(j?1:-1)*(.13*sin(time*4))});
    tendrils.forEach((m,j)=>{m.rotation.x=-.16+.15*sin(3*time+j*.8);m.rotation.y=j*PI/4+.16*sin(time*4+j)});
    tail.forEach((s,j)=>s.position.x=sin(time*2.5-j*.38)*j*.09);
    magic.visible=false;ring.visible=false;
    camera.position.set(sin(time*.2)*3.5,6.8,pz+22);
    camera.lookAt(0,0.4,pz);
    skyDome.position.copy(camera.position);
    sun.position.set(-38,62,pz-44);sun.target.position.set(0,0,pz);sun.target.updateMatrixWorld();
    for(const b of towers)b.wall.castShadow=hypot(b.x,b.z-pz)<35;
    skyUniforms.uTime.value=time;riverUniforms.uTime.value=time;
    renderer.render(scene,camera);return;
   }
   const camD=(inspectTime?Math.max(13,6.5/camera.aspect):15*zoom*(1+(ult>0&&!replaying&&!overview?.32*sin(PI*ult*.5):0)))*scale,back=camD*cos(pitch);
   const targetFov=dash>0||ult>0?71:66;
   if(Math.abs(camera.fov-targetFov)>.1){camera.fov+=(targetFov-camera.fov)*.16;camera.updateProjectionMatrix()}
   camera.position.set(x-sin(yaw)*back+shake*sin(time*97)*.65,scale*3.1+camD*sin(pitch)+y*.52+shake*sin(time*79),z+cos(yaw)*back+shake*cos(time*83)*.65);
   camera.lookAt(x+sin(yaw)*4*scale,scale*2.65+y*.56,z-cos(yaw)*4*scale);
   if(replaying){
    const b=replaying,r=16+b.h*1.12,a=Math.atan2(b.nz,-b.nx)+replayTime*.5;
    camera.position.set(b.x+r*sin(a),b.h*.7+8,b.z+r*cos(a));
    camera.lookAt(b.x+b.nx*4,b.h*.4,b.z+b.nz*4)
   }
   skyDome.position.copy(camera.position);
   sun.position.set(x-38,62,z-44);sun.target.position.set(x,0,z);sun.target.updateMatrixWorld();
   for(let i=0;i<shards9.length;i++){
    const m=shards9[i],pulse=ult>0?Math.sin(PI*ult/2):special>0 ? .5:0;
    const a=time*(1+pulse)+i*PI/6,r=2.65+pulse*4;
    m.position.set(r*sin(a),2+sin(2*a+time)+pulse*2,r*cos(a));
    m.rotation.z=time+i;m.scale.set(.17+pulse*.5,.46+pulse*1.3,.17+pulse*.5)
   }
   hero.position.set(x,y+.1,z);hero.scale.setScalar(scale);hero.rotation.y=-facing+spin/.52*PI*2;
   const stride=Math.min(1,hypot(mx,mz)),beat=sin(walk);
   torso.position.y=.07*sin(time*3)+[.09,.05,.16,.08,.28,.22][skin]*Math.abs(beat)*stride;
   if(inspectTime>0){
    hero.rotation.y=-yaw+PI+(4.5-inspectTime)*PI*2/4.5;
    msgEl.textContent=beasts[skin]+' · '+skills[skin]
   }
   torso.rotation.x=(skin===3?-.32:0)+sin(time*2)*.035+evolve*.32-(dash>0?.31:0);
   torso.rotation.z=beat*stride*[.06,.03,.13,.09,.14,.15][skin];
   torso.rotation.y=beat*stride*(skin===5?.22:.07)+(charging?.id!=null?.38:0)-punch*.9+(!stride?.16*sin(time*.82):0);
   wings.forEach((m,j)=>{m.rotation.y=(j?1:-1)*(.32*sin(time*3)+.47*(y>0));m.rotation.z=(j?1:-1)*(.13*sin(time*4)+.42*(special>0))});
   tendrils.forEach((m,j)=>{m.rotation.x=-.16+.15*sin(3*time+j*.8);m.rotation.y=j*PI/4+.16*sin(time*4+j)});

   legs.forEach((l,j)=>{
    l.rotation.x=sin(walk+j*PI)*.5*stride;
    arms[j].rotation.x=heldCar?2.68:charging?-.9:j===streak%2&&punch?sin(punch/.38*PI)*1.9:-l.rotation.x*(skin===5?1.6:1)
   });
   tail.forEach((s,j)=>s.position.x=sin(time*3-j*.38)*j*.093+tailLag*j*.23);
   ring.visible=blast>0;ring.scale.setScalar(Math.max(.1,blastSize*(1-blast/.48)));
   drawCast();evolveHero();
   for(const b of towers){
    const dx=b.x-x,dz=b.z-z,behind=dz*cos(yaw)-dx*sin(yaw);
    const blocks=replaying?b!==replaying:behind>0&&behind<back+b.w*.7&&Math.abs(dx*cos(yaw)+dz*sin(yaw))<b.w*.73+scale+(b.fall?b.h*.48:0);
    if(b.scar){b.scar.visible=!blocks&&!b.fall;b.wall.visible=!b.scar.visible}
    b.obscures=blocks;
    b.mat.emissiveIntensity=b.hp>0&&!b.weakened?clamp(1.38-hemi.intensity,0,.95):0;
    // Only engage transparent render queue while actively fading camera-occluding towers
    if(b.mat.transparent!==blocks){
     b.mat.transparent=b.roof.transparent=blocks;
     b.mat.needsUpdate=b.roof.needsUpdate=true;
    }
    b.mat.opacity=b.roof.opacity=blocks?.12:1;
    b.mat.depthWrite=b.roof.depthWrite=!blocks;
    b.mat.color.setHex(b.flash?0xff844e:b.hp<b.max?0x9e8880:0xffffff);
    if(b.burn!=null&&!b.flash)b.mat.color.multiplyScalar(1-.54*clamp((time-b.burn)/7,0,1));
    if(b.hp<b.max&&!b.fall)b.wall.scale.x=b.w*(.96+.04*b.hp/b.max);
    if(b.cleared&&!overview&&!replaying){b.base.visible=false;if(b.slices)b.slices.visible=false;continue}
    const dist=hypot(dx,dz),far=!overview&&!replaying&&dist>75;
    b.wall.castShadow=!b.fall&&!blocks&&dist<42;
    if(!b.fall){
     b.base.visible=!far||hypot(dx,dz)<148;
     for(const child of b.base.children)if(child!==b.wall&&child!==b.scar)child.visible=!far;
     if(b.weakened)b.base.rotation.z=sin(time*3+b.x)*.035
    }
    if(b.fall){
     if(far){b.base.visible=false;if(b.slices)b.slices.visible=false;continue}
     b.base.visible=true;
     const angle=replaying===b?(b.record.find(f=>f[0]>=replayTime)?.[1]??PI/2):b.fall;
     pose(b,angle)
    }
   }
   drawFires();
   while(clouds.length&&time-clouds[0].at>1.15)clouds.shift();
   dust.count=replaying?0:clouds.length;
   clouds.forEach((q,j)=>{
    const age=time-q.at,r=q.r*Math.sin(age*PI/1.16);
    dummy.position.set(q.x+age*q.dx,q.y+age*2.8,q.z+age*q.dz);
    dummy.quaternion.copy(camera.quaternion);dummy.rotateZ(j);dummy.scale.set(r*1.6,r*1.4,1);dummy.updateMatrix();dust.setMatrixAt(j,dummy.matrix)
   });
   dust.instanceMatrix.needsUpdate=true;
   rubble.count=fragments.length;
   fragments.forEach((p,j)=>{
    dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.size,p.glass?p.size*.12:p.size,p.glass?p.size*.49:p.size);dummy.rotation.set(p.life*2,j,p.life);
    dummy.updateMatrix();rubble.setMatrixAt(j,dummy.matrix);rubble.setColorAt(j,tint.setHex(p.glass?0x9aeaff:j%2?0xd2c7b8:0x817775))
   });
   rubble.instanceMatrix.needsUpdate=true;if(rubble.instanceColor)rubble.instanceColor.needsUpdate=true;
   if(!overview)renderer.render(scene,camera);
   map.clearRect(0,0,164,164);
   map.save();
   // Reserve 16 px for the rotating marker at both limits of each world axis.
   const mapScale=(82-16)/136;
   map.beginPath();map.rect(2,2,160,160);map.clip();
   map.strokeStyle='#7ef3ff28';map.lineWidth=1.5;
   map.beginPath();map.arc(82,82,30,0,PI*2);map.stroke();
   map.beginPath();map.arc(82,82,58,0,PI*2);map.stroke();
   map.beginPath();map.moveTo(82,4);map.lineTo(82,160);map.moveTo(4,82);map.lineTo(160,82);map.stroke();
   map.fillStyle=world===6?'#ff7835aa':world===8?'#d46eff99':'#35a5ccaa';map.fillRect(0,82-60*mapScale,164,16*mapScale);
   for(const b of towers){map.fillStyle=b.hp>0?'#ffdd8f':'#47526688';map.fillRect(79+b.x*mapScale,79+b.z*mapScale,5.5,5.5)}
   for(const q of loot){map.fillStyle='#'+colors84[q.type].toString(16).padStart(6,'0');map.beginPath();map.arc(82+q.px*mapScale,82+q.pz*mapScale,4,0,PI*2);map.fill()}
   if(rival.visible){map.fillStyle='#ff58c2';map.beginPath();map.arc(82+enemy.x*mapScale,82+enemy.z*mapScale,5.5,0,PI*2);map.fill()}
   for(const g of guards){map.fillStyle=g.kind===3?'#ffca42':'#ff5264';map.beginPath();map.arc(82+g.x*mapScale,82+g.z*mapScale,g.kind===3?5.5:3.2,0,PI*2);map.fill()}
   const px=82+x*mapScale,pz=82+z*mapScale;
   map.save();map.translate(px,pz);map.rotate(facing);
   const fov=map.createRadialGradient(0,0,0,0,0,58);
   fov.addColorStop(0,'#78ffdf55');fov.addColorStop(1,'#78ffdf00');
   map.fillStyle=fov;map.beginPath();map.moveTo(0,0);map.arc(0,0,58,-PI/2-.58,-PI/2+.58);map.closePath();map.fill();
   map.fillStyle='#90ffe6';map.beginPath();map.moveTo(0,-10);map.lineTo(-6.5,6.5);map.lineTo(0,3);map.lineTo(6.5,6.5);map.closePath();map.strokeStyle='#062139';map.lineWidth=2;map.stroke();map.fill();
   map.restore();map.restore();
   const left=Math.max(0,Math.ceil(180-time));
   const clock=timed?' · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'';
   const pct=Math.min(100,Math.floor(destroyed*100/Math.max(1,towers.length)));
   const progress=cleanup?'남은 '+ (towers.length-destroyed)+'동':race?'나 '+(destroyed-theirs)+' : '+theirs+' AI':rush?'보스 '+kills+'/3':timed?destroyed+'동':pct+'% · '+destroyed+'/'+towers.length;
   const buffs=expiry.map((end,i)=>end>time?`<span class="kbuff">${perks[i]} ${Math.ceil(end-time)}s</span>`:'').filter(Boolean).join('');
   const threatLv=1+[10,22,38,55].filter(n=>destroyed>=n).length;
   const threatTag=(!cleanup&&!versus&&!race&&!rush)?` · 경계${threatLv}`:'';
   const hudHtml=`<div class="khRow"><b>${progress}${clock}</b><span class="kLv">Lv.${level}${threatTag}</span></div>`+
    `<div class="kBar hp"><i style="width:${hard?Math.ceil(hp):100}%"></i><span>${hard?'HP '+Math.ceil(hp):'무적'}</span></div>`+
    `<div class="kBar pct"><i style="width:${pct}%"></i></div>`+
    (buffs?`<div class="kBuffs">${buffs}</div>`:'');
   if(hudHtml!==lastHudHtml){lastHudHtml=hudHtml;statsEl.innerHTML=hudHtml}
   const bossUnit=guards.find(g=>g.kind===3);
   const target=versus?enemy:bossUnit;
   enemyEl.hidden=!target;
   if(target){
    const bName=versus?'붉은 괴수':(target.mk>=3?'기가 메카 Mk.III':target.mk===2?'강화 메카 Mk.II':'방어 로봇');
    enemyEl.textContent=bName+'　'+Math.ceil(target.hp);
    enemyEl.style.setProperty('--life',clamp(target.hp/(target.max||130)*100,0,100)+'%')
   }
   const ultimateButton=buttons[7];
   const burning=ult>0;
   setBtnLabel(ultimateButton,burning?'폭발 중!':rage>=100?powers[skin]:'분노 '+Math.floor(rage)+'%');
   ultimateButton.classList.toggle('ready',!burning&&rage>=100);
   ultimateButton.classList.toggle('burning',burning);
   ultimateButton.style.setProperty('--rage',(burning?clamp(ult/2*100,0,100):rage)+'%');
   const vigAmt=Math.max(hitFlash*3.2,burning?.55+.2*sin(time*12):rage>=80?.16+.12*sin(time*5):0);
   vigEl.style.opacity=clamp(vigAmt,0,.9).toFixed(2);
   const showcase=ult>0&&!overview&&!replaying&&!inspectTime;
   msgEl.classList.toggle('showcase',showcase);
   if(showcase)msgEl.textContent=powers[skin]+(combo>1?'  × '+combo:'');
   else if(replaying)msgEl.textContent=collapseNames[replaying.kind]+' · 0.4배속';else if(!overview&&!inspectTime&&time>lootNote&&time-lastBreak<1.6&&combo>1) msgEl.textContent='연속 파괴 × '+combo;else if(!inspectTime&&time>noticeUntil)msgEl.textContent='';
   buttons.forEach((b,j)=>{
    const rem=cd[j]-time,cooling=j!==7&&rem>0;
    b.classList.toggle('cooling',cooling);
    if(cooling)b.style.setProperty('--cd',clamp(rem/(cdDur[j]||1)*100,0,100)+'%');
    else b.style.setProperty('--cd','0%');
    b.style.opacity=cooling?.86:1;
   });
   setBtnLabel(buttons[4],charging?Math.min(100,Math.floor((time-charging.start)*114))+'%':'주먹')
  }
  function resize(){
   const w=root.clientWidth,h=root.clientHeight;
   if(!w||!h)return;
   renderer.setPixelRatio(Math.min(1.75,devicePixelRatio));renderer.setSize(w,h,false);
   camera.aspect=w/h;camera.updateProjectionMatrix();
   if(paused||isPreview)render();
  }
  // Render both views from the same camera without mutating the simulation.
  function aerial(){
   const before=overview>2.2;
   $('.msg').textContent=before?'파괴 전 · 도시 전경':'파괴 후 · '+destroyed+'동 파괴';
   camera.position.set(0,Math.max(262,244/camera.aspect),55);camera.lookAt(0,0,0);
   const fog=scene.fog;scene.fog=null;
   const hidden=[...loot.map(q=>q.node),hero,shade,ring,magic,rubble,dust,flames,smokePuffs,sparks,fireLight,rival,precip,...guards.map(g=>g.obj),...shots.map(s=>s.obj)];
   const visible=hidden.map(m=>m.visible);hidden.forEach(m=>m.visible=false);
   for(const b of towers){
    if(!before&&b.cleared){b.base.visible=false;if(b.slices)b.slices.visible=false;continue}
    b.base.visible=before||!b.kind;
    for(const child of b.base.children)if(child!==b.scar&&(before||child!==b.wall||!b.scar))child.visible=true;
    if(b.slices)b.slices.visible=!before;
    b.mat.transparent=b.roof.transparent=false;
    b.mat.opacity=b.roof.opacity=1;b.mat.depthWrite=b.roof.depthWrite=true;
    if(before){
     b.base.visible=true;if(b.slices)b.slices.visible=false;
     b.base.rotation.set(0,0,0);b.base.position.y=0;b.base.scale.setScalar(1);
     b.wall.scale.x=b.w;b.mat.color.setHex(0xffffff);
     if(b.scar)b.scar.visible=false
    }
   }
   renderer.render(scene,camera);scene.fog=fog;hidden.forEach((m,j)=>m.visible=visible[j])
  }
  return {isPreview,resize,reset,winner:()=>winner,compare(){overview=4.4;replaying=null;inspectTime=0},saveProgress,left:()=>towers.length-destroyed,free(){
    cleanup=true;winner='';hard=rush=versus=race=timed=rival.visible=false;hp=100;
    for(const g of guards)scene.remove(g.obj);
    for(const a of attacks)scene.remove(a.disc);
    for(const q of shots)scene.remove(q.obj);
    guards.length=attacks.length=shots.length=0;
    $('.kh strong').textContent=cities[world]+' · 자유 파괴';
    notice('남은 건물 '+(towers.length-destroyed)+'동 · 시간 제한 없음',2);
   },inspect(){inspectTime=4.5;overview=0;replaying=null},hasReplay:()=>!!latest,replay(){inspectTime=0;overview=0;replaying=latest;replayTime=0},summary:()=>cities[world]+' · '+(destroyed-theirs)+'동 파괴 · '+level+'단계 · 최고 '+best+'연쇄 · 아이템 '+collected+'개'+(record>previousRecord?' · 신기록':''),
   update(dt){
    if(isPreview){time+=dt;render();return}
    if(inspectTime>0){
     inspectTime=Math.max(0,inspectTime-dt);render();
     if(!inspectTime){if(winner)panel(winner,true);else notice('전투 재개',.8)}
     return
    }
    if(overview>0){
     overview=Math.max(0,overview-dt);if(overview<=2.2)render();
     aerial();
     if(!overview){render();notice('비교 종료',.7);panel(winner||'잠시 멈춤',!!winner)}
     return
    }
    if(replaying){
     replayTime+=dt*.4;render();
     if(replayTime>replaying.record[replaying.record.length-1][0]+.38){
      replaying=null;notice('다시 보기 종료',.7);render();
      if(winner)panel(winner,true)
     }
     return
    }
    while(dt>0&&!paused){const step=Math.min(dt,1/45);physics(step);dt-=step}render()},
   dispose(){if(!isPreview)saveProgress();reset();resources.forEach(o=>o.dispose?.());scene.clear()}
  }
 }
 function run(now){
 if(!window.hanpanFrame(run,now,paused?'pause':session?.isPreview?'preview':'play')){frame=requestAnimationFrame(run);return}

  if(!paused&&session)session.update(Math.min(.1,(now-prev)/1000));
  prev=now;frame=requestAnimationFrame(run)
 }
 const resize=()=>session?.resize();
 const hide=e=>{
  const away=document.hidden||e?.type==='hanpanPause';
  if(away){
   stopBgm();
   if(!paused&&session&&!root.classList.contains('picking')){const w=session.winner();panel(w||'잠시 멈춤',!!w)}
   ac?.suspend?.().catch(()=>{});
  }else if(!document.hidden){ac?.resume?.().catch(()=>{});if(!paused&&!previewing)startBgm()}
 };
 const onContextLost=e=>{e.preventDefault();if(!paused&&session){const w=session.winner();panel(w||'잠시 멈춤',!!w)}};
 cv.addEventListener('webglcontextlost',onContextLost);
 window.addEventListener('resize',resize);window.addEventListener('hanpanPause',hide);document.addEventListener('visibilitychange',hide);
 root.oncontextmenu=e=>e.preventDefault();choose();frame=requestAnimationFrame(run);
 const end=()=>{stopBgm();cancelAnimationFrame(frame);cv.removeEventListener('webglcontextlost',onContextLost);window.removeEventListener('resize',resize);window.removeEventListener('hanpanPause',hide);document.removeEventListener('visibilitychange',hide);session?.dispose();renderer.dispose();renderer.forceContextLoss();ac?.close?.().catch(()=>{})};
 end.playing=()=>!!session&&!paused&&sheet.hidden;
 end.back=()=>{
  if(backAction){const fn=backAction;backAction=null;fn();return true}
  if(root.classList.contains('picking')){exit();return true}
  if(!paused&&session){const w=session.winner();panel(w||'잠시 멈춤',!!w);return true}
  choose();return true
 };
 return end
}
