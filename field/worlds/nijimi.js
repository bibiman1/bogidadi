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
  const LEAF = [[0, 40, 0], [262, 46, 1], [430, 36, 0], [716, 52, 1]]; // 筒の穴へ行く道から見える、手前の側に(D1071)。 // [はじめの x, y, 形]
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
        const v = glow[i] * k * 1.12 + wave * Math.sin(x * 0.21 - t * 0.9);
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

  // ---- 3 南極のバナナ農園 → 宝舟: 浜のキングペンギンが三羽、沖へ出た舟の横を泳いで、少しだけついてくる ----
  // 甲板の南の海だけ。はねて、もぐって、また出る。ペレットを海へ投げると、もぐったまま、もう出てこない
  const PEN = [ // 右へ泳ぐ横姿。2 ドットの升。k ふち、D 背、w 腹、g 腹のかげ、O 首のだいだい、Y 胸の黄、b くちばし
    ".......kkkkkkk..kkk...",
    "....kkkDDDDDDDkkkkkk..",
    ".kkkDDDDDDDDDDDkkOkkbb",
    "kkDDDDDDDDDDDDDDOOkk..",
    ".kkDDwwDDDkwwwwwYYk...",
    "..kwwwwwDDDkwwwwYk....",
    "...kgwwwkDDkwwwwk.....",
    ".....kkkk.kkkkkk......",
  ];
  const COL = { k: "#0a0d1e", D: "#2c3156", w: "#c6d2ea", g: "#8b9cc4", O: "#ee8424", Y: "#f6bf3a", b: "#ee8424" };
  const PENS = [[0, 300, 0], [-62, 290, 1.15], [-112, 308, 2.0]]; // [列の中の x, 水面の y, 拍のずれ]
  const CYC = 3.1, AIR = 1.0; // ひとはねの間と、水の上にいる秒
  let seen = -9, t0 = 0, stop = Infinity;
  wrap("takarabune", "deck", (ctx, ox, oy, img, api) => {
    if (!api.cleared("banana")) return;
    const t = now();
    if (t - seen > 0.5) (t0 = t), (stop = Infinity); // 甲板に出るたびに最初から
    seen = t;
    const e = t - t0;
    if (stop === Infinity && api.flag("sowing")) stop = e;
    const px = (x, y, w, h, c) => ((ctx.fillStyle = c), ctx.fillRect(2 * Math.round(x / 2) + ox, 2 * Math.round(y / 2) + oy, w, h));
    const lead = 150 + Math.min(330, e * 34); // 舟より少し速く追いつき、舳先の手前で並ぶ
    for (const [dx, wy, ph] of PENS) {
      const u = e - 0.5 - ph;
      if (u < 0) continue;
      const n = Math.floor(u / CYC), v = u - n * CYC, up = n * CYC + 0.5 + ph; // up: このはねの始まり
      if (up > stop) continue;
      const x = lead + dx + Math.sin(e * 0.5 + ph) * 6;
      if (v < AIR) {
        const a = v / AIR, z = Math.sin(a * Math.PI) * 20 - 9; // 水面からの高さ
        const tilt = Math.cos(a * Math.PI) * 0.3; // 出るときは頭が上、入るときは頭が下
        PEN.forEach((row, r) => {
          for (let c = 0; c < row.length; c++) {
            if (row[c] === ".") continue;
            const y = 2 * Math.round((wy - z + (r - 7) * 2 - (c - 11) * 2 * tilt) / 2);
            if (y < wy) px(x + (c - 11) * 2, y, 2, 2, COL[row[c]]); // 水面より下は見えない
          }
        });
      }
      // 水しぶき: 出た所と入った所。海といっしょに西へ流れる
      for (const [s0, sx] of [[0, 14], [AIR - 0.12, 16]]) {
        const q = v - s0;
        if (q < 0 || q > 0.7) continue;
        const fx = x + sx - q * 36, wide = 10 + 2 * Math.round(q * 14);
        px(fx - wide, wy, wide * 2, 2, q < 0.4 ? "#a9cbe6" : "#4f7196"); // 水面の泡
        if (q < 0.45) {
          px(fx - wide / 2, wy - 2, wide, 2, "#e4f3ff");
          for (const [d, h] of [[-8, 8], [0, 12], [7, 7]]) px(fx + d * (1 + q), wy - 2 - Math.sin((q / 0.45) * Math.PI) * h, 2, 2, "#d8ecff"); // はねた粒
        }
      }
    }
  });

  // ---- 4 呪いの野犬 → 本栖湖の長門: 競争した赤べこが、湖畔の白い商店の駐車場に一台で停まっている ----
  // 張り子の首は、きーが近づくとゆれる。斉射から帰ってくると、まだ大きくゆれている。旅館で一晩明かすと、朝にはもういない。
  // 焼けたタイヤの跡だけが、区画から東の道へ続いている(東は秋の道 D677)
  const BAY = [132, 341]; // 二つめの区画。タイヤの接地
  const aka = { slept: false, near: false, seen: -9, amp: 0, k0: 0 };
  {
    const w = window.BOGI_WORLDS.nagato, e0 = w.onEnterWorld, h = w.maps.hanabi, h0 = h.onEnter;
    w.onEnterWorld = function (api) {
      Object.assign(aka, { slept: false, near: false, seen: -9, amp: 0 }); // 入るたびに、その日のはじめから
      return e0 && e0.call(this, api);
    };
    h.onEnter = function (...a) {
      aka.slept = true;
      return h0 && h0.apply(this, a);
    };
  }
  const kick = (t, amp) => ((aka.amp = amp), (aka.k0 = t));
  // タイヤの跡: 左右 2 本。区画からまっすぐ歩道を横切り、車道で東へ曲がって、かすれて消える
  const MARK = new Map(); // 升 "x,y" → 濃さ
  const grit = (x, y) => (((x * 73) ^ (y * 151) ^ (x * y * 7)) & 63) / 63; // 決まった散らし(毎こま同じ)
  for (const off of [-16, 16]) {
    const R = 72 - off, cx = BAY[0] + 72, cy = 364;
    const put = (x, y, nx, ny, k) => {
      for (let w = -4; w < 4; w += 2) {
        const gx = 2 * Math.round((x + nx * w) / 2), gy = 2 * Math.round((y + ny * w) / 2);
        if (grit(gx, gy) > k * 1.15) continue; // 地面のでこぼこで、とぎれる
        MARK.set(gx + "," + gy, (w === -4 || w === 2 ? 0.5 : 0.34) * (0.5 + 0.5 * k)); // 両はしが濃い
      }
    };
    for (let y = BAY[1] - 4; y < cy; y++) put(BAY[0] + off, y, 1, 0, 0.95);
    for (let a = 0; a < Math.PI / 2; a += 1 / R) put(cx - Math.cos(a) * R, cy + Math.sin(a) * R, Math.cos(a), -Math.sin(a), 0.9 - a * 0.22);
    for (let x = 0; x < 150; x++) put(cx + x, cy + R + Math.sin(x / 22) * 2, 0, 1, 0.55 * (1 - x / 150));
  }
  wrap("nagato", "kohan", (ctx, ox, oy, img, api) => {
    if (!api.cleared("noroi")) return;
    if (aka.slept) {
      if (!aka.mark) { // 一度だけ描いて、貼る
        const c = Object.assign(document.createElement("canvas"), { width: 280, height: 150 }), g = c.getContext("2d");
        for (const [xy, k] of MARK) {
          const [x, y] = xy.split(",").map(Number);
          g.fillStyle = `rgba(28, 24, 30, ${k})`;
          g.fillRect(x - 100, y - 330, 2, 2);
        }
        aka.mark = c;
      }
      ctx.drawImage(aka.mark, 100 + ox, 330 + oy);
      return;
    }
    const im = api.image("akabeko_s");
    if (!im) return;
    const [bx, by] = BAY, t = now(), pl = api.player();
    if (bx + ox > -30 && bx + ox < 510) {
      if (t - aka.seen > 1.5) kick(t, api.flag("fired") ? 0.42 : 0.05); // 画面に入ったとき
      aka.seen = t;
    }
    const near = Math.abs(pl.x - bx) < 60;
    if (near && !aka.near) kick(t, api.flag("fired") ? 0.4 : 0.28);
    aka.near = near;
    const q = t - aka.k0;
    const ang = aka.amp * Math.exp(-q * (api.flag("fired") ? 0.16 : 0.7)) * Math.sin(q * Math.PI * 2 * 1.1) + 0.02 * Math.sin(t * 1.3); // ふだんは湖の風で、わずかに
    const x0 = bx - 22, y0 = by - 41;
    ctx.fillStyle = "rgba(45, 38, 66, 0.42)"; // 西日の影は東へ(自販機と同じ)
    for (let r = 0; r < 8; r++) ctx.fillRect(bx - 20 + r + ox, by - 1 - r * 2 + oy, 50 - Math.abs(r - 2) * 2, 2);
    const parts = nAkaHeadParts(im);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(parts.body, x0 + ox, y0 + oy);
    ctx.translate(x0 + N_AKA_HEAD.px + ox, y0 + N_AKA_HEAD.py + oy);
    ctx.rotate(ang);
    ctx.drawImage(parts.head, -N_AKA_HEAD.px, -N_AKA_HEAD.py);
    ctx.restore();
  });

  // ---- 5 きこりと金星 → アンバリッド・ホテル: 屋上の夕焼けに、宵の明星がともる ----
  // 屋上に出て少しすると、一番星がひとつ。星のようにはまたたかず(惑星だから)、日を追ってゆっくり西へ沈む。
  // 低くなると、空気にゆらいで色が割れ、山ぎわの雲に入って消える。沈んだら、ホテルに来なおすまで、もう出ない
  const V0 = [148, 9], V1 = [181, 43]; // 夕焼けの絵の左上から。日の左上 → 山ぎわの雲
  const ON = 3.5, SET = 95; // ともるまでと、沈みきるまでの秒
  let ven = 0, vt = 0; // 屋上にいた秒だけ進む
  {
    const w = window.BOGI_WORLDS.haihei, e0 = w.onEnterWorld;
    w.onEnterWorld = function (api) {
      ven = 0;
      return e0 && e0.call(this, api);
    };
  }
  window.BOGI_WORLDS.haihei.maps.roof.drawGlow = (ctx, ox, oy, _, api) => {
    if (!api.cleared("kinsei")) return;
    const t = now();
    ven += Math.min(0.1, t - vt);
    vt = t;
    const e = ven - ON, u = e / SET;
    if (e < 0 || u > 1) return;
    const low = Math.max(0, (u - 0.72) / 0.28); // 山ぎわに近づいた度合い
    const a = Math.min(1, e / 5) * (1 - Math.max(0, (u - 0.93) / 0.07)) * (1 - low * (0.25 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 4.1)));
    const x = Math.round(24 + V0[0] + (V1[0] - V0[0]) * u) + ox, y = Math.round(V0[1] + (V1[1] - V0[1]) * u) + oy;
    const p = (dx, dy, w, h, c, k) => ((ctx.fillStyle = `rgba(${c}, ${(a * k).toFixed(3)})`), ctx.fillRect(x + dx, y + dy, w, h));
    const C = "255, 232, 170";
    p(-3, -2, 8, 6, C, 0.1), p(-2, -3, 6, 8, C, 0.1); // にじんだ光
    p(-2, 0, 6, 2, C, 0.5), p(0, -2, 2, 6, C, 0.5);
    p(0, 0, 2, 2, "255, 255, 244", 1);
    if (low > 0) p(Math.sin(t * 9) > 0 ? 2 : -1, 0, 1, 2, Math.sin(t * 5.7) > 0 ? "255, 110, 70" : "130, 230, 190", low * 0.8);
  };
})();
