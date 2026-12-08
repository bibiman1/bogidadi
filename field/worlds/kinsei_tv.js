// 金星の気象台のテレビの番組「ぼぎだぢクッキング」(勝った世界線の子供向けの人形劇。D996〜D1000、D1037〜D1039)。
// 絵は試し(docs/record/2026-12-05/cooking_gaichu/remake/、場面 0〜11、142.5 秒)をつないだ映像 cooking.mp4(音なし、2 倍の 960×576、12.5 こま/秒)。
// 人形は木の立体(Python で描いた)なので、コードに書き写さず映像にした。音はファイルにせず、下の音の表を audio.js の人形劇の楽器(sds2)で鳴らす。
// 音の表は docs/record/2026-12-05/cooking_full/cues.py が作ったもの(bgm の 2 つ目の数は長さ)。言葉は入れない(D1000)。
// 調べると画面いっぱいで流れ、終わるか B でテレビの前に戻る。時計は映像の時刻(映像が止まれば音も待つ)。
const KC_END = 142.48;
const KC_CUES = [
  [0.4, "whoosh", 1.2000000000000002, 0.08], [1.12, "bgm", 70.72, 2.0], [1.5, "slide", 1.0, 67, 79, 0.05], [2.5, "xylo", 72, 0.06],
  [2.57, "xylo", 76, 0.06], [2.64, "xylo", 79, 0.06], [2.71, "xylo", 84, 0.06], [2.78, "xylo", 88, 0.06],
  [3.4, "slide", 0.6400000000000002, 79, 91, 0.035], [4.3, "chirp", "ki", 1], [4.35, "chirp", "kk", 1], [4.4, "chirp", "pi", 1],
  [12.4, "xylo", 84, 0.05], [12.4, "chirp", "ki", 1], [12.9, "xylo", 88, 0.05], [16.25, "zip", 0.04], [16.7, "zip", 0.04], [17.35, "xylo", 81, 0.035],
  [17.792, "xylo", 88, 0.035], [18.233, "xylo", 88, 0.035], [18.675, "xylo", 81, 0.035], [19.117, "xylo", 84, 0.035], [19.558, "xylo", 88, 0.035],
  [20.7, "xylo", 84, 0.05], [20.7, "chirp", "kk", 1], [23.7, "xylo", 86, 0.035], [23.94, "xylo", 91, 0.035], [24.18, "xylo", 88, 0.035],
  [24.42, "xylo", 79, 0.035], [24.66, "xylo", 88, 0.035], [24.9, "xylo", 79, 0.035], [25.14, "xylo", 86, 0.035], [25.38, "xylo", 84, 0.035],
  [25.62, "xylo", 88, 0.035], [25.86, "xylo", 81, 0.035], [26.1, "xylo", 81, 0.035], [26.34, "xylo", 91, 0.035], [28.01, "xylo", 84, 0.05],
  [28.01, "chirp", "pi", 1], [28.51, "xylo", 88, 0.05], [31.18, "splat", 0.12], [31.95, "splat", 0.13], [32.67, "splat", 0.13999999999999999],
  [33.34, "splat", 0.15], [33.96, "splat", 0.16], [35.0, "wood", 0.12], [35.02, "chirp", "ki", -1], [36.04, "splat", 0.16999999999999998],
  [36.5, "splat", 0.18], [36.812, "splat", 0.19], [37.39, "splat", 0.2], [38.27, "wood", 0.12], [38.29, "chirp", "ki", -1], [39.206, "splat", 0.21],
  [39.554, "splat", 0.22], [45.5, "fire", 1.9, 0.07], [47.4, "xylo", 91, 0.05], [49.6, "xylo", 84, 0.05], [49.6, "chirp", "ki", 1],
  [50.1, "xylo", 88, 0.05], [51.04, "zip", 0.05], [51.69, "zip", 0.05], [52.34, "zip", 0.05], [53.64, "tick", 0.05], [53.66, "xylo", 84, 0.04],
  [54.24, "tick", 0.05], [54.26, "xylo", 87, 0.04], [54.84, "tick", 0.05], [54.86, "xylo", 90, 0.04], [57.59, "thump", 0.25], [57.59, "chirp", "pi", 1],
  [57.59, "ratchet", 2.05, 0.05], [59.64, "xylo", 96, 0.05], [59.99, "chomp", 0.08], [61.49, "thump", 0.25], [61.49, "chirp", "kk", 1],
  [61.49, "ratchet", 2.05, 0.05], [63.54, "xylo", 96, 0.05], [63.89, "chomp", 0.08], [65.39, "thump", 0.25], [65.39, "chirp", "ki", 1],
  [65.39, "ratchet", 2.450000000000001, 0.05], [67.84, "xylo", 96, 0.05], [67.99, "slide", 0.6, 76, 60, 0.05], [68.19, "chomp", 0.08],
  [71.84, "chirp", "ki", -1], [71.84, "drone", 13.9, 31, 0.08], [72.04, "bell", 43, 0.1], [72.19, "chirp", "ki", -1],
  [74.04, "whoosh", 3.8000000000000007, 0.05, false], [78.24, "bell", 38, 0.16], [78.24, "rumble", 2.5, 0.14], [79.54, "whoosh", 0.4, 0.06],
  [81.34, "trem", 4.4, 0.04], [81.94, "chomp", 0.06], [82.54, "chomp", 0.06], [83.14, "chomp", 0.06], [83.74, "retch", 0.12], [84.54, "retch", 0.12],
  [86.64, "splat", 0.14], [86.74, "slide", 0.5, 70, 55, 0.04], [88.4, "bgm", 11.0, 2.0], [88.85, "thump", 0.25], [88.85, "chirp", "pi", 1],
  [88.85, "ratchet", 1.05, 0.05], [89.9, "xylo", 96, 0.05], [90.169, "chomp", 0.08], [91.35, "thump", 0.25], [91.35, "chirp", "kk", 1],
  [91.35, "ratchet", 1.05, 0.05], [92.4, "xylo", 96, 0.05], [92.669, "chomp", 0.08], [93.85, "thump", 0.25], [93.85, "chirp", "ki", 1],
  [93.85, "ratchet", 2.3499999999999996, 0.05], [96.2, "xylo", 96, 0.05], [96.35, "slide", 0.6, 76, 60, 0.05], [96.469, "chomp", 0.08],
  [99.4, "chirp", "ki", -1], [99.4, "drone", 10.425, 31, 0.08], [99.6, "bell", 43, 0.1], [99.75, "chirp", "ki", -1],
  [101.05, "whoosh", 2.850000000000001, 0.05, false], [104.2, "bell", 38, 0.16], [104.2, "rumble", 2.5, 0.14], [105.175, "whoosh", 0.4, 0.06],
  [106.525, "trem", 3.3000000000000007, 0.04], [106.975, "chomp", 0.06], [107.425, "chomp", 0.06], [107.875, "chomp", 0.06], [108.325, "retch", 0.12],
  [108.925, "retch", 0.12], [110.5, "splat", 0.14], [110.6, "slide", 0.5, 70, 55, 0.04], [111.84, "bgm", 8.1, 2.0], [112.29, "thump", 0.25],
  [112.29, "chirp", "pi", 1], [112.29, "ratchet", 0.75, 0.05], [113.04, "xylo", 96, 0.05], [113.29, "chomp", 0.08], [114.39, "thump", 0.25],
  [114.39, "chirp", "kk", 1], [114.39, "ratchet", 0.7499999999999998, 0.05], [115.14, "xylo", 96, 0.05], [115.39, "chomp", 0.08],
  [116.49, "thump", 0.25], [116.49, "chirp", "ki", 1], [116.49, "ratchet", 0.8499999999999999, 0.05], [117.34, "xylo", 96, 0.05],
  [117.49, "slide", 0.6, 76, 60, 0.05], [117.59, "chomp", 0.08], [119.94, "chirp", "ki", -1], [119.94, "drone", 10.7, 31, 0.08],
  [120.14, "bell", 43, 0.1], [120.29, "chirp", "ki", -1], [121.14, "whoosh", 1.8000000000000003, 0.05, false], [123.14, "bell", 38, 0.16],
  [123.14, "rumble", 2.5, 0.14], [124.34, "whoosh", 0.4, 0.06], [128.14, "trem", 2.5, 0.04], [128.54, "chomp", 0.06], [128.94, "chomp", 0.06],
  [129.34, "chomp", 0.06], [129.74, "retch", 0.12], [131.24, "splat", 0.14], [131.34, "slide", 0.5, 70, 55, 0.04],
  [133.02, "whoosh", 1.5999999999999999, 0.05], [135.52, "wood", 0.06], [136.53, "slide", 0.5, 50, 58, 0.04], [137.22, "bd", 0.6],
  [137.22, "thump", 0.4], [137.24, "chirp", "ki", -1, 0.05], [137.48, "slide", 0.5, 50, 58, 0.04], [138.17, "bd", 0.6], [138.17, "thump", 0.4],
  [138.19, "chirp", "ki", -1, 0.05], [138.43, "slide", 0.5, 50, 58, 0.04], [139.12, "bd", 0.6], [139.12, "thump", 0.4],
  [139.14, "chirp", "ki", -1, 0.05], [140.02, "whoosh", 1.7999999999999998, 0.07, false], [141.42, "jingle"], [142.02, "chirp", "pi", 1],
  [142.12, "chirp", "kk", 1],
];
const kcS = { t: 0, i: 0, mode: "idle", last: 0, v: null, ok: false };
function kcVideo() {
  if (kcS.v) return kcS.v;
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.setAttribute("playsinline", "");
  v.setAttribute("muted", "");
  v.preload = "auto";
  v.addEventListener("canplay", () => (kcS.ok = true));
  v.addEventListener("error", () => (kcS.ok = false));
  v.src = "./assets/worlds/kinsei/cooking.mp4?v=706"; // 映像を作り直したら版を上げる(古い映像がキャッシュに残らないように。706 は地獄の絵を地獄草紙の絵柄に、D1042)
  return (kcS.v = v);
}
function kcLeave(api) {
  kcS.mode = "done";
  if (kcS.v) kcS.v.pause();
  api.sfx("sds2Stop"); // 鳴っている長い音(BGM、持続音)ごと消す
  api.warp("naka", "tv");
}
const KN_TVSHOW = {
  tile: T,
  bg: "#000",
  hidePlayer: true,
  map: kGrid(15, 9, () => false),
  legend: K_LEGEND,
  spawns: { view: { x: 7 * T, y: 4 * T, facing: "north" } },
  objects: [],
  triggers: [],
  onEnter() {
    const v = kcVideo();
    kcS.t = 0;
    kcS.i = 0;
    kcS.last = 0;
    kcS.mode = "play";
    try {
      v.currentTime = 0;
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  },
  debug: () => kcS,
  bgmLevel: () => (kcS.mode === "play" ? 0 : 1), // 番組のあいだは、気象台の地の音を消す
  onA: () => true,
  onB(api) {
    if (kcS.mode === "play") kcLeave(api);
    return true;
  },
  input(api, dt) {
    api.place(7 * T, 4 * T);
    if (kcS.mode !== "play") return;
    const v = kcS.v;
    // 映像が流れていれば、その時刻を時計にする。読めないときは本当の経過時間で進める(絵はタイトル画)
    const now = performance.now() / 1000;
    if (v && kcS.ok && !v.paused) kcS.t = v.currentTime;
    else if (!kcS.ok) kcS.t += kcS.last ? Math.min(0.25, now - kcS.last) : 0;
    else if (v && v.paused && !v.ended) {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    }
    kcS.last = now;
    while (kcS.i < KC_CUES.length && kcS.t >= KC_CUES[kcS.i][0]) api.sfx("sds2", ...KC_CUES[kcS.i++].slice(1));
    if (kcS.t >= KC_END || (v && v.ended)) kcLeave(api);
  },
  drawGround(ctx, ox, oy, img) {
    const W = 15 * T, H = 9 * T;
    ctx.save();
    ctx.fillStyle = "#000";
    ctx.fillRect(ox, oy, W, H);
    const v = kcS.v;
    if (v && kcS.ok && v.readyState >= 2) ctx.drawImage(v, ox, oy, W, H);
    else if (img.v_title) ctx.drawImage(img.v_title, ox + (W - 320) / 2, oy + (H - 192) / 2);
    // ブラウン管: 走査線と四隅の暗さ(鈴木商店のテレビと同じ手ざわり)
    ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
    for (let y = 0; y < H; y += 2) ctx.fillRect(ox, oy + y, W, 1);
    const g = ctx.createRadialGradient(ox + W / 2, oy + H / 2, H * 0.45, ox + W / 2, oy + H / 2, W * 0.62);
    g.addColorStop(0, "rgba(0, 0, 0, 0)");
    g.addColorStop(1, "rgba(0, 0, 0, 0.5)");
    ctx.fillStyle = g;
    ctx.fillRect(ox, oy, W, H);
    ctx.restore();
  },
};
