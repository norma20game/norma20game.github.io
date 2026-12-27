// 몇 해에 걸쳐 이어지는 이야기. 앞에서 고른 것이 몇 년 뒤에 돌아온다.
// flag: 이 일을 겪은 사람에게만, gap: [그 일, 지나야 하는 햇수], not: 이 일을 겪었으면 나오지 않는다
// hero: 1장에서 부탁한 그 멤버가 아직 함께 있을 때만 나오고 {m}이 그 사람이 된다. bond: 그 멤버와의 관계 [수치, '>=' 또는 '<']
const album = { route: 'band', tag: '멤버의 솔로 음반', hero: true };
const mask = { route: 'solo', tag: '얼굴 없는 가수' };

export const SAGAS = [
  /* ---------- 밴드: 멤버의 솔로 음반 ---------- */
  { id: 'sm_ask', ...album, hero: false, life: 0.35, crew: 2, age: [20, 42], years: [3, 40], not: ['soloask'], when: [['fans', '>=', 3000]], title: '{m}의 부탁', text: '연습이 끝났는데 {m:이} 가방을 싸지 않는다. "혼자서 음반을 하나 내 보고 싶어. 밴드를 그만두겠다는 말은 아니야."',
    choices: [
      { label: '응원한다', text: '"언제 말하나 했어." {m:이} 숨겨 둔 노래가 열한 곡이나 됐다.', fx: { rel: 14, core: 5, saga: 'solook' }, log: '{m}의 솔로 음반을 응원했다' },
      { label: '한 곡을 써 준다', text: '밴드에서는 못 쓴 노래를 {m}에게 줬다. {m:은} 녹음한 노래를 나에게 제일 먼저 들려주었다.', fx: { rel: 16, write: 4, body: -6, saga: 'solook' }, log: '{m}의 솔로 음반에 노래를 써 주었다' },
      { label: '지금은 안 된다고 한다', text: '{m:은} 알겠다고 했다. 그날은 인사 없이 헤어졌다.', fx: { rel: -14, core: -7, saga: 'solohid' }, log: '{m}의 솔로 음반을 말렸다' },
    ] },
  { id: 'sm_out', ...album, life: 0.6, flag: 'solook', gap: ['solook', 1], title: '음반이 나온 날', text: '{m}의 음반이 밴드의 지난 음반보다 많이 팔렸다. 둘이 함께 나간 인터뷰에서 기자가 묻는다. "밴드는 계속하나요?"',
    choices: [
      { label: '"{m}에게 물어보세요"라고 한다', text: '{m:이} 바로 대답했다. "당연하죠. 다음 주에 합주 있어요."', fx: { core: 9, rel: 8, flag: 'soloout' }, log: '{m}의 음반이 밴드 음반보다 많이 팔렸다' },
      { label: '솔직히 조금 부럽다고 한다', text: '그 말이 기사 제목이 됐다. {m:이} 기사를 찍어 보내며 웃었다.', fx: { charm: 3, buzz: 9, mental: -5, flag: 'soloout' }, log: '{m}의 음반이 부럽다고 인터뷰에서 말했다' },
    ] },
  { id: 'sm_hid', ...album, life: 0.6, flag: 'solohid', gap: ['solohid', 1], title: '모르는 이름의 음반', text: '새로 나온 음반의 목소리가 귀에 익다. 팬이 쓴 글을 보고 알았다. {m:이} 다른 이름으로 몰래 음반을 냈다.',
    choices: [
      { label: '왜 말하지 않았는지 묻는다', odds: { stat: 'charm', base: 15 }, win: { text: '"또 안 된다고 할까 봐." 새벽까지 이야기했다. 해가 뜰 때쯤 둘 다 미안하다고 했다.', fx: { rel: 24, core: 9, flag: 'soloout' }, log: '몰래 음반을 낸 {m:과} 새벽까지 이야기했다' }, lose: { text: '목소리가 점점 커졌다. {m:은} 한 달 동안 연습에 나오지 않았다.', fx: { rel: -16, core: -8, mental: -5, flag: 'soloout' }, log: '몰래 음반을 낸 {m:과} 크게 싸웠다' } },
      { label: '모른 척하고 음반을 산다', text: '{m:이} 산 사람 목록에서 내 이름을 봤다. 다음 날 내 자리에 커피가 놓여 있었다.', fx: { rel: 16, core: 4, money: -3000, flag: 'soloout' }, log: '{m}의 음반을 모른 척하고 샀다' },
    ] },
  { id: 'sm_clash', ...album, life: 0.6, flag: 'soloout', gap: ['soloout', 1], title: '두 개의 일정표', text: '{m}의 단독 공연과 밴드의 공연이 같은 날로 잡혔다. 두 일정표를 나란히 놓고 다들 말이 없다.',
    choices: [
      { label: '밴드 공연을 미룬다', text: '다 같이 {m}의 공연을 보러 갔다. 맨 뒷줄에서 우리가 제일 크게 소리쳤다.', fx: { rel: 20, core: 10, moneyL: -60000, flag: 'soloend' }, log: '밴드 공연을 미루고 {m}의 공연을 보러 갔다' },
      { label: '{m} 없이 공연한다', text: '{m}의 자리에는 마이크만 세워 두었다. 노래가 끝날 때마다 다들 그쪽을 봤다.', fx: { moneyL: 60000, rel: -18, core: -7, flag: 'soloend' }, log: '{m} 없이 공연했다' },
      { label: '하루에 두 무대를 모두 서 보자고 한다', odds: { stat: 'stage', base: 10 }, win: { text: '낮에는 {m}의 무대, 밤에는 밴드의 무대. {m:은} 택시에서 옷을 갈아입고 정확히 첫 곡에 들어왔다.', fx: { fansP: 12, buzz: 16, rel: 12, body: -6, flag: 'soloend' }, log: '{m:과} 하루에 두 무대를 모두 섰다' }, lose: { text: '{m:이} 이동하다 쓰러졌다. 밴드 공연은 취소했고, 다들 병원 복도에서 밤을 새웠다.', fx: { rel: -8, mental: -9, moneyL: -60000, flag: 'soloend' }, log: '하루에 두 무대를 하려다 {m:이} 쓰러졌다' } },
    ] },
  { id: 'sm_stay', ...album, life: 0.8, flag: 'soloend', gap: ['soloend', 1], not: ['solodone'], bond: [50, '>='], title: '{m}의 대답', text: '"혼자 해 보니까 알겠어. 틀렸을 때 웃어 줄 사람이 없더라." {m:이} 혼자 다닐 때 쓰던 가방을 연습실 구석에 내려놓았다.',
    choices: [
      { label: '다음 노래는 {m}에게 맡긴다', text: '{m:이} 혼자 있을 때 만든 노래를 다 같이 다시 연주했다. 이번에는 틀릴 때마다 웃어 줄 사람이 있었다.', fx: { song: 12, core: 12, rel: 12, flag: 'solodone' }, log: '{m:이} 솔로 활동을 마치고 돌아왔다' },
      { label: '"그럼 오늘 라면은 네가 사"라고 한다', text: '{m:이} 곱빼기까지 샀다. 솔로 음반이 잘 팔리기는 한 모양이다.', fx: { core: 15, mental: 9, rel: 8, flag: 'solodone' }, log: '{m:이} 솔로 활동을 마치고 돌아왔다' },
    ] },
  { id: 'sm_go', ...album, life: 0.8, crew: 2, flag: 'soloend', gap: ['soloend', 1], not: ['solodone'], bond: [50, '<'], title: '{m}의 대답', text: '"이제 혼자 가 볼게." {m:이} 연습실 열쇠를 탁자에 놓았다. 함께하는 마지막 공연에서 부를 노래를 골라야 한다.',
    choices: [
      { label: '처음 함께 맞춘 노래', text: '처음 만난 날처럼 {m:이} 신호를 주었다. 노래가 끝나고도 다들 한참 무대에 서 있었다.', fx: { core: 6, mental: -6, flag: 'solodone', do: 'leave' }, log: '{m:과} 처음 맞춘 노래로 마지막 공연을 했다' },
      { label: '{m}의 솔로 노래', text: '{m}의 노래를 밴드가 연주했다. 객석이 전부 따라 불렀다. {m:은} 후렴에서 노래를 잇지 못했다.', fx: { fansP: 6, buzz: 9, mental: -4, flag: 'solodone', do: 'leave' }, log: '{m}의 솔로 노래로 마지막 공연을 했다' },
    ] },

  /* ---------- 솔로: 얼굴 없는 가수. 이야기 도중에 얼굴을 공개하면 거기서 끝난다 ---------- */
  { id: 'mk_face', ...mask, life: 0.5, age: [16, 24], songs: 1, not: ['switched', 'face', 'masked'], when: [['fans', '<', 6000]], title: '사진 없는 소개 글', text: '노래를 올리는 사이트에서 소개 글에 넣을 사진을 달라고 한다. 스무 장을 골라 봤는데 한 장도 마음에 들지 않는다.',
    choices: [
      { label: '얼굴을 숨기고 활동한다', text: '사진 자리에 내가 그린 그림을 넣었다. 공연에서도 가면을 쓰기로 했다. 다들 이게 누구냐고 묻는다.', fx: { buzz: 14, charm: -3, flag: 'masked' }, log: '얼굴을 숨기고 활동하기로 했다' },
      { label: '사진을 보낸다', text: '제일 덜 어색한 것으로 골랐다. 엄마가 같은 사진을 액자에 넣었다.', fx: { charm: 4, flag: 'face' } },
    ] },
  { id: 'mk_rumor', ...mask, life: 0.6, flag: 'masked', gap: ['masked', 1], not: ['mkrumor'], when: [['fans', '>=', 500]], title: '나를 봤다는 사람들', text: '"편의점에서 봤다", "키가 2미터다", "사실은 세 명이다." 나에 대한 글이 매일 올라온다. 맞는 것은 하나도 없다.',
    choices: [
      { label: '"세 명 맞습니다"라고 쓴다', text: '다음 날 뉴스에 나왔다. 엄마가 나머지 두 명은 누구냐고 물었다.', fx: { buzz: 13, folP: 8, flag: 'mkrumor' }, log: '가수 {act:이} 세 명이라는 소문을 인정했다' },
      { label: '아무 말도 하지 않는다', text: '소문을 쓴 사람들끼리 서로 틀렸다고 싸웠다. 그동안 나는 가사를 끝까지 썼다.', fx: { write: 4, core: 6, flag: 'mkrumor' } },
      { label: '목소리만 나오는 방송을 한다', odds: { stat: 'charm', base: 15 }, win: { text: '검은 화면을 보며 다들 두 시간을 들었다. 제일 많이 나온 질문은 "진짜 2미터예요?"였다.', fx: { folP: 12, fansP: 8, buzz: 8, flag: 'mkrumor' }, log: '검은 화면으로 두 시간 동안 방송했다' }, lose: { text: '창밖에서 역 안내 방송이 들렸다. 사는 동네가 알려져서 급하게 이사했다.', fx: { mental: -8, moneyL: -40000, buzz: 6, flag: 'mkrumor' }, log: '방송에서 사는 동네가 알려져 이사했다' } },
    ] },
  { id: 'mk_fake', ...mask, life: 0.6, flag: 'mkrumor', gap: ['mkrumor', 1], not: ['face', 'mkfake'], when: [['fans', '>=', 1500]], title: '가짜 사인회', text: '내 이름으로 사인회를 연 사람이 있다. 내 것과 똑같은 가면을 썼다. 줄이 길고, 사인은 내 것보다 멋있다.',
    choices: [
      { label: '직접 사인회에 줄을 선다', odds: { stat: 'stage', base: 30 }, win: { text: '내 차례가 되자 노래를 한 소절 불렀다. 가짜가 조용히 펜을 내려놓았다.', fx: { buzz: 18, fansP: 9, flag: 'mkfake' }, log: '가짜의 사인회에 가서 노래로 증명했다' }, lose: { text: '긴장해서 첫 음이 갈라졌다. 가짜가 "좋은 도전이었어요"라며 사인을 해 줬다. 가짜는 며칠 뒤에야 잡혔다.', fx: { buzz: 9, mental: -6, flag: 'mkfake' }, log: '가짜의 사인회에서 가짜로 몰렸다' } },
      { label: '법을 아는 사람에게 맡긴다', text: '다음 날 사과문과 합의금이 왔다. 가짜가 해 준 사인은 이제 비싸게 팔린다고 한다.', fx: { moneyL: 60000, mental: 3, flag: 'mkfake' }, log: '가짜 {act}에게 사과를 받았다' },
      { label: '지금 얼굴을 공개한다', text: '"제가 진짜입니다." 제일 많이 달린 댓글은 "2미터가 아니네"였다.', fx: { charm: 5, mental: 8, fansP: 5, off: 'masked', flag: 'face' }, log: '가짜가 나타나자 얼굴을 공개했다' },
    ] },
  // 돔까지 가지 못한 사람에게는 늘 서던 공연장에서 마지막 장면이 온다
  { id: 'mk_last', ...mask, life: 0.5, flag: 'mkfake', gap: ['mkfake', 4], not: ['face', 'mkdone', 'dome'], title: '가면을 쓴 채로, 마지막 곡', text: '오늘 공연도 마지막 곡만 남았다. 객석은 몇 년째 내 얼굴을 모른다. 가면 안은 덥고, 앞줄은 조용히 기다린다.',
    choices: [
      { label: '가면을 벗는다', odds: { stat: 'stage', base: 15 }, win: { text: '함성이 커서 첫 소절이 들리지 않았다. 맨 앞줄의 누군가가 "역시"라고 했다.', fx: { fansP: 16, buzz: 18, mental: 8, off: 'masked', flag: 'face' }, log: '공연의 마지막 곡에서 가면을 벗었다' }, lose: { text: '가면이 머리카락에 걸려 두 소절을 놓쳤다. 객석이 웃어 주어서 나도 웃었다.', fx: { fansP: 5, mental: -5, charm: 3, off: 'masked', flag: 'face' }, log: '가면이 머리카락에 걸린 채 얼굴을 공개했다' } },
      { label: '끝까지 쓰고 부른다', text: '다음 날 누군가 썼다. "끝까지 몰라서 좋았다."', fx: { mental: 8, core: 12, flag: 'mkdone' }, log: '얼굴을 끝까지 숨기기로 했다' },
      { label: '객석에도 가면을 나눠 준다', text: '모두가 같은 얼굴로 서 있었다. 그날만은 아무도 나를 찾을 수 없었다.', fx: { buzz: 18, folP: 6, moneyL: -50000, flag: 'mkdone' }, log: '객석 전체에 가면을 나눠 주었다' },
    ] },
];

