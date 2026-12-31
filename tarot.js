// Stable deck order. Each row holds a symbol, upright reading and reversed reading.
const tarot=(()=>{
 const suits=['메이저','완드','컵','소드','펜타클'];
 const ranks='에이스 2 3 4 5 6 7 8 9 10 시종 기사 여왕 왕'.split(' ');
 const major='바보 마법사 여사제 여황제 황제 교황 연인 전차 힘 은둔자 운명의수레바퀴 정의 매달린사람 죽음 절제 악마 탑 별 달 태양 심판 세계'.split(' ');
 major[10]='운명의 수레바퀴';major[12]='매달린 사람';
 const deck=`깃털|가벼운 출발|작은 호기심이 첫걸음을 이끌어요. 짧게 체험할 기회를 찾아보세요.|성급한 도약|설렘에 가려진 비용과 돌아올 방법을 먼저 확인해요.
무한대|실행력|이미 손에 쥔 기술을 한곳에 모을 때예요. 보여 줄 수 있는 첫 결과물을 만들어 봐요.|흩어진 재능|계획을 늘리다 힘이 분산될 수 있어요. 지금 쓰지 않을 도구를 내려놓아요.
초승달|직관|답을 재촉하지 않을 때 미세한 감정이 드러나요. 첫 느낌을 글로 남겨 보세요.|숨은 단서|불안에서 나온 짐작과 직접 본 사실을 구별해 보세요.
꽃|돌봄|작은 관심을 자주 건넬수록 무언가 자랄 여지가 생겨요. 시간을 내어 돌봐 주세요.|소진|챙겨야 할 일이 너무 많아 나를 잊기 쉬워요. 쉬는 시간도 일정에 넣어요.
왕관|질서|흐릿하던 경계에 기준을 세워요. 내가 책임질 부분을 분명하게 정해 보세요.|경직|정해 둔 규칙이 오히려 발목을 잡는지 예외 한 가지를 살펴요.
교차한 열쇠|배움|먼저 겪은 사람의 지혜를 빌려 보세요. 구체적인 사례를 물으면 길이 보여요.|독립적 판단|남들이 당연하게 여기는 절차도 내 목적과 맞는지 되물어요.
두 마음|가치의 일치|무엇을 소중히 여기는지 나누면 선택의 이유가 또렷해져요.|엇갈림|좋아하는 마음과 감당할 수 있는 약속 사이의 간격을 확인해요.
바퀴|전진|여러 욕구 중 한 방향을 정하면 속도가 붙어요. 첫 도착점을 정해 봐요.|방향 상실|더 빠르게 달리기 전에 목적지를 다시 확인해요.
사자의 갈기|부드러운 용기|감정을 인정하면서도 행동을 고를 힘이 있어요. 차분한 목소리로 요구를 전해요.|자기 의심|한 번의 실수로 능력 전체를 판단하고 있지 않은지 살펴요.
등불|성찰|잠시 혼자 있는 시간이 답을 밝혀요. 다른 의견을 듣기 전에 내 답을 적어 봐요.|고립|생각이 제자리에서 맴돌면 신뢰하는 사람 한 명에게 이야기해요.
운명의 고리|전환점|익숙했던 흐름이 바뀔 여지를 열어 둬요. 예상 밖의 제안을 검토해 보세요.|반복|비슷한 장면이 되풀이될 때 내가 바꿀 수 있는 첫 반응을 찾아요.
저울|공정함|조건을 같은 기준으로 비교하면 뒤늦은 후회를 줄일 수 있어요.|편향|내게 편한 근거만 남겼는지 반대쪽 자료도 하나 찾아봐요.
거꾸로 매달린 나뭇잎|관점 전환|잠시 멈추면 익숙한 문제의 다른 면이 보여요. 상대의 자리에서 다시 써 봐요.|무기한 보류|기다리는 이유가 사라졌다면 다시 판단할 날짜를 정해요.
지는 꽃|마무리|역할을 다한 습관을 정리하면 새 자리가 생겨요. 남길 것 하나부터 골라요.|놓기 어려움|변화가 아쉽다면 단번에 끊기보다 조금씩 비우는 방법을 찾아요.
두 잔|조율|달라 보이는 두 방식을 조금씩 섞어 나만의 비율을 찾아요.|불균형|한쪽에 쏟은 시간과 힘이 지나치지 않았는지 돌아봐요.
사슬|얽매임|당장 얻는 즐거움 때문에 반복하는 선택이 있는지 비용까지 적어 봐요.|풀려남|당연히 따라야 한다던 약속을 다시 협의할 여지가 있어요.
번개 맞은 탑|흔들리는 전제|계획의 밑바탕이 달라졌을 때는 먼저 안전한 대안을 마련해요.|작은 균열|미뤄 둔 문제 하나를 작을 때 손볼 수 있는지 살펴요.
여덟 갈래 별|회복과 희망|오래 지켜 온 바람을 다시 떠올려요. 작은 진전도 눈에 보이게 기록해요.|흐려진 기대|먼 목표에 지쳤다면 오늘 회복할 수 있는 힘에 집중해요.
밤의 달|모호함|어둠 속 그림자는 여러 모습으로 보여요. 결론보다 확인할 질문을 남겨요.|안개가 걷힘|말로 설명하기 어려웠던 불안에 이름을 붙여 보세요.
햇살|활력|잘된 점을 드러내고 다른 이와 기쁨을 나누기에 좋은 주제예요.|과한 기대|밝은 면을 지키려다 피로를 숨기고 있지 않은지 돌아봐요.
나팔|다시 부르는 소리|과거의 경험을 새 기준으로 평가하고 다시 도전할 이유를 찾아요.|자책|지나간 결정에 매달릴 때 그때 알 수 없었던 것도 인정해요.
월계관|완성|긴 과정을 돌아보고 무엇을 익혔는지 정리해 다음 출발에 가져가요.|남은 한 조각|새 일을 벌이기 전 끝맺지 못한 약속을 하나 마무리해요.
새싹|영감|불쑥 생긴 의욕을 짧은 시도로 옮겨 봐요.|시동 지연|의욕이 돌아올 때까지 시작의 크기를 줄여요.
전망대|설계|두 방향을 펼쳐 놓고 더 넓은 가능성을 살펴요.|망설임|익숙한 쪽에만 머무는 이유를 적어 봐요.
먼 배|확장|이미 시작한 일이 어디까지 닿을 수 있는지 밖의 반응을 구해요.|지체|답이 늦을 경우 쓸 다른 경로를 하나 마련해요.
꽃장식|축하|작은 성취를 함께 기념하면 다음 일을 위한 기반이 돼요.|어색한 자리|모임에서 기대하는 역할이 서로 같은지 확인해요.
엇갈린 막대|경쟁|여러 의견을 작은 시험에 부쳐 더 나은 방식을 찾아요.|회피|불편해서 미룬 쟁점을 하나만 꺼내 봐요.
승리의 화환|인정|노력한 과정을 보여 주고 기여한 사람도 함께 언급해요.|시선 의식|박수와 무관하게 지키고 싶은 내 기준을 정해요.
언덕|소신|내 입장을 지켜야 한다면 가장 중요한 근거 하나를 세워요.|방어 과잉|질문까지 공격처럼 들릴 때 잠시 쉬어 가요.
날아가는 가지|속도|연락이 겹치기 전에 전달할 내용을 짧게 정리해요.|혼선|전달 경로가 복잡하면 중요한 내용은 다시 확인해요.
울타리|끈기|여기까지 온 힘을 인정하고 마지막 구간에 쓸 체력을 남겨요.|경계 피로|늘 긴장하고 있었다면 지켜야 할 경계를 줄여 봐요.
한 묶음의 짐|부담|맡은 일을 펼쳐 놓고 꼭 내가 할 일만 추려요.|분담|도움을 요청할 때 작은 역할부터 구체적으로 부탁해요.
횃불|호기심|경험이 적어도 궁금한 점을 직접 묻는 데서 시작해요.|산만함|흥미로운 것 중 하나만 골라 끝까지 경험해요.
불꽃|추진력|움직이면서 배울 수 있는 짧은 도전을 택해요.|충동|속도를 내기 전 무리한 약속이 있는지 확인해요.
해바라기|자신감|내가 즐기는 모습을 보여 주는 것만으로도 분위기가 바뀌어요.|비교|남의 속도에서 눈을 떼고 내가 쌓아 온 경험을 헤아려요.
불의 왕관|비전|함께 갈 사람에게 무엇을 이루고 싶은지 선명히 전해요.|독주|앞장서기 전에 뒤따르는 사람의 속도를 물어봐요.
넘치는 잔|감정의 시작|새로 생긴 설렘이나 호감을 인정하고 천천히 표현해요.|닫힌 마음|감정을 억누르기 전에 안전하게 쉴 곳을 찾아요.
마주 든 잔|호혜|주고받는 애정과 수고가 균형을 이루는지 살펴요.|거리감|서로의 기대가 어디서 달라졌는지 말로 확인해요.
건배|우정|편안한 사람들과 기쁨을 나눌 시간을 마련해요.|소외감|사람이 많은 자리보다 편한 한 사람과 만나 봐요.
구름 속 잔|권태|새 제안에 마음이 움직이지 않는 이유부터 살펴요.|재발견|무심코 지나친 작은 제안을 다시 읽어 봐요.
쏟아진 물|아쉬움|잃은 것을 충분히 아쉬워한 뒤 아직 남아 있는 것을 살펴요.|수용|바꿀 수 없는 일과 이제 돌볼 수 있는 일을 나눠요.
꽃을 담은 잔|추억|좋았던 기억에서 지금도 이어 가고 싶은 부분을 골라요.|과거의 미화|그때와 달라진 조건까지 함께 떠올려요.
일곱 환상|많은 가능성|매력적인 선택지마다 실제로 필요한 노력을 비교해요.|집중|상상 속 대안 하나를 현실에서 작게 시험해요.
떠나는 발길|거리 두기|충분히 해본 일에서 물러나면 필요한 것이 보일 수 있어요.|미련|다시 돌아가고 싶은 이유가 익숙함 때문인지 살펴요.
가득 찬 선반|만족|이미 이룬 바람 하나를 알아차리고 누려 봐요.|허전함|바라던 것을 얻어도 채워지지 않는 필요를 찾아요.
무지개|소속감|편안한 관계를 지켜 온 작은 의식을 이어 가요.|이상과 현실|모두가 행복해야 한다는 부담을 잠시 내려놔요.
잔 속 물고기|감수성|예상 밖의 감정을 재미있는 표현으로 바꿔 봐요.|예민함|마음에 걸린 말을 해석하기 전에 맥락을 다시 들어요.
물결|다정한 제안|좋은 마음을 상대가 받아들일 수 있는 초대로 건네요.|이상화|아름다운 말과 실제 행동이 얼마나 이어졌는지 살펴요.
깊은 바다|공감|상대의 말을 끝까지 듣고 내가 이해한 뜻을 되물어요.|감정 과부하|남의 감정을 대신 해결하려는 부담을 덜어 내요.
고요한 항구|평정|감정을 숨기지 않으면서도 표현할 때와 장소를 골라요.|억눌림|괜찮다는 말 뒤에 남아 있는 감정을 알아차려요.
칼끝|명료함|모호했던 쟁점을 한 문장으로 정의해요.|혼란|정보가 엇갈리면 출처와 날짜를 비교해요.
교차한 검|갈림길|어느 쪽을 골라도 지키고 싶은 조건부터 정해요.|결정 압박|재촉에 밀리기 전에 필요한 정보를 요청해요.
빗속의 심장|아픈 진실|상처받은 일을 안전한 사람과 나눌 시간을 가져요.|회복|다시 떠오른 기억을 지금의 시선으로 바라봐요.
누운 검|휴식|잠시 결론을 내려놓고 조용히 쉴 시간을 확보해요.|조급한 복귀|충분히 회복했는지 작은 일부터 시험해요.
남은 칼|갈등|이기는 것과 관계를 지키는 것 사이의 비용을 따져요.|화해|서로 동의할 수 있는 작은 사실부터 확인해요.
강을 건너는 배|이행|환경을 바꿀 때 함께 가져갈 경험을 정리해요.|정체|떠나기 어려운 현실적인 이유를 하나씩 풀어 봐요.
발자국|전략|무엇을 언제 누구에게 말할지 신중히 정해요.|드러난 빈틈|혼자 넘기려던 문제를 솔직히 설명해요.
눈가리개|제약|실제로 막힌 길과 스스로 어렵다고 여긴 길을 나눠요.|해방|선택할 수 있는 부분부터 작게 움직여요.
잠 못 드는 밤|걱정|머릿속에서 커진 걱정을 종이에 적어 크기를 살펴요.|도움 요청|반복되는 걱정은 혼자 짊어지지 말고 함께 검토해요.
수평선|종결|한계에 다다른 방식은 멈추고 회복을 우선해요.|재기|무리 없이 다시 시작할 수 있는 일과부터 세워요.
바람|탐구|궁금한 점을 질문으로 바꿔 직접 확인해요.|성급한 해석|짧은 소문을 근거로 판단하지 않도록 원문을 찾아요.
돌풍|결단|논점이 분명하면 필요한 대화를 먼저 제안해요.|거친 표현|답장하기 전에 상대가 어떻게 읽을지 살펴요.
맑은 하늘|분별|솔직한 의견을 전하면서 내 경계도 알려요.|차가운 잣대|기준을 적용할 때 놓친 사정이 있는지 물어봐요.
돌의 왕좌|원칙|중요한 선택일수록 모두에게 설명할 수 있는 기준을 써요.|독단|전문적인 말 뒤에 검증되지 않은 전제가 있는지 살펴요.
씨앗|현실적 기회|소중한 기회를 오래 키울 첫 준비를 시작해요.|준비 부족|필요한 자원과 시간을 계산한 뒤 결정해요.
두 동전|균형 잡기|동시에 맡은 일의 우선순위를 매일 다시 맞춰요.|과부하|지금은 한 가지 약속을 줄일 수 있는지 물어봐요.
아치|협력|서로 다른 기술이 필요한 부분을 찾아 역할을 나눠요.|엇박자|같은 결과를 기대하는지 예시를 함께 보며 맞춰요.
금고|보존|이미 가진 것을 지킬 기준과 여유분을 정해요.|집착 완화|쌓아 두기만 했던 자원을 필요한 곳에 써 봐요.
눈길|결핍|혼자 감당하기 어렵다면 이용할 수 있는 지원을 찾아요.|회복의 실마리|작은 도움을 받아들이고 기본 생활을 정돈해요.
나눔의 손|교환|도움의 크기와 조건을 양쪽이 이해할 수 있게 말해요.|불균형|호의에 감춰진 부담이나 대가가 있는지 확인해요.
익어 가는 열매|인내|성과가 보이기 전에 어떤 변화가 있었는지 기록해요.|재검토|들인 시간 때문에 계속하고 있는 일은 없는지 살펴요.
공방|숙련|반복할 한 가지 기술을 정하고 피드백을 구해요.|완벽주의|작은 흠을 붙들기보다 완성 기준을 먼저 적어요.
포도밭|자립|스스로 쌓은 여유와 능력을 충분히 누려요.|보여 주기|겉모습을 위해 내 여유를 희생하고 있지 않은지 봐요.
가문의 문장|장기 기반|다음 사람에게도 이어질 규칙과 기록을 남겨요.|가치 충돌|물려받은 기준이 지금의 삶에 맞는지 살펴요.
작은 금화|기초 학습|현실적인 목표를 정해 매일 조금씩 익혀요.|계획만 반복|첫 연습에 필요한 시간부터 달력에 표시해요.
밭고랑|꾸준함|눈에 띄지 않아도 약속한 분량을 이어 가요.|매너리즘|매일 같은 과정에서 한 가지만 바꿔 봐요.
풍성한 정원|생활의 돌봄|몸과 생활 공간을 돌볼 자원을 먼저 남겨요.|자기 방치|다른 사람을 돌본 만큼 내 생활도 챙겨요.
황금 왕관|관리|오래 유지할 수 있는 방법으로 자원을 배분해요.|통제 욕구|내 방식만 고집하다 유연성을 잃지 않았는지 살펴요.`.split('\n').map((row,id)=>{
  const suit=id<22?0:1+Math.floor((id-22)/14),rank=(id-22)%14;
  const [symbol,up,u,down,d]=row.split('|');
  return {id,suit,rank,name:suit?suits[suit]+' '+ranks[rank]:major[id],symbol,words:[up,down],lines:[u,d]};
 });
 const spreads=[
 ['오늘의 운세','오늘 마음에 둘 한 가지','오늘의 초점','잠들기 전 오늘 달라진 장면을 한 줄 남겨 보세요.'],
 ['상대방의 속마음','말과 행동 사이에서 놓친 것은?','보인 행동|나의 해석|확인할 질문','상대의 속마음은 직접 듣기 전까지 알 수 없어요. 짐작을 질문으로 바꿔 보세요.'],
 ['연애운 · 재회운','우리 사이에 필요한 변화는?','내 마음|지난 기억|지금의 거리|바꿀 수 있는 일|다음 대화','서로 원할 때만 대화를 이어 가고, 답을 재촉하지 마세요.'],
 ['금전운 · 재물운','나의 자원은 어디로 흐를까?','들어오는 자원|새는 비용|지킬 기준','실제 지출 내역을 기준으로 확인하세요. 투자나 대출 결정에 쓰지 마세요.'],
 ['직장운 · 이직운','지금 일에서 얻고 싶은 것은?','현재 역할|변화의 조건|다음 행동','관심 있는 역할의 실제 업무와 근무 조건을 비교해 보세요.'],
 ['합격운','남은 준비를 어떻게 채울까?','쌓아 온 실력|빈틈|마지막 준비','합격 여부를 예측할 수는 없어요. 최근 연습에서 반복된 실수를 점검해요.'],
 ['과거 · 현재 · 미래','지난 경험은 다음 선택에 어떻게 이어질까?','과거의 흔적|현재의 흐름|앞으로의 가능성','앞날은 열려 있어요. 이번 주에 바꿀 수 있는 한 가지를 찾아보세요.'],
 ['두 가지 선택','A와 B를 떠올리고 비교해 보세요.','나의 기준|A의 매력|A의 부담|B의 매력|B의 부담','두 길의 비용과 얻는 점을 같은 기간으로 비교해 보세요.'],
 ['켈틱 크로스','한 가지 고민을 열 방향에서 살펴봐요.','현재|가로막는 것|뿌리|지나온 일|바라는 것|가까운 변화|내 태도|주변 환경|희망과 두려움|가능한 결말','내가 움직일 수 있는 부분과 주변에 요청할 일을 구분해 보세요.']
 ].map(([name,ask,slots,tip])=>({name,ask,slots:slots.split('|'),tip}));
 // Different lenses for the five arcana groups in each consultation.
 const lenses=[
 ['오늘의 큰 방향','당장 시작할 일','오늘의 기분','결정과 대화','시간과 체력'],
 ['반복되는 관계의 역할','먼저 연락한 순간','내가 기대했던 반응','실제로 들은 표현','함께 보낸 시간'],
 ['관계에서 지킬 가치','다가가는 속도','주고받은 애정','다툼 뒤의 대화','함께하는 일상'],
 ['돈을 대하는 태도','새 수입원에 드는 노력','기분에 따른 소비','계약서의 문구','월별 현금 흐름'],
 ['일을 통해 얻고 싶은 가치','주도하고 싶은 업무','동료와의 신뢰','협상할 조건','급여와 생활 리듬'],
 ['공부를 시작한 이유','학습 동기','시험 전 긴장','오답의 원인','복습할 시간'],
 ['반복된 전환점','시작하고 멈춘 일','오래 남은 감정','판단을 바꾼 말','생활 속 변화'],
 ['포기하기 어려운 가치','하고 싶은 일','마음이 편해지는 순간','비교의 근거','감당할 비용'],
 ['고민의 큰 줄기','행동을 옮길 힘','마음의 반응','판단에 쓴 근거','현실적인 여건']
 ];
 const prompts=[
 ['오늘 한 장면에 이 주제가 드러난다면 어디일까요?'],
 ['해석을 빼고도 남는 행동을 하나 떠올려요.','내 기대가 그 행동에 어떤 뜻을 더했나요?','상대가 아니라고 답할 여지도 남겨 두세요.'],
 ['내가 먼저 원하는 관계를 그려 봐요.','좋았던 순간과 어려웠던 순간을 함께 떠올려요.','지금 서로에게 편한 간격은 어느 정도일까요?','내 쪽에서 바꿀 수 있는 행동을 골라요.','다시 이야기한다면 첫 문장에 어떤 마음을 담고 싶나요?'],
 ['수입 외에도 이미 가진 기술과 시간을 헤아려요.','반복해서 나가는 비용에 비춰 보세요.','여유를 잃지 않을 한도를 정해요.'],
 ['지금 맡은 일 중 어느 대목과 닮았나요?','환경이 바뀌어도 필요한 조건을 적어요.','이번 주에 직접 확인할 정보를 정해요.'],
 ['스스로 풀어낸 문제를 하나 떠올려요.','틀리는 순간을 되짚어 보세요.','남은 시간에 맞는 연습량을 정해요.'],
 ['지금까지 이어진 습관을 살펴요.','지금 반복하는 선택은 무엇인가요?','이 흐름을 이어 가면 어떤 가능성이 생길까요?'],
 ['두 길에 공통으로 적용할 잣대를 세워요.','A에서 얻고 싶은 경험은 무엇인가요?','A를 위해 비워야 할 자리를 생각해요.','B를 골랐을 때 기대되는 하루를 그려요.','B를 오래 유지할 때의 부담을 살펴요.'],
 ['지금 가장 자주 떠오르는 장면을 찾아요.','첫 카드의 움직임을 막는 조건은 무엇인가요?','이 고민이 처음 생긴 시기로 돌아가 봐요.','이미 끝난 일의 영향이 남았는지 살펴요.','원하는 결과의 구체적인 모습을 그려요.','가장 먼저 알아차릴 변화는 무엇일까요?','내가 맡고 있는 역할을 돌아봐요.','외부에서 오는 기대를 구별해요.','기대가 큰 만큼 걱정되는 부분도 적어요.','지금의 선택을 이어 갈 때 만날 수 있는 한 장면이에요.']
 ];
 const gold='#ffda8e',ink='#110f2b',cream='#fff1ca';
 const glyphs=[
 'M-32 46L18 -24M-17 25Q-35 -40 34 -48L32 -18L14 -8L30 -10Q22 21 -17 25Z',
 'M0 0C-63 -95 -63 95 0 0C63 -95 63 95 0 0Z',
 'M20 -40A44 44 0 1 0 38 25A39 39 0 0 1 20 -40Z',
 'M0 48V0M0 35Q-33 35 -34 12Q-5 11 0 35M0 22Q29 22 34 0Q6 1 0 22M0 0Q-33 0 -36 -36L-13 -22L0 -50L13 -22L36 -36Q33 0 0 0Z',
 'M-32 27L-43 -29L-17 -6L0 -43L17 -6L43 -29L32 27ZM-30 16H30M-7 0L0 -10L7 0L0 10Z',
 'M-39 40L19 -18M-35 25L-25 35M39 40L-19 -18M35 25L25 35M19 -18a14 14 0 1 1 1 1M-19 -18a14 14 0 1 0 -1 1',
 'M-12 24Q-65 -18 -37 -29Q-22 -34 -12 -18Q9 -42 24 -22Q32 -9 -12 24ZM11 39Q-27 6 -11 -6Q1 -16 11 -2Q38 -25 45 -3Q46 12 11 39Z',
 'M-42 -20H42L28 12H-28ZM-26 -20L-40 -42H-50M-23 13a13 13 0 1 0 1 0M23 13a13 13 0 1 0 1 0',
 'M0 -42L23 -29L41 -36L36 -8L42 14L0 48L-42 14L-36 -8L-41 -36L-23 -29ZM-23 -17L-12 21L0 30L12 21L23 -17M-23 -9L-5 0M23 -9L5 0M-6 9H6L0 16Z',
 'M-18 34L-24 -17H24L18 34ZM-30 -17L0 -39L30 -17ZM-24 34H24V41H-24ZM0 22Q-17 13 0 -8Q17 13 0 22Z',
 'M0 -41A41 41 0 1 1 -1 -41ZM0 -32A32 32 0 1 1 -1 -32ZM0 -40V40M-40 0H40M-28 -28L28 28M-28 28L28 -28',
 'M0 -42V34M-21 36H21M-35 -22H35M-32 -22L-48 12H-16ZM32 -22L16 12H48ZM-48 12Q-32 37 -16 12M16 12Q32 37 48 12',
 'M-40 -42H40M0 -42V46M0 -24Q-41 -4 0 46Q41 -4 0 -24ZM0 14L-17 -3M0 24L16 6',
 'M0 46V0M-40 1Q-25 32 -14 6M0 0Q-37 0 -30 -31L-10 -18L0 -39L10 -18L30 -31Q37 0 0 0M35 0Q47 19 20 28Z',
 'M-44 -36H-6Q-7 -3 -25 -3Q-44 -3 -44 -36M-25 -3V18M-39 18H-11M5 -9H43Q43 22 24 22Q5 22 5 -9M24 22V42M10 42H38',
 'M-7 -8L12 -34Q36 -53 44 -29Q46 -19 13 8Q-14 21 -7 -8ZM7 8L-12 34Q-36 53 -44 29Q-46 19 -13 -8Q14 -21 7 8Z',
 'M-32 40L-26 -19H22L30 40ZM-19 -39L-35 -15H-4L-20 12L23 -28H-2L9 -48ZM3 40V19H14V40',
 'M0 -52L8 -18L33 -34L18 -8L52 0L18 8L33 34L8 18L0 52L-8 18L-33 34L-18 8L-52 0L-18 -8L-33 -34L-8 -18Z',
 'M-39 0A39 39 0 1 1 39 0Q5 -29 -39 0M-40 12Q-20 4 0 12T40 12M-31 26Q-15 18 0 26T31 26M-18 39H18',
 'M0 -27A27 27 0 1 1 -1 -27ZM0 -17A17 17 0 1 1 -1 -17Z',
 'M-40 32L-3 -5L-10 -37L37 10L5 3L-32 40ZM-14 -41L41 14M-25 18L-42 -1L-6 -6',
 'M0 -45A34 45 0 1 1 -1 -45ZM0 -45Q-35 0 0 45Q35 0 0 -45M-34 0H34M-29 -22H29M-29 22H29'
 ];
 const pips=['','M-3 40V-23L0 -44L4 -23V40ZM2 0Q28 -1 23 -25Q3 -22 2 0M-3 15Q-30 8 -23 -10Q-2 -5 -3 15','M-29 -27H29Q27 12 0 12Q-27 12 -29 -27ZM0 12V33M-20 35H20M-24 -18H24','M0 -49L7 -26L4 18H-4L-7 -26ZM-22 21H22M0 21V41M-6 41H6','M0 -34A34 34 0 1 0 1 -34ZM0 -27L16 23L-26 -8H26L-16 23Z'];
 function paint(c,id){
  const back=id<0,card=deck[id],s=card?.suit||0;
  const hue=back?243:s?[0,9,194,225,154][s]:[220,273,230,343,5,35,323,207,27,212,266,168,195,255,181,353,240,222,249,24,274,152][id];
  let seed=177+id*13;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const tone=(l,h=hue)=>'hsl('+h+',48%,'+l+'%)';
  const path=(d,col=gold,w=1,fill)=>{
   const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
   c.lineWidth=w;c.strokeStyle=col;c.stroke(p);
  };
  const ring=(x,y,r,col=gold,w=1,fill)=>{
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}
   c.lineWidth=w;c.strokeStyle=col;c.stroke();
  };
  const text=(v,y,size)=>{c.fillStyle=cream;c.font='bold '+size+'px serif';c.textAlign='center';c.fillText(v,120,y,195)};
  c.save();c.scale(c.canvas.width/240,c.canvas.height/400);
  c.lineJoin='round';c.lineCap='round';
  const sky=c.createLinearGradient(0,0,0,370);
  sky.addColorStop(0,'#0c0c25');sky.addColorStop(.55,tone(back?20:39));sky.addColorStop(1,tone(64,hue+32));
  c.fillStyle=sky;c.fillRect(0,0,240,400);
  for(let i=0;i<100;i++){
   const x=12+rnd()*216,y=14+rnd()*340,r=rnd()*1.3;
   ring(x,y,r,'#fff1bd99',.35,cream);
   if(i%8===0)path('M'+x+' '+(y-4)+'v8m-3 -4h6',cream,.8);
  }
  for(let j=0;j<4;j++){
   let d='M0 400';
   for(let x=0;x<=240;x+=5)d+='L'+x+' '+(255+j*24+Math.sin(x*.04+id+j*2)*15+15*rnd());
   path(d+'V400Z','#eac38988',.75,tone(27-j*5));
  }
  for(let i=0;i<24;i++){
   const x=rnd()*240,y=335+rnd()*23,h=10+Math.abs(x-120)*rnd()*.65;
   path('M'+x+' '+(y-h)+'l-12 '+h+'h24Z',ink,.6,ink);
  }
  const metal=c.createLinearGradient(25,70,215,300);
  ['#d18c45','#fff6ba','#efb86a','#fff4c5','#bc793c'].forEach((v,i)=>metal.addColorStop(i/4,v));
  c.translate(120,back?200:176);
  for(let i=0;i<48;i++){
   c.rotate(Math.PI/24);path(i%4?'M0 -81V-91':'M0 -75L-3 -87L0 -105L3 -87Z',metal,1);
  }
  ring(0,0,99,metal,.8);ring(0,0,79,metal,2,tone(14));ring(0,0,73,metal,.7);
  if(back){
   for(let i=0;i<12;i++){c.rotate(Math.PI/6);path('M0 -135L32 0L0 135L-32 0Z',metal,1)}
   ring(0,0,40,gold,2,ink);c.scale(.68,.68);path(glyphs[17],cream,2,gold);
  }else if(!s){
   if(id===19||id===8)for(let i=0;i<24;i++){c.rotate(Math.PI/12);path('M0 -47V-60',metal,1.7)}
   c.scale(1.22,1.22);c.shadowColor='#ffc050';c.shadowBlur=9;
   path(glyphs[id],metal,2.5,'#eeb56322');
  }else{
   const n=card.rank<10?card.rank+1:1;
   if(n===1){
    if(card.rank>9){
     c.save();c.translate(0,-42);c.scale(.35,.35);path([glyphs[0],glyphs[7],glyphs[3],glyphs[4]][card.rank-10],metal,4);c.restore();c.translate(0,14);
    }
    path(pips[s],metal,3,'#ffc17044');
   }else for(let i=0;i<n;i++){
    c.save();c.rotate(i*2*Math.PI/n);c.translate(0,-45);c.rotate(-i*2*Math.PI/n);
    const z=Math.min(.52,2.9/n);c.scale(z,z);path(pips[s],metal,1.9/z,'#ffcf7155');c.restore();
   }
  }
  c.restore();c.save();c.scale(c.canvas.width/240,c.canvas.height/400);
  c.strokeStyle=metal;c.lineWidth=2.6;c.strokeRect(6,6,228,388);c.lineWidth=.8;c.strokeRect(11,11,218,378);
  for(let i=0;i<2;i++){
   path('M11 55Q34 50 54 11M229 55Q206 50 186 11M11 23H23V11M229 23H217V11',metal,1.7);
   c.translate(240,400);c.rotate(Math.PI);
  }
  if(!back){
   text(s?suits[s]+'  ·  '+ranks[card.rank]:'✦   '+id+'   ✦',45,16);
   c.fillStyle='#0d1129e8';c.fillRect(12,340,216,48);text(card.name,371,20);
  }
  c.restore();
 }
 const key='starTarot:v1',url='https://dizany.github.io/hanpan-web/';
 let journal=[],muted=false,saved=true,mode=0,page='home',drawn=[],pile=[],offset=0,filter=0,selected=0,fromLog=false,record,locked=false;
 const valid=r=>r&&Number.isInteger(r.mode)&&spreads[r.mode]&&Number.isFinite(r.date)&&Array.isArray(r.cards)&&
  r.cards.length===spreads[r.mode].slots.length&&r.cards.every(x=>Number.isInteger(x)&&x>=0&&x<156)&&new Set(r.cards.map(x=>x%78)).size===r.cards.length;
 try{
  const d=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(d?.journal))journal=d.journal.filter(valid).slice(0,50);
  muted=d?.muted===true;
 }catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify({journal,muted}));saved=true}catch{saved=false}}
 const date=r=>new Date(r.date).toLocaleString('ko-KR',{month:'long',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'});
 const art=(x,cls='')=>`<canvas class="tr-face ${cls} ${x>=78?'tr-rev':''}" data-id="${x%78}" width="360" height="600" role="img" aria-label="${x<0?'카드 뒷면':deck[x%78].name+' '+orientation(x)}"></canvas>`;
 const orientation=x=>x>=78?'역방향':'정방향';
 const word=x=>deck[x%78].words[Number(x>=78)];
 const name=x=>deck[x%78].name;
 const particle=(v,a,b)=>(v.charCodeAt(v.length-1)-44032)%28?a:b;
 const card=()=>collectionCard('tarotOpen','별빛 타로','카드 78장으로 읽는 오늘의 이야기','tarot.open()','').replace('종목 선택','타로 보기');
 let ac,timer;
 function stop(){clearInterval(timer);ac?.close();ac=null}
 function note(hz,time=.55,delay=0){
  if(!ac||ac.state!=='running')return;
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
  o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.04);
  g.gain.exponentialRampToValueAtTime(.0001,t+time);
  o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+time);
 }
 function music(){
  stop();if(muted||!hub.sound())return;
  try{
   ac=new AudioContext();let i=0;
   function chime(){note([220,330,440,494,392,294,247,330][i++%8],3)}
   chime();timer=setInterval(chime,1450);
  }catch{stop()}
 }
 function pause(){ac?.suspend()}
 function resume(){if(!document.hidden)ac?.resume()}
 window.addEventListener('hanpanPause',pause);window.addEventListener('hanpanResume',resume);
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
 const notice='재미와 자기성찰을 위한 타로예요. 타인의 마음이나 미래를 확정할 수 없어요.';
 function lobby(){
  return `<div class="tr-banner"><div><small>✧　STARLIGHT TAROT</small><h1>별빛 타로</h1><p>마음에 질문 하나를 품고<br>별빛 아래 카드를 골라 보세요.</p></div>
  <div class="tr-cover">${art(2)}${art(-1)}${art(17)}</div></div>
  <div class="tr-row"><button data-go="book">카드 도감 · 78</button><button data-go="log">기록장 · ${journal.length}</button></div>
  <h2>무엇이 궁금한가요?</h2><div class="tr-modes">
  ${spreads.map((s,i)=>`<button data-mode="${i}"><span>${'☀☾♡◇♜✎⌛⚖✧'[i]}</span><b>${s.name}</b><small>${s.slots.length}장</small></button>`).join('')}</div><p class="tr-fine">${notice}</p>`;
 }
 function shuffle(){
  pile=deck.map(c=>c.id);
  for(let i=pile.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [pile[i],pile[j]]=[pile[j],pile[i]];
  }
  offset=0;drawn=[];locked=false;fromLog=false;
  [330,494,659].forEach((v,i)=>note(v,.5,i*.09));render('draw');
 }
 function table(){
  const s=spreads[mode],n=drawn.length,hand=pile.slice(offset,offset+7);
  return `<div class="tr-center"><small>${s.name}　·　${n} / ${s.slots.length}</small>
   <h1>${s.slots[n]}</h1><p>${s.ask}</p></div>
   <div class="tr-slots ${mode===8?'tr-cross':''}">${s.slots.map((v,i)=>`<div title="${v}" class="${n===i?'tr-next':''}">${i<n?art(drawn[i]):i+1}</div>`).join('')}</div>
   <div class="tr-center">${n?'<b>'+name(drawn[n-1])+' · '+orientation(drawn[n-1])+'</b>':'<b>이끌리는 카드 한 장을 선택하세요</b>'}</div>
   <div class="tr-fan">${hand.map((v,i)=>`<button aria-label="${offset+i+1}번째 카드" data-pick="${i}" style="--i:${i-(hand.length-1)/2}">${art(-1)}</button>`).join('')}</div>
   <div class="tr-row"><button data-shift="-1" aria-label="이전 카드">‹</button><small>${offset+1}–${offset+hand.length} / ${pile.length}</small><button data-shift="1" aria-label="다음 카드">›</button></div>
   <button data-reset class="tr-link">처음부터 다시 섞기</button>`;
 }
 function pick(i,btn){
  if(locked||page!=='draw'||!Number.isInteger(pile[offset+i]))return;
  locked=true;
  const x=pile.splice(offset+i,1)[0]+(Math.random()<.5?78:0);
  drawn.push(x);note(660);note(990,.8,.12);
  btn.classList.add('tr-turn');
  btn.insertAdjacentHTML('beforeend',art(x,'tr-front'));
  paint(btn.lastElementChild.getContext('2d'),x%78);
  const root=view.firstElementChild;
  setTimeout(()=>{
   if(root!==view.firstElementChild)return;
   locked=false;offset=0;
   if(drawn.length===spreads[mode].slots.length){
    record={mode,cards:drawn.slice(),date:Date.now()};
    journal=[record,...journal].slice(0,50);save();render('result');
   }else render('draw');
  },matchMedia('(prefers-reduced-motion: reduce)').matches?100:950);
 }
 const themes=['삶의 방향','행동','감정','생각','현실'];
 const bridges=[
 ['두 장 모두 큰 전환을 다뤄요. 바꾸려는 이유가 처음과 끝에서 같은지 살펴보세요.','중요하게 여기는 가치를 작은 행동 하나로 옮긴다면 무엇일까요?','옳다고 믿은 길과 마음이 편해지는 길이 겹치는지 보세요.','당연하게 여긴 원칙에도 확인이 필요한 전제가 있을 수 있어요.','큰 방향을 정했다면 일주일의 시간과 비용으로 바꿔 계산해 보세요.'],
 ['','추진력이 두 번 겹쳤어요. 동시에 시작하기보다 순서를 정하면 힘이 덜 흩어져요.','하고 싶은 일에 마음도 따라오는지 하루 쉬고 다시 살펴요.','움직이기 전 멈출 기준을 정해 두면 결정을 되돌리기도 쉬워져요.','열정을 오래 유지하려면 쓸 수 있는 시간의 한도를 정해요.'],
 ['','','감정이 겹치는 조합이에요. 내가 느낀 것과 상대에게 기대한 것을 따로 적어 보세요.','느낌을 말로 옮길 때 관찰한 사실과 내 해석을 구별해요.','마음이 원하는 돌봄을 오늘 가능한 작은 일정으로 만들어 봐요.'],
 ['','','','생각이 꼬리를 물 수 있어요. 결정을 바꿀 만한 정보 하나에만 집중해요.','분석한 조건을 실제 일정이나 숫자 한 가지와 맞춰 보세요.'],
 ['','','','','현실적인 조건에 무게가 실려요. 당장 얻는 것과 오래 유지할 수 있는 것을 나란히 봐요.']
 ];
 function pair(cards,i,j){
  const a=cards[i],b=cards[j],x=deck[a%78].suit,y=deck[b%78].suit;
  return `<section><small>${i+1} · ${name(a)}　×　${j+1} · ${name(b)}</small>
   <h3>${word(a)} → ${word(b)}</h3><p>${bridges[Math.min(x,y)][Math.max(x,y)]}</p>
   <p>${(a>=78)===(b>=78)?a>=78?'두 장 모두 역방향이에요. 두 주제 중 가장 쉽게 풀 수 있는 걸림돌부터 골라요.':'두 방향을 함께 살릴 수 있는 가장 작은 시도를 찾아보세요.':a>=78?`‘${word(a)}’에서 막힌 부분을 ‘${word(b)}’의 관점으로 다시 살펴봐요.`:`‘${word(a)}’에 힘을 쏟을 때 ‘${word(b)}’의 신호를 놓치지 마세요.`}</p></section>`;
 }
 function reading(){
  const {cards,mode:m}=record,s=spreads[m],first=cards[0],last=cards[cards.length-1];
  const pairs=m===7?[[1,2],[3,4],[1,3]]:m===8?[[0,1],[2,4],[3,5],[6,7],[8,9]]:m===2?[[0,2],[1,3],[2,4]]:m===0?[]:[[0,1],[1,2]];
  const summary=m===0?`오늘의 단어는 ‘${word(first)}’${particle(word(first),'이에요','예요')}. 오전에는 이 단어가 떠오르는 상황을 살펴보고, 저녁에는 내 반응이 어땠는지 돌아보세요.`:
   m===7?`내 기준은 ‘${word(first)}’입니다. A는 ‘${word(cards[1])}’의 매력과 ‘${word(cards[2])}’의 부담을, B는 ‘${word(cards[3])}’의 매력과 ‘${word(last)}’의 부담을 함께 살펴보세요.`:
   `${s.slots[0]}에 나타난 ‘${word(first)}’에서 출발해, ${s.slots[1]}의 ‘${word(cards[1])}’${particle(word(cards[1]),'을','를')} 거쳐 마지막 ‘${word(last)}’까지 이어지는 흐름이에요. ${themes[deck[first%78].suit]}에서 시작한 고민을 ${themes[deck[last%78].suit]}의 관점에서 다시 보면 무엇이 달라질까요?`;
  return `<small>${date(record)}</small><h1>${s.name}</h1>
  <div class="tr-slots ${m===8?'tr-cross':''}">${cards.map((x,i)=>`<div>${art(x)}<sup>${i+1}</sup></div>`).join('')}</div>
  <section><small>종합 리딩</small><h2>${m===0?name(first):word(first)+' → '+word(last)}</h2><p>${summary}</p><blockquote>${s.tip}</blockquote></section>
  <div class="tr-row"><button data-save>이미지 저장</button><button class="tr-gold" data-share>결과 공유</button></div>
  <div role="status" id="tr-status"></div>
  ${cards.map((x,i)=>{
   const c=deck[x%78],rev=Number(x>=78);
   return `<section><small>${String(i+1).padStart(2,'0')}　·　${s.slots[i]}</small><div class="tr-detail">${art(x)}<div><h3>${c.name}</h3><small>${orientation(x)} · ${word(x)}</small><p>${c.lines[rev]}</p></div></div>
   <p>‘${c.symbol}’의 상징을 떠올려 보세요. 이번에 살펴볼 주제는 <b>${lenses[m][c.suit]}</b>입니다. ${prompts[m][i]}</p>
   ${m===0?`<blockquote>다른 시선 · ${c.words[1-rev]}<br>${c.lines[1-rev]}</blockquote>`:''}</section>`;
  }).join('')}
  ${pairs.length?'<h2>함께 읽는 카드</h2>'+pairs.map(([i,j])=>pair(cards,i,j)).join(''):''}
  <p class="tr-fine">${notice}</p><button class="tr-gold" data-again>새 리딩 시작</button><button class="tr-link" data-remove>이 기록 삭제</button>`;
 }
 function book(){
  return `<h1>카드 도감</h1><div class="tr-tabs">${suits.map((v,i)=>`<button data-filter="${i}" aria-pressed="${filter===i}">${v}</button>`).join('')}</div>
  <div class="tr-grid">${deck.filter(c=>c.suit===filter).map(c=>`<button data-info="${c.id}">${art(c.id)}${c.name}</button>`).join('')}</div>`;
 }
 function info(){
  const c=deck[selected];
  return `<div class="tr-center"><small>${suits[c.suit]} · 상징 ${c.symbol}</small><h1>${c.name}</h1>${art(selected)}</div>
   ${c.words.map((v,i)=>`<section><small>${i?'역방향':'정방향'} · ${v}</small><p>${c.lines[i]}</p></section>`).join('')}
   <div class="tr-row"><button data-info="${(selected+77)%78}">‹ 이전 카드</button><button data-info="${(selected+1)%78}">다음 카드 ›</button></div>`;
 }
 function log(){
  return `<h1>타로 기록장</h1><p>최근 리딩 50건을 이 기기에만 보관해요.</p>
   ${journal.map((r,i)=>`<button data-record="${i}">${art(r.cards[0])}<span><small>${date(r)}</small><br>${spreads[r.mode].name} · ${name(r.cards[0])}</span></button>`).join('')||'<section>아직 뽑은 카드가 없어요.</section>'}`;
 }
 function poster(){
  const c=document.createElement('canvas'),g=c.getContext('2d'),{cards,mode:m}=record;
  c.width=1000;c.height=1300;
  const bg=g.createLinearGradient(0,0,0,1300);bg.addColorStop(0,'#352350');bg.addColorStop(1,ink);g.fillStyle=bg;g.fillRect(0,0,1000,1300);
  g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(25,25,950,1250);
  function line(str,y,size,col=cream,x=500,max=880){
   g.fillStyle=col;g.textAlign='center';g.font='bold '+size+'px sans-serif';g.fillText(str,x,y,max);
  }
  line('✦  별빛 타로  ✦',102,38,gold);line(spreads[m].name,198,60);
  const cols=Math.min(5,cards.length),w=cols===1?338:cols===3?250:162,h=w*5/3;
  cards.forEach((x,i)=>{
   const tile=document.createElement('canvas');tile.width=480;tile.height=800;paint(tile.getContext('2d'),x%78);
   const cx=500+(i%cols-(cols-1)/2)*(w+18),cy=cards.length===10?400+Math.floor(i/5)*364:555;
   g.save();g.translate(cx,cy);if(x>=78)g.rotate(Math.PI);g.drawImage(tile,-w/2,-h/2,w,h);g.restore();
   line(name(x),cy+h/2+32,24,cream,cx,w);line(orientation(x),cy+h/2+62,21,gold,cx,w);
  });
  line(cards.length===1?word(cards[0]):word(cards[0])+'  →  '+word(cards[cards.length-1]),1050,43,gold);
  line(spreads[m].tip,1128,29);line('dizany.github.io/hanpan-web/',1210,26,gold);
  return c;
 }
 async function send(share){
  const status=document.getElementById('tr-status');
  try{
   const c=poster();
   if(location.href.startsWith('file:///android_asset/')){
    window.prompt(share?'tarot-share':'tarot-save',c.toDataURL().split(',')[1]);return;
   }
   const blob=await new Promise(resolve=>c.toBlob(resolve));
   const file=new File([blob],'Hanpan-Tarot.png',{type:'image/png'});
   if(share&&navigator.share){
    if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:'별빛 타로'});
    else await navigator.share({text:'별빛 타로 · '+name(record.cards[0])+' · '+word(record.cards[0]),url});
   }else{
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    status.textContent=share?'이미지를 내려받아 공유해 주세요.':'이미지 다운로드를 요청했어요.';
   }
  }catch(e){status.textContent=e.name==='AbortError'?'공유를 취소했어요.':'이미지를 내보내지 못했어요.'}
 }
 function render(next){
  page=next;locked=false;
  const body=({home:lobby,draw:table,book,info,result:reading,log,remove:()=>'<h1>이 기록을 지울까요?</h1><button data-confirm>기록 삭제</button><button data-back>취소</button>'})[page]();
  view.innerHTML=`<div id="tarot"><nav><button data-back>‹ ${page==='home'?'한판':'뒤로'}</button><strong>✦ 별빛 타로</strong><button data-sound ${hub.sound()?'':'disabled'}>${hub.sound()?muted?'소리 켜기':'소리 끄기':'음소거'}</button></nav>${saved?'':'<p>저장 공간이 부족해 새 기록이 남지 않을 수 있어요.</p>'}${body}</div>`;
  const root=view.firstElementChild;
  root.querySelectorAll('canvas').forEach(c=>paint(c.getContext('2d'),+c.dataset.id));
  root.onclick=handle;window.scrollTo(0,0);
 }
 function back(){
  if(page==='home'){stop();home()}
  else render(page==='info'?'book':page==='remove'?'result':page==='result'&&fromLog?'log':'home');
  return true;
 }
 function handle(e){
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if('back' in d)return back();
  if('sound' in d){
   muted=!muted;save();music();b.textContent=muted?'소리 켜기':'소리 끄기';return;
  }
  if(locked)return;
  if(d.go)return render(d.go);
  if('mode' in d){mode=+d.mode;shuffle()}
  else if('filter' in d){filter=+d.filter;render('book')}
  else if('info' in d){selected=+d.info;filter=deck[selected].suit;render('info')}
  else if('reset' in d||'again' in d){if(page==='result')mode=record.mode;shuffle()}
  else if('shift' in d){
   const pages=Math.ceil(pile.length/7);offset=(offset/7+pages+Number(d.shift))%pages*7;render('draw');
  }
  else if('pick' in d)pick(+d.pick,b);
  else if('record' in d){fromLog=true;record=journal[+d.record];render('result')}
  else if('remove' in d)render('remove');
  else if('confirm' in d){journal=journal.filter(r=>r!==record);save();render('log')}
  else if('save' in d||'share' in d)send('share' in d);
 }
 function open(){screen='tarot';view.className='tarot-view';render('home');music()}
 return {card,open,back,playing:()=>false};
})();
