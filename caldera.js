// Caldera – one world unit is one traffic lane. All events use simulation seconds.
function startCaldera(view,exit){
 const T=window.THREE,{sin,cos,PI,hypot,abs,min,max}=Math,TAU=2*PI;
 const clamp=(x,a,b)=>min(b,max(a,x)),rnd=n=>Math.random()*n;
 const modes=[
  ['운석','#ffad65','도시를 탭해 운석을 떨어뜨리세요','M3 20 10 5l1 6L24 1l-6 12 6-2L15 23A8 8 0 0 1 3 20M7 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  ['지진','#ffdc87','진앙을 탭해 단층과 여진을 만드세요','M1 12h6l3-9 4 20 4-15 2 4h5M4 18h4m9 0h5'],
  ['쓰나미','#77eaff','탭한 곳을 향해 가까운 해안에서 파도가 밀려와요','M2 21Q6 20 8 11C12-2 25 4 24 12Q17 6 16 14Q16 20 24 21ZM1 24h23'],
  ['화산','#ff8875','분화할 곳을 탭해 용암을 흘려보내세요','M2 22 10 10h6l8 12ZM13 7V1M8 8 4 4m14 4 4-4M8 15l4-2 2 4 3-4']
 ];
 view.innerHTML=`<div id="caldera"><canvas aria-label="자연재해 해안 도시"></canvas>
 <header><button data-a="exit">‹ 목록</button><b>해안 재난 실험실</b><button data-a="pause">일시정지</button></header>
 <div class="readout"><em class="phase"></em><em class="timer"></em><strong></strong><i></i><span></span></div>
 <aside><button data-a="report">피해 분석</button><button data-a="overlay" aria-pressed="false">피해 지도</button></aside>
 <footer><output aria-live="polite"></output><div class="tools">
 <button data-a="config">조건</button><button data-a="slow" aria-pressed="false">느리게</button><button data-a="light">노을</button>
 <button data-a="camera">시점 복귀</button><button data-a="reset">복구</button></div>
 <div class="powers">${modes.map(([name,color,,path],i)=>`<button data-power="${i}" style="--accent:${color}"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"><path d="${path}"/></svg>${name}</button>`).join('')}</div></footer>
 <dialog><h2></h2><p></p><div></div></dialog></div>`;
 const root=view.firstChild,$=q=>root.querySelector(q),canvas=$('canvas'),dialog=$('dialog');
 const button=k=>$('[data-a="'+k+'"]');
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,antialias:window.hanpanQuality!==0,alpha:false})}
 catch{
  root.innerHTML='<div style="text-align:center;padding:24vh 20px">3D 도시를 열 수 없어요. WebGL을 지원하는 환경에서 다시 시도해 주세요.<br><br><button>목록으로</button></div>';
  $('button').onclick=exit;return ()=>{}
 }
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.2,520);
 const hemi=new T.HemisphereLight(0xfff5e0,0x79838d,1.6),sun=new T.DirectionalLight(0xffedce,2);
 renderer.shadowMap.enabled=window.hanpanQuality!==0;
 renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 sun.castShadow=true;sun.shadow.mapSize.setScalar(window.hanpanQuality===2?2048:1024);
 Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:.5,far:135});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00022;sun.shadow.normalBias=.035;
 sun.position.set(-36,55,-23);scene.add(hemi,sun);
 const resources=new Set(),keep=o=>(resources.add(o),o);
 const cube=keep(new T.BoxGeometry()),rock=keep(new T.DodecahedronGeometry(.5));
 const matte=keep(new T.MeshLambertMaterial()),bright=keep(new T.MeshBasicMaterial());
 const dummy=new T.Object3D(),tint=new T.Color(),batches=[];
 function batch(shape,paint,n){
  const mesh=keep(new T.InstancedMesh(shape,paint,n));
  mesh.frustumCulled=false;scene.add(mesh);mesh.count=0;
  mesh.receiveShadow=!paint.transparent&&paint!==bright;mesh.castShadow=mesh.receiveShadow&&n<6000;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const put=(x,y,z,w,h,d,col,rx=0,ry=0,rz=0)=>{
   if(mesh.count>=n)return;
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
   mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count++,tint.set(col))
  };
  batches.push(mesh);return put
 }
 function texture(w,h,paint){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  paint(el.getContext('2d'));
  const tex=keep(new T.CanvasTexture(el));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=min(4,renderer.capabilities.getMaxAnisotropy());return tex
 }
 function windows(style){
  const tex=texture(512,256,g=>{
   const panels=style===0?9:6;
   const pitch=512/panels;
   g.fillStyle=['#303c45','#d4cfc5','#9b9b91'][style];g.fillRect(0,0,512,256);
   for(let row=0;row<2;row++)for(let i=0;i<panels;i++){
    const x=i*pitch,y=row*128,lit=(i*7+row*3+style)%11===2;
    const band=style===0?3:style===1?11:7;
    const grad=g.createLinearGradient(0,y,0,y+121);
    grad.addColorStop(0,lit?'#ecd0a0':'#97aebc');grad.addColorStop(.65,lit?'#ad8d64':'#354553');grad.addColorStop(1,'#192734');
    g.fillStyle='#171f26';g.fillRect(x+band-2,y+6,pitch-band*2+4,102);
    g.fillStyle=grad;g.fillRect(x+band,y+12,pitch-band*2,91);
    g.fillStyle='#d6dbd688';g.fillRect(x+band,y+12,2,90);
    g.fillStyle='#152538aa';g.fillRect(x+band,y+39,pitch-band*2,4);
    if(style===2){g.fillStyle='#928879';g.fillRect(x,y+87,pitch,23);g.fillStyle='#ece7d6';g.fillRect(x,y+87,pitch,4)}
    g.fillStyle='#121b2388';g.fillRect(x,y+115,pitch,9)
   }
  });
  return batch(cube,keep(new T.MeshPhongMaterial({map:tex,shininess:style?20:83,specular:style?0x222426:0x657d89})),680)
 }
 const ground=batch(cube,matte,6400),grove=batch(rock,matte,4400);
 const staticCount=batches.length;
 const walls=[0,1,2].map(windows);
 const box=batch(cube,matte,2700),stone=batch(rock,matte,600),light=batch(cube,bright,1200);
 const magma=batch(rock,bright,1000);

 // A tiled multiscale height field supplies fine detail for sea, smoke and terrain.
 let state=14983;
 const sample=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const field=Float32Array.from({length:65536},sample);
 function noise2(x,y){
  const i=Math.floor(x),j=Math.floor(y),l=i&255,r=i+1&255,a=(j&255)*256,b=(j+1&255)*256;
  let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
  return (field[l+a]*(1-u)+field[r+a]*u)*(1-v)+(field[l+b]*(1-u)+field[r+b]*u)*v
 }
 function fbm(x,y){
  let f=0;
  for(let s=1;s<=32;s*=2)f+=noise2(x*s,y*s)/s;
  return f
 }
 const detail=texture(512,512,g=>{
  const im=g.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   const k=(x+512*y)*4;
   im.data[k]=fbm(x/64,y/64)*128;
   im.data[k+1]=noise2(x/8,y/8)*255;im.data[k+2]=sample()*255;im.data[k+3]=255
  }
  g.putImageData(im,0,0)
 });
 detail.wrapS=detail.wrapT=T.RepeatWrapping;detail.colorSpace=T.NoColorSpace;
 // Separate the light-emitting core from the advected, light-absorbing ash.
 const glowMap=texture(128,128,g=>{
  const grad=g.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#fff');grad.addColorStop(.24,'#ffd681c0');grad.addColorStop(.6,'#ff983753');grad.addColorStop(1,'#ff6a0000');
  g.fillStyle=grad;g.fillRect(0,0,128,128)
 });
 const billowMap=texture(256,256,g=>{
  const img=g.createImageData(256,256);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const k=4*(y*256+x),r=hypot(x-128,y-128)/121;
   const n=fbm(x/48+12,y/48+22),density=clamp(1.05-r+(n-1)*.78,0,1);
   img.data[k]=img.data[k+1]=img.data[k+2]=clamp(133+82*n-y*.28,0,255);
   img.data[k+3]=density*clamp(1-r,0,1)**.34*255
  }
  g.putImageData(img,0,0)
 });
 function sprite(tex,add,cap){
  const emit=batch(keep(new T.PlaneGeometry()),keep(new T.MeshBasicMaterial({map:tex,transparent:true,
   blending:add?T.AdditiveBlending:T.NormalBlending,depthWrite:false})),cap);
  return (x,y,z,r,color)=>emit(x,y,z,r,r,1,color,camera.rotation.x,camera.rotation.y,camera.rotation.z)
 }
 const smoke=sprite(billowMap,false,480),glow=sprite(glowMap,true,220);
 const flare=new T.PointLight(0xff8137,0,36,1.7);scene.add(flare);
 function radiate(x,y,z,power){
  if(flare.intensity<power){flare.position.set(x,y,z);flare.intensity=power}
 }
 // Irregular ridges, eroded channels and a recessed caldera rim.
 const crater=keep(new T.PlaneGeometry(1,1,96,28));
 const pos=crater.attributes.position,col=new Float32Array(pos.count*3);
 for(let j=0;j<=28;j++)for(let k=0;k<=96;k++){
  const a=TAU*k/96,u=j/28,f=fbm(cos(a)*3+u,sin(a)*3+u);
  const r=.68+u*(5.6+.85*(f-1));
  const h=(1-u)**1.64*(6.5+1.4*(f-1))*(j===0?.61:1);
  pos.setXYZ(j*97+k,r*cos(a),h,r*sin(a));
  tint.set(j<2?0xea511b:0x4d403c).multiplyScalar(.34+f*.69).toArray(col,(j*97+k)*3)
 }
 crater.setAttribute('color',new T.BufferAttribute(col,3));crater.computeVertexNormals();
 const volcano=batch(crater,keep(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})),6);
 function eruption(e){
  renderer.shadowMap.needsUpdate=true;
  const {x,z,a,p}=e,h=min(1,a,7-a)*Math.sqrt(p);
  volcano(x,0,z,h,h,h,0xffffff);
  glow(x,6*h,z,9*h,0xff8135);radiate(x,7*h,z,210*h);
  for(let j=0;j<23;j++){
   const u=(a*.4+j*.618)%1;
   if(u>a*.4)continue;
   const r=(6+u*17)*min(1,(1-u)*6)*h;
   smoke(x+u*6+sin(24*j+u*5)*u*4,5*h+u*18,z+cos(45*j+u*6)*u*4,r,u<.17?0xa16040:0x514c49)
  }
  for(let j=0;j<5;j++){
   const angle=e.phase+j*TAU/5;
   for(let k=1;k<13;k++){
    const u=k/13,r=(.6+u*5)*h,l=angle+.08*sin(k*2+j);
    magma(x+cos(l)*r,6*h*(1-u)**1.61+.11,z+sin(l)*r,.66*h,1.14*h,.74*h,sin(t*8-k+j)>0?0xff9821:0xe34510,0,l)
   }
  }
 }
 const sea=keep(new T.ShaderMaterial({
  uniforms:{clock:{value:0},deep:{value:new T.Color()},shore:{value:new T.Color()},waves:{value:detail}},
  vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`varying vec3 p;uniform sampler2D waves;uniform float clock;uniform vec3 deep,shore;
   void main(){
    vec2 q=p.xz;
    float t=clock*.009;
    vec3 a=texture2D(waves,q*vec2(.017,.044)+vec2(t,t*.7)).rgb;
    vec3 b=texture2D(waves,q.yx*vec2(.065,.038)-vec2(t,t*.4)).rgb;
    vec2 n=(a.rg+b.gr-1.)*vec2(.17,.27);
    vec3 normal=normalize(vec3(n.x,1.,n.y));
    vec3 eye=normalize(cameraPosition-p);
    float edge=max(abs(q.x),abs(q.y))-26.;
    float fresnel=pow(1.-max(0.,dot(normal,eye)),3.);
    float sun=max(0.,dot(reflect(-eye,normal),normalize(vec3(-.54,.84,-.46))));
    vec3 ocean=mix(shore,deep,smoothstep(1.,25.,edge+8.*(a.r-.5)));
    vec3 col=ocean*(.64+.68*b.r+.2*n.y)+vec3(.51,.62,.67)*fresnel;
    col+=vec3(1.,.86,.64)*(.54*pow(sun,64.)+1.5*pow(sun,256.));
    col+=.24*smoothstep(.59,.9,b.g)*exp(-abs(edge-.45+a.r*.7)*1.45);
    col=mix(col,vec3(.44,.56,.65),smoothstep(64.,196.,length(q)));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 }));
 const water=new T.Mesh(keep(new T.PlaneGeometry(950,950)),sea);
 water.rotation.x=-PI/2;water.position.y=-.72;scene.add(water);
 // The central reclamation district meets hills, estuaries and an open southern bay.
 const terrainGeo=keep(new T.PlaneGeometry(270,270,224,224));
 terrainGeo.rotateX(-PI/2);
 const xyz=terrainGeo.attributes.position,terrainColors=new Float32Array(xyz.count*3);
 for(let i=0;i<xyz.count;i++){
  const x=xyz.getX(i),z=xyz.getZ(i),d=max(abs(x),abs(z));
  const f=fbm(x*.047+9,z*.047+31),rise=clamp((d-26)/15,0,1);
  const slope=clamp((-z-x*.28+6)/42,0,1.2);
  const y=-1.8+rise*(slope*(f*12-6.2)+max(0,d-58)*.095+(f-1.12)*5)*clamp((abs(x-36)-9)/9+max(0,-z-9)/12,0,1);
  xyz.setY(i,y);
  tint.set(y<.2?0xb4a484:y>12?0x47574d:0x405739);
  tint.multiplyScalar(.57+noise2(x*.47,z*.47)*.9);
  tint.toArray(terrainColors,3*i);
 }
 terrainGeo.setAttribute('color',new T.BufferAttribute(terrainColors,3));terrainGeo.computeVertexNormals();
 const terrain=new T.Mesh(terrainGeo,keep(new T.MeshLambertMaterial({vertexColors:true})));
 terrain.receiveShadow=true;scene.add(terrain);
 let evening=false;
 function lighting(){
  scene.background=new T.Color(evening?0xdba48a:0x9db4c3);
  scene.fog=new T.Fog(scene.background,evening?94:125,260);
  sea.uniforms.deep.value.set(evening?0x283645:0x15374c);
  sea.uniforms.shore.value.set(evening?0x74675d:0x315c62);
  hemi.color.set(evening?0x9a9ec7:0xd1e2f2);sun.color.set(evening?0xff9953:0xffe4c1);
  renderer.shadowMap.needsUpdate=true;
  sun.position.y=evening?16:41;
  hemi.intensity=evening?1.2:1.55;sun.intensity=evening?2.65:3.05;
  button('light').textContent=evening?'낮':'노을'
 }
 lighting();
 const buildings=[],cars=[],events=[],particles=[],ruins=[],cracks=[],lava=[];
 let seed=331;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 ground(0,-1,0,52,1.85,52,0x839aa8);
 ground(0,-.06,0,51,.12,51,0x41464b);
 for(let i=-2;i<=2;i++){
  for(let k=-24;k<=24;k+=2){
   ground(i*10,.02,k,.08,.02,.9,0xffda7c);ground(k,.02,i*10,.9,.02,.08,0xffda7c)
  }
  for(const sign of [-1,1]){
   ground(sign*25.65,.09,i*10,.54,.4,9.95,0x87847a);
   ground(i*10,.09,sign*25.65,9.95,.4,.54,0x87847a)
  }
 }
 for(let x=-15;x<=15;x+=10)for(let z=-15;z<=15;z+=10){
  ground(x,.1,z,7.7,.2,7.7,0x87898b);
  for(const dx of [-1,1])for(const dz of [-1,1]){
   const X=x+dx*1.83,Z=z+dz*1.83;
   const h=1+Math.floor(random()*4+max(0,13-hypot(X,Z))*.65);
   const w=2.4+random()*.7;
   const col=[0xdde1dd,0xc3bab0,0x9db4c2,0xd6caba,0xacb1b6][Math.floor(random()*5)];
   const style=buildings.length%5;
   buildings.push({x:X,z:Z,x0:X,z0:Z,h:h>=7?h+2:h,w,col,style});
   ground(X+.37,.214,Z-.3,w+.54,.025,w+.42,0x565d60)
  }
 }
 for(let i=0;i<44;i++){
  const s=i%2?1:-1,p=i*2.37%48-24,x=i%4<2?p:23*s,z=i%4<2?23*s:p;
  ground(x,.1,z,2.9,.17,2.9,0x485d35);ground(x,.72,z,.22,1,.22,0x624331);
  grove(x,1.5,z,1.6,1.9,1.6,i%3?0x294632:0x526340,0,i);
 }
 for(let i=0;i<38;i++){
  const s=i%2?1:-1,lane=(i%5-2)*10+s*.58;
  cars.push({s,lane,start:random()*48-24,cross:i%4<2,col:[0xffbf32,0xf15544,0xe5effa,0x4ac6d3][i%4]})
 }
 for(let i=0;i<4900;i++){
  const k=Math.floor(sample()*xyz.count),y=xyz.getY(k);
  if(y<.45||y>18)continue;
  const r=.8+sample()*1.5;
  grove(xyz.getX(k),y+.45,xyz.getZ(k),r,1.7*r,r,i%2?0x263e32:0x344b33,0,i)
 }
 // Pavement, lane dividers, street lights and pedestrian crossings.
 for(let i=-2;i<=2;i++){
  const v=i*10;
  for(let n=-2;n<=2;n++)for(const sign of [-1,1]){
   const k=n*10+sign*1.76;
   for(let j=-3;j<=3;j++){
    ground(v+j*.29,.025,k,.15,.025,.54,0xcaced0);
    ground(k,.025,v+j*.29,.54,.025,.15,0xcaced0)
   }
  }
  for(let j=-23;j<=23;j+=4){
   ground(v+1.12,.028,j,.045,.018,3.65,0xb3b4a8);
   ground(j,.028,v-1.12,3.65,.018,.045,0xb3b4a8);
   ground(v-1.29,.84,j,.05,1.68,.05,0x485359);
   ground(v-1.09,1.68,j,.44,.07,.1,0xb0ac92)
  }
 }
 for(let i=0;i<420;i++){
  const side=i%4,x=sample()*49-24.5,z=(side<2?-1:1)*(21.9+sample()*2.5),r=.3+sample()*.85;
  grove(side%2?x:z,.34+sample()*.62,side%2?z:x,r,r*1.5,r,i%2?0x304b38:0x5c693a,i)
 }
 for(let j=0;j<48;j++){
  const x=-17+j%12*2.38,z=-22.1-Math.floor(j/12)*.84;
  ground(x,.55,z,2.23,.94,.76,[0x803c2d,0x485e72,0x938574,0x49514e,0x994b2e][j%5])
 }
 for(let i=0;i<5;i++){
  const s=i%2?1:-1;
  ground(28*s,-.12,i*8-16,6,.3,2.2,0xa27759)
 }
 // Harbour beacons and a curved breakwater.
 for(const sign of [-1,1]){
  for(let j=0;j<13;j++){
   const x=sign*(23-j*.53),z=sign*(25+j*.92);
   ground(x,-.39,z,1.6,1.4,1.16,0x657475,0,-.52)
  }
  for(let j=0;j<6;j++)ground(16.6*sign,j*.91+.49,36*sign,2-j*.16,1,2-j*.16,j%2?0xe6573a:0xffeee2);
  ground(16.6*sign,5.56,36*sign,2,.42,2,0x1b384a);
  ground(16.6*sign,6.1,36*sign,1.34,.85,1.34,0xffdd75)
 }
 let t=0,paused=false,slow=false,mode=0,zoom=1,yaw=.51,pitch=.64,shake=0,noticeUntil=0;
 let destroyed=0,used=0,shown='',audio,noise,muted=false;
 const smallMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const badges=['네 재난 모두 사용','재난 3개 겹치기','용암을 파도로 식히기','도시 전체 철거'];
 const key='hanpan.caldera.medals';
 let medals=Number(localStorage.getItem(key))&15;
 // Scaled scenario parameters. Values describe the scenario, not a real-world risk estimate.
 const scaleNames=[['충돌체 직경','m',25],['지진 규모','',6.5],['입사 파고','m',8],['분출 강도','%',100]];
 let level=1,retrofit=false,overlay=false,since=0,run=null,lastReport=null;
 const runs=[];
 const metrics=()=>({
  lost:destroyed,
  hurt:buildings.filter(b=>b.hp>0&&b.hp<.999).length,
  wet:buildings.filter(b=>b.wet).length,
  loss:Math.round(buildings.reduce((n,b)=>n+1-clamp(b.hp,0,1),0)*100/64)
 });
 function setting(k,p){
  const [,unit,v]=scaleNames[k];
  return (k===1?'M '+(v+2*Math.log2(p)).toFixed(1):Math.round(v*p)+unit)
 }
 function report(){
  if(!run)return;
  lastReport={...run,...metrics(),duration:t-since};
  runs.unshift(lastReport);runs.length=min(runs.length,6);run=null
 }
 function setup(){
  paused=true;touches.clear();audio?.suspend().catch(()=>{});
  const k=mode;
  $('dialog h2').textContent='실험 조건';
  const p=$('dialog p');
  p.innerHTML=`<label>${modes[k][0]} · ${scaleNames[k][0]} <b id="scaleValue"></b><input type="range" min="60" max="160" step="10" value="${Math.round(level*100)}"></label>
   <label><input type="checkbox" ${retrofit?'checked':''}> 구조 보강 · 건물 내력 35% 증가</label>
   <small>변경값은 다음 재난부터 적용됩니다. 같은 지점 재시험은 현재 도시를 초기화합니다.</small>
   <small>가상 해안 지구 · 게임용 근사 모델 · 실제 재해 예측 불가</small>`;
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
  $('dialog h2').textContent='피해 분석';
  const rows=run?[{...run,...metrics(),active:true},...runs]:runs;
  const p=$('dialog p');
  p.innerHTML='<small>건물 64동 · 손실률은 건물별 내력 손실의 평균입니다.</small>';
  for(const r of rows.slice(0,5)){
   const line=document.createElement('span');line.className='resultLine';
   line.innerHTML=`<b>${modes[r.k][0]} ${setting(r.k,r.p)}${r.multi?' 외 '+r.multi+'회':''} · ${r.reinforced?'보강':'기본'}${r.active?' · 진행 중':''}</b>
   <i style="--p:${r.loss}%"></i>손실 ${r.loss}%　붕괴 ${r.lost}동　손상 ${r.hurt}동　침수 ${r.wet}동
   <small>최초 지점 X ${r.x.toFixed(1)} / Z ${r.z.toFixed(1)}</small>`;
   p.append(line)
  }
  if(!rows.length)p.append('도시를 탭하면 첫 실험이 시작됩니다.');
  const row=$('dialog div');row.replaceChildren();
  const close=document.createElement('button');close.textContent='닫기';close.onclick=resume;row.append(close);
  const edit=document.createElement('button');edit.textContent='실험 조건';edit.onclick=setup;row.append(edit);
  dialog.showModal()
 }
 button('config').onclick=setup;button('report').onclick=results;
 button('overlay').onclick=()=>{
  overlay=!overlay;button('overlay').setAttribute('aria-pressed',String(overlay));
  notify(overlay?'빨강 붕괴 · 주황 손상 · 파랑 침수 · 녹색 정상':'일반 시점')
 };
 function observe(){
  const elapsed=run?t-since:lastReport?.duration||0;
  const clock='T + '+elapsed.toFixed(1).padStart(5,'0')+' s';
  if($('.timer').textContent!==clock)$('.timer').textContent=clock;
  const m=metrics(),label=m.lost+'동 붕괴 · '+m.hurt+'동 손상';
  if(label!==shown){$('.readout strong').textContent=label;shown=label}
  $('.readout i').style.setProperty('--p',m.loss+'%');
  const status='구조 손실 '+m.loss+'%　침수 '+m.wet+'동';
  if($('.readout span').textContent!==status)$('.readout span').textContent=status;
  const top=events.length?'진행 '+events.length+' / 6':'대기';
  if($('.phase').textContent!==top)$('.phase').textContent=top
 }
 // Surface storage on a 1-unit grid. Symmetric edge flux conserves stored
 // water before drainage. Foundations impede flow and steer it along streets.
 const N=52,waterDepth=new Float32Array(N*N),nextDepth=waterDepth.slice();
 const permeability=new Float32Array(N*N).fill(1),heightMap=waterDepth.slice();
 const cell=(x,z)=>clamp(Math.floor(z+26),0,51)*N+clamp(Math.floor(x+26),0,51);
 for(let i=0;i<N*N;i++){
  const x=i%N-25.5,z=Math.floor(i/N)-25.5;
  heightMap[i]=.035*(26-z)+.16*noise2(x*.21,z*.21);
  if(buildings.some(b=>abs(b.x0-x)<b.w*.48&&abs(b.z0-z)<b.w*.48))permeability[i]=.16
 }
 const flooded=batch(cube,keep(new T.MeshPhongMaterial({color:0x92b6c0,transparent:true,opacity:.61,depthWrite:false})),N*N);
 let hydroTime=0,wet=false;
 function flood(dt){
  hydroTime+=dt;
  if(hydroTime<.05)return;
  hydroTime=0;
  const fronts=events.filter(e=>e.k===2);
  if(!wet&&!fronts.length)return;
  nextDepth.set(waterDepth);
  function flow(i,j){
   const diff=waterDepth[i]+heightMap[i]-waterDepth[j]-heightMap[j];
   const q=clamp(diff*.21,-waterDepth[j]*.23,waterDepth[i]*.23)*min(permeability[i],permeability[j]);
   nextDepth[i]-=q;nextDepth[j]+=q
  }
  wet=false;
  for(let i=0;i<N*N;i++){
   const x=i%N-25.5,z=Math.floor(i/N)-25.5;
   for(const e of fronts){
    const {v,d}=waveDistance(e,x,z);
    if(d>=0&&d<2.1&&abs(v)<14)nextDepth[i]=max(nextDepth[i],e.p*1.55*(1-(v/14)**2)*permeability[i]*(1.1-heightMap[i]*.55))
   }
   if(i%N!==51)flow(i,i+1);
   if(i<N*(N-1))flow(i,i+N)
  }
  for(let i=0;i<N*N;i++){
   waterDepth[i]=max(0,nextDepth[i]*.975-.003);
   if(waterDepth[i]>.01)wet=true
  }
  for(const b of buildings)if(waterDepth[cell(b.x0,b.z0)]>.11)b.wet=true
 }
 function notify(message,seconds=2.4){$('output').textContent=message;noticeUntil=t+seconds}
 function award(n){
  if(medals&(1<<n))return;
  medals|=1<<n;localStorage.setItem(key,medals);notify('★ '+badges[n],3.5)
 }
 function rumble(f,d,volume){
  if(muted||!hub.sound()||!audio)return;
  if(!noise){
   noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  const now=audio.currentTime,src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
  src.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(f,now);filter.frequency.exponentialRampToValueAtTime(85,now+d);
  gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(volume,now+.034);gain.gain.exponentialRampToValueAtTime(.001,now+d);
  src.connect(filter).connect(gain).connect(audio.destination);src.start(now);src.stop(now+d)
 }
 function reset(){
  for(const list of [particles,events,cracks,ruins,lava])list.length=0;
  renderer.shadowMap.needsUpdate=true;
  report();carry=0;wet=false;waterDepth.fill(0);hydroTime=0;
  destroyed=used=shake=t=noticeUntil=0;
  for(const b of buildings)Object.assign(b,{x:b.x0,z:b.z0,hp:1,wet:false,fall:-1,sway:0,dx:0,dz:0});
  for(const c of cars)Object.assign(c,{stopped:false,p:c.start,x:c.cross?c.start:c.lane,z:c.cross?c.lane:c.start,drift:0,y:.45});
  notify('탭으로 재난 발생 · 드래그 회전 · 두 손가락 확대',5)
 }
 function burst(x,y,z,n,color,smoke=false){
  const cap=window.hanpanReduced?110:230;
  for(let j=0;j<(window.hanpanReduced?n*.55:n);j++){
   if(particles.length>=cap)particles.shift();
   const a=rnd(TAU),v=rnd(smoke?3:11);
   particles.push({x,y,z,vx:cos(a)*v,vz:sin(a)*v,vy:smoke?2+rnd(4):4+rnd(14),color,smoke,size:smoke?2+rnd(3):.13+rnd(.48),age:0})
  }
 }
 function damage(b,amount,dx,dz,resistance=1){
  if(b.fall>=0)return;
  const capacity=resistance*(.86+.055*b.style+.014*b.h);
  b.hp-=amount/capacity;b.sway=min(.21,amount*.16);
  if(b.hp>0)return;
  b.fall=0;destroyed++;
  const length=hypot(dx,dz)||1;b.dx=dx/length;b.dz=dz/length;
  burst(b.x,1,b.z,4,0xc6b3a2,true);
  if(destroyed===64){
   award(3);hub.buzz(40);notify('철거 완료 · 복구를 누르면 새 도시가 시작돼요',4)
  }
 }
 function trigger(x,z){
  if(events.length>=6){notify('동시에 여섯 개까지 발생해요');return}
  const k=mode,angle=abs(x)>abs(z)?(x>0?PI:0):(z>0?-PI/2:PI/2);
  const p=level,resistance=retrofit?1.35:1;
  if(!run){since=t;run={x,z,k,p,reinforced:retrofit,multi:0}}else run.multi++;
  const phase=noise2(77+x*.21,87+z*.21)*TAU;
  const e={k,x,z,p,resistance,phase,a:0,duration:[1.95,3.1,4.5,7][k],dx:cos(angle),dz:sin(angle),hit:new Set()};
  events.push(e);used|=1<<k;
  notify(modes[k][0]+' 발생',1.2);
  if(used===15)award(0);
  if(events.length>=3)award(1);
  try{if(hub.sound()&&!muted){audio??=new AudioContext();audio.resume().catch(()=>{})}}catch{}
  rumble([4200,410,1800,700][k],k===0?.85:2.9,.48);
  if(k===1){
   for(let j=0;j<3;j++){
    let u=x,v=z;
    for(let l=0;l<15;l++){
     const a=e.phase+j*TAU/3+noise2(j*3,l*7)-.5;
     const m=u+cos(a)*2.1,n=v+sin(a)*2.1;
     if(max(abs(m),abs(n))>25)break;
     cracks.push({x:(m+u)/2,z:(n+v)/2,angle:a,start:t+l*.074});
     u=m;v=n
    }
   }
   if(cracks.length>120)cracks.splice(0,cracks.length-120)
  }
 }
 function waveDistance(e,x,z){
  const u=x*e.dx+z*e.dz,v=(x-e.x)*e.dz-(z-e.z)*e.dx;
  return {v,d:e.a*15-32-u-.018*v*v}
 }
 function step(dt){
  t+=dt;shake*=Math.exp(-dt*4);
  for(let j=events.length-1;j>=0;j--){
   const e=events[j];e.a+=dt;const {x,z,k,a,p,resistance}=e;
   if(a>e.duration){events.splice(j,1);renderer.shadowMap.needsUpdate=true;continue}
   if(k===0&&a>=.79&&!e.impacted){
    e.impacted=true;shake=1.2;hub.buzz(32);rumble(3200,2,.91);
    burst(x,1,z,62,0xff9d30);burst(x,1,z,26,0x796560,true);
    for(const c of cars){
     const d=hypot(c.x-x,c.z-z);
     if(d>0&&d<11*p){c.dx=(c.x-x)/d;c.dz=(c.z-z)/d;c.drift=1-d/18}
    }
    ruins.push({x,z,p});if(ruins.length>10)ruins.shift()
   }
   if(k===1){shake=max(shake,.41*(1-a/3.1));if(a<1.3&&Math.random()<dt*22)burst(x+rnd(10)-5,.5,z+rnd(10)-5,4,0xcebfac,true)}
   if(k===3){
    if(a<4.4&&Math.random()<dt*17){burst(x,min(7,a*7),z,4,0xff6c18);burst(x,min(7,a*7),z,2,0x514044,true)}
    if(a>.65&&a<5&&Math.floor((a-.65)*6)>(e.last??-1)){
     e.last=Math.floor((a-.65)*6);
     for(let n=0;n<5;n++){
      const u=e.phase+n*TAU/5+sin(n+a*2)*.18,r=2+2.7*(a-.65)*Math.sqrt(p);
      const X=x+cos(u)*r,Z=z+sin(u)*r;
      if(max(abs(X),abs(Z))<25)lava.push({x:X,z:Z,p,resistance,age:0,cold:false})
     }
     if(lava.length>260)lava.splice(0,lava.length-260)
    }
   }
   for(const b of buildings){
    if(b.fall>=0||e.hit.has(b))continue;
    const dx=b.x-x,dz=b.z-z,d=hypot(dx,dz);
    if(k===0&&a>.79&&d<(a-.79)*34&&d<13*p){
     damage(b,3.25*p/(1+(d/(5.4*p))**2),dx,dz,resistance);e.hit.add(b)
    }else if(k===1&&d<a*19&&d<16*Math.sqrt(p)){
     b.sway=.085*p;
     const line=abs(sin(1.5*(Math.atan2(dz,dx)-e.phase)))*d;
     if(a>d/19+.41){const demand=p*(.9+Math.exp(-line*.4)*.88+b.h*.055)/(1+(d/12)**2);
      damage(b,demand,dx,dz,resistance);e.hit.add(b)}
    }else if(k===2){
     const f=waveDistance(e,b.x,b.z);
     if(f.d>=0&&abs(f.v)<12){
      const exposure=p*max(0,1-(f.v/14)**2);
      b.wet=true;
      damage(b,exposure**1.6*1.7/(.84+.066*b.h),e.dx,e.dz,resistance);e.hit.add(b);burst(b.x,3,b.z,6,0xcfffff)
     }
    }else if(k===3&&d<4*a&&d<5*Math.sqrt(p)){damage(b,2*p,dx,dz,resistance);e.hit.add(b)}
   }
   if(k===2){
    for(const b of buildings)if(b.fall===1){
     const f=waveDistance(e,b.x,b.z);
     if(abs(f.v)<12&&f.d>0&&f.d<6){
      b.dx=e.dx;b.dz=e.dz;b.x+=dt*e.dx*8;b.z+=dt*e.dz*8
     }
    }
    for(const c of cars){
     const {v,d}=waveDistance(e,c.x,c.z);
     if(abs(v)<13&&d>0&&d<6){c.drift=1;c.dx=e.dx;c.dz=e.dz}
    }
    for(const l of lava)if(!l.cold&&l.age<6){
     const {v,d}=waveDistance(e,l.x,l.z);
     if(abs(v)<13&&d>=0&&d<6){l.cold=true;burst(l.x,1,l.z,2,0xf0ffff,true);award(2)}
    }
   }
  }
  flood(dt);
  for(const l of lava)l.age+=dt;
  if(run&&!events.length&&!lava.some(l=>l.age<6&&!l.cold)&&!wet&&!buildings.some(b=>b.fall>=0&&b.fall<1))report();
  for(const b of buildings){
   b.sway=max(0,b.sway-dt);
   if(b.fall>=0){
    if(b.fall<1){
     renderer.shadowMap.needsUpdate=true;
     b.fall=min(1,b.fall+dt*(1.7-b.h*.055));
     if(b.fall===1){burst(b.x+2*b.dx,1,b.z+2*b.dz,6,0xb6a797,true);shake=max(.13,shake)}
    }
    }else{
    const flow=lava.find(l=>!l.cold&&l.age<6&&(l.x-b.x)**2+(l.z-b.z)**2<4);
    if(flow)damage(b,dt*flow.p*1.45,b.x,b.z,flow.resistance)
   }
  }
  for(const c of cars){
   if(c.drift>0){
    c.x+=dt*c.dx*12;c.z+=dt*c.dz*12;c.drift=max(0,c.drift-dt*.72);c.y=.45+4*c.drift;
    if(!c.drift)c.stopped=true
   }else if(!c.stopped){
    c.p+=dt*c.s*3.8;if(abs(c.p)>24)c.p=-24*c.s;
    if(c.cross)c.x=c.p;else c.z=c.p
   }
  }
  for(let j=particles.length-1;j>=0;j--){
   const p=particles[j];p.age+=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz;
   if(!p.smoke)p.vy-=dt*23;
   if(p.age>2||p.y<0)particles.splice(j,1)
  }
 }
 // Water front in local coordinates. The crest rolls forward before the long tail.
 const wavePaint=keep(new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.87,side:T.DoubleSide,shininess:80}));
 const fronts=Array.from({length:6},()=>{
  const geo=keep(new T.PlaneGeometry(1,1,48,16)),pos=geo.attributes.position;
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(pos.count*3),3));
  const mesh=new T.Mesh(geo,wavePaint);mesh.frustumCulled=false;scene.add(mesh);return mesh
 });
 function wave(e,mesh){
  mesh.visible=true;
  const geo=mesh.geometry,{position,color}=geo.attributes;
  for(let j=0;j<=16;j++)for(let i=0;i<=48;i++){
   const index=j*49+i,v=i*.58-13.92,f=j/16,crest=sin(PI*f**.42)**3;
   const u=e.a*15-32-.018*v*v-f*13+crest*1.7;
   const x=e.dx*u+e.dz*v+e.x*e.dz**2,z=e.dz*u-e.dx*v+e.z*e.dx**2;
   const breakup=noise2(v*.58+e.a*3,f*14);
   const h=(1-(v/14)**4)*(1+crest*e.p*(4.6+breakup*2)+sin(v*4+u)*.18);
   position.setXYZ(index,x,h-.4,z);
   tint.set(crest+breakup*.37>1.03||j===0?0xd8e7e3:crest>.55?0x47828a:0x245263);
   color.setXYZ(index,tint.r,tint.g,tint.b)
  }
  position.needsUpdate=color.needsUpdate=true;geo.computeVertexNormals();
  for(let i=0;i<42;i++){
   const n=49*3+i+3;
   magma(position.getX(n),position.getY(n)+sin(e.a*13+i)*.55,position.getZ(n),.75,.92,.85,0xeaffff)
  }
 }
 function drawEvent(e){
  const {x,z,k,a,p}=e;
  if(k===0){
   if(a<.79){
    const v=.79-a;
    glow(x+v*21,v*43+1,z-v*14,15*p,0xffad54);
    radiate(x+v*21,v*43+1,z-v*14,290*p);
    stone(x+v*21,v*43+1,z-v*14,4,4,4,0x531d17,a*5,a*2);
    for(let j=0;j<14;j++){
     const u=v+j*.019,r=4.4-j*.27;
     smoke(x+u*21,u*43+1,z-u*14,5+j*.52,0x654e41);
     magma(x+u*21,u*43+1,z-u*14,r,r,r,j<4?0xffdc53:0xff6017,a*12+j)
    }
    for(let j=0;j<24;j++)light(x+cos(j*TAU/24)*5,.49,z+sin(j*TAU/24)*5,1,.11,.3,0xff9943,0,-j*TAU/24)
   }else{
    const u=a-.79;
    radiate(x,4,z,850*p*Math.exp(-4*u));
    glow(x,3+4*u,z,38*p*max(0,1-u*1.32),0xff9342);
    for(let j=0;j<26;j++){
     const ang=j*TAU/26,r=(2+u*14)*p;
     smoke(x+cos(ang)*r,1+u,z+sin(ang)*r,(2+u*7)*max(0,1-u*.84),0xbbaa98);
     const radius=sin(j*2.37)*6*p;
     const X=x+cos(j*4)*radius,Y=1+u*(6+j%9),Z=z+sin(j*4)*radius;
     smoke(X,Y,Z,9*p*min(1,(1.16-u)*3),u<.3?0xc67335:0x4c4540);
     if(u<.6)glow(X,Y,Z,(1-u*1.65)*10*p,0xff973b)
    }
   }
  }else if(k===1){
   for(let n=0;n<2;n++){
    const r=(a-n*.71)*12;
    if(r<0||r>18)continue;
    for(let j=0;j<48;j++){
     const ang=j*TAU/48;
     light(x+cos(ang)*r,.39,z+sin(ang)*r,.13,.12,.14*r,0xffd292,0,-ang)
    }
   }
  }else if(k===3)eruption(e)
 }
 function drawWorld(){
  for(let j=staticCount;j<batches.length;j++)batches[j].count=0;
  flare.intensity=0;let wi=0;for(const f of fronts)f.visible=false;
  for(const b of buildings){
   const {x,z,h,w,col,dx,dz}=b,v=max(0,b.fall);
   if(v>=1){
    if(max(abs(x),abs(z))>25)continue;
    for(let j=0;j<min(h+4,12);j++){
     const d=j*.21,U=x+dx*d+sin(j*8+x)*.82,V=z+dz*d+cos(j*8+z)*.82;
     box(U,.31+j*.094,V,1.65+sin(j)*.73,.27,1.42,j%3?0x655f58:0x898680,j*.36,x+j,j*.58);
     if(j%2)stone(U,.3+j*.08,V,1.52,1.02,1.3,0x585555,j,x)
    }
    continue
   }
   const tilt=v*v*1.37,rx=dz*tilt,rz=-dx*tilt+sin(t*27+x)*b.sway*.25;
   const spacing=1.48*(1-v*v*.75);
   for(let j=0;j<h;j++){
    const y=spacing*(j+.5);
    if(v>0&&j/h<v*.87){
     const f=v-j/h;
     box(x+sin(77*j)*f+dx*f*2,.32+j*.15,z+cos(17*j)*f+dz*f*2,w,.29,w*.83,0x77746b,f*.55,f*j*.71,f*.4);
     if(f<.4)smoke(x+sin(j)*1.6,y*.4+1,z+cos(j)*1.6,6,0xb5a899);
     continue
    }
    const taper=b.style===0&&j>h*.55?.78:1;
    walls[b.style%3](x-sin(rz)*y,.25+y*cos(rx)*cos(rz),z+sin(rx)*y,w*taper,1.47,w*taper,b.hp<1?0xb98c80:col,rx,0,rz);
    if(v===0&&b.style===2)box(x,y+.94,z,w+.21,.16,w+.21,0x76818a);
    if(evening&&!v&&j%3===1)light(x,y+.15,z+w*.5,w*.86,.36,.055,0xffca71)
   }
   const y=h*spacing,X=x-sin(rz)*y,Y=.25+y*cos(rx)*cos(rz),Z=z+sin(rx)*y;
   const roof=b.style===0&&h>3?w*.78:w;
   box(X,Y,Z,roof+.12,.24,roof+.12,b.style===1?0x375471:0xa8a9a3,rx,0,rz);
   if(v===0){
    if(h<=3&&b.style!==2){
     for(let j=0;j<2;j++)box(X+(j?1:-1)*w*.25,Y+.58,Z,w*.67,.24,w+.23,b.style===3?0x536573:0x956250,0,0,j?-.48:.48)
    }else if(b.style===1){
     for(let j=0;j<6;j++)light(X+.79*cos(j*TAU/6),Y+.15,Z+.79*sin(j*TAU/6),.14,.06,.14,0xffdc64);
     for(const dx of [-.23,.23])box(X+dx,Y+.15,Z,.12,.06,.91,0xffffff);
     box(X,Y+.15,Z,.5,.06,.11,0xffffff)
    }else {
     box(X,Y+.36,Z,1.2,.64,1,0x687a86);
     for(let m=0;m<3;m++)box(X+.74,Y+.27,Z-.63+m*.59,.37,.45,.43,0x48565c);
     for(const s of [-1,1])box(X,Y+.23,Z+s*(roof*.5-.09),roof,.27,.08,0xcac8bf)
    }
    if(h>=6){box(X,Y+1.4,Z,.12,2.8,.12,0x42424c);light(X,Y+2.84,Z,.25,.22,.25,sin(t*4+x)>0?0xff3838:0xffbc7d)}
   }
  }
  for(const c of cars){
   if(max(abs(c.x),abs(c.z))>25)continue;
   const angle=c.cross?PI/2:0;
   box(c.x,c.y,c.z,.76,.58,1.6,c.col,c.drift*7,angle,c.drift*4);
   box(c.x,c.y+.38,c.z,.65,.28,.8,0x274055,0,angle);
  }
  for(let j=0;j<4;j++){
   const x=32+j*3,z=((t*(1.8+j*.28)+j*21)%77)-8;
   box(x,-.34,z,1.7,.87,4.3,0xe8f1f5);
   box(x,.31,z-.6,1.25,.85,1.5,j%2?0xfe7544:0x355775);
   for(const s of [-1,1])light(x+1.18*s,-.66,z-3,.18,.06,3,0xbceefe,0,-.25*s)
  }
  for(const p of cracks)if(t>=p.start){
   box(p.x,.29,p.z,2.29,.15,.67,0x2d1c22,0,-p.angle);
   light(p.x,.383,p.z,2.18,.04,.15,t-p.start<2?0x3b3023:0x211e1c,0,-p.angle)
  }
  for(const p of ruins){
   stone(p.x,.14,p.z,10*p.p,.68,10*p.p,0x2a2926);
   for(let j=0;j<21;j++){
    const a=j*TAU/21,r=p.p*(4+sin(j*23)*.6);
    stone(p.x+r*cos(a),.26,p.z+r*sin(a),1.64,.6+abs(sin(j)),1.5,0x57483b,j,a)
   }
  }
  if(wet)for(let i=0;i<N*N;i++){
   const h=waterDepth[i];
   if(h>.07)flooded(i%N-25.5,h*.47,Math.floor(i/N)-25.5,1.01,h,1.01,0x759fa5)
  }
  for(const p of lava){
   const hot=!p.cold&&p.age<6;
   stone(p.x,.33,p.z,2.1,.6,2.1,hot?0xc83114:0x39323a);
   if(hot)magma(p.x,.54,p.z,1.55,.31,1.55,sin(t*7+p.x)>.4?0xffca31:0xff621a)
  }
  for(const e of events)if(e.k===2)wave(e,fronts[wi++]);else drawEvent(e);
  for(const p of particles){
   if(p.smoke){
    const w=p.size*(1+p.age)*min(1,2-p.age);
    smoke(p.x,p.y,p.z,w*1.8,p.color)
   }else magma(p.x,p.y,p.z,p.size,p.size,p.size,p.color,p.age*7)
  }
  if(overlay)for(const b of buildings){
   const color=b.fall>=0?0xff4736:b.hp<.999?0xffb12d:b.wet?0x38baff:0x55d9a1;
   light(b.x0,b.fall>=0?1.8:b.h*1.48+1.21,b.z0,2.85,.23,2.85,color)
  }
  for(const b of batches.slice(staticCount))if(b.count){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
  sea.uniforms.clock.value=t;
  renderer.render(scene,camera);
  observe();
  if(t>=noticeUntil){
   $('output').textContent=destroyed===64?'도시 철거 완료 · 복구로 다시 시작하세요':modes[mode][2];noticeUntil=Infinity
  }
 }
 let panX=0,panZ=0,carry=0;
 const touches=new Map(),ray=new T.Raycaster(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0);
 let pinch=0,raf=0,last=performance.now(),disposed=false;
 function pose(){
  const distance=99/min(1,camera.aspect*1.24)/zoom;
  scene.fog.near=distance+8;scene.fog.far=distance+87;
  const offset=smallMotion?0:shake;
  camera.position.set(panX+distance*cos(pitch)*sin(yaw)+offset*sin(t*74),distance*sin(pitch)+offset*cos(t*51),panZ+distance*cos(pitch)*cos(yaw));
  camera.lookAt(panX,2,panZ);camera.updateMatrixWorld()
 }
 function resize(){
  const w=max(1,canvas.clientWidth),h=max(1,canvas.clientHeight);
  touches.clear();
  camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setPixelRatio(min(window.hanpanDpr(2,devicePixelRatio),Math.sqrt(1850000/(w*h))));
  renderer.setSize(w,h,false);pose();
  if(paused)drawWorld()
 }
 function pinchSize(){
  const [a,b]=touches.values();return max(1,hypot(a.x-b.x,a.y-b.y))
 }
 canvas.onpointerdown=e=>{
  if(paused||touches.size>=2)return;
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,drag:false});
  if(touches.size===2){pinch=pinchSize();for(const p of touches.values())p.drag=true}
 };
 canvas.onpointermove=e=>{
  const p=touches.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(touches.size===2){
   const len=pinchSize();zoom=clamp(zoom*len/pinch,.77,2.8);pinch=len;
   const scale=34/(min(canvas.clientWidth,canvas.clientHeight)*zoom);
   panX=clamp(panX-scale*(dx*cos(yaw)+dy*sin(yaw)),-21,21);
   panZ=clamp(panZ-scale*(dy*cos(yaw)-dx*sin(yaw)),-21,21)
  }else if(p.drag||hypot(p.x-p.sx,p.y-p.sy)>7){
   p.drag=true;yaw-=dx*.009;pitch=clamp(pitch+dy*.006,.34,1.46)
  }
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  const p=touches.get(e.pointerId);touches.delete(e.pointerId);
  if(!p||paused||p.drag||e.type!=='pointerup'||hypot(e.clientX-p.sx,e.clientY-p.sy)>7)return;
  const b=canvas.getBoundingClientRect();
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
  // Resolve roofs before roads, so tapping a tall tower hits its foundations.
  const bounds=new T.Box3(),hit=new T.Vector3();let nearest=Infinity,target=null;
  for(const tower of buildings)if(tower.fall<0){
   const {x,z,w,h}=tower;
   bounds.min.set(x-w/2,0,z-w/2);bounds.max.set(x+w/2,h*1.48+1,z+w/2);
   if(ray.ray.intersectBox(bounds,hit)&&hit.distanceTo(camera.position)<nearest){
    nearest=hit.distanceTo(camera.position);target=tower
   }
  }
  if(target)trigger(target.x,target.z);
  else if(ray.ray.intersectPlane(plane,point)&&max(abs(point.x),abs(point.z))<31)trigger(clamp(point.x,-24,24),clamp(point.z,-24,24));
  else notify('섬 안쪽을 탭하세요')
 };
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.77,2.8)};
 function select(i){
  mode=i;
  root.querySelectorAll('[data-power]').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===mode)));
  button('config').textContent=setting(i,level)+' ⚙';
  notify(modes[i][2])
 }
 root.querySelectorAll('[data-power]').forEach((b,i)=>b.onclick=()=>select(i));
 button('light').onclick=()=>{evening=!evening;lighting()};
 button('camera').onclick=()=>{yaw=.51;pitch=.64;zoom=1;panX=panZ=0};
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
  $('dialog p').innerHTML=pause?'도전 기록 · 기기에 저장<br>'+badges.map((s,i)=>(medals&(1<<i)?'★ ':'☆ ')+s).join('<br>')+'<br><br>드래그로 회전 · 두 손가락으로 확대와 이동<br>재난 선택 후 도시를 탭하세요.':'지금 도시의 피해는 사라져요.<br>달성한 도전 기록은 유지됩니다.';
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
  // Static skyline and distant traffic need fewer redraws than active disasters.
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
