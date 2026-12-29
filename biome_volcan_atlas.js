/**
 * biome_volcan_atlas.js — Atlas dédié Biome 5 Volcan Cendré (v75aq — Refonte Phase 1)
 * Coordonnées 100 % pixel-vérifiées sur 4 PNG-8 dédiés + 4 planches partagées :
 *   Dédiées : fd_mountains (512x592), fd_mountains_anim (256x144), fd_dungeon_lava (512x256), fd_lava_anim (240x368)
 *   Partagées : fdr_caves, fdr_blacksmith, fdr_dungeon, fdr_interior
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
    fd_lava_anim:      { url: "assets/tiles/fdr/fd_lava_anim.png",      tile: 16, cols: 15, rows: 23 },
    fd_castle:         { url: "assets/tiles/fdr/fd_castle.png",         tile: 16, cols: 32, rows: 16 }
  });

  var SHARED_SHEETS = Object.freeze(["fdr_caves", "fdr_blacksmith", "fdr_dungeon", "fdr_interior", "fdr_castle"]);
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

  function addCliffBlock(dst, prefix, c0, r0) {
    var names = [
      ["tl", "t0", "t1", "tr"],
      ["ml", "m0", "m1", "mr"],
      ["ll", "l0", "l1", "lr"],
      ["fl", "f0", "f1", "fr"],
      ["bl", "b0", "b1", "br"]
    ];
    for (var dr = 0; dr < 5; dr++) {
      for (var dc = 0; dc < 4; dc++) {
        dst["v5." + prefix + "_" + names[dr][dc]] = [(c0 + dc) * 16, (r0 + dr) * 16, 16, 16];
      }
    }
    var caps = [["ctl", "ctm", "ctr"], ["cml", "cmm", "cmr"]];
    for (var cr = 0; cr < 2; cr++) {
      for (var cc = 0; cc < 3; cc++) {
        dst["v5." + prefix + "_" + caps[cr][cc]] = [(c0 + cc) * 16, (r0 - 3 + cr) * 16, 16, 16];
      }
    }
    var diag = [
      ["dtl", "dtc", "dtr"],
      ["dll", "dlc", "dlr"],
      ["dfl", "dfc", "dfr"],
      ["dbl", "dbc", "dbr"]
    ];
    for (var yr = 0; yr < 4; yr++) {
      for (var xr = 0; xr < 3; xr++) {
        dst["v5." + prefix + "_" + diag[yr][xr]] = [(c0 - 3 + xr) * 16, (r0 - 3 + yr) * 16, 16, 16];
      }
    }
    var ic = [["ic_tl", "ic_tr"], ["ic_ml", "ic_mr"], ["ic_ll", "ic_lr"], ["ic_fl", "ic_fr"]];
    for (var ir = 0; ir < 4; ir++) {
      for (var icx = 0; icx < 2; icx++) {
        dst["v5." + prefix + "_" + ic[ir][icx]] = [(c0 + 4 + icx) * 16, (r0 + ir) * 16, 16, 16];
      }
    }
  }

  function addPool3x3(dst, prefix, by, frames) {
    for (var f = 0; f < frames; f++) {
      var fx = f * 4;
      for (var i = 0; i < 9; i++) {
        var dc = i % 3;
        var dr = Math.floor(i / 3);
        dst["v5." + prefix + "_" + POS9[i] + "_" + f] = [(fx + dc) * 16, (by + dr) * 16, 16, 16];
      }
    }
  }

  function buildVolcanCoords() {
    var d = {
      fd_lava_anim: {}, fd_dungeon_lava: {}, fd_mountains_anim: {}, fd_mountains: {}, fd_castle: {},
      fdr_caves: {}, fdr_blacksmith: {}, fdr_dungeon: {}, fdr_interior: {}, fdr_castle: {}
    };

    // 1. fd_lava_anim (240x368) : UNIQUEMENT les bassins pleins 3x3 (rangées by+3..by+5) — 0 trou, 0 chiffre blanc
    addPool3x3(d.fd_lava_anim, "lava",  3,  4);
    addPool3x3(d.fd_lava_anim, "magma", 11, 4);
    addPool3x3(d.fd_lava_anim, "blava", 19, 4);

    // 2. fd_dungeon_lava (512x256) : moitié gauche orange (cols 0..15), bassin plein 3x3 (rangées 4..6) — 0 acide vert
    addPool3x3(d.fd_dungeon_lava, "dlava", 4, 4);

    // 3. fd_mountains_anim (256x144) : 4 frames horizontales, UNIQUEMENT thèmes chauds/sombres (0 eau bleue !)
    var ma = d.fd_mountains_anim;
    for (var f = 0; f < 4; f++) {
      ma["v5.lavapot_dark_" + f]  = [(11 + f) * 16, 1 * 16, 16, 16];
      ma["v5.lavapot_ash_" + f]   = [(6 + f) * 16,  1 * 16, 16, 16];
      ma["v5.cone_ash_" + f]      = [(1 + f) * 16,  4 * 16, 16, 16];
      ma["v5.dcone_ash_" + f]     = [(6 + f) * 16,  4 * 16, 16, 16];
      ma["v5.vent_ash_" + f]      = [(11 + f) * 16, 4 * 16, 16, 16];
      ma["v5.cone_dark_" + f]     = [(1 + f) * 16,  5 * 16, 16, 16];
      ma["v5.dcone_dark_" + f]    = [(6 + f) * 16,  5 * 16, 16, 16];
      ma["v5.vent_dark_" + f]     = [(11 + f) * 16, 5 * 16, 16, 16];
      ma["v5.pedestal_ash_" + f]  = [(6 + f) * 16,  7 * 16, 16, 16];
      ma["v5.pedestal_fire_" + f] = [(11 + f) * 16, 7 * 16, 16, 16];
    }

    // 4. fd_mountains (512x592) : sols 100 % opaques, 3 falaises 4x5, vrais ponts/escaliers, rochers & grottes sombres
    var dm = d.fd_mountains;
    addGrid(dm, {
      "warm_soil_0":[4,0],"warm_soil_1":[5,0],"warm_soil_2":[6,0],
      "ochre_mesa_0":[11,28],"ochre_mesa_1":[12,28],"ochre_mesa_2":[11,29],"ochre_mesa_3":[12,29],
      "ash_rose_0":[7,0],"ash_rose_1":[8,0],"ash_rose_2":[9,0],
      "dark_soil_0":[3,1],"dark_soil_1":[4,1],"dark_soil_2":[5,1],
      "ash_plat_0":[17,9],"ash_plat_1":[18,9],"ash_plat_2":[19,9],
      "basalt_0":[17,25],"basalt_1":[18,25],"basalt_2":[19,25],"basalt_3":[18,26],
      "basalt_top_0":[27,28],"basalt_top_1":[28,28],"basalt_top_2":[27,29],"basalt_top_3":[28,29],
      "pebble_0":[18,17],"pebble_1":[17,16],"pebble_2":[18,16],"pebble_3":[16,17],"pebble_4":[17,17],"pebble_5":[16,18],"pebble_6":[17,18],
      "crust_slab_0":[23,18],"crust_slab_1":[24,18],"crust_slab_2":[25,18],"crust_cobble":[23,16],
      "pebble_ash_0":[17,1],"pebble_ash_1":[18,1],"pebble_ash_2":[16,2],"pebble_ash_3":[17,2],
      "rock_0":[19,16],"rock_1":[20,16],"rock_2":[21,16],"rock_3":[22,16],"rock_4":[19,17],"rock_5":[20,17],
      "rock_ash_0":[19,0],"rock_ash_1":[20,0],"rock_ash_2":[21,0],"rock_ash_3":[22,0],"rock_ash_4":[19,1],"rock_ash_5":[20,1],
      "wood_stair_tl":[13,34],"wood_stair_t":[14,34],"wood_stair_tr":[15,34],
      "wood_stair_l":[13,35],"wood_stair_c":[14,35],"wood_stair_r":[15,35],
      "wood_stair_bl":[13,36],"wood_stair_b":[14,36],"wood_stair_br":[15,36],
      "wood_bridge_tl":[16,34],"wood_bridge_t":[17,34],"wood_bridge_tr":[18,34],
      "wood_bridge_l":[16,35],"wood_bridge_c":[17,35],"wood_bridge_r":[18,35],
      "wood_bridge_bl":[16,36],"wood_bridge_b":[17,36],"wood_bridge_br":[18,36],
      "stair_ochre_l0":[8,9],"stair_ochre_r0":[9,9],"stair_ochre_l1":[8,9],"stair_ochre_r1":[9,9],"stair_ochre_l2":[8,10],"stair_ochre_r2":[9,10],
      "stair_dark_l0":[8,14],"stair_dark_r0":[9,14],"stair_dark_l1":[8,14],"stair_dark_r1":[9,14],"stair_dark_l2":[8,15],"stair_dark_r2":[9,15],
      "sign_0":[7,34],"sign_1":[7,35],"sign_2":[7,36],
      "sfence_tl":[26,21],"sfence_h":[27,21],"sfence_tr":[28,21],
      "sfence_v":[26,22],"sfence_bl":[26,23],"sfence_br":[28,23],"sfence_p":[29,23]
    });
    addCliffBlock(dm, "cliff_ochre",  10, 27);
    addCliffBlock(dm, "cliff_ash",    26, 11);
    addCliffBlock(dm, "cliff_basalt", 26, 27);
    addPx(dm, {
      "boulder_a":     [272, 320, 32, 32],
      "boulder_b":     [304, 320, 32, 32],
      "boulder_c":     [336, 320, 32, 32],
      "boulder_d":     [368, 320, 48, 32],
      "boulder_e":     [368, 352, 48, 32],
      "boulder_ash_a": [272, 64,  32, 32],
      "boulder_ash_b": [304, 64,  32, 32],
      "boulder_ash_c": [336, 64,  32, 32],
      "boulder_ash_d": [368, 64,  48, 32],
      "stele_a":       [416, 256, 16, 32],
      "stele_b":       [432, 256, 16, 32],
      "stele_c":       [464, 256, 16, 32],
      "cave_skull":    [256, 464, 48, 32],
      "cave_mine":     [304, 464, 48, 32],
      "cave_jagged":      [352, 464, 48, 32],
      "cave_arch_ash":    [128, 24,  32, 24],
      "cave_arch_ochre":  [128, 104, 32, 24],
      "cave_arch_basalt": [128, 184, 32, 24],
      "afence_h":         [432, 80,  16, 16],
      "afence_v":         [420, 96,  8,  16],
      "afence_p":         [468, 112, 8,  16],
      "sfence_vt":        [420, 352, 8,  16],
      "sfence_pt":        [468, 368, 8,  16]
    });

    // 5. fdr_caves (512x512) : sols caverne opaques, murs sombres 5 niveaux, mine & rails, brasiers 8f, cristaux
    var fc = d.fdr_caves;
    addGrid(fc, {
      "cave_warm_0":[16,24],"cave_warm_1":[17,24],"cave_warm_2":[18,24],
      "cave_mid_0":[19,24],"cave_mid_1":[20,24],"cave_mid_2":[21,24],
      "cave_dark_0":[22,24],"cave_dark_1":[23,24],"cave_dark_2":[24,24],
      "cave_dark_3":[22,25],"cave_dark_4":[24,25],
      "cwall_tl":[0,16],"cwall_t":[1,16],"cwall_tr":[2,16],
      "cwall_l":[0,17],"cwall_c":[1,17],"cwall_r":[2,17],
      "cwall_bl":[0,18],"cwall_b":[1,18],"cwall_br":[2,18],
      "cwall_fl":[0,19],"cwall_f":[1,19],"cwall_fr":[2,19],
      "cwall_foot_l":[0,20],"cwall_foot_c":[1,20],"cwall_foot_r":[2,20],
      "rail_tl":[27,13],"rail_h":[28,13],"rail_tr":[29,13],"rail_end_e":[30,13],"rail_end_w":[31,13],
      "rail_v":[27,14],"rail_vr":[29,14],"rail_end_n":[30,14],"rail_end_s":[31,14],
      "rail_bl":[27,15],"rail_hb":[28,15],"rail_br":[29,15],"rail_x":[30,15],
      "mbridge_t0":[16,8],"mbridge_t1":[17,8],"mbridge_t2":[18,8],
      "mbridge_b0":[16,9],"mbridge_b1":[17,9],"mbridge_b2":[18,9],
      "mbridge_hl":[19,8],"mbridge_hc":[20,8],"mbridge_hr":[21,8],
      "mbridge_hbl":[19,9],"mbridge_hbc":[20,9],"mbridge_hbr":[21,9],
      "pickaxe":[24,7],"crate":[22,0],"logs":[22,3],
      "crack_plate_0":[6,28],"crack_plate_1":[7,28],"crack_plate_2":[5,29],"crack_plate_3":[7,29]
    });
    addPx(fc, {
      "minecart":  [416, 237, 16, 16],
      "mine_arch": [400, 128, 48, 38],
      "mine_open": [448, 160, 48, 32],
      "mine_door": [448, 128, 48, 32],
      "lantern_l": [288, 80,  32, 32],
      "lantern_r": [320, 80,  32, 32],
      "wcurb_h":   [160, 162, 16, 12],
      "wcurb_v":   [149, 176, 6,  16],
      "dcurb_h":   [160, 418, 16, 12],
      "dcurb_v":   [149, 432, 6,  16],
      "warch_l0":  [48,  224, 16, 16],
      "warch_c0":  [64,  224, 16, 14],
      "warch_r0":  [80,  224, 16, 16],
      "warch_l1":  [48,  240, 13, 16],
      "warch_r1":  [82,  240, 14, 16],
      "darch_l0":  [48,  480, 16, 16],
      "darch_c0":  [64,  480, 16, 14],
      "darch_r0":  [80,  480, 16, 16],
      "darch_l1":  [48,  496, 13, 16],
      "darch_r1":  [82,  496, 14, 16]
    });
    for (var bf = 0; bf < 8; bf++) {
      fc["v5.brazier_" + bf]    = [256 + bf * 16, 416, 16, 32];
      fc["v5.brazier_sm_" + bf] = [256 + bf * 16, 464, 16, 16];
      fc["v5.crystal_" + bf]    = [384 + bf * 16, 480, 16, 32];
    }

    // 6. fdr_blacksmith (512x256) : Forge extérieure 7x8 (tranches individuelles) + murs & intérieur Z8
    var fb = d.fdr_blacksmith;
    for (var foy = 0; foy < 8; foy++) {
      for (var fox = 0; fox < 7; fox++) {
        fb["v5.forge_s_" + fox + "_" + foy] = [(7 + fox) * 16, foy * 16, 16, 16];
      }
    }
    addGrid(fb, {
      "fstone_0":[22,1],"fstone_1":[23,1],"fstone_2":[24,1],
      "fwood_0":[22,0],"fwood_1":[23,0],"fwood_2":[24,0],
      "fwall_tl":[16,0],"fwall_t":[17,0],"fwall_tr":[18,0],
      "fwall_ml":[16,1],"fwall_m":[17,1],"fwall_mr":[18,1],
      "fwall_fl":[16,2],"fwall_f":[17,2],"fwall_fr":[18,2],
      "fwall_bl":[16,3],"fwall_b":[17,3],"fwall_br":[18,3],
      "furnace_sm":[27,10],
      "forge_sign":[7,12],
      "forge_sign_b":[8,12]
    });
    addPx(fb, {
      "forge_ext":     [112, 0,   112, 128],
      "forge_chimney": [112, 128, 16,  32],
      "forge_sign_w":  [112, 224, 32,  16],
      "furnace_a":     [448, 176, 32,  48],
      "furnace_b":     [480, 176, 32,  48],
      "anvil_a":       [400, 128, 32,  16],
      "anvil_b":       [400, 144, 32,  16],
      "coal_bin":      [480, 32,  16,  32],
      "quench_bin":    [496, 32,  16,  32],
      "coal_wide":     [480, 80,  32,  16],
      "quench_wide":   [480, 96,  32,  16],
      "case_armor":    [384, 32,  32,  32],
      "case_shield":   [416, 32,  32,  32],
      "sword_rack":    [400, 96,  32,  16],
      "workbench":     [432, 80,  48,  32],
      "crates_sm":     [352, 176, 32,  16]
    });

    // 7. fdr_dungeon (512x512) : moitié droite sombre (cols 16..31) — Citadelle Z5 & Cratère Z7
    var fd = d.fdr_dungeon;
    addGrid(fd, {
      "dfloor_0":[17,0],"dfloor_1":[18,0],"dfloor_2":[19,0],
      "dfloor_3":[27,0],"dfloor_4":[28,0],"dfloor_5":[29,0],
      "dwall_tl":[16,2],"dwall_t":[17,2],"dwall_tr":[18,2],
      "dwall_ml":[16,3],"dwall_m":[17,3],"dwall_mr":[18,3],
      "dwall_ll":[16,4],"dwall_l":[17,4],"dwall_lr":[18,4],
      "dwall_fl":[16,5],"dwall_f":[17,5],"dwall_fr":[18,5],
      "dwall_bl":[16,6],"dwall_b":[17,6],"dwall_br":[18,6],
      "dwin_a":[19,11],"dwin_b":[20,11],"dwin_c":[22,11],
      "dplinth":[17,11],"drune_0":[24,16],"drune_1":[25,16]
    });
    addPx(fd, {
      "dgate_open": [448, 160, 48, 32],
      "dgate_iron": [448, 128, 48, 32],
      "orb_fire":   [288, 416, 16, 32],
      "dpillar":    [288, 160, 16, 32]
    });
    for (var bi = 0; bi < 4; bi++) {
      fd["v5.banner_" + bi]  = [304 + bi * 16, 192, 16, 32];
      fd["v5.banner_t" + bi] = [304 + bi * 16, 224, 16, 32];
    }
    for (var tf = 0; tf < 8; tf++) {
      fd["v5.dtorch_" + tf] = [256 + tf * 16, 448, 16, 32];
    }

    // 8. fdr_interior (512x512) : coin repos de la Forge Z8 (tapis, tables, cartes, couchettes)
    addPx(d.fdr_interior, {
      "int_rug_tl":[0,192,16,16],"int_rug_tm":[16,192,16,16],"int_rug_tr":[32,192,16,16],
      "int_rug_ml":[0,208,16,16],"int_rug_mm":[16,208,16,16],"int_rug_mr":[32,208,16,16],
      "int_rug_bl":[0,224,16,16],"int_rug_bm":[16,224,16,16],"int_rug_br":[32,224,16,16],
      "int_table_l":[384,200,16,16],"int_table_r":[400,200,16,16],
      "int_map_a":[320,138,16,12],"int_map_b":[352,138,16,12],"int_map_c":[368,138,16,12],
      "int_bunk_l":[386,160,14,24],"int_bunk_r":[400,160,14,24],
      "int_bunk_alt_l":[448,160,14,24],"int_bunk_alt_r":[462,160,14,24],
      "int_shelf_a":[384,96,16,24],"int_shelf_b":[400,96,16,24],
      "int_crate":[368,483,16,10],
      "int_throne_red":[128,368,32,16],"int_throne_gold":[64,368,32,16],
      "int_table_wood":[256,16,48,48],"int_table_red":[320,16,48,48],
      "int_scroll_a":[320,136,16,16],"int_scroll_b":[336,136,16,16]
    });

    // 9. fd_castle (512x256) : dalles pierre chaude, briques taillées, ponts voûtés 2.5D & château fort (Z4..Z9)
    var fca = d.fd_castle;
    addPx(fca, {
      "cdeck_w0": [416, 48,  16, 16],
      "cbrick_a": [304, 48,  16, 16],
      "cbrick_b": [320, 48,  16, 16],
      "cwbr_m0":  [304, 224, 16, 16],
      "cwbr_m1":  [320, 224, 16, 15],
      "cwbr_m2":  [336, 224, 16, 16],
      "cwbr_b0":  [304, 240, 15, 16],
      "cwbr_b2":  [337, 240, 15, 16],
      "csbr_m0":  [48,  224, 16, 16],
      "csbr_m1":  [64,  224, 16, 15],
      "csbr_m2":  [80,  224, 16, 16],
      "csbr_b0":  [48,  240, 15, 16],
      "csbr_b2":  [81,  240, 15, 16],
      "cw_tower_full": [400, 96,  48, 80],
      "cw_tower_rim":  [448, 96,  48, 80],
      "cw_arch_wall":  [288, 128, 48, 64],
      "cw_pillar":     [352, 144, 16, 48],
      "cw_gate_o":     [400, 192, 32, 64],
      "cw_gate_c":     [464, 192, 48, 64]
    });
    addGrid(fca, {
      "cw_cf_0":[17,1],"cw_cf_1":[16,2],"cw_cf_2":[17,2],"cw_cf_3":[16,3],
      "cw_cf_4":[17,3],"cw_cf_5":[16,4],"cw_cf_6":[17,4],"cw_cf_7":[16,6],
      "cw_wall_f0":[18,3],"cw_wall_f1":[19,3],"cw_wall_f2":[20,3],
      "cw_wall_b0":[18,4],"cw_wall_b1":[19,4],"cw_wall_b2":[20,4]
    });
    for (var wi = 0; wi < 8; wi++) {
      fca["v5.cw_win_" + wi] = [(16 + (wi % 2)) * 16, (8 + Math.floor(wi / 2)) * 16, 16, 16];
    }
    for (var ri = 0; ri < 9; ri++) {
      var rx = ri % 3, ry = Math.floor(ri / 3);
      fca["v5.cw_roof_" + POS9[ri]] = [(18 + rx) * 16, ry * 16, 16, 16];
      fca["v5.cw_ramp_" + POS9[ri]] = [(25 + rx) * 16, (2 + ry) * 16, 16, 16];
      if (ri !== 4) fca["v5.cw_rrim_" + POS9[ri]] = [(28 + rx) * 16, (2 + ry) * 16, 16, 16];
    }

    // 10. fdr_castle (512x384) : moitié gauche pierre brune chaude (cols 0..15) — Château Z5 & Salle Z9
    var rca = d.fdr_castle;
    for (var cfi = 0; cfi < 5; cfi++) {
      rca["v5.rc_fw_" + cfi]    = [(7 + cfi) * 16,  0,   16, 16];
      rca["v5.rc_crest_" + cfi] = [(10 + cfi) * 16, 176, 16, 16];
      rca["v5.rc_ban_r" + cfi]  = [64 + cfi * 16,   195, 16, 20];
      rca["v5.rc_ban_k" + cfi]  = [64 + cfi * 16,   227, 16, 20];
    }
    for (var cbf = 0; cbf < 8; cbf++) {
      rca["v5.rc_braz_" + cbf] = [48 + cbf * 16, 256, 16, 32];
    }
    addPx(rca, {
      "rc_stair":      [160, 208, 32, 48],
      "rc_stair_full": [144, 208, 64, 48],
      "rc_door_c":     [192, 256, 48, 32],
      "rc_door_h":     [240, 256, 48, 32],
      "rc_door_o":     [288, 256, 48, 32],
      "rc_door_a":     [336, 256, 48, 32],
      "rc_grate_c":    [112, 320, 48, 32],
      "rc_grate_1":    [160, 320, 48, 32],
      "rc_grate_2":    [208, 320, 48, 32],
      "rc_grate_o":    [304, 320, 48, 32]
    });

    return d;
  }

  var COORDS = buildVolcanCoords();
  var KEYS = Object.freeze(
    Object.keys(COORDS).reduce(function (acc, sid) {
      return acc.concat(Object.keys(COORDS[sid]));
    }, [])
  );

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
    VERSION: "V8.0-v78o",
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
