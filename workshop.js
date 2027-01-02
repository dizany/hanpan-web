// 미니 공방 (별빛 연금 공방 · 디저트 카페 · 전설의 대장간): endless merge & tycoon game.
const workshop=(()=>{
 const key='hanpan.workshop.v1';
 const THEMES=[
  {
   id:'alchemy',name:'별빛 연금 공방',short:'연금 공방',gen:'마력 가마솥',genSub:'별빛 재료를 소환해요',
   accent:'#c084fc',gold:'#ffd98e',bg:'linear-gradient(155deg,#2a1c4d,#12152b)',
   guests:['해달 선장','별빛 마법사','밤의 천문학자','숲의 현자'],
   items:['별가루','월광석 수정','달빛 물약','발광 약초 화분','별자리 나침반','봉인 두루마리','영혼의 천칭','은하수 손거울','성좌의 지팡이','현자의 돌','성좌 드림캐처','태양의 황금 열쇠','오로라 프리즘','불사조 연금 성배','피닉스 깃펜 & 잉크','시공의 모래시계','천상의 별빛 하프','마력의 호롱램프','부유 연금 첨탑','별빛 세계수']
  },
  {
   id:'cafe',name:'포근한 디저트 카페',short:'디저트 카페',gen:'오븐 반죽기',genSub:'달콤한 반죽을 구워요',
   accent:'#f472b6',gold:'#fde68a',bg:'linear-gradient(155deg,#441d38,#191326)',
   guests:['단골 토끼','미식가 고양이','해달 선장','달콤 요정'],
   items:['고운 밀가루','버터 반죽','크루아상','딸기 타르트','마카롱 세트','티라미수','과일 파르페','생크림 케이크','2단 케이크','웨딩 케이크','디저트 타워','파티시에 왕관','에메랄드 보석 파르페','로열 초코 분수 타워','은하수 크레페 케이크','천상의 티 파티 세트','그랑 크라운 케이크','별빛 샹들리에 케이크','신화의 슈가 캐슬','영원의 오로라 뷔페']
  },
  {
   id:'forge',name:'전설의 대장간',short:'대장간',gen:'불꽃 모루',genSub:'단단한 광석을 두드려요',
   accent:'#fb923c',gold:'#fde047',bg:'linear-gradient(155deg,#442216,#171321)',
   guests:['초보 모험가','왕국 기사','드래곤 헌터','해달 선장'],
   items:['철광석','구리 주괴','단검','브로드소드','기사의 방패','미스릴 창','룬 도끼','화염 마검','용비늘 갑옷','천공의 활','엑스칼리버','신화의 왕좌검','드래곤 할버드','천공의 성운 방패','심판의 룬 대검','아스트랄 전신 갑옷','창세의 신기 트라이던트','태초의 용신 대검','성좌의 무한 건틀릿','우주의 제네시스 해머']
  }
 ];

 function itemName(ti,lv){
  const list=THEMES[ti].items;
  if(lv<=20)return list[lv-1]||list[list.length-1];
  return `${lv>=41?'무한':'신화'} ${list[(lv-21)%20]}`;
 }

 function itemSvg(ti,lv){
  const hues=[[275,205,190,45,260,35,170,220,290,345,42,48],[35,38,32,350,320,25,335,355,305,45,50,48],[215,28,200,210,42,185,15,8,340,165,48,52]][ti];
  const h=lv<=12?(hues[lv-1]||45):(185+(lv-13)*47)%360;
  const c1=`hsl(${h},92%,72%)`,c2=`hsl(${(h+36)%360},84%,44%)`,gid=`wg_${ti}_${lv}`;
  const defs=`<defs>
   <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff" stop-opacity=".65"/><stop offset="42%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient>
   <radialGradient id="${gid}_r" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#fff" stop-opacity=".82"/><stop offset="45%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></radialGradient>
   <linearGradient id="${gid}_g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff7c2"/><stop offset="50%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#b45309"/></linearGradient>
   ${ti===1?`<linearGradient id="${gid}_pk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd6e7"/><stop offset="100%" stop-color="#f472b6"/></linearGradient>
   <linearGradient id="${gid}_cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#fde68a"/></linearGradient>
   <linearGradient id="${gid}_ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#9a5b3c"/><stop offset="100%" stop-color="#4a2511"/></linearGradient>
   <linearGradient id="${gid}_pt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#d97706"/></linearGradient>
   <linearGradient id="${gid}_mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#bbf7d0"/><stop offset="100%" stop-color="#34d399"/></linearGradient>`:''}
  </defs>`;
  const aura=lv>=21?`<circle cx="24" cy="24" r="22.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="4 3" opacity=".95"><animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="6s" repeatCount="indefinite"/></circle><circle cx="24" cy="24" r="19.8" fill="none" stroke="${c1}" stroke-width="1.6" stroke-dasharray="2.5 3.5" opacity=".95"><animateTransform attributeName="transform" type="rotate" from="360 24 24" to="0 24 24" dur="8s" repeatCount="indefinite"/></circle><path d="M8 10l1.1 2.7 2.7 1.1-2.7 1.1-1.1 2.7-1.1-2.7-2.7-1.1 2.7-1.1zM40 9l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1zM39 36l1.1 2.5 2.5 1.1-2.5 1.1-1.1 2.5-1.1-2.5-2.5-1.1 2.5-1.1zM9 36l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="#fff"/>`:
             lv>=13?`<circle cx="24" cy="24" r="22" fill="none" stroke="${c1}" stroke-width="1.8" opacity=".95"/><circle cx="24" cy="24" r="19.5" fill="none" stroke="#fef08a" stroke-width="1.3" stroke-dasharray="${lv%2?'3 2.5':'5 2'}" opacity=".9"/><path d="M8 10l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1zM40 9l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9zM39 36l1 2.3 2.3 1-2.3 1-1 2.3-1-2.3-2.3-1 2.3-1z" fill="#fef08a"/>`:
             lv>=12?'<circle cx="24" cy="24" r="21.5" fill="none" stroke="#fde047" stroke-width="1.4" stroke-dasharray="3 3" opacity=".85"/>':
             lv>=8?'<circle cx="24" cy="24" r="20.5" fill="none" stroke="#fff" stroke-width=".9" opacity=".28"/>':'';
  const shapes=[
   // 0: 별빛 연금 공방 (12단계)
   [
    // 1. 별가루 (파우치 + 반짝이는 금빛 가루)
    `<ellipse cx="24" cy="39" rx="13" ry="3.5" fill="#0004"/><path d="M11 36c2-11 24-11 26 0-6 4-20 4-26 0z" fill="url(#${gid})"/><path d="M15 34c4-5 14-5 18 0" fill="#fde68a88"/><circle cx="19" cy="24" r="2.2" fill="#fef08a"/><circle cx="28" cy="21" r="1.8" fill="#e9d5ff"/><path d="M24 10l1.4 3.8 3.8 1.4-3.8 1.4-1.4 3.8-1.4-3.8-3.8-1.4 3.8-1.4z" fill="#fde047"/>`,
    // 2. 월광석 수정 (다면체 크리스탈 클러스터)
    `<ellipse cx="24" cy="41" rx="11" ry="3" fill="#0004"/><polygon points="24,6 33,19 29,40 19,40 15,19" fill="url(#${gid})" stroke="#fff9" stroke-width="1.2"/><polygon points="24,6 24,40 19,40 15,19" fill="#0002"/><polygon points="14,19 20,25 18,40 11,36 10,25" fill="#a78bfa" stroke="#fff6" stroke-width="1"/><polygon points="34,20 38,27 34,38 29,40 31,26" fill="#7c3aed" stroke="#fff5" stroke-width="1"/><polygon points="24,9 28,19 24,27 20,19" fill="#fff5"/>`,
    // 3. 달빛 물약 (유리 플라스크 + 코르크 + 반사광 + 기포)
    `<ellipse cx="24" cy="42" rx="10" ry="2.5" fill="#0004"/><rect x="20" y="6" width="8" height="5" rx="1.5" fill="#b45309" stroke="#fde68a66" stroke-width="1"/><path d="M19 11h10v6l8 13a9 9 0 0 1-8 12H19a9 9 0 0 1-8-12l8-13z" fill="#1e293b88" stroke="#e2e8f0aa" stroke-width="1.4"/><path d="M13 30c4-2 18-2 22 0a8 8 0 0 1-7 10H20a8 8 0 0 1-7-10z" fill="url(#${gid}_r)"/><circle cx="21" cy="34" r="1.8" fill="#fff9"/><circle cx="27" cy="31" r="1.2" fill="#fff8"/><path d="M17 22l-3 7" stroke="#fff7" stroke-width="1.8" stroke-linecap="round"/><rect x="18" y="10" width="12" height="2.5" rx="1.2" fill="#cbd5e1"/>`,
    // 4. 발광 약초 화분 (금장 화분 + 빛나는 버섯 & 별꽃 + 포자)
    `<ellipse cx="24" cy="41" rx="11" ry="2.5" fill="#0004"/><path d="M14 27h20l-3 13H17z" fill="#9a3412" stroke="url(#${gid}_g)" stroke-width="1.2"/><rect x="12.5" y="24" width="23" height="4" rx="1.5" fill="#b45309" stroke="#fde68a88" stroke-width="1"/><path d="M21 24c0-5-2-9-6-10M27 24c0-6 3-10 7-11" fill="none" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/><path d="M17 16c0-5 10-5 10 0z" fill="url(#${gid}_r)" stroke="#fff8" stroke-width="1"/><rect x="20.5" y="16" width="3" height="8" rx="1" fill="#fef3c7"/><circle cx="14" cy="13" r="2.2" fill="#fef08a"/><circle cx="34" cy="12" r="2.5" fill="#67e8f9"/><circle cx="29" cy="9" r="1.3" fill="#fff"/>`,
    // 5. 별자리 나침반 (황동 나침반 + 4방위 별 + 바늘)
    `<circle cx="24" cy="10" r="3" fill="none" stroke="url(#${gid}_g)" stroke-width="2"/><circle cx="24" cy="26" r="14.5" fill="url(#${gid}_g)" stroke="#fff8" stroke-width="1"/><circle cx="24" cy="26" r="11.5" fill="#0f172a"/><circle cx="24" cy="26" r="9.5" fill="none" stroke="#fde04755" stroke-width="1" stroke-dasharray="2 2"/><polygon points="24,16 26.5,26 24,24 21.5,26" fill="#fb7185"/><polygon points="24,36 26.5,26 24,28 21.5,26" fill="#93c5fd"/><circle cx="24" cy="26" r="2" fill="#fff"/><circle cx="15" cy="26" r="1.2" fill="#fef08a"/><circle cx="33" cy="26" r="1.2" fill="#fef08a"/>`,
    // 6. 봉인 두루마리 (고대 양피지 두루마리 + 금빛 축 + 붉은 밀랍 인장)
    `<ellipse cx="24" cy="40" rx="14" ry="2.8" fill="#0004"/><rect x="11" y="12" width="26" height="24" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="1.3"/><rect x="8" y="10" width="32" height="4.5" rx="2" fill="url(#${gid}_g)"/><rect x="8" y="33.5" width="32" height="4.5" rx="2" fill="url(#${gid}_g)"/><path d="M16 19h16M16 23h12" stroke="#b4530988" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="28.5" r="4.2" fill="#dc2626" stroke="#fecaca" stroke-width="1"/><path d="M22 31l-2 6 4-2 4 2-2-6" fill="#ef4444"/>`,
    // 7. 영혼의 천칭 (황금 저울대 + 푸른 영혼불 vs 금빛 깃털)
    `<rect x="15" y="37" width="18" height="3.5" rx="1.5" fill="url(#${gid}_g)"/><line x1="24" y1="12" x2="24" y2="37" stroke="url(#${gid}_g)" stroke-width="2.6"/><path d="M10 15h28" stroke="url(#${gid}_g)" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="11" r="2.5" fill="#fef08a"/><path d="M11 15l-3 11h6zM37 15l-3 11h6z" fill="none" stroke="#fde68a99" stroke-width="1"/><path d="M7 26h8a4 4 0 0 1-8 0zM33 26h8a4 4 0 0 1-8 0z" fill="url(#${gid}_g)"/><circle cx="11" cy="23" r="2.8" fill="#67e8f9"/><path d="M35 24c1-3 3-4 4-4-1 2-1 4-4 4z" fill="#fef08a"/>`,
    // 8. 은하수 손거울 (금장 프레임 손거울 + 은하수 거울면)
    `<ellipse cx="24" cy="20" rx="12" ry="13.5" fill="url(#${gid}_g)" stroke="#fff8" stroke-width="1.1"/><ellipse cx="24" cy="20" rx="9" ry="10.5" fill="#1e1b4b"/><ellipse cx="24" cy="20" rx="8" ry="9.5" fill="url(#${gid})" opacity=".65"/><path d="M19 14l9 11" stroke="#fff7" stroke-width="2" stroke-linecap="round"/><circle cx="21" cy="23" r="1.4" fill="#fef08a"/><circle cx="27" cy="17" r="1.8" fill="#fff"/><rect x="21.5" y="33" width="5" height="9" rx="2.5" fill="url(#${gid}_g)"/>`,
    // 9. 성좌의 지팡이 (초승달 날개 + 빛나는 코어)
    `<path d="M10 40L32 18" stroke="url(#${gid}_g)" stroke-width="4" stroke-linecap="round"/><path d="M27 10a9 9 0 1 0 10 11 7 7 0 1 1-10-11z" fill="url(#${gid}_g)"/><circle cx="33" cy="16" r="5" fill="url(#${gid}_r)" stroke="#fff" stroke-width="1.2"/><circle cx="31.5" cy="14.5" r="1.5" fill="#fff"/>`,
    // 10. 현자의 돌 (다면체 루비 + 황금 연금술 고리)
    `<circle cx="24" cy="24" r="17" fill="none" stroke="url(#${gid}_g)" stroke-width="1.6" stroke-dasharray="4 2"/><polygon points="24,7 38,17 33,38 15,38 10,17" fill="url(#${gid}_r)" stroke="#fecdd3" stroke-width="1.6"/><polygon points="24,12 32,19 29,33 19,33 16,19" fill="#fff3"/><circle cx="21" cy="19" r="3" fill="#fff8"/>`,
    // 11. 성좌 드림캐처 (황금 링 + 별빛 그물 + 깃털 3개)
    `<circle cx="24" cy="19" r="11" fill="none" stroke="url(#${gid}_g)" stroke-width="2.2"/><path d="M24 8v22M13 19h22M16 11l16 16M32 11L16 27" stroke="#fde68a77" stroke-width="1"/><circle cx="24" cy="19" r="3.2" fill="url(#${gid}_r)" stroke="#fff" stroke-width=".9"/><path d="M15 29l-2 9c2-1 3-3 3-7zM24 30l-1 11c2-1 3-4 2-9zM33 29l2 9c-2-1-3-3-3-7z" fill="url(#${gid})" stroke="#fff8" stroke-width=".8"/>`,
    // 12. 태양의 황금 열쇠 (태양 날개 손잡이 + 보석 코어 + 마스터 키)
    `<path d="M11 15c3-4 7-3 9 1M37 15c-3-4-7-3-9 1" fill="none" stroke="url(#${gid}_g)" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="15" r="7" fill="none" stroke="url(#${gid}_g)" stroke-width="2.8"/><circle cx="24" cy="15" r="3.5" fill="url(#${gid}_r)" stroke="#fff" stroke-width=".9"/><line x1="24" y1="22" x2="24" y2="41" stroke="url(#${gid}_g)" stroke-width="3.2" stroke-linecap="round"/><path d="M24 32h7M24 37h5" stroke="url(#${gid}_g)" stroke-width="2.6" stroke-linecap="round"/>`
   ],
   // 1: 포근한 디저트 카페 (12단계)
   [
    // 1. 고운 밀가루 (핑크 리본 달린 통통 밀가루 주머니 + 하트 라벨 + 밀 이삭)
    `<ellipse cx="24" cy="41" rx="14" ry="3" fill="#0004"/><path d="M16 11c2 3 5 4 8 4s6-1 8-4l2 5-3 3H17l-3-3z" fill="#fff7ed" stroke="#fed7aa" stroke-width="1.2"/><path d="M12 20c0-3 24-3 24 0l3 16c0 5-30 5-30 0z" fill="url(#${gid}_cr)" stroke="#fed7aa" stroke-width="1.3"/><rect x="16" y="16.5" width="16" height="3" rx="1.5" fill="url(#${gid}_pk)"/><path d="M24 18l-4-3v5zm0 0l4-3v5z" fill="#f472b6"/><circle cx="24" cy="28" r="5.5" fill="#fff1f2" stroke="#fbcfe8" stroke-width="1"/><path d="M24 25v6M21.5 27l2.5-2 2.5 2M21.5 29.5l2.5-2 2.5 2" fill="none" stroke="#d97706" stroke-width="1.4" stroke-linecap="round"/><circle cx="14" cy="40" r="1.4" fill="#fff"/><circle cx="34" cy="40.5" r="1.1" fill="#fff"/>`,
    // 2. 버터 반죽 (파스텔 핑크 도자기 볼 + 하트 + 몽글 휘핑크림 + 거품기)
    `<ellipse cx="24" cy="40" rx="14" ry="3" fill="#0004"/><path d="M9 24h30c0 11-6 16-15 16S9 35 9 24z" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1.3"/><path d="M24 30c-1.5-2-4-1-4 1.2 0 2 4 4.3 4 4.3s4-2.3 4-4.3c0-2.2-2.5-3.2-4-1.2z" fill="#fff1f2"/><ellipse cx="24" cy="24" rx="14" ry="4.6" fill="#fbcfe8" stroke="#fff" stroke-width="1"/><path d="M13 24c3-5 19-5 22 0-4 3-18 3-22 0z" fill="url(#${gid}_cr)"/><path d="M19 23c2-6 8-6 10 0" fill="#fff"/><path d="M33 8l-7 15" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M26 23c-3-4 1-10 4-9s2 7-4 9c-1-4 3-8 5-7" fill="none" stroke="#f472b6" stroke-width="1.3"/>`,
    // 3. 크루아상 (통통한 골든 버터 크루아상 + 하트 버터 + 슈가파우더)
    `<ellipse cx="24" cy="38" rx="15" ry="3.2" fill="#0004"/><path d="M7 31c1-8 8-15 17-15s16 7 17 15c-3 5-9 4-11 1-3 3-9 3-12 0-2 3-8 4-11-1z" fill="url(#${gid}_pt)" stroke="#92400e" stroke-width="1.2"/><path d="M14 21c1 4 1 8 0 11M20 17c1 5 1 11 0 15M28 17c-1 5-1 11 0 15M34 21c-1 4-1 8 0 11" stroke="#b45309" stroke-width="1.5" stroke-linecap="round"/><path d="M17 20q7-3 14 0" fill="none" stroke="#fff9" stroke-width="2" stroke-linecap="round"/><path d="M24 23c-1.2-1.6-3.2-.8-3.2 1 0 1.6 3.2 3.4 3.2 3.4s3.2-1.8 3.2-3.4c0-1.8-2-2.6-3.2-1z" fill="#fef08a" stroke="#f59e0b" stroke-width=".7"/>`,
    // 4. 딸기 타르트 (바삭 타르트 컵 + 생크림 물결 + 하트 딸기 + 민트)
    `<ellipse cx="24" cy="39" rx="14" ry="3" fill="#0004"/><path d="M9 26c2-2 4 0 6-2s4 0 6-2 4 0 6-2 4 0 6 2 4 0 6 4l-3 11H12z" fill="url(#${gid}_pt)" stroke="#fde68a" stroke-width="1.2"/><path d="M12 25q3 3 6 0t6 0 6 0 6 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M24 10c6 0 8 6 6 12-2 4-10 4-12 0-2-6 0-12 6-12z" fill="#fb7185" stroke="#fff" stroke-width="1"/><path d="M24 10l5-3.5M24 10l-5-2.5" stroke="#4ade80" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="21.5" cy="15" rx="1.6" ry="2.8" fill="#fff8" transform="rotate(-15 21.5 15)"/><circle cx="26" cy="16" r=".8" fill="#fef08a"/><circle cx="23" cy="20" r=".8" fill="#fef08a"/><circle cx="27" cy="20" r=".8" fill="#fef08a"/>`,
    // 5. 마카롱 세트 (고양이귀 민트/딸기/레몬 3단 파스텔 마카롱)
    `<ellipse cx="24" cy="40" rx="15" ry="3" fill="#0004"/><g><ellipse cx="16" cy="35" rx="9.5" ry="3" fill="#10b981"/><rect x="7" y="31.5" width="18" height="3" rx="1.5" fill="#fff"/><ellipse cx="16" cy="31" rx="9.5" ry="3.8" fill="url(#${gid}_mt)" stroke="#fff" stroke-width=".9"/></g><g><ellipse cx="32" cy="30" rx="9.5" ry="3" fill="#db2777"/><rect x="23" y="26.5" width="18" height="3" rx="1.5" fill="#fff1f2"/><ellipse cx="32" cy="26" rx="9.5" ry="3.8" fill="url(#${gid}_pk)" stroke="#fff" stroke-width=".9"/></g><g><path d="M16 14l2-5 4 3M30 14l-2-5-4 3" fill="#fde047" stroke="#fff" stroke-width=".9" stroke-linejoin="round"/><ellipse cx="23" cy="20" rx="9.5" ry="3" fill="#eab308"/><rect x="14" y="16.5" width="18" height="3" rx="1.5" fill="#fff"/><ellipse cx="23" cy="16" rx="9.5" ry="4" fill="url(#${gid}_cr)" stroke="#fff" stroke-width=".9"/><circle cx="20" cy="15.5" r="1" fill="#451a03"/><circle cx="26" cy="15.5" r="1" fill="#451a03"/><path d="M22 17q1 1.2 2 0" fill="none" stroke="#f472b6" stroke-width="1" stroke-linecap="round"/></g>`,
    // 6. 티라미수 (부드러운 3층 케이크 + 코코아 토핑 + 몽글 크림 + 초코 하트)
    `<ellipse cx="24" cy="40" rx="15" ry="3" fill="#0004"/><rect x="9" y="17" width="30" height="21" rx="5" fill="url(#${gid}_ch)" stroke="#fde68a88" stroke-width="1.2"/><rect x="9" y="23" width="30" height="4.5" fill="#fffbeb"/><rect x="9" y="30" width="30" height="4.5" fill="#fde68a"/><rect x="9" y="16" width="30" height="4.5" rx="2.2" fill="#451a03"/><path d="M13 16c2-5 6-5 8 0 2-6 6-6 8 0 2-5 6-5 8 0z" fill="#fff"/><path d="M24 9c-1.4-1.8-3.8-1-3.8 1.1 0 1.8 3.8 4 3.8 4s3.8-2.2 3.8-4c0-2.1-2.4-2.9-3.8-1.1z" fill="#78350f" stroke="#fde68a" stroke-width=".8"/>`,
    // 7. 과일 파르페 (레이스 글라스 + 파스텔 3단 + 토끼 아이스크림 + 웨이퍼 + 체리)
    `<ellipse cx="24" cy="41" rx="9" ry="2.4" fill="#0004"/><rect x="22" y="34" width="4" height="5" fill="#e2e8f0"/><ellipse cx="24" cy="40" rx="8" ry="2" fill="#fff" stroke="#fbcfe8" stroke-width="1"/><path d="M12 17h24l-5 17H17z" fill="#fff1f2dd" stroke="#fff" stroke-width="1.3"/><path d="M14.5 24h19l-1.5 5H16z" fill="url(#${gid}_pk)"/><path d="M16.5 29h15l-1 4h-13z" fill="url(#${gid}_mt)"/><path d="M30 8l5 2-4 10" stroke="url(#${gid}_pt)" stroke-width="3.2" stroke-linecap="round"/><path d="M17 14l-1.5-5 3.5 3M23 14l1.5-5-3.5 3" fill="#fff1f2" stroke="#fbcfe8" stroke-width=".9"/><circle cx="20" cy="14" r="5" fill="#fff" stroke="#fbcfe8" stroke-width=".9"/><circle cx="26.5" cy="12" r="4" fill="#fb7185" stroke="#fff" stroke-width=".8"/><circle cx="25" cy="10.8" r="1.1" fill="#fff8"/>`,
    // 8. 생크림 케이크 (구름 생크림 + 딸기 시럽 드리핑 + 하트 딸기 + 별 스프링클)
    `<ellipse cx="24" cy="39" rx="17" ry="3.4" fill="#fff" stroke="#fbcfe8" stroke-width="1.1"/><rect x="10" y="19" width="28" height="19" rx="5" fill="#fff" stroke="#fbcfe8" stroke-width="1.2"/><rect x="10" y="28" width="28" height="3.6" fill="url(#${gid}_pk)"/><path d="M10 20c2.5 5 4.5 0 7 4s4.5-2 7 3 4.5-3 7 1.5 4.5-3.5 7 0v-8.5H10z" fill="#fb7185"/><circle cx="16" cy="16" r="3" fill="#fb7185" stroke="#fff" stroke-width=".9"/><circle cx="24" cy="14" r="4.2" fill="#f43f5e" stroke="#fff" stroke-width=".9"/><circle cx="32" cy="16" r="3" fill="#fb7185" stroke="#fff" stroke-width=".9"/><path d="M24 9.5l3-2.5M24 9.5l-3-2" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/><circle cx="16" cy="34" r="1.2" fill="#fde047"/><circle cx="24" cy="35" r="1.2" fill="#34d399"/><circle cx="32" cy="34" r="1.2" fill="#f472b6"/>`,
    // 9. 2단 케이크 (파스텔 핑크 2단 + 큰 리본 나비매듭 + 레이스 크림 + 체리)
    `<ellipse cx="24" cy="40" rx="17" ry="3" fill="#fde68a"/><rect x="9" y="25" width="30" height="14" rx="4" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1.2"/><rect x="9" y="34" width="30" height="3" fill="#db2777"/><path d="M24 35.5l-5-3v6zm0 0l5-3v6z" fill="#fef08a"/><circle cx="24" cy="35.5" r="2" fill="#fff"/><rect x="14" y="14" width="20" height="11" rx="3.5" fill="#fff" stroke="#fbcfe8" stroke-width="1.2"/><path d="M14 15q3 3 6 0t7 0 7 0v-2H14z" fill="#f472b6"/><circle cx="24" cy="10.5" r="3.6" fill="#fb7185" stroke="#fff" stroke-width=".9"/><path d="M24 7l3-2" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round"/>`,
    // 10. 웨딩 케이크 (진주 레이스 3단 파스텔 케이크 + 장미 부케 + 리본)
    `<ellipse cx="24" cy="41" rx="17.5" ry="3" fill="url(#${gid}_g)"/><rect x="8" y="30" width="32" height="10" rx="3.5" fill="url(#${gid}_cr)" stroke="#fff" stroke-width="1.1"/><rect x="12" y="21" width="24" height="9" rx="3" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1.1"/><rect x="16" y="12" width="16" height="9" rx="3" fill="#fff" stroke="#fbcfe8" stroke-width="1.1"/><path d="M10 30q3.5 3 7 0t7 0 7 0 7 0M13 21q3.5 2.5 7 0t7 0 7 0" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="24" cy="8.5" r="3.6" fill="#fb7185" stroke="#fff" stroke-width="1"/><circle cx="19" cy="10" r="2.6" fill="#f472b6" stroke="#fff" stroke-width=".7"/><circle cx="29" cy="10" r="2.6" fill="#f472b6" stroke="#fff" stroke-width=".7"/><path d="M16 11l3-1M32 11l-3-1" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round"/>`,
    // 11. 디저트 타워 (금빛 3단 애프터눈 티 트레이 + 마카롱/컵케이크/타르트/토끼쿠키)
    `<circle cx="24" cy="8" r="2.5" fill="none" stroke="url(#${gid}_g)" stroke-width="2"/><line x1="24" y1="10" x2="24" y2="40" stroke="url(#${gid}_g)" stroke-width="2.5"/><ellipse cx="24" cy="36" rx="16.5" ry="3.5" fill="url(#${gid}_g)" stroke="#fff9" stroke-width=".9"/><ellipse cx="24" cy="25.5" rx="12.5" ry="3" fill="url(#${gid}_g)" stroke="#fff9" stroke-width=".9"/><ellipse cx="24" cy="16" rx="8.5" ry="2.5" fill="url(#${gid}_g)" stroke="#fff9" stroke-width=".9"/><rect x="12" y="30" width="7" height="5" rx="2" fill="url(#${gid}_pk)" stroke="#fff" stroke-width=".7"/><rect x="29" y="30" width="7" height="5" rx="2" fill="url(#${gid}_mt)" stroke="#fff" stroke-width=".7"/><circle cx="18.5" cy="21" r="3" fill="#fb7185" stroke="#fff" stroke-width=".8"/><circle cx="29.5" cy="21" r="3" fill="#fde047" stroke="#fff" stroke-width=".8"/><circle cx="24" cy="12" r="3" fill="#fff" stroke="#f472b6" stroke-width=".9"/>`,
    // 12. 파티시에 왕관 (핑크 벨벳 쿠션 + 하트/딸기 보석 파스텔 황금 왕관)
    `<ellipse cx="24" cy="39" rx="16" ry="3.5" fill="#be185d" stroke="#fbcfe8" stroke-width=".9"/><path d="M8 35l4-18 7.5 8L24 11l4.5 14 7.5-8 4 18z" fill="url(#${gid}_g)" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/><rect x="9" y="34" width="30" height="5" rx="2.5" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1"/><path d="M24 23c-1.4-1.8-3.8-1-3.8 1.1 0 1.8 3.8 4 3.8 4s3.8-2.2 3.8-4c0-2.1-2.4-2.9-3.8-1.1z" fill="#fb7185" stroke="#fff" stroke-width=".9"/><circle cx="15" cy="29" r="2.2" fill="#34d399" stroke="#fff" stroke-width=".6"/><circle cx="33" cy="29" r="2.2" fill="#67e8f9" stroke="#fff" stroke-width=".6"/><circle cx="24" cy="10" r="2.4" fill="#fff"/>`
   ],
   // 2: 전설의 대장간 (12단계)
   [
    // 1. 철광석 (거친 바위 + 빛나는 철맥)
    `<polygon points="12,35 10,19 23,10 37,19 34,36 21,38" fill="#475569" stroke="#94a3b8" stroke-width="1.4"/><polygon points="12,35 10,19 23,10 21,38" fill="#334155"/><path d="M18 17l6 5-3 6M28 19l3 7" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/><circle cx="29" cy="17" r="2" fill="#93c5fd"/>`,
    // 2. 구리 주괴 (3D 잉곳 2개 겹침)
    `<polygon points="8,35 14,24 32,24 26,35" fill="url(#${gid})"/><polygon points="26,35 32,24 35,28 29,38 11,38 8,35" fill="#9a3412"/><polygon points="15,24 21,13 39,13 33,24" fill="url(#${gid}_r)" stroke="#fed7aa" stroke-width="1"/><polygon points="33,24 39,13 41,17 35,27 17,27 15,24" fill="#c2410c"/>`,
    // 3. 단검 (강철 양날 + 가죽 그립)
    `<polygon points="36,10 29,22 25,18" fill="#f8fafc"/><polygon points="36,10 25,18 20,25 22,27" fill="#cbd5e1"/><path d="M17 22l9 9" stroke="url(#${gid}_g)" stroke-width="3.2" stroke-linecap="round"/><path d="M12 36l7-7" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/><circle cx="11" cy="37" r="2.5" fill="url(#${gid}_g)"/>`,
    // 4. 브로드소드 (넓은 검신 + 중앙 능선 + 루비 폼멜)
    `<polygon points="38,8 30,22 26,18" fill="#e0f2fe"/><polygon points="38,8 26,18 17,29 20,32" fill="#60a5fa"/><path d="M14 24l10 10" stroke="url(#${gid}_g)" stroke-width="3.8" stroke-linecap="round"/><path d="M10 38l7-7" stroke="#92400e" stroke-width="4.8" stroke-linecap="round"/><circle cx="9" cy="39" r="3" fill="#ef4444" stroke="#fde047" stroke-width="1"/>`,
    // 5. 기사의 방패 (은빛 림 + 문장 + 리벳)
    `<path d="M11 10h26v14c0 11-13 16-13 16s-13-5-13-16z" fill="url(#${gid})" stroke="#e2e8f0" stroke-width="2.2"/><path d="M24 10v29c0 0-12-5-12-15V10z" fill="#0002"/><path d="M24 15v18M17 22h14" stroke="#fef08a" stroke-width="2.8" stroke-linecap="round"/><circle cx="15" cy="14" r="1.2" fill="#fff"/><circle cx="33" cy="14" r="1.2" fill="#fff"/>`,
    // 6. 미스릴 창 (마력 창날 + 날개 가드)
    `<path d="M9 39L32 16" stroke="#78350f" stroke-width="3.6" stroke-linecap="round"/><polygon points="40,8 27,13 35,21" fill="url(#${gid}_r)" stroke="#fff" stroke-width="1.2"/><path d="M25 17l6 6" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>`,
    // 7. 룬 도끼 (거대 양날 + 청록 룬 각인)
    `<path d="M14 39L32 12" stroke="#78350f" stroke-width="4" stroke-linecap="round"/><path d="M23 11c10-1 16 6 14 16-5-3-10-8-14-16z" fill="url(#${gid})" stroke="#e2e8f0" stroke-width="1.3"/><path d="M29 16l3 4-2 3" fill="none" stroke="#5eead4" stroke-width="1.8" stroke-linecap="round"/>`,
    // 8. 화염 마검 (불꽃 오라 + 용암 검신)
    `<path d="M24 16c6-7 13-9 15-8-1 5-4 11-9 16" fill="#f9731655"/><polygon points="39,9 18,30 15,27" fill="#fb7185" stroke="#fde047" stroke-width="1.5"/><path d="M13 24l11 11" stroke="url(#${gid}_g)" stroke-width="4" stroke-linecap="round"/><path d="M9 39l6-6" stroke="#450a0a" stroke-width="4.5" stroke-linecap="round"/>`,
    // 9. 용비늘 갑옷 (흉갑 + 금빛 견갑 + 망토)
    `<path d="M10 15l14-5 14 5 4 11-6 14H12L6 26z" fill="url(#${gid})" stroke="url(#${gid}_g)" stroke-width="2"/><path d="M16 20q8 4 16 0M15 26q9 4 18 0M17 32q7 3 14 0" fill="none" stroke="#fde04788" stroke-width="1.6"/>`,
    // 10. 천공의 활 (곡선 보우 + 빛나는 마력 화살)
    `<path d="M15 9c16 6 16 24 0 30" fill="none" stroke="url(#${gid}_g)" stroke-width="3.8" stroke-linecap="round"/><line x1="15" y1="9" x2="15" y2="39" stroke="#e2e8f0" stroke-width="1.5"/><line x1="15" y1="24" x2="39" y2="24" stroke="#67e8f9" stroke-width="2.5"/><polygon points="41,24 34,20 34,28" fill="#cffafe"/>`,
    // 11. 성검 엑스칼리버 (빛기둥 + 천사 날개 가드)
    `<polygon points="24,5 28,28 20,28" fill="#fff" stroke="#fde047" stroke-width="1.5"/><path d="M12 28c4-4 8-2 12 0 4-2 8-4 12 0-4 3-8 4-12 2-4 2-8 1-12-2z" fill="url(#${gid}_g)"/><rect x="22" y="30" width="4" height="9" rx="1.5" fill="#1e3a8a"/><circle cx="24" cy="40" r="2.8" fill="url(#${gid}_g)"/>`,
    // 12. 신화의 왕좌검 (초월 성검 + 후광 + 룬 고리)
    `<circle cx="24" cy="20" r="14" fill="none" stroke="#fde04788" stroke-width="1.5" stroke-dasharray="3 2"/><polygon points="24,4 29,28 19,28" fill="url(#${gid}_g)" stroke="#fff" stroke-width="1.5"/><path d="M11 28h26" stroke="#fde047" stroke-width="4.5" stroke-linecap="round"/><rect x="22" y="30" width="4" height="10" rx="1.5" fill="#991b1b"/><circle cx="24" cy="18" r="3" fill="#fb7185" stroke="#fff" stroke-width="1"/>`
   ]
  ];
  const trans=[
   // 0: 연금 공방 초월 8종 (13~20, 21+ 순환)
   [
    // 13. 오로라 프리즘 (공중 부양 삼각 프리즘 + 무지개 굴절 광선)
    `<path d="M7 28l11-5M30 22l12-4M31 27l11 3" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/><path d="M30 24l12 0" stroke="#67e8f9" stroke-width="2" stroke-linecap="round"/><path d="M30 29l10 6" stroke="#f472b6" stroke-width="2" stroke-linecap="round"/><polygon points="24,8 37,35 11,35" fill="url(#${gid})" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><polygon points="24,13 31,32 17,32" fill="#fff3"/>`,
    // 14. 불사조 연금 성배 (황금 날개 성배 + 불사조 정수)
    `<path d="M10 15c4 1 6 5 7 9-5-1-8-4-7-9zM38 15c-4 1-6 5-7 9 5-1 8-4 7-9z" fill="url(#${gid}_g)"/><path d="M16 14h16l-3 14c-1 4-9 4-10 0z" fill="url(#${gid}_r)" stroke="#fff" stroke-width="1.3"/><rect x="22" y="29" width="4" height="7" fill="url(#${gid}_g)"/><rect x="16" y="36" width="16" height="4" rx="2" fill="url(#${gid}_g)"/><circle cx="24" cy="11" r="3.2" fill="#fff"/>`,
    // 15. 피닉스 깃펜 & 잉크 (불꽃 깃털 펜 + 은하수 잉크병)
    `<ellipse cx="17" cy="39" rx="8" ry="2.2" fill="#0004"/><path d="M11 26h12l2 12H9z" fill="url(#${gid})" stroke="#fff" stroke-width="1.2"/><rect x="13" y="22" width="8" height="4" rx="1" fill="url(#${gid}_g)"/><path d="M18 30L36 8c-2 9-7 16-14 20z" fill="url(#${gid}_r)" stroke="#fef08a" stroke-width="1.1"/><path d="M18 30L35 9" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`,
    // 16. 시공의 모래시계 (황금 모래시계 + 별빛 모래)
    `<rect x="13" y="9" width="22" height="3.5" rx="1.5" fill="url(#${gid}_g)"/><rect x="13" y="35.5" width="22" height="3.5" rx="1.5" fill="url(#${gid}_g)"/><path d="M16 12.5h16L25 24l7 11.5H16L23 24z" fill="url(#${gid}_r)" stroke="#fff" stroke-width="1.3"/><circle cx="24" cy="24" r="2.5" fill="#fef08a"/>`,
    // 17. 천상의 별빛 하프 (황금 하프 프레임 + 빛나는 별빛 현)
    `<path d="M14 38V13c0-5 8-6 11-2 4 5 11 1 11 8v19z" fill="none" stroke="url(#${gid}_g)" stroke-width="2.8" stroke-linejoin="round"/><rect x="11" y="36" width="26" height="4" rx="2" fill="url(#${gid}_g)"/><line x1="18" y1="13" x2="18" y2="36" stroke="#fef08a" stroke-width="1.3"/><line x1="22.5" y1="14" x2="22.5" y2="36" stroke="#67e8f9" stroke-width="1.3"/><line x1="27" y1="16" x2="27" y2="36" stroke="#f472b6" stroke-width="1.3"/><line x1="31.5" y1="18" x2="31.5" y2="36" stroke="#fef08a" stroke-width="1.3"/><circle cx="14" cy="13" r="2.4" fill="#fff"/>`,
    // 18. 마력의 호롱램프 (아라비안 황금 램프 + 별빛 마력 연기)
    `<ellipse cx="24" cy="39" rx="11" ry="2.5" fill="url(#${gid}_g)"/><path d="M12 31c4-5 19-5 24 0-3 6-19 6-24 0z" fill="url(#${gid}_g)" stroke="#fff8" stroke-width="1.1"/><path d="M35 30c5-1 5-7 0-7M13 30l-5-4" fill="none" stroke="url(#${gid}_g)" stroke-width="2.4" stroke-linecap="round"/><path d="M19 25c0-6 7-8 4-15 4 3 6 8 2 15z" fill="url(#${gid}_r)"/><circle cx="23" cy="13" r="2.2" fill="#fff"/>`,
    // 19. 부유 연금 첨탑 (구름 위 부유 마법 사원 + 첨탑 + 마법진 코어)
    `<ellipse cx="24" cy="39" rx="15" ry="3.2" fill="#e9d5ff66"/><path d="M13 24h22v12H13z" fill="url(#${gid})" stroke="#fff" stroke-width="1.2"/><polygon points="12,24 16,13 20,24" fill="url(#${gid}_g)"/><polygon points="28,24 32,13 36,24" fill="url(#${gid}_g)"/><polygon points="18,24 24,7 30,24" fill="url(#${gid}_r)" stroke="#fff" stroke-width="1.1"/><rect x="21" y="29" width="6" height="7" rx="3" fill="#fef08a"/><circle cx="24" cy="6.5" r="2" fill="#fff"/>`,
    // 20. 별빛 세계수 (황금 줄기 + 은하수 수관 + 빛나는 별 열매)
    `<path d="M21 39c0-6 1-11 0-15h6c-1 4 0 9 0 15l4 2H17z" fill="url(#${gid}_g)"/><circle cx="24" cy="17" r="11" fill="url(#${gid})" stroke="#fff" stroke-width="1.2"/><circle cx="16" cy="21" r="6.5" fill="url(#${gid}_r)"/><circle cx="32" cy="21" r="6.5" fill="url(#${gid}_r)"/><circle cx="24" cy="12" r="2.5" fill="#fef08a"/><circle cx="17" cy="20" r="2" fill="#67e8f9"/><circle cx="31" cy="19" r="2" fill="#fff"/>`
   ],
   // 1: 디저트 카페 초월 8종 (13~20, 21+ 순환)
   [
    // 13. 에메랄드 보석 파르페 (크리스탈 컵 + 민트 에메랄드 젤리 + 별빛 아이스크림)
    `<ellipse cx="24" cy="41" rx="9" ry="2.4" fill="#0004"/><rect x="22" y="34" width="4" height="5" fill="url(#${gid}_g)"/><ellipse cx="24" cy="40" rx="8.5" ry="2" fill="url(#${gid}_g)"/><path d="M12 17h24l-5 17H17z" fill="#ecfdf5dd" stroke="#fff" stroke-width="1.3"/><path d="M14.5 24h19l-1.5 5H16z" fill="url(#${gid}_mt)"/><path d="M16.5 29h15l-1 4h-13z" fill="#6ee7b7"/><path d="M30 8l5 2-4 10" stroke="url(#${gid}_g)" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="14" r="4.5" fill="url(#${gid}_cr)" stroke="#fff" stroke-width=".9"/><circle cx="28" cy="14" r="4.5" fill="url(#${gid}_mt)" stroke="#fff" stroke-width=".9"/><circle cx="23.5" cy="11" r="4.8" fill="#fff" stroke="#f472b6" stroke-width="1.2"/>`,
    // 14. 로열 초코 분수 타워 (골드 3단 분수 + 달콤 초코 폭포 + 하트 딸기)
    `<ellipse cx="24" cy="39" rx="16.5" ry="3.5" fill="url(#${gid}_g)"/><path d="M11 36c2-9 24-9 26 0z" fill="url(#${gid}_ch)" stroke="#fde68a88" stroke-width="1"/><ellipse cx="24" cy="27" rx="12" ry="3" fill="url(#${gid}_g)"/><path d="M15 25c2-7 16-7 18 0z" fill="url(#${gid}_ch)"/><path d="M18 26v8M24 27v8M30 26v8" stroke="#4a2511" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="24" cy="18" rx="7.5" ry="2.4" fill="url(#${gid}_g)"/><path d="M24 10c-1.5-2-4-1-4 1.2 0 2 4 4.3 4 4.3s4-2.3 4-4.3c0-2.2-2.5-3.2-4-1.2z" fill="#fb7185" stroke="#fff" stroke-width=".9"/><circle cx="14" cy="35" r="2.6" fill="#fb7185" stroke="#fff" stroke-width=".7"/><circle cx="34" cy="35" r="2.6" fill="#fde047" stroke="#fff" stroke-width=".7"/>`,
    // 15. 은하수 크레페 케이크 (무지개 파스텔 크레페 5겹 + 은하수 글레이즈 + 금빛 초승달)
    `<ellipse cx="24" cy="40" rx="16" ry="3" fill="#0004"/><rect x="9" y="20" width="30" height="18" rx="5" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1.3"/><path d="M9 24h30" stroke="#fef08a" stroke-width="1.6"/><path d="M9 28h30" stroke="#bbf7d0" stroke-width="1.6"/><path d="M9 32h30" stroke="#bfdbfe" stroke-width="1.6"/><path d="M9 21c3 4 5 0 8 3s4-2 7 2 5-3 7 1 5-3 8 0v-6H9z" fill="#4338ca"/><path d="M24 8.5a6.5 6.5 0 1 0 6.5 7.5 5 5 0 1 1-6.5-7.5z" fill="#fef08a" stroke="#fff" stroke-width=".7"/><circle cx="30" cy="14" r="2" fill="#fff"/>`,
    // 16. 천상의 티 파티 세트 (파스텔 핑크 티포트 + 찻잔 + 하트 김)
    `<ellipse cx="24" cy="38" rx="16.5" ry="3.2" fill="url(#${gid}_g)"/><circle cx="21" cy="26" r="9.5" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1.3"/><ellipse cx="21" cy="18" rx="5.5" ry="2" fill="url(#${gid}_g)"/><circle cx="21" cy="14.5" r="2.3" fill="#fef08a" stroke="#fff" stroke-width=".9"/><path d="M21 24c-1.2-1.5-3.2-.8-3.2 1 0 1.6 3.2 3.3 3.2 3.3s3.2-1.7 3.2-3.3c0-1.8-2-2.5-3.2-1z" fill="#fff1f2"/><path d="M30 22c5.5 0 5.5 8 0 8" fill="none" stroke="url(#${gid}_g)" stroke-width="2.4"/><path d="M12 24l-5-3" stroke="url(#${gid}_g)" stroke-width="2.8" stroke-linecap="round"/><path d="M31 32h9l-1.5 5h-6z" fill="#fff" stroke="url(#${gid}_pk)" stroke-width="1.1"/><path d="M19 10c-1-2 2-3 1-5M24 10c-1-2 2-3 1-5" fill="none" stroke="#fff9" stroke-width="1.3" stroke-linecap="round"/>`,
    // 17. 그랑 크라운 케이크 (천사 날개 + 파스텔 케이크 + 리본 + 시안 다이아 티아라)
    `<ellipse cx="24" cy="40" rx="15" ry="3" fill="#0004"/><path d="M11 23c-5-4-4-11 2-11 3 3 5 6 5 9M37 23c5-4 4-11-2-11-3 3-5 6-5 9" fill="#fff" stroke="#fbcfe8" stroke-width="1"/><rect x="12" y="20" width="24" height="18" rx="4.5" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1.3"/><rect x="12" y="29" width="24" height="3.5" fill="url(#${gid}_g)"/><path d="M12 21q3 3 6 0t6 0 6 0 6 0v-2H12z" fill="#fff"/><polygon points="24,6 28,14 24,18 20,14" fill="#67e8f9" stroke="#fff" stroke-width="1.1"/>`,
    // 18. 별빛 샹들리에 케이크 (2단 파스텔 케이크 + 진주 가랜드 + 촛불 3개)
    `<ellipse cx="24" cy="40" rx="16" ry="3" fill="#0004"/><rect x="10" y="27" width="28" height="12" rx="4" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1.2"/><rect x="15" y="17" width="18" height="10" rx="3.5" fill="url(#${gid}_cr)" stroke="#fff" stroke-width="1.2"/><path d="M11 30q6.5 4 13 0t13 0" fill="none" stroke="#fff" stroke-width="1.5"/><rect x="15" y="12" width="2.2" height="5" rx="1" fill="#f472b6"/><rect x="23" y="10" width="2.2" height="7" rx="1" fill="#34d399"/><rect x="31" y="12" width="2.2" height="5" rx="1" fill="#60a5fa"/><circle cx="16.1" cy="10.2" r="2.1" fill="#fde047"/><circle cx="24.1" cy="8" r="2.6" fill="#fff"/><circle cx="32.1" cy="10.2" r="2.1" fill="#fde047"/>`,
    // 19. 신화의 슈가 캐슬 (솜사탕 구름 + 3첨탑 파스텔 슈가 캐슬 + 하트 문)
    `<ellipse cx="24" cy="40" rx="17" ry="3.2" fill="#fbcfe8"/><rect x="11" y="22" width="26" height="17" rx="3" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1.3"/><polygon points="10,22 14.5,11 19,22" fill="url(#${gid}_mt)" stroke="#fff" stroke-width=".9"/><polygon points="29,22 33.5,11 38,22" fill="url(#${gid}_mt)" stroke="#fff" stroke-width=".9"/><polygon points="18.5,22 24,6 29.5,22" fill="url(#${gid}_g)" stroke="#fff" stroke-width="1.2"/><rect x="20.5" y="29" width="7" height="10" rx="3.5" fill="#fff1f2" stroke="#fff" stroke-width="1"/><circle cx="24" cy="5.5" r="2" fill="#fff"/><path d="M24 32c-.9-1.2-2.4-.6-2.4.7 0 1.2 2.4 2.5 2.4 2.5s2.4-1.3 2.4-2.5c0-1.3-1.5-1.9-2.4-.7z" fill="#fb7185"/>`,
    // 20. 영원의 오로라 뷔페 (황금 연회 트레이 + 유리 돔 + 파스텔 보석 케이크)
    `<ellipse cx="24" cy="38" rx="18" ry="3.8" fill="url(#${gid}_g)" stroke="#fff" stroke-width=".9"/><path d="M9 36c2-17 28-17 30 0z" fill="url(#${gid}_pk)" stroke="#fff" stroke-width="1.4"/><path d="M12 34c3-11 21-11 24 0" fill="#fff4"/><circle cx="17" cy="26" r="3.4" fill="#fef08a" stroke="#fff" stroke-width=".8"/><circle cx="31" cy="26" r="3.4" fill="#67e8f9" stroke="#fff" stroke-width=".8"/><circle cx="24" cy="29" r="3.8" fill="url(#${gid}_mt)" stroke="#fff" stroke-width=".9"/><polygon points="24,7 28,15 24,20 20,15" fill="#fff" stroke="#67e8f9" stroke-width="1"/>`
   ],
   // 2: 전설의 대장간 초월 8종 (13~20, 21+ 순환)
   [
    // 13. 드래곤 할버드
    `<line x1="24" y1="7" x2="24" y2="41" stroke="url(#${gid}_g)" stroke-width="3.2" stroke-linecap="round"/><path d="M24 12c-10 0-14 6-12 13 5-2 9-5 12-13zM24 12c10 0 14 6 12 13-5-2-9-5-12-13z" fill="url(#${gid})" stroke="#fff" stroke-width="1.2"/><polygon points="24,5 27,13 21,13" fill="#fff"/>`,
    // 14. 천공의 성운 방패
    `<path d="M10 12h28v13c0 11-14 16-14 16S10 36 10 25z" fill="url(#${gid}_r)" stroke="#fef08a" stroke-width="2"/><polygon points="24,15 27,22 34,22 28,26 30,33 24,29 18,33 20,26 14,22 21,22" fill="#fef08a"/>`,
    // 15. 심판의 룬 대검
    `<polygon points="24,4 30,27 18,27" fill="url(#${gid})" stroke="#fff" stroke-width="1.5"/><path d="M10 27c4-5 9-3 14 0 5-3 10-5 14 0-5 4-10 5-14 2-4 3-9 2-14-2z" fill="url(#${gid}_g)"/><rect x="22" y="29" width="4" height="10" rx="1.5" fill="#1e1b4b"/><circle cx="24" cy="18" r="2.8" fill="#fef08a"/>`,
    // 16. 아스트랄 전신 갑옷
    `<circle cx="24" cy="12" r="5.5" fill="url(#${gid}_g)" stroke="#fff" stroke-width="1.2"/><path d="M9 19l15-3 15 3 3 11-7 10H13L6 30z" fill="url(#${gid}_r)" stroke="#fef08a" stroke-width="1.8"/><path d="M24 19v17M16 25h16" stroke="#fff9" stroke-width="2"/>`,
    // 17. 창세의 신기 트라이던트
    `<line x1="24" y1="8" x2="24" y2="41" stroke="url(#${gid}_g)" stroke-width="3.2" stroke-linecap="round"/><path d="M14 11v10c0 5 20 5 20 0V11" fill="none" stroke="url(#${gid})" stroke-width="3" stroke-linecap="round"/><polygon points="24,5 27,13 21,13" fill="#fef08a"/><polygon points="14,7 16.5,13 11.5,13" fill="#fff"/><polygon points="34,7 36.5,13 31.5,13" fill="#fff"/>`,
    // 18. 태초의 용신 대검
    `<polygon points="24,4 31,26 17,26" fill="url(#${gid}_r)" stroke="#fef08a" stroke-width="1.5"/><path d="M9 24l7 5h16l7-5-4 8H13z" fill="url(#${gid}_g)"/><rect x="22" y="31" width="4" height="9" rx="1.5" fill="#7c2d12"/><circle cx="24" cy="16" r="3.2" fill="#fff"/>`,
    // 19. 성좌의 무한 건틀릿
    `<path d="M13 20l4-9h14l4 9-3 16H16z" fill="url(#${gid}_g)" stroke="#fff" stroke-width="1.4"/><circle cx="24" cy="24" r="4" fill="url(#${gid}_r)" stroke="#fff" stroke-width="1.2"/><circle cx="18" cy="16" r="2" fill="#67e8f9"/><circle cx="24" cy="15" r="2" fill="#f472b6"/><circle cx="30" cy="16" r="2" fill="#34d399"/>`,
    // 20. 우주의 제네시스 해머
    `<line x1="24" y1="16" x2="24" y2="41" stroke="url(#${gid}_g)" stroke-width="3.6" stroke-linecap="round"/><rect x="10" y="9" width="28" height="14" rx="4" fill="url(#${gid}_r)" stroke="#fef08a" stroke-width="1.8"/><circle cx="24" cy="16" r="4.2" fill="#fff"/>`
   ]
  ];
  const baseIdx=lv<=20?lv-1:(lv-21)%20;
  const body=baseIdx<12?(shapes[ti][baseIdx]||shapes[0][0]):trans[ti][baseIdx-12];
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${defs}${aura}${body}</svg>`;
 }

 function genSvg(ti){
  if(ti===0)return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 22c0 12 6 19 14 19s14-7 14-19H10z" fill="#6d28d9" stroke="#ffd98e" stroke-width="2"/><ellipse cx="24" cy="22" rx="14" ry="4.5" fill="#c084fc" stroke="#ffd98e" stroke-width="1.6"/><circle cx="20" cy="12" r="3" fill="#fde047"/><circle cx="28" cy="9" r="2.2" fill="#f472b6"/></svg>`;
  if(ti===1)return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="9" y="13" width="30" height="26" rx="5" fill="#9d174d" stroke="#fde68a" stroke-width="2"/><rect x="14" y="19" width="20" height="12" rx="3" fill="#fef3c7"/><circle cx="17" cy="35" r="2" fill="#fde68a"/><circle cx="24" cy="35" r="2" fill="#fde68a"/><circle cx="31" cy="35" r="2" fill="#fde68a"/></svg>`;
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 20h32l-5 8H16z" fill="#475569" stroke="#fde047" stroke-width="1.8"/><rect x="19" y="28" width="10" height="8" fill="#334155"/><rect x="13" y="36" width="22" height="4" rx="2" fill="#64748b"/><circle cx="24" cy="12" r="4" fill="#fb923c"/></svg>`;
 }

 const initTheme=()=>{
  const b=Array(20).fill(null);b[6]={lv:1};b[7]={lv:1};
  return {
   gold:60,stars:0,xp:0,lv:1,energy:30,board:b,storage:[null,null,null,null],showcase:[],
   orders:[null,null],seen:[1],roundMaxLv:1,up:{spawn:0,speed:0,luck:0,price:0,store:0,auto:0,gold:0,fev:0,star:0},
   awaken:0,autoOn:true,feverUntil:0,feverMeter:0,totalMerges:0,totalOrders:0
  };
 };

 let data={active:0,lastSeen:Date.now(),themes:[0,1,2].map(initTheme)},saved=true;
 try{
  const raw=JSON.parse(localStorage.getItem(key));
  if(raw&&Array.isArray(raw.themes)&&raw.themes.length===3){
   data.active=Number.isInteger(raw.active)?Math.max(0,Math.min(2,raw.active)):0;
   data.lastSeen=Number.isFinite(raw.lastSeen)?raw.lastSeen:Date.now();
   data.themes=raw.themes.map(t=>{
    const def=initTheme();
    if(!t||!Array.isArray(t.board)||t.board.length!==20)return def;
    const up={...def.up,...(t.up||{})};
    const cap=Math.min(12,4+(up.store||0)*2);
    const board=t.board.map(c=>c&&Number.isInteger(c.lv)&&c.lv>=1?{lv:c.lv}:null);
    const storage=Array.from({length:cap},(_,i)=>{const c=Array.isArray(t.storage)?t.storage[i]:null;return c&&Number.isInteger(c.lv)&&c.lv>=1?{lv:c.lv}:null});
    const showcase=Array.isArray(t.showcase)?t.showcase.filter(c=>c&&Number.isInteger(c.lv)&&c.lv>=13).slice(0,3).map(c=>({lv:c.lv})):[];
    const curMax=Math.max(1,...board.filter(Boolean).map(c=>c.lv),...storage.filter(Boolean).map(c=>c.lv),...showcase.map(c=>c.lv));
    const seen=Array.isArray(t.seen)&&t.seen.length?[...t.seen]:[1];
    board.concat(storage,showcase).forEach(c=>{if(c&&!seen.includes(c.lv))seen.push(c.lv)});
    return {
     ...def,...t,
     board,storage,showcase,
     autoOn:t.autoOn!==false,
     roundMaxLv:Number.isInteger(t.roundMaxLv)?Math.max(t.roundMaxLv,curMax):curMax,
     orders:Array.isArray(t.orders)&&t.orders.length===2?t.orders:def.orders,
     seen,
     up
    };
   });
  }
 }catch{}

 function save(){
  data.lastSeen=Date.now();
  try{localStorage.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}
 }

 const T=()=>data.themes[data.active];
 const maxEnergy=t=>30+t.up.speed*6;
 const maxSpawnLv=t=>Math.min(12,1+Math.floor(t.up.spawn/3));
 const storageCap=t=>Math.min(12,4+(t.up.store||0)*2);
 const needXp=lv=>40+lv*25;
 const multAll=t=>(1+t.awaken*1.0)*(1+t.up.gold*0.35)*(1+(t.showcase?.length||0)*0.35);
 const calcPps=t=>t.board.concat(t.storage).reduce((s,c)=>s+(c&&c.lv>=2?Math.pow(1.9,c.lv-2)*0.5*multAll(t):0),0);
 const tier2Unlocked=t=>t.up.spawn>=4&&t.up.speed>=4&&t.up.luck>=3&&t.up.price>=4;

 const orderDur=(lv,preferHigh)=>(preferHigh?180+Math.min(20,lv)*6:90+Math.min(20,lv)*4)*1000;
 function fmtOrderTime(ms){
  const sec=Math.max(0,Math.ceil(ms/1000)),m=Math.floor(sec/60),s=sec%60;
  return m?`${m}:${String(s).padStart(2,'0')}`:`${s}s`;
 }
 function makeOrder(t,preferHigh=false){
  const ti=Math.max(0,data.themes.indexOf(t));
  const th=THEMES[ti>=0?ti:data.active];
  const curMax=Math.max(1,...t.board.filter(Boolean).map(c=>c.lv),...t.storage.filter(Boolean).map(c=>c.lv));
  const top=Math.max(2,t.roundMaxLv||1,curMax),base=maxSpawnLv(t);
  let minLv,maxLv;
  if(preferHigh){
   minLv=top>=6?Math.max(2,top-3):2;
   maxLv=top;
  }else{
   minLv=top<=5?2:Math.max(2,Math.min(top-2,base));
   maxLv=top<=4?top:Math.max(minLv,Math.min(top-2,base+4));
  }
  const lv=minLv+Math.floor(Math.random()*(maxLv-minLv+1));
  const who=th.guests[Math.floor(Math.random()*th.guests.length)];
  const mult=(1+t.up.price*0.25)*multAll(t);
  const rewardGold=Math.round((16+Math.pow(2.05,lv)*4.5)*mult);
  const rewardStars=(lv>=5?Math.max(1,Math.floor(lv/3)):0)+t.up.star;
  return {who,lv,rewardGold,rewardStars,expiresAt:Date.now()+orderDur(lv,preferHigh)};
 }
 function ensureOrders(t){
  for(let i=0;i<2;i++){
   if(!t.orders[i])t.orders[i]=makeOrder(t,i===1);
   else if(!t.orders[i].expiresAt)t.orders[i].expiresAt=Date.now()+orderDur(t.orders[i].lv,i===1);
  }
 }
 data.themes.forEach(ensureOrders);

 let modal=null,bookLv=null,sel=null,offlineBanner='',toastText='',floatFX=null,ticker=0,audioCtx=null,isDragging=false;
 function tone(hz,dur=.09,vol=.04){
  if(!hub.sound())return;
  try{
   audioCtx??=new AudioContext();audioCtx.resume();
   const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;
   o.type='triangle';o.frequency.setValueAtTime(hz,t);
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.015);
   g.gain.exponentialRampToValueAtTime(.0001,t+dur);
   o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+dur+.02);
  }catch{}
 }

 function settleOffline(){
  const now=Date.now(),sec=Math.floor((now-data.lastSeen)/1000);
  if(sec<12)return;
  const capSec=Math.min(sec,8*3600);
  let totalG=0;
  data.themes.forEach(t=>{
   const pps=calcPps(t);
   const g=Math.floor(pps*capSec);
   t.gold+=g;
   if(t===T())totalG=g;
   const regen=Math.floor(capSec/Math.max(1.5,4-t.up.speed*0.35));
   t.energy=Math.min(maxEnergy(t),t.energy+regen);
  });
  data.lastSeen=now;save();
  if(totalG>0){
   const min=Math.max(1,Math.floor(capSec/60));
   offlineBanner=`${min}분 동안 공방이 돌아가 +${totalG.toLocaleString()}G를 모았어요!`;
  }
 }

 function hasItem(t,lv){
  const match=c=>c&&(c.lv===lv||(lv>=12&&c.lv>=lv));
  return t.board.some(match)||t.storage.some(match);
 }
 function consumeItem(t,lv){
  const bi=t.board.findIndex(c=>c&&c.lv===lv);
  if(bi>=0){t.board[bi]=null;return lv}
  const si=t.storage.findIndex(c=>c&&c.lv===lv);
  if(si>=0){t.storage[si]=null;return lv}
  if(lv>=12){
   let bestArr=null,bestIdx=-1,bestLv=Infinity;
   [t.board,t.storage].forEach(arr=>arr.forEach((c,i)=>{if(c&&c.lv>=lv&&c.lv<bestLv){bestLv=c.lv;bestArr=arr;bestIdx=i}}));
   if(bestArr){bestArr[bestIdx]=null;return bestLv}
  }
  return 0;
 }
 function addXp(t,amt){
  t.xp+=amt;
  while(t.xp>=needXp(t.lv)){
   t.xp-=needXp(t.lv);t.lv++;t.stars+=2;
   toastText=`공방 Lv.${t.lv} 달성! 별조각 +2`;
   tone(880,.18,.06);
  }
 }
 function feverOn(t){return Date.now()<t.feverUntil}

 function tryMergeOrMove(fromKind,fromIdx,toKind,toIdx){
  if(fromKind===toKind&&fromIdx===toIdx)return false;
  const t=T(),srcArr=fromKind==='b'?t.board:t.storage,dstArr=toKind==='b'?t.board:t.storage;
  const a=srcArr[fromIdx],b=dstArr[toIdx];
  if(!a)return false;
  if(!b){
   dstArr[toIdx]=a;srcArr[fromIdx]=null;tone(360,.06,.025);save();return true;
  }
  if(b.lv===a.lv&&toKind==='b'){
   const crit=Math.random()<Math.min(0.45,t.up.luck*0.06);
   const nextLv=a.lv+(crit?2:1);
   dstArr[toIdx]={lv:nextLv};srcArr[fromIdx]=null;
   t.totalMerges++;
   t.roundMaxLv=Math.max(t.roundMaxLv||1,nextLv);
   const fevMult=feverOn(t)?(2+Math.floor(t.up.fev/2)):1;
   const gGain=Math.round((5+nextLv*4)*multAll(t)*fevMult);
   t.gold+=gGain;
   addXp(t,5+nextLv*2);
   if(!feverOn(t)){
    t.feverMeter=Math.min(100,t.feverMeter+16+t.up.fev*3);
    if(t.feverMeter>=100){
     t.feverMeter=0;t.feverUntil=Date.now()+10000+t.up.fev*2000;
     toastText=`✦ 피버 타임! 에너지 무제한 + 골드 ${2+Math.floor(t.up.fev/2)}배!`;
     tone(988,.22,.06);
    }
   }
   floatFX={i:toIdx,text:(crit?'CRIT! ':'+')+gGain+'G',pop:true};
   const starGain=nextLv>=21?3:nextLv>12?2:1;
   if(!t.seen.includes(nextLv)){
    t.seen.push(nextLv);t.stars+=starGain;
    toastText=`NEW! 「${itemName(data.active,nextLv)}」 (Lv.${nextLv}) 도감 해금! 별조각 +${starGain}`;
    tone(nextLv>=21?988:nextLv>12?880:784,.18,.06);
   }else if(nextLv>=21){
    toastText=`✦✦ Lv.${nextLv} 무한 진화! 「${itemName(data.active,nextLv)}」 (+${gGain.toLocaleString()}G)`;
    tone(988,.16,.05);
   }else if(nextLv>12){
    toastText=`✦ Lv.${nextLv} 초월 진화! 「${itemName(data.active,nextLv)}」 (+${gGain.toLocaleString()}G)`;
    tone(880,.16,.05);
   }else if(crit){
    toastText=`행운의 합체! 2단계 점프 (+${gGain.toLocaleString()}G)`;
    tone(740,.14,.05);
   }else{
    tone(440+Math.min(12,nextLv)*40,.1,.04);
   }
   hub.buzz?.(12);save();return true;
  }
  dstArr[toIdx]=a;srcArr[fromIdx]=b;tone(320,.05,.02);save();return true;
 }

 function spawn(free=false){
  if(free&&isDragging)return false;
  const t=T();
  const empty=t.board.map((c,i)=>c?-1:i).filter(i=>i>=0);
  if(!empty.length){if(!free){toastText='작업대가 꽉 찼어요! 합치거나 보관함/판매를 이용해 보세요.';refreshDom()}return false}
  if(!free&&!feverOn(t)){
   if(t.energy<=0){toastText='에너지가 충전 중이에요. 별조각(✦)으로 즉시 충전하거나 기다려 보세요!';refreshDom();return false}
   t.energy--;
  }
  const slot=empty[Math.floor(Math.random()*empty.length)];
  const bonusChance=Math.min(0.35,(t.up.spawn%3)*0.1+t.up.spawn*0.015);
  const lv=Math.random()<bonusChance?Math.min(13,maxSpawnLv(t)+1):maxSpawnLv(t);
  t.board[slot]={lv};
  t.roundMaxLv=Math.max(t.roundMaxLv||1,lv);
  if(!t.seen.includes(lv))t.seen.push(lv);
  if(!free){tone(520,.07,.035);hub.buzz?.(8);save();refreshDom();return true}
  save();
  if(!modal)updateSlotDom('b',slot,null);
  return true;
 }

 function fulfill(oi){
  const t=T(),o=t.orders[oi];if(!o)return;
  const usedLv=consumeItem(t,o.lv);
  if(!usedLv)return;
  const fevMult=feverOn(t)?(2+Math.floor(t.up.fev/2)):1;
  const extra=usedLv>o.lv?1+(usedLv-o.lv)*0.2:1;
  const g=Math.round(o.rewardGold*fevMult*extra),st=o.rewardStars;
  t.gold+=g;t.stars+=st;t.totalOrders++;
  addXp(t,18+o.lv*4);
  t.orders[oi]=makeOrder(t,oi===1);
  toastText=`납품 완료! +${g.toLocaleString()}G${st?' · 별조각 +'+st:''}`;
  tone(660,.14,.05);setTimeout(()=>tone(880,.16,.05),80);
  hub.buzz?.(16);sel=null;save();refreshDom(true);
 }

 function sellSelected(){
  if(!sel)return;
  const t=T(),arr=sel.k==='b'?t.board:t.storage,item=arr[sel.i];
  if(!item)return;
  const g=Math.max(4,Math.round(item.lv*5*multAll(t)));
  arr[sel.i]=null;t.gold+=g;sel=null;
  toastText=`아이템 판매 +${g.toLocaleString()}G`;tone(420,.08,.03);save();refreshDom();
 }

 function mergeAllSame(){
  if(!sel)return;
  const t=T(),arr=sel.k==='b'?t.board:t.storage,item=arr[sel.i];
  if(!item)return;
  const targetLv=item.lv;
  const idxs=t.board.map((c,i)=>c&&c.lv===targetLv?i:-1).filter(i=>i>=0);
  const pairs=Math.floor(idxs.length/2);
  if(pairs<1)return;
  toastText='';
  for(let k=0;k<pairs*2;k+=2){
   tryMergeOrMove('b',idxs[k+1],'b',idxs[k]);
  }
  if(!toastText)toastText=`⚡ Lv.${targetLv} 재료 ${pairs}쌍을 한 단계 합쳤어요!`;
  sel=null;save();refreshDom();
 }

 function refillEnergy(){
  const t=T();
  if(t.stars<2){toastText='별조각(✦)이 2개 필요해요!';refreshDom();return}
  if(t.energy>=maxEnergy(t)){toastText='에너지가 이미 가득 찼어요!';refreshDom();return}
  t.stars-=2;t.energy=maxEnergy(t);
  toastText='✦ 별조각 2개로 에너지를 가득 채웠어요!';tone(820,.14,.05);save();refreshDom();
 }

 const awakenReq=t=>Math.min(20,12+(t.awaken||0));
 function awaken(){
  const t=T(),req=awakenReq(t);
  if((t.roundMaxLv||1)<req){toastText=`이번 회차에서 ${req}단계 아이템을 만들면 별빛 각성을 할 수 있어요!`;render();return}
  const b=Array(20).fill(null);b[6]={lv:2};b[7]={lv:2};
  t.awaken++;
  t.gold=120;t.stars+=10;t.roundMaxLv=2;
  t.up={spawn:0,speed:0,luck:0,price:0,store:0,auto:0,gold:0,fev:0,star:0};
  t.energy=maxEnergy(t);
  t.board=b;t.storage=[null,null,null,null];t.showcase=[];t.orders=[null,null];
  ensureOrders(t);
  toastText=`✦ 제${t.awaken}차 별빛 각성 완료! 영구 수익 배율 ×${multAll(t).toFixed(1)} · 별조각 +10!`;
  tone(988,.25,.06);hub.buzz?.(24);modal=null;sel=null;save();render();
 }

 function addToShowcase(k,idx){
  const t=T(),arr=k==='s'?t.storage:t.board,item=arr[idx];if(!item||item.lv<13)return;
  if(t.showcase.length>=3){toastText='🌟 초월 전시대(최대 3개)가 가득 찼어요!';render();return}
  t.showcase.push({lv:item.lv});arr[idx]=null;if(sel&&sel.k===k&&sel.i===idx)sel=null;
  toastText=`🌟 ${itemName(data.active,item.lv)} 전시! 모든 수익 +35% 영구 증가!`;
  tone(880,.14,.05);hub.buzz?.(14);save();render();
 }

 function removeFromShowcase(idx){
  const t=T(),item=t.showcase[idx];if(!item)return;
  const empty=t.board.findIndex(c=>!c);
  if(empty<0){toastText='작업대가 꽉 찼어요! 빈 칸을 만든 후 회수하세요.';render();return}
  t.showcase.splice(idx,1);t.board[empty]={lv:item.lv};
  toastText=`🌟 ${itemName(data.active,item.lv)}를 작업대로 회수했어요.`;
  tone(480,.08,.035);save();render();
 }

 const promoCost=lv=>lv<=8?Math.max(3,lv*2):lv<=13?16+(lv-8)*8:Math.round(56*Math.pow(1.42,lv-13));

 function catalystPromote(idx){
  const t=T(),item=t.board[idx];if(!item)return;
  const cost=promoCost(item.lv);
  if(t.stars<cost){toastText=`별조각(✦)이 ${cost.toLocaleString()}개 필요해요!`;render();return}
  t.stars-=cost;
  const nextLv=item.lv+1;
  t.board[idx]={lv:nextLv};
  t.roundMaxLv=Math.max(t.roundMaxLv||1,nextLv);
  if(!t.seen.includes(nextLv)){t.seen.push(nextLv);t.stars+=(nextLv>=21?3:nextLv>12?2:1)}
  toastText=`✨ 연금 촉매 승급! 「${itemName(data.active,nextLv)}」 (Lv.${nextLv}) 달성!`;
  tone(920,.16,.05);hub.buzz?.(16);save();render();
 }

 function resetWorkshop(all){
  if(all){
   data.themes=[0,1,2].map(initTheme);
   data.themes.forEach(ensureOrders);
   data.active=0;
   toastText='전체 공방을 처음부터 초기화했어요!';
  }else{
   data.themes[data.active]=initTheme();
   ensureOrders(data.themes[data.active]);
   toastText=`${THEMES[data.active].short} 공방을 처음부터 초기화했어요!`;
  }
  offlineBanner='';modal=null;sel=null;
  tone(360,.12,.04);save();render();
 }

 // Infinite upgrades! Tier 1 has no hard cap, and reaching Tier 1 milestones unlocks Tier 2 Transcendent upgrades.
 const UPG1=[
  ['spawn','가마솥 강화','더 높은 등급 재료 출현',lv=>Math.round(120*Math.pow(1.9,lv)),999],
  ['speed','에너지 충전','최대 에너지 & 회복 속도 증가',lv=>Math.round(90*Math.pow(1.7,lv)),999],
  ['luck','행운의 합체','합체 시 2단계 점프 확률 증가',lv=>Math.round(180*Math.pow(1.82,lv)),15],
  ['price','단골 입소문','손님 주문 납품 골드 +25%',lv=>Math.round(150*Math.pow(1.72,lv)),999],
  ['store','보관함 확장','보관함 +2칸 (최대 12칸)',lv=>Math.round(1500*Math.pow(3.2,lv)),4]
 ];
 const UPG2=[
  ['auto','자동 소환진','주기적으로 빈 칸에 재료 자동 생성',lv=>Math.round(3500*Math.pow(2.15,lv)),10],
  ['gold','황금 연금술','모든 골드 수익 영구 +35%',lv=>Math.round(3200*Math.pow(1.95,lv)),999],
  ['fev','피버 마스터','피버 배율·지속시간·충전 강화',lv=>Math.round(4000*Math.pow(2.1,lv)),10],
  ['star','별조각 세공','주문 완료 시 별조각 추가 획득',lv=>Math.round(5000*Math.pow(2.25,lv)),10]
 ];

 function buyUpgrade(k){
  const t=T(),u=[...UPG1,...UPG2].find(x=>x[0]===k);if(!u)return;
  const lv=t.up[k];if(lv>=u[4])return;
  const cost=u[3](lv);
  if(t.gold<cost){toastText='골드가 부족해요!';render();return}
  t.gold-=cost;t.up[k]++;
  if(k==='speed')t.energy=maxEnergy(t);
  if(k==='store')while(t.storage.length<storageCap(t))t.storage.push(null);
  toastText=`${u[1]} Lv.${t.up[k]} 달성!`;tone(760,.14,.05);save();render();
 }

 function bindDrag(root){
  let drag=null;
  const cells=[...root.querySelectorAll('[data-slot]')];
  cells.forEach(el=>{
   el.onpointerdown=e=>{
    const k=el.dataset.k,i=+el.dataset.i,t=T(),arr=k==='b'?t.board:t.storage;
    if(!arr[i])return;
    if(k!=='s'||e.pointerType==='mouse')e.preventDefault();
    const r=el.getBoundingClientRect();
    drag={k,i,lv:arr[i].lv,sx:e.clientX,sy:e.clientY,moved:false,ghost:null,w:r.width,h:r.height};
    const onMove=ev=>{
     if(!drag)return;
     const dx=ev.clientX-drag.sx,dy=ev.clientY-drag.sy;
     if(!drag.moved&&Math.hypot(dx,dy)>7){
      if(k==='s'&&ev.pointerType!=='mouse'&&Math.abs(dx)>Math.abs(dy))return;
      drag.moved=true;isDragging=true;
      const g=document.createElement('div');
      g.className='ws-ghost';
      g.innerHTML=itemSvg(data.active,drag.lv)+`<span>Lv.${drag.lv}</span>`;
      g.style.width=drag.w+'px';g.style.height=drag.h+'px';
      document.body.appendChild(g);drag.ghost=g;
      el.classList.add('dragging');
     }
     if(drag.ghost){
      drag.ghost.style.left=(ev.clientX-drag.w/2)+'px';
      drag.ghost.style.top=(ev.clientY-drag.h/2)+'px';
     }
    };
    const onUp=ev=>{
     window.removeEventListener('pointermove',onMove);
     window.removeEventListener('pointerup',onUp);
     window.removeEventListener('pointercancel',onUp);
     isDragging=false;
     if(!drag)return;
     drag.ghost?.remove();el.classList.remove('dragging');
     if(ev.type==='pointercancel'){drag=null;return}
     if(drag.moved){
      const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-slot]');
      if(hit){
       sel=null;tryMergeOrMove(drag.k,drag.i,hit.dataset.k,+hit.dataset.i);
      }
      drag=null;refreshDom();return;
     }
     drag=null;
     if(sel){
      if(sel.k===k&&sel.i===i){sel=null;refreshDom();return}
      const ok=tryMergeOrMove(sel.k,sel.i,k,i);
      sel=null;if(ok){refreshDom();return}
     }
     sel={k,i};refreshDom();
    };
    window.addEventListener('pointermove',onMove);
    window.addEventListener('pointerup',onUp);
    window.addEventListener('pointercancel',onUp);
   };
  });
 }

 function upListHtml(list,t){
  return list.map(([k,name,sub,costFn,cap])=>{
   const lv=t.up[k],cost=costFn(lv),done=lv>=cap;
   const info=k==='spawn'?`${sub} (현재 Lv.${maxSpawnLv(t)}~${Math.min(13,maxSpawnLv(t)+1)})`:sub;
   return `<div class="ws-uprow"><div><b>${name} <small>Lv.${lv}${cap<99?'/'+cap:' · ∞'}</small></b><span>${info}</span></div>
    <button type="button" data-buy="${k}" ${done||t.gold<cost?'disabled':''}>${done?'최대':cost.toLocaleString()+'G'}</button></div>`;
  }).join('');
 }

 function modalHtml(t,th){
  if(!modal)return '';
  if(modal==='up'){
   const t2=tier2Unlocked(t);
   return `<div class="ws-overlay" data-backdrop><div class="ws-modal" role="dialog" aria-modal="true" aria-label="공방 업그레이드"><div class="ws-mhead"><b>✦ 공방 업그레이드</b><button type="button" data-close>닫기</button></div>
   <div class="ws-mwallet"><span>보유 골드 <b class="ws-mgold">${Math.floor(t.gold).toLocaleString()}G</b></span><span>별조각 <b>✦ ${t.stars}</b></span></div>
   <div class="ws-secTag">기본 연구 (무한 강화)</div>
   ${upListHtml(UPG1,t)}
   <div class="ws-secTag ${t2?'on':''}">${t2?'✦ 초월 연구 해금됨!':'🔒 초월 연구 (기본 연구 Lv.4·4·3·4 달성 시 해금)'}</div>
   ${t2?upListHtml(UPG2,t):''}
   <div class="ws-awaken">
    <div><b>✦ 별빛 각성 (환생 ${t.awaken}회)</b><span>현재 환생 보너스: <b>모든 수익 ×${(1+t.awaken).toFixed(1)}</b>${t.awaken?` (+${t.awaken*100}%)`:''}<br>다음 각성 시: 영구 배율 ×${(2+t.awaken).toFixed(1)} · 별조각 +10 · 조건 Lv.${awakenReq(t)}</span></div>
    <button type="button" data-awaken ${(t.roundMaxLv||1)>=awakenReq(t)?'':'disabled'}>${(t.roundMaxLv||1)>=awakenReq(t)?'각성하기':'이번 회차 Lv.'+(t.roundMaxLv||1)+'/'+awakenReq(t)}</button>
   </div></div></div>`;
  }
  if(modal==='book'){
   const maxBook=Math.max(20,...t.seen);
   const list=Array.from({length:maxBook},(_,idx)=>idx+1);
   const curLv=(bookLv&&t.seen.includes(bookLv))?bookLv:null;
   let detailHtml='';
   if(curLv){
    const m=multAll(t),perSec=curLv>=2?Math.pow(1.9,curLv-2)*0.5*m:0;
    const bCnt=t.board.filter(c=>c&&c.lv===curLv).length;
    const sCnt=t.storage.filter(c=>c&&c.lv===curLv).length;
    const vCnt=(t.showcase||[]).filter(c=>c&&c.lv===curLv).length;
    const curSec=perSec*(bCnt+sCnt);
    const ordG=Math.round((16+Math.pow(2.05,curLv)*4.5)*(1+t.up.price*0.25)*m);
    const sellG=Math.max(4,Math.round(curLv*5*m));
    const fmtS=v=>v>=100?Math.round(v).toLocaleString():v.toFixed(1);
    detailHtml=`<div class="ws-bookPop" data-closebook><div class="ws-bookPopCard" role="dialog" aria-modal="true">
     <div class="ws-bookPopHead"><div class="ws-bookDetailIco">${itemSvg(data.active,curLv)}</div><div><b>${itemName(data.active,curLv)}</b><small>Lv.${curLv} · ${curLv>=21?'신화 등급':curLv>=13?'초월 등급':'일반 등급'}</small></div></div>
     <div class="ws-bookPopStats">
      <div>개당 방치 수익: <b>+${fmtS(perSec)}G/초</b></div>
      <div>현재 보유: <b>${bCnt+sCnt+vCnt}개</b>${bCnt+sCnt>0?` (현재 합계 <b>+${fmtS(curSec)}G/초</b>)`:''}${vCnt>0?` · 전시 ${vCnt}개(+${vCnt*35}%)`:''}</div>
      <div>예상 납품 보상: <b>${ordG.toLocaleString()}G</b> · 판매: <b>${sellG.toLocaleString()}G</b></div>
     </div>
     <button type="button" class="ws-bookPopClose" data-closebook>확인</button>
    </div></div>`;
   }
   return `<div class="ws-overlay" data-backdrop><div class="ws-modal" role="dialog" aria-modal="true" aria-label="${th.short} 도감"><div class="ws-mhead"><b>✦ ${th.short} 도감 (${t.seen.length}/${maxBook})</b><button type="button" data-close>닫기</button></div>
   <p class="ws-bookNote">발견한 재료를 누르면 수익 정보를 볼 수 있어요. 13~20단계는 <b>초월</b>, 21단계+는 <b>신화 등급</b>입니다!</p>
   <div class="ws-book">${list.map(lv=>{
    const has=t.seen.includes(lv);
    return has?`<button type="button" class="ws-bitem on ${tierCls(lv)} ${curLv===lv?'sel':''}" data-booklv="${lv}">${itemSvg(data.active,lv)}<small>Lv.${lv}</small><b>${itemName(data.active,lv)}</b></button>`
     :`<div class="ws-bitem"><span>?</span><small>Lv.${lv}</small><b>미발견</b></div>`;
   }).join('')}</div></div>${detailHtml}</div>`;
  }
  if(modal==='vault'){
   const boardHigh=[
    ...t.board.map((c,i)=>c&&c.lv>=13?{k:'b',i,lv:c.lv}:null),
    ...t.storage.map((c,i)=>c&&c.lv>=13?{k:'s',i,lv:c.lv}:null)
   ].filter(Boolean).sort((a,b)=>b.lv-a.lv);
   const boardSorted=t.board.map((c,i)=>c?{i,lv:c.lv}:null).filter(Boolean).sort((a,b)=>b.lv-a.lv).slice(0,6);
   return `<div class="ws-overlay" data-backdrop><div class="ws-modal" role="dialog" aria-modal="true" aria-label="초월 전시대 · 연금 촉매"><div class="ws-mhead"><b>🏛 초월 전시대 · 연금 촉매</b><button type="button" data-close>닫기</button></div>
   <div class="ws-mwallet"><span>전시 보너스 <b>+${(t.showcase?.length||0)*35}%</b> (${t.showcase?.length||0}/3)</span><span>별조각 <b>✦ ${t.stars}</b></span></div>
   <div class="ws-secTag on">🌟 초월 전시대 (Lv.13+ 전용 · 1개당 모든 수익 +35%)</div>
   <div class="ws-book" style="margin-bottom:8px">${[0,1,2].map(i=>{const it=t.showcase?.[i];return it?`<button type="button" class="ws-bitem on ${tierCls(it.lv)}" data-showrm="${i}">${itemSvg(data.active,it.lv)}<small>Lv.${it.lv} (회수)</small><b>${itemName(data.active,it.lv)}</b></button>`:`<div class="ws-bitem"><span>★</span><small>빈 슬롯</small><b>+35% 수익</b></div>`}).join('')}</div>
   ${(t.showcase?.length||0)<3&&boardHigh.length?`<div class="ws-quickRow">${boardHigh.slice(0,6).map(x=>`<button type="button" class="ws-chipBtn" data-showadd="${x.k}:${x.i}">Lv.${x.lv}${x.k==='s'?'(보관)':''} 전시</button>`).join('')}</div>`:''}
   <div class="ws-secTag">✨ 연금 촉매 (별조각으로 작업대 재료 +1단계 즉시 승급)</div>
   ${boardSorted.length?boardSorted.map(x=>{const cost=promoCost(x.lv);return `<div class="ws-uprow"><div><b>${itemName(data.active,x.lv)} <small>Lv.${x.lv} → Lv.${x.lv+1}</small></b><span>짝이 안 맞는 고레벨 즉시 승급</span></div><button type="button" data-catalyst="${x.i}" ${t.stars<cost?'disabled':''}>✦ ${cost.toLocaleString()}</button></div>`}).join(''):'<p class="ws-bookNote">작업대에 승급할 재료가 없어요.</p>'}
   </div></div>`;
  }
  if(modal==='reset')return `<div class="ws-overlay" data-backdrop><div class="ws-modal" role="dialog" aria-modal="true" aria-label="공방 초기화"><div class="ws-mhead"><b>⚠ 처음부터 다시 시작</b><button type="button" data-close>닫기</button></div>
   <p class="ws-resetNote">초기화하면 <b>골드, 별조각, 업그레이드, 도감, 환생 기록</b>이 모두 삭제되고 <b>Lv.1</b>부터 새로 시작합니다.</p>
   <div class="ws-resetActs">
    <button type="button" class="ws-danger" data-reset="one">${th.short}만 초기화</button>
    <button type="button" class="ws-dangerAll" data-reset="all">전체 공방 초기화 (3종 모두)</button>
    <button type="button" data-close>취소</button>
   </div></div></div>`;
  return '';
 }

 function tierCls(lv){
  return lv>=21?'t6':lv>=13?'t5':lv>=12?'t4':lv>=9?'t3':lv>=5?'t2':'t1';
 }

 function updateSlotDom(k,i,fx){
  const t=T(),arr=k==='b'?t.board:t.storage;
  const cell=view.querySelector(`${k==='b'?'.ws-board':'.ws-store'} .ws-cell[data-i="${i}"]`);
  if(!cell)return;
  const c=arr[i],selItem=sel?(sel.k==='b'?t.board[sel.i]:t.storage[sel.i]):null;
  const isSel=sel&&sel.k===k&&sel.i===i;
  const match=k==='b'&&selItem&&c&&c.lv===selItem.lv&&!isSel;
  const pop=k==='b'&&fx&&fx.i===i;
  const newLv=c?c.lv:0;
  cell.className=`ws-cell ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''} ${match?'match':''}`;
  cell.setAttribute('aria-label',k==='b'?(c?itemName(data.active,c.lv)+' 레벨 '+c.lv:'빈 칸'):`보관함 ${i+1}`);
  if(cell.dataset.lv!==String(newLv)){
   cell.dataset.lv=String(newLv);
   cell.innerHTML=c?`${itemSvg(data.active,c.lv)}<sup>${c.lv}</sup>`:'';
  }
  const oldFx=cell.querySelector('.ws-float');if(oldFx)oldFx.remove();
  if(pop){const el=document.createElement('i');el.className='ws-float';el.textContent=fx.text;cell.appendChild(el)}
 }

 function refreshDom(ordersChanged=false){
  if(screen!=='workshop'||modal||!view.querySelector('.ws-board')){render();return}
  const t=T(),th=THEMES[data.active],fev=feverOn(t),selItem=sel?(sel.k==='b'?t.board[sel.i]:t.storage[sel.i]):null;
  const pps=calcPps(t);
  const maxBook=Math.max(20,...t.seen);
  const fx=floatFX;floatFX=null;
  for(let i=0;i<20;i++)updateSlotDom('b',i,fx);
  for(let i=0;i<t.storage.length;i++)updateSlotDom('s',i,null);
  const navLv=view.querySelector('.ws-lv');
  if(navLv)navLv.textContent=`${t.awaken?`★환생 ${t.awaken} · `:''}Lv.${t.lv}`;
  const hudBoxes=view.querySelectorAll('.ws-hud>div');
  if(hudBoxes[0]){
   const sm=hudBoxes[0].querySelector('small'),b=hudBoxes[0].querySelector('b'),em=hudBoxes[0].querySelector('em');
   if(sm)sm.textContent=`보유 골드 (총 ×${multAll(t).toFixed(1)})`;
   if(b)b.textContent=`${Math.floor(t.gold).toLocaleString()}G`;
   if(em)em.textContent=`+${pps.toFixed(1)}/초${t.awaken?` · 환생 +${t.awaken*100}%`:''}`;
  }
  if(hudBoxes[1]){
   const b=hudBoxes[1].querySelector('b'),em=hudBoxes[1].querySelector('em');
   if(b)b.textContent=`✦ ${t.stars}`;
   if(em)em.textContent=`도감 ${t.seen.length}/${maxBook}`;
  }
  const toast=view.querySelector('.ws-toast');
  if(toast){toast.className=`ws-toast ${toastText?'on':''}`;toast.textContent=toastText||''}
  function orderCardHtml(t,fev,o,i){
   const ready=hasItem(t,o.lv);
   const rem=Math.max(0,(o.expiresAt||Date.now())-Date.now());
   return `<div class="ws-ord ${ready?'ready':''}">
    <div class="ws-ordArt">${itemSvg(data.active,o.lv)}</div>
    <div class="ws-ordInfo"><div class="ws-ordTop"><i class="ws-ordLv">Lv.${o.lv}</i><small>${o.who}</small></div><b>${itemName(data.active,o.lv)}</b><span>${(g=>g>=1e8?(g/1e8).toFixed(1).replace(/\.0$/,'')+'억':g>=1e5?Math.round(g/1e4).toLocaleString()+'만':g.toLocaleString()+'G')(o.rewardGold*(fev?2+Math.floor(t.up.fev/2):1))}${o.rewardStars?' ✦'+o.rewardStars:''}</span></div>
    <div class="ws-ordAct"><button type="button" data-order="${i}" ${ready?'':'disabled'}>${ready?'납품':'제작중'}</button><em class="ws-ordTime ${rem<=15000?'low':''}">⏱${fmtOrderTime(rem)}</em></div>
   </div>`;
  }
  const ordWrap=view.querySelector('.ws-orders');
  if(ordWrap){
   if(ordersChanged){
    ordWrap.innerHTML=t.orders.map((o,i)=>orderCardHtml(t,fev,o,i)).join('');
   }else{
    const cards=ordWrap.querySelectorAll('.ws-ord');
    t.orders.forEach((o,i)=>{
     const card=cards[i];if(!card)return;
     const ready=hasItem(t,o.lv);
     card.className=`ws-ord ${ready?'ready':''}`;
     const btn=card.querySelector('button[data-order]');
     if(btn){btn.disabled=!ready;btn.textContent=ready?'납품':'제작중'}
    });
   }
  }
  const genRow=view.querySelector('.ws-genRow');
  if(genRow)genRow.innerHTML=genRowHtml(t,th,fev,selItem);
  const fevBar=view.querySelector('.ws-fever');
  if(fevBar){
   const fi=fevBar.querySelector('i'),fs=fevBar.querySelector('span');
   if(fi)fi.style.width=(fev?100:t.feverMeter)+'%';
   if(fs)fs.textContent=fev?`피버 타임 ${2+Math.floor(t.up.fev/2)}배 수익 중!`:'피버 게이지 '+t.feverMeter+'%';
  }
  const bookBtn=view.querySelector('[data-modal="book"]');
  if(bookBtn)bookBtn.textContent=`도감 (${t.seen.length}/${maxBook})`;
  const autoBtn=view.querySelector('[data-toggleauto]');
  if(autoBtn){
   const on=t.autoOn!==false;
   autoBtn.className=`ws-autoBtn ${on?'on':''}`;
   autoBtn.textContent=on?'🤖 자동 ON':'⏸ 자동 OFF';
  }
 }

 function genRowHtml(t,th,fev,selItem){
  const sameCnt=selItem?t.board.filter(c=>c&&c.lv===selItem.lv).length:0,pairs=Math.floor(sameCnt/2);
  const sub=fev?'에너지 무제한 ('+Math.ceil((t.feverUntil-Date.now())/1000)+'s)':selItem?`⚡ ${t.energy}/${maxEnergy(t)}`:`${th.genSub} · ⚡ ${t.energy}/${maxEnergy(t)}`;
  return `<button type="button" class="ws-gen ${fev?'fever':''}" data-spawn>
   <div class="ws-genIco">${genSvg(data.active)}</div>
   <div class="ws-genTxt"><b>${fev?'✦ 피버 생성!':th.gen}</b><span>${sub}</span></div>
  </button>
  ${selItem?`${pairs>=1?`<button type="button" class="ws-mergeAll" data-mergeall>⚡ 전부 합치기<small>${pairs}쌍 → Lv.${selItem.lv+1}</small></button>`:''}<button type="button" class="ws-sell" data-sell>선택 판매<small>+${Math.max(4,Math.round(selItem.lv*5*multAll(t))).toLocaleString()}G</small></button>`:`<button type="button" class="ws-refill" data-refill title="별조각 2개로 에너지 충전">⚡ 충전<small>✦ 2</small></button>`}`;
 }

 function render(){
  if(screen!=='workshop')return;
  const t=T(),th=THEMES[data.active],fev=feverOn(t),selItem=sel?(sel.k==='b'?t.board[sel.i]:t.storage[sel.i]):null;
  const pps=calcPps(t);
  const maxBook=Math.max(20,...t.seen);
  const fx=floatFX;floatFX=null;
  const body=`<div id="workshop" style="--ws-acc:${th.accent};--ws-gold:${th.gold};--ws-bg:${th.bg}">
   <nav><button type="button" data-back>‹ 한판</button><strong>✦ ${th.name}</strong><span class="ws-lv">${t.awaken?`★환생 ${t.awaken} · `:''}Lv.${t.lv}</span></nav>
   ${saved?'':'<p class="ws-warn">저장 공간이 부족해 진행이 남지 않을 수 있어요.</p>'}
   <div class="ws-themes">${THEMES.map((x,i)=>`<button type="button" data-theme="${i}" aria-pressed="${i===data.active}">${x.short}</button>`).join('')}</div>
   <div class="ws-hud">
    <div><small>보유 골드 (총 ×${multAll(t).toFixed(1)})</small><b>${Math.floor(t.gold).toLocaleString()}G</b><em>+${pps.toFixed(1)}/초${t.awaken?` · 환생 +${t.awaken*100}%`:''}</em></div>
    <div><small>별조각</small><b>✦ ${t.stars}</b><em>도감 ${t.seen.length}/${maxBook}</em></div>
   </div>
   ${t.awaken?`<div class="ws-reborn"><span>✦ <b>${t.awaken}차 환생</b> 적용 중</span><b>환생 보너스 +${t.awaken*100}% (×${(1+t.awaken).toFixed(1)})</b></div>`:''}
   ${offlineBanner?`<div class="ws-banner"><span>${offlineBanner}</span><button type="button" data-clearban>확인</button></div>`:''}
   <div class="ws-toast ${toastText?'on':''}" role="status">${toastText||''}</div>
   <div class="ws-orders">${t.orders.map((o,i)=>{
    const ready=hasItem(t,o.lv),rem=Math.max(0,(o.expiresAt||Date.now())-Date.now());
    return `<div class="ws-ord ${ready?'ready':''}">
     <div class="ws-ordArt">${itemSvg(data.active,o.lv)}</div>
     <div class="ws-ordInfo"><div class="ws-ordTop"><i class="ws-ordLv">Lv.${o.lv}</i><small>${o.who}</small></div><b>${itemName(data.active,o.lv)}</b><span>${(g=>g>=1e8?(g/1e8).toFixed(1).replace(/\.0$/,'')+'억':g>=1e5?Math.round(g/1e4).toLocaleString()+'만':g.toLocaleString()+'G')(o.rewardGold*(fev?2+Math.floor(t.up.fev/2):1))}${o.rewardStars?' ✦'+o.rewardStars:''}</span></div>
     <div class="ws-ordAct"><button type="button" data-order="${i}" ${ready?'':'disabled'}>${ready?'납품':'제작중'}</button><em class="ws-ordTime ${rem<=15000?'low':''}">⏱${fmtOrderTime(rem)}</em></div>
    </div>`;
   }).join('')}</div>
   <div class="ws-board">${t.board.map((c,i)=>{
    const isSel=sel&&sel.k==='b'&&sel.i===i;
    const match=selItem&&c&&c.lv===selItem.lv&&!isSel;
    const pop=fx&&fx.i===i;
    return `<button type="button" class="ws-cell ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''} ${match?'match':''}" data-slot data-k="b" data-i="${i}" data-lv="${c?c.lv:0}" aria-label="${c?itemName(data.active,c.lv)+' 레벨 '+c.lv:'빈 칸'}">
     ${c?`${itemSvg(data.active,c.lv)}<sup>${c.lv}</sup>`:''}
     ${pop?`<i class="ws-float">${fx.text}</i>`:''}
    </button>`;
   }).join('')}</div>
   <div class="ws-storeWrap"><div class="ws-storeSide"><small>보관함 (${t.storage.length})</small><button type="button" class="ws-vaultBtn" data-modal="vault">🏛 전시·촉매</button></div><div class="ws-store">${t.storage.map((c,i)=>{
    const isSel=sel&&sel.k==='s'&&sel.i===i;
    return `<button type="button" class="ws-cell ${c?'has '+tierCls(c.lv):''} ${isSel?'sel':''}" data-slot data-k="s" data-i="${i}" data-lv="${c?c.lv:0}" aria-label="보관함 ${i+1}">
     ${c?`${itemSvg(data.active,c.lv)}<sup>${c.lv}</sup>`:''}
    </button>`;
   }).join('')}</div></div>
   <div class="ws-genRow">${genRowHtml(t,th,fev,selItem)}</div>
   <div class="ws-fever"><i style="width:${fev?100:t.feverMeter}%"></i><span>${fev?`피버 타임 ${2+Math.floor(t.up.fev/2)}배 수익 중!`:'피버 게이지 '+t.feverMeter+'%'}</span></div>
   <div class="ws-foot ${t.up.auto>0?'has-auto':''}">
    <button type="button" data-modal="up">업그레이드 ${tier2Unlocked(t)?'✦':''}</button>
    <button type="button" data-modal="book">도감 (${t.seen.length}/${maxBook})</button>
    ${t.up.auto>0?`<button type="button" class="ws-autoBtn ${t.autoOn!==false?'on':''}" data-toggleauto>${t.autoOn!==false?'🤖 자동 ON':'⏸ 자동 OFF'}</button>`:''}
    <button type="button" class="ws-resetBtn" data-modal="reset">초기화</button>
   </div>
   ${modalHtml(t,th)}
  </div>`;
  const prevWinY=window.scrollY,prevModalY=view.querySelector('.ws-modal')?.scrollTop||0;
  view.innerHTML=body;
  if(prevWinY)window.scrollTo(0,prevWinY);
  const mEl=view.querySelector('.ws-modal');if(mEl&&prevModalY)mEl.scrollTop=prevModalY;
  const root=view.firstElementChild;
  root.onclick=handle;
  bindDrag(root);
 }

 function handle(e){
  if('closebook' in (e.target?.dataset||{})){bookLv=null;render();return}
  if('backdrop' in (e.target?.dataset||{})){modal=null;bookLv=null;render();return}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if('back' in d)return back();
  if('theme' in d){data.active=+d.theme;sel=null;modal=null;bookLv=null;toastText='';save();hub.sfx?.('tap');render();return}
  if('spawn' in d){toastText='';spawn();return}
  if('mergeall' in d){mergeAllSame();return}
  if('toggleauto' in d){const t=T();t.autoOn=t.autoOn===false;toastText=t.autoOn?'🤖 자동 소환진을 켰어요!':'⏸ 자동 소환진을 일시정지했어요.';save();refreshDom();return}
  if('order' in d){fulfill(+d.order);return}
  if('sell' in d){sellSelected();return}
  if('refill' in d){refillEnergy();return}
  if('showadd' in d){const [k,i]=d.showadd.split(':');addToShowcase(k,+i);return}
  if('showrm' in d){removeFromShowcase(+d.showrm);return}
  if('catalyst' in d){catalystPromote(+d.catalyst);return}
  if('awaken' in d){awaken();return}
  if('reset' in d){resetWorkshop(d.reset==='all');return}
  if('booklv' in d){const lv=+d.booklv;bookLv=bookLv===lv?null:lv;render();return}
  if('modal' in d){modal=d.modal;bookLv=null;render();return}
  if('close' in d){modal=null;bookLv=null;render();return}
  if('buy' in d){buyUpgrade(d.buy);return}
  if('clearban' in d){offlineBanner='';render();return}
  if('slot' in d&&!b.classList.contains('has')&&sel){
   const k=b.dataset.k,i=+b.dataset.i;
   const ok=tryMergeOrMove(sel.k,sel.i,k,i);
   sel=null;if(ok)refreshDom();
  }
 }

 function startTick(){
  clearInterval(ticker);
  let secCount=0;
  ticker=setInterval(()=>{
   if(screen!=='workshop'||document.hidden)return;
   const t=T();
   const pps=calcPps(t);
   t.gold+=pps;
   secCount++;
   const regenEvery=Math.max(2,Math.round(4-t.up.speed*0.35));
   if(secCount%regenEvery===0&&t.energy<maxEnergy(t))t.energy++;
   if(t.up.auto>0&&t.autoOn!==false){
    const autoEvery=Math.max(2,12-t.up.auto);
    if(secCount%autoEvery===0)spawn(true);
   }
   const now=Date.now();
   let ordExpired=false;
   t.orders.forEach((o,i)=>{
    if(!o||!o.expiresAt){t.orders[i]=makeOrder(t,i===1);ordExpired=true;return}
    if(now>=o.expiresAt){t.orders[i]=makeOrder(t,i===1);ordExpired=true}
   });
   if(ordExpired){toastText='⏰ 시간 초과로 새 주문이 도착했어요!';save();if(!modal)refreshDom(true)}
   if(secCount%5===0)save();
   if(!modal){
    const hudGold=view.querySelector('.ws-hud b');
    if(hudGold)hudGold.textContent=Math.floor(t.gold).toLocaleString()+'G';
    if(!ordExpired){
     const ordTimes=view.querySelectorAll('.ws-ordTime');
     t.orders.forEach((o,i)=>{
      const el=ordTimes[i];if(!el||!o)return;
      const rem=Math.max(0,(o.expiresAt||now)-now);
      el.className=`ws-ordTime ${rem<=15000?'low':''}`;
      el.textContent='⏱'+fmtOrderTime(rem);
     });
    }
    const genBtn=view.querySelector('.ws-gen');
    if(genBtn){
     const fev=feverOn(t),th=THEMES[data.active];
     genBtn.classList.toggle('fever',fev);
     const genB=genBtn.querySelector('b');
     if(genB)genB.textContent=fev?'✦ 피버 생성!':th.gen;
     const genSpan=genBtn.querySelector('span');
     if(genSpan)genSpan.textContent=fev?`에너지 무제한 (${Math.ceil((t.feverUntil-Date.now())/1000)}s)`:sel?`⚡ ${t.energy}/${maxEnergy(t)}`:`${th.genSub} · ⚡ ${t.energy}/${maxEnergy(t)}`;
    }
    const fevBar=view.querySelector('.ws-fever');
    if(fevBar){
     const fev=feverOn(t);
     const fi=fevBar.querySelector('i'),fs=fevBar.querySelector('span');
     if(fi)fi.style.width=(fev?100:t.feverMeter)+'%';
     if(fs)fs.textContent=fev?`피버 타임 ${2+Math.floor(t.up.fev/2)}배 수익 중!`:'피버 게이지 '+t.feverMeter+'%';
    }
   }else{
    const mGold=view.querySelector('.ws-mgold');
    if(mGold)mGold.textContent=Math.floor(t.gold).toLocaleString()+'G';
   }
  },1000);
 }

 function open(){
  screen='workshop';view.className='workshop-view';
  modal=null;sel=null;toastText='';
  settleOffline();render();startTick();
 }
 function back(){
  if(modal){modal=null;render();return true}
  clearInterval(ticker);save();home();return true;
 }
 const card=()=>collectionCard('workshopOpen','미니 공방','연금 · 카페 · 대장간 합체 타이쿤','workshop.open()','').replace('종목 선택','공방 열기');
 const unfinished=()=>data.themes.some(t=>t.totalMerges>0||t.gold>60||t.awaken>0||t.board.filter(Boolean).length>2);
 return {card,open,back,playing:()=>false,unfinished};
})();
