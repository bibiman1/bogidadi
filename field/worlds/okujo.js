// アンバリッド・ホテルの屋上の夜(D1073、D1085)。台本は docs/record/2026-12-29/okujo/README.md
// きこりと金星を終えていると、日が沈み、夜になる。夜の手すりで A を押すと、きーが光を送る。終える前の屋上は、1 ドットも変えない
(function () {
  const T = 32, W = window.BOGI_WORLDS.haihei, R = W.maps.roof;
  const SKY_W = 400, SKY_H = 96, X0 = (14 * T - SKY_W) / 2;
  // 時刻(秒): 日が動きはじめる、沈みきる、残りの光、夜
  const K = [0, 4, 34, 52, 74];
  // 絵の 9 色が、画面でどう見えるか。0 番は今の絵のまま。mul は画面全体の色かけ
  const MUL = [[242, 180, 138], [242, 180, 138], [236, 166, 140], [206, 158, 158], [166, 146, 186]];
  const PAL = {
    "6e5a7c": [null, null, [98, 58, 66], [66, 48, 84], [32, 31, 62]], // 雲
    "9c3e26": [null, null, [140, 46, 40], [92, 46, 78], [36, 35, 72]],
    c65d34: [null, null, [190, 72, 42], [138, 66, 80], [48, 42, 82]],
    e08a55: [null, null, [206, 86, 48], [168, 82, 78], [68, 52, 90]],
    eeb887: [null, null, [222, 112, 60], [196, 108, 82], [98, 68, 92]],
    d9a0a0: [null, null, [204, 98, 78], [146, 78, 88], [58, 46, 80]],
    f2d27a: [null, null, null, null, null], // 日(paint で描く)
    rim: [null, null, [222, 112, 60], [196, 108, 82], [98, 68, 92]], // 雲のふちの、日と同じ色の点
    mt: [null, null, [92, 54, 60], [48, 38, 64], [21, 23, 46]], // 山
    "232a40": [null, null, [44, 32, 38], [26, 25, 42], [10, 13, 28]], // 森
    "35415f": [null, null, [52, 38, 44], [32, 30, 50], [13, 17, 35]],
  };
  const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const SRC = (k) => hex({ mt: "6e5a7c", rim: "f2d27a" }[k] || k);
  const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const seg = (t) => {
    let i = 0;
    while (i < K.length - 2 && t >= K[i + 1]) i++;
    const u = Math.max(0, Math.min(1, (t - K[i]) / (K[i + 1] - K[i])));
    return [i, u * u * (3 - 2 * u)];
  };
  const mulAt = (t) => { const [i, u] = seg(t); return mix(MUL[i], MUL[i + 1], u); };
  // 画面での見え方を、色かけの前の色に戻す(0・1 番は絵の色そのもの)
  const raw = (k, i) => (PAL[k][i] ? PAL[k][i].map((v, c) => Math.min(255, (v * 255) / MUL[i][c])) : SRC(k));

  let S = null; // 絵を色の番号に分けた物
  const KEYS = Object.keys(PAL);
  function split(im) {
    const c = document.createElement("canvas");
    c.width = SKY_W; c.height = SKY_H;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, SKY_W, SKY_H).data, idx = new Uint8Array(SKY_W * SKY_H);
    for (let p = 0; p < idx.length; p++) idx[p] = Math.max(0, KEYS.indexOf([0, 1, 2].map((k) => d[p * 4 + k].toString(16).padStart(2, "0")).join("")));
    // 雲と山は同じ色なので、下からつながっている所を山にする
    const P = KEYS.indexOf("6e5a7c"), MT = KEYS.indexOf("mt"), N = [KEYS.indexOf("232a40"), KEYS.indexOf("35415f")];
    for (let x = 0; x < SKY_W; x++) for (let y = SKY_H - 1; y >= 0; y--) {
      const p = y * SKY_W + x;
      if (idx[p] === P) idx[p] = MT;
      else if (!N.includes(idx[p])) break;
    }
    const sun = KEYS.indexOf("f2d27a");
    // 日は 30〜48 段め、まんなか 200、半径 15(測った)。同じ色の点が上の雲のふちにもあるので、分けておく
    const rim = KEYS.indexOf("rim");
    for (let p = 0; p < 30 * SKY_W; p++) if (idx[p] === sun) idx[p] = rim;
    // 日のうしろの空: 左右の空の筋を、日のふちで折り返して続ける(一色で塗ると、沈んだあとに丸い跡が残る)
    const bg = idx.slice();
    for (let y = 0; y < SKY_H; y++) {
      const row = idx.subarray(y * SKY_W, (y + 1) * SKY_W), l = row.indexOf(sun), r = row.lastIndexOf(sun);
      for (let x = l; l >= 0 && x <= r; x++) bg[y * SKY_W + x] = row[x - l <= r - x ? l - 1 - (x - l) : r + 1 + (r - x)];
    }
    S = { c, g, idx, bg, sun, cx: 200, r: 15, top: 30, at: -1, out: g.createImageData(SKY_W, SKY_H) };
  }
  function paint(t) {
    const q = Math.round(t * 5);
    if (S.at === q) return;
    S.at = q;
    const [i, u] = seg(t), pal = KEYS.map((k) => mix(raw(k, i), raw(k, i + 1), u)), o = S.out.data;
    // 日は、低いほど赤く。山ぎわの雲のうしろへまっすぐ沈む(絵の日の形の中だけに描く)
    const v = Math.max(0, Math.min(1, (t - K[1]) / (K[2] - K[1]))), cy = S.top + S.r + v * (S.r * 1.45);
    const sc = mix(hex("f2d27a"), [255, 176, 92], v);
    for (let p = 0; p < S.idx.length; p++) {
      let c = pal[S.bg[p]];
      if (S.idx[p] === S.sun && (v === 0 || Math.hypot((p % SKY_W) + 0.5 - S.cx, ((p / SKY_W) | 0) + 0.5 - cy) <= S.r)) c = sc;
      o[p * 4] = c[0]; o[p * 4 + 1] = c[1]; o[p * 4 + 2] = c[2]; o[p * 4 + 3] = 255;
    }
    S.g.putImageData(S.out, 0, 0);
  }

  let clock = 0, last = 0, on = false;
  const e0 = W.onEnterWorld;
  W.onEnterWorld = function (api) { clock = 0; return e0 && e0.call(this, api); };
  const g0 = R.drawGround, o0 = R.drawOverlay, MUL0 = R.tintMul, TINT0 = R.tint;
  R.drawGround = function (ctx, ox, oy, img, api) {
    const n = performance.now() / 1000;
    on = api.cleared("kinsei");
    if (on) clock += Math.min(0.1, n - last);
    last = n;
    R.tintMul = on ? `rgb(${mulAt(clock).map(Math.round)})` : MUL0;
    R.tint = on ? `rgba(255, 140, 60, ${(0.1 * Math.max(0, 1 - Math.max(0, clock - K[1]) / (K[3] - K[1]))).toFixed(3)})` : TINT0;
    const im = on && img("sunset");
    if (!im) return g0.call(R, ctx, ox, oy, img, api);
    if (!S) split(im);
    paint(clock);
    return g0.call(R, ctx, ox, oy, (k) => (k === "sunset" ? S.c : img(k)), api);
  };
  // 屋上の暗さ。きーのまわりだけは、てらすの青で明るい(空には掛けない)
  R.drawOverlay = function (ctx, ox, oy, t, api) {
    if (o0) o0.call(R, ctx, ox, oy, t, api);
    if (!on) return;
    const k = Math.max(0, Math.min(1, (clock - K[2]) / (K[4] - K[2])));
    if (!k) return;
    const p = api.player(), x = p.x + ox, y = p.y - 11 - (p.z || 0) + oy, g = ctx.createRadialGradient(x, y, 14, x, y, 92);
    g.addColorStop(0, `rgba(9, 11, 30, 0)`);
    g.addColorStop(0.35, `rgba(9, 11, 30, ${0.26 * k})`);
    g.addColorStop(1, `rgba(9, 11, 30, ${0.62 * k})`);
    ctx.fillStyle = g;
    ctx.fillRect(ox - 40, 3 * T - 4 + oy, 14 * T + 80, 9 * T);
    const b = ctx.createRadialGradient(x, y, 4, x, y, 56);
    b.addColorStop(0, `rgba(90, 170, 255, ${0.3 * k})`);
    b.addColorStop(1, "rgba(90, 170, 255, 0)");
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = b;
    ctx.fillRect(x - 56, y - 56, 112, 112);
    ctx.globalCompositeOperation = "source-over";
  };

  // ---- 2 日目: 送る光、応える光、星 ----
  // 合図は「と、とーん」(短く、長く)。送るのも、応えるのも、星も、同じ形
  const env = (u) => (u < 0 || u > 1.9 ? 0 : u < 0.28 ? Math.sin((u / 0.28) * Math.PI) * 0.75 : u < 0.5 ? 0 : Math.min(1, (u - 0.5) / 0.16) * Math.pow(1 - (u - 0.5) / 1.4, 1.3));
  // 終えた断片の光: [断片, x, y(夕焼けの絵の左上から), 色, にじみの半径, 描き方(p, 時刻, 明るさ)]
  const LIGHTS = [
    // 凍った湖: 小屋の窓が二つ。じっと灯る
    ["lake", 92, 64, "255, 190, 104", 10, (p) => (p(-3, 0, 2, 3, 1), p(1, 0, 2, 3, 1))],
    // 宝舟: 青。水の底のように、ゆっくり息をする(きーの光と同じ色)
    ["takarabune", 262, 62, "96, 190, 255", 13, (p, t) => { const b = 0.7 + 0.3 * Math.sin(t * 1.1); p(-3, 1, 7, 1, b * 0.6), p(-1, 0, 3, 1, b); }],
    // 呪いの野犬: 前照灯が二つ、尾根の道をゆっくり行き来する
    ["noroi", 318, 58, "255, 244, 214", 9, (p, t) => { const d = Math.round(Math.sin(t * 0.16) * 14); p(d - 2, 0, 1, 1, 1), p(d + 1, 0, 1, 1, 1); }, (t) => Math.round(Math.sin(t * 0.16) * 14)],
    // 南極: 農園の電灯が横に四つ
    ["banana", 132, 55, "255, 226, 92", 10, (p) => { for (let i = 0; i < 4; i++) p(i * 4 - 7, i % 2, 1, 1, 0.95); }],
    // 鈴木商店: 白い看板の灯り。ときどき、またたく
    ["suzuki", 244, 72, "214, 236, 255", 10, (p, t) => p(-3, 0, 6, 2, Math.sin(t * 0.9) > 0.985 || Math.sin(t * 2.3) > 0.992 ? 0.3 : 0.95)],
    // ぱーでれ: 霧の中の灯り。いちばん弱く、にじみだけ大きい
    ["padre", 158, 70, "236, 150, 86", 14, (p) => p(0, 0, 1, 2, 0.7)],
    // 霞ヶ浦: 翼の端の赤と緑
    ["kasumi", 58, 52, "190, 220, 200", 8, (p, t) => (p(-5, 0, 1, 1, 1, "255, 84, 72"), p(5, 0, 1, 1, 1, "96, 255, 150"), p(0, 0, 1, 1, t % 1.8 < 0.12 ? 1 : 0.15, "255, 255, 255"))],
    // ぼぎボマー: 塔の赤い灯。ゆっくり明るくなり、暗くなる
    ["bomber", 350, 50, "255, 74, 58", 10, (p, t) => p(0, 0, 2, 2, 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.6), 2))],
    // 形而アップダウンクイズ: 縦にならぶ四つが、上がり下がりする
    ["keiji", 290, 74, "226, 176, 255", 9, (p, t) => { for (let i = 0; i < 4; i++) p(i * 3 - 5, Math.round(Math.sin(t * 0.5 + i * 1.7) * 3), 1, 1, 0.95); }],
    // 長門: 湖畔の宿の提灯が三つ
    ["nagato", 110, 76, "255, 122, 82", 10, (p, t) => { for (let i = 0; i < 3; i++) p(i * 5 - 6, Math.round(Math.sin(t * 1.3 + i)) === 1 ? 1 : 0, 2, 2, 0.95); }],
  ];
  const STAR = [180, 22], NIGHT = K[3] + 8; // ここから光を送れる
  const HAND = 3; // はじめの三つは、一度送るごとに一つ。そのあとは、灯りどうしが呼びあって続く
  let lit = {}, send = -9, sky = -9, starAt = -1, busy = 0, calls = 0, all = -1, own = null; // own: 前の夜に星が応えているか(入ったときに決める)
  const nowT = () => performance.now() / 1000;
  const mine = (api) => LIGHTS.filter((l) => api.cleared(l[0]));
  const done = (api) => api.flag("okujoStar");
  const e1 = W.onEnterWorld;
  W.onEnterWorld = function (api) { (lit = {}), (send = sky = -9), (starAt = -1), (busy = 0), (calls = 0), (all = -1), (own = null); return e1.call(this, api); };
  const night = () => on && clock >= NIGHT;
  function answer(api, id, at, i) { lit[id] = at; api.later(Math.max(0, (at - nowT()) * 1000), () => api.sfx("okujoKotae", i)); }
  function call(api) {
    const t = nowT(), rest = mine(api).filter((l) => !(l[0] in lit));
    api.face("north");
    send = t;
    api.sfx("okujoYobu");
    calls++;
    if (rest.length) {
      const n = calls <= HAND ? 1 : rest.length;
      let at = t + 2.5;
      for (let i = 0; i < n; i++) {
        answer(api, rest[i][0], at, i);
        at += Math.max(0.5, 1.15 - i * 0.12);
      }
      busy = at + 0.7;
      if (n === rest.length) all = busy;
    } else {
      // 山はもう灯らない。長く何も起きない。それから、星(一度きり。二度と応えない)
      if (done(api)) return void (busy = t + 3);
      if (starAt < 0) starAt = t + 5.2;
      busy = starAt + 3.5;
    }
  }
  const rail = R.objects.find((o) => o.id === "railing"), i0 = rail.interact, n0 = rail.noMark;
  rail.interact = function (api) {
    if (!night()) return i0.call(this, api);
    if (nowT() < busy) return;
    if (!api.cleared("haihei") && (api.hasItem("おたかぽっぽ") || api.flag("prize"))) api.clear(); // 前の版で景品だけもらった保存(D266)
    call(api);
  };
  rail.noMark = (api) => (n0 && n0(api)) || (on && clock > K[2] && (!night() || nowT() < busy));

  R.drawGlow = function (ctx, ox, oy, _, api) {
    rail.range = night() ? 60 : 44; // 夜は少し広く
    if (!on) return;
    const t = nowT(), bx = ox + X0, by = oy;
    // もう星が応えたことのある夜は、こちらが送る前に、向こうから灯る
    if (own === null) own = done(api) ? "yet" : "no";
    if (own === "yet" && night()) {
      own = "lit";
      mine(api).forEach((l, i) => answer(api, l[0], t + 0.6 + i * 0.8, i));
      busy = t + 1 + mine(api).length * 0.8;
      all = busy;
    }
    // 送ったまま待っている人にも、星は応える
    if (all > 0 && starAt < 0 && !done(api) && t > all + 11) starAt = t;
    for (const [id, x, y, col, r, draw, dx] of LIGHTS) {
      if (!(id in lit) || t < lit[id]) continue;
      const u = t - lit[id], first = env(u), again = u > 3 ? env(t - send - 1.2 - (Math.abs(x - 200) / 200) * 0.6) * 0.5 : 0;
      const a = Math.min(1, 0.72 * Math.min(1, u / 2.2) + first * 0.9 + again), X = bx + x, Y = by + y, cx = X + (dx ? dx(t) : 0);
      const q = api.player();
      if (Math.hypot((cx - q.x - ox) / 19, (Y - (q.y - 11 - (q.z || 0)) - oy) / 14) < 1) continue; // きーの体のうしろ
      const rr = r * (1 + first * 1.1 + again * 0.5), g = ctx.createRadialGradient(cx, Y, 0, cx, Y, rr);
      g.addColorStop(0, `rgba(${col}, ${(0.5 * a).toFixed(3)})`);
      g.addColorStop(0.4, `rgba(${col}, ${(0.17 * a).toFixed(3)})`);
      g.addColorStop(1, `rgba(${col}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(cx - rr, Y - rr, rr * 2, rr * 2);
      draw((px, py, w, h, k, c) => ((ctx.fillStyle = `rgba(${c || col}, ${(a * k).toFixed(3)})`), ctx.fillRect(X + px, Y + py, w, h)), t);
    }
    // 宵の明星: またたかない。最後に、同じ合図で一度だけ応える
    const sa = Math.max(0, Math.min(1, (clock - 28) / 20));
    if (sa) {
      const u = t - starAt, e = starAt > 0 && u >= 0 ? env(u) : 0, dim = starAt > 0 && u > -0.7 && u < 2.4 ? Math.min(1, Math.min(u + 0.7, 2.4 - u) / 0.5) : 0;
      if (starAt > 0 && u >= 0 && u < 0.1 && sky !== starAt) (sky = starAt), api.sfx("okujoHoshi"), api.setFlag("okujoStar");
      const a = sa * (1 - 0.7 * Math.max(0, dim) * (e > 0 ? 0 : 1)), X = bx + STAR[0], Y = by + STAR[1], L = Math.round(e * 9), C = "255, 236, 184";
      const p = (px, py, w, h, c, k) => ((ctx.fillStyle = `rgba(${c}, ${(a * k).toFixed(3)})`), ctx.fillRect(X + px, Y + py, w, h));
      if (e) {
        const g = ctx.createRadialGradient(X + 1, Y + 1, 0, X + 1, Y + 1, 30);
        g.addColorStop(0, `rgba(${C}, ${(0.5 * e).toFixed(3)})`), g.addColorStop(1, `rgba(${C}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(X - 30, Y - 30, 62, 62);
      }
      p(-3, -2, 8, 6, C, 0.1), p(-2, -3, 6, 8, C, 0.1);
      p(-2 - L, 0, 6 + L * 2, 2, C, 0.5), p(0, -2 - L, 2, 6 + L * 2, C, 0.5);
      p(0, 0, 2, 2, "255, 255, 244", 1);
    }
    // きーの送る光: てらすの青が、合図の形で一度ふくらむ
    const s = env(t - send);
    if (s) {
      const q = api.player(), X = q.x + ox, Y = q.y - 11 - (q.z || 0) + oy, rr = 60 + 90 * s, g = ctx.createRadialGradient(X, Y, 4, X, Y, rr);
      g.addColorStop(0, `rgba(120, 200, 255, ${(0.75 * s).toFixed(3)})`), g.addColorStop(0.3, `rgba(90, 170, 255, ${(0.3 * s).toFixed(3)})`), g.addColorStop(1, "rgba(90, 170, 255, 0)");
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = g;
      ctx.fillRect(X - rr, Y - rr, rr * 2, rr * 2);
      ctx.globalCompositeOperation = "source-over";
    }
  };
  window.OKUJO = { // 確かめる台本(docs/record/2026-12-29/okujo/)用
    set: (t) => (clock = t), get: () => clock, state: () => ({ lit: Object.keys(lit).length, starAt, busy: busy - nowT(), calls }) };
})();
