// 게임 규칙. 화면(DOM)을 전혀 모르므로 Node에서도 그대로 돌아간다.
// 상태는 모두 JSON으로 저장 가능한 값이고, 난수도 상태 안의 시드로 굴린다.
import { EVENTS, TURNING, HOMES, NATURES, CHILDHOOD, SIGNALS, LAST_SHOW, HOW } from './events.js';
import { SHOWS, SHOW_SCENES, SHOW_MIDDLE, NIGHTS } from './shows.js';
import { LESSONS, GEAR } from './shop.js';
import { VIDEOS, PLAQUES, REGULARS } from './channel.js';
import { BY_TITLE, TALK, ANY, NOW, VOICE } from './comments.js';
import { SAY, CHAT, HANDLES } from './sns.js';

export const SAVE_VERSION = 2;
// 젊을 때는 촘촘하게, 나이 들수록 성큼성큼. from번째 턴부터 한 턴이 years년이다.
export const ERAS = [
  { from: 0, age: 16, years: 0.5, name: '반년' }, // 16~26세, 20턴
  { from: 20, age: 26, years: 1, name: '1년' },   // 26~40세, 14턴
  { from: 34, age: 40, years: 2, name: '2년' },   // 40~58세, 9턴
];
export const SIGNAL_TURN = 35; // 42세. 여기부터 은퇴 신호가 온다
export const LAST_TURN = 43;   // 58세. 늦어도 여기서는 마지막 공연을 한다
const SIXTY = 44;              // 60세. 은퇴 뒤의 마지막 장면
const STATS = ['play', 'write', 'stage', 'charm', 'mental', 'body'];
export const LABEL = {
  play: '연주', write: '작곡', stage: '무대', charm: '매력', mental: '멘탈', body: '체력',
  fans: '팬', subs: '구독자', buzz: '화제성', money: '통장', core: '결속', rel: '관계', relAll: '멤버 관계', skill: '멤버 실력',
};
export const coreLabel = (s) => (s.route === 'solo' ? '나다움' : '결속');

export const ACTIONS = {
  practice: { name: '연습', desc: '연주와 무대가 는다' },
  write: { name: '작곡', desc: '새 곡을 만들어 공개한다' },
  live: { name: '라이브', desc: '공연 3번. 표를 못 팔면 물어낸다' },
  promo: { name: '채널', desc: '영상을 골라 올린다' },
  work: { name: '아르바이트', desc: '돈을 벌고 체력을 쓴다' },
  rest: { name: '휴식', desc: '체력과 멘탈을 회복한다' },
};

export const VENUES = [
  { need: 0, name: '역 앞 라이브하우스', cap: 60, norma: 20, price: 2000 },
  { need: 2000, name: '시내 라이브하우스', cap: 250, norma: 50, price: 2500 },
  { need: 6000, name: '대형 클럽', cap: 750, norma: 180, price: 3000 },
  { need: 20000, name: '대형 라이브홀', cap: 2500, norma: 600, price: 4500 },
  { need: 70000, name: '원형 홀', cap: 8000, norma: 2000, price: 7000 },
  { need: 130000, name: '아레나', cap: 15000, norma: 3500, price: 8000 },
];
const COME = 0.1; // 팬 열 명 중 한 명이 공연에 온다
// 팬이 느는 속도와 수입. tire, nerve: 공연장이 한 단계 커질 때마다 라이브에 더 드는 체력과 멘탈. 여기 값만 바꿔 난이도를 맞춘다
export const PACE = { reach: 9000, major: 1500000, push: 0.52, live: 0.9, song: 45, songP: 0.045, hit: 700, hitP: 0.38, promo: 90, promoP: 0.1, royalty: 12, tire: 4, nerve: 4 };
// 흥행: 매진과 히트가 이어지면 한 단계씩 오른다(0~max). full: 매진만으로 오를 수 있는 끝. grow: 한 단계마다 새 팬이 느는 비율, major, big: 한 단계마다 큰 제안에 필요한 팬이 줄어드는 비율. cold: 3단계에서 한 단계 모자랄 때마다 더 떠나는 팬(2만 명부터)
export const HYPE = { max: 5, full: 3, grow: 0.6, major: 0.13, big: 0.13, cold: 0.04 };
// 채널의 속도. follow: 새 팬 한 명마다 함께 느는 구독자, wall: 구독자가 이만큼이면 새 구독자가 절반만 는다, again: 같은 종류를 1년 안에 또 올렸을 때의 조회
export const TUBE = { base: 60, fans: 0.6, subs: 0.35, wall: 1500000, follow: 3, again: 0.6, stay: 0.985, ad: 0.3, adFrom: 1000, revive: 0.03 };

const TRAITS = [
  { id: 'genius', name: '지각쟁이 천재', desc: '실력은 최고, 연습엔 절반만 온다', skill: 66, rel: 45, core: -6 },
  { id: 'diligent', name: '연습벌레', desc: '느리지만 매일 는다', skill: 38, rel: 58, core: 2, grow: 2 },
  { id: 'mood', name: '분위기 메이커', desc: '이 사람이 있으면 덜 싸운다', skill: 42, rel: 68, core: 9 },
  { id: 'perfect', name: '완벽주의자', desc: '잘하고, 잘 못하는 걸 못 참는다', skill: 58, rel: 42, core: -3, grow: 1 },
  { id: 'poster', name: 'SNS 중독자', desc: '합주보다 촬영이 길다', skill: 40, rel: 55, core: 0, promo: 8 },
  { id: 'poet', name: '노트를 숨기는 시인', desc: '가끔 굉장한 가사를 들고 온다', skill: 44, rel: 52, core: 2, write: 9 },
];
export const NAMES = ['소라', '렌', '미오', '타쿠미', '카이', '유즈키', '나기', '아오이', '료', '시오리', '켄지', '후미', '치카', '다이키'];
export const PARTS = ['보컬', '기타', '베이스', '드럼', '키보드'];
export const WEAPONS = [
  { id: 'room', name: '방구석 녹음', desc: '새벽마다 혼자 곡을 쌓는다', fx: { write: 8 } },
  { id: 'street', name: '역 앞 버스킹', desc: '모르는 사람 앞에서 노래한다', fx: { stage: 8 } },
  { id: 'cover', name: '커버 영상', desc: '남의 노래로 먼저 알려진다', fx: { charm: 4, fans: 120, subs: 300, core: -8 } },
];
const TITLE_A = ['막차', '비상계단', '여름의', '새벽 4시', '파란', '두 번째', '편의점', '옥상', '졸업하지 못한', '무음의'];
const TITLE_B = ['고백', '신호등', '블루', '안테나', '궤도', '거짓말', '우산', '불꽃', '답장', '메트로놈'];
const BAND_NAMES = ['막차 클럽', '비상계단', '오후 네 시', '파란 우산', '두 번째 신호'];

// 타고난 성격이 계산을 바꾸는 정도. 글은 events.js의 NATURES에 있다
const NATURE = {
  brave: { odds: 14, lose: 1.5 },            // 도박 확률에 더하는 값, 실패했을 때 잃는 것의 배수
  ear: { song: 3, hurt: 1.2 },               // 곡 완성도, 멘탈이 깎이는 배수
  sleeper: { rest: 1.4, cool: 0.5 },         // 휴식의 배수, 다음 턴에 남는 화제 (보통 0.62)
  open: { view: 1.3, rel: 12, practice: 0.7 }, // 조회수의 배수, 멤버와의 첫 관계, 연습의 배수
  stubborn: { keep: 0.6, buzz: 0.75 },       // 결속과 나다움이 깎이는 배수, 영상이 부르는 화제의 배수
  count: { pay: 1.5, calm: 0.7 },            // 알바와 공연 벌이의 배수, 쉴 때 멘탈 회복의 배수
};
/** 이 사람의 성격에 k라는 특징이 있으면 그 값, 없으면 보통 값 */
const by = (s, k, usual = 1) => NATURE[s.nature]?.[k] ?? usual;

