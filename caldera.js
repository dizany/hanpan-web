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
 <header><button data-a="exit">‹ 목록</button><b>자연재해</b><button data-a="pause">일시정지</button></header>
 <div class="readout"><strong></strong><i></i><span></span></div>
 <footer><output aria-live="polite"></output><div class="tools">
 <button data-a="slow" aria-pressed="false">느리게</button><button data-a="light">노을</button>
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
 const hemi=new T.HemisphereLight(0xfff5e0,0xa8b2d9,1.6),sun=new T.DirectionalLight(0xffedce,2);
 sun.position.set(-36,55,23);scene.add(hemi,sun);
 const resources=new Set(),keep=o=>(resources.add(o),o);
 const cube=keep(new T.BoxGeometry()),rock=keep(new T.DodecahedronGeometry(.5)),cone=keep(new T.CylinderGeometry(.14,.5,1,12));
 const matte=keep(new T.MeshLambertMaterial()),bright=keep(new T.MeshBasicMaterial());
 const dummy=new T.Object3D(),tint=new T.Color(),batches=[];
 function batch(shape,paint,n){
  const mesh=keep(new T.InstancedMesh(shape,paint,n));
  mesh.frustumCulled=false;scene.add(mesh);mesh.count=0;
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
 const facade=texture(128,64,g=>{
  g.fillStyle='#ecf4ff';g.fillRect(0,0,128,64);
  for(let j=0;j<5;j++){
   const x=j*25+4;g.fillStyle='#233451';g.fillRect(x,7,21,45);
   const grad=g.createLinearGradient(0,9,18,53);
   grad.addColorStop(0,j===3?'#fff4bb':'#87cce8');grad.addColorStop(1,j===3?'#edac62':'#305980');
   g.fillStyle=grad;g.fillRect(x+1,10,19,39);g.fillStyle='#ffffff99';g.fillRect(x+2,11,2,36)
  }
  g.fillStyle='#91a5b8';g.fillRect(0,58,128,6)
 });
 const soft=texture(64,64,g=>{
  const grad=g.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'#fff');grad.addColorStop(.46,'#ffffffad');grad.addColorStop(1,'#ffffff00');
  g.fillStyle=grad;g.fillRect(0,0,64,64)
 });
 const ground=batch(cube,matte,2900),grove=batch(rock,matte,300);
 const staticCount=batches.length;
 const floor=batch(cube,keep(new T.MeshLambertMaterial({map:facade})),640);
 const box=batch(cube,matte,1400),stone=batch(rock,matte,600),light=batch(cube,bright,1200);
 const magma=batch(rock,bright,800),mount=batch(cone,matte,12);
 const cloud=batch(keep(new T.PlaneGeometry()),keep(new T.MeshBasicMaterial({map:soft,transparent:true,opacity:.58,depthWrite:false})),260);
 const sea=keep(new T.ShaderMaterial({
  uniforms:{clock:{value:0},deep:{value:new T.Color()},shore:{value:new T.Color()}},
  vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float clock;uniform vec3 deep,shore;
   void main(){
    float t=clock*.75;
    float d=max(abs(p.x),abs(p.y))-26.;
    float a=sin(p.y*3.+sin(p.x*.66+t)+t)+sin(p.y*5.4-p.x*.7-t*1.4);
    float b=sin(p.x*1.6+p.y*.9+t*.7)+a;
    vec3 col=mix(shore,deep,smoothstep(0.,28.,d+a*1.1));
    col+=vec3(.48,.77,.85)*(smoothstep(2.52,3.,b)*.59+.46*(1.-smoothstep(.1,.85,abs(d-1.+a*.4))));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));
 const water=new T.Mesh(keep(new T.PlaneGeometry(600,600)),sea);
 water.rotation.x=-PI/2;water.position.y=-.72;scene.add(water);
 let evening=false;
 function lighting(){
  scene.background=new T.Color(evening?0xed9983:0xbdefff);
  scene.fog=new T.Fog(scene.background,evening?94:125,260);
  sea.uniforms.deep.value.set(evening?0x453560:0x095682);
  sea.uniforms.shore.value.set(evening?0xc06062:0x21b5b8);
  hemi.color.set(evening?0xc192d7:0xfff5e0);sun.color.set(evening?0xff9652:0xffedce);
  sun.position.y=evening?19:55;
  button('light').textContent=evening?'낮':'노을'
 }
 lighting();
 const buildings=[],cars=[],events=[],particles=[],ruins=[],cracks=[],lava=[];
 let seed=331;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 ground(0,-1,0,52,1.85,52,0x839aa8);
 ground(0,-.06,0,51,.12,51,0x425368);
 for(let i=-2;i<=2;i++){
  for(let k=-24;k<=24;k+=2){
   ground(i*10,.02,k,.08,.02,.9,0xffda7c);ground(k,.02,i*10,.9,.02,.08,0xffda7c)
  }
  for(const sign of [-1,1]){
   ground(sign*25.65,.09,i*10,.54,.4,9.95,0xf7d69c);
   ground(i*10,.09,sign*25.65,9.95,.4,.54,0xf7d69c)
  }
 }
 for(let x=-15;x<=15;x+=10)for(let z=-15;z<=15;z+=10){
  ground(x,.1,z,7.7,.2,7.7,0xb6bec5);
  for(const dx of [-1,1])for(const dz of [-1,1]){
   const X=x+dx*1.83,Z=z+dz*1.83;
   const h=1+Math.floor(random()*4+max(0,13-hypot(X,Z))*.65);
   const w=2.4+random()*.7;
   const col=[0xe3ecee,0xf4bf8b,0xa7d8e4,0xf7dfbf,0xa5b7dc][Math.floor(random()*5)];
   const style=buildings.length%5;
   buildings.push({x:X,z:Z,x0:X,z0:Z,h:h>=7?h+2:h,w,col,style});
   ground(X+.37,.214,Z-.3,w+.54,.025,w+.42,0x637991)
  }
 }
 for(let i=0;i<44;i++){
  const s=i%2?1:-1,p=i*2.37%48-24,x=i%4<2?p:23*s,z=i%4<2?23*s:p;
  ground(x,.1,z,2.9,.17,2.9,0x69ae74);ground(x,.72,z,.22,1,.22,0x624331);
  grove(x,1.5,z,1.6,1.9,1.6,i%3?0x308366:0x81b648,0,i);
 }
 for(let i=0;i<38;i++){
  const s=i%2?1:-1,lane=(i%5-2)*10+s*.58;
  cars.push({s,lane,start:random()*48-24,cross:i%4<2,col:[0xffbf32,0xf15544,0xe5effa,0x4ac6d3][i%4]})
 }
 for(let i=0;i<28;i++){
  const r=45+random()*52,a=i*2.4,x=r*sin(a),z=r*cos(a),h=random()*12+3;
  grove(x,-2,z,h*2,h,h*2,0x497c77,0,a);
  for(let n=0;n<5;n++)grove(x+sin(n*5)*h*.42,h*.34,z+cos(n*5)*h*.32,h*.56,h*.62,h*.5,0x246256,n,a);
  grove(x,.7,z,h*1.55,h*.78,h*1.6,0x639955,0,a)
 }
 for(let i=0;i<5;i++){
  const s=i%2?1:-1;
  ground(28*s,-.12,i*8-16,6,.3,2.2,0xa27759)
 }
 // Harbour beacons and a curved breakwater.
 for(const sign of [-1,1]){
  for(let j=0;j<13;j++){
   const x=sign*(23-j*.53),z=sign*(25+j*.92);
   ground(x,-.39,z,1.62,1.4,1.6,0x788695,0,.5)
  }
  for(let j=0;j<6;j++)ground(16.6*sign,j*.91+.49,36*sign,2-j*.16,1,2-j*.16,j%2?0xe6573a:0xffeee2);
  ground(16.6*sign,5.56,36*sign,2,.42,2,0x1b384a);
  ground(16.6*sign,6.1,36*sign,1.34,.85,1.34,0xffdd75)
 }
 let t=0,paused=false,slow=false,mode=0,zoom=1,yaw=.51,pitch=.81,shake=0,noticeUntil=0;
 let destroyed=0,used=0,shown='',audio,noise,muted=false;
 const smallMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const badges=['네 재난 모두 사용','재난 3개 겹치기','용암을 파도로 식히기','도시 전체 철거'];
 const key='hanpan.caldera.medals';
 let medals=Number(localStorage.getItem(key))&15;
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
  destroyed=used=shake=t=noticeUntil=0;
  for(const b of buildings)Object.assign(b,{x:b.x0,z:b.z0,hp:1,fall:-1,sway:0,dx:0,dz:0});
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
 function damage(b,amount,dx,dz){
  if(b.fall>=0)return;
  b.hp-=amount;b.sway=.26;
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
  const e={k,x,z,a:0,duration:[1.95,3.1,4.5,7][k],dx:cos(angle),dz:sin(angle),hit:new Set(),phase:rnd(TAU)};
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
     const a=e.phase+j*TAU/3+rnd(.98)-.49;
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
   const e=events[j];e.a+=dt;const {x,z,k,a}=e;
   if(a>e.duration){events.splice(j,1);continue}
   if(k===0&&a>=.79&&!e.impacted){
    e.impacted=true;shake=1.2;hub.buzz(32);rumble(3200,2,.91);
    burst(x,1,z,62,0xff9d30);burst(x,1,z,26,0x796560,true);
    for(const c of cars){
     const d=hypot(c.x-x,c.z-z);
     if(d>0&&d<11){c.dx=(c.x-x)/d;c.dz=(c.z-z)/d;c.drift=1-d/18}
    }
    ruins.push({x,z});if(ruins.length>10)ruins.shift()
   }
   if(k===1){shake=max(shake,.41*(1-a/3.1));if(a<1.3&&Math.random()<dt*22)burst(x+rnd(10)-5,.5,z+rnd(10)-5,4,0xcebfac,true)}
   if(k===3){
    if(a<4.4&&Math.random()<dt*17){burst(x,min(7,a*7),z,4,0xff6c18);burst(x,min(7,a*7),z,2,0x514044,true)}
    if(a>.65&&a<5&&Math.floor((a-.65)*6)>(e.last??-1)){
     e.last=Math.floor((a-.65)*6);
     for(let n=0;n<5;n++){
      const u=e.phase+n*TAU/5+sin(n+a*2)*.18,r=2+2.7*(a-.65);
      const X=x+cos(u)*r,Z=z+sin(u)*r;
      if(max(abs(X),abs(Z))<25)lava.push({x:X,z:Z,age:0,cold:false})
     }
     if(lava.length>260)lava.splice(0,lava.length-260)
    }
   }
   for(const b of buildings){
    if(b.fall>=0||e.hit.has(b))continue;
    const dx=b.x-x,dz=b.z-z,d=hypot(dx,dz);
    if(k===0&&a>.79&&d<(a-.79)*34&&d<12){
     damage(b,d<8.6?2:.51,dx,dz);e.hit.add(b)
    }else if(k===1&&d<a*19&&d<15){
     b.sway=.32;
     const line=abs(sin(1.5*(Math.atan2(dz,dx)-e.phase)))*d;
     if(a>d/19+.41){damage(b,d<6||line<3?1:.58,dx,dz);e.hit.add(b)}
    }else if(k===2){
     const f=waveDistance(e,b.x,b.z);
     if(f.d>=0&&abs(f.v)<12){
      damage(b,abs(f.v)<7||b.h<4?1:.7,e.dx,e.dz);e.hit.add(b);burst(b.x,3,b.z,6,0xcfffff)
     }
    }else if(k===3&&d<4*a&&d<5){damage(b,1,dx,dz);e.hit.add(b)}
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
  for(const l of lava)l.age+=dt;
  for(const b of buildings){
   b.sway=max(0,b.sway-dt);
   if(b.fall>=0){
    if(b.fall<1){
     b.fall=min(1,b.fall+dt*(1.7-b.h*.055));
     if(b.fall===1){burst(b.x+2*b.dx,1,b.z+2*b.dz,6,0xb6a797,true);shake=max(.13,shake)}
    }
   }else if(lava.some(l=>!l.cold&&l.age<6&&(l.x-b.x)**2+(l.z-b.z)**2<4))damage(b,dt*1.45,b.x,b.z)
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
   const h=(1-(v/14)**4)*(1+crest*(6+sin(v*2+e.a*6)*.35)+sin(v*4+u)*.18);
   position.setXYZ(index,x,h-.4,z);
   tint.set(crest>.89||j===0?0xc8ffff:crest>.55?0x18caca:0x116bbc);
   color.setXYZ(index,tint.r,tint.g,tint.b)
  }
  position.needsUpdate=color.needsUpdate=true;geo.computeVertexNormals();
  for(let i=0;i<42;i++){
   const n=49*3+i+3;
   magma(position.getX(n),position.getY(n)+sin(e.a*13+i)*.55,position.getZ(n),.75,.92,.85,0xeaffff)
  }
 }
 function drawEvent(e){
  const {x,z,k,a}=e;
  if(k===0){
   if(a<.79){
    const v=.79-a;
    stone(x+v*21,v*43+1,z-v*14,4,4,4,0x531d17,a*5,a*2);
    for(let j=0;j<14;j++){
     const u=v+j*.019,r=4.4-j*.27;
     magma(x+u*21,u*43+1,z-u*14,r,r,r,j<4?0xffdc53:0xff6017,a*12+j)
    }
    for(let j=0;j<24;j++)light(x+cos(j*TAU/24)*5,.49,z+sin(j*TAU/24)*5,1,.11,.3,0xff9943,0,-j*TAU/24)
   }else{
    const u=a-.79;
    for(let j=0;j<48;j++){
     const ang=j*TAU/48,r=2+u*16;
     light(x+cos(ang)*r,.64+sin(u*PI),z+sin(ang)*r,.48,.14,2.4,0xffcc76,0,-ang)
    }
    const r=max(0,1-u*1.6);
    if(r)for(let j=0;j<8;j++)magma(x+cos(j*5)*3,1+u*9,z+sin(j*5)*3,9*r,13*r,9*r,j%2?0xffdf66:0xff6416,j,u*7)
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
  }else if(k===3){
   const h=min(1,a,7-a);
   mount(x,3*h,z,11*h,6*h,11*h,0x432f36);
   magma(x,6*h,z,3*h,.9*h,3*h,0xffbe15);
   for(let j=0;j<7;j++){
    const ang=e.phase+j*TAU/7;
    light(x+3.2*h*cos(ang),3*h,z+3.2*h*sin(ang),7.3*h,.25,.48,0xff5511,0,-ang,-.96)
   }
  }
 }
 function drawWorld(){
  for(let j=staticCount;j<batches.length;j++)batches[j].count=0;
  let wi=0;for(const f of fronts)f.visible=false;
  for(const b of buildings){
   const {x,z,h,w,col,dx,dz}=b,v=max(0,b.fall);
   if(v>=1){
    if(max(abs(x),abs(z))>25)continue;
    for(let j=0;j<4;j++){
     const d=1+j*.6;
     stone(x+dx*d+sin(j*8),.54,z+dz*d+cos(j*8),2.5,1.65,2.3,j%2?0x616879:0x93969b,j,x)
    }
    continue
   }
   const tilt=v*v*1.37,rx=dz*tilt,rz=-dx*tilt+sin(t*27+x)*b.sway*.25;
   const spacing=1.48*(1-v*v*.75);
   for(let j=0;j<h;j++){
    const y=spacing*(j+.5);
    const taper=b.style===0&&j>h*.55?.78:1;
    floor(x-sin(rz)*y,.25+y*cos(rx)*cos(rz),z+sin(rx)*y,w*taper,1.47,w*taper,b.hp<1?0xb98c80:col,rx,0,rz);
    if(v===0&&b.style===2)box(x,y+.94,z,w+.21,.16,w+.21,0x417797);
    if(evening&&!v&&j%3===1)light(x,y+.15,z+w*.5,w*.86,.36,.055,0xffca71)
   }
   const y=h*spacing,X=x-sin(rz)*y,Y=.25+y*cos(rx)*cos(rz),Z=z+sin(rx)*y;
   const roof=b.style===0&&h>3?w*.78:w;
   box(X,Y,Z,roof+.12,.24,roof+.12,b.style===1?0x375471:0xe8eaeb,rx,0,rz);
   if(v===0){
    if(h<=3&&b.style!==2){
     for(let j=0;j<2;j++)box(X+(j?1:-1)*w*.25,Y+.58,Z,w*.67,.24,w+.23,b.style===3?0x306378:0xdc6946,0,0,j?-.48:.48)
    }else if(b.style===1){
     for(let j=0;j<6;j++)light(X+.79*cos(j*TAU/6),Y+.15,Z+.79*sin(j*TAU/6),.14,.06,.14,0xffdc64);
     for(const dx of [-.23,.23])box(X+dx,Y+.15,Z,.12,.06,.91,0xffffff);
     box(X,Y+.15,Z,.5,.06,.11,0xffffff)
    }else box(X,Y+.36,Z,1.2,.64,1,0x687a86);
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
   const x=31+j*3,z=((t*(1.8+j*.28)+j*21)%86)-43;
   box(x,-.34,z,1.7,.87,4.3,0xe8f1f5);
   box(x,.31,z-.6,1.25,.85,1.5,j%2?0xfe7544:0x355775);
   for(const s of [-1,1])light(x+1.18*s,-.66,z-3,.18,.06,3,0xbceefe,0,-.25*s)
  }
  for(const p of cracks)if(t>=p.start){
   box(p.x,.29,p.z,2.29,.15,.67,0x2d1c22,0,-p.angle);
   light(p.x,.383,p.z,2.18,.04,.15,t-p.start<2?0xffaa49:0x502b27,0,-p.angle)
  }
  for(const p of ruins)stone(p.x,.14,p.z,10,1.1,10,0x482f32);
  for(const p of lava){
   const hot=!p.cold&&p.age<6;
   stone(p.x,.33,p.z,2.1,.6,2.1,hot?0xc83114:0x39323a);
   if(hot)magma(p.x,.54,p.z,1.55,.31,1.55,sin(t*7+p.x)>.4?0xffca31:0xff621a)
  }
  for(const e of events)if(e.k===2)wave(e,fronts[wi++]);else drawEvent(e);
  for(const p of particles){
   if(p.smoke){
    const w=p.size*(1+p.age)*min(1,2-p.age);
    cloud(p.x,p.y,p.z,w,w,1,p.color,camera.rotation.x,camera.rotation.y,camera.rotation.z)
   }else magma(p.x,p.y,p.z,p.size,p.size,p.size,p.color,p.age*7)
  }
  for(const b of batches.slice(staticCount))if(b.count){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
  sea.uniforms.clock.value=t;
  renderer.render(scene,camera);
  const percent=Math.round(destroyed*100/buildings.length),label=percent+'% · '+destroyed+'동';
  if(label!==shown){
   $('.readout strong').textContent=label;$('.readout i').style.setProperty('--p',percent+'%');shown=label
  }
  const status='동시 재난 '+events.length+' / 6';
  if($('.readout span').textContent!==status)$('.readout span').textContent=status;
  if(t>=noticeUntil){
   $('output').textContent=destroyed===64?'도시 철거 완료 · 복구로 다시 시작하세요':modes[mode][2];noticeUntil=Infinity
  }
 }
 let panX=0,panZ=0;
 const touches=new Map(),ray=new T.Raycaster(),point=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),0);
 let pinch=0,raf=0,last=performance.now(),disposed=false;
 function pose(){
  const distance=113/min(1,camera.aspect*1.08)/zoom;
  scene.fog.near=distance+(evening?9:23);scene.fog.far=distance+105;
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
  notify(modes[i][2])
 }
 root.querySelectorAll('[data-power]').forEach((b,i)=>b.onclick=()=>select(i));
 button('light').onclick=()=>{evening=!evening;lighting()};
 button('camera').onclick=()=>{yaw=.51;pitch=.81;zoom=1;panX=panZ=0};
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
  for(let left=dt;left>0;left-=.025)step(min(left,.025));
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
