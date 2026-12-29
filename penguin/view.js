// ペンギンと鉄瓶(番外、todo 437、D1108): 絵、音、操作。動きと決まりは core.js。
// 本編のゲームセンターの台の中で開くとき(field/app/arcade.js)は ?in=1&vol=本編の音量(0〜5)
(function () {
  "use strict";
  const P = self.PT, S = 20, TOP = 22, L = 6, W = P.W * S + L * 2, H = P.H * S + TOP + L * 2, $ = (id) => document.getElementById(id), cv = $("c"), x = cv.getContext("2d");
  const Q = new URLSearchParams(location.search), IN = Q.has("in") && parent !== self, tell = (m) => { if (IN) parent.postMessage({ bogiArcade: m }, "*"); };
  const KEY = "bogi-penguin-1"; let hi = 0, snd = !(IN && Q.get("vol") === "0");
  try { hi = +localStorage.getItem(KEY) || 0; } catch (e) {}
  const R = (c, a, b, w, h, q = x) => { q.fillStyle = c; q.fillRect(Math.round(a), Math.round(b), w, h); };
  const art = new Image(); art.src = "art.png";
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const PX = (a) => a * S + L, PY = (b) => b * S + TOP + L;

  // ── 氷の町: 昼、夕、夜(オーロラ)。雪の床と、厚みのある氷 ──
  const TIME = [
    { snow: "#dcecf6", dot: "#c4dcec", sh: "#a9c8de", ice: ["#f4fdff", "#bfeaff", "#86cdf4", "#4c95d2", "#2b62a4"], wall: "#2f6fb4", wall2: "#7cc4ee", sea: "#17406e" },
    { snow: "#f3d9d6", dot: "#e6c0c4", sh: "#cfa0b4", ice: ["#fff6f0", "#ffd2d8", "#e8a0c8", "#a868b0", "#6a3f8a"], wall: "#8a4a92", wall2: "#f0a8b8", sea: "#40204e" },
    { snow: "#5a78a8", dot: "#4c689a", sh: "#3c5488", ice: ["#e6fff6", "#9cf0dc", "#58c4c8", "#2f82a4", "#1c4c78"], wall: "#1f4a78", wall2: "#58b8c0", sea: "#0a1a38" },
  ];
  const cols = () => TIME[Math.floor((g.wave - 1) / 2) % 3], floor = [], block = [];
  function build() {
    for (const C of TIME) {
      const c = canvas(W, H), q = c.getContext("2d"); R(C.sea, 0, 0, W, H, q); R(C.wall, 0, TOP, W, H - TOP, q); R(C.wall2, 2, TOP + 2, W - 4, H - TOP - 4, q); R(C.wall, L - 1, TOP + L - 1, P.W * S + 2, P.H * S + 2, q); R(C.snow, L, TOP + L, P.W * S, P.H * S, q);
      for (let i = 0; i < 420; i++) { const a = (i * 73 + (i * i) % 41) % (P.W * S - 3), b = (i * 131 + (i * i * 3) % 29) % (P.H * S - 2); R(C.dot, L + a, TOP + L + b, 1 + i % 3, 1, q); }
      floor.push(c);
      const b = canvas(S * 3, S + 4), z = b.getContext("2d"); // 氷 3 種(つや違い)
      for (let i = 0; i < 3; i++) {
        const X = i * S, E = C.ice; R(E[4], X, 1, S, S + 1, z); R(E[4], X + 1, 0, S - 2, S + 3, z); R(E[2], X + 1, 1, S - 2, 15, z); R(E[1], X + 2, 1, S - 4, 2, z); R(E[1], X + 1, 2, 2, 12, z); R(E[0], X + 2, 2, 5, 2, z); R(E[0], X + 2, 4, 2, 3, z);
        R(E[3], X + 1, 15, S - 2, 6, z); R(E[2], X + 1, 15, S - 2, 1, z); for (let k = 0; k < 6; k++) R(E[1], X + 6 + k + i * 2, 12 - k * 1, 2, 1, z); if (i !== 1) for (let k = 0; k < 4; k++) R(E[1], X + 10 + k, 14 - k, 1, 1, z); R(E[4], X + 5 + i * 4, 17, 1, 3, z); R(E[0], X + 14 - i * 3, 4 + i, 1, 1, z);
      }
      block.push(b);
    }
  }
  // 氷 1 つ。(a, b) はマスの左上
  function ice(k, a, b, n, crack) {
    const t = Math.floor((g.wave - 1) / 2) % 3; x.drawImage(block[t], n * S, 0, S, S + 3, Math.round(a), Math.round(b) - 2, S, S + 3);
    if (k === P.MANGO) { x.globalAlpha = 0.92; x.drawImage(art, 168, 0, 24, 24, Math.round(a) - 2, Math.round(b) - 5, 24, 24); x.globalAlpha = 1; R("rgba(255,255,255,.75)", a + 3, b + 1, 5, 1); R("rgba(255,255,255,.75)", a + 3, b + 2, 1, 4); if (Math.floor(tm * 2 + n) % 4 === 0) { R("#ffffff", a + 14, b + 1, 1, 5); R("#ffffff", a + 12, b + 3, 5, 1); } }
    if (crack > 0) { R("#ff7a3c", a + 1, b - 1, S - 2, Math.ceil(crack * 5)); for (let i = 0; i < 4; i++) R("#2f82c4", a + 3 + i * 4, b + S - 2 + (tm * 20 + i * 3) % 5, 2, 2); }
  }

  // ── 音 ──
  let ac = null; const vol = IN ? Math.min(1, (+Q.get("vol") || 3) / 5) : 0.7;
  function wake() { if (!ac) try { ac = new (self.AudioContext || self.webkitAudioContext)(); } catch (e) {} if (ac && ac.state === "suspended") ac.resume(); }
  function tone(f0, f1, t, l, v, type = "triangle", pan = 0) {
    if (!ac || !snd || demo) return; const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), s + l); a.gain.setValueAtTime(v * vol, s); a.gain.exponentialRampToValueAtTime(0.0008, s + l); o.connect(a);
    let out = a; if (pan && ac.createStereoPanner) { out = ac.createStereoPanner(); out.pan.value = pan; a.connect(out); } out.connect(ac.destination); o.start(s); o.stop(s + l + 0.02);
  }
  const SE = {
    push: () => { tone(300, 1100, 0, 0.16, 0.2, "triangle"); tone(150, 90, 0, 0.06, 0.3, "square"); }, stop: () => { tone(160, 60, 0, 0.1, 0.4, "square"); tone(1900, 1500, 0, 0.05, 0.08); },
    break: () => [2400, 1700, 2900, 1300].forEach((f, i) => tone(f, f * 0.6, i * 0.028, 0.06, 0.12, "square")), clunk: () => { tone(620, 580, 0, 0.12, 0.2); tone(930, 900, 0.02, 0.1, 0.1); }, wall: () => { tone(90, 50, 0, 0.2, 0.5, "square"); for (let i = 0; i < 4; i++) tone(260, 180, 0.05 + i * 0.05, 0.04, 0.14, "square"); },
    crush: (e) => { tone(1480, 1460, 0, 0.7, 0.22); tone(2217, 2200, 0, 0.5, 0.1); tone(3700, 3650, 0, 0.3, 0.06); if (e.n >= 400) [784, 1047, 1319].forEach((f, i) => tone(f, f, 0.12 + i * 0.06, 0.2, 0.12, "square")); }, // 南部鉄の、澄んだ音
    kick: () => { tone(1480, 1460, 0, 0.4, 0.2); tone(500, 900, 0.03, 0.1, 0.1, "square"); }, hiss: () => { for (let i = 0; i < 10; i++) tone(3000 + (i * 977) % 2600, 2400, i * 0.03, 0.04, 0.03, "square"); }, melt: () => tone(500, 120, 0, 0.2, 0.14), freeze: () => tone(2600, 3500, 0, 0.06, 0.03),
    born: () => tone(180, 520, 0, 0.3, 0.12, "square"), line: () => [659, 784, 988, 1319, 1568, 1976].forEach((f, i) => tone(f, f, i * 0.07, 0.3, 0.14, "square")),
    caught: () => { for (let i = 0; i < 9; i++) tone(900 - i * 80, 700 - i * 70, i * 0.08, 0.07, 0.16, "square"); }, clear: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, i * 0.1, 0.18, 0.13, "square")), over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.98, i * 0.28, 0.5, 0.16)),
  };
  // 節(このゲームのための、よちよち歩きの曲)。残りの鉄瓶が 1 つになると急ぐ
  const SONG = [[784, 0, 880, 784, 0, 659, 0, 587, 659, 0, 784, 0, 587, 0, 0, 0, 659, 0, 784, 659, 0, 523, 0, 440, 523, 0, 587, 659, 523, 0, 0, 0], [131, 0, 196, 0, 131, 0, 196, 0, 147, 0, 220, 0, 98, 0, 196, 0, 110, 0, 165, 0, 110, 0, 165, 0, 147, 0, 98, 0, 131, 0, 131, 0]];
  let beat = 0, bt = 0;
  function song(dt) { if (demo || g.st !== "play") return; bt -= dt; if (bt > 0) return; bt = g.foes.length + g.stock <= 1 ? 0.1 : 0.145; if (SONG[0][beat % 32]) tone(SONG[0][beat % 32], SONG[0][beat % 32], 0, 0.11, 0.06, "square"); if (SONG[1][beat % 32]) tone(SONG[1][beat % 32], SONG[1][beat % 32], 0, 0.13, 0.14); beat++; }

  // ── 進行: title(デモが流れる)→ play → over ──
  let g = P.create(), mode = "title", demo = true, paused = false, fx = [], tm = 0, wait = 0, held = [], stick = null, act = false, face = 1;
  function start() { g = P.create(); demo = false; mode = "play"; fx = []; paused = false; act = false; beat = 0; label(); }
  function toTitle() { g = P.create(); demo = true; mode = "title"; fx = []; paused = false; wait = 0.3; label(); }
  function press() { wake(); if (paused) { paused = false; label(); return true; } if (wait > 0) return true; if (mode === "title" || (mode === "over" && g.overT > 1.6)) { start(); return true; } return mode !== "play"; }
  function pause(v) { if (mode === "play") { paused = v; label(); } }
  function quit() { if (mode === "play" && !paused) return pause(true); if (IN) return tell("close"); toTitle(); }
  function label() { $("bq").textContent = mode === "play" && !paused ? "とめる" : IN ? "台をはなれる" : "タイトル"; $("bq").hidden = !IN && mode === "title"; $("bs").textContent = snd ? "音" : "音なし"; }
  // コントローラーの B(D1111): 1 回で止まり、もう 1 回で台をはなれる。キーの X・Esc と同じ
  $("bb").addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); wake(); quit(); });
  $("bq").onclick = () => { wake(); quit(); $("bq").blur(); }; $("bs").onclick = () => { snd = !snd; wake(); label(); $("bs").blur(); };
  const KM = { ArrowUp: 0, w: 0, W: 0, ArrowLeft: 1, a: 1, A: 1, ArrowDown: 2, s: 2, S: 2, ArrowRight: 3, d: 3, D: 3 };
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" || e.key === "x" || e.key === "X") { e.preventDefault(); if (!e.repeat) quit(); return; }
    if ([" ", "z", "Z", "Enter"].includes(e.key)) { if (e.target.tagName === "BUTTON" && e.key !== "z") return; e.preventDefault(); if (!e.repeat && !press()) act = true; return; }
    const k = KM[e.key]; if (k == null) return; e.preventDefault(); if (!e.repeat) { held = held.filter((v) => v !== k); held.push(k); wake(); }
  });
  addEventListener("keyup", (e) => { const k = KM[e.key]; if (k != null) held = held.filter((v) => v !== k); });
  // 指: 左が十字、右が「おす」。十字は触れているあいだ動く
  const touch = () => document.body.classList.contains("touch");
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !touch()) { document.body.classList.add("touch"); fit(); } }, true);
  if (matchMedia("(pointer:coarse)").matches) document.body.classList.add("touch");
  const cross = $("cross"), hit = $("hit"); let pid = null;
  function aim(e) { const r = cross.getBoundingClientRect(), a = e.clientX - r.left - r.width / 2, b = e.clientY - r.top - r.height / 2; if (Math.hypot(a, b) < 10) return; stick = Math.abs(a) > Math.abs(b) ? (a < 0 ? 1 : 3) : b < 0 ? 0 : 2; cross.dataset.d = stick; }
  $("left").addEventListener("pointerdown", (e) => { e.preventDefault(); if (press()) return; pid = e.pointerId; try { $("left").setPointerCapture(pid); } catch (_) {} aim(e); });
  $("left").addEventListener("pointermove", (e) => { if (e.pointerId === pid) aim(e); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) $("left").addEventListener(n, (e) => { if (e.pointerId === pid) { pid = null; stick = null; delete cross.dataset.d; } });
  hit.addEventListener("pointerdown", (e) => { e.preventDefault(); if (press()) return; act = true; hit.classList.add("on"); setTimeout(() => hit.classList.remove("on"), 120); });
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!press()) act = true; });
  addEventListener("blur", () => { held = []; pause(true); }); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); }); addEventListener("contextmenu", (e) => e.preventDefault());

  const at = (e) => { const q = P.pos(e); return [PX(q[0]) + S / 2, PY(q[1]) + S - 4]; };
  const bits = (a, b, n, c, v) => { for (let i = 0; i < n; i++) { const r = i * 2.4 + tm, s = v * (0.4 + (i * 37 % 10) / 14); fx.push({ k: "bit", x: a, y: b, u: Math.cos(r) * s, v: Math.sin(r) * s - 30, c: c[i % c.length], t: 0, l: 0.35 + (i % 4) * 0.08 }); } };
  function step(dt) {
    const d = stick != null ? stick : held.length ? held[held.length - 1] : null, i = demo ? P.bot(g, 0.85) : { d, a: act }; act = false; g.step(dt, i); if (demo && g.over && g.overT > 3) g = P.create();
    wait = Math.max(0, wait - dt); song(dt); const C = cols().ice;
    for (const e of g.ev) {
      if (SE[e.k]) SE[e.k](e); const a = e.x != null ? PX(e.x) + S / 2 : 0, b = e.y != null ? PY(e.y) + S / 2 : 0;
      if (e.k === "break") bits(a, b, 14, [C[0], C[1], C[2], C[3]], 90); if (e.k === "stop") bits(a, b + 6, 6, [C[0], C[1]], 55);
      if (e.k === "crush" || e.k === "kick") { bits(a, b, 16, ["#34303f", "#60587a", "#ff7a1e", "#ffffff"], 110); fx.push({ k: "puff", x: a, y: b, t: 0, l: 0.7 }, { k: "n", x: a, y: b, n: e.n, c: e.hot ? "#ff5a2a" : "#1c4c8c", t: 0, l: 1 }); }
      if (e.k === "melt") fx.push({ k: "puff", x: a, y: b, t: 0, l: 0.6 }); if (e.k === "line") fx.push({ k: "n", x: a, y: b - 6, n: "ならんだ! 1000", c: "#d8480c", t: 0, l: 2 });
      if (e.k === "caught") act = false; if (e.k === "over" && !demo) { mode = "over"; if (g.score > hi) { hi = g.score; try { localStorage.setItem(KEY, hi); } catch (_) {} } label(); }
    }
    if (g.st === "play") for (const f of g.foes) if (f.heat > 0.35 && f.st !== "born" && Math.random() < dt * (3 + f.heat * 12)) { const q = at(f); fx.push({ k: "steam", x: q[0] - 8 * f.face, y: q[1] - 13, u: -8 * f.face, t: 0, l: 0.7 }); }
    for (const f of fx) { f.t += dt; if (f.k === "bit") { f.x += f.u * dt; f.y += f.v * dt; f.v += 260 * dt; } if (f.k === "steam") { f.x += f.u * dt; f.y -= 16 * dt; } } fx = fx.filter((f) => f.t < f.l);
    if (g.me.d === 1) face = -1; if (g.me.d === 3) face = 1;
  }

  // ── 描く ──
  // 小さい字は、にじまないように 2 値にしてから置く。紺のふちつき
  const TX = new Map();
  function glyph(t, c, z) {
    const k = t + c + z; let e = TX.get(k); if (e) return e; if (TX.size > 300) TX.clear();
    e = document.createElement("canvas"); const q = e.getContext("2d", { willReadFrequently: true }), f = `${z}px DotGothic16,monospace`; q.font = f; e.width = Math.ceil(q.measureText(t).width) + 2; e.height = z + 4; q.font = f; q.textBaseline = "top"; q.fillStyle = "#fff"; q.fillText(t, 1, 1);
    const w = e.width, h = e.height, d = q.getImageData(0, 0, w, h), o = q.createImageData(w, h), on = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d.data[(b * w + a) * 4 + 3] > 110, C = [1, 3, 5].map((n) => parseInt(c.slice(n, n + 2), 16));
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const p = (b * w + a) * 4, m = on(a, b), r = !m && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1)); if (m) o.data.set([...C, 255], p); else if (r) o.data.set([14, 24, 58, 255], p); }
    q.putImageData(o, 0, 0); TX.set(k, e); return e;
  }
  const text = (t, a, b, c = "#eafcff", al = "center", z = 16) => { const e = glyph(String(t), c, z); x.drawImage(e, Math.round(al === "center" ? a - e.width / 2 : al === "right" ? a - e.width : a), Math.round(b)); };
  const img = (sx, sy, a, b, flip, w = 24, h = 24) => { x.save(); x.translate(Math.round(a), Math.round(b)); if (flip) x.scale(-1, 1); x.drawImage(art, sx, sy, w, h, -w / 2, -h, w, h); x.restore(); };
  const shade = (a, b, w) => { x.fillStyle = "rgba(20,40,90,.28)"; x.fillRect(Math.round(a) - w / 2, Math.round(b) - 2, w, 3); x.fillRect(Math.round(a) - w / 2 + 2, Math.round(b) - 3, w - 4, 5); };
  function kettle(f) {
    const [a, b] = at(f), hot = f.heat >= 0.6 ? 2 : f.heat >= 0.3 ? 1 : 0; if (f.st === "born") { if (g.at(f.x, f.y) !== P.ICE && Math.floor(tm * 12) % 2) return; if (g.at(f.x, f.y) === P.ICE) return; }
    shade(a, b, 14); if (f.st === "dizzy") { const w = f.t < 1 ? Math.floor(tm * 20) % 2 : 0; img(144, hot * 24, a + w, b + 3, f.face > 0); for (let i = 0; i < 3; i++) { const r = tm * 6 + i * 2.1; R("#ffd84a", a + Math.cos(r) * 9 - 1, b - 20 + Math.sin(r) * 3, 3, 1); R("#ffd84a", a + Math.cos(r) * 9, b - 21 + Math.sin(r) * 3, 1, 3); } return; }
    const m = f.st === "melt", j = m || hot === 2 ? Math.floor(tm * 24) % 2 : 0; img(96 + (g.st === "play" ? Math.floor(tm * (4 + f.heat * 8) + f.x) % 2 : 0) * 24, hot * 24, a + j, b + 3, f.face > 0);
  }
  function penguin() {
    if (g.over) return; const m = g.me, [a, b] = at(m), row = m.d === 0 ? 24 : m.d === 2 ? 0 : 48;
    if (g.st === "caught") { const w = Math.floor(g.t * 10); shade(a, b, 14); if (g.t < 1.5) img([0, 48, 0, 48][w % 4] && 0, [0, 48, 24, 48][w % 4], a, b + 3 - Math.round(Math.sin(Math.min(1, g.t / 0.7) * Math.PI) * 14), w % 4 === 3); else img(72, 0, a, b + 5, false); return; }
    if (g.safe > 0 && g.st === "play" && Math.floor(tm * 14) % 2) return; shade(a, b, 14); const push = m.push > 0.08, sx = push ? 72 : m.moving ? [24, 0, 48, 0][Math.floor(tm * 14) % 4] : 0; img(sx, row, a + (push ? P.DIR[m.d][0] * 3 : 0), b + 3 + (push ? P.DIR[m.d][1] * 2 : 0) - (m.moving && sx ? 1 : 0), face < 0 && row === 48);
  }
  function draw() {
    x.imageSmoothingEnabled = false; const C = cols(), t = Math.floor((g.wave - 1) / 2) % 3; x.drawImage(floor[t], 0, 0);
    g.shake.forEach((v, d) => { if (v <= 0) return; const c = Math.floor(tm * 30) % 2 ? "#ffffff" : "#ffb43c"; if (d === 0) R(c, 0, TOP, W, L); if (d === 2) R(c, 0, H - L, W, L); if (d === 1) R(c, 0, TOP, L, H); if (d === 3) R(c, W - L, TOP, L, H); });
    for (let b = 0; b < P.H; b++) for (let a = 0; a < P.W; a++) { const c = g.at(a, b), X = PX(a), Y = PY(b); if (c === P.WATER) { const u = Math.min(1, g.water[P.id(a, b)] / P.REFREEZE), n = Math.round((1 - u) * 6); R(C.ice[2], X, Y + 1, S, S - 2); R(C.ice[2], X + 1, Y, S - 2, S); R(C.ice[4], X + 1 + n, Y + 2 + n, S - 2 - n * 2, S - 4 - n * 2); R(C.ice[3], X + 2 + n, Y + 3 + n, S - 4 - n * 2, S - 6 - n * 2); R("#ffffff", X + 6 + Math.floor(tm * 2 + a) % 3, Y + 7, 4, 1); } else if (g.solid(a, b) && !(b + 1 < P.H && g.solid(a, b + 1))) { x.fillStyle = "rgba(20,40,90,.2)"; x.fillRect(X, Y + S, S, 3); } }
    // 奥から手前へ: 氷、鉄瓶、ペンギン
    const me = P.pos(g.me)[1];
    for (let b = 0; b < P.H; b++) {
      for (let a = 0; a < P.W; a++) if (g.solid(a, b)) { const f = g.foes.find((o) => (o.st === "melt" && o.x + P.DIR[o.d][0] === a && o.y + P.DIR[o.d][1] === b) || (o.st === "born" && o.x === a && o.y === b)); ice(g.at(a, b), PX(a) + (f ? Math.floor(tm * 20) % 2 : 0), PY(b), (a * 7 + b * 5) % 3, f ? Math.max(0.1, 1 - f.t) : 0); }
      const on = (v) => v > b - 0.5 && v <= b + 0.5; g.ice.filter((o) => on(P.pos(o)[1])).forEach((o) => { const q = P.pos(o), [i, j] = P.DIR[o.d]; for (let k = 1; k < 4; k++) R(k % 2 ? "#ffffff" : C.ice[1], PX(q[0]) + S / 2 - i * (8 + k * 6) - (j ? 6 - k * 2 : 0), PY(q[1]) + S / 2 - j * (8 + k * 6) - (i ? 6 - k * 3 : 0), i ? 7 : 2, j ? 7 : 2); ice(o.k, PX(q[0]), PY(q[1]), 0, 0); });
      g.foes.filter((f) => on(P.pos(f)[1])).forEach(kettle); if (on(me)) penguin();
    }
    for (const f of fx) if (f.k === "bit") R(f.c, f.x, f.y, 2, 2); else if (f.k === "steam") { x.globalAlpha = 0.8 * (1 - f.t / f.l); const r = 2 + Math.floor(f.t * 6); R("#ffffff", f.x - r, f.y - r + 1, r * 2, r * 2 - 2); R("#ffffff", f.x - r + 1, f.y - r, r * 2 - 2, r * 2); x.globalAlpha = 1; } else if (f.k === "puff") { x.globalAlpha = 0.85 * (1 - f.t / f.l); for (let i = 0; i < 7; i++) { const r = 4 + f.t * 22, z = 6 - Math.floor(f.t * 6); R("#ffffff", f.x + Math.cos(i * 0.9) * r - z / 2, f.y + Math.sin(i * 0.9) * r * 0.7 - z / 2 - f.t * 10, z, z); } x.globalAlpha = 1; }
    for (const f of fx) if (f.k === "n") { const s = String(f.n), w = glyph(s, "#ffffff", 16).width / 2; text(s, Math.max(w + 2, Math.min(W - w - 2, f.x)), f.y - 16 - f.t * 12, f.c === "#1c4c8c" ? "#ffffff" : "#ffd84a"); }
    // 上の帯: 点、残りの鉄瓶、残りのペンギン、いちばん
    R("#0c1a34", 0, 0, W, TOP); text(String(g.score).padStart(5, "0"), 5, 2, "#ffffff", "left"); text(String(Math.max(hi, demo ? 0 : g.score)).padStart(5, "0"), W - 5, 2, "#8fe0ff", "right");
    for (let i = 0; i < P.LIVES - g.lost - (g.st === "caught" ? 0 : 1); i++) img(0, 0, 68 + i * 17, 22, false); { const n = g.foes.length + g.stock; img(96, 0, 140, 22, false); text("×" + n, 151, 2, n <= 1 ? "#ffb43c" : "#ffffff", "left"); }
    const band = (a, h) => { R("rgba(8,18,46,.78)", 0, a, W, h); R("#8fe0ff", 0, a, W, 1); R("#8fe0ff", 0, a + h - 1, W, 1); };
    if (mode === "title") { band(76, 138); x.drawImage(art, 0, 72, 264, 96, Math.round((W - 264) / 2), 84, 264, 96); if (Math.floor(tm * 1.6) % 3) text(touch() ? "おすと はじまる" : "Z で はじまる", W / 2, 190); }
    else if (mode === "over" && g.overT > 0.8) { band(96, 112); x.drawImage(art, 0, 168, 264, 48, Math.round((W - 264) / 2), 104, 264, 48); text(`${g.wave}めん  ${g.score}てん`, W / 2, 156); if (g.overT > 1.6 && Math.floor(tm * 1.6) % 3) text("もういちど?", W / 2, 182, "#ffd84a"); }
    else if (paused) { band(130, 82); text("とまっている", W / 2, 137, "#8fe0ff"); text(touch() ? "おすと つづける" : "Z で つづける", W / 2, 162); text(touch() ? "B で やめる" : "X で やめる", W / 2, 186, "#ffb0a0"); }
    else if (g.st === "ready" && !demo) { const f = g.wave === 1 && !g.lost; band(f ? 188 : 190, f ? 88 : 30); text(g.lost && g.t < 9 && g.long > 0 ? `のこり ${P.LIVES - g.lost}` : `${g.wave}めん`, W / 2, f ? 193 : 196, "#ffd84a"); if (f) { text("氷を おして 鉄瓶を つぶす", W / 2, 214); text("マンゴーを 3つ ならべると 1000てん", W / 2, 234, "#ffffff", "center", 14); text("怒った鉄瓶は 氷をとかす", W / 2, 253, "#ffb43c"); } }
    else if (g.st === "clear") { band(140, 52); text("ひえた!", W / 2, 146, "#8fe0ff"); text(`はやさ ${g.bonus}てん`, W / 2, 168); }
  }
  function fit() { const v = $("view"), r = self.devicePixelRatio || 1, m = Math.min(v.clientWidth / W, v.clientHeight / H), q = Math.floor(m * r) / r, k = q >= m * 0.86 ? q : m; cv.style.width = W * k + "px"; cv.style.height = H * k + "px"; }
  addEventListener("resize", fit);

  let last = 0, acc = 0;
  function loop(t) {
    const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; tm += dt;
    if (!paused) { acc += dt; while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; } }
    draw(); requestAnimationFrame(loop);
  }
  self.PDT = { get g() { return g; }, get mode() { return mode; }, get paused() { return paused; }, step, draw, bot(k) { demo = k; } }; // 確かめ用
  label(); fit();
  Promise.all([art.decode(), document.fonts.load("16px DotGothic16", "氷鉄瓶").catch(() => {})]).then(() => { build(); fit(); requestAnimationFrame(loop); tell("ready"); });
})();
