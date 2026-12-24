// 断片: 荒川の鈴木商店。店の中(昭和の事務所)のテレビと、鈴木商店の世界線の番組(todo 397、D899〜D901)。
// suzuki.js と suzuki_print.js のあとに読む(T、S_SHOP を使う)
// 番組は木星衛星軌道の戦い(はまぐりとすとんす)。絵はすべてコードで描く(PixelLab 0 回)。
// 歴史的な背景(制空戦争、銀河文明、太陽系帝国)は語らない(D901)。監督のテキストは docs/record/2026-12-02/
// 2 つ目の番組「深宇宙艦隊」(D909〜D912)は suzuki_tv2.js。調べるとメニューで番組と字幕(ロシア語・ラテン語・日本語)を選ぶ(D913)
"use strict";

// ---- テレビ(昭和の脚つきブラウン管)。応接のいすの奥、右の壁ぎわ(試し絵: docs/record/2026-12-02/tv/)----
const STV_POS = { x: 368, y: 124 }; // 足もと(脚の先)の中ほど
const stvDrawSet = (ctx, sx, sy, t, on) => {
  const x = Math.round(sx - 18);
  const y = Math.round(sy - 40);
  // 脚(4 本、少し開く)
  ctx.fillStyle = "#2a1a10";
  ctx.fillRect(x + 4, y + 30, 2, 10);
  ctx.fillRect(x + 30, y + 30, 2, 10);
  ctx.fillRect(x + 9, y + 30, 2, 8);
  ctx.fillRect(x + 25, y + 30, 2, 8);
  ctx.fillStyle = "#4a3020";
  ctx.fillRect(x + 3, y + 39, 3, 1);
  ctx.fillRect(x + 30, y + 39, 3, 1);
  // 木の箱
  ctx.fillStyle = "#3a2214";
  ctx.fillRect(x, y + 4, 36, 27);
  ctx.fillStyle = "#6e4426";
  ctx.fillRect(x + 1, y + 5, 34, 25);
  ctx.fillStyle = "#87583a";
  ctx.fillRect(x + 1, y + 5, 34, 2);
  ctx.fillStyle = "#57341e";
  ctx.fillRect(x + 1, y + 28, 34, 2);
  // ブラウン管(角の丸い画面)
  ctx.fillStyle = "#1e1a16";
  ctx.fillRect(x + 3, y + 8, 22, 19);
  ctx.fillStyle = on ? "#7d93a0" : "#3c4744";
  ctx.fillRect(x + 4, y + 9, 20, 17);
  ctx.fillStyle = "#1e1a16";
  ctx.fillRect(x + 4, y + 9, 1, 1);
  ctx.fillRect(x + 23, y + 9, 1, 1);
  ctx.fillRect(x + 4, y + 25, 1, 1);
  ctx.fillRect(x + 23, y + 25, 1, 1);
  if (on) {
    // 映っているあいだ、画面がちらつく
    const f = 0.25 + 0.2 * Math.sin(t * 13) + 0.1 * Math.sin(t * 31);
    ctx.fillStyle = `rgba(200, 230, 255, ${Math.max(0, f).toFixed(2)})`;
    ctx.fillRect(x + 4, y + 9, 20, 17);
  } else {
    ctx.fillStyle = "#56635e";
    ctx.fillRect(x + 6, y + 10, 5, 2); // 映りこみ
  }
  // つまみ 2 つとスピーカーの格子
  ctx.fillStyle = "#c9b48a";
  ctx.fillRect(x + 28, y + 9, 4, 4);
  ctx.fillRect(x + 28, y + 15, 4, 4);
  ctx.fillStyle = "#5a4a32";
  ctx.fillRect(x + 29, y + 10, 2, 1);
  ctx.fillRect(x + 30, y + 16, 1, 2);
  ctx.fillStyle = "#3a2214";
  for (let i = 0; i < 3; i++) ctx.fillRect(x + 27, y + 21 + i * 2, 6, 1);
  // 室内アンテナ
  ctx.strokeStyle = "#9a9a9a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 18.5, y + 4);
  ctx.lineTo(x + 10.5, y - 9);
  ctx.moveTo(x + 18.5, y + 4);
  ctx.lineTo(x + 27.5, y - 8);
  ctx.stroke();
  ctx.fillStyle = "#2a2a2a";
  ctx.fillRect(x + 16, y + 2, 5, 3);
};

S_SHOP.spawns.tv = { x: STV_POS.x, y: STV_POS.y + 26, facing: "north" };
S_SHOP.objects.push({
  id: "tv",
  x: STV_POS.x,
  y: STV_POS.y,
  w: 36,
  h: 50,
  headY: 46,
  iy: 18, // 調べる場所はテレビの手前
  range: 44,
  solid: { w: 36, h: 12, dy: -5 },
  draw(ctx, sx, sy, t) {
    stvDrawSet(ctx, sx, sy, t, false);
  },
  interact(api) {
    api.sfx("whir");
    api.warp("tv", "view");
  },
});

