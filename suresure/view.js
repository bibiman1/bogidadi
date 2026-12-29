// すれすれ(番外、todo 437、D1110): 絵、音、操作。動きと決まりは core.js。
// 本編のゲームセンターの台の中で開くとき(field/app/arcade.js)は ?in=1&vol=本編の音量(0〜5)
(function () {
  "use strict";
  const P = self.SS, TOP = 22, W = P.W, SEA = TOP + P.TOPH, H = SEA + 62, $ = (id) => document.getElementById(id), cv = $("c"), x = cv.getContext("2d");
  const Q = new URLSearchParams(location.search), IN = Q.has("in") && parent !== self, tell = (m) => { if (IN) parent.postMessage({ bogiArcade: m }, "*"); };
  const KEY = "bogi-suresure-1"; let hi = 0, snd = !(IN && Q.get("vol") === "0");
  try { hi = +localStorage.getItem(KEY) || 0; } catch (e) {}
  const R = (c, a, b, w, h, q = x) => { q.fillStyle = c; q.fillRect(Math.round(a), Math.round(b), w, h); };
  const art = new Image(); art.src = "art.png";
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  // ── 湖の一日: 夕、宵、夜、明け方、朝。区(2600 ドット)ごとに変わる。空は 6 段、海は 4 段 ──
  const TIME = [
    { sky: ["#e88a94", "#f09c98", "#f6b09c", "#fac4a0", "#fcd8a8", "#fee8b8"], sun: "#fff2c4", sy: 128, far: "#8c86a8", mt: "#75749c", land: "#5c5a80", sea: ["#c8a0b0", "#8e8eb4", "#6478a4", "#465c8c"], lit: "#ffe6b0", foam: "#fff6ea", cloud: "#fad0c0" },
    { sky: ["#34305c", "#4c3c70", "#6e4a80", "#985c88", "#c47888", "#e89c88"], sun: null, sy: 0, far: "#5a4a78", mt: "#443c68", land: "#302c50", sea: ["#8c6890", "#50508a", "#383e70", "#282c54"], lit: "#f0a898", foam: "#e6dcf4", cloud: "#7a5688" },
    { sky: ["#0c1230", "#101838", "#162044", "#1e2a50", "#28365e", "#34446c"], sun: "#f4f2dc", sy: 52, far: "#24305a", mt: "#1c264a", land: "#141c3a", sea: ["#34507c", "#22386a", "#182a54", "#101e40"], lit: "#dfe8f4", foam: "#c8dcf4", cloud: "#1e2a50" },
    { sky: ["#3c5484", "#587498", "#7c98b0", "#a4bcc4", "#ccd8cc", "#f0e8c8"], sun: null, sy: 0, far: "#8098b0", mt: "#647e9c", land: "#4c6484", sea: ["#b0c4c4", "#7c9cb0", "#587c9c", "#3e5e80"], lit: "#fff4d0", foam: "#ffffff", cloud: "#b8ccd0" },
    { sky: ["#58a4d8", "#74b6e0", "#90c8e8", "#acd8ee", "#c8e6f2", "#e2f2f4"], sun: "#ffffff", sy: 44, far: "#8cb0c8", mt: "#6c98b4", land: "#5a8c70", sea: ["#90c4dc", "#58a0c8", "#3c80b0", "#2a6090"], lit: "#f4fcff", foam: "#ffffff", cloud: "#f4fafc" },
  ];
  const noise = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }, sky = [], hill = [];
  function build() {
    TIME.forEach((C, n) => {
      const c = canvas(W, H), q = c.getContext("2d"), h = P.TOPH / 6; C.sky.forEach((k, i) => { const y = Math.round(TOP + i * h); R(k, 0, y, W, Math.ceil(h) + 1, q); if (i) for (let j = 0; j < 6; j++) for (let a = 0; a < W; a++) if ((a + j * 2) % (j + 2) === 0) R(C.sky[i - 1], a, y + j, 1, 1, q); }); // 段の境はディザ
      if (n === 2) for (let i = 0; i < 80; i++) R(i % 5 ? "#8494b8" : "#f4f2dc", noise(i) * W, TOP + noise(i + 200) * 130, 1, 1, q);
      if (C.sun) { const r = n === 0 ? 25 : n === 2 ? 11 : 13, X = n === 0 ? 196 : 210; for (let b = -r; b <= r; b++) { const w = Math.round(Math.sqrt(r * r - b * b)); R(C.sun, X - w, TOP + C.sy + b, w * 2, 1, q); } if (n === 2) { R("#d8d4bc", X - 5, TOP + C.sy - 4, 4, 3, q); R("#d8d4bc", X + 2, TOP + C.sy + 2, 3, 3, q); } }
      sky.push(c);
      // 遠い山(ふたつの峰)と、対岸の低い岸。くり返せる幅
      const m = canvas(640, 90), z = m.getContext("2d"), peak = (X, w, t) => { for (let a = -w; a < w; a++) { const u = Math.round(t * Math.pow(1 - Math.abs(a) / w, 1.15) + noise(Math.floor(a / 3) + X) * 2); R(C.mt, X + a, 80 - u, 1, u, z); if (a > 3 && u > 6) R(C.far, X + a, 80 - u, 1, Math.max(1, Math.round(u * 0.3)), z); } };
      for (let a = 0; a < 640; a++) { const u = Math.round(9 + Math.sin(a * Math.PI / 80) * 4 + Math.sin(a * Math.PI / 32) * 2); R(C.far, a, 80 - u, 1, u, z); } peak(190, 74, 50); peak(224, 66, 46); peak(500, 60, 20);
      for (let a = 0; a < 640; a++) { const u = Math.round(4 + noise(Math.floor(a / 5)) * 3 + (Math.sin(a * Math.PI / 40) > 0.6 ? 3 : 0)); R(C.land, a, 80 - u, 1, u, z); if (n === 2 && a % 23 === 0) R("#ffcf70", a, 77, 1, 1, z); } hill.push(m);
    });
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
    go: () => tone(110, 330, 0, 0.5, 0.2, "sawtooth"), mul: (e) => [0, 4, 7].forEach((k, i) => { const f = 523 * Math.pow(2, (k + (e.n - 2) * 2) / 12); tone(f, f, i * 0.05, 0.14, 0.13, "square"); }), near: () => { tone(1800, 500, 0, 0.16, 0.12); tone(1319, 1319, 0.08, 0.2, 0.14, "square"); },
    can: () => { tone(300, 280, 0, 0.12, 0.3, "square"); [523, 784, 1047].forEach((f, i) => tone(f, f, 0.06 + i * 0.06, 0.12, 0.13, "square")); }, warn: () => [0, 0.22, 0.44].forEach((t) => tone(880, 660, t, 0.14, 0.2, "square")), dry: () => { for (let i = 0; i < 6; i++) tone(170 - i * 20, 70, i * 0.12, 0.09, 0.2, "sawtooth"); },
    fall: (e) => { for (let i = 0; i < 12; i++) tone((e.water ? 900 : 500) - i * 34 + (i * 311) % 400, 90, i * 0.04, 0.1, 0.14, "square"); tone(140, 40, 0, 0.5, 0.45); }, sec: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, f, i * 0.1, 0.24, 0.13, "square")), over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.98, i * 0.28, 0.5, 0.16)),
  };
  // 節(このゲームのための、のびやかな曲)と、エンジンのうなり(低いほど、水の音が近い)
  const SONG = [[587, 0, 0, 0, 740, 0, 880, 0, 0, 0, 988, 880, 0, 740, 0, 0, 659, 0, 0, 0, 740, 0, 587, 0, 0, 0, 494, 0, 440, 0, 0, 0], [147, 220, 294, 220, 147, 220, 294, 220, 196, 294, 392, 294, 147, 220, 294, 220, 165, 247, 330, 247, 220, 330, 440, 330, 196, 294, 392, 294, 220, 277, 330, 277]];
  let beat = 0, bt = 0;
  function song(dt) { if (demo || g.st !== "fly") return; bt -= dt; if (bt > 0) return; bt = 0.135; const a = SONG[0][beat % 32], b = SONG[1][beat % 32]; if (a) tone(a, a, 0, 0.3, 0.06, "square"); if (b) tone(b, b, 0, 0.12, 0.07); if (beat % 2 === 0) tone(g.hold ? 74 : 56, g.hold ? 82 : 52, 0, 0.26, 0.07, "sawtooth"); if (g.gap < P.LOW) tone(2600 + (beat * 733) % 1500, 1800, 0, 0.05, 0.02, "square"); beat++; }

  // ── 進行: title(デモが流れる)→ play → over ──
  let g = P.create(), mode = "title", demo = true, paused = false, fx = [], tm = 0, wait = 0, shake = 0; const hold = new Set();
  function start() { g = P.create(); demo = false; mode = "play"; fx = []; paused = false; hold.clear(); beat = 0; label(); }
  function toTitle() { g = P.create(); demo = true; mode = "title"; fx = []; paused = false; wait = 0.3; label(); }
  function press() { wake(); if (paused) { paused = false; label(); return true; } if (wait > 0) return true; if (mode === "title" || (mode === "over" && g.overT > 1.6)) { start(); return true; } return mode !== "play"; }
  function pause(v) { if (mode === "play") { paused = v; label(); } }
  function quit() { if (mode === "play" && !paused) return pause(true); if (IN) return tell("close"); toTitle(); }
  function label() { $("bq").textContent = mode === "play" && !paused ? "とめる" : IN ? "台をはなれる" : "タイトル"; $("bq").hidden = !IN && mode === "title"; $("bs").textContent = snd ? "音" : "音なし"; }
  // コントローラーの B(D1111): 1 回で止まり、もう 1 回で台をはなれる。キーの X・Esc と同じ
  $("bb").addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); wake(); quit(); });
  $("bq").onclick = () => { wake(); quit(); $("bq").blur(); }; $("bs").onclick = () => { snd = !snd; wake(); label(); $("bs").blur(); };
  const UPK = [" ", "z", "Z", "Enter", "ArrowUp", "w", "W"];
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" || e.key === "x" || e.key === "X") { e.preventDefault(); if (!e.repeat) quit(); return; }
    if (UPK.includes(e.key)) { if (e.target.tagName === "BUTTON" && (e.key === " " || e.key === "Enter")) return; e.preventDefault(); if (!e.repeat && !press()) hold.add("k" + e.key); }
  });
  addEventListener("keyup", (e) => { hold.delete("k" + e.key); });
  // 指: 画面でも下の大きなボタンでも、押しているあいだ上がる
  const touch = () => document.body.classList.contains("touch"), hit = $("hit");
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !touch()) { document.body.classList.add("touch"); fit(); } }, true);
  if (matchMedia("(pointer:coarse)").matches) document.body.classList.add("touch");
  for (const el of [hit, cv]) { el.addEventListener("pointerdown", (e) => { e.preventDefault(); if (press()) return; hold.add(e.pointerId); hit.classList.add("on"); try { el.setPointerCapture(e.pointerId); } catch (_) {} }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(n, (e) => { hold.delete(e.pointerId); hit.classList.toggle("on", hold.size > 0); }); }
  addEventListener("blur", () => { hold.clear(); pause(true); }); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); }); addEventListener("contextmenu", (e) => e.preventDefault());

  const X = (a) => a - g.x, Y = (h) => SEA - h;
  const bits = (a, b, n, c, v, up = 60) => { for (let i = 0; i < n; i++) { const r = noise(i + tm * 91) * 6.28, s = v * (0.3 + noise(i * 3 + tm * 17)); fx.push({ k: "bit", x: a, y: b, u: Math.cos(r) * s, v: Math.sin(r) * s * 0.6 + up * (0.4 + noise(i * 7 + tm)), c: c[i % c.length], z: 1 + i % 3, t: 0, l: 0.4 + (i % 5) * 0.1 }); } };
  function step(dt) {
    g.step(dt, demo ? P.bot(g, 0.95) : { a: hold.size > 0 }); if (demo && g.over && g.overT > 2) g = P.create();
    wait = Math.max(0, wait - dt); shake = Math.max(0, shake - dt); song(dt); const C = TIME[g.sec % 5], nose = g.x + P.CX;
    for (const e of g.ev) {
      if (SE[e.k]) SE[e.k](e);
      if (e.k === "near") fx.push({ k: "n", x: nose + 30, y: g.h + 34, n: `すれすれ ${e.n}`, c: "#ffe08a", t: 0, l: 0.9 }); if (e.k === "can") { bits(e.x + 6, 10, 8, ["#ffd84a", "#ffffff"], 60); fx.push({ k: "n", x: nose + 30, y: g.h + 34, n: "燃料", c: "#8ff5cc", t: 0, l: 0.8 }); }
      if (e.k === "mul") fx.push({ k: "n", x: nose + 30, y: g.h + 34, n: "×" + e.n, c: "#ffffff", t: 0, l: 0.7 });
      if (e.k === "fall") { shake = 0.35; bits(e.x, Math.max(2, g.h), 34, e.water ? [C.foam, C.sea[0]] : ["#ff9a3c", "#ffe08a", "#8a8a80", C.foam], 120, 130); }
      if (e.k === "sec") fx.push({ k: "sec", n: ["夕", "宵", "夜", "明け方", "朝"][g.sec % 5], t: 0, l: 2, x: 0, y: 0 });
      if (e.k === "over" && !demo) { mode = "over"; g.score = Math.floor(g.score); if (g.score > hi) { hi = g.score; try { localStorage.setItem(KEY, hi); } catch (_) {} } label(); }
    }
    if (g.st === "fly" && g.gap < 26) { const n = (26 - g.gap) / 26; if (Math.random() < dt * 60 * n) for (let i = 0; i < 2; i++) fx.push({ k: "bit", x: nose + 4 + Math.random() * 40, y: g.wave(nose + 20) + 1, u: 20 + Math.random() * 30, v: 25 + n * 60 * Math.random(), c: i ? C.foam : C.sea[0], z: 1 + Math.floor(Math.random() * 2), t: 0, l: 0.35 + Math.random() * 0.3 }); }
    for (const f of fx) { f.t += dt; if (f.k === "bit") { f.x += f.u * dt; f.y += f.v * dt; f.v -= 260 * dt; } if (f.k === "n") f.x += g.speed() * dt * (g.st === "fly" ? 1 : 0); } fx = fx.filter((f) => f.t < f.l && (f.k !== "bit" || f.y > -6));
  }

  // ── 描く ──
  // 小さい字は、にじまないように 2 値にしてから置く。紺のふちつき
  const TX = new Map();
  function glyph(t, c, z) {
    const k = t + c + z; let e = TX.get(k); if (e) return e; if (TX.size > 300) TX.clear();
    e = document.createElement("canvas"); const q = e.getContext("2d", { willReadFrequently: true }), f = `${z}px DotGothic16,monospace`; q.font = f; e.width = Math.ceil(q.measureText(t).width) + 2; e.height = z + 4; q.font = f; q.textBaseline = "top"; q.fillStyle = "#fff"; q.fillText(t, 1, 1);
    const w = e.width, h = e.height, d = q.getImageData(0, 0, w, h), o = q.createImageData(w, h), on = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d.data[(b * w + a) * 4 + 3] > 110, C = [1, 3, 5].map((n) => parseInt(c.slice(n, n + 2), 16));
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const p = (b * w + a) * 4, m = on(a, b), r = !m && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1)); if (m) o.data.set([...C, 255], p); else if (r) o.data.set([26, 20, 44, 255], p); }
    q.putImageData(o, 0, 0); TX.set(k, e); return e;
  }
  const text = (t, a, b, c = "#eafcff", al = "center", z = 16) => { const e = glyph(String(t), c, z); x.drawImage(e, Math.round(al === "center" ? a - e.width / 2 : al === "right" ? a - e.width : a), Math.round(b)); };
  const DRAW = {
    ship(a, o) { // 帆引き船: 大きな白い一枚帆
      const w = g.wave(o.x + 18), b = Y(w * 0.6), t = Y(o.h); R("#2c1c1c", a + 1, b - 9, 35, 7); R("#8a5a38", a + 2, b - 8, 33, 3); R("#5a3624", a + 4, b - 5, 29, 4); R("#2c1c1c", a + 20, t - 1, 2, b - t - 7); const h = b - 13 - t;
      for (let j = 0; j < h; j++) { const u = j / h, k = Math.round(4 * Math.sin(u * Math.PI)); R("#4a4058", a + 8 - k, t + j, 28 + k, 1); R("#fff8ea", a + 9 - k, t + j, 25 + k, 1); R("#e4d4d0", a + 26, t + j, 8, 1); if (j % 9 === 8) R("#cdb8bc", a + 9 - k, t + j, 25 + k, 1); } R("#4a4058", a + 7, t - 1, 30, 1); R("#5a3624", a + 6, t - 2, 32, 2);
    },
    kui(a, o) { const t = Y(o.h), b = SEA + 4; R("#2a1e22", a, t, 10, b - t); R("#8c6a50", a + 1, t + 1, 4, b - t); R("#6a4a3a", a + 5, t + 1, 4, b - t); R("#b89a74", a + 1, t + 1, 7, 2); R("#3a4a3a", a + 1, SEA - 5, 8, 6); if (o.h % 3 === 0) R("#e8e0d0", a + 2, t - 1, 5, 2); },
    hashi(a) { // 湖を渡る橋。手前の橋げたと、奥の橋脚
      const C = TIME[g.sec % 5]; for (const p of [16, 72]) { R(C.land, a + p, Y(44), 9, 46); R(C.mt, a + p + 1, Y(44), 3, 46); } R("#241c2c", a, Y(58), 96, 15); R("#a8a4a8", a + 1, Y(57), 94, 4); R("#77737f", a + 1, Y(53), 94, 5); R("#4c4858", a + 1, Y(48), 94, 3); for (let i = 0; i < 8; i++) { R("#5a5666", a + 6 + i * 12, Y(53), 1, 5); R("#c8c4c8", a + 4 + i * 12, Y(58) - 1, 2, 2); } for (let i = 0; i < 96; i += 16) R("#d8a040", a + i + 2, Y(50), 6, 1);
    },
    sen(a) { // 電線: 両はしの鉄塔は奥にある
      const C = TIME[g.sec % 5]; for (const p of [2, 184]) { for (let j = 0; j < 98; j++) { const w = 2 + Math.floor(j / 12); R(C.land, a + p - w, Y(98) + j, 1, 1); R(C.land, a + p + w, Y(98) + j, 1, 1); if (j % 12 === 0) R(C.land, a + p - w, Y(98) + j, w * 2, 1); } R(C.land, a + p - 10, Y(84), 20, 2); }
      for (let i = 0; i < 188; i++) { const s = Math.round(4 * (Math.pow((i - 94) / 94, 2))); R("#1c1824", a + 1 + i, Y(79 + s) , 1, 2); } for (let i = 0; i < 3; i++) { const p = 47 + i * 47, s = Math.round(4 * Math.pow((p - 94) / 94, 2)); R("#1c1824", a + p - 4, Y(83 + s), 9, 9); R("#ff7a3a", a + p - 3, Y(82 + s), 7, 7); R("#ffd0a0", a + p - 2, Y(81 + s), 2, 2); } // 目じるしの玉
    },
    tori(a, o) { const f = Math.floor(tm * 7 + o.x * 0.05) % 2, b = Y(o.y); R("#4c4c60", a + 1, b - 2, 12, 4); R("#ffffff", a + 2, b - 1, 9, 3); R("#ffffff", a, b - 2, 3, 2); R("#e8a030", a - 3, b - 1, 3, 1); R("#4c4c60", a + 12, b + 1, 4, 1); for (let i = 0; i < 6; i++) { R("#4c4c60", a + 4 + i, f ? b - 3 - i : b + 2 + i, 4, 2); R("#f0f4fa", a + 5 + i, f ? b - 2 - i : b + 1 + i, 3, 1); } },
    can(a, o) { if (o.got) return; const b = Y(g.wave(o.x + 6)) + 3 - Math.round(Math.sin(tm * 3 + o.x)); R("#241c2c", a, b - 14, 12, 14); R("#e8542c", a + 1, b - 13, 10, 12); R("#ff9a5a", a + 2, b - 13, 3, 12); R("#241c2c", a + 1, b - 9, 10, 1); R("#ffd84a", a + 1, b - 8, 10, 4); if (Math.floor(tm * 4) % 2) R("#ffffff", a + 3, b - 12, 1, 2); },
  };
  function plane() {
    const a = P.CX - 1, tilt = Math.max(-2, Math.min(2, Math.round(g.vy / 40))), b = Math.round(Y(g.h)); if (g.over || (g.st === "fall" && g.t > 0.5)) return; const down = g.st === "fall" ? Math.round(g.t * 30) : 0;
    for (let i = 0; i < 8; i++) x.drawImage(art, i * 8, 0, 8, 24, a + i * 8, b - 20 + down - Math.round((i - 3.5) / 3.5 * tilt), 8, 24); // 機首の上げ下げは、8 ドットずつずらして見せる
    if (g.fuel > 0 && g.st !== "fall") { const n = g.hold ? 4 + Math.floor(tm * 30) % 4 : 1 + Math.floor(tm * 20) % 2; for (const [p, q] of [[36, 11], [40, 11]]) { R("#ffe08a", a + p - 2 - n, b - 20 + q - Math.round((p / 8 - 3.5) / 3.5 * tilt), n, 2); } R("#ff8a3a", a - n - 1, b - 5 + tilt, n + 2, 3); R("#fff0b0", a - Math.floor(n / 2), b - 4 + tilt, Math.ceil(n / 2) + 1, 1); }
  }
  function sea(C) {
    R(C.sea[1], 0, SEA, W, 20); // 波の谷に、向こうの水面が見える
    for (let a = 0; a < W; a += 2) { const y = Math.round(Y(g.wave(g.x + a + 1))); R(C.sea[1], a, y, 2, H - y); R(C.foam, a, y, 2, 1); R(C.sea[0], a, y + 1, 2, 2); }
    R(C.sea[2], 0, SEA + 20, W, H); R(C.sea[3], 0, SEA + 42, W, H); for (let a = 0; a < W; a += 4) { const u = noise(Math.floor((a + g.x * 1.1) / 9)); if (u > 0.5) R(C.sea[2], a, SEA + 18, 4, 2); if (u < 0.4) R(C.sea[3], a, SEA + 40, 4, 2); }
    for (let i = 0; i < 46; i++) { const d = i % 23, y = SEA + 8 + Math.floor(d * d / 10.5) + (i > 22 ? 2 : 0), v = 0.9 + d * 0.05, p = ((noise(i) * 340 - g.x * v) % 340 + 340) % 340 - 40, w = 5 + Math.floor(noise(i + 50) * 14) + Math.floor(d / 2); R(i % 3 ? C.sea[d < 10 ? 0 : 1] : C.lit, p, y, w, 1); } // さざ波
    if (g.st !== "fall" && !g.over) { const d = Math.round(g.h * 0.32), w = Math.max(18, 58 - Math.round(g.h / 4)); x.globalAlpha = Math.max(0.15, 0.55 - g.h / 260); for (let j = 0; j < 5; j++) R("#1c2038", P.CX + 32 - w / 2 + (j % 2 ? 3 : 0) + Math.round(Math.sin(tm * 5 + j) * 1.5), SEA + 7 + Math.min(18, d) + j * 2, w - Math.abs(j - 2) * 8, 1); x.globalAlpha = 1; } // 影
  }
  function draw() {
    x.imageSmoothingEnabled = false; const n = g.sec % 5, C = TIME[n]; x.save(); if (shake > 0) x.translate(Math.floor(tm * 60) % 2 ? 2 : -2, Math.floor(tm * 47) % 2);
    x.drawImage(sky[n], 0, 0); for (let i = 0; i < 6; i++) { const w = 40 + Math.floor(noise(i + 9) * 50), p = ((noise(i) * 420 - g.x * (0.03 + i * 0.008)) % 420 + 420) % 420 - 100, y = TOP + 14 + i * 15; R(C.cloud, p, y, w, 3); R(C.cloud, p + 8, y - 2, w - 24, 2); R(C.cloud, p - 6, y + 3, w - 10, 1); }
    { const o = Math.round(g.x * 0.12) % 640; for (const s of [0, 640]) x.drawImage(hill[n], s - o, SEA - 78); }
    for (const o of g.obs) { const a = Math.round(X(o.x)); if (a > -200 && a < W + 20) DRAW[o.k](a, o); }
    sea(C); plane();
    for (const f of fx) if (f.k === "bit") R(f.c, X(f.x), Y(f.y), f.z, f.z); x.restore();
    for (const f of fx) if (f.k === "n") { if (demo) continue; const w = glyph(String(f.n), "#ffffff", 16).width / 2; text(f.n, Math.max(w + 2, Math.min(W - w - 2, X(f.x))), Math.max(TOP + 2, Y(f.y) - 14 - f.t * 14), f.c); } else if (f.k === "sec" && !demo) text(`${f.n}の湖`, W / 2, TOP + 22, "#ffffff");
    if (g.fuel <= 25 && g.st === "fly" && Math.floor(tm * 4) % 2 && !demo) text(g.fuel > 0 ? "燃料が ない" : "エンジン停止", W / 2, TOP + 6, "#ff8a7a");
    // 上の帯: 点、燃料、倍率、残りの機体、いちばん
    R("#181428", 0, 0, W, TOP); text(String(Math.floor(g.score)).padStart(5, "0"), 4, 2, "#ffffff", "left"); text(String(Math.max(hi, demo ? 0 : Math.floor(g.score))).padStart(5, "0"), W - 4, 2, "#8fe0ff", "right");
    R("#f4ecd8", 58, 5, 72, 12); R("#181428", 59, 6, 70, 10); { const w = Math.round(g.fuel * 0.68), c = g.fuel <= 25 ? "#ff5a4a" : g.fuel < 55 ? "#ffc040" : "#6adf9a"; R(c, 60, 7, w, 8); R("rgba(255,255,255,.45)", 60, 7, w, 2); } text("燃", 131, 2, "#f4ecd8", "left");
    text("×" + g.mul, 152, 2, g.mul > 1 ? "#ffe08a" : "#8a86a0", "left"); for (let i = 0; i < P.LIVES - g.lost - (g.st === "fall" || g.over ? 0 : 1); i++) { const a = 184 + i * 18; R("#a4b092", a, 11, 14, 3); R("#a4b092", a, 6, 2, 5); R("#a4b092", a - 1, 5, 5, 1); R("#f0d8ba", a + 13, 11, 2, 2); R("#7a8670", a + 8, 9, 3, 2); }
    const band = (a, h) => { R("rgba(20,16,40,.72)", 0, a, W, h); R("#ffe08a", 0, a, W, 1); R("#ffe08a", 0, a + h - 1, W, 1); };
    if (mode === "title") { band(56, 108); x.drawImage(art, 0, 32, 256, 72, Math.round((W - 256) / 2), 62, 256, 72); if (Math.floor(tm * 1.6) % 3) text(touch() ? "おすと はじまる" : "Z で はじまる", W / 2, 138); }
    else if (mode === "over" && g.overT > 0.4) { band(62, 126); x.drawImage(art, 0, 108, 256, 48, Math.round((W - 256) / 2), 68, 256, 48); text(`${g.dist()}m 飛んだ  ${g.score}てん`, W / 2, 122); if (g.overT > 1.6 && Math.floor(tm * 1.6) % 3) text("もういちど?", W / 2, 154, "#ffe08a"); }
    else if (paused) { band(92, 82); text("とまっている", W / 2, 99, "#8fe0ff"); text(touch() ? "おすと つづける" : "Z で つづける", W / 2, 124); text(touch() ? "B で やめる" : "X で やめる", W / 2, 148, "#ffb0a0"); }
    else if (!demo && g.lost === 0 && g.x < 520) { band(44, 66); text("おすと 上がり はなすと 下がる", W / 2, 49, "#ffffff", "center", 14); text("低いほど 燃料が へらない", W / 2, 68, "#ffe08a", "center", 14); text("水に ふれたら 落ちる", W / 2, 87, "#ff9a8a", "center", 14); }
    else if (!demo && g.st === "ready") { band(70, 32); text(`のこり ${P.LIVES - g.lost}`, W / 2, 77, "#ffe08a"); }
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
  Promise.all([art.decode(), document.fonts.load("16px DotGothic16", "燃料").catch(() => {})]).then(() => { build(); fit(); requestAnimationFrame(loop); tell("ready"); });
})();
