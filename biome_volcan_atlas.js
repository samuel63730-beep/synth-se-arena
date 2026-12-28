/**
 * biome_volcan_atlas.js — Atlas dédié Biome 5 Volcan Cendré (v74a — B1 : PNG & Atlas seul)
 * 4 planches PNG-8 propres (0 pixel #ee1c24) dans assets/tiles/fdr/ :
 *   fd_mountains (512x592), fd_mountains_anim (256x144), fd_dungeon_lava (512x256), fd_lava_anim (240x368)
 * + réutilisation : fdr_caves, fdr_overworld, fdr_blacksmith, fdr_interior.
 * Enregistre toutes les clés v5.* dans MapEngine.SpriteAtlas sans gonfler tile_atlas.js.
 */
(function (global) {
  "use strict";

  function atlas() {
    var me = global.MapEngine && global.MapEngine.SpriteAtlas;
    return me || global.SpriteAtlas || null;
  }

  var SHEETS = Object.freeze({
    fd_mountains:      { url: "assets/tiles/fdr/fd_mountains.png",      tile: 16, cols: 32, rows: 37 },
    fd_mountains_anim: { url: "assets/tiles/fdr/fd_mountains_anim.png", tile: 16, cols: 16, rows: 9  },
    fd_dungeon_lava:   { url: "assets/tiles/fdr/fd_dungeon_lava.png",   tile: 16, cols: 32, rows: 16 },
    fd_lava_anim:      { url: "assets/tiles/fdr/fd_lava_anim.png",      tile: 16, cols: 15, rows: 23 }
  });

  var SHARED_SHEETS = Object.freeze(["fdr_caves", "fdr_overworld", "fdr_blacksmith", "fdr_interior"]);
  var POS9 = ["tl", "t", "tr", "l", "c", "r", "bl", "b", "br"];

  function addGrid(dst, tbl) {
    Object.keys(tbl).forEach(function (k) {
      var v = tbl[k];
      dst["v5." + k] = [v[0] * 16, v[1] * 16, 16, 16];
    });
  }

  function addPx(dst, tbl) {
    Object.keys(tbl).forEach(function (k) { dst["v5." + k] = tbl[k]; });
  }

  function add3x3Frames(dst, prefix, y0, frames, skipCenter) {
    for (var f = 0; f < frames; f++) {
      var x0 = f * 64;
      for (var i = 0; i < 9; i++) {
        if (skipCenter && i === 4) continue;
        dst["v5." + prefix + "_" + POS9[i] + "_" + f] = [x0 + (i % 3) * 16, y0 + Math.floor(i / 3) * 16, 16, 16];
      }
    }
  }

  function buildVolcanCoords() {
    var d = {
      fd_lava_anim: {}, fd_dungeon_lava: {}, fd_mountains_anim: {}, fd_mountains: {},
      fdr_caves: {}, fdr_overworld: {}, fdr_blacksmith: {}, fdr_interior: {}
    };

    // 1. fd_lava_anim (240x368) : 3 bandes x 4 frames (lave vive, magma, lave basaltique)
    var la = d.fd_lava_anim;
    add3x3Frames(la, "lava",  0,   4, false);
    add3x3Frames(la, "magma", 128, 4, false);
    add3x3Frames(la, "blava", 256, 4, false);
    for (var f = 0; f < 4; f++) {
      var fx = f * 64;
      la["v5.lava_cap_l_" + f]   = [fx,      48,  16, 16];
      la["v5.lava_flow_" + f]    = [fx + 16, 48,  16, 16];
      la["v5.lava_cap_r_" + f]   = [fx + 32, 48,  16, 16];
      la["v5.lava_fill_a_" + f]  = [fx,      64,  16, 16];
      la["v5.lava_fill_b_" + f]  = [fx + 16, 64,  16, 16];
      la["v5.lava_fill_c_" + f]  = [fx + 32, 64,  16, 16];
      la["v5.lava_ic_l_" + f]    = [fx,      96,  16, 16];
      la["v5.lava_ic_r_" + f]    = [fx + 32, 96,  16, 16];
      la["v5.magma_deep_a_" + f] = [fx,      176, 16, 16];
      la["v5.magma_deep_b_" + f] = [fx + 16, 176, 16, 16];
      la["v5.magma_deep_c_" + f] = [fx + 32, 176, 16, 16];
      la["v5.magma_crest_" + f]  = [fx + 16, 192, 16, 16];
      la["v5.magma_ic_l_" + f]   = [fx,      224, 16, 16];
      la["v5.magma_ic_r_" + f]   = [fx + 32, 224, 16, 16];
      la["v5.blava_rim_l_" + f]  = [fx,      304, 16, 16];
      la["v5.blava_rim_c_" + f]  = [fx + 16, 304, 16, 16];
      la["v5.blava_rim_r_" + f]  = [fx + 32, 304, 16, 16];
      la["v5.blava_fill_a_" + f] = [fx,      320, 16, 16];
      la["v5.blava_fill_b_" + f] = [fx + 16, 320, 16, 16];
      la["v5.blava_fill_c_" + f] = [fx + 32, 320, 16, 16];
      la["v5.blava_ic_l_" + f]   = [fx,      352, 16, 16];
      la["v5.blava_ic_r_" + f]   = [fx + 32, 352, 16, 16];
    }

    // 2. fd_dungeon_lava (512x256) : douves, bassins encaissés & chutes de lave (4 frames)
    var dl = d.fd_dungeon_lava;
    add3x3Frames(dl, "dlava_rim", 16,  4, true);
    add3x3Frames(dl, "dlava",     64,  4, false);
    add3x3Frames(dl, "plava_rim", 144, 4, true);
    for (var df = 0; df < 4; df++) {
      var dx = df * 64;
      dl["v5.dlava_ic_l_" + df]   = [dx,      112, 16, 16];
      dl["v5.dlava_ic_r_" + df]   = [dx + 32, 112, 16, 16];
      dl["v5.lavafall_top_" + df] = [dx + 16, 192, 16, 16];
      dl["v5.lavafall_l_" + df]   = [dx,      208, 16, 16];
      dl["v5.lavafall_mid_" + df] = [dx + 16, 208, 16, 16];
      dl["v5.lavafall_r_" + df]   = [dx + 32, 208, 16, 16];
      dl["v5.lavafall_bot_" + df] = [dx + 16, 224, 16, 16];
      dl["v5.plava_ic_l_" + df]   = [dx,      240, 16, 16];
      dl["v5.plava_ic_r_" + df]   = [dx + 32, 240, 16, 16];
    }

    // 3. fd_mountains_anim (256x144, 0 #ee1c24) : 3 frames (x = 16, 96, 176)
    var ma = d.fd_mountains_anim;
    var animRows = [
      ["vent_lip",16],["cascade_t",32],["cascade_b",48],
      ["ridge_rim",64],["fumarole_t",80],["fumarole_m",96],["fumarole_b",112]
    ];
    for (var af = 0; af < 3; af++) {
      var ax = 16 + af * 80;
      for (var ar = 0; ar < animRows.length; ar++) {
        var rn = animRows[ar][0], ry = animRows[ar][1];
        ma["v5." + rn + "_a_" + af] = [ax,      ry, 16, 16];
        ma["v5." + rn + "_b_" + af] = [ax + 16, ry, 16, 16];
        ma["v5." + rn + "_c_" + af] = [ax + 32, ry, 16, 16];
        ma["v5." + rn + "_d_" + af] = [ax + 48, ry, 16, 16];
      }
    }

    // 4. fd_mountains (512x592) : basalte, cendres, falaises, porches, ponts, fissures
    addGrid(d.fd_mountains, {
      "basalt_tl":[17,24],"basalt_t0":[18,24],"basalt_t1":[19,24],"basalt_fill_0":[18,25],"basalt_fill_1":[19,25],
      "basalt_fill_2":[20,25],"basalt_fill_3":[21,25],"basalt_l":[17,25],"basalt_bl":[17,27],"basalt_b0":[18,27],
      "basalt_b1":[19,27],"basalt_face_l":[17,28],"basalt_face_0":[18,28],"basalt_face_1":[19,28],"basalt_face_2":[20,28],
      "cliff_top_0":[19,16],"cliff_top_1":[20,16],"cliff_top_r":[22,16],"cliff_mid_l":[17,18],"cliff_mid_0":[20,18],
      "cliff_mid_1":[21,18],"cliff_mid_r":[22,18],"cliff_wall_0":[18,21],"cliff_wall_1":[20,21],"cliff_wall_2":[22,21],
      "cliff_wall_3":[24,21],"cliff_base_0":[18,23],"cliff_base_1":[20,23],"cliff_base_2":[22,23],"cliff_base_3":[24,23],
      "wall_top_0":[23,24],"wall_top_1":[24,24],"wall_top_2":[25,24],"wall_rim_0":[23,27],"wall_rim_1":[26,27],
      "wall_rim_2":[28,27],"wall_face_0":[26,28],"wall_face_1":[27,28],"wall_face_2":[28,28],"wall_face_3":[29,28],
      "wall_low_0":[26,30],"wall_low_1":[27,30],"wall_low_2":[28,30],"wall_foot_0":[26,31],"wall_foot_1":[27,31],
      "wall_foot_2":[28,31],"wall_foot_3":[29,31],"tube_arch_l":[17,29],"tube_arch_c":[18,29],"tube_arch_r":[19,29],
      "tube_open_l":[17,30],"tube_open_c":[18,30],"tube_open_r":[19,30],"ash_tl":[17,8],"ash_t":[18,8],
      "ash_fill_0":[18,9],"ash_fill_1":[19,9],"ash_fill_2":[20,9],"ash_fill_3":[21,9],"ash_rim_l":[17,10],
      "ash_rim_c":[18,10],"ash_wall_0":[18,11],"ash_wall_1":[19,11],"ash_wall_2":[20,11],"scoria_0":[0,4],
      "scoria_1":[1,4],"scoria_2":[8,4],"scoria_3":[10,4],"path_cinder_0":[0,12],"path_cinder_1":[1,12],
      "path_cinder_2":[2,12],"path_ochre_0":[8,9],"path_ochre_1":[9,9],"path_ochre_2":[10,9],"path_ochre_3":[11,9],
      "slope_warm_0":[17,5],"slope_warm_1":[18,5],"slope_warm_2":[19,5],"slope_warm_3":[20,5],"obsid_0":[3,16],
      "obsid_1":[4,16],"obsid_2":[5,16],"obsid_wall_0":[3,21],"obsid_wall_1":[4,21],"obsid_wall_2":[5,21],
      "bridge_h_l":[7,24],"bridge_h_c":[8,24],"bridge_h_r":[9,24],"bridge_deck_0":[7,25],"bridge_deck_1":[8,25],
      "bridge_deck_2":[9,25],"bridge_v_t":[10,27],"bridge_v_m":[10,28],"bridge_v_b":[10,29],"ramp_0":[7,27],
      "ramp_1":[8,27],"ramp_2":[9,27],"scaffold_0":[10,30],"scaffold_1":[11,30],"scaffold_2":[12,30],
      "plank_a":[7,33],"plank_b":[8,33],"plank_c":[9,33],"rock_prop_0":[7,34],"rock_prop_1":[8,34],
      "rock_prop_2":[10,34],"rock_prop_3":[12,34],"ember_vent_a":[19,33],"ember_vent_b":[20,33],"ember_vent_c":[21,33],
      "ember_vent_d":[22,33],"magma_crack_a":[19,34],"magma_crack_b":[20,34],"magma_crack_c":[21,34],"magma_crack_d":[22,34]
    });
    addPx(d.fd_mountains, {
      "tube_mouth_a":[272,464,48,32],"tube_mouth_b":[320,464,48,32],"tube_mouth_c":[368,464,48,32],"ash_cave_a":[272,208,48,32],
      "ash_cave_b":[320,208,48,32],"obsid_cave":[0,464,48,32],"rock_large_a":[224,544,32,32],"magma_crater":[304,528,48,48]
    });

    // 5. Réutilisation fdr_caves (Boyau Z2, rochers, cristaux d'obsidienne, brasiers)
    addPx(d.fdr_caves, {
      "cave_arch_tl":[0,0,24,16],"cave_arch_tr":[24,0,24,16],"cave_arch_bl":[0,16,24,16],"cave_arch_br":[24,16,24,16],
      "cave_open_l":[0,96,24,16],"cave_open_r":[24,96,24,16],"cave_pillar_a":[384,416,16,16],"cave_pillar_b":[400,416,16,16],
      "obsidian_crys_a":[384,484,16,28],"obsidian_crys_b":[400,484,16,28],"basalt_rock_a":[384,65,16,13],"basalt_rock_b":[400,66,16,12],
      "cave_rim":[384,112,16,16],"brazier_0":[256,464,16,15],"brazier_1":[272,464,16,15],"brazier_2":[288,464,16,15],
      "brazier_3":[304,464,16,15]
    });
    addGrid(d.fdr_caves, {
      "cave_floor_0":[23,11],"cave_floor_1":[18,12],"cave_floor_2":[22,12],"cave_floor_3":[23,12],
      "cave_wall_0":[3,0],"cave_wall_1":[4,0],"cave_wall_2":[5,0],"cave_wall_3":[1,1]
    });

    // 6. Réutilisation fdr_overworld (accents rocheux / braises volcaniques)
    addGrid(d.fdr_overworld, {
      "ow_rock_0":[10,1],"ow_rock_1":[11,1],"ow_rock_2":[22,1],"ow_rock_3":[24,1],"ow_rock_4":[10,2],
      "ow_rock_5":[22,2],"ow_ground_0":[0,0],"ow_ground_1":[1,0],"ow_ground_2":[2,0],"ow_ground_3":[3,0],
      "ow_ember_0":[16,0],"ow_ember_1":[17,0],"ow_ember_2":[19,0],"ow_ember_3":[20,0]
    });

    // 7. Réutilisation fdr_blacksmith (Forge Z1 extérieur & Z8 atelier)
    addGrid(d.fdr_blacksmith, {
      "forge_hearth_0":[7,0],"forge_hearth_1":[8,0],"forge_hearth_2":[9,0],"forge_hearth_3":[10,0],"forge_hearth_4":[11,0],
      "forge_hearth_5":[12,0],"forge_quench_0":[22,1],"forge_quench_1":[23,1],"forge_iron_0":[17,0],"forge_iron_1":[19,0],
      "forge_iron_2":[21,0],"forge_iron_3":[16,1],"forge_iron_4":[17,1],"forge_iron_5":[18,1],"forge_stone_0":[16,0],
      "forge_stone_1":[18,0],"forge_stone_2":[20,0],"forge_stone_3":[30,1],"forge_stone_4":[16,2],"forge_stone_5":[17,2],
      "forge_wood_0":[25,0],"forge_wood_1":[28,0],"forge_wood_2":[29,0],"forge_wood_3":[31,0],"forge_wood_4":[7,1],
      "forge_wood_5":[8,1]
    });

    // 8. Réutilisation fdr_interior (Refuge Z8 : tapis, tables, cartes, couchettes, étagères)
    addPx(d.fdr_interior, {
      "int_rug_tl":[0,192,16,16],"int_rug_tm":[16,192,16,16],"int_rug_tr":[32,192,16,16],"int_rug_ml":[0,208,16,16],
      "int_rug_mm":[16,208,16,16],"int_rug_mr":[32,208,16,16],"int_rug_bl":[0,224,16,16],"int_rug_bm":[16,224,16,16],
      "int_rug_br":[32,224,16,16],"int_table_l":[384,200,16,16],"int_table_r":[400,200,16,16],"int_map_a":[320,138,16,12],
      "int_map_b":[352,138,16,12],"int_map_c":[368,138,16,12],"int_bunk_l":[386,160,14,24],"int_bunk_r":[400,160,14,24],
      "int_bunk_alt_l":[448,160,14,24],"int_bunk_alt_r":[462,160,14,24],"int_shelf_a":[384,96,16,24],"int_shelf_b":[400,96,16,24],
      "int_crate":[368,483,16,10],"int_pot_a":[274,458,13,12],"int_pot_b":[418,480,12,16]
    });

    return d;
  }

  var COORDS = buildVolcanCoords();
  var KEYS = Object.freeze(
    Object.keys(COORDS).reduce(function (acc, sid) {
      return acc.concat(Object.keys(COORDS[sid]));
    }, [])
  );

  // Déclaration des 4 feuilles dans TileAtlas.FDR_SHEETS si extensible (sans modifier tile_atlas.js)
  if (global.TileAtlas && global.TileAtlas.FDR_SHEETS && !Object.isFrozen(global.TileAtlas.FDR_SHEETS)) {
    Object.keys(SHEETS).forEach(function (sid) {
      if (!global.TileAtlas.FDR_SHEETS[sid]) global.TileAtlas.FDR_SHEETS[sid] = SHEETS[sid];
    });
  }

  function register() {
    var a = atlas(), count = 0;
    if (!a || typeof a.defineTile !== "function") return 0;
    Object.keys(COORDS).forEach(function (sheetId) {
      var defs = COORDS[sheetId];
      Object.keys(defs).forEach(function (key) {
        var c = defs[key];
        if (a.defineTile(key, sheetId, c[0], c[1], c[2], c[3])) count++;
      });
    });
    return count;
  }

  var pending = Object.create(null);

  function loadSheet(sheetId) {
    var a = atlas();
    if (!a) return Promise.resolve({ ok: false, sheetId: sheetId, image: null });
    if (SHEETS[sheetId]) {
      if (!pending[sheetId]) pending[sheetId] = a.loadSheet(sheetId, SHEETS[sheetId].url);
      return pending[sheetId];
    }
    if (SHARED_SHEETS.indexOf(sheetId) >= 0) {
      if (global.TileAtlas && typeof global.TileAtlas.loadFdrSheet === "function") {
        return global.TileAtlas.loadFdrSheet(sheetId);
      }
      if (!pending[sheetId]) pending[sheetId] = a.loadSheet(sheetId, "assets/tiles/fdr/" + sheetId + ".png");
      return pending[sheetId];
    }
    return Promise.resolve({ ok: false, sheetId: sheetId, image: null });
  }

  function loadAll() {
    return Promise.all(Object.keys(SHEETS).concat(SHARED_SHEETS).map(loadSheet));
  }

  function isReady() {
    var a = atlas();
    if (!a || typeof a.hasSheet !== "function") return false;
    var ids = Object.keys(SHEETS).concat(SHARED_SHEETS);
    for (var i = 0; i < ids.length; i++) {
      if (!a.hasSheet(ids[i])) return false;
    }
    return true;
  }

  function has(key) {
    var a = atlas();
    if (a && typeof a.hasTile === "function") return a.hasTile(key);
    return KEYS.indexOf(key) >= 0;
  }

  var MAPPED = register();
  loadAll();

  var api = Object.freeze({
    VERSION: "V8.0-v74a",
    TILE: 16,
    SHEETS: SHEETS,
    SHARED_SHEETS: SHARED_SHEETS,
    COORDS: COORDS,
    KEYS: KEYS,
    MAPPED: MAPPED,
    register: register,
    loadSheet: loadSheet,
    loadAll: loadAll,
    isReady: isReady,
    has: has
  });

  global.VolcanAtlas = api;
  global._WE = global._WE || {};
  global._WE.VOLCAN_ATLAS = api;
})(typeof window !== "undefined" ? window : this);
