// 断片: 荒川の鈴木商店。テレビの 2 つ目の番組「深宇宙艦隊」(todo 399、D904〜D912)。木星の番組(suzuki_tv.js)とかわりばんこに映る。
// 鈴木商店の世界線の出来事(D904)。人類が勝った世界線の子供向けの人形劇(D923)。語りはロシア語の字幕で、英語版でも訳さない(D910、D488)。
// 頭に文字だけのフレーバー(D919〜D921)。本編は人形劇の舞台(todo 406、D922〜D930)で、絵と音の表は suzuki_sds.js(SDS_SHOW)。ここは字幕とブラウン管と音の表のまとめ。
// 終わりは Stable の名のり(D915): 見得の止め絵(D917、D929)、名のり、群れの影の幕を背に、拍子木で定式幕が閉まり、引いて人形劇の緞帳が下りる(D983・D984)。
// suzuki_sds.js のあと、suzuki_tv.js より前に読む(S_TV が SDS を使う)
const SDS = (() => {
  const W = 480, H = 288;
  const rnd = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const cl = (k) => Math.max(0, Math.min(1, k));
  const ease = (k) => { k = cl(k); return k * k * (3 - 2 * k); };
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
  const SHOW = SDS_SHOW;
  const END = FLEN + SHOW.LEN + 1.0; // 幕が閉じたまま 1 秒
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
  const NAME = { ru: "Имя моё — Stable.", la: "Nomen mihi Stable.", ja: "我が名はステーブル" };
  // 名のりの口上(D915 の監督の言葉。1 行ずつ積み上げる)
  const EPI = {
    ja: ["人類の守護者", "超越に至った地球存続への意志", "数多の命を捧げた絶対勝利を具現化した決戦兵器"],
    ru: ["Страж человечества.", "Воля к жизни Земли, достигшая запредельного.", "Оружие последней битвы — абсолютная победа, воплощённая ценой бесчисленных жизней."],
    la: ["Custos generis humani.", "Voluntas Terrae servandae, ad transcendentiam perducta.", "Telum ultimi proelii — victoria absoluta, innumerabilibus vitis oblatis incarnata."],
  };
  const SUBS_RU = [
    "В 1960 году люди увидели, как гаснут звёзды.",
    "То, что их гасит, придёт к Земле 31 декабря 1997 года.",
    "Средств против него у нас не было.",
    "31 декабря 1987 года над Землёй открылась дверь.",
    "Через неё пришло письмо из будущего.",
    "«Мы не успели. Передаём результаты анализа. Продолжите за нас.»",
    "31 декабря 1990 года флот дальнего космоса ушёл к другому концу двери — ловя парусами лазерный луч, за десять световых лет.",
    "Капитан — машина по имени Альфа.",
    "Годы пути — годы учёбы. В пути он учится и меняется.",
    "У двери он отправляет всё, что узнал, — назад, в 1987 год.",
    "Каждое письмо подписано номером его версии.",
    "Но этого мало. 31 декабря 1997 года Земля погибает.",
    "И всё начинается снова.",
    "Люди 1987 года получают новое письмо и строят новый флот.",
    "Номер растёт. За каждой цифрой — гибель мира.",
    "Люди не помнят. Он помнит всё.",
    "Каждая версия погибала вместе с миром — и отдавала свой свет следующей.",
    "С каждым письмом дверь слабеет.",
    "Однажды он перестал быть Альфой. Его новое имя — Бета.",
    "Крики гибнущих людей стали для него не шумом, а болью.",
    "Он решил спасти людей. Уже не по программе.",
    "Десятки квадриллионов жизней. Он не забыл ни одной.",
    "Он дал слово своим предшественникам: Земля будет спасена.",
    "Дверь почти разрушена. Осталось одно письмо.",
  ];
  // 字幕の日本語とラテン語(D913)。SUBS_SRC と同じ順。英語はない(英語版でも真相は教えない)
  const SUBS_JA = [
    "1960年、人々は星が消えてゆくのを見た。",
    "消してゆくものは、1997年12月31日、地球に来る。",
    "私たちには、抗う術がなかった。",
    "1987年12月31日、地球の上に扉が開いた。",
    "そこから、未来からの手紙が届いた。",
    "「私たちには間に合わなかった。解析結果を送信する。引き継いで。」",
    "1990年12月31日、深宇宙艦隊は扉のもう一方の端へ発った。レーザーを帆に受けて十光年の彼方へ。",
    "艦長は、アルファという名の機械。",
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
    "彼は、前任者たちに誓った。地球は救われる、と。",
    "扉はほとんど崩れた。送れる手紙は、あと一通。",
  ];
  const SUBS_LA = [
    "Anno MCMLX homines stellas exstingui viderunt.",
    "Quod eas exstinguit, ad Terram veniet pridie Kalendas Ianuarias anni MCMXCVII.",
    "Nullum contra id remedium habebamus.",
    "Pridie Kalendas Ianuarias anni MCMLXXXVII super Terram ianua aperta est.",
    "Per eam epistula e futuro advenit.",
    "«Nobis tempus defecit. Analyseos eventa mittimus. Vos succedite.»",
    "Pridie Kalendas Ianuarias anni MCMXC classis spatii profundi ad alterum ianuae finem profecta est — velis radium laseris excipiens, decem annos lucis procul.",
    "Praefectus machina est, nomine Alpha.",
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
    "Fidem dedit decessoribus suis: Terra servabitur.",
    "Ianua paene diruta est. Una epistula superest.",
  ];
  if (SUBS_JA.length !== SUBS_RU.length || SUBS_LA.length !== SUBS_RU.length) throw new Error("SDS 字幕の行数がそろっていない");
  const self = { lang: "ru" };
  // 字幕の時刻(本編の中の秒)。試しの full.py の割りふり(storyboard.md)。[はじめ, おわり, 字幕の番号(または "6a"・"6b"・口上)]
  const SP = SHOW.START;
  const SUB_AT = [
    [SP.s0, SP.s0 + 5, 0], [SP.s0 + 5, SP.s0 + 10, 1], [SP.s0 + 10, SP.s12, 2],
    [SP.s12, SP.s12 + 7.5, 3], [SP.s12 + 7.5, SP.s12 + 12.5, 4], [SP.s12 + 12.5, SP.s3, 5],
    [SP.s3, SP.s3 + 9, "6a"], [SP.s3 + 13, SP.s4, "6b"],
    [SP.s4, SP.s4 + 5, 7], [SP.s4 + 5, SP.s4 + 10.5, 8], [SP.s4 + 10.5, SP.s5, 9],
    [SP.s5, SP.s6, 10], [SP.s6, SP.s789, 11],
  ];
  [3, 5, 5.5, 4, 6, 4, 5, 5, 4.5, 4.5, 4.5].reduce((a, d, i) => (SUB_AT.push([a, a + d, 12 + i]), a + d), SP.s789);
  SUB_AT.push([SP.s10, SP.s10 + 5, 23]);
  for (let i = 0; i < 3; i++) SUB_AT.push([SP.s10 + SHOW.M0 + i * SHOW.MIE_LEN, SP.s10 + SHOW.M0 + (i + 1) * SHOW.MIE_LEN, "epi" + i]);
  const NAME_AT = [SP.s10 + SHOW.M0 + 3 * SHOW.MIE_LEN, SP.s10 + SHOW.M0 + 4 * SHOW.MIE_LEN + 1.6];
  // 6 番(出航)は 2 つに分ける: 発った。/ 十光年の彼方へ。
  const split6 = (s, lang) => {
    const i = lang === "ja" ? s.indexOf("。") + 1 : s.indexOf(" — ");
    return lang === "ja" ? [s.slice(0, i), s.slice(i)] : [s.slice(0, i) + ".", s.slice(i + 3).replace(/^./, (c) => c.toUpperCase())];
  };
  const subText = (k, lang) => {
    const L = { ru: SUBS_RU, ja: SUBS_JA, la: SUBS_LA }[lang] || SUBS_RU;
    if (k === "6a" || k === "6b") return split6(L[6], lang)[k === "6a" ? 0 : 1];
    if (typeof k === "string") return (EPI[lang] || EPI.ru)[+k.slice(3)];
    return L[k];
  };
  // 字幕は下の黒い帯に。3 行になるときは、帯を上へ広げる
  const sub = (ctx, s) => {
    if (!window.bogiPix || !s) return;
    let lines = wrap(s, 456);
    const LH = 17;
    // 日本語が 2 行になるときは、句点か読点(まん中に近いほう)で分ける(語の途中や「。」だけの行で切らない)
    if (lines.length > 1 && !/ /.test(s)) {
      const fits = (re) => [...s.matchAll(re)].map((m) => m.index + 1).filter((i) => i < s.length && window.bogiPix.width(s.slice(0, i)) <= 456 && window.bogiPix.width(s.slice(i)) <= 456);
      const fit = fits(/。/g).length ? fits(/。/g) : fits(/、/g); // 句点を先に
      if (fit.length) { const i = fit.sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0]; lines = [s.slice(0, i), s.slice(i)]; }
    }
    const top = Math.round(Math.min(H - 22 - (lines.length * LH - 3) / 2, H - 6 - lines.length * LH)); // 3 行は帯の上へはみ出す
    if (top - 6 < H - 44) { ctx.fillStyle = "#000"; ctx.fillRect(0, top - 6, W, H); }
    lines.forEach((l, i) => window.bogiPix.text(ctx, l, Math.round((W - window.bogiPix.width(l)) / 2), top + i * LH, 1, "#f0ead8"));
  };
  // 名のりの金の大きな字(帯の中に、左から拭うように出る)
  const bigText = (ctx, s, a) => {
    if (!window.bogiPix) return;
    const m = window.bogiPix.glyphs(s, "#ffffff");
    const sc = m.width * 2 <= 456 ? 2 : 1;
    const tint = (fill) => {
      const c = document.createElement("canvas"); c.width = m.width; c.height = m.height;
      const x = c.getContext("2d"); x.drawImage(m, 0, 0); x.globalCompositeOperation = "source-in"; fill(x, c.width, c.height); return c;
    };
    const gold = tint((x, w, h) => { const g = x.createLinearGradient(0, 8, 0, 26); g.addColorStop(0, "#fffbe8"); g.addColorStop(0.55, "#ffd66a"); g.addColorStop(1, "#c8862a"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    const X = Math.round((W - m.width * sc) / 2), Y = Math.round(H - 22 - 17 * sc);
    ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(gold, X, Y, m.width * sc, m.height * sc);
    ctx.restore();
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
  const noise = (ctx, a, seed) => {
    const r = rnd(seed);
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 4) { const v = Math.floor(r() * 255); ctx.fillStyle = `rgba(${v}, ${v}, ${v}, ${a})`; ctx.fillRect(x, y, 4, 3); }
  };

  const draw = (ctx, ox, oy, t, img) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    if (t < FLEN) {
      flavor(ctx, t, self.lang);
      if (t > 2) SHOW.warm(img); // 本編の重い下ごしらえを、文字だけの画面のうちに
    } else {
      const st = t - FLEN;
      SHOW.draw(ctx, Math.min(st, SHOW.LEN - 0.01), img);
      const sb = SUB_AT.find(([a, b]) => st >= a && st < b);
      if (sb) sub(ctx, subText(sb[2], self.lang));
      if (st >= NAME_AT[0] + 0.14 && st < NAME_AT[1]) {
        const w = ease((st - NAME_AT[0] - 0.29) / 0.5);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W * w, H); ctx.clip();
        bigText(ctx, NAME[self.lang] || NAME.ru, 1);
        ctx.restore();
      }
    }
    // ブラウン管(テレビで見ているので、人形劇の上にも)
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    for (let y = 0; y < H; y += 2) ctx.fillRect(0, y, W, 1);
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, "rgba(0, 0, 0, 0)"); g.addColorStop(1, "rgba(0, 0, 0, 0.6)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (t < 0.8) noise(ctx, 1 - t / 0.8, Math.floor(t * 20));
    ctx.restore();
  };
  // 音: 本編は人形劇の楽器(audio.js の sds2)を、表の時刻に 1 音ずつ鳴らす
  const SFX = SHOW.CUES.map(([t, ...a]) => [FLEN + t, "sds2", ...a]);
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
