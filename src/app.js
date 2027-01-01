// 화면. 규칙은 전부 engine.js에 있고 여기서는 그리고, 누르고, 저장한다.
import * as G from './engine.js';
import * as P from './pixel.js';
import * as C from './calendar.js';
import { PLAQUES } from './channel.js';
import { singing } from './voca.js';

const app = document.getElementById('app');
const KEY = 'norma20.save';
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (n) => Math.round(n).toLocaleString('ko-KR');
const yen = (n) => `${num(n)}엔`;
/** 조회수와 구독자처럼 큰 수: 1만부터 '3.4만', '120만', '1.2억' */
const big = (n) => (n >= 1e8 ? `${+(n / 1e8).toFixed(1)}억` : n >= 1e4 ? `${n < 1e5 ? Math.floor(n / 1e3) / 10 : num(Math.floor(n / 1e4))}만` : num(n));
/** 결말의 번 돈: '3억 2,480만 엔'. 세기 전에 시작한 판은 알 수 없으니 통장에 남은 돈을 보여 준다 */
const sum = (n) => (n < 1e4 ? yen(n) : `${[n >= 1e8 && `${num(Math.floor(n / 1e8))}억`, Math.floor(n % 1e8 / 1e4) && `${num(Math.floor(n % 1e8 / 1e4))}만`].filter(Boolean).join(' ')} 엔`);
const earned = () => (s.earned == null ? ['통장에 남은 돈', yen(s.money)] : ['평생 번 돈', sum(s.earned)]);
/** 결말의 첫 줄: '밴드, 43세에 은퇴' */
const career = () => `${s.route === 'band' ? '밴드' : '솔로'}, ${s.retired ? `${s.retired}세에 은퇴` : s.ending.id === 'quit' ? `${s.ending.age}세에 그만둠` : `${s.ending.age}세까지 활동`}`;
const cnt = (n, unit) => `${big(n)}${n >= 1e4 ? ' ' : ''}${unit}`;

let s = load();
let screen = 'title'; // title | name | home | nature | game
let ui = {};          // 저장하지 않는 선택 상태

function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); 
    const oldChild = d && d.kid !== 2 && ['child', 'childout'].includes(d.phase); // 어린 시절 구성이 바뀌기 전, 유년기 도중의 저장
    if (d?.queue?.[0]?.id === 'last') Object.assign(d, { queue: [{ id: 'r_page', big: true }], turn: G.LAST_TURN }); // 은퇴가 생기기 전, 예순의 무대에서 멈춘 저장
    return d && d.v === G.SAVE_VERSION && !oldChild ? G.upgrade(d) : null;
  } catch { return null; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 저장이 막힌 브라우저에서도 플레이는 된다 */ } }

// 열여섯 살까지 한 번이라도 가 본 사람은 다음부터 어린 시절을 건너뛸 수 있다
const GROWN = 'norma20.grown';
function markGrown() { if (s?.fork) try { localStorage.setItem(GROWN, '1'); } catch { /* 위와 같다 */ } }
function grown() { try { return !!localStorage.getItem(GROWN); } catch { return false; } }
markGrown();

/* ---------- 조각 ---------- */
const STAT = ['play', 'write', 'stage', 'charm', 'mental', 'body', 'core', 'buzz'];
const DANGER = { mental: 25, body: 22, core: 20 }; // 이보다 낮으면 위험하다
const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
const labelOf = (k) => (k === 'core' ? G.coreLabel(s) : k === 'buzz' ? '화제' : G.LABEL[k]);
/** 스탯 한 칸. from에서 to로 바뀐다. 진한 칸은 남은 것, 옅은 칸은 늘 것, 어두운 칸은 줄 것 */
const meter = (k, from, to = from) => {
  const a = clamp(from), b = clamp(to);
  return `<div class="meter ${b > a ? 'up' : b < a ? 'down' : ''} ${b < DANGER[k] ? 'low' : ''}" style="--lo:${Math.min(a, b)}%;--hi:${Math.max(a, b)}%"><span>${labelOf(k)}</span><b>${a === b ? a : `${a} → ${b}`}</b><i></i></div>`;
};
/** 바뀐 것들. 스탯은 막대로, 팬과 돈과 관계는 작은 표로 */
const diffs = (list) => {
  const stat = STAT.map((k) => list.find((d) => d.k === k)).filter((d) => d && (d.k !== 'core' || s.route)), rest = list.filter((d) => !STAT.includes(d.k));
  return (stat.length ? `<div class="meters">${stat.map((d) => meter(d.k, s[d.k] - d.d, s[d.k])).join('')}</div>` : '')
    + (rest.length ? `<div class="diffs">${rest.map((d) => `<span class="${d.d > 0 ? 'up' : 'down'}">${d.label} ${d.d > 0 ? '+' : '−'}${num(Math.abs(d.d))}${d.k === 'money' ? '엔' : ''}</span>`).join('')}</div>` : '');
};
/** 채널의 댓글 목록. 떠난 멤버는 글 없이 좋아요만 누른다 */
const comments = (list) => `<ul class="says">${list.map((c) => `<li>${c.like ? `<small>공감 ${big(c.like)}</small>` : ''}<b>${esc(c.who)}</b><p>${c.text ? esc(c.text) : '<span class="soft">좋아요만 눌렀다</span>'}</p>${c.on ? `<small>${esc(c.on)}</small>` : ''}</li>`).join('')}</ul>`;
/** 좋아요를 누르고 간 유명인 한 줄 */
const relWord = (r) => (r >= 70 ? '믿는다' : r >= 45 ? '괜찮다' : r >= 25 ? '서먹하다' : '위태롭다');
const top = (t = G.when(s), name = s.act) => `<header class="top"><b>${esc(name)}</b><span>${t}</span></header>`;
const kid = (t) => top(t, s.name);
/** 선택지 밑의 한 줄. 어린 시절은 적힌 만큼 그대로 자라서 숫자를, 어른은 재능에 따라 달라져서 방향만 보인다 */
const gains = (list, exact) => list.map((x) => `<i class="${x.d < 0 ? 'down' : ''}">${x.label} ${exact ? `${x.d < 0 ? '−' : '+'}${num(Math.abs(x.d))}` : x.d < 0 ? '▼' : '▲'}</i>`).join(' ');
const hintLine = (h, exact) => (h.win ? [['성공', h.win], ['실패', h.lose]] : [['', h.sure]]).filter(([, l]) => l.length).map(([t, l]) => `<em>${t ? `${t}: ` : ''}${gains(l, exact)}</em>`).join('');
const choiceList = (e, act) => `<div class="foot choices">${e.choices.map((c, i) => `<button class="stub" data-do="${act}" data-i="${i}"><span>${esc(c.label)}${c.then ? `<em class="then">${esc(c.then)}</em>` : ''}${hintLine(c.hint, act === 'child')}</span><small>${c.odds || ''}</small></button>`).join('')}</div>`;
/** 큰 공연 동안 보이는 객석의 열기 */
const hall = () => (G.onStage(s) ? `<div class="hall"><span>객석의 열기</span><b>${s.show.heat}</b><div class="goal" aria-hidden="true"><i style="width:${s.show.heat}%"></i></div></div>` : '');
const next = (label, act = 'next') => `<div class="foot"><button class="btn" data-do="${act}">${label}</button></div>`;

