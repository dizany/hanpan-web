// Caldera – Korean Peninsula Natural Disaster Simulator (1100x1100 deformable peninsula, country-to-street zoom, free pan, ultra-realistic meteor/tsunami/ship physics & orbital cinematic).
function startCaldera(view,exit){
 const T=window.THREE,{sin,cos,PI,hypot,abs,min,max,sqrt,exp,floor,round,atan2,pow}=Math,TAU=2*PI;
 const clamp=(x,a,b)=>min(b,max(a,x));
 let simSeed=98161,fxSeed=44117;
 const simRnd=()=>((simSeed=Math.imul(simSeed,1664525)+1013904223>>>0)/4294967296);
 const rnd=(n=1)=>((fxSeed=Math.imul(fxSeed,1664525)+1013904223>>>0)/4294967296)*n;

 const modes=[
  ['운석','#ff9b4a','한반도 육지·산맥·바다 어디든 탭하세요 · 초강력 크레이터·2차 이젝타 폭격','M3 20 10 5l1 6L24 1l-6 12 6-2L15 23A8 8 0 0 1 3 20M7 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  ['지진','#ffdc7a','진앙을 탭해 광역 지각 단층 파열과 P·S파·여진을 발생시키세요','M1 12h6l3-9 4 20 4-15 2 4h5M4 18h4m9 0h5'],
  ['쓰나미','#5ce6ff','가장 가까운 동·서·남해 먼 수평선에서 초대형 대양 해일이 밀려옵니다','M2 21Q6 20 8 11C12-2 25 4 24 12Q17 6 16 14Q16 20 24 21ZM1 24h23'],
  ['화산','#ff6b57','도심이나 백두산·한라산 등 산맥을 탭해 칼데라 분화와 용암류를 생성하세요','M2 22 10 10h6l8 12ZM13 7V1M8 8 4 4m14 4 4-4M8 15l4-2 2 4 3-4']
 ];

 view.innerHTML=`<div id="caldera"><canvas aria-label="한반도 광역 자연재해 시뮬레이터"></canvas>
 <div class="cineBar top"></div><div class="cineBar bot"></div>
 <div class="cineHud"><b>ORBITAL ENTRY TRACKING</b><span></span><em>화면을 탭하면 시네마틱을 건너뜁니다</em></div>
 <header><button data-a="exit">‹ 목록</button><b>한반도 재난 시뮬레이터</b><button data-a="pause">일시정지</button></header>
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
  <button data-a="overlay" aria-pressed="false">피해 지도</button>
  <button data-a="pan" aria-pressed="false">3D 회전</button>
  <button data-a="cine" aria-pressed="true">우주 시점</button>
 </aside>
 <nav class="jumps" aria-label="지역 빠른 이동">
  <button data-jump="all">전국</button><button data-jump="seoul">서울</button>
  <button data-jump="busan">부산</button><button data-jump="jeju">제주</button>
  <button data-jump="baekdu">백두산</button>
 </nav>
 <footer><output aria-live="polite"></output><div class="tools">
 <button data-a="config">조건</button><button data-a="slow" aria-pressed="false">느리게</button><button data-a="light">노을</button>
 <button data-a="camera">시점 복귀</button><button data-a="reset">복구</button></div>
 <div class="powers">${modes.map(([name,color,,path],i)=>`<button data-power="${i}" style="--accent:${color}"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path d="${path}"/></svg>${name}</button>`).join('')}</div></footer>
 <dialog><h2></h2><p></p><div></div></dialog></div>`;

 const root=view.firstChild,$=q=>root.querySelector(q),canvas=$('canvas'),dialog=$('dialog');
 const seismoLine=$('.seismo polyline'),cineHudSpan=$('.cineHud span');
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

 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,1.2,4800);
 const hemi=new T.HemisphereLight(0xdcebff,0x52606b,1.3);
 const sun=new T.DirectionalLight(0xfff4df,3.05);
 const fill=new T.DirectionalLight(0x88b3d8,.55);
 fill.position.set(280,160,300);
 sun.castShadow=true;
 sun.shadow.mapSize.setScalar(window.hanpanQuality===2?2048:1024);
 Object.assign(sun.shadow.camera,{left:-420,right:420,top:420,bottom:-420,near:20,far:1300});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00035;sun.shadow.normalBias=.18;
 sun.position.set(-340,420,-220);
 scene.add(hemi,sun,fill);

 // Procedural sky IBL for modern glass skyscrapers & metal structures
 let skyEnv=null;
 try{
  const pmrem=new T.PMREMGenerator(renderer);
  const envScene=new T.Scene();
  const envCv=document.createElement('canvas');envCv.width=128;envCv.height=64;
  const eg=envCv.getContext('2d');
  const gr=eg.createLinearGradient(0,0,0,64);
  gr.addColorStop(0,'#326fb3');gr.addColorStop(.46,'#cbe4f6');gr.addColorStop(.52,'#7c8d96');gr.addColorStop(1,'#2c3842');
  eg.fillStyle=gr;eg.fillRect(0,0,128,64);
  eg.fillStyle='rgba(255,244,214,.92)';eg.beginPath();eg.arc(34,18,7,0,TAU);eg.fill();
  const envTex=new T.CanvasTexture(envCv);envTex.mapping=T.EquirectangularReflectionMapping;envTex.colorSpace=T.SRGBColorSpace;
  envScene.background=envTex;
  const envRT=pmrem.fromScene(envScene,0.04);
  skyEnv=envRT.texture;
  envTex.dispose();pmrem.dispose();
  resources.add(envRT);
 }catch{}

 const flare=new T.PointLight(0xff8c38,0,520,1.25);
 const boltLight=new T.PointLight(0xb2d8ff,0,360,1.4);
 scene.add(flare,boltLight);
 function radiate(x,y,z,power,color=0xff8c38){
  if(flare.intensity<power){flare.position.set(x,y,z);flare.color.setHex(color);flare.intensity=power}
 }

 const resources=new Set(),keep=o=>(resources.add(o),o);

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

 // Sky dome with black orbital space, pinpoint stars, blue Earth limb & impact flash
 const skyMat=keep(new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{
   zenith:{value:new T.Color(0x2864ab)},horizon:{value:new T.Color(0xc2ddf0)},
   groundCol:{value:new T.Color(0x4b5f6f)},sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},
   sunCol:{value:new T.Color(0xfff2d2)},ash:{value:0},flash:{value:0},night:{value:0},space:{value:0}
  },
  vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vDir;
   uniform vec3 zenith,horizon,groundCol,sunDir,sunCol;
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
     sky=mix(sky,mix(horizon*1.12,sunCol,.25),smoothstep(.35,.92,c)*.22*(1.-night*.65)*(1.-space)*smoothstep(.03,.28,d.y));
    }
    if(space>.01){
     vec3 orb=vec3(.008,.012,.025);
     float limb=exp(-pow((d.y+.06)/.13,2.));
     float earthBelow=smoothstep(.02,-.28,d.y);
     orb+=vec3(.18,.52,.95)*limb*1.15+vec3(.04,.14,.32)*earthBelow;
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
    sky+=vec3(1.,.91,.74)*flash*1.5;
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 }));
 const skyDome=new T.Mesh(keep(new T.SphereGeometry(2350,36,24)),skyMat);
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
 // 1. KOREAN PENINSULA 1100x1100 DEFORMABLE TERRAIN (240x240 = 58,081 VERTICES)
 // ==========================================================================
 // Coordinates: Seoul Metropolitan Core centered around (0, 0). North = -Z, South = +Z, East = +X, West = -X.
 const WORLD=1100,HALF=WORLD/2,SEG=240,STRIDE=SEG+1,STEP=WORLD/SEG;
 const terrainGeo=keep(new T.PlaneGeometry(WORLD,WORLD,SEG,SEG));
 terrainGeo.rotateX(-PI/2);
 const tPos=terrainGeo.attributes.position,VCOUNT=tPos.count;
 const baseY=new Float32Array(VCOUNT),curY=new Float32Array(VCOUNT),sdfGrid=new Float32Array(VCOUNT);

 // Accurate Korean Peninsula coastline polygon (shifted so Seoul ~ (0, 0), Busan ~ (142, 232), Baekdu ~ (96, -408))
 const KOREA_POLY=[
  [228,-462],[204,-402],[178,-346],[146,-296],[112,-256],[98,-222],[92,-178],[108,-132],
  [132,-76],[152,-22],[168,36],[176,94],[182,138],[172,158],[178,196],[162,238],
  [136,256],[104,264],[62,272],[18,284],[-24,296],[-54,282],[-64,242],[-58,196],
  [-50,158],[-56,124],[-86,86],[-62,62],[-48,46],[-56,12],[-68,-14],[-104,-26],
  [-136,-44],[-148,-82],[-112,-112],[-98,-144],[-118,-182],[-148,-226],[-112,-272],
  [-62,-318],[-12,-366],[38,-418],[96,-452],[162,-466]
 ];

 function polySDF(px,pz){
  let inside=false,minD2=1e12;
  const n=KOREA_POLY.length;
  for(let i=0,j=n-1;i<n;j=i++){
   const ax=KOREA_POLY[j][0],az=KOREA_POLY[j][1],bx=KOREA_POLY[i][0],bz=KOREA_POLY[i][1];
   if(((az>pz)!==(bz>pz))&&(px<(bx-ax)*(pz-az)/(bz-az)+ax))inside=!inside;
   const ex=bx-ax,ez=bz-az,t2=clamp(((px-ax)*ex+(pz-az)*ez)/(ex*ex+ez*ez),0,1);
   const dx=px-(ax+ex*t2),dz=pz-(az+ez*t2);
   const d2=dx*dx+dz*dz;
   if(d2<minD2)minD2=d2;
  }
  return (inside?1:-1)*sqrt(minD2);
 }

 function peninsulaLandSDF(x,z){
  // Coastline fractal roughness for natural rias coast in West/South
  const fCoast=(fbm(x*.018+7,z*.018+13,3)-.5)*(x<30&&z>-60?16:9);
  let d=polySDF(x,z)+fCoast;
  // Jeju Island (centered at -24, 382, elliptical volcanic island)
  const jeju=(1-hypot((x+24)/44,(z-382)/24))*32+(noise2(x*.05,z*.05)-.5)*5;
  // Geoje Island (110, 266)
  const geoje=15-hypot(x-112,z-268);
  // Ganghwa Island (-64, -10)
  const ganghwa=12-hypot(x+64,z+10);
  // Ulleungdo (278, 28) & Dokdo (336, 46)
  const ulleung=13-hypot(x-278,z-28)+(noise2(x*.1,z*.1)-.5)*3;
  const dokdo=5.2-hypot(x-336,z-46);
  // South Sea Dadohae archipelago islets
  const jindo=9.5-hypot(x+44,z-296),namhae=10-hypot(x-58,z-278);
  return max(d,jeju,geoje,ganghwa,ulleung,dokdo,jindo,namhae);
 }

 // Distance to segment for major Korean rivers (Han, Nakdong, Geum, Daedong)
 function segDist(px,pz,ax,az,bx,bz){
  const ex=bx-ax,ez=bz-az,tt=clamp(((px-ax)*ex+(pz-az)*ez)/(ex*ex+ez*ez),0,1);
  return hypot(px-(ax+ex*tt),pz-(az+ez*tt));
 }
 const RIVERS=[
  // Han River flowing east-west right through Seoul (0,0) into West Sea!
  [[-66,-6],[-30,-4],[0,2],[32,-4],[68,-18],[102,-32]],
  // Nakdong River flowing north-south to Busan delta
  [[132,54],[118,118],[112,178],[122,228],[128,258]],
  // Geum River through Daejeon to Gunsan
  [[34,116],[10,104],[-20,122],[-56,144]],
  // Daedong River through Pyongyang
  [[-10,-168],[-54,-144],[-96,-142]]
 ];
 function riverCarve(x,z){
  let d=999;
  for(const pts of RIVERS)for(let i=0;i<pts.length-1;i++){
   d=min(d,segDist(x,z,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]));
  }
  return d;
 }

 // Precompute terrain elevation (East-High West-Low: Taebaek Mountains, Kaema Plateau, Baekdu Cheonji, Jirisan, Hallasan!)
 for(let iz=0;iz<=SEG;iz++)for(let ix=0;ix<=SEG;ix++){
  const idx=iz*STRIDE+ix;
  const x=-HALF+ix*STEP,z=-HALF+iz*STEP;
  const sdf=peninsulaLandSDF(x,z);
  sdfGrid[idx]=sdf;
  const f1=fbm(x*.009+11,z*.009+23,5),f2=fbm(x*.03+41,z*.03+7,3);

  // Authentic seafloor bathymetry: East Sea is deep abyssal (-18), West/South Sea shallow continental shelf (-7)
  const eastDeep=clamp((x-130)/120,0,1);
  let y=-6.2 - eastDeep*11.5 + (f1-.45)*2.0;

  if(sdf>-12){
   const tC=clamp((sdf+10)/18,0,1),shore=tC*tC*(3-2*tC);
   let landH=1.45 + (f2-.45)*.6;
   // East-high Taebaek mountain spine running N-S along eastern peninsula
   const spineX=112 + z*.06 - max(0,-z-80)*.22;
   const taebaek=exp(-pow((x-spineX)/46,2))*clamp((210-z)/90,0,1)*clamp((z+320)/80,0,1);
   landH+=taebaek*(13+f1*22);
   // Northern Kaema Plateau & Nangnim Mountains
   const kaema=clamp((-z-185)/120,0,1.4)*clamp((x+95)/110,0,1);
   landH+=kaema*(14+f1*24);
   // Mount Baekdu (96, -408) with real sunken Cheonji caldera crater lake!
   const dBaek=hypot(x-96,z+408);
   if(dBaek<56){
    const u=dBaek/56;
    let bh=pow(1-u,1.45)*36*(.85+f1*.35);
    if(dBaek<13)bh-=14*(1-pow(dBaek/13,2)); // Cheonji caldera depression!
    landH+=bh;
   }
   // Sobaek Mountains & Jirisan (38, 206)
   landH+=exp(-pow(hypot(x-38,z-206)/44,2))*(14+f1*12);
   // Jeju Hallasan shield volcano (-24, 382) with Baengnokdam crater!
   const dHalla=hypot((x+24)*.85,z-382);
   if(dHalla<34){
    let hh=pow(1-dHalla/34,1.35)*21;
    if(dHalla<5.5)hh-=4.5*(1-pow(dHalla/5.5,2));
    landH+=hh;
   }
   // Ulleungdo volcanic peak
   const dUll=hypot(x-278,z-28);
   if(dUll<13)landH+=pow(1-dUll/13,1.2)*12;

   // Flatten major metropolitan basins gently for realistic city skylines
   const cityFlats=[[0,0,46],[142,232,32],[104,162,24],[12,102,22],[-14,214,24],[-58,-142,26]];
   for(const [cx,cz,cr] of cityFlats){
    const dc=hypot(x-cx,z-cz);
    if(dc<cr){
     const k=pow(1-dc/cr,1.3);
     landH=landH*(1-k*.78)+1.85*k*.78;
    }
   }
   // Carve gentle shallow riverbeds only in lowland basins (avoid dark mountain canyons)
   const rd=riverCarve(x,z);
   if(rd<8.0&&sdf>4&&landH<8.5){
    const rk=pow(1-rd/8.0,1.4);
    const lowMask=clamp(1-(landH-3.2)/5.3,0,1);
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
  const e=3.5;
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
 // 2. KOREAN PENINSULA SATELLITE-STYLE GROUND ALBEDO & MOLTEN EMISSIVE MAPS
 // ==========================================================================
 const GSIZE=1024,ESIZE=512;
 const baseGroundCv=document.createElement('canvas');baseGroundCv.width=baseGroundCv.height=GSIZE;
 const liveGroundCv=document.createElement('canvas');liveGroundCv.width=liveGroundCv.height=GSIZE;
 const liveCtx=liveGroundCv.getContext('2d');
 const emCv=document.createElement('canvas');emCv.width=emCv.height=ESIZE;
 const emCtx=emCv.getContext('2d');

 const wxToG=x=>(x+HALF)/WORLD*GSIZE,wzToG=z=>(z+HALF)/WORLD*GSIZE;
 const wxToE=x=>(x+HALF)/WORLD*ESIZE,wzToE=z=>(z+HALF)/WORLD*ESIZE;

 // Major Korean metropolitan hubs across the entire peninsula: [name, cx, cz, radius, density, maxFloors]
 const CITIES=[
  ['서울·수도권',0,0,54,1.15,36],
  ['인천항',-48,6,22,.95,18],
  ['수원·용인',8,36,24,.9,18],
  ['천안·청주',14,68,20,.8,15],
  ['대전·세종',12,104,26,.9,19],
  ['대구',104,162,28,.95,21],
  ['부산',142,232,36,1.1,30],
  ['울산',164,196,20,.88,18],
  ['창원',112,234,20,.82,16],
  ['전주',-16,162,20,.8,15],
  ['광주',-14,216,26,.9,19],
  ['여수·순천',34,252,18,.78,14],
  ['강릉',136,-32,18,.75,14],
  ['포항',166,136,18,.8,15],
  ['제주',-24,366,22,.85,15],
  ['평양',-58,-142,30,.92,22],
  ['원산',82,-168,18,.75,14],
  ['함흥',96,-218,22,.78,15],
  ['청진',164,-342,18,.7,14]
 ];

 // National expressway network connecting Korea's cities
 const HIGHWAYS=[
  [[0,0],[12,102],[104,162],[142,230]], // Gyeongbu Expressway (Seoul-Daejeon-Daegu-Busan)
  [[0,0],[-48,4],[-42,104],[-14,214]],  // West Coast / Honam Expressway
  [[0,0],[68,-14],[136,-32]],           // Yeongdong Expressway (Seoul-Gangneung)
  [[136,-32],[166,136],[142,230]],      // East Coast Expressway
  [[-14,214],[62,246],[142,230]],       // Namhae Expressway (Gwangju-Busan)
  [[0,0],[-58,-142],[94,-216]]          // Northern Corridor (Seoul-Pyongyang-Hamhung)
 ];

 (function buildBaseGround(){
  const g=baseGroundCv.getContext('2d');
  const im=g.createImageData(GSIZE,GSIZE),d=im.data;
  for(let py=0;py<GSIZE;py++){
   const z=-HALF+(py+.5)/GSIZE*WORLD;
   for(let px=0;px<GSIZE;px++){
    const x=-HALF+(px+.5)/GSIZE*WORLD;
    const h=terrainAt(x,z);
    const n=noise2(x*.12+5,z*.12+9),n2=noise2(x*.45,z*.45);
    let r,gr,b;
    if(h<-.5){
     r=34+n*18;gr=56+n*20;b=66+n*18;
    }else if(h<.95){
     const tt=clamp((h+.5)/1.45,0,1);
     r=148+tt*44+(n-.5)*20;gr=140+tt*34+(n-.5)*18;b=116+tt*22+(n-.5)*14;
    }else{
     // Check urban metropolitan pavement tint
     let urbanMix=0;
     for(const [,cx,cz,cr] of CITIES){
      const dc=hypot(x-cx,z-cz);
      if(dc<cr)urbanMix=max(urbanMix,clamp(1-dc/cr,0,1));
     }
     const grd=terrainGrad(x,z),slope=hypot(grd.gx,grd.gz);
     const alpine=clamp((h-26)*.055+(slope-.32)*1.6,0,1);
     const snow=clamp((h-39)*.12,0,1); // Snow-dusted Baekdu summit!
     let fr=46+n*24+(n2-.5)*10,fg=78+n*30+(n2-.5)*12,fb=44+n*16+(n2-.5)*8;
     const rr=104+n*26,rg=100+n*24,rb=96+n*20;
     r=fr*(1-alpine)+rr*alpine;gr=fg*(1-alpine)+rg*alpine;b=fb*(1-alpine)+rb*alpine;
     r=r*(1-snow)+215*snow;gr=gr*(1-snow)+220*snow;b=b*(1-snow)+225*snow;
     if(urbanMix>.12&&h<7.5){
      const u=clamp((urbanMix-.12)*1.5,0,1);
      const ur=92+(n-.5)*14,ug=96+(n-.5)*14,ub=100+(n-.5)*14;
      r=r*(1-u)+ur*u;gr=gr*(1-u)+ug*u;b=b*(1-u)+ub*u;
     }
    }
    const k=(py*GSIZE+px)*4;
    d[k]=clamp(r,0,255);d[k+1]=clamp(gr,0,255);d[k+2]=clamp(b,0,255);d[k+3]=255;
   }
  }
  g.putImageData(im,0,0);

  // Paint major Korean rivers & Baekdu Cheonji Crater Lake!
  g.lineCap='round';g.lineJoin='round';
  g.strokeStyle='#1d5a78';g.lineWidth=4.2;
  for(const pts of RIVERS){
   g.beginPath();
   pts.forEach(([x,z],i)=>i===0?g.moveTo(wxToG(x),wzToG(z)):g.lineTo(wxToG(x),wzToG(z)));
   g.stroke();
  }
  // Baekdu Cheonji blue volcanic crater lake!
  g.fillStyle='#195f8a';g.beginPath();g.arc(wxToG(96),wzToG(-408),9/WORLD*GSIZE,0,TAU);g.fill();

  // Paint national expressway corridors & urban arterial avenues
  g.strokeStyle='#373d44';g.lineWidth=2.6;
  for(const hw of HIGHWAYS){
   g.beginPath();
   hw.forEach(([x,z],i)=>i===0?g.moveTo(wxToG(x),wzToG(z)):g.lineTo(wxToG(x),wzToG(z)));
   g.stroke();
  }
  g.strokeStyle='rgba(232,196,102,.65)';g.lineWidth=.8;
  for(const hw of HIGHWAYS){
   g.beginPath();
   hw.forEach(([x,z],i)=>i===0?g.moveTo(wxToG(x),wzToG(z)):g.lineTo(wxToG(x),wzToG(z)));
   g.stroke();
  }

  // City grid avenues inside Seoul & Busan
  g.strokeStyle='#2c3238';g.lineWidth=1.8;
  for(const [cx,cz,r] of [[0,0,42],[142,230,28]]){
   for(let o=-r;o<=r;o+=10){
    g.beginPath();g.moveTo(wxToG(cx+o),wzToG(cz-r*.75));g.lineTo(wxToG(cx+o),wzToG(cz+r*.75));g.stroke();
    g.beginPath();g.moveTo(wxToG(cx-r*.75),wzToG(cz+o));g.lineTo(wxToG(cx+r*.75),wzToG(cz+o));g.stroke();
   }
  }
 })();

 const groundTex=keep(new T.CanvasTexture(liveGroundCv));
 groundTex.colorSpace=T.SRGBColorSpace;
 groundTex.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());
 const emissiveTex=keep(new T.CanvasTexture(emCv));
 emissiveTex.colorSpace=T.SRGBColorSpace;

 const terrainMat=keep(new T.MeshStandardMaterial({
  map:groundTex,roughness:.92,metalness:.03,
  emissive:0xffffff,emissiveMap:emissiveTex,emissiveIntensity:1.8
 }));
 const terrain=new T.Mesh(terrainGeo,terrainMat);
 terrain.receiveShadow=true;terrain.castShadow=true;
 scene.add(terrain);

 function resetGroundMaps(){
  liveCtx.drawImage(baseGroundCv,0,0);
  emCtx.fillStyle='#000';emCtx.fillRect(0,0,ESIZE,ESIZE);
  groundTex.needsUpdate=true;emissiveTex.needsUpdate=true;
 }
 resetGroundMaps();

 function paintCraterGround(cx,cz,R){
  const gx=wxToG(cx),gz=wzToG(cz),gr=R/WORLD*GSIZE;
  liveCtx.save();
  const halo=liveCtx.createRadialGradient(gx,gz,gr*.22,gx,gz,gr*2.8);
  halo.addColorStop(0,'rgba(12,9,8,.98)');halo.addColorStop(.36,'rgba(28,22,18,.94)');
  halo.addColorStop(.68,'rgba(54,44,36,.62)');halo.addColorStop(1,'rgba(54,44,36,0)');
  liveCtx.fillStyle=halo;liveCtx.beginPath();liveCtx.arc(gx,gz,gr*2.8,0,TAU);liveCtx.fill();
  for(let i=0;i<28;i++){
   const ang=i*TAU/28+noise2(cx+i,cz-i)*.26,len=gr*(1.6+noise2(i*3.1,cx)*1.3);
   const g2=liveCtx.createLinearGradient(gx+cos(ang)*gr*.5,gz+sin(ang)*gr*.5,gx+cos(ang)*len,gz+sin(ang)*len);
   g2.addColorStop(0,'rgba(82,68,54,.82)');g2.addColorStop(1,'rgba(82,68,54,0)');
   liveCtx.strokeStyle=g2;liveCtx.lineWidth=max(1.4,gr*.15);
   liveCtx.beginPath();liveCtx.moveTo(gx+cos(ang)*gr*.5,gz+sin(ang)*gr*.5);liveCtx.lineTo(gx+cos(ang)*len,gz+sin(ang)*len);liveCtx.stroke();
  }
  liveCtx.strokeStyle='rgba(96,84,72,.72)';liveCtx.lineWidth=max(1.8,gr*.18);
  liveCtx.beginPath();liveCtx.arc(gx,gz,gr*1.03,0,TAU);liveCtx.stroke();
  liveCtx.restore();
  groundTex.needsUpdate=true;

  const ex=wxToE(cx),ez=wzToE(cz),er=R/WORLD*ESIZE;
  emCtx.save();
  const eg=emCtx.createRadialGradient(ex,ez,0,ex,ez,er*1.12);
  eg.addColorStop(0,'rgba(255,232,145,1)');eg.addColorStop(.38,'rgba(255,102,24,.95)');
  eg.addColorStop(.75,'rgba(155,28,8,.58)');eg.addColorStop(1,'rgba(0,0,0,0)');
  emCtx.fillStyle=eg;emCtx.beginPath();emCtx.arc(ex,ez,er*1.12,0,TAU);emCtx.fill();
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

  const ex=wxToE(cx),ez=wzToE(cz),er=R/WORLD*ESIZE;
  emCtx.save();
  const eg=emCtx.createRadialGradient(ex,ez,0,ex,ez,er*.58);
  eg.addColorStop(0,'rgba(255,204,88,1)');eg.addColorStop(.5,'rgba(255,72,18,.88)');eg.addColorStop(1,'rgba(0,0,0,0)');
  emCtx.fillStyle=eg;emCtx.beginPath();emCtx.arc(ex,ez,er*.58,0,TAU);emCtx.fill();
  emCtx.restore();
  emissiveTex.needsUpdate=true;
 }

 let coolAcc=0;
 function coolGroundEmissive(dt){
  coolAcc+=dt;if(coolAcc<.38)return;coolAcc=0;
  emCtx.fillStyle='rgba(0,0,0,.038)';emCtx.fillRect(0,0,ESIZE,ESIZE);
  emissiveTex.needsUpdate=true;
 }

 // ==========================================================================
 // 3. EAST/WEST/SOUTH SEA OCEAN-WIDE TSUNAMI SHADER & CONTINUOUS FLOOD MESH
 // ==========================================================================
 const DEPTH_N=160,depthData=new Uint8Array(DEPTH_N*DEPTH_N*4);
 const depthTex=keep(new T.DataTexture(depthData,DEPTH_N,DEPTH_N,T.RGBAFormat));
 depthTex.minFilter=depthTex.magFilter=T.LinearFilter;
 function refreshOceanDepthMap(){
  for(let j=0;j<DEPTH_N;j++){
   const z=-HALF+(j+.5)/DEPTH_N*WORLD;
   for(let i=0;i<DEPTH_N;i++){
    const x=-HALF+(i+.5)/DEPTH_N*WORLD;
    const h=terrainAt(x,z);
    const k=(j*DEPTH_N+i)*4;
    depthData[k]=clamp(round((h+22)/34*255),0,255);
    depthData[k+1]=depthData[k+2]=0;depthData[k+3]=255;
   }
  }
  depthTex.needsUpdate=true;
 }
 refreshOceanDepthMap();

 const uWaveA=[new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4()];
 const uWaveB=[new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4()];

 const seaMat=keep(new T.ShaderMaterial({
  uniforms:{
   clock:{value:0},deep:{value:new T.Color(0x07233b)},shore:{value:new T.Color(0x216b7c)},
   skyCol:{value:new T.Color(0xbcd8ec)},sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},
   sunCol:{value:new T.Color(0xfff0cc)},waves:{value:detail},depthMap:{value:depthTex},
   ash:{value:0},uWaveA:{value:uWaveA},uWaveB:{value:uWaveB}
  },
  vertexShader:`varying vec3 vWorld;varying float vCrest;varying float vSlope;
   uniform float clock;uniform sampler2D depthMap;uniform vec4 uWaveA[4],uWaveB[4];
   void main(){
    vec4 wp=modelMatrix*vec4(position,1.);
    vec2 q=wp.xz;
    vec2 duv=clamp((q+550.)/1100.,0.,1.);
    float bedH=texture2D(depthMap,duv).r*34.-22.;
    float waterD=max(.2,-bedH);
    float shoal=mix(2.5,.6,smoothstep(1.8,18.,waterD));
    float swell=sin(q.x*.022+clock*1.05)*.16+cos(q.y*.028-clock*.88)*.14;
    float wY=swell,crest=0.,slp=0.;
    for(int i=0;i<4;i++){
     float amp=uWaveA[i].y;
     if(amp<.01)continue;
     float radMode=uWaveB[i].z;
     if(radMode>.5){
      float dist=length(q-uWaveB[i].xy);
      float front=uWaveA[i].x;
      float d=dist-front;
      float ring=exp(-pow(d/24.,2.))*amp*shoal*clamp(1.-front/720.,0.,1.);
      float trough=-.45*exp(-pow((d-36.)/24.,2.))*amp;
      wY+=ring+trough;
      crest=max(crest,clamp(ring*.16,0.,1.));
      slp=max(slp,clamp(ring*.12,0.,1.));
     }else{
      vec2 dir=uWaveA[i].zw;
      float proj=dot(q,dir);
      float perp=dot(q-uWaveB[i].xy,vec2(dir.y,-dir.x));
      float front=uWaveA[i].x - .00022*perp*perp;
      float d=proj-front;
      float drawback=-2.4*amp*exp(-pow((d-64.)/44.,2.))*smoothstep(-8.,34.,d);
      float wWidth=mix(14.,38.,smoothstep(1.8,18.,waterD));
      float frontSteep=d>0.?exp(-pow(d/(wWidth*.65),2.)):exp(-pow(d/(wWidth*2.8),2.));
      float primary=amp*6.2*shoal*frontSteep;
      float d2=d+135.;
      float secondary=amp*3.6*shoal*(d2>0.?exp(-pow(d2/20.,2.)):exp(-pow(d2/48.,2.)))*smoothstep(1.2,2.8,uWaveB[i].w);
      float lat=clamp(1.-pow(abs(perp)/520.,4.),0.,1.);
      wY+=(primary+secondary+drawback)*lat;
      crest=max(crest,clamp((primary+secondary)*lat*.11,0.,1.));
      slp=max(slp,clamp(frontSteep*smoothstep(18.,0.,abs(d))*lat*amp*.65,0.,1.));
     }
    }
    wp.y+=wY;vWorld=wp.xyz;vCrest=crest;vSlope=slp;
    gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:`varying vec3 vWorld;varying float vCrest;varying float vSlope;
   uniform sampler2D waves,depthMap;uniform float clock,ash;uniform vec3 deep,shore,skyCol,sunDir,sunCol;
   void main(){
    vec2 q=vWorld.xz;
    vec2 duv=clamp((q+550.)/1100.,0.,1.);
    float bedH=texture2D(depthMap,duv).r*34.-22.;
    float waterD=max(0.,vWorld.y-bedH);
    float t=clock*.012;
    vec3 a=texture2D(waves,q*vec2(.005,.008)+vec2(t,t*.5)).rgb;
    vec3 b=texture2D(waves,q.yx*vec2(.016,.011)-vec2(t*1.1,t*.4)).rgb;
    vec3 c=texture2D(waves,q*vec2(.042,.036)+vec2(-t*.55,t*.85)).rgb;
    vec2 n=(a.rg+b.gr-1.)*.22+(c.rg-.5)*.1;
    vec3 normal=normalize(vec3(n.x,1.,n.y));
    vec3 eye=normalize(cameraPosition-vWorld);
    float fresnel=pow(1.-max(0.,dot(normal,eye)),3.5);
    float spec=max(0.,dot(reflect(-eye,normal),sunDir));
    float shallow=1.-smoothstep(0.,11.,waterD);
    vec3 col=mix(deep,shore,shallow*(.75+.25*a.r));
    col=mix(col,vec3(.07,.35,.44),vCrest*.68);
    col=mix(col,skyCol*.92,fresnel*.68);
    col+=sunCol*(.34*pow(spec,40.)+1.7*pow(spec,210.))*(1.-ash*.7);
    float surf=smoothstep(1.8,.08,waterD)*(.45+.55*sin(waterD*4.-clock*3.2+a.r*5.));
    float waveFoam=smoothstep(.28,.9,vSlope*(.75+.55*b.g)+vCrest*.36*a.g);
    col=mix(col,vec3(.88,.94,.96),clamp(surf*(.42+.35*b.g)+waveFoam*.9,0.,.92));
    float dist=length(q);
    vec3 fogC=mix(skyCol,vec3(.22,.19,.18),ash*.75);
    col=mix(col,fogC,smoothstep(680.,1950.,dist));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 const water=new T.Mesh(keep(new T.PlaneGeometry(3400,3400,176,176)),seaMat);
 water.rotation.x=-PI/2;water.position.y=0;scene.add(water);

 // Wide continuous 3D flood water mesh spanning entire Korean Peninsula [-420, +420]!
 const FN=112,F_MIN=-420,F_MAX=420,F_SPAN=F_MAX-F_MIN,F_CELL=F_SPAN/(FN-1);
 const waterDepth=new Float32Array(FN*FN),nextDepth=new Float32Array(FN*FN);
 const permeability=new Float32Array(FN*FN).fill(1);
 const floodGeo=keep(new T.PlaneGeometry(F_SPAN,F_SPAN,FN-1,FN-1));
 floodGeo.rotateX(-PI/2);
 const fPos=floodGeo.attributes.position;
 const fDepthAttr=new T.BufferAttribute(new Float32Array(FN*FN),1);
 floodGeo.setAttribute('aDepth',fDepthAttr);
 const floodMat=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{clock:{value:0},waves:{value:detail},sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},skyCol:{value:new T.Color(0xbcd8ec)}},
  vertexShader:`attribute float aDepth;varying float vDepth;varying vec3 vW;
   void main(){vDepth=aDepth;vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
  fragmentShader:`varying float vDepth;varying vec3 vW;
   uniform sampler2D waves;uniform float clock;uniform vec3 sunDir,skyCol;
   void main(){
    if(vDepth<.06)discard;
    vec2 uv1=vW.xz*.014+vec2(clock*.045,-clock*.03);
    vec2 uv2=vW.xz*.04-vec2(clock*.03,clock*.05);
    vec3 w1=texture2D(waves,uv1).rgb,w2=texture2D(waves,uv2).rgb;
    float edge=smoothstep(.06,.45,vDepth);
    vec3 col=mix(vec3(.17,.28,.31),vec3(.06,.16,.24),clamp(vDepth*.3,0.,1.));
    vec3 eye=normalize(cameraPosition-vW);
    vec3 n=normalize(vec3((w1.r-.5)*.28,1.,(w2.g-.5)*.28));
    col=mix(col,skyCol*.52,pow(1.-max(0.,dot(n,eye)),3.)*.48);
    col+=vec3(.9,.95,1.)*pow(max(0.,dot(reflect(-eye,n),sunDir)),48.)*.45;
    float foam=(1.-edge)*.7+smoothstep(.74,.96,w1.g*w2.r*1.6)*.4;
    col=mix(col,vec3(.82,.88,.9),clamp(foam,0.,.78));
    gl_FragColor=vec4(col,clamp(.68+vDepth*.18,0.,.93)*edge);
    #include <colorspace_fragment>
   }`
 }));
 const floodMesh=new T.Mesh(floodGeo,floodMat);
 floodMesh.visible=false;floodMesh.frustumCulled=false;scene.add(floodMesh);

 // ==========================================================================
 // 4. SINGLE-INSTANCE PBR BUILDING SHADERS, LANDMARKS & VOLUMETRIC EFFECTS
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
   sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    #ifdef USE_INSTANCING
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
  };
  wallMats.push(mat);
  return batch(cube,mat,1100)
 }

 const staticBox=batch(cube,matte,2400);
 const staticMetal=batch(cube,metal,1800);
 const staticTree=batch(canopy,matte,1800,false);
 const staticCount=batches.length;

 const walls=[0,1,2,3].map(createFacadeBatch);
 const tankBatch=batch(cyl,metal,120);
 const box=batch(cube,matte,5600);
 const metalDyn=batch(cube,metal,700);
 const stone=batch(rock,matte,1600);
 const light=batch(cube,bright,2000,false);
 const magma=batch(rock,bright,2000,false);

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
 const smoke=sprite(billowMap,false,1400),glow=sprite(glowMap,true,620);

 // 3D Shockwave & Wilson Condensation Dome Pool
 const domeGeo=keep(new T.SphereGeometry(1,36,18,0,TAU,0,PI*.52));
 const shockDomes=Array.from({length:8},()=>{
  const mat=keep(new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{col:{value:new T.Color(0xfff1dc)},alpha:{value:0}},
   vertexShader:`varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec3 vN,vV;uniform vec3 col;uniform float alpha;
    void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);gl_FragColor=vec4(col,clamp((.14+f*1.15)*alpha,0.,.96));}`
  }));
  const m=new T.Mesh(domeGeo,mat);m.visible=false;m.frustumCulled=false;scene.add(m);return m
 });

 const ringGeo=keep(new T.RingGeometry(.88,1,64));ringGeo.rotateX(-PI/2);
 const shockRings=Array.from({length:14},()=>{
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
 for(let i=0;i<30;i++)cloudDeck.push({x:(nSample()-.5)*720,y:150+nSample()*48,z:(nSample()-.5)*720,r:48+nSample()*54});

 // ==========================================================================
 // 6. POPULATE 850+ BUILDINGS ACROSS KOREAN PENINSULA + BRIDGES + PORTS + 32 SHIPS
 // ==========================================================================
 const buildings=[],bridgeSpans=[],cars=[],ships=[],events=[],particles=[],ejecta=[],craters=[],cracks=[],lava=[],volcanoes=[];
 let cSeed=4721;
 const cityRnd=()=>((cSeed=cSeed*16807%2147483647)/2147483647);

 // Iconic Korean Landmarks first!
 // 1) Seoul Jamsil Supertall Tapered Tower (Lotte-style 3-tier glass spire!)
 buildings.push({x:18,z:6,x0:18,z0:6,w:5.4,d:5.4,h:34,col:0xd6e9f6,style:0,landmark:true,spire:true,tank:false});
 // 2) Seoul Yeouido Twin Financial Towers
 buildings.push({x:-10,z:3,x0:-10,z0:3,w:4.4,d:4.4,h:26,col:0xc4dced,style:0,landmark:true,spire:false,tank:false});
 buildings.push({x:-4,z:5,x0:-4,z0:5,w:4.2,d:4.2,h:23,col:0xd9e6f0,style:0,landmark:true,spire:false,tank:false});
 // 3) Namsan Seoul Tower (cylindrical observatory tower!)
 buildings.push({x:2,z:-6,x0:2,z0:-6,w:2.2,d:2.2,h:22,col:0xe4e8ec,style:0,landmark:true,namsan:true,tank:false});
 // 4) Busan Haeundae LCT Supertall Waterfront Towers
 buildings.push({x:150,z:226,x0:150,z0:226,w:4.8,d:4.8,h:29,col:0xcce2f2,style:0,landmark:true,spire:true,tank:false});
 buildings.push({x:143,z:224,x0:143,z0:224,w:4.0,d:4.0,h:24,col:0xdae8f2,style:0,landmark:true,spire:false,tank:false});
 // 5) Pyongyang Ryugyong-style central landmark
 buildings.push({x:-58,z:-144,x0:-58,z0:-144,w:5.0,d:5.0,h:25,col:0xbecbd6,style:0,landmark:true,spire:true,tank:false});

 // Organic urban cluster generator for all 19 Korean metropolitan areas (~900 buildings!)
 for(const [name,cx,cz,rad,dens,maxH] of CITIES){
  const isPort=name==='인천항'||name==='부산'||name==='울산'||name==='포항'||name==='여수·순천';
  const count=round(rad*rad*.16*dens);
  let placed=0,tries=0;
  while(placed<count&&tries<count*6){
   tries++;
   const ang=cityRnd()*TAU;
   const dist=pow(cityRnd(),.62)*rad;
   const X=cx+cos(ang)*dist,Z=cz+sin(ang)*dist;
   const hy=terrainAt(X,Z);
   if(hy<1.05||hy>11.5)continue;
   if(riverCarve(X,Z)<3.8)continue; // Keep rivers clear!
   // Avoid overlapping existing towers
   if(buildings.some(b=>abs(b.x0-X)<(b.w*.54+1.35)&&abs(b.z0-Z)<(b.d*.54+1.35)))continue;

   const coreFactor=clamp(1-dist/rad,0,1);
   const nearSea=landSdfAt(X,Z)<11;
   if(isPort&&nearSea&&cityRnd()<.34){
    // Cylindrical fuel/LNG refinery tank (explodes violently when hit!)
    buildings.push({x:X,z:Z,x0:X,z0:Z,w:2.8+cityRnd()*1.0,d:2.8,h:2+floor(cityRnd()*2),col:0xe4e8e6,style:3,landmark:false,tank:true});
    placed++;continue;
   }
   // Vary building types: CBD glass skyscrapers, slab apartment complexes, commercial/industrial blocks
   const isApt=coreFactor<.68&&cityRnd()<.45;
   const h=clamp(floor(2+cityRnd()*4.5+pow(coreFactor,1.35)*(maxH-6)+(cityRnd()<.09?7:0)),2,maxH);
   const w=isApt?(4.2+cityRnd()*2.0):(2.4+cityRnd()*1.6);
   const d=isApt?(1.8+cityRnd()*.7):(2.4+cityRnd()*1.6);
   const style=h>=12?0:(isApt?2:(coreFactor>.45?(cityRnd()<.55?0:1):(cityRnd()<.25?3:1)));
   const palettes=[
    [0xc8dce9,0xb4cce0,0xe2eaf0,0xa2bad0,0xd4dfe8],
    [0xdad4c8,0xc7bfb2,0xb8bec2,0xd3c7b8,0xe2ddd4],
    [0xdad2c6,0xcbc0b0,0xbfb7ab,0xd4c8b8,0xe0d8cc],
    [0x9aa4aa,0xb0aba2,0x89949c]
   ];
   const pal=palettes[style];
   buildings.push({x:X,z:Z,x0:X,z0:Z,w,d,h,col:pal[floor(cityRnd()*pal.length)],style,landmark:h>=21,tank:false});
   placed++;
  }
 }
 const TOTAL_BLDG=buildings.length;

 // Flood permeability grid
 for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){
  const x=F_MIN+i*F_CELL,z=F_MIN+j*F_CELL;
  if(buildings.some(b=>abs(b.x0-x)<b.w*.6&&abs(b.z0-z)<b.d*.6))permeability[j*FN+i]=.26;
 }

 // Iconic Korean Bridges (Incheon Grand Bridge, Busan Gwangan Bridge, 3 Han River Bridges)
 function addSuspensionBridge(x0,z0,x1,z1,pylons,yDeck){
  const len=hypot(x1-x0,z1-z0),ang=atan2(z1-z0,x1-x0),nx=-sin(ang),nz=cos(ang);
  const segs=max(4,round(len/6));
  for(let i=0;i<segs;i++){
   const f=(i+.5)/segs;
   bridgeSpans.push({x:x0+(x1-x0)*f,z:z0+(z1-z0)*f,y0:yDeck,len:len/segs+.3,ang,hp:1,fall:-1});
  }
  for(let p=1;p<=pylons;p++){
   const f=p/(pylons+1),px=x0+(x1-x0)*f,pz=z0+(z1-z0)*f;
   for(const s of [-2.2,2.2])staticBox(px+nx*s,yDeck+4,pz+nz*s,1.0,16,1.0,0xe2e6ea,0,-ang);
   staticBox(px,yDeck+10,pz,.9,.9,5.0,0xe2e6ea,0,-ang);
  }
 }
 // Incheon Grand Bridge (West Sea)
 addSuspensionBridge(-72,14,-44,6,2,6.5);
 // Busan Gwangan Diamond Bridge (South-East Bay)
 addSuspensionBridge(136,246,168,236,2,6.5);
 // Han River Bridges in Seoul
 addSuspensionBridge(-16,-4,-16,6,0,3.2);
 addSuspensionBridge(4,-3,4,7,0,3.2);
 addSuspensionBridge(22,-5,22,5,0,3.2);

 // Port gantry cranes at Busan New Port & Incheon Port
 for(const [px,pz] of [[-54,12],[-52,20],[132,246],[140,248],[148,244],[168,142]]){
  staticBox(px,.6,pz,4.8,2.2,7.5,0x8a8d8e);
  for(const sx of [-1.4,1.4])for(const sz of [-1.8,1.2])staticMetal(px+sx,4.4,pz+sz,.26,6.8,.26,0xc8432b);
  staticMetal(px,7.6,pz+1.2,2.8,.32,7.8,0xd94f34);
  staticBox(px,4.2,pz+2.6,2.0,.9,1.0,0x2e5e80);
 }

 // Gentle foothill forest groves (low-poly, seated into slopes)
 for(let i=0;i<560;i++){
  const idx=floor(nSample()*VCOUNT);
  const y=baseY[idx];
  if(y<3.5||y>18)continue;
  const ix=idx%STRIDE,iz=floor(idx/STRIDE);
  const gx=-HALF+ix*STEP,gz=-HALF+iz*STEP;
  if(CITIES.some(([,cx,cz,cr])=>hypot(gx-cx,gz-cz)<cr*1.05))continue;
  const grd=terrainGrad(gx,gz);
  if(hypot(grd.gx,grd.gz)>.34)continue;
  for(let k=0;k<3;k++){
   const tx=gx+(nSample()-.5)*6.5,tz=gz+(nSample()-.5)*6.5;
   const ty=terrainAt(tx,tz);
   if(ty<3.0||ty>18)continue;
   const r=2.6+nSample()*2.8;
   staticTree(tx,ty+r*.12,tz,r*1.45,r*.7,r*1.35,[0x2e4e30,0x375936,0x41643a,0x29462b][(i+k)%4],nSample()*.2,nSample()*TAU);
  }
 }

 // 140 Vehicles cruising Seoul/Busan avenues & national expressways
 for(let i=0;i<140;i++){
  const hw=HIGHWAYS[i%HIGHWAYS.length];
  const seg=i%(hw.length-1);
  const a=hw[seg],b=hw[seg+1],u=cityRnd();
  const x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;
  const ang=atan2(b[1]-a[1],b[0]-a[0]);
  cars.push({
   hw,seg,u,dir:i%2?1:-1,x,z,x0:x,z0:z,ang,drift:0,stopped:false,y:terrainAt(x,z)+.4,
   col:[0xe5eef6,0xd94538,0xf2b938,0x3c8cb8,0x383e46,0x73848f][i%6]
  });
 }

 // 32 Dynamic Ships (Container Ships, Oil Tankers, Ferries) across East, West & South Seas!
 // These ships experience REAL tsunami capsizing, blast flipping, fire, grounding & sinking!
 const SHIP_ROUTES=[
  // West Sea (Incheon / Yellow Sea)
  [-110,12,0,1],[-135,45,0,1],[-125,110,0,-1],[-155,175,0,1],[-95,220,0,-1],[-180,85,0,1],[-120,-35,0,1],[-175,-125,0,1],
  // South Sea & Korea Strait (Busan / Jeju / Yeosu)
  [-65,320,1,0],[-10,322,1,0],[45,305,1,0],[95,295,-1,0],[145,278,1,0],[182,258,-1,0],[195,222,0,-1],[28,352,1,0],
  [85,342,-1,0],[-95,365,1,0],[155,315,-1,0],[215,285,1,0],
  // East Sea (Busan - Pohang - Gangneung - Ulleungdo - Hamhung)
  [215,175,0,-1],[225,115,0,1],[218,52,0,-1],[242,-15,0,1],[208,-82,0,-1],[188,-158,0,1],[195,-235,0,-1],[262,75,0,1],
  [298,-25,0,-1],[245,148,1,0],[182,62,0,-1],[210,-125,0,1]
 ];
 for(let i=0;i<SHIP_ROUTES.length;i++){
  const [sx,sz,dx,dz]=SHIP_ROUTES[i];
  const isTanker=i%3===0,isFerry=i%4===1;
  ships.push({
   x0:sx,z0:sz,x:sx,z:sz,y:0,dx0:dx,dz0:dz,dx,dz,
   spd:(isFerry?4.2:2.6)+(i%3)*.7,
   len:isTanker?16:(isFerry?10:13.5),
   w:isTanker?4.2:(isFerry?2.8:3.5),
   col:isTanker?0x8c2a24:(isFerry?0xeef3f7:[0x254d6e,0x2e6454,0x49545c][i%3]),
   vx:0,vy:0,vz:0,roll:0,pitch:0,hp:1,sunk:false,sink:0,fire:0
  });
 }

 // ==========================================================================
 // 7. LIGHTING (DAY / SUNSET / NIGHT), HUD & SIMULATION STATE
 // ==========================================================================
 let lightMode=0,ashHaze=0,skyFlash=0,cineEnabled=true,panMode=true;
 const LIGHT_PRESETS=[
  {label:'노을',zenith:0x2864ab,horizon:0xc5dff2,ground:0x5a6e7c,fog:0xbdd8ec,deep:0x07233b,shore:0x216e7e,
   sunPos:[-340,420,-220],sunCol:0xfff4df,sunInt:3.1,hemiSky:0xe0f0ff,hemiGnd:0x606b74,hemiInt:1.32,emissive:0,exp:1.12,night:0},
  {label:'밤',zenith:0x262a52,horizon:0xeb9260,ground:0x403138,fog:0xcd866c,deep:0x142236,shore:0x524f57,
   sunPos:[-420,100,-240],sunCol:0xff8f48,sunInt:2.8,hemiSky:0xbf9dc8,hemiGnd:0x4e3e44,hemiInt:1.0,emissive:.46,exp:1.06,night:.12},
  {label:'낮',zenith:0x050915,horizon:0x132036,ground:0x080c12,fog:0x101c30,deep:0x040e1c,shore:0x0d2233,
   sunPos:[280,320,240],sunCol:0x8fb4e8,sunInt:.88,hemiSky:0x2b4266,hemiGnd:0x161e2a,hemiInt:.6,emissive:1.3,exp:1.05,night:1}
 ];

 function lighting(){
  const L=LIGHT_PRESETS[lightMode];
  skyMat.uniforms.zenith.value.setHex(L.zenith);
  skyMat.uniforms.horizon.value.setHex(L.horizon);
  skyMat.uniforms.groundCol.value.setHex(L.ground);
  skyMat.uniforms.sunCol.value.setHex(L.sunCol);
  skyMat.uniforms.night.value=L.night;
  sun.position.set(...L.sunPos);
  skyMat.uniforms.sunDir.value.copy(sun.position).normalize();
  seaMat.uniforms.sunDir.value.copy(skyMat.uniforms.sunDir.value);
  floodMat.uniforms.sunDir.value.copy(skyMat.uniforms.sunDir.value);
  seaMat.uniforms.deep.value.setHex(L.deep);
  seaMat.uniforms.shore.value.setHex(L.shore);
  seaMat.uniforms.skyCol.value.setHex(L.horizon);
  floodMat.uniforms.skyCol.value.setHex(L.horizon);
  seaMat.uniforms.sunCol.value.setHex(L.sunCol);
  scene.fog=new T.Fog(L.fog,580,2250);
  sun.color.setHex(L.sunCol);sun.intensity=L.sunInt;
  hemi.color.setHex(L.hemiSky);hemi.groundColor.setHex(L.hemiGnd);hemi.intensity=L.hemiInt;
  for(const m of wallMats)m.emissiveIntensity=L.emissive;
  if(wallMats[0])wallMats[0].envMapIntensity=lightMode===2?.16:lightMode===1?.55:.95;
  metal.envMapIntensity=lightMode===2?.2:.75;
  renderer.toneMappingExposure=L.exp;
  renderer.shadowMap.needsUpdate=true;
  button('light').textContent=L.label;
 }
 lighting();

 let t=0,paused=false,slow=false,mode=0,zoom=1,yaw=.51,pitch=.62,shake=0,noticeUntil=0;
 let destroyed=0,used=0,shown='',audio,noise,muted=false;
 let maxCraterDepth=0,lastEnergyText='대기',activeCine=null,camTween=null;
 const seismoBuf=new Float32Array(72);

 const smallMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const badges=['네 재난 모두 사용','재난 3개 겹치기','용암을 파도로 식히기','한반도 전체 초토화'];
 const key='hanpan.caldera.medals';
 let medals=Number(localStorage.getItem(key))&15;

 // Powerful planetary-scale meteor & national disaster presets (60% .. 300%!)
 const scaleNames=[
  ['소행성 직경','m',120],
  ['지진 규모','',7.8],
  ['입사 파고','m',22],
  ['화산 분출 강도','%',100]
 ];
 let level=1,retrofit=false,overlay=false,since=0,run=null,lastReport=null;
 const runs=[];

 const metrics=()=>({
  lost:destroyed,
  hurt:buildings.filter(b=>b.hp>0&&b.hp<.999).length,
  wet:buildings.filter(b=>b.wet).length,
  fire:buildings.filter(b=>b.fire>0).length,
  sunk:ships.filter(s=>s.sunk).length,
  loss:round(buildings.reduce((n,b)=>n+1-clamp(b.hp,0,1),0)*100/TOTAL_BLDG)
 });

 function formatEnergy(p){
  const diam=120*pow(p,1.25);
  const mass=(4/3)*PI*pow(diam/2,3)*3100;
  const mt=(0.5*mass*20000*20000)/4.184e15;
  return mt>=1000?(mt/1000).toFixed(1)+' GT':mt>=1?round(mt)+' MT':round(mt*1000)+' kt'
 }
 function setting(k,p){
  const [,unit,v]=scaleNames[k];
  if(k===0)return round(120*pow(p,1.25))+'m · '+formatEnergy(p);
  if(k===1)return 'Mw '+(v+1.5*Math.log2(p)).toFixed(1);
  if(k===2)return round(v*pow(p,1.18))+unit;
  return 'VEI '+clamp(round(4.2+1.7*Math.log2(p)),2,7)+' ('+round(v*p)+'%)'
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
   <small>운석 200~300%는 대륙급 초거대 소행성(수천 MT) 충돌·2차 이젝타 폭격을 재현합니다.</small>
   <small>한반도 전역(${TOTAL_BLDG}동 · 선박 ${ships.length}척) · 전국 축소↔도심 확대 및 자유 지도 이동 지원</small>`;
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
  $('dialog h2').textContent='한반도 피해 분석';
  const rows=run?[{...run,...metrics(),crater:maxCraterDepth,active:true},...runs]:runs;
  const p=$('dialog p');
  p.innerHTML=`<small>한반도 전역 ${TOTAL_BLDG}동 · 선박 ${ships.length}척 기준 (게임용 근사 물리 모델)</small>`;
  for(const r of rows.slice(0,5)){
   const line=document.createElement('span');line.className='resultLine';
   line.innerHTML=`<b>${modes[r.k][0]} ${setting(r.k,r.p)}${r.multi?' 외 '+r.multi+'회':''} · ${r.reinforced?'보강':'기본'}${r.active?' · 진행 중':''}</b>
   <i style="--p:${r.loss}%"></i>손실 ${r.loss}%　붕괴 ${r.lost}동　손상 ${r.hurt}동　침수 ${r.wet}동${r.sunk?'　침몰 '+r.sunk+'척':''}
   <small>최초 지점 X ${r.x.toFixed(0)} / Z ${r.z.toFixed(0)}${r.crater>.1?' · 크레이터 깊이 '+round(r.crater*18)+'m':''}</small>`;
   p.append(line)
  }
  if(!rows.length)p.append('한반도 육지·산맥·바다 어디든 탭하면 시뮬레이션이 시작됩니다.');
  const row=$('dialog div');row.replaceChildren();
  const close=document.createElement('button');close.textContent='닫기';close.onclick=resume;row.append(close);
  const edit=document.createElement('button');edit.textContent='실험 조건';edit.onclick=setup;row.append(edit);
  dialog.showModal()
 }
 button('config').onclick=setup;button('report').onclick=results;
 button('overlay').onclick=()=>{
  overlay=!overlay;button('overlay').setAttribute('aria-pressed',String(overlay));
  notify(overlay?'피해 지도: 빨강 붕괴 · 주황 손상/화재 · 파랑 침수 · 녹색 정상':'일반 시점')
 };
 button('pan').onclick=()=>{
  panMode=!panMode;button('pan').setAttribute('aria-pressed',String(!panMode));
  notify(panMode?'자유 지도 이동 · 한 손 드래그로 한반도 어디든 이동':'3D 회전 모드 · 한 손 드래그로 시점 회전·기울기 조절')
 };
 button('cine').onclick=()=>{
  cineEnabled=!cineEnabled;button('cine').setAttribute('aria-pressed',String(cineEnabled));
  if(!cineEnabled)endCinematic();
  notify(cineEnabled?'우주 시점 ON · 운석 낙하 시 우주 궤도부터 추적':'우주 시점 OFF · 자유 시점 즉시 낙하')
 };

 function endCinematic(){
  activeCine=null;root.classList.remove('cine');
  skyMat.uniforms.space.value=0;camera.fov=38;camera.updateProjectionMatrix();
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
  const status=`구조 손실 ${m.loss}%　침수 ${m.wet}동${m.fire?'　화재 '+m.fire:''}`;
  if($('.sub').textContent!==status)$('.sub').textContent=status;
  const phys=`${lastEnergyText} · 크레이터 ${round(maxCraterDepth*18)}m · 침몰 ${m.sunk}척`;
  if($('.phys').textContent!==phys)$('.phys').textContent=phys;
  const top=events.length?'진행 '+events.length+' / 6':'대기';
  if($('.phase').textContent!==top)$('.phase').textContent=top;
  drawSeismo();
 }

 // ==========================================================================
 // 8. MASSIVE MULTI-RING CRATER EXCAVATION, FAULT SCARPS & VOLCANIC CALDERAS
 // ==========================================================================
 function excavateCrater(cx,cz,p){
  const R=clamp(34*pow(p,.82),18,96);
  const D=clamp(12.5*pow(p,.86),6.2,34);
  maxCraterDepth=max(maxCraterDepth,D);
  const outer=R*1.75;
  const ix0=max(0,floor((cx-outer+HALF)/STEP)),ix1=min(SEG,Math.ceil((cx+outer+HALF)/STEP));
  const iz0=max(0,floor((cz-outer+HALF)/STEP)),iz1=min(SEG,Math.ceil((cz+outer+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix,x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const r=hypot(x-cx,z-cz),ang=atan2(z-cz,x-cx);
   const localR=R*(1+.1*sin(ang*5+cx*.05)+.06*sin(ang*9-cz*.05)+.14*(noise2(x*.09,z*.09)-.5));
   const localOuter=localR*1.7;
   if(r>localOuter)continue;
   const n=(noise2(x*.16+cx,z*.16+cz)-.5)*.38;
   let dy=0;
   if(r<localR){
    const u=r/localR;
    // Deep parabolic excavation + terraced slump wall + central rebound peak!
    const bowl=-(1-u*u)*D*(1+n*.26);
    const terrace=u>.62?sin((u-.62)*18)*.055*D:0;
    const peak=p>=.8?D*.28*exp(-pow(u/.24,2)):0;
    dy=bowl+terrace+peak;
   }else{
    const u=(r-localR)/(localOuter-localR);
    dy=D*.38*pow(1-u,1.65)*(1+n*.5);
   }
   curY[idx]+=dy;tPos.setY(idx,curY[idx]);
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  paintCraterGround(cx,cz,R);
  refreshOceanDepthMap();

  if(terrainAt(cx,cz)<.05){
   for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){
    const x=F_MIN+i*F_CELL,z=F_MIN+j*F_CELL;
    if(hypot(x-cx,z-cz)<R*1.5){
     const h=terrainAt(x,z);
     if(h<0)waterDepth[j*FN+i]=max(waterDepth[j*FN+i],min(7,-h+.4));
    }
   }
   wet=true;
  }
  craters.push({x:cx,z:cz,R,D,age:0,p});
  if(craters.length>12)craters.shift();
  return {R,D};
 }

 function deformFaultLine(x0,z0,x1,z1,p,sideSign){
  const mx=(x0+x1)/2,mz=(z0+z1)/2,len=hypot(x1-x0,z1-z0)||1;
  const tx=(x1-x0)/len,tz=(z1-z0)/len,nx=-tz,nz=tx,rad=len*.7+10;
  const ix0=max(0,floor((mx-rad+HALF)/STEP)),ix1=min(SEG,Math.ceil((mx+rad+HALF)/STEP));
  const iz0=max(0,floor((mz-rad+HALF)/STEP)),iz1=min(SEG,Math.ceil((mz+rad+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix,x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const along=(x-x0)*tx+(z-z0)*tz;
   if(along<-4||along>len+4)continue;
   const perp=(x-x0)*nx+(z-z0)*nz,ap=abs(perp);
   if(ap>11)continue;
   curY[idx]+=-2.2*p*exp(-pow(ap/2.4,2))+(perp>0?1:-1)*sideSign*.95*p*exp(-pow(ap/7,2));
   tPos.setY(idx,curY[idx]);
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  paintFaultSegment(x0,z0,x1,z1,4+p*1.6);
 }

 function upliftVolcano(cx,cz,p,frac){
  const R=clamp(38*sqrt(p),24,66),H=clamp(28*pow(p,.72),16,48);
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
 // 9. MULTI-SEA TSUNAMI KINEMATICS (EAST / WEST / SOUTH SEA) & CONTINUOUS FLOOD
 // ==========================================================================
 let hydroTime=0,wet=false;
 const fCell=(x,z)=>clamp(floor((z-F_MIN)/F_CELL),0,FN-1)*FN+clamp(floor((x-F_MIN)/F_CELL),0,FN-1);

 // Choose nearest open sea direction for tsunami entry: East Sea, West Sea, or South Sea!
 function tsunamiDirection(x,z){
  if(z>165)return -PI/2;       // South Sea -> pushes North across Jeju, Busan, Namhae!
  if(x>58)return PI;           // East Sea -> pushes West across Gangneung, Pohang, Ulsan, East Coast!
  return 0;                    // West Sea -> pushes East across Incheon, Seoul, Chungnam, Honam!
 }

 function tsunamiFrontCoord(e){
  const a=e.a,uTarget=e.x*e.dx+e.z*e.dz;
  // Starts 340u out at distant open-sea horizon, races fast across open sea, hits target around a=1.75s!
  const start=uTarget-340;
  if(a<1.25)return start+a*220;
  return start+275+(a-1.25)*88;
 }

 function waveDistance(e,x,z){
  if(e.radial){
   const dist=hypot(x-e.x,z-e.z),front=e.a*115;
   return {v:0,d:front-dist,radial:true}
  }
  const u=x*e.dx+z*e.dz,perp=(x-e.x)*e.dz-(z-e.z)*e.dx;
  const front=tsunamiFrontCoord(e)-.00022*perp*perp;
  return {v:perp,d:front-u,radial:false}
 }

 function flood(dt){
  hydroTime+=dt;if(hydroTime<.05)return;hydroTime=0;
  const fronts=events.filter(e=>e.k===2&&e.a>.55);
  if(!wet&&!fronts.length){floodMesh.visible=false;return}
  nextDepth.set(waterDepth);
  const tGrid=new Float32Array(FN*FN);
  for(let j=0;j<FN;j++){
   const z=F_MIN+j*F_CELL;
   for(let i=0;i<FN;i++)tGrid[j*FN+i]=terrainAt(F_MIN+i*F_CELL,z);
  }
  function flow(i,j){
   const diff=waterDepth[i]+tGrid[i]-waterDepth[j]-tGrid[j];
   const q=clamp(diff*.24,-waterDepth[j]*.24,waterDepth[i]*.24)*min(permeability[i],permeability[j]);
   nextDepth[i]-=q;nextDepth[j]+=q
  }
  wet=false;
  for(let j=0;j<FN;j++){
   const z=F_MIN+j*F_CELL;
   for(let i=0;i<FN;i++){
    const idx=j*FN+i,x=F_MIN+i*F_CELL;
    for(const e of fronts){
     const {v,d,radial}=waveDistance(e,x,z);
     const band=radial?28:34;
     if(d>=0&&d<band&&abs(v)<420){
      const lat=radial?clamp(1-hypot(x-e.x,z-e.z)/580,0,1):clamp(1-pow(v/420,4),0,1);
      const surge=e.p*5.4*lat*permeability[idx]*clamp(1.35-max(0,tGrid[idx]-1.0)*.085,0,1.35);
      nextDepth[idx]=max(nextDepth[idx],surge);
     }
    }
    if(i<FN-1)flow(idx,idx+1);
    if(j<FN-1)flow(idx,idx+FN);
   }
  }
  for(let i=0;i<FN*FN;i++){
   const drain=tGrid[i]<0?.995:.972;
   waterDepth[i]=max(0,nextDepth[i]*drain-.005);
   if(waterDepth[i]>.02)wet=true;
   fPos.setY(i,tGrid[i]+waterDepth[i]+.14);
   fDepthAttr.array[i]=waterDepth[i];
  }
  fPos.needsUpdate=true;fDepthAttr.needsUpdate=true;
  floodMesh.visible=wet;
  for(const b of buildings)if(waterDepth[fCell(b.x0,b.z0)]>.12){
   b.wet=true;
   if(b.fire>0){b.fire=0;burst(b.x,terrainAt(b.x,b.z)+4,b.z,4,0xe8f6ff,true)}
  }
 }

 // ==========================================================================
 // 10. AUDIO, RESET, DAMAGE, SHIP PHYSICS & TRIGGERS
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

 function reset(){
  endCinematic();camTween=null;
  for(const list of [particles,ejecta,events,cracks,craters,lava,volcanoes])list.length=0;
  curY.set(baseY);
  for(let i=0;i<VCOUNT;i++)tPos.setY(i,baseY[i]);
  tPos.needsUpdate=true;terrainGeo.computeVertexNormals();
  resetGroundMaps();refreshOceanDepthMap();
  renderer.shadowMap.needsUpdate=true;
  report();
  simSeed=98161;carry=0;wet=false;waterDepth.fill(0);hydroTime=0;floodMesh.visible=false;
  destroyed=used=shake=t=noticeUntil=ashHaze=skyFlash=maxCraterDepth=0;
  lastEnergyText='대기';seismoBuf.fill(0);
  for(const b of buildings)Object.assign(b,{x:b.x0,z:b.z0,hp:1,wet:false,fall:-1,sway:0,dx:0,dz:0,fire:0,vaporized:false,exploded:false});
  for(const sp of bridgeSpans)Object.assign(sp,{hp:1,fall:-1});
  for(const c of cars)Object.assign(c,{stopped:false,x:c.x0,z:c.z0,drift:0,y:terrainAt(c.x0,c.z0)+.4});
  for(const sh of ships)Object.assign(sh,{x:sh.x0,z:sh.z0,y:0,dx:sh.dx0,dz:sh.dz0,vx:0,vy:0,vz:0,roll:0,pitch:0,hp:1,sunk:false,sink:0,fire:0});
  notify('한반도 전역 자유 이동·확대 가능 · 육지·산맥·바다 어디든 탭해 재난 발생',5)
 }

 function burst(x,y,z,n,color,smoke=false,speedScale=1){
  const cap=window.hanpanReduced?220:580;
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

 function damage(b,amount,dx,dz,resistance=1,ignite=0,vaporize=false){
  if(b.fall>=0)return;
  const capacity=resistance*(.84+.06*b.style+.014*b.h+(b.landmark?.35:0)-(b.tank?.26:0));
  b.hp-=amount/capacity;
  b.sway=min(.28,max(b.sway,amount*.18));
  if(ignite>0&&!b.wet&&b.hp<.92)b.fire=max(b.fire,ignite);
  if(b.hp>0)return;
  b.hp=0;b.fall=0;destroyed++;
  if(vaporize)b.vaporized=true;
  const length=hypot(dx,dz)||1;b.dx=dx/length;b.dz=dz/length;
  const gy=terrainAt(b.x,b.z);
  burst(b.x,gy+2.5,b.z,vaporize?7:4,vaporize?0xff9438:0xc6b5a2,true,vaporize?1.45:1);
  if(b.tank&&!b.exploded){
   b.exploded=true;shake=max(shake,.78);
   burst(b.x,gy+4,b.z,28,0xff8224,false,1.5);burst(b.x,gy+5,b.z,16,0x2a2525,true,1.3);
   rumble(1800,1.6,.82,56);
   for(const nb of buildings){
    if(nb===b||nb.fall>=0)continue;
    const nd=hypot(nb.x-b.x,nb.z-b.z);
    if(nd<24)damage(nb,1.8/(1+nd*.12),nb.x-b.x,nb.z-b.z,resistance,4.2,false);
   }
  }
  if(destroyed===TOTAL_BLDG){award(3);hub.buzz(45);notify('한반도 전역 초토화 완료 · 복구를 누르면 초기화돼요',4)}
 }

 function trigger(x,z,fromUser=false){
  if(events.length>=6){notify('동시에 여섯 개까지 발생해요');return}
  const k=mode,angle=tsunamiDirection(x,z);
  const p=level,resistance=retrofit?1.35:1;
  if(!run){since=t;run={x,z,k,p,reinforced:retrofit,multi:0}}else run.multi++;
  const phase=noise2(77+x*.08,87+z*.08)*TAU;
  const useCine=k===0&&fromUser&&cineEnabled&&!activeCine;
  const entryT=useCine?3.15:.82;
  const e={
   k,x,z,p,resistance,phase,a:0,entryT,
   duration:[entryT+5.4,4.8,6.6,7.2][k],
   dx:cos(angle),dz:sin(angle),hit:new Set(),
   craterR:0,aftershock:false,faultStep:0,volStep:0,radial:false,isOceanImpact:false
  };
  events.push(e);used|=1<<k;
  lastEnergyText=modes[k][0]+' '+setting(k,p);
  notify(modes[k][0]+' 발생 · '+setting(k,p),1.8);
  if(used===15)award(0);
  if(events.length>=3)award(1);
  try{if(hub.sound()&&!muted){audio??=new AudioContext();audio.resume().catch(()=>{})}}catch{}
  rumble([4800,220,1500,580][k],k===0?(useCine?2.8:1.1):3.6,.56,k===1?42:k===3?48:0);

  if(useCine){activeCine={e};camTween=null;root.classList.add('cine')}

  if(k===1){
   e.faults=[];
   for(let j=0;j<3;j++){
    let u=x,v=z;const segs=[];
    const baseAng=e.phase+j*TAU/3+(j===0?0:.22);
    for(let l=0;l<18;l++){
     const a=baseAng+(noise2(j*5.3+x*.04,l*3.7+z*.04)-.5)*.62;
     const m=u+cos(a)*11,n=v+sin(a)*11;
     if(max(abs(m),abs(n))>480)break;
     segs.push({x0:u,z0:v,x1:m,z1:n,angle:a,start:t+l*.065,deformed:false,side:j%2?1:-1});
     u=m;v=n;
    }
    e.faults.push(segs);
   }
  }
 }

 // ==========================================================================
 // 11. ULTRA-REALISTIC PHYSICS STEP (CATASTROPHIC METEOR, EJECTA, SINKING SHIPS)
 // ==========================================================================
 function step(dt){
  t+=dt;
  shake*=exp(-dt*3.5);
  skyFlash=max(0,skyFlash-dt*2.2);
  ashHaze=max(0,ashHaze-dt*.038);
  coolGroundEmissive(dt);

  seismoBuf.copyWithin(0,1);
  const quakeEnergy=events.some(e=>e.k===1)?1:0;
  seismoBuf[seismoBuf.length-1]=clamp((shake*.95+quakeEnergy*.22)*sin(t*58+sin(t*19)*2.4)+(events.length?sin(t*31)*.04:0),-1,1);

  for(let j=events.length-1;j>=0;j--){
   const e=events[j];e.a+=dt;const {x,z,k,a,p,resistance}=e;
   if(a>e.duration){
    if(activeCine?.e===e)endCinematic();
    events.splice(j,1);renderer.shadowMap.needsUpdate=true;continue
   }

   // ---- MODE 0: CATASTROPHIC PLANETARY METEOR IMPACT! ----
   if(k===0&&a>=e.entryT&&!e.impacted){
    e.impacted=true;
    const preH=terrainAt(x,z);
    e.isOceanImpact=preH<0;
    const {R}=excavateCrater(x,z,p);
    e.craterR=R;
    shake=max(shake,2.4*pow(p,.65));
    skyFlash=min(1.8,1.25*p);
    ashHaze=min(.86,ashHaze+.44*p);
    hub.buzz(55);rumble(4200,3.8,1.0,32);
    const gy=max(0,terrainAt(x,z));

    // Launch secondary ballistic fiery ejecta boulders across 80~250u!
    const ejN=clamp(round(18*p),12,36);
    for(let n=0;n<ejN;n++){
     const ang=(n/ejN)*TAU+(noise2(x+n*3,z-n*5)-.5)*.35;
     const spd=(46+noise2(n*7,x)*74)*pow(p,.55);
     const vy=(54+noise2(z,n*11)*58)*pow(p,.5);
     ejecta.push({x,y:gy+6,z,vx:cos(ang)*spd,vy,vz:sin(ang)*spd,p,resistance,age:0});
    }

    // Immediate thermal radiation ignition across wide outer zone
    const thermalR=145*pow(p,.85);
    for(const b of buildings){
     if(b.fall>=0)continue;
     const d=hypot(b.x-x,b.z-z);
     if(d<thermalR&&!b.wet)b.fire=max(b.fire,4.2*(1-d/thermalR));
    }

    // Ship blast shockwave & capsizing near impact!
    for(const sh of ships){
     const d=hypot(sh.x-x,sh.z-z);
     if(d<165*pow(p,.82)){
      const nx=(sh.x-x)/(d||1),nz=(sh.z-z)/(d||1);
      damageShip(sh,nx,nz,2.8*p/(1+pow(d/(65*p),2)),!e.isOceanImpact);
     }
    }

    if(e.isOceanImpact){
     burst(x,3,z,110,0xdaf6ff,false,2.0*sqrt(p));
     burst(x,12,z,54,0xf0fbff,true,1.8*sqrt(p));
     if(events.length<6){
      events.push({k:2,x,z,p:p*1.35,resistance,phase:0,a:0,entryT:0,duration:6.8,dx:0,dz:-1,hit:new Set(),radial:true});
      notify('해양 대충돌! 초거대 방사형 메가 쓰나미 발생!',3.0);
     }
    }else{
     burst(x,gy+5,z,120,0xff9e32,false,1.9*sqrt(p));
     burst(x,gy+7,z,58,0x4e433d,true,1.7*sqrt(p));
    }
    for(const c of cars){
     const d=hypot(c.x-x,c.z-z);
     if(d>0&&d<115*p){c.dx=(c.x-x)/d;c.dz=(c.z-z)/d;c.drift=max(c.drift,clamp(1.35-d/(120*p),.25,1.35))}
    }
    for(const sp of bridgeSpans)if(sp.fall<0&&hypot(sp.x-x,sp.z-z)<85*p)sp.fall=0;
   }

   // ---- MODE 1: EARTHQUAKE ----
   if(k===1){
    const env=a<3.0?(1-a/3.2):(.48*exp(-(a-3.0)*2.2));
    shake=max(shake,.78*p*env);
    if(a>2.75&&!e.aftershock){e.aftershock=true;shake=max(shake,.56*p);rumble(280,1.6,.62,40)}
    for(const segs of e.faults)for(const sg of segs){
     if(!sg.deformed&&t>=sg.start){
      sg.deformed=true;
      deformFaultLine(sg.x0,sg.z0,sg.x1,sg.z1,p,sg.side);
      cracks.push({x:(sg.x0+sg.x1)/2,z:(sg.z0+sg.z1)/2,angle:sg.angle,start:sg.start});
      if(cracks.length>240)cracks.shift();
      burst((sg.x0+sg.x1)/2,terrainAt(sg.x0,sg.z0)+.8,(sg.z0+sg.z1)/2,3,0xb9aa96,true,.8);
     }
    }
   }

   // ---- MODE 3: VOLCANO ----
   if(k===3){
    const targetStep=min(6,floor(a*4)+1);
    if(targetStep>e.volStep){
     e.volStep=targetStep;
     const {R,H}=upliftVolcano(x,z,p,targetStep/6);
     e.volR=R;e.volH=H;
     if(targetStep===1){volcanoes.push({x,z,R,H,p});if(volcanoes.length>6)volcanoes.shift()}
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
      if(max(abs(lx),abs(lz))<480){
       lava.push({x:lx,z:lz,vx:cos(ang)*5.4,vz:sin(ang)*5.4,p,resistance,age:0,cold:false});
      }
     }
     if(lava.length>480)lava.splice(0,lava.length-480);
    }
   }

   // ---- BUILDING DAMAGE PHYSICS ----
   for(const b of buildings){
    if(b.fall>=0||e.hit.has(b))continue;
    const dx=b.x-x,dz=b.z-z,d=hypot(dx,dz);
    if(k===0&&a>e.entryT){
     // Ultra-powerful supersonic blast wave sweeping up to 135*p^0.88 units!
     const front=(a-e.entryT)*145;
     const blastRad=135*pow(p,.88);
     if(d<front&&d<blastRad){
      const vap=d<(e.craterR*.88);
      const overpressure=vap?9.5:(5.2*pow(p,1.28)/(1+pow(d/(48*pow(p,.85)),2.0)));
      const thermalFire=d<blastRad*.85?5.2:0;
      damage(b,overpressure,dx,dz,resistance,thermalFire,vap);
      e.hit.add(b);
     }
    }else if(k===1){
     const pFront=a*145,sFront=a*85,maxR=145*pow(p,.75);
     if(d<pFront&&d<maxR)b.sway=max(b.sway,.08*p);
     if(d<sFront&&d<maxR){
      b.sway=max(b.sway,.18*p);
      const faultAlign=abs(sin(1.5*(atan2(dz,dx)-e.phase)))*d;
      if(a>d/85+.22){
       const demand=p*(.92+exp(-faultAlign*.07)*1.12+b.h*.03)/(1+pow(d/74,2));
       damage(b,demand,dx,dz,resistance,demand>.95?4.0:0,false);
       e.hit.add(b);
      }
     }
    }else if(k===2&&a>.55){
     const f=waveDistance(e,b.x,b.z);
     if(f.d>=0&&abs(f.v)<420){
      const elev=max(0,terrainAt(b.x,b.z)-1.2);
      const lat=f.radial?clamp(1-hypot(b.x-x,b.z-z)/560,0,1):clamp(1-pow(f.v/420,4),0,1);
      const exposure=p*lat*max(0,1-elev*.085);
      if(exposure>.14){
       b.wet=true;b.fire=0;
       damage(b,pow(exposure,1.45)*1.95/(.82+.042*b.h),e.dx,e.dz,resistance,0,false);
       e.hit.add(b);
       burst(b.x,terrainAt(b.x,b.z)+4,b.z,3,0xd6f7ff,false,.95);
      }
     }
    }else if(k===3){
     const surgeR=min(98*pow(p,.78),a*36);
     if(d<surgeR){
      const dmg=2.7*p/(1+pow(d/(30*sqrt(p)),2));
      damage(b,dmg,dx,dz,resistance,5.0,d<15*sqrt(p));
      e.hit.add(b);
     }
    }
   }

   // ---- TSUNAMI INTERACTION WITH SHIPS, DEBRIS, CARS, BRIDGES & LAVA! ----
   if(k===2&&a>.25){
    for(const sh of ships){
     const f=waveDistance(e,sh.x,sh.z);
     if(abs(f.v)<460&&f.d>-18&&f.d<42){
      const dirX=f.radial?(sh.x-x)/(hypot(sh.x-x,sh.z-z)||1):e.dx;
      const dirZ=f.radial?(sh.z-z)/(hypot(sh.x-x,sh.z-z)||1):e.dz;
      // Lift ship violently onto the tsunami crest, capsize & hurl inland!
      sh.y=max(sh.y,e.p*7.5*clamp(1-abs(f.d-8)/26,0,1));
      damageShip(sh,dirX,dirZ,dt*2.4*e.p,false);
     }
    }
    if(a>.55){
     for(const b of buildings)if(b.fall===1&&!b.vaporized){
      const f=waveDistance(e,b.x,b.z);
      if(abs(f.v)<420&&f.d>0&&f.d<32){b.dx=e.dx;b.dz=e.dz;b.x+=dt*e.dx*20;b.z+=dt*e.dz*20}
     }
     for(const sp of bridgeSpans)if(sp.fall<0){
      const f=waveDistance(e,sp.x,sp.z);
      if(abs(f.v)<420&&f.d>0&&f.d<24&&p>=.95)sp.fall=0;
     }
     for(const c of cars){
      const {v,d}=waveDistance(e,c.x,c.z);
      if(abs(v)<420&&d>0&&d<34){c.drift=max(c.drift,1.2);c.dx=e.dx;c.dz=e.dz}
     }
     for(const l of lava)if(!l.cold&&l.age<7){
      const {v,d}=waveDistance(e,l.x,l.z);
      if(abs(v)<420&&d>=0&&d<36){
       l.cold=true;burst(l.x,terrainAt(l.x,l.z)+2.5,l.z,5,0xf2ffff,true,1.3);award(2)
      }
     }
    }
   }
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
     for(const b of buildings){
      if(b.fall>=0)continue;
      const d=hypot(b.x-ej.x,b.z-ej.z);
      if(d<16*sqrt(ej.p))damage(b,1.6*ej.p/(1+d*.15),b.x-ej.x,b.z-ej.z,ej.resistance,4.2,false);
     }
    }
    for(const sh of ships){
     if(hypot(sh.x-ej.x,sh.z-ej.z)<24)damageShip(sh,0,0,1.5,true);
    }
    ejecta.splice(j,1);
   }
  }

  flood(dt);

  for(const l of lava){
   l.age+=dt;
   if(!l.cold&&l.age<5){
    const g=terrainGrad(l.x,l.z);
    l.vx=(l.vx-g.gx*16*dt)*.94;l.vz=(l.vz-g.gz*16*dt)*.94;
    l.x=clamp(l.x+l.vx*dt,-480,480);l.z=clamp(l.z+l.vz*dt,-480,480);
    if(terrainAt(l.x,l.z)<-.05||waterDepth[fCell(l.x,l.z)]>.16){
     l.cold=true;burst(l.x,terrainAt(l.x,l.z)+2,l.z,4,0xf0ffff,true,1.1);award(2);
    }
   }
  }

  for(const cr of craters)cr.age+=dt;

  for(const b of buildings){
   b.sway=max(0,b.sway-dt*1.1);
   if(b.fire>0){
    b.fire=max(0,b.fire-dt);
    if(b.fall<0){
     damage(b,dt*.075,b.x,b.z,1,0,false);
     if(rnd()<dt*2.0&&events.length)burst(b.x,terrainAt(b.x,b.z)+b.h*1.3,b.z,1,0x2a2726,true,.6);
    }
   }
   if(b.fall>=0){
    if(b.fall<1){
     renderer.shadowMap.needsUpdate=true;
     b.fall=min(1,b.fall+dt*(1.5-b.h*.02));
     if(b.fall===1){burst(b.x+2.6*b.dx,terrainAt(b.x,b.z)+1.5,b.z+2.6*b.dz,4,0xafa293,true,.9);shake=max(.12,shake)}
    }
   }else{
    const flow=lava.find(l=>!l.cold&&l.age<6&&(l.x-b.x)**2+(l.z-b.z)**2<28);
    if(flow)damage(b,dt*flow.p*1.65,b.x-flow.x,b.z-flow.z,flow.resistance,3.8,false);
   }
  }

  for(const sp of bridgeSpans)if(sp.fall>=0&&sp.fall<1)sp.fall=min(1,sp.fall+dt*1.3);

  // Vehicles along expressways
  for(const c of cars){
   if(c.drift>0){
    c.x+=dt*c.dx*28;c.z+=dt*c.dz*28;c.drift=max(0,c.drift-dt*.56);
    c.y=max(0,terrainAt(c.x,c.z))+.4+9*c.drift;
    if(!c.drift)c.stopped=true;
   }else if(!c.stopped){
    const a=c.hw[c.seg],b=c.hw[c.seg+1],segL=hypot(b[0]-a[0],b[1]-a[1])||1;
    c.u+=dt*c.dir*(11/segL);
    if(c.u>1){c.u=0;c.seg=(c.seg+1)%(c.hw.length-1)}
    if(c.u<0){c.u=1;c.seg=(c.seg+c.hw.length-2)%(c.hw.length-1)}
    const p1=c.hw[c.seg],p2=c.hw[c.seg+1];
    c.x=p1[0]+(p2[0]-p1[0])*c.u;c.z=p1[1]+(p2[1]-p1[1])*c.u;
    c.ang=atan2(p2[1]-p1[1],p2[0]-p1[0]);
    const ty=terrainAt(c.x,c.z);
    if(ty<.5){c.stopped=true;c.y=ty+.35}else c.y=ty+.35;
   }
  }

  // Real Dynamic Ship Physics (cruising, tsunami surfing/capsizing, grounding, burning & sinking!)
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
     // Ship washed ashore / grounded on land!
     sh.y=max(bed+.5,sh.y+sh.vy*dt);
     if(sh.y<=bed+.55){sh.vy=0;sh.vx*=.7;sh.vz*=.7}
     sh.roll=min(1.45,sh.roll+dt*1.8);
    }else{
     // Ship capsizing & sinking beneath the ocean waves!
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
    // Reverse course smoothly if approaching coastline or map border
    if(terrainAt(sh.x+sh.dx*18,sh.z+sh.dz*18)>-.8||max(abs(sh.x),abs(sh.z))>440){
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
  if(run&&!events.length&&!ejecta.length&&!lava.some(l=>l.age<6&&!l.cold)&&!wet&&!buildings.some(b=>b.fall>=0&&b.fall<1))report();
 }

 // ==========================================================================
 // 12. COASTAL TSUNAMI BORE, ORBITAL METEOR & VOLUMETRIC RENDERING
 // ==========================================================================
 const wavePaint=keep(new T.MeshStandardMaterial({
  vertexColors:true,transparent:true,opacity:.88,side:T.DoubleSide,roughness:.2,metalness:.1
 }));
 const fronts=Array.from({length:4},()=>{
  const geo=keep(new T.PlaneGeometry(1,1,96,14)),pos=geo.attributes.position;
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(pos.count*3),3));
  const mesh=new T.Mesh(geo,wavePaint);mesh.frustumCulled=false;scene.add(mesh);return mesh
 });

 function smoothstepC(a,b,x){const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
 function drawCoastalBore(e,mesh){
  if(e.radial||e.a<.85)return;
  mesh.visible=true;
  const geo=mesh.geometry,{position,color}=geo.attributes,front0=tsunamiFrontCoord(e);
  for(let j=0;j<=14;j++)for(let i=0;i<=96;i++){
   const index=j*97+i,v=(i/96-.5)*620,f=j/14; // 620-unit wide peninsula-scale breaking wall!
   const crest=pow(sin(PI*pow(f,.36)),2.4);
   const u=front0-.00022*v*v-f*46+crest*6.2;
   const x=e.dx*u+e.dz*v+e.x*e.dz**2,z=e.dz*u-e.dx*v+e.z*e.dx**2;
   const breakup=noise2(v*.028+e.a*1.4,f*4);
   const baseH=max(-.3,terrainAt(x,z));
   const landF=smoothstepC(-8,2.5,terrainAt(x,z));
   const h=baseH+max(0,1-pow(v/320,4))*landF*(.5+crest*e.p*(12+breakup*3.4)+sin(v*.18+u*.12)*.35);
   position.setXYZ(index,x,h,z);
   tint.set(crest+breakup*.24>1.02||j===0?0xe8f5f6:crest>.5?0x1f6776:0x0e3447);
   color.setXYZ(index,tint.r,tint.g,tint.b);
  }
  position.needsUpdate=color.needsUpdate=true;geo.computeVertexNormals();
  for(let i=0;i<46;i++){
   const n=97*2+round(i*2.05),py=position.getY(n);
   if(py>2.6)smoke(position.getX(n),py+sin(e.a*11+i)*.8,position.getZ(n),6.5+e.p*3,0xdff2f5);
  }
 }

 let domeIdx=0,ringIdx=0;
 function putDome(x,y,z,r,col,alpha){
  if(domeIdx>=shockDomes.length||alpha<=.01)return;
  const m=shockDomes[domeIdx++];
  m.visible=true;m.position.set(x,y,z);m.scale.set(r,r*.88,r);
  m.material.uniforms.col.value.setHex(col);m.material.uniforms.alpha.value=alpha;
 }
 function putRing(x,y,z,r,col,alpha){
  if(ringIdx>=shockRings.length||alpha<=.01||r<1.5)return;
  const m=shockRings[ringIdx++];
  m.visible=true;m.position.set(x,y,z);m.scale.setScalar(r);
  m.material.color.setHex(col);m.material.opacity=alpha;
 }

 const meteorDir=new T.Vector3(-.46,-.79,.40).normalize();
 function meteorPos(e){
  const rem=max(0,e.entryT-e.a),gy=max(0,terrainAt(e.x,e.z));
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
     // Dual supersonic shockwave dome + Wilson condensation dome!
     const shockR=u*145;
     if(shockR<260*p){
      putDome(x,gy-1,z,shockR,0xfff3e2,clamp(.76*(1-shockR/(260*p)),0,.76));
      putRing(x,max(.6,gy+1.2),z,shockR,0xffe4bd,clamp(.9*(1-shockR/(260*p)),0,.9));
      if(u<.9)putDome(x,gy-1,z,shockR*.68,0xffb668,clamp(.55*(1-u/.9),0,.55));
     }
     // Fiery ground-hugging base surge torus
     if(u<4.4){
      const surgeR=R*.9+u*42*pow(p,.74),surgeFade=max(0,1-u/4.4);
      for(let j=0;j<32;j++){
       const ang=j*TAU/32+u*.1,sx=x+cos(ang)*surgeR,sz=z+sin(ang)*surgeR;
       smoke(sx,max(1.2,terrainAt(sx,sz)+4+u*3.2),sz,(14+u*13)*surgeFade*sqrt(p),u<.65?0xd48c52:0x7e7268);
      }
     }
     // Stratospheric mushroom cloud column & colossal anvil cap!
     const stemH=min(155*pow(p,.7),16+u*46),fade=clamp((e.duration-e.entryT-u)*1.05,0,1);
     for(let j=0;j<13;j++){
      const f=j/13,sy=gy+6+f*stemH;
      smoke(x+sin(j*1.9+u*2)*3,sy,z+cos(j*2.3+u)*3,(17+f*20)*sqrt(p)*fade,u<.9&&f<.45?0xd47635:0x4a433f);
     }
     const capR=(22+min(68,u*22))*pow(p,.72);
     for(let j=0;j<22;j++){
      const ang=j*TAU/22+u*.14,rad=capR*(.45+.55*(j%3)/2);
      const cx2=x+cos(ang)*rad,cz2=z+sin(ang)*rad,cy2=gy+stemH+sin(j*2)*9;
      smoke(cx2,cy2,cz2,(28+u*6.5)*sqrt(p)*fade,u<1.5?0x68483a:0x3c3735);
      if(u<2.3&&j%3===0)glow(cx2,cy2-4,cz2,(2.3-u)*22*sqrt(p),0xff7d2a);
     }
    }
   }
  }else if(k===1){
   const pR=a*145,sR=a*85;
   if(pR<260)putRing(x,max(.6,gy+.9),z,pR,0x9ceeff,clamp(.48*(1-pR/260),0,.48));
   if(sR<195*sqrt(p))putRing(x,max(.6,gy+1.0),z,sR,0xffbc5e,clamp(.86*(1-sR/(195*sqrt(p))),0,.86));
   if(e.aftershock){const aR=(a-2.75)*80;if(aR>0&&aR<130)putRing(x,max(.6,gy+1.0),z,aR,0xff8654,clamp(.64*(1-aR/130),0,.64))}
  }else if(k===3){
   const topY=terrainAt(x,z)+7,fade=clamp(min(a*2,(e.duration-a)*1.3),0,1);
   glow(x,topY+6,z,46*sqrt(p)*fade,0xff7426);radiate(x,topY+16,z,1450*p*fade,0xff641e);
   for(let j=0;j<32;j++){
    const u=(a*.3+j*.618)%1;if(u>a*.35)continue;
    const alt=topY+u*135*sqrt(p),spread=u>.62?(u-.62)*86*sqrt(p):(6+u*16),ang=j*2.399+u*2;
    smoke(x+cos(ang)*spread+u*22,alt,z+sin(ang)*spread,(18+u*42)*min(1,(1-u)*5)*fade*sqrt(p),u<.14?0xc45e2e:0x363232);
   }
   if(a>.5&&a<4.4){
    const pr=(a-.5)*32*sqrt(p),pf=max(0,1-(a-.5)/3.9);
    for(let j=0;j<24;j++){const ang=j*TAU/24+a*.2,px=x+cos(ang)*pr,pz=z+sin(ang)*pr;smoke(px,terrainAt(px,pz)+5,pz,(13+pr*.22)*pf,0x5c4b44)}
   }
   if(sin(t*29+x)>.93&&a>.8&&a<5.5){
    boltLight.position.set(x,topY+58,z);boltLight.intensity=920;
    for(let s=0;s<7;s++)light(x+sin(s*4+t*17)*10,topY+22+s*10,z+cos(s*3+t*13)*10,.7,10.5,.7,0xd8ecff,sin(s)*.4,0,cos(s)*.5);
   }
  }
 }

 // ==========================================================================
 // 13. DRAW WORLD
 // ==========================================================================
 function drawWorld(){
  for(let j=staticCount;j<batches.length;j++)batches[j].count=0;
  flare.intensity=0;boltLight.intensity=0;domeIdx=0;ringIdx=0;
  asteroidMesh.visible=false;bowShockMesh.visible=false;
  for(const m of shockDomes)m.visible=false;for(const m of shockRings)m.visible=false;
  let wi=0;for(const f of fronts)f.visible=false;

  let twi=0;
  for(let i=0;i<4;i++){uWaveA[i].set(0,0,0,0);uWaveB[i].set(0,0,0,0)}
  for(const e of events)if(e.k===2&&twi<4){
   if(e.radial){uWaveA[twi].set(e.a*115,e.p*2.3,0,-1);uWaveB[twi].set(e.x,e.z,1,e.a)}
   else{uWaveA[twi].set(tsunamiFrontCoord(e),e.p,e.dx,e.dz);uWaveB[twi].set(e.x,e.z,0,e.a)}
   twi++;
  }

  skyMat.uniforms.ash.value=ashHaze;skyMat.uniforms.flash.value=skyFlash;seaMat.uniforms.ash.value=ashHaze;
  const L=LIGHT_PRESETS[lightMode];
  renderer.toneMappingExposure=L.exp+skyFlash*.68;
  scene.fog.color.setHex(L.fog).lerp(tint.setHex(0x3a322e),ashHaze*.7);

  if(activeCine&&camera.position.y>120){
   const ca=clamp((camera.position.y-120)/100,0,1);
   for(const c of cloudDeck)smoke(c.x,c.y,c.z,c.r*ca,lightMode===2?0x283448:0xdce8f2);
  }

  // Render 850+ Korean Peninsula buildings & iconic landmarks
  for(const b of buildings){
   const {x,z,h,w,d,col,dx,dz}=b,v=max(0,b.fall);
   const groundY=terrainAt(x,z);
   if(v>=1){
    if(b.vaporized||max(abs(x),abs(z))>490)continue;
    const rubbleN=min(floor(h*.35)+2,4);
    for(let j=0;j<rubbleN;j++){
     const dist=j*.55,U=x+dx*dist+sin(j*8+x)*1.5,V=z+dz*dist+cos(j*8+z)*1.5;
     box(U,terrainAt(U,V)+.4+j*.16,V,2.1+sin(j)*.6,.5,1.8,j%3?0x57524c:0x7d7a74,j*.36,x+j,j*.55);
    }
    continue;
   }
   const tilt=v*v*1.38,swayFreq=max(6.5,24-h*.5);
   const rx=dz*tilt,rz=-dx*tilt+sin(t*swayFreq+x*.15)*b.sway*(.22+h*.01);
   const totalH=h*1.35*(1-v*v*.65);
   const dmgTint=b.hp<1?(b.fire>0?0x7d4c3e:0x9b867d):col;

   if(b.tank){
    const th=totalH*.9;
    tankBatch(x,groundY+th*.5,z,w,th,w,dmgTint,rx,0,rz);
    if(v===0)tankBatch(x,groundY+th+.15,z,w*.95,.3,w*.95,0x737d85);
    continue;
   }
   if(b.namsan){
    // Namsan Seoul Tower: slender white shaft + observation pod + spire
    tankBatch(x,groundY+totalH*.45,z,1.1,totalH*.9,1.1,dmgTint,rx,0,rz);
    tankBatch(x,groundY+totalH*.78,z,3.4,2.8,3.4,0xd6e2ec,rx,0,rz);
    if(v===0)light(x,groundY+totalH+2.5,z,.55,.55,.55,0xff3838);
    continue;
   }
   if(b.spire){
    // 3-tier tapered supertall landmark (Lotte Tower / LCT style!)
    const h1=totalH*.52,h2=totalH*.3,h3=totalH*.18;
    walls[0](x-sin(rz)*h1*.5,groundY+h1*.5,z+sin(rx)*h1*.5,w,h1,d,dmgTint,rx,0,rz);
    walls[0](x-sin(rz)*(h1+h2*.5),groundY+h1+h2*.5,z+sin(rx)*(h1+h2*.5),w*.74,h2,d*.74,dmgTint,rx,0,rz);
    walls[0](x-sin(rz)*(h1+h2+h3*.5),groundY+h1+h2+h3*.5,z+sin(rx)*(h1+h2+h3*.5),w*.46,h3,d*.46,dmgTint,rx,0,rz);
    if(v===0){metalDyn(x,groundY+totalH+3.5,z,.24,7,.24,0x82909c);light(x,groundY+totalH+7.2,z,.5,.5,.5,sin(t*3.8+x)>0?0xff3030:0xff9a62)}
   }else{
    const mainH=b.landmark?totalH*.72:totalH,my=mainH*.5;
    walls[b.style](x-sin(rz)*my,groundY+my*cos(rx)*cos(rz),z+sin(rx)*my,w,mainH,d,dmgTint,rx,0,rz);
    if(b.landmark){
     const upH=totalH*.28,uy=mainH+upH*.5;
     walls[0](x-sin(rz)*uy,groundY+uy*cos(rx)*cos(rz),z+sin(rx)*uy,w*.72,upH,d*.72,dmgTint,rx,0,rz);
    }
    if(v===0&&(b.landmark||h>=15)){
     const X=x-sin(rz)*totalH,Y=groundY+totalH*cos(rx)*cos(rz),Z=z+sin(rx)*totalH;
     metalDyn(X,Y+2.8,Z,.2,5.6,.2,0x6b747d);
     light(X,Y+5.8,Z,.42,.42,.42,sin(t*3.8+x)>0?0xff3030:0xff9a62);
    }
   }
   if(v>0&&v<.7)smoke(x+sin(h)*2,groundY+3,z+cos(h)*2,8.5,0xa89b8d);
   if(b.fire>0&&v<.7){
    const Y=groundY+totalH;
    glow(x,Y+2.5,z,8.5+sin(t*13+x)*2,0xff7426);
    smoke(x+sin(t*2+x)*2,Y+6.5,z,7.5,0x2a2524);
   }
  }

  // Bridges
  for(const sp of bridgeSpans){
   const f=max(0,sp.fall),y=sp.y0-f*f*12;
   box(sp.x,y,sp.z,sp.len,.8,4.2,0x586068,f*.4,-sp.ang,f*.55);
   if(lightMode>=1&&f===0)light(sp.x,y+1.0,sp.z,.32,.32,.32,0xffe4a0);
  }

  // Vehicles
  for(const c of cars){
   box(c.x,c.y,c.z,1.1,.7,2.2,c.col,c.drift*6,-c.ang+PI/2,c.drift*3.5);
   if(lightMode>=1&&!c.stopped)light(c.x,c.y+.2,c.z,.45,.2,.45,0xfff2c2);
  }

  // 32 Dynamic Ships (with capsizing roll/pitch, fire & sinking!)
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

  // Secondary flying flaming ejecta boulders!
  for(const ej of ejecta){
   magma(ej.x,ej.y,ej.z,2.4,2.4,2.4,0xffb442,ej.age*9);
   glow(ej.x,ej.y,ej.z,9.5,0xff7c24);
   smoke(ej.x-ej.vx*.06,ej.y-ej.vy*.06,ej.z-ej.vz*.06,6.5,0x4c403a);
  }

  // Permanent 3D craters
  for(const cr of craters){
   const cool=clamp(1-cr.age/15,0,1),cy=terrainAt(cr.x,cr.z);
   if(cool>.05){
    if(cy<-.2)for(let s=0;s<5;s++)smoke(cr.x+sin(t+s*2)*cr.R*.32,2.2+((t*2.5+s*.8)%4.5),cr.z+cos(t*1.2+s*2)*cr.R*.32,cr.R*.5*cool,0xd9e8ec);
    else glow(cr.x,cy+3.5,cr.z,cr.R*1.65*cool,0xff6820);
   }
   for(let j=0;j<24;j++){
    const ang=j*TAU/24+cr.x,rad=cr.R*(.98+sin(j*7)*.14);
    const rx=cr.x+cos(ang)*rad,rz=cr.z+sin(ang)*rad;
    stone(rx,terrainAt(rx,rz)+.8,rz,3.5+cr.p*1.4,2.0+abs(sin(j))*1.3,3.2+cr.p*1.2,0x3c342e,j,ang);
   }
  }

  for(const p of cracks)if(t>=p.start)box(p.x,terrainAt(p.x,p.z)+.25,p.z,11,.4,2.2,0x221719,0,-p.angle);
  for(let li=0;li<lava.length;li++){
   const p=lava[li],hot=!p.cold&&p.age<6.5,ly=terrainAt(p.x,p.z);
   stone(p.x,ly+.95,p.z,8.8,2.0,8.8,hot?0x9e220c:0x2b262c);
   if(hot){
    magma(p.x,ly+1.75,p.z,6.8,1.05,6.8,sin(t*7+p.x)>.3?0xffd242:0xff5a14);
    if(li%4===0)glow(p.x,ly+3.2,p.z,13,0xff6e20);
   }
  }

  for(const e of events)if(e.k===2&&wi<fronts.length)drawCoastalBore(e,fronts[wi++]);else if(e.k!==2)drawEvent(e);

  for(const p of particles){
   if(p.smoke){smoke(p.x,p.y,p.z,p.size*(1+p.age*.85)*min(1,(p.life-p.age)*1.4)*1.75,p.color)}
   else magma(p.x,p.y,p.z,p.size,p.size,p.size,p.color,p.age*8);
  }

  if(overlay){
   for(const b of buildings){
    const col=b.fall>=0?0xff3b2f:b.fire>0?0xff7a22:b.hp<.999?0xffbe2e:b.wet?0x38baff:0x4ce09a;
    const gy=terrainAt(b.x0,b.z0);
    light(b.x0,b.fall>=0?gy+3.5:gy+b.h*1.35+3,b.z0,4.5,.45,4.5,col);
   }
   for(const cr of craters)putRing(cr.x,max(.8,terrainAt(cr.x,cr.z)+2.4),cr.z,cr.R*1.15,0xff5238,.82);
  }

  for(const b of batches.slice(staticCount))if(b.count){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
  seaMat.uniforms.clock.value=t;floodMat.uniforms.clock.value=t;
  renderer.render(scene,camera);
  observe();
  if(t>=noticeUntil){
   $('output').textContent=destroyed===TOTAL_BLDG?'한반도 초토화 완료 · 복구로 다시 시작하세요':modes[mode][2];
   noticeUntil=Infinity
  }
 }

 // ==========================================================================
 // 14. COUNTRY-TO-STREET ZOOM, FREE GROUND-LOCKED PAN, QUICK JUMPS & CINEMATIC
 // ==========================================================================
 const PAN_LIM=530;
 let panX=24,panZ=42,velPanX=0,velPanZ=0,carry=0;
 const touches=new Map(),keys=new Set();
 const ray=new T.Raycaster(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0);
 const gPt0=new T.Vector3(),gPt1=new T.Vector3();
 let twoState=null,raf=0,last=performance.now(),disposed=false;

 const JUMP_TARGETS={
  all:{panX:26,panZ:34,zoom:.46,yaw:.08,pitch:.95},
  seoul:{panX:0,panZ:0,zoom:2.6,yaw:.51,pitch:.54},
  busan:{panX:142,panZ:228,zoom:2.8,yaw:.48,pitch:.52},
  jeju:{panX:-24,panZ:376,zoom:3.0,yaw:.38,pitch:.56},
  baekdu:{panX:94,panZ:-404,zoom:2.5,yaw:.32,pitch:.55}
 };
 root.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
  endCinematic();velPanX=velPanZ=0;
  camTween={...JUMP_TARGETS[b.dataset.jump]};
  notify(b.textContent+' 지역으로 이동',1.6);
 });

 function pose(dtCam=0){
  const offset=smallMotion?0:shake;
  if(activeCine){
   const e=activeCine.e,a=e.a,entry=e.entryT,mp=meteorPos(e),cutT=entry-.75;
   if(a<cutT){
    const frac=clamp(a/cutT,0,1),camShake=smallMotion?0:pow(frac,2.0)*3.2,sweep=frac*frac*(3-2*frac);
    const sideDist=26+frac*16;
    const cx=mp.x+sideDist*cos(.35+sweep*1.4)+camShake*sin(t*72);
    const cy=mp.y+(-9+sweep*30)+camShake*cos(t*59);
    const cz=mp.z+sideDist*sin(.35+sweep*1.4)+(1-sweep)*14;
    camera.position.set(cx,cy,cz);
    camera.lookAt(mp.x+meteorDir.x*(2+sweep*28),mp.y+(3-sweep*22),mp.z+meteorDir.z*(2+sweep*28));
    camera.fov=50-frac*5;camera.updateProjectionMatrix();
    const spaceMix=clamp((mp.y-180)/240,0,1);
    skyMat.uniforms.space.value=spaceMix;
    scene.fog.near=480+spaceMix*1200;scene.fog.far=1900+spaceMix*1800;
    const altKm=max(1,round(mp.y*.26));
    cineHudSpan.textContent=`ALT ${altKm} km · VEL 20.0 km/s · ${altKm>65?'지구 저궤도 접근':altKm>28?'대기권 상층 진입':'초고온 플라즈마 돌파'}`;
   }else{
    const u=clamp((a-cutT)/.6,0,1),sU=u*u*(3-2*u),gy=max(0,terrainAt(e.x,e.z));
    const gx=e.x+240*sin(yaw),gyCam=gy+135,gz=e.z+240*cos(yaw);
    camera.position.set(gx+offset*2.2*sin(t*74),gyCam+offset*2.2*cos(t*51),gz);
    camera.lookAt(e.x,a<entry?mp.y*(1-sU)+(gy+18)*sU:(gy+24),e.z);
    camera.fov=38;camera.updateProjectionMatrix();
    skyMat.uniforms.space.value=0;scene.fog.near=580;scene.fog.far=2300;
    cineHudSpan.textContent=a<entry?'충돌 임박 · IMPACT IMMINENT':`대충돌 확인 · ${setting(0,e.p)} · 다중링 크레이터 형성`;
   }
   camera.updateMatrixWorld();return;
  }

  // Smooth camera tween when jumping between Seoul / Busan / Jeju / Baekdu / Korea overview
  if(camTween&&dtCam>0){
   velPanX=velPanZ=0;
   const k=min(1,dtCam*6);
   panX+=(camTween.panX-panX)*k;panZ+=(camTween.panZ-panZ)*k;
   zoom+=(camTween.zoom-zoom)*k;yaw+=(camTween.yaw-yaw)*k;pitch+=(camTween.pitch-pitch)*k;
   if(abs(camTween.panX-panX)<.5&&abs(camTween.panZ-panZ)<.5&&abs(camTween.zoom-zoom)<.03)camTween=null;
  }
  // Keyboard WASD / Arrow free map panning + Q/E smooth rotation
  if(keys.size&&dtCam>0){
   camTween=null;velPanX=velPanZ=0;
   const spd=(440/zoom)*dtCam;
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
  // Smooth inertial glide after releasing a free map pan flick
  if(!touches.size&&!camTween&&dtCam>0&&(abs(velPanX)>.4||abs(velPanZ)>.4)){
   panX=clamp(panX+velPanX*dtCam,-PAN_LIM,PAN_LIM);
   panZ=clamp(panZ+velPanZ*dtCam,-PAN_LIM,PAN_LIM);
   const damp=exp(-7.5*dtCam);
   velPanX*=damp;velPanZ*=damp;
   if(abs(velPanX)<=.4)velPanX=0;
   if(abs(velPanZ)<=.4)velPanZ=0;
  }

  skyMat.uniforms.space.value=0;
  // zoom=0.42 shows entire Korean Peninsula (~1550u); zoom=1.0 default regional (~650u); zoom=9.0 street close-up (~72u)!
  const distance=650/min(1,camera.aspect*1.26)/zoom;
  scene.fog.near=distance+180;scene.fog.far=distance+1750;
  camera.position.set(
   panX+distance*cos(pitch)*sin(yaw)+offset*2.2*sin(t*74),
   distance*sin(pitch)+offset*2.2*cos(t*51),
   panZ+distance*cos(pitch)*cos(yaw)
  );
  camera.lookAt(panX,4,panZ);camera.updateMatrixWorld()
 }

 function resize(){
  const w=max(1,canvas.clientWidth),h=max(1,canvas.clientHeight);
  touches.clear();twoState=null;velPanX=velPanZ=0;camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setPixelRatio(min(window.hanpanDpr(2,devicePixelRatio),sqrt(2050000/(w*h))));
  renderer.setSize(w,h,false);pose();if(paused)drawWorld()
 }

 // Exact ground-plane raycast projection so grabbed map points stay locked 1:1 under finger/cursor
 function screenToGround(clientX,clientY,out){
  const b=canvas.getBoundingClientRect();
  if(!b.width||!b.height)return null;
  ray.setFromCamera({x:2*(clientX-b.left)/b.width-1,y:1-2*(clientY-b.top)/b.height},camera);
  if(ray.ray.direction.y>=-.05)return null;
  const hit=ray.ray.intersectPlane(plane,out);
  if(!hit||hit.distanceTo(camera.position)>3800)return null;
  return hit;
 }
 function panScreen(x0,y0,x1,y1,dtMove=0){
  let dpx=0,dpz=0;
  const h0=screenToGround(x0,y0,gPt0),h1=screenToGround(x1,y1,gPt1);
  if(h0&&h1&&hypot(h0.x-h1.x,h0.z-h1.z)<220){
   dpx=h0.x-h1.x;dpz=h0.z-h1.z;
  }else{
   const dx=x1-x0,dy=y1-y0,scale=560/(max(1,min(canvas.clientWidth,canvas.clientHeight))*zoom);
   dpx=-scale*(dx*cos(yaw)+dy*sin(yaw));
   dpz=-scale*(dy*cos(yaw)-dx*sin(yaw));
  }
  panX=clamp(panX+dpx,-PAN_LIM,PAN_LIM);
  panZ=clamp(panZ+dpz,-PAN_LIM,PAN_LIM);
  if(!smallMotion&&dtMove>.004&&dtMove<.09){
   velPanX=velPanX*.45+clamp(dpx/dtMove,-680,680)*.55;
   velPanZ=velPanZ*.45+clamp(dpz/dtMove,-680,680)*.55;
  }
  pose();
 }
 // Zoom directly toward the cursor or 2-finger midpoint instead of a fixed center!
 function zoomAt(clientX,clientY,factor){
  const hasBefore=!!screenToGround(clientX,clientY,gPt0);
  const bx=gPt0.x,bz=gPt0.z;
  const nextZoom=clamp(zoom*factor,.42,9.0);
  if(nextZoom===zoom)return;
  zoom=nextZoom;pose();
  if(hasBefore&&screenToGround(clientX,clientY,gPt1)){
   panX=clamp(panX+clamp(bx-gPt1.x,-360,360),-PAN_LIM,PAN_LIM);
   panZ=clamp(panZ+clamp(bz-gPt1.z,-360,360),-PAN_LIM,PAN_LIM);
   pose();
  }
 }
 // Rotate around the 2-finger midpoint so map rotation feels completely free, never fixed to one pivot
 function rotateAround(clientX,clientY,dYaw,dPitch){
  const hasBefore=!!screenToGround(clientX,clientY,gPt0);
  const bx=gPt0.x,bz=gPt0.z;
  yaw+=dYaw;pitch=clamp(pitch+dPitch,.16,1.48);pose();
  if(hasBefore&&screenToGround(clientX,clientY,gPt1)){
   panX=clamp(panX+clamp(bx-gPt1.x,-260,260),-PAN_LIM,PAN_LIM);
   panZ=clamp(panZ+clamp(bz-gPt1.z,-260,260),-PAN_LIM,PAN_LIM);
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
    if(twoState.twist)rotateAround(cur.midX,cur.midY,-da,0);
    twoState.midX=cur.midX;twoState.midY=cur.midY;twoState.dist=cur.dist;twoState.angle=cur.angle;
   }else twoState=cur;
  }else if(p.drag||hypot(p.x-p.sx,p.y-p.sy)>7){
   if(activeCine)endCinematic();camTween=null;p.drag=true;
   // Default 1-finger/left drag = ground-locked free map pan!
   // Right/middle drag, Shift+drag, or 3D 회전 toggle = smooth camera orbit & tilt around current view!
   const orbit=!panMode||p.btn===2||p.btn===1||e.shiftKey;
   if(orbit){
    velPanX=velPanZ=0;
    yaw-=dx*.008;pitch=clamp(pitch+dy*.0055,.16,1.48);pose();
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
  // 2. Real 3D Peninsula Terrain (mountains, Baekdu, Jeju, rural regions!)
  const tHits=ray.intersectObject(terrain,false);
  if(tHits.length&&max(abs(tHits[0].point.x),abs(tHits[0].point.z))<520){
   trigger(clamp(tHits[0].point.x,-495,495),clamp(tHits[0].point.z,-495,495),true);return
  }
  // 3. Open East/West/South Seas
  if(ray.ray.intersectPlane(plane,point)&&max(abs(point.x),abs(point.z))<520){
   trigger(clamp(point.x,-495,495),clamp(point.z,-495,495),true);return
  }
  notify('한반도 육지나 인근 바다를 탭하세요')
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
 button('camera').onclick=()=>{endCinematic();camTween=null;velPanX=velPanZ=0;yaw=.51;pitch=.62;zoom=1;panX=24;panZ=42};
 button('slow').onclick=()=>{slow=!slow;button('slow').setAttribute('aria-pressed',String(slow));notify(slow?'슬로모션 · 0.3배':'기본 속도')};

 function resume(){if(disposed||document.hidden)return;dialog.close();paused=false;last=performance.now();if(!muted)audio?.resume().catch(()=>{})}
 function panel(type){
  touches.clear();twoState=null;velPanX=velPanZ=0;keys.clear();paused=true;audio?.suspend().catch(()=>{});
  const pause=type==='pause',restore=type==='reset';
  $('dialog h2').textContent=pause?'일시정지':restore?'한반도를 복구할까요?':'목록으로 돌아갈까요?';
  $('dialog p').innerHTML=pause
   ?'도전 기록 · 기기에 저장<br>'+badges.map((s,i)=>(medals&(1<<i)?'★ ':'☆ ')+s).join('<br>')
    +'<br><br>한 손 드래그·WASD로 한반도 전역 자유 이동<br>두 손가락 핀치·비틀기(또는 휠·우클릭·3D 회전)로 가리킨 위치 기준 확대·회전'
   :'현재 지형 변형(크레이터·단층·화산)과 건물·선박 피해가 초기화됩니다.<br>달성한 도전 기록은 유지됩니다.';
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
 button('exit').onclick=()=>destroyed||events.length?panel('exit'):exit();
 button('reset').onclick=()=>panel('reset');
 function background(e){if(!paused&&(e.type==='hanpanPause'||document.hidden))panel('pause')}

 function frame(now){
  if(disposed)return;
  raf=requestAnimationFrame(frame);
  if(paused||document.hidden||!window.hanpanFrame(frame,now))return;
  if(!touches.size&&!keys.size&&!camTween&&!activeCine&&abs(velPanX)<=.4&&abs(velPanZ)<=.4&&!events.length&&!ejecta.length&&!particles.length&&!buildings.some(b=>b.fall>=0&&b.fall<1)&&now-last<32)return;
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
 document.addEventListener('visibilitychange',background);
 select(0);reset();resize();raf=requestAnimationFrame(frame);
 return dispose
}
