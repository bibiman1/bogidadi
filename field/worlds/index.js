// 世界をまとめて window.BOGI_WORLDS に登録する。太宰の本、おもいでのアイコン。
// field/worlds/ のファイルは index.html の順に読む。上のファイルで決めた名前(T、kWatch など)をそのまま使う
"use strict";

window.BOGI_WORLDS = {
  // 懲罰空間(ハブ)。ここから断片の世界に入り、戻ってくる
  void: {
    id: "void",
    name: "懲罰空間",
    hub: true,
    fragments: ["lake", "haihei", "kasumi", "banana", "suzuki", "takarabune", "noroi", "padre", "kinsei", "bomber", "keiji", "nagato"],
    fragmentTexts: Object.fromEntries(VOID_FRAGMENTS.map((f) => [f.id, f.text])),
    // おもいで(todo 32 の A): 断片を終えると持ち帰る物。ステータスの「おもいで」に、見届けたしるしと並べて出す
    souvenirs: { lake: "氷のかけら", haihei: "おたかぽっぽ", kasumi: "蓮の花", banana: "マンゴー", suzuki: "納品書", takarabune: "白紙の海図", noroi: "クラブの札", padre: "水あめのわりばし", kinsei: "焼けたピザのひと切れ", bomber: "安全ピンのリボン", keiji: "白紙の解答札", nagato: "絵葉書" },
    souvenirIcons: { 氷のかけら: "ic_kori", おたかぽっぽ: "ic_poppo", 蓮の花: "ic_hasu", マンゴー: "ic_mango", 納品書: "ic_nouhin", 白紙の海図: "ic_kaizu", クラブの札: "ic_fuda", 水あめのわりばし: "ic_ame", 焼けたピザのひと切れ: "ic_slice", 安全ピンのリボン: "ic_ribbon", 白紙の解答札: "ic_kaitou", 絵葉書: "ic_ehagaki" },
    // 断片の中の謎解きに使う物。その断片にいる間だけ「どうぐ」に出る
    puzzleItems: { 賞金: "keiji", 伝票: "suzuki", 荷札: "suzuki", スタンプ台紙: "haihei", ペレット: "takarabune", コンロッド: "takarabune", リプレイ券: "noroi" }, // リプレイ券(D366)は呪いの野犬にいる間だけ
    assetBase: "./assets/worlds/void/",
    images: {
      wang_void: "wang_void.png",
      pedestal: "pedestal.png",
      frag_lake: "frag_lake.png",
      frag_haihei: "frag_haihei.png",
      frag_kasumi: "frag_kasumi.png",
      frag_banana: "frag_banana.png",
      frag_suzuki: "frag_suzuki.png",
      frag_takarabune: "frag_takarabune.png",
      frag_noroi: "frag_noroi.png",
      frag_padre: "frag_padre.png",
      frag_kinsei: "frag_kinsei.png",
      frag_bomber: "frag_bomber.png",
      frag_keiji: "frag_keiji.png",
      frag_nagato: "frag_nagato.png",
      // 太宰治全集が全部そろったとき、カメラが引いて月の裏側が見える(D215)
      v_pull1: "./assets/worlds/finale/v_pull1.png",
      v_pull1c: "./assets/worlds/finale/v_pull1c.png",
      v_pull2: "./assets/worlds/finale/v_pull2.png",
      v_pull3: "./assets/worlds/finale/v_pull3.png",
      door: "door.png",
      door_open: "door_open.png",
      tatami: "tatami.png",
      chabudai: "chabudai.png",
      ...Object.fromEntries(VOID_OMIYAGE.map(([, k]) => [`omi_${k}`, `omi_${k}.png`])), // きーの部屋に並ぶ持ち帰った物(D765)
      ki: "./assets/worlds/lake/ki_walk.png",
    },
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    carry: () => (vOmi.carry ? `omi_${vOmi.carry}` : null), // きーの部屋の持ち帰った物を頭にのせて運ぶ(D766)
    start: "void",
    startSpawn: "start",
    maps: { void: VOID },
  },
  // 断片: 凍った湖と富士山(きーの記憶の世界)
  // 条件: ちゃんの車の窓をのぞく → ほうとう屋で、ちゃんの席を見る → 懲罰空間に帰る
  // 次の世界へのカギ: 道具「氷のかけら」、ことば「金星の天気予報」
  lake: {
    id: "lake",
    name: "凍った湖と富士山",
    assetBase: "./assets/worlds/lake/",
    onEnterWorld(api) {
      api.setFlag("homeward", false);
    },
    images: {
      wang_road: "wang_road.png",
      road_asphalt: "road_asphalt.png",
      wang_ice: "wang_ice.png",
      wang_floor: "wang_floor.png",
      fuji: "fuji.png",
      ki: "ki_walk.png",
      pi: "pi_walk.png",
      pi_tire: "pi_tire.png",
      s_pine: "s_pine.png",
      s_pine2: "s_pine2.png",
      s_car: "s_car.png",
      s_houtou: "s_houtou.png",
      s_tires: "s_tires.png",
      s_sign_r: "s_sign_r.png",
      s_closed: "s_closed.png",
      s_sign_l: "s_sign_l.png",
      s_shard: "s_shard.png",
      k_wall: "k_wall.png",
      k_stove: "k_stove.png",
      k_table: "k_table.png",
      k_zabuton: "k_zabuton.png",
      k_zabuton_s: "k_zabuton_s.png",
      k_tansu: "k_tansu.png",
      k_post: "k_post.png",
      k_irori: "k_irori.png",
      i_radio: "i_radio.png",
      v_window: "v_window.png",
      v_table: "v_table.png",
      v_road: "v_road.png",
      v_pot: "v_pot.png",
      k_poster: "k_poster.png",
      v_poster: "v_poster.png",
    },
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "road",
    startSpawn: "start",
    maps: { road: ROAD, lake: LAKE, shop: SHOP },
  },
  // 断片: 廃兵院(Hi Hey Win！)。きーの記憶の世界。凍った湖と富士山を終えると、懲罰空間に現れる
  // 条件: スタンプを3つ集めて景品をもらう → 懲罰空間に帰る(屋上から景色を見るのは寄り道、D266)
  // 次の世界へのカギ: 道具「おたかぽっぽ」(スタンプの特典)
  haihei: {
    id: "haihei",
    name: "アンバリッド・ホテル", // ゲームの中では「廃兵院」と書かない(Hi Hey Win とアンバリッドのことば遊びで気づかせる)
    assetBase: "./assets/worlds/haihei/",
    images: Object.fromEntries(
      ["facade", "arch", "yakisoba", "wataame", "shateki", "uketsuke", "wheelchair", "crutch", "ginkgo", "ginkgo_big", "stage", "exhibit1", "exhibit2", "telescope", "tv_on", "tv_off", "iv", "legshelf", "oxyvase", "starchart", "photo_wedding", "photo_fighter", "d_family", "d_visitors", "poppo_row", "portrait", "bench", "clock", "firebucket", "plant", "rail", "tansu", "futon", "hibachi", "tricycle", "kyodai", "stairs", "door", "bed_f", "bonsai_table1", "bonsai_table2", "bed_h", "d_bedman_h", "cabinet_radio", "rwall", "rwall_p", "rwall_w", "aw", "aw_g", "aw_p", "aw_pg", "aw_w", "aw_wg", "aw_pw", "wheelchair_back", "prosthetic_rack", "workbench", "arm_stand", "deskphoto", "sunset", "noticeboard", "v_board", "guestbook", "v_guestbook", "wx_bed", "wx_chair", "wx_gramophone", "wx_lamp", "wx_teatable", "wx_rug", "rwallx", "rwallx_p", "rwallx_w", "art_fuji", "art_moon", "art_ginkgo", "art_blob", "art_self", "art_group", "art_banana", "art_squad", "art_roof", "cot", "radio", "wang_yard", "wang_ward",
        "d_uketsuke", "d_shateki", "d_yakisoba", "d_carver", "d_band1", "d_band2", "d_band3", "d_band4", "d_band5", "d_wheel", "d_bedman", "d_scope",
        "v_uketsuke", "v_yakisoba", "v_stall", "v_carver", "v_stage", "v_wheel", "v_bed", "v_cockpit", "v_photo_wedding", "v_photo_fighter", "v_view", "v_moon", "v_family", "v_wataame", "v_art_fuji", "v_art_moon", "v_art_ginkgo", "v_art_blob", "v_art_self", "v_art_group", "v_art_banana", "v_art_squad", "v_art_roof", "v_tv", "v_card_0", "v_card_1", "v_card_2", "v_card_3", "v_card_4", "v_card_5", "v_card_6", "v_card_7"]
        .map((k) => [k, `${k}.png`])
        .concat([["ki", "./assets/worlds/lake/ki_walk.png"]])
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "yard",
    startSpawn: "gate",
    maps: { yard: YARD, hall: HALL, watari: WATARI, ward: WARD, sick: ROOM_SICK, window: ROOM_WINDOW, room1: ROOM1, room2: ROOM2, workshop: ROOM_WORKSHOP, carver: ROOM_CARVER, roof: ROOF },
  },
  // 断片: 霞ヶ浦のエクラノプラン。廃兵院を終えると懲罰空間に現れる
  kasumi: {
    id: "kasumi",
    name: "霞ヶ浦のエクラノプラン",
    assetBase: "./assets/worlds/kasumi/",
    images: Object.fromEntries(
      ["bg_lotus", "bg_hangar", "bg_wing", "bg_cabin", "bg_cockpit", "fg_shore", "fg_hangar", "fg_cabin", "fg_cockpit", "crew_hawk", "crew_wagtail", "crew_rooster", "fl_sky", "fl_hills", "fl_wbase", "fl_ripple", "fl_mist", "fl_ekrano", "fl_ekrano8", "fl_ekrano_top", "fl_ekrano_shadow", "fl_lake", "v_flight", "v_summer", "photo_summer", "face_mummy", "i_hasu", "p_mud", "p_renkon", "p_ground", "p_jet", "sagi_w1", "sagi_w2", "sagi_w3", "sagi_w4", "sagi_w5"]
        .map((k) => [k, `${k}.png`])
        .concat([["bg_shore", "bg_shore.png"], ["ki", "./assets/worlds/lake/ki_walk.png"]])
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "lotus",
    startSpawn: "start",
    maps: { lotus: K_LOTUS, shore: K_SHORE, hangar: K_HANGAR, wing: K_WING, cabin: K_CABIN, cockpit: K_COCKPIT, flight: K_FLIGHT, tour: K_TOUR },
  },
  // 断片: 南極のバナナ農園。霞ヶ浦を終えると懲罰空間に現れる
  banana: {
    id: "banana",
    name: "南極のバナナ農園",
    assetBase: "./assets/worlds/banana/",
    onEnterWorld(api) {
      // 追いかけっこは入るたびに最初から(マンゴーを手に入れたあとは、そのまま)
      if (!api.flag("gotMango")) ["fledFarm", "fledCanal", "chirinJoined"].forEach((f) => api.setFlag(f, false));
    },
    images: Object.fromEntries(
      ["bg_shore", "bg_farm", "bg_canal", "bg_steps", "fg_shore", "fg_shore2", "fg_farm", "fg_canal", "fg_steps", "kikori", "chirin", "kikikori", "goron", "v_final", "bg_church", "v_icon"]
        .map((k) => [k, `${k}.png`])
        .concat([["ki", "./assets/worlds/lake/ki_walk.png"]])
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "shore",
    startSpawn: "start",
    maps: { shore: B_SHORE, farm: B_FARM, canal: B_CANAL, steps: B_STEPS, church: B_CHURCH },
  },
  // 断片: 荒川の鈴木商店。南極のバナナ農園を終えると懲罰空間に現れる
  suzuki: {
    id: "suzuki",
    name: "荒川の鈴木商店",
    assetBase: "./assets/worlds/suzuki/",
    images: Object.fromEntries(
      ["bg_board", "bg_car", "car_town", "tram_side", "bg_stop", "bg_alley", "bg_shop", "bg_river", "bg_crater", "fg_river", "fg_crater", "fg_alley", "bg_orbit", "fg_orbit", "tetsubin", "v_inside", "v_rise3", "v_fall", "rise_sky", "rise_tube", "rise_earth", "rise_cloud", "v_denpyo", "v_nifuda", "v_nouhin", "bg_print", "tv_kuso_jup", "tv_kuso_sail", "sds_harbor", "sds_ship", "sds_sail", "sds_room", "sds_earth", "sds_door", "sds_space", "sds_board", "sds_shadow", "sds_weapon", "sds_musha", "sds_fansail", "sds_pup_close", "sds_pup_far", "sds_pup_room", "jup_bg2", "jup_room", "jup_jupiter", "jup_stonse", "jup_hamaguri", "jup_bow", "jup_props"]
        .map((k) => [k, `${k}.png`])
        .concat([["ki", "./assets/worlds/lake/ki_walk.png"], ["matryo", "./assets/worlds/keiji/matryo.png"], ["pi", "./assets/worlds/lake/pi_walk.png"]]) // pi: 納品先の担当者の体(D655)
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "board", // 都電で着く(D669)
    startSpawn: "start",
    maps: { board: S_BOARD, car: S_CAR, stop: S_STOP, alley: S_ALLEY, print: S_PRINT, katsuji: S_KATSUJI, tv: S_TV, shop: S_SHOP, river: S_RIVER, rise: S_RISE, orbit: S_ORBIT, space: S_SPACE, crater: S_CRATER },
    // 着地のあと、鉄瓶にお湯を注いでもらうまで、きーは真っ黒
    playerTint: (api) => (api.flag("charred") ? "rgba(22, 18, 18, 0.97)" : null),
    // 単結晶に入ってから流れ星になるまでの途中でやめていたら、入るところからやり直せるようにする
    onEnterWorld(api) {
      if (api.flag("launched") && !api.flag("fallen")) api.setFlag("launched", false);
    },
  },
  // 断片: 宝舟と首振りエンジン。荒川の鈴木商店を終えると懲罰空間に現れる
  takarabune: {
    id: "takarabune",
    name: "宝舟と首振りエンジン",
    assetBase: "./assets/worlds/takarabune/",
    images: Object.fromEntries(
      ["bg_port", "fg_port", "bg_workshop", "bg_gate", "fg_gate", "bg_admin", "bg_turbine", "fg_turbine", "bg_reactor", "fg_reactor", "bg_core", "bg_engineroom", "bg_deck", "fg_deck", "sea", "cyl", "fly", "bogi", "pellet", "conrod", "v_cast", "v_glow", "v_kaizu", "bg_canteen", "bg_yard", "bg_amigoya", "m_okami", "m_mid1", "m_mid2", "m_small1", "m_small2", "c_motsu", "c_vodka", "w_eat", "w_tea", "w_sleep"]
        .map((k) => [k, `${k}.png`])
        .concat([["ki", "./assets/worlds/lake/ki_walk.png"]])
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "port",
    startSpawn: "start",
    maps: { port: TK_PORT, workshop: TK_WORKSHOP, canteen: TK_CANTEEN, amigoya: TK_AMIGOYA, yard: TK_YARD, gate: TK_GATE, admin: TK_ADMIN, turbine: TK_TURBINE, reactor: TK_REACTOR, core: TK_CORE, engineroom: TK_ENGINE, deck: TK_DECK },
    onEnterWorld(api) {
      // 作り直し(D88)の前に遊んだ記録は、最初から遊び直せるように消す(古い道具「燃料」と、その流れのフラグ)
      if (!api.flag("v2")) {
        ["cast", "fueled", "glowed", "sowing", "running", "installed"].forEach((f) => api.setFlag(f, false));
        ["燃料", "白紙の海図", "ペレット", "首振りエンジンの部品"].forEach((n) => api.takeItem(n));
        api.setFlag("v2");
      }
      // 道具の名前を「コンロッド」にした(D92 → D95)
      for (const old of ["首振りエンジンの部品", "ピストン"]) {
        if (api.hasItem(old)) {
          api.takeItem(old);
          api.giveItem("コンロッド");
        }
      }
      // 沖でペレットを投げている途中でやめていたら、投げるところからやり直せるようにする
      if (api.flag("sowing")) {
        api.setFlag("sowing", false);
        if (!api.flag("glowed")) api.giveItem("ペレット");
      }
    },
  },
  // 断片: 呪いの野犬。宝舟と首振りエンジンを終えると懲罰空間に現れる
  finale: {
    id: "finale",
    name: "懲罰空間",
    assetBase: "./assets/worlds/finale/",
    // B の最後の旗(D273): 誰もいないゴールで、旗だけが揺れる
    anims: { v_b_flag: { frames: ["v_b_flag1", "v_b_flag2", "v_b_flag3", "v_b_flag2"], fps: 5 } },
    images: Object.assign(
      Object.fromEntries(
        ["v_pull1", "v_pull1c", "v_pull2", "v_pull3", "v_b_heal", "v_b_town", "v_b_shelf", "v_b_flag", "v_b_flag1", "v_b_flag2", "v_b_flag3", "v_c_one", "v_off", "v_s1", "v_s2", "v_s3", "v_s4", "v_s5", "v_s6", "v_s7", "v_s8", "v_q1", "v_q2", "v_q3", "v_q4", "v_q5", "v_cluster", "v_cl1", "v_cl2", "v_cl3", ...Array.from({ length: 12 }, (_, i) => `roll_${String(i).padStart(2, "0")}`)].map((k) => [k, `${k}.png`])
      ),
      Object.fromEntries(VOID_FRAGMENTS.map((f) => [`frag_${f.id}`, `./assets/worlds/void/frag_${f.id}.png`])),
      {
        wang_void: "./assets/worlds/void/wang_void.png",
        pedestal: "./assets/worlds/void/pedestal.png",
        simulator: "./assets/worlds/void/simulator.png",
        sim_gray: "./assets/worlds/void/sim_gray.png",
        door_open: "./assets/worlds/void/door_open.png",
        ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [`picto${i}`, `./assets/worlds/void/picto${i}.png`])),
        ki: "./assets/worlds/lake/ki_walk.png",
        kikori: "./assets/worlds/kinsei/kikori.png",
      }
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "white",
    startSpawn: "start",
    maps: { white: F_WHITE, hub: F_HUB, roll: F_ROLL },
    onEnterWorld() {
      Object.assign(fS, { phase: "room", t0: 0, shown: false, seen: false, peek: 0, litT0: 0, offT: 0, pokeT: 0, t1: 0, ending: "b", touchAt: -9, down: false, by: null, pressT: 0, rollDone: false, exiting: false });
    },
  },
  bomber: {
    id: "bomber",
    name: "ぼぎボマーと地上ぼぎクルー",
    assetBase: "./assets/worlds/bomber/",
    images: Object.fromEntries(
      ["bg_kichi", "bomber", "bomber_shadow", "bomber_shadow_props", "i_ribbon", "cap", "chock", "flag", "bomb_s", "bomb_m", "bomb_w", "bomb_l", "missile", "t_plane", "bomber_dmg", "bomber_spin", "bomber_dmg_spin", "v_fly1", "v_fly2", "v_fly3", "v_fly4", "v_fly5", "v_boom1", "v_rain01", "v_rain02", "v_rain03", "v_rain04", "v_rain05", "v_rain06", "v_rain07", "v_rain08", "v_rain09", "v_rain10", "v_rain11", "v_rain12", "v_rain13", "v_rain14", "v_rain15", "v_rain16", "v_laser1", "v_laser2", "v_laser3", "salute_hawk", "salute_wagtail", "salute_rooster", "daikon", "kabocha", "bg_hatake", "plant_s", "plant_m", "plant_w", "plant_l", "plant_daikon", "plant_kabocha"]
        .map((k) => [k, `${k}.png`])
        .concat([["ki", "./assets/worlds/lake/ki_walk.png"]])
        .concat(["crew_hawk", "crew_wagtail", "crew_rooster"].map((k) => [k, `./assets/worlds/kasumi/${k}.png`]))
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "kichi",
    startSpawn: "start",
    maps: { kichi: B_KICHI, farm: BF_MAP },
    carry: () => (bfS.carry !== null ? BF_KINDS[BF_PLANTS[bfS.carry].kind] : null), // ハンガーの畑で引きぬいたものを頭にのせて運ぶ(D414)
    onEnterWorld() {
      bMorning(); // 入るたびに、朝の手順から
    },
  },
  kinsei: {
    id: "kinsei",
    name: "きこりと金星",
    assetBase: "./assets/worlds/kinsei/",
    images: Object.fromEntries(
      ["bg_sando", "bg_sancho", "bg_naka", "fg_sando", "fg_sancho", "kikori", "chirin", "t_sticker", "venera", "k_table", "k_crate", "k_peel", "k_peel_carry", "k_peel_pizza_carry", "k_pizza_top", "v_thermo", "k_tv", "v_title", "k_clap_board", "k_clap_stick", "kikikori_l", "goron_l"]
        .map((k) => [k, `${k}.png`])
        .concat([
          ["ki", "./assets/worlds/lake/ki_walk.png"],
          ["kikikori", "./assets/worlds/banana/kikikori.png"], // 南極の撮影隊(D379)。左向きは kikikori_l、goron_l(仮の絵の反転 D389)
          ["goron", "./assets/worlds/banana/goron.png"],
          ["ic_pizza", "./assets/icons/ic_pizza.png"], // 取り出したきこりのピザ(丸ごと)と、切るミニゲームの絵(D395)
          ["pi", "./assets/worlds/lake/pi_walk.png"], // 戻ってきたぴー(クイズのあと、山頂で観測とピザ D736〜D738)
          ["pi_glasses", "./assets/worlds/kinsei/pi_glasses.png"], // 気象台のぴーのメガネ(pi_walk と同じ並びの重ね絵。todo 367、docs/record/2026-11-26/pi_glasses/make.py)
        ])
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "sando",
    startSpawn: "start",
    maps: { sando: KN_SANDO, naka: KN_NAKA, sancho: KN_SANCHO, tv: KN_TVSHOW },
    // 木箱(ピザの材料)を頭にのせて運ぶ: 押し付けられてから、作業台に置くまで(D380)
    // ピールを持つ → 取り出したきこりのピザを、ピールにのせて運ぶ(作業台で切るまで。D395)
    carry: (api) =>
      api.flag("boxed") && !api.flag("placed") ? "k_crate" : api.flag("peel") && !api.flag("pizza") ? "k_peel_carry" : api.flag("pizza") && !api.flag("cut") ? "k_peel_pizza_carry" : null,
    onEnterWorld(api) {
      // 前の版(版 344 まで)の保存: きこりが山道から駆け出して消えた旗(dashed、gone)だけがあり、ロケの旗(boxed)がない。
      // そのままだと、押し付けも、ロケも、ピールも起きない。ロケの流れ(D380)をはじめから遊べるように、旗を戻す(終えたことと見届けは残す)
      if ((api.flag("dashed") || api.flag("gone")) && !api.flag("boxed")) {
        api.setFlag("dashed", false);
        api.setFlag("gone", false);
      }
      // 金星を終えたあとは、きこりのロケ(カチンコ、ピザ作り)も、きーのピザ焼き(取り出して 3 本で切る)も終わったまま。
      // 戻ってきたぴーが出ると、作るのも縦に切るのもぴー(D892。監督「きこりのピザつくりは１回でおわり」「きーはピザを作らずにぴーがつくって縦に切る」)。
      // テストの「すべての条件」で金星を終えたことにしたときも、ここでそろえる
      if (api.cleared("kinsei")) for (const f of ["boxed", "placed", "dashed", "gone", "peel", "pizza", "cut"]) if (!api.flag(f)) api.setFlag(f);
      // 途中で出ていたら、そのあいだに、きこりは金星の向こうへ消えている
      if (knS.phase === "run") api.setFlag("gone");
      knS.phase = api.flag("gone") ? "gone" : "idle";
      knS.walkT0 = -1;
      knS.cookT0 = -1;
      knS.setupT0 = -1;
      knS.goneT0 = -1;
      knS.crewGoT0 = -1;
      knS.cutT0 = -1;
      knS.cutDoneT0 = -1;
    },
  },
  padre: {
    id: "padre",
    name: "ぱーでれとだいにち",
    assetBase: "./assets/worlds/padre/",
    images: Object.fromEntries(
      ["bg_michi", "bg_akichi", "padre", "padre_open", "padre_fig", "padre_fig_open", "v_padre", "b_kobosi", "b_denden", "b_hato", "pb_1", "pb_2", "pb_3", "pb_4", "pb_5", "b_daruma", "b_tora", "b_inu", "pb_6", "pb_7", "pb_8", "pb_9", "pb_10", "i_ame", "kami1", "kami2", "kami3", "kami4", "kami_stage", "t_zori", "fg_akichi_pole", "fg_akichi_pipes", "fg_michi_pole1", "fg_michi_pole2", "mon_bg", "mon_kumo", "mon_hane", "mon_sara", "mon_butai"]
        .map((k) => [k, `${k}.png`])
        .concat([
          ["ki", "./assets/worlds/lake/ki_walk.png"],
          ["pi", "./assets/worlds/lake/pi_walk.png"], // きーの番を横取りするぴー(D425)
        ])
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "michi",
    startSpawn: "start",
    maps: { michi: P_MICHI, akichi: P_AKICHI },
    onEnterWorld(api) {
      // 紙芝居のあとで出ていたら、そのあいだに、みんな空へのぼっている(ぴーも D425)
      if (!["wait", "done"].includes(pS.phase)) {
        api.setFlag("taken");
        api.setFlag("gone");
      }
      pS.phase = api.flag("gone") ? "done" : "wait";
    },
  },
  noroi: {
    id: "noroi",
    name: "呪いの野犬",
    assetBase: "./assets/worlds/noroi/",
    images: Object.fromEntries(
      ["bg_pass", "bg_drivein", "bg_strip", "bg_diner", "drum", "fueler", "tree", "plaque", "v_custom", "v_finish", "v_photo", "v_news", "np_counter",
        "rc_plate", "rc_lamps", "v_plaque", "rc_ki_back", "rc_ki_stick", "rc_bogi_back", "rc_pon_back", "rc_tori_back", "rc_aka_back", "pylon", "rc_tansu_back", "rc_kokeshi_back",
        "rcs_sky", "rcs_stands", "rcs_road", "rcs_crowd", "rcs_tree", "rcs_ki", "rcs_ki_stick", "rcs_bogi", "rcs_pon", "rcs_tori", "rcs_aka", "rcs_tansu", "rcs_kokeshi", "rcs_tori_tub", "rc_tori_tub", "kogamo",
        "ponpon_e", "ponpon_s", "akabeko_e", "akabeko_s", "tori_e", "tori_s", "kokeshi_e", "kokeshi_s", "tansu_e", "tansu_w", "miton_s",
        "bogicar_e_ki", "bogicar_e_stick", "bogicar_e_flame", "v_mag_0", "v_mag_1", "v_mag_2", "v_mag_3", "v_mag_4", "v_mag_5", "v_mag_6", "pb_backglass", "pb_field", "pb_bump_beko", "pb_bump_drum", "pb_bump_duck", "pb_flipper", "ic_ticket"]
        .map((k) => [k, `${k}.png`])
        .concat([
          ["ki", "./assets/worlds/lake/ki_walk.png"],
          ["pi", "./assets/worlds/lake/pi_walk.png"], // 戻ってきたぴー(クイズのあと、古タイヤで往復 D739)
        ])
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "pass",
    startSpawn: "start",
    maps: { pass: N_PASS, drivein: N_DRIVEIN, diner: N_DINER, strip: N_STRIP, race: N_RACE, pinball: N_PIN },
    onEnterWorld(api) {
      if (!api.flag("ponponGone") && nS.fuelT0 >= 0) api.setFlag("ponponGone");
      nS.fuelT0 = -1;
    },
  },
  // 断片: 形而アップダウンクイズ(D503〜D516。keiji.js)。絵は PixelLab(D516)
  keiji: {
    id: "keiji",
    name: "形而アップダウンクイズ",
    assetBase: "./assets/worlds/keiji/",
    images: Object.fromEntries(
      ["u1", "u2", "u3", "u4", "u5", "u6", "matryo", "matryo_s", "matryo_xs", "booth", "kj_show", "kj_studio", "kj_desk"]
        .map((k) => [k, `${k}.png`])
        .concat([
          ["ki", "./assets/worlds/lake/ki_walk.png"],
          ["pi", "./assets/worlds/lake/pi_walk.png"],
          ["tetsubin", "./assets/worlds/suzuki/tetsubin.png"],
          ["goron", "./assets/worlds/banana/goron.png"],
          ["kikikori", "./assets/worlds/banana/kikikori.png"],
          ["ic_shoukin", "./assets/icons/ic_shoukin.png"], // 下で終わったときの賞金の袋(D526)
        ])
    ),
    playerSprite: { img: "ki", cell: 64, frames: 7, footY: 17 },
    start: "studio",
    startSpawn: "start",
    maps: { studio: KJ_STUDIO, show: KJ_SHOW },
    onEnterWorld() {
      kjReset();
    },
  },
  // 断片: 本栖湖の長門(D532〜D575。nagato.js)。懲罰空間の 5 段目の台座(D573)
  nagato: {
    id: "nagato",
    name: "本栖湖の長門",
    bgm: "canon", // パッヘルベルの「カノン」(D542、todo 222)。斉射の場面だけ止める
    assetBase: "./assets/worlds/nagato/",
    images: Object.fromEntries(
      ["bg_kohan", "bg_mise", "bg_ryokan1", "bg_ryokan2", "bg_ryokan_view", "bg_kojo2", "ng_kojo2_bridge", "ng_ladder", "ng_post", "bg_kansen", "ng_swan", "ng_far", "ng_hat", "ki_hat", "ng_ki_e_hat", "ng_ki_w_hat", "bg_hotou", "bg_souten", "ng_cage_back", "ng_cage_front", "ng_shell", "ng_bag", "ng_plug_out", "ng_plug_open", "ng_ram", "fg_souten_drum", "fg_souten_beam", "fg_souten_floor", "ng_ki_e", "ng_ki_w", "ng_dial_turn", "ng_dial_elev", "ng_wheel_L", "ng_wheel_R", "fg_hotou_wall", "fg_hotou_dialL", "fg_hotou_dialR", "fg_hotou_stoolL", "fg_hotou_stoolR", "ng_ring", "bg_seiha", "bg_sora", "ng_e_ship", "bg_gamecen", "bg_uraniwa", "ng_hi_cut", "ng_hi_omote", "ng_hi_ura", "fg_gc_door", "fg_gc_west", "fg_gc_tableL", "fg_gc_tableJ", "fg_gc_stoolL", "fg_gc_stoolL2", "fg_gc_stoolJ"]
        .map((k) => [k, `${k}.png`])
        .concat([
          ["ki", "./assets/worlds/lake/ki_walk.png"],
          ["crew_hawk", "./assets/worlds/kasumi/crew_hawk.png"],
          ["crew_wagtail", "./assets/worlds/kasumi/crew_wagtail.png"],
          ["crew_rooster", "./assets/worlds/kasumi/crew_rooster.png"],
          ["matryo", "./assets/worlds/keiji/matryo.png"],
          // ゲームセンターのぼぎ雀(D768、D771): 相手の顔と、牌の絵(おもいでのアイコン)
          ["matryo_s", "./assets/worlds/keiji/matryo_s.png"],
          ...["u1", "u2", "u3", "u4", "u5", "u6"].map((k) => [k, `./assets/worlds/keiji/${k}.png`]), // 変な物の牌(D778)
          ...["kikori", "chirin", "goron"].map((k) => [k, `./assets/worlds/banana/${k}.png`]),
          ...["kori", "hasu", "mango", "fuda", "poppo", "kaizu", "slice", "nouhin", "ribbon", "ame", "kaitou", "ehagaki"].map((k) => [`ic_${k}`, `./assets/icons/ic_${k}.png`]),
          // 秋の凍った湖への寄り道(D674、D675)。形は冬の湖の部品、絵は秋
          ...["aki_houtou", "aki_wang_road", "aki_wang_ice", "aki_pine", "aki_maple", "aki_fire", "aki_imo", "aki_tires", "aki_poster", "aki_v_poster", "aki_fuji", "aki_police", "aki_tansu"].map((k) => [k, `${k}.png`]),
          ...["road_asphalt", "s_sign_r", "s_sign_l", "wang_floor", "k_wall", "k_stove", "k_irori", "k_table", "k_zabuton", "k_zabuton_s", "k_tansu", "k_post", "i_radio", "v_pot", "pi_walk"].map((k) => [k === "pi_walk" ? "pi" : k, `./assets/worlds/lake/${k}.png`]),
          ["fueler", "./assets/worlds/noroi/fueler.png"],
          ...["ponpon_e", "tori_e", "akabeko_e", "akabeko_s", "kokeshi_e"].map((k) => [k, `./assets/worlds/noroi/${k}.png`]), // 暴走する野犬の車たち(D677)
        ])
    ),
    // 水兵帽をかぶっているあいだは、帽子つきの歩きの絵(D571)
    playerSprite: { get img() { return ngKiImg(); }, cell: 64, frames: 7, footY: 17 },
    start: "kohan",
    startSpawn: "start",
    maps: { kohan: NG_KOHAN, mise: NG_MISE, kojo: NG_KOJO, kansen: NG_KANSEN, hotou: NG_HOTOU, souten: NG_SOUTEN, seiha: NG_SEIHA, akiLake: NA_LAKE, akiShop: NA_SHOP, akiRoad: NA_ROAD, akiWhite: NA_WHITE, akiWind: NA_WIND, ryo1: NG_RYO1, ryo2: NG_RYO2, hanabi: NG_HANABI, gamecen: NG_GAMECEN, jan: NG_JAN, uraniwa: NG_URANIWA },
    onEnterWorld(api) {
      for (const f of ["hat", "fired", "hatBack", "bought", "akiCar", "akiOpen", "night"]) api.setFlag(f, false); // 毎回はじめから(D571)
      ngHat.on = false;
      Object.assign(ngLoop, { n: 0, fx: null }); // 帽子の輪の曜日は月曜日から(D701)
      ngReset();
      akiReset(); // 秋の峠の落ち葉焚き(D674)
      Object.assign(akiCar, { on: false, clearT: -1 }); // 東へ走る車と霧(D677)
      ngDrill(api); // 入るたびに、こめるところから訓練をやり直す(作者「装填後にきーがハンドルの位置を調べても何も起こらない」)
    },
  },
};

// 太宰治全集(D214): 小さなメダルのように、断片に 1 冊ずつ隠れている文庫本。近くに寄ると、かすかに光る。
// 拾うと掲げて、作品名を出す。ホテルの 1 冊でだけ、きーが「ださいおさむん」とつぶやく(ミスリード)。そろっても何も起きない
// いくつかは能力で開く所の中(ぱーでれの霧の奥、金星の熱い風)
const DAZAI_BOOKS = [
  { w: "lake", map: "shop", x: 1.8 * T, y: 6.2 * T, title: "富嶽百景" }, // ほうとう屋の土間(作者「富嶽百景は室内で取れるようにして」)
  { w: "haihei", map: "sick", x: 2.6 * T, y: 4.3 * T, dy: -18, title: "人間失格", mutter: true },
  { w: "kasumi", map: "shore", x: 22.5 * T, y: 15.4 * T, title: "津軽" },
  { w: "banana", map: "church", x: 2.6 * T, y: 7.3 * T, title: "雪の夜の話" }, // 浜の正教会の中、床の帯の西のはし(D879。前は棚田の段々で、第 3 版 D707 で石垣の中になり拾えなかった)
  { w: "suzuki", map: "shop", x: 4.3 * T, y: 9.4 * T, title: "貨幣" }, // 灰色の机の足もとの床(昭和の事務所 todo 272)
  { w: "takarabune", map: "engineroom", x: 13.5 * T, y: 4.5 * T, title: "魚服記" },
  { w: "noroi", map: "diner", x: 3 * T, y: 5.5 * T, title: "走れメロス" },
  { w: "padre", map: "akichi", x: 18.6 * T, y: 5.3 * T, title: "お伽草紙" },
  { w: "kinsei", map: "sancho", x: 6.95 * T, y: 3.75 * T, title: "斜陽" }, // 気象台の色あせた太陽のシールの下(D392)
  { w: "bomber", map: "kichi", x: 3.6 * T, y: 6.5 * T, title: "トカトントン" },
  { w: "keiji", map: "studio", x: 10.5 * T, y: 11.6 * T, title: "もの思う葦" }, // 空の客席の、通路ぎわのいすの上(D529)
  { w: "nagato", map: "kansen", x: 1.5 * T, y: 13.6 * T, title: "十二月八日" }, // 甲板の西のはし(D583。開戦の電文は旗艦の長門から出た。第 1 版の絵に戻した todo 266)
];
const kBook = (b) => ({
  id: "dazai",
  x: b.x,
  y: b.y,
  w: 1,
  h: 1,
  headY: 20,
  range: 30,
  hidden: (api) => api.flag("dazai"),
  draw(ctx, sx, sy, t, api) {
    const im = api.image("bunko");
    if (!im) return;
    const y = sy + (b.dy || 0);
    ctx.drawImage(im, Math.round(sx - im.width / 2), Math.round(y - im.height + 2));
    // 近くに寄ると、かすかに光る(遠くからは見つけにくい)
    const p = api.player();
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < 3 * T) {
      const k = (1 - d / (3 * T)) * (0.5 + 0.5 * Math.sin(t * 4));
      kSparkle(ctx, sx + 5, y - im.height, 2 + 2 * k, k, "255, 245, 210");
    }
  },
  interact(api) {
    api.setFlag("dazai");
    api.hold("ic_bunko", 1.8, () => {
      api.sfx("item");
      api.toast(`『${b.title}』`, 2.6);
      if (b.mutter) api.later(1400, () => api.mutter("ださいおさむん", 2600));
    });
  },
});
for (const b of DAZAI_BOOKS) window.BOGI_WORLDS[b.w].maps[b.map].objects.push(kBook(b));
window.BOGI_DAZAI = DAZAI_BOOKS;

// おもいでのアイコン(D200): どの世界でも、手に入れたときに掲げて見せられるように、全部の世界に読みこむ
// 能力で開く所の小物(D201〜D203): 踏み台(ホテル)、倒れた荷車(鈴木商店)、砂の吹きだまり(呪いの野犬)、草むら(ぼぎボマー)
const ABILITY_PROPS = ["fumidai", "niguruma", "kusa", "bunko", "shelf"];
const OMOIDE_ICONS = ["ic_bunko", "ic_kori", "ic_poppo", "ic_hasu", "ic_mango", "ic_nouhin", "ic_kaizu", "ic_fuda", "ic_ame", "ic_slice", "ic_ribbon", "ic_kaitou", "ic_ehagaki"];
for (const w of Object.values(window.BOGI_WORLDS)) {
  w.images = w.images || {};
  for (const k of OMOIDE_ICONS) w.images[k] = `./assets/icons/${k}.png`;
  for (const k of ABILITY_PROPS) w.images[k] = `./assets/props/${k}.png`;
}
