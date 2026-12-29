// 単結晶(番外、todo 437、D1109): 絵、音、操作。動きと決まりは core.js。
// 本編のゲームセンターの台の中で開くとき(field/app/arcade.js)は ?in=1&vol=本編の音量(0〜5)
(function () {
  "use strict";
  const P = self.KS, TOP = 22, L = 8, W = P.W + L * 2, H = P.H + TOP + L, $ = (id) => document.getElementById(id), cv = $("c"), x = cv.getContext("2d");
  const Q = new URLSearchParams(location.search), IN = Q.has("in") && parent !== self, tell = (m) => { if (IN) parent.postMessage({ bogiArcade: m }, "*"); };
  const KEY = "bogi-kesshou-1"; let hi = 0, snd = !(IN && Q.get("vol") === "0");
  try { hi = +localStorage.getItem(KEY) || 0; } catch (e) {}
  const R = (c, a, b, w, h, q = x) => { q.fillStyle = c; q.fillRect(Math.round(a), Math.round(b), w, h); };
  const art = new Image(); art.src = "art.png";
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const ox = L, oy = TOP + L;

  // ── 土の中: 昼の川原、夕方、夜。下へ行くほど古い層 ──
  const TIME = [
    { sky: ["#8fc7e8", "#cfe8ee"], back: ["#4a3a34", "#40322f", "#362b2c", "#2c2428"], soil: ["#d8a066", "#b67c46", "#8a5830", "#5c381f"], rock: ["#c4c8ce", "#969ca8", "#6a707e", "#444856"], iron: ["#f0a070", "#c05a38", "#863424", "#521c18"] },
    { sky: ["#f07a4a", "#f8c878"], back: ["#4a2e3a", "#402835", "#352230", "#2a1c2a"], soil: ["#e0885a", "#b85e42", "#8a3e34", "#5a2426"], rock: ["#d8b8c0", "#a88894", "#78606e", "#4c3c4a"], iron: ["#ffc060", "#d07a30", "#904a20", "#582814"] },
    { sky: ["#101a44", "#2c3c74"], back: ["#1e2644", "#1a203c", "#161a34", "#12142a"], soil: ["#7c8cbc", "#566498", "#3c4674", "#252c50"], rock: ["#a8c4c8", "#749098", "#4c646e", "#303f4a"], iron: ["#e09ac0", "#a85a88", "#743860", "#46203c"] },
  ];
  const ti = () => Math.floor((g.wave - 1) / 2) % 3, back = [], KS = new Map();
  function build() {
    for (const C of TIME) {
      const c = canvas(W, H), q = c.getContext("2d"); R("#141018", 0, 0, W, H, q); R("#5a4a44", 0, TOP, W, H - TOP, q); R("#8a7466", 2, TOP + 2, W - 4, H, q); R("#2a2024", L - 2, TOP + L - 2, P.W + 4, H, q);
      R(C.sky[0], ox, oy, P.W, 8, q); R(C.sky[1], ox, oy + 6, P.W, 6, q); for (let i = 0; i < P.W; i += 2) R("#5a7a3c", ox + i, oy + 9 - (i * 7 % 5 > 2 ? 2 : 0), 1, 5, q); R("#5a7a3c", ox, oy + 12, P.W, 3, q); R("#3c5428", ox, oy + 14, P.W, 2, q); // 川原
      C.back.forEach((k, i) => { const y = oy + 16 + i * 76; for (let a = 0; a < P.W; a++) { const u = Math.round(Math.sin(a * 0.06 + i * 2) * 3 + Math.sin(a * 0.17 + i) * 2); R(k, ox + a, y + (i ? u : 0), 1, H, q); } });
      for (let i = 0; i < 90; i++) { const a = (i * 97) % (P.W - 6), b = 24 + (i * 61 + i * i % 37) % (P.H - 30), k = C.back[(Math.floor(b / 76) + 1) % 4]; R(k, ox + a, oy + b, 3 + i % 4, 2, q); R(C.back[0], ox + a + 1, oy + b, 2, 1, q); }
      back.push(c);
    }
  }
  // 岩 1 マス。となりが空いている側だけ、明るいふち・暗いふちをつける
  function rock(a, b) {
    const t = g.at(a, b), C = TIME[ti()][["", "soil", "rock", "iron"][t]], X = ox + a * P.CW, Y = oy + P.Y0 + b * P.CH, w = P.CW, h = P.CH, n = (a * 7 + b * 13) % 5, hp = g.hp[P.id(a, b)];
    const u = !g.at(a, b - 1), d = !g.at(a, b + 1), l = !g.at(a - 1, b), r = !g.at(a + 1, b); R(C[1], X, Y, w, h);
    if (t === 1) { R(C[2], X + 2 + n * 2, Y + 5, 3, 2); R(C[0], X + 11 - n, Y + 3, 2, 1); R(C[2], X + 9, Y + 8, 2, 1); } else if (t === 2) { R(C[0], X + 1, Y + 1, w - 4, 2); R(C[0], X + 1, Y + 1, 2, h - 4); R(C[2], X + 3, Y + h - 3, w - 3, 2); R(C[2], X + w - 3, Y + 3, 2, h - 4); } else { R(C[2], X + 2, Y + 2, w - 4, h - 4); R(C[0], X + 4, Y + 3, 4, 3); R(C[0], X + 9, Y + 6, 3, 2); R("#fff0c0", X + 5, Y + 3, 1, 1); }
    if (u) R(C[0], X, Y, w, 1); if (l) R(C[0], X, Y, 1, h); if (d) R(C[3], X, Y + h - 2, w, 2); if (r) R(C[3], X + w - 1, Y, 1, h); if (t > 1) { R(C[3], X, Y + h - 1, w, 1); R(C[3], X + w - 1, Y, 1, h); }
    if (hp < t) { const k = "#1c1418"; R(k, X + 7, Y + 1, 1, 4); R(k, X + 8, Y + 4, 1, 3); R(k, X + 6, Y + 6, 2, 1); if (hp < t - 1) { R(k, X + 3, Y + 4, 4, 1); R(k, X + 9, Y + 6, 4, 1); R(k, X + 5, Y + 7, 1, 4); } }
  }
  // 単結晶: 両端が狭まった透明な円柱。先と後ろに穴。正の絵(suzuki/bg_river.png)の形と光。傾けて 1 ドットずつ描く
  function crystal(k) {
    const key = [k.len, k.r, k.a.toFixed(2)].join(); let c = KS.get(key); if (c) return c; const s = Math.ceil(k.len + 8) | 1, m = s / 2; c = canvas(s, s); const q = c.getContext("2d"), o = q.createImageData(s, s), hl = k.len / 2 - 3, cs = Math.cos(k.a), sn = Math.sin(k.a), put = (p, r, a) => { o.data.set([...r, a], p); };
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      const dx = i + 0.5 - m, dy = j + 0.5 - m, u = dx * cs + dy * sn, w = -dx * sn + dy * cs, f = Math.abs(u) / hl, half = k.r * (f < 0.5 ? 1 : 1 - 0.5 * Math.pow((f - 0.5) / 0.5, 1.8)), p = (j * s + i) * 4, z = w / half;
      const rim = k.r * 0.5, e = Math.hypot((Math.abs(u) - hl) / 3, w / rim); // 端の口
      if (e < 1.02) { if (e > 0.62) put(p, [236, 250, 255], 255); else if (e > 0.42) put(p, [150, 196, 226], 255); else put(p, [30, 36, 60], 255); continue; }
      if (f > 1 || Math.abs(w) > half) continue; const edge = half - Math.abs(w);
      if (edge < 1.1) put(p, z < 0 ? [240, 252, 255] : [110, 164, 224], 255); else if (Math.abs(z + 0.55) < 0.13 && f < 0.86) put(p, [255, 255, 255], 215); else if (Math.abs(z - 0.62) < 0.05) put(p, [140, 196, 240], 220);
      else if (Math.abs(f - 0.8 - 0.05 * Math.sqrt(1 - z * z)) < 0.018 || Math.abs(f - 0.9 - 0.04 * Math.sqrt(1 - z * z)) < 0.014) put(p, [206, 238, 250], 210); else put(p, z < -0.2 ? [206, 234, 242] : z < 0.35 ? [150, 196, 220] : [92, 140, 196], z < -0.2 ? 150 : 125);
    }
    q.putImageData(o, 0, 0); KS.set(key, c); return c;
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
    bar: (e) => { if (e.strong) { tone(180, 90, 0, 0.12, 0.45, "square"); tone(700, 1500, 0, 0.14, 0.2); } else tone(330, 300, 0, 0.07, 0.25, "square"); }, go: () => tone(440, 660, 0, 0.1, 0.2, "square"), swing: () => tone(500, 240, 0, 0.06, 0.05), wall: () => tone(520, 500, 0, 0.03, 0.06, "square"),
    chip: () => { tone(900, 700, 0, 0.04, 0.16, "square"); tone(200, 140, 0, 0.05, 0.2, "square"); }, dig: (e) => { if (e.quiet) return; const f = 240 + Math.min(12, g.combo) * 45; tone(f, f * 0.5, 0, 0.08, 0.24, "square"); tone(120, 60, 0.01, 0.08, 0.2); },
    soft: () => { tone(2093, 2085, 0, 0.5, 0.1); tone(3140, 3130, 0, 0.3, 0.04); }, scratch: () => { for (let i = 0; i < 6; i++) tone(3800 - i * 330, 2600 - i * 200, i * 0.02, 0.05, 0.16, "square"); tone(1244, 1180, 0.05, 0.5, 0.15); }, crack: () => { for (let i = 0; i < 16; i++) tone(4200 - (i * 739) % 2600, 900, i * 0.035, 0.09, 0.13, "square"); tone(200, 50, 0, 0.5, 0.4); },
    free: () => [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, f, i * 0.09, 0.7, 0.13)), clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.5 + i * 0.12, 0.3, 0.12, "square")), get: () => { tone(784, 784, 0, 0.07, 0.15, "square"); tone(1175, 1175, 0.07, 0.12, 0.15, "square"); },
    miss: () => tone(330, 70, 0, 0.45, 0.25, "square"), over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.98, 0.4 + i * 0.28, 0.5, 0.16)),
  };
  // 節(このゲームのための、ガラスの鳴るような静かな曲)
  const SONG = [[659, 0, 0, 988, 0, 0, 880, 0, 784, 0, 0, 659, 0, 0, 0, 0, 587, 0, 0, 880, 0, 0, 784, 0, 740, 0, 0, 494, 0, 0, 0, 0], [165, 0, 247, 0, 196, 0, 247, 0, 131, 0, 196, 0, 165, 0, 196, 0, 147, 0, 220, 0, 185, 0, 220, 0, 123, 0, 185, 0, 156, 0, 185, 0]];
  let beat = 0, bt = 0;
  function song(dt) { if (demo || g.st !== "play") return; bt -= dt; if (bt > 0) return; bt = 0.17; const a = SONG[0][beat % 32], b = SONG[1][beat % 32]; if (a) { tone(a, a, 0, 0.5, 0.06); tone(a * 2, a * 2, 0, 0.2, 0.02); } if (b) tone(b, b, 0, 0.2, 0.08); beat++; }

  // ── 進行: title(デモが流れる)→ play → over ──
  let g = P.create(), mode = "title", demo = true, paused = false, fx = [], tm = 0, wait = 0, held = [], want = null, act = false, shake = 0;
  function start() { g = P.create(); demo = false; mode = "play"; fx = []; paused = false; act = false; want = null; beat = 0; label(); }
  function toTitle() { g = P.create(); demo = true; mode = "title"; fx = []; paused = false; wait = 0.3; label(); }
  function press() { wake(); if (paused) { paused = false; label(); return true; } if (wait > 0) return true; if (mode === "title" || (mode === "over" && g.overT > 1.6)) { start(); return true; } return mode !== "play"; }
  function pause(v) { if (mode === "play") { paused = v; label(); } }
  function quit() { if (mode === "play" && !paused) return pause(true); if (IN) return tell("close"); toTitle(); }
  function label() { $("bq").textContent = mode === "play" && !paused ? "とめる" : IN ? "台をはなれる" : "タイトル"; $("bq").hidden = !IN && mode === "title"; $("bs").textContent = snd ? "音" : "音なし"; }
  // コントローラーの B(D1111): 1 回で止まり、もう 1 回で台をはなれる。キーの X・Esc と同じ
  $("bb").addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); wake(); quit(); });
  $("bq").onclick = () => { wake(); quit(); $("bq").blur(); }; $("bs").onclick = () => { snd = !snd; wake(); label(); $("bs").blur(); };
  const KM = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" || e.key === "x" || e.key === "X") { e.preventDefault(); if (!e.repeat) quit(); return; }
    if ([" ", "z", "Z", "Enter", "ArrowUp"].includes(e.key)) { if (e.target.tagName === "BUTTON" && e.key !== "z") return; e.preventDefault(); if (!e.repeat && !press()) act = true; return; }
    const k = KM[e.key]; if (k == null) return; e.preventDefault(); if (!e.repeat) { held = held.filter((v) => v !== k); held.push(k); want = null; wake(); }
  });
  addEventListener("keyup", (e) => { const k = KM[e.key]; if (k != null) held = held.filter((v) => v !== k); });
  // 指: 左の帯(または画面)をなぞると板が動き、「うつ」で放つ・強く返す。マウスは、動かすだけで板がついてくる
  const touch = () => document.body.classList.contains("touch"), scale = () => cv.getBoundingClientRect().width / W;
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !touch()) { document.body.classList.add("touch"); fit(); } }, true);
  if (matchMedia("(pointer:coarse)").matches) document.body.classList.add("touch");
  const hit = $("hit"); let drag = null;
  const pull = (el, k) => {
    el.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && el === cv) { e.preventDefault(); if (!press()) act = true; return; } e.preventDefault(); if (press()) return; drag = { id: e.pointerId, x: e.clientX, b: g.bar.x, k }; want = g.bar.x; try { el.setPointerCapture(e.pointerId); } catch (_) {} });
    el.addEventListener("pointermove", (e) => { if (drag && e.pointerId === drag.id) { want = drag.b + (e.clientX - drag.x) / scale() * drag.k; const m = Math.max(g.bar.w / 2, Math.min(P.W - g.bar.w / 2, want)); if (m !== want) { drag.b += m - want; want = m; } } });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) drag = null; });
  };
  pull($("left"), 1.8); pull(cv, 1.3); addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" && mode === "play" && !paused) want = (e.clientX - cv.getBoundingClientRect().left) / scale() - ox; });
  hit.addEventListener("pointerdown", (e) => { e.preventDefault(); if (press()) return; act = true; hit.classList.add("on"); setTimeout(() => hit.classList.remove("on"), 120); });
  addEventListener("blur", () => { held = []; pause(true); }); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); }); addEventListener("contextmenu", (e) => e.preventDefault());

  const NAME = { nuno: "ぬの", hiro: "ひろい", yuru: "ゆっくり", futa: "ふたつ" };
  const bits = (a, b, n, c, v) => { for (let i = 0; i < n; i++) { const r = i * 2.4 + tm * 3, s = v * (0.4 + (i * 37 % 10) / 14); fx.push({ k: "bit", x: a, y: b, u: Math.cos(r) * s, v: Math.sin(r) * s - 30, c: c[i % c.length], z: 1 + i % 3, t: 0, l: 0.4 + (i % 4) * 0.1 }); } };
  function step(dt) {
    g.step(dt, demo ? P.bot(g, 0.9) : { d: held.length ? held[held.length - 1] : 0, x: held.length ? null : want, a: act }); act = false; if (demo && g.over && g.overT > 3) g = P.create();
    wait = Math.max(0, wait - dt); shake = Math.max(0, shake - dt); song(dt); const C = TIME[ti()];
    for (const e of g.ev) {
      if (SE[e.k]) SE[e.k](e); const a = ox + (e.x || 0), b = oy + (e.y || 0);
      if (e.k === "dig") bits(a, b, e.quiet ? 3 : 7, C[["", "soil", "rock", "iron"][e.t]], 80); if (e.k === "chip") bits(a, b, 3, C.rock, 50); if (e.k === "bar" && e.strong) { bits(a, b, 8, ["#ffe08a", "#ff9a3c", "#ffffff"], 90); shake = 0.08; }
      if (e.k === "soft") bits(a, b, 3, ["#eafcff"], 40); if (e.k === "scratch") { bits(a, b, 12, ["#ffffff", "#aee4ff"], 100); shake = 0.16; fx.push({ k: "n", x: a, y: b, n: "傷!", c: "#ff8a7a", t: 0, l: 0.9 }); }
      if (e.k === "crack") { shake = 0.5; for (let i = -3; i < 4; i++) bits(ox + g.bad.x + g.bad.ux * i * g.bad.len / 7, oy + g.bad.y + g.bad.uy * i * g.bad.len / 7, 12, ["#ffffff", "#aee4ff", "#6aa8dc"], 130); }
      if (e.k === "free") fx.push({ k: "n", x: a, y: b, n: `${e.hurt ? "傷 " + e.hurt : "無傷!"} ${e.n}`, c: e.hurt ? "#ffffff" : "#ffe08a", t: 0, l: 2 }); if (e.k === "get") fx.push({ k: "n", x: a, y: b, n: NAME[e.g], c: "#ffe08a", t: 0, l: 1 });
      if (e.k === "over" && !demo) { mode = "over"; if (g.score > hi) { hi = g.score; try { localStorage.setItem(KEY, hi); } catch (_) {} } label(); }
    }
    for (const q of g.balls) if (q.on == null) { (q.tail = q.tail || []).push([q.x, q.y]); if (q.tail.length > 9) q.tail.shift(); }
    for (const f of fx) { f.t += dt; if (f.k === "bit") { f.x += f.u * dt; f.y += f.v * dt; f.v += 300 * dt; } } fx = fx.filter((f) => f.t < f.l);
  }

  // ── 描く ──
  // 小さい字は、にじまないように 2 値にしてから置く。黒いふちつき
  const TX = new Map();
  function glyph(t, c, z) {
    const k = t + c + z; let e = TX.get(k); if (e) return e; if (TX.size > 300) TX.clear();
    e = document.createElement("canvas"); const q = e.getContext("2d", { willReadFrequently: true }), f = `${z}px DotGothic16,monospace`; q.font = f; e.width = Math.ceil(q.measureText(t).width) + 2; e.height = z + 4; q.font = f; q.textBaseline = "top"; q.fillStyle = "#fff"; q.fillText(t, 1, 1);
    const w = e.width, h = e.height, d = q.getImageData(0, 0, w, h), o = q.createImageData(w, h), on = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d.data[(b * w + a) * 4 + 3] > 110, C = [1, 3, 5].map((n) => parseInt(c.slice(n, n + 2), 16));
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const p = (b * w + a) * 4, m = on(a, b), r = !m && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1)); if (m) o.data.set([...C, 255], p); else if (r) o.data.set([24, 14, 22, 255], p); }
    q.putImageData(o, 0, 0); TX.set(k, e); return e;
  }
  const text = (t, a, b, c = "#eafcff", al = "center", z = 16) => { const e = glyph(String(t), c, z); x.drawImage(e, Math.round(al === "center" ? a - e.width / 2 : al === "right" ? a - e.width : a), Math.round(b)); };
  const icon = (k, a, b) => { // 落ちてくる品: 木箱に印
    R("#3a2418", a - 8, b - 6, 16, 12); R("#c89858", a - 7, b - 5, 14, 10); R("#e8c080", a - 7, b - 5, 14, 2); R("#8a5a30", a - 7, b + 3, 14, 2); const c = "#2a1a2a";
    if (k === "nuno") { R("#d84a4a", a - 4, b - 3, 8, 6); R("#ffd0c0", a - 4, b - 1, 8, 1); R("#ffd0c0", a - 1, b - 3, 1, 6); } if (k === "hiro") { R(c, a - 5, b, 10, 1); R(c, a - 4, b - 1, 1, 3); R(c, a + 3, b - 1, 1, 3); } if (k === "yuru") { R(c, a - 3, b - 3, 6, 1); R(c, a - 3, b + 2, 6, 1); R(c, a - 2, b - 2, 4, 1); R(c, a - 1, b - 1, 2, 2); R(c, a - 2, b + 1, 4, 1); } if (k === "futa") { R("#ffffff", a - 5, b - 2, 4, 4); R("#ffffff", a + 1, b - 2, 4, 4); }
  };
  function kes(k) {
    const c = crystal(k), up = k.free ? Math.max(0, k.up - 0.5) : 0, w = !k.free ? (1 - g.grip(k)) * (Math.sin(tm * 34) > 0.6 ? 1 : 0) : 0, y = k.y - up * up * 130; if (g.st === "crack" && k === g.bad && g.t > 0.12) return; if (y < -90) return;
    if (k.free) { const u = Math.min(1, k.up * 2); x.fillStyle = `rgba(210,244,255,${0.22 * u})`; for (let i = 0; i < 5; i++) x.fillRect(Math.round(ox + k.x - 24 + i * 11), oy, 5, Math.max(0, Math.round(y))); }
    x.drawImage(c, Math.round(ox + k.x - c.width / 2 + w), Math.round(oy + y - c.height / 2));
    if (g.nuno > 0 && !k.free) { const z = g.nuno < 2 && Math.floor(tm * 8) % 2; if (!z) for (let t = -k.h * 0.7; t <= k.h * 0.7; t += k.h * 0.7) for (let s = -k.r; s <= k.r; s++) R(Math.abs(s) % 4 ? "#d84a4a" : "#ffd0c0", ox + k.x + k.ux * t - k.uy * s - 2, oy + y + k.uy * t + k.ux * s - 2, 4, 3); } // 布を巻く
    for (const [a, b] of k.hurt) { const X = ox + k.x + a * 0.8, Y = oy + y + b * 0.8; for (const [i, j, n] of [[1, 1, 7], [-1, 1, 5], [1, -1, 5], [-1, -1, 4]]) for (let z = 0; z < n; z++) { const u = X + i * z, v = Y + j * Math.round(z * 0.7); R("#24507c", u, v + 1, 1, 1); R("#ffffff", u, v, 1, 1); } }
  }
  function draw() {
    x.imageSmoothingEnabled = false; const live = g.st === "play" && !g.over; x.save(); if (shake > 0) x.translate(Math.floor(tm * 60) % 2 ? 1 : -1, Math.floor(tm * 47) % 2); x.drawImage(back[ti()], 0, 0);
    x.save(); x.beginPath(); x.rect(ox, oy, P.W, H); x.clip();
    for (let b = 0; b < P.N; b++) for (let a = 0; a < P.C; a++) if (g.at(a, b) && !g.at(a, b + 1)) { x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(ox + a * P.CW, oy + P.Y0 + (b + 1) * P.CH, P.CW, 4); }
    for (let b = 0; b < P.N; b++) for (let a = 0; a < P.C; a++) if (g.at(a, b)) rock(a, b);
    g.kes.forEach(kes);
    // 返す先の点線。結晶にじかに当たる向きは赤い
    if (live && !demo || mode === "title") { const s = g.balls.find((q) => q.on != null); let q = null; for (const e of g.balls) { const l = e.on == null && g.land(e); if (l && (!q || l.t < q.t)) q = l; } const off = s ? s.on : q ? q.x - g.bar.x : 99; if (s || (q && q.t < 1.1 && Math.abs(off) < g.bar.w / 2 + 3)) { const r = g.look(g.bar.x + off, off), c = r.got === "kes" ? (g.nuno > 0 ? "#8fe0ff" : "#ff5a4a") : "#ffe9a8"; r.pts.forEach(([a, b], i) => { if ((i + Math.floor(tm * 12)) % 2) R(c, ox + a - 1, oy + b - 1, 2, 2); }); if (r.got === "kes" && g.nuno <= 0) { const [a, b] = r.pts[r.pts.length - 1]; R(c, ox + a - 4, oy + b - 1, 9, 2); R(c, ox + a - 1, oy + b - 4, 2, 9); } } }
    g.goods.forEach((o) => icon(o.k, ox + Math.round(o.x), oy + Math.round(o.y)));
    // 板: 木に、真鍮の帯。強く返すときは持ち上がる
    { const b = g.bar, X = Math.round(ox + b.x - b.w / 2), w = Math.round(b.w), s = g.swing > 0 ? 3 : 0, Y = oy + P.BY - s; R("rgba(0,0,0,.35)", X + 1, oy + P.BY + 8, w - 2, 3); R("#2a1610", X, Y, w, 9); R("#a86a38", X + 1, Y + 1, w - 2, 7); R("#d89a58", X + 1, Y + 1, w - 2, 2); R("#7a4624", X + 1, Y + 6, w - 2, 2); for (const u of [3, w - 9]) { R("#f0d070", X + u, Y, 6, 9); R("#fff4c0", X + u + 1, Y + 1, 2, 7); R("#a07828", X + u + 5, Y, 1, 9); } if (s) R("#ffe08a", X + 1, Y - 1, w - 2, 1); }
    for (const q of g.balls) { const hot = q.on == null && q.sharp, pw = q.pow > 0; (q.tail || []).forEach(([a, b], i) => { x.globalAlpha = i / 16; R(pw ? "#ffd84a" : hot ? "#ff8a4a" : "#bfe4ff", ox + a - 2, oy + b - 2, 4, 4); }); x.globalAlpha = 1; const X = Math.round(ox + q.x), Y = Math.round(oy + q.y), c = pw ? ["#8a4a10", "#ffd84a", "#ffffff"] : hot ? ["#6a1c10", "#ff7a3a", "#ffe0b0"] : ["#24304c", "#a8bcd4", "#ffffff"]; R(c[0], X - 3, Y - 4, 6, 8); R(c[0], X - 4, Y - 3, 8, 6); R(c[1], X - 3, Y - 3, 6, 6); R(c[2], X - 2, Y - 2, 2, 2); if (pw) R("#fff4c0", X - 1, Y - 6 - Math.floor(tm * 20) % 2, 2, 2); }
    for (const f of fx) if (f.k === "bit") R(f.c, f.x, f.y, f.z, f.z);
    for (const f of fx) if (f.k === "n") { const s = String(f.n), w = glyph(s, "#ffffff", 16).width / 2; text(s, Math.max(ox + w + 2, Math.min(ox + P.W - w - 2, f.x)), f.y - 18 - f.t * 12, f.c); }
    x.restore(); x.restore();
    // 上の帯: 点、残りの玉、結晶の傷、いちばん
    R("#141018", 0, 0, W, TOP); text(String(g.score).padStart(5, "0"), 5, 2, "#ffffff", "left"); text(String(Math.max(hi, demo ? 0 : g.score)).padStart(5, "0"), W - 5, 2, "#8fe0ff", "right");
    for (let i = 0; i < P.LIVES - g.lost - (g.over ? 0 : 1); i++) { R("#a8bcd4", 60 + i * 10, 8, 6, 6); R("#ffffff", 61 + i * 10, 9, 2, 2); }
    text("傷", 92, 2, "#ffffff", "left"); g.kes.forEach((k, j) => { for (let i = 0; i < P.CRACK; i++) { const X = 112 + i * 8, Y = g.kes.length > 1 ? 4 + j * 9 : 7, h = g.kes.length > 1 ? 7 : 9; R("#5a6a88", X, Y, 6, h); R(k.free ? "#ffe08a" : i < k.hurt.length ? "#ff5a4a" : "#1e2438", X + 1, Y + 1, 4, h - 2); } });
    const band = (a, h) => { R("rgba(16,12,28,.8)", 0, a, W, h); R("#8fe0ff", 0, a, W, 1); R("#8fe0ff", 0, a + h - 1, W, 1); };
    if (mode === "title") { band(196, 112); x.drawImage(art, 0, 0, 240, 76, Math.round((W - 240) / 2), 202, 240, 76); if (Math.floor(tm * 1.6) % 3) text(touch() ? "おすと はじまる" : "Z で はじまる", W / 2, 282); }
    else if (mode === "over" && g.overT > 0.8) { band(106, 112); x.drawImage(art, 0, 76, 240, 48, Math.round((W - 240) / 2), 114, 240, 48); text(`${g.wave}本め  ${g.score}てん`, W / 2, 166); if (g.overT > 1.6 && Math.floor(tm * 1.6) % 3) text("もういちど?", W / 2, 192, "#ffe08a"); }
    else if (paused) { band(222, 82); text("とまっている", W / 2, 229, "#8fe0ff"); text(touch() ? "おすと つづける" : "Z で つづける", W / 2, 254); text(touch() ? "B で やめる" : "X で やめる", W / 2, 278, "#ffb0a0"); }
    else if (g.st === "crack") { band(224, 32); text("割れてしまった", W / 2, 231, "#ff8a7a"); }
    else if (g.st === "clear" && g.t > 0.6) { band(196, 32); text(g.kes.every((k) => !k.hurt.length) ? "無傷で 出荷!" : "出荷!", W / 2, 203, "#ffe08a"); }
    else if (!demo && g.wave === 1 && !g.lost && g.score === 0 && g.balls[0] && g.balls[0].on != null) { band(218, 88); text("岩を くずして 結晶を 掘り出す", W / 2, 222, "#ffe08a", "center", 14); text("板から じかに当てると 傷がつく", W / 2, 240, "#ff8a7a", "center", 14); text("受ける時に うつと 岩を打ちぬく", W / 2, 258, "#ffffff", "center", 14); if (Math.floor(tm * 2) % 3) text(touch() ? "「うつ」で はじめ" : "Z で はじめ", W / 2, 282, "#8fe0ff"); }
    else if (g.st === "ready" && !demo) { band(224, 32); text(`${g.wave}本め`, W / 2, 231, "#ffe08a"); }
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
  Promise.all([art.decode(), document.fonts.load("16px DotGothic16", "結晶").catch(() => {})]).then(() => { build(); fit(); requestAnimationFrame(loop); tell("ready"); });
})();
