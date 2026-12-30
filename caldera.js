// Caldera – East Asia 3D Natural & Nuclear Disaster Simulator (6600x6600 deformable East Asia: Korea, Japan, China, Taiwan; 6 disasters including Super Typhoon & Thermonuclear; EMP/quake city blackout; segmented building collapse & fire spread; airliners & high-speed rail; ICBM & LIVE news helicopter cam; historical scenarios).
function startCaldera(view,exit){
 const T=window.THREE,{sin,cos,PI,hypot,abs,min,max,sqrt,exp,floor,round,atan2,pow}=Math,TAU=2*PI;
 const clamp=(x,a,b)=>min(b,max(a,x));
 let simSeed=98161,fxSeed=44117;
 const simRnd=()=>((simSeed=Math.imul(simSeed,1664525)+1013904223>>>0)/4294967296);
 const rnd=(n=1)=>((fxSeed=Math.imul(fxSeed,1664525)+1013904223>>>0)/4294967296)*n;

 const modes=[
  ['운석','#ff9b4a','동아시아 육지·산맥·바다 어디든 탭하세요 · 초강력 크레이터·음속 지연 폭음·2차 이젝타','M3 20 10 5l1 6L24 1l-6 12 6-2L15 23A8 8 0 0 1 3 20M7 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  ['지진','#ffdc7a','육지 단층 파열·정전 · 바다에 발생 시 초대형 해저지진 쓰나미 자동 유발','M1 12h6l3-9 4 20 4-15 2 4h5M4 18h4m9 0h5'],
  ['쓰나미','#5ce6ff','바다를 터치하면 해수면 후퇴 후 해일이 상륙해 흙탕물 침수·부유 잔해가 발생합니다','M2 21Q6 20 8 11C12-2 25 4 24 12Q17 6 16 14Q16 20 24 21ZM1 24h23'],
  ['화산','#ff6b57','영구 활화산 분화 · 편서풍 화산재 구름 확산 · 복구 전까지 마그마·용암 지속 유지','M2 22 10 10h6l8 12ZM13 7V1M8 8 4 4m14 4 4-4M8 15l4-2 2 4 3-4'],
  ['핵폭발','#7eff6b','ICBM 열핵 기폭 · 광역 EMP 대정전·이중섬광·거대 버섯구름·편서풍 방사능 낙진','M13 13m-2.3 0a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0-4.6 0M10 7.8L6.8 2.4A11 11 0 0 1 19.2 2.4L16 7.8M18.2 13h6.2a11 11 0 0 1-5.5 9.5L15.8 17.2M10.2 17.2L7.1 22.5A11 11 0 0 1 1.6 13h6.2'],
  ['태풍','#8be0ff','슈퍼태풍 북상 · 3D 태풍의 눈·나선 강우대·해안 폭풍해일·강풍(화재 통과 시 화염폭풍)','M13 13m-3.1 0a3.1 3.1 0 1 0 6.2 0a3.1 3.1 0 1 0-6.2 0M13 9.9C18.8 9.2 22.8 13.8 20.8 19.6M16.1 13C16.8 18.8 12.2 22.8 6.4 20.8M13 16.1C7.2 16.8 3.2 12.2 5.2 6.4M9.9 13C9.2 7.2 13.8 3.2 19.6 5.2']
 ];

 view.innerHTML=`<div id="caldera"><canvas aria-label="동아시아 광역 자연재해·핵폭발·슈퍼태풍 3D 시뮬레이터"></canvas>
 <div class="mapLabels" aria-hidden="true"></div>
 <div class="heliHud" aria-hidden="true"><div class="heliLive"><i></i><b>LIVE</b><span class="heliLoc">동아시아 재난 항공 중계</span></div><div class="heliTicker"><b>긴급속보</b><span class="heliNews">동아시아 전역 기상·지질·항공·고속철도 실시간 감시 중</span></div></div>
 <div class="cineBar top"></div><div class="cineBar bot"></div>
 <div class="cineHud"><b>ORBITAL ENTRY TRACKING</b><span></span><em>화면을 탭하면 시네마틱을 건너뜁니다</em></div>
 <header><button data-a="exit">‹ 목록</button><b>동아시아 재난 시뮬레이터</b><button data-a="pause">일시정지</button></header>
 <div class="readout">
  <em class="phase">대기</em><em class="timer">T + 00.0 s</em>
  <strong>0동 붕괴 · 0동 손상</strong>
  <i></i>
  <span class="sub">구조 손실 0%　침수 0동</span>
  <span class="phys">대기 · 크레이터 0m · 침몰 0척</span>
  <svg class="seismo" viewBox="0 0 144 24" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="12" x2="144" y2="12" stroke="rgba(157,228,216,.22)" stroke-width="1"/><polyline fill="none" stroke="#7ee6d5" stroke-width="1.35" points="0,12 144,12"/></svg>
 </div>
 <aside>
  <button data-a="report">피해 분석</button>
  <button data-a="scenario">시나리오</button>
  <button data-a="overlay" aria-pressed="false">피해 지도</button>
  <button data-a="heli" aria-pressed="false">헬기 중계</button>
  <button data-a="labels" aria-pressed="true">산맥·지명</button>
  <button data-a="pan" aria-pressed="false">3D 회전</button>
  <button data-a="cine" aria-pressed="true">우주 시점</button>
 </aside>
 <nav class="jumps" aria-label="동아시아 빠른 이동">
  <button data-jump="asia">동아시아</button><button data-jump="korea">한반도</button>
  <button data-jump="seoul">서울</button><button data-jump="busan">부산</button>
  <button data-jump="tokyo">도쿄</button><button data-jump="shanghai">상하이</button>
  <button data-jump="beijing">베이징</button><button data-jump="baekdu">백두산</button>
  <button data-jump="fuji">후지산</button>
  <select aria-label="도시 근접 보기"><option value="">도시 확대</option></select>
 </nav>
 <footer><output aria-live="polite"></output><div class="tools">
 <button data-a="config">조건</button><button data-a="slow" aria-pressed="false">느리게</button><button data-a="light">노을</button>
 <button data-a="camera">시점 복귀</button><button data-a="reset">복구</button></div>
 <div class="powers">${modes.map(([name,color,,path],i)=>`<button data-power="${i}" style="--accent:${color}"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9"><path d="${path}"/></svg>${name}</button>`).join('')}</div></footer>
 <dialog><h2></h2><p></p><div></div></dialog></div>`;

 const root=view.firstChild,$=q=>root.querySelector(q),canvas=$('canvas'),dialog=$('dialog');
 const seismoLine=$('.seismo polyline'),cineHudSpan=$('.cineHud span'),cineHudTitle=$('.cineHud b'),labelLayer=$('.mapLabels');
 const heliLocEl=$('.heliLoc'),heliNewsEl=$('.heliNews');
 const button=k=>$('[data-a="'+k+'"]');

 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,antialias:window.hanpanQuality!==0,alpha:false,powerPreference:'high-performance'})}
 catch{
  root.innerHTML='<div style="text-align:center;padding:24vh 20px">3D 시뮬레이터를 열 수 없어요. WebGL을 지원하는 환경에서 다시 시도해 주세요.<br><br><button>목록으로</button></div>';
  $('button').onclick=exit;return ()=>{}
 }
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=window.hanpanQuality!==0;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;

 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,2.0,26000);
 const hemi=new T.HemisphereLight(0xdcebff,0x52606b,1.3);
 const sun=new T.DirectionalLight(0xfff4df,3.1);
 const fill=new T.DirectionalLight(0x88b3d8,.55);
 fill.position.set(840,480,920);
 sun.castShadow=true;
 sun.shadow.mapSize.setScalar(window.hanpanQuality===2?2048:1024);
 Object.assign(sun.shadow.camera,{left:-640,right:640,top:640,bottom:-640,near:20,far:2600});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00038;sun.shadow.normalBias=.2;
 sun.position.set(-760,920,-520);
 scene.add(hemi,sun,sun.target,fill);

 const resources=new Set(),keep=o=>(resources.add(o),o);

 // Procedural sky IBL for crisp reflective glass skyscrapers & metallic landmarks
 let skyEnv=null;
 try{
  const pmrem=new T.PMREMGenerator(renderer);
  const envScene=new T.Scene();
  const envCv=document.createElement('canvas');envCv.width=128;envCv.height=64;
  const eg=envCv.getContext('2d');
  const gr=eg.createLinearGradient(0,0,0,64);
  gr.addColorStop(0,'#2b64a8');gr.addColorStop(.46,'#cbe4f6');gr.addColorStop(.52,'#7c8d96');gr.addColorStop(1,'#25313c');
  eg.fillStyle=gr;eg.fillRect(0,0,128,64);
  eg.fillStyle='rgba(255,244,214,.94)';eg.beginPath();eg.arc(34,18,7,0,TAU);eg.fill();
  const envTex=new T.CanvasTexture(envCv);envTex.mapping=T.EquirectangularReflectionMapping;envTex.colorSpace=T.SRGBColorSpace;
  envScene.background=envTex;
  const envRT=pmrem.fromScene(envScene,0.04);
  skyEnv=envRT.texture;
  envTex.dispose();pmrem.dispose();
  resources.add(envRT);
 }catch{}

 const flare=new T.PointLight(0xff8c38,0,1400,1.2);
 const boltLight=new T.PointLight(0xb2d8ff,0,820,1.35);
 scene.add(flare,boltLight);
 function radiate(x,y,z,power,color=0xff8c38){
  if(flare.intensity<power){flare.position.set(x,y,z);flare.color.setHex(color);flare.intensity=power}
 }

 // Deterministic multiscale noise
 let nState=14983;
 const nSample=()=>((nState=Math.imul(nState,1664525)+1013904223>>>0)/4294967296);
 const field=Float32Array.from({length:65536},nSample);
 function noise2(x,y){
  const i=floor(x),j=floor(y),l=i&255,r=i+1&255,a=(j&255)*256,b=(j+1&255)*256;
  let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
  return (field[l+a]*(1-u)+field[r+a]*u)*(1-v)+(field[l+b]*(1-u)+field[r+b]*u)*v
 }
 function fbm(x,y,oct=5){
  let f=0,amp=.5,freq=1;
  for(let k=0;k<oct;k++){f+=noise2(x*freq,y*freq)*amp;freq*=2.03;amp*=.5}
  return f
 }
 function texture(w,h,paint,srgb=true){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  paint(el.getContext('2d'),el);
  const tex=keep(new T.CanvasTexture(el));
  tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
  tex.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());
  return tex
 }

 // Sky dome with deep orbital space, pinpoint stars, blue Earth limb & nuclear/impact flash
 const skyMat=keep(new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{
   zenith:{value:new T.Color(0x2864ab)},horizon:{value:new T.Color(0xc2ddf0)},
   groundCol:{value:new T.Color(0x4b5f6f)},sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},
   sunCol:{value:new T.Color(0xfff2d2)},ash:{value:0},flash:{value:0},flashCol:{value:new T.Color(0xffe8be)},
   night:{value:0},space:{value:0}
  },
  vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vDir;
   uniform vec3 zenith,horizon,groundCol,sunDir,sunCol,flashCol;
   uniform float ash,flash,night,space;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   void main(){
    vec3 d=normalize(vDir);
    float h=clamp(d.y,0.,1.);
    vec3 sky=mix(horizon,zenith,pow(h,.56));
    if(d.y<0.)sky=mix(horizon,groundCol,clamp(-d.y*3.8,0.,1.));
    float s=max(0.,dot(d,sunDir));
    sky+=sunCol*(.22*pow(s,8.)+.65*pow(s,64.)+3.2*pow(s,900.))*(1.-night*.78);
    if(d.y>.03&&space<.85){
     vec2 uv=d.xz/(d.y+.18)*.85;
     float c=sin(uv.x*3.1+sin(uv.y*2.4))*cos(uv.y*2.7+sin(uv.x*1.8));
     sky=mix(sky,mix(horizon*1.12,sunCol,.25),smoothstep(.35,.92,c)*.2*(1.-night*.65)*(1.-space)*smoothstep(.03,.28,d.y));
    }
    if(space>.01){
     vec3 orb=vec3(.006,.01,.022);
     float limb=exp(-pow((d.y+.06)/.13,2.));
     float earthBelow=smoothstep(.02,-.28,d.y);
     orb+=vec3(.18,.52,.96)*limb*1.15+vec3(.04,.14,.32)*earthBelow;
     sky=mix(sky,orb,clamp(space,0.,1.));
    }
    float starVis=max(night,space);
    if(starVis>.15&&d.y>-.05){
     vec2 sp=d.xz/(abs(d.y)+.25)*145.;
     vec2 cell=floor(sp),f=fract(sp)-.5;
     float st=step(.984,hash(cell))*smoothstep(.26,.04,length(f));
     float tw=.65+.35*hash(cell+17.3);
     sky+=vec3(.86,.92,1.)*st*tw*starVis*smoothstep(-.05,.25,d.y)*1.25;
    }
    vec3 ashSky=mix(vec3(.24,.18,.15),vec3(.09,.08,.09),pow(h,.65));
    sky=mix(sky,ashSky,clamp(ash*(1.-space*.8),0.,.84));
    sky+=flashCol*flash*1.55;
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 }));
 const skyDome=new T.Mesh(keep(new T.SphereGeometry(24800,36,24)),skyMat);
 scene.add(skyDome);

 const detail=texture(512,512,g=>{
  const im=g.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const k=(x+512*y)*4;
   im.data[k]=clamp(fbm(x/48,y/48)*255,0,255);
   im.data[k+1]=clamp(noise2(x/7,y/7)*255,0,255);
   im.data[k+2]=clamp(nSample()*255,0,255);
   im.data[k+3]=255;
  }
  g.putImageData(im,0,0)
 },false);
 detail.wrapS=detail.wrapT=T.RepeatWrapping;

 // ==========================================================================
 // 1. EAST ASIA 6600x6600 CONTINUOUS DEFORMABLE TERRAIN (360x360 = 130,321 VERTICES)
 // ==========================================================================
 // Origin (0,0) = Seoul! East = +X (Japan/Pacific), West = -X (Yellow Sea/China), North = -Z (Manchuria/Hokkaido), South = +Z (Jeju/Shanghai/Taiwan).
 const S=3,WORLD=2200*S,HALF=WORLD/2,SEG=360,STRIDE=SEG+1,STEP=WORLD/SEG;
 const scP=pts=>pts.map(([x,z])=>[x*S,z*S]);
 const terrainGeo=keep(new T.PlaneGeometry(WORLD,WORLD,SEG,SEG));
 terrainGeo.rotateX(-PI/2);
 const tPos=terrainGeo.attributes.position,VCOUNT=tPos.count;
 const baseY=new Float32Array(VCOUNT),curY=new Float32Array(VCOUNT),sdfGrid=new Float32Array(VCOUNT);

 // Unified Eurasian Coastline: Primorye -> Korean Peninsula -> Liaodong -> Bohai -> Shandong -> Shanghai -> Fujian -> Continent Edges!
 const MAINLAND_POLY=scP([
  [540,-1180],[440,-820],[390,-560],[310,-420],[238,-336],[172,-304],[136,-282],
  // Korea East Coast (Tumen -> Hamhung -> Wonsan -> Gangneung -> Pohang -> Busan)
  [112,-242],[90,-182],[78,-132],[94,-78],[110,-16],[122,42],[128,96],[124,126],[112,158],
  // Korea South Coast (Busan -> Yeosu -> Mokpo)
  [82,168],[42,176],[0,186],[-38,184],[-48,154],
  // Korea West Coast (Mokpo -> Gunsan -> Taean -> Incheon -> Hwanghae -> Pyongyang -> Yalu)
  [-42,114],[-58,76],[-42,46],[-46,8],[-76,-14],[-104,-38],[-78,-78],[-106,-126],[-134,-158],
  // Liaodong Peninsula (Dandong -> Dalian -> Liaodong Bay)
  [-176,-132],[-232,-92],[-276,-74],[-262,-112],[-222,-162],[-246,-214],[-312,-212],
  // Bohai Sea (Qinhuangdao -> Tianjin -> Yellow River Delta)
  [-382,-162],[-452,-112],[-456,-64],[-412,-14],[-358,2],
  // Shandong Peninsula (Yantai -> Weihai -> Qingdao)
  [-276,4],[-238,24],[-256,64],[-314,94],[-354,132],
  // Jiangsu & Yangtze Delta (Lianyungang -> Shanghai -> Hangzhou Bay)
  [-344,198],[-314,274],[-254,344],[-238,382],[-294,412],[-314,436],[-256,458],
  // Zhejiang & Fujian Coast (Ningbo -> Wenzhou -> Fuzhou -> Xiamen -> Shantou)
  [-252,516],[-282,584],[-322,658],[-366,736],[-422,824],[-492,920],[-560,1040],[-610,1180],
  // Continental West & North Boundary (continuous Eurasian mainland)
  [-1180,1180],[-1180,-1180]
 ]);

 // Japanese Archipelago: Honshu (main island with Tokyo Bay, Izu, Kii, Noto, Chugoku)
 const HONSHU_POLY=scP([
  [688,-216],[724,-146],[722,-66],[692,8],[672,72],[648,116],
  // Tokyo Bay indentation + Izu Peninsula
  [616,132],[618,104],[596,118],[576,148],[546,154],[498,162],
  // Ise Bay + Kii Peninsula + Osaka Bay + Seto Inland Sea coast
  [478,142],[462,174],[444,214],[410,206],[398,174],[352,184],[286,198],[226,214],[198,204],
  // Sea of Japan (East Sea) coast: San'in -> Wakasa -> Noto Peninsula -> Niigata -> Akita -> Aomori
  [234,174],[306,154],[382,132],[428,112],[468,66],[488,36],[494,68],[538,44],[588,-24],[624,-108],[642,-182],[664,-214]
 ]);

 // Hokkaido (Northern Japan)
 const HOKKAIDO_POLY=scP([
  [668,-248],[714,-258],[778,-278],[834,-336],[818,-394],[758,-448],[704,-486],[674,-428],[658,-348],[638,-288]
 ]);

 // Kyushu (Southern Japan)
 const KYUSHU_POLY=scP([
  [186,218],[226,232],[236,288],[216,356],[178,366],[154,322],[138,274],[152,232]
 ]);

 // Shikoku (forming Seto Inland Sea)
 const SHIKOKU_POLY=scP([
  [272,216],[344,202],[374,224],[348,256],[296,258],[260,242]
 ]);

 // Taiwan (Formosa)
 const TAIWAN_POLY=scP([
  [-226,704],[-204,744],[-212,808],[-234,864],[-254,846],[-274,782],[-262,728]
 ]);

 const LAND_POLYS=[MAINLAND_POLY,HONSHU_POLY,HOKKAIDO_POLY,KYUSHU_POLY,SHIKOKU_POLY,TAIWAN_POLY];

 function polySDF(px,pz,poly){
  let inside=false,minD2=1e12;
  const n=poly.length;
  for(let i=0,j=n-1;i<n;j=i++){
   const ax=poly[j][0],az=poly[j][1],bx=poly[i][0],bz=poly[i][1];
   if(((az>pz)!==(bz>pz))&&(px<(bx-ax)*(pz-az)/(bz-az)+ax))inside=!inside;
   const ex=bx-ax,ez=bz-az,t2=clamp(((px-ax)*ex+(pz-az)*ez)/(ex*ex+ez*ez),0,1);
   const dx=px-(ax+ex*t2),dz=pz-(az+ez*t2);
   const d2=dx*dx+dz*dz;
   if(d2<minD2)minD2=d2;
  }
  return (inside?1:-1)*sqrt(minD2);
 }

 function eastAsiaLandSDF(x,z){
  const fCoast=(fbm((x/S)*.015+7,(z/S)*.015+13,3)-.5)*14*S;
  let d=-9999;
  for(const poly of LAND_POLYS){
   const pd=polySDF(x,z,poly);
   if(pd>d)d=pd;
  }
  d+=fCoast;
  const ux=x/S,uz=z/S;
  // Jeju Island (-24, 248)
  const jeju=(1-hypot((ux+24)/30,(uz-248)/17))*22*S+(noise2(ux*.05,uz*.05)-.5)*4*S;
  // Ulleungdo (185, 0) & Dokdo (234, 15)
  const ulleung=(11-hypot(ux-185,uz)+(noise2(ux*.1,uz*.1)-.5)*2.5)*S;
  const dokdo=(5.5-hypot(ux-234,uz-15))*S;
  // Tsushima (118, 192), Geoje (76, 174), Ganghwa (-42, -6)
  const tsushima=(1-hypot((ux-118)/7,(uz-192)/16))*9*S;
  const geoje=(10-hypot(ux-76,uz-174))*S;
  const ganghwa=(9-hypot(ux+42,uz+6))*S;
  // Okinawa (88, 568) & Ryukyu arc islet (128, 468)
  const okinawa=(1-hypot((ux-88)/10,(uz-568)/26))*12*S;
  const amami=(9-hypot(ux-128,uz-468))*S;
  // Sakhalin southern tip far NE (730, -680)
  const sakhalin=(1-hypot((ux-740)/36,(uz+720)/140))*32*S;
  return max(d,jeju,ulleung,dokdo,tsushima,geoje,ganghwa,okinawa,amami,sakhalin);
 }

 function segDist(px,pz,ax,az,bx,bz){
  const ex=bx-ax,ez=bz-az,tt=clamp(((px-ax)*ex+(pz-az)*ez)/(ex*ex+ez*ez),0,1);
  return hypot(px-(ax+ex*tt),pz-(az+ez*tt));
 }

 // Major East Asian Rivers (Han, Nakdong, Yalu, Yellow River, Yangtze River, Songhua, Tone, Yodo)
 const RIVERS=[
  [[-46,-4],[-18,-2],[0,2],[28,-4],[64,-18]],                                   // Han River (Seoul)
  [[88,52],[78,94],[78,128],[92,158]],                                          // Nakdong River (Busan)
  [[-124,-154],[-76,-176],[-18,-214],[34,-256]],                                // Yalu River (Korea-China)
  [[-660,44],[-540,34],[-440,22],[-368,-2]],                                    // Yellow River (Huang He)
  [[-680,354],[-520,344],[-394,326],[-314,348],[-256,368]],                     // Yangtze River (Shanghai)
  [[-260,-530],[-110,-504],[-20,-490],[110,-540]],                              // Songhua River (Harbin)
  [[568,48],[604,88],[622,114]],                                                // Tone River (Tokyo)
  [[446,128],[416,158],[398,174]]                                               // Yodo River (Osaka)
 ].map(scP);
 function riverCarve(x,z){
  let d=9999;
  for(const pts of RIVERS)for(let i=0;i<pts.length-1;i++){
   d=min(d,segDist(x,z,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]));
  }
  return d;
 }

 // Major East Asian Cities (2.15x expanded sprawling metropolitan footprints across 6600x6600 map!):
 // [name, cx, cz, radius, density, maxFloors, tier(1=major,2=regional)]
 const CITIES=[
  // Korea
  ['서울',0,0,86,1.25,44,1],
  ['인천',-28,6,36,.95,20,2],
  ['대전',18,72,42,.88,20,2],
  ['대구',76,98,46,.9,22,2],
  ['광주',-10,142,42,.85,20,2],
  ['부산',98,146,58,1.15,34,1],
  ['울산',112,120,34,.85,20,2],
  ['제주',-24,238,30,.85,16,2],
  ['평양',-62,-90,50,.95,24,1],
  // Japan
  ['도쿄',612,108,90,1.28,46,1],
  ['오사카',408,168,66,1.15,34,1],
  ['나고야',475,138,50,.95,24,2],
  ['후쿠오카',168,232,50,1.0,24,1],
  ['히로시마',262,186,38,.88,20,2],
  ['센다이',665,-48,42,.88,20,2],
  ['삿포로',688,-335,50,.95,22,1],
  // China, Taiwan & Primorye
  ['베이징',-508,-144,82,1.2,40,1],
  ['톈진',-462,-94,50,.95,24,2],
  ['선양',-172,-258,54,.95,24,1],
  ['하얼빈',-20,-490,54,.92,24,2],
  ['다롄',-258,-86,42,.92,22,2],
  ['칭다오',-318,84,50,.96,26,1],
  ['난징',-394,326,54,.95,26,2],
  ['상하이',-264,376,82,1.25,44,1],
  ['항저우',-332,438,50,.92,24,2],
  ['푸저우',-346,668,42,.88,22,2],
  ['타이베이',-236,718,50,1.1,36,1],
  ['블라디보스토크',238,-336,38,.88,20,1]
 ].map(([name,cx,cz,r,d,h,t])=>[name,cx*S,cz*S,r,d,h,t]);

 // Precompute East Asia Elevation & Bathymetry (Mountains, Volcanoes, Plains, Trenches!)
 for(let iz=0;iz<=SEG;iz++)for(let ix=0;ix<=SEG;ix++){
  const idx=iz*STRIDE+ix;
  const x=-HALF+ix*STEP,z=-HALF+iz*STEP;
  const ux=x/S,uz=z/S;
  const sdf=eastAsiaLandSDF(x,z);
  sdfGrid[idx]=sdf;
  const f1=fbm(ux*.0065+11,uz*.0065+23,5),f2=fbm(ux*.024+41,uz*.024+7,3);

  // Realistic Bathymetry: Shallow Yellow Sea/Bohai (-6), Deep East Sea (-17), Abyssal Japan Trench (-24)!
  const eastSea=exp(-pow((ux-280)/230,2))*exp(-pow((uz+20)/290,2));
  const trench=exp(-pow((ux-830)/165,2))*clamp((450-uz)/300,0,1);
  const pacific=clamp((ux-560)/260,0,1);
  let y=-6.2 - eastSea*11.5 - pacific*10.5 - trench*12.0 + (f1-.45)*2.2;

  if(sdf>-14*S){
   const tC=clamp((sdf+12*S)/(22*S),0,1),shore=tC*tC*(3-2*tC);
   let landH=1.7 + (f2-.45)*.8;

   // --- KOREAN PENINSULA MOUNTAINS ---
   const spineX=76 + uz*.05 - max(0,-uz-40)*.18;
   const taebaek=exp(-pow((ux-spineX)/34,2))*clamp((140-uz)/60,0,1)*clamp((uz+200)/60,0,1);
   landH+=taebaek*(16+f1*26);
   // Kaema Plateau (Northern Korea)
   landH+=exp(-pow((ux-2)/68,2)-pow((uz+205)/56,2))*(18+f1*24);
   // Mt. Baekdu (52, -270) with real Cheonji caldera lake!
   const dBaek=hypot(ux-52,uz+270);
   if(dBaek<48){
    let bh=pow(1-dBaek/48,1.45)*46*(.85+f1*.35);
    if(dBaek<11)bh-=17*(1-pow(dBaek/11,2));
    landH+=bh;
   }
   // Jirisan (30, 134)
   landH+=exp(-pow(hypot(ux-30,uz-134)/30,2))*(14+f1*12);
   // Jeju Hallasan (-24, 248)
   const dHalla=hypot((ux+24)*.85,uz-248);
   if(dHalla<25){
    let hh=pow(1-dHalla/25,1.35)*28;
    if(dHalla<4.5)hh-=5.5*(1-pow(dHalla/4.5,2));
    landH+=hh;
   }
   // Ulleungdo peak
   const dUll=hypot(ux-185,uz);
   if(dUll<11)landH+=pow(1-dUll/11,1.2)*14;

   // --- JAPANESE ARCHIPELAGO MOUNTAINS ---
   // Mount Fuji (562, 128) — Iconic 3,776m symmetrical snow-capped stratovolcano!
   const dFuji=hypot(ux-562,uz-128);
   if(dFuji<42){
    let fh=pow(1-dFuji/42,1.38)*58;
    if(dFuji<6.5)fh-=8*(1-pow(dFuji/6.5,2));
    landH+=fh;
   }
   // Japanese Alps (508, 76)
   landH+=exp(-pow((ux-508)/46,2)-pow((uz-76)/54,2))*(28+f1*26);
   // Ou Mountains (Tohoku spine)
   landH+=exp(-pow((ux-652)/32,2)-pow((uz+110)/95,2))*(18+f1*22);
   // Chugoku & Shikoku mountain spines
   landH+=exp(-pow((ux-320)/85,2)-pow((uz-172)/24,2))*(12+f1*14);
   landH+=exp(-pow((ux-316)/36,2)-pow((uz-232)/16,2))*(14+f1*12);
   // Kyushu Mt. Aso / volcanic ridge (198, 272)
   landH+=exp(-pow((ux-198)/26,2)-pow((uz-278)/48,2))*(16+f1*18);
   // Hokkaido Daisetsuzan highlands (745, -345)
   landH+=exp(-pow((ux-745)/58,2)-pow((uz+345)/62,2))*(22+f1*26);

   // --- CHINA & MANCHURIA & TAIWAN MOUNTAINS ---
   landH+=exp(-pow((ux-18)/82,2)-pow((uz+345)/65,2))*(18+f1*22);
   landH+=exp(-pow((ux+380)/110,2)-pow((uz+560)/180,2))*(22+f1*26);
   landH+=exp(-pow((ux+655+(uz+80)*.22)/62,2)-pow((uz+60)/250,2))*(24+f1*26);
   landH+=exp(-pow((ux+355)/52,2)-pow((uz-56)/36,2))*(12+f1*12);
   landH+=exp(-pow((ux+510)/125,2)-pow((uz-610)/195,2))*(20+f1*24);
   landH+=exp(-pow((ux+232)/18,2)-pow((uz-782)/64,2))*(34+f1*20);
   landH+=exp(-pow((ux-280)/85,2)-pow((uz+480)/180,2))*(20+f1*22);

   // Gently level expanded metropolitan basins so sprawling skylines sit cleanly
   for(const [,cx,cz,cr] of CITIES){
    const dc=hypot(x-cx,z-cz);
    if(dc<cr*.98){
     const k=pow(1-dc/(cr*.98),1.25);
     landH=landH*(1-k*.86)+1.85*k*.86;
    }
   }
   // Gentle lowland river valleys
   const rd=riverCarve(x,z);
   if(rd<11*S&&sdf>4*S&&landH<9.0){
    const rk=pow(1-rd/(11*S),1.4);
    const lowMask=clamp(1-(landH-3.0)/6.0,0,1);
    landH=max(.65,landH-rk*lowMask*min(landH-.65,1.65));
   }
   y=y*(1-shore)+landH*shore;
  }
  baseY[idx]=curY[idx]=y;
  tPos.setY(idx,y);
 }
 terrainGeo.computeVertexNormals();

 function terrainAt(x,z){
  const gx=clamp((x+HALF)/STEP,0,SEG-.001),gz=clamp((z+HALF)/STEP,0,SEG-.001);
  const ix=floor(gx),iz=floor(gz),fx=gx-ix,fz=gz-iz,i00=iz*STRIDE+ix;
  return (curY[i00]*(1-fx)+curY[i00+1]*fx)*(1-fz)+(curY[i00+STRIDE]*(1-fx)+curY[i00+STRIDE+1]*fx)*fz
 }
 function landSdfAt(x,z){
  const gx=clamp((x+HALF)/STEP,0,SEG-.001),gz=clamp((z+HALF)/STEP,0,SEG-.001);
  const ix=floor(gx),iz=floor(gz),fx=gx-ix,fz=gz-iz,i00=iz*STRIDE+ix;
  return (sdfGrid[i00]*(1-fx)+sdfGrid[i00+1]*fx)*(1-fz)+(sdfGrid[i00+STRIDE]*(1-fx)+sdfGrid[i00+STRIDE+1]*fx)*fz
 }
 function terrainGrad(x,z){
  const e=8.0;
  return {gx:(terrainAt(x+e,z)-terrainAt(x-e,z))/(2*e),gz:(terrainAt(x,z+e)-terrainAt(x,z-e))/(2*e)}
 }

 function updateTerrainRegion(ix0,ix1,iz0,iz1){
  const x0=max(1,ix0-1),x1=min(SEG-1,ix1+1),z0=max(1,iz0-1),z1=min(SEG-1,iz1+1);
  const norm=terrainGeo.attributes.normal,twoStep=2*STEP;
  for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++){
   const i=iz*STRIDE+ix;
   const nx=curY[i-1]-curY[i+1],ny=twoStep,nz=curY[i-STRIDE]-curY[i+STRIDE];
   const inv=1/sqrt(nx*nx+ny*ny+nz*nz);
   norm.setXYZ(i,nx*inv,ny*inv,nz*inv);
  }
  tPos.needsUpdate=true;norm.needsUpdate=true;
  renderer.shadowMap.needsUpdate=true;
 }

 // ==========================================================================
 // 2. 2048x2048 EAST ASIA SATELLITE ALBEDO, NIGHT CITY LIGHTS & MOLTEN MAPS
 // ==========================================================================
 const RSIZE=1024,GSIZE=2048,ESIZE=512;
 const rasterCv=document.createElement('canvas');rasterCv.width=rasterCv.height=RSIZE;
 const baseGroundCv=document.createElement('canvas');baseGroundCv.width=baseGroundCv.height=GSIZE;
 const liveGroundCv=document.createElement('canvas');liveGroundCv.width=liveGroundCv.height=GSIZE;
 const liveCtx=liveGroundCv.getContext('2d');
 const emCv=document.createElement('canvas');emCv.width=emCv.height=ESIZE;
 const emCtx=emCv.getContext('2d');

 const wxToG=x=>(x+HALF)/WORLD*GSIZE,wzToG=z=>(z+HALF)/WORLD*GSIZE;
 const wxToE=x=>(x+HALF)/WORLD*ESIZE,wzToE=z=>(z+HALF)/WORLD*ESIZE;

 // East Asia Major Expressways & Shinkansen Corridors
 const HIGHWAYS=[
  [[0,0],[18,72],[76,98],[98,146]],                     // Gyeongbu (Seoul-Busan)
  [[0,0],[-28,6],[-10,142],[98,146]],                   // Honam-Namhae
  [[0,0],[-62,-90],[-172,-258],[-20,-490]],             // Seoul-Pyongyang-Shenyang-Harbin
  [[-508,-144],[-462,-94],[-318,84],[-394,326],[-264,376],[-332,438],[-346,668]], // Beijing-Shanghai-Fuzhou
  [[-508,-144],[-172,-258],[-258,-86]],                 // Beijing-Shenyang-Dalian
  [[168,232],[262,186],[408,168],[475,138],[612,108],[665,-48]] // Tokaido-Sanyo-Tohoku Shinkansen!
 ].map(scP);

 (function buildBaseGround(){
  const rg=rasterCv.getContext('2d');
  const im=rg.createImageData(RSIZE,RSIZE),d=im.data;
  for(let py=0;py<RSIZE;py++){
   const z=-HALF+(py+.5)/RSIZE*WORLD;
   for(let px=0;px<RSIZE;px++){
    const x=-HALF+(px+.5)/RSIZE*WORLD;
    const ux=x/S,uz=z/S;
    const h=terrainAt(x,z);
    const n=noise2(ux*.075+5,uz*.075+9),n2=noise2(ux*.28,uz*.28);
    let r,gr,b;
    if(h<-.5){
     const dp=clamp((-h-5)/18,0,1);
     r=34-dp*18+n*14;gr=58-dp*24+n*16;b=72-dp*18+n*16;
    }else if(h<.95){
     const tt=clamp((h+.5)/1.45,0,1);
     r=148+tt*42+(n-.5)*18;gr=140+tt*32+(n-.5)*16;b=116+tt*20+(n-.5)*12;
    }else{
     let urbanMix=0;
     for(const [,cx,cz,cr] of CITIES){
      const dc=hypot(x-cx,z-cz);
      if(dc<cr*1.12)urbanMix=max(urbanMix,clamp(1-dc/(cr*1.12),0,1));
     }
     const grd=terrainGrad(x,z),slope=hypot(grd.gx,grd.gz);
     // Climate tint: warmer lush green in South China/Japan/Korea, drier golden-olive in North China Plain!
     const dryPlain=clamp((-ux-320)/260,0,1)*clamp((240-uz)/280,0,1)*clamp((uz+320)/260,0,1);
     const alpine=clamp((h-24)*.048+(slope-.24)*1.55,0,1);
     const snow=clamp((h-42)*.11,0,1); // Snow-capped Mt. Fuji, Japanese Alps, Mt. Baekdu, Yushan!
     let fr=46+dryPlain*46+n*22+(n2-.5)*10;
     let fg=80+dryPlain*16+n*28+(n2-.5)*12;
     let fb=44+dryPlain*10+n*15+(n2-.5)*8;
     const shade=clamp(1+(-grd.gx*.85-grd.gz*.55)*.9,.66,1.28);
     const rr=108+n*26,rgc=102+n*24,rb=96+n*20;
     r=(fr*(1-alpine)+rr*alpine)*shade;
     gr=(fg*(1-alpine)+rgc*alpine)*shade;
     b=(fb*(1-alpine)+rb*alpine)*shade;
     r=r*(1-snow)+232*snow;gr=gr*(1-snow)+238*snow;b=b*(1-snow)+245*snow;
     if(urbanMix>.1&&h<8.5){
      const u=clamp((urbanMix-.1)*1.55,0,1);
      const ur=94+(n-.5)*14,ug=98+(n-.5)*14,ub=104+(n-.5)*14;
      r=r*(1-u)+ur*u;gr=gr*(1-u)+ug*u;b=b*(1-u)+ub*u;
     }
    }
    const k=(py*RSIZE+px)*4;
    d[k]=clamp(r,0,255);d[k+1]=clamp(gr,0,255);d[k+2]=clamp(b,0,255);d[k+3]=255;
   }
  }
  rg.putImageData(im,0,0);

  // Upscale smoothly to 2048x2048 and paint razor-sharp vector rivers, Cheonji lake, expressways & grids!
  const g=baseGroundCv.getContext('2d');
  g.imageSmoothingEnabled=true;
  g.drawImage(rasterCv,0,0,GSIZE,GSIZE);

  g.lineCap='round';g.lineJoin='round';
  g.strokeStyle='#1c5c7e';g.lineWidth=4.6;
  for(const pts of RIVERS){
   g.beginPath();
   pts.forEach(([x,z],i)=>i===0?g.moveTo(wxToG(x),wzToG(z)):g.lineTo(wxToG(x),wzToG(z)));
   g.stroke();
  }
  // Baekdu Cheonji sapphire crater lake!
  g.fillStyle='#196494';g.beginPath();g.arc(wxToG(52*S),wzToG(-270*S),8*S/WORLD*GSIZE,0,TAU);g.fill();

  // National expressways & high-speed rail corridors
  g.strokeStyle='#373e46';g.lineWidth=2.4;
  for(const hw of HIGHWAYS){
   g.beginPath();
   hw.forEach(([x,z],i)=>i===0?g.moveTo(wxToG(x),wzToG(z)):g.lineTo(wxToG(x),wzToG(z)));
   g.stroke();
  }
  g.strokeStyle='rgba(236,200,108,.62)';g.lineWidth=.85;
  for(const hw of HIGHWAYS){
   g.beginPath();
   hw.forEach(([x,z],i)=>i===0?g.moveTo(wxToG(x),wzToG(z)):g.lineTo(wxToG(x),wzToG(z)));
   g.stroke();
  }

 })();

 // NASA Black Marble style night city lights overlay + Dynamic Regional Power Grid Blackout (EMP / Quake / Blast)!
 const baseNightCv=document.createElement('canvas');baseNightCv.width=baseNightCv.height=1024;
 const liveNightCv=document.createElement('canvas');liveNightCv.width=liveNightCv.height=1024;
 const nightCtx=liveNightCv.getContext('2d');
 {
  const g=baseNightCv.getContext('2d');
  g.fillStyle='#000';g.fillRect(0,0,1024,1024);
  const tx=x=>(x+HALF)/WORLD*1024,tz=z=>(z+HALF)/WORLD*1024;
  for(const [,cx,cz,cr] of CITIES){
   const r=cr*1.35/WORLD*1024;
   const gr=g.createRadialGradient(tx(cx),tz(cz),0,tx(cx),tz(cz),r);
   gr.addColorStop(0,'rgba(255,222,148,.92)');
   gr.addColorStop(.38,'rgba(255,176,78,.58)');
   gr.addColorStop(.75,'rgba(218,124,42,.2)');
   gr.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=gr;g.beginPath();g.arc(tx(cx),tz(cz),r,0,TAU);g.fill();
  }
  g.strokeStyle='rgba(255,186,88,.24)';g.lineWidth=1.8;
  for(const hw of HIGHWAYS){
   g.beginPath();hw.forEach(([x,z],i)=>i===0?g.moveTo(tx(x),tz(z)):g.lineTo(tx(x),tz(z)));g.stroke();
  }
  nightCtx.drawImage(baseNightCv,0,0);
 }
 const nightLightTex=keep(new T.CanvasTexture(liveNightCv));
 nightLightTex.colorSpace=T.SRGBColorSpace;
 nightLightTex.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());
 const nightLightMat=keep(new T.MeshBasicMaterial({
  map:nightLightTex,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false
 }));
 const nightLightMesh=new T.Mesh(terrainGeo,nightLightMat);
 nightLightMesh.position.y=.22;nightLightMesh.visible=false;scene.add(nightLightMesh);

 // 96x96 Regional Electrical Grid Texture (drives per-building window flicker & blackout in real time!)
 const PWR_N=96,PWR_CELL=WORLD/PWR_N;
 const pwrOutAt=new Float32Array(PWR_N*PWR_N).fill(Infinity);
 const pwrEmp=new Uint8Array(PWR_N*PWR_N);
 const pwrData=new Uint8Array(PWR_N*PWR_N*4).fill(255);
 const powerTex=keep(new T.DataTexture(pwrData,PWR_N,PWR_N,T.RGBAFormat));
 powerTex.minFilter=powerTex.magFilter=T.LinearFilter;
 powerTex.needsUpdate=true;
 let pwrFlickering=false,blackoutCells=0;

 function pwrCell(x,z){
  return clamp(floor((z+HALF)/PWR_CELL),0,PWR_N-1)*PWR_N+clamp(floor((x+HALF)/PWR_CELL),0,PWR_N-1);
 }
 function powerAt(x,z,nowT=0){
  const idx=pwrCell(x,z),oa=pwrOutAt[idx];
  if(oa===Infinity)return 1;
  const age=nowT-oa;
  if(age<.85)return sin(nowT*46+idx*3.7)>0?.85:.08;
  return 0;
 }
 function syncPowerMap(nowT=0){
  let flick=false,outN=0;
  for(let i=0;i<PWR_N*PWR_N;i++){
   const oa=pwrOutAt[i];
   let v=255;
   if(oa!==Infinity){
    outN++;
    const age=nowT-oa;
    if(age<.85){
     flick=true;
     v=sin(nowT*(pwrEmp[i]?62:42)+i*2.9)>.15?215:12;
    }else v=0;
   }
   const k=i*4;
   pwrData[k]=pwrData[k+1]=pwrData[k+2]=v;pwrData[k+3]=255;
  }
  blackoutCells=outN;
  pwrFlickering=flick;
  powerTex.needsUpdate=true;
 }
 function blackoutZone(cx,cz,rad,nowT=0,isEmp=false){
  const i0=max(0,floor((cx-rad+HALF)/PWR_CELL)),i1=min(PWR_N-1,floor((cx+rad+HALF)/PWR_CELL));
  const j0=max(0,floor((cz-rad+HALF)/PWR_CELL)),j1=min(PWR_N-1,floor((cz+rad+HALF)/PWR_CELL));
  let changed=false;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const wx=-HALF+(i+.5)*PWR_CELL,wz=-HALF+(j+.5)*PWR_CELL,d=hypot(wx-cx,wz-cz);
   if(d>rad)continue;
   const idx=j*PWR_N+i;
   if(pwrOutAt[idx]===Infinity){
    pwrOutAt[idx]=nowT+(isEmp?d/1800:d/420);
    pwrEmp[idx]=isEmp?1:0;
    changed=true;
   }
  }
  if(changed){
   const tx=(cx+HALF)/WORLD*1024,tz=(cz+HALF)/WORLD*1024,tr=max(6,rad/WORLD*1024);
   nightCtx.save();
   nightCtx.globalCompositeOperation='destination-out';
   const gr=nightCtx.createRadialGradient(tx,tz,tr*.15,tx,tz,tr);
   gr.addColorStop(0,'rgba(0,0,0,.97)');
   gr.addColorStop(.72,'rgba(0,0,0,.86)');
   gr.addColorStop(1,'rgba(0,0,0,0)');
   nightCtx.fillStyle=gr;nightCtx.beginPath();nightCtx.arc(tx,tz,tr,0,TAU);nightCtx.fill();
   nightCtx.restore();
   nightLightTex.needsUpdate=true;
   syncPowerMap(nowT);
  }
 }

 const groundTex=keep(new T.CanvasTexture(liveGroundCv));
 groundTex.colorSpace=T.SRGBColorSpace;
 groundTex.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());
 const emissiveTex=keep(new T.CanvasTexture(emCv));
 emissiveTex.colorSpace=T.SRGBColorSpace;

 const terrainMat=keep(new T.MeshStandardMaterial({
  map:groundTex,roughness:.92,metalness:.03,
  emissive:0xffffff,emissiveMap:emissiveTex,emissiveIntensity:1.85
 }));
 const terrain=new T.Mesh(terrainGeo,terrainMat);
 terrain.receiveShadow=true;terrain.castShadow=true;
 scene.add(terrain);

 function resetGroundMaps(){
  liveCtx.drawImage(baseGroundCv,0,0);
  emCtx.fillStyle='#000';emCtx.fillRect(0,0,ESIZE,ESIZE);
  nightCtx.clearRect(0,0,1024,1024);nightCtx.drawImage(baseNightCv,0,0);
  pwrOutAt.fill(Infinity);pwrEmp.fill(0);syncPowerMap(0);
  groundTex.needsUpdate=true;emissiveTex.needsUpdate=true;nightLightTex.needsUpdate=true;
 }
 resetGroundMaps();

 function paintAshDeposit(cx,cz,R,isNuke=false,alpha=.12){
  const gx=wxToG(cx),gz=wzToG(cz),gr=max(4,R/WORLD*GSIZE);
  liveCtx.save();
  const ag=liveCtx.createRadialGradient(gx,gz,0,gx,gz,gr);
  ag.addColorStop(0,isNuke?`rgba(104,112,96,${alpha})`:`rgba(116,112,108,${alpha})`);
  ag.addColorStop(.65,isNuke?`rgba(86,92,80,${alpha*.55})`:`rgba(94,90,86,${alpha*.55})`);
  ag.addColorStop(1,'rgba(0,0,0,0)');
  liveCtx.fillStyle=ag;liveCtx.beginPath();liveCtx.arc(gx,gz,gr,0,TAU);liveCtx.fill();
  liveCtx.restore();
  groundTex.needsUpdate=true;
 }
 function paintScorchGround(cx,cz,R){
  const gx=wxToG(cx),gz=wzToG(cz),gr=max(2.5,R/WORLD*GSIZE);
  liveCtx.save();
  const sg=liveCtx.createRadialGradient(gx,gz,0,gx,gz,gr);
  sg.addColorStop(0,'rgba(26,20,16,.52)');sg.addColorStop(.65,'rgba(44,32,22,.26)');sg.addColorStop(1,'rgba(0,0,0,0)');
  liveCtx.fillStyle=sg;liveCtx.beginPath();liveCtx.arc(gx,gz,gr,0,TAU);liveCtx.fill();
  liveCtx.restore();
  groundTex.needsUpdate=true;
 }

 function paintCraterGround(cx,cz,R,isNuke=false){
  const gx=wxToG(cx),gz=wzToG(cz),gr=R/WORLD*GSIZE;
  liveCtx.save();
  const halo=liveCtx.createRadialGradient(gx,gz,gr*.2,gx,gz,gr*(isNuke?3.6:2.8));
  if(isNuke){
   // Nuclear trinitite glass & scorched thermal blast ring!
   halo.addColorStop(0,'rgba(18,22,16,.98)');halo.addColorStop(.28,'rgba(36,42,30,.94)');
   halo.addColorStop(.58,'rgba(28,24,22,.78)');halo.addColorStop(1,'rgba(28,24,22,0)');
  }else{
   halo.addColorStop(0,'rgba(12,9,8,.98)');halo.addColorStop(.36,'rgba(28,22,18,.94)');
   halo.addColorStop(.68,'rgba(54,44,36,.62)');halo.addColorStop(1,'rgba(54,44,36,0)');
  }
  liveCtx.fillStyle=halo;liveCtx.beginPath();liveCtx.arc(gx,gz,gr*(isNuke?3.6:2.8),0,TAU);liveCtx.fill();
  for(let i=0;i<26;i++){
   const ang=i*TAU/26+noise2(cx+i,cz-i)*.26,len=gr*(1.6+noise2(i*3.1,cx)*1.4);
   const g2=liveCtx.createLinearGradient(gx+cos(ang)*gr*.5,gz+sin(ang)*gr*.5,gx+cos(ang)*len,gz+sin(ang)*len);
   g2.addColorStop(0,isNuke?'rgba(70,88,60,.62)':'rgba(82,68,54,.82)');g2.addColorStop(1,'rgba(0,0,0,0)');
   liveCtx.strokeStyle=g2;liveCtx.lineWidth=max(1.4,gr*.15);
   liveCtx.beginPath();liveCtx.moveTo(gx+cos(ang)*gr*.5,gz+sin(ang)*gr*.5);liveCtx.lineTo(gx+cos(ang)*len,gz+sin(ang)*len);liveCtx.stroke();
  }
  liveCtx.strokeStyle=isNuke?'rgba(116,138,104,.55)':'rgba(96,84,72,.72)';liveCtx.lineWidth=max(1.8,gr*.18);
  liveCtx.beginPath();liveCtx.arc(gx,gz,gr*1.03,0,TAU);liveCtx.stroke();
  liveCtx.restore();
  groundTex.needsUpdate=true;

  const ex=wxToE(cx),ez=wzToE(cz),er=R/WORLD*ESIZE;
  emCtx.save();
  const eg=emCtx.createRadialGradient(ex,ez,0,ex,ez,er*(isNuke?1.55:1.15));
  if(isNuke){
   eg.addColorStop(0,'rgba(235,255,210,1)');eg.addColorStop(.32,'rgba(255,168,56,.94)');
   eg.addColorStop(.68,'rgba(128,215,92,.48)');eg.addColorStop(1,'rgba(0,0,0,0)');
  }else{
   eg.addColorStop(0,'rgba(255,232,145,1)');eg.addColorStop(.38,'rgba(255,102,24,.95)');
   eg.addColorStop(.75,'rgba(155,28,8,.58)');eg.addColorStop(1,'rgba(0,0,0,0)');
  }
  emCtx.fillStyle=eg;emCtx.beginPath();emCtx.arc(ex,ez,er*(isNuke?1.55:1.15),0,TAU);emCtx.fill();
  emCtx.restore();
  emissiveTex.needsUpdate=true;
 }

 function paintFaultSegment(x0,z0,x1,z1,width){
  liveCtx.save();
  liveCtx.strokeStyle='rgba(22,16,12,.92)';liveCtx.lineWidth=max(1.8,width/WORLD*GSIZE);
  liveCtx.beginPath();liveCtx.moveTo(wxToG(x0),wzToG(z0));liveCtx.lineTo(wxToG(x1),wzToG(z1));liveCtx.stroke();
  liveCtx.strokeStyle='rgba(118,104,88,.45)';liveCtx.lineWidth=max(3.6,width*2.2/WORLD*GSIZE);
  liveCtx.beginPath();liveCtx.moveTo(wxToG(x0),wzToG(z0));liveCtx.lineTo(wxToG(x1),wzToG(z1));liveCtx.stroke();
  liveCtx.restore();
  groundTex.needsUpdate=true;
 }

 function paintVolcanoGround(cx,cz,R){
  const gx=wxToG(cx),gz=wzToG(cz),gr=R/WORLD*GSIZE;
  liveCtx.save();
  const vg=liveCtx.createRadialGradient(gx,gz,gr*.15,gx,gz,gr*1.9);
  vg.addColorStop(0,'rgba(36,24,22,.96)');vg.addColorStop(.5,'rgba(44,38,36,.88)');
  vg.addColorStop(.82,'rgba(64,58,54,.48)');vg.addColorStop(1,'rgba(64,58,54,0)');
  liveCtx.fillStyle=vg;liveCtx.beginPath();liveCtx.arc(gx,gz,gr*1.9,0,TAU);liveCtx.fill();
  liveCtx.restore();
  groundTex.needsUpdate=true;
  refreshVolcanoEmissive(cx,cz,R);
 }

 function refreshVolcanoEmissive(cx,cz,R){
  const ex=wxToE(cx),ez=wzToE(cz),er=R/WORLD*ESIZE;
  emCtx.save();
  const eg=emCtx.createRadialGradient(ex,ez,0,ex,ez,er*.25);
  eg.addColorStop(0,'rgba(255,218,98,1)');eg.addColorStop(.52,'rgba(255,72,16,.88)');eg.addColorStop(1,'rgba(0,0,0,0)');
  emCtx.fillStyle=eg;emCtx.beginPath();emCtx.arc(ex,ez,er*.25,0,TAU);emCtx.fill();
  emCtx.restore();
  emissiveTex.needsUpdate=true;
 }

 let coolAcc=0;
 function coolGroundEmissive(dt){
  coolAcc+=dt;if(coolAcc<.38)return;coolAcc=0;
  emCtx.fillStyle='rgba(0,0,0,.036)';emCtx.fillRect(0,0,ESIZE,ESIZE);
  // Keep persistent active volcano calderas permanently glowing!
  for(const v of volcanoes)refreshVolcanoEmissive(v.x,v.z,v.R);
  emissiveTex.needsUpdate=true;
 }

 // ==========================================================================
 // 3. EAST ASIA OCEAN-WIDE TSUNAMI SHADER & CONTINUOUS 3D FLOOD MESH
 // ==========================================================================
 const DEPTH_N=288,depthData=new Uint8Array(DEPTH_N*DEPTH_N*4);
 const depthTex=keep(new T.DataTexture(depthData,DEPTH_N,DEPTH_N,T.RGBAFormat));
 depthTex.minFilter=depthTex.magFilter=T.LinearFilter;
 function refreshOceanDepthMap(){
  for(let j=0;j<DEPTH_N;j++){
   const z=-HALF+(j+.5)/DEPTH_N*WORLD;
   for(let i=0;i<DEPTH_N;i++){
    const x=-HALF+(i+.5)/DEPTH_N*WORLD;
    const h=terrainAt(x,z);
    const k=(j*DEPTH_N+i)*4;
    depthData[k]=clamp(round((h+28)/42*255),0,255);
    depthData[k+1]=depthData[k+2]=0;depthData[k+3]=255;
   }
  }
  depthTex.needsUpdate=true;
 }
 refreshOceanDepthMap();

 const uWaveA=[new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4()];
 const uWaveB=[new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4()];

 const seaMat=keep(new T.ShaderMaterial({
  uniforms:{
   clock:{value:0},deep:{value:new T.Color(0x061f38)},shore:{value:new T.Color(0x1f6d80)},
   skyCol:{value:new T.Color(0xbcd8ec)},sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},
   sunCol:{value:new T.Color(0xfff0cc)},waves:{value:detail},depthMap:{value:depthTex},
   ash:{value:0},uWaveA:{value:uWaveA},uWaveB:{value:uWaveB}
  },
  vertexShader:`varying vec3 vWorld;varying float vCrest;varying float vSlope;varying float vDrawback;
   uniform float clock;uniform sampler2D depthMap;uniform vec4 uWaveA[6],uWaveB[6];
   void main(){
    vec4 wp=modelMatrix*vec4(position,1.);
    vec2 q=wp.xz;
    vec2 duv=clamp((q+${HALF.toFixed(1)})/${WORLD.toFixed(1)},0.,1.);
    float bedH=texture2D(depthMap,duv).r*42.-28.;
    float waterD=max(.2,-bedH);
    float shoal=mix(2.6,.62,smoothstep(2.,24.,waterD));
    float swell=sin(q.x*.012+clock*1.05)*.22+cos(q.y*.015-clock*.88)*.18;
    float wY=swell,crest=0.,slp=0.,drawB=0.;
    for(int i=0;i<6;i++){
     float amp=uWaveA[i].y;
     if(amp<.01)continue;
     if(bedH>=0.)continue;
     {
      float dist=length(q-uWaveB[i].xy);
      float front=uWaveA[i].x;
      float d=dist-front;
      float atten=clamp(1.-front/2400.,0.,1.);
      float ring1=exp(-pow(abs(d)/34.,2.))*amp*4.2*shoal*atten;
      float ring2=exp(-pow(abs(d+110.)/38.,2.))*amp*2.3*shoal*atten*smoothstep(120.,240.,front);
      // Pre-arrival coastal drawback: sea recedes sharply ahead of tsunami front!
      float dbEnv=exp(-pow(abs(d-64.)/38.,2.))*mix(1.75,.82,smoothstep(1.5,16.,waterD))*amp*atten;
      float trough=-2.15*dbEnv;
      wY+=ring1+ring2+trough;
      crest=max(crest,clamp((ring1+ring2)*.14,0.,1.));
      slp=max(slp,clamp((ring1*.16+ring2*.1),0.,1.));
      drawB=max(drawB,clamp(dbEnv*.42*smoothstep(9.,1.,waterD),0.,1.));
     }
    }
    wp.y+=wY;vWorld=wp.xyz;vCrest=crest;vSlope=slp;vDrawback=drawB;
    gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:`varying vec3 vWorld;varying float vCrest;varying float vSlope;varying float vDrawback;
   uniform sampler2D waves,depthMap;uniform float clock,ash;uniform vec3 deep,shore,skyCol,sunDir,sunCol;
   void main(){
    vec2 q=vWorld.xz;
    vec2 duv=clamp((q+${HALF.toFixed(1)})/${WORLD.toFixed(1)},0.,1.);
    float bedH=texture2D(depthMap,duv).r*42.-28.;
    if(bedH>=0.&&vWorld.y>.4)discard;
    float waterD=max(0.,vWorld.y-bedH);
    float t=clock*.012;
    vec3 a=texture2D(waves,q*vec2(.0024,.0038)+vec2(t,t*.5)).rgb;
    vec3 b=texture2D(waves,q.yx*vec2(.008,.006)-vec2(t*1.1,t*.4)).rgb;
    vec3 c=texture2D(waves,q*vec2(.022,.019)+vec2(-t*.55,t*.85)).rgb;
    vec2 n=(a.rg+b.gr-1.)*.22+(c.rg-.5)*.1;
    vec3 normal=normalize(vec3(n.x,1.,n.y));
    vec3 eye=normalize(cameraPosition-vWorld);
    float fresnel=pow(1.-max(0.,dot(normal,eye)),3.5);
    float spec=max(0.,dot(reflect(-eye,normal),sunDir));
    float shallow=1.-smoothstep(0.,14.,waterD);
    float abyss=smoothstep(16.,26.,waterD);
    vec3 col=mix(deep,shore,shallow*(.75+.25*a.r));
    col=mix(col,vec3(.02,.08,.18),abyss*.55);
    col=mix(col,vec3(.07,.35,.44),vCrest*.68);
    // Expose wet darkened seabed silt/sand & draining foam streaks during pre-tsunami drawback!
    float exposed=clamp(vDrawback*smoothstep(2.8,.15,waterD),0.,1.);
    col=mix(col,vec3(.23,.20,.16)*(.75+.4*a.r),exposed*.82);
    col=mix(col,skyCol*.92,fresnel*.65*(1.-exposed*.65));
    col+=sunCol*(.34*pow(spec,40.)+1.7*pow(spec,210.))*(1.-ash*.7);
    float surf=smoothstep(2.0,.08,waterD)*(.45+.55*sin(waterD*3.6-clock*3.2+a.r*5.));
    float waveFoam=smoothstep(.28,.9,vSlope*(.75+.55*b.g)+vCrest*.36*a.g)+exposed*smoothstep(.45,.88,b.r)*.45;
    col=mix(col,vec3(.88,.94,.96),clamp(surf*(.42+.35*b.g)+waveFoam*.9,0.,.92));
    float dist=length(q);
    vec3 fogC=mix(skyCol,vec3(.22,.19,.18),ash*.75);
    col=mix(col,fogC,smoothstep(4500.,10800.,dist));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 const water=new T.Mesh(keep(new T.PlaneGeometry(5800*S,5800*S,288,288)),seaMat);
 water.rotation.x=-PI/2;water.position.y=0;scene.add(water);
 // Seamless Eurasian continental horizon skirt extending west (China) & north (Siberia/Manchuria)
 const skirtMat=keep(new T.MeshStandardMaterial({color:0x3f5e39,roughness:.96,metalness:0}));
 const westSkirt=new T.Mesh(keep(new T.PlaneGeometry(2400*S,5600*S)),skirtMat);
 westSkirt.rotation.x=-PI/2;westSkirt.position.set(-HALF-1200*S+8,1.4,0);
 const northSkirt=new T.Mesh(keep(new T.PlaneGeometry(3900*S,2400*S)),skirtMat);
 northSkirt.rotation.x=-PI/2;northSkirt.position.set(-1400*S,1.4,-HALF-1200*S+8);
 scene.add(westSkirt,northSkirt);

 // East Asia wide continuous 3D flood mesh with muddy inland turbidity (aMud)!
 const FN=184,F_MIN=-920*S,F_MAX=920*S,F_SPAN=F_MAX-F_MIN,F_CELL=F_SPAN/(FN-1);
 const waterDepth=new Float32Array(FN*FN),nextDepth=new Float32Array(FN*FN);
 const waterMud=new Float32Array(FN*FN),nextMud=new Float32Array(FN*FN);
 const permeability=new Float32Array(FN*FN).fill(1);
 const floodGeo=keep(new T.PlaneGeometry(F_SPAN,F_SPAN,FN-1,FN-1));
 floodGeo.rotateX(-PI/2);
 const fPos=floodGeo.attributes.position;
 const fDepthAttr=new T.BufferAttribute(new Float32Array(FN*FN),1);
 const fMudAttr=new T.BufferAttribute(new Float32Array(FN*FN),1);
 floodGeo.setAttribute('aDepth',fDepthAttr);
 floodGeo.setAttribute('aMud',fMudAttr);
 const floodMat=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{clock:{value:0},waves:{value:detail},sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},skyCol:{value:new T.Color(0xbcd8ec)}},
  vertexShader:`attribute float aDepth;attribute float aMud;varying float vDepth;varying float vMud;varying vec3 vW;
   void main(){vDepth=aDepth;vMud=aMud;vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
  fragmentShader:`varying float vDepth;varying float vMud;varying vec3 vW;
   uniform sampler2D waves;uniform float clock;uniform vec3 sunDir,skyCol;
   void main(){
    if(vDepth<.06)discard;
    vec2 uv1=vW.xz*.012+vec2(clock*.045,-clock*.03);
    vec2 uv2=vW.xz*.035-vec2(clock*.03,clock*.05);
    vec3 w1=texture2D(waves,uv1).rgb,w2=texture2D(waves,uv2).rgb;
    float edge=smoothstep(.06,.45,vDepth);
    vec3 clearSurge=mix(vec3(.14,.30,.34),vec3(.06,.17,.25),clamp(vDepth*.3,0.,1.));
    vec3 muddySurge=mix(vec3(.36,.28,.19),vec3(.23,.17,.12),clamp(vDepth*.32+w1.r*.25,0.,1.));
    vec3 col=mix(clearSurge,muddySurge,clamp(vMud*(.78+.3*w2.b),0.,.94));
    vec3 eye=normalize(cameraPosition-vW);
    vec3 n=normalize(vec3((w1.r-.5)*.3,1.,(w2.g-.5)*.3));
    col=mix(col,skyCol*.52,pow(1.-max(0.,dot(n,eye)),3.)*(.48-vMud*.16));
    col+=vec3(.9,.95,1.)*pow(max(0.,dot(reflect(-eye,n),sunDir)),48.)*(.45-vMud*.18);
    float foam=(1.-edge)*.72+smoothstep(.70,.95,w1.g*w2.r*1.65)*.46;
    vec3 foamCol=mix(vec3(.86,.91,.93),vec3(.76,.70,.61),vMud*.68);
    col=mix(col,foamCol,clamp(foam,0.,.8));
    gl_FragColor=vec4(col,clamp(.70+vDepth*.18+vMud*.08,0.,.95)*edge);
    #include <colorspace_fragment>
   }`
 }));
 const floodMesh=new T.Mesh(floodGeo,floodMat);
 floodMesh.visible=false;floodMesh.frustumCulled=false;scene.add(floodMesh);

 // 3D Real-Time Synoptic Satellite Atmospheric Cloud Layer (drifts smoothly across East Asia, fades cleanly on close-up!)
 const atmoCloudMat=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{clock:{value:0},noiseMap:{value:detail},alpha:{value:.38},tintCol:{value:new T.Color(0xf2f7fc)}},
  vertexShader:`varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
  fragmentShader:`varying vec2 vUv;varying vec3 vW;uniform float clock,alpha;uniform sampler2D noiseMap;uniform vec3 tintCol;
   void main(){
    if(alpha<.01)discard;
    vec2 p=vW.xz*.00024;
    vec3 n1=texture2D(noiseMap,p+vec2(-clock*.0032,clock*.0009)).rgb;
    vec3 n2=texture2D(noiseMap,p*2.6+vec2(-clock*.0054,-clock*.0014)+n1.rg*.16).rgb;
    float band=.5+.5*sin(vW.z*.0013+n1.r*3.4-clock*.04);
    float c=smoothstep(.46,.86,n1.r*.58+n2.g*.42+band*.18-.12);
    float rim=smoothstep(0.,.16,vUv.x)*smoothstep(1.,.84,vUv.x)*smoothstep(0.,.16,vUv.y)*smoothstep(1.,.84,vUv.y);
    gl_FragColor=vec4(tintCol*(.84+.22*n2.r),c*rim*alpha);
    #include <colorspace_fragment>
   }`
 }));
 const atmoCloudMesh=new T.Mesh(keep(new T.PlaneGeometry(WORLD*1.28,WORLD*1.28,1,1)),atmoCloudMat);
 atmoCloudMesh.rotation.x=-PI/2;atmoCloudMesh.position.y=152;atmoCloudMesh.renderOrder=2;
 scene.add(atmoCloudMesh);

 // 3D Super Typhoon Spiral Cloud Deck & Towering Eyewall Shader Pool
 const tyGeo=keep(new T.PlaneGeometry(1,1,32,32));tyGeo.rotateX(-PI/2);
 const typhoonVortices=Array.from({length:3},()=>{
  const mat=keep(new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{clock:{value:0},noiseMap:{value:detail},alpha:{value:0},fire:{value:0},tintCol:{value:new T.Color(0xeaf3fa)}},
   vertexShader:`varying vec2 vP;varying float vH;uniform float clock;
    void main(){
     vP=position.xz*2.;
     float r=length(vP);
     float wall=smoothstep(.08,.22,r)*(1.-smoothstep(.24,.95,r));
     float dome=wall*26.+smoothstep(1.,.18,r)*9.;
     vH=wall;
     vec3 pos=position+vec3(0.,dome,0.);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
    }`,
   fragmentShader:`varying vec2 vP;varying float vH;uniform float clock,alpha,fire;uniform sampler2D noiseMap;uniform vec3 tintCol;
    void main(){
     float r=length(vP);
     if(r>1.||r<.085)discard;
     float ang=atan(vP.y,vP.x);
     // Counter-clockwise Northern Hemisphere Coriolis spiral arms!
     float spin=ang+log(max(.08,r))*3.4-clock*3.1;
     float arms=.5+.5*cos(spin*3.);
     float arms2=.5+.5*sin(spin*5.+r*6.-clock*2.2);
     vec2 nuv=vec2(spin*.16,r*.65-clock*.08);
     vec3 nz=texture2D(noiseMap,nuv).rgb;
     float eyeClear=smoothstep(.09,.20,r);
     float outerFade=1.-smoothstep(.58,1.,r);
     float density=clamp((.36+arms*.44+arms2*.24)*(.65+.55*nz.r),0.,1.)*eyeClear*outerFade;
     float eyeWall=smoothstep(.12,.21,r)*(1.-smoothstep(.22,.38,r));
     density=clamp(density+eyeWall*.52,0.,1.);
     vec3 baseC=mix(tintCol*.68,tintCol*1.08,clamp(vH*.7+arms*.35+.15*nz.g,0.,1.));
     vec3 fireC=mix(vec3(.32,.18,.14),vec3(1.,.44,.12),clamp(eyeWall*1.3+arms*.4,0.,1.));
     vec3 col=mix(baseC,fireC,clamp(fire*(eyeWall*1.2+.35),0.,1.));
     gl_FragColor=vec4(col,clamp(density*alpha*.92,0.,.94));
     #include <colorspace_fragment>
    }`
  }));
  const m=new T.Mesh(tyGeo,mat);m.visible=false;m.frustumCulled=false;m.renderOrder=3;scene.add(m);return m
 });

 // ==========================================================================
 // 4. SINGLE-INSTANCE PBR BUILDING SHADERS (WITH REAL-TIME POWER BLACKOUT), LANDMARKS & EFFECTS
 // ==========================================================================
 const cube=keep(new T.BoxGeometry()),rock=keep(new T.DodecahedronGeometry(.5,0));
 const canopy=keep(new T.IcosahedronGeometry(.55,0));
 const cyl=keep(new T.CylinderGeometry(.5,.5,1,16));
 const matte=keep(new T.MeshStandardMaterial({roughness:.88,metalness:.04}));
 const metal=keep(new T.MeshStandardMaterial({roughness:.42,metalness:.55,envMap:skyEnv,envMapIntensity:.75}));
 const bright=keep(new T.MeshBasicMaterial());
 const dummy=new T.Object3D(),tint=new T.Color(),batches=[];

 function batch(shape,paint,n,cast=true){
  const mesh=keep(new T.InstancedMesh(shape,paint,n));
  mesh.frustumCulled=false;scene.add(mesh);mesh.count=0;
  mesh.receiveShadow=!paint.transparent&&paint!==bright;
  mesh.castShadow=cast&&mesh.receiveShadow;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const put=(x,y,z,w,h,d,col,rx=0,ry=0,rz=0)=>{
   if(mesh.count>=n)return;
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
   mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count++,tint.set(col))
  };
  batches.push(mesh);return put
 }

 const wallMats=[];
 function createFacadeBatch(style){
  const colTex=texture(512,512,g=>{
   const cols=style===0?12:style===1?8:style===2?8:6;
   const rows=style===3?4:6,pw=512/cols,ph=512/rows;
   g.fillStyle=['#4c6477','#d9d3c8','#bfb7aa','#6e777f'][style];
   g.fillRect(0,0,512,512);
   for(let r=0;r<rows;r++){
    const y=r*ph;
    g.fillStyle=['#2c4152','#9c968c','#8e867a','#4e565e'][style];
    g.fillRect(0,y+ph-9,512,9);
    for(let c=0;c<cols;c++){
     const x=c*pw,pad=style===0?2.5:style===1?6:style===2?5:7;
     const wh=style===3?ph*.46:ph*.72,wy=style===3?y+14:y+8;
     const grad=g.createLinearGradient(0,wy,0,wy+wh);
     if(style===0){grad.addColorStop(0,'#cce6f8');grad.addColorStop(.45,'#6b9db9');grad.addColorStop(1,'#315169')}
     else if(style===1){grad.addColorStop(0,'#a6bfd1');grad.addColorStop(.55,'#4c667a');grad.addColorStop(1,'#273847')}
     else if(style===2){grad.addColorStop(0,'#9ab4c4');grad.addColorStop(.65,'#405666');grad.addColorStop(1,'#25333d')}
     else{grad.addColorStop(0,'#718491');grad.addColorStop(1,'#38454f')}
     g.fillStyle='#24313d';g.fillRect(x+pad-1.5,wy-1.5,pw-pad*2+3,wh+3);
     g.fillStyle=grad;g.fillRect(x+pad,wy,pw-pad*2,wh);
     if((c*7+r*13+style)%5===0){g.fillStyle='rgba(235,248,255,.26)';g.fillRect(x+pad+1,wy+1,pw-pad*2-2,wh*.45)}
     if(style===2){g.fillStyle='#d2cbc0';g.fillRect(x+2,wy+wh-13,pw-4,13);g.fillStyle='#ece6da';g.fillRect(x+2,wy+wh-13,pw-4,3)}
    }
   }
  });
  colTex.wrapS=colTex.wrapT=T.RepeatWrapping;

  const emTex=texture(512,512,g=>{
   g.fillStyle='#000';g.fillRect(0,0,512,512);
   const cols=style===0?12:style===1?8:style===2?8:6;
   const rows=style===3?4:6,pw=512/cols,ph=512/rows;
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const hVal=((c*29+r*47+style*19)^(c*7+r*11))&31;
    if(hVal>7)continue;
    const pad=style===0?3:style===1?7:6,wy=r*ph+10,wh=style===3?ph*.4:ph*.64;
    g.fillStyle=hVal<3?'#ffdca0':hVal<5?'#ffb868':hVal<7?'#fff0d4':'#c8e6ff';
    g.fillRect(c*pw+pad,wy,pw-pad*2,wh);
   }
  });
  emTex.wrapS=emTex.wrapT=T.RepeatWrapping;

  const mat=keep(new T.MeshStandardMaterial({
   map:colTex,emissiveMap:emTex,emissive:0xffffff,emissiveIntensity:0,
   envMap:style===0?skyEnv:null,envMapIntensity:style===0?.95:0,
   roughness:style===0?.26:style===1?.64:style===2?.76:.52,
   metalness:style===0?.3:style===1?.1:style===2?.04:.3
  }));
  mat.onBeforeCompile=sh=>{
   sh.uniforms.uPowerMap={value:powerTex};
   sh.vertexShader='varying vec2 vPwrUv;\n'+sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vPwrUv=vec2(.5);
    #ifdef USE_INSTANCING
     vPwrUv=clamp((instanceMatrix[3].xz+${HALF.toFixed(1)})/${WORLD.toFixed(1)},0.,1.);
     vec3 bSc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     float isRoof=step(.5,abs(normal.y));
     float faceW=abs(normal.x)>.5?bSc.z:bSc.x;
     vec2 bTile=mix(vec2(max(.25,faceW*.18),max(.25,bSc.y*.105)),vec2(.012,.012),isRoof);
     vec2 bOff=mix(vec2(fract(instanceMatrix[3].x*.073),fract(instanceMatrix[3].z*.091)),vec2(0.),isRoof);
     #ifdef USE_MAP
      vMapUv=uv*bTile;
     #endif
     #ifdef USE_EMISSIVEMAP
      vEmissiveMapUv=uv*bTile+bOff;
     #endif
    #endif`);
   sh.fragmentShader='varying vec2 vPwrUv;\nuniform sampler2D uPowerMap;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance*=texture2D(uPowerMap,vPwrUv).r;`);
  };
  wallMats.push(mat);
  return batch(cube,mat,3600)
 }

 const staticBox=batch(cube,matte,4000);
 const staticMetal=batch(cube,metal,3000);
 const staticTree=batch(canopy,matte,3600,false);
 const staticCount=batches.length;

 const walls=[0,1,2,3].map(createFacadeBatch);
 const tankBatch=batch(cyl,metal,400);
 const box=batch(cube,matte,12500);
 const metalDyn=batch(cube,metal,2000);
 const stone=batch(rock,matte,3000);
 const light=batch(cube,bright,4600,false);
 const magma=batch(rock,bright,3200,false);

 const glowMap=texture(128,128,g=>{
  const grad=g.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#ffffff');grad.addColorStop(.18,'#ffea9e');grad.addColorStop(.48,'#ff8c2c88');grad.addColorStop(1,'#ff440000');
  g.fillStyle=grad;g.fillRect(0,0,128,128)
 });
 const billowMap=texture(256,256,g=>{
  const img=g.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const k=4*(y*256+x),dx=(x-128)/120,dy=(y-128)/120,r=hypot(dx,dy);
   const n=fbm(x/42+14,y/42+28,4),density=clamp(1.06-r+(n-.48)*.85,0,1);
   const shade=clamp(128+95*n-dy*48,28,255);
   img.data[k]=img.data[k+1]=img.data[k+2]=shade;
   img.data[k+3]=clamp(density*pow(clamp(1-r,0,1),.42)*255,0,255);
  }
  g.putImageData(img,0,0)
 });
 function sprite(tex,add,cap){
  const emit=batch(keep(new T.PlaneGeometry()),keep(new T.MeshBasicMaterial({
   map:tex,transparent:true,blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:false
  })),cap,false);
  return (x,y,z,r,color)=>emit(x,y,z,r,r,1,color,camera.rotation.x,camera.rotation.y,camera.rotation.z)
 }
 const smoke=sprite(billowMap,false,2600),glow=sprite(glowMap,true,1200);

 // 3D Shockwave, Wilson Condensation & Nuclear Fireball Domes
 const domeGeo=keep(new T.SphereGeometry(1,36,18,0,TAU,0,PI*.52));
 const shockDomes=Array.from({length:12},()=>{
  const mat=keep(new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{col:{value:new T.Color(0xfff1dc)},alpha:{value:0}},
   vertexShader:`varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec3 vN,vV;uniform vec3 col;uniform float alpha;
    void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);gl_FragColor=vec4(col,clamp((.14+f*1.15)*alpha,0.,.96));}`
  }));
  const m=new T.Mesh(domeGeo,mat);m.visible=false;m.frustumCulled=false;scene.add(m);return m
 });

 // Full 3D incandescent nuclear plasma fireball spheres
 const fbGeo=keep(new T.SphereGeometry(1,28,20));
 const fireballs=Array.from({length:4},()=>{
  const mat=keep(new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{colA:{value:new T.Color(0xffffff)},colB:{value:new T.Color(0xff5212)},alpha:{value:0},clock:{value:0}},
   vertexShader:`varying vec3 vN,vV,vP;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec3 vN,vV,vP;uniform vec3 colA,colB;uniform float alpha,clock;
    void main(){
     float core=pow(max(0.,dot(normalize(vN),normalize(vV))),.75);
     float turb=.5+.5*sin(vP.x*9.+clock*12.)*cos(vP.y*8.-clock*9.)*sin(vP.z*9.+clock*10.);
     vec3 c=mix(colB,colA,clamp(core*.85+turb*.3,0.,1.));
     gl_FragColor=vec4(c,clamp(alpha*(.72+core*.35),0.,1.));
    }`
  }));
  const m=new T.Mesh(fbGeo,mat);m.visible=false;m.frustumCulled=false;scene.add(m);return m
 });

 const ringGeo=keep(new T.RingGeometry(.88,1,64));ringGeo.rotateX(-PI/2);
 const shockRings=Array.from({length:18},()=>{
  const mat=keep(new T.MeshBasicMaterial({color:0xffd8a8,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
  const m=new T.Mesh(ringGeo,mat);m.visible=false;m.frustumCulled=false;scene.add(m);return m
 });

 // ==========================================================================
 // 5. HIGH-DETAIL 3D ORBITAL ASTEROID & PLASMA BOW-SHOCK MESHES
 // ==========================================================================
 const astGeo=keep(new T.IcosahedronGeometry(1,4));
 {
  const ap=astGeo.attributes.position,v=new T.Vector3();
  for(let i=0;i<ap.count;i++){
   v.fromBufferAttribute(ap,i);
   const n=fbm(v.x*2.6+3,v.y*2.6+7,4)+noise2(v.z*4.2,v.x*4.2)*.38;
   const cr=max(0,.22-hypot(v.x-.45,v.y-.3,v.z-.5))*1.35;
   v.multiplyScalar(.72+n*.48-cr);
   ap.setXYZ(i,v.x,v.y,v.z);
  }
  astGeo.computeVertexNormals();
 }
 const astRockTex=texture(512,512,g=>{
  const im=g.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const f=fbm(x/42+5,y/42+11,5),f2=noise2(x/8,y/8),v=clamp(28+f*72+(f2-.5)*34,14,135);
   const k=(y*512+x)*4;
   im.data[k]=v*1.06;im.data[k+1]=v*.95;im.data[k+2]=v*.86;im.data[k+3]=255;
  }
  g.putImageData(im,0,0);
  for(let i=0;i<36;i++){
   const cx=nSample()*512,cy=nSample()*512,r=6+nSample()*26;
   const gr=g.createRadialGradient(cx,cy,r*.15,cx,cy,r);
   gr.addColorStop(0,'rgba(12,10,9,.72)');gr.addColorStop(.78,'rgba(24,20,18,.35)');
   gr.addColorStop(.92,'rgba(115,102,92,.38)');gr.addColorStop(1,'rgba(0,0,0,0)');
   g.fillStyle=gr;g.beginPath();g.arc(cx,cy,r,0,TAU);g.fill();
  }
 });
 const astCrackTex=texture(256,256,g=>{
  g.fillStyle='#000';g.fillRect(0,0,256,256);
  g.strokeStyle='#ff7c24';g.lineWidth=2.5;
  for(let i=0;i<18;i++){
   let x=nSample()*256,y=nSample()*256;g.beginPath();g.moveTo(x,y);
   for(let s=0;s<6;s++){x+=(nSample()-.5)*44;y+=(nSample()-.5)*44;g.lineTo(x,y)}
   g.stroke();
  }
 });
 const astMat=keep(new T.MeshStandardMaterial({
  map:astRockTex,roughness:.94,metalness:.18,emissive:0xff6a1c,emissiveMap:astCrackTex,emissiveIntensity:0
 }));
 const asteroidMesh=new T.Mesh(astGeo,astMat);
 asteroidMesh.visible=false;asteroidMesh.frustumCulled=false;scene.add(asteroidMesh);

 const bowGeo=keep(new T.SphereGeometry(1.38,28,18,0,TAU,0,PI*.64));
 const bowMat=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  uniforms:{heat:{value:0},clock:{value:0}},
  vertexShader:`varying vec3 vN,vV,vP;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 vN,vV,vP;uniform float heat,clock;
   void main(){
    float tip=smoothstep(-.2,.98,vP.y);
    float edge=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6);
    float fl=.85+.15*sin(vP.x*16.+clock*38.)*cos(vP.z*14.-clock*29.);
    vec3 col=mix(vec3(1.,.28,.04),vec3(1.,.96,.82),pow(tip,1.8));
    gl_FragColor=vec4(col,clamp((tip*.75+edge*.55)*heat*fl,0.,1.));
   }`
 }));
 const bowShockMesh=new T.Mesh(bowGeo,bowMat);
 bowShockMesh.visible=false;bowShockMesh.frustumCulled=false;scene.add(bowShockMesh);

 const cloudDeck=[];
 for(let i=0;i<42;i++)cloudDeck.push({x:(nSample()-.5)*1400*S,y:210+nSample()*75,z:(nSample()-.5)*1400*S,r:82+nSample()*88});

 // ==========================================================================
 // 6. POPULATE 1,700+ EAST ASIA BUILDINGS, LANDMARKS, BRIDGES, 48 SHIPS & LABELS
 // ==========================================================================
 const buildings=[],bridgeSpans=[],cars=[],ships=[],events=[],particles=[],ejecta=[],craters=[],cracks=[],lava=[],volcanoes=[];
 const forestGroves=[],dustSurges=[],falloutPlumes=[],delayedBooms=[],planes=[],trains=[];
 let cSeed=4721;
 const cityRnd=()=>((cSeed=cSeed*16807%2147483647)/2147483647);

 // Iconic East Asian Landmarks (scaled to 6600x6600 with grand skyscraper heights!)
 // Seoul: 3-tier Lotte-style spire, Yeouido twins, Namsan Tower
 buildings.push({x:24,z:8,x0:24,z0:8,w:7.2,d:7.2,h:46,col:0xd6e9f6,style:0,landmark:true,spire:true,tank:false});
 buildings.push({x:-16,z:4,x0:-16,z0:4,w:5.6,d:5.6,h:34,col:0xc4dced,style:0,landmark:true,spire:false,tank:false});
 buildings.push({x:-6,z:8,x0:-6,z0:8,w:5.4,d:5.4,h:30,col:0xd9e6f0,style:0,landmark:true,spire:false,tank:false});
 buildings.push({x:4,z:-8,x0:4,z0:-8,w:3.0,d:3.0,h:32,col:0xe4e8ec,style:0,landmark:true,namsan:true,tank:false});
 // Busan: Haeundae LCT waterfront spire
 buildings.push({x:104*S,z:144*S,x0:104*S,z0:144*S,w:6.4,d:6.4,h:38,col:0xcce2f2,style:0,landmark:true,spire:true,tank:false});
 // Pyongyang landmark
 buildings.push({x:-62*S,z:-90*S,x0:-62*S,z0:-90*S,w:6.4,d:6.4,h:32,col:0xbecbd6,style:0,landmark:true,spire:true,tank:false});
 // Tokyo: Skytree needle spire + Tokyo Tower + Shinjuku supertalls!
 buildings.push({x:618*S,z:102*S,x0:618*S,z0:102*S,w:3.4,d:3.4,h:52,col:0xe8f2fa,style:0,landmark:true,namsan:true,tank:false});
 buildings.push({x:606*S,z:110*S,x0:606*S,z0:110*S,w:3.0,d:3.0,h:36,col:0xe86442,style:0,landmark:true,namsan:true,tank:false});
 buildings.push({x:602*S,z:102*S,x0:602*S,z0:102*S,w:6.8,d:6.8,h:42,col:0xc8dff0,style:0,landmark:true,spire:true,tank:false});
 // Osaka Abeno Harukas
 buildings.push({x:410*S,z:168*S,x0:410*S,z0:168*S,w:6.2,d:6.2,h:38,col:0xd0e4f2,style:0,landmark:true,spire:true,tank:false});
 // Shanghai: Shanghai Tower + Oriental Pearl Tower!
 buildings.push({x:-258*S,z:376*S,x0:-258*S,z0:376*S,w:7.2,d:7.2,h:50,col:0xd2e8f8,style:0,landmark:true,spire:true,tank:false});
 buildings.push({x:-264*S,z:374*S,x0:-264*S,z0:374*S,w:3.4,d:3.4,h:42,col:0xe8b4c4,style:0,landmark:true,namsan:true,tank:false});
 // Beijing CBD CITIC spire
 buildings.push({x:-504*S,z:-144*S,x0:-504*S,z0:-144*S,w:7.0,d:7.0,h:46,col:0xc6d8e8,style:0,landmark:true,spire:true,tank:false});
 // Taipei 101 tapered spire
 buildings.push({x:-236*S,z:718*S,x0:-236*S,z0:718*S,w:6.6,d:6.6,h:46,col:0xbadad4,style:0,landmark:true,spire:true,tank:false});

 // Neighbouring metros share parcels and road edges. Prefer the closest
 // centre relative to its catchment, including the smaller satellite cities.
 const pitchU=14,parcels=new Map(),streets=[],greens=[],icons=buildings.slice();
 const ports=new Set(['인천','부산','울산','도쿄','오사카','후쿠오카','상하이','칭다오','다롄','톈진','블라디보스토크']);
 const palettes=[
  [0xb2cedf,0x8ab4c2,0xd4e2ec,0x93aac6,0xd4dfe8],
  [0xeadcc8,0xc7bfb2,0xb8bec2,0xd3b7a8,0xe2ddd4],
  [0xeee5d9,0xcbc0b0,0xbfb7ab,0xd4c8b8,0xe0d8cc],
  [0x9aa4aa,0xb0aba2,0x89949c]
 ];
 const pick=list=>list[floor(cityRnd()*list.length)];
 for(const city of CITIES){
  const [,cx,cz,r]=city,angle=cityRnd()*PI,c=cos(angle),s=sin(angle);
  const reach=2*r;
  for(let i=floor((cx-reach)/pitchU);i<=(cx+reach)/pitchU;i++)
   for(let j=floor((cz-reach)/pitchU);j<=(cz+reach)/pitchU;j++){
    const x=i*pitchU,z=j*pitchU,u=x-cx,v=z-cz;
    const dist=hypot((u*c+v*s)*.84,(v*c-u*s)*1.08)/r;
    const key=i+','+j;
    if(dist>1.46+.16*sin(i*.81+j*.63)+.12*cos(j*1.4)||dist>=(parcels.get(key)?.dist??Infinity))continue;
    parcels.set(key,{city,x,z,dist,i,j});
   }
 }
 const cityViews=new Map();
 for(const {city,x,z,dist,i,j} of parcels.values()){
  const [name,cx,cz,r,density,maxH]=city;
  const core=max(0,1-dist/1.25),port=ports.has(name)&&landSdfAt(x,z)<32&&dist>.34;
  const park=!port&&cityRnd()<.08,estate=!port&&dist>.32&&dist<1.12&&cityRnd()<.58;
  const across=cityRnd()<.5,baseH=6+floor(cityRnd()*6);
  let active=false;
  for(const a of [-1,1])for(const b of [-1,1]){
   const X=x+a*2.95,Z=z+b*2.95,y=terrainAt(X,Z);
   if(y<1.15||y>13||riverCarve(X,Z)<7||abs(terrainAt(X+2,Z)-terrainAt(X-2,Z))+abs(terrainAt(X,Z+2)-terrainAt(X,Z-2))>2.4)continue;
   if(icons.some(o=>abs(o.x-X)<o.w*.5+2.9&&abs(o.z-Z)<o.d*.5+2.9))continue;
   if(park||cityRnd()>.64+.23*core+.18*density-.26*max(0,dist-1)){
    greens.push({x:X,z:Z,park});active=true;continue;
   }
   const tank=port&&cityRnd()<.27;
   const h=port?3+cityRnd()*2:estate?baseH+floor(core*6+cityRnd()*3):
    min(maxH,2+floor(cityRnd()*4+core*core*(maxH-4)*(.16+.74*cityRnd())));
   const style=port?3:estate?2:h>=12&&(h>=24||sin(X+Z*.42)>.05)?0:1;
   const w=estate?(across?5.3:3.1):port?5:3.4+cityRnd()*1.8;
   const d=estate?(across?3.1:5.3):port?5:3.4+cityRnd()*1.8;
   const col=tank?0xe4e8e6:pick(palettes[style]);
   buildings.push({x:X,z:Z,x0:X,z0:Z,w,d,h,col,style,landmark:h>=26,tank});
   active=true;
   const delta=hypot(X-cx,Z-cz);
   if(delta<(cityViews.get(name)?.delta??Infinity))cityViews.set(name,{X,Z,delta});
  }
  if(active)for(const alongX of [true,false]){
   const X=x+(alongX?0:7),Z=z+(alongX?7:0);
   if(min(terrainAt(X,Z),terrainAt(X-7,Z),terrainAt(X+7,Z),terrainAt(X,Z-7),terrainAt(X,Z+7))<.85)continue;
   streets.push({x:X,z:Z,alongX,artery:(alongX?j:i)%4===0,phase:cityRnd()});
  }
 }
 const TOTAL_BLDG=buildings.length;

 // Deterministic collapse mode (0=topple, 1=mid-buckle snap, 2=vertical pancake) & O(1) spatial hash
 const BCELL=24,bldgBuckets=new Map();
 for(const b of buildings){
  b.cMode=b.tank||b.namsan?0:b.h>=12?(abs(round(b.x0*7+b.z0*13))%3):(abs(round(b.x0*5+b.z0*11))%2);
  const bk=floor(b.x0/BCELL)+','+floor(b.z0/BCELL);
  let arr=bldgBuckets.get(bk);if(!arr){arr=[];bldgBuckets.set(bk,arr)}
  arr.push(b);
 }
 function forNearBuildings(cx,cz,rad,fn){
  const i0=floor((cx-rad)/BCELL),i1=floor((cx+rad)/BCELL),j0=floor((cz-rad)/BCELL),j1=floor((cz+rad)/BCELL);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
   const arr=bldgBuckets.get(i+','+j);
   if(arr)for(let k=0;k<arr.length;k++)fn(arr[k]);
  }
 }

 // Store the first closure time for each road cell. Local traffic is drawn
 // procedurally, so sampling that time freezes it even after panning away.
 const roadStride=Math.ceil(WORLD/pitchU)+1;
 const closedAt=new Float32Array(roadStride*roadStride);
 function roadCell(x,z){
  return floor((z+HALF)/pitchU)*roadStride+floor((x+HALF)/pitchU)
 }
 function closeRoads(x,z,radius){
  const left=max(0,floor((x-radius+HALF)/pitchU)),right=min(roadStride-1,floor((x+radius+HALF)/pitchU));
  const top=max(0,floor((z-radius+HALF)/pitchU)),bottom=min(roadStride-1,floor((z+radius+HALF)/pitchU));
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const idx=j*roadStride+i;
   if(closedAt[idx]===Infinity&&((i+.5)*pitchU-HALF-x)**2+((j+.5)*pitchU-HALF-z)**2<=(radius+pitchU*.71)**2)closedAt[idx]=t;
  }
 }
 function streetTime(x,z){return min(t,closedAt[roadCell(x,z)])}

 // Each footprint is narrower than a flood cell. Test just its nearest node.
 for(const b of buildings){
  const i=round((b.x0-F_MIN)/F_CELL),j=round((b.z0-F_MIN)/F_CELL);
  if(abs(b.x0-F_MIN-i*F_CELL)<b.w*.6&&abs(b.z0-F_MIN-j*F_CELL)<b.d*.6)permeability[j*FN+i]=.28;
 }

 // Iconic East Asian Suspension Bridges
 function addSuspensionBridge(x0,z0,x1,z1,pylons,yDeck){
  const len=hypot(x1-x0,z1-z0),ang=atan2(z1-z0,x1-x0),nx=-sin(ang),nz=cos(ang);
  const segs=max(4,round(len/11));
  for(let i=0;i<segs;i++){
   const f=(i+.5)/segs;
   bridgeSpans.push({x:x0+(x1-x0)*f,z:z0+(z1-z0)*f,y0:yDeck,len:len/segs+.4,ang,hp:1,fall:-1});
  }
  for(let p=1;p<=pylons;p++){
   const f=p/(pylons+1),px=x0+(x1-x0)*f,pz=z0+(z1-z0)*f;
   for(const s of [-3.2,3.2])staticBox(px+nx*s,yDeck+6,pz+nz*s,1.5,24,1.5,0xe2e6ea,0,-ang);
   staticBox(px,yDeck+14,pz,1.2,1.2,7.2,0xe2e6ea,0,-ang);
  }
 }
 addSuspensionBridge(-48*S,12*S,-24*S,6*S,2,8.0);       // Incheon Grand Bridge
 addSuspensionBridge(96*S,158*S,122*S,148*S,2,8.0);    // Busan Gwangan Bridge
 addSuspensionBridge(-10*S,-3*S,-10*S,5*S,0,4.2);      // Seoul Han River Bridge W
 addSuspensionBridge(8*S,-4*S,8*S,4*S,0,4.2);          // Seoul Han River Bridge E
 addSuspensionBridge(602*S,118*S,628*S,114*S,2,8.5);   // Tokyo Bay Bridge
 addSuspensionBridge(326*S,188*S,322*S,208*S,2,8.0);   // Seto Ohashi Bridge (Honshu-Shikoku)
 addSuspensionBridge(-258*S,360*S,-244*S,382*S,2,8.5); // Shanghai Yangtze Bridge

 // Major East Asian Container Port Gantry Cranes
 for(const [px,pz] of [[-34,12],[96,154],[106,152],[614,118],[402,174],[-250,378],[-310,92]]){
  const cx=px*S,cz=pz*S;
  staticBox(cx,.8,cz,7.2,3.0,11.0,0x8a8d8e);
  for(const sx of [-2.1,2.1])for(const sz of [-2.7,1.8])staticMetal(cx+sx,6.4,cz+sz,.4,10.0,.4,0xc8432b);
  staticMetal(cx,11.2,cz+1.8,4.2,.5,11.5,0xd94f34);
  staticBox(cx,6.2,cz+3.8,3.0,1.4,1.5,0x2e5e80);
 }

 // Foothill forest groves across Korea, Japan, China & Taiwan (recorded for Mountain Wildfires!)
 for(let i=0;i<1100;i++){
  const idx=floor(nSample()*VCOUNT);
  const y=baseY[idx];
  if(y<3.2||y>26)continue;
  const ix=idx%STRIDE,iz=floor(idx/STRIDE);
  const gx=-HALF+ix*STEP,gz=-HALF+iz*STEP;
  if(CITIES.some(([,cx,cz,cr])=>hypot(gx-cx,gz-cz)<cr*1.12))continue;
  const grd=terrainGrad(gx,gz);
  if(hypot(grd.gx,grd.gz)>.38)continue;
  forestGroves.push({x:gx,z:gz,y,fire:0,burned:false,gen:0});
  for(let k=0;k<3;k++){
   const tx=gx+(nSample()-.5)*14,tz=gz+(nSample()-.5)*14;
   const ty=terrainAt(tx,tz);
   if(ty<3.0||ty>26||parcels.has(round(tx/pitchU)+","+round(tz/pitchU)))continue;
   const r=4.8+nSample()*5.2;
   staticTree(tx,ty+r*.12,tz,r*1.45,r*.7,r*1.35,[0x2e4e30,0x375936,0x41643a,0x29462b][(i+k)%4],nSample()*.2,nSample()*TAU);
  }
 }

 // 220 Vehicles cruising East Asian expressways & corridors
 for(let i=0;i<220;i++){
  const hw=HIGHWAYS[i%HIGHWAYS.length];
  const seg=i%(hw.length-1);
  const a=hw[seg],b=hw[seg+1],u=cityRnd();
  const x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;
  const ang=atan2(b[1]-a[1],b[0]-a[0]);
  cars.push({
   hw,seg,u,seg0:seg,u0:u,ang0:ang,dir0:i%2?1:-1,dir:i%2?1:-1,x,z,x0:x,z0:z,ang,drift:0,stopped:false,y:terrainAt(x,z)+.5,
   col:[0xe5eef6,0xd94538,0xf2b938,0x3c8cb8,0x383e46,0x73848f][i%6]
  });
 }

 // 48 Dynamic Ships across East Sea, Yellow Sea, Korea Strait, Tokyo Bay, Pacific & East China Sea!
 const SHIP_ROUTES=[
  // West Sea / Yellow Sea
  [-110,16,.2,1],[-135,58,.15,1],[-170,120,.2,1],[-195,240,.3,1],[-140,340,.6,.8],
  [-180,10,-.7,.3],[-210,-40,-.6,.5],[-275,-15,-.7,.2],[-330,-42,.3,.9],[-110,-65,.2,1],
  [-90,115,.1,1],[-75,180,.5,.8],[-135,280,.4,.9],[-180,410,.6,.7],
  // Korea Strait & South Sea
  [65,205,.8,-.4],[118,175,.8,-.3],[148,195,.7,.5],[32,216,.9,.2],[42,272,.8,.3],
  [92,248,.6,.7],[138,265,.2,.9],[28,310,.7,.6],[-90,260,.8,.2],
  // East Sea
  [160,65,.3,1],[210,45,.5,.8],[275,90,.7,.5],[335,62,.8,.3],[255,-45,.4,.9],
  [310,-120,.3,.9],[225,-185,.2,1],[380,-160,.6,.7],[470,-125,.5,.8],[545,-85,.3,.9],
  [190,-105,.6,.7],[420,-240,.4,.9],
  // Pacific Ocean & Tokyo Bay & East China Sea / Taiwan Strait
  [660,152,.6,.7],[710,122,.2,1],[735,45,.1,1],[755,-65,.2,1],[780,-180,.3,.9],
  [545,225,.7,-.5],[455,255,.8,-.3],[330,305,.8,-.4],[210,395,.7,-.6],
  [-130,520,.5,.8],[-185,620,.3,.9],[-285,680,.2,1],[-145,740,.4,.8]
 ];
 for(let i=0;i<SHIP_ROUTES.length;i++){
  const [sx0,sz0,dx0,dz0]=SHIP_ROUTES[i];
  const sx=sx0*S,sz=sz0*S,dl=hypot(dx0,dz0)||1;
  if(terrainAt(sx,sz)>-1.2)continue;
  const kind=i%3;
  ships.push({
   x:sx,z:sz,x0:sx,z0:sz,y:0,dx:dx0/dl,dz:dz0/dl,dx0:dx0/dl,dz0:dz0/dl,
   vx:0,vy:0,vz:0,roll:0,pitch:0,hp:1,sunk:false,sink:0,fire:0,
   spd:9+(i%5)*2.2,len:kind===0?26:kind===1?21:15,w:kind===0?5.6:kind===1?4.8:3.8,
   col:[0x2e4e6e,0x8f2d28,0xdce4ea][kind]
  });
 }

 // 18 Commercial Airliners flying East Asian International Skyways (contrails, nav strobes, EMP/ash/shock crash & diversion!)
 const AIR_ROUTES=[
  [0,0,612,108],[612,108,0,0],[0,0,-264,376],[-264,376,0,0],[0,0,-508,-144],[-508,-144,0,0],
  [0,0,98,146],[0,0,-24,238],[98,146,168,232],[612,108,408,168],[612,108,688,-335],[688,-335,612,108],
  [612,108,-236,718],[-264,376,-236,718],[-508,-144,-264,376],[-264,376,-508,-144],[-508,-144,-20,-490],[408,168,-264,376]
 ];
 for(let i=0;i<AIR_ROUTES.length;i++){
  const [ax0,az0,bx0,bz0]=AIR_ROUTES[i];
  const ax=ax0*S,az=az0*S,bx=bx0*S,bz=bz0*S;
  const u=((i*.37+.14)%1),dx=bx-ax,dz=bz-az,len=hypot(dx,dz)||1,ang=atan2(dz,dx);
  const x=ax+dx*u,z=az+dz*u,alt=94+(i%5)*10;
  planes.push({
   ax,az,bx,bz,len,u,u0:u,x,z,y:alt,x0:x,z0:z,alt,ang,ang0:ang,
   dx:dx/len,dz:dz/len,dx0:dx/len,dz0:dz/len,
   spd:54+(i%4)*7,vy:0,bank:0,crashed:false,downed:false,diverted:false,
   col:[0xf2f7fc,0xdcebf7,0xf7f2ea][i%3],tailCol:[0x1c68b8,0xc9322b,0x1d8a72,0x27406b][i%4]
  });
 }

 // 12 Articulated 6-Car High-Speed Trains (KTX, Shinkansen, CRH) along East Asian rail corridors!
 for(let i=0;i<12;i++){
  const hwIdx=i%HIGHWAYS.length,hw=HIGHWAYS[hwIdx];
  const seg=(floor(i/2))%(hw.length-1),u=((i*.29+.22)%.76)+.12,dir=i%2?1:-1;
  const p1=hw[seg],p2=hw[seg+1],x=p1[0]+(p2[0]-p1[0])*u,z=p1[1]+(p2[1]-p1[1])*u;
  const ang=atan2(p2[1]-p1[1],p2[0]-p1[0]);
  // Livery: 0/1 KTX (blue/white), 5 Shinkansen (teal-green/white), 2/3/4 CRH (crimson/silver)
  const bodyCol=hwIdx===5?0xeef8f6:hwIdx<=1?0xf0f5fb:0xf5f5f7;
  const stripeCol=hwIdx===5?0x189c88:hwIdx<=1?0x1e5bb8:0xc82e2e;
  trains.push({
   hw,hwIdx,seg,u,dir,seg0:seg,u0:u,dir0:dir,x,z,x0:x,z0:z,ang,ang0:ang,
   spd:34+(i%3)*4,stopped:false,derailed:false,bodyCol,stripeCol
  });
 }

 // 3D Cartographic Labels (Mountains, Major Cities, Seas) projected live into screen space!
 const MAP_LABELS=[
  {text:'태백산맥',x:82,z:18,kind:'mtn',minZ:.18,maxZ:5.5},
  {text:'백두산 2744m',x:52,z:-270,kind:'mtn',minZ:.18,maxZ:10},
  {text:'개마고원',x:2,z:-205,kind:'mtn',minZ:.22,maxZ:4.5},
  {text:'한라산',x:-24,z:248,kind:'mtn',minZ:.28,maxZ:10},
  {text:'지리산',x:30,z:134,kind:'mtn',minZ:.55,maxZ:6},
  {text:'후지산 3776m',x:562,z:128,kind:'mtn',minZ:.18,maxZ:10},
  {text:'일본 알프스',x:508,z:76,kind:'mtn',minZ:.2,maxZ:5.5},
  {text:'오우산맥',x:652,z:-110,kind:'mtn',minZ:.24,maxZ:4.5},
  {text:'다이세쓰잔',x:745,z:-345,kind:'mtn',minZ:.28,maxZ:4.5},
  {text:'장백산맥',x:18,z:-355,kind:'mtn',minZ:.2,maxZ:4.2},
  {text:'다싱안링 산맥',x:-380,z:-560,kind:'mtn',minZ:.18,maxZ:3.2},
  {text:'타이항산맥',x:-655,z:-60,kind:'mtn',minZ:.18,maxZ:3.6},
  {text:'우이산맥',x:-510,z:610,kind:'mtn',minZ:.2,maxZ:3.6},
  {text:'대만 중앙산맥',x:-232,z:782,kind:'mtn',minZ:.24,maxZ:5.5},
  {text:'동 해',x:320,z:-40,kind:'sea',minZ:.18,maxZ:2.0},
  {text:'서 해 (황해)',x:-168,z:64,kind:'sea',minZ:.18,maxZ:2.0},
  {text:'남 해 · 대한해협',x:76,z:240,kind:'sea',minZ:.22,maxZ:2.2},
  {text:'보하이만',x:-348,z:-118,kind:'sea',minZ:.22,maxZ:2.0},
  {text:'동중국해',x:-52,z:490,kind:'sea',minZ:.18,maxZ:2.0},
  {text:'태평양 · 일본해구',x:840,z:60,kind:'sea',minZ:.18,maxZ:2.0}
 ].map(lb=>({...lb,x:lb.x*S,z:lb.z*S})).concat(
  CITIES.map(([name,x,z,,,,tier])=>({
   text:name,x,z,kind:'city',cap:tier===1,minZ:tier===1?.18:.68,maxZ:18
  }))
 );
 const labelNodes=MAP_LABELS.map(item=>{
  const el=document.createElement('span');
  el.className='lbl '+item.kind+(item.cap?' cap':'');
  el.textContent=item.text;
  labelLayer.append(el);
  return {...item,el};
 });
 const projV=new T.Vector3();

 // ==========================================================================
 // 7. LIGHTING (DAY / SUNSET / NIGHT + BLACK MARBLE GLOW), HUD & SIM STATE
 // ==========================================================================
 let lightMode=0,ashHaze=0,skyFlash=0,cineEnabled=true,panMode=true,labelsOn=true;
 const LIGHT_PRESETS=[
  {label:'노을',zenith:0x2864ab,horizon:0xc5dff2,ground:0x5a6e7c,fog:0xbdd8ec,deep:0x061f38,shore:0x1f6d80,
   sunPos:[-420,520,-280],sunCol:0xfff4df,sunInt:3.1,hemiSky:0xe0f0ff,hemiGnd:0x606b74,hemiInt:1.32,emissive:0,nightGlow:0,exp:1.12,night:0},
  {label:'야간',zenith:0x243054,horizon:0xdf7b4d,ground:0x3c2e38,fog:0xc67652,deep:0x091628,shore:0x365265,
   sunPos:[-560,185,180],sunCol:0xffa25e,sunInt:2.9,hemiSky:0xffc39b,hemiGnd:0x423542,hemiInt:.92,emissive:1.35,nightGlow:.45,exp:1.05,night:.35},
  {label:'주간',zenith:0x040914,horizon:0x0f1d32,ground:0x070d16,fog:0x0b1626,deep:0x030a16,shore:0x0a2135,
   sunPos:[360,340,-420],sunCol:0x8cb8ff,sunInt:.9,hemiSky:0x334d72,hemiGnd:0x141e2a,hemiInt:.62,emissive:2.75,nightGlow:.95,exp:.98,night:1}
 ];
 function lighting(){
  const L=LIGHT_PRESETS[lightMode];
  scene.fog=new T.Fog(L.fog,900,3200);
  skyMat.uniforms.zenith.value.setHex(L.zenith);
  skyMat.uniforms.horizon.value.setHex(L.horizon);
  skyMat.uniforms.groundCol.value.setHex(L.ground);
  skyMat.uniforms.sunCol.value.setHex(L.sunCol);
  skyMat.uniforms.night.value=L.night;
  const sd=new T.Vector3(...L.sunPos).normalize();
  skyMat.uniforms.sunDir.value.copy(sd);
  seaMat.uniforms.sunDir.value.copy(sd);
  floodMat.uniforms.sunDir.value.copy(sd);
  seaMat.uniforms.deep.value.setHex(L.deep);
  seaMat.uniforms.shore.value.setHex(L.shore);
  seaMat.uniforms.skyCol.value.setHex(L.horizon);
  seaMat.uniforms.sunCol.value.setHex(L.sunCol);
  floodMat.uniforms.skyCol.value.setHex(L.horizon);
  atmoCloudMat.uniforms.tintCol.value.setHex([0xf2f7fd,0xefb493,0x24344c][lightMode]);
  for(const tv of typhoonVortices)tv.material.uniforms.tintCol.value.setHex([0xeaf3fa,0xeab396,0x2e4059][lightMode]);
  sun.color.setHex(L.sunCol);sun.intensity=L.sunInt;
  hemi.color.setHex(L.hemiSky);hemi.groundColor.setHex(L.hemiGnd);hemi.intensity=L.hemiInt;
  for(const m of wallMats)m.emissiveIntensity=L.emissive;
  nightLightMat.opacity=L.nightGlow;nightLightMesh.visible=L.nightGlow>.01;
  renderer.toneMappingExposure=L.exp;
  syncSunShadow(true);
  button('light').textContent=L.label;
 }

 let lastSunX=1e9,lastSunZ=1e9,lastSunZom=0;
 function syncSunShadow(force=false){
  if(!force&&hypot(panX-lastSunX,panZ-lastSunZ)<45&&abs(zoom-lastSunZom)<.45)return;
  lastSunX=panX;lastSunZ=panZ;lastSunZom=zoom;
  const L=LIGHT_PRESETS[lightMode];
  sun.target.position.set(panX,0,panZ);
  sun.position.set(panX+L.sunPos[0],L.sunPos[1],panZ+L.sunPos[2]);
  const span=clamp(460/sqrt(max(.25,zoom)),160,780);
  sun.shadow.camera.left=-span;sun.shadow.camera.right=span;
  sun.shadow.camera.top=span;sun.shadow.camera.bottom=-span;
  sun.shadow.camera.updateProjectionMatrix();
  sun.target.updateMatrixWorld();
  renderer.shadowMap.needsUpdate=true;
 }

 let t=0,paused=false,slow=false,mode=0,zoom=1,yaw=.51,pitch=.62,shake=0,noticeUntil=0;
 let destroyed=0,used=0,shown='',audio,noise,muted=false;
 let maxCraterDepth=0,lastEnergyText='대기',activeCine=null,camTween=null;
 let heliMode=false,heliAngle=.4,fireSpreadAcc=0;
 const falloutCities=new Set();
 const seismoBuf=new Float32Array(72);

 const smallMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const badges=['네 재난 모두 사용','재난 3개 겹치기','용암을 파도로 식히기','동아시아 초토화'];
 const key='hanpan.caldera.medals';
 let medals=Number(localStorage.getItem(key))&15;

 const scaleNames=[
  ['소행성 직경','m',120],
  ['지진 규모','',7.8],
  ['입사 파고','m',22],
  ['화산 분출 강도','%',100],
  ['핵탄두 위력','MT',1.2],
  ['중심 최대풍속','m/s',65]
 ];
 let level=1,retrofit=false,overlay=false,since=0,run=null,lastReport=null;
 const runs=[];

 function nearestCityInfo(x,z){
  let best='동해 공해',bestD=1e9,inMetro=false;
  for(const [name,cx,cz,cr] of CITIES){
   const d=hypot(x-cx,z-cz);
   if(d<bestD){bestD=d;best=name;inMetro=d<cr*2.1}
  }
  return {name:best,dist:bestD,label:inMetro?best+' 일대':best+' 인근 해역·내륙'};
 }

 const metrics=()=>{
  let boCities=0;
  for(const [,cx,cz] of CITIES)if(pwrOutAt[pwrCell(cx,cz)]!==Infinity)boCities++;
  return {
   lost:destroyed,
   hurt:buildings.filter(b=>b.hp>0&&b.hp<.999).length,
   wet:buildings.filter(b=>b.wet).length,
   fire:buildings.filter(b=>b.fire>0).length,
   wildfire:forestGroves.filter(g=>g.fire>0).length,
   sunk:ships.filter(s=>s.sunk).length,
   blackout:boCities,
   planesDown:planes.filter(pl=>pl.crashed||pl.downed).length,
   trainsHalted:trains.filter(tr=>tr.stopped||tr.derailed).length,
   trainsDerailed:trains.filter(tr=>tr.derailed).length,
   fallout:[...falloutCities],
   loss:round(buildings.reduce((n,b)=>n+1-clamp(b.hp,0,1),0)*100/TOTAL_BLDG)
  };
 };

 function formatEnergy(p){
  const diam=120*pow(p,1.25);
  const mass=(4/3)*PI*pow(diam/2,3)*3100;
  const mt=(0.5*mass*20000*20000)/4.184e15;
  return mt>=1000?(mt/1000).toFixed(1)+' GT':mt>=1?round(mt)+' MT':round(mt*1000)+' kt'
 }
 function formatNuke(p){
  const mt=1.2*pow(p,3.4);
  return mt>=10?round(mt)+' MT':mt>=1?mt.toFixed(1)+' MT':round(mt*1000)+' kt'
 }
 function setting(k,p){
  const [,unit,v]=scaleNames[k];
  if(k===0)return round(120*pow(p,1.25))+'m · '+formatEnergy(p);
  if(k===1)return 'Mw '+(v+1.5*Math.log2(p)).toFixed(1);
  if(k===2)return round(v*pow(p,1.18))+unit;
  if(k===3)return 'VEI '+clamp(round(4.2+1.7*Math.log2(p)),2,7)+' ('+round(v*p)+'%)';
  if(k===4)return '열핵 '+formatNuke(p);
  return 'Cat.'+clamp(round(3+1.8*Math.log2(p)),1,5)+' · '+round(v*pow(p,.62))+'m/s'
 }

 function report(){
  if(!run)return;
  lastReport={...run,...metrics(),crater:maxCraterDepth,duration:t-since};
  runs.unshift(lastReport);runs.length=min(runs.length,6);run=null
 }

 function setup(){
  paused=true;touches.clear();audio?.suspend().catch(()=>{});
  const k=mode;
  $('dialog h2').textContent='시뮬레이션 조건';
  const p=$('dialog p');
  p.innerHTML=`<label>${modes[k][0]} · ${scaleNames[k][0]} <b id="scaleValue"></b><input type="range" min="60" max="300" step="10" value="${round(level*100)}"></label>
   <label><input type="checkbox" ${retrofit?'checked':''}> 내진·구조 보강 · 건물 내력 35% 증가</label>
   <small>핵폭발 300%는 차르 봄바급(50 MT · 광역 EMP 대정전), 태풍 300%는 초강력 슈퍼태풍을 재현합니다.</small>
   <small>동아시아 전역(${TOTAL_BLDG}동 · 선박 ${ships.length}척 · 여객기 ${planes.length}기 · 고속철 ${trains.length}편성)</small>`;
  const slider=p.querySelector('[type=range]');
  slider.oninput=()=>$('#scaleValue').textContent=setting(k,slider.value/100);
  slider.oninput();
  const prev=run||lastReport;
  const row=$('dialog div');row.replaceChildren();
  const apply=()=>{level=slider.value/100;retrofit=p.querySelector('[type=checkbox]').checked;resume();select(k)};
  function add(s,fn){const b=document.createElement('button');b.textContent=s;b.onclick=fn;row.append(b);return b}
  add('적용',apply).className='primary';
  if(prev)add('같은 지점 재시험',()=>{const {x,z}=prev;report();reset();apply();trigger(x,z,false)});
  add('닫기',resume);
  if(!dialog.open)dialog.showModal()
 }

 function results(){
  paused=true;touches.clear();audio?.suspend().catch(()=>{});
  $('dialog h2').textContent='동아시아 피해 분석';
  const rows=run?[{...run,...metrics(),crater:maxCraterDepth,active:true},...runs]:runs;
  const p=$('dialog p');
  p.innerHTML=`<small>동아시아 28개 도시 ${TOTAL_BLDG}동 · 선박 ${ships.length}척 · 여객기 ${planes.length}기 · 고속철 ${trains.length}편성 (게임용 근사 물리 모델)</small>`;
  for(const r of rows.slice(0,5)){
   const line=document.createElement('span');line.className='resultLine';
   const extras=[
    r.blackout?'정전 '+r.blackout+'개 도시':'',
    r.planesDown?'항공기 추락 '+r.planesDown+'기':'',
    r.trainsDerailed?'고속철 탈선 '+r.trainsDerailed+'편성':r.trainsHalted?'고속철 정지 '+r.trainsHalted+'편성':'',
    r.wildfire?'산불 '+r.wildfire+'곳':'',
    r.fallout?.length?'낙진·화산재 경보('+r.fallout.slice(0,4).join('·')+')':''
   ].filter(Boolean).join(' · ');
   line.innerHTML=`<b>${modes[r.k][0]} ${setting(r.k,r.p)}${r.multi?' 외 '+r.multi+'회':''} · ${r.reinforced?'보강':'기본'}${r.active?' · 진행 중':''}</b>
   <i style="--p:${r.loss}%"></i>손실 ${r.loss}%　붕괴 ${r.lost}동　손상 ${r.hurt}동　침수 ${r.wet}동${r.sunk?'　침몰 '+r.sunk+'척':''}
   <small>최초 지점 ${nearestCityInfo(r.x,r.z).label} (X ${r.x.toFixed(0)} / Z ${r.z.toFixed(0)})${r.crater>.1?' · 크레이터 '+round(r.crater*18)+'m':''}${extras?'<br>'+extras:''}</small>`;
   p.append(line)
  }
  if(!rows.length)p.append('한반도·일본·중국·대만 어디든 탭하거나 [시나리오]에서 프리셋을 선택해 시작하세요.');
  const row=$('dialog div');row.replaceChildren();
  const close=document.createElement('button');close.textContent='닫기';close.onclick=resume;row.append(close);
  const edit=document.createElement('button');edit.textContent='실험 조건';edit.onclick=setup;row.append(edit);
  dialog.showModal()
 }

 const SCENARIOS=[
  {title:'백두산 VEI 7 천년 대분화',desc:'백두산 천지 초대형 칼데라 분화 + 동반 직하지진 + 편서풍 화산재 구름 동해·홋카이도 확산',
   cam:{panX:52*S,panZ:-270*S,zoom:2.1,yaw:.36,pitch:.54},night:1,
   acts:[[3,52*S,-270*S,2.5],[1,58*S,-262*S,1.5]]},
  {title:'난카이·일본해구 Mw 9.2 해저 대지진',desc:'도쿄·오사카 앞바다 해구 단층 연쇄 대파열 + 태평양 연안 초대형 방사형 쓰나미 상륙',
   cam:{panX:535*S,panZ:170*S,zoom:.75,yaw:.22,pitch:.68},night:0,
   acts:[[1,520*S,215*S,2.3],[1,665*S,118*S,2.1]]},
  {title:'카테고리 5 슈퍼태풍 대한해협·부산 상륙',desc:'초강력 태풍의 눈과 나선 강우대가 제주·대한해협을 거쳐 부산·울산·동해안으로 북상',
   cam:{panX:72*S,panZ:185*S,zoom:.92,yaw:.18,pitch:.66},night:0,
   acts:[[5,52*S,218*S,2.4]]},
  {title:'동해 300m급 소행성 해양 대충돌',desc:'동해 한복판 초고속 소행성 충돌 · 한반도 동해안과 일본 서해안 동시 메가 쓰나미 강타',
   cam:{panX:250*S,panZ:40*S,zoom:.68,yaw:.25,pitch:.70},night:0,
   acts:[[0,260*S,40*S,2.2]]},
  {title:'수도권 야간 열핵·EMP 대정전 (블랙아웃)',desc:'야간 서울 상공 고위력 열핵 기폭 · 광역 EMP 전력망 붕괴로 도시 불빛 즉시 암전 + 거대 버섯구름',
   cam:{panX:0,panZ:0,zoom:2.2,yaw:.48,pitch:.52},night:2,
   acts:[[4,0,0,2.2]]},
  {title:'환태평양 불의 고리 복합 대재앙',desc:'후지산·백두산 동시 분화 + 동해 해저지진 쓰나미 + 동중국해 슈퍼태풍 상하이 북상',
   cam:{panX:190*S,panZ:95*S,zoom:.34,yaw:.08,pitch:.86},night:1,
   acts:[[3,562*S,128*S,2.2],[3,52*S,-270*S,2.1],[1,275*S,50*S,2.0],[5,-225*S,430*S,2.2]]}
 ];

 function openScenarios(){
  paused=true;touches.clear();audio?.suspend().catch(()=>{});
  $('dialog h2').textContent='동아시아 재난 시나리오';
  const p=$('dialog p');
  p.innerHTML='<small>실제 지형·해구·화산대와 기상 경로를 바탕으로 구성된 즉시 실행 프리셋입니다.</small><span class="scenList"></span>';
  const list=p.querySelector('.scenList');
  for(const sc of SCENARIOS){
   const b=document.createElement('button');b.className='scenBtn';
   b.innerHTML=`<b>${sc.title}</b><small>${sc.desc}</small>`;
   b.onclick=()=>{
    report();reset();
    lightMode=sc.night;lighting();
    endCinematic();
    Object.assign({},{});
    panX=sc.cam.panX;panZ=sc.cam.panZ;zoom=sc.cam.zoom;yaw=sc.cam.yaw;pitch=sc.cam.pitch;
    resume();
    const prevLv=level;
    for(const [mk,mx,mz,mp] of sc.acts){select(mk);level=mp;trigger(mx,mz,false)}
    level=prevLv;select(sc.acts[0][0]);
    pose();
    notify('시나리오 시작 · '+sc.title,3.5);
   };
   list.append(b);
  }
  const row=$('dialog div');row.replaceChildren();
  const close=document.createElement('button');close.textContent='닫기';close.className='primary';close.onclick=resume;row.append(close);
  if(!dialog.open)dialog.showModal();
 }

 button('config').onclick=setup;button('report').onclick=results;button('scenario').onclick=openScenarios;
 button('overlay').onclick=()=>{
  overlay=!overlay;button('overlay').setAttribute('aria-pressed',String(overlay));
  notify(overlay?'피해 지도: 빨강 붕괴 · 주황 손상/화재 · 파랑 침수 · 보라 정전 · 녹색 정상':'일반 시점')
 };
 button('heli').onclick=()=>{
  heliMode=!heliMode;button('heli').setAttribute('aria-pressed',String(heliMode));
  if(heliMode){endCinematic();camTween=null;heliAngle=yaw}
  root.classList.toggle('heli',heliMode);
  pose();
  notify(heliMode?'LIVE 재난 방송 헬기 중계 ON · 최신 재난 현장을 선회 촬영합니다':'헬기 중계 OFF · 자유 시점 복귀')
 };
 button('labels').onclick=()=>{
  labelsOn=!labelsOn;button('labels').setAttribute('aria-pressed',String(labelsOn));
  labelLayer.classList.toggle('off',!labelsOn);
  notify(labelsOn?'산맥·도시·해역 지명 표시 ON':'지명 표시 OFF')
 };
 button('pan').onclick=()=>{
  panMode=!panMode;button('pan').setAttribute('aria-pressed',String(!panMode));
  notify(panMode?'자유 지도 이동 · 한 손 드래그로 동아시아 어디든 이동':'3D 회전 모드 · 한 손 드래그로 시점 회전·기울기 조절')
 };
 button('cine').onclick=()=>{
  cineEnabled=!cineEnabled;button('cine').setAttribute('aria-pressed',String(cineEnabled));
  if(!cineEnabled)endCinematic();
  notify(cineEnabled?'우주 시점 ON · 운석 및 ICBM 핵탄두 대기권 재진입 궤도 추적':'우주 시점 OFF · 자유 시점 즉시 발생')
 };

 function endCinematic(){
  activeCine=null;root.classList.remove('cine');
  skyMat.uniforms.space.value=0;camera.fov=heliMode?31:38;camera.updateProjectionMatrix();
 }

 function drawSeismo(){
  let pts='';
  for(let i=0;i<seismoBuf.length;i++){
   pts+=(i/(seismoBuf.length-1)*144).toFixed(1)+','+(12-clamp(seismoBuf[i],-1,1)*10.5).toFixed(1)+' ';
  }
  seismoLine.setAttribute('points',pts);
  seismoLine.setAttribute('stroke',shake>.35?'#ff865c':'#7ee6d5');
 }

 function observe(){
  const elapsed=run?t-since:lastReport?.duration||0;
  const clock='T + '+elapsed.toFixed(1).padStart(5,'0')+' s';
  if($('.timer').textContent!==clock)$('.timer').textContent=clock;
  const m=metrics(),label=m.lost+'동 붕괴 · '+m.hurt+'동 손상';
  if(label!==shown){$('.readout strong').textContent=label;shown=label}
  $('.readout i').style.setProperty('--p',m.loss+'%');
  const status=`구조 손실 ${m.loss}%　침수 ${m.wet}동${m.fire?'　화재 '+m.fire:''}${m.blackout?'　정전 '+m.blackout+'곳':''}`;
  if($('.sub').textContent!==status)$('.sub').textContent=status;
  const phys=`${lastEnergyText} · 크레이터 ${round(maxCraterDepth*18)}m · 침몰 ${m.sunk}척${volcanoes.length?' · 활화산 '+volcanoes.length:''}`;
  if($('.phys').textContent!==phys)$('.phys').textContent=phys;
  const top=events.length?'진행 '+events.length+' / 6':volcanoes.length?'활화산 '+volcanoes.length+'개':'대기';
  if($('.phase').textContent!==top)$('.phase').textContent=top;
  if(heliMode){
   const focusEv=events[events.length-1]||volcanoes[volcanoes.length-1];
   const camInfo=nearestCityInfo(panX,panZ);
   const evInfo=focusEv?nearestCityInfo(focusEv.x,focusEv.z):camInfo;
   const locTxt=`${camInfo.label} 상공 헬기 1호기 · 손실 ${m.loss}%`;
   if(heliLocEl.textContent!==locTxt)heliLocEl.textContent=locTxt;
   const newsParts=[];
   if(events.length)newsParts.push(`${evInfo.label} ${lastEnergyText} 발생`);
   if(m.lost||m.hurt)newsParts.push(`건물 붕괴 ${m.lost}동·손상 ${m.hurt}동`);
   if(m.blackout)newsParts.push(`대규모 정전 ${m.blackout}개 도시 암전`);
   if(m.wet)newsParts.push(`해안·저지대 침수 ${m.wet}동`);
   if(m.trainsHalted||m.planesDown)newsParts.push(`고속철 정지/탈선 ${m.trainsHalted}편성 · 항공기 사고 ${m.planesDown}기`);
   if(m.fallout.length)newsParts.push(`편서풍 화산재·낙진 경보: ${m.fallout.slice(0,4).join(', ')}`);
   const newsTxt=newsParts.length?newsParts.join('  |  '):'동아시아 28개 도시·해역 실시간 항공 정찰 중 · 지도를 탭해 재난을 발생시키세요';
   if(heliNewsEl.textContent!==newsTxt)heliNewsEl.textContent=newsTxt;
  }
  drawSeismo();
 }

 // ==========================================================================
 // 8. MULTI-RING CRATER, NUCLEAR VITRIFICATION, FAULT SCARPS & VOLCANOES
 // ==========================================================================
 function excavateCrater(cx,cz,p,isNuke=false){
  const R=clamp((isNuke?26:34)*pow(p,.82),15,96);
  const D=clamp((isNuke?7.2:12.5)*pow(p,.86),4.0,34);
  maxCraterDepth=max(maxCraterDepth,D);
  const outer=R*1.75;
  const ix0=max(0,floor((cx-outer+HALF)/STEP)),ix1=min(SEG,Math.ceil((cx+outer+HALF)/STEP));
  const iz0=max(0,floor((cz-outer+HALF)/STEP)),iz1=min(SEG,Math.ceil((cz+outer+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix,x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const r=hypot(x-cx,z-cz),ang=atan2(z-cz,x-cx);
   const localR=R*(1+.09*sin(ang*5+cx*.05)+.05*sin(ang*9-cz*.05)+.12*(noise2(x*.09,z*.09)-.5));
   const localOuter=localR*1.7;
   if(r>localOuter)continue;
   const n=(noise2(x*.16+cx,z*.16+cz)-.5)*.34;
   let dy=0;
   if(r<localR){
    const u=r/localR;
    const bowl=-(1-u*u)*D*(1+n*.24);
    const terrace=u>.62?sin((u-.62)*18)*.055*D:0;
    const peak=!isNuke&&p>=.8?D*.28*exp(-pow(u/.24,2)):0;
    dy=bowl+terrace+peak;
   }else{
    const u=(r-localR)/(localOuter-localR);
    dy=D*(isNuke?.24:.38)*pow(1-u,1.65)*(1+n*.5);
   }
   curY[idx]+=dy;tPos.setY(idx,curY[idx]);
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  paintCraterGround(cx,cz,R,isNuke);
  refreshOceanDepthMap();

  if(terrainAt(cx,cz)<.05){
   for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){
    const x=F_MIN+i*F_CELL,z=F_MIN+j*F_CELL;
    if(hypot(x-cx,z-cz)<R*1.5){
     const h=terrainAt(x,z);
     if(h<0){waterDepth[j*FN+i]=max(waterDepth[j*FN+i],min(7,-h+.4));waterMud[j*FN+i]=max(waterMud[j*FN+i],.75)}
    }
   }
   wet=true;
  }
  craters.push({x:cx,z:cz,R,D,age:0,p,isNuke});
  if(craters.length>14)craters.shift();
  return {R,D};
 }

 function deformFaultLine(x0,z0,x1,z1,p,sideSign){
  const mx=(x0+x1)/2,mz=(z0+z1)/2,len=hypot(x1-x0,z1-z0)||1;
  const tx=(x1-x0)/len,tz=(z1-z0)/len,nx=-tz,nz=tx,rad=len*.7+12;
  const ix0=max(0,floor((mx-rad+HALF)/STEP)),ix1=min(SEG,Math.ceil((mx+rad+HALF)/STEP));
  const iz0=max(0,floor((mz-rad+HALF)/STEP)),iz1=min(SEG,Math.ceil((mz+rad+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix,x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const along=(x-x0)*tx+(z-z0)*tz;
   if(along<-5||along>len+5)continue;
   const perp=(x-x0)*nx+(z-z0)*nz,ap=abs(perp);
   if(ap>12)continue;
   curY[idx]+=-2.2*p*exp(-pow(ap/2.8,2))+(perp>0?1:-1)*sideSign*.95*p*exp(-pow(ap/7.5,2));
   tPos.setY(idx,curY[idx]);
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  paintFaultSegment(x0,z0,x1,z1,4.5+p*1.6);
 }

 function upliftVolcano(cx,cz,p,frac){
  const R=clamp(38*sqrt(p),24,68),H=clamp(30*pow(p,.72),18,52);
  const ix0=max(0,floor((cx-R+HALF)/STEP)),ix1=min(SEG,Math.ceil((cx+R+HALF)/STEP));
  const iz0=max(0,floor((cz-R+HALF)/STEP)),iz1=min(SEG,Math.ceil((cz+R+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix,x=-HALF+ix*STEP,z=-HALF+iz*STEP,r=hypot(x-cx,z-cz);
   if(r>R)continue;
   const u=r/R,ang=atan2(z-cz,x-cx);
   const ribs=1+.14*sin(ang*7+u*5)+.1*(noise2(x*.09,z*.09)-.5);
   let coneH=pow(1-u,1.52)*H*ribs;
   if(u<.27){const cu=u/.27;coneH-=H*.44*(1-cu*cu)}
   const target=baseY[idx]+coneH*frac;
   if(target>curY[idx]||u<.27){
    curY[idx]=max(curY[idx],target)-(u<.25?frac*.16:0);
    tPos.setY(idx,curY[idx]);
   }
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  if(frac>=.95){paintVolcanoGround(cx,cz,R);refreshOceanDepthMap()}
  return {R,H};
 }

 // ==========================================================================
 // 9. MULTI-SEA TSUNAMI, SUPER TYPHOON STORM SURGE & MUDDY 3D FLOOD
 // ==========================================================================
 let hydroTime=0,wet=false;
 const fCell=(x,z)=>clamp(round((z-F_MIN)/F_CELL),0,FN-1)*FN+clamp(round((x-F_MIN)/F_CELL),0,FN-1);

 // Require both the original coastline and current elevation to exclude inland craters.
 const openSea=(x,z,h=terrainAt(x,z))=>h<-.1&&landSdfAt(x,z)<0;
 const waveRadius=e=>e.a*185;
 const flooded=(x,z)=>waterDepth[fCell(x,z)]>.12;
 function waveDistance(e,x,z){
  const dx=x-e.x,dz=z-e.z,r=hypot(dx,dz);
  return {d:waveRadius(e)-r,dx:dx/(r||1),dz:dz/(r||1)}
 }

 function flood(dt){
  hydroTime+=dt;if(hydroTime<.05)return;hydroTime=0;
  const fronts=events.filter(e=>e.k===2);
  const typhoons=events.filter(e=>e.k===5);
  if(!wet&&!fronts.length&&!typhoons.length){floodMesh.visible=false;return}
  nextDepth.set(waterDepth);
  nextMud.set(waterMud);
  const tGrid=new Float32Array(FN*FN);
  for(let j=0;j<FN;j++){
   const z=F_MIN+j*F_CELL;
   for(let i=0;i<FN;i++)tGrid[j*FN+i]=terrainAt(F_MIN+i*F_CELL,z);
  }
  function flow(i,j){
   const diff=waterDepth[i]+tGrid[i]-waterDepth[j]-tGrid[j];
   const q=clamp(diff*.24,-waterDepth[j]*.24,waterDepth[i]*.24)*min(permeability[i],permeability[j]);
   nextDepth[i]-=q;nextDepth[j]+=q;
   if(abs(q)>.008){
    // Flowing across urban/inland soil churns silt & mud into the floodwater!
    if(q>0)nextMud[j]=clamp(max(nextMud[j],nextMud[i]+.16),0,1);
    else nextMud[i]=clamp(max(nextMud[i],nextMud[j]+.16),0,1);
   }
  }
  wet=false;
  for(let j=0;j<FN;j++){
   const z=F_MIN+j*F_CELL;
   for(let i=0;i<FN;i++){
    const idx=j*FN+i,x=F_MIN+i*F_CELL;
    // Inject water only on a shoreline facing the incoming tsunami or typhoon storm surge.
    // Inland cells can receive it only through neighbour-to-neighbour flow.
    if(tGrid[idx]>=-.25&&tGrid[idx]<9){
     for(const e of fronts){
      const r=hypot(x-e.x,z-e.z),d=waveRadius(e)-r;
      if(d<0||d>=48||!r)continue;
      const back=min(1,F_CELL/r);
      if(!openSea(x+(e.x-x)*back,z+(e.z-z)*back))continue;
      const surge=e.p*5.6*max(0,1-r/1850)*permeability[idx]*clamp(1.35-max(0,tGrid[idx]-1)*.09,0,1.35);
      if(surge>nextDepth[idx]){nextDepth[idx]=surge;nextMud[idx]=max(nextMud[idx],.24)}
     }
     for(const ty of typhoons){
      const r=hypot(x-ty.x,z-ty.z);
      if(r<ty.eyeR*.85||r>ty.outerR*1.05||tGrid[idx]>5.5)continue;
      // Check if adjacent cell toward typhoon/sea is open ocean (coastal storm surge!)
      const ang=atan2(z-ty.z,x-ty.x),wx=-sin(ang),wz=cos(ang);
      if(!openSea(x-wx*F_CELL,z-wz*F_CELL)&&!openSea(x+(ty.x-x)*min(1,F_CELL/(r||1)),z+(ty.z-z)*min(1,F_CELL/(r||1))))continue;
      const wallF=clamp(1-abs(r-ty.eyeR*1.7)/(ty.outerR*.85),0,1);
      const surge=ty.p*3.6*wallF*permeability[idx]*clamp(1.2-max(0,tGrid[idx]-.8)*.16,0,1.2);
      if(surge>nextDepth[idx]){nextDepth[idx]=surge;nextMud[idx]=max(nextMud[idx],.38)}
     }
    }
    if(i<FN-1)flow(idx,idx+1);
    if(j<FN-1)flow(idx,idx+FN);
   }
  }
  for(let i=0;i<FN*FN;i++){
   const isLand=tGrid[i]>=-.25;
   const wasDry=waterDepth[i]<=.12;
   waterDepth[i]=isLand?max(0,nextDepth[i]*.97-.006):0;
   waterMud[i]=waterDepth[i]>.02?clamp(nextMud[i]+(tGrid[i]>1.2?.025:0),0,1):0;
   if(wasDry&&waterDepth[i]>.12)closeRoads(F_MIN+(i%FN)*F_CELL,F_MIN+floor(i/FN)*F_CELL,F_CELL*.8);
   if(waterDepth[i]>.02)wet=true;
   fPos.setY(i,tGrid[i]+waterDepth[i]+.14);
   fDepthAttr.array[i]=waterDepth[i];
   fMudAttr.array[i]=waterMud[i];
  }
  fPos.needsUpdate=true;fDepthAttr.needsUpdate=true;fMudAttr.needsUpdate=true;
  floodMesh.visible=wet;
  for(const b of buildings)if(waterDepth[fCell(b.x0,b.z0)]>.12){
   b.wet=true;
   if(b.fire>0){b.fire=0;burst(b.x,terrainAt(b.x,b.z)+4,b.z,4,0xe8f6ff,true)}
  }
  for(const g of forestGroves)if(g.fire>0&&waterDepth[fCell(g.x,g.z)]>.1){
   g.fire=0;burst(g.x,g.y+3,g.z,4,0xe8f6ff,true);
  }
 }

 // ==========================================================================
 // 10. SPEED-OF-SOUND DELAYED SHOCK AUDIO, SIRENS, RESET, DAMAGE & TRIGGERS
 // ==========================================================================
 function notify(message,seconds=2.8){$('output').textContent=message;noticeUntil=t+seconds}
 function award(n){
  if(medals&(1<<n))return;
  medals|=1<<n;localStorage.setItem(key,medals);notify('★ '+badges[n],3.5)
 }
 function ensureNoise(){
  if(noise||!audio)return;
  noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);
  const s=noise.getChannelData(0);for(let i=0;i<s.length;i++)s[i]=Math.random()*2-1;
 }
 function rumble(f,d,volume,subFreq=0){
  if(muted||!hub.sound()||!audio)return;
  ensureNoise();
  const now=audio.currentTime,src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  src.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(f,now);filter.frequency.exponentialRampToValueAtTime(48,now+d);
  gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(volume,now+.035);gain.gain.exponentialRampToValueAtTime(.001,now+d);
  src.connect(filter).connect(gain).connect(audio.destination);src.start(now);src.stop(now+d);
  if(subFreq>0){
   const osc=audio.createOscillator(),og=audio.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(subFreq,now);osc.frequency.exponentialRampToValueAtTime(20,now+d*.8);
   og.gain.setValueAtTime(.001,now);og.gain.linearRampToValueAtTime(volume*.82,now+.02);og.gain.exponentialRampToValueAtTime(.001,now+d*.84);
   osc.connect(og).connect(audio.destination);osc.start(now);osc.stop(now+d*.85);
  }
 }
 // Procedural civil defense / earthquake-tsunami warning siren & typhoon/surf roar (0 KB assets!)
 function playSiren(kind){
  if(muted||!hub.sound()||!audio)return;
  const now=audio.currentTime;
  if(kind==='nuke'||kind==='meteor'){
   // Eerie distant civil-defense air-raid wailing horn
   const o1=audio.createOscillator(),o2=audio.createOscillator(),lp=audio.createBiquadFilter(),g=audio.createGain();
   o1.type='sawtooth';o2.type='triangle';
   lp.type='lowpass';lp.frequency.setValueAtTime(920,now);
   for(let w=0;w<2;w++){
    const t0=now+w*1.35;
    o1.frequency.setValueAtTime(340,t0);o1.frequency.linearRampToValueAtTime(590,t0+.68);o1.frequency.linearRampToValueAtTime(360,t0+1.32);
    o2.frequency.setValueAtTime(344,t0);o2.frequency.linearRampToValueAtTime(597,t0+.68);o2.frequency.linearRampToValueAtTime(364,t0+1.32);
   }
   g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(.085,now+.18);g.gain.setValueAtTime(.075,now+2.1);g.gain.exponentialRampToValueAtTime(.001,now+2.75);
   o1.connect(lp);o2.connect(lp);lp.connect(g).connect(audio.destination);
   o1.start(now);o2.start(now);o1.stop(now+2.78);o2.stop(now+2.78);
  }else if(kind==='eew'){
   // Urgent Earthquake / Tsunami Early Warning dual-chime alert
   for(let c=0;c<3;c++){
    const t0=now+c*.34,o=audio.createOscillator(),g=audio.createGain();
    o.type='sine';o.frequency.setValueAtTime(c%2?880:698.46,t0);o.frequency.setValueAtTime(c%2?1046.5:880,t0+.14);
    g.gain.setValueAtTime(.001,t0);g.gain.linearRampToValueAtTime(.09,t0+.02);g.gain.exponentialRampToValueAtTime(.001,t0+.31);
    o.connect(g).connect(audio.destination);o.start(t0);o.stop(t0+.32);
   }
  }else if(kind==='gale'){
   // Howling typhoon wind & crashing surf bandpass sweep
   ensureNoise();
   const src=audio.createBufferSource(),bp=audio.createBiquadFilter(),g=audio.createGain();
   src.buffer=noise;src.loop=true;
   bp.type='bandpass';bp.Q.setValueAtTime(2.4,now);
   bp.frequency.setValueAtTime(280,now);bp.frequency.linearRampToValueAtTime(620,now+1.8);bp.frequency.linearRampToValueAtTime(310,now+3.8);
   g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(.22,now+.4);g.gain.exponentialRampToValueAtTime(.001,now+4.0);
   src.connect(bp).connect(g).connect(audio.destination);src.start(now);src.stop(now+4.05);
  }
 }
 // Speed-of-sound acoustic shockwave delay: distant blasts flash immediately, then BOOM when the Mach wave reaches the camera!
 function scheduleBoom(x,y,z,freq,dur,vol,subF,jolt=1.0){
  const dist=hypot(camera.position.x-x,camera.position.y-y,camera.position.z-z);
  if(dist<210||activeCine){
   rumble(freq,dur,vol,subF);
   shake=max(shake,jolt);
  }else{
   const delay=clamp((dist-180)/460,.14,2.35);
   rumble(420,.45,vol*.18,24); // subtle immediate seismic ground-wave rumble
   delayedBooms.push({at:t+delay,freq,dur,vol:vol*clamp(1.25-dist/3800,.42,1),subF,jolt:jolt*.85});
  }
 }

 function reset(){
  endCinematic();camTween=null;
  for(const list of [particles,ejecta,events,cracks,craters,lava,volcanoes,dustSurges,falloutPlumes,delayedBooms])list.length=0;
  falloutCities.clear();
  curY.set(baseY);
  for(let i=0;i<VCOUNT;i++)tPos.setY(i,baseY[i]);
  tPos.needsUpdate=true;terrainGeo.computeVertexNormals();
  resetGroundMaps();refreshOceanDepthMap();
  renderer.shadowMap.needsUpdate=true;
  report();
  simSeed=98161;fxSeed=44117;carry=0;fireSpreadAcc=0;
  wet=false;waterDepth.fill(0);waterMud.fill(0);hydroTime=0;floodMesh.visible=false;
  destroyed=used=shake=t=noticeUntil=ashHaze=skyFlash=maxCraterDepth=0;
  lastEnergyText='대기';seismoBuf.fill(0);
  for(const b of buildings)Object.assign(b,{x:b.x0,z:b.z0,hp:1,wet:false,fall:-1,sway:0,dx:0,dz:0,fire:0,vaporized:false,exploded:false});
  for(const g of forestGroves)Object.assign(g,{fire:0,burned:false,gen:0});
  for(const sp of bridgeSpans)Object.assign(sp,{hp:1,fall:-1});
  closedAt.fill(Infinity);
  for(const c of cars)Object.assign(c,{seg:c.seg0,dir:c.dir0,u:c.u0,ang:c.ang0,stopped:false,x:c.x0,z:c.z0,drift:0,y:terrainAt(c.x0,c.z0)+.4});
  for(const sh of ships)Object.assign(sh,{x:sh.x0,z:sh.z0,y:0,dx:sh.dx0,dz:sh.dz0,vx:0,vy:0,vz:0,roll:0,pitch:0,hp:1,sunk:false,sink:0,fire:0});
  for(const pl of planes)Object.assign(pl,{u:pl.u0,x:pl.x0,z:pl.z0,y:pl.alt,dx:pl.dx0,dz:pl.dz0,ang:pl.ang0,vy:0,bank:0,crashed:false,downed:false,diverted:false});
  for(const tr of trains)Object.assign(tr,{seg:tr.seg0,u:tr.u0,dir:tr.dir0,x:tr.x0,z:tr.z0,ang:tr.ang0,stopped:false,derailed:false});
  notify('동아시아 전역 자유 이동·확대 · 6종 재난 및 [시나리오]·[헬기 중계]를 지원합니다',5)
 }

 function burst(x,y,z,n,color,smoke=false,speedScale=1){
  const cap=window.hanpanReduced?240:640;
  const count=round(window.hanpanReduced?n*.5:n);
  for(let j=0;j<count;j++){
   if(particles.length>=cap)particles.shift();
   const a=rnd(TAU),v=(smoke?5+rnd(12):10+rnd(34))*speedScale;
   particles.push({
    x,y,z,vx:cos(a)*v,vz:sin(a)*v,vy:(smoke?6+rnd(14):14+rnd(36))*speedScale,
    color,smoke,size:smoke?5.5+rnd(9.5):.45+rnd(1.3),age:0,life:smoke?2.0+rnd(.9):1.5+rnd(.8)
   });
  }
 }

 function damageShip(sh,impX,impZ,power,ignite=false){
  if(sh.sunk)return;
  sh.hp-=power;
  sh.vx+=impX*18*power;sh.vz+=impZ*18*power;
  sh.vy=max(sh.vy,8+power*14);
  if(ignite)sh.fire=max(sh.fire,5.5);
  if(sh.hp<=0){
   sh.sunk=true;sh.hp=0;
   burst(sh.x,max(1,sh.y+2),sh.z,14,ignite?0xff7c24:0xd8f4ff,false,1.1);
   burst(sh.x,max(2,sh.y+3),sh.z,10,ignite?0x262222:0xe6f6fa,true,1.0);
  }
 }

 function spawnDustSurge(x,z,h){
  if(dustSurges.length>=140)dustSurges.shift();
  dustSurges.push({x,z,r0:3.5,rMax:11+min(24,h*.65),age:0,life:1.9+min(1.1,h*.03)});
 }

 function damage(b,amount,dx,dz,resistance=1,ignite=0,vaporize=false){
  if(b.fall>=0)return;
  const capacity=resistance*(.84+.06*b.style+.014*b.h+(b.landmark?.35:0)-(b.tank?.26:0));
  b.hp-=amount/capacity;
  b.sway=min(.28,max(b.sway,amount*.18));
  if(ignite>0&&!b.wet&&b.hp<.92)b.fire=max(b.fire,ignite);
  if(b.hp>0)return;
  b.hp=0;b.fall=0;destroyed++;closeRoads(b.x,b.z,26);
  if(vaporize)b.vaporized=true;
  else if(b.h>=7)spawnDustSurge(b.x,b.z,b.h);
  const length=hypot(dx,dz)||1;b.dx=dx/length;b.dz=dz/length;
  const gy=terrainAt(b.x,b.z);
  burst(b.x,gy+2.5,b.z,vaporize?7:4,vaporize?0xff9438:0xc6b5a2,true,vaporize?1.45:1);
  if(b.tank&&!b.exploded){
   b.exploded=true;shake=max(shake,.78);
   burst(b.x,gy+4,b.z,28,0xff8224,false,1.5);burst(b.x,gy+5,b.z,16,0x2a2525,true,1.3);
   scheduleBoom(b.x,gy+4,b.z,1800,1.6,.82,56,.78);
   forNearBuildings(b.x,b.z,25,nb=>{
    if(nb===b||nb.fall>=0)return;
    const nd=hypot(nb.x-b.x,nb.z-b.z);
    if(nd<24)damage(nb,1.8/(1+nd*.12),nb.x-b.x,nb.z-b.z,resistance,4.2,false);
   });
  }
  if(destroyed===TOTAL_BLDG){award(3);hub.buzz(45);notify('동아시아 전역 초토화 완료 · 복구를 누르면 초기화돼요',4)}
 }

 function trigger(x,z,fromUser=false){
  if(events.length>=6){notify('동시에 여섯 개까지 발생해요');return}
  const k=mode,isSea=openSea(x,z);
  if(k===2&&!isSea){notify('쓰나미는 바다에서만 발생해요. 바다를 터치하세요.',2.5);return}
  const p=level,resistance=retrofit?1.35:1;
  if(!run){since=t;run={x,z,k,p,reinforced:retrofit,multi:0}}else run.multi++;
  const phase=noise2(77+x*.08,87+z*.08)*TAU;
  const useCine=(k===0||k===4)&&fromUser&&cineEnabled&&!activeCine;
  const entryT=k===4?(useCine?2.55:.95):k===0?(useCine?3.15:.82):0;
  let tx=x,tz=z,tvx=0,tvz=0;
  if(k===5){
   // Super Typhoon track: starts slightly upwind if tapped on a target so eyewall sweeps right over it, curving NNW -> NNE!
   const aimAng=z>140*S?-1.82:x<-120*S?-.95:-1.22;
   tvx=cos(aimAng)*36;tvz=sin(aimAng)*36;
   if(!isSea){tx=x-tvx*1.15;tz=z-tvz*1.15}
  }
  const e={
   k,x:tx,z:tz,targetX:x,targetZ:z,p,resistance,phase,a:0,entryT,
   duration:[entryT+5.4,4.8,6.8,6.8,entryT+6.2,8.6][k],
   hit:new Set(),
   craterR:0,aftershock:false,faultStep:0,volStep:0,radial:k===2,isOceanImpact:isSea,isSeaquake:k===1&&isSea,
   doubleFlashed:false,
   vx:tvx,vz:tvz,eyeR:18+6*sqrt(p),outerR:138*pow(p,.72),firestorm:0
  };
  events.push(e);used|=1<<k;
  lastEnergyText=modes[k][0]+' '+setting(k,p);
  notify(modes[k][0]+' 발생 · '+setting(k,p),1.8);
  if((used&15)===15)award(0);
  if(events.length>=3)award(1);
  try{if(hub.sound()&&!muted){audio??=new AudioContext();audio.resume().catch(()=>{})}}catch{}
  if(k===5){
   playSiren('gale');rumble(620,3.8,.42,32);
  }else{
   rumble([4800,220,1500,580,5200][k],k===0?(useCine?2.8:1.1):3.8,.52,k===1?42:k===3?48:k===4?28:0);
   if(fromUser){
    if(k===0||k===4)playSiren('nuke');
    else if(k===1||k===2)playSiren('eew');
   }
  }

  if(useCine){
   activeCine={e};camTween=null;root.classList.add('cine');
   cineHudTitle.textContent=k===4?'ICBM MIRV REENTRY TRACKING':'ORBITAL ENTRY TRACKING';
  }

  if(k===1){
   // Severe inland earthquakes damage regional substations & cause localized grid blackouts!
   if(!isSea&&p>=.85)blackoutZone(x,z,135*pow(p,.75),t,false);
   e.faults=[];
   for(let j=0;j<3;j++){
    let u=x,v=z;const segs=[];
    const baseAng=e.phase+j*TAU/3+(j===0?0:.22);
    for(let l=0;l<18;l++){
     const a=baseAng+(noise2(j*5.3+x*.04,l*3.7+z*.04)-.5)*.62;
     const m=u+cos(a)*16,n=v+sin(a)*16;
     if(max(abs(m),abs(n))>1020*S)break;
     segs.push({x0:u,z0:v,x1:m,z1:n,angle:a,start:t+l*.065,deformed:false,side:j%2?1:-1});
     u=m;v=n;
    }
    e.faults.push(segs);
   }
   // Submarine Seaquake automatically triggers a massive radial Tsunami across surrounding coasts!
   if(e.isSeaquake){
    burst(x,2,z,46,0xdaf6ff,false,1.5*sqrt(p));
    burst(x,6,z,24,0xf0fbff,true,1.3*sqrt(p));
    if(events.length<6){
     events.push({
      k:2,x,z,p:p*1.28,resistance,phase:0,a:0,entryT:0,duration:9.2,
      dx:0,dz:-1,hit:new Set(),radial:true,isOceanImpact:true
     });
     notify(`해저 지진 ${setting(1,p)}! 동아시아 연안 초대형 지진해일(쓰나미) 발생!`,3.4);
    }
   }
  }
 }

 // ==========================================================================
 // 11. PHYSICS STEP (METEOR, SEAQUAKE, TSUNAMI, VOLCANO, NUKE, SUPER TYPHOON, AIR & RAIL)
 // ==========================================================================
 function igniteForests(cx,cz,rad,dur){
  for(const g of forestGroves){
   if(hypot(g.x-cx,g.z-cz)<rad&&waterDepth[fCell(g.x,g.z)]<.08){
    g.fire=max(g.fire,dur);g.gen=0;
   }
  }
 }

 function step(dt){
  t+=dt;
  shake*=exp(-dt*3.5);
  skyFlash=max(0,skyFlash-dt*2.2);
  ashHaze=max(0,ashHaze-dt*.032);
  coolGroundEmissive(dt);
  if(pwrFlickering)syncPowerMap(t);

  // Trigger speed-of-sound delayed shockwave booms when acoustic front reaches camera!
  for(let i=delayedBooms.length-1;i>=0;i--){
   const bm=delayedBooms[i];
   if(t>=bm.at){
    rumble(bm.freq,bm.dur,bm.vol,bm.subF);
    shake=max(shake,bm.jolt);
    delayedBooms.splice(i,1);
   }
  }

  seismoBuf.copyWithin(0,1);
  const quakeEnergy=events.some(e=>e.k===1)?1:0;
  seismoBuf[seismoBuf.length-1]=clamp((shake*.95+quakeEnergy*.22)*sin(t*58+sin(t*19)*2.4)+(events.length?sin(t*31)*.04:0),-1,1);

  for(let j=events.length-1;j>=0;j--){
   const e=events[j];e.a+=dt;const {x,z,k,a,p,resistance}=e;
   if(a>e.duration){
    if(activeCine?.e===e)endCinematic();
    events.splice(j,1);renderer.shadowMap.needsUpdate=true;continue
   }

   // ---- MODE 0: CATASTROPHIC METEOR IMPACT ----
   if(k===0&&a>=e.entryT&&!e.impacted){
    e.impacted=true;
    const preH=terrainAt(x,z);
    e.isOceanImpact=openSea(x,z,preH);
    const {R}=excavateCrater(x,z,p,false);
    e.craterR=R;closeRoads(x,z,R+24);
    if(!e.isOceanImpact)blackoutZone(x,z,148*pow(p,.82),t,false);
    skyMat.uniforms.flashCol.value.setHex(0xffe8be);
    skyFlash=min(1.8,1.25*p);
    ashHaze=min(.86,ashHaze+.42*p);
    hub.buzz(55);
    const gy=max(0,terrainAt(x,z));
    scheduleBoom(x,gy,z,4200,3.8,1.0,32,2.4*pow(p,.65));

    const ejN=clamp(round(18*p),12,36);
    for(let n=0;n<ejN;n++){
     const ang=(n/ejN)*TAU+(noise2(x+n*3,z-n*5)-.5)*.35;
     const spd=(46+noise2(n*7,x)*78)*pow(p,.55);
     const vy=(54+noise2(z,n*11)*58)*pow(p,.5);
     ejecta.push({x,y:gy+6,z,vx:cos(ang)*spd,vy,vz:sin(ang)*spd,p,resistance,age:0});
    }

    const thermalR=145*pow(p,.85);
    for(const b of buildings){
     if(b.fall>=0)continue;
     const d=hypot(b.x-x,b.z-z);
     if(d<thermalR&&!b.wet)b.fire=max(b.fire,4.2*(1-d/thermalR));
    }
    if(!e.isOceanImpact)igniteForests(x,z,thermalR*1.12,5.0);
    for(const pl of planes)if(!pl.crashed&&!pl.downed&&hypot(pl.x-x,pl.z-z)<195*pow(p,.82)){pl.crashed=true;pl.vy=-12}
    for(const tr of trains)if(!tr.derailed&&hypot(tr.x-x,tr.z-z)<125*p){tr.derailed=true;tr.stopped=true}
    for(const sh of ships){
     const d=hypot(sh.x-x,sh.z-z);
     if(d<175*pow(p,.82)){
      const nx=(sh.x-x)/(d||1),nz=(sh.z-z)/(d||1);
      damageShip(sh,nx,nz,2.8*p/(1+pow(d/(68*p),2)),!e.isOceanImpact);
     }
    }
    if(e.isOceanImpact){
     burst(x,3,z,110,0xdaf6ff,false,2.0*sqrt(p));
     burst(x,12,z,54,0xf0fbff,true,1.8*sqrt(p));
     if(events.length<6){
      events.push({k:2,x,z,p:p*1.35,resistance,phase:0,a:0,entryT:0,duration:9.0,dx:0,dz:-1,hit:new Set(),radial:true});
      notify('해양 대충돌! 초거대 방사형 메가 쓰나미 발생!',3.0);
     }
    }else{
     burst(x,gy+5,z,120,0xff9e32,false,1.9*sqrt(p));
     burst(x,gy+7,z,58,0x4e433d,true,1.7*sqrt(p));
    }
    for(const c of cars){
     const d=hypot(c.x-x,c.z-z);
     if(d>0&&d<125*p){c.dx=(c.x-x)/d;c.dz=(c.z-z)/d;c.drift=max(c.drift,clamp(1.35-d/(125*p),.25,1.35))}
    }
    for(const sp of bridgeSpans)if(sp.fall<0&&hypot(sp.x-x,sp.z-z)<90*p)sp.fall=0;
   }

   // ---- MODE 4: THERMONUCLEAR DETONATION (EMP BLACKOUT, DOUBLE FLASH, FIREBALL, FALLOUT PLUME) ----
   if(k===4&&a>=e.entryT&&!e.impacted){
    e.impacted=true;
    const preH=terrainAt(x,z);
    e.isOceanImpact=openSea(x,z,preH);
    const {R}=excavateCrater(x,z,p,true);
    e.craterR=R;closeRoads(x,z,R+24);
    // Wide-area Electromagnetic Pulse (EMP) instantly knocks out regional urban electrical grids!
    blackoutZone(x,z,385*pow(p,.78),t,true);
    skyMat.uniforms.flashCol.value.setHex(0xe8f9ff);
    skyFlash=2.0; // Blinding 1st nuclear flash!
    ashHaze=min(.9,ashHaze+.52*p);
    hub.buzz(65);
    const gy=max(0,terrainAt(x,z));
    scheduleBoom(x,gy,z,5400,4.5,1.0,26,2.8*pow(p,.7));

    // Spawn westerly jet-stream radioactive fallout cloud drifting East-Northeast!
    if(falloutPlumes.length>=10)falloutPlumes.shift();
    falloutPlumes.push({x,z,vx:38,vz:-8.5,r0:46*pow(p,.55),age:0,life:10.5,isNuke:true,p,nextPaint:.8});

    // Massive instant nuclear thermal radiation ignition!
    const thermalR=195*pow(p,.85);
    for(const b of buildings){
     if(b.fall>=0)continue;
     const d=hypot(b.x-x,b.z-z);
     if(d<thermalR&&!b.wet)b.fire=max(b.fire,4.5*(1-d/thermalR));
    }
    if(!e.isOceanImpact)igniteForests(x,z,thermalR*1.18,5.6);
    // EMP + supersonic blast wave downs aircraft & derails high-speed rail!
    for(const pl of planes)if(!pl.crashed&&!pl.downed&&hypot(pl.x-x,pl.z-z)<340*pow(p,.78)){pl.crashed=true;pl.vy=-14}
    for(const tr of trains)if(!tr.derailed&&hypot(tr.x-x,tr.z-z)<175*p){tr.derailed=true;tr.stopped=true}
    for(const sh of ships){
     const d=hypot(sh.x-x,sh.z-z);
     if(d<220*pow(p,.85)){
      const nx=(sh.x-x)/(d||1),nz=(sh.z-z)/(d||1);
      damageShip(sh,nx,nz,3.4*p/(1+pow(d/(82*p),2)),true);
     }
    }
    if(e.isOceanImpact){
     burst(x,5,z,120,0xe6fbff,false,2.2*sqrt(p));
     burst(x,18,z,62,0xf6ffff,true,2.0*sqrt(p));
     if(events.length<6){
      events.push({k:2,x,z,p:p*1.32,resistance,phase:0,a:0,entryT:0,duration:9.0,dx:0,dz:-1,hit:new Set(),radial:true});
      notify(`해양 열핵 기폭 (${formatNuke(p)})! 방사형 핵 쓰나미·광역 EMP 발생!`,3.2);
     }
    }else{
     burst(x,gy+6,z,110,0xffc852,false,2.0*sqrt(p));
     burst(x,gy+10,z,54,0x423a36,true,1.8*sqrt(p));
    }
    for(const c of cars){
     const d=hypot(c.x-x,c.z-z);
     if(d>0&&d<165*p){c.dx=(c.x-x)/d;c.dz=(c.z-z)/d;c.drift=max(c.drift,clamp(1.6-d/(165*p),.3,1.6))}
    }
    for(const sp of bridgeSpans)if(sp.fall<0&&hypot(sp.x-x,sp.z-z)<125*p)sp.fall=0;
   }
   // Nuclear Double-Flash (characteristic 2nd intense thermal flash at +0.28s!)
   if(k===4&&e.impacted&&!e.doubleFlashed&&a>=e.entryT+.28){
    e.doubleFlashed=true;
    skyMat.uniforms.flashCol.value.setHex(0xfff0c2);
    skyFlash=min(2.1,1.65*pow(p,.4));
    scheduleBoom(x,max(0,terrainAt(x,z))+25,z,3600,3.2,.85,22,1.2*pow(p,.5));
   }

   // ---- MODE 1: EARTHQUAKE & SEAQUAKE ----
   if(k===1){
    const env=a<3.0?(1-a/3.2):(.48*exp(-(a-3.0)*2.2));
    shake=max(shake,.82*p*env);
    if(a>2.75&&!e.aftershock){e.aftershock=true;shake=max(shake,.58*p);rumble(280,1.6,.62,40)}
    for(const tr of trains)if(!tr.derailed&&a<2.6&&hypot(tr.x-x,tr.z-z)<95*sqrt(p)){tr.derailed=true;tr.stopped=true}
    for(const segs of e.faults)for(const sg of segs){
     if(!sg.deformed&&t>=sg.start){
      sg.deformed=true;closeRoads(sg.x0,sg.z0,26);
      deformFaultLine(sg.x0,sg.z0,sg.x1,sg.z1,p,sg.side);
      cracks.push({x:(sg.x0+sg.x1)/2,z:(sg.z0+sg.z1)/2,angle:sg.angle,start:sg.start});
      if(cracks.length>260)cracks.shift();
      burst((sg.x0+sg.x1)/2,max(.5,terrainAt(sg.x0,sg.z0)+.8),(sg.z0+sg.z1)/2,3,e.isSeaquake?0xdaf6ff:0xb9aa96,true,.85);
     }
    }
   }

   // ---- MODE 3: PERSISTENT ACTIVE VOLCANO + WESTERLY ASH PLUME ----
   if(k===3){
    const targetStep=min(6,floor(a*4)+1);
    if(targetStep>e.volStep){
     e.volStep=targetStep;
     const {R,H}=upliftVolcano(x,z,p,targetStep/6);
     e.volR=R;e.volH=H;closeRoads(x,z,R+32);
     if(targetStep===1){
      e.volObj={x,z,R,H,p,resistance,phase:e.phase,age:0,lastLava:-1};
      volcanoes.push(e.volObj);
      if(volcanoes.length>6)volcanoes.shift();
      blackoutZone(x,z,R*1.65,t,false);
      igniteForests(x,z,R*2.15,5.4);
      scheduleBoom(x,terrainAt(x,z)+20,z,1150,2.6,.72,44,.42*p);
      if(falloutPlumes.length>=10)falloutPlumes.shift();
      falloutPlumes.push({x,z,vx:34,vz:-7.2,r0:36*sqrt(p),age:0,life:10.5,isNuke:false,p,nextPaint:.9});
     }else if(e.volObj){e.volObj.R=R;e.volObj.H=H}
    }
    ashHaze=min(.84,ashHaze+dt*.08*p);
    shake=max(shake,.28*p*(1-a/e.duration));
    if(a<5.2&&rnd()<dt*16){
     const vy=terrainAt(x,z)+7;
     burst(x,vy,z,3,0xff6218,false,1.5);burst(x,vy+4,z,2,0x3d3635,true,1.2);
    }
    if(a>.4&&a<5.2&&floor((a-.4)*9)>(e.last??-1)){
     e.last=floor((a-.4)*9);
     for(let n=0;n<6;n++){
      const ang=e.phase+n*TAU/6+sin(n*2+a*1.8)*.18;
      const dist=6+(a-.4)*9.2*sqrt(p);
      const lx=x+cos(ang)*dist,lz=z+sin(ang)*dist;
      if(max(abs(lx),abs(lz))<1020*S){
       lava.push({x:lx,z:lz,vx:cos(ang)*5.8,vz:sin(ang)*5.8,p,resistance,age:0,cold:false,perm:true});
      }
     }
     if(lava.length>620)lava.splice(0,lava.length-620);
    }
   }

   // ---- MODE 5: CATEGORY-5 SUPER TYPHOON (CORIOLIS TRACK, EYEWALL GALE, STORM SURGE, FIRESTORM MUTATION) ----
   if(k===5){
    const turn=.105*dt;
    const nvx=e.vx*cos(turn)-e.vz*sin(turn),nvz=e.vx*sin(turn)+e.vz*cos(turn);
    e.vx=nvx;e.vz=nvz;
    e.x=clamp(e.x+e.vx*dt,-PAN_LIM,PAN_LIM);
    e.z=clamp(e.z+e.vz*dt,-PAN_LIM,PAN_LIM);
    closeRoads(e.x,e.z,e.outerR*.68);
    if(p>=.9&&floor(a*2.5)>(e.lastBo??-1)){
     e.lastBo=floor(a*2.5);
     blackoutZone(e.x,e.z,e.outerR*.52,t,false);
    }
    let fireFuel=0;
    for(const l of lava)if(!l.cold&&hypot(l.x-e.x,l.z-e.z)<e.outerR*.65){fireFuel+=24;break}
    for(const v of volcanoes)if(hypot(v.x-e.x,v.z-e.z)<e.outerR*.65){fireFuel+=24;break}
    forNearBuildings(e.x,e.z,e.outerR,b=>{
     const dx2=b.x-e.x,dz2=b.z-e.z,d2=hypot(dx2,dz2);
     if(d2>=e.outerR)return;
     if(b.fire>0&&d2<e.outerR*.6)fireFuel++;
     if(b.fall>=0)return;
     // Calm inside the eye, ferocious rotational eyewall gale outside eyeR!
     if(d2<e.eyeR*.72){b.sway=max(b.sway,.03*p);return}
     const wallF=sin(PI*clamp((d2-e.eyeR*.55)/(e.outerR-e.eyeR*.55),0,1));
     const wx=dz2/(d2||1),wz=-dx2/(d2||1); // Northern Hemisphere CCW tangential wind
     b.sway=max(b.sway,.25*p*wallF);
     if(e.firestorm>.48&&d2<e.eyeR*2.3&&!b.wet){
      b.fire=max(b.fire,3.4);
     }else if(b.fire>0&&d2>e.eyeR*1.1){
      b.fire=max(0,b.fire-dt*3.4);b.wet=true;
     }
     const wDmg=dt*1.12*pow(p,1.34)*pow(wallF,1.55)*(b.style>=2?1.26:.86);
     if(wDmg>.003)damage(b,wDmg,wx,wz,resistance,e.firestorm>.55?3.5:0,false);
    });
    e.firestorm=fireFuel>=24?min(1,e.firestorm+dt*1.8):max(0,e.firestorm-dt*.75);
    for(const g of forestGroves)if(g.fire>0&&e.firestorm<.4&&hypot(g.x-e.x,g.z-e.z)<e.outerR*.92)g.fire=max(0,g.fire-dt*3.5);
    for(const sh of ships)if(!sh.sunk){
     const d2=hypot(sh.x-e.x,sh.z-e.z);
     if(d2>e.eyeR*.6&&d2<e.outerR*1.12){
      const wallF=sin(PI*clamp((d2-e.eyeR*.5)/(e.outerR*1.12-e.eyeR*.5),0,1));
      const wx=(sh.z-e.z)/(d2||1),wz=-(sh.x-e.x)/(d2||1);
      sh.y=max(sh.y,5.2*p*wallF);
      damageShip(sh,wx,wz,dt*1.75*p*wallF,false);
     }
    }
    for(const c of cars){
     const d2=hypot(c.x-e.x,c.z-e.z);
     if(d2>e.eyeR*.8&&d2<e.outerR*.65&&p>=.95){
      c.drift=max(c.drift,.9);c.dx=(c.z-e.z)/(d2||1);c.dz=-(c.x-e.x)/(d2||1);
     }
    }
    for(const tr of trains)if(!tr.stopped&&hypot(tr.x-e.x,tr.z-e.z)<e.outerR*.78)tr.stopped=true;
   }

   // ---- BUILDING DAMAGE PHYSICS (MODES 0..4) ----
   if(k!==5)for(const b of buildings){
    if(b.fall>=0||e.hit.has(b))continue;
    const dx=b.x-x,dz=b.z-z,d=hypot(dx,dz);
    if(k===0&&a>e.entryT){
     const front=(a-e.entryT)*190,blastRad=182*pow(p,.88);
     if(d<front&&d<blastRad){
      const vap=d<(e.craterR*.88);
      const overpressure=vap?9.5:(5.4*pow(p,1.28)/(1+pow(d/(64*pow(p,.85)),2.0)));
      damage(b,overpressure,dx,dz,resistance,d<blastRad*.85?5.2:0,vap);
      e.hit.add(b);
     }
    }else if(k===4&&a>e.entryT){
     // Thermonuclear Mach-stem supersonic blast wave sweeping up to 265*p^0.86 units!
     const front=(a-e.entryT)*230,blastRad=265*pow(p,.86);
     if(d<front&&d<blastRad){
      const vap=d<(56*pow(p,.72));
      const overpressure=vap?12.0:(7.0*pow(p,1.32)/(1+pow(d/(88*pow(p,.84)),1.95)));
      damage(b,overpressure,dx,dz,resistance,d<blastRad*.9?4.5:0,vap);
      e.hit.add(b);
     }
    }else if(k===1){
     const pFront=a*195,sFront=a*115,maxR=215*pow(p,.75);
     if(d<pFront&&d<maxR)b.sway=max(b.sway,.08*p);
     if(d<sFront&&d<maxR){
      b.sway=max(b.sway,.18*p);
      const faultAlign=abs(sin(1.5*(atan2(dz,dx)-e.phase)))*d;
      if(a>d/115+.22){
       const demand=p*(.92+exp(-faultAlign*.055)*1.12+b.h*.03)/(1+pow(d/98,2));
       damage(b,demand,dx,dz,resistance,demand>.95?4.0:0,false);
       e.hit.add(b);
      }
     }
    }else if(k===2&&d<=waveRadius(e)&&flooded(b.x,b.z)){
     const depth=waterDepth[fCell(b.x,b.z)];
     const exposure=min(p,depth/4)*max(0,1-max(0,terrainAt(b.x,b.z)-1.2)*.085);
     if(exposure>.14){
      b.wet=true;b.fire=0;
      damage(b,pow(exposure,1.45)*1.95/(.82+.042*b.h),dx,dz,resistance,0,false);
      e.hit.add(b);
      burst(b.x,terrainAt(b.x,b.z)+4,b.z,3,0xd6f7ff,false,.95);
     }
    }else if(k===3){
     const surgeR=min(132*pow(p,.78),a*48);
     if(d<surgeR){
      const dmg=2.7*p/(1+pow(d/(40*sqrt(p)),2));
      damage(b,dmg,dx,dz,resistance,5.0,d<20*sqrt(p));
      e.hit.add(b);
     }
    }
   }

   // ---- TSUNAMI INTERACTION WITH SHIPS, DEBRIS, CARS, TRAINS, BRIDGES & LAVA ----
   if(k===2){
    for(const sh of ships){
     const f=waveDistance(e,sh.x,sh.z);
     if(f.d>-24&&f.d<60&&openSea(sh.x,sh.z)){
      sh.y=max(sh.y,e.p*8*clamp(1-abs(f.d-8)/34,0,1));
      damageShip(sh,f.dx,f.dz,dt*2.4*e.p,false);
     }
    }
    for(const b of buildings)if(b.fall===1&&!b.vaporized&&flooded(b.x,b.z)){
     const f=waveDistance(e,b.x,b.z);
     if(f.d>0&&f.d<40){b.dx=f.dx;b.dz=f.dz;b.x+=dt*f.dx*24;b.z+=dt*f.dz*24}
    }
    for(const sp of bridgeSpans)if(sp.fall<0){
     const {d}=waveDistance(e,sp.x,sp.z);
     if(d>0&&d<30&&p>=.95&&(openSea(sp.x,sp.z)||flooded(sp.x,sp.z)))sp.fall=0;
    }
    for(const c of cars)if(flooded(c.x,c.z)){
     const f=waveDistance(e,c.x,c.z);
     if(f.d>0&&f.d<42){c.drift=max(c.drift,1.2);c.dx=f.dx;c.dz=f.dz}
    }
    for(const tr of trains)if(!tr.derailed&&flooded(tr.x,tr.z)){tr.derailed=true;tr.stopped=true}
   }
  }

  // Persistent Active Volcanoes keep glowing, smoking & erupting until Reset!
  for(const v of volcanoes){
   v.age+=dt;
   if(v.age<5.5){
    for(const b of buildings){
     if(b.fall>=0)continue;
     if((b.x-v.x)**2+(b.z-v.z)**2<(v.R*.85)**2)damage(b,dt*1.4*v.p,b.x-v.x,b.z-v.z,v.resistance,3.5,false);
    }
   }
  }

  // Westerly Jet-Stream Drifting Volcanic Ash & Nuclear Fallout Plumes!
  for(let j=falloutPlumes.length-1;j>=0;j--){
   const pl=falloutPlumes[j];
   pl.age+=dt;
   pl.x+=pl.vx*dt;pl.z+=pl.vz*dt;
   const rad=pl.r0+pl.age*17;
   if(pl.age>=pl.nextPaint){
    pl.nextPaint+=1.15;
    if(max(abs(pl.x),abs(pl.z))<HALF)paintAshDeposit(pl.x,pl.z,rad*.72,pl.isNuke,.042);
    for(const [name,cx,cz,cr] of CITIES){
     if(hypot(cx-pl.x,cz-pl.z)<rad+cr*.45)falloutCities.add(name);
    }
   }
   if(pl.age>pl.life||max(abs(pl.x),abs(pl.z))>HALF+400)falloutPlumes.splice(j,1);
  }

  // Expanding street-level building collapse dust surges
  for(let j=dustSurges.length-1;j>=0;j--){
   dustSurges[j].age+=dt;
   if(dustSurges[j].age>dustSurges[j].life)dustSurges.splice(j,1);
  }

  // Secondary Ballistic Ejecta Bombardment!
  for(let j=ejecta.length-1;j>=0;j--){
   const ej=ejecta[j];
   ej.age+=dt;ej.x+=ej.vx*dt;ej.y+=ej.vy*dt;ej.z+=ej.vz*dt;ej.vy-=48*dt;
   const gy=max(0,terrainAt(ej.x,ej.z));
   if(ej.y<=gy||ej.age>3.8){
    if(terrainAt(ej.x,ej.z)<0){
     burst(ej.x,1,ej.z,10,0xdaf6ff,false,1.0);
    }else{
     burst(ej.x,gy+1.5,ej.z,12,0xff8624,false,1.1);
     burst(ej.x,gy+2,ej.z,6,0x4a3f3a,true,.9);
     forNearBuildings(ej.x,ej.z,18*sqrt(ej.p),b=>{
      if(b.fall>=0)return;
      const d=hypot(b.x-ej.x,b.z-ej.z);
      if(d<16*sqrt(ej.p))damage(b,1.6*ej.p/(1+d*.15),b.x-ej.x,b.z-ej.z,ej.resistance,4.2,false);
     });
     igniteForests(ej.x,ej.z,24,4.2);
    }
    for(const sh of ships){
     if(hypot(sh.x-ej.x,sh.z-ej.z)<24)damageShip(sh,0,0,1.5,true);
    }
    ejecta.splice(j,1);
   }
  }

  flood(dt);

  // Persistent molten lava flows (remain hot & glowing permanently unless quenched by water/tsunami!)
  for(const l of lava){
   l.age+=dt;
   if(!l.cold&&l.age<5.5){
    if(closedAt[roadCell(l.x,l.z)]===Infinity)closeRoads(l.x,l.z,16);
    const g=terrainGrad(l.x,l.z);
    l.vx=(l.vx-g.gx*16*dt)*.94;l.vz=(l.vz-g.gz*16*dt)*.94;
    l.x=clamp(l.x+l.vx*dt,-1020*S,1020*S);l.z=clamp(l.z+l.vz*dt,-1020*S,1020*S);
    if(terrainAt(l.x,l.z)<-.05||waterDepth[fCell(l.x,l.z)]>.16){
     l.cold=true;burst(l.x,terrainAt(l.x,l.z)+2,l.z,4,0xf0ffff,true,1.1);award(2);
    }
   }
  }

  for(const cr of craters)cr.age+=dt;

  // Wind-driven urban fire spread (prevailing westerly wind + deterministic spatial hash)
  let doSpread=false;
  fireSpreadAcc+=dt;
  if(fireSpreadAcc>=.48){fireSpreadAcc=0;doSpread=events.length>0}
  const tickId=floor(t*2);

  for(const b of buildings){
   b.sway=max(0,b.sway-dt*1.1);
   if(b.fire>0){
    if(closedAt[roadCell(b.x,b.z)]===Infinity)closeRoads(b.x,b.z,22);
    b.fire=max(0,b.fire-dt);
    if(b.fall<0){
     damage(b,dt*.075,b.x,b.z,retrofit?1.35:1,0,false);
     if(rnd()<dt*2.0&&events.length)burst(b.x,terrainAt(b.x,b.z)+b.h*1.3,b.z,1,0x2a2726,true,.6);
     if(doSpread&&b.fire>1.5){
      forNearBuildings(b.x+5,b.z-1.5,15,nb=>{
       if(nb===b||nb.fall>=0||nb.wet||nb.fire>0)return;
       const dx2=nb.x-b.x,dz2=nb.z-b.z,nd=hypot(dx2,dz2);
       if(nd<15.5&&(dx2*.96-dz2*.24)>-2&&((abs(round(nb.x0*11+nb.z0*7))+tickId)%6)===0){
        nb.fire=2.4/(retrofit?1.25:1);
       }
      });
     }
    }
   }
   if(b.fall>=0){
    if(b.fall<1){
     renderer.shadowMap.needsUpdate=true;
     b.fall=min(1,b.fall+dt*(b.cMode===2?1.75:(1.5-b.h*.02)));
     if(b.fall===1){
      spawnDustSurge(b.x,b.z,b.h);
      if(events.length)burst(b.x+2.6*b.dx,terrainAt(b.x,b.z)+1.5,b.z+2.6*b.dz,4,0xafa293,true,.9);
      shake=max(.12,shake);
     }
    }
   }else{
    const flow=lava.find(l=>!l.cold&&l.age<5.5&&(l.x-b.x)**2+(l.z-b.z)**2<36);
    if(flow)damage(b,dt*flow.p*1.65,b.x-flow.x,b.z-flow.z,flow.resistance,3.8,false);
   }
  }

  // Mountain & Foothill Wildfires (wind-driven spread + terrain char!)
  for(let i=0;i<forestGroves.length;i++){
   const g=forestGroves[i];
   if(g.fire<=0)continue;
   if(!g.burned){g.burned=true;paintScorchGround(g.x,g.z,19)}
   const prevF=g.fire;
   g.fire=max(0,g.fire-dt);
   if(g.gen===0&&prevF>=3.2&&g.fire<3.2&&events.length){
    for(let k2=0;k2<forestGroves.length;k2++){
     const ng=forestGroves[k2];
     if(ng.fire>0||ng.burned)continue;
     const dx2=ng.x-g.x,dz2=ng.z-g.z;
     if(dx2>-8&&dx2<56&&abs(dz2)<34){ng.fire=3.8;ng.gen=1;break}
    }
   }
  }

  for(const sp of bridgeSpans)if(sp.fall>=0&&sp.fall<1){
   if(!sp.fall)closeRoads(sp.x,sp.z,30);
   sp.fall=min(1,sp.fall+dt*1.3);
  }

  for(const c of cars){
   if(c.drift>0){
    c.x+=dt*c.dx*28;c.z+=dt*c.dz*28;c.drift=max(0,c.drift-dt*.56);
    c.y=max(0,terrainAt(c.x,c.z))+.4+9*c.drift;
    if(!c.drift)c.stopped=true;
   }else if(c.stopped||closedAt[roadCell(c.x,c.z)]!==Infinity){
    c.stopped=true;c.y=terrainAt(c.x,c.z)+.35;
   }else{
    const a=c.hw[c.seg],b=c.hw[c.seg+1],segL=hypot(b[0]-a[0],b[1]-a[1])||1;
    c.u+=dt*c.dir*(12/segL);
    if(c.u>1){if(c.seg===c.hw.length-2){c.u=1;c.dir=-1}else{c.u=0;c.seg++}}
    if(c.u<0){if(!c.seg){c.u=0;c.dir=1}else{c.u=1;c.seg--}}
    const p1=c.hw[c.seg],p2=c.hw[c.seg+1];
    c.x=p1[0]+(p2[0]-p1[0])*c.u;c.z=p1[1]+(p2[1]-p1[1])*c.u;
    c.ang=atan2(p2[1]-p1[1],p2[0]-p1[0]);
    const ty=terrainAt(c.x,c.z);
    if(ty<.5){c.stopped=true;c.y=ty+.35}else c.y=ty+.35;
   }
  }

  // 12 High-Speed Rail Consists (KTX / Shinkansen / CRH) with Emergency Braking & Derailment!
  for(const tr of trains){
   if(tr.derailed||tr.stopped)continue;
   const rc=closedAt[roadCell(tr.x,tr.z)];
   if(rc!==Infinity){
    if(t-rc<.4||flooded(tr.x,tr.z)||shake>.65)tr.derailed=true;
    tr.stopped=true;continue;
   }
   const lookX=tr.x+cos(tr.ang)*tr.dir*36,lookZ=tr.z+sin(tr.ang)*tr.dir*36;
   if(closedAt[roadCell(lookX,lookZ)]!==Infinity||terrainAt(lookX,lookZ)<.45){
    tr.stopped=true;continue;
   }
   const a=tr.hw[tr.seg],b=tr.hw[tr.seg+1],segL=hypot(b[0]-a[0],b[1]-a[1])||1;
   tr.u+=dt*tr.dir*(tr.spd/segL);
   if(tr.u>1){if(tr.seg===tr.hw.length-2){tr.u=1;tr.dir=-1}else{tr.u=0;tr.seg++}}
   if(tr.u<0){if(!tr.seg){tr.u=0;tr.dir=1}else{tr.u=1;tr.seg--}}
   const p1=tr.hw[tr.seg],p2=tr.hw[tr.seg+1];
   tr.x=p1[0]+(p2[0]-p1[0])*tr.u;tr.z=p1[1]+(p2[1]-p1[1])*tr.u;
   tr.ang=atan2(p2[1]-p1[1],p2[0]-p1[0]);
  }

  // 18 Commercial Airliners (contrails, ash/typhoon emergency diversion, EMP/shockwave crash!)
  for(const pl of planes){
   if(pl.downed)continue;
   if(pl.crashed){
    pl.x+=pl.dx*pl.spd*.62*dt;pl.z+=pl.dz*pl.spd*.62*dt;
    pl.vy-=34*dt;pl.y+=pl.vy*dt;pl.bank+=dt*5.2;
    if(events.length&&rnd()<dt*8)burst(pl.x,pl.y,pl.z,1,0x282322,true,.55);
    const gy=max(0,terrainAt(pl.x,pl.z));
    if(pl.y<=gy+.6){
     pl.downed=true;pl.y=gy+.6;closeRoads(pl.x,pl.z,22);
     if(terrainAt(pl.x,pl.z)>0)paintScorchGround(pl.x,pl.z,14);
     if(events.length)burst(pl.x,gy+2,pl.z,12,0xff7a22,false,1.05);
    }
    continue;
   }
   pl.bank*=exp(-dt*2.6);
   pl.x+=pl.dx*pl.spd*dt;pl.z+=pl.dz*pl.spd*dt;
   // Reverse cleanly at destination airport
   const along=(pl.x-pl.ax)*pl.dx0+(pl.z-pl.az)*pl.dz0;
   if(along>pl.len||along<0){
    const clampA=clamp(along,0,pl.len);
    pl.x=pl.ax+pl.dx0*clampA;pl.z=pl.az+pl.dz0*clampA;
    pl.dx=-pl.dx;pl.dz=-pl.dz;pl.ang=atan2(pl.dz,pl.dx);pl.diverted=false;pl.bank=.55;
   }
   // Check active volcanic ash / fallout plumes & typhoons for diversion or engine failure
   for(const fp of falloutPlumes){
    const r=fp.r0+fp.age*17,d=hypot(pl.x-fp.x,pl.z-fp.z);
    if(!fp.isNuke&&d<r*.42){pl.crashed=true;pl.vy=-8;break}
    if(d<r*1.05&&!pl.diverted){pl.diverted=true;pl.dx=-pl.dx;pl.dz=-pl.dz;pl.ang=atan2(pl.dz,pl.dx);pl.bank=.72}
   }
   for(const ev of events){
    if(ev.k===5){
     const d=hypot(pl.x-ev.x,pl.z-ev.z);
     if(d<ev.eyeR*1.9){pl.crashed=true;pl.vy=-10;break}
     if(d<ev.outerR*1.12&&!pl.diverted){pl.diverted=true;pl.dx=-pl.dx;pl.dz=-pl.dz;pl.ang=atan2(pl.dz,pl.dx);pl.bank=.75}
    }
   }
  }

  for(const sh of ships){
   if(sh.fire>0){
    sh.fire=max(0,sh.fire-dt);
    if(rnd()<dt*3.5&&events.length)burst(sh.x,max(1,sh.y+2),sh.z,1,0x252020,true,.6);
   }
   if(sh.sunk){
    sh.x+=sh.vx*dt;sh.z+=sh.vz*dt;
    sh.vx*=exp(-dt*1.6);sh.vz*=exp(-dt*1.6);
    sh.vy-=28*dt;
    const bed=terrainAt(sh.x,sh.z);
    if(bed>.3){
     sh.y=max(bed+.5,sh.y+sh.vy*dt);
     if(sh.y<=bed+.55){sh.vy=0;sh.vx*=.7;sh.vz*=.7}
     sh.roll=min(1.45,sh.roll+dt*1.8);
    }else{
     sh.sink=min(1,sh.sink+dt*.24);
     sh.y=max(-4.5,sh.y+sh.vy*dt);
     if(sh.y<0)sh.vy*=.82;
     sh.y=min(sh.y,1.2-sh.sink*5.8);
     sh.roll=min(2.6,sh.roll+dt*1.6);
     sh.pitch=min(.95,sh.pitch+dt*.7);
    }
   }else{
    sh.x+=dt*(sh.dx*sh.spd+sh.vx);sh.z+=dt*(sh.dz*sh.spd+sh.vz);
    sh.vx*=exp(-dt*2.4);sh.vz*=exp(-dt*2.4);
    sh.y=max(0,sh.y+sh.vy*dt);sh.vy=sh.y>0?sh.vy-24*dt:0;
    if(terrainAt(sh.x+sh.dx*28,sh.z+sh.dz*28)>-.8||max(abs(sh.x),abs(sh.z))>980*S){
     sh.dx=-sh.dx;sh.dz=-sh.dz;
    }
   }
  }

  for(let j=particles.length-1;j>=0;j--){
   const p=particles[j];p.age+=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz;
   if(p.smoke){p.vx*=exp(-dt*1.2);p.vz*=exp(-dt*1.2);p.vy*=.98}
   else p.vy-=dt*34;
   if(p.age>p.life||p.y<-12)particles.splice(j,1);
  }

  if(activeCine&&activeCine.e.a>activeCine.e.entryT+1.85)endCinematic();
  if(run&&!events.length&&!ejecta.length&&!wet&&!buildings.some(b=>b.fall>=0&&b.fall<1))report();
 }

 // ==========================================================================
 // 12. ORBITAL METEOR, ICBM NUCLEAR, VOLCANO & SUPER TYPHOON RENDERING
 // ==========================================================================
 let domeIdx=0,ringIdx=0,fbIdx=0,tyIdx=0;
 function putDome(x,y,z,r,col,alpha){
  if(domeIdx>=shockDomes.length||alpha<=.01)return;
  const m=shockDomes[domeIdx++];
  m.visible=true;m.position.set(x,y,z);m.scale.set(r,r*.88,r);
  m.material.uniforms.col.value.setHex(col);m.material.uniforms.alpha.value=alpha;
 }
 function putFireball(x,y,z,r,colA,colB,alpha){
  if(fbIdx>=fireballs.length||alpha<=.01)return;
  const m=fireballs[fbIdx++];
  m.visible=true;m.position.set(x,y,z);m.scale.set(r,r*.92,r);
  m.material.uniforms.colA.value.setHex(colA);m.material.uniforms.colB.value.setHex(colB);
  m.material.uniforms.alpha.value=alpha;m.material.uniforms.clock.value=t;
 }
 function putRing(x,y,z,r,col,alpha){
  if(ringIdx>=shockRings.length||alpha<=.01||r<1.5)return;
  const m=shockRings[ringIdx++];
  m.visible=true;m.position.set(x,y,z);m.scale.setScalar(r);
  m.material.color.setHex(col);m.material.opacity=alpha;
 }

 const meteorDir=new T.Vector3(-.46,-.79,.40).normalize();
 const nukeDir=new T.Vector3(-.18,-.96,.13).normalize();
 function meteorPos(e){
  const rem=max(0,e.entryT-e.a),gy=max(0,terrainAt(e.x,e.z));
  if(e.k===4){
   const dist=rem*365;
   return {x:e.x-nukeDir.x*dist,y:gy+8-nukeDir.y*dist,z:e.z-nukeDir.z*dist,rem};
  }
  const spd=e.entryT>2?270:280,dist=rem*spd;
  return {x:e.x-meteorDir.x*dist,y:gy+3-meteorDir.y*dist,z:e.z-meteorDir.z*dist,rem}
 }

 function drawEvent(e){
  const {x,z,k,a,p}=e,gy=max(0,terrainAt(x,z));
  if(k===0){
   if(a<e.entryT){
    const mp=meteorPos(e),altFrac=clamp(mp.y/460,0,1),heat=clamp(1-altFrac*1.08,.08,1);
    const rad=clamp(6.2*pow(p,.68),4.2,15);
    if(!asteroidMesh.visible){
     asteroidMesh.visible=true;
     asteroidMesh.position.set(mp.x,mp.y,mp.z);
     asteroidMesh.scale.setScalar(rad);
     asteroidMesh.rotation.set(a*2.6,a*1.9,a*1.3);
     astMat.emissiveIntensity=heat*2.8;
     bowShockMesh.visible=heat>.18;
     bowShockMesh.position.set(mp.x,mp.y,mp.z);
     bowShockMesh.scale.setScalar(rad*1.28);
     bowShockMesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),meteorDir);
     bowMat.uniforms.heat.value=heat*1.45;bowMat.uniforms.clock.value=t;
    }else stone(mp.x,mp.y,mp.z,rad*2,rad*2,rad*2,0x481a14,a*6,a*3);
    glow(mp.x,mp.y,mp.z,(28+heat*50)*sqrt(p),heat>.5?0xffe49c:0xff9c48);
    radiate(mp.x,mp.y,mp.z,1400*p*heat,0xffb454);
    for(let j=1;j<24;j++){
     const back=j*(6+heat*5)*sqrt(p);
     const tx=mp.x-meteorDir.x*back,ty=mp.y-meteorDir.y*back,tz=mp.z-meteorDir.z*back;
     if(heat>.2)smoke(tx,ty,tz,(9+j*2.4)*sqrt(p),j<7?0x9c6241:0x4a423e);
     if(j<15&&heat>.25){const mr=max(1,(rad*1.15-j*.35));magma(tx,ty,tz,mr,mr,mr,j<4?0xfff3ad:j<9?0xff9d2b:0xe84814,a*14+j)}
    }
    putRing(x,max(.5,gy+.6),z,34*pow(p,.82),0xff8838,.65);
    putRing(x,max(.5,gy+.6),z,95*pow(p,.85),0xffb96e,.28);
   }else{
    const u=a-e.entryT,R=e.craterR||34;
    radiate(x,gy+26,z,4200*p*exp(-1.7*u),e.isOceanImpact?0xb8f0ff:0xff9f45);
    if(e.isOceanImpact){
     const colH=min(155*sqrt(p),18+u*72),fade=clamp((e.duration-e.entryT-u)*.75,0,1);
     for(let j=0;j<14;j++){const f=j/14;smoke(x+sin(j*2)*6,3+f*colH,z+cos(j*2)*6,(20+f*32)*sqrt(p)*fade,0xdff5f9)}
     if(u<2.6)putDome(x,0,z,(24+u*64)*sqrt(p),0xe8fbff,clamp(.78*(1-u/2.6),0,.78));
    }else{
     if(u<2.2){
      const fbR=(20+u*44)*pow(p,.76)*max(0,1-u*.45);
      glow(x,gy+12+u*24,z,fbR*2.5,0xffb354);
      putDome(x,gy-2,z,fbR*.9,0xffcc6e,clamp(1-u*.58,0,1));
     }
     const shockR=u*145;
     if(shockR<260*p){
      putDome(x,gy-1,z,shockR,0xfff3e2,clamp(.76*(1-shockR/(260*p)),0,.76));
      putRing(x,max(.6,gy+1.2),z,shockR,0xffe4bd,clamp(.9*(1-shockR/(260*p)),0,.9));
      if(u<.9)putDome(x,gy-1,z,shockR*.68,0xffb668,clamp(.55*(1-u/.9),0,.55));
     }
     if(u<4.4){
      const surgeR=R*.9+u*42*pow(p,.74),surgeFade=max(0,1-u/4.4);
      for(let j=0;j<30;j++){
       const ang=j*TAU/30+u*.1,sx=x+cos(ang)*surgeR,sz=z+sin(ang)*surgeR;
       smoke(sx,max(1.2,terrainAt(sx,sz)+4+u*3.2),sz,(14+u*13)*surgeFade*sqrt(p),u<.65?0xd48c52:0x7e7268);
      }
     }
     const stemH=min(155*pow(p,.7),16+u*46),fade=clamp((e.duration-e.entryT-u)*1.05,0,1);
     for(let j=0;j<13;j++){
      const f=j/13,sy=gy+6+f*stemH;
      smoke(x+sin(j*1.9+u*2)*3,sy,z+cos(j*2.3+u)*3,(17+f*20)*sqrt(p)*fade,u<.9&&f<.45?0xd47635:0x4a433f);
     }
     const capR=(22+min(68,u*22))*pow(p,.72);
     for(let j=0;j<20;j++){
      const ang=j*TAU/20+u*.14,rad=capR*(.45+.55*(j%3)/2);
      const cx2=x+cos(ang)*rad,cz2=z+sin(ang)*rad,cy2=gy+stemH+sin(j*2)*9;
      smoke(cx2,cy2,cz2,(28+u*6.5)*sqrt(p)*fade,u<1.5?0x68483a:0x3c3735);
      if(u<2.3&&j%3===0)glow(cx2,cy2-4,cz2,(2.3-u)*22*sqrt(p),0xff7d2a);
     }
    }
   }
  }else if(k===4){
   // ---- MODE 4: THERMONUCLEAR DETONATION VISUALS (WITH ICBM MIRV REENTRY CONE!) ----
   if(a<e.entryT){
    const mp=meteorPos(e),wx=mp.x,wy=mp.y,wz=mp.z;
    const heat=clamp(1-wy/650,.22,1);
    tankBatch(wx,wy,wz,2.4,9.5,2.4,0x2a323b,.18,0,-.13);
    light(wx,wy-3.5,wz,2.1,7.5,2.1,0xffffff,.18,0,-.13);
    if(!bowShockMesh.visible){
     bowShockMesh.visible=true;
     bowShockMesh.position.set(wx,wy,wz);
     bowShockMesh.scale.setScalar(4.4);
     bowShockMesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),nukeDir);
     bowMat.uniforms.heat.value=heat*1.65;bowMat.uniforms.clock.value=t;
    }
    glow(wx,wy,wz,36*sqrt(p),0xbef8ff);
    radiate(wx,wy,wz,1400*p,0xd4f4ff);
    for(let j=1;j<20;j++){
     const back=j*18,tx=wx-nukeDir.x*back,ty=wy-nukeDir.y*back,tz=wz-nukeDir.z*back;
     smoke(tx,ty,tz,(4.5+j*1.25)*sqrt(p),j<6?0xeefaff:0xaec6d4);
    }
    putRing(x,max(.6,gy+.8),z,38*pow(p,.8),0x7eff6b,.75);
    putRing(x,max(.6,gy+.8),z,115*pow(p,.82),0xffdf6e,.38);
   }else{
    const u=a-e.entryT,fade=clamp((e.duration-e.entryT-u)*.7,0,1);
    radiate(x,gy+40+min(120,u*36),z,6400*p*exp(-1.1*u),u<.4?0xf4fcff:0xff9838);

    // 1. Expanding & Rising 3D Plasma Fireball (blinding white -> gold -> orange -> crimson, sculpting into cap!)
    if(u<3.2){
     const fbR=(11+min(24,u*32))*pow(p,.52)*clamp(1-(u-1.4)*.56,0,1);
     const fbY=gy+12+min(125*pow(p,.54),u*42);
     const colA=u<.45?0xffffff:u<1.3?0xfff2a8:0xff9030;
     const colB=u<.45?0xd4f4ff:u<1.3?0xff7218:0x9e240c;
     putFireball(x,fbY,z,fbR,colA,colB,clamp(1.1-u*.34,0,1));
     glow(x,fbY,z,fbR*1.95,u<.5?0xffffff:0xff9636);
    }

    // 2. EMPExpanding Ring + Wilson Condensation Dome & Supersonic Mach-Stem Shockwave (175 u/s!)
    if(u<.65)putRing(x,max(2,gy+18),z,u*620*pow(p,.5),0x7ce8ff,clamp(.85*(1-u/.65),0,.85));
    const shockR=u*175;
    if(shockR<320*p){
     putDome(x,gy-1,z,shockR,u<.6?0xf2fcff:0xffe4bc,clamp(.58*(1-shockR/(320*p)),0,.58));
     putRing(x,max(.8,gy+1.5),z,shockR,0xfff2d8,clamp(.88*(1-shockR/(320*p)),0,.88));
    }
    if(u>.18&&u<2.2){
     const wR=(22+u*40)*pow(p,.56),wA=sin(PI*clamp((u-.18)/2.02,0,1))*.62;
     putDome(x,gy+14,z,wR,0xf2fbff,wA);
    }

    // 3. Towering Nuclear Mushroom Cloud (Suction Stem + Ice Skirt Rings + Toroidal Glowing Cap!)
    if(e.isOceanImpact){
     const colH=min(175*pow(p,.56),20+u*76);
     for(let j=0;j<16;j++){const f=j/16;smoke(x+sin(j*2)*7,4+f*colH,z+cos(j*2)*7,(20+f*30)*pow(p,.45)*fade,0xeaf9ff)}
     const sr=22+u*38*pow(p,.48);
     for(let j=0;j<24;j++){const ang=j*TAU/24;smoke(x+cos(ang)*sr,5+u*3.5,z+sin(ang)*sr,(17+u*7)*pow(p,.45)*fade,0xe2f5fa)}
    }else{
     const stemH=min(165*pow(p,.52),18+u*48);
     if(u<5.4){
      const surgeR=22+u*30*pow(p,.56),sf=max(0,1-u/5.4);
      for(let j=0;j<26;j++){
       const ang=j*TAU/26+u*.08,sx=x+cos(ang)*surgeR,sz=z+sin(ang)*surgeR;
       smoke(sx,max(1.5,terrainAt(sx,sz)+4+u*2.2),sz,(14+u*8)*sf*pow(p,.45),u<.8?0xe0bc92:0x665b53);
      }
     }
     for(let j=0;j<16;j++){
      const f=j/16,sy=gy+6+f*stemH;
      const col=u<1.8&&f>.35?0xe8863a:f<.25?0x766a62:0x524944;
      smoke(x+sin(j*2.1+u*1.6)*3,sy,z+cos(j*2.4+u)*3,(12+f*13)*pow(p,.45)*fade,col);
     }
     if(u>.55&&u<5.8){
      for(const [hf,rf] of [[.58,1.0],[.74,.78]]){
       const skirtY=gy+stemH*hf,skirtR=(18+min(26,u*7))*pow(p,.5)*rf;
       for(let j=0;j<16;j++){
        const ang=j*TAU/16;
        smoke(x+cos(ang)*skirtR,skirtY,z+sin(ang)*skirtR,(11+u*1.5)*pow(p,.42)*fade*.92,0xf4f9fc);
       }
      }
     }
     const capR=(22+min(58,u*19))*pow(p,.54);
     for(let j=0;j<28;j++){
      const ang=j*TAU/28+u*.18,ringF=j%2===0?1:.58;
      const cx2=x+cos(ang)*capR*ringF,cz2=z+sin(ang)*capR*ringF;
      const cy2=gy+stemH+(j%2===0?0:15*pow(p,.45))+sin(j*3+u*2)*6;
      const capCol=u<2.0?(j%2===0?0xe87b2e:0x8a5e4a):(j%2===0?0x66564c:0x423b37);
      smoke(cx2,cy2,cz2,(24+u*5)*pow(p,.48)*fade,capCol);
      if(u<3.2&&j%4===0)glow(cx2,cy2-5,cz2,(3.2-u)*14*pow(p,.45),0xff7a22);
     }
     if(u>.4&&u<4.2&&sin(t*31+x)>.91){
      boltLight.position.set(x,gy+stemH*.8,z);boltLight.intensity=1200;
      for(let s=0;s<6;s++)light(x+sin(s*5+t*19)*16,gy+stemH*.5+s*10,z+cos(s*4+t*15)*16,.8,11,.8,0xc4f6ff,sin(s)*.5,0,cos(s)*.5);
     }
    }
   }
  }else if(k===1){
   const pR=a*145,sR=a*85;
   if(pR<290)putRing(x,max(.6,gy+.9),z,pR,e.isSeaquake?0x72f0ff:0x9ceeff,clamp(.52*(1-pR/290),0,.52));
   if(sR<220*sqrt(p))putRing(x,max(.6,gy+1.0),z,sR,0xffbc5e,clamp(.86*(1-sR/(220*sqrt(p))),0,.86));
   if(e.aftershock){const aR=(a-2.75)*80;if(aR>0&&aR<140)putRing(x,max(.6,gy+1.0),z,aR,0xff8654,clamp(.64*(1-aR/140),0,.64))}
  }else if(k===3){
   // Climactic initial pyroclastic surge (persistent summit plume & caldera glow handled below for ALL volcanoes!)
   if(a>.5&&a<4.4){
    const pr=(a-.5)*34*sqrt(p),pf=max(0,1-(a-.5)/3.9);
    for(let j=0;j<24;j++){const ang=j*TAU/24+a*.2,px=x+cos(ang)*pr,pz=z+sin(ang)*pr;smoke(px,terrainAt(px,pz)+5,pz,(14+pr*.22)*pf,0x5c4b44)}
   }
  }else if(k===5){
   // ---- MODE 5: 3D SUPER TYPHOON (SPIRAL CLOUD DECK, CLEAR EYE, TOWERING EYEWALL, RAINBANDS & FIRESTORM!) ----
   const env=min(1,a*1.8)*clamp((e.duration-a)*.85,0,1);
   if(tyIdx<typhoonVortices.length){
    const tv=typhoonVortices[tyIdx++];
    tv.visible=true;tv.position.set(x,44,z);
    tv.scale.set(e.outerR*2.25,1,e.outerR*2.25);
    tv.material.uniforms.clock.value=t;
    tv.material.uniforms.alpha.value=env*.94;
    tv.material.uniforms.fire.value=e.firestorm;
   }
   // Volumetric 3D Eyewall Cloud Stadium & Counter-Clockwise Spiral Rainbands!
   const spin=-t*2.4;
   for(let j=0;j<28;j++){
    const ang=j*TAU/28+spin,r=e.eyeR*(1.12+.18*sin(j*3));
    const wx=x+cos(ang)*r,wz=z+sin(ang)*r;
    const wallCol=e.firestorm>.4?(j%2?0xd96426:0x664038):(lightMode===2?0x3a4d66:0xe8f1f8);
    smoke(wx,36+(j%3)*11,wz,(19+8*(j%2))*sqrt(p)*env,wallCol);
    if(e.firestorm>.35&&j%3===0)glow(wx,26+(j%2)*14,wz,24*e.firestorm*env,0xff6a1a);
   }
   for(let arm=0;arm<3;arm++)for(let s=1;s<=7;s++){
    const f=s/7,r=e.eyeR*1.35+f*(e.outerR*.92-e.eyeR*1.35);
    const ang=arm*TAU/3+spin*.78-f*2.35;
    const bx=x+cos(ang)*r,bz=z+sin(ang)*r;
    smoke(bx,28+f*12,bz,(22+f*16)*(1-f*.35)*sqrt(p)*env,lightMode===2?0x2e3f57:0xd4e2ee);
    // Diagonal torrential rain curtains & sea spray beneath rainbands!
    if(s%2===1){
     const gy2=max(0,terrainAt(bx,bz));
     light(bx,gy2+14,bz,.35,24,.35,e.firestorm>.5&&s<3?0xff9c48:0xa6d8f5,.28,ang,.22);
    }
   }
   // Eyewall Super-Lightning!
   if(sin(t*27+x*.1)>.92){
    const la=t*7,lx=x+cos(la)*e.eyeR*1.3,lz=z+sin(la)*e.eyeR*1.3;
    boltLight.position.set(lx,42,lz);boltLight.intensity=960*env;
    for(let s=0;s<5;s++)light(lx+sin(s*3+t*17)*5,8+s*8,lz+cos(s*4+t*13)*5,.65,9,.65,0xd8f2ff,sin(s)*.4,0,cos(s)*.4);
   }
  }
 }

 // ==========================================================================
 // 13. DRAW WORLD + PERSISTENT VOLCANOES + 3D CARTOGRAPHIC LABELS
 // ==========================================================================
 // Sort labels once by cartographic priority: Major Cities -> Iconic Mountains -> Regional Cities -> Seas
 labelNodes.sort((a,b)=>{
  const pr=x=>x.cap?0:x.kind==='mtn'?1:x.kind==='city'?2:3;
  return pr(a)-pr(b);
 });
 function updateMapLabels(){
  if(!labelsOn||activeCine)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const placed=[];
  for(const lb of labelNodes){
   if(zoom<lb.minZ*2/S||zoom>lb.maxZ){
    if(lb.el.style.display!=='none')lb.el.style.display='none';
    continue;
   }
   const yH=lb.kind==='sea'?1.5:(max(0,terrainAt(lb.x,lb.z))+(lb.kind==='mtn'?16:19));
   projV.set(lb.x,yH,lb.z).project(camera);
   if(projV.z>1||projV.x<-1.04||projV.x>1.04||projV.y<-1.04||projV.y>1.04){
    if(lb.el.style.display!=='none')lb.el.style.display='none';
    continue;
   }
   const sx=(projV.x*.5+.5)*w,sy=(-projV.y*.5+.5)*h;
   const hw=lb.text.length*5.2+16,hh=12;
   let clash=false;
   for(let i=0;i<placed.length;i++){
    const o=placed[i];
    if(abs(sx-o[0])<(hw+o[2])&&abs(sy-o[1])<(hh+o[3])){clash=true;break}
   }
   if(clash){
    if(lb.el.style.display!=='none')lb.el.style.display='none';
    continue;
   }
   placed.push([sx,sy,hw,hh]);
   lb.el.style.display='block';
   lb.el.style.transform=`translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-50%)`;
  }
 }

 // Cull in camera space so orbit, tilted views and flyovers use the same LOD.
 const cityFrustum=new T.Frustum(),cityMatrix=new T.Matrix4(),bounds=new T.Sphere();
 const skyline=batch(cube,matte,TOTAL_BLDG,false);
 const cityDetail=batch(cube,matte,10000,false),foliage=batch(canopy,matte,2800,false);
 function visibleAt(x,y,z,r){
  bounds.center.set(x,y,z);bounds.radius=r;
  return cityFrustum.intersectsSphere(bounds)
 }
 function drawDistricts(){
  cityFrustum.setFromProjectionMatrix(cityMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  if(zoom<1.65||activeCine)return;
  for(const {x,z,alongX,artery,phase} of streets){
   if(abs(x-panX)>245||abs(z-panZ)>245||!visibleAt(x,6,z,14))continue;
   const dx=alongX?1:0,dz=1-dx,width=artery?2.55:1.82;
   const y=terrainAt(x,z);
   for(const side of [-1,1]){
    const end=terrainAt(x+dx*7*side,z+dz*7*side);
    if(min(y,end)<.7||abs(y-end)>2.1)continue;
    const slope=atan2((end-y)*side,7),X=x+dx*3.5*side,Z=z+dz*3.5*side;
    const rx=-dz*slope,rz=dx*slope,H=(y+end)*.5;
    cityDetail(X,H+.035,Z,alongX?7.22:width,.19,alongX?width:7.22,artery?0x39434b:0x50565b,rx,0,rz);
    if(zoom>3.7||artery){
     cityDetail(X,H+.16,Z,alongX?4.5:.065,.035,alongX?.065:4.5,artery?0xfbc069:0xe5e5dc,rx,0,rz);
    }
   }
   if(y<.85||zoom<3.7||!artery)continue;
   const X=x-dz*1.33,Z=z+dx*1.33;
   cityDetail(X,y+.96,Z,.1,1.9,.1,0x64727a);
   if(lightMode&&powerAt(X,Z,t)>.25)light(X,y+1.96,Z,.28,.16,.28,0xffd698);
   if(phase>.4){
    const u=((streetTime(x,z)*3.4+phase*14)%14)-7;
    const cx=x+dx*u+dz*.6,cz=z+dz*u-dx*.6,cy=terrainAt(cx,cz);
    if(cy<.9||flooded(cx,cz))continue;
    cityDetail(cx,cy+.34,cz,alongX?1.2:.55,.32,alongX?.55:1.2,phase>.8?0xb55638:0xd6dce1);
    cityDetail(cx,cy+.55,cz,alongX?.64:.47,.18,alongX?.47:.64,0x34475b);
   }
  }
  for(const {x,z,park} of greens){
   if(abs(x-panX)>210||abs(z-panZ)>210||!visibleAt(x,6,z,10))continue;
   const y=terrainAt(x,z);
   if(y<.9)continue;
   if(park)cityDetail(x,y,z,5.84,.26,5.84,0x60834c);
   for(let j=-1;j<=1;j++){
    const X=x+j*1.52,Z=z+sin(x+j)*1.4,H=terrainAt(X,Z);
    if(H<.9)continue;
    if(zoom>4)cityDetail(X,H+.75,Z,.22,1.5,.22,0x614939);
    foliage(X,H+1.6,Z,2.1,2.8+sin(z+j),2.1,j===0?0x628344:0x35644d);
   }
  }
 }

 function drawWorld(){
  for(let j=staticCount;j<batches.length;j++)batches[j].count=0;
  flare.intensity=0;boltLight.intensity=0;domeIdx=0;ringIdx=0;fbIdx=0;tyIdx=0;
  asteroidMesh.visible=false;bowShockMesh.visible=false;
  for(const m of shockDomes)m.visible=false;
  for(const m of shockRings)m.visible=false;
  for(const m of fireballs)m.visible=false;
  for(const m of typhoonVortices)m.visible=false;
  let twi=0;
  for(const e of events)if(e.k===2&&twi<uWaveA.length){
   uWaveA[twi].set(waveRadius(e),e.p*2.4,0,0);
   uWaveB[twi++].set(e.x,e.z,0,0);
  }
  for(;twi<uWaveA.length;twi++)uWaveA[twi].set(0,0,0,0);

  skyMat.uniforms.ash.value=ashHaze;skyMat.uniforms.flash.value=skyFlash;seaMat.uniforms.ash.value=ashHaze;
  atmoCloudMat.uniforms.clock.value=t;
  const cloudAlpha=activeCine||heliMode?0:(.35*clamp(1-(zoom-1.35)/1.45,0,1));
  atmoCloudMat.uniforms.alpha.value=cloudAlpha;
  atmoCloudMesh.visible=cloudAlpha>.01;
  const L=LIGHT_PRESETS[lightMode];
  renderer.toneMappingExposure=L.exp+skyFlash*.72;
  scene.fog.color.setHex(L.fog).lerp(tint.setHex(0x3a322e),ashHaze*.7);

  if(activeCine&&camera.position.y>120){
   const ca=clamp((camera.position.y-120)/100,0,1);
   for(const c of cloudDeck)smoke(c.x,c.y,c.z,c.r*ca,lightMode===2?0x283448:0xdce8f2);
  }

  drawDistricts();
  for(const b of buildings){
   const {x,z,h,w,d,col,dx,dz}=b,v=max(0,b.fall);
   if(!visibleAt(x,h*.68+5,z,h*(v>0?1.6:.72)+15))continue;
   const groundY=terrainAt(x,z);
   if(v>=1){
    if(b.vaporized||max(abs(x),abs(z))>PAN_LIM)continue;
    const rubbleN=min(floor(h*.38)+2,5);
    for(let j=0;j<rubbleN;j++){
     const dist=j*.62,U=x+dx*dist+sin(j*8+x)*1.6,V=z+dz*dist+cos(j*8+z)*1.6;
     box(U,terrainAt(U,V)+.42+j*.18,V,2.2+sin(j)*.7,.55,1.9,j%3?0x57524c:0x7d7a74,j*.36,x+j,j*.55);
    }
    if(h>=16&&zoom>1.8&&abs(x-panX)<260&&abs(z-panZ)<260){
     metalDyn(x+dx*1.4,groundY+.8,z+dz*1.4,.28,3.6,.28,0x646c74,.85,x,.6);
    }
    continue;
   }
   const isPancake=v>0&&b.cMode===2,isSnap=v>0&&b.cMode===1;
   const tilt=isPancake?v*v*.22:v*v*1.38,swayFreq=max(6.5,24-h*.5);
   const swayAng=sin(t*swayFreq+x*.15)*b.sway*(.22+h*.01);
   const rx=dz*tilt,rz=-dx*tilt+swayAng;
   const totalH=h*1.35*(1-v*v*(isPancake?.86:.62));
   const dmgTint=b.hp<1?(b.fire>0?0x7d4c3e:0x9b867d):col;
   const hasPwr=powerAt(x,z,t)>.25;

   // EMP electrical arc sparks during power grid flicker!
   if(pwrFlickering&&pwrEmp[pwrCell(x,z)]&&h>=16&&sin(t*53+x*7)>.88){
    light(x,groundY+totalH+.8,z,1.4,1.4,1.4,0x8ef2ff);
   }

   if(!b.landmark&&!v&&!b.fire&&(zoom<1.25||abs(x-panX)>380||abs(z-panZ)>380)){
    skyline(x,groundY+totalH*.5,z,w,totalH,d,dmgTint);
    continue;
   }
   if(b.tank){
    const th=totalH*.9;
    tankBatch(x,groundY+th*.5,z,w,th,w,dmgTint,rx,0,rz);
    if(v===0)tankBatch(x,groundY+th+.15,z,w*.95,.3,w*.95,0x737d85);
    continue;
   }
   if(b.namsan){
    tankBatch(x,groundY+totalH*.45,z,1.15,totalH*.9,1.15,dmgTint,rx,0,rz);
    tankBatch(x,groundY+totalH*.76,z,3.6,2.8,3.6,0xd6e2ec,rx,0,rz);
    if(v===0&&hasPwr)light(x,groundY+totalH+2.6,z,.55,.55,.55,0xff3838);
    continue;
   }
   if(b.spire){
    const h1=totalH*.52,h2=totalH*.3,h3=totalH*.18;
    const snap2=isSnap?1.45:1,rx2=rx*snap2,rz2=rz*snap2;
    walls[0](x-sin(rz)*h1*.5,groundY+h1*.5,z+sin(rx)*h1*.5,w,h1,d,dmgTint,rx,0,rz);
    walls[0](x-sin(rz)*h1-sin(rz2)*h2*.5,groundY+h1+h2*.5,z+sin(rx)*h1+sin(rx2)*h2*.5,w*.74,h2,d*.74,dmgTint,rx2,0,rz2);
    walls[0](x-sin(rz)*h1-sin(rz2)*(h2+h3*.5),groundY+h1+h2+h3*.5,z+sin(rx)*h1+sin(rx2)*(h2+h3*.5),w*.46,h3,d*.46,dmgTint,rx2,0,rz2);
    if(v===0){
     metalDyn(x,groundY+totalH+3.5,z,.24,7,.24,0x82909c);
     if(hasPwr)light(x,groundY+totalH+7.2,z,.5,.5,.5,sin(t*3.8+x)>0?0xff3030:0xff9a62);
    }
   }else if(isSnap&&h>=9){
    // Segmented Mid-Tower Structural Buckle: lower stump stays upright while upper half snaps & shears off!
    const lowH=totalH*.46,upH=totalH*.54;
    const lrx=rx*.32,lrz=rz*.32,urx=dz*(v*v*1.78),urz=-dx*(v*v*1.78)+swayAng;
    const jx=x-sin(lrz)*lowH,jy=groundY+lowH*cos(lrx)*cos(lrz)-v*v*lowH*.35,jz=z+sin(lrx)*lowH;
    walls[b.style](x-sin(lrz)*lowH*.5,groundY+lowH*.5,z+sin(lrx)*lowH*.5,w,lowH,d,dmgTint,lrx,0,lrz);
    walls[b.style](jx-sin(urz)*upH*.5,max(groundY+.5,jy+upH*.5*cos(urx)*cos(urz)),jz+sin(urx)*upH*.5,w*.96,upH,d*.96,dmgTint,urx,v*.35,urz);
    smoke(jx,max(groundY+2,jy),jz,6.5+v*6,0xb2a495);
   }else{
    const mainH=b.landmark?totalH*.72:totalH,my=mainH*.5;
    walls[b.style](x-sin(rz)*my,groundY+my*cos(rx)*cos(rz),z+sin(rx)*my,w,mainH,d,dmgTint,rx,0,rz);
    if(b.landmark){
     const upH=totalH*.28,uy=mainH+upH*.5;
     walls[0](x-sin(rz)*uy,groundY+uy*cos(rx)*cos(rz),z+sin(rx)*uy,w*.72,upH,d*.72,dmgTint,rx,0,rz);
    }
    if(isPancake){
     // Floor-pancake implosion: horizontal dust rings puffing out from compressed floor slabs!
     for(let s=0;s<3;s++){
      const pa=s*TAU/3+v*3;
      smoke(x+cos(pa)*(w*.7+v*8),groundY+1.8+totalH*(s*.35),z+sin(pa)*(d*.7+v*8),7.5+v*8,0xb5a899);
     }
    }
    if(v===0&&zoom>2.6&&abs(x-panX)<210&&abs(z-panZ)<210){
     const Y=groundY+totalH,r=b.landmark?.7:1;
     const roofTone=sin(x*31+z*17);
     cityDetail(x,Y+.09,z,w*r,.18,d*r,b.style===3?0x587689:roofTone>.42?0x637e78:roofTone<-.48?0x676e78:0xa4a19a);
     if(b.style===3){
      for(let n=-1;n<=1;n++)cityDetail(x+n*1.4,Y+.19,z,.66,.1,d*.85,0xb4c5c9);
     }else{
      if(h<6&&roofTone<-.35){
       for(const side of [-1,1])cityDetail(x,Y+.58,z+side*d*.25,w*1.03,.19,d*.56,roofTone<-.75?0x884e3e:0x425875,side*atan2(1.6,d));
      }else{
       cityDetail(x-w*.14*roofTone,Y+.52,z+d*.12,w*.36,.8,d*.32,0xbfc3be);
       if(zoom>4&&roofTone>-.5)for(let n=0;n<2;n++)cityDetail(x+w*.27,Y+.32,z-.75+n,.65,.34,.68,0x586670);
      }
     }
    }
    if(v===0&&(b.landmark||h>=16)){
     const X=x-sin(rz)*totalH,Y=groundY+totalH*cos(rx)*cos(rz),Z=z+sin(rx)*totalH;
     metalDyn(X,Y+2.8,Z,.2,5.6,.2,0x6b747d);
     if(hasPwr)light(X,Y+5.8,Z,.42,.42,.42,sin(t*3.8+x)>0?0xff3030:0xff9a62);
    }
   }
   if(v>0&&v<.75)smoke(x+sin(h)*2,groundY+3,z+cos(h)*2,9.2,0xa89b8d);
   if(b.fire>0&&v<.75){
    const Y=groundY+totalH;
    glow(x,Y+2.5,z,9.0+sin(t*13+x)*2.4,0xff7426);
    // Wind-tilted urban fire smoke plume
    smoke(x+3.5+sin(t*2+x)*2,Y+7.2,z-.9,8.2,0x2a2524);
   }
  }

  // Street-level rolling building collapse dust surges!
  for(const ds of dustSurges){
   if(!visibleAt(ds.x,4,ds.z,ds.rMax+10))continue;
   const u=ds.age/ds.life,rad=ds.r0+(ds.rMax-ds.r0)*(1-pow(1-u,2.2)),fade=1-u;
   const gy=max(0,terrainAt(ds.x,ds.z));
   for(let k2=0;k2<8;k2++){
    const ang=k2*TAU/8+ds.x*.2;
    smoke(ds.x+cos(ang)*rad,gy+2.2+u*2.8,ds.z+sin(ang)*rad,(6.5+u*7.5)*fade,0xb0a292);
   }
  }

  // Mountain & Foothill Forest Wildfires!
  for(const g of forestGroves)if(g.fire>0&&visibleAt(g.x,g.y+8,g.z,26)){
   const f=min(1,g.fire*.45);
   glow(g.x,g.y+3.5,g.z,(12+sin(t*15+g.x)*3)*f,0xff6a18);
   smoke(g.x+5+sin(t*1.8+g.z)*2,g.y+10,g.z-1.5,11*f,0x342e2c);
   smoke(g.x+12+cos(t*1.4+g.x)*3,g.y+18,g.z-3.2,15*f,0x48423f);
  }

  // Floating Urban Debris Rafts churning on Muddy Floodwater!
  if(wet&&zoom>1.35){
   const i0=max(0,floor((panX-290-F_MIN)/F_CELL)),i1=min(FN-1,floor((panX+290-F_MIN)/F_CELL));
   const j0=max(0,floor((panZ-290-F_MIN)/F_CELL)),j1=min(FN-1,floor((panZ+290-F_MIN)/F_CELL));
   let debCount=0;
   for(let j=j0;j<=j1&&debCount<72;j++)for(let i=i0;i<=i1&&debCount<72;i++){
    const idx=j*FN+i,wd=waterDepth[idx];
    if(wd<.26||((i*17+j*31)&3)!==0)continue;
    const wx=F_MIN+i*F_CELL+sin(t*1.4+idx)*2.4,wz=F_MIN+j*F_CELL+cos(t*1.2+idx*.7)*2.4;
    const wy=terrainAt(wx,wz)+wd+.18;
    debCount++;
    box(wx,wy,wz,2.4,.38,1.15,(i+j)%3===0?0x9e4b2e:(i+j)%2?0x695542:0x385e78,sin(t*2+idx)*.18,t*.55+idx,cos(t*1.7+idx)*.18);
   }
  }

  for(const sp of bridgeSpans){
   const f=max(0,sp.fall),y=sp.y0-f*f*12;
   box(sp.x,y,sp.z,sp.len,.8,4.2,0x586068,f*.4,-sp.ang,f*.55);
   if(lightMode>=1&&f===0&&powerAt(sp.x,sp.z,t)>.25)light(sp.x,y+1.0,sp.z,.32,.32,.32,0xffe4a0);
  }

  for(const c of cars){
   box(c.x,c.y,c.z,1.1,.7,2.2,c.col,c.drift*6,-c.ang+PI/2,c.drift*3.5);
   if(lightMode>=1&&!c.stopped)light(c.x,c.y+.2,c.z,.45,.2,.45,0xfff2c2);
  }

  // 12 Articulated 6-Car High-Speed Trains (KTX / Shinkansen / CRH)!
  for(const tr of trains){
   if(!visibleAt(tr.x,8,tr.z,45))continue;
   const ca=cos(tr.ang),sa=sin(tr.ang),yawTr=-tr.ang+PI/2;
   const hasPwr=powerAt(tr.x,tr.z,t)>.25;
   for(let k2=0;k2<6;k2++){
    const off=(k2-2.5)*4.6*tr.dir;
    const jigg=tr.derailed?(k2%2===0?1:-1)*1.65:0;
    const cx=tr.x+ca*off-sa*jigg,cz=tr.z+sa*off+ca*jigg;
    const cy=max(.2,terrainAt(cx,cz))+.72;
    const carYaw=yawTr+(tr.derailed?(k2%2===0?.42:-.42):0);
    const carRoll=tr.derailed?(k2%2===0?.32:-.28):0;
    const isEnd=k2===0||k2===5;
    box(cx,cy,cz,1.42,1.12,isEnd?4.3:4.1,tr.bodyCol,0,carYaw,carRoll);
    box(cx,cy+.52,cz,1.46,.22,3.9,tr.stripeCol,0,carYaw,carRoll);
    if(lightMode>=1&&!tr.derailed&&hasPwr)light(cx,cy+.15,cz,1.48,.24,3.2,0xfff0c4,0,carYaw,0);
    if(tr.stopped&&!tr.derailed&&isEnd)light(cx,cy+.1,cz,.9,.28,.4,0xff2e2e,0,carYaw,0);
   }
   if(tr.derailed){
    smoke(tr.x,max(1,terrainAt(tr.x,tr.z))+3.5,tr.z,8.5,0x48423e);
   }
  }

  // 18 Commercial Airliners (fuselage, swept wings, tail fin, wingtip nav strobes & twin contrails!)
  for(const pl of planes){
   if(!visibleAt(pl.x,pl.y,pl.z,55))continue;
   const yawPl=-pl.ang+PI/2,pitchPl=pl.downed?.12:pl.crashed?-.52:0,rollPl=pl.downed?.65:pl.bank;
   const bodyC=pl.downed?0x46403d:pl.col;
   // Fuselage, swept wings & vertical stabilizer
   metalDyn(pl.x,pl.y,pl.z,2.1,2.0,13.5,bodyC,pitchPl,yawPl,rollPl);
   metalDyn(pl.x-pl.dx*1.1,pl.y+.1,pl.z-pl.dz*1.1,13.2,.32,3.2,bodyC,pitchPl,yawPl,rollPl);
   box(pl.x-pl.dx*5.4,pl.y+1.8,pl.z-pl.dz*5.4,.36,2.8,2.4,pl.downed?0x383330:pl.tailCol,pitchPl,yawPl,rollPl);
   if(!pl.downed){
    const nx=-pl.dz,nz=pl.dx;
    if(sin(t*7+pl.u0*20)>-.2){
     light(pl.x+nx*6.5,pl.y+.2,pl.z+nz*6.5,.65,.65,.65,0x38ff5a);
     light(pl.x-nx*6.5,pl.y+.2,pl.z-nz*6.5,.65,.65,.65,0xff3838);
    }
    if(sin(t*11+pl.u0*31)>.7)light(pl.x-pl.dx*6.6,pl.y+2.9,pl.z-pl.dz*6.6,.8,.8,.8,0xffffff);
    if(pl.crashed){
     glow(pl.x,pl.y,pl.z,9.5,0xff7420);
     for(let s=1;s<=5;s++)smoke(pl.x-pl.dx*s*5,pl.y+s*2.4,pl.z-pl.dz*s*5,4.5+s*1.8,0x2a2422);
    }else{
     // High-altitude twin condensation trails (contrails)
     for(let s=1;s<=6;s++){
      const bx=pl.x-pl.dx*(7+s*6.5),bz=pl.z-pl.dz*(7+s*6.5);
      smoke(bx+nx*2.2,pl.y-.2,bz+nz*2.2,2.4+s*1.05,lightMode===2?0x3b4d66:0xf0f7fc);
      smoke(bx-nx*2.2,pl.y-.2,bz-nz*2.2,2.4+s*1.05,lightMode===2?0x3b4d66:0xf0f7fc);
     }
    }
   }else if(events.length){
    smoke(pl.x,pl.y+3,pl.z,8.5,0x2e2826);
   }
  }

  for(const sh of ships){
   if(sh.sink>=.98&&terrainAt(sh.x,sh.z)<0)continue;
   const yawSh=atan2(sh.dx,sh.dz);
   box(sh.x,sh.y+.9,sh.z,sh.w,2.0,sh.len,sh.sunk?0x453e3b:sh.col,sh.pitch,yawSh,sh.roll);
   box(sh.x,sh.y+2.5,sh.z,sh.w*.75,2.2,sh.len*.26,0xeef3f6,sh.pitch,yawSh,sh.roll);
   if(!sh.sunk){
    box(sh.x,sh.y+2.1,sh.z,sh.w*.72,1.2,sh.len*.45,0xc46b38,0,yawSh,0);
    light(sh.x-sh.dx*sh.len*.65,.12,sh.z-sh.dz*sh.len*.65,sh.w*.7,.08,sh.len*.5,0xbce8f5,0,yawSh);
   }
   if(sh.fire>0){
    glow(sh.x,max(1,sh.y+3.5),sh.z,9,0xff7222);
    smoke(sh.x,max(2,sh.y+6),sh.z,8.5,0x241f1e);
   }
  }

  for(const ej of ejecta){
   magma(ej.x,ej.y,ej.z,2.4,2.4,2.4,0xffb442,ej.age*9);
   glow(ej.x,ej.y,ej.z,9.5,0xff7c24);
   smoke(ej.x-ej.vx*.06,ej.y-ej.vy*.06,ej.z-ej.vz*.06,6.5,0x4c403a);
  }

  for(const cr of craters){
   const cool=clamp(1-cr.age/18,0,1),cy=terrainAt(cr.x,cr.z);
   if(cool>.05){
    if(cy<-.2)for(let s=0;s<5;s++)smoke(cr.x+sin(t+s*2)*cr.R*.32,2.2+((t*2.5+s*.8)%4.5),cr.z+cos(t*1.2+s*2)*cr.R*.32,cr.R*.5*cool,0xd9e8ec);
    else glow(cr.x,cy+3.5,cr.z,cr.R*1.65*cool,cr.isNuke?0x94ff6b:0xff6820);
   }
   for(let j=0;j<20;j++){
    const ang=j*TAU/20+cr.x,rad=cr.R*(.98+sin(j*7)*.14);
    const rx=cr.x+cos(ang)*rad,rz=cr.z+sin(ang)*rad;
    stone(rx,terrainAt(rx,rz)+.8,rz,3.5+cr.p*1.4,2.0+abs(sin(j))*1.3,3.2+cr.p*1.2,0x3c342e,j,ang);
   }
  }

  for(const p of cracks)if(t>=p.start)box(p.x,terrainAt(p.x,p.z)+.25,p.z,11,.4,2.2,0x221719,0,-p.angle);

  // PERSISTENT ACTIVE VOLCANOES: permanent glowing caldera magma lake, rising ash plume (bent by westerlies!), lava fountain & lightning!
  for(const v of volcanoes){
   const topY=terrainAt(v.x,v.z)+5.5;
   const pulse=.85+.25*sin(t*3.8+v.x);
   magma(v.x,topY-1.5,v.z,v.R*.28,2.4,v.R*.28,pulse>.95?0xffde58:0xff5814,t*.4);
   glow(v.x,topY+6,v.z,36*sqrt(v.p)*pulse,0xff7426);
   radiate(v.x,topY+24,v.z,380*v.p*pulse,0xff641e);
   for(let j=0;j<28;j++){
    const u=(t*.24+j*.618+v.phase)%1;
    const alt=topY+u*135*sqrt(v.p),spread=u>.6?(u-.6)*92*sqrt(v.p):(5+u*16),ang=j*2.399+u*2;
    smoke(v.x+cos(ang)*spread+u*44,alt,v.z+sin(ang)*spread-u*9,(17+u*42)*min(1,(1-u)*4.8)*sqrt(v.p),u<.14?0xc45824:0x363232);
   }
   for(let j=0;j<6;j++){
    const u=(t*1.1+j*.167+v.phase)%1;
    const ang=j*TAU/6+v.phase+floor(t*1.1+j*.167)*1.7;
    const rBomb=u*v.R*.72,yBomb=topY+u*(1-u)*58*sqrt(v.p);
    magma(v.x+cos(ang)*rBomb,yBomb,v.z+sin(ang)*rBomb,1.8,1.8,1.8,0xffb438,t*8+j);
   }
   if(sin(t*29+v.x)>.95){
    boltLight.position.set(v.x,topY+56,v.z);boltLight.intensity=860;
    for(let s=0;s<6;s++)light(v.x+sin(s*4+t*17)*10,topY+20+s*10,v.z+cos(s*3+t*13)*10,.7,10,.7,0xd8ecff,sin(s)*.4,0,cos(s)*.5);
   }
  }

  // Westerly Jet-Stream Drifting Volcanic Ash & Radioactive Fallout Clouds!
  for(const fp of falloutPlumes){
   const u=fp.age/fp.life,fade=sin(PI*clamp(u,0,1))*.92;
   const rad=fp.r0+fp.age*17,col=fp.isNuke?0x5c6352:0x4b4745;
   for(let k2=0;k2<14;k2++){
    const ang=k2*2.399+fp.age*.15,rr=rad*sqrt((k2+.5)/14);
    const px=fp.x+cos(ang)*rr*1.25,pz=fp.z+sin(ang)*rr*.82;
    smoke(px,108+(k2%3)*14,pz,(30+rad*.34)*fade,col);
   }
  }

  // Persistent glowing molten lava rivers!
  for(let li=0;li<lava.length;li++){
   const p=lava[li],hot=!p.cold,ly=terrainAt(p.x,p.z);
   stone(p.x,ly+.95,p.z,8.8,2.0,8.8,hot?0x9e220c:0x2b262c);
   if(hot){
    magma(p.x,ly+1.75,p.z,6.8,1.05,6.8,sin(t*7+p.x)>.3?0xffd242:0xff5a14);
    if(li%5===0)glow(p.x,ly+3.2,p.z,13,0xff6e20);
   }
  }

  for(const e of events)if(e.k!==2)drawEvent(e);

  for(const p of particles){
   if(p.smoke){smoke(p.x,p.y,p.z,p.size*(1+p.age*.85)*min(1,(p.life-p.age)*1.4)*1.75,p.color)}
   else magma(p.x,p.y,p.z,p.size,p.size,p.size,p.color,p.age*8);
  }

  if(overlay){
   for(const b of buildings){
    const bo=powerAt(b.x0,b.z0,t)<.25;
    const col=b.fall>=0?0xff3b2f:b.fire>0?0xff7a22:b.hp<.999?0xffbe2e:b.wet?0x38baff:bo?0xa65cff:0x4ce09a;
    const gy=terrainAt(b.x0,b.z0);
    light(b.x0,b.fall>=0?gy+3.5:gy+b.h*1.35+3,b.z0,4.5,.45,4.5,col);
   }
   for(const cr of craters)putRing(cr.x,max(.8,terrainAt(cr.x,cr.z)+2.4),cr.z,cr.R*1.15,cr.isNuke?0x7eff6b:0xff5238,.82);
  }

  for(const b of batches.slice(staticCount))if(b.count){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
  seaMat.uniforms.clock.value=t;floodMat.uniforms.clock.value=t;
  skyDome.position.copy(camera.position);
  renderer.render(scene,camera);
  updateMapLabels();
  observe();
  if(t>=noticeUntil){
   $('output').textContent=destroyed===TOTAL_BLDG?'동아시아 초토화 완료 · 복구로 다시 시작하세요':modes[mode][2];
   noticeUntil=Infinity
  }
 }

 // ==========================================================================
 // 14. CONTINENT-TO-STREET ZOOM, FREE GROUND-LOCKED PAN, LIVE HELI CAM & CINEMATIC
 // ==========================================================================
 const PAN_LIM=1040*S;
 let panX=80*S,panZ=60*S,velPanX=0,velPanZ=0,carry=0;
 const touches=new Map(),keys=new Set();
 const ray=new T.Raycaster(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0);
 const gPt0=new T.Vector3(),gPt1=new T.Vector3();
 let twoState=null,raf=0,last=performance.now(),disposed=false;

 const JUMP_TARGETS={
  asia:{panX:120*S,panZ:95*S,zoom:.56/S,yaw:.05,pitch:.96},
  korea:{panX:30*S,panZ:42*S,zoom:1.44/S,yaw:.12,pitch:.76},
  seoul:{panX:0,panZ:0,zoom:3.2,yaw:.51,pitch:.54},
  busan:{panX:98*S,panZ:146*S,zoom:3.4,yaw:.46,pitch:.52},
  tokyo:{panX:612*S,panZ:108*S,zoom:3.3,yaw:.45,pitch:.52},
  shanghai:{panX:-264*S,panZ:376*S,zoom:3.3,yaw:.42,pitch:.54},
  beijing:{panX:-508*S,panZ:-144*S,zoom:3.2,yaw:.38,pitch:.55},
  baekdu:{panX:52*S,panZ:-270*S,zoom:2.9,yaw:.32,pitch:.56},
  fuji:{panX:562*S,panZ:128*S,zoom:3.4,yaw:.55,pitch:.48}
 };
 root.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
  endCinematic();velPanX=velPanZ=0;
  camTween={...JUMP_TARGETS[b.dataset.jump]};
  notify(b.textContent+' 지역으로 이동',1.6);
 });

 const citySelect=$('.jumps select');
 for(const [name] of CITIES)if(cityViews.has(name))citySelect.add(new Option(name,name));
 citySelect.onchange=()=>{
  const name=citySelect.value,target=cityViews.get(name);
  if(!target)return;
  endCinematic();velPanX=velPanZ=0;
  camTween={panX:target.X,panZ:target.Z,zoom:6.5,yaw:.63,pitch:.93};
  notify(name+' · 도심 근접 보기',1.6);
  citySelect.value='';citySelect.blur();
 };

 function pose(dtCam=0){
  const offset=smallMotion?0:shake;
  if(activeCine){
   const e=activeCine.e,a=e.a,entry=e.entryT,mp=meteorPos(e),isNuke=e.k===4,cutT=entry-(isNuke?.62:.75);
   const dirV=isNuke?nukeDir:meteorDir;
   if(a<cutT){
    const frac=clamp(a/cutT,0,1),camShake=smallMotion?0:pow(frac,2.0)*(isNuke?2.6:3.2),sweep=frac*frac*(3-2*frac);
    const sideDist=(isNuke?18:26)+frac*15;
    const cx=mp.x+sideDist*cos(.35+sweep*1.4)+camShake*sin(t*72);
    const cy=mp.y+(-7+sweep*28)+camShake*cos(t*59);
    const cz=mp.z+sideDist*sin(.35+sweep*1.4)+(1-sweep)*14;
    camera.position.set(cx,cy,cz);
    camera.lookAt(mp.x+dirV.x*(2+sweep*26),mp.y+(3-sweep*22),mp.z+dirV.z*(2+sweep*26));
    camera.fov=50-frac*6;camera.updateProjectionMatrix();
    const spaceMix=clamp((mp.y-180)/240,0,1);
    skyMat.uniforms.space.value=spaceMix;
    scene.fog.near=900+spaceMix*2400;scene.fog.far=4400+spaceMix*3600;
    const altKm=max(1,round(mp.y*.26));
    cineHudSpan.textContent=isNuke
     ?`ALT ${altKm} km · MACH 23.4 · ${altKm>60?'탄도 궤도 정점 하강':altKm>24?'MIRV 재진입 플라즈마 돌파':'종말 단계 기폭 카운트다운'}`
     :`ALT ${altKm} km · VEL 20.0 km/s · ${altKm>65?'지구 저궤도 접근':altKm>28?'대기권 상층 진입':'초고온 플라즈마 돌파'}`;
   }else{
    const u=clamp((a-cutT)/.55,0,1),sU=u*u*(3-2*u),gy=max(0,terrainAt(e.x,e.z));
    const distC=isNuke?365:320,hC=isNuke?195:175;
    const gx=e.x+distC*sin(yaw),gyCam=gy+hC,gz=e.z+distC*cos(yaw);
    camera.position.set(gx+offset*2.2*sin(t*74),gyCam+offset*2.2*cos(t*51),gz);
    camera.lookAt(e.x,a<entry?mp.y*(1-sU)+(gy+22)*sU:(gy+(isNuke?38:28)),e.z);
    camera.fov=38;camera.updateProjectionMatrix();
    skyMat.uniforms.space.value=0;scene.fog.near=1100;scene.fog.far=5400;
    cineHudSpan.textContent=a<entry
     ?(isNuke?'기폭 임박 · DETONATION IMMINENT':'충돌 임박 · IMPACT IMMINENT')
     :(isNuke?`열핵 기폭 확인 · ${setting(4,e.p)} · 광역 EMP 및 성층권 버섯구름`:`대충돌 확인 · ${setting(0,e.p)} · 다중링 크레이터 형성`);
   }
   camera.updateMatrixWorld();syncSunShadow(false);return;
  }

  if(camTween&&dtCam>0){
   velPanX=velPanZ=0;
   const k=min(1,dtCam*6);
   panX+=(camTween.panX-panX)*k;panZ+=(camTween.panZ-panZ)*k;
   zoom+=(camTween.zoom-zoom)*k;yaw+=(camTween.yaw-yaw)*k;pitch+=(camTween.pitch-pitch)*k;
   if(abs(camTween.panX-panX)<.5&&abs(camTween.panZ-panZ)<.5&&abs(camTween.zoom-zoom)<.03)camTween=null;
  }
  if(keys.size&&dtCam>0){
   camTween=null;velPanX=velPanZ=0;
   const spd=(920/zoom)*dtCam;
   let mx=0,mz=0;
   if(keys.has('KeyW')||keys.has('ArrowUp'))mz-=1;
   if(keys.has('KeyS')||keys.has('ArrowDown'))mz+=1;
   if(keys.has('KeyA')||keys.has('ArrowLeft'))mx-=1;
   if(keys.has('KeyD')||keys.has('ArrowRight'))mx+=1;
   if(keys.has('KeyQ'))yaw+=1.35*dtCam;
   if(keys.has('KeyE'))yaw-=1.35*dtCam;
   panX=clamp(panX+(mx*cos(yaw)+mz*sin(yaw))*spd,-PAN_LIM,PAN_LIM);
   panZ=clamp(panZ+(mz*cos(yaw)-mx*sin(yaw))*spd,-PAN_LIM,PAN_LIM);
  }
  if(!touches.size&&!camTween&&dtCam>0&&(abs(velPanX)>.4||abs(velPanZ)>.4)){
   panX=clamp(panX+velPanX*dtCam,-PAN_LIM,PAN_LIM);
   panZ=clamp(panZ+velPanZ*dtCam,-PAN_LIM,PAN_LIM);
   const damp=exp(-7.5*dtCam);
   velPanX*=damp;velPanZ*=damp;
   if(abs(velPanX)<=.4)velPanX=0;
   if(abs(velPanZ)<=.4)velPanZ=0;
  }

  skyMat.uniforms.space.value=0;
  if(heliMode){
   // LIVE Broadcast Helicopter Telephoto Orbit Camera!
   const focusEv=events[events.length-1]||volcanoes[volcanoes.length-1];
   if(focusEv&&!touches.size&&!camTween&&dtCam>0){
    const followK=min(1,dtCam*2.6);
    panX+=(focusEv.x-panX)*followK;
    panZ+=(focusEv.z-panZ)*followK;
   }
   if(dtCam>0)heliAngle+=dtCam*.24;
   yaw=heliAngle;
   const gy=max(0,terrainAt(panX,panZ));
   const hDist=clamp(235/max(.45,min(2.2,zoom*.55)),115,380);
   const hAlt=gy+clamp(112/max(.5,min(2.0,zoom*.5)),58,185);
   const rotorVib=smallMotion?0:(sin(t*43)*.32+offset*2.0);
   if(camera.fov!==31){camera.fov=31;camera.updateProjectionMatrix()}
   scene.fog.near=hDist+520;scene.fog.far=hDist+5200;
   camera.position.set(panX+hDist*sin(heliAngle),hAlt+rotorVib,panZ+hDist*cos(heliAngle));
   camera.lookAt(panX,gy+14,panZ);camera.updateMatrixWorld();
   syncSunShadow(false);return;
  }
  if(camera.fov!==38){camera.fov=38;camera.updateProjectionMatrix()}
  // zoom=0.15 orbital East Asia; zoom=1.0 Korea & East Sea (~1150u); zoom=18.0 street close-up (~64u)!
  const distance=1150/min(1,camera.aspect*1.26)/zoom;
  scene.fog.near=distance+640;scene.fog.far=distance+5800;
  camera.position.set(
   panX+distance*cos(pitch)*sin(yaw)+offset*2.2*sin(t*74),
   distance*sin(pitch)+offset*2.2*cos(t*51),
   panZ+distance*cos(pitch)*cos(yaw)
  );
  camera.lookAt(panX,4,panZ);camera.updateMatrixWorld();
  syncSunShadow(false);
 }

 function resize(){
  const w=max(1,canvas.clientWidth),h=max(1,canvas.clientHeight);
  touches.clear();twoState=null;velPanX=velPanZ=0;camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setPixelRatio(min(window.hanpanDpr(2,devicePixelRatio),sqrt(2050000/(w*h))));
  renderer.setSize(w,h,false);pose();if(paused)drawWorld()
 }

 function screenToGround(clientX,clientY,out){
  const b=canvas.getBoundingClientRect();
  if(!b.width||!b.height)return null;
  ray.setFromCamera({x:2*(clientX-b.left)/b.width-1,y:1-2*(clientY-b.top)/b.height},camera);
  if(ray.ray.direction.y>=-.05)return null;
  const hit=ray.ray.intersectPlane(plane,out);
  if(!hit||hit.distanceTo(camera.position)>14500)return null;
  return hit;
 }
 function panScreen(x0,y0,x1,y1,dtMove=0){
  let dpx=0,dpz=0;
  const h0=screenToGround(x0,y0,gPt0),h1=screenToGround(x1,y1,gPt1);
  if(h0&&h1&&hypot(h0.x-h1.x,h0.z-h1.z)<850){
   dpx=h0.x-h1.x;dpz=h0.z-h1.z;
  }else{
   const dx=x1-x0,dy=y1-y0,scale=1150/(max(1,min(canvas.clientWidth,canvas.clientHeight))*zoom);
   dpx=-scale*(dx*cos(yaw)+dy*sin(yaw));
   dpz=-scale*(dy*cos(yaw)-dx*sin(yaw));
  }
  panX=clamp(panX+dpx,-PAN_LIM,PAN_LIM);
  panZ=clamp(panZ+dpz,-PAN_LIM,PAN_LIM);
  if(!smallMotion&&dtMove>.004&&dtMove<.09){
   velPanX=velPanX*.45+clamp(dpx/dtMove,-2000,2000)*.55;
   velPanZ=velPanZ*.45+clamp(dpz/dtMove,-2000,2000)*.55;
  }
  pose();
 }
 function zoomAt(clientX,clientY,factor){
  const hasBefore=!!screenToGround(clientX,clientY,gPt0);
  const bx=gPt0.x,bz=gPt0.z;
  const nextZoom=clamp(zoom*factor,.15,18.0);
  if(nextZoom===zoom)return;
  zoom=nextZoom;pose();
  if(hasBefore&&screenToGround(clientX,clientY,gPt1)){
   panX=clamp(panX+clamp(bx-gPt1.x,-1120,1120),-PAN_LIM,PAN_LIM);
   panZ=clamp(panZ+clamp(bz-gPt1.z,-1120,1120),-PAN_LIM,PAN_LIM);
   pose();
  }
 }
 function rotateAround(clientX,clientY,dYaw,dPitch){
  const hasBefore=!!screenToGround(clientX,clientY,gPt0);
  const bx=gPt0.x,bz=gPt0.z;
  yaw+=dYaw;heliAngle=yaw;pitch=clamp(pitch+dPitch,.16,1.48);pose();
  if(hasBefore&&screenToGround(clientX,clientY,gPt1)){
   panX=clamp(panX+clamp(bx-gPt1.x,-760,760),-PAN_LIM,PAN_LIM);
   panZ=clamp(panZ+clamp(bz-gPt1.z,-760,760),-PAN_LIM,PAN_LIM);
   pose();
  }
 }
 function getTwoMetrics(){
  const [a,b]=touches.values();
  return {
   midX:(a.x+b.x)*.5,midY:(a.y+b.y)*.5,
   dist:max(1,hypot(a.x-b.x,a.y-b.y)),
   angle:atan2(b.y-a.y,b.x-a.x),
   cumAngle:0,twist:false
  };
 }

 canvas.onpointerdown=e=>{
  if(paused||touches.size>=2)return;
  velPanX=velPanZ=0;
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now(),drag:false,btn:e.button});
  if(touches.size===2){twoState=getTwoMetrics();for(const p of touches.values())p.drag=true}
 };
 canvas.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const ox=p.x,oy=p.y,now=performance.now(),dtMove=(now-p.t)/1000;
  const dx=e.clientX-ox,dy=e.clientY-oy;
  p.x=e.clientX;p.y=e.clientY;p.t=now;
  if(touches.size===2){
   if(activeCine)endCinematic();camTween=null;velPanX=velPanZ=0;
   const cur=getTwoMetrics();
   if(twoState){
    panScreen(twoState.midX,twoState.midY,cur.midX,cur.midY,0);
    zoomAt(cur.midX,cur.midY,cur.dist/twoState.dist);
    const da=atan2(sin(cur.angle-twoState.angle),cos(cur.angle-twoState.angle));
    twoState.cumAngle+=da;
    if(!twoState.twist&&abs(twoState.cumAngle)>.09)twoState.twist=true;
    // +da rotates the map clockwise when fingers twist clockwise (matches natural touch rotation)
    if(twoState.twist)rotateAround(cur.midX,cur.midY,da,0);
    twoState.midX=cur.midX;twoState.midY=cur.midY;twoState.dist=cur.dist;twoState.angle=cur.angle;
   }else twoState=cur;
  }else if(p.drag||hypot(p.x-p.sx,p.y-p.sy)>7){
   if(activeCine)endCinematic();camTween=null;p.drag=true;
   const orbit=!panMode||p.btn===2||p.btn===1||e.shiftKey;
   if(orbit){
    velPanX=velPanZ=0;
    yaw-=dx*.008;heliAngle=yaw;pitch=clamp(pitch+dy*.0055,.16,1.48);pose();
   }else panScreen(ox,oy,p.x,p.y,dtMove);
  }
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  const p=touches.get(e.pointerId);touches.delete(e.pointerId);
  if(touches.size<2)twoState=null;
  if(p&&p.drag&&performance.now()-p.t>90)velPanX=velPanZ=0;
  if(!p||paused||p.drag||e.type!=='pointerup'||hypot(e.clientX-p.sx,e.clientY-p.sy)>7)return;
  velPanX=velPanZ=0;
  if(activeCine){const ev=activeCine.e;if(ev.a<ev.entryT-.55)ev.a=ev.entryT-.55;endCinematic();return}
  const b=canvas.getBoundingClientRect();
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
  // 1. Buildings
  const bounds=new T.Box3(),hit=new T.Vector3();let nearest=Infinity,target=null;
  for(const tower of buildings)if(tower.fall<0){
   const {x,z,w,d,h}=tower,gy=terrainAt(x,z);
   bounds.min.set(x-w/2,gy,z-d/2);bounds.max.set(x+w/2,gy+h*1.35+1,z+d/2);
   if(ray.ray.intersectBox(bounds,hit)&&hit.distanceTo(camera.position)<nearest){nearest=hit.distanceTo(camera.position);target=tower}
  }
  if(target){trigger(target.x,target.z,true);return}
  // 2. Real 3D East Asia Terrain (Korea, Japan, China, Taiwan, Mountains!)
  const tHits=ray.intersectObject(terrain,false);
  // A submerged terrain hit is on the seabed, behind the tapped surface.
  if((mode===2||mode===5)&&ray.ray.intersectPlane(plane,point)&&(!tHits.length||tHits[0].distance>camera.position.distanceTo(point))){
   if(max(abs(point.x),abs(point.z))<=PAN_LIM){trigger(point.x,point.z,true);return}
   notify('지도 안쪽 바다를 터치하세요');return
  }
  if(tHits.length&&max(abs(tHits[0].point.x),abs(tHits[0].point.z))<1060*S){
   trigger(clamp(tHits[0].point.x,-PAN_LIM,PAN_LIM),clamp(tHits[0].point.z,-PAN_LIM,PAN_LIM),true);return
  }
  // 3. Open Seas (East Sea, Yellow Sea, East China Sea, Pacific, Japan Trench!)
  if(ray.ray.intersectPlane(plane,point)&&max(abs(point.x),abs(point.z))<1060*S){
   trigger(clamp(point.x,-PAN_LIM,PAN_LIM),clamp(point.z,-PAN_LIM,PAN_LIM),true);return
  }
  notify('동아시아 대륙·열도나 바다 위를 탭하세요')
 };
 canvas.onwheel=e=>{e.preventDefault();if(activeCine)endCinematic();camTween=null;velPanX=velPanZ=0;zoomAt(e.clientX,e.clientY,exp(-e.deltaY*.0012))};
 function onKeyDown(e){if(!paused&&['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))keys.add(e.code)}
 function onKeyUp(e){keys.delete(e.code)}
 window.addEventListener('keydown',onKeyDown);window.addEventListener('keyup',onKeyUp);

 function select(i){
  mode=i;
  root.querySelectorAll('[data-power]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===mode)));
  button('config').textContent=setting(i,level)+' ⚙';
  notify(modes[i][2])
 }
 root.querySelectorAll('[data-power]').forEach((b,i)=>b.onclick=()=>select(i));
 button('light').onclick=()=>{lightMode=(lightMode+1)%3;lighting()};
 button('camera').onclick=()=>{
  endCinematic();camTween=null;velPanX=velPanZ=0;
  if(heliMode){heliMode=false;button('heli').setAttribute('aria-pressed','false');root.classList.remove('heli')}
  yaw=.51;pitch=.62;zoom=1;panX=80*S;panZ=60*S;pose();
 };
 button('slow').onclick=()=>{slow=!slow;button('slow').setAttribute('aria-pressed',String(slow));notify(slow?'슬로모션 · 0.3배':'기본 속도')};

 function resume(){if(disposed||document.hidden)return;dialog.close();paused=false;last=performance.now();if(!muted)audio?.resume().catch(()=>{})}
 function panel(type){
  touches.clear();twoState=null;velPanX=velPanZ=0;keys.clear();paused=true;audio?.suspend().catch(()=>{});
  const pause=type==='pause',restore=type==='reset';
  $('dialog h2').textContent=pause?'일시정지':restore?'동아시아 지도를 복구할까요?':'목록으로 돌아갈까요?';
  $('dialog p').innerHTML=pause
   ?'도전 기록 · 기기에 저장<br>'+badges.map((s,i)=>(medals&(1<<i)?'★ ':'☆ ')+s).join('<br>')
    +'<br><br>한 손 드래그·WASD로 한반도·일본·중국 전역 자유 이동<br>두 손가락 핀치·비틀기(또는 휠·우클릭·3D 회전)로 가리킨 위치 기준 확대·회전<br>6종 재난(슈퍼태풍·핵폭발 포함), [시나리오] 프리셋, [헬기 중계] 카메라를 지원합니다.'
   :'현재 지형 변형(크레이터·단층·활화산)과 동아시아 건물·전력망·항공·철도 피해가 초기화됩니다.<br>달성한 도전 기록은 유지됩니다.';
  const row=$('dialog div');row.replaceChildren();
  function add(label,fn,primary=false){const b=document.createElement('button');b.textContent=label;b.onclick=fn;if(primary)b.className='primary';row.append(b);return b}
  add(pause?'계속하기':'취소',resume,true);
  if(pause){
   const sound=add(muted?'소리 켜기':'소리 끄기',()=>{muted=!muted;sound.textContent=muted?'소리 켜기':'소리 끄기'});
   add('목록',exit)
  }else add(restore?'복구':'나가기',restore?()=>{reset();resume()}:exit);
  if(!dialog.open)dialog.showModal()
 }
 dialog.oncancel=e=>{e.preventDefault();resume()};
 button('pause').onclick=()=>panel('pause');
 button('exit').onclick=()=>destroyed||events.length||volcanoes.length?panel('exit'):exit();
 button('reset').onclick=()=>panel('reset');
 function background(e){if(!paused&&(e.type==='hanpanPause'||document.hidden))panel('pause')}

 function frame(now){
  if(disposed)return;
  raf=requestAnimationFrame(frame);
  if(paused||document.hidden||!window.hanpanFrame(frame,now))return;
  if(!touches.size&&!keys.size&&!camTween&&!activeCine&&!heliMode&&abs(velPanX)<=.4&&abs(velPanZ)<=.4&&!events.length&&!volcanoes.length&&!ejecta.length&&!particles.length&&!dustSurges.length&&!falloutPlumes.length&&!delayedBooms.length&&!pwrFlickering&&!buildings.some(b=>b.fall>=0&&b.fall<1)&&now-last<32)return;
  const rawDt=min(.08,max(0,(now-last)/1000));
  const dt=rawDt*(slow?.3:1);last=now;
  carry+=dt;while(carry>=.025){step(.025);carry-=.025}
  pose(rawDt);drawWorld()
 }
 function dispose(){
  disposed=true;cancelAnimationFrame(raf);touches.clear();keys.clear();
  window.removeEventListener('resize',resize);window.removeEventListener('hanpanPause',background);
  document.removeEventListener('visibilitychange',background);
  window.removeEventListener('keydown',onKeyDown);window.removeEventListener('keyup',onKeyUp);
  if(dialog.open)dialog.close();
  audio?.close().catch(()=>{});
  for(const o of resources)o.dispose();
  renderer.dispose();renderer.forceContextLoss()
 }
 dispose.back=()=>{if(paused)resume();else panel('pause');return true};
 window.addEventListener('resize',resize);window.addEventListener('hanpanPause',background);
 window.addEventListener('visibilitychange',background);

 lighting();
 select(0);reset();resize();
 raf=requestAnimationFrame(frame);
 return dispose
}