/* ---------- 도구 ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function rnd(s) {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const range = (s, a, b) => a + rnd(s) * (b - a);
const pick = (s, arr) => arr[Math.floor(rnd(s) * arr.length)];
function sample(s, arr, n) {
  const pool = [...arr], out = [];
  while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rnd(s) * pool.length), 1)[0]);
  return out;
}
const JOSA = { 이: ['이', '가'], 은: ['은', '는'], 을: ['을', '를'], 과: ['과', '와'], 아: ['아', '야'], 이라: ['이라', '라'] };
export function josa(word, kind) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const [a, b] = JOSA[kind];
  if (code < 0 || code > 11171) return `${word}${a}(${b})`;
  return word + (code % 28 ? a : b);
}
function fill(s, text) {
  const best = bestSong(s), clip = oldClip(s, 0);
  const dict = { clip: clip ? uploadTitle(s, clip).replaceAll("'", '') : '첫 영상', me: s.name, act: s.act || s.name, m: s.target || '멤버', song: best ? best.title : '제목 없는 데모', old: s.oldBand || '옛 밴드',
    venue: venue(s).name, crowd: (s.lastCrowd || 0).toLocaleString('ko-KR'), quota: s.route ? norma(s) : 0, we: s.route === 'solo' ? '나' : '우리' };
  return text.replace('{place}', LAST_SHOW[VENUES.indexOf(venue(s))]).replace(/\{(\w+)(?::([가-힣]+))?\}/g, (_, k, j) => (j ? josa(dict[k], j) : dict[k]));
}
export const bestSong = (s) => s.songs.reduce((a, b) => (!a || b.q > a.q ? b : a), null);
export const era = (s) => ERAS.filter((e) => s.turn >= e.from).pop();
const exactAge = (s) => era(s).age + (s.turn - era(s).from) * era(s).years; // 반년은 0.5로 센다
export const age = (s) => Math.floor(exactAge(s));
const scale = (s) => era(s).years * 2; // 반년을 1로 본 시간의 길이. 생활비와 수입에 곱한다
export function when(s) {
  const a = age(s), half = s.turn % 2 ? '가을' : '봄';
  if (s.turn >= 20) return `${a}세`;
  return a < 19 ? `고${a - 15} ${half}` : `${a}세 ${half}`;
}
export const venue = (s) => VENUES.filter((v) => s.fans >= v.need).pop();
export const norma = (s) => (s.route === 'solo' ? venue(s).norma / 2 : venue(s).norma);

/* ---------- 예전 저장 옮기기 ---------- */
// 팬 숫자를 실제 공연장에 맞춰 키우기 전의 저장. 같은 공연장에 서도록 팬 수를 옮긴다: [예전, 지금]
const OLD_FANS = [[0, 0], [450, 2000], [1800, 6000], [6000, 20000], [15000, 130000], [40000, 500000]];
function newFans(f) {
  const i = Math.min(OLD_FANS.findLastIndex(([old]) => f >= old), OLD_FANS.length - 2);
  const [[a, x], [b, y]] = OLD_FANS.slice(i, i + 2);
  return x + (f - a) * (y - x) / (b - a);
}
export function upgrade(s) {
  if (s.unit === 4) { oldSays(s); return s; }
  if (!s.unit) {
    s.fans = newFans(s.fans);
    if (s.peak) s.peak = newFans(s.peak);
  }
  if (s.unit !== 3) Object.assign(s, { subs: s.fans * 4, uploads: [], views: 0 }); // 채널이 생기기 전의 저장. 팬 한 명에 구독자 넷으로 어림한다
  Object.assign(s, { unit: 4, regulars: [], told: [] }); // 구독자 목록과 소곤이 생기기 전의 저장
  oldSays(s);
  if (s.fork) s.fork = JSON.stringify(upgrade(JSON.parse(s.fork)));
  return s;
}

/* ---------- 시작과 갈림길 ---------- */
/** 집과 성격을 고르지 않으면 운에 맡긴다 */
export function newPerson(seed, name, born = {}) {
  const s = {
    v: SAVE_VERSION, unit: 4, seed, rng: seed | 0, name: name || '나', act: '', part: '', route: null, turn: 0, phase: 'birth', kid: 2, cap: {}, inst: null, childAge: 0,
    core: 50, fans: 0, subs: 0, views: 0, uploads: [], regulars: [], told: [], buzz: 0, money: 30000, members: [], past: [], songs: [], flags: {}, seen: [], log: [],
    maxCrowd: 0, burnouts: 0, queue: [], target: null, report: null, outcome: null, ending: null, fork: null,
  };
  for (const k of STATS) { s[k] = 32; s.cap[k] = Math.round(range(s, 66, 100)); } // 숨은 재능 상한
  s.late = rnd(s) < 0.25; // 대기만성
  s.home = pick(s, HOMES).id; s.nature = pick(s, NATURES).id;
  Object.assign(s, born);
  childFx(s, homeOf(s).fx);
  s.log.push({ t: '0세', text: `${homeOf(s).name}에서 태어났다. ${natureOf(s)?.log ?? ''}`.trim() });
  return s;
}

/* ---------- 어린 시절 ---------- */
export { HOMES, NATURES };
export const homeOf = (s) => HOMES.find((h) => h.id === s.home);
export const natureOf = (s) => NATURES.find((n) => n.id === s.nature); // 성격이 생기기 전의 저장에는 없다
function childFx(s, fx) { // 어린 시절에는 재능 상한에 막히지 않고 그대로 자란다
  for (const [k, v] of Object.entries(fx)) {
    if (k === 'inst') s.inst = v;
    else if (k === 'flag') s.flags[v] = true;
    else s[k] += v;
  }
}
/** 이 나이에 나올 수 있는 장면들 가운데 하나. 같은 인생에서는 몇 번을 물어도 같은 답이 나오도록 시드와 나이로만 뽑는다.
    often이 붙은 장면은 제비를 두 장 넣는다 */
function drawScene(s) {
  const at = CHILDHOOD.map((c) => c.age).filter((a) => a > s.childAge);
  if (!at.length) return null;
  const now = Math.min(...at);
  const lots = CHILDHOOD.filter((c) => c.age === now && (!c.flag || s.flags[c.flag]) && (!c.home || c.home === s.home) && (!c.nature || c.nature === s.nature))
    .flatMap((c) => (c.often ? [c, c] : [c]));
  return pick({ rng: Math.imul(s.seed + now, 0x9e3779b1) }, lots);
}
export const childScene = (s) => {
  const c = drawScene(s);
  return c && { id: c.id, age: c.age, big: !!c.big, title: fill(s, c.title), text: fill(s, c.text),
    choices: c.choices.map((x) => ({ label: fill(s, x.label), odds: x.odds ? oddsWord(chance(s, x.odds)) : null, hint: hint(s, x) })) };
};
export function chooseChild(s, i) {
  const scene = childScene(s), c = CHILDHOOD.find((x) => x.id === scene.id).choices[i], before = snap(s);
  let res = c, won = null;
  if (c.odds) { won = rnd(s) * 100 < chance(s, c.odds); res = won ? c.win : c.lose; }
  s.seen.push(scene.id);
  childFx(s, won === false ? worse(s, res.fx) : res.fx);
  s.log.push({ t: `${scene.age}세`, text: fill(s, res.log) });
  s.childAge = scene.age;
  s.outcome = { title: scene.title, label: fill(s, c.label), text: fill(s, res.text), won, diff: diff(before, s) };
  s.phase = 'childout';
}
/** 어린 시절을 운에 맡기고 열여섯 살 봄으로 건너뛴다. 지나온 일은 똑같이 기록에 남는다 */
export function skipChild(s) {
  while (childScene(s)) chooseChild(s, Math.floor(rnd(s) * childScene(s).choices.length));
  s.phase = 'youth';
}
export function nextChild(s) {
  if (childScene(s)) { s.phase = 'child'; return; }
  s.outcome = null;
  s.applicants = sample(s, NAMES, 4).map((n) => ({ name: n }));
  sample(s, TRAITS, 4).forEach((t, k) => { s.applicants[k].trait = t.id; });
  s.phase = 'crossroad';
  s.fork = JSON.stringify({ ...s, fork: null }); // "가지 않은 길"을 위해 이 순간을 보관
}
export const traitOf = (id) => TRAITS.find((t) => t.id === id);
function makeMember(s, a, part) {
  const t = traitOf(a.trait);
  return { name: a.name, trait: a.trait, part, skill: t.skill, rel: t.rel + by(s, 'rel', 0) };
}
export function takeRoad(s, route) {
  s.route = route;
  s.firstRoute ??= route;
  s.phase = 'form';
  s.earned = 0; // 음악을 시작한 날부터 번 돈
  s.log.push({ t: when(s), text: route === 'band' ? '음악실 문을 열었다' : '업로드 버튼을 눌렀다' });
}
export function formBand(s, bandName, part, idx) {
  s.act = bandName || pick(s, BAND_NAMES);
  s.part = part;
  if (s.inst === part) grow(s, 'play', 6); // 어릴 때 만지던 악기를 골랐다면
  const parts = PARTS.filter((p) => p !== part);
  s.members = idx.map((i, k) => makeMember(s, s.applicants[i], parts[k]));
  s.core = clamp(52 + s.members.reduce((n, m) => n + (traitOf(m.trait).core || 0), 0), 5, 100);
  delete s.applicants;
  s.phase = 'act';
}
export function formSolo(s, stageName, i) {
  s.act = stageName || s.name;
  s.part = '노래';
  s.weapon = WEAPONS[i].id;
  s.core = 62;
  apply(s, WEAPONS[i].fx);
  addUpload(s, s.weapon === 'cover' ? 'cover' : 'first', Math.round(range(s, 30, 80))); // 갈림길에서 누른 그 업로드
  chatter(s, {});
  delete s.applicants;
  s.phase = 'act';
}

