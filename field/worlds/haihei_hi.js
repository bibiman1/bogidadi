// アンバリッド・ホテルの目覚め(Q11、D1054): 描いてある物を目覚めさせる。新しい物は足さない(D757 の形)。字も音もなし。
// 1. 洋室(room2)の蓄音機: 盤の上の光が、2 秒で一回りする(さっきまで誰かが聴いていた)。
// 2. 中庭(yard)の大銀杏: 茂りの下の縁から、3 秒ほどごとに葉が一枚ゆらゆら落ち、地面で少しして消える。
// 試しは docs/record/2026-12-13/hotel/(trial.js、q11_1_gramophone.gif、q11_2_ginkgo.gif)。PixelLab 0 回。
(function () {
  const T = 32;
  const now = () => performance.now() / 1000;
  const px = (ctx, x, y, w, h, c) => ((ctx.fillStyle = c), ctx.fillRect(Math.round(x), Math.round(y), w, h));
  const wrap = (m, fx) => {
    const M = window.BOGI_WORLDS.haihei.maps[m];
    const g = M.drawOverlay;
    M.drawOverlay = function (ctx, ox, oy, t, api) {
      if (g) g.call(M, ctx, ox, oy, t, api);
      fx(ctx, ox, oy, now());
    };
  };
  // 1. 蓄音機(haihei.js の ROOM2、wx_gramophone を (7.4T, 3.1T) に。絵のまんなかが盤のまんなか)
  wrap("room2", (ctx, ox, oy, t) => {
    const cx = 7.4 * T + ox, cy = 3.1 * T - 21 + oy;
    const a = (t / 2) * Math.PI * 2;
    px(ctx, cx + Math.cos(a) * 5 - 1, cy + Math.sin(a) * 2, 2, 1, "rgba(246, 214, 160, 1)");
    px(ctx, cx + Math.cos(a - 0.5) * 5 - 1, cy + Math.sin(a - 0.5) * 2, 1, 1, "rgba(232, 196, 140, 0.45)");
  });
  // 2. 大銀杏(haihei.js の YARD、ginkgo_big を (9T, 12.6T) に)。12 秒で 4 枚をくり返す
  const LEAVES = [[0.3, 262, 344], [3.2, 308, 350], [6.1, 280, 346], [9.0, 318, 342]];
  const LOOP = 12, FALL = 2.6;
  wrap("yard", (ctx, ox, oy, t) => {
    for (const [t0, x0, y0] of LEAVES) {
      const u = (((t - t0) % LOOP) + LOOP) % LOOP;
      const gy = 396 + ((x0 * 7) % 14);
      let x, y, alpha = 1, flip = 0;
      if (u < FALL) {
        y = y0 + ((gy - y0) * u) / FALL;
        x = x0 + Math.sin(u * 2.6) * 7 + u * 3;
        flip = Math.floor(u * 5) % 2;
      } else {
        y = gy;
        x = x0 + Math.sin(FALL * 2.6) * 7 + FALL * 3;
        alpha = Math.max(0, 1 - (u - FALL - 1.5));
        if (alpha <= 0) continue;
      }
      const c = `rgba(255, 230, 96, ${alpha})`, d = `rgba(150, 100, 24, ${alpha})`;
      if (flip) {
        px(ctx, x + ox, y + oy, 2, 3, c);
        px(ctx, x + 2 + ox, y + 1 + oy, 1, 2, d);
        px(ctx, x + ox, y + 3 + oy, 2, 1, d);
      } else {
        px(ctx, x + ox, y + oy, 3, 2, c);
        px(ctx, x + ox, y + 2 + oy, 3, 1, d);
        px(ctx, x + 3 + ox, y + 1 + oy, 1, 1, d);
      }
    }
  });
})();