/* 그림 자리. 화면을 그린 뒤 paintOne이 채운다 */
const px = (kind, arg = '', mood = 'flat', h = 220) => `<canvas class="px" aria-hidden="true" width="384" height="${h}" data-px="${kind}" data-arg="${esc(arg)}" data-mood="${mood}" data-h="${h}"></canvas>`;
const nowAge = () => (s.phase === 'child' ? G.childScene(s).age : s.phase === 'childout' ? s.childAge : G.age(s));
const SCENES = {
  event: (arg, mood) => P.eventScene(s, arg, nowAge(), mood), pick: (arg, mood) => P.pickScene(s, arg, nowAge(), mood), road: (arg) => P.roadScene(s, arg),
  day: () => P.dayScene(s, C.scene(s), nowAge()), born: () => P.bornScene(s), end: () => P.endScene(s), name: P.nameScene, who: P.whoScene,
};
function paintOne(c) {
  const { px: kind, arg, mood, h } = c.dataset;
  P.cast(screen === 'game' ? s.sex : ui.sex);
  if (kind === 'thumb') P.thumb(c, arg);
  else if (kind === 'face') P.face(c, P.mate(arg, nowAge()));
  else P.paint(c, { ...(h && { h: +h }), ...SCENES[kind](arg, mood) });
}
const small = (kind, arg, mood = 'flat') => `<canvas class="px ${kind}" aria-hidden="true" data-px="${kind}" data-arg="${esc(arg)}" data-mood="${mood}"></canvas>`;
const feel = (o) => (o.won === false || o.diff.filter((d) => d.k !== 'money' && d.k !== 'body').reduce((n, d) => n + Math.sign(d.d), 0) < 0 ? (o.diff.some((d) => ['mental', 'core', 'rel'].includes(d.k) && d.d <= -10) ? 'sad' : 'down') : 'smile');
function warning() {
  const m = s.members.find((x) => x.rel < 25);
  if (s.mental < 25) return '멘탈이 바닥이다. 쉬지 않으면 무너질지도 모른다.';
  if (s.body < 22) return '체력이 바닥이다. 무엇을 해도 절반밖에 되지 않는다.';
  if (m) return `${G.josa(m.name, '과')} 사이가 위태롭다.`;
  if (s.core < 20) return s.route === 'solo' ? '요즘 내 노래가 내 것 같지 않다.' : '멤버들이 부쩍 말이 없다.';
  return s.money < 0 ? '통장이 비었다.' : '';
}