/* ---------- 효과 ---------- */
/** 겁이 없는 사람은 도박에 졌을 때 잃는 것이 더 크다 */
const worse = (s, fx) => Object.fromEntries(Object.entries(fx).map(([k, v]) => [k, v < 0 ? v * by(s, 'lose') : v]));
/** 한 턴이나 한 사건이 끝난 뒤, 깎인 만큼을 성격에 따라 더하거나 던다 */
function temper(s, before) {
  if (s.mental < before.mental) s.mental = clamp(before.mental + (s.mental - before.mental) * by(s, 'hurt'), 0, 100);
  if (s.core < before.core && s.route === before.route) s.core = before.core + (s.core - before.core) * by(s, 'keep');
}
function grow(s, k, amount) {
  if (amount > 0 && k !== 'mental' && k !== 'body') {
    const room = clamp((s.cap[k] - s[k]) / 40, 0.08, 1);
    const tempo = s.late ? (age(s) < 20 ? 0.75 : 1.4) : 1;
    amount *= room * tempo;
  }
  s[k] = clamp(s[k] + amount, 0, 100);
}
/** 들어온 돈은 통장에 넣고 '번 돈'에도 더한다. 나간 돈은 통장에서만 빠진다. 세기 전의 저장에는 earned가 없다 */
function income(s, v) {
  s.money += v;
  if (v > 0 && s.earned != null) s.earned += v;
}
function apply(s, fx = {}) {
  const m = s.members.find((x) => x.name === s.target);
  for (const [k, v] of Object.entries(fx)) {
    if (STATS.includes(k)) grow(s, k, v);
    else if (k === 'core' || k === 'buzz') s[k] = clamp(s[k] + v, 0, 100);
    else if (k === 'fans') s.fans = Math.max(0, s.fans + v);
    else if (k === 'subs') s.subs += v;
    else if (k === 'subsP') { if (v > 0) follow(s, s.subs * v / 100); else s.subs *= 1 + v / 100; }
    else if (k === 'clip') spread(s, oldClip(s, 0), v);
    else if (k === 'fansP') s.fans = Math.max(0, s.fans * (1 + (v > 0 ? v * 0.6 * reach(s) : v) / 100));
    else if (k === 'money') income(s, v);
    else if (k === 'moneyL') income(s, v * scale(s));
    else if (k === 'lent') s.money += v * scale(s); // 빌리거나 악기를 판 돈은 번 돈이 아니다
    else if (k === 'rel' && m) m.rel = clamp(m.rel + v, 0, 100);
    else if (k === 'skill' && m) m.skill = clamp(m.skill + v, 0, 95);
    else if (k === 'relAll') s.members.forEach((x) => { x.rel = clamp(x.rel + v, 0, 100); });
    else if (k === 'flag') s.flags[v] = true;
    else if (k === 'song') addSong(s, v);
    else if (k === 'last') lastShow(s, v);
    else if (k === 'crowd') { if (s.show) s.show.heat = clamp(s.show.heat + v, 0, 100); }
    else if (k === 'how') comeDown(s, v);
    else if (k === 'do') special(s, v);
  }
}
function special(s, what) {
  if (what === 'leave') {
    const m = s.members.find((x) => x.name === s.target);
    if (!m) return;
    s.members = s.members.filter((x) => x !== m);
    s.past.push(m.name);
    s.log.push({ t: when(s), text: `${josa(m.name, '이')} 떠났다` });
    if (!s.members.length) goSolo(s);
  } else if (what === 'solo') goSolo(s);
  else if (what === 'band') {
    const names = sample(s, NAMES.filter((n) => !s.past.includes(n)), 2);
    const traits = sample(s, TRAITS, 2);
    const parts = sample(s, PARTS.slice(1), 2);
    s.route = 'band';
    s.part = '보컬';
    s.members = names.map((n, i) => makeMember(s, { name: n, trait: traits[i].id }, parts[i]));
    s.act = pick(s, BAND_NAMES.filter((n) => n !== s.oldBand));
    s.core = 55;
    s.flags.switched = true;
    s.switchedAt = s.turn;
    s.log.push({ t: when(s), text: `밴드 '${s.act}' 결성` });
  } else if (what === 'recruit') {
    const used = [...s.past, ...s.members.map((m) => m.name)];
    const n = pick(s, NAMES.filter((x) => !used.includes(x)));
    const free = PARTS.filter((p) => p !== s.part && !s.members.some((m) => m.part === p));
    s.members.push(makeMember(s, { name: n, trait: pick(s, TRAITS).id }, pick(s, free)));
    s.log.push({ t: when(s), text: `${josa(n, '이')} 들어왔다` });
  } else if (what === 'leavemajor') s.flags.major = false;
  else if (what.endsWith('show')) openShow(s, what.slice(0, -4));
  else if (what === 'encore') s.queue.splice(1, 0, { id: 'x_last', big: true });
  else if (what === 'reunion') {
    const names = [...new Set(s.past)].slice(-3);
    const parts = PARTS.filter((p) => p !== s.part);
    s.route = 'band';
    s.act = s.oldBand;
    s.members = names.map((n, i) => ({ ...makeMember(s, { name: n, trait: 'mood' }, parts[i]), skill: 58, rel: 70 }));
    s.core = 75;
    s.flags.reunion = true;
  } else if (what === 'retire') retire(s);
  else if (what === 'quit') end(s, what);
}

/* ---------- 큰 공연 ---------- */
/** 공연 한 번을 장면으로 줄 세운다. 첫 곡 → 중간 장면 둘 → 앙코르. 마지막 곡은 앙코르에 나갈 때만 붙는다 */
function openShow(s, kind) {
  const show = SHOWS[kind], can = SHOW_MIDDLE.filter((e) => (!e.at || e.at.includes(kind)) && fits(s, e));
  const own = can.filter((e) => e.at?.length === 1), rest = can.filter((e) => !own.includes(e)); // 이 공연에만 있는 장면은 꼭 나온다
  const fresh = [...sample(s, rest.filter((e) => !s.seen.includes(e.id)), 2), ...sample(s, rest, 2)]; // 다른 공연에서 못 본 장면이 먼저다
  const middle = [...new Set([...own, ...fresh])].slice(0, 2);
  const people = show.crowd || Math.round(clamp(crowd(s, 1.3), 20, venue(s).cap));
  s.show = { kind, crowd: people, heat: Math.round(8 + s.stage * 0.15), small: people < 8000 };
  s.maxCrowd = Math.max(s.maxCrowd, people);
  s.queue.splice(1, 0, ...[`x_open_${kind}`, ...middle.map((e) => e.id), 'x_encore'].map((id) => ({ id, big: true })));
}
/** 마지막 장면이 끝나면 객석의 열기로 그날을 매긴다 */
function closeShow(s) {
  const night = NIGHTS.find((n) => s.show.heat >= n.at), name = SHOWS[s.show.kind].name;
  apply(s, { fansP: night.fansP, buzz: night.buzz });
  s.log.push({ t: when(s), text: `${name}, ${night.name}` });
  return { name, night: night.name, text: night.text };
}
/** 지금 공연 중인가 */
export const onStage = (s) => !!s.show && !!s.queue[0]?.id.startsWith('x_');

/* ---------- 은퇴 ---------- */
/** 남은 장면을 줄 세운다. 이 뒤로는 활동을 고르지 않는다 */
function retire(s) {
  s.retired = age(s);
  s.prime = s.retired <= 48 && s.peak >= 20000 && s.fans >= s.peak * 0.9; // 전성기에 떠났는가
  s.queue.push(...['r_tell', 'r_show', s.route === 'band' ? 'r_band' : 'r_solo', 'r_monday'].map((id) => ({ id, big: true })), { id: 'r_sixty', big: true, turn: SIXTY });
}
/** 마지막 공연에 온 사람을 센다. pull은 소식을 듣고 온 정도 */
function lastShow(s, pull) {
  s.lastCrowd = Math.round(clamp(crowd(s, range(s, 0.9, 1.2)) * pull, venue(s).norma + 2, venue(s).cap));
  s.maxCrowd = Math.max(s.maxCrowd, s.lastCrowd);
  income(s, Math.round(s.lastCrowd * venue(s).price * 0.5 / (1 + s.members.length) / 100) * 100);
  s.log.push({ t: when(s), text: `${venue(s).name}에서 마지막 공연. 관객 ${s.lastCrowd.toLocaleString('ko-KR')}명` });
}
/** 어떻게 내려왔는지 기억한다. 해체한 밴드에는 몇 년 뒤 전화가 올 수 있다 */
function comeDown(s, how) {
  s.how = how;
  if (how === 'dissolve') { s.oldBand = s.act; s.past = s.members.map((m) => m.name); }
  const apart = how === 'dissolve' || (s.route === 'solo' && s.oldBand && new Set(s.past).size >= 2);
  if (apart && rnd(s) < 0.6) s.queue.splice(-1, 0, { id: 'reunion', big: true, turn: Math.min(SIXTY, s.turn + 2) });
}
/** 이번 신호. 몸이나 팬이 정말 줄었으면 그 신호가 먼저 온다 */
function signal(s) {
  const low = { body: s.body < 62, fans: s.fans < s.peak * 0.7 };
  const pool = SIGNALS.filter((e) => !s.seen.includes(e.id) && fits(s, e) && (!e.sign || low[e.sign]));
  const first = pool.filter((e) => e.sign);
  return pool.length ? pick(s, first.length ? first : pool).id : null;
}
function goSolo(s) {
  s.past.push(...s.members.map((m) => m.name));
  s.members = [];
  s.route = 'solo';
  s.core = 55;
  s.flags.switched = true;
  s.switchedAt = s.turn;
  s.oldBand = s.act;
  s.act = s.name;
  s.log.push({ t: when(s), text: `${s.oldBand}의 이름을 내려놓고 혼자가 되었다` });
}
function addSong(s, bonus = 0) {
  const help = s.members.reduce((n, m) => n + (traitOf(m.trait).write || 0), 0);
  const q = clamp(s.write * 0.62 + s.play * 0.14 + help + bonus + by(s, 'song', 0) + (has(s, 'studio') ? 3 : 0) + range(s, 0, 28), 5, 99);
  let title;
  do title = `${pick(s, TITLE_A)} ${pick(s, TITLE_B)}`; while (s.songs.some((x) => x.title === title) && s.songs.length < 60);
  const song = { title, q: Math.round(q), hit: false, t: when(s) };
  s.songs.push(song);
  return song;
}

/* ---------- 반년 진행 ---------- */
const over40 = (s) => Math.max(0, age(s) - 40);
const FADE = { body: 1.2, fans: 0.012 }; // 마흔부터의 내리막. 한 살마다 체력의 한계와 남는 팬이 이만큼 더 준다
const bodyMax = (s) => 100 - Math.max(0, age(s) - 35) * 1.4 - over40(s) * FADE.body; // 나이마다 체력이 찰 수 있는 끝
const snap = (s) => ({
  ...Object.fromEntries(STATS.map((k) => [k, s[k]])), core: s.core, fans: s.fans, subs: s.subs, buzz: s.buzz, money: s.money,
  rel: s.members.length ? s.members.reduce((n, m) => n + m.rel, 0) / s.members.length : null, route: s.route, n: s.members.length,
});
function diff(a, s) {
  const b = snap(s), out = [];
  for (const k of [...STATS, 'core', 'fans', 'subs', 'buzz', 'money', 'rel']) {
    if (k === 'core' && a.route !== b.route) continue;
    if (k === 'rel' && (a.n !== b.n || a.rel == null)) continue;
    const d = Math.round(b[k]) - Math.round(a[k]);
    if (d) out.push({ k, label: k === 'core' ? coreLabel(s) : LABEL[k], d });
  }
  return out;
}