// ---- 番組(画面いっぱい。カメラは動かない)----
const STV_W = 480;
const STV_H = 288;
const STV_END = 134; // 秒
// 字幕(秒, 秒, 文)。テキストの言葉をなるべくそのまま(D900)。英語は i18n.js
const STV_SUBS = [
  [1, 5, "木星衛星軌道"],
  [5.5, 10, "銀通連の戦列艦 すとんす"],
  [10, 14.5, "すとんす、一騎打ちを申し出る"],
  [16, 19.5, "すとんすの口上"],
  [19.5, 23, "出自と要求の正当性"],
  [23, 26.5, "地球文化への侮蔑と侮辱"],
  [26.5, 30, "昨日の晩御飯の味わい深さ"],
  [31, 38, "はまぐり、スーパー光線砲"],
  [38, 42.5, "サイクロトロン、粒子加速"],
  [43, 46.5, "テラワット出力の荷電粒子ビーム"],
  [47, 50.5, "示威行為と八つ当たり"],
  [51, 56, "46サンチレールガン 9門 斉射"],
  [59, 64, "スタビライザー解除"],
  [64, 69.5, "毎秒1200発"],
  [71, 76, "劣等種族の悪あがきである"],
  [76, 80.5, "貴人達は卜占の最中である"],
  [80.5, 85, "位相を中立に。貴人の判断を待つ"],
  [86, 89.5, "一方そのころ"],
  [89.5, 94, "輸送船、反応炉を爆縮"],
  [94, 99, "マイクロブラックホールでスイングバイ"],
  [99, 104.5, "光速の0.1パーセント"],
  [106, 110.5, "カレーか、ハンバーグか"],
  [110.5, 115, "和風おろしか、デミグラスソースか"],
  [116, 119.5, "防御スクリーン、迎撃"],
  [119.5, 123.5, "その背後から、戦闘機の一群"],
  [124, 127.5, "すとんす、轟沈"],
  [127.5, 133, "貴人達の夕食は、決して供されることはなかった"],
];
// 字幕のロシア語とラテン語(D913)。STV_SUBS と同じ順
const STV_SUBS_RU = [
  "Орбита спутников Юпитера",
  "Линейный корабль Галактического торгового союза «Стонс»",
  "«Стонс» вызывает на поединок",
  "Речь «Стонса»",
  "Происхождение и правота его требований",
  "Презрение и оскорбления в адрес земной культуры",
  "Изысканный вкус вчерашнего ужина",
  "«Хамагури»: супер-лучевая пушка",
  "Циклотрон, разгон частиц",
  "Пучок заряженных частиц мощностью в тераватт",
  "Демонстрация силы и срыв злости",
  "Девять 46-сантиметровых рельсотронов, полный залп",
  "Стабилизаторы отключены",
  "1200 выстрелов в секунду",
  "Это лишь агония низшей расы",
  "Знатные господа заняты гаданием",
  "Фаза — нейтраль. Ждём решения господ",
  "Тем временем",
  "Транспорты схлопывают свои реакторы",
  "Гравитационный манёвр у микрочёрных дыр",
  "0,1 процента скорости света",
  "Карри или гамбургский стейк?",
  "С тёртым дайконом или с соусом демиглас?",
  "Защитный экран перехватывает",
  "Из-за него — стая истребителей",
  "«Стонс» потоплен",
  "Ужин знатных господ так и не был подан",
];
const STV_SUBS_LA = [
  "Orbita satellitum Iovis",
  "Navis aciei Foederis Mercatorii Galactici, STONS",
  "STONS ad singulare certamen provocat",
  "Oratio STONS",
  "Origo eius et iustitia postulatorum",
  "Contemptus et contumelia in cultum Terrae",
  "Sapor exquisitus cenae hesternae",
  "HAMAGURI: tormentum radiorum maximum",
  "Cyclotron, particulae accelerantur",
  "Radius particularum onustarum, virtute terawatt",
  "Ostentatio virium et ira in alios effusa",
  "Novem tormenta magnetica XLVI centimetrorum simul emittunt",
  "Stabilitores soluti",
  "MCC ictus singulis secundis",
  "Haec est vana luctatio generis inferioris",
  "Nobiles auguriis occupati sunt",
  "Phasis ad neutrum. Iudicium nobilium exspectatur",
  "Interea",
  "Naves onerariae reactores suos introrsum frangunt",
  "Circumvolatio circa foramina nigra minima",
  "Millesima pars velocitatis lucis",
  "Curry, an hamburgum?",
  "Raphanus rasus, an ius demi-glace?",
  "Scutum defensionis intercipit",
  "Post id, grex navicularum pugnatoriarum",
  "STONS mergitur",
  "Cena nobilium numquam apposita est",
];
// 音(秒, 名前)
const STV_SFX = [
  [9, "chime"],
  [36, "whir"],
  [43, "salvo"],
  [51, "salvo"],
  [59, "bari"],
  [89.5, "boom"],
  [94, "boom"],
  [116, "fizzle"],
  [124, "nuke"],
];
// mode: "menu"(言葉と番組を選ぶ。クソUI の STM、suzuki_tvmenu.js。D914、D918)/ "play"。screen: "sub"(言葉、先に出る)| "main"(番組)、sel: 選んでいる行、my: 前のこまの上下(押した瞬間だけ動かす)、mt: メニューの時計。prog: 0 = 木星の番組、1 = 深宇宙艦隊の番組(suzuki_tv2.js の SDS)。
// sub: 字幕の言葉 "ru" / "la" / "ja"。null は番組のもとの言葉(木星は日本語、深宇宙艦隊はロシア語)。D913
// direct: 確かめの台本用(0 か 1 を入れておくと、メニューを出さずにその番組から始める)
const sTv = { t: 0, sfxI: 0, last: 0, prog: 0, mode: "menu", screen: "main", sel: 0, my: 0, mt: 0, sub: null, direct: null };
const STV_LANGS = ["ru", "la", "ja"];
// 字幕を幅に合わせて折り返す(ことばの切れ目。空白のない日本語は字で)
const stvWrap = (s, max) => {
  const sp = s.indexOf(" ") >= 0;
  const out = [""];
  for (const w of sp ? s.split(" ") : Array.from(s)) {
    const cur = out[out.length - 1];
    const nx = cur ? cur + (sp ? " " : "") + w : w;
    if (window.bogiPix.width(nx) > max && cur) out.push(w);
    else out[out.length - 1] = nx;
  }
  return out;
};

// 決まった並びの乱数(星、破片)
const stvRand = (seed) => {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};
const STV_STARS = (() => {
  const r = stvRand(397);
  return Array.from({ length: 140 }, () => [r() * STV_W, r() * STV_H, r() < 0.15 ? 2 : 1, 0.4 + r() * 0.6]);
})();
const stvLerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
const stvEase = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

const stvStars = (ctx, drift) => {
  ctx.fillStyle = "#05060c";
  ctx.fillRect(0, 0, STV_W, STV_H);
  for (const [x, y, s, a] of STV_STARS) {
    ctx.fillStyle = `rgba(230, 232, 255, ${a})`;
    ctx.fillRect(Math.round((x - drift * s * 3 + STV_W * 4) % STV_W), Math.round(y), s, s);
  }
};

// 木星(縞と大赤斑)。(cx, cy) は中心、r は半径
const stvJupiter = (ctx, cx, cy, r) => {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const bands = ["#e6d3b3", "#c9a27a", "#efe2c8", "#b07a52", "#e3cfab", "#c48d60", "#f0e4cc", "#a56e48", "#dcc49c", "#c9a27a", "#e9d8ba"];
  const bh = (r * 2) / bands.length;
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(cx - r, cy - r + i * bh, r * 2, bh + 1);
  });
  ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
  for (let i = 0; i < 9; i++) ctx.fillRect(cx - r + ((i * 53) % (r * 2)), cy - r + bh * (1 + i) + bh * 0.4, r * 0.5, 1);
  ctx.fillStyle = "#b4553a";
  ctx.beginPath();
  ctx.ellipse(cx + r * 0.25, cy + r * 0.38, r * 0.14, r * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  // 影(右下が夜)
  const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.2, cx, cy, r * 1.05);
  g.addColorStop(0, "rgba(0, 0, 0, 0)");
  g.addColorStop(0.75, "rgba(0, 0, 0, 0.15)");
  g.addColorStop(1, "rgba(0, 0, 10, 0.7)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
};
const stvMoon = (ctx, x, y, r, c) => {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.beginPath();
  ctx.arc(x + r * 0.35, y + r * 0.3, r * 0.8, 0, Math.PI * 2);
  ctx.fill();
};