const views = {
  title: () => `<section class="screen cover">
    <div class="logo"><p>음악 인생 시뮬레이션</p><h1>노르마 20장</h1></div>
    <div class="foot"><p>첫 공연의 조건은 표 스무 장. 못 팔면 내가 산다.<br>여섯 살부터 예순까지, 한 사람의 음악 인생.</p>${s && s.phase !== 'over' ? `<button class="btn" data-do="resume">이어서 하기 (${esc(s.act || s.name)}, ${s.fork ? G.when(s) : '어린 시절'})</button><button class="btn line" data-do="new">새로 시작하기</button>` : '<button class="btn" data-do="new">새 인생 시작하기</button>'}${s?.phase === 'over' ? `<button class="btn line" data-do="resume">지난 인생의 결말 보기 (${esc(s.act || s.name)})</button>` : ''}
    <p class="soft">이 브라우저에 자동 저장됩니다. 등장하는 사람, 단체, 공연장은 모두 가상입니다.</p></div>
  </section>`,

  // 누구로 살아 볼지 고른다. 능력과 사건은 똑같고 모습만 다르다
  who: () => `<section class="screen stack"><h2 class="lead">누구로 살아 볼까?</h2><p class="soft">능력과 사건은 똑같아요. 주인공의 모습만 달라져요.</p>
    <div class="roads who">${[['f', '여자'], ['m', '남자']].map(([k, name]) => `<button class="${k === 'm' ? 's' : 'b'}" data-do="who" data-k="${k}">${px('who', k, 'flat', 200)}<em>${name}로 산다</em></button>`).join('')}</div></section>`,

  name: () => `<form class="screen stack" data-form="name">
    <h2 class="lead">이름을 지어 주세요</h2>${px('name')}
    <label class="field">이름<input type="text" name="name" maxlength="10" autocomplete="off" placeholder="${FIRST[ui.sex] || FIRST.f}" value="${esc(ui.name || '')}"></label>
    <div class="foot"><button class="btn">다음</button></div></form>`,

  home: () => `<section class="screen stack"><h2 class="lead">어디서 태어날까?</h2>
    <div class="cards">${G.HOMES.map((h) => `<button data-do="home" data-i="${h.id}" aria-pressed="${ui.home === h.id}">${small('thumb', h.id)}<span><b>${h.name}</b><small>${Object.entries(h.fx).map(([k, v]) => `${G.LABEL[k]} +${v}`).join(', ')}</small></span></button>`).join('')}</div>
    <p class="prose">${ui.home ? G.HOMES.find((h) => h.id === ui.home).text : ''}</p>
    <div class="foot"><button class="btn" data-do="toNature" ${ui.home ? '' : 'disabled'}>${ui.home ? '다음' : '집을 골라 주세요'}</button><button class="btn line" data-do="luck">전부 운에 맡긴다</button></div></section>`,

  nature: () => `<section class="screen stack"><h2 class="lead">어떤 아이일까?</h2><p class="soft">타고난 성격은 평생 갑니다.</p>
    <div class="cards natures">${G.NATURES.map((n) => `<button data-do="nature" data-i="${n.id}" aria-pressed="${ui.nature === n.id}"><span><b>${n.name}</b><small>${n.good}</small><small class="bad">${n.bad}</small></span></button>`).join('')}</div>
    <div class="foot"><button class="btn" data-do="born" ${ui.nature ? '' : 'disabled'}>${ui.nature ? '태어난다' : '성격을 골라 주세요'}</button><button class="btn line" data-do="toHome">집 다시 고르기</button></div></section>`,

  birth: () => `<section class="screen stack">${kid('0세')}${px('born')}<p class="tag">${esc(G.josa(s.name, '이'))} 태어난 곳</p><h2>${G.homeOf(s).name}</h2>
    <p class="prose">${G.homeOf(s).text}</p>${G.natureOf(s) ? `<div class="sheet"><h3>${G.natureOf(s).name}</h3><p>${G.natureOf(s).text}</p></div>` : ''}
    <div class="foot"><button class="btn" data-do="grow">여섯 살이 된다</button>${grown() ? '<button class="btn line" data-do="skip">열여섯 살부터 시작한다</button>' : ''}</div></section>`,

  youth: () => `<section class="screen stack">${kid('고1 봄')}${px('event', 'k_youth', 'smile', 170)}<h2>열여섯이 되기까지</h2>
    <ul class="years">${s.log.slice(1).map((x) => `<li><span>${x.t}</span><span>${esc(x.text)}</span></li>`).join('')}</ul>
    <div class="meters">${STAT.slice(0, 6).map((k) => meter(k, s[k])).join('')}</div>
    ${next('고등학생이 된다', 'grow')}</section>`,

  child: () => {
    const e = G.childScene(s);
    return `<section class="screen stack ${e.big ? 'turning' : ''}">${kid(`${e.age}세`)}${px('event', e.id)}${e.big ? '<p class="tag">인생의 갈림길</p>' : ''}<h2>${esc(e.title)}</h2><p class="prose">${esc(e.text)}</p>${choiceList(e, 'child')}</section>`;
  },

  childout: () => `<section class="screen stack">${kid(`${s.childAge}세`)}${px('event', s.seen[s.seen.length - 1], 'smile')}<h2>${esc(s.outcome.label)}</h2><p class="prose">${esc(s.outcome.text)}</p>${diffs(s.outcome.diff)}
    ${next(G.childScene(s) ? '자란다' : '고등학생이 된다', 'grow')}</section>`,

  crossroad: () => `<section class="screen stack turning">${kid('고1 봄')}<p class="tag">인생의 갈림길</p><h2>방과 후, 문 앞에서</h2>
      <p>음악실 문틈으로 서툰 드럼 소리가 샌다. 문에는 ‘멤버 구함’ 종이. 주머니 속 휴대폰에는 어젯밤 이불 속에서 혼자 녹음한 노래가 있다.</p>
      <ul class="past">${s.log.filter((x) => x.t === '8세' || x.t === '13세').map((x) => `<li><b>${x.t}</b> ${esc(x.text)}</li>`).join('')}</ul>
    <div class="roads">
      <button class="b" data-do="road" data-r="band">${px('road', 'band')}<b>음악실 문을 연다</b><span>표 스무 장도, 빚도, 박수도 나눠 갖는다. 혼자서는 낼 수 없는 소리가 난다.</span><em>밴드로 산다</em></button>
      <button class="s" data-do="road" data-r="solo">${px('road', 'solo')}<b>업로드를 누른다</b><span>번 돈도 실패도 전부 내 것이다. 나를 잃지 않는 일이 가장 어렵다.</span><em>솔로로 산다</em></button>
    </div></section>`,

  form: () => (s.route === 'band' ? formBand() : formSolo()),

  act: () => {
    if (s.big && !ui.picks?.includes('live')) ui.picks = ['live', ...(ui.picks || [])].slice(0, 2); // 투어와 돔의 해에는 라이브가 정해져 있다
    const sel = ui.picks || [], era = G.era(s), left = 2 - sel.length, warn = warning();
    const then = sel.length ? G.preview(s, sel, ui.video, ui.song) : s, [few, many] = G.forecast(s), quota = G.norma(s), wares = G.shop(s), open = (l) => l.filter((x) => !x.off && !x.own).length;
    return `<section class="screen act">${top()}
      ${px('pick', sel.at(-1) === 'promo' ? ui.video : sel.at(-1) || '', then.mental < 25 ? 'sad' : then.mental < 45 ? 'down' : 'flat', 200)}
      <div class="meters">${STAT.map((k) => meter(k, s[k], then[k])).join('')}</div>
      <div class="purse"><span>통장 <b class="${s.money < 0 ? 'neg' : ''}">${yen(s.money)}</b></span>${singing(s) ? `<span class="sings">노래 <b>${esc(singing(s))}</b></span>` : ''}${s.members.length ? `<button class="crew" data-do="more" aria-expanded="${!!ui.more}">${ui.more ? '접기' : '멤버'}</button>` : ''}</div>
      <div class="three"><div>팬<b>${cnt(s.fans, '명')}</b></div>${s.uploads.length || s.subs >= 1 ? `<button data-do="channel">구독자<b>${cnt(s.subs, '명')}</b></button>` : '<div class="none">구독자<b>영상 없음</b></div>'}<button data-do="insta">팔로워<b>${cnt(s.fol, '명')}</b></button></div>
      ${ui.more ? `<div class="sheet">${s.members.map((m) => `<div class="mate">${small('face', m.name)}<span><b>${esc(m.name)}</b><small>${m.part}, ${G.traitOf(m.trait).name}</small></span><em class="${m.rel < 25 ? 'neg' : ''}">${relWord(m.rel)}</em></div>`).join('')}</div>` : ''}
      ${G.family(s) ? `<p class="soft">${esc(G.family(s))}</p>` : ''}
      ${G.hype(s) ? `<p class="soft"><b>흥행 ${G.hype(s)}단계</b> ${G.hype(s) >= G.HYPE.max ? '가장 뜨거운 때다. 큰 제안이 빨리 온다.' : G.hype(s) >= G.HYPE.full ? '노래나 영상이 퍼지면 더 오른다.' : '매진을 이어 가면 큰 제안이 빨리 온다.'}</p>` : ''}
      ${warn ? `<p class="warn">${warn}</p>` : ''}
      <h3>${s.big ? `${s.big === 'dome' ? '돔을 앞둔' : G.abroad(s) ? `${G.abroad(s).name} 투어를 떠나는` : '투어를 떠나는'} ${era.years < 1 ? '반년' : era.name}. 라이브와 함께 무엇을 할까?` : `${era.years < 1 ? '이번 반년' : `앞으로 ${era.name}`}, 무엇에 쓸까?`}</h3>
      <div class="acts">${Object.entries(G.ACTIONS).map(([k, a]) => `<button data-do="pick" data-k="${k}" aria-pressed="${sel.includes(k)}"><img src="art/ic_${k}.png" alt=""><span><b>${a.name}</b><small>${k === 'live' && s.big ? (s.big === 'dome' ? '돔 공연' : '도시를 돈다') : k === 'live' ? `할당 ${num(quota)}장<br><span class="${many < quota ? 'risk' : ''}">예상 ${few === many ? '' : `${num(few)}~`}${num(many)}장</span>` : k === 'promo' && ui.video ? `${G.videoName(s, ui.video)}${ui.video === 'mv' ? `<br><span class="cut">${ui.song < 0 ? '이번에 만들 새 곡' : esc(s.songs[ui.song].title)}</span>` : ''}` : k === 'promo' && !s.uploads.length ? '첫 영상을 올린다' : TILE[k]}</small></span>${sel.includes(k) ? `<strong>${sel.indexOf(k) + 1}</strong>` : ''}</button>`).join('')}</div>
      <div class="store" role="group" aria-label="가게">
        ${[['lessons', '배우기', s.lesson === s.turn ? '이번에는 배웠다' : ''], ['gear', '장비', wares.gear.every((x) => x.own) ? '전부 샀다' : ''], ...(wares.splurge.length ? [['splurge', '크게 쓰기', s.splurged === s.turn ? '이번에는 썼다' : '']] : [])].map(([k, name, done]) => `<button data-do="shop" data-k="${k}"><b>${name}</b><span>${done || (open(wares[k]) ? `${open(wares[k])}가지 살 수 있다` : '통장이 모자라다')}</span></button>`).join('')}</div>
      <div class="foot">${sel.length ? `<p class="soon">그다음 통장 약 ${yen(Math.round(then.money / 1000) * 1000)}, 팬 약 ${num(then.fans)}명, 팔로워 약 ${cnt(then.fol, '명')}</p>` : ''}<button class="btn" data-do="act" ${left ? 'disabled' : ''}>${left ? `${left}개 더 골라 주세요` : `${era.name}을 보낸다`}</button></div></section>`;
  },

  // 달력. 글과 칸은 calendar.js가 만든다
  days: () => (s.days.stop ? C.stopped(s, dayUi()) : C.running(s, dayUi())),

  // 채널을 골랐을 때: 무엇을 올릴지 고른다
  video: () => `<section class="screen stack">${top()}<h2 class="lead">무엇을 올릴까?</h2>
    <div class="cards videos">${G.videos(s, others()).map((v) => `<button data-do="video" data-k="${v.id}" aria-pressed="false" ${v.off ? 'disabled' : ''}>${small('thumb', v.id)}<span><b>${v.name}</b>${v.odds ? `<em>${v.odds}</em>` : v.cost ? `<em>${cnt(v.cost, '엔')}</em>` : ''}<small>${v.off || `${v.gain}<br>${v.lose}`}</small>${v.again ? `<small class="neg">마지막에 올린 것도 ${v.name}이라 덜 본다</small>` : ''}</span></button>`).join('')}</div>
    <div class="foot"><button class="btn line" data-do="back">활동으로 돌아가기</button></div></section>`,

  // 뮤직비디오를 골랐을 때: 어떤 곡으로 찍을지 고른다
  mv: () => `<section class="screen stack">${top()}<h2 class="lead">어떤 곡으로 찍을까?</h2>
    <p class="soft">아직 뮤직비디오가 없는 곡이에요. 완성도가 높을수록 결과가 좋아요. 제작비는 어느 곡이든 ${yen(G.mvCost(s))}이에요.</p>
    <div class="cards videos songs">${G.mvSongs(s, others()).map((x) => `<button data-do="mv" data-i="${x.i}"><span>${x.i < 0 ? '<b>이번에 만들 새 곡</b><small>완성도는 곡이 나와야 알 수 있다</small>' : `<b>${esc(x.title)}</b><em>완성도 ${x.q}</em><small>${x.say}</small>`}</span></button>`).join('')}</div>
    <div class="foot"><button class="btn line" data-do="tovideo">다른 영상 고르기</button></div></section>`,

  // 가게: 번 돈으로 배우고, 장비를 산다
  shop: () => {
    const { lessons, gear, splurge } = G.shop(s), own = gear.filter((x) => x.own), shut = G.vault(s);
    const card = (x, kind) => `<button data-do="buy" data-k="${kind}" data-i="${x.id}" ${x.off ? 'disabled' : ''}>${kind === 'lessons' ? small('thumb', `to_${x.id}`) : ''}<span><b>${x.name}</b><em>${cnt(x.price, '엔')}</em><small>${gains(kind === 'splurge' ? x.up : x.up.filter((u) => u.d > 0), true)}${x.more ? `${x.up.length ? '<br>' : ''}${x.more}` : ''}</small>${x.off ? `<small class="neg">${x.off}</small>` : ''}</span></button>`;
    return `<section class="screen stack">${top()}<h2 class="lead">무엇에 쓸까?</h2>
      <div class="till"><p>통장 <b class="${s.money < 0 ? 'neg' : ''}">${yen(s.money)}</b></p><div class="meters">${STAT.slice(0, 6).map((k) => meter(k, s[k])).join('')}</div><p role="status" class="got">${ui.got ? esc(ui.got) : ''}</p></div>
      <h3 id="lessons">배우기</h3><p class="soft">${G.era(s).name}에 하나만 배울 수 있어요. 재능의 한계에 가까울수록 덜 늘어요.</p>
      <div class="cards videos shop">${lessons.map((x) => card(x, 'lessons')).join('')}</div>
      <h3 id="gear">장비</h3><p class="soft">한 번 사면 끝까지 쓰고, 재능의 한계도 함께 올라요.</p>
      <div class="cards videos shop gear">${gear.filter((x) => !x.own).map((x) => card(x, 'gear')).join('')}</div>
      ${shut ? `<div class="sheet shut"><b>아직 잠겨 있는 것</b><p>추가 장비 ${shut.gear}개, 크게 쓰기 ${shut.splurge}가지</p><p class="soft">둘 중 하나를 이루면 열려요.</p><ul><li>기본 장비 ${shut.all}개를 모두 산다<span>지금 ${shut.own}개</span></li><li>팬이 ${cnt(shut.fans, '명')}을 넘는다<span>가장 많을 때 ${cnt(shut.peak, '명')}</span></li></ul></div>` : ''}
      ${splurge.length ? `<h3 id="splurge">크게 쓰기</h3><p class="soft">${G.era(s).name}에 하나씩, 몇 번이고 할 수 있어요.</p><div class="cards videos shop gear">${splurge.map((x) => card(x, 'splurge')).join('')}</div>` : ''}
      ${own.length ? `<h3>가진 것</h3><p>${own.map((x) => x.name).join(', ')}</p>` : ''}
      <div class="foot"><button class="btn line" data-do="back">활동으로 돌아가기</button></div></section>`;
  },

  // 채널 화면: 구독자, 요즘 여론, 새 댓글, 올린 영상. 영상을 누르면 그 영상의 댓글이 펼쳐진다
  channel: () => {
    const list = s.uploads.map((u, at) => ({ u, at })).reverse(), best = s.uploads.reduce((a, b) => (!a || b.views > a.views ? b : a), null), v = G.voice(s);
    const goal = s.flags.ads ? PLAQUES.find((p) => !s.flags[`plaque${p.need}`]) : { need: G.TUBE.adFrom };
    const says = list.slice(0, 3).flatMap(({ u, at }) => u.says.slice(0, G.shown(s, at)).map((c) => ({ ...c, on: G.uploadTitle(s, u) })));
    return `<section class="screen stack">${top()}
      <div class="tube"><p><b>${big(s.subs)}</b>명이 구독</p><p class="soft">영상 ${list.length}개, 조회 ${cnt(s.views, '회')}</p>
        ${goal ? `<div class="goal" aria-hidden="true"><i style="width:${Math.min(100, (s.subs / goal.need) * 100)}%"></i></div><p class="soft">${goal.name ? `${goal.name} 명 기념패까지` : '광고가 붙는 1,000명까지'} ${cnt(Math.max(0, goal.need - s.subs), '명')}</p>` : '<p class="soft">100만 명 기념패를 받은 채널</p>'}</div>
      <div class="voice"><small>요즘 여론</small><b>${v.line}</b>${v.good ? `<div class="mood" aria-hidden="true"><i style="flex:${v.good}"></i><i style="flex:${v.ask}"></i><i style="flex:${v.bad}"></i></div>
        <p><span>좋다 ${v.good}%</span><span>궁금하다 ${v.ask}%</span><span>아쉽다 ${v.bad}%</span></p>` : ''}</div>
      ${says.length ? `<h3>새 댓글</h3>${comments(says)}` : ''}
      <h3>올린 영상</h3>
      ${list.length ? `<ul class="uploads">${list.map(({ u, at }) => `<li><button data-do="clip" data-i="${at}" aria-expanded="${ui.clip === at}">${small('thumb', u.kind)}<span><b>${esc(G.uploadTitle(s, u))}</b><small>${u.t}, 조회 ${cnt(u.views, '회')}</small>${u === best && list.length > 2 ? '<em>가장 많이 본 영상</em>' : ''}</span><small>댓글 ${big(G.talkCount(u))}</small></button>${ui.clip === at ? comments(u.says.slice(G.shown(s, at))) : ''}</li>`).join('')}</ul>` : '<p class="soft">아직 올린 영상이 없어요. 활동에서 채널을 고르면 첫 영상을 올려요.</p>'}
      <div class="foot"><button class="btn line" data-do="back">활동으로 돌아가기</button></div></section>`;
  },

  // 별스타그램 화면: 팔로워, 팔로워가 돕는 것, 내가 쓴 글과 답글
  insta: () => {
    const stars = G.likers(s), list = [...s.wrote].reverse(), reach = s.fol < 1000 ? '동네 안' : s.fol < 20000 ? '옆 동네까지' : s.fol < 300000 ? '전국' : '바다 건너까지', fade = s.fol < 100 ? '보통' : s.fol < 10000 ? '조금 느리다' : '느리다';
    const what = (w) => (w.sell ? ['up', `표 +${w.sell}장`] : w.fol ? [w.fol > 0 ? 'up' : 'down', `팔로워 ${w.fol > 0 ? '+' : '−'}${num(Math.abs(w.fol))}`] : w.fans > 0 ? ['up', `팬 +${num(w.fans)}`] : null);
    return `<section class="screen stack">${top()}
      <div class="tube"><p><b>${big(s.fol)}</b>명이 팔로우</p><p class="soft">별스타그램에 쓴 글 ${s.wrote.length}개</p></div>
      <div class="does"><div><span>공연에 미리 나가는 표</span><b>약 ${num(G.early(s))}장</b></div><div><span>화제가 식는 속도</span><b>${fade}</b></div><div><span>글이 번지는 범위</span><b>${reach}</b></div></div>
      <h3>좋아요를 누르고 간 유명인 ${stars.length}/${G.STAR_COUNT}</h3>
      ${stars.length ? `<ul class="mine stars">${[...stars].reverse().map((x) => `<li><b>${x.who}</b><p>${x.text}</p><q>${x.tip}</q></li>`).join('')}</ul>` : ''}
      <p class="soft">${stars.length < G.STAR_COUNT ? '팔로워가 늘면 더 찾아와요. ' : '모두 다녀갔어요. '}누구를 닮았는지는 상상에 맡길게요.</p>
      <h3>내가 쓴 글</h3>
      ${list.length ? `<ul class="mine">${list.map((w) => { const d = what(w); return `<li><small><span>${w.t}</span>${d ? `<span class="${d[0]}">${d[1]}</span>` : ''}</small><p>${esc(w.text)}</p><q>${esc(w.who)}: ${esc(w.a)}</q></li>`; }).join('')}</ul>` : `<p class="soft">아직 쓴 글이 없어요. 달력을 보내다 보면 글을 쓸 날이 와요.</p>`}
      <div class="foot"><button class="btn line" data-do="back">활동으로 돌아가기</button></div></section>`;
  },

  naming: () => {
    const ideas = (list) => `<p class="soft">떠오르지 않으면 여기서 골라도 된다</p><div class="chips">${list.map((t) => `<button type="button" data-do="idea" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
    if (s.askAct) return `<section class="screen stack">${top()}${px('pick', 'rest', 'smile', 200)}
      <h2>밴드의 이름은?</h2><p class="prose">멤버가 생겼다. 이제 이름만 남았다.</p>
      <form class="stack naming" data-form="song"><label class="field">밴드 이름<input type="text" name="title" maxlength="14" autocomplete="off" placeholder="직접 짓기"></label>
      ${ideas(G.actIdeas(s))}<div class="foot"><button class="btn" disabled>이 이름으로 시작한다</button></div></form></section>`;
    if (s.askVocal) return `<section class="screen stack">${top()}${px('pick', 'write', 'smile', 200)}
      <h2>함께할 보컬의 이름은?</h2><p class="prose">앞으로 내가 만든 노래는 이 사람이 부른다.</p>
      <form class="stack naming" data-form="song"><label class="field">보컬 이름<input type="text" name="title" maxlength="10" autocomplete="off" placeholder="직접 짓기"></label>
      ${ideas(G.vocalIdeas(s))}<div class="foot"><button class="btn" disabled>이 사람과 함께한다</button></div></form></section>`;
    const i = G.unnamed(s), song = s.songs[i], done = s.phase === 'report' && s.report.song === i;
    return `<section class="screen stack">${top(done ? s.report.when : undefined)}${px('pick', 'write', 'smile', 200)}
      <h2>새 곡의 이름은?</h2><p class="prose">${done && s.uploads[s.report.video?.at]?.song === i ? '곡이 완성됐다. 이 이름으로 뮤직비디오도 나간다.' : '곡이 완성됐다. 이제 이름만 남았다.'}</p>
      <form class="stack naming" data-form="song"><label class="field">곡 이름<span class="soft">완성도 ${song.q}</span><input type="text" name="title" maxlength="20" autocomplete="off" placeholder="직접 짓기"></label>
      ${ideas(G.titleIdeas(s, i))}
      <div class="foot"><button class="btn" disabled>이 이름으로 낸다</button></div></form></section>`;
  },

  report: () => {
    const r = s.report, l = r.live, v = r.video, song = r.song != null ? s.songs[r.song] : null, n = l && Math.min(20, l.quota);
    return `<section class="screen stack">${top(r.when)}
      ${px('pick', l?.venue === '돔' ? 'mv' : l ? 'live' : v ? v.kind : r.picks[r.picks.length - 1], l && l.sold < l.quota ? 'down' : 'smile', l && song ? 168 : 220)}
      ${l ? `<div class="sheet gate"><div class="sold"><span><b>${num(l.sold)}</b>명</span><span>${l.venue}<br>${l.sold >= l.cap ? '매진' : `표 할당 ${num(l.quota)}장`}</span></div>
        <div class="tickets" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--n:${i}" class="${i < Math.round(Math.min(1, l.sold / l.quota) * n) ? '' : 'no'}"></i>`).join('')}</div>
        <p>${l.sold < l.quota ? `하루에 ${num(l.quota - l.sold)}장이 모자랐다.` : l.sold > l.quota ? '할당을 넘긴 만큼 절반을 돌려받았다.' : '정확히 할당만큼. 번 돈도 잃은 돈도 없다.'}
        ${l.mine ? `${l.people > 1 ? `${l.people}명이 나눠 ` : '혼자 '}<b>${yen(Math.abs(l.mine))}${l.people > 1 ? '씩' : '을'} ${l.mine < 0 ? '물어냈다' : '벌었다'}.</b>` : ''}</p></div>` : ''}
      ${song ? `<div class="sheet newsong"><span>${song.hit ? '갑자기 퍼지고 있는 새 곡' : '새 곡'}</span><span class="soft">완성도 ${song.q}</span><b>${esc(song.title)}</b></div>` : ''}
      ${v ? `<div class="sheet gate"><div class="sold"><span><b>${big(v.views)}</b>회</span><span>${esc(G.uploadTitle(s, s.uploads[v.at]))}<br>${v.won ? (v.kind === 'mv' ? `완성도 ${s.songs[s.uploads[v.at].song].q}, 널리 퍼졌다` : v.kind === 'short' ? '터졌다' : '좋은 밤이었다') : v.won === false ? (v.kind === 'short' ? '조용히 지나갔다' : '말실수를 했다') : v.kind === 'mv' ? `완성도 ${s.songs[s.uploads[v.at].song].q}` : G.videoName(s, v.kind)}</span></div>
        <p>새 구독자 <b>${num(v.subs)}명</b>${v.gift ? `, 후원금 <b>${yen(v.gift)}</b>` : ''}</p>
        <ul class="talk">${v.talk.map((t) => (t.who ? `<li><b>${esc(t.who)}</b><br>${esc(t.text) || '좋아요만 눌렀다'}</li>` : `<li>${t}</li>`)).join('')}</ul></div>` : ''}
      ${r.lines.map((t) => `<p>${esc(t)}</p>`).join('')}${r.ad ? `<p>지난 영상까지 모두 ${cnt(r.ad.views, '회')} 재생됐다. 광고로 ${yen(r.ad.money)}이 들어왔다.</p>` : ''}
      ${diffs(r.diff)}${r.heat?.length ? `<p class="heat"><b>화제</b>${r.heat.map((x) => `<span>${x.label} <i class="${x.d > 0 ? 'up' : 'down'}">${x.d > 0 ? '+' : '−'}${Math.abs(x.d)}</i></span>`).join('')}</p>` : ''}${r.posts ? `<div class="feed"><h3>별스타그램</h3>
        ${r.posts.map((p) => `<div><b>${esc(p.who)}</b><small>공감 ${big(p.like)}</small><p>${esc(p.text)}</p></div>`).join('')}</div>` : r.comment ? `<p class="quote">${r.comment}</p>` : ''}
      ${next('다음')}</section>`;
  },

  // 유명인이 좋아요를 누르고 간 날. 결과 화면 다음에 따로 뜬다
  star: () => {
    const r = s.report, x = G.starOf(r.star), n = s.liked.length;
    return `<section class="screen stack turning">${top(r.when)}${px('event', 'n_like', 'smile')}<p class="tag">별스타그램 알림</p>
      <div class="liked"><i aria-hidden="true">♥</i><p><b>${x.who}</b> 님이 내 글에 좋아요를 눌렀습니다.</p></div>
      <p class="prose">${x.text}</p><p class="soft">누구일까? ${x.tip}.</p>
      <p class="heat">${r.starFol > 0 ? `<span>팔로워 <i class="up">+${num(r.starFol)}</i></span>` : ''}<span>화제 <i class="up">+5</i></span></p>
      <p class="soft">좋아요를 누르고 간 유명인 ${n}/${G.STAR_COUNT}명. 활동 화면에서 팔로워를 누르면 모두 볼 수 있어요.</p>
      ${next('다음')}</section>`;
  },

  event: () => {
    const e = G.currentEvent(s);
    return `<section class="screen stack ${e.big ? 'turning' : ''}">${top()}${px('event', G.eventPic(s))}${hall()}${e.big ? `<p class="tag">${e.tag}</p>` : ''}<h2>${esc(e.title)}</h2><p class="prose">${esc(e.text)}</p>${e.note ? `<p class="note">${e.note}</p>` : ''}${choiceList(e, 'choose')}</section>`;
  },

  outcome: () => {
    const o = s.outcome;
    return `<section class="screen stack">${top()}${px('event', G.eventPic(s), feel(o))}${hall()}<h2>${esc(o.label)}</h2><p class="prose">${esc(o.text)}</p>
      ${o.show ? `<div class="sheet"><h3>${o.show.night}</h3><p>${o.show.text}</p></div>` : ''}${diffs(o.diff)}
      ${G.canFinish(s) ? '<div class="foot"><button class="btn" data-do="finish">여기서 마치고 결과 보기</button><button class="btn line" data-do="next">은퇴 뒤의 이야기도 보기</button></div>' : next(s.ending ? '이야기의 끝으로' : '다음')}</section>`;
  },

  over: () => {
    const e = s.ending, songs = [...s.songs].sort((a, b) => b.q - a.q).slice(0, 6);
    s.untaken ||= s.lived && s.lived.route !== s.firstRoute ? s.lived : G.otherRoad(s);
    const o = s.untaken;
    return `<section class="screen stack">${top(`${e.age}세`)}${px('end')}
      <div class="ending"><p class="tag">${career()}</p><h1>${esc(s.act)}</h1><h2>${e.name}</h2><p>${e.line}</p>${e.how ? `<p>${e.how}</p>` : ''}</div>
      <div class="nums"><div><span>최대 관객</span><b>${num(s.maxCrowd)}명</b></div><div><span>전성기 팬</span><b>${num(s.peak || s.fans)}명</b></div><div><span>구독자</span><b>${num(s.subs)}명</b></div><div><span>노래</span><b>${s.songs.length}곡</b></div><div class="all"><span>${earned()[0]}</span><b>${earned()[1]}</b></div></div>
      ${songs.length ? `<div class="sheet"><h3>남긴 노래</h3><ol>${songs.map((x) => `<li>${esc(x.title)}</li>`).join('')}</ol></div>` : ''}
      <button class="btn" data-do="image">결과 이미지 저장</button><button class="btn line" data-do="copy">결과 글 복사</button><p role="status" class="soft">${ui.msg || ''}</p>
      <h2>지나온 길</h2><ul class="years">${s.log.map((x) => `<li><span>${x.t}</span><span>${esc(x.text)}</span></li>`).join('')}</ul>
      <div class="sheet stack"><h2>그날 다른 쪽을 골랐다면</h2>
        <p>${o.route === 'band' ? '음악실 문을 연' : '업로드 버튼을 누른'} ${esc(G.josa(s.name, '은'))} ${o.ending.age}세에 <b>‘${o.ending.name}’</b>에 닿았다. 노래 ${o.songs}곡, 가장 많았던 관객은 ${num(o.maxCrowd)}명.</p>
        <p class="soft">${o.real ? '직전에 당신이 직접 살아 본 길이에요.' : '같은 사람, 같은 날에서 출발한 여러 가능성 중 하나예요.'}</p>
        <button class="btn line" data-do="other">그 갈림길로 돌아가기</button></div>
      <button class="link" data-do="new">다른 사람으로 다시 시작</button></section>`;
  },
};
const TILE = { practice: '연주와 무대가 는다', write: '새 곡이 생긴다', promo: '영상을 골라 올린다', work: '돈을 번다', rest: '체력과 멘탈이 찬다' };

