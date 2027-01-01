// 만남에서 결혼, 아이까지. 앞의 일이 있어야만 다음 일이 온다. {who}는 그 사람의 이름, {love}는 어디서 만난 누구인지까지.
//
// flag: 있어야 하는 일, not: 있으면 안 되는 일, gap: [어떤 일, 그 뒤로 지나야 하는 햇수]
// meet: 새로 만나는 사람. 이 글로 남자 주인공의 연인 그림도 정한다(pixel.js의 lover). 이름은 이 장면이 열릴 때 정해진다
// life: 인생의 큰일이라 다른 사건보다 먼저 온다. 값은 장면이 열릴 확률이다

/** 그 사람의 이름. 멤버의 이름과 겹치지 않는다 */
export const LOVES = ['나오', '아키', '토모'];

export const FAMILY = [
  { id: 'a_chair', life: 0.3, meet: '의자를 접어 주던', flag: 'firstLive', not: ['met'], age: [21, 34], tag: '만남', title: '마지막까지 남은 사람', text: '공연이 끝나면 늘 마지막까지 남아 의자를 접어 주는 사람이 있다. 직원인 줄 알았는데 표를 사서 온 관객이라고 한다.',
    choices: [
      { label: '이름을 물어본다', text: '"{who}예요." 둘이서 의자를 마흔 개 접었다. 마지막 의자는 접지 않고 앉아서 이야기했다.', fx: { mental: 5, flag: 'met' }, log: '의자를 접어 주던 {who:을} 만났다' },
      { label: '고맙다고 인사만 한다', text: '그 사람은 손을 흔들고 갔다. 의자는 줄이 딱 맞게 쌓여 있었다.', fx: { core: 3 } },
    ] },
  { id: 'a_laundry', life: 0.3, meet: '빨래방에서 만난', flag: 'firstLive', not: ['met'], age: [25, 40], tag: '만남', title: '밤 열한 시의 빨래방', text: '동네 빨래방에 늘 같은 시간에 오는 사람이 있다. 오늘은 둘 다 건조기가 고장 나서, 젖은 빨래를 안고 나란히 앉아 있다.',
    choices: [
      { label: '먼저 말을 건다', text: '"{who}예요. 수건이 많으시네요." 공연 때 쓰는 수건이라고 설명하다가 빨래가 다 마를 때까지 이야기했다.', fx: { mental: 5, flag: 'met' }, log: '빨래방에서 {who:을} 만났다' },
      { label: '빨래만 기다린다', text: '한 시간 동안 건조기를 고치는 사람을 같이 지켜봤다. 다음 주부터는 시간이 엇갈렸다.', fx: { write: 3 } },
    ] },
  { id: 'a_date', life: 0.55, flag: 'met', not: ['dating'], gap: ['met', 0.5], tag: '연애', title: '공연이 없는 날', text: '{love} {who:이} 묻는다. "공연 없는 날에는 뭐 해요?" 달력을 보니 공연 없는 날이 하루 있다. 그날 만나자는 말 같다.',
    choices: [
      { label: '그날 만나서 사귀자고 말한다', text: '말을 꺼내는 데 세 시간이 걸렸다. {who:은} 두 시간 전부터 알고 있었다고 했다.', fx: { mental: 9, core: 2, flag: 'dating' }, log: '{who:과} 사귀기 시작했다' },
      { label: '좋은 친구로 지내자고 한다', text: '"그럼 친구로서 말하는데, 그 모자는 별로예요." 그 뒤로 가끔 안부를 주고받았다.', fx: { write: 4, do: 'part' }, log: '{who:과} 친구로 남기로 했다' },
    ] },
  { id: 'a_apart', life: 0.3, flag: 'dating', not: ['engaged', 'married'], gap: ['dating', 1], tag: '연애', title: '세 번 미룬 약속', text: '공연 때문에 {who:과}의 약속을 세 번 미뤘다. 네 번째 약속은 내일이다. 그런데 방금, 내일 공연에 빈자리가 났다는 전화가 왔다.',
    choices: [
      { label: '공연을 거절하고 {who:을} 만난다', text: '{who:은} 이번에도 미뤄질 줄 알고 잠옷을 입고 있었다. 그날은 잠옷에 외투를 걸치고 걸었다.', fx: { mental: 8, buzz: -6 }, log: '공연 대신 {who:과}의 약속을 지켰다' },
      { label: '이번에도 공연을 고른다', text: '"응원할게. 근데 이제 객석 말고 다른 데서 할게." 헤어졌다. 그날 노래는 유난히 잘됐다.', fx: { mental: -7, write: 5, buzz: 6, do: 'part' }, log: '{who:과} 헤어졌다' },
    ] },
  { id: 'l_partner', life: 0.5, flag: 'dating', not: ['partner', 'engaged', 'married'], gap: ['dating', 1], tag: '연애', title: '같이 살래?', text: '{who:과} 사귄 지도 꽤 됐다. 칫솔은 벌써 서로의 집에 하나씩 있다. 어느 날 {who:이} 말한다. "우리, 같이 살래?"',
    choices: [
      { label: '같이 산다', text: '첫날 밤 둘 다 이불을 가져오지 않았다는 걸 알았다. 커튼을 덮고 웃었다.', fx: { mental: 11, core: 3, flag: 'partner' }, log: '{who:과} 같이 살기 시작했다' },
      { label: '아직은 따로 살자고 한다', text: '"그럼 칫솔은 두고 가." 헤어지자는 말이 아니어서 둘 다 안심했다.', fx: { core: 5, write: 3 }, log: '{who:과} 따로 살며 만나기로 했다' },
    ] },
  { id: 'a_propose', life: 0.55, flag: 'dating', not: ['engaged', 'married', 'unwed'], gap: ['dating', 2], tag: '결혼', title: '반지 가게 앞', text: '{who:과} 장을 보고 오다가 반지 가게 앞에서 둘 다 걸음이 느려졌다. {who:은} 대파를 들고 있고, 나는 두부를 들고 있다.',
    choices: [
      { label: '결혼하자고 말한다', text: '"대파 든 사람한테?" {who:은} 웃다가, 대파를 다른 손으로 옮기고 손을 내밀었다. 그러자고 했다.', fx: { mental: 11, money: -120000, flag: 'engaged' }, log: '{who}에게 결혼하자고 했다' },
      { label: '결혼하지 않고 지금처럼 함께한다', text: '"서류가 없어도 두부는 같이 먹잖아." 둘 다 그렇게 생각했다. 그날 저녁은 두부였다.', fx: { mental: 8, core: 5, flag: 'unwed' }, log: '{who:과} 결혼하지 않고 함께하기로 했다' },
    ] },
  { id: 'a_wedding', life: 0.9, flag: 'engaged', not: ['married'], tag: '결혼', title: '결혼식', text: '{who:과}의 결혼식 날짜가 정해졌다. 엄마는 벌써 옷을 세 벌 샀다. 남은 문제는 하나다. 어디에서 할까.',
    choices: [
      { label: '처음 공연했던 라이브하우스에서 한다', text: '하객 예순 명이 음료값을 내고 들어왔다. 사장이 오늘만큼은 할당이 없다고 했다. {who:은} 마지막까지 남아 하객들을 배웅했다.', fx: { mental: 13, core: 5, money: -200000, flag: 'married' }, log: '라이브하우스에서 {who:과} 결혼했다' },
      { label: '구청에 서류를 내고 가족끼리 밥을 먹는다', text: '직원이 도장을 찍고 축하한다고 했다. 식당에서 아버지가 노래를 시켰다. 두 곡을 불렀다.', fx: { mental: 13, body: 4, money: -40000, flag: 'married' }, log: '{who:과} 결혼했다' },
    ] },
  { id: 'l_child', life: 0.45, flag: 'married', not: ['child'], gap: ['married', 1], age: [24, 44], tag: '가족', title: '세 사람이 될까', text: '결혼하고 맞은 어느 저녁, 밥을 먹다가 {who:이} 말한다. "우리, 아이가 있는 집은 어떨까." 냉장고에는 공연 일정표가 붙어 있다.',
    choices: [
      { label: '아이를 맞이한다', text: '이듬해 아이가 왔다. 연습하는 소리에는 잘 자고 자장가에는 깼다. 이유는 끝내 알 수 없었다.', fx: { mental: 12, body: -10, money: -150000, write: 4, flag: 'child' }, log: '{who:과} 아이를 맞이했다' },
      { label: '둘이서 산다', text: '일정표 옆에 둘만의 여행 날짜를 적었다. 그 칸은 한 번도 지우지 않았다.', fx: { mental: 10, core: 5 }, log: '{who:과} 둘이서 살기로 했다' },
    ] },
  { id: 'a_word', life: 0.5, flag: 'child', gap: ['child', 3], till: ['child', 6], tag: '가족', title: '아이의 첫 노래', text: '아이가 처음으로 노래를 흥얼거렸다. 내 노래는 아니다. 슈퍼에서 나오는 생선 노래다. {who:이} 웃음을 참고 있다.',
    choices: [
      { label: '생선 노래를 같이 부른다', text: '일주일 동안 하루에 서른 번 불렀다. 무대에서도 하마터면 부를 뻔했다.', fx: { mental: 10, body: -4 }, log: '아이와 생선 노래를 불렀다' },
      { label: '더 좋은 노래를 만들어 준다', text: '아이는 끝까지 듣고 말했다. "생선." 태어나서 받은 평 가운데 제일 짧았다.', fx: { write: 5, mental: 5 }, log: '아이에게 노래를 만들어 주었다' },
    ] },
  { id: 'l_kid2', life: 0.45, flag: 'child', gap: ['child', 6], till: ['child', 13], tag: '가족', title: '"그거 배우고 싶어"', text: '아이가 악기점 앞에서 멈췄다. 움직이지 않는다. 그 얼굴을 안다. 여섯 살의 내 얼굴이다.',
    choices: [
      { label: '"뭐 배우고 싶은데?"라고 묻는다', text: '아이가 가리킨 것은 전혀 예상 못 한 악기였다. 집이 아주 시끄러워졌다.', fx: { mental: 14, core: 6, money: -60000 }, log: '아이가 악기점 앞에서 멈춰 섰다' },
      { label: '말없이 옆에 같이 서 있는다', text: '한참을 둘이 서 있었다. 심부름 가던 길이라는 걸 둘 다 잊었다.', fx: { mental: 10, write: 6 }, log: '아이와 악기점 앞에 오래 서 있었다' },
    ] },
  { id: 'a_years', life: 0.35, flag: 'married', gap: ['married', 8], tag: '가족', title: '기념일의 공연', text: '올해도 결혼기념일에 공연이 잡혔다. {who:은} 괜찮다고 한다. 그 말을 벌써 여러 해째 들었다.',
    choices: [
      { label: '공연에 초대하고 둘만의 노래를 부른다', text: '객석의 아무도 몰랐고 한 사람만 알았다. {who:은} 공연이 끝나고도 한참 자리에 앉아 있었다.', fx: { mental: 9, core: 5 }, log: '결혼기념일에 {who:을} 위한 노래를 불렀다' },
      { label: '날짜를 옮기고 함께 여행을 간다', text: '바닷가 여관에서 이틀을 보냈다. 둘 다 할 말이 없어서 좋았다.', fx: { mental: 13, body: 8, buzz: -7, money: -80000 }, log: '결혼기념일에 {who:과} 여행을 갔다' },
    ] },
  // 멤버의 결혼과 아이. mate: 'single'은 아직 결혼하지 않은 멤버, 'wed'는 결혼한 지 1년이 지난 멤버
  { id: 'lb_wed', route: 'band', mate: 'single', age: [25, 41], title: '봉투 속의 청첩장', text: '{m:이} 연습이 끝나고 봉투를 한 장씩 나눠 줬다. 정산 봉투인 줄 알았는데 청첩장이다. "축가는 너희밖에 없어."',
    choices: [
      { label: '새 노래를 만들어 부른다', text: '{m:이} 신이 나서 자기 결혼식 축가에 끼어들었다. 하객들은 처음부터 그런 순서인 줄 알았다.', fx: { rel: 12, write: 4, body: -4, wed: true }, log: '{m}의 결혼식에서 새 노래를 불렀다' },
      { label: '늘 하던 노래를 부른다', text: '예식장 천장이 낮아서 소리가 컸다. 어르신 한 분이 귀를 막고 박자를 맞추셨다.', fx: { rel: 8, core: 5, wed: true }, log: '{m}의 결혼식에서 우리 노래를 불렀다' },
    ] },
  { id: 'lb_baby', route: 'band', mate: 'wed', age: [26, 44], title: '연습 불참 사유', text: '결혼한 {m:이} 단체 대화방에 사진을 올렸다. 아주 작은 손이다. "지난달에 태어났어. 한동안 저녁 연습은 어려울 것 같아."',
    choices: [
      { label: '연습을 아침으로 옮긴다', text: '아침 아홉 시의 록은 생각보다 괜찮았다. 아기는 연습실 구석에서 잘 잤다.', fx: { rel: 18, core: 7, body: -4 }, log: '연습 시간을 아침 아홉 시로 옮겼다' },
      { label: '한동안 대신할 사람을 구한다', text: '{m:은} "당연하지"라고 했다. 그날 밤 대화방에서 나갔다가 다시 들어왔다.', fx: { rel: -20, core: -6, fansP: 5 } },
    ] },
];
