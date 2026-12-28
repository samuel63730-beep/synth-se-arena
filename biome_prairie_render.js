/* BIOME 1 — PRAIRIE DES DÉBUTS & GROTTE DES SOURCES : HABILLAGE VISUEL FDR/FD (v38 Final)
   Module autonome enregistré sur window._WE.BIOME_RENDERERS ("prairie_overworld" / "prairie_cave").
   Correctifs v38 : zéro escalier à l'entrée de la grotte, hautes herbes assorties clair/sombre,
   grotte sans chemin ni rails ni algues/herbes, pont de dalles propre, parois 2× propres,
   sortie Sud cadrée avec ouverture lumineuse, éclairage 100% calibré sur les torches. */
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
  const HALF_PX = TILE_PX / 2;

  const TH = WE._terrainHelpers || {};
  const tileHash = TH.tileHash || ((r, c, salt) => {
    let h = ((r * 374761393) ^ (c * 668265263) ^ ((salt || 0) * 1442695041)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  });
  const isPathTile = TH.isPathTile || (t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE);
  const isHazardOrBridge = TH.isHazardOrBridge || (t => t === T_HAZARD || t === T_BRIDGE);
  const isBridgeVertical = TH.isBridgeVertical || ((n, s, w, e) => (n === T_BRIDGE || s === T_BRIDGE) && !(w === T_BRIDGE || e === T_BRIDGE));
  const traceRoundedBox = TH.traceRoundedBox || ((c2d, x, y, w, h, rTL, rTR, rBR, rBL) => {
    c2d.beginPath();
    c2d.moveTo(x + rTL, y);
    c2d.lineTo(x + w - rTR, y);
    if (rTR) c2d.quadraticCurveTo(x + w, y, x + w, y + rTR);
    c2d.lineTo(x + w, y + h - rBR);
    if (rBR) c2d.quadraticCurveTo(x + w, y + h, x + w - rBR, y + h);
    c2d.lineTo(x + rBL, y + h);
    if (rBL) c2d.quadraticCurveTo(x, y + h, x, y + h - rBL);
    c2d.lineTo(x, y + rTL);
    if (rTL) c2d.quadraticCurveTo(x, y, x + rTL, y);
    c2d.closePath();
  });

  const SHEETS_NEEDED = [
    "fdr_grasslands",
    "fdr_village",
    "fdr_caves",
    "fdr_water",
    "fd_grasslands",
    "fd_grasslands_anim"
  ];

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

  // Sprites vérifiés au pixel près sur les 6 planches Biome 1
  const SPRITE_DEFS = {
    fdr_grasslands: {
      "b1.grass_a":      [16, 0, 16, 16],
      "b1.grass_b":      [32, 0, 16, 16],
      "b1.grove_a":      [64, 0, 16, 16],
      "b1.grove_b":      [80, 0, 16, 16],
      "b1.dirt_a":       [112, 0, 16, 16],
      "b1.dirt_b":       [128, 0, 16, 16],
      "b1.sand_a":       [160, 0, 16, 16],
      "b1.sand_b":       [176, 0, 16, 16],
      "b1.tuft_a":       [0, 16, 16, 16],
      "b1.tuft_b":       [16, 16, 16, 16],
      "b1.tuft_c":       [32, 16, 16, 16],
      "b1.tuft_y":       [0, 32, 16, 16],
      "b1.flower_w":     [64, 32, 16, 16],
      "b1.flower_p":     [80, 32, 16, 16],
      "b1.flower_y":     [96, 32, 16, 16],
      "b1.flower_b":     [112, 32, 16, 16],
      "b1.fbed_w":       [128, 48, 16, 16],
      "b1.fbed_p":       [144, 48, 16, 16],
      "b1.fbed_y":       [160, 48, 16, 16],
      "b1.fbed_b":       [176, 48, 16, 16],
      "b1.petal_r":      [48, 64, 16, 16],
      "b1.petal_p":      [144, 64, 16, 16],
      "b1.pebble_a":     [0, 80, 16, 16],
      "b1.pebble_b":     [48, 80, 16, 16],
      "b1.tgrass_b":     [208, 0, 16, 16],
      "b1.tgrass_c":     [208, 32, 16, 16],
      "b1.tree_a":       [0, 256, 32, 48],
      "b1.tree_b":       [96, 256, 32, 48],
      "b1.bush_a":       [0, 336, 32, 32],
      "b1.bush_b":       [96, 336, 32, 32],
      "b1.boulder_a":    [0, 96, 16, 16],
      "b1.boulder_b":    [16, 96, 16, 16],
      "b1.boulder_big":  [0, 128, 32, 32],
      // Jeu complet Falaise Set B (2 tuiles de hauteur, raccords 100% natifs 16x16 -> 32x32)
      "b1.cb_tl":        [352, 80, 16, 16],
      "b1.cb_tm":        [368, 80, 16, 16],
      "b1.cb_tr":        [384, 80, 16, 16],
      "b1.cb_ml":        [352, 96, 16, 16],
      "b1.cb_cm":        [368, 96, 16, 16],
      "b1.cb_mr":        [384, 96, 16, 16],
      "b1.cb_bl_lip":    [352, 112, 16, 16],
      "b1.cb_bm_lip":    [368, 112, 16, 16],
      "b1.cb_br_lip":    [384, 112, 16, 16],
      "b1.cb_fl":        [352, 128, 16, 16],
      "b1.cb_fm":        [368, 128, 16, 16],
      "b1.cb_fr":        [384, 128, 16, 16],
      "b1.cb_bl":        [352, 144, 16, 16],
      "b1.cb_bm":        [368, 144, 16, 16],
      "b1.cb_br":        [384, 144, 16, 16],
      "b1.cb_in_ne":     [400, 144, 16, 16],
      "b1.cb_in_nw":     [432, 144, 16, 16],
      // Bouche de grotte 48x32 découpée en 6 tuiles alignées pixel pour pixel sur Set B
      "b1.cave_tl":      [400, 224, 16, 16],
      "b1.cave_tm":      [416, 224, 16, 16],
      "b1.cave_tr":      [432, 224, 16, 16],
      "b1.cave_bl":      [400, 240, 16, 16],
      "b1.cave_bm":      [416, 240, 16, 16],
      "b1.cave_br":      [432, 240, 16, 16],
      // Escaliers de falaise Set B (6 tuiles 16x16 alignées pixel-parfait)
      "b1.stair_fl":     [464, 176, 16, 16],
      "b1.stair_fm":     [480, 176, 16, 16],
      "b1.stair_fr":     [496, 176, 16, 16],
      "b1.stair_bl":     [464, 192, 16, 16],
      "b1.stair_bm":     [480, 192, 16, 16],
      "b1.stair_br":     [496, 192, 16, 16],
      // Autel & ruines des Hauteurs
      "b1.altar_base":   [336, 256, 48, 48],
      "b1.ruin_arch":    [400, 288, 48, 32],
      // Ponts & Ponton en bois 2 cases de large FDR_Grasslands
      "b1.deck_l":       [128, 224, 16, 16],
      "b1.deck_r":       [144, 224, 16, 16],
      "b1.br_tl":        [208, 160, 16, 16],
      "b1.br_tr":        [224, 160, 16, 16],
      "b1.br_ml":        [208, 176, 16, 16],
      "b1.br_mr":        [224, 176, 16, 16],
      "b1.br_bl":        [208, 192, 16, 16],
      "b1.br_br":        [224, 192, 16, 16],
      "b1.plank_h":      [176, 176, 16, 16]
    },
    fdr_village: {
      "b1.vil_sign_l":   [128, 64, 16, 16],
      "b1.vil_sign_r":   [112, 64, 16, 16],
      "b1.vil_crate":    [80, 64, 16, 16],
      "b1.vil_post":     [0, 64, 16, 16]
    },
    fdr_caves: {
      "b1.cfloor_a":     [352, 384, 16, 16],
      "b1.cfloor_b":     [368, 384, 16, 16],
      "b1.cfloor_c":     [384, 384, 16, 16],
      "b1.cwall_tl":     [0, 256, 16, 16],
      "b1.cwall_tm":     [16, 256, 16, 16],
      "b1.cwall_tr":     [32, 256, 16, 16],
      "b1.cwall_ml":     [0, 272, 16, 16],
      "b1.cwall_top":    [16, 272, 16, 16],
      "b1.cwall_mr":     [32, 272, 16, 16],
      "b1.cwall_fl":     [0, 304, 16, 16],
      "b1.cwall_fm":     [16, 304, 16, 16],
      "b1.cwall_fr":     [32, 304, 16, 16],
      "b1.cwall_bl":     [0, 320, 16, 16],
      "b1.cwall_bm":     [16, 320, 16, 16],
      "b1.cwall_br":     [32, 320, 16, 16],
      "b1.cpebble_a":    [256, 256, 16, 16],
      "b1.cpebble_b":    [304, 256, 16, 16],
      "b1.ctorch_0":     [256, 416, 16, 32],
      "b1.ctorch_1":     [272, 416, 16, 32],
      "b1.ctorch_2":     [288, 416, 16, 32],
      "b1.ctorch_3":     [304, 416, 16, 32],
      // Set complet de rails miniers + wagonnet (v39)
      "b1.rail_se":      [432, 208, 16, 16],
      "b1.rail_h":       [448, 208, 16, 16],
      "b1.rail_sw":      [464, 208, 16, 16],
      "b1.rail_end_e":   [480, 208, 16, 16],
      "b1.rail_end_w":   [496, 208, 16, 16],
      "b1.rail_v":       [432, 224, 16, 16],
      "b1.rail_end_n":   [480, 224, 16, 16],
      "b1.rail_end_s":   [496, 224, 16, 16],
      "b1.rail_ne":      [432, 240, 16, 16],
      "b1.rail_nw":      [464, 240, 16, 16],
      "b1.rail_x":       [480, 240, 16, 16],
      "b1.minecart":     [416, 237, 16, 16]
    },
    fdr_water: {
      "b1.water_0":      [16,  80, 16, 16],
      "b1.water_1":      [112, 80, 16, 16],
      "b1.water_2":      [208, 80, 16, 16],
      "b1.water_3":      [304, 80, 16, 16]
    },
    fd_grasslands: {
      "b1.fd_flower_r":  [208, 48, 16, 16]
    },
    fd_grasslands_anim: {
      "b1.alily_0":      [0, 80, 16, 16],
      "b1.alily_1":      [16, 80, 16, 16],
      "b1.alily_2":      [32, 80, 16, 16],
      "b1.alily_3":      [48, 80, 16, 16],
      "b1.aripple_0":    [80, 80, 16, 16],
      "b1.aripple_1":    [96, 80, 16, 16],
      "b1.aripple_2":    [112, 80, 16, 16],
      "b1.aripple_3":    [128, 80, 16, 16]
    }
  };

  for (let f = 0; f < 4; f++) {
    addWaterAutotileQuads(SPRITE_DEFS.fdr_water, "b1.w" + f + "_", f * 96, 64);
  }

  let _registered = false;
  let _loadTriggered = false;

  function getAtlas() {
    return (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas || null;
  }

  function registerSprites() {
    if (_registered) return true;
    const a = getAtlas();
    if (!a || typeof a.defineTile !== "function") return false;
    for (const sheetId of Object.keys(SPRITE_DEFS)) {
      const map = SPRITE_DEFS[sheetId];
      for (const key of Object.keys(map)) {
        const d = map[key];
        a.defineTile(key, sheetId, d[0], d[1], d[2], d[3]);
      }
    }
    _registered = true;
    return true;
  }

  function ensureLoaded() {
    registerSprites();
    if (_loadTriggered) return;
    const ta = window.TileAtlas;
    if (ta && typeof ta.loadFdrSheet === "function") {
      _loadTriggered = true;
      for (let i = 0; i < SHEETS_NEEDED.length; i++) {
        ta.loadFdrSheet(SHEETS_NEEDED[i]);
      }
    }
  }

  function ready(key) {
    const a = getAtlas();
    return Boolean(a && a.isReady && a.isReady(key));
  }

  function spr(c2d, key, dx, dy, dw, dh) {
    const a = getAtlas();
    if (!a || !a.drawTile) return false;
    return Boolean(a.drawTile(c2d, key, dx, dy, dw, dh));
  }

  // ==========================================================================
  // 1. PRAIRIE OVERWORLD (44×44) — Helpers zones & falaises
  // ==========================================================================
  function getPrairieDef() {
    return (WE.CONNECTED_BIOMES && WE.CONNECTED_BIOMES.prairie) || null;
  }

  let _activeTheme = "prairie_overworld";
  let _activeSession = null;

  function setActiveOutdoorContext(themeHint, session) {
    _activeTheme = themeHint || "prairie_overworld";
    _activeSession = session || null;
  }

  function isGroveArea(r, c) {
    if (_activeTheme === "prairie_grove") return true;
    if (_activeTheme === "prairie_plateau") return c <= 10 && r >= 15 && r <= 38;
    if (_activeTheme === "prairie_wilds") return c <= 12 && r >= 3 && r <= 30;
    if (_activeTheme === "prairie_isle") return r <= 16 && (c <= 6 || c >= 17 || r <= 6);
    return c <= 13 && r >= 8 && r <= 33;
  }

  function isRockyGround(r, c) {
    if (_activeTheme === "prairie_plateau") return (r >= 12 && r <= 16) || r >= 39;
    if (_activeTheme === "prairie_wilds") return c >= 16 && r <= 7;
    if (_activeTheme === "prairie_isle") return r >= 15 && r <= 16;
    return (c >= 30 && r >= 8 && r <= 30) || (r <= 12 && c >= 14 && c <= 31);
  }

  function getAreaStairs(themeHint) {
    const def = getPrairieDef();
    const map = def && def.AREA_CLIFF_STAIRS;
    return (map && map[themeHint || _activeTheme]) || [];
  }

  function findStairMatch(themeHint, r, c) {
    const list = getAreaStairs(themeHint);
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      if (r !== s.topY && r !== s.botY) continue;
      const x0 = s.cx;
      const x1 = Number.isFinite(s.cx1) ? s.cx1 : s.cx;
      const row = (r === s.topY) ? "top" : "bot";
      if (c >= x0 && c <= x1) return { row, side: 0 };
      if (c === x0 - 1) return { row, side: -1 };
      if (c === x1 + 1) return { row, side: 1 };
    }
    return null;
  }

  function isRockCell(r, c) {
    const def = getPrairieDef();
    const th = _activeTheme || "prairie_overworld";
    if (def && typeof def.isAreaRockyWall === "function") {
      if (th === "prairie_overworld") {
        if (r < 0) return c >= 11 && c !== 22;
        if (c >= 44) return r <= 30;
        if (c < 0 || r >= 44) return false;
      } else if (th === "prairie_plateau") {
        if (r < 0) return c <= 20 || c >= 23;
        if (c < 0) return r <= 2 || (r >= 10 && r <= 14);
        if (c >= 44) return r <= 2 || (r >= 10 && r <= 14);
        if (r >= 44) return (c >= 12 && c <= 20) || (c >= 24 && c <= 32);
      } else if (th === "prairie_wilds") {
        if (r < 0) return c >= 16;
        if (c >= 34) return r <= 7;
        if (c < 0 || r >= 34) return false;
      } else if (th === "prairie_isle") {
        if (r < 0 || r >= 24) return false;
        if (c < 0 || c >= 24) return r >= 17 && r <= 18;
      } else {
        return false;
      }
      return def.isAreaRockyWall(th, r, c);
    }
    return r <= 2 && c >= 11;
  }

  function isPlateauCell(r, c) {
    return isRockCell(r, c) && isRockCell(r + 1, c) && isRockCell(r + 2, c);
  }

  function isCoastWater(r, c) {
    return false;
  }

  function isRavineWater(r, c) {
    if (_activeTheme === "prairie_plateau") return r <= 9;
    if (_activeTheme === "prairie_isle") return r >= 18;
    return false;
  }

  function isPierBridgeTile(r, c) {
    return false;
  }

  function isSuspensionBridgeTile(r, c) {
    if (_activeTheme === "prairie_plateau") return r >= 2 && r <= 9 && c >= 21 && c <= 22;
    if (_activeTheme === "prairie_isle") return r >= 17 && r <= 23 && c >= 11 && c <= 12;
    return false;
  }

  function getCaveEntry() {
    const def = getPrairieDef();
    return (def && def.CAVE_ENTRY) || { x: 36, y: 13 };
  }

  function drawPrairieBaseGrass(c2d, sx, sy, r, c) {
    const h = tileHash(r, c, 19);
    const grove = isGroveArea(r, c);
    const key = grove
      ? ((h & 1) ? "b1.grove_a" : "b1.grove_b")
      : ((h & 1) ? "b1.grass_a" : "b1.grass_b");
    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) {
      c2d.fillStyle = grove ? "#61995b" : "#95c52d";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }
    if (_activeTheme === "prairie_overworld") {
      if (c === 13 && r >= 10 && r <= 31) {
        c2d.fillStyle = "rgba(155, 178, 62, 0.25)";
        c2d.fillRect(sx + TILE_PX - 8, sy, 8, TILE_PX);
      }
    } else if (_activeTheme === "prairie_plateau") {
      // Bordure rocheuse du précipice surplombant le ravin (sans sable)
      if (r === 10 && c >= 8 && c <= 35 && c !== 21 && c !== 22) {
        c2d.fillStyle = "rgba(56, 46, 38, 0.72)";
        c2d.fillRect(sx, sy, TILE_PX, 4);
        c2d.fillStyle = "rgba(116, 102, 84, 0.55)";
        c2d.fillRect(sx, sy + 4, TILE_PX, 2);
        c2d.fillStyle = "rgba(26, 20, 16, 0.25)";
        c2d.fillRect(sx + ((h * 5) % 18), sy + 1, 8, 2);
      }
    }
  }

  function isPrairieWaterConn(r, c) {
    const grid = _activeSession && _activeSession.grid;
    if (!grid || !grid.length) return false;
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length) return true;
    const v = grid[r][c];
    if (isHazardOrBridge(v)) return true;
    if (v === T_PASSAGE && (isPierBridgeTile(r, c) || isSuspensionBridgeTile(r, c))) return true;
    if (v === T_WALL && isRockCell(r, c) && isRavineWater(r + 1, c) && r + 1 < grid.length && isHazardOrBridge(grid[r + 1][c])) {
      return true;
    }
    return false;
  }

  function drawWaterAutotile4Quad(c2d, sx, sy, prefix, n, s, w, e, nw, ne, sw, se) {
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

  function drawPrairieWater(c2d, sx, sy, r, c, t, nb, forceFull) {
    const ravine = isRavineWater(r, c);
    const coast = isCoastWater(r, c);
    const h = tileHash(r, c, 73);
    const wFrame = Math.floor(t * (ravine ? 2.6 : 2.0)) & 3;
    const prefix = "b1.w" + wFrame + "_";

    const cN = forceFull || (nb && isHazardOrBridge(nb[0])) || isPrairieWaterConn(r - 1, c);
    const cS = forceFull || (nb && isHazardOrBridge(nb[1])) || isPrairieWaterConn(r + 1, c);
    const cW = forceFull || (nb && isHazardOrBridge(nb[2])) || isPrairieWaterConn(r, c - 1);
    const cE = forceFull || (nb && isHazardOrBridge(nb[3])) || isPrairieWaterConn(r, c + 1);
    const cNW = forceFull || isPrairieWaterConn(r - 1, c - 1);
    const cNE = forceFull || isPrairieWaterConn(r - 1, c + 1);
    const cSW = forceFull || isPrairieWaterConn(r + 1, c - 1);
    const cSE = forceFull || isPrairieWaterConn(r + 1, c + 1);

    if (!drawWaterAutotile4Quad(c2d, sx, sy, prefix, cN, cS, cW, cE, cNW, cNE, cSW, cSE)) {
      c2d.fillStyle = ravine ? "#1c7eb0" : "#32a4ff";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }

    const interior = cN && cS && cW && cE;
    const aFrame = Math.floor(t * 2.2 + (h & 3)) & 3;

    if (ravine) {
      // Profondeur uniforme de rivière du ravin + courants continus en coordonnées monde
      const iT = cN ? 0 : 6;
      const iB = cS ? 0 : 6;
      const iL = cW ? 0 : 5;
      const iR = cE ? 0 : 5;
      c2d.save();
      c2d.beginPath();
      c2d.rect(sx + iL, sy + iT, TILE_PX - iL - iR, TILE_PX - iT - iB);
      c2d.clip();

      c2d.fillStyle = "rgba(8, 46, 78, 0.24)";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

      const wx = c * TILE_PX;
      c2d.lineCap = "round";
      for (let b = 0; b < 2; b++) {
        const yBase = sy + 9 + b * 14;
        const phase = t * 3.4 + b * 2.2 + r * 0.9;
        c2d.strokeStyle = b === 0 ? "rgba(210, 246, 255, 0.28)" : "rgba(155, 228, 252, 0.20)";
        c2d.lineWidth = b === 0 ? 1.6 : 1.2;
        c2d.beginPath();
        for (let px = -2; px <= TILE_PX + 2; px += 8) {
          const wyOff = Math.sin((wx + px - t * 28) * 0.08 + phase) * 1.8;
          if (px === -2) c2d.moveTo(sx + px, yBase + wyOff);
          else c2d.lineTo(sx + px, yBase + wyOff);
        }
        c2d.stroke();
      }

      if (!forceFull && isRockCell(r - 1, c)) {
        // Ombre douce de la falaise Nord + écume légère au pied de la roche
        const lap = Math.sin(t * 2.8 + c * 1.05) * 1.1;
        const foamAlpha = (0.36 + 0.14 * Math.sin(t * 3.0 + c * 0.9)).toFixed(2);
        c2d.fillStyle = "rgba(4, 18, 34, 0.34)";
        c2d.fillRect(sx, sy, TILE_PX, 6);
        c2d.fillStyle = `rgba(232, 250, 255, ${foamAlpha})`;
        c2d.fillRect(sx, sy + 1 + Math.max(0, lap * 0.5), TILE_PX, 1.8);
      }
      c2d.restore();
    } else if (coast) {
      if (interior && (h % 6) === 0) {
        c2d.save();
        c2d.globalAlpha = 0.45;
        spr(c2d, "b1.aripple_" + aFrame, sx, sy, TILE_PX, TILE_PX);
        c2d.restore();
      } else if (interior) {
        const glint = 0.5 + 0.5 * Math.sin(t * 2.1 + c * 1.3 + r * 1.7);
        const driftX = ((t * 7 + (h % 20)) % (TILE_PX + 6)) - 3;
        c2d.fillStyle = `rgba(236, 252, 255, ${(0.10 + 0.16 * glint).toFixed(2)})`;
        c2d.fillRect(sx + driftX, sy + 11 + (h % 9), 6 + (h % 4), 1.4);
      }
    } else if (interior) {
      if ((h % 11) === 2) {
        spr(c2d, "b1.alily_" + aFrame, sx, sy, TILE_PX, TILE_PX);
      } else if ((h % 7) === 0) {
        c2d.save();
        c2d.globalAlpha = 0.52;
        spr(c2d, "b1.aripple_" + aFrame, sx, sy, TILE_PX, TILE_PX);
        c2d.restore();
      }
    }
  }

  function drawPrairiePath(c2d, sx, sy, r, c, nb) {
    const mapN = (_activeSession && _activeSession.mapSize) || 44;
    const connN = isPathTile(nb[0]) || r === 0;
    const connS = isPathTile(nb[1]) || r === mapN - 1;
    const connW = isPathTile(nb[2]) || c === 0;
    const connE = isPathTile(nb[3]) || c === mapN - 1;
    const inset = 3;
    const inner = TILE_PX - inset * 2;
    const rTL = (!connN && !connW) ? 6 : 0;
    const rTR = (!connN && !connE) ? 6 : 0;
    const rBR = (!connS && !connE) ? 6 : 0;
    const rBL = (!connS && !connW) ? 6 : 0;
    const h = tileHash(r, c, 41);

    c2d.save();
    traceRoundedBox(c2d, sx + inset, sy + inset, inner, inner, rTL, rTR, rBR, rBL);
    if (connN) c2d.rect(sx + inset, sy, inner, inset + 2);
    if (connS) c2d.rect(sx + inset, sy + TILE_PX - inset - 2, inner, inset + 2);
    if (connW) c2d.rect(sx, sy + inset, inset + 2, inner);
    if (connE) c2d.rect(sx + TILE_PX - inset - 2, sy + inset, inset + 2, inner);
    c2d.clip();

    // Couleur de sentier 100% homogène (terre battue b1.dirt_a/b sur toute la Prairie)
    const key = (h & 1) ? "b1.dirt_a" : "b1.dirt_b";
    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) {
      c2d.fillStyle = "#bc8d59";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }


    c2d.strokeStyle = "rgba(104, 68, 38, 0.40)";
    c2d.lineWidth = 2;
    if (!connN) { c2d.beginPath(); c2d.moveTo(sx, sy + inset + 0.5); c2d.lineTo(sx + TILE_PX, sy + inset + 0.5); c2d.stroke(); }
    if (!connS) { c2d.beginPath(); c2d.moveTo(sx, sy + TILE_PX - inset - 0.5); c2d.lineTo(sx + TILE_PX, sy + TILE_PX - inset - 0.5); c2d.stroke(); }
    if (!connW) { c2d.beginPath(); c2d.moveTo(sx + inset + 0.5, sy); c2d.lineTo(sx + inset + 0.5, sy + TILE_PX); c2d.stroke(); }
    if (!connE) { c2d.beginPath(); c2d.moveTo(sx + TILE_PX - inset - 0.5, sy); c2d.lineTo(sx + TILE_PX - inset - 0.5, sy + TILE_PX); c2d.stroke(); }
    c2d.restore();

    if ((h % 9) === 0) {
      spr(c2d, (h & 2) ? "b1.pebble_a" : "b1.pebble_b", sx + 4, sy + 6, 22, 22);
    }
  }

  function drawSuspensionBridge(c2d, sx, sy, r, c, t, nb) {
    const isConn = tVal => tVal === T_BRIDGE || tVal === T_PASSAGE;
    const leftEdge = !isConn(nb[2]);
    const rightEdge = !isConn(nb[3]);
    const topEdge = !isConn(nb[0]);
    const botEdge = !isConn(nb[1]);
    const sway = Math.sin(t * 1.9 + r * 0.55) * 0.45;
    const x0 = sx + (leftEdge ? 5 : 0);
    const w = TILE_PX - (leftEdge ? 5 : 0) - (rightEdge ? 5 : 0);

    // 1. Ombre portée décalée en contrebas sur la rivière (contenue dans la tuile)
    c2d.fillStyle = "rgba(3, 14, 24, 0.36)";
    c2d.fillRect(Math.min(x0 + 3, sx + TILE_PX - 2), sy + 6, Math.max(0, Math.min(w, sx + TILE_PX - (x0 + 3))), TILE_PX - 4);

    // 2. Câbles porteurs longitudinaux sous le tablier (symétriques)
    c2d.fillStyle = "#4b2e16";
    if (leftEdge) c2d.fillRect(x0 + 2, sy, 2, TILE_PX);
    if (rightEdge) c2d.fillRect(x0 + w - 4, sy, 2, TILE_PX);

    // 3. Planches espacées (4 par tuile) laissant apercevoir la rivière en dessous
    const plankTones = ["#8f5e32", "#9e6b3b", "#82542b", "#966436"];
    const pSway = Math.round(sway);
    for (let i = 0; i < 4; i++) {
      const py = sy + i * 8 + 1;
      const tone = plankTones[(r * 3 + i + (leftEdge ? 0 : 1)) & 3];
      const px0 = leftEdge ? x0 : x0 + pSway;
      const pw = (leftEdge || rightEdge) ? w : w;
      c2d.fillStyle = "#3a200e";
      c2d.fillRect(px0, py + 5, pw, 1.5);
      c2d.fillStyle = tone;
      c2d.fillRect(px0, py, pw, 5.2);
      c2d.fillStyle = "rgba(232, 192, 134, 0.42)";
      c2d.fillRect(px0 + 1, py, Math.max(0, pw - 2), 1.2);
      // Ligatures de corde symétriques sur les bords des planches
      c2d.fillStyle = "#cbb082";
      if (leftEdge) c2d.fillRect(x0 + 2, py + 1, 2.5, 3);
      if (rightEdge) c2d.fillRect(x0 + w - 4.5, py + 1, 2.5, 3);
    }

    // 4. Cordes latérales suspendues, suspentes & poteaux strictement symétriques dans [sx, sx+32]
    const drawRopeRail = (isLeft) => {
      const sag = Math.sin(((r % 2) * 0.5 + 0.25) * Math.PI) * 1.1;
      const railX = isLeft ? sx + 4 : sx + TILE_PX - 4;
      const deckAnchorX = isLeft ? x0 + 2 : x0 + w - 2;
      // Suspentes verticales entre la corde main-courante et les planches
      c2d.strokeStyle = "rgba(196, 166, 118, 0.78)";
      c2d.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        const py = sy + i * 8 + 3;
        c2d.beginPath();
        c2d.moveTo(railX, py - 3);
        c2d.lineTo(deckAnchorX, py + 1);
        c2d.stroke();
      }
      // Double corde tressée tendue (ombre + chanvre clair)
      c2d.strokeStyle = "#4b2d14";
      c2d.lineWidth = 3.2;
      c2d.beginPath();
      c2d.moveTo(railX, sy);
      c2d.quadraticCurveTo(railX + (isLeft ? -sag : sag), sy + 16, railX, sy + TILE_PX);
      c2d.stroke();
      c2d.strokeStyle = "#dfc18d";
      c2d.lineWidth = 1.5;
      c2d.beginPath();
      c2d.moveTo(railX, sy);
      c2d.quadraticCurveTo(railX + (isLeft ? -sag : sag), sy + 16, railX, sy + TILE_PX);
      c2d.stroke();

      // Poteaux intermédiaires et gros piliers d'ancrage aux extrémités (sans débordement hors tuile)
      if (topEdge || botEdge) {
        const py = topEdge ? sy + 1 : sy + TILE_PX - 11;
        const postX = isLeft ? sx + 1 : sx + TILE_PX - 7;
        c2d.fillStyle = "#2d1709";
        c2d.fillRect(postX, py, 6, 10);
        c2d.fillStyle = "#7a4a24";
        c2d.fillRect(postX + 1, py + 1, 4, 7);
        c2d.fillStyle = "#e0c28e";
        c2d.fillRect(postX, py + 3, 6, 2);
      } else if ((r & 1) === 0) {
        const postX = isLeft ? sx + 2 : sx + TILE_PX - 7;
        c2d.fillStyle = "#3b1f0d";
        c2d.fillRect(postX, sy + 12, 5, 7);
        c2d.fillStyle = "#946234";
        c2d.fillRect(postX + 1, sy + 13, 3, 4);
        c2d.fillStyle = "#e0c28e";
        c2d.fillRect(postX, sy + 14, 5, 1.5);
      }
    };

    if (leftEdge) drawRopeRail(true);
    if (rightEdge) drawRopeRail(false);
  }

  function isPrairieBridgeVertical(r, c, nb) {
    const grid = _activeSession && _activeSession.grid;
    if (grid && grid.length && grid[0]) {
      const H = grid.length;
      const W = grid[0].length;
      let r0 = r, r1 = r, c0 = c, c1 = c;
      while (r0 > 0 && grid[r0 - 1][c] === T_BRIDGE) r0--;
      while (r1 < H - 1 && grid[r1 + 1][c] === T_BRIDGE) r1++;
      while (c0 > 0 && grid[r][c0 - 1] === T_BRIDGE) c0--;
      while (c1 < W - 1 && grid[r][c1 + 1] === T_BRIDGE) c1++;
      const nTile = r0 > 0 ? grid[r0 - 1][c] : T_WALL;
      const sTile = r1 < H - 1 ? grid[r1 + 1][c] : T_WALL;
      const wTile = c0 > 0 ? grid[r][c0 - 1] : T_WALL;
      const eTile = c1 < W - 1 ? grid[r][c1 + 1] : T_WALL;
      const waterNS = (nTile === T_HAZARD || sTile === T_HAZARD);
      const waterWE = (wTile === T_HAZARD || eTile === T_HAZARD);
      if (waterNS && !waterWE) return false;
      if (waterWE && !waterNS) return true;
      return (r1 - r0) >= (c1 - c0);
    }
    return isBridgeVertical(nb[0], nb[1], nb[2], nb[3]);
  }

  function drawPrairieBridge(c2d, sx, sy, r, c, t, nb) {
    drawPrairieWater(c2d, sx, sy, r, c, t, nb);
    if (isSuspensionBridgeTile(r, c)) {
      drawSuspensionBridge(c2d, sx, sy, r, c, t, nb);
      return;
    }
    const isPier = isPierBridgeTile(r, c);
    const isPierConn = tVal => tVal === T_BRIDGE || (isPier && tVal === T_PASSAGE);
    const leftEdge = !isPierConn(nb[2]);
    const rightEdge = !isPierConn(nb[3]);
    const topEdge = !isPierConn(nb[0]);
    const botEdge = !isPierConn(nb[1]);

    // PONTS DE RUISSEAU (vertical ou horizontal selon l'axe réel du cours d'eau, garde-corps symétriques)
    const vert = isPrairieBridgeVertical(r, c, nb);

    if (vert) {
      // Ombre portée strictement dans la tuile
      c2d.fillStyle = "rgba(8, 28, 44, 0.34)";
      c2d.fillRect(sx + (leftEdge ? 3 : 0), sy + 2, TILE_PX - (leftEdge ? 3 : 0) - (rightEdge ? 2 : 0), TILE_PX - 2);

      // Tablier bois (b1.deck_l / b1.deck_r ou planches continues au centre)
      const deckKey = (leftEdge && !rightEdge) ? "b1.deck_l" : (rightEdge && !leftEdge ? "b1.deck_r" : null);
      if (!deckKey || !spr(c2d, deckKey, sx, sy, TILE_PX, TILE_PX)) {
        const dx0 = sx + (leftEdge ? 4 : 0);
        const dw = TILE_PX - (leftEdge ? 4 : 0) - (rightEdge ? 4 : 0);
        c2d.fillStyle = "#b88450";
        c2d.fillRect(dx0, sy, dw, TILE_PX);
        c2d.fillStyle = "#7a4c28";
        for (let py = 0; py < TILE_PX; py += 10) c2d.fillRect(dx0, sy + py, dw, 2);
      }

      // Garde-corps gauche & droit strictement symétriques dans [sx+1..sx+7] et [sx+25..sx+31]
      if (leftEdge) {
        c2d.fillStyle = "#4d2b14";
        c2d.fillRect(sx + 1, sy, 5, TILE_PX);
        c2d.fillStyle = "#d19e60";
        c2d.fillRect(sx + 2, sy, 2, TILE_PX);
        if (topEdge || botEdge) {
          const py = topEdge ? sy + 1 : sy + TILE_PX - 7;
          c2d.fillStyle = "#3b1f0d";
          c2d.fillRect(sx + 1, py, 6, 6);
          c2d.fillStyle = "#e0b278";
          c2d.fillRect(sx + 2, py + 1, 4, 2);
        }
      }
      if (rightEdge) {
        c2d.fillStyle = "#4d2b14";
        c2d.fillRect(sx + TILE_PX - 6, sy, 5, TILE_PX);
        c2d.fillStyle = "#d19e60";
        c2d.fillRect(sx + TILE_PX - 4, sy, 2, TILE_PX);
        if (topEdge || botEdge) {
          const py = topEdge ? sy + 1 : sy + TILE_PX - 7;
          c2d.fillStyle = "#3b1f0d";
          c2d.fillRect(sx + TILE_PX - 7, py, 6, 6);
          c2d.fillStyle = "#e0b278";
          c2d.fillRect(sx + TILE_PX - 6, py + 1, 4, 2);
        }
      }
      if (topEdge) {
        c2d.fillStyle = "rgba(77, 43, 20, 0.65)";
        c2d.fillRect(sx + (leftEdge ? 5 : 0), sy, TILE_PX - (leftEdge ? 5 : 0) - (rightEdge ? 5 : 0), 2);
      }
      if (botEdge) {
        c2d.fillStyle = "rgba(77, 43, 20, 0.65)";
        c2d.fillRect(sx + (leftEdge ? 5 : 0), sy + TILE_PX - 2, TILE_PX - (leftEdge ? 5 : 0) - (rightEdge ? 5 : 0), 2);
      }
    } else {
      // PONT HORIZONTAL (Ouest-Est, ex. Z4 Vallon Sauvage) : planches verticales + garde-corps Nord/Sud symétriques
      const dy0 = sy + (topEdge ? 4 : 0);
      const dh = TILE_PX - (topEdge ? 4 : 0) - (botEdge ? 4 : 0);

      // Ombre portée sur l'eau
      c2d.fillStyle = "rgba(8, 28, 44, 0.34)";
      c2d.fillRect(sx, dy0 + 2, TILE_PX, Math.min(dh + 2, sy + TILE_PX - (dy0 + 2)));

      // Tablier en planches verticales jointives (sans bande transparente)
      c2d.fillStyle = "#b88450";
      c2d.fillRect(sx, dy0, TILE_PX, dh);
      const plankTones = ["#be8b56", "#b27e49", "#c4925d", "#aa7642"];
      for (let i = 0; i < 4; i++) {
        const px = sx + i * 8;
        c2d.fillStyle = plankTones[(c * 3 + i) & 3];
        c2d.fillRect(px + 1, dy0, 7, dh);
        c2d.fillStyle = "rgba(240, 206, 152, 0.30)";
        c2d.fillRect(px + 1, dy0, 2, dh);
        c2d.fillStyle = "#5c361a";
        c2d.fillRect(px, dy0, 1, dh);
      }

      // Garde-corps Nord & Sud strictement symétriques dans [sy+1..sy+7] et [sy+25..sy+31]
      if (topEdge) {
        c2d.fillStyle = "#4d2b14";
        c2d.fillRect(sx, sy + 1, TILE_PX, 5);
        c2d.fillStyle = "#d19e60";
        c2d.fillRect(sx, sy + 2, TILE_PX, 2);
        if (leftEdge) {
          c2d.fillStyle = "#3b1f0d";
          c2d.fillRect(sx + 1, sy + 1, 6, 6);
          c2d.fillStyle = "#e0b278";
          c2d.fillRect(sx + 2, sy + 2, 4, 2);
        }
        if (rightEdge) {
          c2d.fillStyle = "#3b1f0d";
          c2d.fillRect(sx + TILE_PX - 7, sy + 1, 6, 6);
          c2d.fillStyle = "#e0b278";
          c2d.fillRect(sx + TILE_PX - 6, sy + 2, 4, 2);
        }
      }
      if (botEdge) {
        c2d.fillStyle = "#4d2b14";
        c2d.fillRect(sx, sy + TILE_PX - 6, TILE_PX, 5);
        c2d.fillStyle = "#d19e60";
        c2d.fillRect(sx, sy + TILE_PX - 5, TILE_PX, 2);
        if (leftEdge) {
          c2d.fillStyle = "#3b1f0d";
          c2d.fillRect(sx + 1, sy + TILE_PX - 7, 6, 6);
          c2d.fillStyle = "#e0b278";
          c2d.fillRect(sx + 2, sy + TILE_PX - 6, 4, 2);
        }
        if (rightEdge) {
          c2d.fillStyle = "#3b1f0d";
          c2d.fillRect(sx + TILE_PX - 7, sy + TILE_PX - 7, 6, 6);
          c2d.fillStyle = "#e0b278";
          c2d.fillRect(sx + TILE_PX - 6, sy + TILE_PX - 6, 4, 2);
        }
      }
      // Seuils de raccordement bois aux extrémités Ouest/Est
      if (leftEdge) {
        c2d.fillStyle = "rgba(77, 43, 20, 0.65)";
        c2d.fillRect(sx, dy0, 2, dh);
      }
      if (rightEdge) {
        c2d.fillStyle = "rgba(77, 43, 20, 0.65)";
        c2d.fillRect(sx + TILE_PX - 2, dy0, 2, dh);
      }
    }
  }

  function drawPrairieGroundDecal(c2d, sx, sy, r, c, tile, session) {
    const lm = session && session.landmarks;
    if (lm && lm.bossAltar && r === lm.bossAltar.y && c === lm.bossAltar.x) {
      spr(c2d, "b1.altar_base", sx - 16, sy - 14, 64, 60);
      spr(c2d, "b1.ruin_arch", sx - 16, sy - 34, 64, 42);
      return;
    }
    // Ancien autel de Z0 retiré (v42) : le Boss siège uniquement en Z5
    if (lm && lm.camp) {
      if (r === lm.camp.y && c === lm.camp.x - 2) {
        spr(c2d, "b1.vil_crate", sx + 6, sy + 8, 18, 18);
        return;
      }
      if (r === lm.camp.y && c === lm.camp.x + 2) {
        c2d.fillStyle = "rgba(18, 28, 16, 0.30)";
        c2d.beginPath(); c2d.ellipse(sx + 15, sy + 24, 8, 3, 0, 0, Math.PI * 2); c2d.fill();
        c2d.fillStyle = "#3a2212"; c2d.fillRect(sx + 8, sy + 9, 14, 16);
        c2d.fillStyle = "#8a5329"; c2d.fillRect(sx + 9, sy + 10, 12, 14);
        c2d.fillStyle = "#a86a38"; c2d.fillRect(sx + 10, sy + 10, 4, 13);
        c2d.fillStyle = "#5c3519"; c2d.fillRect(sx + 14, sy + 11, 1, 12);
        c2d.fillStyle = "#4b5563"; c2d.fillRect(sx + 8, sy + 13, 14, 2); c2d.fillRect(sx + 8, sy + 19, 14, 2);
        c2d.fillStyle = "#c0844c"; c2d.fillRect(sx + 10, sy + 9, 10, 2);
        return;
      }
      if (r === lm.camp.y - 1 && c === lm.camp.x + 2) {
        spr(c2d, "b1.vil_sign_r", sx + 8, sy + 6, 18, 18);
        return;
      }
    }
    if (tile !== T_FLOOR || (_activeTheme === "prairie_overworld" && r >= 37) || (_activeTheme === "prairie_plateau" && r <= 10)) return;
    const h = tileHash(r, c, 313);
    const mod = h % 20;
    const ox = (h & 3) * 2 - 2;
    const oy = ((h >> 2) & 3) * 2 - 2;

    if (isRockyGround(r, c)) {
      if (mod < 4) spr(c2d, (mod & 1) ? "b1.pebble_a" : "b1.pebble_b", sx + ox, sy + oy, TILE_PX, TILE_PX);
      else if (mod === 5) spr(c2d, "b1.tuft_a", sx + ox, sy + oy, TILE_PX, TILE_PX);
      return;
    }
    if (isGroveArea(r, c)) {
      if (mod < 4) {
        const fkeys = ["b1.flower_b", "b1.flower_w", "b1.fbed_b", "b1.flower_p"];
        spr(c2d, fkeys[mod], sx + ox, sy + oy, TILE_PX, TILE_PX);
      } else if (mod < 9) {
        spr(c2d, (mod & 1) ? "b1.tuft_b" : "b1.tuft_c", sx + ox, sy + oy, TILE_PX, TILE_PX);
      }
      return;
    }
    if (mod < 4) {
      const fkeys = ["b1.flower_w", "b1.flower_y", "b1.flower_p", "b1.flower_b"];
      spr(c2d, fkeys[mod], sx + ox, sy + oy, TILE_PX, TILE_PX);
    } else if (mod < 6) {
      const bkeys = ["b1.fbed_y", "b1.fbed_w", "b1.fbed_p", "b1.fd_flower_r"];
      spr(c2d, bkeys[(h >> 4) & 3], sx + ox, sy + oy, TILE_PX, TILE_PX);
    } else if (mod < 10) {
      spr(c2d, (mod & 1) ? "b1.tuft_y" : "b1.tuft_a", sx + ox, sy + oy, TILE_PX, TILE_PX);
    } else if (mod === 11) {
      spr(c2d, (h & 8) ? "b1.petal_r" : "b1.petal_p", sx + ox, sy + oy, TILE_PX, TILE_PX);
    }
  }

  function drawPrairieCliffTile(c2d, sx, sy, r, c) {
    const cave = getCaveEntry();
    const h = tileHash(r, c, 509);

    // 1a. Bouche de grotte (uniquement sur Z0 Prairie des Débuts)
    if (_activeTheme === "prairie_overworld") {
      if (r === cave.y - 1 && c === cave.x - 1) { spr(c2d, "b1.cave_tl", sx, sy, TILE_PX, TILE_PX); return true; }
      if (r === cave.y - 1 && c === cave.x)     { spr(c2d, "b1.cave_tm", sx, sy, TILE_PX, TILE_PX); return true; }
      if (r === cave.y - 1 && c === cave.x + 1) { spr(c2d, "b1.cave_tr", sx, sy, TILE_PX, TILE_PX); return true; }
      if (r === cave.y     && c === cave.x - 1) { spr(c2d, "b1.cave_bl", sx, sy, TILE_PX, TILE_PX); return true; }
      if (r === cave.y     && c === cave.x + 1) { spr(c2d, "b1.cave_br", sx, sy, TILE_PX, TILE_PX); return true; }
    }

    // 1b. Joues d'escalier taillées dans la falaise Set B (Z0 Nord & Z3 Nord)
    const st = findStairMatch(_activeTheme, r, c);
    if (st && st.side !== 0) {
      const k = st.row === "top"
        ? (st.side < 0 ? "b1.stair_fl" : "b1.stair_fr")
        : (st.side < 0 ? "b1.stair_bl" : "b1.stair_br");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    const sR = isRockCell(r + 1, c);
    const s2R = isRockCell(r + 2, c);
    const wR = isRockCell(r, c - 1);
    const eR = isRockCell(r, c + 1);

    // 2. Rangée basse de la falaise verticale (!sR) : 16x16 -> 32x32 natif (zéro étirement)
    if (!sR) {
      const key = !wR ? "b1.cb_bl" : (!eR ? "b1.cb_br" : "b1.cb_bm");
      spr(c2d, key, sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    // 3. Rangée haute de la falaise verticale (sR && !s2R) : rebord herbeux + roche haute
    if (!s2R) {
      const key = !wR ? "b1.cb_fl" : (!eR ? "b1.cb_fr" : "b1.cb_fm");
      spr(c2d, key, sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    // 4. Plateau herbeux supérieur (sR && s2R) : autotiling complet des bords et coins
    const pN = isPlateauCell(r - 1, c);
    const pS = isPlateauCell(r + 1, c);
    const pW = isPlateauCell(r, c - 1);
    const pE = isPlateauCell(r, c + 1);

    let key = "b1.cb_cm";
    if (!pN && !pW) key = "b1.cb_tl";
    else if (!pN && !pE) key = "b1.cb_tr";
    else if (!pN) key = "b1.cb_tm";
    else if (!pW && !pS) key = "b1.cb_bl_lip";
    else if (!pE && !pS) key = "b1.cb_br_lip";
    else if (!pW) key = "b1.cb_ml";
    else if (!pE) key = "b1.cb_mr";
    else if (!pS) key = "b1.cb_bm_lip";

    spr(c2d, key, sx, sy, TILE_PX, TILE_PX);

    if (pN && pW && pE && pS) {
      if (!isPlateauCell(r - 1, c + 1)) spr(c2d, "b1.cb_in_ne", sx, sy, TILE_PX, TILE_PX);
      else if (!isPlateauCell(r - 1, c - 1)) spr(c2d, "b1.cb_in_nw", sx, sy, TILE_PX, TILE_PX);
    }

    if (pN && pS && pW && pE) {
      if ((h % 7) === 0) {
        spr(c2d, (h & 1) ? "b1.boulder_a" : "b1.boulder_b", sx + 5, sy + 5, 22, 22);
      } else if ((h % 13) === 2) {
        spr(c2d, "b1.bush_a", sx + 3, sy + 1, 26, 26);
      }
    }
    return true;
  }

  function isNearHorizontalTrail(r, c) {
    const list = _activeSession && _activeSession.passages;
    if (!Array.isArray(list)) return false;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if ((p.kind === "bosquet" || p.kind === "vallon") && r === p.y + 1 && Math.abs(c - p.x) <= 1) {
        return true;
      }
    }
    return false;
  }

  function drawPrairieWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW) {
    if (isRockCell(r, c)) {
      return drawPrairieCliffTile(c2d, sx, sy, r, c);
    }

    const h = tileHash(r, c, 509);
    c2d.fillStyle = "rgba(20, 46, 26, 0.30)";
    c2d.beginPath();
    c2d.ellipse(sx + 16, sy + TILE_PX - 4, 14, 5, 0, 0, Math.PI * 2);
    c2d.fill();

    if (isNearHorizontalTrail(r, c) || ((h % 5) === 0 && (!nW || !sW))) {
      spr(c2d, (h & 1) ? "b1.bush_a" : "b1.bush_b", sx - 2, sy - 4, 36, 36);
    } else {
      const treeKey = ((h & 3) === 0) ? "b1.tree_b" : "b1.tree_a";
      const jitterX = ((h >> 3) & 3) - 1;
      spr(c2d, treeKey, sx - 4 + jitterX, sy - 26, 40, 60);
    }
    return true;
  }

  function drawPrairieTallGrass(c2d, sx, sy, r, c, t, pDx, pDy, pMoving) {
    const h = tileHash(r, c, 613);
    const dist = Math.hypot(pDx, pDy);
    const prox = dist < 0.85 ? Math.max(0, 1 - dist / 0.85) : 0;
    const rustle = prox > 0 ? Math.sin(t * (pMoving ? 19 : 7) + c * 1.9 + r * 1.3) * (pMoving ? 2.4 : 0.65) * prox : 0;
    const breeze = Math.sin(t * 2.1 + c * 0.65 + r * 0.45) * 1.1;
    const ox = Math.round(breeze * 0.6 + rustle * 0.8);

    c2d.fillStyle = "rgba(18, 48, 22, 0.16)";
    c2d.beginPath();
    c2d.ellipse(sx + 16, sy + 24, 13, 6, 0, 0, Math.PI * 2);
    c2d.fill();

    const dark = isGroveArea(r, c);
    const gKey = dark ? "b1.tgrass_c" : "b1.tgrass_b";
    spr(c2d, gKey, sx + ox, sy + 2, TILE_PX, TILE_PX - 2);
    if ((h % 4) === 0) {
      spr(c2d, dark ? "b1.flower_b" : ((h & 2) ? "b1.flower_y" : "b1.flower_w"), sx + ox + 4, sy + 4, 22, 22);
    }
    return true;
  }

  function drawPrairieTallGrassForeground(c2d, sx, sy, r, c, t, pDx, pDy, pMoving) {
    const dark = isGroveArea(r, c);
    const rustle = Math.sin(t * (pMoving ? 19 : 6) + c * 1.7 + r) * (pMoving ? 2.0 : 0.5);
    const breeze = Math.sin(t * 2.2 + c * 0.65 + r * 0.45) * 1.1;
    const baseCol = dark ? "#245c3c" : "#6c8f2b";
    const tipCol = dark ? "#4a9163" : "#a9c742";
    const blades = [
      [7, 29, 8.5, breeze - 2.4 - rustle],
      [12, 30, 7.0, breeze - 1.3 - rustle * 0.8],
      [20, 30, 7.0, breeze + 1.3 + rustle * 0.8],
      [25, 29, 8.5, breeze + 2.4 + rustle]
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

  function findPassageAt(session, r, c) {
    const list = session && session.passages;
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      if (list[i].x === c && list[i].y === r) return list[i];
    }
    return null;
  }

  function drawStairStepTile(c2d, sx, sy, rowType) {
    spr(c2d, rowType === "top" ? "b1.stair_fm" : "b1.stair_bm", sx, sy, TILE_PX, TILE_PX);
    if (rowType === "top" && _activeTheme === "prairie_plateau") {
      c2d.save();
      const g = c2d.createLinearGradient(sx, sy, sx, sy + 7);
      g.addColorStop(0, "rgba(182, 136, 86, 0.72)");
      g.addColorStop(1, "rgba(182, 136, 86, 0)");
      c2d.fillStyle = g;
      c2d.fillRect(sx + 2, sy, TILE_PX - 4, 7);
      c2d.restore();
    }
  }

  function drawForestTrailGate(c2d, sx, sy, t, sideDir) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
    const isLeft = sideDir === "left";
    const dir = isLeft ? -1 : 1;
    c2d.save();
    const signX = isLeft ? sx + 7 : sx + 3;
    const signY = sy - 14;
    c2d.fillStyle = "rgba(18, 28, 16, 0.34)";
    c2d.beginPath();
    c2d.ellipse(signX + 11, signY + 20, 7, 3, 0, 0, Math.PI * 2);
    c2d.fill();
    spr(c2d, isLeft ? "b1.vil_sign_l" : "b1.vil_sign_r", signX, signY, 22, 22);
    const grad = c2d.createRadialGradient(sx + 16, sy + 16, 2, sx + 16, sy + 16, 14);
    grad.addColorStop(0, `rgba(254, 243, 199, ${(0.28 + 0.12 * pulse).toFixed(2)})`);
    grad.addColorStop(1, "rgba(254, 243, 199, 0)");
    c2d.fillStyle = grad;
    c2d.beginPath();
    c2d.arc(sx + 16, sy + 16, 14, 0, Math.PI * 2);
    c2d.fill();
    const dx = Math.sin(t * 3.4) * 1.8 * dir;
    c2d.strokeStyle = `rgba(254, 249, 195, ${(0.68 + 0.24 * pulse).toFixed(2)})`;
    c2d.lineWidth = 2;
    c2d.lineCap = "round";
    c2d.lineJoin = "round";
    c2d.beginPath();
    c2d.moveTo(sx + 16 - 3 * dir + dx, sy + 11);
    c2d.lineTo(sx + 16 + 3 * dir + dx, sy + 16);
    c2d.lineTo(sx + 16 - 3 * dir + dx, sy + 21);
    c2d.stroke();
    c2d.restore();
  }

  function drawSouthStairExit(c2d, sx, sy, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
    c2d.save();
    spr(c2d, "b1.stair_bm", sx, sy, TILE_PX, TILE_PX);
    c2d.fillStyle = "#5c4a3a";
    c2d.fillRect(sx, sy, 4, TILE_PX);
    c2d.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX);
    c2d.fillStyle = "#a89882";
    c2d.fillRect(sx + 1, sy, 2, TILE_PX);
    c2d.fillRect(sx + TILE_PX - 3, sy, 2, TILE_PX);
    const grad = c2d.createRadialGradient(sx + 16, sy + 18, 2, sx + 16, sy + 18, 14);
    grad.addColorStop(0, `rgba(254, 243, 199, ${(0.26 + 0.10 * pulse).toFixed(2)})`);
    grad.addColorStop(1, "rgba(254, 243, 199, 0)");
    c2d.fillStyle = grad;
    c2d.beginPath();
    c2d.arc(sx + 16, sy + 18, 14, 0, Math.PI * 2);
    c2d.fill();
    c2d.restore();
  }

  function drawPierPassageMarker(c2d, sx, sy, t, isNorth) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.0);
    c2d.save();
    const cy = isNorth ? sy + 12 : sy + 20;
    const grad = c2d.createRadialGradient(sx + 16, cy, 2, sx + 16, cy, 15);
    grad.addColorStop(0, `rgba(125, 211, 252, ${(0.34 + 0.14 * pulse).toFixed(2)})`);
    grad.addColorStop(1, "rgba(125, 211, 252, 0)");
    c2d.fillStyle = grad;
    c2d.beginPath();
    c2d.arc(sx + 16, cy, 15, 0, Math.PI * 2);
    c2d.fill();
    c2d.strokeStyle = `rgba(224, 242, 254, ${(0.65 + 0.25 * pulse).toFixed(2)})`;
    c2d.lineWidth = 2;
    const dir = isNorth ? -1 : 1;
    const dy = Math.sin(t * 3.5) * 1.6 * dir;
    c2d.beginPath();
    c2d.moveTo(sx + 10, cy + 3 * dir + dy);
    c2d.lineTo(sx + 16, cy - 3 * dir + dy);
    c2d.lineTo(sx + 22, cy + 3 * dir + dy);
    c2d.stroke();
    c2d.restore();
  }

  function drawPrairiePassage(c2d, sx, sy, r, c, t, session) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.0);
    const cave = getCaveEntry();
    const psg = findPassageAt(session, r, c);
    const kind = psg && psg.kind;

    if (_activeTheme === "prairie_overworld" && r === cave.y && c === cave.x) {
      c2d.save();
      spr(c2d, "b1.cave_bm", sx, sy, TILE_PX, TILE_PX);
      const grad = c2d.createRadialGradient(sx + 16, sy + 18, 2, sx + 16, sy + 18, 15);
      grad.addColorStop(0, `rgba(56, 224, 208, ${(0.28 + 0.14 * pulse).toFixed(2)})`);
      grad.addColorStop(1, "rgba(56, 224, 208, 0)");
      c2d.fillStyle = grad;
      c2d.beginPath();
      c2d.arc(sx + 16, sy + 18, 15, 0, Math.PI * 2);
      c2d.fill();
      c2d.restore();
      return true;
    }

    if (kind === "escalier") {
      c2d.save();
      drawStairStepTile(c2d, sx, sy, "top");
      const grad = c2d.createRadialGradient(sx + 16, sy + 12, 2, sx + 16, sy + 12, 15);
      grad.addColorStop(0, `rgba(254, 240, 138, ${(0.28 + 0.12 * pulse).toFixed(2)})`);
      grad.addColorStop(1, "rgba(254, 240, 138, 0)");
      c2d.fillStyle = grad;
      c2d.beginPath();
      c2d.arc(sx + 16, sy + 12, 15, 0, Math.PI * 2);
      c2d.fill();
      c2d.restore();
      return true;
    }

    if (kind === "escalier_sud") {
      drawSouthStairExit(c2d, sx, sy, t);
      return true;
    }

    if (kind === "ponton_nord" || kind === "ponton_sud") {
      const isLeftBridgeLane = (_activeTheme === "prairie_plateau" && c === 21) || (_activeTheme === "prairie_isle" && c === 11);
      if (isLeftBridgeLane) return true;
      drawPierPassageMarker(c2d, sx - 16, sy, t, kind === "ponton_nord");
      return true;
    }

    const isLeftSide = c <= 2;
    drawForestTrailGate(c2d, sx, sy, t, isLeftSide ? "left" : "right");
    return true;
  }

  function drawPrairieAltar(c2d, sx, sy, bossAlive, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
    c2d.save();
    c2d.strokeStyle = bossAlive
      ? `rgba(251, 191, 36, ${(0.55 + 0.35 * pulse).toFixed(2)})`
      : "rgba(148, 163, 184, 0.45)";
    c2d.lineWidth = 2;
    c2d.beginPath();
    c2d.ellipse(sx + 16, sy + 18, 13, 8, 0, 0, Math.PI * 2);
    c2d.stroke();

    if (bossAlive) {
      const grad = c2d.createRadialGradient(sx + 16, sy + 16, 2, sx + 16, sy + 16, 18);
      grad.addColorStop(0, `rgba(253, 224, 71, ${(0.42 + 0.22 * pulse).toFixed(2)})`);
      grad.addColorStop(1, "rgba(251, 146, 60, 0)");
      c2d.fillStyle = grad;
      c2d.beginPath();
      c2d.arc(sx + 16, sy + 16, 18, 0, Math.PI * 2);
      c2d.fill();
    }
    c2d.restore();
    return false;
  }

  // ==========================================================================
  // 2. GROTTE DES SOURCES (28×28) — Sol minéral uniforme, Parois 2× propres,
  //    Source cristalline sans algues, Pont de dalles, Sortie Sud cadrée,
  //    Éclairage 100% calibré sur les torches murales
  // ==========================================================================
  const CAVE_TORCHES = [
    [11, 12], [17, 12], // Flancs du passage Nord (salle centrale)
    [11, 3],  [15, 3],  // Paroi Nord de la Galerie
    [5,  11],           // Paroi Nord de l'Alcôve Cristalline
    [22, 9],  [24, 9]   // Paroi Nord de la Chambre du Gardien
  ];
  const CAVE_TORCH_SET = new Set(CAVE_TORCHES.map(p => p[0] + "," + p[1]));
  const CAVE_EXIT = { x: 14, y: 24 };
  let _lastCaveGrid = null;
  let _drawnCaveTorches = [];
  let _drawnTorchFrame = -1;

  function isCaveWallCell(r, c) {
    if (!_lastCaveGrid) return true;
    if (r < 0 || c < 0 || r >= _lastCaveGrid.length || c >= _lastCaveGrid[0].length) return true;
    return _lastCaveGrid[r][c] === T_WALL;
  }

  let _railSetCache = null;
  function getCaveRailSet() {
    if (_railSetCache) return _railSetCache;
    const def = getPrairieDef();
    const list = (def && def.CAVE_RAILS) || [];
    _railSetCache = new Set(list.map(p => p[0] + "," + p[1]));
    return _railSetCache;
  }

  function drawCaveRailTile(c2d, sx, sy, r, c) {
    const railSet = getCaveRailSet();
    if (!railSet.has(c + "," + r)) return false;
    const hasN = railSet.has(c + "," + (r - 1));
    const hasS = railSet.has(c + "," + (r + 1));
    const hasW = railSet.has((c - 1) + "," + r);
    const hasE = railSet.has((c + 1) + "," + r);
    const mask = (hasN ? 1 : 0) | (hasS ? 2 : 0) | (hasW ? 4 : 0) | (hasE ? 8 : 0);
    let key = "b1.rail_h";
    if (mask === 15) key = "b1.rail_x";
    else if (hasN && hasS) key = "b1.rail_v";
    else if (hasW && hasE) key = "b1.rail_h";
    else if (hasS && hasE) key = "b1.rail_se";
    else if (hasS && hasW) key = "b1.rail_sw";
    else if (hasN && hasE) key = "b1.rail_ne";
    else if (hasN && hasW) key = "b1.rail_nw";
    else if (hasS) key = "b1.rail_end_n";
    else if (hasN) key = "b1.rail_end_s";
    else if (hasE) key = "b1.rail_end_w";
    else if (hasW) key = "b1.rail_end_e";
    spr(c2d, key, sx, sy, TILE_PX, TILE_PX);
    const def = getPrairieDef();
    const mc = (def && def.CAVE_MINECART) || { x: 5, y: 16 };
    if (c === mc.x && r === mc.y) {
      c2d.fillStyle = "rgba(8, 12, 20, 0.45)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 24, 12, 5, 0, 0, Math.PI * 2);
      c2d.fill();
      spr(c2d, "b1.minecart", sx + 2, sy + 1, 28, 28);
    }
    return true;
  }

  function drawCaveFloor(c2d, sx, sy, r, c) {
    const h = tileHash(r, c, 211);
    const keys = ["b1.cfloor_a", "b1.cfloor_b", "b1.cfloor_c"];
    if (!spr(c2d, keys[h % 3], sx, sy, TILE_PX, TILE_PX)) {
      c2d.fillStyle = "#4d423a";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }
    c2d.fillStyle = "rgba(22, 34, 52, 0.40)";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  }

  function isCaveWaterConn(r, c) {
    if (!_lastCaveGrid || !_lastCaveGrid.length) return false;
    if (r < 0 || c < 0 || r >= _lastCaveGrid.length || c >= _lastCaveGrid[0].length) return true;
    return isHazardOrBridge(_lastCaveGrid[r][c]);
  }

  function drawCaveSpringWater(c2d, sx, sy, r, c, t, nb) {
    const wFrame = Math.floor(t * 1.8) & 3;
    const prefix = "b1.w" + wFrame + "_";
    const cN = (nb && isHazardOrBridge(nb[0])) || isCaveWaterConn(r - 1, c);
    const cS = (nb && isHazardOrBridge(nb[1])) || isCaveWaterConn(r + 1, c);
    const cW = (nb && isHazardOrBridge(nb[2])) || isCaveWaterConn(r, c - 1);
    const cE = (nb && isHazardOrBridge(nb[3])) || isCaveWaterConn(r, c + 1);
    const cNW = isCaveWaterConn(r - 1, c - 1);
    const cNE = isCaveWaterConn(r - 1, c + 1);
    const cSW = isCaveWaterConn(r + 1, c - 1);
    const cSE = isCaveWaterConn(r + 1, c + 1);

    if (!drawWaterAutotile4Quad(c2d, sx, sy, prefix, cN, cS, cW, cE, cNW, cNE, cSW, cSE)) {
      c2d.fillStyle = "#105472";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }

    // Eau souterraine minérale uniforme (zéro bande par case, zéro algue/nénuphar)
    const iT = cN ? 0 : 6;
    const iB = cS ? 0 : 6;
    const iL = cW ? 0 : 5;
    const iR = cE ? 0 : 5;
    const h = tileHash(r, c, 281);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.1 + c * 0.75 + r * 0.9);

    c2d.save();
    c2d.beginPath();
    c2d.rect(sx + iL, sy + iT, TILE_PX - iL - iR, TILE_PX - iT - iB);
    c2d.clip();

    c2d.fillStyle = "rgba(6, 36, 58, 0.44)";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

    const wx = c * TILE_PX;
    c2d.lineCap = "round";
    for (let b = 0; b < 2; b++) {
      const yBase = sy + 9 + b * 13;
      const phase = t * 1.9 + b * 2.2 + r * 1.1;
      c2d.strokeStyle = b === 0
        ? `rgba(124, 232, 252, ${(0.16 + 0.08 * pulse).toFixed(2)})`
        : `rgba(182, 246, 255, ${(0.12 + 0.06 * pulse).toFixed(2)})`;
      c2d.lineWidth = b === 0 ? 1.5 : 1.1;
      c2d.beginPath();
      for (let px = -2; px <= TILE_PX + 2; px += 8) {
        const wyOff = Math.sin((wx + px - t * 11) * 0.075 + phase) * 1.5;
        if (px === -2) c2d.moveTo(sx + px, yBase + wyOff);
        else c2d.lineTo(sx + px, yBase + wyOff);
      }
      c2d.stroke();
    }
    const shimmerX = ((t * 8 + (h % 22)) % (TILE_PX + 8)) - 4;
    c2d.fillStyle = `rgba(198, 248, 255, ${(0.12 + 0.12 * pulse).toFixed(2)})`;
    c2d.fillRect(sx + shimmerX, sy + 13 + (h % 6), 6, 1.4);
    c2d.restore();
  }

  function drawCaveStoneBridge(c2d, sx, sy, r, c, t, nb) {
    drawCaveSpringWater(c2d, sx, sy, r, c, t, nb);
    const leftEdge = nb[2] !== T_BRIDGE;
    const rightEdge = nb[3] !== T_BRIDGE;
    const topEdge = nb[0] !== T_BRIDGE;
    const botEdge = nb[1] !== T_BRIDGE;
    const h = tileHash(r, c, 419);

    // Ombre portée sur l'eau
    c2d.fillStyle = "rgba(4, 14, 24, 0.48)";
    c2d.fillRect(sx + (leftEdge ? 2 : 0), sy + 2, TILE_PX - (leftEdge ? 2 : 0) + (rightEdge ? 1 : 0), TILE_PX + (botEdge ? 2 : 0));

    // Tablier de dalles en pierre ardoise ajustées (propre et plat)
    const x0 = sx + (leftEdge ? 3 : 0);
    const wDeck = TILE_PX - (leftEdge ? 3 : 0) - (rightEdge ? 3 : 0);
    c2d.fillStyle = "#4c5462";
    c2d.fillRect(x0, sy, wDeck, TILE_PX);

    // Dalles horizontales façonnées avec joints subtils
    const rowH = 10;
    const shades = ["#5a6373", "#525b6a", "#606a7a"];
    for (let i = 0; i < 3; i++) {
      const py = sy + 1 + i * rowH;
      const ph = i === 2 ? (TILE_PX - 2 - i * rowH) : (rowH - 1);
      c2d.fillStyle = shades[(h + i) % shades.length];
      c2d.fillRect(x0 + 1, py, wDeck - 2, ph);
      // Reflet chanfreiné en haut de chaque dalle
      c2d.fillStyle = "rgba(210, 224, 240, 0.16)";
      c2d.fillRect(x0 + 1, py, wDeck - 2, 1.5);
      // Joint horizontal sombre
      c2d.fillStyle = "rgba(24, 30, 40, 0.55)";
      c2d.fillRect(x0, py + ph, wDeck, 1);
      // Joint vertical décalé en quinconce
      const jx = x0 + 8 + (((c * 7 + r * 5 + i * 11) % 13));
      if (jx > x0 + 3 && jx < x0 + wDeck - 4) {
        c2d.fillRect(jx, py, 1, ph);
      }
    }

    // Raccords de seuil Nord/Sud sur la berge
    if (topEdge) {
      c2d.fillStyle = "rgba(22, 28, 38, 0.65)";
      c2d.fillRect(x0, sy, wDeck, 2);
    }
    if (botEdge) {
      c2d.fillStyle = "rgba(22, 28, 38, 0.72)";
      c2d.fillRect(x0, sy + TILE_PX - 2, wDeck, 2);
    }

    // Parapets latéraux fins en pierre taillée + bornes aux 4 angles
    if (leftEdge) {
      c2d.fillStyle = "#2b313c";
      c2d.fillRect(sx + 1, sy, 4, TILE_PX);
      c2d.fillStyle = "#8a96a8";
      c2d.fillRect(sx + 2, sy, 2, TILE_PX);
      if (topEdge || botEdge) {
        const by = topEdge ? sy + 1 : sy + TILE_PX - 7;
        c2d.fillStyle = "#232833";
        c2d.fillRect(sx, by, 6, 6);
        c2d.fillStyle = "#a8b5c8";
        c2d.fillRect(sx + 1, by + 1, 4, 2);
      }
    }
    if (rightEdge) {
      c2d.fillStyle = "#2b313c";
      c2d.fillRect(sx + TILE_PX - 5, sy, 4, TILE_PX);
      c2d.fillStyle = "#8a96a8";
      c2d.fillRect(sx + TILE_PX - 4, sy, 2, TILE_PX);
      if (topEdge || botEdge) {
        const by = topEdge ? sy + 1 : sy + TILE_PX - 7;
        c2d.fillStyle = "#232833";
        c2d.fillRect(sx + TILE_PX - 6, by, 6, 6);
        c2d.fillStyle = "#a8b5c8";
        c2d.fillRect(sx + TILE_PX - 5, by + 1, 4, 2);
      }
    }
  }

  function drawCaveSouthExitOpening(c2d, sx, sy, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    // Encadrement rocheux net à gauche et à droite, ouverture plein jour centrée
    c2d.fillStyle = "#181416";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

    // Ouverture lumineuse vers la Prairie (x = +4..+28)
    const grad = c2d.createLinearGradient(sx, sy, sx, sy + TILE_PX);
    grad.addColorStop(0, `rgba(254, 243, 199, ${(0.78 + 0.10 * pulse).toFixed(2)})`);
    grad.addColorStop(0.55, `rgba(187, 230, 146, ${(0.62 + 0.08 * pulse).toFixed(2)})`);
    grad.addColorStop(1, "rgba(24, 20, 22, 0.92)");
    c2d.fillStyle = grad;
    c2d.fillRect(sx + 4, sy, TILE_PX - 8, TILE_PX);

    // Montants rocheux latéraux bien cadrés
    c2d.fillStyle = "#4d3a30";
    c2d.fillRect(sx + 2, sy, 3, TILE_PX - 4);
    c2d.fillRect(sx + TILE_PX - 5, sy, 3, TILE_PX - 4);
    c2d.fillStyle = "#6e5547";
    c2d.fillRect(sx + 4, sy, 1.5, TILE_PX - 6);
    c2d.fillRect(sx + TILE_PX - 5.5, sy, 1.5, TILE_PX - 6);
    return true;
  }

  function drawCaveWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW) {
    // Ouverture Sud cadrée pile sous la case de sortie (14, 24)
    if (r === CAVE_EXIT.y + 1 && c === CAVE_EXIT.x) {
      return drawCaveSouthExitOpening(c2d, sx, sy, t);
    }

    const s2W = isCaveWallCell(r + 2, c);

    // 1. Rangée basse de la paroi verticale (!sW) : 16x16 -> 32x32 natif
    if (!sW) {
      if (!wW || !eW) drawCaveFloor(c2d, sx, sy, r, c);
      const botKey = (!wW && eW) ? "b1.cwall_bl" : ((wW && !eW) ? "b1.cwall_br" : "b1.cwall_bm");
      spr(c2d, botKey, sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "rgba(18, 28, 46, 0.24)";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

      if (CAVE_TORCH_SET.has(c + "," + r)) {
        // Applique murale en fer + brasero animé (flamme réelle en y=19/32 -> centre exact sx+16, sy+12)
        c2d.fillStyle = "#2b2019";
        c2d.fillRect(sx + 14, sy + 16, 4, 10);
        c2d.fillStyle = "#64748b";
        c2d.fillRect(sx + 12, sy + 18, 8, 2.5);
        const tf = Math.floor(t * 7.5 + c * 1.7 + r) & 3;
        spr(c2d, "b1.ctorch_" + tf, sx + 6, sy - 7, 20, 32);
        if (_drawnTorchFrame !== t) {
          _drawnTorchFrame = t;
          _drawnCaveTorches.length = 0;
        }
        _drawnCaveTorches.push({ x: sx + 16, y: sy + 12, tc: c, tr: r });
      }
      return true;
    }

    // 2. Rangée haute de la paroi verticale (sW && !s2W) : 16x16 -> 32x32 natif
    if (!s2W) {
      const faceKey = (!wW && eW) ? "b1.cwall_fl" : ((wW && !eW) ? "b1.cwall_fr" : "b1.cwall_fm");
      spr(c2d, faceKey, sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "rgba(18, 28, 46, 0.24)";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      // Fine crête sombre en haut de la paroi
      c2d.fillStyle = "#181416";
      c2d.fillRect(sx, sy, TILE_PX, 4);
      if (!wW) c2d.fillRect(sx, sy, 3, TILE_PX);
      if (!eW) c2d.fillRect(sx + TILE_PX - 3, sy, 3, TILE_PX);
      return true;
    }

    // 3. Masse rocheuse / plafond hors-paroi : noir uniforme sans aucun bloc parasite
    c2d.fillStyle = "#181416";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

    // Liseré rocheux discret uniquement côté intérieur contigu à une cavité
    if (!wW) {
      c2d.fillStyle = "#3e2e26";
      c2d.fillRect(sx, sy, 5, TILE_PX);
      c2d.fillStyle = "#5c4539";
      c2d.fillRect(sx, sy, 2, TILE_PX);
    }
    if (!eW) {
      c2d.fillStyle = "#3e2e26";
      c2d.fillRect(sx + TILE_PX - 5, sy, 5, TILE_PX);
      c2d.fillStyle = "#5c4539";
      c2d.fillRect(sx + TILE_PX - 2, sy, 2, TILE_PX);
    }
    if (!nW) {
      c2d.fillStyle = "#3e2e26";
      c2d.fillRect(sx, sy, TILE_PX, 5);
      c2d.fillStyle = "#5c4539";
      c2d.fillRect(sx, sy, TILE_PX, 2);
    }
    return true;
  }

  function drawCaveMoss(c2d, sx, sy, r, c, t, pDx, pDy, pMoving) {
    const h = tileHash(r, c, 709);
    const dist = Math.hypot(pDx, pDy);
    const prox = dist < 0.85 ? Math.max(0, 1 - dist / 0.85) : 0;
    const jitter = prox > 0 ? Math.sin(t * (pMoving ? 15 : 5) + c * 2 + r) * (pMoving ? 1.5 : 0.4) * prox : 0;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + c * 1.1 + r * 0.8);

    c2d.save();
    // Zone minérale humide & spores bioluminescentes (zéro herbe verte dans la grotte)
    const grad = c2d.createRadialGradient(sx + 16, sy + 18, 2, sx + 16, sy + 18, 15);
    grad.addColorStop(0, `rgba(45, 212, 191, ${(0.22 + 0.12 * pulse).toFixed(2)})`);
    grad.addColorStop(1, "rgba(45, 212, 191, 0)");
    c2d.fillStyle = grad;
    c2d.beginPath();
    c2d.arc(sx + 16, sy + 18, 15, 0, Math.PI * 2);
    c2d.fill();

    // Petits éclats minéraux / lichen bleu-ardoise au ras du sol
    c2d.fillStyle = "rgba(32, 74, 88, 0.62)";
    c2d.beginPath();
    c2d.ellipse(sx + 11 + (h % 4), sy + 21, 5.5, 3, 0, 0, Math.PI * 2);
    c2d.ellipse(sx + 21 - ((h >> 2) % 4), sy + 16, 4.5, 2.5, 0, 0, Math.PI * 2);
    c2d.fill();

    // Petits cristaux / points lumineux subtils
    c2d.fillStyle = `rgba(125, 243, 252, ${(0.58 + 0.30 * pulse).toFixed(2)})`;
    const spX1 = sx + 8 + (h % 7) + jitter;
    const spY1 = sy + 13 + ((h >> 3) % 7) - Math.sin(t * 2.0 + c) * 1.4;
    const spX2 = sx + 19 + ((h >> 5) % 6) - jitter * 0.6;
    const spY2 = sy + 17 + ((h >> 7) % 6) - Math.cos(t * 1.8 + r) * 1.4;
    c2d.fillRect(Math.round(spX1), Math.round(spY1), 2.5, 2.5);
    c2d.fillRect(Math.round(spX2), Math.round(spY2), 2, 2);
    c2d.restore();
    return true;
  }

  function drawCaveTallGrassForeground(c2d, sx, sy, r, c, t) {
    // Aucun brin d'herbe dans la grotte : juste 2 fines lueurs de spores devant les pieds
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.0 + c + r);
    c2d.save();
    c2d.fillStyle = `rgba(165, 243, 252, ${(0.38 + 0.25 * pulse).toFixed(2)})`;
    c2d.fillRect(sx + 9, Math.round(sy + 24 - Math.sin(t * 2.5 + c) * 1.5), 2, 2);
    c2d.fillRect(sx + 22, Math.round(sy + 26 - Math.cos(t * 2.2 + r) * 1.5), 2, 2);
    c2d.restore();
    return true;
  }

  function drawCaveExitPassage(c2d, sx, sy, r, c, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    c2d.save();

    // Seuil de pierre proprement centré sur la case (14, 24)
    c2d.fillStyle = "#565d69";
    c2d.fillRect(sx + 4, sy + 18, TILE_PX - 8, 14);
    c2d.fillStyle = "#6c7584";
    c2d.fillRect(sx + 5, sy + 19, TILE_PX - 10, 5);
    c2d.fillRect(sx + 5, sy + 26, TILE_PX - 10, 5);
    c2d.fillStyle = "rgba(28, 34, 44, 0.55)";
    c2d.fillRect(sx + 4, sy + 24, TILE_PX - 8, 1.5);

    // Petits montants de pierre encadrant exactement les bords gauche/droit de la sortie
    c2d.fillStyle = "#3f322a";
    c2d.fillRect(sx + 2, sy + 14, 3, 18);
    c2d.fillRect(sx + TILE_PX - 5, sy + 14, 3, 18);

    // Faisceau de lumière du jour entrant depuis le Sud
    const cone = c2d.createLinearGradient(sx, sy + TILE_PX, sx, sy - 6);
    cone.addColorStop(0, `rgba(254, 243, 199, ${(0.56 + 0.14 * pulse).toFixed(2)})`);
    cone.addColorStop(0.55, `rgba(254, 243, 199, ${(0.20 + 0.08 * pulse).toFixed(2)})`);
    cone.addColorStop(1, "rgba(254, 243, 199, 0)");
    c2d.fillStyle = cone;
    c2d.beginPath();
    c2d.moveTo(sx + 5, sy + TILE_PX);
    c2d.lineTo(sx + TILE_PX - 5, sy + TILE_PX);
    c2d.lineTo(sx + TILE_PX + 4, sy - 4);
    c2d.lineTo(sx - 4, sy - 4);
    c2d.closePath();
    c2d.fill();

    c2d.restore();
    return true;
  }

  function drawCaveGroundDecal(c2d, sx, sy, r, c, tile) {
    if (tile !== T_FLOOR) return;
    const h = tileHash(r, c, 353);
    if ((h % 13) === 0) {
      c2d.save();
      c2d.globalAlpha = 0.52;
      spr(c2d, (h & 1) ? "b1.cpebble_a" : "b1.cpebble_b", sx + 4, sy + 5, 22, 22);
      c2d.restore();
    }
  }

  function drawCaveAtmosphere(rc) {
    const { ctx, session, camX, camY, viewW, viewH, p, t } = rc;
    const w = viewW || 448, h = viewH || 352;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.8);
    const grid = session && session.grid;
    ctx.save();
    ctx.fillStyle = "rgba(8, 16, 30, 0.28)";
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = "lighter";
    if (p) {
      const px = (p.visX !== undefined ? p.visX : p.x) * TILE_PX + 16 - camX;
      const py = (p.visY !== undefined ? p.visY : p.y) * TILE_PX + 16 - camY;
      const pg = ctx.createRadialGradient(px, py, 8, px, py, 90);
      pg.addColorStop(0, "rgba(255, 226, 168, 0.14)");
      pg.addColorStop(1, "rgba(255, 226, 168, 0)");
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, 90, 0, Math.PI * 2);
      ctx.fill();
    }

    // Halos verrouillés pixel-pour-pixel sur la position réelle de chaque flamme dessinée cette frame
    const useDrawn = _drawnTorchFrame === t && _drawnCaveTorches.length > 0;
    const listLen = useDrawn ? _drawnCaveTorches.length : CAVE_TORCHES.length;
    for (let i = 0; i < listLen; i++) {
      let tx, ty, tc, tr;
      if (useDrawn) {
        const dt = _drawnCaveTorches[i];
        tx = dt.x; ty = dt.y; tc = dt.tc; tr = dt.tr;
      } else {
        tc = CAVE_TORCHES[i][0];
        tr = CAVE_TORCHES[i][1];
        if (grid && (!grid[tr] || grid[tr][tc] !== T_WALL || (grid[tr + 1] && grid[tr + 1][tc] === T_WALL))) continue;
        tx = Math.round(tc * TILE_PX - camX) + 16;
        ty = Math.round(tr * TILE_PX - camY) + 12;
      }
      if (tx < -68 || ty < -68 || tx > w + 68 || ty > h + 68) continue;
      const flick = 0.5 + 0.5 * Math.sin(t * 5.2 + tc * 1.9 + tr);
      const rad = 44 + flick * 5;
      const tg = ctx.createRadialGradient(tx, ty, 2, tx, ty, rad);
      tg.addColorStop(0, `rgba(255, 218, 128, ${(0.42 + 0.08 * flick).toFixed(2)})`);
      tg.addColorStop(0.42, `rgba(255, 152, 54, ${(0.18 + 0.05 * flick).toFixed(2)})`);
      tg.addColorStop(1, "rgba(255, 130, 32, 0)");
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(tx, ty, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    const lm = session && session.landmarks;
    if (lm && lm.exitGate) {
      const ex = Math.round(lm.exitGate.x * TILE_PX - camX) + 16;
      const ey = Math.round(lm.exitGate.y * TILE_PX - camY) + 26;
      const eg = ctx.createRadialGradient(ex, ey, 4, ex, ey, 68);
      eg.addColorStop(0, `rgba(254, 243, 199, ${(0.34 + 0.06 * pulse).toFixed(2)})`);
      eg.addColorStop(1, "rgba(254, 243, 199, 0)");
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(ex, ey, 68, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ==========================================================================
  // ENREGISTREMENT DES 6 RENDERERS DU BIOME 1 (Z0..Z5)
  // ==========================================================================
  function createOutdoorPrairieRenderer(themeId) {
    return {
      id: themeId,
      ensureLoaded,
      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        ensureLoaded();
        if (!ready("b1.grass_a")) return false;
        setActiveOutdoorContext(themeId, rc && rc.session);

        if (tile === T_PASSAGE && (isPierBridgeTile(r, c) || isSuspensionBridgeTile(r, c))) {
          drawPrairieBridge(ctx, sx, sy, r, c, rc.t, nb);
          return true;
        }
        if (tile === T_WALL && isRockCell(r, c) && isHazardOrBridge(nb[1]) && isRavineWater(r + 1, c)) {
          drawPrairieWater(ctx, sx, sy, r, c, rc.t, [T_HAZARD, T_HAZARD, T_HAZARD, T_HAZARD], true);
          return true;
        }

        const st = findStairMatch(themeId, r, c);
        if (st && st.side === 0 && (tile === T_PATH || tile === T_PASSAGE)) {
          drawPrairieBaseGrass(ctx, sx, sy, r, c);
          drawStairStepTile(ctx, sx, sy, st.row);
          return true;
        }

        if (themeId === "prairie_plateau" && c === 22 && (r === 42 || r === 43) && (tile === T_PATH || tile === T_PASSAGE)) {
          drawPrairieBaseGrass(ctx, sx, sy, r, c);
          drawStairStepTile(ctx, sx, sy, "bot");
          return true;
        }

        drawPrairieBaseGrass(ctx, sx, sy, r, c);
        if (tile === T_PATH || tile === T_CAMP || tile === T_ALTAR || tile === T_FOUNTAIN || tile === T_PASSAGE) {
          drawPrairiePath(ctx, sx, sy, r, c, nb);
        } else if (tile === T_HAZARD) {
          drawPrairieWater(ctx, sx, sy, r, c, rc.t, nb);
        } else if (tile === T_BRIDGE) {
          drawPrairieBridge(ctx, sx, sy, r, c, rc.t, nb);
        }
        return true;
      },
      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
        if (!ready("b1.grass_a")) return;
        setActiveOutdoorContext(themeId, rc && rc.session);
        drawPrairieGroundDecal(ctx, sx, sy, r, c, tile, rc.session);
      },
      drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
        if (!ready("b1.grass_a")) return false;
        setActiveOutdoorContext(themeId, rc && rc.session);
        if (tile === T_GRASS) {
          return drawPrairieTallGrass(ctx, sx, sy, r, c, rc.t, extra.pDx, extra.pDy, extra.mov);
        }
        if (tile === T_PASSAGE) {
          return drawPrairiePassage(ctx, sx, sy, r, c, rc.t, rc && rc.session);
        }
        if (tile === T_ALTAR) {
          return drawPrairieAltar(ctx, sx, sy, Boolean(extra.bossAlive), rc.t);
        }
        return false;
      },
      drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
        if (!ready("b1.grass_a")) return false;
        setActiveOutdoorContext(themeId, _activeSession);
        return drawPrairieTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving);
      },
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        if (!ready("b1.tree_a")) return false;
        setActiveOutdoorContext(themeId, _activeSession);
        return drawPrairieWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW);
      },
      drawWallCanopy() {
        return true;
      }
    };
  }

  WE.BIOME_RENDERERS.prairie_overworld = createOutdoorPrairieRenderer("prairie_overworld");
  WE.BIOME_RENDERERS.prairie_plateau = createOutdoorPrairieRenderer("prairie_plateau");
  WE.BIOME_RENDERERS.prairie_wilds = createOutdoorPrairieRenderer("prairie_wilds");
  WE.BIOME_RENDERERS.prairie_isle = createOutdoorPrairieRenderer("prairie_isle");

  WE.BIOME_RENDERERS.prairie_cave = {
    id: "prairie_cave",
    ensureLoaded,
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
      ensureLoaded();
      if (!ready("b1.cfloor_a")) return false;
      if (rc && rc.session && rc.session.grid) _lastCaveGrid = rc.session.grid;
      drawCaveFloor(ctx, sx, sy, r, c);
      if (tile === T_HAZARD) {
        drawCaveSpringWater(ctx, sx, sy, r, c, rc.t, nb);
      } else if (tile === T_BRIDGE) {
        drawCaveStoneBridge(ctx, sx, sy, r, c, rc.t, nb);
      } else if (tile === T_FLOOR) {
        drawCaveRailTile(ctx, sx, sy, r, c);
      }
      return true;
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile) {
      if (!ready("b1.cfloor_a")) return;
      drawCaveGroundDecal(ctx, sx, sy, r, c, tile);
    },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
      if (!ready("b1.cfloor_a")) return false;
      if (tile === T_GRASS) {
        return drawCaveMoss(ctx, sx, sy, r, c, rc.t, extra.pDx, extra.pDy, extra.mov);
      }
      if (tile === T_PASSAGE) {
        return drawCaveExitPassage(ctx, sx, sy, r, c, rc.t);
      }
      return false;
    },
    drawTallGrassForeground(ctx, sx, sy, r, c, t) {
      if (!ready("b1.cfloor_a")) return false;
      return drawCaveTallGrassForeground(ctx, sx, sy, r, c, t);
    },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
      if (!ready("b1.cwall_top")) return false;
      return drawCaveWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW);
    },
    drawWallCanopy() {
      return true;
    },
    drawAtmosphere(rc) {
      if (!ready("b1.cfloor_a")) return;
      drawCaveAtmosphere(rc);
    }
  };

  // Z2 — Clairière du Gardien (bosquet sombre + sortie Est propre vers Z0)
  WE.BIOME_RENDERERS.prairie_grove = {
    id: "prairie_grove",
    ensureLoaded,
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
      ensureLoaded();
      if (!ready("b1.grove_a")) return false;
      setActiveOutdoorContext("prairie_grove", rc && rc.session);
      const h = tileHash(r, c, 19);
      const gk = (h % 3 === 0) ? "b1.grove_b" : "b1.grove_a";
      if (!spr(ctx, gk, sx, sy, TILE_PX, TILE_PX)) {
        ctx.fillStyle = "#2d5a34";
        ctx.fillRect(sx, sy, TILE_PX, TILE_PX);
      }
      if (tile === T_PATH || tile === T_CAMP || tile === T_ALTAR || tile === T_FOUNTAIN || tile === T_PASSAGE) {
        drawPrairiePath(ctx, sx, sy, r, c, nb);
      } else if (tile === T_HAZARD) {
        drawPrairieWater(ctx, sx, sy, r, c, rc.t, nb);
      } else if (tile === T_BRIDGE) {
        drawPrairieBridge(ctx, sx, sy, r, c, rc.t, nb);
      }
      return true;
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
      if (!ready("b1.grove_a")) return;
      setActiveOutdoorContext("prairie_grove", rc && rc.session);
      drawPrairieGroundDecal(ctx, sx, sy, r, c, tile, rc.session);
    },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
      if (!ready("b1.grove_a")) return false;
      setActiveOutdoorContext("prairie_grove", rc && rc.session);
      if (tile === T_GRASS) {
        return drawPrairieTallGrass(ctx, sx, sy, r, c, rc.t, extra.pDx, extra.pDy, extra.mov);
      }
      if (tile === T_PASSAGE) {
        drawForestTrailGate(ctx, sx, sy, rc.t, "right");
        return true;
      }
      return false;
    },
    drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
      if (!ready("b1.grove_a")) return false;
      setActiveOutdoorContext("prairie_grove", _activeSession);
      return drawPrairieTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving);
    },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
      if (!ready("b1.tree_a")) return false;
      setActiveOutdoorContext("prairie_grove", _activeSession);
      const h = tileHash(r, c, 509);
      ctx.fillStyle = "rgba(12, 30, 16, 0.34)";
      ctx.beginPath();
      ctx.ellipse(sx + 16, sy + TILE_PX - 4, 13, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      if (isNearHorizontalTrail(r, c) || ((h % 5) === 0 && (!nW || !sW))) {
        spr(ctx, (h & 1) ? "b1.bush_a" : "b1.bush_b", sx - 2, sy - 4, 36, 36);
      } else {
        const treeKey = ((h & 3) === 0) ? "b1.tree_b" : "b1.tree_a";
        const jitterX = ((h >> 3) & 3) - 1;
        spr(ctx, treeKey, sx - 4 + jitterX, sy - 26, 40, 60);
      }
      return true;
    },
    drawWallCanopy() {
      return true;
    }
  };

  registerSprites();
})();
