// 달력 화면. 고등학생은 하루가 한 칸, 어른은 한 주가 한 칸, 마흔부터는 한 달이 한 칸이다. 규칙은 engine.js의 '달력'에 있고, 여기서는 보이는 글과 칸만 만든다.
// ui는 app.js가 건네주는 조각들이다: esc, num, meter, top, hintLine
import * as G from './engine.js';
import { TOICON } from './days.js';

const STATS = ['mental', 'body', 'core', 'buzz'];
const REST = ['play', 'write', 'stage', 'charm'];
const now = (s) => Math.min(s.days.day, G.daysOf(s).length - 1);

/** 이 달력이 끝나면 오는 때 */
const until = (s) => (s.turn >= 34 ? `${G.age(s) + 2}세` : s.turn >= 20 ? '새해' : s.turn % 2 ? '봄' : '가을');
/** '4월  라이브까지 31일' */
function month(s) {
  if (!G.teen(s)) {
    const d = s.days, list = G.daysOf(s), left = (s.big ? d.last : list.length) - d.day, name = s.big === 'dome' ? '돔 공연' : G.abroad(s) ? `${G.abroad(s).last} 공연` : '마지막 도시';
    return `<h2>${list[now(s)].m}월</h2><p>${s.big ? (left > 0 ? `${name}까지 <b>${left}</b>${G.unit(s)}` : `이번 ${G.unit(s)}가 ${name}`.replace('달가', '달이')) : `${until(s)}까지 <b>${Math.max(0, left)}</b>${G.unit(s)}`}</p>`;
  }
  const d = s.days, x = G.daysOf(s)[now(s)], live = d.lives.find((i) => i >= d.day), left = live - d.day;
  return `<h2>${x.m}월</h2><p>${live == null ? `${x.m < 4 ? (s.turn === 5 ? '졸업' : '새 학년') : x.m > 9 ? '봄' : '가을'}까지 <b>${G.daysOf(s).length - d.day}</b>일` : left ? `라이브까지 <b>${left}</b>일` : '오늘이 라이브'}</p>`;
}
function cell(s, i) {
  const d = s.days, x = G.daysOf(s)[i], p = d.plan[i], fresh = d.stop?.fresh?.indexOf(i) ?? -1;
  const c = [i < d.day && 'past', p && 'on', i === d.day && 'today', p === '라이브' && 'live', d.wait?.day === i && 'due', fresh >= 0 && 'new'].filter(Boolean).join(' ');
  return `<i class="${c}" style="--n:${fresh}"><u>${x.d}</u>${p === '라이브' ? '<em>라이브</em>' : d.wait?.day === i ? `<em>${d.wait.name}</em>` : p ? `<img src="art/ic_${TOICON[p]}.png" alt=""><small>${p}</small>` : ''}</i>`;
}
/** 어른의 한 칸. pick이면 비울 칸을 고르는 단추가 된다 */
function block(s, i, pick) {
  const d = s.days, p = d.plan[i], off = pick && d.off.includes(i), fresh = d.stop?.fresh?.indexOf(i) ?? -1, last = p === '라이브', name = p === '투어' ? G.townOf(s, i)[0] : last && s.big ? (s.big === 'dome' ? '돔' : G.abroad(s)?.last || '마지막') : p;
  const c = [i < d.day && 'past', p && 'on', i === d.day && !pick && 'today', last && 'live', p === '투어' && 'town', off && 'off', fresh >= 0 && 'new'].filter(Boolean).join(' ');
  const inside = `${G.unit(s) === '달' ? `<u>${G.daysOf(s)[i].m}월</u>` : ''}${off ? '<img src="art/ic_rest.png" alt=""><small>쉼</small>' : p ? `<img src="art/ic_${last ? 'live' : TOICON[p]}.png" alt=""><small>${name}</small>` : ''}`;
  return pick && p && !last ? `<button class="${c}" data-do="off" data-i="${i}" aria-pressed="${off}">${inside}</button>` : `<i class="${c}" style="--n:${fresh}">${inside}</i>`;
}
/** 어른의 달력. 한 줄이 한 달(네 주)이고, 마흔부터는 한 줄이 한 계절(석 달)이다 */
function weeks(s, one, pick) {
  const n = G.daysOf(s).length, long = G.unit(s) === '달', w = long ? 3 : 4, rows = n / w, at = Math.floor(now(s) / w), size = one ? 1 : 3;
  const from = pick ? 0 : one ? at : Math.max(0, Math.min(rows - size, at - (one ? 0 : 1))), end = pick ? Math.ceil((s.days.last + 1) / w) : from + size;
  return Array.from({ length: end - from }, (_, k) => { const r = from + k, m = G.daysOf(s)[r * w].m; return `<b>${long ? ['겨울', '봄', '여름', '가을'][(m - 1) / 3] : `${m}월`}</b>${Array.from({ length: w }, (_, x) => block(s, r * w + x, pick)).join('')}`; }).join('');
}
const calendar = (s, one) => `<div class="cal${G.teen(s) ? '' : ` weeks${G.unit(s) === '달' ? ' long' : ''}`}">${grid(s, one)}</div>`;
/** 이번 달. week이면 이번 주 한 줄만. 여섯 줄인 달은 다섯 줄씩 보여 준다 */
function grid(s, week) {
  if (!G.teen(s)) return weeks(s, week);
  const list = G.daysOf(s), at = now(s), m = list[at].m, first = list.findIndex((x) => x.m === m), pad = list[first].w, none = '<i class="none"></i>';
  let cells = [...Array(pad).fill(none), ...list.flatMap((x, i) => (x.m === m ? [cell(s, i)] : []))];
  while (cells.length % 7 || cells.length < 35) cells.push(none);
  const row = Math.floor((pad + list[at].d - 1) / 7);
  if (week) cells = cells.slice(row * 7, row * 7 + 7);
  else if (cells.length > 35) cells = row >= 4 ? cells.slice(7) : cells.slice(0, 35);
  return (week ? '' : [...'일월화수목금토'].map((w) => `<span>${w}</span>`).join('')) + cells.join('');
}
const goal = (s) => (s.days.goal ? `<div class="ready" style="--p:${s.days.ready}%"><span>${G.goalName(s)}</span><i></i><b>${Math.round(s.days.ready)}%</b></div>` : '');
const roll = (s, sold, ui) => { // 할당이 스무 장보다 많으면 한 칸이 여러 장이다
  if (s.big === 'dome') { sold = G.domeSold(s); return sold ? `<div class="sale"><span>표</span><div class="roll" style="--n:20" aria-hidden="true">${Array.from({ length: 20 }, (_, i) => `<i class="${i < Math.floor(sold / 2500) ? 'on' : ''}"></i>`).join('')}</div><b>${ui.num(sold)}장</b></div>` : '<p class="soft sale">표는 아직 팔지 않는다. 한 칸이 2,500장이다.</p>'; }
  if (s.big) { const { towns, day, seen } = s.days, n = Object.keys(towns).filter((i) => i < day).length; return `<p class="soft sale">${n ? `도시 ${n}곳에서 모두 ${ui.num(seen)}명이 왔다` : '아직 첫 도시에 닿지 않았다'}</p>`; }
  const quota = G.norma(s), n = Math.min(20, quota);
  return `<div class="sale"><span>표</span><div class="roll" style="--n:${n}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < Math.floor(sold / quota * n) ? 'on' : ''}"></i>`).join('')}</div><b>${ui.num(sold)}/${ui.num(quota)}장</b></div>`;
};
const status = (s, ui, g) => `${goal(s)}<div class="meters">${STATS.map((k) => ui.meter(k, g[k])).join('')}</div>`;
const log = (s, ui) => { const n = s.days.note; return n ? `<b>${G.dayName(s, n.day)}</b>${ui.esc(n.text)}` : `<b>${G.when(s)}</b>${s.days.picks.map((k) => G.ACTIONS[k].name).join(', ')}. 달력을 채웠다.`; };

/** 날이 흐르는 화면 */
export function running(s, ui) {
  const g = G.glance(s), speed = `<div class="speed" role="group" aria-label="속도">${[1, 2, 4].map((v) => `<button data-do="speed" data-v="${v}" aria-pressed="${ui.speed === v}">${v}배</button>`).join('')}</div>`;
  return `<section class="screen days">${ui.top()}<div class="toast" aria-hidden="true"></div>${ui.px(104)}
    <div class="month"><div class="month-now">${month(s)}</div>${speed}</div>${calendar(s)}
    <div class="now">${status(s, ui, g)}${s.days.lives.length ? roll(s, g.sold, ui) : ''}</div><p class="log">${log(s, ui)}</p>
    <div class="foot two"><button class="btn line" data-do="hold">${ui.held ? '다시 흐르게' : '잠깐 멈춤'}</button><button class="btn line" data-do="skipDays">다음 일까지</button></div></section>`;
}
/** 하루가 지날 때마다 바뀌는 곳만 새로 그린다. 오른 능력이 있으면 그 이름을 돌려준다 */
export function refresh(s, ui, app, seen) {
  const g = G.glance(s), put = (q, html) => { app.querySelector(q).innerHTML = html; };
  put('.month-now', month(s)); put('.cal', grid(s)); put('.log', log(s, ui));
  put('.now', status(s, ui, g) + (s.days.lives.length ? roll(s, g.sold, ui) : ''));
  for (const k of REST) {
    const v = Math.round(g[k]);
    if (seen[k] != null && v > seen[k]) put('.toast', `<b>${G.LABEL[k]} +${v - seen[k]}</b>`);
    seen[k] = Math.max(v, seen[k] ?? 0);
  }
}
/** 선택지 밑의 한 줄: 바뀌는 일정과 오르내리는 것 */
const effect = (h, ui, name = '') => (h.plan.length || h.sure.length ? `<em>${name ? `${name}: ` : ''}${h.plan.join(', ')}${h.plan.length && h.sure.length ? ' / ' : ''}${ui.gains(h.sure)}</em>` : '');
/** 주고받은 메시지. 같은 사람이 이어서 보내면 이름은 한 번만 적는다 */
const messages = (list, ui) => `<ul class="msgs">${list.map((c, i) => `<li class="${c.me ? 'me' : ''}">${!c.me && list.slice(0, i).findLast((x) => !x.me)?.who !== c.who ? `<b>${ui.esc(c.who)}</b>` : ''}<p>${ui.esc(c.text)}</p></li>`).join('')}</ul>`;
const picks = (s, e, ui) => e.choices.map((c, i) => { const h = G.dayHint(s, c); return `<button class="stub" data-do="day" data-i="${i}"><span>${ui.esc(c.label)}${effect(h, ui)}${h.win ? effect(h.win, ui, '성공') + effect(h.lose, ui, '실패') : ''}</span><small>${h.odds || ''}</small></button>`; }).join('');
/** 멈춰서 고르는 화면, 고른 뒤, 마지막 공연 날 */
export function stopped(s, ui) {
  const t = s.days.stop, e = G.dayStop(s), g = G.glance(s), head = `<div class="month"><div class="month-now">${month(s)}</div></div>`;
  if (t.kind === 'plan') {
    const n = s.days.off.length, towns = Object.keys(s.days.towns || {}).length + 1;
    return `<section class="screen days stop">${ui.top()}${ui.px(84)}<div class="talk plan"><h2>${e.title}</h2><p class="prose">${s.big === 'dome' ? '한 해가 하룻밤을 향해 간다.' : `마지막 도시${G.abroad(s) ? ` ${G.abroad(s).last}` : ''}까지 모두 ${towns}곳을 돈다.`} 눌러서 쉴 칸을 <b>${G.REST_MAX}개까지</b> 비울 수 있다.${s.big === 'dome' ? ' 연습을 비우면 준비가 덜 된다.' : ' 도시를 비우면 올해는 그곳에 가지 않는다.'}</p></div>
      <div class="cal weeks edit${G.unit(s) === '달' ? ' long' : ''}">${weeks(s, false, true)}</div><div class="foot"><button class="btn" data-do="depart">${n ? `${n}칸을 비우고 시작한다` : '비우지 않고 시작한다'}</button></div></section>`;
  }
  if (t.kind === 'show') return `<section class="screen days stop">${ui.top()}${ui.px(200)}${head}${calendar(s, true)}<div class="talk"><h2>${e.title}</h2><p class="prose">${ui.esc(e.text)}</p></div>
    <div class="now">${status(s, ui, g)}${roll(s, s.days.sold, ui)}</div><div class="foot"><button class="btn" data-do="stage">무대에 오른다</button></div></section>`;
  if (t.pick != null) {
    const c = e.choices[t.pick], n = t.fresh.length;
    return `<section class="screen days stop">${ui.top()}${ui.px(150)}${head}${calendar(s)}<div class="talk" role="status">${t.won != null ? `<p class="fate ${t.won ? 'won' : ''}">${t.won ? '잘됐다' : '안됐다'}</p>` : ''}<h2>${ui.esc(e.chat && !c.quiet ? e.title : c.label)}</h2>${e.chat && !c.quiet ? messages([{ me: true, text: c.label }], ui) : ''}${c.post ? `<div class="mine"><p>${ui.esc(c.post)}</p><q>${ui.esc(c.reply.who)}: ${ui.esc(c.reply.text)}</q></div>` : ''}<p class="prose">${ui.esc(c.text)}</p>
      ${t.diff.length || n ? `<div class="diffs">${t.word ? `<span class="add">${t.word}</span>` : n ? `<span class="add">${s.days.plan[t.fresh[0]]} ${n}${G.teen(s) ? '번' : G.unit(s)}</span>` : ''}${t.diff.map((x) => `<span class="${x.d > 0 ? 'up' : 'down'}">${x.label} ${x.d > 0 ? '+' : '−'}${ui.num(Math.abs(x.d))}${x.k === 'money' ? '엔' : x.k === 'ready' ? '%' : x.k === 'sell' ? '장' : ''}</span>`).join('')}</div>` : ''}</div>
      <div class="foot"><button class="btn" data-do="onward">계속</button></div></section>`;
  }
  if (t.kind === 'post') return `<section class="screen days stop">${ui.top()}${ui.px(112)}${head}${calendar(s, true)}<div class="talk"><h2>${e.title}</h2><p class="soft">${e.text}</p></div><div class="now">${status(s, ui, g)}</div>
    <div class="foot drafts">${e.choices.map((c, i) => { const h = G.dayHint(s, c); return c.post ? `<button class="draft" data-do="day" data-i="${i}"><small>${c.label}<span>${h.odds || '안전하다'}</span></small><p>${ui.esc(c.post)}</p>${effect(h, ui)}${h.win ? effect(h.win, ui, '성공') + effect(h.lose, ui, '실패') : ''}</button>` : `<button class="skip" data-do="day" data-i="${i}">${c.label}</button>`; }).join('')}</div></section>`;
  if (e.chat) return `<section class="screen days stop chat">${ui.top()}${e.ask ? ui.px(120) : ''}${head}<h2>${ui.esc(e.title)}</h2><div class="log" tabindex="0" role="log" aria-label="대화">${messages(e.chat, ui)}</div>${e.ask ? '' : `<div class="now">${status(s, ui, g)}</div>`}
    <div class="foot choices"><p class="soft">${e.ask ? '뭐라고 답할까' : '마지막 답장을 고르면 결과가 정해진다'}</p>${e.ask ? e.ask.map((x, i) => `<button class="stub" data-do="reply" data-i="${i}"><span>${ui.esc(x)}</span><small></small></button>`).join('') : picks(s, e, ui)}</div></section>`;
  return `<section class="screen days stop">${ui.top()}${ui.px(120)}${head}${calendar(s, true)}<div class="talk">${e.ago ? `<p class="ago">${ui.esc(e.ago)}</p>` : ''}<h2>${ui.esc(e.title)}</h2><p class="prose">${ui.esc(e.text)}</p></div><div class="now">${status(s, ui, g)}</div>
    <div class="foot choices">${picks(s, e, ui)}</div></section>`;
}
/** 지금 보여 줄 그림: [장소, 함께 있는 사람, 이름] */
export function scene(s) {
  const d = s.days, at = d.stop ? G.dayStop(s).at : d.note?.at;
  return { at: at || [s.route === 'band' ? 'club' : 'room', '*'], who: d.stop ? s.target : d.note?.who };
}
/** 다음 날까지 머무는 시간(1000분의 1초). 작은 일이 있던 날은 읽을 만큼 머물고, 공연 전 일주일은 천천히 간다 */
export const pace = (s) => { const d = s.days; if (!G.teen(s)) return d.note?.day === d.day - 1 ? 1700 : s.big ? (d.last - d.day <= 3 ? 600 : 300) * (G.daysOf(s).length > 24 ? 1 : 1.5) : 6200 / G.daysOf(s).length; const near = d.lives.some((i) => i >= d.day && i - d.day <= 7) && d.day > d.last - 9; return d.note?.day === d.day - 1 ? 1600 : near ? 320 : 85; };