function formBand() {
  const crew = ui.crew || [], part = (ui.part ??= s.inst);
  return `<form class="screen stack" data-form="band"><h2 class="lead">누구와 시작할까?</h2>
    <div class="cards">${s.applicants.map((a, i) => { const t = G.traitOf(a.trait); return `<button type="button" data-do="crew" data-i="${i}" aria-pressed="${crew.includes(i)}">${small('face', a.name)}<span><b>${a.name}</b><small>${t.name}. ${t.desc}</small></span></button>`; }).join('')}</div>
    <h3>내 파트</h3>${s.inst ? `<p class="soft">어릴 때 몸에 익은 건 ${s.inst}. 그대로 고르면 연주가 더 좋아져요.</p>` : ''}<div class="chips">${G.PARTS.map((p) => `<button type="button" data-do="part" data-p="${p}" aria-pressed="${part === p}">${p}</button>`).join('')}</div>
    <label class="field">밴드 이름<input type="text" name="act" maxlength="14" autocomplete="off" placeholder="비워 두면 멤버들이 정해요" value="${esc(ui.act || '')}"></label>
    <div class="foot"><button class="btn" ${part && crew.length === 2 ? '' : 'disabled'}>${crew.length < 2 ? `${2 - crew.length}명 더 골라 주세요` : part ? '첫 합주를 한다' : '내 파트를 골라 주세요'}</button></div></form>`;
}
function formSolo() {
  return `<form class="screen stack" data-form="solo"><h2 class="lead">어떻게 시작할까?</h2>
    <div class="cards">${G.WEAPONS.map((w, i) => `<button type="button" data-do="weapon" data-i="${i}" aria-pressed="${ui.weapon === i}">${small('thumb', ['write', 'street', 'cover', 'stream'][i])}<span><b>${w.name}</b><small>${w.desc}</small></span></button>`).join('')}</div>
    <label class="field">활동명<input type="text" name="act" maxlength="14" autocomplete="off" placeholder="비워 두면 본명 (${esc(s.name)})" value="${esc(ui.act || '')}"></label>
    <div class="foot"><button class="btn" ${ui.weapon == null ? 'disabled' : ''}>${ui.weapon == null ? '하나를 골라 주세요' : '업로드'}</button></div></form>`;
}

