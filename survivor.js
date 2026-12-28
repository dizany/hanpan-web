const survivor=(()=>{
const KEY='hanpan.survivor1',TAU=Math.PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a=1)=>Math.random()*a;
const card=()=>collectionCard('survivorOpen','별빛 서바이버','5개 성계 캠페인 · 초월 스킬과 보스 토벌','survivor.open()','<circle cx="40" cy="40" r="24" stroke="#85e9ff" stroke-dasharray="9 6"/><circle cx="40" cy="40" r="12" fill="#ffd96b"/>').replace('종목 선택','게임 시작');
const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}};
let d,el,cv,g,hudEl,trayEl,dashEl,ultEl,sheetEl,W=390,H=844,dpr=1,raf=0,last=0,state='closed',ac=null,run=null,stick=null,keys={},hiddenPause=false,bgStars=[],bgTime=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}};
const loadImg=src=>{const i=new Image();i.src=src;return i};
const IMG={
 bg:[loadImg('sv-bg-0.webp'),loadImg('sv-bg-1.webp'),loadImg('sv-bg-2.webp'),loadImg('sv-bg-3.webp'),loadImg('sv-bg-4.webp')],
 themes:[loadImg('sv-stage-theme-0.webp'),loadImg('sv-stage-theme-1.webp'),loadImg('sv-stage-theme-2.webp'),loadImg('sv-stage-theme-3.webp'),loadImg('sv-stage-theme-4.webp')],
 hero:loadImg('sv-hero.webp'),
 bodyD:loadImg('sv-hero-body-d.webp'),
 bodyR:loadImg('sv-hero-body-r.webp'),
 bodyU:loadImg('sv-hero-body-u.webp'),
 knightD:loadImg('sv-knight-body-d.webp'),
 knightR:loadImg('sv-knight-body-r.webp'),
 knightU:loadImg('sv-knight-body-u.webp'),
 mageD:loadImg('sv-mage-body-d.webp'),
 mageR:loadImg('sv-mage-body-r.webp'),
 mageU:loadImg('sv-mage-body-u.webp'),
 gun:loadImg('sv-hero-gun.webp'),
 enemies:[loadImg('sv-e0.webp'),loadImg('sv-e1.webp'),loadImg('sv-e2.webp'),loadImg('sv-e3.webp'),loadImg('sv-e4.webp'),loadImg('sv-e5.webp')],
 smobs:[loadImg('sv-smob-0.webp'),loadImg('sv-smob-1.webp'),loadImg('sv-smob-2.webp'),loadImg('sv-smob-3.webp'),loadImg('sv-smob-4.webp')],
 boss1:loadImg('sv-boss1.webp'),boss2:loadImg('sv-boss2.webp'),boss3:loadImg('sv-boss3.webp'),boss4:loadImg('sv-boss4.webp'),
 fboss1:loadImg('sv-fboss-1.webp'),fboss2:loadImg('sv-fboss-2.webp'),fboss3:loadImg('sv-fboss-3.webp'),fboss4:loadImg('sv-fboss-4.webp'),fboss5:loadImg('sv-fboss-5.webp')
};
const okImg=im=>im&&im.complete&&im.naturalWidth>0;

const ICONS={
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19L19 5M11 5h8v8"/><circle cx="19" cy="5" r="1.5" fill="currentColor"/></svg>',
 slash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l5-5m0 0L19 5l1-1-5 10-6 1z" fill="currentColor" fill-opacity=".28"/><path d="M7 13l4 4"/><path d="M5 9a10 10 0 0 1 10-4" stroke-opacity=".65"/></svg>',
 orb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="5" fill="currentColor" fill-opacity=".38"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-28 12 12)"/><circle cx="18" cy="7" r="1.6" fill="currentColor"/></svg>',
 blade:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l3 8 7 2-7 2-3 8-3-8-7-2 7-2z"/></svg>',
 bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 10-12h-7z" fill="currentColor" fill-opacity=".28"/></svg>',
 meteor:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="15" r="5" fill="#ff9e4a" fill-opacity=".4"/><path d="M13 11l7-7M10 8l5-5M16 14l5-5"/></svg>',
 disc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8" stroke-dasharray="5 3"/><circle cx="12" cy="12" r="3.5" fill="currentColor" fill-opacity=".35"/></svg>',
 shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5" stroke-opacity=".55"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/></svg>',
 boots:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-3l-5-2-2-6H8v6l-3 2z"/></svg>',
 magnet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 5v6a6 6 0 0 0 12 0V5M6 8h3M15 8h3"/></svg>',
 amp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="12,3 20,9 17,20 7,20 4,9" fill="currentColor" fill-opacity=".28"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill="#ff7ca0" fill-opacity=".35"/></svg>',
 dash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h12M12 6l6 6-6 6"/><path d="M4 7h4M4 17h4" stroke-opacity=".6"/></svg>',
 ult:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path d="M12 2l2.6 6.8L22 12l-7.4 3.2L12 22l-2.6-6.8L2 12l7.4-3.2z" fill="currentColor" fill-opacity=".38"/></svg>',
 codex:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M8 7h8M8 11h6"/></svg>'
};

const WEAPONS=[
 {id:'arrow',heroOnly:'gunner',name:'별빛 화살',desc:['가장 가까운 적에게 총구 관통 발사','발사 수 +1 · 피해 증가','관통력 +1 · 연사 속도 증가','발사 수 +2 · 성광 강화','최강 성광 연사 · 5발 관통'],col:'#8ef6ff',evoPair:'amp',evoName:'성광 레일건',evoDesc:'초고속 관통 광선 · 착탄 폭발'},
 {id:'slash',heroOnly:'knight',name:'성광 대검',desc:['전방 광역 호형 참격 · 강한 넉백','베기 범위·피해 증가','전후 양면 2연 베기','연속 베기 속도·위력 대폭 강화','초광역 쌍검 폭풍 참격'],col:'#ffcf66',evoPair:'boots',evoName:'은하 일섬',evoDesc:'초대형 황금 참격 · 관통 검기 발사'},
 {id:'orb',heroOnly:'mage',name:'성운 구체',desc:['유도 별빛 구체 발사 · 광역 폭발·둔화','구체 +1 · 폭발 반경 증가','피해·유도력 강화 · 쿨 감소','구체 +1 · 둔화 지속 증가','성운 폭풍 · 4연 유도 폭발 구체'],col:'#d68eff',evoPair:'magnet',evoName:'블랙홀 소용돌이',evoDesc:'적 흡인 블랙홀 생성 · 지속 광역 폭발'},
 {id:'blade',name:'회전 성검',desc:['주변을 도는 성검 2자루 소환','성검 +1 · 회전 반경 증가','회전 속도·피해 대폭 증가','성검 +1 · 적 넉백 강화','성검 5자루 폭풍 회전'],col:'#63f5d0',evoPair:'boots',evoName:'천공 칼날 폭풍',evoDesc:'고속 7검 폭풍 · 절단 궤적'},
 {id:'bolt',name:'연쇄 번개',desc:['주변 적 2명에게 연쇄 번개','연쇄 +1 · 피해 증가','발동 주기 단축 · 연쇄 +1','연쇄 +2 · 감전 범위 확대','초고압 7연쇄 번개'],col:'#a7b4ff',evoPair:'magnet',evoName:'뇌신 폭풍',evoDesc:'10연쇄 낙뢰 · 연쇄 충격파'},
 {id:'meteor',name:'유성 낙하',desc:['적 무리에 유성 1개 낙하·화염 장판','유성 +1 · 폭발 반경 증가','장판 지속·피해 증가','유성 +1 · 발동 주기 단축','별비 폭격 · 4연발 유성'],col:'#ffad61',evoPair:'heart',evoName:'혜성 대폭격',evoDesc:'초대형 청금 혜성 5연발'},
 {id:'disc',name:'부메랑 원반',desc:['되돌아오는 황금 원반 투척','원반 +1 · 비행 거리 증가','크기·피해 증가','원반 +1 · 회전 속도 증가','황금 폭풍 · 4개 동시 투척'],col:'#ffe074',evoPair:'boots',evoName:'은하 차크람',evoDesc:'5개 대형 차크람 · 방출 파동'},
 {id:'shield',name:'파동 방패',desc:['주기적으로 충격파 방출·밀치기','범위·피해 증가','발동 주기 단축','넉백·피해 대폭 증가','초신성 방벽 · 광역 섬멸'],col:'#ff8ce6',evoPair:'heart',evoName:'초신성 성역',evoDesc:'상시 성광 오라 · 초신성 폭발'}
];
const HEROES=[
 {id:'gunner',name:'별빛 사수',role:'원거리 · 건',desc:'고유: 별빛 화살 · 궁극기: 오비탈 포격 · 대시 연사↑',wp:'arrow',hp:100,spd:186,dashCd:4.0,melee:false,mage:false,ultName:'오비탈 포격',col:'#7ef4ff',cape:['#1e3fa0','#495ee8','#7a46db']},
 {id:'knight',name:'성광 검사',role:'근거리 · 대검',desc:'고유: 성광 대검 · 궁극기: 천공 심판검 · 베기 흡혈',wp:'slash',hp:135,spd:196,dashCd:3.3,melee:true,mage:false,ultName:'천공 심판검',col:'#ffcf66',cape:['#8f182c','#d9364e','#ff9438']},
 {id:'mage',name:'성운 마법사',role:'마법 · 구체',desc:'고유: 성운 구체(블랙홀) · 궁극기: 초거대 블랙홀',wp:'orb',hp:95,spd:182,dashCd:3.6,melee:false,mage:true,ultName:'초거대 블랙홀',col:'#d68eff',cape:['#3a1474','#7a32d6','#d864ff']}
];
const ACHIEVEMENTS=[
 {id:'clear1',name:'첫 성계 제패',desc:'어느 성계든 1회 클리어',reward:60,cur:()=>d.clears||0,goal:1},
 {id:'hero_knight',name:'성광의 검객',desc:'성광 검사로 성계 1회 클리어',reward:80,cur:()=>(d.heroClears?.[1])||0,goal:1},
 {id:'hero_mage',name:'성운의 대마도사',desc:'성운 마법사로 성계 1회 클리어',reward:80,cur:()=>(d.heroClears?.[2])||0,goal:1},
 {id:'boss3',name:'거신 사냥꾼',desc:'최종 보스 누적 3회 처치',reward:100,cur:()=>(d.bossKills||[]).reduce((a,b)=>a+(b||0),0),goal:3},
 {id:'kills500',name:'별빛 학살자',desc:'몬스터 누적 500마리 처치',reward:70,cur:()=>d.totalKills||0,goal:500},
 {id:'clear5',name:'공허의 정복자',desc:'5장 공허의 심연 클리어',reward:200,cur:()=>(d.stageClears?.[4])||0,goal:1}
];
const PASSIVES=[
 {id:'boots',name:'가속 부츠',desc:'이동 속도 +12% · 대시 쿨 감소'},
 {id:'magnet',name:'자석 코어',desc:'보석 흡수 범위 +35%'},
 {id:'amp',name:'증폭 수정',desc:'공격력 +18% · 쿨타임 -7%'},
 {id:'heart',name:'재생 갑옷',desc:'최대 체력 +25 · 초당 재생 증가'}
];
const META=[
 {name:'공격력',sub:'+10% / 단계',cost:20},
 {name:'최대 체력',sub:'+20 / 단계',cost:20},
 {name:'이동 속도',sub:'+6% / 단계',cost:20},
 {name:'자석 범위',sub:'+18% / 단계',cost:15}
];
const META_MAX=8;
const STAGES=[
 {name:'성운 평원',bg:0,hp:1.0,spd:1.0,mult:1.0,duration:300,gimmick:'supply',gimmickDesc:'보급 수정 · 성운 반딧불',finalName:'성운의 거신',finalSpr:'fboss1',finalCol:'#9b82ff',finalHover:true,bg1:'#181a3d',bg2:'#0b0e20',starCol:'#b8ecff'},
 {name:'서리 빙하 성계',bg:2,hp:1.35,spd:1.06,mult:1.3,duration:300,gimmick:'frost',gimmickDesc:'냉기 장판 · 서리 빙하 골렘',finalName:'절대영도 빙룡',finalSpr:'fboss2',finalCol:'#64e8ff',finalHover:true,bg1:'#0f253c',bg2:'#07111e',starCol:'#b8f6ff'},
 {name:'용암 소행성대',bg:3,hp:1.75,spd:1.12,mult:1.6,duration:300,gimmick:'lava',gimmickDesc:'지열 폭발 · 용암 불박쥐',finalName:'용암 히드라 군주',finalSpr:'fboss3',finalCol:'#ff7b38',finalHover:false,bg1:'#2e1410',bg2:'#130808',starCol:'#ffd099'},
 {name:'암흑 성단',bg:1,hp:2.2,spd:1.18,mult:2.0,duration:300,gimmick:'gravity',gimmickDesc:'중력 소용돌이 · 중력 해파리',finalName:'암흑 성단 지배자',finalSpr:'fboss4',finalCol:'#d066ff',finalHover:true,bg1:'#2b1330',bg2:'#0e0919',starCol:'#f5c4ff'},
 {name:'공허의 심연',bg:4,hp:2.8,spd:1.24,mult:2.5,duration:300,gimmick:'abyss',gimmickDesc:'복합 재해 · 공허 사신',finalName:'공허의 군주',finalSpr:'fboss5',finalCol:'#ff4488',finalHover:true,bg1:'#1f0d26',bg2:'#080511',starCol:'#ff9ec2'}
];
const MID_TIMES=[75,150,225];
const MID_DEFS=[
 {name:'성운 기사',spr:'boss1',hp:1800,spd:72,r:28,dmg:16,col:'#ff9944',tier:1,hover:false},
 {name:'수정 거신',spr:'boss3',hp:4800,spd:64,r:31,dmg:20,col:'#7ee8ff',tier:2,hover:false},
 {name:'심연 추적자',spr:'boss4',hp:9500,spd:84,r:31,dmg:23,col:'#ff5c8a',tier:3,hover:true}
];
const STAGE_MOBS=[
 {name:'성운 반딧불',hp:26,spd:86,r:15,dmg:9,col:'#ffe380',hover:true},
 {name:'서리 빙하 골렘',hp:76,spd:58,r:20,dmg:15,col:'#74e8ff',hover:false},
 {name:'용암 불박쥐',hp:28,spd:102,r:14,dmg:12,col:'#ff8b38',hover:true},
 {name:'중력 해파리',hp:46,spd:64,r:16.5,dmg:12,col:'#d47cff',hover:true},
 {name:'공허 사신',hp:54,spd:86,r:16.5,dmg:16,col:'#ff4c94',hover:true}
];
const BOSS_LINES=[
 {
  midSpawn:['크르르... 고대 성운 유적에 침입자라니!','별빛 평원을 더럽히는 자, 용서치 않겠다!','크르르... 유적의 수호자를 깨웠구나!'],
  finalSpawn:'크르르르...! 이 성운 평원의 별빛은 전부 내 것이다!',
  combat:['성운의 먼지로 돌아가라!','크르르... 별빛 유적이 네 무덤이 되리라!','내 은하 코어의 힘을 버텨보거라!','크아악! 도망칠 곳은 없다!'],
  p2:'크아아악!! 성운의 모든 별빛을 태워버리마!!',
  low:'크윽... 성운의 균열이... 아직 끝나지 않았다!'
 },
 {
  midSpawn:['크르르... 서리 빙하의 냉기를 견딜 수 있겠나!','얼어붙은 빙하 성계에서 살아 돌아갈 순 없다!','크르르... 네 발밑까지 얼려주마!'],
  finalSpawn:'크르르르! 서리 빙하 성계 속에서 영원히 얼어붙어라!',
  combat:['냉기 장판 위에서 도망칠 수 있을까?!','크르르... 빙하의 숨결을 받아라!','절대영도 앞에선 별빛도 얼어붙는다!','크아악! 얼음 폭풍이 몰아친다!'],
  p2:'크아아악!! 절대영도의 빙하 폭풍을 맛보아라!!',
  low:'크윽... 내 얼음 비늘이 부서지다니...!'
 },
 {
  midSpawn:['크르르! 용암 소행성대의 열기에 녹아내려라!','불타는 화산 지대에 제 발로 기어들어오다니!','크르르... 이 용암 바다를 견뎌보아라!'],
  finalSpawn:'크르르르!! 이 끓어오르는 용암 소행성대에 재가 되어라!',
  combat:['발밑의 지열이 끓어오른다! 피해 보시지!','크르르... 용암의 불길로 집어삼켜주마!','화산재 하나 남기지 않겠다!','크아악! 네 마리 머리의 포효를 들어라!'],
  p2:'크아아악!! 소행성대 전체를 용암으로 뒤덮으마!!',
  low:'크윽... 마그마가 식어간다... 말도 안 돼!'
 },
 {
  midSpawn:['크르르... 암흑 성단의 중력에서 벗어날 순 없다!','어둠의 성단에 갇힌 작은 별빛이로군!','크르르... 중력 소용돌이가 널 부른다!'],
  finalSpawn:'크르르르... 암흑 성단의 눈이 너를 집어삼킨다!',
  combat:['중력 소용돌이에 빨려 들어와라!','크르르... 암흑 성단엔 빛이 허락되지 않는다!','내 시선에서 벗어날 수 있다고 생각했나?','크아악! 차원의 촉수가 널 덮친다!'],
  p2:'크아아악!! 암흑 성단의 붕괴를 목격하라!!',
  low:'크윽... 성단의 궤도가 무너지고 있다...!'
 },
 {
  midSpawn:['크르르! 공허의 심연까지 기어오다니 제법이군!','모든 빛이 죽는 공허에서 버틸 수 있겠나!','크르르... 심연의 사냥이 시작된다!'],
  finalSpawn:'크르르르...! 모든 빛이 소멸하는 공허의 심연에 온 걸 환영한다!',
  combat:['공허의 재해 속에 산산조각 나라!','크르르... 블랙홀의 끝으로 떨어져라!','심연 앞에서는 어떤 무기도 무력하다!','크아악! 여섯 날개의 심판을 받아라!'],
  p2:'크아아악!! 공허의 진정한 절망을 보여주마!!',
  low:'크윽... 공허가... 별빛에 찢기고 있다...!'
 }
];
const bossLines=()=>BOSS_LINES[run?.stage||0]||BOSS_LINES[0];
function bossSay(e,txt,dur=3.3,shout=false){
 if(!e||!txt)return;
 e.speech=txt;e.speechT=dur;e.speechMax=dur;e.speechShout=shout;
 e.speechCd=8.5+rnd(3.5);
}
const passiveName=id=>PASSIVES.find(p=>p.id===id)?.name||'';
const wpDef=id=>WEAPONS.find(w=>w.id===id);

function sfx(f1,f2,len=.1,type='triangle',vol=.06){
 if(!ac||d.mute||!hub.sound())return;
 try{
  const o=ac.createOscillator(),a=ac.createGain(),now=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(f1,now);
  if(f2!==f1)o.frequency.exponentialRampToValueAtTime(Math.max(40,f2),now+len);
  a.gain.setValueAtTime(.0001,now);a.gain.linearRampToValueAtTime(vol,now+.01);
  a.gain.exponentialRampToValueAtTime(.0001,now+len);
  o.connect(a).connect(ac.destination);o.start(now);o.stop(now+len+.01);
 }catch{}
}
const BGM_SCALES=[
 [220,261.6,293.7,329.6,392,440,523.3,392],   // Stage 0: Nebula cosmic pentatonic
 [293.7,349.2,440,523.3,587.3,523.3,440,349.2],// Stage 1: Frost crystalline bell
 [146.8,146.8,174.6,220,164.8,146.8,220,196],  // Stage 2: Volcanic deep pulse
 [196,233.1,261.6,293.7,311.1,293.7,261.6,233.1],// Stage 3: Dark Cluster minor
 [130.8,155.6,196,246.9,196,155.6,146.8,130.8] // Stage 4: Void Abyss dramatic
];
function bgmStep(stageIdx,stepIdx,bossOn){
 if(!ac||d.mute||!hub.sound()||hiddenPause||state!=='play')return;
 try{
  const sc=BGM_SCALES[stageIdx]||BGM_SCALES[0];
  const f=sc[stepIdx%sc.length]*(bossOn?1.12:1);
  const now=ac.currentTime,dur=bossOn?.32:.48;
  const o=ac.createOscillator(),fl=ac.createBiquadFilter(),gn=ac.createGain();
  o.type=stageIdx===1?'sine':stageIdx===2||stageIdx===4?'triangle':'sine';
  fl.type='lowpass';fl.frequency.setValueAtTime(stageIdx===1?1500:780,now);
  o.frequency.setValueAtTime(f,now);
  gn.gain.setValueAtTime(.0001,now);
  gn.gain.linearRampToValueAtTime(bossOn?.022:.016,now+.04);
  gn.gain.exponentialRampToValueAtTime(.0001,now+dur);
  o.connect(fl).connect(gn).connect(ac.destination);
  o.start(now);o.stop(now+dur+.02);
  if(stepIdx%4===0){
   const b=ac.createOscillator(),bg=ac.createGain();
   b.type='sine';b.frequency.setValueAtTime(sc[0]*.5,now);
   bg.gain.setValueAtTime(.0001,now);bg.gain.linearRampToValueAtTime(.02,now+.06);bg.gain.exponentialRampToValueAtTime(.0001,now+.72);
   b.connect(bg).connect(ac.destination);b.start(now);b.stop(now+.75);
  }
 }catch{}
}
const unclaimedAchCount=()=>ACHIEVEMENTS.filter(a=>!d.achClaimed?.[a.id]&&a.cur()>=a.goal).length;
function ensureAudio(){try{if(hub.sound()){ac??=new AudioContext();ac.resume?.().catch(()=>{})}}catch{}}
function initStars(){bgStars=Array.from({length:95},()=>({x:rnd(1200)-600,y:rnd(1200)-600,s:.8+rnd(1.9),a:.25+rnd(.7),p:rnd(TAU),layer:.25+rnd(.65)}))}
function loadData(){
 const raw=read();
 d={bestTime:0,bestKills:0,bestScore:0,clears:0,stars:0,up:[0,0,0,0],mute:false,stage:0,hero:0,...raw};
 if(!Array.isArray(d.up)||d.up.length<4)d.up=[0,0,0,0];
 d.customMode=raw.customMode===true;
 d.tuned=META.map((_,i)=>cl(Number.isInteger(raw.tuned?.[i])?raw.tuned[i]:d.up[i],0,d.up[i]));
 d.noBoostClears=STAGES.map((_,i)=>raw.noBoostClears?.[i]===true);
 d.unlocked=raw.unlocked!=null?cl(Math.floor(Number(raw.unlocked)||0),0,STAGES.length-1):(d.clears>0?1:0);
 d.stageClears=Array.isArray(raw.stageClears)&&raw.stageClears.length===STAGES.length?raw.stageClears.map(v=>Number(v)||0):STAGES.map((_,i)=>i===0&&d.clears>0?d.clears:0);
 d.stageBest=Array.isArray(raw.stageBest)&&raw.stageBest.length===STAGES.length?raw.stageBest.map(v=>Number(v)||0):STAGES.map((_,i)=>i===0?d.bestScore||0:0);
 d.bossKills=Array.isArray(raw.bossKills)&&raw.bossKills.length===STAGES.length?raw.bossKills.map(v=>Number(v)||0):d.stageClears.slice();
 d.heroClears=Array.isArray(raw.heroClears)&&raw.heroClears.length===HEROES.length?raw.heroClears.map(v=>Number(v)||0):HEROES.map((_,i)=>i===0?(d.clears||0):0);
 d.totalKills=Math.max(Number(raw.totalKills)||0,d.bestKills||0);
 d.achClaimed=(raw.achClaimed&&typeof raw.achClaimed==='object'&&!Array.isArray(raw.achClaimed))?{...raw.achClaimed}:{};
 d.stage=cl(Math.floor(Number(d.stage)||0),0,Math.min(STAGES.length-1,d.unlocked));
 d.hero=cl(Math.floor(Number(d.hero)||0),0,HEROES.length-1);
}

function resize(){
 if(!el||!cv)return;
 W=el.clientWidth||innerWidth;H=el.clientHeight||innerHeight;
 dpr=window.hanpanDpr(2.5,devicePixelRatio||1);
 cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));
 g.setTransform(dpr,0,0,dpr,0,0);
}

function newRun(stageIdx,heroIdx=d.hero||0){
 const st=STAGES[stageIdx],hero=HEROES[heroIdx]||HEROES[0];
 const applied=(d.customMode?d.tuned:d.up).slice();
 const maxHp=hero.hp+applied[1]*20;
 const cape=Array.from({length:5},(_,i)=>({x:0,y:-8+i*5}));
 return {
  applied,unboosted:d.customMode&&applied.every(n=>n===0),stage:stageIdx,st,heroIdx,hero,time:0,endless:false,won:false,waveTier:0,
  x:0,y:0,vx:0,vy:0,moveAng:Math.PI/2,bodyAng:Math.PI/2,aimAng:Math.PI/2,aimHold:0,
  walkPhase:0,walkBlend:0,lastStepIdx:0,gunRecoil:0,swordSwing:0,swordMax:.24,swordSide:1,swordAng:0,slashDir:1,staffCast:0,cape,
  dashTime:0,dashCd:0,dashMaxCd:hero.dashCd,dashDir:0,dashHit:new Set(),dashBoost:0,slashHealCd:0,frenzy:0,afterimages:[],muzzleFlashes:[],slashes:[],
  ult:35,ultMax:100,ultFx:[],orbs:[],vortexes:[],slowMo:0,winDelay:0,bgmStep:0,bgmT:.35,
  overdrive:0,inFrost:false,
  hp:maxHp,maxHp,invuln:0,
  xp:0,nextXp:10,lv:1,kills:0,score:0,earnedStars:0,
  weapons:{[hero.wp]:1},passives:{},
  cd:{arrow:.1,slash:.1,orb:.15,blade:0,bolt:.9,meteor:1.6,disc:1.1,shield:.8,aura:0},
  bladeAng:0,spawnTimer:.4,eliteTimer:36,hazardTimer:12,crateTimer:st.gimmick==='supply'?16:24,
  midSpawned:[false,false,false],finalBoss:false,endlessBossAt:420,endlessCycle:0,boss:null,arena:null,
  waveFlags:{ring1:false,rush1:false,ring2:false,rush2:false},
  enemies:[],bolts:[],discs:[],meteors:[],pools:[],pulses:[],lightnings:[],eShots:[],
  hazards:[],telegraphs:[],crates:[],gems:[],pickups:[],parts:[],texts:[],
  shake:0,flash:0,lastHud:0,draft:[],chestRewards:[],bossTip:0,tip:'',tipWarn:false,
  combo:0,comboTimer:0,bestCombo:0,isNewBest:false,pendingGain:0,lastGain:0
 };
}

const wpLv=(id)=>run.weapons[id]||0;
const paLv=(id)=>run.passives[id]||0;
const atkMult=()=>(1+run.applied[0]*.10)*(1+paLv('amp')*.18);
const cdMult=()=>Math.max(.38,(1-paLv('amp')*.07)*(run.overdrive>0?.65:1)*(run.dashBoost>0?.75:1)*(run.frenzy>0?.52:1));
const moveSpeed=()=>((run?.hero?.spd||186)+run.applied[2]*11)*(1+paLv('boots')*.12)*(run.overdrive>0?1.2:1);
const magnetRad=()=>(76+run.applied[3]*15)*(1+paLv('magnet')*.35);
const dashCooldown=()=>Math.max(2.2,(run?.hero?.dashCd||4.0)-paLv('boots')*.28);
const angLerp=(cur,tgt,maxStep)=>{
 const dA=((tgt-cur+Math.PI*3)%TAU)-Math.PI;
 return cur+cl(dA,-maxStep,maxStep);
};

function getMuzzlePos(){
 const px=run.x+Math.cos(run.aimAng)*5,py=run.y-6+Math.sin(run.aimAng)*3;
 const len=25-run.gunRecoil*6;
 return {x:px+Math.cos(run.aimAng)*len,y:py+Math.sin(run.aimAng)*len,px,py,ang:run.aimAng};
}

function fmtTime(sec){const s=Math.max(0,Math.floor(sec));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function addText(x,y,txt,col='#fff',sz=13){
 if(run.texts.length>48)run.texts.shift();
 run.texts.push({x,y,txt,col,sz,life:.65,max:.65,vy:-38-rnd(18)});
}
function addPart(x,y,col,n=5,spd=110){
 for(let i=0;i<n;i++){
  if(run.parts.length>170)run.parts.shift();
  const a=rnd(TAU),v=(.35+rnd(.85))*spd;
  run.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+rnd(2.6),col,life:.3+rnd(.25),max:.5});
 }
}
function addFlash(x,y,ang,col='#8cf8ff'){
 run.muzzleFlashes.push({x,y,a:ang,life:.095,max:.095,col});
 for(let i=0;i<3;i++){
  const a=ang+(rnd()-.5)*.7,sp=95+rnd(120);
  if(run.parts.length>170)run.parts.shift();
  run.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:1.8+rnd(1.6),col,life:.12+rnd(.08),max:.2});
 }
}
function nearest(x,y,maxR=520,skip=null){
 let best=null,bd=maxR*maxR;
 for(const e of run.enemies){
  if(e.hp<=0||(skip&&skip.has(e)))continue;
  const dx=e.x-x,dy=e.y-y,dd=dx*dx+dy*dy;
  if(dd<bd){bd=dd;best=e}
 }
 return best;
}
function banner(tip,warn=false,dur=2.6){run.tip=tip;run.tipWarn=warn;run.bossTip=dur}

