// Caldera – Coastal Megacity Natural Disaster Simulator (640x640 deformable world, ocean-wide tsunami & space-to-impact meteor cinematic).
function startCaldera(view,exit){
 const T=window.THREE,{sin,cos,PI,hypot,abs,min,max,sqrt,exp,floor,round,atan2,pow}=Math,TAU=2*PI;
 const clamp=(x,a,b)=>min(b,max(a,x));
 // Deterministic simulation PRNG for physics repeatability; separate visual PRNG for effects.
 let simSeed=98161,fxSeed=44117;
 const simRnd=()=>((simSeed=Math.imul(simSeed,1664525)+1013904223>>>0)/4294967296);
 const rnd=(n=1)=>((fxSeed=Math.imul(fxSeed,1664525)+1013904223>>>0)/4294967296)*n;

 const modes=[
  ['운석','#ff9b4a','도시·외곽 산맥·먼 바다 어디든 탭하세요 · 우주 궤도부터 충돌까지 추적','M3 20 10 5l1 6L24 1l-6 12 6-2L15 23A8 8 0 0 1 3 20M7 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  ['지진','#ffdc7a','진앙을 탭해 광역 단층 파열과 P·S파를 발생시키세요','M1 12h6l3-9 4 20 4-15 2 4h5M4 18h4m9 0h5'],
  ['쓰나미','#5ce6ff','먼 수평선에서 초대형 대양 해일이 해안 전체로 밀려옵니다','M2 21Q6 20 8 11C12-2 25 4 24 12Q17 6 16 14Q16 20 24 21ZM1 24h23'],
  ['화산','#ff6b57','도시나 배후 산맥을 탭해 칼데라 융기·화쇄류·용암류를 생성하세요','M2 22 10 10h6l8 12ZM13 7V1M8 8 4 4m14 4 4-4M8 15l4-2 2 4 3-4']
 ];

 view.innerHTML=`<div id="caldera"><canvas aria-label="광역 해안 대도시 자연재해 시뮬레이터"></canvas>
 <div class="cineBar top"></div><div class="cineBar bot"></div>
 <div class="cineHud"><b>ORBITAL ENTRY TRACKING</b><span></span><em>화면을 탭하면 시네마틱을 건너뜁니다</em></div>
 <header><button data-a="exit">‹ 목록</button><b>해안 재난 시뮬레이터</b><button data-a="pause">일시정지</button></header>
 <div class="readout">
  <em class="phase">대기</em><em class="timer">T + 00.0 s</em>
  <strong>0동 붕괴 · 0동 손상</strong>
  <i></i>
  <span class="sub">구조 손실 0%　침수 0동</span>
  <span class="phys">에너지 대기 · 크레이터 0.0m</span>
  <svg class="seismo" viewBox="0 0 144 24" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="12" x2="144" y2="12" stroke="rgba(157,228,216,.22)" stroke-width="1"/><polyline fill="none" stroke="#7ee6d5" stroke-width="1.35" points="0,12 144,12"/></svg>
 </div>
 <aside><button data-a="report">피해 분석</button><button data-a="overlay" aria-pressed="false">피해 지도</button><button data-a="cine" aria-pressed="true">우주 시점</button></aside>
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
  root.innerHTML='<div style="text-align:center;padding:24vh 20px">3D 도시를 열 수 없어요. WebGL을 지원하는 환경에서 다시 시도해 주세요.<br><br><button>목록으로</button></div>';
  $('button').onclick=exit;return ()=>{}
 }
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.1;
 renderer.shadowMap.enabled=window.hanpanQuality!==0;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;

 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.6,2400);
 const hemi=new T.HemisphereLight(0xdcebff,0x52606b,1.28);
 const sun=new T.DirectionalLight(0xfff4df,3.0);
 const fill=new T.DirectionalLight(0x88b3d8,.55);
 fill.position.set(140,85,160);
 sun.castShadow=true;
 sun.shadow.mapSize.setScalar(window.hanpanQuality===2?2048:1024);
 Object.assign(sun.shadow.camera,{left:-185,right:185,top:185,bottom:-185,near:10,far:580});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00032;sun.shadow.normalBias=.12;
 sun.position.set(-160,210,-110);
 scene.add(hemi,sun,fill);

 // Procedural sky IBL applied selectively to glass skyscrapers & metallic structures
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

 const flare=new T.PointLight(0xff8c38,0,260,1.35);
 const boltLight=new T.PointLight(0xb2d8ff,0,200,1.45);
 scene.add(flare,boltLight);
 function radiate(x,y,z,power,color=0xff8c38){
  if(flare.intensity<power){flare.position.set(x,y,z);flare.color.setHex(color);flare.intensity=power}
 }

 const resources=new Set(),keep=o=>(resources.add(o),o);

 // Multiscale deterministic value noise field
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

 // Sky dome with smooth transition from daytime sky to black orbital space + blue Earth limb!
 const skyMat=keep(new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{
   zenith:{value:new T.Color(0x2864ab)},
   horizon:{value:new T.Color(0xc2ddf0)},
   groundCol:{value:new T.Color(0x4b5f6f)},
   sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},
   sunCol:{value:new T.Color(0xfff2d2)},
   ash:{value:0},flash:{value:0},night:{value:0},space:{value:0}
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
    // High cirrus clouds
    if(d.y>.03&&space<.85){
     vec2 uv=d.xz/(d.y+.18)*.85;
     float c=sin(uv.x*3.1+sin(uv.y*2.4))*cos(uv.y*2.7+sin(uv.x*1.8));
     sky=mix(sky,mix(horizon*1.12,sunCol,.25),smoothstep(.35,.92,c)*.22*(1.-night*.65)*(1.-space)*smoothstep(.03,.28,d.y));
    }
    // Deep orbital space transition + luminous blue Earth atmospheric limb
    if(space>.01){
     vec3 orb=vec3(.008,.012,.025);
     // Glowing curved Earth atmospheric horizon band around d.y ~ -0.18..0.06
     float limb=exp(-pow((d.y+.06)/.13,2.));
     float earthBelow=smoothstep(.02,-.28,d.y);
     orb+=vec3(.18,.52,.95)*limb*1.15 + vec3(.04,.14,.32)*earthBelow;
     sky=mix(sky,orb,clamp(space,0.,1.));
    }
    // Crisp pinpoint stars visible at night or in orbital space
    float starVis=max(night,space);
    if(starVis>.15&&d.y>-.05){
     vec2 sp=d.xz/(abs(d.y)+.25)*145.;
     vec2 cell=floor(sp),f=fract(sp)-.5;
     float st=step(.984,hash(cell))*smoothstep(.26,.04,length(f));
     float tw=.65+.35*hash(cell+17.3);
     sky+=vec3(.86,.92,1.)*st*tw*starVis*smoothstep(-.05,.25,d.y)*1.25;
    }
    // Ash haze from volcanic eruption / meteor blast
    vec3 ashSky=mix(vec3(.24,.18,.15),vec3(.09,.08,.09),pow(h,.65));
    sky=mix(sky,ashSky,clamp(ash*(1.-space*.8),0.,.82));
    sky+=vec3(1.,.91,.74)*flash*1.45;
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 }));
 const skyDome=new T.Mesh(keep(new T.SphereGeometry(1250,36,24)),skyMat);
 scene.add(skyDome);

 // Shared tiled detail noise texture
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
 // 1. MASSIVE 640x640 DEFORMABLE COASTAL TERRAIN (224x224 = 50,625 VERTICES)
 // ==========================================================================
 const WORLD=640,HALF=WORLD/2,SEG=224,STRIDE=SEG+1,STEP=WORLD/SEG;
 const terrainGeo=keep(new T.PlaneGeometry(WORLD,WORLD,SEG,SEG));
 terrainGeo.rotateX(-PI/2);
 const tPos=terrainGeo.attributes.position;
 const VCOUNT=tPos.count;
 const baseY=new Float32Array(VCOUNT),curY=new Float32Array(VCOUNT);

 // Natural sweeping coastal bay, SW port peninsula, grand eastern strait & offshore peninsula, wide NW mountain range
 function coastEdgeZ(x){
  return 44 + 13*sin(x*.024 + .3) - 18*exp(-pow((x-34)/44,2)) + 15*exp(-pow((x+88)/38,2))
 }
 function coastEdgeX(z){
  return 98 + 10*sin(z*.032 - .35) - 14*exp(-pow((z-14)/34,2))
 }
 function computeBaseHeight(x,z){
  const f1=fbm(x*.011+11,z*.011+23,5);
  const f2=fbm(x*.036+41,z*.036+7,3);
  const cz=coastEdgeZ(x),cx=coastEdgeX(z);
  const dz=cz-z,dx=cx-x;
  const smoothMin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)};
  const landDist=smoothMin(dz,dx,28);

  // Smooth world-edge island taper so orbital space shots see a natural landmass surrounded by ocean
  const edgeFade=clamp(1-pow(max(abs(x)/295,abs(z+20)/275),4.5),0,1);

  // Eastern peninsula / island across the grand strait (x = 158..270)
  const islDist=68 - hypot((x-206)*.82, (z+10)*.78) + (f1-.48)*28;

  // Deep continental shelf sloping into open southern ocean
  const deepDrop=clamp((z-60)/180,0,1)*12;
  let y=-5.5 - deepDrop + (f1-.45)*2.0;

  if(landDist>-18){
   const tCoast=clamp((landDist+14)/22,0,1);
   const shore=tCoast*tCoast*(3-2*tCoast)*edgeFade;
   const urbanY=1.25 + clamp((42-z)*.014,0,2.1) + clamp((-x+20)*.005,0,.85) + (f2-.5)*.28;
   y=y*(1-shore)+urbanY*shore;
  }
  // Rolling layered coastal mountain ridges (gentle natural slope into east bay, no vertical cliff!)
  const mtnNorth=clamp((-z-105)/95,0,1.6);
  const mtnWest=clamp((-x-140)/95,0,1.6);
  const mtnBack=hypot(mtnNorth,mtnWest);
  if(mtnBack>0){
   const coastBlend=clamp((landDist-4)/68,0,1);
   const smoothCoast=coastBlend*coastBlend*(3-2*coastBlend);
   const ridge=pow(mtnBack,1.35)*(15 + f1*32 + (f2-.4)*7);
   y+=ridge*smoothCoast*edgeFade;
  }
  // Far western coastal cape
  if(x<-135&&z>18&&z<88){
   const cape=exp(-pow((x+175)/48,2)-pow((z-48)/26,2))*edgeFade;
   if(cape>.15)y=max(y,-2+cape*(15+f1*13));
  }
  // SW container port reclamation jetty
  const jetty=exp(-pow((x+98)/34,2)-pow((z-52)/14,2));
  if(jetty>.25)y=max(y,1.3);

  // Eastern peninsula across the bay bridge
  if(islDist>-12){
   const tI=clamp((islDist+12)/20,0,1),sI=tI*tI*(3-2*tI)*edgeFade;
   const hill=pow(clamp((islDist-18)/46,0,1.4),1.3)*(11+f1*22);
   const iy=1.35 + hill;
   y=max(y, -5*(1-sI)+iy*sI);
  }
  return y
 }

 for(let iz=0;iz<=SEG;iz++)for(let ix=0;ix<=SEG;ix++){
  const idx=iz*STRIDE+ix;
  const x=-HALF+ix*STEP,z=-HALF+iz*STEP;
  const y=computeBaseHeight(x,z);
  baseY[idx]=curY[idx]=y;
  tPos.setY(idx,y);
 }
 terrainGeo.computeVertexNormals();

 function terrainAt(x,z){
  const gx=clamp((x+HALF)/STEP,0,SEG-.001);
  const gz=clamp((z+HALF)/STEP,0,SEG-.001);
  const ix=floor(gx),iz=floor(gz),fx=gx-ix,fz=gz-iz;
  const i00=iz*STRIDE+ix;
  const a=curY[i00]*(1-fx)+curY[i00+1]*fx;
  const b=curY[i00+STRIDE]*(1-fx)+curY[i00+STRIDE+1]*fx;
  return a*(1-fz)+b*fz
 }
 function terrainGrad(x,z){
  const e=2.2;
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

 // Dynamic global ground albedo (1024x1024) + molten emissive (512x512) maps covering all 640x640!
 const GSIZE=1024,ESIZE=512;
 const baseGroundCv=document.createElement('canvas');baseGroundCv.width=baseGroundCv.height=GSIZE;
 const liveGroundCv=document.createElement('canvas');liveGroundCv.width=liveGroundCv.height=GSIZE;
 const liveCtx=liveGroundCv.getContext('2d');
 const emCv=document.createElement('canvas');emCv.width=emCv.height=ESIZE;
 const emCtx=emCv.getContext('2d');

 const wxToG=x=>(x+HALF)/WORLD*GSIZE,wzToG=z=>(z+HALF)/WORLD*GSIZE;
 const wxToE=x=>(x+HALF)/WORLD*ESIZE,wzToE=z=>(z+HALF)/WORLD*ESIZE;

 // Wide arterial boulevard grid spanning 240x160 metropolitan area
 const roadXs=[];for(let x=-128;x<=96;x+=16)roadXs.push(x);
 const roadZs=[];for(let z=-96;z<=32;z+=16)roadZs.push(z);

 const isPark=(x,z)=>(x>-48&&x<-16&&z>-32&&z<-16) || (x>32&&x<48&&z>-64&&z<-48);
 const isHarbour=(x,z)=>(z>24&&x<-44) || (x>68&&z>18);
 const isUrban=(x,z)=>{
  const h=computeBaseHeight(x,z);
  return h>.95&&h<5.2&&x>-138&&x<102&&z>-108&&z<54
 };

 (function buildBaseGround(){
  const g=baseGroundCv.getContext('2d');
  const im=g.createImageData(GSIZE,GSIZE),d=im.data;
  for(let py=0;py<GSIZE;py++){
   const z=-HALF+(py+.5)/GSIZE*WORLD;
   for(let px=0;px<GSIZE;px++){
    const x=-HALF+(px+.5)/GSIZE*WORLD;
    const h=terrainAt(x,z);
    const n=noise2(x*.18+5,z*.18+9),n2=noise2(x*.7,z*.7);
    let r,gr,b;
    if(h<-.5){
     r=36+n*20;gr=58+n*22;b=66+n*20;
    }else if(h<.92){
     const tt=clamp((h+.5)/1.42,0,1);
     r=148+tt*44+(n-.5)*22;gr=138+tt*36+(n-.5)*20;b=112+tt*24+(n-.5)*16;
    }else if((h<5.1&&x>-140&&x<104&&z>-110&&z<56)||(x>158&&x<230&&z>-24&&z<42&&h<7.5)){
     r=94+(n-.5)*14+(n2-.5)*9;gr=98+(n-.5)*14+(n2-.5)*9;b=100+(n-.5)*14+(n2-.5)*9;
     if(isHarbour(x,z)){r=108+(n-.5)*16;gr=106+(n-.5)*14;b=102+(n-.5)*14}
    }else{
     const grd=terrainGrad(x,z),slope=hypot(grd.gx,grd.gz);
     const rockMix=clamp((slope-.38)*1.9+(h-26)*.03,0,1);
     const fr=44+n*24+(n2-.5)*11,fg=76+n*32+(n2-.5)*13,fb=42+n*17+(n2-.5)*9;
     const rr=98+n*26,rg=96+n*24,rb=94+n*20;
     r=fr*(1-rockMix)+rr*rockMix;gr=fg*(1-rockMix)+rg*rockMix;b=fb*(1-rockMix)+rb*rockMix;
    }
    const k=(py*GSIZE+px)*4;
    d[k]=clamp(r,0,255);d[k+1]=clamp(gr,0,255);d[k+2]=clamp(b,0,255);d[k+3]=255;
   }
  }
  g.putImageData(im,0,0);

  // Two large urban parks with walking trails and lakes
  for(const [x0,z0,w,h] of [[-46.5,-30.5,29,13],[33.5,-62.5,13,13]]){
   const px0=wxToG(x0),pz0=wzToG(z0),pw=w/WORLD*GSIZE,ph=h/WORLD*GSIZE;
   g.fillStyle='#436c39';g.fillRect(px0,pz0,pw,ph);
   g.strokeStyle='#bab4a2';g.lineWidth=1.5;
   g.beginPath();g.moveTo(px0,pz0);g.lineTo(px0+pw,pz0+ph);g.moveTo(px0+pw,pz0);g.lineTo(px0,pz0+ph);g.stroke();
   g.fillStyle='#2a667a';g.beginPath();g.ellipse(px0+pw*.5,pz0+ph*.5,pw*.22,ph*.22,0,0,TAU);g.fill();
  }

  // Coastal waterfront seawall promenade
  g.strokeStyle='#b8b6ac';g.lineWidth=3;
  g.beginPath();
  for(let x=-134;x<=96;x+=4){
   const z=coastEdgeZ(x)-1.2;
   if(x===-134)g.moveTo(wxToG(x),wzToG(z));else g.lineTo(wxToG(x),wzToG(z));
  }
  g.stroke();

  // Wide metropolitan road network (asphalt + yellow center lines + crosswalks)
  const roadW=3.6/WORLD*GSIZE;
  g.strokeStyle='#2c3238';g.lineWidth=roadW;
  for(const rx of roadXs){
   const zMax=min(48,coastEdgeZ(rx)-2.8);
   if(zMax<-94)continue;
   g.beginPath();g.moveTo(wxToG(rx),wzToG(-104));g.lineTo(wxToG(rx),wzToG(zMax));g.stroke();
  }
  for(const rz of roadZs){
   const xMax=min(98,coastEdgeX(rz)-2.8);
   if(xMax<-126)continue;
   g.beginPath();g.moveTo(wxToG(-134),wzToG(rz));g.lineTo(wxToG(xMax),wzToG(rz));g.stroke();
  }
  // Eastern bridge highway approach + island avenue
  g.beginPath();g.moveTo(wxToG(94),wzToG(16));g.lineTo(wxToG(106),wzToG(16));
  g.moveTo(wxToG(162),wzToG(16));g.lineTo(wxToG(226),wzToG(16));
  g.moveTo(wxToG(188),wzToG(-18));g.lineTo(wxToG(188),wzToG(38));g.stroke();

  // Yellow center stripes
  g.strokeStyle='#d4b35a';g.lineWidth=.85;g.setLineDash([3,3]);
  for(const rx of roadXs){
   const zMax=min(48,coastEdgeZ(rx)-3);
   if(zMax<-94)continue;
   g.beginPath();g.moveTo(wxToG(rx),wzToG(-104));g.lineTo(wxToG(rx),wzToG(zMax));g.stroke();
  }
  for(const rz of roadZs){
   const xMax=min(98,coastEdgeX(rz)-3);
   if(xMax<-126)continue;
   g.beginPath();g.moveTo(wxToG(-134),wzToG(rz));g.lineTo(wxToG(xMax),wzToG(rz));g.stroke();
  }
  g.setLineDash([]);
 })();

 const groundTex=keep(new T.CanvasTexture(liveGroundCv));
 groundTex.colorSpace=T.SRGBColorSpace;
 groundTex.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());
 const emissiveTex=keep(new T.CanvasTexture(emCv));
 emissiveTex.colorSpace=T.SRGBColorSpace;

 const terrainMat=keep(new T.MeshStandardMaterial({
  map:groundTex,roughness:.92,metalness:.03,
  emissive:0xffffff,emissiveMap:emissiveTex,emissiveIntensity:1.7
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
  const halo=liveCtx.createRadialGradient(gx,gz,gr*.28,gx,gz,gr*2.6);
  halo.addColorStop(0,'rgba(14,11,10,.96)');
  halo.addColorStop(.38,'rgba(30,24,20,.92)');
  halo.addColorStop(.68,'rgba(52,44,36,.58)');
  halo.addColorStop(1,'rgba(52,44,36,0)');
  liveCtx.fillStyle=halo;liveCtx.beginPath();liveCtx.arc(gx,gz,gr*2.6,0,TAU);liveCtx.fill();
  for(let i=0;i<24;i++){
   const ang=i*TAU/24+noise2(cx+i,cz-i)*.28;
   const len=gr*(1.5+noise2(i*3.1,cx)*1.05);
   const g2=liveCtx.createLinearGradient(gx+cos(ang)*gr*.55,gz+sin(ang)*gr*.55,gx+cos(ang)*len,gz+sin(ang)*len);
   g2.addColorStop(0,'rgba(78,66,54,.78)');g2.addColorStop(1,'rgba(78,66,54,0)');
   liveCtx.strokeStyle=g2;liveCtx.lineWidth=max(1.5,gr*.16);
   liveCtx.beginPath();liveCtx.moveTo(gx+cos(ang)*gr*.55,gz+sin(ang)*gr*.55);
   liveCtx.lineTo(gx+cos(ang)*len,gz+sin(ang)*len);liveCtx.stroke();
  }
  liveCtx.strokeStyle='rgba(92,82,70,.68)';liveCtx.lineWidth=max(2,gr*.2);
  liveCtx.beginPath();liveCtx.arc(gx,gz,gr*1.04,0,TAU);liveCtx.stroke();
  liveCtx.restore();
  groundTex.needsUpdate=true;

  const ex=wxToE(cx),ez=wzToE(cz),er=R/WORLD*ESIZE;
  emCtx.save();
  const eg=emCtx.createRadialGradient(ex,ez,0,ex,ez,er*1.05);
  eg.addColorStop(0,'rgba(255,224,130,1)');
  eg.addColorStop(.36,'rgba(255,96,24,.9)');
  eg.addColorStop(.72,'rgba(145,28,8,.5)');
  eg.addColorStop(1,'rgba(0,0,0,0)');
  emCtx.fillStyle=eg;emCtx.beginPath();emCtx.arc(ex,ez,er*1.05,0,TAU);emCtx.fill();
  emCtx.restore();
  emissiveTex.needsUpdate=true;
 }

 function paintFaultSegment(x0,z0,x1,z1,width){
  liveCtx.save();
  liveCtx.strokeStyle='rgba(24,18,14,.92)';liveCtx.lineWidth=max(2,width/WORLD*GSIZE);
  liveCtx.beginPath();liveCtx.moveTo(wxToG(x0),wzToG(z0));liveCtx.lineTo(wxToG(x1),wzToG(z1));liveCtx.stroke();
  liveCtx.strokeStyle='rgba(116,102,86,.45)';liveCtx.lineWidth=max(4,width*2.3/WORLD*GSIZE);
  liveCtx.beginPath();liveCtx.moveTo(wxToG(x0),wzToG(z0));liveCtx.lineTo(wxToG(x1),wzToG(z1));liveCtx.stroke();
  liveCtx.restore();
  groundTex.needsUpdate=true;
 }

 function paintVolcanoGround(cx,cz,R){
  const gx=wxToG(cx),gz=wzToG(cz),gr=R/WORLD*GSIZE;
  liveCtx.save();
  const vg=liveCtx.createRadialGradient(gx,gz,gr*.15,gx,gz,gr*1.85);
  vg.addColorStop(0,'rgba(36,24,22,.96)');
  vg.addColorStop(.5,'rgba(44,38,36,.88)');
  vg.addColorStop(.82,'rgba(64,58,54,.48)');
  vg.addColorStop(1,'rgba(64,58,54,0)');
  liveCtx.fillStyle=vg;liveCtx.beginPath();liveCtx.arc(gx,gz,gr*1.85,0,TAU);liveCtx.fill();
  liveCtx.restore();
  groundTex.needsUpdate=true;

  const ex=wxToE(cx),ez=wzToE(cz),er=R/WORLD*ESIZE;
  emCtx.save();
  const eg=emCtx.createRadialGradient(ex,ez,0,ex,ez,er*.58);
  eg.addColorStop(0,'rgba(255,204,88,1)');
  eg.addColorStop(.5,'rgba(255,72,18,.88)');
  eg.addColorStop(1,'rgba(0,0,0,0)');
  emCtx.fillStyle=eg;emCtx.beginPath();emCtx.arc(ex,ez,er*.58,0,TAU);emCtx.fill();
  emCtx.restore();
  emissiveTex.needsUpdate=true;
 }

 let coolAcc=0;
 function coolGroundEmissive(dt){
  coolAcc+=dt;
  if(coolAcc<.35)return;
  coolAcc=0;
  emCtx.fillStyle='rgba(0,0,0,.045)';
  emCtx.fillRect(0,0,ESIZE,ESIZE);
  emissiveTex.needsUpdate=true;
 }

 // ==========================================================================
 // 2. OCEAN-WIDE REALISTIC TSUNAMI SHADER + CONTINUOUS 3D FLOOD MESH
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
    // R encodes terrain height [-18..10] -> [0..255]
    const k=(j*DEPTH_N+i)*4;
    depthData[k]=clamp(round((h+18)/28*255),0,255);
    depthData[k+1]=depthData[k+2]=0;depthData[k+3]=255;
   }
  }
  depthTex.needsUpdate=true;
 }
 refreshOceanDepthMap();

 // Up to 4 simultaneous ocean-wide tsunami / radial impact tsunami waves rendered directly into the 1300x1300 sea mesh!
 const uWaveA=[new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4()]; // (frontPos or rad, amp, dirX, dirZ)
 const uWaveB=[new T.Vector4(),new T.Vector4(),new T.Vector4(),new T.Vector4()]; // (cx, cz, radialFlag, age)

 const seaMat=keep(new T.ShaderMaterial({
  uniforms:{
   clock:{value:0},
   deep:{value:new T.Color(0x092740)},
   shore:{value:new T.Color(0x226d7c)},
   skyCol:{value:new T.Color(0xbcd8ec)},
   sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},
   sunCol:{value:new T.Color(0xfff0cc)},
   waves:{value:detail},
   depthMap:{value:depthTex},
   ash:{value:0},
   uWaveA:{value:uWaveA},
   uWaveB:{value:uWaveB}
  },
  vertexShader:`varying vec3 vWorld;varying float vCrest;varying float vSlope;
   uniform float clock;
   uniform sampler2D depthMap;
   uniform vec4 uWaveA[4],uWaveB[4];
   void main(){
    vec4 wp=modelMatrix*vec4(position,1.);
    vec2 q=wp.xz;
    vec2 duv=clamp((q+320.)/640.,0.,1.);
    float bedH=texture2D(depthMap,duv).r*28.-18.;
    float waterD=max(.2,-bedH);
    // Shoaling amplification: low wide swell in deep ocean rises dramatically in shallow coastal waters!
    float shoal=mix(2.35, .62, smoothstep(1.5, 14., waterD));
    float swell=sin(q.x*.032+clock*1.05)*.14+cos(q.y*.041-clock*.88)*.12;
    float wY=swell,crest=0.,slp=0.;
    for(int i=0;i<4;i++){
     float amp=uWaveA[i].y;
     if(amp<.01)continue;
     float radMode=uWaveB[i].z;
     if(radMode>.5){
      // Radial ocean-impact tsunami propagating outward from meteor splashdown!
      float dist=length(q-uWaveB[i].xy);
      float front=uWaveA[i].x;
      float d=dist-front;
      float ring=exp(-pow(d/15.,2.))*amp*shoal*clamp(1.-front/420.,0.,1.);
      float trough=-.4*exp(-pow((d-24.)/18.,2.))*amp;
      wY+=ring+trough;
      crest=max(crest,clamp(ring*.22,0.,1.));
     }else{
      // Ocean-wide planar/gently curved tsunami front sweeping from distant horizon across entire coastline!
      vec2 dir=uWaveA[i].zw;
      float proj=dot(q,dir);
      float perp=dot(q-uWaveB[i].xy,vec2(dir.y,-dir.x));
      float front=uWaveA[i].x - .00045*perp*perp;
      float d=proj-front; // positive = ahead of wave, negative = behind crest
      // Wide ocean drawback ahead of the arriving wall
      float drawback=-1.85*amp*exp(-pow((d-44.)/32.,2.))*smoothstep(-5.,25.,d);
      // Primary steep shoaling wall + long trailing bore
      float wWidth=mix(8.5,24.,smoothstep(1.5,14.,waterD));
      float frontSteep=d>0. ? exp(-pow(d/(wWidth*.65),2.)) : exp(-pow(d/(wWidth*2.8),2.));
      float primary=amp*4.8*shoal*frontSteep;
      // Secondary follow-up tsunami wave trailing ~85 units behind
      float d2=d+88.;
      float secondary=amp*2.8*shoal*(d2>0.?exp(-pow(d2/14.,2.)):exp(-pow(d2/34.,2.)))*smoothstep(1.2,2.6,uWaveB[i].w);
      // Taper gently only at extreme 320u edges
      float lat=clamp(1.-pow(abs(perp)/310.,4.),0.,1.);
      float hSum=(primary+secondary+drawback)*lat;
      wY+=hSum;
      crest=max(crest,clamp((primary+secondary)*lat*.14,0.,1.));
      slp=max(slp,clamp(frontSteep*smoothstep(12.,0.,abs(d))*lat*amp*.65,0.,1.));
     }
    }
    wp.y+=wY;
    vWorld=wp.xyz;vCrest=crest;vSlope=slp;
    gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:`varying vec3 vWorld;varying float vCrest;varying float vSlope;
   uniform sampler2D waves,depthMap;
   uniform float clock,ash;
   uniform vec3 deep,shore,skyCol,sunDir,sunCol;
   void main(){
    vec2 q=vWorld.xz;
    vec2 duv=clamp((q+320.)/640.,0.,1.);
    float bedH=texture2D(depthMap,duv).r*28.-18.;
    float waterD=max(0.,vWorld.y-bedH);
    float t=clock*.013;
    vec3 a=texture2D(waves,q*vec2(.008,.013)+vec2(t,t*.55)).rgb;
    vec3 b=texture2D(waves,q.yx*vec2(.024,.017)-vec2(t*1.15,t*.45)).rgb;
    vec3 c=texture2D(waves,q*vec2(.06,.052)+vec2(-t*.6,t*.9)).rgb;
    vec2 n=(a.rg+b.gr-1.)*.22+(c.rg-.5)*.11;
    vec3 normal=normalize(vec3(n.x,1.,n.y));
    vec3 eye=normalize(cameraPosition-vWorld);
    float fresnel=pow(1.-max(0.,dot(normal,eye)),3.5);
    float spec=max(0.,dot(reflect(-eye,normal),sunDir));
    float shallow=1.-smoothstep(0.,7.5,waterD);
    vec3 col=mix(deep,shore,shallow*(.75+.25*a.r));
    // Deep emerald-teal wall color when tsunami wave swells up
    col=mix(col,vec3(.07,.34,.42),vCrest*.65);
    col=mix(col,skyCol*.92,fresnel*.68);
    col+=sunCol*(.35*pow(spec,40.)+1.75*pow(spec,220.))*(1.-ash*.7);
    // Natural shoreline surf + massive white breaking foam along tsunami wave crest!
    float surf=smoothstep(1.3,.05,waterD)*(.45+.55*sin(waterD*6.-clock*3.2+a.r*5.));
    float waveFoam=smoothstep(.32,.92,vSlope*(.75+.55*b.g)+vCrest*.35*a.g);
    col=mix(col,vec3(.88,.94,.96),clamp(surf*(.42+.35*b.g)+waveFoam*.9,0.,.92));
    // Horizon atmospheric fog
    float dist=length(q);
    vec3 fogC=mix(skyCol,vec3(.22,.19,.18),ash*.75);
    col=mix(col,fogC,smoothstep(340.,980.,dist));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 const water=new T.Mesh(keep(new T.PlaneGeometry(1600,1600,168,168)),seaMat);
 water.rotation.x=-PI/2;water.position.y=0;scene.add(water);

 // Wide continuous 3D flood water mesh covering [-165, +165] (330x330 metropolitan basin!)
 const FN=96,F_MIN=-165,F_MAX=165,F_SPAN=F_MAX-F_MIN,F_CELL=F_SPAN/(FN-1);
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
    if(vDepth<.05)discard;
    vec2 uv1=vW.xz*.022+vec2(clock*.05,-clock*.035);
    vec2 uv2=vW.xz*.06-vec2(clock*.035,clock*.055);
    vec3 w1=texture2D(waves,uv1).rgb,w2=texture2D(waves,uv2).rgb;
    float edge=smoothstep(.05,.38,vDepth);
    vec3 shallowCol=vec3(.17,.27,.30),deepCol=vec3(.06,.16,.24);
    vec3 col=mix(shallowCol,deepCol,clamp(vDepth*.35,0.,1.));
    vec3 eye=normalize(cameraPosition-vW);
    vec3 n=normalize(vec3((w1.r-.5)*.28,1.,(w2.g-.5)*.28));
    float fres=pow(1.-max(0.,dot(n,eye)),3.);
    col=mix(col,skyCol*.52,fres*.46);
    float spec=pow(max(0.,dot(reflect(-eye,n),sunDir)),48.);
    col+=vec3(.9,.95,1.)*spec*.45;
    float foam=(1.-edge)*.72+smoothstep(.74,.96,w1.g*w2.r*1.6)*.4;
    col=mix(col,vec3(.82,.88,.90),clamp(foam,0.,.78));
    gl_FragColor=vec4(col,clamp(.66+vDepth*.2,0.,.93)*edge);
    #include <colorspace_fragment>
   }`
 }));
 const floodMesh=new T.Mesh(floodGeo,floodMat);
 floodMesh.visible=false;floodMesh.frustumCulled=false;scene.add(floodMesh);

 // ==========================================================================
 // 3. SINGLE-INSTANCE-PER-BUILDING PBR MATERIALS (AUTO UV TILING BY SCALE!)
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

 // 4 PBR facade materials: 1 instance per building with automatic world-scale window tiling!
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
  // Auto-tile architectural windows by instance scale & keep rooftops solid (no glowing windows on roofs!)
  mat.onBeforeCompile=sh=>{
   sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    #ifdef USE_INSTANCING
     vec3 bSc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     float isRoof=step(.5,abs(normal.y));
     float faceW=abs(normal.x)>.5?bSc.z:bSc.x;
     vec2 bTile=mix(vec2(max(.25,faceW*.16),max(.25,bSc.y*.095)),vec2(.012,.012),isRoof);
     vec2 bOff=mix(vec2(fract(instanceMatrix[3].x*.073),fract(instanceMatrix[3].z*.091)),vec2(0.),isRoof);
     #ifdef USE_MAP
      vMapUv=uv*bTile+vec2(0.,0.);
     #endif
     #ifdef USE_EMISSIVEMAP
      vEmissiveMapUv=uv*bTile+bOff;
     #endif
    #endif`);
  };
  wallMats.push(mat);
  return batch(cube,mat,650)
 }

 // Static environment batches (mountain forest, port cranes, piers, bridge towers/cables, breakwaters)
 const staticBox=batch(cube,matte,4200);
 const staticMetal=batch(cube,metal,2400);
 const staticTree=batch(canopy,matte,2400,false);
 const staticTrunk=batch(cyl,matte,400,false);
 const staticCount=batches.length;

 // Dynamic batches
 const walls=[0,1,2,3].map(createFacadeBatch);
 const tankBatch=batch(cyl,metal,90);
 const box=batch(cube,matte,5400);
 const metalDyn=batch(cube,metal,700);
 const stone=batch(rock,matte,1400);
 const light=batch(cube,bright,1800,false);
 const magma=batch(rock,bright,1800,false);

 // Volumetric smoke & thermal glow sprites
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
 const smoke=sprite(billowMap,false,1100),glow=sprite(glowMap,true,480);

 // 3D Shockwave & Wilson Condensation Dome Pool
 const domeGeo=keep(new T.SphereGeometry(1,36,18,0,TAU,0,PI*.52));
 const shockDomes=Array.from({length:6},()=>{
  const mat=keep(new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{col:{value:new T.Color(0xfff1dc)},alpha:{value:0}},
   vertexShader:`varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec3 vN,vV;uniform vec3 col;uniform float alpha;
    void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);gl_FragColor=vec4(col,clamp((.12+f*1.1)*alpha,0.,.95));}`
  }));
  const m=new T.Mesh(domeGeo,mat);m.visible=false;m.frustumCulled=false;scene.add(m);return m
 });

 // Ground overpressure & seismic wave rings
 const ringGeo=keep(new T.RingGeometry(.87,1,64));ringGeo.rotateX(-PI/2);
 const shockRings=Array.from({length:12},()=>{
  const mat=keep(new T.MeshBasicMaterial({color:0xffd8a8,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
  const m=new T.Mesh(ringGeo,mat);m.visible=false;m.frustumCulled=false;scene.add(m);return m
 });

 // ==========================================================================
 // 4. SPACE-TO-IMPACT 3D ASTEROID & PLASMA BOW-SHOCK MESHES (FOR CINEMATIC)
 // ==========================================================================
 const astGeo=keep(new T.IcosahedronGeometry(1,4));
 {
  const ap=astGeo.attributes.position,v=new T.Vector3();
  for(let i=0;i<ap.count;i++){
   v.fromBufferAttribute(ap,i);
   const n=fbm(v.x*2.6+3,v.y*2.6+7,4)+noise2(v.z*4.2,v.x*4.2)*.38;
   const craterD=max(0,.22-hypot(v.x-.45,v.y-.3,v.z-.5))*1.35;
   v.multiplyScalar(.72+n*.48-craterD);
   ap.setXYZ(i,v.x,v.y,v.z);
  }
  astGeo.computeVertexNormals();
 }
 const astRockTex=texture(512,512,g=>{
  const im=g.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const f=fbm(x/42+5,y/42+11,5),f2=noise2(x/8,y/8);
   const v=clamp(28+f*72+(f2-.5)*34,14,135);
   const k=(y*512+x)*4;
   im.data[k]=v*1.06;im.data[k+1]=v*.95;im.data[k+2]=v*.86;im.data[k+3]=255;
  }
  g.putImageData(im,0,0);
  // Impact pockmarks & dark fractures on asteroid crust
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
   let x=nSample()*256,y=nSample()*256;
   g.beginPath();g.moveTo(x,y);
   for(let s=0;s<6;s++){x+=(nSample()-.5)*44;y+=(nSample()-.5)*44;g.lineTo(x,y)}
   g.stroke();
  }
 });
 const astMat=keep(new T.MeshStandardMaterial({
  map:astRockTex,roughness:.94,metalness:.18,
  emissive:0xff6a1c,emissiveMap:astCrackTex,emissiveIntensity:0
 }));
 const asteroidMesh=new T.Mesh(astGeo,astMat);
 asteroidMesh.visible=false;asteroidMesh.frustumCulled=false;scene.add(asteroidMesh);

 // Superheated plasma bow shock cone wrapping the leading face of the descending meteor
 const bowGeo=keep(new T.SphereGeometry(1.38,28,18,0,TAU,0,PI*.64));
 const bowMat=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  uniforms:{heat:{value:0},clock:{value:0}},
  vertexShader:`varying vec3 vN,vV,vP;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 vN,vV,vP;uniform float heat,clock;
   void main(){
    float tip=smoothstep(-.2,.98,vP.y);
    float edge=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6);
    float flicker=.85+.15*sin(vP.x*16.+clock*38.)*cos(vP.z*14.-clock*29.);
    vec3 col=mix(vec3(1.,.28,.04),vec3(1.,.96,.82),pow(tip,1.8));
    float alpha=clamp((tip*.75+edge*.55)*heat*flicker,0.,1.);
    gl_FragColor=vec4(col,alpha);
   }`
 }));
 const bowShockMesh=new T.Mesh(bowGeo,bowMat);
 bowShockMesh.visible=false;bowShockMesh.frustumCulled=false;scene.add(bowShockMesh);

 // High-altitude cloud deck sprites (y ~ 125..155) pierced during orbital descent
 const cloudDeck=[];
 for(let i=0;i<26;i++){
  cloudDeck.push({x:(nSample()-.5)*460,y:122+nSample()*38,z:(nSample()-.5)*460,r:36+nSample()*44});
 }

 // ==========================================================================
 // 5. BUILD 700+ BUILDING COASTAL MEGACITY (CBD, SUBURBS, PORT, GRAND BRIDGE, ISLAND)
 // ==========================================================================
 const buildings=[],bridgeSpans=[],cars=[],ships=[],events=[],particles=[],craters=[],cracks=[],lava=[],volcanoes=[];
 let cSeed=3317;
 const cityRnd=()=>((cSeed=cSeed*16807%2147483647)/2147483647);

 // Main metropolitan grid: 15x9 arterial blocks -> ~650+ buildings
 for(let bx=-128;bx<96;bx+=16)for(let bz=-96;bz<48;bz+=16){
  const cx=bx+8,cz=bz+8;
  if(isPark(cx,cz))continue;
  const distCBD=hypot(cx-4,cz+14);
  const distSubCBD=hypot(cx+68,cz+28); // Secondary western midtown hub
  const harbour=isHarbour(cx,cz);

  // Iconic supertall landmark towers in the CBD core
  if(distCBD<26&&cityRnd()<.24&&isUrban(cx,cz)){
   const h=20+floor(cityRnd()*16); // Up to 36 stories!
   const w=5.6+cityRnd()*1.8,d=5.6+cityRnd()*1.8;
   const col=[0xc8dceb,0xdee8f0,0xb4cadb,0xd8d3c9][floor(cityRnd()*4)];
   buildings.push({x:cx,z:cz,x0:cx,z0:cz,w,d,h,col,style:0,landmark:true,tank:false});
   // Flanking podium office towers
   for(const s of [-1,1]){
    const fx=cx+s*4.8,fz=cz-s*4.5;
    if(isUrban(fx,fz))buildings.push({x:fx,z:fz,x0:fx,z0:fz,w:3.2,d:3.2,h:7+floor(cityRnd()*8),col:0xd0d8de,style:1,landmark:false,tank:false});
   }
   continue;
  }

  const slots=distCBD<46?[-4.6,0,4.6]:[-4.2,4.2];
  for(const ox of slots)for(const oz of [-4.2,4.2]){
   if(slots.length===3&&ox===0&&cityRnd()<.38)continue;
   const X=cx+ox+(cityRnd()-.5)*.6,Z=cz+oz+(cityRnd()-.5)*.6;
   if(!isUrban(X,Z))continue;
   if(terrainAt(X,Z)<1.0)continue;
   if(harbour){
    if(cityRnd()<.32){
     buildings.push({x:X,z:Z,x0:X,z0:Z,w:3.4+cityRnd()*1.0,d:3.4,h:2+floor(cityRnd()*2),col:0xe4e7e5,style:3,landmark:false,tank:true});
    }else{
     buildings.push({x:X,z:Z,x0:X,z0:Z,w:4.2+cityRnd()*1.4,d:3.2+cityRnd()*1.1,h:2+floor(cityRnd()*2),col:[0x9ea5aa,0xb8b0a4,0x8594a0][floor(cityRnd()*3)],style:3,landmark:false,tank:false});
    }
    continue;
   }
   const cbdBoost=max(0,58-distCBD)*.28 + max(0,36-distSubCBD)*.18 + (Z>18&&Z<36&&X>-40&&X<72?4.5:0);
   const h=clamp(floor(2+cityRnd()*5.5+cbdBoost+(cityRnd()<.12?6:0)),2,29);
   const w=slots.length===3?(2.8+cityRnd()*.9):(3.2+cityRnd()*1.6);
   const d=3.0+cityRnd()*1.5;
   const style=h>=11?0:(distCBD<48||Z>20?(cityRnd()<.55?0:1):(cityRnd()<.62?2:1));
   const palettes=[
    [0xc8dce9,0xb4cce0,0xe2eaf0,0xa2bad0,0xd2dde4],
    [0xdad4c8,0xc7bfb2,0xb8bec2,0xd3c7b8,0xe0dbd2],
    [0xd8d0c4,0xcbc0b0,0xbfb7ab,0xd4c8b8],
    [0x9aa4aa,0xb0aba2]
   ];
   const pal=palettes[style];
   buildings.push({x:X,z:Z,x0:X,z0:Z,w,d,h,col:pal[floor(cityRnd()*pal.length)],style,landmark:false,tank:false});
  }
 }

 // Eastern Peninsula New-Town across the Grand Bay Bridge (~90 buildings)
 for(let ix=162;ix<=226;ix+=7.5)for(let iz=-22;iz<=40;iz+=7.5){
  const X=ix+(cityRnd()-.5)*1.4,Z=iz+(cityRnd()-.5)*1.4;
  const hy=terrainAt(X,Z);
  if(hy>1.15&&hy<9.5&&cityRnd()<.72){
   const distC=hypot(X-188,Z-12);
   const h=clamp(floor(2+cityRnd()*5+max(0,28-distC)*.22),2,14);
   buildings.push({x:X,z:Z,x0:X,z0:Z,w:3.2+cityRnd()*1.2,d:3.2+cityRnd()*1.2,h,col:[0xdad2c4,0xc6d4de,0xd2c8ba][floor(cityRnd()*3)],style:h>8?0:h>4?1:2,landmark:false,tank:false});
  }
 }
 const TOTAL_BLDG=buildings.length;

 // Compute flood permeability across 330x330 basin
 for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){
  const x=F_MIN+i*F_CELL,z=F_MIN+j*F_CELL;
  if(buildings.some(b=>abs(b.x0-x)<b.w*.55&&abs(b.z0-z)<b.d*.55))permeability[j*FN+i]=.24;
 }

 // Static Grand 3-Pylon Cable-Stayed Bay Bridge spanning x=96..168, z=16
 for(const px of [112,132,152]){
  for(const sz of [-3.2,3.2]){
   staticBox(px,10,16+sz,1.5,28,1.5,0xdce0e4);
   staticBox(px,-2.5,16+sz,2.6,7,2.6,0x8c9298);
  }
  staticBox(px,22,16,1.3,1.4,7.4,0xdce0e4);
  staticBox(px,7.2,16,1.3,1.1,7.4,0xdce0e4);
  for(let k=1;k<=5;k++){
   const len=hypot(k*3.2,13.5-k*.85),ang=atan2(13.5-k*.85,k*3.2);
   for(const s of [-1,1])for(const sz of [-2.8,2.8]){
    staticMetal(px+s*k*1.6,14.2-k*.4,16+sz,len,.13,.13,0xcad2d8,0,0,s>0?-ang:ang);
   }
  }
 }
 for(let sx=98;sx<=166;sx+=6){
  bridgeSpans.push({x:sx,z:16,x0:sx,y0:7.5,hp:1,fall:-1});
 }

 // Massive SW Container Terminal (6 piers + 6 detailed truss gantry cranes + container yards + outer breakwater)
 for(let i=0;i<6;i++){
  const px=-118+i*18,pz=coastEdgeZ(px)+3.5;
  staticBox(px,.6,pz,5.8,2.8,14,0x8a8d8e);
  for(const sx of [-1.8,1.8])for(const sz of [-3.2,1.2])staticMetal(px+sx,5.2,pz+sz,.32,8.6,.32,0xc8432b);
  staticMetal(px,6.8,pz-1,3.8,.34,4.4,0xb83a24);
  staticMetal(px,9.2,pz-1,4.0,.36,.42,0xd44b32);
  for(const sx of [-1.5,1.5])staticMetal(px+sx,11.2,pz-1,.26,3.4,.26,0xc8432b);
  for(const sx of [-.8,.8])staticMetal(px+sx,9.1,pz+2.6,.26,.36,11.5,0xd94f34);
  staticMetal(px,9.3,pz+7.4,1.9,.26,.26,0xd94f34);
  for(const sx of [-.8,.8]){
   staticMetal(px+sx,11.0,pz+3.0,.1,.1,8.2,0xe2d9cc,.42,0,0);
   staticMetal(px+sx,11.0,pz-3.2,.1,.1,5.0,0xe2d9cc,-.62,0,0);
  }
  staticBox(px,8.4,pz+3.8,1.4,.85,1.5,0xe6ebef);
  staticBox(px,4.8,pz+3.8,2.6,1.1,1.2,[0x2e5e80,0xc48b2c,0xa8382b,0x356c54][i%4]);
 }
 for(let j=0;j<72;j++){
  const cx=-124+(j%18)*3.4,cz=34+floor(j/18)*2.0;
  const hy=terrainAt(cx,cz);
  if(hy>.95)staticBox(cx,hy+.7,cz,2.8,1.35,1.25,[0xa8382b,0x2e5e80,0xc48b2c,0x356c54,0x7d848c][j%5]);
 }
 // Wide curved harbour breakwaters & twin lighthouses
 for(const side of [-1,1]){
  for(let j=0;j<24;j++){
   const bx=side*(96-j*2.4),bz=72+sin(j*.18)*8;
   staticBox(bx,.55,bz,3.6,3.2,2.6,0x6e787b,0,.18*side);
  }
  const lx=side*38,lz=78;
  for(let k=0;k<7;k++)staticBox(lx,k*1.3+.6,lz,2.8-k*.22,1.3,2.8-k*.22,k%2?0xd9442e:0xf5f2eb);
  staticMetal(lx,9.8,lz,2.0,1.0,2.0,0x233845);
 }

 // Park trees + dense foothill forest groves only on gentle slopes (never floating on steep peaks!)
 for(const [x0,z0,w,h,cnt] of [[-46,-30,28,12,48],[34,-62,12,12,22]]){
  for(let i=0;i<cnt;i++){
   const tx=x0+cityRnd()*w,tz=z0+cityRnd()*h;
   if(hypot(tx-(x0+w/2),tz-(z0+h/2))<3.2)continue;
   const ty=terrainAt(tx,tz);
   staticTrunk(tx,ty+.55,tz,.2,1.1,.2,0x584030);
   staticTree(tx,ty+1.6,tz,2.0,1.5,1.9,i%3?0x325e34:0x4a753d,0,i);
  }
 }
 for(let i=0;i<680;i++){
  const idx=floor(nSample()*VCOUNT);
  const y=baseY[idx];
  if(y<3.2||y>15.5)continue;
  const ix=idx%STRIDE,iz=floor(idx/STRIDE);
  const gx=-HALF+ix*STEP,gz=-HALF+iz*STEP;
  if(isUrban(gx,gz))continue;
  const grd=terrainGrad(gx,gz);
  if(hypot(grd.gx,grd.gz)>.32)continue;
  for(let k=0;k<3;k++){
   const tx=gx+(nSample()-.5)*4.5,tz=gz+(nSample()-.5)*4.5;
   const ty=terrainAt(tx,tz);
   if(ty<2.8||ty>15.5||isUrban(tx,tz))continue;
   const r=2.0+nSample()*2.1;
   const col=[0x2e4e30,0x375936,0x41643a,0x29462b,0x48693d][(i+k)%5];
   staticTree(tx,ty+r*.1,tz,r*1.4,r*.7,r*1.3,col,nSample()*.2,nSample()*TAU);
  }
 }

 // 140 Vehicles cruising the metropolitan road grid
 for(let i=0;i<140;i++){
  const cross=i%2===0,s=i%4<2?1:-1;
  const lane=(cross?roadZs[i%roadZs.length]:roadXs[i%roadXs.length])+s*.8;
  cars.push({s,lane,start:-110+cityRnd()*195,cross,col:[0xe5eef6,0xd94538,0xf2b938,0x3c8cb8,0x383e46,0x73848f][i%6]});
 }
 // 12 Cargo ships, tankers & ferries out across the bay & open sea
 for(let i=0;i<12;i++){
  ships.push({x:-170+i*32,z:86+i*14,dir:i%2?1:-1,spd:2.2+(i%4)*.6,len:10+(i%3)*5.5,col:[0xb53c2e,0x274c6b,0x3a6e5b,0x4d565e][i%4]});
 }

 // ==========================================================================
 // 6. LIGHTING MODES (DAY / SUNSET / NIGHT) & SIMULATION STATE
 // ==========================================================================
 let lightMode=0,ashHaze=0,skyFlash=0,cineEnabled=true;
 const LIGHT_PRESETS=[
  {label:'노을',zenith:0x2864ab,horizon:0xc5dff2,ground:0x5a6e7c,fog:0xbdd8ec,deep:0x092842,shore:0x227080,
   sunPos:[-160,210,-110],sunCol:0xfff4df,sunInt:3.1,hemiSky:0xe0f0ff,hemiGnd:0x606b74,hemiInt:1.32,emissive:0,exp:1.12,night:0},
  {label:'밤',zenith:0x262a52,horizon:0xeb9260,ground:0x403138,fog:0xcd866c,deep:0x172438,shore:0x555259,
   sunPos:[-200,52,-120],sunCol:0xff8f48,sunInt:2.8,hemiSky:0xbf9dc8,hemiGnd:0x4e3e44,hemiInt:1.0,emissive:.42,exp:1.06,night:.12},
  {label:'낮',zenith:0x060b18,horizon:0x16243b,ground:0x090d14,fog:0x121f34,deep:0x051120,shore:0x0f2536,
   sunPos:[140,160,120],sunCol:0x8fb4e8,sunInt:.9,hemiSky:0x2c4368,hemiGnd:0x18202c,hemiInt:.62,emissive:1.2,exp:1.04,night:1}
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
  scene.fog=new T.Fog(L.fog,260,960);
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

 let t=0,paused=false,slow=false,mode=0,zoom=1,yaw=.51,pitch=.54,shake=0,noticeUntil=0;
 let destroyed=0,used=0,shown='',audio,noise,muted=false;
 let maxCraterDepth=0,lastEnergyText='대기';
 let activeCine=null; // {e, total, phase, endAt}
 const seismoBuf=new Float32Array(72);

 const smallMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const badges=['네 재난 모두 사용','재난 3개 겹치기','용암을 파도로 식히기','도시 전체 철거'];
 const key='hanpan.caldera.medals';
 let medals=Number(localStorage.getItem(key))&15;

 const scaleNames=[
  ['충돌체 직경','m',55],
  ['지진 규모','',7.2],
  ['입사 파고','m',14],
  ['화산 분출 강도','%',100]
 ];
 let level=1,retrofit=false,overlay=false,since=0,run=null,lastReport=null;
 const runs=[];

 const metrics=()=>({
  lost:destroyed,
  hurt:buildings.filter(b=>b.hp>0&&b.hp<.999).length,
  wet:buildings.filter(b=>b.wet).length,
  fire:buildings.filter(b=>b.fire>0).length,
  loss:round(buildings.reduce((n,b)=>n+1-clamp(b.hp,0,1),0)*100/TOTAL_BLDG)
 });

 function formatEnergy(p){
  const diam=55*pow(p,1.18);
  const mass=(4/3)*PI*pow(diam/2,3)*3000;
  const mt=(0.5*mass*19400*19400)/4.184e15;
  return mt>=1?mt.toFixed(1)+' MT':round(mt*1000)+' kt'
 }
 function setting(k,p){
  const [,unit,v]=scaleNames[k];
  if(k===0)return round(55*pow(p,1.18))+'m · '+formatEnergy(p);
  if(k===1)return 'Mw '+(v+1.7*Math.log2(p)).toFixed(1);
  if(k===2)return round(v*pow(p,1.15))+unit;
  return 'VEI '+clamp(round(3.8+1.8*Math.log2(p)),2,6)+' ('+round(v*p)+'%)'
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
  p.innerHTML=`<label>${modes[k][0]} · ${scaleNames[k][0]} <b id="scaleValue"></b><input type="range" min="60" max="220" step="10" value="${round(level*100)}"></label>
   <label><input type="checkbox" ${retrofit?'checked':''}> 내진·구조 보강 · 건물 내력 35% 증가</label>
   <small>강도를 160~220%로 높이면 메가 크레이터·초거대 쓰나미·대지진을 재현합니다.</small>
   <small>광역 해안 대도시(${TOTAL_BLDG}동 · 640×640 지형) · 외곽 산맥과 먼 바다에도 재난 발생 가능</small>`;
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
  $('dialog h2').textContent='정밀 피해 분석';
  const rows=run?[{...run,...metrics(),crater:maxCraterDepth,active:true},...runs]:runs;
  const p=$('dialog p');
  p.innerHTML=`<small>광역 해안 대도시 ${TOTAL_BLDG}동 기준 · 구조 손실률은 전 건물 내력 손실 평균입니다.</small>`;
  for(const r of rows.slice(0,5)){
   const line=document.createElement('span');line.className='resultLine';
   line.innerHTML=`<b>${modes[r.k][0]} ${setting(r.k,r.p)}${r.multi?' 외 '+r.multi+'회':''} · ${r.reinforced?'보강':'기본'}${r.active?' · 진행 중':''}</b>
   <i style="--p:${r.loss}%"></i>손실 ${r.loss}%　붕괴 ${r.lost}동　손상 ${r.hurt}동　침수 ${r.wet}동
   <small>최초 지점 X ${r.x.toFixed(1)} / Z ${r.z.toFixed(1)}${r.crater>.1?' · 최대 크레이터 깊이 '+(r.crater*4.5).toFixed(1)+'m':''}</small>`;
   p.append(line)
  }
  if(!rows.length)p.append('도시, 외곽 산맥, 먼 바다 어디든 탭하면 시뮬레이션이 시작됩니다.');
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
 button('cine').onclick=()=>{
  cineEnabled=!cineEnabled;button('cine').setAttribute('aria-pressed',String(cineEnabled));
  if(!cineEnabled)endCinematic();
  notify(cineEnabled?'우주 시점 ON · 운석 낙하 시 우주 궤도부터 추적':'우주 시점 OFF · 자유 시점 즉시 낙하')
 };

 function endCinematic(){
  activeCine=null;
  root.classList.remove('cine');
  skyMat.uniforms.space.value=0;
  camera.fov=38;camera.updateProjectionMatrix();
 }

 function drawSeismo(){
  let pts='';
  for(let i=0;i<seismoBuf.length;i++){
   const x=(i/(seismoBuf.length-1)*144).toFixed(1);
   const y=(12 - clamp(seismoBuf[i],-1,1)*10.5).toFixed(1);
   pts+=x+','+y+' ';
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
  const phys=`${lastEnergyText} · 크레이터 ${(maxCraterDepth*4.5).toFixed(1)}m`;
  if($('.phys').textContent!==phys)$('.phys').textContent=phys;
  const top=events.length?'진행 '+events.length+' / 6':'대기';
  if($('.phase').textContent!==top)$('.phase').textContent=top;
  drawSeismo();
 }

 // ==========================================================================
 // 7. REALISTIC TERRAIN DEFORMATION (CRATERS, FAULT SCARPS, VOLCANIC CALDERA)
 // ==========================================================================
 function excavateCrater(cx,cz,p){
  const R=clamp(17*pow(p,.76),10,44);
  const D=clamp(6.8*pow(p,.82),3.5,19);
  maxCraterDepth=max(maxCraterDepth,D);
  const outer=R*1.7;
  const ix0=max(0,floor((cx-outer+HALF)/STEP)),ix1=min(SEG,Math.ceil((cx+outer+HALF)/STEP));
  const iz0=max(0,floor((cz-outer+HALF)/STEP)),iz1=min(SEG,Math.ceil((cz+outer+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix;
   const x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const r=hypot(x-cx,z-cz);
   const ang=atan2(z-cz,x-cx);
   const localR=R*(1+.1*sin(ang*5+cx*.1)+.06*sin(ang*9-cz*.1)+.14*(noise2(x*.15,z*.15)-.5));
   const localOuter=localR*1.65;
   if(r>localOuter)continue;
   const n=(noise2(x*.26+cx,z*.26+cz)-.5)*.38;
   let dy=0;
   if(r<localR){
    const u=r/localR;
    const bowl=-(1-u*u)*D*(1+n*.26);
    const peak=p>=.85 ? D*.24*exp(-pow(u/.24,2)) : 0;
    dy=bowl+peak;
   }else{
    const u=(r-localR)/(localOuter-localR);
    dy=D*.36*pow(1-u,1.65)*(1+n*.5);
   }
   curY[idx]+=dy;
   tPos.setY(idx,curY[idx]);
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  paintCraterGround(cx,cz,R);
  refreshOceanDepthMap();

  // If crater excavates below sea level, seawater pours in!
  if(terrainAt(cx,cz)<.05){
   for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){
    const x=F_MIN+i*F_CELL,z=F_MIN+j*F_CELL;
    if(hypot(x-cx,z-cz)<R*1.5){
     const h=terrainAt(x,z);
     if(h<0)waterDepth[j*FN+i]=max(waterDepth[j*FN+i],min(4.8,-h+.3));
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
  const tx=(x1-x0)/len,tz=(z1-z0)/len,nx=-tz,nz=tx;
  const rad=len*.7+6;
  const ix0=max(0,floor((mx-rad+HALF)/STEP)),ix1=min(SEG,Math.ceil((mx+rad+HALF)/STEP));
  const iz0=max(0,floor((mz-rad+HALF)/STEP)),iz1=min(SEG,Math.ceil((mz+rad+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix;
   const x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const along=(x-x0)*tx+(z-z0)*tz;
   if(along<-2.5||along>len+2.5)continue;
   const perp=(x-x0)*nx+(z-z0)*nz,ap=abs(perp);
   if(ap>6.5)continue;
   const fissure=-1.45*p*exp(-pow(ap/1.4,2));
   const scarp=(perp>0?1:-1)*sideSign*.62*p*exp(-pow(ap/4.2,2));
   curY[idx]+=fissure+scarp;
   tPos.setY(idx,curY[idx]);
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  paintFaultSegment(x0,z0,x1,z1,2.2+p*.9);
 }

 function upliftVolcano(cx,cz,p,frac){
  const R=clamp(24*sqrt(p),16,38),H=clamp(19*pow(p,.7),11,30);
  const ix0=max(0,floor((cx-R+HALF)/STEP)),ix1=min(SEG,Math.ceil((cx+R+HALF)/STEP));
  const iz0=max(0,floor((cz-R+HALF)/STEP)),iz1=min(SEG,Math.ceil((cz+R+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix;
   const x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const r=hypot(x-cx,z-cz);
   if(r>R)continue;
   const u=r/R,ang=atan2(z-cz,x-cx);
   const ribs=1+.14*sin(ang*7+u*5)+.1*(noise2(x*.15,z*.15)-.5);
   let coneH=pow(1-u,1.52)*H*ribs;
   if(u<.27){const cu=u/.27;coneH-=H*.44*(1-cu*cu)}
   const target=baseY[idx]+coneH*frac;
   if(target>curY[idx]||u<.27){
    curY[idx]=max(curY[idx],target)-(u<.25?frac*.12:0);
    tPos.setY(idx,curY[idx]);
   }
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  if(frac>=.95){paintVolcanoGround(cx,cz,R);refreshOceanDepthMap()}
  return {R,H};
 }

 // ==========================================================================
 // 8. OCEAN-WIDE TSUNAMI WAVE KINEMATICS & 330x330 CONTINUOUS FLOOD GRID
 // ==========================================================================
 let hydroTime=0,wet=false;
 const fCell=(x,z)=>clamp(floor((z-F_MIN)/F_CELL),0,FN-1)*FN+clamp(floor((x-F_MIN)/F_CELL),0,FN-1);

 // True tsunami shoaling kinematics: races fast across open deep ocean (from 260u horizon),
 // slows down & amplifies dramatically as it climbs onto the continental shelf & coast!
 function tsunamiFrontCoord(e){
  // Starts at u = -255 (far distant ocean horizon), crosses coast ~ -44 around a=1.35s, sweeps deep inland!
  const a=e.a;
  if(a<1.35)return -255 + a*155; // High-speed open-ocean propagation (~155u/s)
  return -45.75 + (a-1.35)*48;   // Coastal shoaling slowdown & massive inundation bore (~48u/s)
 }

 function waveDistance(e,x,z){
  if(e.radial){
   const dist=hypot(x-e.x,z-e.z),front=e.a*68;
   return {v:0,d:front-dist,radial:true}
  }
  const u=x*e.dx+z*e.dz;
  const perp=(x-e.x)*e.dz-(z-e.z)*e.dx;
  const front=tsunamiFrontCoord(e) - .00045*perp*perp;
  return {v:perp,d:front-u,radial:false}
 }

 function flood(dt){
  hydroTime+=dt;
  if(hydroTime<.05)return;
  hydroTime=0;
  const fronts=events.filter(e=>e.k===2&&e.a>.65);
  if(!wet&&!fronts.length){floodMesh.visible=false;return}
  nextDepth.set(waterDepth);
  const tGrid=new Float32Array(FN*FN);
  for(let j=0;j<FN;j++){
   const z=F_MIN+j*F_CELL;
   for(let i=0;i<FN;i++)tGrid[j*FN+i]=terrainAt(F_MIN+i*F_CELL,z);
  }
  function flow(i,j){
   const diff=waterDepth[i]+tGrid[i]-waterDepth[j]-tGrid[j];
   const q=clamp(diff*.23,-waterDepth[j]*.24,waterDepth[i]*.24)*min(permeability[i],permeability[j]);
   nextDepth[i]-=q;nextDepth[j]+=q
  }
  wet=false;
  for(let j=0;j<FN;j++){
   const z=F_MIN+j*F_CELL;
   for(let i=0;i<FN;i++){
    const idx=j*FN+i,x=F_MIN+i*F_CELL;
    for(const e of fronts){
     const {v,d,radial}=waveDistance(e,x,z);
     const band=radial?14:18;
     if(d>=0&&d<band&&abs(v)<240){
      const lat=radial?clamp(1-hypot(x-e.x,z-e.z)/360,0,1):clamp(1-pow(v/240,4),0,1);
      const surge=e.p*3.8*lat*permeability[idx]*clamp(1.3-max(0,tGrid[idx]-1.0)*.1,0,1.3);
      nextDepth[idx]=max(nextDepth[idx],surge);
     }
    }
    if(i<FN-1)flow(idx,idx+1);
    if(j<FN-1)flow(idx,idx+FN);
   }
  }
  for(let i=0;i<FN*FN;i++){
   const drain=tGrid[i]<0?.994:.972;
   waterDepth[i]=max(0,nextDepth[i]*drain-.004);
   if(waterDepth[i]>.02)wet=true;
   fPos.setY(i,tGrid[i]+waterDepth[i]+.1);
   fDepthAttr.array[i]=waterDepth[i];
  }
  fPos.needsUpdate=true;fDepthAttr.needsUpdate=true;
  floodMesh.visible=wet;
  for(const b of buildings)if(waterDepth[fCell(b.x0,b.z0)]>.12){
   b.wet=true;
   if(b.fire>0){b.fire=0;burst(b.x,terrainAt(b.x,b.z)+3,b.z,4,0xe8f6ff,true)}
  }
 }

 // ==========================================================================
 // 9. AUDIO, RESET, DAMAGE, PARTICLES & TRIGGERS
 // ==========================================================================
 function notify(message,seconds=2.8){$('output').textContent=message;noticeUntil=t+seconds}
 function award(n){
  if(medals&(1<<n))return;
  medals|=1<<n;localStorage.setItem(key,medals);notify('★ '+badges[n],3.5)
 }
 function ensureNoise(){
  if(noise||!audio)return;
  noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);
  const s=noise.getChannelData(0);
  for(let i=0;i<s.length;i++)s[i]=Math.random()*2-1;
 }
 function rumble(f,d,volume,subFreq=0){
  if(muted||!hub.sound()||!audio)return;
  ensureNoise();
  const now=audio.currentTime,src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  src.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(f,now);filter.frequency.exponentialRampToValueAtTime(52,now+d);
  gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(volume,now+.035);gain.gain.exponentialRampToValueAtTime(.001,now+d);
  src.connect(filter).connect(gain).connect(audio.destination);src.start(now);src.stop(now+d);
  if(subFreq>0){
   const osc=audio.createOscillator(),og=audio.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(subFreq,now);osc.frequency.exponentialRampToValueAtTime(22,now+d*.78);
   og.gain.setValueAtTime(.001,now);og.gain.linearRampToValueAtTime(volume*.78,now+.02);og.gain.exponentialRampToValueAtTime(.001,now+d*.82);
   osc.connect(og).connect(audio.destination);osc.start(now);osc.stop(now+d*.84);
  }
 }

 function reset(){
  endCinematic();
  for(const list of [particles,events,cracks,craters,lava,volcanoes])list.length=0;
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
  for(const c of cars)Object.assign(c,{
   stopped:false,p:c.start,x:c.cross?c.start:c.lane,z:c.cross?c.lane:c.start,drift:0,
   y:terrainAt(c.cross?c.start:c.lane,c.cross?c.lane:c.start)+.4
  });
  notify('도시·외곽 산맥·먼 바다 어디든 탭하세요 · 드래그 회전 · 두 손가락 확대/이동',5)
 }

 function burst(x,y,z,n,color,smoke=false,speedScale=1){
  const cap=window.hanpanReduced?200:520;
  const count=round(window.hanpanReduced?n*.5:n);
  for(let j=0;j<count;j++){
   if(particles.length>=cap)particles.shift();
   const a=rnd(TAU),v=(smoke?3.5+rnd(8):7+rnd(24))*speedScale;
   particles.push({
    x,y,z,vx:cos(a)*v,vz:sin(a)*v,vy:(smoke?4.5+rnd(10):9+rnd(26))*speedScale,
    color,smoke,size:smoke?3.8+rnd(6.5):.32+rnd(.9),age:0,life:smoke?1.9+rnd(.8):1.4+rnd(.7)
   });
  }
 }

 function damage(b,amount,dx,dz,resistance=1,ignite=0,vaporize=false){
  if(b.fall>=0)return;
  const capacity=resistance*(.84+.06*b.style+.014*b.h+(b.landmark?.35:0)-(b.tank?.24:0));
  b.hp-=amount/capacity;
  b.sway=min(.26,max(b.sway,amount*.18));
  if(ignite>0&&!b.wet&&b.hp<.9)b.fire=max(b.fire,ignite);
  if(b.hp>0)return;
  b.hp=0;b.fall=0;destroyed++;
  if(vaporize)b.vaporized=true;
  const length=hypot(dx,dz)||1;b.dx=dx/length;b.dz=dz/length;
  const gy=terrainAt(b.x,b.z);
  burst(b.x,gy+2,b.z,vaporize?8:5,vaporize?0xff9438:0xc6b5a2,true,vaporize?1.4:1);
  if(b.tank&&!b.exploded){
   b.exploded=true;shake=max(shake,.7);
   burst(b.x,gy+3,b.z,24,0xff8224,false,1.35);
   burst(b.x,gy+4,b.z,14,0x2c2828,true,1.2);
   rumble(1800,1.5,.78,62);
   for(const nb of buildings){
    if(nb===b||nb.fall>=0)continue;
    const nd=hypot(nb.x-b.x,nb.z-b.z);
    if(nd<18)damage(nb,1.5/(1+nd*.14),nb.x-b.x,nb.z-b.z,resistance,3.5,false);
   }
  }
  if(destroyed===TOTAL_BLDG){
   award(3);hub.buzz(40);notify('광역 대도시 전체 철거 완료 · 복구를 누르면 새 도시가 시작돼요',4)
  }
 }

 // fromUser=true triggers orbital space-to-impact cinematic when meteor + cineEnabled
 function trigger(x,z,fromUser=false){
  if(events.length>=6){notify('동시에 여섯 개까지 발생해요');return}
  const k=mode;
  const angle=-PI/2; // Massive ocean-wide tsunami enters from the open southern sea across entire coastline!
  const p=level,resistance=retrofit?1.35:1;
  if(!run){since=t;run={x,z,k,p,reinforced:retrofit,multi:0}}else run.multi++;
  const phase=noise2(77+x*.12,87+z*.12)*TAU;
  const useCine=k===0&&fromUser&&cineEnabled&&!activeCine;
  const entryT=useCine?3.15:.82;
  const e={
   k,x,z,p,resistance,phase,a:0,entryT,
   duration:[entryT+4.8,4.4,6.4,7.0][k],
   dx:cos(angle),dz:sin(angle),hit:new Set(),
   craterR:0,aftershock:false,faultStep:0,volStep:0,radial:false,isOceanImpact:false
  };
  events.push(e);used|=1<<k;
  lastEnergyText=modes[k][0]+' '+setting(k,p);
  notify(modes[k][0]+' 발생 · '+setting(k,p),1.8);
  if(used===15)award(0);
  if(events.length>=3)award(1);
  try{if(hub.sound()&&!muted){audio??=new AudioContext();audio.resume().catch(()=>{})}}catch{}
  rumble([4800,240,1500,600][k],k===0?(useCine?2.6:.95):3.4,.54,k===1?44:k===3?50:0);

  if(useCine){
   activeCine={e,startCamYaw:yaw,startCamPitch:pitch};
   root.classList.add('cine');
  }

  if(k===1){
   e.faults=[];
   for(let j=0;j<3;j++){
    let u=x,v=z;const segs=[];
    const baseAng=e.phase+j*TAU/3+(j===0?0:.22);
    for(let l=0;l<18;l++){
     const a=baseAng+(noise2(j*5.3+x*.05,l*3.7+z*.05)-.5)*.62;
     const m=u+cos(a)*6.8,n=v+sin(a)*6.8;
     if(max(abs(m),abs(n))>285)break;
     segs.push({x0:u,z0:v,x1:m,z1:n,angle:a,start:t+l*.065,deformed:false,side:j%2?1:-1});
     u=m;v=n;
    }
    e.faults.push(segs);
   }
  }
 }

 // ==========================================================================
 // 10. PHYSICS STEP (METEOR + OCEAN IMPACT TSUNAMI, QUAKE, TSUNAMI, VOLCANO)
 // ==========================================================================
 function step(dt){
  t+=dt;
  shake*=exp(-dt*3.8);
  skyFlash=max(0,skyFlash-dt*2.4);
  ashHaze=max(0,ashHaze-dt*.042);
  coolGroundEmissive(dt);

  seismoBuf.copyWithin(0,1);
  const quakeEnergy=events.some(e=>e.k===1)?1:0;
  seismoBuf[seismoBuf.length-1]=clamp(
   (shake*.95+quakeEnergy*.22)*sin(t*58+sin(t*19)*2.4)+(events.length?sin(t*31)*.04:0),-1,1
  );

  for(let j=events.length-1;j>=0;j--){
   const e=events[j];e.a+=dt;const {x,z,k,a,p,resistance}=e;
   if(a>e.duration){
    if(activeCine?.e===e)endCinematic();
    events.splice(j,1);renderer.shadowMap.needsUpdate=true;continue
   }

   // ---- MODE 0: METEOR IMPACT (LAND, MOUNTAIN OR DEEP OCEAN!) ----
   if(k===0&&a>=e.entryT&&!e.impacted){
    e.impacted=true;
    const preH=terrainAt(x,z);
    e.isOceanImpact=preH<0;
    const {R}=excavateCrater(x,z,p);
    e.craterR=R;
    shake=max(shake,1.85*sqrt(p));
    skyFlash=min(1.5,1.05*p);
    ashHaze=min(.78,ashHaze+.36*p);
    hub.buzz(45);rumble(3600,3.2,.98,38);
    const gy=max(0,terrainAt(x,z));
    if(e.isOceanImpact){
     // Massive oceanic water-column plume + auto-spawn radial impact tsunami!
     burst(x,2,z,95,0xdaf6ff,false,1.7*sqrt(p));
     burst(x,8,z,46,0xf0fbff,true,1.5*sqrt(p));
     if(events.length<6){
      events.push({
       k:2,x,z,p:p*1.1,resistance,phase:0,a:0,entryT:0,duration:6.5,
       dx:0,dz:-1,hit:new Set(),radial:true
      });
      notify('해양 충돌! 방사형 충격 쓰나미 발생!',2.8);
     }
    }else{
     burst(x,gy+3,z,92,0xff9e32,false,1.55*sqrt(p));
     burst(x,gy+4,z,46,0x4e433d,true,1.4*sqrt(p));
    }
    for(const c of cars){
     const d=hypot(c.x-x,c.z-z);
     if(d>0&&d<48*p){c.dx=(c.x-x)/d;c.dz=(c.z-z)/d;c.drift=max(c.drift,clamp(1.25-d/(52*p),.22,1.25))}
    }
    for(const sp of bridgeSpans)if(sp.fall<0&&hypot(sp.x-x,sp.z-z)<34*p)sp.fall=0;
   }

   // ---- MODE 1: EARTHQUAKE ----
   if(k===1){
    const env=a<2.8?(1-a/3.0):(.48*exp(-(a-2.8)*2.4));
    shake=max(shake,.68*p*env);
    if(a>2.65&&!e.aftershock){e.aftershock=true;shake=max(shake,.5*p);rumble(300,1.5,.58,42)}
    for(const segs of e.faults)for(const sg of segs){
     if(!sg.deformed&&t>=sg.start){
      sg.deformed=true;
      deformFaultLine(sg.x0,sg.z0,sg.x1,sg.z1,p,sg.side);
      cracks.push({x:(sg.x0+sg.x1)/2,z:(sg.z0+sg.z1)/2,angle:sg.angle,start:sg.start});
      if(cracks.length>220)cracks.shift();
      burst((sg.x0+sg.x1)/2,terrainAt(sg.x0,sg.z0)+.6,(sg.z0+sg.z1)/2,3,0xb9aa96,true,.7);
     }
    }
   }

   // ---- MODE 3: VOLCANIC ERUPTION ----
   if(k===3){
    const targetStep=min(6,floor(a*4)+1);
    if(targetStep>e.volStep){
     e.volStep=targetStep;
     const {R,H}=upliftVolcano(x,z,p,targetStep/6);
     e.volR=R;e.volH=H;
     if(targetStep===1){volcanoes.push({x,z,R,H,p});if(volcanoes.length>6)volcanoes.shift()}
    }
    ashHaze=min(.82,ashHaze+dt*.08*p);
    shake=max(shake,.25*p*(1-a/e.duration));
    if(a<5.0&&rnd()<dt*16){
     const vy=terrainAt(x,z)+5;
     burst(x,vy,z,3,0xff6218,false,1.35);
     burst(x,vy+3,z,2,0x3d3635,true,1.05);
    }
    if(a>.5&&a<5.0&&floor((a-.5)*5)>(e.last??-1)){
     e.last=floor((a-.5)*5);
     for(let n=0;n<6;n++){
      const ang=e.phase+n*TAU/6+sin(n*2+a*2.2)*.22;
      const dist=6+(a-.5)*8.5*sqrt(p);
      const lx=x+cos(ang)*dist,lz=z+sin(ang)*dist;
      if(max(abs(lx),abs(lz))<270){
       lava.push({x:lx,z:lz,vx:cos(ang)*4.5,vz:sin(ang)*4.5,p,resistance,age:0,cold:false});
      }
     }
     if(lava.length>360)lava.splice(0,lava.length-360);
    }
   }

   // ---- BUILDING DAMAGE PHYSICS ----
   for(const b of buildings){
    if(b.fall>=0||e.hit.has(b))continue;
    const dx=b.x-x,dz=b.z-z,d=hypot(dx,dz);
    if(k===0&&a>e.entryT){
     const front=(a-e.entryT)*76;
     const blastRad=62*pow(p,.85);
     if(d<front&&d<blastRad){
      const vap=d<(e.craterR*.84);
      const overpressure=vap?7.0:(3.45*pow(p,1.15)/(1+pow(d/(22*pow(p,.82)),2.1)));
      const thermalFire=d<blastRad*.72?4.5:0;
      damage(b,overpressure,dx,dz,resistance,thermalFire,vap);
      e.hit.add(b);
     }
    }else if(k===1){
     const pFront=a*88,sFront=a*52,maxR=82*pow(p,.72);
     if(d<pFront&&d<maxR)b.sway=max(b.sway,.07*p);
     if(d<sFront&&d<maxR){
      b.sway=max(b.sway,.15*p);
      const faultAlign=abs(sin(1.5*(atan2(dz,dx)-e.phase)))*d;
      if(a>d/52+.24){
       const demand=p*(.82+exp(-faultAlign*.12)*1.05+b.h*.032)/(1+pow(d/46,2));
       damage(b,demand,dx,dz,resistance,demand>.95?3.8:0,false);
       e.hit.add(b);
      }
     }
    }else if(k===2&&a>.65){
     const f=waveDistance(e,b.x,b.z);
     if(f.d>=0&&abs(f.v)<240){
      const elev=max(0,terrainAt(b.x,b.z)-1.1);
      const lat=f.radial?clamp(1-hypot(b.x-x,b.z-z)/340,0,1):clamp(1-pow(f.v/240,4),0,1);
      const exposure=p*lat*max(0,1-elev*.1);
      if(exposure>.14){
       b.wet=true;b.fire=0;
       damage(b,pow(exposure,1.45)*1.8/(.82+.045*b.h),e.dx,e.dz,resistance,0,false);
       e.hit.add(b);
       burst(b.x,terrainAt(b.x,b.z)+3.5,b.z,3,0xd6f7ff,false,.85);
      }
     }
    }else if(k===3){
     const surgeR=min(56*pow(p,.75),a*22);
     if(d<surgeR){
      const dmg=2.45*p/(1+pow(d/(18*sqrt(p)),2));
      damage(b,dmg,dx,dz,resistance,4.8,d<8.5*sqrt(p));
      e.hit.add(b);
     }
    }
   }

   // ---- TSUNAMI INTERACTION WITH DEBRIS, CARS, BRIDGE & LAVA ----
   if(k===2&&a>.65){
    for(const b of buildings)if(b.fall===1&&!b.vaporized){
     const f=waveDistance(e,b.x,b.z);
     if(abs(f.v)<240&&f.d>0&&f.d<18){b.dx=e.dx;b.dz=e.dz;b.x+=dt*e.dx*14;b.z+=dt*e.dz*14}
    }
    for(const sp of bridgeSpans)if(sp.fall<0){
     const f=waveDistance(e,sp.x,sp.z);
     if(abs(f.v)<240&&f.d>0&&f.d<12&&p>=1.05)sp.fall=0;
    }
    for(const c of cars){
     const {v,d}=waveDistance(e,c.x,c.z);
     if(abs(v)<240&&d>0&&d<18){c.drift=max(c.drift,1.15);c.dx=e.dx;c.dz=e.dz}
    }
    for(const l of lava)if(!l.cold&&l.age<7){
     const {v,d}=waveDistance(e,l.x,l.z);
     if(abs(v)<240&&d>=0&&d<20){
      l.cold=true;burst(l.x,terrainAt(l.x,l.z)+2,l.z,5,0xf2ffff,true,1.2);award(2)
     }
    }
   }
  }

  flood(dt);

  // Gravity-driven lava flow following real deformed terrain & mountain slopes into city!
  for(const l of lava){
   l.age+=dt;
   if(!l.cold&&l.age<4.8){
    const g=terrainGrad(l.x,l.z);
    l.vx=(l.vx-g.gx*12*dt)*.94;
    l.vz=(l.vz-g.gz*12*dt)*.94;
    l.x=clamp(l.x+l.vx*dt,-280,280);
    l.z=clamp(l.z+l.vz*dt,-280,280);
    if(terrainAt(l.x,l.z)<-.05||waterDepth[fCell(l.x,l.z)]>.16){
     l.cold=true;burst(l.x,terrainAt(l.x,l.z)+1.5,l.z,4,0xf0ffff,true,1.0);award(2);
    }
   }
  }

  for(const cr of craters)cr.age+=dt;

  for(const b of buildings){
   b.sway=max(0,b.sway-dt*1.1);
   if(b.fire>0){
    b.fire=max(0,b.fire-dt);
    if(b.fall<0){
     damage(b,dt*.07,b.x,b.z,1,0,false);
     if(rnd()<dt*2.4&&events.length)burst(b.x,terrainAt(b.x,b.z)+b.h*1.3,b.z,1,0x2a2726,true,.55);
    }
   }
   if(b.fall>=0){
    if(b.fall<1){
     renderer.shadowMap.needsUpdate=true;
     b.fall=min(1,b.fall+dt*(1.5-b.h*.022));
     if(b.fall===1){burst(b.x+2.6*b.dx,terrainAt(b.x,b.z)+1.5,b.z+2.6*b.dz,4,0xafa293,true,.9);shake=max(.12,shake)}
    }
   }else{
    const flow=lava.find(l=>!l.cold&&l.age<6&&(l.x-b.x)**2+(l.z-b.z)**2<16);
    if(flow)damage(b,dt*flow.p*1.6,b.x-flow.x,b.z-flow.z,flow.resistance,3.5,false);
   }
  }

  for(const sp of bridgeSpans)if(sp.fall>=0&&sp.fall<1)sp.fall=min(1,sp.fall+dt*1.3);

  for(const c of cars){
   if(c.drift>0){
    c.x+=dt*c.dx*22;c.z+=dt*c.dz*22;c.drift=max(0,c.drift-dt*.56);
    c.y=max(0,terrainAt(c.x,c.z))+.4+7.5*c.drift;
    if(!c.drift)c.stopped=true;
   }else if(!c.stopped){
    c.p+=dt*c.s*7.5;
    if(c.p>86)c.p=-118;if(c.p<-122)c.p=84;
    if(c.cross)c.x=c.p;else c.z=c.p;
    const ty=terrainAt(c.x,c.z);
    if(ty<.6){c.stopped=true;c.y=ty+.35}else c.y=ty+.35;
   }
  }

  for(const sh of ships){
   sh.x+=dt*sh.dir*sh.spd;
   if(sh.x>220)sh.x=-220;if(sh.x<-220)sh.x=220;
  }

  for(let j=particles.length-1;j>=0;j--){
   const p=particles[j];p.age+=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz;
   if(p.smoke){p.vx*=exp(-dt*1.25);p.vz*=exp(-dt*1.25);p.vy*=.98}
   else p.vy-=dt*30;
   if(p.age>p.life||p.y<-8)particles.splice(j,1);
  }

  // End cinematic smoothly 1.6s after impact so player watches the full blast & mushroom cloud
  if(activeCine&&activeCine.e.a>activeCine.e.entryT+1.65)endCinematic();

  if(run&&!events.length&&!lava.some(l=>l.age<6&&!l.cold)&&!wet&&!buildings.some(b=>b.fall>=0&&b.fall<1))report();
 }

 // ==========================================================================
 // 11. OCEAN-WIDE TSUNAMI UNIFORMS, SPACE METEOR & VOLUMETRIC EFFECTS
 // ==========================================================================
 // Massive breaking bore crest overlay synced with the ocean shader when wave crosses the coast!
 const wavePaint=keep(new T.MeshStandardMaterial({
  vertexColors:true,transparent:true,opacity:.88,side:T.DoubleSide,roughness:.2,metalness:.1
 }));
 const fronts=Array.from({length:4},()=>{
  const geo=keep(new T.PlaneGeometry(1,1,96,14)),pos=geo.attributes.position;
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(pos.count*3),3));
  const mesh=new T.Mesh(geo,wavePaint);mesh.frustumCulled=false;scene.add(mesh);return mesh
 });

 function drawCoastalBore(e,mesh){
  if(e.radial||e.a<1.05)return;
  mesh.visible=true;
  const geo=mesh.geometry,{position,color}=geo.attributes;
  const front0=tsunamiFrontCoord(e);
  for(let j=0;j<=14;j++)for(let i=0;i<=96;i++){
   const index=j*97+i,v=(i/96-.5)*360,f=j/14; // 360-unit wide coastline-spanning breaking wall!
   const crest=pow(sin(PI*pow(f,.36)),2.4);
   const u=front0 - .00045*v*v - f*30 + crest*4.6;
   const x=e.dx*u+e.dz*v+e.x*e.dz**2,z=e.dz*u-e.dx*v+e.z*e.dx**2;
   const breakup=noise2(v*.045+e.a*1.4,f*4);
   const baseH=max(-.3,terrainAt(x,z));
   const landFactor=smoothstepC(-6,2.5,terrainAt(x,z)); // Only rises into turbulent bore near/on land
   const h=baseH + max(0,1-pow(v/190,4))*landFactor*(.4+crest*e.p*(9.5+breakup*2.6)+sin(v*.25+u*.18)*.28);
   position.setXYZ(index,x,h,z);
   tint.set(crest+breakup*.24>1.02||j===0?0xe8f5f6:crest>.5?0x1f6776:0x0e3447);
   color.setXYZ(index,tint.r,tint.g,tint.b);
  }
  position.needsUpdate=color.needsUpdate=true;geo.computeVertexNormals();
  for(let i=0;i<44;i++){
   const n=97*2+round(i*2.1);
   const py=position.getY(n);
   if(py>2.2)smoke(position.getX(n),py+sin(e.a*11+i)*.7,position.getZ(n),4.5+e.p*2.2,0xdff2f5);
  }
 }
 function smoothstepC(a,b,x){const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}

 let domeIdx=0,ringIdx=0;
 function putDome(x,y,z,r,col,alpha){
  if(domeIdx>=shockDomes.length||alpha<=.01)return;
  const m=shockDomes[domeIdx++];
  m.visible=true;m.position.set(x,y,z);m.scale.set(r,r*.88,r);
  m.material.uniforms.col.value.setHex(col);m.material.uniforms.alpha.value=alpha;
 }
 function putRing(x,y,z,r,col,alpha){
  if(ringIdx>=shockRings.length||alpha<=.01||r<1)return;
  const m=shockRings[ringIdx++];
  m.visible=true;m.position.set(x,y,z);m.scale.setScalar(r);
  m.material.color.setHex(col);m.material.opacity=alpha;
 }

 // Compute exact meteor 3D position along its oblique orbital trajectory
 const meteorDir=new T.Vector3(-.46,-.79,.40).normalize();
 function meteorPos(e){
  const rem=max(0,e.entryT-e.a);
  const gy=max(0,terrainAt(e.x,e.z));
  // Start high in low-Earth orbital space (y ~ 560) during cinematic descent
  const spd=e.entryT>2 ? 215 : 210;
  const dist=rem*spd;
  return {
   x:e.x - meteorDir.x*dist,
   y:gy+2.5 - meteorDir.y*dist,
   z:e.z - meteorDir.z*dist,
   rem
  }
 }

 function drawEvent(e){
  const {x,z,k,a,p}=e;
  const gy=max(0,terrainAt(x,z));

  if(k===0){
   if(a<e.entryT){
    const mp=meteorPos(e);
    const altFrac=clamp(mp.y/340,0,1);
    const heat=clamp(1-altFrac*1.08,.08,1);
    const rad=clamp(3.8*pow(p,.65),2.8,8.5);
    // Render real high-detail 3D asteroid + plasma bow-shock cone for active/primary meteor!
    if(!asteroidMesh.visible){
     asteroidMesh.visible=true;
     asteroidMesh.position.set(mp.x,mp.y,mp.z);
     asteroidMesh.scale.setScalar(rad);
     asteroidMesh.rotation.set(a*2.6,a*1.9,a*1.3);
     astMat.emissiveIntensity=heat*2.6;

     bowShockMesh.visible=heat>.18;
     bowShockMesh.position.set(mp.x,mp.y,mp.z);
     bowShockMesh.scale.setScalar(rad*1.25);
     // Orient bow-shock hemisphere forward along velocity vector
     bowShockMesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),meteorDir);
     bowMat.uniforms.heat.value=heat*1.35;
     bowMat.uniforms.clock.value=t;
    }else{
     stone(mp.x,mp.y,mp.z,rad*2,rad*2,rad*2,0x481a14,a*6,a*3);
    }
    glow(mp.x,mp.y,mp.z,(18+heat*32)*sqrt(p),heat>.5?0xffe49c:0xff9c48);
    radiate(mp.x,mp.y,mp.z,780*p*heat,0xffb454);
    // Fiery plasma & ionization contrail stretching back into upper atmosphere
    for(let j=1;j<24;j++){
     const back=j*(3.8+heat*3.2)*sqrt(p);
     const tx=mp.x-meteorDir.x*back,ty=mp.y-meteorDir.y*back,tz=mp.z-meteorDir.z*back;
     if(heat>.2)smoke(tx,ty,tz,(6+j*1.6)*sqrt(p),j<7?0x9c6241:0x4a423e);
     if(j<15&&heat>.25){
      const mr=max(.7,(rad*1.15-j*.26));
      magma(tx,ty,tz,mr,mr,mr,j<4?0xfff3ad:j<9?0xff9d2b:0xe84814,a*14+j);
     }
    }
    // Ground impact reticle & expected blast overpressure rings
    putRing(x,max(.4,gy+.4),z,17*pow(p,.76),0xff8838,.65);
    putRing(x,max(.4,gy+.4),z,40*pow(p,.82),0xffb96e,.28);
   }else{
    const u=a-e.entryT,R=e.craterR||17;
    radiate(x,gy+16,z,2600*p*exp(-1.9*u),e.isOceanImpact?0xb8f0ff:0xff9f45);
    if(e.isOceanImpact){
     // Colossal ocean splashdown water-plume & steam crown!
     const colH=min(95*sqrt(p),12+u*46);
     const fade=clamp((e.duration-e.entryT-u)*.8,0,1);
     for(let j=0;j<14;j++){
      const f=j/14;
      smoke(x+sin(j*2)*3,2+f*colH,z+cos(j*2)*3,(12+f*18)*sqrt(p)*fade,0xdff5f9);
     }
     if(u<2.2)putDome(x,0,z,(14+u*36)*sqrt(p),0xe8fbff,clamp(.75*(1-u/2.2),0,.75));
    }else{
     // Expanding incandescent fireball core
     if(u<1.8){
      const fbR=(11+u*26)*pow(p,.72)*max(0,1-u*.52);
      glow(x,gy+6+u*15,z,fbR*2.5,0xffb354);
      putDome(x,gy-1,z,fbR*.88,0xffcc6e,clamp(1-u*.68,0,1));
     }
     // Supersonic shockwave dome + Wilson condensation dome
     const shockR=u*76;
     if(shockR<130*p){
      putDome(x,gy-.5,z,shockR,0xfff3e2,clamp(.72*(1-shockR/(130*p)),0,.72));
      putRing(x,max(.4,gy+.8),z,shockR,0xffe4bd,clamp(.88*(1-shockR/(130*p)),0,.88));
     }
     // Ground-hugging base surge dust torus
     if(u<4.0){
      const surgeR=R*.85+u*22*pow(p,.7);
      const surgeFade=max(0,1-u/4.0);
      for(let j=0;j<30;j++){
       const ang=j*TAU/30+u*.1;
       const sx=x+cos(ang)*surgeR,sz=z+sin(ang)*surgeR;
       smoke(sx,max(.8,terrainAt(sx,sz)+2.4+u*2.0),sz,(7.5+u*7.5)*surgeFade*sqrt(p),u<.55?0xc88d5c:0x7e7268);
      }
     }
     // Towering mushroom cloud stem & spreading anvil cap
     const stemH=min(82*pow(p,.65),8+u*24);
     const fade=clamp((e.duration-e.entryT-u)*1.1,0,1);
     for(let j=0;j<12;j++){
      const f=j/12,sy=gy+3+f*stemH;
      smoke(x+sin(j*1.9+u*2)*1.8,sy,z+cos(j*2.3+u)*1.8,(9+f*11)*sqrt(p)*fade,u<.8&&f<.4?0xd47635:0x4a433f);
     }
     const capR=(11+min(34,u*11))*pow(p,.68);
     for(let j=0;j<20;j++){
      const ang=j*TAU/20+u*.15,rad=capR*(.45+.55*(j%3)/2);
      const cx2=x+cos(ang)*rad,cz2=z+sin(ang)*rad,cy2=gy+stemH+sin(j*2)*5;
      smoke(cx2,cy2,cz2,(15+u*3.6)*sqrt(p)*fade,u<1.3?0x68483a:0x3c3735);
      if(u<2.0&&j%3===0)glow(cx2,cy2-2,cz2,(2.0-u)*12*sqrt(p),0xff7d2a);
     }
    }
   }
  }else if(k===1){
   const pR=a*88,sR=a*52;
   if(pR<135)putRing(x,max(.4,gy+.6),z,pR,0x9ceeff,clamp(.48*(1-pR/135),0,.48));
   if(sR<105*sqrt(p))putRing(x,max(.4,gy+.7),z,sR,0xffbc5e,clamp(.84*(1-sR/(105*sqrt(p))),0,.84));
   if(e.aftershock){
    const aR=(a-2.65)*48;
    if(aR>0&&aR<70)putRing(x,max(.4,gy+.7),z,aR,0xff8654,clamp(.62*(1-aR/70),0,.62));
   }
  }else if(k===3){
   const topY=terrainAt(x,z)+4.5;
   const fade=clamp(min(a*2,(e.duration-a)*1.3),0,1);
   glow(x,topY+4,z,28*sqrt(p)*fade,0xff7426);
   radiate(x,topY+10,z,880*p*fade,0xff641e);
   for(let j=0;j<32;j++){
    const u=(a*.3+j*.618)%1;
    if(u>a*.35)continue;
    const alt=topY+u*84*sqrt(p);
    const spread=u>.62?(u-.62)*54*sqrt(p):(3.5+u*10);
    const ang=j*2.399+u*2;
    const sx=x+cos(ang)*spread+u*14,sz=z+sin(ang)*spread;
    const rad=(11+u*26)*min(1,(1-u)*5)*fade*sqrt(p);
    smoke(sx,alt,sz,rad,u<.14?0xc45e2e:0x363232);
   }
   if(a>.5&&a<4.2){
    const pr=(a-.5)*18*sqrt(p),pf=max(0,1-(a-.5)/3.7);
    for(let j=0;j<24;j++){
     const ang=j*TAU/24+a*.2;
     const px=x+cos(ang)*pr,pz=z+sin(ang)*pr;
     smoke(px,terrainAt(px,pz)+3,pz,(8+pr*.22)*pf,0x5c4b44);
    }
   }
   if(sin(t*29+x)>.93&&a>.8&&a<5.5){
    boltLight.position.set(x,topY+36,z);boltLight.intensity=620;
    for(let s=0;s<7;s++){
     light(x+sin(s*4+t*17)*6,topY+14+s*6.4,z+cos(s*3+t*13)*6,.45,6.8,.45,0xd8ecff,sin(s)*.4,0,cos(s)*.5);
    }
   }
  }
 }

 // ==========================================================================
 // 12. DRAW WORLD (700+ BUILDINGS, OCEAN TSUNAMI, CINEMATIC CLOUDS, EFFECTS)
 // ==========================================================================
 function drawWorld(){
  for(let j=staticCount;j<batches.length;j++)batches[j].count=0;
  flare.intensity=0;boltLight.intensity=0;
  domeIdx=0;ringIdx=0;
  asteroidMesh.visible=false;bowShockMesh.visible=false;
  for(const m of shockDomes)m.visible=false;
  for(const m of shockRings)m.visible=false;
  let wi=0;for(const f of fronts)f.visible=false;

  // Populate ocean-wide tsunami shader uniforms from all active tsunami events
  let twi=0;
  for(let i=0;i<4;i++){uWaveA[i].set(0,0,0,0);uWaveB[i].set(0,0,0,0)}
  for(const e of events)if(e.k===2&&twi<4){
   if(e.radial){
    uWaveA[twi].set(e.a*68, e.p*1.8, 0, -1);
    uWaveB[twi].set(e.x, e.z, 1, e.a);
   }else{
    uWaveA[twi].set(tsunamiFrontCoord(e), e.p, e.dx, e.dz);
    uWaveB[twi].set(e.x, e.z, 0, e.a);
   }
   twi++;
  }

  skyMat.uniforms.ash.value=ashHaze;
  skyMat.uniforms.flash.value=skyFlash;
  seaMat.uniforms.ash.value=ashHaze;
  const L=LIGHT_PRESETS[lightMode];
  renderer.toneMappingExposure=L.exp+skyFlash*.65;
  scene.fog.color.setHex(L.fog).lerp(tint.setHex(0x3a322e),ashHaze*.7);

  // Render high-altitude cloud deck only during high-altitude space descent
  if(activeCine&&camera.position.y>95){
   const ca=clamp((camera.position.y-95)/80,0,1);
   for(const c of cloudDeck)smoke(c.x,c.y,c.z,c.r*ca,lightMode===2?0x283448:0xdce8f2);
  }

  // Render 700+ buildings (1 instance per standing building using auto-tiling PBR facade shader!)
  for(const b of buildings){
   const {x,z,h,w,d,col,dx,dz}=b,v=max(0,b.fall);
   const groundY=terrainAt(x,z);
   if(v>=1){
    if(b.vaporized||max(abs(x),abs(z))>260)continue;
    const rubbleN=min(floor(h*.45)+2,5);
    for(let j=0;j<rubbleN;j++){
     const dist=j*.45,U=x+dx*dist+sin(j*8+x)*1.4,V=z+dz*dist+cos(j*8+z)*1.4;
     const ry=terrainAt(U,V);
     box(U,ry+.35+j*.15,V,2.1+sin(j)*.7,.48,1.8,j%3?0x57524c:0x7d7a74,j*.36,x+j,j*.55);
    }
    continue;
   }
   const tilt=v*v*1.38;
   const swayFreq=max(6.5,24-h*.55);
   const rx=dz*tilt,rz=-dx*tilt+sin(t*swayFreq+x*.2)*b.sway*(.22+h*.01);
   const totalH=h*1.45*(1-v*v*.65);
   const dmgTint=b.hp<1?(b.fire>0?0x7d4c3e:0x9b867d):col;

   if(b.tank){
    const th=totalH*.95;
    tankBatch(x,groundY+th*.5,z,w,th,w,dmgTint,rx,0,rz);
    if(v===0)tankBatch(x,groundY+th+.15,z,w*.96,.3,w*.96,0x737d85);
    continue;
   }

   // Main tower shaft (single instance!)
   const mainH=b.landmark?totalH*.7:totalH;
   const my=mainH*.5;
   walls[b.style](x-sin(rz)*my,groundY+my*cos(rx)*cos(rz),z+sin(rx)*my,w,mainH,d,dmgTint,rx,0,rz);

   // Upper setback tier for supertall skyscrapers
   if(b.landmark){
    const upH=totalH*.3,uy=mainH+upH*.5;
    walls[0](x-sin(rz)*uy,groundY+uy*cos(rx)*cos(rz),z+sin(rx)*uy,w*.72,upH,d*.72,dmgTint,rx,0,rz);
   }

   // Rooftop spire & blinking aviation beacon on tall towers
   const X=x-sin(rz)*totalH,Y=groundY+totalH*cos(rx)*cos(rz),Z=z+sin(rx)*totalH;
   if(v===0&&(b.landmark||h>=15)){
    metalDyn(X,Y+3.2,Z,.22,6.4,.22,0x6b747d);
    light(X,Y+6.6,Z,.42,.42,.42,sin(t*3.8+x)>0?0xff3030:0xff9a62);
   }
   if(v>0&&v<.7)smoke(x+sin(h)*2,groundY+2.5,z+cos(h)*2,7.5,0xa89b8d);

   if(b.fire>0&&v<.7){
    glow(X,Y+2.2,Z,7.5+sin(t*13+x)*1.6,0xff7426);
    smoke(X+sin(t*2+x)*1.8,Y+5.5,Z,6.5,0x2a2524);
   }
  }

  // Grand Bay Bridge deck spans
  for(const sp of bridgeSpans){
   const f=max(0,sp.fall),y=sp.y0-f*f*11;
   box(sp.x,y,sp.z,6.1,.85,5.4,0x586068,f*.4,0,f*.55);
   if(lightMode>=1&&f===0)light(sp.x,y+1.1,sp.z-2.3,.3,.3,.3,0xffe4a0);
  }

  // Vehicles
  for(const c of cars){
   if(max(abs(c.x),abs(c.z))>145)continue;
   const ang=c.cross?PI/2:0;
   box(c.x,c.y,c.z,.95,.65,2.0,c.col,c.drift*6,ang,c.drift*3.5);
   if(lightMode>=1&&!c.stopped){
    const hx=c.cross?c.x+c.s*1.05:c.x,hz=c.cross?c.z:c.z+c.s*1.05;
    light(hx,c.y,hz,.36,.18,.36,0xfff2c2);
   }
  }

  // Ships cruising across bay & distant sea
  for(const sh of ships){
   box(sh.x,.75,sh.z,sh.len,1.8,3.4,sh.col);
   box(sh.x-sh.dir*sh.len*.25,2.2,sh.z,sh.len*.24,2.1,2.6,0xeef3f6);
   box(sh.x+sh.dir*sh.len*.15,1.9,sh.z,sh.len*.45,1.2,2.5,0xc46b38);
   light(sh.x-sh.dir*sh.len*.68,.1,sh.z,sh.len*.55,.06,2.0,0xbce8f5);
  }

  // Permanent 3D craters: rim boulders & molten core (or boiling steam when flooded by sea!)
  for(const cr of craters){
   const cool=clamp(1-cr.age/12,0,1);
   const cy=terrainAt(cr.x,cr.z);
   if(cool>.05){
    if(cy<-.2){
     for(let s=0;s<5;s++)smoke(cr.x+sin(t+s*2)*cr.R*.32,1.6+((t*2+s*.8)%3.5),cr.z+cos(t*1.2+s*2)*cr.R*.32,cr.R*.52*cool,0xd9e8ec);
    }else{
     glow(cr.x,cy+2.2,cr.z,cr.R*1.5*cool,0xff6820);
    }
   }
   for(let j=0;j<22;j++){
    const ang=j*TAU/22+cr.x;
    const rad=cr.R*(.98+sin(j*7)*.14);
    const rx=cr.x+cos(ang)*rad,rz=cr.z+sin(ang)*rad;
    stone(rx,terrainAt(rx,rz)+.45,rz,2.2+cr.p*.9,1.3+abs(sin(j))*.9,2.0+cr.p*.8,0x3c342e,j,ang);
   }
  }

  // Earthquake fault scarps
  for(const p of cracks)if(t>=p.start){
   box(p.x,terrainAt(p.x,p.z)+.18,p.z,6.8,.28,1.5,0x221719,0,-p.angle);
  }

  // Lava streams
  for(const p of lava){
   const hot=!p.cold&&p.age<6.5,ly=terrainAt(p.x,p.z);
   stone(p.x,ly+.55,p.z,4.2,1.1,4.2,hot?0xb82910:0x2b262c);
   if(hot)magma(p.x,ly+1.0,p.z,3.1,.52,3.1,sin(t*7+p.x)>.35?0xffd242:0xff5a14);
  }

  for(const e of events)if(e.k===2&&wi<fronts.length)drawCoastalBore(e,fronts[wi++]);else if(e.k!==2)drawEvent(e);

  for(const p of particles){
   if(p.smoke){
    const w=p.size*(1+p.age*.85)*min(1,(p.life-p.age)*1.4);
    smoke(p.x,p.y,p.z,w*1.75,p.color);
   }else magma(p.x,p.y,p.z,p.size,p.size,p.size,p.color,p.age*8);
  }

  if(overlay){
   for(const b of buildings){
    const col=b.fall>=0?0xff3b2f:b.fire>0?0xff7a22:b.hp<.999?0xffbe2e:b.wet?0x38baff:0x4ce09a;
    const gy=terrainAt(b.x0,b.z0);
    light(b.x0,b.fall>=0?gy+3:gy+b.h*1.45+2.5,b.z0,3.8,.38,3.8,col);
   }
   for(const cr of craters)putRing(cr.x,max(.5,terrainAt(cr.x,cr.z)+1.8),cr.z,cr.R*1.15,0xff5238,.8);
  }

  for(const b of batches.slice(staticCount))if(b.count){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
  seaMat.uniforms.clock.value=t;
  floodMat.uniforms.clock.value=t;
  renderer.render(scene,camera);
  observe();
  if(t>=noticeUntil){
   $('output').textContent=destroyed===TOTAL_BLDG?'광역 대도시 철거 완료 · 복구로 다시 시작하세요':modes[mode][2];
   noticeUntil=Infinity
  }
 }

 // ==========================================================================
 // 13. CAMERA POSE (FREE ORBIT + ORBITAL SPACE-TO-IMPACT CINEMATIC DIRECTOR!)
 // ==========================================================================
 let panX=-8,panZ=10,carry=0;
 const touches=new Map(),ray=new T.Raycaster(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0);
 let pinch=0,raf=0,last=performance.now(),disposed=false;

 function pose(){
  const offset=smallMotion?0:shake;
  if(activeCine){
   const e=activeCine.e,a=e.a,entry=e.entryT;
   const mp=meteorPos(e);
   const cutT=entry-.75;
   if(a<cutT){
    // PHASE 1 (Space Orbit): Camera looks slightly across the asteroid toward deep starry space & glowing blue Earth limb!
    // PHASE 2 (Atmospheric Plunge): Camera sweeps up-and-over as plasma ignites and megacity rushes upward!
    const frac=clamp(a/cutT,0,1);
    const camShake=smallMotion?0:pow(frac,2.0)*2.8;
    const sweep=frac*frac*(3-2*frac);
    const sideDist=20+frac*10;
    const cx=mp.x + sideDist*cos(.35+sweep*1.4) + camShake*sin(t*72);
    // Start slightly below asteroid looking across/up into starry space + Earth limb, then rise behind it for plunge!
    const cy=mp.y + (-7.5 + sweep*24) + camShake*cos(t*59);
    const cz=mp.z + sideDist*sin(.35+sweep*1.4) + (1-sweep)*10;
    camera.position.set(cx,cy,cz);
    camera.lookAt(
     mp.x + meteorDir.x*(2+sweep*22),
     mp.y + (2.5 - sweep*16),
     mp.z + meteorDir.z*(2+sweep*22)
    );
    camera.fov=50-frac*5;camera.updateProjectionMatrix();
    const spaceMix=clamp((mp.y-145)/190,0,1);
    skyMat.uniforms.space.value=spaceMix;
    scene.fog.near=320+spaceMix*900;scene.fog.far=1200+spaceMix*1400;
    const altKm=max(1,round(mp.y*.24));
    cineHudSpan.textContent=`ALT ${altKm} km · VEL 19.4 km/s · ${altKm>55?'지구 저궤도 접근':altKm>24?'대기권 상층 진입':'플라즈마 열권 돌파'}`;
   }else{
    // PHASE 3: Wide cinematic ground establishing shot watching the bolide slam into the metropolis!
    const u=clamp((a-cutT)/.6,0,1),sU=u*u*(3-2*u);
    const gy=max(0,terrainAt(e.x,e.z));
    const gx=e.x+148*sin(yaw),gyCam=gy+82,gz=e.z+148*cos(yaw);
    camera.position.set(
     gx+offset*1.8*sin(t*74),
     gyCam+offset*1.8*cos(t*51),
     gz
    );
    const lookY=a<entry?mp.y*(1-sU)+(gy+12)*sU:(gy+16);
    camera.lookAt(e.x,lookY,e.z);
    camera.fov=38;camera.updateProjectionMatrix();
    skyMat.uniforms.space.value=0;
    scene.fog.near=280;scene.fog.far=1050;
    cineHudSpan.textContent=a<entry?'충돌 임박 · IMPACT IMMINENT':`충돌 확인 · ${setting(0,e.p)} · 크레이터 굴착 중`;
   }
   camera.updateMatrixWorld();
   return;
  }

  skyMat.uniforms.space.value=0;
  const distance=310/min(1,camera.aspect*1.26)/zoom;
  scene.fog.near=distance+50;scene.fog.far=distance+640;
  camera.position.set(
   panX+distance*cos(pitch)*sin(yaw)+offset*1.6*sin(t*74),
   distance*sin(pitch)+offset*1.6*cos(t*51),
   panZ+distance*cos(pitch)*cos(yaw)
  );
  camera.lookAt(panX,4,panZ);camera.updateMatrixWorld()
 }

 function resize(){
  const w=max(1,canvas.clientWidth),h=max(1,canvas.clientHeight);
  touches.clear();
  camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setPixelRatio(min(window.hanpanDpr(2,devicePixelRatio),sqrt(2050000/(w*h))));
  renderer.setSize(w,h,false);pose();
  if(paused)drawWorld()
 }
 function pinchSize(){
  const [a,b]=touches.values();return max(1,hypot(a.x-b.x,a.y-b.y))
 }

 canvas.onpointerdown=e=>{
  if(paused||touches.size>=2)return;
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,drag:false,btn:e.button});
  if(touches.size===2){pinch=pinchSize();for(const p of touches.values())p.drag=true}
 };
 canvas.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(touches.size===2){
   if(activeCine)endCinematic();
   const len=pinchSize();zoom=clamp(zoom*len/pinch,.45,4.2);pinch=len;
   const scale=120/(min(canvas.clientWidth,canvas.clientHeight)*zoom);
   panX=clamp(panX-scale*(dx*cos(yaw)+dy*sin(yaw)),-220,220);
   panZ=clamp(panZ-scale*(dy*cos(yaw)-dx*sin(yaw)),-200,220)
  }else if(p.drag||hypot(p.x-p.sx,p.y-p.sy)>7){
   if(activeCine)endCinematic();
   p.drag=true;
   if(p.btn===2||e.shiftKey){
    const scale=190/(min(canvas.clientWidth,canvas.clientHeight)*zoom);
    panX=clamp(panX-scale*(dx*cos(yaw)+dy*sin(yaw)),-220,220);
    panZ=clamp(panZ-scale*(dy*cos(yaw)-dx*sin(yaw)),-200,220)
   }else{
    yaw-=dx*.0085;pitch=clamp(pitch+dy*.0055,.18,1.46)
   }
  }
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  const p=touches.get(e.pointerId);touches.delete(e.pointerId);
  if(!p||paused||p.drag||e.type!=='pointerup'||hypot(e.clientX-p.sx,e.clientY-p.sy)>7)return;
  // Tapping during orbital cinematic skips cleanly straight to ground impact view
  if(activeCine){
   const ev=activeCine.e;
   if(ev.a<ev.entryT-.55)ev.a=ev.entryT-.55;
   endCinematic();return
  }
  const b=canvas.getBoundingClientRect();
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
  // 1. Check standing buildings first
  const bounds=new T.Box3(),hit=new T.Vector3();let nearest=Infinity,target=null;
  for(const tower of buildings)if(tower.fall<0){
   const {x,z,w,d,h}=tower,gy=terrainAt(x,z);
   bounds.min.set(x-w/2,gy,z-d/2);bounds.max.set(x+w/2,gy+h*1.45+1,z+d/2);
   if(ray.ray.intersectBox(bounds,hit)&&hit.distanceTo(camera.position)<nearest){
    nearest=hit.distanceTo(camera.position);target=tower
   }
  }
  if(target){trigger(target.x,target.z,true);return}
  // 2. Raycast actual 3D terrain (outer mountains, foothills, eastern island!)
  const tHits=ray.intersectObject(terrain,false);
  if(tHits.length&&max(abs(tHits[0].point.x),abs(tHits[0].point.z))<295){
   trigger(clamp(tHits[0].point.x,-280,280),clamp(tHits[0].point.z,-280,280),true);return
  }
  // 3. Raycast open ocean plane anywhere up to distant horizon!
  if(ray.ray.intersectPlane(plane,point)&&max(abs(point.x),abs(point.z))<295){
   trigger(clamp(point.x,-280,280),clamp(point.z,-280,280),true);return
  }
  notify('지형이나 바다 영역을 탭하세요')
 };
 canvas.onwheel=e=>{e.preventDefault();if(activeCine)endCinematic();zoom=clamp(zoom*exp(-e.deltaY*.001),.45,4.2)};

 function select(i){
  mode=i;
  root.querySelectorAll('[data-power]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===mode)));
  button('config').textContent=setting(i,level)+' ⚙';
  notify(modes[i][2])
 }
 root.querySelectorAll('[data-power]').forEach((b,i)=>b.onclick=()=>select(i));
 button('light').onclick=()=>{lightMode=(lightMode+1)%3;lighting()};
 button('camera').onclick=()=>{endCinematic();yaw=.51;pitch=.54;zoom=1;panX=-8;panZ=10};
 button('slow').onclick=()=>{slow=!slow;button('slow').setAttribute('aria-pressed',String(slow));notify(slow?'슬로모션 · 0.3배':'기본 속도')};

 function resume(){
  if(disposed||document.hidden)return;
  dialog.close();paused=false;last=performance.now();
  if(!muted)audio?.resume().catch(()=>{})
 }
 function panel(type){
  touches.clear();paused=true;audio?.suspend().catch(()=>{});
  const pause=type==='pause',restore=type==='reset';
  $('dialog h2').textContent=pause?'일시정지':restore?'도시를 복구할까요?':'목록으로 돌아갈까요?';
  $('dialog p').innerHTML=pause
   ?'도전 기록 · 기기에 저장<br>'+badges.map((s,i)=>(medals&(1<<i)?'★ ':'☆ ')+s).join('<br>')
    +'<br><br>드래그 회전 · 두 손가락 확대/이동 · 낮/노을/밤 전환<br>도시, 외곽 산맥, 먼 바다 어디든 탭해 재난을 발생시킬 수 있습니다.'
   :'현재 지형 변형(크레이터·단층·화산)과 피해가 초기 상태로 복구됩니다.<br>달성한 도전 기록은 유지됩니다.';
  const row=$('dialog div');row.replaceChildren();
  function add(label,fn,primary=false){
   const b=document.createElement('button');b.textContent=label;b.onclick=fn;if(primary)b.className='primary';row.append(b);return b
  }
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
  if(!touches.size&&!activeCine&&!events.length&&!particles.length&&!buildings.some(b=>b.fall>=0&&b.fall<1)&&now-last<32)return;
  const dt=min(.08,max(0,(now-last)/1000))*(slow?.3:1);last=now;
  carry+=dt;while(carry>=.025){step(.025);carry-=.025}
  pose();drawWorld()
 }
 function dispose(){
  disposed=true;cancelAnimationFrame(raf);touches.clear();
  window.removeEventListener('resize',resize);window.removeEventListener('hanpanPause',background);
  document.removeEventListener('visibilitychange',background);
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