// すとんす: 巨大な銀色のガー。(x, y) は体の中心、s は大きさ、dir は 1 で右向き。col は体の色
const stvGar = (ctx, x, y, s, dir, col, t) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * dir, s);
  const sway = Math.sin(t * 1.3) * 2;
  // ひれ(背、しり、腹、尾)
  ctx.fillStyle = col.fin;
  ctx.beginPath();
  ctx.moveTo(-34, -9);
  ctx.lineTo(-48, -22 + sway * 0.3);
  ctx.lineTo(-52, -8);
  ctx.moveTo(-34, 9);
  ctx.lineTo(-47, 21 - sway * 0.3);
  ctx.lineTo(-52, 8);
  ctx.moveTo(4, 10);
  ctx.lineTo(-4, 18);
  ctx.lineTo(-10, 11);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-56, 0);
  ctx.quadraticCurveTo(-74, -18 + sway, -84, -12 + sway);
  ctx.quadraticCurveTo(-78, 0, -84, 12 + sway);
  ctx.quadraticCurveTo(-74, 18 + sway, -56, 0);
  ctx.fill();
  // 体(細長い)
  ctx.fillStyle = col.body;
  ctx.beginPath();
  ctx.moveTo(46, -5);
  ctx.quadraticCurveTo(20, -14, -20, -12);
  ctx.quadraticCurveTo(-50, -9, -60, 0);
  ctx.quadraticCurveTo(-50, 9, -20, 12);
  ctx.quadraticCurveTo(20, 14, 46, 5);
  ctx.closePath();
  ctx.fill();
  // うろこ(ひし形の格子)
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = col.scale;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let i = -70; i < 60; i += 6) {
    ctx.moveTo(i, -14);
    ctx.lineTo(i + 14, 14);
    ctx.moveTo(i + 14, -14);
    ctx.lineTo(i, 14);
  }
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  ctx.fillRect(-60, -12, 110, 5);
  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.fillRect(-60, 6, 110, 8);
  ctx.restore();
  // 長いくちばし
  ctx.fillStyle = col.body;
  ctx.beginPath();
  ctx.moveTo(44, -5);
  ctx.lineTo(92, -1);
  ctx.lineTo(92, 1);
  ctx.lineTo(44, 5);
  ctx.fill();
  ctx.fillStyle = col.scale;
  ctx.fillRect(48, -0.4, 42, 0.8);
  ctx.fillStyle = "#f4f4f0";
  for (let i = 50; i < 88; i += 5) ctx.fillRect(i, 0.5, 1, 1.4);
  // 目
  ctx.fillStyle = "#101010";
  ctx.beginPath();
  ctx.arc(40, -3, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8d070";
  ctx.fillRect(40, -4, 1, 1);
  ctx.restore();
};
const STV_SILVER = { body: "#b9bec6", fin: "#8b929c", scale: "#7c838e" };
const stvHueCol = (h, l) => ({ body: `hsl(${h}, 70%, ${l}%)`, fin: `hsl(${h}, 60%, ${l - 15}%)`, scale: `hsl(${h}, 50%, ${l - 22}%)` });

// はまぐり: 長い円筒の両端に円錐、上に艦橋と砲塔。(x, y) は中心、s は大きさ、a は向き(ラジアン)。gun は砲の向き(艦に対して)
const stvHama = (ctx, x, y, s, a, gun) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.scale(s, s);
  // 円錐と円筒
  ctx.fillStyle = "#7c838c";
  ctx.beginPath();
  ctx.moveTo(-60, 0);
  ctx.lineTo(-42, -8);
  ctx.lineTo(42, -8);
  ctx.lineTo(60, 0);
  ctx.lineTo(42, 8);
  ctx.lineTo(-42, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#9aa1aa";
  ctx.fillRect(-42, -8, 84, 4);
  ctx.fillStyle = "#5c626a";
  ctx.fillRect(-42, 4, 84, 4);
  ctx.fillStyle = "#4a4f56";
  for (let i = -36; i <= 36; i += 12) ctx.fillRect(i, -8, 1, 16);
  // 艦橋(水上艦のような塔)
  ctx.fillStyle = "#8a9199";
  ctx.fillRect(-4, -20, 10, 12);
  ctx.fillRect(-1, -27, 5, 7);
  ctx.fillStyle = "#3a3f46";
  ctx.fillRect(-3, -17, 8, 2);
  ctx.fillStyle = "#c8c8c0";
  ctx.fillRect(1, -33, 1, 6);
  // 3 連装の砲塔 3 基(46 サンチレールガン 9 門)
  for (const tx of [-28, -15, 22]) {
    ctx.save();
    ctx.translate(tx, -8);
    ctx.fillStyle = "#6a7078";
    ctx.fillRect(-4, -4, 8, 4);
    ctx.rotate(gun + (tx > 0 ? Math.PI : 0) * 0);
    ctx.fillStyle = "#454a51";
    for (let b = -1; b <= 1; b++) ctx.fillRect(0, -2.5 + b * 1.2, 11, 0.8);
    ctx.restore();
  }
  ctx.restore();
};