function triggerDash(){
 if(state!=='play'||!run||run.dashCd>0||run.dashTime>0)return;
 let mx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
 let my=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
 if(stick){mx=stick.u;my=stick.v}
 const mag=Math.hypot(mx,my);
 run.dashDir=mag>.1?Math.atan2(my,mx):run.moveAng;
 run.dashTime=.18;run.dashMaxCd=dashCooldown();run.dashCd=run.dashMaxCd;
 run.dashHit=new Set();
 run.invuln=Math.max(run.invuln,.26);run.afterTick=0;
 if(run.hero?.melee){
  run.swordSwing=.26;run.swordMax=.26;run.swordAng=run.dashDir;run.slashDir*=-1;run.swordSide=run.slashDir;
  run.slashes.push({x:run.x,y:run.y,ang:run.dashDir,rad:82,span:1.8,side:run.swordSide,life:.22,max:.22,col:'#ffcf66',evo:false});
 }else if(run.hero?.mage){
  run.staffCast=.35;
  run.vortexes.push({x:run.x,y:run.y,r:94,life:2.3,max:2.3,tick:.2,dmg:15*atkMult(),pull:135,col:'#d68eff',ult:false});
  addText(run.x,run.y-26,'차원 균열!','#e4a8ff',12.5);
 }else{
  run.dashBoost=1.5;
  addText(run.x,run.y-26,'사격 집중!','#8ef6ff',12.5);
 }
 addPart(run.x,run.y+8,run.hero?.col||'#8cf8ff',10,160);
 sfx(run.hero?.melee?340:run.hero?.mage?520:460,run.hero?.melee?840:920,.11,'triangle',.065);hub.buzz?.(14);
 renderHud();
}

function triggerUlt(){
 if(state!=='play'||!run||run.ult<run.ultMax)return;
 run.ult=0;
 const atk=atkMult(),hid=run.hero?.id||'gunner';
 run.shake=Math.max(run.shake,.52);
 run.invuln=Math.max(run.invuln,hid==='knight'?2.0:.9);
 sfx(220,880,.36,'sawtooth',.095);hub.buzz?.([25,35,35]);
 if(hid==='gunner'){
  // 오비탈 성광 포격: 8 orbital starlight laser pillars + overdrive!
  run.overdrive=Math.max(run.overdrive,2.2);
  banner('★ 궁극기 · 오비탈 성광 포격!',false,2.4);
  const targets=run.enemies.filter(e=>e.hp>0&&Math.hypot(e.x-run.x,e.y-run.y)<460).sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)).slice(0,8);
  for(let i=0;i<8;i++){
   const t=targets[i];
   const tx=t?t.x:run.x+Math.cos(i/8*TAU)*165;
   const ty=t?t.y:run.y+Math.sin(i/8*TAU)*165;
   run.ultFx.push({kind:'pillar',x:tx,y:ty,r:76,life:.58,max:.58,col:'#7ef4ff'});
   addPart(tx,ty,'#9ef8ff',12,180);
   for(const e of run.enemies){
    if(e.hp>0&&Math.hypot(e.x-tx,e.y-ty)<84+e.r)hurtEnemy(e,145*atk,0,0,'#9ef8ff',true,true);
   }
  }
  run.pulses.push({ult:true,x:run.x,y:run.y,r:10,maxR:240,life:.38,max:.38,dmg:55*atk,kb:42,hit:new Set(),evo:true});
 }else if(hid==='knight'){
  // 천공 심판검: colossal cross-cleave + 4-way 은하 일섬 waves + 2.5s slash frenzy!
  run.frenzy=2.5;
  run.swordSwing=.34;run.swordMax=.34;run.swordAng=run.aimAng;
  banner('★ 궁극기 · 천공 심판검!',false,2.4);
  run.slashes.push({x:run.x,y:run.y-4,ang:run.aimAng,rad:195,span:TAU-.05,side:1,life:.38,max:.38,col:'#fff09e',evo:true});
  run.ultFx.push({kind:'cross',x:run.x,y:run.y,ang:run.aimAng,r:215,life:.48,max:.48,col:'#ffdf70'});
  for(const e of run.enemies){
   if(e.hp>0&&Math.hypot(e.x-run.x,e.y-run.y)<205+e.r){
    const d=Math.hypot(e.x-run.x,e.y-run.y)||1;
    hurtEnemy(e,195*atk,(e.x-run.x)/d*42,(e.y-run.y)/d*42,'#fff09e',true,true);
   }
  }
  for(let k=0;k<4;k++){
   const a=run.aimAng+k*Math.PI/2;
   run.bolts.push({ult:true,x:run.x+Math.cos(a)*26,y:run.y-4+Math.sin(a)*26,vx:Math.cos(a)*560,vy:Math.sin(a)*560,dmg:120*atk,pierce:12,life:.95,hit:new Set(),col:'#ffe888',evo:true,wave:true});
  }
 }else{
  // 초거대 성운 블랙홀: giant singularity vortex pulling all enemies + supernova burst!
  run.staffCast=.55;
  banner('★ 궁극기 · 초거대 성운 블랙홀!',false,2.4);
  const tgt=nearest(run.x,run.y,260);
  const vx=tgt?tgt.x:run.x+Math.cos(run.aimAng)*120;
  const vy=tgt?tgt.y:run.y+Math.sin(run.aimAng)*120;
  run.vortexes.push({x:vx,y:vy,r:195,life:3.6,max:3.6,tick:.14,dmg:42*atk,pull:250,col:'#d68eff',ult:true,boomDmg:210*atk});
  addPart(vx,vy,'#e09eff',26,220);
 }
 renderHud();
}

function hurtEnemy(e,dmg,kx=0,ky=0,col='#fff6d1',canCrit=true,fromUlt=false){
 if(e.hp<=0)return;
 let isCrit=false;
 if(canCrit){
  const critChance=.14+paLv('amp')*.04+(run.overdrive>0||run.dashBoost>0||run.frenzy>0?.10:0);
  if(rnd()<critChance){isCrit=true;dmg*=1.75}
 }
 e.hp-=dmg;e.hit=.11;
 const kb=e.boss?.06:(e.kind===2||(e.kind===6&&e.smob===1))?.2:e.elite?.3:1;
 e.x+=kx*kb;e.y+=ky*kb;
 if(isCrit){
  addText(e.x+(rnd(12)-6),e.y-e.r-10,'⚡'+Math.round(dmg),'#ffe85c',dmg>120?18:16);
  if(run.parts.length<165)addPart(e.x,e.y,'#ffe866',3,115);
 }else{
  addText(e.x+(rnd(12)-6),e.y-e.r-4,String(Math.round(dmg)),col,dmg>90?15.5:dmg>45?14:11.5);
 }
 if(e.hp<=0){
  if(e.chill>0)addPart(e.x,e.y,'#9becff',14,190);
  e.hp=0;run.kills++;d.totalKills=(d.totalKills||0)+1;
  if(!fromUlt)run.ult=Math.min(run.ultMax,run.ult+(e.boss?38:e.elite?12:2.6));
  run.combo++;run.comboTimer=2.9;if(run.combo>run.bestCombo)run.bestCombo=run.combo;
  const pts=e.boss?(e.final?2400:700):e.elite?200:e.kind===6?45:e.kind===2?40:e.kind>=3?30:14;
  run.score+=pts;
  addPart(e.x,e.y,e.col,e.boss?36:e.elite?16:e.kind===6?11:7,e.boss?250:135);
  // Splitter prism splits into 2 mini shards
  if(e.kind===4&&!e.mini&&!e.boss){
   for(const s of [-1,1]){
    const a=e.ang+s*1.2;
    const hp=e.maxHp*.36;
    run.enemies.push({x:e.x+Math.cos(a)*14,y:e.y+Math.sin(a)*14,vx:0,vy:0,hp,maxHp:hp,spd:e.spd*1.32,r:9.5,dmg:Math.round(e.dmg*.75),col:'#7af6ff',kind:4,mini:true,flankSign:s,hit:0,shoot:9,ang:a,aiTimer:0,aiState:0});
   }
  }
  // Stage-exclusive mob death traits
  if(e.kind===6&&!e.boss){
   if(e.smob===1&&run.hazards.length<14){
    run.hazards.push({kind:'frost',x:e.x,y:e.y,r:66,life:4.8,max:4.8,warn:0,dmg:0});
   }else if(e.smob===2&&run.hazards.length<14){
    run.hazards.push({kind:'lava',x:e.x,y:e.y,r:52,life:1.3,max:1.3,warn:.85,dmg:13,hit:false});
   }
  }
  if(e.boss){
   // Dramatic Boss Kill Slow-Mo Finisher!
   run.slowMo=.34;
   run.shake=Math.max(run.shake,.62);
   run.pulses.push({x:e.x,y:e.y,r:16,maxR:e.final?310:210,life:.42,max:.42,dmg:0,kb:0,hit:new Set(),evo:true});
   sfx(262,523,.38,'triangle',.095);sfx(392,784,.48,'sine',.075);hub.buzz?.([35,25,55]);
   for(let i=0;i<12;i++){const a=i/12*TAU;run.gems.push({x:e.x+Math.cos(a)*34,y:e.y+Math.sin(a)*34,v:5,col:'#ffd859'})}
   run.pickups.push({x:e.x+26,y:e.y,k:'heal'});
   const bonus=e.final?Math.round(45*run.st.mult):Math.round(18*run.st.mult*(e.tier||1)*.75);
   run.earnedStars+=bonus;
   run.boss=null;
   if(e.final){
    run.arena=null;
    d.bossKills[run.stage]=(d.bossKills[run.stage]||0)+1;
    if(!run.won){
     run.won=true;d.clears=(d.clears||0)+1;
     if(run.unboosted)d.noBoostClears[run.stage]=true;
     d.stageClears[run.stage]=(d.stageClears[run.stage]||0)+1;
     d.heroClears[run.heroIdx]=(d.heroClears[run.heroIdx]||0)+1;
     d.unlocked=Math.min(STAGES.length-1,Math.max(d.unlocked,run.stage+1));
     run.winDelay=.44;
     banner(e.name+' 토벌 완료!!',false,2.2);
     save();return;
    }else{
     run.pickups.push({x:e.x,y:e.y,k:'chest',tier:2});
     banner('초월 보스 격파! ★ +'+bonus,false,2.8);
     save();
    }
   }else{
    run.pickups.push({x:e.x,y:e.y,k:'chest',tier:e.tier>=2?2:1});
    banner(e.name+' 격파! 보물 상자 드랍 ★ +'+bonus,false,2.8);
   }
  }else if(e.elite){
   for(let i=0;i<5;i++){const a=i/5*TAU;run.gems.push({x:e.x+Math.cos(a)*16,y:e.y+Math.sin(a)*16,v:4,col:'#ffd859'})}
   run.pickups.push({x:e.x,y:e.y,k:rnd()<.45?'heal':rnd()<.7?'magnet':'overdrive'});
   banner('엘리트 격파! 보너스 드랍',false,1.8);
  }else if(e.kind===6&&e.smob===0){
   for(let i=0;i<3;i++){const a=i/3*TAU+rnd(.5);run.gems.push({x:e.x+Math.cos(a)*12,y:e.y+Math.sin(a)*12,v:2,col:'#ffe370'})}
   const r0=rnd();
   if(r0<.08)run.pickups.push({x:e.x,y:e.y,k:'heal'});
   else if(r0<.14)run.pickups.push({x:e.x,y:e.y,k:'magnet'});
   else if(r0<.18)run.pickups.push({x:e.x,y:e.y,k:'overdrive'});
  }else{
   const val=e.mini?1:e.kind===6?3:e.kind===2?3:e.kind>=3?2:1;
   run.gems.push({x:e.x,y:e.y,v:val,col:val===3?'#ffd859':val===2?'#65ffa6':'#6ef2ff'});
   const roll=rnd();
   if(roll<.007)run.pickups.push({x:e.x,y:e.y,k:'magnet'});
   else if(roll<.015)run.pickups.push({x:e.x,y:e.y,k:'heal'});
   else if(roll<.021)run.pickups.push({x:e.x,y:e.y,k:'bomb'});
   if(run.kills%10===0)sfx(620,880,.06,'sine',.032);
  }
 }
}

function hurtHero(dmg){
 if(run.invuln>0||state!=='play')return;
 run.hp=Math.max(0,run.hp-dmg);run.invuln=.58;run.flash=.3;run.shake=Math.max(run.shake,.24);
 addText(run.x,run.y-26,'-'+Math.round(dmg),'#ff7296',15);
 sfx(180,70,.16,'sawtooth',.08);hub.buzz?.(28);
 if(run.hp<=0)finishRun('over');
}

// Leave the opening intact and finish the extra ramp before the final boss.
function latePressure(t){return cl((t-90)/180,0,1)}
function spawnEnemy(forcedKind=-1,forcedDist=0,forcedAng=null,opts={}){
 const a=forcedAng!=null?forcedAng:rnd(TAU);
 const dist=forcedDist||Math.min(Math.max(W,H)*.56+44,440);
 const ex=run.x+Math.cos(a)*dist,ey=run.y+Math.sin(a)*dist;
 const t=run.time,st=run.st,wt=run.waveTier||0;
 const scale=(1+t/92+(t>180?(t-180)/70:0)+(t>300?(t-300)/55:0))*(1+wt*.12);
 const spdTier=1+wt*.04,dmgTier=1+wt*.06;
 let kind=forcedKind;
 if(kind<0){
  const r=rnd();
  // Mix stage-exclusive trait mobs (~22-27%) with shared base mobs (0..5)
  if(t>=8&&r<(t>45?.27:.21))kind=6;
  else if(t>105&&r<.38)kind=5;
  else if(t>55&&r<.50)kind=4;
  else if(t>65&&r<.61)kind=3;
  else if(t>32&&r<.74)kind=2;
  else if(t>14&&r<.87)kind=1;
  else kind=0;
 }
 const defs=[
  {hp:20,spd:72,r:12.5,dmg:9,col:'#ff6b8b'},   // 0: flank chaser
  {hp:15,spd:98,r:11,dmg:9,col:'#c282ff'},     // 1: charger
  {hp:68,spd:52,r:19,dmg:15,col:'#ff9d52'},    // 2: heavy golem
  {hp:32,spd:68,r:13,dmg:11,col:'#68ffaa'},    // 3: ranged strafer
  {hp:30,spd:74,r:14,dmg:11,col:'#6ce8ff'},    // 4: prism splitter
  {hp:24,spd:88,r:13,dmg:20,col:'#ff6d38'}     // 5: volatile bomber
 ];
 const smIdx=opts.smob!=null?opts.smob:run.stage;
 const b=kind===6?(STAGE_MOBS[smIdx]||STAGE_MOBS[0]):defs[kind];
 const isElite=!!opts.elite;
 const hp=b.hp*scale*st.hp*(isElite?4.2:1)*(1+.60*latePressure(t));
 run.enemies.push({
  x:ex,y:ey,vx:0,vy:0,hp,maxHp:hp,
  spd:(opts.spdMult||1)*b.spd*st.spd*spdTier*(isElite?1.08:1),
  r:b.r*(isElite?1.45:1),dmg:b.dmg*dmgTier*(isElite?1.35:1),
  col:isElite?'#ffd76a':b.col,kind,smob:kind===6?smIdx:-1,hover:!!b.hover,elite:isElite,mini:false,
  hit:0,chill:0,shoot:1.6+rnd(1.5),ang:a+Math.PI,
  aiState:0,aiTimer:opts.rush?99:0,chargeDx:0,chargeDy:0,blinkX:ex,blinkY:ey,trailCd:0,
  flankSign:rnd()<.5?-1:1,strafeSign:rnd()<.5?-1:1,
  rush:!!opts.rush,rushDir:opts.rushDir||0,life:opts.rush?6.5:0
 });
}

function spawnMidBoss(idx){
 const def=MID_DEFS[idx],st=run.st;
 run.waveTier=Math.max(run.waveTier||0,idx+1);
 const useVoidPriest=idx===0&&run.stage>=3;
 const spr=useVoidPriest?'boss2':def.spr;
 const name=useVoidPriest?'공허의 사제':def.name;
 const hover=useVoidPriest?true:def.hover;
 const a=rnd(TAU),dist=Math.min(340,Math.max(250,Math.min(W,H)*.45));
 const bx=run.x+Math.cos(a)*dist,by=run.y+Math.sin(a)*dist;
 const initFace=bx>run.x?-1:1;
 const hp=def.hp*st.hp;
 const boss={
  x:bx,y:by,vx:0,vy:0,
  hp,maxHp:hp,spd:def.spd*st.spd,r:def.r,dmg:def.dmg,
  col:useVoidPriest?'#c478ff':def.col,boss:true,final:false,tier:def.tier,spr,name,hover,
  hit:0,chill:0,shoot:1.9,specialCd:4.2,phase:0,p2:false,aiState:0,aiTimer:0,chargeDx:0,chargeDy:0,
  faceX:initFace,faceGoal:initFace,tilt:0,animT:rnd(TAU),castAnim:0,castName:'',castT:0,castMax:1,stepIdx:0,ghosts:[],trailCd:0,
  speech:'',speechT:0,speechMax:1,speechShout:false,speechCd:8.5,saidLow:false
 };
 run.enemies.push(boss);run.boss=boss;
 const lines=bossLines();
 bossSay(boss,lines.midSpawn[idx%lines.midSpawn.length],3.5,false);
 banner(boss.name+' 출현! · 일반몹 강화 Lv.'+run.waveTier,true,3.2);
 run.shake=Math.max(run.shake,.38);sfx(140,65,.45,'sawtooth',.1);hub.buzz?.(45);
}

function spawnFinalBoss(){
 const st=run.st,cy=run.endlessCycle;
 const a=rnd(TAU),dist=250;
 const bx=run.x+Math.cos(a)*dist,by=run.y+Math.sin(a)*dist;
 const initFace=bx>run.x?-1:1;
 const hp=44000*st.hp*(run.endless?Math.pow(1.55,cy):1);
 const boss={
  x:bx,y:by,vx:0,vy:0,
  hp,maxHp:hp,spd:66*st.spd,r:54,dmg:24,
  col:st.finalCol||'#ff4488',boss:true,final:true,tier:4,spr:st.finalSpr,hover:!!st.finalHover,
  name:run.endless?'각성 · '+st.finalName:st.finalName,
  hit:0,chill:0,shoot:1.6,specialCd:3.4,phase:0,p2:false,aiState:0,aiTimer:0,chargeDx:0,chargeDy:0,
  faceX:initFace,faceGoal:initFace,tilt:0,animT:rnd(TAU),castAnim:0,castName:'',castT:0,castMax:1,stepIdx:0,ghosts:[],trailCd:0,
  speech:'',speechT:0,speechMax:1,speechShout:false,speechCd:9,saidLow:false
 };
 run.enemies.push(boss);run.boss=boss;
 run.arena={x:run.x,y:run.y,r:395};
 bossSay(boss,bossLines().finalSpawn,4.2,true);
 banner((run.endless?'각성 보스 · ':'최종 보스 · ')+boss.name+' 강림!',true,3.6);
 run.shake=Math.max(run.shake,.55);sfx(110,48,.6,'sawtooth',.12);hub.buzz?.(65);
}

function spawnHazard(){
 const st=run.st;let kind=st.gimmick;
 if(kind==='supply')return;
 if(kind==='abyss')kind=['frost','lava','gravity'][Math.floor(rnd(3))];
 const a=rnd(TAU),dist=75+rnd(165);
 const x=run.x+Math.cos(a)*dist,y=run.y+Math.sin(a)*dist;
 if(kind==='frost')run.hazards.push({kind,x,y,r:88,life:8.5,max:8.5,warn:0,dmg:0});
 else if(kind==='lava')run.hazards.push({kind,x,y,r:74,life:2.3,max:2.3,warn:1.35,dmg:14,hit:false});
 else if(kind==='gravity')run.hazards.push({kind,x,y,r:135,life:5.5,max:5.5,warn:0,dmg:0});
}

function spawnCrate(){
 const a=rnd(TAU),dist=200+rnd(140);
 const hp=55*(1+run.time/120)*run.st.hp;
 run.crates.push({x:run.x+Math.cos(a)*dist,y:run.y+Math.sin(a)*dist,r:16,hp,maxHp:hp,hit:0});
}

function triggerWaveEvent(type){
 if(type==='ring'){
  const cnt=run.time>150?22:16,k=run.time>150?4:0;
  for(let i=0;i<cnt;i++)spawnEnemy(i%4===0?1:k,315,i/cnt*TAU);
  banner('원형 포위! 한쪽을 뚫고 탈출하세요',true,2.8);
 }else if(type==='rush'){
  const dir=rnd(TAU),px=-Math.sin(dir),py=Math.cos(dir),cnt=run.time>200?15:11;
  for(let i=0;i<cnt;i++){
   const off=(i-(cnt-1)/2)*34;
   const sx=run.x-Math.cos(dir)*360+px*off,sy=run.y-Math.sin(dir)*360+py*off;
   const ang=Math.atan2(sy-run.y,sx-run.x);
   spawnEnemy(1,Math.hypot(sx-run.x,sy-run.y),ang,{rush:true,rushDir:dir,spdMult:2.1});
  }
  run.telegraphs.push({kind:'lane',x:run.x,y:run.y,ang:dir,life:.85,max:.85,w:Math.max(120,cnt*22)});
  banner('돌진 편대 접근!',true,2.5);
 }
 sfx(190,110,.3,'sawtooth',.08);
}

function commitRecords(){
 const starsNow=Math.round((Math.floor(run.time/12)+Math.floor(run.kills/14))*run.st.mult)+run.earnedStars;
 if(run.score>(d.bestScore||0)&&run.score>0)run.isNewBest=true;
 if(run.time>d.bestTime)d.bestTime=Math.floor(run.time);
 if(run.kills>d.bestKills)d.bestKills=run.kills;
 if(run.score>d.bestScore)d.bestScore=run.score;
 d.stageBest[run.stage]=Math.max(d.stageBest[run.stage]||0,run.score);
 d.stars=(d.stars||0)+starsNow;save();
 return starsNow;
}

function finishRun(next){
 if(next==='win'){
  const baseGain=Math.round((Math.floor(run.time/12)+Math.floor(run.kills/14))*run.st.mult);
  run.winDisplayGain=baseGain+run.earnedStars;
  run.pendingGain=baseGain;
  if(run.score>(d.bestScore||0)&&run.score>0)run.isNewBest=true;
  if(run.time>d.bestTime)d.bestTime=Math.floor(run.time);
  if(run.kills>d.bestKills)d.bestKills=run.kills;
  if(run.score>d.bestScore)d.bestScore=run.score;
  d.stageBest[run.stage]=Math.max(d.stageBest[run.stage]||0,run.score);
  d.stars=(d.stars||0)+run.earnedStars;run.earnedStars=0;save();
 }else{
  run.lastGain=commitRecords();
 }
 typeof festival!=='undefined'&&festival.progress?.(22,run.score);
 stick=null;keys={};state=next;renderSheet();
}