export function sound(s) {
  const me = (s.play + s.stage) / 2;
  const crew = s.members.length ? s.members.reduce((n, m) => n + m.skill, 0) / s.members.length : me;
  return (s.route === 'band' ? me * 0.5 + crew * 0.5 + 8 : me) + s.core * 0.12;
}

// 유명해질수록 새 팬을 얻기 어렵다. 메이저에 있으면 그 벽이 훨씬 멀어진다.
const reach = (s) => (s.flags.major ? PACE.push / (1 + s.fans / PACE.major) : 1 / (1 + s.fans / PACE.reach)) * (1 + hype(s) * HYPE.grow);
/** 지금 몇 번이나 이어서 흥행했는가. 0~5 */
export const hype = (s) => s.hype || 0;
/** 이번 차례의 성적으로 흥행을 올리거나 내린다. 매진과 히트는 +1씩, 표를 못 채우면 −2, 아무 성과가 없으면 −1. 할당만 넘긴 공연은 그대로다.
    매진만으로는 3단계까지 오른다. 4, 5단계는 노래나 영상이 퍼져야 오르고, 매진만 해서는 한 단계씩 내려온다 */
function rate(s, r) {
  const l = r.live, old = hype(s), full = l && l.sold >= l.cap, hit = (r.song != null && s.songs[r.song].hit) || (r.video?.won && r.video.kind === 'short');
  const up = (hit ? 1 : 0) + (full && old < HYPE.full ? 1 : 0), miss = l && l.sold < l.quota ? 2 : up ? 0 : !l || old > HYPE.full ? 1 : 0;
  s.hype = clamp(old + up - miss, 0, HYPE.max);
  if (s.hype > old) r.lines.push(s.hype >= 3 ? `흥행 ${s.hype}단계. 객석 맨 뒤에 명함을 든 사람들이 서 있었다.` : `흥행 ${s.hype}단계. 다음 공연을 묻는 전화가 먼저 걸려 왔다.`);
  else if (s.hype < old) r.lines.push(s.hype ? `흥행이 ${s.hype}단계로 내려왔다.` : '흥행의 기세가 가라앉았다.');
}
const ROUTE_GAIN = { band: 1.12, solo: 0.9 }; // 두 길의 난이도를 맞추는 값

const crowd = (s, luck) => { // 공연에 올 사람 수. luck은 그날의 운(0.75~1.3)
  const friends = (age(s) < 19 ? 6 : 3) + s.members.length * 3;
  return Math.round(clamp((friends + s.fans * COME) * luck + s.buzz * 0.08, 1, venue(s).cap));
};
/** 지금 공연하면 팔릴 표의 [가장 적은 수, 가장 많은 수] */
export const forecast = (s) => [crowd(s, 0.75), crowd(s, 1.3)];

function doLive(s, r) {
  const v = venue(s), quota = norma(s), people = 1 + s.members.length;
  const best = bestSong(s);
  const q = sound(s) * 0.6 + (best ? best.q : 25) * 0.4;
  const sold = crowd(s, range(s, 0.75, 1.3));
  const each = sold < quota ? -(quota - sold) * v.price : (sold - quota) * v.price * 0.5;
  const mine = Math.round((each * 3) / people * (each > 0 ? by(s, 'pay') : 1) / 100) * 100;
  income(s, mine);
  const newFans = sold * PACE.live * Math.pow(q / 50, 1.6) * reach(s) * ROUTE_GAIN[s.route];
  s.fans += newFans;
  s.maxCrowd = Math.max(s.maxCrowd, sold);
  grow(s, 'stage', range(s, 2, 5));
  const size = VENUES.indexOf(v); // 공연장이 커질수록 준비도 부담도 크다
  s.body -= (7 + size * PACE.tire) * (has(s, 'van') ? 0.5 : 1);
  s.mental += (sold < quota ? -8 : 1) - size * PACE.nerve;
  s.core = clamp(s.core + (sold < quota ? -2 : 4), 0, 100);
  if (!s.flags.firstLive) { s.flags.firstLive = true; s.log.push({ t: when(s), text: `첫 라이브. 관객 ${sold}명` }); }
  if (sold >= v.cap && !s.flags['full' + v.cap]) { s.flags['full' + v.cap] = true; s.log.push({ t: when(s), text: `${v.name} 매진` }); }
  r.live = { venue: v.name, sold, quota, cap: v.cap, price: v.price, mine, people };
}

/* ---------- 채널 ---------- */
export const videoName = (s, kind) => (s.route === 'solo' && VIDEOS[kind].soloName) || VIDEOS[kind].name;
/** 목록에 보일 제목. 곡 이름을 나중에 바꿔도 따라 바뀐다 */
export const uploadTitle = (s, u) => (u.song != null ? `'${s.songs[u.song].title}' 뮤직비디오` : u.title);
/** 아직 뮤직비디오가 없는 가장 새 곡의 번호. 없으면 -1 */
const newSong = (s) => (s.songs.length && !s.songs[s.songs.length - 1].mv ? s.songs.length - 1 : -1);
/** 뮤직비디오 제작비. 이름이 알려질수록 크게 찍는다 */
export const mvCost = (s) => [120000, 250000, 500000, 1000000, 2000000, 3000000][VENUES.indexOf(venue(s))];
/** 지금 올릴 수 있는 것들. picks는 함께 고른 활동: 작곡을 골랐으면 그 새 곡으로 찍을 수 있다 */
export function videos(s, picks = []) {
  const word = (t) => t.replace('{core}', josa(coreLabel(s), '이')).replace('{bond}', s.route === 'band' ? '멤버와 가까워진다' : '나다움을 지킨다');
  return ['mv', 'cover', 'short', 'daily', 'stream'].map((id) => {
    const v = VIDEOS[id], off = id !== 'mv' ? '' : newSong(s) < 0 && !picks.includes('write') ? '새 곡이 있어야 찍을 수 있다' : s.money < mvCost(s) ? '통장이 모자라다' : '';
    return { id, name: videoName(s, id), gain: word(v.gain), lose: word(v.lose), odds: v.odds ? oddsWord(chance(s, v.odds)) : '', cost: id === 'mv' ? mvCost(s) : 0, again: again(s, id), off };
  });
}
/** 마지막에 올린 영상도 같은 종류인가. 1년 넘게 지났으면 다들 잊었고, 뮤직비디오는 곡이 달라서 괜찮다 */
const again = (s, kind) => {
  const last = s.uploads.at(-1);
  return kind !== 'mv' && last?.kind === kind && exactAge(s) - exactAge({ turn: last.turn }) <= 1;
};
/** turns만큼 지난 영상 가운데 가장 오래된 것. 생방송은 뺀다 */
const oldClip = (s, turns) => s.uploads.find((u) => u.kind !== 'stream' && s.turn - u.turn >= turns);
/** 묻혀 있던 영상이 다시 퍼진다. 늘어난 조회수를 돌려준다 */
function spread(s, u, times) {
  const n = Math.round(s.subs * times * 0.6 + u.views * times);
  u.views += n; s.views += n; u.now += n * 0.1;
  follow(s, n * 0.03);
  return n;
}
function addUpload(s, kind, views, song = null) {
  const v = VIDEOS[kind], used = s.uploads.map((u) => u.title), all = (s.route === 'solo' && v.soloTitle) || v.title || [];
  const left = all.filter((t) => !used.includes(t)), title = song != null ? null : pick(s, left.length ? left : all);
  const n = used.filter((t) => t === title || t?.startsWith(`${title} (`)).length;
  s.uploads.push({ kind, song, title: title && (n ? `${title} (${n + 1})` : title), t: when(s), turn: s.turn, views, now: views * v.tail });
  s.views += views;
}
/* 이름을 아는 구독자가 들어오는 조건. 이름과 말은 channel.js의 REGULARS에 있다 */
const MEET = {
  mom: (s) => s.uploads.length > 0,
  ear: (s) => s.uploads.length > 0 && s.log.some((x) => x.text === '이어폰을 나눠 끼던 친구가 떠났다'),
  front: (s) => s.flags.firstLive,
  old: (s) => s.subs >= 1000,
  chord: (s) => s.subs >= 10000,
  left: (s) => s.past.length > 0,
  trans: (s) => s.subs >= 100000,
};
function meetRegulars(s) {
  for (const id in MEET) if (!s.regulars.some((x) => x.id === id) && MEET[id](s)) {
    s.regulars.push({ id, name: id === 'left' ? s.past[0] : REGULARS[id].name, t: when(s), say: '', met: id === 'left' }); // met: 첫마디를 했는가
  }
}
/** 단골이 영상에 다는 댓글 하나. 새로 온 사람의 첫마디가 먼저다 */
function regularTalk(s) {
  const fresh = s.regulars.find((x) => !x.met);
  if (!fresh && (!s.regulars.length || rnd(s) > 0.75)) return null;
  const near = s.uploads.slice(-3).flatMap((u) => (u.says || []).map((c) => c.who)), free = s.regulars.filter((r) => !near.includes(r.name)); // '새 댓글'에 같은 이름이 두 번 나오지 않게
  if (!fresh && !free.length) return null;
  const x = fresh || pick(s, free), g = REGULARS[x.id], seen = s.uploads.flatMap((u) => (u.says || []).map((c) => c.text)), lines = g.lines.filter((t) => !seen.includes(t));
  const text = fresh ? g.join : pick(s, lines.length ? lines : g.lines);
  x.met = true; x.say = text;
  return { who: x.name, text };
}
/** 새 구독자를 더한다. 커질수록 더디게 는다 */
function follow(s, n) { s.subs += n / (1 + s.subs / TUBE.wall); }
/** 영상 하나를 올린다. 조회수가 구독자를 부르고, 화제성과 영상의 종류가 팬을 부른다 */
function upload(s, r, kind, k) {
  const v = VIDEOS[kind], won = v.odds ? rnd(s) * 100 < chance(s, v.odds) : null, w = won ? v.win : {};
  const help = s.members.reduce((n, m) => n + (traitOf(m.trait).promo || 0), 0), song = kind === 'mv' ? newSong(s) : null;
  heat(s, r, '올린 영상', ((9 + s.charm * 0.22 + help) * k * v.buzz + (w.buzz || 0)) * by(s, 'buzz'));
  const craft = (song != null ? s.songs[song].q : (s.charm + s.play) / 2) / 50;
  const views = Math.round(((TUBE.base + s.fans * TUBE.fans + s.subs * TUBE.subs) * (w.view || v.view) + (w.more || 0)) * craft * (1 + s.buzz / 100) * range(s, 0.7, 1.4) * k * by(s, 'view') * (has(s, 'camera') ? 1.1 : 1) * (again(s, kind) ? TUBE.again : 1));
  const before = s.subs;
  follow(s, 5 + views * (w.sub || v.sub));
  s.fans += ((s.buzz / 100) * (PACE.promo + s.fans * PACE.promoP * reach(s)) * (w.fan || v.fan) + s.subs * (v.turn || 0) * reach(s)) * ROUTE_GAIN[s.route];
  grow(s, 'charm', range(s, 1, 4));
  const { relAll, ...fx } = v.fx;
  apply(s, fx); if (relAll) apply(s, { relAll }); if (w.fx) apply(s, w.fx);
  if (song != null) { s.songs[song].mv = true; s.money -= mvCost(s); }
  const gift = w.gift ? Math.round((3000 + s.fans * 1.5) / (1 + s.members.length) / 100) * 100 : 0;
  income(s, gift);
  if (!s.uploads.length) s.log.push({ t: when(s), text: '채널에 첫 영상을 올렸다' });
  addUpload(s, kind, views, song);
  if (won && kind === 'short') s.log.push({ t: when(s), text: `15초짜리 영상이 퍼졌다. 조회 ${views.toLocaleString('ko-KR')}회` });
  meetRegulars(s);
  if (won != null) s.uploads.at(-1).won = won;
  const talk = chatter(s, r, regularTalk(s)).slice(0, 3);
  r.video = { at: s.uploads.length - 1, kind, views, subs: Math.round(s.subs - before), won, gift, talk };
  r.lines.push((won && v.winLine) || v.line);
}
/** 올려 둔 영상들은 다음 해에도 조금씩 재생된다. 광고 수익과 기념패도 여기서 센다 */
function runChannel(s, r) {
  const L = scale(s);
  let seen = r.video ? r.video.views : 0;
  for (const u of s.uploads) {
    if (u.turn === s.turn) continue;
    const n = Math.round(u.now * L);
    u.views += n; s.views += n; seen += n;
    u.now *= 0.8 ** L;
  }
  const old = s.uploads.filter((u) => u.kind !== 'stream' && s.turn - u.turn >= 6);
  if (old.length && rnd(s) < TUBE.revive) { // 묻혀 있던 영상이 다시 퍼진다
    const u = pick(s, old);
    seen += spread(s, u, range(s, 1, 2.5));
    r.lines.push(`${u.t}에 올린 영상이 갑자기 다시 퍼졌다. 그때의 댓글에 새 답글이 달린다.`);
    s.log.push({ t: when(s), text: `묻혀 있던 영상 '${uploadTitle(s, u).replaceAll("'", '')}', 다시 퍼졌다` });
  }
  s.subs *= TUBE.stay ** L;
  if (s.subs >= TUBE.adFrom) {
    const ad = Math.round(seen * TUBE.ad / (1 + s.members.length) / 100) * 100;
    income(s, ad);
    if (!s.flags.ads) { s.flags.ads = true; r.lines.push('구독자가 천 명을 넘었다. 이제 영상에 광고가 붙는다.'); }
    if (ad >= 1000) r.ad = { views: seen, money: ad };
  }
  for (const p of PLAQUES) if (s.subs >= p.need && !s.flags[`plaque${p.need}`]) {
    s.flags[`plaque${p.need}`] = true;
    r.lines.push(`구독자 ${p.name} 명. 기념패가 도착했다. 상자를 열기 전에 다들 손부터 씻었다.`.replace('다들 ', s.route === 'solo' ? '' : '다들 '));
    s.log.push({ t: when(s), text: `채널 구독자 ${p.name} 명` });
  }
}

