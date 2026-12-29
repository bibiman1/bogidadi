// ぼぎ札(番外、todo 436、D1086〜D1089): 決まりだけ。画面にはさわらない(node でも読める。確かめは docs/record/2026-12-29/hanafuda/sim.js)
(function (root) {
  "use strict";
  // 札は 0〜47。月 = 札 / 4、並びは cards.png と同じ。48 = 鬼札(ぴー)
  const KIND = ["光赤カカ", "タ赤カカ", "光赤カカ", "タ短カカ", "タ短カカ", "タ青カカ", "タ短カカ", "光タカカ", "タ青カカ", "タ青カカ", "光タ短カ", "光カカカ"];
  const ONI = 48;
  const month = (c) => (c >> 2) + 1;
  const kind = (c) => (c === ONI ? "鬼" : KIND[c >> 2][c & 3]); // 光・タ・赤(赤短)・青(青短)・短・カ
  const group = (c) => ({ 光: 0, タ: 1, 赤: 2, 青: 2, 短: 2, カ: 3 })[kind(c)];
  const NAMES = { 0: "富士山ときー", 4: "宝舟", 8: "幕の前のごろん", 12: "せきれい", 16: "サギ", 20: "ぽんぽんカー", 24: "ききこり", 28: "欠けた月", 29: "鉄瓶", 32: "水あめ", 36: "すずめ", 40: "きこりとちりん", 41: "ペンギン", 44: "長門" };
  const PLANT = ["もみの木", "岬の松", "幕", "かぼちゃ", "蓮", "サボテン", "嵐の雲", "すすき", "枯れ草", "銀杏", "バナナ", "湖の波"];
  const HIKARI = [0, 8, 28, 40, 44], YUKI = 40; // 11 月の光は、本物の「雨」にあたる
  // 決まった札をそろえる役
  const SETS = [
    { n: "赤短", p: 5, c: [1, 5, 9] },
    { n: "青短", p: 5, c: [21, 33, 37] },
    { n: "ぶた・すずめ・カー", p: 5, c: [24, 36, 20] }, // 猪鹿蝶
    { n: "紙芝居", p: 5, c: [8, 32] }, // 花見で一杯
    { n: "月見", p: 5, c: [28, 32] },
  ];
  // 枚数の役: 種類、はじめの枚数。1 枚ふえるごとに 1 点
  const COUNTS = [{ n: "タネ", g: 1, need: 5 }, { n: "短冊", g: 2, need: 5 }, { n: "カス", g: 3, need: 10 }];
  function yaku(got) {
    const has = new Set(got), out = [];
    const h = HIKARI.filter((c) => has.has(c)).length, yuki = has.has(YUKI);
    if (h === 5) out.push({ n: "五光", p: 10 });
    else if (h === 4) out.push(yuki ? { n: "雪四光", p: 7 } : { n: "四光", p: 8 });
    else if (h === 3 && !yuki) out.push({ n: "三光", p: 5 });
    for (const s of SETS) if (s.c.every((c) => has.has(c))) out.push({ n: s.n, p: s.p });
    for (const s of COUNTS) {
      const n = got.filter((c) => group(c) === s.g).length;
      if (n >= s.need) out.push({ n: s.n + " " + n + "まい", p: n - s.need + 1 });
    }
    return out;
  }
  const points = (got) => yaku(got).reduce((a, y) => a + y.p, 0);
  // あがりの点: 7 点以上は 2 倍、相手が「こいこい」をしていたら 2 倍
  const total = (p, rivalKoi) => p * (p >= 7 ? 2 : 1) * (rivalKoi ? 2 : 1);
  const matches = (field, c) => field.filter((f) => month(f) === month(c));

  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const byMonth = (cs) => { const n = Array(13).fill(0); cs.forEach((c) => n[month(c)]++); return n; };
  // 配る。場に同じ月が 4 枚出たら配りなおす。鬼札は山にだけまぜる
  function deal(rnd, oni) {
    for (;;) {
      const d = shuffle([...Array(48).keys()], rnd);
      const s = { hand: [d.splice(0, 8), d.splice(0, 8)], field: d.splice(0, 8), deck: d, got: [[], []], koi: [0, 0], gone: [] };
      if (byMonth(s.field).includes(4)) continue;
      if (oni) s.deck.splice(Math.floor(rnd() * (s.deck.length + 1)), 0, ONI);
      return s;
    }
  }
  // 配られた手だけでつく役(6 点)
  function teyaku(hand) {
    const n = byMonth(hand);
    if (n.includes(4)) return { n: "手四", p: 6 };
    if (n.filter((x) => x === 2).length === 4) return { n: "くっつき", p: 6 };
    return null;
  }
  // 札 c を場に出したとき取れる札(自分もふくむ)。2 枚から選ぶときは pick。取れなければ []
  function taken(field, c, pick) {
    const m = matches(field, c);
    if (!m.length) return [];
    if (m.length === 2) return [c, m.includes(pick) ? pick : m[0]];
    return [c, ...m];
  }
  function put(s, who, c, pick) {
    const t = taken(s.field, c, pick);
    if (!t.length) { s.field.push(c); return t; }
    s.field = s.field.filter((f) => !t.includes(f));
    s.got[who].push(...t);
    return t;
  }
  // 鬼札: 場でいちばんよい札を 1 枚持っていく。だれの物にもならない
  const RANK = [0, 1, 2, 3];
  function steal(s) {
    if (!s.field.length) return null;
    const c = s.field.slice().sort((a, b) => RANK[group(a)] - RANK[group(b)] || a - b)[0];
    s.field = s.field.filter((f) => f !== c); s.gone.push(c);
    return c;
  }

  // ── 相手の考え方。見えている札(自分の手、場、両方の取り札)だけを使う ──
  function worth(got, rival, gone) {
    const has = new Set(got), lost = new Set([...rival, ...gone]);
    let v = got.reduce((a, c) => a + [2.2, 1, 0.9, 0.35][group(c)], 0) + points(got) * 3;
    const near = (cs, need, p) => {
      const h = cs.filter((c) => has.has(c)).length, open = cs.filter((c) => !lost.has(c)).length;
      return open < need || h >= need ? 0 : p * Math.pow(h / need, 2) * 2;
    };
    v += near(HIKARI.filter((c) => c !== YUKI), 3, 6);
    for (const s of SETS) v += near(s.c, s.c.length, s.p);
    for (const s of COUNTS) v += Math.pow(Math.min(1, got.filter((c) => group(c) === s.g).length / s.need), 3) * 2;
    return v;
  }
  function options(field, c) {
    const m = matches(field, c);
    return m.length === 2 ? m : [m[0]];
  }
  function choose(s, who) {
    const me = s.got[who], you = s.got[1 - who], base = worth(me, you, s.gone), yb = worth(you, me, s.gone);
    const seen = new Set([...s.hand[who], ...s.field, ...me, ...you, ...s.gone]);
    let best = null;
    for (const c of s.hand[who]) for (const pick of options(s.field, c)) {
      const t = taken(s.field, c, pick);
      let v;
      if (t.length) {
        v = worth([...me, ...t], you, s.gone) - base + (worth([...you, ...t.slice(1)], me, s.gone) - yb) * 0.6;
      } else { // 取れない札を出す: 相手に取られたときの損。同じ月の残りが見えていれば安全
        const left = [0, 1, 2, 3].map((i) => (month(c) - 1) * 4 + i).filter((x) => !seen.has(x)).length;
        v = -(worth([...you, c], me, s.gone) - yb) * (left ? 0.35 + left * 0.15 : 0) - 0.2;
        if (s.hand[who].some((x) => x !== c && month(x) === month(c))) v += 0.5;
      }
      if (!best || v > best.v) best = { c, pick, v };
    }
    return best;
  }
  const pickDeck = (s, who, c) => options(s.field, c).slice().sort((a, b) =>
    worth([...s.got[who], b], s.got[1 - who], s.gone) - worth([...s.got[who], a], s.got[1 - who], s.gone))[0];
  // こいこいするか: 点が高いとき、手が少ないとき、相手があと少しのときはあがる
  function wantKoi(s, who, rnd) {
    const p = points(s.got[who]), left = s.hand[who].length;
    if (p >= 7 || left <= 2 || s.koi[1 - who]) return false;
    const you = s.got[1 - who], lack = (x) => x.c.filter((c) => !you.includes(c));
    // あぶない: 相手が 3 枚の役にあと 1 枚(まだ取れる)、2 枚の役の残りが場にある、枚数の役にあと 1 枚
    const danger = SETS.some((x) => lack(x).length === 1 && !s.got[who].includes(lack(x)[0]) && !s.gone.includes(lack(x)[0]) && (x.c.length > 2 || s.field.includes(lack(x)[0])))
      || COUNTS.some((x) => you.filter((c) => group(c) === x.g).length >= x.need - 1);
    if (danger) return false;
    return rnd() < (p <= 2 ? 0.85 : 0.5) * (left >= 4 ? 1 : 0.7);
  }
  const api = { ONI, KIND, NAMES, PLANT, HIKARI, YUKI, SETS, COUNTS, month, kind, group, yaku, points, total, matches, deal, teyaku, taken, put, steal, choose, pickDeck, wantKoi };
  if (typeof module !== "undefined") module.exports = api; else root.HF = api;
})(typeof self !== "undefined" ? self : this);