function buildDraft(forChest=false){
 const evos=[],wups=[],rest=[];
 const heroId=run?.hero?.id||'gunner';
 for(const w of WEAPONS){
  if(w.heroOnly&&w.heroOnly!==heroId)continue;
  const lv=wpLv(w.id);
  const sig=!!w.heroOnly;
  if(lv===5&&paLv(w.evoPair)>=1){
   evos.push({t:'w',id:w.id,name:w.evoName,baseName:w.name,lv:5,evo:true,sig,desc:w.evoDesc,pair:passiveName(w.evoPair)});
  }else if(lv<5){
   const item={t:'w',id:w.id,name:w.name,lv,sig,desc:w.desc[lv],pair:passiveName(w.evoPair)};
   (lv>0?wups:rest).push(item);
  }
 }
 for(const p of PASSIVES){
  const lv=paLv(p.id);
  if(lv<5)rest.push({t:'p',id:p.id,name:p.name,lv,desc:p.desc});
 }
 const shuffle=arr=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(rnd(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};
 shuffle(evos);shuffle(wups);shuffle(rest);
 if(forChest)return [...evos,...wups,...rest];
 return [...evos,...shuffle([...wups,...rest])].slice(0,3);
}

function applyUpgradeObj(c){
 if(c.t==='w'){
  run.weapons[c.id]=c.evo?6:(run.weapons[c.id]||0)+1;
  if(c.evo){addPart(run.x,run.y,'#8cf8ff',24,200);banner('초월 각성 · '+c.name+'!',false,2.8)}
 }else{
  run.passives[c.id]=(run.passives[c.id]||0)+1;
  if(c.id==='heart'){run.maxHp+=25;run.hp=Math.min(run.maxHp,run.hp+35)}
 }
}

function checkLevelUp(){
 if(run.xp<run.nextXp)return;
 run.xp-=run.nextXp;run.lv++;run.nextXp=Math.round(10+run.lv*6.8+run.lv*run.lv*.42);
 const opts=buildDraft(false);
 if(!opts.length){run.hp=Math.min(run.maxHp,run.hp+40);addText(run.x,run.y-28,'HP +40','#6effb4',15);sfx(520,880,.18,'sine',.07);return}
 run.draft=opts;stick=null;keys={};state='levelup';
 sfx(440,880,.22,'triangle',.08);hub.buzz?.(20);
 renderSheet();
}

function pickUpgrade(idx){
 const c=run.draft[idx];if(!c)return;
 applyUpgradeObj(c);
 run.draft=[];state='play';last=performance.now();
 addPart(run.x,run.y,'#ffe484',14,145);
 sfx(660,1040,.14,'sine',.07);
 renderTray();sheetEl.hidden=true;
}

function openChest(tier=1){
 const count=tier>=2?2:1,pool=buildDraft(true),got=[];
 for(let i=0;i<count;i++){
  const next=pool.find(o=>!got.some(g=>g.id===o.id&&g.t===o.t));
  if(next){applyUpgradeObj(next);got.push(next)}
 }
 const starBonus=Math.round((15+tier*10)*run.st.mult);
 run.earnedStars+=starBonus;
 run.chestRewards=got;run.chestBonus=starBonus;
 if(!got.length){run.hp=Math.min(run.maxHp,run.hp+50);addText(run.x,run.y-28,'HP +50','#6effb4',15)}
 stick=null;keys={};state='chest';
 sfx(523,1047,.28,'triangle',.09);hub.buzz?.([20,30,24]);
 renderTray();renderSheet();
}

function updateWeapons(dt){
 const atk=atkMult(),cm=cdMult();
 // 1. Starlight Arrow / Evo: 성광 레일건
 {
  const lv=wpLv('arrow');
  if(lv>0){
   run.cd.arrow-=dt;
   if(run.cd.arrow<=0){
    const evo=lv>=6;
    const count=evo?6:[1,2,2,4,5][lv-1],pierce=evo?6:[1,1,2,2,3][lv-1],dmg=(evo?62:16+lv*5)*atk;
    const tgt=nearest(run.x,run.y,520);
    if(tgt){run.aimAng=Math.atan2(tgt.y-(run.y-6),tgt.x-run.x);run.aimHold=.55}
    const muz=getMuzzlePos();
    const base=tgt?Math.atan2(tgt.y-muz.y,tgt.x-muz.x):run.aimAng;
    for(let i=0;i<count;i++){
     const off=(i-(count-1)/2)*(evo?.095:.135),a=base+off;
     const sp=evo?690:470;
     run.bolts.push({x:muz.x,y:muz.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg,pierce,life:evo?1.1:1.15,hit:new Set(),col:evo?'#ffe68a':'#8cf8ff',evo});
    }
    run.gunRecoil=1;addFlash(muz.x,muz.y,base,evo?'#ffe68a':'#8cf8ff');
    run.cd.arrow=(evo?.26:[.66,.60,.50,.46,.36][lv-1])*cm;
    sfx(evo?980:780,evo?360:460,.06,'triangle',.028);
   }
  }
 }
 // 1b. Starlight Greatsword Slash (근거리 칼질) / Evo: 은하 일섬
 {
  const lv=wpLv('slash');
  if(lv>0){
   run.cd.slash-=dt;
   if(run.cd.slash<=0){
    const evo=lv>=6;
    const rad=evo?148:84+lv*11,span=evo?2.65:1.95+lv*.1,dmg=(evo?96:26+lv*10)*atk;
    const tgt=nearest(run.x,run.y,rad+140);
    if(tgt){run.aimAng=Math.atan2(tgt.y-(run.y-6),tgt.x-run.x);run.aimHold=.55}
    const base=run.aimAng;
    run.slashDir*=-1;
    run.swordSwing=evo?.30:.26;run.swordMax=run.swordSwing;run.swordSide=run.slashDir;run.swordAng=base;
    const dirs=lv>=3?[base,base+Math.PI]:[base];
    let hitAny=false;
    for(let di=0;di<dirs.length;di++){
     const ang=dirs[di],side=di===0?run.slashDir:-run.slashDir;
     const rNow=di===0?rad:rad*.84;
     run.slashes.push({x:run.x,y:run.y-4,ang,rad:rNow,span,side,life:evo?.28:.22,max:evo?.28:.22,col:evo?'#fff09e':'#ffcf66',evo});
     for(const e of run.enemies){
      if(e.hp<=0)continue;
      const dx=e.x-run.x,dy=e.y-run.y,dd=Math.hypot(dx,dy);
      if(dd>rNow+e.r)continue;
      const dA=Math.abs(((Math.atan2(dy,dx)-ang+Math.PI*3)%TAU)-Math.PI);
      if(dA<=span*.58||dd<e.r+24){
       const n=dd||1,kb=evo?22:12+lv*2;
       hurtEnemy(e,di===0?dmg:dmg*.78,dx/n*kb,dy/n*kb,evo?'#fff29e':'#ffd87a');
       addPart(e.x,e.y,evo?'#ffe888':'#ffbf55',4,120);
       hitAny=true;
      }
     }
     for(const cr of run.crates){
      if(cr.hp>0&&Math.hypot(cr.x-run.x,cr.y-run.y)<rNow+cr.r){cr.hp-=dmg*.75;cr.hit=.12}
     }
    }
    if(hitAny&&run.slashHealCd<=0&&run.hp<run.maxHp){
     run.hp=Math.min(run.maxHp,run.hp+1.5);run.slashHealCd=1.5;
    }
    if(evo){
     // 은하 일섬: piercing golden crescent sword wave!
     run.bolts.push({x:run.x+Math.cos(base)*28,y:run.y-4+Math.sin(base)*28,vx:Math.cos(base)*540,vy:Math.sin(base)*540,dmg:dmg*.85,pierce:9,life:.85,hit:new Set(),col:'#ffe888',evo:true,wave:true});
    }
    run.cd.slash=(evo?.38:[.76,.68,.62,.54,.46][lv-1])*cm;
    sfx(evo?420:320,evo?160:115,.11,'sawtooth',.045);
   }
  }
 }
 // 1c. Nebula Orb (성운 마법사 고유 무기) / Evo: 블랙홀 소용돌이
 {
  const lv=wpLv('orb');
  if(lv>0){
   run.cd.orb-=dt;
   if(run.cd.orb<=0){
    const evo=lv>=6;
    const count=evo?4:[1,2,2,3,4][lv-1],rad=evo?72:44+lv*6,dmg=(evo?68:22+lv*8)*atk;
    const tgt=nearest(run.x,run.y,480);
    if(tgt){run.aimAng=Math.atan2(tgt.y-(run.y-6),tgt.x-run.x);run.aimHold=.55}
    run.staffCast=.32;
    const base=run.aimAng;
    for(let i=0;i<count;i++){
     const off=(i-(count-1)/2)*.28,a=base+off;
     const sp=evo?305:270;
     run.orbs.push({x:run.x+Math.cos(a)*20,y:run.y-8+Math.sin(a)*16,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg,rad,life:evo?2.4:2.0,evo,col:evo?'#b868ff':'#e09eff'});
    }
    run.cd.orb=(evo?.62:[.96,.88,.78,.72,.66][lv-1])*cm;
    sfx(evo?540:640,evo?220:320,.1,'sine',.04);
   }
  }
 }
 // 2. Orbiting Blades / Evo: 천공 칼날 폭풍
 {
  const lv=wpLv('blade');
  if(lv>0){
   const evo=lv>=6;
   run.bladeAng+=dt*(evo?5.2:2.9+lv*.48);
   const cnt=evo?7:[2,3,3,4,5][lv-1],rad=evo?118:62+lv*8,dmg=(evo?82:18+lv*7)*atk;
   for(let i=0;i<cnt;i++){
    const a=run.bladeAng+i/cnt*TAU,bx=run.x+Math.cos(a)*rad,by=run.y+Math.sin(a)*rad;
    for(const e of run.enemies){
     if(e.hp<=0||e.bCd>run.time)continue;
     if(Math.hypot(e.x-bx,e.y-by)<e.r+(evo?19:14)){
      e.bCd=run.time+(evo?.18:.28);
      const dd=Math.hypot(e.x-run.x,e.y-run.y)||1;
      hurtEnemy(e,dmg,(e.x-run.x)/dd*(evo?12:5+lv*1.4),(e.y-run.y)/dd*(evo?12:5+lv*1.4),evo?'#88ffe6':'#75ffda');
     }
    }
    for(const cr of run.crates){
     if(cr.hp>0&&Math.hypot(cr.x-bx,cr.y-by)<cr.r+(evo?19:14)){cr.hp-=dmg*.6;cr.hit=.1}
    }
   }
  }
 }
 // 3. Chain Lightning / Evo: 뇌신 폭풍
 {
  const lv=wpLv('bolt');
  if(lv>0){
   run.cd.bolt-=dt;
   if(run.cd.bolt<=0&&run.enemies.length){
    const evo=lv>=6;
    const jumps=evo?10:[2,3,4,6,7][lv-1],dmg=(evo?102:24+lv*9)*atk;
    const tgt0=nearest(run.x,run.y,360);
    if(tgt0){run.aimAng=Math.atan2(tgt0.y-(run.y-6),tgt0.x-run.x);run.aimHold=.55}
    const muz=getMuzzlePos();
    const hit=new Set();let cx=muz.x,cy=muz.y;const pts=[[cx,cy]];
    for(let i=0;i<jumps;i++){
     const e=nearest(cx,cy,i?(evo?240:185):340,hit);if(!e)break;
     hit.add(e);pts.push([e.x,e.y]);cx=e.x;cy=e.y;
     hurtEnemy(e,dmg,0,0,evo?'#d8e2ff':'#b5c4ff');
     if(evo)run.pulses.push({x:e.x,y:e.y,r:10,maxR:62,life:.22,max:.22,dmg:dmg*.42,hit:new Set([e]),kb:6});
    }
    if(pts.length>1){
     run.lightnings.push({pts,life:.24,max:.24,evo});
     run.gunRecoil=Math.max(run.gunRecoil,.65);addFlash(muz.x,muz.y,run.aimAng,'#c4d0ff');
     sfx(980,280,.12,'sawtooth',.04);
    }
    run.cd.bolt=(evo?.85:[1.8,1.65,1.35,1.25,1.05][lv-1])*cm;
   }
  }
 }
 // 4. Meteor Shower / Evo: 혜성 대폭격
 {
  const lv=wpLv('meteor');
  if(lv>0){
   run.cd.meteor-=dt;
   if(run.cd.meteor<=0&&run.enemies.length){
    const evo=lv>=6;
    const cnt=evo?5:[1,2,2,3,4][lv-1],rad=evo?108:48+lv*8,dmg=(evo?150:34+lv*11)*atk;
    for(let i=0;i<cnt;i++){
     const e=run.enemies[Math.floor(rnd(run.enemies.length))];
     const tx=e?e.x+(rnd(50)-25):run.x+(rnd(200)-100);
     const ty=e?e.y+(rnd(50)-25):run.y+(rnd(200)-100);
     run.meteors.push({tx,ty,t:.45+i*.1,max:.45+i*.1,r:rad,dmg,poolDmg:(evo?32:7+lv*2.5)*atk,evo});
    }
    run.cd.meteor=(evo?1.35:[2.5,2.3,2.1,1.8,1.55][lv-1])*cm;
   }
  }
 }
 // 5. Boomerang Disc / Evo: 은하 차크람
 {
  const lv=wpLv('disc');
  if(lv>0){
   run.cd.disc-=dt;
   if(run.cd.disc<=0){
    const evo=lv>=6;
    const cnt=evo?5:[1,2,2,3,4][lv-1],dmg=(evo?85:22+lv*8)*atk;
    const tgt=nearest(run.x,run.y,440);
    if(tgt){run.aimAng=Math.atan2(tgt.y-(run.y-6),tgt.x-run.x);run.aimHold=.5}
    const muz=getMuzzlePos();
    const base=tgt?Math.atan2(tgt.y-muz.y,tgt.x-muz.x):run.aimAng;
    for(let i=0;i<cnt;i++){
     const a=base+(i-(cnt-1)/2)*(evo?.4:.48);
     run.discs.push({x:muz.x,y:muz.y,vx:Math.cos(a)*(evo?370:320),vy:Math.sin(a)*(evo?370:320),t:0,life:evo?1.85:1.25+lv*.1,r:evo?24:11+lv*1.8,dmg,hitMap:new Map(),rot:0,evo,pulseCd:.4});
    }
    run.gunRecoil=Math.max(run.gunRecoil,.55);addFlash(muz.x,muz.y,base,'#ffe074');
    run.cd.disc=(evo?1.08:[2.0,1.85,1.65,1.5,1.25][lv-1])*cm;
    sfx(520,760,.1,'sine',.03);
   }
  }
 }
 // 6. Pulse Shield / Evo: 초신성 성역
 {
  const lv=wpLv('shield');
  if(lv>0){
   const evo=lv>=6;
   if(evo){
    run.cd.aura-=dt;
    if(run.cd.aura<=0){
     run.cd.aura=.32;
     const admg=28*atk;
     for(const e of run.enemies)if(e.hp>0&&Math.hypot(e.x-run.x,e.y-run.y)<e.r+118)hurtEnemy(e,admg,0,0,'#ffb8f4');
     for(const cr of run.crates)if(cr.hp>0&&Math.hypot(cr.x-run.x,cr.y-run.y)<cr.r+118){cr.hp-=admg*.6;cr.hit=.1}
    }
   }
   run.cd.shield-=dt;
   if(run.cd.shield<=0){
    const maxR=evo?260:96+lv*20,dmg=(evo?118:18+lv*8)*atk;
    run.pulses.push({x:run.x,y:run.y,r:18,maxR,life:evo?.5:.42,max:evo?.5:.42,dmg,hit:new Set(),kb:evo?38:16+lv*5,evo});
    run.cd.shield=(evo?1.25:[2.6,2.3,1.95,1.7,1.4][lv-1])*cm;
    sfx(260,120,.16,'sine',.045);
   }
  }
 }
}

function step(dt){
 if(state==='title'||state==='codex'){bgTime+=dt;return}
 if(state!=='play'||!run)return;
 const rawDt=dt;
 if(run.slowMo>0){run.slowMo=Math.max(0,run.slowMo-rawDt);dt*=0.28}
 if(run.winDelay>0){
  run.winDelay=Math.max(0,run.winDelay-rawDt);
  if(run.winDelay===0){finishRun('win');return}
 }
 // Ambient stage-themed procedural synth BGM
 run.bgmT-=rawDt;
 if(run.bgmT<=0){
  run.bgmT=run.boss?.38:.54;
  bgmStep(run.stage,run.bgmStep++,!!run.boss);
 }
 run.time+=dt;
 if(run.ult<run.ultMax)run.ult=Math.min(run.ultMax,run.ult+dt*.85);
 if(run.invuln>0)run.invuln=Math.max(0,run.invuln-dt);
 if(run.flash>0)run.flash=Math.max(0,run.flash-dt);
 if(run.shake>0)run.shake=Math.max(0,run.shake-dt);
 if(run.bossTip>0)run.bossTip=Math.max(0,run.bossTip-dt);
 if(run.aimHold>0)run.aimHold=Math.max(0,run.aimHold-dt);
 if(run.gunRecoil>0)run.gunRecoil=Math.max(0,run.gunRecoil-dt*6.5);
 if(run.swordSwing>0)run.swordSwing=Math.max(0,run.swordSwing-dt);
 if(run.staffCast>0)run.staffCast=Math.max(0,run.staffCast-dt);
 for(let i=run.slashes.length-1;i>=0;i--){run.slashes[i].life-=dt;if(run.slashes[i].life<=0)run.slashes.splice(i,1)}
 for(let i=run.ultFx.length-1;i>=0;i--){run.ultFx[i].life-=dt;if(run.ultFx[i].life<=0)run.ultFx.splice(i,1)}
 if(run.dashCd>0)run.dashCd=Math.max(0,run.dashCd-dt);
 if(run.dashBoost>0)run.dashBoost=Math.max(0,run.dashBoost-dt);
 if(run.slashHealCd>0)run.slashHealCd=Math.max(0,run.slashHealCd-dt);
 if(run.frenzy>0)run.frenzy=Math.max(0,run.frenzy-dt);
 if(run.overdrive>0)run.overdrive=Math.max(0,run.overdrive-dt);
 if(run.comboTimer>0){run.comboTimer=Math.max(0,run.comboTimer-dt);if(run.comboTimer===0)run.combo=0}

 // Regen passive
 if(paLv('heart')>0&&run.hp<run.maxHp){
  run.hp=Math.min(run.maxHp,run.hp+(.45+paLv('heart')*.42)*dt);
 }

 // Map Hazards check (frost slow & gravity pull on hero)
 run.inFrost=false;
 for(let i=run.hazards.length-1;i>=0;i--){
  const hz=run.hazards[i];hz.life-=dt;
  if(hz.life<=0){run.hazards.splice(i,1);continue}
  const dd=Math.hypot(run.x-hz.x,run.y-hz.y);
  if(hz.kind==='frost'&&dd<hz.r){run.inFrost=true}
  else if(hz.kind==='gravity'&&dd<hz.r&&dd>8&&run.dashTime<=0){
   const pull=(1-dd/hz.r)*76;
   run.x+=(hz.x-run.x)/dd*pull*dt;run.y+=(hz.y-run.y)/dd*pull*dt;
  }else if(hz.kind==='lava'){
   if(hz.warn>0)hz.warn-=dt;
   else if(!hz.hit){
    hz.hit=true;run.shake=Math.max(run.shake,.22);sfx(130,55,.24,'sawtooth',.06);
    addPart(hz.x,hz.y,'#ff7e38',16,150);
    if(dd<hz.r)hurtHero(hz.dmg*run.st.hp*.75);
   }
  }
 }

 // Smooth LoL-style Inertia Movement & Dash
 let mx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0);
 let my=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
 if(stick){mx=stick.u;my=stick.v}
 const mag=Math.hypot(mx,my);
 if(mag>1){mx/=mag;my/=mag}
 const spd=moveSpeed()*(run.inFrost&&run.dashTime<=0?.7:1);
 if(run.dashTime>0){
  run.dashTime=Math.max(0,run.dashTime-dt);
  run.vx=Math.cos(run.dashDir)*spd*3.1;
  run.vy=Math.sin(run.dashDir)*spd*3.1;
  run.afterTick-=dt;
  if(run.afterTick<=0){
   run.afterTick=.036;
   run.afterimages.push({x:run.x,y:run.y,bodyAng:run.bodyAng,aimAng:run.aimAng,life:.22,max:.22});
  }
  if(run.hero?.melee){
   const ddmg=(38+wpLv('slash')*12)*atkMult();
   for(const e of run.enemies){
    if(e.hp<=0||run.dashHit.has(e))continue;
    if(Math.hypot(e.x-run.x,e.y-run.y)<e.r+44){
     run.dashHit.add(e);
     hurtEnemy(e,ddmg,Math.cos(run.dashDir)*18,Math.sin(run.dashDir)*18,'#ffdf78');
     addPart(e.x,e.y,'#ffcf66',5,140);
    }
   }
  }
 }else{
  const tx=mx*spd,ty=my*spd,rate=mag>.08?16:19;
  run.vx+=(tx-run.vx)*Math.min(1,dt*rate);
  run.vy+=(ty-run.vy)*Math.min(1,dt*rate);
 }
 run.x+=run.vx*dt;run.y+=run.vy*dt;

 // Clamp hero inside Final Boss Arena barrier
 if(run.arena){
  const dx=run.x-run.arena.x,dy=run.y-run.arena.y,dd=Math.hypot(dx,dy);
  if(dd>run.arena.r-18){
   run.x=run.arena.x+dx/dd*(run.arena.r-18);
   run.y=run.arena.y+dy/dd*(run.arena.r-18);
  }
 }

 // Stride cycle & dust driven by actual velocity
 const vMag=Math.hypot(run.vx,run.vy);
 if(vMag>12){
  run.moveAng=Math.atan2(run.vy,run.vx);
  run.walkPhase+=vMag*dt*.085;
  run.walkBlend=Math.min(1,run.walkBlend+dt*10);
  const stepIdx=Math.floor(run.walkPhase/Math.PI);
  if(stepIdx!==run.lastStepIdx&&run.dashTime<=0){
   run.lastStepIdx=stepIdx;
   const side=(stepIdx%2?1:-1)*5,px=-Math.sin(run.moveAng)*side,py=Math.cos(run.moveAng)*side*.5;
   if(run.parts.length>170)run.parts.shift();
   run.parts.push({x:run.x+px,y:run.y+19+py,vx:-run.vx*.12+(rnd(16)-8),vy:-8+rnd(8),r:2.4+rnd(1.8),col:run.inFrost?'#c2f4ff':'#bfd4ee',life:.26,max:.26});
  }
 }else{
  run.walkBlend=Math.max(0,run.walkBlend-dt*12);
 }

 // Dual-axis kiting: aim follows target independently of movement!
 const aimTgt=nearest(run.x,run.y,480);
 if(aimTgt){
  const want=Math.atan2(aimTgt.y-(run.y-6),aimTgt.x-run.x);
  run.aimAng=angLerp(run.aimAng,want,dt*24);
 }else if(vMag>18&&run.aimHold<=0){
  run.aimAng=angLerp(run.aimAng,run.moveAng,dt*14);
 }
 const bodyGoal=(aimTgt||run.aimHold>0)?run.aimAng:run.moveAng;
 run.bodyAng=angLerp(run.bodyAng,bodyGoal,dt*16);

 // 5-node physics starry cape trailing hero shoulders smoothly
 if(run.cape?.length){
  const c0=run.cape[0],backX=-Math.cos(run.bodyAng),backY=-Math.sin(run.bodyAng);
  c0.x=run.x+backX*3;c0.y=run.y-7;
  for(let i=1;i<run.cape.length;i++){
   const prev=run.cape[i-1],cur=run.cape[i],flutter=Math.sin(run.time*7.5-i*1.3)*(12+i*4);
   cur.y+=(46+Math.abs(run.vy)*.12)*dt;
   cur.x+=(backX*26-run.vx*.18+flutter)*dt;
   const dx=cur.x-prev.x,dy=cur.y-prev.y,dd=Math.hypot(dx,dy)||.001,seg=5.6;
   if(dd>seg){cur.x=prev.x+dx/dd*seg;cur.y=prev.y+dy/dd*seg}
  }
 }

 // Scripted wave events
 if(!run.waveFlags.ring1&&run.time>=45){run.waveFlags.ring1=true;triggerWaveEvent('ring')}
 if(!run.waveFlags.rush1&&run.time>=115){run.waveFlags.rush1=true;triggerWaveEvent('rush')}
 if(!run.waveFlags.ring2&&run.time>=185){run.waveFlags.ring2=true;triggerWaveEvent('ring')}
 if(!run.waveFlags.rush2&&run.time>=260){run.waveFlags.rush2=true;triggerWaveEvent('rush')}

 // 5-min Boss triggers (3 mid-bosses + tanky final boss + endless cycles)
 for(let i=0;i<3;i++){
  if(!run.midSpawned[i]&&run.time>=MID_TIMES[i]){run.midSpawned[i]=true;spawnMidBoss(i)}
 }
 if(!run.finalBoss&&run.time>=run.st.duration){run.finalBoss=true;spawnFinalBoss()}
 if(run.endless&&!run.boss&&run.time>=run.endlessBossAt){run.endlessCycle++;run.endlessBossAt=run.time+120;spawnFinalBoss()}

 // Regular spawning, elites, hazards, supply crystals
 run.spawnTimer-=dt;
 const pressure=latePressure(run.time);
 const maxEnemies=Math.min(130,26+Math.floor(run.time*.42)+(run.endless?25:0))+Math.round(30*pressure);
 if(run.spawnTimer<=0&&run.enemies.length<maxEnemies){
  const batch=run.time<30?2:run.time<90?3:run.time<180?4:5;
  for(let i=0;i<batch&&run.enemies.length<maxEnemies;i++)spawnEnemy();
  run.spawnTimer=Math.max(.26,1.02-run.time*.0028)/(1+.30*pressure);
 }
 run.eliteTimer-=dt;
 if(run.eliteTimer<=0){
  run.eliteTimer=run.st.gimmick==='abyss'?30:40;
  const eKind=rnd()<.35?6:(run.time>120?Math.floor(rnd(5)):Math.floor(rnd(3)));
  spawnEnemy(eKind,0,null,{elite:true});
 }
 run.hazardTimer-=dt;
 if(run.hazardTimer<=0&&run.st.gimmick!=='supply'){
  run.hazardTimer=run.st.gimmick==='abyss'?5.8:8.5;
  spawnHazard();
 }
 run.crateTimer-=dt;
 if(run.crateTimer<=0&&run.crates.length<4){
  run.crateTimer=run.st.gimmick==='supply'?18:28;
  spawnCrate();
 }

 updateWeapons(dt);

 // Crates destruction
 for(let i=run.crates.length-1;i>=0;i--){
  const cr=run.crates[i];if(cr.hit>0)cr.hit-=dt;
  if(cr.hp<=0){
   addPart(cr.x,cr.y,'#ffe484',14,150);sfx(480,820,.14,'triangle',.06);
   const r=rnd();
   run.pickups.push({x:cr.x,y:cr.y,k:r<.3?'heal':r<.55?'overdrive':r<.8?'magnet':'bomb'});
   run.crates.splice(i,1);
  }
 }

 // Projectiles (bolts)
 for(let i=run.bolts.length-1;i>=0;i--){
  const b=run.bolts[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;
  if(b.life<=0){run.bolts.splice(i,1);continue}
  let dead=false;
  for(const cr of run.crates){
   if(cr.hp>0&&Math.hypot(cr.x-b.x,cr.y-b.y)<cr.r+(b.wave?26:8)){
    cr.hp-=b.dmg;cr.hit=.1;addPart(b.x,b.y,'#ffe484',3,65);
    b.pierce--;if(b.pierce<=0){run.bolts.splice(i,1);dead=true;break}
   }
  }
  if(dead)continue;
  for(const e of run.enemies){
   if(e.hp<=0||b.hit.has(e))continue;
   if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+(b.wave?30:8)){
    b.hit.add(e);b.pierce--;
    hurtEnemy(e,b.dmg,b.vx*.011,b.vy*.011,b.col,true,b.ult);
    addPart(b.x,b.y,b.col,b.evo?5:3,b.evo?110:65);
    if(b.evo){
     for(const o of run.enemies)if(o!==e&&o.hp>0&&Math.hypot(o.x-b.x,o.y-b.y)<52)hurtEnemy(o,b.dmg*.45,0,0,'#fff0a8',true,b.ult);
    }
    if(b.pierce<=0){run.bolts.splice(i,1);break}
   }
  }
 }
 // Discs
 for(let i=run.discs.length-1;i>=0;i--){
  const c=run.discs[i];c.t+=dt;c.rot+=dt*(c.evo?19:14);
  if(c.evo){c.pulseCd-=dt;if(c.pulseCd<=0){c.pulseCd=.38;run.pulses.push({x:c.x,y:c.y,r:10,maxR:54,life:.22,max:.22,dmg:c.dmg*.35,hit:new Set(),kb:5})}}
  if(c.t>.44){
   const dx=run.x-c.x,dy=run.y-c.y,dd=Math.hypot(dx,dy)||1;
   c.vx+=(dx/dd*700-c.vx)*Math.min(1,dt*4.5);
   c.vy+=(dy/dd*700-c.vy)*Math.min(1,dt*4.5);
   if(c.t>.65&&dd<24){run.discs.splice(i,1);continue}
  }
  c.x+=c.vx*dt;c.y+=c.vy*dt;
  if(c.t>c.life+1.4){run.discs.splice(i,1);continue}
  for(const e of run.enemies){
   if(e.hp<=0)continue;
   const lastH=c.hitMap.get(e)||-1;
   if(run.time-lastH<.25)continue;
   if(Math.hypot(e.x-c.x,e.y-c.y)<e.r+c.r){
    c.hitMap.set(e,run.time);hurtEnemy(e,c.dmg,0,0,'#ffe484');
   }
  }
  for(const cr of run.crates){
   if(cr.hp>0&&Math.hypot(cr.x-c.x,cr.y-c.y)<cr.r+c.r){cr.hp-=c.dmg*.4;cr.hit=.1}
  }
 }
 // Meteors
 for(let i=run.meteors.length-1;i>=0;i--){
  const m=run.meteors[i];m.t-=dt;
  if(m.t<=0){
   run.shake=Math.max(run.shake,m.evo?.2:.14);sfx(150,55,.22,'sawtooth',.06);
   addPart(m.tx,m.ty,m.evo?'#8ce8ff':'#ff9d42',m.evo?16:12,165);
   for(const e of run.enemies)if(e.hp>0&&Math.hypot(e.x-m.tx,e.y-m.ty)<m.r+e.r)hurtEnemy(e,m.dmg,0,0,m.evo?'#b8f4ff':'#ffbe6b');
   for(const cr of run.crates)if(cr.hp>0&&Math.hypot(cr.x-m.tx,cr.y-m.ty)<m.r+cr.r){cr.hp-=m.dmg;cr.hit=.1}
   run.pools.push({x:m.tx,y:m.ty,r:m.r*.88,life:m.evo?3.8:2.8,max:m.evo?3.8:2.8,tick:.2,dmg:m.poolDmg,evo:m.evo});
   run.meteors.splice(i,1);
  }
 }
 // Lava pools
 for(let i=run.pools.length-1;i>=0;i--){
  const p=run.pools[i];p.life-=dt;p.tick-=dt;
  if(p.life<=0){run.pools.splice(i,1);continue}
  if(p.tick<=0){
   p.tick=.34;
   let source;
   for(const e of run.enemies)if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<p.r+e.r){
    source=e;e.ember=run.time+.8;
    hurtEnemy(e,p.dmg,0,0,p.evo?'#9cf2ff':'#ff9d4d')
   }
   if(source){
    const other=run.enemies.find(e=>e.hp>0&&!(e.ember>run.time)&&Math.hypot(e.x-source.x,e.y-source.y)<56);
    if(other){other.ember=run.time+.55;hurtEnemy(other,p.dmg*.25,0,0,'#ff894b',false)}
   }
  }
 }
 // Homing Nebula Orbs (Mage)
 for(let i=run.orbs.length-1;i>=0;i--){
  const o=run.orbs[i];o.life-=dt;
  const tgt=nearest(o.x,o.y,320);
  if(tgt){
   const tx=tgt.x-o.x,ty=tgt.y-o.y,td=Math.hypot(tx,ty)||1,sp=Math.hypot(o.vx,o.vy)||270;
   const steer=Math.min(1,dt*(o.evo?7.2:5.4));
   o.vx+=(tx/td*sp-o.vx)*steer;o.vy+=(ty/td*sp-o.vy)*steer;
  }
  o.x+=o.vx*dt;o.y+=o.vy*dt;
  let hit=o.life<=0;
  if(!hit){
   for(const e of run.enemies){
    if(e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<e.r+12){hit=true;break}
   }
  }
  if(!hit){
   for(const cr of run.crates){
    if(cr.hp>0&&Math.hypot(cr.x-o.x,cr.y-o.y)<cr.r+12){cr.hp-=o.dmg;cr.hit=.1;hit=true;break}
   }
  }
  if(hit){
   addPart(o.x,o.y,o.col,o.evo?12:8,135);
   run.pulses.push({x:o.x,y:o.y,r:6,maxR:o.rad,life:.22,max:.22,dmg:0,kb:0,hit:new Set(),evo:o.evo});
   for(const e of run.enemies){
    if(e.hp>0&&Math.hypot(e.x-o.x,e.y-o.y)<o.rad+e.r){
     hurtEnemy(e,o.dmg,0,0,o.col);
     if(!e.boss)e.chill=Math.max(e.chill||0,1.7);
    }
   }
   if(o.evo&&run.vortexes.length<6){
    run.vortexes.push({x:o.x,y:o.y,r:104,life:2.4,max:2.4,tick:.24,dmg:o.dmg*.38,pull:155,col:'#b868ff',ult:false});
   }
   run.orbs.splice(i,1);
  }
 }
 // Black Hole / Gravity Rift Vortexes (Mage Evo & Ult)
 for(let i=run.vortexes.length-1;i>=0;i--){
  const v=run.vortexes[i];v.life-=dt;v.tick-=dt;
  for(const e of run.enemies){
   if(e.hp<=0)continue;
   const dx=v.x-e.x,dy=v.y-e.y,dd=Math.hypot(dx,dy)||1;
   if(dd<v.r+e.r&&dd>10){
    const pull=(1-dd/(v.r+e.r))*(e.boss?v.pull*.16:v.pull);
    e.x+=dx/dd*pull*dt;e.y+=dy/dd*pull*dt;
   }
  }
  if(v.tick<=0){
   v.tick=v.ult?.18:.28;
   for(const e of run.enemies){
    if(e.hp>0&&Math.hypot(e.x-v.x,e.y-v.y)<v.r+e.r){
     hurtEnemy(e,v.dmg,0,0,v.col,true,v.ult);
     if(!e.boss)e.chill=Math.max(e.chill||0,.9);
    }
   }
  }
  if(v.life<=0){
   if(v.ult&&v.boomDmg){
    run.shake=Math.max(run.shake,.38);sfx(140,480,.26,'sawtooth',.08);
    addPart(v.x,v.y,'#f0b8ff',24,220);
    run.pulses.push({ult:true,x:v.x,y:v.y,r:14,maxR:v.r*1.25,life:.36,max:.36,dmg:v.boomDmg,kb:45,hit:new Set(),evo:true});
   }
   run.vortexes.splice(i,1);
  }
 }
 // Pulses
 for(let i=run.pulses.length-1;i>=0;i--){
  const p=run.pulses[i];p.life-=dt;p.r=p.maxR*(1-p.life/p.max);
  if(p.life<=0){run.pulses.splice(i,1);continue}
  if(p.dmg>0){
   for(const e of run.enemies){
    if(e.hp<=0||p.hit.has(e))continue;
    const dx=e.x-p.x,dy=e.y-p.y,dd=Math.hypot(dx,dy)||1;
    if(dd<p.r+e.r){p.hit.add(e);hurtEnemy(e,p.dmg,dx/dd*p.kb,dy/dd*p.kb,p.evo?'#fff2b0':'#ffa8f0',true,p.ult)}
   }
   for(const cr of run.crates){
    if(cr.hp>0&&Math.hypot(cr.x-p.x,cr.y-p.y)<p.r+cr.r){cr.hp-=p.dmg*.5;cr.hit=.1}
   }
  }
 }
 // LoL-style Telegraphs & detonations (slam / cone breath / laser beam / rush lane)
 for(let i=run.telegraphs.length-1;i>=0;i--){
  const tg=run.telegraphs[i];tg.life-=dt;
  if(tg.life<=0){
   if(tg.kind==='slam'){
    addPart(tg.x,tg.y,tg.col||'#ff8260',14,140);sfx(170,70,.16,'sawtooth',.055);
    if(Math.hypot(run.x-tg.x,run.y-tg.y)<tg.r)hurtHero(tg.dmg||14);
   }else if(tg.kind==='cone'){
    run.ultFx.push({kind:'coneHit',x:tg.x,y:tg.y,ang:tg.ang,span:tg.span,r:tg.r,life:.26,max:.26,col:tg.col||'#ff5288'});
    addPart(tg.x+Math.cos(tg.ang)*tg.r*.5,tg.y+Math.sin(tg.ang)*tg.r*.5,tg.col||'#ff5288',16,170);
    sfx(210,75,.24,'sawtooth',.075);run.shake=Math.max(run.shake,.22);
    const dd=Math.hypot(run.x-tg.x,run.y-tg.y);
    const dA=Math.abs(((Math.atan2(run.y-tg.y,run.x-tg.x)-tg.ang+Math.PI*3)%TAU)-Math.PI);
    if(dd<tg.r&&dA<=tg.span*.52)hurtHero(tg.dmg||18);
   }else if(tg.kind==='beam'){
    run.ultFx.push({kind:'beamHit',x:tg.x,y:tg.y,ang:tg.ang,len:tg.len,w:tg.w,life:.28,max:.28,col:tg.col||'#ff4488'});
    sfx(340,120,.26,'sawtooth',.08);run.shake=Math.max(run.shake,.24);
    const rx=run.x-tg.x,ry=run.y-tg.y;
    const along=rx*Math.cos(tg.ang)+ry*Math.sin(tg.ang);
    const perp=Math.abs(-rx*Math.sin(tg.ang)+ry*Math.cos(tg.ang));
    if(along>=0&&along<=tg.len&&perp<=tg.w*.52+8)hurtHero(tg.dmg||20);
   }
   run.telegraphs.splice(i,1);
  }
 }
 for(let i=run.lightnings.length-1;i>=0;i--){run.lightnings[i].life-=dt;if(run.lightnings[i].life<=0)run.lightnings.splice(i,1)}
 for(let i=run.afterimages.length-1;i>=0;i--){run.afterimages[i].life-=dt;if(run.afterimages[i].life<=0)run.afterimages.splice(i,1)}
 for(let i=run.muzzleFlashes.length-1;i>=0;i--){run.muzzleFlashes[i].life-=dt;if(run.muzzleFlashes[i].life<=0)run.muzzleFlashes.splice(i,1)}

 // Enemies distinct AIs & Bosses
 const len=run.enemies.length;
 for(let i=len-1;i>=0;i--){
  const e=run.enemies[i];
  if(e.hp<=0){run.enemies.splice(i,1);continue}
  if(e.hit>0)e.hit-=dt;
  if(e.chill>0)e.chill=Math.max(0,e.chill-dt);
  if(e.rush){
   e.life-=dt;if(e.life<=0){run.enemies.splice(i,1);continue}
   e.ang=e.rushDir;e.x+=Math.cos(e.rushDir)*e.spd*dt;e.y+=Math.sin(e.rushDir)*e.spd*dt;
   if(Math.hypot(run.x-e.x,run.y-e.y)<e.r+12)hurtHero(e.dmg);
   continue;
  }
  const dx=run.x-e.x,dy=run.y-e.y,dd=Math.hypot(dx,dy)||1;
  e.ang=Math.atan2(dy,dx);
  if(e.boss){
   // Decay boss speech, cast bar, cast recoil, and afterimages
   if(e.speechT>0)e.speechT=Math.max(0,e.speechT-dt);
   if(e.speechCd>0)e.speechCd-=dt;
   if(e.castAnim>0)e.castAnim=Math.max(0,e.castAnim-dt);
   if(e.castT>0){e.castT=Math.max(0,e.castT-dt);if(e.castT===0){e.castName='';e.castAnim=.28}}
   if(e.ghosts){
    for(let gi=e.ghosts.length-1;gi>=0;gi--){e.ghosts[gi].life-=dt;if(e.ghosts[gi].life<=0)e.ghosts.splice(gi,1)}
   }
   // Phase 2 rage transformation with dramatic LoL hitstop slow-mo & aura burst!
   if(e.final&&!e.p2&&e.hp<=e.maxHp*.5){
    e.p2=true;e.spd*=1.26;run.shake=.56;run.slowMo=.24;e.castAnim=.48;
    run.pulses.push({x:e.x,y:e.y,r:18,maxR:280,life:.45,max:.45,dmg:0,kb:0,hit:new Set(),evo:true});
    bossSay(e,bossLines().p2,4.2,true);
    banner(e.name+' 광폭화! (2페이즈)',true,3.0);
    sfx(160,55,.45,'sawtooth',.11);addPart(e.x,e.y,'#ff4488',32,240);
   }
   // Low HP desperate shout (once per boss)
   if(!e.saidLow&&e.hp>0&&e.hp<=e.maxHp*.2){
    e.saidLow=true;
    bossSay(e,bossLines().low,3.2,true);
   }
   if(e.aiState===1){
    // Telegraphing dash: smooth brake & coil anticipation
    const damp=Math.max(0,1-dt*8.5);
    e.vx=(e.vx||0)*damp;e.vy=(e.vy||0)*damp;
    e.x+=e.vx*dt;e.y+=e.vy*dt;
    e.aiTimer-=dt;
    if(e.aiTimer<=0){e.aiState=2;e.aiTimer=e.p2?.48:.52;e.castAnim=.24;sfx(240,95,.18,'sawtooth',.07)}
   }else if(e.aiState===2){
    // Charging with weighty lunge + glowing afterimages!
    const csp=e.spd*(e.p2?4.1:3.5);
    e.vx+=(e.chargeDx*csp-(e.vx||0))*Math.min(1,dt*14);
    e.vy+=(e.chargeDy*csp-(e.vy||0))*Math.min(1,dt*14);
    e.x+=e.vx*dt;e.y+=e.vy*dt;e.aiTimer-=dt;
    e.trailCd=(e.trailCd||0)-dt;
    if(e.trailCd<=0&&e.ghosts){
     e.trailCd=.048;
     if(e.ghosts.length>7)e.ghosts.shift();
     e.ghosts.push({x:e.x,y:e.y,faceX:e.faceX||1,tilt:e.tilt||0,life:.26,max:.26});
    }
    if(e.aiTimer<=0){e.aiState=0;if(e.tier===3&&!e.did2){e.did2=true;e.aiState=1;e.aiTimer=.35;e.chargeDx=dx/dd;e.chargeDy=dy/dd}else e.did2=false}
   }else{
    // Smooth organic stalking arc
    const weave=Math.sin((e.animT||0)*.82)*(e.final?.24:.30);
    const moveA=e.ang+weave;
    const tvx=Math.cos(moveA)*e.spd,tvy=Math.sin(moveA)*e.spd;
    const steer=e.final?4.2:5.4;
    e.vx=(e.vx||0)+(tvx-(e.vx||0))*Math.min(1,dt*steer);
    e.vy=(e.vy||0)+(tvy-(e.vy||0))*Math.min(1,dt*steer);
    e.x+=e.vx*dt;e.y+=e.vy*dt;
    e.shoot-=dt;e.specialCd-=dt;
    if(e.shoot<=0){
     e.shoot=e.final?(e.p2?1.55:2.2):e.tier===2?2.6:e.tier===3?2.1:2.9;
     e.phase+=.34;e.castAnim=.26;
     if(e.tier===1){
      for(let k=0;k<6;k++){const a=e.phase+k/6*TAU;run.eShots.push({x:e.x,y:e.y,vx:Math.cos(a)*155,vy:Math.sin(a)*155,r:7,dmg:12,life:3.2})}
     }else if(e.tier===2){
      for(let k=0;k<8;k++){const a=e.phase+k/8*TAU;run.eShots.push({x:e.x,y:e.y,vx:Math.cos(a)*145,vy:Math.sin(a)*145,r:7.5,dmg:13,life:3.4})}
     }else if(e.tier===3){
      for(let k=-2;k<=2;k++){const a=e.ang+k*.22;run.eShots.push({x:e.x,y:e.y,vx:Math.cos(a)*205,vy:Math.sin(a)*205,r:7,dmg:13,life:2.6})}
     }else{
      const n=e.p2?14:10,sp=e.p2?175:150;
      for(let k=0;k<n;k++){const a=e.phase+k/n*TAU;run.eShots.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:7.5,dmg:14,life:3.6})}
     }
    }
    if(e.specialCd<=0){
     e.specialCd=e.final?(e.p2?3.1:4.3):4.5;
     e.castAnim=.34;
     e.skillSeq=((e.skillSeq||0)+1)%4;
     if(e.speechCd<=0&&e.speechT<=0){
      const clist=bossLines().combat;
      bossSay(e,clist[Math.floor(rnd(clist.length))],3.1,e.p2);
     }
     if(e.skillSeq===1){
      // LoL Cone Breath Telegraph!
      const dur=e.p2?.88:1.12;
      e.castName='성계 브레스';e.castT=dur;e.castMax=dur;
      run.telegraphs.push({kind:'cone',x:e.x,y:e.y,ang:e.ang,span:e.final?1.18:.98,r:e.final?260:195,life:dur,max:dur,dmg:e.final?20:15,col:e.col||'#ff5288'});
     }else if(e.skillSeq===2&&(e.final||e.tier>=2)){
      // LoL Directional Laser Beam Telegraph!
      const dur=e.p2?.82:1.05;
      e.castName='성광 멸절광';e.castT=dur;e.castMax=dur;
      run.telegraphs.push({kind:'beam',x:e.x,y:e.y,ang:e.ang,len:e.final?380:300,w:e.final?52:38,life:dur,max:dur,dmg:e.final?22:16,col:e.col||'#ff4488'});
      if(e.p2){
       run.telegraphs.push({kind:'beam',x:e.x,y:e.y,ang:e.ang+.42,len:350,w:40,life:dur,max:dur,dmg:18,col:'#ff88b2'});
       run.telegraphs.push({kind:'beam',x:e.x,y:e.y,ang:e.ang-.42,len:350,w:40,life:dur,max:dur,dmg:18,col:'#ff88b2'});
      }
     }else if(e.tier===2||e.skillSeq===3){
      const dur=e.p2?.92:1.12;
      e.castName='성운 낙하';e.castT=dur;e.castMax=dur;
      const cnt=e.final?(e.p2?5:3):3;
      for(let k=0;k<cnt;k++)run.telegraphs.push({kind:'slam',x:run.x+(rnd(150)-75),y:run.y+(rnd(150)-75),r:e.final?62:56,life:dur,max:dur,dmg:e.final?19:15,col:e.col||'#7ee8ff'});
     }else{
      if(e.tier===3){
       const ta=rnd(TAU);e.x=run.x+Math.cos(ta)*185;e.y=run.y+Math.sin(ta)*185;e.vx=0;e.vy=0;
       addPart(e.x,e.y,'#ff5c8a',16,140);
      }
      const dur=e.p2?.48:.65;
      e.castName='광폭 돌진';e.castT=dur;e.castMax=dur;
      e.aiState=1;e.aiTimer=dur;e.chargeDx=(run.x-e.x)/(Math.hypot(run.x-e.x,run.y-e.y)||1);e.chargeDy=(run.y-e.y)/(Math.hypot(run.x-e.x,run.y-e.y)||1);
     }
    }
   }
   // Keep final boss cleanly inside its own arena barrier
   if(e.final&&run.arena){
    const adx=e.x-run.arena.x,ady=e.y-run.arena.y,add=Math.hypot(adx,ady);
    const lim=run.arena.r-e.r*.75;
    if(add>lim){e.x=run.arena.x+adx/add*lim;e.y=run.arena.y+ady/add*lim}
   }
   // Dignified boss facing (no paper-doll horizontal squash!) + subtle weighty banking
   const lookDx=(e.aiState===1||e.aiState===2)?e.chargeDx:dx;
   const deadZone=e.aiState?.18:54;
   if(e.turnPop>0)e.turnPop=Math.max(0,e.turnPop-dt);
   if(Math.abs(lookDx)>deadZone){
    const wantFace=lookDx>=0?1:-1;
    if(wantFace!==(e.faceGoal??1)){e.faceGoal=wantFace;e.faceX=wantFace;e.turnPop=.16}
   }
   if(e.faceX==null||Math.abs(e.faceX)<.5)e.faceX=e.faceGoal??1;
   const spMag=Math.hypot(e.vx||0,e.vy||0);
   e.animT=(e.animT||0)+dt*(e.hover?(e.p2?4.2:3.0):(2.6+spMag*.045));
   const sway=Math.sin(e.animT)*(e.hover?.024:.038);
   const targetTilt=cl((e.vx||0)*.0007,-.075,.075)+sway;
   e.tilt=(e.tilt||0)+(targetTilt-(e.tilt||0))*Math.min(1,dt*6.5);
   if(!e.hover&&spMag>24&&e.aiState===0){
    const sIdx=Math.floor(e.animT/Math.PI);
    if(sIdx!==e.stepIdx){
     e.stepIdx=sIdx;
     if(run.parts.length>170)run.parts.shift();
     run.parts.push({x:e.x+(sIdx%2?1:-1)*e.r*.38,y:e.y+e.r*.72,vx:-(e.vx||0)*.14+(rnd(20)-10),vy:-12+rnd(10),r:e.final?5.2:3.4,col:e.col||'#c4d4ee',life:.34,max:.34});
    }
   }else if((e.hover||e.final)&&e.aiState!==2){
    e.trailCd=(e.trailCd||0)-dt;
    if(e.trailCd<=0){
     e.trailCd=e.p2?.09:.16;
     if(run.parts.length>170)run.parts.shift();
     run.parts.push({x:e.x+(rnd(2)-1)*e.r*.85,y:e.y+(rnd(2)-1)*e.r*.55,vx:-(e.vx||0)*.18+(rnd(22)-11),vy:-18-rnd(18),r:e.final?3.8:2.4,col:e.p2?'#ff5c8a':e.col||'#a8b8ff',life:.42,max:.42});
    }
   }
   // Periodic combat taunt if boss hasn't spoken recently
   if(e.speechCd<=0&&e.speechT<=0){
    const clist=bossLines().combat;
    bossSay(e,clist[Math.floor(rnd(clist.length))],3.1,false);
   }
  }else{
   // Grounded stride-hop pulse & velocity tracking so mobs feel alive, not sliding!
   const ox=e.x,oy=e.y;
   const grounded=e.kind===0||e.kind===2||e.kind===5||(e.kind===6&&e.smob===1);
   e.stridePhase=(e.stridePhase??rnd(TAU))+dt*(grounded?(3.4+e.spd*.055):5.2);
   const hopPulse=grounded?(.72+.56*Math.abs(Math.sin(e.stridePhase))):1;
   if(e.kind===0){
    // Flank-weaving hopping slime chaser
    const weave=Math.sin(run.time*2.6+e.flankSign*2)*.42*e.flankSign;
    const a=e.ang+weave;
    e.x+=Math.cos(a)*e.spd*hopPulse*dt;e.y+=Math.sin(a)*e.spd*hopPulse*dt;
   }else if(e.kind===1){
    // Charger: telegraph line then burst dash
    if(e.aiState===1){
     e.aiTimer-=dt;
     if(e.aiTimer<=0){e.aiState=2;e.aiTimer=.45}
    }else if(e.aiState===2){
     e.x+=e.chargeDx*e.spd*2.55*dt;e.y+=e.chargeDy*e.spd*2.55*dt;e.aiTimer-=dt;
     if(e.aiTimer<=0){e.aiState=0;e.shoot=2.6}
    }else{
     e.shoot-=dt;
     e.x+=dx/dd*e.spd*dt;e.y+=dy/dd*e.spd*dt;
     if(dd<170&&e.shoot<=0){e.aiState=1;e.aiTimer=.45;e.chargeDx=dx/dd;e.chargeDy=dy/dd}
    }
   }else if(e.kind===2){
    // Heavy golem lumbering march + ground slam telegraph
    e.x+=dx/dd*e.spd*hopPulse*dt;e.y+=dy/dd*e.spd*hopPulse*dt;
    e.shoot-=dt;
    if(dd<92&&e.shoot<=0){e.shoot=3.6;run.telegraphs.push({kind:'slam',x:e.x,y:e.y,r:60,life:.95,max:.95,dmg:15,col:'#ff9d52'})}
   }else if(e.kind===3){
    // Kiting ranged strafer with charge glow
    const desired=dd<190?-1:dd>250?1:0;
    const tx=-dy/dd*e.strafeSign,ty=dx/dd*e.strafeSign;
    e.x+=(dx/dd*desired*.85+tx*.75)*e.spd*dt;
    e.y+=(dy/dd*desired*.85+ty*.75)*e.spd*dt;
    e.shoot-=dt;
    if(e.shoot<=0&&dd<360){
     e.shoot=2.8;
     run.eShots.push({x:e.x,y:e.y,vx:dx/dd*175,vy:dy/dd*175,r:6.2,dmg:e.dmg,life:2.7});
    }
   }else if(e.kind===4){
    // Floating prism zig-zag
    const zig=Math.sin(run.time*4.5+e.flankSign*3)*.65;
    const a=e.ang+zig;
    e.x+=Math.cos(a)*e.spd*dt;e.y+=Math.sin(a)*e.spd*dt;
   }else if(e.kind===5){
    // Volatile bomber: scurrying step then countdown detonate
    if(e.aiState===1){
     e.aiTimer-=dt;
     if(e.aiTimer<=0){
      addPart(e.x,e.y,'#ff6d38',16,170);sfx(140,55,.18,'sawtooth',.06);
      if(Math.hypot(run.x-e.x,run.y-e.y)<68)hurtHero(e.dmg);
      run.enemies.splice(i,1);continue;
     }
    }else{
     e.x+=dx/dd*e.spd*hopPulse*dt;e.y+=dy/dd*e.spd*hopPulse*dt;
     if(dd<62){e.aiState=1;e.aiTimer=.75}
    }
   }else if(e.kind===6){
    // Stage-exclusive trait mobs
    if(e.smob===0){
     const want=dd<145?-.65:dd>220?1:0;
     const tx=-dy/dd*e.strafeSign,ty=dx/dd*e.strafeSign;
     e.x+=(dx/dd*want*.8+tx*.85)*e.spd*dt;
     e.y+=(dy/dd*want*.8+ty*.85)*e.spd*dt;
     e.shoot-=dt;
     if(e.shoot<=0&&dd<340){
      e.shoot=2.9;
      for(const off of [-.16,.16]){
       const a=e.ang+off;
       run.eShots.push({x:e.x,y:e.y,vx:Math.cos(a)*165,vy:Math.sin(a)*165,r:5.5,dmg:e.dmg,life:2.4});
      }
     }
    }else if(e.smob===1){
     e.x+=dx/dd*e.spd*hopPulse*dt;e.y+=dy/dd*e.spd*hopPulse*dt;
     e.shoot-=dt;
     if(dd<105&&e.shoot<=0){
      e.shoot=3.4;
      run.telegraphs.push({kind:'slam',x:e.x,y:e.y,r:64,life:.95,max:.95,dmg:e.dmg,col:'#74e8ff'});
     }
    }else if(e.smob===2){
     if(e.aiState===1){
      e.aiTimer-=dt;
      if(e.aiTimer<=0){e.aiState=2;e.aiTimer=.42}
     }else if(e.aiState===2){
      e.x+=e.chargeDx*e.spd*2.4*dt;e.y+=e.chargeDy*e.spd*2.4*dt;e.aiTimer-=dt;
      if(e.aiTimer<=0){e.aiState=0;e.shoot=2.4}
     }else{
      const weave=Math.sin(run.time*4.2+e.flankSign*2)*.35;
      const a=e.ang+weave;
      e.x+=Math.cos(a)*e.spd*dt;e.y+=Math.sin(a)*e.spd*dt;
      e.shoot-=dt;
      if(dd<185&&e.shoot<=0){e.aiState=1;e.aiTimer=.42;e.chargeDx=dx/dd;e.chargeDy=dy/dd}
     }
    }else if(e.smob===3){
     const want=dd<120?-.5:dd>195?.9:0;
     const tx=-dy/dd*e.strafeSign,ty=dx/dd*e.strafeSign;
     e.x+=(dx/dd*want*.75+tx*.65)*e.spd*dt;
     e.y+=(dy/dd*want*.75+ty*.65)*e.spd*dt;
     if(dd<145&&dd>18&&run.dashTime<=0){
      const pull=(1-dd/145)*44;
      run.x+=(e.x-run.x)/dd*pull*dt;run.y+=(e.y-run.y)/dd*pull*dt;
     }
     e.shoot-=dt;
     if(e.shoot<=0&&dd<320){
      e.shoot=3.1;
      run.eShots.push({x:e.x,y:e.y,vx:dx/dd*135,vy:dy/dd*135,r:7.5,dmg:e.dmg,life:3.1});
     }
    }else{
     if(e.aiState===1){
      e.aiTimer-=dt;
      if(e.aiTimer<=0){
       addPart(e.x,e.y,'#ff4c94',8,110);
       e.x=e.blinkX;e.y=e.blinkY;
       addPart(e.x,e.y,'#ff4c94',10,130);
       const ba=Math.atan2(run.y-e.y,run.x-e.x);
       for(const off of [-.24,0,.24]){
        run.eShots.push({x:e.x,y:e.y,vx:Math.cos(ba+off)*185,vy:Math.sin(ba+off)*185,r:6,dmg:e.dmg,life:2.3});
       }
       e.aiState=0;e.shoot=3.3;
      }
     }else{
      e.x+=dx/dd*e.spd*dt;e.y+=dy/dd*e.spd*dt;
      e.shoot-=dt;
      if(dd<240&&dd>70&&e.shoot<=0){
       const ba=rnd(TAU);
       e.blinkX=run.x+Math.cos(ba)*135;e.blinkY=run.y+Math.sin(ba)*135;
       e.aiState=1;e.aiTimer=.55;
      }
     }
    }
    e.trailCd=(e.trailCd||0)-dt;
    if(e.trailCd<=0){
     e.trailCd=.32;
     if(run.parts.length<165){
      run.parts.push({x:e.x+(rnd(10)-5),y:e.y+(rnd(10)-5),vx:(rnd(16)-8),vy:-12-rnd(10),r:2.1,col:e.col,life:.32,max:.32});
     }
    }
   }
   if(e.chill>0&&Math.hypot(e.x-ox,e.y-oy)<45){
    const move=e.chill>1.48?0:.72;
    e.x=ox+(e.x-ox)*move;e.y=oy+(e.y-oy)*move
   }
   e.mvx=(e.x-ox)/Math.max(.005,dt);
  }
  if(dd<e.r+12)hurtHero(e.dmg);
  // Loose horde separation
  if(i%2===0){
   for(let j=i-1;j>=Math.max(0,i-10);j--){
    const o=run.enemies[j];if(!o||o.rush)continue;
    const sx=e.x-o.x,sy=e.y-o.y,sd=Math.hypot(sx,sy)||.1,min=e.r+o.r;
    if(sd<min){const push=(min-sd)*.26;e.x+=sx/sd*push;e.y+=sy/sd*push;o.x-=sx/sd*push;o.y-=sy/sd*push}
   }
  }
 }

 // Enemy shots
 for(let i=run.eShots.length-1;i>=0;i--){
  const s=run.eShots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;
  if(s.life<=0){run.eShots.splice(i,1);continue}
  if(Math.hypot(s.x-run.x,s.y-run.y)<s.r+11){hurtHero(s.dmg);run.eShots.splice(i,1)}
 }

 // Gems & Pickups
 const mr=magnetRad();
 for(let i=run.gems.length-1;i>=0;i--){
  const m=run.gems[i],dx=run.x-m.x,dy=run.y-m.y,dd=Math.hypot(dx,dy)||1;
  if(dd<mr||m.pull){m.pull=true;const sp=Math.min(560,265+(m.t||0)*250);m.t=(m.t||0)+dt;m.x+=dx/dd*sp*dt;m.y+=dy/dd*sp*dt}
  if(dd<22){
   run.xp+=m.v;run.score+=m.v*4;run.gems.splice(i,1);
   sfx(880,1180,.05,'sine',.022);
   checkLevelUp();
   if(state!=='play')return;
  }
 }
 for(let i=run.pickups.length-1;i>=0;i--){
  const p=run.pickups[i],dd=Math.hypot(run.x-p.x,run.y-p.y);
  if(dd<36){
   run.pickups.splice(i,1);
   if(p.k==='chest'){openChest(p.tier||1);return}
   if(p.k==='magnet'){for(const m of run.gems)m.pull=true;banner('자석 발동 · 모든 보석 흡수!',false,1.8);sfx(520,1040,.25,'sine',.07)}
   else if(p.k==='heal'){run.hp=Math.min(run.maxHp,run.hp+run.maxHp*.35);addText(run.x,run.y-26,'HP 회복!','#6effb4',15);sfx(440,660,.2,'triangle',.06)}
   else if(p.k==='overdrive'){run.overdrive=8;banner('오버드라이브! 8초 공속·이속 폭주',false,2.0);sfx(520,1240,.24,'sawtooth',.06)}
   else if(p.k==='bomb'){
    run.shake=.42;run.pulses.push({x:run.x,y:run.y,r:20,maxR:460,life:.55,max:.55,dmg:180*atkMult(),hit:new Set(),kb:26,evo:true});
    banner('성광 폭탄 · 주변 섬멸!',false,1.8);sfx(180,520,.32,'sawtooth',.08);hub.buzz?.(35);
   }
  }
 }

 // Particles & damage texts
 for(let i=run.parts.length-1;i>=0;i--){const p=run.parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.93;p.vy*=.93;p.life-=dt;if(p.life<=0)run.parts.splice(i,1)}
 for(let i=run.texts.length-1;i>=0;i--){const t=run.texts[i];t.y+=t.vy*dt;t.vy*=.92;t.life-=dt;if(t.life<=0)run.texts.splice(i,1)}

 if(run.time-run.lastHud>.1){run.lastHud=run.time;renderHud()}
}

