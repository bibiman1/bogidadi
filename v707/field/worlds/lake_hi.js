// 凍った湖のほうとう屋の、だるまストーブの火の窓(Q10 の案 1、D885): 描いてある火を目覚めさせる。新しい物は足さない(D758 の形)。
// 火の窓の 1 ドットずつを、絵の色の段(赤茶 → 橙 → 黄 → クリーム → 白)の上でゆっくり上げ下げする。
// ゆらぎは下から上へ流れ、ときどき全体が少し落ちる。まわりの床に、同じ拍子でほのかな火あかり。字も音も湯気もなし。
// 作りは南極の燭台の火(church_hi.js、D844)と同じ。PixelLab 0 回。
(function () {
  const now = () => performance.now() / 1000;
  // k_stove.png の火の窓の色の段(絵の 7 色)
  const PAL = ["rgb(169,69,57)", "rgb(220,124,73)", "rgb(243,162,65)", "rgb(246,181,81)", "rgb(250,203,117)", "rgb(253,231,188)", "rgb(254,252,250)"];
  // 火の窓の段(絵の (24, 101) から。. は火でない所)
  const X0 = 24;
  const Y0 = 101;
  const HEAT = [
    "....................",
    ".01555222000000.....",
    "0026555533111400....",
    "0456655552222410....",
    "0456644552224410....",
    "0455656655444440....",
    "0454656655544440....",
    "0456555555644440....",
    "0255555555664430....",
    "0355533555666430....",
    "0225255556662030....",
    "0222555555522200....",
    "0022222222220000....",
    ".00000000000000.....",
  ];
  // 全体の明るさ(燭台の火と同じ形。0.6〜1.0)
  const k = (t) => 0.8 + 0.12 * Math.sin(t * 1.7) + 0.08 * Math.sin(t * 5.3 + 1.1);
  function fire(ctx, sx, sy) {
    const t = now();
    const ix = sx - 32; // 絵の左上(stove は 64 × 144、中心が sx, sy)
    const iy = sy - 72;
    const g = k(t);
    // 床の火あかり
    const a = Math.max(0, (g - 0.62) * 0.4);
    const cx = ix + 32;
    const cy = iy + 122;
    const gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, 52);
    gr.addColorStop(0, `rgba(255, 170, 90, ${a})`);
    gr.addColorStop(1, "rgba(255, 170, 90, 0)");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = gr;
    ctx.fillRect(cx - 52, cy - 52, 104, 104);
    ctx.restore();
    // 火の窓
    const base = (g - 0.8) * 6; // -1.2〜+1.2
    for (let r = 0; r < HEAT.length; r++) {
      const row = HEAT[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === ".") continue;
        const h = +ch;
        // 下から上へ流れるゆらぎ(炎が立ちのぼる)
        const n = 0.9 * Math.sin((r + t * 3.2) * 0.75 + c * 0.45) + 0.6 * Math.sin(c * 1.3 - t * 1.9 + r * 0.3);
        let d = Math.round(base + n * 0.9 - 0.3);
        if (h === 0) d = Math.min(Math.max(d, 0), 1); // へりの赤茶は、明るくなるだけ
        const v = Math.max(0, Math.min(6, h + d));
        if (v === h) continue;
        ctx.fillStyle = PAL[v];
        ctx.fillRect(ix + X0 + c, iy + Y0 + r, 1, 1);
      }
    }
  }
  const M = window.BOGI_WORLDS.lake.maps.shop;
  const stove = M.objects.find((o) => o.img === "k_stove");
  if (stove) stove.draw = fire;
})();
