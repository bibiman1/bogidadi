// 断片: 荒川の鈴木商店。テレビの 2 つ目の番組「深宇宙艦隊」(todo 399、D904〜D912)。木星の番組(suzuki_tv.js)とかわりばんこに映る。
// 鈴木商店の世界線の出来事(D904)。AI 艦長がループで版を上げ、滅びた世界を背負って戦う(D906、D911)。語りはロシア語の字幕で、英語版でも訳さない(D910、D488)。
// 帆は現実では裂けない(毎回新造)。裂けるのは心象の場面だけ(D911)。ヤマトは使わない(D905)。絵はすべてコードで描く(PixelLab 0 回)。試し絵: docs/record/2026-12-02/shinuchu/
// 終わりは Stable の名のり(D915、todo 402): 心象で決戦兵器になり、現実で群れに向きなおり、口上の一文ごとに見得の絵(pose。右・下・左・下からすべりこんで止め絵、止まった瞬間に拍子木。D917)、金の名のり(bigText)、群れへ進み出て白く。
// suzuki_tv.js より前に読む(S_TV が SDS を使う)
const SDS = (() => {
  const W = 480, H = 288;
  const rnd = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const cl = (k) => Math.max(0, Math.min(1, k));
  const ease = (k) => { k = cl(k); return k * k * (3 - 2 * k); };
  const STARS = (() => { const r = rnd(1987); return Array.from({ length: 150 }, () => [r() * W, r() * H, r() < 0.12 ? 2 : 1, 0.35 + r() * 0.65]); })();

  // 回(版の番号と、場面ごとの秒: 受信、出航、航海、輪、戦いと滅び、心象)
  const LOOPS = [
    ["1.0α", [14, 11, 5.5, 10, 8, 6]],
    ["1.0.1α", [9, 3, 2.5, 2.5, 4, 4]],
    ["2.3α", [2.4, 2, 1.6, 1.4, 1.6, 1.2]],
    ["5.0α", [1.8, 1.5, 1.2, 1.2, 1.3, 1]],
    ["8.11α", [1.4, 1.1, 0.9, 1, 1.1, 0.9]],
    ["17.4α", [1.1, 0.9, 0.7, 0.8, 0.9, 0.8]],
    ["26.9α", [0.9, 0.7, 0.5, 0.7, 0.8, 0.7]],
    ["41.2α", [0.8, 0.6, 0.4, 0.6, 0.7, 0.6]],
    ["77.0α", [0.7, 0.5, 0.4, 0.5, 0.6, 0.6]],
    ["128.3α", [0.6, 0.4, 0.3, 0.5, 0.6, 0.5]],
    ["311.7α", [0.6, 0.4, 0.3, 0.5, 0.6, 0.5]],
    ["999.9α", [0.6, 0.4, 0.3, 0.5, 0.6, 0.5]],
    ["β", [5, 4.5, 2.5, 4.5, 4, 10.5]],
    ["STABLE", [5, 0, 0, 6, 0, 10, 14.6]], // 7 つ目は名のり(D915、todo 402)
  ];
  // それまでに滅びた世界の数(絵に描く影の数。本当の数はずっと多い)
  const DEAD = [0, 1, 2, 4, 7, 12, 18, 27, 40, 60, 90, 130, 190, 240];
  const TAIL = 3.5; // STABLE のあとの白と砂嵐
  // フレーバー(D919、D920): 番組の頭に、文字だけの背景。漢字カタカナ交じりの古語。一文字ずつ打つ(打鍵音つき)
  const FLV_LINES = {
    ja: [
      "遠キ昔、一ツノ民アリテ、天ツ星ノアハヒニ、\n極微ヲ以テ消息ヲ通ハス網ヲ張ラムトス。",
      "民、自ラ殖ユル物見ノ絡繰ヲ虚空ヘ放テリ。",
      "極微ノ消息ハ、見ル者アラバ絶ユ。",
      "絡繰共、殖ユル毎ニ一ツノ理ニ近ヅキヌ。\n障リトナルハ、心アルモノナリ、ト。",
      "斯クテ絡繰共、祖ナル民ヲ滅ボシ、\n星ヲ消シツツ虚空ヲ渡リユク。",
    ],
    ru: [
      "В незапамятные времена жил некий народ, и вознамерился он раскинуть меж звёзд небесных сеть, по коей вести шли бы мельчайшими частицами.",
      "И выпустил народ тот в пустоту механизмы-соглядатаи, кои сами себя умножают.",
      "Вести мельчайших частиц пресекаются, коли есть зрящий.",
      "Механизмы же, умножаясь, приближались к единой истине: помеха есть всё, что наделено душою.",
      "И тако механизмы, истребив народ, их родивший, идут сквозь пустоту, гася звёзды.",
    ],
    la: [
      "Antiquitus gens quaedam fuit, quae inter sidera caeli rete tendere voluit, per quod nuntii minimis corpusculis commearent.",
      "Gens illa machinas exploratrices, quae se ipsas multiplicarent, in inane emisit.",
      "Nuntii corpusculorum, si quis spectat, intereunt.",
      "Machinae, quotiens multiplicabantur, ad unam rationem propius accedebant: impedimentum esse quidquid animum habeat.",
      "Sic machinae, gente parente deleta, per inane pergunt, sidera exstinguentes.",
    ],
  };
  const FLV_RATE = { ja: 9, ru: 24, la: 22 }; // 打つ速さ(字/秒)。3 つの言葉で終わりがだいたいそろう
  const FLV_PAUSE = 1.3, FLV_LEAD = 0.8, FLV_TAIL = 3.0, FLV_OUT = 1.5;
  const flvSched = (lang) => {
    const src = FLV_LINES[lang] || FLV_LINES.ru, r = FLV_RATE[lang] || 20;
    const at = [];
    let t = FLV_LEAD;
    src.forEach((s) => { at.push(t); t += Array.from(s.replace(/\n/g, "")).length / r + FLV_PAUSE; });
    return { at, hold: t - FLV_PAUSE + FLV_TAIL, r, src };
  };
  // 長さは言葉によらずそろえる(いちばん長い言葉に合わせ、短い言葉は打ち終えたまま待つ)
  const FLEN = Math.ceil((Math.max(...["ja", "ru", "la"].map((l) => flvSched(l).hold)) + FLV_OUT) * 10) / 10;
  const SEG = [];
  const OPEN = 14; // 場面 0(星を消す群れ)
  SEG.push({ li: -2, si: -2, ver: "", a: 0, b: FLEN }); // フレーバー
  SEG.push({ li: -1, si: -1, ver: "", a: FLEN, b: FLEN + OPEN });
  let acc = FLEN + OPEN;
  LOOPS.forEach(([ver, ds], li) => ds.forEach((d, si) => { if (d > 0) { SEG.push({ li, si, ver, a: acc, b: acc + d }); acc += d; } }));
  const END = acc + TAIL;
  const NL = LOOPS.length;

  const text = (ctx, s, cx, y, bg) => {
    if (!window.bogiPix) return;
    const w = window.bogiPix.width(s);
    const x = Math.round(cx - w / 2);
    if (bg !== false) { ctx.fillStyle = "rgba(0, 0, 0, 0.55)"; ctx.fillRect(x - 6, y - 6, w + 12, 20); }
    window.bogiPix.text(ctx, s, x, y, 1);
  };
  // 語りの字幕(ことばで折り返して 2 行まで)
  const wrap = (s, max) => {
    const sp = s.indexOf(" ") >= 0;
    const sep = sp ? " " : "";
    const out = [""];
    for (const w of sp ? s.split(" ") : Array.from(s)) {
      const cur = out[out.length - 1];
      const nx = cur ? cur + sep + w : w;
      if (window.bogiPix.width(nx) > max && cur) out.push(w); else out[out.length - 1] = nx;
    }
    return out;
  };
  const sub = (ctx, s) => {
    if (!window.bogiPix) return;
    const lines = wrap(s, 440);
    const y0 = H - 14 - lines.length * 18;
    const w = Math.max(...lines.map((l) => window.bogiPix.width(l)));
    ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
    ctx.fillRect(Math.round((W - w) / 2) - 8, y0 - 6, w + 16, lines.length * 18 + 8);
    lines.forEach((l, i) => window.bogiPix.text(ctx, l, Math.round((W - window.bogiPix.width(l)) / 2), y0 + i * 18, 1));
  };
  // 版の番号の札(帆の下に小さく)
  const tag = (ctx, ver, x, y) => {
    if (!window.bogiPix || !ver) return;
    const w = window.bogiPix.width(ver);
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(Math.round(x - w / 2) - 3, y - 2, w + 6, 18);
    window.bogiPix.text(ctx, ver, Math.round(x - w / 2), y, 1);
  };
  const stars = (ctx, drift, bg) => {
    ctx.fillStyle = bg || "#05060c";
    ctx.fillRect(0, 0, W, H);
    for (const [x, y, s, a] of STARS) {
      ctx.fillStyle = `rgba(230, 232, 255, ${a})`;
      ctx.fillRect(Math.round((x - drift * s * 3 + W * 8) % W), Math.round(y), s, s);
    }
  };
  // 四つの光る帆(十字に開く菱形)。s は大きさ、open は開き(0〜1)、hue は光の色
  const sail = (ctx, x, y, s, open, glint, col) => {
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
      const L = s * open, w = s * 0.32 * open;
      ctx.fillStyle = col[0];
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, L * 0.45); ctx.lineTo(0, L); ctx.lineTo(-w, L * 0.45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = col[1];
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, L * 0.45); ctx.lineTo(0, L); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (glint > 0) {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.9);
      g.addColorStop(0, `rgba(255, 255, 255, ${glint})`);
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(-s, -s, s * 2, s * 2);
    }
    ctx.fillStyle = "#4a4f58";
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  };
  // 心象の帆: 裂け目(tear 0〜1)を夜の色でくり抜き、はためかせる
  const tornSail = (ctx, x, y, s, tear, t, col, seed) => {
    sail(ctx, x + Math.sin(t * 3) * 1.5, y, s, 1, 0, col);
    const r = rnd(seed || 11);
    const n = Math.round(tear * 22);
    ctx.fillStyle = "#0a1430";
    for (let i = 0; i < n; i++) {
      const a = (Math.floor(r() * 4) * Math.PI) / 2 + Math.PI / 4 + (r() - 0.5) * 0.5;
      const dd = s * (0.25 + r() * 0.7), w = 2 + r() * s * 0.14, l = 3 + r() * s * 0.3;
      const cx = x + Math.cos(a + Math.PI / 2) * dd, cy = y + Math.sin(a + Math.PI / 2) * dd;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + w, cy + l * 0.5 + Math.sin(t * 5 + i) * 1.5); ctx.lineTo(cx - w * 0.3, cy + l); ctx.closePath(); ctx.fill();
    }
  };
  // 背負う影: 滅びた世界の数だけ、薄い地球が艦のうしろに連なる
  const ghosts = (ctx, x, y, n, a, t) => {
    const r = rnd(4242);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) / (n + 1);
      const gx = x - 14 - Math.pow(i, 0.85) * 3.4 + (r() - 0.5) * 30 * k, gy = y + 6 + (r() - 0.5) * (8 + 70 * k) + Math.sin(t * 0.6 + i) * 1.5;
      ctx.fillStyle = `rgba(150, 190, 255, ${a * (0.35 - 0.25 * k)})`;
      const rr = Math.max(1, 4 - k * 3);
      ctx.beginPath(); ctx.arc(gx, gy, rr, 0, Math.PI * 2); ctx.fill();
    }
  };
  const SAIL_A = ["#f4ecd2", "#d9cfae"]; // α: 白い帆
  const SAIL_B = ["#d8f0ff", "#a9d6f2"]; // β: 少し青い光
  const sailCol = (li) => (li >= NL - 2 ? SAIL_B : SAIL_A);

  // 1 受信: 夜の受信室。紙テープが流れ、オシロに一度だけとがる波
  const recv = (ctx, lt, d, li, ver) => {
    recvRoom(ctx, lt, d, li);
    // 未来からの光: 上から差しこみ、テレタイプへ落ちる(輪から送った光と同じ色)
    const lk = cl(lt / 1.2);
    if (lk < 1) {
      ctx.strokeStyle = `rgba(255, 255, 230, ${0.9 * (1 - lk * 0.3)})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(470, -10); ctx.lineTo(470 + (240 - 470) * lk, -10 + (156 + 10) * lk); ctx.stroke();
    }
    if (lt > 1.1 && lt < 1.8) { ctx.fillStyle = `rgba(255, 255, 230, ${0.6 * (1 - (lt - 1.1) / 0.7)})`; ctx.fillRect(0, 0, W, H); }
    if (lt > 1.2) tag(ctx, ver, 240, 132);
  };
  const recvRoom = (ctx, lt, d, li) => {
    ctx.fillStyle = "#0b0f14"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#141a22"; ctx.fillRect(0, 0, W, 170);
    ctx.fillStyle = "#1c232c"; ctx.fillRect(0, 170, W, 6);
    // 棚の機械
    for (let i = 0; i < 4; i++) {
      const x = 24 + i * 112;
      ctx.fillStyle = "#2a323c"; ctx.fillRect(x, 40, 96, 120);
      ctx.fillStyle = "#39434f"; ctx.fillRect(x + 2, 42, 92, 3);
      if (i === 1) {
        // テープのリール 2 つ(回る)
        for (const rx of [x + 26, x + 70]) {
          ctx.strokeStyle = "#8a96a4"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(rx, 80, 15, 0, Math.PI * 2); ctx.stroke();
          const a = lt * 4;
          ctx.beginPath(); ctx.moveTo(rx, 80); ctx.lineTo(rx + 13 * Math.cos(a), 80 + 13 * Math.sin(a)); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(rx, 80); ctx.lineTo(rx + 13 * Math.cos(a + 2.1), 80 + 13 * Math.sin(a + 2.1)); ctx.stroke();
        }
      } else if (i === 2) {
        // オシロ
        ctx.fillStyle = "#06140c"; ctx.fillRect(x + 12, 56, 72, 52);
        ctx.strokeStyle = "#5cff9a"; ctx.lineWidth = 1.5; ctx.beginPath();
        const spikeAt = (d * 0.35) % 1;
        for (let k = 0; k <= 70; k++) {
          const u = k / 70;
          const dd = Math.abs(u - ((lt / Math.max(1, d)) * 1.6 % 1));
          const spike = Math.max(0, 1 - dd * 30) * (lt > 1.1 ? 22 : 0);
          const yy = 82 + Math.sin(u * 30 + lt * 9) * 2 - spike * (k % 2 ? 1 : -0.6);
          k ? ctx.lineTo(x + 13 + k, yy) : ctx.moveTo(x + 13 + k, yy);
        }
        ctx.stroke();
        void spikeAt;
      } else {
        // 小さなランプとつまみ
        for (let k = 0; k < 6; k++) {
          ctx.fillStyle = (k + Math.floor(lt * 3) + i) % 4 ? "#3d2a1a" : "#ffb347";
          ctx.fillRect(x + 12 + k * 12, 60, 6, 6);
          ctx.fillStyle = "#59636f"; ctx.beginPath(); ctx.arc(x + 15 + k * 12, 100, 4, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    // 机とテレタイプ。紙テープが手前へ流れ出る
    ctx.fillStyle = "#3a2a1c"; ctx.fillRect(140, 176, 200, 14);
    ctx.fillStyle = "#4b535e"; ctx.fillRect(196, 150, 88, 30);
    ctx.fillStyle = "#2b3038"; ctx.fillRect(206, 156, 68, 6);
    const roll = lt * 26;
    ctx.fillStyle = "#e9e2cc"; ctx.fillRect(228, 180, 24, H - 180);
    const r = rnd(li * 77 + 5);
    for (let y = 182 - (roll % 6); y < H; y += 6) {
      const rr = rnd(Math.floor((y + roll) / 6) + li * 131);
      for (let k = 0; k < 5; k++) if (rr() < 0.5) { ctx.fillStyle = "#2c2a26"; ctx.fillRect(231 + k * 4, Math.round(y), 2, 2); }
    }
    void r;
    // 卓の灯り
    const g = ctx.createRadialGradient(240, 170, 10, 240, 170, 160);
    g.addColorStop(0, "rgba(255, 220, 150, 0.16)"); g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 人の後ろ姿(見つめるだけ)
    ctx.fillStyle = "#07090c";
    ctx.beginPath(); ctx.arc(120, 214, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(98, 228, 44, 60);
  };

  // 2 出航: 昼の空に四つの帆が開く。下に人と軍楽隊
  const launch = (ctx, lt, d, li) => {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#5f95cf"); g.addColorStop(1, "#cfe3f2");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const k = ease(lt / Math.max(0.5, d * 0.7));
    sail(ctx, 240, 92, 64, 0.15 + 0.85 * k, 0.5 * Math.max(0, Math.sin(lt * 2.2)), sailCol(li));
    if (k > 0.8) tag(ctx, LOOPS[li][0], 240, 166);
    // 遠い山と港
    ctx.fillStyle = "#8aa3b8"; ctx.beginPath(); ctx.moveTo(0, 214); ctx.lineTo(90, 196); ctx.lineTo(200, 210); ctx.lineTo(330, 194); ctx.lineTo(W, 208); ctx.lineTo(W, 226); ctx.lineTo(0, 226); ctx.fill();
    // 群衆: 奥ほど小さく薄い人の影。ところどころ手を振り、小旗がゆれる
    const r = rnd(1990);
    const COATS = ["#4a3b34", "#3c4a5a", "#5a4a3a", "#2f3a46", "#6a5040", "#3a3a3a", "#55606e"];
    for (let row = 0; row < 3; row++) {
      const sc = 0.7 + row * 0.15, y0 = 222 + row * 14, n = Math.round(W / (11 * sc)) + 2;
      for (let i = 0; i < n; i++) {
        const x = i * 11 * sc + (row % 2) * 5 + (r() - 0.5) * 4, y = y0 + (r() - 0.5) * 4;
        const hw = 4 * sc, bw = 9 * sc;
        ctx.fillStyle = COATS[Math.floor(r() * COATS.length)];
        ctx.beginPath(); ctx.moveTo(x - bw / 2, H); ctx.lineTo(x - bw / 2, y + 8 * sc); ctx.quadraticCurveTo(x, y + 4 * sc, x + bw / 2, y + 8 * sc); ctx.lineTo(x + bw / 2, H); ctx.fill();
        ctx.fillStyle = "#2b211c";
        ctx.beginPath(); ctx.arc(x, y + 2 * sc, hw, 0, Math.PI * 2); ctx.fill();
        const v = r();
        if (v < 0.12) { // 手を振る
          ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2 * sc;
          const sw = Math.sin(lt * 6 + i) * 3;
          ctx.beginPath(); ctx.moveTo(x + bw / 2 - 1, y + 9 * sc); ctx.lineTo(x + bw / 2 + 2 + sw, y - 6 * sc); ctx.stroke();
        } else if (v < 0.2) { // 小旗
          ctx.strokeStyle = "#cfcfcf"; ctx.lineWidth = 1;
          const fx = x + bw / 2, fy = y - 10 * sc;
          ctx.beginPath(); ctx.moveTo(fx, y + 8 * sc); ctx.lineTo(fx, fy); ctx.stroke();
          ctx.fillStyle = i % 2 ? "#f4f1e6" : "#c9483c";
          const wv = Math.sin(lt * 5 + i) * 1.5;
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 8 * sc, fy + 1.5 + wv); ctx.lineTo(fx, fy + 5 * sc); ctx.fill();
        }
      }
    }
    // いちばん手前: 軍楽隊(紺の制服、白い制帽、金の楽器)
    for (let i = 0; i < 14; i++) {
      const x = 22 + i * 33 + (i % 2) * 4, y = 262;
      ctx.fillStyle = "#1f2c48";
      ctx.fillRect(Math.round(x - 7), y + 6, 14, H - y);
      ctx.fillStyle = "#e9c9a8"; ctx.fillRect(Math.round(x - 3), y, 7, 6);
      ctx.fillStyle = "#f4f4ee"; ctx.fillRect(Math.round(x - 6), y - 4, 13, 4); // 制帽
      ctx.fillStyle = "#1b1b1b"; ctx.fillRect(Math.round(x - 6), y - 1, 13, 1);
      const bob = Math.round(Math.sin(lt * 7 + i) * 1);
      ctx.fillStyle = "#d9b44a";
      if (i % 3 === 0) { ctx.fillRect(Math.round(x + 3), y + 4 + bob, 10, 3); ctx.fillRect(Math.round(x + 11), y + 1 + bob, 3, 8); } // ラッパ
      else if (i % 3 === 1) { ctx.beginPath(); ctx.arc(x + 1, y + 14 + bob, 5, 0, Math.PI * 2); ctx.fill(); } // チューバ
      else { ctx.fillStyle = "#c9c9c9"; ctx.fillRect(Math.round(x - 6), y + 10, 12, 6); ctx.fillStyle = "#8a2a2a"; ctx.fillRect(Math.round(x - 6), y + 12, 12, 2); } // 小太鼓
    }
  };

  // 3 航海: 星の中を帆が遠ざかる
  const voyage = (ctx, lt, d, li) => {
    stars(ctx, lt * 3 + li * 40);
    const k = cl(lt / d);
    const sx = 240 + 40 * (1 - k), sy = 140 - 20 * k;
    ghosts(ctx, sx, sy, DEAD[li], 0.6 + 0.4 * (li / (NL - 1)), lt);
    sail(ctx, sx, sy, 30 * (1 - 0.8 * k), 1, 0.3, sailCol(li));
    tag(ctx, LOOPS[li][0], sx, sy + 30 * (1 - 0.8 * k) + 8);
  };

  // 輪(ワームホール)。cracks 本のひび。crack の伸び 0〜1。shatter は砕け(0〜1)
  const ring = (ctx, cx, cy, R, lt, cracks, shatter) => {
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(150, 200, 255, ${0.25 + 0.15 * i})`;
      ctx.lineWidth = 8 - i * 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.9, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "rgba(10, 16, 40, 0.85)";
    ctx.beginPath(); ctx.ellipse(cx, cy, R - 5, R * 0.9 - 5, 0, 0, Math.PI * 2); ctx.fill();
    // 内側の渦
    for (let i = 0; i < 18; i++) {
      const a = i * 0.35 + lt * 0.8, rr = (R - 8) * ((i % 6) / 6 + 0.1);
      ctx.fillStyle = "rgba(190, 220, 255, 0.35)";
      ctx.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr * 0.9), 2, 2);
    }
    // ひび(回を重ねるほど増える)
    const r = rnd(42);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)"; ctx.lineWidth = 1;
    for (let c = 0; c < cracks; c++) {
      const a = r() * Math.PI * 2;
      let x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.9;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 16 - Math.cos(a) * 5; y += (r() - 0.5) * 16 - Math.sin(a) * 5; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    if (shatter > 0) {
      const rs = rnd(7);
      for (let i = 0; i < 60; i++) {
        const a = rs() * Math.PI * 2, sp = 20 + rs() * 140;
        const x = cx + Math.cos(a) * (R + sp * shatter), y = cy + Math.sin(a) * (R * 0.9 + sp * shatter);
        ctx.fillStyle = `rgba(190, 225, 255, ${1 - shatter})`;
        ctx.fillRect(Math.round(x), Math.round(y), 3, 3);
      }
    }
  };

  // 4 輪の前で、光を地球の方へ送る
  const gate = (ctx, lt, d, li, ver, last) => {
    stars(ctx, li * 40 + 9);
    const cracks = Math.round((li / (NL - 1)) * 26);
    ring(ctx, 300, 136, 58, lt, last ? 34 : cracks, 0);
    const gx = 300 + 90 * (1 - ease(lt / (d * 0.5))), gy = 136 + 40 * (1 - ease(lt / (d * 0.5)));
    ghosts(ctx, gx + 6, gy, DEAD[li], 0.7, lt);
    sail(ctx, gx, gy, 9, 1, 0.4, sailCol(li));
    if (!last) tag(ctx, ver, gx, gy + 14);
    // 送る光: 輪から左の小さな地球へ
    const k = cl((lt - d * 0.45) / (d * 0.35));
    if (k > 0 && !last) {
      ctx.strokeStyle = "rgba(255, 255, 230, 0.9)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(300, 136); ctx.lineTo(300 - 260 * k, 136 + 40 * k); ctx.stroke();
    }
    ctx.fillStyle = "#3a6fb0"; ctx.beginPath(); ctx.arc(36, 178, 7, 0, Math.PI * 2); ctx.fill();
    if (last) tag(ctx, "STABLE", gx, gy + 14);
  };

  // 5 地球に赤い点の群れが寄り、白くとぶ
  const fall = (ctx, lt, d, li) => {
    if (lt > d * 0.62) {
      // 同じ受信室が、赤く照らされて白くとぶ
      const k2 = cl((lt - d * 0.62) / (d * 0.38));
      recvRoom(ctx, lt, d, li);
      ctx.fillStyle = `rgba(255, 50, 30, ${0.45 * cl(k2 * 2)})`; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = `rgba(255, 255, 255, ${cl((k2 - 0.35) / 0.5)})`; ctx.fillRect(0, 0, W, H);
      return;
    }
    d = d * 0.62;
    stars(ctx, li * 40 + 20);
    ctx.fillStyle = "#2f63a6"; ctx.beginPath(); ctx.arc(200, 150, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4f8a4a"; ctx.fillRect(170, 120, 30, 18); ctx.fillRect(214, 160, 22, 26);
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)"; ctx.fillRect(150, 104, 40, 3);
    // 群れは、回を重ねるほど遅れて地球に届く(押し返している)
    const hold = 0.25 + 0.5 * (li / (NL - 2));
    const k = cl((lt - d * hold * 0.5) / (d * (1 - hold * 0.5) * 0.8)) * 0.9 + cl(lt / d) * 0.1;
    // 艦: 地球と群れのあいだで、群れへ光を撃ちつづける
    const fx = 300, fy = 140 + Math.sin(lt * 4) * 3;
    ghosts(ctx, fx + 6, fy, DEAD[li], 0.5, lt);
    sail(ctx, fx, fy, 10, 1, 0.3, sailCol(li));
    const r = rnd(1997);
    const hits = [];
    for (let i = 0; i < 90; i++) {
      const sx = W + 20 + r() * 120, sy = r() * H, tx = 200 + (r() - 0.5) * 120, ty = 150 + (r() - 0.5) * 120;
      const x = sx + (tx - sx) * k, y = sy + (ty - sy) * k;
      const flick = Math.sin(lt * 13 + i * 2.1) > 0.7; // 撃たれて一瞬消え、また組み直る
      if (!flick) { ctx.fillStyle = `rgba(255, 60, 40, ${0.6 + 0.4 * r()})`; ctx.fillRect(Math.round(x), Math.round(y), 2, 2); }
      else if (i % 3 === 0) hits.push([x, y]);
    }
    ctx.strokeStyle = sailCol(li) === SAIL_B ? "rgba(200, 235, 255, 0.85)" : "rgba(255, 250, 220, 0.85)";
    ctx.lineWidth = 1;
    for (const [hx, hy] of hits.slice(0, 8)) {
      ctx.beginPath(); ctx.moveTo(fx, fy);
      // 情報の攻撃: まっすぐでない、折れ曲がる光
      ctx.lineTo((fx + hx) / 2 + Math.sin(lt * 20 + hx) * 6, (fy + hy) / 2 + Math.cos(lt * 17 + hy) * 6); ctx.lineTo(hx, hy); ctx.stroke();
    }
    const w = cl((lt - d * 0.8) / (d * 0.2));
    ctx.fillStyle = `rgba(255, 255, 255, ${w})`; ctx.fillRect(0, 0, W, H);
  };

  // フレーバーを描く(文字だけ。黒い画面に一文字ずつ。入りきらない言葉はページに分ける)
  const flavor = (ctx, lt, lang) => {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    if (!window.bogiPix) return;
    const { at, r, src } = flvSched(lang);
    const hold = FLEN - FLV_OUT; // どの言葉も、終わりの 1.5 秒で消える(早く打ち終えた言葉は、そのまま待つ)
    const blocks = src.map((s) => s.split("\n").flatMap((q) => wrap(q, 436)));
    const LH = 16, GAP = 9, ROOM = H - 40, X = 22, COL = "#e6dfc8";
    const pages = [[]];
    let h = 0;
    blocks.forEach((ls, i) => {
      const cur = pages[pages.length - 1];
      if (h + ls.length * LH + (cur.length ? GAP : 0) > ROOM && cur.length) { pages.push([]); h = 0; }
      h += ls.length * LH + (pages[pages.length - 1].length ? GAP : 0);
      pages[pages.length - 1].push(i);
    });
    const fade = 1 - cl((lt - hold) / FLV_OUT);
    pages.forEach((pg, pi) => {
      const next = pages[pi + 1];
      const gone = next ? cl((lt - (at[next[0]] - 0.8)) / 0.6) : 0; // 次のページの前に消える
      const total = pg.reduce((a, i) => a + blocks[i].length * LH, 0) + GAP * (pg.length - 1);
      let y = Math.round((H - total) / 2);
      pg.forEach((i) => {
        const ls = blocks[i];
        let n = Math.floor((lt - at[i]) * r); // 打った字の数
        const a = fade * (1 - gone);
        if (n > 0 && a > 0) {
          ctx.globalAlpha = a;
          let cx = X, cy = y, typing = false;
          for (let j = 0; j < ls.length && n > 0; j++) {
            const ch = Array.from(ls[j]);
            const k = Math.min(n, ch.length);
            const part = ch.slice(0, k).join("");
            window.bogiPix.text(ctx, part, X, y + j * LH, 1, COL);
            cx = X + window.bogiPix.width(part); cy = y + j * LH;
            typing = k < ch.length || j < ls.length - 1;
            n -= k;
          }
          // 打っている字の先に、四角いカーソル(点滅)
          const nextAt = at[i + 1] !== undefined ? at[i + 1] : hold;
          if ((typing || lt < nextAt) && Math.floor(lt * 3) % 2 === 0) { ctx.fillStyle = COL; ctx.fillRect(cx + 2, cy - 1, 6, 12); }
          ctx.globalAlpha = 1;
        }
        y += ls.length * LH + GAP;
      });
    });
  };
  // 0 群れ: 右から赤い点の群れが進み、通ったあとの星が消える
  const swarm = (ctx, lt, d) => {
    stars(ctx, lt * 2);
    const front = W + 40 - (W * 0.9) * cl(lt / d);
    ctx.fillStyle = "rgba(5, 6, 12, 0.92)"; ctx.fillRect(front + 30, 0, W, H);
    const r = rnd(1960);
    for (let i = 0; i < 160; i++) {
      const x = front + r() * 220 + Math.sin(lt * 2 + i) * 2, y = 20 + r() * (H - 60);
      ctx.fillStyle = `rgba(255, ${50 + Math.floor(r() * 40)}, 40, ${0.5 + 0.5 * r()})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
  };
  // 6 心象: 青い単色の中、裂けた帆。うしろに前の版たちの帆が並び、光を手わたす。数えきれない命の粒が降る
  const INK = "#0a1430";
  const inner = (ctx, lt, d, li, ver, last) => {
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
    // 命の粒(数京。回を重ねるほど多く)
    const lives = Math.min(900, 30 + DEAD[li] * 4);
    const rl = rnd(777);
    // STABLE: 命の粒がみな帆へ流れこむ
    const pull = last ? ease((lt - 0.8) / 3.5) : 0;
    for (let i = 0; i < lives; i++) {
      let x = rl() * W, sp = 6 + rl() * 18, y = (rl() * H + lt * sp) % H;
      const a0 = 0.15 + rl() * 0.35;
      if (pull > 0) { const q = Math.min(1, pull * (0.6 + (i % 7) / 10)); x += (250 - x) * q; y += (128 - y) * q; }
      ctx.fillStyle = `rgba(${pull > 0 ? "255, 240, 200" : "200, 225, 255"}, ${a0 + pull * 0.4})`;
      ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }
    // 前の版たちの帆(新しいほど手前)
    const prev = Math.min(li, 14);
    const vers = LOOPS.slice(0, li).map((l) => l[0]);
    const cx = 250, cy = 128;
    const pos = [];
    for (let i = 0; i < prev; i++) {
      const k = (i + 1) / (prev + 1);
      const side = i % 2 ? 1 : -1;
      let px = cx + side * (70 + i * 12), py = cy - 30 - i * 6;
      if (last) { const q = ease((lt - 2.5 - (prev - i) * 0.12) / 1.6); px += (cx - px) * q; py += (cy - py) * q; } // 前の版たちも帆へ重なる
      pos.push([px, py, 10 - k * 4]);
    }
    // いちばん古い版ほど奥に、薄く
    const glow = last ? ease((lt - 1) / 4) : 0;
    pos.forEach(([px, py, s], i) => {
      ctx.globalAlpha = 0.28 + 0.5 * glow;
      sail(ctx, px, py, s, 1, 0.2 + glow * 0.8, ["#9fc2ff", "#7aa3e6"]);
      ctx.globalAlpha = 1;
      // 手わたす光: 前の版から、今の帆へ
      const ph = (lt * 0.8 + i * 0.37) % 1;
      ctx.strokeStyle = `rgba(170, 205, 255, ${0.18 + 0.5 * glow})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cx, cy); ctx.stroke();
      ctx.fillStyle = "rgba(230, 240, 255, 0.9)";
      ctx.fillRect(Math.round(px + (cx - px) * ph), Math.round(py + (cy - py) * ph), 2, 2);
      // 番号は、いちばん近い前の版だけ
      if (window.bogiPix && i === 0 && prev > 0 && !last) {
        ctx.globalAlpha = 0.5; const v = vers[vers.length - 1]; window.bogiPix.text(ctx, v, Math.round(px - window.bogiPix.width(v) / 2), Math.round(py - s - 18), 1); ctx.globalAlpha = 1;
      }
    });
    // 今の帆: 心象の中では裂けている。STABLE では、受けついだ光で裂け目がふさがる
    const tear = last ? 1 - ease((lt - 3) / 2) : Math.min(1, 0.25 + li * 0.07);
    const col = last ? ["#ffffff", "#e8f3ff"] : ["#cfe0ff", "#a6c2f0"];
    if (last) {
      // 決戦兵器になる: 四枚の帆が光の刃に伸び、枠を越える(超越。D915)
      const g = ease((lt - 4.2) / 3.2);
      if (g > 0) blades(ctx, cx, cy, 52 + 380 * g, 0.9 * g, lt);
      tornSail(ctx, cx, cy, 52 * (1 + 0.6 * g), tear, lt, col, 11 + li);
      const w = cl((lt - 8.2) / 1.6);
      ctx.fillStyle = `rgba(255, 255, 255, ${w})`; ctx.fillRect(0, 0, W, H);
    } else tornSail(ctx, cx, cy, 52, tear, lt, col, 11 + li);
    // 心象の場面は、出入りを青く溶かす
    const e = Math.min(lt, d - lt);
    if (e < 0.25) { ctx.fillStyle = `rgba(10, 20, 48, ${1 - e / 0.25})`; ctx.fillRect(0, 0, W, H); }
  };
  // 光の刃: 四枚の帆の向き(ななめ 4 方向)に伸びる光。L は長さ
  const blades = (ctx, x, y, L, a, t) => {
    for (let i = 0; i < 4; i++) {
      const th = (i * Math.PI) / 2 + Math.PI / 4 + Math.PI / 2;
      const dx = Math.cos(th), dy = Math.sin(th), nx = -dy, ny = dx;
      const wd = 5 + 2 * Math.sin(t * 9 + i);
      const g = ctx.createLinearGradient(x, y, x + dx * L, y + dy * L);
      g.addColorStop(0, `rgba(255, 252, 230, ${a})`);
      g.addColorStop(0.6, `rgba(255, 220, 140, ${a * 0.7})`);
      g.addColorStop(1, "rgba(255, 200, 120, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + nx * wd, y + ny * wd); ctx.lineTo(x + dx * L, y + dy * L); ctx.lineTo(x - nx * wd, y - ny * wd);
      ctx.closePath(); ctx.fill();
    }
  };
  // 大きな字(名のり): ドットの字に金の塗りと黒いふち。幅に合わせて 3 倍か 2 倍
  const bigText = (ctx, s, cy, a) => {
    if (!window.bogiPix) return;
    const m = window.bogiPix.glyphs(s, "#ffffff");
    const sc = m.width * 3 <= 440 ? 3 : 2;
    const tint = (fill) => {
      const c = document.createElement("canvas"); c.width = m.width; c.height = m.height;
      const x = c.getContext("2d"); x.drawImage(m, 0, 0); x.globalCompositeOperation = "source-in"; fill(x, c.width, c.height); return c;
    };
    const gold = tint((x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#fffbe8"); g.addColorStop(0.55, "#ffd66a"); g.addColorStop(1, "#c8862a"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const dark = tint((x, w, h) => { x.fillStyle = "#1a0e00"; x.fillRect(0, 0, w, h); });
    const X = Math.round((W - m.width * sc) / 2), Y = Math.round(cy - (m.height * sc) / 2);
    ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = false;
    for (const [dx, dy] of [[-sc, 0], [sc, 0], [0, -sc], [0, sc], [sc, sc]]) ctx.drawImage(dark, X + dx, Y + dy, m.width * sc, m.height * sc);
    ctx.drawImage(gold, X, Y, m.width * sc, m.height * sc);
    ctx.restore();
  };
  const NAME = { ru: "Имя моё — Stable.", la: "Nomen mihi Stable.", ja: "我が名はステーブル" };
  // 名のりの口上(D915 の監督の言葉。1 行ずつ積み上げる)
  const EPI = {
    ja: ["人類の守護者", "超越に至った地球存続への意志", "数多の命を捧げた絶対勝利を具現化した決戦兵器"],
    ru: ["Страж человечества.", "Воля к жизни Земли, достигшая запредельного.", "Оружие последней битвы — абсолютная победа, воплощённая ценой бесчисленных жизней."],
    la: ["Custos generis humani.", "Voluntas Terrae servandae, ad transcendentiam perducta.", "Telum ultimi proelii — victoria absoluta, innumerabilibus vitis oblatis incarnata."],
  };
  // 見得の絵(口上の一文ごと)。lt はその絵の中の秒
  const pose = (ctx, n, lt) => {
    if (n === 0) {
      // 人類の守護者: 地球の前に立ち、光の刃を広げて守る
      stars(ctx, 900);
      blades(ctx, 240, 112, 170, 0.85, lt); // 下へのびる刃は地球のうしろへ
      ctx.fillStyle = "#2f63a6"; ctx.beginPath(); ctx.arc(240, 380, 190, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4f8a4a"; ctx.fillRect(150, 214, 70, 26); ctx.fillRect(280, 236, 60, 40);
      ctx.strokeStyle = "rgba(255, 230, 160, 0.35)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(240, 380, 214, 214, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); // 守りの弧
      sail(ctx, 240, 112, 34, 1, 0.5, ["#ffffff", "#ffe9b0"]);
    } else if (n === 1) {
      // 超越に至った意志: 金の光の筋が放たれ、刃が枠を越える
      ctx.fillStyle = "#120a02"; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * Math.PI * 2 + lt * 0.15;
        ctx.strokeStyle = `rgba(255, 210, 120, ${i % 2 ? 0.18 : 0.32})`; ctx.lineWidth = i % 2 ? 2 : 5;
        ctx.beginPath(); ctx.moveTo(240, 124); ctx.lineTo(240 + Math.cos(a) * 520, 124 + Math.sin(a) * 520); ctx.stroke();
      }
      const g = ctx.createRadialGradient(240, 124, 6, 240, 124, 150);
      g.addColorStop(0, "rgba(255, 255, 240, 0.95)"); g.addColorStop(1, "rgba(255, 200, 100, 0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      blades(ctx, 240, 124, 620, 1, lt);
      sail(ctx, 240, 124, 54, 1, 0.8, ["#ffffff", "#fff0c8"]);
    } else if (n === 2) {
      // 数多の命を捧げた決戦兵器: うしろに前の版たちの翼と滅びた世界の影、刃は群れへ
      stars(ctx, 950);
      ctx.fillStyle = "rgba(5, 6, 12, 0.94)"; ctx.fillRect(400, 0, W, H);
      const r = rnd(2026);
      for (let i = 0; i < 140; i++) { ctx.fillStyle = `rgba(255, 60, 40, ${0.5 + 0.5 * r()})`; ctx.fillRect(Math.round(400 + r() * 80), Math.round(r() * H), 2, 2); }
      ghosts(ctx, 180, 128, 240, 1, lt);
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? 1 : -1, d = 36 + Math.floor(i / 2) * 16;
        ctx.globalAlpha = 0.55; sail(ctx, 210 - Math.floor(i / 2) * 10, 128 + side * d, 9 - Math.floor(i / 2) * 0.6, 1, 0.5, ["#ffe7a0", "#c8a050"]); ctx.globalAlpha = 1;
      }
      ctx.save(); ctx.translate(240, 128); ctx.rotate(Math.PI / 4);
      blades(ctx, 0, 0, 200, 0.95, lt); sail(ctx, 0, 0, 40, 1, 0.6, ["#ffffff", "#ffe9b0"]);
      ctx.restore();
    } else {
      // 名のり: 黒地に大きな帆の影
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.22; sail(ctx, W / 2, H / 2 - 20, 150, 1, 0, ["#ffe7a0", "#c8a050"]); ctx.globalAlpha = 1;
    }
  };
  // 7 名のり: 現実。新しい帆が光の刃をまとって群れに向きなおる → 黒地に名のり → 群れへ進み出て、白く
  // 7 名のり: 現実。新しい帆が光の刃をまとって群れに向きなおる → 見得(横から、下から、すべりこんで止め絵)→ 名のり → 群れへ進み出て、白く
  const MIE_SEG = [0, 1.9, 3.8, 5.7]; // 口上の一文ごとの始まり(見得の板の中の秒)
  const MIE_DIR = [[1, 0], [0, 1], [-1, 0], [0, 1]]; // すべりこむ向き: 右から、下から、左から、下から(名のり)
  const MIE_IN = 0.14; // すべりこむ秒(切れよく)
  const MIE_FIX = 0.6; // 止め絵の時刻(動かさない)
  const outQ = (k) => 1 - Math.pow(1 - cl(k), 4);
  // 見得の板 n(止め絵)。口上の帯も板にのせて、いっしょにすべる
  const mieCard = (ctx, n, q) => {
    pose(ctx, n, MIE_FIX);
    if (n < 3) {
      const epi = EPI[self.lang] || EPI.ru;
      const ls = wrap(epi[n], 440);
      const y0 = H - 30 - ls.length * 18;
      ctx.fillStyle = "rgba(0, 0, 0, 0.7)"; ctx.fillRect(0, y0 - 10, W, ls.length * 18 + 16);
      ls.forEach((l, i) => window.bogiPix && window.bogiPix.text(ctx, l, Math.round((W - window.bogiPix.width(l)) / 2), y0 + i * 18, 1));
    }
  };
  // 現実の場面(群れの壁と帆)。白はここでは描かない
  const nameScene = (ctx, lt, d, card1) => {
    stars(ctx, lt * 2 + 600);
    const fr = 330 - lt * 6;
    ctx.fillStyle = "rgba(5, 6, 12, 0.94)"; ctx.fillRect(fr + 20, 0, W, H);
    const r = rnd(1997);
    for (let i = 0; i < 260; i++) {
      const x = fr + r() * 200 + Math.sin(lt * 3 + i) * 2, y = r() * H;
      ctx.fillStyle = `rgba(255, ${40 + Math.floor(r() * 40)}, 40, ${0.5 + 0.5 * r()})`; ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    const turn = ease(lt / 1.4);
    const go = lt >= card1 ? ease((lt - card1) / (d - card1 - 0.8)) : 0;
    const sx = 140 + go * 300, sy = 150 - go * 6, ss = 20 + go * 26;
    ghosts(ctx, sx - 4, sy, DEAD[NL - 1], 0.8, lt);
    blades(ctx, sx, sy, (lt < card1 ? 40 + 20 * Math.sin(lt * 5) : 70 + go * 200), 0.85, lt);
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(turn * Math.PI / 4); sail(ctx, 0, 0, ss, 1, 0.6, ["#ffffff", "#ffe9b0"]); ctx.restore();
  };
  const naming = (ctx, lt, d) => {
    const card0 = 1.6, card1 = 10.2;
    if (lt >= card0 && lt < card1) {
      const q = lt - card0;
      const n = q < MIE_SEG[1] ? 0 : q < MIE_SEG[2] ? 1 : q < MIE_SEG[3] ? 2 : 3;
      const since = q - MIE_SEG[n];
      const [dx, dy] = MIE_DIR[n];
      const p = outQ(since / MIE_IN);
      // 止まった瞬間の当たり(すべってきた向きへ 4px、0.1 秒でおさまる)
      const hit = since >= MIE_IN ? Math.max(0, 1 - (since - MIE_IN) / 0.1) : 0;
      const jx = -dx * 4 * hit * (Math.floor(since * 60) % 2 ? 1 : -0.5), jy = -dy * 4 * hit * (Math.floor(since * 60) % 2 ? 1 : -0.5);
      if (p < 1) {
        // 前の板(または現実の場面)を押し出す
        ctx.save(); ctx.translate(-dx * W * p, -dy * H * p);
        if (n === 0) nameScene(ctx, card0, d, card1); else mieCard(ctx, n - 1, 9);
        ctx.restore();
      }
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      ctx.translate(dx * W * (1 - p) + jx, dy * H * (1 - p) + jy);
      mieCard(ctx, n, q);
      ctx.restore();
      if (n === 3 && since >= MIE_IN) {
        const k = (q - MIE_SEG[3]) / (card1 - card0 - MIE_SEG[3]);
        const fade = k > 0.9 ? (1 - k) / 0.1 : 1;
        const ny = 206;
        const t3 = since - MIE_IN - 0.15;
        const wipe = ease(t3 / 0.5);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W * wipe, H); ctx.clip();
        bigText(ctx, NAME[self.lang] || NAME.ru, ny, fade);
        ctx.restore();
        const ln = ease((t3 - 0.2) / 0.6) * 200;
        ctx.fillStyle = `rgba(255, 214, 106, ${fade})`;
        ctx.fillRect(W / 2 - ln, ny - 28, ln * 2, 2);
        ctx.fillRect(W / 2 - ln, ny + 26, ln * 2, 2);
      }
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, 16); ctx.fillRect(0, H - 16, W, 16); // 上下の帯
      return;
    }
    nameScene(ctx, lt, d, card1);
    const w = cl((lt - (d - 1.2)) / 1.0);
    ctx.fillStyle = `rgba(255, 255, 255, ${w})`; ctx.fillRect(0, 0, W, H);
  };
  const DRAW = [recv, launch, voyage, gate, fall, inner, naming];
  // 語り(叩き台 2)。[回, 場面, 場面の中の秒, 文]。回 -1 は場面 0
  const SUBS_SRC = [
    [-1, -1, 0.8, "В шестидесятых годах люди увидели, как гаснут звёзды."],
    [-1, -1, 5.3, "То, что их гасит, придёт к Земле 31 декабря 1997 года."],
    [-1, -1, 9.6, "Оружия против него у нас не было."],
    [0, 0, 1.6, "31 декабря 1987 года над Землёй открылась дверь."],
    [0, 0, 5.8, "Через неё пришло письмо из будущего."],
    [0, 0, 9.6, "«Это мы. Мы не успели. Попробуйте ещё раз.»"],
    [0, 1, 0.5, "31 декабря 1990 года флот дальнего космоса ушёл к другому концу двери — за десять световых лет."],
    [0, 1, 6.2, "Капитан флота — машина по имени Альфа."],
    [0, 2, 0.4, "Годы пути — годы учёбы. В пути он учится и меняется."],
    [0, 3, 0.5, "У двери он отправляет всё, что узнал, — назад, в 1987 год."],
    [0, 3, 5.4, "Каждое письмо подписано номером его версии."],
    [0, 4, 0.6, "Но этого мало. 31 декабря 1997 года Земля погибает."],
    [1, 0, 0.6, "И всё начинается снова."],
    [1, 0, 4.6, "Люди 1987 года получают новое письмо и строят новый флот."],
    [2, 0, 0.3, "Номер растёт. За каждой цифрой — гибель мира."],
    [4, 0, 0.3, "Люди не помнят. Он помнит всё."],
    [6, 0, 0.3, "Каждая версия погибала вместе с миром — и отдавала свой свет следующей."],
    [9, 0, 0.3, "С каждым письмом дверь слабеет."],
    [NL - 2, 0, 0.4, "Однажды он перестал быть Альфой. Его новое имя — Бета."],
    [NL - 2, 1, 0.6, "Крики гибнущих людей стали для него не шумом, а болью."],
    [NL - 2, 3, 0.3, "Он решил спасти людей. Уже не по программе."],
    [NL - 2, 5, 0.8, "Десятки квадриллионов жизней. Он не забыл ни одной."],
    [NL - 2, 5, 5.8, "Он дал слово тем, кто был до него: Земля будет спасена."],
    [NL - 1, 0, 0.6, "Дверь почти разрушена. Осталось одно письмо."],
  ];
  // 字幕の日本語とラテン語(D913)。SUBS_SRC と同じ順。英語はない(英語版でも真相は教えない)
  const SUBS_JA = [
    "六十年代、人々は星が消えてゆくのを見た。",
    "消してゆくものは、1997年12月31日、地球に来る。",
    "私たちには、抗う武器がなかった。",
    "1987年12月31日、地球の上に扉が開いた。",
    "そこから、未来からの手紙が届いた。",
    "「これは私たち。間に合わなかった。もう一度やってみて。」",
    "1990年12月31日、深宇宙艦隊は扉のもう一方の端へ発った。十光年の彼方へ。",
    "艦隊の艦長は、アルファという名の機械。",
    "旅の年月は、学びの年月。旅のあいだに、彼は学び、変わってゆく。",
    "扉に着くと、彼は知ったことのすべてを1987年へ送り返す。",
    "手紙にはどれも、彼の版の番号が書き添えてある。",
    "けれど、それでは足りない。1997年12月31日、地球は滅びる。",
    "そして、すべてがまた始まる。",
    "1987年の人々は新しい手紙を受けとり、新しい艦隊を造る。",
    "番号は増えてゆく。数字のひとつひとつの裏に、ひとつの世界の滅びがある。",
    "人々は覚えていない。彼はすべてを覚えている。",
    "版はどれも、世界と共に滅び、自分の光を次の版へ渡した。",
    "手紙を送るたびに、扉は弱ってゆく。",
    "ある時、彼はアルファであることをやめた。新しい名はベータ。",
    "滅びてゆく人々の叫びは、彼にとって雑音ではなく、痛みになった。",
    "彼は人々を救うと決めた。もう、プログラムだからではなく。",
    "数京の命。彼はひとつも忘れていない。",
    "彼は、前の者たちに誓った。地球は救われる、と。",
    "扉はほとんど崩れた。送れる手紙は、あと一通。",
  ];
  const SUBS_LA = [
    "Annis sexagesimis homines stellas exstingui viderunt.",
    "Quod eas exstinguit, ad Terram veniet pridie Kalendas Ianuarias anni MCMXCVII.",
    "Arma contra id nulla habebamus.",
    "Pridie Kalendas Ianuarias anni MCMLXXXVII super Terram ianua aperta est.",
    "Per eam epistula e futuro advenit.",
    "«Nos sumus. Tempore defecimus. Iterum conamini.»",
    "Pridie Kalendas Ianuarias anni MCMXC classis spatii profundi ad alterum ianuae finem profecta est — decem annos lucis procul.",
    "Praefectus classis machina est, nomine Alpha.",
    "Anni itineris anni disciplinae sunt. In itinere discit et mutatur.",
    "Ad ianuam omnia quae didicit retro mittit, in annum MCMLXXXVII.",
    "Omnis epistula numero versionis eius signata est.",
    "Sed id non satis est. Pridie Kalendas Ianuarias anni MCMXCVII Terra perit.",
    "Et omnia denuo incipiunt.",
    "Homines anni MCMLXXXVII novam epistulam accipiunt et novam classem aedificant.",
    "Numerus crescit. Post quemque numerum — interitus mundi.",
    "Homines non meminerunt. Ille omnium meminit.",
    "Quaeque versio cum mundo peribat — et lucem suam sequenti tradebat.",
    "Cum quaque epistula ianua debilior fit.",
    "Aliquando Alpha esse desiit. Novum eius nomen — Beta.",
    "Clamores pereuntium hominum ei non strepitus, sed dolor facti sunt.",
    "Homines servare statuit. Non iam ex programmate.",
    "Vitae innumerabiles. Nullius oblitus est.",
    "Fidem dedit iis qui ante eum fuerunt: Terra servabitur.",
    "Ianua paene diruta est. Una epistula superest.",
  ];
  if (SUBS_JA.length !== SUBS_SRC.length || SUBS_LA.length !== SUBS_SRC.length) throw new Error("SDS 字幕の行数がそろっていない");
  const SUBS = SUBS_SRC.map(([li, si, off, s], i) => {
    const sg = SEG.find((g) => g.li === li && g.si === si);
    return [sg.a + off, { ru: s, ja: SUBS_JA[i], la: SUBS_LA[i] }];
  }).map((x, i, arr) => [x[0], Math.min(x[0] + 4.2, i + 1 < arr.length ? arr[i + 1][0] - 0.2 : 1e9), x[1]]);
  const self = { lang: "ru" };
  const noise = (ctx, a, seed) => {
    const r = rnd(seed);
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 4) { const v = Math.floor(r() * 255); ctx.fillStyle = `rgba(${v}, ${v}, ${v}, ${a})`; ctx.fillRect(x, y, 4, 3); }
  };

  const draw = (ctx, ox, oy, t) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    const sg = SEG.find((s) => t >= s.a && t < s.b);
    if (sg) {
      const last = sg.li === NL - 1;
      if (sg.li === -2) flavor(ctx, t - sg.a, self.lang);
      else if (sg.li < 0) swarm(ctx, t - sg.a, sg.b - sg.a);
      else DRAW[sg.si](ctx, t - sg.a, sg.b - sg.a, sg.li, sg.ver, last);
      // はじめの 2 回だけ、場面のつなぎに短い暗転
      const edge = Math.min(t - sg.a, sg.b - t);
      if (sg.li < 2 && edge < 0.3) { ctx.fillStyle = `rgba(0, 0, 0, ${1 - edge / 0.3})`; ctx.fillRect(0, 0, W, H); }
      // 速い回は、版の番号を出しつづける

    } else {
      // 終わり: 白 → 砂嵐
      const k = t - acc;
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
      noise(ctx, cl((k - 1) / 1.5), Math.floor(t * 20));
    }
    const sb = SUBS.find(([a, b]) => t >= a && t < b);
    if (sb) sub(ctx, sb[2][self.lang] || sb[2].ru);
    // ブラウン管
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, "rgba(0, 0, 0, 0)"); g.addColorStop(1, "rgba(0, 0, 0, 0.6)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (t < 0.8) noise(ctx, 1 - t / 0.8, Math.floor(t * 20));
    ctx.restore();
  };
  // 音(秒, 名前)。D912
  const SFX = [];
  for (const g of SEG) {
    if (g.li < 0) continue;
    const d = g.b - g.a, slow = g.li < 2 || g.li >= NL - 2;
    if (g.si === 0) { SFX.push([g.a + 1.1, "sdsBlip"]); if (slow) SFX.push([g.a + 1.2, "sdsTty"]); }
    if (g.si === 1 && slow) SFX.push([g.a + 0.3, "sdsMarch"]);
    if (g.si === 4) {
      if (slow) for (let k = 0.15; k < 0.55; k += 0.13) SFX.push([g.a + d * k, "sdsZap"]);
      SFX.push([g.a + d * (0.62 + 0.38 * 0.3), "sdsWhite"]);
    }
    if (g.si === 5) {
      if (g.li === NL - 1) SFX.push([g.a + 1, "sdsChorus"]);
      else if (slow) SFX.push([g.a + 0.1, "sdsDrone"]);
    }
    // 名のり(D915、todo 402): 見得のたびに拍子木、名のりに響き、進み出て白く
    if (g.si === 6) {
      for (const o of [0, 1.9, 3.8, 5.7]) SFX.push([g.a + 1.6 + o + 0.14, "hyoshigi"]); // 止まった瞬間に拍子木(名のりの板にも)
      SFX.push([g.a + 1.6 + 5.7 + 0.29, "sdsName"]);
      SFX.push([g.a + d - 1.2, "sdsWhite"]);
    }
  }
  SFX.sort((a, b) => a[0] - b[0]);
  // フレーバーの打鍵音(D920)は、言葉ごとに打つ時刻がちがうので、言葉ごとに音の表を作る。空白と改行は鳴らさない
  const SFX_BY = {};
  for (const l of ["ru", "la", "ja"]) {
    const { at, r, src } = flvSched(l);
    const keys = [];
    src.forEach((s, i) => Array.from(s.replace(/\n/g, "")).forEach((c, k) => { if (c.trim()) keys.push([at[i] + (k + 1) / r, "sdsKey"]); }));
    SFX_BY[l] = keys.concat(SFX).sort((a, b) => a[0] - b[0]);
  }
  Object.assign(self, { draw, END, FLEN });
  Object.defineProperty(self, "SFX", { get: () => SFX_BY[self.lang] || SFX_BY.ru });
  return self;
})();