const cellHash=(gx,gy)=>{let n=(gx*374761393+gy*668265263)>>>0;n=(n^(n>>>13))*1274126177>>>0;return((n^(n>>>16))>>>0)/4294967295};

function drawGrid(cx,cy,st,stIdx=0){
 const bi=IMG.bg[st.bg];
 if(okImg(bi)){
  const ts=420,ox=((-cx)%ts+ts)%ts-ts,oy=((-cy)%ts+ts)%ts-ts;
  for(let y=oy;y<H;y+=ts)for(let x=ox;x<W;x+=ts)g.drawImage(bi,x,y,ts+1,ts+1);
 }else{
  const grad=g.createRadialGradient(W*.5,H*.44,20,W*.5,H*.5,Math.max(W,H)*.8);
  grad.addColorStop(0,st.bg1);grad.addColorStop(1,st.bg2);
  g.fillStyle=grad;g.fillRect(0,0,W,H);
 }

 // Stage-distinct rich color atmosphere wash + parallax nebula/aurora/heat/eclipse clouds
 g.save();
 const wash=[
  ['rgba(24,52,126,.34)','rgba(14,96,120,.24)','rgba(8,14,38,.58)'],   // 0: Nebula royal indigo + teal aurora
  ['rgba(72,188,248,.30)','rgba(138,232,255,.20)','rgba(10,34,64,.48)'], // 1: Bright glacier ice-blue
  ['rgba(196,52,14,.32)','rgba(255,126,28,.22)','rgba(32,8,6,.56)'],   // 2: Volcanic crimson-amber magma
  ['rgba(116,32,178,.34)','rgba(202,72,240,.20)','rgba(16,6,36,.60)'], // 3: Cosmic violet-magenta cluster
  ['rgba(154,18,68,.30)','rgba(92,16,136,.22)','rgba(10,3,16,.66)']    // 4: Abyssal eclipse crimson-black
 ][stIdx]||['rgba(20,30,70,.3)','rgba(20,30,70,.15)','rgba(6,8,20,.6)'];
 const wg=g.createRadialGradient(W*.5,H*.42,30,W*.5,H*.5,Math.max(W,H)*.76);
 wg.addColorStop(0,wash[0]);wg.addColorStop(.55,wash[1]);wg.addColorStop(1,wash[2]);
 g.fillStyle=wg;g.fillRect(0,0,W,H);

 // Soft parallax atmospheric cloud / aurora bands
 g.globalCompositeOperation='lighter';
 for(let k=0;k<3;k++){
  const px=(((k*310+bgTime*(10+k*5)-cx*.18)%(W+320))+(W+320))%(W+320)-160;
  const py=(((k*260+Math.sin(bgTime*.4+k)*40-cy*.16)%(H+320))+(H+320))%(H+320)-160;
  const rr=150+k*45;
  const cg=g.createRadialGradient(px,py,12,px,py,rr);
  const col=stIdx===0?(k%2?'rgba(74,236,216,.14)':'rgba(132,114,255,.16)'):
            stIdx===1?(k%2?'rgba(140,242,255,.20)':'rgba(84,182,255,.15)'):
            stIdx===2?(k%2?'rgba(255,112,32,.20)':'rgba(255,188,64,.14)'):
            stIdx===3?(k%2?'rgba(210,88,255,.18)':'rgba(120,76,255,.16)'):
            (k%2?'rgba(255,44,114,.18)':'rgba(148,38,220,.15)');
  cg.addColorStop(0,col);cg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=cg;g.beginPath();g.arc(px,py,rr,0,TAU);g.fill();
 }
 g.restore();

 // Deterministic world-space stage landmarks (zero alloc, distinct per galaxy!)
 const cell=310;
 const gx0=Math.floor(cx/cell)-1,gx1=Math.floor((cx+W)/cell)+1;
 const gy0=Math.floor(cy/cell)-1,gy1=Math.floor((cy+H)/cell)+1;
 g.save();
 for(let gy=gy0;gy<=gy1;gy++){
  for(let gx=gx0;gx<=gx1;gx++){
   const h=cellHash(gx,gy);
   if(h<.28)continue;
   const lx=gx*cell+cell*(.22+((h*17)%1)*.56)-cx;
   const ly=gy*cell+cell*(.22+((h*31)%1)*.56)-cy;
   const pulse=.75+.25*Math.sin(bgTime*2.1+h*20);
   g.save();g.translate(lx,ly);
   if(stIdx===0){
    // Nebula Plains: glowing golden starlight rune circle + cyan star crystal
    const rr=34+h*22;
    g.strokeStyle='rgba(255,216,120,'+(.22*pulse)+')';g.lineWidth=1.8;
    g.beginPath();g.arc(0,0,rr,0,TAU);g.stroke();
    g.setLineDash([7,6]);g.strokeStyle='rgba(104,242,255,'+(.26*pulse)+')';
    g.beginPath();g.arc(0,0,rr*.64,0,TAU);g.stroke();g.setLineDash([]);
    g.fillStyle='rgba(130,248,255,'+(.38*pulse)+')';
    g.beginPath();g.moveTo(0,-12);g.lineTo(7,0);g.lineTo(0,12);g.lineTo(-7,0);g.closePath();g.fill();
   }else if(stIdx===1){
    // Frost Glacier: translucent frozen lake shimmer + jagged sapphire crystal cluster
    const rx=42+h*24,ry=24+h*14;
    const fg=g.createRadialGradient(0,0,4,0,0,rx);
    fg.addColorStop(0,'rgba(175,248,255,.32)');fg.addColorStop(.7,'rgba(76,188,245,.16)');fg.addColorStop(1,'rgba(76,188,245,0)');
    g.fillStyle=fg;g.beginPath();g.ellipse(0,0,rx,ry,h*2,0,TAU);g.fill();
    g.strokeStyle='rgba(218,252,255,.45)';g.lineWidth=1.5;
    g.beginPath();g.moveTo(-rx*.55,-4);g.lineTo(-4,3);g.lineTo(rx*.48,-6);g.moveTo(-4,3);g.lineTo(12,ry*.55);g.stroke();
    // Ice spire crystals
    g.fillStyle='rgba(164,244,255,.55)';g.strokeStyle='rgba(28,88,148,.75)';g.lineWidth=1.4;
    g.beginPath();g.moveTo(-10,4);g.lineTo(-4,-20);g.lineTo(4,4);g.closePath();g.fill();g.stroke();
    g.fillStyle='rgba(216,252,255,.68)';
    g.beginPath();g.moveTo(0,6);g.lineTo(10,-14);g.lineTo(16,6);g.closePath();g.fill();g.stroke();
   }else if(stIdx===2){
    // Volcanic Magma: bubbling glowing lava crater + magma fissure veins
    const rr=30+h*20;
    const lg=g.createRadialGradient(0,0,4,0,0,rr*1.3);
    lg.addColorStop(0,'rgba(255,232,124,'+(.52*pulse)+')');lg.addColorStop(.45,'rgba(255,96,24,'+(.36*pulse)+')');lg.addColorStop(1,'rgba(255,50,10,0)');
    g.fillStyle=lg;g.beginPath();g.arc(0,0,rr*1.3,0,TAU);g.fill();
    g.strokeStyle='rgba(255,152,54,'+(.55*pulse)+')';g.lineWidth=2.2;
    g.beginPath();g.moveTo(-rr*1.1,-8);g.lineTo(-10,4);g.lineTo(rr*1.0,10);g.moveTo(-10,4);g.lineTo(8,-rr*.9);g.stroke();
   }else if(stIdx===3){
    // Dark Cluster: spinning antique-gold astrolabe gravity ring + violet crystal shard
    const rr=36+h*22;
    g.rotate(bgTime*(h>.6?.25:-.22)+h*6);
    g.strokeStyle='rgba(224,186,104,.30)';g.lineWidth=1.8;
    g.beginPath();g.ellipse(0,0,rr,rr*.52,0,0,TAU);g.stroke();
    g.strokeStyle='rgba(206,106,255,'+(.32*pulse)+')';g.setLineDash([10,8]);
    g.beginPath();g.arc(0,0,rr*.72,0,TAU);g.stroke();g.setLineDash([]);
    g.fillStyle='rgba(196,92,255,'+(.42*pulse)+')';
    g.beginPath();g.arc(0,0,7,0,TAU);g.fill();
   }else{
    // Void Abyss: glowing crimson-black reality tear + eclipse halo
    const rr=28+h*18;
    const eg=g.createRadialGradient(0,0,rr*.35,0,0,rr*1.2);
    eg.addColorStop(0,'rgba(6,2,12,.82)');eg.addColorStop(.52,'rgba(255,52,118,'+(.44*pulse)+')');eg.addColorStop(1,'rgba(255,40,100,0)');
    g.fillStyle=eg;g.beginPath();g.arc(0,0,rr*1.2,0,TAU);g.fill();
    g.strokeStyle='rgba(255,180,100,'+(.36*pulse)+')';g.lineWidth=1.5;
    g.beginPath();g.ellipse(0,0,rr*1.15,rr*.32,-.35,0,TAU);g.stroke();
   }
   g.restore();
  }
 }
 g.restore();

 // Live stage-themed weather particles (45 crisp parallax particles)
 g.save();
 for(let i=0;i<bgStars.length;i++){
  const s=bgStars[i];
  const driftX=stIdx===1?-bgTime*(55+s.layer*45):stIdx===2?Math.sin(bgTime*2+s.p)*18:stIdx===0?bgTime*10:0;
  const driftY=stIdx===1?bgTime*(75+s.layer*55):stIdx===2?-bgTime*(48+s.layer*38):stIdx===4?-bgTime*(34+s.layer*24):0;
  const px=(((s.x-cx*s.layer+driftX)%W)+W)%W;
  const py=(((s.y-cy*s.layer+driftY)%H)+H)%H;
  const tw=.45+.55*Math.sin(bgTime*2.6+s.p);
  if(stIdx===1&&i%2===0){
   // Diagonal blizzard snow streak
   g.globalAlpha=s.a*.68;g.strokeStyle='#dff9ff';g.lineWidth=1.4;
   g.beginPath();g.moveTo(px,py);g.lineTo(px-6,py+8);g.stroke();
  }else if(stIdx===2&&i%2===0){
   // Glowing volcanic ember spark
   g.globalAlpha=s.a*tw*.82;g.fillStyle=i%4===0?'#fff0a6':'#ff7d2c';
   g.beginPath();g.arc(px,py,s.s*1.25,0,TAU);g.fill();
  }else{
   g.globalAlpha=s.a*tw*.62;g.fillStyle=st.starCol||'#b8ecff';
   g.beginPath();g.arc(px,py,s.s*(stIdx===4?1.15:.98),0,TAU);g.fill();
  }
 }
 g.restore();
 g.globalAlpha=1;
}

