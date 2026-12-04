// 断片: 荒川の鈴木商店。テレビの番組「木星衛星軌道」を、深宇宙艦隊と同じ劇団の人形劇にしたもの(todo 407、D931〜D950)。
// 試しは docs/record/2026-12-03/jupiter_stage/(full.py と crawl.py、scene1.py、scene234.py、scene5678.py)。それを書き写した。
// 前口上(黒に黄色の字が奥へ流れる)→ 場面 1 邂逅 → 2〜4 口上・スーパー光線砲・レールガン・乱射 → 5 防御スクリーンの独白 → 6 伏兵 → 7 晩御飯の占い → 8 轟沈。
// 張り子と貴人は外注(PixelLab)の絵 jup_*.png(舞台は深宇宙艦隊の sds_space)。人形の輪・糸・光・札はコードで描く。
// 舞台は 2 倍の大きさの裏のキャンバスに描き、引き(縮める)と寄り(切り出す)のカメラにする(試しの K = 2)。
// 字幕は日本語がもとの言葉、ロシア語・ラテン語は字幕(D913)、英語版は i18n.js で訳す。suzuki_tv.js より前に読む。
"use strict";
const JUP_SHOW = (() => {
  const W = 480, H = 288, TOP = 24, BOT = 44, K = 2;
  let IMG = () => null;
  const im = (k) => IMG(k);
  const ready = () => ["sds_space", "jup_bg2", "jup_room", "jup_jupiter", "jup_stonse", "jup_hamaguri", "jup_bow", "jup_props", "pi"].every((k) => im(k));
  const cl = (k) => Math.max(0, Math.min(1, k));
  const lerp = (t, a, b) => cl((t - a) / (b - a));
  const C = (c, a) => (a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a))})`);
  const hue = (h, s = 0.8, v = 1.0) => {
    h = ((h % 1) + 1) % 1;
    const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - s * f), u = v * (1 - s * (1 - f));
    const [r, g, b] = [[v, u, p], [q, v, p], [p, v, u], [p, q, v], [u, p, v], [v, p, q]][i % 6];
    return [Math.floor(r * 255), Math.floor(g * 255), Math.floor(b * 255)];
  };
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  // 小道具の束(jup_props.png)の場所。docs/record/2026-12-03/jupiter_stage/export.py が出した表
  const R = { k_furry: [0, 0, 104, 143], k_crystal: [106, 0, 104, 143], k_neck: [212, 0, 104, 143], k_bug: [318, 0, 104, 143], k_slug: [424, 0, 104, 143], moon: [530, 0, 120, 145], rock: [652, 0, 40, 38], ship: [694, 0, 150, 66], fighter: [846, 0, 60, 20], shell12: [908, 0, 12, 5], shell18: [922, 0, 18, 7], shell28: [942, 0, 28, 11], shell36: [972, 0, 36, 14], shell60: [1010, 0, 60, 23] };
  // 貴人の絵の中の、絵のある範囲(左、上、右、下)。糸を頭の上に結ぶ
  const KBB = { furry: [7, 10, 97, 143], crystal: [13, 6, 79, 137], neck: [28, 0, 74, 142], bug: [0, 10, 104, 139], slug: [23, 45, 88, 143] };

  // ---- 2 倍の舞台(裏のキャンバス)と描く道具。座標は舞台の点(画面と同じ 480 × 288)、描くと 2 倍になる ----
  let SC = null, g = null, LAY = null, lg = null, BOWC = null, bg = null;
  const cache = new Map();
  const setup = () => {
    if (SC) return;
    SC = mk(W * K, H * K); g = SC.getContext("2d");
    LAY = mk(W * K, H * K); lg = LAY.getContext("2d");
    BOWC = mk(W, H); bg = BOWC.getContext("2d");
  };
  const world = (c) => { c.setTransform(K, 0, 0, K, 0, 0); c.imageSmoothingEnabled = false; c.lineCap = "butt"; c.lineJoin = "miter"; c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; };
  const line = (c, pts, col, w) => {
    c.strokeStyle = !Array.isArray(col) ? col : C(col, col[3] !== undefined ? col[3] / 255 : undefined);
    c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  };
  const ellBox = (c, x0, y0, x1, y1, fill, out, w = 0.5) => {
    const rx = Math.abs(x1 - x0) / 2, ry = Math.abs(y1 - y0) / 2;
    if (rx <= 0 || ry <= 0) return;
    c.beginPath(); c.ellipse((x0 + x1) / 2, (y0 + y1) / 2, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = typeof fill === "string" ? fill : C(fill, fill[3] !== undefined ? fill[3] / 255 : undefined); c.fill(); }
    if (out) { c.strokeStyle = typeof out === "string" ? out : C(out); c.lineWidth = w; c.stroke(); }
  };
  const circ = (c, x, y, r, fill, out, w) => ellBox(c, x - r, y - r, x + r, y + r, fill, out, w);
  const poly = (c, pts, fill, out, w = 0.5) => {
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
    if (fill) { c.fillStyle = typeof fill === "string" ? fill : C(fill, fill[3] !== undefined ? fill[3] / 255 : undefined); c.fill(); }
    if (out) { c.strokeStyle = C(out); c.lineWidth = w; c.stroke(); }
  };
  // 絵を、その点の大きさのまま(舞台の 2 倍の点 1 つ = 絵の点 1 つ)に置く
  const put = (c, img, x, y, w, h) => { if (img) c.drawImage(img, x, y, (w ?? img.width) / K, (h ?? img.height) / K); };
  const part = (c, k, x, y) => { const r = R[k], a = im("jup_props"); if (a) c.drawImage(a, r[0], r[1], r[2], r[3], x, y, r[2] / K, r[3] / K); };
  // 束の中の絵を 1 枚のキャンバスに切り出す(回す・つぶす・色をかけるため)
  const piece = (k) => {
    if (cache.has(k)) return cache.get(k);
    const r = R[k], c = mk(r[2], r[3]);
    c.getContext("2d").drawImage(im("jup_props"), r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]);
    cache.set(k, c); return c;
  };
  // 右向きの絵を、進む向き ang へ回して (x, y)(舞台の点)を中心に置く
  const spin = (c, k, x, y, ang, sc = 1) => {
    const r = R[k], a = im("jup_props"); if (!a) return;
    c.save(); c.translate(x, y); c.rotate(ang);
    c.drawImage(a, r[0], r[1], r[2], r[3], (-r[2] * sc) / (2 * K), (-r[3] * sc) / (2 * K), (r[2] * sc) / K, (r[3] * sc) / K);
    c.restore();
  };
  // 絵に色をかける(試しの tint: 絵の点のある所だけ、その色へ a だけ寄せる)
  const tinted = (key, src, rgb, a) => {
    const c = cache.get(key) || mk(src.width, src.height); cache.set(key, c);
    const x = c.getContext("2d"); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, c.width, c.height);
    x.drawImage(src, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = C(rgb); x.fillRect(0, 0, c.width, c.height);
    return c;
  };
  // 暗くした絵(はまぐりの裏側)
  const darkened = (key, src, k) => {
    if (cache.has(key)) return cache.get(key);
    const c = mk(src.width, src.height), x = c.getContext("2d");
    x.drawImage(src, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgba(0,0,0,${1 - k})`; x.fillRect(0, 0, c.width, c.height);
    cache.set(key, c); return c;
  };
  // うすい物を、重ねても濃くならないように描く(試しの「別の層に描いてから重ねる」)
  const layer = (draw, alpha) => {
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, LAY.width, LAY.height);
    world(lg); draw(lg);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.drawImage(LAY, 0, 0); g.restore();
  };

  // ---- 舞台の置き物 ----
  const HX = 15, HY = 168, HS = 210 / 320, SX = 245, SY = 150;
  const MOONS = [[70, 60, 7, [210, 190, 90]], [130, 40, 6, [200, 180, 160]], [360, 50, 8, [170, 160, 150]], [420, 80, 7, [150, 140, 130]]];
  const CYC = [HX + 267 * HS, HY + 70 * HS], RR = 30, RH = 14, TILT = 0.32;
  const MUZ = [95, 205, 240].map((x) => [HX + x * HS, HY + 40 * HS]);
  const BAMBOO = [214, 178, 110], DARKB = [120, 90, 50];
  const RING = [330, 185];
  const backdrop = (close) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = !!close;
    g.drawImage(im(close ? "jup_bg2" : "sds_space"), 0, 0, W * K, H * K);
    world(g);
  };
  const moons = (t) => MOONS.forEach(([x, y, r, c], i) => {
    const yy = y + Math.sin(t * 1.3 + i) * 2 + 30;
    line(g, [[x, TOP], [x, yy - r]], [120, 120, 130], 0.5); circ(g, x, yy, r, c, [60, 50, 50]);
  });
  const stage = (t, close, jring = 0) => {
    backdrop(close);
    put(g, im("jup_jupiter"), 165, 70 + Math.sin(t * 0.8) * 1.5);
    if (jring > 0) layer((c) => ellBox(c, 150, 136, 330, 154, null, [200, 190, 170], 2), (110 / 255) * jring);
    moons(t);
  };
  // すとんす(ang: 頭を上げる角度。rain / green: 照明の色)
  const stonseAt = (x, y, ang = 0, tints = []) => {
    const src = im("jup_stonse"); let img = src;
    g.save(); g.translate(x + 240 * 0.85, y + 84 * 0.5); g.rotate((ang * Math.PI) / 180); g.translate(-240 * 0.85, -84 * 0.5);
    put(g, img, 0, 0);
    tints.forEach(([rgb, a], i) => { if (a > 0) { g.globalAlpha = a; put(g, tinted("sto_t" + i, src, rgb, a), 0, 0); g.globalAlpha = 1; } });
    g.restore();
  };
  const stonse = (t, split = 0) => {
    const y = SY + Math.sin(t * 2) * 3, src = im("jup_stonse");
    if (split <= 0) return put(g, src, SX, y);
    const cut = src.width * 0.5;
    // 船体が二つに折れる(前の半分は時計回り、うしろの半分は反時計回り。真ん中が沈む)
    g.save(); g.translate(SX + cut / K, y + split * 30 + 84 / 2); g.rotate((28 * split * Math.PI) / 180);
    g.drawImage(src, 0, 0, cut, src.height, -cut / K, -84 / 2, cut / K, 84); g.restore();
    g.save(); g.translate(SX + cut / K + split * 10, y + split * 26 + 84 / 2); g.rotate((-24 * split * Math.PI) / 180);
    g.drawImage(src, cut, 0, src.width - cut, src.height, 0, -84 / 2, (src.width - cut) / K, 84); g.restore();
  };
  // はまぐりが胴を軸に回る(D902)。上の構造物が上下に裏返る。roll = 0 ならそのまま
  const hamaguri = (roll) => {
    const ham = im("jup_hamaguri");
    if (!roll) return put(g, ham, HX, HY);
    const top = Math.floor(53 * HS * K), bot = Math.floor(87 * HS * K);
    const c = Math.cos(roll), s = Math.sin(roll), h = Math.max(1, Math.floor(top * Math.abs(c)));
    const y = c >= 0 ? HY * K + top - h : HY * K + bot;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true;
    const sup = (src) => {
      g.save(); g.translate(HX * K, y + (c < 0 ? h : 0)); g.scale(1, c < 0 ? -1 : 1);
      g.drawImage(src, 0, 0, ham.width, top, 0, 0, ham.width, h); g.restore();
    };
    if (s < 0) sup(darkened("ham_d", ham, 0.6));
    g.imageSmoothingEnabled = false;
    g.drawImage(ham, 0, top, ham.width, bot - top, HX * K, HY * K + top, ham.width, bot - top);
    g.imageSmoothingEnabled = true;
    if (s >= 0) sup(ham);
    g.restore(); world(g);
  };
  // はまぐりのサイクロトロンの輪(D937〜D939): (奥行き, 点, 色, 太さ)
  const ringSegs = (t) => {
    const grow = lerp(t, 14.5, 16.5) * (1 - lerp(t, 35, 36.5)), bend = lerp(t, 16.8, 17.8), ring = lerp(t, 17.8, 18.4) * (1 - lerp(t, 34.5, 35));
    const glow = t < 24.5 ? Math.max(0, t - 19.5) : t < 26.5 ? 5.0 * (1 - lerp(t, 24.5, 26.5)) : 0;
    const gg = Math.min(1, glow / 5) ** 1.6;
    const [cx, cy] = CYC, segs = [];
    const col = glow > 0 ? [214 + 41 * gg, 178 + 77 * gg, 110 + 145 * gg].map(Math.floor) : BAMBOO;
    const Pp = (r, a) => [[cx + Math.cos(a) * r * TILT, cy + Math.sin(a) * r], Math.cos(a)];
    if (grow > 0) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.2, r = RH + (RR - RH) * grow, rm = RH + (r - RH) * (1 - 0.2 * bend), a2 = a + (bend * Math.PI) / 8;
        const [p0, z0] = Pp(RH, a), [p1] = Pp(rm, a), [p2, z2] = Pp(r, a2);
        segs.push([(z0 + z2) / 2, [p0, p1, p2], BAMBOO, 1]);
      }
    }
    if (ring > 0) {
      const n = Math.floor(ring * 48);
      for (let j = 0; j < n; j++) {
        const a0 = (j / 48) * 2 * Math.PI + 0.2 + Math.PI / 8, a1 = a0 + (2 * Math.PI) / 48;
        const [q0, z] = Pp(RR, a0), [q1] = Pp(RR, a1); segs.push([z, [q0, q1], col, 2]);
      }
      if (ring >= 1) { // 豆電球 24 こが順に灯る。だんだん速く、灯る数が増え、明るく
        const NB = 24, on = t > 0 && t < 24.5;
        const ph = on ? ((0.8 * glow + 0.9 * glow ** 3) / (2 * Math.PI)) * NB : 0;
        const nq = on ? 1 + Math.floor(Math.min(5, glow * 1.2)) : 0;
        for (let j = 0; j < NB; j++) {
          const a0 = (j / NB) * 2 * Math.PI + 0.2 + Math.PI / 8;
          let lit = 0;
          for (let q = 0; q < nq; q++) {
            const head = (((ph + (q * NB) / Math.max(1, nq)) % NB) + NB) % NB, dd = (((head - j) % NB) + NB) % NB;
            if (dd < 1 + gg * 4) lit = Math.max(lit, 1 - dd / (1 + gg * 4));
          }
          const br = 0.25 + 0.75 * lit * (0.5 + 0.5 * gg), [p, z] = Pp(RR, a0);
          segs.push([z, [p], [Math.floor(255 * br), Math.floor(240 * br), Math.floor(170 * br + 60 * lit * gg)], 0]);
        }
      }
    }
    return segs.sort((a, b) => a[0] - b[0]);
  };
  const drawSegs = (segs, front) => {
    for (const [z, pts, c, w] of segs) {
      if (z >= 0 !== front) continue;
      const k = z >= 0 ? 1 : 0.62, c2 = c.map((v) => v * k), dk = DARKB.map((v) => v * k);
      if (w === 0) {
        const [x, y] = pts[0], s = c[0] + c[1] + c[2], rr = 1.5 + (s > 500 ? 0.9 : 0);
        if (s > 560) circ(g, x, y, 3.2, [255, 240, 190]);
        circ(g, x, y, rr, c2); continue;
      }
      line(g, pts, dk, w + 1); line(g, pts, c2, w);
    }
  };

  // ---- 防御スクリーン = 虹色の輪の操り人形(D940、D942)。o: { cx, cy, lean, sq, fx, sheer, slack, wraps } ----
  const ringPuppet = (t, o) => {
    const R0 = 44, px0 = 330, py0 = TOP, fx = o.fx ?? 1, front = fx >= 0, sq = o.sq ?? 1, lean = o.lean ?? 0;
    const tr = (x0, y0) => { x0 *= Math.abs(fx); y0 *= sq; return [o.cx + x0 * Math.cos(lean) - y0 * Math.sin(lean), o.cy + x0 * Math.sin(lean) + y0 * Math.cos(lean)]; };
    const rp = (a, r) => tr(Math.cos(a) * r, Math.sin(a) * r);
    {
      const c = g, scol = [170, 170, 180, 220]; // 糸(うすい色で、じかに描く)
      for (const [a, ox] of [[-2.3, -26], [-0.84, 26], [-Math.PI / 2, 0]]) {
        const q = rp(a, R0), sl = o.slack || 0;
        if (sl > 0) line(c, [[px0 + ox, py0], [(px0 + ox + q[0]) / 2 + sl * 6, (py0 + q[1]) / 2 + sl * 18], q], scol, 0.5);
        else line(c, [[px0 + ox, py0], q], scol, 0.5);
      }
      line(c, [[px0 - 32, py0 + 1], [px0 + 32, py0 + 1]], [110, 80, 50], 2);
    }
    // 紗(うすい膜)。一枚の形なので、うすさをかけてじかに描く(重なりは出ない)
    const sheer = front ? hue(t * 0.1, 0.25, 1.0) : [245, 245, 240];
    g.globalAlpha = (o.sheer ?? (front ? 45 : 70)) / 255;
    poly(g, Array.from({ length: 48 }, (_, j) => rp((j / 48) * 2 * Math.PI, R0 - 3)), sheer);
    g.globalAlpha = 1;
    // 縁取り(暗い輪)は一筆で。虹は 96 に分けて色を変える
    g.lineJoin = "round"; line(g, Array.from({ length: 97 }, (_, j) => rp((j / 96) * 2 * Math.PI, R0)), [40, 30, 40], 8); g.lineJoin = "miter";
    const rim = Array.from({ length: 97 }, (_, j) => rp((j / 96) * 2 * Math.PI, R0));
    if (!front) line(g, rim, [235, 235, 230], 6);
    else if (g.createConicGradient) { // 虹は円すいのグラデーションで一筆に(軽くするため)
      const cg = g.createConicGradient(lean, o.cx, o.cy);
      for (let j = 0; j <= 24; j++) cg.addColorStop(j / 24, C(hue(j / 24 + t * 0.08, 0.75, 1.0)));
      g.lineJoin = "round"; line(g, rim, cg, 6); g.lineJoin = "miter";
    } else for (let j = 0; j < 96; j++) line(g, [rim[j], rp(((j + 1) / 96) * 2 * Math.PI + 0.02, R0)], hue(j / 96 + t * 0.08, 0.75, 1.0), 6);
    if (o.wraps) for (let j = 0; j < 96; j += 12) { const q = rp((j / 96) * 2 * Math.PI, R0); circ(g, q[0], q[1], 0.6, [255, 255, 255, 160]); }
    for (const dx of [-13, 13]) {
      if (front) { // 紗に描いた、動かない半眼(侍の目つき)
        const pts = Array.from({ length: 16 }, (_, j) => tr(dx + Math.cos((j / 15) * Math.PI) * 8, -4 + Math.sin((j / 15) * Math.PI) * 4));
        poly(g, pts, [250, 250, 245], [30, 20, 30]);
        line(g, [tr(dx - 9, -4.5), tr(dx + 9, -4.5)], [30, 20, 30], 2);
        const a = tr(dx - 4.2, -3.6), b = tr(dx - 0.6, -0.2);
        ellBox(g, a[0], a[1], b[0], b[1], [20, 10, 20]);
      } else line(g, [tr(-dx - 8, -2), tr(-dx, 0), tr(-dx + 8, -2)], [90, 90, 100], 1); // 裏: 閉じた目(白 = 中立)
    }
  };
  // 場面 5〜8 の輪の人形(試しの ring_puppet)
  const ringAt = (t, cx, cy, sw = 0, back = 0, flip = 0, shake = 0, slack = 0) =>
    ringPuppet(t, { cx: cx + shake, cy, lean: sw * 0.8 + slack * 0.5, sq: Math.cos(back), fx: Math.cos(flip), slack });

  // ---- 字幕・札 ----
  const SUBS = []; // [はじめ, おわり, 日本語, 独白か]
  const CARDS = []; // [はじめ, おわり, 字, 寄りでも出すか]
  // ---- 場面 1 邂逅 ----
  const S1 = (t) => {
    backdrop(false);
    put(g, im("jup_jupiter"), 165, Math.floor(70 + Math.sin(t * 0.8) * 1.5));
    moons(t);
    const sx = 480 - Math.min(1, Math.max(0, (t - 3.0) / 3.0)) ** 0.6 * 235;
    const green = Math.min(1, Math.max(0, (t - 7.6) / 0.8)) * 0.35;
    stonseAt(Math.floor(sx), Math.floor(150 + Math.sin(t * 2.0) * 3), 0, [[[60, 230, 90], green]]);
    const hx = -210 + Math.min(1, Math.max(0, (t - 1.2) / 3.0)) ** 0.6 * 225;
    put(g, im("jup_hamaguri"), Math.floor(hx), Math.floor(168 + Math.sin(t * 1.6 + 1) * 2));
    if (green > 0) { g.fillStyle = C([20, 90, 40], green * 0.25); g.fillRect(0, 0, W, H); }
    return { cam: null, fadeK: Math.min(1, t / 0.8, Math.max(0, (11.5 - t) / 0.5)) };
  };

  // ---- 場面 2〜4(試しの scene234.py。t は 0〜59)----
  const CAMS234 = [[0, 3.5, null], [3.5, 14, [365, 190]], [14, 19.5, null], [19.5, 24.4, [195, 205]], [24.4, 27.5, null], [27.5, 33, [325, 185]], [33, 42, null], [42, 45.5, [325, 185]], [45.5, 46, null], [46, 54.5, "bow"], [54.5, 58, [325, 185]], [58, 60, null]];
  const MONO234 = [[27.5, 30.5], [30.5, 33], [42, 45.5], [54.5, 57.5]];
  const veil = (t, n9) => {
    const show = lerp(t, 24.6, 25.4); // 場面の終わりでも上げない。下りたまま場面 5 へつなぐ(12-04、監督「上に上がって、また下にパッと表示されるのがつながりが不自然」)
    if (show <= 0) return;
    const hit = t < 33 ? Math.max(0, 1 - Math.abs(t - 26.2) / 1.8) : 0;
    if (n9 <= 0.02) {
      const py0 = TOP, px0 = 330;
      let sw = 0.04 * Math.sin(t * 1.1) + 0.22 * hit * Math.sin((t - 25.8) * 9) * Math.exp(-Math.max(0, t - 25.8) * 1.2);
      const back = lerp(t, 27.6, 28.2) * (1 - lerp(t, 30.2, 30.8)) * 0.55; // 笑止: ふんぞり返る
      if (t >= 30.5 && t < 33) sw += 0.07 * Math.sin((t - 30.5) * 5); // 受け流し: 得意げにゆれる
      sw *= 1 - lerp(t, 58, 59); // 場面 5 の頭(まっすぐ下がった輪)にそろえる
      const sag = lerp(t, 42.3, 43.5) * (1 - lerp(t, 45, 45.6)) * 12; // あくび: だらりと下がる
      const jump = lerp(t, 54.5, 54.65) * (1 - lerp(t, 56.8, 57.4)) * -26; // 飽和攻撃か: びくっと跳ねて震える
      const shake = t >= 54.65 && t < 57 ? Math.sin(t * 60) * 1.6 : 0;
      const cy0 = 185 - (1 - show) * 170 + sag + jump;
      ringPuppet(t, { cx: px0 + Math.sin(sw) * (cy0 - py0) + shake, cy: py0 + Math.cos(sw) * (cy0 - py0), lean: sw * 0.8, sq: Math.cos(back), sheer: 40 + 110 * hit, wraps: true });
    } else { // 9 つの小さな輪が糸で下りてきて、着弾点を包む
      for (let i = 0; i < 9; i++) {
        const tx = 300 + (i % 3) * 18 + Math.floor(i / 3) * 6, ty = 170 + Math.floor(i / 3) * 16;
        const y = TOP + (ty - TOP) * n9 + Math.sin(t * 3 + i) * 1.5, r = 7;
        line(g, [[tx, TOP], [tx, y - r]], [170, 170, 180, 220], 0.5);
        g.globalAlpha = 50 / 255; circ(g, tx, y, r - 1, [255, 255, 255]); g.globalAlpha = 1;
        for (let j = 0; j < 24; j++) {
          const a0 = (j / 24) * 2 * Math.PI;
          line(g, [[tx + Math.cos(a0) * r, y + Math.sin(a0) * r], [tx + Math.cos(a0 + 0.3) * r, y + Math.sin(a0 + 0.3) * r]], hue(j / 24 + t * 0.1, 0.75), 2);
        }
      }
    }
  };
  const world234 = (t, close) => {
    backdrop(close);
    put(g, im("jup_jupiter"), 165, 70 + Math.sin(t * 0.8) * 1.5);
    moons(t);
    // すとんす: 口上は胸をそらし、晩御飯でうっとり身をよじる。色は照明(D931)
    let ang = 0;
    if (t < 14) ang = 4 * lerp(t, 0.5, 2) + (t > 10.5 ? Math.sin((t - 10.5) * 5) * 5 : 0);
    const rain = lerp(t, 0.3, 1.5) * (1 - lerp(t, 13.5, 14.5)) * 0.22, green = 0.3 * (1 - lerp(t, 0, 0.8));
    stonseAt(SX, SY + Math.sin(t * 2) * 3, ang, [[hue(t * 0.35, 0.6), rain], [[60, 230, 90], green]]);
    // すとんすの虚空のサイクロトロン(光の輪 5 つ)と、曲がるビーム(示威行為と八つ当たり)
    const vc = lerp(t, 21, 22.5) * (1 - lerp(t, 36, 37));
    const rings = [[300, 140], [350, 128], [410, 135], [440, 175], [420, 238]];
    if (vc > 0) rings.forEach(([x, y], i) => { const rr = 10 * vc; ellBox(g, x - rr * 0.5, y - rr, x + rr * 0.5, y + rr, null, hue(t * 0.5 + i * 0.2, 0.5), 2); });
    if (t >= 33 && t < 36.5) {
      const targets = [[240, 145], [70, 90], [130, 70], [360, 80], [420, 110]];
      rings.forEach(([x, y], i) => {
        const [tx, ty] = targets[i], u = lerp(t, 33.2 + i * 0.25, 34.6 + i * 0.25), pts = [];
        for (let j = 0; j < Math.floor(u * 30) + 1; j++) {
          const s = j / 30;
          pts.push([x + (tx - x) * s + Math.sin(s * 9 + i) * 26 * s, y + (ty - y) * s + Math.cos(s * 7 + i * 2) * 30 * s + s * s * (i % 2 ? 60 : -50)]);
        }
        if (pts.length > 1) line(g, pts, hue(i * 0.2 + t, 0.4), 2);
      });
    }
    // はまぐりのビーム(白いリボンをぴんと張る)
    if (t >= 24.5 && t < 27.0) {
      const u = lerp(t, 24.5, 24.9), [x0, y0] = CYC, x1 = x0 + (305 - x0) * u;
      for (const [w, c] of [[7, [180, 220, 255]], [3, [255, 255, 255]]]) line(g, [[x0 + 5, y0 + Math.sin(t * 40) * 0.6], [x1, y0 - 12 * u]], c, w);
    }
    const segs = ringSegs(t);
    let roll = 0;
    if (t >= 47) roll = t < 49.5 ? (t - 47) ** 2 * 1.2 : 7.5 + (t - 49.5) * 9; // スタビライザー解除 → 胴を軸に回る(D902)
    drawSegs(segs, false); hamaguri(roll); drawSegs(segs, true);
    // 斉射の 9 発(針金の先の砲弾が、ゆっくり飛ぶ)
    if (t >= 38 && t < 44.5) {
      for (let i = 0; i < 9; i++) {
        const [mx, my0] = MUZ[Math.floor(i / 3)], my = my0 - (i % 3) * 3, u = lerp(t, 38 + (i % 3) * 0.1, 44);
        const tx = 300 + (i % 3) * 18 + Math.floor(i / 3) * 6, ty = 170 + Math.floor(i / 3) * 16;
        const x = mx + (tx - mx) * u, y = my + (ty - my) * u - Math.sin(u * Math.PI) * 12;
        line(g, [[mx, my], [x, y]], [110, 110, 120], 0.5);
        spin(g, "shell28", x, y, Math.atan2(ty - my - Math.cos(u * Math.PI) * Math.PI * 12, tx - mx));
      }
    }
    // 乱射(引き): 回りながら胴に垂直な面の四方へ。奥へ行く弾は小さく暗い点
    if (t >= 49.5) {
      for (let k = 0; k < 70; k++) {
        const born = 49.5 + k * 0.08;
        if (t < born || t - born > 4) continue;
        const age = t - born, phi = born * 9 + k * 0.7, r = age * 70, x0 = HX + (80 + (k % 9) * 20) * HS, y0 = HY + 70 * HS;
        const x = x0 + Math.sin(phi) * r * TILT, y = y0 - Math.cos(phi) * r, z = Math.sin(phi);
        if (z >= 0) spin(g, z > 0.5 ? "shell28" : "shell12", x, y, Math.atan2(-Math.cos(phi), Math.sin(phi) * TILT), z > 0.5 ? 1 : 2);
        else circ(g, x, y, 1.8, [110, 110, 120]);
      }
    }
    veil(t, lerp(t, 40.5, 42) * (1 - lerp(t, 45.5, 46.5)));
  };
  // 乱射の寄り: 艦首から見た張り子を手回しの軸で回す(D943、D944)。画面の大きさで描く
  const MUZB = [[159, 57], [161, 63], [164, 71], [166, 77]], DIRB = [1.0, -0.06], ELEV = [0.2, 0.42, 0.64, 0.86];
  const bowTh = (t) => { const u = Math.max(0, t - 46); return u < 3.5 ? 0.9 * u * u : 0.9 * 3.5 * 3.5 + 6.3 * (u - 3.5); };
  const rot = (x, y, th) => [x * Math.cos(th) + y * Math.sin(th), -x * Math.sin(th) + y * Math.cos(th)];
  const bowFrame = (t) => {
    const c = bg; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.imageSmoothingEnabled = true;
    c.drawImage(im("jup_bg2"), 0, 0, W, H); c.fillStyle = "rgba(0,0,0,0.2)"; c.fillRect(0, 0, W, H);
    const th = bowTh(t), cx = 240, cy = 128, S = 2 / 3, free = lerp(t, 53.3, 54.4), V = 170;
    const bow = im("jup_bow");
    c.save(); c.translate(cx, cy); c.rotate(-th); c.drawImage(bow, -bow.width / 2, -bow.height / 2); c.restore();
    for (let k = 0; k < 4; k++) { // 砲口の火
      if (t < 46.3) break;
      if (Math.floor(t * 20 + k * 3) % 4 === 0) {
        const [mx, my] = MUZB[k], [px, py] = rot((mx - 112) * S, (my - 145) * S, th), [dx, dy] = rot(...DIRB, th);
        c.fillStyle = "rgb(255,220,140)"; c.beginPath(); c.arc(cx + px + dx * 4, cy + py + dy * 4, 3, 0, Math.PI * 2); c.fill();
      }
    }
    c.imageSmoothingEnabled = false;
    MUZB.forEach(([mx, my], k) => { // 糸の先の砲弾が遠心力で開き、渦を巻く
      const pts = [];
      for (let j = 0; j < 73; j++) {
        const tau = j * 0.025;
        if (t - tau < 46.3) break;
        const a = bowTh(t - tau), [px, py] = rot((mx - 112) * S, (my - 145) * S, a), [dx, dy] = rot(...rot(...DIRB, ELEV[k]), a);
        pts.push([cx + px + dx * V * tau, cy + py + dy * V * tau]);
      }
      if (pts.length > 1) {
        c.strokeStyle = "rgba(200,200,210,0.75)"; c.lineWidth = 1; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
        for (let j = 3; j < pts.length; j += 4) {
          if (k === 0 && j >= pts.length - 3 && free > 0) continue;
          const [x, y] = pts[j], [x0, y0] = pts[j - 1];
          spinPx(c, "shell12", x, y, Math.atan2(y - y0, x - x0));
        }
      }
      if (k === 0 && free > 0 && pts.length > 3) { // 一発が糸から外れ、名もない月のほうへ(場面 6 の砲弾)
        const [x, y] = pts[pts.length - 1];
        spinPx(c, "shell18", x + free * 260, y - free * 140, Math.atan2(-140, 260));
      }
    });
  };
  const spinPx = (c, k, x, y, ang) => { const r = R[k]; c.save(); c.translate(x, y); c.rotate(ang); c.drawImage(im("jup_props"), r[0], r[1], r[2], r[3], -r[2] / 2, -r[3] / 2, r[2], r[3]); c.restore(); };
  const S234 = (t) => {
    const cam = CAMS234.find(([a, b]) => t >= a && t < b)?.[2] ?? null;
    if (cam === "bow") { bowFrame(t); return { cam, screen: BOWC }; }
    world234(t, cam !== null);
    return { cam, light: t < 14 ? [hue(t * 0.35, 0.6, 0.6), 0.12 * (1 - lerp(t, 13.5, 14.5))] : null };
  };

  // ---- 場面 5〜8 の人形と仕掛け ----
  const fighters = (t, x, y, ang, n = 5, fire = false) => {
    const ca = Math.cos(ang), sa = Math.sin(ang), L = 32 * (n - 1) + 16;
    line(g, [[x, y], [x - ca * L, y - sa * L]], [40, 34, 30], 1); // 竿
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), off = (i % 2) * 8 - 4;
      const fx = x - ca * (32 * (n - 1)) * u - ca * 15 - sa * off, fy = y - sa * (32 * (n - 1)) * u - sa * 15 + ca * off;
      for (let k = 0; k < 3; k++) { // 赤い紙テープ(二フッ化酸素の噴射)。うしろのタンクの噴射口から
        const w = Math.sin(t * 20 + i + k) * 1.5;
        line(g, [[fx - ca * 15, fy - sa * 15], [fx - ca * (22 + k * 3) - sa * w, fy - sa * (22 + k * 3) + ca * w]], [230, 60 + k * 40, 40], 1);
      }
      spin(g, "fighter", fx, fy, ang);
      if (fire && Math.floor(t * 15 + i) % 3 === 0) circ(g, fx + ca * 18, fy + sa * 18, 1.8, [255, 230, 120]);
    }
  };
  const blackDisc = (x, y, r, stick = true) => {
    if (r <= 0) return;
    if (stick) line(g, [[x, y], [x, H - BOT + 30]], [30, 26, 24], 1);
    circ(g, x, y, r + 1, [80, 70, 90]); circ(g, x, y, r, [0, 0, 0]);
  };
  const cotton = (x, y, k) => layer((c) => { // 砲弾が蒸発 = 白い綿がふわっと広がる
    for (let i = 0; i < 7; i++) { const a = i * 0.9, r = 2 + k * 7; circ(c, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.6, r * 0.6, [240, 240, 240]); }
  }, (220 * (1 - k * 0.6)) / 255);
  const drawFood = (cx, cy, what) => {
    line(g, [[cx, cy + 8], [cx, cy + 22]], [120, 90, 60], 1);
    g.fillStyle = C([246, 240, 226]); g.fillRect(cx - 12, cy - 9, 24, 18); g.strokeStyle = C([80, 60, 40]); g.lineWidth = 1; g.strokeRect(cx - 11.5, cy - 8.5, 23, 17);
    ellBox(g, cx - 9, cy - 4, cx + 9, cy + 6, [255, 255, 255], [150, 150, 150]); // お皿
    if (what === "curry") { ellBox(g, cx - 7, cy - 2, cx + 1, cy + 4, [250, 250, 245]); ellBox(g, cx - 1, cy - 2, cx + 7, cy + 4, [170, 110, 30]); }
    else if (what === "hamburg") ellBox(g, cx - 6, cy - 2, cx + 6, cy + 4, [110, 60, 30]);
    else if (what === "oroshi") { ellBox(g, cx - 6, cy - 2, cx + 6, cy + 4, [110, 60, 30]); ellBox(g, cx - 3, cy - 4, cx + 3, cy + 1, [250, 250, 250]); ellBox(g, cx - 1, cy - 5, cx + 2, cy - 3, [60, 160, 60]); }
    else if (what === "demi") { ellBox(g, cx - 7, cy - 3, cx + 7, cy + 5, [70, 30, 15]); ellBox(g, cx - 5, cy - 2, cx + 5, cy + 3, [110, 60, 30]); }
  };
  // 貴人の間(D945): 様々な種族の操り人形。中の一人は単結晶の軌道の納品先の担当者(D655: ぴーの体に触手 5 本、浮かぶ)
  const PEOP = [[226, "furry"], [262, "crystal"], [300, "neck"], [338, "pi"], [376, "bug"], [410, "slug"]];
  const kijin = (t, lights = 1, people = true, pair = null, flip = 0) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(im("jup_room"), 0, 0, W * K, H * K); world(g);
    if (lights < 1) { g.fillStyle = C([0, 0, 0], 1 - lights); g.fillRect(0, 0, W, H); }
    if (!people) return layer((c) => ellBox(c, 255, 175, 385, 215, [255, 230, 170]), 60 / 255); // 空のお皿だけが照らされる
    const SCOL = [170, 170, 180, 200];
    PEOP.forEach(([x, kind], i) => {
      let y = 196 + Math.sin(t * 2.2 + i * 1.3) * 2;
      if (kind === "pi") y = 178 + Math.sin(t * 1.6) * 3;
      let hy = { neck: y - 44, pi: y - 10, slug: y - 14, crystal: y - 30 }[kind] ?? y - 26;
      line(g, [[x, TOP], [x, hy]], SCOL, 0.5);
      line(g, [[x - 9, TOP], [x - 10, y - 4]], SCOL, 0.5); line(g, [[x + 9, TOP], [x + 10, y - 4]], SCOL, 0.5);
      if (kind === "pi") {
        for (let k = 0; k < 5; k++) { // 触手は体の下から生える(根もとは体の中)
          const pts = [[x - 11 + k * 4.5, y - 4 - Math.abs(k - 2) * 0.5]], ln = 18 + ((k * 7) % 4) * 2;
          for (let sgi = 1; sgi <= Math.floor(ln / 1.5); sgi++) {
            const u = (sgi * 1.5) / ln, a = (k - 2) * 0.18 + Math.sin(t * 3.2 + k * 1.3 - u * 4) * 0.55 * u, q = pts[pts.length - 1];
            pts.push([q[0] + Math.sin(a) * 1.5, q[1] + Math.cos(a) * 1.5]);
          }
          const n = pts.length;
          pts.forEach(([px, py], j) => circ(g, px, py, j < n * 0.55 ? 2.2 : 1.5, "#4a3828"));
          pts.forEach(([px, py], j) => circ(g, px, py, j < n * 0.55 ? 1.5 : 0.8, j % 5 === 2 ? "#de8ca8" : "#f4b0c4"));
        }
        // 体はゲームのぴーの絵そのまま(1.4 倍)
        g.drawImage(im("pi"), 15, 128 + 26, 37, 21, Math.round((x - 51 / (2 * K)) * K) / K, Math.round((y - 14) * K) / K, 51 / K, 29 / K);
      } else {
        const bb = KBB[kind], ox = (x - 26) * K, oy = Math.round((y + 24) * K) - 143;
        hy = (oy + bb[1]) / K;
        line(g, [[x, TOP], [(ox + (bb[0] + bb[2]) / 2) / K, hy]], SCOL, 0.5);
        part(g, "k_" + kind, Math.floor(ox) / K, Math.floor(oy) / K);
      }
      if (pair && (i + flip) % 2 === 0) drawFood(x + 2, hy - 20, pair[i % 2]); // 占いの札を、かわるがわる掲げる
    });
  };

  // ---- 場面 5 防御スクリーンの独白 ----
  const camAt = (cams, t) => (cams.find(([a, b]) => t >= a && t < b) || cams[cams.length - 1])[2];
  const hamRoll = (roll) => hamaguri(roll || 1e-6);
  // 乱射のあらぬ弾(D972): はまぐりから出た玉が、針金の先で袖や奥や床へばらばらに抜ける。すとんすには向かわない。
  // [向き(度), 出る秒, 絵, 奥行き(-1 奥へ小さく / 0 / 1 手前へ大きく)]。一つだけ、場面 6 と同じ大きな玉が月の方角へ
  const STRAYS = [[-100, 0.0, "shell28", 0], [175, 0.2, "shell18", 0], [-55, 0.4, "shell28", 0], [120, 0.6, "shell18", 0], [-40, 0.8, "shell28", -1],
    [-150, 1.0, "shell28", 0], [-86, 1.3, "shell36", 0], [60, 1.5, "shell18", 1], [-120, 1.8, "shell18", 0], [150, 2.1, "shell28", 0], [-75, 2.4, "shell12", 0], [30, 2.7, "shell18", 0]];
  const strays = (t) => {
    const x0 = HX + 160 * HS, y0 = HY + 70 * HS;
    STRAYS.forEach(([deg, born, k, z]) => {
      const age = t - born; if (age <= 0) return;
      const a = (deg * Math.PI) / 180, r = age * (z < 0 ? 40 : 75), x = x0 + Math.cos(a) * r, y = Math.min(H - BOT + 6, y0 + Math.sin(a) * r);
      line(g, [[x0, y0], [x, y]], [110, 110, 120], 0.5);
      if (z < 0) { const sc = Math.max(0.15, 1 - age * 0.3); if (sc > 0.35) spin(g, k, x, y, a, sc); else circ(g, x, y, 1.2, [110, 110, 120]); }
      else spin(g, k, x, y, a, z > 0 ? Math.min(2.2, 1 + age * 0.4) : 1);
    });
  };
  const S5 = (t) => {
    const cam = camAt([[0, 4.5, null], [4.5, 9.5, [325, 185]], [9.5, 11.5, "room"], [11.5, 13.5, [325, 185]], [13.5, 16, null], [16, 19.5, [325, 185]]], t);
    if (cam === "room") { kijin(t, 1, true, ["curry", "hamburg"], Math.floor(t * 1.5)); return { cam: [317, 178] }; }
    stage(t, cam !== null); stonse(t); hamRoll(9 + t * 3.0); // 撃ち尽くして、くるくる回るだけ
    if (t < 4.5) strays(t);
    let sw = 0.04 * Math.sin(t * 1.1);
    if (t >= 1 && t < 4.5) sw += 0.12 * Math.sin((t - 1) * 4); // でたらめな弾道: 首を横に振る
    const back = lerp(t, 4.6, 5.2) * (1 - lerp(t, 7.5, 8)) * 0.55; // 悪あがき: ふんぞり返る
    const toward = lerp(t, 8.2, 9.3) * (1 - lerp(t, 11.6, 12.6)); // ご注進: すとんすのほうへ寄る
    if (t >= 12 && t < 13.5) sw += 0.05 * Math.sin(t * 8) * (1 - lerp(t, 12.6, 13.5)); // 遠慮して戻る
    ringAt(t, RING[0] + toward * 18, RING[1] + toward * 4, sw + toward * 0.25, back, lerp(t, 16.6, 17.6) * Math.PI); // 位相を中立に: 裏返して白
    return { cam };
  };
  // ---- 場面 6 伏兵(場面を変える D947)----
  const NM = [150, 128], BHR = 30, ROCKS = [[250, 70], [330, 150], [410, 80], [425, 176]]; // 四つ目の岩は道の外(岩のまま)
  // スイングバイの道(D973): 黒い円のふちを順にかすめる。円と円は接線でつなぎ、ふちは弧(曲がりは必ず黒い円の側へ)。
  // かすめるたびに一段速くなる。[中心, かすめる半径, 回る向き, その先の速さ(点/秒)]。最初と最後は半径 0 の点
  const SB = (() => {
    const RC = (i) => [ROCKS[i][0], ROCKS[i][1] + 9];
    const P = [[[490, 236], 0, 1, 84], [NM, BHR + 5, 1, 109], [RC(0), 17, 1, 142], [RC(1), 17, -1, 185], [RC(2), 17, -1, 240], [[430, -60], 0, 1, 0]];
    const tan = ([c1, r1, s1], [c2, r2, s2]) => {
      const p1 = s1 * r1, p2 = s2 * r2, dx = c2[0] - c1[0], dy = c2[1] - c1[1], L = Math.hypot(dx, dy), phi = Math.atan2(dy, dx);
      const ac = Math.acos(Math.max(-1, Math.min(1, (p1 - p2) / L)));
      for (const th of [phi + ac, phi - ac]) {
        const n = [Math.cos(th), Math.sin(th)], a = [c1[0] + p1 * n[0], c1[1] + p1 * n[1]], b = [c2[0] + p2 * n[0], c2[1] + p2 * n[1]];
        if ((b[0] - a[0]) * -n[1] + (b[1] - a[1]) * n[0] > 0) return [a, b];
      }
    };
    const T = P.slice(0, -1).map((q, i) => tan(q, P[i + 1])), segs = [];
    let t = 0;
    T.forEach(([a, b], i) => {
      const v = P[i][3], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ t0: t, d: L / v, at: (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] }); t += L / v;
      if (i + 1 >= T.length) return;
      const [c, r, sg, v1] = P[i + 1], n = T[i + 1][0];
      const a0 = Math.atan2(b[1] - c[1], b[0] - c[0]), a1 = Math.atan2(n[1] - c[1], n[0] - c[0]), TAU = 2 * Math.PI;
      const da = sg > 0 ? (((a1 - a0) % TAU) + TAU) % TAU : -((((a0 - a1) % TAU) + TAU) % TAU), d = (Math.abs(da) * r) / ((v + v1) / 2);
      // ふちで速くなる(弧の中で v から v1 へ)
      segs.push({ t0: t, d, graze: i + 1, at: (k) => { const e = (v * k + ((v1 - v) * k * k) / 2) / ((v + v1) / 2), q = a0 + da * e; return [c[0] + r * Math.cos(q), c[1] + r * Math.sin(q)]; } });
      t += d;
    });
    const at = (tt) => { // 道に乗ってからの秒 → [x, y, 向き]
      tt = Math.max(0, Math.min(t - 1e-4, tt));
      const sgm = segs.find((q) => tt < q.t0 + q.d) || segs[segs.length - 1], k = (tt - sgm.t0) / sgm.d;
      const [x, y] = sgm.at(k), [x2, y2] = sgm.at(Math.min(1, k + 0.02)), [x0, y0] = sgm.at(Math.max(0, k - 0.02));
      return [x, y, Math.atan2(y2 - y0, x2 - x0)];
    };
    const graze = segs.filter((q) => q.graze).map((q) => q.t0); // かすめ始める秒(0 は大きな黒い円、1〜3 は岩)
    // 道の長さの表(秒 → 長さ、長さ → 点)。道の外は、はじめと終わりの向きへまっすぐのばす(袖の外)
    const N = 1200, rail = [], len = [0], ts = [];
    for (let k = 0; k <= N; k++) { ts.push((t * k) / N); rail.push(at(ts[k]).slice(0, 2)); if (k) len.push(len[k - 1] + Math.hypot(rail[k][0] - rail[k - 1][0], rail[k][1] - rail[k - 1][1])); }
    const total = len[N], a0 = at(0)[2], a1 = at(t)[2], vEnd = P[P.length - 2][3];
    const sOf = (tt) => {
      if (tt <= 0) return tt * P[0][3];
      if (tt >= t) return total + (tt - t) * vEnd;
      const f = (tt / t) * N, i = Math.floor(f); return len[i] + (len[Math.min(N, i + 1)] - len[i]) * (f - i);
    };
    const atS = (sv) => { // 長さ → [x, y, 向き]
      if (sv <= 0) return [rail[0][0] + Math.cos(a0) * sv, rail[0][1] + Math.sin(a0) * sv, a0];
      if (sv >= total) return [rail[N][0] + Math.cos(a1) * (sv - total), rail[N][1] + Math.sin(a1) * (sv - total), a1];
      let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= sv) lo = m; else hi = m; }
      const k = (sv - len[lo]) / Math.max(1e-6, len[hi] - len[lo]), [x0, y0] = rail[lo], [x1, y1] = rail[hi];
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.atan2(y1 - y0, x1 - x0)];
    };
    return { at: (tt) => atS(sOf(tt)), atS, sOf, dur: t, graze, rail };
  })();
  // 戦闘機の竿は道(針金のレール)に沿ってしなる。先頭が s、うしろへ 32 ずつ 5 機(D947、D973)
  const trainOnRail = (t, sh) => {
    const pole = []; for (let d = 0; d <= 144; d += 6) pole.push(SB.atS(sh - d).slice(0, 2));
    line(g, pole, [40, 34, 30], 1);
    for (let i = 0; i < 5; i++) {
      const [fx, fy, ang] = SB.atS(sh - 15 - 32 * i), ca = Math.cos(ang), sa = Math.sin(ang), off = (i % 2) * 8 - 4;
      const x = fx - sa * off, y = fy + ca * off;
      for (let k = 0; k < 3; k++) { // 赤い紙テープ(二フッ化酸素の噴射)
        const w = Math.sin(t * 20 + i + k) * 1.5;
        line(g, [[x - ca * 15, y - sa * 15], [x - ca * (22 + k * 3) - sa * w, y - sa * (22 + k * 3) + ca * w]], [230, 60 + k * 40, 40], 1);
      }
      spin(g, "fighter", x, y, ang);
    }
  };
  const S6GO = 7.0, S6LAG = (t) => 2.0 - 0.8 * lerp(t, 9, 16); // 砲弾が道に乗る秒、戦闘機の遅れ(だんだん追いつく)
  const rockDraw = (i, x, y) => { // 岩塊も月と同じ張り子(月の別案)。向きを変えて使い回す
    const r = R.rock;
    g.save(); g.translate(x, y);
    if (i === 1) g.scale(-1, 1); else if (i === 3) g.scale(1, -1); else if (i === 2) g.rotate(-Math.PI / 2);
    g.drawImage(im("jup_props"), r[0], r[1], r[2], r[3], -r[2] / (2 * K), -r[3] / (2 * K), r[2] / K, r[3] / K); g.restore();
  };
  const S6 = (t) => {
    backdrop(false);
    // 爆縮 = 遣い手が月の張り子を糸の上でくるりとひっくり返す。裏は黒い円(ブラックホール D946)
    const fl = lerp(t, 4.4, 5.2), sx = Math.abs(Math.cos(fl * Math.PI));
    const mx = NM[0] + (t >= 3.9 && t < 4.4 ? Math.sin(t * 40) * 1.5 : 0); // 反応炉の震え
    const mr = R.moon, hh = mr[3] / (2 * K);
    line(g, [[NM[0], TOP], [mx, NM[1] - hh]], [120, 120, 130], 0.5);
    if (fl < 0.5) {
      const w = Math.max(2, Math.round(mr[2] * sx));
      g.drawImage(im("jup_props"), mr[0], mr[1], mr[2], mr[3], Math.floor(mx * K - w / 2) / K, Math.floor(NM[1] * K - mr[3] / 2) / K, w / K, mr[3] / K);
      const sr = R.ship, sw = Math.max(2, Math.round(sr[2] * sx)), sxp = mx * K + (mr[2] / 2 - 8) * sx; // 鼻の筒を月のふちに当てる(接舷)
      line(g, [[sxp / K + 37 * sx, TOP], [sxp / K + 37 * sx, NM[1] - 8]], [120, 120, 130], 0.5);
      g.drawImage(im("jup_props"), sr[0], sr[1], sr[2], sr[3], Math.floor(sxp) / K, Math.floor(NM[1] * K - sr[3] / 2 + 6) / K, sw / K, sr[3] / K);
    } else {
      const rx = Math.max(0.5, BHR * sx);
      ellBox(g, mx - rx - 1, NM[1] - BHR - 1, mx + rx + 1, NM[1] + BHR + 1, [80, 70, 90]); ellBox(g, mx - rx, NM[1] - BHR, mx + rx, NM[1] + BHR, [0, 0, 0]);
    }
    ROCKS.forEach(([x, y], i) => { // ビリヤード: 岩が、砲弾の着く少し前に黒い円になる。四つ目は道の外で岩のまま
      const tt = i < 3 ? S6GO + SB.graze[i + 1] - 0.6 : 1e9;
      if (t < tt) { line(g, [[x, TOP], [x, y]], [120, 120, 130], 0.5); rockDraw(i, x, y + 9); }
      blackDisc(x, y + 9, 13 * lerp(t, tt, tt + 0.4), false);
    });
    layer((c) => line(c, SB.rail, [170, 170, 180], 0.5), 45 / 255); // 針金のレール(うすく見える)
    if (t >= S6GO) { // 砲弾も戦闘機の竿も、右の袖から同じ道を行く
      const [x, y, a] = SB.at(t - S6GO); spin(g, "shell36", x, y, a);
      const ft = t - S6GO - S6LAG(t);
      if (ft > -2) trainOnRail(t, SB.sOf(ft));
    }
    const blue = lerp(t, 0.3, 1.5) * 0.35;
    if (blue > 0) { g.fillStyle = C([30, 60, 140], blue); g.fillRect(0, 0, W, H); }
    if (t < 0.8) { g.fillStyle = C([0, 0, 0], 1 - lerp(t, 0.2, 0.8)); g.fillRect(0, 0, W, H); } // 暗転から場面が変わる
    return { cam: null };
  };
  // ---- 場面 7 晩御飯の占い ----
  const S7 = (t) => { kijin(t, 1, true, t < 5.5 ? ["curry", "hamburg"] : ["oroshi", "demi"], Math.floor(t * 1.2)); return { cam: [317, 178] }; };
  // ---- 場面 8 轟沈(D950: 露払いの砲弾、腹の下から駆け上がる戦闘機)----
  const S8 = (t) => {
    const cam = camAt([[0, 8, null], [8, 13, [325, 175]], [13, 17, null], [17, 25, "room"]], t);
    if (cam === "room") { kijin(t, 0.45, false); return { cam: "room", curtain: lerp(t, 22.6, 24.6) }; }
    stage(t, cam !== null);
    stonse(t, lerp(t, 13.4, 15.0));
    hamRoll(9 + (t + 52) * 3.0);
    const flip = Math.PI * (1 - lerp(t, 0.8, 1.4)); // 白から虹へ裏返る(迎撃)
    const jump = -14 * lerp(t, 0.6, 0.9) * (1 - lerp(t, 3.5, 4.5));
    const shake = t >= 8 && t < 10.5 ? Math.sin(t * 60) * 1.6 : 0, slack = lerp(t, 11, 12.5);
    ringAt(t, RING[0], RING[1] + jump + slack * 22, 0.03 * Math.sin(t), 0, flip, shake, slack);
    const GX = 400, FLOOR = H - BOT + 30, sy = FLOOR - (FLOOR - 190) * lerp(t, 1.0, 2.6);
    if (t >= 1.0 && t < 3.0) { line(g, [[GX, sy + 14], [GX, FLOOR]], [40, 34, 30], 1); spin(g, "shell60", GX, sy, -Math.PI / 2); }
    if (t >= 2.4 && t < 3.0) line(g, [[RING[0] + 30, RING[1] + jump - 20], [GX, sy]], [230, 30, 40], 2); // 赤い糸のレーザー
    if (t >= 2.9 && t < 5.0) cotton(GX, 190, lerp(t, 2.9, 5.0));
    if (t >= 4.0) {
      const y = FLOOR + 20 - (FLOOR + 20 - 60) * lerp(t, 4.0, 9.0) ** 0.8;
      fighters(t, GX, y, -Math.PI / 2, 5, t < 13);
      if (t >= 4.5 && t < 13) {
        for (let i = 0; i < 10; i++) { // 0.001c で打ち込まれる 30mm タングステン弾(D949)
          const s = (t * 6 + i * 0.37) % 1.0, gx = GX + ((i % 3) - 1) * 5, gy = y - 16 - s * 90;
          line(g, [[gx, gy + 9], [gx, gy]], [255, 240, 190], 1); line(g, [[gx, gy + 3], [gx, gy]], [255, 255, 255], 2);
        }
        for (let i = 0; i < 4; i++) { // すとんすの船腹に当たる火花
          if (Math.floor(t * 12 + i * 3) % 4 !== 0) continue;
          const q = Math.floor(t * 7), hx = GX - 30 + ((i * 37 + q * 13) % 60), hy = SY + 20 + ((i * 23 + q * 11) % 50);
          for (let k = 0; k < 5; k++) { const a = k * 1.256 + t; line(g, [[hx, hy], [hx + Math.cos(a) * 4, hy + Math.sin(a) * 4]], [255, 220, 120], 1); }
        }
      }
    }
    if (t >= 13.2 && t < 14.6) { g.fillStyle = C([255, 240, 220], Math.max(0, 1 - Math.abs(t - 13.6)) * 0.6); g.fillRect(0, 0, W, H); } // 轟沈の閃光
    return { cam };
  };

  // ---- 前口上(D933〜D936): 黒い背景に黄色い字。止まらずに奥へ流れて消える ----
  const CRAWL = {
    ja: ["二十一世紀。", "人類は太陽系の五つの天体に植民し、", "国の名を「太陽系帝国」と改めた。", "", "数十億年先をゆく銀河文明は、", "均質になりすぎて、", "新しい刺激に飢えていた。", "", "そこへ届いたのが、地球の文化である。", "銀河は熱狂した。", "", "地球の文化を銀河へ送り出すのは、", "地球文化工芸品公社。", "", "その利権を狙う銀河通商連合(銀通連)は、", "太陽系を封鎖し、通商を妨げた。", "", "そして戦列艦すとんすを太陽系へ侵入させ、", "地球文化の独占取り扱いを要求する。", "", "公社は、これを拒絶した。", "", ""],
    en: ["The twenty-first century.", "Humanity has settled five worlds of the Solar System and renamed its nation the Solar Empire.", "", "The galactic civilization, billions of years ahead, had grown too uniform, and hungered for something new.", "", "Then the culture of Earth reached it. The galaxy went wild.", "", "Earth's culture is sent out to the galaxy by the Earth Culture Crafts Corporation.", "", "Coveting those rights, the Galactic Trade League blockaded the Solar System and obstructed its trade.", "", "Then it sent the ship of the line STONS into the Solar System, demanding sole rights to Earth's culture.", "", "The Corporation refused.", "", ""],
    ru: ["Двадцать первый век.", "Человечество заселило пять небесных тел Солнечной системы и нарекло своё государство Солнечной империей.", "", "Галактическая цивилизация, ушедшая вперёд на миллиарды лет, стала слишком однородной и жаждала нового.", "", "И тут до неё дошла культура Земли. Галактика пришла в восторг.", "", "Выводит земную культуру в галактику Земная корпорация культурных ремёсел.", "", "Галактический торговый союз, алчущий этих прав, блокировал Солнечную систему и пресёк торговлю.", "", "И ввёл в Солнечную систему линейный корабль «Стонс», требуя монополии на земную культуру.", "", "Корпорация отказала.", "", ""],
    la: ["Saeculum vicesimum primum.", "Genus humanum quinque corpora systematis solaris coluit et civitatem suam Imperium Solare appellavit.", "", "Civilitas galactica, miliardis annorum praecedens, nimis aequabilis facta, novitatis avida erat.", "", "Tum advenit cultus Terrae. Galaxia exarsit.", "", "Cultum Terrae in galaxiam emittit Societas Artificiorum Culturae Terrestris.", "", "Foedus Mercatorium Galacticum, eius iuris cupidum, systema solare obsedit et commercium impedivit.", "", "Deinde navem aciei STONS in systema solare immisit, solum cultus Terrae commercium postulans.", "", "Societas recusavit.", "", ""],
  };
  const CRAWL_BIG = { ja: ["公社所属、", "宇宙重巡洋艦はまぐり、", "出撃。"], en: ["The Corporation's", "heavy space cruiser", "HAMAGURI — launch!"], ru: ["Тяжёлый космический", "крейсер корпорации", "«Хамагури» — на вылет!"], la: ["Societatis navis", "gravis HAMAGURI,", "procede!"] };
  const CR = { TW: 680, LH: 40, PAD: 300, YH: 104, CX: 240, A: 0.8, C: 44000, FADE: 1000, GONE: 33.615, DUR: 35.115 };
  const crawlTex = (lang) => {
    const key = "crawl_" + lang;
    if (cache.has(key)) return cache.get(key);
    const P = window.bogiPix, rows = [];
    const wrap = (s, max, sc) => {
      if (!s) return [""];
      const sp = s.indexOf(" ") >= 0, out = [""];
      for (const w of sp ? s.split(" ") : Array.from(s)) {
        const cur = out[out.length - 1], nx = cur ? cur + (sp ? " " : "") + w : w;
        if (P.width(nx) * sc > max && cur) out.push(w); else out[out.length - 1] = nx;
      }
      return out;
    };
    (CRAWL[lang] || CRAWL.ja).forEach((s) => wrap(s, CR.TW - 20, 2).forEach((l) => rows.push([l, 2, 0])));
    (CRAWL_BIG[lang] || CRAWL_BIG.ja).forEach((l) => rows.push([l, P.width(l) * 3 <= CR.TW - 20 ? 3 : 2, 18])); // 長い言葉は 2 倍の字
    const TH = CR.PAD * 2 + rows.reduce((a, [, , gap]) => a + CR.LH + gap, 0) + 40;
    const c = mk(CR.TW, TH), x = c.getContext("2d");
    let y = CR.PAD;
    for (const [l, sc, gap] of rows) {
      if (l) P.text(x, l, Math.round((CR.TW - P.width(l) * sc) / 2), y, sc, "#f4c828");
      y += CR.LH + gap;
    }
    const sEnd = TH - CR.PAD - 20 + CR.FADE, speed = (sEnd - CR.PAD * 0.8) / (CR.GONE - 1); // 終わる時刻は言葉によらずそろえる
    const tex = { c, TH, speed };
    cache.set(key, tex); return tex;
  };
  const crawl = (ctx, t, lang) => {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    if (!window.bogiPix) return;
    const { c, TH, speed } = crawlTex(lang);
    const scroll = CR.PAD * 0.8 + speed * Math.max(0, t - 1.0), a0 = Math.min(1, t / 1.2), D0 = CR.C / (H - CR.YH);
    ctx.save(); ctx.imageSmoothingEnabled = true;
    for (let y = CR.YH + 2; y < H; y++) {
      const dz = y - CR.YH, D = CR.C / dz - D0, v = Math.floor(scroll - D);
      if (v < 0 || v >= TH) continue;
      const half = (CR.A * dz * (CR.TW / 2)) / (H - CR.YH);
      const lum = cl(0.05 + 1.1 * (dz / (H - CR.YH)) ** 0.7) * cl(1 - D / CR.FADE) * a0;
      if (lum <= 0.01) continue;
      ctx.globalAlpha = lum;
      ctx.drawImage(c, 0, v, CR.TW, 1, CR.CX - half, y, half * 2, 1);
    }
    ctx.restore();
  };

  // ---- 通し: 前口上のあと、場面 1〜8 ----
  const PARTS = [[CR.DUR, null], [11.5, S1], [59.0, S234], [19.5, S5], [19.5, S6], [11.5, S7], [25.0, S8]];
  const START = []; let LEN = 0;
  for (const [d] of PARTS) { START.push(LEN); LEN += d; }
  // 字幕(場面の中の秒、場面の番号)。独白は水色
  const sub = (p, a, b, s, m = 0) => SUBS.push([START[p] + a, START[p] + b, s, m]);
  const card = (p, a, b, s, x) => CARDS.push([START[p] + a, START[p] + b, s, x]);
  // 札(下の card)と同じことを言う語りの字幕は出さない(D980。字は一つにして、人形を見る時間を残す)
  [[0.8, 3.5, "木星衛星軌道"], [7.4, 11, "すとんす、一騎打ちを申し出る"]].forEach(([a, b, s]) => sub(1, a, b, s));
  [[0.5, 3.5, "すとんすの口上", 0], [3.5, 7, "出自と要求の正当性", 0], [7, 10.5, "地球文化への侮蔑と侮辱", 0], [10.5, 14, "昨日の晩御飯の味わい深さ", 0],
    [19.5, 24.3, "サイクロトロン、粒子加速", 0],
    [27.5, 30.5, "「テラワットとな。笑止、なんと貧弱な出力にござるか。」", 1], [30.5, 33, "「別次元へ受け流し候。造作もなし。」", 1], [33, 36.5, "示威行為と八つ当たり", 0],
    [42, 45.5, "「秒速十キロ……あくびが出るわ。」", 1], [46, 49.5, "スタビライザー解除", 0], [54.5, 57.5, "「……飽和攻撃か?」", 1]].forEach(([a, b, s, m]) => sub(2, a, b, s, m));
  [[1, 4.5, "「狙いも定めぬ、でたらめな弾道。」"], [4.5, 8, "「勝ち目を失うた劣等種族の、悪あがきに候。」"], [8, 11.5, "「お歴々へご注進を……いや、卜占の最中。」"], [11.5, 13.5, "「口をはさむは憚られ候。」"],
    [13.5, 16, "「粗雑な慣性制御。遠心力で、もはや戦えまい。」"], [16, 19, "「位相を中立に。お歴々のご判断を待つでござる。」"]].forEach(([a, b, s]) => sub(3, a, b, s, 1));
  [[0.5, 3.5, "一方そのころ"], [3.5, 7.5, "工作船"], [7.5, 12, "マイクロブラックホールでスイングバイ"]].forEach(([a, b, s]) => sub(4, a, b, s)); // 字幕は船の名、札は爆縮の瞬間(D981)
  [[0.5, 5.5, "カレーか、ハンバーグか"], [5.5, 11, "和風おろしか、デミグラスソースか"]].forEach(([a, b, s]) => sub(5, a, b, s));
  [[0.5, 4, "露払いの砲弾を、防御スクリーンが迎撃", 0], [4, 8, "その背後から、戦闘機の一群が腹の下から駆け上がる", 0], [8, 10.5, "「背後に戦闘機とな!?」", 1],
    [10.5, 13, "「無念……止められぬ。」", 1], [13, 17, "すとんす、轟沈", 0], [17.5, 22.5, "貴人達の夕食は、決して供されることはなかった", 0]].forEach(([a, b, s, m]) => sub(6, a, b, s, m));
  // 札(重い言葉、D932)。場面 1 は決まった場所、ほかは左から並べる
  card(1, 2.4, 4.0, "宇宙重巡洋艦はまぐり(地球文化工芸品公社)", 20); card(1, 4.2, 7.4, "戦列艦すとんす(銀河通商連合)", 300);
  [[15.5, 19.5, "スーパー光線砲"], [16.5, 19.5, "主機関直結サイクロトロン"], [24.3, 27.5, "テラワット出力 荷電粒子ビーム"], [24.8, 27.5, "防御スクリーン"], [37.5, 41.5, "46サンチレールガン × 9門"], [38.5, 41.5, "初速 秒速10km"], [49.8, 54, "毎秒1200発"]].forEach(([a, b, s]) => card(2, a, b, s));
  [[4.6, 7.5, "反応炉爆縮"], [5.2, 7.5, "事象の地平線 1ナノメートル未満"], [11.0, 13.0, "潮汐力スイングバイ"], [9.6, 12.3, "公社警備護衛部門 宇宙戦闘機隊"], [10.4, 12.3, "推進剤 二フッ化酸素(劇物)"], [12.6, 15.0, "0.001c"], [15.0, 19.0, "公転軌道平面と90度"]].forEach(([a, b, s]) => card(4, a, b, s));
  [[1.0, 3.6, "46サンチレールガン砲弾"], [4.3, 8, "機首30mm機関砲"], [5.0, 9, "0.001cで打ち込まれる30mmタングステン弾"]].forEach(([a, b, s]) => card(6, a, b, s));

  // 札のロシア語・ラテン語(D981、todo 420)。英語版は i18n.js で訳す
  const CARD_TR = {
    "宇宙重巡洋艦はまぐり(地球文化工芸品公社)": ["Тяжёлый крейсер «Хамагури» (Земная корпорация культурных ремёсел)", "Navis gravis HAMAGURI (Societas Artificiorum Culturae Terrestris)"],
    "戦列艦すとんす(銀河通商連合)": ["Линкор «Стонс» (Галактический торговый союз)", "Navis aciei STONS (Foedus Mercatorium Galacticum)"],
    "スーパー光線砲": ["Суперлучевая пушка", "Tormentum radiorum supremum"],
    "主機関直結サイクロトロン": ["Циклотрон на главном двигателе", "Cyclotron machinae principali iunctum"],
    "テラワット出力 荷電粒子ビーム": ["Тераваттный пучок частиц", "Radius particularum oneratarum, terawatt"],
    "防御スクリーン": ["Защитный экран", "Scutum defensionis"],
    "46サンチレールガン × 9門": ["46-см рельсотрон × 9", "Tormentum electromagneticum 46 cm × 9"],
    "初速 秒速10km": ["Скорость 10 км/с", "Velocitas initialis 10 km/s"],
    "毎秒1200発": ["1200 выстрелов/с", "1200 ictus in secundo"],
    "反応炉爆縮": ["Схлопывание реактора", "Implosio reactoris"],
    "事象の地平線 1ナノメートル未満": ["Горизонт событий < 1 нм", "Horizon eventuum < 1 nm"],
    "潮汐力スイングバイ": ["Приливный манёвр", "Flexus gravitatis per vim aestus"],
    "公社警備護衛部門 宇宙戦闘機隊": ["Истребители охраны корпорации", "Ala custodiae Societatis"],
    "推進剤 二フッ化酸素(劇物)": ["Топливо: дифторид кислорода (яд)", "Propellens: oxygenii difluoridum (venenum)"],
    "0.001c": ["0,001c", "0.001c"],
    "公転軌道平面と90度": ["90° к плоскости орбиты", "90° ad planum orbitae"],
    "46サンチレールガン砲弾": ["Снаряд 46-см рельсотрона", "Glans tormenti electromagnetici 46 cm"],
    "機首30mm機関砲": ["Носовая 30-мм автопушка", "Tormentum celere 30 mm in prora"],
    "0.001cで打ち込まれる30mmタングステン弾": ["30-мм вольфрамовый снаряд на 0,001c", "Glans wolframii 30 mm, celeritate 0.001c"],
  };
  // 長い札は言葉の切れ目で折り返す。日本語と英語のいちばん長い札(折り返さない)か 300 の広いほうを超えたら、
  // 行の数を最少にして、行の長さをそろえる(ロシア語の字は幅が広く、詰めて折ると 4 行になった)
  let CARD_MAX = 0;
  const cardLines = (P, s) => {
    if (!CARD_MAX) CARD_MAX = Math.max(300, ...CARDS.map(([, , j]) => Math.max(P.width(j), P.width(window.bogiLang ? window.bogiLang.tr(j) : j))));
    const tr = (self.lang === "ru" || self.lang === "la") && CARD_TR[s] ? CARD_TR[s][self.lang === "ru" ? 0 : 1] : s;
    const full = P.width(tr);
    if (full <= CARD_MAX || tr.indexOf(" ") < 0) return [tr];
    const words = tr.split(" "), n = Math.ceil(full / CARD_MAX);
    const fill = (lim) => {
      const out = [""];
      for (const w of words) {
        const cur = out[out.length - 1], nx = cur ? cur + " " + w : w;
        if (P.width(nx) > lim && cur) out.push(w); else out[out.length - 1] = nx;
      }
      return out;
    };
    for (let lim = Math.ceil(full / n); lim < CARD_MAX; lim += 4) { const out = fill(lim); if (out.length <= n) return out; }
    return fill(CARD_MAX);
  };
  const CARD_LH = 16; // 折り返した札の 2 行目からの行の高さ
  const drawCards = (ctx, st, p, cam) => {
    const P = window.bogiPix; if (!P) return;
    if (p === 2 && cam !== null && cam !== "bow") return; // 場面 2〜4 は引きのときだけ
    let x = 20, row = 0, rowY = 0, rowH = 0;
    for (const [a, b, s, fx] of CARDS) {
      if (st < a || st >= b) continue;
      const ls = cardLines(P, s), h = 20 + (ls.length - 1) * CARD_LH;
      const w = Math.max(...ls.map((l) => P.width(l))) + 12;
      let cx = fx ?? x;
      if (fx === undefined && cx + w > W - 8 && x > 20) { row++; cx = 20; rowY += rowH + 4; rowH = 0; }
      cx = Math.min(cx, W - 8 - w);
      rowH = Math.max(rowH, h);
      const y = Math.round(34 + Math.min(1, (st - a) * 3) * 14 + rowY - (p === 1 ? 6 : 0));
      ctx.strokeStyle = "rgb(90,80,70)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Math.round(cx + w / 2) + 0.5, TOP); ctx.lineTo(Math.round(cx + w / 2) + 0.5, y); ctx.stroke();
      ctx.fillStyle = "rgb(236,226,196)"; ctx.fillRect(Math.round(cx), y, Math.round(w), h);
      ctx.strokeStyle = "rgb(70,40,30)"; ctx.strokeRect(Math.round(cx) + 0.5, y + 0.5, Math.round(w) - 1, h - 1);
      ls.forEach((l, k) => P.text(ctx, l, Math.round(cx + 6), y + 2 + k * CARD_LH, 1, "#281812"));
      if (fx === undefined) x = cx + w + 12;
    }
  };

  const draw = (ctx, t, img) => {
    IMG = img || IMG;
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    if (t < CR.DUR) { crawl(ctx, t, JUP_SHOW.lang); return; }
    if (!ready()) return;
    setup();
    let p = 1;
    while (p + 1 < PARTS.length && t >= START[p + 1]) p++;
    const lt = t - START[p];
    world(g); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, SC.width, SC.height); world(g);
    const r = PARTS[p][1](lt) || {};
    ctx.save();
    if (r.screen) ctx.drawImage(r.screen, 0, 0);
    else if (r.cam === null || r.cam === "room") { ctx.imageSmoothingEnabled = true; ctx.drawImage(SC, 0, 0, W * K, H * K, 0, 0, W, H); }
    else {
      const [cx, cy] = r.cam, x0 = Math.floor(Math.min(Math.max(cx * K - W / 2, 0), W * K - W)), y0 = Math.floor(Math.min(Math.max(cy * K - H / 2, 0), H * K - H));
      ctx.imageSmoothingEnabled = false; ctx.drawImage(SC, x0, y0, W, H, 0, 0, W, H);
    }
    ctx.restore();
    if (r.light && r.light[1] > 0) { ctx.fillStyle = C(r.light[0], r.light[1]); ctx.fillRect(0, 0, W, H); } // 口上の色の回る照明
    if (r.curtain > 0) { // 幕が閉じる
      const w = Math.floor((W / 2) * r.curtain);
      for (const [x0, x1] of [[0, w], [W - w, W]]) {
        ctx.fillStyle = "rgb(110,20,26)"; ctx.fillRect(x0, TOP, x1 - x0, H - BOT - TOP);
        ctx.fillStyle = "rgb(80,12,18)"; for (let x = x0; x < x1; x += 10) ctx.fillRect(x, TOP, 1, H - BOT - TOP);
      }
    }
    drawCards(ctx, t, p, r.cam ?? null);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, TOP); ctx.fillRect(0, H - BOT, W, BOT);
    if (r.fadeK !== undefined && r.fadeK < 1) { ctx.fillStyle = C([0, 0, 0], 1 - r.fadeK); ctx.fillRect(0, 0, W, H); }
  };
  // 字幕の言葉: ja(英語版は i18n.js で訳す)、ru、la(D913)
  const self = { lang: "ja" };
  // 音の表(試しの sound/cues.py が出したもの。楽器は audio.js の SDS2)
  // 前口上は「新世界より」第 4 楽章の頭(D988、docs/record/2026-12-04/jup_bgm/theme_nw.js)。場面 8 は迎撃のあとから「木星」の第 4 主題(D987、theme8.js。「貴人達」の持続音は曲の和音にかえた)。表は node で書き出した
  const CUES = [[2.1,"tuba",35,0.6818181818181818,0.16],[2.1,"brass",47,0.6818181818181818,0.08],[2.782,"tuba",36,0.22727272727272727,0.16],[2.782,"brass",48,0.22727272727272727,0.08],[3.918,"tuba",35,0.6818181818181818,0.17],[3.918,"brass",47,0.6818181818181818,0.085],[4.6,"tuba",36,0.22727272727272727,0.17],[4.6,"brass",48,0.22727272727272727,0.085],[5.736,"tuba",35,0.45454545454545453,0.18],[5.736,"brass",47,0.45454545454545453,0.09],[6.191,"tuba",36,0.22727272727272727,0.18],[6.191,"brass",48,0.22727272727272727,0.09],[6.645,"tuba",35,0.45454545454545453,0.19],[6.645,"brass",47,0.45454545454545453,0.095],[7.1,"tuba",36,0.22727272727272727,0.19],[7.1,"brass",48,0.22727272727272727,0.095],[7.555,"brass",71,0.3409090909090909,0.07],[7.555,"tuba",35,0.40909090909090906,0.15],[7.895,"brass",72,0.11363636363636363,0.08],[8.009,"brass",71,0.3409090909090909,0.07800000000000001],[8.009,"tuba",36,0.40909090909090906,0.15],[8.35,"brass",73,0.11363636363636363,0.088],[8.464,"brass",71,0.3409090909090909,0.08600000000000001],[8.464,"tuba",35,0.40909090909090906,0.15],[8.805,"brass",75,0.11363636363636363,0.096],[8.918,"brass",71,0.3409090909090909,0.094],[8.918,"tuba",36,0.40909090909090906,0.15],[9.259,"brass",76,0.11363636363636363,0.10400000000000001],[9.373,"brass",71,0.22727272727272727,0.1],[9.373,"tuba",35,0.40909090909090906,0.17],[9.6,"brass",78,0.22727272727272727,0.11],[9.827,"brass",71,0.22727272727272727,0.1],[9.827,"tuba",35,0.40909090909090906,0.17],[10.055,"brass",79,0.22727272727272727,0.11],[10.282,"brass",71,0.22727272727272727,0.1],[10.282,"tuba",35,0.40909090909090906,0.17],[10.509,"brass",81,0.22727272727272727,0.11],[10.736,"brass",71,0.22727272727272727,0.1],[10.736,"tuba",35,0.40909090909090906,0.17],[10.964,"brass",82,0.22727272727272727,0.11],[11.191,"brass",71,0.45454545454545453,0.05],[11.191,"brass",75,0.45454545454545453,0.05],[11.191,"brass",78,0.45454545454545453,0.05],[11.191,"brass",83,0.45454545454545453,0.05],[11.191,"tuba",47,0.45454545454545453,0.17],[11.645,"brass",72,0.22727272727272727,0.05],[11.645,"brass",76,0.22727272727272727,0.05],[11.645,"brass",79,0.22727272727272727,0.05],[11.645,"brass",84,0.22727272727272727,0.05],[11.645,"tuba",43,0.22727272727272727,0.17],[12.1,"brass",71,0.45454545454545453,0.05],[12.1,"brass",75,0.45454545454545453,0.05],[12.1,"brass",78,0.45454545454545453,0.05],[12.1,"brass",83,0.45454545454545453,0.05],[12.1,"tuba",47,0.45454545454545453,0.17],[12.555,"brass",72,0.22727272727272727,0.05],[12.555,"brass",76,0.22727272727272727,0.05],[12.555,"brass",81,0.22727272727272727,0.05],[12.555,"brass",84,0.22727272727272727,0.05],[12.555,"tuba",42,0.22727272727272727,0.17],[13.009,"brass",71,0.45454545454545453,0.05],[13.009,"brass",75,0.45454545454545453,0.05],[13.009,"brass",78,0.45454545454545453,0.05],[13.009,"brass",83,0.45454545454545453,0.05],[13.009,"tuba",47,0.45454545454545453,0.17],[13.464,"brass",73,0.22727272727272727,0.05],[13.464,"brass",76,0.22727272727272727,0.05],[13.464,"brass",79,0.22727272727272727,0.05],[13.464,"brass",85,0.22727272727272727,0.05],[13.464,"tuba",40,0.22727272727272727,0.17],[13.918,"brass",71,0.45454545454545453,0.05],[13.918,"brass",75,0.45454545454545453,0.05],[13.918,"brass",78,0.45454545454545453,0.05],[13.918,"brass",83,0.45454545454545453,0.05],[13.918,"tuba",47,0.45454545454545453,0.17],[14.373,"brass",75,0.22727272727272727,0.05],[14.373,"brass",78,0.22727272727272727,0.05],[14.373,"brass",81,0.22727272727272727,0.05],[14.373,"brass",87,0.22727272727272727,0.05],[14.373,"tuba",39,0.22727272727272727,0.17],[15.282,"brass",75,0.36363636363636365,0.06],[15.282,"brass",79,0.36363636363636365,0.06],[15.282,"brass",82,0.36363636363636365,0.06],[15.282,"brass",87,0.36363636363636365,0.06],[15.282,"tuba",39,0.36363636363636365,0.2],[15.736,"brass",75,0.36363636363636365,0.06],[15.736,"brass",79,0.36363636363636365,0.06],[15.736,"brass",82,0.36363636363636365,0.06],[15.736,"brass",87,0.36363636363636365,0.06],[15.736,"tuba",37,0.36363636363636365,0.2],[16.191,"brass",75,0.36363636363636365,0.06],[16.191,"brass",79,0.36363636363636365,0.06],[16.191,"brass",82,0.36363636363636365,0.06],[16.191,"brass",87,0.36363636363636365,0.06],[16.191,"tuba",38,0.36363636363636365,0.2],[16.645,"pad",[75,78,81,87],1.8181818181818181,0.04,"sawtooth",0.5],[16.645,"choir",[75,78,81,87],1.8181818181818181,0.05],[16.645,"tuba",36,0.20454545454545453,0.22],[16.645,"timp",1.8181818181818181,35,0.2],[16.873,"tuba",35,0.20454545454545453,0.22],[17.1,"tuba",36,0.20454545454545453,0.22],[17.327,"tuba",35,0.20454545454545453,0.22],[17.555,"tuba",36,0.20454545454545453,0.22],[17.782,"tuba",35,0.20454545454545453,0.22],[18.009,"tuba",48,0.20454545454545453,0.22],[18.236,"tuba",47,0.20454545454545453,0.22],[18.464,"brass",64,0.8363636363636364,0.13],[18.464,"brass",76,0.8363636363636364,0.09],[18.464,"pad",[52,55,59,64],1.8181818181818181,0.035,"sawtooth",0.05],[18.464,"brass",64,0.35,0.035],[18.464,"brass",67,0.35,0.035],[18.464,"brass",71,0.35,0.035],[18.464,"brass",76,0.35,0.035],[18.464,"tuba",40,1.6363636363636362,0.2],[18.464,"bd",0.6],[18.464,"cym",0.12],[19.373,"brass",66,0.4181818181818182,0.13],[19.373,"brass",78,0.4181818181818182,0.09],[19.827,"brass",67,0.4181818181818182,0.13],[19.827,"brass",79,0.4181818181818182,0.09],[20.282,"brass",66,0.6272727272727272,0.13],[20.282,"brass",78,0.6272727272727272,0.09],[20.282,"pad",[52,57,60,66],1.8181818181818181,0.035,"sawtooth",0.05],[20.282,"brass",64,0.35,0.035],[20.282,"brass",69,0.35,0.035],[20.282,"brass",72,0.35,0.035],[20.282,"brass",78,0.35,0.035],[20.282,"tuba",45,1.6363636363636362,0.2],[20.964,"brass",64,0.2090909090909091,0.13],[20.964,"brass",76,0.2090909090909091,0.09],[21.191,"brass",64,0.8363636363636364,0.13],[21.191,"brass",76,0.8363636363636364,0.09],[22.1,"brass",64,0.8363636363636364,0.13],[22.1,"brass",76,0.8363636363636364,0.09],[22.1,"pad",[52,55,59,64],0.9090909090909091,0.035,"sawtooth",0.05],[22.1,"brass",64,0.35,0.035],[22.1,"brass",67,0.35,0.035],[22.1,"brass",71,0.35,0.035],[22.1,"brass",76,0.35,0.035],[22.1,"tuba",40,0.8181818181818181,0.2],[23.009,"brass",62,0.4181818181818182,0.13],[23.009,"brass",74,0.4181818181818182,0.09],[23.009,"pad",[55,59,62],0.9090909090909091,0.035,"sawtooth",0.05],[23.009,"brass",67,0.35,0.035],[23.009,"brass",71,0.35,0.035],[23.009,"brass",74,0.35,0.035],[23.009,"tuba",47,0.8181818181818181,0.2],[23.464,"brass",59,0.2090909090909091,0.13],[23.464,"brass",71,0.2090909090909091,0.09],[23.691,"brass",62,0.2090909090909091,0.13],[23.691,"brass",74,0.2090909090909091,0.09],[23.918,"brass",64,1.2545454545454544,0.13],[23.918,"brass",76,1.2545454545454544,0.09],[23.918,"pad",[52,55,59,64],1.8181818181818181,0.035,"sawtooth",0.05],[23.918,"brass",64,0.35,0.035],[23.918,"brass",67,0.35,0.035],[23.918,"brass",71,0.35,0.035],[23.918,"brass",76,0.35,0.035],[23.918,"tuba",40,1.6363636363636362,0.2],[25.282,"brass",64,0.4181818181818182,0.13],[25.282,"brass",76,0.4181818181818182,0.09],[25.736,"brass",64,0.8363636363636364,0.13],[25.736,"brass",76,0.8363636363636364,0.09],[25.736,"pad",[52,55,59,64],1.8181818181818181,0.035,"sawtooth",0.05],[25.736,"brass",64,0.35,0.035],[25.736,"brass",67,0.35,0.035],[25.736,"brass",71,0.35,0.035],[25.736,"brass",76,0.35,0.035],[25.736,"tuba",40,1.6363636363636362,0.2],[25.736,"bd",0.5],[25.736,"cym",0.1],[26.645,"brass",66,0.4181818181818182,0.13],[26.645,"brass",78,0.4181818181818182,0.09],[27.1,"brass",67,0.4181818181818182,0.13],[27.1,"brass",79,0.4181818181818182,0.09],[27.555,"brass",66,0.6272727272727272,0.13],[27.555,"brass",78,0.6272727272727272,0.09],[27.555,"pad",[52,57,60,66],1.8181818181818181,0.035,"sawtooth",0.05],[27.555,"brass",64,0.35,0.035],[27.555,"brass",69,0.35,0.035],[27.555,"brass",72,0.35,0.035],[27.555,"brass",78,0.35,0.035],[27.555,"tuba",45,1.6363636363636362,0.2],[28.236,"brass",64,0.2090909090909091,0.13],[28.236,"brass",76,0.2090909090909091,0.09],[28.464,"brass",64,0.8363636363636364,0.13],[28.464,"brass",76,0.8363636363636364,0.09],[29.373,"brass",64,0.4181818181818182,0.13],[29.373,"brass",76,0.4181818181818182,0.09],[29.373,"pad",[52,55,59,64],0.9090909090909091,0.035,"sawtooth",0.05],[29.373,"brass",64,0.35,0.035],[29.373,"brass",67,0.35,0.035],[29.373,"brass",71,0.35,0.035],[29.373,"brass",76,0.35,0.035],[29.373,"tuba",40,0.8181818181818181,0.2],[29.827,"brass",67,0.13939393939393938,0.13],[29.827,"brass",79,0.13939393939393938,0.09],[29.979,"brass",64,0.13939393939393938,0.13],[29.979,"brass",76,0.13939393939393938,0.09],[29.991,"timp",1.2,28,0.18],[30.13,"brass",67,0.13939393939393938,0.13],[30.13,"brass",79,0.13939393939393938,0.09],[30.282,"brass",59,0.4181818181818182,0.13],[30.282,"brass",71,0.4181818181818182,0.09],[30.282,"pad",[54,59,63,66],0.9090909090909091,0.035,"sawtooth",0.05],[30.282,"brass",66,0.35,0.035],[30.282,"brass",71,0.35,0.035],[30.282,"brass",75,0.35,0.035],[30.282,"brass",78,0.35,0.035],[30.282,"tuba",35,0.8181818181818181,0.2],[30.736,"brass",59,0.4181818181818182,0.13],[30.736,"brass",71,0.4181818181818182,0.09],[31.191,"bd",0.6],[31.191,"cym",0.14],[31.191,"brass",52,2.2,0.06],[31.191,"brass",59,2.2,0.06],[31.191,"brass",64,2.2,0.06],[31.191,"brass",67,2.2,0.06],[31.191,"brass",71,2.2,0.06],[31.191,"brass",76,2.2,0.06],[31.191,"tuba",28,2.5,0.22],[31.191,"pad",[40,52,59,64,67],3.90909090909091,0.035,"sawtooth",0.02],[31.191,"drone",3.90909090909091,28,0.08],[35.115,"pad",[48,55,62,67],11,0.03,"sine",0.3],[38.915,"tuba",31,2.5,0.16],[38.915,"thump",0.35],[42.515,"hyoshigi",0.5],[47.115,"tuba",33,1.5,0.16],[47.115,"bd",0.3],[50.115,"tuba",33,1.5,0.16],[50.115,"bd",0.3],[53.615,"tuba",34,1.5,0.16],[53.615,"bd",0.3],[57.115,"tuba",34,1.5,0.16],[57.115,"bd",0.3],[61.615,"brass",60,1,0.08],[61.915,"brass",67,1.5,0.08],[66.115,"ping",72,0.02],[66.115,"whoosh",4.9,0.08],[66.651,"ping",72,0.0205],[66.927,"ping",73,0.021],[67.151,"ping",73,0.021500000000000002],[67.346,"ping",74,0.022],[67.523,"ping",75,0.0225],[67.685,"ping",75,0.023],[67.837,"ping",76,0.0235],[67.981,"ping",76,0.024],[68.118,"ping",77,0.0245],[68.248,"ping",78,0.025],[68.374,"ping",78,0.025500000000000002],[68.495,"ping",79,0.026000000000000002],[68.612,"ping",79,0.026500000000000003],[68.725,"ping",80,0.027],[68.836,"ping",81,0.0275],[68.943,"ping",81,0.028],[69.048,"ping",82,0.0285],[69.15,"ping",82,0.029],[69.25,"ping",83,0.0295],[69.348,"ping",84,0.03],[69.444,"ping",84,0.0305],[69.538,"ping",85,0.031],[69.631,"ping",85,0.0315],[69.722,"ping",86,0.032],[69.811,"ping",87,0.0325],[69.899,"ping",87,0.033],[69.986,"ping",88,0.0335],[70.071,"ping",88,0.034],[70.156,"ping",89,0.0345],[70.239,"ping",90,0.035],[70.32,"ping",90,0.035500000000000004],[70.401,"ping",91,0.036000000000000004],[70.481,"ping",91,0.036500000000000005],[70.56,"ping",92,0.037000000000000005],[70.638,"ping",93,0.037500000000000006],[70.715,"ping",93,0.038000000000000006],[70.791,"ping",94,0.038500000000000006],[70.867,"ping",94,0.039],[70.942,"ping",95,0.0395],[71.015,"sting",0.14],[71.015,"whoosh",1.5,0.14,false],[74.115,"hyoshigi",0.5],[74.115,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[77.115,"hyoshigi",0.5],[77.115,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[79.615,"rumble",3.5,0.2],[84.115,"thump",0.45],[84.115,"bd",0.3],[84.395,"thump",0.45],[84.395,"bd",0.3],[84.675,"thump",0.45],[84.675,"bd",0.3],[84.955,"thump",0.45],[84.955,"bd",0.3],[85.235,"thump",0.45],[85.235,"bd",0.3],[85.515,"thump",0.45],[85.515,"bd",0.3],[85.795,"thump",0.45],[85.795,"bd",0.3],[86.075,"thump",0.45],[86.075,"bd",0.3],[86.355,"thump",0.45],[86.355,"bd",0.3],[88.615,"hyoshigi",0.5],[88.615,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[92.615,"whoosh",2,0.1],[94.115,"rumble",7,0.18],[94.615,"tick",0.07],[94.765,"tick",0.07],[94.913,"tick",0.07],[95.058,"tick",0.07],[95.201,"tick",0.07],[95.341,"tick",0.07],[95.479,"tick",0.07],[95.614,"tick",0.07],[95.748,"tick",0.07],[95.879,"tick",0.07],[96.008,"tick",0.07],[96.135,"tick",0.07],[96.259,"tick",0.07],[96.382,"tick",0.07],[96.502,"tick",0.07],[96.621,"tick",0.07],[96.738,"tick",0.07],[96.852,"tick",0.07],[96.965,"tick",0.07],[97.076,"tick",0.07],[97.185,"tick",0.07],[97.292,"tick",0.07],[97.397,"tick",0.07],[97.501,"tick",0.07],[97.603,"tick",0.07],[97.703,"tick",0.07],[97.802,"tick",0.07],[97.898,"tick",0.07],[97.994,"tick",0.07],[98.087,"tick",0.07],[98.18,"tick",0.07],[98.27,"tick",0.07],[98.359,"tick",0.07],[98.447,"tick",0.07],[98.533,"tick",0.07],[98.618,"tick",0.07],[98.701,"tick",0.07],[98.783,"tick",0.07],[98.863,"tick",0.07],[98.943,"tick",0.07],[99.021,"tick",0.07],[99.097,"tick",0.07],[99.172,"tick",0.07],[99.246,"tick",0.07],[99.319,"tick",0.07],[99.391,"tick",0.07],[99.461,"tick",0.07],[99.531,"tick",0.07],[99.599,"tick",0.07],[99.666,"tick",0.07],[99.731,"tick",0.07],[99.796,"tick",0.07],[99.86,"tick",0.07],[99.922,"tick",0.07],[99.984,"tick",0.07],[100.044,"tick",0.07],[100.104,"tick",0.07],[100.162,"tick",0.07],[100.22,"tick",0.07],[100.277,"tick",0.07],[100.332,"tick",0.07],[100.387,"tick",0.07],[100.441,"tick",0.07],[100.494,"tick",0.07],[100.546,"tick",0.07],[100.597,"tick",0.07],[101.115,"hyoshigi",0.5],[101.115,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[106.615,"hyoshigi",0.5],[106.615,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[110.115,"hyoshigi",0.5],[110.115,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[113.615,"hyoshigi",0.5],[113.615,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[115.115,"glock",79,0.04],[115.415,"glock",84,0.04],[117.115,"hyoshigi",0.5],[117.115,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[119.115,"hyoshigi",0.5],[119.115,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[121.615,"hyoshigi",0.5],[121.615,"pad",[50,57,62],1.6,0.04,"sawtooth",0.05],[125.115,"pad",[45,52,59,64],7,0.03,"sine",0.4],[129.015,"crackle",0.5,0.1],[129.515,"whoosh",0.8,0.1],[130.315,"thump",0.5],[130.315,"stasis",0.05],[132.615,"drone",14,26,0.1],[132.615,"ping",80,0.025],[133.864,"ping",80,0.025],[134.643,"ping",81,0.025],[134.715,"brass",67,0.6,0.06],[135.309,"ping",81,0.025],[135.315,"brass",72,1,0.06],[135.91,"ping",82,0.025],[136.467,"ping",82,0.025],[136.991,"ping",83,0.025],[137.49,"ping",83,0.025],[137.705,"thump",0.3],[137.705,"whoosh",0.6,0.08],[137.967,"ping",84,0.025],[138.427,"ping",84,0.025],[138.655,"thump",0.3],[138.655,"whoosh",0.6,0.08],[138.872,"ping",85,0.025],[139.304,"ping",85,0.025],[139.415,"thump",0.3],[139.415,"whoosh",0.6,0.08],[139.724,"ping",86,0.025],[140.115,"whoosh",3.5,0.1],[140.134,"ping",86,0.025],[140.534,"ping",87,0.025],[140.926,"ping",88,0.025],[141.31,"ping",88,0.025],[141.687,"ping",89,0.025],[142.057,"ping",89,0.025],[142.421,"ping",90,0.025],[142.78,"ping",90,0.025],[143.133,"ping",91,0.025],[143.481,"ping",91,0.025],[143.824,"ping",92,0.025],[144.163,"ping",92,0.025],[145.032,"tick",0.09],[145.115,"glock",72,0.08],[145.115,"pad",[60,64,67],5,0.04],[145.615,"glock",76,0.08],[145.865,"tick",0.09],[146.115,"glock",79,0.08],[146.615,"glock",76,0.08],[146.699,"tick",0.09],[147.115,"glock",74,0.08],[147.532,"tick",0.09],[147.615,"glock",77,0.08],[148.115,"glock",81,0.08],[148.365,"tick",0.09],[148.615,"glock",77,0.08],[149.115,"glock",72,0.08],[149.199,"tick",0.09],[149.615,"glock",76,0.08],[150.032,"tick",0.09],[150.115,"glock",79,0.08],[150.115,"pad",[62,65,69],5.5,0.04],[150.615,"glock",76,0.08],[150.865,"tick",0.09],[151.115,"glock",74,0.08],[151.615,"glock",77,0.08],[151.699,"tick",0.09],[152.115,"glock",81,0.08],[152.532,"tick",0.09],[152.615,"glock",77,0.08],[153.115,"glock",72,0.08],[153.365,"tick",0.09],[153.615,"glock",76,0.08],[154.115,"glock",79,0.08],[154.199,"tick",0.09],[154.615,"glock",76,0.08],[155.032,"tick",0.09],[156.715,"whoosh",0.4,0.08],[157.115,"whoosh",1.6,0.08],[158.515,"sting",0.1],[159.015,"whoosh",2,0.05,false],[160.115,"whoosh",5,0.1],[160.115,"choir",[67],1.656338028169014,0.0025000000000000005],[160.115,"pad",[55,60,63],1.6901408450704225,0.0015,"triangle",0.15],[160.115,"tuba",48,1.6056338028169013,0.006],[160.615,"snare",0.07],[160.705,"snare",0.07],[160.795,"snare",0.07],[160.885,"snare",0.07],[160.975,"snare",0.07],[161.065,"snare",0.07],[161.155,"snare",0.07],[161.245,"snare",0.07],[161.335,"snare",0.07],[161.425,"snare",0.07],[161.515,"snare",0.07],[161.605,"snare",0.07],[161.695,"snare",0.07],[161.785,"snare",0.07],[161.805,"choir",[67],0.4140845070422535,0.009389671361502344],[161.805,"pad",[55,58,63],0.8450704225352113,0.005633802816901406,"triangle",0.15],[161.805,"tuba",46,0.8028169014084506,0.022535211267605625],[161.875,"snare",0.07],[161.965,"snare",0.07],[162.055,"snare",0.07],[162.145,"snare",0.07],[162.228,"choir",[70],0.4140845070422535,0.011737089201877934],[162.235,"snare",0.07],[162.325,"snare",0.07],[162.415,"snare",0.07],[162.505,"snare",0.07],[162.595,"snare",0.07],[162.65,"choir",[72],0.828169014084507,0.014084507042253523],[162.65,"pad",[56,60,63],1.6901408450704225,0.00845070422535211,"triangle",0.15],[162.65,"tuba",44,1.6056338028169013,0.03380281690140844],[162.685,"snare",0.07],[162.775,"snare",0.07],[162.865,"snare",0.07],[162.955,"snare",0.07],[163.045,"snare",0.07],[163.135,"snare",0.07],[163.225,"snare",0.07],[163.315,"snare",0.07],[163.405,"snare",0.07],[163.495,"snare",0.07],[163.495,"choir",[72],0.4140845070422535,0.018779342723004695],[163.585,"snare",0.07],[163.675,"snare",0.07],[163.765,"snare",0.07],[163.855,"snare",0.07],[163.918,"choir",[75],0.4140845070422535,0.021126760563380285],[163.945,"snare",0.07],[164.035,"snare",0.07],[164.115,"hyoshigi",0.6],[164.115,"rumble",5,0.2],[164.125,"snare",0.07],[164.215,"snare",0.07],[164.305,"snare",0.07],[164.34,"choir",[74],0.6211267605633803,0.023474178403755867],[164.34,"pad",[58,62,65],0.8450704225352113,0.01408450704225352,"triangle",0.15],[164.34,"tuba",46,0.8028169014084506,0.05633802816901408],[164.395,"snare",0.07],[164.485,"snare",0.07],[164.575,"snare",0.07],[164.665,"snare",0.07],[164.755,"snare",0.07],[164.845,"snare",0.07],[164.935,"snare",0.07],[164.974,"choir",[70],0.20704225352112676,0.026995305164319246],[165.025,"snare",0.07],[165.115,"snare",0.07],[165.185,"choir",[75],0.4140845070422535,0.028169014084507032],[165.185,"pad",[55,58,63],1.6901408450704225,0.016901408450704227,"triangle",0.15],[165.185,"tuba",43,1.6056338028169013,0.06760563380281691],[165.205,"snare",0.07],[165.295,"snare",0.07],[165.385,"snare",0.07],[165.475,"snare",0.07],[165.565,"snare",0.07],[165.608,"choir",[77],0.4140845070422535,0.030516431924882625],[165.655,"snare",0.07],[165.745,"snare",0.07],[165.835,"snare",0.07],[165.925,"snare",0.07],[166.015,"snare",0.07],[166.03,"choir",[79],0.828169014084507,0.03286384976525821],[166.105,"snare",0.07],[166.195,"snare",0.07],[166.285,"snare",0.07],[166.375,"snare",0.07],[166.465,"snare",0.07],[166.555,"snare",0.07],[166.615,"hyoshigi",0.6],[166.645,"snare",0.07],[166.735,"snare",0.07],[166.825,"snare",0.07],[166.876,"choir",[79],0.828169014084507,0.03755868544600939],[166.876,"brass",79,0.8028169014084506,0.07511737089201878],[166.876,"pad",[55,58,63],0.8450704225352113,0.02253521126760563,"triangle",0.15],[166.876,"tuba",39,0.8028169014084506,0.09014084507042253],[166.915,"snare",0.07],[167.005,"snare",0.07],[167.095,"snare",0.07],[167.185,"snare",0.07],[167.275,"snare",0.07],[167.365,"snare",0.07],[167.455,"snare",0.07],[167.545,"snare",0.07],[167.635,"snare",0.07],[167.721,"choir",[79],0.4140845070422535,0.04225352112676057],[167.721,"brass",79,0.4014084507042253,0.08450704225352114],[167.721,"pad",[56,60,63],1.6901408450704225,0.02535211267605634,"triangle",0.15],[167.721,"tuba",44,1.6056338028169013,0.10140845070422536],[167.725,"snare",0.07],[167.815,"snare",0.07],[167.905,"snare",0.07],[167.995,"snare",0.07],[168.085,"snare",0.07],[168.143,"choir",[77],0.4140845070422535,0.044600938967136156],[168.143,"brass",77,0.4014084507042253,0.08920187793427231],[168.175,"snare",0.07],[168.265,"snare",0.07],[168.355,"snare",0.07],[168.445,"snare",0.07],[168.535,"snare",0.07],[168.566,"choir",[75],0.828169014084507,0.04694835680751175],[168.566,"brass",75,0.8028169014084506,0.0938967136150235],[168.625,"snare",0.07],[168.715,"snare",0.07],[168.805,"snare",0.07],[168.895,"snare",0.07],[168.985,"snare",0.07],[169.075,"snare",0.07],[169.315,"crash",0.55],[169.315,"cym",0.15],[169.411,"choir",[77],0.828169014084507,0.05],[169.411,"brass",77,0.8028169014084506,0.1],[169.411,"pad",[56,60,65],0.8450704225352113,0.03,"triangle",0.15],[169.411,"tuba",48,0.8028169014084506,0.12],[170.256,"choir",[75],1.656338028169014,0.05],[170.256,"brass",75,1.6056338028169013,0.1],[170.256,"pad",[55,58,63],2.535211267605634,0.03,"triangle",0.15],[170.256,"tuba",43,2.408450704225352,0.12],[171.946,"choir",[82],0.4140845070422535,0.05],[171.946,"brass",82,0.4014084507042253,0.1],[172.369,"choir",[79],0.4140845070422535,0.05],[172.369,"brass",79,0.4014084507042253,0.1],[172.791,"choir",[77],0.828169014084507,0.05],[172.791,"brass",77,0.8028169014084506,0.1],[172.791,"pad",[58,62,65],1.6901408450704225,0.03,"triangle",0.15],[172.791,"tuba",46,1.6056338028169013,0.12],[173.636,"choir",[77],0.828169014084507,0.05],[173.636,"brass",77,0.8028169014084506,0.1],[173.636,"pad",[51,58,63,67],7.47887323943662,0.025,"sine",0.05],[174.481,"choir",[75],0.4140845070422535,0.05],[174.481,"brass",75,0.4014084507042253,0.1],[174.481,"pad",[55,60,63],0.8450704225352113,0.03,"triangle",0.15],[174.481,"tuba",48,0.8028169014084506,0.12],[174.904,"choir",[79],0.4140845070422535,0.04668095693654615],[174.904,"brass",79,0.4014084507042253,0.0933619138730923],[175.326,"choir",[77],0.828169014084507,0.04159760958043038],[175.326,"brass",77,0.8028169014084506,0.08319521916086076],[175.326,"pad",[58,62,68],1.6901408450704225,0.0249585657482582,"triangle",0.15],[175.326,"tuba",46,1.6056338028169013,0.0998342629930328],[176.171,"choir",[70],0.828169014084507,0.03203704917412329],[177.016,"choir",[82],0.4140845070422535,0.023347469631108085],[177.016,"pad",[55,58,63],0.8450704225352113,0.014008481778664832,"triangle",0.15],[177.016,"tuba",43,0.8028169014084506,0.05603392711465933],[177.439,"choir",[79],0.4140845070422535,0.01935857038196645],[178.715,"whoosh",2.5,0.05,false]];
  const warm = (img) => { IMG = img || IMG; if (!ready()) return; setup(); crawlTex(self.lang); darkened("ham_d", im("jup_hamaguri"), 0.6); };
  return Object.assign(self, { draw, warm, LEN, START, SUBS, CUES, DUR: CR.DUR });
})();

// テレビの番組としてのまとめ(深宇宙艦隊の SDS と同じ形): 字幕、ブラウン管、音の表。suzuki_tv.js の S_TV が使う
const JUP = (() => {
  const W = 480, H = 288, SHOW = JUP_SHOW;
  // 新しい字幕のロシア語とラテン語(D913)。前からある字幕は suzuki_tv.js の STV_SUBS_RU、STV_SUBS_LA を引く
  const NEW = {
    "「テラワットとな。笑止、なんと貧弱な出力にござるか。」": ["«Тераватт, говоришь? Смешно. Сколь же жалка сия мощь!»", "«Terawatt, ais? Ridiculum. Quam exigua haec vis est!»"],
    "「別次元へ受け流し候。造作もなし。」": ["«Отвожу в иное измерение. Пустое дело.»", "«In aliam dimensionem deflecto. Nullius negotii.»"],
    "「秒速十キロ……あくびが出るわ。」": ["«Десять километров в секунду… Аж зевота берёт.»", "«Decem chiliometra in secundo… Oscitationem movet.»"],
    "「……飽和攻撃か?」": ["«…Атака на насыщение?»", "«…Impetus saturationis?»"],
    "「狙いも定めぬ、でたらめな弾道。」": ["«Даже не целятся. Беспорядочные траектории.»", "«Ne collimant quidem. Cursus temerarii.»"],
    "「勝ち目を失うた劣等種族の、悪あがきに候。」": ["«Се лишь агония низшей расы, утратившей всякую надежду.»", "«Haec est vana luctatio generis inferioris, spe victoriae amissa.»"],
    "「お歴々へご注進を……いや、卜占の最中。」": ["«Доложить господам… нет, они заняты гаданием.»", "«Nobilibus nuntiem… immo, auguriis occupati sunt.»"],
    "「口をはさむは憚られ候。」": ["«Прерывать их не смею.»", "«Interpellare non audeo.»"],
    "「粗雑な慣性制御。遠心力で、もはや戦えまい。」": ["«Грубое управление инерцией. Центробежная сила — им уже не сражаться.»", "«Rudis inertiae moderatio. Vi centrifuga iam pugnare non possunt.»"],
    "「位相を中立に。お歴々のご判断を待つでござる。」": ["«Фаза — нейтраль. Буду ждать решения господ.»", "«Phasis ad neutrum. Iudicium nobilium exspectabo.»"],
    "露払いの砲弾を、防御スクリーンが迎撃": ["Защитный экран перехватывает снаряд, идущий впереди", "Scutum defensionis glandem praecursoriam intercipit"],
    "その背後から、戦闘機の一群が腹の下から駆け上がる": ["А за ним из-под брюха взмывает стая истребителей", "Post eam grex navicularum pugnatoriarum sub ventre sursum ruit"],
    "「背後に戦闘機とな!?」": ["«Истребители — позади!?»", "«Naviculae pugnatoriae a tergo!?»"],
    "「無念……止められぬ。」": ["«Увы… не остановить.»", "«Heu… sisti non possunt.»"],
    "工作船": ["Корабль-мастерская", "Navis fabrilis"],
  };
  let OLD = null;
  const subText = (s, lang) => {
    if (lang !== "ru" && lang !== "la") return window.bogiLang ? window.bogiLang.tr(s) : s; // 英語版は i18n.js で訳す
    if (NEW[s]) return NEW[s][lang === "ru" ? 0 : 1];
    if (!OLD && typeof STV_SUBS !== "undefined") { OLD = {}; STV_SUBS.forEach(([, , j], i) => (OLD[j] = [STV_SUBS_RU[i], STV_SUBS_LA[i]])); }
    return OLD && OLD[s] ? OLD[s][lang === "ru" ? 0 : 1] : s;
  };
  const wrap = (s, max) => {
    const sp = s.indexOf(" ") >= 0, out = [""];
    for (const w of sp ? s.split(" ") : Array.from(s)) {
      const cur = out[out.length - 1], nx = cur ? cur + (sp ? " " : "") + w : w;
      if (window.bogiPix.width(nx) > max && cur) out.push(w); else out[out.length - 1] = nx;
    }
    return out;
  };
  // 字幕は下の黒い帯に。独白(防御スクリーンの声)は水色
  const sub = (ctx, s, mono) => {
    if (!window.bogiPix || !s) return;
    let lines = wrap(s, 456);
    if (lines.length > 1 && !/ /.test(s)) { // 日本語は句読点で分ける
      const cut = [...s.matchAll(/[。、…]/g)].map((m) => m.index + 1).filter((i) => i < s.length - 1 && window.bogiPix.width(s.slice(0, i)) <= 456 && window.bogiPix.width(s.slice(i)) <= 456);
      if (cut.length) { const i = cut.sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0]; lines = [s.slice(0, i), s.slice(i)]; }
    }
    const LH = 17, top = Math.round(Math.min(H - 22 - (lines.length * LH - 3) / 2, H - 6 - lines.length * LH));
    if (top - 6 < H - 44) { ctx.fillStyle = "#000"; ctx.fillRect(0, top - 6, W, H); }
    lines.forEach((l, i) => window.bogiPix.text(ctx, l, Math.round((W - window.bogiPix.width(l)) / 2), top + i * LH, 1, mono ? "#bee8ff" : "#f0ead8"));
  };
  const noise = (ctx, a, seed) => {
    let s = seed * 7919 + 1;
    for (let i = 0; i < 260 * a; i++) {
      s = (s * 1664525 + 1013904223) >>> 0; const x = s % W; s = (s * 1664525 + 1013904223) >>> 0; const y = s % H;
      ctx.fillStyle = (s >> 8) & 1 ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.7)"; ctx.fillRect(x, y, 3, 1);
    }
  };
  const self = { lang: "ja" };
  const END = SHOW.LEN + 0.5;
  const draw = (ctx, ox, oy, t, img) => {
    // 前口上の言葉: 字幕の言葉に合わせる(日本語を選んで英語版なら英語)
    SHOW.lang = self.lang === "ru" || self.lang === "la" ? self.lang : window.bogiLang && window.bogiLang.get && window.bogiLang.get() === "en" ? "en" : "ja";
    ctx.save(); ctx.translate(ox, oy); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    if (t > 2 && t < SHOW.DUR) SHOW.warm(img); // 舞台の下ごしらえを、前口上のうちに
    SHOW.draw(ctx, Math.min(t, SHOW.LEN - 0.01), img);
    const sb = SHOW.SUBS.find(([a, b]) => t >= a && t < b);
    if (sb) sub(ctx, subText(sb[2], self.lang), sb[3]);
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, "rgba(0, 0, 0, 0)"); g.addColorStop(1, "rgba(0, 0, 0, 0.6)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (t < 0.8) noise(ctx, 1 - t / 0.8, Math.floor(t * 20));
    ctx.restore();
  };
  const SFX = SHOW.CUES.map(([t, ...a]) => [t, "sds2", ...a]);
  return Object.assign(self, { draw, END, SFX, warm: SHOW.warm });
})();