/* ---------- 댓글과 여론. 글은 comments.js에 있다 ---------- */
/** 요즘 여론. 위에 있을수록 먼저다. 보여 주기만 하고 능력치는 바꾸지 않는다 */
export function voice(s, r = s.report) {
  const last = s.uploads.at(-1), gap = last ? s.turn - last.turn : 0, l = r?.live, lately = (k) => s.uploads.slice(-4).filter((u) => u.kind === k).length >= 3;
  const key = !last ? 'none'
    : gap <= 1 && last.won === false && last.kind === 'stream' ? 'slip'
    : gap <= 1 && last.won && last.kind === 'short' ? 'viral'
    : r?.song != null && s.songs[r.song]?.hit ? 'hit'
    : gap > 1 && l && l.sold >= l.cap ? 'full' : gap > 1 && l && l.sold < l.quota ? 'unsold'
    : gap > 1 && exactAge(s) - exactAge({ turn: last.turn }) > 1 ? 'away'
    : lately('cover') ? 'covers' : lately('short') ? 'shorts'
    : l && l.sold >= l.cap ? 'full' : l && l.sold < l.quota ? 'unsold'
    : s.subs < 300 || last.kind === 'first' ? 'small'
    : age(s) >= 42 && s.turn % 2 ? 'late' : last.kind;
  const { line, mood } = VOICE[key], t = { rng: s.seed ^ (s.turn * 7919) };
  if (!mood) return { key, line };
  const good = Math.round(mood[0] + range(t, -4, 4)), ask = Math.round(mood[1] + range(t, -3, 3));
  return { key, line, good, ask, bad: 100 - good - ask };
}
/** 방금 올린 영상에 댓글을 단다. 운은 영상마다 따로 정해서 게임의 운(s.rng)을 건드리지 않는다. known은 단골의 한마디 */
function chatter(s, r, known) {
  const at = s.uploads.length - 1, u = s.uploads[at], prev = s.uploads[at - 1], v = voice(s, r), kind = TALK[u.kind];
  const t = { rng: s.seed ^ ((at + 1) * 104729) }, before = s.uploads.slice(0, at).flatMap((x) => x.says || []);
  const told = new Set(before.map((c) => c.text)), near = new Set(s.uploads.slice(-3, -1).flatMap((x) => (x.says || []).map((c) => c.text))), names = new Set(before.slice(-90).map((c) => c.who)), out = [];
  const add = (pool = [], again) => { // 이 판에서 아직 나오지 않은 글만 고른다. 다 나왔고 채울 글도 없을 때만 다시 쓴다
    const ok = pool.filter((x) => (x[0] !== '@' || s.route === 'band') && !out.includes(x.replace('@', '')) && !near.has(x.replace('@', ''))).map((x) => x.replace('@', '')), left = ok.filter((x) => !told.has(x));
    if (left.length || (again && ok.length)) out.push(pick(t, left.length ? left : ok));
  };
  const size = Math.min(6, 2 + Math.floor(u.views / 40)) - (known ? 1 : 0), title = BY_TITLE[u.title?.replace(/ \(\d+\)$/, '')];
  if (v.key === 'slip') for (let i = 0; i < 4; i++) add(kind.lose);
  if (v.key === 'viral') for (let i = 0; i < 3; i++) add(kind.win);
  add(title);
  add(prev && exactAge(s) - exactAge({ turn: prev.turn }) > 1 ? NOW.back : NOW[v.key]);
  if (size >= 5) add(title);
  if (rnd(t) < 0.6) add(age(s) >= 42 ? ANY.late : s.subs >= 100000 ? ANY.big : s.subs < 1000 ? ANY.small : []);
  for (let i = 0; i < 40 && out.length < size; i++) {
    const p = rnd(t) * 100, tone = p < v.good ? 'good' : p < v.good + v.ask ? 'ask' : 'bad';
    add(rnd(t) < 0.65 ? kind[tone] : ANY[tone], i > 20);
  }
  const who = sample(t, HANDLES.filter((x) => !names.has(x)), size);
  const says = sample(t, out.slice(0, size), size).map((text, i) => ({ who: who[i], text }));
  if (known) says.splice(Math.floor(rnd(t) * 3), 0, known);
  let like = u.views * 0.025 * range(t, 0.7, 1.3);
  for (const c of says) { c.like = Math.round(like); like *= range(t, 0.5, 0.9); }
  return (u.says = says);
}
/** 댓글이 생기기 전의 저장. 올려 둔 영상에 댓글을 달아 주고, 단골이 마지막에 한 말도 끼워 넣는다 */
function oldSays(s) {
  if (s.uploads.every((u) => u.says)) return;
  s.uploads.forEach((u, i) => { if (!u.says) chatter({ ...s, uploads: s.uploads.slice(0, i + 1), turn: u.turn }, {}); });
  s.regulars.filter((x) => x.say).forEach((x, i) => {
    const u = s.uploads.at(-1 - i);
    if (u && !u.says.some((c) => c.who === x.name)) u.says[1] = { who: x.name, text: x.say, like: u.says[1].like };
  });
}
/** '새 댓글'에 먼저 보이는 개수. 최근 영상 셋에서 셋, 둘, 하나씩이고 영상마다 하나는 남겨 둔다 */
export const shown = (s, at) => Math.max(0, Math.min(3 - (s.uploads.length - 1 - at), s.uploads[at].says.length - 1));
export const talkCount = (u) => Math.max(u.says.length, Math.round(u.views * 0.005));

