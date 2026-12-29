// きこりまっしぐら(番外、todo 437、D1112): 絵、音、操作。動きと決まりは core.js。
// 本編のゲームセンターの台の中で開くとき(field/app/arcade.js)は ?in=1&vol=本編の音量(0〜5)
(function () {
  "use strict";
  const P = self.KK, TOP = 22, W = P.W, H = 280, BASE = 222, $ = (id) => document.getElementById(id), cv = $("c"), x = cv.getContext("2d");
  const Q = new URLSearchParams(location.search), IN = Q.has("in") && parent !== self, tell = (m) => { if (IN) parent.postMessage({ bogiArcade: m }, "*"); };
  const KEY = "bogi-kikori-1"; let hi = 0, snd = !(IN && Q.get("vol") === "0");
  try { hi = +localStorage.getItem(KEY) || 0; } catch (e) {}
  const R = (c, a, b, w, h, q = x) => { q.fillStyle = c; q.fillRect(Math.round(a), Math.round(b), w, h); };
  const art = new Image(); art.src = "art.png";
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };


  // ── 南極の五つの区: 浜、農園、用水路、棚田、吹雪。白夜なので太陽は描かず、欠けて輪をまとった白い月だけ ──
  const AREA = [
    { n: "浜", sky: ["#6f9fd0", "#86b2da", "#9ec4e2", "#b8d6ea", "#d2e6f0", "#e8f2f4"], far: ["#a8c4de", "#dcebf4"], back: "#4d7d8c", sea: true },
    { n: "農園", sky: ["#5a9cb8", "#74b0c0", "#90c4c8", "#aed6d0", "#cce6d8", "#e6f2e0"], far: ["#8cbcc0", "#cfe6e0"], back: "#2f6a5c" },
    { n: "用水路", sky: ["#4c78b0", "#6490c0", "#80a8ce", "#a0c0da", "#c0d8e6", "#dceaf0"], far: ["#88a8cc", "#c6d8ea"], back: "#34607c" },
    { n: "棚田", sky: ["#7c78b4", "#9a8cc0", "#b8a2c8", "#d4bace", "#ead2d4", "#f8e8dc"], far: ["#a89cc8", "#dcd0e6"], back: "#4c5a80" },
    { n: "吹雪", sky: ["#8c9cb0", "#9cacbe", "#acbaca", "#bcc8d6", "#ccd6e0", "#dce4ea"], far: ["#a8b6c6", "#c8d2de"], back: "#7c90a4" },
  ];
  const noise = (i) => { const n = Math.sin(i * 127.1 + 11.7) * 43758.5453; return n - Math.floor(n); }, sky = [], hill = [], wood = [], front = [];
  const WT = 640; // 林の 1 枚の幅。くり返す
  const wrap = (q, f) => { for (const o of [-WT, 0, WT]) { q.save(); q.translate(o, 0); f(); q.restore(); } };
  // ヤシ(またはバナナ): 節のある幹と、たれた葉。葉の上に雪
  function palm(q, a, b, h, L, s, dark) {
    const T = dark ? ["#23485a", "#2c5868", "#2c5868"] : ["#5a3a2c", "#8c6444", "#b48c60"], F = dark ? ["#1c4650", "#25585c", "#8fb0c4"] : ["#17442f", "#2f7a3c", "#f6fbff"], bend = (noise(s) - 0.5) * 22; let px = a;
    for (let i = 0; i < h; i++) { const u = i / h; px = a + bend * u * u; const w = 6 - Math.round(u * 2); R(T[0], px - 1, b - i, w + 2, 1, q); R(T[1], px, b - i, w, 1, q); R(T[2], px, b - i, 2, 1, q); if (i % 5 === 0) R(T[0], px, b - i, w, 1, q); }
    const cx = px + 2, cy = b - h;
    if (!dark && noise(s + 3) > 0.35) for (let i = 0; i < 9; i++) { const u = cx + 3 + (i % 3) * 3, w = cy + 7 + Math.floor(i / 3) * 5; R("#4a5a1c", u - 1, w - 1, 4, 7, q); R(i % 2 ? "#e0cc3c" : "#b8c43c", u, w, 2, 5, q); } // バナナの房
    const A = [-3.0, -0.14, -2.62, -0.52, -2.15, -1.0, -1.58]; A.forEach((an, k) => { const l = L * (0.82 + noise(s + k * 7) * 0.3), dx = Math.cos(an), dy = Math.sin(an);
      for (let i = 0; i <= l; i++) { const u = i / l, X = Math.round(cx + dx * i), Y = Math.round(cy + dy * i * 0.75 + u * u * l * 0.62), w = Math.max(1, Math.round(6 * Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI))); R(F[0], X, Y, 1, w + 2 + (i % 3 === 0 ? 2 : 0), q); R(F[1], X, Y, 1, Math.max(1, w - 1), q); if (!dark && i % 3 === 1) R("#58a850", X, Y + 1, 1, Math.max(1, w - 2), q); if (u > 0.08 && noise(s * 3 + i * 0.31 + k) > 0.16) R(F[2], X, Y - 1, 1, dark ? 1 : 2 + (noise(i + k * 9) > 0.5 ? 1 : 0), q); } });
  }
  // 丸い木(マンゴー): 葉のかたまりに、雪のぼうし
  function tree(q, a, b, r, s, dark) {
    const F = dark ? ["#1c4650", "#25585c", "#2c6464", "#8fb0c4"] : ["#15402c", "#286c38", "#4c9844", "#f8fcff"], cy = b - r - 12; if (!dark) { R("#3c2420", a - 5, b - 16, 10, 16, q); R("#7a4c36", a - 3, b - 16, 5, 16, q); R("#a87050", a - 3, b - 16, 2, 16, q); } else R(F[0], a - 3, b - 16, 6, 16, q);
    for (let y = -r; y <= r * 0.72; y++) { const e = Math.sqrt(Math.max(0, 1 - (y / r) * (y / r))) * r * 1.35, w = Math.round(e + noise(Math.floor(y / 3) + s) * 5); R(F[0], a - w, cy + y, w * 2, 1, q); for (let u = -w + 2; u < w - 2; u++) { const n = noise(Math.floor((u + (y % 4)) / 3) * 13.7 + Math.floor(y / 3) * 5.1 + s); if (n > 0.38) R(n > 0.74 && y < r * 0.3 ? F[2] : F[1], a + u, cy + y, 1, 1, q); } }
    for (let u = -Math.round(r * 1.25); u < r * 1.25; u++) { const top = -Math.sqrt(Math.max(0, 1 - Math.pow(u / (r * 1.38), 2))) * r, t = Math.round(5 + noise(Math.floor(u / 5) + s) * 9 * (1 - Math.abs(u) / (r * 1.4))); R(F[3], a + u, cy + top - 2, 1, dark ? 2 : t, q); if (!dark) R("#c4d8f0", a + u, cy + top - 2 + t, 1, 2, q); }
    if (!dark) for (let i = 0; i < 7; i++) { const u = a - r + 4 + i * (r * 2 - 8) / 6, y = cy + r * 0.45 + (i % 3) * 4; R("#2a1c1c", u - 1, y - 3, 6, 9, q); R("#ff9a2a", u, y, 4, 5, q); R("#ffcf4a", u, y, 2, 2, q); }
  }
  function bush(q, a, b, r, s) { for (let u = -r; u < r; u++) { const h = Math.round(Math.sqrt(1 - (u / r) * (u / r)) * r * 0.7 + noise(Math.floor(u / 3) + s) * 5); R("#15402c", a + u, b - h, 1, h, q); if (u % 3) R("#2f7a3c", a + u, b - h + 3, 1, Math.max(0, h - 6 - (u & 3)), q); R("#f6fbff", a + u, b - h - 1, 1, 3 + (noise(u + s) > 0.5 ? 2 : 0), q); } if (noise(s) > 0.5) { R("#e0403c", a - 2, b - r * 0.5, 4, 3, q); R("#ff8a6a", a - 1, b - r * 0.5 - 2, 2, 2, q); } }
  function build() {
    AREA.forEach((C, n) => {
      const c = canvas(W, H), q = c.getContext("2d"), h = 29; C.sky.forEach((k, i) => { const y = TOP + i * h; R(k, 0, y, W, i === 5 ? H : h + 1, q); if (i) for (let j = 0; j < 6; j++) for (let a = 0; a < W; a++) if ((a + j * 2) % (j + 2) === 0) R(C.sky[i - 1], a, y + j, 1, 1, q); });
      if (n !== 4) { const mx = 206, my = TOP + 40, r = 13; for (let b = -r; b <= r; b++) { const w = Math.round(Math.sqrt(r * r - b * b)); for (let a = -w; a < w; a++) { if (a - b * 0.7 > 9 + noise(Math.floor(b / 2)) * 4) continue; R(noise(Math.floor((a + 20) / 4) + Math.floor((b + 20) / 3) * 9) > 0.74 ? "#d4e0ee" : "#f8fbfe", mx + a, my + b, 1, 1, q); } } for (let i = 0; i < 150; i++) { const t = i / 150 * 6.283, a = Math.cos(t) * 27, b = Math.sin(t) * 6; if (b < 0 && Math.abs(a) < 13) continue; const u = a * 0.94 - b * 0.34, w = b * 0.94 + a * 0.34; R(i % 7 ? "#eef4fa" : C.sky[1], mx + u, my + w, i % 3 ? 1 : 2, 1, q); } for (const [a, b] of [[12, -8], [15, -13], [18, -6], [9, -13]]) R("#f4f8fc", mx + a, my + b, 2, 2, q); } // 欠けて輪をまとった月
      sky.push(c);
      const m = canvas(WT, 130), z = m.getContext("2d"); // 遠い雪山
      const pk = [[60, 80, 54], [150, 60, 38], [240, 96, 66], [350, 70, 44], [440, 90, 58], [550, 84, 48]]; wrap(z, () => { for (const [a, w, t] of pk) for (let u = -w; u < w; u++) { const y = Math.round(t * (1 - Math.abs(u) / w) + noise(Math.floor(u / 4) + a) * 5); if (y > 0) { R(C.far[0], a + u, 130 - y, 1, y, z); if (u < Math.sin(y * 0.4) * 4) R(C.far[1], a + u, 130 - y, 1, Math.min(y, Math.round(8 + y * 0.55 + noise(u + a) * 6)), z); } } }); hill.push(m);
      const f = canvas(WT, 170), e = f.getContext("2d"); // 林
      if (C.sea) { R("#2f6aa0", 0, 118, WT, 52, e); R("#23507e", 0, 140, WT, 30, e); for (let i = 0; i < 90; i++) R(i % 3 ? "#4a88b8" : "#cfe6f4", noise(i) * WT, 119 + noise(i + 99) * 34, 5 + noise(i + 7) * 14, 1, e); wrap(e, () => { for (let i = 0; i < 9; i++) { const a = 30 + i * 72, w = 10 + noise(i) * 18, t = 5 + noise(i + 4) * 9, b = 126 + noise(i + 8) * 14; for (let u = -w; u < w; u++) { const k = Math.round(t * (1 - Math.pow(Math.abs(u) / w, 2)) + noise(Math.floor(u / 4) + i) * 4); R("#a8cce4", a + u, b - k * 0.5, 1, k * 0.7 + 2, e); R("#f4faff", a + u, b - k, 1, k * 0.7 + 1, e); } } for (const [a, h] of [[110, 74], [128, 58], [392, 80], [420, 60]]) palm(e, a, 172, h, 34, a, false); for (let i = 0; i < 4; i++) bush(e, 90 + i * 160, 172, 18 + i * 2, i + 3); }); }
      else { wrap(e, () => { for (let i = 0; i < 16; i++) i % 3 ? palm(e, i * 40 + 12, 172, 84 + noise(i + n * 9) * 30, 34, i + n * 20, true) : tree(e, i * 40 + 10, 172, 30, i + n * 5, true); });
        wrap(e, () => { const N = n === 1 ? 10 : 7; for (let i = 0; i < N; i++) { const a = i * WT / N + 24 + noise(i + n) * 20; (n === 1 ? i % 5 === 4 : i % 2) ? tree(e, a, 170, 24 + noise(i) * 7, i + n * 7, false) : palm(e, a, 172, 62 + noise(i + n * 3) * 26, 32, i + n * 31, false); } });
        wrap(e, () => { for (let i = 0; i < 11; i++) bush(e, i * 58 + 20, 172, 14 + noise(i + n) * 9, i + n * 3); });
        if (n === 3) { const t = canvas(WT, 170), k = t.getContext("2d"); wrap(k, () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const a = i * 160 + j * 50, y = 96 + j * 24; R("#eef4fc", a, y, 110, 6, k); R("#4a3c40", a, y + 5, 110, 14, k); for (let u = 0; u < 110; u += 8) for (let w = 0; w < 2; w++) R(noise(u + w * 7 + j) > 0.5 ? "#8c7468" : "#73605a", a + u + w * 3, y + 6 + w * 6, 7, 5, k); } }); const o = canvas(WT, 170), r = o.getContext("2d"); r.drawImage(t, 0, 0); r.globalAlpha = 1; e.globalCompositeOperation = "destination-over"; e.drawImage(o, 0, 0); e.globalCompositeOperation = "source-over"; e.drawImage(t, 0, 24, 300, 60, 40, 74, 300, 60); } }
      e.globalCompositeOperation = "source-atop"; x.globalAlpha = 1; e.globalAlpha = n === 4 ? 0.62 : C.sea ? 0.22 : 0.42; R(n === 4 ? "#bccede" : C.sky[2], 0, 0, WT, 170, e); // 空気の色をかぶせて、手前の取る物・よける物と見分ける
      wood.push(f);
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
  const bell = (f, t, l, v) => { tone(f, f, t, l, v); tone(f * 2.76, f * 2.76, t, l * 0.5, v * 0.45); tone(f * 5.4, f * 5.4, t, l * 0.2, v * 0.25); }; // 風鈴
  const SE = {
    go: () => tone(330, 880, 0, 0.2, 0.2, "square"), pre: () => bell(1568, 0, 0.12, 0.09), cue: (e) => { bell(2093, 0, e.long ? 0.9 : 0.3, 0.26); if (e.long) bell(2637, 0.09, 0.8, 0.18); },
    jump: () => tone(300, 760, 0, 0.16, 0.13, "square"), land: () => tone(150, 80, 0, 0.06, 0.14), eat: (e) => { tone(700, 1100, 0, 0.06, 0.1, "square"); if (e.big) [784, 988, 1319].forEach((f, i) => tone(f, f, 0.06 + i * 0.05, 0.12, 0.13, "square")); },
    mul: (e) => [0, 4, 7].forEach((k, i) => { const f = 523 * Math.pow(2, (k + (e.n - 2) * 2) / 12); tone(f, f, i * 0.05, 0.14, 0.12, "square"); }), trip: () => { tone(1300, 500, 0, 0.12, 0.2, "sawtooth"); tone(900, 300, 0.1, 0.18, 0.18, "sawtooth"); tone(120, 50, 0, 0.2, 0.3); },
    warn: () => [0, 0.2].forEach((t) => tone(220, 130, t, 0.16, 0.2, "sawtooth")), fall: (e) => (e.how === "wari" ? tone(900, 90, 0, 0.8, 0.2, "square") : [330, 262, 196, 131].forEach((f, i) => tone(f, f * 0.94, i * 0.16, 0.2, 0.18, "square"))), sec: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, f, i * 0.09, 0.22, 0.13, "square")), over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.98, i * 0.28, 0.5, 0.16)),
  };
  // 節(このゲームのための、せわしない曲)。合図の高い音とぶつからないよう、低い所で鳴らす
  const SONG = [[392, 392, 0, 440, 0, 392, 330, 0, 392, 392, 0, 494, 0, 440, 392, 0, 349, 349, 0, 392, 0, 349, 294, 0, 330, 0, 294, 0, 262, 0, 294, 330], [131, 0, 196, 0, 165, 0, 196, 0, 131, 0, 196, 0, 165, 0, 196, 0, 147, 0, 220, 0, 175, 0, 220, 0, 131, 0, 196, 0, 123, 0, 196, 0]];
  let beat = 0, bt = 0;
  function song(dt) { if (demo || g.st !== "run") return; bt -= dt; if (bt > 0) return; bt = 13.5 / g.speed(); const a = SONG[0][beat % 32], b = SONG[1][beat % 32]; if (a) tone(a, a, 0, 0.1, 0.045, "square"); if (b) tone(b, b, 0, 0.1, 0.09); if (beat % 2 && !g.air) tone(95, 60, 0, 0.03, 0.06); beat++; }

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
  // 指: 画面でも下の大きなボタンでも、押すと跳ぶ、長く押すと高く跳ぶ
  const touch = () => document.body.classList.contains("touch"), hit = $("hit");
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !touch()) { document.body.classList.add("touch"); fit(); } }, true);
  if (matchMedia("(pointer:coarse)").matches) document.body.classList.add("touch");
  for (const el of [hit, cv]) { el.addEventListener("pointerdown", (e) => { e.preventDefault(); if (press()) return; hold.add(e.pointerId); hit.classList.add("on"); try { el.setPointerCapture(e.pointerId); } catch (_) {} }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(n, (e) => { hold.delete(e.pointerId); hit.classList.toggle("on", hold.size > 0); }); }
  addEventListener("blur", () => { hold.clear(); pause(true); }); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); }); addEventListener("contextmenu", (e) => e.preventDefault());


  const X = (a) => a - g.x, Y = (h) => BASE - h;
  const bits = (a, b, n, c, w, up = 60) => { for (let i = 0; i < n; i++) { const r = noise(i + tm * 91) * 6.28, s = w * (0.3 + noise(i * 3 + tm * 17)); fx.push({ k: "bit", x: a, y: b, u: Math.cos(r) * s, v: Math.sin(r) * s * 0.6 + up * (0.4 + noise(i * 7 + tm)), c: c[i % c.length], z: 1 + i % 3, t: 0, l: 0.35 + (i % 5) * 0.08 }); } };
  const bird = { x: 24, y: 70, ring: 0, long: false, pre: 0 }; // ちりん(画面の点で持つ)
  function step(dt) {
    g.step(dt, demo ? P.bot(g, 0.93) : { a: hold.size > 0 }); if (demo && g.over && g.overT > 2) g = P.create();
    wait = Math.max(0, wait - dt); shake = Math.max(0, shake - dt); song(dt); const f = g.foot(), mute = g.hz.find((z) => !z.done && z.x > f); bird.ring = Math.max(0, bird.ring - dt); bird.pre = Math.max(0, bird.pre - dt);
    { const u = mute && mute.mute && !g.over ? -26 : 26 + Math.sin(tm * 1.7) * 5, w = 74 + g.y * 0.6 + Math.sin(tm * 2.6) * 4; bird.x += (u - bird.x) * Math.min(1, dt * 5); bird.y += (w - bird.y) * Math.min(1, dt * 6); }
    for (const e of g.ev) {
      if (SE[e.k]) SE[e.k](e);
      if (e.k === "pre") { bird.pre = 0.3; bird.long = e.long; } if (e.k === "cue") { bird.ring = 0.6; bird.long = e.long; }
      if (e.k === "jump") { bits(e.x - 6, e.y + 1, 5, ["#ffffff", "#c4d8f0"], 40, 30); if (e.ok) fx.push({ k: "n", x: f, y: g.y + 64, n: g.combo > 1 ? `ちりん ${g.combo}` : "ちりん", c: "#ffe08a", t: 0, l: 0.6 }); } if (e.k === "land") bits(e.x, e.y + 1, 8, ["#ffffff", "#dce8f6"], 60, 34);
      if (e.k === "eat") { bits(e.x, e.y, e.big ? 12 : 4, ["#ff9a2a", "#ffcf4a"], 60); if (e.big) fx.push({ k: "n", x: f, y: g.y + 50, n: e.n, c: "#ffcf4a", t: 0, l: 0.8 }); }
      if (e.k === "mul") fx.push({ k: "n", x: f + 30, y: g.y + 30, n: "×" + e.n, c: "#ffffff", t: 0, l: 0.8 }); if (e.k === "trip") { shake = 0.25; bits(e.x + 6, e.y + 12, 16, ["#ffffff", "#ffe08a", "#f9c0e3"], 110, 90); }
      if (e.k === "fall") { shake = 0.3; if (e.how === "wari") bits(e.x, -20, 20, ["#cfe6f4", "#4a88b8"], 80, 150); } if (e.k === "sec") fx.push({ k: "sec", n: AREA[g.sec % 5].n, t: 0, l: 2, x: 0, y: 0 });
      if (e.k === "over" && !demo) { mode = "over"; g.score = Math.floor(g.score); if (g.score > hi) { hi = g.score; try { localStorage.setItem(KEY, hi); } catch (_) {} } label(); }
    }
    if (g.st === "run" && !g.air && Math.random() < dt * 22) bits(f - 10, g.y + 1, 1, ["#ffffff"], 26, 26);
    for (const e of fx) { e.t += dt; if (e.k === "bit") { e.x += e.u * dt; e.y += e.v * dt; e.v -= 260 * dt; } if (e.k === "n") e.x += g.speed() * dt * (g.st === "run" ? 1 : 0); } fx = fx.filter((e) => e.t < e.l);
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
  const spr = (a, b, w, h, X0, Y0) => x.drawImage(art, a, b, w, h, Math.round(X0), Math.round(Y0), w, h);
  const ROCK = [[5, 5], [3, 8], [2, 10], [1, 12], [0, 13], [0, 14], [0, 14], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15]];
  const DRAW = {
    iwa(a, b) { ROCK.forEach(([o, w], i) => { R("#2c2830", a - 1 + o, b - 13 + i, w, 1); if (w > 2) { R("#6c6874", a + o, b - 13 + i, w - 2, 1); R("#8f8b98", a + o + 1, b - 13 + i, Math.max(1, w * 0.4), 1); } }); R("#ffffff", a + 3, b - 14, 7, 3); R("#ffffff", a + 1, b - 12, 11, 2); R("#c4d8f0", a + 2, b - 10, 8, 1); R("#4a4652", a + 7, b - 7, 1, 5); },
    iwa2(a, b) { DRAW.iwa(a, b); DRAW.iwa(a + 18, b); DRAW.iwa(a + 9, b + 1); },
    maruta(a, b) { R("#241618", a - 1, b - 12, 18, 12); R("#7a4c34", a + 4, b - 11, 12, 10); R("#96643e", a + 5, b - 10, 11, 3); R("#5a3628", a + 6, b - 4, 10, 2); R("#d8ac74", a, b - 11, 5, 10); R("#a87848", a + 1, b - 9, 3, 6); R("#d8ac74", a + 2, b - 7, 1, 2); R("#ffffff", a + 1, b - 14, 15, 3); R("#ffffff", a + 6, b - 12, 7, 2); },
    kabu(a, b) { R("#241618", a - 1, b - 23, 16, 23); R("#6a4232", a, b - 22, 14, 22); R("#8a5a3e", a + 2, b - 20, 4, 19); R("#4a2c24", a + 9, b - 18, 1, 15); R("#4a2c24", a + 5, b - 12, 1, 9); R("#241618", a - 3, b - 4, 20, 4); R("#6a4232", a - 2, b - 3, 18, 3); R("#ffffff", a - 1, b - 25, 16, 5); R("#ffffff", a + 1, b - 26, 11, 2); R("#ffffff", a + 3, b - 20, 5, 2); R("#c4d8f0", a, b - 20, 3, 1); },
    pen(a, b, z) { spr(z.hit || Math.floor(tm * 7) % 2 ? 16 : 32, 44, 12, 14, a, b - 14 - (z.hit ? Math.abs(Math.sin(tm * 18)) * 9 : 0)); },
  };
  function ground() {
    const n = g.sec % 5; for (const s of g.seg) {
      const a = Math.max(-2, Math.round(X(s.a))), e = Math.min(W + 2, Math.round(X(s.b))), t = Y(s.h); if (e <= a) continue; const w = e - a; R(n === 2 ? "#3c4c66" : "#4a3638", a, t, w, H - t); // 土
      const C = n === 2 ? ["#54688a", "#6c84a8"] : n === 3 ? ["#73605a", "#8c7468"] : ["#5e4644", "#785a50"]; // 土の中の石。棚田は石垣
      for (let j = 0; j < 7; j++) for (let i = Math.floor((g.x + a) / 16) - 1; i <= (g.x + e) / 16; i++) { const r = noise(i * 7.3 + j * 31.1); if (n !== 3 && r > 0.42) continue; const u = X(i * 16 + (j % 2) * 8), l = Math.max(a, u + 1), m = Math.min(e, u + (n === 3 ? 15 : 6 + r * 18)); if (m > l) { R(C[0], l, t + 13 + j * 9, Math.round(m - l), n === 3 ? 8 : 5); R(C[1], l, t + 13 + j * 9, Math.round(m - l), 2); } }
      R("#f4f9ff", a, t, w, 7); R("#ffffff", a, t, w, 2); for (let i = 0; i < w; i += 2) { const k = noise(Math.floor((g.x + a + i) / 6)); const d = Math.round(3 + k * 6); R("#f4f9ff", a + i, t + 6, 2, d); R("#b8cee8", a + i, t + 6 + d, 2, 2); } for (let i = Math.floor((g.x + a) / 37); i < (g.x + e) / 37; i++) { const u = X(i * 37 + noise(i) * 20); if (u > a && u < e - 9) R("#d6e4f4", u, t + 4, 9, 1); }
      if (X(s.a) > -4) { R("#2a2028", a - 1, t + 3, 2, H - t); R("#ffffff", a - 2, t - 1, 5, 6); } if (X(s.b) < W + 4) { const nx = g.ground(s.b + 1); if (nx == null || nx < s.h) { R("#2a2028", e - 1, t + 3, 2, H - t); R("#ffffff", e - 3, t - 1, 5, 6); } }
    }
    for (const z of g.hz) if (z.k.startsWith("wari")) { const a = Math.round(X(z.x)), y = Y(z.h) + 34; x.globalCompositeOperation = "source-over"; R("#1c3a60", a + 1, Y(z.h) + 8, z.w - 2, H); R("#16304f", a + 1, Y(z.h) + 8, z.w - 2, 12); R("#2f6aa0", a + 1, y, z.w - 2, H - y); for (let i = 0; i < 4; i++) R(i % 2 ? "#cfe6f4" : "#4a88b8", a + 3 + ((i * 13 + tm * 9) % Math.max(4, z.w - 14)), y + 1 + i * 5, 8, 1); }
  }
  function pig() {
    const a = P.CX, b = Y(g.y); if (g.over && g.y <= -60) return; if (g.safe > 0 && g.safe < 0.6 && Math.floor(tm * 20) % 2) return; if (g.y < -40) return;
    if (!g.air && g.st !== "fall") { x.globalAlpha = 0.25; R("#2a3a60", a - 13, b + 1, 26, 2); x.globalAlpha = 1; }
    if (g.trip > 0 || g.st === "fall") { const r = g.st === "fall" ? (g.y < g.floor - 4 ? Math.floor(g.t * 14) : 1) : Math.floor((0.55 - g.trip) * 15); x.save(); x.translate(a, Math.round(b - 18)); x.rotate((r % 4) * Math.PI / 2); x.drawImage(art, 180, 0, 36, 40, -18, -20, 36, 40); x.restore(); return; }
    spr((g.air ? 4 : g.st === "ready" ? Math.floor(tm * 9) % 4 : Math.floor(g.x / 13) % 4) * 36, 0, 36, 40, a - 18, b - 39);
  }
  function chirin() {
    const a = Math.round(bird.x), b = Math.round(TOP + bird.y), sw = bird.ring > 0 ? Math.sin(tm * 46) * 3 : Math.sin(tm * 3.2) * 1.4; for (let i = 0; i < 44; i += 2) x.drawImage(art, 220, i, 12, 2, a - 6 + Math.round(sw * i / 44), b - 14 + i, 12, 2);
    const ring = (r, c) => { for (let i = 0; i < 40; i++) { const t = i / 40 * 6.283; R(c, a + Math.cos(t) * r, b + 8 + Math.sin(t) * r, 2, 2); } };
    if (bird.pre > 0) ring(8 + bird.pre * 70, "#ffffff"); // 予告: 輪がちぢんで、合った時に跳ぶ
    if (bird.ring > 0.2) { const u = (0.6 - bird.ring) * 90; ring(10 + u, "#ffe08a"); if (bird.long) ring(16 + u, "#ff9a5a"); text(bird.long ? "ちりーん" : "ちりん", Math.max(a + 4, bird.long ? 34 : 28), b - 34, bird.long ? "#ffb070" : "#ffe08a"); }
  }
  function draw() {
    x.imageSmoothingEnabled = false; const n = g.sec % 5; x.save(); if (shake > 0) x.translate(Math.floor(tm * 60) % 2 ? 2 : -2, Math.floor(tm * 47) % 2);
    const lay = (m, k, y) => { const o = Math.round(g.x * k) % WT; for (const s of [0, WT]) if (s - o < W) x.drawImage(m, s - o, y); };
    x.drawImage(sky[n], 0, 0); lay(hill[n], 0.08, BASE - 184); lay(wood[n], 0.38, BASE - 166); ground();
    for (const z of g.hz) if (DRAW[z.k]) { const a = Math.round(X(z.x)); if (a > -50 && a < W + 20) DRAW[z.k](a, Y(z.h) + 1, z); }
    for (const m of g.mango) if (!m.got) { const a = X(m.x), b = Y(m.y) + Math.round(Math.sin(tm * 4 + m.x * 0.05)); if (a < W + 20) m.big ? spr(48, 44, 22, 22, a - 11, b - 14) : spr(0, 44, 11, 11, a - 5, b - 8); }
    pig(); for (const f of fx) if (f.k === "bit") R(f.c, X(f.x), Y(f.y), f.z, f.z);
    const N = n === 4 ? 110 : 26; for (let i = 0; i < N; i++) { const s = 0.5 + noise(i) * 1.1, a = ((noise(i + 60) * 300 - g.x * s * (n === 4 ? 1.5 : 0.5) - tm * 20) % 300 + 300) % 300 - 14, b = TOP + ((noise(i + 30) * 260 + tm * (24 + s * 26)) % (H - TOP)); R("#ffffff", a, b, n === 4 ? 4 + (i % 3) * 3 : s > 1.2 ? 2 : 1, s > 1.2 ? 2 : 1); }
    if (n === 4) { const u = Math.min(1, (g.x % P.SEC) / 300, (P.SEC - g.x % P.SEC) / 200); for (let a = 0; a < W; a += 2) { const d = Math.max(0, (a - P.CX - 40) / 70); x.globalAlpha = Math.min(0.95, d) * u; R("#dce6f0", a, TOP, 2, H); } x.globalAlpha = 1; } // 吹雪: 先が見えない。ちりんの音だけがたより
    x.restore(); if (g.st !== "fall" && !g.over) chirin();
    for (const f of fx) if (f.k === "n") { if (demo) continue; const w = glyph(String(f.n), "#ffffff", 16).width / 2; text(f.n, Math.max(w + 2, Math.min(W - w - 2, X(f.x))), Math.max(TOP + 2, Y(f.y) - 14 - f.t * 14), f.c); } else if (f.k === "sec" && !demo) text(f.n === "吹雪" ? "吹雪。音をたよりに" : f.n, W / 2, TOP + 22, "#ffffff");
    if (g.belly <= 25 && g.st === "run" && Math.floor(tm * 4) % 2 && !demo) text("おなかが すいた", W / 2, TOP + 6, "#ff8a7a");
    // 上の帯: 点、おなか、倍率、残り、いちばん
    R("#1c1428", 0, 0, W, TOP); text(String(Math.floor(g.score)).padStart(5, "0"), 4, 2, "#ffffff", "left"); text(String(Math.max(hi, demo ? 0 : Math.floor(g.score))).padStart(5, "0"), W - 4, 2, "#8fe0ff", "right");
    x.drawImage(art, 0, 44, 11, 11, 54, 6, 11, 11); R("#f4ecd8", 68, 5, 72, 12); R("#1c1428", 69, 6, 70, 10); { const w = Math.round(g.belly * 0.68), c = g.belly <= 25 ? "#ff5a4a" : g.belly < 55 ? "#ffc040" : "#ff9a2a"; R(c, 70, 7, w, 8); R("rgba(255,255,255,.45)", 70, 7, w, 2); }
    text("×" + g.mul, 146, 2, g.mul > 1 ? "#ffe08a" : "#8a86a0", "left"); for (let i = 0; i < P.LIVES - g.lost - (g.st === "fall" || g.over ? 0 : 1); i++) { const a = 180 + i * 17; R("#e082ac", a, 6, 3, 3); R("#e082ac", a + 9, 6, 3, 3); R("#f9c0e3", a, 8, 12, 9); R("#1c1428", a + 2, 10, 2, 2); R("#1c1428", a + 8, 10, 2, 2); R("#e082ac", a + 4, 12, 4, 3); R("#742b4c", a + 4, 13, 1, 1); R("#742b4c", a + 7, 13, 1, 1); }
    const band = (a, h) => { R("rgba(28,16,40,.76)", 0, a, W, h); R("#ffe08a", 0, a, W, 1); R("#ffe08a", 0, a + h - 1, W, 1); };
    if (mode === "title") { band(42, 128); x.drawImage(art, 0, 68, 256, 92, Math.round((W - 256) / 2), 46, 256, 92); if (Math.floor(tm * 1.6) % 3) text(touch() ? "おすと はじまる" : "Z で はじまる", W / 2, 146); }
    else if (mode === "over" && g.overT > 0.4) { band(62, 126); x.drawImage(art, 0, 160, 256, 48, Math.round((W - 256) / 2), 68, 256, 48); text(`${g.dist()}m 走った  ${g.score}てん`, W / 2, 122); if (g.overT > 1.6 && Math.floor(tm * 1.6) % 3) text("もういちど?", W / 2, 154, "#ffe08a"); }
    else if (paused) { band(92, 82); text("とまっている", W / 2, 99, "#8fe0ff"); text(touch() ? "おすと つづける" : "Z で つづける", W / 2, 124); text(touch() ? "B で やめる" : "X で やめる", W / 2, 148, "#ffb0a0"); }
    else if (!demo && g.lost === 0 && g.x < 330) { band(28, 66); text("きこりは 止まれない", W / 2, 33, "#ffffff", "center", 14); text("ちりんが なったら 跳ぶ", W / 2, 52, "#ffe08a", "center", 14); text("ちりーんは 長く おす", W / 2, 71, "#ffb070", "center", 14); }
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
  self.PDT = { get g() { return g; }, get mode() { return mode; }, get paused() { return paused; }, step, draw, bot(k) { demo = k; }, reset() { g = P.create(); fx = []; } }; // 確かめ用
  label(); fit();
  Promise.all([art.decode(), document.fonts.load("16px DotGothic16", "燃料").catch(() => {})]).then(() => { build(); fit(); requestAnimationFrame(loop); tell("ready"); });
})();
