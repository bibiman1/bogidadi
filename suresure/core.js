// すれすれ(番外、todo 437、D1110): 決まりと動き。画面にはさわらない(node でも読める)。絵・音・操作は view.js
// エクラノプランで湖の上を飛び続ける。押すと上がり、離すと下がる。水面に近いほど燃料が減らず、点が増える。触れたら落ちる
(function (root) {
  "use strict";
  const W = 272, CX = 34, LEN = 60, TOPH = 196, LIVES = 3, SEC = 2600, LOW = 20, UP = 420, DOWN = 270, VU = 92, VD = 104;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // 機体の当たり [左, 右, 下, 上](機体の左はしと腹から)
  const BODY = [[2, 58, 1, 11], [0, 12, 8, 21]];
  function create(rnd = Math.random) {
    const g = { x: 0, h: 82, vy: 0, fuel: 100, score: 0, lost: 0, st: "ready", t: 0, time: 0, best: 0, mul: 1, low: 0, obs: [], next: 0, over: false, overT: 0, ev: [], hold: false, sec: 0, home: 0, swell: [] };
    const say = (k, o) => g.ev.push(Object.assign({ k }, o));
    g.speed = (x = g.x) => 105 + Math.min(85, x / 260);
    const amp = (x) => Math.min(5.5, 1.2 + x / 4200);
    g.wave = (x, t = g.time) => { const a = amp(x); let y = a * Math.sin(x * 0.034 + t * 1.2) + a * 0.5 * Math.sin(x * 0.0127 - t * 0.8); for (const s of g.swell) { const d = (x - s.x) / s.w; if (d > -3 && d < 3) y += s.h * Math.exp(-d * d); } return y; }; // うねり s は、向こうから寄せる
    // 物の当たり [左, 右, 下, 上](水面のならしを 0 とする)
    const SHAPE = { ship: (o) => [[2, 34, -6, 9], [8, 34, 9, o.h]], kui: (o) => [[1, 9, -8, o.h]], hashi: () => [[0, 96, 44, 58]], sen: () => [[0, 190, 78, 82]], tori: () => [[1, 13, -4, 4]], can: () => [[-2, 13, -6, 13]] };
    g.boxes = (o) => SHAPE[o.k](o).map(([a, b, c, d]) => [o.x + a, o.x + b, o.y + c, o.y + d]);
    const put = (k, x, y = 0, o = {}) => g.obs.push(Object.assign({ k, x, y, got: false, near: false }, o));
    function more() { // 先の湖を作る。はじめは広く、だんだん詰まる
      while (g.next < g.x + W + 260) {
        const x = g.next, n = x / SEC, r = rnd(), gap = Math.max(150, 270 - n * 14); let len = 0;
        if (n < 0.15) { put("can", x + 60); g.next += 200; continue; }
        if (r < 0.24) { put("ship", x, 0, { h: 40 + Math.floor(rnd() * 12) + Math.min(14, Math.floor(n * 2)) }); len = 36; if (n > 2 && rnd() < 0.4) { put("ship", x + 60, 0, { h: 40 }); len = 96; } }
        else if (r < 0.42) { const c = 2 + Math.floor(rnd() * Math.min(5, 1 + n)); for (let i = 0; i < c; i++) put("kui", x + i * 16, 0, { h: 15 + Math.floor(rnd() * 12) }); len = c * 16; }
        else if (r < 0.58) { put("hashi", x); if (rnd() < 0.6) put("can", x + 40); len = 96; }
        else if (r < 0.72 && n > 0.6) { put("sen", x); if (n > 1.5 && rnd() < 0.6) put("kui", x + 90, 0, { h: 22 }); len = 190; }
        else if (r < 0.88) { const y = 34 + rnd() * 70, c = 2 + Math.floor(rnd() * 3); for (let i = 0; i < c; i++) put("tori", x + 90 + i * 17, y + Math.abs(i - 1) * 7, { v: 26 }); len = 90; }
        else { g.swell.push({ x: x + 60, w: 34, h: 12 + Math.min(16, n * 2.2) }); len = 120; }
        if (rnd() < 0.34) put("can", x + len + gap * 0.45); g.next += len + gap * (0.8 + rnd() * 0.5);
      }
      g.obs = g.obs.filter((o) => o.x > g.x - 260); g.swell = g.swell.filter((s) => s.x > g.x - 260);
    }
    function ready() { g.h = 82; g.vy = 0; g.fuel = 100; g.st = "ready"; g.t = 0; g.low = 0; g.mul = 1; g.obs = g.obs.filter((o) => o.x < g.x - 120 || o.x > g.x + 330); g.swell = g.swell.filter((s) => s.x < g.x - 100 || s.x > g.x + 330); }
    g.fly = (s, hold, dt, t) => { // 機体の動き 1 こま。先読みにも使う
      const c = s.h - Math.max(g.wave(s.x + CX + 8, t), g.wave(s.x + CX + 32, t), g.wave(s.x + CX + 54, t)); let a = hold && !s.dry ? UP : -DOWN; if (s.dry) a = -70;
      if (c < 24) a += (1 - c / 24) * 235 - s.vy * 1.6 * (1 - c / 24); // 海面効果: 水面の近くは、空気がまくらになる
      s.vy = clamp(s.vy + a * dt, -VD, VU); s.h += s.vy * dt; if (s.h > TOPH - 24) { s.h = TOPH - 24; s.vy = Math.min(0, s.vy); } s.x += g.speed(s.x) * dt; return c;
    };
    g.touch = (s, t) => { // 水か、物に触れたか
      for (const u of [6, 30, 54]) if (s.h <= g.wave(s.x + CX + u, t)) return "water";
      for (const o of g.obs) { if (o.k === "can" || o.x > s.x + 140 || o.x + 200 < s.x) continue; const mv = (t - g.time) * (o.v || 0); for (const [a, b, c, d] of g.boxes(o)) for (const [p, q, e, f] of BODY) if (s.x + CX + p < b - mv && s.x + CX + q > a - mv && s.h + e < d && s.h + f > c) return o; } return null;
    };
    g.step = (dt, i = {}) => {
      g.ev = []; g.t += dt; g.time += dt; if (g.over) { g.overT += dt; return; } more(); for (const o of g.obs) if (o.v) o.x -= o.v * dt; for (const s of g.swell) s.x -= 24 * dt;
      if (g.st === "ready") { g.x += g.speed() * dt * 0.7; g.h = 82 + Math.sin(g.t * 3) * 3; g.hold = false; if (g.t > 1.1 || (g.t > 0.3 && i.a)) { g.st = "fly"; g.t = 0; say("go"); } return; }
      if (g.st === "fall") { g.x += g.speed() * dt * Math.max(0, 0.7 - g.t); if (g.t > 1.7) { if (g.lost >= LIVES) { g.over = true; say("over"); } else ready(); } return; }
      g.hold = !!i.a; const s = { x: g.x, h: g.h, vy: g.vy, dry: g.fuel <= 0 }, c = g.fly(s, g.hold, dt, g.time); Object.assign(g, { x: s.x, h: s.h, vy: s.vy }); g.gap = c;
      const rate = clamp((c - 8) / 62, 0, 1), f0 = g.fuel; g.fuel = Math.max(0, g.fuel - dt * (1.1 + rate * 8.4)); if (f0 > 25 && g.fuel <= 25) say("warn"); if (f0 > 0 && g.fuel <= 0) say("dry");
      if (c < LOW) { g.low += dt; const m = Math.min(5, 1 + Math.floor(g.low / 1.5)); if (m > g.mul) say("mul", { n: m }); g.mul = Math.max(g.mul, m); } else if (c > 40) { g.low = Math.max(0, g.low - dt * 2.5); g.mul = Math.min(g.mul, 1 + Math.floor(g.low / 1.5)); }
      g.score += g.speed() * dt * 0.1 * g.mul;
      for (const o of g.obs) {
        if (o.k === "can") { if (!o.got) { const [a, b, , d] = g.boxes(o)[0]; if (g.x + CX + 58 > a && g.x + CX + 4 < b && g.h < d + g.wave(o.x)) { o.got = true; g.fuel = Math.min(100, g.fuel + 34); g.score += 30 * g.mul; say("can", { x: o.x, y: 10 }); } } continue; }
        if (!o.near && o.x + 40 < g.x + CX) { const e = o.gapped; o.near = true; if (e < 9) { g.score += 100 * g.mul; say("near", { x: o.x, y: g.h, n: 100 * g.mul }); } } // すれすれで抜けた
        if (Math.abs(o.x - g.x - CX) < 200) for (const [a, b, p, q] of g.boxes(o)) if (g.x + CX + 58 > a && g.x + CX < b) { const v = g.h + 1 > q ? g.h + 1 - q : g.h + 20 < p ? p - g.h - 20 : p > g.h + 11 ? p - g.h - 11 : 0; o.gapped = Math.min(o.gapped ?? 99, v); }
      }
      const n = Math.floor(g.x / SEC); if (n > g.sec) { g.sec = n; g.score += 500; say("sec", { n: n + 1 }); }
      const hit = g.touch(g, g.time); if (hit) { g.lost++; g.st = "fall"; g.t = 0; say("fall", { water: hit === "water", x: g.x + CX + 30, y: g.h }); }
    };
    g.dist = () => Math.floor(g.x / 10); more(); return g;
  }
  // 確かめとデモの打ち手: いくつかの高さを先まで飛んでみて、当たらない低い所を選ぶ。skill 1 = うまい
  const steer = (s, floor, target) => s.h - floor + s.vy * 0.16 < target;
  function bot(g, skill = 1) {
    if (g.st !== "fly") return {}; const T = [10, 15, 22, 34, 50, 66, 84, 104, 130];
    if (!(g.time < g.bt)) {
      g.bt = g.time + 0.05 + (1 - skill) * 0.4; let best = 22, bc = 1e9; const low = 9 + (1 - skill) * 22;
      for (const t0 of T) { const s = { x: g.x, h: g.h, vy: g.vy, dry: g.fuel <= 0 }; let c = Math.abs(t0 - low) * (0.25 + (100 - g.fuel) * 0.004); for (let i = 0; i < 40; i++) { const t = g.time + i * 0.05, fl = g.wave(s.x + CX + 40, t); g.fly(s, steer(s, fl, t0), 0.05, t); if (g.touch(s, t)) { c += 1000 - i * 20; break; } } if (c < bc) { bc = c; best = t0; } }
      if (Math.random() < (1 - skill) * 0.22) best = T[Math.floor(Math.random() * T.length)]; g.bh = best;
    }
    return { a: steer(g, g.wave(g.x + CX + 40), g.bh) };
  }
  const api = { W, CX, LEN, TOPH, LIVES, SEC, LOW, BODY, create, bot };
  if (typeof module !== "undefined") module.exports = api; else root.SS = api;
})(typeof self !== "undefined" ? self : this);