/* ---------- 화제 ---------- */
/** 화제를 움직이고, 왜 움직였는지 적어 둔다 */
function heat(s, r, why, d) {
  const old = s.buzz;
  s.buzz = clamp(s.buzz + d, 0, 100);
  if (s.buzz !== old) r.heat[why] = (r.heat[why] || 0) + s.buzz - old;
}
/** 결과 화면에 적을 목록. 나머지는 모두 시간이 지나 식은 양이라, 다 더하면 화제 막대의 변화와 꼭 맞는다 */
function heatList(why, total) {
  const list = Object.entries(why).map(([label, d]) => ({ label, d: Math.round(d) })).filter((x) => x.d);
  const cool = total - list.reduce((n, x) => n + x.d, 0);
  if (cool > 0 && list.length) list[0].d += cool; // 반올림하다 남은 1
  else if (cool < 0) list.push({ label: '시간이 지나 식음', d: cool });
  return list.filter((x) => x.d);
}

/* ---------- 소곤 ---------- */
/** 이번 차례에 사람들이 말할 만한 일들. 앞에 있을수록 큰일이다 */
function topics(s, r) {
  const l = r.live, out = [];
  if (r.song != null && s.songs[r.song].hit) out.push('hit');
  if (r.video?.won && r.video.kind === 'short') out.push('viral');
  if (r.video?.won === false && r.video.kind === 'stream') out.push('slip');
  if (l) out.push(l.sold >= l.cap ? 'full' : l.sold < l.quota ? 'unsold' : 'live');
  if (r.song != null && !out.includes('hit')) out.push('song');
  if (!out.length) out.push(r.picks.includes('rest') ? 'rest' : 'quiet');
  return out;
}
/** 타임라인 글 세 개를 고르고 화제성을 움직인다. 이름을 아는 구독자가 있으면 가끔 한마디 한다 */
function whisper(s, r) {
  const about = topics(s, r), handles = sample(s, HANDLES, 3);
  const fresh = (list) => { const ok = list.filter((t) => s.route === 'band' || t[0] !== '@'), left = ok.filter((t) => !s.told.includes(t)); return left.length ? pick(s, left) : ok.sort((a, b) => s.told.lastIndexOf(a) - s.told.lastIndexOf(b))[0]; }; // 다 나왔으면 가장 오래전에 나온 글
  const posts = [SAY[about[0]].posts, SAY[about[1] || about[0]].posts, CHAT[age(s) >= 42 && rnd(s) < 0.5 ? 'late' : s.fans >= 20000 ? 'big' : 'small']].map((list, i) => {
    const text = fresh(list);
    s.told = [...s.told, text].slice(-60); // 최근에 나온 글은 다시 나오지 않게 기억한다
    return { who: handles[i], text: fill(s, text.replace('@', '')), like: Math.round((2 + s.fans * 0.012) * range(s, 0.4, 1.6)) };
  });
  const isNew = s.regulars.find((x) => !x.met && x.id !== 'mom'), able = s.regulars.filter((x) => x.met && REGULARS[x.id].on?.[about[0]]);
  const x = isNew || (able.length && rnd(s) < 0.45 ? pick(s, able) : null);
  if (x) {
    x.say = isNew ? REGULARS[x.id].join : REGULARS[x.id].on[about[0]]; x.met = true;
    posts[2] = { who: x.name, text: x.say, like: posts[2].like, known: true, fresh: !!isNew };
  }
  for (const k of about) heat(s, r, SAY[k].why, SAY[k].buzz);
  r.posts = posts;
}

/* ---------- 가게. 물건은 shop.js에 있다 ---------- */
const has = (s, id) => !!s.gear?.includes(id);
const lessonPrice = (s, x) => x.price * scale(s);
/** 하나를 산 셈 치고 스탯을 올린다. 레슨은 재능의 한계에 막히고, 장비는 한계까지 함께 올린다 */
function gain(s, x, gear) {
  for (const [k, v] of Object.entries(x.fx)) {
    if (gear && s.cap[k]) { s.cap[k] = Math.min(100, s.cap[k] + v); s[k] = clamp(s[k] + v, 0, 100); } else grow(s, k, v);
  }
  s.body = Math.min(s.body, Math.max(bodyMax(s), 0));
}
/** 가게에 놓인 것들. up은 지금 사면 실제로 오르는 양, off는 살 수 없는 까닭 */
export function shop(s) {
  const show = (x, gear) => {
    const t = { ...s, cap: { ...s.cap } }, price = gear ? x.price : lessonPrice(s, x);
    gain(t, x, gear);
    const up = Object.keys(x.fx).map((k) => ({ label: LABEL[k], d: Math.round(t[k]) - Math.round(s[k]) })), own = gear && has(s, x.id);
    const off = own ? '' : !gear && s.lesson === s.turn ? '이번에는 이미 배웠다' : s.money < price ? `${(Math.ceil(price - s.money)).toLocaleString('ko-KR')}엔 모자라다` : !gear && up.every((u) => u.d <= 0) ? '지금은 더 오르지 않는다' : '';
    return { id: x.id, name: x.name, price, up, more: x.more || '', own, off };
  };
  return { lessons: LESSONS.map((x) => show(x, false)), gear: GEAR.map((x) => show(x, true)) };
}
/** 산다. 산 뒤에 보일 한 줄을 돌려준다. 살 수 없으면 아무 일도 일어나지 않는다 */
export function buy(s, kind, id) {
  const gear = kind === 'gear', x = (gear ? GEAR : LESSONS).find((v) => v.id === id), item = shop(s)[kind].find((v) => v.id === id);
  if (s.phase !== 'act' || item.off || item.own) return '';
  s.money -= item.price;
  gain(s, x, gear);
  if (gear) (s.gear ||= []).push(id); else s.lesson = s.turn;
  if (x.log) s.log.push({ t: when(s), text: x.log });
  return x.text;
}

