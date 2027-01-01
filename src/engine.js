// 게임 규칙. 화면(DOM)을 전혀 모르므로 Node에서도 그대로 돌아간다.
// 상태는 모두 JSON으로 저장 가능한 값이고, 난수도 상태 안의 시드로 굴린다.
import { EVENTS, TURNING, HOMES, NATURES, CHILDHOOD, SIGNALS, LAST_SHOW, HOW } from './events.js';
import { voiceOf, quiet, singerName, wayOf, ours, VOCA_LINE, SAME, SELF_ONLY, VOCAL, LAST_TEXTS } from './voca.js';
import { SHOWS, SHOW_SCENES, SHOW_MIDDLE, NIGHTS } from './shows.js';
import { LESSONS, GEAR, SPLURGE } from './shop.js';
import { WORLD } from './world.js';
import { VIDEOS, MV, MV_SPREAD, PLAQUES, REGULARS } from './channel.js';
import { BY_TITLE, TALK, ANY, NOW, VOICE } from './comments.js';
import { SAY, CHAT, HANDLES, STARS } from './sns.js';

import { SPARKS as TEEN_SPARKS } from './sparks.js';
import { POSTS, KINDS, SKIP } from './posts.js';
import { EXTRA, WEEK, GOALS, STORIES as TEEN_STORIES, LASTWEEKS, LASTPICKS, SHOWDAY, BETWEEN, LITTLE as TEEN_LITTLE } from './days.js';
import { LOVES } from './family.js';
import { GROWN, LETTERS, GROWN_LITTLE, WEEKLY, LOAD, TOWNS, BIGDAY } from './grown.js';

const STORIES = [...TEEN_STORIES, ...GROWN], SPARKS = [...TEEN_SPARKS, ...LETTERS], LITTLE = [...TEEN_LITTLE, ...GROWN_LITTLE]; // LITTLE은 번호로 저장되므로 순서를 바꾸지 않는다

const comma = new Intl.NumberFormat('ko-KR').format; // 12345를 12,345로. 한 번 만들어 두고 써야 빠르다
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
  fans: '팬', subs: '구독자', fol: '팔로워', buzz: '화제성', money: '통장', core: '결속', rel: '관계', relAll: '멤버 관계', skill: '멤버 실력',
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
export const PACE = { reach: 9000, major: 1500000, push: 0.466, live: 0.835, song: 45, songP: 0.045, hit: 700, hitP: 0.38, promo: 90, promoP: 0.1, royalty: 12, tire: 4, nerve: 4 };
// 흥행: 매진과 히트가 이어지면 한 단계씩 오른다(0~max). full: 매진만으로 오를 수 있는 끝. grow: 한 단계마다 새 팬이 느는 비율, major, big: 한 단계마다 큰 제안에 필요한 팬이 줄어드는 비율. cold: 3단계에서 한 단계 모자랄 때마다 더 떠나는 팬(2만 명부터)
export const HYPE = { max: 5, full: 3, grow: 0.6, major: 0.13, big: 0.13, cold: 0.04 };
// 채널의 속도. follow: 새 팬 한 명마다 함께 느는 구독자, wall: 구독자가 이만큼이면 새 구독자가 절반만 는다, again: 같은 종류를 1년 안에 또 올렸을 때의 조회
/** 별스타그램. fan: 새 팬 한 명에 붙는 팔로워, stay: 반년 뒤에 남는 비율, wall: 이만큼 모이면 반으로 느려진다 */
export const FOLLOW = { fan: 1.5, stay: 0.97, wall: 3000000 };
/** 팔로워 덕분에 미리 나가는 표 */
export const early = (s) => Math.sqrt(s.fol || 0) / 4;
/** 반년 뒤에 남는 화제에 더하는 값 */
const linger = (s) => Math.min(0.03, Math.log10(1 + (s.fol || 0)) * 0.005);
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
  { id: 'voca', name: '합성 목소리', desc: '내가 만든 노래를 컴퓨터 속 가수가 부른다', fx: { write: 8, subs: 250, stage: -4, flag: 'voca' } },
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
const JOSA = { 이: ['이', '가'], 은: ['은', '는'], 을: ['을', '를'], 과: ['과', '와'], 아: ['아', '야'], 이라: ['이라', '라'], 으로: ['으로', '로'] };
export function josa(word, kind) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const [a, b] = JOSA[kind];
  if (code < 0 || code > 11171) return `${word}${a}(${b})`;
  return word + (code % 28 ? a : b);
}
function fill(s, text) {
  const best = bestSong(s), clip = oldClip(s, 0);
  const dict = { clip: clip ? uploadTitle(s, clip).replaceAll("'", '') : '첫 영상', me: s.name, act: s.act || s.name, m: s.target || '멤버', o: s.other || '멤버', song: best ? best.title : '제목 없는 데모', old: s.oldBand || '옛 밴드',
    v: singerName(s), star: starOf(s.liked?.at(-1))?.who || '어느 가수', who: s.love?.name || LOVES[0], love: s.love?.from || '의자를 접어 주던', venue: venue(s).name, crowd: comma(s.lastCrowd || 0), quota: s.route ? norma(s) : 0, we: s.route === 'solo' ? '나' : '우리' };
  return text.replace('{place}', LAST_SHOW[VENUES.indexOf(venue(s))]).replace(/\{(\w+)(?::([가-힣]+))?\}/g, (_, k, j) => (j === '이' && dict[k] === '나' ? '내가' : j ? josa(dict[k], j) : dict[k]));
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
  if (s.ending) tell(s); // 끝난 판도 지금의 결말 글로 보여 준다
  for (const o of [s.untaken, s.lived]) if (o?.ending) o.ending.name = ENDINGS[o.ending.id].name;
  if (s.phase === 'report' && s.report?.song != null && !('named' in s.report)) { s.songs[s.report.song].fresh = true; s.report.named = true; } // 결과를 보기 전에 이름부터 정한다
  if (s.flags?.partner && !s.love) { // 이름도 결혼식도 없던 때의 저장. 아이 이야기를 고르던 중이면 결혼 이야기부터 한다
    s.love = { name: LOVES.find((x) => x !== s.name), from: '의자를 접어 주던' };
    s.flags.met = s.flags.dating = true;
    if (s.flags.child) s.flags.married = true;
    else if (s.phase === 'event' && s.queue[0]?.id === 'l_child') s.queue[0] = { id: 'a_propose', big: true, target: null };
  }
  if (!s.flags?.dating && s.phase === 'event' && s.queue[0]?.id === 'l_partner') { s.love = { name: LOVES.find((x) => x !== s.name), from: '의자를 접어 주던' }; s.flags.met = s.flags.dating = true; } // 만남 없이 같이 살자는 말부터 나오던 저장
  if (voiceOf(s) === 'duo' && !s.vocal && !s.retired && !s.ending) s.askVocal = true; // 보컬에게 이름이 없던 때의 저장
  if (s.fol == null && s.unit >= 3) { // 팔로워가 생기기 전의 저장. 영상 없이 모인 구독자는 팔로워로 옮긴다
    s.fol = s.uploads.length ? s.fans * 1.5 : s.subs;
    if (!s.uploads.length) s.subs = 0;
    s.wrote = []; s.found = 0;
    if (s.fork && s.unit === 4) s.fork = JSON.stringify(upgrade(JSON.parse(s.fork)));
  }
  if (s.unit === 4) { oldSays(s); return s; }
  if (!s.unit) {
    s.fans = newFans(s.fans);
    if (s.peak) s.peak = newFans(s.peak);
  }
  if (!(s.unit >= 3)) Object.assign(s, { fol: s.fans * 1.5, wrote: [], found: 0, subs: s.fans * 4, uploads: [], views: 0 }); // 채널이 생기기 전의 저장. 팬 한 명에 구독자 넷으로 어림한다
  Object.assign(s, { unit: 4, regulars: [], told: [] }); // 구독자 목록과 별스타그램이 생기기 전의 저장
  oldSays(s);
  if (s.fork) s.fork = JSON.stringify(upgrade(JSON.parse(s.fork)));
  return s;
}

/* ---------- 시작과 갈림길 ---------- */
/** 집과 성격을 고르지 않으면 운에 맡긴다 */
export function newPerson(seed, name, born = {}) {
  const s = {
    v: SAVE_VERSION, unit: 4, seed, rng: seed | 0, name: name || '나', act: '', part: '', route: null, turn: 0, phase: 'birth', kid: 2, cap: {}, inst: null, childAge: 0,
    core: 50, fans: 0, subs: 0, found: 0, fol: 0, wrote: [], views: 0, uploads: [], regulars: [], told: [], buzz: 0, money: 30000, members: [], past: [], songs: [], flags: {}, seen: [], log: [],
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
  if (s.weapon === 'voca') s.uploads.at(-1).title = '미라이네 하쿠가 부른 첫 노래';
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
    else if (k === 'fol') s.fol = Math.max(0, s.fol + v);
    else if (k === 'folP') s.fol = Math.max(0, s.fol + (s.fol * v / 100 + (v > 0 ? v : 0) * 0.6) / (v > 0 ? 1 + s.fol / FOLLOW.wall : 1));
    else if (k === 'subsP') { if (v > 0) follow(s, s.subs * v / 100); else s.subs *= 1 + v / 100; }
    else if (k === 'clip') spread(s, oldClip(s, 0), v);
    else if (k === 'fansP') s.fans = Math.max(0, s.fans * (1 + (v > 0 ? v * 0.6 * reach(s) : v) / 100));
    else if (k === 'money') income(s, v);
    else if (k === 'moneyL') income(s, v * scale(s));
    else if (k === 'lent') s.money += v * scale(s); // 빌리거나 악기를 판 돈은 번 돈이 아니다
    else if (k === 'rel' && m) m.rel = clamp(m.rel + v, 0, 100);
    else if (k === 'skill' && m) m.skill = clamp(m.skill + v, 0, 95);
    else if (k === 'relAll') s.members.forEach((x) => { x.rel = clamp(x.rel + v, 0, 100); });
    else if (k === 'flag') { s.flags[v] = true; (s.since ||= {})[v] = s.turn; if (v === 'vduo') s.askVocal = true; }
    else if (k === 'off') { delete s.flags[v]; delete s.since?.[v]; }
    else if (k === 'saga' && m) { s.hero = m.name; for (const f of [v, 'soloask']) { s.flags[f] = true; (s.since ||= {})[f] = s.turn; } } // 이 멤버의 이야기가 몇 해 동안 이어진다
    else if (k === 'wed' && m) m.wed = s.turn;
    else if (k === 'song') addSong(s, v);
    else if (k === 'title') nameSong(s, s.songs.length - 1, v); // 글에서 이미 제목이 정해진 곡
    else if (k === 'last') lastShow(s, v);
    else if (k === 'crowd') { if (s.show) s.show.heat = clamp(s.show.heat + v, 0, 100); }
    else if (k === 'how') comeDown(s, v);
    else if (k === 'do') special(s, v);
  }
}
function special(s, what) {
  if (what.endsWith('year')) { s.big = what.slice(0, -4); return; } // 다음 차례가 투어나 돔의 해가 된다
  if (what === 'part') { // 헤어지면 다른 사람을 처음부터 다시 만날 수 있다
    for (const k of ['met', 'dating', 'partner', 'unwed']) { delete s.flags[k]; delete s.since?.[k]; }
    s.seen = s.seen.filter((id) => !['a_date', 'a_apart', 'l_partner', 'a_propose'].includes(id));
    return;
  }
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
    s.act = '이름 없는 밴드';
    s.core = 55;
    s.flags.switched = true;
    if (s.flags.masked) { delete s.flags.masked; s.flags.face = true; } // 밴드에서는 얼굴을 보이고 활동한다
    s.switchedAt = s.turn;
    s.askAct = true; // 이름은 곧바로 직접 정한다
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
  const own = can.filter((e) => e.at?.length === 1 || e.must), rest = can.filter((e) => !own.includes(e)); // 이 공연에만 있는 장면은 꼭 나온다
  const fresh = [...sample(s, rest.filter((e) => !s.seen.includes(e.id)), 2), ...sample(s, rest, 2)]; // 다른 공연에서 못 본 장면이 먼저다
  const middle = [...new Set([...own, ...fresh])].slice(0, WORLD[kind] ? 3 : 2).sort((a, b) => (+a.late || 0) - (+b.late || 0)); // late는 앙코르 바로 앞에 온다
  const people = show.crowd || Math.round(clamp(crowd(s, 1.3), 20, venue(s).cap));
  s.show = { kind, crowd: people, heat: Math.round(8 + s.stage * 0.15) + (has(s, 'drone') ? 8 : 0), small: people < 8000 };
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
  s.log.push({ t: when(s), text: `${venue(s).name}에서 마지막 공연. 관객 ${comma(s.lastCrowd)}명` });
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
  const q = clamp(s.write * 0.62 + s.play * 0.14 + help + bonus + by(s, 'song', 0) + (has(s, 'studio') ? 3 : 0) + (s.boost || 0) + range(s, 0, 28), 5, 99);
  delete s.boost;
  let title;
  do title = `${pick(s, TITLE_A)} ${pick(s, TITLE_B)}`; while (s.songs.some((x) => x.title === title) && s.songs.length < 60);
  const song = { title, q: Math.round(q), hit: false, t: when(s), fresh: true }; // fresh: 아직 이름을 정하지 않았다. title은 그동안 쓸 이름이다
  s.songs.push(song);
  return song;
}