// 光る点と尾(砲弾、ビームの先)
const stvGlow = (ctx, x, y, r, c) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, c);
  g.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
};
const stvRainbow = (ctx, x, y, rx, ry, t, alpha) => {
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = `hsla(${(i * 50 + t * 240) % 360}, 90%, 65%, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, rx + i * 2, ry + i * 1.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
};
// 戦闘機(小さな矢じり)と噴射
const stvFighter = (ctx, x, y, a, t) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.fillStyle = `rgba(140, 200, 255, ${0.5 + 0.3 * Math.sin(t * 40)})`;
  ctx.fillRect(-12, -1, 7, 2);
  ctx.fillStyle = "#d8dce2";
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(-5, -4);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-5, 4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

// ---- 場面 ----
// 1 邂逅(0〜15 秒)
const stvS1 = (ctx, lt, t) => {
  stvStars(ctx, lt * 0.3);
  stvJupiter(ctx, 430, 330, 170);
  stvMoon(ctx, 120, 40, 5, "#e8d46a");
  stvMoon(ctx, 40, 230, 4, "#efece4");
  const green = stvEase((lt - 9) / 2.5);
  const col = green > 0 ? { body: `rgb(${stvLerp(185, 90, green)}, ${stvLerp(190, 200, green)}, ${stvLerp(198, 110, green)})`, fin: STV_SILVER.fin, scale: STV_SILVER.scale } : STV_SILVER;
  stvGar(ctx, stvLerp(60, 150, lt / 15), 150, 1.05, 1, col, t);
  ctx.save(); // 左向き(左右を返す。回すと艦橋が下になる)
  ctx.translate(stvLerp(440, 370, lt / 15), 70);
  ctx.scale(-1, 1);
  stvHama(ctx, 0, 0, 0.75, 0, 0);
  ctx.restore();
};
// 2 口上(15〜30 秒): 体の色が七色に移る
const stvS2 = (ctx, lt, t) => {
  stvStars(ctx, lt * 0.2);
  const h = (lt * 50) % 360;
  stvGlow(ctx, 240, 140, 200, `hsla(${h}, 80%, 55%, 0.25)`);
  stvGar(ctx, 230, 145, 2.2, 1, stvHueCol(h, 62), t);
};
// はまぐりのサイクロトロンはコマの形(todo 398、D902): 胴体が芯で、8 本の柱は胴体に垂直な面に放射状にのびる。回るときも軸は胴体。
// 胴体の向き u(画面の上)と、それに直交する n。輪は画面では n の向きに長く、u の向きに k 倍つぶれた楕円
const stvRingPt = (cx, cy, u, n, R, k, th) => [cx + n[0] * R * Math.cos(th) + u[0] * R * k * Math.sin(th), cy + n[1] * R * Math.cos(th) + u[1] * R * k * Math.sin(th)];
// はまぐり(胴体のまわりに roll だけ回す。0 で艦橋が上。艦橋と砲塔は cos(roll) でつぶし、裏にあるときは胴体の後ろに描く)
const stvHamaRoll = (ctx, x, y, s, a, roll) => {
  const c = Math.cos(roll);
  const sup = (front) => {
    if (Math.sin(roll) > 0 !== front) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.scale(s, s * c);
    ctx.fillStyle = "#8a9199";
    ctx.fillRect(-4, -20, 10, 12);
    ctx.fillRect(-1, -27, 5, 7);
    ctx.fillStyle = "#3a3f46";
    ctx.fillRect(-3, -17, 8, 2);
    ctx.fillStyle = "#c8c8c0";
    ctx.fillRect(1, -33, 1, 6);
    for (const tx of [-28, -15, 22]) {
      ctx.fillStyle = "#6a7078";
      ctx.fillRect(tx - 4, -12, 8, 4);
      ctx.fillStyle = "#454a51";
      for (let b = -1; b <= 1; b++) ctx.fillRect(tx, -10.5 + b * 1.2, 11, 0.8);
    }
    ctx.restore();
  };
  sup(false);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.scale(s, s);
  ctx.fillStyle = "#7c838c";
  ctx.beginPath();
  ctx.moveTo(-60, 0);
  ctx.lineTo(-42, -8);
  ctx.lineTo(42, -8);
  ctx.lineTo(60, 0);
  ctx.lineTo(42, 8);
  ctx.lineTo(-42, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#9aa1aa";
  ctx.fillRect(-42, -8, 84, 4);
  ctx.fillStyle = "#5c626a";
  ctx.fillRect(-42, 4, 84, 4);
  ctx.fillStyle = "#4a4f56";
  for (let i = -36; i <= 36; i += 12) ctx.fillRect(i, -8, 1, 16);
  // 胴を回る光の筋(回っているのが分かるように)
  ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
  const ph = (((roll / (Math.PI * 2)) % 1) + 1) % 1;
  ctx.fillRect(-42, -8 + ph * 16, 84, 1);
  ctx.restore();
  sup(true);
};
// 柱と輪(胴体のまん中が芯)。grow 0〜1 で柱がのび、fold 0〜1 で先が倒れてつながる。spin は輪の回り。front は手前の半分だけ
const stvCyclo = (ctx, cx, cy, a, R, k, grow, fold, spin, front, lw = 3) => {
  const u = [Math.cos(a), Math.sin(a)];
  const n = [-Math.sin(a), Math.cos(a)];
  ctx.strokeStyle = "#a8aeb6";
  ctx.lineWidth = lw;
  for (let i = 0; i < 8; i++) {
    const th = (i / 8) * Math.PI * 2 + spin;
    if (Math.sin(th) > 0 !== front) continue; // sin > 0 が手前
    const r = R * grow;
    const [x0, y0] = stvRingPt(cx, cy, u, n, 10, k, th);
    const [x1, y1] = stvRingPt(cx, cy, u, n, r, k, th);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    if (fold > 0) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let j = 1; j <= 6; j++) {
        const [x, y] = stvRingPt(cx, cy, u, n, r, k, th + ((Math.PI * 2) / 8) * fold * (j / 6));
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
};
// 粒子を加速している輪の光(手前か奥の半分)と、輪を回る粒子
const stvRingGlow = (ctx, cx, cy, a, R, k, lt, front, alpha) => {
  const u = [Math.cos(a), Math.sin(a)];
  const n = [-Math.sin(a), Math.cos(a)];
  ctx.strokeStyle = `rgba(120, 200, 255, ${alpha})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let j = 0; j <= 32; j++) {
    const [x, y] = stvRingPt(cx, cy, u, n, R, k, (front ? 0 : Math.PI) + (j / 32) * Math.PI);
    if (j) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
  ctx.stroke();
  const p = (lt * 3) % (Math.PI * 2);
  if (Math.sin(p) > 0 === front) {
    const [x, y] = stvRingPt(cx, cy, u, n, R, k, p);
    stvGlow(ctx, x, y, 8, "rgba(200, 240, 255, 0.95)");
  }
};