/** picks는 고른 활동 두 개, kind는 채널을 골랐을 때 올릴 영상 */
export function act(s, picks, kind) {
  picks = [...picks].sort((a, b) => (a === 'promo') - (b === 'promo')); // 영상은 마지막에. 방금 만든 곡으로도 뮤직비디오를 찍을 수 있다
  const before = snap(s), r = { when: when(s), lines: [], live: null, song: null, picks, heat: {} };
  const tired = s.body < 22;
  const k = tired ? 0.5 : 1;
  if (tired) r.lines.push('몸이 무거웠다. 무엇을 해도 절반밖에 되지 않았다.');
  for (const a of picks) {
    if (a === 'practice') {
      const p = k * by(s, 'practice'); grow(s, 'play', range(s, 4, 8) * p); grow(s, 'stage', range(s, 1, 3) * p);
      s.members.forEach((m) => { m.skill = clamp(m.skill + range(s, 1, 3) + (traitOf(m.trait).grow || 0), 0, 95); });
      s.core = clamp(s.core + 2, 0, 100); s.body -= 4;
      r.lines.push(s.route === 'band' ? '같은 네 마디를 백 번 맞췄다. 백한 번째에 처음으로 웃었다.' : '벽을 보고 연습했다. 벽은 박수도 야유도 하지 않는다.');
    } else if (a === 'write') {
      grow(s, 'write', range(s, 3, 7) * k);
      const song = addSong(s, tired ? -10 : 0);
      s.fans += Math.pow(song.q / 50, 3) * (PACE.song + s.fans * PACE.songP * reach(s)) * ROUTE_GAIN[s.route];
      const p = Math.max(0, song.q - 60) / 420 + s.buzz / 2600;
      if (rnd(s) < p) {
        song.hit = true; s.fans += PACE.hit + s.fans * PACE.hitP * reach(s); heat(s, r, SAY.hit.why, 40);
        s.log.push({ t: when(s), text: `'${song.title}', 갑자기 퍼지기 시작했다` });
      } else if (s.songs.length === 1) s.log.push({ t: when(s), text: '첫 곡을 세상에 내놓았다' });
      if (s.route === 'band') s.members.forEach((m) => { m.rel = clamp(m.rel - 1, 0, 100); });
      s.mental -= 7; r.song = s.songs.length - 1;
    } else if (a === 'live') doLive(s, r);
    else if (a === 'promo') {
      upload(s, r, videos(s, picks).some((v) => v.id === kind && (!v.off || (v.id === 'mv' && newSong(s) >= 0))) ? kind : 'daily', k);
    } else if (a === 'work') {
      const pay = (age(s) < 19 ? 90000 : 330000) * scale(s) * by(s, 'pay');
      income(s, pay); s.body -= 9; s.mental -= 5;
      r.lines.push(`${age(s) < 27 ? '편의점 야간 근무' : '낮에는 다른 일을 했다'}. ${pay.toLocaleString('ko-KR')}엔을 벌었다.`);
    } else if (a === 'rest') {
      const deep = by(s, 'rest') * (has(s, 'bed') ? 1.2 : 1);
      s.body += 26 * deep; s.mental += 20 * deep * by(s, 'calm'); s.core = clamp(s.core + 5, 0, 100);
      s.members.forEach((m) => { m.rel = clamp(m.rel + 4, 0, 100); });
      r.lines.push(s.route === 'band' ? '악기 없이 만난 날이 있었다. 다들 의외로 할 말이 많았다.' : '아무것도 올리지 않은 채 몇 주를 보냈다. 세상은 멀쩡했다.');
    }
  }
  follow(s, Math.max(0, s.fans - before.fans) * TUBE.follow); // 노래와 공연으로 생긴 팬도 채널을 찾아온다
  runChannel(s, r);
  rate(s, r);
  // 살아 있는 것만으로 드는 것들
  const L = scale(s), f = s.flags;
  if (age(s) >= 19) s.money -= (age(s) < 26 ? 120000 : 170000) * L; // 반년 생활비. 자리를 잡기 전에는 적게 쓴다
  const royalty = s.songs.length ? s.fans * PACE.royalty * L * (s.route === 'band' ? 0.6 : 1) * (f.major ? 0.7 : 1) : 0;
  const side = ((f.teach ? 110000 : 0) + (f.owner ? 90000 : 0) + (f.producer && picks.includes('write') ? 260000 : 0)) * L;
  const passive = Math.round((royalty + side) / 100) * 100;
  income(s, passive);
  if (passive >= 10000) r.lines.push(`${side ? '노래와 다른 일로' : '노래에서'} ${passive.toLocaleString('ko-KR')}엔이 들어왔다.`);
  s.body = clamp(s.body + 5, 0, bodyMax(s)); s.mental = clamp(s.mental + (has(s, 'house') ? 3 : 0), 0, 100);
  s.core = clamp(s.core - (s.route === 'band' ? 5 : 4), 0, 100);
  s.members.forEach((m) => { m.rel = clamp(m.rel - 2, 0, 100); });
  temper(s, before);
  s.buzz *= by(s, 'cool', 0.62); s.fans *= (age(s) < 35 ? 0.95 : 0.9) - over40(s) * FADE.fans - (s.fans > 20000 ? HYPE.cold * Math.max(0, HYPE.full - hype(s)) : 0); // 유행은 세대를 따라 멀어진다
  s.peak = Math.max(s.peak || 0, s.fans);
  meetRegulars(s);
  whisper(s, r);
  r.diff = diff(before, s); r.heat = heatList(r.heat, Math.round(s.buzz) - Math.round(before.buzz));
  s.report = r;
  s.turn += 1;
  s.phase = 'report';
  queueEvents(s);
}
/** 고르기 전에 결과를 가늠한다. 복사본으로 여러 번 살아 보고 평균을 낸다. 진짜 s는 바뀌지 않는다 */
export function preview(s, picks, kind, times = 12) {
  const text = JSON.stringify({ ...s, fork: null, log: [], report: null }), sum = Object.fromEntries([...STATS, 'core', 'buzz', 'money', 'fans', 'subs'].map((k) => [k, 0]));
  for (let i = 0; i < times; i++) {
    const copy = JSON.parse(text);
    copy.rng = (s.rng + (i + 1) * 7919) | 0; // 운은 매번 다르게. 진짜 결과를 미리 알려 주지 않는다
    act(copy, picks, kind);
    for (const k in sum) sum[k] += copy[k] / times;
  }
  return sum;
}
/* ---------- 사건 ---------- */
const CMP = { '>=': (a, b) => a >= b, '<': (a, b) => a < b };
function fits(s, e) {
  if (e.route && e.route !== s.route) return false;
  if (e.age && (age(s) < e.age[0] || age(s) > e.age[1])) return false;
  if (e.flag && !s.flags[e.flag]) return false;
  if (e.years) { const y = exactAge(s) - exactAge({ turn: s.switchedAt || 0 }); if (y < e.years[0] || y > e.years[1]) return false; } // 지금 이름으로 활동한 햇수
  if (e.after && !s.seen.includes(e.after)) return false; // 어린 시절에 그 장면을 지나온 사람에게만
  if (e.songs && s.songs.length < e.songs) return false;
  if (e.video && !oldClip(s, e.video)) return false;
  if (e.crew && s.members.length < e.crew) return false;
  if (e.crewMax && s.members.length > e.crewMax) return false;
  const less = 1 - hype(s) * (HYPE[e.early] || 0); // 흥행하는 사람에게는 팬이 덜 모였어도 큰 제안이 온다
  return (e.when || []).every(([k, op, v]) => CMP[op](s[k], k === 'fans' ? v * less : v));
}
function turning(s) {
  const t = TURNING;
  const once = (e) => !s.seen.includes(e.id) && fits(s, e);
  if (s.turn >= 6 && once(t.graduation)) return t.graduation; // 졸업은 어떤 위기와 겹쳐도 반드시 온다
  if (s.route === 'band' && s.core <= 6) return t.breakup;
  if (s.route === 'solo' && s.core <= 6) return t.lostself;
  if (s.mental <= 5) return s.burnouts ? t.burnout2 : t.burnout;
  if (s.money < -250000 * scale(s)) return s.seen.includes('broke') ? t.broke2 : t.broke; // 악기는 한 번만 팔 수 있다
  const low = s.members.find((m) => m.rel < 14);
  if (low) { s.target = low.name; return t.leaving; }
  if (once(t.dome)) return t.dome;
  if (once(t.stadium)) return t.stadium;
  if (once(t.round)) return t.round;
  if (s.turn >= 24 && once(t.thirty)) return t.thirty;
  if (s.turn >= 34 && once(t.forty)) return t.forty;
  if (s.turn >= 39 && once(t.fifty)) return t.fifty;
  if (!s.flags.major && once(t.major)) return t.major;
  if (once(t.ten)) return t.ten;
  if (s.turn - (s.switchedAt ?? -9) < 4) return null; // 길을 바꾼 뒤 2년은 그 길을 살아 본다
  return [t.tosolo, t.toband].find(once) || null;
}
function queueEvents(s) {
  s.target = null;
  const big = turning(s);
  if (big && big !== TURNING.fifty) s.signalAt = s.turn; // 큰일이 있는 해에는 은퇴 신호가 겹치지 않는다
  if (big) { s.queue = [{ id: big.id, big: true, target: s.target }]; return; }
  const pool = EVENTS.filter((e) => !s.seen.includes(e.id) && fits(s, e));
  s.queue = pool.length ? [{ id: pick(s, pool).id, target: null }] : [];
}
const findEvent = (id) => SHOW_SCENES.find((e) => e.id === id) || EVENTS.find((e) => e.id === id) || SIGNALS.find((e) => e.id === id) || Object.values(TURNING).find((e) => e.id === id);
export const chance = (s, o) => clamp(o.base + s[o.stat] * 0.7 + by(s, 'odds', 0), 5, 95);
const oddsWord = (p) => (p >= 75 ? '해볼 만하다' : p >= 50 ? '반반이다' : p >= 30 ? '위험하다' : '무모하다');

/** 마지막 공연과 예순의 장면에 이름을 아는 구독자가 나온다 */
function knownFaces(s, id) {
  const has = (k) => s.regulars.find((x) => x.id === k), left = has('left');
  if (id === 'r_sixty' && has('chord')) return " 창틀에 놓인 공책 표지에 '두번째코드'라고 적혀 있다.";
  if (id !== 'r_show') return '';
  const names = ['front', 'ear', 'old', 'chord', 'trans', 'mom'].filter(has).slice(0, 3).map((k) => `'${REGULARS[k].name}'`);
  return (names.length ? ` 객석 어딘가에 ${names.join(', ')}도 앉아 있다.` : '') + (left ? ` 맨 뒷줄에 ${josa(left.name, '이')} 서 있다.` : '');
}

/** 선택지 밑에 적을 것. 무엇이 오르고 내리는지 [이름, 값]으로 준다. 도박이면 성공과 실패를 따로 준다 */
const HINT = { fansP: 'fans', subsP: 'subs', clip: 'subs', moneyL: 'money', lent: 'money', relAll: 'rel' };
function hint(s, c) {
  const list = (fx = {}) => Object.entries(fx).filter(([k, v]) => typeof v === 'number' && k !== 'last')
    .map(([k, v]) => { const n = HINT[k] || k; return { label: n === 'core' ? coreLabel(s) : n === 'song' ? '새 곡' : n === 'buzz' ? '화제' : n === 'crowd' ? '객석' : LABEL[n], d: v }; });
  return c.odds ? { win: list(c.win.fx), lose: list(c.lose.fx) } : { sure: list(c.fx) };
}
/** 공연을 시작하기 전, 할지 말지 묻고 있는가. ask가 있는 사건은 이 물음이 먼저 나온다 */
const asking = (s) => { const q = s.queue[0]; return (!q.asked && findEvent(q.id).ask) || null; };
/** 사건의 그림. 묻는 동안과 거절한 뒤에는 무대가 아닌 곳이 보인다 */
export const eventPic = (s) => {
  const q = s.queue[0], a = q && !q.asked && findEvent(q.id).ask;
  if (!a) return q ? q.id : '';
  return s.phase !== 'outcome' ? a.at : a.no.at || (a.at === 'ask' ? 'askroom' : a.at);
};
export function currentEvent(s) {
  const q = s.queue[0], e = findEvent(q.id), a = asking(s);
  if (a) return {
    id: e.id, ask: true, big: !!q.big, tag: e.tag || '공연 제안', title: fill(s, a.title), text: fill(s, a.text),
    choices: [{ label: fill(s, a.yes), odds: null, hint: { sure: [] } }, { label: fill(s, a.no.label), odds: null, hint: hint(s, a.no) }],
  };
  return {
    id: e.id, big: !!q.big, tag: onStage(s) ? SHOWS[s.show.kind].name : q.sign ? '은퇴의 신호' : e.tag || '인생의 갈림길', note: e.note, title: fill(s, e.title), text: fill(s, e.text) + knownFaces(s, e.id),
    choices: e.choices.map((c) => ({ label: fill(s, c.label), odds: c.odds ? oddsWord(chance(s, c.odds)) : null, hint: hint(s, c) })),
  };
}
export function next(s) {
  if (s.ending) { s.phase = 'over'; return; }
  if (s.phase === 'outcome') {
    s.queue.shift();
    s.target = null;
    // 사건의 결과로 무너졌다면 곧바로 전환점이 온다
    if (!s.queue.length && !s.outcome.big) { const b = turning(s); if (b) { s.queue = [{ id: b.id, big: true, target: s.target }]; s.signalAt = s.turn; } }
  }
  if (!s.queue.length && !s.retired) {
    if (s.turn >= LAST_TURN) s.queue = [{ id: 'r_page', big: true }];
    else if (s.turn >= SIGNAL_TURN && s.signalAt !== s.turn) {
      const id = signal(s);
      s.signalAt = s.turn;
      if (id) s.queue = [{ id, big: true, sign: true }];
    }
  }
  if (s.queue.length) {
    const q = s.queue[0];
    if (q.turn) s.turn = q.turn; // 은퇴 뒤에는 시간이 성큼 지나간다
    if (q.target) s.target = q.target;
    else if (s.members.length) s.target = pick(s, s.members).name;
    s.phase = 'event';
    return;
  }
  if (s.retired) { end(s, null); s.phase = 'over'; return; }
  s.phase = 'act';
}
export function choose(s, i) {
  const q = s.queue[0], e = findEvent(q.id), a = asking(s);
  if (a && i === 0) { q.asked = true; return; } // 하기로 했으면 곧바로 본 장면이 이어진다
  const c = a ? a.no : e.choices[i], before = snap(s);
  if (!s.seen.includes(e.id)) s.seen.push(e.id);
  let res = c, won = null;
  if (c.odds) { won = rnd(s) * 100 < chance(s, c.odds); res = won ? c.win : c.lose; }
  const text = fill(s, res.text); // 효과로 이름이 바뀌기 전에 문장을 만든다
  if (e.id === 'burnout') s.burnouts += 1;
  apply(s, won === false ? worse(s, res.fx) : res.fx);
  const show = onStage(s) && !s.queue[1]?.id.startsWith('x_') ? closeShow(s) : null;
  temper(s, before);
  follow(s, Math.max(0, s.fans - before.fans) * TUBE.follow);
  s.peak = Math.max(s.peak || 0, s.fans);
  if (res.log) s.log.push({ t: when(s), text: fill(s, res.log) });
  s.outcome = { title: fill(s, e.title), label: fill(s, c.label), text, won, big: !!q.big, show, diff: diff(before, s) };
  s.phase = 'outcome';
}

