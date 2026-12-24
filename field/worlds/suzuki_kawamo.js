// 荒川の川面のきらめき(Q12 の案 1、D1056): 河川敷の川面で、夕焼けの短い光がふっと明るくなって消えながら、ゆっくり右へ流れる。
// 夕日の映る左ほど多い。描いてある川を目覚めさせるだけで、新しい物は足さない(D757 の形)。字も音もなし。PixelLab 0 回。
// 試しは docs/record/2026-12-24/kawamo/(trial.js、q12_an.gif)
(function () {
  const now = () => performance.now() / 1000;
  const rnd = (n) => {
    let s = (n * 2654435761) >>> 0;
    s ^= s >>> 13;
    s = Math.imul(s, 1274126177) >>> 0;
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const N = 26, X1 = 600, Y0 = 18, Y1 = 58, V = 3; // 数、右の端、川の上下、流れる速さ(ドット/秒)
  const M = window.BOGI_WORLDS.suzuki.maps.river;
  const g = M.drawGround;
  M.drawGround = function (ctx, ox, oy, img, api) {
    if (g) g.call(M, ctx, ox, oy, img, api);
    const t = now();
    for (let i = 0; i < N; i++) {
      const P = 3 + rnd(i * 7 + 1) * 2.5, ph = rnd(i * 7 + 2) * P;
      const k = Math.floor((t + ph) / P), u = ((t + ph) % P) / P;
      const id = i * 1000 + k;
      // 背景の絵は 2 ドットで 1 つぶ。光も 2 ドットの升にそろえる(D563)
      const x = 2 * Math.round((X1 * Math.pow(rnd(id * 3 + 1), 1.7) + u * P * V) / 2);
      const y = Y0 + 2 * Math.floor((rnd(id * 3 + 2) * (Y1 - Y0)) / 2);
      const w = 2 * (2 + Math.floor(rnd(id * 3 + 3) * 3));
      const a = Math.sin(Math.PI * u) * Math.min(1, 0.5 + 0.8 * Math.max(0, 1 - x / X1));
      ctx.fillStyle = `rgba(255, 252, 232, ${a.toFixed(3)})`;
      ctx.fillRect(x + ox, y + oy, w, 2);
    }
  };
})();
