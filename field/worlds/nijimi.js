// にじみ(D1059): ある断片を終えると、その名残が、別の断片に一つだけ黙って現れる。
// 字も音も出さない。調べられない。台座や見届け(観測)の数にも入れない。気づいた人だけが、断片どうしのつながりを見つける。
// 一つの断片に一つまで。終える前の画面は、1 ドットも変えない。
(function () {
  const now = () => performance.now() / 1000;
  const wrap = (w, m, fx) => {
    const M = window.BOGI_WORLDS[w].maps[m];
    const g = M.drawGround;
    M.drawGround = function (ctx, ox, oy, img, api) {
      if (g) g.call(M, ctx, ox, oy, img, api);
      if (api) fx(ctx, ox, oy, img, api);
    };
  };

  // ---- 1 アンバリッド・ホテル → 荒川: 中庭の大銀杏の葉が、川を流れてくる ----
  // 葉は 2 ドットの升(背景の絵と同じつぶ)。川幅の中をゆっくり上下しながら右へ
  const LEAF = [[0, 26, 0], [262, 44, 1], [430, 34, 0], [716, 50, 1]]; // [はじめの x, y, 形]
  const SHAPE = [
    ["Y.YY", "YYYY", ".YYo", "..d."], // 扇の形。まんなかに切れこみ、下に軸
    [".YY.", "YYYd", "oYY.", ".Y.."], // 横に流れたとき
  ];
  const RIVER_W = 28 * 32 + 24;
  wrap("suzuki", "river", (ctx, ox, oy, img, api) => {
    if (!api.cleared("haihei")) return;
    const t = now();
    for (const [x0, y0, s] of LEAF) {
      const x = 2 * Math.round((((x0 + t * 9) % RIVER_W) - 12) / 2);
      const y = 2 * Math.round((y0 + Math.sin(t * 0.7 + x0) * 3) / 2);
      ctx.fillStyle = "rgba(60, 40, 60, 0.45)"; // 水に落ちた影
      ctx.fillRect(x + 2 + ox, y + 8 + oy, 6, 2);
      SHAPE[s].forEach((row, r) => {
        for (let c = 0; c < 4; c++) {
          if (row[c] === ".") continue;
          ctx.fillStyle = row[c] === "Y" ? "#ffe25a" : row[c] === "o" ? "#e0a838" : "#8a5a1c";
          ctx.fillRect(x + c * 2 + ox, y + r * 2 + oy, 2, 2);
        }
      });
    }
  });

  // ---- 2 宝舟 → 霞ヶ浦: 海に投げこまれた燃料の青い光が、水の底でゆっくり息をする ----
  // 岸の絵の水のドットだけを明るくする(機体、翼、岸の草にはかからない)。明るさは段で変える(ぼかしの輪に見せない)
  const X = 296, Y = 172, W = 136, H = 92; // 傾斜路の先の、左の水
  const CORE = [[62, 48, 46], [92, 60, 26], [34, 64, 22]]; // 沈んだ所 [x, y, 広がり]
  let src = null, glow = null, out = null;
  const water = (r, g, b) => b > r + 14 && b > g + 6;
  function build(bg) {
    const c = Object.assign(document.createElement("canvas"), { width: W, height: H });
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(bg, X, Y, W, H, 0, 0, W, H);
    src = g.getImageData(0, 0, W, H).data;
    glow = new Float32Array(W * H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (!water(src[i * 4], src[i * 4 + 1], src[i * 4 + 2])) continue;
        let v = 0;
        for (const [cx, cy, r] of CORE) v = Math.max(v, (r / 46) * (1 - Math.hypot(x - cx, (y - cy) * 1.7) / r));
        glow[i] = Math.max(0, v);
      }
    out = { c, g, d: g.createImageData(W, H) };
  }
  let last = -1;
  function paint(t) {
    const step = Math.floor(t * 10);
    if (step === last) return; // 0.1 秒ごとに塗りなおす
    last = step;
    const k = 0.62 + 0.38 * Math.sin((t * Math.PI * 2) / 9); // 9 秒でひと息
    const d = out.d.data;
    for (let y = 0; y < H; y++) {
      const wave = 0.09 * Math.sin(y * 0.55 + t * 1.6);
      for (let x = 0; x < W; x++) {
        const i = y * W + x, j = i * 4;
        d[j + 3] = 0;
        if (glow[i] <= 0) continue;
        const v = glow[i] * k * 1.5 + wave * Math.sin(x * 0.21 - t * 0.9);
        const s = Math.max(0, Math.min(5, Math.floor(v * 6 + ((x + y) & 1) * 0.5))) / 5; // 6 段。段のさかいは市松
        if (!s) continue;
        d[j] = src[j] + 6 * s; // 足すだけにして、水面の波の線を残す(光は水の底にある)
        d[j + 1] = src[j + 1] + 66 * s;
        d[j + 2] = src[j + 2] + 62 * s;
        d[j + 3] = 255;
      }
    }
    out.g.putImageData(out.d, 0, 0);
  }
  wrap("kasumi", "shore", (ctx, ox, oy, img, api) => {
    if (!api.cleared("takarabune")) return;
    const bg = typeof img === "function" ? img("bg_shore") : null;
    if (!bg) return;
    if (!out) build(bg);
    paint(now());
    ctx.drawImage(out.c, X + ox, Y + oy);
  });
})();