/* ---------- 달력을 흘려보내기 ---------- */
const SPEED = 'norma20.speed', calm = matchMedia('(prefers-reduced-motion: reduce)');
let speed = 1, held = false, timer = 0, seen = {};
try { speed = +localStorage.getItem(SPEED) || 1; } catch { /* 저장이 막혀도 1배로 흐른다 */ }
const dayUi = () => ({ esc, num, meter, top, gains, speed, held, px: (h) => px('day', '', 'flat', h) });
/** 하루를 보내고 다음 날을 예약한다. 멈출 일이 생기면 화면을 새로 그린다 */
function tick() {
  timer = 0;
  if (screen !== 'game' || s?.phase !== 'days' || s.days.stop || held) return;
  if (document.hidden) { timer = setTimeout(tick, 500); return; } // 다른 창을 보는 동안에는 날이 가지 않는다
  const note = s.days.note;
  if (G.passDay(s)) { save(); render(); return; }
  if (s.days.note !== note) { save(); paintOne(app.querySelector('canvas[data-px=day]')); }
  C.refresh(s, dayUi(), app, seen);
  timer = setTimeout(tick, C.pace(s) / speed);
}
function flow() { clearTimeout(timer); timer = 0; if (screen === 'game' && s?.phase === 'days' && !s.days.stop && !held && !G.asksName(s)) { if (calm.matches) toStop(); else timer = setTimeout(tick, 500 / speed); } }
/** 멈출 일이 있는 날까지 한 번에 */
function toStop() { held = false; while (!G.passDay(s)); go(); }

