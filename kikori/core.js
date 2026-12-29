// きこりまっしぐら(番外、todo 437、D1112): 決まりと動き。画面にはさわらない(node でも読める)。絵・音・操作は view.js
// きこりは止まれない。押すと跳び、長く押すと高く遠くへ跳ぶ。跳ぶ所の手前で、ちりんが鳴る(短い音 = 小さく、長い音 = 大きく)
(function (root) {
  "use strict";
  const W = 272, CX = 62, LIVES = 3, SEC = 2600, CUE = 0.32, PIT = -70, JV = 215, GH = 480, GD = 1000, HOLD = 0.45, FW = 7;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), LONG = { wari2: 1, iwa2: 1, kabu: 1 };
  const SIZE = { iwa: [13, 12], maruta: [16, 11], pen: [11, 15], iwa2: [32, 13], kabu: [14, 23] }; // 当たり [幅, 高さ]
  function create(rnd = Math.random) {
    const g = { x: 0, y: 0, vy: 0, air: false, hold: 0, held: false, belly: 100, score: 0, lost: 0, combo: 0, mul: 1, st: "ready", t: 0, time: 0, seg: [{ a: -400, b: 420, h: 0 }], hz: [], mango: [], next: 420, over: false, overT: 0, ev: [], sec: 0, safe: 0, coy: 0, buf: 0, ate: 0 };
    let H = 0, down = 0; const say = (k, o) => g.ev.push(Object.assign({ k }, o));
    g.speed = (x = g.x) => 130 + Math.min(110, x / 260);
    g.foot = () => g.x + CX;
    g.ground = (x) => { for (const s of g.seg) if (x >= s.a && x < s.b) return s.h; return null; };
    const ext = (b) => { g.seg[g.seg.length - 1].b = b; }, mg = (x, y, big = false) => g.mango.push({ x, y, big, got: false });
    function more() { // 先の道を作る
      while (g.next < g.x + W + 320) {
        const x = g.next, n = x / SEC, sp = g.speed(x), r = rnd(), rest = sp * (Math.max(0.8, 1.55 - n * 0.09) + rnd() * Math.max(0.2, 0.45 - n * 0.03)); let k, end = x;
        if (r < 0.2) k = "iwa"; else if (r < 0.34) k = "wari"; else if (r < 0.46) k = n > 0.5 ? "pen" : "iwa"; else if (r < 0.58) k = "maruta"; else if (r < 0.7) k = n > 0.4 && H < 40 ? "dan" : "iwa"; else if (r < 0.8) k = n > 0.7 ? "wari2" : "wari"; else if (r < 0.9) k = n > 1 ? "iwa2" : "maruta"; else k = n > 1.4 ? "kabu" : "iwa";
        const z = { k, x, h: H, rung: false, done: false, hit: false, long: !!LONG[k], mute: n > 1 && Math.floor(n) % 5 !== 4 && rnd() < Math.min(0.5, 0.12 + n * 0.04) }; // mute = ちりんが遅れていて鳴らない。目で見て跳ぶ。吹雪の区(4)では必ず鳴る
        if (k === "wari" || k === "wari2") { const w = Math.round(sp * (k === "wari" ? 0.25 : 0.42)); ext(x); end = x + w; z.w = w; g.seg.push({ a: end, b: end, h: H }); for (let i = 0; i < 3; i++) mg(x + w * (i + 0.5) / 3, H + (k === "wari" ? 28 : 42) - Math.abs(i - 1) * 8); }
        else if (k === "dan") { ext(x); H += 20; down = 1 + Math.floor(rnd() * 3); z.w = 4; g.seg.push({ a: x, b: x, h: H }); mg(x + 12, H + 22); mg(x + 26, H + 18); }
        else { z.w = SIZE[k][0]; z.top = SIZE[k][1]; end = x + z.w; for (let i = 0; i < 3; i++) if (k !== "pen") mg(x + z.w / 2 + (i - 1) * 15, H + z.top + 22 - Math.abs(i - 1) * 7); }
        g.hz.push(z); g.next = end + rest; ext(g.next);
        if (rest > sp * 1.1) { const c = 2 + Math.floor(rnd() * 3); if (rnd() < 0.75) for (let i = 0; i < c; i++) mg(end + rest * 0.45 + i * 14, H + 9); else if (n > 0.6) mg(end + rest * 0.52, H + 52, true); }
        if (H > 0 && k !== "dan" && --down <= 0) { const e = end + rest * 0.42; ext(e); H -= 20; down = 1 + Math.floor(rnd() * 2); g.seg.push({ a: e, b: g.next, h: H }); g.mango = g.mango.filter((m) => m.x < end + rest * 0.3); mg(e + 20, H + 26); mg(e + 34, H + 16); }
      }
      g.seg = g.seg.filter((s) => s.b > g.x - 60); g.hz = g.hz.filter((z) => z.x + z.w > g.x - 60); g.mango = g.mango.filter((m) => m.x > g.x - 40);
    }
    function again() { H = 0; down = 0; g.seg = [{ a: g.x - 400, b: g.x + 400, h: 0 }]; g.hz = []; g.mango = []; g.next = g.x + 400; g.y = 0; g.vy = 0; g.air = false; g.belly = Math.max(70, g.belly); g.combo = 0; g.mul = 1; g.safe = 0; g.held = true; g.st = "ready"; g.t = 0; more(); }
    g.eta = (z) => (z.x - g.foot() - (z.top ? FW : 0)) / (g.speed() + (z.k === "pen" ? 22 : 0)); // あと何秒で届くか
    function die(k) { g.lost++; g.st = "fall"; g.t = 0; g.combo = 0; g.mul = 1; say("fall", { how: k, x: g.foot(), y: g.y }); }
    function trip(z) { g.safe = 1.1; g.belly = Math.max(0, g.belly - 22); g.combo = 0; g.mul = 1; g.trip = 0.55; say("trip", { x: g.foot(), y: g.y }); if (z) z.hit = z.done = true; }
    g.step = (dt, i = {}) => {
      g.ev = []; g.t += dt; g.time += dt; if (g.over) { g.overT += dt; return; } more(); const a = !!i.a;
      if (g.st === "ready") { if (g.t > 1) { g.st = "run"; g.t = 0; say("go"); } g.held = a; return; }
      if (g.st === "fall") { if (g.y > PIT) { g.vy -= GD * dt; g.y = Math.max(PIT, g.y + g.vy * dt); } if (g.t > 1.5) { if (g.lost >= LIVES) { g.over = true; say("over"); } else again(); } return; }
      const x0 = g.foot(); g.x += g.speed() * dt; const x = g.foot(); g.safe = Math.max(0, g.safe - dt); g.trip = Math.max(0, (g.trip || 0) - dt);
      for (const z of g.hz) if (z.k === "pen" && z.x < g.x + W) z.x -= 22 * dt;
      // ちりんの合図。0.3 秒前に小さく予告し、本番で鳴る
      const lead = (z) => CUE + (z.k === "kabu" ? 0.03 : z.k.startsWith("wari") ? -0.05 : z.k === "maruta" ? -0.03 : 0);
      for (const z of g.hz) if (!z.pre && !z.done && z.x > x && g.eta(z) <= lead(z) + 0.3) { z.pre = true; if (!z.mute) say("pre", { long: z.long }); }
      for (const z of g.hz) if (!z.rung && !z.done && g.eta(z) <= lead(z) && z.x > x) { z.rung = true; z.rt = g.time; if (!z.mute) say("cue", { long: z.long }); }
      // 跳ぶ
      g.buf = a && !g.held ? 0.1 : Math.max(0, g.buf - dt); g.coy = g.air ? Math.max(0, g.coy - dt) : 0.07;
      if (g.buf > 0 && g.coy > 0) { g.air = true; g.coy = g.buf = 0; g.vy = JV; g.hold = HOLD; const z = g.hz.find((q) => q.rung && !q.jt && !q.done); let ok = false; if (z) { z.jt = true; ok = g.time - z.rt < 0.24; if (ok) { g.combo++; const m = Math.min(5, 1 + Math.floor(g.combo / 4)); if (m > g.mul) say("mul", { n: m }); g.mul = m; g.score += 20 * g.mul; } } say("jump", { ok, x, y: g.y }); }
      g.held = a; if (!a && g.hold < HOLD - 0.11) g.hold = 0; g.hold = Math.max(0, g.hold - dt);
      if (g.air) { g.vy -= (g.vy > 0 && g.hold > 0 ? GH : GD) * dt; g.vy = Math.max(-330, g.vy); g.y += g.vy * dt; }
      const h = g.ground(x), h0 = g.ground(x0);
      if (h == null) { if (!g.air) { g.air = true; g.vy = 0; g.hold = 0; } if (g.y < g.floor - 14) return die("wari"); }
      else {
        if (h0 != null && h > h0 && g.y < h - 7) { if (g.safe <= 0) trip(g.hz.find((z) => z.k === "dan" && Math.abs(z.x - x) < 12)); g.y = h; g.vy = 130; g.air = true; g.hold = 0; } // 石垣にぶつかって、はね上がる
        else if (h0 == null && g.y < h - 9) return die("wari");
        if (g.y <= h && g.vy <= 0) { if (g.air && g.vy < -60) say("land", { x, y: h }); g.air = false; g.vy = 0; g.y = h; } else if (!g.air && g.y > h) { g.air = true; g.vy = 0; g.hold = 0; }
        g.floor = h;
      }
      for (const z of g.hz) { if (z.done) continue; if (z.top && x + FW > z.x + 1 && x - FW < z.x + z.w - 1 && g.y < z.h + z.top - 2 && g.safe <= 0) { trip(z); continue; } if (x - FW > z.x + z.w) { z.done = true; if (!z.hit) g.score += 10 * g.mul; } }
      for (const m of g.mango) if (!m.got && Math.abs(m.x - x) < (m.big ? 15 : 13) && m.y > g.y - 6 && m.y < g.y + (m.big ? 36 : 32)) { m.got = true; g.ate++; g.belly = Math.min(100, g.belly + (m.big ? 16 : 4)); const n = (m.big ? 100 : 10) * g.mul; g.score += n; say("eat", { x: m.x, y: m.y, big: m.big, n }); }
      const b0 = g.belly; g.belly = Math.max(0, g.belly - dt * (5.4 + Math.min(9, g.x / SEC * 0.75))); if (b0 > 25 && g.belly <= 25) say("warn"); if (g.belly <= 0 && !g.air) return die("hara");
      const n = Math.floor(g.x / SEC); if (n > g.sec) { g.sec = n; g.score += 300; g.belly = Math.min(100, g.belly + 20); say("sec", { n: n + 1 }); }
    };
    g.floor = 0; g.dist = () => Math.floor(g.x / 10); more(); return g;
  }
  // 確かめとデモの打ち手: ちりんの合図の時に跳ぶ。skill 1 = うまい
  function bot(g, skill = 1) {
    if (g.st !== "run") return {}; const c = g.hz.find((z) => z.rung && !z.done && !z.jt);
    if (c && c !== g.bz) { g.bz = c; const miss = Math.random() < (1 - skill) * 0.16; g.bt = g.time + 0.05 + Math.random() * 0.06 + (1 - skill) * Math.random() * (c.mute ? 0.5 : 0.24); g.bl = (miss ? !c.long : c.long) ? 0.45 : 0.13; g.be = g.bt + g.bl; if (Math.random() < (1 - skill) * 0.06) g.be = g.bt; }
    if (g.time >= g.bt && g.time < g.be) return { a: 1 };
    if (!g.air && !(g.time < g.be + 0.1)) { const m = g.mango.find((q) => q.big && !q.got && q.x - g.foot() > 0 && q.x - g.foot() < g.speed() * 0.3); if (m && skill > 0.5 && !g.hz.some((z) => !z.done && z.x > g.foot() && g.eta(z) < 1)) { g.bt = g.time; g.be = g.time + 0.4; } }
    return {};
  }
  const api = { W, CX, LIVES, SEC, CUE, SIZE, FW, create, bot };
  if (typeof module !== "undefined") module.exports = api; else root.KK = api;
})(typeof self !== "undefined" ? self : this);
