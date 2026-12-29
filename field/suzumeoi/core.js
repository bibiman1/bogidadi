// すずめおい(番外、todo 437、D1094〜D1096): 決まりと動きだけ。画面にはさわらない(node でも読める)
// 下じきはギャラクシアン(1979): 列でゆれ、1 羽ずつ弧をえがいて飛びこむ。打てる音は一度に 1 つ。絵も音も数字も、写さずに作った
(function (root) {
  "use strict";
  const W = 224, H = 288, GY = 273, KY = 262; // 柿の高さ、かかしの足もと
  const FRUIT = 8, SLOT = (i) => 21 + i * 26; // 実の置き場所
  const COLS = 7, GAPX = 27, GAPY = 23, TOP = 42;
  const SHOT = 290, KSPD = 108;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function create(rnd = Math.random) {
    const g = { t: 0, wave: 0, score: 0, over: false, overT: 0, fruit: Array(FRUIT).fill(true), birds: [], drops: [], shot: null, ki: { x: W / 2, dir: 0, stun: 0, clap: 0, walk: 0 }, ev: [], next: 2.4, rest: 0, miss: 0 };
    const say = (k, x, y, n) => g.ev.push({ k, x, y, n });
    const level = () => Math.min(g.wave, 12);
    const home = (b) => ({ x: W / 2 + (b.c - (COLS - 1) / 2) * GAPX + Math.sin(g.t * 0.9) * 14, y: TOP + b.r * GAPY + Math.sin(g.t * 2.2 + b.c * 0.7) * 1.5 });
    function spawn() {
      g.wave++;
      g.birds = [];
      for (let r = 0; r < 4; r++) for (let c = 0; c < COLS; c++) {
        if (r === 0 && (c < 2 || c > 4)) continue; // いちばん上は、かしら(白いすずめ)3 羽
        if (g.wave === 1 && r === 3) continue; // 1 面は少なく
        g.birds.push({ r, c, boss: r === 0, st: "enter", x: (c % 2 ? -20 : W + 20) + (c % 2 ? -1 : 1) * (r * 12 + c * 4), y: 20 + r * 10, a: 0, t: 0, got: false, target: -1, seed: rnd() * 6.28 });
      }
      g.next = Math.max(0.8, 2.8 - g.wave * 0.2);
      say("wave", 0, 0, g.wave);
    }
    const flying = () => g.birds.filter((b) => b.st === "peel" || b.st === "dive" || b.st === "back");
    function pickFruit(x, used) {
      let best = -1, d = 1e9;
      for (let i = 0; i < FRUIT; i++) if (g.fruit[i] && !used.has(i)) { const q = Math.abs(SLOT(i) - x) * (0.6 + rnd() * 0.8); if (q < d) (d = q), (best = i); }
      return best;
    }
    function dive(b, side, target, lead) { b.st = "peel"; b.t = 0; b.side = side; b.target = target; b.lead = lead || null; b.a = -Math.PI / 2; say("peel", b.x, b.y); }
    function launch() {
      const row = g.birds.filter((b) => b.st === "row");
      if (!row.length) return;
      const used = new Set(g.birds.filter((b) => b.target >= 0).map((b) => b.target));
      // はしの鳥から離れる。面が進むと、かしらが 2 羽までつれてくる
      const boss = row.filter((b) => b.boss), lead = boss.length && rnd() < 0.28 ? boss[Math.floor(rnd() * boss.length)] : null;
      let b = lead;
      if (!b) { const e = row.slice().sort((p, q) => p.c - q.c || q.r - p.r); b = rnd() < 0.5 ? e[Math.floor(rnd() * Math.min(4, e.length))] : e[e.length - 1 - Math.floor(rnd() * Math.min(4, e.length))]; }
      const side = b.x < W / 2 ? -1 : 1, f = pickFruit(b.x, used);
      used.add(f); dive(b, side, f);
      if (lead && g.wave >= 2) row.filter((q) => !q.boss && Math.abs(q.c - b.c) <= 1 && q.r === 1).slice(0, g.wave >= 4 ? 2 : 1).forEach((q) => { const i = pickFruit(q.x, used); used.add(i); dive(q, side, i); q.t = -0.16; });
    }
    function hit(b, x, y) {
      const fly = b.st !== "row" && b.st !== "enter", p = (b.boss ? 60 : 30) * (fly ? 2 : 1) + (b.got ? 50 : 0);
      g.score += p; say("hit", b.x, b.y, p);
      if (b.got) { g.drops.push({ x: clamp(b.x, 12, W - 12), y: b.y + 14, vy: -30, slot: b.target }); say("drop", b.x, b.y); }
      b.st = "flee"; b.t = 0; b.got = false; b.target = -1; b.vx = (b.x < W / 2 ? -1 : 1) * (50 + rnd() * 50);
    }
    function moveBird(b, dt) {
      b.t += dt;
      const sp = 76 + level() * 8;
      if (b.st === "row") { const h = home(b); b.x = h.x; b.y = h.y; b.a = 0; return; }
      if (b.st === "enter") { // 左右から、弧をえがいて列につく
        const h = home(b), q = Math.min(1, dt * 2.6); if (b.t < b.r * 0.18 + b.c * 0.05) return;
        b.x += (h.x - b.x) * q; b.y += (h.y - b.y) * q + Math.sin(b.t * 5) * 0.4;
        if (Math.abs(h.x - b.x) + Math.abs(h.y - b.y) < 2) b.st = "row"; return;
      }
      if (b.st === "flee") { b.x += b.vx * dt; b.y -= (40 + b.t * 260) * dt; if (b.y < -20 || b.x < -30 || b.x > W + 30) b.st = "gone"; return; }
      if (b.st === "peel") { // 列を離れ、外へくるりと回る
        if (b.t < 0) { const h = home(b); b.x = h.x; b.y = h.y; return; }
        b.a += b.side * (Math.PI / 0.62) * dt; b.x += Math.cos(b.a) * 72 * dt; b.y += Math.sin(b.a) * 72 * dt; b.x = clamp(b.x, 12, W - 12);
        if (b.t > 0.62) { b.st = "dive"; b.t = 0; b.a = Math.PI / 2; } return;
      }
      if (b.st === "dive") {
        if (b.target >= 0 && !g.fruit[b.target]) b.target = -1;
        const tx = b.target >= 0 ? SLOT(b.target) : clamp(b.x, 20, W - 20), left = GY - b.y;
        // はじめは大きくゆれ、近づくほど実へまっすぐ
        const want = tx + Math.sin(b.t * 3.1 + b.seed) * Math.min(70, Math.max(0, left - 28) * 0.42);
        b.vx = clamp((want - b.x) * 3.4, -sp * 1.15, sp * 1.15); b.x = clamp(b.x + b.vx * dt, 12, W - 12); b.y += sp * dt; b.a = Math.atan2(sp, b.vx);
        const k = g.ki; if (k.stun <= 0 && k.safe <= 0 && Math.abs(b.x - k.x) < 16 && Math.abs(b.y - (KY - 40)) < 12) { k.stun = 0.75; k.safe = 1.6; say("bump", k.x, KY - 44); }
        if (b.target >= 0 && b.y >= GY - 9) { g.fruit[b.target] = false; b.got = true; b.st = "back"; b.t = 0; say("grab", b.x, b.y); }
        else if (b.y > H + 12) { b.y = -12; b.st = "back"; b.t = 9; }
        return;
      }
      if (b.st === "back") { // 列へ帰る。実をくわえていると遅い
        const h = home(b), v = b.got ? sp * 0.72 : sp * 1.3, dx = h.x - b.x + (b.got ? Math.sin(b.t * 2.6 + b.seed) * Math.min(46, (b.y - h.y) * 0.4) : 0), dy = h.y - b.y, d = Math.hypot(dx, dy) || 1;
        b.vx = dx / d * v; b.x += b.vx * dt; b.y += dy / d * v * dt; b.a = Math.atan2(dy, dx);
        if (Math.hypot(h.x - b.x, h.y - b.y) < 5) { b.st = "row"; if (b.got) { b.got = false; b.fat = true; say("eat", b.x, b.y); } b.target = -1; }
      }
    }
    // inp: { x: -1〜1, a: 押した }
    g.step = function (dt, inp) {
      g.ev.length = 0; g.t += dt;
      const k = g.ki; k.stun = Math.max(0, k.stun - dt); k.safe = Math.max(0, (k.safe || 0) - dt); k.clap = Math.max(0, k.clap - dt);
      if (g.over) { g.overT += dt; g.birds.forEach((b) => { if (b.st !== "flee" && b.st !== "gone") land(b, dt); else moveBird(b, dt); }); return; }
      k.dir = k.stun > 0 ? 0 : Math.abs(inp.x) < 0.15 ? 0 : clamp(inp.x, -1, 1);
      k.x = clamp(k.x + k.dir * KSPD * dt, 24, W - 24); k.walk = k.dir ? k.walk + dt : 0;
      if (inp.a && !g.shot && k.stun <= 0) { g.shot = { x: k.x, y: KY - 60 }; k.clap = 0.3; say("clap", k.x, KY - 60); }
      if (g.shot) {
        g.shot.y -= SHOT * dt;
        const s = g.shot; let h = null;
        for (const b of g.birds) if (b.st !== "flee" && b.st !== "gone" && Math.abs(b.x - s.x) < (b.fat ? 15 : 13) && Math.abs(b.y - s.y) < 10 && (!h || b.y > h.y)) h = b;
        if (h) { hit(h); g.shot = null; } else if (s.y < 16) { g.shot = null; g.miss++; }
      }
      g.birds.forEach((b) => moveBird(b, dt)); g.birds = g.birds.filter((b) => b.st !== "gone");
      for (const d of g.drops) {
        d.vy = Math.min(105, d.vy + 150 * dt); d.y += d.vy * dt;
        if (d.y > KY - 56 && d.y < KY && Math.abs(d.x - k.x) < 27) { d.done = true; g.fruit[d.slot] = true; g.score += 100; say("catch", d.x, d.y, 100); }
        else if (d.y > GY) { d.done = true; say("splat", d.x, GY); }
      }
      g.drops = g.drops.filter((d) => !d.done);
      if (g.rest > 0) { g.rest -= dt; if (g.rest <= 0) spawn(); return; }
      const alive = g.birds.filter((b) => b.st !== "flee"), ready = !alive.some((b) => b.st === "enter");
      if (!alive.length && !g.drops.length) { // 面の終わり: 残った実のぶん点が入り、実が 1 つなる
        const n = g.fruit.filter(Boolean).length; g.score += n * 50; const e = g.fruit.indexOf(false); if (e >= 0) g.fruit[e] = true;
        g.rest = 2.4; say("clear", 0, 0, n); return;
      }
      if (ready && (g.next -= dt) <= 0) {
        const few = alive.length <= 5, max = Math.min(7, 2 + Math.floor(g.wave / 2) + (few ? 1 : 0));
        if (flying().length < max) launch();
        g.next = Math.max(0.55, 3 - level() * 0.23) * (0.7 + rnd() * 0.6) * (few ? 0.6 : 1);
      }
      if (!g.fruit.some(Boolean) && !g.drops.length && !g.birds.some((b) => b.got)) { g.over = true; g.shot = null; say("over", 0, 0); }
    };
    // おわり: 残ったすずめが下りてくる。3 羽は、かかしの笠と腕にとまる。あとは、からの畑をついばむ
    function land(b, dt) {
      if (b.st !== "land") { b.st = "land"; b.t = -rnd() * 1.4; const n = g.birds.filter((q) => q.st === "land").length - 1, k = g.ki.x, P = [[k, KY - 68], [k - 24, KY - 47], [k + 24, KY - 47]][n]; b.perch = !!P; b.tx = P ? P[0] : 14 + rnd() * (W - 28); b.ty = P ? P[1] : KY - 6 + rnd() * 20; }
      b.t += dt; if (b.t < 0) return;
      const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy); if (d < 2) { b.down = true; return; }
      const v = Math.min(120, 30 + d * 1.2); b.x += dx / d * v * dt; b.y += dy / d * v * dt; b.vx = dx; b.a = Math.atan2(dy, dx);
    }
    g.ki.safe = 0; g.rest = 0.6;
    return g;
  }
  // 台のデモと、確かめに使う打ち手。skill 0〜1
  function bot(g, skill = 0.8) {
    const k = g.ki, tof = (y) => (KY - 60 - y) / SHOT, d = g.drops.slice().sort((a, b) => b.y - a.y)[0];
    let want = k.x, a = false;
    if (d && d.y > 70) want = d.x;
    else {
      const t = g.birds.filter((b) => b.st !== "flee" && b.y < KY - 62).map((b) => { const x = clamp(b.x + (b.st === "row" || b.st === "enter" ? Math.cos(g.t * 0.9) * 15 : b.vx || 0) * tof(b.y) * skill, 10, W - 10); return { x, v: (b.got ? 220 : b.st === "dive" ? 130 : 0) - Math.abs(x - k.x) }; }).sort((p, q) => q.v - p.v)[0];
      if (t) { want = t.x; a = Math.abs(t.x - k.x) < 6; }
    }
    const dx = want - k.x; return { x: Math.abs(dx) < 3 ? 0 : clamp(dx / 8, -1, 1), a };
  }
  const api = { W, H, GY, KY, FRUIT, SLOT, create, bot };
  if (typeof module !== "undefined") module.exports = api; else root.SZ = api;
})(typeof self !== "undefined" ? self : this);
