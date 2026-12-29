// 断片: 本栖湖の長門。湖畔の通りの、土産物屋と旅館のあいだの切妻の家(戸が開いている)はゲームセンター(todo 335、D767〜D776)
// 中はだれもいない。台はだれもいない画面にデモを流し続ける。テーブル台の「ぼぎ雀」(麻雀風、麻雀そのものではない D768、D770)で遊べる。
// 奥の裏口は裏庭に出る(D772)。ぼぎ雀の半荘で 1 位になるとあく(D786、D804。裏庭と、あく場面は nagato_uraniwa.js)。
// 絵は docs/record/2026-11-19/gamecen/(Pro 3 案、75 回分。案 1 を使う D776)。自販機を横向きにして、部屋ごと頼み直した(D813、docs/record/2026-11-20/gc_redo/)。ぼぎ雀の画面は docs/record/2026-11-19/bogijan/(D774)
// field/worlds/ のファイルは index.html の順に読む。上のファイルで決めた名前(T、kGrid、NG_KOHAN、ngRyoCut など)をそのまま使う
"use strict";

// ---- 湖畔の通り: 開いた戸の前で調べると中へ ----
NG_KOHAN.spawns.gamecen = { x: 855, y: 11.7 * T, facing: "south" }; // ゲームセンターから出てきた所
NG_KOHAN.objects.push({
  id: "gamecen",
  x: 855,
  y: 11.0 * T,
  w: 1,
  h: 1,
  headY: 40,
  range: 1.4 * T,
  draw() {},
  interact: (api) => api.warp("gamecen", "door"),
});

