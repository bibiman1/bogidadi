// ぼぎ札(番外、todo 436): 画面と進行。決まりは rules.js。きー = 遊ぶ人(0)、ぴー = 相手(1)(D1088)
// 本編のゲームセンターの台の中で開くとき(field/app/arcade.js)は ?in=1&vol=本編の音量(0〜5)。開いたら "ready"、離れるとき "close" を送る
(function () {
  "use strict";
  const H = self.HF, $ = (id) => document.getElementById(id), T = $("t");
  const FAST = new URLSearchParams(location.search).has("fast"); // 確かめ用: 待ち時間なし
  const Q = new URLSearchParams(location.search), IN = Q.has("in") && parent !== self, tell = (m) => { if (IN) parent.postMessage({ bogiArcade: m }, "*"); };
  const VOL = IN ? Math.min(1, (+Q.get("vol") || 3) / 5) : 1;
  const wait = (ms) => new Promise((r) => setTimeout(r, FAST ? 0 : ms));
  const KEY = "bogi-hanafuda-1", OPT = "bogi-hanafuda-opt-1";
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const store = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch (e) {} };
  const opt = Object.assign({ n: 3, oni: 1, num: 1, snd: 1 }, load(OPT)); if (IN && Q.get("vol") === "0") opt.snd = 0;
  const face = (el, i) => { el.style.backgroundPosition = `${-(i % 10) * 72}px ${-Math.floor(i / 10) * 112}px`; };
  const name = (c) => { const p = H.PLANT[H.month(c) - 1], k = H.kind(c); return H.NAMES[c] ? `${p}の「${H.NAMES[c]}」` : k === "カ" ? `${p}のカス` : `${p}の${{ 赤: "赤短", 青: "青短", 短: "短冊" }[k]}`; };

  // ── 音(その場で作る。はじめて押したときから) ──
  let ac = null;
  function wake() { if (!ac) try { ac = new (self.AudioContext || self.webkitAudioContext)(); } catch (e) {} if (ac && ac.state === "suspended") ac.resume(); }
  function pata(v = 0.5) { // 札を打つ音
    if (!ac || !opt.snd) return;
    const n = ac.sampleRate * 0.06, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = 0.8; g.gain.value = v * VOL;
    s.connect(f).connect(g).connect(ac.destination); s.start();
  }
  function notes(a, type = "triangle") {
    if (!ac || !opt.snd) return;
    a.forEach(([f, t, l]) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.13 * VOL, s); g.gain.exponentialRampToValueAtTime(0.001, s + l); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + l); });
  }
  const SE = { yaku: () => notes([[587, 0, 0.2], [784, 0.12, 0.2], [880, 0.24, 0.5]]), koi: () => notes([[440, 0, 0.15], [587, 0.14, 0.4]]), lose: () => notes([[392, 0, 0.25], [330, 0.2, 0.5]]), oni: () => notes([[988, 0, 0.07], [740, 0.08, 0.07], [988, 0.16, 0.07], [622, 0.24, 0.25]], "square") };

  // ── 札は 1 枚に 1 つの箱。場所だけを変えると、動いて見える ──
  const el = [];
  for (let c = 0; c <= H.ONI; c++) {
    const e = document.createElement("div"); e.className = "c back"; e.innerHTML = "<i></i>";
    if (c < H.ONI) { const u = document.createElement("u"); u.textContent = H.month(c); e.append(u); }
    e.addEventListener("click", () => { wake(); tap(c); });
    e.addEventListener("pointerenter", (v) => { if (v.pointerType === "mouse" && ask && ask.hand.includes(c)) { sel = c; paint(); } });
    T.append(e); el.push(e);
  }
  let labels = [];
  function label(x, y, s) { const d = document.createElement("div"); d.className = "lb"; d.style.cssText = `left:${x}px;top:${y}px`; d.textContent = s; T.append(d); labels.push(d); }
  let s = null, show = -1, match = null, ask = null, sel = -1, tgt = -1, oniAt = 0;

  function place(c, x, y, k, z, back) {
    const e = el[c]; e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) scale(${k})`; e.style.zIndex = z; e.style.opacity = 1; e.style.visibility = "visible";
    e.classList.toggle("back", !!back); e.classList.toggle("small", k < 0.6); face(e.firstChild, back ? 49 : c);
  }
  // 取り札: 光・タネ・短冊・カスのまとまり。幅に入らなければ重ねる
  function pile(got, x, y, w, k, two) {
    const cw = 72 * k, ch = 112 * k, rows = two ? [[0, 1], [2, 3]] : [[0, 1, 2, 3]];
    rows.forEach((gs, r) => {
      const lists = gs.map((g) => got.filter((c) => H.group(c) === g)).filter((l) => l.length), n = lists.reduce((a, l) => a + l.length, 0);
      const gap = 8, free = w - lists.length * cw - gap * (lists.length - 1), step = Math.min(cw * 0.62, n > lists.length ? free / (n - lists.length) : 0);
      let px = x;
      lists.forEach((l) => { l.forEach((c, i) => place(c, px + i * step, y + r * (ch + 6), k, 10 + i)); px += cw + (l.length - 1) * step + gap; });
    });
  }
  function layout() {
    if (!s) return;
    const W = T.clientWidth, Ht = T.clientHeight, wide = W > Ht * 1.15;
    labels.forEach((d) => d.remove()); labels = [];
    let cw, ch, k, fx, fy, fw, hx, hy, L = 0;
    const snap = (v) => { const r = self.devicePixelRatio || 1, q = Math.floor(v * r / 72) * 72 / r; return q >= v * 0.84 ? q : v; }; // できるだけドットの整数倍に
    if (wide) {
      const pw = Math.min(W * 0.31, 400); L = W - pw - 24;
      cw = snap(Math.min((L - 7 * 6 - 12) / 8, (Ht - 44) / 3.62 / 112 * 72)); ch = cw * 112 / 72; k = cw / 72;
      const kb = k * 0.42, bw = 72 * kb;
      s.hand[1].forEach((c, i) => place(c, 12 + i * (bw + 3), 8, kb, 5, show < 0 || show !== 2));
      fy = 8 + 112 * kb + 10; fw = L; hx = 12; fx = 12 + Math.max(0, (L - (cw + 16 + Math.max(4, Math.ceil(s.field.length / 2)) * (cw + 6))) / 2); hy = Ht - ch - 10;
      const spare = hy - fy - (2 * ch + 8); fy += Math.max(0, spare / 2);
      const px = W - pw, kp = Math.min(k * 0.66, (Ht / 2 - 40) / 2 / 118);
      label(px, 10, "ぴーのとりふだ"); pile(s.got[1], px, 28, pw - 12, kp, true);
      label(px, Ht / 2 + 4, "きーのとりふだ"); pile(s.got[0], px, Ht / 2 + 22, pw - 12, kp, true);
      const step = Math.min(cw + 6, (L - cw - 12) / 7);
      hx += Math.max(0, (L - cw - (s.hand[0].length - 1) * step) / 2);
      s.hand[0].forEach((c, i) => place(c, hx + i * step, hy - (c === sel ? 8 : 0), k, 40 + i));
    } else {
      cw = Math.min((W - 24 - 4 * 6) / 5, (Ht - 58) / (0.3 + 0.52 * 2 + 4) / 112 * 72); cw = snap(cw); ch = cw * 112 / 72; k = cw / 72;
      const kb = k * 0.3, kp = k * 0.52, bw = 72 * kb, ph = 112 * kp;
      s.hand[1].forEach((c, i) => place(c, 12 + i * (bw + 2), 6, kb, 5, true));
      const y1 = 6 + 112 * kb + 6; pile(s.got[1], 12, y1, W - 24, kp);
      hy = Ht - 2 * ch - 6 - 6; const y3 = hy - ph - 10; pile(s.got[0], 12, y3, W - 24, kp);
      const top = y1 + ph, mid = y3 - top; fw = 5 * cw + 4 * 6; fx = (W - fw) / 2; fy = top + Math.max(4, (mid - 2 * ch - 6) / 2);
      const hw = Math.min(W - 24, 4 * cw + 3 * 10), hs = (hw - cw) / 3, n = s.hand[0].length, a = Math.min(4, Math.ceil(n / 2) < 3 && n <= 4 ? n : 4);
      s.hand[0].forEach((c, i) => place(c, (W - hw) / 2 + (i % a) * hs, (n <= 4 ? hy + ch / 2 : hy + Math.floor(i / a) * (ch + 6)) - (c === sel ? 6 : 0), k, 40 + i));
    }
    // 山と場
    const dy = fy + ch / 2 + 3, all = s.field, cols = Math.max(4, Math.ceil(all.length / 2)), room = (wide ? 12 + L - fx : fw) - cw - 16, st = Math.min(cw + 6, (room - cw) / Math.max(1, cols - 1));
    s.deck.forEach((c, i) => place(c, fx, dy - Math.min(6, i / 4), k, 1 + i, true));
    if (s.deck.length) label(fx, dy + ch + 8, `山 ${s.deck.length}`);
    all.forEach((c, i) => place(c, fx + cw + 16 + Math.floor(i / 2) * st, fy + (i % 2) * (ch + 6), k, 20 + i));
    if (s.up != null) place(s.up, fx + 4, dy - 14, k, 90);
    if (s.out != null) { const t = all.find((f) => H.month(f) === H.month(s.out)), i = all.indexOf(t); i < 0 ? place(s.out, fx + fw / 2, fy + ch / 3, k, 95) : place(s.out, fx + cw + 16 + Math.floor(i / 2) * st + cw * 0.22, fy + (i % 2) * (ch + 6) + ch * 0.16, k, 95); }
    s.gone.forEach((c) => { place(c, W + 20, fy, k, 99); el[c].style.opacity = 0; });
    if (s.oni != null) place(H.ONI, s.oni ? W + 20 : fx + 4, s.oni ? fy : dy - 14, k, 98); else if (!s.deck.includes(H.ONI)) el[H.ONI].style.visibility = "hidden";
  }
  // 光らせる: 出せる手札、あわせる場の札
  function paint() {
    const hit = ask ? (ask.pick || (sel >= 0 ? H.matches(s.field, sel) : [])) : [];
    for (let c = 0; c < 48; c++) {
      const L = el[c].classList; L.toggle("can", !!ask && !ask.pick && ask.hand.includes(c) && H.matches(s.field, c).length > 0 && c !== sel);
      L.toggle("sel", !!ask && c === sel); L.toggle("hit", hit.includes(c) && c !== tgt); L.toggle("dim", !!ask && hit.length > 0 && s.field.includes(c) && !hit.includes(c));
      if (c === tgt && hit.includes(c)) L.add("sel");
    }
    layout(); head();
    if (!ask) return;
    if (ask.pick) say("どちらを とる?");
    else if (sel < 0) say("だす札を えらんでね");
    else say(hit.length === 0 ? `${name(sel)}。あう札がない。もういちど押すと 場におく` : hit.length === 2 ? `${name(sel)}。とる札を 場からえらんでね` : `${name(sel)}。もういちど押すと ${hit.length > 1 ? "3まいとも " : ""}とる`);
  }
  const say = (t) => { $("msg").textContent = t; };
  function head() {
    $("s0").textContent = match.pt[0]; $("s1").textContent = match.pt[1]; $("rd").textContent = `${match.r} / ${match.n} かいめ`;
    $("k0").hidden = !(s && s.koi[0]); $("k1").hidden = !(s && s.koi[1]);
  }
  const hop = (who) => { const f = $(who ? "fp" : "fk"); f.classList.remove("hop"); void f.offsetWidth; f.classList.add("hop"); };

  // ── えらぶ ──
  function tap(c) {
    if (!ask) return;
    if (ask.pick) { if (ask.pick.includes(c)) done({ pick: c }); return; }
    if (ask.hand.includes(c)) {
      if (c === armed) { const m = H.matches(s.field, c); if (m.length !== 2) return done({ c, pick: m[0] }); }
      sel = armed = c; tgt = -1; return paint();
    }
    if (sel >= 0 && H.matches(s.field, sel).includes(c)) done({ c: sel, pick: c });
  }
  let armed = -1; // 一度押した札(マウスを重ねただけの札は入らない)
  function done(v) { const f = ask.f; ask = null; sel = tgt = armed = -1; paint(); f(v); }
  const choose = (o) => new Promise((f) => { ask = Object.assign({ f, hand: s.hand[0] }, o); sel = tgt = armed = -1; paint(); });
  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = { ArrowLeft: "L", ArrowRight: "R", ArrowUp: "U", ArrowDown: "D", z: "A", Z: "A", Enter: "A", " ": "A", x: "B", X: "B", Escape: "B" }[e.key];
    if (!k || (k === "A" && e.target.tagName === "BUTTON" && !/z/i.test(e.key))) return; // Enter と空白は、ボタンが自分で押される
    const pop = [$("dlg"), $("title")].find((x) => !x.hidden);
    if (pop) {
      const b = [...pop.querySelectorAll("button")], i = b.indexOf(document.activeElement);
      if ("LRUD".includes(k) && b.length) { b[(i + (k === "L" || k === "U" ? -1 : 1) + b.length) % b.length].focus(); e.preventDefault(); }
      if (k === "A" && b.length && !e.repeat) { e.preventDefault(); (b[i] || pop.querySelector(".go button") || b[0]).click(); } // 何も選んでいなければ、いちばん上のボタン(台の中では、はじめの選択が外れる)
      if (k === "B") { const x = pop.querySelector("[data-b]") || pop.querySelector("[data-x]"); if (x) x.click(); }
      return;
    }
    e.preventDefault(); if (k === "B" && !(ask && !ask.pick && tgt >= 0)) { if (!e.repeat) $("bm").click(); return; } // B: 取る札の選びなおしでなければ、いつでもメニュー。もう 1 回でやめる(D1111)
    if (!ask) return;
    wake();
    if (k === "L" || k === "R") {
      const a = ask.pick || (tgt >= 0 ? H.matches(s.field, sel) : ask.hand), now = ask.pick || tgt >= 0 ? tgt : sel, n = a[(a.indexOf(now) + (k === "L" ? (now < 0 ? 0 : -1) : 1) + a.length) % a.length];
      if (ask.pick || tgt >= 0) tgt = n; else sel = n;
      return paint();
    }
    if (k === "B") { tgt = -1; return paint(); }
    if (k !== "A") return;
    if (ask.pick) { if (tgt >= 0) done({ pick: tgt }); return; }
    if (sel < 0) { sel = ask.hand[0]; return paint(); }
    const m = H.matches(s.field, sel);
    if (m.length === 2 && tgt < 0) { tgt = m[0]; return paint(); }
    done({ c: sel, pick: m.length === 2 ? tgt : m[0] });
  });

  // ── 窓 ──
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function box(html, btns) { // btns: [文字, 値, 種類]。値を返す
    return new Promise((r) => {
      $("bx").innerHTML = html + `<div class="go">${btns.map((b, i) => `<button data-i="${i}" class="${b[2] || ""}"${b[2] === "n" || btns.length === 1 ? " data-x" : b[2] === "k b" ? " data-b" : ""}>${esc(b[0])}</button>`).join("")}</div>`;
      $("dlg").hidden = false; $("bx").scrollTop = 0;
      $("bx").querySelectorAll(".go button").forEach((b) => { b.onclick = () => { wake(); $("dlg").hidden = true; r(btns[b.dataset.i][1]); }; });
      $("bx").querySelector(".go button").focus({ preventScroll: true });
    });
  }
  const ylist = (ys) => `<ul>${ys.map((y) => `<li><span>${esc(y.n)}</span><span>${y.p}点</span></li>`).join("")}</ul>`;
  const RULE = `<div class="hy"><h3>あそびかた</h3><p>手札を 1 まい場に出します。<b style="color:#f2c94c;font-weight:400">おなじ月</b>の札が場にあれば、2 まいともとれます。なければ、場におきます。つぎに山から 1 まいめくって、おなじようにします。</p>
