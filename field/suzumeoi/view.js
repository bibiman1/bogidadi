// すずめおい(番外、todo 437): 絵、音、操作。動きと決まりは core.js。
// 本編のゲームセンターの台の中で開くとき(field/app/arcade.js)は ?in=1&vol=本編の音量(0〜5)
(function () {
  "use strict";
  const S = self.SZ, { W, H, GY, KY } = S, $ = (id) => document.getElementById(id), cv = $("c"), x = cv.getContext("2d");
  const Q = new URLSearchParams(location.search), IN = Q.has("in") && parent !== self, tell = (m) => { if (IN) parent.postMessage({ bogiArcade: m }, "*"); };
  const KEY = "bogi-suzumeoi-1"; let hi = 0, snd = !(IN && Q.get("vol") === "0");
  try { hi = +localStorage.getItem(KEY) || 0; } catch (e) {}
  const R = (c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };

  // ── 絵(外注。docs/record/2026-12-29/suzumeoi/art.py でまとめた。D1097)──
  const art = new Image(), sky = new Image(); art.src = "art.png"; sky.src = "sky.png";
  const UP = 0, DOWN = 1, DIVE = 2, WHITE = 3, LOGO = [0, 100, 188, 43];
  // すずめを 16 の向きに回した絵を、先に作っておく(その場で回すと、ドットがちらつく)
  const turn = [];
  function prepare() {
    for (let f = 0; f < 6; f++) turn.push(Array.from({ length: 16 }, (_, i) => {
      const c = document.createElement("canvas"); c.width = c.height = 44; const q = c.getContext("2d"); q.imageSmoothingEnabled = false;
      q.translate(22, 22); q.rotate(i * Math.PI / 8); q.drawImage(art, f * 32, 0, 32, 32, -16, -16, 32, 32); return c;
    }));
  }
  const spr = (f, a, b, rot = 0) => x.drawImage(turn[f][((Math.round(rot / (Math.PI / 8)) % 16) + 16) % 16], Math.round(a) - 22, Math.round(b) - 22);
  const kaki = (a, b) => x.drawImage(art, 192, 0, 32, 32, Math.round(a) - 16, Math.round(b) - 15, 32, 32);
  const stars = Array.from({ length: 60 }, (_, i) => ({ x: (i * 83 + 17) % W, y: (i * i * 7 + i * 31) % 146, c: ["#f9efd0", "#ffd27a", "#9fd0ff", "#ff9aa8"][i % 4], p: i * 1.7 }));

  // ── 音 ──
  let ac = null, vol = IN ? Math.min(1, (+Q.get("vol") || 3) / 5) : 0.7;
  function wake() { if (!ac) try { ac = new (self.AudioContext || self.webkitAudioContext)(); } catch (e) {} if (ac && ac.state === "suspended") ac.resume(); }
  function tone(f0, f1, t, l, v, type = "triangle") {
    if (!ac || !snd || demo) return; const o = ac.createOscillator(), a = ac.createGain(), s = ac.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), s + l); a.gain.setValueAtTime(v * vol, s); a.gain.exponentialRampToValueAtTime(0.0008, s + l); o.connect(a).connect(ac.destination); o.start(s); o.stop(s + l + 0.02);
  }
  const SE = {
    clap: () => [0, 0.035, 0.08, 0.13, 0.2].forEach((t, i) => { const f = [980, 1240, 900, 1130, 860][i]; tone(f, f * 0.8, t, 0.05, 0.34 - i * 0.05, "square"); tone(f * 2.3, f * 2, t, 0.025, 0.14); }), // 鳴子: 竹がつづけて鳴る
    hit: () => { tone(2600, 3600, 0, 0.05, 0.2); tone(3400, 2500, 0.06, 0.07, 0.2); },
    peel: () => tone(1500, 420, 0.1, 1.1, 0.07),
    grab: () => tone(320, 160, 0, 0.16, 0.3, "square"), drop: () => tone(900, 380, 0.05, 0.5, 0.1),
    catch: () => { tone(660, 660, 0, 0.09, 0.25); tone(990, 990, 0.09, 0.2, 0.25); }, splat: () => tone(140, 60, 0, 0.18, 0.4),
    eat: () => { tone(700, 500, 0, 0.06, 0.12); tone(700, 500, 0.1, 0.06, 0.12); }, bump: () => tone(240, 90, 0, 0.25, 0.3, "square"),
    wave: () => [523, 659, 784].forEach((f, i) => tone(f, f, i * 0.09, 0.14, 0.18)), clear: () => [784, 659, 784, 1047].forEach((f, i) => tone(f, f, i * 0.11, 0.16, 0.2)),
    over: () => [392, 330, 294, 220].forEach((f, i) => tone(f, f * 0.98, i * 0.26, 0.4, 0.22)),
  };

  // ── 進行: title(デモが流れる)→ play → over ──
  let g = S.create(), mode = "title", demo = true, paused = false, fx = [], tm = 0, wait = 0, banner = 0;
  const inp = { l: 0, r: 0, a: 0, tap: 0, ax: 0 };
  function start() { g = S.create(); demo = false; mode = "play"; fx = []; paused = false; wait = 0.25; inp.tap = 0; label(); }
  function toTitle() { g = S.create(); demo = true; mode = "title"; fx = []; paused = false; wait = 0.3; label(); }
  function press() { wake(); if (paused) { paused = false; label(); return; } if (wait > 0) return; if (mode === "title" || (mode === "over" && g.overT > 2.2)) start(); }
  function pause(v) { if (mode === "play") { paused = v; label(); } }
  function quit() { if (mode === "play" && !paused) return pause(true); if (IN && (mode !== "play" || paused)) return tell("close"); toTitle(); label(); }
  function label() { $("bq").textContent = mode === "play" && !paused ? "とめる" : IN ? "台をはなれる" : "タイトル"; $("bq").hidden = !IN && mode === "title"; $("bs").textContent = snd ? "音" : "音なし"; }
  // コントローラーの B(D1111): 1 回で止まり、もう 1 回で台をはなれる。キーの X・Esc と同じ
  $("bb").addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); wake(); quit(); });
  $("bq").onclick = () => { wake(); quit(); $("bq").blur(); }; $("bs").onclick = () => { snd = !snd; wake(); label(); $("bs").blur(); };

  const KM = { ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r", " ": "a", z: "a", Z: "a", Enter: "a", ArrowUp: "a" };
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" || e.key === "x" || e.key === "X") { e.preventDefault(); if (!e.repeat) quit(); return; }
    const k = KM[e.key]; if (!k || (e.target.tagName === "BUTTON" && k === "a" && e.key !== "z")) return;
    e.preventDefault(); inp[k] = 1; if (k === "a" && !e.repeat) { inp.tap = 1; press(); }
  });
  addEventListener("keyup", (e) => { const k = KM[e.key]; if (k) inp[k] = 0; });
  // 指: 下のボタン。画面の上をなぞっても動く(押すと打つ)
  const touch = () => document.body.classList.contains("touch");
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !touch()) { document.body.classList.add("touch"); fit(); } }, true);
  if (matchMedia("(pointer:coarse)").matches) document.body.classList.add("touch");
  const held = new Map();
  function refresh() { for (const [id, k] of [["pl", "l"], ["pr", "r"], ["pa", "a"]]) { const on = [...held.values()].includes(id); inp[k] = on ? 1 : 0; $(id).classList.toggle("on", on); } }
  const which = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest("#pad div"); return b ? b.id : null; };
  $("pad").addEventListener("pointerdown", (e) => { e.preventDefault(); const b = which(e); if (!b) return; held.set(e.pointerId, b); try { $("pad").setPointerCapture(e.pointerId); } catch (_) {} refresh(); if (b === "pa") { inp.tap = 1; press(); } });
  $("pad").addEventListener("pointermove", (e) => { if (!held.has(e.pointerId) || held.get(e.pointerId) === "pa") return; const b = which(e); if (b && b !== "pa") { held.set(e.pointerId, b); refresh(); } }); // 左右は指をすべらせて切りかえられる
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) $("pad").addEventListener(n, (e) => { held.delete(e.pointerId); refresh(); });
  let drag = null;
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); drag = e.clientX; inp.tap = 1; press(); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener("pointermove", (e) => { if (drag === null && e.pointerType !== "mouse") return; const r = cv.getBoundingClientRect(); inp.mx = (e.clientX - r.left) / r.width * W; inp.mt = 0.25; });
  cv.addEventListener("pointerup", () => { drag = null; });
  addEventListener("blur", () => { inp.l = inp.r = inp.a = 0; held.clear(); refresh(); pause(true); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); });
  addEventListener("contextmenu", (e) => e.preventDefault());

  function events() {
    for (const e of g.ev) {
      if (SE[e.k]) SE[e.k]();
      if (e.k === "hit") for (let i = 0; i < 7; i++) fx.push({ k: "f", x: e.x, y: e.y, vx: (i - 3) * 20, vy: -20 + (i % 3) * 9, t: 0, l: 0.9 });
      if (e.n && (e.k === "hit" ? e.n > 60 : e.k === "catch")) fx.push({ k: "n", x: e.x, y: e.y, vx: 0, vy: -16, t: 0, l: 0.8, n: e.n });
      if (e.k === "splat") fx.push({ k: "s", x: e.x, y: e.y, vx: 0, vy: 0, t: 0, l: 1.6 });
      if (e.k === "wave") banner = 1.5;
      if (e.k === "over" && !demo) { mode = "over"; if (g.score > hi) { hi = g.score; try { localStorage.setItem(KEY, hi); } catch (_) {} } label(); }
    }
  }
  function step(dt) {
    let i;
    if (demo) { i = S.bot(g, 0.75); if (g.over && g.overT > 5) g = S.create(); }
    else { let d = inp.r - inp.l; if (!d && inp.mt > 0) { const q = inp.mx - g.ki.x; d = Math.abs(q) < 2 ? 0 : Math.max(-1, Math.min(1, q / 6)); } if (drag === null) inp.mt = Math.max(0, (inp.mt || 0) - dt); i = { x: d, a: wait <= 0 && (inp.a || inp.tap) }; inp.tap = 0; }
    wait = Math.max(0, wait - dt); banner = Math.max(0, banner - dt); g.step(dt, i); events();
    fx.forEach((f) => { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.k === "f") f.vy += 40 * dt; }); fx = fx.filter((f) => f.t < f.l);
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
  const text = (t, a, b, c = "#f9efd0", al = "center", z = 16) => { const e = glyph(String(t), c, z); x.drawImage(e, Math.round(al === "center" ? a - e.width / 2 : al === "right" ? a - e.width : a), Math.round(b)); };
  function bird(b) {
    const w = b.boss ? WHITE : 0, flap = Math.floor(tm * (b.st === "row" ? 3 : 9) + b.c * 0.6) % 2 ? UP : DOWN;
    if (b.got) kaki(b.x, b.y + 17);
    if (b.st === "dive") spr(w + DIVE, b.x, b.y, -Math.atan2(b.vx || 0, 95) * 0.9);
    else if (b.st === "peel" && b.t > 0) spr(w + DIVE, b.x, b.y, b.a - Math.PI / 2);
    else if (b.down) spr(w + (b.perch ? DOWN : Math.floor(tm * 5 + b.seed * 3) % 5 === 0 ? UP : DOWN), b.x, b.y + (!b.perch && Math.floor(tm * 4 + b.seed * 3) % 3 === 0 ? 2 : 0));
    else spr(w + flap, b.x, b.y);
    if (b.fat && b.st === "row") { R("#fff6d8", b.x - 5, b.y + 4, 11, 4); R("#f08a3c", b.x - 1, b.y + 1, 3, 2); } // 食べた鳥は、腹がふくれて、口に柿の色がのこる
  }
  function draw() {
    x.imageSmoothingEnabled = false; const n = Math.max(0, Math.min(3, Math.floor((g.wave - 1) / 1)));
    x.drawImage(sky, n * W, 0, W, H, 0, 0, W, H);
    for (let i = 0; i < 8 + n * 17; i++) { const s = stars[i]; if (s && Math.sin(tm * 1.6 + s.p) > -0.35) R(s.c, s.x, s.y * (n ? 1 : 0.4), 1, 1); }
    const k = g.ki, end = mode === "over" || g.over, lean = k.stun > 0 ? (Math.floor(tm * 22) % 2 ? 4 : 0) : k.clap > 0 ? (Math.floor(k.clap * 26) % 2 ? 1 : 3) : k.dir ? (k.dir > 0 ? 3 : 1) : 2;
    const hop = k.dir ? Math.abs(Math.sin(k.walk * 15)) * 4 : 0; // 一本足で、はねて動く
    R("rgba(0,0,0,.45)", k.x - 9 + hop / 2, KY - 1, 18 - hop, 2);
    x.drawImage(art, lean * 64, 32, 64, 64, Math.round(k.x) - 32, Math.round(KY - 64 - hop), 64, 64);
    if (!end && !g.shot && k.stun <= 0) wave(k.x, KY - 70 - hop, 0.45); // 打てるときは、笠の上に小さな音がある
    for (let i = 0; i < S.FRUIT; i++) { const a = S.SLOT(i); if (g.fruit[i]) { R("rgba(0,0,0,.5)", a - 10, GY + 10, 20, 3); kaki(a, GY); } else { R("rgba(0,0,0,.6)", a - 7, GY + 8, 14, 3); R("#4a5a2a", a - 3, GY + 7, 3, 2); R("#5e4a26", a + 1, GY + 8, 4, 1); } }
    g.birds.slice().sort((a, b) => a.y - b.y).forEach(bird);
    g.drops.forEach((d) => { R(Math.floor(tm * 10) % 2 ? "#ffdc78" : "#a82028", d.x - 9, GY + 11, 18, 2); kaki(d.x, d.y); });
    if (g.shot) wave(g.shot.x, g.shot.y, 1);
    fx.forEach((f) => { if (f.k === "f") { const c = f.t * 9 % 2 < 1; R(c ? "#f4e6c8" : "#a8683a", f.x + Math.sin(f.t * 9) * 4, f.y, c ? 4 : 2, c ? 1 : 2); } else if (f.k === "s") { R("#a82028", f.x - 11, GY + 9, 22, 3); R("#f08a3c", f.x - 8, GY + 8, 15, 3); R("#ffdc78", f.x - 4, GY + 8, 5, 1); } else text(f.n, f.x, f.y - 20, "#ffdc78"); });
    text(String(g.score).padStart(5, "0"), 5, 2, "#f9efd0", "left"); text(String(Math.max(hi, demo ? 0 : g.score)).padStart(5, "0"), W - 5, 2, "#ffdc78", "right"); text("いちばん", W - 52, 5, "#e8685a", "right", 12);
    if (mode === "title") {
      x.drawImage(art, ...LOGO, 18, 112, LOGO[2], LOGO[3]);
      if (Math.floor(tm * 1.6) % 3) text(touch() ? "おすと はじまる" : "Z か クリックで はじまる", W / 2, 166);
    } else if (mode === "over" && g.overT > 1) {
      x.drawImage(art, 0, 150, 149, 40, Math.round((W - 149) / 2), 84, 149, 40); text(`${g.wave}めん  ${g.score}てん`, W / 2, 136); if (g.overT > 2.2 && Math.floor(tm * 1.6) % 3) text("もういちど?", W / 2, 158, "#ffdc78");
    } else if (paused) { R("rgba(10,4,12,.7)", 0, 116, W, 78); text("とまっている", W / 2, 122, "#ffdc78"); text(touch() ? "おすと つづける" : "Z で つづける", W / 2, 146); text(touch() ? "B で やめる" : "X で やめる", W / 2, 170, "#ffb0a0"); }
    else if (g.rest > 0 && g.wave) text(`のこった柿 ${g.fruit.filter(Boolean).length}こ`, W / 2, 128, "#ffdc78");
    else if (banner > 0) { text(`${g.wave}めん`, W / 2, 130, "#ffdc78"); if (g.wave === 1 && !demo) { text("とられた柿は", W / 2, 152); text("うちおとして 受けとめる", W / 2, 170); } }
  }
  // 鳴子の音: 上へひろがる 3 本の弧
  function wave(a, b, k) {
    a = Math.round(a); b = Math.round(b); const N = k < 1 ? 1 : 3;
    for (let i = 0; i < N; i++) { const w = Math.round((13 - i * 3) * (k < 1 ? 0.6 : 1)), y = b + i * 4, c = ["#fff6d0", "#ffdc78", "#fa8c34"][i]; R("#1a0a14", a - w + 2, y - 1, w * 2 - 3, 4); R(c, a - w + 4, y, w * 2 - 7, 2); R(c, a - w + 1, y + 1, 3, 2); R(c, a + w - 3, y + 1, 3, 2); }
  }
  function fit() { const v = $("view"), r = self.devicePixelRatio || 1, m = Math.min(v.clientWidth / W, v.clientHeight / H), q = Math.floor(m * r) / r, k = q >= m * 0.86 ? q : m; cv.style.width = W * k + "px"; cv.style.height = H * k + "px"; }
  addEventListener("resize", fit);

  let last = 0, acc = 0;
  function loop(t) {
    const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; tm += dt;
    if (!paused) { acc += dt; while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; } }
    draw(); requestAnimationFrame(loop);
  }
  self.SZT = { get g() { return g; }, get mode() { return mode; }, get paused() { return paused; }, step, draw, set tm(v) { tm = v; } }; // 確かめ用
  label(); fit();
  Promise.all([art.decode(), sky.decode(), document.fonts.load("16px DotGothic16", "すずめ").catch(() => {})]).then(() => { prepare(); fit(); requestAnimationFrame(loop); tell("ready"); });
})();