/** 새로 만든 밴드의 이름을 정한다. ideas는 떠오르지 않을 때 고를 수 있는 이름들 */
export const actIdeas = (s) => { const list = BAND_NAMES.filter((n) => n !== s.oldBand); return [0, 1, 2].map((i) => list[(s.turn + i) % list.length]); };
export function nameAct(s, name) {
  s.log.forEach((l) => { l.text = l.text.replaceAll(`밴드 '${s.act}' 결성`, () => `밴드 '${name}' 결성`); });
  s.act = name; delete s.askAct;
}
/** 둘이서 활동할 보컬의 이름을 정한다 */
export const vocalIdeas = (s) => { const list = NAMES.filter((n) => n !== s.name && n !== s.love?.name && !s.past.includes(n)); return [0, 1, 2].map((i) => list[(s.turn + i * 3) % list.length]); };
export function nameVocal(s, name) {
  s.log.forEach((l) => { l.text = l.text.replace('노래할 사람을 찾아 둘이서', () => `${josa(name, '과')} 둘이서`); });
  s.vocal = name; delete s.askVocal;
}
export const asksName = (s) => !!s.askAct || !!s.askVocal || unnamed(s) >= 0;
/** 이름을 기다리는 곡의 번호. 없으면 -1 */
export const unnamed = (s) => s.songs.findIndex((x) => x.fresh);
/** 이름이 떠오르지 않을 때 고를 수 있는 세 가지. 몇 번을 물어도 같다 */
export function titleIdeas(s, i) {
  const o = { rng: Math.imul(s.seed + i + 1, 0x9e3779b1) }, list = [s.songs[i].title];
  while (list.length < 3) { const a = pick(o, TITLE_A), b = pick(o, TITLE_B); if (!list.some((t) => t.startsWith(a) || t.endsWith(b)) && !s.songs.some((x) => x.title === `${a} ${b}`)) list.push(`${a} ${b}`); }
  return list;
}
/** 곡의 이름을 정한다. 이미 적힌 기록도 함께 바꾼다 */
export function nameSong(s, i, title) {
  const x = s.songs[i];
  s.log.forEach((l) => { l.text = l.text.replaceAll(`'${x.title}'`, () => `'${title}'`); });
  x.title = title; delete x.fresh;
}

