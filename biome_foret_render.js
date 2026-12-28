/* BIOME 2 — FORÊT MYSTIQUE : HABILLAGE VISUEL 100 % TUILES FDR/FD (v59)
 Module autonome enregistré sur window._WE.BIOME_RENDERERS pour les 7 themeHint :
 foret_lisieres (Z0), foret_canopee (Z1), foret_terrier (Z2),
 foret_marais_clair (Z3), foret_gorges (Z4), foret_sanctuaire (Z5), foret_cabane (Z6).
 Expose window._WE._foretRenderHelpers et délègue à window._WE.FORET_BUILDINGS (v54). */
(() => {
 "use strict";
 const WE = window._WE = window._WE || {};
 WE.BIOME_RENDERERS = WE.BIOME_RENDERERS || {};
 const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
 const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
 const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
 const T_GRASS = WE.T_GRASS !== undefined ? WE.T_GRASS : 3;
 const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
 const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
 const T_CAMP = WE.T_CAMP !== undefined ? WE.T_CAMP : 6;
 const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
 const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
 const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
 const TILE_PX = WE.TILE_PX || 32;
 const HALF_PX = TILE_PX >> 1;
 const TH = WE._terrainHelpers || {};

 const tileHash = TH.tileHash || ((r, c, salt) => {
  let h = ((r * 374761393) ^ (c * 668265263) ^ ((salt || 0) * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
 });
 const isPathTile = TH.isPathTile || (t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE);
 const isHazardOrBridge = TH.isHazardOrBridge || (t => t === T_HAZARD || t === T_BRIDGE);

 const SHEETS_NEEDED = [
  "fdr_enchanted_forest",
  "fdr_enchanted_grounds",
  "fd_forest",
  "fd_forest_anim",
  "fdr_grasslands",
  "fd_grasslands_anim",
  "fdr_village",
  "fdr_water",
  "fdr_caves"
 ];

 /* Générateur de 16 quadrants 8×8 pour blocs autotile FDR 96×64 (coins intérieurs exacts 98 % opaques) */
 function addGroundAutotileQuads(target, prefix, bx, by) {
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
  /* Coins intérieurs calibrés au pixel près sur la couronne du bloc droit (bx+48..95) */
  target[prefix + "i_nw"] = [bx + 88, by + 33, 8, 8];
  target[prefix + "i_ne"] = [bx + 48, by + 33, 8, 8];
  target[prefix + "i_sw"] = [bx + 88, by + 7,  8, 8];
  target[prefix + "i_se"] = [bx + 48, by + 7,  8, 8];
 }

 function addWaterAutotileQuads(target, prefix, bx, by) {
  target[prefix + "c_tl"] = [bx + 16, by + 16, 8, 8];
  target[prefix + "c_tr"] = [bx + 24, by + 16, 8, 8];
  target[prefix + "c_bl"] = [bx + 16, by + 24, 8, 8];
  target[prefix + "c_br"] = [bx + 24, by + 24, 8, 8];
  target[prefix + "t_l"]  = [bx + 16, by + 2,  8, 8];
  target[prefix + "t_r"]  = [bx + 24, by + 2,  8, 8];
  target[prefix + "b_l"]  = [bx + 16, by + 36, 8, 8];
  target[prefix + "b_r"]  = [bx + 24, by + 36, 8, 8];
  target[prefix + "l_t"]  = [bx + 6,  by + 16, 8, 8];
  target[prefix + "l_b"]  = [bx + 6,  by + 24, 8, 8];
  target[prefix + "r_t"]  = [bx + 34, by + 16, 8, 8];
  target[prefix + "r_b"]  = [bx + 34, by + 24, 8, 8];
  target[prefix + "tl"]   = [bx + 8,  by + 8,  8, 8];
  target[prefix + "tr"]   = [bx + 32, by + 8,  8, 8];
  target[prefix + "bl"]   = [bx + 8,  by + 32, 8, 8];
  target[prefix + "br"]   = [bx + 32, by + 32, 8, 8];
  target[prefix + "i_se"] = [bx + 56, by + 8,  8, 8];
  target[prefix + "i_sw"] = [bx + 80, by + 8,  8, 8];
  target[prefix + "i_ne"] = [bx + 56, by + 32, 8, 8];
  target[prefix + "i_nw"] = [bx + 80, by + 32, 8, 8];
 }

 const SPRITE_DEFS = {
  fdr_enchanted_grounds: {
   "f2.em_a":       [208, 16, 16, 16],
   "f2.em_b":       [304, 16, 16, 16],
   "f2.dirt_a":     [16,  144, 16, 16],
   "f2.dirt_b":     [112, 144, 16, 16],
   "f2.sand_a":     [208, 144, 16, 16],
   "f2.sand_b":     [304, 144, 16, 16]
  },
  fdr_grasslands: {
   /* Vraies tuiles d'herbes hautes denses (73,4 % opaque) + moitié basse premier plan */
   "f2.tgrass_grn":    [192, 0,  16, 16],
   "f2.tgrass_grn_fg": [192, 8,  16, 8],
   "f2.tgrass_em":     [208, 32, 16, 16],
   "f2.tgrass_em_fg":  [208, 40, 16, 8],
   "f2.tgrass_lit":    [208, 0,  16, 16],
   "f2.tgrass_lit_fg": [208, 8,  16, 8],
   "f2.gtuft_a":       [0,   16, 16, 16],
   "f2.gtuft_b":       [16,  16, 16, 16],
   /* Pont bois horizontal natif 9-tranches (zéro rotation, zéro trou de berge) */
   "f2.hbr_tl":        [208, 160, 16, 16],
   "f2.hbr_tm":        [224, 160, 16, 16],
   "f2.hbr_tr":        [240, 160, 16, 16],
   "f2.hbr_ml":        [208, 176, 16, 16],
   "f2.hbr_mm":        [224, 176, 16, 16],
   "f2.hbr_mr":        [240, 176, 16, 16],
   "f2.hbr_bl":        [208, 192, 16, 16],
   "f2.hbr_bm":        [224, 192, 16, 16],
   "f2.hbr_br":        [240, 192, 16, 16],
   /* Demi-tranches pour passerelle horizontale 1 case (Terrier Z2) */
   "f2.hbr_1t":        [224, 164, 16, 8],
   "f2.hbr_1b":        [224, 194, 16, 8],
   /* Paroi rocheuse épaisse + couronnement plateau Set B (autotilé propre, validé Prairie) */
   "f2.cb_tl":         [352, 80,  16, 16],
   "f2.cb_tm":         [368, 80,  16, 16],
   "f2.cb_tr":         [384, 80,  16, 16],
   "f2.cb_ml":         [352, 96,  16, 16],
   "f2.cb_cm":         [368, 96,  16, 16],
   "f2.cb_mr":         [384, 96,  16, 16],
   "f2.cb_bl_lip":     [352, 112, 16, 16],
   "f2.cb_bm_lip":     [368, 112, 16, 16],
   "f2.cb_br_lip":     [384, 112, 16, 16],
   "f2.cb_fl":         [352, 128, 16, 16],
   "f2.cb_fm":         [368, 128, 16, 16],
   "f2.cb_fr":         [384, 128, 16, 16],
   "f2.cb_bl":         [352, 144, 16, 16],
   "f2.cb_bm":         [368, 144, 16, 16],
   "f2.cb_br":         [384, 144, 16, 16],
   "f2.cb_in_ne":      [400, 144, 16, 16],
   "f2.cb_in_nw":      [432, 144, 16, 16],
   /* Arche rocheuse de grotte 3×2 intégrée aux falaises Set B (validée Prairie) */
   "f2.cave_tl":       [400, 224, 16, 16],
   "f2.cave_tm":       [416, 224, 16, 16],
   "f2.cave_tr":       [432, 224, 16, 16],
   "f2.cave_bl":       [400, 240, 16, 16],
   "f2.cave_bm":       [416, 240, 16, 16],
   "f2.cave_br":       [432, 240, 16, 16],
   /* Planches verticales continues pour pontons */
   "f2.deck_l":        [128, 224, 16, 16],
   "f2.deck_r":        [144, 224, 16, 16],
   /* Terre texturée subtile pour casser l'aplat des sentiers */
   "f2.gr_dirt_b":     [128, 0,   16, 16]
  },
  fd_grasslands_anim: {
   "f2.aripple_0":  [80,  80, 16, 16],
   "f2.aripple_1":  [96,  80, 16, 16],
   "f2.aripple_2":  [112, 80, 16, 16],
   "f2.aripple_3":  [128, 80, 16, 16]
  },
  fd_forest: {
   /* Sols forestiers unifiés par zone (sans damier contrasté) */
   "f2.floor_a":    [0,   16, 16, 16],
   "f2.floor_b":    [16,  16, 16, 16],
   "f2.floor_c":    [32,  16, 16, 16],
   "f2.floor_e0":   [64,  16, 16, 16],
   "f2.floor_e1":   [80,  16, 16, 16],
   "f2.floor_e2":   [96,  16, 16, 16],
   "f2.floor_t0":   [0,   32, 16, 16],
   "f2.floor_t1":   [16,  32, 16, 16],
   "f2.floor_t2":   [32,  32, 16, 16],
   "f2.floor_s1":   [80,  32, 16, 16],
   "f2.floor_s2":   [96,  32, 16, 16],
   /* Arbres, buissons & canopée propres (0 bord coupé) */
   "f2.sap_grn_a":  [128, 0,   16, 32],
   "f2.sap_grn_b":  [144, 0,   16, 32],
   "f2.bush_grn_a": [128, 32,  32, 32],
   "f2.bush_grn_b": [128, 64,  32, 32],
   "f2.bush_grn_c": [160, 64,  32, 32],
   "f2.tree_grn_a": [192, 16,  32, 48],
   "f2.tree_grn_b": [192, 80,  32, 48],
   "f2.tree_grn_w": [224, 16,  64, 48],
   "f2.canopy_grn_a":[288, 0,  32, 32],
   "f2.canopy_grn_b":[288, 32, 32, 32],
   "f2.bush_blu_a": [128, 192, 32, 32],
   "f2.tree_blu_a": [192, 144, 32, 48],
   "f2.tree_blu_w": [224, 144, 64, 48],
   "f2.canopy_blu_a":[288, 128, 32, 32],
   "f2.bush_pur_a": [128, 448, 32, 32],
   "f2.tree_pur_a": [192, 400, 32, 48],
   "f2.tree_pur_w": [224, 400, 64, 48],
   "f2.canopy_pur_a":[288, 384, 32, 32],
   /* Petits décors au sol & rochers/menhirs */
   "f2.fern_a":     [16,  272, 16, 16],
   "f2.fern_b":     [32,  272, 16, 16],
   "f2.fern_c":     [96,  272, 16, 16],
   "f2.tuft_a":     [0,   256, 16, 16],
   "f2.flower_w":   [0,   288, 16, 16],
   "f2.flower_y":   [16,  288, 16, 16],
   "f2.flower_p":   [32,  288, 16, 16],
   "f2.flower_r":   [48,  288, 16, 16],
   "f2.fcl_w":      [0,   304, 16, 16],
   "f2.fcl_p":      [32,  304, 16, 16],
   "f2.shroom_p1":  [80,  304, 16, 16],
   "f2.shroom_r1":  [80,  320, 16, 16],
   "f2.shroom_p2":  [16,  336, 16, 16],
   "f2.shroom_r2":  [64,  336, 16, 16],
   "f2.rock_a":     [112, 256, 16, 16],
   "f2.rock_b":     [112, 272, 16, 16],
   "f2.rock_c":     [112, 288, 16, 16],
   "f2.rock_d":     [112, 304, 16, 16],
   "f2.menhir_a":   [112, 384, 16, 32],
   "f2.menhir_b":   [112, 416, 16, 32],
   "f2.boulder_a":  [32,  464, 32, 32],
   "f2.boulder_b":  [32,  496, 32, 32],
   "f2.stump_a":    [112, 448, 16, 16],
   "f2.stump_b":    [112, 480, 16, 16],
   /* Pont bois vertical plein (rangée continue 100 % sans découpe transparente en haut) */
   "f2.br_ml":      [64,  432, 16, 16],
   "f2.br_mm":      [80,  432, 16, 16],
   "f2.br_mr":      [96,  432, 16, 16]
  },
  fdr_enchanted_forest: {
   /* Arbre-Mère géant complet 96×96 (0 pixel coupé haut/bas, ratio exact ×2 = 192×192) */
   "f2.ef_mother_tree": [64, 265, 96, 86],
   "f2.ef_sh_r0":   [256, 272, 48, 48],
   "f2.ef_sh_r1":   [304, 272, 48, 48],
   "f2.ef_sh_r2":   [352, 272, 48, 48],
   "f2.ef_sh_m0":   [256, 352, 48, 48],
   "f2.ef_sh_m1":   [304, 352, 48, 48],
   "f2.ef_sh_b0":   [256, 432, 48, 48],
   "f2.ef_sh_b1":   [304, 432, 48, 48],
   "f2.ef_sh_b2":   [352, 432, 48, 48],
   "f2.ef_cl_r0":   [0,   32,  32, 32],
   "f2.ef_cl_r1":   [0,   96,  32, 32],
   "f2.ef_cl_m0":   [256, 96,  32, 32],
   "f2.ef_cl_b0":   [0,   352, 32, 32],
   "f2.ef_cl_b1":   [32,  352, 32, 32]
  },
  fd_forest_anim: {
   "f2.alily_0":    [16,  16, 16, 16],
   "f2.alily_1":    [32,  16, 16, 16],
   "f2.alily_2":    [48,  16, 16, 16],
   "f2.alily_3":    [64,  16, 16, 16],
   "f2.alily_p0":   [96,  16, 16, 16],
   "f2.alily_p1":   [112, 16, 16, 16],
   "f2.alily_p2":   [128, 16, 16, 16],
   "f2.alily_p3":   [144, 16, 16, 16],
   "f2.alily_g0":   [256, 16, 16, 16],
   "f2.alily_g1":   [272, 16, 16, 16],
   "f2.alily_g2":   [288, 16, 16, 16],
   "f2.alily_g3":   [304, 16, 16, 16],
   "f2.aglow_0":    [16,  48, 16, 16],
   "f2.aglow_1":    [32,  48, 16, 16],
   "f2.aglow_2":    [48,  48, 16, 16],
   "f2.aglow_3":    [64,  48, 16, 16],
   "f2.atotem_0":   [336, 16, 16, 32],
   "f2.atotem_1":   [352, 16, 16, 32],
   "f2.atotem_2":   [368, 16, 16, 32],
   "f2.atotem_3":   [384, 16, 16, 32]
  },
  fdr_village: {
   "f2.sign_l":     [128, 64, 16, 16],
   "f2.sign_r":     [112, 64, 16, 16]
  },
  fdr_water: {
   "f2.water_0":    [16,  80, 16, 16],
   "f2.water_1":    [112, 80, 16, 16],
   "f2.water_2":    [208, 80, 16, 16],
   "f2.water_3":    [304, 80, 16, 16]
  },
  fdr_caves: {
   "f2.cfloor_0":   [352, 384, 16, 16],
   "f2.cfloor_1":   [368, 384, 16, 16],
   "f2.cfloor_2":   [384, 384, 16, 16],
   "f2.rwall_tl":   [0,   256, 16, 16],
   "f2.rwall_tm":   [16,  256, 16, 16],
   "f2.rwall_tr":   [32,  256, 16, 16],
   "f2.rwall_ml":   [0,   272, 16, 16],
   "f2.rwall_top":  [16,  272, 16, 16],
   "f2.rwall_mr":   [32,  272, 16, 16],
   "f2.rwall_ll":   [0,   288, 16, 16],
   "f2.rwall_lm":   [16,  288, 16, 16],
   "f2.rwall_lr":   [32,  288, 16, 16],
   "f2.rwall_fl":   [0,   304, 16, 16],
   "f2.rwall_fm":   [16,  304, 16, 16],
   "f2.rwall_fr":   [32,  304, 16, 16],
   "f2.rwall_bl":   [0,   320, 16, 16],
   "f2.rwall_bm":   [16,  320, 16, 16],
   "f2.rwall_br":   [32,  320, 16, 16],
   "f2.cave_arch":  [0,   480, 48, 32],
   "f2.cbraz_0":    [256, 432, 16, 16],
   "f2.cbraz_1":    [272, 432, 16, 16],
   "f2.cbraz_2":    [288, 432, 16, 16],
   "f2.cbraz_3":    [304, 432, 16, 16],
   "f2.cpeb_a":     [256, 256, 16, 16],
   "f2.cpeb_b":     [304, 256, 16, 16]
  }
 };

 /* Quadrants autotile sentiers (terre 96,128 & sable sacré 288,128) */
 addGroundAutotileQuads(SPRITE_DEFS.fdr_enchanted_grounds, "f2.pd_", 96,  128);
 addGroundAutotileQuads(SPRITE_DEFS.fdr_enchanted_grounds, "f2.ps_", 288, 128);

 /* Quadrants autotile eau animée (bande calme y=64, 4 frames, berges transparentes) */
 for (let f = 0; f < 4; f++) {
  addWaterAutotileQuads(SPRITE_DEFS.fdr_water, "f2.w" + f + "_", f * 96, 64);
 }

 let _registered = false;
 let _loadTriggered = false;
 let _activeTheme = "foret_lisieres";
 let _activeSession = null;

 function getAtlas() {
  return window.SpriteAtlas || null;
 }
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
 /* Dessin isolé anti-bavure 1 px (copie native 1:1 entourée d'une marge transparente) */
 function sprClean(c2d, key, dx, dy, dw, dh) {
  const a = getAtlas();
  if (!a || !a.isReady(key)) return false;
  const dims = _spriteDims[key];
  if (!dims || typeof document === "undefined") {
   return a.drawTile(c2d, key, Math.round(dx), Math.round(dy), dw, dh);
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
  if (!entry) return a.drawTile(c2d, key, Math.round(dx), Math.round(dy), dw, dh);
  c2d.imageSmoothingEnabled = false;
  c2d.drawImage(entry.canvas, 1, 1, entry.sw, entry.sh, Math.round(dx), Math.round(dy), dw, dh);
  return true;
 }
 function getForetDef() {
  return (WE.CONNECTED_BIOMES && WE.CONNECTED_BIOMES.foret) || null;
 }
 function setContext(themeHint, session) {
  _activeTheme = themeHint || "foret_lisieres";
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
  const fd = getForetDef();
  return Boolean(fd && fd.isAreaRockyWall && fd.isAreaRockyWall(themeHint, r, c));
 }
 function getGridCell(session, r, c) {
  const s = session || _activeSession;
  const g = s && s.grid;
  if (!g) return -1;
  if (r < 0 || c < 0 || r >= g.length || c >= g[0].length) return -1;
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
  const rows = (session && session.grid && session.grid.length) || 32;
  const cols = (session && session.grid && session.grid[0] && session.grid[0].length) || 32;
  if (p.y <= 3) return "north";
  if (p.y >= rows - 4) return "south";
  if (p.x <= 3) return "west";
  if (p.x >= cols - 4) return "east";
  if (p.id && p.id.indexOf("north") !== -1) return "north";
  return "east";
 }
 /* Détecte si une case T_WALL est dans le prolongement direct d'une sortie de bord de carte */
 function isBorderExitOpening(session, r, c) {
  const s = session || _activeSession;
  const list = s && s.passages;
  const g = s && s.grid;
  if (!list || !g) return null;
  const rows = g.length;
  const cols = g[0].length;
  let best = null;
  for (let i = 0; i < list.length; i++) {
   const p = list[i];
   if (p.kind === "terrier" || p.kind === "galerie" || p.kind === "cabane_entry" || p.kind === "cabane_exit") continue;
   let m = null;
   if (p.y <= 2 && r < p.y && Math.abs(c - p.x) <= 1) m = { p, dir: "north", center: c === p.x };
   else if (p.y >= rows - 3 && r > p.y && Math.abs(c - p.x) <= 1) m = { p, dir: "south", center: c === p.x };
   else if (p.x <= 2 && c < p.x && Math.abs(r - p.y) <= 1) m = { p, dir: "west", center: r === p.y };
   else if (p.x >= cols - 3 && c > p.x && Math.abs(r - p.y) <= 1) m = { p, dir: "east", center: r === p.y };
   if (m) {
    if (m.center) return m;
    if (!best) best = m;
   }
  }
  return best;
 }
 function isPathConn(session, r, c) {
  const s = session || _activeSession;
  const g = s && s.grid;
  if (!g) return false;
  const rows = g.length;
  const cols = g[0].length;
  if (r < 0 || c < 0 || r >= rows || c >= cols) return true;
  if (isPathTile(g[r][c])) return true;
  const ex = isBorderExitOpening(s, r, c);
  return Boolean(ex && ex.center);
 }
 function isWaterConn(session, r, c) {
  const v = getGridCell(session, r, c);
  if (v === -1) return true;
  if (isHazardOrBridge(v)) return true;
  return Boolean(isWaterfallTile(r, c, session));
 }
 function isNearTrailPassage(r, c, session) {
  const s = session || _activeSession;
  const list = s && s.passages;
  if (!list) return false;
  for (let i = 0; i < list.length; i++) {
   const p = list[i];
   if (p.kind === "galerie" || p.kind === "cabane_entry" || p.kind === "cabane_exit") continue;
   if (Math.abs(c - p.x) <= 2 && Math.abs(r - p.y) <= 2) return true;
  }
  return false;
 }
 function isWaterfallTile(r, c, session) {
  const lm = getLandmarks(session);
  if (!lm || !lm.waterfalls) return false;
  for (let i = 0; i < lm.waterfalls.length; i++) {
   if (inBox(r, c, lm.waterfalls[i])) return lm.waterfalls[i];
  }
  return false;
 }

 /* Helper générique d'autotiling 4 quadrants (8×8 -> 16×16) sans aucune couture */
 function drawAutotile4Quad(c2d, sx, sy, prefix, n, s, w, e, nw, ne, sw, se) {
  let kTL, kTR, kBL, kBR;
  if (!n && !w) kTL = prefix + "tl";
  else if (!n && w) kTL = prefix + "t_l";
  else if (n && !w) kTL = prefix + "l_t";
  else if (!nw) kTL = prefix + "i_nw";
  else kTL = prefix + "c_tl";

  if (!n && !e) kTR = prefix + "tr";
  else if (!n && e) kTR = prefix + "t_r";
  else if (n && !e) kTR = prefix + "r_t";
  else if (!ne) kTR = prefix + "i_ne";
  else kTR = prefix + "c_tr";

  if (!s && !w) kBL = prefix + "bl";
  else if (!s && w) kBL = prefix + "b_l";
  else if (s && !w) kBL = prefix + "l_b";
  else if (!sw) kBL = prefix + "i_sw";
  else kBL = prefix + "c_bl";

  if (!s && !e) kBR = prefix + "br";
  else if (!s && e) kBR = prefix + "b_r";
  else if (s && !e) kBR = prefix + "r_b";
  else if (!se) kBR = prefix + "i_se";
  else kBR = prefix + "c_br";

  const ok1 = spr(c2d, kTL, sx, sy, HALF_PX, HALF_PX);
  const ok2 = spr(c2d, kTR, sx + HALF_PX, sy, HALF_PX, HALF_PX);
  const ok3 = spr(c2d, kBL, sx, sy + HALF_PX, HALF_PX, HALF_PX);
  const ok4 = spr(c2d, kBR, sx + HALF_PX, sy + HALF_PX, HALF_PX, HALF_PX);
  return ok1 && ok2 && ok3 && ok4;
 }

 /* 1. SOLS FORESTIERS UNIFIÉS PAR ZONE (zéro damier / zéro ancienne herbe haute en carré) */
 function drawForetBaseFloor(c2d, sx, sy, r, c, themeHint) {
  const h = tileHash(r, c, 73);
  const theme = themeHint || _activeTheme;
  let key, fallback;
  if (theme === "foret_canopee") {
   const m = h % 5;
   key = m === 0 ? "f2.floor_t0" : ((m & 1) ? "f2.floor_t1" : "f2.floor_t2");
   fallback = "#3fa682";
  } else if (theme === "foret_marais_clair" || theme === "foret_gorges") {
   const m = h % 5;
   key = m === 0 ? "f2.floor_a" : ((m & 1) ? "f2.floor_b" : "f2.floor_c");
   fallback = "#69b283";
  } else if (theme === "foret_sanctuaire") {
   const m = h % 6;
   key = m === 0 ? "f2.floor_e0" : ((m & 1) ? "f2.floor_e1" : "f2.floor_e2");
   fallback = "#40b266";
  } else {
   const m = h % 5;
   key = m === 0 ? "f2.floor_e0" : ((m & 1) ? "f2.floor_e1" : "f2.floor_e2");
   fallback = "#40b266";
  }
  if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) {
   c2d.fillStyle = fallback;
   c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  }
 }

 /* 2. SENTIERS AUTOTILÉS PROPRES (coins intérieurs exacts + grain discret anti-aplat) */
 function drawForetPath(c2d, sx, sy, r, c, nb, themeHint, session) {
  const s = session || _activeSession;
  const pN = (nb && isPathTile(nb[0])) || isPathConn(s, r - 1, c);
  const pS = (nb && isPathTile(nb[1])) || isPathConn(s, r + 1, c);
  const pW = (nb && isPathTile(nb[2])) || isPathConn(s, r, c - 1);
  const pE = (nb && isPathTile(nb[3])) || isPathConn(s, r, c + 1);
  const pNW = isPathConn(s, r - 1, c - 1);
  const pNE = isPathConn(s, r - 1, c + 1);
  const pSW = isPathConn(s, r + 1, c - 1);
  const pSE = isPathConn(s, r + 1, c + 1);
  const isSacred = themeHint === "foret_sanctuaire";
  const prefix = isSacred ? "f2.ps_" : "f2.pd_";

  if (!drawAutotile4Quad(c2d, sx, sy, prefix, pN, pS, pW, pE, pNW, pNE, pSW, pSE)) {
   c2d.fillStyle = isSacred ? "#e5c089" : "#b28759";
   c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  }

  /* Subtil grain de terre + cailloux pixel-art pour casser l'effet aplat uni sur les routes */
  const th = tileHash(r, c, 131);
  const connCount = (pN ? 1 : 0) + (pS ? 1 : 0) + (pW ? 1 : 0) + (pE ? 1 : 0);
  if (connCount >= 2) {
   const gx = 6 + (th % 14);
   const gy = 6 + ((th >> 4) % 14);
   c2d.fillStyle = isSacred ? "rgba(166, 128, 72, 0.24)" : "rgba(108, 72, 42, 0.24)";
   c2d.fillRect(sx + gx, sy + gy, 4, 2);
   c2d.fillStyle = isSacred ? "rgba(255, 240, 200, 0.24)" : "rgba(222, 184, 135, 0.22)";
   c2d.fillRect(sx + ((gx + 9) % 20) + 4, sy + ((gy + 7) % 18) + 4, 3, 2);
   if ((th % 9) === 0) {
    c2d.save();
    c2d.globalAlpha = 0.65;
    spr(c2d, (th & 2) ? "f2.cpeb_a" : "f2.cpeb_b", sx + 8, sy + 8, 16, 16);
    c2d.restore();
   }
  }
  /* Transition douce native de l'autotile sans traits droits artificiels */
 }

 /* 3. CHUTE D'EAU ANIMÉE ENCASTRÉE DANS LA FALAISE (zéro barre marron, plonge dans la rivière) */
 function drawWaterfallStream(c2d, sx, sy, r, c, t, wf) {
  const isLeft = c === wf.x0;
  const isRight = c === wf.x1;
  const padL = isLeft ? 3 : 0;
  const padR = isRight ? 3 : 0;
  const wx = sx + padL;
  const ww = TILE_PX - padL - padR;

  if (isLeft || isRight) {
   const rk = (r === wf.y0) ? (isLeft ? "f2.cb_fl" : "f2.cb_fr") : (isLeft ? "f2.cb_bl" : "f2.cb_br");
   spr(c2d, rk, sx, sy, TILE_PX, TILE_PX);
  }

  const grad = c2d.createLinearGradient(wx, sy, wx, sy + TILE_PX);
  grad.addColorStop(0, r === wf.y0 ? "#38bdf8" : "#22a6f2");
  grad.addColorStop(0.55, "#4dc4ff");
  grad.addColorStop(1, r === wf.y1 ? "#bae6fd" : "#38bdf8");
  c2d.fillStyle = grad;
  c2d.fillRect(wx, sy, ww, TILE_PX);

  if (isLeft) {
   c2d.fillStyle = "rgba(14, 65, 112, 0.34)";
   c2d.fillRect(wx, sy, 3, TILE_PX);
  }
  if (isRight) {
   c2d.fillStyle = "rgba(14, 65, 112, 0.34)";
   c2d.fillRect(wx + ww - 3, sy, 3, TILE_PX);
  }

  const flow1 = Math.floor((t * 54) % TILE_PX);
  const flow2 = Math.floor((t * 36 + 13) % TILE_PX);
  c2d.fillStyle = "rgba(224, 242, 254, 0.45)";
  for (let i = 0; i < 3; i++) {
   const lx = wx + 3 + i * 9;
   if (lx + 3 > wx + ww) continue;
   const ly = (flow2 + i * 11 + (c & 1) * 6) % TILE_PX;
   const lh = Math.min(12, TILE_PX - ly);
   c2d.fillRect(lx, sy + ly, 3, lh);
   if (ly + 12 > TILE_PX) c2d.fillRect(lx, sy, 3, (ly + 12) - TILE_PX);
  }
  c2d.fillStyle = "rgba(248, 253, 255, 0.80)";
  for (let i = 0; i < 3; i++) {
   const lx = wx + 5 + i * 8 + ((c + i) & 1);
   if (lx + 2 > wx + ww) continue;
   const ly = (flow1 + i * 10 + (r & 1) * 5) % TILE_PX;
   const lh = Math.min(9, TILE_PX - ly);
   c2d.fillRect(lx, sy + ly, 2, lh);
   if (ly + 9 > TILE_PX) c2d.fillRect(lx, sy, 2, (ly + 9) - TILE_PX);
  }

  if (r === wf.y0) {
   c2d.fillStyle = "rgba(186, 230, 253, 0.55)";
   c2d.fillRect(wx, sy, ww, 3);
   const crest = Math.sin(t * 6 + c * 1.7) * 1.0;
   c2d.fillStyle = "rgba(240, 249, 255, 0.90)";
   c2d.fillRect(wx + 1, sy + 2 + Math.round(crest), ww - 2, 4);
   c2d.fillStyle = "rgba(186, 230, 253, 0.68)";
   c2d.fillRect(wx + 2, sy + 6, ww - 4, 2);
  }

  if (r === wf.y1) {
   const bob = Math.sin(t * 7.2 + c * 2.1) * 1.6;
   c2d.fillStyle = "rgba(240, 249, 255, 0.85)";
   c2d.beginPath();
   c2d.ellipse(wx + ww * 0.5, sy + TILE_PX - 3 + bob, ww * 0.48, 5.5, 0, 0, Math.PI * 2);
   c2d.fill();
   c2d.fillStyle = "rgba(255, 255, 255, 0.72)";
   c2d.beginPath();
   c2d.ellipse(wx + ww * 0.35, sy + TILE_PX - 6 - bob * 0.7, 5, 3, 0, 0, Math.PI * 2);
   c2d.ellipse(wx + ww * 0.68, sy + TILE_PX - 5 + bob * 0.6, 5.5, 3.2, 0, 0, Math.PI * 2);
   c2d.fill();
  }
 }

 /* 4. EAU & BERGES AUTOTILÉES ANIMÉES (fdr_water bande calme y=64, 4 frames) */
 function drawEmeraldWater(c2d, sx, sy, r, c, t, nb, themeHint, session) {
  const theme = themeHint || _activeTheme;
  const s = session || _activeSession;
  const isTerrier = theme === "foret_terrier";
  const wf = (theme === "foret_gorges") ? isWaterfallTile(r, c, s) : false;
  const wFrame = Math.floor(t * 2.0) & 3;
  const prefix = "f2.w" + wFrame + "_";
  const h = tileHash(r, c, 317);

  if (wf) {
   drawWaterfallStream(c2d, sx, sy, r, c, t, wf);
   return;
  }

  const cN = (nb && isHazardOrBridge(nb[0])) || isWaterConn(s, r - 1, c);
  const cS = (nb && isHazardOrBridge(nb[1])) || isWaterConn(s, r + 1, c);
  const cW = (nb && isHazardOrBridge(nb[2])) || isWaterConn(s, r, c - 1);
  const cE = (nb && isHazardOrBridge(nb[3])) || isWaterConn(s, r, c + 1);
  const cNW = isWaterConn(s, r - 1, c - 1);
  const cNE = isWaterConn(s, r - 1, c + 1);
  const cSW = isWaterConn(s, r + 1, c - 1);
  const cSE = isWaterConn(s, r + 1, c + 1);

  if (!drawAutotile4Quad(c2d, sx, sy, prefix, cN, cS, cW, cE, cNW, cNE, cSW, cSE)) {
   c2d.fillStyle = "#32a4ff";
   c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  }

  const interior = cN && cS && cW && cE;
  const aFrame = Math.floor(t * 2.2 + (h & 3)) & 3;
  if (isTerrier && interior && (h % 3) === 0) {
   spr(c2d, "f2.aglow_" + aFrame, sx, sy, TILE_PX, TILE_PX);
  } else if (theme === "foret_marais_clair" && interior && (h % 5) === 0) {
   spr(c2d, ((h % 10 === 0) ? "f2.alily_p" : "f2.alily_") + aFrame, sx, sy, TILE_PX, TILE_PX);
  } else if (theme === "foret_canopee" && interior && (h % 3) === 0) {
   spr(c2d, "f2.alily_p" + aFrame, sx, sy, TILE_PX, TILE_PX);
  } else if (theme === "foret_sanctuaire" && interior && (h % 6) === 0) {
   spr(c2d, "f2.alily_g" + aFrame, sx, sy, TILE_PX, TILE_PX);
  } else if (theme === "foret_lisieres" && interior && (h % 7) === 0) {
   spr(c2d, "f2.alily_" + aFrame, sx, sy, TILE_PX, TILE_PX);
  } else if (interior && (h % 9) === 0) {
   c2d.save();
   c2d.globalAlpha = 0.55;
   spr(c2d, "f2.aripple_" + aFrame, sx, sy, TILE_PX, TILE_PX);
   c2d.restore();
  }
  /* Filets de courant amont alimentant les 2 cascades (Z4, hors-carte → chutes) */
  if (theme === "foret_gorges" && r <= 9) {
   const drift = Math.floor((t * 26) % TILE_PX);
   c2d.save();
   c2d.fillStyle = "rgba(224, 242, 254, 0.48)";
   if (r === 9) {
    const fy = (drift + (c & 1) * 9) % (TILE_PX - 6);
    c2d.fillRect(sx + 8, sy + fy, 2, 7);
    c2d.fillRect(sx + 20, sy + ((fy + 10) % (TILE_PX - 6)), 2, 7);
   } else {
    const dir = c < 16 ? 1 : -1;
    const fx = dir > 0 ? ((drift + (r & 1) * 11) % (TILE_PX - 8)) : (TILE_PX - 8 - ((drift + (r & 1) * 11) % (TILE_PX - 8)));
    c2d.fillRect(sx + fx, sy + 10 + (c & 1) * 4, 8, 2);
    c2d.fillRect(sx + ((fx + 14) % (TILE_PX - 6)), sy + 20 - (c & 1) * 3, 6, 2);
   }
   c2d.restore();
  }
  /* Bassin de réception animé directement au pied des chutes d'eau (Z4) */
  if (theme === "foret_gorges" && isWaterfallTile(r - 1, c, s)) {
   const bob = Math.sin(t * 6.5 + c * 1.9) * 1.8;
   const ring = 0.45 + 0.35 * Math.sin(t * 4.8 + c);
   c2d.save();
   c2d.fillStyle = "rgba(240, 249, 255, 0.78)";
   c2d.beginPath();
   c2d.ellipse(sx + 16, sy + 5 + bob * 0.6, 14, 5.5, 0, 0, Math.PI * 2);
   c2d.fill();
   c2d.strokeStyle = `rgba(224, 242, 254, ${ring.toFixed(2)})`;
   c2d.lineWidth = 1.6;
   c2d.beginPath();
   c2d.ellipse(sx + 16, sy + 13, 12 + bob, 4.5, 0, 0, Math.PI * 2);
   c2d.stroke();
   c2d.fillStyle = "rgba(255, 255, 255, 0.68)";
   c2d.fillRect(sx + 7 + Math.round(bob), sy + 9, 3, 2);
   c2d.fillRect(sx + 21 - Math.round(bob), sy + 11, 3, 2);
   c2d.restore();
  }
 }

 /* 5. PONTS & PONTONS BOIS CONTINUS QUI VONT JUSQU'AU BOUT DES BERGES */
 function drawForetBridge(c2d, sx, sy, r, c, t, nb, themeHint, session) {
  const theme = themeHint || _activeTheme;
  const bN = nb[0] === T_BRIDGE;
  const bS = nb[1] === T_BRIDGE;
  const bW = nb[2] === T_BRIDGE;
  const bE = nb[3] === T_BRIDGE;
  const vertical = (theme === "foret_gorges") || ((bN || bS) && !(bW || bE));

  /* Dessous : eau avec vraie connectivité de berge (jamais d'eau forcée sous une culée sur terre) */
  const hasWaterAround = nb[0] === T_HAZARD || nb[1] === T_HAZARD || nb[2] === T_HAZARD || nb[3] === T_HAZARD;
  if (hasWaterAround || (vertical ? (bN && bS) : (bW && bE))) {
   drawEmeraldWater(c2d, sx, sy, r, c, t, nb, theme, session);
  } else {
   drawForetPath(c2d, sx, sy, r, c, nb, theme, session);
  }

  /* Ombre douce du tablier sur l'eau */
  c2d.fillStyle = "rgba(8, 28, 44, 0.34)";
  if (vertical) {
   c2d.fillRect(sx + (!bW ? 2 : 0), sy, TILE_PX - (!bW ? 2 : 0) - (!bE ? 2 : 0), TILE_PX + (!bS ? 3 : 0));
  } else {
   c2d.fillRect(sx - (!bW ? 2 : 0), sy + 4, TILE_PX + (!bW ? 2 : 0) + (!bE ? 2 : 0), TILE_PX - 2);
  }

  if (vertical) {
   /* Pont vertical : planches pleines continues + culée prolongée de 5 px sur berge Nord & Sud */
   const colSuffix = !bW ? "l" : (!bE ? "r" : "m");
   const key = "f2.br_m" + colSuffix;
   const extTop = !bN ? 5 : 0;
   const extBot = !bS ? 5 : 0;
   if (!spr(c2d, key, sx, sy - extTop, TILE_PX, TILE_PX + extTop + extBot)) {
    c2d.fillStyle = "#9c6d3f";
    c2d.fillRect(sx + 2, sy - extTop, TILE_PX - 4, TILE_PX + extTop + extBot);
   }
   /* Poteaux bois d'ancrage aux extrémités du garde-corps */
   if (!bN && (!bW || !bE)) {
    const px = !bW ? sx + 2 : sx + TILE_PX - 8;
    c2d.fillStyle = "#4d2c15";
    c2d.fillRect(px, sy - 4, 6, 8);
    c2d.fillStyle = "#d9ad73";
    c2d.fillRect(px + 1, sy - 3, 4, 3);
   }
   if (!bS && (!bW || !bE)) {
    const px = !bW ? sx + 2 : sx + TILE_PX - 8;
    c2d.fillStyle = "#4d2c15";
    c2d.fillRect(px, sy + TILE_PX - 3, 6, 8);
    c2d.fillStyle = "#d9ad73";
    c2d.fillRect(px + 1, sy + TILE_PX - 2, 4, 3);
   }
  } else {
   /* Pont horizontal natif fdr_grasslands (zéro rotation, prolongé de 5 px sur berges Ouest & Est) */
   const isSingleRow = !bN && !bS;
   const extL = !bW ? 5 : 0;
   const extR = !bE ? 5 : 0;
   const dw = TILE_PX + extL + extR;
   const dx = sx - extL;

   if (isSingleRow) {
    /* Passerelle 1 case (Terrier Z2) : rambarde haute + tablier + rambarde basse sans couture */
    const ok1 = spr(c2d, "f2.hbr_1t", dx, sy, dw, HALF_PX);
    const ok2 = spr(c2d, "f2.hbr_1b", dx, sy + HALF_PX, dw, HALF_PX);
    if (!ok1 || !ok2) {
     c2d.fillStyle = "#9c6d3f";
     c2d.fillRect(dx, sy + 2, dw, TILE_PX - 4);
    }
   } else {
    const rowChar = !bN ? "t" : (!bS ? "b" : "m");
    /* On utilise la tranche centrale 'm' sur toute la portée pour aller bord à bord sans espace vide */
    const key = "f2.hbr_" + rowChar + "m";
    if (!spr(c2d, key, dx, sy, dw, TILE_PX)) {
     c2d.fillStyle = "#9c6d3f";
     c2d.fillRect(dx, sy + 2, dw, TILE_PX - 4);
    }
   }
   /* Poteaux d'ancrage bois sur la berge aux 4 coins du ponton */
   if (!bW && (!bN || !bS || isSingleRow)) {
    c2d.fillStyle = "#4d2c15";
    if (!bN || isSingleRow) {
     c2d.fillRect(dx, sy + 1, 6, 8);
     c2d.fillStyle = "#d9ad73";
     c2d.fillRect(dx + 1, sy + 2, 4, 3);
    }
    if (!bS || isSingleRow) {
     c2d.fillStyle = "#4d2c15";
     c2d.fillRect(dx, sy + TILE_PX - 9, 6, 8);
     c2d.fillStyle = "#d9ad73";
     c2d.fillRect(dx + 1, sy + TILE_PX - 8, 4, 3);
    }
   }
   if (!bE && (!bN || !bS || isSingleRow)) {
    const rx = dx + dw - 6;
    if (!bN || isSingleRow) {
     c2d.fillStyle = "#4d2c15";
     c2d.fillRect(rx, sy + 1, 6, 8);
     c2d.fillStyle = "#d9ad73";
     c2d.fillRect(rx + 1, sy + 2, 4, 3);
    }
    if (!bS || isSingleRow) {
     c2d.fillStyle = "#4d2c15";
     c2d.fillRect(rx, sy + TILE_PX - 9, 6, 8);
     c2d.fillStyle = "#d9ad73";
     c2d.fillRect(rx + 1, sy + TILE_PX - 8, 4, 3);
    }
   }
  }
 }

 /* 6. DÉCORS AU SOL DISCRETS & PIERRES ANCRÉES (échelle pixel-art exacte) */
 function drawAnchoredMenhir(c2d, sx, sy, variantKey) {
  /* Socle ombre douce + touffe de mousse pour intégrer la pierre dressée au sol */
  c2d.fillStyle = "rgba(8, 26, 20, 0.34)";
  c2d.beginPath();
  c2d.ellipse(sx + 16, sy + TILE_PX - 2, 14, 6, 0, 0, Math.PI * 2);
  c2d.fill();
  /* Ratio entier exact ×2 (16×32 -> 32×64) : zéro déformation de pixels */
  sprClean(c2d, variantKey, sx, sy - TILE_PX, 32, 64);
  spr(c2d, "f2.tuft_a", sx, sy + 6, 32, 32);
 }

 function drawForetGroundDecal(c2d, sx, sy, r, c, tile, themeHint, session) {
  const theme = themeHint || _activeTheme;
  const lm = getLandmarks(session);
  const fb = WE.FORET_BUILDINGS;
  if (fb && fb.drawGroundDecal && fb.drawGroundDecal(c2d, sx, sy, r, c, tile, theme, session)) return;

  if (theme === "foret_canopee" && lm && lm.sporeCircle && tile !== T_WALL) {
   const sc = lm.sporeCircle;
   const dist = Math.hypot(c - sc.cx, r - sc.cy);
   if (Math.abs(dist - sc.r) < 0.72) {
    spr(c2d, ((r + c) & 1) ? "f2.ef_cl_r0" : "f2.ef_cl_b0", sx, sy, 32, 32);
    return;
   }
  }
  if (theme === "foret_gorges" && lm && lm.druidAltar && tile !== T_WALL) {
   const da = lm.druidAltar;
   const dist = Math.hypot(c - da.cx, r - da.cy);
   if (Math.abs(dist - 2.4) < 0.55) {
    spr(c2d, ((r + c) & 1) ? "f2.cpeb_a" : "f2.rock_c", sx + 8, sy + 8, 16, 16);
    return;
   }
   if (dist <= 1.1) {
    spr(c2d, "f2.fcl_p", sx, sy, 32, 32);
    return;
   }
  }
  if (theme === "foret_sanctuaire" && lm && tile !== T_WALL) {
   const sr = lm.sacredRing;
   if (sr && Math.abs(Math.hypot(c - sr.cx, r - sr.cy) - sr.r) < 0.65 && ((r + c) & 1) === 0) {
    spr(c2d, "f2.flower_y", sx, sy, 32, 32);
   }
  }
  if (theme === "foret_lisieres" && lm && tile === T_FLOOR) {
   if (lm.mushroomClusters) {
    for (let i = 0; i < lm.mushroomClusters.length; i++) {
     if (lm.mushroomClusters[i].x === c && lm.mushroomClusters[i].y === r) {
      spr(c2d, (i & 1) ? "f2.ef_cl_r1" : "f2.ef_cl_m0", sx, sy, 32, 32);
      return;
     }
    }
   }
  }
  if (tile !== T_FLOOR) return;
  const h = tileHash(r, c, 521);
  const mod = h % 24;
  if (mod === 0) spr(c2d, "f2.fern_a", sx, sy, 32, 32);
  else if (mod === 1) spr(c2d, "f2.flower_w", sx, sy, 32, 32);
  else if (mod === 2) spr(c2d, theme === "foret_canopee" ? "f2.ef_cl_r0" : "f2.flower_p", sx, sy, 32, 32);
  else if (mod === 3 && theme === "foret_canopee") spr(c2d, "f2.ef_cl_m0", sx, sy, 32, 32);
  else if (mod === 4) spr(c2d, (h & 1) ? "f2.gtuft_a" : "f2.gtuft_b", sx, sy, 32, 32);
  else if (mod === 5) spr(c2d, (theme === "foret_gorges") ? "f2.fern_b" : "f2.fcl_w", sx, sy, 32, 32);
  else if (mod === 6 && theme === "foret_sanctuaire") spr(c2d, "f2.flower_y", sx, sy, 32, 32);
 }

 /* 7. HAUTES HERBES DENSES 100 % TUILES (tgrass_grn / tgrass_em + premier plan _fg) */
 function getTallGrassKey(theme) {
  if (theme === "foret_canopee" || theme === "foret_gorges" || theme === "foret_terrier") {
   return "f2.tgrass_em";
  }
  return "f2.tgrass_grn";
 }

 function drawForetTallGrass(c2d, sx, sy, r, c, t, pDx, pDy, pMoving, themeHint) {
  const theme = themeHint || _activeTheme;
  const isTerrier = theme === "foret_terrier";
  const h = tileHash(r, c, 613);
  const dist = Math.hypot(pDx || 0, pDy || 0);
  const prox = dist < 0.85 ? Math.max(0, 1 - dist / 0.85) : 0;
  const rustle = prox > 0 ? Math.sin(t * (pMoving ? 17 : 6) + c * 1.9 + r * 1.3) * (pMoving ? 1.8 : 0.5) * prox : 0;
  const breeze = Math.sin(t * 2.0 + c * 0.65 + r * 0.45) * 0.9;
  const ox = Math.round(breeze * 0.45 + rustle * 0.65);

  /* Tuile dense ancrée pixel-exact (zéro glissement horizontal / zéro fente entre cases) */
  const baseKey = getTallGrassKey(theme);
  spr(c2d, baseKey, sx, sy, TILE_PX, TILE_PX);

  if (isTerrier) {
   if ((h % 3) === 0) spr(c2d, "f2.ef_cl_b0", sx + ox, sy + 2, 32, 32);
   else if ((h % 4) === 1) spr(c2d, "f2.fern_c", sx + ox, sy, 32, 32);
   return true;
  }
  if ((h % 5) === 0) {
   const dec = theme === "foret_canopee"
    ? ((h & 2) ? "f2.shroom_p1" : "f2.shroom_r1")
    : ((h & 2) ? "f2.flower_w" : "f2.flower_y");
   spr(c2d, dec, sx + 8 + ox, sy + 6, 16, 16);
  }
  return true;
 }

 function drawForetTallGrassForeground(c2d, sx, sy, r, c, t, pDx, pDy, pMoving, themeHint) {
  /* Brins organiques devant les pieds du joueur (aligné Prairie : zéro bloc rectangulaire opaque) */
  const theme = themeHint || _activeTheme;
  const emerald = theme === "foret_canopee" || theme === "foret_gorges" || theme === "foret_terrier";
  const rustle = Math.sin(t * (pMoving ? 18 : 6) + c * 1.7 + r) * (pMoving ? 2.0 : 0.45);
  const breeze = Math.sin(t * 2.1 + c * 0.65 + r * 0.45) * 1.0;
  const baseCol = emerald ? "#164e42" : "#1b4d2e";
  const tipCol = emerald ? "#34a07e" : "#4a9854";
  const blades = [
   [7, 29, 8.5, breeze - 2.3 - rustle],
   [12, 30, 7.0, breeze - 1.2 - rustle * 0.8],
   [20, 30, 7.0, breeze + 1.2 + rustle * 0.8],
   [25, 29, 8.5, breeze + 2.3 + rustle]
  ];
  c2d.save();
  c2d.globalAlpha = 0.78;
  c2d.lineCap = "round";
  for (let i = 0; i < blades.length; i++) {
   const b = blades[i];
   c2d.strokeStyle = (i === 0 || i === 3) ? baseCol : tipCol;
   c2d.lineWidth = 1.8;
   c2d.beginPath();
   c2d.moveTo(sx + b[0], sy + b[1]);
   c2d.quadraticCurveTo(sx + b[0] + b[3] * 0.45, sy + b[1] - b[2] * 0.55, sx + b[0] + b[3], sy + b[1] - b[2]);
   c2d.stroke();
  }
  c2d.restore();
  return true;
 }

 /* 8. MONUMENTS & FALAISES ÉPAISSES */
 function drawMotherTreeMonument(c2d, sx, sy, t) {
  /* Socle 4×4 (18..21, 20..23) = 128×128 px. Un seul Arbre-Mère complet 96×96 en ×2 exact (192×192) */
  const bx = sx - 3 * TILE_PX;
  const by = sy - 3 * TILE_PX;
  const cx = bx + 64;
  const footY = by + 124;

  /* Grande ombre douce sous la canopée */
  c2d.fillStyle = "rgba(6, 22, 16, 0.36)";
  c2d.beginPath();
  c2d.ellipse(cx, footY - 12, 72, 24, 0, 0, Math.PI * 2);
  c2d.fill();

  /* L'Arbre-Mère / Maison Champignon isolée anti-bavure (96×86 -> 192×172 exact ×2) */
  sprClean(c2d, "f2.ef_mother_tree", cx - 96, footY - 172, 192, 172);

  /* Petits champignons lumineux discrets au pied des racines */
  sprClean(c2d, "f2.ef_cl_b0", bx + 8, by + 98, 32, 32);
  sprClean(c2d, "f2.ef_cl_b1", bx + 88, by + 98, 32, 32);

  /* Halo émeraude doux pulsant au cœur des racines */
  const pulse = 0.24 + 0.16 * Math.sin(t * 2.2);
  const glow = c2d.createRadialGradient(cx, footY - 26, 4, cx, footY - 26, 38);
  glow.addColorStop(0, `rgba(110, 231, 183, ${pulse.toFixed(2)})`);
  glow.addColorStop(1, "rgba(110, 231, 183, 0)");
  c2d.fillStyle = glow;
  c2d.beginPath();
  c2d.arc(cx, footY - 26, 38, 0, Math.PI * 2);
  c2d.fill();
 }

 function drawWorldTreeStumpTile(c2d, sx, sy, r, c, t, lm) {
  const wt = lm && lm.worldTreeRoots;
  const x0 = wt ? wt.x0 : 22;
  const y0 = wt ? wt.y0 : 7;
  const y1 = wt ? wt.y1 : 19;
  const h = tileHash(r, c, 701);
  drawForetBaseFloor(c2d, sx, sy, r, c, "foret_sanctuaire");
  if (r === y1) {
   spr(c2d, (c === x0) ? "f2.cb_bl" : "f2.cb_bm", sx, sy, TILE_PX, TILE_PX);
  } else if (r === y1 - 1) {
   spr(c2d, (c === x0) ? "f2.cb_fl" : "f2.cb_fm", sx, sy, TILE_PX, TILE_PX);
  } else if (c === x0) {
   c2d.fillStyle = "rgba(42, 32, 24, 0.45)";
   c2d.fillRect(sx, sy, 4, TILE_PX);
  }
  if (r <= y1 - 2) {
   spr(c2d, (h % 3 === 0) ? "f2.canopy_blu_a" : "f2.canopy_grn_a", sx - 2, sy - 4, 36, 36);
  } else if (c === x0 && (h % 2 === 0)) {
   spr(c2d, "f2.ef_cl_b0", sx, sy + 2, 32, 32);
  }
  if (c === x0 + 1 && r === y0 + 6) {
   sprClean(c2d, "f2.ef_mother_tree", sx - 64, sy - 98, 192, 172);
  } else if (c === x0 + 1 && (r === y0 + 2 || r === y0 + 10)) {
   spr(c2d, "f2.tree_blu_w", sx - 16, sy - 32, 128, 96);
  }
 }

 function isRockyPlateauCell(themeHint, r, c) {
  return isRockyCell(themeHint, r, c) && isRockyCell(themeHint, r + 1, c) && isRockyCell(themeHint, r + 2, c);
 }

 /* Falaise rocheuse épaisse + couronnement plateau autotilé Set B + bosquet irrégulier Z0 */
 function drawMossyRockWall(c2d, sx, sy, r, c, t, themeHint, session) {
  const wf = (themeHint === "foret_gorges") ? isWaterfallTile(r, c, session) : false;
  if (wf) {
   drawWaterfallStream(c2d, sx, sy, r, c, t, wf);
   return;
  }

  const lm = getLandmarks(session);
  const rh = (themeHint === "foret_lisieres" && lm) ? lm.rootHollow : null;

  /* Arche rocheuse 3×2 intégrée dans le tertre Sud de Z0 (Terrier des Racines) */
  if (rh) {
   if (r === rh.y - 1 && c === rh.x - 1) { spr(c2d, "f2.cave_tl", sx, sy, TILE_PX, TILE_PX); return; }
   if (r === rh.y - 1 && c === rh.x)     { spr(c2d, "f2.cave_tm", sx, sy, TILE_PX, TILE_PX); return; }
   if (r === rh.y - 1 && c === rh.x + 1) { spr(c2d, "f2.cave_tr", sx, sy, TILE_PX, TILE_PX); return; }
   if (r === rh.y     && c === rh.x - 1) {
    drawForetBaseFloor(c2d, sx, sy, r, c, themeHint);
    c2d.fillStyle = "rgba(6, 20, 14, 0.24)";
    c2d.fillRect(sx, sy + TILE_PX - 4, TILE_PX, 4);
    spr(c2d, "f2.cave_bl", sx, sy, TILE_PX, TILE_PX);
    sprClean(c2d, "f2.ef_cl_b0", sx - 2, sy + 8, 24, 24);
    return;
   }
   if (r === rh.y     && c === rh.x + 1) {
    drawForetBaseFloor(c2d, sx, sy, r, c, themeHint);
    c2d.fillStyle = "rgba(6, 20, 14, 0.24)";
    c2d.fillRect(sx, sy + TILE_PX - 4, TILE_PX, 4);
    spr(c2d, "f2.cave_br", sx, sy, TILE_PX, TILE_PX);
    sprClean(c2d, "f2.ef_cl_b1", sx + 10, sy + 8, 24, 24);
    return;
   }
  }

  const sR = isRockyCell(themeHint, r + 1, c);
  const s2R = isRockyCell(themeHint, r + 2, c);
  const wR = isRockyCell(themeHint, r, c - 1);
  const eR = isRockyCell(themeHint, r, c + 1);
  const h = tileHash(r, c, 829);

  drawForetBaseFloor(c2d, sx, sy, r, c, themeHint);

  if (!sR) {
   c2d.fillStyle = "rgba(6, 20, 14, 0.24)";
   c2d.fillRect(sx + (!wR ? 4 : 0), sy + TILE_PX - 4, TILE_PX - (!wR ? 4 : 0) - (!eR ? 4 : 0), 4);
   const key = !wR ? "f2.cb_bl" : (!eR ? "f2.cb_br" : "f2.cb_bm");
   spr(c2d, key, sx, sy, TILE_PX, TILE_PX);
   return;
  }
  if (!s2R) {
   const key = !wR ? "f2.cb_fl" : (!eR ? "f2.cb_fr" : "f2.cb_fm");
   spr(c2d, key, sx, sy, TILE_PX, TILE_PX);
   return;
  }

  /* Couronnement plateau rocheux autotilé (bords arrondis + lèvre Sud + angles rentrants) */
  const pN = isRockyPlateauCell(themeHint, r - 1, c);
  const pS = isRockyPlateauCell(themeHint, r + 1, c);
  const pW = isRockyPlateauCell(themeHint, r, c - 1);
  const pE = isRockyPlateauCell(themeHint, r, c + 1);
  let pKey = "f2.cb_cm";
  if (!pN && !pW) pKey = "f2.cb_tl";
  else if (!pN && !pE) pKey = "f2.cb_tr";
  else if (!pN) pKey = "f2.cb_tm";
  else if (!pW && !pS) pKey = "f2.cb_bl_lip";
  else if (!pE && !pS) pKey = "f2.cb_br_lip";
  else if (!pW) pKey = "f2.cb_ml";
  else if (!pE) pKey = "f2.cb_mr";
  else if (!pS) pKey = "f2.cb_bm_lip";
  spr(c2d, pKey, sx, sy, TILE_PX, TILE_PX);
  if (pKey === "f2.cb_cm") {
   if (!isRockyPlateauCell(themeHint, r - 1, c + 1)) spr(c2d, "f2.cb_in_ne", sx, sy, TILE_PX, TILE_PX);
   if (!isRockyPlateauCell(themeHint, r - 1, c - 1)) spr(c2d, "f2.cb_in_nw", sx, sy, TILE_PX, TILE_PX);
  }

  /* Petit bosquet soigné sur le tertre de la grotte Z0 (contour propre, relief & profondeur) */
  if (rh && r >= rh.y - 5 && r <= rh.y - 2 && c >= rh.x - 3 && c <= rh.x + 3) {
   const dr = r - rh.y;
   const dc = c - rh.x;
   if (dr === -5 && dc === -1) {
    sprClean(c2d, "f2.tree_grn_a", sx - 4, sy - 26, 40, 56);
   } else if (dr === -4 && dc === -2) {
    sprClean(c2d, "f2.bush_grn_a", sx + 1, sy - 2, 30, 30);
   } else if (dr === -4 && dc === 0) {
    sprClean(c2d, "f2.tree_grn_b", sx - 4, sy - 26, 40, 56);
   } else if (dr === -4 && dc === 1) {
    sprClean(c2d, "f2.bush_grn_b", sx + 1, sy - 2, 30, 30);
   } else if (dr === -3 && dc === -3) {
    spr(c2d, "f2.fern_a", sx + 4, sy + 4, 24, 24);
   } else if (dr === -3 && dc === -1) {
    sprClean(c2d, "f2.boulder_a", sx + 2, sy + 2, 28, 28);
   } else if (dr === -3 && dc === 2) {
    sprClean(c2d, "f2.tree_grn_a", sx - 4, sy - 26, 40, 56);
   } else if (dr === -2 && dc === -2) {
    spr(c2d, "f2.fern_b", sx + 4, sy + 2, 24, 24);
   } else if (dr === -2 && dc === 1) {
    spr(c2d, "f2.shroom_p1", sx + 6, sy + 4, 20, 20);
   } else if (dr === -2 && dc === 3) {
    spr(c2d, "f2.rock_a", sx + 4, sy + 6, 22, 22);
   }
   return;
  }

  /* Bosquets irréguliers derrière les 2 cascades de Z4 (autour des cours d'eau amont) */
  if (themeHint === "foret_gorges" && r >= 5 && r <= 9) {
   if ((r === 5 && c === 1) || (r === 5 && c === 3) || (r === 5 && c === 28) || (r === 5 && c === 30)) {
    sprClean(c2d, (c & 1) ? "f2.tree_grn_a" : "f2.tree_grn_b", sx - 4, sy - 26, 40, 56);
   } else if ((r === 6 && c === 2) || (r === 6 && c === 5) || (r === 6 && c === 26) || (r === 6 && c === 29)) {
    sprClean(c2d, (c & 1) ? "f2.bush_grn_a" : "f2.bush_grn_b", sx + 1, sy - 2, 30, 30);
   } else if ((r === 7 && c === 6) || (r === 7 && c === 25)) {
    sprClean(c2d, "f2.tree_grn_b", sx - 4, sy - 26, 40, 56);
   } else if ((r === 8 && c === 7) || (r === 8 && c === 24)) {
    sprClean(c2d, "f2.bush_grn_a", sx + 1, sy - 2, 30, 30);
   } else if ((r === 6 && c === 4) || (r === 9 && c === 2) || (r === 9 && c === 29)) {
    sprClean(c2d, "f2.boulder_a", sx + 2, sy + 2, 28, 28);
   } else if ((r === 9 && c === 6) || (r === 9 && c === 25) || (r === 6 && c === 27)) {
    spr(c2d, "f2.fern_a", sx + 4, sy + 4, 24, 24);
   } else if ((r === 9 && c === 7) || (r === 9 && c === 24)) {
    spr(c2d, "f2.rock_a", sx + 4, sy + 6, 22, 22);
   } else if ((r === 9 && c === 1) || (r === 9 && c === 30)) {
    spr(c2d, "f2.shroom_p1", sx + 6, sy + 4, 20, 20);
   }
   return;
  }

  const m = h % 11;
  if (m === 0 || m === 5) {
   sprClean(c2d, (h & 1) ? "f2.boulder_a" : "f2.boulder_b", sx, sy, 32, 32);
  } else if (m === 2 || m === 8) {
   sprClean(c2d, "f2.tree_grn_a", sx - 4, sy - 28, 40, 60);
  } else if (m === 4) {
   sprClean(c2d, "f2.bush_grn_a", sx, sy - 2, 32, 32);
  } else if (m === 7) {
   spr(c2d, "f2.fern_a", sx, sy, 32, 32);
  }
 }

 function drawBasicCabinWall(c2d, sx, sy, r, c, cab) {
  const isRoof = r <= cab.y0 + 2;
  c2d.fillStyle = isRoof ? "#5b3b24" : "#8b6342";
  c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
 }
 function drawBasicRuinWall(c2d, sx, sy, r, c) {
  if (!spr(c2d, "f2.cb_bm", sx, sy, TILE_PX, TILE_PX)) {
   c2d.fillStyle = "#5b6962";
   c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  }
 }

 function drawForetWallTile(c2d, sx, sy, r, c, t, nW, sW, wW, eW, themeHint, session) {
  const theme = themeHint || _activeTheme;
  const lm = getLandmarks(session);
  const fb = WE.FORET_BUILDINGS;
  if (fb && fb.drawWallTile && fb.drawWallTile(c2d, sx, sy, r, c, t, nW, sW, wW, eW, theme, session)) return true;

  /* Ouverture visuelle propre des sorties de bord de carte : le sentier se prolonge hors écran */
  const exitOpen = isBorderExitOpening(session, r, c);
  if (exitOpen) {
   drawForetBaseFloor(c2d, sx, sy, r, c, theme);
   if (exitOpen.center) {
    const nbFake = [
     (exitOpen.dir === "north" || exitOpen.dir === "south") ? T_PATH : T_FLOOR,
     (exitOpen.dir === "north" || exitOpen.dir === "south") ? T_PATH : T_FLOOR,
     (exitOpen.dir === "west" || exitOpen.dir === "east") ? T_PATH : T_FLOOR,
     (exitOpen.dir === "west" || exitOpen.dir === "east") ? T_PATH : T_FLOOR
    ];
    drawForetPath(c2d, sx, sy, r, c, nbFake, theme, session);
   } else {
    /* Encadrement naturel par un buisson soigné sur le bord de la trouée */
    const bk = theme === "foret_canopee" ? "f2.bush_pur_a" : "f2.bush_grn_a";
    sprClean(c2d, bk, sx, sy - 2, 32, 32);
   }
   return true;
  }

  if (theme === "foret_lisieres" && lm) {
   if (lm.motherTree && inBox(r, c, lm.motherTree)) {
    if (r === lm.motherTree.y1 && c === lm.motherTree.x1) drawMotherTreeMonument(c2d, sx, sy, t);
    return true;
   }
   if (lm.standingStones) {
    for (let i = 0; i < lm.standingStones.length; i++) {
     if (lm.standingStones[i].x === c && lm.standingStones[i].y === r) {
      drawAnchoredMenhir(c2d, sx, sy, (i & 1) ? "f2.menhir_b" : "f2.menhir_a");
      return true;
     }
    }
   }
  }
  if (theme === "foret_canopee" && lm) {
   if (lm.herbalistCabin && inBox(r, c, lm.herbalistCabin)) {
    drawBasicCabinWall(c2d, sx, sy, r, c, lm.herbalistCabin);
    return true;
   }
   if (lm.giantMushrooms) {
    for (let i = 0; i < lm.giantMushrooms.length; i++) {
     if (lm.giantMushrooms[i].x === c && lm.giantMushrooms[i].y === r) {
      c2d.fillStyle = "rgba(6, 22, 16, 0.30)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + TILE_PX - 4, 14, 5.5, 0, 0, Math.PI * 2);
      c2d.fill();
      const k = (i % 3 === 0) ? "f2.ef_sh_r0" : ((i % 3 === 1) ? "f2.ef_sh_m1" : "f2.ef_sh_b1");
      sprClean(c2d, k, sx - 8, sy - 20, 48, 48);
      return true;
     }
    }
   }
  }
  if (theme === "foret_marais_clair" && lm) {
   if (lm.ruins) {
    for (let i = 0; i < lm.ruins.length; i++) {
     if (inBox(r, c, lm.ruins[i])) {
      drawBasicRuinWall(c2d, sx, sy, r, c);
      return true;
     }
    }
   }
   if (lm.mistLanterns) {
    for (let i = 0; i < lm.mistLanterns.length; i++) {
     if (lm.mistLanterns[i].x === c && lm.mistLanterns[i].y === r) {
      c2d.fillStyle = "rgba(8, 24, 18, 0.34)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + TILE_PX - 2, 12, 5, 0, 0, Math.PI * 2);
      c2d.fill();
      const frame = Math.floor((t * 6 + i) % 4);
      spr(c2d, "f2.atotem_" + frame, sx, sy - 24, 32, 64);
      return true;
     }
    }
   }
  }
  if (theme === "foret_gorges" && lm && lm.druidAltar && lm.druidAltar.menhirs) {
   const men = lm.druidAltar.menhirs;
   for (let i = 0; i < men.length; i++) {
    if (men[i].x === c && men[i].y === r) {
     drawAnchoredMenhir(c2d, sx, sy, (i & 1) ? "f2.menhir_b" : "f2.menhir_a");
     return true;
    }
   }
  }
  if (theme === "foret_sanctuaire" && lm) {
   if (lm.worldTreeRoots && inBox(r, c, lm.worldTreeRoots)) {
    drawWorldTreeStumpTile(c2d, sx, sy, r, c, t, lm);
    return true;
   }
   if (lm.pillars) {
    for (let i = 0; i < lm.pillars.length; i++) {
     if (lm.pillars[i].x === c && lm.pillars[i].y === r) {
      drawAnchoredMenhir(c2d, sx, sy, (i & 1) ? "f2.menhir_b" : "f2.menhir_a");
      return true;
     }
    }
   }
  }
  if (isRockyCell(theme, r, c)) {
   drawMossyRockWall(c2d, sx, sy, r, c, t, theme, session);
   return true;
  }

  /* Arbres, buissons, champignons & canopée (rendu isolé sprClean, ratio exact, zéro bavure) */
  const h = tileHash(r, c, 907);
  if (nW && sW && wW && eW && (h % 3) !== 0) {
   const ck = theme === "foret_canopee"
    ? ((h & 1) ? "f2.canopy_pur_a" : "f2.canopy_grn_b")
    : ((theme === "foret_sanctuaire" && (h & 1)) ? "f2.canopy_blu_a" : ((h & 1) ? "f2.canopy_grn_a" : "f2.canopy_grn_b"));
   sprClean(c2d, ck, sx - 2, sy - 2, 36, 36);
   return true;
  }
  c2d.fillStyle = "rgba(6, 22, 16, 0.28)";
  c2d.beginPath();
  c2d.ellipse(sx + 16, sy + TILE_PX - 4, 13, 5, 0, 0, Math.PI * 2);
  c2d.fill();
  if (isNearTrailPassage(r, c, session)) {
   const bk = theme === "foret_canopee" ? "f2.bush_pur_a" : ((h & 1) ? "f2.bush_grn_a" : "f2.bush_grn_b");
   sprClean(c2d, bk, sx, sy - 2, 32, 32);
   return true;
  }
  if (theme === "foret_canopee" && (!sW || !nW) && (h % 4) === 0) {
   const sh = ["f2.ef_sh_r0", "f2.ef_sh_r1", "f2.ef_sh_m0", "f2.ef_sh_b0"];
   sprClean(c2d, sh[(h >> 2) & 3], sx - 8, sy - 18, 48, 48);
   return true;
  }
  if ((h % 7) === 0 && (!nW || !sW)) {
   const bk = (theme === "foret_marais_clair" || theme === "foret_sanctuaire") ? "f2.bush_blu_a" : "f2.bush_grn_c";
   sprClean(c2d, bk, sx, sy - 3, 32, 32);
   return true;
  }
  const jitterX = ((h >> 3) & 3) - 1;
  if (!sW && (h % 9) === 0) {
   const wk = theme === "foret_canopee" ? "f2.tree_pur_w" : ((theme === "foret_sanctuaire" || theme === "foret_marais_clair") ? "f2.tree_blu_w" : "f2.tree_grn_w");
   sprClean(c2d, wk, sx - 16 + jitterX, sy - 24, 64, 48);
   return true;
  }
  let tk = "f2.tree_grn_a";
  if (theme === "foret_canopee") {
   tk = (h % 4 === 0) ? "f2.tree_pur_a" : ((h % 3 === 0) ? "f2.tree_blu_a" : "f2.tree_grn_b");
  } else if (theme === "foret_marais_clair") {
   tk = (h % 3 === 0) ? "f2.tree_blu_a" : ((h & 1) ? "f2.tree_grn_a" : "f2.tree_grn_b");
  } else if (theme === "foret_sanctuaire") {
   tk = (h % 2 === 0) ? "f2.tree_blu_a" : "f2.tree_grn_a";
  } else {
   tk = (h % 5 === 0) ? "f2.tree_blu_a" : ((h & 1) ? "f2.tree_grn_a" : "f2.tree_grn_b");
  }
  sprClean(c2d, tk, sx - 4 + jitterX, sy - 28, 40, 60);
  return true;
 }

 /* 9. PASSAGES DE ZONE À ZONE (alignés sur le standard validé de la Prairie) */
 function drawForetTrailGate(c2d, sx, sy, t, dir, showSign = true) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
  c2d.save();
  if (showSign) {
   const signKey = (dir === "west") ? "f2.sign_l" : "f2.sign_r";
   const signX = (dir === "north" || dir === "south") ? (sx + TILE_PX + 2) : (sx + 4);
   const signY = (dir === "north" || dir === "south") ? (sy + 2) : (sy - 26);
   c2d.fillStyle = "rgba(14, 28, 18, 0.36)";
   c2d.beginPath();
   c2d.ellipse(signX + 12, signY + 22, 8, 3.5, 0, 0, Math.PI * 2);
   c2d.fill();
   spr(c2d, signKey, signX, signY, 24, 24);
  }

  /* Halo doux doré/émeraude sur la case de transition */
  const cx = sx + 16;
  const cy = sy + 16;
  const grad = c2d.createRadialGradient(cx, cy, 2, cx, cy, 15);
  grad.addColorStop(0, `rgba(254, 243, 199, ${(0.30 + 0.14 * pulse).toFixed(2)})`);
  grad.addColorStop(0.65, `rgba(167, 243, 208, ${(0.16 + 0.08 * pulse).toFixed(2)})`);
  grad.addColorStop(1, "rgba(167, 243, 208, 0)");
  c2d.fillStyle = grad;
  c2d.beginPath();
  c2d.arc(cx, cy, 15, 0, Math.PI * 2);
  c2d.fill();

  /* Chevron directionnel animé net et lisible */
  const bob = Math.sin(t * 3.4) * 2.0;
  c2d.strokeStyle = `rgba(254, 249, 195, ${(0.72 + 0.24 * pulse).toFixed(2)})`;
  c2d.lineWidth = 2.4;
  c2d.lineCap = "round";
  c2d.lineJoin = "round";
  c2d.beginPath();
  if (dir === "north") {
   c2d.moveTo(cx - 5, cy + 3 - bob); c2d.lineTo(cx, cy - 3 - bob); c2d.lineTo(cx + 5, cy + 3 - bob);
  } else if (dir === "south") {
   c2d.moveTo(cx - 5, cy - 3 + bob); c2d.lineTo(cx, cy + 3 + bob); c2d.lineTo(cx + 5, cy - 3 + bob);
  } else if (dir === "west") {
   c2d.moveTo(cx + 3 - bob, cy - 5); c2d.lineTo(cx - 3 - bob, cy); c2d.lineTo(cx + 3 - bob, cy + 5);
  } else {
   c2d.moveTo(cx - 3 + bob, cy - 5); c2d.lineTo(cx + 3 + bob, cy); c2d.lineTo(cx - 3 + bob, cy + 5);
  }
  c2d.stroke();
  c2d.restore();
 }

 function drawRootHollowEntrance(c2d, sx, sy, t) {
  const pulse = 0.22 + 0.14 * Math.sin(t * 2.6);
  if (!spr(c2d, "f2.cave_bm", sx, sy, TILE_PX, TILE_PX)) {
   c2d.fillStyle = "#140f0c";
   c2d.fillRect(sx + 2, sy + 2, TILE_PX - 4, TILE_PX - 2);
  }
  c2d.save();
  const shade = c2d.createLinearGradient(sx, sy, sx, sy + 20);
  shade.addColorStop(0, "rgba(4, 10, 14, 0.58)");
  shade.addColorStop(1, "rgba(4, 10, 14, 0)");
  c2d.fillStyle = shade;
  c2d.fillRect(sx + 4, sy, TILE_PX - 8, 20);
  const g = c2d.createRadialGradient(sx + 16, sy + 20, 2, sx + 16, sy + 20, 15);
  g.addColorStop(0, `rgba(56, 189, 248, ${pulse.toFixed(2)})`);
  g.addColorStop(0.65, `rgba(45, 212, 191, ${(pulse * 0.45).toFixed(2)})`);
  g.addColorStop(1, "rgba(56, 189, 248, 0)");
  c2d.fillStyle = g;
  c2d.beginPath();
  c2d.arc(sx + 16, sy + 20, 15, 0, Math.PI * 2);
  c2d.fill();
  c2d.restore();
 }

 function drawCabinDoorBase(c2d, sx, sy, t, isLeft) {
  const pulse = 0.40 + 0.25 * Math.sin(t * 2.8);
  c2d.fillStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
  c2d.fillRect(sx + (isLeft ? 4 : 2), sy + 6, TILE_PX - 6, TILE_PX - 10);
 }

 function drawForetPassage(c2d, sx, sy, r, c, t, themeHint, session) {
  const theme = themeHint || _activeTheme;
  const lm = getLandmarks(session);
  const fb = WE.FORET_BUILDINGS;
  if (fb && fb.drawPassage && fb.drawPassage(c2d, sx, sy, r, c, t, theme, session)) return true;
  if (theme === "foret_lisieres" && lm && lm.rootHollow && lm.rootHollow.x === c && lm.rootHollow.y === r) {
   drawRootHollowEntrance(c2d, sx, sy, t);
   return true;
  }
  if (theme === "foret_canopee" && lm && lm.herbalistCabin && r === lm.herbalistCabin.doorY && (c === lm.herbalistCabin.doorX0 || c === lm.herbalistCabin.doorX1)) {
   drawCabinDoorBase(c2d, sx, sy, t, c === lm.herbalistCabin.doorX0);
   return true;
  }
  const p = findPassageAt(session, r, c);
  const dir = getPassageDir(session, p || { x: c, y: r });
  const showSign = (dir === "north" || dir === "south") ? !findPassageAt(session, r, c + 1) : !findPassageAt(session, r - 1, c);
  drawForetTrailGate(c2d, sx, sy, t, dir, showSign);
  return true;
 }

 function drawForetBossAltar(c2d, sx, sy, bossAlive, t) {
  const fb = WE.FORET_BUILDINGS;
  if (fb && fb.drawBossAltar && fb.drawBossAltar(c2d, sx, sy, bossAlive, t)) return true;
  const pulse = 0.45 + 0.35 * Math.sin(t * 2.8);
  spr(c2d, "f2.boulder_a", sx, sy, TILE_PX, TILE_PX);
  c2d.strokeStyle = bossAlive ? `rgba(110, 231, 183, ${pulse.toFixed(2)})` : "rgba(253, 224, 71, 0.72)";
  c2d.lineWidth = 2;
  c2d.beginPath();
  c2d.arc(sx + 16, sy + 14, 7, 0, Math.PI * 2);
  c2d.stroke();
  return true;
 }

 /* 10. TERRIER Z2 — SOL & PAROIS 100 % TUILES AUTOTILÉES fdr_caves */
 function drawTerrierFloor(c2d, sx, sy, r, c) {
  const h = tileHash(r, c, 941);
  const keys = ["f2.cfloor_0", "f2.cfloor_1", "f2.cfloor_2"];
  if (!spr(c2d, keys[h % 3], sx, sy, TILE_PX, TILE_PX)) {
   c2d.fillStyle = "#4d382c";
   c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  }
 }

 function drawTerrierSouthExitWall(c2d, sx, sy, isOuterRow, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  c2d.fillStyle = "#181416";
  c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  c2d.fillStyle = "#4a3529";
  c2d.fillRect(sx, sy, 5, TILE_PX);
  c2d.fillRect(sx + TILE_PX - 5, sy, 5, TILE_PX);
  c2d.fillStyle = "#6e5140";
  c2d.fillRect(sx + 4, sy, 2, TILE_PX);
  c2d.fillRect(sx + TILE_PX - 6, sy, 2, TILE_PX);
  c2d.save();
  const grad = c2d.createLinearGradient(sx, sy, sx, sy + TILE_PX);
  if (isOuterRow) {
   grad.addColorStop(0, `rgba(254, 243, 199, ${(0.72 + 0.10 * pulse).toFixed(2)})`);
   grad.addColorStop(1, `rgba(187, 247, 208, ${(0.84 + 0.10 * pulse).toFixed(2)})`);
  } else {
   grad.addColorStop(0, "rgba(186, 152, 112, 0.72)");
   grad.addColorStop(0.55, `rgba(254, 243, 199, ${(0.72 + 0.10 * pulse).toFixed(2)})`);
   grad.addColorStop(1, `rgba(187, 247, 208, ${(0.80 + 0.10 * pulse).toFixed(2)})`);
  }
  c2d.fillStyle = grad;
  c2d.fillRect(sx + 6, sy, TILE_PX - 12, TILE_PX);
  c2d.restore();
  return true;
 }

 function drawTerrierSouthExitThreshold(c2d, sx, sy, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  c2d.save();
  c2d.fillStyle = "#5b4a40";
  c2d.fillRect(sx + 4, sy + TILE_PX - 12, TILE_PX - 8, 12);
  c2d.fillStyle = "#766153";
  c2d.fillRect(sx + 5, sy + TILE_PX - 11, TILE_PX - 10, 4);
  c2d.fillRect(sx + 5, sy + TILE_PX - 5, TILE_PX - 10, 4);
  const cone = c2d.createLinearGradient(sx, sy + TILE_PX, sx, sy - 6);
  cone.addColorStop(0, `rgba(254, 249, 195, ${(0.54 + 0.14 * pulse).toFixed(2)})`);
  cone.addColorStop(0.55, `rgba(167, 243, 208, ${(0.24 + 0.08 * pulse).toFixed(2)})`);
  cone.addColorStop(1, "rgba(167, 243, 208, 0)");
  c2d.fillStyle = cone;
  c2d.beginPath();
  c2d.moveTo(sx + 5, sy + TILE_PX);
  c2d.lineTo(sx + TILE_PX - 5, sy + TILE_PX);
  c2d.lineTo(sx + TILE_PX + 4, sy - 4);
  c2d.lineTo(sx - 4, sy - 4);
  c2d.closePath();
  c2d.fill();
  const bob = Math.sin(t * 3.2) * 1.8;
  c2d.strokeStyle = `rgba(254, 252, 232, ${(0.72 + 0.22 * pulse).toFixed(2)})`;
  c2d.lineWidth = 2.2;
  c2d.lineCap = "round";
  c2d.lineJoin = "round";
  c2d.beginPath();
  c2d.moveTo(sx + 11, sy + 13 + bob);
  c2d.lineTo(sx + 16, sy + 19 + bob);
  c2d.lineTo(sx + 21, sy + 13 + bob);
  c2d.stroke();
  c2d.restore();
  return true;
 }

 function drawTerrierMoss(c2d, sx, sy, r, c, t, pDx, pDy, pMoving) {
  const h = tileHash(r, c, 709);
  const dist = Math.hypot(pDx || 0, pDy || 0);
  const prox = dist < 0.85 ? Math.max(0, 1 - dist / 0.85) : 0;
  const jitter = prox > 0 ? Math.sin(t * (pMoving ? 15 : 5) + c * 2 + r) * (pMoving ? 1.5 : 0.4) * prox : 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + c * 1.1 + r * 0.8);
  c2d.save();
  const grad = c2d.createRadialGradient(sx + 16, sy + 18, 2, sx + 16, sy + 18, 15);
  grad.addColorStop(0, `rgba(56, 189, 248, ${(0.20 + 0.10 * pulse).toFixed(2)})`);
  grad.addColorStop(1, "rgba(56, 189, 248, 0)");
  c2d.fillStyle = grad;
  c2d.beginPath();
  c2d.arc(sx + 16, sy + 18, 15, 0, Math.PI * 2);
  c2d.fill();
  c2d.fillStyle = "rgba(30, 64, 78, 0.58)";
  c2d.beginPath();
  c2d.ellipse(sx + 11 + (h % 4), sy + 21, 6, 3.2, 0, 0, Math.PI * 2);
  c2d.ellipse(sx + 21 - ((h >> 2) % 4), sy + 15, 5, 2.8, 0, 0, Math.PI * 2);
  c2d.fill();
  if ((h % 3) === 0) {
   sprClean(c2d, "f2.ef_cl_b0", sx + 4 + Math.round(jitter), sy + 6, 22, 22);
  }
  c2d.fillStyle = `rgba(125, 211, 252, ${(0.60 + 0.30 * pulse).toFixed(2)})`;
  c2d.fillRect(Math.round(sx + 8 + (h % 7) + jitter), Math.round(sy + 12 + ((h >> 3) % 7) - Math.sin(t * 2.0 + c) * 1.4), 2.5, 2.5);
  c2d.fillRect(Math.round(sx + 19 + ((h >> 5) % 6) - jitter * 0.6), Math.round(sy + 17 + ((h >> 7) % 6) - Math.cos(t * 1.8 + r) * 1.4), 2, 2);
  c2d.restore();
  return true;
 }

 function drawTerrierMossForeground(c2d, sx, sy, r, c, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.0 + c + r);
  c2d.save();
  c2d.fillStyle = `rgba(165, 243, 252, ${(0.40 + 0.25 * pulse).toFixed(2)})`;
  c2d.fillRect(sx + 9, Math.round(sy + 24 - Math.sin(t * 2.5 + c) * 1.5), 2, 2);
  c2d.fillRect(sx + 22, Math.round(sy + 26 - Math.cos(t * 2.2 + r) * 1.5), 2, 2);
  c2d.restore();
  return true;
 }

 function drawTerrierWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, session) {
  const lm = getLandmarks(session);
  if (lm && lm.entryArch && c === lm.entryArch.x) {
   if (r === lm.entryArch.y + 1) return drawTerrierSouthExitWall(c2d, sx, sy, false, t);
   if (r === lm.entryArch.y + 2) return drawTerrierSouthExitWall(c2d, sx, sy, true, t);
  }
  if (lm && lm.rootPillars) {
   for (let i = 0; i < lm.rootPillars.length; i++) {
    if (lm.rootPillars[i].x === c && lm.rootPillars[i].y === r) {
     drawTerrierFloor(c2d, sx, sy, r, c);
     drawAnchoredMenhir(c2d, sx, sy, "f2.menhir_a");
     sprClean(c2d, "f2.ef_cl_b0", sx + 2, sy + 10, 24, 24);
     return true;
    }
   }
  }
  if (lm && lm.luminousMushrooms) {
   for (let i = 0; i < lm.luminousMushrooms.length; i++) {
    if (lm.luminousMushrooms[i].x === c && lm.luminousMushrooms[i].y === r) {
     drawTerrierFloor(c2d, sx, sy, r, c);
     c2d.fillStyle = "rgba(8, 16, 28, 0.36)";
     c2d.beginPath();
     c2d.ellipse(sx + 16, sy + 26, 12, 4.5, 0, 0, Math.PI * 2);
     c2d.fill();
     const k = (i % 3 === 0) ? "f2.ef_sh_b0" : ((i % 3 === 1) ? "f2.ef_sh_b1" : "f2.ef_sh_b2");
     sprClean(c2d, k, sx - 2, sy - 6, 36, 36);
     return true;
    }
   }
  }
  const s2W = isGridWall(session, r + 2, c);
  if (!sW) {
   if (!wW || !eW) drawTerrierFloor(c2d, sx, sy, r, c);
   const botKey = (!wW && eW) ? "f2.rwall_bl" : ((wW && !eW) ? "f2.rwall_br" : "f2.rwall_bm");
   spr(c2d, botKey, sx, sy, TILE_PX, TILE_PX);
   const h = tileHash(r, c, 977);
   if ((h % 6) === 0 && !(lm && lm.entryArch && Math.abs(c - lm.entryArch.x) <= 1 && r >= lm.entryArch.y)) {
    sprClean(c2d, "f2.ef_cl_b1", sx + 4, sy + 10, 24, 24);
   }
   return true;
  }
  if (!s2W) {
   if (!wW || !eW) drawTerrierFloor(c2d, sx, sy, r, c);
   const faceKey = (!wW && eW) ? "f2.rwall_fl" : ((wW && !eW) ? "f2.rwall_fr" : "f2.rwall_fm");
   spr(c2d, faceKey, sx, sy, TILE_PX, TILE_PX);
   c2d.fillStyle = "#181416";
   c2d.fillRect(sx, sy, TILE_PX, 4);
   if (!wW) c2d.fillRect(sx, sy, 3, TILE_PX);
   if (!eW) c2d.fillRect(sx + TILE_PX - 3, sy, 3, TILE_PX);
   return true;
  }
  c2d.fillStyle = "#181416";
  c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  if (!wW) {
   c2d.fillStyle = "#4a3529";
   c2d.fillRect(sx, sy, 5, TILE_PX);
   c2d.fillStyle = "#6e5140";
   c2d.fillRect(sx, sy, 2, TILE_PX);
  }
  if (!eW) {
   c2d.fillStyle = "#4a3529";
   c2d.fillRect(sx + TILE_PX - 5, sy, 5, TILE_PX);
   c2d.fillStyle = "#6e5140";
   c2d.fillRect(sx + TILE_PX - 2, sy, 2, TILE_PX);
  }
  if (!nW) {
   c2d.fillStyle = "#4a3529";
   c2d.fillRect(sx, sy, TILE_PX, 5);
   c2d.fillStyle = "#6e5140";
   c2d.fillRect(sx, sy, TILE_PX, 2);
  }
  return true;
 }

 function drawTerrierAtmosphere(rc) {
  const { ctx, session, camX, camY, viewW, viewH, t } = rc;
  const lm = getLandmarks(session);
  ctx.save();
  ctx.fillStyle = "rgba(6, 14, 24, 0.22)";
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.globalCompositeOperation = "lighter";
  if (lm && lm.luminousMushrooms) {
   for (let i = 0; i < lm.luminousMushrooms.length; i++) {
    const m = lm.luminousMushrooms[i];
    const cx = m.x * TILE_PX - camX + 16;
    const cy = m.y * TILE_PX - camY + 12;
    const rad = 54 + 8 * Math.sin(t * 2.2 + i);
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    g.addColorStop(0, "rgba(56, 189, 248, 0.34)");
    g.addColorStop(0.55, "rgba(129, 140, 248, 0.14)");
    g.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
   }
  }
  if (lm && lm.glowPools) {
   for (let i = 0; i < lm.glowPools.length; i++) {
    const gp = lm.glowPools[i];
    const cx = gp.cx * TILE_PX - camX + 16;
    const cy = gp.cy * TILE_PX - camY + 16;
    const rad = 96 + 10 * Math.sin(t * 1.8);
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, rad);
    g.addColorStop(0, "rgba(45, 212, 191, 0.26)");
    g.addColorStop(0.6, "rgba(56, 189, 248, 0.10)");
    g.addColorStop(1, "rgba(45, 212, 191, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
   }
  }
  if (lm && lm.entryArch) {
   const ex = lm.entryArch.x * TILE_PX - camX + 16;
   const ey = lm.entryArch.y * TILE_PX - camY + 18;
   const g = ctx.createRadialGradient(ex, ey, 6, ex, ey, 72);
   g.addColorStop(0, "rgba(167, 243, 208, 0.32)");
   g.addColorStop(1, "rgba(167, 243, 208, 0)");
   ctx.fillStyle = g;
   ctx.beginPath();
   ctx.arc(ex, ey, 72, 0, Math.PI * 2);
   ctx.fill();
  }
  ctx.restore();
 }

 function drawCabaneGround(c2d, sx, sy, r, c, tile, session) {
  const fb = WE.FORET_BUILDINGS;
  if (fb && fb.drawCabaneGround && fb.drawCabaneGround(c2d, sx, sy, r, c, tile, session)) return true;
  const pk = ((r + c) & 1) ? "interior.fdr.floor.parquet.1" : "interior.fdr.floor.parquet.0";
  if (!spr(c2d, pk, sx, sy, TILE_PX, TILE_PX)) {
   c2d.fillStyle = ((r + c) & 1) ? "#6b472b" : "#5e3d24";
   c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  }
  return true;
 }
 function drawCabaneWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, session) {
  const fb = WE.FORET_BUILDINGS;
  if (fb && fb.drawCabaneWall && fb.drawCabaneWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, session)) return true;
  const isVoid = r < 2 || r > 19 || c < 2 || c > 19;
  c2d.fillStyle = isVoid ? "#120d0a" : "#3a2314";
  c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  return true;
 }
 function drawCabaneAtmosphere(rc) {
  const fb = WE.FORET_BUILDINGS;
  if (fb && fb.drawCabaneAtmosphere && fb.drawCabaneAtmosphere(rc)) return;
  const { ctx, viewW, viewH } = rc;
  ctx.save();
  ctx.fillStyle = "rgba(18, 10, 6, 0.16)";
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();
 }

 function drawOutdoorAtmosphere(rc, themeHint) {
  const { ctx, session, camX, camY, viewW, viewH, t } = rc;
  const lm = getLandmarks(session);
  const fb = WE.FORET_BUILDINGS;
  if (fb && fb.drawAtmosphere) fb.drawAtmosphere(rc, themeHint);

  if (themeHint === "foret_canopee" && lm) {
   if (lm.sporeCircle) {
    const sc = lm.sporeCircle;
    const cx = sc.cx * TILE_PX - camX + 16;
    const cy = sc.cy * TILE_PX - camY + 16;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 124);
    g.addColorStop(0, "rgba(192, 132, 252, 0.16)");
    g.addColorStop(1, "rgba(192, 132, 252, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 124, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
   }
  }
  if (themeHint === "foret_marais_clair" && lm && lm.mistLanterns) {
   ctx.save();
   ctx.globalCompositeOperation = "lighter";
   for (let i = 0; i < lm.mistLanterns.length; i++) {
    const ml = lm.mistLanterns[i];
    const lx = ml.x * TILE_PX - camX + 16;
    const ly = ml.y * TILE_PX - camY + 4;
    const rad = 64 + 8 * Math.sin(t * 3.2 + i);
    const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, rad);
    g.addColorStop(0, "rgba(253, 224, 71, 0.24)");
    g.addColorStop(0.5, "rgba(110, 231, 183, 0.12)");
    g.addColorStop(1, "rgba(110, 231, 183, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, rad, 0, Math.PI * 2);
    ctx.fill();
   }
   ctx.restore();
  }
  if (themeHint === "foret_gorges" && lm && lm.waterfalls) {
   ctx.save();
   for (let i = 0; i < lm.waterfalls.length; i++) {
    const wf = lm.waterfalls[i];
    const wx = ((wf.x0 + wf.x1 + 1) * 0.5) * TILE_PX - camX;
    const wy = (wf.y1 + 0.5) * TILE_PX - camY;
    const rad = 48 + 6 * Math.sin(t * 2.5 + i);
    const g = ctx.createRadialGradient(wx, wy, 4, wx, wy, rad);
    g.addColorStop(0, "rgba(224, 242, 254, 0.24)");
    g.addColorStop(1, "rgba(186, 230, 253, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(wx, wy, rad, 0, Math.PI * 2);
    ctx.fill();
   }
   ctx.restore();
  }
  if (themeHint === "foret_sanctuaire" && lm) {
   ctx.save();
   ctx.globalCompositeOperation = "lighter";
   const pts = (lm.braziers || []).slice();
   if (lm.bossAltar) pts.push(lm.bossAltar);
   for (let i = 0; i < pts.length; i++) {
    const pt = pts[i];
    const px = pt.x * TILE_PX - camX + 16;
    const py = pt.y * TILE_PX - camY + 12;
    const isAltar = lm.bossAltar && pt === lm.bossAltar;
    const rad = (isAltar ? 86 : 58) + 8 * Math.sin(t * 3.6 + i);
    const g = ctx.createRadialGradient(px, py, 6, px, py, rad);
    g.addColorStop(0, isAltar ? "rgba(110, 231, 183, 0.28)" : "rgba(251, 191, 36, 0.26)");
    g.addColorStop(1, "rgba(110, 231, 183, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
   }
   ctx.restore();
  }
 }

 function createOutdoorForetRenderer(themeId) {
  return {
   id: themeId,
   skipWallCastShadow: true,
   ensureLoaded,
   drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
    ensureLoaded(rc && rc.session);
    if (!ready("f2.floor_a") || !ready("f2.pd_c_tl")) return false;
    const session = rc && rc.session;
    setContext(themeId, session);
    const fb = WE.FORET_BUILDINGS;
    if (fb && fb.drawGroundTile && fb.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, themeId)) return true;
    drawForetBaseFloor(ctx, sx, sy, r, c, themeId);
    if (tile === T_PATH || tile === T_CAMP || tile === T_ALTAR || tile === T_FOUNTAIN || tile === T_PASSAGE) {
     drawForetPath(ctx, sx, sy, r, c, nb, themeId, session);
    } else if (tile === T_HAZARD) {
     drawEmeraldWater(ctx, sx, sy, r, c, rc.t, nb, themeId, session);
    } else if (tile === T_BRIDGE) {
     drawForetBridge(ctx, sx, sy, r, c, rc.t, nb, themeId, session);
    }
    return true;
   },
   drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
    if (!ready("f2.floor_a")) return;
    const session = rc && rc.session;
    setContext(themeId, session);
    drawForetGroundDecal(ctx, sx, sy, r, c, tile, themeId, session);
   },
   drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
    if (!ready("f2.floor_a")) return false;
    const session = rc && rc.session;
    setContext(themeId, session);
    if (tile === T_GRASS) {
     return drawForetTallGrass(ctx, sx, sy, r, c, rc.t, extra ? extra.pDx : 0, extra ? extra.pDy : 0, Boolean(extra && extra.mov), themeId);
    }
    if (tile === T_PASSAGE) {
     return drawForetPassage(ctx, sx, sy, r, c, rc.t, themeId, session);
    }
    if (tile === T_ALTAR) {
     return drawForetBossAltar(ctx, sx, sy, Boolean(extra && extra.bossAlive), rc.t);
    }
    return false;
   },
   drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
    if (!ready("f2.tgrass_grn_fg")) return false;
    setContext(themeId, _activeSession);
    return drawForetTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving, themeId);
   },
   drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
    if (!ready("f2.tree_grn_a")) return false;
    setContext(themeId, _activeSession);
    return drawForetWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, themeId, _activeSession);
   },
   drawWallCanopy() {
    return true;
   },
   drawAtmosphere(rc) {
    if (!ready("f2.floor_a")) return;
    setContext(themeId, rc && rc.session);
    drawOutdoorAtmosphere(rc, themeId);
   }
  };
 }

 WE.BIOME_RENDERERS.foret_lisieres     = createOutdoorForetRenderer("foret_lisieres");
 WE.BIOME_RENDERERS.foret_canopee      = createOutdoorForetRenderer("foret_canopee");
 WE.BIOME_RENDERERS.foret_marais_clair = createOutdoorForetRenderer("foret_marais_clair");
 WE.BIOME_RENDERERS.foret_gorges       = createOutdoorForetRenderer("foret_gorges");
 WE.BIOME_RENDERERS.foret_sanctuaire   = createOutdoorForetRenderer("foret_sanctuaire");

 WE.BIOME_RENDERERS.foret_terrier = {
  id: "foret_terrier",
  skipWallCastShadow: true,
  ensureLoaded,
  drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
   ensureLoaded(rc && rc.session);
   if (!ready("f2.cfloor_0")) return false;
   const session = rc && rc.session;
   setContext("foret_terrier", session);
   drawTerrierFloor(ctx, sx, sy, r, c);
   if (tile === T_PATH || tile === T_PASSAGE || tile === T_FOUNTAIN) {
    drawForetPath(ctx, sx, sy, r, c, nb, "foret_terrier", session);
   } else if (tile === T_HAZARD) {
    drawEmeraldWater(ctx, sx, sy, r, c, rc.t, nb, "foret_terrier", session);
   } else if (tile === T_BRIDGE) {
    drawForetBridge(ctx, sx, sy, r, c, rc.t, nb, "foret_terrier", session);
   }
   return true;
  },
  drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
   if (!ready("f2.cfloor_0")) return;
   const session = rc && rc.session;
   setContext("foret_terrier", session);
   const lm = getLandmarks(session);
   if (tile === T_FLOOR) {
    const h = tileHash(r, c, 991);
    if ((h % 15) === 0) sprClean(ctx, "f2.ef_cl_b0", sx + 4, sy + 6, 24, 24);
    else if ((h % 17) === 0) spr(ctx, "f2.cpeb_b", sx + 8, sy + 8, 16, 16);
   }
  },
  drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
   if (!ready("f2.cfloor_0")) return false;
   const session = rc && rc.session;
   setContext("foret_terrier", session);
   if (tile === T_GRASS) {
    return drawTerrierMoss(ctx, sx, sy, r, c, rc.t, extra ? extra.pDx : 0, extra ? extra.pDy : 0, Boolean(extra && extra.mov));
   }
   if (tile === T_PASSAGE) {
    return drawTerrierSouthExitThreshold(ctx, sx, sy, rc.t);
   }
   return false;
  },
  drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
   return drawTerrierMossForeground(ctx, sx, sy, r, c, t);
  },
  drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
   if (!ready("f2.rwall_bm")) return false;
   setContext("foret_terrier", _activeSession);
   return drawTerrierWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeSession);
  },
  drawWallCanopy() {
   return true;
  },
  drawAtmosphere(rc) {
   if (!ready("f2.cfloor_0")) return;
   setContext("foret_terrier", rc && rc.session);
   drawTerrierAtmosphere(rc);
  }
 };

 WE.BIOME_RENDERERS.foret_cabane = {
  id: "foret_cabane",
  skipWallCastShadow: true,
  ensureLoaded,
  drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
   ensureLoaded(rc && rc.session);
   const session = rc && rc.session;
   setContext("foret_cabane", session);
   return drawCabaneGround(ctx, sx, sy, r, c, tile, session);
  },
  drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
   const fb = WE.FORET_BUILDINGS;
   if (fb && fb.drawCabaneDecal) fb.drawCabaneDecal(ctx, sx, sy, r, c, tile, rc);
  },
  drawReliefTile(ctx, sx, sy, r, c, tile, rc) {
   const fb = WE.FORET_BUILDINGS;
   if (fb && fb.drawCabaneRelief && fb.drawCabaneRelief(ctx, sx, sy, r, c, tile, rc)) return true;
   if (tile === T_PASSAGE) {
    const pulse = 0.50 + 0.30 * Math.sin(rc.t * 3.0);
    ctx.strokeStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + 13);
    ctx.lineTo(sx + 16, sy + 20);
    ctx.lineTo(sx + 22, sy + 13);
    ctx.stroke();
    return true;
   }
   return false;
  },
  drawTallGrassForeground() {
   return false;
  },
  drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
   setContext("foret_cabane", _activeSession);
   return drawCabaneWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeSession);
  },
  drawWallCanopy() {
   return true;
  },
  drawAtmosphere(rc) {
   setContext("foret_cabane", rc && rc.session);
   drawCabaneAtmosphere(rc);
  }
 };

 WE._foretRenderHelpers = {
  SPRITE_DEFS,
  SHEETS_NEEDED,
  ensureLoaded,
  ready,
  spr,
  tileHash,
  inBox,
  drawForetBaseFloor,
  drawForetPath,
  drawEmeraldWater,
  drawForetTrailGate
 };
 registerSprites();
})();