// ---- ゲームセンターの中(15 × 10 マス、北を向いて見る。手前の南がガラス戸)----
// 奥の壁ぞいの台(r0〜3)、西の壁の台(c0〜1)、東の長いす(c14)と自販機(c13〜14 の r7〜9)は歩かない。まん中のテーブル台といすは物の当たりで
// 奥の一番左の台の前(c0〜1 の r4)も歩ける。西の奥の台の陰に入る(12-29、gcWest)
const NG_GC_WALK = (c, r) => (r === 4 && c <= 1) || r >= 4 && r <= 9 && c >= 2 && c <= 13 && !(c >= 13 && r >= 7);
// 台の画面(デモが流れている)。[x, y, w, h]。絵の画面に合わせた
const NG_GC_SCREENS = [
  [21, 74, 30, 21], [69, 74, 30, 21], [117, 74, 30, 21], [165, 74, 30, 21], [213, 74, 30, 21], // 奥の 5 台
  // 西の壁の 3 台の画面は、奥からルート(ngGcRoute)、すれすれ(ngGcSure)、単結晶(ngGcKesshou)
];
// デモの光: 走査線の明るい帯が流れ、ときどき色がまたたく。台ごとに速さをずらす
function ngGcDemo(ctx, ox, oy, t) {
  NG_GC_SCREENS.forEach(([x, y, w, h], i) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.round(ox + x), Math.round(oy + y), w, h);
    ctx.clip();
    const sp = 9 + ((i * 7) % 5) * 3;
    const by = y + ((t * sp + i * 11) % (h + 8)) - 4;
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(Math.round(ox + x), Math.round(oy + by), w, 2);
    const k = Math.floor(t * 2 + i * 1.7);
    if ((k * 7 + i) % 5 === 0) {
      ctx.fillStyle = ["rgba(255, 90, 90, 0.18)", "rgba(90, 200, 255, 0.18)", "rgba(255, 230, 90, 0.16)", "rgba(120, 255, 140, 0.16)"][(k + i) % 4];
      ctx.fillRect(Math.round(ox + x), Math.round(oy + y), w, h);
    }
    ctx.restore();
  });
  // ぼぎ雀の台の画面: ゆっくり明るさが息をする
  ctx.fillStyle = `rgba(160, 255, 180, ${0.05 + 0.04 * Math.sin(t * 1.3)})`;
  ctx.fillRect(Math.round(ox + 300), Math.round(oy + 163), 54, 28);
}
// ぼぎ合戦の台(D1075)の画面 30 × 19。まん中の火へ、両方から寄って、ぶつかって、散る。絵は使わず点で描く
const NG_GC_GASSEN = [[1, 0], [0, 4], [2, 8]]; // [出おくれ, 段]
function ngGcGassen(ctx, x, y, t) {
  x = Math.round(x);
  y = Math.round(y);
  const px = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  const u = (t % 9) / 9;
  const go = u < 0.55 ? u / 0.55 : u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.2); // 寄る、ぶつかる、散る
  px("#39404a", 1, 0, 28, 19);
  px("#39404a", 0, 1, 30, 17);
  for (let i = 1; i < 6; i++) px("#434b56", i * 5, 1, 1, 17);
  const f = Math.floor(t * 6) % 2;
  px("#7a3a26", 14, 10, 3, 3);
  px("#ff9a3c", 14, 8, 3, 2);
  px("#ffe08a", 14 + f, 7, 1, 2);
  NG_GC_GASSEN.forEach(([late, row], i) => {
    const d = Math.round(Math.max(0, go * 10 - late));
    const hop = go > 0 && go < 1 && (Math.floor(t * 5) + i) % 2 ? 1 : 0;
    px("#ffe08a", 1 + d, 4 + row - hop, 2, 2);
    px("#ffa8c4", 27 - d, 4 + row - hop, 2, 2);
  });
  if (u > 0.55 && u < 0.7 && Math.floor(t * 8) % 2) px("rgba(255, 255, 255, 0.35)", 11, 3, 9, 12);
  px("rgba(255, 255, 255, 0.08)", 0, 1 + (Math.floor(t * 7) % 17), 30, 1);
}
// すずめおいの台(D1096、奥の右はし)の画面 30 × 21。列がゆれ、1 羽が弧をえがいて畑へ下りて、帰る
function ngGcSuzume(ctx, x, y, t) {
  x = Math.round(x);
  y = Math.round(y);
  const px = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  px("#3a0f22", 1, 0, 29, 21);
  px("#3a0f22", 0, 1, 31, 19);
  px("#8c1c2c", 0, 6, 31, 4);
  px("#e0601c", 0, 10, 31, 3);
  px("#140a14", 0, 13, 31, 7);
  px("#140a14", 1, 20, 30, 1);
  px("#140a14", 3, 12, 6, 1);
  px("#140a14", 19, 12, 8, 1);
  const s = Math.round(Math.sin(t * 0.9) * 2), u = (t % 6) / 6, f = Math.floor(t * 3) % 2;
  const bird = (a, b, up, c) => { px(c, a, b, 3, 1); px("#fff4d8", a + 1, b + 1, 1, 1); px(c, a - 1, b + (up ? -1 : 1), 1, 1); px(c, a + 3, b + (up ? -1 : 1), 1, 1); };
  for (let c = 0; c < 4; c++) if (c !== 2) bird(5 + s + c * 6, 4, (c + f) % 2, c === 1 ? "#dfe8ff" : "#c9814a");
  for (let i = 0; i < 7; i++) if (i !== 5 || u < 0.45) px("#ff9a1c", 2 + i * 4, 18, 2, 2);
  const q = u < 0.45 ? u / 0.45 : Math.max(0, 1 - (u - 0.45) / 0.45); // 下りる、帰る
  const bx = Math.round(17 + s * (1 - q) + q * 4 + Math.sin(q * Math.PI) * 4), by = Math.round(4 + q * 12);
  bird(bx, by, u < 0.45 || f, "#c9814a");
  if (u > 0.45 && q > 0) px("#ff9a1c", bx, by + 2, 2, 1);
  const kx = 10 + Math.round(Math.sin(t * 1.4) * 6); // かかし: 笠、腕、着物、竹
  px("#e0b060", kx - 1, 11, 5, 1);
  px("#c9ad84", kx + 1, 12, 1, 1);
  px("#6f8fb8", kx - 2, 13, 7, 1);
  px("#6f8fb8", kx, 14, 3, 2);
  px("#7fa03c", kx + 1, 16, 1, 1);
  px("#ffe08a", kx, 9 - (Math.floor(t * 14) % 8), 3, 1);
}
// ポックメンの台(D1105、奥の右から 2 番め)の画面 30 × 21。光る線の町で、3 人つながったポックメンを、紫のおばけが光の壁を残しながら追う
function ngGcPocmen(ctx, x, y, t) {
  x = Math.round(x);
  y = Math.round(y);
  const px = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  px("#04060f", 1, 0, 29, 21);
  px("#04060f", 0, 1, 31, 19);
  for (const [a, b] of [[6, 7], [13, 7], [20, 7], [6, 12], [13, 12], [20, 12]]) { px("#4d8dff", a, b, 5, 3); px("#0a1230", a + 1, b + 1, 3, 1); }
  const at = (u) => { u = ((u % 72) + 72) % 72; return u < 24 ? [3 + u, 4] : u < 36 ? [27, 4 + u - 24] : u < 60 ? [27 - (u - 36), 17] : [3, 16 - (u - 60)]; };
  const u = (t * 9) % 72;
  for (let i = Math.floor(u / 4) + 1; i < 18; i++) { const [a, b] = at(i * 4); px("#8ab4ff", Math.round(a), Math.round(b), 1, 1); }
  const g = u - 16 + Math.sin(t * 0.7) * 2;
  for (let i = 1; i < 16; i++) { const [a, b] = at(g - i); px(i < 11 ? "#ff7a1e" : "#8a3a14", Math.round(a), Math.round(b), 1, 1); }
  const [gx, gy] = at(g).map(Math.round), [kx, ky] = at(u).map(Math.round);
  px("#965ad6", gx - 1, gy - 1, 3, 3);
  px("#fff0c8", gx, gy - 1, 1, 1);
  for (const i of [6, 3]) { const [a, b] = at(u - i); px("#b87a28", Math.round(a) - 1, Math.round(b) - 1, 2, 3); }
  px("#e6b03c", kx - 1, ky - 1, 3, 3);
  px("#78141e", kx + 1, ky, 1, Math.floor(t * 6) % 2);
}
// ルートの台(D1113、西の壁のいちばん奥)の、ななめに見える画面。背景の絵の画面の形 [左, 幅] を、上の行(y 137)から。道が左右にうねる
const NG_GC_ROUTE = [[31, 1], [31, 1], [30, 2], [30, 3], [30, 3], [30, 4], [30, 4], [30, 5], [30, 5], [30, 6], [30, 6], [30, 6], [29, 8], [29, 8], [29, 8], [29, 8], [29, 8], [30, 7], [30, 7], [31, 6], [31, 6], [32, 5], [32, 4], [33, 3], [33, 3], [33, 3], [34, 2], [34, 2]];
function ngGcRoute(ctx, x, y, t) {
  x = Math.round(x);
  y = Math.round(y);
  const L = [["#4a86b8", "#96c4da", "#4c7a44"], ["#803c70", "#f09860", "#b86048"], ["#142048", "#344874", "#12284c"]][Math.floor(t / 6) % 3], bend = Math.sin(t * 0.8);
  NG_GC_ROUTE.forEach(([a, w], i) => {
    const px = (c, p, n) => { const l = Math.max(0, Math.round(p)), e = Math.min(w, Math.round(p + n)); if (e > l) { ctx.fillStyle = c; ctx.fillRect(x + a + l, y + 137 + i, e - l, 1); } };
    px(i < 5 ? L[0] : i < 10 ? L[1] : L[2], 0, w);
    if (i < 10) return;
    const d = (i - 10) / 17, hw = w * (0.08 + d * 0.42), c = w / 2 + bend * (1 - d) * (1 - d) * w * 0.35;
    px("#6a6670", c - hw, hw * 2);
    if ((i + Math.floor(t * 12)) % 4 < 2) px("#e8e4d8", c - 0.5, 1);
    if (i > 19 && i < 23) px("#f3e3b2", c - 1, 2);
    if (i > 22 && i < 25) px("#4a2c20", c - 1, 2);
  });
}
// きこりまっしぐらの台(D1112、奥の左から 2 番め)の画面 30 × 21。きこりが走り、来た岩を跳びこす
function ngGcKikori(ctx, x, y, t) {
  x = Math.round(x);
  y = Math.round(y);
  const px = (c, a, b, w, h) => { const l = Math.max(0, Math.round(a)), e = Math.min(30, Math.round(a + w)); if (e > l) { ctx.fillStyle = c; ctx.fillRect(x + l, y + b, e - l, h); } };
  px("#86b2da", 0, 0, 30, 9);
  px("#b8d6ea", 0, 9, 30, 7);
  const m = (t * 3) % 30, f = (t * 9) % 15;
  for (const o of [0, 30]) { px("#e8f2f8", 8 - m + o, 6, 5, 2); px("#e8f2f8", 5 - m + o, 8, 11, 8); px("#dceaf4", 22 - m + o, 9, 7, 7); }
  for (const o of [0, 15, 30]) { px("#7a5a44", 7 - f + o, 10, 1, 6); px("#2f7a3c", 4 - f + o, 9, 7, 2); px("#ffffff", 5 - f + o, 8, 5, 1); }
  px("#ffffff", 0, 16, 30, 2);
  px("#5e4644", 0, 18, 30, 3);
  const u = (t * 0.6) % 1, k = 34 - u * 44, h = Math.abs(k - 7) < 9 ? Math.round(6 * (1 - Math.pow((k - 7) / 9, 2))) : 0, b = 16 - h; // 岩と、跳ぶ高さ
  px("#6c6874", k, 13, 4, 3);
  px("#ffffff", k, 12, 3, 1);
  px("#ff9a2a", k + 14, 9, 2, 2);
  px("#f9c0e3", 5, b - 6, 5, 5); // きこり: 頭、耳、鼻、目、背のリモコン、足
  px("#e082ac", 5, b - 7, 1, 1);
  px("#e082ac", 9, b - 4, 2, 2);
  px("#2b0d35", 8, b - 5, 1, 1);
  px("#56516d", 4, b - 4, 1, 2);
  px("#b6517b", h || Math.floor(t * 9) % 2 ? 5 : 6, b - 1, 1, 1);
  px("#b6517b", h || Math.floor(t * 9) % 2 ? 9 : 8, b - 1, 1, 1);
}
// ペンギンと鉄瓶の台(D1108、奥のまん中)の画面 30 × 21。ペンギンが氷を押し、すべった氷が鉄瓶をつぶす
function ngGcPenguin(ctx, x, y, t) {
  x = Math.round(x);
  y = Math.round(y);
  const px = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  px("#dcecf6", 1, 0, 29, 21);
  px("#dcecf6", 0, 1, 31, 19);
  const ice = (a, b) => { px("#4c95d2", a, b, 4, 4); px("#86cdf4", a, b, 4, 3); px("#f4fdff", a, b, 2, 1); };
  for (const [a, b] of [[3, 2], [7, 2], [15, 2], [23, 2], [23, 6], [3, 15], [11, 15], [15, 15], [23, 15]]) ice(a, b);
  const u = t % 5, push = u > 1.6, kx = 22 - Math.min(1.6, u) * 2, bx = push ? Math.min(26, 9 + (u - 1.6) * 34) : 9; // 寄る、押す、つぶす
  const wx = Math.round(Math.min(6, 1 + u * 4)), hop = !push && Math.floor(t * 8) % 2 ? 1 : 0;
  ice(Math.round(bx), 9);
  px("#262c4e", wx, 9 - hop, 3, 4); // ペンギン: 頭、腹、くちばし、マフラー
  px("#fafcff", wx + 1, 11 - hop, 2, 2);
  px("#ffa028", wx + 3, 10 - hop, 1, 1);
  px("#e23c3c", wx, 11 - hop, 2, 1);
  if (bx < kx - 3) { const a = Math.round(kx), red = u > 0.8; px("#34303f", a, 9, 1, 2); px("#34303f", a + 3, 9, 1, 2); px("#34303f", a, 8, 4, 1); px("#34303f", a, 11, 4, 2); px(red ? "#f0461a" : "#34303f", a, 12, 4, 1); if (Math.floor(t * 5) % 2) px("#ffffff", a - 1, 7, 1, 1); }
  else if (u < 2.6) for (let i = 0; i < 6; i++) px(i % 2 ? "#ffffff" : "#ff7a1e", Math.round(kx + 1 + Math.cos(i) * (u - 1.8) * 9), Math.round(10 + Math.sin(i) * (u - 1.8) * 9), 1, 1);
}
// 単結晶の台(D1109、西の壁のいちばん手前)の、ななめに見える画面。背景の絵の画面の形 [左, 幅] を、上の行(y 222)から。土の中の結晶に、玉がはね返る
const NG_GC_KES = [[23, 1], [23, 2], [22, 3], [22, 4], [22, 4], [22, 5], [22, 6], [22, 6], [22, 7], [22, 7], [22, 7], [21, 9], [21, 9], [21, 9], [22, 8], [22, 8], [22, 8], [23, 7], [23, 7], [23, 7], [24, 6], [24, 5], [26, 3], [26, 3], [26, 3], [27, 2], [28, 1], [28, 1]];
function ngGcKesshou(ctx, x, y, t) {
  x = Math.round(x);
  y = Math.round(y);
  const u = (t * 0.45) % 2, k = u < 1 ? u : 2 - u, by = 6 + Math.round(k * 16), bx = 0.25 + Math.abs(((t * 0.31) % 2) - 1) * 0.5;
  NG_GC_KES.forEach(([a, w], i) => {
    if (!w) return;
    const px = (c, p, n) => { const l = Math.max(0, Math.round(p)), e = Math.min(w, Math.round(p + n)); if (e > l) { ctx.fillStyle = c; ctx.fillRect(x + a + l, y + 222 + i, e - l, 1); } };
    px(i < 3 ? "#8fc7e8" : "#40322f", 0, w);
    if (i > 4 && i < 15) px("#b67c46", 0, w);
    if (i > 6 && i < 13) { px("#eafcff", w * 0.2, w * 0.6); if (i > 7 && i < 12) px(i < 10 ? "#b8e0ee" : "#6aa8dc", w * 0.2 + 1, w * 0.6 - 2); }
    if (i === 24) px("#f0d070", w * bx - 1, 3);
    if (i === by || i === by + 1) px(u < 1 ? "#ffffff" : "#ff7a3a", w * bx, 1.6);
  });
}
// すれすれの台(D1110、西の壁のまん中)の、ななめに見える画面。単結晶と同じ描き方で、上の行は y 171。夕やけの湖を、機体が上がり下がりする
const NG_GC_SUR = [[26, 2], [26, 3], [26, 3], [26, 4], [26, 4], [26, 5], [26, 5], [26, 6], [26, 6], [26, 7], [24, 9], [24, 9], [24, 9], [24, 9], [24, 9], [24, 9], [26, 7], [26, 7], [27, 6], [28, 5], [28, 4], [29, 3], [29, 3], [30, 2], [30, 2], [30, 2], [31, 1]];
function ngGcSure(ctx, x, y, t) {
  x = Math.round(x);
  y = Math.round(y);
  const py = 11 + Math.round(Math.sin(t * 1.3) * 2.6);
  NG_GC_SUR.forEach(([a, w], i) => {
    const px = (c, p, n) => { const l = Math.max(0, Math.round(p)), e = Math.min(w, Math.round(p + n)); if (e > l) { ctx.fillStyle = c; ctx.fillRect(x + a + l, y + 171 + i, e - l, 1); } };
    px(i < 7 ? "#e88a94" : i < 12 ? "#f6b09c" : i < 16 ? "#fee8b8" : i < 17 ? "#fff6ea" : i < 21 ? "#8e8eb4" : "#465c8c", 0, w);
    if (i > 12 && i < 16) px("#75749c", w * 0.62 - (i - 12), (i - 12) * 2);
    if (i > 16 && (i + Math.floor(t * 5)) % 3 === 0) px("#ffe6b0", (i * 5 + Math.floor(t * 9)) % 9, 2);
    if (i === py - 1) px("#3c4238", w * 0.1, 2);
    if (i === py) { px("#3c4238", w * 0.1, w * 0.7); px("#f0d8ba", w * 0.8, 1); }
  });
}
// ぼぎ札の台(奥の一番左)の画面 30 × 21。緑の台に札が 5 枚、1 枚ずつ裏返り、ときどき、ぴーの札が横切る
const NG_GC_FUDA = ["#ce4630", "#f9efd0", "#2f4a9a", "#f2c94c", "#24603c"];
function ngGcFuda(ctx, x, y, t) {
  x = Math.round(x);
  y = Math.round(y);
  const px = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  px("#24463a", 1, 0, 29, 21);
  px("#24463a", 0, 1, 31, 19);
  const u = t % 8;
  for (let i = 0; i < 5; i++) {
    const v = u < 5 ? (u - i * 0.7) * 5 : (u - 6 - i * 0.2) * 5; // 開く、閉じる
    const w = Math.max(1, Math.round(Math.abs(Math.cos(Math.max(0, Math.min(1, v)) * Math.PI)) * 4)), open = u < 5 ? v > 0.5 : v < 0.5;
    const a = 2 + i * 6 + Math.floor((4 - w) / 2), b = 6 + (i % 2);
    px("#7a171c", a, b, w, 8);
    if (w < 3) continue;
    px(open ? "#f9efd0" : "#ce4630", a, b + 1, w, 6);
    if (open) { px(NG_GC_FUDA[i], a, b + 1 + (i % 3), w, 2); px("#1d1a22", a + 1, b + 5, 2, 2); }
  }
  for (let i = 0; i < 6; i++) px("#1a332b", 3 + i * 4, 17, 3, 3);
  if (u > 5 && u < 6) { const a = Math.round((u - 5) * 34) - 4; if (a >= 0 && a <= 26) { px("#f3a6c0", a, 2, 4, 3); px("#1d1a22", a + 1, 3, 1, 1); } }
}