/* ---------- 반년 진행 ---------- */
const over40 = (s) => Math.max(0, age(s) - 40);
const FADE = { body: 1.2, fans: 0.012 }; // 마흔부터의 내리막. 한 살마다 체력의 한계와 남는 팬이 이만큼 더 준다
const bodyMax = (s) => 100 - Math.max(0, age(s) - 35) * 1.4 - over40(s) * FADE.body; // 나이마다 체력이 찰 수 있는 끝
const snap = (s) => ({
  ...Object.fromEntries(STATS.map((k) => [k, s[k]])), core: s.core, fans: s.fans, subs: s.subs, fol: s.fol, buzz: s.buzz, money: s.money,
  rel: s.members.length ? s.members.reduce((n, m) => n + m.rel, 0) / s.members.length : null, route: s.route, n: s.members.length,
});
function diff(a, s) {
  const b = snap(s), out = [];
  for (const k of [...STATS, 'core', 'fans', 'subs', 'fol', 'buzz', 'money', 'rel']) {
    if (a[k] === undefined) continue; // 팔로워가 생기기 전에 시작한 달력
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
  const l = r.live, old = hype(s), full = l && l.sold >= l.cap, hit = (r.song != null && s.songs[r.song].hit) || (r.video?.won && r.video.kind !== 'stream');
  const up = (hit ? 1 : 0) + (full && old < HYPE.full ? 1 : 0), miss = l && l.sold < l.quota ? 2 : up ? 0 : !l || old > HYPE.full ? 1 : 0;
  s.hype = clamp(old + up - miss, 0, HYPE.max);
  if (s.hype > old) r.lines.push(s.hype >= 3 ? `흥행 ${s.hype}단계. 객석 맨 뒤에 명함을 든 사람들이 서 있었다.` : `흥행 ${s.hype}단계. 다음 공연을 묻는 전화가 먼저 걸려 왔다.`);
  else if (s.hype < old) r.lines.push(s.hype ? `흥행이 ${s.hype}단계로 내려왔다.` : '흥행의 기세가 가라앉았다.');
}
const ROUTE_GAIN = { band: 1.12, solo: 0.9 }; // 두 길의 난이도를 맞추는 값

const crowd = (s, luck) => { // 공연에 올 사람 수. luck은 그날의 운(0.75~1.3)
  const friends = (age(s) < 19 ? 6 : 3) + s.members.length * 3;
  return Math.round(clamp((friends + s.fans * COME * wayOf(s).come) * luck + s.buzz * 0.08 + early(s), 1, venue(s).cap));
};
/** 지금 공연하면 팔릴 표의 [가장 적은 수, 가장 많은 수] */
export const forecast = (s) => [crowd(s, 0.75), crowd(s, 1.3)];

function doLive(s, r) {
  const v = venue(s), quota = norma(s), people = 1 + s.members.length;
  const best = bestSong(s);
  const q = sound(s) * 0.6 + (best ? best.q : 25) * 0.4 + ready(s) * 0.25;
  const d = s.days, come = crowd(s, d ? d.luck : range(s, 0.75, 1.3)), sold = Math.min(v.cap, come + Math.round(d?.sell || 0)); // 달력에서 발로 뛰어 판 표는 따로 더한다
  const each = sold < quota ? -(quota - sold) * v.price : (sold - quota) * v.price * 0.5;
  const mine = Math.round((each * 3) / people * (each > 0 ? by(s, 'pay') : 1) / 100) * 100;
  income(s, mine);
  const newFans = (come + (sold - come) * 0.4) * PACE.live * Math.pow(q / 50, 1.6) * reach(s) * ROUTE_GAIN[s.route]; // 부탁해서 온 사람은 팬으로 덜 남는다
  s.fans += newFans;
  s.maxCrowd = Math.max(s.maxCrowd, sold);
  grow(s, 'stage', range(s, 2, 5));
  const size = VENUES.indexOf(v); // 공연장이 커질수록 준비도 부담도 크다
  s.body -= (7 + size * PACE.tire) * (has(s, 'van') ? 0.5 : 1);
  s.mental += (sold < quota ? -8 : 1) - size * PACE.nerve;
  s.core = clamp(s.core + (sold < quota ? -2 : 4), 0, 100);
  if (!s.flags.firstLive) { s.flags.firstLive = true; s.log.push({ t: when(s), text: `첫 라이브. 관객 ${sold}명` }); }
  const far = abroad(s);
  if (sold >= v.cap && s.big !== 'dome' && !far && !s.flags['full' + v.cap]) { s.flags['full' + v.cap] = true; s.log.push({ t: when(s), text: `${v.name} 매진` }); }
  r.live = s.big === 'dome' ? { venue: '돔', sold: DOME, quota: 40000, cap: DOME, price: v.price, mine, people } : far ? { venue: far.venue, sold: far.crowd, quota: Math.round(far.crowd * 0.8), cap: far.crowd, price: v.price, mine, people } : { venue: v.name, sold, quota, cap: v.cap, price: v.price, mine, people };
}

/* ---------- 채널 ---------- */
export const videoName = (s, kind) => (s.route === 'solo' && VIDEOS[kind].soloName) || VIDEOS[kind].name;
/** 목록에 보일 제목. 곡 이름을 나중에 바꿔도 따라 바뀐다 */
export const uploadTitle = (s, u) => (u.song != null ? `'${s.songs[u.song].title}' 뮤직비디오` : u.title);
/** 아직 뮤직비디오가 없는 가장 새 곡의 번호. 없으면 -1 */
const newSong = (s) => s.songs.findLastIndex((x) => !x.mv);
/** 뮤직비디오로 찍을 수 있는 곡들. 완성도가 높은 곡부터. 작곡을 함께 골랐으면 이번에 만들 곡(i: -1)이 맨 앞에 온다 */
export const mvSongs = (s, picks = []) => [...(picks.includes('write') ? [{ i: -1 }] : []),
  ...s.songs.map((x, i) => ({ i, title: x.title, q: x.q, say: MV.find((m) => x.q >= m.from).say, mv: x.mv })).filter((x) => !x.mv).sort((a, b) => b.q - a.q || b.i - a.i)];
/** 뮤직비디오 제작비. 이름이 알려질수록 크게 찍는다 */
export const mvCost = (s) => [120000, 250000, 500000, 1000000, 2000000, 3000000][VENUES.indexOf(venue(s))];
/** 지금 올릴 수 있는 것들. picks는 함께 고른 활동: 작곡을 골랐으면 그 새 곡으로 찍을 수 있다 */
export function videos(s, picks = []) {
  const word = (t) => t.replace('{core}', josa(coreLabel(s), '이')).replace('{bond}', s.route === 'band' ? '멤버와 가까워진다' : '나다움을 지킨다');
  return ['mv', 'cover', 'short', 'daily', 'stream'].map((id) => {
    const v = VIDEOS[id], off = id !== 'mv' ? '' : newSong(s) < 0 && !picks.includes('write') ? '찍을 곡이 없다. 작곡을 먼저 고르면 새 곡으로 찍을 수 있다' : s.money < mvCost(s) ? '통장이 모자라다' : '';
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
  const fit = quiet(s) ? all.filter((t) => !VOCAL.test(t)) : all, left = fit.filter((t) => !used.includes(t)), title = song != null ? null : pick(s, left.length ? left : fit);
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
/** 새로 생긴 팬은 바로 별스타그램을 따라온다. 채널 구독은 다음 영상을 볼 때까지 미뤄 둔다(found) */
function hear(s, fans) {
  if (fans <= 0) return;
  s.found = (s.found || 0) + fans * TUBE.follow;
  s.fol += fans * FOLLOW.fan * (1 + s.buzz / 200) * (s.members.some((m) => m.trait === 'poster') ? 1.25 : 1) / (1 + s.fol / FOLLOW.wall);
}
function follow(s, n) { s.subs += n * wayOf(s).sub / (1 + s.subs / TUBE.wall); }
/** 영상 하나를 올린다. 조회수가 구독자를 부르고, 화제성과 영상의 종류가 팬을 부른다. at은 뮤직비디오로 찍을 곡의 번호 */
function upload(s, r, kind, k, at) {
  const v = VIDEOS[kind], song = kind !== 'mv' ? null : s.songs[at] && !s.songs[at].mv ? at : newSong(s), q = song != null ? s.songs[song].q : 0;
  const fine = Math.max(0, q - 60) / 40; // 뮤직비디오는 완성도 60부터 덤이 붙고, 100에 가까울수록 커진다
  const won = v.odds ? rnd(s) * 100 < chance(s, v.odds) : q >= MV_SPREAD && rnd(s) * 100 < q - MV_SPREAD + 5 ? true : null, w = won ? v.win : {};
  const help = s.members.reduce((n, m) => n + (traitOf(m.trait).promo || 0), 0);
  heat(s, r, '올린 영상', ((9 + s.charm * 0.22 + help) * k * v.buzz + (w.buzz || 0)) * by(s, 'buzz'));
  const craft = (song != null ? q : (s.charm + s.play) / 2) / 50 + fine;
  const views = Math.round(((TUBE.base + s.fans * TUBE.fans + s.subs * TUBE.subs) * (w.view || v.view) + (w.more || 0)) * craft * (1 + s.buzz / 100) * range(s, 0.7, 1.4) * k * by(s, 'view') * (has(s, 'camera') ? 1.1 : 1) * (again(s, kind) ? TUBE.again : 1));
  const before = s.subs;
  follow(s, 5 + views * (w.sub || v.sub) + s.found * 0.6); // 그동안 생긴 팬들이 영상을 보고 채널을 찾아온다
  s.found *= 0.4;
  s.fans += ((s.buzz / 100) * (PACE.promo + s.fans * PACE.promoP * reach(s)) * (w.fan || v.fan) * (1 + fine * 0.5) + s.subs * (v.turn || 0) * reach(s)) * ROUTE_GAIN[s.route];
  grow(s, 'charm', range(s, 1, 4));
  const { relAll, ...fx } = v.fx;
  apply(s, fx); if (relAll) apply(s, { relAll }); if (w.fx) apply(s, w.fx);
  if (song != null) { s.songs[song].mv = true; s.money -= mvCost(s); }
  const gift = w.gift ? Math.round((3000 + s.fans * 1.5) / (1 + s.members.length) / 100) * 100 : 0;
  income(s, gift);
  if (!s.uploads.length) s.log.push({ t: when(s), text: '채널에 첫 영상을 올렸다' });
  addUpload(s, kind, views, song);
  if (won && kind === 'mv') s.log.push({ t: when(s), text: `'${s.songs[song].title}' 뮤직비디오가 널리 퍼졌다. 조회 ${comma(views)}회` });
  if (won && kind === 'short') s.log.push({ t: when(s), text: `15초짜리 영상이 퍼졌다. 조회 ${comma(views)}회` });
  meetRegulars(s);
  if (won != null) s.uploads.at(-1).won = won;
  const talk = chatter(s, r, regularTalk(s)).slice(0, 3);
  r.video = { at: s.uploads.length - 1, kind, views, subs: Math.round(s.subs - before), won, gift, talk };
  r.lines.push(kind === 'cover' && quiet(s) ? fill(s, '남의 노래를 {v:이} 불렀다. 다들 내 노래보다 좋아했다.') : (won && v.winLine) || (song != null && MV.find((m) => q >= m.from).line) || v.line);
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
    const ok = pool.filter((x) => (!quiet(s) || !VOCAL.test(x)) && (x[0] !== '@' || s.route === 'band') && (at || !x.startsWith('예전')) && !out.includes(x.replace('@', '')) && !near.has(x.replace('@', ''))).map((x) => x.replace('@', '')), left = ok.filter((x) => !told.has(x));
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

/* ---------- 별스타그램 ---------- */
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
  const fresh = (list) => { const ok = list.filter((t) => (!quiet(s) || !VOCAL.test(t)) && (s.route === 'band' || t[0] !== '@') && (s.songs.length > 1 || !/지난 곡|옛날 노래|다음 곡/.test(t)) && (s.uploads.length || !/예전 영상/.test(t))), left = ok.filter((t) => !s.told.includes(t)); return left.length ? pick(s, left) : ok.sort((a, b) => s.told.lastIndexOf(a) - s.told.lastIndexOf(b))[0]; }; // 다 나왔으면 가장 오래전에 나온 글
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
  starLike(s, r);
}
/** 팔로워가 모이면 유명인이 가끔 좋아요를 누르고 간다. 한 사람은 한 번만 온다 */
export const likers = (s) => (s.liked || []).map((id) => STARS.find((x) => x.id === id));
export const STAR_COUNT = STARS.length;
function starLike(s, r) {
  const list = STARS.filter((x) => s.fol >= x.at && !s.liked?.includes(x.id));
  if (!list.length || rnd(s) >= 0.4) return;
  const x = list[0];
  (s.liked ||= []).push(x.id);
  const had = s.fol;
  apply(s, { folP: 3 });
  heat(s, r, '유명인의 좋아요', 5);
  r.star = x.id; r.starFol = Math.round(s.fol - had); // 결과 화면 다음에 알림 화면이 따로 뜬다
  if (s.liked.length === 1) s.log.push({ t: when(s), text: '유명한 가수가 별스타그램에 좋아요를 누르고 갔다' });
}
export const starOf = (id) => STARS.find((x) => x.id === id);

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
    const off = own ? '' : !gear && s.lesson === s.turn ? '이번에는 이미 배웠다' : s.money < price ? `${comma(Math.ceil(price - s.money))}엔 모자라다` : !gear && up.every((u) => u.d <= 0) ? '지금은 더 오르지 않는다' : '';
    return { id: x.id, name: x.name, price, up, more: (x.more || '').replace('{core}', josa(coreLabel(s), '이')), own, off };
  };
  const star = !vault(s), wide = (x) => { // 크게 쓰기는 사건처럼 여러 가지가 한꺼번에 바뀐다. 복사본으로 미리 해 본다
    const t = JSON.parse(JSON.stringify({ ...s, fork: null, log: [], report: null })), price = lessonPrice(s, x);
    splurge(t, x);
    return { id: x.id, name: x.name, price, up: diff(snap(s), t), more: x.more || '', off: s.splurged === s.turn ? '이번에는 이미 크게 썼다' : x.boost && s.boost ? '다음 새 곡을 기다리고 있다' : s.money < price ? `${comma(Math.ceil(price - s.money))}엔 모자라다` : '' };
  };
  return { lessons: LESSONS.map((x) => show(x, false)), gear: GEAR.filter((x) => !x.star || star).map((x) => show(x, true)), splurge: star ? SPLURGE.map(wide) : [] };
}
/** 추가 장비와 크게 쓰기가 아직 잠겨 있으면 여는 조건과 지금까지 온 만큼. 아레나에 설 만큼 유명해졌거나 기본 장비를 다 샀으면 열려서 null */
export function vault(s) {
  const basic = GEAR.filter((x) => !x.star), own = basic.filter((x) => has(s, x.id)).length, peak = Math.max(s.peak || 0, s.fans), fans = VENUES.at(-1).need;
  return peak >= fans || own === basic.length ? null : { fans, peak, own, all: basic.length, gear: GEAR.length - basic.length, splurge: SPLURGE.length };
}
function splurge(s, x) {
  const { fans } = s, first = x.fx.flag && !s.flags[x.fx.flag];
  apply(s, x.fx);
  s.body = Math.min(s.body, bodyMax(s));
  if (x.boost) s.boost = x.boost;
  hear(s, s.fans - fans);
  if (x.log && first) s.log.push({ t: when(s), text: x.log });
}
/** 산다. 산 뒤에 보일 한 줄을 돌려준다. 살 수 없으면 아무 일도 일어나지 않는다 */
export function buy(s, kind, id) {
  const gear = kind === 'gear', x = { gear: GEAR, lessons: LESSONS, splurge: SPLURGE }[kind].find((v) => v.id === id), item = shop(s)[kind].find((v) => v.id === id);
  if (s.phase !== 'act' || !item || item.off || item.own) return '';
  s.money -= item.price;
  if (kind === 'splurge') { splurge(s, x); s.splurged = s.turn; return x.text; }
  gain(s, x, gear);
  if (gear) (s.gear ||= []).push(id); else s.lesson = s.turn;
  if (x.log) s.log.push({ t: when(s), text: x.log });
  return x.text;
}

/** picks는 고른 활동 두 개, kind는 채널을 골랐을 때 올릴 영상 */
export function act(s, picks, kind, song) {
  picks = [...picks].sort((a, b) => (a === 'promo') - (b === 'promo')); // 영상은 마지막에. 방금 만든 곡으로도 뮤직비디오를 찍을 수 있다
  const before = snap(s), d = s.days, from = d ? d.before : before; // 달력으로 보냈으면 반년 전체의 변화를 보여 준다
  const r = { when: when(s), lines: [], live: null, song: null, named: true, picks, heat: d ? { [`${era(s).name} 동안의 일`]: d.heat } : {} };
  const tired = s.body < 22;
  const k = tired ? 0.5 : 1;
  if (tired) r.lines.push('몸이 무거웠다. 무엇을 해도 절반밖에 되지 않았다.');
  for (const a of picks) {
    if (a === 'practice') {
      const p = k * by(s, 'practice') * (1 + ready(s) / 120); grow(s, 'play', range(s, 4, 8) * p); grow(s, 'stage', range(s, 1, 3) * p);
      s.members.forEach((m) => { m.skill = clamp(m.skill + range(s, 1, 3) + (traitOf(m.trait).grow || 0), 0, 95); });
      s.core = clamp(s.core + 2, 0, 100); s.body -= 4;
      r.lines.push(s.route === 'band' ? '같은 네 마디를 백 번 맞췄다. 백한 번째에 처음으로 웃었다.' : '벽을 보고 연습했다. 벽은 박수도 야유도 하지 않는다.');
    } else if (a === 'write') {
      grow(s, 'write', range(s, 3, 7) * k);
      const song = addSong(s, (tired ? -10 : 0) + ready(s) * 0.15);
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
      upload(s, r, videos(s, picks).some((v) => v.id === kind && (!v.off || (v.id === 'mv' && newSong(s) >= 0))) ? kind : 'daily', k * (1 + ready(s) / 150), song);
    } else if (a === 'work') {
      const pay = (age(s) < 19 ? 90000 : 330000) * scale(s) * by(s, 'pay');
      income(s, pay); s.body -= 9; s.mental -= 5;
      r.lines.push(`${age(s) < 27 ? '편의점 야간 근무' : '낮에는 다른 일을 했다'}. ${comma(pay)}엔을 벌었다.`);
    } else if (a === 'rest') {
      const deep = by(s, 'rest') * (has(s, 'bed') ? 1.2 : 1);
      s.body += 26 * deep; s.mental += (teen(s) ? TEEN.rest : 20) * deep * by(s, 'calm'); s.core = clamp(s.core + 5, 0, 100);
      s.members.forEach((m) => { m.rel = clamp(m.rel + 4, 0, 100); });
      r.lines.push(s.route === 'band' ? '악기 없이 만난 날이 있었다. 다들 의외로 할 말이 많았다.' : '아무것도 올리지 않은 채 몇 주를 보냈다. 세상은 멀쩡했다.');
    }
  }
  hear(s, s.fans - before.fans);
  s.fol *= FOLLOW.stay ** scale(s);
  runChannel(s, r);
  rate(s, r);
  if (d?.towns) {
    const n = Object.keys(d.towns).length + 1, all = Math.round(d.seen + r.live.sold);
    const far = abroad(s), where = far ? `${far.name} ` : '';
    if (!far) s.flags.toured = true;
    r.lines.unshift(`${where}도시 ${n}곳을 돌았다. 모두 ${comma(all)}명이 왔다.`);
    s.log.push({ t: when(s), text: `${where}도시 ${n}곳을 도는 투어. 관객 모두 ${comma(all)}명` });
  }
  // 살아 있는 것만으로 드는 것들
  const L = scale(s), f = s.flags;
  if (age(s) >= 19) s.money -= (age(s) < 26 ? 120000 : 170000) * L; // 반년 생활비. 자리를 잡기 전에는 적게 쓴다
  const royalty = s.songs.length ? s.fans * PACE.royalty * L * (s.route === 'band' ? 0.6 : 1) * (f.major ? 0.7 : 1) * (has(s, 'label') ? 1.2 : 1) : 0;
  const side = ((f.teach ? 110000 : 0) + (f.owner ? 90000 : 0) + (f.producer && picks.includes('write') ? 260000 : 0)) * L;
  const passive = Math.round((royalty + side) / 100) * 100;
  income(s, passive);
  if (passive >= 10000) r.lines.push(`${side ? '노래와 다른 일로' : '노래에서'} ${comma(passive)}엔이 들어왔다.`);
  s.body = clamp(s.body + 5, 0, bodyMax(s)); s.mental = clamp(s.mental + (has(s, 'house') ? 3 : 0) + (teen(s) ? TEEN.calm : 0), 0, 100);
  s.core = clamp(s.core - (s.route === 'band' ? 5 : 4) + (has(s, 'hall') ? 3 : 0), 0, 100);
  s.members.forEach((m) => { m.rel = clamp(m.rel - 2, 0, 100); });
  temper(s, before);
  s.buzz *= by(s, 'cool', 0.62) + linger(s); s.fans *= (age(s) < 35 ? 0.95 : 0.9) + (has(s, 'museum') ? 0.03 : 0) - over40(s) * FADE.fans - (s.fans > 20000 ? HYPE.cold * Math.max(0, HYPE.full - hype(s)) : 0); // 유행은 세대를 따라 멀어진다
  s.peak = Math.max(s.peak || 0, s.fans);
  meetRegulars(s);
  whisper(s, r);
  r.diff = diff(from, s); r.heat = heatList(r.heat, Math.round(s.buzz) - Math.round(from.buzz));
  s.report = r;
  s.days = s.big = null;
  s.turn += 1;
  s.phase = 'report';
  queueEvents(s, !!d);
}
/** 고르기 전에 결과를 가늠한다. 복사본으로 여러 번 살아 보고 평균을 낸다. 진짜 s는 바뀌지 않는다 */
export function preview(s, picks, kind, song, times = 12) {
  const text = JSON.stringify({ ...s, fork: null, log: [], report: null }), sum = Object.fromEntries([...STATS, 'core', 'buzz', 'money', 'fans', 'subs', 'fol'].map((k) => [k, 0]));
  for (let i = 0; i < times; i++) {
    const copy = JSON.parse(text);
    copy.rng = (s.rng + (i + 1) * 7919) | 0; // 운은 매번 다르게. 진짜 결과를 미리 알려 주지 않는다
    act(copy, picks, kind, song);
    for (const k in sum) sum[k] += copy[k] / times;
  }
  return sum;
}
/* ---------- 달력: 고등학생은 하루씩, 어른은 한 주씩, 마흔부터는 한 달씩 보낸다. 이야기는 days.js와 grown.js에 있다 ---------- */
// 고른 활동은 요일마다 적히고 그 결과는 마지막에 act가 한 번에 계산한다. 달력에서 바로 바뀌는 것은 멈춰서 고른 일과, 그래서 더 적어 넣은 날뿐이다
const TEEN = { calm: 3, rest: 16 }; // 고등학생의 멘탈: 반년마다 저절로 돌아오는 양, 휴식으로 차는 양 (어른은 0과 20)
const USUAL = 55; // 준비가 이만큼이면 달력이 없을 때와 결과가 같다
const ready = (s) => (s.days?.goal ? s.days.ready - USUAL : 0);
export const teen = (s) => s.turn < 6;
/** 달력 한 칸의 길이 */
export const unit = (s) => (teen(s) ? '일' : s.turn < 34 ? '주' : '달');
const times = (s) => (teen(s) ? '번' : unit(s));
/** 이 사람의 나이에 맞는 이야기인가. age가 없는 이야기는 고등학생의 것이다 */
const muted = (s, id) => (s.weapon === 'voca' && SAME.has(id)) || (quiet(s) && SELF_ONLY.has(id)); // 이 길에 맞지 않는 일
const suited = (s, x) => !muted(s, x.id) && !(x.t && quiet(s) && VOCAL.test(x.t)) && (teen(s) ? !x.age : !!x.age && age(s) >= x.age[0] && age(s) <= x.age[1]);
/** 활동 두 개를 고른 뒤 달력을 보낸다. 투어와 돔의 해에는 라이브가 꼭 들어간다 */
export function spend(s, picks, kind, song) {
  if (s.big && !picks.includes('live')) picks = ['live', picks[0]];
  (teen(s) ? openDays : openWeeks)(s, picks, kind);
  if (kind === 'mv') s.days.song = song; // 뮤직비디오로 찍을 곡의 번호
}
/** 월드 투어의 해면 그 투어가 도는 곳. 아니면 undefined */
export const abroad = (s) => WORLD[s.big];
/** 달력에서 i번째 칸에 가는 도시 */
export const townOf = (s, i) => (abroad(s)?.towns || TOWNS)[s.days.towns[i]];
export const goalName = (s) => ({ world: '투어 준비', world2: '투어 준비', world3: '투어 준비', tour: '투어 준비', tour2: '투어 준비', dome: '돔 준비' })[s.big] || GOALS[s.days.goal];
const HALF = {};
/** 이번 차례의 칸들. 고등학생은 하루(d일), 어른은 한 주(w주), 마흔부터는 한 달(y는 몇 번째 해). 봄은 4월부터 9월, 가을은 10월부터 3월까지 */
export function daysOf(s) {
  return HALF[s.turn] ||= (() => {
    if (s.turn >= 34) return Array.from({ length: 24 }, (_, i) => ({ m: i % 12 + 1, y: Math.floor(i / 12) }));
    if (s.turn >= 6) { const first = s.turn >= 20 ? 0 : s.turn % 2 ? 9 : 3; return Array.from({ length: s.turn >= 20 ? 48 : 24 }, (_, i) => ({ m: (first + Math.floor(i / 4)) % 12 + 1, w: i % 4 + 1 })); }
    const list = [], from = s.turn % 2 ? 9 : 3, year = 2026 + Math.floor(s.turn / 2), end = new Date(year, from + 6, 1);
    for (const t = new Date(year, from, 1); t < end; t.setDate(t.getDate() + 1)) list.push({ m: t.getMonth() + 1, d: t.getDate(), w: t.getDay() });
    return list;
  })();
}
/** '8월 15일', '10월 3주', '첫해 3월' */
export const dayName = (s, i) => { const x = daysOf(s)[i]; return x.d ? `${x.m}월 ${x.d}일` : x.w ? `${x.m}월 ${x.w}주` : `${x.y ? '이듬해' : '첫해'} ${x.m}월`; };
const crewOf = (s, text) => (s.members.length > 2 || s.members.length === 1 ? text.replace(/셋 다/g, '모두').replace(/셋이서?/g, '다 같이') : text);
export function openDays(s, picks, kind) {
  const list = daysOf(s), months = [...new Set(list.map((x) => x.m))], live = picks.includes('live'), saturday = (m, n) => list.findIndex((x) => x.m === m && x.w === 6) + n * 7;
  const lives = live ? [saturday(months[2], 2), saturday(months[4], 0), saturday(months[5], 2)] : []; // 공연 세 번. 마지막 공연이 끝나면 반년도 끝난다
  const last = live ? lives[2] : list.length, taken = {}, late = live ? last - 28 : 128 + Math.floor(rnd(s) * 20);
  for (const k of Object.keys(WEEK).filter((x) => picks.includes(x))) { const w = WEEK[k]; w.days.filter((x) => !taken[x]).slice(0, w.count).forEach((x) => { taken[x] = (s.route === 'solo' && w.solo) || w.name; }); }
  const plan = list.map((x, i) => (lives.includes(i) ? '라이브' : i < last && taken[x.w]) || ''), goal = Object.keys(GOALS).find((k) => picks.includes(k)) || '';
  const d = { picks, kind, day: 0, last, plan, extra: [], lives, goal, ready: goal ? 10 : 0, step: 0, sell: 0, luck: range(s, 0.75, 1.3), heat: 0, before: snap(s), done: [], stops: { story: 30 + Math.floor(rnd(s) * 20), spark: rnd(s) < 0.5 ? 10 + Math.floor(rnd(s) * 14) : 58 + Math.floor(rnd(s) * 18), event: 84 + Math.floor(rnd(s) * 18), late }, notes: {}, note: null, stop: null, said: [] };
  d.step = 52 / Math.max(1, plan.filter((p) => TRAIN.includes(p)).length);
  s.days = d; s.phase = 'days';
  s.postAt = (s.turn <= 1 && !s.wrote.length && (s.turn === 1 || rnd(s) < 0.5)) || (s.turn > 1 && rnd(s) < 0.4) ? s.turn : -1; // 돌발 사건 자리에 가끔 별스타그램 글쓰기가 대신 온다
  const busy = [...lives, ...Object.values(d.stops)];
  for (let i = 8; i < last - 6; i += 23) { // 작은 일은 스무날 남짓마다 하나씩. 한 번 지나간 일은 다시 오지 않는다
    const at = i + Math.floor(rnd(s) * 14), pool = LITTLE.map((x, n) => n).filter((n) => { const x = LITTLE[n]; return suited(s, x) && (x.at[0] !== 'school' || (list[at]?.w % 6 && list[at].m !== 8)) && !(s.little ||= []).includes(n) && (!x.m || x.m.includes(list[at]?.m)) && (!x.r || x.r === s.route) && (s.members.length === 2 || !/셋|세 개/.test(x.t)); });
    if (at >= last || busy.some((b) => Math.abs(b - at) < 2) || !pool.length) continue;
    const near = pool.filter((n) => LITTLE[n].m), n = pick(s, near.length && rnd(s) < 0.55 ? near : pool);
    d.notes[at] = n; s.little.push(n);
  }
}
/** 어른의 달력을 채운다. 평소에는 이야기 하나와 사건 하나에서 두 번 멈춘다 */
function openWeeks(s, picks, kind) {
  const n = daysOf(s).length, at = (a, b = a) => Math.round(n * range(s, a, b)), plan = Array(n).fill(''), band = s.route === 'band', together = band ? '합주' : '연습';
  const d = { picks, kind, day: 0, last: n, plan, extra: [], lives: [], goal: Object.keys(GOALS).find((k) => picks.includes(k)) || '', ready: 0, step: 0, sell: 0, luck: range(s, 0.75, 1.3), heat: 0, before: snap(s), done: [], stops: {}, notes: {}, note: null, stop: null, said: [] };
  if (d.goal) d.ready = 10;
  s.postAt = -1;
  if (s.big) {
    const tour = s.big !== 'dome', last = d.last = Math.round(n * (tour ? 0.88 : 0.9));
    d.lives = [last]; d.goal = 'live'; d.ready = 10; d.off = [];
    if (tour) {
      const far = abroad(s), count = s.turn < 20 ? 4 : far ? 6 : 7, stop = Array.from({ length: count }, (_, k) => Math.round(n * (0.3 + 0.58 * k / count))), names = far ? far.towns.map((x, k) => k) : sample(s, TOWNS.map((x, k) => k), count);
      for (let i = 0; i < last; i++) plan[i] = i < stop[0] ? ['', together, '녹음', together][i % 4] : i % 2 ? '방송' : '';
      d.towns = {}; d.seen = 0;
      stop.forEach((i, k) => { plan[i] = '투어'; d.towns[i] = names[k]; });
      d.stops = far ? Object.fromEntries(STORIES.filter((x) => x.big === s.big).map((x) => [`big_${x.id}`, x.town == null ? Math.round(stop[0] / 2) : stop[x.town]]))
        : { big0: Math.round(stop[0] / 2), big1: stop[Math.floor(count / 3)] + 1, big2: stop[count - 2] + 1 };
    } else {
      for (let i = 0; i < last; i++) plan[i] = i < n * 0.14 ? ['', '작곡', '작곡', '작곡'][i % 4] : i < n * 0.3 ? ['녹음', '녹음', '', '녹음'][i % 4] : [together, '방송', '', together][i % 4];
      d.stops = { big0: Math.round(n * 0.17), big1: Math.round(n * 0.5), big2: last - (n > 24 ? 9 : 6) };
    }
    const side = picks.find((k) => k !== 'live'), what = side && ((!band && WEEK[side].solo) || WEEK[side].name); // 함께 고른 활동은 빈칸의 절반에 적는다
    if (what) for (let i = 0; i < last; i += 8) if (!plan[i]) plan[i] = what;
    plan[last] = '라이브';
    d.stop = { kind: 'plan' }; // 먼저 비울 칸을 고른다
  } else {
    picks.forEach((k, side) => [side, side + 4, side + 2].slice(0, LOAD[k]).forEach((x) => { for (let i = x; i < n; i += 8) plan[i] = (!band && WEEK[k].solo) || WEEK[k].name; })); // 여덟 칸마다 두 칸은 늘 비어 있다
    if (picks.includes('live')) for (const i of d.lives = [at(0.38), at(0.67), n - 2]) plan[i] = '라이브';
    const [a, b] = rnd(s) < 0.5 ? ['story', 'event'] : ['event', 'story'];
    d.stops = { [a]: at(0.18, 0.34), [b]: at(0.58, 0.8) };
    if (rnd(s) < 0.28) s.postAt = s.turn;
    const i = at(0.42, 0.52), pool = LITTLE.map((x, k) => k).filter((k) => { const x = LITTLE[k]; return suited(s, x) && !(s.little ||= []).includes(k) && (!x.m || x.m.includes(daysOf(s)[i].m)); });
    if (pool.length) s.little.push(d.notes[i] = pick(s, pool));
  }
  d.step = 45 / Math.max(1, plan.filter((p) => TRAIN.includes(p)).length);
  s.days = d; s.phase = 'days';
}
/** 큰 해를 시작하기 전에 비울 칸을 고른다. 도시를 비우면 올해는 그곳에 가지 않는다 */
export const REST_MAX = 4;
export function toggleOff(s, i) {
  const { off, plan, last } = s.days, had = off.indexOf(i);
  if (had >= 0) off.splice(had, 1); else if (off.length < REST_MAX && plan[i] && i < last) off.push(i);
}
export function startBig(s) {
  const d = s.days;
  for (const i of d.off) clear(d, i);
  d.stop = null;
}
function clear(d, i) { d.plan[i] = '쉼'; d.extra[i] = true; if (d.towns) delete d.towns[i]; }
const DOME = 50000;
/** 돔의 표. 한 해의 3분의 2쯤에서 팔기 시작해 공연 전에 모두 나간다 */
export function domeSold(s) {
  const { day, last } = s.days, from = Math.round(last * 0.66);
  return Math.round(DOME * clamp((day - from) / (last - 1 - from), 0, 1) ** 0.8);
}
/** 도시 한 곳의 공연 */
function visit(s, i) {
  const d = s.days, [, name, line, cap] = townOf(s, i), came = cap ? Math.round(clamp(s.fans * 0.08 * range(s, 0.75, 1.3), 3000, cap)) : crowd(s, range(s, 0.75, 1.3)), fans = s.fans;
  d.seen += came;
  if (cap) s.maxCrowd = Math.max(s.maxCrowd, came);
  dayFx(s, { fansP: 1.5, stage: 0.8, body: has(s, 'jet') ? -0.95 : -1.9, money: cap ? came * 100 : s.big === 'tour2' ? 120000 : 40000, ...(cap && { folP: 1 }) }, s.turn < 20 && !cap ? 1.6 : 1);
  hear(s, s.fans - fans);
  d.note = { day: i, text: `${name}, ${comma(came)}명. ${line}`, at: ['stage', '*'] };
}
/** 마지막 날 무대에 오른다. 돔과 월드 투어는 장면을 하나씩 고르는 큰 공연으로 이어진다 */
export function goStage(s) {
  const d = s.days;
  const far = abroad(s);
  if (s.big !== 'dome' && !far) return endDays(s);
  d.stop = null; d.played = true;
  s.queue = [];
  openShow(s, s.big);
  s.show.heat = clamp(Math.round(s.show.heat + (d.ready - USUAL) * 0.3), 0, 100); // 준비한 만큼 뜨겁게 시작한다
  const { fans, buzz } = s;
  apply(s, { flag: far ? far.done : 'dome', fansP: 12, mental: 8, core: 6 });
  hear(s, s.fans - fans);
  d.heat += s.buzz - buzz;
  s.log.push({ t: when(s), text: far ? `${far.venue}에 섰다. 관객 ${comma(far.crowd)}명` : '돔에 섰다' });
  return next(s);
}
const TRAIN = ['합주', '연습', '작곡', '촬영', '녹음']; // 준비가 되는 날들
/** 더 적어 넣은 한 칸이 바꾸는 것 */
const extraOf = (s, name) => { const x = (teen(s) ? EXTRA : WEEKLY)[name]; return !teen(s) && x.money ? { ...x, money: x.money * scale(s) } : x; };
/** 어른의 표는 공연장의 크기에 맞춰 늘어난다 */
const sellOf = (s) => (teen(s) ? 1 : norma(s) / 20);
/** 달력에서 생긴 변화. ready와 sell은 이번 반년에만 쓰인다 */
function dayFx(s, fx = {}, times = 1) {
  const d = s.days, { ready: a = 0, sell = 0, ...rest } = fx, old = s.buzz;
  if (d.goal) d.ready = clamp(d.ready + a * times, 0, 100);
  d.sell += sell * times * sellOf(s);
  apply(s, Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, v * times])));
  d.heat += s.buzz - old;
}
/** 지금 멈춰 있는 이야기. 뒷이야기면 처음에 고른 쪽의 later다 */
export function dayStop(s) {
  const t = s.days.stop;
  if (t.kind === 'plan') return { at: ['office', 'suit'], title: s.big === 'dome' ? '돔까지 가는 달력' : abroad(s) ? `${abroad(s).name} 투어 달력` : '투어 달력', text: '', choices: [] };
  if (t.kind === 'show' && abroad(s)) return { at: [abroad(s).bg, '-'], title: `마지막 도시, ${abroad(s).last}`, text: `${abroad(s).venue}, ${comma(abroad(s).crowd)}석이 모두 찼다. 지나온 도시에서 받은 편지가 대기실 탁자에 쌓여 있다. 이제 문 하나만 열면 무대다.`, choices: [] };
  if (t.kind === 'show' && s.big) return { at: [s.big === 'dome' ? 'arena' : 'stage', '*'], title: s.big === 'dome' ? '돔의 문이 열린다' : '마지막 도시', text: BIGDAY[s.big === 'dome' ? 'dome' : 'tour'][s.route === 'band' ? 0 : 1], choices: [] };
  if (t.kind === 'show') { const rest = norma(s) - (s.days.sold ?? 0), text = SHOWDAY[s.turn % SHOWDAY.length][rest > 0 ? 1 : 0]; return { at: ['stage', '*'], title: venue(s).name, text: text.replaceAll('{sold}', s.days.sold ?? 0).replaceAll('{rest}', rest).replaceAll('{quota}', norma(s)), choices: [] }; }
  if (t.kind === 'late') {
    const e = LASTWEEKS[s.route][t.n];
    return { ...e, text: crewOf(s, fill(s, e.text.replaceAll('{sold}', t.sold))), choices: LASTPICKS.map((c, i) => ({ ...c, add: [c.add[0] === '연습' && s.route === 'band' ? '합주' : c.add[0], c.add[1]], text: crewOf(s, fill(s, i === 1 && quiet(s) ? LAST_TEXTS[t.n] : e.texts[i])) })) };
  }
  if (t.kind === 'post') {
    const mine = (i) => t.pick === i; // 고른 글만 올린 그대로, 결과에 맞는 답글과 함께
    return { at: ['room', ''], title: '별스타그램에 뭐라고 쓸까', text: `팔로워 ${comma(Math.round(s.fol))}명이 본다`, choices: [
      ...t.list.map((n, i) => { const { name, ...k } = KINDS[POSTS[n].k]; return { ...k, label: name, post: (mine(i) && t.said) || postText(s, n), n, reply: { who: t.who, text: mine(i) && t.won === false ? POSTS[n].b : POSTS[n].a }, text: k.odds ? (mine(i) ? k[t.won ? 'win' : 'lose'].text : '') : k.text }; }), SKIP] };
  }
  if (t.kind === 'result') {
    const w = sparkOf(t.id).choices[t.branch].wait;
    return { at: sparkOf(t.id).at, title: w.title, text: '', choices: [{ label: w.title, text: crewOf(s, fill(s, w[t.won ? 'win' : 'lose'].text)) }] };
  }
  if (t.kind === 'spark') {
    const e = sparkOf(t.id), name = (w) => (w === '@' ? s.target : w === '#' ? s.other : w), say = (x) => crewOf(s, fill(s, x));
    return { at: e.at, title: say(e.title), text: say(e.text || ''), ...talk(e.chat, t.said || [], name, say),
      choices: sparkChoices(s, e).map((c, i) => ({ ...c, ...(c.add?.[0] === '연습' && s.route === 'band' && { add: ['합주', c.add[1]] }), label: say(c.label), text: c.odds ? (t.pick === i ? say(c[t.won ? 'win' : 'lose'].text) : '') : c.who ? crewOf(s, fill({ ...s, target: c.who }, c.text)) : say(c.text) })) };
  }
  const top = ours(s, STORIES.find((x) => x.id === t.id)), e = t.branch == null ? top : top.choices[t.branch].later;
  return { at: e.at, ...(e !== top && { ago: `전에 '${crewOf(s, fill(s, top.choices[t.branch].label))}'를 골랐다` }), title: fill(s, e.title), text: crewOf(s, fill(s, e.text)), choices: e.choices.map((c, i) => ({ ...c, label: crewOf(s, fill(s, c.label)), text: c.odds ? (t.pick === i ? crewOf(s, fill(s, c[t.won ? 'win' : 'lose'].text)) : '') : crewOf(s, fill(s, c.text)) })) };
}
/** 메시지를 내가 답할 차례까지 펼친다. said는 지금까지 고른 답장의 번호, ask는 지금 고를 수 있는 답장이다 */
function talk(lines, said, name, say) {
  if (!lines) return {};
  const chat = [], add = (w, x) => chat.push({ me: w === 'me', who: w === 'me' ? '' : name(w), text: say(x) });
  let last, n = 0;
  for (const [w, ...x] of lines) {
    if (w !== 'me') { add(last = w, x[0]); continue; }
    if (n >= said.length) return { chat, ask: x.map(([mine]) => say(mine)) };
    const [mine, back] = x[said[n++]];
    add('me', mine);
    if (Array.isArray(back)) add(last = back[0], back[1]); else add(last, back);
  }
  return { chat };
}
/** 대화 중간의 답장. 상대의 대답만 달라지고, 결과는 마지막 답장이 정한다 */
export const answer = (s, i) => { (s.days.stop.said ||= []).push(i); };
const plays = (m) => m.part !== '보컬', suits = (m, n) => (!n.trait || m.trait === n.trait) && (!n.hand || plays(m)) && (!n.single || m.wed == null);
/** 돌발 사건(sparks.js)을 연다. 조건에 맞고 아직 나오지 않은 것 중에서 고른다 */
function openSpark(s) {
  const d = s.days, m = daysOf(s)[Math.min(d.day, daysOf(s).length - 1)].m, seen = (s.sparks ||= []);
  const pool = SPARKS.filter(({ id, route, age, need: n = {} }) => suited(s, { id, age }) && !seen.includes(id) && (!route || route === s.route) && (route !== 'band' || s.members.length) && (!(n.trait || n.single) || s.members.some((x) => suits(x, n))) && (!n.off || !d.picks.includes(n.off))
    && (!n.m || n.m.includes(m)) && (!n.live || movable(s) >= 0) && (!n.room || (d.last - d.day > n.room && !d.wait)) && (!n.two || s.members.length > 1));
  if (!pool.length) return false;
  const own = pool.filter((x) => x.need?.trait), e = pick(s, own.length && rnd(s) < 0.4 ? own : pool), who = s.members.filter((x) => suits(x, e.need || {}));
  seen.push(e.id);
  s.target = who.length ? pick(s, who).name : null;
  s.other = s.members.length > 1 ? pick(s, s.members.filter((x) => x.name !== s.target)).name : null;
  d.stop = { kind: 'spark', id: e.id, pick: null };
  return true;
}
/* 별스타그램에 글을 쓴다. 글은 posts.js에 있다 */
function openPost(s) {
  const d = s.days, kinds = [d.lives.some((i) => i > d.day) ? 'notice' : 'demo', 'photo', 'heart'];
  s.target = s.members.length ? pick(s, s.members).name : null;
  const list = kinds.map((k) => { const pool = POSTS.map((p, n) => n).filter((n) => (!quiet(s) || !VOCAL.test(POSTS[n].t + POSTS[n].a)) && !POSTS[n][teen(s) ? 'grown' : 'teen'] && POSTS[n].k === k && (!POSTS[n].r || POSTS[n].r === s.route) && !s.wrote.some((w) => w.n === n)); return pool.length ? pick(s, pool) : -1; }).filter((n) => n >= 0);
  if (list.length < 2) return false;
  d.stop = { kind: 'post', list, who: pick(s, HANDLES), pick: null };
  return true;
}
const postText = (s, n) => { const i = s.days.lives.find((x) => x > s.days.day); return fill(s, POSTS[n].t.replace('{date}', i == null ? '' : showDate(s, i))); };
/** 글에 적는 공연 날. '8월 15일', '10월 셋째 주', '내년 3월' */
const showDate = (s, i) => { const list = daysOf(s), x = list[i], now = list[s.days.day]; return x.d ? `${x.m}월 ${x.d}일` : x.w ? `${x.m}월 ${['첫', '둘', '셋', '넷'][x.w - 1]}째 주` : `${x.y > now.y ? '내년 ' : ''}${x.m}월`; };
/** 앞으로 미룰 수 있는 공연이 몇 번째인가. 마지막 공연은 반년의 끝이라 미룰 수 없다 */
const movable = (s) => s.days.lives.findIndex((i, n) => n < 2 && i > s.days.day && i - s.days.day < 45);
/** 달력 속 도전의 성공 확률. 준비로 겨루는 일이 있어 chance와 따로 둔다 */
const dayChance = (s, o) => clamp(o.base + (o.stat === 'ready' ? (s.days.goal ? s.days.ready : 40) : s[o.stat] || 0) * 0.7 + by(s, 'odds', 0), 5, 95);
const sparkOf = (id) => SPARKS.find((x) => x.id === id);
/** 돌발 사건의 선택지. 멤버를 고르는 일이면 멤버마다 하나씩이고 결과는 성격이 정한다 */
const sparkChoices = (s, e) => (e.mates ? s.members.map((m) => ({ ...e.mates[m.trait], label: m.name, who: m.name, note: traitOf(m.trait).name })) : e.choices);
/** 멈출 일을 연다. 열 것이 없으면 그냥 지나간다 */
function openStop(s, kind) {
  const d = s.days;
  if (kind.startsWith('big')) { // 큰 해의 이야기는 적힌 차례대로 나온다
    const e = kind[3] === '_' ? STORIES.find((x) => x.id === kind.slice(4) && (x.town == null || d.towns[d.day] != null) && !(s.stories ||= []).includes(x.id)) : STORIES.find((x) => x.big === s.big && (!x.route || x.route === s.route) && !(s.stories ||= []).includes(x.id) && (!x.hand || s.members.some(plays)) && (!x.choices.some((c) => c.cancel) || nextTown(s) != null));
    if (!e) return false;
    s.stories.push(e.id);
    s.target = s.members.length ? pick(s, s.members.filter((m) => !e.hand || plays(m))).name : null;
    d.stop = { kind: 'story', id: e.id, branch: null, pick: null };
    return true;
  }
  if (kind === 'spark') return s.turn === s.postAt ? openPost(s) : openSpark(s);
  if (kind === 'event') {
    const list = drawEvent(s);
    if (!list.length) return false;
    s.queue = list;
    next(s);
    return true;
  }
  if (kind === 'late' && d.lives.length) {
    s.target = s.members.length ? pick(s, s.members).name : null;
    s.lates = (s.lates || 0) + 1; // 공연을 앞둔 장면은 셋을 돌려 가며 쓴다
    d.stop = { kind, n: (s.lates - 1) % 3, sold: glance(s).sold, pick: null };
    return true;
  }
  if (s.later && !STORIES.find((x) => x.id === s.later.id).age !== teen(s)) s.later = null; // 고등학생 때의 뒷이야기는 졸업하면 묻어 둔다
  if (s.later && ![undefined, s.route].includes(STORIES.find((x) => x.id === s.later.id).route)) s.later = null; // 길을 바꾸면 그 길의 뒷이야기도 없다
  const wait = s.later;
  if (!teen(s) && ((s.turn === s.postAt && openPost(s)) || (!wait && rnd(s) < 0.35 && openSpark(s)))) return true;
  if (wait && (kind === 'late' || wait.turn < s.turn) && (!wait.m || s.members.some((m) => m.name === wait.m))) { // 뒷이야기가 먼저다
    s.later = null; s.target = wait.m;
    d.stop = { kind: 'story', id: wait.id, branch: wait.branch, pick: null };
    return true;
  }
  const pool = kind === 'late' ? [] : STORIES.filter((x) => suited(s, x) && !x.big && (!x.sing || singer(s)) && (!x.poor || s.money < 1000000) && (!x.route || x.route === s.route) && !(s.stories ||= []).includes(x.id) && (s.route === 'solo' || s.members.some((m) => !x.hand || plays(m))));
  if (!pool.length) return openSpark(s);
  const e = pick(s, pool);
  s.stories.push(e.id);
  s.target = s.members.length ? pick(s, s.members.filter((m) => !e.hand || plays(m))).name : null;
  d.stop = { kind: 'story', id: e.id, branch: null, pick: null };
  return true;
}
/** 하루를 보낸다. 멈춰야 하면 true */
export function passDay(s) {
  const d = s.days, i = d.day;
  if (d.stop || s.phase !== 'days') return true;
  if (d.wait && d.wait.day <= i) { // 기다리던 결과가 왔다
    const { id, branch, who, other } = d.wait, w = sparkOf(id).choices[branch].wait, won = rnd(s) * 100 < dayChance(s, w.odds);
    d.wait = null; s.target = who; s.other = other;
    d.stop = { kind: 'result', id, branch, won, pick: 0 };
    settle(s, [w[won ? 'win' : 'lose']]);
    return true;
  }
  for (const k of Object.keys(d.stops)) if (d.stops[k] === i && !d.done.includes(k)) { d.done.push(k); if (openStop(s, k)) return true; }
  if (i >= d.last) {
    if (!d.lives.length || (!teen(s) && !s.big)) endDays(s);
    else { d.sold = glance(s).sold; d.stop = { kind: 'show' }; }
    return true;
  }
  const p = d.plan[i], n = d.notes[i];
  if (d.extra[i]) dayFx(s, extraOf(s, p));
  else if (p === '투어') visit(s, i);
  else if (p === '방송') dayFx(s, { buzz: 1, mental: -0.3 });
  else if (TRAIN.includes(p)) dayFx(s, { ready: d.step });
  if (n != null) {
    if (LITTLE[n].at[1] === '@' || LITTLE[n].t.includes('{m')) s.target = s.members.length ? pick(s, s.members).name : null;
    dayFx(s, LITTLE[n].fx);
    d.note = { day: i, text: fill(s, LITTLE[n].t), at: LITTLE[n].at, who: s.target };
  } else if (p === '라이브' && teen(s)) d.note = { day: i, text: BETWEEN[(s.turn * 2 + d.lives.indexOf(i)) % BETWEEN.length], at: ['stage', '*'] };
  d.day++;
  return false;
}
/** 고른 것을 달력에 적고, 바로 바뀌는 것을 바꾼다 */
export function pickDay(s, i) {
  const d = s.days, t = d.stop, c = dayStop(s).choices[i];
  if (c.who) s.target = c.who;
  if (c.odds) t.won = rnd(s) * 100 < dayChance(s, c.odds);
  t.pick = i;
  if (t.kind === 'story' && t.branch == null && c.later) s.later = { id: t.id, branch: i, m: s.target, turn: s.turn };
  if (c.wait) d.wait = { id: t.id, branch: i, day: waitDay(s, c), name: c.wait.name, who: s.target, other: s.other };
  const { fol, fans } = s, sell = d.sell;
  if (c.post) t.said = c.post;
  settle(s, c.odds ? [c, c[t.won ? 'win' : 'lose']] : [c]);
  if (c.post) s.wrote.push({ n: c.n, t: when(s), text: c.post, who: t.who, a: t.won === false ? POSTS[c.n].b : POSTS[c.n].a, fol: Math.round(s.fol) - Math.round(fol), sell: Math.round(d.sell - sell), fans: Math.round(s.fans) - Math.round(fans) });
  d.said.push({ day: d.day, label: c.label });
}
const waitDay = (s, c) => Math.min(s.days.last - 1, s.days.day + c.wait.days);
/** 선택의 결과들을 차례로 적용하고, 무엇이 바뀌었는지 stop에 적는다 */
function settle(s, parts) {
  const d = s.days, before = snap(s), had = d.ready, sold = d.sell, fresh = [], write = (x, name) => { d.plan[x] = name; d.extra[x] = true; fresh.push(x); };
  let word = '';
  for (const c of parts) {
    if (c.swap) for (const x of swappable(s, c)) write(x, c.swap[1]);
    if (c.close) for (const x of closed(s, c)) write(x, c.close[1]);
    if (c.add) for (const x of spare(s, c)) write(x, c.add[0]);
    if (c.fill) for (const x of refill(s, c)) write(x, s.route === 'band' && c.fill[0] === '연습' ? '합주' : c.fill[0]);
    if (c.cancel) { const x = nextTown(s); if (x != null) { clear(d, x); fresh.push(x); } }
    if (c.move) { const n = movable(s), from = d.lives[n], to = from + c.move; d.plan[from] = ''; d.plan[to] = '라이브'; d.extra[to] = false; d.lives[n] = to; fresh.push(to); word = '공연을 옮겼다'; }
    dayFx(s, c.fx);
  }
  temper(s, before);
  const more = (k, label, v) => (Math.round(v) ? [{ k, label, d: Math.round(v) }] : []);
  Object.assign(d.stop, { fresh, word, diff: [...diff(before, s), ...more('ready', goalName(s), d.ready - had), ...(d.lives.length ? more('sell', '표', d.sell - sold) : [])] });
}
const swappable = (s, c) => s.days.plan.map((p, x) => x).filter((x) => x > s.days.day && !s.days.extra[x] && s.days.plan[x] === c.swap[0]).slice(0, c.swap[2]);
/** 내일부터 통째로 바뀌는 날들. 공연 날은 그대로 둔다 */
const closed = (s, c) => s.days.plan.map((p, x) => x).filter((x) => x > s.days.day && x <= s.days.day + c.close[0] && x < s.days.last && s.days.plan[x] !== '라이브');
/** 통째로 바꿀 남은 칸. 공연까지 고르게 고른다 */
const refill = (s, c) => { const d = s.days, free = d.plan.map((p, x) => x).filter((x) => x > d.day && x < d.last && !d.extra[x]), n = Math.min(c.fill[1], free.length); return Array.from({ length: n }, (_, k) => free[Math.floor(k * free.length / n)]); };
const nextTown = (s) => { const x = s.days.plan.findIndex((p, i) => i > s.days.day && p === '투어'); return x < 0 ? null : x; };
/** 적어 넣을 빈 칸. 앞으로 5주(어른은 열두 칸) 안에서 고르게 고른다 */
function spare(s, c) {
  const d = s.days, free = d.plan.map((p, x) => x).filter((x) => x > d.day && x < Math.min(d.last, d.day + (teen(s) ? 36 : 13)) && !d.plan[x]), n = Math.min(c.add[1], free.length);
  return Array.from({ length: n }, (_, k) => free[Math.floor(k * free.length / n)]);
}
export const leaveDay = (s) => { s.days.stop = null; };
/** 반년이 끝났다. 고른 활동의 결과를 한 번에 계산한다 */
export const endDays = (s) => act(s, s.days.picks, s.days.kind, s.days.song);
/** 선택지 밑에 적을 것. 더 적어 넣는 날과, 그날들까지 합쳐서 오르고 내리는 것 */
export function dayHint(s, c) {
  const per = times(s), word = (k) => (k === 'ready' ? goalName(s) : k === 'sell' ? '표' : k === 'core' ? coreLabel(s) : k === 'buzz' ? '화제' : LABEL[HINT[k] || k]);
  const read = (c) => {
    const sum = { ...c.fx }, plus = (fx, n) => { for (const [k, v] of Object.entries(fx)) sum[k] = (sum[k] || 0) + v * n; }, plan = [];
    if (c.move) plan.push(`다음 공연 ${c.move}일 뒤로`);
    if (c.close) { const at = closed(s, c); if (at.length) { plan.push(`${at.length}일 내내 ${c.close[1]}`); plus(EXTRA[c.close[1]], at.length); plus({ ready: -s.days.step }, at.filter((x) => TRAIN.includes(s.days.plan[x])).length); } }
    if (c.swap) { const n = swappable(s, c).length; if (n) { plan.push(`${c.swap[0]} ${josa(n + per, '을')} ${josa(c.swap[1], '으로')}`); plus(extraOf(s, c.swap[1]), n); plus({ ready: -s.days.step }, n); } }
    if (c.add) { const n = spare(s, c).length; if (n) { plan.push(`${c.add[0]} ${n}${per} 추가`); plus(extraOf(s, c.add[0]), n); } }
    if (c.fill) { const at = refill(s, c), name = s.route === 'band' && c.fill[0] === '연습' ? '합주' : c.fill[0]; if (at.length) { plan.push(`남은 ${josa(at.length + per, '을')} ${josa(name, '으로')}`); plus(extraOf(s, name), at.length); plus({ ready: -s.days.step }, at.filter((x) => TRAIN.includes(s.days.plan[x])).length); } }
    if (c.cancel) { const x = nextTown(s); if (x != null) { plan.push(`${townOf(s, x)[1]} 공연 취소`); plus(extraOf(s, '쉼'), 1); } }
    if (c.wait) plan.push(`${waitDay(s, c) - s.days.day}일 뒤 ${c.wait.name}`);
    return { plan, sure: Object.entries(sum).filter(([k, v]) => Math.abs(v) >= (k === 'money' ? 1000 : 1) && (k !== 'ready' || s.days.goal) && (k !== 'sell' || s.days.lives.length)).map(([k, v]) => ({ label: word(k), d: k === 'sell' ? v * sellOf(s) : v })) };
  };
  if (c.who) return { plan: [c.note], sure: [] }; // 누구를 고르면 어떻게 될지는 성격을 보고 짐작한다
  const o = c.odds || c.wait?.odds;
  return { ...read(c), ...(o && { odds: oddsWord(dayChance(s, o)) }), ...(c.odds && { win: read(c.win), lose: read(c.lose) }) };
}
/** 오늘까지의 모습. 이대로 가면 반년 뒤에 어떻게 될지 복사본으로 살아 보고, 지나온 날만큼만 옮겨 간다 */
export function glance(s) {
  const c = JSON.parse(JSON.stringify({ ...s, fork: null, log: [], report: null })), p = Math.min(1, s.days.day / s.days.last), out = {};
  act(c, s.days.picks, s.days.kind, s.days.song);
  for (const k of [...STATS, 'core', 'buzz']) out[k] = s[k] + (c[k] - s[k]) * p;
  out.sold = Math.round((c.report.live?.sold || 0) * p ** 1.4);
  return out;
}

