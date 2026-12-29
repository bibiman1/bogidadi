// 断片: 荒川の鈴木商店。テレビの番組「深宇宙艦隊」の本編(人形劇の舞台、todo 406、D922〜D930)。
// 試しは docs/record/2026-12-03/sds_stage/(full.py と scene*.py)と sds_rig/(rig.py、puppets.py)。それを書き写した。
// 舞台と小道具は外注(PixelLab)の絵 sds_*.png、人形・波・光・群れ・幕はコードで描く(D926)。カメラは 3 台(引き、寄り、あおり)。
// 字幕と頭のフレーバーは suzuki_tv2.js(SDS)が描く。ここは絵と、音の表(CUES)だけ。suzuki_tv2.js より前に読む。
const SDS_SHOW = (() => {
  const W = 480, H = 288, TOP = 24, BOT = 44;
  let IMG = () => null; // 絵を名前で引く(drawGround の img)
  const im = (k) => IMG(k);

  // ---- 小さな道具 ----
  const LCG = (seed) => {
    let s = seed >>> 0 || 1;
    const r = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
    r.uniform = (a, b) => a + r() * (b - a);
    r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
    r.choice = (arr) => arr[Math.floor(r() * arr.length)];
    return r;
  };
  const cl = (k) => Math.max(0, Math.min(1, k));
  const ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
  const C = (c, a) => (a === undefined ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a))})`);
  const shade = (c, k) => c.map((v) => Math.max(0, Math.min(255, Math.floor(v * k))));
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const fillAll = (ctx, col, a) => { ctx.fillStyle = C(col, a); ctx.fillRect(0, 0, W, H); };
  const line = (ctx, x0, y0, x1, y1, col, w = 1) => { ctx.strokeStyle = typeof col === "string" ? col : C(col); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  const ell = (ctx, x0, y0, x1, y1, fill, outline, w = 1) => {
    const rx = Math.abs(x1 - x0) / 2, ry = Math.abs(y1 - y0) / 2;
    if (rx <= 0 || ry <= 0) return;
    ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, (y0 + y1) / 2, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = typeof fill === "string" ? fill : C(fill); ctx.fill(); }
    if (outline) { ctx.strokeStyle = typeof outline === "string" ? outline : C(outline); ctx.lineWidth = w; ctx.stroke(); }
  };
  const polyPath = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  // 絵を置く。縮めるときはなめらかに(試しの BOX)、拡げるときはドットのまま(NEAREST)
  const put = (ctx, img, x, y, w, h) => {
    if (!img) return;
    w = w ?? img.width; h = h ?? img.height;
    const sm = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = w < img.width;
    ctx.drawImage(img, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    ctx.imageSmoothingEnabled = sm;
  };
  // 光(ぼかした丸の代わりに、放射のグラデーション。Safari は ctx.filter のぼかしが効かない)
  const radial = (ctx, cx, cy, rx, ry, col, stops) => {
    if (rx <= 0 || ry <= 0) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    for (const [p, a] of stops) g.addColorStop(p, C(col, a));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
  // 試しの glow(): 半径の段ごとの光の輪。輪は下の輪を置きかえる(足し合わない)ので、真ん中が a、ふちが a/10。なめらかなグラデーションにする
  const GOLD = [255, 226, 160];
  const glow = (ctx, cx, cy, r, a, col = GOLD) => {
    const st = [[0, a / 255]];
    for (let k = 1; k <= 10; k++) st.push([(k - 0.5) / 10, (a * (11 - k)) / 10 / 255]);
    st.push([1, 0]);
    radial(ctx, cx, cy, r * 1.08, r * 1.08, col, st);
  };
  // 画面ごと、ある色へ寄せる(試しの Image.blend)
  const fade = (ctx, col, a) => { if (a > 0) fillAll(ctx, col, Math.min(1, a)); };

  // ---- 読みこんだときに一度だけ作る絵(ぼかした背景、暗い帆、ステーブルの逆光) ----
  const cache = new Map();
  const once = (key, f) => { if (!cache.has(key)) cache.set(key, f()); return cache.get(key); };
  // 1 つの面(Float32Array)を、箱のぼかしを 3 回かけてガウスのぼかしに近づける
  const blur1 = (a, w, h, r) => {
    if (r < 1) return a;
    const tmp = new Float32Array(a.length);
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < h; y++) {
        let s = 0; const o = y * w;
        for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))];
        for (let x = 0; x < w; x++) {
          tmp[o + x] = s / (2 * r + 1);
          s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)];
        }
      }
      for (let x = 0; x < w; x++) {
        let s = 0;
        for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
        for (let y = 0; y < h; y++) {
          a[y * w + x] = s / (2 * r + 1);
          s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
        }
      }
    }
    return a;
  };
  // 寄りのカメラのうしろの舞台: 箱を切り出して拡げ、ぼかして暗くする(粗いドットを見せない)
  const blurbg = (name, box, k) => once(`bg|${name}|${box}|${k}`, () => {
    const c = mk(W, H), x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingEnabled = true;
    x.drawImage(im(name), box[0], box[1], box[2] - box[0], box[3] - box[1], 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H), p = d.data, n = W * H;
    for (let ch = 0; ch < 3; ch++) {
      const a = new Float32Array(n);
      for (let i = 0; i < n; i++) a[i] = p[i * 4 + ch];
      blur1(a, W, H, 2);
      for (let i = 0; i < n; i++) p[i * 4 + ch] = a[i] * k;
    }
    x.putImageData(d, 0, 0);
    return c;
  });
  // 絵を暗くした写し(灯る前の帆など)
  const dimmed = (name, w, h, k) => once(`dim|${name}|${w}|${h}|${k}`, () => {
    const c = mk(w, h), x = c.getContext("2d");
    put(x, im(name), 0, 0, w, h);
    x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgba(0,0,0,${1 - k})`; x.fillRect(0, 0, w, h);
    return c;
  });
  // 影絵の幕を夜の色へ落とした絵(試しの screen_layer)
  const SCR = [126, 44, 354, 194];
  const screenLayer = (night) => once(`scr|${night}`, () => {
    const c = mk(SCR[2] - SCR[0], SCR[3] - SCR[1]), x = c.getContext("2d");
    x.drawImage(im("sds_shadow"), SCR[0], SCR[1], c.width, c.height, 0, 0, c.width, c.height);
    x.globalCompositeOperation = "multiply";
    x.fillStyle = C([255 - 175 * night, 255 - 165 * night, 255 - 90 * night]); x.fillRect(0, 0, c.width, c.height);
    return c;
  });
  // ---- 人形(試しの sds_rig/rig.py、puppets.py)。部品を関節で回し、彫った木の平らな面で塗り分ける ----
  const WOOD = [[222, 176, 118], [184, 132, 80], [132, 88, 50], [94, 60, 34]];
  const NAVY = [[60, 82, 150], [38, 54, 108], [22, 32, 70]];
  const GOLDS = [[244, 206, 110], [196, 150, 56]];
  const WHITE = [[240, 240, 232], [196, 198, 200]];
  const SHOE = [[70, 70, 80], [28, 28, 36]];
  const GREY = [[214, 214, 220], [150, 150, 160]];
  const cols = (c) => [c, shade(c, 0.72), shade(c, 0.5)];
  class Pen {
    constructor(ctx, ox, oy, s) { this.c = ctx; this.ox = ox; this.oy = oy; this.s = s; }
    P(p) { return [this.ox + p[0] * this.s, this.oy + p[1] * this.s]; }
    poly(pts, fill, outline) {
      polyPath(this.c, pts.map((p) => this.P(p)));
      if (fill) { this.c.fillStyle = C(fill); this.c.fill(); }
      if (outline) { this.c.strokeStyle = C(outline); this.c.lineWidth = 1; this.c.stroke(); }
    }
    line(a, b, fill, w = 1) { const p = this.P(a), q = this.P(b); line(this.c, p[0], p[1], q[0], q[1], fill, w); }
    dot(p, r, fill, outline) {
      const [x, y] = this.P(p), rr = Math.max(1, Math.round(r * this.s));
      ell(this.c, x - rr, y - rr, x + rr, y + rr, fill && C(fill), outline && C(outline));
    }
  }
  // 関節 a から角度 ang(0 = 真下、正 = 右回り)へ長さ L の部品。左半分を明るく(光は左上から)
  const seg = (pen, a, ang, L, w0, w1, cs, outline) => {
    const d = [-Math.sin(ang), Math.cos(ang)], n = [Math.cos(ang), Math.sin(ang)];
    const b = [a[0] + d[0] * L, a[1] + d[1] * L];
    const p1 = [a[0] - (n[0] * w0) / 2, a[1] - (n[1] * w0) / 2], p2 = [a[0] + (n[0] * w0) / 2, a[1] + (n[1] * w0) / 2];
    const p3 = [b[0] + (n[0] * w1) / 2, b[1] + (n[1] * w1) / 2], p4 = [b[0] - (n[0] * w1) / 2, b[1] - (n[1] * w1) / 2];
    pen.poly([p1, p2, p3, p4], cs[1], outline);
    pen.poly([p1, a, b, p4], cs[0]);
    return b;
  };
  // 彫った木の頭。R は顔の半幅。look = 1 で見上げる。hat = [種類, 色]
  const head = (pen, hc, R, look = 0, hat = null, hair = null, beard = null, tilt = 0) => {
    const hx = hc[0] + tilt * 2, hy = hc[1], w = R, h = R * 1.1, up = look * R * 0.35;
    pen.poly([[hx - w, hy - h], [hx + w, hy - h], [hx + w * 1.05, hy + h * 0.15], [hx + w * 0.6, hy + h], [hx - w * 0.6, hy + h], [hx - w * 1.05, hy + h * 0.15]], WOOD[2], WOOD[3]);
    pen.poly([[hx - w, hy - h], [hx, hy - h], [hx, hy + h], [hx - w * 0.6, hy + h], [hx - w * 1.05, hy + h * 0.15]], WOOD[1]);
    pen.poly([[hx - w * 0.9, hy - h * 0.7], [hx - 0.1 * w, hy - h * 0.7], [hx - 0.1 * w, hy + h * 0.15 - up], [hx - w * 0.95, hy + h * 0.15 - up]], WOOD[0]);
    if (look > 0.3) pen.poly([[hx - w * 0.6, hy + h], [hx + w * 0.6, hy + h], [hx + w * 0.4, hy + h * 1.15], [hx - w * 0.4, hy + h * 1.15]], WOOD[0]);
    const ey = hy - h * 0.2 - up;
    pen.line([hx - w * 0.65, ey], [hx - w * 0.25, ey], [40, 24, 14]); pen.line([hx + w * 0.3, ey], [hx + w * 0.7, ey], [40, 24, 14]);
    pen.poly([[hx - 0.1 * w, ey + 0.5], [hx + 0.18 * w, ey + 0.5], [hx + 0.3 * w, ey + h * 0.4], [hx - 0.1 * w, ey + h * 0.4]], WOOD[2]);
    const my = ey + h * 0.62;
    if (beard === "moustache") {
      pen.poly([[hx, my - 0.6], [hx - w * 0.8, my], [hx - w * 0.85, my + h * 0.25], [hx - w * 0.25, my + h * 0.1]], GREY[1]);
      pen.poly([[hx + 0.1 * w, my - 0.6], [hx + w * 0.9, my], [hx + w * 0.95, my + h * 0.25], [hx + w * 0.35, my + h * 0.1]], GREY[1]);
    }
    pen.line([hx - w * 0.25, my + h * 0.28], [hx + w * 0.35, my + h * 0.28], WOOD[3]);
    if (hair) {
      pen.poly([[hx - w * 1.1, hy - h * 0.9], [hx - w * 0.85, hy - h * 0.9], [hx - w * 0.85, hy + h * 0.1], [hx - w * 1.12, hy]], hair);
      pen.poly([[hx + w * 1.1, hy - h * 0.9], [hx + w * 0.85, hy - h * 0.9], [hx + w * 0.85, hy + h * 0.1], [hx + w * 1.12, hy]], shade(hair, 0.75));
    }
    if (hat) {
      const [kind, col] = hat;
      if (kind === "cap") {
        pen.poly([[hx - w * 1.25, hy - h * 0.95], [hx + w * 1.25, hy - h * 0.95], [hx + w * 1.4, hy - h * 1.5], [hx + w, hy - h * 1.9], [hx - w, hy - h * 1.9], [hx - w * 1.4, hy - h * 1.5]], WHITE[0], WHITE[1]);
        pen.poly([[hx - w * 1.25, hy - h * 1.05], [hx + w * 1.25, hy - h * 1.05], [hx + w * 1.25, hy - h * 0.85], [hx - w * 1.25, hy - h * 0.85]], NAVY[2]);
        pen.poly([[hx - w * 1.05, hy - h * 0.85], [hx + w * 1.05, hy - h * 0.85], [hx + w * 0.75, hy - h * 0.5], [hx - w * 0.75, hy - h * 0.5]], [16, 18, 30]);
        pen.dot([hx, hy - h * 1.3], w * 0.18, GOLDS[0]);
      } else if (kind === "knit") {
        pen.poly([[hx - w * 1.15, hy - h * 0.55], [hx + w * 1.15, hy - h * 0.55], [hx + w * 0.95, hy - h * 1.6], [hx - w * 0.95, hy - h * 1.6]], col, shade(col, 0.5));
        pen.poly([[hx - w * 1.15, hy - h * 0.55], [hx, hy - h * 0.55], [hx, hy - h * 1.6], [hx - w * 0.95, hy - h * 1.6]], shade(col, 1.15));
        pen.poly([[hx - w * 1.2, hy - h * 0.75], [hx + w * 1.2, hy - h * 0.75], [hx + w * 1.2, hy - h * 0.45], [hx - w * 1.2, hy - h * 0.45]], shade(col, 0.75));
        pen.dot([hx, hy - h * 1.75], w * 0.35, shade(col, 1.2), shade(col, 0.6));
      } else if (kind === "hood") {
        pen.poly([[hx - w * 1.35, hy + h * 0.4], [hx - w * 1.25, hy - h * 1.2], [hx, hy - h * 1.6], [hx + w * 1.25, hy - h * 1.2], [hx + w * 1.35, hy + h * 0.4], [hx + w * 1.05, hy + h * 0.2], [hx + w, hy - h * 0.85], [hx - w, hy - h * 0.85], [hx - w * 1.05, hy + h * 0.2]], col, shade(col, 0.5));
      }
    }
    return [hx, hat ? hy - h * 1.9 : hy - h];
  };
  const body = (pen, t, s) => {
    const ph = s.ph || 0;
    const bob = Math.sin(t * 4.2 + ph) * 0.7, sway = Math.sin(t * 1.3 + ph) * 0.04;
    const pel = [0, bob], out = shade(s.coat, 0.4);
    const step = s.march ? Math.sin(t * Math.PI * 2.1 + ph) : 0;
    for (const side of [1, -1]) {
      const hip = [side * s.hipw, pel[1] + 2], lift = Math.max(0, side * step);
      const k = seg(pen, hip, -side * 0.06 + sway, s.th - 0.4 * s.th * lift, s.legw, s.legw * 0.9, cols(s.legs), shade(s.legs, 0.4));
      pen.dot(k, s.legw * 0.27, shade(s.legs, 0.45));
      const f = seg(pen, k, side * 0.18 * lift + sway, s.sh, s.legw * 0.9, s.legw * 0.82, cols(s.legs), shade(s.legs, 0.4));
      pen.poly([[f[0] - 2.5, f[1] - 0.5], [f[0] + 2.5, f[1] - 0.5], [f[0] + 2.8 + side * 1.2, f[1] + 2.5], [f[0] - 2.8 + side * 1.2, f[1] + 2.5]], SHOE[1], [10, 10, 14]);
    }
    const sh = [pel[0], pel[1] - s.torso], sk = s.skirt ?? 9;
    pen.poly([[-s.waist, pel[1] + sk], [s.waist, pel[1] + sk], [sh[0] + s.shw, sh[1] + 1], [sh[0] - s.shw, sh[1] + 1]], shade(s.coat, 0.75), out);
    pen.poly([[-s.waist, pel[1] + sk], [0, pel[1] + sk], [0, sh[1] + 1], [sh[0] - s.shw, sh[1] + 1]], s.coat);
    if (s.trim) {
      for (let i = 0; i < 4; i++) { const y = sh[1] + 4 + i * 3.2; pen.line([-4, y], [4, y], GOLDS[i % 2]); }
      pen.poly([[-s.shw - 1, sh[1] + 0.5], [-s.shw + 3.5, sh[1] - 0.5], [-s.shw + 3.5, sh[1] + 2.5], [-s.shw - 1, sh[1] + 2.5]], GOLDS[1]);
      pen.poly([[s.shw + 1, sh[1] + 0.5], [s.shw - 3.5, sh[1] - 0.5], [s.shw - 3.5, sh[1] + 2.5], [s.shw + 1, sh[1] + 2.5]], GOLDS[1]);
    }
    if (s.scarf) {
      const sc = s.scarf;
      pen.poly([[-5, sh[1] - 0.5], [5, sh[1] - 0.5], [4, sh[1] + 3], [-4, sh[1] + 3]], sc);
      pen.poly([[2, sh[1] + 2], [5, sh[1] + 2], [5.5, sh[1] + 11], [2.5, sh[1] + 11]], shade(sc, 0.85));
    }
    if (s.back) s.back(pen, t, sh, pel);
    const hands = {}, pose = s.pose(t);
    for (const side of [-1, 1]) {
      const [ou, of] = pose[side];
      const s0 = [side * (s.shw - 0.5), sh[1] + 2], ua = -side * ou + sway, fa = -side * of + sway;
      const e = seg(pen, s0, ua, s.ua, s.armw, s.armw * 0.92, cols(s.coat), out);
      pen.dot(e, s.armw * 0.28, shade(s.coat, 0.45));
      const w = seg(pen, e, fa, s.fa, s.armw * 0.92, s.armw * 0.85, cols(s.coat), out);
      pen.dot(w, 1.0, WOOD[3]);
      const hd = seg(pen, w, fa, 4.2, 3.4, 3.0, WOOD, WOOD[3]);
      hands[side] = [w, hd, fa];
    }
    seg(pen, [0, sh[1]], Math.PI, 3, 3, 3, WOOD, WOOD[3]);
    const top = head(pen, [sway * 10, sh[1] - 1 - s.R * 1.1], s.R, s.look || 0, s.hat, s.hair, s.beard);
    if (s.prop) s.prop(pen, t, hands, sh);
    return [top, hands[-1][1], hands[1][1]];
  };
  // 動き(姿勢: 左右の腕の [上腕, 前腕] の開き)と持ち物
  const SPECS = {};
  const P_conduct = (t) => {
    const beat = (t * 2.1) % 1, up = (1 - beat) ** 2, ou = 0.2 + 2.2 * up;
    return { [-1]: [0.12 + Math.sin(t * 2.6) * 0.06, 0.15 + Math.sin(t * 3.1) * 0.1], 1: [ou, ou - 0.5 - 0.6 * (1 - up) + 0.25 * Math.sin(t * 9) * (1 - up)] };
  };
  const prop_baton = (pen, t, hands) => { const [w, hd, fa] = hands[1], a = fa - 0.5; pen.line(w, [hd[0] - Math.sin(a) * 13, hd[1] + Math.cos(a) * 13], WHITE[0]); };
  const P_trumpet = (t) => { const k = Math.sin(t * 4.2) * 0.06; return { [-1]: [0.15 + k, -2.75 + k], 1: [0.45 - k, -2.35 - k] }; };
  const prop_trumpet = (pen, t, hands, sh) => {
    const R = SPECS.trumpeter.R, mouth = [0.6, sh[1] - 1 - R * 1.1 + R * 0.75], bell = [mouth[0] + 15, mouth[1] - 6 + Math.sin(t * 4.2) * 1.2];
    pen.line(mouth, bell, GOLDS[1], 2);
    pen.line([mouth[0], mouth[1] - 0.6], [bell[0], bell[1] - 0.6], GOLDS[0], 1);
    pen.poly([[bell[0] - 1, bell[1] - 3], [bell[0] + 3, bell[1] - 5], [bell[0] + 4.5, bell[1] + 2], [bell[0] + 1, bell[1] + 1.5]], GOLDS[0], GOLDS[1]);
  };
  const P_drum = (t) => { const beat = (t * 2.1) % 1, up = (1 - beat) ** 3; return { [-1]: [0.5, -0.6], 1: [0.3 + 1.6 * up, -0.2 + 1.0 * up] }; };
  const back_drum = (pen, t, sh) => {
    const cx = 0, cy = sh[1] + 12;
    pen.dot([cx, cy], 9.5, [236, 228, 208], [150, 40, 40]); pen.dot([cx, cy], 8, [236, 228, 208]);
    pen.line([cx - 9.5, cy - 3], [cx + 9.5, cy - 3], [170, 40, 40]); pen.line([cx - 9.5, cy + 3], [cx + 9.5, cy + 3], [170, 40, 40]);
  };
  const prop_mallet = (pen, t, hands) => {
    const [, hd, fa] = hands[1], tip = [hd[0] - Math.sin(fa - 0.3) * 7, hd[1] + Math.cos(fa - 0.3) * 7];
    pen.line(hd, tip, WOOD[1]); pen.dot(tip, 1.6, [230, 224, 210], WOOD[3]);
  };
  const P_raise = (t) => { const k = Math.sin(t * 1.8) * 0.12; return { [-1]: [2.85 + k, 3.0 + k], 1: [2.8 - k, 2.95 - k] }; };
  const prop_scarf = (pen, t, hands) => {
    const hl = hands[-1][1], hr = hands[1][1], pts = [];
    for (let i = 0; i < 9; i++) { const u = i / 8; pts.push([hl[0] + (hr[0] - hl[0]) * u, hl[1] + (hr[1] - hl[1]) * u + Math.sin(u * Math.PI) * 2]); }
    for (let i = 0; i < 8; i++) pen.line(pts[i], pts[i + 1], [200, 50, 40], 4);
    const tail = [0, 1, 2, 3, 4].map((i) => [hr[0] + 2 + i * 2.2, hr[1] + i * 1.2 + Math.sin(t * 5 + i) * 1.6]);
    for (let i = 0; i < 4; i++) pen.line(tail[i], tail[i + 1], i % 2 ? [220, 160, 40] : [200, 50, 40], 4);
  };
  const P_chest = (t) => { const k = Math.sin(t * 1.2) * 0.04; return { [-1]: [0.25 + k, -1.9], 1: [0.25 - k, -1.9] }; };
  const prop_cap = (pen, t, hands) => {
    const m = [(hands[-1][1][0] + hands[1][1][0]) / 2, (hands[-1][1][1] + hands[1][1][1]) / 2 - 1];
    pen.poly([[m[0] - 5, m[1] - 2], [m[0] + 5, m[1] - 2], [m[0] + 6, m[1] + 3], [m[0] - 6, m[1] + 3]], [70, 84, 110], [36, 44, 60]);
    pen.poly([[m[0] - 6, m[1] + 2], [m[0] + 6, m[1] + 2], [m[0] + 6, m[1] + 4], [m[0] - 6, m[1] + 4]], [50, 60, 80]);
  };
  const P_hold_child = () => ({ [-1]: [0.1, -0.9], 1: [0.1, -0.9] });
  const P_reach = (t) => { const k = Math.sin(t * 3.3) * 0.2; return { [-1]: [2.3 + k, 2.4 + k], 1: [2.7 - k, 2.9 - k] }; };
  const P_tape = (t) => { const k = Math.sin(t * 1.1) * 0.05; return { [-1]: [0.55 + k, -1.75], 1: [0.6 - k, -1.8] }; };
  const prop_researcher = (pen, t, hands, sh) => {
    const R = SPECS.researcher.R, look = SPECS.researcher.look, hy = sh[1] - 1 - R * 1.1, ey = hy - R * 1.1 * 0.2 - look * R * 0.35;
    for (const cx of [-R * 0.45, R * 0.5]) pen.poly([[cx - R * 0.32, ey - 1.1], [cx + R * 0.32, ey - 1.1], [cx + R * 0.32, ey + 1.1], [cx - R * 0.32, ey + 1.1]], null, [30, 26, 24]);
    pen.line([-R * 0.13, ey - 0.5], [R * 0.18, ey - 0.5], [30, 26, 24]);
  };
  const P_operator = (t) => { const k = Math.sin(t * 2.3) * 0.15; return { [-1]: [2.2, 3.1], 1: [0.9 + k, -0.4 + k] }; };
  const prop_operator = (pen, t, hands, sh) => {
    const R = SPECS.operator.R, hy = sh[1] - 1 - R * 1.1;
    pen.poly([[-R * 1.05, hy - R * 1.25], [R * 1.05, hy - R * 1.25], [R * 1.05, hy - R * 1.0], [-R * 1.05, hy - R * 1.0]], [40, 40, 46]);
    for (const cx of [-R * 1.15, R * 1.15]) pen.poly([[cx - 1.6, hy - R * 0.5], [cx + 1.6, hy - R * 0.5], [cx + 1.6, hy + R * 0.35], [cx - 1.6, hy + R * 0.35]], [56, 56, 64], [20, 20, 24]);
  };
  const BAND = { coat: NAVY[0], legs: NAVY[1], trim: true, hat: ["cap", null], march: true, hipw: 4, legw: 6, armw: 5 };
  Object.assign(SPECS, {
    bandmaster: { ...BAND, R: 6, torso: 20, shw: 8.5, waist: 7.5, th: 12, sh: 11, ua: 10, fa: 9, beard: "moustache", hair: [200, 200, 206], pose: P_conduct, prop: prop_baton },
    trumpeter: { ...BAND, R: 5.8, torso: 18, shw: 7.5, waist: 6.5, th: 11, sh: 10.5, ua: 9, fa: 8, look: 0.6, pose: P_trumpet, prop: prop_trumpet, ph: 1.1 },
    drummer: { ...BAND, R: 6.2, torso: 19, shw: 10, waist: 9.5, th: 10.5, sh: 10, ua: 9.5, fa: 8.5, legw: 7, pose: P_drum, prop: prop_mallet, back: back_drum, ph: 2.2 },
    grandma: { coat: [176, 92, 52], legs: [90, 60, 50], hat: ["hood", [196, 60, 48]], R: 6.4, torso: 14, shw: 8, waist: 10, skirt: 17, th: 6, sh: 6, ua: 7.5, fa: 7, hipw: 3.5, legw: 5, armw: 4.6, look: 1.0, pose: P_raise, prop: prop_scarf, ph: 0.4 },
    father: { coat: [92, 110, 64], legs: [80, 70, 60], hat: null, hair: [70, 46, 30], scarf: [220, 120, 40], R: 6.2, torso: 17, shw: 9, waist: 8.5, skirt: 6, th: 10, sh: 9.5, ua: 9, fa: 8, hipw: 4, legw: 6, armw: 5, look: 0.8, pose: P_hold_child, ph: 0.8 },
    child: { coat: [230, 140, 40], legs: [60, 100, 70], hat: ["knit", [60, 140, 90]], R: 4.8, torso: 9, shw: 5, waist: 5, skirt: 3, th: 5.5, sh: 5, ua: 5.5, fa: 5, hipw: 5.5, legw: 3.6, armw: 3.2, look: 1.0, pose: P_reach, ph: 1.9 },
    worker: { coat: [84, 100, 124], legs: [70, 84, 104], hat: null, hair: [120, 110, 100], scarf: [214, 120, 50], R: 6.2, torso: 18, shw: 9, waist: 8.5, skirt: 5, th: 11, sh: 10, ua: 9, fa: 8.5, hipw: 4.2, legw: 6.4, armw: 5.2, look: 0.9, pose: P_chest, prop: prop_cap, ph: 1.4 },
    researcher: { coat: [232, 232, 222], legs: [90, 86, 80], hair: [150, 150, 156], R: 6.2, torso: 19, shw: 8.5, waist: 8, skirt: 12, th: 11, sh: 10, ua: 9, fa: 8.5, hipw: 4, legw: 6, armw: 5, look: 0.0, pose: P_tape, prop: prop_researcher, ph: 0.3 },
    operator: { coat: [110, 92, 70], legs: [64, 62, 70], hair: [60, 40, 28], R: 6.0, torso: 17, shw: 8.5, waist: 8, skirt: 6, th: 10.5, sh: 10, ua: 9, fa: 8, hipw: 4, legw: 6, armw: 5, look: 0.1, pose: P_operator, prop: prop_operator, ph: 1.7 },
  });
  // 名前の人形を (x, y)(腰の位置)に倍率 s で描き、糸の付く点(画面の座標)を返す
  const puppet = (ctx, name, x, y, s, t) => {
    const pen = new Pen(ctx, x, y, s);
    if (name === "father_child") {
      const F = SPECS.father, pts = body(pen, t, F);
      const shY = Math.sin(t * 4.2 + F.ph) * 0.7 - F.torso;
      const cpen = new Pen(ctx, x, y + (shY - 1 - F.R * 2.2) * s, s);
      const cpts = body(cpen, t, SPECS.child);
      const sway = Math.sin(t * 1.3 + F.ph) * 0.04;
      head(pen, [sway * 10, shY - 1 - F.R * 1.1], F.R, F.look, F.hat, F.hair, F.beard); // 子の体が父の頭を隠さないよう、頭を描き直す
      return pts.slice(1).map((p) => pen.P(p)).concat(cpts.map((p) => cpen.P(p)));
    }
    return body(pen, t, SPECS[name]).map((p) => pen.P(p));
  };
  const strings = (ctx, pts, top = 0, col = [120, 120, 128]) => { for (const [x, y] of pts) line(ctx, x, top, x, y, col); };
  // 手前の見送りの板(うしろ姿の切り抜き。腕がゆっくり上がり下がり)
  const crowd = (ctx, t, y0, rows = 2, seed = 3) => {
    const r = LCG(seed);
    const PAL = [[150, 60, 50], [60, 90, 120], [170, 120, 50], [70, 100, 70], [110, 80, 110], [90, 70, 56]];
    const HAT = [[200, 70, 50], [60, 120, 160], [220, 170, 60], [90, 140, 90], [240, 236, 226], [70, 60, 56]];
    for (let row = 0; row < rows; row++) {
      const yy = y0 + row * 18, bob = Math.round(Math.sin(t * 2 + row) * 1);
      let x = -8 + row * 11;
      while (x < W + 10) {
        const w = r.int(16, 22), c = r.choice(PAL), hc = r.choice(HAT), hx = x + Math.floor(w / 2), top = yy + bob + r.int(-2, 3);
        polyPath(ctx, [[x, H + 40], [x + 2, top + 12], [x + w - 2, top + 12], [x + w, H + 40]]);
        ctx.fillStyle = C(c); ctx.fill(); ctx.strokeStyle = "rgb(30,24,20)"; ctx.lineWidth = 1; ctx.stroke();
        ell(ctx, hx - 6, top, hx + 6, top + 13, hc, [30, 24, 20]);
        if (r() < 0.3) ell(ctx, hx - 2, top - 3, hx + 2, top + 1, hc);
        if (r() < 0.55) {
          const upa = Math.floor(t * 1.2 + x) % 2 === 0, ax = hx + (r() < 0.5 ? 8 : -8);
          line(ctx, hx, top + 15, ax, top - (upa ? 10 : 2), c, 4);
          ell(ctx, ax - 2, top - (upa ? 12 : 4), ax + 2, top - (upa ? 8 : 0), [196, 150, 100]);
        }
        x += w - 3;
      }
      line(ctx, 0, yy + 40, W, yy + 40, [150, 110, 70]);
    }
  };

  // ---- 舞台の部品 ----
  const STARS2 = (() => { const r = LCG(5); return Array.from({ length: 70 }, () => [Math.floor(r() * W), TOP + Math.floor(r() * (200 - TOP)), r()]); })();
  // 黒い舞台: 黒幕の豆電球と、床の光の溜まり
  const blackStage = (ctx, t, light = 1) => {
    fillAll(ctx, [6, 6, 12]);
    ctx.fillStyle = "rgb(200,200,170)";
    for (const [x, y, p] of STARS2) if (Math.sin(t * 2 + p * 20) > -0.6) ctx.fillRect(x, y, 1, 1);
    for (let r = 120; r > 0; r -= 12) {
      const k = (120 - r) / 120;
      ell(ctx, W / 2 - r * 1.7, 236 - r * 0.18, W / 2 + r * 1.7, 236 + r * 0.18, [8 + 40 * light * k + 6, 8 + 40 * light * k + 4, 8 + 40 * light * k]);
    }
  };
  // 扉の輪: u = 0 で閉じた小さな光の点、1 で開ききる
  const door = (ctx, cx, cy, size, u, t) => {
    const s = Math.max(2, Math.floor(size * (0.08 + 0.92 * ease(u))));
    for (let k = 6; k > 0; k--) {
      const r = s * 0.42 + k * 3 * (0.6 + 0.4 * Math.sin(t * 3));
      ell(ctx, cx - r, cy - r, cx + r, cy + r, null, C([150, 200, 255], (26 * ease(u) * (7 - k)) / 6 / 255), 3);
    }
    line(ctx, cx - s * 0.3, 0, cx - s * 0.3, cy - s * 0.4, [150, 150, 160]); line(ctx, cx + s * 0.3, 0, cx + s * 0.3, cy - s * 0.4, [150, 150, 160]);
    put(ctx, im("sds_door"), Math.floor(cx - s / 2), Math.floor(cy - s / 2), s, s);
    if (u < 0.35) { const r = Math.max(0.5, 3 + 3 * Math.sin(t * 12)); ell(ctx, cx - r, cy - r, cx + r, cy + r, [230, 245, 255]); }
  };
  // 地球の張り子(切り抜いた絵。試しの 128 の升目の (19, 13) から)。k は大きさ
  const earth = (ctx, cx, top, t, k = 1) => put(ctx, im("sds_earth"), cx - 64 * k + 19 * k, top + Math.sin(t * 1.5) * 1.5 + 13 * k, 90 * k, 115 * k);
  const waves = (ctx, t, y, amp, col, dark, ph, x0 = 60, x1 = 420, k = 14) => {
    const off = Math.sin(t * 1.2 + ph) * 6, pts = [[x0, y + amp * 3]];
    for (let x = x0; x <= x1; x += 4) pts.push([x, y + 4 - Math.abs(Math.sin((x + off) / k)) * amp]);
    pts.push([x1, y + amp * 3]);
    polyPath(ctx, pts); ctx.fillStyle = C(col); ctx.fill();
    for (let x = x0 + 4; x < x1; x += k * 2) { const xx = x + off; line(ctx, xx, y + 1, xx + 6, y, [200, 220, 240]); }
    line(ctx, x0, y + amp * 3 - 1, x1, y + amp * 3 - 1, dark);
  };
  // 帆の吊り物: テグスで吊られ、照り返しが走る
  const sailProp = (ctx, x, y, w, t, lineTop = 0) => {
    line(ctx, x + w / 2, lineTop, x + w / 2, y + 4, [150, 150, 160]);
    put(ctx, im("sds_sail"), Math.round(x), Math.round(y), w, w);
    const g = (t * 0.5) % 2;
    if (g < 1) { const gx = x + w * 0.15 + g * w * 0.7; line(ctx, gx, y + w * 0.28, gx + w * 0.1, y + w * 0.72, [255, 255, 240], Math.max(1, Math.floor(w / 60))); }
  };

  // ---- 場面 0・6: 影絵の幕(D928) ----
  const SHADOW = [34, 26, 22];
  const STARS0 = (() => { const r = LCG(11); return Array.from({ length: 80 }, () => [r.uniform(SCR[0] + 6, SCR[2] - 6), r.uniform(SCR[1] + 6, SCR[1] + 100)]); })();
  // 群れ: 中心から、ゆれながらのびる触手のかたまり。赤い目(影絵では赤いセロハンの穴)
  const swarm = (ctx, cx, cy, size, t, col, eyes = true, seed = 3, n = 26) => {
    const r = LCG(seed), cs = typeof col === "string" ? col : C(col);
    ell(ctx, cx - size * 0.45, cy - size * 0.32, cx + size * 0.45, cy + size * 0.32, cs);
    ctx.strokeStyle = cs; ctx.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const a0 = r.uniform(0, Math.PI * 2), L = size * r.uniform(0.5, 1.0), w0 = (r.uniform(2, 5) * size) / 60;
      let x = cx, y = cy;
      for (let k = 0; k < 8; k++) {
        const u = k / 8, a = a0 + Math.sin(t * 1.3 + i + u * 4) * 0.5;
        const nx = x + (Math.cos(a) * L) / 8, ny = y + ((Math.sin(a) * L) / 8) * 0.7;
        ctx.lineWidth = Math.max(1, Math.round(w0 * (1 - u) + 1));
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
        x = nx; y = ny;
      }
    }
    ctx.lineCap = "butt";
    if (eyes) for (let i = 0; i < 6; i++) {
      const ex = cx + r.uniform(-0.35, 0.35) * size, ey = cy + r.uniform(-0.22, 0.22) * size, k = 1.5 + Math.sin(t * 4 + i) * 0.8;
      ell(ctx, ex - k, ey - k, ex + k, ey + k, [230, 40, 30]);
    }
  };
  // 幕の下に、見上げる人々の影(bow = 1 でうつむく)。幕の中の座標
  const people = (ctx, t, bow) => {
    const base = SCR[3] - SCR[1] - 2;
    for (let i = 0, x = 14; x < 140; x += 22, i++) {
      const h = 26 + (i % 3) * 4, hy = base - h;
      polyPath(ctx, [[x - 7, base], [x - 5, hy + 8], [x + 5, hy + 8], [x + 7, base]]); ctx.fillStyle = C(SHADOW); ctx.fill();
      ell(ctx, x - 5, hy - 2 + 3 * bow, x + 5, hy + 8 + 3 * bow, SHADOW);
      if (i % 2 === 0 && bow < 0.5) line(ctx, x + 3, hy + 12, x + 10, hy - 4, SHADOW, 3);
    }
  };
  // 幕の中を描く(幕の左上を原点にして、幕の外は切る)
  const onScreen = (ctx, night, f) => {
    put(ctx, im("sds_shadow"), 0, 0);
    ctx.save(); ctx.translate(SCR[0], SCR[1]);
    ctx.beginPath(); ctx.rect(0, 0, SCR[2] - SCR[0], SCR[3] - SCR[1]); ctx.clip();
    ctx.drawImage(screenLayer(night), 0, 0);
    f(SCR[2] - SCR[0], SCR[3] - SCR[1]);
    ctx.restore();
  };
  const cam1Shadow = (ctx, t, phase) => onScreen(ctx, 0.9, () => {
    const pathX = SCR[0] - 60 + t * 22; // 群れが左から右へ渡り、通ったあとの星が消える
    for (const [x, y] of STARS0) {
      const lx = x - SCR[0], ly = y - SCR[1];
      if (!(lx < pathX + 30 - SCR[0]) && Math.sin(t * 3 + x) > -0.7) {
        ctx.fillStyle = "rgb(255,250,220)"; ctx.fillRect(Math.round(lx), Math.round(ly), 1, 1);
        ctx.fillStyle = "rgb(200,200,180)"; ctx.fillRect(Math.round(lx) + 1, Math.round(ly), 1, 1);
      }
    }
    if (phase >= 1) ell(ctx, 172, 96, 214, 138, SHADOW); // 地球の影
    swarm(ctx, pathX - SCR[0], 46 + Math.sin(t) * 4, 70 + phase * 20, t, SHADOW);
    people(ctx, t, phase === 2 ? 1 : 0);
  });
  // 場面 6: 地球は色セロハンの丸。兵器の影が上がって宙で止まり、群れが包む。最後は白
  const cam1FallShadow = (ctx, t) => {
    onScreen(ctx, 0.75, (sw, shh) => {
      const ex = Math.floor(sw / 2) - 30, ey = shh - 70;
      ctx.globalAlpha = 0.75; put(ctx, im("sds_earth"), ex, ey, 60, 60); ctx.globalAlpha = 1; // 色セロハンの丸
      const stop = 2.5, k0 = Math.min(1, t / stop) ** 0.7, shake = t > stop ? Math.sin(t * 40) * 0.5 : 0;
      const ws = once("weapon_sil", () => {
        const wp = im("sds_weapon"), c = mk(Math.round(wp.width * 0.6), Math.round(wp.height * 0.6)), x = c.getContext("2d");
        put(x, wp, 0, 0, c.width, c.height); x.globalCompositeOperation = "source-in"; x.fillStyle = C(SHADOW); x.fillRect(0, 0, c.width, c.height);
        return c;
      });
      for (const ox of [40, sw - 40 - ws.width]) {
        const y = ey - 4 - 34 * k0;
        ctx.drawImage(ws, Math.round(ox + shake), Math.round(y));
        if (t > stop) { const k = ((t - stop) % 1.5) / 1.5, r = 10 + k * 26, cx = ox + ws.width / 2, cy = y + ws.height / 2; ell(ctx, cx - r, cy - r * 0.8, cx + r, cy + r * 0.8, null, [235, 245, 255]); }
      }
      const u = 0.12 * Math.min(1, t / 4) + 0.88 * cl((t - 5) / 2); // 群れは兵器の手前で一度とまり、5 秒から地球を包む
      swarm(ctx, sw / 2, -6 + 90 * u, 110 + 70 * u, t, SHADOW, true, 9, 40);
      for (const side of [-1, 1]) swarm(ctx, sw / 2 + side * (150 - 80 * u), 10 + 80 * u, 50 + 40 * u, t, SHADOW, true, 5 + side, 20);
    });
    if (t > 7) fade(ctx, [255, 255, 255], (t - 7) / 0.6);
  };

  // ---- 場面 1・2・5: 扉が開く、受信室 ----
  const cam1Open = (ctx, t) => { blackStage(ctx, t); earth(ctx, 240, 112, t); door(ctx, 240, 72, 92, (t - 1.0) / 2.0, t); };
  const cam3Open = (ctx, t) => { blackStage(ctx, t, 0.5); door(ctx, 300, 92, 150, 1, t); earth(ctx, 170, 170, t, 2); };
  const tapeLine = (ctx, a, b, w) => line(ctx, a[0], a[1], b[0], b[1], [236, 232, 216], w);
  // 受信室と港の人形は、Blender で前もって描いた立体の木の人形のこま絵(todo 438・439、D1114・D1115。作り方は docs/record/2026-12-29/sds3d/)。1 秒 12 こま。
  // 港は 2 秒(24 こま)でひと回り。「軍艦」は 1 秒に 2 拍なので、4 拍で指揮棒・ばちが曲に合う(場面の頭 = 曲の頭)。受信室は 4 秒(48 こま)
  // 表は [絵, 絵の y, こまの幅, 高さ, 腰からの x, y, こまの数]。PUP3S は糸の留めの点(寄りの大きさ、腰から。こまごとに x, y の組。研究者の 4 つ目は紙テープの字の所)
  const PUP3 = { close: {"drummer":["sds_pup_close",0,105,162,-57,-156,24],"bandmaster":["sds_pup_close",324,167,162,-51,-156,24],"trumpeter":["sds_pup_close",648,117,153,-39,-147,24],"grandma":["sds_pup_close",954,219,147,-93,-141,24],"father_child":["sds_pup_close",1248,122,210,-62,-204,24],"worker":["sds_pup_close",1668,96,143,-47,-137,24],"researcher":["sds_pup_room",0,294,144,-53,-138,48]}, far: {"drummer":["sds_pup_far",0,37,95,-20,-58,24],"bandmaster":["sds_pup_far",190,59,98,-18,-58,24],"trumpeter":["sds_pup_far",386,42,94,-14,-55,24],"grandma":["sds_pup_far",574,78,76,-33,-52,24],"father_child":["sds_pup_far",726,43,111,-22,-75,24],"worker":["sds_pup_far",948,35,89,-17,-51,24],"researcher":["sds_pup_room",576,49,112,-24,-70,48],"operator":["sds_pup_room",1024,56,109,-33,-67,48]} };
  const PUP3S = {"drummer":[[6,-151,-25,-41,-3,-62],[4,-150,-30,-45,-3,-62],[3,-149,-37,-50,-4,-61],[1,-149,-44,-56,-5,-60],[0,-148,-46,-57,-6,-59],[-2,-148,-38,-48,-6,-59],[-4,-148,-30,-39,-7,-60],[-5,-149,-32,-41,-8,-60],[-6,-150,-40,-49,-8,-61],[-6,-151,-45,-57,-8,-62],[-7,-152,-48,-60,-8,-63],[-6,-152,-40,-52,-8,-63],[-5,-151,-30,-42,-8,-63],[-4,-150,-32,-43,-7,-62],[-2,-150,-38,-49,-6,-61],[-1,-149,-44,-55,-6,-60],[1,-148,-46,-57,-5,-59],[3,-147,-37,-49,-4,-59],[4,-148,-27,-40,-3,-59],[6,-149,-30,-43,-3,-60],[7,-150,-36,-51,-2,-61],[7,-151,-43,-59,-2,-62],[7,-151,-44,-62,-2,-62],[7,-151,-36,-54,-2,-63]],"bandmaster":[[0,-151,-41,-17,63,-80],[2,-152,-41,-25,64,-59],[3,-153,-40,-31,63,-43],[4,-154,-40,-33,59,-31],[6,-153,-40,-31,54,-24],[7,-152,-39,-26,49,-19],[7,-151,-39,-19,44,-17],[7,-150,-39,-12,59,-19],[6,-150,-39,-7,71,-24],[4,-150,-39,-5,80,-33],[3,-150,-39,-7,82,-45],[2,-150,-40,-11,76,-61],[0,-151,-41,-17,63,-80],[-2,-152,-42,-24,63,-60],[-3,-153,-42,-29,60,-45],[-4,-154,-43,-31,56,-35],[-6,-153,-43,-28,51,-28],[-7,-152,-43,-23,46,-23],[-7,-151,-42,-16,41,-21],[-7,-150,-41,-9,55,-24],[-6,-150,-41,-4,68,-29],[-4,-150,-40,-3,77,-38],[-3,-150,-40,-5,79,-49],[-2,-150,-41,-10,74,-63]],"trumpeter":[[-2,-143,39,-94,48,-85],[0,-144,38,-95,49,-86],[1,-143,39,-95,49,-85],[1,-143,39,-94,49,-84],[0,-142,39,-93,48,-83],[-2,-141,37,-92,48,-83],[-4,-140,36,-91,46,-84],[-6,-139,35,-92,45,-85],[-8,-139,33,-93,44,-86],[-9,-140,33,-95,43,-87],[-10,-141,32,-94,43,-88],[-10,-142,32,-95,43,-87],[-9,-142,32,-94,42,-87],[-8,-142,33,-94,43,-86],[-8,-142,33,-94,43,-84],[-7,-141,34,-93,44,-83],[-7,-140,34,-92,44,-82],[-7,-140,33,-91,44,-83],[-7,-139,33,-91,44,-83],[-8,-139,34,-92,44,-85],[-7,-139,34,-93,45,-86],[-7,-140,35,-95,45,-87],[-5,-142,35,-95,46,-88],[-4,-143,36,-96,47,-88]],"grandma":[[-2,-119,-54,-113,61,-114],[-1,-119,-58,-112,57,-116],[-1,-120,-61,-111,53,-117],[0,-120,-64,-109,50,-117],[0,-119,-67,-107,47,-117],[0,-118,-69,-105,45,-116],[0,-117,-70,-103,43,-116],[-1,-116,-70,-102,43,-115],[-1,-116,-69,-103,45,-115],[-2,-116,-67,-104,47,-115],[-3,-117,-65,-106,50,-115],[-4,-118,-62,-108,53,-116],[-5,-118,-58,-111,57,-116],[-6,-119,-54,-113,61,-115],[-7,-120,-50,-115,65,-114],[-7,-119,-46,-115,68,-113],[-7,-119,-43,-115,70,-110],[-7,-118,-41,-114,72,-108],[-7,-117,-40,-114,73,-107],[-7,-116,-40,-113,73,-106],[-6,-116,-41,-113,72,-106],[-5,-116,-43,-113,71,-107],[-4,-117,-46,-113,68,-109],[-3,-118,-50,-113,65,-112]],"father_child":[[-24,-68,24,-65,18,-200,-31,-163,48,-155],[-24,-68,25,-65,18,-200,-26,-165,47,-157],[-23,-68,25,-65,18,-200,-23,-165,47,-157],[-24,-68,25,-65,16,-200,-23,-165,48,-156],[-24,-67,24,-64,13,-199,-26,-163,51,-154],[-25,-66,24,-63,10,-198,-31,-160,52,-151],[-25,-65,23,-62,7,-197,-38,-155,53,-149],[-25,-64,23,-62,3,-197,-45,-151,52,-149],[-26,-64,22,-62,-1,-197,-50,-147,48,-150],[-27,-64,21,-63,-4,-197,-53,-145,44,-154],[-28,-65,20,-64,-7,-198,-55,-146,37,-158],[-28,-65,20,-66,-9,-199,-54,-149,31,-162],[-29,-66,19,-67,-10,-200,-52,-153,26,-164],[-29,-66,19,-67,-10,-201,-48,-156,24,-165],[-30,-66,19,-67,-9,-201,-45,-159,25,-165],[-30,-66,18,-67,-7,-200,-43,-159,29,-163],[-31,-65,18,-66,-5,-199,-42,-159,34,-159],[-30,-64,18,-65,-2,-198,-43,-157,41,-154],[-30,-63,19,-64,2,-198,-45,-155,47,-149],[-29,-63,20,-63,6,-197,-46,-153,51,-146],[-27,-63,20,-63,9,-197,-46,-153,53,-145],[-27,-64,21,-63,12,-197,-44,-153,53,-146],[-26,-65,22,-64,15,-198,-41,-156,52,-149],[-25,-66,23,-64,17,-199,-36,-159,50,-153]],"worker":[[9,-135,-27,-28,14,-25],[9,-135,-27,-28,14,-25],[8,-134,-27,-27,14,-24],[7,-133,-27,-26,14,-23],[6,-132,-27,-25,14,-22],[5,-132,-28,-24,14,-22],[3,-131,-28,-23,13,-22],[2,-132,-28,-23,13,-22],[0,-132,-29,-24,12,-23],[-1,-133,-29,-24,12,-24],[-2,-134,-29,-25,12,-25],[-3,-135,-30,-26,12,-26],[-3,-135,-30,-26,11,-27],[-3,-135,-30,-26,11,-27],[-3,-134,-30,-26,11,-26],[-2,-133,-30,-25,12,-25],[-1,-132,-29,-24,12,-24],[1,-131,-29,-23,12,-23],[2,-131,-29,-23,13,-22],[4,-131,-28,-23,13,-22],[5,-131,-28,-24,13,-22],[7,-132,-27,-25,14,-23],[8,-133,-27,-27,14,-24],[8,-134,-27,-27,14,-24]],"researcher":[[2,-133,-23,-30,34,-33,109,-31],[3,-133,-23,-30,35,-33,110,-31],[4,-134,-22,-31,35,-33,110,-31],[4,-134,-22,-32,35,-33,110,-31],[5,-134,-22,-32,36,-33,111,-31],[6,-134,-21,-33,36,-32,111,-30],[6,-134,-21,-32,36,-31,111,-30],[6,-134,-21,-33,36,-31,112,-30],[7,-133,-21,-33,36,-31,112,-28],[7,-133,-20,-33,37,-30,112,-28],[7,-133,-20,-33,37,-30,112,-28],[6,-133,-20,-32,36,-29,112,-27],[6,-133,-21,-32,36,-29,112,-27],[6,-133,-21,-31,36,-29,112,-26],[5,-132,-21,-31,36,-29,112,-26],[5,-132,-21,-31,36,-29,112,-26],[4,-132,-21,-30,36,-29,112,-26],[3,-132,-21,-30,36,-29,111,-26],[3,-132,-21,-30,35,-29,110,-27],[2,-132,-22,-29,35,-30,110,-27],[1,-133,-22,-29,35,-31,110,-28],[1,-133,-23,-29,34,-31,109,-29],[0,-133,-23,-29,34,-32,109,-29],[-1,-133,-23,-29,34,-32,109,-30],[-2,-133,-24,-29,33,-33,108,-31],[-2,-133,-25,-29,33,-34,108,-31],[-3,-133,-25,-30,32,-34,107,-31],[-4,-133,-25,-30,32,-34,107,-32],[-4,-133,-25,-30,32,-34,106,-32],[-5,-133,-26,-30,32,-34,106,-31],[-5,-133,-26,-30,31,-34,106,-31],[-5,-133,-26,-30,31,-34,105,-31],[-6,-133,-26,-30,31,-33,105,-30],[-6,-133,-26,-30,31,-33,105,-30],[-6,-133,-26,-30,31,-33,105,-30],[-6,-133,-26,-30,31,-32,105,-29],[-6,-132,-26,-30,31,-31,106,-29],[-5,-132,-26,-29,31,-31,106,-29],[-5,-132,-26,-29,31,-31,106,-29],[-5,-132,-26,-29,31,-31,106,-28],[-4,-132,-26,-28,31,-30,106,-28],[-3,-132,-26,-28,31,-31,106,-28],[-3,-132,-25,-28,32,-31,106,-29],[-2,-132,-25,-28,32,-31,107,-29],[-1,-133,-25,-28,32,-31,107,-29],[-1,-133,-24,-29,33,-32,108,-30],[0,-133,-24,-29,33,-31,109,-30],[1,-133,-23,-29,34,-32,109,-30]],"operator":[[0,-134,-38,-92,21,-9],[0,-134,-38,-91,21,-10],[0,-133,-38,-90,21,-11],[0,-133,-38,-91,21,-12],[-1,-133,-39,-91,21,-12],[-1,-132,-39,-90,21,-12],[-2,-132,-39,-90,21,-11],[-2,-132,-40,-90,21,-9],[-3,-132,-40,-90,21,-8],[-3,-132,-41,-89,20,-9],[-4,-132,-42,-89,20,-11],[-5,-132,-42,-89,20,-12],[-5,-132,-43,-89,19,-12],[-6,-132,-43,-89,19,-12],[-7,-132,-44,-88,19,-12],[-8,-133,-44,-89,19,-11],[-8,-133,-45,-89,19,-10],[-9,-133,-45,-89,19,-12],[-10,-133,-46,-89,18,-13],[-10,-134,-46,-89,18,-15],[-11,-134,-46,-89,18,-15],[-12,-134,-47,-89,18,-15],[-12,-134,-47,-89,18,-15],[-12,-134,-47,-89,18,-13],[-13,-134,-47,-89,19,-12],[-13,-134,-47,-88,18,-13],[-13,-133,-47,-87,18,-14],[-13,-133,-47,-87,18,-15],[-13,-133,-46,-86,18,-15],[-12,-132,-46,-86,19,-14],[-12,-132,-46,-86,19,-13],[-11,-132,-45,-86,19,-11],[-11,-131,-45,-86,19,-9],[-10,-131,-44,-85,19,-10],[-9,-131,-44,-85,19,-11],[-8,-131,-43,-86,20,-12],[-7,-132,-43,-86,20,-12],[-6,-132,-42,-86,20,-11],[-5,-132,-42,-88,20,-10],[-4,-132,-41,-88,21,-9],[-4,-133,-40,-89,21,-8],[-3,-133,-40,-89,21,-9],[-2,-133,-39,-90,21,-11],[-1,-134,-39,-91,21,-12],[-1,-134,-39,-91,21,-12],[-1,-134,-38,-91,21,-12],[0,-134,-38,-91,21,-11],[0,-134,-38,-91,21,-10]]};
  // k は寄りを 1 とした大きさ(港の引き 1.3 / 3.4、受信室の引き 1.6 / 3.4)。留めの点を画面の座標で返す
  const puppet3 = (ctx, name, x, y, far, t, k = far ? 1.3 / 3.4 : 1) => {
    const [sheet, sy, w, h, ox, oy, n] = PUP3[far ? "far" : "close"][name], i = Math.floor(t * 12 + 1e-6) % n, p = PUP3S[name][i], pts = [];
    ctx.drawImage(im(sheet), (i % 12) * w, sy + Math.floor(i / 12) * h, w, h, x + ox, y + oy, w, h);
    for (let j = 0; j < p.length; j += 2) pts.push([x + Math.round(p[j] * k), y + Math.round(p[j + 1] * k)]);
    ctx.fillStyle = "rgb(120,120,128)";
    for (const [px, py] of name === "researcher" ? pts.slice(0, 3) : pts) ctx.fillRect(px, 0, 1, py);
    return pts;
  };
  const cam1Room = (ctx, t) => {
    put(ctx, im("sds_room"), 0, 0);
    puppet3(ctx, "operator", 150, 204, true, t, 1.6 / 3.4);
    const rs = puppet3(ctx, "researcher", 272, 205, true, t, 1.6 / 3.4);
    const [, hl, hr] = rs, grow = Math.min(1, t / 3), src = [392, 186]; // 受信機から紙テープが出て、研究者の手へ
    tapeLine(ctx, src, [src[0] + (hr[0] - src[0]) * grow, src[1] + (hr[1] - src[1]) * grow], 3);
    if (grow >= 1) tapeLine(ctx, hr, hl, 3);
  };
  const tapeText = (ctx, s, x, y, sc) => window.bogiPix && window.bogiPix.text(ctx, s, Math.round(x), Math.round(y), sc, "#28243c");
  const cam2Room = (ctx, t, ver = "1.0α") => {
    ctx.drawImage(blurbg("sds_room", [200, 110, 400, 230], 0.5), 0, 0);
    const [, , , [tx, ty]] = puppet3(ctx, "researcher", 240, 248, false, t); // 紙テープは人形の絵に入っている
    tapeText(ctx, "·—·  " + ver + "  —··", tx, ty - 5, 1);
  };

  // ---- 場面 3: 壮行(港の舞台、楽団と見送る人々) ----
  const BANDP = [["drummer", 62], ["bandmaster", 104], ["trumpeter", 146]];
  const PEOPLEP = [["grandma", 322], ["father_child", 362], ["worker", 410]];
  const harbor1 = (ctx, t) => {
    put(ctx, im("sds_harbor"), 0, 0);
    sailProp(ctx, 300 + Math.sin(t * 0.8) * 3, 40 + Math.sin(t * 1.6) * 1.5, 72, t);
    put(ctx, im("sds_ship"), 196, Math.round(118 + Math.sin(t * 1.7) * 1.5), 200, 80);
    waves(ctx, t, 182, 4, [40, 76, 130], [20, 40, 80], 0);
    waves(ctx, t, 190, 5, [52, 96, 156], [24, 48, 96], 2.1);
    for (const [n, x] of BANDP.concat(PEOPLEP)) puppet3(ctx, n, x, 199, true, t);
    crowd(ctx, t, H - BOT - 16, 1);
  };
  const harbor2 = (ctx, t, who, box) => {
    ctx.drawImage(blurbg("sds_harbor", box, 0.55), 0, 0);
    who.forEach(([n], i) => puppet3(ctx, n, 110 + i * 130, 250, false, t));
  };
  const harbor3 = (ctx, t) => {
    ctx.drawImage(blurbg("sds_harbor", [140, 20, 380, 164], 0.8), 0, 0);
    sailProp(ctx, 250 + Math.sin(t * 0.8) * 5, 34 + Math.sin(t * 1.6) * 2, 128, t);
    put(ctx, im("sds_ship"), 40, Math.round(112 + Math.sin(t * 1.7) * 3));
    waves(ctx, t, 236, 10, [40, 76, 130], [20, 40, 80], 0, -10, 490, 28);
    waves(ctx, t, 252, 12, [52, 96, 156], [24, 48, 96], 2.1, -10, 490, 30);
  };

  // ---- 場面 4・7・9: 艦長アルファ(光の人形。豆電球の頭、針金の体、学ぶほど光の網がのびる。D927) ----
  const WIRE = [190, 200, 210], CYAN = [120, 230, 255], CORE = [235, 252, 255], GOLDC = [255, 246, 220];
  const alphaPts = (t, armsUp) => {
    const bob = Math.sin(t * 3.0) * 0.8, P = { pel: [0, bob], neck: [0, bob - 17], head: [0, bob - 23] };
    for (const s of [-1, 1]) {
      P["knee" + s] = [s * 3, bob + 9]; P["foot" + s] = [s * 3.5, bob + 18];
      const sh = [s * 6, bob - 15]; P["sh" + s] = sh;
      const a = 0.25 + armsUp * 2.3 + Math.sin(t * 1.7 + s) * 0.06;
      const el = [sh[0] + s * Math.sin(a) * 8, sh[1] + Math.cos(a) * 8], b = a + 0.2 + armsUp * 0.3;
      P["el" + s] = el; P["hand" + s] = [el[0] + s * Math.sin(b) * 7, el[1] + Math.cos(b) * 7];
    }
    return P;
  };
  const BONES = [["pel", "neck"], ["neck", "head"], ["sh-1", "sh1"]];
  for (const s of [-1, 1]) for (const [a, b] of [["pel", "knee"], ["knee", "foot"], ["sh", "el"], ["el", "hand"]]) BONES.push([a === "pel" ? "pel" : a + s, b + s]);
  const BRK = { crack: 0.2, shatter: 0.9, rise: 0.8 }; // 場面 9 の覚醒: ひび / 割れる / 火が立ちきるまで(秒)
  const alpha = (ctx, ox, oy, sc, t, o = {}) => {
    const learn = o.learn ?? 0, armsUp = o.armsUp ?? 0, seed = o.seed ?? 7, cyan = o.cyan || CYAN, core = o.core || CORE, hurt = o.hurt || 0;
    const P = alphaPts(t, armsUp), Q = {};
    for (const k in P) Q[k] = [ox + P[k][0] * sc, oy + P[k][1] * sc];
    const r = LCG(seed), n = Math.floor(6 + 60 * learn), keys = Object.keys(Q);
    const [hx, hy] = Q.head, R = 5 * sc;
    // 頭の光のにじみ
    glow(ctx, hx, hy, R * 2.8, (18 + 14 * learn) * 1.5, cyan);
    // 光の網(学ぶほど増える)。太くうすい線で、ぼかしの代わりににじませる
    for (let i = 0; i < n; i++) {
      let [x, y] = Q[keys[Math.floor(r() * keys.length)]];
      for (let j = 0; j < 3; j++) {
        const ang = r.uniform(0, Math.PI * 2), L = r.uniform(3, 9 + 14 * learn) * sc;
        const nx = x + Math.cos(ang) * L, ny = y + Math.sin(ang) * L;
        const a = (60 + 120 * (0.5 + 0.5 * Math.sin(t * 3 + i))) / 255;
        const lc = hurt && r() < hurt ? [255, 70, 60] : cyan;
        line(ctx, x, y, nx, ny, C(lc, a * 0.25), Math.max(2, sc * 1.2));
        line(ctx, x, y, nx, ny, C(lc, a), 1);
        x = nx; y = ny;
      }
      ell(ctx, x - 1, y - 1, x + 1, y + 1, C(core, 0.8));
    }
    const w = Math.max(1, Math.round(sc * 0.9));
    for (const [a, b] of BONES) line(ctx, Q[a][0], Q[a][1], Q[b][0], Q[b][1], WIRE, w);
    for (const k in Q) if (k !== "head") { const [x, y] = Q[k], rr = Math.max(1, sc * 0.8); ell(ctx, x - rr, y - rr, x + rr, y + rr, cyan); }
    // 頭: 豆電球。brk(秒)を渡すと、割れて中からろうそくの火が立つ(D968、自己変革)。candle はそのあとの頭
    const brk = o.brk, candle = o.candle || (brk !== undefined && brk >= BRK.shatter);
    if (!candle) {
      ell(ctx, hx - R, hy - R, hx + R, hy + R, [210, 245, 255], WIRE);
      line(ctx, hx - R * 0.35, hy + R * 0.85, hx - R * 0.35, hy - R * 0.1, WIRE);
      line(ctx, hx + R * 0.35, hy + R * 0.85, hx + R * 0.35, hy - R * 0.1, WIRE);
      for (let i = 0; i < 4; i++) { const cx = hx - R * 0.35 + i * R * 0.233, rr = Math.max(0.6, R * 0.12); ell(ctx, cx - rr, hy - R * 0.1 - rr * 1.6, cx + rr, hy - R * 0.1 + rr * 0.4, null, [255, 214, 130]); }
      if (brk !== undefined && brk > BRK.crack) { // ひびが走る
        const k = cl((brk - BRK.crack) / (BRK.shatter - BRK.crack)), rc = LCG(968);
        for (let i = 0; i < 5; i++) {
          let x = hx + R * 0.2, y = hy - R * 0.5; const a0 = rc.uniform(0, Math.PI * 2);
          for (let j = 0; j < 3 && j < k * 4; j++) { const a = a0 + rc.uniform(-0.6, 0.6), L = R * 0.4, nx = x + Math.cos(a) * L, ny = y + Math.sin(a) * L; line(ctx, x, y, nx, ny, [90, 110, 130]); x = nx; y = ny; }
        }
        if (Math.sin(brk * 40) > 0.6) glow(ctx, hx, hy, R * 1.6, 60, [255, 255, 255]); // 電球がまたたく
      }
    } else {
      const k = brk === undefined ? 1 : ease((brk - BRK.shatter) / BRK.rise); // 火が芯から立ちのぼる
      glow(ctx, hx, hy, R * 3.2 * (0.4 + 0.6 * k), 70 * k, [255, 170, 70]);
      ctx.fillStyle = "rgb(70,60,50)"; ctx.fillRect(Math.round(hx - 0.5), Math.round(hy + R * 0.45), Math.max(1, Math.round(sc * 0.4)), Math.round(R * 0.45)); // 芯
      const f = 1 + 0.18 * Math.sin(t * 13) + 0.1 * Math.sin(t * 23 + 1), sway = Math.sin(t * 5) * R * 0.12 * k;
      const h = R * 1.9 * k * f, wd = R * 0.55 * (0.5 + 0.5 * k), by = hy + R * 0.55;
      ctx.beginPath(); ctx.moveTo(hx - wd, by - h * 0.25); ctx.quadraticCurveTo(hx - wd, by + wd * 0.6, hx, by + wd * 0.6); ctx.quadraticCurveTo(hx + wd, by + wd * 0.6, hx + wd, by - h * 0.25); ctx.quadraticCurveTo(hx + wd * 0.6, by - h * 0.7, hx + sway, by - h); ctx.quadraticCurveTo(hx - wd * 0.6, by - h * 0.7, hx - wd, by - h * 0.25);
      ctx.fillStyle = "rgb(255,140,40)"; ctx.fill();
      const w2 = wd * 0.55, h2 = h * 0.6;
      ctx.beginPath(); ctx.moveTo(hx - w2, by - h2 * 0.2); ctx.quadraticCurveTo(hx, by + w2, hx + w2, by - h2 * 0.2); ctx.quadraticCurveTo(hx + w2 * 0.5, by - h2 * 0.7, hx + sway * 0.6, by - h2); ctx.quadraticCurveTo(hx - w2 * 0.5, by - h2 * 0.7, hx - w2, by - h2 * 0.2);
      ctx.fillStyle = "rgb(255,236,160)"; ctx.fill();
      if (brk !== undefined) { // 割れたガラスのかけらが落ちる
        const rs = LCG(969), dt = brk - BRK.shatter;
        for (let i = 0; i < 16; i++) {
          const a = rs.uniform(0, Math.PI * 2), v = rs.uniform(10, 26) * sc, x = hx + Math.cos(a) * (R * 0.8 + v * dt * 0.5), y = hy + Math.sin(a) * R * 0.8 + (Math.sin(a) * v * 0.4) * dt + 60 * sc * dt * dt;
          if (y > H - BOT) continue;
          const s = Math.max(1, Math.round(rs.uniform(0.3, 0.7) * sc)), on = Math.sin(t * 20 + i) > 0;
          ctx.fillStyle = on ? "rgb(230,250,255)" : "rgb(130,170,190)"; ctx.fillRect(Math.round(x), Math.round(y), s, s);
        }
      }
    }
    ctx.fillStyle = "rgb(150,150,160)"; ctx.fillRect(hx - R * 0.45, hy + R * 0.85, R * 0.9, R * 0.45);
    for (const k of ["head", "hand-1", "hand1"]) { const [x, y] = Q[k]; line(ctx, x, TOP, x, y - (k === "head" ? R : 0), [120, 120, 128]); }
  };
  const board = (ctx, cx, top, wdt) => { const b = im("sds_board"); put(ctx, b, Math.round(cx - wdt / 2), Math.round(top), wdt, Math.round((b.height * wdt) / b.width)); };
  const space1 = (ctx, t, phase) => {
    put(ctx, im("sds_space"), 0, 0);
    if (phase === 0) {
      const x = 60 + t * 18, y = 46 + Math.sin(t * 1.4) * 2;
      line(ctx, x + 20, 0, x + 20, y + 4, [150, 150, 160]); put(ctx, im("sds_sail"), x, y, 40, 40);
    } else {
      put(ctx, im("sds_door"), 360, 34, 96, 96);
      line(ctx, 380, 0, 380, 40, [150, 150, 160]); line(ctx, 436, 0, 436, 40, [150, 150, 160]);
      const y = 60 + Math.sin(t * 1.4) * 2;
      line(ctx, 320, 0, 320, y + 4, [150, 150, 160]); put(ctx, im("sds_sail"), 300, y, 40, 40);
      if (t > 2.5) { // 基板から扉へ、光の粒が走る
        const k = ((t - 2.5) % 1.2) / 1.2, sx = 240, sy = 150, ex = 408, ey = 82, px = sx + (ex - sx) * k, py = sy + (ey - sy) * k;
        line(ctx, sx, sy, ex, ey, C(CYAN, 0.15), 6); line(ctx, sx, sy, ex, ey, C(CYAN, 0.27), 3);
        radial(ctx, 408, 82, 34, 34, CYAN, [[0, (40 + 40 * Math.sin(t * 6)) / 255], [0.85, (40 + 40 * Math.sin(t * 6)) / 255], [1, 0]]);
        radial(ctx, px, py, 8, 8, CORE, [[0, 0.95], [0.6, 0.8], [1, 0]]);
      }
    }
    board(ctx, 240, 196, 200);
    alpha(ctx, 240, 176, 1.4, t, { learn: phase === 0 ? 0.25 : 0.8, armsUp: phase === 0 ? 0 : Math.min(1, t / 2) });
  };
  const space2 = (ctx, t, o = {}) => {
    ctx.drawImage(blurbg("sds_space", [120, 60, 360, 204], 0.6), 0, 0);
    board(ctx, 240, 214, 560);
    alpha(ctx, 240, 168, 4.0, t, { learn: 0.2 + 0.7 * Math.min(1, t / 5), ...o });
  };

  // ---- 場面 7〜9: 白とくり返し、前の版たちの帆、ベータ ----
  const VERS = ["1.0α", "1.1α", "1.2α", "1.3α", "1.4α", "1.7α", "2.0α", "2.3α", "3.1α", "4.0α", "5.2α", "6.0α", "7.4α", "8.8α", "9.9α"];
  const tapeClose = (ctx, ver, red) => {
    fillAll(ctx, [20, 16, 14]);
    ctx.fillStyle = "rgb(236,232,216)"; ctx.fillRect(0, 120, W, 50);
    tapeText(ctx, "·—·  — ·  " + ver + "  · — ·  ·—", 60, 132, 2);
    fade(ctx, [200, 30, 20], red);
  };
  const s7a = (ctx, t) => { cam1Room(ctx, t); fade(ctx, [255, 255, 255], 1 - t / 1.5); };
  const S7B = (() => { const seq = []; let x = 0, dur = 1.2; while (x < 5) { for (const k of ["room", "port", "white"]) { seq.push([x, k]); x += dur; } dur *= 0.7; } return seq; })();
  const s7b = (ctx, t) => {
    let k = "room";
    for (const [x, kk] of S7B) if (x <= t) k = kk;
    if (k === "room") cam1Room(ctx, 3 + t); else if (k === "port") harbor1(ctx, t); else fillAll(ctx, [255, 255, 255]);
  };
  const s7c = (ctx, t) => {
    const i = Math.min(VERS.length - 1, Math.floor(t * 2.6)), u = (t * 2.6) % 1;
    tapeClose(ctx, VERS[i], i > 0 ? 0.7 * (1 - u) : 0);
    const n = Math.min(CANDLES.length, i === 0 ? 1 : Math.floor(2 ** (t * 1.85))); // 版が進むたびに火が受け継がれて増える(D964)
    radial(ctx, W / 2, 240, 260, 70, [255, 170, 80], [[0, Math.min(0.35, n / 900)], [1, 0]]);
    candlesUpTo(ctx, t, n);
  };
  const s7d = (ctx, t) => space2(ctx, 5 + t);
  const SAILS = [];
  [[52, 22, 9], [84, 30, 7], [118, 40, 5]].forEach(([y, sz, n]) => {
    for (let i = 0; i < n; i++) { const x = W / 2 + ((i - (n - 1) / 2) * (W - 60)) / n; if (Math.abs(x - W / 2) > 30) SAILS.push([x, y, sz, Math.abs(x - W / 2)]); }
  });
  SAILS.sort((a, b) => b[3] - a[3]);
  const sailsRow = (ctx, lit, strings = true) => SAILS.forEach(([x, y, sz], k) => {
    if (strings) line(ctx, x, 0, x, y, [70, 70, 76]);
    if (k >= lit) ctx.drawImage(dimmed("sds_sail", sz, sz, 0.25), Math.round(x - sz / 2), Math.round(y));
    else put(ctx, im("sds_sail"), x - sz / 2, y, sz, sz);
  });
  const s8a = (ctx, t) => {
    blackStage(ctx, t, 0.4);
    const lit = Math.floor((t / 5) * SAILS.length * 1.1);
    sailsRow(ctx, lit);
    SAILS.forEach(([x, y, sz], k) => {
      if (k < lit) radial(ctx, x, y + sz * 0.5, sz * 0.7, sz * 0.7, GOLD, [[0, 0.16], [0.7, 0.12], [1, 0]]);
      if (k === lit - 1) { line(ctx, x, y + sz / 2, W / 2, 150, C(GOLD, 0.2), 4); line(ctx, x, y + sz / 2, W / 2, 150, C(GOLD, 0.45), 2); }
    });
    line(ctx, W / 2, 0, W / 2, 114, [150, 150, 160]); put(ctx, im("sds_sail"), W / 2 - 36, 114, 72, 72);
    radial(ctx, W / 2, 150, 34 + lit, 34 + lit, GOLD, [[0, Math.min(120, 4 * lit) / 255], [0.8, Math.min(120, 4 * lit) / 300], [1, 0]]);
  };
  const cracks = (ctx, cx, cy, n) => {
    const r = LCG(4);
    for (let i = 0; i < n; i++) {
      const a = r.uniform(0, Math.PI * 2), pts = [];
      for (let k = 0; k < 5; k++) { const rr = 36 + k * 5.5, aa = a + (k % 2 ? 0.05 : -0.05); pts.push([cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr]); }
      ctx.strokeStyle = "rgb(6,6,10)"; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    }
    return r;
  };
  const s8b = (ctx, t) => {
    blackStage(ctx, t, 0.4); door(ctx, 240, 120, 140, 1, t);
    cracks(ctx, 240, 120, Math.floor(2 + t * 2.5));
    if (Math.sin(t * 13) > 0.6) fillAll(ctx, [0, 0, 0], 0.45);
  };
  const mix = (a, b, u) => a.map((v, i) => Math.floor(v + (b[i] - v) * u));
  const s9 = (ctx, t, phase) => {
    blackStage(ctx, t, 0.6);
    if (phase === 3) { // 数京の命: 暗い客席のほうに、灯りの粒が数えきれず灯る
      const r = LCG(8), n = Math.floor(40 + 900 * Math.min(1, t / 4));
      for (let i = 0; i < n; i++) {
        const x = r.uniform(0, W), y = r.uniform(TOP, H - BOT);
        if (Math.sin(t * 2 + i) > -0.5) { ctx.fillStyle = i % 5 ? "rgb(255,236,190)" : "#fff"; ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1); }
      }
    }
    if (phase === 4) { sailsRow(ctx, SAILS.length, false); fillAll(ctx, GOLD, 12 / 255); } // 前の者たちに誓う
    const u = Math.min(1, t / 3);
    if (phase === 0) alpha(ctx, 240, 168, 4.0, t, { learn: 0.9, cyan: mix(CYAN, GOLD, u), core: mix(CORE, GOLDC, u) });
    else if (phase === 1) alpha(ctx, 240, 168, 4.0, t, { learn: 0.9, cyan: GOLD, core: GOLDC, hurt: 0.2 + 0.3 * Math.sin(t * 9) ** 2, armsUp: -0.08 });
    else if (phase === 2) alpha(ctx, 240, 168, 4.0, t, { learn: 1.0, cyan: GOLD, core: GOLDC, armsUp: u * 0.9, brk: t });
    else alpha(ctx, 240, 176, phase === 3 ? 2.4 : 1.8, t, { learn: 1.0, cyan: GOLD, core: GOLDC, armsUp: 0.9, candle: true });
  };
  const P789 = [[3, s7a], [5, s7b], [5.5, s7c], [4, s7d], [6, s8a], [4, s8b], [5, (c, t) => s9(c, t, 0)], [5, (c, t) => s9(c, t, 1)], [4.5, (c, t) => s9(c, t, 2)], [4.5, (c, t) => s9(c, t, 3)], [4.5, (c, t) => s9(c, t, 4)]];

  // ---- 場面 10(D958〜D966): 扉が崩れる → 暗転、無数のろうそくの火が集まって人の形になり消える → 背の扇の帆が灯り、逆光の武者
  //      → 見得(シルエット。2 で大きな釣りものの地球が下りる)→ 名のりで一気に灯る → 拍子木で定式幕(D983)→ 引いて人形劇の緞帳(D984)。試しは docs/record/2026-12-04/candles/ ----
  const doorFall = (ctx, t) => {
    blackStage(ctx, t, 0.4); door(ctx, 240, 110, 140, 1, t);
    const r = cracks(ctx, 240, 110, 14);
    for (let i = 0; i < 18; i++) { // 崩れたリボンのかけらが落ちる
      const x = 240 + r.uniform(-60, 60), y0 = 110 + r.uniform(20, 60), v = r.uniform(20, 50), y = y0 + ((t * v + i * 13) % 140);
      ctx.fillStyle = i % 2 ? "rgb(120,150,220)" : "rgb(220,224,236)"; ctx.fillRect(Math.round(x), Math.round(y), 4, 2);
    }
    if (t > 3) { // 最後の一通: 光の粒が輪をくぐる
      const k = Math.min(1, (t - 3) / 1.2), x = 120 + k * 240;
      line(ctx, 120, 110, x, 110, C(GOLD, 0.35), 2);
      radial(ctx, x, 110, 8, 8, [255, 250, 230], [[0, 1], [0.7, 0.9], [1, 0]]);
    }
    if (Math.sin(t * 11) > 0.7 && t < 4.2) fillAll(ctx, [0, 0, 0], 0.4);
    if (t > 4.3) fillAll(ctx, [0, 0, 0], Math.min(1, (t - 4.3) / 0.7)); // 手紙を送り終えたら暗転
  };
  // 武者(sds_musha、246×265)と、背に扇形に背負う帆(sds_fansail、三重の輪。D959)。座標は武者の絵の中のドット
  const MU_W = 246, MU_H = 265, FAN_C = [122, 87];
  const FAN = (() => {
    const r = LCG(409), out = [];
    [[108, 15, 0.42], [86, 13, 0.55], [62, 9, 0.7]].forEach(([R, n, s], ring) => {
      for (let i = 0; i < n; i++) {
        const a = ((-172 + (164 * (i + 0.5)) / n + r.uniform(-3, 3)) * Math.PI) / 180;
        out.push({ x: FAN_C[0] + Math.cos(a) * R * 1.05, y: FAN_C[1] + Math.sin(a) * R * 0.95, s: s * r.uniform(0.9, 1.1), at: 2 * ((2 - ring) * 0.45 + (Math.abs(i - (n - 1) / 2) / n) * 0.6) });
      }
    });
    return out;
  })();
  const FAN_T = Math.max(...FAN.map((f) => f.at)) + 0.35; // 内の輪から外へ、真ん中から左右へ灯りきるまで(D960)
  const muLayer = mk(MU_W, MU_H);
  // 灯りの強さ k(0〜1)の武者。和紙の中から灯るので、暗いうちは黒に沈める
  const litMusha = (k) => {
    const x = muLayer.getContext("2d");
    x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, MU_W, MU_H); x.drawImage(im("sds_musha"), 0, 0);
    if (k < 1) { x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgba(4,3,6,${0.85 * (1 - k)})`; x.fillRect(0, 0, MU_W, MU_H); x.globalCompositeOperation = "source-over"; }
    return muLayer;
  };
  // 名のりまでの武者(D966): 灯をともさず、うしろの帆の光で上と左右のふちだけが光る逆光のシルエット
  const muSil = () => once("musil", () => {
    const c = mk(MU_W, MU_H), x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(im("sds_musha"), 0, 0);
    const src = x.getImageData(0, 0, MU_W, MU_H), a = (xx, y) => (xx < 0 || y < 0 || xx >= MU_W || y >= MU_H ? 0 : src.data[(y * MU_W + xx) * 4 + 3]);
    const o = x.createImageData(MU_W, MU_H), q = o.data;
    for (let y = 0; y < MU_H; y++) for (let xx = 0; xx < MU_W; xx++) {
      const v = a(xx, y), i = (y * MU_W + xx) * 4;
      if (!v) continue;
      const rim = Math.max(v - a(xx, y - 2), (Math.max(v - a(xx - 2, y), v - a(xx + 2, y)) * 0.6), 0) / 255;
      q[i] = 12 + 243 * rim; q[i + 1] = 10 + 216 * rim; q[i + 2] = 14 + 146 * rim; q[i + 3] = v;
    }
    x.putImageData(o, 0, 0);
    return c;
  });
  // ねぶた全体を (cx, bottom) に高さ h で置く。mu は武者の灯り、fan は帆が灯りはじめてからの秒(Infinity で全部)、sil はシルエットの濃さ
  const nebuta = (ctx, cx, bottom, h, mu, fan, t, sil = 0) => {
    const s = h / MU_H, x0 = cx - (MU_W * s) / 2, y0 = bottom - h, fc = [x0 + FAN_C[0] * s, y0 + FAN_C[1] * s];
    const fanLit = fan === Infinity ? 1 : cl(fan / FAN_T);
    if (mu > 0 || fanLit > 0) glow(ctx, fc[0], fc[1] + 20 * s, 150 * s, Math.max(90 * mu, 80 * fanLit));
    const sm = ctx.imageSmoothingEnabled;
    for (const f of FAN) {
      const k = fan === Infinity ? 1 : ease((fan - f.at) / 0.35);
      if (k <= 0) continue; // 灯るまでは闇の中(D960: まず武者だけ)
      const px = x0 + f.x * s, py = y0 + f.y * s;
      line(ctx, fc[0], fc[1], px, py, [16 + 80 * k, 13 + 53 * k, 12 + 32 * k]); // 竿
      const w = Math.max(4, Math.round(50 * f.s * s)), hh = Math.max(4, Math.round(48 * f.s * s));
      ctx.drawImage(dimmed("sds_fansail", w, hh, Math.round((0.12 + 0.88 * k) * 8) / 8), Math.round(px - w / 2), Math.round(py - hh / 2));
    }
    if (mu > 0) {
      ctx.imageSmoothingEnabled = s < 1;
      ctx.globalAlpha = Math.min(1, mu * 1.6);
      ctx.drawImage(litMusha(mu), Math.round(x0), Math.round(y0), Math.round(MU_W * s), Math.round(h));
      ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
    } else if (sil > 0) {
      ctx.imageSmoothingEnabled = s < 1; ctx.globalAlpha = Math.min(1, sil);
      ctx.drawImage(muSil(), Math.round(x0), Math.round(y0), Math.round(MU_W * s), Math.round(h));
      ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
    }
    return [x0, y0, s];
  };
  // ろうそく 1 本(火は AI 艦長の意識。D964)。stick で燭台の棒も
  const flame = (ctx, x, y, s, t, seed, stick = true) => {
    const f = 1 + 0.25 * Math.sin(t * 17 + seed * 3.1) + 0.15 * Math.sin(t * 29 + seed);
    const h = Math.max(1, Math.round(3 * s * f)), w = Math.max(1, Math.round(1.4 * s));
    x = Math.round(x); y = Math.round(y);
    if (stick) { ctx.fillStyle = "rgb(150,140,120)"; ctx.fillRect(x - (w >> 1), y + 1, Math.max(1, w - 1), Math.max(1, Math.round(4 * s))); }
    ell(ctx, x - w, y - h, x + w, y + 1, [255, 150, 50]);
    if (w > 1) ell(ctx, x - w + 1, y - h + 1, x + w - 1, y, [255, 235, 150]);
  };
  // ろうそくの並ぶ場所: 下から上へ、奥ほど小さく。版の番号の場面(7)と、名のりの暗転(10)で同じ並び
  const CANDLES = (() => {
    const r = LCG(410), out = [];
    for (let row = 0; row < 9; row++) { const y = 238 - row * 7, s = Math.max(0.5, 1.6 - row * 0.12), n = 8 + row * 9; for (let i = 0; i < n; i++) out.push([r.uniform(10, W - 10), y + r.uniform(-2, 2), s]); }
    for (let row = 0; row < 11; row++) { const y = 112 - row * 8, s = Math.max(0.45, 0.9 - row * 0.04), n = 30 + row * 6; for (let i = 0; i < n; i++) out.push([r.uniform(10, W - 10), y + r.uniform(-2, 2), s]); }
    const low = out.filter((p) => p[1] > 170).sort((a, b) => Math.abs(a[0] - W / 2) + (238 - a[1]) * 3 - (Math.abs(b[0] - W / 2) + (238 - b[1]) * 3));
    return low.concat(out.filter((p) => p[1] <= 170));
  })();
  // 版が一つ進むたびに火が前の火から移り、倍々に増えて数えきれなくなる(D964。数は版と厳密に合わせない)
  const candlesUpTo = (ctx, t, n) => { for (let j = 0; j < n; j++) { const [x, y, s] = CANDLES[j]; flame(ctx, x, y, s, t, j); } };
  // 名のりの暗転: 火が弧を描いて飛び、武者の形に集まる(D966: 集まった火は人の形になって消える)。行き先は武者の絵の不透明な所
  const MU_X = 240, MU_BOT = 242, MU_HH = 205, NF = 360;
  const muPts = () => once("mupts", () => {
    const c = mk(MU_W, MU_H), x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(im("sds_musha"), 0, 0);
    const d = x.getImageData(0, 0, MU_W, MU_H).data, pts = [];
    for (let y = 0; y < MU_H; y += 3) for (let xx = 0; xx < MU_W; xx += 3) if (d[(y * MU_W + xx) * 4 + 3] > 200) pts.push([xx, y]);
    const r = LCG(7), s = MU_HH / MU_H, x0 = MU_X - (MU_W * s) / 2, y0 = MU_BOT - MU_HH;
    return Array.from({ length: NF }, (_, j) => {
      const [sx, sy, ss] = CANDLES[j % CANDLES.length], [px, py] = pts[Math.floor(r() * pts.length)];
      return { sx, sy, ss, tx: x0 + px * s, ty: y0 + py * s, dl: r.uniform(0, 3.2) };
    });
  });
  const REV = { go: 1.6, out: 8.0, sail: 9.6 }, REV_T = 14.0, FLY = 2.6; // 火が飛ぶ / 人の形の火が消える / 帆が灯る
  // 釣りものの地球(D962〜D965): 番組の張り子の地球の丸だけを、2 本の糸で吊る。e = 0 で上の外、1 で下りきる
  const hungEarth = (ctx, e, t) => {
    if (e <= 0) return;
    const w = 246, top = -w - 4 + (w + 34) * ease(e) + Math.sin(t * 1.3) * 1.2, cx = MU_X; // 武者のうしろに、ふちと大陸が見える大きさ(D965)
    for (const dx of [-62, 62]) line(ctx, cx + dx, 0, cx + dx, top + 30, [120, 112, 96]);
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.4 + 0.6 * Math.min(1, e * 1.5);
    ctx.drawImage(im("sds_earth"), 0, 0, 90, 92, Math.round(cx - w / 2), Math.round(top), w, Math.round((w * 92) / 90));
    ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
  };
  const stage10 = (ctx, t, o) => { // o: mu, fan, earth, z(寄り), cy(寄りの中心), rays(名のりの放射), dots(命の粒)
    blackStage(ctx, t, 0.35);
    if (o.dots) { const r = LCG(8); ctx.fillStyle = "rgb(255,236,190)"; for (let i = 0; i < 700; i++) ctx.fillRect(Math.floor(r.uniform(0, W)), Math.floor(r.uniform(TOP, H - BOT)), 1, 1); }
    if (o.rays) {
      ctx.fillStyle = C(GOLD, 34 / 255);
      for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; polyPath(ctx, [[240, 120], [240 + Math.cos(a - 0.04) * 400, 120 + Math.sin(a - 0.04) * 400], [240 + Math.cos(a + 0.04) * 400, 120 + Math.sin(a + 0.04) * 400]]); ctx.fill(); }
    }
    const z = o.z || 1;
    ctx.save();
    if (z !== 1) { ctx.translate(W / 2 - MU_X * z, H / 2 - (o.cy || 130) * z); ctx.scale(z, z); }
    hungEarth(ctx, o.earth || 0, t);
    nebuta(ctx, MU_X, MU_BOT, MU_HH, o.mu, o.fan, t, o.sil || 0);
    ctx.restore();
  };
  const reveal = (ctx, t) => {
    blackStage(ctx, t, 0.15 + 0.2 * ease((t - REV.go) / 6) - 0.2 * ease((t - REV.out) / 1.2));
    const P = muPts(), fan = t < REV.sail ? -1 : t - REV.sail;
    nebuta(ctx, MU_X, MU_BOT, MU_HH, 0, fan, t, ease((t - REV.sail - 0.6) / 2.0)); // 帆の光が強まるほど、影の武者が浮かぶ
    if (t >= REV.out + 1.4) return;
    const a0 = Math.min(1, t / 1.2); // 暗転の中に、ろうそくが灯っていく
    P.forEach((p, j) => {
      const k = ease((t - REV.go - p.dl) / FLY);
      if (k <= 0) { if (j < P.length * a0) flame(ctx, p.sx, p.sy, p.ss, t, j); return; }
      const off = ease((t - REV.out - (j % 7) * 0.09) / 0.6); // 人の形になった火が、ふっと消える
      if (off >= 1) return;
      const x = p.sx + (p.tx - p.sx) * k, y = p.sy + (p.ty - p.sy) * k - Math.sin(k * Math.PI) * 40;
      flame(ctx, x, y, Math.max(0.45, p.ss * (1 - 0.4 * k)) * (1 - off), t, j, false);
    });
  };
  // 見得(D917): 拍子木で切りかわる 4 つの姿。1〜3 は逆光のシルエット、2 で釣りものの地球が下りる(D962)、3 は胸に寄って命の粒
  // 4 の名のりの拍子木ひとつで、武者に一気に火がともる(D966)
  const MIE = [
    (ctx, t) => stage10(ctx, t, { mu: 0, sil: 1, fan: Infinity }), // 人類の守護者
    (ctx, t) => stage10(ctx, t, { mu: 0, sil: 1, fan: Infinity, earth: Math.min(1, t / 1.8) }), // 超越に至った地球存続への意志
    (ctx, t) => stage10(ctx, t, { mu: 0, sil: 1, fan: Infinity, earth: 1, z: 1.9, cy: 120, dots: true }), // 数多の命を捧げた決戦兵器
    (ctx, t) => stage10(ctx, t, { mu: 1, fan: Infinity, earth: 1, rays: true }), // 我が名はステーブル
  ];
  const SLIDE = 0.14, MIE_LEN = 2.4;
  const mie = (ctx, t, k) => {
    if (t < SLIDE) return k > 0 ? MIE[k - 1](ctx, MIE_LEN + t) : reveal(ctx, REV_T);
    MIE[k](ctx, t - SLIDE);
    if (k === 3) { if (t < SLIDE + 0.6) fade(ctx, [255, 240, 200], 0.85 * (1 - ease((t - SLIDE) / 0.6))); } // 火がともる瞬間の光
    else if (t < SLIDE + 0.13) fade(ctx, GOLD, 0.35 * (1 - (t - SLIDE) / 0.13)); // 拍子木の瞬間の照り
  };
  // 終わり(D983・D984): 名のりの見得のまま、群れの影の幕を背に、拍子木で定式幕が閉まる。引いて、人形劇の緞帳が下りる
  const STEPS = (() => { const s = [0]; while (s[s.length - 1] < 3.0) s.push(s[s.length - 1] + Math.max(0.1, 0.6 - 0.1 * (s.length - 1))); return s.slice(1); })();
  // 名のりのあと(todo 422、D983。D982 の影絵をやめる): ねぶたは自分で光るので影にならない。、武者は灯ったまま群れの影の幕を背に立ち、拍子木で上手から定式幕が走って閉まる
  const JOSHIKI = [[30, 26, 24], [150, 72, 40], [26, 86, 54]]; // 舞台に向かって左から 黒・柿・萌葱
  const MAKU0 = 2 + STEPS[0], MAKU1 = 2 + STEPS[STEPS.length - 1]; // 柝頭で走りだし、刻みの最後で閉まりきる
  const joshiki = (ctx, p) => { // p: 0 開き 〜 1 閉じきり。幕は上手(右)から下手(左)へ
    if (p <= 0) return;
    const sw = Math.ceil(W / 9), x0 = Math.round(W - 9 * sw * p);
    for (let i = 0; i < 9; i++) {
      const xa = x0 + i * sw, xb = Math.min(W, xa + sw);
      if (xa >= W) break;
      const c = JOSHIKI[i % 3];
      ctx.fillStyle = C(c); ctx.fillRect(xa, 0, xb - xa, H);
      for (let f = 0; f < sw; f += 9) { // ひだ
        const xx = xa + f; if (xx >= W) break;
        ctx.fillStyle = C(c.map((v) => v * 0.72)); ctx.fillRect(xx + 6, 0, 2, H);
        ctx.fillStyle = C(c.map((v) => Math.min(255, v * 1.18 + 6))); ctx.fillRect(xx + 2, 0, 2, H);
      }
    }
    if (p < 1) { ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(x0 - 3, 0, 3, H); } // 走る幕の端の影
  };
  const advanceCore = (ctx, t) => {
    onScreen(ctx, 0.75, (sw, sh) => swarm(ctx, sw / 2, 40 + 20 * Math.min(1, t / 2.5), 90 + 90 * Math.min(1, t / 2.5), t, SHADOW, true, 9, 40));
    nebuta(ctx, MU_X, MU_BOT, MU_HH, 1, Infinity, t);
    const u = cl((t - MAKU0) / (MAKU1 - MAKU0));
    joshiki(ctx, u * u * (3 - 2 * u));
  };
  const BRIDGE = 1.0, END_ADV = 5.8 + BRIDGE, END_CUR = 5.7; // 引いて、人形劇の緞帳が下りて 1.2 秒
  const bridgeLayer = mk(W, H);
  const advance = (ctx, t) => { // はじめの 1 秒: 名のりの放射の光と地球が引いて、舞台の照明にもどる
    if (t < BRIDGE) {
      advanceCore(ctx, 0);
      const x = bridgeLayer.getContext("2d"); MIE[3](x, MIE_LEN + 1.6 + t);
      ctx.globalAlpha = 1 - ease(t / BRIDGE); ctx.drawImage(bridgeLayer, 0, 0); ctx.globalAlpha = 1; return;
    }
    advanceCore(ctx, t - BRIDGE);
  };
  // 入れ子(todo 423、D984): 定式幕が閉まりきったら、カメラが引いて人形劇の舞台の額縁が見え、人形劇の緞帳(赤)が上から下りる
  const PULL = [0.4, 2.2], DROP = [2.5, 4.5], PULL_S = 0.6, PULL_CY = (TOP + H - BOT) / 2;
  const innerLayer = mk(W, H);
  const proscenium = (ctx, ox, oy, ow, oh, s) => { // 人形劇の舞台: 額縁、上の水引幕、下の蹴込みと足もとの明かり。外は暗いスタジオ
    const fw = 16 * s, vh = 20 * s;
    ctx.fillStyle = "rgb(12,10,14)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgb(70,34,22)"; ctx.fillRect(ox - fw, oy - fw - vh, ow + 2 * fw, oh + 2 * fw + vh); // 木の額縁
    ctx.fillStyle = "rgb(98,52,30)"; ctx.fillRect(ox - fw + 2 * s, oy - fw - vh + 2 * s, ow + 2 * fw - 4 * s, 3 * s);
    ctx.fillStyle = "rgb(200,160,80)"; ctx.fillRect(ox - 3 * s, oy - vh - 3 * s, ow + 6 * s, oh + vh + 6 * s); // 金の縁
    ctx.fillStyle = "rgb(40,20,14)"; ctx.fillRect(ox - 1.5 * s, oy - vh - 1.5 * s, ow + 3 * s, oh + vh + 3 * s);
    ctx.fillStyle = "rgb(30,26,40)"; ctx.fillRect(ox - fw - 40 * s, oy + oh + fw, ow + 2 * fw + 80 * s, 60 * s); // スタジオの床
    for (let i = 0; i < 9; i++) { const lx = ox + ow * (i + 0.5) / 9; glowDot(ctx, lx, oy + oh + fw * 0.5, 3 * s); } // 足もとの明かり
  };
  const glowDot = (ctx, x, y, r) => { ctx.fillStyle = "rgba(255,210,120,0.25)"; ctx.fillRect(x - 2 * r, y - r, 4 * r, 2 * r); ctx.fillStyle = "rgb(255,226,150)"; ctx.fillRect(x - r / 2, y - r / 3, r, r * 0.67); };
  const valance = (ctx, ox, oy, ow, s) => { // 水引幕(赤、すそは金のふさ)
    const vh = 20 * s;
    ctx.fillStyle = "rgb(124,20,30)"; ctx.fillRect(ox, oy - vh, ow, vh);
    for (let x = 0; x < ow; x += 24 * s) { ctx.fillStyle = "rgb(150,30,40)"; ctx.fillRect(ox + x + 4 * s, oy - vh, 6 * s, vh); }
    ctx.fillStyle = "rgb(200,160,80)"; ctx.fillRect(ox, oy - 3 * s, ow, 2 * s);
  };
  const dropCurtain = (ctx, ox, oy, ow, oh, s, u) => { // 人形劇の緞帳: 上から下りる赤い幕
    if (u <= 0) return;
    const h = oh * u;
    ctx.fillStyle = "rgb(110,18,28)"; ctx.fillRect(ox, oy, ow, h);
    for (let x = 0; x < ow; x += 12 * s) { ctx.fillStyle = "rgb(150,34,44)"; ctx.fillRect(ox + x, oy, 4 * s, h); ctx.fillStyle = "rgb(70,10,18)"; ctx.fillRect(ox + x + 7 * s, oy, 2 * s, h); }
    ctx.fillStyle = "rgb(200,160,80)"; ctx.fillRect(ox, oy + h - 3 * s, ow, 3 * s); // すその金
  };
  const curtain = (ctx, t) => {
    const k = ease((t - PULL[0]) / (PULL[1] - PULL[0])), s = 1 - (1 - PULL_S) * k;
    const ow = W * s, oh = H * s, ox = W / 2 - ow / 2, oy = PULL_CY - (PULL_CY) * s;
    const ix = innerLayer.getContext("2d"); joshiki(ix, 1);
    // 額縁の開口は、引く前の画面の見えている所(上下の黒い帯の内側)
    const ay = oy + TOP * s, ah = (H - TOP - BOT) * s, apron = 16 * s; // 引くと、定式幕の手前に人形劇の舞台の床(張り出し)が見えてくる
    proscenium(ctx, ox, ay, ow, ah + apron, s);
    ctx.drawImage(innerLayer, 0, TOP, W, H - TOP - BOT, ox, ay, ow, ah);
    ctx.fillStyle = "rgb(150,98,56)"; ctx.fillRect(ox, ay + ah, ow, apron); // 床板
    for (let x = 0; x < ow; x += 20 * s) { ctx.fillStyle = "rgb(110,68,38)"; ctx.fillRect(ox + x, ay + ah, 1.5 * s, apron); }
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(ox, ay + ah, ow, 3 * s); // 幕のすその影
    dropCurtain(ctx, ox, ay, ow, ah, s, ease((t - DROP[0]) / (DROP[1] - DROP[0])));
    valance(ctx, ox, ay, ow, s);
  };
  const M0 = 5 + REV_T, E0 = M0 + 4 * MIE_LEN + 1.6;
  const CUT10 = [[0, 5, doorFall], [5, M0, reveal]];
  for (let i = 0; i < 4; i++) CUT10.push([M0 + i * MIE_LEN, M0 + (i + 1) * MIE_LEN + (i === 3 ? 1.6 : 0), (ctx, t) => mie(ctx, t, i)]);
  CUT10.push([E0, E0 + END_ADV, advance], [E0 + END_ADV, E0 + END_ADV + END_CUR, curtain]);
  // ---- 通し(full.py の PARTS)。[長さ, 絵(場面の中の秒)] ----
  const cuts = (list, rel) => (ctx, t) => { for (const [a, b, f] of list) if (t < b || b === list[list.length - 1][1]) return f(ctx, rel ? t - a : t); };
  const seq = (parts) => { const out = []; let a = 0; for (const [d, f] of parts) { out.push([a, a + d, f]); a += d; } return out; };
  const PARTS = [
    [14, cuts([[0, 5, (c, t) => cam1Shadow(c, t, 0)], [5, 10, (c, t) => cam1Shadow(c, t, 1)], [10, 14, (c, t) => cam1Shadow(c, t, 2)]])], // 0 星を消す群れ(影絵)
    [18, cuts([[0, 4.5, cam1Open], [4.5, 7.5, cam3Open], [7.5, 12.5, (c, t) => cam1Room(c, t - 7.5)], [12.5, 18, cam2Room]])], // 1・2 扉が開く、受信室
    [24, cuts([[0, 5, harbor1], [5, 9, (c, t) => harbor2(c, t, BANDP, [30, 120, 230, 240])], [9, 13, (c, t) => harbor2(c, t, PEOPLEP, [260, 120, 460, 240])], [13, 17, harbor3], [17, 24, harbor1]])], // 3 壮行(「軍艦」の「真鉄のその艦」まで。D974、12-04)
    [16, cuts([[0, 5, (c, t) => space1(c, t, 0)], [5, 10.5, (c, t) => space2(c, t - 5)], [10.5, 16, (c, t) => space1(c, t - 10.5, 1)]])], // 4 艦長アルファ
    [4, cam2Room], // 5 版の番号
    [8, cam1FallShadow], // 6 1997.12.31(影絵)
    [P789.reduce((a, [d]) => a + d, 0), cuts(seq(P789), true)], // 7〜9
    [E0 + END_ADV + END_CUR, cuts(CUT10, true)], // 10 名のりと見得、幕
  ];
  const SHOW = seq(PARTS);
  const LEN = SHOW[SHOW.length - 1][1];
  const START = Object.fromEntries(["s0", "s12", "s3", "s4", "s5", "s6", "s789", "s10"].map((k, i) => [k, SHOW[i][0]]));
  const ready = () => ["sds_harbor", "sds_ship", "sds_sail", "sds_room", "sds_earth", "sds_door", "sds_space", "sds_board", "sds_shadow", "sds_weapon", "sds_musha", "sds_fansail", "sds_pup_close", "sds_pup_far", "sds_pup_room"].every((k) => im(k));

  // 本編を描く(t は本編の中の秒)。絵が読めるまでは黒
  const draw = (ctx, t, img) => {
    IMG = img || IMG;
    if (!ready()) return fillAll(ctx, [0, 0, 0]);
    const p = SHOW.find(([, b]) => t < b) || SHOW[SHOW.length - 1];
    p[2](ctx, Math.min(t, LEN - 0.001) - p[0]);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, TOP); ctx.fillRect(0, H - BOT, W, BOT); // 舞台の額縁(上と下の黒い帯)
  };

  // ---- 音の表(試しの sds_sound/cues.py の書き出し)。[本編の中の秒, 楽器, ...引数]。行進曲は 1 音ずつに開く ----
  const CUES = [[0,"drone",14,33,0.1],[1.287,"ping",96,0.03],[2.034,"ping",95,0.03],[2.517,"ping",94,0.03],[3.275,"ping",93,0.03],[4.072,"ping",92,0.03],[4.892,"ping",91,0.03],[5,"rumble",9,0.18],[5.709,"ping",90,0.03],[6.335,"ping",89,0.03],[7.18,"ping",88,0.03],[7.774,"ping",87,0.03],[8.564,"ping",86,0.03],[9.283,"ping",85,0.03],[10.157,"ping",84,0.03],[10.958,"ping",83,0.03],[11.537,"ping",82,0.03],[12.388,"ping",81,0.03],[15,"whoosh",2,0.08],[15.2,"glock",72,0.05],[15.42,"glock",76,0.05],[15.64,"glock",79,0.05],[15.86,"glock",84,0.05],[16.08,"glock",88,0.05],[16.3,"glock",91,0.05],[17,"pad",[72,79,84],4.5,0.03,"sine"],[21.5,"tty",3],[21.8,"morse",4.4],[26.5,"pad",[57,60,64,69],5.5,0.04],[32,"march"],[56,"pad",[48,55,62,67],16,0.035,"sine",0.25],[61,"ping",84,0.025],[61.3,"ping",91,0.025],[61.6,"ping",93,0.025],[61.9,"ping",84,0.025],[62.2,"ping",88,0.025],[62.5,"ping",86,0.025],[62.8,"ping",96,0.025],[63.1,"ping",86,0.025],[63.4,"ping",91,0.025],[63.7,"ping",88,0.025],[64,"ping",93,0.025],[64.3,"ping",86,0.025],[64.6,"ping",84,0.025],[64.9,"ping",93,0.025],[65.2,"ping",88,0.025],[65.5,"ping",96,0.025],[65.8,"ping",86,0.025],[66.1,"ping",91,0.025],[69,"whoosh",0.9,0.06],[70.2,"whoosh",0.9,0.06],[71.4,"whoosh",0.9,0.06],[72,"tty",1.5],[72,"pad",[57,60,64],4.2,0.03,"sine"],[76,"rumble",7,0.35],[76.1,"whoosh",2.3,0.12],[78.5,"stasis",0.06],[83,"crash",0.45]];
  // 7〜10 は、場面の長さから計算する(cues.py と同じ)
  (() => {
    const q = (t, ...a) => CUES.push([Math.round(t * 1000) / 1000, ...a]);
    const S789 = START.s789, S10 = START.s10, c789 = seq(P789).map(([a]) => S789 + a);
    const [t7a, t7b, t7c, t7d] = c789;
    q(t7a + 0.5, "pad", [60, 64, 67], 2.5, 0.03);
    let x = 0, dur = 1.2;
    while (x < 5) { for (let k = 0; k < 3; k++) { if (x < 5) { q(t7b + x, "tick", 0.1); q(t7b + x, "bd", 0.25); } x += dur; } dur *= 0.7; }
    for (let i = 1; i < 15; i++) { const t = t7c + i / 2.6; if (t < t7d) { q(t, "thump", 0.35); q(t, "tick", 0.06); } }
    q(t7d, "pad", [55, 62, 67], 4, 0.03, "sine");
    const [t8a, t8b] = [c789[4], c789[5]], N = SAILS.length, PENTA = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96];
    for (let k = 0; k < N; k++) { const t = (k * 5) / (N * 1.1); if (t < 6) q(t8a + t, "glock", PENTA[Math.min(k, PENTA.length - 1)], 0.045); }
    q(t8a, "pad", [48, 55, 64], 6, 0.03);
    q(t8b, "crackle", 4, 0.1); q(t8b, "drone", 4, 31, 0.08);
    const t9 = c789.slice(6);
    q(t9[0], "pad", [52, 59, 64, 68], 5, 0.04);
    q(t9[1], "pad", [52, 53, 59, 60, 66], 5, 0.035, "sawtooth");
    q(t9[1] + 0.5, "whoosh", 4, 0.05, false);
    q(t9[2], "pad", [48, 55, 64, 67, 72], 4.5, 0.045);
    q(t9[2] + 4.0, "timp", 0.5);
    q(t9[2] + BRK.crack, "tick", 0.05); q(t9[2] + BRK.crack + 0.35, "tick", 0.06); // 電球にひび
    q(t9[2] + BRK.shatter, "cym", 0.06); [96, 100, 103, 98, 105].forEach((m, i) => q(t9[2] + BRK.shatter + i * 0.07, "ping", m, 0.025)); // 割れる
    q(t9[2] + BRK.shatter + 0.1, "whoosh", BRK.rise + 0.4, 0.06); q(t9[2] + BRK.shatter + 0.2, "crackle", 3.2, 0.03); // 火が立つ
    const r = LCG(2);
    for (let i = 0; i < 40; i++) q(t9[3] + i * 0.11, "ping", r.choice([88, 91, 93, 96, 98, 100]), 0.02);
    q(t9[4], "choir", [60, 64, 67, 72], 4.5, 0.05);
    q(S10, "crackle", 4.3, 0.12); q(S10, "rumble", 4.3, 0.2);
    q(S10 + 3.0, "whoosh", 1.3, 0.12);
    const r0 = S10 + 5.0, rg = r0 + REV.go, rf = r0 + REV.out, rsl = r0 + REV.sail; // 暗転 / 火が飛ぶ / 火が消える / 帆
    q(r0, "drone", REV_T + 1, 26, 0.12);
    q(r0 + 0.2, "crackle", REV.out - 0.2, 0.035); // ろうそくのはぜる音
    q(r0 + 0.2, "pad", [48, 55, 60], REV.go + 1, 0.02, "sine");
    const rp = LCG(3);
    for (let i = 0; i < 44; i++) q(rg + 0.4 + i * 0.13, "ping", rp.choice([84, 86, 88, 91, 93, 96]), 0.016); // 火が武者に吸いこまれる
    q(rf, "whoosh", 0.9, 0.07, false); // 火がふっと消える
    q(rsl + 1.4, "pad", [43, 50, 55, 59, 62], 2.8, 0.05, "sawtooth", 0.9); // 逆光に影が浮かぶ
    q(rsl + 2.0, "timp", 1.2);
    [...FAN].sort((a, b) => a.at - b.at).forEach((f, k) => { if (k % 2 === 0) q(rsl + f.at, "glock", PENTA[Math.min(PENTA.length - 1, k >> 1)], 0.04); }); // 帆が灯る
    const m0 = S10 + M0;
    for (let i = 0; i < 4; i++) {
      q(m0 + i * MIE_LEN + SLIDE, "hyoshigi", 0.6);
      if (i === 1) q(m0 + i * MIE_LEN + SLIDE, "whoosh", 1.8, 0.05, false); // 釣りものの地球が下りる
      if (i < 3) q(m0 + i * MIE_LEN + SLIDE, "pad", [43 + i * 2, 50 + i * 2, 55 + i * 2], 2.2, 0.035, "sawtooth", 0.05);
    }
    const tn = m0 + 3 * MIE_LEN + SLIDE, e0 = S10 + E0 + BRIDGE, tw = e0 + MAKU1; // 我が名はステーブル: 全光、金管と合唱 / 定式幕が閉まりきる時刻
    q(tn, "cym", 0.15); q(tn, "bd", 0.7); q(tn, "whoosh", 0.5, 0.14); // 一気に火がともる
    q(tn, "choir", [55, 59, 62, 67, 71], tw - tn, 0.06);
    for (const m of [55, 59, 62, 67]) q(tn, "brass", m, 4.0, 0.07);
    q(tn, "tuba", 31, 4.0, 0.18);
    q(e0 - BRIDGE, "rumble", 5.2 + BRIDGE, 0.25);
    for (const s of STEPS) { q(e0 + 2 + s, "hyoshigi", 0.45); q(e0 + 2 + s, "bd", 0.3); }
    q(e0 + MAKU0, "whoosh", MAKU1 - MAKU0, 0.05, false); // 定式幕が走る(D983)
    q(e0 - BRIDGE + END_ADV + DROP[0], "whoosh", DROP[1] - DROP[0], 0.05, false); // 人形劇の緞帳が下りる(D984)
  })();
  // 行進曲「軍艦」(瀬戸口藤吉、D974)。2 分の 2 拍子、2 分音符 = 120 で 1 小節 1 秒。前奏 4 小節、主題 16 小節、「真鉄のその艦」4 小節で、場面 3 の 24 秒。
  // 旋律はトランペット 1 の実音(docs/record/2026-12-04/gunkan/ のパート譜)。低音と打楽器は、その和音で書いた。
  // 21〜24 小節「真鉄のその艦」を港の引きで鳴らしながら遠ざかり、場面 4 に切りかわるときには聞こえない(12-04 監督「まがねのそのふね のところまで前の画面をひっぱって、音楽がきえ、次の画面に」)
  const marchCues = (t0) => {
    const out = [], q = 0.25; // 4 分音符 = 0.25 秒
    const fade = (t) => { const u = Math.min(1, Math.max(0, (t - (t0 + 15)) / 9)); return (1 - u) * (1 - u); }; // 16 小節目から 9 秒かけてなめらかに小さくし(耳に合わせて 2 乗)、場面 4 に切りかわる 24 秒で聞こえなくなる
    const I = (t, k, ...a) => { const f = fade(t); if (f > 0.02) out.push([Math.round(t * 1000) / 1000, k, ...a.map((v, i) => (i === a.length - 1 && typeof v === "number" && v < 1 ? v * f : v))]); };
    // [音, 4 分音符いくつ]。null は休み
    const MEL = [[77, 2], [79, 2], [77, 1], [64, 0.5], [65, 0.5], [70, 1], [74, 1], [72, 1], [73, 1], [74, 1], [76, 1], [77, 1], [null, 3], // 前奏 1〜4
      [60, 1.5], [69, 0.5], [69, 1], [69, 1], [69, 1], [70, 1], [69, 1], [67, 1], [67, 1.5], [65, 0.5], [67, 1.5], [69, 0.5], [67, 2], [null, 2], // 5〜8 守るも攻むるも黒鉄の
      [60, 1.5], [67, 0.5], [67, 1], [67, 1], [67, 1], [69, 1], [67, 1], [65, 1], [65, 1.5], [60, 0.5], [65, 1.5], [67, 0.5], [69, 2], [null, 2], // 9〜12
      [60, 1.5], [69, 0.5], [69, 1], [69, 1], [69, 1], [70, 1], [69, 1], [67, 1], [67, 1.5], [69, 0.5], [72, 1], [65, 1], [72, 3], [null, 1], // 13〜16
      [72, 1.5], [74, 0.5], [77, 1], [74, 1], [72, 1.5], [74, 0.5], [72, 1], [69, 1], [67, 1], [72, 1], [67, 1], [72, 1], [65, 1], [null, 1], [60, 1.5], [60, 0.5], // 17〜20
      [72, 0.5], [null, 0.5], [72, 0.5], [null, 0.5], [69, 0.5], [null, 0.5], [69, 0.5], [null, 0.5], [69, 0.5], [null, 0.5], [69, 0.5], [null, 0.5], [67, 0.5], [null, 0.5], [69, 0.5], [null, 0.5], // 21〜22 真鉄の
      [67, 0.5], [null, 0.5], [67, 0.5], [null, 0.5], [65, 0.5], [null, 0.5], [65, 0.5], [null, 0.5], [65, 0.5], [null, 0.5], [60, 0.5], [null, 0.5], [60, 0.5], [null, 0.5], [62, 0.5], [null, 0.5]]; // 23〜24 その艦
    const FM = [5, 7, 9, 10, 0, 2, 4]; // ヘ長調の音階
    const third = (m) => { const i = FM.indexOf(m % 12); for (const d of [3, 4]) if (i >= 0 && FM.indexOf((m - d) % 12) === (i + 5) % 7) return m - d; return m - 3; };
    let x = t0;
    for (const [m, n] of MEL) {
      const d = n * q;
      if (m !== null) {
        const intro = x < t0 + 4, v = intro ? 0.13 : 0.1;
        I(x, "brass", m, d * 0.9, v); I(x, "brass", m + 12, d * 0.9, v * 0.35); // 旋律(トランペットと、上の笛)
        if (x >= t0 + 4) I(x, "brass", third(m), d * 0.9, 0.06); // 3 度下の内声
        I(x, "glock", m + 24, 0.03);
      }
      x += d;
    }
    // 低音(チューバ)。前奏はファゴットの動き、主題は小節の頭と 3 拍目(和音の根音と 5 度)
    const BASS = [[[41, 2], [40, 2]], [[41, 1], [null, 3]], [[48, 1], [46, 1], [45, 1], [43, 1]], [[41, 1], [null, 1], [36, 1], [null, 1]],
      "F", "FC", "C", "C", "C", "C", "F", "F", "F", "FC", "CF", [[36, 1], [37, 1], [38, 1], [40, 1]], [[41, 3], [34, 1]], [[36, 3], [36, 1]], "C", "F", [[41, 1], [null, 1], [36, 1], [null, 1]], [[41, 1], [null, 1], [40, 1], [null, 1]], [[38, 1], [null, 1], [31, 1], [null, 1]], [[36, 1], [null, 3]]];
    const ROOT = { F: [41, 36], C: [36, 43] };
    BASS.forEach((b, bar) => {
      const t = t0 + bar;
      if (typeof b === "string") { const r1 = ROOT[b[0]], r2 = ROOT[b[1] || b[0]]; I(t, "tuba", r1[0], 0.4, 0.2); I(t + 0.5, "tuba", b[1] ? r2[0] : r1[1], 0.4, 0.2); }
      else { let y = t; for (const [m, n] of b) { if (m !== null) I(y, "tuba", m, n * q * 0.9, 0.2); y += n * q; } }
    });
    // 打楽器: 前奏は大太鼓とシンバルで頭を打ち、主題は大太鼓が拍、小太鼓が裏
    I(t0, "cym", 0.12); I(t0, "bd", 0.6); I(t0 + 0.5, "cym", 0.1); I(t0 + 0.5, "bd", 0.55); I(t0 + 1, "bd", 0.5); I(t0 + 3, "bd", 0.5);
    for (let k = 0; k < 8; k++) I(t0 + 2 + k * 0.125, "snare", 0.05 + k * 0.012); // 3 小節目の小太鼓の連打(だんだん強く)
    for (let bar = 4; bar < 24; bar++) {
      const t = t0 + bar;
      I(t, "bd", 0.4); I(t + 0.5, "bd", 0.3); I(t + 0.25, "snare", 0.1); I(t + 0.75, "snare", 0.1);
      if (bar % 4 === 0) I(t, "cym", 0.08);
    }
    return out;
  };
  const ALL = CUES.flatMap((c) => (c[1] === "march" ? marchCues(c[0]) : [c])).sort((a, b) => a[0] - b[0]);

  // 重い下ごしらえ(ぼかし、火の行き先)を前もって作る。フレーバーのあいだに呼ぶ
  const warm = (img) => {
    IMG = img || IMG;
    if (!ready() || cache.has("musil")) return;
    blurbg("sds_room", [200, 110, 400, 230], 0.5); blurbg("sds_harbor", [30, 120, 230, 240], 0.55); blurbg("sds_harbor", [260, 120, 460, 240], 0.55);
    blurbg("sds_harbor", [140, 20, 380, 164], 0.8); blurbg("sds_space", [120, 60, 360, 204], 0.6);
    muPts(); muSil();
  };
  return { draw, warm, LEN, START, CUES: ALL, M0, E0, MIE_LEN };
})();
