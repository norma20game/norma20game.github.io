// 자동으로 많은 판을 돌려 오류, 치환 누락, 결말 비율을 확인한다.  사용: npm test  (또는 node scripts/simulate.mjs 2000)
// 길(밴드/솔로) x 방식(생각하고/아무렇게나) 네 묶음을 동시에 돌린다.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { voice, newPerson, takeRoad, autoStep, currentEvent, childScene, otherRoad, ENDINGS } from '../src/engine.js';
import { EVENTS, TURNING, CHILDHOOD, SIGNALS } from '../src/events.js';
import { SHOW_SCENES } from '../src/shows.js';

const STATS = ['play', 'write', 'stage', 'charm', 'mental', 'body'];

function runGroup({ route, smart, n }) {
  const used = new Set(), roads = new Set(), errors = [], ends = {}, fans26 = [], peaks = [], sums = [], clicks = [], retire = {}, hows = {}, track = {}, subs = [], tube = {}, names = {};
  let switched = 0, major = 0;
  const fail = (msg) => errors.push(msg);
  const check = (s, seed) => {
    for (const k of [...STATS, 'core', 'fans', 'subs', 'views', 'money']) if (s[k] !== undefined && !Number.isFinite(s[k])) fail(`${seed}: ${k}=${s[k]}`);
    const texts = [];
    if (s.phase === 'child') { const e = childScene(s); used.add(e.id); texts.push(e.title, e.text); }
    if (s.phase === 'event') { const e = currentEvent(s); used.add(e.id); texts.push(e.title, e.text, ...e.choices.map((c) => c.label)); }
    if (s.phase === 'outcome' || s.phase === 'childout') texts.push(s.outcome.text);
    if (texts.some((t) => /[{}]|undefined|null/.test(t))) fail(`${seed}: 치환 누락 ${texts.join(' | ')}`);
    if (s.route === 'band' && s.phase === 'act' && !s.members.length) fail(`${seed}: 멤버 없는 밴드`);
  };
  for (let i = 0; i < n; i++) {
    const seed = i * 7919 + 13;
    let s = newPerson(seed, '하나');
    while (s.phase !== 'crossroad') { autoStep(s); check(s, seed); }
    const r1 = ['lesson', 'oldguitar', 'pots', 'soccer'].filter((x) => s.flags[x]), r2 = ['kept', 'turned', 'quitkid'].filter((x) => s.flags[x]);
    if (r1.length !== 1 || r2.length !== 1) fail(`${seed}: 유년기 갈래 이상`);
    roads.add(`${r1}/${r2}`);
    sums.push(STATS.reduce((a, k) => a + s[k], 0));
    takeRoad(s, route);
    let guard = 900, at26 = null, c = 0;
    while (s.phase !== 'over' && guard--) {
      if (s.turn === 20 && at26 === null) at26 = s.fans;
      const before = s.phase === 'act' && s.turn;
      autoStep(s, smart); c++;
      if (before !== false && s.phase === 'report') { const p = s.report.posts; if (p.length !== 3 || p.some((x) => !x.who || !x.text || !Number.isFinite(x.like) || /undefined|null|[{}@]/.test(x.text)) || new Set(p.map((x) => x.text)).size !== 3) fail(`${seed}: 소곤 ${JSON.stringify(p)}`); }
      if (before !== false && s.phase === 'report' && s.report.video) { const v = s.report.video, t = (tube[v.kind + (v.won ? '+' : '')] ||= []); t.push([v.views, v.subs]); if (/undefined|null|[{}]/.test(v.talk.map((x) => x.text ?? x).join() + s.report.lines.join())) fail(`${seed}: 영상 글`);
        const says = s.uploads.at(-1).says, m = voice(s); if (new Set(says.map((x) => x.who)).size !== says.length || new Set(says.map((x) => x.text)).size !== says.length || says.length < 2 || says.some((x) => !x.who || !Number.isFinite(x.like) || /undefined|null|[{}@]/.test(x.text)) || !m.line || (m.good && [m.good, m.ask, m.bad].some((n) => !(n > 0)))) fail(`${seed}: 댓글 ${JSON.stringify([m, says])}`); }
      if (before && s.phase === 'report' && s.turn >= 34) (track[s.turn] ||= []).push([s.body, s.fans / s.peak]);
      if (guard % 25 === 0) s = JSON.parse(JSON.stringify(s)); // 저장했다 불러와도 같은지
      check(s, seed);
    }
    if (guard <= 0) fail(`${seed}: 끝나지 않음`);
    ends[s.ending.id] = (ends[s.ending.id] || 0) + 1;
    if (s.ending.id !== 'quit') {
      if (!s.retired || s.retired < 42 || s.retired > 58 || s.ending.age !== 60 || !s.ending.how) fail(`${seed}: 은퇴 이상 ${s.retired}, ${s.ending.age}, ${s.how}`);
      retire[s.retired] = (retire[s.retired] || 0) + 1; hows[s.ending.how] = (hows[s.ending.how] || 0) + 1;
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
  const results = await Promise.all(groups.map((g) => new Promise((ok, no) => {
    new Worker(new URL(import.meta.url), { workerData: g }).once('message', ok).once('error', no);
  })));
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
  const all = [...CHILDHOOD, ...EVENTS, ...SIGNALS, ...Object.values(TURNING), ...SHOW_SCENES];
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