function drawCape(capeArr=run.cape,heroDef=run.hero){
 const c=capeArr;if(!c||c.length<2)return;
 const left=[],right=[],n=c.length;
 for(let i=0;i<n;i++){
  const p=c[i],next=c[Math.min(n-1,i+1)],prev=c[Math.max(0,i-1)];
  const nx=-(next.y-prev.y),ny=next.x-prev.x,nl=Math.hypot(nx,ny)||1;
  let bx=nx/nl*.42+.58,by=ny/nl*.42,bl=Math.hypot(bx,by)||1;
  bx/=bl;by/=bl;
  const w=5.4+i*1.75;
  left.push({x:p.x-bx*w,y:p.y-by*w});
  right.push({x:p.x+bx*w,y:p.y+by*w});
 }
 const tip=c[n-1],prevTip=c[n-2],tdx=tip.x-prevTip.x,tdy=tip.y-prevTip.y,tl=Math.hypot(tdx,tdy)||1;
 const hemX=tip.x+tdx/tl*5.5,hemY=tip.y+tdy/tl*5.5+2;
 const pal=heroDef?.cape||['#1e3fa0','#495ee8','#7a46db'];
 g.save();
 g.beginPath();
 g.moveTo(left[0].x,left[0].y);
 for(let i=1;i<n;i++){
  const p=left[i-1],q=left[i];
  g.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2);
 }
 g.lineTo(left[n-1].x,left[n-1].y);
 g.quadraticCurveTo(hemX,hemY,right[n-1].x,right[n-1].y);
 for(let i=n-1;i>0;i--){
  const p=right[i],q=right[i-1];
  g.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2);
 }
 g.lineTo(right[0].x,right[0].y);
 g.closePath();
 const cg=g.createLinearGradient(c[0].x,c[0].y,hemX,hemY);
 cg.addColorStop(0,pal[0]);cg.addColorStop(.52,pal[1]);cg.addColorStop(1,pal[2]);
 g.fillStyle=cg;g.fill();
 g.lineWidth=1.2;g.strokeStyle=heroDef?.melee?'rgba(255,224,148,.68)':'rgba(196,220,255,.55)';g.stroke();
 g.fillStyle='rgba(255,244,204,.92)';
 for(let i=1;i<n;i++)g.beginPath(),g.arc(c[i].x+(i%2?2.4:-2.4),c[i].y+.8,i===n-1?1.2:.95,0,TAU),g.fill();
 g.restore();
}

function drawLegs(phase,blend,moveAng,heroStyle='gunner'){
 const isKnight=heroStyle==='knight'||heroStyle===true,isMage=heroStyle==='mage';
 const stride=Math.sin(phase)*blend,liftL=Math.max(0,Math.cos(phase))*blend,liftR=Math.max(0,-Math.cos(phase))*blend;
 const sideX=-Math.sin(moveAng),sideY=Math.cos(moveAng)*.35;
 const fwdX=Math.cos(moveAng),fwdY=Math.sin(moveAng)*.45;
 for(const [s,st,lf] of [[-1,stride,liftL],[1,-stride,liftR]]){
  const fx=sideX*s*5.8+fwdX*st*8.5,fy=9.5+sideY*s*5.5+fwdY*st*8.0-lf*4.5;
  const hx=sideX*s*4.5,hy=1+sideY*s*3.2;
  g.strokeStyle='#151d32';g.lineWidth=6.2;g.lineCap='round';
  g.beginPath();g.moveTo(hx,hy);g.lineTo(fx,fy);g.stroke();
  g.strokeStyle=isKnight?'#b83048':isMage?'#6e32b8':'#e2ecf7';g.lineWidth=4.2;
  g.beginPath();g.moveTo(hx,hy);g.lineTo(fx,fy);g.stroke();
  g.fillStyle=isKnight?'#d8a446':isMage?'#c8964e':'#b89c62';g.strokeStyle='#1a2036';g.lineWidth=1.1;
  g.beginPath();g.ellipse(fx,fy+1.0,4.3,2.7,0,0,TAU);g.fill();g.stroke();
  g.fillStyle=isKnight?'#ffe898':isMage?'#e8b8ff':'#d7c89a';
  g.beginPath();g.ellipse(fx,fy+.3,2.6,1.25,0,0,TAU);g.fill();
 }
}

function drawGun(aimAng,recoil){
 g.save();
 const px=Math.cos(aimAng)*5,py=-6+Math.sin(aimAng)*3;
 g.translate(px,py);g.rotate(aimAng);
 if(Math.cos(aimAng)<0)g.scale(1,-1);
 g.translate(-recoil*6,0);
 if(state==='play'&&run&&wpLv('arrow')>=6){
  g.fillStyle='#7dfaff';g.shadowColor='#54caff';g.shadowBlur=7;
  for(const sign of [-1,1])g.fillRect(0,sign*10-1,30,3)
 }
 if(okImg(IMG.gun)){
  g.drawImage(IMG.gun,-8,-11.2,36,22.5);
 }else{
  g.fillStyle='#eaf6ff';g.fillRect(0,-4,22,8);
  g.fillStyle='#62e8ff';g.fillRect(14,-2,8,4);
 }
 g.restore();
}

function drawSword(aimAng,swing,swingMax,side,evo=false,bBob=0,walkPhase=0){
 const handSide=Math.cos(aimAng)>=0?1:-1;
 const shX=handSide*10.5,shY=-10.5+bBob;
 const blLen=evo?44:37;
 let hx,hy,bladeAng,inStrike=false;
 if(swing>0){
  const prog=cl(1-swing/Math.max(.01,swingMax),0,1);
  let swingOff;
  if(prog<.16){
   const u=prog/.16;
   swingOff=-1.52*side*(.55+.45*u*u);
  }else if(prog<=.64){
   const u=(prog-.16)/.48,ease=1-Math.pow(1-u,3);
   swingOff=(-1.52+3.02*ease)*side;
   inStrike=true;
  }else{
   const u=(prog-.64)/.36,ease=u*u*(3-2*u);
   swingOff=(1.50-.55*ease)*side;
  }
  bladeAng=aimAng+swingOff;
  hx=shX*.32+Math.cos(bladeAng)*15.5;
  hy=-9+bBob+Math.sin(bladeAng)*10.5;
 }else{
  // Natural LoL one-handed combat carry at the side (helmet & chest 100% clear!)
  const sway=Math.sin(walkPhase)*1.6;
  hx=shX+handSide*7.5;
  hy=shY+3.2+sway;
  bladeAng=handSide>0?(-.68+Math.sin(walkPhase)*.08):(Math.PI+.68-Math.sin(walkPhase)*.08);
 }

 const drawBladeShape=(ang,alpha=1,ghost=false)=>{
  g.save();g.translate(hx,hy);g.rotate(ang);
  if(alpha<1)g.globalAlpha=alpha;
  if(ghost){
   g.globalCompositeOperation='lighter';
   const gg=g.createLinearGradient(6,0,blLen+10,0);
   gg.addColorStop(0,'rgba(255,190,64,0)');gg.addColorStop(.5,'rgba(255,216,105,.72)');gg.addColorStop(1,'rgba(255,252,224,.95)');
   g.fillStyle=gg;
   g.beginPath();g.moveTo(6,-5.5);g.lineTo(blLen,-4);g.lineTo(blLen+11,0);g.lineTo(blLen,4);g.lineTo(6,5.5);g.closePath();g.fill();
   g.restore();return;
  }
  // Radiant starlight aura along greatsword blade
  g.save();g.globalCompositeOperation='lighter';
  const bg=g.createLinearGradient(5,0,blLen+10,0);
  bg.addColorStop(0,'rgba(255,212,96,.14)');bg.addColorStop(.55,evo?'rgba(255,240,145,.68)':'rgba(255,196,82,.54)');bg.addColorStop(1,'rgba(255,255,224,.88)');
  g.fillStyle=bg;
  g.beginPath();g.moveTo(5,-6.2);g.lineTo(blLen,-4.6);g.lineTo(blLen+11,0);g.lineTo(blLen,4.6);g.lineTo(5,6.2);g.closePath();g.fill();
  g.restore();
  // Pommel & leather grip behind hand
  g.fillStyle='#5c2418';g.strokeStyle='#181422';g.lineWidth=1.3;
  g.beginPath();g.roundRect(-8.5,-2.1,12.5,4.2,2);g.fill();g.stroke();
  g.fillStyle='#ffcf5a';g.beginPath();g.arc(-8.5,0,2.8,0,TAU);g.fill();g.stroke();
  // Ornate winged gold crossguard
  g.fillStyle='#ffd260';
  g.beginPath();g.moveTo(3,-8.2);g.lineTo(7.4,-5.4);g.lineTo(7.4,5.4);g.lineTo(3,8.2);g.lineTo(1.8,5.6);g.lineTo(1.8,-5.6);g.closePath();g.fill();g.stroke();
  // Gleaming starlight greatsword blade
  const mg=g.createLinearGradient(6,-4,blLen+8,4);
  mg.addColorStop(0,'#fffbe0');mg.addColorStop(.48,evo?'#ffe46e':'#ffca58');mg.addColorStop(1,'#ff6e40');
  g.fillStyle=mg;g.strokeStyle='#241522';g.lineWidth=1.35;
  g.beginPath();g.moveTo(6.8,-3.7);g.lineTo(blLen-3,-3.2);g.lineTo(blLen+8,0);g.lineTo(blLen-3,3.2);g.lineTo(6.8,3.7);g.closePath();g.fill();g.stroke();
  g.fillStyle='#ffffffd4';
  g.beginPath();g.moveTo(9,-1.05);g.lineTo(blLen+2.5,0);g.lineTo(9,1.05);g.closePath();g.fill();
  g.restore();
 };

 g.save();
 // Articulated crimson-gold armored forearm from shoulder socket to gripping hand
 g.lineCap='round';
 g.strokeStyle='#18121f';g.lineWidth=7.6;
 g.beginPath();g.moveTo(shX,shY);g.lineTo(hx,hy);g.stroke();
 g.strokeStyle='#a82038';g.lineWidth=4.8;
 g.beginPath();g.moveTo(shX,shY);g.lineTo(hx,hy);g.stroke();
 g.strokeStyle='#ffd268';g.lineWidth=1.6;
 g.beginPath();g.moveTo(shX,shY-.8);g.lineTo(hx,hy-.8);g.stroke();

 // Motion-blur blade ghosts during fast cleave phase
 if(inStrike){
  drawBladeShape(bladeAng-.46*side,.26,true);
  drawBladeShape(bladeAng-.23*side,.48,true);
 }
 drawBladeShape(bladeAng,1,false);

 // Closed armored gauntlet fist gripping the hilt right over (hx, hy)!
 g.fillStyle='#d9324b';g.strokeStyle='#18121f';g.lineWidth=1.4;
 g.beginPath();g.arc(hx,hy,3.8,0,TAU);g.fill();g.stroke();
 g.fillStyle='#ffe084';
 g.beginPath();g.arc(hx+handSide*.9,hy-.9,1.5,0,TAU);g.fill();
 g.restore();
}

function drawStaff(aimAng,castT,evo=false,bBob=0,walkPhase=0){
 const handSide=Math.cos(aimAng)>=0?1:-1;
 const shX=handSide*10,shY=-10.5+bBob;
 const castP=castT>0?Math.sin(cl(castT/.35,0,1)*Math.PI):0;
 const hx=shX+handSide*(7+castP*5.5),hy=shY+2.2-castP*5+Math.sin(walkPhase)*1.4;
 const staffAng=handSide>0?(-1.15+castP*.42+Math.sin(walkPhase)*.06):(Math.PI+1.15-castP*.42-Math.sin(walkPhase)*.06);
 g.save();
 // Armored violet-gold forearm from shoulder to hand
 g.lineCap='round';
 g.strokeStyle='#181224';g.lineWidth=7.2;
 g.beginPath();g.moveTo(shX,shY);g.lineTo(hx,hy);g.stroke();
 g.strokeStyle='#6e30b8';g.lineWidth=4.4;
 g.beginPath();g.moveTo(shX,shY);g.lineTo(hx,hy);g.stroke();
 g.strokeStyle='#e8beff';g.lineWidth=1.4;
 g.beginPath();g.moveTo(shX,shY-.7);g.lineTo(hx,hy-.7);g.stroke();
 // Starlight Staff shaft + crescent head + floating glowing nebula crystal orb
 g.save();g.translate(hx,hy);g.rotate(staffAng);
 g.strokeStyle='#181224';g.lineWidth=5.6;
 g.beginPath();g.moveTo(-16,0);g.lineTo(24,0);g.stroke();
 g.strokeStyle='#ffd46a';g.lineWidth=3.0;
 g.beginPath();g.moveTo(-15,0);g.lineTo(23,0);g.stroke();
 // Crescent staff crown cradling orb
 g.strokeStyle='#ffe28a';g.lineWidth=2.6;
 g.beginPath();g.arc(28,0,7.5,Math.PI*.35,Math.PI*1.65);g.stroke();
 // Floating glowing nebula crystal orb at staff tip
 const orbR=(evo?6.8:5.4)+castP*2.6;
 g.save();g.globalCompositeOperation='lighter';
 const og=g.createRadialGradient(29,0,1,29,0,orbR*2.5);
 og.addColorStop(0,'#fff');og.addColorStop(.4,evo?'rgba(210,120,255,.9)':'rgba(216,142,255,.82)');og.addColorStop(1,'rgba(140,60,255,0)');
 g.fillStyle=og;g.beginPath();g.arc(29,0,orbR*2.5,0,TAU);g.fill();
 g.restore();
 g.fillStyle='#f4d4ff';g.strokeStyle='#7a32d6';g.lineWidth=1.2;
 g.beginPath();g.arc(29,0,orbR*.75,0,TAU);g.fill();g.stroke();
 // Orbiting arcane mini-ring around staff orb
 g.strokeStyle='rgba(255,226,138,.85)';g.lineWidth=1.2;
 g.beginPath();g.ellipse(29,0,orbR*1.45,orbR*.65,bgTime*3.5,0,TAU);g.stroke();
 g.restore();
 // Closed violet-gold gauntlet fist gripping the staff
 g.fillStyle='#8c42dc';g.strokeStyle='#181224';g.lineWidth=1.3;
 g.beginPath();g.arc(hx,hy,3.6,0,TAU);g.fill();g.stroke();
 g.fillStyle='#ffe28a';
 g.beginPath();g.arc(hx+handSide*.8,hy-.8,1.4,0,TAU);g.fill();
 g.restore();
}

function drawHero(){
 const isKnight=!!run.hero?.melee,isMage=!!run.hero?.mage;
 const hStyle=isKnight?'knight':isMage?'mage':'gunner';
 // Afterimages during dash
 for(const ai of run.afterimages){
  const a=ai.life/ai.max;
  g.save();g.translate(ai.x,ai.y);g.globalAlpha=a*.48;
  g.globalCompositeOperation='lighter';
  g.fillStyle=isKnight?'#ffcf66':isMage?'#d68eff':'#72f2ff';g.beginPath();g.ellipse(0,-4,18,22,0,0,TAU);g.fill();
  g.restore();
 }

 g.save();g.translate(run.x,run.y);
 const hr=g.createRadialGradient(0,0,6,0,0,46);
 hr.addColorStop(0,run.overdrive>0?'rgba(255,212,92,.44)':run.dashBoost>0?'rgba(110,248,255,.46)':isKnight?'rgba(255,196,88,.34)':isMage?'rgba(208,128,255,.36)':'rgba(110,235,255,.32)');
 hr.addColorStop(1,'rgba(110,235,255,0)');
 g.fillStyle=hr;g.beginPath();g.arc(0,0,46,0,TAU);g.fill();

 // Ground champion ring + aim chevron + dash cooldown ring
 g.save();g.translate(0,17);g.scale(1,.58);
 g.strokeStyle=isKnight?'rgba(255,204,102,.34)':isMage?'rgba(214,142,255,.36)':'rgba(120,238,255,.3)';g.lineWidth=2;g.beginPath();g.arc(0,0,24,0,TAU);g.stroke();
 if(run.dashCd>0){
  const pct=1-run.dashCd/run.dashMaxCd;
  g.strokeStyle='rgba(255,218,108,.65)';g.lineWidth=2.5;
  g.beginPath();g.arc(0,0,28,-Math.PI/2,-Math.PI/2+TAU*pct);g.stroke();
 }
 g.rotate(run.aimAng);
 g.strokeStyle=run.overdrive>0?'#ffda6b':isKnight?'rgba(255,208,104,.85)':isMage?'rgba(222,154,255,.88)':'rgba(110,242,255,.78)';g.lineWidth=2.8;g.lineCap='round';
 g.beginPath();g.arc(0,0,24,-.48,.48);g.stroke();
 g.fillStyle='#fff6d4';g.beginPath();g.arc(29,0,2.8,0,TAU);g.fill();
 g.restore();

 if(run.invuln>0&&run.dashTime<=0&&Math.floor(run.time*18)%2===0)g.globalAlpha=.52;
 g.fillStyle='rgba(0,0,0,.46)';g.beginPath();g.ellipse(0,18,16,6,0,0,TAU);g.fill();

 const facingBack=Math.sin(run.bodyAng)<-.35;
 const wpnAng=isKnight&&run.swordSwing>0?run.swordAng:run.aimAng;
 const wpnBehind=Math.sin(wpnAng)<-.62;
 const bBob=run.walkBlend>.05?-Math.abs(Math.sin(run.walkPhase))*3.2:Math.sin(run.time*3.2)*1.6;
 const swingProg=run.swordSwing>0?cl(1-run.swordSwing/Math.max(.01,run.swordMax),0,1):0;
 const swingLean=isKnight&&run.swordSwing>0?Math.sin(swingProg*Math.PI)*.14*run.swordSide:0;
 const lean=cl(run.vx*.0006,-.12,.12)+swingLean;
 const drawWpn=()=>isKnight?drawSword(wpnAng,run.swordSwing,run.swordMax,run.swordSide,wpLv('slash')>=6,bBob,run.walkPhase):isMage?drawStaff(run.aimAng,run.staffCast,wpLv('orb')>=6,bBob,run.walkPhase):drawGun(run.aimAng,run.gunRecoil);

 // Cape behind body (drawn in world space!)
 if(!facingBack){g.save();g.translate(-run.x,-run.y);drawCape(run.cape,run.hero);g.restore();}

 // Articulated legs
 drawLegs(run.walkPhase,run.walkBlend,run.moveAng,hStyle);

 // Weapon behind torso if aiming straight upward
 if(wpnBehind)drawWpn();

 // Painted torso + helmet (down / side mirrored / up)
 const bD=isKnight?IMG.knightD:isMage?IMG.mageD:IMG.bodyD;
 const bR=isKnight?IMG.knightR:isMage?IMG.mageR:IMG.bodyR;
 const bU=isKnight?IMG.knightU:isMage?IMG.mageU:IMG.bodyU;
 let bodyImg=bD,flip=1;
 if(Math.abs(Math.cos(run.bodyAng))>.64){bodyImg=bR;flip=Math.cos(run.bodyAng)<0?-1:1}
 else if(facingBack){bodyImg=bU;flip=1}
 if(!okImg(bodyImg))bodyImg=IMG.hero;
 g.save();g.translate(0,bBob);g.rotate(lean);g.scale(flip,1);
 if(okImg(bodyImg)){
  g.drawImage(bodyImg,-23,-38,46,46);
  if(run.flash>0){g.globalCompositeOperation='lighter';g.globalAlpha=.65;g.drawImage(bodyImg,-23,-38,46,46)}
 }else{
  g.fillStyle='#ffd868';g.beginPath();g.arc(0,-14,14,0,TAU);g.fill();
 }
 g.restore();

 if(facingBack){g.save();g.translate(-run.x,-run.y);drawCape(run.cape,run.hero);g.restore();}
 if(!wpnBehind)drawWpn();

 // Supernova persistent aura ring
 if(wpLv('shield')>=6){
  g.save();g.globalCompositeOperation='lighter';
  g.strokeStyle='rgba(255,198,255,.34)';g.lineWidth=3.5;g.setLineDash([14,8]);
  g.rotate(run.time*1.4);g.beginPath();g.arc(0,0,118,0,TAU);g.stroke();
  g.restore();
 }
 g.restore();

 // Crisp directional muzzle flashes at barrel tip
 for(const mf of run.muzzleFlashes){
  const a=mf.life/mf.max;
  g.save();g.translate(mf.x,mf.y);g.rotate(mf.a);g.globalCompositeOperation='lighter';g.globalAlpha=a;
  g.fillStyle=mf.col;
  g.beginPath();g.moveTo(-2,0);g.lineTo(14*a+4,6*a+2);g.lineTo(24*a+6,0);g.lineTo(14*a+4,-6*a-2);g.closePath();g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(0,0,6*a+2,0,TAU);g.fill();
  g.restore();
 }

 // Hero mini HP bar
 {
  const bw=46,pct=cl(run.hp/run.maxHp,0,1);
  g.fillStyle='#080e22e0';g.strokeStyle='#ffffff33';g.lineWidth=1;
  g.beginPath();g.roundRect(run.x-bw/2,run.y+24,bw,6,3);g.fill();g.stroke();
  g.fillStyle=pct>.4?'#62f5b4':'#ff5c8a';
  if(pct>0){g.beginPath();g.roundRect(run.x-bw/2+1,run.y+25,(bw-2)*pct,4,2);g.fill()}
 }
}

