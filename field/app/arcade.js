// 台の画面に、別のページのゲーム(field/gassen/ のぼぎ合戦、field/suzumeoi/ のすずめおい、field/bogifuda/ のぼぎ札)を開く(D1075、D1096)。開いているあいだ、本編は止める(loop.js)
// 中のページとは postMessage だけで話す: 中から "ready"(絵が読めた)と "close"(やめる)が来る
// field/app/ のファイルは index.html の順に読む(上のファイルで決めた名前を、下のファイルがそのまま使う)
"use strict";

const ARCADE_WAIT = 20000; // これだけ待っても始まらなければ、台の前へ戻す(枠を禁じる置き場所や、通信が切れたとき)
const arcade = { on: false, box: null, frame: null, timer: 0 };

function openArcade(path, title = "ぼぎ合戦") {
  if (arcade.on) return;
  arcade.on = true;
  // 押したままの操作を離したことにする(離した合図は、中のページに届いてしまう)
  for (const k in keys) keys[k] = false;
  joyVec.x = joyVec.y = 0;
  rpg.releaseA();
  rpg.releaseB();
  const V = (document.querySelector('script[src*="arcade.js"]').src.split("?v=")[1] || "0");
  const vol = window.bogiAudio.volume;
  const box = document.createElement("div");
  box.className = "arcade";
  const f = document.createElement("iframe");
  f.title = title;
  f.allow = "autoplay";
  f.src = `${path}?in=1&vol=${Math.max(vol.bgm, vol.sfx)}&v=${V}`;
  box.append(f);
  // 全画面のときは、全画面にした枠の中に置かないと見えない
  (document.fullscreenElement || document.webkitFullscreenElement || document.body).append(box);
  document.body.classList.add("in-arcade");
  arcade.box = box;
  arcade.frame = f;
  arcade.timer = setTimeout(closeArcade, ARCADE_WAIT);
}

function closeArcade() {
  if (!arcade.on) return;
  clearTimeout(arcade.timer);
  arcade.box.remove();
  arcade.on = false;
  arcade.box = arcade.frame = null;
  document.body.classList.remove("in-arcade");
  window.focus();
}

window.addEventListener("message", (e) => {
  if (!arcade.on || e.source !== arcade.frame.contentWindow || !e.data) return;
  if (e.data.bogiArcade === "ready") {
    clearTimeout(arcade.timer);
    arcade.box.classList.add("ready");
    arcade.frame.focus();
  } else if (e.data.bogiArcade === "close") closeArcade();
});
window.bogiArcade = { open: openArcade };