/* ---------- 결말 ---------- */
export const ENDINGS = {
  dome: { name: '돔에 선 사람', line: '표 스무 장을 못 팔던 사람이, 표 오만 장을 팔았다.' },
  era: { name: '한 시대의 목소리', line: '그 시절을 떠올리면 배경에 늘 이 노래가 흐른다.' },
  reunion: { name: '다시 모인 사람들', line: '헤어진 시간은 길었다. 첫 음은 그대로였다.' },
  owner: { name: '노르마 없는 가게', line: '오늘도 누군가의 첫 공연이다. 관객은 세 명, 사장까지 네 명.' },
  longrun: { name: '오래 노래한 사람', line: '정상에 선 적은 없다. 그래도 끝까지 줄을 서서 표를 사는 사람들이 있었다.' },
  teacher: { name: '의자 높이를 맞춰 주는 사람', line: '가르친 아이들 중 하나가, 어느 날 TV에 나왔다.' },
  indie: { name: '인디의 이름', line: '아무도 만들어 주지 않은 자리를 직접 만들었다.' },
  screen: { name: '화면 속의 사람', line: '수십만 명이 얼굴을 안다. 눈이 마주친 사람은 그보다 훨씬 적다.' },
  onehit: { name: '그 노래 부른 사람', line: '이름은 몰라도 후렴은 다들 안다.' },
  house: { name: '라이브하우스의 얼굴', line: '이 동네에서 음악 좀 듣는다면 한 번은 봤을 이름.' },
  writer: { name: '이름이 작게 적히는 사람', line: '무대에서는 내려왔지만, 노래는 다른 사람의 목소리로 계속 나온다.' },
  weekend: { name: '토요일의 밴드', line: '월요일이면 회사에 간다. 토요일이면 전부 모인다.' },
  uploader: { name: '새벽의 업로더', line: '재생수 214회. 그중 누군가는 그 노래로 하루를 버텼다.' },
  adult: { name: '보통의 어른', line: '이사할 때마다 기타를 버리지 못한다.' },
  quit: { name: '여기까지', line: '그만두는 데에도 용기가 필요했다.' },
};
const FACE = 300000; // 화면 속의 사람: 팬은 적은데 구독자가 이만큼이다
function end(s, id) {
  if (s.ending) return;
  if (!id) {
    // 이룬 성과를 먼저 보고, 그다음 은퇴 뒤에 고른 삶, 마지막으로 남은 것을 본다
    const f = s.flags, peak = s.peak || 0, hit = s.songs.some((x) => x.hit);
    if (f.dome) id = 'dome';
    else if (peak >= 130000) id = 'era';
    else if (f.reunion) id = 'reunion';
    else if (f.major && peak >= 16000) id = 'longrun';
    else if (peak >= 20000) id = 'indie';
    else if (s.subs >= FACE) id = 'screen'; // 여기까지 왔으면 전성기 팬은 2만 명이 안 된다
    else if (hit && s.fans < peak * 0.75) id = 'onehit';
    else if (f.producer && s.write >= 60) id = 'writer';
    else if (f.owner) id = 'owner';
    else if (f.teach || f.teach2) id = 'teacher';
    else if (peak >= 6000) id = 'house';
    else if (s.how === 'hiatus') id = 'weekend';
    else if (s.route === 'band' || (!hit && peak < 3500)) id = 'adult';
    else id = 'uploader';
  }
  // 둘째 문장: 끝까지 섰는가, 전성기에 떠났는가, 아니면 헤어진 방식
  const how = id === 'quit' ? '' : HOW[s.flags.till58 ? 'till58' : s.prime ? 'prime' : s.how] || '';
  s.ending = { id, age: age(s), ...ENDINGS[id], how };
  if (id === 'dome' && s.flags.stadium) s.ending.line = '표 스무 장을 못 팔던 사람이, 지붕 없는 곳에서 칠만 명과 노래했다.';
  if (id === 'screen' && s.subs >= 1000000) s.ending.line = s.ending.line.replace('수십만', '백만');
  if (id === 'uploader') s.ending.line = s.views >= 1 ? `재생수 모두 합쳐 ${Math.round(s.views).toLocaleString('ko-KR')}회. 그중 누군가는 그 노래로 하루를 버텼다.` : '올리지 못한 노래가 아직 컴퓨터에 있다. 하드디스크만 전부 들었다.';
  s.log.push({ t: when(s), text: ENDINGS[id].name });
}

/* ---------- 자동 플레이: 밸런스 검사와 "가지 않은 길" ---------- */
/** smart: true 돈과 체력을 챙긴다, false 아무렇게나, 'video' 챙기면서 틈마다 짧은 영상과 커버를 올린다 */
export function autoStep(s, smart = true) {
  if (['birth', 'childout', 'youth'].includes(s.phase)) return nextChild(s);
  if (s.phase === 'child') return chooseChild(s, Math.floor(rnd(s) * childScene(s).choices.length));
  if (s.phase === 'crossroad') return takeRoad(s, rnd(s) < 0.5 ? 'band' : 'solo');
  if (s.phase === 'form') return s.route === 'band' ? formBand(s, '', s.inst || pick(s, PARTS), [0, 1]) : formSolo(s, '', Math.floor(rnd(s) * 3));
  if (s.phase === 'act') {
    const video = (p) => pick(s, videos(s, p).filter((v) => !v.off && (!smart || !v.cost || s.money > v.cost * 2))).id;
    if (!smart) { const { lessons, gear } = shop(s), any = pick(s, [['lessons', pick(s, lessons)], ['gear', pick(s, gear)]]); buy(s, any[0], any[1].id); const p = sample(s, Object.keys(ACTIONS), 2); return act(s, p, video(p)); }
    const want = [], room = s.money - 200000 * scale(s), left = shop(s), can = (l) => l.filter((x) => !x.off && !x.own && x.price < room); // 생활비를 남기고 산다
    const gear = can(left.gear).pop(), lesson = can(left.lessons).sort((a, b) => s[a.id] - s[b.id])[0];
    if (gear) buy(s, 'gear', gear.id);
    else if (lesson) buy(s, 'lessons', lesson.id);
    if (s.body < 30 || s.mental < 25 || s.core < 22) want.push('rest');
    if (s.money < 120000 * scale(s)) want.push('work');
    if (smart === 'video') want.push('promo', pick(s, ['practice', 'write', 'live', 'rest']));
    want.push(...sample(s, ['practice', 'write', 'live', 'promo', 'write', 'live'], 6));
    const two = [...new Set(want)].slice(0, 2);
    return act(s, two, smart === 'video' ? (s.uploads.at(-1)?.kind === 'short' ? 'cover' : 'short') : video(two));
  }
  if (s.phase === 'event') {
    const now = currentEvent(s), n = now.choices.length;
    if (now.ask && smart) return choose(s, 0);
    if (smart && s.queue[0].sign) { // 몸과 팬이 줄어든 만큼 은퇴에 마음이 기운다
      const tired = clamp((78 - s.body) / 70, 0, 1) * 0.5 + clamp(1 - s.fans / s.peak, 0, 1) * 0.5;
      return choose(s, rnd(s) < 0.05 + tired ? n - 1 : Math.floor(rnd(s) * (n - 1)));
    }
    return choose(s, Math.floor(rnd(s) * n));
  }
  return next(s);
}
export function otherRoad(s) {
  const o = JSON.parse(s.fork);
  const first = s.firstRoute || s.route;
  takeRoad(o, first === 'band' ? 'solo' : 'band');
  let guard = 500;
  while (o.phase !== 'over' && guard--) autoStep(o);
  return { route: first === 'band' ? 'solo' : 'band', ending: o.ending, maxCrowd: o.maxCrowd, fans: Math.round(o.fans), songs: o.songs.length };
}