/* ---------- 키패드 ---------- */
/* 휴대폰 키패드가 뜨면 화면 높이가 줄어든다. 글을 쓰는 동안에는 줄어든 높이를 무시해서 아래 버튼을 제자리에 둔다 */
let full = 0, wide = 0;
function fit() {
  const typing = document.activeElement?.matches('input'), turned = innerWidth !== wide; // 폭이 바뀌면 화면을 돌린 것이다
  full = typing && !turned ? Math.max(full, innerHeight) : innerHeight;
  wide = innerWidth;
  document.documentElement.style.setProperty('--full', `${full}px`);
  if (typing && innerHeight < full) document.activeElement.scrollIntoView({ block: 'nearest' }); // 쓰는 칸은 키패드에 가리지 않게 올린다
}
addEventListener('resize', fit);
fit();

/* ---------- 그리기와 입력 ---------- */
function render(keep) {
  const v = screen === 'game' ? (s.phase !== 'outcome' && G.asksName(s) ? 'naming' : (s.phase === 'act' && ui.page) || (s.phase === 'report' && s.report.liked ? 'star' : s.phase)) : screen; // 새 곡은 이름을 정해야 다음으로 넘어간다
  document.body.dataset.route = (screen === 'game' && s.route) || '';
  document.body.dataset.view = v;
  document.querySelector('meta[name=theme-color]').content = v === 'title' ? '#110921' : '#ffffff';
  const focus = keep && document.activeElement?.dataset ? { ...document.activeElement.dataset } : null, y = window.scrollY;
  app.innerHTML = views[v]();
  app.querySelectorAll('canvas[data-px]').forEach(paintOne);
  if (keep) window.scrollTo(0, y); // 아이폰처럼 눌러도 버튼에 초점이 가지 않는 브라우저에서도 보던 자리를 지킨다
  if (focus?.do) {
    [...app.querySelectorAll(`[data-do="${focus.do}"]`)].find((b) => ['i', 'k', 'p'].every((x) => b.dataset[x] === focus[x]))?.focus({ preventScroll: true });
  } else if (!keep) { window.scrollTo(0, 0); (app.querySelector('[autofocus]') || app).focus({ preventScroll: true }); }
  flow();
}
function go() { ui = {}; save(); markGrown(); render(); }
const FIRST = { f: '하나', m: '하루' }; // 이름을 비워 두면 쓰는 이름
function birth(born) { s = G.newPerson((Math.random() * 2 ** 31) | 0, ui.name || FIRST[ui.sex] || FIRST.f, { ...born, sex: ui.sex || 'f' }); screen = 'game'; go(); }
const toggle = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x].slice(-2));

