// ペンギンと鉄瓶(番外、todo 437、D1108): 決まりと動き。画面にはさわらない(node でも読める)。絵・音・操作は view.js
// 氷を押してすべらせ、鉄瓶をつぶす。怒った鉄瓶は氷をとかし、水たまりはまた凍る
(function (root) {
  "use strict";
  const W = 13, H = 15, DIR = [[0, -1], [-1, 0], [0, 1], [1, 0]], LIVES = 3; // 上、左、下、右
  const EMPTY = 0, ICE = 1, MANGO = 2, WATER = 3;
  const SPEED = 5.2, SLIDE = 12, REFREEZE = 7, START = [6, 6];
  const inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H, id = (x, y) => y * W + x, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mover = (x, y, d) => ({ x, y, d, p: 0, go: false });
  const pos = (e) => [e.x + (e.go ? DIR[e.d][0] * e.p : 0), e.y + (e.go ? DIR[e.d][1] * e.p : 0)];
  const near = (e) => (e.go && e.p > 0.5 ? [e.x + DIR[e.d][0], e.y + DIR[e.d][1]] : [e.x, e.y]);
  const goal = (e) => (e.go ? [e.x + DIR[e.d][0], e.y + DIR[e.d][1]] : [e.x, e.y]); // 向かっているマス
  const gap = (a, b) => { const p = pos(a), q = pos(b); return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); };
  function advance(e, len, turn) { // マスの中心に来るたびに turn(e) が次の向き(なければ止まる)を返す
    for (let i = 0; i < 4 && len > 0; i++) {
      if (!e.go) { const d = turn(e); if (d == null) return; e.d = d; e.go = true; e.p = 0; }
      const s = Math.min(len, 1 - e.p); e.p += s; len -= s;
      if (e.p >= 1 - 1e-9) { e.x += DIR[e.d][0]; e.y += DIR[e.d][1]; e.p = 0; e.go = false; }
    }
  }
  function create(rnd = Math.random) {
    const g = { wave: 0, score: 0, lost: 0, st: "ready", t: 0, time: 0, cell: [], water: [], me: null, foes: [], ice: [], stock: 0, all: 0, lined: false, over: false, overT: 0, ev: [], shake: [0, 0, 0, 0], safe: 0 };
    const say = (k, o) => g.ev.push(Object.assign({ k }, o)), at = (x, y) => (inb(x, y) ? g.cell[id(x, y)] : ICE);
    const solid = (x, y) => { const c = at(x, y); return c === ICE || c === MANGO; };
    g.solid = solid; g.at = at;
    const taken = (x, y) => g.ice.some((b) => { const n = goal(b); return (n[0] === x && n[1] === y) || (b.x === x && b.y === y); });
    const free = (x, y) => inb(x, y) && !solid(x, y) && !taken(x, y); // 歩ける、すべって入れる
    g.free = free;
    function maze() { // 氷の迷路: 1 マスおきに掘りぬく
      g.cell = Array(W * H).fill(ICE); g.water = Array(W * H).fill(0); const st = [[START[0], START[1]]]; g.cell[id(...START)] = EMPTY;
      while (st.length) {
        const [x, y] = st[st.length - 1], c = DIR.filter(([a, b]) => inb(x + a * 2, y + b * 2) && g.cell[id(x + a * 2, y + b * 2)] === ICE); if (!c.length) { st.pop(); continue; }
        const [a, b] = c[Math.floor(rnd() * c.length)]; g.cell[id(x + a, y + b)] = EMPTY; g.cell[id(x + a * 2, y + b * 2)] = EMPTY; st.push([x + a * 2, y + b * 2]);
      }
      const inner = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g.cell[id(x, y)] === ICE) inner.push([x, y]);
      const got = []; while (got.length < 3) { const q = inner[Math.floor(rnd() * inner.length)]; if (got.every((o) => Math.abs(o[0] - q[0]) + Math.abs(o[1] - q[1]) > 4)) { got.push(q); g.cell[id(...q)] = MANGO; } }
    }
    const w = () => Math.min(g.wave, 10) - 1;
    const foe = (x, y) => Object.assign(mover(x, y, 2), { heat: 0.1 + rnd() * 0.25, st: "walk", t: 0, face: 1 });
    function wave() {
      g.wave++; maze(); g.ice = []; g.foes = []; g.lined = false; g.all = Math.min(12, 5 + g.wave); g.stock = g.all; g.long = 0;
      for (const [x, y] of [[0, 0], [12, 14], rnd() < 0.5 ? [12, 0] : [0, 14]]) { g.foes.push(foe(x, y)); g.stock--; }
      reset(); say("wave", { n: g.wave });
    }
    function reset() { // すべっている氷は止め、始まりの所を空け、近くの鉄瓶はすみへ
      for (const b of g.ice) { g.cell[id(b.x, b.y)] = b.k; g.water[id(b.x, b.y)] = 0; } g.ice = [];
      g.cell[id(...START)] = g.cell[id(...START)] === MANGO ? MANGO : EMPTY; let s = START; if (solid(...s)) s = cells().find(([x, y]) => free(x, y)) || [0, 0];
      g.me = Object.assign(mover(s[0], s[1], 2), { act: 0, push: 0, moving: false }); g.safe = 2; g.st = "ready"; g.t = 0;
      const far = cells().filter(([x, y]) => free(x, y) && Math.abs(x - s[0]) + Math.abs(y - s[1]) > 8);
      for (const f of g.foes) if (gap(f, g.me) < 6 && far.length) { const q = far[Math.floor(rnd() * far.length)]; Object.assign(f, mover(q[0], q[1], 2), { st: "walk" }); }
    }
    const cells = () => Array.from({ length: W * H }, (_, i) => [i % W, Math.floor(i / W)]);
    const max = () => (g.wave >= 6 ? 4 : 3);
    function hatch() { // 次の鉄瓶が、遠くの氷をとかして出てくる
      if (!g.stock || g.foes.length >= max()) return; const c = cells().filter(([x, y]) => at(x, y) === ICE && Math.abs(x - g.me.x) + Math.abs(y - g.me.y) > 5 && DIR.some(([a, b]) => free(x + a, y + b))); const any = c.length ? c : cells().filter(([x, y]) => free(x, y) && Math.abs(x - g.me.x) + Math.abs(y - g.me.y) > 6); if (!any.length) return;
      const [x, y] = any[Math.floor(rnd() * any.length)]; g.stock--; const f = foe(x, y); f.st = "born"; f.t = 1.4; g.foes.push(f); say("born", { x, y });
    }
    // ── 押す ──
    function push() {
      const m = g.me, [a, b] = DIR[m.d], x = m.x + a, y = m.y + b; m.push = 0.22;
      if (!inb(x, y)) { // 壁をたたく: その壁ぎわの鉄瓶が目を回す
        g.shake[m.d] = 0.5; let n = 0; for (const f of g.foes) { const q = near(f), on = m.d === 0 ? q[1] === 0 : m.d === 2 ? q[1] === H - 1 : m.d === 1 ? q[0] === 0 : q[0] === W - 1; if (on && f.st !== "born") { f.st = "dizzy"; f.t = 3; n++; } } say("wall", { d: m.d, n }); return;
      }
      if (!solid(x, y)) return say("miss");
      const k = at(x, y);
      if (free(x + a, y + b)) { g.cell[id(x, y)] = EMPTY; g.ice.push(Object.assign(mover(x, y, m.d), { k, hit: 0 })); say("push", { x, y }); }
      else if (k === ICE) { g.cell[id(x, y)] = EMPTY; g.score += 5; say("break", { x, y }); } else say("clunk", { x, y });
    }
    function lined() { // マンゴーの氷が 3 つ、たてか横に並んだ
      if (g.lined) return; const c = cells().filter(([x, y]) => at(x, y) === MANGO); if (c.length < 3) return;
      const xs = c.map((q) => q[0]).sort((a, b) => a - b), ys = c.map((q) => q[1]).sort((a, b) => a - b);
      if ((xs[0] === xs[2] && ys[2] - ys[0] === 2) || (ys[0] === ys[2] && xs[2] - xs[0] === 2)) { g.lined = true; g.score += 1000; for (const f of g.foes) { f.heat = 0; if (f.st !== "born") { f.st = "dizzy"; f.t = 8; } } say("line", { x: xs[1], y: ys[1], n: 1000 }); }
    }
    function slide(dt) {
      for (const b of g.ice) {
        advance(b, SLIDE * dt, (e) => { const u = e.x + DIR[e.d][0], v = e.y + DIR[e.d][1]; if (!inb(u, v) || solid(u, v) || (u === g.me.x && v === g.me.y) || (goal(g.me)[0] === u && goal(g.me)[1] === v) || g.ice.some((o) => o !== e && near(o)[0] === u && near(o)[1] === v)) { e.stop = true; return null; } return e.d; });
        for (const f of g.foes) if (!f.dead && gap(f, b) < 0.8) { f.dead = true; b.hit++; const n = [100, 400, 1600][Math.min(2, b.hit - 1)] * (f.heat >= 0.6 ? 2 : 1), q = pos(f); g.score += n; say("crush", { x: q[0], y: q[1], n, hot: f.heat >= 0.6 }); }
        if (b.stop) { g.cell[id(b.x, b.y)] = b.k; g.water[id(b.x, b.y)] = 0; say("stop", { x: b.x, y: b.y }); }
      }
      const n = g.ice.length; g.ice = g.ice.filter((b) => !b.stop); if (g.ice.length !== n) lined();
    }
    // ── 鉄瓶 ──
    function foeStep(f, dt) {
      if (f.st === "born") { f.t -= dt; if (f.t <= 0) { if (solid(f.x, f.y)) g.cell[id(f.x, f.y)] = EMPTY; f.st = "walk"; } return; }
      if (f.st === "dizzy") { f.t -= dt; if (f.t <= 0) f.st = "walk"; if (f.go) advance(f, 2 * dt, () => null); return; }
      const wet = at(...near(f)) === WATER; f.heat = clamp(f.heat + dt * (wet ? -0.35 : 0.028 + w() * 0.005 + (g.foes.length + g.stock <= 1 ? 0.05 : 0)), 0, 1);
      if (f.st === "melt") { f.t -= dt; const x = f.x + DIR[f.d][0], y = f.y + DIR[f.d][1]; if (at(x, y) !== ICE) f.st = "walk"; else if (f.t <= 0) { g.cell[id(x, y)] = WATER; g.water[id(x, y)] = REFREEZE; f.heat -= 0.12; f.st = "walk"; f.force = f.d; say("melt", { x, y }); } return; }
      const v = (1.9 + w() * 0.16 + f.heat * 1.3) * (wet ? 0.6 : 1);
      advance(f, v * dt, (e) => {
        if (e.force != null) { const d = e.force; e.force = null; if (free(e.x + DIR[d][0], e.y + DIR[d][1])) return d; }
        const m = near(g.me), hunt = rnd() < 0.28 + f.heat * 0.4 + w() * 0.03; let best = null, bv = 1e9;
        for (let d = 0; d < 4; d++) {
          const x = e.x + DIR[d][0], y = e.y + DIR[d][1]; if (!inb(x, y) || taken(x, y)) continue; const c = at(x, y); if (c === MANGO || (c === ICE && f.heat < 0.6)) continue;
          let q = hunt ? Math.abs(x - m[0]) + Math.abs(y - m[1]) : rnd() * 6; if (d === (e.d + 2) % 4) q += 2.5; if (c === ICE) q += hunt ? 1.2 : 5; if (g.foes.some((o) => o !== f && near(o)[0] === x && near(o)[1] === y)) q += 4; q += rnd() * 0.5;
          if (q < bv) { bv = q; best = d; }
        }
        if (best == null) return null; if (best === 3) f.face = 1; if (best === 1) f.face = -1;
        if (at(e.x + DIR[best][0], e.y + DIR[best][1]) === ICE) { f.d = best; f.st = "melt"; f.t = Math.max(0.4, 0.95 - w() * 0.05); say("hiss", { x: f.x, y: f.y }); return null; }
        return best;
      });
    }
    g.step = (dt, i = {}) => {
      g.ev = []; g.t += dt; g.time += dt; g.shake = g.shake.map((v) => Math.max(0, v - dt));
      if (g.over) { g.overT += dt; return; }
      if (g.st === "ready") { if (i.d != null) g.me.d = i.d; if (g.t > 1.4) { g.st = "play"; g.t = 0; } return; }
      if (g.st === "caught") { if (g.t > 2) { if (g.lost >= LIVES) { g.over = true; say("over"); } else reset(); } return; }
      if (g.st === "clear") { if (g.t > 2.4) wave(); return; }
      const m = g.me; g.safe = Math.max(0, g.safe - dt); m.push = Math.max(0, m.push - dt); m.act = i.a ? 0.2 : Math.max(0, m.act - dt); g.long += dt;
      if (m.go && i.d === (m.d + 2) % 4) { m.x += DIR[m.d][0]; m.y += DIR[m.d][1]; m.p = 1 - m.p; m.d = i.d; }
      const from = pos(m);
      if (!m.go && m.act > 0 && m.push <= 0) { if (i.d != null) m.d = i.d; m.act = 0; push(); }
      if (m.push <= 0.1) advance(m, SPEED * dt, (e) => { if (m.act > 0) return null; if (i.d == null) return null; m.d = i.d; return free(e.x + DIR[i.d][0], e.y + DIR[i.d][1]) ? i.d : null; });
      const to = pos(m); m.moving = Math.abs(from[0] - to[0]) + Math.abs(from[1] - to[1]) > 1e-4;
      slide(dt); for (const f of g.foes) if (!f.dead) foeStep(f, dt);
      const occ = [m, ...g.foes, ...g.ice].flatMap((e) => [goal(e), [e.x, e.y]]);
      for (let k = 0; k < g.water.length; k++) if (g.water[k] > 0 && (g.water[k] -= dt) <= 0) { const x = k % W, y = Math.floor(k / W); if (g.cell[k] !== WATER) continue; if (occ.some((q) => q[0] === x && q[1] === y)) g.water[k] = 0.4; else { g.cell[k] = ICE; say("freeze", { x, y }); } }
      for (const f of g.foes) if (!f.dead && gap(f, m) < 0.7) {
        if (f.st === "dizzy") { f.dead = true; g.score += 100; const q = pos(f); say("kick", { x: q[0], y: q[1], n: 100 }); }
        else if (f.st !== "born" && g.safe <= 0) { g.lost++; g.st = "caught"; g.t = 0; say("caught", { n: g.lost }); return; }
      }
      const n = g.foes.length; g.foes = g.foes.filter((f) => !f.dead); if (g.foes.length < n) for (let k = 0; k < n - g.foes.length; k++) hatch();
      if (!g.foes.length && !g.stock) { const b = Math.max(0, 1000 - Math.floor(g.long / 5) * 50); g.score += b; g.bonus = b; g.st = "clear"; g.t = 0; say("clear", { n: b }); }
      else if (g.foes.length < Math.min(max(), g.foes.length + g.stock) && rnd() < dt) hatch();
    };
    wave(); return g;
  }
  // 確かめとデモの打ち手: skill 1 = うまい
  function aim(g, x, y, d) { // (x, y) から d へ押すと、鉄瓶に当たるか。当たるなら、そこまでの距離
    const [a, b] = DIR[d]; let u = x + a, v = y + b; if (!inb(u, v) || !g.solid(u, v)) return 0;
    for (let n = 1; n < 14; n++) { u += a; v += b; if (!inb(u, v) || g.solid(u, v)) return 0; if (g.foes.some((f) => f.st !== "born" && near(f)[0] === u && near(f)[1] === v)) return n; } return 0;
  }
  function reach(g, from, ice) { // from [[マス, はじめの手間]] からの手間。ice = 氷を抜ける手間
    const D = Array(W * H).fill(1e9), F = Array(W * H), q = []; for (const [k, c] of from) if (c < D[k]) { D[k] = c; q.push(k); }
    while (q.length) {
      let b = 0; for (let i = 1; i < q.length; i++) if (D[q[i]] < D[q[b]]) b = i; const k = q.splice(b, 1)[0], x = k % W, y = Math.floor(k / W);
      for (let d = 0; d < 4; d++) { const u = x + DIR[d][0], v = y + DIR[d][1]; if (!inb(u, v)) continue; const c = g.at(u, v); if (c === MANGO) continue; const n = D[k] + 1 + (c === ICE ? ice : 0), m = id(u, v); if (n < D[m] - 1e-9) { if (D[m] < 1e9) q.splice(q.indexOf(m), 1); D[m] = n; F[m] = [k, d]; q.push(m); } }
    }
    return [D, F];
  }
  function bot(g, skill = 1) { // 自分が着く時と、鉄瓶が着く時をくらべて動く。下手は見落とし、迷う
    if (g.st !== "play") return {}; if (g.me.go && g.me.p < 0.88) return { d: g.me.d }; if (g.me.push > 0) return {}; if (g.bt > g.time) return { d: g.bd }; const [mx, my] = goal(g.me), m = { x: mx, y: my }; g.bt = g.time + (1 - skill) * 0.3 * Math.random();
    const go = (d) => { g.bd = d; return g.at(m.x + DIR[d][0], m.y + DIR[d][1]) === ICE ? { d, a: 1 } : { d }; };
    const live = g.foes.filter((f) => f.st === "walk" || f.st === "melt" || (f.st === "born" && f.t < 0.8)), [E] = reach(g, live.map((f) => [id(...goal(f)), 0]), 4), [D, F] = reach(g, [[id(m.x, m.y), 0]], 1.6);
    for (let d = 0; d < 4; d++) { const n = aim(g, m.x, m.y, d); if (n && n < 3 + skill * 4 && Math.random() < 0.3 + skill * 0.7) { g.bt = 0; return { d, a: 1 }; } }
    const V = SPEED / 2.6, slack = (k) => E[k] - D[k] / V, look = 0.2 + skill * 0.8; let best = null, bv = 1e9;
    for (let k = 0; k < D.length; k++) {
      if (D[k] > 40) continue; const x = k % W, y = Math.floor(k / W); let good = false; for (let d = 0; d < 4; d++) if (aim(g, x, y, d)) good = true; if (g.foes.some((f) => f.st === "dizzy" && f.t > 1 && id(...near(f)) === k)) good = true;
      let c = D[k] + (good ? 0 : 16 - Math.min(9, E[k])) + Math.random() * (1 - skill) * 8, a = k; if (Math.random() < look) while (a !== id(m.x, m.y)) { if (slack(a) < 1.6) c += (1.6 - slack(a)) * 30; a = F[a][0]; }
      if (k === id(m.x, m.y)) c += 2 + (E[k] < 3 ? (3 - E[k]) * 30 * look : 0); if (c < bv) { bv = c; best = k; }
    }
    if (best == null || best === id(m.x, m.y)) return {}; let k = best, d = 0; while (F[k]) { d = F[k][1]; k = F[k][0]; if (k === id(m.x, m.y)) break; } return go(d);
  }
  const api = { W, H, DIR, LIVES, EMPTY, ICE, MANGO, WATER, REFREEZE, START, create, bot, pos, near, id, inb };
  if (typeof module !== "undefined") module.exports = api; else root.PT = api;
})(typeof self !== "undefined" ? self : this);