// 3 光線砲(30〜50 秒)
const stvS3 = (ctx, lt, t) => {
  stvStars(ctx, lt * 0.2);
  if (lt < 10) {
    // はまぐりの胴体を芯に、8 本の柱が放射状にのび、先が倒れてつながり、円環になる(コマの形)
    stvJupiter(ctx, 60, 330, 150);
    const cx = 240;
    const cy = 150;
    const a = -0.15;
    const R = 75;
    const k = 0.38;
    const grow = stvEase(lt / 4);
    const fold = stvEase((lt - 4.5) / 2.5);
    const glow = 0.3 + 0.5 * stvEase((lt - 7.5) / 2.5);
    stvCyclo(ctx, cx, cy, a, R, k, grow, fold, 0, false);
    if (lt > 7.5) stvRingGlow(ctx, cx, cy, a, R, k, lt, false, glow);
    stvHamaRoll(ctx, cx, cy, 1.3, a, 0);
    stvCyclo(ctx, cx, cy, a, R, k, grow, fold, 0, true);
    if (lt > 7.5) stvRingGlow(ctx, cx, cy, a, R, k, lt, true, glow);
    return;
  }
  // すとんすのまわりの虚空に、サイクロトロンが 5 つ。はまぐりのビームが直撃し、防御スクリーンが七色に光る
  const gx = 300;
  const gy = 150;
  stvGar(ctx, gx, gy, 1.2, -1, STV_SILVER, t);
  const n = Math.min(5, Math.floor((lt - 10) / 0.5));
  for (let i = 0; i < n; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const rx = gx + Math.cos(a) * 80;
    const ry = gy + Math.sin(a) * 60;
    ctx.strokeStyle = "rgba(255, 220, 150, 0.8)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 12, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    const p = lt * 6 + i;
    stvGlow(ctx, rx + Math.cos(p) * 12, ry + Math.sin(p) * 12, 5, "rgba(255, 240, 200, 0.9)");
  }
  if (lt >= 13 && lt < 16.5) {
    // はまぐりの荷電粒子ビーム(左から)
    const k = Math.min(1, (lt - 13) / 0.3);
    ctx.fillStyle = "rgba(160, 220, 255, 0.85)";
    ctx.fillRect(0, gy - 3, (gx - 40) * k, 6);
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.fillRect(0, gy - 1, (gx - 40) * k, 2);
    if (k >= 1) stvRainbow(ctx, gx - 40, gy, 10 + Math.sin(lt * 20) * 2, 30, lt, 0.8);
  }
  if (lt >= 17) {
    // すとんすの 5 本のビームは、木星の磁気圏で曲がり、あらぬ方へ
    const k = stvEase((lt - 17) / 2.5);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const rx = gx + Math.cos(a) * 80;
      const ry = gy + Math.sin(a) * 60;
      ctx.strokeStyle = `rgba(255, 200, 120, ${0.8 * (1 - Math.max(0, lt - 19.5))})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + (i - 2) * 120 * k, ry - 200 * k, rx + (i - 2) * 260 * k + 100 * k, ry - 60 * k + (i % 2 ? 200 : -120) * k);
      ctx.stroke();
    }
  }
};
// 4 斉射と乱射(50〜70 秒)
const stvS4 = (ctx, lt, t) => {
  stvStars(ctx, lt * 0.2);
  stvJupiter(ctx, 480, 20, 120);
  const hx = 110;
  const hy = 160;
  const gx = 380;
  const gy = 150;
  stvGar(ctx, gx, gy, 0.9, -1, STV_SILVER, t);
  if (lt < 9) {
    // 艦腹を見せて 9 門を向け、斉射。砲弾はゆっくり進む
    stvHama(ctx, hx, hy, 1.1, 0, -0.08);
    if (lt > 1) {
      const k = Math.min(1, (lt - 1) / 5.5);
      for (let i = 0; i < 9; i++) {
        const sx = stvLerp(hx - 20 + (i % 3) * 14, gx - 40, k);
        const sy = stvLerp(hy - 18 + Math.floor(i / 3) * 4 - 4, gy - 10 + (i - 4) * 4, k);
        stvGlow(ctx, sx, sy, 4, "rgba(255, 230, 180, 0.9)");
      }
      if (lt < 1.4) stvGlow(ctx, hx, hy - 12, 30, "rgba(255, 240, 200, 0.7)");
    }
    if (lt > 6.5) {
      // 防御スクリーンが 9 つに分かれ、着弾を包む
      for (let i = 0; i < 9; i++) stvRainbow(ctx, gx - 40, gy - 10 + (i - 4) * 4, 3, 2, lt + i, 0.5);
    }
    return;
  }
  // スタビライザー解除。反動で胴体を軸にコマのように回り、輪の面に乱射(todo 398)
  const cx = hx + 40;
  const cy = hy - 10;
  const a = -1.15; // 胴体を立て気味に(コマの軸)
  const R = 60;
  const k = 0.35;
  const spin = (lt - 9) * (lt - 9) * 1.6;
  const u = [Math.cos(a), Math.sin(a)];
  const n = [-Math.sin(a), Math.cos(a)];
  // 砲弾: 輪の面に、古いものほど遠く(渦を巻いて外へ)
  const shells = (front) => {
    if (lt >= 18.5) return;
    ctx.strokeStyle = "rgba(255, 225, 170, 0.85)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 90; i++) {
      const age = (i / 90) * 1.6;
      const th = (lt - age - 9) * (lt - age - 9) * 1.6 + (i % 3) * ((Math.PI * 2) / 3);
      if (Math.sin(th) > 0 !== front) continue;
      const d = 20 + age * 170;
      const [x, y] = stvRingPt(cx, cy, u, n, d, k, th);
      const [x2, y2] = stvRingPt(cx, cy, u, n, d + 7, k, th);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  };
  shells(false);
  stvCyclo(ctx, cx, cy, a, R, k, 1, 1, spin, false);
  stvHamaRoll(ctx, cx, cy, 1.0, a, spin);
  stvCyclo(ctx, cx, cy, a, R, k, 1, 1, spin, true);
  shells(true);
  if (lt < 18.5) stvGlow(ctx, cx, cy, 26, `rgba(255, 220, 160, ${0.25 + 0.2 * Math.sin(t * 50)})`);
};
// 5 防御スクリーンの見立て(70〜85 秒)
const stvS5 = (ctx, lt, t) => {
  stvStars(ctx, lt * 0.1);
  const gx = 250;
  const gy = 150;
  stvGar(ctx, gx, gy, 1.6, -1, STV_SILVER, t);
  // 膜(六角の網が、ゆっくり脈うつ)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(gx, gy, 175, 70, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = `rgba(150, 255, 220, ${0.18 + 0.08 * Math.sin(t * 2)})`;
  ctx.lineWidth = 1;
  for (let y = 70; y < 240; y += 12) {
    for (let x = 60; x < 440; x += 14) {
      const ox = (Math.floor(y / 12) % 2) * 7;
      ctx.beginPath();
      ctx.arc(x + ox, y, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(150, 255, 220, 0.5)";
  ctx.beginPath();
  ctx.ellipse(gx, gy, 175, 70, 0, 0, Math.PI * 2);
  ctx.stroke();
  // 遠くで回るだけのはまぐり
  stvCyclo(ctx, 430, 50, -1.15, 15, 0.35, 1, 1, t * 3, false, 1);
  stvHamaRoll(ctx, 430, 50, 0.25, -1.15, t * 3); // 胴体を軸に回る(todo 398)
  stvCyclo(ctx, 430, 50, -1.15, 15, 0.35, 1, 1, t * 3, true, 1);
};
// 6 伏兵(85〜105 秒)
const stvS6 = (ctx, lt, t) => {
  stvStars(ctx, lt * 0.4);
  stvJupiter(ctx, 520, 340, 260);
  // 木星の薄い輪
  ctx.strokeStyle = "rgba(200, 180, 150, 0.25)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(520, 340, 330, 60, -0.15, 0, Math.PI * 2);
  ctx.stroke();
  // 名もない月と、そばの輸送船。月と岩塊が順に爆縮し、黒い点(事象の地平線)が砲弾を曲げる
  const holes = [
    [140, 200, 3.5],
    [230, 120, 9.5],
    [330, 70, 12.5],
  ];
  holes.forEach(([x, y, tt], i) => {
    if (lt < tt) {
      if (i === 0) stvMoon(ctx, x, y, 12, "#8a8a8a");
      else {
        ctx.fillStyle = "#6a6058";
        ctx.fillRect(x - 4, y - 3, 8, 6);
      }
      ctx.fillStyle = "#b0a890";
      ctx.fillRect(x + (i === 0 ? 12 : 4), y - 2, 6, 3); // 輸送船
    } else {
      const e = lt - tt;
      if (e < 0.6) stvGlow(ctx, x, y, 40 * (1 - e), "rgba(255, 255, 255, 0.95)");
      ctx.strokeStyle = "rgba(255, 200, 140, 0.6)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 5 + Math.sin(t * 8) * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  // 砲弾の道すじ: 左から月へ → 急角度で曲がり、岩塊から岩塊へ、最後は真上へ
  const path = [
    [-10, 240, 0],
    [140, 200, 3.5],
    [230, 120, 9.5],
    [330, 70, 12.5],
    [360, -40, 15],
  ];
  let px = path[0][0];
  let py = path[0][1];
  for (let i = 1; i < path.length; i++) {
    const [x0, y0, t0] = path[i - 1];
    const [x1, y1, t1] = path[i];
    if (lt >= t0) {
      const k = Math.min(1, (lt - t0) / (t1 - t0));
      px = stvLerp(x0, x1, k);
      py = stvLerp(y0, y1, k);
    }
  }
  stvGlow(ctx, px, py, 7, "rgba(255, 235, 190, 1)");
  // 輪の中から戦闘機の一群が追いかける
  if (lt > 5) {
    for (let i = 0; i < 6; i++) {
      const lag = 1.2 + i * 0.35;
      let fx = path[0][0];
      let fy = path[0][1];
      const ft = lt - lag;
      for (let j = 1; j < path.length; j++) {
        const [x0, y0, t0] = path[j - 1];
        const [x1, y1, t1] = path[j];
        if (ft >= t0) {
          const k = Math.min(1, (ft - t0) / (t1 - t0));
          fx = stvLerp(x0, x1, k);
          fy = stvLerp(y0, y1, k);
        }
      }
      if (ft > 0) stvFighter(ctx, fx + (i % 2) * 6, fy + (i % 3) * 5 - 5, Math.atan2(-1, 0.4), t);
    }
  }
  // 速さの線
  if (lt > 14) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    const r = stvRand(Math.floor(lt * 20));
    for (let i = 0; i < 30; i++) ctx.fillRect(r() * STV_W, r() * STV_H, 1, 10 + r() * 30);
  }
};
// 7 晩御飯の卜占(105〜115 秒)
const stvDish = (ctx, x, y, kind) => {
  ctx.fillStyle = "#f2f0ea";
  ctx.beginPath();
  ctx.ellipse(x, y, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  if (kind === "curry") {
    ctx.fillStyle = "#fafafa";
    ctx.beginPath();
    ctx.ellipse(x - 7, y - 1, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#b07a1e";
    ctx.beginPath();
    ctx.ellipse(x + 6, y, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d86a2a";
    ctx.fillRect(x + 3, y - 2, 3, 2);
    ctx.fillStyle = "#e8c050";
    ctx.fillRect(x + 8, y + 1, 3, 2);
  } else {
    ctx.fillStyle = "#6a3a20";
    ctx.beginPath();
    ctx.ellipse(x, y - 1, 13, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (kind === "oroshi") {
      ctx.fillStyle = "#f4f2ea";
      ctx.beginPath();
      ctx.ellipse(x, y - 4, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#5aa040";
      ctx.fillRect(x - 1, y - 7, 3, 2);
    } else if (kind === "demi") {
      ctx.fillStyle = "#3a1a0c";
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
      ctx.fillRect(x - 5, y - 4, 4, 1);
    }
  }
};
const stvS7 = (ctx, lt, t) => {
  ctx.fillStyle = "#1a1024";
  ctx.fillRect(0, 0, STV_W, STV_H);
  stvGlow(ctx, 240, 150, 170, `hsla(${(t * 30) % 360}, 60%, 40%, 0.35)`);
  // 卜占の珠
  stvGlow(ctx, 240, 165, 30, "rgba(220, 200, 255, 0.9)");
  ctx.fillStyle = "#2a1e38";
  ctx.fillRect(200, 180, 80, 10);
  // いろいろな種族の貴人(輪になって珠をのぞく)
  const nobles = [
    [110, 150, "#6a8ad8"],
    [160, 205, "#c86a9a"],
    [320, 205, "#7ac8a0"],
    [370, 150, "#d8b04a"],
    [240, 95, "#9a7ad8"],
  ];
  nobles.forEach(([x, y, c], i) => {
    const bob = Math.sin(t * 2 + i) * 2;
    ctx.fillStyle = c;
    if (i === 0) {
      ctx.fillRect(x - 6, y - 40 + bob, 12, 40); // 背の高い種族
      ctx.fillRect(x - 10, y - 46 + bob, 20, 8);
    } else if (i === 1) {
      ctx.beginPath(); // まるい種族、目がたくさん
      ctx.arc(x, y - 14 + bob, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      for (let k = 0; k < 5; k++) ctx.fillRect(x - 9 + k * 4, y - 18 + bob + (k % 2) * 3, 2, 2);
    } else if (i === 2) {
      ctx.fillRect(x - 8, y - 26 + bob, 16, 18); // 触手の種族
      for (let k = 0; k < 4; k++) ctx.fillRect(x - 8 + k * 5, y - 8 + bob, 2, 8 + Math.sin(t * 4 + k) * 3);
    } else if (i === 3) {
      ctx.beginPath(); // 結晶の種族
      ctx.moveTo(x, y - 44 + bob);
      ctx.lineTo(x + 12, y - 12 + bob);
      ctx.lineTo(x, y + bob);
      ctx.lineTo(x - 12, y - 12 + bob);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(x - 16, y - 10 + bob, 32, 10); // 平たい種族、冠つき
      ctx.fillStyle = "#f0d060";
      ctx.fillRect(x - 6, y - 15 + bob, 12, 5);
    }
  });
  // 珠の上に、占っている晩御飯
  const pair = lt < 5 ? ["curry", "hamb"] : ["oroshi", "demi"];
  const sw = Math.floor(lt * 1.5) % 2;
  for (const [i, x] of [[0, 180], [1, 300]]) {
    ctx.save();
    ctx.translate(x, 58 + ((sw ? i : 1 - i) ? 4 : 0));
    ctx.scale(2, 2);
    stvGlow(ctx, 0, 0, 26, "rgba(255, 240, 200, 0.25)");
    stvDish(ctx, 0, 0, pair[i]);
    ctx.restore();
  }
};
// 8 轟沈(115〜134 秒)
const stvS8 = (ctx, lt, t) => {
  stvStars(ctx, lt * 0.1);
  const gx = 240;
  const gy = 90;
  const sink = lt > 9 ? stvEase((lt - 9) / 6) : 0;
  if (lt < 9) {
    stvGar(ctx, gx, gy, 1.7, -1, STV_SILVER, t);
  } else {
    // まっぷたつ
    ctx.save();
    ctx.translate(-30 * sink, 25 * sink);
    ctx.rotate(-0.25 * sink);
    ctx.beginPath();
    ctx.rect(0, 0, gx - 8, STV_H);
    ctx.clip();
    stvGar(ctx, gx, gy, 1.7, -1, { body: "#8a8e94", fin: "#5c6168", scale: "#4c5158" }, t);
    ctx.restore();
    ctx.save();
    ctx.translate(30 * sink, 30 * sink);
    ctx.rotate(0.3 * sink);
    ctx.beginPath();
    ctx.rect(gx - 8, 0, STV_W, STV_H);
    ctx.clip();
    stvGar(ctx, gx, gy, 1.7, -1, { body: "#8a8e94", fin: "#5c6168", scale: "#4c5158" }, t);
    ctx.restore();
    const r = stvRand(9 + Math.floor(lt * 8));
    for (let i = 0; i < 8; i++) stvGlow(ctx, gx - 60 + r() * 120, gy - 10 + r() * 40 + sink * 20, 10 + r() * 20, `rgba(255, ${150 + Math.floor(r() * 90)}, 80, 0.8)`);
    if (lt < 9.6) {
      ctx.fillStyle = `rgba(255, 255, 255, ${1 - (lt - 9) / 0.6})`;
      ctx.fillRect(0, 0, STV_W, STV_H);
    }
    return;
  }
  // 防御スクリーンを迎撃の側へ集める
  stvRainbow(ctx, gx, gy + 22, 40, 6, lt, 0.5);
  // 砲弾が下から → 自動迎撃レーザーで蒸発
  const shellY = stvLerp(300, 140, lt / 1.6);
  if (lt < 1.6) {
    stvGlow(ctx, gx, shellY, 7, "rgba(255, 235, 190, 1)");
    ctx.fillStyle = "rgba(255, 235, 190, 0.5)";
    ctx.fillRect(gx - 1, shellY, 2, 40);
  } else if (lt < 2.4) {
    ctx.strokeStyle = "rgba(255, 80, 80, 0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy + 14);
    ctx.lineTo(gx, 140);
    ctx.stroke();
    stvGlow(ctx, gx, 140, 26 * (1 - (lt - 1.6) / 0.8), "rgba(255, 255, 255, 1)");
  }
  // その背後から戦闘機の一群が、機首の機関砲を撃ちながら駆け上がる
  if (lt > 2.4) {
    const k = stvEase((lt - 2.4) / 6);
    for (let i = 0; i < 6; i++) {
      const fx = gx - 40 + i * 16;
      const fy = stvLerp(320 + (i % 3) * 20, gy + 40, k);
      stvFighter(ctx, fx, fy, -Math.PI / 2, t);
      if (Math.floor(t * 20 + i) % 2) {
        ctx.fillStyle = "rgba(255, 220, 120, 0.9)";
        for (let d = 1; d < 5; d++) ctx.fillRect(fx, fy - 8 - d * ((t * 300 + i * 17) % 22), 1, 4);
      }
    }
    if (lt > 6) {
      const r = stvRand(3 + Math.floor(lt * 10));
      for (let i = 0; i < 6; i++) stvGlow(ctx, gx - 50 + r() * 100, gy + 4 + r() * 14, 5, "rgba(255, 200, 100, 0.9)");
    }
  }
};
const STV_SCENES = [
  [0, 15, stvS1],
  [15, 30, stvS2],
  [30, 50, stvS3],
  [50, 70, stvS4],
  [70, 85, stvS5],
  [85, 105, stvS6],
  [105, 115, stvS7],
  [115, STV_END, stvS8],
];

// 砂嵐(はじめと終わり)
const stvNoise = (ctx, a) => {
  const r = stvRand(Math.floor(performance.now() / 50));
  for (let y = 0; y < STV_H; y += 3) {
    for (let x = 0; x < STV_W; x += 4) {
      const v = Math.floor(r() * 255);
      ctx.fillStyle = `rgba(${v}, ${v}, ${v}, ${a})`;
      ctx.fillRect(x, y, 4, 3);
    }
  }
};

const stvDraw = (ctx, ox, oy) => {
  const t = sTv.t;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  ctx.rect(0, 0, STV_W, STV_H);
  ctx.clip();
  const sc = STV_SCENES.find(([a, b]) => t >= a && t < b) || STV_SCENES[STV_SCENES.length - 1];
  sc[2](ctx, t - sc[0], t);
  // 場面のつなぎは短い暗転
  const edge = Math.min(t - sc[0], sc[1] - t);
  if (edge < 0.35) {
    ctx.fillStyle = `rgba(0, 0, 0, ${1 - edge / 0.35})`;
    ctx.fillRect(0, 0, STV_W, STV_H);
  }
  // 字幕
  const si = STV_SUBS.findIndex(([a, b]) => t >= a && t < b);
  if (si >= 0 && window.bogiPix) {
    const s = sTv.sub === "ru" ? STV_SUBS_RU[si] : sTv.sub === "la" ? STV_SUBS_LA[si] : STV_SUBS[si][2];
    const lines = stvWrap(s, 440);
    const w = Math.max(...lines.map((l) => window.bogiPix.width(l)));
    const y0 = STV_H - 24 - (lines.length - 1) * 18;
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(Math.round((STV_W - w) / 2) - 6, y0 - 6, w + 12, lines.length * 18 + 2);
    lines.forEach((l, i) => window.bogiPix.text(ctx, l, Math.round((STV_W - window.bogiPix.width(l)) / 2), y0 + i * 18, 1));
  }
  // ブラウン管: 走査線、ちらつき、四隅の暗さ
  ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
  for (let y = 0; y < STV_H; y += 2) ctx.fillRect(0, y, STV_W, 1);
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.02 + 0.015 * Math.sin(t * 60)).toFixed(3)})`;
  ctx.fillRect(0, 0, STV_W, STV_H);
  const g = ctx.createRadialGradient(STV_W / 2, STV_H / 2, STV_H * 0.45, STV_W / 2, STV_H / 2, STV_W * 0.62);
  g.addColorStop(0, "rgba(0, 0, 0, 0)");
  g.addColorStop(1, "rgba(0, 0, 0, 0.6)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STV_W, STV_H);
  if (t < 0.8) stvNoise(ctx, 1 - t / 0.8);
  if (t > STV_END - 1.2) stvNoise(ctx, Math.min(1, (t - (STV_END - 1.2)) / 0.4));
  ctx.restore();
};

const S_TV = {
  tile: T,
  bg: "#000",
  hidePlayer: true,
  map: kGrid(15, 9, () => false),
  legend: K_LEGEND,
  spawns: { view: { x: 7 * T, y: 4 * T, facing: "north" } },
  objects: [],
  triggers: [],
  onEnter() {
    sTv.t = 0;
    sTv.sfxI = 0;
    sTv.last = 0;
    sTv.mode = "menu";
    // D918: 毎回まず言葉の画面。矢印は前に選んだ言葉(はじめは日本語)
    sTv.screen = "sub";
    sTv.sel = sTv.sub ? Math.max(0, STV_LANGS.indexOf(sTv.sub)) : STV_LANGS.indexOf("ja");
    sTv.my = 0;
    sTv.mt = 0;
    if (sTv.direct !== null) {
      sTv.prog = sTv.direct;
      sTv.mode = "play";
    }
  },
  debug: () => sTv,
  // 人形劇のあいだは、地の音(ブーン)を消す。番組の終わりか、やめて店へ戻れば元の大きさ(D969)
  bgmLevel: () => (sTv.mode === "play" && sTv.t < (sTv.prog ? SDS.END : JUP.END) ? 0 : 1),
  // A: メニューで決める(D913、D914)
  onA(api) {
    if (sTv.mode !== "menu") return true;
    if (sTv.screen === "sub") {
      // 言葉を決めて、番組メニューへ(D918)
      sTv.sub = STV_LANGS[sTv.sel];
      sTv.screen = "main";
      sTv.sel = 0;
      api.sfx("ok");
      return true;
    }
    const it = STM.MAIN[sTv.sel];
    if (it && it.prog !== undefined) {
      sTv.prog = it.prog;
      SDS.lang = sTv.sub || "ru"; // 深宇宙艦隊の打鍵音の表は言葉で変わる(D920)。最初のこまから合わせる
      sTv.mode = "play";
      sTv.t = 0;
      sTv.sfxI = 0;
      sTv.last = 0;
      api.sfx("whir");
    } else {
      sTv.mode = "done";
      api.warp("shop", "tv");
    }
    return true;
  },
  // B で番組をやめて、テレビの前に戻る
  onB(api) {
    if (sTv.mode === "menu") {
      // 番組メニューからは言葉の画面へ、言葉の画面からは店へ(D918)
      if (sTv.screen === "main") {
        sTv.screen = "sub";
        sTv.sel = Math.max(0, STV_LANGS.indexOf(sTv.sub));
        api.sfx("cursor");
      } else {
        sTv.mode = "done";
        api.warp("shop", "tv");
      }
      return true;
    }
    if (sTv.mode !== "play") return true;
    sTv.t = (sTv.prog ? SDS.END : JUP.END) + 1;
    api.sfx("sds2Stop");
    api.warp("shop", "tv");
    return true;
  },
  // 時計は本当の経過時間で進める(ゲームの dt は 0.05 秒で頭打ちなので、スマホでゆっくりになる。D886 と同じ)
  input(api, dt, inp) {
    api.place(7 * T, 4 * T);
    if (sTv.mode === "menu") {
      // 上下は押した瞬間だけ 1 行うごく
      const y = inp && Math.abs(inp.y) > 0.5 ? Math.sign(inp.y) : 0;
      if (y && y !== sTv.my) {
        const n = sTv.screen === "sub" ? STM.SUB.length : STM.MAIN.length;
        sTv.sel = (sTv.sel + y + n) % n;
        api.sfx("cursor");
      }
      sTv.my = y;
      sTv.mt += dt || 0;
      return;
    }
    if (sTv.mode !== "play") return;
    const end = sTv.prog ? SDS.END : JUP.END; // 木星は人形劇(suzuki_jup.js、todo 407)
    const sfx = sTv.prog ? SDS.SFX : JUP.SFX;
    if (sTv.t > end) return;
    const now = performance.now() / 1000;
    sTv.t += sTv.last ? Math.min(0.25, now - sTv.last) : 0;
    sTv.last = now;
    while (sTv.sfxI < sfx.length && sTv.t >= sfx[sTv.sfxI][0]) api.sfx(...sfx[sTv.sfxI++].slice(1));
    if (sTv.t >= end) {
      api.sfx("sds2Stop"); // 人形劇の長い音も止める
      api.warp("shop", "tv");
    }
  },
  drawGround(ctx, ox, oy, img) {
    if (sTv.mode !== "play") return STM.draw(ctx, ox, oy, { screen: sTv.screen, sel: sTv.sel, t: sTv.mt, sub: sTv.sub }, img);
    SDS.lang = sTv.sub || "ru";
    JUP.lang = sTv.sub || "ja";
    if (sTv.prog) SDS.draw(ctx, ox, oy, sTv.t, img);
    else JUP.draw(ctx, ox, oy, sTv.t, img);
  },
};