/* ---------- 사건 ---------- */
const CMP = { '>=': (a, b) => a >= b, '<': (a, b) => a < b };
/** 그 일이 있고 나서 몇 년이 지났는가. 때를 적기 전의 저장이면 6년으로 친다 */
const passed = (s, k) => (s.since?.[k] == null ? 6 : exactAge(s) - exactAge({ turn: s.since[k] }));
const singer = (s) => (s.route === 'solo' && !quiet(s)) || s.part === '보컬';
const mates = (s, e) => s.members.filter((m) => (e.mate === 'wed' ? m.wed != null && exactAge(s) - exactAge({ turn: m.wed }) >= 1 : m.wed == null));
/** 일반 사건 하나를 고른다. 만남, 결혼, 아이처럼 인생의 큰일은 때가 되면 먼저 온다 */
function drawEvent(s) {
  const pool = EVENTS.filter((e) => !s.seen.includes(e.id) && fits(s, e)), life = pool.filter((e) => e.life && rnd(s) < e.life), rest = pool.filter((e) => !e.life);
  const e = life[0] || (rest.length ? pick(s, rest) : null);
  if (!e) return [];
  if (e.meet) s.love = { name: pick(s, LOVES.filter((x) => x !== s.name && x !== s.vocal && x !== s.love?.name)), from: e.meet };
  return [{ id: e.id, big: !!e.life, target: e.hero ? s.hero : e.mate ? pick(s, mates(s, e)).name : null }];
}
/** 지금 함께하는 사람을 한 줄로 */
export function family(s) {
  const f = s.flags, who = f.dating && s.love?.name, year = (k) => (s.since?.[k] == null ? '' : `, ${Math.floor(passed(s, k)) + 1}년째`);
  if (!who) return '';
  const kid = !f.child ? '' : s.since?.child == null ? ' 아이가 하나 있다.' : passed(s, 'child') < 1 ? ' 곧 아이가 온다.' : ` 아이는 ${Math.floor(passed(s, 'child'))}살이다.`;
  return (f.married ? `${josa(who, '과')} 결혼${year('married')}.` : f.engaged ? `${josa(who, '과')} 결혼을 준비하고 있다.` : f.partner ? `${josa(who, '과')} 같이 산다.` : `${josa(who, '과')} 사귄다.`) + kid;
}
function fits(s, e) {
  if (muted(s, e.id)) return false;
  if (e.route && e.route !== s.route) return false;
  if (e.age && (age(s) < e.age[0] || age(s) > e.age[1])) return false;
  if (e.flag && !s.flags[e.flag]) return false;
  if (e.any && !e.any.some((k) => s.flags[k])) return false;
  if (e.sing && !singer(s)) return false; // 노래하는 사람에게만 생기는 일
  if (e.max && s.fans >= e.max) return false; // 이름이 알려진 뒤에는 어울리지 않는 일
  if (e.half != null && s.turn < 20 && s.turn % 2 !== e.half) return false; // 0은 봄과 여름, 1은 가을과 겨울
  if (e.not?.some((k) => s.flags[k])) return false;
  if (e.gap && passed(s, e.gap[0]) < e.gap[1]) return false;
  if (e.till && passed(s, e.till[0]) > e.till[1]) return false;
  if (e.mate && !mates(s, e).length) return false;
  if (e.hero) { const m = s.members.find((x) => x.name === s.hero); if (!m || (e.bond && !CMP[e.bond[1]](m.rel, e.bond[0]))) return false; }
  if (e.years) { const y = exactAge(s) - exactAge({ turn: s.switchedAt || 0 }); if (y < e.years[0] || y > e.years[1]) return false; } // 지금 이름으로 활동한 햇수
  if (e.after && !s.seen.includes(e.after)) return false; // 어린 시절에 그 장면을 지나온 사람에게만
  if (e.songs && s.songs.length < e.songs) return false;
  if (e.liked && !(s.liked?.length >= e.liked)) return false; // 좋아요를 눌러 준 유명인의 수
  if (e.video && !oldClip(s, e.video)) return false;
  if (e.plays && s.part === '보컬') return false; // 악기를 치는 사람에게만 생기는 일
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
  if (s.turn >= 24 && once(t.thirty)) return t.thirty;
  if (s.turn >= 34 && once(t.forty)) return t.forty;
  if (s.turn >= 39 && once(t.fifty)) return t.fifty;
  if (once(t.dome)) return t.dome;
  if (once(t.stadium)) return t.stadium;
  for (const k in WORLD) if (once(t[k])) return t[k];
  if (once(t.round)) return t.round;
  if (!s.flags.major && once(t.major)) return t.major;
  if (once(t.j_tour)) return t.j_tour;
  if (once(t.j_tour2)) return t.j_tour2;
  if (once(t.ten)) return t.ten;
  if (s.turn - (s.switchedAt ?? -9) < 4) return null; // 길을 바꾼 뒤 2년은 그 길을 살아 본다
  return [t.tosolo, t.toband].find(once) || null;
}
function queueEvents(s, met) { // met: 달력을 보내는 동안 이미 사건을 겪었다
  s.target = null;
  const big = turning(s);
  if (big && big !== TURNING.fifty) s.signalAt = s.turn; // 큰일이 있는 해에는 은퇴 신호가 겹치지 않는다
  if (big) { s.queue = [{ id: big.id, big: true, target: s.target }]; return; }
  s.queue = met ? [] : drawEvent(s);
}
const findEvent = (id) => SHOW_SCENES.find((e) => e.id === id) || EVENTS.find((e) => e.id === id) || SIGNALS.find((e) => e.id === id) || Object.values(TURNING).find((e) => e.id === id);
export const chance = (s, o) => clamp(o.base + (o.stat === 'heat' ? s.show?.heat || 0 : s[o.stat]) * 0.7 + by(s, 'odds', 0), 5, 95); // heat는 지금 공연하는 객석의 열기다
const oddsWord = (p) => (p >= 75 ? '해볼 만하다' : p >= 50 ? '반반이다' : p >= 30 ? '위험하다' : '무모하다');