const NG_GAMECEN = {
  tile: T,
  bg: "#1a1210",
  bgm: "silence", // だれもいない(旅館と同じ)
  map: kGrid(15, 10, (c, r) => !NG_GC_WALK(c, r)),
  legend: K_LEGEND,
  drawGround(ctx, ox, oy, img, api) {
    const bg = api.image("bg_gamecen");
    if (bg) ctx.drawImage(bg, Math.round(ox), Math.round(oy));
    ngGcFuda(ctx, ox + 21, oy + 74, performance.now() / 1000);
    ngGcSure(ctx, ox, oy, performance.now() / 1000);
    ngGcKesshou(ctx, ox, oy, performance.now() / 1000);
    ngGcKikori(ctx, ox + 69, oy + 74, performance.now() / 1000);
    ngGcPenguin(ctx, ox + 117, oy + 74, performance.now() / 1000);
    ngGcPocmen(ctx, ox + 165, oy + 74, performance.now() / 1000);
    ngGcSuzume(ctx, ox + 213, oy + 74, performance.now() / 1000);
    ngGcDemo(ctx, ox, oy, performance.now() / 1000);
  },
  spawns: {
    door: { x: 7.5 * T, y: 8.9 * T, facing: "north" },
    jan: { x: 327, y: 7.75 * T, facing: "north" }, // ぼぎ雀の台の前(いすの手前)
  },
  objects: [
    // きーが奥へ回ると、手前の物がきーより前に来るように、背景から切り出して描く
    // 台といすは、まわりの床をぬいた絵で描く(四角く切ると、うしろに回ったきーに床がかぶる。todo 356。docs/record/2026-11-20/gc_kasanari/)
    // [id, 絵, 物の x(もとの切り抜きの左), 絵の左, 絵の上, 足もと]
    ...[["gcTableL", "tableL", 118, 121, 168, 212], ["gcTableJ", "tableJ", 293, 294, 160, 224], ["gcStoolL", "stoolL", 96, 96, 187, 212], ["gcStoolL2", "stoolL2", 142, 142, 222, 248], ["gcStoolJ", "stoolJ", 314, 314, 217, 244]].map(([id, k, x, ix, y0, base]) => ({
      id, x, y: base, w: 1, h: 1,
      draw(ctx, sx, sy, t, api) { const im = api.image(`fg_gc_${k}`); if (im) ctx.drawImage(im, sx + ix - x, sy - (base - y0)); if (k === "tableL") ngGcGassen(ctx, sx + 23, sy - 38, performance.now() / 1000); },
    })),
    ngRyoCut("gcVend", "bg_gamecen", 434, 204, 46, 320), // 自販機(横向き。部屋の絵ごと頼み直した D813。docs/record/2026-11-20/gc_redo/)
    // 西の壁のいちばん奥の台: 部屋の絵から同じ点のまま切り出し、奥の一番左の台の前に立つきーを陰に隠す(docs/record/2026-12-29/gc_hidari/)
    { id: "gcWest", x: 0, y: 173, w: 1, h: 1, draw(ctx, sx, sy, t, api) { const im = api.image("fg_gc_west"); if (im) ctx.drawImage(im, sx, sy - 61); ngGcRoute(ctx, sx, sy - 173, performance.now() / 1000); } },
    { id: "hWest", x: 26, y: 154, w: 1, h: 1, solid: { w: 52, h: 14 }, draw() {} },
    { id: "hWestL", x: 12, y: 144, w: 1, h: 1, solid: { w: 24, h: 32 }, draw() {} },
    ngRyoCut("gcBench", "bg_gamecen", 436, 134, 44, 226), // 長いす
    // 手前のガラス戸(南の壁)。きーはいつも戸のうしろ。枠は不透明、ガラスは半透明で透けて見える(todo 348。docs/record/2026-11-20/gc_door/)
    { id: "gcDoor", x: 181, y: 320, w: 1, h: 1, draw(ctx, sx, sy, t, api) { const im = api.image("fg_gc_door"); if (im) ctx.drawImage(im, sx, sy - 89); } },
    // 当たり(テーブル台、いす。奥の台の前、西の壁ぎわ、テーブル台の奥と手前のいす)
    { id: "hTableL", x: 155, y: 196, w: 1, h: 1, solid: { w: 66, h: 26 }, draw() {} },
    { id: "hTableJ", x: 327, y: 204, w: 1, h: 1, solid: { w: 60, h: 30 }, draw() {} },
    { id: "hStoolL", x: 108, y: 204, w: 1, h: 1, solid: { w: 18, h: 10 }, draw() {} },
    { id: "hStoolL2", x: 155, y: 240, w: 1, h: 1, solid: { w: 18, h: 10 }, draw() {} },
    ...[[132, 146], [180, 146], [228, 146], [66, 182], [62, 228], [62, 278], [155, 166], [327, 162], [327, 234]].map(([x, y], i) => ({ id: `hStool${i}`, x, y, w: 1, h: 1, solid: { w: 18, h: 10 }, draw() {} })),
    // ぼぎ雀の台: いすの手前に立って調べる。画面が灯ってから、台の画面へ
    {
      id: "bogijan",
      x: 327,
      y: 222,
      iy: 26,
      w: 1,
      h: 1,
      headY: 70,
      range: 30,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => api.warp("jan", "view"));
      },
    },
    // ぼぎ合戦の台(D1075): ぼぎ雀の左の台。いすの手前に立って調べると、台の中のゲームを開く(app/arcade.js、field/gassen/)
    {
      id: "gassen",
      x: 155,
      y: 228,
      iy: 26,
      w: 1,
      h: 1,
      headY: 70,
      range: 30,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => window.bogiArcade.open("./gassen/index.html"));
      },
    },
    // ぼぎ札の台(D1090): 奥の 5 台の左はし。西の台の陰に入って、正面に立って調べる(field/bogifuda/)
    {
      id: "bogifuda",
      x: 36,
      y: 134,
      iy: 26,
      w: 1,
      h: 1,
      headY: 70,
      range: 30,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => window.bogiArcade.open("./bogifuda/index.html", "ぼぎ札"));
      },
    },
    // ルートの台(D1113): 西の壁の 3 台の、いちばん奥。台といすのあいだに立って調べる(field/route/)
    {
      id: "route",
      x: 33,
      y: 143,
      ix: 29, // 立つ所は台の右。となりのきこりの台とは x 76 で分かれる
      iy: 23,
      w: 1,
      h: 1,
      headY: 20,
      range: 20,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => window.bogiArcade.open("./route/index.html", "ルート"));
      },
    },
    // すれすれの台(D1110): 西の壁の 3 台の、まん中。二つのいすのあいだに立って調べる(field/suresure/)
    {
      id: "suresure",
      x: 29,
      y: 171,
      iy: 26,
      w: 1,
      h: 1,
      headY: 14,
      range: 58,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => window.bogiArcade.open("./suresure/index.html", "すれすれ"));
      },
    },
    // 単結晶の台(D1109): 西の壁の 3 台の、いちばん手前。いすの奥に立って調べる(field/kesshou/)
    {
      id: "kesshou",
      x: 27,
      y: 222,
      iy: 26,
      w: 1,
      h: 1,
      headY: 14,
      range: 58,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => window.bogiArcade.open("./kesshou/index.html", "単結晶"));
      },
    },
    // きこりまっしぐらの台(D1112): 奥の 5 台の左から 2 番め(field/kikori/)
    {
      id: "kikori",
      x: 84,
      y: 134,
      ix: 6,
      iy: 26,
      w: 1,
      h: 1,
      headY: 70,
      range: 30,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => window.bogiArcade.open("./kikori/index.html", "きこりまっしぐら"));
      },
    },
    // ペンギンと鉄瓶の台(D1108): 奥の 5 台のまん中(field/penguin/)
    {
      id: "penguin",
      x: 132,
      y: 134,
      iy: 26,
      w: 1,
      h: 1,
      headY: 70,
      range: 30,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => window.bogiArcade.open("./penguin/index.html", "ペンギンと鉄瓶"));
      },
    },
    // ポックメンの台(D1102): 奥の 5 台の右から 2 番め(field/pocmen/)
    {
      id: "pocmen",
      x: 180,
      y: 134,
      iy: 26,
      w: 1,
      h: 1,
      headY: 70,
      range: 30,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => window.bogiArcade.open("./pocmen/index.html", "POCMEN"));
      },
    },
    // すずめおいの台(D1096): 奥の 5 台の右はし。いすの手前に立って調べる(field/suzumeoi/)
    {
      id: "suzumeoi",
      x: 228,
      y: 134,
      iy: 26,
      w: 1,
      h: 1,
      headY: 70,
      range: 30,
      interact: (api) => {
        api.sfx("ok");
        api.later(300, () => window.bogiArcade.open("./suzumeoi/index.html", "すずめおい"));
      },
    },
    // 奥の裏口(裏庭へ D772)。調べたときの動きは nagato_uraniwa.js で決める(優勝するまでは開かない)
    {
      id: "uraguchi",
      x: 418,
      y: 112,
      iy: 22,
      w: 1,
      h: 1,
      headY: 70,
      range: 34,
      interact: (api) => api.sfx("gata"),
    },
  ],
  triggers: [{ id: "out", x: 5.5 * T, y: 9.6 * T, w: 4 * T, h: T, run: (api) => api.warp("kohan", "gamecen") }],
};

