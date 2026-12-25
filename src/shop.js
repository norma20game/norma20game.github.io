// 가게. 번 돈을 스탯으로 바꾸는 곳이다. 사고파는 규칙은 engine.js의 shop과 buy에 있다.
// price는 엔, fx는 오르는 스탯, text는 산 뒤에 보이는 한 줄

/** 배우기: 한 차례에 하나만. price는 반년 값이라 1년짜리 차례에는 두 배, 2년짜리에는 네 배다. 재능의 한계에 가까울수록 덜 는다 */
export const LESSONS = [
  { id: 'play', name: '악기 레슨', price: 90000, fx: { play: 4 }, text: '선생님은 칭찬을 안 한다. 대신 다음 주 숙제가 늘었다.' },
  { id: 'write', name: '작곡 교실', price: 90000, fx: { write: 4 }, text: '빨간 펜이 후렴에만 닿지 않았다.' },
  { id: 'stage', name: '보컬 트레이닝', price: 90000, fx: { stage: 4 }, text: '한 시간 내내 숨만 쉬었다. 돌아오는 길에 목소리가 멀리 갔다.' },
  { id: 'charm', name: '프로필 촬영', price: 90000, fx: { charm: 4 }, text: '삼백 장 중에 한 장. 눈을 감기 직전의 얼굴이 뽑혔다.' },
  { id: 'mental', name: '상담실', price: 60000, fx: { mental: 12 }, text: '오십 분 동안 음악 이야기는 한 번도 안 했다.' },
  { id: 'body', name: '헬스장', price: 60000, fx: { body: 12 }, text: '러닝머신에서 앙코르까지 부를 수 있게 됐다. 옆 사람이 자리를 옮겼다.' },
];

/** 장비: 한 번만 살 수 있고 끝까지 남는다. 적힌 만큼 그대로 오르고 재능의 한계도 함께 오른다. more는 스탯 말고 달라지는 것 */
export const GEAR = [
  { id: 'pedal', name: '중고 이펙터', price: 40000, fx: { play: 3 }, text: '악기 거리의 중고 가게에서 샀다. 손잡이에 전 주인의 테이프가 남아 있다. "여기까지만 돌릴 것."' },
  { id: 'mic', name: '녹음용 마이크', price: 50000, fx: { write: 3 }, text: '첫 녹음에는 냉장고 소리가 아주 선명하게 들어갔다.' },
  { id: 'shoes', name: '무대용 신발', price: 60000, fx: { stage: 2, charm: 2 }, text: '무대에서만 신기로 했다. 현관에서 이미 어겼다.' },
  { id: 'camera', name: '카메라와 조명', price: 360000, fx: { charm: 3 }, more: '영상 조회수가 10% 는다', text: '조명을 켜자 방의 먼지까지 주인공이 됐다.' },
  { id: 'bed', name: '좋은 매트리스', price: 440000, fx: { mental: 6, body: 6 }, more: '쉴 때 20% 더 회복한다', text: '첫날 열한 시간을 잤다. 꿈에서도 누워 있었다.' },
  { id: 'monitor', name: '맞춤 인이어', price: 600000, fx: { stage: 5 }, text: '귀 모양을 본떠 만들었다. 세상에서 이걸 낄 수 있는 귀는 두 개뿐이다.' },
  { id: 'booth', name: '방음 부스', price: 1200000, fx: { play: 4, write: 3 }, text: '방 안에 방이 생겼다. 새벽 세 시에 소리를 질러도 고양이만 쳐다본다.' },
  { id: 'van', name: '중고 승합차', price: 1800000, fx: { mental: 4 }, more: '라이브에 드는 체력이 절반이 된다', text: '달린 거리 21만 킬로미터. 누군가의 투어를 먼저 다녀온 차다.', log: '중고 승합차를 샀다' },
  { id: 'vintage', name: '오래된 명기', price: 4000000, fx: { play: 8 }, text: '나보다 나이가 많은 악기다. 첫 음에서 가게 주인이 신문을 내려놓았다.', log: '나보다 나이 많은 악기를 샀다' },
  { id: 'costume', name: '전속 의상 디자이너', price: 6000000, fx: { charm: 6, stage: 3 }, text: '"팔을 들었을 때가 완성이에요." 정말로, 팔을 들자 옷이 바뀌었다.', log: '무대 의상을 지어 주는 사람이 생겼다' },
  { id: 'studio', name: '개인 스튜디오', price: 12000000, fx: { write: 7 }, more: '새 곡의 완성도가 3 오른다', text: '벽에 첫 데모 테이프를 걸었다. 제일 비싼 방에 제일 싼 소리가 산다.', log: '내 스튜디오가 생겼다' },
  { id: 'house', name: '바다가 보이는 작업실', price: 24000000, fx: { mental: 12, write: 3 }, more: '차례마다 멘탈이 3 돌아온다', text: '창문을 열면 파도 소리가 녹음에 들어간다. 지우지 않기로 했다.', log: '바다가 보이는 작업실을 얻었다' },
];