/** 투어와 돔의 해에는 라이브를 뺄 수 없다 */
const withLive = (list) => (s.big && !list.includes('live') ? ['live', ...list.slice(-1)] : list);
/** 지금 채널을 고르면 함께 남는 활동. 둘까지만 고를 수 있어서 먼저 고른 것이 빠진다 */
const others = () => (s.big ? [] : (ui.picks || []).slice(-1));
/** 고른 활동을 바꾼다. 작곡을 취소해서 뮤직비디오를 찍을 곡이 없어지면 채널도 함께 취소한다 */
function choosePicks(list) {
  if (list.includes('promo') && (G.videos(s, list).find((v) => v.id === ui.video)?.off || (ui.video === 'mv' && ui.song < 0 && !list.includes('write')))) list = list.filter((k) => k !== 'promo');
  if (!list.includes('promo')) ui.video = null;
  ui.picks = list;
}

/** 올릴 영상을 정하고 활동 화면으로 돌아간다 */
function film() { ui.page = null; choosePicks(withLive(toggle(ui.picks || [], 'promo'))); render(); app.querySelector('[data-k=promo]').focus(); }
const actions = {
  speed: (d) => { speed = +d.v; try { localStorage.setItem(SPEED, speed); } catch { /* 위와 같다 */ } app.querySelectorAll('[data-do=speed]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.v === speed)); flow(); },
  hold: () => { held = !held; app.querySelector('[data-do=hold]').textContent = held ? '다시 흐르게' : '잠깐 멈춤'; flow(); },
  skipDays: () => toStop(),
  day: (d) => { G.pickDay(s, +d.i); go(); },
  reply: (d) => { G.answer(s, +d.i); go(); },
  onward: () => { G.leaveDay(s); go(); },
  stage: () => { G.goStage(s); go(); },
  off: (d) => { G.toggleOff(s, +d.i); save(); render(true); app.querySelector(`[data-do=off][data-i="${d.i}"]`).focus({ preventScroll: true }); },
  depart: () => { G.startBig(s); held = false; go(); },
  new: () => { screen = 'who'; ui = {}; render(); },
  who: (d) => { ui.sex = d.k; screen = 'name'; render(); },
  home: (d) => { ui.home = d.i; render(true); },
  nature: (d) => { ui.nature = d.i; render(true); },
  toNature: () => { screen = 'nature'; render(); },
  toHome: () => { screen = 'home'; render(); },
  luck: () => birth(),
  born: () => birth({ home: ui.home, nature: ui.nature }),
  skip: () => { G.skipChild(s); go(); },
  more: () => { ui.more = !ui.more; render(true); },
  resume: () => { screen = 'game'; render(); },
  grow: () => { G.nextChild(s); go(); },
  child: (d) => { G.chooseChild(s, +d.i); go(); },
  road: (d) => { G.takeRoad(s, d.r); go(); },
  part: (d) => { ui.act = app.querySelector('[name=act]').value; ui.part = d.p; render(true); },
  crew: (d) => { ui.act = app.querySelector('[name=act]').value; ui.crew = toggle(ui.crew || [], +d.i); render(true); },
  weapon: (d) => { ui.act = app.querySelector('[name=act]').value; ui.weapon = +d.i; render(true); },
  pick: (d) => {
    if (d.k === 'live' && s.big) return;
    if (d.k === 'promo' && !ui.picks?.includes('promo')) { ui.page = 'video'; return render(); }
    choosePicks(withLive(toggle(ui.picks || [], d.k))); render(true);
  },
  video: (d) => { if (d.k === 'mv') { ui.page = 'mv'; return render(); } ui.video = d.k; film(); },
  mv: (d) => { ui.video = 'mv'; ui.song = +d.i; film(); },
  tovideo: () => { ui.page = 'video'; render(); },
  channel: () => { ui.page = 'channel'; render(); },
  insta: () => { ui.page = 'insta'; render(); },
  shop: (d) => { ui.page = 'shop'; ui.got = ''; render(); if (d.k !== 'lessons') document.getElementById(d.k).scrollIntoView(); },
  buy: (d) => { ui.got = G.buy(s, d.k, d.i); choosePicks(ui.picks || []); save(); render(true); },
  clip: (d) => { ui.clip = ui.clip === +d.i ? null : +d.i; render(true); },
  back: () => { ui.page = null; render(); },
  act: () => { held = false; seen = {}; G.spend(s, ui.picks, ui.video, ui.song); go(); },
  idea: (d) => { const f = app.querySelector('[data-form=song]').elements.title; f.value = d.t; f.dispatchEvent(new Event('input', { bubbles: true })); },
  next: () => { if (s.phase === 'report' && s.report.star && !s.report.liked) s.report.liked = true; else G.next(s); go(); }, // 좋아요를 받은 때에는 알림 화면을 먼저 보여 준다
  finish: () => { G.finish(s); go(); },
  choose: (d) => { G.choose(s, +d.i); go(); },
  other: () => {
    const f = s.fork, lived = { route: s.firstRoute, ending: s.ending, maxCrowd: s.maxCrowd, songs: s.songs.length, real: true };
    s = JSON.parse(f); s.fork = f; s.lived = lived; go();
  },
  copy: async () => {
    const e = s.ending;
    const t = `[노르마 20장] ${s.act} (${career()})\n결말: ${e.name}\n노래 ${s.songs.length}곡, 최대 관객 ${num(s.maxCrowd)}명, 구독자 ${num(s.subs)}명\n${earned().join(' ')}\n대표곡: ${G.bestSong(s)?.title || '없음'}\n다른 길을 골랐다면: ${s.untaken.ending.name}`;
    try { await navigator.clipboard.writeText(t); ui.msg = '복사했어요.'; } catch { ui.msg = '이 브라우저에서는 복사할 수 없어요.'; }
    render(true);
  },
  image: () => drawCard(),
};
const ONCE = new Set(['next', 'finish', 'choose', 'day', 'onward', 'reply', 'buy', 'stage', 'act', 'grow', 'road', 'child', 'skip', 'depart']);
let pressed = -1000;
app.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-do]');
  if (!b || b.disabled) return;
  if (ONCE.has(b.dataset.do)) { // 빠르게 두 번 누르면 새로 나온 화면의 버튼까지 눌린다. 두 번째는 흘려보낸다
    if (ev.isTrusted && ev.timeStamp - pressed < 300) return;
    pressed = ev.timeStamp;
  }
  actions[b.dataset.do](b.dataset);
});
app.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const f = ev.target, kind = f.dataset.form, val = (n) => f.elements[n].value.trim();
  if (kind === 'name') { ui.name = val('name'); screen = 'home'; render(); }
  if (kind === 'band' && ui.part && ui.crew?.length === 2) { G.formBand(s, val('act'), ui.part, ui.crew); go(); }
  if (kind === 'solo' && ui.weapon != null) { G.formSolo(s, val('act'), ui.weapon); go(); }
  if (kind === 'song' && val('title')) { if (s.askAct) G.nameAct(s, val('title')); else if (s.askVocal) G.nameVocal(s, val('title')); else G.nameSong(s, G.unnamed(s), val('title')); go(); }
});
app.addEventListener('input', (ev) => { // 이름이 있어야 곡을 낼 수 있다
  const f = ev.target.closest('[data-form=song]');
  if (!f) return;
  const t = f.elements.title.value.trim();
  f.querySelector('.btn').disabled = !t;
  f.querySelectorAll('[data-do=idea]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === t));
});

/** 결과 이미지. 공연장 색 바탕 위에 티켓 한 장을 그린다 */
async function drawCard() {
  const e = s.ending, spot = s.route === 'band' ? '#d92b35' : '#2257d3', BIG = '"Black Han Sans"', SANS = '"Pretendard Variable"', W = 960, L = 60, T = 60, X = 110, COL = 300;
  await Promise.all([document.fonts.load(`40px ${BIG}`, `${s.act}${e.name}노르마20장0123456789,명곡억만엔`), ...[500, 700].map((w) => document.fonts.load(`${w} 40px ${SANS}`, `${e.line}${e.how || ''}${career()}최대 관객전성기 팬노래구독자${earned()[0]}대표곡없음다른 길을 골랐다면${G.bestSong(s)?.title || ''}${s.untaken.ending.name}`))]).catch(() => {});
  const c = document.createElement('canvas'), g = c.getContext('2d');
  // 문장이 몇 줄인지 먼저 세고, 그만큼 티켓을 아래로 늘린다
  g.font = `500 34px ${SANS}, sans-serif`;
  const wrap = (t) => t.split(' ').reduce((l, w) => { const more = `${l.at(-1)} ${w}`.trim(); if (g.measureText(more).width > 860) l.push(w); else l[l.length - 1] = more; return l; }, ['']);
  const lines = [e.line, e.how].filter(Boolean).flatMap((t) => wrap(t).map((l, i) => [l, i === 0]));
  let y = 926; const said = lines.map(([l, first], i) => [l, y += i === 0 ? 76 : first ? 62 : 48]);
  const CUT = y + 66, H = CUT + 470 - T, END = T + H;
  c.width = 1080; c.height = END + 60;
  const art = document.createElement('canvas'); await P.paint(art, { ...P.endScene(s), h: 200 });
  g.fillStyle = '#fff'; g.fillRect(L, T, W, H);
  g.imageSmoothingEnabled = false; g.drawImage(art, 96, 0, W, 600, L, T, W, 600);
  const text = (t, x, y, size, color = '#1c1a22', font = SANS, weight = 500, max = L + W - 50 - x) => {
    g.fillStyle = color;
    do g.font = `${font === BIG ? 400 : weight} ${size}px ${font}, sans-serif`; while (g.measureText(t).width > max && (size -= 2) > 20);
    g.fillText(t, x, y);
  };
  text(career(), X, 738, 34, '#56525f', SANS, 700);
  text(s.act, X, 842, 92, '#1c1a22', BIG);
  text(e.name, X, 920, 48, spot, BIG);
  for (const [l, at] of said) text(l, X, at, 34, '#56525f');
  const cell = (k, v, col, row, color = '#1c1a22', max = COL - 24) => { text(k, X + COL * col, CUT + 78 + row * 126, 28, '#56525f'); text(v, X + COL * col, CUT + 132 + row * 126, 48, color, BIG, 400, max); };
  cell('최대 관객', `${num(s.maxCrowd)}명`, 0, 0); cell('전성기 팬', `${num(s.peak || s.fans)}명`, 1, 0); cell('노래', `${s.songs.length}곡`, 2, 0);
  cell('구독자', `${num(s.subs)}명`, 0, 1); cell(...earned(), 1, 1, spot, 560);
  [['대표곡', G.bestSong(s)?.title || '없음'], ['다른 길을 골랐다면', s.untaken.ending.name]].forEach(([k, v], i) => { text(k, X, CUT + 348 + i * 54, 28, '#56525f'); text(v, X + COL, CUT + 348 + i * 54, 32, '#1c1a22', SANS, 700, 330); });
  g.fillStyle = spot; // 바깥과 뜯는 자리를 바탕색으로 덮어 티켓 모양을 만든다
  g.fillRect(0, 0, 1080, T); g.fillRect(0, END, 1080, 60); g.fillRect(0, 0, L, c.height); g.fillRect(L + W, 0, L, c.height);
  const hole = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  hole(L, CUT, 30); hole(L + W, CUT, 30);
  for (let x = L + 20; x < L + W; x += 40) { hole(x, T, 11); hole(x, END, 11); }
  g.fillStyle = '#c9c5cf'; for (let x = L + 48; x < L + W - 48; x += 26) g.fillRect(x, CUT - 2, 14, 4);
  g.save(); g.translate(872, CUT + 364); g.rotate(-0.16); g.strokeStyle = spot; g.lineWidth = 6; g.strokeRect(-112, -52, 224, 104);
  g.textAlign = 'center'; text('노르마', 0, -6, 38, spot, BIG, 400, 200); text('20장', 0, 38, 38, spot, BIG, 400, 200); g.restore();
  const a = document.createElement('a');
  a.download = 'norma20.png'; a.href = c.toDataURL('image/png'); a.click();
}

render();
P.preload();
