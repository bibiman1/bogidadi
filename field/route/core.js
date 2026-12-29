// ルート(番外、todo 437、D1113)の決まり。だれもいない道を、選んだ曲が鳴っているあいだ走る。絵と音は view.js。
// 長さは「区切り」(道の 1 こま)、横は道の半分の幅を 1 とする。道は面ごとに決まっていて、毎回同じ
(function () {
  "use strict";
  const V = 58, PB = 7, CEN = 0.27, WID = 70, ARM = 180, SPMAX = 7, END = 170;
  // 曲: v = 最高の速さ、t = 曲の長さ
  const SONG = [{ n: "とばしや", v: 1.06, t: 0.9 }, { n: "なみのり", v: 1, t: 1 }, { n: "かえりみち", v: 0.93, t: 1.13 }];
  // 面: 10 か所。c = 曲がりのきつさ、h = 坂、z = じゃま物、ob = 置く物
  const STAGE = [
    { n: "峠道", lv: 0, c: 0.72, h: 0.7, z: 0.5, ob: ["cone"] },
    { n: "砂の国道", lv: 1, c: 0.7, h: 0.4, z: 0.9, ob: ["kusa", "cone"] },
    { n: "海ぞい", lv: 1, c: 0.88, h: 0.5, z: 0.7, ob: ["cone", "saku"] },
    { n: "塩の原", lv: 2, c: 0.72, h: 0.12, z: 1.4, ob: ["kusa", "iwa"] },
    { n: "ひまわり畑", lv: 2, c: 0.9, h: 0.9, z: 1, ob: ["cone", "taiya"] },
    { n: "夜の町", lv: 2, c: 1, h: 0.3, z: 1, ob: ["saku", "cone", "taiya"] },
    { n: "夕やけの谷", lv: 3, c: 0.95, h: 1, z: 1.3, ob: ["iwa", "kusa"], goal: "ダイナー" },
    { n: "雨の工場", lv: 3, c: 0.95, h: 0.3, z: 1.6, ob: ["taiya", "saku"], goal: "駅" },
    { n: "雪の峠", lv: 3, c: 1.06, h: 1, z: 1.1, ob: ["iwa", "cone"], goal: "灯台" },
    { n: "星の橋", lv: 3, c: 1.02, h: 0.6, z: 1.3, ob: ["saku", "cone"], goal: "遊園地" },
  ];
  const id = (lv, i) => lv * (lv + 1) / 2 + i;
  // じゃま物の半分の幅と、当たったときに残る速さ(0 = ころぶ)
  const OB = { cone: { w: 0.1, k: 0.72 }, kusa: { w: 0.16, k: 0.72 }, taiya: { w: 0.16, k: 0.5 }, saku: { w: 0.32, k: 0 }, iwa: { w: 0.2, k: 0 } };
  const CAR = 0.2, ease = (t) => t * t * (3 - 2 * t);
  const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  function create(song = 1) {
    const S = SONG[song], g = {
      song, st: "ready", t: 0, time: 0, pos: 20, v: 0, x: 0, dir: 0, seg: [], lv: 0, ix: 0, th: 0, path: [0], fork: null, gate: [], left: Math.round(38 * S.t), full: Math.round(38 * S.t), score: 0, spin: 0, safe: 0, slide: 0, sdir: 0, boost: 0, off: false, wob: 0, got: 0, line: 0, over: false, overT: 0, ev: [], vmax: V * S.v,
      at: (i) => g.seg[Math.max(0, Math.min(g.seg.length - 1, Math.floor(i)))], kmh: () => Math.round(g.v / V * 180), stage: () => STAGE[g.th],
    };
    const say = (k, o) => g.ev.push(Object.assign({ k }, o)); let y = 0, cen = 0;
    const push = (o) => { const s = Object.assign({ k: 0, y, c: cen, sp: 0, two: false, th: 0, ob: [], side: [] }, o); g.seg.push(s); return s; };
    function leg(th) {
      const D = STAGE[th], rnd = rng(th * 977 + 5), body = []; let sgn = rnd() < 0.5 ? -1 : 1;
      const road = (a, h, b, k, dy) => { const n = a + h + b, y0 = y; for (let i = 0; i < n; i++) { y = y0 + dy * ease((i + 1) / n); body.push(push({ th, k: k * (i < a ? ease(i / a) : i < a + h ? 1 : ease((n - i) / b)) })); } };
      road(10, 60, 10, 0, 0);
      for (let i = 0; i < 9; i++) {
        const u = rnd(), hard = u > 0.62, k = (hard ? 4.6 + rnd() * 0.9 : 1.8 + rnd() * 1.6) * D.c, dy = (rnd() - 0.5) * 16 * D.h;
        road(24, Math.round(hard ? 42 + rnd() * 30 : 50 + rnd() * 50), 24, k * sgn, dy); if (rnd() < 0.62) sgn = -sgn;
        if (rnd() < 0.5) road(8, 20 + Math.round(rnd() * 40), 8, 0, (rnd() - 0.5) * 12 * D.h);
      }
      road(10, 40, 10, 0, 0);
      // じゃま物とレコード。前の物から 34 こま以上あけ、道の半分はかならず空ける
      let at = 70; while (at < body.length - 60) {
        const s = body[at], q = rnd();
        if (q < 0.42 * D.z) { const calm = Math.max(Math.abs(s.k), Math.abs(body[at - 20].k)) < 3.2; let k = D.ob[Math.floor(rnd() * D.ob.length)]; if (!calm && OB[k].k === 0) k = "cone"; const sd = rnd() < 0.5 ? -1 : 1; if (k === "cone") for (let i = 0; i < 4; i++) body[at + i * 5].ob.push({ k, x: sd * (0.78 - i * 0.2) }); else if (k === "kusa") s.ob.push({ k, x: sd * 1.1, u: -sd * 0.55 }); else s.ob.push({ k, x: sd * (0.15 + rnd() * 0.5) }); at += 34 + Math.floor(rnd() * 40 / D.z); }
        else if (q < 0.42 * D.z + 0.3) { const x0 = (rnd() - 0.5) * 1.1, x1 = Math.max(-0.7, Math.min(0.7, x0 + (rnd() - 0.5) * 0.9)); for (let i = 0; i < 5; i++) body[at + i * 6].ob.push({ k: "rec", i, x: x0 + (x1 - x0) * i / 4 }); at += 52; } else at += 24;
      }
      // 道ばたの物。何を描くかは view.js が面ごとに決める(n = 種)
      body.forEach((s, i) => { if (i % 4 === 0 && rnd() < 0.62) s.side.push({ x: 1.5 + rnd() * 0.5, n: rnd() }); if (i % 4 === 2 && rnd() < 0.62) s.side.push({ x: -1.5 - rnd() * 0.5, n: rnd() }); if (i % 3 === 1) s.side.push({ x: (rnd() < 0.5 ? -1 : 1) * (2.4 + rnd() * 3), n: rnd(), far: true }); if (Math.abs(s.k) > 3.4 && i % 9 === 0) s.side.push({ x: -Math.sign(s.k) * 1.28, n: 0, arrow: Math.sign(s.k) }); });
      if (D.lv < 3) { // 分かれ道: 広がって、二つに割れる
        g.fork = { a: g.seg.length, side: 0, th, done: false }; const c0 = cen;
        for (let i = 0; i < WID + ARM; i++) { const u = (i - WID) / ARM; push({ th, two: true, c: c0, sp: i < WID ? ease(i / WID) : 1 + (SPMAX - 1) * (u * 0.35 + u * u * 0.65) }); }
      } else { g.goal = g.seg.length + 30; for (let i = 0; i < END; i++) push({ th, end: true }); }
    }
    function choose() { const f = g.fork, s = g.x < 0 ? -1 : 1, a = f.a + WID, sp = g.at(g.pos).sp; f.done = true; f.side = s; g.x -= s * sp; for (let i = f.a; i < g.seg.length; i++) g.seg[i].arm = s; for (let i = Math.floor(g.pos); i < g.seg.length; i++) { const q = g.seg[i]; q.o = q.c - s * q.sp; q.c += s * q.sp; } cen = g.seg[g.seg.length - 1].c; g.ix += s > 0 ? 1 : 0; g.lv++; const th = id(g.lv, g.ix); g.gate.push({ at: g.seg.length + 6, th }); say("fork", { s, th }); leg(th); }
    leg(0);

    function crash(why) { if (g.safe > 0) return; { g.spin = 1.1; g.v = Math.min(g.v, g.vmax * 0.35); g.safe = 2; say("crash", { why }); } g.slide = 0; g.boost = 0; g.line = 0; }
    g.step = (dt, c = {}) => {
      g.ev = []; g.time += dt; g.t += dt;
      if (g.st === "ready") { if (g.t > 1.5) { g.st = "run"; g.t = 0; say("go"); } return; }
      if (g.over) { g.overT += dt; g.v = Math.max(0, g.v - V * 0.4 * dt); g.pos += g.v * dt; g.slide = 0; if (g.st === "goal") g.x += (0 - g.x) * Math.min(1, dt * 2); return; }
      const p = g.v / V, S0 = g.at(g.pos), two = S0.two && !S0.arm; let dir = g.spin > 0 ? 0 : (c.r ? 1 : 0) - (c.l ? 1 : 0);
      g.dir += (dir - g.dir) * Math.min(1, dt * 14); g.safe = Math.max(0, g.safe - dt); g.wob = Math.max(0, g.wob - dt); g.boost = Math.max(0, g.boost - dt);
      // すべる: A を押しながら曲がる。よく曲がるが少し遅くなり、長くすべって離すと、しばらく速い
      if (c.a && dir && p > 0.45 && g.spin <= 0 && !g.off) { if (!g.slide || g.sdir !== dir) { if (!g.slide) say("slide"); g.sdir = dir; g.slide = g.slide && g.sdir === dir ? g.slide : 0.001; } if (S0.k * dir > 1) g.slide += dt; }
      else if (g.slide) { if (g.slide > 0.55 && !c.a) { g.boost = Math.min(1.8, 0.6 + g.slide * 0.7); g.score += Math.round(g.slide * 10) * 20; say("boost", { n: Math.round(g.slide * 10) * 20 }); } g.slide = 0; }
      g.x += dt * 2 * Math.min(1, p * 1.15) * (dir * (g.slide ? 1.85 : 1) - p * S0.k * CEN);
      const lim = two ? S0.sp + 1 : 1, off = Math.abs(g.x) > lim + 0.04; if (off && !g.off) say("off"); g.off = off; g.x = Math.max(-lim - 1.3, Math.min(lim + 1.3, g.x));
      const top = g.spin > 0 ? g.vmax * 0.1 : g.off ? g.vmax * 0.4 : c.a && !dir ? g.vmax * 0.35 : g.slide ? g.vmax * 0.86 : g.boost > 0 ? g.vmax * 1.12 : g.vmax;
      if (g.v < top) g.v = Math.min(top, g.v + V * dt * (g.boost > 0 ? 0.6 : g.v < V * 0.6 ? 0.34 : 0.17)); else g.v = Math.max(top, g.v - V * dt * (g.spin > 0 ? 1 : g.off ? 0.85 : c.a && !dir ? 0.7 : 0.3)); g.spin = Math.max(0, g.spin - dt);
      const a = g.pos; g.pos += g.v * dt; g.score += g.v * dt * 1.5 * (g.off ? 0 : 1);
      for (let i = Math.floor(a) - 1; i < g.pos + 60 && i < g.seg.length; i++) if (i >= 0) for (const o of g.seg[i].ob) if (o.u && !o.hit && i - g.pos < 55) { o.x += o.u * dt; if (Math.abs(o.x) > 2.4) o.hit = true; }
      for (let i = Math.floor(a) + 1; i <= g.pos; i++) {
        const s = g.at(i); for (const o of s.ob) { if (o.hit) continue; const d = Math.abs(o.x - g.x);
          if (o.k === "rec") { if (!o.i) g.line = 0; if (d < CAR + 0.17) { o.hit = true; g.got++; g.line++; g.score += 100 * g.line; say("rec", { n: g.line }); if (g.line === 5) { g.line = 0; g.left = Math.min(99, g.left + 1); say("line"); } } }
          else if (d < CAR + OB[o.k].w && g.safe <= 0) { o.hit = true; o.fly = g.time; const k = OB[o.k].k; if (k) { g.v *= k; g.wob = 0.35; g.line = 0; g.slide = 0; g.boost = 0; say("bump", { o: o.k }); } else crash(o.k); } }
        for (const o of s.side) if (!o.far && Math.abs(o.x - g.x) < 0.26 && p > 0.12 && g.safe <= 0) { crash("side"); break; }
        const f = g.fork; if (f && !f.done && i >= f.a + WID) choose();
        if (f && f.done && i === f.a + WID + 34 && Math.abs(g.x + f.side * g.at(i).sp) < 0.5) crash("nose"); // 分かれ目の看板
        for (const q of g.gate) if (!q.done && i >= q.at) { q.done = true; g.th = q.th; g.path.push(q.th); const n = Math.round(21 * S.t); g.left = Math.min(99, g.left + n); g.full = g.left; say("gate", { th: q.th, n }); }
        if (g.goal && i === g.goal && !g.over) { g.over = true; g.st = "goal"; g.bonus = Math.ceil(g.left) * 500; g.score = Math.floor(g.score) + 10000 + g.bonus; say("goal", { th: g.th }); return; }
      }
      const w = g.left; g.left = Math.max(0, g.left - dt); if (w > 10 && g.left <= 10) say("warn");
      if (!g.left) { g.over = true; g.st = "end"; g.score = Math.floor(g.score); say("end"); }
    };
    return g;
  }
  // 走り手(デモと、確かめ用)。skill 0〜1: 先を見る遠さと、すべりを使うか
  function bot(g, skill = 1, want = 0) {
    const b = g.b || (g.b = { n: 0, t: 0 }); if (g.time - b.t > 0.5) { b.t = g.time; b.n = (Math.random() - 0.5) * (1 - skill) * 1.5; }
    const s = g.at(g.pos + 2), f = g.fork, look = 10 + skill * 34; let tx = 0;
    if (f && !f.done && g.pos > f.a - 40) tx = (want || (f.w = f.w || (Math.random() < 0.5 ? -1 : 1))) * Math.max(0.5, s.sp); else {
      const list = []; for (let i = Math.floor(g.pos) + 1; i < g.pos + look; i++) for (const o of g.at(i).ob) if (!o.hit) list.push([i, o]);
      const bad = list.filter((q) => q[1].k !== "rec"), rec = list.find((q) => q[1].k === "rec"); if (rec) tx = rec[1].x; if (bad.length) { let best = 1e9; for (let u = -0.85; u <= 0.86; u += 0.1) { let c = Math.abs(u - tx) * 0.3 + Math.abs(u - g.x) * 0.25; for (const [i, o] of bad) { const px = o.x + (o.u || 0) * (i - g.pos) / Math.max(8, g.v), d = Math.abs(px - u); if (d < CAR + OB[o.k].w + 0.06 + 0.12 * skill) c += 6; } if (c < best) { best = c; b.u = u; } } tx = b.u; }
    }
    // 5 つの動かし方のうち、行きたい所へいちばん近づくものを選ぶ。へたな走り手は、きつい曲がりでしかすべらない
    const p = g.v / V, k = g.at(g.pos + 3 + skill * 3).k, e = Math.max(-0.92, Math.min(0.92, tx)) + b.n * 0.5 - g.x, want1 = Math.max(-2.2, Math.min(2.2, e * 8)); let best = 1e9, o = {};
    for (const [d, a] of [[0, 0], [-1, 0], [1, 0], [-1, 1], [1, 1]]) { const u = 2 * Math.min(1, p * 1.15) * (d * (a ? 1.85 : 1) - p * k * CEN), c = Math.abs(u - want1) + (a ? (d * k > 2.6 ? (g.slide ? -1.1 : 0) : 1.2) + (1 - skill) * 0.8 : 0); if (c < best) { best = c; o = { l: d < 0, r: d > 0, a: !!a }; } }
    return o;
  }
  const O = { V, PB, WID, ARM, SONG, STAGE, OB, CAR, id, create, bot };
  if (typeof module !== "undefined") module.exports = O; else self.RT = O;
})();
