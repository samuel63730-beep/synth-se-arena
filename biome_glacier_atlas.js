/**
 * biome_glacier_atlas.js — Atlas dédié Biome 6 Glacier (v76c — B1)
 * Coordonnées pixel-vérifiées : 2 PNG-8 dédiés + 4 planches partagées.
 *   Dédiées : fd_winter_village (512x560), fd_caves_minerals_medium (320x192)
 *   Partagées : fdr_winter_village, fdr_water, fdr_caves, fdr_interior
 * Enregistre les clés g6.* dans MapEngine.SpriteAtlas sans gonfler tile_atlas.js.
 */
(function (global) {
  "use strict";

  function atlas() {
    var me = global.MapEngine && global.MapEngine.SpriteAtlas;
    return me || global.SpriteAtlas || null;
  }

  var SHEETS = Object.freeze({
    fd_winter_village:        { url: "assets/tiles/fdr/fd_winter_village.png",        tile: 16, cols: 32, rows: 35 },
    fd_caves_minerals_medium: { url: "assets/tiles/fdr/fd_caves_minerals_medium.png", tile: 16, cols: 20, rows: 12 },
    fd_castle:                { url: "assets/tiles/fdr/fd_castle.png",                tile: 16, cols: 32, rows: 16 }
  });
  var SHARED_SHEETS = Object.freeze(["fdr_winter_village", "fdr_water", "fdr_caves", "fdr_interior", "fdr_blacksmith", "fdr_castle", "fdr_dungeon", "fd_mountains"]);
  var POS9 = ["tl", "t", "tr", "l", "c", "r", "bl", "b", "br"];

  function addG(dst, tbl) {
    Object.keys(tbl).forEach(function (k) {
      var v = tbl[k];
      dst["g6." + k] = [v[0] * 16, v[1] * 16, 16, 16];
    });
  }
  function addP(dst, tbl) {
    Object.keys(tbl).forEach(function (k) { dst["g6." + k] = tbl[k]; });
  }
  function add3(dst, p, c0, r0, skipC) {
    for (var i = 0; i < 9; i++) {
      if (skipC && i === 4) continue;
      dst["g6." + p + "_" + POS9[i]] = [(c0 + (i % 3)) * 16, (r0 + (i / 3 | 0)) * 16, 16, 16];
    }
  }
  function addCliff(dst, p, c0, r0) {
    var nm = [["tl","t","tr"],["ml","m","mr"],["bl","b","br"],["fl","f","fr"]];
    var ys = [(r0 + 1) * 16, (r0 + 1) * 16 + 8, (r0 + 2) * 16, (r0 + 3) * 16];
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 3; c++) dst["g6." + p + "_" + nm[r][c]] = [(c0 + c) * 16, ys[r], 16, 16];
    }
    dst["g6." + p + "_iml"] = [(c0 + 3) * 16, (r0 + 2) * 16, 16, 16];
    dst["g6." + p + "_imr"] = [(c0 + 4) * 16, (r0 + 2) * 16, 16, 16];
    dst["g6." + p + "_ifl"] = [(c0 + 3) * 16, (r0 + 3) * 16, 16, 16];
    dst["g6." + p + "_ifr"] = [(c0 + 4) * 16, (r0 + 3) * 16, 16, 16];
  }
  function addPool(dst, p, by, fr) {
    for (var f = 0; f < fr; f++) {
      for (var i = 0; i < 9; i++) {
        dst["g6." + p + "_" + POS9[i] + "_" + f] = [(f * 6 + (i % 3)) * 16, (by + (i / 3 | 0)) * 16, 16, 16];
      }
    }
  }

  function buildGlacierCoords() {
    var d = {
      fd_winter_village: {}, fd_caves_minerals_medium: {}, fd_castle: {},
      fdr_winter_village: {}, fdr_water: {}, fdr_caves: {}, fdr_interior: {}, fdr_blacksmith: {}, fdr_castle: {}, fdr_dungeon: {}, fd_mountains: {}
    };

    // 1. fd_winter_village (512x560, 32x35)
    var fv = d.fd_winter_village;
    addG(fv, {
      "snow_0":[1,0],"snow_1":[1,0],"snow_2":[1,0],"snow_3":[1,0],"snow_4":[1,0],
      "snow_5":[1,0],"snow_6":[1,0],"snow_7":[1,0],"snow_8":[1,0],
      "snow_speck_0":[4,1],"snow_speck_1":[5,1],"snow_speck_2":[1,2],"snow_speck_3":[2,2],
      "snow_drift_0":[0,3],"snow_drift_1":[1,3],"snow_drift_2":[2,3],"snow_drift_3":[3,3],
      "ice_dot":[4,7],"ice_circle":[2,4],
      "pebble_0":[0,8],"pebble_1":[1,8],"pebble_2":[2,8],"pebble_3":[3,8],"pebble_4":[4,8],"pebble_5":[5,8],
      "snow_peb_0":[6,8],"snow_peb_1":[7,8],"snow_peb_2":[8,8],"snow_peb_3":[9,8],"snow_peb_4":[10,8],"snow_peb_5":[11,8],
      "snow_rock_0":[0,10],"snow_rock_1":[1,10],"snow_rock_2":[2,10],"snow_rock_3":[3,10],"snow_rock_4":[4,10],"snow_rock_5":[5,10],
      "ice_rock_0":[6,10],"ice_rock_1":[7,10],"ice_rock_2":[8,10],"ice_rock_3":[9,10],"ice_rock_4":[10,10],"ice_rock_5":[11,10],
      "sfence_tl":[16,0],"sfence_h":[17,0],"sfence_tr":[18,0],"sfence_v":[16,1],"sfence_bl":[16,2],"sfence_br":[18,2],
      "wfence_tl":[21,0],"wfence_h":[22,0],"wfence_tr":[23,0],"wfence_v":[21,1],"wfence_bl":[21,2],"wfence_br":[23,2],
      "ssfence_tl":[16,3],"ssfence_h":[17,3],"ssfence_tr":[18,3],"ssfence_v":[16,4],"ssfence_bl":[16,5],"ssfence_br":[18,5],
      "swfence_tl":[21,3],"swfence_h":[22,3],"swfence_tr":[23,3],"swfence_v":[21,4],"swfence_bl":[21,5],"swfence_br":[23,5],
      "sign_w":[12,8],"sign_post":[12,10],"pot_snow":[15,10],
      "chest_0":[12,27],"chest_1":[13,27],"chest_2":[14,27],"chest_3":[15,27],
      "chest_open_0":[12,28],"chest_open_1":[13,28],"chest_open_2":[14,28],"chest_open_3":[15,28],
      "wcliff_c_tl":[26,0],"wcliff_c_t":[27,0],"wcliff_c_tr":[28,0],
      "wcliff_s_l":[26,4],"wcliff_s_t":[27,4],"wcliff_s_r":[28,4],
      "cliff_pillar_a":[26,1],"cliff_pillar_b":[26,5]
    });
    add3(fv, "ice", 0, 5);
    add3(fv, "snow_hole", 4, 32, 1);
    add3(fv, "snow_blob", 7, 32);
    add3(fv, "snow_circ", 10, 32);
    add3(fv, "snow_out", 14, 32, 1);
    add3(fv, "lake_ice", 21, 32);
    add3(fv, "lake_snow", 24, 32);
    addCliff(fv, "scliff", 16, 16);
    addCliff(fv, "scliff_b", 21, 16);
    addCliff(fv, "icliff", 16, 20);
    addCliff(fv, "icliff_b", 21, 20);
    addCliff(fv, "scliff_h", 16, 24);
    addCliff(fv, "icliff_h", 16, 28);
    fv["g6.icliff_h_fl"] = [16 * 16, 23 * 16, 16, 16];
    addP(fv, {
      "flower_0":[96,0,16,32],"flower_1":[112,0,16,32],"flower_2":[128,0,16,32],
      "flower_3":[144,0,16,32],"flower_4":[160,0,16,32],"flower_5":[176,0,16,32],
      "pine_sm_a":[192,0,16,32],"pine_sm_b":[208,0,16,32],
      "pine_round_a":[96,32,32,32],"pine_round_b":[96,64,32,32],"pine_round_c":[448,256,32,32],
      "pine_round_d":[480,256,32,32],"pine_round_e":[96,32,32,32],"pine_round_f":[480,256,32,32],
      "pine_lg_a":[416,416,48,48],"pine_lg_b":[464,416,48,48],"pine_lg_c":[416,464,48,48],"pine_lg_d":[464,464,48,48],
      "fcanopy_a":[128,32,32,16],"fcanopy_b":[192,32,32,16],
      "lamp_0":[96,96,16,32],"lamp_1":[112,96,16,32],"lamp_2":[128,96,16,32],
      "lamp_3":[144,96,16,32],"lamp_4":[160,96,16,32],"lamp_5":[176,96,16,32],
      "lamp_tall_0":[192,192,16,32],"lamp_tall_1":[208,192,16,32],"lamp_tall_2":[224,192,16,32],"lamp_tall_3":[240,192,16,32],
      "sign_board_a":[208,96,16,16],"sign_board_b":[224,96,16,16],"sign_board_c":[208,112,16,16],
      "sign_snow_a":[208,128,16,16],"sign_snow_b":[224,128,16,16],"sign_snow_c":[224,144,16,16],
      "spire_a":[0,192,32,32],"spire_b":[32,192,32,32],"spire_c":[64,192,32,32],
      "spire_d":[96,192,32,32],"spire_e":[128,192,32,32],"spire_f":[160,192,32,32],
      "boulder_a":[0,224,32,32],"boulder_b":[32,224,32,32],"boulder_c":[64,224,32,32],
      "boulder_d":[96,224,32,32],"boulder_e":[128,224,32,32],"boulder_f":[160,224,32,32],
      "logs_a":[432,128,32,16],"logs_b":[416,128,16,16],"logs_c":[480,128,32,16],"logs_snow_sm":[464,128,16,16],
      "logs_stack_a":[416,144,32,32],"logs_stack_b":[464,144,32,32],
      "barrel_a":[192,256,16,16],"barrel_b":[208,256,16,16],"barrel_c":[224,256,16,16],"barrel_snow_b":[240,256,16,16],
      "stump_snow":[208,176,32,16],
      "crate_a":[192,336,16,16],"crate_b":[208,336,16,16],"crate_c":[224,336,16,16],"crate_snow_sm_b":[240,336,16,16],
      "crate_stack_a":[192,360,32,24],"crate_stack_b":[192,392,32,24],
      "crate_snow_a":[224,360,32,24],"crate_snow_b":[224,392,32,24],
      "chalet_red_s":[256,96,64,80],"chalet_red_e":[320,112,64,64],
      "chalet_slate_s":[256,176,64,80],"chalet_slate_e":[320,192,64,64],
      "chalet_gold_s":[384,176,64,80],"chalet_gold_e":[448,192,64,64],
      "cabin_red_e":[0,256,64,64],"cabin_gold_e":[64,256,64,64],"cabin_slate_e":[128,256,64,64],
      "lodge_red":[0,320,64,96],"lodge_gold":[64,320,64,96],"lodge_slate":[128,320,64,96],
      "chalet_red_s2":[0,416,64,80],"chalet_gold_s2":[64,416,64,80],"chalet_slate_s2":[128,416,64,80]
    });

    // 2. fd_caves_minerals_medium (320x192, 20x12) — séparateurs cols 4,9,14,19 exclus
    var cm = d.fd_caves_minerals_medium;
    for (var f = 0; f < 4; f++) {
      cm["g6.cry_tall_" + f]  = [f * 16, 128, 16, 32];
      cm["g6.cry_talla_" + f] = [(5 + f) * 16, 128, 16, 32];
      cm["g6.cry_wide_" + f]  = [(10 + f) * 16, 128, 16, 32];
      cm["g6.cry_widea_" + f] = [(15 + f) * 16, 128, 16, 32];
      cm["g6.ore_cyan_" + f]  = [f * 16, 32, 16, 32];
      cm["g6.ore_cw_" + f]    = [(10 + f) * 16, 32, 16, 32];
      cm["g6.ore_gold_" + f]  = [f * 16, 160, 16, 32];
      cm["g6.ore_slate_" + f] = [f * 16, 96, 16, 32];
      cm["g6.ore_rock_" + f]  = [(10 + f) * 16, 96, 16, 32];
    }

    // 3. fdr_winter_village (512x512, 32x32)
    var fw = d.fdr_winter_village;
    add3(fw, "stair", 16, 0);
    add3(fw, "bridge", 19, 0);
    addG(fw, {
      "f_snow_0":[0,4],"f_snow_1":[0,4],"f_snow_2":[0,4],"f_snow_3":[0,4],
      "f_ice_0":[8,4],"f_ice_1":[8,4],"f_ice_2":[8,4],"f_ice_3":[8,4],
      "f_frost_0":[8,4],"f_frost_1":[8,4],"f_frost_2":[8,4],"f_frost_3":[8,4],
      "f_snowflake_a":[7,5],"f_snowflake_b":[8,5],
      "lwall_0":[0,6],"lwall_1":[1,6],"lwall_2":[2,6],"lwall_3":[3,6],"lwall_4":[10,6],"lwall_5":[11,6],
      "bush_snow_0":[4,8],"bush_snow_1":[5,8],"bush_snow_2":[6,8],"bush_snow_3":[7,8],
      "wfence2_h":[1,10],"wfence2_p":[2,10],"wfence2_v":[0,11],"wfence2_e":[3,10]
    });
    addP(fw, {
      "door_wood_c":[448,60,16,19],"door_wood_o":[448,92,16,19],
      "door_arch_c":[475,54,26,26],"door_arch_o":[475,86,26,26],"door_arch_open":[475,150,26,26],
      "win_dark":[144,264,16,16],"win_blue":[160,264,16,16],"win_glass":[176,264,16,16],
      "win_wide":[192,264,16,16],"win_round":[224,264,16,16],
      "chimney_a":[136,385,16,31],"chimney_b":[168,385,16,31],
      "fountain_lg":[256,48,64,64],"fountain_statue":[320,64,32,48],
      "fountain_sm":[352,64,48,48],"fountain_sm_st":[400,64,48,48],
      "well_a":[400,0,32,32],"well_b":[432,0,32,32],"well_ice":[464,0,32,32],"ladder_snow":[0,208,32,48],
      "stall_a":[32,210,32,44],"stall_b":[64,210,32,44],"firewood":[96,208,32,48],
      "hpost_l":[128,192,32,32],"hpost_r":[160,192,32,32],"hsign_a":[192,224,32,32],"hsign_b":[224,224,32,32],
      "tree_ice_a":[424,178,32,37],"tree_ice_b":[424,224,32,26],"tree_bare_a":[472,190,32,32],"tree_bare_b":[472,224,32,32],
      "vh_red_lg":[0,288,128,112],"vh_red_sm":[176,416,64,96],
      "vh_blue_lg":[256,256,128,96],"vh_blue_sm":[432,336,64,80],
      "vh_grey_lg":[384,256,128,96],"vh_grey_sm":[432,416,64,80]
    });

    // 4. fdr_water (384x384, 24x24) — bassins d'eau glaciale pleins 3x3 (0 cercle numéroté)
    addPool(d.fdr_water, "water", 0, 4);
    addPool(d.fdr_water, "water2", 4, 4);

    // 5. fdr_caves (512x512, 32x32)
    var fc = d.fdr_caves;
    add3(fc, "mbridge_v", 16, 7);
    add3(fc, "mbridge_h", 19, 7);
    addG(fc, {
      "cfloor_0":[16,24],"cfloor_1":[17,24],"cfloor_2":[18,24],
      "cfloor_p0":[19,24],"cfloor_p1":[20,24],"cfloor_p2":[21,24],
      "cwall_tl":[0,16],"cwall_t":[1,16],"cwall_tr":[2,16],"cwall_l":[0,17],"cwall_c":[1,17],"cwall_r":[2,17],
      "cwall_bl":[0,18],"cwall_b":[1,18],"cwall_br":[2,18],"cwall_fl":[0,19],"cwall_f":[1,19],"cwall_fr":[2,19],
      "cwall_foot_l":[0,20],"cwall_foot_c":[1,20],"cwall_foot_r":[2,20],
      "crock_0":[16,17],"crock_1":[17,17],"crock_2":[18,17],"crock_3":[19,17],
      "mbridge_t0":[16,8],"mbridge_t1":[17,8],"mbridge_t2":[18,8],
      "mbridge_b0":[16,9],"mbridge_b1":[17,9],"mbridge_b2":[18,9],
      "crate":[22,0],"logs":[22,3],"pickaxe":[24,7]
    });
    addP(fc, {
      "carch_a":[0,480,48,32],"carch_open":[96,480,32,32],"cstair_w":[0,416,64,48],
      "cpillar_a":[320,272,16,32],"cpillar_b":[336,272,16,32],
      "cstala_a":[384,336,16,32],"cstala_b":[400,336,16,32],
      "crys_shard":[400,336,16,32],"crys_obelisk":[416,336,16,32],
      "mine_arch":[400,128,48,32],"mine_open":[448,160,48,32]
    });
    for (var bf = 0; bf < 8; bf++) {
      fc["g6.brazier_" + bf] = [256 + bf * 16, 416, 16, 32];
      fc["g6.brazier_sm_" + bf] = [256 + bf * 16, 464, 16, 16];
      fc["g6.fcry_" + bf] = [384 + bf * 16, 480, 16, 32];
      fc["g6.runestone_" + bf] = [384 + bf * 16, 416, 16, 16];
    }

    // 6. fdr_interior (768x512, 48x32)
    var fi = d.fdr_interior;
    add3(fi, "int_rug", 10, 12);
    add3(fi, "int_rug_red", 0, 12);
    add3(fi, "int_rug_dark", 5, 12);
    addG(fi, {
      "int_wood_0":[1,0],"int_wood_1":[2,0],"int_wood_2":[1,0],
      "int_study_0":[5,0],"int_study_1":[6,0],"int_study_2":[5,0],
      "int_stone_0":[9,0],"int_stone_1":[10,0],"int_stone_2":[9,0],
      "int_checker_a":[12,0],"int_checker_b":[14,0],
      "int_bwall_t":[3,1],"int_bwall_m":[3,2],"int_bwall_b":[3,3],
      "int_swall_t":[10,1],"int_swall_m":[10,2],"int_swall_b":[10,3],
      "int_stool":[16,12],"int_pot":[16,8],
      "int_wf_tl":[0,7],"int_wf_t":[1,7],"int_wf_tr":[2,7],"int_wf_l":[0,8],"int_wf_r":[2,8],
      "int_wf_bl":[0,9],"int_wf_b":[1,9],"int_wf_br":[2,9],
      "int_wf_v0":[4,9],"int_wf_v1":[4,10],"int_wf_v2":[4,11],
      "int_wf_h0":[0,10],"int_wf_h1":[1,10],"int_wf_h2":[2,10],
      "int_bt_tl":[20,1],"int_bt_t":[21,1],"int_bt_tr":[22,1],
      "int_bt_bl":[20,3],"int_bt_b":[21,3],"int_bt_br":[22,3],
      "int_mt_tl":[24,1],"int_mt_t":[25,1],"int_mt_tr":[26,1],
      "int_mt_bl":[24,3],"int_mt_b":[25,3],"int_mt_br":[26,3],
      "int_bedb_tl":[25,10],"int_bedb_tr":[26,10],"int_bedb_bl":[25,11],"int_bedb_br":[26,11],
      "int_bedr_tl":[28,10],"int_bedr_tr":[29,10],"int_bedr_bl":[28,11],"int_bedr_br":[29,11],
      "int_chair_s":[30,20],"int_chair_n":[30,21],"int_chair_e":[31,20],"int_chair_w":[31,21],
      "int_map_a":[20,8],"int_map_b":[21,8],"int_pic_aurora":[24,8],"int_pic_peak":[25,8],
      "int_plant_t":[16,10],"int_plant_b":[16,11],"int_sink_t":[20,10],"int_sink_b":[20,11],
      "int_cup_t":[22,6],"int_cup_b":[22,7]
    });
    addP(fi, {
      "int_bed_a":[416,160,32,32],"int_bed_b":[448,160,32,32],
      "int_table_l":[384,200,16,16],"int_table_r":[400,200,16,16],
      "int_shelf_a":[32,256,32,32],"int_shelf_b":[128,256,32,32],"int_cabinet":[0,256,32,32],
      "int_win_a":[320,192,16,32],"int_win_b":[336,192,16,32],
      "int_paint_a":[352,128,32,16],"int_paint_b":[384,128,32,16],
      "int_door_c":[528,192,32,32],"int_door_o":[576,192,32,32],
      "int_stairs_d":[704,192,16,32],"int_crate":[496,320,16,32],
      "int_rug_red_m":[48,192,32,32],"int_rug_drk_m":[128,192,32,32],"int_rug_blu_m":[208,192,32,32],
      "int_pantry_0":[448,96,16,32],"int_pantry_1":[464,96,16,32],"int_pantry_2":[496,96,16,32],
      "int_book_0":[272,96,16,32],"int_book_1":[288,96,16,32],"int_book_2":[416,96,16,32],
      "int_drawer":[256,64,16,32],"int_stool_a":[288,192,16,32],
      "int_armchair_red":[128,352,32,32],"int_bench_l":[64,352,16,32],"int_bench_r":[80,352,16,32]
    });

    // 7. fdr_blacksmith (512x256, 32x16)
    var fb = d.fdr_blacksmith;
    addP(fb, {
      "bs_wall_u0":[256,228,16,12],"bs_wall_u1":[272,228,16,12],"bs_wall_u2":[288,228,16,12],
      "bs_swall_u0":[256,180,16,12],"bs_swall_u1":[272,180,16,12],"bs_swall_u2":[288,180,16,12]
    });
    addG(fb, {
      "bs_wall_b0":[16,15],"bs_wall_b1":[17,15],"bs_wall_b2":[18,15],
      "bs_swall_b0":[16,12],"bs_swall_b1":[17,12],"bs_swall_b2":[18,12],
      "bs_hearth_tl":[30,11],"bs_hearth_tr":[31,11],"bs_hearth_ml":[30,12],"bs_hearth_mr":[31,12],
      "bs_hearth_bl":[30,13],"bs_hearth_br":[31,13],
      "bs_stove_t":[31,8],"bs_stove_b":[31,9],
      "bs_stone_0":[22,1],"bs_stone_1":[23,1],
      "bs_logbin_t":[30,2],"bs_logbin_b":[30,3],
      "bs_cab_t":[28,0],"bs_cab_b":[28,1],
      "bs_shield_b":[23,6]
    });
    addP(fb, {
      "bs_case_shield":[416,40,32,24],"bs_sword_rack":[400,96,32,16]
    });

    // 8. fd_castle (512x256, 32x16) — moitié gauche pierre ardoise froide (cols 0..15)
    var fca = d.fd_castle;
    addG(fca, {
      "cs_cf_0":[1,1],"cs_cf_1":[0,2],"cs_cf_2":[1,2],"cs_cf_3":[0,3],"cs_cf_4":[1,3],"cs_cf_5":[0,4],"cs_cf_6":[1,4],
      "cs_wall_f0":[2,3],"cs_wall_f1":[3,3],"cs_wall_f2":[4,3],
      "cs_wall_b0":[2,4],"cs_wall_b1":[3,4],"cs_wall_b2":[4,4],
      "cs_win_0":[0,8],"cs_win_1":[1,8],"cs_win_2":[0,9],"cs_win_3":[1,9]
    });
    add3(fca, "cs_ramp", 9, 2);
    add3(fca, "cs_roof", 2, 0);
    addP(fca, {
      "cs_tower_full":[144,96,48,80],"cs_arch_wall":[32,128,48,64],"cs_pillar":[96,152,16,40],
      "cs_gate_o":[144,192,32,64],"cs_gate_c":[208,192,48,64],
      "cs_bridge_arch":[48,205,48,51],"cs_bridge_m0":[48,224,16,16],"cs_bridge_m1":[64,224,16,15],"cs_bridge_m2":[80,224,16,16]
    });

    // 9. fdr_castle (512x384, 32x24) — moitié droite pierre ardoise froide (cols 16..31)
    var rca = d.fdr_castle;
    addG(rca, {
      "rc_fs_0":[23,0],"rc_fs_1":[24,0],"rc_fs_2":[25,0],"rc_fs_3":[26,0],"rc_fs_4":[27,0],
      "rc_crest_0":[26,11],"rc_crest_1":[27,11],"rc_crest_2":[28,11],"rc_crest_3":[29,11],"rc_crest_4":[30,11]
    });
    addP(rca, {
      "rc_ban_b0":[320,227,16,20],"rc_ban_b1":[336,227,16,20],"rc_ban_b2":[352,227,16,20],"rc_ban_b3":[368,227,16,20],"rc_ban_b4":[384,227,16,20],
      "rc_ban_r0":[320,195,16,20],"rc_ban_r2":[352,195,16,20],
      "rc_pil_sl":[352,48,16,32],"rc_pil_sr":[368,48,16,32],
      "rc_door_so":[288,288,48,31],"rc_door_sa":[336,288,48,31],"rc_grate_so":[304,352,48,31],
      "rc_stair_s":[416,208,32,48]
    });
    for (var cbf = 0; cbf < 8; cbf++) {
      rca["g6.rc_braz_s" + cbf] = [48 + cbf * 16, 288, 16, 24];
    }

    // 10. fdr_dungeon (512x512, 32x32) — stèles runiques violettes & piliers isolés
    addP(d.fdr_dungeon, {
      "stele_rune_lit":[448,304,16,16],"stele_rune_off":[384,304,16,16],
      "pil_orb_b":[272,288,16,25],"pil_stone_t":[32,160,16,32]
    });

    // 11. fd_mountains (512x592) — vraie arche de grotte rocheuse (même palette exacte que scliff/icliff)
    addP(d.fd_mountains, {
      "cave_arch_rock": [128, 30, 32, 18]
    });

    return d;
  }

  var COORDS = buildGlacierCoords();
  var KEYS = Object.freeze(Object.keys(COORDS).reduce(function (acc, sid) {
    return acc.concat(Object.keys(COORDS[sid]));
  }, []));

  if (global.TileAtlas && global.TileAtlas.FDR_SHEETS && !Object.isFrozen(global.TileAtlas.FDR_SHEETS)) {
    Object.keys(SHEETS).forEach(function (sid) {
      if (!global.TileAtlas.FDR_SHEETS[sid]) global.TileAtlas.FDR_SHEETS[sid] = SHEETS[sid];
    });
  }

  function register() {
    var a = atlas(), count = 0;
    if (!a || typeof a.defineTile !== "function") return 0;
    Object.keys(COORDS).forEach(function (sid) {
      var defs = COORDS[sid];
      Object.keys(defs).forEach(function (k) {
        var c = defs[k];
        if (a.defineTile(k, sid, c[0], c[1], c[2], c[3])) count++;
      });
    });
    return count;
  }

  var pending = Object.create(null);
  function loadSheet(sid) {
    var a = atlas();
    if (!a) return Promise.resolve({ ok: false, sheetId: sid, image: null });
    if (SHEETS[sid]) {
      if (!pending[sid]) pending[sid] = a.loadSheet(sid, SHEETS[sid].url);
      return pending[sid];
    }
    if (SHARED_SHEETS.indexOf(sid) >= 0) {
      if (global.TileAtlas && typeof global.TileAtlas.loadFdrSheet === "function") return global.TileAtlas.loadFdrSheet(sid);
      if (!pending[sid]) pending[sid] = a.loadSheet(sid, "assets/tiles/fdr/" + sid + ".png");
      return pending[sid];
    }
    return Promise.resolve({ ok: false, sheetId: sid, image: null });
  }
  function loadAll() { return Promise.all(Object.keys(SHEETS).concat(SHARED_SHEETS).map(loadSheet)); }
  function isReady() {
    var a = atlas();
    if (!a || typeof a.hasSheet !== "function") return false;
    var ids = Object.keys(SHEETS).concat(SHARED_SHEETS);
    for (var i = 0; i < ids.length; i++) if (!a.hasSheet(ids[i])) return false;
    return true;
  }
  function has(k) {
    var a = atlas();
    return (a && typeof a.hasTile === "function") ? a.hasTile(k) : KEYS.indexOf(k) >= 0;
  }

  var MAPPED = register();
  loadAll();

  var api = Object.freeze({
    VERSION: "V8.0-v81x", TILE: 16, SHEETS: SHEETS, SHARED_SHEETS: SHARED_SHEETS,
    COORDS: COORDS, KEYS: KEYS, MAPPED: MAPPED,
    register: register, loadSheet: loadSheet, loadAll: loadAll, isReady: isReady, has: has
  });
  global.GlacierAtlas = api;
  global._WE = global._WE || {};
  global._WE.GLACIER_ATLAS = api;
})(typeof window !== "undefined" ? window : this);
