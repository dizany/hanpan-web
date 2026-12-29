// Caldera – Coastal Metropolis Natural Disaster Simulator. All events use simulation seconds.
function startCaldera(view,exit){
 const T=window.THREE,{sin,cos,PI,hypot,abs,min,max,sqrt,exp,floor,round,atan2,pow}=Math,TAU=2*PI;
 const clamp=(x,a,b)=>min(b,max(a,x));
 // Deterministic simulation PRNG for physics repeatability; separate visual PRNG for effects.
 let simSeed=98161,fxSeed=44117;
 const simRnd=()=>((simSeed=Math.imul(simSeed,1664525)+1013904223>>>0)/4294967296);
 const rnd=(n=1)=>((fxSeed=Math.imul(fxSeed,1664525)+1013904223>>>0)/4294967296)*n;

 const modes=[
  ['운석','#ff9b4a','도시나 바다를 탭해 운석을 충돌시키세요 · 실제 3D 크레이터 형성','M3 20 10 5l1 6L24 1l-6 12 6-2L15 23A8 8 0 0 1 3 20M7 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  ['지진','#ffdc7a','진앙을 탭해 지각 단층 파열과 P·S파를 발생시키세요','M1 12h6l3-9 4 20 4-15 2 4h5M4 18h4m9 0h5'],
  ['쓰나미','#5ce6ff','탭한 지점을 향해 해수면 후퇴 후 다중 해일이 밀려옵니다','M2 21Q6 20 8 11C12-2 25 4 24 12Q17 6 16 14Q16 20 24 21ZM1 24h23'],
  ['화산','#ff6b57','분화 지점을 탭해 칼데라 융기·화쇄류·용암류를 생성하세요','M2 22 10 10h6l8 12ZM13 7V1M8 8 4 4m14 4 4-4M8 15l4-2 2 4 3-4']
 ];

 view.innerHTML=`<div id="caldera"><canvas aria-label="정밀 해안 대도시 자연재해 시뮬레이터"></canvas>
 <header><button data-a="exit">‹ 목록</button><b>해안 재난 시뮬레이터</b><button data-a="pause">일시정지</button></header>
 <div class="readout">
  <em class="phase">대기</em><em class="timer">T + 00.0 s</em>
  <strong>0동 붕괴 · 0동 손상</strong>
  <i></i>
  <span class="sub">구조 손실 0%　침수 0동</span>
  <span class="phys">에너지 대기 · 크레이터 0.0m</span>
  <svg class="seismo" viewBox="0 0 144 24" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="12" x2="144" y2="12" stroke="rgba(157,228,216,.22)" stroke-width="1"/><polyline fill="none" stroke="#7ee6d5" stroke-width="1.35" points="0,12 144,12"/></svg>
 </div>
 <aside><button data-a="report">피해 분석</button><button data-a="overlay" aria-pressed="false">피해 지도</button></aside>
 <footer><output aria-live="polite"></output><div class="tools">
 <button data-a="config">조건</button><button data-a="slow" aria-pressed="false">느리게</button><button data-a="light">노을</button>
 <button data-a="camera">시점 복귀</button><button data-a="reset">복구</button></div>
 <div class="powers">${modes.map(([name,color,,path],i)=>`<button data-power="${i}" style="--accent:${color}"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path d="${path}"/></svg>${name}</button>`).join('')}</div></footer>
 <dialog><h2></h2><p></p><div></div></dialog></div>`;

 const root=view.firstChild,$=q=>root.querySelector(q),canvas=$('canvas'),dialog=$('dialog');
 const seismoLine=$('.seismo polyline');
 const button=k=>$('[data-a="'+k+'"]');

 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,antialias:window.hanpanQuality!==0,alpha:false,powerPreference:'high-performance'})}
 catch{
  root.innerHTML='<div style="text-align:center;padding:24vh 20px">3D 도시를 열 수 없어요. WebGL을 지원하는 환경에서 다시 시도해 주세요.<br><br><button>목록으로</button></div>';
  $('button').onclick=exit;return ()=>{}
 }
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.08;
 renderer.shadowMap.enabled=window.hanpanQuality!==0;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.shadowMap.autoUpdate=false;

 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.4,920);
 const hemi=new T.HemisphereLight(0xdcebff,0x49535c,1.15);
 const sun=new T.DirectionalLight(0xfff1d6,2.8);
 const fill=new T.DirectionalLight(0x88b3d8,.55);
 fill.position.set(60,38,70);
 sun.castShadow=true;
 sun.shadow.mapSize.setScalar(window.hanpanQuality===2?2048:1024);
 Object.assign(sun.shadow.camera,{left:-82,right:82,top:82,bottom:-82,near:4,far:260});
 sun.shadow.camera.updateProjectionMatrix();
 sun.shadow.bias=-.00028;sun.shadow.normalBias=.06;
 sun.position.set(-78,108,-48);
 scene.add(hemi,sun,fill);

 // Procedural sky IBL environment map applied selectively to glass skyscrapers & metal
 let skyEnv=null;
 try{
  const pmrem=new T.PMREMGenerator(renderer);
  const envScene=new T.Scene();
  const envCv=document.createElement('canvas');envCv.width=128;envCv.height=64;
  const eg=envCv.getContext('2d');
  const gr=eg.createLinearGradient(0,0,0,64);
  gr.addColorStop(0,'#3b78b8');gr.addColorStop(.46,'#c8e2f4');gr.addColorStop(.52,'#7c8d96');gr.addColorStop(1,'#2c3842');
  eg.fillStyle=gr;eg.fillRect(0,0,128,64);
  eg.fillStyle='rgba(255,244,214,.9)';eg.beginPath();eg.arc(34,18,7,0,TAU);eg.fill();
  const envTex=new T.CanvasTexture(envCv);envTex.mapping=T.EquirectangularReflectionMapping;envTex.colorSpace=T.SRGBColorSpace;
  envScene.background=envTex;
  const envRT=pmrem.fromScene(envScene,0.04);
  skyEnv=envRT.texture;
  envTex.dispose();pmrem.dispose();
  resources.add(envRT);
 }catch{}

 const flare=new T.PointLight(0xff8c38,0,120,1.45);
 const boltLight=new T.PointLight(0xb2d8ff,0,105,1.5);
 scene.add(flare,boltLight);
 function radiate(x,y,z,power,color=0xff8c38){
  if(flare.intensity<power){flare.position.set(x,y,z);flare.color.setHex(color);flare.intensity=power}
 }

 const resources=new Set(),keep=o=>(resources.add(o),o);

 // Multiscale value noise field (deterministic)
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

 // Procedural sky dome with Rayleigh/Mie horizon, sun disc, ash turbidity and impact flash
 const skyMat=keep(new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{
   zenith:{value:new T.Color(0x285b96)},
   horizon:{value:new T.Color(0xb8d4e8)},
   groundCol:{value:new T.Color(0x465868)},
   sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},
   sunCol:{value:new T.Color(0xfff0cc)},
   ash:{value:0},flash:{value:0},night:{value:0}
  },
  vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vDir;
   uniform vec3 zenith,horizon,groundCol,sunDir,sunCol;
   uniform float ash,flash,night;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   void main(){
    vec3 d=normalize(vDir);
    float h=clamp(d.y,0.,1.);
    vec3 sky=mix(horizon,zenith,pow(h,.58));
    if(d.y<0.)sky=mix(horizon,groundCol,clamp(-d.y*4.,0.,1.));
    float s=max(0.,dot(d,sunDir));
    sky+=sunCol*(.22*pow(s,8.)+.65*pow(s,64.)+2.8*pow(s,900.))*(1.-night*.78);
    // Subtle high altitude cirrus clouds
    if(d.y>.04){
     vec2 uv=d.xz/(d.y+.18)*.9;
     float c=sin(uv.x*3.1+sin(uv.y*2.4))*cos(uv.y*2.7+sin(uv.x*1.8));
     sky=mix(sky,mix(horizon*1.12,sunCol,.25),smoothstep(.35,.92,c)*.24*(1.-night*.65)*smoothstep(.04,.3,d.y));
    }
    // Night stars
    if(night>.2&&d.y>.08){
     vec2 cell=floor(d.xz/(d.y+.2)*90.);
     float st=step(.993,hash(cell));
     sky+=vec3(.78,.86,1.)*st*night*smoothstep(.08,.35,d.y)*.8;
    }
    // Volcanic/impact ash haze darkens sky into dramatic soot amber
    vec3 ashSky=mix(vec3(.24,.18,.15),vec3(.09,.08,.09),pow(h,.65));
    sky=mix(sky,ashSky,clamp(ash,0.,.82));
    // Impact flash blinds the sky momentarily
    sky+=vec3(1.,.91,.74)*flash*1.4;
    gl_FragColor=vec4(sky,1.);
    #include <colorspace_fragment>
   }`
 }));
 const skyDome=new T.Mesh(keep(new T.SphereGeometry(440,32,20)),skyMat);
 scene.add(skyDome);

 // Shared tiled noise texture for water & smoke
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
 // 1. CONTINUOUS DEFORMABLE COASTAL TERRAIN (280x280, 192x192 grid)
 // ==========================================================================
 const WORLD=280,HALF=WORLD/2,SEG=192,STRIDE=SEG+1,STEP=WORLD/SEG;
 const terrainGeo=keep(new T.PlaneGeometry(WORLD,WORLD,SEG,SEG));
 terrainGeo.rotateX(-PI/2);
 const tPos=terrainGeo.attributes.position;
 const VCOUNT=tPos.count;
 const baseY=new Float32Array(VCOUNT),curY=new Float32Array(VCOUNT);

 // Natural coastal bay + peninsula harbour + north-west mountain range + eastern strait island
 function coastEdgeZ(x){
  return 28 + 6.5*sin(x*.052 + .35) - 9*exp(-pow((x-18)/20,2)) + 5*exp(-pow((x+30)/18,2))
 }
 function coastEdgeX(z){
  return 41 + 4.5*sin(z*.065 - .4) - 6*exp(-pow((z-12)/16,2))
 }
 function computeBaseHeight(x,z){
  const f1=fbm(x*.022+11,z*.022+23,5);
  const f2=fbm(x*.07+41,z*.07+7,3);
  const cz=coastEdgeZ(x),cx=coastEdgeX(z);
  // Signed distance inside mainland (positive = inland)
  const dz=cz-z,dx=cx-x;
  const smoothMin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)};
  const landDist=smoothMin(dz,dx,10);

  // Eastern island across the strait (connected by the grand cable-stayed bridge)
  const islDist=30 - hypot((x-96)*.78, (z-8)*.82) + (f1-.5)*14;

  // Sea bed & continental shelf
  let y=-3.8 + (f1-.45)*1.4;
  if(landDist>-10){
   const tCoast=clamp((landDist+8)/12,0,1);
   const shore=tCoast*tCoast*(3-2*tCoast);
   // Urban basin gently slopes upward from 1.05 at seawall to 2.2 inland
   const urbanY=1.05 + clamp((24-z)*.018,0,1.2) + clamp((-x)*.008,0,.6) + (f2-.5)*.22;
   y=y*(1-shore)+urbanY*shore;
  }
  // North & West foothills and coastal mountain range framing the metropolis
  const mtnNorth=clamp((-z-40)/34,0,1.6);
  const mtnWest=clamp((-x-50)/34,0,1.6);
  const mtnBack=hypot(mtnNorth,mtnWest);
  if(mtnBack>0){
   const ridge=pow(mtnBack,1.45)*(10 + f1*26 + (f2-.4)*5);
   y+=ridge*clamp((landDist+2)/14,0,1);
  }
  // Harbour southwest jetty tip
  const jetty=exp(-pow((x+36)/12,2)-pow((z-34)/7,2));
  if(jetty>.22)y=max(y,1.08);
  // Eastern island topography
  if(islDist>-6){
   const tI=clamp((islDist+6)/10,0,1),sI=tI*tI*(3-2*tI);
   const iy=1.1 + pow(clamp(islDist/22,0,1.2),1.25)*(7+f1*16);
   y=max(y, -3.5*(1-sI)+iy*sI);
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
  const e=1.5;
  return {gx:(terrainAt(x+e,z)-terrainAt(x-e,z))/(2*e),gz:(terrainAt(x,z+e)-terrainAt(x,z-e))/(2*e)}
 }

 // Fast partial-region normal recalculation after crater/fault/volcano deformation
 function updateTerrainRegion(ix0,ix1,iz0,iz1){
  const x0=max(1,ix0-1),x1=min(SEG-1,ix1+1),z0=max(1,iz0-1),z1=min(SEG-1,iz1+1);
  const norm=terrainGeo.attributes.normal;
  const twoStep=2*STEP;
  for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++){
   const i=iz*STRIDE+ix;
   const hl=curY[i-1],hr=curY[i+1],hu=curY[i-STRIDE],hd=curY[i+STRIDE];
   const nx=hl-hr,ny=twoStep,nz=hu-hd;
   const inv=1/sqrt(nx*nx+ny*ny+nz*nz);
   norm.setXYZ(i,nx*inv,ny*inv,nz*inv);
  }
  tPos.needsUpdate=true;norm.needsUpdate=true;
  renderer.shadowMap.needsUpdate=true;
 }

 // Dynamic city ground albedo + emissive magma/scorch maps
 const GSIZE=1024,ESIZE=512;
 const baseGroundCv=document.createElement('canvas');baseGroundCv.width=baseGroundCv.height=GSIZE;
 const liveGroundCv=document.createElement('canvas');liveGroundCv.width=liveGroundCv.height=GSIZE;
 const liveCtx=liveGroundCv.getContext('2d');
 const emCv=document.createElement('canvas');emCv.width=emCv.height=ESIZE;
 const emCtx=emCv.getContext('2d');

 const wxToG=x=>(x+HALF)/WORLD*GSIZE;
 const wzToG=z=>(z+HALF)/WORLD*GSIZE;
 const wxToE=x=>(x+HALF)/WORLD*ESIZE;
 const wzToE=z=>(z+HALF)/WORLD*ESIZE;

 // Define arterial road grid inside the coastal city
 const roadXs=[-48,-36,-24,-12,0,12,24,36];
 const roadZs=[-36,-24,-12,0,12,24];
 const isPark=(x,z)=>x>-24&&x<-12&&z>-12&&z<0;
 const isHarbour=(x,z)=>z>18&&x<-12 || x>28&&z>14;
 const isUrban=(x,z)=>{
  const h=computeBaseHeight(x,z);
  return h>.85&&h<3.4&&x>-53&&x<43&&z>-42&&z<34
 };

 // Paint detailed base ground map once
 (function buildBaseGround(){
  const g=baseGroundCv.getContext('2d');
  const im=g.createImageData(GSIZE,GSIZE);
  const d=im.data;
  for(let py=0;py<GSIZE;py++){
   const z=-HALF+(py+.5)/GSIZE*WORLD;
   for(let px=0;px<GSIZE;px++){
    const x=-HALF+(px+.5)/GSIZE*WORLD;
    const h=terrainAt(x,z);
    const n=noise2(x*.35+5,z*.35+9),n2=noise2(x*1.4,z*1.4);
    let r,gr,b;
    if(h<-.35){
     // Underwater seabed sand/silt
     r=42+n*22;gr=62+n*24;b=70+n*22;
    }else if(h<.78){
     // Beach sand & coastal rocks
     const t=clamp((h+.35)/1.13,0,1);
     r=148+t*46+(n-.5)*24;gr=138+t*38+(n-.5)*22;b=112+t*26+(n-.5)*18;
    }else if(h<3.3&&x>-54&&x<44&&z>-44&&z<36){
     // Urban concrete / district ground
     r=94+(n-.5)*14+(n2-.5)*10;gr=98+(n-.5)*14+(n2-.5)*10;b=100+(n-.5)*14+(n2-.5)*10;
     if(isHarbour(x,z)){r=108+(n-.5)*16;gr=106+(n-.5)*14;b=102+(n-.5)*14}
    }else{
     // Lush coastal hills & mountain forest / rock cliffs
     const slope=hypot(terrainGrad(x,z).gx,terrainGrad(x,z).gz);
     const rockMix=clamp((slope-.42)*2.1 + (h-18)*.045,0,1);
     const fr=46+n*26+(n2-.5)*12,fg=78+n*34+(n2-.5)*14,fb=44+n*18+(n2-.5)*10;
     const rr=96+n*28,rg=95+n*25,rb=92+n*22;
     r=fr*(1-rockMix)+rr*rockMix;gr=fg*(1-rockMix)+rg*rockMix;b=fb*(1-rockMix)+rb*rockMix;
    }
    const k=(py*GSIZE+px)*4;
    d[k]=clamp(r,0,255);d[k+1]=clamp(gr,0,255);d[k+2]=clamp(b,0,255);d[k+3]=255;
   }
  }
  g.putImageData(im,0,0);

  // Central Park grass, pond & footpaths
  const px0=wxToG(-23.2),pz0=wzToG(-11.2),pw=10.4/WORLD*GSIZE,ph=10.4/WORLD*GSIZE;
  g.fillStyle='#456e3a';g.fillRect(px0,pz0,pw,ph);
  g.strokeStyle='#b9b3a1';g.lineWidth=2;
  g.beginPath();g.moveTo(px0,pz0);g.lineTo(px0+pw,pz0+ph);g.moveTo(px0+pw,pz0);g.lineTo(px0,pz0+ph);g.stroke();
  g.fillStyle='#2b687c';g.beginPath();g.ellipse(px0+pw*.5,pz0+ph*.5,pw*.2,ph*.16,0,0,TAU);g.fill();

  // Coastal waterfront promenade & seawall concrete lip
  g.strokeStyle='#b6b4aa';g.lineWidth=3.5;
  g.beginPath();
  for(let x=-50;x<=40;x+=2){
   const z=coastEdgeZ(x)-.8;
   if(x===-50)g.moveTo(wxToG(x),wzToG(z));else g.lineTo(wxToG(x),wzToG(z));
  }
  g.stroke();

  // Draw crisp asphalt road network with lane markings & crosswalks
  const roadW=3.2/WORLD*GSIZE;
  g.lineCap='butt';
  // Asphalt base
  g.strokeStyle='#2f353b';g.lineWidth=roadW;
  for(const rx of roadXs){
   const zMax=min(28,coastEdgeZ(rx)-2.2);
   if(zMax<-34)continue;
   g.beginPath();g.moveTo(wxToG(rx),wzToG(-38));g.lineTo(wxToG(rx),wzToG(zMax));g.stroke();
  }
  for(const rz of roadZs){
   const xMax=min(38,coastEdgeX(rz)-2.2);
   if(xMax<-46)continue;
   g.beginPath();g.moveTo(wxToG(-50),wzToG(rz));g.lineTo(wxToG(xMax),wzToG(rz));g.stroke();
  }
  // Bridge approach avenue heading east
  g.beginPath();g.moveTo(wxToG(36),wzToG(12));g.lineTo(wxToG(44),wzToG(12));g.stroke();

  // Yellow center dashed lines
  g.strokeStyle='#d4b259';g.lineWidth=1.1;g.setLineDash([4,4]);
  for(const rx of roadXs){
   const zMax=min(28,coastEdgeZ(rx)-2.4);
   if(zMax<-34)continue;
   g.beginPath();g.moveTo(wxToG(rx),wzToG(-38));g.lineTo(wxToG(rx),wzToG(zMax));g.stroke();
  }
  for(const rz of roadZs){
   const xMax=min(38,coastEdgeX(rz)-2.4);
   if(xMax<-46)continue;
   g.beginPath();g.moveTo(wxToG(-50),wzToG(rz));g.lineTo(wxToG(xMax),wzToG(rz));g.stroke();
  }
  g.setLineDash([]);

  // Intersection crosswalk bars
  g.fillStyle='#c9cfd4';
  for(const rx of roadXs)for(const rz of roadZs){
   if(!isUrban(rx,rz))continue;
   const gx=wxToG(rx),gz=wzToG(rz);
   for(let j=-2;j<=2;j++){
    g.fillRect(gx+j*2.1-.6,gz-roadW*.66,1.1,2.2);
    g.fillRect(gx+j*2.1-.6,gz+roadW*.66-2.2,1.1,2.2);
    g.fillRect(gx-roadW*.66,gz+j*2.1-.6,2.2,1.1);
    g.fillRect(gx+roadW*.66-2.2,gz+j*2.1-.6,2.2,1.1);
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
  emissive:0xffffff,emissiveMap:emissiveTex,emissiveIntensity:1.6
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

 // Paint crater scorch, molten core and radial ejecta rays onto ground maps
 function paintCraterGround(cx,cz,R){
  const gx=wxToG(cx),gz=wzToG(cz),gr=R/WORLD*GSIZE;
  liveCtx.save();
  // Outer blast scorch halo
  const halo=liveCtx.createRadialGradient(gx,gz,gr*.3,gx,gz,gr*2.5);
  halo.addColorStop(0,'rgba(16,13,12,.96)');
  halo.addColorStop(.38,'rgba(32,26,22,.92)');
  halo.addColorStop(.68,'rgba(52,44,36,.58)');
  halo.addColorStop(1,'rgba(52,44,36,0)');
  liveCtx.fillStyle=halo;liveCtx.beginPath();liveCtx.arc(gx,gz,gr*2.5,0,TAU);liveCtx.fill();
  // Radial ejecta streaks
  for(let i=0;i<22;i++){
   const ang=i*TAU/22 + noise2(cx+i,cz-i)*.28;
   const len=gr*(1.4+noise2(i*3.1,cx)*.95);
   const g2=liveCtx.createLinearGradient(gx+cos(ang)*gr*.6,gz+sin(ang)*gr*.6,gx+cos(ang)*len,gz+sin(ang)*len);
   g2.addColorStop(0,'rgba(78,66,54,.75)');g2.addColorStop(1,'rgba(78,66,54,0)');
   liveCtx.strokeStyle=g2;liveCtx.lineWidth=max(1.5,gr*.16);
   liveCtx.beginPath();liveCtx.moveTo(gx+cos(ang)*gr*.6,gz+sin(ang)*gr*.6);
   liveCtx.lineTo(gx+cos(ang)*len,gz+sin(ang)*len);liveCtx.stroke();
  }
  // Rim rubble ring
  liveCtx.strokeStyle='rgba(92,82,70,.65)';liveCtx.lineWidth=max(2,gr*.22);
  liveCtx.beginPath();liveCtx.arc(gx,gz,gr*1.04,0,TAU);liveCtx.stroke();
  liveCtx.restore();
  groundTex.needsUpdate=true;

  // Molten incandescent crater floor on emissive map
  const ex=wxToE(cx),ez=wzToE(cz),er=R/WORLD*ESIZE;
  emCtx.save();
  const eg=emCtx.createRadialGradient(ex,ez,0,ex,ez,er*1.05);
  eg.addColorStop(0,'rgba(255,220,120,1)');
  eg.addColorStop(.35,'rgba(255,96,24,.9)');
  eg.addColorStop(.72,'rgba(145,28,8,.5)');
  eg.addColorStop(1,'rgba(0,0,0,0)');
  emCtx.fillStyle=eg;emCtx.beginPath();emCtx.arc(ex,ez,er*1.05,0,TAU);emCtx.fill();
  emCtx.restore();
  emissiveTex.needsUpdate=true;
 }

 function paintFaultSegment(x0,z0,x1,z1,width){
  liveCtx.save();
  liveCtx.strokeStyle='rgba(24,18,14,.92)';liveCtx.lineWidth=max(2.2,width/WORLD*GSIZE);
  liveCtx.beginPath();liveCtx.moveTo(wxToG(x0),wzToG(z0));liveCtx.lineTo(wxToG(x1),wzToG(z1));liveCtx.stroke();
  liveCtx.strokeStyle='rgba(116,102,86,.45)';liveCtx.lineWidth=max(4.5,width*2.4/WORLD*GSIZE);
  liveCtx.beginPath();liveCtx.moveTo(wxToG(x0),wzToG(z0));liveCtx.lineTo(wxToG(x1),wzToG(z1));liveCtx.stroke();
  liveCtx.restore();
  groundTex.needsUpdate=true;
 }

 function paintVolcanoGround(cx,cz,R){
  const gx=wxToG(cx),gz=wzToG(cz),gr=R/WORLD*GSIZE;
  liveCtx.save();
  const vg=liveCtx.createRadialGradient(gx,gz,gr*.15,gx,gz,gr*1.8);
  vg.addColorStop(0,'rgba(36,24,22,.96)');
  vg.addColorStop(.5,'rgba(44,38,36,.88)');
  vg.addColorStop(.82,'rgba(64,58,54,.48)');
  vg.addColorStop(1,'rgba(64,58,54,0)');
  liveCtx.fillStyle=vg;liveCtx.beginPath();liveCtx.arc(gx,gz,gr*1.8,0,TAU);liveCtx.fill();
  liveCtx.restore();
  groundTex.needsUpdate=true;

  const ex=wxToE(cx),ez=wzToE(cz),er=R/WORLD*ESIZE;
  emCtx.save();
  const eg=emCtx.createRadialGradient(ex,ez,0,ex,ez,er*.58);
  eg.addColorStop(0,'rgba(255,200,85,1)');
  eg.addColorStop(.5,'rgba(255,72,18,.88)');
  eg.addColorStop(1,'rgba(0,0,0,0)');
  emCtx.fillStyle=eg;emCtx.beginPath();emCtx.arc(ex,ez,er*.58,0,TAU);emCtx.fill();
  emCtx.restore();
  emissiveTex.needsUpdate=true;
 }

 // Slowly cool down ground emissive glow over time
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
 // 2. REALISTIC OCEAN SHADER + CONTINUOUS 3D FLOOD WATER MESH
 // ==========================================================================
 // Encode terrain height into a 128x128 DataTexture for realistic coastal foam & shallow turquoise shading
 const DEPTH_N=128,depthData=new Uint8Array(DEPTH_N*DEPTH_N*4);
 const depthTex=keep(new T.DataTexture(depthData,DEPTH_N,DEPTH_N,T.RGBAFormat));
 depthTex.minFilter=depthTex.magFilter=T.LinearFilter;
 function refreshOceanDepthMap(){
  for(let j=0;j<DEPTH_N;j++){
   const z=-HALF+(j+.5)/DEPTH_N*WORLD;
   for(let i=0;i<DEPTH_N;i++){
    const x=-HALF+(i+.5)/DEPTH_N*WORLD;
    const h=terrainAt(x,z);
    // R = normalized height [-5..5] -> [0..255]
    const k=(j*DEPTH_N+i)*4;
    depthData[k]=clamp(round((h+5)/10*255),0,255);
    depthData[k+1]=depthData[k+2]=0;depthData[k+3]=255;
   }
  }
  depthTex.needsUpdate=true;
 }
 refreshOceanDepthMap();

 const seaMat=keep(new T.ShaderMaterial({
  uniforms:{
   clock:{value:0},
   deep:{value:new T.Color(0x0b2a42)},
   shore:{value:new T.Color(0x236875)},
   skyCol:{value:new T.Color(0x9dc3dc)},
   sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},
   sunCol:{value:new T.Color(0xffe8c2)},
   waves:{value:detail},
   depthMap:{value:depthTex},
   drawback:{value:0},
   ash:{value:0}
  },
  vertexShader:`varying vec3 vWorld;
   uniform float clock,drawback;
   void main(){
    vec3 pos=position;
    vec4 wp=modelMatrix*vec4(pos,1.);
    float swell=sin(wp.x*.055+clock*1.1)*.08+cos(wp.z*.07-clock*.9)*.07;
    wp.y+=swell-drawback;
    vWorld=wp.xyz;
    gl_Position=projectionMatrix*viewMatrix*wp;
   }`,
  fragmentShader:`varying vec3 vWorld;
   uniform sampler2D waves,depthMap;
   uniform float clock,ash;
   uniform vec3 deep,shore,skyCol,sunDir,sunCol;
   void main(){
    vec2 q=vWorld.xz;
    vec2 duv=clamp((q+140.)/280.,0.,1.);
    float bedH=texture2D(depthMap,duv).r*10.-5.;
    float waterD=max(0.,vWorld.y-bedH);
    float t=clock*.014;
    vec3 a=texture2D(waves,q*vec2(.014,.022)+vec2(t,t*.6)).rgb;
    vec3 b=texture2D(waves,q.yx*vec2(.038,.026)-vec2(t*1.2,t*.5)).rgb;
    vec3 c=texture2D(waves,q*vec2(.085,.075)+vec2(-t*.7,t*1.1)).rgb;
    vec2 n=(a.rg+b.gr-1.)*.22+(c.rg-.5)*.1;
    vec3 normal=normalize(vec3(n.x,1.,n.y));
    vec3 eye=normalize(cameraPosition-vWorld);
    float fresnel=pow(1.-max(0.,dot(normal,eye)),3.6);
    float spec=max(0.,dot(reflect(-eye,normal),sunDir));
    float shallow=1.-smoothstep(0.,4.2,waterD);
    vec3 col=mix(deep,shore,shallow*(.75+.25*a.r));
    col=mix(col,skyCol*.95,fresnel*.72);
    col+=sunCol*(.38*pow(spec,42.)+1.85*pow(spec,240.))*(1.-ash*.7);
    // Shoreline breaking surf & crater flooding foam
    float surf=smoothstep(.85,.04,waterD)*(.48+.52*sin(waterD*9.-clock*3.4+a.r*5.));
    col=mix(col,vec3(.88,.94,.96),clamp(surf*(.45+.4*b.g),0.,.85));
    // Distance horizon fog blend
    float dist=length(q);
    vec3 fogC=mix(skyCol,vec3(.22,.19,.18),ash*.75);
    col=mix(col,fogC,smoothstep(140.,380.,dist));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 const water=new T.Mesh(keep(new T.PlaneGeometry(980,980,72,72)),seaMat);
 water.rotation.x=-PI/2;water.position.y=0;scene.add(water);

 // Continuous 3D Dynamic Flood Mesh (replaces blocky cube flooding!)
 const FN=76,F_MIN=-76,F_MAX=76,F_SPAN=F_MAX-F_MIN,F_CELL=F_SPAN/(FN-1);
 const waterDepth=new Float32Array(FN*FN),nextDepth=new Float32Array(FN*FN);
 const permeability=new Float32Array(FN*FN).fill(1);
 const floodGeo=keep(new T.PlaneGeometry(F_SPAN,F_SPAN,FN-1,FN-1));
 floodGeo.rotateX(-PI/2);
 const fPos=floodGeo.attributes.position;
 const fDepthAttr=new T.BufferAttribute(new Float32Array(FN*FN),1);
 floodGeo.setAttribute('aDepth',fDepthAttr);
 const floodMat=keep(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{clock:{value:0},waves:{value:detail},sunDir:{value:new T.Vector3(-.52,.66,-.32).normalize()},skyCol:{value:new T.Color(0x9dc3dc)}},
  vertexShader:`attribute float aDepth;varying float vDepth;varying vec3 vW;
   void main(){vDepth=aDepth;vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`,
  fragmentShader:`varying float vDepth;varying vec3 vW;
   uniform sampler2D waves;uniform float clock;uniform vec3 sunDir,skyCol;
   void main(){
    if(vDepth<.05)discard;
    vec2 uv1=vW.xz*.038+vec2(clock*.055,-clock*.035);
    vec2 uv2=vW.xz*.09-vec2(clock*.04,clock*.06);
    vec3 w1=texture2D(waves,uv1).rgb;
    vec3 w2=texture2D(waves,uv2).rgb;
    float edge=smoothstep(.05,.34,vDepth);
    vec3 shallowCol=vec3(.18,.28,.30);
    vec3 deepCol=vec3(.06,.17,.24);
    vec3 col=mix(shallowCol,deepCol,clamp(vDepth*.42,0.,1.));
    vec3 eye=normalize(cameraPosition-vW);
    vec3 n=normalize(vec3((w1.r-.5)*.28,(1.),(w2.g-.5)*.28));
    float fres=pow(1.-max(0.,dot(n,eye)),3.);
    col=mix(col,skyCol*.55,fres*.48);
    float spec=pow(max(0.,dot(reflect(-eye,n),sunDir)),48.);
    col+=vec3(.9,.95,1.)*spec*.45;
    // Foam streaks only along leading edge & turbulent eddies
    float foam=(1.-edge)*.72+smoothstep(.74,.96,w1.g*w2.r*1.6)*.42;
    col=mix(col,vec3(.82,.88,.90),clamp(foam,0.,.78));
    gl_FragColor=vec4(col,clamp(.64+vDepth*.22,0.,.92)*edge);
    #include <colorspace_fragment>
   }`
 }));
 const floodMesh=new T.Mesh(floodGeo,floodMat);
 floodMesh.visible=false;floodMesh.frustumCulled=false;scene.add(floodMesh);

 // ==========================================================================
 // 3. INSTANCED BATCHES & HIGH-DETAIL PROCEDURAL PBR BUILDING MATERIALS
 // ==========================================================================
 const cube=keep(new T.BoxGeometry()),rock=keep(new T.DodecahedronGeometry(.5,0));
 const canopy=keep(new T.IcosahedronGeometry(.55,0));
 const cyl=keep(new T.CylinderGeometry(.5,.5,1,16));
 const cone=keep(new T.ConeGeometry(.5,1,8));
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

 // 4 PBR Architectural facade materials with fine high-density window grids & realistic night lighting
 const wallMats=[];
 function createFacadeBatch(style){
  const colTex=texture(512,512,g=>{
   const cols=style===0?14:style===1?10:style===2?8:6;
   const rows=style===3?4:6,pw=512/cols,ph=512/rows;
   g.fillStyle=['#4c6273','#d8d2c7','#bcb4a6','#6e777e'][style];
   g.fillRect(0,0,512,512);
   for(let r=0;r<rows;r++){
    const y=r*ph;
    // Spandrel / concrete floor slab band
    g.fillStyle=['#2d4152','#9c968c','#8e867a','#4e565e'][style];
    g.fillRect(0,y+ph-10,512,10);
    for(let c=0;c<cols;c++){
     const x=c*pw;
     const pad=style===0?2.5:style===1?6:style===2?5:7;
     const wh=style===3?ph*.46:ph*.72;
     const wy=style===3?y+14:y+8;
     const grad=g.createLinearGradient(0,wy,0,wy+wh);
     if(style===0){
      // Bright sky-reflecting modern curtain-wall glass
      grad.addColorStop(0,'#c6e2f5');grad.addColorStop(.45,'#6b9ab8');grad.addColorStop(1,'#325068');
     }else if(style===1){
      grad.addColorStop(0,'#a6bfd1');grad.addColorStop(.55,'#4c667a');grad.addColorStop(1,'#273847');
     }else if(style===2){
      grad.addColorStop(0,'#9ab4c4');grad.addColorStop(.65,'#405666');grad.addColorStop(1,'#25333d');
     }else{
      grad.addColorStop(0,'#718491');grad.addColorStop(1,'#38454f');
     }
     g.fillStyle='#24313d';g.fillRect(x+pad-1.5,wy-1.5,pw-pad*2+3,wh+3);
     g.fillStyle=grad;g.fillRect(x+pad,wy,pw-pad*2,wh);
     // Subtle interior curtain/reflection variation
     if((c*7+r*13+style)%5===0){
      g.fillStyle='rgba(235,248,255,.26)';g.fillRect(x+pad+1,wy+1,pw-pad*2-2,wh*.45);
     }
     if(style===2){
      g.fillStyle='#d2cbc0';g.fillRect(x+2,wy+wh-14,pw-4,14);
      g.fillStyle='#ece6da';g.fillRect(x+2,wy+wh-14,pw-4,3);
     }
    }
   }
  });
  const emTex=texture(512,512,g=>{
   g.fillStyle='#000';g.fillRect(0,0,512,512);
   const cols=style===0?14:style===1?10:style===2?8:6;
   const rows=style===3?4:6,pw=512/cols,ph=512/rows;
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const hVal=((c*29+r*47+style*19)^(c*7+r*11))&31;
    // Realistic ~25% lit occupancy with varied warm/cool office color temperatures
    if(hVal>7)continue;
    const pad=style===0?3.5:style===1?7:6;
    const wy=r*ph+10,wh=style===3?ph*.4:ph*.64;
    g.fillStyle=hVal<3?'#ffdca0':hVal<5?'#ffb868':hVal<7?'#fff0d4':'#c8e6ff';
    g.fillRect(c*pw+pad,wy,pw-pad*2,wh);
   }
  });
  const mat=keep(new T.MeshStandardMaterial({
   map:colTex,emissiveMap:emTex,emissive:0xffffff,emissiveIntensity:0,
   envMap:style===0?skyEnv:null,envMapIntensity:style===0?.95:0,
   roughness:style===0?.26:style===1?.64:style===2?.76:.52,
   metalness:style===0?.3:style===1?.1:style===2?.04:.3
  }));
  wallMats.push(mat);
  return batch(cube,mat,style===0?1600:1300)
 }

 // Static environment batches (natural foliage canopies, piers, truss cranes, bridge towers/cables)
 const staticBox=batch(cube,matte,3600);
 const staticMetal=batch(cube,metal,1800);
 const staticTree=batch(canopy,matte,1600,false);
 const staticTrunk=batch(cyl,matte,700,false);
 const staticCount=batches.length;

 // Dynamic per-frame batches
 const walls=[0,1,2,3].map(createFacadeBatch);
 const tankBatch=batch(cyl,metal,90);
 const box=batch(cube,matte,4600);
 const metalDyn=batch(cube,metal,900);
 const stone=batch(rock,matte,1200);
 const light=batch(cube,bright,1800,false);
 const magma=batch(rock,bright,1600,false);

 // Volumetric billow smoke & additive thermal glow sprites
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
   // Top-lit volumetric shading inside cloud puff
   const shade=clamp(128 + 95*n - dy*48, 28, 255);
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
 const smoke=sprite(billowMap,false,900),glow=sprite(glowMap,true,420);

 // 3D Shockwave & Wilson Condensation Dome Pool (custom Fresnel hemisphere shader)
 const domeGeo=keep(new T.SphereGeometry(1,36,18,0,TAU,0,PI*.52));
 const shockDomes=Array.from({length:6},()=>{
  const mat=keep(new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{col:{value:new T.Color(0xfff1dc)},alpha:{value:0}},
   vertexShader:`varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec3 vN,vV;uniform vec3 col;uniform float alpha;
    void main(){
     float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2);
     gl_FragColor=vec4(col,clamp((.12+f*1.1)*alpha,0.,.95));
    }`
  }));
  const m=new T.Mesh(domeGeo,mat);m.visible=false;m.frustumCulled=false;scene.add(m);return m
 });

 // Ground overpressure / shockwave ring pool
 const ringGeo=keep(new T.RingGeometry(.86,1,64));ringGeo.rotateX(-PI/2);
 const shockRings=Array.from({length:12},()=>{
  const mat=keep(new T.MeshBasicMaterial({color:0xffd8a8,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}));
  const m=new T.Mesh(ringGeo,mat);m.visible=false;m.frustumCulled=false;scene.add(m);return m
 });

 // ==========================================================================
 // 4. BUILD COASTAL METROPOLIS (220+ BUILDINGS, GRAND BRIDGE, HARBOUR, PARK, SHIPS)
 // ==========================================================================
 const buildings=[],bridgeSpans=[],cars=[],ships=[],events=[],particles=[],craters=[],cracks=[],lava=[],volcanoes=[];
 let cSeed=3317;
 const cityRnd=()=>((cSeed=cSeed*16807%2147483647)/2147483647);

 // Place ~220 diverse buildings across urban blocks & eastern strait island
 for(let bx=-54;bx<=36;bx+=12)for(let bz=-42;bz<=24;bz+=12){
  const cx=bx+6,cz=bz+6;
  if(isPark(cx,cz))continue;
  const distCBD=hypot(cx-2,cz+4);
  const harbour=isHarbour(cx,cz);
  // Landmark skyscraper + surrounding mid-rise podium buildings in CBD
  if(distCBD<15&&cityRnd()<.28&&isUrban(cx,cz)){
   const h=15+floor(cityRnd()*11);
   const w=4.6+cityRnd()*1.2,d=4.6+cityRnd()*1.2;
   const col=[0xc6d8e6,0xdde6ee,0xb6cad8,0xd4cfc5][floor(cityRnd()*4)];
   buildings.push({x:cx,z:cz,x0:cx,z0:cz,w,d,h,col,style:0,landmark:true,tank:false});
   // Add 2 flanking mid-rise towers on opposite corners
   for(const s of [-1,1]){
    const fx=cx+s*3.4,fz=cz-s*3.2;
    if(isUrban(fx,fz))buildings.push({x:fx,z:fz,x0:fx,z0:fz,w:2.3,d:2.3,h:5+floor(cityRnd()*5),col:0xcfd6dc,style:1,landmark:false,tank:false});
   }
   continue;
  }
  const offsets=distCBD<26?[-3.1,0,3.1]:[-2.6,2.6];
  for(const ox of offsets)for(const oz of [-2.6,2.6]){
   if(offsets.length===3&&ox===0&&cityRnd()<.45)continue;
   const X=cx+ox+(cityRnd()-.5)*.35,Z=cz+oz+(cityRnd()-.5)*.35;
   if(!isUrban(X,Z))continue;
   if(terrainAt(X,Z)<.88)continue;
   if(harbour){
    if(cityRnd()<.3){
     // Cylindrical oil/LNG storage tank (explodes violently when destroyed!)
     buildings.push({x:X,z:Z,x0:X,z0:Z,w:2.5+cityRnd()*.6,d:2.5,h:2+floor(cityRnd()*2),col:0xe4e6e4,style:3,landmark:false,tank:true});
    }else{
     // Industrial warehouse
     buildings.push({x:X,z:Z,x0:X,z0:Z,w:2.9+cityRnd()*.7,d:2.4+cityRnd()*.7,h:2+floor(cityRnd()*2),col:[0x9ea5aa,0xb8b0a4,0x8594a0][floor(cityRnd()*3)],style:3,landmark:false,tank:false});
    }
    continue;
   }
   const cbdBoost=max(0,30-distCBD)*.34;
   const h=clamp(floor(2+cityRnd()*5+cbdBoost),2,20);
   const w=offsets.length===3?(2.1+cityRnd()*.55):(2.5+cityRnd()*1.05);
   const d=2.4+cityRnd()*.95;
   const style=h>=9?0:(distCBD<24?(cityRnd()<.55?0:1):(cityRnd()<.6?2:1));
   const palettes=[
    [0xc8dae8,0xb8ccd8,0xdce4ea,0xa9bed0],
    [0xdad4c8,0xc7bfb2,0xb8bec2,0xd3c7b8],
    [0xd8d0c4,0xcbc0b0,0xbfb7ab,0xd4c8b8],
    [0x9aa4aa,0xb0aba2]
   ];
   const pal=palettes[style];
   const col=pal[floor(cityRnd()*pal.length)];
   buildings.push({x:X,z:Z,x0:X,z0:Z,w,d,h,col,style,landmark:false,tank:false});
  }
 }
 // Waterfront town across the eastern cable-stayed bridge
 for(let ix=78;ix<=96;ix+=4.5)for(let iz=0;iz<=22;iz+=4.5){
  const X=ix+(cityRnd()-.5)*.6,Z=iz+(cityRnd()-.5)*.6;
  const hy=terrainAt(X,Z);
  if(hy>1.1&&hy<7.5&&cityRnd()<.65){
   const h=2+floor(cityRnd()*5);
   buildings.push({x:X,z:Z,x0:X,z0:Z,w:2.4+cityRnd()*.7,d:2.4+cityRnd()*.7,h,col:[0xdad2c4,0xc8d2da,0xd2c8ba][floor(cityRnd()*3)],style:h>4?1:2,landmark:false,tank:false});
  }
 }
 const TOTAL_BLDG=buildings.length;

 // Compute flood permeability grid based on building footprints
 for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){
  const x=F_MIN+i*F_CELL,z=F_MIN+j*F_CELL;
  if(buildings.some(b=>abs(b.x0-x)<b.w*.55&&abs(b.z0-z)<b.d*.55))permeability[j*FN+i]=.22;
 }

 // Static environment: Grand Eastern Cable-Stayed Bay Bridge (x=38..84, z=12)
 for(const px of [52,70]){
  // Twin H-shaped bridge pylons
  for(const sz of [-2.4,2.4]){
   staticBox(px,7,12+sz,1.1,20,1.1,0xd8dce0);
   staticBox(px,-1.5,12+sz,1.9,5,1.9,0x8c9298);
  }
  staticBox(px,15.5,12,1,1.1,5.6,0xd8dce0);
  staticBox(px,5.2,12,1,.8,5.6,0xd8dce0);
  // Diagonal stay cables
  for(let k=1;k<=5;k++){
   const len=hypot(k*2.9,10.5-k*.7),ang=atan2(10.5-k*.7,k*2.9);
   for(const s of [-1,1])for(const sz of [-2.1,2.1]){
    staticMetal(px+s*k*1.45,10.2-k*.35,12+sz,len,.11,.11,0xcad2d8,0,0,s*(ang-PI/2)*0 + (s>0?-ang:ang));
   }
  }
 }
 // Destructible bridge road deck spans
 for(let sx=40;sx<=82;sx+=6){
  bridgeSpans.push({x:sx,z:12,x0:sx,y0:5.5,hp:1,fall:-1});
 }

 // Harbour piers, detailed truss gantry cranes, container stacks, curved breakwaters & lighthouses
 for(let i=0;i<5;i++){
  const px=-36+i*14,pz=coastEdgeZ(px)+2.2;
  staticBox(px,.5,pz,4.6,2.2,9.8,0x8a8d8e);
  // Detailed 4-leg port gantry crane with upper boom, cabin & spreader cables
  if(i<4){
   for(const sx of [-1.45,1.45])for(const sz of [-2.4,0.8]){
    staticMetal(px+sx,4.3,pz+sz,.26,7.0,.26,0xc8432b);
   }
   // Horizontal portal tie-beams & top A-frame tower
   staticMetal(px,5.8,pz-.8,3.1,.28,3.4,0xb83a24);
   staticMetal(px,7.7,pz-.8,3.2,.32,.35,0xd44b32);
   for(const sx of [-1.2,1.2])staticMetal(px+sx,9.2,pz-.8,.22,2.8,.22,0xc8432b);
   // Slender twin crane booms extending over the water
   for(const sx of [-.65,.65])staticMetal(px+sx,7.6,pz+2.0,.22,.32,9.2,0xd94f34);
   staticMetal(px,7.8,pz+5.8,1.5,.22,.22,0xd94f34);
   // Tension backstay rods from A-frame apex to boom tips
   for(const sx of [-.65,.65]){
    staticMetal(px+sx,9.1,pz+2.2,.08,.08,6.6,0xe2d9cc,.42,0,0);
    staticMetal(px+sx,9.1,pz-2.6,.08,.08,4.0,0xe2d9cc,-.62,0,0);
   }
   // Operator trolley cabin & suspended container
   staticBox(px,7.0,pz+3.1,1.1,.68,1.2,0xe6ebef);
   staticBox(px,4.1,pz+3.1,2.0,.88,.95,[0x2e5e80,0xc48b2c,0xa8382b,0x356c54][i]);
  }
 }
 // Shipping containers along south-west harbour yard
 for(let j=0;j<42;j++){
  const cx=-44+(j%14)*2.55,cz=22.5+floor(j/14)*1.4;
  const hy=terrainAt(cx,cz);
  if(hy>.85)staticBox(cx,hy+.55,cz,2.2,1.1,1,[0xa8382b,0x2e5e80,0xc48b2c,0x356c54,0x7d848c][j%5]);
 }
 // Curved outer harbour breakwaters + twin beacons
 for(const side of [-1,1]){
  for(let j=0;j<16;j++){
   const bx=side*(36-j*1.45),bz=42+j*.75*side*.3+sin(j*.25)*3;
   staticBox(bx,.45,bz,2.4,2.6,1.9,0x6e787b,0,.22*side);
  }
  const lx=side*16,lz=46;
  for(let k=0;k<6;k++)staticBox(lx,k*1.05+.5,lz,2.2-k*.18,1.05,2.2-k*.18,k%2?0xd9442e:0xf5f2eb);
  staticMetal(lx,6.9,lz,1.6,.8,1.6,0x233845);
 }

 // Central park trees + organic lush surrounding mountain forest canopies
 for(let i=0;i<38;i++){
  const tx=-23+cityRnd()*10,tz=-11+cityRnd()*10;
  if(hypot(tx+18,tz+6)<2.3)continue;
  const ty=terrainAt(tx,tz);
  staticTrunk(tx,ty+.45,tz,.18,.9,.18,0x584030);
  staticTree(tx,ty+1.35,tz,1.6,1.3,1.5,i%3?0x325e34:0x4a753d,0,i);
 }
 // Organic clustered mountain forest groves seated snugly into slopes
 for(let i=0;i<520;i++){
  const idx=floor(nSample()*VCOUNT);
  const y=baseY[idx];
  if(y<3.4||y>22)continue;
  const ix=idx%STRIDE,iz=floor(idx/STRIDE);
  const gx=-HALF+ix*STEP,gz=-HALF+iz*STEP;
  if(isUrban(gx,gz))continue;
  for(let k=0;k<3;k++){
   const tx=gx+(nSample()-.5)*4.2,tz=gz+(nSample()-.5)*4.2;
   const ty=terrainAt(tx,tz);
   if(ty<3.0||isUrban(tx,tz))continue;
   const r=2.1+nSample()*2.4;
   const col=[0x2c4a2e,0x345534,0x3d5e37,0x27422a,0x446238][((i+k)%5)];
   staticTree(tx,ty+r*.18,tz,r*1.45,r*.78,r*1.35,col,nSample()*.25,nSample()*TAU);
  }
 }

 // 88 Vehicles driving along the arterial roads
 for(let i=0;i<88;i++){
  const cross=i%2===0;
  const s=i%4<2?1:-1;
  const lane=(cross?roadZs[i%roadZs.length]:roadXs[i%roadXs.length])+s*.65;
  cars.push({s,lane,start:-38+cityRnd()*68,cross,col:[0xe5eef6,0xd94538,0xf2b938,0x3c8cb8,0x383e46,0x73848f][i%6]});
 }
 // 6 Cargo vessels & harbour ferries cruising the bay
 for(let i=0;i<6;i++){
  ships.push({x:-55+i*24,z:52+i*5.5,dir:i%2?1:-1,spd:1.6+i*.35,len:7.5+(i%3)*3.5,col:[0xb53c2e,0x274c6b,0x3a6e5b][i%3]});
 }

 // ==========================================================================
 // 5. LIGHTING MODES (DAY / SUNSET / NIGHT) & SIMULATION STATE
 // ==========================================================================
 let lightMode=0; // 0=Day, 1=Sunset, 2=Night
 let ashHaze=0,skyFlash=0,seaDrawback=0;

 const LIGHT_PRESETS=[
  {label:'노을',zenith:0x2b6cb0,horizon:0xc5dff2,ground:0x5a6e7c,fog:0xbdd8ec,deep:0x0c304c,shore:0x257482,
   sunPos:[-82,114,-44],sunCol:0xfff4df,sunInt:3.1,hemiSky:0xe0f0ff,hemiGnd:0x606b74,hemiInt:1.35,emissive:0,exp:1.12,night:0},
  {label:'밤',zenith:0x262a52,horizon:0xeb9260,ground:0x403138,fog:0xcd866c,deep:0x172438,shore:0x555259,
   sunPos:[-96,26,-56],sunCol:0xff8f48,sunInt:2.8,hemiSky:0xbf9dc8,hemiGnd:0x4e3e44,hemiInt:1.0,emissive:.42,exp:1.06,night:.12},
  {label:'낮',zenith:0x060b18,horizon:0x16243b,ground:0x090d14,fog:0x121f34,deep:0x051120,shore:0x0f2536,
   sunPos:[62,72,58],sunCol:0x8fb4e8,sunInt:.9,hemiSky:0x2c4368,hemiGnd:0x18202c,hemiInt:.62,emissive:1.15,exp:1.04,night:1}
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
  scene.fog=new T.Fog(L.fog,135,430);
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

 let t=0,paused=false,slow=false,mode=0,zoom=1,yaw=.51,pitch=.58,shake=0,noticeUntil=0;
 let destroyed=0,used=0,shown='',audio,noise,muted=false;
 let maxCraterDepth=0,lastEnergyText='대기';
 const seismoBuf=new Float32Array(72);

 const smallMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const badges=['네 재난 모두 사용','재난 3개 겹치기','용암을 파도로 식히기','도시 전체 철거'];
 const key='hanpan.caldera.medals';
 let medals=Number(localStorage.getItem(key))&15;

 // Physical scenario parameters (game approximation scaled by level p in [0.6 .. 2.0])
 const scaleNames=[
  ['충돌체 직경','m',35],
  ['지진 규모','',7.0],
  ['입사 파고','m',10],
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
  const diam=35*pow(p,1.15);
  const mass=(4/3)*PI*pow(diam/2,3)*3000;
  const mt=(0.5*mass*19000*19000)/4.184e15;
  return mt>=1?mt.toFixed(1)+' MT':round(mt*1000)+' kt'
 }
 function setting(k,p){
  const [,unit,v]=scaleNames[k];
  if(k===0)return round(35*pow(p,1.15))+'m · '+formatEnergy(p);
  if(k===1)return 'Mw '+(v+1.8*Math.log2(p)).toFixed(1);
  if(k===2)return round(v*pow(p,1.15))+unit;
  return 'VEI '+clamp(round(3.5+1.8*Math.log2(p)),2,6)+' ('+round(v*p)+'%)'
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
  p.innerHTML=`<label>${modes[k][0]} · ${scaleNames[k][0]} <b id="scaleValue"></b><input type="range" min="60" max="200" step="10" value="${round(level*100)}"></label>
   <label><input type="checkbox" ${retrofit?'checked':''}> 내진·구조 보강 · 건물 내력 35% 증가</label>
   <small>강도를 160~200%로 높이면 초대형 크레이터·대지진·초대형 해일을 재현합니다.</small>
   <small>가상 해안 대도시(${TOTAL_BLDG}동) · 실시간 지형 변형 및 물리 근사 시뮬레이터</small>`;
  const slider=p.querySelector('[type=range]');
  slider.oninput=()=>$('#scaleValue').textContent=setting(k,slider.value/100);
  slider.oninput();
  const prev=run||lastReport;
  const row=$('dialog div');row.replaceChildren();
  const apply=()=>{level=slider.value/100;retrofit=p.querySelector('[type=checkbox]').checked;resume();select(k)};
  function add(s,fn){const b=document.createElement('button');b.textContent=s;b.onclick=fn;row.append(b);return b}
  add('적용',apply).className='primary';
  if(prev)add('같은 지점 재시험',()=>{const {x,z}=prev;report();reset();apply();trigger(x,z)});
  add('닫기',resume);
  if(!dialog.open)dialog.showModal()
 }

 function results(){
  paused=true;touches.clear();audio?.suspend().catch(()=>{});
  $('dialog h2').textContent='정밀 피해 분석';
  const rows=run?[{...run,...metrics(),crater:maxCraterDepth,active:true},...runs]:runs;
  const p=$('dialog p');
  p.innerHTML=`<small>해안 대도시 ${TOTAL_BLDG}동 기준 · 구조 손실률은 전 건물 내력 손실 평균입니다.</small>`;
  for(const r of rows.slice(0,5)){
   const line=document.createElement('span');line.className='resultLine';
   line.innerHTML=`<b>${modes[r.k][0]} ${setting(r.k,r.p)}${r.multi?' 외 '+r.multi+'회':''} · ${r.reinforced?'보강':'기본'}${r.active?' · 진행 중':''}</b>
   <i style="--p:${r.loss}%"></i>손실 ${r.loss}%　붕괴 ${r.lost}동　손상 ${r.hurt}동　침수 ${r.wet}동
   <small>최초 지점 X ${r.x.toFixed(1)} / Z ${r.z.toFixed(1)}${r.crater>.1?' · 최대 크레이터 깊이 '+(r.crater*4.2).toFixed(1)+'m':''}</small>`;
   p.append(line)
  }
  if(!rows.length)p.append('도시나 바다를 탭하면 첫 재난 시뮬레이션이 시작됩니다.');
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
  const phys=`${lastEnergyText} · 크레이터 ${(maxCraterDepth*4.2).toFixed(1)}m`;
  if($('.phys').textContent!==phys)$('.phys').textContent=phys;
  const top=events.length?'진행 '+events.length+' / 6':'대기';
  if($('.phase').textContent!==top)$('.phase').textContent=top;
  drawSeismo();
 }

 // ==========================================================================
 // 6. REALISTIC TERRAIN DEFORMATION (CRATERS, FAULT SCARPS, VOLCANIC CALDERA)
 // ==========================================================================
 function excavateCrater(cx,cz,p){
  const R=clamp(8.5*pow(p,.76),5.2,22);
  const D=clamp(3.6*pow(p,.82),1.9,10.5);
  maxCraterDepth=max(maxCraterDepth,D);
  const outer=R*1.65;
  const ix0=max(0,floor((cx-outer+HALF)/STEP)),ix1=min(SEG,Math.ceil((cx+outer+HALF)/STEP));
  const iz0=max(0,floor((cz-outer+HALF)/STEP)),iz1=min(SEG,Math.ceil((cz+outer+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix;
   const x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const r=hypot(x-cx,z-cz);
   const ang=atan2(z-cz,x-cx);
   const localR=R*(1+.1*sin(ang*5+cx)+.06*sin(ang*9-cz)+.14*(noise2(x*.28,z*.28)-.5));
   const localOuter=localR*1.65;
   if(r>localOuter)continue;
   const n=(noise2(x*.48+cx,z*.48+cz)-.5)*.38;
   let dy=0;
   if(r<localR){
    const u=r/localR;
    // Deep parabolic excavation bowl + irregular bedrock floor + central rebound peak
    const bowl=-(1-u*u)*D*(1+n*.28);
    const peak=p>=.9 ? D*.22*exp(-pow(u/.24,2)) : 0;
    dy=bowl+peak;
   }else{
    const u=(r-localR)/(localOuter-localR);
    // Raised overturned ejecta rim
    dy=D*.35*pow(1-u,1.65)*(1+n*.52);
   }
   curY[idx]+=dy;
   tPos.setY(idx,curY[idx]);
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  paintCraterGround(cx,cz,R);
  refreshOceanDepthMap();

  // If the crater penetrates below sea level or near coast, ocean rushes in!
  if(terrainAt(cx,cz)<.05){
   for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){
    const x=F_MIN+i*F_CELL,z=F_MIN+j*F_CELL;
    const d=hypot(x-cx,z-cz);
    if(d<R*1.5){
     const h=terrainAt(x,z);
     if(h<0)waterDepth[j*FN+i]=max(waterDepth[j*FN+i],min(3.5,-h+.25));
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
  const rad=len*.7+3.5;
  const ix0=max(0,floor((mx-rad+HALF)/STEP)),ix1=min(SEG,Math.ceil((mx+rad+HALF)/STEP));
  const iz0=max(0,floor((mz-rad+HALF)/STEP)),iz1=min(SEG,Math.ceil((mz+rad+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix;
   const x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const along=(x-x0)*tx+(z-z0)*tz;
   if(along<-1.5||along>len+1.5)continue;
   const perp=(x-x0)*nx+(z-z0)*nz;
   const ap=abs(perp);
   if(ap>3.6)continue;
   // Sharp fault fissure groove + asymmetric scarp throw
   const fissure=-.85*p*exp(-pow(ap/.72,2));
   const scarp=(perp>0?1:-1)*sideSign*.34*p*exp(-pow(ap/2.5,2));
   curY[idx]+=fissure+scarp;
   tPos.setY(idx,curY[idx]);
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  paintFaultSegment(x0,z0,x1,z1,1.1+p*.45);
 }

 function upliftVolcano(cx,cz,p,frac){
  const R=clamp(12*sqrt(p),8,19),H=clamp(10.5*pow(p,.7),6,16.5);
  const ix0=max(0,floor((cx-R+HALF)/STEP)),ix1=min(SEG,Math.ceil((cx+R+HALF)/STEP));
  const iz0=max(0,floor((cz-R+HALF)/STEP)),iz1=min(SEG,Math.ceil((cz+R+HALF)/STEP));
  for(let iz=iz0;iz<=iz1;iz++)for(let ix=ix0;ix<=ix1;ix++){
   const idx=iz*STRIDE+ix;
   const x=-HALF+ix*STEP,z=-HALF+iz*STEP;
   const r=hypot(x-cx,z-cz);
   if(r>R)continue;
   const u=r/R;
   const ang=atan2(z-cz,x-cx);
   const ribs=1+.14*sin(ang*7+u*5)+.1*(noise2(x*.3,z*.3)-.5);
   // Stratovolcano cone with recessed glowing caldera throat
   let coneH=pow(1-u,1.55)*H*ribs;
   if(u<.26){
    const cu=u/.26;
    coneH-=H*.42*(1-cu*cu);
   }
   const target=baseY[idx]+coneH*frac;
   if(target>curY[idx]||u<.26){
    curY[idx]=max(curY[idx],target) - (u<.24?frac*.08:0);
    tPos.setY(idx,curY[idx]);
   }
  }
  updateTerrainRegion(ix0,ix1,iz0,iz1);
  if(frac>=.95){paintVolcanoGround(cx,cz,R);refreshOceanDepthMap()}
  return {R,H};
 }

 // ==========================================================================
 // 7. HYDRODYNAMIC FLOOD GRID (FOLLOWS REAL DEFORMED TERRAIN & CRATERS)
 // ==========================================================================
 let hydroTime=0,wet=false;
 const fCell=(x,z)=>clamp(floor((z-F_MIN)/F_CELL),0,FN-1)*FN+clamp(floor((x-F_MIN)/F_CELL),0,FN-1);

 function waveDistance(e,x,z){
  const u=x*e.dx+z*e.dz,v=(x-e.x)*e.dz-(z-e.z)*e.dx;
  // Starts at sea edge ~44u out, advances fast enough to sweep downtown within 2s
  return {v,d:(e.a-.38)*26 - 44 - u - .0075*v*v}
 }

 function flood(dt){
  hydroTime+=dt;
  if(hydroTime<.05)return;
  hydroTime=0;
  const fronts=events.filter(e=>e.k===2&&e.a>.35);
  if(!wet&&!fronts.length){floodMesh.visible=false;return}
  nextDepth.set(waterDepth);
  // Pre-sample live terrain height on flood grid so water pours into craters!
  const tGrid=new Float32Array(FN*FN);
  for(let j=0;j<FN;j++){
   const z=F_MIN+j*F_CELL;
   for(let i=0;i<FN;i++)tGrid[j*FN+i]=terrainAt(F_MIN+i*F_CELL,z);
  }
  function flow(i,j){
   const diff=waterDepth[i]+tGrid[i]-waterDepth[j]-tGrid[j];
   const q=clamp(diff*.22,-waterDepth[j]*.24,waterDepth[i]*.24)*min(permeability[i],permeability[j]);
   nextDepth[i]-=q;nextDepth[j]+=q
  }
  wet=false;
  for(let j=0;j<FN;j++){
   const z=F_MIN+j*F_CELL;
   for(let i=0;i<FN;i++){
    const idx=j*FN+i,x=F_MIN+i*F_CELL;
    for(const e of fronts){
     const {v,d}=waveDistance(e,x,z);
     if(d>=0&&d<4.2&&abs(v)<34){
      const surge=e.p*2.6*(1-pow(v/34,2))*permeability[idx]*clamp(1.25-max(0,tGrid[idx]-.8)*.16,.05,1.25);
      nextDepth[idx]=max(nextDepth[idx],surge);
     }
    }
    if(i<FN-1)flow(idx,idx+1);
    if(j<FN-1)flow(idx,idx+FN);
   }
  }
  for(let i=0;i<FN*FN;i++){
   // Drainage is slower inside depressed craters below sea level
   const drain=tGrid[i]<0?.993:.968;
   waterDepth[i]=max(0,nextDepth[i]*drain-.004);
   if(waterDepth[i]>.02)wet=true;
   fPos.setY(i,tGrid[i]+waterDepth[i]+.08);
   fDepthAttr.array[i]=waterDepth[i];
  }
  fPos.needsUpdate=true;fDepthAttr.needsUpdate=true;
  floodMesh.visible=wet;
  for(const b of buildings)if(waterDepth[fCell(b.x0,b.z0)]>.12){
   b.wet=true;
   if(b.fire>0){b.fire=0;burst(b.x,2,b.z,4,0xe8f6ff,true)}
  }
 }

 // ==========================================================================
 // 8. PROCEDURAL WEB AUDIO ENGINE
 // ==========================================================================
 function notify(message,seconds=2.6){$('output').textContent=message;noticeUntil=t+seconds}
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
  src.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(f,now);filter.frequency.exponentialRampToValueAtTime(55,now+d);
  gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(volume,now+.035);gain.gain.exponentialRampToValueAtTime(.001,now+d);
  src.connect(filter).connect(gain).connect(audio.destination);src.start(now);src.stop(now+d);
  if(subFreq>0){
   const osc=audio.createOscillator(),og=audio.createGain();
   osc.type='sine';osc.frequency.setValueAtTime(subFreq,now);osc.frequency.exponentialRampToValueAtTime(24,now+d*.75);
   og.gain.setValueAtTime(.001,now);og.gain.linearRampToValueAtTime(volume*.75,now+.02);og.gain.exponentialRampToValueAtTime(.001,now+d*.8);
   osc.connect(og).connect(audio.destination);osc.start(now);osc.stop(now+d*.82);
  }
 }

 // ==========================================================================
 // 9. SIMULATION RESET, DAMAGE, PARTICLES & DISASTER TRIGGERS
 // ==========================================================================
 function reset(){
  for(const list of [particles,events,cracks,craters,lava,volcanoes])list.length=0;
  // Restore original pristine coastal terrain
  curY.set(baseY);
  for(let i=0;i<VCOUNT;i++)tPos.setY(i,baseY[i]);
  tPos.needsUpdate=true;terrainGeo.computeVertexNormals();
  resetGroundMaps();refreshOceanDepthMap();
  renderer.shadowMap.needsUpdate=true;
  report();
  simSeed=98161;carry=0;wet=false;waterDepth.fill(0);hydroTime=0;floodMesh.visible=false;
  destroyed=used=shake=t=noticeUntil=ashHaze=skyFlash=seaDrawback=maxCraterDepth=0;
  lastEnergyText='대기';seismoBuf.fill(0);
  for(const b of buildings)Object.assign(b,{
   x:b.x0,z:b.z0,hp:1,wet:false,fall:-1,sway:0,dx:0,dz:0,fire:0,vaporized:false,exploded:false
  });
  for(const sp of bridgeSpans)Object.assign(sp,{hp:1,fall:-1});
  for(const c of cars)Object.assign(c,{
   stopped:false,p:c.start,x:c.cross?c.start:c.lane,z:c.cross?c.lane:c.start,drift:0,y:terrainAt(c.cross?c.start:c.lane,c.cross?c.lane:c.start)+.35
  });
  notify('도시·바다를 탭해 재난 발생 · 드래그 회전 · 두 손가락 확대/이동',5)
 }

 function burst(x,y,z,n,color,smoke=false,speedScale=1){
  const cap=window.hanpanReduced?180:460;
  const count=round(window.hanpanReduced?n*.5:n);
  for(let j=0;j<count;j++){
   if(particles.length>=cap)particles.shift();
   const a=rnd(TAU),v=(smoke?2.5+rnd(5.5):5+rnd(16))*speedScale;
   particles.push({
    x,y,z,vx:cos(a)*v,vz:sin(a)*v,vy:(smoke?3.5+rnd(7):7+rnd(18))*speedScale,
    color,smoke,size:smoke?2.4+rnd(4.2):.22+rnd(.65),age:0,life:smoke?1.8+rnd(.8):1.3+rnd(.7)
   });
  }
 }

 function damage(b,amount,dx,dz,resistance=1,ignite=0,vaporize=false){
  if(b.fall>=0)return;
  const capacity=resistance*(.84+.06*b.style+.016*b.h+(b.landmark?.32:0)-(b.tank?.22:0));
  b.hp-=amount/capacity;
  b.sway=min(.26,max(b.sway,amount*.18));
  if(ignite>0&&!b.wet&&b.hp<.9)b.fire=max(b.fire,ignite);
  if(b.hp>0)return;
  b.hp=0;b.fall=0;destroyed++;
  if(vaporize)b.vaporized=true;
  const length=hypot(dx,dz)||1;b.dx=dx/length;b.dz=dz/length;
  const gy=terrainAt(b.x,b.z);
  burst(b.x,gy+1.5,b.z,vaporize?8:5,vaporize?0xff9438:0xc6b5a2,true,vaporize?1.4:1);
  // Secondary BLEVE explosion if an oil/LNG storage tank is destroyed!
  if(b.tank&&!b.exploded){
   b.exploded=true;
   shake=max(shake,.65);
   burst(b.x,gy+2,b.z,22,0xff8224,false,1.25);
   burst(b.x,gy+3,b.z,14,0x2c2828,true,1.1);
   rumble(1800,1.4,.75,65);
   for(const nb of buildings){
    if(nb===b||nb.fall>=0)continue;
    const nd=hypot(nb.x-b.x,nb.z-b.z);
    if(nd<11)damage(nb,1.4/(1+nd*.2),nb.x-b.x,nb.z-b.z,resistance,3.5,false);
   }
  }
  if(destroyed===TOTAL_BLDG){
   award(3);hub.buzz(40);notify('도시 전체 철거 완료 · 복구를 누르면 새 도시가 시작돼요',4)
  }
 }

 function trigger(x,z){
  if(events.length>=6){notify('동시에 여섯 개까지 발생해요');return}
  const k=mode;
  // Tsunami enters from the nearest open ocean (south bay or east strait)
  const angle=(x>22&&z<24)?PI:-PI/2;
  const p=level,resistance=retrofit?1.35:1;
  if(!run){since=t;run={x,z,k,p,reinforced:retrofit,multi:0}}else run.multi++;
  const phase=noise2(77+x*.21,87+z*.21)*TAU;
  const e={
   k,x,z,p,resistance,phase,a:0,
   duration:[5.6,4.2,5.8,6.8][k],
   dx:cos(angle),dz:sin(angle),hit:new Set(),
   craterR:0,aftershock:false,faultStep:0,volStep:0,boltT:0
  };
  events.push(e);used|=1<<k;
  lastEnergyText=modes[k][0]+' '+setting(k,p);
  notify(modes[k][0]+' 발생 · '+setting(k,p),1.6);
  if(used===15)award(0);
  if(events.length>=3)award(1);
  try{if(hub.sound()&&!muted){audio??=new AudioContext();audio.resume().catch(()=>{})}}catch{}
  rumble([4800,260,1600,620][k],k===0?.95:3.2,.52,k===1?46:k===3?52:0);

  if(k===1){
   // Pre-generate 3 realistic fault branches originating from epicenter
   e.faults=[];
   for(let j=0;j<3;j++){
    let u=x,v=z;
    const segs=[];
    const baseAng=e.phase+j*TAU/3+(j===0?0:.2);
    for(let l=0;l<16;l++){
     const a=baseAng+(noise2(j*5.3+x*.1,l*3.7+z*.1)-.5)*.62;
     const m=u+cos(a)*3.4,n=v+sin(a)*3.4;
     if(hypot(m,n)>62||terrainAt(m,n)<.2)break;
     segs.push({x0:u,z0:v,x1:m,z1:n,angle:a,start:t+l*.065,deformed:false,side:j%2?1:-1});
     u=m;v=n;
    }
    e.faults.push(segs);
   }
  }
 }

 // ==========================================================================
 // 10. PHYSICS STEP (METEOR CRATER, P/S QUAKE, TSUNAMI, CALDERA & LAVA FLOW)
 // ==========================================================================
 function step(dt){
  t+=dt;
  shake*=exp(-dt*3.8);
  skyFlash=max(0,skyFlash-dt*2.4);
  ashHaze=max(0,ashHaze-dt*.045);
  coolGroundEmissive(dt);

  // Update seismograph buffer
  seismoBuf.copyWithin(0,1);
  const quakeEnergy=events.some(e=>e.k===1)?1:0;
  seismoBuf[seismoBuf.length-1]=clamp(
   (shake*.95 + quakeEnergy*.22)*sin(t*58 + sin(t*19)*2.4) + (events.length?sin(t*31)*.04:0), -1, 1
  );

  // Compute tsunami drawback pre-cursor
  let targetDrawback=0;
  for(const e of events)if(e.k===2&&e.a<1.1){
   targetDrawback=max(targetDrawback,sin(PI*clamp(e.a/1.1,0,1))*1.35*e.p);
  }
  seaDrawback+=(targetDrawback-seaDrawback)*min(1,dt*5);

  for(let j=events.length-1;j>=0;j--){
   const e=events[j];e.a+=dt;const {x,z,k,a,p,resistance}=e;
   if(a>e.duration){events.splice(j,1);renderer.shadowMap.needsUpdate=true;continue}

   // ---- MODE 0: METEOR IMPACT ----
   if(k===0&&a>=.82&&!e.impacted){
    e.impacted=true;
    const {R}=excavateCrater(x,z,p);
    e.craterR=R;
    shake=max(shake,1.55*sqrt(p));
    skyFlash=min(1.4,.95*p);
    ashHaze=min(.75,ashHaze+.34*p);
    hub.buzz(40);rumble(3600,2.8,.95,42);
    const gy=terrainAt(x,z);
    burst(x,gy+2,z,78,0xff9e32,false,1.35*sqrt(p));
    burst(x,gy+2.5,z,38,0x4e433d,true,1.25*sqrt(p));
    // Launch vehicles outward by blast impulse
    for(const c of cars){
     const d=hypot(c.x-x,c.z-z);
     if(d>0&&d<24*p){c.dx=(c.x-x)/d;c.dz=(c.z-z)/d;c.drift=max(c.drift,clamp(1.2-d/(26*p),.2,1.2))}
    }
    // Damage bridge spans near impact
    for(const sp of bridgeSpans)if(sp.fall<0&&hypot(sp.x-x,sp.z-z)<18*p)sp.fall=0;
   }

   // ---- MODE 1: EARTHQUAKE (FAULT RUPTURE + P/S WAVE + AFTERSHOCK) ----
   if(k===1){
    const env=a<2.6?(1-a/2.8):(.48*exp(-(a-2.6)*2.5));
    shake=max(shake,.62*p*env);
    if(a>2.55&&!e.aftershock){
     e.aftershock=true;shake=max(shake,.45*p);rumble(310,1.4,.55,44);
    }
    // Progressively rupture terrain fault segments
    for(const segs of e.faults)for(const sg of segs){
     if(!sg.deformed&&t>=sg.start){
      sg.deformed=true;
      deformFaultLine(sg.x0,sg.z0,sg.x1,sg.z1,p,sg.side);
      cracks.push({x:(sg.x0+sg.x1)/2,z:(sg.z0+sg.z1)/2,angle:sg.angle,start:sg.start});
      if(cracks.length>180)cracks.shift();
      burst((sg.x0+sg.x1)/2,terrainAt(sg.x0,sg.z0)+.4,(sg.z0+sg.z1)/2,3,0xb9aa96,true,.65);
     }
    }
   }

   // ---- MODE 3: VOLCANIC ERUPTION (CALDERA UPLIFT + PYROCLASTIC SURGE + GRAVITY LAVA) ----
   if(k===3){
    // Permanently uplift stratovolcano & caldera into terrain mesh during first 1.5s
    const targetStep=min(6,floor(a*4)+1);
    if(targetStep>e.volStep){
     e.volStep=targetStep;
     const frac=targetStep/6;
     const {R,H}=upliftVolcano(x,z,p,frac);
     e.volR=R;e.volH=H;
     if(targetStep===1){
      volcanoes.push({x,z,R,H,p});
      if(volcanoes.length>6)volcanoes.shift();
     }
    }
    ashHaze=min(.8,ashHaze+dt*.08*p);
    shake=max(shake,.22*p*(1-a/e.duration));
    // Volcanic plume bombs & lightning
    if(a<4.8&&rnd() < dt*16){
     const vy=terrainAt(x,z)+3;
     burst(x,vy,z,3,0xff6218,false,1.15);
     burst(x,vy+2,z,2,0x3d3635,true,.9);
    }
    if(a>.5&&a<4.8&&floor((a-.5)*5)>(e.last??-1)){
     e.last=floor((a-.5)*5);
     for(let n=0;n<6;n++){
      const ang=e.phase+n*TAU/6+sin(n*2+a*2.2)*.22;
      const dist=3.2+(a-.5)*4.2*sqrt(p);
      const lx=x+cos(ang)*dist,lz=z+sin(ang)*dist;
      if(max(abs(lx),abs(lz))<68){
       lava.push({x:lx,z:lz,vx:cos(ang)*2.6,vz:sin(ang)*2.6,p,resistance,age:0,cold:false});
      }
     }
     if(lava.length>320)lava.splice(0,lava.length-320);
    }
   }

   // ---- BUILDING DAMAGE PHYSICS PER DISASTER ----
   for(const b of buildings){
    if(b.fall>=0||e.hit.has(b))continue;
    const dx=b.x-x,dz=b.z-z,d=hypot(dx,dz);

    if(k===0&&a>.82){
     const front=(a-.82)*38;
     const blastRad=27*pow(p,.85);
     if(d<front&&d<blastRad){
      const vap=d<(e.craterR*.84);
      const overpressure=vap?6.5:(3.4*pow(p,1.15)/(1+pow(d/(9.5*pow(p,.82)),2.1)));
      const thermalFire=d<blastRad*.72?4.5:0;
      damage(b,overpressure,dx,dz,resistance,thermalFire,vap);
      e.hit.add(b);
     }
    }else if(k===1){
     const pFront=a*44,sFront=a*25;
     const maxR=34*pow(p,.72);
     if(d<pFront&&d<maxR)b.sway=max(b.sway,.06*p);
     if(d<sFront&&d<maxR){
      b.sway=max(b.sway,.14*p);
      // Higher damage near the 3 fault azimuths and on taller resonant structures
      const faultAlign=abs(sin(1.5*(atan2(dz,dx)-e.phase)))*d;
      if(a>d/25+.26){
       const demand=p*(.82+exp(-faultAlign*.24)*1.05+b.h*.042)/(1+pow(d/20,2));
       const gasFire=demand>.95?3.8:0;
       damage(b,demand,dx,dz,resistance,gasFire,false);
       e.hit.add(b);
      }
     }
    }else if(k===2&&a>.38){
     const f=waveDistance(e,b.x,b.z);
     if(f.d>=0&&abs(f.v)<32){
      const elev=max(0,terrainAt(b.x,b.z)-.9);
      const exposure=p*max(0,1-pow(f.v/34,2))*max(0,1-elev*.12);
      if(exposure>.15){
       b.wet=true;b.fire=0;
       damage(b,pow(exposure,1.45)*1.75/(.82+.06*b.h),e.dx,e.dz,resistance,0,false);
       e.hit.add(b);
       burst(b.x,terrainAt(b.x,b.z)+2.5,b.z,4,0xd6f7ff,false,.75);
      }
     }
    }else if(k===3){
     // Pyroclastic surge expands rapidly around newly formed caldera
     const surgeR=min(24*pow(p,.75),a*10.5);
     if(d<surgeR){
      const dmg=2.4*p/(1+pow(d/(7.5*sqrt(p)),2));
      damage(b,dmg,dx,dz,resistance,4.8,d<4.2*sqrt(p));
      e.hit.add(b);
     }
    }
   }

   // ---- TSUNAMI INTERACTION WITH DEBRIS, CARS, BRIDGE & LAVA ----
   if(k===2&&a>.38){
    for(const b of buildings)if(b.fall===1&&!b.vaporized){
     const f=waveDistance(e,b.x,b.z);
     if(abs(f.v)<32&&f.d>0&&f.d<9){b.dx=e.dx;b.dz=e.dz;b.x+=dt*e.dx*9;b.z+=dt*e.dz*9}
    }
    for(const sp of bridgeSpans)if(sp.fall<0){
     const f=waveDistance(e,sp.x,sp.z);
     if(abs(f.v)<34&&f.d>0&&f.d<6&&p>=1.1)sp.fall=0;
    }
    for(const c of cars){
     const {v,d}=waveDistance(e,c.x,c.z);
     if(abs(v)<34&&d>0&&d<8){c.drift=max(c.drift,1.1);c.dx=e.dx;c.dz=e.dz}
    }
    for(const l of lava)if(!l.cold&&l.age<7){
     const {v,d}=waveDistance(e,l.x,l.z);
     if(abs(v)<34&&d>=0&&d<9){
      l.cold=true;burst(l.x,terrainAt(l.x,l.z)+1.5,l.z,5,0xf2ffff,true,1.1);award(2)
     }
    }
   }
  }

  // Hydrodynamic flood update
  flood(dt);

  // Gravity-driven lava flow (follows actual deformed terrain slopes & pours into craters!)
  for(const l of lava){
   l.age+=dt;
   if(!l.cold&&l.age<4.5){
    const g=terrainGrad(l.x,l.z);
    l.vx=(l.vx - g.gx*5.5*dt)*.94;
    l.vz=(l.vz - g.gz*5.5*dt)*.94;
    l.x=clamp(l.x+l.vx*dt,-68,68);
    l.z=clamp(l.z+l.vz*dt,-68,68);
    // Quench lava if it flows into ocean or flooded crater water!
    if(terrainAt(l.x,l.z)<-.05||waterDepth[fCell(l.x,l.z)]>.16){
     l.cold=true;burst(l.x,terrainAt(l.x,l.z)+1,l.z,4,0xf0ffff,true,.95);award(2);
    }
   }
  }

  // Update craters cooling age
  for(const cr of craters)cr.age+=dt;

  // Building collapse & active fires (finite burn duration so idle state settles cleanly)
  for(const b of buildings){
   b.sway=max(0,b.sway-dt*1.1);
   if(b.fire>0){
    b.fire=max(0,b.fire-dt);
    if(b.fall<0){
     damage(b,dt*.075,b.x,b.z,1,0,false);
     if(rnd()<dt*3.5&&events.length){
      const gy=terrainAt(b.x,b.z);
      burst(b.x,gy+b.h*1.1,b.z,1,0x2a2726,true,.45);
     }
    }
   }
   if(b.fall>=0){
    if(b.fall<1){
     renderer.shadowMap.needsUpdate=true;
     b.fall=min(1,b.fall+dt*(1.55-b.h*.032));
     if(b.fall===1){
      const gy=terrainAt(b.x,b.z);
      burst(b.x+2.2*b.dx,gy+1,b.z+2.2*b.dz,5,0xafa293,true,.8);
      shake=max(.12,shake);
     }
    }
   }else{
    const flow=lava.find(l=>!l.cold&&l.age<6&&(l.x-b.x)**2+(l.z-b.z)**2<7.5);
    if(flow)damage(b,dt*flow.p*1.55,b.x-flow.x,b.z-flow.z,flow.resistance,3.5,false);
   }
  }

  for(const sp of bridgeSpans)if(sp.fall>=0&&sp.fall<1)sp.fall=min(1,sp.fall+dt*1.3);

  // Vehicles
  for(const c of cars){
   if(c.drift>0){
    c.x+=dt*c.dx*15;c.z+=dt*c.dz*15;c.drift=max(0,c.drift-dt*.58);
    c.y=max(0,terrainAt(c.x,c.z))+.4+5.5*c.drift;
    if(!c.drift)c.stopped=true;
   }else if(!c.stopped){
    c.p+=dt*c.s*4.5;
    if(c.p>28)c.p=-42;if(c.p<-44)c.p=26;
    if(c.cross)c.x=c.p;else c.z=c.p;
    const ty=terrainAt(c.x,c.z);
    if(ty<.5){c.stopped=true;c.y=ty+.35}else c.y=ty+.35;
   }
  }

  // Ships cruising the bay
  for(const sh of ships){
   sh.x+=dt*sh.dir*sh.spd;
   if(sh.x>85)sh.x=-85;if(sh.x<-85)sh.x=85;
  }

  // Ballistic & smoke particles
  for(let j=particles.length-1;j>=0;j--){
   const p=particles[j];p.age+=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz;
   if(p.smoke){p.vx*=exp(-dt*1.3);p.vz*=exp(-dt*1.3);p.vy*=.98}
   else p.vy-=dt*26;
   if(p.age>p.life||p.y<-4)particles.splice(j,1);
  }

  if(run&&!events.length&&!lava.some(l=>l.age<6&&!l.cold)&&!wet&&!buildings.some(b=>b.fall>=0&&b.fall<1))report();
 }

 // ==========================================================================
 // 11. 3D TSUNAMI WAVE WALLS & VOLUMETRIC DISASTER RENDERING
 // ==========================================================================
 const wavePaint=keep(new T.MeshStandardMaterial({
  vertexColors:true,transparent:true,opacity:.9,side:T.DoubleSide,roughness:.18,metalness:.12
 }));
 const fronts=Array.from({length:6},()=>{
  const geo=keep(new T.PlaneGeometry(1,1,64,18)),pos=geo.attributes.position;
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(pos.count*3),3));
  const mesh=new T.Mesh(geo,wavePaint);mesh.frustumCulled=false;scene.add(mesh);return mesh
 });

 function drawWave(e,mesh){
  if(e.a<.35)return;
  mesh.visible=true;
  const geo=mesh.geometry,{position,color}=geo.attributes;
  for(let j=0;j<=18;j++)for(let i=0;i<=64;i++){
   const index=j*65+i,v=(i/64-.5)*72,f=j/18;
   // Smooth heavy curling wall of seawater with long trailing bore
   const crest=pow(sin(PI*pow(f,.36)),2.4);
   const u=(e.a-.38)*26 - 44 - .0075*v*v - f*21 + crest*3.0;
   const x=e.dx*u+e.dz*v+e.x*e.dz**2,z=e.dz*u-e.dx*v+e.z*e.dx**2;
   const breakup=noise2(v*.11+e.a*1.8,f*4.5);
   const baseH=max(-.4,terrainAt(x,z));
   const h=baseH + max(0,1-pow(v/37,4))*(.35+crest*e.p*(5.8+breakup*1.65)+sin(v*.45+u*.3)*.18);
   position.setXYZ(index,x,h,z);
   tint.set(crest+breakup*.24>1.04||j===0?0xe6f4f5:crest>.54?0x226a78:0x0f374a);
   color.setXYZ(index,tint.r,tint.g,tint.b);
  }
  position.needsUpdate=color.needsUpdate=true;geo.computeVertexNormals();
  // Spray & sea foam tumbling along the curling crest
  for(let i=0;i<36;i++){
   const n=65*2+round(i*1.7);
   smoke(position.getX(n),position.getY(n)+sin(e.a*11+i)*.45,position.getZ(n),2.3+e.p*1.1,0xdcf0f2);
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
  if(ringIdx>=shockRings.length||alpha<=.01||r<.5)return;
  const m=shockRings[ringIdx++];
  m.visible=true;m.position.set(x,y,z);m.scale.setScalar(r);
  m.material.color.setHex(col);m.material.opacity=alpha;
 }

 function drawEvent(e){
  const {x,z,k,a,p}=e;
  const gy=terrainAt(x,z);

  if(k===0){
   if(a<.82){
    // High-velocity atmospheric entry bolide + bow shock + plasma/smoke contrail
    const v=.82-a;
    const mx=x+v*62,my=gy+v*115+1.8,mz=z-v*42;
    glow(mx,my,mz,26*sqrt(p),0xffd48a);
    radiate(mx,my,mz,420*p,0xffb454);
    stone(mx,my,mz,3.4*sqrt(p),3.4*sqrt(p),3.4*sqrt(p),0x481a14,a*8,a*4);
    // Superheated incandescent plasma tail & dark ionization smoke trail
    for(let j=1;j<20;j++){
     const u=v+j*.022,tx=x+u*62,ty=gy+u*115+1.8,tz=z-u*42;
     const rad=max(.4,(3.6-j*.16)*sqrt(p));
     smoke(tx,ty,tz,4.5+j*.85,j<6?0x9c6241:0x463d3a);
     if(j<14)magma(tx,ty,tz,rad,rad,rad,j<4?0xfff1a0:j<8?0xff9c2b:0xe84814,a*14+j);
    }
    // Ground impact target reticle & expected overpressure ring
    putRing(x,max(.25,gy+.3),z,8.5*pow(p,.76),0xff8838,.65);
    putRing(x,max(.25,gy+.3),z,19*pow(p,.82),0xffb96e,.28);
   }else{
    // Post-impact: Flash fireball + Wilson cloud dome + supersonic shockwave + mushroom cloud!
    const u=a-.82;
    const R=e.craterR||9;
    radiate(x,gy+8,z,1400*p*exp(-2.2*u),0xff9f45);
    // Expanding incandescent fireball core
    if(u<1.6){
     const fbR=(6+u*14)*pow(p,.72)*max(0,1-u*.58);
     glow(x,gy+3+u*8,z,fbR*2.4,0xffb354);
     putDome(x,gy-.5,z,fbR*.85,0xffc966,clamp(1-u*.75,0,1));
    }
    // Supersonic atmospheric shockwave dome + Wilson condensation dome
    const shockR=u*38;
    if(shockR<54*p){
     putDome(x,gy-.4,z,shockR,0xfff3e2,clamp(.68*(1-shockR/(54*p)),0,.68));
     putRing(x,max(.3,gy+.5),z,shockR,0xffe4bd,clamp(.85*(1-shockR/(54*p)),0,.85));
    }
    // Ground-hugging base surge dust torus
    if(u<3.6){
     const surgeR=R*.8+u*11*pow(p,.7);
     const surgeFade=max(0,1-u/3.6);
     for(let j=0;j<28;j++){
      const ang=j*TAU/28 + u*.12;
      const sx=x+cos(ang)*surgeR,sz=z+sin(ang)*surgeR;
      smoke(sx,max(.5,terrainAt(sx,sz)+1.4+u*1.1),sz,(3.8+u*4.2)*surgeFade*sqrt(p),u<.5?0xc88d5c:0x7e7268);
     }
    }
    // Rising mushroom cloud stem & spreading anvil cap
    const stemH=min(36*pow(p,.65), 4+u*12.5);
    const fade=clamp((e.duration-.82-u)*1.2,0,1);
    for(let j=0;j<10;j++){
     const f=j/10,sy=gy+1.5+f*stemH;
     const wobble=sin(j*1.9+u*2)*.9;
     smoke(x+wobble,sy,z+cos(j*2.3+u)*1,(4.5+f*5.5)*sqrt(p)*fade,u<.7&&f<.4?0xd47635:0x4a433f);
    }
    const capR=(5.5+min(16,u*5.4))*pow(p,.68);
    for(let j=0;j<18;j++){
     const ang=j*TAU/18+u*.15,rad=capR*(.45+.55*(j%3)/2);
     const cx2=x+cos(ang)*rad,cz2=z+sin(ang)*rad,cy2=gy+stemH+sin(j*2)*2.6;
     smoke(cx2,cy2,cz2,(7.5+u*1.8)*sqrt(p)*fade,u<1.2?0x68483a:0x3c3735);
     if(u<1.8&&j%3===0)glow(cx2,cy2-1,cz2,(1.8-u)*6.5*sqrt(p),0xff7d2a);
    }
   }
  }else if(k===1){
   // P-wave (fast cyan-white compression wave) and S-wave (destructive amber shear wave)
   const pR=a*44,sR=a*25;
   if(pR<55)putRing(x,max(.3,gy+.4),z,pR,0x9ceeff,clamp(.45*(1-pR/55),0,.45));
   if(sR<44*sqrt(p))putRing(x,max(.3,gy+.45),z,sR,0xffbc5e,clamp(.82*(1-sR/(44*sqrt(p))),0,.82));
   if(e.aftershock){
    const aR=(a-2.55)*24;
    if(aR>0&&aR<30)putRing(x,max(.3,gy+.45),z,aR,0xff8654,clamp(.6*(1-aR/30),0,.6));
   }
  }else if(k===3){
   // Active Plinian eruption column, pyroclastic surge, magma throat & volcanic lightning!
   const topY=terrainAt(x,z)+2.5;
   const fade=clamp(min(a*2,(e.duration-a)*1.3),0,1);
   glow(x,topY+2,z,14*sqrt(p)*fade,0xff7426);
   radiate(x,topY+5,z,460*p*fade,0xff641e);
   // Plinian ash column + umbrella cloud
   for(let j=0;j<28;j++){
    const u=(a*.32+j*.618)%1;
    if(u>a*.36)continue;
    const alt=topY + u*38*sqrt(p);
    const spread=u>.65?(u-.65)*26*sqrt(p):(1.8+u*5);
    const ang=j*2.399+u*2;
    const sx=x+cos(ang)*spread+u*7,sz=z+sin(ang)*spread;
    const rad=(5.5+u*14)*min(1,(1-u)*5)*fade*sqrt(p);
    smoke(sx,alt,sz,rad,u<.14?0xc45e2e:0x363232);
   }
   // Pyroclastic density current hugging the slopes
   if(a>.5&&a<3.8){
    const pr=(a-.5)*8.5*sqrt(p);
    const pf=max(0,1-(a-.5)/3.3);
    for(let j=0;j<22;j++){
     const ang=j*TAU/22+a*.2;
     const px=x+cos(ang)*pr,pz=z+sin(ang)*pr;
     smoke(px,terrainAt(px,pz)+1.6,pz,(4+pr*.22)*pf,0x5c4b44);
    }
   }
   // Volcanic lightning flashes inside the ash plume!
   if(sin(t*29+x)>.94&&a>.8&&a<5.2){
    boltLight.position.set(x,topY+18,z);boltLight.intensity=340;
    for(let s=0;s<6;s++){
     light(x+sin(s*4+t*17)*3,topY+7+s*3.2,z+cos(s*3+t*13)*3,.22,3.4,.22,0xd8ecff,sin(s)*.4,0,cos(s)*.5);
    }
   }
  }
 }

 // ==========================================================================
 // 12. DRAW WORLD (BUILDINGS, CRATERS, LAVA, BRIDGE, CARS, SHIPS, OVERLAY)
 // ==========================================================================
 function drawWorld(){
  for(let j=staticCount;j<batches.length;j++)batches[j].count=0;
  flare.intensity=0;boltLight.intensity=0;
  domeIdx=0;ringIdx=0;
  for(const m of shockDomes)m.visible=false;
  for(const m of shockRings)m.visible=false;
  let wi=0;for(const f of fronts)f.visible=false;

  // Dynamic atmospheric ash & flash uniforms
  skyMat.uniforms.ash.value=ashHaze;
  skyMat.uniforms.flash.value=skyFlash;
  seaMat.uniforms.ash.value=ashHaze;
  seaMat.uniforms.drawback.value=seaDrawback;
  const L=LIGHT_PRESETS[lightMode];
  renderer.toneMappingExposure=L.exp + skyFlash*.65;
  scene.fog.color.setHex(L.fog).lerp(tint.setHex(0x3a322e),ashHaze*.7);

  // Render buildings sitting accurately on live deformed terrain!
  for(const b of buildings){
   const {x,z,h,w,d,col,dx,dz}=b,v=max(0,b.fall);
   const groundY=terrainAt(x,z);
   if(v>=1){
    if(b.vaporized||max(abs(x),abs(z))>68)continue;
    const rubbleN=min(h+2,9);
    for(let j=0;j<rubbleN;j++){
     const dist=j*.28,U=x+dx*dist+sin(j*8+x)*1.1,V=z+dz*dist+cos(j*8+z)*1.1;
     const ry=terrainAt(U,V);
     box(U,ry+.25+j*.11,V,1.7+sin(j)*.6,.35,1.5,j%3?0x57524c:0x7d7a74,j*.36,x+j,j*.55);
     if(j%2===0)stone(U,ry+.32+j*.08,V,1.4,1.0,1.2,0x494746,j,x);
    }
    continue;
   }
   const tilt=v*v*1.38;
   // Building natural frequency resonance during earthquakes (tall towers sway slower & wider)
   const swayFreq=max(7,24-h*.75);
   const rx=dz*tilt,rz=-dx*tilt+sin(t*swayFreq+x*.4)*b.sway*(.22+h*.012);
   const floorH=1.42*(1-v*v*.72);

   if(b.tank){
    // Cylindrical industrial fuel/LNG storage tank
    const th=h*1.35;
    tankBatch(x,groundY+th*.5,z,w,th,w,b.hp<1?0x9e8074:col,rx,0,rz);
    if(v===0)tankBatch(x,groundY+th+.12,z,w*.96,.25,w*.96,0x737d85);
    continue;
   }

   // Group floors into 2-floor texture bands to double architectural scale with half the instances
   const bands=Math.ceil(h/2);
   for(let j=0;j<bands;j++){
    const bh=min(2,h-j*2)*floorH;
    const y=(j*2*floorH)+bh*.5;
    if(v>0&&j/bands<v*.85){
     const f=v-j/bands;
     box(x+sin(71*j)*f+dx*f*2.2,groundY+.3+j*.2,z+cos(19*j)*f+dz*f*2.2,w,.35,d*.85,0x6e6a62,f*.55,f*j*.7,f*.4);
     if(f<.35)smoke(x+sin(j)*1.8,groundY+y*.4+1,z+cos(j)*1.8,5.5,0xa89b8d);
     continue;
    }
    // Skyscraper setbacks on upper floors
    const taper=(b.style===0||b.landmark)&&j>bands*.62?.76:((b.landmark&&j>bands*.8)?.56:1);
    const dmgTint=b.hp<1?(b.fire>0?0x7d4c3e:0x9b867d):col;
    walls[b.style](x-sin(rz)*y,groundY+y*cos(rx)*cos(rz),z+sin(rx)*y,w*taper,bh+.02,d*taper,dmgTint,rx,0,rz);
   }

   // Rooftop penthouse, helipad, spire & aviation warning beacon
   const topY=h*floorH,X=x-sin(rz)*topY,Y=groundY+topY*cos(rx)*cos(rz),Z=z+sin(rx)*topY;
   const roofTaper=(b.style===0||b.landmark)&&h>6?.76:1;
   const rw=w*roofTaper,rd=d*roofTaper;
   box(X,Y+.1,Z,rw+.14,.22,rd+.14,b.style===1?0x394b5a:0x8e9296,rx,0,rz);
   if(v===0){
    if(b.landmark||h>=11){
     // Tall spire + blinking red aviation warning light
     metalDyn(X,Y+2.4,Z,.16,4.8,.16,0x6b747d);
     light(X,Y+4.9,Z,.32,.32,.32,sin(t*3.8+x)>0?0xff3030:0xff9a62);
    }else if(h>=6&&b.style===0){
     box(X,Y+.45,Z,rw*.55,.7,rd*.55,0x586670);
    }else if(b.style===1){
     box(X,Y+.35,Z,rw*.45,.55,rd*.45,0x687278);
    }
   }
   // Active fire flames & glow on burning buildings
   if(b.fire>0&&v<.7){
    glow(X,Y+1.4,Z,5.5+sin(t*13+x)*1.2,0xff7426);
    smoke(X+sin(t*2+x)*1.2,Y+3.8,Z,4.6,0x2a2524);
   }
  }

  // Grand Bay Bridge deck spans (collapse into the bay if hit)
  for(const sp of bridgeSpans){
   const f=max(0,sp.fall);
   const y=sp.y0 - f*f*7.5;
   box(sp.x,y,sp.z,5.9,.65,4.2,0x586068,f*.4,0,f*.55);
   if(lightMode>=1&&f===0)light(sp.x,y+.8,sp.z-1.8,.22,.22,.22,0xffe4a0);
  }

  // Vehicles (with glowing headlights at sunset/night!)
  for(const c of cars){
   if(max(abs(c.x),abs(c.z))>64)continue;
   const ang=c.cross?PI/2:0;
   box(c.x,c.y,c.z,.78,.54,1.65,c.col,c.drift*6,ang,c.drift*3.5);
   box(c.x,c.y+.34,c.z,.66,.26,.85,0x223648,0,ang);
   if(lightMode>=1&&!c.stopped){
    const hx=c.cross?c.x+c.s*.88:c.x,hz=c.cross?c.z:c.z+c.s*.88;
    light(hx,c.y-.02,hz,.28,.14,.28,0xfff2c2);
   }
  }

  // Cargo ships & wakes in the harbour bay
  for(const sh of ships){
   const wy=-seaDrawback;
   box(sh.x,wy+.45,sh.z,sh.len,1.3,2.5,sh.col);
   box(sh.x-sh.dir*sh.len*.25,wy+1.55,sh.z,sh.len*.24,1.5,1.9,0xeef3f6);
   box(sh.x+sh.dir*sh.len*.15,wy+1.35,sh.z,sh.len*.45,.9,1.8,0xc46b38);
   light(sh.x-sh.dir*sh.len*.65,wy+.06,sh.z,sh.len*.5,.05,1.4,0xbce8f5);
  }

  // Permanent crater rim boulders & cooling molten core (or boiling steam if flooded by seawater!)
  for(const cr of craters){
   const cool=clamp(1-cr.age/12,0,1);
   const cy=terrainAt(cr.x,cr.z);
   if(cool>.05){
    if(cy<-.15){
     // Seawater flooded crater: rising hot hydrothermal steam plumes above water level
     for(let s=0;s<4;s++)smoke(cr.x+sin(t+s*2)*cr.R*.32,1.1+((t*1.6+s*.7)%2.5),cr.z+cos(t*1.2+s*2)*cr.R*.32,cr.R*.55*cool,0xd9e8ec);
    }else{
     glow(cr.x,cy+1.2,cr.z,cr.R*1.45*cool,0xff6820);
    }
   }
   for(let j=0;j<20;j++){
    const ang=j*TAU/20+cr.x;
    const rad=cr.R*(.98+sin(j*7)*.14);
    const rx=cr.x+cos(ang)*rad,rz=cr.z+sin(ang)*rad;
    stone(rx,terrainAt(rx,rz)+.22,rz,1.25+cr.p*.55,.72+abs(sin(j))*.55,1.15+cr.p*.48,0x3c342e,j,ang);
   }
  }

  // Earthquake fault scarp fissure rocks
  for(const p of cracks)if(t>=p.start){
   const gy=terrainAt(p.x,p.z);
   box(p.x,gy+.12,p.z,3.4,.18,.82,0x221719,0,-p.angle);
  }

  // Gravity-flowing lava streams (glowing incandescent core -> cooling basalt crust)
  for(const p of lava){
   const hot=!p.cold&&p.age<6.5;
   const ly=terrainAt(p.x,p.z);
   stone(p.x,ly+.35,p.z,2.4,.68,2.4,hot?0xb82910:0x2b262c);
   if(hot)magma(p.x,ly+.62,p.z,1.75,.34,1.75,sin(t*7+p.x)>.35?0xffd242:0xff5a14);
  }

  // Active events (tsunami wave walls, meteors, seismic rings, Plinian plumes)
  for(const e of events)if(e.k===2)drawWave(e,fronts[wi++]);else drawEvent(e);

  // Ballistic ejecta & smoke particles
  for(const p of particles){
   if(p.smoke){
    const w=p.size*(1+p.age*.85)*min(1,(p.life-p.age)*1.4);
    smoke(p.x,p.y,p.z,w*1.75,p.color);
   }else magma(p.x,p.y,p.z,p.size,p.size,p.size,p.color,p.age*8);
  }

  // Damage map overlay (color-coded building status + crater radius rings)
  if(overlay){
   for(const b of buildings){
    const col=b.fall>=0?0xff3b2f:b.fire>0?0xff7a22:b.hp<.999?0xffbe2e:b.wet?0x38baff:0x4ce09a;
    const gy=terrainAt(b.x0,b.z0);
    light(b.x0,b.fall>=0?gy+2.2:gy+b.h*1.42+1.6,b.z0,3.1,.28,3.1,col);
   }
   for(const cr of craters)putRing(cr.x,max(.4,terrainAt(cr.x,cr.z)+1.2),cr.z,cr.R*1.15,0xff5238,.8);
  }

  for(const b of batches.slice(staticCount))if(b.count){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
  seaMat.uniforms.clock.value=t;
  floodMat.uniforms.clock.value=t;
  renderer.render(scene,camera);
  observe();
  if(t>=noticeUntil){
   $('output').textContent=destroyed===TOTAL_BLDG?'도시 철거 완료 · 복구로 다시 시작하세요':modes[mode][2];
   noticeUntil=Infinity
  }
 }

 // ==========================================================================
 // 13. CAMERA CONTROLS, RAYCAST TARGETING & LIFECYCLE
 // ==========================================================================
 let panX=-4,panZ=2,carry=0;
 const touches=new Map(),ray=new T.Raycaster(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),-1.1);
 let pinch=0,raf=0,last=performance.now(),disposed=false;

 function pose(){
  const distance=148/min(1,camera.aspect*1.28)/zoom;
  scene.fog.near=distance+24;scene.fog.far=distance+260;
  const offset=smallMotion?0:shake;
  camera.position.set(
   panX+distance*cos(pitch)*sin(yaw)+offset*sin(t*74),
   distance*sin(pitch)+offset*cos(t*51),
   panZ+distance*cos(pitch)*cos(yaw)
  );
  camera.lookAt(panX,3,panZ);camera.updateMatrixWorld()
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
   const len=pinchSize();zoom=clamp(zoom*len/pinch,.55,3.8);pinch=len;
   const scale=56/(min(canvas.clientWidth,canvas.clientHeight)*zoom);
   panX=clamp(panX-scale*(dx*cos(yaw)+dy*sin(yaw)),-58,58);
   panZ=clamp(panZ-scale*(dy*cos(yaw)-dx*sin(yaw)),-52,52)
  }else if(p.drag||hypot(p.x-p.sx,p.y-p.sy)>7){
   p.drag=true;
   if(p.btn===2||e.shiftKey){
    const scale=95/(min(canvas.clientWidth,canvas.clientHeight)*zoom);
    panX=clamp(panX-scale*(dx*cos(yaw)+dy*sin(yaw)),-58,58);
    panZ=clamp(panZ-scale*(dy*cos(yaw)-dx*sin(yaw)),-52,52)
   }else{
    yaw-=dx*.0085;pitch=clamp(pitch+dy*.0055,.24,1.46)
   }
  }
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  const p=touches.get(e.pointerId);touches.delete(e.pointerId);
  if(!p||paused||p.drag||e.type!=='pointerup'||hypot(e.clientX-p.sx,e.clientY-p.sy)>7)return;
  const b=canvas.getBoundingClientRect();
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
  // Resolve tall towers first so tapping a skyscraper hits its base
  const bounds=new T.Box3(),hit=new T.Vector3();let nearest=Infinity,target=null;
  for(const tower of buildings)if(tower.fall<0){
   const {x,z,w,d,h}=tower,gy=terrainAt(x,z);
   bounds.min.set(x-w/2,gy,z-d/2);bounds.max.set(x+w/2,gy+h*1.42+1,z+d/2);
   if(ray.ray.intersectBox(bounds,hit)&&hit.distanceTo(camera.position)<nearest){
    nearest=hit.distanceTo(camera.position);target=tower
   }
  }
  if(target)trigger(target.x,target.z);
  else if(ray.ray.intersectPlane(plane,point)&&max(abs(point.x),abs(point.z))<72)trigger(clamp(point.x,-62,62),clamp(point.z,-56,56));
  else notify('해안 도시나 인근 바다를 탭하세요')
 };
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*exp(-e.deltaY*.001),.55,3.8)};

 function select(i){
  mode=i;
  root.querySelectorAll('[data-power]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===mode)));
  button('config').textContent=setting(i,level)+' ⚙';
  notify(modes[i][2])
 }
 root.querySelectorAll('[data-power]').forEach((b,i)=>b.onclick=()=>select(i));
 button('light').onclick=()=>{lightMode=(lightMode+1)%3;lighting()};
 button('camera').onclick=()=>{yaw=.51;pitch=.58;zoom=1;panX=-4;panZ=2};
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
    +'<br><br>드래그 회전 · 두 손가락 확대/이동 · 낮/노을/밤 전환<br>재난 선택 후 도시나 바다를 탭하세요.'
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
  if(!touches.size&&!events.length&&!particles.length&&!buildings.some(b=>b.fall>=0&&b.fall<1)&&now-last<32)return;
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