function drawTitlePreview(){
 const stIdx=d.stage||0,st=STAGES[stIdx]||STAGES[0];
 const heroDef=HEROES[d.hero||0]||HEROES[0],isKnight=!!heroDef.melee,isMage=!!heroDef.mage;
 const hStyle=isKnight?'knight':isMage?'mage':'gunner';
 const themeImg=IMG.themes[stIdx];
 const topH=Math.max(330,H*.48);

 // Cinematic stage theme panorama backdrop (cover fit + slow atmospheric pan!)
 if(okImg(themeImg)){
  g.fillStyle=st.bg2||'#070a18';g.fillRect(0,0,W,H);
  const iw=themeImg.naturalWidth,ih=themeImg.naturalHeight;
  const sc=Math.max((W+36)/iw,(topH+24)/ih);
  const dw=iw*sc,dh=ih*sc;
  const panX=Math.sin(bgTime*.22)*14,panY=Math.cos(bgTime*.16)*6;
  const dx=(W-dw)*.5+panX,dy=Math.min(0,(topH-dh)*.42)+panY;
  g.drawImage(themeImg,dx,dy,dw,dh);
  const vig=g.createLinearGradient(0,0,0,topH+80);
  vig.addColorStop(0,'rgba(6,9,22,.36)');
  vig.addColorStop(.18,'rgba(6,9,22,0)');
  vig.addColorStop(.68,'rgba(6,9,22,.14)');
  vig.addColorStop(.92,'rgba(7,10,24,.88)');
  vig.addColorStop(1,'rgba(7,10,24,1)');
  g.fillStyle=vig;g.fillRect(0,0,W,topH+80);
  // Live animated stage weather over the cinematic panorama
  g.save();g.beginPath();g.rect(0,0,W,topH+30);g.clip();
  const wCount=stIdx===1?38:stIdx===2?34:28;
  for(let i=0;i<wCount;i++){
   const seed=i*97.3+stIdx*31;
   let wx,wy;
   if(stIdx===1){
    wx=((seed*37-bgTime*(42+(i%3)*18))%(W+40)+W+40)%(W+40)-20;
    wy=((seed*53+bgTime*(54+(i%4)*16))%(topH+40)+topH+40)%(topH+40)-20;
    g.fillStyle='rgba(220,250,255,'+(.38+(i%4)*.15)+')';
    g.beginPath();g.arc(wx,wy,1.4+(i%3)*.9,0,TAU);g.fill();
   }else if(stIdx===2){
    wx=((seed*41+Math.sin(bgTime*2+i)*18)%(W+20)+W+20)%(W+20)-10;
    wy=((seed*61-bgTime*(46+(i%4)*15))%(topH+40)+topH+40)%(topH+40)-20;
    g.fillStyle=i%2?'rgba(255,198,82,.82)':'rgba(255,102,38,.78)';
    g.beginPath();g.arc(wx,wy,1.3+(i%3)*.85,0,TAU);g.fill();
   }else{
    wx=((seed*43+bgTime*(stIdx===4?-12:10))%(W+20)+W+20)%(W+20)-10;
    wy=((seed*59+Math.sin(bgTime*1.6+i)*14)%(topH+20)+topH+20)%(topH+20)-10;
    const tw=.35+.55*Math.abs(Math.sin(bgTime*2.4+i));
    g.fillStyle=stIdx===4?'rgba(255,120,185,'+tw+')':stIdx===3?'rgba(220,165,255,'+tw+')':'rgba(180,242,255,'+tw+')';
    g.beginPath();g.arc(wx,wy,1.1+(i%3)*.7,0,TAU);g.fill();
   }
  }
  g.restore();
 }else{
  drawGrid(bgTime*22,bgTime*12,st,stIdx);
 }

 // Center hero showcase in the unobstructed top preview area
 const cx=W*.5,cy=Math.min(220,Math.max(150,H*.236));
 const sc=Math.min(1.58,Math.max(1.24,W/270));

 const smSpr=IMG.smobs[stIdx];
 if(okImg(smSpr)){
  g.save();g.translate(cx+W*.33,cy-4+Math.sin(bgTime*2.8)*6);g.scale(-1,1);g.globalAlpha=.86;
  g.drawImage(smSpr,-24,-24,48,48);g.restore();
 }
 const fbSpr=IMG[st.finalSpr];
 if(okImg(fbSpr)){
  g.save();g.translate(cx-W*.33,cy-10+Math.sin(bgTime*1.9)*5);g.globalAlpha=.56;
  g.drawImage(fbSpr,-46,-46,92,92);g.restore();
 }

 g.save();g.translate(cx,cy);g.scale(sc,sc);
 const ag=g.createRadialGradient(0,6,6,0,6,56);
 ag.addColorStop(0,isKnight?'rgba(255,196,88,.42)':isMage?'rgba(214,136,255,.44)':'rgba(110,238,255,.38)');ag.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=ag;g.beginPath();g.arc(0,6,56,0,TAU);g.fill();
 g.save();g.translate(0,18);g.scale(1,.52);
 g.strokeStyle=heroDef.col+'aa';g.lineWidth=2.4;g.beginPath();g.arc(0,0,30,0,TAU);g.stroke();
 g.rotate(bgTime*.9);g.setLineDash([10,8]);g.strokeStyle='#fff5';g.beginPath();g.arc(0,0,36,0,TAU);g.stroke();
 g.restore();
 g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.ellipse(0,18,17,6.5,0,0,TAU);g.fill();

 const pCape=Array.from({length:5},(_,i)=>({x:-4-i*3.2+Math.sin(bgTime*4.2-i*.9)*(2+i*1.1),y:-7+i*5.2}));
 drawCape(pCape,heroDef);
 drawLegs(bgTime*3.6,.22,.15,hStyle);

 const cyc=bgTime%1.9;
 const aimA=-.10+Math.sin(bgTime*1.5)*.14;
 const bBob=Math.sin(bgTime*3.2)*1.8;
 const swDur=.34;
 const swing=isKnight&&cyc<swDur?(swDur-cyc):0;
 const swProg=swing>0?cl(1-swing/swDur,0,1):0;
 const swLean=swing>0?Math.sin(swProg*Math.PI)*.14:0;
 const bodyImg=isKnight?IMG.knightR:isMage?IMG.mageR:IMG.bodyR;
 g.save();g.translate(0,bBob);g.rotate(swLean);
 if(okImg(bodyImg))g.drawImage(bodyImg,-23,-38,46,46);
 g.restore();

 if(isKnight){
  drawSword(aimA,swing,swDur,1,false,bBob,bgTime*3.6);
  if(cyc>.06&&cyc<.38){
   const a=1-(cyc-.06)/.32;
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a*.92;
   g.strokeStyle='#ffcf66';g.lineWidth=11*a+3;g.lineCap='round';
   g.beginPath();g.arc(8,-6,52,aimA-.95,aimA+.95);g.stroke();
   g.strokeStyle='#fffbe0';g.lineWidth=4*a+1;
   g.beginPath();g.arc(8,-6,54,aimA-.8,aimA+.8);g.stroke();
   g.restore();
  }
 }else if(isMage){
  const ct=cyc<.35?(.35-cyc):0;
  drawStaff(aimA,ct,false,bBob,bgTime*3.6);
  if(cyc<.65){
   const ox=36+cyc*105,oy=-18+Math.sin(cyc*9)*9;
   g.save();g.globalCompositeOperation='lighter';
   const og=g.createRadialGradient(ox,oy,2,ox,oy,18);
   og.addColorStop(0,'#fff');og.addColorStop(.45,'rgba(216,132,255,.9)');og.addColorStop(1,'rgba(140,52,255,0)');
   g.fillStyle=og;g.beginPath();g.arc(ox,oy,18,0,TAU);g.fill();
   g.strokeStyle='rgba(255,224,140,.8)';g.lineWidth=1.4;
   g.beginPath();g.ellipse(ox,oy,12,5,bgTime*5,0,TAU);g.stroke();
   g.restore();
  }
 }else{
  const rec=cyc<.18?(1-cyc/.18):0;
  drawGun(aimA,rec);
  if(cyc<.38){
   const dpx=28+cyc*175;
   g.save();g.globalCompositeOperation='lighter';g.translate(Math.cos(aimA)*dpx,-6+Math.sin(aimA)*dpx);g.rotate(aimA);
   g.fillStyle='#8cf8ff';g.beginPath();g.ellipse(-4,0,15,4.2,0,0,TAU);g.fill();
   g.fillStyle='#fff';g.beginPath();g.ellipse(2,0,6,2,0,0,TAU);g.fill();
   g.restore();
  }
 }
 g.restore();
}

function drawOffscreenPointer(tx,ty,col,labelTxt){
 const dx=tx-run.x,dy=ty-run.y;
 if(Math.abs(dx)<W*.46&&Math.abs(dy)<H*.44)return;
 const a=Math.atan2(dy,dx),pad=26;
 const sx=cl(W/2+Math.cos(a)*(W/2-pad),pad,W-pad);
 const sy=cl(H/2+Math.sin(a)*(H/2-pad-40),92,H-78);
 g.save();g.translate(sx,sy);g.rotate(a);
 g.fillStyle=col;g.strokeStyle='#0c1024';g.lineWidth=1.5;
 g.beginPath();g.moveTo(11,0);g.lineTo(-7,7);g.lineTo(-4,0);g.lineTo(-7,-7);g.closePath();g.fill();g.stroke();
 g.restore();
 if(labelTxt){g.font='800 9px system-ui';g.textAlign='center';g.fillStyle=col;g.fillText(labelTxt,sx,sy+15)}
}

