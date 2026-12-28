/* ============================================================================
   BIOME 1 — BÂTIMENTS, RUINES, SANCTUAIRE DU BOSS & VIEILLE DEMEURE (V8.0-v46)
   Module isolé (zéro gonflement de biome_prairie_render.js) :
     - Enrichit WE.BIOME_RENDERERS.prairie_wilds (Z4, 34×34) :
         * Ruine 1 : Ruines de l'Ancien Bastion (pierre chaude autotilée fdr_castle,
           arche moussue fdr_grasslands, colonnes sacrées, dallage usé naturel)
         * Ruine 2 : Vieille Remise Effondrée (murets pierre/bois, vrai pan de toit
           ardoise effondré, planches anciennes, gravats & tonneau)
         * Vieille Demeure extérieure (10×6 cases : toit ardoise Set 3 raccordé au
           pixel près sur sa vraie façade 2 étages fdr_village, vraie cheminée
           inclinée, vraies fenêtres, double porte bois & perron pierre chaude)
     - Enrichit WE.BIOME_RENDERERS.prairie_isle (Z5, 24×24 — Sanctuaire du Boss) :
         * Grand Portique en pierre (linteau au-dessus du héros) + 2 braseros animés
         * Vieille Fontaine ancienne patinée sur terrasse dallée Ouest + eau animée
         * Ruine Est en L, colonnade sacrée & abside ruinée derrière l'Autel du Boss
     - Déclare WE.BIOME_RENDERERS.prairie_manor (Z6, 24×24) :
         * Intérieur ancien multi-pièces (Grand Hall, Bibliothèque, Cellier, Alcôves)
   ============================================================================ */
