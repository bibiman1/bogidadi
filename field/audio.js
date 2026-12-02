// 音(D171、D195)。BGM は場所ごとに切りかえ(重ねて入れかえる)、効果音は名前で鳴らす
// 音のファイル(音楽生成 AI、フリー素材、録音)は BGM_FILES / SFX_FILES に足すだけで差しかわる。ファイルがない間は、仮の合成音で鳴らす
// スマホのブラウザは、最初に画面にふれる(キーを押す)までは音を出せないので、そこで有効にする
(function () {
  const BASE = "./assets/sound/";
  // 真のエンディング(C)のスタッフロールは公園の遊び場の音、最後の声は赤ちゃんの笑い声(D292。出どころは assets/sound/CREDITS.md)
  // ダイナーのジュークボックスのレコード(D334。出どころは assets/sound/CREDITS.md)。調べるたびに次の 1 枚を、1 回だけかける
  const BGM_FILES = { roll_c: "bgm/park.mp3", juke_1: "bgm/juke_sock_hop.mp3", juke_2: "bgm/juke_surfing.mp3", juke_3: "bgm/juke_sax_rock.mp3" }; // 3 枚目はロックンロール(D342)。Surf Shimmy は取れたら足す // 例: { void: "bgm/void.mp3", lake: "bgm/lake.mp3" }
  const SFX_FILES = { baby_laugh: "rec/baby_laugh.mp3" }; // 例: { hyoshigi: "sfx/hyoshigi.mp3" }
  const KEY = "bogidachi.audio.v1";
  const vol = { bgm: 3, sfx: 4 }; // 0〜5
  try {
    Object.assign(vol, JSON.parse(localStorage.getItem(KEY) || "{}"));
  } catch (e) {
    // 保存できない環境では、その回かぎり
  }
  let ctx = null;
  let bgmGain = null;
  let sfxGain = null;
  let cur = null; // { key, node, gain, place }
  let placeLv = 1; // 場所による大きさ(0〜1)。楽団から離れるほど小さく、など
  let want = null; // まだ有効になる前に頼まれた BGM
  const buffers = {};
  const level = (v) => (v / 5) ** 2;
  let warpK = 0; // BGM のくるい(0 はくるわない)。形而アップダウンクイズの不気味さ
  function bgmWarp(k) {
    warpK = k || 0;
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(vol));
    } catch (e) {
      // 保存できなくても続ける
    }
  }
  // iPhone(Safari)は、指を離したとき(touchend / click)でないと音を始めさせない。触れた瞬間に作ると止まったままになり、
  // ずっと無音だった(作者「アイフォンはずっと無音」)。どのきっかけでも、止まっていれば動かし、無音の一瞬を鳴らして目を覚まさせる
  function wake() {
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(ctx.destination);
    s.start(0);
  }
  function unlock() {
    if (ctx) {
      if (ctx.state !== "running") wake();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // iPhone のマナーモード(消音スイッチ)のときは鳴らさない(端末の決まりのまま。作者「マナーモードでは鳴らさない」D304)
    ctx = new AC();
    wake();
    bgmGain = ctx.createGain();
    sfxGain = ctx.createGain();
    bgmGain.gain.value = level(vol.bgm) * 0.5;
    sfxGain.gain.value = level(vol.sfx) * 0.7;
    bgmGain.connect(ctx.destination);
    sfxGain.connect(ctx.destination);
    if (want) {
      const k = want;
      want = null;
      bgm(k);
    }
  }
  ["pointerdown", "keydown", "touchstart", "touchend", "pointerup", "click"].forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
  function load(path) {
    if (!buffers[path])
      buffers[path] = fetch(BASE + path)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(path))))
        .then((b) => ctx.decodeAudioData(b))
        .catch(() => null);
    return buffers[path];
  }
  // 仮の BGM: 場所ごとに高さを変えた、静かな持続音(本物の曲が来るまでの目印)
  function droneNode(key) {
    let h = 0;
    for (const c of key) h = (h * 31 + c.charCodeAt(0)) % 997;
    const base = 110 * 2 ** ((h % 12) / 12);
    const out = ctx.createGain();
    out.gain.value = 0.18;
    const oscs = [1, 1.5, 2.01].map((m, i) => {
      const o = ctx.createOscillator();
      o.type = i ? "sine" : "triangle";
      o.frequency.value = base * m;
      const g = ctx.createGain();
      g.gain.value = [0.5, 0.25, 0.12][i];
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + i * 0.05;
      const lg = ctx.createGain();
      lg.gain.value = 0.1;
      lfo.connect(lg).connect(g.gain);
      lfo.start();
      o.connect(g).connect(out);
      o.start();
      return [o, lfo];
    });
    out.stop = () => oscs.forEach(([o, l]) => (o.stop(), l.stop()));
    return out;
  }
  // 風の音(ファイルなし)。ゲームセンターの裏庭(D804)。ざらざらした音を帯で通し、帯の高さと大きさをゆっくりゆらす
  function windNode() {
    const sec = 4;
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * sec), ctx.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; // 赤みがかった音(低いほうへ寄せる)
      d[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = b;
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 420;
    bp.Q.value = 0.8;
    const out = ctx.createGain();
    out.gain.value = 0.22;
    const lfos = [
      [0.07, 180, bp.frequency],
      [0.11, 0.1, out.gain],
    ].map(([hz, depth, param]) => {
      const o = ctx.createOscillator();
      o.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.value = depth;
      o.connect(g).connect(param);
      o.start();
      return o;
    });
    src.connect(bp).connect(out);
    out.start = () => src.start();
    out.stop = () => (src.stop(), lfos.forEach((o) => o.stop()));
    return out;
  }
  // 旋律を音の部品で鳴らす(ファイルなし)。ぱーでれの断片の「遠き山に日は落ちて」(ドヴォルザーク「新世界より」第 2 楽章の旋律。D432)
  // 霧の向こうから聞こえるように、やわらかい音、こもった音色、こだま。1 回ごとに間をあけてくり返す
  const MELODIES = {
    // 本栖湖の長門(D542、todo 222): パッヘルベルの「カノン」(カノン砲とかける)。作者の楽譜 docs/assets/nagato/bgm/canon_score_author.pdf
    // ニ長調、♩=84。上は旋律、下(bass)は 8 つの音のくり返し(1 回 16 拍)。半音はレ(D4)から、拍は 4 分音符 = 1。null は休み
    // フルコーラス(D582、todo 226): 低音だけ → 2 分音符 → 4 分音符 → 8 分音符 2 回 → 16 分音符 → 作者の楽譜の 8 小節 → 2 分音符にもどって終わる
    // 楽譜にない所は、よく知られた流れを記憶で組んだ(ぱーでれの D434 と同じ)
    canon: {
      beat: 60 / 84,
      gap: 2.5,
      base: 293.66,
      notes: [
        [null, 16],
        [16, 2], [14, 2], [12, 2], [11, 2], [9, 2], [7, 2], [9, 2], [11, 2],
        [12, 2], [11, 2], [9, 2], [7, 2], [5, 2], [4, 2], [5, 2], [2, 2],
        [0, 1], [4, 1], [7, 1], [5, 1], [4, 1], [0, 1], [4, 1], [2, 1], [0, 1], [-3, 1], [0, 1], [7, 1], [5, 1], [9, 1], [7, 1], [5, 1],
        [4, 1], [0, 1], [2, 1], [11, 1], [12, 1], [16, 1], [19, 1], [7, 1], [9, 1], [5, 1], [7, 1], [4, 1], [0, 1], [12, 1], [12, 1], [11, 1],
        [12, 0.5], [11, 0.5], [12, 0.5], [0, 0.5], [-1, 0.5], [7, 0.5], [2, 0.5], [4, 0.5], [0, 0.5], [12, 0.5], [11, 0.5], [9, 0.5], [11, 0.5], [16, 0.5], [19, 0.5], [21, 0.5],
        [17, 0.5], [16, 0.5], [14, 0.5], [17, 0.5], [16, 0.5], [14, 0.5], [12, 0.5], [11, 0.5], [9, 0.5], [7, 0.5], [5, 0.5], [4, 0.5], [2, 0.5], [5, 0.5], [4, 0.5], [2, 0.5],
        [19, 0.5], [16, 0.25], [17, 0.25], [19, 0.5], [16, 0.25], [17, 0.25], [19, 0.25], [7, 0.25], [9, 0.25], [11, 0.25], [12, 0.25], [14, 0.25], [16, 0.25], [17, 0.25],
        [16, 0.5], [12, 0.25], [14, 0.25], [16, 0.5], [4, 0.25], [5, 0.25], [7, 0.25], [9, 0.25], [7, 0.25], [5, 0.25], [7, 0.25], [4, 0.25], [5, 0.25], [7, 0.25],
        [5, 0.5], [9, 0.25], [7, 0.25], [5, 0.5], [4, 0.25], [2, 0.25], [4, 0.25], [2, 0.25], [0, 0.25], [2, 0.25], [4, 0.25], [5, 0.25], [7, 0.25], [9, 0.25],
        [5, 0.5], [9, 0.25], [7, 0.25], [9, 0.5], [11, 0.25], [12, 0.25], [7, 0.25], [9, 0.25], [11, 0.25], [12, 0.25], [14, 0.25], [16, 0.25], [17, 0.25], [19, 0.25],
        [16, 0.5], [12, 0.25], [14, 0.25], [16, 0.5], [14, 0.25], [12, 0.25], [14, 0.25], [11, 0.25], [12, 0.25], [14, 0.25], [16, 0.25], [14, 0.25], [12, 0.25], [11, 0.25],
        [12, 0.5], [9, 0.25], [11, 0.25], [12, 0.5], [0, 0.25], [2, 0.25], [4, 0.25], [5, 0.25], [4, 0.25], [2, 0.25], [4, 0.25], [12, 0.25], [11, 0.25], [12, 0.25],
        [9, 0.5], [12, 0.25], [11, 0.25], [9, 0.5], [7, 0.25], [5, 0.25], [7, 0.25], [5, 0.25], [4, 0.25], [5, 0.25], [7, 0.25], [9, 0.25], [11, 0.25], [12, 0.25],
        [9, 0.5], [12, 0.25], [11, 0.25], [12, 0.5], [11, 0.25], [9, 0.25], [11, 0.25], [12, 0.25], [14, 0.25], [12, 0.25], [11, 0.25], [12, 0.25], [9, 0.25], [11, 0.25],
        [16, 2], [14, 2], [12, 2], [11, 2], [9, 2], [7, 2], [9, 2], [11, 2],
        [12, 4],
      ],
      bass: [
        ...Array.from({ length: 9 }, () => [[-12, 2], [-17, 2], [-15, 2], [-20, 2], [-19, 2], [-24, 2], [-19, 2], [-17, 2]]).flat(),
        [-12, 4],
      ],
      echo: 0.18, // こだまは少なく(16 分音符がにごらないように)
    },
    // 形而アップダウンクイズのスタジオ(仮)。番組の、はずむ合いの手。不気味さで、テンポと音程がくるう(bgmWarp)
    keiji: {
      beat: 0.22,
      gap: 1.4,
      base: 392,
      notes: [[0, 1], [4, 1], [7, 1], [12, 2], [7, 1], [9, 1], [7, 2], [4, 1], [5, 1], [7, 1], [4, 2], [2, 1], [0, 3]],
    },
    padre: {
      beat: 0.92,
      gap: 7,
      base: 261.63 * 2 ** (1 / 12), // ハ長調より半音上(原曲の変ニ長調)
      // [半音(ドから), 拍]
      // 1 番の終わりまで(フルコーラス D434)。作者が送った楽譜(依音イオ編、アカペラ 4 声の Top)から読んだ(D435)
      // 遠き山に / 星は空を / 今日のわざを / 心軽く / 風は涼し / いざや楽しき まどいせん(最後はゆっくり、のばす)
      notes: [
        [4, 1.5], [7, 0.5], [7, 2], [4, 1.5], [2, 0.5], [0, 2], [2, 1], [4, 1], [7, 1], [4, 1], [2, 4],
        [4, 1.5], [7, 0.5], [7, 2], [4, 1.5], [2, 0.5], [0, 2], [2, 1], [4, 1], [2, 1], [0, 1], [0, 4],
        [9, 1.5], [12, 0.5], [12, 2], [11, 1], [7, 1], [9, 2], [9, 1], [12, 1], [11, 1], [7, 1], [9, 4],
        [9, 1.5], [12, 0.5], [12, 2], [11, 1], [7, 1], [9, 2], [9, 1], [12, 1], [11, 1], [7, 1], [9, 4],
        [4, 1.5], [7, 0.5], [7, 2], [4, 1.5], [2, 0.5], [0, 2], [2, 1], [4, 1], [7, 1], [4, 1], [2, 4],
        [4, 1.5], [7, 0.5], [7, 2], [9, 1.5], [12, 0.5], [14, 3], [14, 1.6], [12, 0.6], [14, 1.2], [9, 1.2], [12, 6],
      ],
    },
  };
  function melodyNode(m) {
    const out = ctx.createGain();
    out.gain.value = 0.32;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1500;
    // こだま(遠く、霧の向こう)
    const dl = ctx.createDelay(2);
    dl.delayTime.value = 0.42;
    const fb = ctx.createGain();
    fb.gain.value = 0.38;
    lp.connect(out);
    lp.connect(dl);
    dl.connect(fb).connect(dl);
    dl.connect(out);
    let timer = null;
    let next = 0; // つぎの回が始まる時刻
    const total = m.notes.reduce((a, n) => a + n[1], 0) * m.beat + m.gap;
    if (m.echo != null) fb.gain.value = m.echo;
    const note = (semi, t0, dur, vol = 1) => {
      const f = m.base * 2 ** (semi / 12);
      const g = ctx.createGain();
      const at = Math.min(0.08, dur * 0.3);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.5 * vol, t0 + at);
      g.gain.setTargetAtTime(0.28 * vol, t0 + at + 0.04, 0.4);
      const rel = Math.min(0.18, dur * 0.4);
      g.gain.setTargetAtTime(0, t0 + dur * 0.92, rel);
      const end = t0 + dur * 0.92 + rel * 6; // 消えきったら止める(前は 1 秒鳴らしたままで、16 分音符では部品が重なっていた)
      g.connect(lp);
      const vib = ctx.createOscillator();
      vib.frequency.value = 4.6;
      const vg = ctx.createGain();
      vg.gain.value = f * 0.004;
      vib.connect(vg);
      [[1, "sine", 1], [2, "triangle", 0.22], [0.5, "sine", 0.18]].forEach(([mul, type, amp]) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = f * mul;
        vg.connect(o.frequency);
        const og = ctx.createGain();
        og.gain.value = amp;
        o.connect(og).connect(g);
        o.start(t0);
        o.stop(end);
      });
      vib.start(t0);
      vib.stop(end);
    };
    // 少しずつ並べる(11-13、作者「カノンがノイズが乗ったり途切れたりする」)。前は 1 回分(カノンは 275 音、約 2,500 の音の部品)を
    // 始まる 2 秒前にまとめて作っていて、そのたびに処理が止まり、音がとぎれていた。今は 2 秒先までの音だけを、0.5 秒ごとに足す
    let mi = 0; // 旋律の、次に並べる音
    let mt = 0; // その音の時刻
    let bi = 0; // 低音の、次に並べる音
    let bt0 = 0; // その音の時刻
    const round = () => {
      mi = bi = 0;
      mt = bt0 = next;
    };
    const queue = () => {
      const until = ctx.currentTime + 2;
      for (;;) {
        // 低音(あれば)。旋律と同じ時刻から、別に並べる
        while (m.bass && bi < m.bass.length && bt0 < until) {
          const [semi, b] = m.bass[bi++];
          if (semi != null) note(semi, bt0, b * m.beat, 0.55); // null は休み
          bt0 += b * m.beat;
        }
        while (mi < m.notes.length && mt < until) {
          const [semi, b] = m.notes[mi++];
          // 不気味さ(形而アップダウンクイズ D509): 拍がのびちぢみし、音程がずれる。warpK = 0 ならいつもどおり
          const bt = b * m.beat * (warpK ? 1 + warpK * 0.14 * (Math.random() * 2 - 0.6) : 1);
          if (semi != null) note(semi + (warpK >= 3 ? (Math.random() - 0.5) * warpK * 0.6 : 0), mt, bt); // null は休み
          mt += bt;
        }
        // 1 回を並べ終えたら、間をあけて次の回へ
        if (mi < m.notes.length || (m.bass && bi < m.bass.length)) break;
        next = Math.max(mt + m.gap, next + total * (warpK ? 0.5 : 1));
        round();
        if (next >= until) break;
      }
    };
    out.start = () => {
      next = ctx.currentTime + 1.2;
      round();
      queue();
      timer = setInterval(queue, 500);
    };
    out.stop = () => {
      clearInterval(timer);
      out.disconnect();
    };
    return out;
  }
  // 扉の中(最後の場面のボタンの部屋)の讃美歌 320 番「主よみもとに近づかん」(Lowell Mason "Bethany" 1856。D894、D895)
  // 監督の楽譜(ト長調 6/8。docs/record/2026-11-29/shuyo/score_author.webp)。ビープ音(四角い波)
  // はじめは動いている 1 台が鳴らす旋律だけ(1 声)。電源が入ると(B)、筐体に火が灯るたびにアルト・テノール・バスが加わる(join)。
  // 自分で電源を切ると(C)、音もとぎれる(cut)
  // 半音はト(G4)から、長さは 8 分音符 = 1。[ソプラノ, アルト, テノール, バス]。null は休み
  const HYMNS = (() => {
    const head = [
      [[4, -5, -8, -12], 3], [[2, -7, -10, -17], 2], [[0, -8, -12, -15], 1], // 主 よ み
      [[0, -3, -7, -19], 2], [[-3, -7, -12, -19], 1], [[-3, -7, -12, -19], 3], // も と に
    ];
    const a1 = [...head, [[-5, -8, -12, -24], 3], [[0, -5, -8, -12], 2], [[4, -5, -8, -12], 1], [[2, -5, -10, -17], 5], [null, 1]]; // ち か づ | かん
    const end = [[[-5, -8, -12, -24], 2], [[0, -5, -8, -12], 1], [[2, -1, -7, -17], 2], [[2, -1, -7, -17], 1], [[0, -5, -8, -24], 5], [null, 1]]; // 十 ー 字 架 | に
    const a2 = [...head, ...end];
    const b = [
      [[4, 0, -5, -12], 3], [[5, -3, -7, -19], 2], [[4, 0, -5, -12], 1], // あ り と
      [[4, 0, -5, -12], 2], [[2, -1, -5, -17], 1], [[4, 0, -5, -12], 3], // も な ど
      [[7, 0, -5, -12], 3], [[7, 0, -7, -19], 2], [[4, 0, -5, -12], 1], // か な し
      [[7, 0, -5, -12], 2], [[4, 0, -8, -15], 1], [[2, -1, -5, -17], 3], // む べ き
    ];
    const last = [[[4, -5, -8, -12], 3], [[2, -3, -7, -22], 2], [[0, -5, -8, -12], 1], ...head.slice(3), ...end]; // 主 よ(Am) み …
    return { shuyo: { beat: 60 / 126, gap: 3, base: 392, chords: [...a1, ...a2, ...b, ...last], vols: [0.4, 0.15, 0.15, 0.22] } };
  })();
  function hymnNode(h) {
    const out = ctx.createGain();
    out.gain.value = 0.3;
    const mute = ctx.createGain(); // cut で、ぷつっと落とす
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 4200;
    lp.connect(mute).connect(out);
    // こだまは、声が加わってから広がる(1 台だけのあいだは乾いた音)
    const wet = ctx.createGain();
    wet.gain.value = 0;
    [[0.37, 0.33], [0.61, 0.25]].forEach(([d, f]) => {
      const dl = ctx.createDelay(2);
      dl.delayTime.value = d;
      const fb = ctx.createGain();
      fb.gain.value = f;
      lp.connect(dl);
      dl.connect(fb).connect(dl);
      dl.connect(wet);
    });
    wet.connect(mute);
    const joinAt = [0, Infinity, Infinity, Infinity]; // 声ごとの、鳴りはじめる時刻
    let timer = null;
    let dead = false;
    let ci = 0; // 次に並べる和音
    let ct = 0; // その時刻
    const queued = []; // 並べたが、まだ鳴り終わっていない和音(加わる声を、あとから足すため)
    const note = (semi, t0, dur, v) => {
      const g = ctx.createGain();
      const vol = h.vols[v];
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.004);
      g.gain.setValueAtTime(vol, t0 + Math.max(0.01, dur - 0.06));
      g.gain.linearRampToValueAtTime(0, t0 + Math.max(0.02, dur - 0.05)); // 音と音のあいだを少し切る(ピッ、ピッ)
      g.connect(lp);
      const o = ctx.createOscillator();
      o.type = "square";
      o.frequency.value = h.base * 2 ** (semi / 12);
      o.connect(g);
      o.start(t0);
      o.stop(t0 + dur);
    };
    // 和音を鳴らす。加わる声は、灯る時刻(joinAt)から。和音の途中で灯るなら、その時刻から入れる
    const play = (q) =>
      q.ch.forEach((semi, v) => {
        if (q.t >= joinAt[v]) note(semi, q.t, q.d, v);
        else if (q.t + q.d - 0.08 > joinAt[v]) note(semi, joinAt[v], q.t + q.d - joinAt[v], v);
      });
    const queue = () => {
      if (dead) return;
      const now = ctx.currentTime;
      while (queued.length && queued[0].t + queued[0].d < now) queued.shift();
      const until = now + 2;
      while (ct < until) {
        const [ch, b] = h.chords[ci];
        const d = b * h.beat;
        if (ch) {
          const q = { t: ct, d, ch };
          play(q);
          queued.push(q);
        }
        ct += d;
        if (++ci >= h.chords.length) {
          ci = 0;
          ct += h.gap; // 1 回ごとに間をあける
        }
      }
    };
    out.start = () => {
      ct = ctx.currentTime + 1.2;
      queue();
      timer = setInterval(queue, 500);
    };
    out.stop = () => {
      dead = true;
      clearInterval(timer);
      out.disconnect();
    };
    // 声が加わる(delays 秒後に、アルト・テノール・バスの順)。筐体に火が灯る瞬間に重ねるので(監督「タイミングが重要」)、
    // 鳴っている音の途中でも、その時刻から入れる。もう並べてある和音にも足す。音が出るまでの遅れ(outputLatency)だけ早める
    out.join = (delays) => {
      const now = ctx.currentTime - (ctx.outputLatency || 0);
      delays.forEach((d, i) => {
        const v = i + 1;
        if (joinAt[v] !== Infinity) return;
        const at = Math.max(ctx.currentTime, now + d);
        joinAt[v] = at;
        queued.forEach((q) => {
          if (q.t >= at) note(q.ch[v], q.t, q.d, v);
          else if (q.t + q.d - 0.08 > at) note(q.ch[v], at, q.t + q.d - at, v); // 鳴っている音の途中から
        });
      });
      wet.gain.setValueAtTime(0, ctx.currentTime);
      wet.gain.linearRampToValueAtTime(0.25, Math.max(ctx.currentTime, now + delays[delays.length - 1]) + 0.5);
    };
    // こだまが広がる(灯りが地平まで走る絵のあいだ)
    out.swell = (sec) => {
      const now = ctx.currentTime;
      wet.gain.cancelScheduledValues(now);
      wet.gain.setValueAtTime(wet.gain.value, now);
      wet.gain.linearRampToValueAtTime(0.45, now + sec);
    };
    // 電源が切れる: その場でとぎれる(だんだん小さくしない)
    out.cut = () => {
      if (dead) return;
      dead = true;
      clearInterval(timer);
      const now = ctx.currentTime;
      mute.gain.cancelScheduledValues(now);
      mute.gain.setValueAtTime(1, now);
      mute.gain.linearRampToValueAtTime(0, now + 0.03);
    };
    return out;
  }
  // 廃兵院の舞台の楽団の曲「ジョン・ブラウン」(アメリカ民謡。D897)。監督の楽譜(変ロ長調 4/4。docs/record/2026-11-29/john_brown_score_author.gif)
  // アコーディオンらしい音(少しずらした 2 枚のリード、ふいごの息のゆれ)で旋律、伴奏は行進曲のズン・チャッ(1・3 拍にベース、2・4 拍に和音)。
  // 楽団から離れるほど小さく聞こえるのは、マップの bgmLevel のまま。半音は B♭4 から、拍は 4 分音符 = 1。null は休み
  const BANDS = (() => {
    const head = [[-5, 1], [-5, 1], [-8, 0.75], [-5, 0.25], [0, 0.75], [2, 0.25], [4, 0.75], [4, 0.25], [4, 0.75], [2, 0.25]]; // ジョンブラウンはどれいの | かいほ
    const mel = [
      ...head, [0, 1.5], [null, 0.5], // うに
      [-3, 1], [-3, 1], [0, 0.75], [-1, 0.25], [0, 0.75], [-3, 0.25], [-5, 0.75], [-3, 0.25], [-5, 0.75], [-8, 0.25], [-5, 1.5], [null, 0.5], // ジョンブラウンはどれいの | しあわせに
      ...head, [0, 1], [0, 0.75], [0, 0.25], // ジョンブラウンはいのちを | すてたけどここ
      [2, 1], [2, 1], [0, 1], [-1, 1], [0, 3], [null, 1], // ろはここ | に
      [-5, 1.5], [-7, 0.5], [-8, 0.75], [-5, 0.25], [0, 0.75], [2, 0.25], [4, 2], [0, 1.5], [null, 0.5], // (合唱)はえあれそのしょう | がい
      [-3, 1.5], [-1, 0.5], [0, 0.75], [-1, 0.25], [0, 0.75], [-3, 0.25], [-5, 2], [-8, 1.5], [null, 0.5], // みんしゅうのとも | よ
      [-5, 1.5], [-7, 0.5], [-8, 0.75], [-5, 0.25], [0, 0.75], [2, 0.25], [4, 2], [0, 0.5], [null, 0.5], [0, 1], // はえあれその | しめいと
      [2, 1], [2, 1], [0, 1], [-1, 1], [0, 3], [null, 1], // わのほこ | り
    ];
    // 拍ごとの和音(16 小節 × 4 拍)。b はベース(1 拍目、3 拍目)、t は 2・4 拍の和音
    const C = { Bb: { b: [-24, -29], t: [-12, -8, -5] }, F7: { b: [-29, -22], t: [-13, -10, -7] }, Eb: { b: [-19, -24], t: [-15, -12, -7] }, D7: { b: [-20, -20], t: [-16, -13, -10] }, Gm: { b: [-27, -27], t: [-15, -12, -8] }, Bb7: { b: [-24, -24], t: [-14, -12, -8] }, Cm: { b: [-22, -27], t: [-15, -10, -7] } };
    const bar = (a, b, c, d) => [a, b || a, c || a, d || c || a];
    const ch = [
      bar("Bb"), bar("Bb", "F7", "Bb", "Bb"), bar("Eb"), bar("Bb"),
      bar("Bb"), bar("Bb", "D7", "Gm", "Bb7"), bar("Cm", "Cm", "Bb", "F7"), bar("Bb"),
      bar("Bb"), bar("Bb"), bar("Eb"), bar("Bb"),
      bar("Bb"), bar("Bb", "D7", "Gm", "Bb7"), bar("Cm", "Cm", "Bb", "F7"), bar("Bb"),
    ].flat().map((k) => C[k]);
    return { haihei: { beat: 60 / 100, base: 466.16, gap: 2, mel, ch } };
  })();
  function bandNode(m) {
    const out = ctx.createGain();
    out.gain.value = 0.42;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2600;
    lp.Q.value = 0.7;
    lp.connect(out);
    // 大広場のひびき
    [[0.11, 0.3], [0.23, 0.22]].forEach(([d, f]) => {
      const dl = ctx.createDelay(1);
      dl.delayTime.value = d;
      const fb = ctx.createGain();
      fb.gain.value = f;
      const w = ctx.createGain();
      w.gain.value = 0.35;
      lp.connect(dl);
      dl.connect(fb).connect(dl);
      dl.connect(w).connect(out);
    });
    // ふいごの息: ゆっくり大きさがゆれる
    const bel = ctx.createGain();
    bel.connect(lp);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.35;
    const lg = ctx.createGain();
    lg.gain.value = 0.08;
    lfo.connect(lg).connect(bel.gain);
    // リード: 旋律は少しずらした 2 枚(ミュゼット)と 1 オクターブ下を弱く、和音は 2 枚、ベースはのこぎりと四角
    const PARTS = { mel: [[1, "sawtooth", 0.45, -6], [1, "sawtooth", 0.45, 6], [0.5, "square", 0.12, 0]], chord: [[1, "sawtooth", 0.5, 0], [1, "sawtooth", 0.5, 5]], bass: [[1, "sawtooth", 0.6, 0], [0.5, "square", 0.35, 0]] };
    const reed = (semi, t0, dur, vol, kind) => {
      const f = m.base * 2 ** (semi / 12);
      const g = ctx.createGain();
      const a = kind === "chord" ? 0.015 : 0.035;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + a);
      g.gain.setValueAtTime(vol * 0.9, t0 + Math.max(a, dur - 0.05));
      g.gain.linearRampToValueAtTime(0, t0 + dur);
      g.connect(bel);
      PARTS[kind].forEach(([mul, type, amp, cents]) => {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = f * mul;
        o.detune.value = cents;
        const og = ctx.createGain();
        og.gain.value = amp;
        o.connect(og).connect(g);
        o.start(t0);
        o.stop(t0 + dur + 0.02);
      });
    };
    // 2 秒先までを 0.5 秒ごとに並べる(カノンと同じ。まとめて作ると、音がとぎれる)
    let timer = null;
    let r0 = 0; // この回の始まり
    let mi = 0; // 旋律の、次に並べる音
    let mt = 0;
    let ci = 0; // 伴奏の、次に並べる拍
    const total = m.ch.length * m.beat;
    const queue = () => {
      const until = ctx.currentTime + 2;
      for (;;) {
        while (mi < m.mel.length && mt < until) {
          const [semi, b] = m.mel[mi++];
          const d = b * m.beat;
          if (semi != null) reed(semi, mt, d * 0.96, 0.16, "mel");
          mt += d;
        }
        while (ci < m.ch.length && r0 + ci * m.beat < until) {
          const c = m.ch[ci];
          const tb = r0 + ci * m.beat;
          const pos = ci % 4;
          if (pos === 0 || pos === 2) reed(c.b[pos ? 1 : 0], tb, m.beat * 0.55, 0.13, "bass");
          else c.t.forEach((semi) => reed(semi, tb, m.beat * 0.35, 0.045, "chord"));
          ci++;
        }
        if (mi < m.mel.length || ci < m.ch.length) break;
        r0 += total + m.gap; // 1 回ごとに少し間をあけて、また頭から
        mi = ci = 0;
        mt = r0;
        if (r0 >= until) break;
      }
    };
    out.start = () => {
      lfo.start();
      r0 = mt = ctx.currentTime + 0.6;
      queue();
      timer = setInterval(queue, 500);
    };
    out.stop = () => {
      clearInterval(timer);
      lfo.stop();
      out.disconnect();
    };
    return out;
  }
  // 鳴っている BGM に合図を送る(讃美歌の join、cut)。まだ鳴っていなければ何もしない
  function bgmCall(name, ...args) {
    const n = cur && cur.node;
    if (n && typeof n[name] === "function") n[name](...args);
  }
  // opts.once: くり返さず 1 回だけかけ、終わったら opts.onEnd(ジュークボックスのレコード)
  function bgm(key, opts = {}) {
    if (!key) return;
    if (!ctx) {
      want = key;
      return;
    }
    if (cur && cur.key === key) return;
    const old = cur;
    const g = ctx.createGain();
    g.gain.value = 0;
    const p = ctx.createGain(); // 場所による大きさ(bgmLevel)
    p.gain.value = placeLv;
    g.connect(p).connect(bgmGain);
    cur = { key, gain: g, node: null, place: p };
    const mine = cur;
    const start = (node) => {
      if (cur !== mine) return node && node.stop && node.stop();
      mine.node = node;
      node.connect(g);
      if (node.start) node.start();
      g.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.4);
    };
    if (key === "silence") {
      // 無音: 前の音を消すだけ(仮の持続音も鳴らさない)
    } else if (Array.isArray(BGM_FILES[key])) {
      // 何曲か: 1 曲目から順にかけて、最後の曲のあとは 1 曲目へ(読めない曲はとばす)
      const files = BGM_FILES[key];
      Promise.all(files.map(load)).then((bufs) => {
        const list = bufs.filter(Boolean);
        if (!list.length) return start(droneNode(key));
        const out = ctx.createGain();
        let src = null;
        let stopped = false;
        const play = (i) => {
          if (stopped) return;
          src = ctx.createBufferSource();
          src.buffer = list[i % list.length];
          src.connect(out);
          src.onended = () => play(i + 1);
          src.start();
        };
        out.start = () => play(0);
        out.stop = () => {
          stopped = true;
          if (src) src.stop();
        };
        start(out);
      });
    } else if (BGM_FILES[key])
      load(BGM_FILES[key]).then((buf) => {
        if (!buf) return start(droneNode(key));
        const s = ctx.createBufferSource();
        s.buffer = buf;
        s.loop = !opts.once;
        if (opts.once)
          s.onended = () => {
            if (cur === mine && opts.onEnd) opts.onEnd();
          };
        start(s);
      });
    else if (MELODIES[key]) start(melodyNode(MELODIES[key]));
    else if (HYMNS[key]) start(hymnNode(HYMNS[key]));
    else if (BANDS[key]) start(bandNode(BANDS[key]));
    else if (key === "kaze") start(windNode());
    else start(droneNode(key));
    if (old) {
      old.gain.gain.cancelScheduledValues(ctx.currentTime);
      old.gain.gain.setValueAtTime(old.gain.gain.value, ctx.currentTime);
      old.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
      setTimeout(() => old.node && old.node.stop && old.node.stop(), 1400);
    }
  }
  // 場所による BGM の大きさ(毎フレーム呼ばれる。変わったときだけ、なめらかに寄せる)
  function bgmLevel(v) {
    if (Math.abs(v - placeLv) < 0.005) return;
    placeLv = v;
    if (cur && cur.place) cur.place.gain.setTargetAtTime(v, ctx.currentTime, 0.25);
  }
  // 仮の効果音(合成)
  function tone(type, f0, f1, dur, peak, delay = 0) {
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(sfxGain);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function noise(dur, peak, lp, delay = 0) {
    const t = ctx.currentTime + delay;
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource();
    s.buffer = b;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = lp;
    const g = ctx.createGain();
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(sfxGain);
    s.start(t);
  }
  // 紙をめくる音(D326): 高い帯域のこすれ(ザッ)に、紙の繊維のパチパチを混ぜ、最後に軽く落ちる(パサッ)
  function paper() {
    const t = ctx.currentTime;
    const sr = ctx.sampleRate;
    const dur = 0.42;
    const b = ctx.createBuffer(1, Math.floor(sr * dur), sr);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      const u = i / sr;
      const swish = u < 0.3 ? Math.sin((Math.PI * u) / 0.3) ** 1.5 : 0; // こすれ: ふくらんで消える
      const land = u > 0.3 ? Math.exp(-(u - 0.3) * 45) : 0; // 落ちる
      const crackle = Math.random() < 0.012 ? 2.5 : 1; // 繊維のパチパチ
      d[i] = (Math.random() * 2 - 1) * (swish * 0.55 * crackle + land * 0.8);
    }
    const s = ctx.createBufferSource();
    s.buffer = b;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 900;
    const bp = ctx.createBiquadFilter();
    bp.type = "peaking";
    bp.frequency.value = 4200;
    bp.gain.value = 6;
    const g = ctx.createGain();
    g.gain.value = 0.35;
    s.connect(hp).connect(bp).connect(g).connect(sfxGain);
    s.start(t);
  }
  const SYNTH = {
    clap: () => {
      // 空の客席の拍手(こだま)。短い雑音を、ばらばらにいくつも
      for (let k = 0; k < 14; k++) noise(0.03, 0.18, 2600, k * 0.05 + Math.random() * 0.04);
    },
    hyoshigi: () => (tone("square", 1400, 900, 0.05, 0.3), noise(0.04, 0.4, 4000)),
    clang: () => (tone("square", 880, 860, 0.18, 0.15), tone("sine", 1760, 1700, 0.25, 0.1)),
    boom: () => (noise(1.2, 0.9, 260), tone("sine", 70, 30, 1.0, 0.6)),
    // 長門の斉射(D564): 割れる音のあと、長い轟き
    salvo: () => (noise(0.18, 0.9, 2400), noise(2.2, 1.0, 200), tone("sine", 62, 24, 1.8, 0.8), tone("sine", 45, 22, 2.4, 0.5, 0.12)),
    // 高い空の爆発: 遠く、低く、長い
    nuke: () => (noise(3.5, 0.7, 120), tone("sine", 38, 20, 3.2, 0.6), noise(1.2, 0.35, 500, 0.05)),
    // 伝声管の呼び笛(二度)
    tube: () => (tone("sine", 1900, 1850, 0.35, 0.12), tone("sine", 1900, 1850, 0.35, 0.12, 0.45)),
    // 注水: 水の流れこむ音と、艦のきしみ
    flood: () => (noise(3.0, 0.22, 700), tone("sawtooth", 82, 64, 1.4, 0.06, 0.6), tone("sawtooth", 70, 58, 1.6, 0.05, 2.0)),
    chime: () => (tone("sine", 1880, 1860, 1.4, 0.18), tone("sine", 2820, 2800, 0.9, 0.08, 0.02)),
    oink: () => tone("sawtooth", 260, 160, 0.22, 0.2),
    pop: () => tone("sine", 220, 120, 0.12, 0.35),
    // スポン: 土から抜ける。吸いつく音が高く跳ね上がり、空気の抜ける音と、軽い余韻(ハンガーの畑で引きぬく)
    ignite: () => (noise(0.4, 0.5, 1800), tone("triangle", 180, 420, 0.25, 0.12)), // ぴーに火がつく(D726)
    fizzle: () => noise(0.6, 0.22, 5000), // 火が消える(D726)
    spon: () => (tone("sine", 260, 1500, 0.06, 0.45), noise(0.035, 0.35, 2500, 0.03), tone("triangle", 700, 520, 0.14, 0.22, 0.05), tone("sine", 140, 90, 0.08, 0.3)),
    item: () => [660, 880, 1320].forEach((f, i) => tone("triangle", f, f, 0.18, 0.18, i * 0.08)),
    observe: () => [880, 1100, 1320, 1760].forEach((f, i) => tone("sine", f, f, 0.5, 0.1, i * 0.12)),
    whir: () => tone("sine", 120, 90, 0.6, 0.2),
    // 電鈴(長門の発砲の合図 D562): 短い四角の音を速くくり返す
    denrei: () => {
      for (let i = 0; i < 18; i++) tone("square", 1180, 1160, 0.045, 0.09, i * 0.075);
    },
    // ミイラさまの声: 低く、かすれた、もごもごした一音(高さを少しずつ変える)
    mumble: () => {
      const f = 105 + Math.random() * 55;
      tone("triangle", f, f * (0.82 + Math.random() * 0.3), 0.1, 0.16);
      noise(0.06, 0.05, 900);
    },
    // メニュー: カーソル、決める、もどる
    cursor: () => tone("square", 1320, 1320, 0.035, 0.07),
    ok: () => (tone("square", 990, 990, 0.05, 0.08), tone("square", 1480, 1480, 0.07, 0.08, 0.05)),
    // ピンポン: クイズの解答者が答えた(形而アップダウンクイズ D513)
    // こわれたふり(D521): 音が一つのまま鳴りっぱなしになり、ぷつっと切れる(だんだん小さくしない)
    crashBuzz: () => {
      const t = ctx.currentTime;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.07, t);
      g.gain.setValueAtTime(0.07, t + 2.5);
      g.gain.linearRampToValueAtTime(0, t + 2.52);
      g.connect(sfxGain);
      for (const [type, f] of [["square", 331], ["sawtooth", 662.5]]) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = f;
        o.connect(g);
        o.start(t);
        o.stop(t + 2.55);
      }
    },
    crashTick: () => (noise(0.12, 0.25, 6000), tone("square", 90, 60, 0.15, 0.12)),
    pinpon: () => (tone("sine", 1320, 1320, 0.16, 0.16), tone("sine", 1040, 1040, 0.3, 0.16, 0.16)),
    // 問いの合図(D517): ふつうの問いは明るく、よくわからない問いは濁る
    kjNorm: () => (tone("triangle", 880, 880, 0.12, 0.12), tone("triangle", 1320, 1320, 0.18, 0.12, 0.1)),
    kjOdd: () => (tone("sawtooth", 233, 220, 0.5, 0.1), tone("sawtooth", 247, 262, 0.5, 0.1), tone("sine", 117, 110, 0.6, 0.12)),
    back: () => (tone("square", 990, 990, 0.05, 0.07), tone("square", 660, 660, 0.07, 0.07, 0.05)),
    // 紙をめくる音(雑誌 D325、D326)
    page: () => paper(),
    // ピンボール(D327)
    pb_flip: () => (noise(0.03, 0.25, 1600), tone("square", 150, 90, 0.04, 0.08)),
    pb_bumper: () => (tone("square", 880, 840, 0.06, 0.1), tone("sine", 1320, 1300, 0.12, 0.08, 0.01)),
    pb_sling: () => (tone("square", 520, 400, 0.04, 0.08), noise(0.02, 0.2, 3000)),
    pb_lane: () => tone("triangle", 1500, 1500, 0.08, 0.1),
    pb_launch: () => (noise(0.25, 0.3, 900), tone("sine", 120, 60, 0.2, 0.15)),
    // ぽんぽんカーの線が張りきる「ビン」(ゴムの弦をはじいた音: 高い音がふるえながら下がる D338)
    // クラクション(2 音の和音、ブリキのおもちゃの車らしい細い音)と空ぶかし(回転が上がって落ちる)。きーが帰るときの抗議(D364)
    // ピンボールのリプレイの音(台の中の木の板を打つノッカー)
    knock: () => (tone("square", 96, 48, 0.14, 0.5), noise(0.07, 0.6, 500)),
    siren: () => (tone("triangle", 640, 980, 0.42, 0.13), tone("triangle", 980, 640, 0.42, 0.13, 0.45)), // パトカー(長門の通り D677)
    horn: () => (tone("square", 392, 392, 0.32, 0.09), tone("square", 494, 494, 0.32, 0.07)),
    rev: () => (tone("sawtooth", 70, 210, 0.35, 0.16), tone("sawtooth", 210, 80, 0.45, 0.14, 0.35), noise(0.6, 0.18, 700)),
    // ガタガタ: きーが負けて震える(D639)。乾いた小さな打音を速く、だんだん弱く
    // 天板が割れる(D806): 板の割れる乾いた音に、牌が散るかちゃかちゃ
    bari: () => (noise(0.09, 0.9, 1400), tone("square", 180, 60, 0.12, 0.3), [0.1, 0.16, 0.21, 0.27, 0.34, 0.42].forEach((d, i) => noise(0.02, 0.35 * (1 - i / 7), 4200 + (i % 2) * 1500, d))),
    // 裏口の戸(D806): あくときはきいっ、閉まるときはばたん
    doorOpen: () => (tone("sawtooth", 420, 610, 0.28, 0.05), noise(0.03, 0.2, 2000)),
    doorClose: () => (noise(0.08, 0.7, 380), tone("square", 110, 55, 0.12, 0.35)),
    gata: () => {
      for (let i = 0; i < 22; i++) noise(0.025, 0.28 * (1 - i / 26), 1800 + (i % 2) * 900, i * 0.07);
    },
    pon_snap: () => (tone("triangle", 520, 260, 0.45, 0.32), tone("sine", 1040, 300, 0.3, 0.12), tone("square", 130, 70, 0.25, 0.06)),
    shutter: () => (noise(0.03, 0.5, 5000), tone("square", 1800, 1500, 0.02, 0.12), noise(0.04, 0.4, 3000, 0.09)),
    // 手ざわり(D741): 調べると、物が音で一度だけ応える
    tzBuzzSoft: () => [0, 0.12, 0.3, 0.38].forEach((d) => (tone("sawtooth", 100, 100, 0.07, 0.1, d), noise(0.05, 0.12, 3000, d))), // 非常灯がひとりでにじじっ(D748: 小さなスピーカーでも聞こえるように)
    tzCrt: () => (noise(0.03, 0.45, 4000), tone("sine", 4200, 4200, 0.9, 0.05, 0.02), tone("square", 900, 90, 0.1, 0.28, 0.95), noise(0.04, 0.3, 2500, 0.95)), // ブラウン管がつき、ぷつっと消える(D748)
    tzNeedle: () => [0, 0.18, 0.42, 0.7, 1.0].forEach((d, i) => (noise(0.015, 0.45 * (1 - i / 6), 5000, d), tone("square", 1800, 1800, 0.02, 0.14 * (1 - i / 6), d))), // 計器の針がかちかち(D748)
    kRadio: () => (noise(1.15, 0.32, 2600), tone("sine", 1500, 700, 0.9, 0.05, 0.1), tone("square", 700, 240, 0.06, 0.18, 1.2), noise(0.04, 0.3, 2000, 1.2)), // 機内の無線機がざーっと鳴り、ぷつっと切れる(D753)
    kHelmet: () => [0, 0.3, 0.6].forEach((d, i) => (tone("square", 380 - i * 40, 220, 0.05, 0.2 * (1 - i * 0.3), d), noise(0.03, 0.3 * (1 - i * 0.3), 1800, d))), // ヘルメットがことり、ことっ(D753。小さなスピーカーでも鳴る高さ)
    tzTurbine: () => (tone("sawtooth", 46, 40, 1.8, 0.18), tone("sawtooth", 92, 80, 1.7, 0.24), tone("sine", 184, 160, 1.4, 0.18), noise(1.4, 0.5, 450)), // タービンがごうん(D748: 92 と 184 Hz を重ね、スマホでも鳴る)
    // 深宇宙艦隊の番組のフレーバー(D920)。本編の音は下の SDS2(人形劇の楽器)
    sdsKey: () => (noise(0.012, 0.1, 3600), tone("square", 660, 540, 0.01, 0.03)), // フレーバーの打鍵(D920。小さな一打)
  };
  // 深宇宙艦隊の人形劇の楽器(todo 406。試しは docs/record/2026-12-03/sds_sound/sound.js)。番組の音の表から sfx("sds2", 楽器, ...引数) で呼ぶ。
  // 番組をやめたら sfx("sds2Stop") で、鳴っている長い音ごと消す(専用の通り道を絞って作り直す)
  const SDS2 = (() => {
    let bus = null;
    const nbuf = {};
    const out = () => {
      if (!bus) {
        bus = ctx.createGain();
        bus.gain.value = 0.8;
        bus.connect(sfxGain);
      }
      return bus;
    };
    const noiseBuf = (d) => {
      const k = Math.ceil(d * 10) / 10;
      if (nbuf[k]) return nbuf[k];
      const b = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * k)), ctx.sampleRate);
      const a = b.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      return (nbuf[k] = b);
    };
    const env = (g, t, peak, att, dur, rel) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + att);
      g.gain.setValueAtTime(peak, t + Math.max(att, dur - rel));
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
    };
    function osc(type, f, t, dur, peak, o = {}) {
      const s = ctx.createOscillator();
      s.type = type;
      s.frequency.setValueAtTime(f, t);
      if (o.f1) s.frequency.exponentialRampToValueAtTime(o.f1, t + (o.glide || dur));
      if (o.vib) {
        const l = ctx.createOscillator(), lg = ctx.createGain();
        l.frequency.value = o.vib;
        lg.gain.value = f * 0.006;
        l.connect(lg).connect(s.frequency);
        l.start(t);
        l.stop(t + dur + 0.1);
      }
      const g = ctx.createGain();
      let node = s;
      if (o.lp) {
        const f2 = ctx.createBiquadFilter();
        f2.type = "lowpass";
        f2.Q.value = o.q || 1;
        f2.frequency.setValueAtTime(o.lp, t);
        if (o.lpEnv) {
          f2.frequency.linearRampToValueAtTime(o.lpEnv, t + 0.06);
          f2.frequency.linearRampToValueAtTime(o.lp * 1.3, t + Math.min(dur, 0.4));
        }
        node.connect(f2);
        node = f2;
      }
      if (o.decay) {
        g.gain.setValueAtTime(peak, t);
        g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      } else env(g, t, peak, o.att ?? 0.02, dur, o.rel ?? 0.06);
      node.connect(g).connect(out());
      s.start(t);
      s.stop(t + dur + 0.1);
    }
    function nz(t, dur, peak, type, f, o = {}) {
      const s = ctx.createBufferSource();
      s.buffer = noiseBuf(dur + 0.1);
      const fl = ctx.createBiquadFilter();
      fl.type = type;
      fl.frequency.setValueAtTime(f, t);
      fl.Q.value = o.q || 0.8;
      if (o.f1) fl.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
      const g = ctx.createGain();
      if (o.att) env(g, t, peak, o.att, dur, o.rel ?? dur * 0.4);
      else {
        g.gain.setValueAtTime(peak, t);
        g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      }
      s.connect(fl).connect(g).connect(out());
      s.start(t);
      s.stop(t + dur + 0.1);
    }
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const I = {
      brass: (t, m, d, v = 0.12) => (osc("sawtooth", hz(m), t, d, v, { lp: 700, lpEnv: 2600, q: 2, att: 0.03, vib: 5.5 }), osc("square", hz(m), t, d, v * 0.35, { lp: 1800, att: 0.03 })),
      tuba: (t, m, d, v = 0.2) => osc("sawtooth", hz(m), t, d, v, { lp: 420, lpEnv: 900, att: 0.02 }),
      glock: (t, m, v = 0.06) => (osc("sine", hz(m), t, 0.9, v, { decay: 1 }), osc("sine", hz(m) * 2.76, t, 0.3, v * 0.4, { decay: 1 })),
      snare: (t, v = 0.16) => (nz(t, 0.14, v, "bandpass", 2200, { q: 0.7 }), osc("triangle", 190, t, 0.08, v * 0.8, { f1: 140, decay: 1 })),
      bd: (t, v = 0.5) => osc("sine", 120, t, 0.35, v, { f1: 42, glide: 0.2, decay: 1 }),
      cym: (t, v = 0.08) => nz(t, 1.4, v, "highpass", 6500),
      hyoshigi: (t, v = 0.55) => (nz(t, 0.05, v, "bandpass", 2600, { q: 9 }), osc("sine", 1880, t, 0.09, v * 0.5, { decay: 1 }), osc("sine", 2950, t + 0.004, 0.06, v * 0.3, { decay: 1 })),
      pad: (t, ms, d, v = 0.05, type = "triangle", att = 0.4) => ms.forEach((m) => (osc(type, hz(m), t, d, v, { att: d * att, rel: d * 0.35 }), osc("sine", hz(m) * 1.003, t, d, v * 0.6, { att: d * att, rel: d * 0.35 }))),
      choir: (t, ms, d, v = 0.045) => ms.forEach((m) => { for (const dt of [-0.004, 0, 0.005]) osc("sawtooth", hz(m) * (1 + dt), t, d, v * 0.5, { lp: 1400, att: d * 0.25, rel: d * 0.4, vib: 5 }); }),
      ping: (t, m, v = 0.05) => osc("sine", hz(m), t, 0.5, v, { decay: 1 }),
      drone: (t, d, m = 36, v = 0.12) => (osc("sine", hz(m), t, d, v, { att: 2, rel: 2 }), osc("sawtooth", hz(m + 7), t, d, v * 0.15, { lp: 300, att: 3, rel: 2 })),
      whoosh: (t, d, v = 0.14, up = true) => nz(t, d, v, "bandpass", up ? 300 : 3000, { f1: up ? 4000 : 200, q: 2, att: d * 0.7, rel: d * 0.3 }),
      rumble: (t, d, v = 0.3) => nz(t, d, v, "lowpass", 90, { att: d * 0.6, rel: d * 0.2 }),
      tick: (t, v = 0.08) => (nz(t, 0.015, v, "highpass", 3000), osc("square", 880, t, 0.02, v * 0.4, { decay: 1 })),
      tty: (t, d) => { for (let x = 0; x < d; x += 0.05 + Math.random() * 0.05) I.tick(t + x, 0.06); },
      morse: (t, d) => {
        let x = 0;
        while (x < d) {
          const L = Math.random() < 0.4 ? 0.18 : 0.06;
          osc("sine", 1250, t + x, L, 0.05, { att: 0.005, rel: 0.005 });
          x += L + 0.06 + (Math.random() < 0.25 ? 0.2 : 0);
        }
      },
      thump: (t, v = 0.4) => (osc("sine", 70, t, 0.25, v, { f1: 38, decay: 1 }), nz(t, 0.08, v * 0.3, "lowpass", 400)),
      heart: (t, v = 0.5) => (I.thump(t, v), I.thump(t + 0.22, v * 0.7)),
      crash: (t, v = 0.4) => (nz(t, 2.2, v, "lowpass", 3000), osc("sine", 55, t, 2, v, { f1: 28, decay: 1 })),
      stasis: (t, v = 0.05) => [84, 85, 91, 96].forEach((m) => osc("sine", hz(m), t, 2.4, v, { att: 0.005, rel: 1.5 })),
      sting: (t, v = 0.12) => ([72, 79, 84, 88].forEach((m) => osc("triangle", hz(m), t, 1.8, v * 0.4, { decay: 1 })), osc("sine", 55, t, 1.5, v * 3, { f1: 30, decay: 1 }), nz(t, 0.6, v, "highpass", 5000)),
      crackle: (t, d, v = 0.08) => { for (let x = 0; x < d; x += 0.03 + Math.random() * 0.12) nz(t + x, 0.03, v * Math.random(), "bandpass", 1500 + Math.random() * 3000, { q: 3 }); },
      timp: (t, d, m = 31, v = 0.18) => { for (let x = 0; x < d; x += 0.07) osc("sine", hz(m), t + x, 0.3, v * (0.4 + 0.6 * x / d), { f1: hz(m) * 0.92, decay: 1 }); },
    };
    return {
      play: (name, ...a) => I[name] && I[name](ctx.currentTime + 0.02, ...a),
      stop: () => {
        if (!bus) return;
        const b = bus;
        bus = null;
        b.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        setTimeout(() => b.disconnect(), 600);
      },
    };
  })();
  function sfx(name, ...args) {
    if (!ctx) return;
    if (name === "sds2Stop") return SDS2.stop();
    if (!vol.sfx) return;
    if (name === "sds2") return SDS2.play(...args);
    if (SFX_FILES[name])
      return load(SFX_FILES[name]).then((buf) => {
        if (!buf) return SYNTH[name] && SYNTH[name]();
        const s = ctx.createBufferSource();
        s.buffer = buf;
        s.connect(sfxGain);
        s.start();
      });
    if (SYNTH[name]) SYNTH[name]();
  }
  // 吹き出しの文字から、効果音を鳴らす(文字は残す)
  const WORD_SFX = [
    [/カチ/, "hyoshigi"],
    [/カン/, "clang"],
    [/ドォン|ドーン/, "boom"],
    [/チリ/, "chime"],
    [/ブヒ/, "oink"],
    [/ポン/, "pop"],
    [/ブン/, "whir"],
  ];
  function fromText(text) {
    for (const [re, name] of WORD_SFX) if (re.test(text)) return sfx(name);
  }
  // ---- ドラッグレースの音(D344): エンジン(相手のマシンごとの音色)、スキール音、ぼぎカーの風 ----
  // 続く音なので、競争の画面が毎コマ race.set() で大きさと回転を渡す。0.4 秒とどかなければ、自分で消える(画面を離れたとき)
  let race = null;
  function loopNoise(sec) {
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * sec), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = ctx.createBufferSource();
    n.buffer = b;
    n.loop = true;
    return n;
  }
  function shaper(k) {
    // ひずみ(爆音らしさ)
    const ws = ctx.createWaveShaper();
    const c = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = (i / 1023) * 2 - 1;
      c[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
    }
    ws.curve = c;
    return ws;
  }
  // kind: v8(赤べこ)、v8big(車箪笥)、pon(ぽんぽんカー)、jet(とりぼぎかー)、bike(こけし)
  function raceStart(kind) {
    if (!ctx) return;
    raceStop();
    const out = ctx.createGain();
    out.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); // 爆音でも割れないように
    out.connect(comp).connect(sfxGain);
    const nodes = [];
    const keep = (n) => (nodes.push(n), n);
    // 左右と距離(D345): 相手の音(エンジン、相手のタイヤ)と、ぼぎカーの音(風、ぼぎカーのタイヤ)を別の道に分ける
    const bus = () => {
      const g = ctx.createGain();
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pan) g.connect(pan).connect(out);
      else g.connect(out);
      return { g, pan };
    };
    const oppBus = bus();
    const kiBus = bus();
    // エンジン: のこぎり波 2 本 → ひずみ → ローパス。脈(爆発の粒)を音量のゆれで
    const eng = ctx.createGain();
    eng.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    const pulse = ctx.createGain();
    const lfo = keep(ctx.createOscillator());
    lfo.type = kind === "bike" ? "square" : "sine";
    const lfoG = ctx.createGain();
    lfoG.gain.value = kind === "pon" ? 0.9 : kind === "bike" ? 0.6 : 0.35;
    lfo.connect(lfoG).connect(pulse.gain);
    pulse.gain.value = 0.6;
    const o1 = keep(ctx.createOscillator());
    const o2 = keep(ctx.createOscillator());
    o1.type = "sawtooth";
    o2.type = kind === "bike" ? "square" : "sawtooth";
    const dist = shaper(kind === "jet" ? 2 : 14);
    o1.connect(dist);
    o2.connect(dist);
    dist.connect(lp).connect(pulse).connect(eng).connect(oppBus.g);
    // ジェット(とりぼぎかー): 雑音の「シュー」と、高いうなり
    const jetN = keep(loopNoise(1.5));
    const jetBp = ctx.createBiquadFilter();
    jetBp.type = "bandpass";
    jetBp.Q.value = 1.2;
    const jetG = ctx.createGain();
    jetG.gain.value = 0;
    jetN.connect(jetBp).connect(jetG).connect(oppBus.g);
    // スキール音: 高い帯域の雑音を、周波数をうねらせて「キュルルル」
    const sqN = keep(loopNoise(1.3));
    const sqBp = ctx.createBiquadFilter();
    sqBp.type = "bandpass";
    sqBp.frequency.value = 2600;
    sqBp.Q.value = 9;
    const sqLfo = keep(ctx.createOscillator());
    sqLfo.frequency.value = 7;
    const sqLfoG = ctx.createGain();
    sqLfoG.gain.value = 450;
    sqLfo.connect(sqLfoG).connect(sqBp.frequency);
    const sqG = ctx.createGain(); // 相手のタイヤ
    sqG.gain.value = 0;
    const sqKiG = ctx.createGain(); // ぼぎカーのタイヤ
    sqKiG.gain.value = 0;
    sqN.connect(sqBp);
    sqBp.connect(sqG).connect(oppBus.g);
    sqBp.connect(sqKiG).connect(kiBus.g);
    // ぼぎカーの風(動力がないので、エンジンの音はない D123)
    const wN = keep(loopNoise(1.7));
    const wLp = ctx.createBiquadFilter();
    wLp.type = "lowpass";
    const wG = ctx.createGain();
    wG.gain.value = 0;
    wN.connect(wLp).connect(wG).connect(kiBus.g);
    // 排気管の炎の破裂音(D349): 高めの雑音を、毎コマでたらめに開け閉めして「バリバリ」
    const crN = keep(loopNoise(1.1));
    const crHp = ctx.createBiquadFilter();
    crHp.type = "bandpass";
    crHp.frequency.value = 1100;
    crHp.Q.value = 0.8;
    const crG = ctx.createGain();
    crG.gain.value = 0;
    crN.connect(crHp).connect(shaper(30)).connect(crG).connect(oppBus.g);
    nodes.forEach((n) => n.start());
    out.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
    race = { kind, out, eng, o1, o2, lp, lfo, jetBp, jetG, sqG, sqKiG, wLp, wG, oppBus, kiBus, crG, nodes, timer: 0 };
  }
  // p: { rpm 0〜1, eng 0〜1(エンジンの大きさ), squeal 0〜1(相手のタイヤ), squealKi 0〜1(ぼぎカーのタイヤ), wind 0〜1,
  //      oppPan / kiPan -1(左)〜1(右), oppVol / kiVol 0〜1(カメラからの遠さ) }
  function raceSet(p) {
    if (!race) return;
    const r = race;
    const t = ctx.currentTime;
    const rpm = Math.max(0, Math.min(1, p.rpm || 0));
    const base = { v8: 34, v8big: 26, pon: 40, jet: 50, bike: 70 }[r.kind] || 34;
    const f = base + rpm * base * 4;
    const tc = 0.04;
    r.o1.frequency.setTargetAtTime(f, t, tc);
    r.o2.frequency.setTargetAtTime(f * 2.01, t, tc);
    r.lp.frequency.setTargetAtTime(220 + rpm * 2600, t, tc);
    r.lfo.frequency.setTargetAtTime(r.kind === "pon" ? 3 + rpm * 6 : r.kind === "bike" ? 16 + rpm * 14 : f / 4, t, tc);
    const jet = r.kind === "jet";
    r.eng.gain.setTargetAtTime((p.eng || 0) * (jet ? 0.12 : 0.5), t, 0.06);
    r.jetBp.frequency.setTargetAtTime(700 + rpm * 3200, t, tc);
    r.jetG.gain.setTargetAtTime(jet ? (p.eng || 0) * 0.5 : 0, t, 0.06);
    r.sqG.gain.setTargetAtTime((p.squeal || 0) * 0.55, t, 0.05);
    r.wLp.frequency.setTargetAtTime(300 + (p.wind || 0) * 2400, t, 0.08);
    r.wG.gain.setTargetAtTime((p.wind || 0) * 0.35, t, 0.08);
    r.sqKiG.gain.setTargetAtTime((p.squealKi || 0) * 0.45, t, 0.05);
    const cr = p.crackle || 0;
    r.crG.gain.setValueAtTime(Math.random() < cr * 0.85 ? 0.35 + Math.random() * 0.45 : 0, t); // バリバリバリ(D350)
    r.oppBus.g.gain.setTargetAtTime(p.oppVol ?? 1, t, 0.06);
    r.kiBus.g.gain.setTargetAtTime(p.kiVol ?? 1, t, 0.06);
    if (r.oppBus.pan) r.oppBus.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, p.oppPan || 0)), t, 0.06);
    if (r.kiBus.pan) r.kiBus.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, p.kiPan || 0)), t, 0.06);
    clearTimeout(r.timer);
    r.timer = setTimeout(raceStop, 400); // 画面を離れたら消える
  }
  function raceStop() {
    if (!race) return;
    const r = race;
    race = null;
    clearTimeout(r.timer);
    r.out.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    setTimeout(() => r.nodes.forEach((n) => n.stop()), 500);
  }
  function setVolume(kind, v) {
    vol[kind] = Math.max(0, Math.min(5, v));
    save();
    if (ctx) {
      bgmGain.gain.value = level(vol.bgm) * 0.5;
      sfxGain.gain.value = level(vol.sfx) * 0.7;
    }
  }
  window.bogiAudio = { bgm, bgmCall, bgmLevel, bgmWarp, sfx, fromText, setVolume, volume: vol, unlock, race: { start: raceStart, set: raceSet, stop: raceStop, kind: () => race && race.kind }, state: () => ({ ctx: ctx && ctx.state, bgm: cur && cur.key, level: placeLv }) };
})();
