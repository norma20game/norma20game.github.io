// 미리 보기 검사: 진짜 상태를 바꾸지 않는지, 실제 결과와 크게 다르지 않은지
import * as G from '../src/engine.js';
let turns = 0, off = { body: 0, mental: 0, core: 0 }, out = 0, lives = 0, ms = 0;
for (let n = 0; n < 40; n++) {
  const s = G.newPerson(n * 97 + 3, '검사');
  for (let i = 0; i < 400 && s.phase !== 'over'; i++) {
    if (s.phase === 'act') {
      const picks = Object.keys(G.ACTIONS).sort(() => Math.random() - 0.5).slice(0, 2), before = JSON.stringify(s), t = performance.now(), kind = G.videos(s, picks).filter((v) => !v.off).sort(() => Math.random() - 0.5)[0].id, p = G.preview(s, picks, kind), [lo, hi] = G.forecast(s);
      ms = Math.max(ms, performance.now() - t);
      if (JSON.stringify(s) !== before) throw new Error('미리 보기가 상태를 바꿨다');
      for (const [k, v] of Object.entries(p)) if (!Number.isFinite(v)) throw new Error(`미리 보기 ${k}가 숫자가 아니다`);
      for (const k of ['money', 'fans', 'subs', 'body']) if (!(k in p)) throw new Error(`미리 보기에 ${k}가 없다`);
      const plain = picks[0] === 'live';
      G.act(s, picks, kind); turns++;
      for (const k in off) off[k] = Math.max(off[k], Math.abs(p[k] - s[k]));
      if (plain) { lives++; if (s.report.live.sold < lo || s.report.live.sold > hi) out++; }
    } else G.autoStep ? G.autoStep(s) : G.auto(s);
  }
}
console.log(`${turns}턴. 가장 큰 차이 체력 ${off.body.toFixed(1)}, 멘탈 ${off.mental.toFixed(1)}, 결속 ${off.core.toFixed(1)}. 예상 관객을 벗어난 공연 ${out}/${lives}. 계산 최대 ${ms.toFixed(1)}ms`);