<p>とった札で役ができたら「あがり」か「こいこい」をえらびます。あがれば点が入ります。こいこいは、もっと大きい役をねらってつづけます。そのあと相手が先にあがると、相手の点は 2 ばいです。7 点からは、どちらも 2 ばいです。</p>
<h3>ぴーの札(鬼札)</h3><p>山に 1 まいだけ、ぴーがいます。めくれると、場のいちばんいい札をもって逃げます。そのあと、もう 1 まいめくります。</p></div>`;
  function yakuHtml() {
    const g = s ? s.got : [[], []], cs = (a) => `<div class="cs">${a.map((c) => `<span class="${g[0].includes(c) ? "me" : g[1].includes(c) ? "you" : ""}"><i style="background-position:${-(c % 10) * 72}px ${-Math.floor(c / 10) * 112}px"></i></span>`).join("")}</div>`;
    const cnt = (n) => H.COUNTS.map((x) => `${x.n} ${g[n].filter((c) => H.group(c) === x.g).length}/${x.need}`).join("　");
    return `<h2>やく</h2><div class="hy"><small>明るい札 = きーがとった　桃色のふち = ぴーがとった</small>
<h3>三光 5 / 四光 8 / 雪四光 7 / 五光 10</h3><small>三光は「きこりとちりん」をのぞく 3 まい。4 まいに入れると雪四光</small>${cs(H.HIKARI)}
${H.SETS.map((x) => `<h3>${x.n} ${x.p}</h3>${cs(x.c)}`).join("")}
<h3>タネ 5まい / 短冊 5まい / カス 10まい</h3><p>1 点。1 まいふえるごとに 1 点<br>きー: ${cnt(0)}<br>ぴー: ${cnt(1)}</p></div>`;
  }
  $("by").onclick = () => { wake(); if ($("dlg").hidden) box(yakuHtml(), [["とじる", 0]]); };
  $("bs").onclick = () => { wake(); opt.snd = opt.snd ? 0 : 1; store(OPT, opt); $("bs").textContent = opt.snd ? "音" : "音なし"; pata(); };
  $("bm").onclick = async () => {
    wake(); if (!$("dlg").hidden) return;
    const v = await box("<h2>メニュー</h2><p><small>やめても、いまの回のはじめから つづけられます<br>キーは Z で えらぶ、X で やめる</small></p>", [["もどる", 0], ["月の数字", 1, "k"], ["やめる", 2, "k b"]]);
    if (v === 1) { opt.num = opt.num ? 0 : 1; store(OPT, opt); num(); }
    if (v === 2) IN ? tell("close") : location.reload();
  };
  const num = () => document.body.classList.toggle("nonum", !opt.num);

  // ── 進行 ──
  async function play(who, c, pick, from) { // 札を場に出し、取れるなら取る
    s.out = c; pata(); layout(); await wait(430);
    if (from) s.up = null;
    s.out = null; const t = H.put(s, who, c, pick);
    if (t.length) { pata(0.3); say(`${who ? "ぴー" : "きー"}: ${name(t.find((x) => H.group(x) < 3) ?? t[0])} など ${t.length}まい`); }
    layout(); await wait(420);
  }
  async function turn(who) {
    let m;
    if (who === 0) { hop(0); m = await choose({}); }
    else { say("ぴーの ばん"); hop(1); await wait(650); m = H.choose(s, 1); }
    s.hand[who] = s.hand[who].filter((c) => c !== m.c);
    await play(who, m.c, m.pick);
    let d = s.deck.pop();
    if (d === H.ONI) {
      s.oni = 0; layout(); SE.oni(); hop(1); say("ぴーの札!"); await wait(900);
      const c = H.steal(s); s.oni = 1; say(c == null ? "ぴーは なにもとらずに 逃げた" : `ぴーが ${name(c)}を もって逃げた`); layout(); await wait(1100); s.oni = null;
      d = s.deck.pop();
    }
    s.up = d; pata(0.4); say(`${who ? "ぴー" : "きー"}が めくった`); layout(); await wait(620);
    const ms = H.matches(s.field, d); let pick = ms[0];
    if (ms.length === 2) pick = who === 0 ? (await choose({ pick: ms })).pick : H.pickDeck(s, 1, d);
    s.up = null; await play(who, d, pick, true);
  }
  async function round() {
    s = H.deal(Math.random, opt.oni); s.up = s.out = s.oni = null; s.hand[0].sort((a, b) => a - b); head();
    for (let c = 0; c <= H.ONI; c++) el[c].style.visibility = "hidden";
    say(`${match.r} かいめ。${match.first ? "ぴー" : "きー"}が 先`); layout(); pata(); await wait(1100);
    for (const w of [match.first, 1 - match.first]) { const t = H.teyaku(s.hand[w]); if (t) return end(w, t.p, [t], true); }
    const base = [0, 0];
    for (let w = match.first; s.hand[w].length; w = 1 - w) {
      await turn(w);
      const p = H.points(s.got[w]);
      if (p <= base[w]) continue;
      base[w] = p; const ys = H.yaku(s.got[w]), last = !s.hand[w].length; SE.yaku(); hop(w);
      const sum = H.total(p, s.koi[1 - w]);
      if (last) return end(w, sum, ys);
      const koi = w ? H.wantKoi(s, 1, Math.random) : await box(`<h2>やくが できた</h2>${ylist(ys)}<p>あがれば ${sum}点${sum > p ? `(${p}点の ${sum / p}ばい)` : ""}<br><small>のこりの手札 ${s.hand[0].length}まい</small></p>`, [["あがり", false, "k"], ["こいこい", true, "k"]]);
      if (!koi) return end(w, sum, ys);
      s.koi[w]++; SE.koi(); head(); say(`${w ? "ぴー" : "きー"}「こいこい」`); await wait(1000);
    }
    return end(-1, 0, []);
  }
  async function end(w, p, ys) {
    if (w >= 0) { match.pt[w] += p; match.first = w; if (w) SE.lose(); }
    match.r++; const over = match.r > match.n; store(KEY, over ? null : match);
    match.r--; head(); hop(Math.max(0, w)); await wait(500); match.r++;
    await box(w < 0 ? "<h2>ながれ</h2><p>どちらも あがれなかった</p>" : `<h2>${w ? "ぴー" : "きー"}の あがり</h2>${ylist(ys)}<p>${p}点</p>`, [[over ? "けっかを見る" : "つぎへ", 0]]);
  }
  async function game() {
    $("title").hidden = true;
    while (match.r <= match.n) await round();
    const [a, b] = match.pt; if (a > b) SE.yaku(); else SE.lose();
    await box(`<h2>${a > b ? "きーの かち" : a < b ? "ぴーの かち" : "ひきわけ"}</h2><p style="font-size:24px">きー ${a} — ${b} ぴー</p>`, [["タイトルへ", 0]]);
    s = null; for (let c = 0; c <= H.ONI; c++) el[c].style.visibility = "hidden"; labels.forEach((d) => d.remove()); title();
  }
  function title() {
    const saved = load(KEY), ok = saved && Array.isArray(saved.pt) && saved.r <= saved.n;
    $("title").hidden = false;
    $("fan").innerHTML = [8, 0, 28, 40, 44].map((c, i) => `<i style="transform:rotate(${(i - 2) * 17}deg);background-position:${-(c % 10) * 72}px ${-Math.floor(c / 10) * 112}px"></i>`).join("");
    const seg = (key, vs) => vs.map(([v, t]) => `<button data-k="${key}" data-v="${v}" class="${opt[key] === v ? "on" : ""}" aria-pressed="${opt[key] === v}">${t}</button>`).join("");
    $("set").innerHTML = `${ok ? `<button id="cont">つづきから(${saved.r}かいめ)</button>` : ""}<button id="start">はじめる</button>
