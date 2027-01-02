// 断片: ぱらいその門(D1156、D1157)。ぱーでれの空き地に、動く紙芝居を一つ足す。物語の中身を含む
// field/worlds/ のファイルは index.html の順に読む(tonari.js のすぐ下)。絵は docs/assets/padre/mon.py
"use strict";
// 帰り道(D1155)を見終わった人が、もう一度空き地に来ると、ぱーでれのいた所に、紙芝居の舞台だけが残っている
// のぼっていったものが、門の前に列を作り、天秤で羽と量られる。重ければ門を通る。言葉は出さない(何の重さかも言わない)
// ぴーは押しのけずに、列のいちばんうしろに、ちゃんとならんでいる
(() => {
  const M = window.BOGI_WORLDS.padre.maps.akichi;
  const now = () => performance.now() / 1000;
  const PV = { x: 232, y: 74 }, ARM = 62, CORD = 62, GY = 207; // 天秤の支点、腕、ひも、雲の床
  const LINE = ["b_denden", "pb_4", "b_daruma", "pb_7", "pi"];
  const HEAD = 118, STEP = 36; // 列の先頭と間
  // 一つずつの番: [始まる, 皿にのる, 傾きはじめる, おりる, 門に着く]。はじめはゆっくり、決まりが分かったら短く
  const TURN = [[2.0, 2.9, 4.1, 6.0, 8.2], [7.0, 7.8, 8.7, 10.2, 12.2], [11.0, 11.8, 12.5, 13.8, 15.8], [14.8, 15.6, 16.2, 17.4, 19.4], [19.2, 20.4, 23.2, 99, 99]];
  const FLY = 23.2, END = 31.5;
  const S = { t0: 0, on: false, snd: 0 };
  const ease = (u) => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u));
  const lerp = (a, b, u) => a + (b - a) * u;
  // 天秤の傾き(ラジアン。正 = ぼぎの皿が下がる)
  function tilt(t) {
    let a = Math.sin(t * 1.7) * 0.012;
    for (const [, on, fall, off] of TURN.slice(0, 4)) {
      if (t < on || t > off + 0.9) continue;
      if (t < fall) a += Math.sin((t - on) * 14) * 0.05 * Math.exp(-(t - on) * 3); // のった揺れ
      else if (t < off) a += 0.3 * ease((t - fall) / 0.45) + Math.sin((t - fall) * 11) * 0.05 * Math.exp(-(t - fall) * 2.6);
      else a += 0.3 * (1 - ease((t - off) / 0.8));
    }
    const on = TURN[4][1];
    if (t > on && t < FLY) a += Math.sin((t - on) * 14) * 0.03 * Math.exp(-(t - on) * 3); // ほとんど揺れない
    if (t >= FLY) a += -0.52 * Math.min(1, (t - FLY) / 0.09) + Math.sin((t - FLY) * 13) * 0.2 * Math.exp(-(t - FLY) * 1.5) * (t > FLY + 0.09 ? 1 : 0);
    return a;
  }
  const plate = (a, side) => [PV.x + side * Math.cos(a) * ARM, PV.y - side * Math.sin(a) * ARM + CORD];
  // 紙の人形。まわりに白い紙のふちを残して切りぬいた形(下の雲と空の絵の仲間に見せる)
  const papers = {};
  function paper(api, key) {
    const im = api.image(key);
    if (!im) return null;
    if (papers[key]) return papers[key];
    const [sx, sy, w, h] = key === "pi" ? [15, 2 * 64 + 25, 38, 23] : [0, 0, im.width, im.height];
    const cut = document.createElement("canvas"), c = document.createElement("canvas"), g0 = cut.getContext("2d"), g = c.getContext("2d");
    (cut.width = w + 6), (cut.height = h + 6), (c.width = w + 6), (c.height = h + 6);
    g0.drawImage(im, sx, sy, w, h, 3, 3, w, h);
    const ring = (r, color) => {
      const k = document.createElement("canvas"), q = k.getContext("2d");
      (k.width = c.width), (k.height = c.height);
      for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) if (x * x + y * y <= r * r + 1) q.drawImage(cut, x, y);
      q.globalCompositeOperation = "source-in";
      q.fillStyle = color;
      q.fillRect(0, 0, k.width, k.height);
      g.drawImage(k, 0, 0);
    };
    ring(3, "#b98a5e");
    ring(2, "#fffaf0");
    g.drawImage(cut, 0, 0);
    return (papers[key] = c);
  }
  const buf = document.createElement("canvas"), b = buf.getContext("2d");
  (buf.width = 480), (buf.height = 300);
  function bar(x0, y0, x1, y1, h, cols) {
    // 一点ずつ打つ(傾いても、ぼけない)
    const n = Math.round(x1 - x0);
    for (let i = 0; i <= n; i++) {
      const y = Math.round(lerp(y0, y1, i / n)), x = Math.round(x0) + i;
      for (let k = 0; k < h; k++) (b.fillStyle = cols[k]), b.fillRect(x, y + k, 1, 1);
    }
  }
  const put = (im, x, y, rot, a) => {
    b.save();
    b.globalAlpha = a == null ? 1 : a;
    b.translate(Math.round(x), Math.round(y));
    if (rot) b.translate(0, -im.height / 2), b.rotate(rot), b.translate(0, im.height / 2);
    b.drawImage(im, -Math.round(im.width / 2), -im.height + 3);
    b.restore();
  };
  // k 番目の人形の、いまの場所
  function where(k, t) {
    const [go, on, , off, gate] = TURN[k], a = tilt(t), [px, py] = plate(a, -1);
    const wob = (v) => (v ? Math.sin(t * 16 + k) * 0.09 : 0), hop = (v) => (v ? Math.abs(Math.sin(t * 8 + k)) * 3 : 0);
    if (t < go) {
      // 前が一つ進むたびに、一つつめる
      let x = HEAD - k * STEP, mv = false;
      for (let j = 0; j < k; j++) {
        const u = (t - TURN[j][0] - 0.5 - (k - j) * 0.18) / 0.8;
        x += STEP * ease(u);
        if (u > 0 && u < 1) mv = true;
      }
      return { x, y: GY - hop(mv), rot: wob(mv) };
    }
    if (t < on) {
      const u = (t - go) / (on - go);
      return { x: lerp(HEAD, px, u), y: lerp(GY, py + 1, u) - Math.sin(u * Math.PI) * 34, rot: 0 };
    }
    if (k === 4 && t >= FLY) return null;
    if (t < off) return { x: px, y: py + 1, rot: 0 };
    if (t < gate) {
      const u = (t - off) / (gate - off), q = Math.min(1, u / 0.25);
      return { x: lerp(px, 392, u), y: lerp(py, GY, q) - (q < 1 ? Math.sin(q * Math.PI) * 16 : hop(true)), rot: q < 1 ? 0 : wob(true), behind: true, a: 1 - Math.max(0, (u - 0.86) / 0.14) };
    }
    return null;
  }
  function scene(t, api) {
    b.imageSmoothingEnabled = false;
    b.save();
    b.beginPath();
    b.rect(10, 29, 460, 244);
    b.clip();
    b.translate(10, 29);
    b.drawImage(api.image("mon_bg"), 0, 0);
    // 門の中の光が、かすかに息をする
    b.fillStyle = `rgba(255, 246, 200, ${0.14 + 0.1 * Math.sin(t * 1.3)})`;
    b.fillRect(358, 129, 69, 74);
    const ps = LINE.map((key, k) => [key, where(k, t)]);
    for (const [key, w] of ps) if (w && w.behind) put(paper(api, key), w.x, w.y, w.rot, w.a);
    // 柱
    const INK = "#1a0d10";
    b.fillStyle = INK;
    b.fillRect(PV.x - 4, PV.y - 8, 8, GY - PV.y + 12);
    b.fillStyle = "#74432a";
    b.fillRect(PV.x - 3, PV.y - 7, 6, GY - PV.y + 10);
    b.fillStyle = "#99602f";
    b.fillRect(PV.x - 3, PV.y - 7, 2, GY - PV.y + 10);
    b.fillStyle = INK;
    b.fillRect(PV.x - 20, GY - 5, 40, 12);
    b.fillStyle = "#74432a";
    b.fillRect(PV.x - 19, GY - 4, 38, 10);
    b.fillStyle = "#99602f";
    b.fillRect(PV.x - 19, GY - 4, 38, 2);
    const a = tilt(t), P = [plate(a, -1), plate(a, 1)];
    bar(P[0][0], P[0][1] - CORD - 3, P[1][0], P[1][1] - CORD - 3, 7, [INK, "#b9783c", "#99602f", "#74432a", "#74432a", "#5b3020", INK]);
    // かなめの金具
    b.fillStyle = INK;
    b.fillRect(PV.x - 6, PV.y - 5, 12, 11);
    b.fillStyle = "#dea648";
    b.fillRect(PV.x - 5, PV.y - 4, 10, 9);
    b.fillStyle = "#fad670";
    b.fillRect(PV.x - 4, PV.y - 3, 4, 4);
    const cord = ([x, y]) => {
      b.fillStyle = "#5b3020";
      for (const s of [-1, 1]) for (let i = 4; i <= CORD; i++) b.fillRect(Math.round(x + (s * 24 * i) / CORD), Math.round(y - CORD + i), 1, 1);
    };
    P.forEach(cord);
    for (const [key, w] of ps) if (w && !w.behind && w.x >= HEAD + 2) put(paper(api, key), w.x, w.y, w.rot);
    // 羽。ぴーが飛んだあと、少しだけ浮いて、ゆっくり皿へもどる
    const h = api.image("mon_hane"), u = t - FLY;
    let hx = P[1][0], hy = P[1][1] - 2;
    if (u > 0.05 && u < 4.2) {
      const q = u / 4.2, up = Math.sin(Math.min(1, q * 1.0) * Math.PI) ** 0.7 * 52;
      (hx += Math.sin(u * 2.6) * 13 * (1 - q)), (hy = lerp(P[1][1] - 2, P[1][1] - 2, q) - up);
    }
    b.drawImage(h, Math.round(hx - 12), Math.round(hy - h.height + 2));
    for (const [x, y] of P) b.drawImage(api.image("mon_sara"), Math.round(x - 27), Math.round(y - 2));
    for (const [key, w] of ps.slice().reverse()) if (w && !w.behind && w.x < HEAD + 2) put(paper(api, key), w.x, w.y, w.rot);
    b.drawImage(api.image("mon_kumo"), 0, 0);
    b.restore();
    b.drawImage(api.image("kami_stage"), 0, 6);
    // 投石機の勢い: 紙芝居の木の枠もこえて、飛んでいく
    if (u >= 0 && u < 1.1) {
      const pi = paper(api, "pi"), [x0, y0] = plate(0, -1);
      for (const [d, al] of [[0.07, 0.22], [0.035, 0.45], [0, 1]]) {
        const v = Math.max(0, u - d);
        b.save();
        b.globalAlpha = al;
        b.translate(Math.round(10 + x0 - 300 * v), Math.round(29 + y0 - 12 - 620 * v + 190 * v * v));
        b.rotate(-v * 15);
        b.drawImage(pi, -Math.round(pi.width / 2), -Math.round(pi.height / 2));
        b.restore();
      }
    }
  }
  const SND = [[0.5, "hyoshigi"], ...TURN.slice(0, 4).flatMap(([, on, fall]) => [[on, "page"], [fall + 0.1, "hyoshigi"]]), [TURN[4][1], "page"], [FLY, "knock"], [FLY + 0.02, "whir"]];
  function play(api) {
    Object.assign(S, { on: true, t0: now(), snd: 0 });
    api.freeze(END + 0.6);
  }
  const g0 = M.drawGlow;
  M.drawGlow = function (ctx, ox, oy, t, api) {
    if (g0) g0.call(M, ctx, ox, oy, t, api);
    if (!S.on) return;
    const u = now() - S.t0;
    while (S.snd < SND.length && u >= SND[S.snd][0]) api.sfx(SND[S.snd++][1]);
    if (u >= END) {
      S.on = false;
      api.setFlag("mon");
      api.freeze(0);
      return;
    }
    scene(Math.floor(u * 15) / 15, api); // 手で動かす紙の人形の、かくかくした動き
    const m = ctx.getTransform();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const W = ctx.canvas.width, H = ctx.canvas.height;
    ctx.globalAlpha = Math.min(1, u / 0.5, (END - u) / 0.9);
    ctx.fillStyle = "#08080c";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(buf, 0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.setTransform(m);
  };
  window.MON = { play: () => play(window.MON.api), at: (t) => ((S.on = true), (S.t0 = now() - t), (S.snd = 99)), S };
  // 空き地に残っている舞台。見終わってからも残り、何度でも見られる(二度目からは、A で終えられる)
  const AT = { x: P_CART.x + 6, y: P_CART.y + 6 };
  const shown = (api) => api.flag("futari") && api.cleared("keiji");
  M.objects.push(
    kLure({ id: "monHikari", x: AT.x, y: AT.y, ly: -22, lure: "255, 230, 180", big: true, when: (api) => shown(api) && !api.flag("mon") && !S.on }),
    {
      id: "monButai",
      x: AT.x,
      y: AT.y,
      w: 1,
      h: 1,
      headY: 46,
      range: 48,
      hidden: (api) => !shown(api),
      noMark: () => S.on,
      draw(ctx, sx, sy, t, api) {
        const im = api.image("mon_butai");
        if (im) ctx.drawImage(im, Math.round(sx - 23), Math.round(sy - 38));
      },
      interact(api) {
        const u = now() - S.t0;
        if (!S.on) play(api);
        else if (api.flag("mon") && u > 1 && u < END - 1) S.t0 = now() - (END - 0.9);
      },
    }
  );
  const e0 = M.onEnter;
  M.onEnter = function (api) {
    window.MON.api = api;
    S.on = false;
    return e0 && e0.call(M, api);
  };
})();
