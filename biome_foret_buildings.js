/* ============================================================================
   BIOME 2 FORÊT — BÂTIMENTS, RUINES SYLVESTRES, SANCTUAIRE & CABANE (V8.0-v75p)
   Refonte visuelle 100 % tuiles FDR/FD (même niveau que biome_prairie_buildings.js) :
     - Z1 (foret_canopee) : Cabane de l'Herboriste 8×6 (toit terre cuite + pignon
       fdr_village Set 1, façade bois/crépi + soubassement pierre, cheminée pierre
       + fumée douce, fenêtres lumineuses, double porte bois & porche bois/caisses).
     - Z6 (foret_cabane, 22×22) : Intérieur 100 % interior.fdr.* (parquet, lambris
       sage, cadre bois + jambages porte, tapis vert 9-tranches, paillasson sortie)
       + mobilier fdr_interior.png vérifié PIL (foyer pierre, chaudron alchimique,
       table d'alchimie, bureau botanique, étagères d'herbes, plantes, lampadaires).
     - Z3 (foret_marais_clair) : Ruine du Cadran (NE) & Tour Effondrée (SO) en
       dalles/murs pierre fdr_castle + arches/colonnes/gravats moussus fdr_grasslands
       + socles runiques fdr_dungeon.
     - Z5 (foret_sanctuaire) : Esplanade dallée fdr_castle, Autel village.sanc_altar,
       4 piliers moussus fdr_grasslands & 2 braseros animés fdr_dungeon.
   Zéro modif moteur/Village/Prairie/biome_foret.js/biome_foret_render.js.
   ============================================================================ */
