// 자동으로 많은 판을 돌려 오류, 치환 누락, 결말 비율을 확인한다.  사용: npm test  (또는 node scripts/simulate.mjs 2000)
// 길(밴드/솔로) x 방식(생각하고/아무렇게나) 네 묶음을, 묶음마다 다시 여러 조각으로 나눠 동시에 돌린다.
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { voice, dayStop, dayHint, newPerson, takeRoad, autoStep, currentEvent, childScene, otherRoad, ENDINGS, canFinish, finish } from '../src/engine.js';
import { EVENTS, TURNING, CHILDHOOD, SIGNALS } from '../src/events.js';
import { SELF_ONLY, quiet, voiceOf } from '../src/voca.js';
import * as teen from '../src/sparks.js';
import * as days from '../src/days.js';
import { GROWN, LETTERS } from '../src/grown.js';
import { SHOW_SCENES } from '../src/shows.js';

const SPARKS = [...teen.SPARKS, ...LETTERS], STORIES = [...days.STORIES, ...GROWN];
const STATS = ['play', 'write', 'stage', 'charm', 'mental', 'body'];

function runGroup({ route, smart, n, from = 0 }) {
  const used = new Set(), roads = new Set(), errors = [], ends = {}, fans26 = [], peaks = [], sums = [], clicks = [], retire = {}, hows = {}, track = {}, subs = [], tube = {}, names = {};
  let switched = 0, major = 0;
  const fail = (msg) => errors.push(msg);
  const check = (s, seed) => {
    for (const k of [...STATS, 'core', 'fans', 'subs', 'fol', 'found', 'views', 'money']) if (s[k] !== undefined && !Number.isFinite(s[k])) fail(`${seed}: ${k}=${s[k]}`);
    if (!s.uploads.length && s.subs > 0 && s.weapon !== 'cover') fail(`${seed}: 영상 없이 구독자 ${s.subs}`);
    const texts = [];
    if (s.phase === 'child') { const e = childScene(s); used.add(e.id); texts.push(e.title, e.text); }
    if (s.phase === 'event') { const e = currentEvent(s); used.add(e.id); if (e.plays && s.part === '보컬') fail(`${seed}: 보컬에게 ${e.id}`); texts.push(e.title, e.text, ...e.choices.map((c) => c.label)); }
    if (s.phase === 'event') { // 앞의 일이 없으면 다음 일도 없어야 한다
      const f = s.flags, need = { a_date: 'met', a_apart: 'dating', l_partner: 'dating', a_propose: 'dating', a_wedding: 'engaged', l_child: 'married', a_word: 'child', l_kid2: 'child', a_years: 'married' }[s.queue[0].id];
      if (need && !f[need]) fail(`${seed}: ${s.queue[0].id}인데 ${need} 없음`);
      if ((f.child && !f.married) || (f.married && !f.dating)) fail(`${seed}: 가족 순서 이상`);
      const id = s.queue[0].id;
      if (/^sm_(?!ask)/.test(id) && (s.target !== s.hero || !s.members.some((m) => m.name === s.hero))) fail(`${seed}: ${id}인데 ${s.hero} 없음`);
      if (/^(mk_(?!face)|x_mask)/.test(id) && (!f.masked || f.face || s.route !== 'solo')) fail(`${seed}: ${id}인데 얼굴을 숨기지 않음`);
      if (id === 's_ghost' && f.masked) fail(`${seed}: 이미 숨긴 얼굴`);
      if (quiet(s) && SELF_ONLY.has(id)) fail(`${seed}: 노래하지 않는데 ${id}`);
      if (/^v_(first|human|who|live\d)$/.test(id) && (s.weapon !== 'voca' || s.route !== 'solo' || f.switched)) fail(`${seed}: 합성 목소리가 아닌데 ${id}`);
      const way = { h: 'haku', d: 'duo', m: 'me' }[/^v_([hdm])\d$/.exec(id)?.[1]];
      if (way && (voiceOf(s) !== way || s.weapon !== 'voca' || s.route !== 'solo' || f.switched)) fail(`${seed}: 길이 다른데 ${id}`);
      if (s.queue[0].id === 'lb_baby' && s.members.find((m) => m.name === s.target)?.wed == null) fail(`${seed}: 결혼하지 않은 ${s.target}의 아이`);
    }
    if (s.phase === 'days' && s.days.note) texts.push(s.days.note.text);
    if (s.phase === 'days' && s.days.stop) { const t = s.days.stop, e = dayStop(s); if (t.id) used.add(t.kind === 'result' ? `${t.id}:결과` : `${t.id}${t.branch ?? ''}`); const who = s.members.find((m) => m.name === s.target); if (['chorus', 'range', 't_diligent'].includes(t.id) && who?.part === '보컬') fail(`${seed}: 보컬 ${who.name}에게 ${t.id}`); if (t.kind === 'post') texts.push(...e.choices.flatMap((c) => (c.post ? [c.post, c.reply.text, c.reply.who] : []))); if (e.ago) texts.push(e.ago); if (e.chat) texts.push(...e.chat.flatMap((c) => [c.who, c.text]), ...(e.ask || [])); texts.push(e.title, e.text, ...e.choices.flatMap((c) => [c.label, c.text, JSON.stringify(dayHint(s, c)).replace(/[{}]/g, '')])); if (!(s.days.ready >= 0 && s.days.ready <= 100) || !Number.isFinite(s.days.sell)) fail(`${seed}: 달력 ${s.days.ready} ${s.days.sell}`); }
    if (s.liked && new Set(s.liked).size !== s.liked.length) fail(`${seed}: 같은 유명인이 두 번`);
    if (s.phase === 'outcome' || s.phase === 'childout') texts.push(s.outcome.text);
    if (texts.some((t) => /[{}]|undefined|null/.test(t))) fail(`${seed}: 치환 누락 ${texts.join(' | ')}`);
    if (s.route === 'band' && s.phase === 'act' && !s.members.length) fail(`${seed}: 멤버 없는 밴드`);
  };
  for (let i = from; i < from + n; i++) {
    const seed = i * 7919 + 13;
    let s = newPerson(seed, '하나');
    while (s.phase !== 'crossroad') { autoStep(s); check(s, seed); }
    const r1 = ['lesson', 'oldguitar', 'pots', 'soccer'].filter((x) => s.flags[x]), r2 = ['kept', 'turned', 'quitkid'].filter((x) => s.flags[x]);
    if (r1.length !== 1 || r2.length !== 1) fail(`${seed}: 유년기 갈래 이상`);
    roads.add(`${r1}/${r2}`);
    sums.push(STATS.reduce((a, k) => a + s[k], 0));
    takeRoad(s, route);
    let guard = 900, at26 = null, c = 0, fin = 0;
    while (s.phase !== 'over' && guard--) {
      if (s.turn === 20 && at26 === null) at26 = s.fans;
      const before = ['act', 'days'].includes(s.phase) && s.turn;
      autoStep(s, smart); c++;
      if (before !== false && s.phase === 'report') { const p = s.report.posts; if (p.length !== 3 || p.some((x) => !x.who || !x.text || !Number.isFinite(x.like) || /undefined|null|[{}@]/.test(x.text)) || new Set(p.map((x) => x.text)).size !== 3) fail(`${seed}: 소곤 ${JSON.stringify(p)}`); }
      if (before !== false && s.phase === 'report' && s.report.video) { const v = s.report.video, t = (tube[v.kind + (v.won ? '+' : '')] ||= []); t.push([v.views, v.subs]); if (/undefined|null|[{}]/.test(v.talk.map((x) => x.text ?? x).join() + s.report.lines.join())) fail(`${seed}: 영상 글`);
        const says = s.uploads.at(-1).says, m = voice(s); if (new Set(says.map((x) => x.who)).size !== says.length || new Set(says.map((x) => x.text)).size !== says.length || says.length < 2 || says.some((x) => !x.who || !Number.isFinite(x.like) || /undefined|null|[{}@]/.test(x.text)) || !m.line || (m.good && [m.good, m.ask, m.bad].some((n) => !(n > 0)))) fail(`${seed}: 댓글 ${JSON.stringify([m, says])}`); }
      if (before && s.phase === 'report' && s.turn >= 34) (track[s.turn] ||= []).push([s.body, s.fans / s.peak]);
      if (guard % 25 === 0) s = JSON.parse(JSON.stringify(s)); // 저장했다 불러와도 같은지
      check(s, seed);
      if (canFinish(s)) { // 은퇴한 자리에서 바로 끝내도 결말이 제대로 나오는지
        const o = JSON.parse(JSON.stringify(s)); finish(o); fin++;
        if (o.phase !== 'over' || !o.ending?.line || (!o.ending.how && o.ending.id !== 'reunion') || (fin === 1 && o.ending.age !== o.retired) || /[{}]|undefined|null/.test(o.ending.line + o.ending.how)) fail(`${seed}: 바로 끝내기 ${JSON.stringify(o.ending)}`);
      }
    }
    if (s.retired && !fin) fail(`${seed}: 은퇴했는데 바로 끝낼 수 없음`);
    if (guard <= 0) fail(`${seed}: 끝나지 않음`);
    ends[s.ending.id] = (ends[s.ending.id] || 0) + 1;
    if (s.ending.id !== 'quit') {
      if (!s.retired || s.retired < 42 || s.retired > 58 || s.ending.age !== 60 || (!s.ending.how && s.ending.id !== 'reunion')) fail(`${seed}: 은퇴 이상 ${s.retired}, ${s.ending.age}, ${s.how}`);
      retire[s.retired] = (retire[s.retired] || 0) + 1; if (s.ending.how) hows[s.ending.how] = (hows[s.ending.how] || 0) + 1;
    }
    subs.push([s.peak, s.subs]); for (const x of s.regulars) names[x.id] = (names[x.id] || 0) + 1;
    fans26.push(at26 || 0); peaks.push(s.peak || 0); clicks.push(c);
    if (s.flags.switched) switched++;
    if (s.seen.includes('major') && s.log.some((x) => x.text.startsWith('메이저 데뷔'))) major++;
    if (i < 40 && !otherRoad(s).ending) fail(`${seed}: 가지 않은 길 실패`);
  }
  return { route, smart, n, used, roads, errors, ends, fans26, peaks, sums, clicks, switched, major, retire, hows, track, subs, tube, names };
}

