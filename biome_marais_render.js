/* ============================================================================
   BIOME 3 — MARAIS BRUMEUX : HABILLAGE VISUEL 100 % TUILES FD/FDR (v62)
   Module autonome enregistré sur window._WE.BIOME_RENDERERS pour les 7 themeHint :
     marais_lisiere (Z0), marais_tourbiere (Z1), marais_crypte (Z2),
     marais_cypres (Z3), marais_ravine (Z4), marais_sanctuaire (Z5), marais_cabane (Z6).
   ============================================================================ */
(() => {
  "use strict";
  const WE = window._WE = window._WE || {};
  WE.BIOME_RENDERERS = WE.BIOME_RENDERERS || {};
  const T_FLOOR   = WE.T_FLOOR   !== undefined ? WE.T_FLOOR   : 0;
  const T_PATH    = WE.T_PATH    !== undefined ? WE.T_PATH    : 1;
  const T_WALL    = WE.T_WALL    !== undefined ? WE.T_WALL    : 2;
  const T_GRASS   = WE.T_GRASS   !== undefined ? WE.T_GRASS   : 3;
  const T_HAZARD  = WE.T_HAZARD  !== undefined ? WE.T_HAZARD  : 4;
  const T_BRIDGE  = WE.T_BRIDGE  !== undefined ? WE.T_BRIDGE  : 5;
  const T_CAMP    = WE.T_CAMP    !== undefined ? WE.T_CAMP    : 6;
  const T_ALTAR   = WE.T_ALTAR   !== undefined ? WE.T_ALTAR   : 7;
  const T_FOUNTAIN= WE.T_FOUNTAIN!== undefined ? WE.T_FOUNTAIN: 8;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const TILE_PX   = WE.TILE_PX   || 32;
  const HALF_PX   = TILE_PX >> 1;
  const TH = WE._terrainHelpers || {};

  const tileHash = TH.tileHash || ((r, c, salt) => {
    let h = ((r * 374761393) ^ (c * 668265263) ^ ((salt || 0) * 1442695041)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  });
  const isPathTile = TH.isPathTile || (t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE);

  const SHEETS_NEEDED = [
    "fd_marshlands",
    "fd_marshlands_waters",
    "fd_marshlands_anim",
    "fdr_grasslands",
    "fdr_caves",
    "fdr_village",
    "fdr_interior",
    "fdr_dungeon",
    "fdr_halloween"
  ];

  /* Quadrants 8×8 pour blocs autotile 3×6 FD_Marshlands_Waters (rows 6..11, berges boueuses natives) */
  function addMarshWaterQuads(target, prefix, bx) {
    // Centre plein (row 10, col 1 -> y=160..175)
    target[prefix + "c_tl"] = [bx + 16, 160, 8, 8];
    target[prefix + "c_tr"] = [bx + 24, 160, 8, 8];
    target[prefix + "c_bl"] = [bx + 16, 168, 8, 8];
    target[prefix + "c_br"] = [bx + 24, 168, 8, 8];
    // Bords droits avec berge boueuse organique
    target[prefix + "t_l"]  = [bx + 16, 144, 8, 8];
    target[prefix + "t_r"]  = [bx + 24, 144, 8, 8];
    target[prefix + "b_l"]  = [bx + 16, 184, 8, 8];
    target[prefix + "b_r"]  = [bx + 24, 184, 8, 8];
    target[prefix + "l_t"]  = [bx + 0,  160, 8, 8];
    target[prefix + "l_b"]  = [bx + 0,  168, 8, 8];
    target[prefix + "r_t"]  = [bx + 40, 160, 8, 8];
    target[prefix + "r_b"]  = [bx + 40, 168, 8, 8];
    // Coins extérieurs arrondis (recalés 2 px vers l'intérieur pour raccorder net aux berges droites)
    target[prefix + "tl"]   = [bx + 2,  146, 8, 8];
    target[prefix + "tr"]   = [bx + 38, 146, 8, 8];
    target[prefix + "bl"]   = [bx + 2,  182, 8, 8];
    target[prefix + "br"]   = [bx + 38, 182, 8, 8];
    // Coins intérieurs depuis la couronne (rows 6..8, trou central bx+16..31, y=112..127)
    target[prefix + "i_nw"] = [bx + 32, 128, 8, 8];
    target[prefix + "i_ne"] = [bx + 8,  128, 8, 8];
    target[prefix + "i_sw"] = [bx + 32, 104, 8, 8];
    target[prefix + "i_se"] = [bx + 8,  104, 8, 8];
  }

  /* Quadrants 8×8 pour sentier de boue/tourbe FD_Marshlands (cols 25..27, rows 22..27 -> bx=400, by=352) */
  function addMarshMudQuads(target, prefix, bx, by) {
    target[prefix + "c_tl"] = [bx + 16, by + 64, 8, 8];
    target[prefix + "c_tr"] = [bx + 24, by + 64, 8, 8];
    target[prefix + "c_bl"] = [bx + 16, by + 72, 8, 8];
    target[prefix + "c_br"] = [bx + 24, by + 72, 8, 8];
    target[prefix + "t_l"]  = [bx + 16, by + 56, 8, 8];
    target[prefix + "t_r"]  = [bx + 24, by + 56, 8, 8];
    target[prefix + "b_l"]  = [bx + 16, by + 82, 8, 8];
    target[prefix + "b_r"]  = [bx + 24, by + 82, 8, 8];
    target[prefix + "l_t"]  = [bx + 4,  by + 64, 8, 8];
    target[prefix + "l_b"]  = [bx + 4,  by + 72, 8, 8];
    target[prefix + "r_t"]  = [bx + 36, by + 64, 8, 8];
    target[prefix + "r_b"]  = [bx + 36, by + 72, 8, 8];
    target[prefix + "tl"]   = [bx + 4,  by + 56, 8, 8];
    target[prefix + "tr"]   = [bx + 36, by + 56, 8, 8];
    target[prefix + "bl"]   = [bx + 4,  by + 82, 8, 8];
    target[prefix + "br"]   = [bx + 36, by + 82, 8, 8];
    target[prefix + "i_nw"] = [bx + 36, by + 38, 8, 8];
    target[prefix + "i_ne"] = [bx + 4,  by + 38, 8, 8];
    target[prefix + "i_sw"] = [bx + 36, by + 8,  8, 8];
    target[prefix + "i_se"] = [bx + 4,  by + 8,  8, 8];
  }

  const SPRITE_DEFS = {
    fd_marshlands: {
      // Sols herbe-mousse sombre unifiés (zéro damier)
      "m3.floor_a":    [16,  0,   16, 16],
      "m3.floor_b":    [32,  0,   16, 16],
      "m3.floor_c":    [48,  0,   16, 16],
      "m3.floor_d":    [64,  0,   16, 16],
      "m3.floor_e":    [80,  0,   16, 16],
      // Boue / tourbe sentier
      "m3.mud_a":      [96,  0,   16, 16],
      "m3.mud_b":      [112, 0,   16, 16],
      "m3.mud_c":      [128, 0,   16, 16],
      // Sol pavé moussu (ruines & sanctuaire)
      "m3.cobble_a":   [144, 0,   16, 16],
      "m3.cobble_b":   [160, 0,   16, 16],
      "m3.cobble_c":   [176, 0,   16, 16],
      "m3.cobble_d":   [192, 0,   16, 16],
      // Touffes d'herbe marais
      "m3.tuft_0":     [0,   16,  16, 16],
      "m3.tuft_1":     [16,  16,  16, 16],
      "m3.tuft_2":     [32,  16,  16, 16],
      "m3.tuft_3":     [48,  16,  16, 16],
      // Pierres, cailloux & rochers moussus
      "m3.pebble_a":   [112, 16,  16, 16],
      "m3.pebble_b":   [128, 16,  16, 16],
      "m3.step_a":     [256, 80,  16, 16],
      "m3.step_b":     [272, 96,  16, 16],
      "m3.rock_a":     [448, 24,  32, 24],
      "m3.rock_b":     [480, 24,  32, 24],
      "m3.rock_c":     [352, 56,  32, 24],
      "m3.rock_d":     [384, 56,  32, 24],
      // Plateau herbeux supérieur de falaise (3D Set B marais) + paroi rocheuse 2-cases + arche
      "m3.cplat_tl":   [0,   80,  16, 16], "m3.cplat_tm":   [16,  80,  16, 16], "m3.cplat_tr":   [32,  80,  16, 16],
      "m3.cplat_ml":   [0,   96,  16, 16], "m3.cplat_c":    [16,  96,  16, 16], "m3.cplat_mr":   [32,  96,  16, 16],
      "m3.cplat_bl":   [0,   112, 16, 16], "m3.cplat_bm":   [16,  112, 16, 16], "m3.cplat_br":   [32,  112, 16, 16],
      "m3.cplat_itr":  [48,  80,  16, 16], "m3.cplat_itl":  [64,  80,  16, 16],
      "m3.cplat_ibr":  [48,  96,  16, 16], "m3.cplat_ibl":  [64,  96,  16, 16],
      "m3.cliff_tl":   [176, 128, 16, 16], "m3.cliff_tm":   [192, 128, 16, 16], "m3.cliff_tr":   [208, 128, 16, 16],
      "m3.cliff_bl":   [176, 144, 16, 16], "m3.cliff_bm":   [192, 144, 16, 16], "m3.cliff_br":   [208, 144, 16, 16],
      "m3.cave_arch":  [160, 168, 32, 24],
      "m3.cave_arch_l":[160, 168, 16, 24],
      "m3.cave_arch_r":[176, 168, 16, 24],
      // Pont bois vertical natif (Nord-Sud : planches horizontales + rambardes G/D)
      "m3.vbr_tl":     [336, 128, 16, 16],
      "m3.vbr_tm":     [352, 128, 16, 16],
      "m3.vbr_tr":     [368, 128, 16, 16],
      "m3.vbr_ml":     [336, 144, 16, 16],
      "m3.vbr_mm":     [352, 144, 16, 16],
      "m3.vbr_mr":     [368, 144, 16, 16],
      "m3.vbr_bl":     [336, 160, 16, 16],
      "m3.vbr_bm":     [352, 160, 16, 16],
      "m3.vbr_br":     [368, 160, 16, 16],
      // Pont bois horizontal natif (Est-Ouest : planches verticales + rambardes H/B)
      "m3.hbr_tl":     [384, 128, 16, 16],
      "m3.hbr_tm":     [400, 128, 16, 16],
      "m3.hbr_tr":     [416, 128, 16, 16],
      "m3.hbr_ml":     [384, 144, 16, 16],
      "m3.hbr_mm":     [400, 144, 16, 16],
      "m3.hbr_mr":     [416, 144, 16, 16],
      "m3.hbr_bl":     [384, 160, 16, 16],
      "m3.hbr_bm":     [400, 160, 16, 16],
      "m3.hbr_br":     [416, 160, 16, 16],
      // Demi-tranches pour passerelles 1-case propres (sans couture)
      "m3.hbr_1t":     [400, 130, 16, 8],
      "m3.hbr_1b":     [400, 164, 16, 8],
      "m3.vbr_1l":     [336, 144, 8,  16],
      "m3.vbr_1r":     [376, 144, 8,  16],
      // Pontons / caisses bois & clôtures
      "m3.crate_a":    [448, 144, 16, 16],
      // Cyprès morts, troncs creux & souches moussues
      "m3.tree_tall_a":[320, 240, 48, 64],
      "m3.tree_tall_b":[368, 240, 48, 64],
      "m3.tree_wide_a":[416, 256, 48, 48],
      "m3.tree_wide_b":[464, 256, 48, 48],
      "m3.trunk_a":    [256, 264, 32, 40],
      "m3.trunk_b":    [288, 264, 32, 40],
      "m3.stump_a":    [256, 304, 32, 16],
      "m3.stump_b":    [288, 304, 32, 16],
      // Ruines, tombeaux & stèles sculptées
      "m3.tomb_lg":    [416, 96,  32, 32],
      "m3.tomb_md":    [480, 96,  32, 32]
    },
    fd_marshlands_waters: {},
    fd_marshlands_anim: {
      // Roseaux / joncs ondulants (3 frames, hors colonnes rouges 4/9/14)
      "m3.areed_0":    [0,   48, 16, 16],
      "m3.areed_1":    [80,  48, 16, 16],
      "m3.areed_2":    [160, 48, 16, 16],
      // Souche creuse toxique bouillonnante (4 frames)
      "m3.astump_0":   [0,   64, 16, 16],
      "m3.astump_1":   [16,  64, 16, 16],
      "m3.astump_2":   [32,  64, 16, 16],
      "m3.astump_3":   [48,  64, 16, 16],
      // Geyser / chaudron de vase verte bouillonnant (4 frames)
      "m3.avent_0":    [0,   80, 16, 16],
      "m3.avent_1":    [16,  80, 16, 16],
      "m3.avent_2":    [32,  80, 16, 16],
      "m3.avent_3":    [48,  80, 16, 16],
      // Bulles de gaz des marais sur l'eau (4 frames)
      "m3.abub_0":     [0,   96, 16, 16],
      "m3.abub_1":     [16,  96, 16, 16],
      "m3.abub_2":     [32,  96, 16, 16],
      "m3.abub_3":     [48,  96, 16, 16]
    },
    fdr_grasslands: {
      "m3.tgrass_em":    [208, 32, 16, 16],
      "m3.tgrass_em_fg": [208, 40, 16, 8]
    },
    fdr_caves: {
      "m3.cfloor_0":   [352, 384, 16, 16],
      "m3.cfloor_1":   [368, 384, 16, 16],
      "m3.cfloor_2":   [384, 384, 16, 16],
      "m3.rwall_tl":   [0,   256, 16, 16],
      "m3.rwall_tm":   [16,  256, 16, 16],
      "m3.rwall_tr":   [32,  256, 16, 16],
      "m3.rwall_ml":   [0,   272, 16, 16],
      "m3.rwall_top":  [16,  272, 16, 16],
      "m3.rwall_mr":   [32,  272, 16, 16],
      "m3.rwall_ll":   [0,   288, 16, 16],
      "m3.rwall_lm":   [16,  288, 16, 16],
      "m3.rwall_lr":   [32,  288, 16, 16],
      "m3.rwall_fl":   [0,   304, 16, 16],
      "m3.rwall_fm":   [16,  304, 16, 16],
      "m3.rwall_fr":   [32,  304, 16, 16],
      "m3.rwall_bl":   [0,   320, 16, 16],
      "m3.rwall_bm":   [16,  320, 16, 16],
      "m3.rwall_br":   [32,  320, 16, 16],
      "m3.rwall_itl_t":[48,  256, 16, 16],
      "m3.rwall_itl_f":[48,  272, 16, 16],
      "m3.rwall_itl_b":[48,  288, 16, 16],
      "m3.rwall_itr_t":[80,  256, 16, 16],
      "m3.rwall_itr_f":[80,  272, 16, 16],
      "m3.rwall_itr_b":[80,  288, 16, 16],
      "m3.rwall_ibl":  [48,  320, 16, 16],
      "m3.rwall_ibr":  [80,  320, 16, 16],
      // Rochers & stalagmites de caverne (même palette sombre que rwall_*, vérifiés PIL)
      "m3.crock_1":    [160, 272, 16, 16],
      "m3.crock_2":    [176, 272, 16, 16],
      "m3.crock_3":    [192, 272, 16, 16],
      "m3.crock_big":  [224, 272, 32, 32],
      "m3.cstal_a":    [160, 304, 16, 32],
      "m3.cstal_b":    [176, 304, 16, 32],
      "m3.cstal_c":    [192, 304, 16, 32],
      "m3.cstal_d":    [208, 304, 16, 32]
    },
    fdr_village: {
      // Maison de Sorcière (Set 3 sombre ardoise/brun + pignon + cheminée + porte cintrée)
      "m3.wh_peak_l":    [320, 432, 16, 16],
      "m3.wh_peak_r":    [336, 432, 16, 16],
      "m3.chimney_cap":  [392, 128, 16, 16],
      "m3.chimney_shaft":[392, 134, 16, 10],
      "m3.win_dark":     [448, 64,  16, 16],
      "m3.win_lit":      [464, 64,  16, 16],
      "m3.win_small_l":  [464, 80,  16, 16],
      "m3.door_wood":    [432, 64,  16, 16],
      "m3.door_tall":    [32,  160, 16, 32]
    },
    fdr_interior: {
      "m3.wood_a":       [80,  0,   16, 16],
      "m3.wood_b":       [96,  0,   16, 16],
      "m3.istone_a":     [192, 0,   16, 16],
      "m3.istone_b":     [208, 0,   16, 16],
      "m3.rug_tl":       [384, 0,   16, 16],
      "m3.rug_t":        [400, 0,   16, 16],
      "m3.rug_tr":       [416, 0,   16, 16],
      "m3.rug_l":        [384, 16,  16, 16],
      "m3.rug_c":        [400, 16,  16, 16],
      "m3.rug_r":        [416, 16,  16, 16],
      "m3.rug_bl":       [384, 32,  16, 16],
      "m3.rug_b":        [400, 32,  16, 16],
      "m3.rug_br":       [416, 32,  16, 16],
      // Mobilier de la Maison de Sorcière (Z6, vérifié PIL)
      "m3.i_fireplace":  [416, 448, 32, 32],
      "m3.i_alchemy":    [400, 320, 32, 32],
      "m3.i_sideboard":  [416, 288, 32, 16],
      "m3.i_bookshelf":  [32,  320, 32, 24],
      "m3.i_shelf_a":    [320, 304, 16, 16],
      "m3.i_shelf_b":    [336, 304, 16, 16],
      "m3.i_bed_dark":   [96,  384, 32, 32],
      "m3.i_pot_plant":  [256, 304, 16, 32],
      "m3.i_bottles_a":  [320, 448, 16, 32],
      "m3.i_bottles_b":  [352, 448, 16, 32]
    },
    fdr_dungeon: {
      "m3.flag_dark_a":  [176, 0,   16, 16],
      "m3.flag_dark_b":  [192, 0,   16, 16],
      "m3.brazier_0":    [256, 320, 16, 32],
      "m3.brazier_1":    [272, 320, 16, 32],
      "m3.brazier_2":    [288, 320, 16, 32],
      "m3.brazier_3":    [304, 320, 16, 32],
      // Vasques enflammées + murs sombres de la Crypte Boss Z5 (v66, PIL)
      "m3.dbowl_0":      [256, 352, 16, 32], "m3.dbowl_1": [272, 352, 16, 32],
      "m3.dbowl_2":      [288, 352, 16, 32], "m3.dbowl_3": [304, 352, 16, 32],
      "m3.dw_tl":  [256, 32, 16, 16], "m3.dw_tm":  [272, 32, 16, 16], "m3.dw_tr":  [288, 32, 16, 16],
      "m3.dw_ml":  [256, 48, 16, 16], "m3.dw_top": [272, 48, 16, 16], "m3.dw_mr":  [288, 48, 16, 16],
      "m3.dw_fl":  [256, 64, 16, 16], "m3.dw_fm":  [272, 64, 16, 16], "m3.dw_fr":  [288, 64, 16, 16],
      "m3.dw_bl":  [256, 80, 16, 16], "m3.dw_bm":  [272, 80, 16, 16], "m3.dw_br":  [288, 80, 16, 16],
      "m3.dw_itl_t":[304, 32, 16, 16], "m3.dw_itl_b":[304, 48, 16, 16],
      "m3.dw_itr_t":[336, 32, 16, 16], "m3.dw_itr_b":[336, 48, 16, 16],
      "m3.dw_ibl": [304, 80, 16, 16], "m3.dw_ibr": [336, 80, 16, 16],
      // Dalles lisses sans quadrillage, pavés sombres, colonnes, arches & autel (v67, PIL)
      "m3.smooth_a":   [272, 0,   16, 16], "m3.smooth_b":   [288, 0,   16, 16], "m3.smooth_c": [304, 0,   16, 16],
      "m3.dcob_a":     [432, 0,   16, 16], "m3.dcob_b":     [448, 0,   16, 16],
      "m3.dcob_c":     [464, 0,   16, 16], "m3.dcob_d":     [480, 0,   16, 16],
      "m3.dcol_med":   [272, 160, 16, 32], "m3.dcol_tall":  [288, 160, 16, 32],
      "m3.darch_dark": [352, 170, 16, 16], "m3.darch_bar":  [368, 170, 16, 16],
      "m3.dsarc_b":    [32,  384, 32, 24], "m3.dped_a":     [96,  384, 16, 24], "m3.dped_b": [112, 384, 16, 24],
      "m3.raltar_0":   [256, 288, 16, 32], "m3.raltar_1":   [272, 288, 16, 32],
      "m3.raltar_2":   [288, 288, 16, 32], "m3.raltar_3":   [304, 288, 16, 32]
    },
    fdr_halloween: {
      // Accessoires lugubres de sorcière, crypte & passages (v62, vérifiés PIL)
      "m3.hw_skull_a":   [16,  0,   16, 16],
      "m3.hw_skull_b":   [32,  0,   16, 16],
      "m3.hw_web_a":     [48,  0,   16, 16],
      "m3.hw_web_b":     [0,   32,  16, 16],
      "m3.hw_pump_sm":   [0,   80,  16, 16],
      "m3.hw_pump_carv": [16,  80,  16, 16],
      "m3.hw_pump_lit":  [32,  80,  16, 16],
      "m3.hw_tomb_a":    [256, 0,   32, 32],
      "m3.hw_post_f0":   [384, 48,  16, 32],
      "m3.hw_post_f1":   [400, 48,  16, 32],
      "m3.hw_post_f2":   [416, 48,  16, 32],
      "m3.hw_post_f3":   [432, 48,  16, 32],
      "m3.hw_goth_wall":   [448, 0,   16, 16], "m3.hw_goth_win":    [496, 16,  16, 16],
      "m3.hw_bat_0":       [176, 256, 16, 16], "m3.hw_bat_1":       [192, 256, 16, 16],
      // Variantes pierre grise neutre (cimetière Z3 & crypte Z5 — v66, PIL)
      "m3.hw_tomb_g":      [256, 80,  32, 32], "m3.hw_tomb_cross_g":[288, 80,  32, 32],
      "m3.hw_tomb_orn_g":  [256, 120, 32, 40], "m3.hw_obelisk_a":   [352, 80,  16, 32],
      "m3.hw_cross_a":     [384, 80,  16, 32], "m3.hw_cross_b":     [400, 80,  16, 32],
      "m3.hw_cross_ped":   [416, 80,  16, 32], "m3.hw_goth_panel":  [448, 80,  32, 32],
      "m3.hw_goth_win_g":  [480, 80,  32, 32],
      "m3.gw_l": [480, 80, 16, 32], "m3.gw_r": [496, 80, 16, 32],
      "m3.gp_l": [448, 80, 16, 32], "m3.gp_r": [464, 80, 16, 32]
    }
  };

  // Tuiles dynamiques Maison de Sorcière 8×6 (Set 3 sombre fdr_village rows 28..31 + façade rows 22..23)
  const WITCH_COLS = [0, 1, 3, 4, 5, 6, 8, 9];
  for (let dc = 0; dc < WITCH_COLS.length; dc++) {
    const sc = WITCH_COLS[dc];
    for (let dr = 0; dr < 4; dr++) {
      SPRITE_DEFS.fdr_village["m3.wh_" + dr + "_" + dc] = [(16 + sc) * 16, (28 + dr) * 16, 16, 16];
    }
    SPRITE_DEFS.fdr_village["m3.wh_w0_" + dc] = [sc * 16, 22 * 16, 16, 16];
    SPRITE_DEFS.fdr_village["m3.wh_w1_" + dc] = [sc * 16, 23 * 16, 16, 16];
  }

  addMarshMudQuads(SPRITE_DEFS.fd_marshlands, "m3.pd_", 400, 352);
  for (let f = 0; f < 4; f++) {
    addMarshWaterQuads(SPRITE_DEFS.fd_marshlands_waters, "m3.w" + f + "_", f * 64);
  }

  let _registered = false;
  let _loadTriggered = false;
  let _activeTheme = "marais_lisiere";
  let _activeSession = null;

  function getAtlas() { return window.SpriteAtlas || null; }

  function registerSprites() {
    if (_registered) return true;
    const a = getAtlas();
    if (!a || typeof a.defineTile !== "function") return false;
    for (const sheetId in SPRITE_DEFS) {
      const defs = SPRITE_DEFS[sheetId];
      for (const key in defs) {
        const d = defs[key];
        a.defineTile(key, sheetId, d[0], d[1], d[2], d[3]);
      }
    }
    _registered = true;
    return true;
  }

  function ensureLoaded(session) {
    if (session) _activeSession = session;
    registerSprites();
    if (_loadTriggered) return;
    const ta = window.TileAtlas;
    if (!ta || typeof ta.loadFdrSheet !== "function") return;
    _loadTriggered = true;
    for (let i = 0; i < SHEETS_NEEDED.length; i++) {
      ta.loadFdrSheet(SHEETS_NEEDED[i]);
    }
  }

  function ready(key) {
    const a = getAtlas();
    return Boolean(a && a.isReady && a.isReady(key));
  }

  const _cleanCache = Object.create(null);
  const _spriteDims = Object.create(null);
  for (const _sid in SPRITE_DEFS) {
    const _defs = SPRITE_DEFS[_sid];
    for (const _k in _defs) _spriteDims[_k] = [_defs[_k][2], _defs[_k][3]];
  }

  function spr(c2d, key, dx, dy, dw, dh) {
    const a = getAtlas();
    if (!a || !a.isReady || !a.isReady(key)) return false;
    c2d.imageSmoothingEnabled = false;
    return a.drawTile(c2d, key, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  }

  /* Cache isolé +1 px transparent (anti-bavure mobile sur arbres, souches, stèles) */
  function sprClean(c2d, key, dx, dy, dw, dh) {
    const a = getAtlas();
    if (!a || !a.isReady || !a.isReady(key)) return false;
    const dims = _spriteDims[key];
    if (!dims || typeof document === "undefined") {
      return spr(c2d, key, dx, dy, dw, dh);
    }
    let entry = _cleanCache[key];
    if (!entry) {
      const sw = dims[0], sh = dims[1];
      const off = document.createElement("canvas");
      off.width = sw + 2;
      off.height = sh + 2;
      const octx = off.getContext("2d");
      if (octx) {
        octx.imageSmoothingEnabled = false;
        a.drawTile(octx, key, 1, 1, sw, sh);
        entry = { canvas: off, sw, sh };
        _cleanCache[key] = entry;
      }
    }
    if (!entry) return spr(c2d, key, dx, dy, dw, dh);
    c2d.imageSmoothingEnabled = false;
    c2d.drawImage(entry.canvas, 1, 1, entry.sw, entry.sh, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    return true;
  }

  function getMaraisDef() { return (WE.CONNECTED_BIOMES && WE.CONNECTED_BIOMES.marais) || null; }
  function setContext(themeHint, session) {
    _activeTheme = themeHint || "marais_lisiere";
    if (session) _activeSession = session;
  }
  function getLandmarks(session) {
    const s = session || _activeSession;
    return (s && s.landmarks) || null;
  }
  function inBox(r, c, b) {
    return Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  }
  function isRockyCell(themeHint, r, c) {
    const md = getMaraisDef();
    return Boolean(md && md.isAreaRockyWall && md.isAreaRockyWall(themeHint, r, c));
  }
  function getGridCell(session, r, c) {
    const s = session || _activeSession;
    const g = s && s.grid;
    if (!g || r < 0 || c < 0 || r >= g.length || c >= g[0].length) return -1;
    return g[r][c];
  }
  function isGridWall(session, r, c) {
    const v = getGridCell(session, r, c);
    return v === -1 || v === T_WALL;
  }
  function findPassageAt(session, r, c) {
    const s = session || _activeSession;
    const list = s && s.passages;
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      if (list[i].y === r && list[i].x === c) return list[i];
    }
    return null;
  }
  function getPassageDir(session, p) {
    if (!p) return "east";
    const s = session || _activeSession;
    const rows = (s && s.grid && s.grid.length) || 32;
    const cols = (s && s.grid && s.grid[0] && s.grid[0].length) || 32;
    if (p.y <= 3) return "north";
    if (p.y >= rows - 4) return "south";
    if (p.x <= 3) return "west";
    if (p.x >= cols - 4) return "east";
    return "east";
  }
  function drawSoftShadow(ctx, x, y, rx, ry, alpha) {
    ctx.fillStyle = "rgba(8, 10, 14, " + alpha + ")";
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawRadialGlow(ctx, x, y, rad, rgb, alpha) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, "rgba(" + rgb + "," + alpha.toFixed(2) + ")");
    g.addColorStop(0.55, "rgba(" + rgb + "," + (alpha * 0.42).toFixed(2) + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  function isBorderExitOpening(session, r, c) {
    const s = session || _activeSession;
    const list = s && s.passages;
    const g = s && s.grid;
    if (!list || !g) return null;
    const rows = g.length, cols = g[0].length;
    let sideHit = null;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p.kind === "terrier" || p.kind === "galerie" || p.kind === "cabane_entry" || p.kind === "cabane_exit") continue;
      if (p.y <= 2 && r < p.y && Math.abs(c - p.x) <= 1) {
        if (c === p.x) return { p, dir: "north", center: true };
        sideHit = { p, dir: "north", center: false };
      } else if (p.y >= rows - 3 && r > p.y && Math.abs(c - p.x) <= 1) {
        if (c === p.x) return { p, dir: "south", center: true };
        sideHit = { p, dir: "south", center: false };
      } else if (p.x <= 2 && c < p.x && Math.abs(r - p.y) <= 1) {
        if (r === p.y) return { p, dir: "west", center: true };
        sideHit = { p, dir: "west", center: false };
      } else if (p.x >= cols - 3 && c > p.x && Math.abs(r - p.y) <= 1) {
        if (r === p.y) return { p, dir: "east", center: true };
        sideHit = { p, dir: "east", center: false };
      }
    }
    return sideHit;
  }
  function isPathConn(session, r, c) {
    const s = session || _activeSession;
    const g = s && s.grid;
    if (!g) return false;
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length) return true;
    if (isPathTile(g[r][c])) return true;
    return Boolean(isBorderExitOpening(s, r, c));
  }
  function isWaterConn(session, r, c, themeHint) {
    const s = session || _activeSession;
    const g = s && s.grid;
    if (!g) return false;
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length) return false;
    const v = g[r][c];
    if (v === T_HAZARD || v === T_BRIDGE) return true;
    // Sur Ravine Z4, relier visuellement le pied de falaise Nord des cascades à la rivière
    if (themeHint === "marais_ravine" && r === 11 && ((c >= 4 && c <= 5) || (c >= 26 && c <= 27))) return true;
    return false;
  }

  /* ==========================================================================
     AUTOTILING 4 QUADRANTS (SOL BOUE & EAU DE MARAIS FLUIDE)
     ========================================================================== */
  function drawAutotile4Quad(ctx, sx, sy, prefix, n, s, w, e, nw, ne, sw, se) {
    const qTL = (!n && !w) ? "tl" : (!n ? "t_l" : (!w ? "l_t" : (!nw ? "i_nw" : "c_tl")));
    const qTR = (!n && !e) ? "tr" : (!n ? "t_r" : (!e ? "r_t" : (!ne ? "i_ne" : "c_tr")));
    const qBL = (!s && !w) ? "bl" : (!s ? "b_l" : (!w ? "l_b" : (!sw ? "i_sw" : "c_bl")));
    const qBR = (!s && !e) ? "br" : (!s ? "b_r" : (!e ? "r_b" : (!se ? "i_se" : "c_br")));
    spr(ctx, prefix + qTL, sx,           sy,           HALF_PX, HALF_PX);
    spr(ctx, prefix + qTR, sx + HALF_PX, sy,           HALF_PX, HALF_PX);
    spr(ctx, prefix + qBL, sx,           sy + HALF_PX, HALF_PX, HALF_PX);
    spr(ctx, prefix + qBR, sx + HALF_PX, sy + HALF_PX, HALF_PX, HALF_PX);
  }

  function drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint) {
    const h = tileHash(r, c, 31);
    if (themeHint === "marais_sanctuaire") {
      const lm = getLandmarks();
      if (lm && lm.cryptFloor && inBox(r, c, lm.cryptFloor)) {
        const sk = ["m3.smooth_a", "m3.smooth_b", "m3.smooth_c"][h % 3];
        spr(ctx, sk, sx, sy, TILE_PX, TILE_PX);
        ctx.fillStyle = "rgba(14, 20, 24, 0.56)";
        ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
        if (lm.cryptDais && inBox(r, c, lm.cryptDais)) {
          const dk = ["m3.dcob_a", "m3.dcob_b", "m3.dcob_c", "m3.dcob_d"][h & 3];
          spr(ctx, dk, sx, sy, TILE_PX, TILE_PX);
          ctx.fillStyle = "rgba(16, 26, 26, 0.44)";
          ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
          const d = lm.cryptDais;
          if (c === d.x0) {
            ctx.fillStyle = "rgba(8, 12, 14, 0.45)";
            ctx.fillRect(sx, sy, 4, TILE_PX);
            ctx.fillStyle = "rgba(165, 190, 180, 0.18)";
            ctx.fillRect(sx + 4, sy, 2, TILE_PX);
            ctx.fillRect(sx + 9, sy, 2, TILE_PX);
          }
          if (r === d.y0) { ctx.fillStyle = "rgba(165, 190, 180, 0.16)"; ctx.fillRect(sx, sy, TILE_PX, 2); }
          if (r === d.y1) { ctx.fillStyle = "rgba(6, 10, 12, 0.45)"; ctx.fillRect(sx, sy + TILE_PX - 3, TILE_PX, 3); }
        }
        if (r === lm.cryptFloor.y0) { ctx.fillStyle = "rgba(6, 8, 12, 0.42)"; ctx.fillRect(sx, sy, TILE_PX, 7); }
        if (c === lm.cryptFloor.x1) { ctx.fillStyle = "rgba(6, 8, 12, 0.30)"; ctx.fillRect(sx + TILE_PX - 5, sy, 5, TILE_PX); }
        return;
      }
    }
    if (themeHint === "marais_cypres") {
      const lm = getLandmarks();
      const cz = lm && lm.cemeteryZones;
      if (cz) {
        for (let i = 0; i < cz.length; i++) {
          if (inBox(r, c, cz[i])) {
            spr(ctx, (h & 1) ? "m3.cobble_a" : "m3.cobble_b", sx, sy, TILE_PX, TILE_PX);
            return;
          }
        }
      }
    }
    const keys = ["m3.floor_a", "m3.floor_b", "m3.floor_c", "m3.floor_d", "m3.floor_e"];
    spr(ctx, keys[h % keys.length], sx, sy, TILE_PX, TILE_PX);
  }

  function drawMarshPath(ctx, sx, sy, r, c, themeHint, session) {
    if (themeHint === "marais_sanctuaire") {
      const lm = getLandmarks(session);
      if (lm && lm.cryptAisle && inBox(r, c, lm.cryptAisle)) {
        const h = tileHash(r, c, 73);
        const dk = ["m3.dcob_a", "m3.dcob_b", "m3.dcob_c", "m3.dcob_d"][h & 3];
        spr(ctx, dk, sx, sy, TILE_PX, TILE_PX);
        ctx.fillStyle = "rgba(18, 30, 28, 0.46)";
        ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
        if (r === lm.cryptAisle.y0) {
          ctx.fillStyle = "rgba(150, 175, 165, 0.18)";
          ctx.fillRect(sx, sy, TILE_PX, 2);
          ctx.fillStyle = "rgba(8, 12, 14, 0.32)";
          ctx.fillRect(sx, sy + 2, TILE_PX, 1);
        }
        if (r === lm.cryptAisle.y1) {
          ctx.fillStyle = "rgba(8, 12, 14, 0.36)";
          ctx.fillRect(sx, sy + TILE_PX - 3, TILE_PX, 2);
          ctx.fillStyle = "rgba(150, 175, 165, 0.14)";
          ctx.fillRect(sx, sy + TILE_PX - 1, TILE_PX, 1);
        }
        return;
      }
    }
    const n  = isPathConn(session, r - 1, c);
    const s  = isPathConn(session, r + 1, c);
    const w  = isPathConn(session, r, c - 1);
    const e  = isPathConn(session, r, c + 1);
    const nw = isPathConn(session, r - 1, c - 1);
    const ne = isPathConn(session, r - 1, c + 1);
    const sw = isPathConn(session, r + 1, c - 1);
    const se = isPathConn(session, r + 1, c + 1);
    drawAutotile4Quad(ctx, sx, sy, "m3.pd_", n, s, w, e, nw, ne, sw, se);
    if (n && s && w && e) {
      const h = tileHash(r, c, 19);
      if ((h & 7) === 0) spr(ctx, "m3.mud_b", sx, sy, TILE_PX, TILE_PX);
    }
  }

  function drawMarshWater(ctx, sx, sy, r, c, t, themeHint, session) {
    const n  = isWaterConn(session, r - 1, c, themeHint);
    const s  = isWaterConn(session, r + 1, c, themeHint);
    const w  = isWaterConn(session, r, c - 1, themeHint);
    const e  = isWaterConn(session, r, c + 1, themeHint);
    const nw = isWaterConn(session, r - 1, c - 1, themeHint);
    const ne = isWaterConn(session, r - 1, c + 1, themeHint);
    const sw = isWaterConn(session, r + 1, c - 1, themeHint);
    const se = isWaterConn(session, r + 1, c + 1, themeHint);
    const frame = Math.floor(t * 2.4) & 3;
    drawAutotile4Quad(ctx, sx, sy, "m3.w" + frame + "_", n, s, w, e, nw, ne, sw, se);

    // Bulles de gaz animées sur tuiles d'eau intérieures
    if (n && s && w && e) {
      const h = tileHash(r, c, 107);
      if ((h % 13) === 0) {
        const bf = Math.floor(t * 3.4 + (h & 3)) & 3;
        spr(ctx, "m3.abub_" + bf, sx + 4, sy + 4, 24, 24);
      } else if ((h % 19) === 1 && themeHint !== "marais_crypte") {
        // Roseaux d'eau ondulants
        const rf = Math.floor(t * 2.2 + (h & 3)) % 3;
        spr(ctx, "m3.areed_" + rf, sx + 2, sy + 2, 28, 28);
      }
    }
    // Écume sombre au pied des cascades en Z4
    if (themeHint === "marais_ravine" && r === 12 && ((c >= 4 && c <= 5) || (c >= 26 && c <= 27))) {
      const bf = Math.floor(t * 5.0 + c) & 3;
      spr(ctx, "m3.abub_" + bf, sx, sy - 4, TILE_PX, TILE_PX);
    }
  }

  /* Ponts bois natifs FD_Marshlands (tablier plein continu + culées 5 px + poteaux d'ancrage) */
  function drawMarshBridge(ctx, sx, sy, r, c, t, themeHint, session) {
    const g = session && session.grid;
    const isB = (rr, cc) => Boolean(g && rr >= 0 && cc >= 0 && rr < g.length && cc < g[0].length && g[rr][cc] === T_BRIDGE);
    const isW = (rr, cc) => getGridCell(session, rr, cc) === T_HAZARD;
    const bN = isB(r - 1, c), bS = isB(r + 1, c), bW = isB(r, c - 1), bE = isB(r, c + 1);
    const wN = isW(r - 1, c), wS = isW(r + 1, c), wW = isW(r, c - 1), wE = isW(r, c + 1);

    let spanH = 1, spanV = 1;
    for (let k = 1; k <= 6 && isB(r, c - k); k++) spanH++;
    for (let k = 1; k <= 6 && isB(r, c + k); k++) spanH++;
    for (let k = 1; k <= 6 && isB(r - k, c); k++) spanV++;
    for (let k = 1; k <= 6 && isB(r + k, c); k++) spanV++;
    const isHorz = (themeHint === "marais_sanctuaire") ? true
                 : (themeHint === "marais_ravine" || themeHint === "marais_crypte") ? false
                 : (spanH !== spanV ? spanH > spanV : ((wN || wS) && !(wW || wE)));

    const hasWater = wN || wS || wW || wE;
    if (hasWater || (isHorz ? (bW && bE) : (bN && bS))) {
      drawMarshWater(ctx, sx, sy, r, c, t, themeHint, session);
    }

    ctx.fillStyle = "rgba(8, 16, 14, 0.36)";
    if (isHorz) {
      ctx.fillRect(sx - (!bW ? 3 : 0), sy + 4, TILE_PX + (!bW ? 3 : 0) + (!bE ? 3 : 0), TILE_PX - 2);
    } else {
      ctx.fillRect(sx + (!bW ? 2 : 0), sy - (!bN ? 2 : 0), TILE_PX - (!bW ? 2 : 0) - (!bE ? 2 : 0), TILE_PX + (!bN ? 2 : 0) + (!bS ? 4 : 0));
    }

    if (isHorz) {
      const isSingleRow = !bN && !bS;
      const extL = !bW ? 5 : 0;
      const extR = !bE ? 5 : 0;
      const dx = sx - extL, dw = TILE_PX + extL + extR;
      if (isSingleRow) {
        spr(ctx, "m3.hbr_1t", dx, sy, dw, 16);
        spr(ctx, "m3.hbr_1b", dx, sy + 16, dw, 16);
      } else {
        const rowKey = !bN ? "t" : (!bS ? "b" : "m");
        spr(ctx, "m3.hbr_" + rowKey + "m", dx, sy, dw, TILE_PX);
      }
      if (!bW && (!bN || isSingleRow)) {
        ctx.fillStyle = "#261914"; ctx.fillRect(dx, sy + 1, 6, 8);
        ctx.fillStyle = "#7a5b47"; ctx.fillRect(dx + 1, sy + 2, 4, 3);
      }
      if (!bW && (!bS || isSingleRow)) {
        ctx.fillStyle = "#261914"; ctx.fillRect(dx, sy + TILE_PX - 9, 6, 8);
        ctx.fillStyle = "#7a5b47"; ctx.fillRect(dx + 1, sy + TILE_PX - 8, 4, 3);
      }
      if (!bE && (!bN || isSingleRow)) {
        ctx.fillStyle = "#261914"; ctx.fillRect(dx + dw - 6, sy + 1, 6, 8);
        ctx.fillStyle = "#7a5b47"; ctx.fillRect(dx + dw - 5, sy + 2, 4, 3);
      }
      if (!bE && (!bS || isSingleRow)) {
        ctx.fillStyle = "#261914"; ctx.fillRect(dx + dw - 6, sy + TILE_PX - 9, 6, 8);
        ctx.fillStyle = "#7a5b47"; ctx.fillRect(dx + dw - 5, sy + TILE_PX - 8, 4, 3);
      }
    } else {
      const isSingleCol = !bW && !bE;
      const extT = !bN ? 5 : 0;
      const extB = !bS ? 5 : 0;
      const dy = sy - extT, dh = TILE_PX + extT + extB;
      if (isSingleCol) {
        spr(ctx, "m3.vbr_1l", sx, dy, 16, dh);
        spr(ctx, "m3.vbr_1r", sx + 16, dy, 16, dh);
      } else {
        const colKey = !bW ? "l" : (!bE ? "r" : "m");
        spr(ctx, "m3.vbr_m" + colKey, sx, dy, TILE_PX, dh);
      }
      if (!bN && (!bW || !bE || isSingleCol)) {
        const px = !bW ? sx + 1 : sx + TILE_PX - 7;
        ctx.fillStyle = "#261914"; ctx.fillRect(px, dy, 6, 8);
        ctx.fillStyle = "#7a5b47"; ctx.fillRect(px + 1, dy + 1, 4, 3);
        if (isSingleCol) {
          ctx.fillStyle = "#261914"; ctx.fillRect(sx + TILE_PX - 7, dy, 6, 8);
          ctx.fillStyle = "#7a5b47"; ctx.fillRect(sx + TILE_PX - 6, dy + 1, 4, 3);
        }
      }
      if (!bS && (!bW || !bE || isSingleCol)) {
        const px = !bW ? sx + 1 : sx + TILE_PX - 7;
        ctx.fillStyle = "#261914"; ctx.fillRect(px, dy + dh - 8, 6, 8);
        ctx.fillStyle = "#7a5b47"; ctx.fillRect(px + 1, dy + dh - 7, 4, 3);
        if (isSingleCol) {
          ctx.fillStyle = "#261914"; ctx.fillRect(sx + TILE_PX - 7, dy + dh - 8, 6, 8);
          ctx.fillStyle = "#7a5b47"; ctx.fillRect(sx + TILE_PX - 6, dy + dh - 7, 4, 3);
        }
      }
    }
  }

  /* ==========================================================================
     DÉCORS AU SOL, ROSEAUX HAUTS, BOUCHE DE CRYPTE & PASSAGES
     ========================================================================== */
  function drawMarshGroundDecal(ctx, sx, sy, r, c, tile, themeHint, session, t) {
    const lm = getLandmarks(session);
    // Remous et écume d'impact au pied des cascades Z4 (r=12)
    if (themeHint === "marais_ravine" && lm && lm.waterfallSplash) {
      for (let i = 0; i < lm.waterfallSplash.length; i++) {
        const sp = lm.waterfallSplash[i];
        if (sp.x === c && sp.y === r) {
          const ph = (t * 2.4 + i * 0.37) % 1;
          const ph2 = (ph + 0.5) % 1;
          ctx.save();
          // Halo d'écume et brume d'impact au pied de la grande cascade
          const g = ctx.createRadialGradient(sx + 16, sy + 5, 2, sx + 16, sy + 8, 20);
          g.addColorStop(0, "rgba(236, 253, 245, 0.62)");
          g.addColorStop(0.45, "rgba(134, 214, 192, 0.34)");
          g.addColorStop(1, "rgba(28, 58, 54, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(sx + 16, sy + 7, 18, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          // Double onde concentrique fluide
          ctx.strokeStyle = "rgba(236, 253, 245, " + ((1 - ph) * 0.58).toFixed(2) + ")";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(sx + 16, sy + 8, 4 + ph * 12, 2 + ph * 6, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "rgba(190, 242, 224, " + ((1 - ph2) * 0.44).toFixed(2) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(sx + 16, sy + 8, 4 + ph2 * 12, 2 + ph2 * 6, 0, 0, Math.PI * 2);
          ctx.stroke();
          // Nuages de brume flottants à la jonction chute/rivière
          const drift = Math.sin(t * 2.2 + i * 1.7) * 3;
          ctx.fillStyle = "rgba(236, 253, 245, 0.42)";
          ctx.beginPath();
          ctx.ellipse(sx + 10 + drift, sy + 3, 7, 3.5, 0, 0, Math.PI * 2);
          ctx.ellipse(sx + 22 - drift * 0.8, sy + 4, 6.5, 3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          return;
        }
      }
    }
    // Bouillonnements toxiques placés en landmarks
    if (lm && lm.bubblingVents) {
      for (let i = 0; i < lm.bubblingVents.length; i++) {
        const v = lm.bubblingVents[i];
        if (v.x === c && v.y === r) {
          const f = Math.floor(t * 3.8 + i) & 3;
          sprClean(ctx, "m3.avent_" + f, sx + 2, sy + 2, 28, 28);
          return;
        }
      }
    }
    if (themeHint === "marais_tourbiere" && lm && lm.cabin) {
      if (r === lm.cabin.y1 + 1 && c >= lm.cabin.x0 && c <= lm.cabin.x1) {
        ctx.fillStyle = "rgba(8, 10, 12, 0.28)";
        ctx.fillRect(sx, sy, TILE_PX, 5);
      }
      if (WE.MARAIS_BUILDINGS && WE.MARAIS_BUILDINGS.drawWitchHouseThreshold &&
          WE.MARAIS_BUILDINGS.drawWitchHouseThreshold(ctx, sx, sy, r, c, lm.cabin)) {
        return;
      }
    }
    if (themeHint === "marais_lisiere" && (tile === T_FLOOR || tile === T_PATH)) {
      // Finitions au pied du promontoire de la Crypte (ombres d'ancrage, éboulis fins, touffes & infiltration)
      if ((r === 34 && (c === 10 || c === 11)) || (r === 35 && (c === 17 || c === 18 || c === 19))) {
        const g = ctx.createLinearGradient(sx, sy, sx, sy + 12);
        g.addColorStop(0, "rgba(6, 10, 8, 0.34)");
        g.addColorStop(1, "rgba(6, 10, 8, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(sx, sy, TILE_PX, 12);
        if (r === 35 && c === 19) {
          ctx.fillStyle = "rgba(18, 42, 38, 0.42)";
          ctx.beginPath();
          ctx.ellipse(sx + 18, sy + 18, 9, 4.5, -0.15, 0, Math.PI * 2);
          ctx.fill();
        }
        sprClean(ctx, (c === 11 || c === 18) ? "m3.tuft_2" : "m3.tuft_0", sx + 4, sy + 6, 22, 20);
        if (c === 10 || c === 18) {
          sprClean(ctx, c === 10 ? "m3.pebble_a" : "m3.pebble_b", sx + 14, sy + 12, 14, 12);
        }
        return;
      }
      if (r === 36 && (c === 13 || c === 15)) {
        const g = ctx.createLinearGradient(sx, sy, sx, sy + 10);
        g.addColorStop(0, "rgba(6, 10, 8, 0.30)");
        g.addColorStop(1, "rgba(6, 10, 8, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(sx, sy, TILE_PX, 10);
        sprClean(ctx, c === 13 ? "m3.pebble_a" : "m3.pebble_b", sx + 6, sy + 6, 18, 16);
        sprClean(ctx, c === 13 ? "m3.tuft_3" : "m3.tuft_0", sx + 12, sy + 12, 20, 18);
        return;
      }
      if (r === 36 && c === 14) {
        // Seuil dallé moussu + halo humide discret devant la bouche de la Crypte (14,35)
        const mg = ctx.createRadialGradient(sx + 16, sy + 4, 2, sx + 16, sy + 10, 18);
        mg.addColorStop(0, "rgba(86, 142, 78, 0.18)");
        mg.addColorStop(1, "rgba(86, 142, 78, 0)");
        ctx.fillStyle = mg;
        ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
        sprClean(ctx, "m3.step_a", sx + 2, sy + 2, 16, 14);
        sprClean(ctx, "m3.step_b", sx + 15, sy + 6, 15, 14);
        return;
      }
    }
    if (tile === T_FLOOR && themeHint !== "marais_crypte" && !(themeHint === "marais_sanctuaire" && lm && lm.cryptFloor && inBox(r, c, lm.cryptFloor))) {
      const h = tileHash(r, c, 211);
      if ((h % 11) === 0) {
        spr(ctx, "m3.tuft_" + (h & 3), sx + 4, sy + 4, 24, 24);
      } else if ((h % 23) === 2) {
        spr(ctx, (h & 1) ? "m3.pebble_a" : "m3.pebble_b", sx + 6, sy + 6, 20, 20);
      } else if ((h % 31) === 5 && themeHint !== "marais_crypte") {
        spr(ctx, (h & 1) ? "m3.step_a" : "m3.step_b", sx + 4, sy + 4, 24, 24);
      }
    }
    // Détails organiques au sol de la Grotte Z2 (flaques d'infiltration, mousse, éclats, toiles d'angles, ossements)
    if (themeHint === "marais_crypte" && (tile === T_FLOOR || tile === T_PATH)) {
      const ff = lm && lm.funeraryFloor;
      const inFun = Boolean(ff && inBox(r, c, ff));
      const h2 = tileHash(r, c, 733);
      if (inFun) {
        if ((h2 % 7) === 0) {
          ctx.fillStyle = "rgba(42, 74, 52, 0.24)";
          ctx.fillRect(sx + 4 + (h2 % 12), sy + 18 + ((h2 >> 3) % 8), 11, 4);
        }
      } else if (tile === T_FLOOR) {
        const wN = isGridWall(session, r - 1, c);
        const wW = isGridWall(session, r, c - 1);
        const wE = isGridWall(session, r, c + 1);
        if (wN && wW && (h2 % 3) !== 2) {
          sprClean(ctx, "m3.hw_web_a", sx + 1, sy + 1, 18, 18);
        } else if (wN && wE && (h2 % 3) !== 2) {
          sprClean(ctx, "m3.hw_web_b", sx + 13, sy + 1, 18, 18);
        } else if ((h2 % 13) === 3) {
          ctx.save();
          ctx.fillStyle = "rgba(18, 42, 40, 0.56)";
          ctx.beginPath();
          ctx.ellipse(sx + 16, sy + 17, 10 + (h2 % 4), 5 + ((h2 >> 2) % 3), 0.15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "rgba(110, 195, 168, 0.20)";
          ctx.fillRect(sx + 11, sy + 15, 7, 2);
          ctx.restore();
        } else if ((h2 % 19) === 7) {
          sprClean(ctx, (h2 & 1) ? "m3.hw_skull_a" : "m3.hw_skull_b", sx + 8, sy + 10, 14, 14);
        } else if ((h2 % 11) === 4) {
          ctx.fillStyle = "rgba(38, 28, 22, 0.44)";
          ctx.fillRect(sx + 7 + (h2 % 9), sy + 11 + ((h2 >> 3) % 8), 6, 3);
          ctx.fillStyle = "rgba(130, 98, 78, 0.36)";
          ctx.fillRect(sx + 7 + (h2 % 9), sy + 10 + ((h2 >> 3) % 8), 5, 2);
          ctx.fillStyle = "rgba(38, 28, 22, 0.36)";
          ctx.fillRect(sx + 17 + ((h2 >> 2) % 6), sy + 20 + ((h2 >> 4) % 5), 4, 2);
        }
        if (r >= 19 && (h2 % 5) === 1) {
          ctx.fillStyle = "rgba(52, 86, 48, 0.34)";
          ctx.fillRect(sx + 5 + (h2 % 12), sy + 6 + ((h2 >> 2) % 14), 10, 5);
          ctx.fillStyle = "rgba(92, 134, 62, 0.22)";
          ctx.fillRect(sx + 7 + (h2 % 10), sy + 7 + ((h2 >> 2) % 12), 6, 3);
        }
      }
    }
  }

  function drawMarshTallGrass(ctx, sx, sy, r, c, t, pDx, pDy, mov) {
    // Tuile dense ancrée pixel-exact (zéro glissement / zéro fente / zéro saut au centre)
    spr(ctx, "m3.tgrass_em", sx, sy, TILE_PX, TILE_PX);
    const h = tileHash(r, c, 97);
    if ((h & 3) === 0) {
      const dist = Math.hypot(pDx || 0, pDy || 0);
      const prox = dist < 0.85 ? Math.max(0, 1 - dist / 0.85) : 0;
      const rustle = prox > 0 ? Math.sin(t * (mov ? 17 : 6) + c * 1.9 + r * 1.3) * (mov ? 1.8 : 0.45) * prox : 0;
      const breeze = Math.sin(t * 2.0 + r * 0.45 + c * 0.65) * 0.9;
      const ox = Math.round(breeze * 0.5 + rustle * 0.65);
      const rf = Math.floor(t * 2.4 + (h & 3)) % 3;
      spr(ctx, "m3.areed_" + rf, sx + 4 + ox, sy - 4, 24, 24);
    }
    return true;
  }

  function drawMarshTallGrassFg(ctx, sx, sy, r, c, t, pDx, pDy, mov) {
    // Brins organiques devant les pieds (aligné Prairie/Forêt : zéro bloc rectangulaire opaque)
    const rustle = Math.sin(t * (mov ? 18 : 6) + c * 1.7 + r) * (mov ? 2.0 : 0.45);
    const breeze = Math.sin(t * 2.1 + c * 0.65 + r * 0.45) * 1.0;
    const blades = [
      [7, 29, 8.5, breeze - 2.3 - rustle],
      [12, 30, 7.0, breeze - 1.2 - rustle * 0.8],
      [20, 30, 7.0, breeze + 1.2 + rustle * 0.8],
      [25, 29, 8.5, breeze + 2.3 + rustle]
    ];
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.lineCap = "round";
    for (let i = 0; i < blades.length; i++) {
      const b = blades[i];
      ctx.strokeStyle = (i === 0 || i === 3) ? "#16463a" : "#4c8a62";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx + b[0], sy + b[1]);
      ctx.quadraticCurveTo(sx + b[0] + b[3] * 0.45, sy + b[1] - b[2] * 0.55, sx + b[0] + b[3], sy + b[1] - b[2]);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  function drawMarshTrailGate(ctx, sx, sy, t, dir) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
    ctx.save();

    const cx = sx + 16, cy = sy + 16;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 17);
    grad.addColorStop(0, "rgba(217, 249, 157, " + (0.38 + 0.14 * pulse).toFixed(2) + ")");
    grad.addColorStop(0.6, "rgba(132, 204, 22, " + (0.20 + 0.08 * pulse).toFixed(2) + ")");
    grad.addColorStop(1, "rgba(74, 222, 128, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();

    const bob = Math.sin(t * 3.4) * 2.2;
    ctx.strokeStyle = "rgba(236, 252, 203, " + (0.78 + 0.20 * pulse).toFixed(2) + ")";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (let k = 0; k < 2; k++) {
      const d = k * 5;
      ctx.globalAlpha = k === 0 ? 1.0 : 0.55;
      ctx.beginPath();
      if (dir === "north") {
        ctx.moveTo(cx - 6, cy + 4 + d - bob); ctx.lineTo(cx, cy - 2 + d - bob); ctx.lineTo(cx + 6, cy + 4 + d - bob);
      } else if (dir === "south") {
        ctx.moveTo(cx - 6, cy - 4 - d + bob); ctx.lineTo(cx, cy + 2 - d + bob); ctx.lineTo(cx + 6, cy - 4 - d + bob);
      } else if (dir === "west") {
        ctx.moveTo(cx + 4 + d - bob, cy - 6); ctx.lineTo(cx - 2 + d - bob, cy); ctx.lineTo(cx + 4 + d - bob, cy + 6);
      } else {
        ctx.moveTo(cx - 4 - d + bob, cy - 6); ctx.lineTo(cx + 2 - d + bob, cy); ctx.lineTo(cx - 4 - d + bob, cy + 6);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCryptMouthEntrance(ctx, sx, sy, t) {
    // Arche rocheuse profonde avec renfoncement stratifié, lierres pendants & seuil dallé (Z0)
    ctx.save();
    spr(ctx, "m3.cliff_bm", sx, sy, TILE_PX, TILE_PX);
    // Ombre portée douce du porche sur la tourbe
    drawSoftShadow(ctx, sx + 16, sy + TILE_PX + 1, 22, 6, 0.42);
    // Cavité stratifiée (3 profondeurs)
    ctx.fillStyle = "#151b16";
    ctx.beginPath();
    ctx.arc(sx + 16, sy + 12, 16, Math.PI, 0);
    ctx.lineTo(sx + 32, sy + TILE_PX);
    ctx.lineTo(sx, sy + TILE_PX);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#090d0a";
    ctx.beginPath();
    ctx.arc(sx + 16, sy + 14, 13, Math.PI, 0);
    ctx.lineTo(sx + 29, sy + TILE_PX);
    ctx.lineTo(sx + 3, sy + TILE_PX);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#030504";
    ctx.beginPath();
    ctx.arc(sx + 16, sy + 15, 9.5, Math.PI, 0);
    ctx.lineTo(sx + 25.5, sy + TILE_PX - 4);
    ctx.lineTo(sx + 6.5, sy + TILE_PX - 4);
    ctx.closePath();
    ctx.fill();
    // Arche native du tileset marais + pierres d'ancrage latérales
    spr(ctx, "m3.cave_arch", sx - 16, sy - 14, 64, 48);
    // Mousse & racines pendantes sur la clé de voûte
    ctx.fillStyle = "rgba(42, 68, 36, 0.72)";
    ctx.fillRect(sx + 6, sy - 4, 4, 7);
    ctx.fillRect(sx + 13, sy - 6, 3, 9);
    ctx.fillRect(sx + 22, sy - 4, 4, 6);
    ctx.fillStyle = "rgba(74, 112, 54, 0.55)";
    ctx.fillRect(sx + 7, sy - 4, 2, 5);
    ctx.fillRect(sx + 14, sy - 5, 1.5, 6);
    // Marches de pierre usées en descente
    ctx.fillStyle = "#2f3830";
    ctx.fillRect(sx + 5, sy + TILE_PX - 6, TILE_PX - 10, 3);
    ctx.fillStyle = "#1c231d";
    ctx.fillRect(sx + 7, sy + TILE_PX - 3, TILE_PX - 14, 3);
    ctx.fillStyle = "rgba(105, 128, 96, 0.28)";
    ctx.fillRect(sx + 6, sy + TILE_PX - 6, TILE_PX - 12, 1);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
    const g = ctx.createRadialGradient(sx + 16, sy + 20, 2, sx + 16, sy + 20, 20);
    g.addColorStop(0, "rgba(163, 230, 53, " + (0.34 + 0.14 * pulse).toFixed(2) + ")");
    g.addColorStop(0.55, "rgba(74, 222, 128, " + (0.14 + 0.06 * pulse).toFixed(2) + ")");
    g.addColorStop(1, "rgba(20, 83, 45, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx + 16, sy + 20, 20, 0, Math.PI * 2);
    ctx.fill();
    const bob = Math.sin(t * 3.2) * 1.8;
    ctx.strokeStyle = "rgba(217, 249, 157, " + (0.74 + 0.22 * pulse).toFixed(2) + ")";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(sx + 11, sy + 25 - bob);
    ctx.lineTo(sx + 16, sy + 19 - bob);
    ctx.lineTo(sx + 21, sy + 25 - bob);
    ctx.stroke();
    ctx.restore();
  }

  function drawCryptSouthExitThreshold(ctx, sx, sy, t) {
    // Seuil lumineux de sortie au Sud de la Crypte Z2 (marches + faisceau du marais + double chevron Sud)
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    ctx.save();
    ctx.fillStyle = "#313731";
    ctx.fillRect(sx + 2, sy + 14, TILE_PX - 4, 16);
    ctx.fillStyle = "#4b5449";
    ctx.fillRect(sx + 4, sy + 16, TILE_PX - 8, 4);
    ctx.fillRect(sx + 4, sy + 23, TILE_PX - 8, 4);
    const cone = ctx.createLinearGradient(sx, sy + TILE_PX + 4, sx, sy - 16);
    cone.addColorStop(0, "rgba(217, 249, 157, " + (0.62 + 0.14 * pulse).toFixed(2) + ")");
    cone.addColorStop(0.55, "rgba(132, 204, 22, " + (0.24 + 0.08 * pulse).toFixed(2) + ")");
    cone.addColorStop(1, "rgba(74, 222, 128, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(sx + 3, sy + TILE_PX);
    ctx.lineTo(sx + TILE_PX - 3, sy + TILE_PX);
    ctx.lineTo(sx + TILE_PX + 8, sy - 14);
    ctx.lineTo(sx - 8, sy - 14);
    ctx.closePath();
    ctx.fill();
    const bob = Math.sin(t * 3.2) * 1.8;
    ctx.strokeStyle = "rgba(236, 252, 203, " + (0.80 + 0.18 * pulse).toFixed(2) + ")";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + 10 + bob);
    ctx.lineTo(sx + 16, sy + 16 + bob);
    ctx.lineTo(sx + 22, sy + 10 + bob);
    ctx.moveTo(sx + 11, sy + 17 + bob);
    ctx.lineTo(sx + 16, sy + 22 + bob);
    ctx.lineTo(sx + 21, sy + 17 + bob);
    ctx.stroke();
    ctx.restore();
  }

  function drawMarshPassage(ctx, sx, sy, r, c, t, themeHint, session) {
    const p = findPassageAt(session, r, c);
    if (!p) return false;
    if (themeHint === "marais_lisiere" && p.kind === "galerie") {
      drawCryptMouthEntrance(ctx, sx, sy, t);
      return true;
    }
    if (themeHint === "marais_crypte" && p.kind === "terrier") {
      drawCryptSouthExitThreshold(ctx, sx, sy, t);
      return true;
    }
    if (p.kind === "cabane_entry") {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
      if (!spr(ctx, "m3.door_tall", sx, sy - 12, TILE_PX, TILE_PX + 12)) {
        spr(ctx, "m3.door_wood", sx, sy - 4, TILE_PX, TILE_PX + 4);
      }
      ctx.save();
      ctx.fillStyle = "rgba(18, 12, 28, 0.42)";
      ctx.fillRect(sx + 2, sy - 10, TILE_PX - 4, TILE_PX + 8);
      const sg = ctx.createLinearGradient(sx, sy + TILE_PX, sx, sy + 10);
      sg.addColorStop(0, "rgba(163, 230, 53, " + (0.36 + 0.14 * pulse).toFixed(2) + ")");
      sg.addColorStop(0.6, "rgba(168, 85, 247, " + (0.18 + 0.08 * pulse).toFixed(2) + ")");
      sg.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(sx + 3, sy + 10, TILE_PX - 6, TILE_PX - 10);
      ctx.restore();
      return true;
    }
    if (p.kind === "cabane_exit") {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
      ctx.save();
      const grad = ctx.createLinearGradient(sx, sy + TILE_PX, sx, sy);
      grad.addColorStop(0, "rgba(163, 230, 53, " + (0.36 + 0.12 * pulse).toFixed(2) + ")");
      grad.addColorStop(1, "rgba(163, 230, 53, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
      const bob = Math.sin(t * 3.0) * 1.8;
      ctx.strokeStyle = "rgba(217, 249, 157, " + (0.72 + 0.22 * pulse).toFixed(2) + ")";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(sx + 10, sy + 12 + bob);
      ctx.lineTo(sx + 16, sy + 19 + bob);
      ctx.lineTo(sx + 22, sy + 12 + bob);
      ctx.stroke();
      ctx.restore();
      return true;
    }
    drawMarshTrailGate(ctx, sx, sy, t, getPassageDir(session, p));
    return true;
  }

  function drawMarshCliffTile(ctx, sx, sy, r, c, themeHint, session, t) {
    // 1. Z4 Ravine : Massifs cascades NW & NE (y=0..11, déporté)
    if (themeHint === "marais_ravine" && ((c >= 0 && c <= 6) || (c >= 25 && c <= 31)) && r >= 0 && r <= 11) {
      if (WE.MARAIS_BUILDINGS && WE.MARAIS_BUILDINGS.drawRavineCascadeCliffTile) {
        return WE.MARAIS_BUILDINGS.drawRavineCascadeCliffTile(ctx, sx, sy, r, c, themeHint, t);
      }
    }

    // 2. Falaises standard 3D (Z0 promontoire en gradins de la Crypte, éperon NE, Grande Falaise Nord Z4)
    const isZ4GrandCliff = (themeHint === "marais_ravine" && r >= 0 && r <= 4 && c >= 7 && c <= 24);
    const isPlat = (rr, cc) => {
      if (themeHint === "marais_ravine" && rr < 0 && cc >= 0 && cc <= 31) return true;
      return isRockyCell(themeHint, rr, cc) && isRockyCell(themeHint, rr + 1, cc) && isRockyCell(themeHint, rr + 2, cc);
    };
    const dnRocky = isRockyCell(themeHint, r + 1, c);
    const dn2Rocky = isRockyCell(themeHint, r + 2, c);
    const isZ0CryptMound = (themeHint === "marais_lisiere" && r >= 28 && r <= 35 && c >= 10 && c <= 19);

    if (dnRocky && dn2Rocky) {
      drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint);
      const pN = isPlat(r - 1, c), pS = isPlat(r + 1, c), pW = isPlat(r, c - 1), pE = isPlat(r, c + 1);
      const pNW = isPlat(r - 1, c - 1), pNE = isPlat(r - 1, c + 1);
      const pSW = isPlat(r + 1, c - 1), pSE = isPlat(r + 1, c + 1);
      let pk = "m3.cplat_c";
      if (!pN && !pW) pk = "m3.cplat_tl";
      else if (!pN && !pE) pk = "m3.cplat_tr";
      else if (!pN) pk = "m3.cplat_tm";
      else if (!pS && !pW) pk = "m3.cplat_bl";
      else if (!pS && !pE) pk = "m3.cplat_br";
      else if (!pS) pk = "m3.cplat_bm";
      else if (!pW) pk = "m3.cplat_ml";
      else if (!pE) pk = "m3.cplat_mr";
      else if (!pNW) pk = "m3.cplat_itl";
      else if (!pNE) pk = "m3.cplat_itr";
      else if (!pSW) pk = "m3.cplat_ibl";
      else if (!pSE) pk = "m3.cplat_ibr";
      spr(ctx, pk, sx, sy, TILE_PX, TILE_PX);

      // Habillage propre du sommet du promontoire Z0 (ancré à l'intérieur du plateau, zéro débordement sur bords/parois)
      if (isZ0CryptMound) {
        if (r === 30 && c === 12) {
          // Souche moussue sur le replat de la crête Nord-Ouest
          drawSoftShadow(ctx, sx + 16, sy + 21, 11, 4, 0.34);
          sprClean(ctx, "m3.stump_a", sx + 3, sy + 8, 26, 14);
        } else if (r === 29 && c === 13) {
          // Vieille stèle funéraire inclinée au sommet Nord (écho discret à la Crypte)
          drawSoftShadow(ctx, sx + 16, sy + 24, 9, 3.5, 0.36);
          sprClean(ctx, "m3.tomb_md", sx + 6, sy + 2, 20, 24);
        } else if (r === 31 && c === 15) {
          // Rocher bas moussu sur le massif central au-dessus de la grotte
          drawSoftShadow(ctx, sx + 15, sy + 22, 10, 4, 0.34);
          sprClean(ctx, "m3.rock_a", sx + 4, sy + 6, 22, 18);
          sprClean(ctx, "m3.tuft_1", sx + 18, sy + 14, 12, 11);
        } else if (r === 33 && c === 14) {
          // Dalle ancienne moussue au-dessus de la voûte d'entrée (14,35)
          sprClean(ctx, "m3.step_a", sx + 8, sy + 8, 16, 14);
        } else if (r === 31 && c === 11) {
          // Épaulement Ouest : cailloutis léger bien centré
          sprClean(ctx, "m3.pebble_a", sx + 8, sy + 10, 14, 12);
        } else if (r === 32 && c === 18) {
          // Queue Est : touffe d'herbe basse centrée
          sprClean(ctx, "m3.tuft_2", sx + 7, sy + 9, 16, 14);
        } else if (pk === "m3.cplat_c") {
          const h = tileHash(r, c, 733);
          if ((h % 3) === 0) sprClean(ctx, "m3.tuft_" + (h & 3), sx + 6, sy + 8, 18, 16);
          else if ((h % 5) === 1) sprClean(ctx, (h & 1) ? "m3.pebble_a" : "m3.pebble_b", sx + 8, sy + 10, 14, 12);
          else if ((h % 4) === 2) {
            ctx.fillStyle = "rgba(42, 72, 40, 0.24)";
            ctx.beginPath();
            ctx.ellipse(sx + 14 + (h % 5), sy + 15 + ((h >> 2) % 4), 7, 3.5, 0.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (isZ4GrandCliff) {
        // Habillage naturel du sommet de la Grande Falaise Nord derrière le Miniboss (zéro débordement sur la paroi)
        if (r === 0 && (c === 10 || c === 21)) {
          sprClean(ctx, c === 10 ? "m3.tree_wide_a" : "m3.tree_wide_b", sx - 10, sy - 16, 52, 50);
        } else if (r === 0 && (c === 15 || c === 17)) {
          sprClean(ctx, c === 15 ? "m3.tree_tall_a" : "m3.tree_tall_b", sx - 8, sy - 24, 48, 56);
        } else if (r === 1 && (c === 8 || c === 23)) {
          drawSoftShadow(ctx, sx + 16, sy + 21, 9, 3.5, 0.30);
          sprClean(ctx, c === 8 ? "m3.rock_a" : "m3.rock_b", sx + 5, sy + 7, 22, 17);
        } else if (r === 1 && (c === 13 || c === 19)) {
          sprClean(ctx, c === 13 ? "m3.stump_a" : "m3.stump_b", sx + 4, sy + 9, 24, 14);
        } else {
          const h = tileHash(r, c, 919);
          if ((h % 3) === 0) sprClean(ctx, "m3.tuft_" + (h & 3), sx + 6, sy + 9, 18, 15);
          else if ((h % 5) === 1) sprClean(ctx, (h & 1) ? "m3.pebble_a" : "m3.pebble_b", sx + 8, sy + 11, 14, 11);
        }
      }
      return true;
    }

    // Alignement strict des bords gauche/droite par niveau de paroi + encastrement propre sur gradins Z4
    const sameCliffTier = (rr, cc) =>
      isRockyCell(themeHint, rr, cc) &&
      !isPlat(rr, cc) &&
      (isRockyCell(themeHint, rr + 1, cc) === dnRocky);
    const abutsHigher = (rr, cc) =>
      isZ4GrandCliff && isRockyCell(themeHint, rr, cc) && (!dnRocky || isRockyCell(themeHint, rr + 1, cc));
    const ltTier = sameCliffTier(r, c - 1) || abutsHigher(r, c - 1);
    const rtTier = sameCliffTier(r, c + 1) || abutsHigher(r, c + 1);
    const hKey = !ltTier ? "l" : (!rtTier ? "r" : "m");

    // Fond de tourbe sous les bords de falaise pour des coins propres sans coupure sèche
    if (!ltTier || !rtTier || !dnRocky) {
      drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint);
    }
    const vKey = !dnRocky ? "b" : "t";
    spr(ctx, "m3.cliff_" + vKey + hKey, sx, sy, TILE_PX, TILE_PX);
    if (abutsHigher(r, c - 1)) {
      ctx.fillStyle = "rgba(6, 10, 8, 0.28)";
      ctx.fillRect(sx, sy, 4, TILE_PX);
    }
    if (abutsHigher(r, c + 1)) {
      ctx.fillStyle = "rgba(6, 10, 8, 0.28)";
      ctx.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX);
    }

    // Mousse pendante, fines strates de tourbe & coulées d'humidité sur la paroi du promontoire Z0
    if (isZ0CryptMound) {
      const h = tileHash(r, c, 521);
      if (dnRocky) {
        ctx.fillStyle = "rgba(38, 62, 34, 0.56)";
        ctx.fillRect(sx + 4 + (h % 5), sy, 3, 4 + (h % 3));
        ctx.fillRect(sx + 17 + ((h >> 2) % 5), sy, 3, 3 + ((h >> 1) % 4));
        if ((r === 34 && (c === 12 || c === 15)) || (r === 33 && c === 18)) {
          // Fine liane de mousse qui épouse la paroi haute
          ctx.fillStyle = "rgba(34, 60, 32, 0.48)";
          ctx.fillRect(sx + 11 + (h % 6), sy + 2, 2, 11 + (h % 4));
          ctx.fillRect(sx + 12 + (h % 6), sy + 10, 2, 5);
        }
        if (r === 34 && c === 14) {
          // Discrète toile d'araignée en angle au-dessus de la bouche de la Crypte
          ctx.save();
          ctx.globalAlpha = 0.52;
          sprClean(ctx, "m3.hw_web_a", sx + 16, sy + 14, 14, 14);
          ctx.restore();
        }
      }
      if (hKey === "m") {
        // Micro-strates horizontales subtiles pour casser la répétition des tuiles de falaise
        ctx.fillStyle = "rgba(12, 20, 14, 0.22)";
        ctx.fillRect(sx + 3 + (h % 6), sy + 11 + ((h >> 2) % 6), 10 + (h % 5), 1.5);
        if ((h & 1) === 0) {
          ctx.fillRect(sx + 13 + (h % 5), sy + 21 + ((h >> 3) % 4), 8 + (h % 4), 1.5);
        }
      }
    } else if (isZ4GrandCliff) {
      // Mousse pendante, micro-strates & 2 suintements d'eau discrets sur la Grande Falaise Z4
      const h = tileHash(r, c, 643);
      if (dnRocky) {
        ctx.fillStyle = "rgba(36, 62, 34, 0.56)";
        ctx.fillRect(sx + 4 + (h % 5), sy, 3, 4 + (h % 4));
        ctx.fillRect(sx + 18 + ((h >> 2) % 5), sy, 3, 3 + ((h >> 1) % 4));
        if ((h % 3) === 0) {
          ctx.fillStyle = "rgba(32, 58, 32, 0.46)";
          ctx.fillRect(sx + 10 + (h % 7), sy + 2, 2, 10 + (h % 5));
        }
      }
      if (hKey === "m") {
        ctx.fillStyle = "rgba(10, 18, 14, 0.22)";
        ctx.fillRect(sx + 3 + (h % 6), sy + 10 + ((h >> 2) % 6), 11 + (h % 5), 1.5);
        if ((h & 1) === 0) {
          ctx.fillRect(sx + 13 + (h % 5), sy + 22 + ((h >> 3) % 4), 9 + (h % 4), 1.5);
        }
      }
      // Fins suintements d'eau animés en écho aux cascades (c=11 & c=20, r=2..3)
      if ((c === 11 || c === 20) && (r === 2 || r === 3)) {
        const tx = sx + (c === 11 ? 14 : 16);
        ctx.save();
        ctx.fillStyle = "rgba(36, 76, 70, 0.55)";
        ctx.fillRect(tx - 1, sy, 4, TILE_PX);
        ctx.fillStyle = "rgba(180, 240, 224, 0.48)";
        const dropY = sy + (((t || 0) * 28 + c * 9) % TILE_PX);
        ctx.fillRect(tx, dropY, 2, 7);
        if (r === 3) {
          ctx.fillStyle = "rgba(163, 230, 53, 0.22)";
          ctx.beginPath();
          ctx.ellipse(tx + 1, sy + TILE_PX - 2, 5, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    if (!dnRocky) {
      // Ombre portée dégradée organique au pied de la falaise (sans rochers incrustés dans la paroi)
      const sg = ctx.createLinearGradient(sx, sy + TILE_PX - 6, sx, sy + TILE_PX + 2);
      sg.addColorStop(0, "rgba(6, 10, 8, 0)");
      sg.addColorStop(0.65, "rgba(6, 10, 8, 0.34)");
      sg.addColorStop(1, "rgba(6, 10, 8, 0)");
      ctx.fillStyle = sg;
      ctx.fillRect(sx, sy + TILE_PX - 6, TILE_PX, 8);
    }
    return true;
  }

  function findMarshSolidProp(lm, r, c) {
    if (!lm) return null;
    const keys = [
      ["gatePosts", "gate"],
      ["flamePosts", "flame"],
      ["cryptPillars", "pillar"],
      ["braziers", "brazier"],
      ["witchProps", "witch"],
      ["cemeteryProps", "cemetery"],
      ["swampLanterns", "lantern"],
      ["tombStones", "tomb"]
    ];
    for (let k = 0; k < keys.length; k++) {
      const list = lm[keys[k][0]];
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        if (list[i].x === c && list[i].y === r) return { type: keys[k][1], idx: i, ref: list[i] };
      }
    }
    return null;
  }

  function drawMarshSolidPropSprite(ctx, sx, sy, prop, t) {
    const ref = prop.ref;
    if (prop.type === "gate") {
      const pf = Math.floor((t || 0) * 4.6 + prop.idx * 2) & 3;
      drawSoftShadow(ctx, sx + 16, sy + 27, 8, 3.5, 0.36);
      sprClean(ctx, "m3.hw_post_f" + pf, sx + 4, sy - 14, 24, 42);
      return;
    }
    if (prop.type === "pillar") {
      drawSoftShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.44);
      sprClean(ctx, "m3.dcol_tall", sx + 4, sy - 22, 24, 52);
      return;
    }
    if (prop.type === "brazier") {
      const bf = Math.floor((t || 0) * 5.2 + prop.idx) & 3;
      drawSoftShadow(ctx, sx + 16, sy + 27, 10, 4, 0.44);
      sprClean(ctx, (ref.tall ? "m3.brazier_" : "m3.dbowl_") + bf, sx + 4, sy - 14, 24, 44);
      return;
    }
    if (prop.type === "cemetery") {
      const k = ref.kind;
      drawSoftShadow(ctx, sx + 16, sy + 27, 11, 4.2, 0.40);
      if (k === "cross_a")        sprClean(ctx, "m3.hw_cross_a", sx + 4, sy - 14, 24, 42);
      else if (k === "cross_b")   sprClean(ctx, "m3.hw_cross_b", sx + 5, sy - 10, 22, 38);
      else if (k === "cross_ped") sprClean(ctx, "m3.hw_cross_ped", sx + 4, sy - 16, 24, 44);
      else if (k === "obelisk")   sprClean(ctx, "m3.hw_obelisk_a", sx + 4, sy - 14, 24, 42);
      else if (k === "tomb_cross")sprClean(ctx, "m3.hw_tomb_cross_g", sx, sy - 6, 32, 34);
      else if (k === "tomb_orn")  sprClean(ctx, "m3.hw_tomb_orn_g", sx - 2, sy - 16, 36, 44);
      else if (k === "dped_a")    sprClean(ctx, "m3.dped_a", sx + 3, sy - 8, 26, 36);
      else if (k === "dped_b")    sprClean(ctx, "m3.dped_b", sx + 3, sy - 8, 26, 36);
      else                        sprClean(ctx, "m3.hw_tomb_g", sx + 1, sy - 4, 30, 32);
      return;
    }
    if (prop.type === "flame") {
      const pf = Math.floor((t || 0) * 4.8 + prop.idx) & 3;
      drawSoftShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.36);
      sprClean(ctx, "m3.hw_post_f" + pf, sx + 4, sy - 16, 24, 44);
      if (ref.skull) {
        sprClean(ctx, "m3.hw_skull_b", sx + (ref.skull === "l" ? -2 : 16), sy + 14, 16, 16);
      }
      return;
    }
    if (prop.type === "witch") {
      if (ref.kind === "cauldron") {
        drawSoftShadow(ctx, sx + 16, sy + 26, 13, 5, 0.38);
        spr(ctx, "interior.prop.runeBrazier", sx + 2, sy - 2, 28, 28);
        const vf = Math.floor((t || 0) * 4.5) & 3;
        sprClean(ctx, "m3.avent_" + vf, sx + 4, sy - 14, 24, 24);
      } else if (ref.kind === "pump_lit" || ref.kind === "pump_carv") {
        drawSoftShadow(ctx, sx + 16, sy + 26, 10, 4, 0.32);
        sprClean(ctx, ref.kind === "pump_lit" ? "m3.hw_pump_lit" : "m3.hw_pump_carv", sx + 4, sy + 4, 24, 24);
      } else if (ref.kind === "tomb_a") {
        drawSoftShadow(ctx, sx + 16, sy + 26, 11, 4.2, 0.36);
        sprClean(ctx, "m3.hw_tomb_a", sx + 2, sy - 2, 28, 28);
      } else {
        drawSoftShadow(ctx, sx + 16, sy + 26, 9, 3.8, 0.30);
        sprClean(ctx, "m3.hw_skull_a", sx + 5, sy + 5, 22, 22);
      }
      return;
    }
    if (prop.type === "lantern") {
      const f = Math.floor((t || 0) * 3.0 + prop.idx) & 3;
      drawSoftShadow(ctx, sx + 16, sy + 25, 11, 4.2, 0.34);
      sprClean(ctx, "m3.astump_" + f, sx + 2, sy - 4, 28, 28);
      return;
    }
    drawSoftShadow(ctx, sx + 16, sy + 26, 13, 4.8, 0.38);
    sprClean(ctx, (prop.idx & 1) ? "m3.tomb_md" : "m3.tomb_lg", sx - 2, sy - 8, 36, 36);
  }

  function drawMarshWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, themeHint, session) {
    const ex = isBorderExitOpening(session, r, c);
    if (ex) {
      drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint);
      if (ex.center) drawMarshPath(ctx, sx, sy, r, c, themeHint, session);
      return true;
    }

    const lm = getLandmarks(session);
    const solidProp = findMarshSolidProp(lm, r, c);
    if (solidProp) {
      drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint);
      drawMarshSolidPropSprite(ctx, sx, sy, solidProp, t);
      return true;
    }
    if (themeHint === "marais_tourbiere" && lm && lm.cabin && inBox(r, c, lm.cabin)) {
      return Boolean(WE.MARAIS_BUILDINGS && WE.MARAIS_BUILDINGS.drawWitchHouseFacadeTile(ctx, sx, sy, r, c, lm.cabin, t));
    }

    if (themeHint === "marais_sanctuaire" && lm && lm.cryptWalls && inBox(r, c, lm.cryptWalls)) {
      return Boolean(WE.MARAIS_BUILDINGS && WE.MARAIS_BUILDINGS.drawBossCryptWallTile(ctx, sx, sy, r, c, lm.cryptWalls, session));
    }

    if (isRockyCell(themeHint, r, c)) {
      return drawMarshCliffTile(ctx, sx, sy, r, c, themeHint, session, t);
    }

    drawMarshBaseFloor(ctx, sx, sy, r, c, themeHint);
    const h = tileHash(r, c, 313);
    const kind = h % 10;
    if (kind < 4) {
      const k = (h & 1) ? "m3.tree_tall_a" : "m3.tree_tall_b";
      sprClean(ctx, k, sx - 12, sy - 34, 56, 70);
    } else if (kind < 7) {
      const k = (h & 1) ? "m3.tree_wide_a" : "m3.tree_wide_b";
      sprClean(ctx, k, sx - 12, sy - 20, 56, 56);
    } else if (kind < 9) {
      const k = (h & 1) ? "m3.trunk_a" : "m3.trunk_b";
      drawSoftShadow(ctx, sx + 16, sy + 27, 11, 4, 0.34);
      sprClean(ctx, k, sx - 4, sy - 16, 40, 48);
    } else if ((h & 3) === 0) {
      const sk = (h & 4) ? "m3.stump_a" : "m3.stump_b";
      drawSoftShadow(ctx, sx + 16, sy + 26, 12, 4.2, 0.34);
      sprClean(ctx, sk, sx - 2, sy + 9, 36, 20);
    } else {
      const rk = ["m3.rock_a", "m3.rock_b", "m3.rock_c", "m3.rock_d"][(h >> 2) & 3];
      drawSoftShadow(ctx, sx + 16, sy + 26, 13, 4.5, 0.36);
      sprClean(ctx, rk, sx - 2, sy + 3, 36, 26);
    }
    return true;
  }

  /* ==========================================================================
     ATMOSPHÈRE BRUMEUSE DU MARAIS, FUMÉE DE SORCIÈRE & HALOS OCCULTES
     ========================================================================== */
  function drawMarshAtmosphere(rc, themeHint) {
    const { ctx, camX, camY, t, session } = rc;
    const cw = ctx.canvas.width, ch = ctx.canvas.height;

    ctx.save();
    const fogAlpha = themeHint === "marais_crypte" ? 0.09 : (themeHint === "marais_sanctuaire" ? 0.14 : 0.11);
    const drift = (t * 14) % 240;
    const gFog = ctx.createLinearGradient(0, ch * 0.55, 0, ch);
    gFog.addColorStop(0, "rgba(132, 204, 22, 0)");
    gFog.addColorStop(1, "rgba(32, 56, 44, " + fogAlpha + ")");
    ctx.fillStyle = gFog;
    ctx.fillRect(0, ch * 0.5, cw, ch * 0.5);
    if (themeHint === "marais_sanctuaire") {
      const vg = ctx.createRadialGradient(cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.24, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.70);
      vg.addColorStop(0, "rgba(8, 12, 16, 0.02)");
      vg.addColorStop(1, "rgba(6, 9, 14, 0.46)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, cw, ch);
    }

    const lm = getLandmarks(session);
    if (themeHint === "marais_tourbiere" && lm && lm.cabin) {
      const chX = (lm.cabin.x0 + 6) * TILE_PX - camX + 16;
      const chY = lm.cabin.y0 * TILE_PX - camY - 14;
      if (chX > -120 && chY > -120 && chX < cw + 120 && chY < ch + 120) {
        for (let i = 0; i < 6; i++) {
          const ph = ((t * 0.36 + i / 6) % 1);
          const px = chX + Math.sin(t * 1.4 + i * 1.7) * (6 + ph * 14) + ph * 12;
          const py = chY - ph * 56;
          const rad = 6 + ph * 16;
          const al = (1 - ph) * 0.34;
          const rgb = (i & 1) ? "132,204,22" : "168,85,247";
          drawRadialGlow(ctx, px, py, rad, rgb, al);
        }
        const bf = Math.floor(t * 6.0) & 1;
        const bx = (lm.cabin.x0 + 3.5) * TILE_PX - camX + Math.cos(t * 0.9) * 56;
        const by = (lm.cabin.y0 - 0.8) * TILE_PX - camY + Math.sin(t * 1.8) * 14;
        sprClean(ctx, "m3.hw_bat_" + bf, bx, by, 20, 20);
      }
    }

    if (lm) {
      ctx.globalCompositeOperation = "lighter";
      const pts = (lm.swampLanterns || []).slice();
      if (lm.flamePosts) for (let i = 0; i < lm.flamePosts.length; i++) pts.push({ x: lm.flamePosts[i].x, y: lm.flamePosts[i].y, isBrazier: true });
      if (lm.gatePosts)  for (let i = 0; i < lm.gatePosts.length; i++)  pts.push({ x: lm.gatePosts[i].x,  y: lm.gatePosts[i].y,  isBrazier: true });
      if (lm.bossAltar) pts.push(lm.bossAltar);
      if (themeHint === "marais_lisiere" && lm.cryptMouth) pts.push({ x: lm.cryptMouth.x, y: lm.cryptMouth.y, isCrypt: true });
      if (themeHint === "marais_crypte" && lm.southExit) pts.push({ x: lm.southExit.x, y: lm.southExit.y, isCrypt: true });
      if ((themeHint === "marais_crypte" || themeHint === "marais_sanctuaire") && lm.braziers) {
        for (let i = 0; i < lm.braziers.length; i++) {
          pts.push({ x: lm.braziers[i].x, y: lm.braziers[i].y, isBrazier: true });
        }
      }
      if (themeHint === "marais_tourbiere" && lm.cabin) {
        pts.push({ x: lm.cabin.x0 + 1, y: lm.cabin.y0 + 4, isWitchWin: true });
        pts.push({ x: lm.cabin.x0 + 6, y: lm.cabin.y0 + 4, isWitchWin: true });
        pts.push({ x: lm.cabin.x0 + 3.5, y: lm.cabin.y0 + 2, isWitchViolet: true });
      }
      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        const px = pt.x * TILE_PX - camX + 16;
        const py = pt.y * TILE_PX - camY + 12;
        if (px < -100 || py < -100 || px > cw + 100 || py > ch + 100) continue;
        const isAltar = lm.bossAltar && pt === lm.bossAltar;
        const baseRad = isAltar ? 82 : (pt.isCrypt ? 64 : (pt.isWitchWin || pt.isWitchViolet ? 52 : 46));
        const rad = baseRad + 6 * Math.sin(t * 3.2 + i + drift * 0.01);
        const rgb = pt.isWitchViolet ? "168,85,247" : (pt.isBrazier ? "251,146,60" : (isAltar || pt.isCrypt ? "163,230,53" : "132,204,22"));
        const alpha = isAltar ? 0.30 : (pt.isCrypt ? 0.26 : 0.22);
        drawRadialGlow(ctx, px, py, rad, rgb, alpha);
      }
      if (themeHint === "marais_crypte") {
        for (let i = 0; i < 10; i++) {
          const sxp = ((i * 197 + Math.sin(t * 0.55 + i * 2.1) * 34) - camX * 0.65 + 1600) % (cw + 40) - 20;
          const syp = ((i * 131 + Math.cos(t * 0.48 + i * 1.7) * 26 - t * 6) - camY * 0.65 + 1600) % (ch + 40) - 20;
          const pulse = 0.20 + 0.18 * Math.sin(t * 2.4 + i * 1.3);
          drawRadialGlow(ctx, sxp, syp, 7 + (i % 3) * 3, (i & 1) ? "163,230,53" : "94,234,212", pulse);
        }
      }
    }
    ctx.restore();
  }

  /* ==========================================================================
     ENREGISTREMENT DES 7 RENDERERS SUR window._WE.BIOME_RENDERERS
     ========================================================================== */
  function createOutdoorMaraisRenderer(themeId) {
    return {
      id: themeId,
      skipWallCastShadow: true,
      ensureLoaded,
      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        ensureLoaded(rc && rc.session);
        if (!ready("m3.floor_a") || !ready("m3.pd_c_tl") || !ready("m3.w0_c_tl")) return false;
        const session = rc && rc.session;
        setContext(themeId, session);
        drawMarshBaseFloor(ctx, sx, sy, r, c, themeId);
        if (tile === T_PATH || tile === T_CAMP || tile === T_ALTAR || tile === T_FOUNTAIN || tile === T_PASSAGE) {
          drawMarshPath(ctx, sx, sy, r, c, themeId, session);
        } else if (tile === T_HAZARD) {
          drawMarshWater(ctx, sx, sy, r, c, rc.t, themeId, session);
        } else if (tile === T_BRIDGE) {
          drawMarshBridge(ctx, sx, sy, r, c, rc.t, themeId, session);
        }
        return true;
      },
      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
        if (!ready("m3.floor_a")) return;
        const session = rc && rc.session;
        setContext(themeId, session);
        drawMarshGroundDecal(ctx, sx, sy, r, c, tile, themeId, session, rc.t || 0);
      },
      drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
        if (!ready("m3.floor_a")) return false;
        const session = rc && rc.session;
        setContext(themeId, session);
        if (tile === T_GRASS) {
          return drawMarshTallGrass(ctx, sx, sy, r, c, rc.t, extra ? extra.pDx : 0, extra ? extra.pDy : 0, Boolean(extra && extra.mov));
        }
        if (tile === T_PASSAGE) {
          return drawMarshPassage(ctx, sx, sy, r, c, rc.t, themeId, session);
        }
        if (tile === T_ALTAR) {
          return Boolean(WE.MARAIS_BUILDINGS && WE.MARAIS_BUILDINGS.drawMarshBossAltar(ctx, sx, sy, Boolean(extra && extra.bossAlive), rc.t));
        }
        return false;
      },
      drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
        if (!ready("m3.tgrass_em_fg")) return false;
        setContext(themeId, _activeSession);
        return drawMarshTallGrassFg(ctx, sx, sy, r, c, t, pDx, pDy, pMoving);
      },
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        if (!ready("m3.tree_tall_a")) return false;
        setContext(themeId, _activeSession);
        return drawMarshWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, themeId, _activeSession);
      },
      drawWallCanopy() { return true; },
      drawAtmosphere(rc) {
        if (!ready("m3.floor_a")) return;
        setContext(themeId, rc && rc.session);
        drawMarshAtmosphere(rc, themeId);
      }
    };
  }

  WE.BIOME_RENDERERS.marais_lisiere    = createOutdoorMaraisRenderer("marais_lisiere");
  WE.BIOME_RENDERERS.marais_tourbiere  = createOutdoorMaraisRenderer("marais_tourbiere");
  WE.BIOME_RENDERERS.marais_cypres     = createOutdoorMaraisRenderer("marais_cypres");
  WE.BIOME_RENDERERS.marais_ravine     = createOutdoorMaraisRenderer("marais_ravine");
  WE.BIOME_RENDERERS.marais_sanctuaire = createOutdoorMaraisRenderer("marais_sanctuaire");

  WE.BIOME_RENDERERS.marais_crypte = {
    id: "marais_crypte",
    skipWallCastShadow: true,
    ensureLoaded,
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
      ensureLoaded(rc && rc.session);
      if (!ready("m3.cfloor_0") || !ready("m3.w0_c_tl")) return false;
      const session = rc && rc.session;
      setContext("marais_crypte", session);
      if (WE.MARAIS_BUILDINGS) WE.MARAIS_BUILDINGS.drawCryptFloor(ctx, sx, sy, r, c, session);
      if (tile === T_HAZARD) {
        drawMarshWater(ctx, sx, sy, r, c, rc.t, "marais_crypte", session);
      } else if (tile === T_BRIDGE) {
        drawMarshBridge(ctx, sx, sy, r, c, rc.t, "marais_crypte", session);
      }
      return true;
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
      if (!ready("m3.cfloor_0")) return;
      setContext("marais_crypte", rc && rc.session);
      drawMarshGroundDecal(ctx, sx, sy, r, c, tile, "marais_crypte", rc && rc.session, rc.t || 0);
    },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc) {
      if (!ready("m3.cfloor_0")) return false;
      setContext("marais_crypte", rc && rc.session);
      if (tile === T_PASSAGE) return drawMarshPassage(ctx, sx, sy, r, c, rc.t, "marais_crypte", rc && rc.session);
      return false;
    },
    drawWallTile(ctx, sx, sy, r, c, t) {
      if (!ready("m3.rwall_bm")) return false;
      setContext("marais_crypte", _activeSession);
      return Boolean(WE.MARAIS_BUILDINGS && WE.MARAIS_BUILDINGS.drawCryptWall(ctx, sx, sy, r, c, t, _activeSession));
    },
    drawWallCanopy() { return true; },
    drawAtmosphere(rc) {
      if (!ready("m3.cfloor_0")) return;
      setContext("marais_crypte", rc && rc.session);
      drawMarshAtmosphere(rc, "marais_crypte");
    }
  };

  WE.BIOME_RENDERERS.marais_cabane = {
    id: "marais_cabane",
    skipWallCastShadow: true,
    ensureLoaded,
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
      ensureLoaded(rc && rc.session);
      if (!ready("m3.wood_a")) return false;
      const session = rc && rc.session;
      setContext("marais_cabane", session);
      if (WE.MARAIS_BUILDINGS) WE.MARAIS_BUILDINGS.drawCabaneFloor(ctx, sx, sy, r, c, tile, getLandmarks(session));
      return true;
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
      if (!ready("m3.wood_a")) return;
      setContext("marais_cabane", rc && rc.session);
      if (WE.MARAIS_BUILDINGS) WE.MARAIS_BUILDINGS.drawCabaneDecal(ctx, sx, sy, r, c, tile, (rc && rc.t) || 0, getLandmarks(rc && rc.session));
    },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc) {
      if (!ready("m3.wood_a")) return false;
      setContext("marais_cabane", rc && rc.session);
      if (tile === T_PASSAGE) return drawMarshPassage(ctx, sx, sy, r, c, rc.t, "marais_cabane", rc && rc.session);
      return false;
    },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
      if (!ready("m3.wood_a")) return false;
      setContext("marais_cabane", _activeSession);
      return Boolean(WE.MARAIS_BUILDINGS && WE.MARAIS_BUILDINGS.drawCabaneWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, getLandmarks(_activeSession)));
    },
    drawWallCanopy() { return true; },
    drawAtmosphere(rc) {
      if (!ready("m3.wood_a")) return;
      setContext("marais_cabane", rc && rc.session);
      if (WE.MARAIS_BUILDINGS) WE.MARAIS_BUILDINGS.drawCabaneAtmosphere(rc);
    }
  };

  WE._maraisShared = {
    TILE_PX, WITCH_COLS,
    spr, sprClean, ready, tileHash, inBox, isRockyCell,
    getLandmarks, isGridWall, drawSoftShadow, drawRadialGlow,
    drawMarshBaseFloor, findMarshSolidProp, drawMarshSolidPropSprite
  };
})();