<div class="row"><span>かいすう</span>${seg("n", [[3, "3"], [6, "6"], [12, "12"]])}</div><div class="row two"><span>鬼札</span>${seg("oni", [[1, "あり"], [0, "なし"]])}</div><button class="sub" id="how">あそびかたと やく</button>${IN ? '<button class="sub" id="bye" data-x>台をはなれる</button>' : ""}`;
    $("set").querySelectorAll("[data-k]").forEach((b) => { b.onclick = () => { opt[b.dataset.k] = +b.dataset.v; store(OPT, opt); title(); }; });
    $("how").onclick = () => box(RULE + yakuHtml(), [["とじる", 0]]);
    if (IN) $("bye").onclick = () => tell("close");
    $("start").onclick = () => { wake(); match = { r: 1, n: opt.n, pt: [0, 0], first: Math.random() < 0.5 ? 0 : 1 }; store(KEY, null); game(); };
    if (ok) $("cont").onclick = () => { wake(); match = saved; game(); };
    $("bs").textContent = opt.snd ? "音" : "音なし"; num();
  }
  addEventListener("resize", () => layout());
  self.HFT = { get s() { return s; }, get ask() { return ask; }, get match() { return match; }, tap }; // 確かめ用
  title();
  const im = new Image(); im.src = "cards.png"; im.decode().catch(() => {}).then(() => { tell("ready"); $("start").focus({ preventScroll: true }); });
})();
