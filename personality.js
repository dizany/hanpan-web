// Each row pairs two related everyday situations, keyed toward opposite poles.
// Keep row IDs stable for unfinished sessions.
const personality=(()=>{
 const axes=['EI','SN','TF','JP'];
 const labels=['외향','내향','감각','직관','사고','감정','판단','인식'];
 const bank=[
`모임을 마치고 나면 사람들과 더 이야기할 기운이 난다|여럿이 만난 날은 혼자 조용히 쉬어야 기운이 돌아온다
처음 가는 동호회에서 옆 사람에게 먼저 말을 건다|낯선 모임에서는 분위기를 충분히 살핀 뒤 대화에 낀다
고민을 누군가에게 말하는 동안 생각이 정리된다|고민은 혼자 정리한 다음에야 다른 사람에게 꺼낸다
예정이 없던 토요일에는 누가 시간이 되는지 알아본다|갑자기 하루가 비면 혼자 보낼 시간이 생겨 반갑다
새로운 일을 배울 때 다른 사람과 함께 해보는 게 즐겁다|처음 배우는 기술은 혼자 연습할 때 편하다
재미있는 일이 생기면 바로 누군가에게 전화를 걸고 싶다|기쁜 소식을 들어도 한동안 혼자 여운을 즐긴다
여행지에서 현지 사람과 이야기 나누는 재미가 크다|낯선 도시에서는 혼자 거리를 둘러보는 시간이 좋다
점심시간에 여러 사람과 떠들고 나면 오후에 힘이 난다|바쁜 날 점심은 혼자 먹으며 머리를 식히는 게 좋다
회의에서 떠오르는 아이디어를 그때그때 말한다|회의 중에는 내 의견을 메모하며 다듬은 뒤 말한다
친구가 자기 친구들을 불러도 새로운 만남이 기대된다|친한 친구와의 약속에 모르는 사람이 합류하면 아쉽다
오랜만에 만난 사람과 금세 긴 대화를 시작한다|오랜만에 만난 지인과는 말문이 트이는 데 시간이 걸린다
내 생일에는 여러 친구를 한자리에 초대하고 싶다|특별한 날은 아주 가까운 한두 사람과 보내고 싶다
책을 읽고 나면 다른 사람의 감상이 곧바로 궁금해진다|영화를 보고 나면 바로 이야기하기보다 혼자 곱씹고 싶다
친목 모임에서 사람들 사이를 오가며 두루 이야기를 나눈다|행사장에서는 마음이 맞는 한 사람과 오래 대화한다
새로운 동네에 가면 이웃과 인사를 나누며 친해지고 싶다|이사 후에는 내 공간에 익숙해지는 시간을 먼저 갖고 싶다
함께 운동하는 사람이 있으면 금방 활력이 생긴다|운동은 혼자 내 리듬에 맞춰 할 때 가장 상쾌하다
단체 채팅방에 먼저 화제를 꺼내는 일이 많다|단체 채팅방에서는 주로 올라온 이야기를 읽는 편이다
사람들이 모인 자리에서 내 경험을 들려주는 게 즐겁다|여럿이 이야기할 때 듣는 역할이 더 편하다
일이 꼬였을 때 동료와 잠깐 수다를 떨면 다시 집중된다|일이 막히면 혼자 산책하며 머릿속을 비운다
취미를 시작하면 같은 관심사를 가진 모임도 찾게 된다|좋아하는 취미는 나만의 시간으로 남겨두고 싶다
공부한 내용을 다른 사람에게 설명할 때 이해가 깊어진다|새로 익힌 내용은 혼자 글로 옮겨 볼 때 잘 정리된다
오랜 시간 집에 혼자 있으면 사람들을 만나러 나가고 싶다|혼자서 하루를 보내도 대체로 지루하지 않다
축제에 가면 사람들과 함께 환호하는 분위기에 힘을 얻는다|축제에서는 조금 떨어진 곳에서 조용히 구경하는 게 좋다
가족 모임이 끝나갈 때쯤 자리를 더 이어가고 싶어진다|친척이 많이 모인 날에는 중간중간 혼자 쉴 곳을 찾는다
새 팀에 합류하면 여러 동료에게 나를 소개하며 일을 시작한다|새 팀에서는 한 사람씩 천천히 알아가는 방식이 편하다`,
`여행을 떠올리면 거리의 소리나 음식 맛이 먼저 기억난다|여행을 추억할 때 그곳이 내게 어떤 의미였는지 먼저 떠올린다
새 기능은 실제로 쓰는 예시를 보면 빨리 이해된다|새 도구를 접하면 전체 작동 원리부터 알고 싶다
이야기를 들을 때 사건이 일어난 순서를 눈여겨본다|이야기를 듣다 보면 다음에 벌어질 일을 상상한다
맛집을 소개할 때 메뉴와 가격을 구체적으로 설명한다|좋았던 가게를 소개할 때 다른 장소에 빗대어 분위기를 전한다
새 일을 맡으면 전에 잘됐던 방법부터 떠올린다|새 과제가 생기면 기존과 다른 접근법이 먼저 생각난다
강의를 듣고 나면 강사가 든 구체적인 사례가 기억에 남는다|강의가 끝나면 여러 사례를 관통하는 주제가 기억에 남는다
사진을 보면 표정이나 배경의 작은 물건에 먼저 눈이 간다|사진 한 장을 보면 그 장면 앞뒤의 이야기가 궁금하다
제품 설명에서 지금 사용할 수 있는 기능에 관심이 간다|신제품을 보면 앞으로 생활이 어떻게 달라질지 상상한다
길을 알려줄 때 건물 이름과 횡단보도 같은 표식을 짚어 준다|길을 설명할 때 동네의 전체적인 구조부터 그려 준다
책에서 실제 생활에 바로 써먹을 수 있는 내용에 밑줄을 긋는다|책을 읽다 전혀 다른 분야와 이어지는 생각이 들면 메모한다
꿈에서 본 색이나 장소를 또렷하게 떠올리는 편이다|꿈을 꾸고 나면 그 안의 상징을 해석해 보는 편이다
옷을 고를 때 직접 만져 본 촉감과 착용감에 마음이 간다|새 옷을 보면 여러 스타일로 바꿔 입는 모습이 떠오른다
새 요리를 배울 때 재료의 양과 익힌 시간에 주목한다|요리법을 보면 재료를 바꿔 만들 다른 요리가 떠오른다
회의 내용을 요약할 때 실제로 나온 발언을 중심으로 적는다|회의를 정리할 때 따로 나온 의견 사이의 연결점을 찾는다
동네를 걷다 간판이나 진열이 달라진 곳이 눈에 들어온다|동네를 걷다 보면 몇 년 후의 거리 모습이 그려진다
다큐멘터리에서 실제 현장을 보여주는 장면이 특히 좋다|다큐멘터리를 보면 지금의 추세가 어디까지 이어질지 궁금해진다
배운 기술을 익숙한 과제에 적용해 보는 데 재미를 느낀다|새 기술을 배우면 뜻밖의 용도를 찾아보고 싶다
어릴 적 이야기를 할 때 당시 물건이나 장소를 자세히 묘사한다|옛날이야기를 하다 보면 지금의 나와 연결되는 부분을 찾는다
노래를 들을 때 악기 소리와 박자 변화가 귀에 들어온다|노래를 듣다 보면 가사에 감춰진 뜻을 생각한다
친구의 경험담을 들을 때 정확히 어떤 일이 있었는지 묻는다|친구의 이야기를 들으며 그 속에 반복되는 흐름을 짚어 본다
그림을 볼 때 붓 자국과 색의 조합을 유심히 살핀다|전시를 보면 작가가 건네려는 메시지를 떠올린다
새로운 장소를 소개받으면 실제 사진을 여러 장 보고 싶다|낯선 장소의 이름만 듣고도 그곳의 풍경을 그려보곤 한다
수치를 볼 때 가장 큰 값과 작은 값부터 살펴본다|자료를 보면 여러 수치 사이의 관계가 먼저 궁금하다
물건을 고칠 때 눈에 보이는 고장 부위부터 살핀다|기계가 멈추면 여러 원인이 어떻게 얽혔을지 가설을 세운다
내가 직접 경험한 일에 대해 이야기할 때 흥미가 커진다|만약에 일어날 법한 일을 놓고 상상하며 대화하는 게 즐겁다`,
`친구가 일 때문에 속상해하면 상황이 꼬인 원인부터 짚는다|힘든 일을 털어놓는 친구에게 우선 그 마음을 알아줬다는 말을 건넨다
회비를 정할 때 누구에게나 같은 기준을 적용하는 게 마음 편하다|회비가 부담스러운 사람이 있다면 개인 사정에 맞춰 조정하고 싶다
의견이 갈리면 각 주장을 뒷받침하는 근거를 먼저 비교한다|의견이 갈리면 각자가 왜 그 문제를 중요하게 여기는지 먼저 듣는다
팀을 나눌 때 필요한 능력이 고루 분배되는지 살핀다|팀을 짤 때 서로 편하게 일할 수 있는 조합을 생각한다
조언을 구하는 사람에게 선택지의 장단점을 정리해 준다|조언을 부탁받으면 상대가 진심으로 원하는 것이 무엇인지 함께 찾는다
친구가 쓴 글을 읽을 때 논리적으로 연결이 안 되는 부분부터 보인다|친구의 글을 읽을 때 어떤 마음으로 썼을지 먼저 생각한다
모임 규칙을 바꿀 때 비슷한 상황에도 일관되게 적용 가능한지 따진다|규칙 변경으로 소외될 사람이 없는지 먼저 떠올린다
선물을 고를 때 상대에게 얼마나 유용할지를 중심으로 결정한다|선물을 고를 때 둘만의 추억을 담을 수 있는지 생각한다
의견을 거절할 때 이유를 명확하게 밝히는 일에 신경 쓴다|부탁을 거절할 때 상대가 민망하지 않게 표현을 고르는 데 신경 쓴다
두 사람이 다툰 이야기를 들으면 각자 한 말의 앞뒤를 맞춰 본다|다툼을 중재할 때 양쪽이 받은 상처를 먼저 풀어주고 싶다
좋은 결정은 나중에 다른 사람이 검토해도 근거가 분명해야 한다|좋은 결정은 당사자들이 마음으로 받아들일 수 있어야 한다
회의에서 반대할 때는 예상되는 문제를 바로 제시한다|회의에서 다른 의견을 낼 때는 제안한 사람의 노력을 먼저 언급한다
가족 여행지를 정할 때 비용과 이동 시간을 표로 비교해 본다|가족 여행지를 고를 때 누구에게 가장 특별한 경험이 될지 떠올린다
칭찬을 받는다면 판단이 정확했다는 말이 특히 기쁘다|내가 있어 힘이 됐다는 말이 오래 기억에 남는다
약속을 어긴 일이 생기면 책임 범위를 분명히 하고 싶다|약속이 어긋났을 때 관계를 다시 편안하게 만드는 일을 우선한다
동료의 실수를 다룰 때 재발을 막을 절차부터 떠올린다|동료가 실수했을 때 위축되지 않도록 먼저 안심시킨다
중요한 선택을 할 때 내 판단에 모순이 없는지 되짚는다|어려운 결정을 앞두면 내가 소중히 여기는 가치에 맞는지 되묻는다
토론에서 내 의견의 허점을 지적받으면 내용을 검토하는 데 집중한다|토론 중 피드백을 받을 때 상대가 건넨 말투가 마음에 남는다
좋은 리더에게 가장 기대하는 것은 명확한 판단 기준이다|좋은 리더에게 가장 기대하는 것은 구성원의 마음을 살피는 태도다
갈등이 끝난 뒤에는 같은 문제가 다시 생길 가능성을 생각한다|갈등이 정리된 뒤에는 상대와 내 사이가 괜찮은지 살핀다
기부할 곳을 정할 때 구체적인 활동 성과를 비교한다|도움을 줄 곳을 선택할 때 마음을 움직인 사연이 큰 영향을 준다
이직을 고민할 때 역할과 보상 조건의 균형을 우선 따진다|새 일터를 고를 때 사람들과 정서적으로 잘 맞을지가 중요하다
친구에게 물건을 추천할 때 여러 제품의 성능 차이를 설명한다|친구에게 물건을 추천할 때 그 사람의 취향과 생활을 먼저 떠올린다
협업이 잘됐는지 돌아볼 때 처음 세운 목표의 달성 정도부터 본다|함께 일한 뒤에는 모두가 존중받았다고 느꼈는지 돌아본다
팀에서 내린 어려운 결정을 설명할 때 판단 근거부터 말한다|어려운 결정을 전할 때 듣는 사람의 입장을 먼저 언급한다`,
`여행을 가기 전 날짜별로 방문할 곳을 정해 둔다|여행 중에는 그날의 기분에 맞춰 갈 곳을 정하는 게 즐겁다
할 일이 여러 개면 순서를 적어 두고 시작한다|할 일이 쌓이면 그때 가장 손이 가는 것부터 시작한다
주말 약속은 며칠 전에 시간과 장소가 정해져야 편하다|주말에 만날 장소는 당일에 정해도 마음이 편하다
장보기 전에 필요한 물건을 목록으로 만든다|마트에 가서 재료를 보며 메뉴를 정하는 재미가 크다
큰 과제는 중간 마감일을 따로 정해 진행한다|긴 작업을 할 때 진도에 따라 다음 단계를 정하는 게 편하다
예약할 수 있는 식당이라면 미리 자리를 잡아둔다|외식할 때 걷다가 눈에 들어온 가게에 가는 게 좋다
일정이 바뀌면 새 시간표를 짜야 마음이 놓인다|예정이 바뀌면 생긴 여유를 즉석에서 활용하는 게 즐겁다
여러 선택지 중 괜찮은 답을 찾으면 빨리 확정하고 싶다|좋은 선택지를 찾아도 다른 가능성을 더 열어두고 싶다
새해에는 목표를 월별로 나눠 보는 편이다|새해 목표는 지내면서 관심사가 바뀌면 유연하게 바꾼다
친구들을 초대할 때 음식과 진행 순서를 미리 생각해 둔다|집에 친구들이 오면 분위기를 보며 할 일을 정한다
떠나기 전날에는 짐을 다 챙겨 두는 게 편하다|출발 직전 날씨를 보고 짐을 꾸리는 게 편하다
휴일에도 대략적인 하루 계획을 세운다|쉬는 날에는 다음에 뭘 할지 정해 두지 않는 게 좋다
일을 마치기 전에 다음 날 첫 작업을 정해 둔다|아침에 상황을 보고 그날의 우선순위를 정하는 편이다
무언가 배우기 시작하면 정해진 순서대로 끝까지 따라가고 싶다|새로운 분야는 호기심이 생긴 부분부터 자유롭게 살펴본다
결론이 정해지지 않은 회의가 끝나면 계속 신경 쓰인다|회의에서 결론을 열어 두면 새 아이디어를 더 찾을 수 있어 좋다
운동은 요일과 시간을 고정해 두는 것이 편하다|몸 상태에 따라 운동 종류와 시간을 매번 바꾸는 편이다
한 가지 일을 마무리하고 다음 일에 들어갈 때 집중이 잘된다|여러 작업을 번갈아 하며 그때그때 진도를 내는 게 잘 맞는다
약속 사이에 여유 시간을 얼마나 둘지 미리 계산한다|앞선 일정이 끝나는 시각에 맞춰 다음 일정을 조절하고 싶다
공연을 볼 때 미리 좌석과 이동 경로를 정해 둔다|외출했다가 마주친 행사에 즉흥적으로 참여하는 게 즐겁다
회의 전에 다룰 안건과 시간을 정해 놓고 싶다|논의하는 동안 자연스럽게 새 주제로 넘어가는 회의가 편하다
정리한 물건은 다시 찾을 자리를 정해 둔다|자주 쓰는 물건은 작업 상황에 맞춰 자리를 바꿔 가며 둔다
새 프로젝트는 완료 조건을 미리 정해 놓고 시작한다|프로젝트를 진행하면서 완성된 모습이 달라지는 과정이 재미있다
하루 일과에서 끝낸 일을 표시하는 데 만족감을 느낀다|예상하지 못한 일로 하루가 채워질 때 재미를 느낀다
긴 글을 쓸 때 목차를 먼저 정한다|글을 일단 써 내려가면서 구성을 잡는다
할 일을 일찍 확정해 두면 남은 시간을 더 편하게 즐긴다|선택을 마지막까지 미룰 수 있는 자유가 있을 때 더 편하다`
 ].map(group=>group.split('\n').flatMap(row=>row.split('|')));
 // Title, everyday strength, possible blind spot, small experiment.
 const types={
 ISTJ:['기록하는 항해사','일정을 현실적인 단계로 쪼개고 빠진 부분을 찾아내요.','검증된 방식이 편해서 새 제안의 장점을 놓칠 수 있어요.','다음 계획에 작은 실험 하나를 넣어 보세요.'],
 ISFJ:['다정한 정원사','주변 사람이 무심코 한 말을 기억했다가 필요한 순간에 챙겨요.','상대에게 맞추다 내가 쉬어야 할 때를 지나칠 수 있어요.','한 주에 한 번 나를 위한 약속을 먼저 잡아 보세요.'],
 INFJ:['마음을 읽는 작가','흩어진 대화에서 반복되는 마음의 주제를 발견해요.','상대의 뜻을 깊이 해석하다 혼자 결론을 낼 때가 있어요.','내가 이해한 게 맞는지 짧게 물어보세요.'],
 INTJ:['미래를 그리는 설계자','먼 목표를 그린 뒤 지금 바꿔야 할 구조를 찾아요.','머릿속에서 생략한 과정이 남에게는 낯설 수 있어요.','결론을 말할 때 출발점도 한 문장 덧붙여 보세요.'],
 ISTP:['손끝으로 푸는 기술자','복잡한 상황에서 직접 하나씩 시험하며 원인을 좁혀요.','혼자 해결하는 동안 동료들은 진행 상황이 궁금할 수 있어요.','중간에 발견한 단서 하나를 공유해 보세요.'],
 ISFP:['순간을 담는 화가','색과 소리, 분위기의 미묘한 차이로 내 취향을 표현해요.','분위기를 지키느라 원하는 걸 뒤늦게 말할 수 있어요.','메뉴를 고를 때 오늘 끌리는 것을 먼저 제안해 보세요.'],
 INFP:['이야기를 모으는 시인','일상 속 작은 장면에서 나만의 의미를 발견해요.','기대하는 모습이 선명할수록 첫 시도가 부담스러워질 수 있어요.','완성도 걱정 없이 10분짜리 초안을 만들어 보세요.'],
 INTP:['원리를 찾는 연구자','당연해 보이는 전제를 다시 묻고 다른 설명을 찾아요.','궁금한 점을 따라가다 결정이 늦어질 때가 있어요.','더 알아볼 것과 지금 정할 것을 나눠 적어 보세요.'],
 ESTP:['현장의 탐험가','눈앞의 변화를 빠르게 읽고 쓸 수 있는 자원을 찾아요.','속도를 내다 뒷정리까지 필요한 일임을 잊을 수 있어요.','시작 전에 마무리를 누가 할지 정해 보세요.'],
 ESFP:['분위기를 밝히는 연주자','사람들의 반응을 살피며 평범한 자리에도 재미를 더해요.','모두가 즐거운지 챙기다 내 피로를 놓칠 수 있어요.','모임 뒤에 비워 둘 시간을 미리 잡아 보세요.'],
 ENFP:['가능성을 잇는 여행자','서로 다른 관심사를 연결해 새로운 시도를 이끌어요.','하고 싶은 일이 많아 마무리가 밀릴 수 있어요.','떠오른 생각 중 오늘 끝낼 한 가지에 별표를 쳐 보세요.'],
 ENTP:['질문을 던지는 발명가','대화 속에서 익숙한 문제를 새 각도로 바꿔 봐요.','즐겁게 던진 반론이 상대에겐 평가처럼 들릴 수 있어요.','다른 생각을 말하기 전에 동의한 부분부터 짚어 보세요.'],
 ESTJ:['흐름을 잡는 지휘자','모호한 업무를 역할과 기한이 분명한 계획으로 바꿔요.','빠른 결정 속에서 조용한 의견이 묻힐 수 있어요.','결정 직전에 아직 말하지 않은 사람의 의견을 들어보세요.'],
 ESFJ:['사람을 잇는 호스트','모임에 필요한 준비와 각자의 사정을 함께 챙겨요.','배려가 당연하게 여겨지면 서운함이 쌓일 수 있어요.','다음 모임에서는 준비 한 가지를 부탁해 보세요.'],
 ENFJ:['성장을 돕는 안내자','사람에게서 강점을 발견하고 함께 나아갈 방향을 제안해요.','도와주고 싶은 마음이 상대의 속도보다 앞설 수 있어요.','조언과 경청 중 무엇이 필요한지 먼저 물어보세요.'],
 ENTJ:['방향을 여는 개척자','큰 목표와 실행 순서를 연결해 팀의 결정을 이끌어요.','목표에 집중하다 변화에 적응하는 시간을 짧게 잡을 수 있어요.','계획에 적응 기간을 넣고 팀의 반응을 확인해 보세요.']
 };
 const profiles={
  ISTJ:['약속과 책임을 지키는 편이라 곁에 있으면 든든해요. 서운함은 바로 말하기보다 혼자 정리한 뒤 꺼내요.','정해진 기준과 마감 안에서 가장 안정적인 결과를 내요. 갑작스러운 변경에는 이유를 먼저 확인하려 해요.','ENFP · ESFP'],
  ISFJ:['상대의 사소한 취향과 일정을 기억해 챙겨 주는 다정한 편이에요. 거절을 어려워해 속으로 지칠 때가 있어요.','세심하게 빈틈을 메우며 팀 분위기를 부드럽게 지켜요. 명확한 기대치가 주어질 때 실력이 잘 나와요.','ENTP · ESTP'],
  INFJ:['겉으로 드러나지 않은 진심과 맥락을 오래 살피는 편이에요. 깊은 신뢰가 쌓이면 오래 곁을 지켜요.','사람과 가치에 닿는 목표에서 강한 집중력을 보여요. 의미가 보이지 않는 반복 업무는 빨리 지쳐요.','ENFP · ENTP'],
  INTJ:['감정 표현은 담백하지만 진심을 정하면 오래 책임지는 편이에요. 비효율적인 감정 소모를 피하려 해요.','큰 그림과 구조를 먼저 세우고 독자적으로 밀고 나가는 힘이 커요. 자율성이 보장될 때 성과가 좋아요.','ENFP · ENTP'],
  ISTP:['과한 간섭 없이 각자의 시간을 존중하는 담백한 관계를 편해해요. 말보다 행동으로 마음을 보여줘요.','복잡한 문제를 직접 만져 보고 핵심 원인을 빠르게 짚어 내요. 형식적인 회의보다 실전이 잘 맞아요.','ESFJ · ESTJ'],
  ISFP:['따뜻하고 유연하게 상대의 기분을 맞춰 주지만 내 선은 조용히 지켜요. 진정성 있는 교감을 소중히 여겨요.','감각적인 디테일과 현장 분위기에 민감해요. 압박보다 자율적인 리듬이 주어질 때 창의성이 살아나요.','ENFJ · ESFJ'],
  INFP:['마음이 닿은 사람에게 깊은 공감과 다정함을 건네는 편이에요. 상처를 받으면 조용히 거리를 두며 회복해요.','내가 믿는 가치와 이야기가 담긴 일에 몰입이 깊어요. 경쟁보다 서로를 존중하는 환경이 잘 맞아요.','ENFJ · ENTJ'],
  INTP:['호기심을 나눌 수 있는 대화를 좋아하고 상대의 다름을 넓게 받아들여요. 감정 표현이 서툴러 보일 수 있어요.','원리를 파고들어 새로운 해법을 찾는 데 강해요. 규칙이 빡빡한 환경보다 탐구 여지가 있는 일이 좋아요.','ENTJ · ENFJ'],
  ESTP:['함께 움직이고 경험할 때 정이 드는 타입이에요. 무거운 갈등도 솔직하고 빠르게 풀고 싶어 해요.','변화가 빠른 현장에서 즉각적인 판단과 실행으로 돌파구를 만들어요. 긴 문서 작업은 지루해할 수 있어요.','ISFJ · ISTJ'],
  ESFP:['밝은 에너지로 주변을 편안하게 만들고 작은 순간도 축제로 만들어요. 진지한 고민을 혼자 삼킬 때가 있어요.','사람들과 호흡하며 생동감 있게 일할 때 빛나요. 결과만큼 함께하는 과정의 즐거움이 중요해요.','ISFJ · ISTJ'],
  ENFP:['진심 어린 관심과 응원으로 상대의 가능성을 끌어내요. 새로운 자극에 마음이 쉽게 움직이곤 해요.','아이디어를 연결하고 사람들의 열정을 모으는 데 탁월해요. 반복적인 마무리는 동료와 나누면 좋아요.','INFJ · INTJ'],
  ENTP:['재치 있는 질문과 대화를 통해 가까워져요. 논쟁을 놀이처럼 즐겨서 상대가 서운하지 않게 살피면 좋아요.','기존 틀을 뒤집는 발상과 초기 기획에 강해요. 세부 운영은 믿을 수 있는 파트너와 협업할 때 강해져요.','INFJ · INTJ'],
  ESTJ:['말한 것을 지키며 관계에서도 분명한 책임감을 보여줘요. 걱정하는 마음이 잔소리처럼 들릴 수 있어요.','목표·역할·일정을 정리해 팀이 흔들리지 않게 이끌어요. 기준이 명확할수록 추진력이 배가돼요.','ISFP · INFP'],
  ESFJ:['주변 사람의 기분과 필요를 빠르게 알아채 먼저 챙겨요. 인정과 감사를 받을 때 큰 힘을 얻어요.','사람 사이의 조율과 꾸준한 실행으로 팀을 하나로 묶어요. 협력이 잘 굴러가는 환경에서 빛나요.','ISFP · ISTP'],
  ENFJ:['상대의 좋은 점을 먼저 보고 진심으로 응원해요. 모두가 편한지 살피느라 정작 내 마음을 뒤로 미루곤 해요.','비전을 공유하고 사람들의 힘을 모으는 리더십이 자연스러워요. 의미 있는 변화가 보일 때 지치지 않아요.','INFP · ISFP'],
  ENTJ:['든든하게 앞장서서 문제를 해결해 주는 편이에요. 솔직한 조언이 차갑게 들리지 않도록 온기를 더하면 좋아요.','목표를 세우고 자원을 배치해 끝까지 성취하는 힘이 커요. 주도적으로 결정할 수 있는 자리가 잘 맞아요.','INTP · INFP']
 };
 const key='mind16:v1',lengths=[20,60,100];
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
 }
 // Keep matched items apart. Equalize polarity to within one item per axis.
 function sample(n){
  const count=n/4,k=Math.ceil(count/4);
  const starts=shuffle([0,1,0,1]);
  const groups=axes.map((_,a)=>{
   const rows=shuffle(Array.from({length:25},(_,i)=>a*50+i*2));
   const first=rows.splice(0,k).map(r=>r+Math.floor(Math.random()*2));
   const middle=rows.slice(0,count-2*k).map((r,i)=>r+(i+starts[a])%2);
   return [...first,...shuffle(middle),...first.map(id=>id^1)];
  });
  const ids=[];
  for(let i=0;i<count;i++)ids.push(...shuffle(groups.map(g=>g[i])));
  return ids;
 }
 const prompt=id=>bank[Math.floor(id/50)][id%50];
 const codeOf=p=>p.map((v,i)=>v===50?'X':axes[i][v>50?0:1]).join('');
 function score({ids,answers}){
  const sum=[0,0,0,0],seen=new Map();
  let conflicts=0,pairs=0;
  ids.forEach((id,i)=>{
   const v=(answers[i]-3)*(id%2?-1:1);
   sum[Math.floor(id/50)]+=v;
   if(seen.has(id^1)){
    pairs++;
    if(Math.abs(v-seen.get(id^1))>=4)conflicts++;
   }
   seen.set(id,v);
  });
  return {date:Date.now(),n:ids.length,p:sum.map(v=>Math.round(50+50*v/(3*ids.length/4))),pairs,conflicts};
 }
 const validId=id=>Number.isInteger(id)&&id>=0&&id<200;
 function validRun(r){
  return r&&Array.isArray(r.ids)&&lengths.includes(r.ids.length)&&r.ids.every(validId)&&
   new Set(r.ids).size===r.ids.length&&Array.isArray(r.answers)&&r.answers.length<r.ids.length&&
   r.answers.every(v=>Number.isInteger(v)&&v>=0&&v<=6);
 }
 function validResult(r){
  return r&&lengths.includes(r.n)&&Number.isFinite(r.date)&&Array.isArray(r.p)&&r.p.length===4&&
   r.p.every(v=>Number.isInteger(v)&&v>=0&&v<=100)&&Number.isInteger(r.pairs)&&Number.isInteger(r.conflicts);
 }
 let draft=null,history=[],page='menu',saved=true,selected=0;
 function load(){
  try{
   const data=JSON.parse(localStorage.getItem(key));
   if(validRun(data?.draft))draft=data.draft;
   if(Array.isArray(data?.history))history=data.history.filter(validResult).slice(0,30);
  }catch{}
 }
 load();
 function save(){
  try{localStorage.setItem(key,JSON.stringify({draft,history}));saved=true}catch{saved=false}
 }
 const card=()=>collectionCard('mindOpen','MBTI 성격 테스트','일상 속 나를 살펴보는 16가지 성격 유형','personality.open()',
  '<image href="mind.svg" width="80" height="80"/>').replace('종목 선택','검사하기');
 function open(){screen='personality';view.className='mind';render('menu')}
 function back(){
  if(page==='menu')home();
  else if(page==='delete')render('result');
  else render(page==='result'&&fromHistory?'history':'menu');
  return true;
 }
 const date=r=>new Date(r.date).toLocaleDateString('ko-KR',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
 const labels7=['전혀 아니다','아니다','약간 아니다','보통이다','약간 그렇다','그렇다','매우 그렇다'];
 function menu(){
  return `<div class="mi-hero"><img alt="" src="mind.svg"><small>마음 관측소</small><h1>나는 어떤 사람일까?</h1>
   <p>익숙한 하루 속 선택으로<br>네 가지 성향을 살펴봐요.</p></div>
   ${draft?`<button class="mi-main" data-go="quiz">이어서 검사하기 · ${draft.answers.length} / ${draft.ids.length}</button>`:''}
   <h2>${draft?'새로 시작하기':'검사 길이 선택'}</h2>
   ${lengths.map((n,i)=>`<button class="mi-row" data-start="${n}"><b>${['간편','일반','정밀'][i]} 검사</b><span>${n}문항 · 약 ${[2,6,10][i]}분</span>›</button>`).join('')}
   <button class="mi-row" data-go="history"><b>내 검사 기록</b><span>${history.length}건</span>›</button>
   <p class="mi-note">자체 제작한 200문항 중 지표별로 고르게 뽑아요. 검사 길이에 따라 문항 수가 달라져요. 공식 MBTI® 검사나 임상 진단이 아닌 자기이해용 비공식 테스트입니다.</p>
   <p class="mi-note">이 기기에만 진행 상황과 최근 결과 30건을 보관해요. 검사 완료 시 개별 응답은 지워요.</p>`;
 }
 function quiz(){
  const i=draft.answers.length,n=draft.ids.length;
  return `<div class="mi-count"><b>${i+1} / ${n}</b><span>${saved?'자동 저장 중':'저장 불가'}</span></div>
   <progress max="${n}" value="${i}"></progress>
   <div aria-live="polite" class="mi-stem"><small>평소의 나와 얼마나 비슷한가요?</small><h1>${prompt(draft.ids[i])}</h1></div>
   <div class="mi-answers">${labels7.map((v,j)=>`<button data-v="${j}"><i></i>${v}</button>`).join('')}</div>
   <button class="mi-prev" data-prev ${i?'':'disabled'}>‹ 이전 문항</button>`;
 }
 function records(){
  return `<h1>내 검사 기록</h1><p>기록을 누르면 그때의 결과와 이전 검사를 비교할 수 있어요.</p>
  ${history.map((r,i)=>`<button class="mi-row" data-record="${i}"><b>${codeOf(r.p)}</b><span>${date(r)} · ${r.n}문항</span>›</button>`).join('')||'<p>아직 완료한 검사가 없어요.</p>'}
  <button class="mi-main" data-go="menu">검사 선택으로</button>`;
 }
 const hints=[
  '사람과 이야기를 나누며 생각을 정리하는 편이에요.','혼자 생각을 가다듬는 시간이 힘이 돼요.',
  '직접 본 사실과 구체적인 사례가 이해를 도와요.','여러 일의 연결점과 가능성에 관심이 가요.',
  '결정할 때 일관된 기준과 근거를 먼저 살펴요.','결정이 사람에게 미칠 영향과 가치를 먼저 살펴요.',
  '일정을 먼저 확정하면 마음이 놓이는 편이에요.','상황에 맞게 선택할 여지를 두는 게 편해요.'
 ];
 function report(){
  const r=history[selected],code=codeOf(r.p),type=types[code],prev=history[selected+1];
  const [name,strength,caution,tip]=type||['경계 위의 관찰자','X로 표시한 지표는 두 방향의 점수가 같아요.','상황에 따라 다르게 답했거나 중간 응답이 많았을 수 있어요.','일할 때와 쉴 때 내 모습이 어떻게 달라지는지 떠올려 보세요.'];
  const [relStyle,workStyle,matchTypes]=profiles[code]||['상황과 상대에 맞춰 유연하게 거리를 조절하는 편이에요.','주어진 맥락에 따라 분석과 공감을 고르게 활용해요.','모든 유형과 조율 가능'];
  return `<div class="mi-hero"><img src="mind.svg" alt="" style="filter:hue-rotate(${Object.keys(types).indexOf(code)*22}deg)">
   <small>${date(r)} · ${r.n}문항</small><h1>${code}</h1><b>${name}</b></div>
   <p>${strength}</p>
   <div class="mi-tools"><button type="button" data-save>카드 저장</button><button type="button" class="mi-gold" data-share>결과 공유</button></div>
   <p id="mi-status" role="status"></p>
   <h2>나의 네 가지 성향</h2>
   <section>${r.p.map((v,i)=>`<div class="mi-axis">
    <div><b>${axes[i][0]} ${labels[2*i]} ${v}%</b><b>${100-v}% ${labels[2*i+1]} ${axes[i][1]}</b></div>
    <div class="mi-line"><i style="width:${v}%"></i></div>
    ${Math.abs(v-50)<6?'양쪽 점수가 비슷해요.':hints[2*i+Number(v<50)]}</div>`).join('')}</section>
   <p class="mi-note">비율은 이번 응답을 0~100으로 환산한 값이에요. 사람들 사이의 순위나 유형이 맞을 확률을 뜻하지 않아요.</p>
   <section><h2>놓치기 쉬운 점</h2><p>${caution}</p><h2>오늘 해볼 일</h2><p>${tip}</p>
   <h2>관계에서의 나</h2><p>${relStyle}</p><h2>일·협업 스타일</h2><p>${workStyle}</p>
   <div class="mi-tags"><span>잘 맞는 기질</span><b>${matchTypes}</b></div></section>
   <h2>응답 돌아보기</h2><p>${r.conflicts?`비슷한 상황 ${r.pairs}쌍 중 ${r.conflicts}쌍에서 답의 방향이 크게 달랐어요. `+'장소나 상대에 따라 달라지는 내 모습을 떠올려 보세요.':`비슷한 상황을 묻는 ${r.pairs}쌍에서 크게 엇갈린 응답은 없었어요.`}</p>
   ${prev?`<h2>직전 검사와 비교</h2><section><b>${codeOf(prev.p)} → ${code}</b><p class="mi-note">${date(prev)} · ${prev.n}문항 기준</p>
   ${r.p.map((v,i)=>`<div class="mi-diff"><b>${labels[2*i]} ${axes[i][0]}</b><span>${prev.p[i]}% → ${v}%</span><strong>${v>prev.p[i]?'+':''}${v-prev.p[i]}%p</strong></div>`).join('')}
   <p class="mi-note">문항과 상황이 달라지면 점수도 달라질 수 있어요.</p></section>`:''}
   <p class="mi-note">자기이해를 위한 비공식 결과예요. 성격이나 능력을 확정하지 않아요.</p>
   <button class="mi-main" data-go="history">기록 보기</button><button class="mi-row" data-go="menu">다시 검사하기 ›</button>
   <button class="mi-prev" data-delete>이 기록 삭제</button>`;
 }
 async function exportCard(share){
  const r=history[selected];if(!r)return;
  const code=codeOf(r.p),type=types[code]||['경계 위의 관찰자','','',''];
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=900;c.height=1200;
  const bg=g.createLinearGradient(0,0,0,1200);bg.addColorStop(0,'#272048');bg.addColorStop(1,'#141d34');
  g.fillStyle=bg;g.fillRect(0,0,900,1200);
  g.strokeStyle='rgba(125,231,214,.36)';g.lineWidth=3;g.strokeRect(28,28,844,1144);
  g.textAlign='center';
  g.fillStyle='#7de7d6';g.font='700 26px sans-serif';g.fillText('한판 · MBTI 성격 테스트',450,94);
  g.fillStyle='#f6f6ff';g.font='800 92px sans-serif';g.fillText(code,450,210);
  g.fillStyle='#c3acff';g.font='700 34px sans-serif';g.fillText(type[0],450,264);
  let y=340;
  r.p.forEach((v,i)=>{
   g.textAlign='left';g.fillStyle='#7de7d6';g.font='700 24px sans-serif';g.fillText(`${axes[i][0]} ${labels[2*i]} ${v}%`,84,y);
   g.textAlign='right';g.fillStyle='#c3acff';g.fillText(`${100-v}% ${labels[2*i+1]} ${axes[i][1]}`,816,y);
   g.fillStyle='#c3acff';g.fillRect(84,y+16,732,16);
   g.fillStyle='#7de7d6';g.fillRect(84,y+16,732*(v/100),16);
   y+=92;
  });
  g.textAlign='center';g.fillStyle='#d8deec';g.font='500 26px sans-serif';
  const wrap=(str,yy)=>{
   const words=str.split(' ');let line='',yPos=yy;
   for(const w of words){const t=line?line+' '+w:w;if(g.measureText(t).width>730){g.fillText(line,450,yPos);line=w;yPos+=38}else line=t}
   if(line)g.fillText(line,450,yPos);
  };
  wrap(type[1],760);
  g.fillStyle='#7de7d6';g.font='700 24px sans-serif';g.fillText('오늘 해볼 일',450,910);
  g.fillStyle='#f6f6ff';g.font='500 25px sans-serif';wrap(type[3],954);
  g.fillStyle='#9eb1cf';g.font='600 24px sans-serif';g.fillText('dizany.github.io/hanpan-web/',450,1122);
  const el=document.getElementById('mi-status');
  try{
   if(window.Android||navigator.userAgent.includes('; wv')){
    window.prompt(share?'mind16-share':'mind16-save',c.toDataURL().split(',')[1]);return;
   }
   const blob=await new Promise(ok=>c.toBlob(ok,'image/png')),file=new File([blob],`mind16-${code}.png`,{type:'image/png'});
   if(share&&navigator.share){
    if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:`MBTI · ${code}`});
    else await navigator.share({text:`MBTI 성격 테스트 · ${code} (${type[0]})`,url:'https://dizany.github.io/hanpan-web/'});
    el.textContent='결과를 공유했어요.';return;
   }
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`mind16-${code}.png`;a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),1500);
   el.textContent=share?'공유 메뉴를 지원하지 않아 카드를 다운로드했어요.':'카드 이미지를 저장했어요.';
  }catch{el.textContent='저장을 취소했어요.'}
 }
 let pending=0,fromHistory=false;
 function render(next){
  page=next;
  const body=page==='menu'?menu():page==='quiz'?quiz():page==='history'?records():page==='result'?report():
   page==='replace'?'<h1>새 검사를 시작할까요?</h1><p>진행 중인 응답은 사라져요. 완료한 기록은 유지돼요.</p><button class="mi-main" data-confirm>새 검사 시작</button><button class="mi-row" data-go="menu">취소</button>':
   '<h1>이 검사 기록을 삭제할까요?</h1><button class="mi-main" data-confirm>삭제</button><button class="mi-row" data-go="result">취소</button>';
  view.innerHTML=`<div id="mind16"><nav><button data-back>‹ ${page==='menu'?(hub.inMind?.()?'달빛 서재':'한판'):page==='quiz'?'나가기':'뒤로'}</button><b>MBTI 성격 테스트</b></nav>
   ${saved?'':'<p role="alert">저장 공간을 확인해 주세요. 새 변경 사항을 저장하지 못했어요.</p>'}${body}</div>`;
  const root=view.firstElementChild;
  root.onclick=handle;
  window.scrollTo(0,0);
  const title=root.querySelector('h1');
  title.tabIndex=-1;title.focus({preventScroll:true});
 }
 function start(){
  draft={ids:sample(pending),answers:[]};save();render('quiz');
 }
 function handle(e){
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  const d=btn.dataset;
  if('back' in d)return back();
  if(d.go){hub.sfx?.('tap');return render(d.go)}
  if('save' in d||'share' in d)return exportCard('share' in d);
  if('start' in d){
   pending=Number(d.start);
   return draft?.answers.length?render('replace'):start();
  }
  if('confirm' in d){
   if(page==='replace')return start();
   history.splice(selected,1);save();render('history');return;
  }
  if('record' in d){hub.sfx?.('tap');fromHistory=true;selected=Number(d.record);return render('result')}
  if('delete' in d)return render('delete');
  if('prev' in d){draft.answers.pop();save();hub.sfx?.('tap');return render('quiz')}
  if('v' in d){
   draft.answers.push(Number(d.v));
   if(draft.answers.length===draft.ids.length){
    history=[score(draft),...history].slice(0,30);draft=null;fromHistory=false;selected=0;
    save();hub.sfx?.('win');hub.buzz?.(18);render('result');
   }else{save();hub.sfx?.('tap');hub.buzz?.(8);render('quiz')}
  }
 }
 return {open,card,back,playing:()=>false,unfinished:()=>!!draft};
})();
