// 断片: 荒川の鈴木商店。テレビのメニューの「クソUI」(todo 401、D914)。
// 監督の言葉: 「デザインを学んだ事がない奴がクリップアートで作った、フォントがバラバラで意味不明なグラデーションがかかってるクソUI」
// ゲームの窓と字の決まり(窓はどれも同じ形)の、ここだけの例外。字はゲームのドットの字(bogiPix.glyphs)を伸ばす・傾ける・太らせる・袋文字にして、書体をバラバラに見せる(ブラウザの字は使わない)。
// クリップアートは PixelLab の絵(docs/record/2026-12-02/tvmenu_dasai/gen/a2_00.png)から雑に切り抜いた tv_kuso_jup.png、tv_kuso_sail.png。
// D918: 調べると先に言葉の画面(screen "sub")、選ぶと番組メニュー(screen "main")。メニューの字は選んだ言葉(sub: ru / la / ja)。番組は時系列の順(深宇宙艦隊 → 木星)。
// suzuki_tv.js より前に読む。STM.draw(ctx, ox, oy, st, img): st = { screen: "main" | "sub", sel, t, sub }、img は絵の名前から絵を返す
"use strict";
const STM = (() => {
  const W = 480, H = 288;
  // 書体(と呼ぶにはひどいもの)。どれも bogiPix の 1 倍の字を土台にする
  const mask = (s) => window.bogiPix.glyphs(s, "#ffffff");
  // 字の形に、塗りを流しこんだキャンバスを作る(fill はキャンバスの 2D 文脈に塗る関数)
  const paint = (src, fill) => {
    const c = document.createElement("canvas");
    c.width = src.width;
    c.height = src.height;
    const x = c.getContext("2d");
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = "source-in";
    fill(x, c.width, c.height);
    return c;
  };
  const grad = (cols, vertical = true) => (x, w, h) => {
    const g = vertical ? x.createLinearGradient(0, 0, 0, h) : x.createLinearGradient(0, 0, w, 0);
    cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  };
  const solid = (c) => (x, w, h) => {
    x.fillStyle = c;
    x.fillRect(0, 0, w, h);
  };
  // 置く: sx, sy は横と縦の倍率、skew は傾き(行ごとにずらす)、out はふちの色、shadow は影のずれ
  const put = (ctx, s, x, y, o) => {
    if (!window.bogiPix || !s) return;
    const m = mask(s);
    const sx = o.sx || 1, sy = o.sy || 1;
    const draw = (cv, dx, dy) => {
      if (o.skew) {
        // 傾き: 1 ドットの行ごとに右へずらす
        for (let r = 0; r < cv.height; r++) {
          const off = Math.round((cv.height - r) * o.skew * sx);
          ctx.drawImage(cv, 0, r, cv.width, 1, Math.round(x + dx + off), Math.round(y + dy + r * sy), cv.width * sx, sy);
        }
      } else ctx.drawImage(cv, Math.round(x + dx), Math.round(y + dy), cv.width * sx, cv.height * sy);
    };
    const sm = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    if (o.shadow) draw(paint(m, solid(o.shadowCol || "rgba(0,0,0,0.6)")), o.shadow[0], o.shadow[1]);
    if (o.out) {
      const oc = paint(m, solid(o.out));
      const k = o.outW || 1;
      for (const [dx, dy] of [[-k, 0], [k, 0], [0, -k], [0, k], [-k, -k], [k, k], [-k, k], [k, -k]]) draw(oc, dx * Math.max(1, sx / 2), dy * Math.max(1, sy / 2));
    }
    const body = paint(m, o.fill || solid("#fff"));
    draw(body, 0, 0);
    if (o.bold) draw(body, Math.max(1, sx / 2), 0);
    if (o.hollow) draw(paint(m, solid(o.hollow)), sx > 1 ? 1 : 0, sy > 1 ? 1 : 0);
    ctx.imageSmoothingEnabled = sm;
  };
  const w = (s, sx = 1) => (window.bogiPix ? window.bogiPix.width(s) * sx : 0);

  // 立体のボタン(左上が明るく、右下が暗い、ワープロの飾り枠ふう)
  const button = (ctx, x, y, bw, bh, cols, bev) => {
    const g = ctx.createLinearGradient(x, y, x + bw * 0.3, y + bh);
    cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fillRect(x + 7, y + 9, bw, bh); // 遠すぎる影
    ctx.fillStyle = g;
    ctx.fillRect(x, y, bw, bh);
    ctx.fillStyle = bev[0];
    ctx.fillRect(x, y, bw, 3);
    ctx.fillRect(x, y, 3, bh);
    ctx.fillStyle = bev[1];
    ctx.fillRect(x, y + bh - 3, bw, 3);
    ctx.fillRect(x + bw - 3, y, 3, bh);
  };
  // 意味のないグラデーション: ななめの段々(7 段)に、よそから来たピンクのしみ
  const bg = (ctx, t) => {
    const C = ["#1fa7a0", "#45b98a", "#8cc96a", "#d6c64a", "#eea43a", "#f07a2c", "#e0502a"];
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = C[i];
      ctx.beginPath();
      const a = i * 110 - 140, b = a + 112;
      ctx.moveTo(a, 0); ctx.lineTo(b, 0); ctx.lineTo(b - 160, H); ctx.lineTo(a - 160, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = "#e0502a";
    ctx.fillRect(560 - 160, 0, W, H);
    const g = ctx.createRadialGradient(330, 220, 10, 330, 220, 160);
    g.addColorStop(0, "rgba(255, 60, 200, 0.85)");
    g.addColorStop(0.5, "rgba(255, 60, 200, 0.35)");
    g.addColorStop(1, "rgba(255, 60, 200, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // 安いきらきら(大きさも向きもそろわない)
    const st = [[30, 40, 3], [210, 22, 2], [440, 60, 4], [380, 30, 2], [20, 250, 2], [300, 130, 3], [455, 270, 3], [170, 270, 2]];
    st.forEach(([x, y, r], i) => {
      const k = r + Math.round(Math.sin(t * 4 + i) * 1);
      ctx.fillStyle = i % 2 ? "#fffbe0" : "#ffffff";
      ctx.fillRect(x - k, y, k * 2 + 1, 1);
      ctx.fillRect(x, y - k, 1, k * 2 + 1);
    });
  };
  // クリップアート(雑に切り抜いた木星と帆)
  const clip = (ctx, img, x, y, sc, rot) => {
    if (!img || !img.width) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    ctx.fillStyle = "rgba(40, 0, 60, 0.45)";
    ctx.fillRect(-img.width * sc / 2 + 10, -img.height * sc / 2 + 12, img.width * sc, img.height * sc); // 四角い影(切り抜きを無視している)
    ctx.drawImage(img, -img.width * sc / 2, -img.height * sc / 2, img.width * sc, img.height * sc);
    ctx.restore();
  };

  // 見出しと選択肢(それぞれ別の「書体」)
  const RAINBOW = grad(["#ff2a2a", "#ffae00", "#fff200", "#2ad400", "#00a8ff", "#a23cff"]);
  // 番組メニュー: 時系列の順(D918)。ボタンは書体と色ごと番組についていき、置き場所は今のまま。prog は番組の番号
  const MAIN = [
    { prog: 1, s: { ja: "深宇宙艦隊", ru: "Флот дальнего космоса", la: "Classis spatii profundi" }, x: 196, y: 82, bw: 196, bh: 34, cols: ["#2a3cff", "#fff23a"], bev: ["#b0c0ff", "#4a4000"], f: { sx: 2, sy: 2, skew: 0.35, fill: solid("#ff2ad4"), out: "#ffffff" } },
    { prog: 0, s: { ja: "木星衛星軌道", ru: "Орбита спутников Юпитера", la: "Orbita satellitum Iovis" }, x: 224, y: 132, bw: 238, bh: 38, cols: ["#3df03a", "#ff2a6d"], bev: ["#c8ffb0", "#6a0030"], f: { sx: 2, sy: 2, fill: grad(["#fffb00", "#ff7a00"]), out: "#2a0050", shadow: [3, 3] } },
    { s: { ja: "やめる", ru: "Выключить", la: "Exstingue" }, x: 318, y: 236, bw: 92, bh: 26, cols: ["#c8c8c8", "#6a6a6a"], bev: ["#ffffff", "#2a2a2a"], f: { sx: 1, sy: 1, fill: solid("#d00000"), shadow: [1, 1], shadowCol: "#ffff00" } },
  ];
  const TITLE = { ja: "番組メニュー", ru: "Программы", la: "Programmata" };
  const BACK = { ja: "B　もどる", ru: "B  назад", la: "B  redi" };
  const SUB = [
    { s: "Русский", x: 180, y: 96, bw: 220, bh: 38, cols: ["#ffffff", "#2a5aff", "#ff2a2a"], bev: ["#ffffff", "#3a0000"], f: { sx: 2, sy: 2, fill: grad(["#00104a", "#ff0040"]), out: "#ffffff" } },
    { s: "Latina", x: 236, y: 146, bw: 160, bh: 36, cols: ["#d4af37", "#7a1a1a"], bev: ["#fff0a0", "#300000"], f: { sx: 2, sy: 2, skew: 0.45, fill: solid("#fff4c0"), out: "#3a1a00" } },
    { s: "日本語", x: 190, y: 196, bw: 150, bh: 40, cols: ["#ffffff", "#ff4a4a"], bev: ["#ffffff", "#600000"], f: { sx: 3, sy: 2, fill: RAINBOW, out: "#000000", outW: 1 } },
  ];

  const draw = (ctx, ox, oy, st, img) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
    bg(ctx, st.t);
    clip(ctx, img("tv_kuso_jup"), 96, 176, 0.9, -0.12);
    clip(ctx, img("tv_kuso_sail"), 132, 66, 0.75, 0.5 + Math.sin(st.t * 1.3) * 0.08);
    const sub = st.screen === "sub";
    // 見出し: 虹のワードアート(横に伸びて、ふちが 2 重)
    const L = st.sub || "ja";
    const title = sub ? "Язык・Lingua・言語" : TITLE[L];
    // 長い言葉の見出しは、横を縮め、それでも入らなければ左へずらす(画面の外は切らない)
    let tsx = 3;
    while (tsx > 1 && w(title, tsx) > W - 14) tsx--;
    const tx = Math.max(6, Math.min(172, W - 8 - w(title, tsx)));
    put(ctx, title, tx, 18, { sx: tsx, sy: 2, fill: RAINBOW, out: "#1a0040", outW: 2, shadow: [5, 6], shadowCol: "#00ffd0" });
    const items = sub ? SUB : MAIN;
    items.forEach((it, i) => {
      const on = i === st.sel;
      const wob = on ? Math.round(Math.sin(st.t * 10) * 2) : 0;
      button(ctx, it.x + wob, it.y, it.bw, it.bh, it.cols, it.bev);
      // 英語で長くなった字は、画面からはみ出さないところまで横に縮める(はみ出しはボタンまで。画面の外は切らない)
      const f = Object.assign({}, it.f);
      const s = typeof it.s === "string" ? it.s : it.s[L];
      while ((f.sx || 1) > 1 && w(s, f.sx) > W - it.x - 12) f.sx--;
      const tw = w(s, f.sx || 1);
      const th = 16 * (f.sy || 1);
      // それでも入らなければ、字だけ左へずらす(ボタンからはみ出すのはクソUIのうち)
      const sx0 = Math.min(it.x + wob + Math.round((it.bw - tw) / 2) - (f.skew ? 6 : 0), W - 10 - tw - (f.skew ? Math.round(16 * f.skew * (f.sx || 1)) : 0));
      put(ctx, s, sx0, it.y + Math.round((it.bh - th) / 2) + 2, f);
      // 選んでいる字幕に、手描きの星
      if (sub && st.sub === ["ru", "la", "ja"][i]) {
        ctx.fillStyle = "#fff200";
        const cx = it.x + it.bw - 6, cy = it.y + 4;
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const r = k % 2 ? 5 : 12, a = (k * Math.PI) / 5 - Math.PI / 2;
          ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
        ctx.fill();
        ctx.strokeStyle = "#ff00a0";
        ctx.stroke();
      }
    });
    // カーソル: 太った矢印が、ボタンからはみ出して点滅する
    const it = items[st.sel] || items[0];
    if (Math.sin(st.t * 8) > -0.4) {
      const ax = it.x - 44 + Math.round(Math.sin(st.t * 6) * 4), ay = it.y + it.bh / 2;
      const g = ctx.createLinearGradient(ax, ay - 12, ax, ay + 12);
      g.addColorStop(0, "#ff00ff");
      g.addColorStop(1, "#00ffff");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ax, ay - 6); ctx.lineTo(ax + 22, ay - 6); ctx.lineTo(ax + 22, ay - 14); ctx.lineTo(ax + 38, ay); ctx.lineTo(ax + 22, ay + 14); ctx.lineTo(ax + 22, ay + 6); ctx.lineTo(ax, ay + 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // 字幕の画面だけ: もどり方(小さすぎる字)
    if (!sub) put(ctx, BACK[L], Math.min(384, W - 6 - w(BACK[L])), 264, { sx: 1, sy: 1, fill: solid("#3a3a3a") });
    // ブラウン管の走査線
    ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
    for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);
    ctx.restore();
  };
  return { draw, MAIN, SUB, w };
})();