// ======== ぼぎ雀(D768、D770、D771、D774、D777〜D784、D794、D795)========
// 牌はぼぎだぢの世界の物: 持ち帰ったおもいで 12 種と、形而アップダウンクイズの変な物 6 種。1 種 4 枚、72 枚(D778)。
// あがりは同じ絵 3 枚の組が 3 つ(ポンとカンした組も数える)。ツモとロン、ポン、カン(D780)、リーチ。親と子、点数、半荘(東南 8 局)。はじめの親はサイコロ(D777)。
// ながれたら、テンパイの人にノーテンの人が 3000 点を払う。親がテンパイなら連荘(D781)。リーチの 1000 点は、ながれても場に残り、次にあがった人が取る(D779)。
// きーの相手 3 人は 7 人から毎回ランダムで、画面の中だけ(D771、D773)。あがっても何ももらえない(D768)。説明は出さず、あがりの役と点だけ出す(D213)
// 操作: 十字キーの左右で牌を選び A で捨てる。上でリーチをつける(もう一度でやめる)。下でカン。ポンを聞かれたら A で鳴く、下でカン、B で見送る。B で台を離れる(勝負の途中は聞く)
// 牌は「絵.スーツ」の文字(例 "mango.h")。おもいでの 4 枚にはトランプのスーツ ♠ ♥ ♦ ♣ を 1 つずつ(D794)。変な物はスーツなし("u1")。
// 組は 2 つ: 刻子(同じ絵 3 枚、スーツは問わない)と、並び(同じスーツのちがうおもいで 3 枚)。変な物は刻子だけ。チーはない。
// 並びは鳴いていない手でだけ作れる(D797。ポンやカンで鳴いたら、刻子でしかあがれない)
// 鳴いた組は { k: 絵, n: 3 か 4, closed: 暗カンなら true, tiles: [牌] }
const BJ_KINDS = ["kori", "hasu", "mango", "fuda", "poppo", "kaizu", "slice", "nouhin", "ribbon", "ame", "kaitou", "ehagaki", "u1", "u2", "u3", "u4", "u5", "u6"];
const BJ_SUITS = ["s", "h", "d", "c"]; // ♠ ♥ ♦ ♣
const bjK = (t) => t.split(".")[0]; // 絵
const bjS = (t) => t.split(".")[1] || null; // スーツ(変な物は null)
const BJ_IMG = (t) => (t[0] === "u" ? bjK(t) : `ic_${bjK(t)}`); // 変な物は形而の絵(u1〜u6)
const BJ_COPIES = 4;
let BJ_HAND = 8; // 配る枚数
let BJ_NEED = 3; // あがりに要る組の数
// 牌の種類(54)。おもいで 12 × スーツ 4、変な物 6
const BJ_TILES = BJ_KINDS.flatMap((k) => (k[0] === "u" ? [k] : BJ_SUITS.map((s) => `${k}.${s}`)));
const bjFullDeck = () => BJ_KINDS.flatMap((k) => (k[0] === "u" ? Array(BJ_COPIES).fill(k) : BJ_SUITS.map((s) => `${k}.${s}`)));
const BJ_FOES = [
  { key: "matryo" }, // マトリョーシカ大
  { key: "matryo_s" }, // マトリョーシカ中
  { key: "crew", crew: true }, // 地上ぼぎクルー(3 羽のうち 1 羽)
  { key: "pi", cell: 64 }, // ぴー(歩きの絵の南向きの 1 こま)
  { key: "chirin" },
  { key: "kikori" },
  { key: "goron" },
];
let BJ_PON_RATE = 1; // 相手が鳴ける牌で鳴く割合
const BJ_STEP = 0.45; // 相手が引いて捨てるまで(秒)
// 翻 → 点(D777、D782): 1 翻 1000、2 翻 2000、3 翻 4000、4〜5 翻 8000、6〜7 翻 12000、8 翻から 16000、役満 32000。親は 1.5 倍
const bjHanPts = (han) => (han >= 99 ? 32000 : han >= 8 ? 16000 : han >= 6 ? 12000 : han >= 4 ? 8000 : [0, 1000, 2000, 4000][han]);
// 役と翻(D782)。表の順に並べて出す。はじめの札の 3 枚目も、この表から書く
const BJ_YAKU = [
  ["あがり", 1], ["面前", 1], ["ツモ", 1], ["リーチ", 1], ["一発", 1], ["嶺上開花", 1], ["海底", 1], ["河底", 1], ["ドラ", 1],
  ["三暗刻", 2], ["三槓子", 2], ["対々和", 2], ["三色", 2], ["一色", 3], ["形而上", 99], // 対々和・三色・一色は D794 の並びとともに
];
const BJ_START = 25000;
// 席: 0 きー(下)、1 右、2 上、3 左。順番は 下 → 右 → 上 → 左(反時計回り)
const bj = { page: 0, dora: null, ippatsu: [], seats: null, pts: [], wind: 0, kyoku: 0, oya: 0, sticks: 0, deck: [], hands: [], melds: [], rivers: [], riichi: [], turn: 0, phase: "", drawn: null, cur: 0, arm: false, wait: 0, t: 0, end: null, dice: null, prevX: 0, prevY: 0, back: null };
const bjCount = (h) => {
  const c = {};
  for (const k of h) c[k] = (c[k] || 0) + 1;
  return c;
};
const bjCountK = (h) => bjCount(h.map(bjK)); // 絵ごとの枚数
// 手の牌を組に分ける分け方を、すべて返す(組は { type: "k" 刻子 | "n" 並び, tiles })。残りの牌は組にしない。
// 先頭の牌を「刻子に入れる」「並びに入れる」「使わない」に分けて、のこりを同じように分ける(手は 9 枚までなので、すぐ終わる)
function bjDecomps(h, noRuns) {
  const t = bjSort(h.slice());
  const out = [];
  const rec = (rest, sets) => {
    if (rest.length < 3) return out.push(sets);
    const [a, ...more] = rest;
    // 刻子: a と同じ絵の 2 枚
    const same = more.map((x, i) => [x, i]).filter(([x]) => bjK(x) === bjK(a));
    for (let i = 0; i < same.length; i++)
      for (let j = i + 1; j < same.length; j++) rec(more.filter((_, q) => q !== same[i][1] && q !== same[j][1]), sets.concat({ type: "k", tiles: [a, same[i][0], same[j][0]] }));
    // 並び: a と同じスーツで、絵のちがう 2 枚(3 つともちがう絵)
    if (bjS(a) && !noRuns) {
      const suit = more.map((x, i) => [x, i]).filter(([x]) => bjS(x) === bjS(a) && bjK(x) !== bjK(a));
      for (let i = 0; i < suit.length; i++)
        for (let j = i + 1; j < suit.length; j++) {
          if (bjK(suit[i][0]) === bjK(suit[j][0])) continue;
          rec(more.filter((_, q) => q !== suit[i][1] && q !== suit[j][1]), sets.concat({ type: "n", tiles: [a, suit[i][0], suit[j][0]] }));
        }
    }
    rec(more, sets); // a は使わない
  };
  rec(t, []);
  return out;
}
let BJ_RUN_MENZEN = true; // 並びは鳴いていない手でだけ作れる(D797。鳴いたら刻子でしかあがれない)
const bjMaxSets = (h, noRuns) => bjDecomps(h, noRuns).reduce((m, d) => Math.max(m, d.length), 0);
const bjSets = (h, m) => m.length + bjMaxSets(h, BJ_RUN_MENZEN && m.some((x) => !x.closed));
const bjWin = (h, m) => bjSets(h, m) >= BJ_NEED;
const bjTenpai = (h, m) => BJ_TILES.some((t) => bjWin(h.concat(t), m));
const bjShuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// 手の並べ方: スーツが先(♠ ♥ ♦ ♣、変な物は最後)、その中で絵の順(監督「スーツのソートを優先して」)
const bjSuitRank = (t) => (bjS(t) ? BJ_SUITS.indexOf(bjS(t)) : 9);
const bjSort = (h) => h.sort((a, b) => bjSuitRank(a) - bjSuitRank(b) || BJ_KINDS.indexOf(bjK(a)) - BJ_KINDS.indexOf(bjK(b)));
const bjSeen = () => bjCountK(bj.rivers.flat().map((r) => r.k).concat(...bj.melds.flat().map((m) => m.tiles)));
const bjMenzen = (p) => bj.melds[p].every((m) => m.closed); // 暗カンは面前のまま(D780)
// 自分の番にできるカン(手と引いた牌で)。リーチのあとは、引いた牌で 4 枚になる暗カンだけ(待ちが変わらない)
function bjKanOpts(p) {
  if (!bj.drawn || !bj.deck.length) return [];
  const all = bj.hands[p].concat(bj.drawn);
  const c = bjCountK(all);
  const out = [];
  for (const k of Object.keys(c)) if (c[k] === 4 && (!bj.riichi[p] || k === bjK(bj.drawn))) out.push({ k, type: "an" });
  if (!bj.riichi[p]) for (const m of bj.melds[p]) if (m.n === 3 && !m.closed && c[m.k]) out.push({ k: m.k, type: "ka" });
  return out;
}
// 相手の捨て方: 捨てたあとの手で、組がいちばん多く作れる牌を捨てる。同じなら、組のもと(同じ絵 2 枚、同じスーツのちがう絵 2 枚)が多く残るほうを選ぶ。
// 組のもとは、あと何枚出てきうるか(場に見えている枚数を引く)で重みをつける
function bjAiDiscard(hand) {
  const seen = bjSeen();
  let best = null;
  let bs = -Infinity;
  hand.forEach((t, i) => {
    const after = hand.slice(0, i).concat(hand.slice(i + 1));
    const c = bjCountK(after);
    let part = 0;
    for (const k of Object.keys(c)) if (c[k] === 2) part += Math.max(0, BJ_COPIES - 2 - (seen[k] || 0)) * 2;
    for (const su of BJ_SUITS) part += Math.max(0, new Set(after.filter((x) => bjS(x) === su).map(bjK)).size - 1);
    const v = bjMaxSets(after) * 100 + part + Math.random();
    if (v > bs) {
      bs = v;
      best = t;
    }
  });
  return best;
}
// 半荘のはじめ: 相手を選び、点を戻し、サイコロで親を決める
// again: 半荘の終わりから「もう一度」のときは、タイトルと札を飛ばしてサイコロへ
function bjMatch(again) {
  const foes = bjShuffle(BJ_FOES.slice()).slice(0, 3).map((f) => Object.assign({}, f, f.crew ? { key: ["crew_hawk", "crew_wagtail", "crew_rooster"][Math.floor(Math.random() * 3)] } : {}));
  bj.seats = [null, ...foes];
  bj.pts = [BJ_START, BJ_START, BJ_START, BJ_START];
  Object.assign(bj, { wind: 0, kyoku: 0, sticks: 0, phase: "title", titleT: bj.t, page: 0, dora: null, end: null, back: null, hands: [[], [], [], []], melds: [[], [], [], []], rivers: [[], [], [], []], riichi: [false, false, false, false], drawn: null });
}
// はじめの札のあと、サイコロで親を決める
function bjDice() {
  const d = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];
  bj.dice = { d, t: bj.t, oya: (d[0] + d[1] - 1) % 4 }; // 1・5・9 きー、2・6・10 右、3・7・11 上、4・8・12 左
  bj.oya = bj.dice.oya;
  bj.phase = "dice";
}
function bjDeal() {
  bj.deck = bjShuffle(bjFullDeck());
  bj.hands = [0, 1, 2, 3].map(() => bj.deck.splice(0, BJ_HAND));
  bj.dora = bj.deck.shift(); // 山の最後の 1 枚を表にしてドラ(引かない)
  bj.ippatsu = [false, false, false, false];
  bjSort(bj.hands[0]);
  bj.melds = [[], [], [], []];
  bj.rivers = [[], [], [], []];
  bj.riichi = [false, false, false, false];
  Object.assign(bj, { turn: bj.oya, phase: "draw", drawn: null, cur: 0, arm: false, wait: 0.6, end: null });
}
const bjUp = (n) => Math.ceil(n / 100) * 100;
// あがり: 役と点を数えて、払う
function bjAgari(api, kind, who, from, rinshan) {
  const pts0 = bj.pts.slice(); // 精算の前の点(だれが何点動いたかを出す。todo 353)
  const h = bj.hands[who];
  const m = bj.melds[who];
  const last = h[h.length - 1]; // あがった牌(ロンなら人の捨て牌)
  // 手の分け方ごとに役を数え、翻のいちばん高い分け方をとる
  let yaku = null;
  let han = -1;
  for (const d of bjDecomps(h, BJ_RUN_MENZEN && m.some((x) => !x.closed))) {
    if (d.length + m.length < BJ_NEED) continue;
    const sets = m.map((x) => ({ type: "k", tiles: x.tiles, closed: x.closed })).concat(d.map((x) => Object.assign({ closed: true }, x)));
    const y = bjYaku(sets, kind, who, rinshan, last);
    const hn = y.reduce((s, n) => s + BJ_YAKU.find((r) => r[0] === n)[1], 0);
    if (hn > han) {
      han = hn;
      yaku = y;
    }
  }
  const isOya = who === bj.oya;
  const pts = bjHanPts(han) * (isOya ? 1.5 : 1);
  const pay = [0, 0, 0, 0];
  if (kind === "ron") pay[from] = pts;
  else
    for (let p = 0; p < 4; p++) {
      if (p === who) continue;
      pay[p] = isOya ? bjUp(pts / 3) : bjUp(p === bj.oya ? pts / 2 : pts / 4);
    }
  let got = 0;
  for (let p = 0; p < 4; p++) {
    bj.pts[p] -= pay[p];
    got += pay[p];
  }
  got += bj.sticks * 1000; // 場に出たリーチの 1000 点
  bj.sticks = 0;
  bj.pts[who] += got;
  bjSort(bj.hands[who]);
  bj.end = { kind, who, from, yaku, han, got, tile: last, t: bj.t, delta: bj.pts.map((v, i) => v - pts0[i]) };
  bj.phase = "kyokuEnd";
  api.sfx("pinpon");
}
// 役(D782、D794)。sets は 3 組({ type, tiles, closed })
function bjYaku(sets, kind, who, rinshan, last) {
  const ks = sets.filter((x) => x.type === "k");
  const ns = sets.filter((x) => x.type === "n");
  if (ks.length === 3 && ks.every((x) => x.tiles[0][0] === "u")) return ["形而上"]; // 3 組とも変な物(役満)
  const y = ["あがり"];
  if (bjMenzen(who)) y.push("面前");
  if (kind === "tsumo") y.push("ツモ");
  if (bj.riichi[who]) y.push("リーチ");
  if (bj.riichi[who] && bj.ippatsu[who]) y.push("一発");
  if (rinshan) y.push("嶺上開花");
  if (!bj.deck.length && kind === "tsumo" && !rinshan) y.push("海底");
  if (!bj.deck.length && kind === "ron") y.push("河底");
  if (bj.dora && sets.some((x) => x.tiles.some((t) => bjK(t) === bjK(bj.dora)))) y.push("ドラ");
  // 三暗刻: 手の中でそろえた刻子(暗カンをふくむ)が 3 つ。ロンでそろった刻子は数えない
  if (ks.filter((x) => x.closed && !(kind === "ron" && x.tiles.includes(last))).length === 3) y.push("三暗刻");
  if (bj.melds[who].filter((x) => x.n === 4).length >= 3) y.push("三槓子");
  if (ks.length === 3) y.push("対々和");
  if (ns.length === 3) {
    const su = new Set(ns.map((x) => bjS(x.tiles[0])));
    if (su.size === 3) y.push("三色");
    if (su.size === 1) y.push("一色");
  }
  return y;
}
// ながれ: テンパイ(あと 1 枚。リーチの人もふくむ)の人に、ノーテンの人が合わせて 3000 点を払う(D781)
function bjNagare(api) {
  const pts0 = bj.pts.slice();
  const ten = [0, 1, 2, 3].map((p) => bj.riichi[p] || bjTenpai(bj.hands[p], bj.melds[p]));
  const n = ten.filter(Boolean).length;
  if (n > 0 && n < 4) for (let p = 0; p < 4; p++) bj.pts[p] += ten[p] ? 3000 / n : -3000 / (4 - n);
  for (let p = 0; p < 4; p++) if (ten[p]) bjSort(bj.hands[p]);
  bj.end = { kind: "nagare", who: -1, ten, t: bj.t, delta: bj.pts.map((v, i) => Math.round(v - pts0[i])) };
  bj.phase = "kyokuEnd";
  api.sfx("back");
}
// 局のあと: 親があがるか、ながれて親がテンパイなら親はそのまま(連荘 D781)。ほかは親が次へ。南 4 局が終わるか、だれかが 0 点を下回れば半荘の終わり
function bjNext(api) {
  const renchan = bj.end && (bj.end.who === bj.oya || (bj.end.kind === "nagare" && bj.end.ten[bj.oya]));
  if (!renchan) {
    bj.oya = (bj.oya + 1) % 4;
    bj.kyoku += 1;
    if (bj.kyoku > 3) {
      bj.kyoku = 0;
      bj.wind += 1;
    }
  }
  if (bj.wind > 1 || bj.pts.some((p) => p < 0)) {
    bj.phase = "matchEnd";
    bj.end = { kind: "match", t: bj.t };
    api.sfx("ok");
    ngUraWin(api); // きーが 1 位なら裏口があく(D786、D804。nagato_uraniwa.js)
    return;
  }
  bjDeal();
}
// 捨てたあと: ほかの 3 人のだれかがその牌でそろえばロン(打った人の次から順に)。だれもいなければ、手に同じ絵 2 枚の人がポンできる
function bjAfterDiscard(api, p, tile, riichi) {
  if (!riichi) bj.ippatsu[p] = false; // 一発は、リーチの次の自分の捨て牌まで
  bj.rivers[p].push({ k: tile, side: riichi });
  api.sfx("hyoshigi");
  for (let q = 1; q < 4; q++) {
    const o = (p + q) % 4;
    if (bjWin(bj.hands[o].concat(tile), bj.melds[o])) {
      bj.rivers[p].pop(); // 取られた牌は場から消える
      bj.hands[o].push(tile);
      return bjAgari(api, "ron", o, p);
    }
  }
  for (let q = 1; q < 4; q++) {
    const o = (p + q) % 4;
    if (bj.riichi[o] || bj.hands[o].filter((k) => bjK(k) === bjK(tile)).length < 2 || !bj.deck.length) continue;
    if (o === 0) {
      bj.phase = "ponAsk"; // きーに聞く(3 枚あればカンも)
      bj.ponFrom = p;
      bj.ponTile = tile;
      return;
    }
    if (bj.hands[o].filter((k) => bjK(k) === bjK(tile)).length === 3) return bjMinkan(api, o, p, tile); // 相手はカンできればいつもカン
    if (Math.random() < BJ_PON_RATE) return bjPon(api, o, p, tile); // 相手はたいてい鳴く
    break;
  }
  bj.turn = (p + 1) % 4;
  bj.phase = "draw";
  bj.wait = BJ_STEP;
}
function bjPon(api, o, from, tile) {
  bj.rivers[from].pop();
  bj.melds[o].push({ k: bjK(tile), n: 3, closed: false, tiles: [tile, ...bjTake(bj.hands[o], bjK(tile), 2)] });
  bj.turn = o;
  bj.drawn = null;
  bj.callT = bj.t;
  bj.callWho = o;
  bj.callWord = "ポン";
  bj.ippatsu = [false, false, false, false]; // 鳴きが入ると一発は消える
  api.sfx("clang");
  if (o === 0) {
    bj.phase = "pick";
    bj.cur = bj.hands[0].length - 1;
    bj.arm = false;
  } else {
    bj.phase = "ai";
    bj.wait = BJ_STEP;
  }
}
// 手から、その絵の牌を n 枚ぬき出す
function bjTake(h, k, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(h.splice(h.findIndex((x) => bjK(x) === k), 1)[0]);
  return out;
}
// カン(D780): 4 枚を 1 組にして、山から引き直す。引き直した牌であがれば嶺上開花
function bjAfterKan(api, o) {
  bj.turn = o;
  bj.callT = bj.t;
  bj.callWho = o;
  bj.callWord = "カン";
  bj.ippatsu = [false, false, false, false];
  api.sfx("clang");
  bj.drawn = bj.deck.pop();
  if (bjWin(bj.hands[o].concat(bj.drawn), bj.melds[o])) {
    bj.hands[o].push(bj.drawn);
    bj.drawn = null;
    return bjAgari(api, "tsumo", o, -1, true);
  }
  if (o === 0) {
    bj.phase = "pick";
    bj.cur = bj.hands[0].length;
    bj.arm = false;
    if (bj.riichi[0]) bj.wait = 0.5;
  } else {
    bj.phase = "ai";
    bj.wait = BJ_STEP;
  }
}
// 人の捨て牌で、手の 3 枚と合わせてカン(明カン)
function bjMinkan(api, o, from, tile) {
  bj.rivers[from].pop();
  bj.melds[o].push({ k: bjK(tile), n: 4, closed: false, tiles: [tile, ...bjTake(bj.hands[o], bjK(tile), 3)] });
  bjAfterKan(api, o);
}
// 自分の番のカン(暗カン、加カン)。引いた牌も手に入れてから組を作る
function bjSelfKan(api, o, opt) {
  const h = bj.hands[o];
  h.push(bj.drawn);
  bj.drawn = null;
  if (opt.type === "an") bj.melds[o].push({ k: opt.k, n: 4, closed: true, tiles: bjTake(h, opt.k, 4) });
  else {
    const m = bj.melds[o].find((x) => x.k === opt.k && x.n === 3);
    m.tiles.push(...bjTake(h, opt.k, 1));
    m.n = 4;
  }
  if (o === 0) bjSort(h);
  bjAfterKan(api, o);
}
function bjStep(api, dt) {
  if (bj.phase === "dice") {
    if (bj.t - bj.dice.t > 2.4) bjDeal();
    return;
  }
  if (!["draw", "ai", "pick"].includes(bj.phase)) return;
  if (bj.wait > 0) {
    bj.wait -= dt;
    return;
  }
  const p = bj.turn;
  if (bj.phase === "draw") {
    if (!bj.deck.length) return bjNagare(api);
    bj.drawn = bj.deck.pop();
    if (bjWin(bj.hands[p].concat(bj.drawn), bj.melds[p])) {
      bj.hands[p].push(bj.drawn);
      bj.drawn = null;
      return bjAgari(api, "tsumo", p, -1);
    }
    if (p === 0) {
      bj.phase = "pick"; // きーが選ぶ(引いた牌が上がっている)
      bj.cur = bj.hands[0].length;
      bj.arm = false;
      if (bj.riichi[0]) bj.wait = bjKanOpts(0).length ? 1.6 : 0.5; // リーチのあとは、引いた牌をそのまま捨てる(暗カンできるときは少し待つ)
      return;
    }
    bj.phase = "ai";
    bj.wait = BJ_STEP;
    return;
  }
  if (bj.phase === "pick" && bj.riichi[0]) return bjKiDiscard(api);
  if (bj.phase === "ai") {
    const kan = bjKanOpts(p);
    if (kan.length) return bjSelfKan(api, p, kan[0]); // 相手はカンできればいつもカン
    const h = bj.hands[p];
    let d;
    if (bj.drawn && bj.riichi[p]) d = bj.drawn;
    else {
      if (bj.drawn) h.push(bj.drawn);
      d = bjAiDiscard(h);
    }
    if (d === bj.drawn && bj.riichi[p]) bj.drawn = null;
    else {
      bj.drawn = null;
      h.splice(h.indexOf(d), 1);
    }
    // 面前で、あと 1 枚になったら、たいていリーチ
    let ri = false;
    if (!bj.riichi[p] && bjMenzen(p) && bj.pts[p] >= 1000 && bj.deck.length >= 4 && bjTenpai(h, bj.melds[p]) && Math.random() < 0.7) {
      ri = bjRiichi(api, p);
    }
    bjAfterDiscard(api, p, d, ri);
  }
}
function bjRiichi(api, p) {
  bj.riichi[p] = true;
  bj.pts[p] -= 1000;
  bj.sticks += 1;
  bj.riichiT = bj.t;
  bj.riichiWho = p;
  bj.ippatsu[p] = true;
  return true;
}
// きーがリーチをかけられるか(面前、1000 点ある、山が残っている、捨てたあとあと 1 枚になる牌がある)
const bjCanRiichi = () => !bj.riichi[0] && bjMenzen(0) && bj.pts[0] >= 1000 && bj.deck.length >= 4 && bj.drawn && bjKiChoices().some((i) => bjTenpai(bjKiAfter(i), bj.melds[0]));
const bjCanMinkan = () => bj.phase === "ponAsk" && bj.deck.length > 0 && bj.hands[0].filter((k) => bjK(k) === bjK(bj.ponTile)).length === 3;
// きーのカン: 選んでいる牌の絵でできればそれ、なければ一つ目
function bjKiKan(api) {
  const opts = bjKanOpts(0);
  if (!opts.length) return;
  const all = bj.hands[0].concat(bj.drawn ? [bj.drawn] : []);
  const sel = all[bj.riichi[0] ? all.length - 1 : bj.cur];
  bj.wait = 0;
  bjSelfKan(api, 0, opts.find((o) => o.k === bjK(sel)) || opts[0]);
}
const bjKiChoices = () => [...Array(bj.hands[0].length + (bj.drawn ? 1 : 0)).keys()];
// i 番目を捨てたあとの手
function bjKiAfter(i) {
  const h = bj.hands[0].concat(bj.drawn ? [bj.drawn] : []);
  h.splice(i, 1);
  return h;
}
// 「▲ リーチ」のとき、i 番目を捨てるとテンパイが残るか(残らない牌は選べない。todo 351)
const bjKiOk = (i) => !bj.arm || bjTenpai(bjKiAfter(i), bj.melds[0]);
function bjKiDiscard(api) {
  const n = bj.hands[0].length;
  const i = bj.riichi[0] ? n : bj.cur;
  if (!bj.riichi[0] && !bjKiOk(i)) return;
  const all = bj.hands[0].concat(bj.drawn ? [bj.drawn] : []);
  const tile = all[i];
  const after = bjKiAfter(i);
  let ri = false;
  if (bj.arm && !bj.riichi[0] && bjTenpai(after, bj.melds[0])) ri = bjRiichi(api, 0);
  bj.hands[0] = bjSort(after);
  bj.drawn = null;
  bj.arm = false;
  bj.phase = "wait";
  bjAfterDiscard(api, 0, tile, ri);
}
const bjLeave = (api) => api.warp("gamecen", "jan");