/** 마지막 공연과 예순의 장면에 이름을 아는 구독자가 나온다 */
function knownFaces(s, id) {
  const has = (k) => s.regulars.find((x) => x.id === k), left = has('left');
  if (id === 'r_sixty' && has('chord')) return " 창틀에 놓인 공책 표지에 '두번째코드'라고 적혀 있다.";
  if (id === 'r_monday' && (s.flags.married || s.flags.partner)) return fill(s, ' 부엌에서 {who:이} 커피를 두 잔 내리고 있다.');
  if (id !== 'r_show') return '';
  const names = ['front', 'ear', 'old', 'chord', 'trans', 'mom'].filter(has).slice(0, 3).map((k) => `'${REGULARS[k].name}'`);
  return (names.length ? ` 객석 어딘가에 ${names.join(', ')}도 앉아 있다.` : '') + (left ? ` 맨 뒷줄에 ${josa(left.name, '이')} 서 있다.` : '');
}

/** 선택지 밑에 적을 것. 무엇이 오르고 내리는지 [이름, 값]으로 준다. 도박이면 성공과 실패를 따로 준다 */
const HINT = { folP: 'fol', fansP: 'fans', subsP: 'subs', clip: 'subs', moneyL: 'money', lent: 'money', relAll: 'rel' };
function hint(s, c) {
  const list = (fx = {}) => Object.entries(fx).filter(([k, v]) => typeof v === 'number' && k !== 'last' && (s.members.length || !k.startsWith('rel')))
    .map(([k, v]) => { const n = HINT[k] || k; return { label: n === 'core' ? coreLabel(s) : n === 'song' ? '새 곡' : n === 'buzz' ? '화제' : n === 'crowd' ? '객석' : LABEL[n], d: v }; })
    .filter((x, i, all) => all.findIndex((y) => y.label === x.label && y.d > 0 === x.d > 0) === i); // 같은 이름은 한 번만 적는다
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
  const q = s.queue[0], e = ours(s, findEvent(q.id)), a = asking(s);
  if (a) return {
    id: e.id, ask: true, big: !!q.big, tag: e.tag || '공연 제안', title: fill(s, a.title), text: fill(s, a.text),
    choices: [{ label: fill(s, a.yes), odds: null, hint: { sure: [] } }, { label: fill(s, a.no.label), odds: null, hint: hint(s, a.no) }],
  };
  return {
    id: e.id, big: !!q.big, tag: onStage(s) ? SHOWS[s.show.kind].name : q.sign ? '은퇴의 신호' : e.tag || '인생의 갈림길', note: e.note, title: fill(s, e.title), text: fill(s, e.text) + knownFaces(s, e.id),
    choices: e.choices.map((c) => ({ label: fill(s, c.label), then: c.then, odds: c.odds ? oddsWord(chance(s, c.odds)) : null, hint: hint(s, c) })),
  };
}
export function next(s) {
  if (s.ending) { s.phase = 'over'; return; }
  if (s.phase === 'outcome') {
    s.queue.shift();
    s.target = null;
    // 사건의 결과로 무너졌다면 곧바로 전환점이 온다
    if (!s.queue.length && !s.outcome.big && !s.days) { const b = turning(s); if (b) { s.queue = [{ id: b.id, big: true, target: s.target }]; s.signalAt = s.turn; } }
  }
  if (!s.queue.length && s.days?.played) { endDays(s); return; } // 돔의 밤이 끝나면 한 해도 끝난다
  if (!s.queue.length && s.days) { s.phase = 'days'; return; } // 달력 속의 사건이 끝나면 그날로 돌아간다
  if (!s.queue.length && !s.retired) {
    if (s.turn >= LAST_TURN) s.queue = [{ id: 'r_page', big: true }];
    else if (s.turn >= SIGNAL_TURN && s.signalAt !== s.turn && !s.big) { // 투어나 돔을 앞둔 해에는 은퇴를 생각하지 않는다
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
  const q = s.queue[0], e = ours(s, findEvent(q.id)), a = asking(s);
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
  if (s.days) s.days.heat += s.buzz - before.buzz;
  hear(s, s.fans - before.fans);
  s.peak = Math.max(s.peak || 0, s.fans);
  if (res.log) s.log.push({ t: when(s), text: fill(s, res.log) });
  s.outcome = { title: fill(s, e.title), label: fill(s, c.label), text, won, big: !!q.big, show, diff: diff(before, s) };
  s.phase = 'outcome';
}

/* ---------- 결말 ---------- */
/* 이름은 "어떤 사람이 되었나", 줄은 "무엇을 이뤘나". 처음 보는 사람도 바로 알 수 있게 쓴다 */
export const ENDINGS = {
  world: { name: '세계를 돈 뮤지션', line: '아시아, 유럽, 아메리카까지 세 번의 월드 투어를 모두 마쳤다.' },
  dome: { name: '돔에 선 사람', line: '표 스무 장을 못 팔던 사람이, 돔 공연의 표 오만 장을 팔았다.' },
  era: { name: '한 시대를 대표한 목소리', line: '큰 사랑을 받았다. 그 시절을 떠올리면 다들 이 노래부터 흥얼거린다.' },
  reunion: { name: '다시 모인 밴드', line: '은퇴하고 몇 년 뒤, 헤어졌던 멤버들과 다시 모였다. 첫 음은 그대로였다.' },
  owner: { name: '라이브하우스 사장', line: '은퇴한 뒤 작은 라이브하우스를 열었다. 신인에게 표를 떠넘기지 않는 가게다.' },
  longrun: { name: '꾸준히 사랑받은 메이저 뮤지션', line: '돔까지는 못 갔다. 그래도 메이저에서 활동하며, 끝까지 표를 사 주는 팬들을 얻었다.' },
  teacher: { name: '음악 선생님', line: '아이들에게 음악을 가르쳤다. 그중 한 명이 가수가 되어 TV에 나왔다.' },
  indie: { name: '인디 음악의 스타', line: '큰 음반사와 계약하지 않고, 스스로 공연을 열어 많은 팬을 모았다.' },
  screen: { name: '영상으로 유명해진 사람', line: '공연장에 온 사람보다 영상을 본 사람이 훨씬 많다. 수십만 명이 얼굴을 안다.' },
  onehit: { name: '한 곡으로 기억되는 뮤지션', line: '이름은 몰라도, 크게 퍼진 그 노래의 후렴은 다들 안다.' },
  house: { name: '동네 라이브하우스의 스타', line: '전국에 이름을 알리지는 못했다. 그래도 라이브하우스에 다니는 사람이라면 다들 안다.' },
  writer: { name: '다른 가수의 곡을 쓰는 사람', line: '무대에서 내려온 뒤로는, 내가 만든 노래를 다른 가수들이 부른다.' },
  weekend: { name: '주말에만 모이는 밴드', line: '평일에는 각자 일을 한다. 토요일이면 모여서 우리끼리 합주한다.' },
  uploader: { name: '혼자 노래를 올리던 사람', line: '크게 알려지지는 않았지만, 올린 영상은 누군가에게 닿았다.' },
  adult: { name: '평범한 생활로 돌아간 사람', line: '음악으로 크게 이름을 알리지는 못했다. 그래도 가끔 옛 노래를 꺼내 듣는다.' },
  quit: { name: '도중에 그만둔 사람', line: '마지막 공연까지 가지 않고, 음악을 그만두기로 했다.' },
};
const FACE = 300000; // 영상으로 유명해진 사람: 팬은 적은데 구독자가 이만큼이다
/** 결말의 이름과 두 문장을 적는다. 예전에 끝난 저장을 열 때도 다시 적는다 */
function tell(s) {
  const e = s.ending, { id } = e;
  Object.assign(e, ENDINGS[id]);
  // 둘째 문장: 끝까지 섰는가, 전성기에 떠났는가, 아니면 헤어진 방식. 도중에 그만뒀거나 다시 모였으면 첫 문장으로 충분하다
  e.how = ['quit', 'reunion'].includes(id) ? '' : HOW[s.flags.till58 ? 'till58' : s.prime ? 'prime' : s.how] || '';
  if (id === 'dome' && s.flags.stadium) e.line = '표 스무 장을 못 팔던 사람이, 지붕 없는 스타디움에서 칠만 명과 노래했다.';
  else if (id === 'dome' && (s.flags.world1 || s.flags.world2 || s.flags.world3)) e.line = '표 스무 장을 못 팔던 사람이, 돔을 채우고 바다 건너로 월드 투어까지 다녀왔다.';
  if (id === 'indie' && s.log.some((x) => x.text.startsWith('메이저 데뷔'))) e.line = '메이저 음반사를 나온 뒤, 인디로 활동하며 많은 팬과 함께했다.';
  if (id === 'screen' && s.subs >= 1000000) e.line = e.line.replace('수십만', '백만');
  if (s.route === 'solo' && (s.flags.masked || quiet(s)) && id === 'screen') e.line = e.line.replace('얼굴을 안다', quiet(s) ? '노래를 안다' : '목소리를 안다');
  if (id === 'era' && quiet(s)) e.name = '한 시대를 대표한 음악가';
  if (id === 'uploader') e.line = s.views >= 1 ? `크게 알려지지는 않았지만, 올린 영상은 모두 합쳐 ${comma(Math.round(s.views))}회 재생됐다.` : '만든 노래를 거의 알리지 못했다. 노래는 아직 내 컴퓨터에 남아 있다.';
  if (s.route !== 'solo' || ['quit', 'adult'].includes(id)) return;
  const way = s.weapon === 'voca' && !s.flags.switched && (s.flags.vself || s.flags.vduo || s.flags.vhaku) && VOCA_LINE[voiceOf(s)];
  if (way) e.line += s.flags.masked ? ` 얼굴을 숨긴 채 ${way}` : ` ${way}`;
  else if (s.flags.masked) e.line += ' 끝까지 아무도 얼굴을 몰랐던 가수다.';
}
/** 무대에서 내려왔으면 그 뒤의 이야기를 보지 않고 끝낼 수 있다 */
export const canFinish = (s) => !!s.how && !s.ending && s.phase === 'outcome' && s.queue.length > 1;
export function finish(s) {
  if (!canFinish(s)) return;
  s.queue = [];
  end(s, null);
  s.phase = 'over';
}
function end(s, id) {
  if (s.ending) return;
  if (!id) {
    // 이룬 성과를 먼저 보고, 그다음 은퇴 뒤에 고른 삶, 마지막으로 남은 것을 본다
    const f = s.flags, peak = s.peak || 0, hit = s.songs.some((x) => x.hit);
    if (f.world1 && f.world2 && f.world3) id = 'world';
    else if (f.dome) id = 'dome';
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
  s.ending = { id, age: age(s) };
  tell(s);
  s.log.push({ t: when(s), text: ENDINGS[id].name });
}

/* ---------- 자동 플레이: 밸런스 검사와 "가지 않은 길" ---------- */
/** smart: true 돈과 체력을 챙긴다, false 아무렇게나, 'video' 챙기면서 틈마다 짧은 영상과 커버를 올린다 */
export function autoStep(s, smart = true) {
  if (s.askAct) nameAct(s, actIdeas(s)[0]);
  if (s.askVocal) nameVocal(s, vocalIdeas(s)[0]);
  if (['birth', 'childout', 'youth'].includes(s.phase)) return nextChild(s);
  if (s.phase === 'child') return chooseChild(s, Math.floor(rnd(s) * childScene(s).choices.length));
  if (s.phase === 'crossroad') return takeRoad(s, rnd(s) < 0.5 ? 'band' : 'solo');
  if (s.phase === 'form') return s.route === 'band' ? formBand(s, '', s.inst || pick(s, PARTS), [0, 1]) : formSolo(s, '', Math.floor(rnd(s) * WEAPONS.length));
  if (s.phase === 'act') {
    const video = (p) => pick(s, videos(s, p).filter((v) => !v.off && (!smart || !v.cost || s.money > v.cost * 2))).id;
    if (!smart) { const { lessons, gear } = shop(s), any = pick(s, [['lessons', pick(s, lessons)], ['gear', pick(s, gear)]]); buy(s, any[0], any[1].id); const p = sample(s, Object.keys(ACTIONS), 2); return spend(s, p, video(p)); }
    const want = [], room = s.money - 200000 * scale(s), left = shop(s), can = (l) => l.filter((x) => !x.off && !x.own && x.price < room); // 생활비를 남기고 산다
    const gear = can(left.gear).pop(), lesson = can(left.lessons).sort((a, b) => s[a.id] - s[b.id])[0];
    if (gear) buy(s, 'gear', gear.id);
    else if (lesson) buy(s, 'lessons', lesson.id);
    const wide = can(left.splurge);
    if (wide.length) buy(s, 'splurge', pick(s, wide).id);
    if (s.body < 30 || s.mental < 25 || s.core < 22) want.push('rest');
    if (s.money < 120000 * scale(s)) want.push('work');
    if (smart === 'video') want.push('promo', pick(s, ['practice', 'write', 'live', 'rest']));
    want.push(...sample(s, ['practice', 'write', 'live', 'promo', 'write', 'live'], 6));
    const two = [...new Set(want)].slice(0, 2);
    return spend(s, two, smart === 'video' ? (s.uploads.at(-1)?.kind === 'short' ? 'cover' : 'short') : video(two), mvSongs(s)[0]?.i);
  }
  if (s.phase === 'days') {
    const t = s.days.stop;
    if (!t) { while (!passDay(s)); return undefined; }
    if (t.kind === 'spark' && t.pick == null) { const { ask } = dayStop(s); if (ask) return answer(s, Math.floor(rnd(s) * ask.length)); }
    if (t.kind === 'plan') { if (smart && s.body < 60) s.days.plan.forEach((p, i) => { if (p === '방송') toggleOff(s, i); }); return startBig(s); }
    return t.kind === 'show' ? goStage(s) : t.pick == null ? pickDay(s, Math.floor(rnd(s) * dayStop(s).choices.length)) : leaveDay(s);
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
  let guard = 900;
  while (o.phase !== 'over' && guard--) autoStep(o);
  return { route: first === 'band' ? 'solo' : 'band', ending: o.ending, maxCrowd: o.maxCrowd, fans: Math.round(o.fans), songs: o.songs.length };
}