(() => {
  "use strict";

  const WE = window._WE = window._WE || {};
  const S = 32;
  const TAU = Math.PI * 2;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 1;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 6;

  // Planches FDR requises par ce module (chargées à la volée via TileAtlas.loadFdrSheet)
  const SHEET_IDS = [
    "fdr_village",
    "fdr_castle",
    "fdr_dungeon",
    "fdr_interior",
    "fdr_grasslands"
  ];

  // Mappage 8 colonnes sans couture sur la maison 10 colonnes fdr_village Set 1 (cols 16..25)
  const CABIN_COLS = [0, 1, 3, 4, 5, 6, 8, 9];

  // Définitions de sprites 100 % vérifiées PIL (sx, sy, sw, sh)
  const SPRITE_DEFS = {
    fdr_village: {
      // Sommet du pignon central Set 1 (cols 20..21, row 9)
      "f2b.cabin_peak_l":   [320, 144, 16, 16],
      "f2b.cabin_peak_r":   [336, 144, 16, 16],
      // Cheminée pierre centrée
      "f2b.chimney_cap":    [392, 128, 16, 16],
      "f2b.chimney_shaft":  [392, 134, 16, 10],
      // Fenêtres FDR (allumées / sombres / lucarne)
      "f2b.win_dark":       [448, 64, 16, 16],
      "f2b.win_lit":        [464, 64, 16, 16],
      "f2b.win_small_l":    [464, 80, 16, 16],
      // Double porte bois cintrée (16×32)
      "f2b.door_wood":      [32, 160, 16, 32],
      "f2b.door_ajar":      [32, 192, 16, 32],
      // Accessoires porche & extérieur
      "f2b.crate":          [80, 64, 16, 16],
      "f2b.stone_low_l":    [0, 16, 16, 16],
      "f2b.stone_low_m":    [16, 16, 16, 16],
      "f2b.stone_low_r":    [32, 16, 16, 16],
      "f2b.lantern_post":   [64, 160, 16, 16]
    },
    fdr_castle: {
      // Dallages pierre ancienne & claire (ruines Z3, esplanade Z5, seuil porche Z1)
      "f2b.cflag_a":        [16, 0, 16, 16],
      "f2b.cflag_b":        [32, 0, 16, 16],
      "f2b.cflag_c":        [48, 0, 16, 16],
      "f2b.cflag_d":        [64, 0, 16, 16],
      "f2b.cflag_lt_a":     [112, 0, 16, 16],
      "f2b.cflag_lt_b":     [128, 0, 16, 16],
      "f2b.cflag_lt_c":     [144, 0, 16, 16],
      "f2b.cslab_a":        [160, 176, 16, 16],
      "f2b.cslab_b":        [176, 176, 16, 16],
      "f2b.cslab_c":        [192, 176, 16, 16],
      "f2b.cslab_dk_a":     [160, 192, 16, 16],
      "f2b.cslab_dk_b":     [176, 192, 16, 16],
      // Maçonnerie autotilée pour murets des ruines sylvestres
      "f2b.cwall_cap_l":    [0, 16, 16, 16],
      "f2b.cwall_cap_m":    [16, 16, 16, 16],
      "f2b.cwall_cap_r":    [32, 16, 16, 16],
      "f2b.cwall_top_l":    [0, 112, 16, 16],
      "f2b.cwall_top_m":    [16, 112, 16, 16],
      "f2b.cwall_top_r":    [32, 112, 16, 16],
      "f2b.cwall_mid_l":    [0, 128, 16, 16],
      "f2b.cwall_mid_m":    [16, 128, 16, 16],
      "f2b.cwall_mid_r":    [32, 128, 16, 16],
      "f2b.cwall_face_l":   [0, 64, 16, 16],
      "f2b.cwall_face_m":   [16, 64, 16, 16],
      "f2b.cwall_face_r":   [32, 64, 16, 16],
      "f2b.cwall_base_l":   [0, 80, 16, 16],
      "f2b.cwall_base_m":   [16, 80, 16, 16],
      "f2b.cwall_base_r":   [32, 80, 16, 16]
    },
    fdr_dungeon: {
      // Dalles sombres (Tour Effondrée Z3), braseros animés (Z5) & piédestal émeraude
      "f2b.flag_dark_a":    [176, 0, 16, 16],
      "f2b.flag_dark_b":    [192, 0, 16, 16],
      "f2b.brazier_0":      [256, 320, 16, 32],
      "f2b.brazier_1":      [272, 320, 16, 32],
      "f2b.brazier_2":      [288, 320, 16, 32],
      "f2b.brazier_3":      [304, 320, 16, 32],
      "f2b.pedestal_green": [304, 256, 16, 32],
      "f2b.rune_slab":      [496, 288, 16, 16],
      "f2b.orb_green":      [304, 256, 16, 16],
      "f2b.d_rubble_a":     [320, 256, 16, 16],
      "f2b.d_rubble_b":     [336, 256, 16, 16]
    },
    fdr_grasslands: {
      // Ruines moussues, colonnes, gravats & touffes végétales
      "f2b.ruin_arch_open": [464, 288, 48, 32],
      "f2b.ruin_arch_full": [400, 288, 48, 32],
      "f2b.ruin_lintel":    [384, 256, 48, 16],
      "f2b.pillar_tall":    [400, 320, 16, 32],
      "f2b.pillar_tall_r":  [496, 320, 16, 32],
      "f2b.pillar_br_a":    [416, 336, 16, 16],
      "f2b.pillar_br_b":    [480, 336, 16, 16],
      "f2b.rubble_moss_a":  [432, 336, 16, 16],
      "f2b.rubble_moss_b":  [464, 336, 16, 16],
      "f2b.pebble_a":       [0, 80, 16, 16],
      "f2b.pebble_b":       [48, 80, 16, 16],
      "f2b.tuft_a":         [0, 16, 16, 16],
      "f2b.tuft_b":         [16, 16, 16, 16],
      "f2b.tuft_c":         [32, 16, 16, 16],
      "f2b.flower_w":       [64, 32, 16, 16],
      "f2b.flower_b":       [112, 32, 16, 16]
    },
    fdr_interior: {
      // Planches bois (porche Z1 & secours parquet Z6), pierre sol, tapis vert secours
      "f2b.wood_a":         [16, 0, 16, 16],
      "f2b.wood_b":         [32, 0, 16, 16],
      "f2b.wood_old_a":     [80, 0, 16, 16],
      "f2b.wood_old_b":     [96, 0, 16, 16],
      "f2b.istone_a":       [192, 0, 16, 16],
      "f2b.istone_b":       [208, 0, 16, 16],
      "f2b.rug_g_tl":       [384, 0, 16, 16],
      "f2b.rug_g_t":        [400, 0, 16, 16],
      "f2b.rug_g_tr":       [416, 0, 16, 16],
      "f2b.rug_g_l":        [384, 16, 16, 16],
      "f2b.rug_g_c":        [400, 16, 16, 16],
      "f2b.rug_g_r":        [416, 16, 16, 16],
      "f2b.rug_g_bl":       [384, 48, 16, 16],
      "f2b.rug_g_b":        [400, 48, 16, 16],
      "f2b.rug_g_br":       [416, 48, 16, 16],
      // Mobilier authentique de l'Herboriste (Z6) vérifié PIL
      "f2b.fireplace_stone":[416, 448, 32, 32],
      "f2b.fireplace_brick":[384, 448, 32, 32],
      "f2b.alchemy_table":  [400, 320, 32, 32],
      "f2b.sideboard":      [416, 288, 32, 16],
      "f2b.bookshelf_full": [32, 320, 32, 24],
      "f2b.shelf_herb_a":   [320, 304, 16, 16],
      "f2b.shelf_herb_b":   [336, 304, 16, 16],
      "f2b.shelf_herb_c":   [384, 304, 16, 16],
      "f2b.shelf_herb_d":   [416, 304, 16, 16],
      "f2b.plant_pot_a":    [256, 304, 16, 16],
      "f2b.plant_pot_b":    [272, 304, 16, 16],
      "f2b.plant_tall":     [256, 320, 16, 32],
      "f2b.painting_a":     [592, 136, 16, 16],
      "f2b.painting_b":     [608, 136, 16, 16],
      "f2b.lamp_stand":     [272, 448, 16, 32]
    }
  };

  // Enregistrement dynamique des tuiles toit (Set 1, rows 10..13) & façade (rows 22..23) pour la Cabane 8×6
  for (let dc = 0; dc < CABIN_COLS.length; dc++) {
    const sc = CABIN_COLS[dc];
    for (let dr = 0; dr < 4; dr++) {
      SPRITE_DEFS.fdr_village[`f2b.cab_${dr}_${dc}`] = [(16 + sc) * 16, (10 + dr) * 16, 16, 16];
    }
    SPRITE_DEFS.fdr_village[`f2b.cw_0_${dc}`] = [sc * 16, 22 * 16, 16, 16];
    SPRITE_DEFS.fdr_village[`f2b.cw_1_${dc}`] = [sc * 16, 23 * 16, 16, 16];
  }

  let _registered = false;
  let _loadTriggered = false;
  let _bossAlive = true;

  function getAtlas() {
    return (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas || null;
  }

  function registerSprites() {
    if (_registered) return true;
    const atlas = getAtlas();
    if (!atlas || typeof atlas.defineTile !== "function") return false;
    for (const sid in SPRITE_DEFS) {
      const defs = SPRITE_DEFS[sid];
      for (const key in defs) {
        const d = defs[key];
        atlas.defineTile(key, sid, d[0], d[1], d[2], d[3]);
      }
    }
    _registered = true;
    return true;
  }

  function ensureLoaded() {
    registerSprites();
    if (_loadTriggered) return;
    const ta = window.TileAtlas;
    if (!ta) return;
    _loadTriggered = true;
    if (typeof ta.loadFdrSheet === "function") {
      for (let i = 0; i < SHEET_IDS.length; i++) ta.loadFdrSheet(SHEET_IDS[i]);
    }
    if (typeof ta.loadSheet === "function") {
      ta.loadSheet("village");
      ta.loadSheet("interior");
    } else if (typeof ta.ensureLoaded === "function") {
      ta.ensureLoaded("village");
      ta.ensureLoaded("interior");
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
    const ok = Boolean(atlas.drawTile(c2d, key, Math.round(dx), Math.round(dy), Math.round(dw || S), Math.round(dh || S)));
    c2d.imageSmoothingEnabled = prev;
    return ok;
  }

  const lmOf = (s) => (s && s.landmarks) || null;
  const inB = (r, c, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const at = (p, r, c) => Boolean(p && p.x === c && p.y === r);
  const hash = (r, c, salt) => (((r * 73856093) ^ (c * 19349663) ^ ((salt || 13) * 83492791)) >>> 0);

  function isWallInGrid(session, r, c) {
    const grid = session && session.grid;
    if (!grid || r < 0 || r >= grid.length) return false;
    const row = grid[r];
    if (!row || c < 0 || c >= row.length) return false;
    return row[c] === T_WALL;
  }

  function drawGlow(c2d, x, y, rad, rgb, alpha) {
    const gr = c2d.createRadialGradient(x, y, 2, x, y, rad);
    gr.addColorStop(0, `rgba(${rgb},${alpha.toFixed(3)})`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    c2d.fillStyle = gr;
    c2d.beginPath();
    c2d.arc(x, y, rad, 0, TAU);
    c2d.fill();
  }

  function drawShadow(c2d, x, y, rx, ry, alpha) {
    c2d.fillStyle = `rgba(10, 18, 12, ${(alpha || 0.28).toFixed(2)})`;
    c2d.beginPath();
    c2d.ellipse(x, y, rx, ry, 0, 0, TAU);
    c2d.fill();
  }

  function drawForestTuft(c2d, sx, sy, seed, alpha) {
    const keys = ["f2b.tuft_a", "f2b.tuft_b", "f2b.tuft_c"];
    c2d.save();
    c2d.globalAlpha = alpha !== undefined ? alpha : 0.80;
    spr(c2d, keys[seed % 3], sx, sy, 20, 20);
    c2d.restore();
  }

  function drawRugTile(c2d, sx, sy, r, c, q, fdrPrefix, fallbackPrefix) {
    if (!inB(r, c, q)) return false;
    const hTag = (c === q.x0) ? "l" : (c === q.x1 ? "r" : "");
    const vTag = (r === q.y0) ? "t" : (r === q.y1 ? "b" : "");
    const suffix = (vTag || hTag) ? (vTag + hTag) : "c";
    const fdrKey = `${fdrPrefix}.${suffix}`;
    if (ready(fdrKey)) {
      spr(c2d, fdrKey, sx, sy, S, S);
    } else {
      spr(c2d, `${fallbackPrefix}_${suffix}`, sx, sy, S, S);
    }
    return true;
  }

  /* ==========================================================================
     1. Z1 (foret_canopee) : CABANE DE L'HERBORISTE (façade 8×6, porte, porche)
     ========================================================================== */
  function drawCabinMossPatch(c2d, x, y, w, h, alpha) {
    c2d.save();
    c2d.globalAlpha = alpha;
    c2d.fillStyle = "#234a28";
    c2d.fillRect(x, y + 1, w, h);
    c2d.fillStyle = "#3f7d3a";
    c2d.fillRect(x + 1, y, Math.max(2, w - 2), Math.max(2, h - 1));
    c2d.fillStyle = "#6ab04c";
    c2d.fillRect(x + 2, y, Math.max(1, w - 5), 2);
    c2d.restore();
  }

  function drawCabinIvy(c2d, sx, sy, side, dr, seed) {
    const baseX = side === "left" ? sx + 5 : sx + S - 10;
    const dir = side === "left" ? 1 : -1;
    const topY = dr === 3 ? sy + 4 : sy;
    const hIvy = dr === 3 ? S - 4 : S;
    c2d.save();
    // Tige grimpante principale (ancrée à l'intérieur des angles du mur)
    c2d.fillStyle = "#1f4222";
    c2d.fillRect(baseX + (dir > 0 ? 1 : 2), topY, 2, hIvy);
    // Grappes de feuilles de lierre en quinconce
    for (let i = 0; i < 4; i++) {
      const ly = sy + 2 + i * 7 + ((seed + i) & 1);
      const lx = baseX + dir * ((i & 1) ? 4 : 0);
      c2d.fillStyle = "#28592d";
      c2d.fillRect(lx, ly, 5, 4);
      c2d.fillStyle = (i & 1) ? "#4d9142" : "#3a7836";
      c2d.fillRect(lx + 1, ly, 3, 2);
      if (((seed + dr + i) % 5) === 0) {
        c2d.fillStyle = (dr & 1) ? "#f2f7d4" : "#93e5ab";
        c2d.fillRect(lx + 2, ly + 1, 2, 2);
      }
    }
    c2d.restore();
  }

  function drawCabinWall(c2d, sx, sy, r, c, b, t) {
    const dc = c - b.x0;
    const dr = r - b.y0;
    if (dc < 0 || dc >= CABIN_COLS.length || dr < 0 || dr > 5) return false;
    const h = hash(r, c, 211);

    // 1. Toit sylvestre moussu + pignon + haut de façade sous avant-toit (dr = 0..3)
    if (dr <= 3) {
      spr(c2d, `f2b.cab_${dr}_${dc}`, sx, sy, S, S);

      // Pointe du pignon central dépassant au-dessus du faîtage (dc = 3..4)
      if (dr === 0 && dc === 3) {
        spr(c2d, "f2b.cabin_peak_l", sx, sy - S, S, S);
      }
      if (dr === 0 && dc === 4) {
        spr(c2d, "f2b.cabin_peak_r", sx, sy - S, S, S);
      }

      // Cheminée & lucarne sur le toit (sans plaques de mousse flottantes sur le toit/cheminée)
      if (dr <= 2) {
        // Cheminée pierre FDR bien ancrée sur le versant droit (dr=0, dc=6)
        if (dr === 0 && dc === 6) {
          c2d.fillStyle = "rgba(18, 16, 14, 0.36)";
          c2d.fillRect(sx + 3, sy + 13, 26, 5);
          spr(c2d, "f2b.chimney_shaft", sx + 4, sy + 2, 24, 14);
          spr(c2d, "f2b.chimney_cap", sx + 4, sy - 16, 24, 22);
        }

        // Lucarne lumineuse centrée dans le pignon : dessinée sur dc=4 (après dc=3) pour ne jamais être coupée en deux
        if (dr === 2 && dc === 4) {
          drawGlow(c2d, sx, sy + 20, 18, "255,214,122", 0.14 + 0.04 * Math.sin(t * 2.8));
          spr(c2d, "f2b.win_small_l", sx - 12, sy + 8, 24, 24);
          // Appui bois & petite touffe de lierre sous la lucarne (reste dans dr=2, <= sy+32)
          c2d.fillStyle = "#3f2a1b";
          c2d.fillRect(sx - 13, sy + 29, 26, 3);
          c2d.fillStyle = "#3f7d3a";
          c2d.fillRect(sx - 11, sy + 28, 6, 3);
          c2d.fillRect(sx + 6, sy + 28, 5, 3);
        }
      } else {
        // dr === 3 : étage sous avant-toit — lierre latéral & fenêtres symétriques
        if (dc === 0) drawCabinIvy(c2d, sx, sy, "left", dr, h);
        if (dc === 7) drawCabinIvy(c2d, sx, sy, "right", dr, h);
        if (dc === 1 || dc === 6) {
          spr(c2d, "f2b.win_lit", sx + 4, sy + 5, 24, 24);
          drawCabinMossPatch(c2d, sx + 7, sy + 27, 18, 4, 0.78);
        } else if (dc === 3 || dc === 4) {
          spr(c2d, "f2b.win_small_l", sx + 5, sy + 6, 22, 22);
        }
      }
      return true;
    }

    // 2. Rez-de-chaussée (dr === 4) : façade bois/crépi forêt (row 22)
    if (dr === 4) {
      spr(c2d, `f2b.cw_0_${dc}`, sx, sy, S, S);

      // Lierre grimpant aux deux angles de la façade
      if (dc === 0) drawCabinIvy(c2d, sx, sy, "left", dr, h);
      if (dc === 7) drawCabinIvy(c2d, sx, sy, "right", dr, h);

      // Grandes fenêtres lumineuses + jardinières d'herbes aromatiques
      if (dc === 1 || dc === 6) {
        spr(c2d, "f2b.win_lit", sx + 3, sy + 3, 26, 25);
        drawGlow(c2d, sx + 16, sy + 15, 20, "255,214,122", 0.16 + 0.04 * Math.sin(t * 3 + dc));
        // Jardinière bois + herbes vertes & petites fleurs
        c2d.fillStyle = "#4b301c";
        c2d.fillRect(sx + 4, sy + 27, 24, 5);
        c2d.fillStyle = "#6c4628";
        c2d.fillRect(sx + 5, sy + 28, 22, 2);
        drawCabinMossPatch(c2d, sx + 6, sy + 24, 20, 4, 0.92);
        c2d.fillStyle = dc === 1 ? "#f8fafc" : "#93c5fd";
        c2d.fillRect(sx + 9, sy + 24, 2, 2);
        c2d.fillRect(sx + 16, sy + 23, 2, 2);
        c2d.fillRect(sx + 22, sy + 24, 2, 2);
      }

      // Linteau bois sombre + guirlande de feuillage sylvestre au-dessus de la double porte (dc = 3..4)
      if (dc === 3 || dc === 4) {
        c2d.fillStyle = "#3f2a1b";
        c2d.fillRect(sx, sy + S - 8, S, 8);
        c2d.fillStyle = "#6c4a2e";
        c2d.fillRect(sx, sy + S - 7, S, 2);
        // Guirlande d'herbes & feuilles suspendue
        c2d.fillStyle = "#2b5e2e";
        c2d.fillRect(sx + 2, sy + S - 9, S - 4, 3);
        c2d.fillStyle = "#4d9142";
        c2d.fillRect(sx + 4, sy + S - 10, 9, 3);
        c2d.fillRect(sx + 18, sy + S - 10, 9, 3);
        c2d.fillStyle = "#fde68a";
        c2d.fillRect(sx + (dc === 3 ? 26 : 4), sy + S - 9, 2, 2);
      }

      // Appliques lanternes chaleureuses flanquant la double porte (dc = 2 & dc = 5)
      if (dc === 2 || dc === 5) {
        const lx = dc === 2 ? sx + 18 : sx + 4;
        const flick = 0.5 + 0.5 * Math.sin(t * 5.2 + dc);
        c2d.fillStyle = "#2b1d14";
        c2d.fillRect(lx + 2, sy + 14, 6, 9);
        c2d.fillStyle = `rgba(255, 210, 120, ${(0.78 + 0.18 * flick).toFixed(2)})`;
        c2d.fillRect(lx + 3, sy + 16, 4, 5);
      }
      return true;
    }

    // 3. Soubassement pierre moussu + bas de façade (dr === 5, hors portes dc=3..4) : row 23
    spr(c2d, `f2b.cw_1_${dc}`, sx, sy, S, S);
    if (dc === 0) {
      drawCabinIvy(c2d, sx, sy, "left", dr, h);
      drawForestTuft(c2d, sx + 2, sy + 12, h, 0.84);
      spr(c2d, "f2.shroom_r1", sx + 12, sy + 14, 16, 16);
    } else if (dc === 7) {
      drawCabinIvy(c2d, sx, sy, "right", dr, h);
      drawForestTuft(c2d, sx + 10, sy + 12, h, 0.84);
      spr(c2d, "f2.shroom_p1", sx + 2, sy + 14, 16, 16);
    } else if (dc === 1 || dc === 6) {
      drawCabinMossPatch(c2d, sx + 3, sy + 24, 26, 5, 0.72);
      spr(c2d, dc === 1 ? "f2b.plant_pot_a" : "f2b.plant_pot_b", sx + 6, sy + 10, 20, 20);
    } else {
      drawCabinMossPatch(c2d, sx + 5 + (h & 3), sy + 24, 14, 4, 0.65);
    }
    return true;
  }

  function drawCabinDoor(c2d, sx, sy, r, c, b, t) {
    const isLeft = c === b.doorX0;
    const dc = c - b.x0;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);

    spr(c2d, `f2b.cw_1_${dc}`, sx, sy, S, S);
    c2d.save();
    spr(c2d, isLeft ? "f2b.door_wood" : "f2b.door_ajar", isLeft ? sx + 4 : sx, sy - 14, 28, 46);
    if (isLeft) {
      c2d.fillStyle = `rgba(255, 214, 130, ${(0.38 + 0.16 * pulse).toFixed(2)})`;
      c2d.fillRect(sx + S - 2, sy - 2, 4, S - 2);
      drawGlow(c2d, sx + S, sy + 24, 30, "255,204,118", 0.28 + 0.10 * pulse);
    }
    c2d.restore();
    return true;
  }

  function drawCabinPorch(c2d, sx, sy, r, c, p) {
    const h = hash(r, c, 317);
    // Plancher bois FDR + marche pierre en bordure Sud
    if (r === p.y1) {
      spr(c2d, (h & 1) ? "f2b.wood_old_a" : "f2b.wood_old_b", sx, sy, S, S - 6);
      spr(c2d, (c === p.x0) ? "f2b.stone_low_l" : (c === p.x1 ? "f2b.stone_low_r" : "f2b.stone_low_m"), sx, sy + S - 10, S, 10);
    } else {
      spr(c2d, (h & 1) ? "f2b.wood_a" : "f2b.wood_b", sx, sy, S, S);
    }
    // Bordure bois discrète à gauche et droite du porche
    c2d.fillStyle = "rgba(42, 26, 16, 0.36)";
    if (c === p.x0) c2d.fillRect(sx, sy, 2, S);
    if (c === p.x1) c2d.fillRect(sx + S - 2, sy, 2, S);

    // Accessoires authentiques FDR aux deux extrémités du porche (jamais devant la porte 21..22)
    if (r === p.y0 && c === p.x0) {
      drawShadow(c2d, sx + 12, sy + 24, 9, 4, 0.26);
      if (!spr(c2d, "interior.prop.barrel", sx + 2, sy + 4, 22, 22)) {
        spr(c2d, "f2b.crate", sx + 2, sy + 4, 22, 22);
      }
      spr(c2d, "f2b.plant_pot_a", sx + 14, sy + 12, 16, 16);
    } else if (r === p.y0 && c === p.x1) {
      drawShadow(c2d, sx + 20, sy + 24, 9, 4, 0.26);
      spr(c2d, "f2b.crate", sx + 10, sy + 4, 20, 20);
      spr(c2d, "f2.shroom_r1", sx + 12, sy - 2, 16, 16);
    } else if (r === p.y1 && (c === p.x0 || c === p.x1)) {
      drawForestTuft(c2d, sx + (c === p.x0 ? 0 : 12), sy + 14, h, 0.80);
      spr(c2d, c === p.x0 ? "f2b.flower_w" : "f2b.flower_b", sx + (c === p.x0 ? 14 : 2), sy + 12, 14, 14);
    } else if (r === p.y1) {
      drawCabinMossPatch(c2d, sx + 4 + (h & 7), sy + S - 10, 10, 3, 0.62);
    }
    return true;
  }

  /* ==========================================================================
     2. Z3 (foret_marais_clair) : RUINE DU CADRAN (NE) & TOUR EFFONDRÉE (SO)
     ========================================================================== */
  function drawMossyRuinBlock(c2d, sx, sy, r, c, h, nConn, sConn, wConn, eConn, lowBroken) {
    const sideTag = (!wConn && eConn) ? "l" : ((wConn && !eConn) ? "r" : "m");
    const isVertStrip = (!wConn && !eConn);

    // 1. Ombres portées au sol (Sud & Est) pour détacher nettement le volume du dallage
    if (!sConn) {
      c2d.fillStyle = "rgba(8, 20, 12, 0.44)";
      c2d.fillRect(sx, sy + S - 2, S, 6);
      c2d.fillStyle = "rgba(8, 20, 12, 0.18)";
      c2d.fillRect(sx, sy + S + 4, S, 3);
    }
    if (!eConn) {
      const shTop = lowBroken ? sy + 2 : ((!sConn || !nConn) ? sy - 10 : sy);
      const shH = (sy + S) - shTop + (!sConn ? 3 : 0);
      c2d.fillStyle = "rgba(8, 20, 12, 0.28)";
      c2d.fillRect(sx + S, shTop, 4, shH);
    }

    if (lowBroken) {
      // Muret effondré : élévation intermédiaire + arase claire / façade ombrée
      spr(c2d, `f2b.cwall_base_${sideTag}`, sx, sy + 8, S, 24);
      spr(c2d, `f2b.cwall_top_${sideTag}`, sx, sy - 2, S, 11);
      // Contraste façade vs arase supérieure
      c2d.fillStyle = "rgba(12, 24, 16, 0.24)";
      c2d.fillRect(sx, sy + 9, S, 23);
      c2d.fillStyle = "rgba(236, 228, 206, 0.34)";
      c2d.fillRect(sx, sy - 2, S, 2);
      c2d.fillStyle = "rgba(10, 18, 12, 0.56)";
      c2d.fillRect(sx, sy + 8, S, 2);
      if (!wConn) {
        c2d.fillStyle = "rgba(12, 20, 14, 0.55)";
        c2d.fillRect(sx, sy - 2, 1, S + 2);
        c2d.fillStyle = "rgba(232, 224, 202, 0.28)";
        c2d.fillRect(sx + 1, sy - 1, 2, S);
      }
      if (!eConn) {
        c2d.fillStyle = "rgba(12, 20, 14, 0.52)";
        c2d.fillRect(sx + S - 3, sy - 2, 3, S + 2);
      }
      c2d.fillStyle = "rgba(10, 20, 12, 0.42)";
      c2d.fillRect(sx, sy + S - 2, S, 2);
      if ((h % 2) === 0) drawForestTuft(c2d, sx + 4 + (h % 8), sy + 13, h ^ 37, 0.72);
      return;
    }

    // 2. Mur plein en projection 2.5D (arase haute à sy-16 + parement vertical ombré)
    let topY = sy;
    if (!sConn) {
      topY = sy - 16;
      spr(c2d, `f2b.cwall_base_${sideTag}`, sx, sy + 6, S, 26);
      spr(c2d, `f2b.cwall_face_${sideTag}`, sx, sy - 6, S, 15);
      spr(c2d, `f2b.cwall_top_${sideTag}`, sx, sy - 16, S, 11);
      // Ombrage net de la façade verticale pour créer le relief 3D
      c2d.fillStyle = "rgba(12, 24, 16, 0.25)";
      c2d.fillRect(sx, sy - 5, S, S + 5);
      // Arête supérieure éclairée + pli d'ombre sous le couronnement
      c2d.fillStyle = "rgba(240, 234, 214, 0.40)";
      c2d.fillRect(sx, sy - 16, S, 2);
      c2d.fillStyle = "rgba(10, 18, 12, 0.62)";
      c2d.fillRect(sx, sy - 6, S, 2);
      // Ligne d'ancrage sombre au pied du mur
      c2d.fillStyle = "rgba(8, 16, 10, 0.50)";
      c2d.fillRect(sx, sy + S - 2, S, 2);
    } else {
      spr(c2d, `f2b.cwall_mid_${sideTag}`, sx, sy, S, S);
      if (!nConn) {
        topY = sy - 12;
        spr(c2d, `f2b.cwall_top_${sideTag}`, sx, sy - 12, S, 14);
        c2d.fillStyle = "rgba(240, 234, 214, 0.38)";
        c2d.fillRect(sx, sy - 12, S, 2);
        c2d.fillStyle = "rgba(10, 18, 12, 0.48)";
        c2d.fillRect(sx, sy + 1, S, 2);
      }
    }

    // 3. Biseaux latéraux & contours nets (indispensables sur les murs verticaux Ouest/Est)
    const wallH = (sy + S) - topY;
    if (!wConn) {
      c2d.fillStyle = "rgba(10, 18, 12, 0.62)";
      c2d.fillRect(sx, topY, 1, wallH);
      c2d.fillStyle = isVertStrip ? "rgba(236, 228, 206, 0.38)" : "rgba(236, 228, 206, 0.26)";
      c2d.fillRect(sx + 1, topY + 1, 2, wallH - 2);
    }
    if (!eConn) {
      c2d.fillStyle = isVertStrip ? "rgba(12, 22, 14, 0.52)" : "rgba(12, 22, 14, 0.40)";
      c2d.fillRect(sx + S - 3, topY, 2, wallH);
      c2d.fillStyle = "rgba(8, 16, 10, 0.68)";
      c2d.fillRect(sx + S - 1, topY, 1, wallH);
    }

    // Légère mousse localisée (sans voiler la lisibilité des pierres)
    if ((h % 3) === 0) {
      c2d.fillStyle = "rgba(32, 82, 46, 0.24)";
      c2d.fillRect(sx + 4 + (h % 12), topY + 3, 8, 4);
    }
    if (!sConn && (h % 3) === 0) {
      drawForestTuft(c2d, sx + 3 + (h % 10), sy + 14, h ^ 37, 0.72);
    }
  }

  function drawRuinWall(c2d, sx, sy, r, c, ruin, session) {
    const h = hash(r, c, 409);
    const H = WE._foretRenderHelpers;
    if (H && H.drawForetBaseFloor) H.drawForetBaseFloor(c2d, sx, sy, r, c, "foret_marais_clair");

    const nC = inB(r - 1, c, ruin) && isWallInGrid(session, r - 1, c);
    const sC = inB(r + 1, c, ruin) && isWallInGrid(session, r + 1, c);
    let wC = inB(r, c - 1, ruin) && isWallInGrid(session, r, c - 1);
    let eC = inB(r, c + 1, ruin) && isWallInGrid(session, r, c + 1);
    const isCorner = (r === ruin.y0 || r === ruin.y1) && (c === ruin.x0 || c === ruin.x1);
    const isGatePost = (!nC && !sC && (wC !== eC)) || (!wC && !eC && (nC !== sC));

    if (ruin.id === "ruin_dial") {
      // Arche moussue au Nord-centre (y = y0, x = x0+3..x0+4) : dessinée sur x0+4 pour ne pas être coupée
      if (r === ruin.y0 && c === ruin.x0 + 3) {
        spr(c2d, "f2b.cslab_a", sx, sy, S, S);
        return true;
      }
      if (r === ruin.y0 && c === ruin.x0 + 4) {
        spr(c2d, "f2b.cslab_b", sx, sy, S, S);
        drawShadow(c2d, sx - S + 10, sy + 27, 13, 5, 0.36);
        drawShadow(c2d, sx + 22, sy + 27, 13, 5, 0.36);
        spr(c2d, "f2b.ruin_arch_open", sx - S - 8, sy - 20, S * 2 + 16, S + 22);
        return true;
      }
      // Terminaison nette des murs de part et d'autre de l'arche
      if (r === ruin.y0 && c === ruin.x0 + 2) eC = false;
      if (r === ruin.y0 && c === ruin.x0 + 5) wC = false;

      if (isCorner || isGatePost) {
        spr(c2d, "f2b.cslab_a", sx, sy, S, S);
        c2d.fillStyle = "rgba(8, 20, 12, 0.40)";
        c2d.fillRect(sx + 1, sy + S - 2, S - 2, 5);
        spr(c2d, "f2b.cwall_base_m", sx + 1, sy + 12, S - 2, 20);
        c2d.fillStyle = "rgba(10, 18, 12, 0.50)";
        c2d.fillRect(sx + 1, sy + 12, S - 2, 2);
        drawShadow(c2d, sx + 16, sy + 26, 13, 5, 0.32);
        spr(c2d, (c <= ruin.x0 + 2) ? "f2b.pillar_tall" : "f2b.pillar_tall_r", sx + 1, sy - 22, 30, 52);
        if (isCorner) drawForestTuft(c2d, sx + 4, sy + 14, h, 0.74);
        return true;
      }
      const lowBroken = (h % 5) === 0;
      drawMossyRuinBlock(c2d, sx, sy, r, c, h, nC, sC, wC, eC, lowBroken);
      return true;
    }

    // ruin_tower (SO) : tour circulaire effondrée — socles pierre, colonnes brisées & maçonnerie en relief
    if (isCorner) {
      spr(c2d, "f2b.cslab_dk_a", sx, sy, S, S);
      c2d.fillStyle = "rgba(8, 20, 12, 0.42)";
      c2d.fillRect(sx + 1, sy + S - 2, S - 2, 5);
      spr(c2d, "f2b.cwall_base_m", sx + 1, sy + 10, S - 2, 22);
      c2d.fillStyle = "rgba(232, 224, 202, 0.28)";
      c2d.fillRect(sx + 1, sy + 10, S - 2, 2);
      drawShadow(c2d, sx + 16, sy + 25, 12, 4.5, 0.32);
      spr(c2d, (h & 1) ? "f2b.pillar_br_a" : "f2b.pillar_br_b", sx + 2, sy - 8, 28, 28);
      spr(c2d, (h & 2) ? "f2b.rubble_moss_a" : "f2b.rubble_moss_b", sx + 6, sy + 12, 20, 20);
      return true;
    }
    if (isGatePost) {
      spr(c2d, "f2b.cslab_dk_b", sx, sy, S, S);
      c2d.fillStyle = "rgba(8, 20, 12, 0.40)";
      c2d.fillRect(sx + 1, sy + S - 2, S - 2, 5);
      spr(c2d, "f2b.cwall_base_m", sx + 1, sy + 12, S - 2, 20);
      drawShadow(c2d, sx + 16, sy + 26, 13, 5, 0.32);
      spr(c2d, (c < ruin.x0 + 4) ? "f2b.pillar_tall" : "f2b.pillar_tall_r", sx + 1, sy - 20, 30, 50);
      return true;
    }
    const lowCollapsed = (h % 3) === 0;
    drawMossyRuinBlock(c2d, sx, sy, r, c, h, nC, sC, wC, eC, lowCollapsed);
    if (lowCollapsed) spr(c2d, "f2b.rubble_moss_a", sx + 5, sy + 4, 22, 20);
    return true;
  }

  function drawRuinFloor(c2d, sx, sy, r, c, ruin) {
    const h = hash(r, c, 521);
    const cx = (ruin.x0 + ruin.x1) / 2;
    const cy = (ruin.y0 + ruin.y1) / 2;
    const dist = Math.hypot(c - cx, r - cy);

    if (ruin.id === "ruin_dial") {
      // Dallage clair concentrique + dalle runique émeraude au cœur du Cadran
      const isCenter = (r === 9 && (c === 33 || c === 34));
      const fk = dist < 1.8
        ? ((h & 1) ? "f2b.cflag_lt_a" : "f2b.cflag_lt_b")
        : ((h % 3 === 0) ? "f2b.cslab_a" : ((h & 1) ? "f2b.cflag_a" : "f2b.cflag_c"));
      c2d.save();
      c2d.globalAlpha = dist > 2.8 ? 0.78 : 0.94;
      spr(c2d, fk, sx, sy, S, S);
      c2d.fillStyle = "rgba(28, 62, 42, 0.14)";
      c2d.fillRect(sx, sy, S, S);
      c2d.restore();

      if (isCenter) {
        spr(c2d, "f2b.rune_slab", sx + 3, sy + 3, 26, 26);
        const pulse = 0.24 + 0.14 * Math.sin(performance.now() * 0.0028);
        drawGlow(c2d, sx + 16, sy + 16, 22, "110,231,183", pulse);
      } else if ((h % 6) === 0) {
        spr(c2d, (h & 1) ? "f2b.pebble_a" : "f2b.pebble_b", sx + 6, sy + 7, 18, 18);
      } else if ((h % 5) === 1 && dist > 2.1) {
        drawForestTuft(c2d, sx + 4, sy + 6, h, 0.64);
      }
      return true;
    }

    // ruin_tower (SO) : dalles sombres usées + gravats moussus + fleurs forestières
    const fk = dist < 1.7
      ? ((h & 1) ? "f2b.flag_dark_a" : "f2b.flag_dark_b")
      : ((h % 3 === 0) ? "f2b.cslab_dk_a" : ((h & 1) ? "f2b.cslab_dk_b" : "f2b.cflag_b"));
    c2d.save();
    c2d.globalAlpha = dist > 2.8 ? 0.74 : 0.90;
    spr(c2d, fk, sx, sy, S, S);
    c2d.fillStyle = "rgba(20, 48, 32, 0.16)";
    c2d.fillRect(sx, sy, S, S);
    c2d.restore();

    if (r === 34 && c === 9) {
      spr(c2d, "f2b.rubble_moss_a", sx + 4, sy + 6, 24, 22);
    } else if (r === 34 && c === 10) {
      spr(c2d, "f2b.rubble_moss_b", sx + 4, sy + 6, 24, 22);
    } else if ((h % 5) === 0) {
      drawForestTuft(c2d, sx + 5, sy + 6, h, 0.68);
    } else if ((h % 7) === 2) {
      spr(c2d, (h & 1) ? "f2b.flower_w" : "f2b.flower_b", sx + 6, sy + 6, 18, 18);
    }
    return true;
  }

  /* ==========================================================================
     3. Z5 (foret_sanctuaire) : ESPLANADE DALLÉE, PILIERS, BRASEROS & AUTEL BOSS
     ========================================================================== */
  function drawSanctuaryFloor(c2d, sx, sy, r, c, tile, lm) {
    const a = lm.bossAltar;
    if (!a || tile === T_WALL || tile === 4) return false;
    const h = hash(r, c, 631);

    // 1. Allée dallée 3 cases depuis le Pont des Racines (x=9..15, y=12..14)
    const onAvenue = (c >= 9 && c <= 15 && r >= 12 && r <= 14);
    // 2. Esplanade sacrée octogonale autour de l'Autel du Boss (x=16..20, y=10..16, coins coupés)
    const isPlazaCorner = (c === 16 || c === 20) && (r === 10 || r === 16);
    const onPlaza = (c >= 16 && c <= 20 && r >= 10 && r <= 16) && !isPlazaCorner;
    if (!onAvenue && !onPlaza) return false;

    if (onPlaza) {
      const dist = Math.hypot(c - a.x, r - a.y);
      const isCenter = dist < 2.15;
      const isNorthEdge = (r === 10) || (r === 11 && (c === 16 || c === 20));
      const isSouthEdge = (r === 16) || (r === 15 && (c === 16 || c === 20));
      const isWestEdge = (c === 16 && (r < 12 || r > 14)) || (c === 17 && (r === 10 || r === 16));
      const isEastEdge = (c === 20) || (c === 19 && (r === 10 || r === 16));
      const fk = isCenter
        ? ((h & 1) ? "f2b.cflag_lt_a" : "f2b.cflag_lt_c")
        : ((h % 3 === 0) ? "f2b.cslab_a" : ((h & 1) ? "f2b.cflag_a" : "f2b.cflag_b"));

      spr(c2d, fk, sx, sy, S, S);
      c2d.fillStyle = isCenter ? "rgba(22, 54, 36, 0.11)" : "rgba(18, 44, 28, 0.16)";
      c2d.fillRect(sx, sy, S, S);

      // Bordures de pierre franches sur le pourtour de l'esplanade (jonction allée ouverte à l'Ouest)
      c2d.fillStyle = "rgba(12, 30, 20, 0.42)";
      if (isNorthEdge) c2d.fillRect(sx, sy, S, 2);
      if (isSouthEdge) c2d.fillRect(sx, sy + S - 2, S, 2);
      if (isWestEdge)  c2d.fillRect(sx, sy, 2, S);
      if (isEastEdge)  c2d.fillRect(sx + S - 2, sy, 2, S);

      const isAnyEdge = isNorthEdge || isSouthEdge || isWestEdge || isEastEdge;
      if (isAnyEdge && (h % 4) === 0) drawForestTuft(c2d, sx + 4, sy + (isNorthEdge ? 1 : S - 10), h, 0.48);
      else if (!isAnyEdge && (h % 9) === 0 && dist > 1.5) spr(c2d, "f2b.pebble_a", sx + 6, sy + 8, 16, 16);
      return true;
    }

    // Allée cérémonielle 100 % dallée (3 cases pleines, zéro terre apparente)
    if (r === 13) {
      spr(c2d, (h % 3 === 0) ? "f2b.cslab_b" : ((h & 1) ? "f2b.cflag_lt_a" : "f2b.cflag_lt_b"), sx, sy, S, S);
      c2d.fillStyle = "rgba(22, 54, 36, 0.11)";
      c2d.fillRect(sx, sy, S, S);
      // Joint lumineux discret encadrant la voie centrale
      c2d.fillStyle = "rgba(226, 240, 220, 0.16)";
      c2d.fillRect(sx, sy, S, 1);
      c2d.fillStyle = "rgba(12, 32, 20, 0.24)";
      c2d.fillRect(sx, sy + S - 1, S, 1);
    } else {
      const fk = (h % 3 === 0) ? "f2b.cslab_a" : ((h & 1) ? "f2b.cflag_a" : "f2b.cflag_b");
      spr(c2d, fk, sx, sy, S, S);
      c2d.fillStyle = "rgba(16, 40, 26, 0.18)";
      c2d.fillRect(sx, sy, S, S);
      // Bordure de pierre nette côté herbe (Nord sur r=12, Sud sur r=14)
      if (r === 12) {
        c2d.fillStyle = "rgba(10, 28, 18, 0.46)";
        c2d.fillRect(sx, sy, S, 2);
        c2d.fillStyle = "rgba(220, 236, 214, 0.16)";
        c2d.fillRect(sx, sy + 2, S, 1);
        if ((h % 4) === 0) drawForestTuft(c2d, sx + 4, sy + 1, h, 0.42);
      } else {
        c2d.fillStyle = "rgba(10, 28, 18, 0.48)";
        c2d.fillRect(sx, sy + S - 2, S, 2);
        c2d.fillStyle = "rgba(220, 236, 214, 0.14)";
        c2d.fillRect(sx, sy + S - 3, S, 1);
        if ((h % 4) === 1) drawForestTuft(c2d, sx + 5, sy + S - 10, h, 0.42);
      }
    }

    // Seuil de pierre franc à la sortie du Pont des Racines (c=9)
    if (c === 9) {
      c2d.fillStyle = "rgba(10, 28, 18, 0.36)";
      c2d.fillRect(sx, sy, 2, S);
      c2d.fillStyle = "rgba(230, 240, 222, 0.18)";
      c2d.fillRect(sx + 2, sy, 1, S);
    }
    return true;
  }

  function drawSanctuaryPillar(c2d, sx, sy, r, c, t) {
    const H = WE._foretRenderHelpers;
    if (H && H.drawForetBaseFloor) H.drawForetBaseFloor(c2d, sx, sy, r, c, "foret_sanctuaire");
    const col = _bossAlive ? "110,231,183" : "253,224,130";
    const pulse = 0.24 + 0.14 * Math.sin(t * 2.8 + c);

    // Socle dallé + vrai pilier moussu FDR (16×32 -> 32×56)
    spr(c2d, "f2b.cslab_a", sx, sy, S, S);
    drawShadow(c2d, sx + 16, sy + 28, 14, 5, 0.34);
    spr(c2d, c <= 14 ? "f2b.pillar_tall" : "f2b.pillar_tall_r", sx, sy - 24, S, 56);
    drawForestTuft(c2d, sx + 2, sy + 15, r * 17 + c, 0.72);
    // Couronne runique émeraude/or au sommet du pilier
    drawGlow(c2d, sx + 16, sy - 10, 16, col, pulse);
    if (_bossAlive) spr(c2d, "f2b.orb_green", sx + 8, sy - 20, 16, 16);
  }

  function drawSanctuaryBrazier(c2d, sx, sy, r, c) {
    const t = performance.now() * 0.001;
    const frame = Math.floor(t * 7 + r + c) & 3;
    spr(c2d, "f2b.cslab_b", sx, sy, S, S);
    c2d.fillStyle = "rgba(20, 48, 32, 0.14)";
    c2d.fillRect(sx, sy, S, S);
    drawShadow(c2d, sx + 16, sy + 27, 11, 4.5, 0.32);
    drawGlow(c2d, sx + 16, sy + 2, 24, "251,146,60", 0.26 + 0.08 * Math.sin(t * 6 + r));
    drawGlow(c2d, sx + 16, sy + 6, 16, "110,231,183", 0.16);
    spr(c2d, `f2b.brazier_${frame}`, sx + 2, sy - 18, 28, 48);
  }

  function drawBossAltarSprite(c2d, sx, sy, alive, t) {
    _bossAlive = alive;
    const col = alive ? "110,231,183" : "253,224,130";
    const pulse = 0.28 + 0.14 * Math.sin(t * 2.8);
    c2d.save();
    drawShadow(c2d, sx + 16, sy + 26, 28, 11, 0.30);
    drawGlow(c2d, sx + 16, sy + 10, 42, col, pulse);
    if (ready("village.sanc_altar")) {
      spr(c2d, "village.sanc_altar", sx - 20, sy - 26, 72, 72);
    } else {
      spr(c2d, "f2b.cflag_lt_a", sx - 8, sy - 4, 48, 36);
      spr(c2d, "f2b.pedestal_green", sx + 2, sy - 20, 28, 48);
    }
    c2d.restore();
    return true;
  }

  /* ==========================================================================
     4. Z6 (foret_cabane, 22×22) : INTÉRIEUR 100 % TUILES interior.fdr.* + FDR
     ========================================================================== */
  function drawCabaneFloor(c2d, sx, sy, r, c, tile, lm) {
    const variant = (((c * 7 + r * 13) & 3) === 0) ? 1 : 0;
    const isHearthApron = (r === 4 && c >= 9 && c <= 12) || (r >= 7 && r <= 9 && c >= 9 && c <= 12);

    if (isHearthApron) {
      if (!spr(c2d, `interior.fdr.floor.stone.${variant}`, sx, sy, S, S)) {
        spr(c2d, variant ? "f2b.istone_b" : "f2b.istone_a", sx, sy, S, S);
      }
      c2d.fillStyle = "rgba(38, 26, 18, 0.12)";
      c2d.fillRect(sx, sy, S, S);
    } else {
      if (!spr(c2d, `interior.fdr.floor.parquet.${variant}`, sx, sy, S, S)) {
        spr(c2d, variant ? "f2b.wood_b" : "f2b.wood_a", sx, sy, S, S);
      }
    }

    // Tapis 9-tranches vert forêt brodé
    const rugs = (lm && lm.rugs) || [];
    for (let i = 0; i < rugs.length; i++) {
      drawRugTile(c2d, sx, sy, r, c, rugs[i], "interior.fdr.carpet.green", "f2b.rug_g");
    }

    // Paillasson sortie Sud (10..11, 19)
    const ex = lm && lm.exitDoor;
    if (ex && r === ex.y && (c === ex.x0 || c === ex.x1)) {
      const matKey = c === ex.x0 ? "interior.fdr.exit_mat.l" : "interior.fdr.exit_mat.r";
      spr(c2d, matKey, sx, sy + 4, S, S - 6);
    }

    // Ombre douce de contact au pied du mur Nord
    if (r === 4 && c >= 3 && c <= 18) {
      c2d.fillStyle = "rgba(12, 10, 14, 0.22)";
      c2d.fillRect(sx, sy, S, 5);
    }
    return true;
  }

  function drawCabaneDecal(c2d, sx, sy, r, c, tile) {
    if (tile === T_WALL) return false;
    // Plantes aromatiques en pot aux 4 angles de la pièce
    if ((r === 4 && (c === 3 || c === 18)) || (r === 18 && (c === 3 || c === 18))) {
      drawShadow(c2d, sx + 16, sy + 26, 10, 4, 0.24);
      spr(c2d, (c === 3) ? "f2b.plant_pot_a" : "f2b.plant_pot_b", sx + 4, sy + 2, 24, 24);
      return true;
    }
    // Lampadaires chaleureux encadrant le tapis central
    if (r === 15 && (c === 8 || c === 13)) {
      drawShadow(c2d, sx + 16, sy + 27, 8, 3.5, 0.22);
      spr(c2d, "f2b.lamp_stand", sx + 6, sy - 10, 20, 40);
      return true;
    }
    // Plante botanique près de la réserve Sud-Est
    if (r === 18 && c === 15) {
      drawShadow(c2d, sx + 16, sy + 26, 9, 4, 0.22);
      spr(c2d, "f2b.plant_pot_b", sx + 4, sy + 2, 24, 24);
      return true;
    }
    return false;
  }

  function drawCabaneRelief(c2d, sx, sy, r, c, tile, rc) {
    if (tile !== T_PASSAGE) return false;
    const t = (rc && rc.t) || 0;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
    c2d.save();
    const grad = c2d.createLinearGradient(sx, sy + S, sx, sy);
    grad.addColorStop(0, `rgba(255, 242, 200, ${(0.34 + 0.12 * pulse).toFixed(2)})`);
    grad.addColorStop(1, "rgba(255, 242, 200, 0)");
    c2d.fillStyle = grad;
    c2d.fillRect(sx, sy, S, S);
    c2d.restore();
    return true;
  }

  function drawCabaneWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, lm) {
    if (!lm) return false;
    const hr = lm.hearth;
    const ca = lm.cauldron;
    const al = lm.alchemyTable;
    const de = lm.botanicalDesk;

    // 1. Chaudron alchimique 2 cases (10..11, 8) : dalles pierre + comptoir/chaudron FDR
    if (ca && r === ca.y && (c === ca.x || c === ca.x1)) {
      drawCabaneFloor(c2d, sx, sy, r, c, 0, lm);
      if (c === ca.x1) {
        const bx = sx - S;
        drawShadow(c2d, bx + 32, sy + 28, 24, 6, 0.30);
        spr(c2d, "f2b.alchemy_table", bx + 2, sy - 14, 60, 44);
        if (!spr(c2d, "interior.prop.runeBrazier", bx + 18, sy - 12, 28, 28)) {
          spr(c2d, "interior.prop.forgeHearth", bx + 18, sy - 12, 28, 28);
        }
        drawGlow(c2d, bx + 32, sy + 2, 22, "52,211,153", 0.30 + 0.10 * Math.sin(t * 4.2));
      }
      return true;
    }

    // 2. Table d'alchimie 2 cases (4..5, 10) : vrai établi FDR + fioles & plante
    if (al && r === al.y && c >= al.x0 && c <= al.x1) {
      drawCabaneFloor(c2d, sx, sy, r, c, 0, lm);
      if (c === al.x1) {
        const bx = sx - S;
        drawShadow(c2d, bx + 32, sy + 27, 26, 5.5, 0.26);
        spr(c2d, "f2b.alchemy_table", bx, sy - 14, S * 2, 46);
        spr(c2d, "interior.prop.shelfPotions", bx + 8, sy - 8, 22, 22);
        spr(c2d, "f2b.plant_pot_a", bx + 36, sy - 6, 20, 20);
      }
      return true;
    }

    // 3. Bureau botanique 2 cases (16..17, 10) : vrai buffet/bureau bois FDR + grimoire & herbes
    if (de && r === de.y && c >= de.x0 && c <= de.x1) {
      drawCabaneFloor(c2d, sx, sy, r, c, 0, lm);
      if (c === de.x1) {
        const bx = sx - S;
        drawShadow(c2d, bx + 32, sy + 27, 26, 5.5, 0.26);
        spr(c2d, "f2b.sideboard", bx, sy - 4, S * 2, 34);
        spr(c2d, "interior.prop.grimoireStand", bx + 8, sy - 10, 22, 22);
        spr(c2d, "f2b.plant_pot_b", bx + 38, sy - 10, 20, 20);
      }
      return true;
    }

    // 4. Caisses à champignons (17, 15..16) : vraies caisses/tonneau FDR + champignons
    if ((lm.mushroomCrates || []).some((p) => at(p, r, c))) {
      drawCabaneFloor(c2d, sx, sy, r, c, 0, lm);
      drawShadow(c2d, sx + 16, sy + 27, 11, 4.5, 0.26);
      if (r === 15) {
        spr(c2d, "f2b.crate", sx + 3, sy + 2, 26, 26);
        spr(c2d, "f2.shroom_r1", sx + 7, sy - 4, 18, 18);
      } else {
        if (!spr(c2d, "interior.prop.barrel", sx + 4, sy + 2, 24, 26)) {
          spr(c2d, "f2b.crate", sx + 3, sy + 2, 26, 26);
        }
        spr(c2d, "f2.shroom_p1", sx + 8, sy - 4, 18, 18);
      }
      return true;
    }

    // 5. Vide extérieur sombre au-delà de la cabane (2..19)
    if (r < 2 || r > 19 || c < 2 || c > 19) {
      c2d.fillStyle = "#0b1120";
      c2d.fillRect(sx, sy, S, S);
      return true;
    }

    // 6. Mur Sud (r === 19, hors sortie 10..11) + vrais jambages de porte bois FDR
    if (r === 19) {
      if (c === 2) spr(c2d, "interior.fdr.frame.wood.bl", sx, sy, S, S);
      else if (c === 19) spr(c2d, "interior.fdr.frame.wood.br", sx, sy, S, S);
      else if (c === 9) spr(c2d, "interior.fdr.frame.wood.door_l", sx, sy, S, S);
      else if (c === 12) spr(c2d, "interior.fdr.frame.wood.door_r", sx, sy, S, S);
      else spr(c2d, "interior.fdr.frame.wood.b", sx, sy, S, S);
      return true;
    }

    // 7. Bordures latérales Ouest/Est (c === 2 et c === 19)
    if (c === 2) {
      spr(c2d, r === 2 ? "interior.fdr.frame.wood.tl" : "interior.fdr.frame.wood.l", sx, sy, S, S);
      return true;
    }
    if (c === 19) {
      spr(c2d, r === 2 ? "interior.fdr.frame.wood.tr" : "interior.fdr.frame.wood.r", sx, sy, S, S);
      return true;
    }

    // 8. Rangée haute du mur Nord (r === 2, c = 3..18) : lambris sage + corniche bois
    if (r === 2) {
      const hPos = (c === 3) ? "l" : (c === 18 ? "r" : "m");
      spr(c2d, `interior.fdr.wall.sage.top.${hPos}`, sx, sy, S, S);
      spr(c2d, "interior.fdr.frame.wood.t", sx, sy - 4, S, 12);
      return true;
    }

    // 9. Mur Nord principal (r === 3) : lambris sage + foyer, étagères d'herbes, fenêtres & tableaux
    if (r === 3) {
      const hPos = (c === 3) ? "l" : (c === 18 ? "r" : "m");
      spr(c2d, `interior.fdr.wall.sage.bot.${hPos}`, sx, sy, S, S);

      // Foyer pierre FDR sur 2 cases (10..11, 3), tracé sur la colonne droite (11)
      if (hr && c === hr.x1) {
        const fx = sx - S;
        spr(c2d, "f2b.fireplace_stone", fx, sy - 20, S * 2, 52);
        const flick = 0.65 + 0.35 * Math.sin(t * 9.5);
        drawGlow(c2d, fx + 32, sy + 20, 18, "251,146,60", 0.38 * flick);
        drawGlow(c2d, fx + 32, sy + 21, 9, "254,240,138", 0.55 * flick);
        return true;
      }
      if (hr && c === hr.x0) return true;

      // Étagères d'herbes & potions FDR (4, 6, 15, 17)
      if ((lm.herbShelves || []).some((p) => at(p, r, c))) {
        const keys = ["f2b.shelf_herb_a", "f2b.shelf_herb_c", "f2b.shelf_herb_d", "f2b.shelf_herb_b"];
        const idx = c < 6 ? 0 : (c < 10 ? 1 : (c < 16 ? 2 : 3));
        spr(c2d, keys[idx], sx + 2, sy - 6, 28, 26);
        spr(c2d, "interior.prop.shelfPotions", sx + 4, sy + 6, 24, 24);
        return true;
      }

      // Fenêtres lumineuses symétriques (c = 5 & c = 16)
      if (c === 5 || c === 16) {
        spr(c2d, "f2b.win_lit", sx + 4, sy - 8, 24, 24);
        return true;
      }

      // Herbiers / tableaux botaniques (c = 7 & c = 14)
      if (c === 7 || c === 14) {
        spr(c2d, c === 7 ? "f2b.painting_a" : "f2b.painting_b", sx + 5, sy - 8, 22, 22);
        return true;
      }
      return true;
    }

    // 10. Cloisons internes Nord (c === 8 & c === 13, r = 4..7)
    if (!sW) {
      spr(c2d, "interior.fdr.wall.sage.bot.m", sx, sy, S, S);
      spr(c2d, "interior.fdr.frame.wood.t", sx, sy - 2, S, 10);
      return true;
    }
    spr(c2d, (!eW) ? "interior.fdr.frame.wood.l" : "interior.fdr.frame.wood.r", sx, sy, S, S);
    return true;
  }

  /* ==========================================================================
     5. API PUBLIQUE WE.FORET_BUILDINGS (appelée par biome_foret_render.js)
     ========================================================================== */
  WE.FORET_BUILDINGS = {
    ensureLoaded,

    drawWallTile(g, sx, sy, r, c, t, nW, sW, wW, eW, theme, session) {
      ensureLoaded();
      const lm = lmOf(session);
      if (!lm) return false;
      if (theme === "foret_canopee" && inB(r, c, lm.herbalistCabin)) {
        return drawCabinWall(g, sx, sy, r, c, lm.herbalistCabin, t);
      }
      if (theme === "foret_marais_clair" && lm.ruins) {
        for (let i = 0; i < lm.ruins.length; i++) {
          if (inB(r, c, lm.ruins[i])) return drawRuinWall(g, sx, sy, r, c, lm.ruins[i], session);
        }
      }
      if (theme === "foret_sanctuaire") {
        if ((lm.pillars || []).some((p) => at(p, r, c))) {
          drawSanctuaryPillar(g, sx, sy, r, c, t);
          return true;
        }
        if ((lm.braziers || []).some((p) => at(p, r, c))) {
          drawSanctuaryBrazier(g, sx, sy, r, c);
          return true;
        }
      }
      return false;
    },

    drawPassage(g, sx, sy, r, c, t, theme, session) {
      ensureLoaded();
      const b = lmOf(session) && lmOf(session).herbalistCabin;
      if (theme !== "foret_canopee" || !b || r !== b.doorY || (c !== b.doorX0 && c !== b.doorX1)) return false;
      return drawCabinDoor(g, sx, sy, r, c, b, t);
    },

    drawGroundDecal(g, sx, sy, r, c, tile, theme, session) {
      ensureLoaded();
      const lm = lmOf(session);
      if (!lm) return false;
      const b = lm.herbalistCabin;
      if (theme === "foret_canopee" && b && inB(r, c, b.porch)) {
        return drawCabinPorch(g, sx, sy, r, c, b.porch);
      }
      if (theme === "foret_marais_clair" && lm.ruins && tile !== T_WALL) {
        for (let i = 0; i < lm.ruins.length; i++) {
          if (inB(r, c, lm.ruins[i])) return drawRuinFloor(g, sx, sy, r, c, lm.ruins[i]);
        }
      }
      if (theme === "foret_sanctuaire") {
        return drawSanctuaryFloor(g, sx, sy, r, c, tile, lm);
      }
      return false;
    },

    drawBossAltar(g, sx, sy, alive, t) {
      ensureLoaded();
      return drawBossAltarSprite(g, sx, sy, alive, t);
    },

    drawCabaneGround(g, sx, sy, r, c, tile, session) {
      ensureLoaded();
      return drawCabaneFloor(g, sx, sy, r, c, tile, lmOf(session));
    },

    drawCabaneDecal(g, sx, sy, r, c, tile) {
      ensureLoaded();
      return drawCabaneDecal(g, sx, sy, r, c, tile);
    },

    drawCabaneRelief(g, sx, sy, r, c, tile, rc) {
      ensureLoaded();
      return drawCabaneRelief(g, sx, sy, r, c, tile, rc);
    },

    drawCabaneWall(g, sx, sy, r, c, t, nW, sW, wW, eW, session) {
      ensureLoaded();
      return drawCabaneWall(g, sx, sy, r, c, t, nW, sW, wW, eW, lmOf(session));
    },

    drawAtmosphere(rc, theme) {
      ensureLoaded();
      const lm = lmOf(rc && rc.session);
      const b = lm && lm.herbalistCabin;
      if (theme !== "foret_canopee" || !b) return;
      const g = rc.ctx;
      const t = rc.t || 0;
      // Fumée douce de la cheminée pierre (x = b.x0 + 6, y = b.y0)
      const cx = (b.x0 + 6) * S + 16 - rc.camX;
      const cy = b.y0 * S - 14 - rc.camY;
      g.save();
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.24 + i * 0.25) % 1;
        const px = cx + Math.sin(p * 5 + i * 1.9) * (4 + p * 6) + p * 10;
        const py = cy - p * 46;
        g.fillStyle = `rgba(226, 232, 224, ${(0.28 * (1 - p)).toFixed(3)})`;
        g.beginPath();
        g.arc(px, py, 3.5 + p * 7.5, 0, TAU);
        g.fill();
      }
      // Lucioles sylvestres douces autour de la cabane de l'Herboriste
      for (let i = 0; i < 3; i++) {
        const fx = (b.x0 + 1.2 + i * 2.8) * S - rc.camX + Math.sin(t * 1.3 + i * 2.1) * 14;
        const fy = (b.y0 + 4.8 + (i & 1) * 0.7) * S - rc.camY + Math.cos(t * 1.7 + i * 1.6) * 8;
        const fa = 0.28 + 0.34 * (0.5 + 0.5 * Math.sin(t * 3.4 + i * 2.4));
        g.fillStyle = `rgba(187, 247, 208, ${fa.toFixed(3)})`;
        g.beginPath();
        g.arc(fx, fy, 2.2, 0, TAU);
        g.fill();
      }
      g.restore();
    },

    drawCabaneAtmosphere(rc) {
      ensureLoaded();
      const lm = lmOf(rc && rc.session);
      if (!lm) return false;
      const g = rc.ctx;
      const t = rc.t || 0;
      g.save();
      g.fillStyle = "rgba(18, 12, 8, 0.14)";
      g.fillRect(0, 0, rc.viewW, rc.viewH);

      // Vapeur émeraude douce s'élevant du chaudron
      const ca = lm.cauldron;
      if (ca) {
        for (let i = 0; i < 5; i++) {
          const p = (t * 0.34 + i * 0.2) % 1;
          const px = (ca.x + 1) * S - rc.camX + Math.sin(p * 6 + i * 2) * 9;
          const py = ca.y * S + 2 - rc.camY - p * 42;
          g.fillStyle = `rgba(110, 231, 183, ${(0.26 * (1 - p)).toFixed(3)})`;
          g.beginPath();
          g.arc(px, py, 2.8 + p * 6, 0, TAU);
          g.fill();
        }
      }

      // Halos chaleureux (foyer, chaudron & lampadaires)
      g.globalCompositeOperation = "lighter";
      const hr = lm.hearth;
      if (hr) drawGlow(g, (hr.x0 + 1) * S - rc.camX, (hr.y + 1) * S - rc.camY, 114 + 9 * Math.sin(t * 5.2), "251,146,60", 0.28);
      if (ca) drawGlow(g, (ca.x + 1) * S - rc.camX, ca.y * S + 10 - rc.camY, 68 + 6 * Math.sin(t * 3.1), "52,211,153", 0.24);
      drawGlow(g, 8.5 * S - rc.camX, 15 * S - rc.camY, 54, "253,210,120", 0.16);
      drawGlow(g, 13.5 * S - rc.camX, 15 * S - rc.camY, 54, "253,210,120", 0.16);
      g.restore();
      return true;
    }
  };

  registerSprites();
})();