if (!isMainThread) parentPort.postMessage(runGroup(workerData));
else {
  const N = Number(process.argv[2] || 10000);
  const groups = [true, false].flatMap((smart) => ['band', 'solo'].map((route) => ({ route, smart, n: Math.ceil(N / 4) })));
  const STYLE = (r) => (r.smart === 'video' ? '영상만' : r.smart ? '생각하고' : '아무렇게나');
  groups.push(...['band', 'solo'].map((route) => ({ route, smart: 'video', n: Math.ceil(N / 10) }))); // 영상만 올리는 사람은 따로 더 돌린다
  const PART = 250, jobs = groups.flatMap((g, at) => Array.from({ length: Math.ceil(g.n / PART) }, (_, i) => ({ ...g, at, from: i * PART, n: Math.min(PART, g.n - i * PART) })));
  const run = (g) => new Promise((ok, no) => { new Worker(new URL(import.meta.url), { workerData: g }).once('message', ok).once('error', no); });
  const done = Array(jobs.length); let turn = 0;
  await Promise.all(Array.from({ length: Math.max(2, availableParallelism() - 2) }, async () => { while (turn < jobs.length) { const i = turn++; done[i] = await run(jobs[i]); } })); // 컴퓨터가 버벅이지 않게 두 자리는 비워 둔다
  /** 조각의 결과를 하나로 합친다: 수는 더하고, 목록은 잇고, 표는 칸마다 합친다 */
  const join = (a, b) => (a === undefined ? b : b === undefined ? a : typeof a === 'number' ? a + b : a instanceof Set ? new Set([...a, ...b]) : Array.isArray(a) ? a.concat(b) : Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, join(a[k], b[k])])));
  const results = groups.map((g, at) => done.filter((_, i) => jobs[i].at === at).map(({ route, smart, ...r }) => r).reduce(join)).map((r, at) => ({ ...r, route: groups[at].route, smart: groups[at].smart }));
  const q = (a, p) => Math.round([...a].sort((x, y) => x - y)[Math.floor(a.length * p)]).toLocaleString('ko-KR');
  for (const r of results) {
    console.log(`\n[${r.route === 'band' ? '밴드' : '솔로'} / ${STYLE(r)}] 26세 팬 ${q(r.fans26, .5)} · 전성기 팬 중앙값 ${q(r.peaks, .5)}, 상위10% ${q(r.peaks, .9)} · 메이저 ${(r.major / r.n * 100).toFixed(0)}% · 길을 바꿈 ${(r.switched / r.n * 100).toFixed(0)}% · 누른 횟수 ${q(r.clicks, .5)}`);
    for (const [k, c] of Object.entries(r.ends).sort((a, b) => b[1] - a[1])) console.log(`  ${(c / r.n * 100).toFixed(1).padStart(5)}%  ${ENDINGS[k].name}`);
  }
  for (const r of results) {
    const pct = (o) => { const n = Object.values(o).reduce((a, b) => a + b, 0); return Object.entries(o).map(([k, c]) => `${k} ${(c / n * 100).toFixed(0)}%`); };
    console.log(`\n[${r.route}/${STYLE(r)}] 은퇴 나이: ${pct(r.retire).join(', ')}`);
    if (r.smart) { console.log('  ' + pct(r.hows).join('\n  ')); console.log('  체력/팬(전성기 대비): ' + Object.entries(r.track).map(([t, a]) => `${40 + (t - 34) * 2}세 ${q(a.map((x) => x[0]), .5)}/${q(a.map((x) => x[1] * 100), .5)}%`).join(', ')); }
  }
  for (const r of results.filter((x) => x.smart)) {
    const has = (n) => (r.subs.filter((x) => x[1] >= n).length / r.n * 100).toFixed(1);
    console.log(`\n[${r.route}/${STYLE(r)}] 마지막 구독자 중앙값 ${q(r.subs.map((x) => x[1]), .5)} · 10만 ${has(1e5)}% · 100만 ${has(1e6)}% · 100만인데 전성기 팬 2만 미만 ${(r.subs.filter((x) => x[1] >= 1e6 && x[0] < 20000).length / r.n * 100).toFixed(1)}%`);
    console.log('  이름을 아는 구독자: ' + Object.entries(r.names).map(([k, n]) => `${k} ${(n / r.n * 100).toFixed(0)}%`).join(', '));
    for (const [k, a] of Object.entries(r.tube)) console.log(`  ${k.padEnd(8)} ${a.length}번, 조회 중앙값 ${q(a.map((x) => x[0]), .5)}, 새 구독자 ${q(a.map((x) => x[1]), .5)}`);
  }
  const errors = results.flatMap((r) => r.errors), sums = results.flatMap((r) => r.sums);
  const used = new Set(results.flatMap((r) => [...r.used])), roads = new Set(results.flatMap((r) => [...r.roads]));
  const all = [...CHILDHOOD, ...EVENTS, ...SIGNALS, ...Object.values(TURNING), ...SHOW_SCENES, ...SPARKS.flatMap((x) => [x, ...(x.choices?.some((c) => c.wait) ? [{ id: `${x.id}:결과` }] : [])]), ...STORIES.flatMap((x) => [x, ...x.choices.flatMap((c, i) => (c.later ? [{ id: `${x.id}${i}` }] : []))])];
  const missing = all.filter((e) => !used.has(e.id)).map((e) => e.id);
  console.log(`\n고1 능력치 합 ${sums.reduce((a, b) => Math.min(a, b))}~${sums.reduce((a, b) => Math.max(a, b))} · 유년기 갈래 ${roads.size}개 · 사건 ${all.length}개 중 ${used.size}개 등장`);
  if (missing.length) errors.push(`안 나온 사건: ${missing}`);
  const noEnd = Object.keys(ENDINGS).filter((k) => !results.some((r) => r.ends[k]));
  if (noEnd.length) errors.push(`안 나온 결말: ${noEnd}`);
  if (roads.size !== 12) errors.push('유년기 갈래가 12개가 아님');
  errors.slice(0, 10).forEach((e) => console.error('오류:', e));
  console.log(errors.length ? `실패 ${errors.length}건` : `${N}판 이상 없음`);
  process.exitCode = errors.length ? 1 : 0;
}
