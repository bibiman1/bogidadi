// 断片: ぱらいその門(D1156、D1157)。ぱーでれの空き地に、動く紙芝居を一つ足す。物語の中身を含む
// field/worlds/ のファイルは index.html の順に読む(tonari.js のすぐ下)。絵は docs/assets/padre/mon.py
"use strict";
// となりの席(D1151)で二人がならぶと、霧の向こうで拍子木が鳴り、光の中を、紙芝居の舞台だけがおりてくる(D1158)
// 二人は、うしろ姿のまま、いっしょに見る。終わると舞台は空へもどる。そのあとが帰り道(D1155)
// 見終わったあとは、自分の席に座れば、一人でもう一度見られる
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
    b.fillStyle = "#08080c"; // 木の枠の外も、毎回消す(飛んだぴーの切れはしが残る)
    b.fillRect(0, 0, 480, 300);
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
  // 見ている二人のうしろ姿。顔は見えない。dir が -1 / 1 のときだけ、横を向いてくちばしと目が見える
  function back(cx, top, col, dir) {
    const RX = 35, RY = 24, cy = top + RY;
    for (let y = -RY; y <= RY; y++) {
      const w = Math.round(RX * Math.sqrt(1 - (y / RY) ** 2));
      for (let x = -w; x <= w; x++) {
        const e = (x / RX) ** 2 + (y / RY) ** 2, lit = ((x + 2) / (RX - 3)) ** 2 + ((y + 1) / (RY - 3)) ** 2;
        b.fillStyle = e > 0.9 ? "#2a1a20" : y < 0 && lit > 0.86 ? col[2] : (x + y) % 2 && y < -6 ? col[1] : col[0]; // ふちに、紙芝居の明かり
        b.fillRect(cx + x, cy + y, 1, 1);
      }
    }
    if (!dir) return;
    b.fillStyle = "#2a1a20";
    b.fillRect(cx + dir * 34 - 5, cy - 5, 11, 9);
    b.fillStyle = "#b0662e";
    b.fillRect(cx + dir * 35 - 4, cy - 4, 8, 7);
    b.fillStyle = "#1a0d10";
    b.fillRect(cx + dir * 22 - 1, cy - 7, 4, 5);
  }
  const KI = ["#6e6048", "#7c6c50", "#e6cf92"], PI = ["#7c4c5e", "#8a566a", "#f0b0b4"];
  function audience(t) {
    const br = Math.round(Math.sin(t * 1.6) * 0.8), br2 = Math.round(Math.sin(t * 1.6 + 2) * 0.8);
    const inn = Math.round(52 * (1 - ease(t / 0.8) + ease((t - END + 0.6) / 0.6))); // 下から入って、下へ出る
    const ki = () => back(S.solo ? 240 : 275, 261 + inn + br + (t > FLY + 0.1 && t < FLY + 2 ? -3 : 0), KI, t > 26.4 && t < 29 && !S.solo ? -1 : 0);
    if (t > 29.5 || S.solo) ki(); // くちばしが隠れないよう、横を向くほうを手前に
    if (!S.solo) {
      // ぴー: 自分が列に見えると、少し身をのりだす。皿にのると、そっぽを向く。飛んだあと、しずむ
      // きーが見るのをやめると、きーの方を見ている(帰り道と同じ)
      let dir = 0, dy = 0;
      if (t > 4.6 && t < 7) dy = -3;
      if (t > 21) dir = -1;
      if (t > FLY + 0.5) dy = 5;
      if (t > 30) dir = 1;
      back(202, 262 + inn + br2 + dy, PI, dir);
    }
    // きー: 飛んでいった方を見上げ、ぴーの方を見て、また前を向く
    if (!S.solo && t <= 29.5) ki();
  }
  // 舞台がおりてくる → 近づく → 見る → はなれる → 空へもどる
  const DOWN = 4.2, NEARSEC = 1.1, UP = 4;
  const AT = { x: P_CART.x + 6, y: P_CART.y + 6 };
  const T_SHOW = DOWN + NEARSEC, T_BACK = T_SHOW + END, T_UP = T_BACK + NEARSEC, T_ALL = T_UP + UP;
  const clk = () => now() - S.t0;
  function play(api, solo) {
    Object.assign(S, { on: true, t0: now(), snd: 0, solo: !!solo, k: false });
    api.face("east");
    api.freeze(T_UP + (solo ? 0.4 : 1.6)); // 舞台がのぼっていくのを、少し見送ってから動ける
    api.sfx("hyoshigi");
  }
  // 舞台の高さ(0 = 地面)と、濃さ
  function lift(u) {
    if (u < DOWN) return [(1 - ease((u - 0.8) / (DOWN - 1.1))) * 190, ease((u - 0.8) / 1)];
    if (u < T_UP) return [0, 1];
    const q = Math.min(1, (u - T_UP) / UP);
    return [q * q * 210, 1 - ease((q - 0.45) / 0.5)];
  }
  const g0 = M.drawGlow;
  M.drawGlow = function (ctx, ox, oy, t, api) {
    if (g0) g0.call(M, ctx, ox, oy, t, api);
    if (!S.on) return;
    const u = clk(), v = u - T_SHOW;
    if (u >= T_ALL) return void (S.on = false);
    while (S.snd < SND.length && v >= SND[S.snd][0] && v < END) api.sfx(SND[S.snd++][1]);
    if (v >= END && !S.k) {
      S.k = true;
      api.setFlag("mon");
      if (!S.solo) api.setFlag("issho");
    }
    // 舞台をつつむ光の柱
    const a = ease(u / 1.4) * (1 - ease((u - T_UP - 2.2) / 1.6)), X = Math.round(ox + AT.x), Y = Math.round(oy + AT.y);
    const g = ctx.createLinearGradient(X - 34, 0, X + 34, 0);
    g.addColorStop(0, "rgba(255, 232, 170, 0)");
    g.addColorStop(0.5, `rgba(255, 232, 170, ${0.42 * a * (0.9 + 0.1 * Math.sin(t * 3))})`);
    g.addColorStop(1, "rgba(255, 232, 170, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(X - 34, 0);
    ctx.lineTo(X - 34, Y);
    ctx.ellipse(X, Y, 34, 10, 0, Math.PI, 0, true);
    ctx.lineTo(X + 34, 0);
    ctx.closePath();
    ctx.fill();
    const [h, al] = lift(u), im = api.image("mon_butai");
    if (im && al > 0) {
      ctx.globalAlpha = al;
      ctx.drawImage(im, X - 23, Math.round(Y - 38 - h));
      ctx.globalAlpha = 1;
    }
    if (u < DOWN || u >= T_UP) return;
    // 舞台の中へ、目が近づいていく。終わると、また空き地へはなれる
    const k = u < T_SHOW ? ease((u - DOWN) / NEARSEC) : u < T_BACK ? 1 : 1 - ease((u - T_BACK) / NEARSEC);
    scene(Math.floor(Math.max(0, Math.min(END, v)) * 15) / 15, api); // 手で動かす紙の人形の、かくかくした動き
    if (k > 0.98) audience(Math.floor(v * 15) / 15);
    const m = ctx.getTransform(), p0 = m.transformPoint(new DOMPoint(X - 23, Y - 38)), W = ctx.canvas.width, H = ctx.canvas.height, z = m.a;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = `rgba(8, 8, 12, ${k})`;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.min(1, k * 4);
    ctx.drawImage(buf, 0, 0, 480, 300, lerp(p0.x, 0, k), lerp(p0.y, 0, k), lerp(46 * z, W, k), lerp(32 * z, H, k));
    ctx.globalAlpha = 1;
    ctx.setTransform(m);
  };
  window.MON = { at: (t, solo) => Object.assign(S, { on: true, t0: now() - t - T_SHOW, snd: 99, solo: !!solo }), T_SHOW, END, S };
  const again = (api) => api.flag("issho") && api.flag("futari");
  M.objects.push(
    {
      id: "monButai",
      x: AT.x,
      y: AT.y,
      w: 1,
      h: 1,
      headY: 46,
      hidden: () => !S.on || clk() > DOWN,
      draw() {},
    },
    {
      id: "monCtl",
      x: -100,
      y: -100,
      w: 1,
      h: 1,
      draw() {},
      update(dt, t, api) {
        // となりの席で、二人がならんで、しばらくして
        const q = window.TONARI.state(), p = api.player();
        if (S.on || S.seen || q.step !== "stay" || q.u < 2.4 || Math.hypot(p.x - P_SEAT.x, p.y - P_SEAT.y) > 5) return;
        S.seen = true;
        play(api);
        api.later(300, () => api.bubble("monButai", "カチ　カチ", 1600));
      },
    },
    {
      // 見終わったあと: 自分の席に座ると、一人で、もう一度(途中で A を押すと終わる)
      id: "mouIchido",
      x: P_SEAT.x,
      y: P_SEAT.y,
      w: 1,
      h: 1,
      headY: 34,
      range: 30,
      hidden: (api) => !again(api) || window.TONARI.state().step !== "off",
      noMark: () => S.on,
      draw() {},
      interact(api) {
        if (!S.on) {
          api.freeze(3);
          api.walk([[P_SEAT.x, P_SEAT.y]], 60, () => play(api, true));
          return;
        }
        const u = clk();
        if (u > T_SHOW + 1 && u < T_BACK - 0.5) {
          S.t0 = now() - T_BACK;
          S.snd = 99;
          api.freeze(0);
          api.freeze(NEARSEC + 0.4);
        }
      },
    }
  );
  const e0 = M.onEnter;
  M.onEnter = function (api) {
    window.MON.api = api;
    S.on = S.seen = false;
    return e0 && e0.call(M, api);
  };
})();