(() => {
  "use strict";

  const WE = window._WE = window._WE || {};
  WE.BIOME_RENDERERS = WE.BIOME_RENDERERS || {};

  const { T_FLOOR, T_PATH, T_WALL, T_PASSAGE, T_ALTAR } = WE;
  const TILE_PX = 32;

  const SHEET_IDS = ["fdr_village", "fdr_castle", "fdr_dungeon", "fdr_interior", "fdr_grasslands"];

  const SPRITE_DEFS = {
    fdr_village: {
      // Pignon sommet du toit ardoise-brun Set 3 (cols 20..21, row 27)
      "b1b.manor_peak_l":   [320, 432, 16, 16],
      "b1b.manor_peak_r":   [336, 432, 16, 16],
      // Cheminée complète en pierre centrée (sans découpe verticale)
      "b1b.chimney_cap":    [392, 128, 16, 16],
      "b1b.chimney_shaft":  [392, 134, 16, 10],
      // Vraies fenêtres de maison FDR (cols 28..29, rows 4..5 + lucarne row 1)
      "b1b.win_dark":       [448, 64, 16, 16],
      "b1b.win_lit":        [464, 64, 16, 16],
      "b1b.win_small_d":    [448, 80, 16, 16],
      "b1b.win_small_l":    [464, 80, 16, 16],
      "b1b.win_dormer":     [448, 16, 16, 16],
      // Vraie porte en bois sombre cintrée (col 2, rows 10..11 & 12..13)
      "b1b.door_wood":      [32, 160, 16, 32],
      "b1b.door_ajar":      [32, 192, 16, 32],
      // Accessoires village authentiques
      "b1b.crate":          [80, 64, 16, 16],
      "b1b.post":           [0, 64, 16, 16],
      "b1b.stone_low_l":    [0, 16, 16, 16],
      "b1b.stone_low_m":    [16, 16, 16, 16],
      "b1b.stone_low_r":    [32, 16, 16, 16],
      "b1b.lantern_post":   [64, 160, 16, 16]
    },
    fdr_castle: {
      // Dalles de pierre chaude (ensoleillée) pour ruines, perron & sanctuaire
      "b1b.cflag_a":        [16, 0, 16, 16],
      "b1b.cflag_b":        [32, 0, 16, 16],
      "b1b.cflag_c":        [48, 0, 16, 16],
      "b1b.cflag_d":        [64, 0, 16, 16],
      "b1b.cflag_lt_a":     [112, 0, 16, 16],
      "b1b.cflag_lt_b":     [128, 0, 16, 16],
      "b1b.cflag_lt_c":     [144, 0, 16, 16],
      // Murs en pierre chaude taillée (chapeau + face + socle raccordés)
      "b1b.cwall_cap_l":    [0, 16, 16, 16],
      "b1b.cwall_cap_m":    [16, 16, 16, 16],
      "b1b.cwall_cap_r":    [32, 16, 16, 16],
      "b1b.cwall_top_l":    [0, 112, 16, 16],
      "b1b.cwall_top_m":    [16, 112, 16, 16],
      "b1b.cwall_top_r":    [32, 112, 16, 16],
      "b1b.cwall_mid_l":    [0, 128, 16, 16],
      "b1b.cwall_mid_m":    [16, 128, 16, 16],
      "b1b.cwall_mid_r":    [32, 128, 16, 16],
      "b1b.cwall_face_l":   [0, 64, 16, 16],
      "b1b.cwall_face_m":   [16, 64, 16, 16],
      "b1b.cwall_face_r":   [32, 64, 16, 16],
      "b1b.cwall_base_l":   [0, 80, 16, 16],
      "b1b.cwall_base_m":   [16, 80, 16, 16],
      "b1b.cwall_base_r":   [32, 80, 16, 16],
      // Dalles anciennes gravées / usées (cols 10..14, rows 11..12)
      "b1b.cslab_a":        [160, 176, 16, 16],
      "b1b.cslab_b":        [176, 176, 16, 16],
      "b1b.cslab_c":        [192, 176, 16, 16],
      "b1b.cslab_dk_a":     [160, 192, 16, 16],
      "b1b.cslab_dk_b":     [176, 192, 16, 16]
    },
    fdr_dungeon: {
      // Utilisés pour l'intérieur Z6 (cellier / cheminée) et quelques gravats
      "b1b.flag_dark_a":    [176, 0, 16, 16],
      "b1b.flag_dark_b":    [192, 0, 16, 16],
      "b1b.dwall_face_b":   [16, 80, 16, 16],
      "b1b.d_barrel":       [256, 320, 16, 16],
      "b1b.d_crate":        [272, 320, 16, 16],
      "b1b.d_rubble_a":     [320, 256, 16, 16],
      "b1b.d_rubble_b":     [336, 256, 16, 16]
    },
    fdr_grasslands: {
      // Ruines naturelles moussues natives de la Prairie FDR
      "b1b.ruin_arch_open": [464, 288, 48, 32],
      "b1b.ruin_arch_full": [400, 288, 48, 32],
      "b1b.ruin_lintel":    [384, 256, 48, 16],
      "b1b.pillar_tall":    [400, 320, 16, 32],
      "b1b.pillar_tall_r":  [496, 320, 16, 32],
      "b1b.pillar_br_a":    [416, 336, 16, 16],
      "b1b.pillar_br_b":    [480, 336, 16, 16],
      "b1b.rubble_moss_a":  [432, 336, 16, 16],
      "b1b.rubble_moss_b":  [464, 336, 16, 16],
      "b1b.pebble_a":       [0, 80, 16, 16],
      "b1b.pebble_b":       [48, 80, 16, 16],
      "b1b.tuft_a":         [0, 16, 16, 16],
      "b1b.tuft_b":         [16, 16, 16, 16],
      "b1b.tuft_c":         [32, 16, 16, 16],
      "b1b.flower_w":       [64, 32, 16, 16],
      "b1b.flower_b":       [112, 32, 16, 16]
    },
    fdr_interior: {
      "b1b.wood_a":         [16, 0, 16, 16],
      "b1b.wood_b":         [32, 0, 16, 16],
      "b1b.wood_old_a":     [80, 0, 16, 16],
      "b1b.wood_old_b":     [96, 0, 16, 16],
      "b1b.istone_a":       [192, 0, 16, 16],
      "b1b.istone_b":       [208, 0, 16, 16],
      "b1b.iwall_top_l":    [144, 16, 16, 16],
      "b1b.iwall_top_m":    [160, 16, 16, 16],
      "b1b.iwall_top_r":    [176, 16, 16, 16],
      "b1b.iwall_bot_l":    [144, 32, 16, 16],
      "b1b.iwall_bot_m":    [160, 32, 16, 16],
      "b1b.iwall_bot_r":    [176, 32, 16, 16],
      "b1b.frame_top":      [16, 112, 16, 16],
      "b1b.frame_mid":      [16, 128, 16, 16],
      "b1b.rug_r_tl":       [320, 0, 16, 16],
      "b1b.rug_r_t":        [336, 0, 16, 16],
      "b1b.rug_r_tr":       [352, 0, 16, 16],
      "b1b.rug_r_l":        [320, 16, 16, 16],
      "b1b.rug_r_c":        [336, 16, 16, 16],
      "b1b.rug_r_r":        [352, 16, 16, 16],
      "b1b.rug_r_bl":       [320, 48, 16, 16],
      "b1b.rug_r_b":        [336, 48, 16, 16],
      "b1b.rug_r_br":       [352, 48, 16, 16],
      "b1b.rug_g_tl":       [384, 0, 16, 16],
      "b1b.rug_g_t":        [400, 0, 16, 16],
      "b1b.rug_g_tr":       [416, 0, 16, 16],
      "b1b.rug_g_l":        [384, 16, 16, 16],
      "b1b.rug_g_c":        [400, 16, 16, 16],
      "b1b.rug_g_r":        [416, 16, 16, 16],
      "b1b.rug_g_bl":       [384, 48, 16, 16],
      "b1b.rug_g_b":        [400, 48, 16, 16],
      "b1b.rug_g_br":       [416, 48, 16, 16],
      "b1b.bookshelf_full": [32, 320, 32, 24],
      "b1b.sideboard":      [416, 288, 32, 16],
      "b1b.plant_pot":      [256, 304, 16, 16],
      "b1b.painting_a":     [592, 136, 16, 16],
      "b1b.painting_b":     [608, 136, 16, 16],
      "b1b.lamp_stand":     [272, 448, 16, 32]
    }
  };

  // Enregistrement dynamique :
  //  - Toit ardoise-brun + haut d'étage (cols 16..25, rows 28..31)
  //  - Vraie façade basse 10 cases assortie (cols 0..9, rows 22..23, raccord exact diff=0)
  for (let dc = 0; dc < 10; dc++) {
    for (let dr = 0; dr < 4; dr++) {
      SPRITE_DEFS.fdr_village[`b1b.m_${dr}_${dc}`] = [(16 + dc) * 16, (28 + dr) * 16, 16, 16];
    }
    SPRITE_DEFS.fdr_village[`b1b.mw_0_${dc}`] = [dc * 16, 22 * 16, 16, 16];
    SPRITE_DEFS.fdr_village[`b1b.mw_1_${dc}`] = [dc * 16, 23 * 16, 16, 16];
  }

  let _registered = false;
  let _loadTriggered = false;
  let _lastWildsSession = null;
  let _lastIsleSession = null;

  function getAtlas() {
    return (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas || null;
  }

  function registerSprites() {
    if (_registered) return true;
    const atlas = getAtlas();
    if (!atlas || typeof atlas.defineTiles !== "function") return false;
    for (const sid of SHEET_IDS) {
      if (SPRITE_DEFS[sid]) atlas.defineTiles(sid, SPRITE_DEFS[sid]);
    }
    _registered = true;
    return true;
  }

  function ensureLoaded(session) {
    if (session) {
      if (session.themeHint === "prairie_isle" || session.areaId === "prairie_isle") {
        _lastIsleSession = session;
      } else if (session.themeHint === "prairie_wilds" || session.areaId === "prairie_wilds") {
        _lastWildsSession = session;
      }
    }
    registerSprites();
    if (_loadTriggered) return;
    const ta = window.TileAtlas;
    if (ta && typeof ta.loadFdrSheet === "function") {
      _loadTriggered = true;
      for (const sid of SHEET_IDS) ta.loadFdrSheet(sid);
    }
  }

  function ready(key) {
    const atlas = getAtlas();
    return Boolean(atlas && typeof atlas.isReady === "function" && atlas.isReady(key));
  }

  function spr(c2d, key, dx, dy, dw, dh) {
    const atlas = getAtlas();
    if (!atlas || typeof atlas.drawTile !== "function") return false;
    const prev = c2d.imageSmoothingEnabled;
    c2d.imageSmoothingEnabled = false;
    const ok = Boolean(atlas.drawTile(c2d, key, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh)));
    c2d.imageSmoothingEnabled = prev;
    return ok;
  }

  function tileHash(r, c, salt) {
    let h = ((r * 374761393) ^ (c * 668265263) ^ (salt * 1274126177)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  function inRect(r, c, b) {
    return Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  }

  function isWallInGrid(session, r, c) {
    const g = session && session.grid;
    if (!g || r < 0 || c < 0 || r >= g.length || c >= g[0].length) return false;
    return g[r][c] === T_WALL;
  }

  // Touffe végétale naturelle (vrai pixel-art fdr_grasslands, zéro rectangle vert)
  function drawNaturalTuft(c2d, sx, sy, seed, alpha) {
    const k = (seed % 3 === 0) ? "b1b.tuft_a" : ((seed & 1) ? "b1b.tuft_b" : "b1b.tuft_c");
    c2d.save();
    c2d.globalAlpha = alpha !== undefined ? alpha : 0.78;
    const ox = (seed % 9) - 2;
    const oy = ((seed >> 3) % 7) - 1;
    spr(c2d, k, sx + ox, sy + oy, 22, 22);
    c2d.restore();
  }

  // ==========================================================================
  // HELPER PARTAGÉ : MUR DE RUINE EN PIERRE CHAUDE AUTOTILÉE (fdr_castle)
  // Utilisé par les 2 ruines de Z4 ET les ruines du Sanctuaire Boss Z5
  // ==========================================================================
  function drawWarmRuinStoneBlock(c2d, sx, sy, r, c, h, nConn, sConn, wConn, eConn, lowBroken) {
    // Ombre douce au pied du mur
    c2d.fillStyle = "rgba(22, 34, 20, 0.30)";
    c2d.fillRect(sx - 1, sy + TILE_PX - 5, TILE_PX + 2, 7);

    const sideTag = (!wConn && eConn) ? "l" : ((wConn && !eConn) ? "r" : "m");

    if (lowBroken) {
      // Muret effondré bas (base pierre + éboulis mousseux)
      spr(c2d, `b1b.cwall_base_${sideTag}`, sx, sy + 2, TILE_PX, TILE_PX - 2);
      spr(c2d, (h & 1) ? "b1b.rubble_moss_a" : "b1b.rubble_moss_b", sx + 4, sy - 4, 24, 24);
      if ((h % 3) === 0) drawNaturalTuft(c2d, sx + 5, sy + 10, h, 0.85);
      return;
    }

    if (!sConn) {
      // Face Sud visible (le bas du mur) : socle + parement pierre + chapeau haut
      spr(c2d, `b1b.cwall_base_${sideTag}`, sx, sy + 2, TILE_PX, TILE_PX - 2);
      spr(c2d, `b1b.cwall_face_${sideTag}`, sx, sy - 10, TILE_PX, 22);
      spr(c2d, `b1b.cwall_cap_${sideTag}`, sx, sy - 16, TILE_PX, 14);
    } else {
      // Tronçon vertical raccordé en parement pierre chaude (sans tuile de sol cwall_mid)
      spr(c2d, `b1b.cwall_face_${sideTag}`, sx, sy + 2, TILE_PX, TILE_PX - 2);
      spr(c2d, `b1b.cwall_face_${sideTag}`, sx, sy - 10, TILE_PX, 20);
      if (!nConn) {
        spr(c2d, `b1b.cwall_cap_${sideTag}`, sx, sy - 16, TILE_PX, 14);
      }
    }

    // Légère fissure d'usure & végétation naturelle au pied
    if ((h % 3) === 0) {
      c2d.fillStyle = "rgba(42, 36, 28, 0.34)";
      c2d.fillRect(sx + 8 + (h % 12), sy - 2, 2, 10);
      c2d.fillRect(sx + 10 + (h % 12), sy + 6, 2, 6);
    }
    if ((h % 2) === 0) {
      drawNaturalTuft(c2d, sx + (h % 8), sy + 12, h ^ 37, 0.72);
    }
  }

  function drawWoodBarrel(c2d, sx, sy, w, h) {
    const bw = Math.max(14, Math.round(w));
    const bh = Math.max(16, Math.round(h));
    const bx = Math.round(sx);
    const by = Math.round(sy);
    c2d.save();
    c2d.fillStyle = "rgba(14, 12, 10, 0.30)";
    c2d.beginPath();
    c2d.ellipse(bx + bw * 0.5, by + bh - 2, bw * 0.48, 3.5, 0, 0, Math.PI * 2);
    c2d.fill();
    c2d.fillStyle = "#362010";
    c2d.fillRect(bx + 1, by + 2, bw - 2, bh - 4);
    c2d.fillRect(bx, by + 4, bw, bh - 8);
    c2d.fillStyle = "#7c4924";
    c2d.fillRect(bx + 2, by + 3, bw - 4, bh - 6);
    c2d.fillStyle = "#9c6234";
    c2d.fillRect(bx + 3, by + 3, Math.max(3, Math.round(bw * 0.32)), bh - 6);
    c2d.fillStyle = "#5c3317";
    c2d.fillRect(bx + Math.round(bw * 0.52), by + 4, 1, bh - 8);
    c2d.fillRect(bx + Math.round(bw * 0.76), by + 4, 1, bh - 8);
    c2d.fillStyle = "#b87c47";
    c2d.fillRect(bx + 3, by + 1, bw - 6, 3);
    c2d.fillStyle = "#693c1c";
    c2d.fillRect(bx + 4, by + 2, bw - 8, 1);
    const h1 = by + Math.round(bh * 0.28);
    const h2 = by + Math.round(bh * 0.68);
    c2d.fillStyle = "#374151";
    c2d.fillRect(bx, h1, bw, 3);
    c2d.fillRect(bx, h2, bw, 3);
    c2d.fillStyle = "#9ca3af";
    c2d.fillRect(bx + 2, h1, Math.max(3, Math.round(bw * 0.3)), 1);
    c2d.fillRect(bx + 2, h2, Math.max(3, Math.round(bw * 0.3)), 1);
    c2d.restore();
  }

  function drawStudyTable(c2d, sx, sy) {
    c2d.save();
    c2d.fillStyle = "rgba(10, 8, 10, 0.30)";
    c2d.fillRect(sx + 4, sy + TILE_PX - 4, TILE_PX * 2 - 8, 6);
    c2d.fillStyle = "#362012";
    c2d.fillRect(sx + 5, sy + 14, 7, 17);
    c2d.fillRect(sx + TILE_PX * 2 - 12, sy + 14, 7, 17);
    c2d.fillStyle = "#5c381f";
    c2d.fillRect(sx + 6, sy + 15, 4, 15);
    c2d.fillRect(sx + TILE_PX * 2 - 11, sy + 15, 4, 15);
    c2d.fillStyle = "#2b180d";
    c2d.fillRect(sx + 2, sy - 4, TILE_PX * 2 - 4, 22);
    c2d.fillStyle = "#7a4a27";
    c2d.fillRect(sx + 4, sy - 2, TILE_PX * 2 - 8, 16);
    c2d.fillStyle = "#996136";
    c2d.fillRect(sx + 5, sy - 1, TILE_PX * 2 - 10, 5);
    c2d.fillStyle = "#573219";
    c2d.fillRect(sx + 4, sy + 14, TILE_PX * 2 - 8, 3);
    c2d.fillStyle = "#4b2416";
    c2d.fillRect(sx + 10, sy + 1, 18, 12);
    c2d.fillStyle = "#f5ecd8";
    c2d.fillRect(sx + 11, sy + 2, 7, 9);
    c2d.fillRect(sx + 20, sy + 2, 7, 9);
    c2d.fillStyle = "#a8987e";
    c2d.fillRect(sx + 12, sy + 4, 5, 1); c2d.fillRect(sx + 12, sy + 7, 4, 1);
    c2d.fillRect(sx + 21, sy + 4, 5, 1); c2d.fillRect(sx + 21, sy + 7, 5, 1);
    c2d.fillStyle = "#b91c1c";
    c2d.fillRect(sx + 18, sy + 2, 2, 11);
    c2d.fillStyle = "#ead9b4";
    c2d.fillRect(sx + 36, sy + 2, 14, 9);
    c2d.fillStyle = "#b8a074";
    c2d.fillRect(sx + 38, sy + 4, 9, 1); c2d.fillRect(sx + 38, sy + 7, 7, 1);
    c2d.fillStyle = "#1f2937";
    c2d.fillRect(sx + 52, sy + 5, 4, 5);
    c2d.fillStyle = "#e5e7eb";
    c2d.fillRect(sx + 54, sy, 2, 6);
    c2d.restore();
  }

  function drawWoodStool(c2d, sx, sy) {
    c2d.save();
    c2d.fillStyle = "rgba(10, 8, 10, 0.26)";
    c2d.beginPath();
    c2d.ellipse(sx + 16, sy + 24, 9, 3.5, 0, 0, Math.PI * 2);
    c2d.fill();
    c2d.fillStyle = "#362012";
    c2d.fillRect(sx + 9, sy + 14, 3, 10);
    c2d.fillRect(sx + 20, sy + 14, 3, 10);
    c2d.fillStyle = "#5c371d";
    c2d.fillRect(sx + 10, sy + 18, 12, 2);
    c2d.fillStyle = "#2b180d";
    c2d.fillRect(sx + 7, sy + 7, 18, 9);
    c2d.fillStyle = "#8c572e";
    c2d.fillRect(sx + 8, sy + 8, 16, 7);
    c2d.fillStyle = "#991b1b";
    c2d.fillRect(sx + 10, sy + 9, 12, 4);
    c2d.fillStyle = "#dc2626";
    c2d.fillRect(sx + 11, sy + 9, 8, 2);
    c2d.restore();
  }

  // ==========================================================================
  // 1. ZONE 4 (VALLON SAUVAGE) : 2 RUINES REFAITES & VIEILLE DEMEURE EXTÉRIEURE
  // ==========================================================================
  function getWildsLandmarks(session) {
    const s = session || _lastWildsSession;
    return (s && s.landmarks) || null;
  }

  function findRuinAt(r, c, session) {
    const lm = getWildsLandmarks(session);
    const list = lm && lm.ruins;
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      if (inRect(r, c, list[i])) return list[i];
    }
    return null;
  }

  function getManorBox(session) {
    const lm = getWildsLandmarks(session);
    return (lm && lm.manor) || null;
  }

  function drawWildsStructureGround(c2d, sx, sy, r, c, tile, session) {
    const ruin = findRuinAt(r, c, session);
    if (ruin) {
      const h = tileHash(r, c, 901);
      const isEdge = (r === ruin.y0 || r === ruin.y1 || c === ruin.x0 || c === ruin.x1);
      if (ruin.id === "ruin_bastion") {
        // Dallage en pierre chaude homogène & patiné (sans tuiles rétrécies)
        const fKeys = ["b1b.cflag_a", "b1b.cflag_b", "b1b.cflag_c", "b1b.cslab_a", "b1b.cslab_b"];
        c2d.save();
        c2d.globalAlpha = isEdge ? 0.84 : 0.96;
        spr(c2d, fKeys[h % fKeys.length], sx, sy, TILE_PX, TILE_PX);
        c2d.restore();
        if (isEdge && tile !== T_WALL && (h % 3) === 0) {
          drawNaturalTuft(c2d, sx + 4, sy + 8, h, 0.58);
        }
      } else {
        // Vieille Remise : plancher ancien cohérent à l'intérieur, seuil pierre aux bords/brèches
        const inner = r > ruin.y0 && r < ruin.y1 && c > ruin.x0 && c < ruin.x1;
        if (inner) {
          c2d.save();
          c2d.globalAlpha = 0.94;
          spr(c2d, (h & 1) ? "b1b.wood_old_a" : "b1b.wood_old_b", sx, sy, TILE_PX, TILE_PX);
          c2d.restore();
          if ((h % 7) === 0) drawNaturalTuft(c2d, sx + 4, sy + 10, h ^ 19, 0.42);
        } else {
          c2d.save();
          c2d.globalAlpha = 0.84;
          spr(c2d, (h & 1) ? "b1b.cflag_a" : "b1b.cslab_a", sx, sy, TILE_PX, TILE_PX);
          c2d.restore();
          if (tile !== T_WALL && (h % 3) === 0) {
            drawNaturalTuft(c2d, sx + 4, sy + 8, h ^ 19, 0.58);
          }
        }
      }
      return true;
    }

    const manor = getManorBox(session);
    if (manor) {
      // Perron en dalles de pierre chaude soigneusement bordé devant la Vieille Demeure
      if (inRect(r, c, manor.porch)) {
        const h = tileHash(r, c, 913);
        const pk = (h % 3 === 0) ? "b1b.cflag_lt_b" : ((h & 1) ? "b1b.cflag_lt_a" : "b1b.cflag_a");
        spr(c2d, pk, sx, sy, TILE_PX, TILE_PX);
        c2d.fillStyle = "rgba(56, 44, 34, 0.14)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
        // Bordure de marche en pierre taillée
        c2d.fillStyle = "rgba(48, 38, 30, 0.45)";
        if (r === manor.porch.y1) {
          c2d.fillRect(sx, sy + TILE_PX - 4, TILE_PX, 4);
          c2d.fillStyle = "rgba(218, 206, 186, 0.35)";
          c2d.fillRect(sx, sy + TILE_PX - 5, TILE_PX, 1.5);
        }
        if (c === manor.porch.x0) c2d.fillRect(sx, sy, 2, TILE_PX);
        if (c === manor.porch.x1) c2d.fillRect(sx + TILE_PX - 2, sy, 2, TILE_PX);
        return true;
      }
      // Seuil de la double porte (dalle sombre sous le chambranle)
      if (r === manor.doorY && (c === manor.doorX0 || c === manor.doorX1)) {
        spr(c2d, "b1b.cslab_dk_a", sx, sy, TILE_PX, TILE_PX);
        return true;
      }
    }
    return false;
  }

  function drawWildsStructureDecal(c2d, sx, sy, r, c, tile, session) {
    const ruin = findRuinAt(r, c, session);
    if (ruin && tile !== T_WALL) {
      const h = tileHash(r, c, 941);
      if ((h % 4) === 0) spr(c2d, (h & 1) ? "b1b.pebble_a" : "b1b.pebble_b", sx + 4, sy + 6, 20, 20);
      else if ((h % 6) === 1) drawNaturalTuft(c2d, sx + 5, sy + 6, h, 0.72);
      else if (ruin.id === "ruin_bastion" && (h % 9) === 2) {
        spr(c2d, "b1b.flower_w", sx + 6, sy + 6, 18, 18);
      }
      // Petit tonneau et caisse abrités sous le reste de toit de la Vieille Remise
      if (ruin.id === "ruin_shed" && r === ruin.y0 + 1 && c === ruin.x1 - 1) {
        drawWoodBarrel(c2d, sx + 8, sy + 4, 18, 20);
      }
      return true;
    }

    const manor = getManorBox(session);
    if (manor) {
      // Ombre douce au pied de toute la façade de la Vieille Demeure
      if (r === manor.y1 + 1 && c >= manor.x0 && c <= manor.x1) {
        c2d.fillStyle = "rgba(18, 22, 16, 0.30)";
        c2d.fillRect(sx, sy, TILE_PX, 10);
      }
      // Poteaux de lanterne encadrant le haut du perron
      if (r === manor.porch.y0 && (c === manor.porch.x0 || c === manor.porch.x1)) {
        const px = (c === manor.porch.x0) ? sx + 2 : sx + 14;
        spr(c2d, "b1b.post", px, sy + 2, 16, 20);
        return true;
      }
      // Tonneau ancien à gauche et caisse à droite contre le soubassement
      if (r === manor.y1 + 1 && c === manor.x0 + 1) {
        drawWoodBarrel(c2d, sx + 7, sy + 2, 18, 20);
        return true;
      }
      if (r === manor.y1 + 1 && c === manor.x1 - 1) {
        spr(c2d, "b1b.crate", sx + 6, sy + 2, 20, 20);
        return true;
      }
      // Touffes discrètes le long de la fondation
      if (r === manor.y1 + 1 && (c === manor.x0 || c === manor.x1)) {
        drawNaturalTuft(c2d, sx + 4, sy + 4, r * 31 + c, 0.80);
        return true;
      }
      if (inRect(r, c, manor.porch)) return true;
    }
    return false;
  }

  function drawWildsRuinStone(c2d, sx, sy, h, nConn, sConn, wConn, eConn, mode) {
    // Ombre au sol uniquement sur les faces exposées au Sud (pas de stries entre murs verticaux)
    if (!sConn) {
      c2d.fillStyle = "rgba(22, 34, 20, 0.28)";
      c2d.fillRect(sx, sy + TILE_PX - 4, TILE_PX, 6);
    }

    const sideTag = (!wConn && eConn) ? "l" : ((wConn && !eConn) ? "r" : "m");
    const isVertStrip = (!wConn && !eConn);

    if (mode === "pillar_broken") {
      // Socle pierre + colonne brisée moussue FDR propre aux épaules de brèche
      spr(c2d, "b1b.cwall_base_m", sx + 2, sy + 12, TILE_PX - 4, 20);
      spr(c2d, (h & 1) ? "b1b.pillar_br_a" : "b1b.pillar_br_b", sx + 3, sy - 6, 26, 26);
      drawNaturalTuft(c2d, sx + 4, sy + 14, h ^ 13, 0.72);
      return;
    }

    if (mode === "low") {
      // Muret abaissé net (socle pierre + arase supérieure opaque sans trou + éboulis)
      spr(c2d, `b1b.cwall_base_${sideTag}`, sx, sy + 6, TILE_PX, TILE_PX - 6);
      spr(c2d, `b1b.cwall_top_${sideTag}`, sx, sy, TILE_PX, 10);
      c2d.fillStyle = "rgba(36, 28, 22, 0.26)";
      c2d.fillRect(sx, sy + 9, TILE_PX, 2);
      spr(c2d, (h & 1) ? "b1b.rubble_moss_a" : "b1b.rubble_moss_b", sx + 6, sy - 4, 20, 20);
      if ((h % 2) === 0) drawNaturalTuft(c2d, sx + 4, sy + 13, h, 0.74);
      return;
    }

    // Mur entier net : parement raccordé + couronnement plein opaque (cwall_top/cwall_mid)
    if (!sConn) {
      spr(c2d, `b1b.cwall_base_${sideTag}`, sx, sy + 4, TILE_PX, TILE_PX - 4);
      spr(c2d, `b1b.cwall_face_${sideTag}`, sx, sy - 8, TILE_PX, 18);
      spr(c2d, `b1b.cwall_top_${sideTag}`, sx, sy - 16, TILE_PX, 10);
      c2d.fillStyle = "rgba(36, 28, 22, 0.28)";
      c2d.fillRect(sx, sy - 7, TILE_PX, 2);
    } else {
      spr(c2d, `b1b.cwall_mid_${sideTag}`, sx, sy, TILE_PX, TILE_PX);
      if (!nConn) {
        spr(c2d, `b1b.cwall_top_${sideTag}`, sx, sy - 12, TILE_PX, 14);
        c2d.fillStyle = "rgba(36, 28, 22, 0.24)";
        c2d.fillRect(sx, sy + 1, TILE_PX, 2);
      }
    }

    // Biseaux propres sur les pans verticaux isolés (murs Ouest/Est) pour un volume net
    if (isVertStrip) {
      const topY = (!sConn || !nConn) ? sy - 14 : sy;
      const wallH = (!sConn || !nConn) ? TILE_PX + 14 : TILE_PX;
      c2d.fillStyle = "rgba(218, 206, 184, 0.22)";
      c2d.fillRect(sx, topY, 2, wallH);
      c2d.fillStyle = "rgba(36, 28, 20, 0.34)";
      c2d.fillRect(sx + TILE_PX - 2, topY, 2, wallH);
    }

    if (!sConn && (h % 2) === 0) {
      drawNaturalTuft(c2d, sx + 4 + (h % 8), sy + 13, h ^ 37, 0.68);
    }
  }

  function drawRuinWallTile(c2d, sx, sy, r, c, ruin) {
    const h = tileHash(r, c, 977);
    const s = _lastWildsSession;
    const nConn = inRect(r - 1, c, ruin) && isWallInGrid(s, r - 1, c);
    const sConn = inRect(r + 1, c, ruin) && isWallInGrid(s, r + 1, c);
    let wConn = inRect(r, c - 1, ruin) && isWallInGrid(s, r, c - 1);
    let eConn = inRect(r, c + 1, ruin) && isWallInGrid(s, r, c + 1);

    // --- RUINE 1 : RUINES DE L'ANCIEN BASTION (composition architecturale propre) ---
    if (ruin.id === "ruin_bastion") {
      if (r === ruin.archY && c >= ruin.archX0 && c <= ruin.archX1) {
        if (c === ruin.archX0) {
          c2d.fillStyle = "rgba(18, 28, 18, 0.26)";
          c2d.fillRect(sx + 4, sy + 24, 22, 6);
          c2d.fillRect(sx + TILE_PX * 2 + 6, sy + 24, 22, 6);
          spr(c2d, "b1b.ruin_arch_open", sx, sy - 26, TILE_PX * 3, 58);
          drawNaturalTuft(c2d, sx + 2, sy + 14, h, 0.72);
          drawNaturalTuft(c2d, sx + TILE_PX * 2 + 8, sy + 14, h + 7, 0.72);
        }
        return true;
      }

      // Ne pas raccorder les murs adjacents à l'arche (bords nets de chaque côté)
      if (r === ruin.archY && c === ruin.archX0 - 1) eConn = false;
      if (r === ruin.archY && c === ruin.archX1 + 1) wConn = false;

      // Épaules de la brèche Sud encadrées par 2 colonnes brisées propres
      if (r === ruin.y1 && (c === ruin.x0 + 1 || c === ruin.x0 + 4)) {
        drawWildsRuinStone(c2d, sx, sy, h, nConn, sConn, wConn, eConn, "pillar_broken");
        return true;
      }

      // Murets abaissés intentionnels : épaules brèche Est + léger affaissement Ouest
      const isEastShoulders = (c === ruin.x1 && (r === ruin.y0 + 1 || r === ruin.y1 - 1));
      const isWestDip = (c === ruin.x0 && r === ruin.y0 + 3);
      const mode = (isEastShoulders || isWestDip) ? "low" : "full";
      drawWildsRuinStone(c2d, sx, sy, h, nConn, sConn, wConn, eConn, mode);
      return true;
    }

    // --- RUINE 2 : VIEILLE REMISE EFFONDRÉE (murets pierre propres + pan de toit ardoise net) ---
    const isRemnant = (r === ruin.roofRemnantY && c >= ruin.roofRemnantX0 && c <= ruin.roofRemnantX1);
    if (isRemnant) {
      drawWildsRuinStone(c2d, sx, sy, h, nConn, sConn, wConn, eConn, "full");
      const dc = Math.min(9, 7 + (c - ruin.roofRemnantX0));
      // Pan de toit ardoise net sans rectangle sombre par-dessus la transparence
      spr(c2d, `b1b.m_2_${dc}`, sx, sy - 18, TILE_PX, 28);
      spr(c2d, `b1b.m_1_${dc}`, sx, sy - 42, TILE_PX, 26);
      if (c === ruin.roofRemnantX0) {
        c2d.fillStyle = "#4d321d";
        c2d.fillRect(sx - 4, sy - 10, 6, 4);
        c2d.fillStyle = "#765132";
        c2d.fillRect(sx - 3, sy - 10, 5, 1.5);
      }
      return true;
    }

    // Épaules des brèches (Nord et Ouest) + affaissement discret au centre du mur Sud
    const isNorthShoulder = (r === ruin.y0 && c === ruin.x0 + 1);
    const isWestShoulders = (c === ruin.x0 && (r === ruin.y0 + 1 || r === ruin.y1 - 1));
    const isSouthDip = (r === ruin.y1 && c === ruin.x0 + 3);
    const mode = (isNorthShoulder || isWestShoulders || isSouthDip) ? "low" : "full";
    drawWildsRuinStone(c2d, sx, sy, h, nConn, sConn, wConn, eConn, mode);
    return true;
  }

  // ==========================================================================
  // VIEILLE DEMEURE EXTÉRIEURE (Z4) — 100 % RACCORDÉE EN PIXEL-ART FDR
  //   dr=0..2 : Toit ardoise-brun patiné (fdr_village cols 16..25, rows 28..30)
  //             + pignon sommet (row 27) + vraie cheminée inclinée (384,128)
  //   dr=3    : Haut de façade sous avant-toit (row 31) + fenêtres d'étage
  //   dr=4    : Façade principale (cols 0..9, row 22) + grandes fenêtres
  //   dr=5    : Soubassement pierre + encadrement (row 23) + double porte bois
  // ==========================================================================
  function drawManorWallTile(c2d, sx, sy, r, c, manor, t) {
    const dc = c - manor.x0;
    const dr = r - manor.y0;
    const h = tileHash(r, c, 1031);

    // 1. Toit + Pignon + Haut d'étage (dr = 0..3)
    if (dr >= 0 && dr <= 3) {
      spr(c2d, `b1b.m_${dr}_${dc}`, sx, sy, TILE_PX, TILE_PX);

      // Sommet du pignon central dépassant d'1 case au-dessus
      if (dr === 0 && dc === 4) spr(c2d, "b1b.manor_peak_l", sx, sy - TILE_PX, TILE_PX, TILE_PX);
      if (dr === 0 && dc === 5) spr(c2d, "b1b.manor_peak_r", sx, sy - TILE_PX, TILE_PX, TILE_PX);

      // Légère patine d'ancienneté sur le toit (sans salir les tuiles)
      if (dr <= 2) {
        c2d.fillStyle = "rgba(24, 24, 20, 0.14)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

        // Cheminée complète en pierre bien assise sur le faîtage droit du toit + fumée douce
        if (dr === 0 && dc === 7) {
          c2d.fillStyle = "rgba(18, 16, 14, 0.38)";
          c2d.fillRect(sx + 3, sy + 13, 26, 5);
          spr(c2d, "b1b.chimney_shaft", sx + 4, sy + 2, 24, 14);
          spr(c2d, "b1b.chimney_cap", sx + 4, sy - 16, 24, 22);
          c2d.save();
          for (let i = 0; i < 2; i++) {
            const puff = (t * 0.36 + i * 0.5) % 1;
            const px = sx + 16 + Math.sin(t * 1.2 + i * 2.1) * (3 + puff * 4);
            const py = sy - 18 - puff * 22;
            c2d.fillStyle = `rgba(226, 228, 222, ${(0.26 * (1 - puff)).toFixed(2)})`;
            c2d.beginPath();
            c2d.arc(px, py, 3.5 + puff * 5.5, 0, Math.PI * 2);
            c2d.fill();
          }
          c2d.restore();
        }

        // Petite fenêtre de lucarne centrée sur le pignon central (dessinée sur dc=5 pour ne pas être coupée par dc=5)
        if (dr === 2 && dc === 5) {
          spr(c2d, "b1b.win_small_l", sx - 12, sy + 6, 24, 24);
        }
      } else {
        // dr === 3 : étage sous avant-toit — légère patine chaude + fenêtres d'étage
        c2d.fillStyle = "rgba(56, 44, 30, 0.14)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
        if (dc === 1 || dc === 8) {
          spr(c2d, "b1b.win_dark", sx + 4, sy + 5, 24, 24);
        } else if (dc === 4 || dc === 5) {
          spr(c2d, "b1b.win_lit", sx + 4, sy + 5, 24, 24);
        }
      }
      return true;
    }

    // 2. Rez-de-chaussée haut (dr === 4) : vraie façade assortie row 22
    if (dr === 4) {
      spr(c2d, `b1b.mw_0_${dc}`, sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "rgba(54, 42, 30, 0.15)";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

      // Grandes fenêtres symétriques du rez-de-chaussée (allumée à gauche, sombre à droite)
      if (dc === 1) {
        spr(c2d, "b1b.win_lit", sx + 3, sy + 4, 26, 26);
      } else if (dc === 2 || dc === 7) {
        spr(c2d, "b1b.win_dark", sx + 3, sy + 4, 26, 26);
      } else if (dc === 8) {
        spr(c2d, "b1b.win_lit", sx + 3, sy + 4, 26, 26);
      }

      // Linteau bois & blason au-dessus de l'entrée centrale (dc=4..5)
      if (dc === 4 || dc === 5) {
        c2d.fillStyle = "#3f2a1b";
        c2d.fillRect(sx, sy + TILE_PX - 8, TILE_PX, 8);
        c2d.fillStyle = "#6c4a2e";
        c2d.fillRect(sx, sy + TILE_PX - 7, TILE_PX, 2);
      }
      // Appliques lanternes discrètes flanquant l'entrée (dc=3 et dc=6)
      if (dc === 3 || dc === 6) {
        const lx = dc === 3 ? sx + 18 : sx + 4;
        const flick = 0.5 + 0.5 * Math.sin(t * 5.4 + dc);
        c2d.fillStyle = "#2b1d14";
        c2d.fillRect(lx + 2, sy + 14, 6, 9);
        c2d.fillStyle = `rgba(255, 206, 118, ${(0.78 + 0.18 * flick).toFixed(2)})`;
        c2d.fillRect(lx + 3, sy + 16, 4, 5);
      }
      return true;
    }

    // 3. Soubassement pierre + bas de façade (dr === 5, hors portes dc=4..5) : row 23
    if (dr === 5) {
      spr(c2d, `b1b.mw_1_${dc}`, sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "rgba(44, 36, 28, 0.18)";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      // Touffes discrètes uniquement aux 2 angles extérieurs de la fondation
      if (dc === 0 || dc === 9) {
        drawNaturalTuft(c2d, sx + (dc === 0 ? 2 : 8), sy + 12, h, 0.72);
      }
      return true;
    }
    return false;
  }

  function drawManorDoorPassage(c2d, sx, sy, r, c, t, manor) {
    const isLeft = c === manor.doorX0;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
    const dc = c - manor.x0;

    // Fond de façade raccordé derrière le chambranle
    spr(c2d, `b1b.mw_1_${dc}`, sx, sy, TILE_PX, TILE_PX);

    c2d.save();
    // Vraie porte en bois FDR haute (16×32 -> 28×44), doublée gauche/droite
    const doorKey = isLeft ? "b1b.door_wood" : "b1b.door_ajar";
    const dx = isLeft ? sx + 4 : sx;
    spr(c2d, doorKey, dx, sy - 14, 28, 46);

    // Lueur chaleureuse filtrant entre les deux battants & sur le perron
    if (isLeft) {
      c2d.fillStyle = `rgba(255, 210, 128, ${(0.40 + 0.16 * pulse).toFixed(2)})`;
      c2d.fillRect(sx + TILE_PX - 2, sy - 2, 4, TILE_PX - 2);
      const grad = c2d.createRadialGradient(sx + TILE_PX, sy + 24, 3, sx + TILE_PX, sy + 24, 30);
      grad.addColorStop(0, `rgba(255, 200, 114, ${(0.28 + 0.10 * pulse).toFixed(2)})`);
      grad.addColorStop(1, "rgba(255, 200, 114, 0)");
      c2d.fillStyle = grad;
      c2d.beginPath();
      c2d.arc(sx + TILE_PX, sy + 24, 30, 0, Math.PI * 2);
      c2d.fill();
    }
    c2d.restore();
    return true;
  }

  function drawWildsCanopy(c2d, sx, sy, r, c) {
    const manor = getManorBox();
    if (!manor) return false;
    if (r === manor.y0 && c >= manor.x0 && c <= manor.x1) {
      const dc = c - manor.x0;
      if (dc === 4) spr(c2d, "b1b.manor_peak_l", sx, sy - TILE_PX, TILE_PX, TILE_PX);
      if (dc === 5) spr(c2d, "b1b.manor_peak_r", sx, sy - TILE_PX, TILE_PX, TILE_PX);
      if (dc === 7) {
        spr(c2d, "b1b.chimney_shaft", sx + 4, sy + 2, 24, 14);
        spr(c2d, "b1b.chimney_cap", sx + 4, sy - 16, 24, 22);
      }
      return true;
    }
    return false;
  }

  function hookWildsRenderer() {
    const base = WE.BIOME_RENDERERS.prairie_wilds;
    if (!base || base._buildingsHooked) return;

    const origEnsure = base.ensureLoaded;
    const origGround = base.drawGroundTile;
    const origDecal = base.drawGroundDecal;
    const origRelief = base.drawReliefTile;
    const origWall = base.drawWallTile;
    const origCanopy = base.drawWallCanopy;

    base.ensureLoaded = function (session) {
      ensureLoaded(session);
      if (origEnsure) origEnsure.call(this, session);
    };

    base.drawGroundTile = function (ctx, sx, sy, r, c, tile, nb, rc) {
      ensureLoaded(rc && rc.session);
      const ok = origGround ? origGround.call(this, ctx, sx, sy, r, c, tile, nb, rc) : false;
      if (ready("b1b.cflag_a") && ready("b1b.wood_old_a")) {
        drawWildsStructureGround(ctx, sx, sy, r, c, tile, rc && rc.session);
      }
      return ok;
    };

    base.drawGroundDecal = function (ctx, sx, sy, r, c, tile, rc) {
      ensureLoaded(rc && rc.session);
      if (ready("b1b.cflag_a") && ready("b1b.pebble_a") && ready("b1b.post") &&
          drawWildsStructureDecal(ctx, sx, sy, r, c, tile, rc && rc.session)) {
        return;
      }
      if (origDecal) origDecal.call(this, ctx, sx, sy, r, c, tile, rc);
    };

    base.drawReliefTile = function (ctx, sx, sy, r, c, tile, rc, extra) {
      ensureLoaded(rc && rc.session);
      const manor = getManorBox(rc && rc.session);
      if (tile === T_PASSAGE && manor && r === manor.doorY && (c === manor.doorX0 || c === manor.doorX1)) {
        if (ready("b1b.door_wood") && ready("b1b.mw_1_4")) {
          return drawManorDoorPassage(ctx, sx, sy, r, c, rc.t, manor);
        }
      }
      return origRelief ? origRelief.call(this, ctx, sx, sy, r, c, tile, rc, extra) : false;
    };

    base.drawWallTile = function (ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
      ensureLoaded();
      const manor = getManorBox();
      if (manor && inRect(r, c, manor) && ready("b1b.m_0_0") && ready("b1b.mw_0_0") && ready("b1b.win_dark")) {
        return drawManorWallTile(ctx, sx, sy, r, c, manor, t);
      }
      const ruin = findRuinAt(r, c);
      if (ruin && ready("b1b.cwall_face_m") && ready("b1b.ruin_arch_open") && ready("b1b.m_2_7")) {
        return drawRuinWallTile(ctx, sx, sy, r, c, ruin);
      }
      return origWall ? origWall.call(this, ctx, sx, sy, r, c, t, nW, sW, wW, eW) : false;
    };

    base.drawWallCanopy = function (ctx, sx, sy, r, c, t) {
      if (ready("b1b.manor_peak_l") && drawWildsCanopy(ctx, sx, sy, r, c)) {
        return true;
      }
      return origCanopy ? origCanopy.call(this, ctx, sx, sy, r, c, t) : true;
    };

    base._buildingsHooked = true;
  }

  // ==========================================================================
  // 2. ZONE 5 (SANCTUAIRE DE LA FORÊT — ZONE DU BOSS) :
  //    PORTIQUE ANCIEN + BRASEROS + VIEILLE FONTAINE + RUINES & COLONNADE
  // ==========================================================================
  function getSanctuary(session) {
    const s = session || _lastIsleSession;
    return (s && s.landmarks && s.landmarks.sanctuary) || null;
  }

  function findCoordInList(list, r, c) {
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      if (list[i].x === c && list[i].y === r) return list[i];
    }
    return null;
  }

  function drawIsleSanctuaryGround(c2d, sx, sy, r, c, tile, session) {
    const sc = getSanctuary(session);
    if (!sc) return false;
    const h = tileHash(r, c, 1409);

    // 1. Allée processionnelle dallée depuis le Portique jusqu'à l'Esplanade du Boss
    if (inRect(r, c, sc.avenue)) {
      const isCenter = c === 11 || c === 12;
      if (isCenter) {
        const fk = (h % 3 === 0) ? "b1b.cslab_b" : ((h & 1) ? "b1b.cflag_lt_a" : "b1b.cflag_lt_b");
        spr(c2d, fk, sx, sy, TILE_PX, TILE_PX);
        c2d.fillStyle = "rgba(44, 52, 34, 0.12)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
        // Fines bordures de dallage usé
        c2d.fillStyle = "rgba(56, 48, 36, 0.34)";
        if (c === 11) c2d.fillRect(sx, sy, 2, TILE_PX);
        if (c === 12) c2d.fillRect(sx + TILE_PX - 2, sy, 2, TILE_PX);
      } else if ((h % 3) !== 0) {
        c2d.save();
        c2d.globalAlpha = 0.55;
        spr(c2d, "b1b.cflag_a", sx + 3, sy + 3, TILE_PX - 6, TILE_PX - 6);
        c2d.restore();
      }
      return true;
    }

    // 2. Grande Esplanade dallée sacrée du Boss (x=9..15, y=6..12)
    if (inRect(r, c, sc.plaza)) {
      const isCorner = (r === sc.plaza.y0 || r === sc.plaza.y1) && (c === sc.plaza.x0 || c === sc.plaza.x1);
      const isEdge = (r === sc.plaza.y0 || r === sc.plaza.y1 || c === sc.plaza.x0 || c === sc.plaza.x1);
      if (isCorner && tile !== T_WALL) {
        c2d.save();
        c2d.globalAlpha = 0.56;
        spr(c2d, "b1b.cslab_a", sx + 4, sy + 4, TILE_PX - 8, TILE_PX - 8);
        c2d.restore();
        return true;
      }
      const distAltar = Math.hypot(c - 12, r - 9);
      const fk = distAltar < 2.2
        ? ((h & 1) ? "b1b.cflag_lt_a" : "b1b.cflag_lt_c")
        : ((h % 3 === 0) ? "b1b.cslab_a" : ((h & 1) ? "b1b.cflag_a" : "b1b.cflag_b"));
      c2d.save();
      c2d.globalAlpha = isEdge ? 0.82 : 0.96;
      spr(c2d, fk, sx, sy, TILE_PX, TILE_PX);
      c2d.restore();
      if (isEdge && (h % 3) === 0) drawNaturalTuft(c2d, sx + 4, sy + 6, h, 0.55);
      return true;
    }

    // 3. Terrasse dallée de la Vieille Fontaine Ouest (x=5..8, y=10..13)
    if (inRect(r, c, sc.fountain.plaza)) {
      const fp = sc.fountain.plaza;
      const isCorner = (r === fp.y0 || r === fp.y1) && (c === fp.x0 || c === fp.x1);
      if (isCorner) {
        c2d.save();
        c2d.globalAlpha = 0.48;
        spr(c2d, "b1b.cflag_b", sx + 5, sy + 5, TILE_PX - 10, TILE_PX - 10);
        c2d.restore();
        return true;
      }
      const fk = (h % 3 === 0) ? "b1b.cslab_b" : ((h & 1) ? "b1b.cflag_a" : "b1b.cflag_c");
      c2d.save();
      c2d.globalAlpha = 0.88;
      spr(c2d, fk, sx, sy, TILE_PX, TILE_PX);
      c2d.restore();
      if ((h % 3) === 1) drawNaturalTuft(c2d, sx + 3, sy + 7, h, 0.56);
      return true;
    }

    // 4. Sol usé de la Ruine Est (x=16..18, y=11..13)
    if (inRect(r, c, sc.eastRuin)) {
      c2d.save();
      c2d.globalAlpha = 0.84;
      spr(c2d, (h & 1) ? "b1b.cslab_a" : "b1b.cflag_b", sx, sy, TILE_PX, TILE_PX);
      c2d.restore();
      if ((h % 2) === 0) drawNaturalTuft(c2d, sx + 4, sy + 6, h, 0.58);
      return true;
    }

    return false;
  }

  function drawIsleSanctuaryDecal(c2d, sx, sy, r, c, tile, session) {
    const sc = getSanctuary(session);
    if (!sc) return false;
    const lm = session && session.landmarks;
    const h = tileHash(r, c, 1453);

    // Autel sacré du Boss : vrai sprite village.sanc_altar (propre, sans arche écrasée)
    if (lm && lm.bossAltar && r === lm.bossAltar.y && c === lm.bossAltar.x) {
      c2d.save();
      c2d.fillStyle = "rgba(22, 32, 20, 0.28)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 26, 28, 12, 0, 0, Math.PI * 2);
      c2d.fill();
      if (ready("village.sanc_altar")) {
        spr(c2d, "village.sanc_altar", sx - 20, sy - 26, 72, 72);
      } else {
        spr(c2d, "b1.altar_base", sx - 16, sy - 14, 64, 60);
      }
      c2d.restore();
      return true;
    }

    // Seuil gravé sous le Grand Portique (x=11..12, y=15)
    if (r === sc.portico.archY && (c === 11 || c === 12)) {
      c2d.fillStyle = "rgba(38, 34, 28, 0.24)";
      c2d.fillRect(sx, sy + 2, TILE_PX, 5);
      c2d.fillStyle = "rgba(228, 214, 184, 0.22)";
      c2d.fillRect(sx + 4, sy + 12, TILE_PX - 8, 2);
      c2d.fillRect(sx + 6, sy + 18, TILE_PX - 12, 2);
      return true;
    }

    // Petits cailloux & fleurs blanches autour de la fontaine et des ruines
    if (inRect(r, c, sc.fountain.plaza) || inRect(r, c, sc.eastRuin) || inRect(r, c, sc.plaza)) {
      if (tile !== T_WALL) {
        if ((h % 6) === 0) spr(c2d, (h & 1) ? "b1b.pebble_a" : "b1b.pebble_b", sx + 5, sy + 7, 18, 18);
        else if ((h % 11) === 3 && !inRect(r, c, sc.avenue)) {
          spr(c2d, (h & 2) ? "b1b.flower_w" : "b1b.flower_b", sx + 6, sy + 6, 18, 18);
        }
      }
      return true;
    }
    return false;
  }

  function drawIsleSanctuaryWall(c2d, sx, sy, r, c, t) {
    const sc = getSanctuary();
    if (!sc) return false;
    const h = tileHash(r, c, 1511);

    // 1. Piliers latéraux du Grand Portique d'Entrée (x=10,15 et x=13,15)
    const isPorticoL = r === sc.portico.leftPillar.y && c === sc.portico.leftPillar.x;
    const isPorticoR = r === sc.portico.rightPillar.y && c === sc.portico.rightPillar.x;
    if (isPorticoL || isPorticoR) {
      // Socle pierre + pilier de portique sculpté
      c2d.fillStyle = "rgba(18, 28, 18, 0.36)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 27, 15, 6, 0, 0, Math.PI * 2);
      c2d.fill();
      spr(c2d, isPorticoL ? "b1b.pillar_tall" : "b1b.pillar_tall_r", sx + 1, sy - 30, 30, 62);
      drawNaturalTuft(c2d, sx + (isPorticoL ? 0 : 10), sy + 14, h, 0.78);
      return true;
    }

    // 2. Braseros anciens animés encadrant le débouché du pont (x=10,16 et x=13,16)
    if (findCoordInList(sc.portico.braziers, r, c)) {
      c2d.fillStyle = "rgba(18, 28, 18, 0.36)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 26, 12, 5, 0, 0, Math.PI * 2);
      c2d.fill();
      const bKey = (Math.floor(t * 5.2 + c) & 1) ? "village.brazier_1" : "village.brazier_0";
      if (ready(bKey)) {
        spr(c2d, bKey, sx + 4, sy - 20, 24, 48);
      } else {
        spr(c2d, "b1b.pillar_br_a", sx + 4, sy - 4, 24, 28);
      }
      return true;
    }

    // 3. Vieille Fontaine Ancienne (socle solide x=6..7, y=12, dessinée en une passe sur x=6)
    if (r === sc.fountain.y && (c === sc.fountain.x0 || c === sc.fountain.x1)) {
      if (c === sc.fountain.x0) {
        c2d.save();
        // Ombre portée circulaire douce sous la vasque
        c2d.fillStyle = "rgba(16, 26, 20, 0.36)";
        c2d.beginPath();
        c2d.ellipse(sx + TILE_PX, sy + 25, 36, 13, 0, 0, Math.PI * 2);
        c2d.fill();

        if (ready("village.fountain")) {
          // Grande vieille fontaine centrée sur les 2 cases (x=6..7, y=12)
          spr(c2d, "village.fountain", sx - 6, sy - 58, 76, 92);
          // Patine ancienne très légère + reflets d'eau animés dans le bassin
          const pulse = 0.5 + 0.5 * Math.sin(t * 3.1);
          const sp1 = (t * 1.8) % 1;
          c2d.strokeStyle = `rgba(186, 242, 255, ${(0.34 + 0.22 * pulse).toFixed(2)})`;
          c2d.lineWidth = 1.4;
          c2d.beginPath();
          c2d.ellipse(sx + TILE_PX, sy - 2, 16 + sp1 * 6, 6 + sp1 * 2, 0, 0, Math.PI * 2);
          c2d.stroke();
          // Gouttelettes lumineuses retombant du jet central
          c2d.fillStyle = `rgba(224, 250, 255, ${(0.55 + 0.30 * pulse).toFixed(2)})`;
          const dropY = sy - 26 + ((t * 28) % 20);
          c2d.fillRect(Math.round(sx + TILE_PX - 4), Math.round(dropY), 2, 3);
          c2d.fillRect(Math.round(sx + TILE_PX + 3), Math.round(sy - 24 + ((t * 28 + 10) % 20)), 2, 3);
          // Quelques touffes d'herbe/mousse au pied de la vieille pierre
          drawNaturalTuft(c2d, sx - 2, sy + 14, 17, 0.80);
          drawNaturalTuft(c2d, sx + TILE_PX + 16, sy + 13, 29, 0.80);
        } else {
          drawWarmRuinStoneBlock(c2d, sx, sy, r, c, h, false, false, false, true, false);
        }
        c2d.restore();
      }
      return true;
    }

    // 4. Abside ruinée & arche moussue derrière l'Autel du Boss (y=5, x=10..14)
    if (r === sc.backApse.y && c >= sc.backApse.x0 && c <= sc.backApse.x1) {
      if (c >= sc.backApse.archX0 && c <= sc.backApse.archX1) {
        if (c === sc.backApse.archX0) {
          c2d.fillStyle = "rgba(18, 28, 18, 0.30)";
          c2d.fillRect(sx + 2, sy + 24, 24, 6);
          c2d.fillRect(sx + TILE_PX * 2 + 6, sy + 24, 24, 6);
          spr(c2d, "b1b.ruin_arch_open", sx, sy - 30, TILE_PX * 3, 64);
          drawNaturalTuft(c2d, sx + 2, sy + 14, h, 0.78);
          drawNaturalTuft(c2d, sx + TILE_PX * 2 + 10, sy + 14, h + 11, 0.78);
        }
        return true;
      }
      // Ailes de mur brisé encadrant l'abside (x=10 et x=14)
      const isLeft = c === sc.backApse.x0;
      drawWarmRuinStoneBlock(c2d, sx, sy, r, c, h, false, false, !isLeft, isLeft, false);
      spr(c2d, isLeft ? "b1b.pillar_br_a" : "b1b.pillar_br_b", sx + 4, sy - 18, 24, 24);
      return true;
    }

    // 5. Quatre colonnes sacrées encadrant l'esplanade du Boss
    const pil = findCoordInList(sc.pillars, r, c);
    if (pil) {
      c2d.fillStyle = "rgba(18, 28, 18, 0.34)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 27, 13, 5, 0, 0, Math.PI * 2);
      c2d.fill();
      if (pil.broken) {
        spr(c2d, (h & 1) ? "b1b.pillar_br_a" : "b1b.pillar_br_b", sx + 3, sy - 4, 26, 30);
      } else {
        spr(c2d, (c < 12) ? "b1b.pillar_tall" : "b1b.pillar_tall_r", sx + 2, sy - 26, 28, 58);
      }
      drawNaturalTuft(c2d, sx + 3, sy + 15, h, 0.74);
      return true;
    }

    // 6. Ruine Est (pan de mur en L + vraie colonne brisée moussue, espacée du pilier sacré)
    if (sc.eastRuin.brokenPillar && r === sc.eastRuin.brokenPillar.y && c === sc.eastRuin.brokenPillar.x) {
      c2d.fillStyle = "rgba(18, 28, 18, 0.34)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 27, 13, 5, 0, 0, Math.PI * 2);
      c2d.fill();
      spr(c2d, "b1b.pillar_br_a", sx + 3, sy - 4, 26, 30);
      drawNaturalTuft(c2d, sx + 4, sy + 15, h, 0.76);
      return true;
    }

    if (findCoordInList(sc.eastRuin.walls, r, c)) {
      const nC = Boolean(findCoordInList(sc.eastRuin.walls, r - 1, c));
      const sC = Boolean(findCoordInList(sc.eastRuin.walls, r + 1, c));
      const wC = Boolean(findCoordInList(sc.eastRuin.walls, r, c - 1));
      const eC = Boolean(findCoordInList(sc.eastRuin.walls, r, c + 1));
      const lowBroken = (r === 13 && c === 18);
      drawWarmRuinStoneBlock(c2d, sx, sy, r, c, h, nC, sC, wC, eC, lowBroken);
      return true;
    }

    return false;
  }

  function drawIsleAtmosphere(rc) {
    const { ctx, session, camX, camY, dv, t } = rc;
    const sc = getSanctuary(session);
    if (!ctx || !sc) return;
    const w = (dv && dv.w) || rc.viewW || 448;
    const h = (dv && dv.h) || rc.viewH || 352;

    ctx.save();

    // 1. Linteau sculpté du Grand Portique dessiné AU-DESSUS du joueur (passage dessous !)
    if (ready("village.arch_north")) {
      const ax = Math.round(10 * TILE_PX - camX) + 8;
      const ay = Math.round(sc.portico.archY * TILE_PX - camY) - 46;
      if (ax > -140 && ax < w + 40 && ay > -90 && ay < h + 40) {
        spr(ctx, "village.arch_north", ax, ay, 112, 68);
      }
    }

    // 2. Halos chaleureux des 2 braseros du portique + lueur douce de la vieille fontaine
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < sc.portico.braziers.length; i++) {
      const b = sc.portico.braziers[i];
      const bx = Math.round(b.x * TILE_PX - camX) + 16;
      const by = Math.round(b.y * TILE_PX - camY) - 2;
      if (bx < -80 || bx > w + 80 || by < -80 || by > h + 80) continue;
      const flick = 0.5 + 0.5 * Math.sin(t * 6.4 + i * 2.3);
      const rad = 46 + flick * 6;
      const gB = ctx.createRadialGradient(bx, by, 3, bx, by, rad);
      gB.addColorStop(0, `rgba(255, 206, 114, ${(0.34 + 0.08 * flick).toFixed(2)})`);
      gB.addColorStop(0.5, "rgba(251, 146, 60, 0.10)");
      gB.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = gB;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lueur aquatique subtile sur la vieille fontaine
    const fx = Math.round((sc.fountain.x0 + 1) * TILE_PX - camX);
    const fy = Math.round(sc.fountain.y * TILE_PX - camY) - 4;
    if (fx > -90 && fx < w + 90 && fy > -90 && fy < h + 90) {
      const fpulse = 0.5 + 0.5 * Math.sin(t * 2.4);
      const gF = ctx.createRadialGradient(fx, fy, 4, fx, fy, 52);
      gF.addColorStop(0, `rgba(125, 226, 252, ${(0.18 + 0.06 * fpulse).toFixed(2)})`);
      gF.addColorStop(1, "rgba(125, 226, 252, 0)");
      ctx.fillStyle = gF;
      ctx.beginPath();
      ctx.arc(fx, fy, 52, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rayons de soleil tamisés traversant la canopée sur l'esplanade sacrée
    const axCenter = Math.round(12.5 * TILE_PX - camX);
    const ayCenter = Math.round(8.2 * TILE_PX - camY);
    if (axCenter > -160 && axCenter < w + 160 && ayCenter > -160 && ayCenter < h + 160) {
      const beam = ctx.createLinearGradient(axCenter - 40, ayCenter - 95, axCenter + 45, ayCenter + 75);
      beam.addColorStop(0, "rgba(255, 246, 200, 0.11)");
      beam.addColorStop(0.6, "rgba(255, 242, 186, 0.05)");
      beam.addColorStop(1, "rgba(255, 242, 186, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(axCenter - 52, ayCenter - 95);
      ctx.lineTo(axCenter + 22, ayCenter - 95);
      ctx.lineTo(axCenter + 76, ayCenter + 75);
      ctx.lineTo(axCenter - 6, ayCenter + 75);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  function hookIsleRenderer() {
    const base = WE.BIOME_RENDERERS.prairie_isle;
    if (!base || base._sanctuaryHooked) return;

    const origEnsure = base.ensureLoaded;
    const origGround = base.drawGroundTile;
    const origDecal = base.drawGroundDecal;
    const origWall = base.drawWallTile;
    const origAtmo = base.drawAtmosphere;

    base.ensureLoaded = function (session) {
      ensureLoaded(session);
      if (origEnsure) origEnsure.call(this, session);
    };

    base.drawGroundTile = function (ctx, sx, sy, r, c, tile, nb, rc) {
      ensureLoaded(rc && rc.session);
      const ok = origGround ? origGround.call(this, ctx, sx, sy, r, c, tile, nb, rc) : false;
      if (ready("b1b.cflag_a") && ready("b1b.cslab_a")) {
        drawIsleSanctuaryGround(ctx, sx, sy, r, c, tile, rc && rc.session);
      }
      return ok;
    };

    base.drawGroundDecal = function (ctx, sx, sy, r, c, tile, rc) {
      ensureLoaded(rc && rc.session);
      if (ready("b1b.cflag_a") && ready("b1b.pebble_a") &&
          drawIsleSanctuaryDecal(ctx, sx, sy, r, c, tile, rc && rc.session)) {
        return;
      }
      if (origDecal) origDecal.call(this, ctx, sx, sy, r, c, tile, rc);
    };

    base.drawWallTile = function (ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
      ensureLoaded();
      if (ready("b1b.cwall_face_m") && ready("b1b.ruin_arch_open") &&
          drawIsleSanctuaryWall(ctx, sx, sy, r, c, t)) {
        return true;
      }
      return origWall ? origWall.call(this, ctx, sx, sy, r, c, t, nW, sW, wW, eW) : false;
    };

    base.drawAtmosphere = function (rc) {
      if (origAtmo) origAtmo.call(this, rc);
      drawIsleAtmosphere(rc);
    };

    base._sanctuaryHooked = true;
  }

  // ==========================================================================
  // 3. RENDERER COMPLET DE L'INTÉRIEUR Z6 : VIEILLE DEMEURE (prairie_manor)
  //    Refonte propre v47 : planches FDR interior.fdr.* (sols noble/pierre,
  //    murs lambrissés, cadres bois périmètre, tapis brodés 9-tranches,
  //    paillasson de sortie) + mobilier pixel-vérifié fdr_interior / fdr_castle.
  // ==========================================================================
  function drawRugTile(c2d, sx, sy, r, c, x0, y0, x1, y1, fdrPrefix, fallbackPrefix) {
    if (c < x0 || c > x1 || r < y0 || r > y1) return false;
    const hTag = (c === x0) ? "l" : (c === x1 ? "r" : "");
    const vTag = (r === y0) ? "t" : (r === y1 ? "b" : "");
    const suffix = (vTag || hTag) ? (vTag + hTag) : "c";
    const fdrKey = `${fdrPrefix}.${suffix}`;
    if (ready(fdrKey)) {
      spr(c2d, fdrKey, sx, sy, TILE_PX, TILE_PX);
    } else {
      spr(c2d, `${fallbackPrefix}_${suffix}`, sx, sy, TILE_PX, TILE_PX);
    }
    return true;
  }

  function drawManorInteriorFloor(c2d, sx, sy, r, c) {
    const variant = (((c * 7 + r * 13) & 3) === 0) ? 1 : 0;
    const isCellar = c >= 17 && r <= 16;
    const isVestibuleStone = (r >= 16 && c >= 10 && c <= 13);
    const isHearthApron = (r === 4 && c >= 10 && c <= 13);

    if (isCellar || isVestibuleStone || isHearthApron) {
      const sk = `interior.fdr.floor.stone.${variant}`;
      if (!spr(c2d, sk, sx, sy, TILE_PX, TILE_PX)) {
        spr(c2d, variant ? "b1b.istone_b" : "b1b.istone_a", sx, sy, TILE_PX, TILE_PX);
      }
      if (isHearthApron) {
        c2d.fillStyle = "rgba(42, 26, 18, 0.14)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      }
    } else {
      const wk = `interior.fdr.floor.noble.${variant}`;
      if (!spr(c2d, wk, sx, sy, TILE_PX, TILE_PX)) {
        spr(c2d, variant ? "b1b.wood_b" : "b1b.wood_a", sx, sy, TILE_PX, TILE_PX);
      }
    }

    // Tapis brodés 9-tranches bien centrés (Grand Hall bordeaux + Bibliothèque émeraude)
    drawRugTile(c2d, sx, sy, r, c, 10, 6, 13, 14, "interior.fdr.carpet.red", "b1b.rug_r");
    drawRugTile(c2d, sx, sy, r, c, 4, 6, 5, 13, "interior.fdr.carpet.green", "b1b.rug_g");

    // Ombre douce de contact au pied des murs orientés Sud
    if (r === 4 || (r === 17 && (c <= 8 || c >= 15))) {
      c2d.fillStyle = "rgba(12, 10, 14, 0.22)";
      c2d.fillRect(sx, sy, TILE_PX, 5);
    }
  }

  function drawManorInteriorDecal(c2d, sx, sy, r, c, tile) {
    if (tile === T_WALL) return;
    // Plantes en pot symétriques dans les coins du Grand Hall & Vestibule
    if ((r === 4 && (c === 8 || c === 15)) || (r === 19 && (c === 9 || c === 14))) {
      c2d.fillStyle = "rgba(10, 8, 10, 0.24)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 26, 10, 4, 0, 0, Math.PI * 2);
      c2d.fill();
      spr(c2d, "b1b.plant_pot", sx + 4, sy + 2, 24, 24);
      return;
    }
    // Lampadaires chaleureux encadrant le tapis du Grand Hall
    if (r === 15 && (c === 9 || c === 14)) {
      c2d.fillStyle = "rgba(10, 8, 10, 0.22)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 27, 8, 3.5, 0, 0, Math.PI * 2);
      c2d.fill();
      spr(c2d, "b1b.lamp_stand", sx + 6, sy - 10, 20, 40);
      return;
    }
    // Tabouret en chêne devant la table d'étude de la Bibliothèque (zéro lit)
    if (r === 11 && c === 4) {
      drawWoodStool(c2d, sx, sy);
      return;
    }
    // Détails discrets du Cellier (vrai tonneau en bois + caisse, zéro panneau)
    if (r === 15 && c === 20) drawWoodBarrel(c2d, sx + 7, sy + 5, 18, 20);
    if (r === 4 && c === 17) spr(c2d, "b1b.crate", sx + 4, sy + 4, 20, 20);
  }

  function drawManorInteriorExit(c2d, sx, sy, r, c, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
    const isLeft = c === 11;
    const matKey = isLeft ? "interior.fdr.exit_mat.l" : "interior.fdr.exit_mat.r";
    c2d.save();
    if (!spr(c2d, matKey, sx, sy + 4, TILE_PX, TILE_PX - 6)) {
      c2d.fillStyle = "#8a4236";
      c2d.fillRect(sx + (isLeft ? 4 : 0), sy + 8, TILE_PX - 4, TILE_PX - 12);
    }
    // Doux halo de lumière extérieure filtrant par le seuil Sud
    const grad = c2d.createLinearGradient(sx, sy + TILE_PX, sx, sy);
    grad.addColorStop(0, `rgba(255, 242, 200, ${(0.34 + 0.12 * pulse).toFixed(2)})`);
    grad.addColorStop(1, "rgba(255, 242, 200, 0)");
    c2d.fillStyle = grad;
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    c2d.restore();
    return true;
  }

  function drawManorFireplace(c2d, sx, sy, t) {
    const flick = 0.5 + 0.5 * Math.sin(t * 7.8);
    const flick2 = 0.5 + 0.5 * Math.sin(t * 11.3 + 1.4);
    const W = TILE_PX * 2;
    c2d.save();
    c2d.fillStyle = "rgba(14, 10, 8, 0.34)";
    c2d.fillRect(sx + 2, sy + TILE_PX - 2, W - 4, 6);
    // Hotte en pierre taillée chaude (monte sur r=2)
    c2d.fillStyle = "#2b2420";
    c2d.fillRect(sx + 6, sy - 32, W - 12, 20);
    c2d.fillStyle = "#8a7a68";
    c2d.fillRect(sx + 8, sy - 30, W - 16, 17);
    c2d.fillStyle = "#a3927d";
    c2d.fillRect(sx + 9, sy - 29, 20, 6);
    c2d.fillRect(sx + 32, sy - 29, 22, 6);
    c2d.fillRect(sx + 15, sy - 21, 22, 6);
    c2d.fillStyle = "#6c5d4e";
    c2d.fillRect(sx + 8, sy - 22, W - 16, 1);
    c2d.fillRect(sx + 30, sy - 30, 1, 8);
    c2d.fillRect(sx + 14, sy - 21, 1, 7);
    c2d.fillRect(sx + 38, sy - 21, 1, 7);
    // Corps de cheminée en pierre de taille (jambages + linteau)
    c2d.fillStyle = "#26201c";
    c2d.fillRect(sx + 2, sy - 11, W - 4, 42);
    c2d.fillStyle = "#948472";
    c2d.fillRect(sx + 4, sy - 9, W - 8, 38);
    const jambBlocks = [
      [5, -8, 10, 8, "#aba08d"], [5, 2, 10, 9, "#877765"], [5, 13, 10, 8, "#a69784"], [5, 22, 10, 6, "#7b6c5b"],
      [49, -8, 10, 8, "#a69784"], [49, 2, 10, 9, "#8c7c6a"], [49, 13, 10, 8, "#aba08d"], [49, 22, 10, 6, "#7b6c5b"],
      [16, -8, 15, 7, "#a69784"], [33, -8, 15, 7, "#9c8d7a"]
    ];
    for (let i = 0; i < jambBlocks.length; i++) {
      const b = jambBlocks[i];
      c2d.fillStyle = b[4];
      c2d.fillRect(sx + b[0], sy + b[1], b[2], b[3]);
    }
    // Dalle d'âtre en pierre sombre
    c2d.fillStyle = "#3a322d";
    c2d.fillRect(sx + 1, sy + 27, W - 2, 5);
    c2d.fillStyle = "#6e6258";
    c2d.fillRect(sx + 3, sy + 28, W - 6, 2);
    // Manteau en chêne sculpté + deux bougeoirs en laiton
    c2d.fillStyle = "#2a170c";
    c2d.fillRect(sx - 1, sy - 16, W + 2, 8);
    c2d.fillStyle = "#6e4120";
    c2d.fillRect(sx + 1, sy - 15, W - 2, 6);
    c2d.fillStyle = "#9c6234";
    c2d.fillRect(sx + 2, sy - 15, W - 4, 2);
    for (let ci = 0; ci < 2; ci++) {
      const cx = sx + (ci === 0 ? 10 : W - 14);
      c2d.fillStyle = "#b45309";
      c2d.fillRect(cx, sy - 18, 4, 3);
      c2d.fillStyle = "#f5f0e1";
      c2d.fillRect(cx + 1, sy - 23, 2, 5);
      c2d.fillStyle = flick2 > 0.45 ? "#fde047" : "#fb923c";
      c2d.fillRect(cx + 1, sy - 25, 2, 2);
    }
    // Foyer voûté sombre + bûches + braises + flammes organiques animées
    c2d.fillStyle = "#140e0c";
    c2d.fillRect(sx + 16, sy + 1, 32, 26);
    c2d.fillRect(sx + 19, sy - 2, 26, 4);
    c2d.fillStyle = "#261812";
    c2d.fillRect(sx + 18, sy + 2, 28, 22);
    const gGlow = c2d.createRadialGradient(sx + 32, sy + 18, 2, sx + 32, sy + 18, 17);
    gGlow.addColorStop(0, `rgba(251, 146, 60, ${(0.55 + 0.18 * flick).toFixed(2)})`);
    gGlow.addColorStop(1, "rgba(194, 65, 12, 0)");
    c2d.fillStyle = gGlow;
    c2d.fillRect(sx + 17, sy + 1, 30, 25);
    c2d.fillStyle = "#4a2713";
    c2d.fillRect(sx + 20, sy + 21, 24, 4);
    c2d.fillStyle = "#69381c";
    c2d.fillRect(sx + 22, sy + 19, 18, 3);
    c2d.fillStyle = "#dc2626";
    c2d.fillRect(sx + 22, sy + 23, 20, 2);
    const fh1 = Math.round(flick * 3);
    const fh2 = Math.round(flick2 * 2);
    c2d.fillStyle = "#ea580c";
    c2d.beginPath();
    c2d.moveTo(sx + 22, sy + 22);
    c2d.quadraticCurveTo(sx + 26, sy + 8 - fh1, sx + 32, sy + 6 - fh2);
    c2d.quadraticCurveTo(sx + 39, sy + 9 - fh2, sx + 42, sy + 22);
    c2d.closePath();
    c2d.fill();
    c2d.fillStyle = "#f59e0b";
    c2d.beginPath();
    c2d.moveTo(sx + 25, sy + 22);
    c2d.quadraticCurveTo(sx + 29, sy + 11 - fh2, sx + 32, sy + 10 - fh1);
    c2d.quadraticCurveTo(sx + 36, sy + 12 - fh1, sx + 39, sy + 22);
    c2d.closePath();
    c2d.fill();
    c2d.fillStyle = "#fef08a";
    c2d.beginPath();
    c2d.moveTo(sx + 28, sy + 21);
    c2d.quadraticCurveTo(sx + 32, sy + 14 - fh2, sx + 36, sy + 21);
    c2d.closePath();
    c2d.fill();
    const spY = sy + 12 - Math.round(((t * 14) % 10));
    c2d.fillStyle = "#fef9c3";
    c2d.fillRect(sx + 30 + Math.round(Math.sin(t * 5) * 4), spY, 2, 2);
    c2d.restore();
  }

  function drawManorInteriorWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW) {
    // 1. Grande table d'étude en chêne 2 cases dans la Bibliothèque (x=4..5, y=10)
    if (r === 10 && (c === 4 || c === 5)) {
      if (c === 5) drawStudyTable(c2d, sx - TILE_PX, sy);
      return true;
    }

    // 2. Réserve du Cellier Est (x=19, y=10..11) — caisse + vrai tonneau bois
    if (c === 19 && (r === 10 || r === 11)) {
      if (r === 10) {
        c2d.fillStyle = "rgba(10, 8, 10, 0.26)";
        c2d.beginPath();
        c2d.ellipse(sx + 16, sy + 27, 12, 4.5, 0, 0, Math.PI * 2);
        c2d.fill();
        spr(c2d, "b1b.crate", sx + 3, sy - 1, 26, 28);
      } else {
        drawWoodBarrel(c2d, sx + 5, sy + 1, 22, 26);
      }
      return true;
    }

    // 3. Vide extérieur sombre au-delà des murs de la maison (style village_interiors_render)
    if (r < 2 || r > 21 || c < 2 || c > 21 || (r === 21 && (c <= 7 || c >= 16))) {
      c2d.fillStyle = "#0b1120";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    // 4. Bordure inférieure du Vestibule (r === 21, c=8..15) + jambages de sortie
    if (r === 21) {
      if (c === 8) spr(c2d, "interior.fdr.frame.wood.bl", sx, sy, TILE_PX, TILE_PX);
      else if (c === 15) spr(c2d, "interior.fdr.frame.wood.br", sx, sy, TILE_PX, TILE_PX);
      else if (c === 10) spr(c2d, "interior.fdr.frame.wood.door_l", sx, sy, TILE_PX, TILE_PX);
      else if (c === 13) spr(c2d, "interior.fdr.frame.wood.door_r", sx, sy, TILE_PX, TILE_PX);
      else spr(c2d, "interior.fdr.frame.wood.b", sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    // 5. Bordures latérales Ouest/Est du bâtiment (c === 2 et c === 21)
    if (c === 2) {
      const k = (r === 2) ? "interior.fdr.frame.wood.tl"
        : (r === 20 ? "interior.fdr.frame.wood.bl" : "interior.fdr.frame.wood.l");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      return true;
    }
    if (c === 21) {
      const k = (r === 2) ? "interior.fdr.frame.wood.tr"
        : (r === 20 ? "interior.fdr.frame.wood.br" : "interior.fdr.frame.wood.r");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    // 6. Cloisons & murs orientés Sud (!sW) — vrai lambris FDR noble + mobilier mural
    if (!sW) {
      const hPos = wW && eW ? "m" : (!wW ? "l" : "r");
      if (!spr(c2d, `interior.fdr.wall.noble.bot.${hPos}`, sx, sy, TILE_PX, TILE_PX)) {
        spr(c2d, "b1b.iwall_bot_m", sx, sy, TILE_PX, TILE_PX);
      }

      // Mur Nord principal (r === 3) : meubles 2 cases tracés sur la colonne DROITE (sx - TILE_PX) pour éviter tout écrasement
      if (r === 3) {
        if (c === 4 || c === 6) {
          spr(c2d, "b1b.bookshelf_full", sx - TILE_PX, sy - 16, TILE_PX * 2, 48);
          return true;
        }
        if (c === 8 || c === 15) {
          spr(c2d, "b1b.win_lit", sx + 4, sy - 10, 24, 24);
          return true;
        }
        if (c === 9 || c === 14) {
          spr(c2d, c === 9 ? "b1b.painting_a" : "b1b.painting_b", sx + 5, sy - 10, 22, 22);
          return true;
        }
        if (c === 12) {
          drawManorFireplace(c2d, sx - TILE_PX, sy, t);
          return true;
        }
        if (c === 19) {
          spr(c2d, "b1b.sideboard", sx - TILE_PX, sy - 4, TILE_PX * 2, 36);
          return true;
        }
      }
      // Cloison horizontale haute des alcôves (r === 16) : moulure bois en sommet
      if (r === 16) {
        spr(c2d, "interior.fdr.frame.wood.t", sx, sy - 2, TILE_PX, 10);
      }
      return true;
    }

    // 7. Rangée haute du mur Nord (r === 2, c=3..20) : haut de lambris noble + corniche bois
    if (r === 2) {
      const hPos = (c === 3) ? "l" : ((c === 20) ? "r" : "m");
      if (!spr(c2d, `interior.fdr.wall.noble.top.${hPos}`, sx, sy, TILE_PX, TILE_PX)) {
        spr(c2d, "b1b.iwall_top_m", sx, sy, TILE_PX, TILE_PX);
      }
      spr(c2d, "interior.fdr.frame.wood.t", sx, sy - 4, TILE_PX, 12);
      return true;
    }

    // 8. Bordure Sud des alcôves latérales (r === 20, c=3..8 et c=15..20)
    if (r === 20 && (c <= 8 || c >= 15)) {
      spr(c2d, "interior.fdr.frame.wood.b", sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    // 9. Cloisons verticales internes (c === 7 et c === 16) — cadre bois FDR propre
    spr(c2d, (!eW) ? "interior.fdr.frame.wood.l" : "interior.fdr.frame.wood.r", sx, sy, TILE_PX, TILE_PX);
    return true;
  }

  function drawManorAtmosphere(rc) {
    const { ctx, camX, camY, dv, t } = rc;
    if (!ctx || !dv) return;

    const flick = 0.5 + 0.5 * Math.sin(t * 6.8);
    ctx.save();
    // Légère ambiance feutrée (assez claire pour laisser briller le mobilier et le parquet)
    ctx.fillStyle = "rgba(16, 12, 18, 0.13)";
    ctx.fillRect(0, 0, dv.w, dv.h);

    ctx.globalCompositeOperation = "lighter";
    const fx = 12 * TILE_PX - camX;
    const fy = 3.8 * TILE_PX - camY;
    const rFire = 148 + flick * 16;
    const gFire = ctx.createRadialGradient(fx, fy, 8, fx, fy, rFire);
    gFire.addColorStop(0, `rgba(255, 176, 86, ${(0.24 + 0.05 * flick).toFixed(2)})`);
    gFire.addColorStop(0.5, "rgba(234, 118, 48, 0.08)");
    gFire.addColorStop(1, "rgba(234, 118, 48, 0)");
    ctx.fillStyle = gFire;
    ctx.beginPath();
    ctx.arc(fx, fy, rFire, 0, Math.PI * 2);
    ctx.fill();

    const winCols = [8.5, 15.5];
    for (let i = 0; i < winCols.length; i++) {
      const wx = winCols[i] * TILE_PX - camX;
      const wy = 3.2 * TILE_PX - camY;
      const gWin = ctx.createLinearGradient(wx, wy, wx + 24, wy + 125);
      gWin.addColorStop(0, "rgba(255, 246, 220, 0.13)");
      gWin.addColorStop(1, "rgba(255, 246, 220, 0)");
      ctx.fillStyle = gWin;
      ctx.beginPath();
      ctx.moveTo(wx - 10, wy);
      ctx.lineTo(wx + 10, wy);
      ctx.lineTo(wx + 38, wy + 125);
      ctx.lineTo(wx + 4, wy + 125);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = "rgba(255, 244, 210, 0.28)";
    for (let i = 0; i < 10; i++) {
      const px = ((i * 173 + t * (5 + (i % 4))) % (dv.w + 40)) - 20;
      const py = ((i * 97 + Math.sin(t * 0.7 + i) * 14) % dv.h + dv.h) % dv.h;
      ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
    }
    ctx.restore();
  }

  WE.BIOME_RENDERERS.prairie_manor = {
    id: "prairie_manor",
    ensureLoaded,
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
      ensureLoaded(rc && rc.session);
      if (!ready("interior.fdr.floor.noble.0") && !ready("b1b.wood_a")) return false;
      drawManorInteriorFloor(ctx, sx, sy, r, c);
      return true;
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile) {
      if (!ready("b1b.plant_pot") && !ready("b1b.crate")) return;
      drawManorInteriorDecal(ctx, sx, sy, r, c, tile);
    },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc) {
      if (!ready("interior.fdr.exit_mat.l") && !ready("b1b.wood_a")) return false;
      if (tile === T_PASSAGE) return drawManorInteriorExit(ctx, sx, sy, r, c, rc.t);
      return false;
    },
    drawTallGrassForeground() {
      return true;
    },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
      ensureLoaded();
      if (!ready("interior.fdr.wall.noble.bot.m") && !ready("b1b.iwall_bot_m")) return false;
      return drawManorInteriorWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW);
    },
    drawWallCanopy() {
      return true;
    },
    drawAtmosphere(rc) {
      if (!ready("interior.fdr.floor.noble.0") && !ready("b1b.wood_a")) return;
      drawManorAtmosphere(rc);
    }
  };

  registerSprites();
  hookWildsRenderer();
  hookIsleRenderer();
})();