// Skin the existing illustrations on a small shared joint grid, without pixel readback.
function bossPose(e,spr){
 const frame=Math.floor(run.time*30);
 if(e.poseFrame===frame)return e.pose;
 e.poseFrame=frame;
 const n=6,size=e.final?288:160,pad=size/8;
 if(!e.pose){
  e.pose=document.createElement('canvas');e.pose.width=e.pose.height=size+2*pad;
 }
 const ctx=e.pose.getContext('2d');
 ctx.clearRect(0,0,e.pose.width,e.pose.height);
 const t=e.animT||0,id=e.spr;
 const wind=e.castT>0?1-e.castT/e.castMax:e.aiState===1?cl(1-e.aiTimer/.35,0,1):cl(1-e.shoot/.38,0,1);
 const release=cl(e.castAnim/.28,0,1),strike=Math.sin(Math.PI*Math.sqrt(1-release));
 const reach=e.castT>0?-wind*.8:strike-wind*.8+(e.aiState===2?.6:0);
 const gait=Math.sin(t)*cl(Math.hypot(e.vx,e.vy)/e.spd,0,1);
 const nodes=[];
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const x=i/n-.5,y=j/n,s=Math.sign(x),outer=Math.abs(x)*2;
  const top=cl((.65-y)*2,0,1),foot=cl((y-.65)*3,0,1);
  let u=x,v=y;
  // Shoulder recoil, aim and weight transfer share the same attack clock.
  u+=top*(.035*reach-.018*cl(e.hit/.1,0,1));
  v+=top*(.036*wind-.028*strike+.024*Math.sin(e.ang??0)*reach);
  if(!e.hover){
   u+=foot*s*gait*.052;
   v-=foot*Math.max(0,s*gait)*.065;
  }
  if(id==='boss2'){
   // The staff rises ahead of the trailing robes.
   u+=foot*.047*Math.sin(t*1.4-y*5);
   v-=Math.max(0,-x*2)*(.09*wind-.07*strike+.026*Math.sin(t));
  }else if(id==='fboss4'){
   const a=Math.atan2(y-.5,x),r=Math.hypot(x,y-.5);
   const curl=r*(.15*Math.sin(t*1.65+a*3-r*6)+.12*reach);
   u+=Math.sin(a)*curl;v-=Math.cos(a)*curl;
  }else if(id==='fboss3'){
   const neck=t*1.25+x*8;
   u+=top*.042*Math.sin(neck);
   v+=top*(.046*Math.cos(neck)+.065*reach);
  }else if(id==='boss4'||id==='fboss2'||id==='fboss5'){
   const wing=outer*top,beat=Math.sin(t*(id==='fboss2'?1.6:1.15)-outer*.9);
   v+=wing*(beat*.095+.066*reach);
   u+=wing*s*(.036*beat-.05*wind);
   u+=foot*.045*Math.sin(t*1.45-y*4);
   if(id==='fboss5')v+=outer*.038*Math.sin(t*1.15-y*5);
  }else{
   const arm=outer*Math.sin(Math.PI*y);
   const swing=e.hover?Math.sin(t+s):gait*s;
   u+=arm*(.04*swing+.064*reach);
   v+=arm*(.042*swing+.082*reach);
   if(id==='fboss1')v+=top*outer*.048*Math.cos(t*1.4);
  }
  nodes.push([pad+(u+.5)*size,pad+v*size])
 }
 // Map each source triangle to its posed vertices. Overlap edges by a subpixel.
 const h=size/n;
 function patch(a,b,c,i,j,sign){
  const ax=(b[0]-a[0])*sign/h,ay=(b[1]-a[1])*sign/h;
  const bx=(c[0]-a[0])*sign/h,by=(c[1]-a[1])*sign/h;
  ctx.save();ctx.setTransform(ax,ay,bx,by,a[0],a[1]);
  ctx.beginPath();ctx.moveTo(-sign,-sign);ctx.lineTo(sign*(h+2),-sign);ctx.lineTo(-sign,sign*(h+2));ctx.closePath();ctx.clip();
  ctx.drawImage(spr,-i*h,-j*h,size,size);ctx.restore()
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=j*(n+1)+i,b=a+1,c=a+n+1;
  patch(nodes[a],nodes[b],nodes[c],i,j,1);
  patch(nodes[c+1],nodes[c],nodes[b],i+1,j+1,-1)
 }
 return e.pose
}
function draw(){
 if(!cv)return;
 if(!run){drawTitlePreview();return}
 const sx=run.shake>0?(rnd(2)-1)*run.shake*18:0,sy=run.shake>0?(rnd(2)-1)*run.shake*18:0;
 const camX=run.x-W/2+sx,camY=run.y-H/2+sy;
 bgTime=run.time;
 drawGrid(camX,camY,run.st,run.stage);
 g.save();g.translate(-camX,-camY);

 // Map Hazards
 for(const hz of run.hazards){
  g.save();
  if(hz.kind==='frost'){
   const a=Math.min(1,hz.life/1.2)*.8;
   const fg=g.createRadialGradient(hz.x,hz.y,8,hz.x,hz.y,hz.r);
   fg.addColorStop(0,'rgba(110,224,255,'+(a*.38)+')');fg.addColorStop(.8,'rgba(64,170,235,'+(a*.2)+')');fg.addColorStop(1,'rgba(80,200,255,0)');
   g.fillStyle=fg;g.beginPath();g.arc(hz.x,hz.y,hz.r,0,TAU);g.fill();
   g.strokeStyle='rgba(170,244,255,'+(a*.7)+')';g.lineWidth=2;g.setLineDash([7,6]);g.beginPath();g.arc(hz.x,hz.y,hz.r-2,0,TAU);g.stroke();
  }else if(hz.kind==='lava'){
   const p=hz.warn>0?1-hz.warn/1.35:1;
   g.fillStyle=hz.warn>0?'rgba(255,88,36,'+(.14+p*.28)+')':'rgba(255,120,40,'+(hz.life*.45)+')';
   g.beginPath();g.arc(hz.x,hz.y,hz.r*(hz.warn>0?p:1),0,TAU);g.fill();
   g.strokeStyle=hz.warn>0?'rgba(255,140,80,.85)':'rgba(255,220,120,'+hz.life+')';g.lineWidth=2.4;
   g.beginPath();g.arc(hz.x,hz.y,hz.r,0,TAU);g.stroke();
  }else if(hz.kind==='gravity'){
   const a=Math.min(1,hz.life);
   const gg=g.createRadialGradient(hz.x,hz.y,6,hz.x,hz.y,hz.r);
   gg.addColorStop(0,'rgba(10,0,28,'+(a*.9)+')');gg.addColorStop(.35,'rgba(130,52,220,'+(a*.42)+')');gg.addColorStop(1,'rgba(110,40,220,0)');
   g.fillStyle=gg;g.beginPath();g.arc(hz.x,hz.y,hz.r,0,TAU);g.fill();
   g.strokeStyle='rgba(205,125,255,'+(a*.65)+')';g.lineWidth=2;g.translate(hz.x,hz.y);g.rotate(run.time*2.6);
   g.setLineDash([12,10]);g.beginPath();g.arc(0,0,hz.r*.55,0,TAU);g.stroke();
  }
  g.restore();
 }

 // Final Boss circular arena barrier
 if(run.arena){
  g.save();
  g.strokeStyle='rgba(255,78,136,'+(.65+.25*Math.sin(run.time*4))+')';g.lineWidth=6;
  g.beginPath();g.arc(run.arena.x,run.arena.y,run.arena.r,0,TAU);g.stroke();
  g.strokeStyle='rgba(255,212,120,.5)';g.lineWidth=2;g.setLineDash([14,10]);
  g.beginPath();g.arc(run.arena.x,run.arena.y,run.arena.r-8,0,TAU);g.stroke();
  g.restore();
 }

 // LoL-style Filling Telegraphs (slam / cone breath / laser beam / rush lane)
 for(const tg of run.telegraphs){
  const p=cl(1-tg.life/tg.max,0,1);
  const col=tg.col||'#ff5288';
  g.save();
  if(tg.kind==='slam'){
   g.fillStyle='rgba(255,58,92,'+(.10+p*.18)+')';g.beginPath();g.arc(tg.x,tg.y,tg.r,0,TAU);g.fill();
   g.fillStyle='rgba(255,96,120,'+(.18+p*.34)+')';g.beginPath();g.arc(tg.x,tg.y,tg.r*p,0,TAU);g.fill();
   g.strokeStyle=col;g.lineWidth=2.6;g.beginPath();g.arc(tg.x,tg.y,tg.r,0,TAU);g.stroke();
   g.strokeStyle='#ffe4a8cc';g.lineWidth=1.6;g.beginPath();g.arc(tg.x,tg.y,tg.r*p,0,TAU);g.stroke();
   g.strokeStyle='#ffffff66';g.lineWidth=1.2;g.beginPath();g.moveTo(tg.x-7,tg.y);g.lineTo(tg.x+7,tg.y);g.moveTo(tg.x,tg.y-7);g.lineTo(tg.x,tg.y+7);g.stroke();
  }else if(tg.kind==='cone'){
   const half=tg.span*.5,a0=tg.ang-half,a1=tg.ang+half;
   g.translate(tg.x,tg.y);
   g.fillStyle='rgba(255,48,96,.13)';
   g.beginPath();g.moveTo(0,0);g.arc(0,0,tg.r,a0,a1);g.closePath();g.fill();
   g.fillStyle='rgba(255,86,126,'+(.18+p*.36)+')';
   g.beginPath();g.moveTo(0,0);g.arc(0,0,tg.r*p,a0,a1);g.closePath();g.fill();
   g.strokeStyle=col;g.lineWidth=2.4;
   g.beginPath();g.moveTo(0,0);g.arc(0,0,tg.r,a0,a1);g.closePath();g.stroke();
   g.strokeStyle='#fff0b4cc';g.lineWidth=2;
   g.beginPath();g.arc(0,0,tg.r*p,a0,a1);g.stroke();
  }else if(tg.kind==='beam'){
   g.translate(tg.x,tg.y);g.rotate(tg.ang);
   g.fillStyle='rgba(255,44,104,.14)';g.fillRect(0,-tg.w/2,tg.len,tg.w);
   const fw=tg.w*p;
   g.fillStyle='rgba(255,104,148,'+(.22+p*.38)+')';g.fillRect(0,-fw/2,tg.len,fw);
   g.strokeStyle=col;g.lineWidth=2.2;g.strokeRect(0,-tg.w/2,tg.len,tg.w);
   g.strokeStyle='#fff5c8cc';g.lineWidth=1.5;
   g.beginPath();g.moveTo(0,0);g.lineTo(tg.len,0);g.stroke();
  }else if(tg.kind==='lane'){
   g.translate(tg.x,tg.y);g.rotate(tg.ang);g.globalAlpha=1-p;
   g.fillStyle='rgba(255,78,118,.14)';g.fillRect(-420,-tg.w/2,840,tg.w);
   g.strokeStyle='#ff6b92';g.lineWidth=2.2;g.setLineDash([14,10]);
   g.beginPath();g.moveTo(-420,-tg.w/2);g.lineTo(420,-tg.w/2);g.moveTo(-420,tg.w/2);g.lineTo(420,tg.w/2);g.stroke();
  }
  g.restore();
 }
 // Swirling Black Hole / Gravity Rift Vortexes (Mage Evo & Ult)
 for(const v of run.vortexes){
  const a=Math.min(1,v.life/.55);
  g.save();g.translate(v.x,v.y);g.globalAlpha=a;
  const vg=g.createRadialGradient(0,0,6,0,0,v.r);
  vg.addColorStop(0,'rgba(12,2,26,.95)');
  vg.addColorStop(.32,'rgba(148,54,242,.52)');
  vg.addColorStop(.72,'rgba(196,96,255,.22)');
  vg.addColorStop(1,'rgba(140,50,240,0)');
  g.fillStyle=vg;g.beginPath();g.arc(0,0,v.r,0,TAU);g.fill();
  g.save();g.globalCompositeOperation='lighter';
  g.rotate(run.time*(v.ult?4.2:3.1));
  for(let k=0;k<3;k++){
   g.rotate(TAU/3);
   g.strokeStyle=v.ult?'rgba(255,214,255,.72)':'rgba(218,142,255,.62)';g.lineWidth=v.ult?3.6:2.4;
   g.beginPath();g.arc(0,0,v.r*(.32+k*.22),0,Math.PI*1.15);g.stroke();
  }
  g.restore();
  g.fillStyle='#090214';g.strokeStyle='#f2c4ff';g.lineWidth=2;
  g.beginPath();g.arc(0,0,v.ult?24:14,0,TAU);g.fill();g.stroke();
  g.restore();
 }

 // Molten meteor craters
 for(const p of run.pools){
  const a=Math.min(1,p.life/p.max*2.2);
  g.save();g.globalCompositeOperation='lighter';
  const gr=g.createRadialGradient(p.x,p.y,4,p.x,p.y,p.r);
  gr.addColorStop(0,p.evo?'rgba(180,248,255,'+(a*.55)+')':'rgba(255,232,125,'+(a*.55)+')');
  gr.addColorStop(.5,p.evo?'rgba(62,158,255,'+(a*.38)+')':'rgba(255,108,38,'+(a*.38)+')');
  gr.addColorStop(1,'rgba(255,50,10,0)');
  g.fillStyle=gr;g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.fill();
  g.strokeStyle=p.evo?'rgba(160,240,255,'+(a*.48)+')':'rgba(255,190,90,'+(a*.42)+')';g.lineWidth=2;g.setLineDash([8,6]);
  g.beginPath();g.arc(p.x,p.y,p.r*.82,0,TAU);g.stroke();g.restore();
 }
 // Shockwave pulses
 for(const p of run.pulses){
  const a=p.life/p.max;
  g.save();g.globalCompositeOperation='lighter';
  g.strokeStyle=p.evo?'rgba(255,224,132,'+(a*.92)+')':'rgba(255,156,245,'+(a*.9)+')';g.lineWidth=4+a*6;
  g.beginPath();g.arc(p.x,p.y,p.r,0,TAU);g.stroke();
  g.strokeStyle='rgba(125,244,255,'+(a*.55)+')';g.lineWidth=2;
  g.beginPath();g.arc(p.x,p.y,Math.max(4,p.r-9),0,TAU);g.stroke();g.restore();
 }
 // Meteor warnings + blazing streaks
 for(const m of run.meteors){
  const p=1-m.t/m.max;
  g.strokeStyle=m.evo?'rgba(120,232,255,'+(.4+p*.6)+')':'rgba(255,140,66,'+(.38+p*.6)+')';g.lineWidth=2.2;
  g.beginPath();g.arc(m.tx,m.ty,m.r,0,TAU);g.stroke();
  g.fillStyle=m.evo?'rgba(80,190,255,'+(p*.26)+')':'rgba(255,110,36,'+(p*.26)+')';g.beginPath();g.arc(m.tx,m.ty,m.r*p,0,TAU);g.fill();
  const dy=(1-p)*240,mx=m.tx+dy*.38,my=m.ty-dy;
  g.save();g.globalCompositeOperation='lighter';
  const tg=g.createLinearGradient(mx,my,mx+38,my-72);
  tg.addColorStop(0,m.evo?'rgba(210,252,255,.95)':'rgba(255,235,155,.95)');tg.addColorStop(1,'rgba(255,90,20,0)');
  g.strokeStyle=tg;g.lineWidth=m.evo?18:14;g.lineCap='round';
  g.beginPath();g.moveTo(mx,my);g.lineTo(mx+38,my-72);g.stroke();
  g.fillStyle='#fff6c2';g.beginPath();g.arc(mx,my,m.evo?14:10+p*4,0,TAU);g.fill();g.restore();
 }
 // Supply crystals
 for(const cr of run.crates){
  const bob=Math.sin(run.time*3.8+cr.x)*2.5;
  g.save();g.translate(cr.x,cr.y+bob);
  g.fillStyle='rgba(0,0,0,.42)';g.beginPath();g.ellipse(0,16-bob,14,5,0,0,TAU);g.fill();
  g.fillStyle=cr.hit>0?'#fff':'#ffd76a';g.strokeStyle='#22160c';g.lineWidth=2;
  g.beginPath();g.moveTo(0,-17);g.lineTo(13,-4);g.lineTo(8,12);g.lineTo(-8,12);g.lineTo(-13,-4);g.closePath();g.fill();g.stroke();
  g.fillStyle='#fff8d2';g.beginPath();g.moveTo(0,-13);g.lineTo(7,-4);g.lineTo(0,2);g.lineTo(-7,-4);g.closePath();g.fill();
  const pct=cl(cr.hp/cr.maxHp,0,1);
  if(pct<1){g.fillStyle='#090d1f';g.fillRect(-13,18,26,4);g.fillStyle='#ffe270';g.fillRect(-12,19,24*pct,2)}
  g.restore();
 }
 // XP crystals
 for(const m of run.gems){
  g.save();g.translate(m.x,m.y+Math.sin(run.time*5+m.x*.05)*1.5);
  const s=m.v>=4?10.5:m.v===3?9.5:m.v===2?7.8:6.2;
  g.globalCompositeOperation='lighter';
  const gg=g.createRadialGradient(0,0,1,0,0,s*1.6);
  gg.addColorStop(0,m.col+'99');gg.addColorStop(1,m.col+'00');
  g.fillStyle=gg;g.beginPath();g.arc(0,0,s*1.6,0,TAU);g.fill();
  g.globalCompositeOperation='source-over';
  g.fillStyle=m.col;g.strokeStyle='#0d1228';g.lineWidth=1.2;
  g.beginPath();g.moveTo(0,-s);g.lineTo(s*.72,0);g.lineTo(0,s);g.lineTo(-s*.72,0);g.closePath();g.fill();g.stroke();
  g.fillStyle='#ffffffcc';g.beginPath();g.moveTo(0,-s*.72);g.lineTo(s*.36,-s*.1);g.lineTo(0,s*.1);g.lineTo(-s*.36,-s*.1);g.closePath();g.fill();
  g.restore();
 }
 // Pickups (incl. golden Treasure Chest!)
 for(const p of run.pickups){
  const pulse=1+.14*Math.sin(run.time*7);
  g.save();g.translate(p.x,p.y);g.scale(pulse,pulse);
  if(p.k==='chest'){
   const pg=g.createRadialGradient(0,0,4,0,0,28);pg.addColorStop(0,'rgba(255,222,110,.9)');pg.addColorStop(1,'rgba(255,170,40,0)');
   g.fillStyle=pg;g.beginPath();g.arc(0,0,28,0,TAU);g.fill();
   g.fillStyle='#8c4c1c';g.strokeStyle='#ffd972';g.lineWidth=2.2;
   g.beginPath();g.roundRect(-14,-10,28,20,4);g.fill();g.stroke();
   g.fillStyle='#ffd972';g.fillRect(-14,-2,28,3.5);g.fillRect(-3,-4,6,8);
   g.restore();continue;
  }
  const col=p.k==='magnet'?'#61e7ff':p.k==='heal'?'#ff789f':p.k==='overdrive'?'#ffaa48':'#ffd459';
  const pg=g.createRadialGradient(0,0,2,0,0,19);pg.addColorStop(0,col+'aa');pg.addColorStop(1,col+'00');
  g.fillStyle=pg;g.beginPath();g.arc(0,0,19,0,TAU);g.fill();
  g.fillStyle=col;g.strokeStyle='#fff';g.lineWidth=1.6;
  g.beginPath();g.arc(0,0,11.5,0,TAU);g.fill();g.stroke();
  g.fillStyle='#0a1228';g.font='900 12px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.fillText(p.k==='magnet'?'U':p.k==='heal'?'+':p.k==='overdrive'?'»':'★',0,1);g.restore();
 }

 // Enemies & Bosses (with telegraphs!)
 const bossDrawSz=e=>e.final?e.r*(e.p2?3.95:3.7):e.r*3.05;
 const drawEnt=e=>{
  const cullPad=e.final?210:90;
  if(Math.abs(e.x-run.x)>W*.55+cullPad||Math.abs(e.y-run.y)>H*.55+cullPad)return;
  const spr=e.boss?IMG[e.spr]:e.kind===6?IMG.smobs[e.smob>=0?e.smob:run.stage]:IMG.enemies[e.kind];
  const drawSz=e.boss?bossDrawSz(e):e.mini?e.r*2.4:e.kind===6?e.r*(e.smob===1?2.8:3.1):e.kind===2?e.r*2.65:e.r*2.95;

  // Boss charge afterimages in world space
  if(e.boss&&e.ghosts?.length&&okImg(spr)){
   for(const gh of e.ghosts){
    const ga=gh.life/gh.max;
    const gfx=(gh.faceX??1)>=0?1:-1;
    g.save();g.translate(gh.x,gh.y);g.globalAlpha=ga*.34;g.globalCompositeOperation='lighter';
    g.rotate(gh.tilt||0);g.scale(gfx,1);
    g.drawImage(spr,-drawSz/2,-drawSz*.54,drawSz,drawSz);
    g.restore();
   }
  }
  // Void Reaper phase-blink destination telegraph in world space
  if(e.kind===6&&e.smob===4&&e.aiState===1){
   const p=1-cl(e.aiTimer/.55,0,1);
   g.save();
   g.strokeStyle='rgba(255,76,148,'+(.35+p*.55)+')';g.lineWidth=2;g.setLineDash([6,5]);
   g.beginPath();g.moveTo(e.x,e.y);g.lineTo(e.blinkX,e.blinkY);g.stroke();
   g.fillStyle='rgba(255,58,136,'+(.14+p*.25)+')';g.beginPath();g.arc(e.blinkX,e.blinkY,22*(1-p*.3),0,TAU);g.fill();
   g.strokeStyle='#ff6aa8';g.beginPath();g.arc(e.blinkX,e.blinkY,24,0,TAU);g.stroke();
   g.restore();
  }

  g.save();g.translate(e.x,e.y);
  // Charger / Magma Imp / Boss dash telegraph line
  if(e.aiState===1&&(e.kind===1||(e.kind===6&&e.smob===2)||e.boss)){
   g.save();g.strokeStyle=e.boss?'rgba(255,66,112,.88)':e.kind===6?'rgba(255,136,48,.82)':'rgba(255,96,130,.75)';g.lineWidth=e.boss?(e.final?7:5):2.8;
   g.setLineDash([10,7]);g.beginPath();g.moveTo(0,0);g.lineTo(e.chargeDx*(e.boss?(e.final?310:240):145),e.chargeDy*(e.boss?(e.final?310:240):145));g.stroke();
   g.restore();
  }
  // Gravity Jellyfish pull field visual
  if(e.kind===6&&e.smob===3){
   g.save();
   const gr=g.createRadialGradient(0,0,10,0,0,145);
   gr.addColorStop(0,'rgba(196,92,255,.16)');gr.addColorStop(.7,'rgba(150,62,235,.06)');gr.addColorStop(1,'rgba(150,62,235,0)');
   g.fillStyle=gr;g.beginPath();g.arc(0,0,145,0,TAU);g.fill();
   g.rotate(run.time*1.3);g.strokeStyle='rgba(212,124,255,.32)';g.lineWidth=1.5;g.setLineDash([8,10]);
   g.beginPath();g.arc(0,0,142,0,TAU);g.stroke();
   g.restore();
  }
  // Bomber warning ring
  if(e.kind===5&&e.aiState===1){
   const p=1-e.aiTimer/.75;
   g.fillStyle='rgba(255,80,38,'+(.18+p*.35)+')';g.beginPath();g.arc(0,0,68*p,0,TAU);g.fill();
   g.strokeStyle='#ff6838';g.lineWidth=2.5;g.beginPath();g.arc(0,0,68,0,TAU);g.stroke();
  }
  // Shooter charge glow
  if(e.kind===3&&e.shoot<.5&&e.shoot>0){
   g.fillStyle='rgba(104,255,170,.45)';g.beginPath();g.arc(0,0,e.r*1.5,0,TAU);g.fill();
  }
  // Elite gold halo & Boss arcane ground ring + directional aim chevron
  if(e.boss){
   const rBase=e.r*(e.final?1.32:1.22)*(e.p2?1.12:1);
   const ringY=e.final?e.r*.72:e.r*.52;
   // Ground aura glow under final bosses / Phase 2
   if(e.final||e.p2){
    g.save();g.globalCompositeOperation='lighter';
    const auraR=drawSz*(e.p2?.66:.54);
    const ag=g.createRadialGradient(0,-4,8,0,-4,auraR);
    ag.addColorStop(0,e.p2?'rgba(255,54,108,.36)':(e.col||'#9b82ff')+'44');
    ag.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=ag;g.beginPath();g.arc(0,-4,auraR,0,TAU);g.fill();
    g.restore();
   }
   g.save();g.translate(0,ringY);g.scale(1,.54);
   g.save();g.rotate(run.time*(e.final?-.85:.75));
   g.strokeStyle=e.p2?'#ff3868ee':e.final?(e.col||'#ff4488')+'cc':e.col+'cc';g.lineWidth=e.p2?4.5:e.final?3.6:2.8;
   g.beginPath();g.arc(0,0,rBase,0,TAU);g.stroke();
   g.setLineDash([12,9]);g.beginPath();g.arc(0,0,rBase*.8,0,TAU);g.stroke();
   g.restore();
   // Directional facing threat arc pointing toward hero / charge vector
   const aimA=(e.aiState===1||e.aiState===2)?Math.atan2(e.chargeDy||0,e.chargeDx||1):e.ang;
   g.rotate(aimA);
   g.strokeStyle=e.p2?'#ffe278':'#ffffffcc';g.lineWidth=e.final?4.2:3;g.lineCap='round';
   g.beginPath();g.arc(0,0,rBase+4,-.42,.42);g.stroke();
   g.fillStyle=e.p2?'#ffdf6e':'#fff';g.beginPath();g.moveTo(rBase+16,0);g.lineTo(rBase+5,6);g.lineTo(rBase+5,-6);g.closePath();g.fill();
   g.restore();
  }else if(e.elite){
   g.save();g.rotate(run.time*1.6);g.strokeStyle='#ffd76acc';g.lineWidth=2.4;g.setLineDash([7,5]);
   g.beginPath();g.arc(0,e.r*.3,e.r*1.22,0,TAU);g.stroke();g.restore();
  }else if(e.kind===6){
   // Subtle stage-trait elemental halo under regional signature mobs
   g.save();g.translate(0,e.r*.62);g.scale(1,.48);
   g.strokeStyle=(e.col||'#8ef6ff')+'66';g.lineWidth=1.8;
   g.beginPath();g.arc(0,0,e.r*1.12,0,TAU);g.stroke();g.restore();
  }

  if(e.chill>0||e.ember>run.time){
   const ice=e.chill>0;
   g.save();g.fillStyle=ice?'#77faff80':'#ff7722bf';g.strokeStyle=ice?'#dfffff':'#ffdd62';
   for(let j=0;j<7;j++){
    g.rotate(TAU/7);g.beginPath();g.moveTo(-4,e.r*.74);g.lineTo(0,e.r*(1.28+.25*Math.sin(run.time*10+j)));g.lineTo(4,e.r*.74);g.fill();g.stroke()
   }
   g.restore()
  }
  if(e.boss){
   const at=e.animT||0;
   const wave=Math.sin(at);
   const bob=e.hover?(wave*(e.final?8.5:5.2)-(e.final?8:4)):(-Math.abs(wave)*(e.final?6.5:4));
   const shadowScale=1+(bob/(e.final?74:52));
   g.fillStyle='rgba(0,0,0,.5)';
   g.beginPath();g.ellipse(0,e.r*(e.final?.84:.76),e.r*1.08*shadowScale,e.r*.42*shadowScale,0,0,TAU);g.fill();

   const castP=e.castAnim>0?Math.sin(Math.min(1,e.castAnim/.28)*Math.PI):0;
   const tp=e.turnPop>0?Math.sin(cl(e.turnPop/.16,0,1)*Math.PI)*.06:0;
   let sqx=(1+wave*(e.hover?.024:.036)+castP*.085)*(1+tp);
   let sqy=(1-wave*(e.hover?.024:.036)+castP*.085)*(1-tp*.5);
   let jx=0,jy=0;
   if(e.aiState===1){
    // Coil anticipation squash + menace shake
    sqx*=1.09;sqy*=.89;jx=Math.sin(run.time*39)*1.6;jy=Math.cos(run.time*32);
   }else if(e.aiState===2){
    // Forward lunge stretch
    sqx*=1.11;sqy*=.92;
   }
   const sxFace=(e.faceX??1)>=0?1:-1;
   // Multi-layer LoL Boss FX — Rear rotating arcane wing-sigil & orbiting elemental satellites!
   const orbCnt=e.final?(e.p2?6:4):3;
   const orbRx=drawSz*(e.final?.52:.48),orbRy=drawSz*(e.final?.22:.2);
   const orbSpd=run.time*(e.p2?2.4:1.55);
   const drawBossOrb=(ang,front)=>{
    const ox=Math.cos(ang)*orbRx,oy=bob-8+Math.sin(ang)*orbRy;
    if((Math.sin(ang)>=0)!==front)return;
    g.save();g.translate(ox,oy);g.globalCompositeOperation='lighter';
    const rO=e.final?(e.p2?11:9):6.5;
    const og=g.createRadialGradient(0,0,1,0,0,rO*2.2);
    og.addColorStop(0,'#fff');og.addColorStop(.45,e.p2?'#ff5c8a':(e.col||'#9b82ff'));og.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=og;g.beginPath();g.arc(0,0,rO*2.2,0,TAU);g.fill();
    g.rotate(ang*2+run.time*3);
    g.fillStyle='#fff8dc';g.beginPath();g.moveTo(0,-rO*.8);g.lineTo(rO*.55,0);g.lineTo(0,rO*.8);g.lineTo(-rO*.55,0);g.closePath();g.fill();
    g.restore();
   };
   // Rear arcane wing-crest behind boss torso
   if(e.final||e.p2){
    g.save();g.translate(jx,bob-14+jy);g.globalCompositeOperation='lighter';g.globalAlpha=e.p2?.58:.36;
    g.rotate(run.time*(e.p2?1.2:.6));
    g.strokeStyle=e.p2?'#ff5288':(e.col||'#a088ff');g.lineWidth=e.p2?3.2:2.2;
    const wr=drawSz*.46;
    for(let k=0;k<6;k++){
     g.rotate(TAU/6);
     g.beginPath();g.moveTo(wr*.45,0);g.lineTo(wr,0);g.stroke();
    }
    g.beginPath();g.arc(0,0,wr*.72,0,TAU);g.stroke();
    g.restore();
   }
   for(let k=0;k<orbCnt;k++)drawBossOrb(orbSpd+k/orbCnt*TAU,false);
   if(okImg(spr)){
    g.save();g.translate(jx,bob+jy);g.rotate(e.tilt||0);g.scale(sxFace*sqx,sqy);
    const pose=bossPose(e,spr);
    g.drawImage(pose,-drawSz*.625,-drawSz*.665,drawSz*1.25,drawSz*1.25);
    if(e.hit>0||castP>.35){
     g.globalCompositeOperation='lighter';
     g.globalAlpha=e.hit>0?.65:castP*.28;
     g.drawImage(pose,-drawSz*.625,-drawSz*.665,drawSz*1.25,drawSz*1.25);
    }
    g.restore();
   }else{
    g.fillStyle=e.hit>0?'#fff':e.col;g.beginPath();g.arc(0,0,e.r,0,TAU);g.fill();
   }
   for(let k=0;k<orbCnt;k++)drawBossOrb(orbSpd+k/orbCnt*TAU,true);
  }else{
   // Grounded stride-hop / waddle & flying velocity banking for regular + stage mobs
   const isHover=e.kind===4||e.hover;
   const sp=e.stridePhase||(run.time*6+e.r);
   let bob=0,tilt=0,sqx=1,sqy=1,shSc=1;
   if(isHover){
    const hw=Math.sin(sp);
    bob=hw*4.6-4.5;
    tilt=cl((e.mvx||0)*.0012,-.18,.18);
    sqx=1+hw*.032;sqy=1-hw*.032;shSc=.85+hw*.08;
   }else{
    const sAbs=Math.abs(Math.sin(sp)),sDir=Math.sin(sp);
    const hopH=e.kind===0?7.2:e.kind===1?5.2:(e.kind===2||(e.kind===6&&e.smob===1))?3.8:5.4;
    bob=-sAbs*hopH;
    tilt=sDir*(e.kind===2||(e.kind===6&&e.smob===1)?.085:.125);
    const sqAmp=e.kind===0?.125:.075;
    sqx=1+(.5-sAbs)*sqAmp;sqy=1-(.5-sAbs)*sqAmp;
    shSc=1-sAbs*.2;
   }
   g.fillStyle='rgba(0,0,0,.46)';
   g.beginPath();g.ellipse(0,e.r*.88,e.r*.95*shSc,e.r*.38*shSc,0,0,TAU);g.fill();
   const dxHero=e.x-run.x;
   const flip=dxHero>12?-1:dxHero<-12?1:(e.mvx<0?-1:1);
   if(okImg(spr)){
    g.save();g.translate(0,bob);g.rotate(tilt);g.scale(flip*sqx,sqy);
    if(e.kind===6&&e.smob===4&&e.aiState===1)g.globalAlpha=.55+.25*Math.sin(run.time*24);
    g.drawImage(spr,-drawSz/2,-drawSz*.54,drawSz,drawSz);
    if(e.hit>0){g.globalCompositeOperation='lighter';g.globalAlpha=.72;g.drawImage(spr,-drawSz/2,-drawSz*.54,drawSz,drawSz)}
    g.restore();
   }else{
    g.fillStyle=e.hit>0?'#fff':e.col;g.beginPath();g.arc(0,0,e.r,0,TAU);g.fill();
   }
  }
  g.restore();
 };
 for(const e of run.enemies)if(!e.boss)drawEnt(e);
 for(const e of run.enemies)if(e.boss)drawEnt(e);

 // Enemy shots
 for(const s of run.eShots){
  g.save();g.globalCompositeOperation='lighter';
  const sg=g.createRadialGradient(s.x,s.y,1,s.x,s.y,s.r*2.1);
  sg.addColorStop(0,'#ff9cb8');sg.addColorStop(.5,'rgba(255,58,108,.65)');sg.addColorStop(1,'rgba(255,40,90,0)');
  g.fillStyle=sg;g.beginPath();g.arc(s.x,s.y,s.r*2.1,0,TAU);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(s.x,s.y,s.r*.52,0,TAU);g.fill();g.restore();
 }

 drawHero();

 // Additive weapon bloom layer
 g.save();g.globalCompositeOperation='lighter';
 const blv=wpLv('blade');
 if(blv>0){
  const evo=blv>=6,cnt=evo?7:[2,3,3,4,5][blv-1],rad=evo?118:62+blv*8;
  for(let i=0;i<cnt;i++){
   const a=run.bladeAng+i/cnt*TAU;
   g.strokeStyle=evo?'rgba(140,255,235,.55)':'rgba(88,245,220,.38)';g.lineWidth=evo?7:5;
   g.beginPath();g.arc(run.x,run.y,rad,a-(evo?.95:.7),a);g.stroke();
   g.save();g.translate(run.x+Math.cos(a)*rad,run.y+Math.sin(a)*rad);g.rotate(a+Math.PI/2);
   g.fillStyle=evo?'#fff9d6':'#c4fff5';g.beginPath();g.moveTo(0,evo?-25:-19);g.lineTo(evo?9:7,0);g.lineTo(0,13);g.lineTo(evo?-9:-7,0);g.closePath();g.fill();
   g.strokeStyle=evo?'#58ffe2':'#3cf5d6';g.lineWidth=2.5;g.stroke();g.restore();
  }
 }
 for(const sl of run.slashes){
  const p=cl(sl.life/sl.max,0,1),prog=1-p;
  const half=sl.span*.5;
  const a0=sl.ang-half,a1=sl.ang+half;
  const sweepA=sl.side>0?a0+(a1-a0)*Math.min(1,prog*1.6+.28):a1-(a1-a0)*Math.min(1,prog*1.6+.28);
  const startA=sl.side>0?a0:sweepA,endA=sl.side>0?sweepA:a1;
  g.save();g.translate(sl.x,sl.y);
  g.globalAlpha=p*(sl.evo?.34:.24);
  const sg=g.createRadialGradient(0,0,sl.rad*.35,0,0,sl.rad*1.04);
  sg.addColorStop(0,'rgba(255,180,60,0)');
  sg.addColorStop(.72,sl.evo?'rgba(255,230,120,.62)':'rgba(255,168,66,.52)');
  sg.addColorStop(1,'rgba(255,252,220,.88)');
  g.fillStyle=sg;
  g.beginPath();g.arc(0,0,sl.rad,startA,endA);g.arc(0,0,sl.rad*.58,endA,startA,true);g.closePath();g.fill();
  g.globalAlpha=p*.95;
  g.strokeStyle=sl.col||'#ffcf66';g.lineWidth=(sl.evo?16:12)*p+3;g.lineCap='round';
  g.beginPath();g.arc(0,0,sl.rad*.94,startA,endA);g.stroke();
  g.strokeStyle='#fffdf0';g.lineWidth=(sl.evo?6:4.5)*p+1;
  g.beginPath();g.arc(0,0,sl.rad*.98,startA+.06,Math.max(startA+.07,endA-.06));g.stroke();
  g.restore();
 }
 // Mage homing cosmic orbs
 for(const o of run.orbs){
  g.save();g.translate(o.x,o.y);
  const rO=o.evo?17:13;
  const og=g.createRadialGradient(0,0,2,0,0,rO*1.8);
  og.addColorStop(0,'#fff');og.addColorStop(.42,o.evo?'rgba(195,112,255,.92)':'rgba(222,148,255,.88)');og.addColorStop(1,'rgba(120,40,255,0)');
  g.fillStyle=og;g.beginPath();g.arc(0,0,rO*1.8,0,TAU);g.fill();
  g.strokeStyle='rgba(255,228,148,.85)';g.lineWidth=1.6;
  g.beginPath();g.ellipse(0,0,rO*1.15,rO*.48,run.time*6,0,TAU);g.stroke();
  g.restore();
 }
 // Ultimate & Boss skill impact FX (Orbital Pillars / Cross Judgment / Cone Breath / Laser Beam)
 for(const fx of run.ultFx){
  const a=cl(fx.life/fx.max,0,1);
  g.save();g.globalAlpha=a;
  if(fx.kind==='pillar'){
   const pg=g.createLinearGradient(fx.x-fx.r*.5,0,fx.x+fx.r*.5,0);
   pg.addColorStop(0,'rgba(80,220,255,0)');pg.addColorStop(.5,'rgba(215,252,255,.95)');pg.addColorStop(1,'rgba(80,220,255,0)');
   g.fillStyle=pg;g.fillRect(fx.x-fx.r*.55,fx.y-520,fx.r*1.1,535);
   g.fillStyle='rgba(155,248,255,'+(a*.6)+')';g.beginPath();g.arc(fx.x,fx.y,fx.r*(1.2-a*.35),0,TAU);g.fill();
  }else if(fx.kind==='cross'){
   g.translate(fx.x,fx.y);g.rotate(fx.ang);
   for(const rot of [0,Math.PI/2]){
    g.save();g.rotate(rot);
    g.fillStyle='rgba(255,220,108,'+(a*.75)+')';g.fillRect(-fx.r,-18*a,fx.r*2,36*a);
    g.fillStyle='#fffce6';g.fillRect(-fx.r,-6*a,fx.r*2,12*a);
    g.restore();
   }
  }else if(fx.kind==='coneHit'){
   g.translate(fx.x,fx.y);
   g.fillStyle=fx.col||'#ff5288';
   g.beginPath();g.moveTo(0,0);g.arc(0,0,fx.r,fx.ang-fx.span*.5,fx.ang+fx.span*.5);g.closePath();g.fill();
   g.fillStyle='#fff6d8';g.globalAlpha=a*.65;
   g.beginPath();g.moveTo(0,0);g.arc(0,0,fx.r*.78,fx.ang-fx.span*.35,fx.ang+fx.span*.35);g.closePath();g.fill();
  }else if(fx.kind==='beamHit'){
   g.translate(fx.x,fx.y);g.rotate(fx.ang);
   g.fillStyle=fx.col||'#ff4488';g.fillRect(0,-fx.w*.55*a,fx.len,fx.w*1.1*a);
   g.fillStyle='#fff9e2';g.fillRect(0,-fx.w*.22*a,fx.len,fx.w*.44*a);
  }
  g.restore();
 }
 for(const b of run.bolts){
  const a=Math.atan2(b.vy,b.vx);
  g.save();g.translate(b.x,b.y);g.rotate(a);
  if(b.wave){
   // Lv.6 은하 일섬 piercing golden crescent sword wave
   g.strokeStyle='rgba(255,198,74,.65)';g.lineWidth=14;g.lineCap='round';
   g.beginPath();g.arc(-10,0,34,-1.08,1.08);g.stroke();
   g.strokeStyle='#fffbe2';g.lineWidth=5;
   g.beginPath();g.arc(-8,0,35,-.92,.92);g.stroke();
   g.fillStyle='rgba(255,244,185,.28)';
   g.beginPath();g.arc(-10,0,34,-1.05,1.05);g.arc(-18,0,26,1.05,-1.05,true);g.closePath();g.fill();
   g.restore();continue;
  }
  const bg=g.createLinearGradient(b.evo?-36:-22,0,12,0);
  bg.addColorStop(0,'rgba(80,220,255,0)');bg.addColorStop(.7,b.evo?'rgba(255,226,120,.92)':'rgba(120,248,255,.85)');bg.addColorStop(1,'#ffffff');
  g.fillStyle=bg;g.beginPath();g.ellipse(b.evo?-10:-5,0,b.evo?26:16,b.evo?6.5:5,0,0,TAU);g.fill();
  g.fillStyle='#fff';g.beginPath();g.ellipse(3,0,b.evo?9:6,2.2,0,0,TAU);g.fill();g.restore();
 }
 for(const c of run.discs){
  g.save();g.translate(c.x,c.y);g.rotate(c.rot);
  g.strokeStyle=c.evo?'#98f6ff':'#ffc842';g.lineWidth=c.evo?6:5;g.beginPath();g.arc(0,0,c.r,0,TAU);g.stroke();
  g.strokeStyle='#fff8c4';g.lineWidth=2;g.beginPath();g.arc(0,0,c.r*.65,0,Math.PI*1.3);g.stroke();
  for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.fillStyle='#ffe892';g.beginPath();g.moveTo(c.r,-3);g.lineTo(c.r+(c.evo?10:7),0);g.lineTo(c.r,3);g.closePath();g.fill()}
  g.restore();
 }
 for(const l of run.lightnings){
  const a=l.life/l.max;
  for(const pass of [0,1]){
   g.strokeStyle=pass?'rgba(255,255,255,'+a+')':l.evo?'rgba(210,165,255,'+(a*.82)+')':'rgba(110,200,255,'+(a*.75)+')';
   g.lineWidth=(pass?2:l.evo?9:7)*a;g.lineCap='round';
   g.beginPath();
   for(let i=0;i<l.pts.length-1;i++){
    const [x1,y1]=l.pts[i],[x2,y2]=l.pts[i+1];
    const mx=(x1+x2)/2+8*Math.sin(run.time*48+i),my=(y1+y2)/2+8*Math.cos(run.time*48+i);
    g.moveTo(x1,y1);g.lineTo(mx,my);g.lineTo(x2,y2);
   }
   g.stroke();
  }
 }
 for(const p of run.parts){
  g.globalAlpha=Math.max(0,p.life/p.max);g.fillStyle=p.col;
  g.beginPath();g.arc(p.x,p.y,p.r*1.15,0,TAU);g.fill();
 }
 g.restore();

 g.textAlign='center';g.textBaseline='middle';
 for(const t of run.texts){
  g.globalAlpha=Math.max(0,t.life/t.max);
  g.font='900 '+t.sz+'px system-ui';
  g.strokeStyle='#070917';g.lineWidth=3.5;g.strokeText(t.txt,t.x,t.y);
  g.fillStyle=t.col;g.fillText(t.txt,t.x,t.y);
 }
 g.globalAlpha=1;g.restore();

 // Boss comic speech bubbles in screen space (auto-clamped & tail aimed at boss)
 for(const e of run.enemies){
  if(!e.boss||!(e.speechT>0)||!e.speech)continue;
  const bx=e.x-camX,by=e.y-camY;
  if(bx<-160||bx>W+160||by<-160||by>H+160)continue;
  const drawSz=bossDrawSz(e);
  const shout=!!(e.speechShout||e.p2);
  g.save();
  g.font=(shout?'900 12.5px':'800 12px')+' system-ui';
  const maxW=Math.min(232,W-32);
  const words=e.speech.split(' ');
  const lines=[];let cur='';
  for(const w of words){
   const test=cur?cur+' '+w:w;
   if(cur&&g.measureText(test).width>maxW-22){lines.push(cur);cur=w}else cur=test;
  }
  if(cur)lines.push(cur);
  const tw=Math.max(...lines.map(l=>g.measureText(l).width));
  const bw=Math.min(maxW,Math.ceil(tw)+24),lh=17,bh=lines.length*lh+16;
  const minY=run.bossTip>0?202:134;
  const headY=by-drawSz*.48;
  let rx=cl(bx-bw/2,12,W-bw-12);
  let ry=headY-bh-14;
  let tailUp=false;
  if(ry<minY){
   const belowY=by+drawSz*.44+12;
   if(belowY+bh<H-96&&headY<minY+10){ry=belowY;tailUp=true}
   else ry=minY;
  }
  ry=cl(ry,minY,H-bh-96);
  const tailX=cl(bx,rx+18,rx+bw-18);
  const age=(e.speechMax||3)-e.speechT;
  const pop=age<.16?(.72+.34*Math.sin(age/.16*Math.PI*.68)):1;
  const alpha=Math.min(1,e.speechT/.42);
  g.globalAlpha=alpha;
  g.translate(rx+bw/2,ry+bh/2);g.scale(pop,pop);g.translate(-(rx+bw/2),-(ry+bh/2));

  // Bubble shadow + body + comic tail
  g.fillStyle='rgba(0,0,0,.38)';
  g.beginPath();g.roundRect(rx+2,ry+3,bw,bh,12);g.fill();
  g.fillStyle=shout?'rgba(38,11,26,.94)':'rgba(12,18,38,.93)';
  g.strokeStyle=e.p2?'#ff5282':shout?'#ffd166':(e.col||'#86e8ff');
  g.lineWidth=shout?2.1:1.6;
  g.beginPath();g.roundRect(rx,ry,bw,bh,12);g.fill();g.stroke();

  // Comic pointer tail pointing toward boss
  g.beginPath();
  if(tailUp){
   g.moveTo(tailX-7,ry+1);g.lineTo(tailX,ry-9);g.lineTo(tailX+7,ry+1);
  }else{
   g.moveTo(tailX-7,ry+bh-1);g.lineTo(tailX,ry+bh+9);g.lineTo(tailX+7,ry+bh-1);
  }
  g.closePath();g.fill();
  g.beginPath();
  if(tailUp){g.moveTo(tailX-7,ry);g.lineTo(tailX,ry-9);g.lineTo(tailX+7,ry)}
  else{g.moveTo(tailX-7,ry+bh);g.lineTo(tailX,ry+bh+9);g.lineTo(tailX+7,ry+bh)}
  g.stroke();

  // Speech text
  g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=shout?'#fff2c6':'#eef6ff';
  for(let li=0;li<lines.length;li++){
   g.fillText(lines[li],rx+bw/2,ry+8+lh*(li+.5));
  }
  g.restore();
 }

 // Screen-space offscreen pointers for Chests & Supply Crystals
 for(const p of run.pickups)if(p.k==='chest')drawOffscreenPointer(p.x,p.y,'#ffd972','상자');
 for(const cr of run.crates)drawOffscreenPointer(cr.x,cr.y,'#ffe496','보급');

 if(run.flash>0){
  g.save();
  const rg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.28,W/2,H/2,Math.max(W,H)*.72);
  rg.addColorStop(0,'rgba(255,40,90,0)');rg.addColorStop(1,'rgba(255,40,90,'+(run.flash*1.45)+')');
  g.fillStyle=rg;g.fillRect(0,0,W,H);g.restore();
 }
 const hasBoss=run.enemies.some(e=>e.boss);
 const comboY=hasBoss?130:74;
 if(run.combo>=3&&run.comboTimer>0){
  g.save();
  const pop=1+Math.max(0,run.comboTimer-2.55)*.55;
  g.translate(14,comboY);g.scale(pop,pop);
  g.fillStyle='#2a153ee6';g.strokeStyle=run.combo>=15?'#ff86a8':'#ffd770';g.lineWidth=1.8;
  g.beginPath();g.roundRect(0,0,104,26,13);g.fill();g.stroke();
  g.font='900 12.5px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=run.combo>=15?'#ffb8cc':'#ffe896';
  g.fillText(run.combo+' COMBO!',52,13.5);
  g.restore();
 }
 if(run.bossTip>0&&run.tip){
  g.save();
  const a=Math.min(1,run.bossTip/.4);g.globalAlpha=a;
  const bh=36,by=comboY+54;
  const bg=g.createLinearGradient(0,by,W,by);
  bg.addColorStop(0,'rgba(0,0,0,0)');
  bg.addColorStop(.18,run.tipWarn?'rgba(122,16,44,.92)':'rgba(16,32,68,.90)');
  bg.addColorStop(.82,run.tipWarn?'rgba(122,16,44,.92)':'rgba(16,32,68,.90)');
  bg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=bg;g.fillRect(0,by-bh/2,W,bh);
  g.strokeStyle=run.tipWarn?'#ff6b98bb':'#ffd770bb';g.lineWidth=1.6;
  g.beginPath();g.moveTo(W*.12,by-bh/2);g.lineTo(W*.88,by-bh/2);g.moveTo(W*.12,by+bh/2);g.lineTo(W*.88,by+bh/2);g.stroke();
  g.font='900 13.5px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle=run.tipWarn?'#ffd0de':'#fff2b3';
  g.fillText((run.tipWarn?'⚠ WARNING · ':'✦ ')+run.tip,W/2,by+1);
  g.restore();
 }
 if(stick){
  g.save();
  g.fillStyle='#8fb8ff22';g.strokeStyle='#9be8ff99';g.lineWidth=2;
  g.beginPath();g.arc(stick.x,stick.y,44,0,TAU);g.fill();g.stroke();
  g.fillStyle='#a8f9ffbb';
  g.beginPath();g.arc(stick.x+stick.u*34,stick.y+stick.v*34,18,0,TAU);g.fill();
  g.restore();
 }
}

