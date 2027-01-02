// ぱーでれの空き地の、となりの席(D1151)。台本は docs/record/2026-12-31/tonari/README.md
// 1 みんながのぼったあと、草に、座っていた跡が 17 残る(16 と、きー)。3 列 × 6 の最後の一つだけ、だれも座っていない
// 2 形而アップダウンクイズを終えてから、自分の席にもう一度座る(A か、立ち止まる)と、あの日と同じ足音が、西からまっすぐ来る。一度だけ
//   ぴーは押しのけず、となりで止まる。少しして、近すぎる所まで寄る。それきり、何も起きない
// 3 次に来ると、ぴーはいない。18 番目の跡がある
(function () {
  const M = window.BOGI_WORLDS.padre.maps.akichi;
  const now = () => performance.now() / 1000;
  const WAIT = 5; // 座ってから、来るまで
  const GAP = 38; // 止まる所(きーの席から西へ)。体がふれない
  const NEAR = 33; // 寄ったあと。肩がふれる
  const NEXT = { x: P_SEAT.x - 30, y: P_SEAT.y }; // pSeat(17)
  const S = { step: "off", t0: 0, x: 0, v: 0, push: 0 };
  const open = (api) => api.flag("gone") && api.cleared("keiji") && !(api.flag("issho") && api.flag("futari")); // いっしょに紙芝居を見て(mon.js)、帰り道(5)を歩くまでは、また会える
  const go = (step) => ((S.step = step), (S.t0 = now()));

  // 座っていた跡: 草が平たく寝て暗く、上のふちは陰、下のふちにだけ、起きた草がまばらに立つ。一つずつ形がちがう
  const made = [];
  function dentImage(k) {
    if (made[k]) return made[k];
    const c = document.createElement("canvas"), g = c.getContext("2d");
    (c.width = 34), (c.height = 18);
    let r = 7 + k * 97;
    const rnd = () => ((r = (r * 16807) % 2147483647), r / 2147483647);
    const rx = 12.5 + rnd() * 2, ry = 5 + rnd();
    for (let x = 0; x < 34; x++) {
      const e = rnd() * 0.22;
      for (let y = 0; y < 18; y++) {
        const q = ((x - 17) / rx) ** 2 + ((y - 9) / ry) ** 2;
        if (q > 1 - e) continue;
        const top = y < 9 && ((x - 17) / rx) ** 2 + ((y - 11) / ry) ** 2 > 1 - e;
        g.fillStyle = `rgba(38, 28, 34, ${top ? 0.62 : (x + (y >> 1)) % 5 === 0 ? 0.24 : 0.38})`; // すじは、寝た草の向き
        g.fillRect(x, y, 1, 1);
      }
      if (x > 5 && x < 29 && rnd() < 0.3) {
        const y = Math.round(9 + ry * Math.sqrt(Math.max(0, 1 - ((x - 17) / rx) ** 2)));
        g.fillStyle = "rgba(190, 160, 116, 0.6)";
        g.fillRect(x, y - 2, 1, 2 + (rnd() < 0.5));
      }
    }
    return (made[k] = c);
  }
  const dent = (ctx, X, Y, k) => ctx.drawImage(dentImage(k), Math.round(X) - 17, Math.round(Y) - 9);
  const g0 = M.drawGround;
  M.drawGround = function (ctx, ox, oy, img, api) {
    g0.call(M, ctx, ox, oy, img, api);
    // 紙芝居が終わって席を立ったときから残る(みんなが消えた瞬間に、ぱっと出さない)
    if (!api || !(api.flag("gone") || ["gather", "queue", "ascend", "pi", "leave"].includes(pS.phase))) return;
    for (let k = 0; k < 17; k++) dent(ctx, ox + pSeat(k)[0], oy + pSeat(k)[1], k);
    if (api.flag("tonari") && ["off", "muki", "dash", "out"].includes(S.step)) dent(ctx, ox + NEXT.x, oy + NEXT.y, 17);
  };
  const e0 = M.onEnter;
  M.onEnter = function (api) {
    S.step = "off";
    return e0.call(M, api);
  };

  // 5 帰り道(D1155): ぱらいその外に残った二人(D1154)。席を立ってから、霧の道を出るまで
  //   きーが見ると、ぴーはそっぽを向く。きーが見ていないときだけ、きーを見て、ついてくる
  //   空き地を出るところで、またきーを押しのけて、先に出ていく。霧の道では、離れすぎると止まって待つ。近づくと歩く
  const ROW = { south: 0, north: 1, east: 2, west: 3 };
  const VEC = { south: [0, 1], north: [0, -1], east: [1, 0], west: [-1, 0] };
  const toDir = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) * 0.8 ? (dx > 0 ? "east" : "west") : dy > 0 ? "south" : "north");
  function piDraw(ctx, sx, sy, t, api) {
    const im = api.image("pi");
    if (!im) return;
    const fr = S.moving ? 1 + (Math.floor(t * (S.step === "dash" ? 18 : 11)) % 6) : 0;
    ctx.drawImage(im, fr * 64, ROW[S.dir] * 64, 64, 64, Math.round(sx - 32), Math.round(sy - 64 + 17), 64, 64);
  }
  // 見られているか。見られたら 0.15 秒でそっぽを向き、見られなくなって 0.9 秒で、きーの方を向く
  function gaze(api) {
    const p = api.player(), dx = S.x - p.x, dy = S.y - p.y, d = Math.hypot(dx, dy) || 1, f = VEC[p.facing] || [0, 1];
    const seen = (f[0] * dx + f[1] * dy) / d > 0.7;
    if (seen !== S.seen) (S.seen = seen), (S.seenT = now());
    const w = now() - S.seenT;
    if (seen && w > 0.15) S.dir = toDir(dx, dy);
    if (!seen && w > 0.9) S.dir = toDir(-dx, -dy);
    return { p, dx, dy, d, seen, w };
  }
  function kaeri(dt, api) {
    if (S.step === "out") return;
    const g = gaze(api), { p, d } = g;
    if (S.step === "muki") {
      // ついてくるのは、見られていないあいだだけ
      if (!g.seen && g.w > 0.9 && d > (S.moving ? 62 : 92)) {
        S.moving = true;
        const v = Math.min(140, 50 + d * 0.5) * dt;
        S.x -= (g.dx / d) * v;
        S.y -= (g.dy / d) * v;
        if (S.x < 240) S.y = Math.max(S.y, 254); // 土管には入らない
      } else S.moving = false;
      if (p.x < 3.4 * T && p.y > 7.6 * T && (p.facing === "west" || p.x < 1.8 * T)) {
        go("dash");
        // 遠くに置いてきていても、画面の外からすぐに追いつく
        S.x = Math.min(S.x, p.x + 420);
        S.moving = true;
        S.hit = S.x < p.x; // もう先(西)にいれば、押しのけずに出る
        if (!S.hit) api.freeze(999);
      }
    } else {
      S.dir = "west";
      S.x -= (S.hit ? 200 : 330) * dt;
      if (!S.hit) S.y += (p.y - S.y) * Math.min(1, dt * 7);
      if (!S.hit && S.x < p.x + 22) {
        S.hit = true;
        api.freeze(0);
        api.knock(150, p.y > 9.6 * T ? -240 : 240);
        api.sfx("knock");
        if (api.dent) api.dent(0.7);
        api.bubble("tonariPi", "どけ", 1100);
      }
      if (S.x < -T) go("out");
    }
  }
  const D = window.BOGI_WORLDS.padre.maps.michi;
  const d0 = D.onEnter;
  D.onEnter = function (api) {
    const two = S.step === "out" && api.player().x > 20 * T;
    S.step = two ? "ahead" : "off";
    if (two) Object.assign(S, { x: api.player().x - 130, y: 6.2 * T, dir: "west", seen: null, seenT: 0, moving: true });
    return d0 && d0.call(D, api);
  };
  D.objects.push({
    id: "saki",
    x: -100,
    y: 6.2 * T,
    w: 1,
    h: 1,
    headY: 40,
    hidden: () => S.step !== "ahead",
    update(dt, t, api) {
      if (S.step !== "ahead") return;
      const { p } = gaze(api), lead = p.x - S.x;
      // 近づくと歩く。離れると止まる。追いこさせない
      if (lead < (S.moving ? 128 : 92)) {
        S.moving = true;
        S.dir = "west";
        S.x -= Math.max(70, Math.min(300, 150 + (110 - lead) * 4)) * dt;
      } else S.moving = false;
      this.x = S.x;
      this.y = S.y;
      if (S.x < -T) {
        go("off");
        api.setFlag("futari");
      }
    },
    draw: piDraw,
  });

  M.objects.push(
    // 自分の席を、呼ぶ光で知らせる(D1152)。座っているあいだは消える
    kLure({ id: "sekiHikari", x: P_SEAT.x, y: P_SEAT.y, ly: -4, lure: "255, 230, 180", big: true, when: (api) => open(api) && S.step === "off" }),
    {
      id: "jibunNoSeki",
      x: P_SEAT.x,
      y: P_SEAT.y,
      w: 1,
      h: 1,
      headY: 34,
      range: 34,
      hidden: (api) => !open(api) || S.step !== "off",
      draw() {},
      interact(api) {
        go("sit");
        api.freeze(1.2);
      },
    },
    {
      id: "tonariCtl",
      x: -100,
      y: -100,
      w: 1,
      h: 1,
      draw() {},
      update(dt, t, api) {
        if (S.step === "off") {
          // A を押さなくても、席で立ち止まれば座る(D1152)
          const p = api.player(), at = open(api) && Math.hypot(P_SEAT.x - p.x, P_SEAT.y - p.y) < 26;
          S.still = at && Math.hypot(p.x - S.px, p.y - S.py) < 0.3 ? (S.still || 0) + dt : 0;
          (S.px = p.x), (S.py = p.y);
          if (S.still > 0.9) {
            S.still = 0;
            go("sit");
            api.freeze(1.2);
          }
          return;
        }
        if (["muki", "dash", "out"].includes(S.step)) return kaeri(dt, api);
        const p = api.player(), u = now() - S.t0, dx = P_SEAT.x - p.x, dy = P_SEAT.y - p.y, d = Math.hypot(dx, dy);
        // 席を立ったら、帰り道(5)
        if (["beside", "near", "stay"].includes(S.step) && d > 8) {
          go("muki");
          Object.assign(S, { y: P_SEAT.y, dir: "east", seen: null, seenT: 0, moving: false });
          return;
        }
        if (S.step === "sit") {
          if (d > 0.5 && u < 1.1) api.place(p.x + (dx / d) * Math.min(d, 60 * dt), p.y + (dy / d) * Math.min(d, 60 * dt));
          else if (d < 3) (go("wait"), api.face("east"));
          else go("off"); // 着けなかった
        } else if (S.step === "wait") {
          if (d > 6) return go("off"); // 立った。また座れば、また待つ
          if (u > WAIT) {
            go("run");
            S.x = -T;
          }
        } else if (S.step === "run") {
          // あの日と同じ速さ(230)で、まっすぐ。となりで、ぴたりと止まる
          const left = P_SEAT.x - GAP - S.x;
          S.x += Math.min(left, Math.max(26, Math.min(230, left * 9)) * dt);
          if (left < 0.6) {
            go("beside");
            api.setFlag("tonari");
          }
        } else if (S.step === "beside" && u > 3.4) go("near");
        else if (S.step === "near") {
          const to = P_SEAT.x - NEAR, m = Math.min(to - S.x, 14 * dt);
          if (m > 0.01) {
            S.x += m;
            // 肩がふれて、きーが 2 ドットだけずれる(まだ座っていれば)
            if (d < 4 && to - S.x < 2.2) api.place(p.x + Math.min(m, P_SEAT.x + 2 - p.x), p.y);
          } else go("stay");
        }
      },
    },
    {
      id: "tonariPi",
      x: -100,
      y: P_SEAT.y,
      w: 1,
      h: 1,
      headY: 40,
      hidden: () => !["run", "beside", "near", "stay", "muki", "dash"].includes(S.step),
      update() {
        this.x = S.x;
        this.y = ["muki", "dash"].includes(S.step) ? S.y : P_SEAT.y;
      },
      draw(ctx, sx, sy, t, api) {
        if (["muki", "dash"].includes(S.step)) return piDraw(ctx, sx, sy, t, api);
        const im = api.image("pi");
        if (!im) return;
        const slow = S.x > P_SEAT.x - GAP - 14;
        const fr = S.step === "run" ? 1 + (Math.floor(t * (slow ? 9 : 18)) % 6) : S.step === "near" ? 1 + (Math.floor(t * 8) % 6) : 0;
        ctx.drawImage(im, fr * 64, 2 * 64, 64, 64, Math.round(sx - 32), Math.round(sy - 64 + 17), 64, 64);
      },
    }
  );
  // 4 懲罰空間の道しるべ(D1153): ぴーがのぼり、落ちて戻った光の柱が、ぱーでれの台座の上に立つ。となりの席で会うまで
  //   上へどこまでも続くので、形而の台座から出た所でも、画面の左のはしに見える。たどって下りると、ぱーでれの台座に着く
  const V = window.BOGI_WORLDS.void.maps.void, fp = VOID_FRAGMENTS.find((f) => f.id === "padre").object;
  const michi = (api) => api.cleared("padre") && api.cleared("keiji") && api.flagOf("padre.gone") && !(api.flagOf("padre.issho") && api.flagOf("padre.futari")); // 紙芝居(D1158)を見て、いっしょに帰るまで
  let v0 = 0;
  const ve = V.onEnter;
  V.onEnter = function (api) {
    v0 = now();
    return ve.call(V, api);
  };
  V.objects.push({
    id: "hashira",
    x: fp.x,
    y: fp.y,
    w: 1,
    h: 1,
    sortDy: -3900, // 床のすぐ上。台座ときーは、柱の手前
    hidden: (api) => !michi(api),
    draw(ctx, sx, sy, t) {
      const a = Math.max(0, Math.min(1, (now() - v0 - 0.8) / 2)) * (0.85 + 0.15 * Math.sin(t * 3));
      const X = Math.round(sx), Y = Math.round(sy) - 4;
      if (!a || Y < -10) return;
      const g = ctx.createLinearGradient(X - 20, 0, X + 20, 0);
      g.addColorStop(0, "rgba(255, 214, 120, 0)");
      g.addColorStop(0.5, `rgba(255, 214, 120, ${0.7 * a})`); // 床が白いので、空き地の柱より黄色を濃く
      g.addColorStop(1, "rgba(255, 214, 120, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(X - 20, 0);
      ctx.lineTo(X - 20, Y);
      ctx.ellipse(X, Y, 20, 7, 0, Math.PI, 0, true); // 地面との境は円弧(D439)
      ctx.lineTo(X + 20, 0);
      ctx.closePath();
      ctx.fill();
    },
  });
  window.TONARI = { state: () => Object.assign({ u: now() - S.t0 }, S) }; // 確かめる台本用
})();
