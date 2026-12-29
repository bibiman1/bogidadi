// 単結晶(番外、todo 437、D1109): 決まりと動き。画面にはさわらない(node でも読める)。絵・音・操作は view.js
// 板で玉を返して岩をくずし、中の結晶を傷つけずに掘り出す。
// 玉は板から出た直後だけ鋭い(sharp)。岩に当たると鈍り、結晶に傷をつけない。受ける瞬間に押すと、岩を 4 つ打ちぬく(pow)
(function (root) {
  "use strict";
  const C = 15, N = 15, CW = 16, CH = 12, W = C * CW, H = 316, Y0 = 18, BY = 292, BR = 3, LIVES = 3, CRACK = 4, KEEP = 0.4, V0 = 185, POW = 4, SWING = 0.2; // 強く返すと 4 つ打ちぬく
  const id = (a, b) => b * C + a, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), GOODS = ["nuno", "hiro", "yuru", "futa"];
  // 結晶の置き方: [まん中 x, y, 長さ, 太さの半分, 傾き]
  const LAY = [[[120, 96, 104, 17, 0]], [[120, 102, 104, 18, Math.PI / 2]], [[66, 78, 76, 13, 0], [174, 122, 76, 13, 0]], [[120, 100, 116, 17, -0.6]], [[120, 70, 150, 15, 0], [120, 134, 84, 13, 0]], [[60, 104, 92, 14, Math.PI / 2], [180, 104, 92, 14, Math.PI / 2]]];
  const crystal = ([x, y, len, r, a]) => ({ x, y, len, r, a, h: len / 2 - r, ux: Math.cos(a), uy: Math.sin(a), hurt: [], free: false, up: 0, ring: 0 });
  function nearest(k, x, y) { const t = clamp((x - k.x) * k.ux + (y - k.y) * k.uy, -k.h, k.h); return [k.x + k.ux * t, k.y + k.uy * t]; }
  function cellGap(k, a, b) { let m = 1e9; for (let i = 0; i <= 12; i++) { const t = -k.h + k.h * i / 6, x = k.x + k.ux * t, y = k.y + k.uy * t, u = clamp(x, a * CW, a * CW + CW), v = clamp(y, Y0 + b * CH, Y0 + b * CH + CH); m = Math.min(m, Math.hypot(x - u, y - v)); } return m - k.r; }
  function create(rnd = Math.random) {
    const g = { wave: 0, score: 0, lost: 0, st: "ready", t: 0, time: 0, cell: [], hp: [], kes: [], balls: [], goods: [], bar: { x: W / 2, w: 44, vx: 0 }, nuno: 0, hiro: 0, yuru: 0, over: false, overT: 0, ev: [], idle: 0, combo: 0, swing: 0, cool: 0 };
    const say = (k, o) => g.ev.push(Object.assign({ k }, o)), at = (a, b) => (a >= 0 && b >= 0 && a < C && b < N ? g.cell[id(a, b)] : 0); g.at = at;
    const speed = () => (V0 + Math.min(g.wave - 1, 9) * 7 + Math.min(70, g.long * 1.1)) * (g.yuru > 0 ? 0.68 : 1); g.speed = speed;
    function field() {
      const n = g.wave - 1; g.kes = LAY[n % LAY.length].map(crystal); g.cell = Array(C * N).fill(0); g.goods = []; g.nuno = g.hiro = g.yuru = 0;
      for (let b = 0; b < N; b++) for (let a = 0; a < C; a++) {
        const m = Math.min(...g.kes.map((k) => cellGap(k, a, b))); if (m < 1) continue; const edge = 42 + Math.sin(a * 1.7 + n) * 8 + Math.sin(b * 2.3 + n * 2) * 6; if (m > edge) continue; // 結晶のまわりに、でこぼこの岩のかたまり
        const v = rnd(); g.cell[id(a, b)] = m < 12 && v < 0.12 + n * 0.05 ? 2 : v < 0.05 + n * 0.03 ? 2 : n >= 2 && v > 0.97 - Math.min(n, 8) * 0.012 ? 3 : 1;
      }
      g.hp = g.cell.slice(); for (const k of g.kes) k.ring = ring(k).length;
    }
    const ring = (k) => { const o = []; for (let b = 0; b < N; b++) for (let a = 0; a < C; a++) if (at(a, b) && cellGap(k, a, b) < 14) o.push([a, b]); return o; }; g.ring = ring; // 結晶をつかんでいる岩
    function serve() { g.balls = [{ x: g.bar.x + 6, y: BY - BR, vx: 0, vy: 0, on: 6 }]; g.long = 0; g.idle = 0; g.goods = []; }
    function wave() { g.wave++; field(); g.bar.w = 44; serve(); g.st = "ready"; g.t = 0; say("wave", { n: g.wave }); }
    function crumble(a, b, n) { // 岩を 1 つ割る
      const k = id(a, b), t = g.cell[k]; g.cell[k] = 0; g.score += n || t * 10 + Math.min(10, g.combo) * 2; const x = a * CW + CW / 2, y = Y0 + b * CH + CH / 2; say("dig", { x, y, t, quiet: !!n });
      if (!n && rnd() < 0.09 && g.goods.length < 2) g.goods.push({ x, y, k: GOODS[Math.floor(rnd() * GOODS.length)] });
    }
    function hit(a, b) { const k = id(a, b); g.idle = 0; g.combo++; if (--g.hp[k] <= 0) { crumble(a, b); check(); } else say("chip", { x: a * CW + 8, y: Y0 + b * CH + 6 }); }
    g.grip = (k) => clamp((ring(k).length / k.ring - KEEP) / (1 - KEEP), 0, 1); // あとどれだけつかまれているか(1 → 0 で抜ける)
    function check() {
      for (const k of g.kes) if (!k.free && ring(k).length <= k.ring * KEEP) { k.free = true; const n = [3000, 1800, 1000, 500][Math.min(3, k.hurt.length)]; g.score += n; say("free", { x: k.x, y: k.y, n, hurt: k.hurt.length }); }
      if (g.kes.every((k) => k.free)) { g.st = "clear"; g.t = 0; g.balls = []; g.goods = []; for (let b = 0; b < N; b++) for (let a = 0; a < C; a++) if (at(a, b)) crumble(a, b, 5); say("clear"); }
    }
    // 玉を少し動かす。real でなければ、先読み(何にも傷をつけない)。当たったものを返す
    function move(q, L, real) {
      const n = Math.max(1, Math.ceil(L / 2)), s = L / n;
      for (let i = 0; i < n; i++) {
        const v = Math.hypot(q.vx, q.vy) || 1; q.x += q.vx / v * s; q.y += q.vy / v * s; let got = null;
        if (q.x < BR) { q.x = BR; q.vx = Math.abs(q.vx); got = "wall"; } if (q.x > W - BR) { q.x = W - BR; q.vx = -Math.abs(q.vx); got = "wall"; } if (q.y < BR) { q.y = BR; q.vy = Math.abs(q.vy); got = "wall"; }
        for (const k of g.kes) if (!k.free) { const [u, w] = nearest(k, q.x, q.y), d = Math.hypot(q.x - u, q.y - w); if (d < k.r + BR) { const nx = (q.x - u) / (d || 1), ny = (q.y - w) / (d || 1), dot = q.vx * nx + q.vy * ny; q.x = u + nx * (k.r + BR); q.y = w + ny * (k.r + BR); if (dot < 0) { q.vx -= 2 * dot * nx; q.vy -= 2 * dot * ny; got = "kes"; if (real) { scratch(k, q.x - nx * BR, q.y - ny * BR, q.sharp); q.pow = 0; q.sharp = false; } if (g.st !== "play") return got; } } }
        const a0 = Math.floor((q.x - BR) / CW), a1 = Math.floor((q.x + BR) / CW), b0 = Math.floor((q.y - BR - Y0) / CH), b1 = Math.floor((q.y + BR - Y0) / CH); let best = null, bd = 1e9;
        for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) if (at(a, b) && !(q.seen && q.seen.includes(id(a, b)))) { const u = clamp(q.x, a * CW, a * CW + CW), w = clamp(q.y, Y0 + b * CH, Y0 + b * CH + CH), d = Math.hypot(q.x - u, q.y - w); if (d < BR && d < bd) { bd = d; best = [a, b]; } }
        if (best) {
          const [a, b] = best; if (q.pow > 0) { q.pow--; g.idle = 0; g.combo++; if (real) { crumble(a, b); check(); if (g.st !== "play") return "rock"; } else { (q.seen = q.seen || []).push(id(a, b)); } continue; }
          const dx = q.x - (a * CW + CW / 2), dy = q.y - (Y0 + b * CH + CH / 2), px = CW / 2 + BR - Math.abs(dx), py = CH / 2 + BR - Math.abs(dy);
          if (px < py) { q.x += Math.sign(dx) * px; q.vx = Math.abs(q.vx) * Math.sign(dx); } else { q.y += Math.sign(dy) * py; q.vy = Math.abs(q.vy) * Math.sign(dy); }
          got = "rock"; if (real) { q.sharp = false; hit(a, b); if (g.st !== "play") return got; }
        }
        if (got && !real && got !== "wall") return got;
        if (real && got === "wall") say("wall", { x: q.x, y: q.y });
        if (q.vy > 0 && q.y >= BY - BR && q.y < BY + 5 && Math.abs(q.x - g.bar.x) < g.bar.w / 2 + BR) { if (!real) return "bar"; bounce(q); say("bar", { x: q.x, y: BY, strong: q.pow > 0 }); }
        if (q.y > H + 8) return "out";
      }
      return null;
    }
    const turn = (off, w) => { const a = clamp(off / (w / 2), -1, 1) * 1.08; return [Math.sin(a), -Math.cos(a)]; }; // 板のどこで受けるかで、返す向きが決まる
    function bounce(q) { const v = speed(), [a, b] = turn(q.x - g.bar.x, g.bar.w); q.vx = a * v; q.vy = b * v; q.y = BY - BR; q.sharp = true; q.pow = g.swing > 0 ? POW : 0; g.combo = 0; }
    function scratch(k, x, y, sharp) {
      g.idle = 0; if (g.nuno > 0 || !sharp) return say("soft", { x, y }); k.hurt.push([x - k.x, y - k.y]); say("scratch", { x, y, n: k.hurt.length }); if (k.hurt.length >= CRACK) { g.st = "crack"; g.t = 0; g.bad = k; g.lost++; g.balls = []; say("crack", { x: k.x, y: k.y }); }
    }
    // 返す先の先読み: 板のどこかで受けたとき、はじめに当たる物と、そこまでの点
    g.look = (x, off, pow = 0, len = 340) => { const [a, b] = turn(off, g.bar.w), q = { x: clamp(x, BR, W - BR), y: BY - BR, vx: a, vy: b, pow }, pts = []; let got = null; for (let i = 0; i < len / 6 && !got; i++) { got = move(q, 6, false); pts.push([q.x, q.y]); } return { got, pts }; };
    g.land = (q) => { const e = { x: q.x, y: q.y, vx: q.vx, vy: q.vy }; if (e.vy <= 0) return null; const k = (BY - BR - e.y) / e.vy; let x = e.x + e.vx * k; const m = W - BR * 2; x = ((x - BR) % (m * 2) + m * 2) % (m * 2); if (x > m) x = m * 2 - x; return { x: x + BR, t: k }; }; // 板の高さに着く所(壁だけを数える)
    g.step = (dt, i = {}) => {
      g.ev = []; g.t += dt; g.time += dt; if (g.over) { g.overT += dt; return; } const b = g.bar, w0 = g.hiro > 0 ? 66 : 44; b.w += clamp(w0 - b.w, -90 * dt, 90 * dt);
      const x0 = b.x; if (i.x != null) b.x += clamp(i.x - b.x, -900 * dt, 900 * dt); else if (i.d) b.x += i.d * 250 * dt; b.x = clamp(b.x, b.w / 2, W - b.w / 2); b.vx = (b.x - x0) / dt; g.swing = Math.max(0, g.swing - dt); g.cool = Math.max(0, g.cool - dt); if (i.a && g.cool <= 0 && g.st === "play" && !g.balls.some((q) => q.on != null)) { g.swing = SWING; g.cool = 0.42; say("swing"); }
      if (g.st === "clear") { for (const k of g.kes) k.up += dt; if (g.t > 3.2) wave(); return; }
      if (g.st === "crack") { if (g.t > 2) { if (g.lost >= LIVES) { g.over = true; say("over"); } else { field(); serve(); g.st = "play"; } } return; }
      if (g.st === "ready") { if (g.t > 1.2) { g.st = "play"; g.t = 0; } }
      for (const k of g.kes) if (k.free) k.up += dt; for (const k of ["nuno", "hiro", "yuru"]) g[k] = Math.max(0, g[k] - dt); g.long += dt; g.idle += dt;
      for (const q of g.balls) {
        if (q.on != null) { q.x = b.x + q.on; q.y = BY - BR; if (g.st === "play" && (i.a || g.t > 6)) { bounce(q); q.on = null; say("go", { x: q.x, y: q.y }); } continue; }
        const v = speed(); let h = Math.hypot(q.vx, q.vy); q.vx *= v / h; q.vy *= v / h; if (Math.abs(q.vy) < v * 0.18) { q.vy = v * 0.18 * (q.vy < 0 ? -1 : 1); } // 真横に走り続けない
        if (g.idle > 9) { const a = 0.4; g.idle = 0; const c = Math.cos(a), s = Math.sin(a), u = q.vx; q.vx = u * c - q.vy * s; q.vy = u * s + q.vy * c; } if (move(q, v * dt, true) === "out") q.dead = true; if (g.st !== "play") return;
      }
      g.balls = g.balls.filter((q) => !q.dead);
      for (const o of g.goods) { o.y += 62 * dt; if (Math.abs(o.x - b.x) < b.w / 2 + 6 && o.y > BY - 6 && o.y < BY + 8) { o.dead = true; g.score += 50; if (o.k === "futa") { const q = g.balls[0]; if (q && q.on == null) g.balls.push({ x: q.x, y: q.y, vx: -q.vx || 40, vy: q.vy, sharp: q.sharp, pow: 0 }); } else g[o.k] = o.k === "hiro" ? 15 : 12; say("get", { x: o.x, y: BY, g: o.k }); } }
      g.goods = g.goods.filter((o) => !o.dead && o.y < H + 10);
      if (!g.balls.length) { g.lost++; say("miss"); if (g.lost >= LIVES) { g.over = true; g.overT = 0; say("over"); } else { serve(); g.t = 0; } }
    };
    wave(); return g;
  }
  // 確かめとデモの打ち手: skill 1 = うまい。落ちる所を読み、結晶に当たらない返し方を選ぶ
  function bot(g, skill = 1) {
    if (g.st !== "play") return {}; const b = g.bar, s = g.balls.find((q) => q.on != null); if (s) return { a: g.t > 0.6, x: b.x };
    let q = null, best = null; for (const e of g.balls) { const l = g.land(e); if (l && (!best || l.t < best.t)) { best = l; q = e; } }
    if (!q) return { d: 0 }; const err = (1 - skill) * 26, key = q.vx.toFixed(1) + q.vy.toFixed(1);
    if (g.bk !== key || g.time > g.bt) {
      g.bk = key; g.bt = g.time + 0.25; g.be = (Math.random() - 0.5) * 2 * err; let sc = -1e9, off = 0, pw = false;
      for (const w of Math.random() < skill * 0.9 + 0.05 ? [0, 4] : [0]) for (let i = -6; i <= 6; i++) {
        const o = i / 6 * (b.w / 2 - 3), r = g.look(best.x, o, w); let c = Math.random() * 1.5 - Math.abs(i) * 0.12 + (w ? 7 : 0); c += r.got === "rock" ? 6 : r.got === "kes" ? (g.nuno > 0 ? 0 : -24 * skill) : 0;
        if (r.got === "rock") { const [u, v] = r.pts[r.pts.length - 1]; for (const k of g.kes) if (!k.free) for (const [a, e] of g.ring(k)) if (Math.hypot(a * CW + 8 - u, Y0 + e * CH + 6 - v) < 16) { c += 5 * skill; break; } }
        if (c > sc) { sc = c; off = o; pw = w > 0; }
      }
      g.bo = off; g.bp = pw;
    }
    const x = best.x - g.bo + g.be, a = g.bp && best.t < 0.1; return Math.abs(x - b.x) < 3 ? { x, a } : { d: Math.sign(x - b.x), a };
  }
  const api = { C, N, CW, CH, W, H, Y0, BY, BR, LIVES, CRACK, KEEP, LAY, id, create, bot, nearest, cellGap };
  if (typeof module !== "undefined") module.exports = api; else root.KS = api;
})(typeof self !== "undefined" ? self : this);
