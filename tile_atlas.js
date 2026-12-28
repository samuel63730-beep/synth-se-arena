/**
 * tile_atlas.js — Socle & Planches 16×16 Adventure Begins (Lots 3A-2 + 3A-3)
 * 4 planches PNG-8 actives : world.png (64), village.png (42), interior.png (97), characters.png (208).
 * Total : 411 clés mappées dans MapEngine.SpriteAtlas (repli procédural conservé si chargement incomplet).
 */
(function (global) {
  "use strict";

  function atlas() {
    var me = global.MapEngine && global.MapEngine.SpriteAtlas;
    return me || global.SpriteAtlas || null;
  }

  // ---- Manifeste actif (Lot 3A-3 : 4 planches présentes dans assets/tiles/) ----
  var SHEETS = {
    world: { url: "assets/tiles/world.png?v=fdr1b", enabled: true },
    village: { url: "assets/tiles/village.png?v=fdr1j", enabled: true },
    interior: { url: "assets/tiles/interior.png?v=fdr1h", enabled: true },
    characters: { url: "assets/tiles/characters.png", enabled: true }
  };

  // ---- Palettes (reprises du rendu procédural pour cohérence & registerRemap) ----
  var ROLES = ["floor", "floorAlt", "path", "pathEdge", "wall", "wallTop", "wallSide", "wallHi", "grass", "hazard", "bridge"];
  function pal(list) {
    var c = list.split(" "), o = {};
    for (var i = 0; i < ROLES.length; i++) o[ROLES[i]] = "#" + c[i];
    return Object.freeze(o);
  }
  var PALETTES = Object.freeze({
    prairie:    pal("95c52d 84b629 f3edc8 c9b38b 264c31 67914d 376d50 dce385 67914d 107f95 ae7d1c"),
    foret:      pal("1f4530 173625 6f533a 463120 143a2b 307d52 0d1f19 5ca86b 1f6343 1a594d 69482e"),
    marais:     pal("364c2d 2c3f25 665b47 463b2d 2e261f 4a5e39 1a1612 84cc16 3b592c 253c3b 5c4230"),
    desert:     pal("d8b16a c69b50 efe0b6 b58e4c 6e4726 b88446 422813 f5d796 8c7a32 148c9e 9c6b3b"),
    volcan:     pal("291a1b 1e1314 685e59 4a413e 2e2524 8c8179 140d0c aaa096 4a413e d94410 685e59"),
    glacier:    pal("8cb1cf 779dbc d8edfa 5c84a8 194c75 cfe7f7 0c2740 eefaff 287ca8 156294 7ca1bf"),
    abime:      pal("1e0d1d 2a1329 7d1438 4a0b23 4a0b23 b82552 10030c f47295 6b0f30 08020a 6b1636"),
    ruines:     pal("241c38 2d2346 5e468a 3b285e 3b285e 8a70bd 140b24 b59ce6 5b21b6 1f1347 6c519e"),
    sanctuaire: pal("382a16 47361c d49b24 8c5a12 8c5a12 f5ce5c 3d2207 fef3c7 a66d14 127c9c c78d1e"),
    tower:      pal("151230 1e1a42 312c70 211c4d 151230 4b4699 0a0821 f5b942 3730a3 05040d 3730a3")
  });
  var BIOMES = Object.freeze(Object.keys(PALETTES));

  // ---- Registre des clés attendues par les moteurs de rendu ----
  function words(s) { return s.split(" "); }
  var BIOME_PARTS = words("floor path hazard bridge grass wall wall_canopy");
  var WORLD_COMMON = words("camp altar fountain passage chest poi.shrine poi.spring poi.stele");
  var VILLAGE = words("grass grass_flower path plaza water bridge tree tree_canopy lantern campfire exit_gate doormat " +
    "fountain arch_north bench_h bench_h2 bench_v_r bench_v_l lantern_r lantern_l stele_0 stele_1 brazier_0 brazier_1 " +
    "bush bush_pink bush_red bush_blue flowerbed_w flowerbed_p flowerbed_r flowerbed_b tree_fdr_a tree_fdr_b " +
    "sanc_floor sanc_path sanc_arena sanc_moss sanc_wall sanc_pillar_tall sanc_pillar_broken sanc_altar " +
    "sanc_tree_a sanc_tree_b sanc_crystal sanc_brazier_0 sanc_brazier_1 sanc_archives_gate " +
    "garden_arch garden_well garden_plot_a garden_plot_b water_lily_a water_lily_b garden_sign garden_bridge_v garden_tree_blossom garden_tree_gold");
  var BUILDINGS = words("hq synthesis dojo tower infirmary forge shop enclosure cottage_red cottage_blue cottage_wood cottage_green");
  var ROOMS = words("hq synthesis dojo tower infirmary forge shop enclosure training");
  var PROPS = words("anvil astralArch astralCrystal astralPortal awning barrel bed bookshelf dojoBanner dojoCrest dojoLantern " +
    "enclosureCrest enclosureFence forgeBanner forgeHearth globeStand grimoireStand hayBale healMachine ledgerStand medCabinet " +
    "medCross nightstand pcTerminal petBowl plant rackMix rackSeals runeBrazier runeCrest runePillar shelfPotions shelfSeals " +
    "shopCrest stainedGlass trainingBanner trainingDummy trophyStand waterTrough weaponRack window worldMap");
  var ROOM_TILES = [0, 1, 2, 3, 4];

  var CHAR_IDS = Object.freeze(["hero", "blacksmith", "nurse", "merchant", "tower_guard", "scholar", "veteran", "npc_hq", "npc_synthesis", "npc_dojo", "npc_tower", "npc_infirmary", "npc_forge", "npc_shop", "npc_enclosure", "npc_training"]);
  var CHAR_DIRS = Object.freeze(["down", "left", "right", "up"]);
  var CHAR_META = Object.freeze({ frameW: 24, frameH: 24, dirs: CHAR_DIRS, frames: 3, cols: 4 });

  // ---- Clés & coordonnées FDR Intérieurs (Lot V1-H — assets/tiles/interior.png 192×464) ----
  function buildFdrInteriorCoords() {
    var o = {};
    function set(k, c, r) { o[k] = [c * 16, r * 16, 16, 16]; }
    var floors = [
      ["parquet", 0, 9], ["checkered", 2, 9], ["pasture_dirt", 4, 9], ["pasture_grass", 6, 9],
      ["stone", 8, 9], ["noble", 10, 9], ["runic", 0, 10], ["astral", 2, 10]
    ];
    floors.forEach(function (f) {
      set("interior.fdr.floor." + f[0] + ".0", f[1], f[2]);
      set("interior.fdr.floor." + f[0] + ".1", f[1] + 1, f[2]);
    });
    set("interior.fdr.floor.tatami.0", 11, 10);
    set("interior.fdr.exit_mat.l", 4, 10);
    set("interior.fdr.exit_mat.m", 5, 10);
    set("interior.fdr.exit_mat.r", 6, 10);
    set("interior.fdr.frame.wood.door_l", 7, 10);
    set("interior.fdr.frame.wood.door_r", 8, 10);
    set("interior.fdr.frame.stone.door_l", 9, 10);
    set("interior.fdr.frame.stone.door_r", 10, 10);
    var walls = [
      ["cream", 0, 11], ["sage", 3, 11], ["blue", 6, 11], ["noble", 9, 11],
      ["forge", 0, 13], ["runic", 3, 13], ["astral", 6, 13], ["clinic", 9, 13]
    ];
    var hPos = ["l", "m", "r"];
    walls.forEach(function (w) {
      for (var c = 0; c < 3; c++) {
        set("interior.fdr.wall." + w[0] + ".top." + hPos[c], w[1] + c, w[2]);
        set("interior.fdr.wall." + w[0] + ".bot." + hPos[c], w[1] + c, w[2] + 1);
      }
    });
    var slices = ["tl", "t", "tr", "l", "c", "r", "bl", "b", "br"];
    function add9(prefix, c0, r0) {
      for (var i = 0; i < 9; i++) set(prefix + "." + slices[i], c0 + (i % 3), r0 + Math.floor(i / 3));
    }
    add9("interior.fdr.frame.wood", 0, 15);
    add9("interior.fdr.frame.stone", 3, 15);
    add9("interior.fdr.carpet.red", 6, 15);
    add9("interior.fdr.carpet.blue", 9, 15);
    add9("interior.fdr.carpet.green", 0, 18);
    add9("interior.fdr.carpet.purple", 3, 18);
    add9("interior.fdr.carpet.amber", 6, 18);
    add9("interior.fdr.carpet.forge", 9, 18);
    var counters = [
      ["wood", 0, 21], ["clinic", 4, 21], ["forge", 8, 21],
      ["noble", 0, 25], ["altar", 4, 25], ["astral", 8, 25]
    ];
    counters.forEach(function (ct) {
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          set("interior.fdr.counter." + ct[0] + "." + r + "_" + c, ct[1] + c, ct[2] + r);
        }
      }
    });
    return o;
  }
  var FDR_INTERIOR_COORDS = buildFdrInteriorCoords();

  function buildKeys() {
    var k = { world: [], village: [], interior: ["interior.exit_mat"], characters: [] };
    BIOMES.forEach(function (b) {
      BIOME_PARTS.forEach(function (p) { k.world.push("world." + b + "." + p); });
    });
    WORLD_COMMON.forEach(function (n) { k.world.push("world." + n); });
    VILLAGE.forEach(function (n) { k.village.push("village." + n); });
    BUILDINGS.forEach(function (n) { k.village.push("village.building." + n); });
    ROOMS.forEach(function (r) {
      k.interior.push("interior." + r + ".counter");
      ROOM_TILES.forEach(function (t) { k.interior.push("interior." + r + ".tile." + t); });
    });
    PROPS.forEach(function (p) { k.interior.push("interior.prop." + p); });
    Object.keys(FDR_INTERIOR_COORDS).forEach(function (fk) { k.interior.push(fk); });
    CHAR_IDS.forEach(function (id) {
      k.characters.push("char." + id);
      CHAR_DIRS.forEach(function (d) {
        for (var f = 0; f < 3; f++) k.characters.push("char." + id + "." + d + "." + f);
      });
    });
    Object.keys(k).forEach(function (id) { Object.freeze(k[id]); });
    return Object.freeze(k);
  }
  var KEYS = buildKeys();
  var pending = Object.create(null);

  // ---- Coordonnées des 4 planches (Lot 3A-3) ----
  function buildCharCoords() {
    var out = {};
    var fw = CHAR_META.frameW, fh = CHAR_META.frameH, cols = CHAR_META.cols;
    for (var ci = 0; ci < CHAR_IDS.length; ci++) {
      var id = CHAR_IDS[ci];
      var gx = (ci % cols) * (3 * fw);
      var gy = Math.floor(ci / cols) * (4 * fh);
      out["char." + id] = [gx + fw, gy, fw, fh];
      for (var di = 0; di < CHAR_DIRS.length; di++) {
        var d = CHAR_DIRS[di];
        for (var fi = 0; fi < 3; fi++) {
          out["char." + id + "." + d + "." + fi] = [gx + fi * fw, gy + di * fh, fw, fh];
        }
      }
    }
    return out;
  }

  var COORDS = {
    world: {
      "world.prairie.floor":[0,0,16,16], "world.prairie.path":[16,0,16,16], "world.prairie.hazard":[32,0,16,16],
      "world.prairie.bridge":[48,0,16,16], "world.prairie.grass":[64,0,16,16], "world.prairie.wall":[80,0,16,16],
      "world.prairie.wall_canopy":[96,0,16,16], "world.foret.floor":[0,16,16,16], "world.foret.path":[16,16,16,16],
      "world.foret.hazard":[32,16,16,16], "world.foret.bridge":[48,16,16,16], "world.foret.grass":[64,16,16,16],
      "world.foret.wall":[80,16,16,16], "world.foret.wall_canopy":[96,16,16,16], "world.volcan.floor":[0,32,16,16],
      "world.volcan.path":[16,32,16,16], "world.volcan.hazard":[32,32,16,16], "world.volcan.bridge":[48,32,16,16],
      "world.volcan.grass":[64,32,16,16], "world.volcan.wall":[80,32,16,16], "world.volcan.wall_canopy":[96,32,16,16],
      "world.glacier.floor":[0,48,16,16], "world.glacier.path":[16,48,16,16], "world.glacier.hazard":[32,48,16,16],
      "world.glacier.bridge":[48,48,16,16], "world.glacier.grass":[64,48,16,16], "world.glacier.wall":[80,48,16,16],
      "world.glacier.wall_canopy":[96,48,16,16], "world.abime.floor":[0,64,16,16], "world.abime.path":[16,64,16,16],
      "world.abime.hazard":[32,64,16,16], "world.abime.bridge":[48,64,16,16], "world.abime.grass":[64,64,16,16],
      "world.abime.wall":[80,64,16,16], "world.abime.wall_canopy":[96,64,16,16], "world.ruines.floor":[0,80,16,16],
      "world.ruines.path":[16,80,16,16], "world.ruines.hazard":[32,80,16,16], "world.ruines.bridge":[48,80,16,16],
      "world.ruines.grass":[64,80,16,16], "world.ruines.wall":[80,80,16,16], "world.ruines.wall_canopy":[96,80,16,16],
      "world.sanctuaire.floor":[0,96,16,16], "world.sanctuaire.path":[16,96,16,16], "world.sanctuaire.hazard":[32,96,16,16],
      "world.sanctuaire.bridge":[48,96,16,16], "world.sanctuaire.grass":[64,96,16,16], "world.sanctuaire.wall":[80,96,16,16],
      "world.sanctuaire.wall_canopy":[96,96,16,16], "world.tower.floor":[0,112,16,16], "world.tower.path":[16,112,16,16],
      "world.tower.hazard":[32,112,16,16], "world.tower.bridge":[48,112,16,16], "world.tower.grass":[64,112,16,16],
      "world.tower.wall":[80,112,16,16], "world.tower.wall_canopy":[96,112,16,16], "world.camp":[0,128,16,16],
      "world.altar":[16,128,16,16], "world.fountain":[32,128,16,16], "world.passage":[48,128,16,16],
      "world.chest":[64,128,16,16], "world.poi.shrine":[80,128,16,16], "world.poi.spring":[96,128,16,16],
      "world.poi.stele":[112,128,16,16]
    },
    village: {
      "village.grass":[0,0,16,16], "village.grass_flower":[16,0,16,16], "village.path":[32,0,16,16],
      "village.plaza":[48,0,16,16], "village.water":[64,0,16,16], "village.bridge":[80,0,16,16],
      "village.tree":[96,0,16,16], "village.tree_canopy":[112,0,16,16], "village.lantern":[128,0,16,16],
      "village.campfire":[144,0,16,16], "village.exit_gate":[160,0,16,16], "village.doormat":[176,0,16,16],
      "village.building.hq":[0,16,96,64], "village.building.synthesis":[96,16,96,64], "village.building.dojo":[192,16,96,64],
      "village.building.shop":[288,16,96,64], "village.building.tower":[0,80,96,96], "village.building.infirmary":[96,80,80,64],
      "village.building.forge":[176,80,80,64], "village.building.enclosure":[256,80,80,64],
      "village.fountain":[0,176,48,64], "village.arch_north":[48,176,48,32],
      "village.bench_h":[48,208,32,16], "village.bench_h2":[48,224,32,16],
      "village.bench_v_r":[80,208,16,32], "village.bench_v_l":[96,208,16,32],
      "village.lantern_r":[96,176,32,32], "village.lantern_l":[128,176,32,32],
      "village.stele_0":[160,176,24,32], "village.stele_1":[184,176,24,32],
      "village.brazier_0":[208,176,16,32], "village.brazier_1":[224,176,16,32],
      "village.tree_fdr_a":[240,176,32,48], "village.tree_fdr_b":[272,176,32,48],
      "village.bush":[112,208,16,16], "village.bush_pink":[128,208,16,16],
      "village.bush_red":[144,208,16,16], "village.bush_blue":[160,208,16,16],
      "village.flowerbed_w":[112,224,16,16], "village.flowerbed_p":[128,224,16,16],
      "village.flowerbed_r":[144,224,16,16], "village.flowerbed_b":[160,224,16,16],
      "village.sanc_floor":[0,240,16,16], "village.sanc_path":[16,240,16,16], "village.sanc_arena":[32,240,16,16],
      "village.sanc_moss":[48,240,16,16], "village.sanc_wall":[64,240,16,16], "village.sanc_pillar_tall":[80,240,16,48],
      "village.sanc_pillar_broken":[96,256,16,32], "village.sanc_altar":[112,240,48,48],
      "village.sanc_tree_a":[160,240,32,48], "village.sanc_tree_b":[192,240,32,48],
      "village.sanc_crystal":[256,256,16,32], "village.sanc_brazier_0":[272,256,16,32],
      "village.sanc_brazier_1":[288,256,16,32], "village.sanc_archives_gate":[304,240,64,64],
      "village.building.cottage_red":[0,416,96,80], "village.building.cottage_blue":[80,304,80,64],
      "village.building.cottage_wood":[96,416,96,64], "village.building.cottage_green":[192,416,80,80],
      "village.garden_arch":[0,368,48,32], "village.garden_well":[48,368,32,48],
      "village.garden_plot_a":[80,368,32,16], "village.garden_plot_b":[80,384,32,16],
      "village.water_lily_a":[112,368,16,16], "village.water_lily_b":[128,368,16,16],
      "village.garden_sign":[112,384,16,16], "village.garden_bridge_v":[176,368,16,16],
      "village.garden_tree_blossom":[192,368,32,48], "village.garden_tree_gold":[224,368,32,48]
    },
    interior: {
      "interior.exit_mat":[0,0,16,16], "interior.hq.counter":[16,0,16,16], "interior.hq.tile.0":[32,0,16,16],
      "interior.hq.tile.1":[48,0,16,16], "interior.hq.tile.2":[64,0,16,16], "interior.hq.tile.3":[80,0,16,16],
      "interior.hq.tile.4":[96,0,16,16], "interior.synthesis.counter":[112,0,16,16], "interior.synthesis.tile.0":[128,0,16,16],
      "interior.synthesis.tile.1":[144,0,16,16], "interior.synthesis.tile.2":[160,0,16,16], "interior.synthesis.tile.3":[176,0,16,16],
      "interior.synthesis.tile.4":[0,16,16,16], "interior.dojo.counter":[16,16,16,16], "interior.dojo.tile.0":[32,16,16,16],
      "interior.dojo.tile.1":[48,16,16,16], "interior.dojo.tile.2":[64,16,16,16], "interior.dojo.tile.3":[80,16,16,16],
      "interior.dojo.tile.4":[96,16,16,16], "interior.tower.counter":[112,16,16,16], "interior.tower.tile.0":[128,16,16,16],
      "interior.tower.tile.1":[144,16,16,16], "interior.tower.tile.2":[160,16,16,16], "interior.tower.tile.3":[176,16,16,16],
      "interior.tower.tile.4":[0,32,16,16], "interior.infirmary.counter":[16,32,16,16], "interior.infirmary.tile.0":[32,32,16,16],
      "interior.infirmary.tile.1":[48,32,16,16], "interior.infirmary.tile.2":[64,32,16,16], "interior.infirmary.tile.3":[80,32,16,16],
      "interior.infirmary.tile.4":[96,32,16,16], "interior.forge.counter":[112,32,16,16], "interior.forge.tile.0":[128,32,16,16],
      "interior.forge.tile.1":[144,32,16,16], "interior.forge.tile.2":[160,32,16,16], "interior.forge.tile.3":[176,32,16,16],
      "interior.forge.tile.4":[0,48,16,16], "interior.shop.counter":[16,48,16,16], "interior.shop.tile.0":[32,48,16,16],
      "interior.shop.tile.1":[48,48,16,16], "interior.shop.tile.2":[64,48,16,16], "interior.shop.tile.3":[80,48,16,16],
      "interior.shop.tile.4":[96,48,16,16], "interior.enclosure.counter":[112,48,16,16], "interior.enclosure.tile.0":[128,48,16,16],
      "interior.enclosure.tile.1":[144,48,16,16], "interior.enclosure.tile.2":[160,48,16,16], "interior.enclosure.tile.3":[176,48,16,16],
      "interior.enclosure.tile.4":[0,64,16,16], "interior.training.counter":[16,64,16,16], "interior.training.tile.0":[32,64,16,16],
      "interior.training.tile.1":[48,64,16,16], "interior.training.tile.2":[64,64,16,16], "interior.training.tile.3":[80,64,16,16],
      "interior.training.tile.4":[96,64,16,16], "interior.prop.anvil":[112,64,16,16], "interior.prop.astralArch":[128,64,16,16],
      "interior.prop.astralCrystal":[144,64,16,16], "interior.prop.astralPortal":[160,64,16,16], "interior.prop.awning":[176,64,16,16],
      "interior.prop.barrel":[0,80,16,16], "interior.prop.bed":[16,80,16,16], "interior.prop.bookshelf":[32,80,16,16],
      "interior.prop.dojoBanner":[48,80,16,16], "interior.prop.dojoCrest":[64,80,16,16], "interior.prop.dojoLantern":[80,80,16,16],
      "interior.prop.enclosureCrest":[96,80,16,16], "interior.prop.enclosureFence":[112,80,16,16], "interior.prop.forgeBanner":[128,80,16,16],
      "interior.prop.forgeHearth":[144,80,16,16], "interior.prop.globeStand":[160,80,16,16], "interior.prop.grimoireStand":[176,80,16,16],
      "interior.prop.hayBale":[0,96,16,16], "interior.prop.healMachine":[16,96,16,16], "interior.prop.ledgerStand":[32,96,16,16],
      "interior.prop.medCabinet":[48,96,16,16], "interior.prop.medCross":[64,96,16,16], "interior.prop.nightstand":[80,96,16,16],
      "interior.prop.pcTerminal":[96,96,16,16], "interior.prop.petBowl":[112,96,16,16], "interior.prop.plant":[128,96,16,16],
      "interior.prop.rackMix":[144,96,16,16], "interior.prop.rackSeals":[160,96,16,16], "interior.prop.runeBrazier":[176,96,16,16],
      "interior.prop.runeCrest":[0,112,16,16], "interior.prop.runePillar":[16,112,16,16], "interior.prop.shelfPotions":[32,112,16,16],
      "interior.prop.shelfSeals":[48,112,16,16], "interior.prop.shopCrest":[64,112,16,16], "interior.prop.stainedGlass":[80,112,16,16],
      "interior.prop.trainingBanner":[96,112,16,16], "interior.prop.trainingDummy":[112,112,16,16], "interior.prop.trophyStand":[128,112,16,16],
      "interior.prop.waterTrough":[144,112,16,16], "interior.prop.weaponRack":[160,112,16,16], "interior.prop.window":[176,112,16,16],
      "interior.prop.worldMap":[0,128,16,16]
    },
    characters: buildCharCoords()
  };

  /**
   * Déclare les coordonnées d'une planche : { "village.grass": [sx, sy, sw, sh], ... }.
   * Les clés hors registre sont refusées (détection des fautes de frappe).
   */
  function map(sheetId, coordMap) {
    var res = { mapped: 0, unknown: [] };
    var a = atlas();
    if (!SHEETS[sheetId] || !coordMap || !a) return res;
    Object.keys(coordMap).forEach(function (key) {
      if (KEYS[sheetId].indexOf(key) === -1) { res.unknown.push(key); return; }
      var d = coordMap[key];
      if (a.defineTile(key, sheetId, d[0], d[1], d[2], d[3])) res.mapped++;
    });
    return res;
  }

  Object.keys(FDR_INTERIOR_COORDS).forEach(function (fk) { COORDS.interior[fk] = FDR_INTERIOR_COORDS[fk]; });

  function registerAllCoords() {
    var summary = {};
    Object.keys(COORDS).forEach(function (sheetId) {
      summary[sheetId] = map(sheetId, COORDS[sheetId]);
    });
    return summary;
  }

  /** Charge une planche seulement si elle est activée dans le manifeste. */
  function loadSheet(sheetId) {
    var s = SHEETS[sheetId], a = atlas();
    if (!s || !s.enabled || !a) return Promise.resolve({ ok: false, sheetId: sheetId, image: null });
    if (!pending[sheetId]) pending[sheetId] = a.loadSheet(sheetId, s.url);
    return pending[sheetId];
  }

  function load() { return Promise.all(Object.keys(SHEETS).map(loadSheet)); }

  function has(key) {
    var a = atlas();
    return Boolean(a && a.isReady(key));
  }

  function getCharKey(charId, dir, frame) {
    if (!charId) return null;
    if (!dir) return "char." + charId;
    var d = CHAR_DIRS.indexOf(dir) !== -1 ? dir : "down";
    var f = (typeof frame === "number" && isFinite(frame)) ? ((Math.floor(frame) % 3) + 3) % 3 : 1;
    return "char." + charId + "." + d + "." + f;
  }

  function getPalette(biomeId) { return PALETTES[biomeId] || PALETTES.prairie; }

  /** Enregistre une recoloration d'un biome vers un autre (pour drawTile {paletteId}). */
  function registerRemap(paletteId, fromBiome, toBiome) {
    var a = atlas(), from = PALETTES[fromBiome], to = PALETTES[toBiome];
    if (!a || !from || !to) return false;
    var colors = {};
    ROLES.forEach(function (r) { if (!colors[from[r]]) colors[from[r]] = to[r]; });
    return a.registerPalette(paletteId, colors);
  }


  // ---- Planches sources Fantasy Dreamland Reborn (Lot V1 — Étapes 1A+1B, chargement à la demande) ----
  var FDR_SHEETS = Object.freeze({
    fdr_ground:           { url: "assets/tiles/fdr/fdr_ground.png",           tile: 16, cols: 24, rows: 12 },
    fdr_water:            { url: "assets/tiles/fdr/fdr_water.png",            tile: 16, cols: 24, rows: 24 },
    fdr_village:          { url: "assets/tiles/fdr/fdr_village.png",          tile: 16, cols: 32, rows: 32 },
    fdr_grasslands:       { url: "assets/tiles/fdr/fdr_grasslands.png",       tile: 16, cols: 32, rows: 32 },
    fdr_interior:         { url: "assets/tiles/fdr/fdr_interior.png",         tile: 16, cols: 48, rows: 32 },
    fdr_blacksmith:       { url: "assets/tiles/fdr/fdr_blacksmith.png",       tile: 16, cols: 32, rows: 16 },
    fdr_enchanted_forest: { url: "assets/tiles/fdr/fdr_enchanted_forest.png", tile: 16, cols: 32, rows: 32 },
    fdr_caves:            { url: "assets/tiles/fdr/fdr_caves.png",            tile: 16, cols: 32, rows: 32 },
    fdr_winter_village:   { url: "assets/tiles/fdr/fdr_winter_village.png",   tile: 16, cols: 32, rows: 32 },
    fdr_dungeon:          { url: "assets/tiles/fdr/fdr_dungeon.png",          tile: 16, cols: 32, rows: 32 },
    fdr_castle:           { url: "assets/tiles/fdr/fdr_castle.png",           tile: 16, cols: 32, rows: 24 },
    fdr_overworld:        { url: "assets/tiles/fdr/fdr_overworld.png",        tile: 16, cols: 32, rows: 22 },
    fd_grasslands:        { url: "assets/tiles/fdr/fd_grasslands.png",        tile: 16, cols: 32, rows: 23 },
    fd_grasslands_anim:   { url: "assets/tiles/fdr/fd_grasslands_anim.png",   tile: 16, cols: 20, rows: 12 },
    fdr_enchanted_grounds:{ url: "assets/tiles/fdr/fdr_enchanted_grounds.png",tile: 16, cols: 24, rows: 12 },
    fd_forest:            { url: "assets/tiles/fdr/fd_forest.png",            tile: 16, cols: 32, rows: 40 },
    fd_forest_anim:       { url: "assets/tiles/fdr/fd_forest_anim.png",       tile: 16, cols: 31, rows: 7 },
    fd_marshlands:        { url: "assets/tiles/fdr/fd_marshlands.png",        tile: 16, cols: 32, rows: 28 },
    fd_marshlands_waters: { url: "assets/tiles/fdr/fd_marshlands_waters.png", tile: 16, cols: 16, rows: 12 },
    fd_marshlands_anim:   { url: "assets/tiles/fdr/fd_marshlands_anim.png",   tile: 16, cols: 15, rows: 8 },
    fdr_halloween:        { url: "assets/tiles/fdr/fdr_halloween.png",        tile: 16, cols: 32, rows: 22 },
    fd_desert:            { url: "assets/tiles/fdr/fd_desert.png",            tile: 16, cols: 32, rows: 27 },
    fd_desert_ground:     { url: "assets/tiles/fdr/fd_desert_ground.png",     tile: 16, cols: 15, rows: 20 },
    fd_desert_water:      { url: "assets/tiles/fdr/fd_desert_water.png",      tile: 16, cols: 16, rows: 18 },
    fd_desert_anim:       { url: "assets/tiles/fdr/fd_desert_anim.png",       tile: 16, cols: 16, rows: 10 },
    fd_desert_houses:     { url: "assets/tiles/fdr/fd_desert_houses.png",     tile: 16, cols: 32, rows: 16 }
  });

  // ---- Clés Biome 4 Désert des Mirages (v71 Étape B — préfixe d4.*) ----
  function addFdrGroundQuads(target, prefix, bx, by) {
    target[prefix + "c_tl"] = [bx + 16, by + 16, 8, 8];
    target[prefix + "c_tr"] = [bx + 24, by + 16, 8, 8];
    target[prefix + "c_bl"] = [bx + 16, by + 24, 8, 8];
    target[prefix + "c_br"] = [bx + 24, by + 24, 8, 8];
    target[prefix + "t_l"]  = [bx + 16, by + 8,  8, 8];
    target[prefix + "t_r"]  = [bx + 24, by + 8,  8, 8];
    target[prefix + "b_l"]  = [bx + 16, by + 32, 8, 8];
    target[prefix + "b_r"]  = [bx + 24, by + 32, 8, 8];
    target[prefix + "l_t"]  = [bx + 8,  by + 16, 8, 8];
    target[prefix + "l_b"]  = [bx + 8,  by + 24, 8, 8];
    target[prefix + "r_t"]  = [bx + 32, by + 16, 8, 8];
    target[prefix + "r_b"]  = [bx + 32, by + 24, 8, 8];
    target[prefix + "tl"]   = [bx + 8,  by + 8,  8, 8];
    target[prefix + "tr"]   = [bx + 32, by + 8,  8, 8];
    target[prefix + "bl"]   = [bx + 8,  by + 32, 8, 8];
    target[prefix + "br"]   = [bx + 32, by + 32, 8, 8];
    target[prefix + "i_nw"] = [bx + 88, by + 33, 8, 8];
    target[prefix + "i_ne"] = [bx + 48, by + 33, 8, 8];
    target[prefix + "i_sw"] = [bx + 88, by + 7,  8, 8];
    target[prefix + "i_se"] = [bx + 48, by + 7,  8, 8];
  }
  function addFdBlock3x6Quads(target, prefix, bx, by) {
    target[prefix + "c_tl"] = [bx + 16, by + 64, 8, 8];
    target[prefix + "c_tr"] = [bx + 24, by + 64, 8, 8];
    target[prefix + "c_bl"] = [bx + 16, by + 72, 8, 8];
    target[prefix + "c_br"] = [bx + 24, by + 72, 8, 8];
    target[prefix + "t_l"]  = [bx + 16, by + 48, 8, 8];
    target[prefix + "t_r"]  = [bx + 24, by + 48, 8, 8];
    target[prefix + "b_l"]  = [bx + 16, by + 88, 8, 8];
    target[prefix + "b_r"]  = [bx + 24, by + 88, 8, 8];
    target[prefix + "l_t"]  = [bx + 0,  by + 64, 8, 8];
    target[prefix + "l_b"]  = [bx + 0,  by + 72, 8, 8];
    target[prefix + "r_t"]  = [bx + 40, by + 64, 8, 8];
    target[prefix + "r_b"]  = [bx + 40, by + 72, 8, 8];
    target[prefix + "tl"]   = [bx + 4,  by + 50, 8, 8];
    target[prefix + "tr"]   = [bx + 36, by + 50, 8, 8];
    target[prefix + "bl"]   = [bx + 4,  by + 86, 8, 8];
    target[prefix + "br"]   = [bx + 36, by + 86, 8, 8];
    target[prefix + "i_nw"] = [bx + 32, by + 32, 8, 8];
    target[prefix + "i_ne"] = [bx + 8,  by + 32, 8, 8];
    target[prefix + "i_sw"] = [bx + 32, by + 8,  8, 8];
    target[prefix + "i_se"] = [bx + 8,  by + 8,  8, 8];
  }
  function buildDesertFdrCoords() {
    var d = {
      fd_desert: {
        "d4.sand_0": [16,  0,   16, 16], "d4.sand_1": [64,  0,   16, 16],
        "d4.sand_2": [80,  0,   16, 16], "d4.sand_3": [96,  0,   16, 16],
        "d4.sand_4": [112, 0,   16, 16], "d4.sand_5": [128, 0,   16, 16],
        "d4.sand_6": [160, 0,   16, 16], "d4.sand_7": [176, 0,   16, 16],
        "d4.sand_8": [32,  0,   16, 16],
        "d4.tuft_0": [16,  16,  16, 16], "d4.tuft_1": [32,  16,  16, 16], "d4.tuft_2": [48,  16,  16, 16],
        "d4.tgrass_0":    [0,   32,  16, 16], "d4.tgrass_1":    [16,  32,  16, 16], "d4.tgrass_2":    [32,  32,  16, 16],
        "d4.tgrass_0_fg": [0,   40,  16, 8],  "d4.tgrass_1_fg": [16,  40,  16, 8],  "d4.tgrass_2_fg": [32,  40,  16, 8],
        "d4.flw_red":  [16,  48,  16, 16], "d4.flw_pink": [16,  64,  16, 16], "d4.flw_gold": [16,  80,  16, 16],
        "d4.cactus_r0":[64,  16,  16, 16], "d4.cactus_r1":[64,  32,  16, 16],
        "d4.cactus_r2":[64,  48,  16, 16], "d4.cactus_r3":[64,  64,  16, 16],
        "d4.cactus_ta":[96,  24,  16, 24], "d4.cactus_tb":[112, 24,  16, 24],
        "d4.cactus_tc":[128, 24,  16, 24], "d4.cactus_td":[112, 56,  16, 24],
        "d4.cactus_duo":[112, 16, 32, 32],
        "d4.palm_a":   [144, 16,  32, 32], "d4.palm_b":   [176, 16,  32, 32],
        "d4.palm_c":   [144, 48,  32, 32], "d4.palm_d":   [176, 48,  32, 32],
        "d4.palm_e":   [144, 80,  32, 32], "d4.palm_f":   [176, 80,  32, 32],
        "d4.acacia_g": [440, 192, 64, 64], "d4.acacia_r": [184, 288, 64, 64],
        "d4.obush_0":  [0,   96,  16, 16], "d4.obush_1":  [16,  96,  16, 16],
        "d4.obush_2":  [32,  96,  16, 16], "d4.obush_3":  [48,  96,  16, 16],
        "d4.jar_closed":[208, 112, 16, 16], "d4.jar_water":[224, 128, 16, 16],
        "d4.post_a":   [224, 96,  16, 16], "d4.post_b":   [240, 96,  16, 16],
        "d4.vbr_l":    [0,   208, 16, 16], "d4.vbr_m":    [32,  208, 16, 16], "d4.vbr_r":    [64,  208, 16, 16],
        "d4.vbr_1l":   [0,   208, 8,  16], "d4.vbr_1r":   [72,  208, 8,  16],
        "d4.hbr_tm":   [160, 192, 16, 16], "d4.hbr_mm":   [160, 208, 16, 16], "d4.hbr_bm":   [160, 224, 16, 16],
        "d4.hbr_1t":   [160, 194, 16, 8],  "d4.hbr_1b":   [160, 228, 16, 8],
        "d4.mesa_tl":  [400, 48,  16, 16], "d4.mesa_tm":  [416, 48,  16, 16], "d4.mesa_tr":  [432, 48,  16, 16],
        "d4.mesa_ml":  [400, 64,  16, 16], "d4.mesa_mr":  [432, 64,  16, 16],
        "d4.mesa_sl":  [400, 80,  16, 16], "d4.mesa_sm":  [416, 80,  16, 16], "d4.mesa_sr":  [432, 80,  16, 16],
        "d4.mesa_fl":  [400, 96,  16, 16], "d4.mesa_fm":  [416, 96,  16, 16], "d4.mesa_fr":  [432, 96,  16, 16],
        "d4.mesa_bl":  [400, 112, 16, 16], "d4.mesa_bm":  [416, 112, 16, 16], "d4.mesa_br":  [432, 112, 16, 16],
        "d4.cliff_fl": [464, 16,  16, 16], "d4.cliff_fm": [480, 16,  16, 16], "d4.cliff_fr": [496, 16,  16, 16],
        "d4.cliff_bl": [464, 32,  16, 16], "d4.cliff_bm": [480, 32,  16, 16], "d4.cliff_br": [496, 32,  16, 16],
        "d4.cmouth_t": [416, 16,  16, 16], "d4.cmouth_b": [416, 32,  16, 16],
        "d4.mine_arch":[96,  128, 48, 32],
        "d4.rock_a":   [368, 192, 16, 16], "d4.rock_b":   [352, 192, 16, 16],
        "d4.rock_c":   [384, 192, 16, 16], "d4.rock_d":   [352, 208, 16, 16],
        "d4.rock_e":   [368, 208, 16, 16], "d4.rock_f":   [384, 208, 16, 16],
        "d4.spire_a":  [400, 192, 16, 32], "d4.spire_b":  [416, 192, 16, 32],
        "d4.peb_a":    [288, 192, 16, 16], "d4.peb_b":    [288, 224, 16, 16],
        "d4.pillar_s": [384, 74,  16, 38], "d4.butte_s":  [448, 136, 32, 40],
        "d4.cwall_tl": [400, 304, 16, 16], "d4.cwall_tm": [416, 304, 16, 16], "d4.cwall_tr": [432, 304, 16, 16],
        "d4.cwall_ml": [400, 320, 16, 16], "d4.cwall_mr": [432, 320, 16, 16],
        "d4.cwall_sl": [400, 336, 16, 16], "d4.cwall_sm": [416, 336, 16, 16], "d4.cwall_sr": [432, 336, 16, 16],
        "d4.cwall_fl": [464, 272, 16, 16], "d4.cwall_fm": [480, 272, 16, 16], "d4.cwall_fr": [496, 272, 16, 16],
        "d4.cwall_bl": [464, 288, 16, 16], "d4.cwall_bm": [480, 288, 16, 16], "d4.cwall_br": [496, 288, 16, 16],
        "d4.crock_a":  [112, 288, 16, 16], "d4.crock_b":  [96,  288, 16, 16],
        "d4.crock_c":  [128, 288, 16, 16], "d4.crock_d":  [112, 304, 16, 16],
        "d4.cbutte":   [448, 392, 32, 40]
      },
      fd_desert_ground: {},
      fd_desert_water: {},
      fd_desert_anim: {},
      fdr_ground: {
        "d4.ochre_0":  [16,  144, 16, 16], "d4.ochre_1":  [112, 144, 16, 16],
        "d4.gsand_0":  [208, 144, 16, 16], "d4.gsand_1":  [304, 144, 16, 16]
      },
      fdr_grasslands: {},
      fdr_village: {
        "d4.sign_l":   [128, 64,  16, 16], "d4.sign_r":   [112, 64,  16, 16]
      },
      fdr_caves: {
        "d4.braz_0":   [256, 432, 16, 16], "d4.braz_1":   [272, 432, 16, 16],
        "d4.braz_2":   [288, 432, 16, 16], "d4.braz_3":   [304, 432, 16, 16]
      }
    };
    addFdBlock3x6Quads(d.fd_desert_ground, "d4.dg_", 64, 0);
    addFdrGroundQuads(d.fdr_ground, "d4.po_", 96,  128);
    addFdrGroundQuads(d.fdr_ground, "d4.ps_", 288, 128);
    for (var f = 0; f < 4; f++) {
      var wx = f * 64;
      addFdBlock3x6Quads(d.fd_desert_water, "d4.wo" + f + "_", wx, 96);
      addFdBlock3x6Quads(d.fd_desert_water, "d4.wd" + f + "_", wx, 192);
      var ax1 = 16 + f * 16, ax2 = 96 + f * 16, ax3 = 176 + f * 16;
      d.fd_desert_anim["d4.atumb_"  + f] = [ax2, 0,   16, 16];
      d.fd_desert_anim["d4.aplume_" + f] = [ax2, 48,  16, 32];
      d.fd_desert_anim["d4.abush_r" + f] = [ax1, 112, 16, 16];
      d.fd_desert_anim["d4.abush_g" + f] = [ax2, 112, 16, 16];
      d.fd_desert_anim["d4.atuft_"  + f] = [ax3, 32,  16, 16];
      d.fd_desert_anim["d4.asag_"   + f] = [ax3, 48,  16, 16];
      d.fd_desert_anim["d4.acact_g" + f] = [ax3, 96,  16, 16];
      d.fd_desert_anim["d4.acact_p" + f] = [ax3, 112, 16, 16];
      d.fd_desert_anim["d4.acact_r" + f] = [ax3, 128, 16, 16];
      d.fd_desert_anim["d4.acact_y" + f] = [ax3, 144, 16, 16];
    }
    // Clés architecturales Biome 4 Désert (v72 Étape C — préfixe d4b.*)
    d.fd_desert_houses = d.fd_desert_houses || {};
    Object.assign(d.fd_desert_houses, {"d4b.adobe_rtl":[256,16,16,16], "d4b.adobe_rtm":[272,16,16,16], "d4b.adobe_rtr":[288,16,16,16], "d4b.adobe_ml":[256,32,16,16]});
    Object.assign(d.fd_desert_houses, {"d4b.adobe_mm":[272,32,16,16], "d4b.adobe_mr":[288,32,16,16], "d4b.adobe_cfl":[0,48,16,16], "d4b.adobe_cfm":[16,48,16,16]});
    Object.assign(d.fd_desert_houses, {"d4b.adobe_cfr":[32,48,16,16], "d4b.gable_l":[64,48,16,16], "d4b.gable_m":[80,48,16,16], "d4b.gable_r":[96,48,16,16]});
    Object.assign(d.fd_desert_houses, {"d4b.wall_stl":[0,64,16,16], "d4b.wall_stm":[16,64,16,16], "d4b.wall_str":[32,64,16,16], "d4b.brick_tl":[0,96,16,16]});
    Object.assign(d.fd_desert_houses, {"d4b.brick_tm":[16,96,16,16], "d4b.brick_tr":[32,96,16,16], "d4b.brick_bl":[0,112,16,16], "d4b.brick_bm":[16,112,16,16]});
    Object.assign(d.fd_desert_houses, {"d4b.brick_br":[32,112,16,16], "d4b.roof_pool_tl":[160,160,16,16], "d4b.roof_pool_tr":[176,160,16,16], "d4b.roof_pool_bl":[160,176,16,16]});
    Object.assign(d.fd_desert_houses, {"d4b.roof_pool_br":[176,176,16,16], "d4b.roof_well_tl":[128,160,16,16], "d4b.roof_well_tr":[144,160,16,16], "d4b.roof_well_bl":[128,176,16,16]});
    Object.assign(d.fd_desert_houses, {"d4b.roof_well_br":[144,176,16,16], "d4b.roof_pool_sm":[144,192,16,16], "d4b.win_arch":[130,131,12,10], "d4b.win_wide":[162,131,12,10]});
    Object.assign(d.fd_desert_houses, {"d4b.win_mouch_a":[130,147,12,10], "d4b.win_mouch_b":[162,147,12,10], "d4b.win_mouch_c":[194,148,12,8], "d4b.hdoor_l":[139,216,13,24]});
    Object.assign(d.fd_desert_houses, {"d4b.hdoor_r":[152,216,13,24], "d4b.hdoor_single":[139,217,26,23], "d4b.stall_jars":[193,169,30,23], "d4b.stall_wide_l":[226,171,14,21]});
    Object.assign(d.fd_desert_houses, {"d4b.stall_wide_r":[240,171,14,21], "d4b.awning_top":[226,171,28,14], "d4b.awning_sm_a":[193,192,14,16], "d4b.awning_sm_b":[225,194,14,14]});
    Object.assign(d.fd_desert_houses, {"d4b.sack_grain":[192,192,16,16], "d4b.sack_spice":[208,192,16,16], "d4b.pot_spice_a":[224,192,16,16], "d4b.pot_spice_b":[240,192,16,16]});
    Object.assign(d.fd_desert_houses, {"d4b.steps_adobe":[128,32,16,16], "d4b.barrel_stack":[192,168,32,24], "d4b.crate_stack":[224,168,32,24], "d4b.trunk_sm":[224,208,16,16], "d4b.trunk_lg":[224,224,16,16]});
    d.fdr_dungeon = d.fdr_dungeon || {};
    Object.assign(d.fdr_dungeon, {"d4b.twall_top_a":[256,64,16,16], "d4b.twall_top_b":[272,64,16,16], "d4b.twall_top_c":[288,64,16,16], "d4b.twall_frz_a":[256,80,16,16]});
    Object.assign(d.fdr_dungeon, {"d4b.twall_frz_b":[272,80,16,16], "d4b.twall_frz_c":[272,96,16,16], "d4b.twall_clean":[288,80,16,16], "d4b.tpylon_tl":[256,64,16,16]});
    Object.assign(d.fdr_dungeon, {"d4b.tpylon_tr":[288,64,16,16], "d4b.tpylon_bl":[256,80,16,16], "d4b.tpylon_br":[288,80,16,16], "d4b.tdais_a":[336,0,16,16]});
    Object.assign(d.fdr_dungeon, {"d4b.col_full":[288,160,16,32], "d4b.stele_tall":[288,192,16,32], "d4b.tfloor_orn_a":[336,16,16,16], "d4b.tfloor_orn_b":[352,16,16,16]});
    Object.assign(d.fdr_dungeon, {"d4b.tfloor_0":[336,0,16,16], "d4b.tfloor_1":[352,0,16,16], "d4b.tfloor_2":[368,0,16,16], "d4b.tfloor_3":[384,0,16,16]});
    Object.assign(d.fdr_dungeon, {"d4b.tfloor_4":[384,432,16,16], "d4b.tfloor_worn":[336,16,16,16], "d4b.ped_gold":[256,400,16,16], "d4b.ped_lapis":[272,400,16,16]});
    Object.assign(d.fdr_dungeon, {"d4b.ped_ruby":[288,400,16,16], "d4b.ped_emerald":[304,400,16,16], "d4b.col_gold":[256,416,16,24], "d4b.col_lapis":[272,416,16,24]});
    Object.assign(d.fdr_dungeon, {"d4b.col_solar":[288,416,16,24], "d4b.ruin_stump_a":[272,168,16,24], "d4b.ruin_stump_b":[256,176,16,16], "d4b.tbraz_0":[256,448,16,30]});
    Object.assign(d.fdr_dungeon, {"d4b.tbraz_1":[272,448,16,30], "d4b.tbraz_2":[288,448,16,30], "d4b.tbraz_3":[304,448,16,30], "d4b.crest_solar":[304,198,16,20]});
    Object.assign(d.fdr_dungeon, {"d4b.crest_gold":[384,198,16,20], "d4b.font_gold":[320,198,16,20], "d4b.solar_altar":[128,457,32,23], "d4b.solar_dais":[128,483,32,26]});
    d.fdr_caves = d.fdr_caves || {};
    Object.assign(d.fdr_caves, {"d4b.carch_tl":[0,224,24,16], "d4b.carch_tr":[24,224,24,16], "d4b.carch_bl":[0,240,24,16], "d4b.carch_br":[24,240,24,16]});
    Object.assign(d.fdr_caves, {"d4b.carch_open_l":[0,96,24,16], "d4b.carch_open_r":[24,96,24,16], "d4b.amber_col_a":[384,416,16,16], "d4b.amber_col_b":[400,416,16,16]});
    Object.assign(d.fdr_caves, {"d4b.amber_crys_a":[384,480,16,32], "d4b.amber_crys_b":[400,480,16,32], "d4b.cave_rock_a":[160,16,16,16], "d4b.cave_rock_b":[176,16,16,16]});
    Object.assign(d.fdr_caves, {"d4b.tstep_l":[16,176,16,16], "d4b.tstep_r":[32,176,16,16], "d4b.stal_a":[160,48,16,32], "d4b.stal_b":[176,48,16,32]});
    Object.assign(d.fdr_caves, {"d4b.cave_rim":[80,432,16,16], "d4b.cbraz_0":[256,464,16,15], "d4b.cbraz_1":[272,464,16,15], "d4b.cbraz_2":[288,464,16,15]});
    Object.assign(d.fdr_caves, {"d4b.cbraz_3":[304,464,16,15]});
    d.fdr_interior = d.fdr_interior || {};
    Object.assign(d.fdr_interior, {"d4b.rug_tl":[0,192,16,16], "d4b.rug_tm":[16,192,16,16], "d4b.rug_tr":[32,192,16,16], "d4b.rug_ml":[0,208,16,16]});
    Object.assign(d.fdr_interior, {"d4b.rug_mm":[16,208,16,16], "d4b.rug_mr":[32,208,16,16], "d4b.rug_bl":[0,224,16,16], "d4b.rug_bm":[16,224,16,16]});
    Object.assign(d.fdr_interior, {"d4b.rug_br":[32,224,16,16], "d4b.rug_med_tl":[48,192,16,16], "d4b.rug_med_tr":[64,192,16,16], "d4b.rug_med_bl":[48,208,16,16]});
    Object.assign(d.fdr_interior, {"d4b.rug_med_br":[64,208,16,16], "d4b.rug_run_l":[0,240,16,16], "d4b.rug_run_m":[16,240,16,16], "d4b.rug_run_r":[32,240,16,16]});
    Object.assign(d.fdr_interior, {"d4b.tbl_wood_l":[352,70,16,22], "d4b.tbl_wood_r":[368,70,16,22], "d4b.tbl_sand_l":[352,70,16,22], "d4b.tbl_sand_r":[368,70,16,22]});
    Object.assign(d.fdr_interior, {"d4b.cloth_top":[384,192,32,10], "d4b.map_dunes":[320,134,16,14], "d4b.map_oasis":[336,134,16,14], "d4b.map_region":[320,134,16,14]});
    Object.assign(d.fdr_interior, {"d4b.bed_turq_l":[400,156,16,28], "d4b.bed_turq_r":[416,156,16,28], "d4b.bed_gold_l":[448,156,16,28], "d4b.bed_gold_r":[464,156,16,28]});
    Object.assign(d.fdr_interior, {"d4b.shelf_spice":[448,70,16,22], "d4b.shelf_jars":[464,70,16,22], "d4b.bookcase_a":[272,96,16,30], "d4b.bookcase_b":[288,96,16,30]});
    Object.assign(d.fdr_interior, {"d4b.cupboard_w":[352,96,16,30], "d4b.pot_plant_a":[256,132,16,20], "d4b.pot_plant_b":[256,156,16,28], "d4b.amph_gold":[274,458,13,12], "d4b.amph_tall":[418,480,12,16], "d4b.crate_cloth":[368,483,16,10]});
    Object.assign(d.fdr_interior, {"d4b.ifrm_tl":[0,112,16,16], "d4b.ifrm_t":[16,112,16,16], "d4b.ifrm_tr":[32,112,16,16], "d4b.ifrm_l":[0,128,16,16], "d4b.ifrm_r":[32,128,16,16], "d4b.ifrm_bl":[0,144,16,16], "d4b.ifrm_b":[16,144,16,16], "d4b.ifrm_br":[32,144,16,16]});
    return d;
  }
  var DESERT_COORDS = buildDesertFdrCoords();
  function registerDesertCoords() {
    var a = atlas(), count = 0;
    if (!a || typeof a.defineTile !== "function") return 0;
    Object.keys(DESERT_COORDS).forEach(function (sheetId) {
      var defs = DESERT_COORDS[sheetId];
      Object.keys(defs).forEach(function (key) {
        var c = defs[key];
        if (a.defineTile(key, sheetId, c[0], c[1], c[2], c[3])) count++;
      });
    });
    return count;
  }
  var pendingFdr = Object.create(null);
  function loadFdrSheet(sheetId) {
    var s = FDR_SHEETS[sheetId], a = atlas();
    if (!s || !a) return Promise.resolve({ ok: false, sheetId: sheetId, image: null });
    if (!pendingFdr[sheetId]) pendingFdr[sheetId] = a.loadSheet(sheetId, s.url);
    return pendingFdr[sheetId];
  }
  function loadFdrAll() { return Promise.all(Object.keys(FDR_SHEETS).map(loadFdrSheet)); }

  var MAPPED = registerAllCoords();
  var DESERT_MAPPED = registerDesertCoords();

  global.TileAtlas = Object.freeze({
    TILE: 16,
    VERSION: "V8.0-v72-d4b",
    DESERT_COORDS: DESERT_COORDS,
    DESERT_MAPPED: DESERT_MAPPED,
    registerDesertCoords: registerDesertCoords,
    SHEETS: SHEETS,
    FDR_SHEETS: FDR_SHEETS,
    KEYS: KEYS,
    BIOMES: BIOMES,
    PALETTES: PALETTES,
    CHAR_IDS: CHAR_IDS,
    CHAR_META: CHAR_META,
    MAPPED: MAPPED,
    map: map,
    loadSheet: loadSheet,
    loadFdrSheet: loadFdrSheet,
    loadFdrAll: loadFdrAll,
    load: load,
    has: has,
    getCharKey: getCharKey,
    getPalette: getPalette,
    registerRemap: registerRemap
  });

  load();
})(typeof window !== "undefined" ? window : this);
