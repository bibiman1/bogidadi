// ポックメン(番外、todo 437、D1102〜D1107): 絵、音、操作。動きと決まりは core.js。
// 本編のゲームセンターの台の中で開くとき(field/app/arcade.js)は ?in=1&vol=本編の音量(0〜5)
(function () {
  "use strict";
  const P = self.PD, S = 16, TOP = 22, W = P.C * S, H = P.N * S + TOP + 10, $ = (id) => document.getElementById(id), cv = $("c"), x = cv.getContext("2d");
  const Q = new URLSearchParams(location.search), IN = Q.has("in") && parent !== self, tell = (m) => { if (IN) parent.postMessage({ bogiArcade: m }, "*"); };
  const KEY = "bogi-pocmen-1"; let hi = 0, snd = !(IN && Q.get("vol") === "0");
  try { hi = +localStorage.getItem(KEY) || 0; } catch (e) {}
  const R = (c, a, b, w, h, q = x) => { q.fillStyle = c; q.fillRect(Math.round(a), Math.round(b), w, h); };
  const art = new Image(); art.src = "art.png";
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  // ── 電子の町: 黒い板に、光る線のふち。つながった # を 1 つのかたまりとして、外がわの線だけを引く ──
  const TIME = [["#4d8dff", "#1b3f9c", "#0a1230", "#101c44"], ["#b56cff", "#5a2aa0", "#160a30", "#241246"], ["#3fe0a0", "#147050", "#06201c", "#0c332a"]]; // 線、線のまわり、板、板の模様
  const town = [];
  function build() {
    const wall = (a, b) => a < 0 || b < 0 || a >= P.C || b >= P.N || P.MAP[b][a] === "#";
    for (const [line, glow, face, pat] of TIME) {
      const c = canvas(W, H), q = c.getContext("2d"); R("#04060f", 0, 0, W, H, q);
      for (let i = 8; i < W; i += 16) R("#0b1230", i, TOP, 1, H, q); for (let i = 8; i < H; i += 16) R("#0b1230", 0, TOP + i, W, 1, q); // 床の格子
      for (let b = 0; b < P.N; b++) for (let a = 0; a < P.C; a++) if (wall(a, b)) {
        const X = a * S, Y = b * S + TOP; R(face, X, Y, S, S, q);
        const n = (a * 7 + b * 13) % 6; if (n < 3) { R(pat, X + 3, Y + 7, 10, 1, q); R(pat, X + (n ? 12 : 3), Y + 4, 1, 4, q); R(pat, X + 6 + n, Y + 10, 3, 3, q); } else if (n < 5) R(pat, X + 7, Y + 2, 1, 12, q); // 回路の筋
      }
      for (const [w, col, z] of [[4, glow, 1], [2, line, 2]]) for (let b = 0; b < P.N; b++) for (let a = 0; a < P.C; a++) if (wall(a, b)) { // 線は 2 重(ぼんやりした外、明るい内)
        const X = a * S, Y = b * S + TOP, u = !wall(a, b - 1), d = !wall(a, b + 1), l = !wall(a - 1, b), r = !wall(a + 1, b), x0 = X + (l ? z : 0), y0 = Y + (u ? z : 0), lw = X + S - (r ? z : 0) - x0, lh = Y + S - (d ? z : 0) - y0;
        if (u) R(col, x0, Y + z, lw, w, q); if (d) R(col, x0, Y + S - z - w, lw, w, q); if (l) R(col, X + z, y0, w, lh, q); if (r) R(col, X + S - z - w, y0, w, lh, q);
        for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) if (wall(a + i, b) && wall(a, b + j) && !wall(a + i, b + j)) R(col, i < 0 ? X : X + S - z - w, j < 0 ? Y : Y + S - z - w, z + w, z + w, q);
      }
      town.push(c);
    }
  }

  // ── 音: 鬼の脈、粒の音、節(ポックメンが 1 人消えるたびに、声が 1 つ減る)──
  let ac = null; const vol = IN ? Math.min(1, (+Q.get("vol") || 3) / 5) : 0.7;
  function wake() { if (!ac) try { ac = new (self.AudioContext || self.webkitAudioContext)(); } catch (e) {} if (ac && ac.state === "suspended") ac.resume(); }
  function tone(f0, f1, t, l, v, type = "triangle", pan = 0) {
    if (!ac || !snd || demo) return; const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), s + l); a.gain.setValueAtTime(v * vol, s); a.gain.exponentialRampToValueAtTime(0.0008, s + l); o.connect(a);
    let out = a; if (pan && ac.createStereoPanner) { out = ac.createStereoPanner(); out.pan.value = pan; a.connect(out); } out.connect(ac.destination); o.start(s); o.stop(s + l + 0.02);
  }
  const SE = {
    clap: (e) => { const v = 0.42 / (1 + Math.max(0, e.d - 2) * 0.13), pn = e.pan * 0.8; tone(110, 55, 0, 0.13, v * 1.3, "square", pn); tone(880, 440, 0, 0.05, v * 0.4, "square", pn); }, // 鬼の脈
    eat: () => tone(g.left % 2 ? 190 : 260, g.left % 2 ? 330 : 130, 0, 0.08, 0.13, "square"),
    lamp: () => [523, 784, 1047, 1568].forEach((f, i) => tone(f, f, i * 0.05, 0.3, 0.1, "square")),
    show: () => { tone(110, 880, 0, 0.7, 0.12, "sawtooth"); tone(112, 896, 0, 0.7, 0.1, "sawtooth"); }, shut: () => tone(880, 110, 0, 0.25, 0.14, "sawtooth"),
    caught: () => { for (let i = 0; i < 14; i++) tone(1400 - i * 90 + (i % 3) * 160, 90, i * 0.05, 0.08, 0.16, "square"); },
    clear: () => [440, 554, 659, 880, 1109, 1319].forEach((f, i) => tone(f, f, i * 0.07, 0.16, 0.12, "square")), over: () => [220, 175, 131, 87].forEach((f, i) => tone(f, f * 0.97, i * 0.3, 0.6, 0.16, "sawtooth")),
  };
  const SONG = [[440, 0, 659, 0, 587, 659, 0, 440, 0, 0, 392, 440, 0, 523, 0, 494, 440, 0, 659, 0, 784, 659, 0, 587, 0, 0, 523, 587, 0, 494, 440, 0], [55, 110, 55, 55, 110, 55, 55, 110, 65, 131, 65, 65, 131, 65, 49, 98], [1760, 0, 0, 1319, 0, 0, 1760, 0]]; // 節、低い音、刻み
  let beat = 0, bt = 0;
  // 節は、わざと音を外し、よろける
  function song(dt) { if (demo || g.st !== "play") return; bt -= dt; if (bt > 0) return; bt = beat % 16 === 13 ? 0.24 : 0.17; SONG.forEach((v, i) => { const f = v[beat % v.length]; if (f && i < P.LIVES - g.lost) tone(f * (1 + ((beat * 7 + i * 5) % 9 - 4) * 0.006), f, 0, [0.22, 0.15, 0.04][i], [0.045, 0.08, 0.014][i], i === 1 ? "sawtooth" : "square"); }); beat++; }

  // ── 進行: title(デモが流れる)→ play → over ──
  let g = P.create(), mode = "title", demo = true, paused = false, fx = [], tm = 0, wait = 0, knock = 0, face = -1, pface = -1;
  let want = null; // 押した向き。曲がれる所まで覚えておく
  function start() { g = P.create(); demo = false; mode = "play"; fx = []; paused = false; want = null; beat = 0; label(); }
  function toTitle() { g = P.create(); demo = true; mode = "title"; fx = []; paused = false; wait = 0.3; label(); }
  function press() { wake(); if (paused) { paused = false; label(); return true; } if (wait > 0) return true; if (mode === "title" || (mode === "over" && g.overT > 2.2)) { start(); return true; } return mode !== "play"; }
  function pause(v) { if (mode === "play") { paused = v; label(); } }
  function quit() { if (mode === "play" && !paused) return pause(true); if (IN) return tell("close"); toTitle(); }
  function label() { $("bq").textContent = mode === "play" && !paused ? "PAUSE" : IN ? "LEAVE" : "TITLE"; $("bq").hidden = !IN && mode === "title"; $("bs").textContent = snd ? "SOUND" : "MUTE"; }
  // コントローラーの B(D1111): 1 回で止まり、もう 1 回で台をはなれる。キーの X・Esc と同じ
  $("bb").addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); wake(); quit(); });
  $("bq").onclick = () => { wake(); quit(); $("bq").blur(); }; $("bs").onclick = () => { snd = !snd; wake(); label(); $("bs").blur(); };
  const KM = { ArrowUp: 0, w: 0, W: 0, ArrowLeft: 1, a: 1, A: 1, ArrowDown: 2, s: 2, S: 2, ArrowRight: 3, d: 3, D: 3 };
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" || e.key === "x" || e.key === "X") { e.preventDefault(); if (!e.repeat) quit(); return; }
    if ([" ", "z", "Z", "Enter"].includes(e.key)) { if (e.target.tagName === "BUTTON" && e.key !== "z") return; e.preventDefault(); if (!e.repeat) press(); return; }
    const k = KM[e.key]; if (k == null) return; e.preventDefault(); want = k; if (!e.repeat && mode !== "play") wake();
  });
  // 指: 下の十字か、画面のどこでもなぞった向き
  const touch = () => document.body.classList.contains("touch");
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !touch()) { document.body.classList.add("touch"); fit(); } }, true);
  if (matchMedia("(pointer:coarse)").matches) document.body.classList.add("touch");
  const pad = $("pad"); let pid = null;
  function aim(e) { const r = pad.querySelector("#cross").getBoundingClientRect(), a = e.clientX - r.left - r.width / 2, b = e.clientY - r.top - r.height / 2; if (Math.hypot(a, b) < 10) return; const d = Math.abs(a) > Math.abs(b) ? (a < 0 ? 1 : 3) : b < 0 ? 0 : 2; want = d; pad.dataset.d = d; }
  pad.addEventListener("pointerdown", (e) => { e.preventDefault(); if (press()) return; pid = e.pointerId; try { pad.setPointerCapture(pid); } catch (_) {} aim(e); });
  pad.addEventListener("pointermove", (e) => { if (e.pointerId === pid) aim(e); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(n, (e) => { if (e.pointerId === pid) { pid = null; delete pad.dataset.d; } });
  let sw = null;
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); if (press()) return; sw = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener("pointermove", (e) => { if (!sw) return; const a = e.clientX - sw[0], b = e.clientY - sw[1]; if (Math.hypot(a, b) < 16) return; want = Math.abs(a) > Math.abs(b) ? (a < 0 ? 1 : 3) : b < 0 ? 0 : 2; sw = [e.clientX, e.clientY]; });
  for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { sw = null; });
  addEventListener("blur", () => pause(true)); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); }); addEventListener("contextmenu", (e) => e.preventDefault());

  let trailMe = []; // 先頭が通った所。あとの人は、これをたどる
  const at = (e) => { const q = P.pos(e); return [q[0] * S + S / 2, q[1] * S + S / 2 + TOP]; };
  function step(dt) {
    g.step(dt, demo ? P.bot(g, 0.7) : { d: want }); if (demo && g.over && g.overT > 4) g = P.create();
    wait = Math.max(0, wait - dt); knock = Math.max(0, knock - dt); song(dt);
    for (const e of g.ev) {
      if (SE[e.k]) SE[e.k](e);
      if (e.k === "clap") { knock = 0.09; const q = at(g.pa); if (g.wave <= 2) fx.push({ k: "ring", x: q[0], y: q[1] - 14, t: 0, l: 0.45 }); } // はじめの 2 面は、闇ごしに音の輪が見える
      if (e.k === "lamp") fx.push({ k: "n", x: e.x * S + 8, y: e.y * S + TOP, t: 0, l: 0.8, n: 50 });
      if (e.k === "wave" || e.k === "caught") want = null;
      if (e.k === "over" && !demo) { mode = "over"; if (g.score > hi) { hi = g.score; try { localStorage.setItem(KEY, hi); } catch (_) {} } label(); }
    }
    fx.forEach((f) => { f.t += dt; }); fx = fx.filter((f) => f.t < f.l);
    { const q = at(g.me); if (g.st === "ready") trailMe = Array.from({ length: 24 }, (_, i) => [q[0] + (24 - i) * 1.4, q[1], -1]); else if (g.st === "play" && g.me.moving) { trailMe.push([q[0], q[1], face]); if (trailMe.length > 40) trailMe.shift(); } }
    if (g.me.d === 1) face = -1; if (g.me.d === 3) face = 1; if (g.pa.d === 1) pface = -1; if (g.pa.d === 3) pface = 1;
  }

  // ── 描く ──
  // 小さい字は、にじまないように 2 値にしてから置く。黒いふちつき
  const TX = new Map();
  function glyph(t, c, z) {
    const k = t + c + z; let e = TX.get(k); if (e) return e; if (TX.size > 300) TX.clear();
    e = document.createElement("canvas"); const q = e.getContext("2d", { willReadFrequently: true }), f = `${z}px DotGothic16,monospace`; q.font = f; e.width = Math.ceil(q.measureText(t).width) + 2; e.height = z + 4; q.font = f; q.textBaseline = "top"; q.fillStyle = "#fff"; q.fillText(t, 1, 1);
    const w = e.width, h = e.height, d = q.getImageData(0, 0, w, h), o = q.createImageData(w, h), on = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d.data[(b * w + a) * 4 + 3] > 110, C = [1, 3, 5].map((n) => parseInt(c.slice(n, n + 2), 16));
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const p = (b * w + a) * 4, m = on(a, b), r = !m && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1)); if (m) o.data.set([...C, 255], p); else if (r) o.data.set([26, 10, 20, 255], p); }
    q.putImageData(o, 0, 0); TX.set(k, e); return e;
  }
  const text = (t, a, b, c = "#eafcff", al = "center", z = 16) => { const e = glyph(String(t), c, z); x.drawImage(e, Math.round(al === "center" ? a - e.width / 2 : al === "right" ? a - e.width : a), Math.round(b)); };
  const fog = canvas(W, H), fq = fog.getContext("2d");
  const img = (sx, sy, w, h, a, b, flip) => { x.save(); x.translate(Math.round(a), Math.round(b)); if (flip) x.scale(-1, 1); x.drawImage(art, sx, sy, w, h, -Math.floor(w / 2), -h, w, h); x.restore(); };
  function hole(a, b, r) { for (const [k, o] of [[1, 0.35], [0.84, 0.5], [0.66, 1]]) { fq.globalAlpha = o; const n = Math.round(r * k); for (let y = -n; y < n; y += 2) { const w = Math.round(Math.sqrt(n * n - y * y) / 2) * 2; fq.fillRect(Math.round(a) - w, Math.round(b) + y, w * 2, 2); } } fq.globalAlpha = 1; }
  const NEON = ["#8ab4ff", "#d3a6ff", "#8ff5cc"];
  function draw() {
    x.imageSmoothingEnabled = false; const n = Math.min(2, g.wave - 1), m = at(g.me), p = at(g.pa), play = g.st === "play", show = g.pa.st === "show" && play, out = g.over || g.st === "caught";
    x.drawImage(town[n], 0, 0);
    if (g.st === "clear") { x.globalAlpha = Math.floor(g.t * 8) % 2 ? 0.35 : 0; R("#ffffff", 0, TOP - 4, W, H); x.globalAlpha = 1; }
    // 暗がり: ポックメンのまわりだけ明るい。明かりを取ると、町じゅうが見える
    const thin = g.light > 0 ? Math.min(1, g.light) : 0, alpha = g.st === "clear" ? 0 : 0.6 - thin * 0.6;
    fq.globalCompositeOperation = "source-over"; fq.clearRect(0, 0, W, H); fq.fillStyle = `rgba(3,4,12,${alpha})`; fq.fillRect(0, TOP - 4, W, H);
    fq.globalCompositeOperation = "destination-out"; fq.fillStyle = "#000"; if (!g.over) hole(m[0], m[1], 60); x.drawImage(fog, 0, 0);
    if (g.light > 4.4) { const r = (5 - g.light) * 420; x.fillStyle = "rgba(200,240,255,.8)"; for (let i = 0; i < 96; i++) x.fillRect(Math.round(m[0] + Math.cos(i * Math.PI / 48) * r), Math.round(m[1] + Math.sin(i * Math.PI / 48) * r), 2, 2); }
    for (let b = 0; b < P.N; b++) for (let a = 0; a < P.C; a++) {
      const k = P.id(a, b), X = a * S + 8, Y = b * S + 8 + TOP;
      if (g.candy[k]) { R(NEON[n], X - 1, Y - 1, 2, 2); if (Math.hypot(X - m[0], Y - m[1]) < 58) R("#ffffff", X - 1, Y - 1, 2, 2); }
      if (g.lamp[k]) { const z = Math.floor(tm * 5) % 2; R("#1e60aa", X - 5 - z, Y - 1, 10 + z * 2, 2); R("#1e60aa", X - 1, Y - 5 - z, 2, 10 + z * 2); R("#5adcff", X - 3, Y - 3, 6, 6); R("#ffffff", X - 2, Y - 2, 4, 4); }
    }
    // 鬼の通った道の、光の壁。暗がりの中でも見える
    const T = g.trail, keep = g.keep(); T.forEach((q, i) => {
      const old = (g.time - q.t) / keep; if (old > 0.75 && Math.floor(tm * 16) % 2) return;
      const [dx, dy] = P.DIR[q.d], len = i === T.length - 1 && g.pa.go ? g.pa.p : 1, L = Math.round(S * len), X = q.x * S + 8, Y = q.y * S + 8 + TOP;
      const bar = (c, w, e) => { if (dx) R(c, dx > 0 ? X - e : X - L - e, Y - w / 2, L + e * 2, w); else R(c, X - w / 2, dy > 0 ? Y - e : Y - L - e, w, L + e * 2); };
      bar("rgba(255,90,20,.35)", 10, 5); bar("#ff7a1e", 4, 2); bar(old > 0.6 ? "#ffb45a" : "#fff0c8", 2, 1);
    });
    if (show) for (const [a, b] of P.DIR) for (let k = 1; k <= P.SIGHT; k++) { // 四方へ伸びる光の筋。入ると、鬼のほうへ引かれる
      const u = g.pa.x + a * k, v = g.pa.y + b * k; if (!P.open(u, v)) break; const X = P.id(u, 0) * S, Y = v * S + TOP; x.fillStyle = `rgba(255,60,60,${0.34 - k * 0.035})`; x.fillRect(X, Y, S, S);
      const q = Math.round((1 - (tm * 3 + k * 0.4) % 1) * 12); x.fillStyle = "rgba(255,200,170,.9)"; for (let i = 0; i < 5; i++) { const z = Math.abs(i - 2) * 2; if (a) x.fillRect(a > 0 ? X + q + z : X + 14 - q - z, Y + 3 + i * 2, 2, 2); else x.fillRect(X + 3 + i * 2, b > 0 ? Y + q + z : Y + 14 - q - z, 2, 2); } // 鬼へ向かう矢
    }
    const bite = (o) => (g.me.moving && play ? [0, 1, 2, 1][Math.floor(tm * 13 + o) % 4] : 0), far = Math.hypot(p[0] - m[0], p[1] - m[1]);
    const men = () => { // 「メン」なので、残りの人数だけつながって走る
      if (g.over) return; const left = P.LIVES - g.lost, c = g.st === "caught";
      for (let i = left - 1; i >= (c ? 0 : 1); i--) { const q = trailMe[Math.max(0, trailMe.length - 1 - (c ? i + 1 : i) * 11)]; if (q) img(bite(i * 1.3) * 32, 0, 32, 32, q[0] + (c ? Math.floor(tm * 20 + i) % 2 : 0), q[1] + 9 - (play && g.me.moving ? Math.floor(tm * 9 + i) % 2 : 0), q[2] < 0); }
      if (c) { if (g.t < 1.6) { const z = Math.round(g.t * g.t * 90); img((Math.floor(g.t * 16) % 3) * 32, 0, 32, 32, p[0], p[1] + 2 - z, Math.floor(g.t * 10) % 2 === 0); } return; } // くるくる回って、画面の上へ抜ける
      for (const o of [0, -W, W]) img(bite(0) * 32, 0, 32, 32, m[0] + o, m[1] + 9, face < 0);
    };
    const seen = show || g.st !== "play" ? 1 : Math.max(Math.min(1, g.light), Math.min(1, Math.max(0.25, (76 - far) / 14)));
    const iro = Math.floor(g.time / 3) % 4, swap = play && g.time % 3 < 0.25 && Math.floor(tm * 20) % 2; // 1 人しかいないので、色を替えて 4 人のふりをする
    if (!g.over || g.overT < 1) { x.globalAlpha = Math.ceil(seen * 4) / 4; const c = swap ? (iro + 3) % 4 : iro; for (const o of [0, -W, W]) img(show ? c * 32 : (c * 2 + (g.pa.go && play ? Math.floor(tm * 8) % 2 : 0)) * 32, show ? 192 : 160, 32, 32, p[0] + o, p[1] + 10, pface < 0); x.globalAlpha = 1; }
    men();
    if (g.me.pull) for (let i = 0; i < 3; i++) { const u = (tm * 2 + i / 3) % 1; R("#8af0ff", m[0] + (p[0] - m[0]) * u * 0.5, m[1] + (p[1] - m[1]) * u * 0.5, 2, 2); }
    fx.forEach((f) => { if (f.k === "n") text(f.n, f.x, f.y - 14 - f.t * 14, "#5adcff"); else { const r = 6 + f.t * 40; x.fillStyle = `rgba(255,140,60,${0.8 - f.t * 1.6})`; for (let i = 0; i < 16; i++) x.fillRect(Math.round(f.x + Math.cos(i * Math.PI / 8) * r), Math.round(f.y + Math.sin(i * Math.PI / 8) * r), 2, 2); } });
    // 上の帯: 点、のこりのぼぎ、拍子木
    R("#04060f", 0, 0, W, TOP - 4); text(String(g.score).padStart(5, "0"), 5, 0, "#eafcff", "left"); text(String(Math.max(hi, demo ? 0 : g.score)).padStart(5, "0"), W - 5, 0, "#5adcff", "right"); text("HI", W - 50, 3, "#ff7a1e", "right", 12);
    { const v = knock > 0 ? 6 : 1; for (let i = 0; i < 9; i++) { const h = [1, 1, 1, v, -v, v / 2, 1, 1, 1][i]; R(show ? "#7a2a20" : "#ff7a1e", 74 + i * 4, h < 0 ? 9 : 10 - h, 3, Math.max(1, Math.abs(h))); } } // 鬼の脈
    if (mode === "title") {
      R("rgba(4,6,15,.72)", 0, 112, W, 92); x.drawImage(art, 0, 36, LW, 60, Math.round((W - LW) / 2) + 4, 116, LW, 60); text("*REAL ONE*", W - 34, 104 + (Math.floor(tm * 3) % 2), "#ff5a8a", "right", 12); if (Math.floor(tm * 1.6) % 3) text(touch() ? "PUSH TO START" : "Z OR CLICK TO START", W / 2, 176);
    } else if (mode === "over" && g.overT > 1) {
      R("rgba(4,6,15,.72)", 0, 104, W, 106); x.drawImage(art, 0, 98, LW, 60, Math.round((W - LW) / 2) + 6, 106, LW, 60); text(`ROUND ${g.wave}  ${g.score}PTS`, W / 2, 158); if (g.overT > 2.2 && Math.floor(tm * 1.6) % 3) text("ONE MORE?", W / 2, 182, "#5adcff");
    } else if (paused) { R("rgba(4,6,15,.8)", 0, 130, W, 80); text("PAUSED", W / 2, 136, "#5adcff"); text(touch() ? "PUSH TO GO ON" : "Z TO GO ON", W / 2, 160); text(touch() ? "B  LEAVE" : "X  LEAVE", W / 2, 184, "#ffb0a0"); }
    else if (g.st === "ready" && !demo) { R("rgba(4,6,15,.72)", 0, 116, W, g.wave === 1 && !g.lost ? 66 : 28); text(g.lost ? `${P.LIVES - g.lost} MEN LEFT` : `ROUND ${g.wave}`, W / 2, 121, "#5adcff"); if (g.wave === 1 && !g.lost) { text("EAT ALL DOT", W / 2, 141); text("ORANGE WALL IS NO PASS", W / 2, 160); } }
    else if (g.st === "clear") { R("rgba(4,6,15,.72)", 0, 134, W, 28); text("VERY CLEAR!", W / 2, 139, "#5adcff"); }
  }
  const LW = 262; // 題字の幅
  function fit() { const v = $("view"), r = self.devicePixelRatio || 1, m = Math.min(v.clientWidth / W, v.clientHeight / H), q = Math.floor(m * r) / r, k = q >= m * 0.86 ? q : m; cv.style.width = W * k + "px"; cv.style.height = H * k + "px"; }
  addEventListener("resize", fit);

  let last = 0, acc = 0;
  function loop(t) {
    const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; tm += dt;
    if (!paused) { acc += dt; while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; } }
    draw(); requestAnimationFrame(loop);
  }
  self.PDT = { get g() { return g; }, get mode() { return mode; }, get paused() { return paused; }, step, draw, set want(v) { want = v; } }; // 確かめ用
  label(); fit();
  Promise.all([art.decode(), document.fonts.load("16px DotGothic16", "ポックメン").catch(() => {})]).then(() => { build(); fit(); requestAnimationFrame(loop); tell("ready"); });
})();