// ---- 画面(480 × 288)----
const BJ_FELT = "#0f3a2c";
function bjTile(ctx, img, x, y, k) {
  x = Math.round(x);
  y = Math.round(y);
  ctx.fillStyle = "#1a1410";
  ctx.fillRect(x + 2, y + 3, 34, 44);
  ctx.fillStyle = "#efe6cf";
  ctx.fillRect(x, y, 34, 44);
  ctx.fillStyle = "#d6c9a6";
  ctx.fillRect(x, y + 38, 34, 6);
  ctx.strokeStyle = "#3a2f22";
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, 33, 43);
  // スーツを牌の地いっぱいに描き、その上に絵を 3/4(24 ドット)で(D795)。変な物はスーツなし
  if (bjS(k)) bjSuitShape(ctx, bjS(k), x + 17, y + 20, 1);
  const im = img(BJ_IMG(k));
  if (im) ctx.drawImage(im, x + 5, y + 9, 24, 24);
}
// スーツの形(中心 cx, cy、大きさ k 倍。k = 1 で高さ 34 ほど)。♥ ♦ は赤、♠ ♣ は黒みの灰。色が見分けにくくても形で分かる
const BJ_SUIT_COL = { s: "#6a6458", h: "#d8584a", d: "#d8584a", c: "#6a6458" };
function bjSuitShape(g, s, cx, cy, k) {
  g.save();
  g.translate(cx, cy);
  g.scale(k, k);
  g.fillStyle = BJ_SUIT_COL[s];
  g.beginPath();
  const heart = (f) => {
    g.moveTo(0, 15 * f);
    g.bezierCurveTo(-22, -2 * f, -12, -18 * f, 0, -8 * f);
    g.bezierCurveTo(12, -18 * f, 22, -2 * f, 0, 15 * f);
  };
  const stem = (y0) => {
    g.moveTo(0, y0);
    g.lineTo(6, 17);
    g.lineTo(-6, 17);
  };
  if (s === "h") heart(1);
  if (s === "d") {
    g.moveTo(0, -17);
    g.lineTo(13, 0);
    g.lineTo(0, 17);
    g.lineTo(-13, 0);
  }
  if (s === "s") {
    heart(-1);
    g.fill();
    g.beginPath();
    stem(4);
  }
  if (s === "c") {
    for (const [dx, dy] of [[0, -9], [-8, 3], [8, 3]]) {
      g.moveTo(dx + 8, dy);
      g.arc(dx, dy, 8, 0, Math.PI * 2);
    }
    g.fill();
    g.beginPath();
    stem(0);
  }
  g.closePath();
  g.fill();
  g.restore();
}
// 小さい牌(捨て牌、鳴いた組、あがった相手の手)。中心 (cx, cy)、向き a(持ち主のほうを向く D774)
function bjSmall(ctx, img, cx, cy, k, a) {
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.rotate(a);
  ctx.fillStyle = "#efe6cf";
  ctx.fillRect(-9, -11, 18, 22);
  ctx.fillStyle = "#d6c9a6";
  ctx.fillRect(-9, 7, 18, 4);
  ctx.strokeStyle = "#3a2f22";
  ctx.strokeRect(-8.5, -10.5, 17, 21);
  if (k == null) {
    ctx.fillStyle = "#2f6b4f";
    ctx.fillRect(-8, -10, 16, 17);
  } else {
    if (bjS(k)) bjSuitShape(ctx, bjS(k), 0, -1, 0.5);
    const im = img(BJ_IMG(k));
    if (im) ctx.drawImage(im, -6, -7, 12, 12);
  }
  ctx.restore();
}
const bjMeldFace = (m, j) => (m.closed && (j === 0 || j === m.n - 1) ? null : m.tiles[j]); // 暗カンは両はしを伏せる
function bjBackH(ctx, x, y) {
  ctx.fillStyle = "#2f6b4f";
  ctx.fillRect(x, y, 18, 24);
  ctx.fillStyle = "#24543d";
  ctx.fillRect(x, y + 20, 18, 4);
  ctx.strokeStyle = "#3a2f22";
  ctx.strokeRect(x + 0.5, y + 0.5, 17, 23);
}
function bjBackV(ctx, x, y, right) {
  ctx.fillStyle = "#2f6b4f";
  ctx.fillRect(x, y, 24, 13);
  ctx.fillStyle = "#24543d";
  ctx.fillRect(right ? x : x + 20, y, 4, 13);
  ctx.strokeStyle = "#3a2f22";
  ctx.strokeRect(x + 0.5, y + 0.5, 23, 12);
}
function bjFace(ctx, img, x, y, foe, lit) {
  ctx.fillStyle = lit ? "#2a5a44" : "#08241b";
  ctx.fillRect(x, y, 44, 46);
  ctx.strokeStyle = lit ? "#f2d27a" : "#5d8f77";
  ctx.strokeRect(x + 0.5, y + 0.5, 43, 45);
  const im = img(foe.key);
  if (!im) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 1, y + 1, 42, 44);
  ctx.clip();
  if (foe.cell) ctx.drawImage(im, 0, 0, foe.cell, foe.cell, x - 10, y - 14, foe.cell, foe.cell);
  else {
    const s = im.height > 42 ? 42 / im.height : 1;
    ctx.drawImage(im, Math.round(x + 22 - (im.width * s) / 2), Math.round(y + 45 - im.height * s), Math.round(im.width * s), Math.round(im.height * s));
  }
  ctx.restore();
}
// 打った人ごとの捨て牌の並べ方(打った人から見て左から右、行は外へ)。リーチの牌は横にする
function bjRiverPos(p, i) {
  const R = Math.PI / 2;
  if (p === 0) return [166 + (i % 8) * 19 + 9, 192 + Math.floor(i / 8) * 23, 0];
  if (p === 2) return [318 - (i % 8) * 19 - 9, 80 - Math.floor(i / 8) * 23, 2 * R];
  if (p === 3) return [154 - Math.floor(i / 4) * 23, 92 + (i % 4) * 22 + 11, R];
  return [326 + Math.floor(i / 4) * 23, 180 - (i % 4) * 22 - 11, -R];
}
// サイコロの目
function bjDie(ctx, x, y, n) {
  ctx.fillStyle = "#1a1410";
  ctx.fillRect(x + 2, y + 2, 28, 28);
  ctx.fillStyle = "#f4efe2";
  ctx.fillRect(x, y, 28, 28);
  const P = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n];
  ctx.fillStyle = n === 1 ? "#c8282a" : "#2a2420";
  for (const [c, r] of P) ctx.fillRect(x + 5 + c * 7, y + 5 + r * 7, n === 1 ? 6 : 4, n === 1 ? 6 : 4);
}
const BJ_WINDS = ["東", "南"];
function bjDraw(ctx, ox, oy, img) {
  if (!bj.seats) return;
  const X = Math.round(ox);
  const Y = Math.round(oy);
  ctx.fillStyle = BJ_FELT;
  ctx.fillRect(X, Y, 480, 300);
  const P = window.bogiPix;
  const txt = (s, x, y, col, k = 1, right) => P && P.text(ctx, s, right ? x - P.width(s) * k : x, y, k, col);
  if (P && (bj.phase === "title" || (bj.phase === "quitAsk" && bj.back === "title"))) {
    bjTitle(ctx, X, Y, img, P);
    if (bj.phase === "quitAsk") bjQuit(ctx, X, Y, txt, P);
    return bjScan(ctx, X, Y);
  }
  if (bj.phase === "rules" || (bj.phase === "quitAsk" && bj.back === "rules")) {
    bjRules(ctx, X, Y, img, txt, P);
    if (bj.phase === "quitAsk" && P) bjQuit(ctx, X, Y, txt, P);
    return bjScan(ctx, X, Y);
  }
  txt("ぼぎ雀", X + 8, Y + 6, "#f2d27a");
  if (bj.phase !== "dice") txt(`${BJ_WINDS[Math.min(bj.wind, 1)]}${bj.kyoku + 1}局`, X + 8, Y + 22, "#9fc7b0");
  if (bj.phase !== "dice") txt(`のこり ${bj.deck.length}`, X + 472, Y + 6, "#9fc7b0", 1, true);
  const end = bj.phase === "kyokuEnd" ? bj.end : null;
  const lit = (p) => end && end.who === p; // あがった人(顔の枠が光る)
  const open = (p) => end && (end.who === p || (end.kind === "nagare" && end.ten[p])); // 手を表に向ける(あがった人と、ながれのテンパイの人)
  // 相手(上・左・右)の顔、点、親の印、伏せた手と鳴いた組。あがった人の手は表を向ける
  bjFace(ctx, img, X + 120, Y + 4, bj.seats[2], lit(2) || (bj.phase === "dice" && bj.t - bj.dice.t > 1.4 && bj.dice.oya === 2));
  bjFace(ctx, img, X + 6, Y + 40, bj.seats[3], lit(3) || (bj.phase === "dice" && bj.t - bj.dice.t > 1.4 && bj.dice.oya === 3));
  bjFace(ctx, img, X + 430, Y + 40, bj.seats[1], lit(1) || (bj.phase === "dice" && bj.t - bj.dice.t > 1.4 && bj.dice.oya === 1));
  // 点(顔のそば)。親は顔の右下に「親」の札(きーは点のとなり)
  const oyaTag = (x, y) => {
    ctx.fillStyle = "#c8482a";
    ctx.fillRect(x, y, 18, 18);
    txt("親", x + 1, y + 1, "#fff4e0");
  };
  if (P) {
    txt(`${bj.pts[2]}`, X + 114, Y + 34, "#e8e0c8", 1, true);
    txt(`${bj.pts[3]}`, X + 6, Y + 90, "#e8e0c8");
    txt(`${bj.pts[1]}`, X + 474, Y + 90, "#e8e0c8", 1, true);
    txt(`${bj.pts[0]}`, X + 8, Y + 216, "#e8e0c8");
    if (bj.phase !== "dice") {
      if (bj.oya === 0) oyaTag(X + 12 + P.width(`${bj.pts[0]}`), Y + 214);
      else oyaTag(X + [0, 430, 120, 6][bj.oya] + 26, Y + [0, 40, 4, 40][bj.oya] + 28);
    }
  }
  // 上の人: 伏せた手のあとに鳴いた組
  {
    const h = bj.hands[2];
    let x = X + 170;
    for (let i = 0; i < h.length; i++, x += 18) {
      if (open(2)) bjSmall(ctx, img, x + 9, Y + 20, h[i], Math.PI);
      else bjBackH(ctx, x, Y + 8);
    }
    for (const m of bj.melds[2]) {
      x += 4;
      for (let j = 0; j < m.n; j++, x += 18) bjSmall(ctx, img, x + 9, Y + 20, bjMeldFace(m, j), Math.PI);
    }
  }
  // 左と右の人: 縦に
  for (const [p, hx, right] of [[3, 56, false], [1, 400, true]]) {
    const h = bj.hands[p];
    const a = right ? -Math.PI / 2 : Math.PI / 2;
    let y = Y + 92;
    for (let i = 0; i < h.length; i++) {
      if (open(p)) {
        bjSmall(ctx, img, X + hx + 12, y + 8, h[i], a);
        y += 16;
      } else {
        bjBackV(ctx, X + hx, y, right);
        y += 13;
      }
    }
    for (const m of bj.melds[p]) {
      y += 3;
      for (let j = 0; j < m.n; j++, y += 16) bjSmall(ctx, img, X + hx + 12, y + 8, bjMeldFace(m, j), a);
    }
  }
  // 引いた相手の牌(伏せたまま、少しはなして)
  if (bj.drawn && bj.turn !== 0 && bj.phase === "ai") {
    if (bj.turn === 2) bjBackH(ctx, X + 148, Y + 8);
    if (bj.turn === 3) bjBackV(ctx, X + 56, Y + 76, false);
    if (bj.turn === 1) bjBackV(ctx, X + 400, Y + 76, true);
  }
  // 捨て牌(リーチの牌は横)
  bj.rivers.forEach((r, p) =>
    r.forEach((t, i) => {
      const [cx, cy, a] = bjRiverPos(p, i);
      bjSmall(ctx, img, X + cx, Y + cy, t.k, a + (t.side ? Math.PI / 2 : 0));
    })
  );
  // リーチの棒(場のまん中に、リーチした人のほうへ)
  for (let p = 0; p < 4; p++) {
    if (!bj.riichi[p]) continue;
    const [sx, sy, w, h] = [[200, 172, 80, 4], [314, 96, 4, 80], [200, 100, 80, 4], [162, 96, 4, 80]][p];
    ctx.fillStyle = "#f4efe2";
    ctx.fillRect(X + sx, Y + sy, w, h);
    ctx.fillStyle = "#c8282a";
    ctx.fillRect(X + sx + w / 2 - 2, Y + sy + h / 2 - 2, 4, 4);
  }
  // きーの手と、引いた牌(右に少しはなして)。選んでいる牌は少し上へ。鳴いた組は右下に小さく
  const h = bj.hands[0];
  const pick = bj.phase === "pick" && !bj.riichi[0];
  for (let i = 0; i < h.length; i++) bjTile(ctx, img, X + 70 + i * 35, Y + 236 - (pick && bj.cur === i ? 8 : 0), h[i]);
  if (bj.drawn && bj.turn === 0) bjTile(ctx, img, X + 70 + h.length * 35 + 12, Y + 236 - (pick && bj.cur === h.length ? 8 : 0), bj.drawn);
  // 「▲ リーチ」のあいだ、捨てるとテンパイが崩れる牌は暗く(選べない。todo 351)
  if (pick && bj.arm) {
    ctx.fillStyle = "rgba(6, 16, 12, 0.6)";
    for (let i = 0; i < h.length + (bj.drawn ? 1 : 0); i++) if (!bjKiOk(i)) ctx.fillRect(X + 70 + i * 35 + (i === h.length ? 12 : 0), Y + 236, 34, 44);
  }
  {
    let x = X + 470;
    for (const m of bj.melds[0]) {
      for (let j = 0; j < m.n; j++, x -= 19) bjSmall(ctx, img, x - 9, Y + 266, bjMeldFace(m, j), 0);
      x -= 4;
    }
  }
  if (pick) {
    const cx = X + 70 + bj.cur * 35 + (bj.cur === h.length ? 12 : 0) + 17;
    ctx.fillStyle = "#f2d27a";
    for (let r = 0; r < 5; r++) ctx.fillRect(cx - r, Y + 214 + r, r * 2 + 1, 1); // ▲(上げた牌の上)
    if (bjCanRiichi()) txt(bj.arm ? "▲ リーチ" : "△ リーチ", X + 322, Y + 206, bj.arm ? "#ff8a5a" : "#9fc7b0"); // 引いた牌にかからない所
  }
  if (bj.phase === "pick" && bj.turn === 0 && bj.drawn && bjKanOpts(0).length) txt("▽ カン", X + 322, Y + 188, "#9fc7b0");
  if (bj.phase === "ponAsk") {
    ctx.fillStyle = "rgba(8, 20, 14, 0.86)";
    ctx.fillRect(X + 140, Y + 116, 200, 66);
    txt("ポン？", X + 228 - P.width("ポン？"), Y + 124, "#f2d27a", 2);
    bjSmall(ctx, img, X + 300, Y + 140, bj.ponTile, 0); // 鳴く牌
    const say = bjCanMinkan() ? "A ポン　↓ カン　B みおくる" : "A ポン　B みおくる";
    txt(say, X + 240 - P.width(say) / 2, Y + 160, "#9fc7b0");
  }
  // 鳴いた・リーチの声(少しのあいだ、その人の近くに)
  const shout = (word, who, t0) => {
    if (t0 == null || bj.t - t0 > 1.0) return;
    const [sx, sy] = [[240, 206], [400, 70], [240, 56], [80, 70]][who];
    const w = P.width(word);
    ctx.fillStyle = "rgba(8, 20, 14, 0.85)";
    ctx.fillRect(X + sx - w / 2 - 6, Y + sy - 4, w + 12, 22);
    txt(word, X + sx - w / 2, Y + sy, "#ff8a5a");
  };
  if (P) {
    shout(bj.callWord, bj.callWho, bj.callT);
    shout("リーチ", bj.riichiWho, bj.riichiT);
  }
  // ながれ: 顔(きーは点)のそばに、テンパイ・ノーテン(D781)
  if (end && end.kind === "nagare" && P) {
    const at = [[76, 216], [474, 200], [168, 34], [6, 197]]; // きーは点の右、上は伏せた手の下、左右は牌の列の下
    for (let p = 0; p < 4; p++) {
      const w = end.ten[p] ? "テンパイ" : "ノーテン";
      const [x, y] = at[p];
      const r = p === 1;
      ctx.fillStyle = "rgba(8, 20, 14, 0.85)";
      ctx.fillRect(X + (r ? x - P.width(w) - 4 : x - 2), Y + y - 2, P.width(w) + 6, 20);
      txt(w, X + x, Y + y, end.ten[p] ? "#f2d27a" : "#9fc7b0", 1, r);
    }
  }
  // サイコロ(半荘のはじめ)
  if (bj.phase === "dice") {
    const roll = bj.t - bj.dice.t < 1.2;
    const a = roll ? 1 + Math.floor(bj.t * 17) % 6 : bj.dice.d[0];
    const b = roll ? 1 + Math.floor(bj.t * 13 + 3) % 6 : bj.dice.d[1];
    bjDie(ctx, X + 204, Y + 120, a);
    bjDie(ctx, X + 248, Y + 120, b);
  }
  // ドラ(場のまん中。局のあいだだけ)
  if (bj.dora && P && !["kyokuEnd", "matchEnd", "dice", "rules"].includes(bj.phase)) {
    txt("ドラ", X + 214, Y + 128, "#9fc7b0");
    bjSmall(ctx, img, X + 258, Y + 136, bj.dora, 0);
  }
  // 精算(todo 353): 点のそばに、動いた点(+ は金、- は赤。下の牌にかからないよう暗い地をしく)。ロンなら、ふりこんだ人の顔を赤い枠で囲み、顔の下に「ふりこみ」の札
  if (end && end.delta && P) {
    const at = [[8, 198, false], [474, 106, true], [114, 50, true], [6, 106, false]];
    for (let p = 0; p < 4; p++) {
      const d = end.delta[p];
      if (!d) continue;
      const [x, y, r] = at[p];
      const s = d > 0 ? `+${d}` : `${d}`;
      ctx.fillStyle = "rgba(8, 20, 14, 0.9)";
      ctx.fillRect(X + (r ? x - P.width(s) - 2 : x - 2), Y + y - 1, P.width(s) + 4, 18);
      txt(s, X + x, Y + y, d > 0 ? "#f2d27a" : "#ff6a5a", 1, r);
    }
    if (end.kind === "ron") {
      const f = end.from;
      const w = P.width("ふりこみ") + 6;
      const tag = (x, y) => {
        ctx.fillStyle = "#b8322a";
        ctx.fillRect(X + x, Y + y, w, 18);
        txt("ふりこみ", X + x + 3, Y + y + 1, "#fff4e0");
      };
      if (f === 0) tag(8 + P.width(`${end.delta[0]}`) + 6, 197); // きーは動いた点のとなり(まん中の札にかからない)
      else {
        const [fx, fy] = [[0, 0], [430, 40], [120, 4], [6, 40]][f];
        ctx.strokeStyle = "#ff5a4a";
        ctx.lineWidth = 2;
        ctx.strokeRect(X + fx - 1, Y + fy - 1, 46, 48);
        ctx.lineWidth = 1;
        if (f === 2) tag(fx, fy + 48); // 上の人は点と動いた点が顔の左にあるので、顔の下へ
        else tag(Math.max(1, Math.min(479 - w, fx + 22 - w / 2)), fy + 28);
      }
    }
  }
  // 局の終わり: ツモ / ロン / ながれ、役(2 行まで折り返す)、翻と点
  if (bj.phase === "kyokuEnd" && P) {
    const e = bj.end;
    const word = { tsumo: "ツモ", ron: "ロン", nagare: "ながれ" }[e.kind];
    ctx.fillStyle = "rgba(8, 20, 14, 0.96)"; // 下の捨て牌やリーチの棒が透けて、役の字にかからないように
    ctx.fillRect(X + 130, Y + 96, 220, e.kind === "nagare" ? 52 : 136); // 役は 3 行まで(あたり牌のぶん下へ)
    txt(word, X + 240 - P.width(word), Y + 104, e.kind === "nagare" ? "#9fc7b0" : "#f2d27a", 2);
    if (e.kind !== "nagare") {
      // あたり牌(ロンなら人の捨て牌、ツモなら引いた牌。todo 353)。字の左に大きく
      if (e.tile) bjTile(ctx, img, X + 142, Y + 100, e.tile);
      let x = X + 140;
      let y = Y + 152;
      for (const name of e.yaku) {
        if (x + P.width(name) > X + 342) {
          x = X + 140;
          y += 18;
        }
        txt(name, x, y, e.yaku[0] === "形而上" ? "#ff8a5a" : "#e8e0c8");
        x += P.width(name) + 8;
      }
      txt(e.han >= 99 ? "役満" : `${e.han}翻`, X + 140, Y + 210, "#9fc7b0");
      txt(`${e.got}`, X + 340, Y + 210, "#ff8a5a", 1, true);
    }
  }
  // 半荘の終わり: 点の多い順
  if (bj.phase === "matchEnd" && P) {
    const order = [0, 1, 2, 3].sort((a, b) => bj.pts[b] - bj.pts[a] || a - b);
    ctx.fillStyle = "rgba(8, 20, 14, 0.9)";
    ctx.fillRect(X + 130, Y + 58, 220, 200);
    order.forEach((p, i) => {
      const y = Y + 64 + i * 48;
      txt(`${i + 1}`, X + 142, y + 14, i === 0 ? "#f2d27a" : "#9fc7b0", 2);
      if (p === 0) {
        const ki = img("ki");
        ctx.fillStyle = "#08241b";
        ctx.fillRect(X + 176, y, 44, 46);
        if (ki) ctx.drawImage(ki, 0, 0, 64, 64, X + 166, y - 14, 64, 64);
      } else bjFace(ctx, img, X + 176, y, bj.seats[p], i === 0);
      txt(`${bj.pts[p]}`, X + 336, y + 16, "#e8e0c8", 1, true);
    });
  }
  // やめるか聞く
  if (bj.phase === "quitAsk" && P) bjQuit(ctx, X, Y, txt, P);
  bjScan(ctx, X, Y);
}
function bjQuit(ctx, X, Y, txt, P) {
  ctx.fillStyle = "rgba(8, 20, 14, 0.92)";
  ctx.fillRect(X + 150, Y + 110, 180, 60);
  txt("やめますか？", X + 240 - P.width("やめますか？") / 2, Y + 118, "#e8e0c8");
  txt("A はい　B いいえ", X + 240 - P.width("A はい　B いいえ") / 2, Y + 144, "#9fc7b0");
}
// 走査線(ブラウン管)
function bjScan(ctx, X, Y) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
  for (let y = 0; y < 300; y += 2) ctx.fillRect(X, Y + y, 480, 1);
}
// タイトル画面(D784。試し絵 docs/record/2026-11-19/bogijan/title/mock_2x.png)。台に座ると最初に出す。
// 題字は字体の 5 倍に、こげ茶の縁と影。黄から橙の帯が下へ流れる。奥にうすく牌の柄、牌の列が横に流れる、相手 7 人の顔、A の案内が点滅
const bjTitleBuf = { c: null };
function bjTitle(ctx, X, Y, img, P) {
  const t = bj.t - (bj.titleT || 0);
  ctx.fillStyle = "#0b2a20";
  ctx.fillRect(X, Y, 480, 300);
  ctx.save();
  ctx.beginPath();
  ctx.rect(X, Y, 480, 300);
  ctx.clip();
  ctx.globalAlpha = 0.12;
  for (let r = 0; r < 7; r++)
    for (let i = 0; i < 15; i++) {
      const im = img(BJ_IMG(BJ_KINDS[(r * 5 + i) % 18]));
      if (im) ctx.drawImage(im, Math.round(X + i * 36 - (r % 2) * 18 + ((t * 12) % 36) - 36), Y + r * 44, 32, 32);
    }
  ctx.globalAlpha = 1;
  const s = 5;
  const word = "ぼぎ雀";
  const w = P.width(word) * s;
  const x0 = X + 240 - w / 2;
  const y0 = Y + 30;
  for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) P.text(ctx, word, x0 + dx * 4, y0 + dy * 4, s, "#3a1a0a");
  P.text(ctx, word, x0 + 6, y0 + 8, s, "#1a0a04");
  if (!bjTitleBuf.c) {
    bjTitleBuf.c = document.createElement("canvas");
    bjTitleBuf.c.width = 480;
    bjTitleBuf.c.height = 120;
  }
  const g = bjTitleBuf.c.getContext("2d");
  g.globalCompositeOperation = "source-over";
  g.clearRect(0, 0, 480, 120);
  P.text(g, word, 240 - w / 2, 10, s, "#ffffff");
  g.globalCompositeOperation = "source-atop";
  const cols = ["#fff4b0", "#ffd84a", "#ffb03a", "#ff7a2a"];
  for (let y = 0; y < 120; y += 4) {
    g.fillStyle = cols[Math.floor((y / 4 + t * 6) / 3) % 4];
    g.fillRect(0, y, 480, 4);
  }
  ctx.drawImage(bjTitleBuf.c, X, y0 - 10);
  P.text(ctx, "BOGI-JAN", X + 240 - P.width("BOGI-JAN") / 2, Y + 128, 1, "#9fc7b0");
  for (let i = -1; i < 13; i++) bjTile(ctx, img, X + i * 38 + ((t * 30) % 38), Y + 152, BJ_TILES[((i + 54) * 5) % 54]);
  BJ_FOES.forEach((f, i) => bjFace(ctx, img, X + 26 + i * 62, Y + 206, Object.assign({}, f, f.crew ? { key: "crew_hawk" } : {}), false));
  if (Math.floor(t * 1.5) % 2 === 0) P.text(ctx, "A ボタンで はじめる", X + 240 - P.width("A ボタンで はじめる") / 2, Y + 268, 1, "#f2d27a");
  ctx.restore();
}
// はじめの札(D783)。3 枚、A でめくる
const BJ_RULE_LINES = [
  ["刻子", "おなじ絵 3まい(スーツは なんでも)"],
  ["並び", "おなじスーツの ちがう絵 3まい"],
  ["", "(並びは 鳴いていない手だけ)"],
  ["ツモ", "じぶんで ひいた牌で あがる"],
  ["ロン", "ひとが すてた牌で あがる"],
  ["ポン", "手に 2まい → ひとの牌で 1くみ"],
  ["カン", "4まいで 1くみ　1まい ひきなおす"],
  ["リーチ", "あと1まいで 1000てん だす"],
];
function bjRules(ctx, X, Y, img, txt, P) {
  ctx.fillStyle = BJ_FELT;
  ctx.fillRect(X, Y, 480, 300);
  txt("ぼぎ雀", X + 8, Y + 6, "#f2d27a");
  txt(`${bj.page + 1} / 3`, X + 472, Y + 6, "#9fc7b0", 1, true);
  if (bj.page === 0) {
    txt("牌", X + 240 - 8, Y + 26, "#f2d27a");
    txt("おもいで 12しゅ", X + 16, Y + 52, "#9fc7b0");
    txt("♠♥♦♣ が 1まいずつ", X + 464, Y + 52, "#e8e0c8", 1, true);
    BJ_KINDS.slice(0, 12).forEach((k, i) => bjTile(ctx, img, X + 30 + (i % 6) * 72, Y + 72 + Math.floor(i / 6) * 50, `${k}.${BJ_SUITS[i % 4]}`));
    txt("へんな物 6しゅ", X + 16, Y + 178, "#9fc7b0");
    txt("スーツなし 4まいずつ", X + 464, Y + 178, "#e8e0c8", 1, true);
    BJ_KINDS.slice(12).forEach((k, i) => bjTile(ctx, img, X + 30 + i * 72, Y + 198, k));
  } else if (bj.page === 1) {
    txt("あがり", X + 240 - 24, Y + 26, "#f2d27a");
    [["mango.s", "mango.d", "mango.c"], ["nouhin.h", "kori.h", "ehagaki.h"], ["u3", "u3", "u3"]].forEach((g3, g) => {
      g3.forEach((k, j) => bjSmall(ctx, img, X + 112 + g * 92 + j * 19, Y + 64, k, 0));
    });
    txt("3くみ そろえれば あがり", X + 240 - P.width("3くみ そろえれば あがり") / 2, Y + 84, "#e8e0c8");
    BJ_RULE_LINES.forEach(([a, b], i) => {
      txt(a, X + 40, Y + 106 + i * 21, "#f2d27a");
      txt(b, X + 120, Y + 106 + i * 21, "#e8e0c8");
    });
  } else {
    txt("役と点", X + 240 - 24, Y + 26, "#f2d27a");
    BJ_YAKU.forEach(([name, han], i) => {
      const x = X + 24 + Math.floor(i / 8) * 128;
      const y = Y + 50 + (i % 8) * 19;
      txt(name, x, y, name === "形而上" ? "#ff8a5a" : "#e8e0c8");
      txt(han >= 99 ? "役満" : `${han}`, x + 112, y, "#9fc7b0", 1, true);
    });
    txt("形而上 = 3くみとも へんな物", X + 24, Y + 206, "#9fc7b0");
    txt("ドラ = まんなかの絵で 1くみ", X + 24, Y + 228, "#9fc7b0");
    [["1翻", 1000], ["2翻", 2000], ["3翻", 4000], ["4・5翻", 8000], ["6・7翻", 12000], ["8翻〜", 16000], ["役満", 32000]].forEach(([h, pt], i) => {
      txt(h, X + 300, Y + 56 + i * 22, "#9fc7b0");
      txt(`${pt}`, X + 456, Y + 56 + i * 22, "#e8e0c8", 1, true);
    });
    txt("親は 1.5ばい", X + 300, Y + 214, "#9fc7b0");
  }
  if (bj.phase === "rules") txt("A つぎへ", X + 472, Y + 278, "#f2d27a", 1, true);
}
const NG_JAN = {
  tile: T,
  bg: BJ_FELT,
  hidePlayer: true,
  bgm: "silence",
  map: kGrid(15, 9, () => false), // 画面とちょうど同じ広さ(カメラが動かない。ピンボールと同じ)
  legend: K_LEGEND,
  spawns: { view: { x: 7 * T, y: 4 * T, facing: "north" } },
  objects: [],
  triggers: [],
  onEnter() {
    bj.t = 0;
    bjMatch();
  },
  debug: () => bj,
  onA(api) {
    if (bj.phase === "title") {
      api.sfx("ok");
      bj.phase = "rules";
    } else if (bj.phase === "rules") {
      api.sfx("page");
      if (bj.page < 2) bj.page += 1;
      else bjDice();
    } else if (bj.phase === "pick" && !bj.riichi[0]) bjKiDiscard(api);
    else if (bj.phase === "ponAsk") bjPon(api, 0, bj.ponFrom, bj.ponTile);
    else if (bj.phase === "pick" && bj.riichi[0] && bj.drawn) bj.wait = 0; // リーチのあと、待たずに捨てる
    else if (bj.phase === "kyokuEnd" && bj.t - bj.end.t > 0.8) {
      api.sfx("ok");
      bjNext(api);
    } else if (bj.phase === "matchEnd" && bj.t - bj.end.t > 0.8) {
      api.sfx("ok");
      bjMatch(true);
      bjDice();
    } else if (bj.phase === "quitAsk") bjLeave(api);
    return true;
  },
  onB(api) {
    if (bj.phase === "ponAsk") {
      // 見送る: 番は打った人の次へ
      bj.turn = (bj.ponFrom + 1) % 4;
      bj.phase = "draw";
      bj.wait = BJ_STEP;
    } else if (bj.phase === "quitAsk") bj.phase = bj.back;
    else if (bj.phase === "matchEnd") bjLeave(api);
    else {
      bj.back = bj.phase; // 勝負の途中は聞く
      bj.phase = "quitAsk";
    }
    return true;
  },
  input(api, dt, inp) {
    if (!bj.seats) bjMatch();
    bj.t += dt;
    // 十字キーの左右で選ぶ(押したときだけ 1 つ動く)。上でリーチをつける
    const dx = inp.x > 0.5 ? 1 : inp.x < -0.5 ? -1 : 0;
    const dy = inp.y < -0.5 ? -1 : inp.y > 0.5 ? 1 : 0;
    // 下でカン(自分の番は暗カン・加カン、ポンを聞かれているときは明カン D780)
    if (dy === 1 && bj.prevY !== 1) {
      if (bj.phase === "pick" && bj.drawn && bjKanOpts(0).length) bjKiKan(api);
      else if (bj.phase === "ponAsk" && bjCanMinkan()) bjMinkan(api, 0, bj.ponFrom, bj.ponTile);
    }
    if (bj.phase === "pick" && !bj.riichi[0]) {
      const n = bj.hands[0].length + (bj.drawn ? 1 : 0);
      // 「▲ リーチ」のあいだは、捨ててもテンパイが残る牌だけを渡る(todo 351)
      if (dx && dx !== bj.prevX) {
        for (let k = 0; k < n; k++) {
          bj.cur = (bj.cur + dx + n) % n;
          if (bjKiOk(bj.cur)) break;
        }
        api.sfx("cursor");
      }
      if (dy === -1 && dy !== bj.prevY && bjCanRiichi()) {
        bj.arm = !bj.arm;
        if (bj.arm && !bjKiOk(bj.cur)) {
          // いちばん近い選べる牌へ
          for (let d = 1; d < n; d++) {
            if (bj.cur - d >= 0 && bjKiOk(bj.cur - d)) { bj.cur -= d; break; }
            if (bj.cur + d < n && bjKiOk(bj.cur + d)) { bj.cur += d; break; }
          }
        }
        api.sfx("cursor");
      }
    }
    bj.prevX = dx;
    bj.prevY = dy;
    if (bj.phase !== "quitAsk") bjStep(api, dt);
  },
  drawGround(ctx, ox, oy, img) {
    bjDraw(ctx, ox, oy, typeof img === "function" ? img : () => null);
  },
};