function renderHud(){
 if(!hudEl||!run)return;
 const xpPct=cl(run.xp/run.nextXp*100,0,100);
 hudEl.querySelector('.sv-xp i').style.width=xpPct+'%';
 const tlPct=cl(run.time/run.st.duration*100,0,100);
 hudEl.querySelector('.sv-tl-fill').style.width=tlPct+'%';
 hudEl.querySelector('.lv').textContent='Lv.'+run.lv;
 hudEl.querySelector('.tm').textContent=fmtTime(run.time);
 hudEl.querySelector('.kl').textContent='처치 '+run.kills;
 const bBox=hudEl.querySelector('.sv-boss');
 if(run.boss){
  bBox.hidden=false;
  bBox.querySelector('span').textContent=run.boss.name+(run.boss.p2?' · 광폭':'');
  bBox.querySelector('small').textContent=Math.ceil(run.boss.hp)+'';
  bBox.querySelector('.sv-boss-hp i').style.width=cl(run.boss.hp/run.boss.maxHp*100,0,100)+'%';
  bBox.classList.toggle('p2',!!run.boss.p2);
  const cBox=bBox.querySelector('.sv-boss-cast');
  if(cBox){
   const casting=run.boss.castT>0&&!!run.boss.castName;
   cBox.hidden=!casting;
   if(casting){
    cBox.querySelector('em').textContent='⚡ '+run.boss.castName;
    cBox.querySelector('i').style.width=cl((1-run.boss.castT/Math.max(.05,run.boss.castMax))*100,0,100)+'%';
   }
  }
 }else bBox.hidden=true;
 if(trayEl)trayEl.querySelector('.sv-hp').textContent='♥ '+Math.ceil(run.hp)+' / '+run.maxHp;
 if(dashEl){
  const pct=run.dashCd>0?cl(1-run.dashCd/run.dashMaxCd,0,1):1;
  dashEl.classList.toggle('ready',run.dashCd<=0);
  dashEl.style.setProperty('--cd',Math.round(pct*360)+'deg');
  dashEl.querySelector('small').textContent=run.dashCd>0?run.dashCd.toFixed(1):'대시';
 }
 if(ultEl){
  const pct=cl(run.ult/run.ultMax,0,1),rdy=pct>=1;
  ultEl.classList.toggle('ready',rdy);
  ultEl.style.setProperty('--u',Math.round(pct*360)+'deg');
  ultEl.querySelector('small').textContent=rdy?'궁극기':Math.floor(pct*100)+'%';
 }
}

function renderTray(){
 if(!trayEl||!run)return;
 const slots=trayEl.querySelector('.sv-slots');
 let html='';
 for(const w of WEAPONS){const lv=wpLv(w.id);if(lv)html+='<div class="sv-slot'+(lv>=6?' evo':'')+'" title="'+(lv>=6?w.evoName:w.name)+'">'+ICONS[w.id]+'<em>'+(lv>=6?'★':lv)+'</em></div>'}
 for(const p of PASSIVES)if(paLv(p.id))html+='<div class="sv-slot p" title="'+p.name+'">'+ICONS[p.id]+'<em>'+paLv(p.id)+'</em></div>';
 slots.innerHTML=html;
 renderHud();
}

function upgradePanel(){
 const modes=['일반 모드','조절 모드'].map((name,i)=>
  `<button data-mode="${i}" aria-pressed="${d.customMode===(i===1)}">${name}</button>`).join('');
 const controls=d.customMode?`
  <div class="sv-presets"><button data-set="0">전체 해제</button><button data-set="1">절반 적용</button><button data-set="2">최대 적용</button></div>
  <small>적용 / 보유 단계 · 조절은 무료예요</small>
  ${META.map((m,i)=>{
   const n=d.tuned[i],max=d.up[i];
   return `<div class="sv-tune"><b>${m.name}</b>
    <button aria-label="${m.name} 낮추기" data-less="${i}" ${n===0?'disabled':''}>−</button>
    <strong>${n} / ${max}</strong>
    <button aria-label="${m.name} 높이기" data-more="${i}" ${n===max?'disabled':''}>＋</button></div>`
  }).join('')}
  <small>${d.tuned.every(n=>n===0)?'🏅 무강화 도전 중 · 클리어 시 훈장 획득':'새 단계는 일반 모드에서 구매할 수 있어요'}</small>`
  :'<small>보유 단계 모두 적용 · 아래에서 별로 강화 구매</small>';
 return `<div class="sv-modes">${modes}</div>${controls}`
}

function renderSheet(){
 if(!sheetEl)return;
 if(state==='play'){sheetEl.hidden=true;sheetEl.classList.remove('title');return}
 sheetEl.hidden=false;
 sheetEl.classList.toggle('title',state==='title');
 if(state==='title'){
  const heroDef=HEROES[d.hero||0]||HEROES[0];
  const unclaim=unclaimedAchCount();
  const heroesHtml=HEROES.map((h,i)=>`<button class="sv-hero-btn${h.melee?' melee':h.mage?' mage':''}${d.hero===i?' on':''}" data-hero="${i}"><span class="hico">${ICONS[h.wp]}</span><span class="htxt"><b>${h.name}</b><span>${h.role} · ${h.hp}</span></span></button>`).join('');
  const metaHtml=META.map((m,i)=>{
   const lv=d.up[i]||0,cost=m.cost*(lv+1);
   return '<button class="sv-up" data-up="'+i+'" '+(lv>=META_MAX||d.stars<cost?'disabled':'')+'><b>'+m.name+' Lv.'+lv+'/'+META_MAX+'</b><span>'+m.sub+'</span><em>'+(lv>=META_MAX?'최대':'★ '+cost)+'</em></button>';
  }).join('');
  const stagesHtml=STAGES.map((s,i)=>{
   const locked=i>d.unlocked,cleared=(d.stageClears[i]||0)>0;
   return '<button class="sv-st'+(d.stage===i?' on':'')+(locked?' locked':'')+'" data-st="'+i+'" '+(locked?'disabled':'')+'>'+
    '<b>'+(i+1)+'. '+s.name+(d.noBoostClears[i]?' 🏅':cleared?' <i class="clr">✓</i>':'')+(locked?' <i class="lck">잠김</i>':'')+'</b>'+
    '<span>'+s.gimmickDesc+' · ★×'+s.mult.toFixed(1)+'</span></button>';
  }).join('');
  sheetEl.innerHTML=`
   <div class="sv-title-top">
    <button class="mini" data-act="leave">목록</button>
    <div class="sv-title-pill"><b>★ ${d.stars||0}</b><span>최고 ${d.bestScore}</span></div>
    <div class="sv-top-r">
     <button class="mini sv-codex-btn" data-act="codex">도감${unclaim?'<i class="sv-dot">'+unclaim+'</i>':''}</button>
     <button class="mini" data-act="mute">${d.mute?'음소거':'소리'}</button>
    </div>
   </div>
   <div class="sv-card sv-title-card">
    <div class="sv-title-head"><h2>별빛 서바이버</h2><span>${heroDef.name} · ${STAGES[d.stage].name}</span></div>
    <div class="sv-sec"><span>캐릭터 선택</span><em>${heroDef.desc}</em></div>
    <div class="sv-heroes">${heroesHtml}</div>
    <div class="sv-sec"><span>성계 선택 · 테마 미리보기</span><em>해금 ${d.unlocked+1}/${STAGES.length}</em></div>
    <div class="sv-stages">${stagesHtml}</div>
    <div class="sv-sec"><span>영구 강화</span><em>★ ${d.stars||0}</em></div>
    <div class="sv-settings">${upgradePanel()}</div>
    <div class="sv-meta" ${d.customMode?'hidden':''}>${metaHtml}</div>
    <button class="go" data-act="start">${d.stage+1}장 · ${STAGES[d.stage].name} · ${heroDef.name} 시작</button>
   </div>`;
 }else if(state==='codex'){
  const bossesHtml=STAGES.map((s,i)=>{
   const kills=d.bossKills?.[i]||0;
   const seen=kills>0||i<=d.unlocked;
   return `<div class="sv-boss-card${kills>0?' clr':!seen?' lck':''}">
    <img src="sv-fboss-${i+1}.webp" alt="">
    <b>${seen?s.finalName:'???'}</b>
    <span>${i+1}장 · ${kills>0?'처치 '+kills+'회':'미격파'}</span>
   </div>`;
  }).join('');
  const badgesHtml=HEROES.map((h,i)=>`<div class="sv-badge"><b>${h.name}</b><span>클리어 ${d.heroClears?.[i]||0}회</span></div>`).join('');
  const achsHtml=ACHIEVEMENTS.map(a=>{
   const cur=Math.min(a.goal,a.cur()),done=cur>=a.goal,claimed=!!d.achClaimed?.[a.id];
   return `<div class="sv-ach-row${claimed?' done':done?' rdy':''}">
    <div class="atxt"><b>${a.name}</b><span>${a.desc} (${cur}/${a.goal})</span></div>
    ${claimed?'<em class="ok">완료</em>':done?`<button class="mini sv-claim" data-ach="${a.id}">★ +${a.reward}</button>`:`<em class="wait">★ ${a.reward}</em>`}
   </div>`;
  }).join('');
  sheetEl.innerHTML=`<div class="sv-card sv-codex-card">
   <div class="sv-nav"><button class="mini" data-act="title">‹ 돌아가기</button><div class="sv-title-pill"><b>★ ${d.stars||0}</b><span>누적 처치 ${d.totalKills||0}</span></div></div>
   <small class="eyebrow">BOSS CODEX & ACHIEVEMENTS</small><h3>보스 도감 · 업적</h3>
   <div class="sv-sec"><span>5대 최종 보스 도감</span><em>격파 ${d.bossKills.filter(v=>v>0).length}/${STAGES.length}</em></div>
   <div class="sv-codex-grid">${bossesHtml}</div>
   <div class="sv-sec"><span>캐릭터별 클리어 배지</span><em>총 ${d.clears||0}승</em></div>
   <div class="sv-badges">${badgesHtml}</div>
   <div class="sv-sec"><span>업적 보상</span><em>별조각 영구 지급</em></div>
   <div class="sv-ach-list">${achsHtml}</div>
  </div>`;
 }else if(state==='levelup'){
  const starsOf=(lv,evo)=>evo?'★★★★★★':'★'.repeat(lv+1)+'<i>'+'☆'.repeat(Math.max(0,4-lv))+'</i>';
  sheetEl.innerHTML=`<div class="sv-card">
   <small class="eyebrow">LEVEL UP · Lv.${run.lv}</small><h3>스킬을 하나 고르세요</h3>
   <div class="sv-draft">${run.draft.map((c,i)=>`<button class="sv-pick ${c.evo?'evo':c.t==='p'?'p':''}" data-pick="${i}"><span class="ico">${ICONS[c.id]}</span><span class="txt"><div class="metaRow"><span class="sv-tag">${c.evo?(c.sig?'★ 고유 초월':'★ 초월 각성'):c.t==='p'?'패시브':c.sig?'★ 고유 무기':'무기'}</span><span class="sv-pips">${starsOf(c.lv,c.evo)}</span></div><b>${c.name}<i>${c.evo?'Lv.6':c.lv?'Lv.'+c.lv+' → '+(c.lv+1):'신규'}</i></b><span>${c.desc}${!c.evo&&c.pair?' · 짝꿍: '+c.pair:''}</span></span></button>`).join('')}</div>
  </div>`;
 }else if(state==='chest'){
  const rewards=run.chestRewards.map(c=>`<div class="sv-pick ${c.evo?'evo':c.t==='p'?'p':''}"><span class="ico">${ICONS[c.id]}</span><span class="txt"><b>${c.name}<i>${c.evo?'★ 초월':c.t==='w'?'Lv.'+wpLv(c.id):'Lv.'+paLv(c.id)}</i></b><span>${c.desc}</span></span></div>`).join('');
  sheetEl.innerHTML=`<div class="sv-card">
   <small class="eyebrow">TREASURE CHEST</small><h3>보물 상자 획득!</h3>
   <p>별조각 보너스 <b>★ +${run.chestBonus||0}</b></p>
   <div class="sv-draft">${rewards||'<p>모든 스킬 최대 레벨! HP +50 회복</p>'}</div>
   <button class="go" data-act="resume" style="margin-top:12px">계속 전투하기</button>
  </div>`;
 }else if(state==='pause'){
  sheetEl.innerHTML=`<div class="sv-card">
   <small class="eyebrow">PAUSED · ${run.st.name}</small><h3>잠시 쉬기</h3>
   <div class="sv-stats-grid"><div><b>${fmtTime(run.time)}</b><small>생존</small></div><div><b>${run.kills}</b><small>처치</small></div><div><b>Lv.${run.lv}</b><small>레벨</small></div></div>
   <button class="go" data-act="resume">계속하기</button>
   <div class="sv-row"><button class="mini" data-act="mute">${d.mute?'소리 꺼짐':'소리 켜짐'}</button><button class="mini" data-act="start">다시 시작</button><button class="mini" data-act="title">게임 메뉴</button></div>
  </div>`;
 }else if(state==='win'){
  const hasNext=run.stage+1<STAGES.length;
  sheetEl.innerHTML=`<div class="sv-card">
   <small class="eyebrow">STAGE CLEAR!</small><h2>${run.st.name} 제패</h2>${run.unboosted?'<div class="sv-newbest">🏅 무강화 클리어</div>':''}${run.isNewBest?'<div class="sv-newbest">★ NEW RECORD</div>':''}
   ${hasNext?'<p><b>'+(run.stage+2)+'장 · '+STAGES[run.stage+1].name+'</b> 성계가 해금되었습니다!</p>':''}
   <div class="sv-stats-grid"><div><b>${run.score}</b><small>점수</small></div><div><b>${run.kills}</b><small>처치</small></div><div><b>★ +${run.winDisplayGain??run.pendingGain}</b><small>보상</small></div></div>
   ${hasNext?'<button class="go" data-act="nextStage">다음 성계 도전</button>':''}
   <div class="sv-row"><button class="mini" data-act="endless">무한 생존</button><button class="mini" data-act="claim">보상 받고 메뉴</button><button class="mini" data-act="start">다시 도전</button></div>
  </div>`;
 }else if(state==='over'){
  sheetEl.innerHTML=`<div class="sv-card">
   <small class="eyebrow">MISSION OVER · ${run.st.name}</small><h2>별빛 소멸</h2>${run.isNewBest?'<div class="sv-newbest">★ NEW RECORD</div>':''}
   <div class="sv-stats-grid"><div><b>${fmtTime(run.time)}</b><small>생존</small></div><div><b>${run.kills}</b><small>처치</small></div><div><b>★ +${run.lastGain||0}</b><small>획득</small></div></div>
   <p>최종 점수 <b>${run.score}점</b> · 최고 ${d.bestScore}점</p>
   <button class="go" data-act="start">다시 도전</button>
   <div class="sv-row"><button class="mini" data-act="title">게임 메뉴</button><button class="mini" data-act="leave">목록</button></div>
  </div>`;
 }
 sheetEl.onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.closest('.sv-settings')){
   const {mode,set,less,more}=btn.dataset;
   if(mode!=null)d.customMode=mode==='1';
   else if(set!=null)d.tuned=META.map((_,i)=>Math.floor(d.up[i]*Number(set)/2));
   else{
    const i=Number(less??more);
    d.tuned[i]=cl(d.tuned[i]+(less!=null?-1:1),0,d.up[i])
   }
   save();
   sheetEl.querySelector('.sv-meta').hidden=d.customMode;
   sheetEl.querySelector('.sv-settings').innerHTML=upgradePanel();
   return
  }
  if(btn.dataset.hero!=null){
   const idx=cl(+btn.dataset.hero,0,HEROES.length-1);
   if(d.hero!==idx){d.hero=idx;save();sfx(idx===2?720:idx?440:660,idx===2?980:idx?620:880,.08,'triangle',.045);renderSheet()}
   return;
  }
  if(btn.dataset.st!=null){
   const idx=+btn.dataset.st;if(idx<=d.unlocked){d.stage=idx;save();sfx(520,720,.07,'triangle',.04);renderSheet()}return;
  }
  if(btn.dataset.up!=null){
   const i=+btn.dataset.up,lv=d.up[i]||0,cost=META[i].cost*(lv+1);
   if(lv<META_MAX&&d.stars>=cost){d.stars-=cost;d.up[i]=lv+1;save();sfx(580,920,.12,'triangle',.06);renderSheet()}
   return;
  }
  if(btn.dataset.ach!=null){
   const a=ACHIEVEMENTS.find(x=>x.id===btn.dataset.ach);
   if(a&&!d.achClaimed[a.id]&&a.cur()>=a.goal){
    d.achClaimed[a.id]=true;d.stars=(d.stars||0)+a.reward;save();
    sfx(523,1047,.22,'triangle',.08);hub.buzz?.(20);renderSheet();
   }
   return;
  }
  if(btn.dataset.pick!=null){pickUpgrade(+btn.dataset.pick);return}
  const act=btn.dataset.act;
  if(act==='leave')leave();
  else if(act==='codex'){state='codex';renderSheet()}
  else if(act==='mute'){d.mute=!d.mute;save();renderSheet()}
  else if(act==='start'){if(run?.pendingGain){d.stars=(d.stars||0)+run.pendingGain;run.pendingGain=0;save()}startStage(d.stage)}
  else if(act==='nextStage'){if(run?.pendingGain){d.stars=(d.stars||0)+run.pendingGain;run.pendingGain=0}d.stage=Math.min(STAGES.length-1,run.stage+1);save();startStage(d.stage)}
  else if(act==='resume'){ensureAudio();state='play';sheetEl.hidden=true;sheetEl.classList.remove('title');last=performance.now()}
  else if(act==='title'||act==='claim'){if(run?.pendingGain){d.stars=(d.stars||0)+run.pendingGain;run.pendingGain=0;save()}run=null;state='title';hudEl.hidden=true;trayEl.hidden=true;if(dashEl)dashEl.hidden=true;if(ultEl)ultEl.hidden=true;renderSheet()}
  else if(act==='endless'){ensureAudio();run.pendingGain=0;run.endless=true;run.endlessBossAt=run.time+120;run.hp=Math.min(run.maxHp,run.hp+run.maxHp*.45);state='play';sheetEl.hidden=true;sheetEl.classList.remove('title');last=performance.now()}
 };
}

function startStage(stageIdx){
 ensureAudio();
 run=newRun(stageIdx);
 for(let i=0;i<5;i++)spawnEnemy(i<3?0:6,185+rnd(35),i/5*TAU+rnd(.35));
 spawnCrate();
 state='play';hudEl.hidden=false;trayEl.hidden=false;if(dashEl)dashEl.hidden=false;if(ultEl)ultEl.hidden=false;sheetEl.hidden=true;sheetEl.classList.remove('title');
 renderTray();last=performance.now();
}

function frame(now){
 if(state==='closed')return;
 if(hiddenPause||!window.hanpanFrame(frame,now,state==='title'?'preview':state)){
  if(hiddenPause||state==='pause'||document.hidden)last=now;
  raf=requestAnimationFrame(frame);return
 }
 const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 if(!hiddenPause)step(dt);
 draw();
 if(state!=='closed')raf=requestAnimationFrame(frame);
}

function onKey(e){
 if(state==='closed')return;
 keys[e.code]=e.type==='keydown';
 if(e.type==='keydown'&&(e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight')&&state==='play'){e.preventDefault();triggerDash();return}
 if(e.type==='keydown'&&(e.code==='KeyR'||e.code==='KeyE')&&state==='play'){e.preventDefault();triggerUlt();return}
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
}
function onPause(){if(!el)return;hiddenPause=true;stick=null;keys={};ac?.suspend?.().catch(()=>{});if(state==='play'){state='pause';renderSheet()}}
function onVis(){if(document.hidden)onPause();else if(el){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}
function onFocus(){if(el&&!document.hidden){hiddenPause=false;last=performance.now();ac?.resume?.().catch(()=>{})}}

function open(){
 if(el)return;
 loadData();initStars();screen='survivor';hiddenPause=false;stick=null;keys={};run=null;state='title';
 el=document.createElement('div');el.id='survivor';
 el.innerHTML=`<canvas></canvas>
  <div class="sv-hud" hidden>
   <div class="sv-xp"><i></i></div>
   <div class="sv-timeline"><b class="sv-tl-fill"></b><em style="left:25%"></em><em style="left:50%"></em><em style="left:75%"></em><em class="end" style="left:100%"></em></div>
   <div class="sv-top"><div class="sv-stat"><span class="lv">Lv.1</span><span class="tm">0:00</span><span class="kl">처치 0</span></div><button class="sv-pause" aria-label="일시정지">❚❚</button></div>
   <div class="sv-boss" hidden><b><span></span><small></small></b><div class="sv-boss-hp"><i></i></div><div class="sv-boss-cast" hidden><em></em><div><i></i></div></div></div>
  </div>
  <button class="sv-ult" hidden aria-label="궁극기">${ICONS.ult}<small>35%</small></button>
  <button class="sv-dash ready" hidden aria-label="회피 대시">${ICONS.dash}<small>대시</small></button>
  <div class="sv-tray" hidden><div class="sv-slots"></div><div class="sv-hp">♥ 100 / 100</div></div>
  <div class="sv-sheet"></div>`;
 document.body.append(el);
 cv=el.querySelector('canvas');g=cv.getContext('2d');
 hudEl=el.querySelector('.sv-hud');trayEl=el.querySelector('.sv-tray');dashEl=el.querySelector('.sv-dash');ultEl=el.querySelector('.sv-ult');sheetEl=el.querySelector('.sv-sheet');
 hudEl.querySelector('.sv-pause').onclick=()=>{if(state==='play'){stick=null;state='pause';renderSheet()}};
 dashEl.onpointerdown=e=>{e.preventDefault();e.stopPropagation();triggerDash()};
 ultEl.onpointerdown=e=>{e.preventDefault();e.stopPropagation();triggerUlt()};
 el.onpointerdown=e=>{
  if(state!=='play'||e.target!==cv||stick)return;
  stick={id:e.pointerId,x:e.clientX,y:e.clientY,u:0,v:0};
  try{cv.setPointerCapture(e.pointerId)}catch{}
 };
 el.onpointermove=e=>{
  if(!stick||e.pointerId!==stick.id)return;
  const dx=e.clientX-stick.x,dy=e.clientY-stick.y,m=Math.max(40,Math.hypot(dx,dy));
  stick.u=dx/m;stick.v=dy/m;
 };
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(stick&&e.pointerId===stick.id)stick=null};
 window.addEventListener('resize',resize);
 window.addEventListener('keydown',onKey);window.addEventListener('keyup',onKey);
 resize();renderSheet();last=performance.now();raf=requestAnimationFrame(frame);
}

function leave(){
 cancelAnimationFrame(raf);
 window.removeEventListener('resize',resize);
 window.removeEventListener('keydown',onKey);window.removeEventListener('keyup',onKey);
 ac?.suspend?.().catch(()=>{});
 if(run?.pendingGain){d.stars=(d.stars||0)+run.pendingGain;run.pendingGain=0;save()}
 el?.remove();el=cv=g=hudEl=trayEl=dashEl=ultEl=sheetEl=run=stick=null;keys={};state='closed';hiddenPause=false;home();
}

function back(){
 if(state==='title'){leave();return true}
 if(state==='codex'){state='title';renderSheet();return true}
 if(state==='play'){stick=null;state='pause';renderSheet();return true}
 if(state==='pause'){state='play';sheetEl.hidden=true;sheetEl.classList.remove('title');last=performance.now();return true}
 if(state==='win'){if(run?.pendingGain){d.stars=(d.stars||0)+run.pendingGain;run.pendingGain=0;save()}run=null;state='title';hudEl.hidden=true;trayEl.hidden=true;if(dashEl)dashEl.hidden=true;if(ultEl)ultEl.hidden=true;renderSheet();return true}
 if(state==='over'){run=null;state='title';hudEl.hidden=true;trayEl.hidden=true;if(dashEl)dashEl.hidden=true;if(ultEl)ultEl.hidden=true;renderSheet();return true}
 if(state==='levelup'||state==='chest'){return true}
 return false;
}

window.addEventListener('hanpanPause',onPause);
window.addEventListener('focus',onFocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)onPause();else onVis()});
return {playing:()=>state==='play',open,back,card,best:()=>read().bestScore||0};
})();
