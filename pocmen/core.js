// ポックメン(番外、todo 437、D1102〜D1107): 決まりと動き。画面にはさわらない(node でも読める)。絵・音・操作は view.js
// 電子の町で光の粒を集め、転がるおばけから逃げる。鬼の通った道には光の壁が残り、消えるまで通れない。逆転の餌はない
(function (root) {
  "use strict";
  // # 家、. 光の粒のある道、o 明かり、_ 何もない道。左右の道(9 段め)は、町の外でつながっている
  const MAP = [
    "#################",
    "#o.............o#",
    "#.###.##.##.###.#",
    "#.###.##.##.###.#",
    "#...............#",
    "#.###.#####.###.#",
    "#.###...#...###.#",
    "#.....#.#.#.....#",
    "###.###...###.###",
    "___...#####...___",
    "###.#.......#.###",
    "#.....##.##.....#",
    "#.###.##.##.###.#",
    "#.###.......###.#",
    "#.....#####.....#",
    "#.###...#...###.#",
    "#.###.#.#.#.###.#",
    "#o.............o#",
    "#################"];
  const C = 17, N = 19, DIR = [[0, -1], [-1, 0], [0, 1], [1, 0]]; // 上、左、下、右
  const START = [8, 13], FROM = [16, 9], LIVES = 3, SIGHT = 6, FAST = 5.2, STICKY = 4.0;
  const X = (x) => (x + C) % C, open = (x, y) => y >= 0 && y < N && MAP[y][X(x)] !== "#", id = (x, y) => y * C + X(x);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // どこからどこへも、道のりを先に数えておく
  const DIST = new Map();
  function dist(x, y) {
    const k = id(x, y); if (DIST.has(k)) return DIST.get(k);
    const d = new Int16Array(C * N).fill(999), q = [[X(x), y]]; d[k] = 0;
    for (let i = 0; i < q.length; i++) for (const [a, b] of DIR) { const u = X(q[i][0] + a), v = q[i][1] + b; if (open(u, v) && d[id(u, v)] === 999) { d[id(u, v)] = d[id(...q[i])] + 1; q.push([u, v]); } }
    DIST.set(k, d); return d;
  }
  // まっすぐ見えるか。見えれば [向き, 距離](a から b へ)
  function sight(ax, ay, bx, by, max) {
    for (let i = 0; i < 4; i++) { let u = ax, v = ay; for (let n = 1; n <= max; n++) { u += DIR[i][0]; v += DIR[i][1]; if (!open(u, v)) break; if (X(u) === X(bx) && v === by) return [i, n]; } }
    return null;
  }
  const mover = (x, y, d) => ({ x, y, d, p: 0, go: false }); // x, y のマスから d の向きへ p(0〜1)だけ進んだ所
  const pos = (e) => [e.x + (e.go ? DIR[e.d][0] * e.p : 0), e.y + (e.go ? DIR[e.d][1] * e.p : 0)];
  const near = (e) => (e.go && e.p > 0.5 ? [X(e.x + DIR[e.d][0]), e.y + DIR[e.d][1]] : [e.x, e.y]);
  function back(e) { e.x = X(e.x + DIR[e.d][0]); e.y += DIR[e.d][1]; e.p = 1 - e.p; e.d = (e.d + 2) % 4; }
  // len マスぶん進める。マスの中心に来るたびに turn(e) が次の向き(なければ止まる)を返す
  function advance(e, len, turn) {
    for (let i = 0; i < 4 && len > 0; i++) {
      if (!e.go) { const d = turn(e); if (d == null) return; e.d = d; e.go = true; e.p = 0; }
      const s = Math.min(len, 1 - e.p); e.p += s; len -= s;
      if (e.p >= 1 - 1e-9) { e.x = X(e.x + DIR[e.d][0]); e.y += DIR[e.d][1]; e.p = 0; e.go = false; }
    }
  }
  function create(rnd = Math.random) {
    const g = { wave: 0, score: 0, lost: 0, st: "ready", t: 0, ev: [], candy: [], lamp: [], left: 0, all: 0, light: 0, me: null, pa: null, clap: 0, over: false, overT: 0, time: 0, trail: [] };
    const say = (k, o) => g.ev.push(Object.assign({ k }, o));
    function reset() { g.me = Object.assign(mover(START[0], START[1], 1), { want: 1, sticky: 0, pull: 0, moving: false }); g.pa = Object.assign(mover(FROM[0], FROM[1], 1), { st: "walk", t: 9, mode: "hunt", mt: 9, tx: 8, ty: 9 }); g.clap = 0.6; g.light = 0; g.trail = []; g.st = "ready"; g.t = 0; }
    function wave() {
      g.wave++; g.candy = []; g.lamp = []; g.left = 0;
      MAP.forEach((r, y) => [...r].forEach((c, x) => { const k = id(x, y); if (c === "." && !(x === START[0] && y === START[1])) { g.candy[k] = 1; g.left++; } if (c === "o") g.lamp[k] = 1; }));
      g.all = g.left; reset(); say("wave", { n: g.wave });
    }
    const w = () => Math.min(g.wave, 9) - 1;
    const paSpeed = () => Math.min(5.05, 3.85 + w() * 0.13 + (1 - g.left / g.all) * 0.55);
    g.keep = () => Math.min(3.8, 1.5 + w() * 0.3); // 光の壁が残る秒数。面が進むほど長い
    g.shut = (x, y) => g.trail.some((q) => q.x === X(x) && q.y === y); // 光の壁でふさがっているか
    g.paDist = () => { const a = near(g.me), b = near(g.pa); return dist(a[0], a[1])[id(b[0], b[1])]; };
    g.gap = () => 0.17 + clamp(g.paDist() - 1, 0, 16) * 0.062; // 脈の音の間。近いほど速い
    function paTurn(e) {
      const p = g.pa, a = near(g.me);
      const T = p.mode === "hunt" ? dist(a[0], a[1]) : dist(p.tx, p.ty);
      let best = null, bv = 1e9;
      for (let i = 0; i < 4; i++) { const u = e.x + DIR[i][0], v = e.y + DIR[i][1]; if (!open(u, v)) continue; let c = T[id(u, v)] + rnd() * 0.4; if (i === (e.d + 2) % 4) c += p.turn ? 0 : 6; if (c < bv) { bv = c; best = i; } }
      p.turn = false; return best;
    }
    function paStep(dt) {
      const p = g.pa; p.t -= dt; p.mt -= dt; while (g.trail.length && g.time - g.trail[0].t > g.keep()) g.trail.shift();
      if (p.st === "show") {
        if (p.t <= 0) { p.st = "walk"; p.t = 8 - w() * 0.35 + rnd() * 4; p.turn = true; p.mode = "hunt"; p.mt = 6 + w() * 0.6 + rnd() * 3; say("shut"); }
        return;
      }
      if (p.mt <= 0) { // ときどき、見当ちがいの所を見に行く(息をつく間)
        if (p.mode === "hunt") { p.mode = "wander"; p.mt = Math.max(1.4, 4.2 - w() * 0.35); do { p.tx = 1 + Math.floor(rnd() * 15); p.ty = 1 + Math.floor(rnd() * 17); } while (!open(p.tx, p.ty)); }
        else { p.mode = "hunt"; p.mt = 6 + w() * 0.8 + rnd() * 3; }
      }
      if (p.t <= 0 && !p.go && p.x > 1 && p.x < C - 2) { p.st = "show"; p.t = 3 + Math.min(1.5, w() * 0.2); say("show"); return; } // 転がるのをやめて、四方へ光を伸ばす
      advance(p, paSpeed() * dt, (e) => { if (p.t <= 0 && e.x > 1 && e.x < C - 2) return null; const d = paTurn(e); g.trail.push({ x: e.x, y: e.y, d, t: g.time }); return d; });
      g.clap -= dt; if (g.clap <= 0) { g.clap = g.gap(); say("clap", { d: g.paDist(), pan: clamp((pos(p)[0] - pos(g.me)[0]) / 8, -1, 1) }); }
    }
    function meStep(dt, want) {
      const m = g.me, p = g.pa; if (want != null) m.want = want;
      if (m.go && m.want === (m.d + 2) % 4) back(m);
      let v = (m.sticky = Math.max(0, m.sticky - dt)) > 0 ? STICKY : FAST;
      const a = near(m), s = p.st === "show" ? sight(a[0], a[1], p.x, p.y, SIGHT) : null; m.pull = s ? 1 : 0;
      if (s) { // 光の筋に入ると、鬼のほうへ引かれる。横道へ曲がれば切れる
        if (m.go && m.d === (s[0] + 2) % 4) v *= 0.42; else if (m.go && m.d === s[0]) v *= 1.15;
      }
      const from = pos(m), pass = (e, d) => { const u = e.x + DIR[d][0], v = e.y + DIR[d][1]; return open(u, v) && !g.shut(u, v); };
      advance(m, v * dt, (e) => {
        eat(e);
        for (const d of [m.want, m.d]) if (pass(e, d)) return d;
        if (s && pass(e, s[0])) return s[0];
        return null;
      });
      if (!m.go) eat(m); const to = pos(m); m.moving = Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1]) > 1e-4;
    }
    function eat(e) {
      const k = id(e.x, e.y);
      if (g.candy[k]) { g.candy[k] = 0; g.left--; g.score += 10; g.me.sticky = 0.3; say("eat", { x: e.x, y: e.y }); }
      if (g.lamp[k]) { g.lamp[k] = 0; g.score += 50; g.light = 5; say("lamp", { x: e.x, y: e.y }); }
    }
    g.step = (dt, i = {}) => {
      g.ev = []; g.t += dt; g.time += dt;
      if (g.over) { g.overT += dt; return; }
      if (g.st === "ready") { if (i.d != null) { g.me.want = i.d; } if (g.t > 1.5) { g.st = "play"; g.t = 0; } return; }
      if (g.st === "caught") { if (g.t > 2.6) { if (g.lost >= LIVES) { g.over = true; say("over"); } else reset(); } return; }
      if (g.st === "clear") { if (g.t > 2.2) wave(); return; }
      g.light = Math.max(0, g.light - dt); paStep(dt); meStep(dt, i.d);
      const a = pos(g.me), b = pos(g.pa); let dx = Math.abs(a[0] - b[0]); dx = Math.min(dx, C - dx);
      if (dx + Math.abs(a[1] - b[1]) < 0.75) { g.lost++; g.st = "caught"; g.t = 0; g.pa.st = "walk"; say("caught", { n: g.lost }); return; }
      if (g.left <= 0) { g.score += 500; g.st = "clear"; g.t = 0; say("clear"); }
    };
    wave(); return g;
  }
  // 確かめとデモの打ち手: skill 1 = うまい。鬼の居場所は、見えるときと脈の音の近さからだけ知る
  function bot(g, skill = 1) {
    if (g.st !== "play") return {};
    const m = g.me; if (m.go && m.p > 0.12 && m.p < 0.9 && !(g.bt && g.time - g.bt > 0.5)) return { d: m.want };
    const see = g.light > 0 || g.pa.st === "show" || g.paDist() <= 4 + skill * 3; g.bt = g.bt || 0;
    if (see || !g.bp || g.time - g.bpT > 3) { if (see || !g.bp || skill > 0.6) { g.bp = near(g.pa); g.bpT = g.time; } }
    if (g.time - g.bt < 0.05 + (1 - skill) * 0.7) return { d: m.want }; g.bt = g.time;
    const a = near(m), P = dist(g.bp[0], g.bp[1]), D = dist(a[0], a[1]);
    let bd = null, bv = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = a[0] + DIR[i][0], v = a[1] + DIR[i][1]; if (!open(u, v) || g.shut(u, v)) continue; const Q = dist(u, v), pd = P[id(u, v)];
      let c = 0, nr = 99; for (let k = 0; k < C * N; k++) if ((g.candy[k] || g.lamp[k]) && Q[k] < nr && (P[k] > Q[k] + 2 || skill < 0.3)) nr = Q[k];
      c -= nr * 1.2; const danger = 3 + skill * 3; if (pd < danger) c -= (danger - pd) * 9 * (0.35 + skill); 
      const s = g.pa.st === "show" ? sight(u, v, g.pa.x, g.pa.y, SIGHT) : null; if (s) c -= 12 * skill;
      let ex = 0; for (const [q, r] of DIR) if (open(u + q, v + r) && P[id(u + q, v + r)] > pd) ex++; c += ex * 0.6; if (i === (m.d + 2) % 4) c -= 0.8;
      c += Math.random() * (1 - skill) * 5; if (c > bv) { bv = c; bd = i; }
    }
    return { d: bd };
  }
  const api = { MAP, C, N, DIR, SIGHT, LIVES, START, create, bot, pos, near, open, dist, id, sight };
  if (typeof module !== "undefined") module.exports = api; else root.PD = api;
})(typeof self !== "undefined" ? self : this);
