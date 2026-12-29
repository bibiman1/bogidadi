// ルート(番外、todo 437、D1113): 絵、音、操作。道と決まりは core.js。
// 本編のゲームセンターの台の中で開くとき(field/app/arcade.js)は ?in=1&vol=本編の音量(0〜5)
(function () {
  "use strict";
  const P = self.RT, TOP = 22, W = 272, H = 280, HOR = 122, FOOT = 262, RD = 150, VIEW = 150, FW = 544, $ = (id) => document.getElementById(id), cv = $("c"), x = cv.getContext("2d");
  const Q = new URLSearchParams(location.search), IN = Q.has("in") && parent !== self, tell = (m) => { if (IN) parent.postMessage({ bogiArcade: m }, "*"); };
  const KEY = "bogi-route-1"; let hi = 0, snd = !(IN && Q.get("vol") === "0");
  try { hi = +localStorage.getItem(KEY) || 0; } catch (e) {}
  const R = (c, a, b, w, h, q = x) => { q.fillStyle = c; q.fillRect(Math.round(a), Math.round(b), w, h); };
  const art = new Image(); art.src = "art.png";
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };


  let been = 0; try { been = +localStorage.getItem(KEY + "-g") || 0; } catch (e) {} // 着いたことのある行き先(4 つ)
  const noise = (i) => { const n = Math.sin(i * 127.1 + 11.7) * 43758.5453; return n - Math.floor(n); };
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { const p = hex(a), q = hex(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join(""); };

  // ── 10 の面の色。sky 上→下、far 遠景の色、g 地面 2 色、r 道 2 色、e ふち 2 色、l 線、fog もや、side 道ばた、farS 遠い物 ──
  const LOOK = [
    { sky: ["#4a86b8", "#5e9ac4", "#78aed0", "#96c4da", "#b8d8e2", "#d8eae6"], k: "yama", far: ["#6a94a4", "#4a7a78"], g: ["#4c7a44", "#44703e"], r: ["#6a6670", "#64606a"], e: ["#e8e4d8", "#b8483c"], l: "#e8e4d8", fog: "#a8c8cc", side: ["sugi", "sugi", "sugi", "yabu"], farS: ["sugi"] },
    { sky: ["#3a8ac0", "#58a2cc", "#7cbad6", "#a4cedc", "#ccdcd4", "#ecdcb8"], k: "mesa", far: ["#c88a68", "#a86850"], g: ["#d4a870", "#cc9e66"], r: ["#77696a", "#706264"], e: ["#e8dcc0", "#8a6a54"], l: "#f0d890", fog: "#e2ceaa", side: ["saboten", "kusa", "denchu", "kanban", "pump"], farS: ["saboten", "kusa", "iwa1"] },
    { sky: ["#2c7cc4", "#4894d0", "#6aaedc", "#90c8e6", "#b8e0ec", "#dcf2ee"], k: "umi", far: ["#2c80b4", "#1f6498"], g: ["#e0cc94", "#d8c288"], r: ["#6c6c78", "#666672"], e: ["#ffffff", "#3c84b4"], l: "#ffffff", fog: "#b4dce4", side: ["matsu", "matsu", "yabu", "denchu"], farS: ["matsu", "yabu"] },
    { sky: ["#5a78b8", "#7a90c6", "#9caad2", "#bcc4dc", "#d8d8e2", "#ece4e2"], k: "yama", far: ["#a8a8c4", "#8c8cb0"], g: ["#f0f0f2", "#e2e4ea"], r: ["#a8a4b0", "#a09ca8"], e: ["#ffffff", "#8c98b8"], l: "#ffffff", fog: "#e2e2ea", side: ["denchu", "iwa2", "denchu"], farS: ["iwa2"] },
    { sky: ["#3c7cc0", "#5894ce", "#7cb0dc", "#a4cce6", "#cce4e8", "#f0f0d8"], k: "oka", far: ["#7aa85c", "#5c8c48"], g: ["#6a9a3c", "#609036"], r: ["#7c6c64", "#76665e"], e: ["#e8dcb0", "#a8843c"], l: "#f0e8c8", fog: "#c8d8a8", side: ["hima", "hima", "hima", "kanban"], farS: ["hima"] },
    { sky: ["#120e2c", "#1c1640", "#2c2054", "#442c68", "#643c78", "#8c5080"], k: "machi", far: ["#2c2450", "#1c1838"], g: ["#2a2440", "#262038"], r: ["#3c3850", "#383448"], e: ["#c8a85c", "#4c4468"], l: "#c8b880", fog: "#4c3460", side: ["biru", "gaito", "biru", "kanban"], farS: ["biru"] },
    { sky: ["#54306c", "#803c70", "#b04c6c", "#d86c60", "#f09860", "#fcc880"], k: "mesa", far: ["#8c3c50", "#642c48"], g: ["#b86048", "#b05840"], r: ["#644858", "#5e4252"], e: ["#f0c890", "#7c3440"], l: "#f8d898", fog: "#e08860", side: ["iwa3", "saboten", "iwa3", "kusa"], farS: ["iwa3", "saboten"] },
    { sky: ["#3c4854", "#48545e", "#56626a", "#667278", "#788486", "#8c9694"], k: "kojo", far: ["#5c686c", "#465256"], g: ["#5c6456", "#565e50"], r: ["#4c5058", "#484c54"], e: ["#c0b048", "#3c4048"], l: "#b8b8a8", fog: "#7c8888", side: ["entotsu", "tank", "gaito", "tank"], farS: ["entotsu", "tank"], rain: true },
    { sky: ["#5c80a8", "#7898ba", "#94b0cb", "#b0c6da", "#cad9e6", "#e2ebf0"], k: "yama", far: ["#b8cadc", "#94aec8"], g: ["#f4f8fc", "#e4ecf4"], r: ["#8490a0", "#7e8a9a"], e: ["#c84c40", "#ffffff"], l: "#f0f4f8", fog: "#d2deea", side: ["yuki", "yuki", "yuki", "iwa2"], farS: ["yuki"], snow: true },
    { sky: ["#080c28", "#0c1438", "#142048", "#20305c", "#344874", "#50688c"], k: "umi", far: ["#142c54", "#0e2040"], g: ["#12284c", "#102444"], r: ["#444c64", "#404860"], e: ["#e8c070", "#5c6884"], l: "#d8d0a8", fog: "#2c4068", side: ["ran", "ran", "ran", "tetto"], farS: [], star: true },
  ];

  // ── 道ばたの物。大きさは、車の所に来たときのドット ──
  const SP = {}, make = (n, w, h, f) => { const c = canvas(w, h), q = c.getContext("2d"); f((c, a, b, w, h) => R(c, a, b, w, h, q), q, w, h); SP[n] = c; };
  const INK = "#1e1a2c";
  function build() {
    const cedar = (n, C, snow) => make(n, 74, 170, (r, q, w, h) => { r(INK, 32, 130, 11, 40); r("#6a4434", 34, 130, 7, 40); r("#8c6046", 34, 130, 2, 40); for (let k = 0; k < 7; k++) { const y0 = 4 + k * 20, L = 26 + k * 2; for (let i = 0; i < L; i++) { const e = Math.round((3 + k * 3.6) * (0.35 + i / L * 0.9) + noise(i * 3 + k * 17) * 4), y = y0 + i; r(INK, 37 - e - 1, y, e * 2 + 2, 1); r(C[0], 37 - e, y, e * 2, 1); r(C[1], 37 - e + 1, y, Math.round(e * 1.1), 1); if (i % 4 < 2) r(C[2], 37 - e + 2 + (i % 3) * 3, y, Math.max(1, Math.round(e * 0.35)), 1); if (snow && i < L * 0.62) { r("#f6faff", 37 - e, y, Math.round(e * (1.7 - i / L)), 1); if (i % 3 === 0) r("#c2d6ea", 37 + Math.round(e * 0.3), y, Math.round(e * 0.5), 1); } } } });
    cedar("sugi", ["#1c4434", "#2a6040", "#4a8850"]); cedar("yuki", ["#1e3c48", "#2c5458", "#46746c"], true);
    make("yabu", 60, 34, (r) => { for (let u = 0; u < 60; u++) { const e = Math.round(Math.sqrt(1 - Math.pow((u - 30) / 30, 2)) * 24 + noise(u >> 2) * 8); r(INK, u, 34 - e - 1, 1, e + 1); r("#285a34", u, 34 - e, 1, e); if (u % 5 < 3) r("#46824a", u, 34 - e + 2, 1, Math.round(e * 0.4)); } });
    make("matsu", 104, 128, (r) => { for (let i = 0; i < 90; i++) { const a = 46 + Math.sin(i * 0.05) * 14; r(INK, a - 1, 127 - i, 11 - i / 18, 1); r("#7a5444", a, 127 - i, 9 - i / 18, 1); if (i % 6 < 3) r("#a07658", a + 1, 127 - i, 3, 1); } for (const [a, b, w, h] of [[30, 44, 30, 15], [74, 56, 28, 13], [52, 20, 34, 18], [20, 68, 19, 10]]) for (let y = -h; y < h * 0.6; y++) { const e = Math.round(Math.sqrt(1 - (y / h) * (y / h)) * w + noise(y + a) * 5); r(INK, a - e - 1, b + y, e * 2 + 2, 1); r("#1e5040", a - e, b + y, e * 2, 1); if (y < 1) for (let u = -e; u < e; u += 5) r("#3a8054", a + u + (y & 3), b + y, 3, 1); } });
    make("saboten", 56, 88, (r) => { const arm = (a, b, w, h) => { r(INK, a - 1, b - 1, w + 2, h + 2); r("#2e6c48", a, b, w, h); r("#4c9460", a + 1, b + 1, 3, h - 2); for (let i = 3; i < h; i += 6) { r("#d8e8b0", a + w - 4, b + i, 1, 2); r("#d8e8b0", a + 5, b + i + 3, 1, 2); } }; arm(4, 28, 9, 26); arm(43, 18, 9, 28); arm(4, 46, 22, 9); arm(30, 38, 22, 9); arm(20, 4, 15, 84); });
    make("kusa", 40, 22, (r) => { for (let i = 0; i < 46; i++) { const a = noise(i) * 36, h = 6 + noise(i + 50) * 14; r(i % 3 ? "#9c7a4c" : "#6e5236", a + 2, 22 - h, 1, h); r("#c4a066", a + 2 + (i % 2 ? 1 : -1), 22 - h, 1, 3); } });
    make("denchu", 60, 190, (r) => { r(INK, 26, 0, 8, 190); r("#6e5a50", 27, 1, 6, 189); r("#94796a", 27, 1, 2, 189); for (const b of [14, 30]) { r(INK, 4, b, 52, 6); r("#7c6658", 5, b + 1, 50, 4); for (const a of [8, 20, 38, 50]) { r(INK, a - 1, b - 6, 5, 6); r("#dce4e8", a, b - 5, 3, 5); } } });
    const rock = (n, C) => make(n, 96, 70, (r) => { for (let u = 0; u < 96; u++) { const e = Math.max(6, Math.round((u < 60 ? 20 + u * 0.75 : 64 - (u - 60) * 1.5) + noise(u >> 3) * 9)); r(INK, u, 69 - e, 1, e + 1); r(C[0], u, 70 - e, 1, e); r(C[1], u, 70 - e + 1, 1, Math.round(e * (0.3 + noise((u >> 2) + 40) * 0.35))); if (noise(u >> 1) > 0.86) r(INK, u, 70 - e * 0.6, 1, Math.round(e * 0.4)); if (C[2]) r(C[2], u, 69 - e, 1, 7 + noise(u >> 2) * 7); } });
    rock("iwa1", ["#8c5a48", "#b88060"]); rock("iwa2", ["#6c7488", "#949cb0", "#f8fafe"]); rock("iwa3", ["#7c3440", "#b05848"]);
    // 消えたネオン看板: 宿、食堂。灯りはつかない
    [["宿", "#8c4840"], ["食堂", "#3c6a74"], ["氷", "#5c5c8c"]].forEach(([t, c], n) => make("kanban" + n, 76, 150, (r, q) => { r(INK, 18, 40, 7, 110); r("#7c7078", 19, 40, 4, 110); r(INK, 50, 40, 7, 110); r("#7c7078", 51, 40, 4, 110); r(INK, 2, 6, 72, 52); r("#d0c4b0", 4, 8, 68, 48); r(c, 7, 11, 62, 42); const e = glyph(t, "#e8dcc4", 16), k = 2; q.imageSmoothingEnabled = false; q.drawImage(e, 38 - e.width * k / 2, 14, e.width * k, e.height * k); for (let i = 0; i < 9; i++) r("#6c5c50", 6 + noise(i + n * 9) * 60, 12 + noise(i + 30) * 36, 3 + noise(i) * 5, 2); r(INK, 6, 64, 50, 13); r("#a89880", 7, 65, 48, 11); r(INK, 56, 58, 3, 25); for (let i = 0; i < 12; i++) r("#a89880", 57 + i, 59 + i, 1, 23 - i * 2); }));
    make("pump", 40, 78, (r) => { r(INK, 6, 14, 28, 64); r("#a84038", 8, 16, 24, 60); r("#cc6a54", 8, 16, 5, 60); r("#e4dcc8", 11, 20, 18, 14); r("#2c2838", 13, 23, 14, 6); r("#c8bca4", 8, 42, 24, 4); r(INK, 12, 0, 16, 15); r("#e4dcc8", 14, 2, 12, 12); r("#a84038", 17, 5, 6, 5); r(INK, 33, 26, 4, 30); });
    make("hima", 92, 78, (r) => { for (let i = 0; i < 11; i++) { const a = 5 + i * 7.6, b = 14 + noise(i) * 20, c = i % 2; r(INK, a + 3, b + 10, 4, 70); r("#3c7434", a + 4, b + 10, 2, 70); r("#4c8c3c", a - 2, b + 30, 7, 5); r("#4c8c3c", a + 5, b + 42, 8, 5); r("#a86414", a - 3, b - 5, 16, 16); r("#a86414", a - 5, b - 2, 20, 10); r("#f8c830", a - 2, b - 4, 14, 14); r("#f8c830", a - 4, b - 1, 18, 8); r("#ffe878", a - 2, b - 4, 8, 3); r("#5c3420", a + 1, b - 1, 8, 8); r("#8c5430", a + 2, b, 3, 3); } r("#2c5c2c", 0, 66, 92, 12); for (let u = 0; u < 92; u += 3) r("#4c8c3c", u, 62 + noise(u) * 6, 2, 9); });
    for (const n of [0, 1]) make("biru" + n, 120, 190, (r) => { const t = n ? 46 : 6; r("#0c0a1c", 2, t, 116, 190 - t); r(n ? "#342c50" : "#2c2848", 4, t + 2, 112, 188 - t); r(n ? "#4a3e68" : "#3e3860", 4, t + 2, 6, 188 - t); r("#0c0a1c", 40, t - 6, 20, 8); for (let b = t + 12; b < 176; b += 17) for (let a = 16; a < 108; a += 16) { const k = noise(a * 3 + b + n * 77); r("#14102a", a, b, 10, 10); r(k > 0.95 ? "#f0c868" : "#201a3c", a + 1, b + 1, 8, 8); r("#4a4270", a + 1, b + 1, 8, 1); } r("#14102a", 48, 172, 22, 18); });
    make("gaito", 60, 170, (r) => { r(INK, 8, 12, 6, 158); r("#6c6880", 9, 13, 3, 157); r(INK, 8, 8, 44, 6); r("#6c6880", 9, 9, 42, 3); r(INK, 36, 13, 18, 7); r("#ffe8a0", 38, 15, 14, 5); r("#fff8d8", 40, 16, 10, 3); });
    make("entotsu", 70, 200, (r) => { for (let i = 0; i < 196; i++) { const e = 14 + i * 0.05; r(INK, 35 - e - 1, 4 + i, e * 2 + 2, 1); r("#6a6460", 35 - e, 4 + i, e * 2, 1); r("#8c8680", 35 - e + 2, 4 + i, 6, 1); r("#504c4c", 35 + e - 8, 4 + i, 7, 1); } for (const b of [10, 34, 58]) { r("#a04c40", 20, b, 30, 11); r("#c0685a", 23, b, 6, 11); } r(INK, 18, 2, 34, 5); });
    make("tank", 110, 76, (r) => { for (let u = 0; u < 110; u++) { const e = Math.round(8 * Math.sqrt(1 - Math.pow((u - 55) / 55, 2))), k = u / 110; r(INK, u, 11 - e, 1, 65 + e); r(k < 0.12 ? "#6c7878" : k < 0.3 ? "#a8b4b0" : k < 0.7 ? "#84908e" : "#5c6868", u, 12 - e, 1, 64 + e); } for (const b of [28, 50]) r("#4c5858", 0, b, 110, 2); for (let i = 0; i < 8; i++) r("#8c5c44", 8 + noise(i) * 92, 30, 3, 8 + noise(i + 5) * 24); });
    make("ran", 70, 74, (r) => { r(INK, 0, 40, 70, 34); r("#5c6884", 0, 42, 70, 5); r("#8c98b4", 0, 42, 70, 2); r("#5c6884", 0, 58, 70, 4); for (let u = 4; u < 70; u += 12) r("#46506c", u, 46, 4, 28); r(INK, 30, 6, 8, 38); r("#8c98b4", 32, 14, 3, 30); r("#c89c48", 27, 0, 14, 12); r("#fff0b0", 29, 2, 10, 8); });
    make("tetto", 110, 200, (r) => { for (let i = 0; i < 200; i++) { const e = 10 + i * 0.2; for (const s of [-1, 1]) { r("#0a1024", 55 + s * e - 5, i, 10, 1); r("#7c8cb0", 55 + s * e - 3, i, 6, 1); r("#a4b4d0", 55 + s * e - 3, i, 2, 1); } const z = (i % 50) / 50; r("#5c6c94", 55 - e + z * e * 2, i, 3, 1); r("#5c6c94", 55 + e - z * e * 2, i, 3, 1); if (i % 50 < 4) r("#7c8cb0", 55 - e, i, e * 2, 1); } r("#ff6050", 52, 0, 6, 4); });
    // じゃま物
    make("cone", 28, 34, (r) => { r(INK, 1, 28, 26, 6); r("#c84c24", 2, 29, 24, 4); for (let i = 0; i < 28; i++) { const e = 2 + i * 0.3; r(INK, 14 - e - 1, i, e * 2 + 2, 1); r(i > 8 && i < 15 || i > 20 && i < 25 ? "#fff4e8" : "#f07830", 14 - e, i, e * 2, 1); r(i > 8 && i < 15 || i > 20 && i < 25 ? "#d8c8c0" : "#c05020", 14 + e * 0.4, i, e * 0.6, 1); } });
    make("saku", 100, 56, (r) => { for (const a of [10, 82]) { r(INK, a - 1, 6, 10, 50); r("#d8d0c4", a, 7, 8, 48); r("#f0b030", a, 0, 8, 8); r("#fff0b0", a + 1, 1, 3, 3); } for (const b of [12, 32]) { r(INK, 0, b, 100, 15); for (let u = 0; u < 98; u++) for (let i = 0; i < 13; i++) r(((u + i) >> 3) % 2 ? "#d84838" : "#fff4e4", u + 1, b + 1 + i, 1, 1); } });
    make("taiya", 50, 48, (r) => { for (const b of [30, 15, 0]) { r(INK, 2, b + 2, 46, 16); r("#34303e", 4, b + 3, 42, 13); r("#565064", 6, b + 3, 36, 3); for (let u = 6; u < 44; u += 6) r("#1e1a2c", u, b + 8, 2, 7); } });
    make("iwa", 60, 42, (r) => { for (let u = 0; u < 60; u++) { const e = Math.round(Math.sqrt(1 - Math.pow((u - 30) / 31, 2)) * 34 + noise(u >> 2) * 6); r(INK, u, 41 - e, 1, e + 1); r("#6c6470", u, 42 - e, 1, e); r("#a09aa6", u, 43 - e, 1, Math.round(e * 0.35)); if (noise(u + 9) > 0.8) r("#48424e", u, 42 - e * 0.5, 1, 9); } });
    for (const n of [0, 1]) make("korogari" + n, 46, 46, (r) => { for (let i = 0; i < 150; i++) { const t = noise(i + n * 200) * 6.283, d = 21 * Math.sqrt(noise(i + 77 + n * 9)); r(["#6e4e30", "#a07c4a", "#c8a468"][i % 3], 22 + Math.cos(t) * d, 22 + Math.sin(t) * d, 2 + (i % 4), i % 2 ? 1 : 2); } for (let i = 0; i < 60; i++) { const t = i / 60 * 6.283; r("#5a4028", 22 + Math.cos(t) * 21, 22 + Math.sin(t) * 21, 2, 2); } });
    for (const n of [0, 1, 2]) make("rec" + n, 30, 30, (r) => { const s = [1, 0.62, 0.2][n]; for (let y = -14; y <= 14; y++) { const e = Math.sqrt(210 - y * y) * s; if (e > 0) { r("#fff0a8", 15 - e - 1, 15 + y, e * 2 + 2, 1); r("#1e1a2c", 15 - e, 15 + y, e * 2, 1); if (Math.abs(y) < 11 && n < 2) r("#4c4660", 15 - e * 0.7, 15 + y, 2, 1); if (Math.abs(y) < 6) { const u = Math.sqrt(36 - y * y) * s; r("#f05840", 15 - u, 15 + y, u * 2, 1); } } } r("#fff0a8", 14, 14, 2, 2); });
    make("ya", 48, 52, (r) => { r(INK, 21, 34, 6, 18); r("#8c8890", 22, 34, 3, 18); r(INK, 0, 0, 48, 38); r("#f0b830", 2, 2, 44, 34); for (let i = 0; i < 12; i++) for (const o of [6, 22]) r(INK, o + i, 7 + i, 8, 1), r(INK, o + i, 30 - i, 8, 1); });
    // 分かれ目の看板、門
    make("wakare", 96, 104, (r) => { for (const a of [16, 74]) { r(INK, a, 40, 7, 64); r("#a8a4ac", a + 1, 40, 4, 64); } r(INK, 0, 0, 96, 62); r("#e8f0e8", 2, 2, 92, 58); r("#2c7a5c", 4, 4, 88, 54); for (const s of [-1, 1]) { for (let i = 0; i < 14; i++) r("#e8f0e8", 48 + s * (12 + i * 1.3) - 3, 34 - i, 7, 4); for (let i = 0; i < 9; i++) r("#e8f0e8", 48 + s * (36 - i) - (s > 0 ? 8 : 0), 14 + i, 8, 2); } r("#e8f0e8", 45, 32, 6, 24); });
    make("mon", 440, 190, (r, q) => { for (const a of [2, 426]) { r(INK, a, 20, 13, 170); r("#8c5040", a + 2, 20, 9, 170); r("#b87058", a + 2, 20, 3, 170); } r(INK, 0, 8, 440, 50); r("#c8503c", 3, 11, 434, 44); r("#f0b860", 3, 11, 434, 4); r("#f0b860", 3, 51, 434, 4); q.imageSmoothingEnabled = false; const e = glyph("もう 1 曲", "#fff4d8", 16); q.drawImage(e, 220 - e.width, 14, e.width * 2, 40); for (const a of [34, 382]) { r(INK, a, 14, 26, 38); r("#5c4438", a + 2, 16, 22, 34); for (let y = -8; y <= 8; y++) { const w = Math.sqrt(66 - y * y) || 0; r("#1e1a2c", a + 13 - w, 33 + y, w * 2, 1); } r("#a89080", a + 11, 31, 4, 4); } });
    // 行き先。どこも灯りはついていて、だれもいない
    const lit = (r, a, b, w, h) => { r(INK, a - 1, b - 1, w + 2, h + 2); r("#ffdc80", a, b, w, h); r("#fff4c8", a, b, w, 3); };
    make("goal6", 260, 130, (r, q) => { r(INK, 8, 46, 244, 84); r("#d8d0c4", 10, 48, 240, 80); r("#c0584c", 10, 48, 240, 10); r("#8c94a0", 10, 104, 240, 24); r(INK, 0, 38, 260, 11); r("#a8b0b8", 2, 40, 256, 7); for (let i = 0; i < 5; i++) lit(r, 22 + i * 33, 66, 26, 28); lit(r, 196, 66, 22, 58); r(INK, 60, 4, 140, 34); r("#3c6a74", 62, 6, 136, 30); q.imageSmoothingEnabled = false; const e = glyph("食堂", "#ffe08a", 16); q.drawImage(e, 130 - e.width, 4, e.width * 2, 36); });
    make("goal7", 270, 130, (r) => { r(INK, 0, 96, 270, 34); r("#a8a49c", 2, 98, 266, 32); r("#e8d060", 2, 104, 266, 4); r(INK, 34, 22, 202, 12); r("#5c4c54", 36, 24, 198, 8); for (const a of [50, 126, 210]) { r(INK, a, 32, 10, 66); r("#8c7868", a + 2, 32, 6, 66); } lit(r, 72, 54, 42, 30); lit(r, 150, 54, 42, 30); r(INK, 80, 0, 1, 1); r(INK, 98, 36, 74, 14); r("#f4f0e4", 100, 38, 70, 10); r("#a89c90", 70, 88, 48, 10); });
    make("goal8", 130, 200, (r) => { for (let i = 0; i < 150; i++) { const e = 20 + i * 0.12; r(INK, 65 - e - 2, 50 + i, e * 2 + 4, 1); r((i / 30 | 0) % 2 ? "#c84c40" : "#f4f4f0", 65 - e, 50 + i, e * 2, 1); r((i / 30 | 0) % 2 ? "#983430" : "#c8d0d8", 65 + e * 0.4, 50 + i, e * 0.6, 1); } r(INK, 38, 44, 54, 8); lit(r, 48, 20, 34, 24); r(INK, 44, 12, 42, 8); r("#c84c40", 50, 4, 30, 9); lit(r, 58, 120, 12, 18); r(INK, 54, 172, 22, 28); });
    make("goal9", 240, 200, (r) => { for (let i = 0; i < 260; i++) { const t = i / 260 * 6.283; for (const d of [84, 78]) r(d > 80 ? "#d8c080" : "#7c6c9c", 120 + Math.cos(t) * d, 92 + Math.sin(t) * d, 3, 3); } for (let k = 0; k < 10; k++) { const t = k / 10 * 6.283 + 0.2, a = 120 + Math.cos(t) * 84, b = 92 + Math.sin(t) * 84; for (let i = 0; i < 80; i += 2) r("#54487c", 120 + Math.cos(t) * i, 92 + Math.sin(t) * i, 2, 2); r(INK, a - 11, b - 3, 24, 22); r(["#e06858", "#58a8b8", "#e8b850"][k % 3], a - 9, b - 1, 20, 18); r("#fff0b0", a - 6, b + 2, 14, 7); } for (let i = 0; i < 106; i++) for (const s of [-1, 1]) { r(INK, 119 + s * i * 0.6 - 3, 94 + i, 9, 1); r("#a094c0", 119 + s * i * 0.6 - 1, 94 + i, 5, 1); } r("#ffe08a", 113, 86, 14, 14); });
    LOOK.forEach((L, n) => { // 空と遠景
      const c = canvas(W, H), q = c.getContext("2d"), h = 17; L.sky.forEach((k, i) => { const y = TOP + i * h; R(k, 0, y, W, i === 5 ? H : h + 1, q); if (i) for (let j = 0; j < 5; j++) for (let a = 0; a < W; a++) if ((a + j * 2) % (j + 2) === 0) R(L.sky[i - 1], a, y + j, 1, 1, q); });
      if (L.star || n === 5) for (let i = 0; i < (L.star ? 90 : 34); i++) R(i % 5 ? "#8c98c0" : "#ffffff", noise(i) * W, TOP + noise(i + 200) * 80, 1, 1, q);
      const mx = 214, my = TOP + 28, r = 11, A = L.sky[1], M = mix("#f8fbfe", A, n === 5 || n === 9 ? 0 : 0.18), D = mix("#d4e0ee", A, 0.3); if (!L.rain) { for (let b = -r; b <= r; b++) { const w = Math.round(Math.sqrt(r * r - b * b)); for (let a = -w; a < w; a++) if (a - b * 0.7 <= 7 + noise(Math.floor(b / 2)) * 4) R(noise(Math.floor((a + 20) / 4) + Math.floor((b + 20) / 3) * 9) > 0.74 ? D : M, mx + a, my + b, 1, 1, q); } for (let i = 0; i < 150; i++) { const t = i / 150 * 6.283, a = Math.cos(t) * 23, b = Math.sin(t) * 5; if (b < 0 && Math.abs(a) < 11) continue; R(M, mx + a * 0.94 - b * 0.34, my + b * 0.94 + a * 0.34, 1, 1, q); } for (const [a, b] of [[10, -7], [13, -11], [15, -5]]) R(M, mx + a, my + b, 2, 2, q); } // 欠けて輪をまとった月
      const f = canvas(FW, 80), z = f.getContext("2d"), B = 80, col = (c, a, y, w = 1) => { for (const o of [0, -FW, FW]) R(c, a + o, B - y, w, y, z); }, F = L.far;
      if (L.k === "yama") for (const [k, s] of [[0, 1], [1, 0.6]]) for (let i = 0; i < 9; i++) { const c0 = i * 60 + k * 30, w = 50 + noise(i + n) * 26, t = (26 + noise(i + n * 5 + k * 9) * 30) * s; for (let u = -w; u < w; u++) { const y = Math.round(t * (1 - Math.abs(u) / w) + noise(Math.floor(u / 3) + i) * 4); if (y > 0) { col(F[k], c0 + u, y); if (!k && (n === 8 || n === 3) && y > t * 0.45) for (const o of [0, -FW, FW]) R("#f6faff", c0 + u + o, B - y, 1, Math.round((y - t * 0.45) * (0.7 + noise(u) * 0.5)), z); } } }
      if (L.k === "mesa") for (const [k, s] of [[0, 1], [1, 0.55]]) for (let i = 0; i < 6; i++) { const c0 = i * 92 + k * 44, w = 24 + noise(i + n) * 24, t = (24 + noise(i + n * 3 + k * 7) * 26) * s; for (let u = -w - 16; u < w + 16; u++) { const d = Math.max(0, Math.abs(u) - w), y = Math.round(t * (1 - d / 18) - (d ? 4 : 0) + noise(Math.floor(u / 6) + i) * 2); if (y > 0) { col(F[k], c0 + u, y); if (!k && Math.abs(u) < w) for (const o of [0, -FW, FW]) { R(mix(F[0], "#ffe0b0", 0.25), c0 + u + o, B - y, 1, 3, z); if (noise(u + i * 9) > 0.7) R(F[1], c0 + u + o, B - y + 5, 1, y * 0.5, z); } } } }
      if (L.k === "oka") for (const [k, s] of [[0, 1], [1, 0.6]]) for (let u = 0; u < FW; u++) { const y = Math.round((18 + Math.sin(u / FW * 6.283 * 3 + k * 2) * 8 + Math.sin(u / FW * 6.283 * 7) * 3) * s); col(F[k], u, y); if (!k && u % 3 === 0) R("#e8c840", u, B - y + 4 + noise(u) * 8, 2, 1, z); }
      if (L.k === "umi") { R(F[0], 0, B - 13, FW, 13, z); R(F[1], 0, B - 7, FW, 7, z); for (let i = 0; i < 70; i++) R(n === 9 ? "#54709c" : i % 3 ? "#5ca4cc" : "#e0f4f8", noise(i) * FW, B - 12 + noise(i + 60) * 11, 4 + noise(i + 9) * 10, 1, z); for (let i = 0; i < 4; i++) { const c0 = 60 + i * 130; for (let u = -34; u < 34; u++) col(mix(F[1], L.fog, 0.3), c0 + u, Math.round(13 + 13 * Math.sqrt(1 - (u / 34) * (u / 34)) * (0.6 + noise(i) * 0.5))); R(F[0], c0 - 34, B - 13, 68, 13, z); } if (n === 9) for (let i = 0; i < 40; i++) R("#ffe08a", noise(i + 3) * FW, B - 14 - noise(i) * 2, 2, 1, z); }
      if (L.k === "machi" || L.k === "kojo") for (const [k, s] of [[0, 1], [1, 0.6]]) for (let i = 0; i < 26; i++) { const a = i * 21 + k * 9, w = 14 + noise(i + n) * 12, t = Math.round((18 + noise(i * 3 + k + n) * 44) * s); if (L.k === "kojo" && i % 3 === 0) { col(F[k], a + 4, t + 18, 5); if (!k) for (let j = 0; j < 9; j++) R("#94a09c", a + 2 + j * 4, B - t - 20 - j * 2.4, 7, 5, z); } col(F[k], a, t, w); if (L.k === "machi" && k) for (let j = 0; j < 4; j++) if (noise(i * 5 + j) > 0.72) R("#e8b860", a + 2 + j * 4, B - t + 4 + noise(j + i) * 12, 2, 2, z); }
      L.c = c; L.f = f; L.m = {}; for (const k of ["g0", "g1", "r0", "r1", "e0", "e1", "l"]) L.m[k] = Array.from({ length: 12 }, (_, i) => mix(k === "l" ? L.l : L[k[0]][+k[1]], L.fog, i / 11 * 0.92));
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
  let nb = null; function hush(t, l, v, f = 5000) { if (!ac || !snd || demo) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const o = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(), s = ac.currentTime + t; o.buffer = nb; q.type = "bandpass"; q.frequency.value = f; q.Q.value = 0.7; a.gain.setValueAtTime(v * vol, s); a.gain.exponentialRampToValueAtTime(0.0008, s + l); o.connect(q); q.connect(a); a.connect(ac.destination); o.start(s, Math.random() * 0.5); o.stop(s + l + 0.02); }
  const SE = {
    go: () => { hush(0, 0.7, 0.2, 900); tone(60, 130, 0, 0.7, 0.2, "sawtooth"); }, rec: (e) => tone(660 * Math.pow(2, e.n / 6), 990 * Math.pow(2, e.n / 6), 0, 0.09, 0.1, "square"), line: () => [784, 988, 1319].forEach((f, i) => tone(f, f, i * 0.05, 0.14, 0.12, "square")),
    slide: () => hush(0, 0.3, 0.16, 2600), boost: () => { tone(200, 900, 0, 0.35, 0.16, "sawtooth"); hush(0, 0.4, 0.14, 1400); }, bump: () => { tone(180, 60, 0, 0.16, 0.3, "square"); hush(0, 0.12, 0.2, 1200); }, crash: () => { hush(0, 0.7, 0.4, 700); tone(160, 40, 0, 0.5, 0.35, "sawtooth"); },
    gate: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, i * 0.07, 0.22, 0.13, "square")), fork: () => tone(520, 780, 0, 0.12, 0.1, "square"), warn: () => [0, 0.2].forEach((t) => tone(880, 860, t, 0.12, 0.1, "square")), goal: () => [523, 523, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, i * 0.13, 0.3, 0.14, "square")), end: () => tone(300, 40, 0, 1.4, 0.2, "triangle"), pick: () => { hush(0, 0.05, 0.2, 3000); tone(500, 700, 0.02, 0.06, 0.12, "square"); },
  };
  // 曲(3 つとも、このゲームのために作った)。b = 1 分の拍、n = 小節の刻み、c = 小節ごとの根音(半音)と短調か。のこり 10 秒をきると、針がおそくなるように、遅く低くなる
  const _ = null, TUNE = [
    { b: 172, n: 8, root: 110, sw: 0.32, c: [0, 0, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7], bass: [0, 0, 4, 4, 7, 7, 9, 7], drum: "x.s.x.s.", lead: [[12, _, 12, 15, 16, _, 19, _], [_, 21, 19, _, 16, 12, _, _], [12, _, 12, 15, 16, _, 12, _], [_, _, 9, 12, _, 12, _, _]] },
    { b: 148, n: 8, root: 82.4, sw: 0, c: [0, 0, 5, 0, 0, 0, 7, 0, 5, 5, 0, 0, 8, 7, 0, 0], min: [0, 5], bass: [0, 0, 7, 0, 12, 0, 7, 0], drum: "x.sxx.s.", trem: true, lead: [[24, _, 26, 27, _, 26, 24, _], [31, _, _, 27, 26, 24, _, _], [27, _, 26, 24, _, 19, 24, _], [24, _, _, _, 19, 22, 23, _]] },
    { b: 126, n: 12, root: 130.8, sw: 0, c: [0, -3, 5, 7, 0, -3, 5, 7, 5, 5, 0, -3, 2, 7, 0, 7], min: [-3, 2], bass: [0, _, _, _, _, _, 7, _, _, 0, _, _], drum: "x.....s.....", arp: true, soft: true, lead: [[16, _, _, _, _, 14, 12, _, _, _, _, _], [12, _, _, _, _, 16, 19, _, _, _, _, _], [21, _, _, 19, _, _, 16, _, _, _, _, _], [14, _, _, _, _, 16, 14, _, 12, 11, _, _]] },
  ];
  let beat = 0, bt = 0, pickN = 1;
  function song(dt) {
    const pre = mode === "select"; if (demo || !(pre || (mode === "play" && (g.st === "run" || g.st === "ready")))) return; const T = TUNE[pre ? pickN : g.song], low = pre || g.left >= 10 ? 1 : 0.62 + 0.38 * g.left / 10; bt -= dt * low; if (bt > 0) return;
    const i = beat % T.n, bar = Math.floor(beat / T.n), d = 60 / T.b / (T.n === 12 ? 1.5 : 2), ch = T.c[bar % T.c.length], f = (s) => T.root * low * Math.pow(2, (s + ch) / 12), m = (T.min || []).includes(ch) ? 3 : 4; bt += d * (i % 2 ? 1 - T.sw : 1 + T.sw); if (bt < -0.2) bt = 0; beat++;
    const b = T.bass[i]; if (b !== null) tone(f(b === 4 ? m : b), f(b === 4 ? m : b), 0, T.soft ? 0.4 : 0.17, 0.17); const k = T.drum[i]; if (k === "x") tone(120, 45, 0, 0.1, 0.24); if (k === "s") hush(0, T.soft ? 0.2 : 0.11, T.soft ? 0.05 : 0.1, 2200); hush(0, 0.03, T.soft ? 0.018 : 0.035, 8000);
    if (T.arp) { const u = [0, m, 7][i % 3] + 12; tone(f(u), f(u), 0, 0.22, 0.05, "triangle"); } else if (i % 2) for (const u of [12, 12 + m, 19]) tone(f(u), f(u), 0, 0.06, 0.018, "square");
    const l = T.lead[bar % 4][i]; if (l !== null && (bar % 8 < 7 || T.soft)) { if (T.trem) for (let j = 0; j < 3; j++) tone(f(l), f(l), j * d / 3, 0.07, 0.05, "square"); else tone(f(l), f(l) * (T.soft ? 1 : 1.005), 0, T.soft ? 0.7 : 0.18, T.soft ? 0.1 : 0.06, T.soft ? "triangle" : "square"); }
  }

  // ── 進行: title(デモ)→ select(ジュークボックス)→ play → over ──
  let g = P.create(1), mode = "title", demo = true, paused = false, fx = [], tm = 0, wait = 0, shake = 0, back = 0, old = 0, fade = 0; const hold = new Set(); let held = [];
  function start() { g = P.create(pickN); demo = false; mode = "play"; fx = []; paused = false; hold.clear(); beat = 0; bt = 0; back = old = fade = 0; label(); }
  function select() { mode = "select"; demo = false; paused = false; beat = 0; bt = 0.2; fx = []; label(); }
  function toTitle() { g = P.create(1); demo = true; mode = "title"; fx = []; paused = false; wait = 0.3; back = old = fade = 0; label(); }
  function press() { wake(); if (paused) { paused = false; label(); return true; } if (wait > 0) return true; if (mode === "title" || (mode === "over" && g.overT > (g.st === "goal" ? 4.4 : 2.2))) { select(); wait = 0.2; return true; } if (mode === "select") { SE.pick(); start(); return true; } return mode !== "play"; }
  function turn(d) { if (mode === "select") { wake(); pickN = (pickN + d + 3) % 3; beat = 0; bt = 0.15; SE.pick(); } }
  function pause(v) { if (mode === "play") { paused = v; label(); } }
  function quit() { if (mode === "play" && !paused) return pause(true); if (IN) return tell("close"); toTitle(); }
  function label() { $("bq").textContent = mode === "play" && !paused ? "とめる" : IN ? "台をはなれる" : "タイトル"; $("bq").hidden = !IN && mode === "title"; $("bs").textContent = snd ? "音" : "音なし"; hit.textContent = mode === "play" && !paused ? "すべる" : "きめる"; }
  // コントローラーの B(D1111): 1 回で止まり、もう 1 回で台をはなれる。キーの X・Esc と同じ
  $("bb").addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); wake(); quit(); });
  $("bq").onclick = () => { wake(); quit(); $("bq").blur(); }; $("bs").onclick = () => { snd = !snd; wake(); label(); $("bs").blur(); };
  const KM = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape" || e.key === "x" || e.key === "X") { e.preventDefault(); if (!e.repeat) quit(); return; }
    if ([" ", "z", "Z", "Enter"].includes(e.key)) { if (e.target.tagName === "BUTTON" && (e.key === " " || e.key === "Enter")) return; e.preventDefault(); if (!e.repeat && !press()) hold.add("k" + e.key); return; }
    const k = KM[e.key]; if (k == null) return; e.preventDefault(); if (!e.repeat) { held = held.filter((v) => v !== k); held.push(k); turn(k); }
  });
  addEventListener("keyup", (e) => { const k = KM[e.key]; if (k != null) held = held.filter((v) => v !== k); hold.delete("k" + e.key); });
  // 指: 左の帯の、左半分・右半分で曲がる(なぞって行き来できる)。画面は、題と曲えらびだけで使う
  const touch = () => document.body.classList.contains("touch"), hit = $("hit"), pad = $("left"); let thumb = null;
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !touch()) { document.body.classList.add("touch"); fit(); } }, true);
  if (matchMedia("(pointer:coarse)").matches) document.body.classList.add("touch");
  const lean = (e) => { const r = pad.getBoundingClientRect(), d = e.clientX - r.left - r.width / 2; thumb = { id: e.pointerId, d: Math.abs(d) < 8 && thumb ? thumb.d : d < 0 ? -1 : 1 }; pad.dataset.d = thumb.d; };
  pad.addEventListener("pointerdown", (e) => { e.preventDefault(); wake(); lean(e); turn(thumb.d); try { pad.setPointerCapture(e.pointerId); } catch (_) {} }); pad.addEventListener("pointermove", (e) => { if (thumb && thumb.id === e.pointerId) lean(e); });
  for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(n, (e) => { if (thumb && thumb.id === e.pointerId) { thumb = null; pad.dataset.d = 0; } });
  hit.addEventListener("pointerdown", (e) => { e.preventDefault(); if (press()) return; hold.add(e.pointerId); hit.classList.add("on"); try { hit.setPointerCapture(e.pointerId); } catch (_) {} }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) hit.addEventListener(n, (e) => { hold.delete(e.pointerId); hit.classList.remove("on"); });
  cv.addEventListener("pointerdown", (e) => { e.preventDefault(); if (mode === "select" && !paused) { const r = cv.getBoundingClientRect(), u = (e.clientX - r.left) / r.width; if (u < 0.28) return turn(-1); if (u > 0.72) return turn(1); } press(); });
  addEventListener("blur", () => { hold.clear(); held = []; thumb = null; pause(true); }); document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); }); addEventListener("contextmenu", (e) => e.preventDefault());

  const bits = (a, b, n, c, w, up = 60) => { for (let i = 0; i < n; i++) { const r = noise(i + tm * 91) * 6.28, s = w * (0.3 + noise(i * 3 + tm * 17)); fx.push({ k: "bit", x: a, y: b, u: Math.cos(r) * s, v: Math.sin(r) * s * 0.5 + up * (0.4 + noise(i * 7 + tm)), c: c[i % c.length], z: 1 + i % 3, t: 0, l: 0.35 + (i % 5) * 0.08 }); } };
  const carX = () => W / 2 + (g.fork && !g.fork.done ? g.x * 0.1 : g.x * 0.14) * RD;
  let eng = 0;
  function step(dt) {
    wait = Math.max(0, wait - dt); song(dt); if (mode === "select") return; const th0 = g.th;
    const d = thumb ? thumb.d : held.length ? held[held.length - 1] : 0; g.step(dt, demo ? P.bot(g, 0.95) : { l: d < 0, r: d > 0, a: hold.size > 0 }); if (demo && g.over && g.overT > 2) { g = P.create(1); back = old = fade = 0; }
    shake = Math.max(0, shake - dt); fade = Math.max(0, fade - dt / 1.4); back += g.at(g.pos).k * g.v * dt * 0.055; const cx = carX();
    eng -= dt; if (eng <= 0 && g.st === "run" && !demo) { eng = 0.09; const p = g.v / P.V; tone(48 + p * 62, 46 + p * 62, 0, 0.1, 0.035, "sawtooth"); if (g.slide) hush(0, 0.12, 0.06, 2800); if (g.off) hush(0, 0.1, 0.08, 500); }
    for (const e of g.ev) {
      if (SE[e.k]) SE[e.k](e);
      if (e.k === "rec") { bits(cx, FOOT - 16, 5, ["#fff0a8", "#f05840"], 70); } if (e.k === "line") say("曲が のびた", "#ffe08a"); if (e.k === "boost") say(`すべり ${e.n}`, "#8fe0ff"); if (e.k === "bump") { shake = 0.2; bits(cx, FOOT - 14, 12, ["#f07830", "#fff4e8", "#c8a468"], 120, 110); }
      if (e.k === "crash") { shake = 0.45; bits(cx, FOOT - 16, 22, ["#ffffff", "#ffe08a", "#8c6046"], 150, 130); } if (e.k === "gate") { old = th0; fade = 1; fx.push({ k: "area", n: P.STAGE[e.th].n, t: 0, l: 2.2 }); say(`曲 +${e.n}`, "#ffe08a"); }
      if (e.k === "warn" && !demo) say("曲が おわる", "#ff8a7a");
      if ((e.k === "goal" || e.k === "end") && !demo) { mode = "over"; if (e.k === "goal") { been |= 1 << (g.th - 6); try { localStorage.setItem(KEY + "-g", been); } catch (_) {} } g.old = hi; if (g.score > hi) { hi = g.score; try { localStorage.setItem(KEY, hi); } catch (_) {} } label(); }
    }
    if (g.slide && !(Math.random() > dt * 50)) bits(cx + (g.sdir > 0 ? -24 : 24), FOOT - 2, 1, g.slide > 0.55 ? ["#ffd060", "#ff9040"] : ["#e8e4e0"], 40, 40); if (g.off && g.v > 6 && Math.random() < dt * 40) bits(cx + (Math.random() - 0.5) * 50, FOOT, 1, [LOOK[g.th].g[1], LOOK[g.th].fog], 50, 60);
    for (const e of fx) { e.t += dt; if (e.k === "bit") { e.x += e.u * dt; e.y -= e.v * dt; e.v -= 260 * dt; } } fx = fx.filter((e) => e.t < e.l);
  }
  const say = (n, c) => { fx = fx.filter((e) => e.k !== "say"); fx.push({ k: "say", n, c, t: 0, l: 0.9 }); };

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
  const spr = (c, a, b, k, flip) => { const w = Math.max(1, Math.round(c.width * k)), h = Math.max(1, Math.round(c.height * k)); if (a + w / 2 < 0 || a - w / 2 > W) return; if (flip) { x.save(); x.translate(Math.round(a), 0); x.scale(-1, 1); x.drawImage(c, -Math.round(w / 2), Math.round(b) - h, w, h); x.restore(); } else x.drawImage(c, Math.round(a - w / 2), Math.round(b) - h, w, h); };
  const pj = []; // 1 こまごとの見え方
  function road() {
    const cam = g.pos - P.PB, base = Math.floor(cam), fr = cam - base, S0 = g.at(g.pos), i0 = Math.floor(g.pos), sm = (k) => { const a = g.at(i0)[k], b = g.at(i0 + 1)[k]; return a + (b - a) * (g.pos - i0); }, cy = sm("y") + 1, cx = sm("c") + g.x * (S0.two && !S0.arm ? 0.9 : 0.86), sc = RD * P.PB, hc = (FOOT - HOR) * P.PB;
    let a = 0, da = 0; { const n = P.PB; for (let i = 0; i < n; i++) { da += g.at(base + i).k * 0.003; a += da; } a = -a; da = 0; } // 車の所で横のずれが 0 になるように
    pj.length = 0; for (let i = 0; i < VIEW; i++) { const s = g.at(base + i), z = Math.max(0.6, i - fr), q = { s, z, i: base + i, x: W / 2 + (s.c - cx + a) * sc / z, y: HOR + (cy - s.y) * hc / z, w: sc / z, sp: s.sp * sc / z, ox: s.arm ? (s.o - s.c) * sc / z : 0, clip: 0 }; pj.push(q); da += s.k * 0.003; a += da; }
    let top = H; for (let i = 3; i < VIEW - 1; i++) {
      const p = pj[i], n = pj[i + 1]; p.clip = top; const y1 = Math.min(top, Math.ceil(p.y)), y2 = Math.ceil(n.y); if (y2 >= y1) continue; const L = LOOK[p.s.th].m, f = Math.min(11, Math.floor(i / VIEW * 12.5)), alt = (Math.floor(p.i / 3) & 1), G = L["g" + alt][f], E = L["e" + alt][f], Rd = L["r" + alt][f], two = p.s.two, dy = p.y - n.y || 1;
      for (let y = Math.max(TOP, y2); y < y1; y++) {
        const t = (p.y - y) / dy, X = p.x + (n.x - p.x) * t, w = p.w + (n.w - p.w) * t, sp = p.sp + (n.sp - p.sp) * t; x.fillStyle = G; x.fillRect(0, y, W, 1);
        const C = !two ? [X] : p.s.arm ? [X, X + p.ox + (n.ox - p.ox) * t] : [X - sp, X + sp]; const line = (c, a, b) => { const l = Math.max(0, Math.round(a)), r = Math.min(W, Math.round(b)); if (r > l) { x.fillStyle = c; x.fillRect(l, y, r - l, 1); } };
        for (const c of C) line(E, c - w * 1.09, c + w * 1.09); if (two && Math.abs(C[1] - C[0]) < w * 2) line(Rd, Math.min(...C), Math.max(...C)); for (const c of C) line(Rd, c - w, c + w);
        if (two && Math.abs(C[1] - C[0]) < w * 1.9) { const a = Math.min(...C), b = Math.max(...C); line(L.l[f], a - w * 0.94, a - w * 0.915); line(L.l[f], b + w * 0.915, b + w * 0.94); if (alt && f < 9) for (const m of b - a > w * 0.6 ? [a - w * 0.33, (a + b) / 2, b + w * 0.33] : [a - w * 0.33, b + w * 0.33]) line(L.l[f], m - w * 0.014, m + w * 0.014); } else for (const c of C) { line(L.l[f], c - w * 0.94, c - w * 0.915); line(L.l[f], c + w * 0.915, c + w * 0.94); if (alt && f < 9) for (const u of [-0.33, 0.33]) line(L.l[f], c + w * (u - 0.014), c + w * (u + 0.014)); }
      }
      top = y1 < top ? Math.min(top, Math.max(TOP, y2)) : Math.max(TOP, y2);
    }
    for (let i = VIEW - 2; i > 3; i--) { // 物は奥から
      const p = pj[i], s = p.s, k = p.w / RD, L = LOOK[s.th]; if (p.y > H + 200) continue; const at = (c, u, o) => { x.globalAlpha = i > VIEW - 14 ? (VIEW - i) / 14 : 1; const X = p.x + u * p.w; if (p.y > p.clip) { x.save(); x.beginPath(); x.rect(0, 0, W, p.clip); x.clip(); spr(c, X, p.y, k * (o || 1), u > 1 && u !== 0 && c !== SP.mon && !/kanban/.test(c.n || "")); x.restore(); } else spr(c, X, p.y, k * (o || 1), u > 1); x.globalAlpha = 1; };
      for (const o of s.side) { if (o.arrow) { spr(SP.ya, p.x + o.x * p.w, Math.min(p.y, p.clip), k, o.arrow < 0); continue; } const T = o.far ? L.farS : L.side; if (!T.length) continue; let n = T[Math.floor(o.n * T.length * 0.999)]; const m = Math.floor(o.n * 97) % 3; if (n === "kanban") { n += m; spr(SP[n], p.x + o.x * p.w, Math.min(p.y, p.clip), k); continue; } if (n === "biru") n += m % 2; at(SP[n], o.x + (n.startsWith("biru") || n === "tank" || n === "matsu" || n === "tetto" ? Math.sign(o.x) * 0.35 : n === "ran" ? 0 : 0), 1); }
      for (const o of s.ob) { if (o.k === "rec") { if (!o.hit) at(SP["rec" + [0, 1, 2, 1][Math.floor(tm * 9 + o.i) % 4]], o.x, 0.9); } else if (!o.fly) { if (o.k === "kusa") { if (!o.hit) at(SP["korogari" + Math.floor(tm * 8) % 2], o.x * 1.0001); } else at(SP[o.k], o.x); } }
      if (g.fork && s.two && p.i === g.fork.a + P.WID + 34) spr(SP.wakare, p.x + (s.arm ? -s.arm * s.sp : 0) * p.w, Math.min(p.y, p.clip), k);
      for (const q of g.gate) if (p.i === q.at) spr(SP.mon, p.x, Math.min(p.y, p.clip), k); if (g.goal && p.i === g.goal + 86) spr(SP["goal" + s.th], p.x, Math.min(p.y, p.clip), k * 1.7);
    }
  }
  function car() {
    const cx = Math.round(carX()), lean = g.dir * (g.slide ? 7 : 3), v = g.v / P.V, j = g.v > 3 && Math.floor(tm * 24) % 2 ? 1 : 0, wob = g.wob > 0 || g.off ? Math.round(Math.sin(tm * 60) * 2) : 0, up = g.spin > 0 ? Math.abs(Math.sin(g.spin * 5.7)) * 16 : 0, y = FOOT - 38 - up;
    x.globalAlpha = 0.35; R("#0c0a1c", cx - 30, FOOT - 4, 60, 5); x.globalAlpha = 1;
    const put = (a, w, h, X0, Y0, s, top) => { for (let i = 0; i < h; i += 2) x.drawImage(art, a, i, w, Math.min(2, h - i), Math.round(X0 + s * (top - i) / 40), Math.round(Y0 + i), w, Math.min(2, h - i)); };
    if (g.spin > 0) { x.save(); x.translate(cx, y + 20); x.rotate(Math.sin(g.spin * 11) * 0.35); x.drawImage(art, 0, 0, 64, 39, -32, -20, 64, 39); x.restore(); x.drawImage(art, 70, 0, 48, 34, cx - 24, Math.round(y - 26 - up), 48, 34); return; } // ころぶと、きーがはねる
    put(0, 64, 39, cx - 32 + wob, y + j, lean, 38);
    const flat = g.st === "run" && v > 0.9; if (flat) put(124, 57, 16, cx - 28 + wob, y - 7 + j, lean * 1.4, 45); else put(70, 48, 34, cx - 24 + wob, y - 26 + j, lean * 1.4, 64); // 速いと、きーは背中に張り付く(D122)
    if (g.boost > 0) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) R(["#fff4c0", "#ffd060", "#ff9040", "#d85030"][i], cx + s * 12 - 4 + i, y + 36 + i * 3 + j, 8 - i * 2, 4);
  }
  function juke() { // 曲えらび: 灯りの落ちた店の、ジュークボックス
    R("#16101f", 0, TOP, W, H); for (let b = 0; b < 5; b++) for (let a = -8; a < 18; a++) { const y = 218 + b * b * 3 + b * 5, h = 6 + b * 6, w = 18 + b * 7; R((a + b) % 2 ? "#2c2234" : "#1e1828", W / 2 + (a - 5) * w, y, w, h + 5); } R("#241a30", 0, TOP, W, 190); for (let a = 0; a < W; a += 16) R("#2a1f38", a, TOP, 1, 190); R("#3a2a44", 0, 206, W, 4);
    const C = [["#ff7048", "#ffd060"], ["#40b8d8", "#a0f0e0"], ["#c070e0", "#ffb0d0"]][pickN], cx = W / 2, pu = 0.5 + 0.5 * Math.sin(tm * TUNE[pickN].b / 60 * 6.283); x.globalAlpha = 0.1 + pu * 0.06; for (const r of [120, 98, 78]) for (let y = -r; y < r; y += 1) { const w = Math.sqrt(r * r - y * y); if (150 + y > TOP) R(C[0], cx - w, 150 + y, w * 2, 1); } x.globalAlpha = 1;
    const arch = (r, t, c) => { for (let y = t; y < 244; y++) { const d = y - t, w = d < r ? Math.sqrt(r * r - (r - d) * (r - d)) : r; R(c, cx - w, y, w * 2, 1); } }; arch(66, 68, "#0c0814"); arch(64, 70, "#7c4830"); arch(61, 73, "#a86840"); arch(57, 77, C[0]); arch(54, 80, C[1]); arch(51, 83, C[0]); arch(48, 86, "#3a2028"); arch(45, 89, "#1c1220");
    for (let i = 0; i < 16; i++) { const y = 240 - ((i * 23 + tm * 22) % 118); for (const s of [-1, 1]) R("#ffffff", cx + s * 54 + (i % 3) - 1, y, 2, 2); } // 泡
    { const by = 128; for (let b = -13; b <= 13; b++) { const w = Math.sqrt(Math.max(0, 1 - b * b / 170)) * 38; R("#0a0810", cx - w, by + b, w * 2, 1); if (Math.abs(b) < 10 && b % 3 === 0) R("#342c44", cx - w * 0.86, by + b, w * 1.72, 1); } for (let b = -5; b <= 5; b++) { const w = Math.sqrt(1 - b * b / 30) * 14; R(C[0], cx - w, by + b, w * 2, 1); } const t = tm * 5; R("#fff4d8", cx + Math.cos(t) * 9 - 1, by + Math.sin(t) * 3, 3, 1); R("#fff4d8", cx - 1, by, 2, 1); R("#c8c0d0", cx + 30, by - 18, 4, 16); R("#c8c0d0", cx + 14, by - 5, 18, 3); }
    R("#0c0814", cx - 47, 146, 94, 54); for (let i = 0; i < 3; i++) { const y = 148 + i * 17, on = i === pickN; R(on ? mix(C[0], "#1c1428", 0.35) : "#2c2438", cx - 45, y, 90, 16); if (on) { R(C[1], cx - 45, y, 90, 1); R(C[1], cx - 45, y + 15, 90, 1); } text(P.SONG[i].n, cx, y - 2, on ? "#ffffff" : "#8c8098"); }
    for (let i = 0; i < 9; i++) R(i % 2 ? "#c89858" : "#7c4830", cx - 42 + i * 9.4, 206, 8, 32); R("#e8c080", cx - 44, 203, 88, 3); R("#0c0814", cx - 70, 242, 140, 6);
    text("◀", 24, 128, "#ffe08a"); text("▶", W - 24, 128, "#ffe08a"); text("曲を えらぶ", cx, TOP + 8, "#fff4d8"); const N = ["はやい。曲は みじかい", "ふつう", "おそい。曲は ながい"]; R("rgba(12,8,20,.8)", 0, 248, W, 32); text(N[pickN], cx, 255, "#ffffff");
  }
  function draw() {
    x.imageSmoothingEnabled = false; x.globalAlpha = 1; const th = g.th, L = LOOK[th];
    if (mode === "select") juke(); else {
      x.save(); if (shake > 0) x.translate(Math.floor(tm * 60) % 2 ? 2 : -2, Math.floor(tm * 47) % 2);
      const pan = (Q) => { x.drawImage(Q.c, 0, 0); const o = ((Math.round(back) % FW) + FW) % FW; for (const s of [0, FW]) if (s - o < W) x.drawImage(Q.f, s - o, HOR - 78); }; pan(L); if (fade > 0) { x.globalAlpha = fade; pan(LOOK[old]); x.globalAlpha = 1; } R(L.m.g0[11], 0, HOR + 2, W, H);
      road(); car(); for (const f of fx) if (f.k === "bit") R(f.c, f.x, f.y, f.z, f.z);
      if (L.rain) for (let i = 0; i < 70; i++) { const s = 200 + noise(i) * 160, a = ((noise(i + 60) * 300 - tm * 60) % 300 + 300) % 300 - 14, b = TOP + (noise(i + 30) * 260 + tm * s) % (H - TOP); R("#a8b8bc", a, b, 1, 7); } if (L.snow) for (let i = 0; i < 60; i++) { const p = ((noise(i + 5) + tm * (0.25 + g.v / P.V * 0.7)) % 1), t = noise(i) * 6.283, d = 14 + p * p * 210; R("#ffffff", W / 2 + Math.cos(t) * d, HOR - 10 + Math.sin(t) * d, 1 + p * 2, 1 + p * 2); }
      x.restore();
    }
    for (const f of fx) if (!demo && f.k === "say") text(f.n, W / 2, 196 - f.t * 14, f.c); else if (!demo && f.k === "area") text(f.n, W / 2, 62, "#ffffff");
    // 上の帯: 点、曲ののこり、速さ、いちばん
    R("#1c1428", 0, 0, W, TOP); const n4 = (v) => String(Math.floor(v)).padStart(6, "0"); text(n4(mode === "select" ? 0 : g.score), 3, 2, "#ffffff", "left"); text(n4(Math.max(hi, demo ? 0 : g.score)), W - 3, 2, "#8fe0ff", "right");
    if (mode !== "select") { const lo = g.left < 10, c = lo && Math.floor(tm * 4) % 2 ? "#ff5a4a" : lo ? "#ffb0a0" : "#ffe08a"; x.drawImage(SP["rec" + (g.st === "run" ? [0, 1, 2, 1][Math.floor(tm * 6) % 4] : 0)], 60, 3, 16, 16); R("#f4ecd8", 80, 5, 54, 12); R("#1c1428", 81, 6, 52, 10); R(c, 82, 7, Math.round(Math.min(1, g.left / 45) * 50), 8); text(String(Math.ceil(g.left)), 138, 2, c, "left"); text(String(g.kmh()), 206, 2, g.boost > 0 ? "#8fe0ff" : "#ffffff", "right"); }
    const band = (a, h) => { R("rgba(28,16,40,.78)", 0, a, W, h); R("#ffe08a", 0, a, W, 1); R("#ffe08a", 0, a + h - 1, W, 1); };
    if (mode === "title") { band(40, 116); x.drawImage(art, 0, 44, 256, 80, 8, 42, 256, 80); if (Math.floor(tm * 1.6) % 3) text(touch() ? "おすと はじまる" : "Z で はじまる", W / 2, 128); if (been) text(`行き先 ${[0, 1, 2, 3].filter((i) => been >> i & 1).length}/4`, W / 2, 160, "#8fe0ff"); }
    else if (mode === "over" && g.overT > (g.st === "goal" ? 3.6 : 0.8)) {
      const go = g.st === "goal"; band(30, 180); x.drawImage(art, 0, go ? 128 : 180, 256, 48, 8, 32, 256, 48); text(go ? P.STAGE[g.th].goal : "曲が おわった", W / 2, 80, "#ffe08a"); text(go ? "あかりは ついている" : `${P.STAGE[g.th].n}で とまった`, W / 2, 100, "#ffffff"); text(`${g.score}てん` + (g.score > g.old ? "  いちばん" : ""), W / 2, 122, g.score > g.old ? "#8fe0ff" : "#ffffff");
      const dot = (lv, i) => [66 + lv * 46, 164 + (i - lv / 2) * 13]; for (let lv = 0; lv < 3; lv++) for (let i = 0; i <= lv; i++) for (const d of [0, 1]) { const [a, b] = dot(lv, i), [c, e] = dot(lv + 1, i + d), on = g.path[lv] === P.id(lv, i) && g.path[lv + 1] === P.id(lv + 1, i + d); for (let u = 0; u <= 46; u += 1) R(on ? "#ffe08a" : "#5c5070", a + u, b + (e - b) * u / 46, 1, on ? 2 : 1); } for (let lv = 0; lv < 4; lv++) for (let i = 0; i <= lv; i++) { const [a, b] = dot(lv, i), on = g.path.includes(P.id(lv, i)); R("#1c1428", a - 4, b - 4, 9, 9); R(on ? "#ffe08a" : "#7c7094", a - 3, b - 3, 7, 7); if (lv === 3 && been >> i & 1) R("#f05840", a - 1, b - 1, 3, 3); }
      if (g.overT > (go ? 4.4 : 2.2) && Math.floor(tm * 1.6) % 3) { R("rgba(28,16,40,.78)", 0, 212, W, 22); text("もう 1 曲?", W / 2, 214, "#ffe08a"); }
    }
    else if (paused) { band(92, 82); text("とまっている", W / 2, 99, "#8fe0ff"); text(touch() ? "おすと つづける" : "Z で つづける", W / 2, 124); text(touch() ? "B で やめる" : "X で やめる", W / 2, 148, "#ffb0a0"); }
    else if (mode === "play" && !demo && (g.st === "ready" || (g.lv === 0 && g.pos < 210))) { band(28, 66); text("曲が 鳴っているあいだ 走る", W / 2, 33, "#ffffff", "center", 14); text(touch() ? "◀ ▶ で まがる" : "← → で まがる", W / 2, 52, "#ffe08a", "center", 14); text(touch() ? "きつい所は すべるも おす" : "きつい所は Z も おす", W / 2, 71, "#8fe0ff", "center", 14); }
    else if (mode === "play" && !demo && g.fork && !g.fork.done && g.pos > g.fork.a - 110) { const a = P.STAGE[P.id(g.lv + 1, g.ix)].n, b = P.STAGE[P.id(g.lv + 1, g.ix + 1)].n; band(28, 28); text("◀ " + a, 8, 32, g.x < 0 ? "#ffe08a" : "#a8a0b8", "left"); text(b + " ▶", W - 8, 32, g.x >= 0 ? "#ffe08a" : "#a8a0b8", "right"); }
  }
  function fit() { const v = $("view"), r = self.devicePixelRatio || 1, m = Math.min(v.clientWidth / W, v.clientHeight / H), q = Math.floor(m * r) / r, k = q >= m * 0.86 ? q : m; cv.style.width = W * k + "px"; cv.style.height = H * k + "px"; }
  addEventListener("resize", fit);

  let last = 0, acc = 0;
  function loop(t) {
    const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; tm += dt;
    if (!paused) { acc += dt; while (acc >= 1 / 60) { step(1 / 60); acc -= 1 / 60; } }
    draw(); requestAnimationFrame(loop);
  }
  self.PDT = { get g() { return g; }, get mode() { return mode; }, get paused() { return paused; }, step, draw, bot(k) { demo = k; }, reset(s) { g = P.create(s); fx = []; mode = "play"; back = old = fade = 0; } }; // 確かめ用
  label(); fit();
  Promise.all([art.decode(), document.fonts.load("16px DotGothic16", "曲").catch(() => {})]).then(() => { build(); fit(); requestAnimationFrame(loop); tell("ready"); });
})();