/** 돔이나 월드 투어처럼 큰 공연의 앙코르 바로 앞에 꼭 한 번 나온다 */
export const MASK_SCENE = { id: 'x_mask', at: ['round', 'dome', 'stadium', 'world', 'world2', 'world3'], route: 'solo', must: true, late: 2, flag: 'mkfake', not: ['face', 'mkdone'], title: '가면을 쓴 채로', text: '남은 노래는 이제 얼마 없다. 이렇게 많은 사람이 왔는데, 객석은 아직 내 얼굴을 모른다. 가면 안에서 내 숨소리만 들린다.',
  choices: [
    { label: '가면을 벗는다', odds: { stat: 'stage', base: 10 }, win: { text: '함성에 반주가 묻혔다. 얼굴을 처음 보는데도 다들 오래 알던 사람처럼 이름을 불렀다.', fx: { crowd: 26, fansP: 9, buzz: 14, off: 'masked', flag: 'face' }, log: '큰 무대에서 처음으로 가면을 벗었다' }, lose: { text: '가면이 머리카락에 걸려 두 소절을 놓쳤다. 그래도 객석은 웃어 주었다.', fx: { crowd: -12, charm: 3, mental: -4, off: 'masked', flag: 'face' }, log: '큰 무대에서 가면이 머리카락에 걸렸다' } },
    { label: '끝까지 쓰고 부른다', text: '다음 날 누군가 썼다. "끝까지 몰라서 좋았다."', fx: { crowd: 8, mental: 7, core: 12, flag: 'mkdone' }, log: '얼굴을 끝까지 숨기기로 했다' },
    { label: '객석에도 가면을 나눠 준다', text: '객석 전체가 같은 얼굴이 됐다. 그날만은 아무도 나를 찾을 수 없었다.', fx: { crowd: 16, buzz: 10, moneyL: -400000, flag: 'mkdone' }, log: '큰 공연장의 객석 전체에 가면을 나눠 주었다' },
  ] };
