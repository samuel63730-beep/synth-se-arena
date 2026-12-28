/* ============================================================================
   BIOME 4 — DÉSERT DES MIRAGES : ARCHITECTURE, INTÉRIEUR RELAIS, CAVERNE & TEMPLE SOLAIRE (v72 Étape C)
   Enregistré sur window._WE.DESERT_BUILDINGS (relié juste après biome_desert_render.js).
   Couvre :
     - Z0 Porte des Dunes : Porche/arche rocheuse sculptée de la Caverne sous la mesa Sud (14..15,35) ;
     - Z1 Oasis des Palmiers : Relais Caravanier extérieur en adobe [20..27×5..10], double porte (23..24,10) & parvis dégagé ;
     - Z2 Caverne des Sables : Parois gréseuses stratifiées, margelle de la vasque, reliques & Caveau de l'Ambre ;
     - Z3 Grand Erg des Colonnes : Ruines de la Colonnade Engloutie & colonnes solaires/brisées ;
     - Z5 Vallée des Rois Ensevelis : Allée royale d'obélisques pharaoniques, brasiers & margelle du bassin sacré ;
     - Z6 Temple Solaire : Enceinte hypostyle [10..23×6..20], pylônes & portail cérémoniel Ouest, colonnes solaires,
       brasiers sacrés, dallage doré et autel monumental du Boss sand_tiger en (20,13) ;
     - Z7 Relais Caravanier : Intérieur complet en adobe (comptoir aux épices, tapis nomades, table des cartes,
       étal d'amphores & tissus, couchettes nomades, lanternes et double sortie Sud 10..11,19).
   ============================================================================ */
(() => {
  "use strict";
  const WE = window._WE = window._WE || {};
  const T_FLOOR    = WE.T_FLOOR    !== undefined ? WE.T_FLOOR    : 0;
  const T_PATH     = WE.T_PATH     !== undefined ? WE.T_PATH     : 1;
  const T_WALL     = WE.T_WALL     !== undefined ? WE.T_WALL     : 2;
  const T_GRASS    = WE.T_GRASS    !== undefined ? WE.T_GRASS    : 3;
  const T_HAZARD   = WE.T_HAZARD   !== undefined ? WE.T_HAZARD   : 4;
  const T_BRIDGE   = WE.T_BRIDGE   !== undefined ? WE.T_BRIDGE   : 5;
  const T_CAMP     = WE.T_CAMP     !== undefined ? WE.T_CAMP     : 6;
  const T_ALTAR    = WE.T_ALTAR    !== undefined ? WE.T_ALTAR    : 7;
  const T_FOUNTAIN = WE.T_FOUNTAIN !== undefined ? WE.T_FOUNTAIN : 8;
  const T_PASSAGE  = WE.T_PASSAGE  !== undefined ? WE.T_PASSAGE  : 9;
  const TILE_PX    = WE.TILE_PX || 32;

  const EXTRA_SHEETS = ["fd_desert_houses", "fdr_dungeon", "fdr_caves", "fdr_interior"];
  let _sheetsRequested = false;

  function H() {
    return WE._desertRenderHelpers || null;
  }

  function ensureBuildingSheets() {
    if (_sheetsRequested) return;
    const h = H();
    if (h && Array.isArray(h.SHEETS_NEEDED)) {
      for (let i = 0; i < EXTRA_SHEETS.length; i++) {
        if (h.SHEETS_NEEDED.indexOf(EXTRA_SHEETS[i]) === -1) {
          h.SHEETS_NEEDED.push(EXTRA_SHEETS[i]);
        }
      }
    }
    const ta = window.TileAtlas;
    if (!ta || typeof ta.loadFdrSheet !== "function") return;
    _sheetsRequested = true;
    if (typeof ta.registerDesertCoords === "function") ta.registerDesertCoords();
    for (let i = 0; i < EXTRA_SHEETS.length; i++) {
      ta.loadFdrSheet(EXTRA_SHEETS[i]);
    }
  }

  function spr(c2d, key, dx, dy, dw, dh) {
    const h = H();
    if (h && h.spr) return h.spr(c2d, key, dx, dy, dw, dh);
    const a = (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas;
    if (!a || !a.isReady || !a.isReady(key)) return false;
    c2d.imageSmoothingEnabled = false;
    return a.drawTile(c2d, key, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  }

  function sprClean(c2d, key, dx, dy, dw, dh) {
    const h = H();
    if (h && h.sprClean) return h.sprClean(c2d, key, dx, dy, dw, dh);
    return spr(c2d, key, dx, dy, dw, dh);
  }

  function ready(key) {
    const h = H();
    if (h && h.ready) return h.ready(key);
    const a = (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas;
    return Boolean(a && a.isReady && a.isReady(key));
  }

  function tileHash(r, c, salt) {
    const h = H();
    if (h && h.tileHash) return h.tileHash(r, c, salt);
    let v = ((r * 374761393) ^ (c * 668265263) ^ ((salt || 0) * 1442695041)) >>> 0;
    v = Math.imul(v ^ (v >>> 13), 1274126177) >>> 0;
    return (v ^ (v >>> 16)) >>> 0;
  }

  function inBox(r, c, b) {
    return Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  }

  function getCell(session, r, c) {
    const g = session && session.grid;
    if (!g || r < 0 || c < 0 || r >= g.length || c >= g[0].length) return -1;
    return g[r][c];
  }

  function isWallCell(session, r, c) {
    const v = getCell(session, r, c);
    return v === -1 || v === T_WALL;
  }

  function drawShadow(c2d, cx, cy, rx, ry, alpha) {
    c2d.fillStyle = `rgba(38, 20, 8, ${(alpha || 0.28).toFixed(2)})`;
    c2d.beginPath();
    c2d.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c2d.fill();
  }

  function findPropInList(list, r, c) {
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p && p.x === c && p.y === r) return { kind: p.kind, index: i };
    }
    return null;
  }

  /* ==========================================================================
     1. Z0 PORTE DES DUNES : PORCHE / ARCHE ROCHEUSE DE LA CAVERNE (14..15, 34..35)
     ========================================================================== */
  function drawZ0CavernArchWall(c2d, sx, sy, r, c, t, session) {
    const lm = session && session.landmarks;
    const cm = lm && lm.cavernMouth;
    const mr = lm && lm.mesaRect;
    if (!cm || !mr) return false;

    /* Linteau rocheux sculpté au-dessus de la double bouche (c=14..15, r=34) */
    if (r === cm.y - 1 && (c === cm.x0 || c === cm.x1)) {
      const isL = (c === cm.x0);
      spr(c2d, "d4.mesa_fm", sx, sy, TILE_PX, TILE_PX);
      const archKey = isL ? "d4b.carch_tl" : "d4b.carch_tr";
      if (!spr(c2d, archKey, sx, sy + 2, TILE_PX, TILE_PX - 2)) {
        c2d.fillStyle = "#4a2811";
        c2d.fillRect(sx, sy + 10, TILE_PX, TILE_PX - 10);
      }
      /* Clef de voûte pharaonique dorée à la jonction c=14|15 */
      c2d.fillStyle = "#8a5224";
      c2d.fillRect(isL ? sx + 22 : sx, sy + 4, 10, 8);
      c2d.fillStyle = "#f59e0b";
      c2d.fillRect(isL ? sx + 25 : sx, sy + 6, 7, 4);
      return true;
    }

    /* Contreforts gréseux encadrant la bouche de la caverne (c=13 & c=16, r=35) */
    if (r === cm.y && (c === cm.x0 - 1 || c === cm.x1 + 1)) {
      const h = H();
      if (h && h.drawDesertBaseFloor) h.drawDesertBaseFloor(c2d, sx, sy, r, c, (session && session.themeHint) || "desert_erg", session);
      spr(c2d, "d4.mesa_bm", sx, sy, TILE_PX, TILE_PX);
      const isLeftButtress = (c === cm.x0 - 1);
      sprClean(c2d, "d4b.ped_gold", isLeftButtress ? sx + 8 : sx - 4, sy + 6, 28, 26);
      sprClean(c2d, "d4b.cave_rock_a", isLeftButtress ? sx + 6 : sx - 2, sy - 6, 28, 24);
      return true;
    }
    return false;
  }

  function drawZ0CavernArchPassage(c2d, sx, sy, r, c, t, session) {
    const lm = session && session.landmarks;
    const cm = lm && lm.cavernMouth;
    if (!cm || r !== cm.y || (c !== cm.x0 && c !== cm.x1)) return false;

    const isL = (c === cm.x0);
    spr(c2d, "d4.mesa_bm", sx, sy, TILE_PX, TILE_PX);
    /* Seuil dallé de grès ocre s'enfonçant sous la voûte */
    spr(c2d, isL ? "d4b.tstep_l" : "d4b.tstep_r", sx, sy + 8, TILE_PX, 24);
    const archKey = isL ? "d4b.carch_bl" : "d4b.carch_br";
    if (!spr(c2d, archKey, sx, sy, TILE_PX, TILE_PX - 2)) {
      c2d.fillStyle = "#140d09";
      c2d.fillRect(isL ? sx + 8 : sx, sy, TILE_PX - 8, TILE_PX - 4);
    }

    /* Souffle frais turquoise/ambre émanant des profondeurs */
    const pulse = 0.28 + 0.14 * Math.sin(t * 2.6);
    const gx = isL ? sx + TILE_PX : sx;
    const grad = c2d.createRadialGradient(gx, sy + 18, 2, gx, sy + 18, 24);
    grad.addColorStop(0, `rgba(56, 189, 248, ${pulse.toFixed(2)})`);
    grad.addColorStop(0.55, `rgba(245, 158, 11, ${(pulse * 0.5).toFixed(2)})`);
    grad.addColorStop(1, "rgba(56, 189, 248, 0)");
    c2d.save();
    c2d.fillStyle = grad;
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

    const bob = Math.sin(t * 3.2) * 1.6;
    c2d.strokeStyle = "rgba(254, 243, 199, 0.88)";
    c2d.lineWidth = 2.1;
    c2d.lineCap = "round";
    c2d.beginPath();
    c2d.moveTo(sx + 11, sy + 21 - bob);
    c2d.lineTo(sx + 16, sy + 15 - bob);
    c2d.lineTo(sx + 21, sy + 21 - bob);
    c2d.stroke();
    c2d.restore();
    return true;
  }

  /* ==========================================================================
     2. Z1 OASIS DES PALMIERS : RELAIS CARAVANIER EXTÉRIEUR EN ADOBE [20..27×5..10]
     ========================================================================== */
  function drawZ1RelayExteriorWall(c2d, sx, sy, r, c, t, b, session) {
    ensureBuildingSheets();
    if (!ready("d4b.adobe_rtl")) return false;

    const h = H();
    if (h && h.drawDesertBaseFloor) h.drawDesertBaseFloor(c2d, sx, sy, r, c, "desert_oasis", session);

    const isL = (c === b.x0);
    const isR = (c === b.x1);
    const isCenter4 = (c >= b.doorX0 - 1 && c <= b.doorX1 + 1); // c = 22..25

    /* r = 5 : Parapet Nord en adobe + rehausse centrale */
    if (r === b.y0) {
      const k = isL ? "d4b.adobe_rtl" : (isR ? "d4b.adobe_rtr" : "d4b.adobe_rtm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      if (isCenter4) {
        c2d.fillStyle = "rgba(122, 68, 32, 0.35)";
        c2d.fillRect(sx, sy, TILE_PX, 5);
        if (c === b.doorX0 || c === b.doorX1) {
          sprClean(c2d, "d4b.pot_spice_a", sx + 6, sy + 8, 20, 18);
        }
      }
      return true;
    }

    /* r = 6..7 : Terrasse supérieure en adobe avec bassin turquoise (21..22) & cour/puits de lumière (25..26) */
    if (r === b.y0 + 1 || r === b.y0 + 2) {
      const mk = isL ? "d4b.adobe_ml" : (isR ? "d4b.adobe_mr" : "d4b.adobe_mm");
      spr(c2d, mk, sx, sy, TILE_PX, TILE_PX);

      const isTopRow = (r === b.y0 + 1);
      if (c === b.x0 + 1 || c === b.x0 + 2) {
        const pk = isTopRow
          ? (c === b.x0 + 1 ? "d4b.roof_pool_tl" : "d4b.roof_pool_tr")
          : (c === b.x0 + 1 ? "d4b.roof_pool_bl" : "d4b.roof_pool_br");
        spr(c2d, pk, sx, sy, TILE_PX, TILE_PX);
        /* Scintillement de l'eau du bassin de toit */
        const shim = 0.20 + 0.16 * Math.sin(t * 3.1 + c + r);
        c2d.fillStyle = `rgba(224, 247, 255, ${shim.toFixed(2)})`;
        c2d.fillRect(sx + 10, sy + (isTopRow ? 16 : 8), 8, 2);
      } else if (c === b.x1 - 2 || c === b.x1 - 1) {
        const wk = isTopRow
          ? (c === b.x1 - 2 ? "d4b.roof_well_tl" : "d4b.roof_well_tr")
          : (c === b.x1 - 2 ? "d4b.roof_well_bl" : "d4b.roof_well_br");
        spr(c2d, wk, sx, sy, TILE_PX, TILE_PX);
      } else if (c === b.doorX0 || c === b.doorX1) {
        if (isTopRow) {
          spr(c2d, c === b.doorX0 ? "d4b.rug_med_tl" : "d4b.rug_med_tr", sx, sy + 4, TILE_PX, TILE_PX - 4);
        } else {
          spr(c2d, c === b.doorX0 ? "d4b.rug_med_bl" : "d4b.rug_med_br", sx, sy, TILE_PX, TILE_PX - 4);
        }
      }
      return true;
    }

    /* r = 8 : Corniche Sud de la terrasse + Pignon central à degrés au-dessus de l'entrée */
    if (r === b.y1 - 2) {
      const ck = isL ? "d4b.adobe_cfl" : (isR ? "d4b.adobe_cfr" : "d4b.adobe_cfm");
      spr(c2d, ck, sx, sy, TILE_PX, TILE_PX);
      if (c === b.doorX0 - 1) {
        spr(c2d, "d4b.gable_l", sx, sy, TILE_PX, TILE_PX);
      } else if (c === b.doorX0 || c === b.doorX1) {
        spr(c2d, "d4b.gable_m", sx, sy, TILE_PX, TILE_PX);
        sprClean(c2d, "d4b.crest_gold", sx + 3, sy + 4, 26, 20);
      } else if (c === b.doorX1 + 1) {
        spr(c2d, "d4b.gable_r", sx, sy, TILE_PX, TILE_PX);
      }
      return true;
    }

    /* r = 9 : Façade haute en briques d'adobe, moucharabiehs & grand auvent terracotta au-dessus de la porte */
    if (r === b.y1 - 1) {
      const bk = isL ? "d4b.brick_tl" : (isR ? "d4b.brick_tr" : "d4b.brick_tm");
      spr(c2d, bk, sx, sy, TILE_PX, TILE_PX);
      if (c === b.x0 || c === b.x1) {
        sprClean(c2d, "d4b.win_arch", sx + 4, sy + 6, 24, 20);
      } else if (c === b.x0 + 1 || c === b.x1 - 1) {
        sprClean(c2d, "d4b.win_mouch_a", sx + 4, sy + 5, 24, 20);
      } else if (c === b.doorX0 - 1 || c === b.doorX1 + 1) {
        sprClean(c2d, "d4b.win_mouch_b", sx + 4, sy + 6, 24, 20);
      } else if (c === b.doorX0 || c === b.doorX1) {
        const isDoorL = (c === b.doorX0);
        sprClean(c2d, "d4b.win_mouch_c", sx + 4, sy + 2, 24, 14);
        /* Auvent marchand rayé surplombant la double porte */
        spr(c2d, isDoorL ? "d4b.stall_wide_l" : "d4b.stall_wide_r", sx, sy + 14, TILE_PX, 20);
      }
      return true;
    }

    /* r = 10 : Soubassement de façade en adobe (c=20..22 et 25..27) + étals d'épices/amphores encadrant la porte */
    if (r === b.y1) {
      const wk = isL ? "d4b.brick_bl" : (isR ? "d4b.brick_br" : "d4b.brick_bm");
      spr(c2d, wk, sx, sy, TILE_PX, TILE_PX);
      if (c === b.x0 + 1 || c === b.x1 - 1) {
        sprClean(c2d, "d4b.win_mouch_b", sx + 4, sy + 3, 24, 18);
      } else if (c === b.doorX0 - 1) {
        drawShadow(c2d, sx + 17, sy + 28, 13, 4, 0.25);
        sprClean(c2d, "d4b.awning_sm_a", sx + 3, sy + 1, 26, 28);
        sprClean(c2d, "d4b.sack_spice", sx + 14, sy + 14, 16, 16);
      } else if (c === b.doorX1 + 1) {
        drawShadow(c2d, sx + 15, sy + 28, 13, 4, 0.25);
        sprClean(c2d, "d4b.awning_sm_b", sx + 3, sy + 2, 26, 26);
        sprClean(c2d, "d4b.pot_spice_b", sx + 3, sy + 12, 18, 18);
      } else if (isL || isR) {
        sprClean(c2d, isL ? "d4b.pot_spice_a" : "d4b.sack_grain", sx + 7, sy + 12, 18, 16);
      }
      return true;
    }
    return false;
  }

  function drawZ1RelayDoorPassage(c2d, sx, sy, r, c, t, session) {
    const lm = session && session.landmarks;
    const b = lm && lm.relayBuilding;
    if (!b || r !== b.doorY || (c !== b.doorX0 && c !== b.doorX1)) return false;

    ensureBuildingSheets();
    const isL = (c === b.doorX0);
    spr(c2d, "d4b.brick_bm", sx, sy, TILE_PX, TILE_PX);
    spr(c2d, "d4b.steps_adobe", sx, sy + 16, TILE_PX, 16);

    const doorKey = isL ? "d4b.hdoor_l" : "d4b.hdoor_r";
    if (!spr(c2d, doorKey, sx, sy - 4, TILE_PX, TILE_PX + 4)) {
      spr(c2d, isL ? "interior.fdr.frame.wood.door_l" : "interior.fdr.frame.wood.door_r", sx, sy, TILE_PX, TILE_PX);
    }

    /* Halo accueillant des lanternes intérieures + flèche d'entrée */
    const pulse = 0.36 + 0.20 * Math.sin(t * 2.9);
    c2d.save();
    c2d.fillStyle = `rgba(253, 224, 71, ${(pulse * 0.42).toFixed(2)})`;
    c2d.fillRect(sx + (isL ? 6 : 2), sy + 6, TILE_PX - 8, TILE_PX - 8);
    const bob = Math.sin(t * 3.3) * 1.5;
    c2d.strokeStyle = "rgba(254, 249, 195, 0.88)";
    c2d.lineWidth = 2.0;
    c2d.lineCap = "round";
    c2d.beginPath();
    c2d.moveTo(sx + 11, sy + 22 - bob);
    c2d.lineTo(sx + 16, sy + 16 - bob);
    c2d.lineTo(sx + 21, sy + 22 - bob);
    c2d.stroke();
    c2d.restore();
    return true;
  }

  /* ==========================================================================
     3. Z2 CAVERNE DES SABLES : PAROIS GRÉSEUSES, VASQUE, RELIQUES & CAVEAU DE L'AMBRE
     ========================================================================== */
  function isAmberVaultFloor(r, c, session) {
    const lm = session && session.landmarks;
    const ac = (lm && lm.amberCenter) || { x: 21, y: 9 };
    const dx = (c - ac.x) / 3.5;
    const dy = (r - ac.y) / 3.6;
    return (dx * dx + dy * dy) <= 1.0;
  }

  function isAdjacentToWater(session, r, c) {
    return getCell(session, r - 1, c) === T_HAZARD ||
           getCell(session, r + 1, c) === T_HAZARD ||
           getCell(session, r, c - 1) === T_HAZARD ||
           getCell(session, r, c + 1) === T_HAZARD;
  }

  function drawCaverneGround(c2d, sx, sy, r, c, tile, nb, rc) {
    ensureBuildingSheets();
    const session = rc && rc.session;
    const lm = session && session.landmarks;
    const h = H();
    if (!ready("d4.ochre_0") || !ready("d4.ps_c_tl")) return false;

    const th = tileHash(r, c, 947);
    spr(c2d, (th % 4 === 0) ? "d4.ochre_1" : "d4.ochre_0", sx, sy, TILE_PX, TILE_PX);
    c2d.fillStyle = "rgba(18, 12, 8, 0.24)";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

    if (tile === T_HAZARD) {
      if (h && h.drawOasisWater) h.drawOasisWater(c2d, sx, sy, r, c, rc.t, nb, "desert_caverne", session);
      return true;
    }
    if (tile === T_BRIDGE) {
      if (h && h.drawDesertBridge) h.drawDesertBridge(c2d, sx, sy, r, c, rc.t, nb, "desert_caverne", session);
      return true;
    }

    const ac = (lm && lm.amberCenter) || { x: 21, y: 9 };
    if (tile === T_FLOOR && isAmberVaultFloor(r, c, session) && ready("d4b.tfloor_0")) {
      c2d.save();
      c2d.globalAlpha = 0.84;
      const centerSpot = (c === ac.x && (r === ac.y - 1 || r === ac.y || r === ac.y + 2));
      const fk = centerSpot ? "d4b.tfloor_orn_a" : ((th & 1) ? "d4b.tfloor_1" : "d4b.tfloor_worn");
      spr(c2d, fk, sx, sy, TILE_PX, TILE_PX);
      c2d.restore();
      if (c === ac.x && r === ac.y) {
        sprClean(c2d, "d4b.crest_gold", sx + 4, sy + 6, 24, 20);
      }
    }

    if (tile === T_PATH || tile === T_PASSAGE || tile === T_FOUNTAIN) {
      if (h && h.drawDesertPath) h.drawDesertPath(c2d, sx, sy, r, c, nb, "desert_caverne", session);
    }

    /* Margelle minérale gréseuse le long du ruisseau souterrain */
    if ((tile === T_FLOOR || tile === T_PATH) && isAdjacentToWater(session, r, c) && ready("d4b.cave_rim")) {
      c2d.save();
      c2d.globalAlpha = 0.55;
      sprClean(c2d, (th & 1) ? "d4b.cave_rim" : "d4.peb_a", sx + 3, sy + 3, 26, 26);
      c2d.restore();
    }

    /* Seuil rocheux sculpté dynamique à la double sortie Sud-Ouest */
    const ex = (lm && lm.cavernExit) || { x0: 7, x1: 8, y: 25 };
    if (tile === T_PASSAGE && (c === ex.x0 || c === ex.x1)) {
      const isL = (c === ex.x0);
      spr(c2d, isL ? "d4b.tstep_l" : "d4b.tstep_r", sx, sy + 8, TILE_PX, 24);
      sprClean(c2d, isL ? "d4b.carch_open_l" : "d4b.carch_open_r", sx, sy, TILE_PX, TILE_PX);
    }
    return true;
  }

  function drawCaverneWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    ensureBuildingSheets();
    if (!ready("d4.cwall_bm")) return false;

    const lm = session && session.landmarks;
    const prop = lm ? findPropInList(lm.cavernProps, r, c) : null;
    const th = tileHash(r, c, 947);

    if (prop) {
      spr(c2d, (th % 4 === 0) ? "d4.ochre_1" : "d4.ochre_0", sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "rgba(18, 12, 8, 0.24)";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

      if (prop.kind === "brazier") {
        drawShadow(c2d, sx + 16, sy + 28, 12, 4.5);
        const f = Math.floor((t || 0) * 6.0 + prop.index) & 3;
        if (!sprClean(c2d, "d4b.cbraz_" + f, sx, sy - 2, 32, 30)) {
          sprClean(c2d, "d4.braz_" + f, sx, sy - 4, 32, 32);
        }
        return true;
      }
      if (prop.kind === "obelisk") {
        /* Relique pharaonique d'Ambre (16, 6) */
        drawShadow(c2d, sx + 16, sy + 28, 13, 5);
        sprClean(c2d, "d4b.ped_ruby", sx, sy + 2, 32, 28);
        sprClean(c2d, "d4b.col_solar", sx, sy - 34, 32, 44);
        sprClean(c2d, "d4b.crest_solar", sx + 4, sy - 44, 24, 18);
        return true;
      }
      if (prop.kind === "stalagmite") {
        drawShadow(c2d, sx + 16, sy + 28, 14, 5);
        if (c >= 16 && ready("d4b.amber_crys_a")) {
          /* Cristaux d'ambre brut du Caveau Est (23, 13) */
          sprClean(c2d, "d4b.amber_col_a", sx, sy - 4, 32, 32);
          sprClean(c2d, "d4b.amber_crys_a", sx + 1, sy - 30, 30, 52);
        } else {
          /* Stalagmite humide & cristaux turquoise près de la Vasque Ouest (5, 8) */
          sprClean(c2d, "d4.cbutte", sx - 8, sy - 30, 48, 58);
          sprClean(c2d, "d4b.amber_crys_b", sx + 6, sy - 10, 22, 38);
        }
        return true;
      }
    }

    /* Parois gréseuses stratifiées + veines d'ambre dans la chambre Est (c >= 15, r <= 17) */
    const s2W = isWallCell(session, r + 2, c);
    const inAmberChamber = (c >= 15 && r >= 2 && r <= 17);

    if (!sW) {
      if (!wW || !eW) {
        spr(c2d, "d4.ochre_0", sx, sy, TILE_PX, TILE_PX);
        c2d.fillStyle = "rgba(18, 12, 8, 0.24)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      }
      const bk = (!wW && eW) ? "d4.cwall_bl" : ((wW && !eW) ? "d4.cwall_br" : "d4.cwall_bm");
      spr(c2d, bk, sx, sy, TILE_PX, TILE_PX);
      if (inAmberChamber && (th % 4 === 0) && ready("d4b.amber_col_b")) {
        c2d.save();
        c2d.globalAlpha = 0.78;
        sprClean(c2d, (th & 4) ? "d4b.amber_col_a" : "d4b.amber_col_b", sx + 2, sy + 1, 28, 28);
        c2d.restore();
      }
      return true;
    }

    if (!s2W) {
      if (!wW || !eW) {
        spr(c2d, "d4.ochre_0", sx, sy, TILE_PX, TILE_PX);
        c2d.fillStyle = "rgba(18, 12, 8, 0.24)";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      }
      const fk = (!wW && eW) ? "d4.cwall_fl" : ((wW && !eW) ? "d4.cwall_fr" : "d4.cwall_fm");
      spr(c2d, fk, sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "#1a130e";
      c2d.fillRect(sx, sy, TILE_PX, 4);
      return true;
    }

    c2d.fillStyle = "#18110c";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    if (!wW) { c2d.fillStyle = "#5c4932"; c2d.fillRect(sx, sy, 5, TILE_PX); }
    if (!eW) { c2d.fillStyle = "#5c4932"; c2d.fillRect(sx + TILE_PX - 5, sy, 5, TILE_PX); }
    if (!nW) { c2d.fillStyle = "#5c4932"; c2d.fillRect(sx, sy, TILE_PX, 5); }
    if ((!wW || !eW || !nW) && (th % 5 === 0)) {
      sprClean(c2d, (th & 1) ? "d4b.cave_rock_a" : "d4b.cave_rock_b", sx + 2, sy + 4, 28, 22);
    }
    return true;
  }

  /* ==========================================================================
     4. MONUMENTS PHARAONIQUES : Z3 COLONNADE, Z5 ALLÉE D'OBÉLISQUES & Z6 TEMPLE SOLAIRE
     ========================================================================== */
  function drawMonumentalColumn(c2d, sx, sy, r, c, theme, broken) {
    drawShadow(c2d, sx + 16, sy + 28, 14, 5.5, 0.30);
    if (broken && ready("d4b.ruin_stump_a")) {
      sprClean(c2d, "d4b.ped_gold", sx, sy + 1, 32, 30);
      sprClean(c2d, ((r + c) & 1) ? "d4b.ruin_stump_a" : "d4b.ruin_stump_b", sx + 2, sy - 18, 28, 30);
      return true;
    }
    const pedKey = (theme === "desert_temple")
      ? (((r + c) & 1) ? "d4b.ped_ruby" : "d4b.ped_lapis")
      : "d4b.ped_gold";
    sprClean(c2d, pedKey, sx, sy + 2, 32, 28);
    sprClean(c2d, "d4.pillar_s", sx, sy - 42, 32, 68);
    const capKey = (theme === "desert_temple") ? "d4b.col_solar" : "d4b.col_gold";
    sprClean(c2d, capKey, sx + 1, sy - 50, 30, 32);
    return true;
  }

  function drawPharaonicObelisk(c2d, sx, sy, r, c, t, index) {
    drawShadow(c2d, sx + 16, sy + 28, 14, 5.5, 0.32);
    const useLapis = ((index + c) & 1) === 0;
    sprClean(c2d, useLapis ? "d4b.ped_lapis" : "d4b.ped_ruby", sx, sy + 2, 32, 28);
    sprClean(c2d, "d4.pillar_s", sx + 1, sy - 40, 30, 64);
    sprClean(c2d, useLapis ? "d4b.col_lapis" : "d4b.col_solar", sx + 1, sy - 48, 30, 38);

    /* Pyramidion d'or poli coiffant l'obélisque + reflet solaire */
    const gleam = 0.78 + 0.20 * Math.sin((t || 0) * 2.5 + index);
    c2d.save();
    c2d.fillStyle = "#d97706";
    c2d.beginPath();
    c2d.moveTo(sx + 16, sy - 60);
    c2d.lineTo(sx + 26, sy - 45);
    c2d.lineTo(sx + 6,  sy - 45);
    c2d.closePath();
    c2d.fill();
    c2d.fillStyle = `rgba(254, 240, 138, ${gleam.toFixed(2)})`;
    c2d.beginPath();
    c2d.moveTo(sx + 16, sy - 60);
    c2d.lineTo(sx + 16, sy - 45);
    c2d.lineTo(sx + 6,  sy - 45);
    c2d.closePath();
    c2d.fill();
    c2d.restore();
    return true;
  }

  function drawPharaonicBrazier(c2d, sx, sy, t, index) {
    drawShadow(c2d, sx + 16, sy + 28, 12, 4.5, 0.30);
    const f = Math.floor((t || 0) * 6.4 + index) & 3;
    if (!sprClean(c2d, "d4b.tbraz_" + f, sx, sy - 12, 32, 42)) {
      sprClean(c2d, "d4.braz_" + f, sx, sy - 4, 32, 32);
    }
    return true;
  }

  /* Enceinte hypostyle [2..15×6..20] & Portail Cérémoniel Est (x=15, y=12..14) du Temple Solaire Z6 */
  function drawZ6TempleWall(c2d, sx, sy, r, c, t, tw, session) {
    ensureBuildingSheets();
    if (!ready("d4b.twall_frz_a")) return false;

    const h = H();
    if (h && h.drawDesertBaseFloor) h.drawDesertBaseFloor(c2d, sx, sy, r, c, "desert_temple", session);

    const sW = isWallCell(session, r + 1, c);
    const nW = isWallCell(session, r - 1, c);
    const wW = isWallCell(session, r, c - 1);
    const eW = isWallCell(session, r, c + 1);
    const even = ((c + r) & 1) === 0;
    const eastOpen = (tw.portalSide === "east");
    const portalCol = eastOpen ? tw.x1 : tw.x0;

    /* 1. Pylônes monumentaux encadrant le portail cérémoniel (y = 12..14) */
    if (c === portalCol) {
      if (r === 11) {
        spr(c2d, "d4b.twall_frz_a", sx, sy, TILE_PX, TILE_PX);
        sprClean(c2d, "d4b.crest_solar", sx + 4, sy + 4, 24, 20);
        return true;
      }
      if (r === 15) {
        spr(c2d, "d4b.twall_top_a", sx, sy, TILE_PX, TILE_PX);
        sprClean(c2d, "d4b.crest_gold", sx + 5, sy + 6, 22, 18);
        return true;
      }
      if (r === tw.y1) {
        spr(c2d, "d4b.twall_frz_a", sx, sy, TILE_PX, TILE_PX);
        return true;
      }
      if (r === tw.y0) {
        spr(c2d, eastOpen ? "d4b.tpylon_tr" : "d4b.tpylon_tl", sx, sy, TILE_PX, TILE_PX);
        return true;
      }
      spr(c2d, eastOpen ? (even ? "d4b.tpylon_br" : "d4b.tpylon_tr") : (even ? "d4b.tpylon_bl" : "d4b.tpylon_tl"), sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    /* 2. Mur du Saint des Saints opposé au portail (derrière l'autel du Boss) */
    if (eastOpen ? (c <= tw.x0 + 1 && r >= 9 && r <= 17) : (c >= tw.x1 - 1 && r >= 9 && r <= 17)) {
      const innerSanctumCol = eastOpen ? (tw.x0 + 1) : (tw.x1 - 1);
      if (c === innerSanctumCol) {
        spr(c2d, even ? "d4b.twall_frz_a" : "d4b.twall_frz_b", sx, sy, TILE_PX, TILE_PX);
        if (r === 11 || r === 15) {
          sprClean(c2d, "d4b.font_gold", sx, sy, TILE_PX, TILE_PX);
        } else if (r === 13) {
          sprClean(c2d, "d4b.crest_solar", sx + 2, sy + 4, 28, 22);
        }
        return true;
      }
      spr(c2d, eastOpen ? ((r & 1) ? "d4b.tpylon_bl" : "d4b.tpylon_tl") : ((r & 1) ? "d4b.tpylon_br" : "d4b.tpylon_tr"), sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    /* 3. Faces Sud exposées (r = 8 face à la salle hypostyle, r = 20 face à la douve Sud) */
    if (!sW) {
      const fk = ((c % 3) === 0) ? "d4b.twall_frz_c" : (even ? "d4b.twall_frz_a" : "d4b.twall_frz_b");
      spr(c2d, fk, sx, sy, TILE_PX, TILE_PX);
      if (r === 8 && (c === 6 || c === 11)) {
        sprClean(c2d, c === 6 ? "d4b.crest_solar" : "d4b.crest_gold", sx + 4, sy + 4, 24, 20);
      }
      return true;
    }

    /* 4. Rangée supérieure juste au-dessus d'une face Sud (r = 7 et r = 19) */
    if (!isWallCell(session, r + 2, c)) {
      spr(c2d, even ? "d4b.twall_top_a" : "d4b.twall_top_b", sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    /* 5. Couronnements Nord (r = 6 face à la douve Nord, r = 18 parapet intérieur Sud) */
    if (!nW || r === tw.y0 || r === 18) {
      spr(c2d, (c === tw.x1) ? "d4b.tpylon_tr" : (even ? "d4b.twall_top_c" : "d4b.tpylon_tl"), sx, sy, TILE_PX, TILE_PX);
      if (!wW) { c2d.fillStyle = "rgba(92, 52, 18, 0.45)"; c2d.fillRect(sx, sy, 4, TILE_PX); }
      if (!eW) { c2d.fillStyle = "rgba(92, 52, 18, 0.45)"; c2d.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX); }
      return true;
    }

    spr(c2d, even ? "d4b.tpylon_bl" : "d4b.tpylon_br", sx, sy, TILE_PX, TILE_PX);
    return true;
  }

  /* Dallage sacré du Temple Solaire Z6 + Portail Cérémoniel (Est x=15 ou Ouest) */
  function drawZ6TempleGround(c2d, sx, sy, r, c, tile, nb, rc) {
    ensureBuildingSheets();
    const session = rc && rc.session;
    const lm = session && session.landmarks;
    if (!lm || !lm.templeWalls || !ready("d4b.tfloor_0")) return false;

    const tw = lm.templeWalls;
    const eastOpen = (tw.portalSide === "east");
    const portalCol = eastOpen ? tw.x1 : tw.x0;

    if (c === portalCol && r >= 12 && r <= 14) {
      spr(c2d, "d4b.tfloor_orn_a", sx, sy, TILE_PX, TILE_PX);
      spr(c2d, (r === 13) ? "d4b.tstep_l" : "d4b.tstep_r", sx, sy, TILE_PX, TILE_PX);
      if (r === 12) {
        c2d.fillStyle = "rgba(42, 22, 8, 0.24)";
        c2d.fillRect(sx, sy, TILE_PX, 7);
      }
      return true;
    }

    if (lm.templeFloor && inBox(r, c, lm.templeFloor)) {
      const tf = lm.templeFloor;
      const th = tileHash(r, c, 409);
      const isPerimeter = (c === tf.x0 || c === tf.x1 || r === tf.y0 || r === tf.y1);
      const isDais = eastOpen
        ? (c >= tf.x0 && c <= tf.x0 + 2 && r >= 12 && r <= 14)
        : (c >= tf.x1 - 2 && c <= tf.x1 && r >= 12 && r <= 14);
      const aisleC0 = eastOpen ? (tf.x0 + 3) : tf.x0;
      const aisleC1 = eastOpen ? tf.x1 : (tf.x1 - 3);
      const isAisle = (r >= 12 && r <= 14 && c >= aisleC0 && c <= aisleC1);

      if (isDais) {
        spr(c2d, "d4b.tdais_a", sx, sy, TILE_PX, TILE_PX);
        spr(c2d, ((r + c) & 1) ? "d4b.tfloor_orn_a" : "d4b.tfloor_orn_b", sx + 2, sy + 2, TILE_PX - 4, TILE_PX - 4);
      } else if (isAisle) {
        spr(c2d, (r === 13) ? "d4b.tfloor_orn_b" : "d4b.tfloor_orn_a", sx, sy, TILE_PX, TILE_PX);
        if (r === 13 && ready("d4b.rug_run_m")) {
          const rk = (c === aisleC0) ? "d4b.rug_run_l" : ((c === aisleC1) ? "d4b.rug_run_r" : "d4b.rug_run_m");
          spr(c2d, rk, sx, sy + 2, TILE_PX, TILE_PX - 4);
        }
      } else if (isPerimeter) {
        spr(c2d, ((r + c) & 1) ? "d4b.tfloor_orn_a" : "d4b.tfloor_0", sx, sy, TILE_PX, TILE_PX);
      } else {
        const idx = th % 5;
        spr(c2d, "d4b.tfloor_" + idx, sx, sy, TILE_PX, TILE_PX);
      }
      return true;
    }
    return false;
  }

  /* Autel Solaire Monumental du Boss sand_tiger en (20, 13) */
  function drawBossAltar(c2d, sx, sy, bossAlive, t) {
    ensureBuildingSheets();
    const pulse = 0.52 + 0.36 * Math.sin((t || 0) * 3.1);

    c2d.save();
    drawShadow(c2d, sx + 16, sy + 22, 26, 12, 0.34);

    /* Halo solaire / oasis sacré sous le sanctuaire */
    const aura = c2d.createRadialGradient(sx + 16, sy + 16, 4, sx + 16, sy + 16, 30);
    if (bossAlive) {
      aura.addColorStop(0, `rgba(254, 240, 138, ${(0.45 + 0.25 * pulse).toFixed(2)})`);
      aura.addColorStop(0.55, `rgba(245, 158, 11, ${(0.24 + 0.14 * pulse).toFixed(2)})`);
      aura.addColorStop(1, "rgba(245, 158, 11, 0)");
    } else {
      aura.addColorStop(0, "rgba(186, 230, 253, 0.45)");
      aura.addColorStop(0.6, "rgba(56, 189, 248, 0.20)");
      aura.addColorStop(1, "rgba(56, 189, 248, 0)");
    }
    c2d.fillStyle = aura;
    c2d.beginPath();
    c2d.arc(sx + 16, sy + 16, 30, 0, Math.PI * 2);
    c2d.fill();

    if (ready("d4b.solar_dais") && ready("d4b.solar_altar")) {
      sprClean(c2d, "d4b.solar_dais", sx - 10, sy - 8, 52, 42);
      sprClean(c2d, "d4b.solar_altar", sx - 8, sy - 14, 48, 34);
      sprClean(c2d, "d4b.crest_solar", sx + 4, sy - 18, 24, 18);
    } else {
      c2d.fillStyle = "#b4783c";
      c2d.fillRect(sx - 4, sy - 2, TILE_PX + 8, TILE_PX + 4);
      c2d.fillStyle = "#f59e0b";
      c2d.fillRect(sx + 2, sy + 2, TILE_PX - 4, TILE_PX - 4);
    }

    /* Anneau runique solaire tournant */
    c2d.strokeStyle = bossAlive
      ? `rgba(253, 224, 71, ${(0.55 + 0.35 * pulse).toFixed(2)})`
      : "rgba(56, 189, 248, 0.72)";
    c2d.lineWidth = 1.9;
    c2d.beginPath();
    c2d.arc(sx + 16, sy + 15, 14, 0, Math.PI * 2);
    c2d.stroke();
    c2d.restore();
    return true;
  }

  /* Décors architecturaux au sol (Z1 parvis Relais, Z3 Colonnade Engloutie, Z5 Allée des Obélisques) */
  function drawGroundDecal(c2d, sx, sy, r, c, tile, theme, session) {
    ensureBuildingSheets();
    const lm = session && session.landmarks;

    /* Z1 : Tapis d'accueil tissé dynamique devant la double porte du Relais Caravanier */
    if (theme === "desert_oasis" && lm && lm.relayBuilding && ready("d4b.rug_run_l")) {
      const rb = lm.relayBuilding;
      if (r === rb.doorY + 1 && (c === rb.doorX0 || c === rb.doorX1)) {
        spr(c2d, c === rb.doorX0 ? "d4b.rug_run_l" : "d4b.rug_run_r", sx, sy + 2, TILE_PX, TILE_PX - 6);
        return true;
      }
    }

    /* Z3 : Dallage antique ensablé de la Colonnade en L au Sud-Ouest */
    if (theme === "desert_erg" && (tile === T_FLOOR || tile === T_PATH) && ready("d4b.tfloor_worn")) {
      const inSouthWing = (c >= 9 && c <= 17 && r >= 26 && r <= 34);
      const inWestWing  = (c >= 9 && c <= 17 && r >= 20 && r <= 26);
      if (inSouthWing || inWestWing) {
        const th = tileHash(r, c, 613);
        c2d.save();
        if (c === 13 && (r === 29 || r === 30)) {
          c2d.globalAlpha = 0.88;
          spr(c2d, "d4b.tfloor_orn_a", sx, sy, TILE_PX, TILE_PX);
          if (r === 29) sprClean(c2d, "d4b.crest_gold", sx + 4, sy + 6, 24, 20);
        } else if ((th % 5) !== 0) {
          c2d.globalAlpha = 0.72;
          spr(c2d, (th & 1) ? "d4b.tfloor_worn" : "d4b.tfloor_2", sx, sy + 1, TILE_PX, TILE_PX - 2);
        }
        c2d.restore();
        return true;
      }
    }

    /* Z5 : Voie sacrée Est->Ouest des Obélisques & margelles des deux canaux royaux */
    if (theme === "desert_vallee" && ready("d4b.tfloor_1")) {
      if (c >= 17 && c <= 20 && r >= 17 && r <= 19 && (tile === T_FLOOR || tile === T_PATH)) {
        spr(c2d, ((r + c) & 1) ? "d4b.tfloor_orn_a" : "d4b.tfloor_orn_b", sx, sy, TILE_PX, TILE_PX);
        return true;
      }
      if (tile === T_PATH && r === 18 && c >= 8 && c <= 29) {
        c2d.save();
        c2d.globalAlpha = 0.68;
        spr(c2d, (c & 1) ? "d4b.tfloor_1" : "d4b.tfloor_3", sx, sy + 2, TILE_PX, TILE_PX - 4);
        c2d.restore();
        return true;
      }
      if (tile === T_FLOOR && c >= 11 && c <= 26 && r >= 10 && r <= 26 && isAdjacentToWater(session, r, c)) {
        c2d.save();
        c2d.globalAlpha = 0.60;
        spr(c2d, "d4b.tfloor_worn", sx + 2, sy + 2, TILE_PX - 4, TILE_PX - 4);
        c2d.restore();
        return true;
      }
    }
    return false;
  }

  /* Dispatch principal des murs & monuments extérieurs (Z0, Z1, Z3, Z4, Z5, Z6) */
  function drawWallTile(c2d, sx, sy, r, c, t, nW, sW, wW, eW, theme, session) {
    ensureBuildingSheets();
    const lm = session && session.landmarks;
    const h = H();

    if (lm && lm.cavernMouth && drawZ0CavernArchWall(c2d, sx, sy, r, c, t, session)) {
      return true;
    }

    if (theme === "desert_oasis" && lm && lm.relayBuilding && inBox(r, c, lm.relayBuilding)) {
      return drawZ1RelayExteriorWall(c2d, sx, sy, r, c, t, lm.relayBuilding, session);
    }

    if (theme === "desert_temple" && lm && lm.templeWalls && inBox(r, c, lm.templeWalls)) {
      const tp = findPropInList(lm.templePillars, r, c) || findPropInList(lm.braziers, r, c);
      if (!tp) {
        return drawZ6TempleWall(c2d, sx, sy, r, c, t, lm.templeWalls, session);
      }
    }

    /* Colonnes antiques, obélisques pharaoniques & brasiers dorés (Z3 / Z4 / Z5 / Z6) */
    if (lm && ready("d4b.ped_gold")) {
      let prop = null;
      if (theme === "desert_erg") prop = findPropInList(lm.ruinPillars, r, c);
      else if (theme === "desert_canyon") prop = findPropInList(lm.canyonProps, r, c);
      else if (theme === "desert_vallee") prop = findPropInList(lm.royalObelisks, r, c);
      else if (theme === "desert_temple") {
        prop = findPropInList(lm.templePillars, r, c) || findPropInList(lm.braziers, r, c);
      }

      if (prop && (prop.kind === "pillar" || prop.kind === "obelisk" || prop.kind === "brazier")) {
        if (theme === "desert_temple" && lm.templeFloor && inBox(r, c, lm.templeFloor)) {
          drawZ6TempleGround(c2d, sx, sy, r, c, T_FLOOR, null, { session, t });
        } else if (h && h.drawDesertBaseFloor) {
          h.drawDesertBaseFloor(c2d, sx, sy, r, c, theme, session);
          drawGroundDecal(c2d, sx, sy, r, c, T_FLOOR, theme, session);
        }
        if (prop.kind === "obelisk") {
          return drawPharaonicObelisk(c2d, sx, sy, r, c, t, prop.index);
        }
        if (prop.kind === "pillar") {
          const isBroken = (theme === "desert_erg" && ((prop.index & 1) === 1));
          return drawMonumentalColumn(c2d, sx, sy, r, c, theme, isBroken);
        }
        if (prop.kind === "brazier") {
          return drawPharaonicBrazier(c2d, sx, sy, t, prop.index);
        }
      }
    }
    return false;
  }

  function drawGroundTile(c2d, sx, sy, r, c, tile, nb, rc, theme) {
    if (theme === "desert_temple") {
      return drawZ6TempleGround(c2d, sx, sy, r, c, tile, nb, rc);
    }
    return false;
  }

  function drawPassage(c2d, sx, sy, r, c, t, theme, session) {
    const lm = session && session.landmarks;
    if (lm && lm.cavernMouth && drawZ0CavernArchPassage(c2d, sx, sy, r, c, t, session)) return true;
    if (theme === "desert_oasis") return drawZ1RelayDoorPassage(c2d, sx, sy, r, c, t, session);
    return false;
  }

  /* ==========================================================================
     5. Z7 RELAIS CARAVANIER : INTÉRIEUR COMPLET EN ADOBE (22×22, SORTIE 10..11,19)
     ========================================================================== */
  function drawRelaisGround(c2d, sx, sy, r, c, tile, session) {
    ensureBuildingSheets();

    /* Dallage frais en terre cuite & pierre blonde */
    const stoneKey = ((r + c) & 1) ? "interior.fdr.floor.stone.1" : "interior.fdr.floor.stone.0";
    if (!spr(c2d, stoneKey, sx, sy, TILE_PX, TILE_PX)) {
      c2d.fillStyle = ((r + c) & 1) ? "#cfa775" : "#c29966";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }
    /* Patine chaude d'adobe */
    c2d.fillStyle = "rgba(217, 154, 84, 0.14)";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

    /* Grand tapis nomade à franges dorées sur l'allée centrale [9..12 × 10..17] */
    if (c >= 9 && c <= 12 && r >= 10 && r <= 17) {
      if (ready("d4b.rug_mm")) {
        const colTag = (c === 9) ? "l" : ((c === 12) ? "r" : "m");
        const rowTag = (r === 10) ? "t" : ((r === 17) ? "b" : "m");
        spr(c2d, "d4b.rug_" + rowTag + colTag, sx, sy, TILE_PX, TILE_PX);
      } else {
        const rl = c === 9 ? "l" : (c === 12 ? "r" : "");
        const tb = r === 10 ? "t" : (r === 17 ? "b" : "");
        spr(c2d, "interior.fdr.carpet.amber." + ((tb + rl) || "c"), sx, sy, TILE_PX, TILE_PX);
      }
      return true;
    }

    /* Médaillon tissé doré devant le comptoir aux épices (c=10..11, r=8..9) */
    if (c >= 10 && c <= 11 && r >= 8 && r <= 9 && ready("d4b.rug_med_tl")) {
      const mk = (r === 8)
        ? (c === 10 ? "d4b.rug_med_tl" : "d4b.rug_med_tr")
        : (c === 10 ? "d4b.rug_med_bl" : "d4b.rug_med_br");
      spr(c2d, mk, sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    /* Tapis kilim latéraux au pied des couchettes nomades (r=15, c=3..5 et c=16..18) */
    if (r === 15 && ready("d4b.rug_run_m")) {
      if (c >= 3 && c <= 5) {
        const k = (c === 3) ? "d4b.rug_run_l" : ((c === 5) ? "d4b.rug_run_r" : "d4b.rug_run_m");
        spr(c2d, k, sx, sy + 2, TILE_PX, TILE_PX - 4);
      } else if (c >= 16 && c <= 18) {
        const k = (c === 16) ? "d4b.rug_run_l" : ((c === 18) ? "d4b.rug_run_r" : "d4b.rug_run_m");
        spr(c2d, k, sx, sy + 2, TILE_PX, TILE_PX - 4);
      }
    }

    /* Tapis de seuil à la double sortie Sud (c=10..11, r=19) */
    if (tile === T_PASSAGE && (c === 10 || c === 11)) {
      const isL = (c === 10);
      spr(c2d, isL ? "d4b.steps_adobe" : "d4b.steps_adobe", sx, sy, TILE_PX, TILE_PX);
      spr(c2d, isL ? "interior.fdr.exit_mat.l" : "interior.fdr.exit_mat.r", sx, sy, TILE_PX, TILE_PX);
    }
    return true;
  }

  function drawRelaisDecal(c2d, sx, sy, r, c) {
    ensureBuildingSheets();
    /* Petits tapis sous la table des cartes (4..5, 11) et l'étal d'amphores (16..17, 11) */
    if (r === 11 && ready("d4b.rug_run_l")) {
      if (c === 4 || c === 16) spr(c2d, "d4b.rug_run_l", sx, sy + 4, TILE_PX, 22);
      else if (c === 5 || c === 17) spr(c2d, "d4b.rug_run_r", sx, sy + 4, TILE_PX, 22);
    }
  }

  function drawRelaisRelief(c2d, sx, sy, r, c, tile, rc) {
    if (tile !== T_PASSAGE) return false;
    const t = (rc && rc.t) || 0;
    const pulse = 0.5 + 0.35 * Math.sin(t * 2.8);
    const isL = (c === 10);

    c2d.save();
    /* Cône de lumière dorée de l'oasis filtrant par la double porte Sud */
    const cone = c2d.createLinearGradient(sx, sy + TILE_PX, sx, sy - 10);
    cone.addColorStop(0, `rgba(254, 243, 199, ${(0.52 + 0.14 * pulse).toFixed(2)})`);
    cone.addColorStop(0.6, `rgba(245, 158, 11, ${(0.20 + 0.08 * pulse).toFixed(2)})`);
    cone.addColorStop(1, "rgba(245, 158, 11, 0)");
    c2d.fillStyle = cone;
    c2d.fillRect(sx - 1, sy - 10, TILE_PX + 2, TILE_PX + 10);

    /* Piédroits en bois sculpté de l'encadrement de sortie */
    c2d.fillStyle = "#5c3314";
    if (isL) c2d.fillRect(sx, sy, 4, TILE_PX);
    else c2d.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX);

    const bob = Math.sin(t * 3.2) * 1.8;
    c2d.strokeStyle = `rgba(254, 252, 232, ${(0.76 + 0.20 * pulse).toFixed(2)})`;
    c2d.lineWidth = 2.2;
    c2d.lineCap = "round";
    c2d.beginPath();
    c2d.moveTo(sx + 10, sy + 13 + bob);
    c2d.lineTo(sx + 16, sy + 20 + bob);
    c2d.lineTo(sx + 22, sy + 13 + bob);
    c2d.stroke();
    c2d.restore();
    return true;
  }

  function drawRelaisWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    ensureBuildingSheets();
    const lm = session && session.landmarks;
    const prop = lm ? findPropInList(lm.relayProps, r, c) : null;

    /* 1. Props intérieurs ponctuels (jarres d'épices, jarres d'eau, lanternes, plantes d'oasis) */
    if (prop) {
      drawRelaisGround(c2d, sx, sy, r, c, T_FLOOR, session);
      if (prop.kind === "jar_spice") {
        drawShadow(c2d, sx + 16, sy + 27, 11, 4.5);
        sprClean(c2d, "d4.jar_closed", sx + 1, sy - 20, 26, 48);
        sprClean(c2d, "d4b.sack_spice", sx + 13, sy + 11, 18, 18);
        return true;
      }
      if (prop.kind === "jar_water") {
        drawShadow(c2d, sx + 16, sy + 27, 11, 4.5);
        sprClean(c2d, "d4.jar_water", sx + 1, sy - 20, 26, 48);
        sprClean(c2d, "d4b.amph_gold", sx + 14, sy + 10, 17, 17);
        return true;
      }
      if (prop.kind === "lantern") {
        drawShadow(c2d, sx + 16, sy + 27, 9, 3.5);
        sprClean(c2d, "d4.post_a", sx + 2, sy - 20, 28, 48);
        const pulse = 0.58 + 0.30 * Math.sin((t || 0) * 4.2 + prop.index);
        c2d.fillStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
        c2d.beginPath();
        c2d.arc(sx + 16, sy - 10, 5.5, 0, Math.PI * 2);
        c2d.fill();
        return true;
      }
      if (prop.kind === "plant") {
        drawShadow(c2d, sx + 16, sy + 27, 10, 4);
        sprClean(c2d, "d4.obush_1", sx + 1, sy - 2, 30, 30);
        sprClean(c2d, "d4b.pot_spice_a", sx + 6, sy + 13, 20, 16);
        return true;
      }
    }

    /* 2. Mobilier caravanier intérieur (x=3..18, y=4..18) aligné 1:1 sur les T_WALL de biome_desert.js */
    if (r >= 4 && r <= 18 && c >= 3 && c <= 18) {
      drawRelaisGround(c2d, sx, sy, r, c, T_FLOOR, session);

      /* Comptoir central aux épices (c=10..11, r=7) */
      if (r === 7 && (c === 10 || c === 11)) {
        const isL = (c === 10);
        drawShadow(c2d, sx + 16, sy + 28, 16, 5, 0.28);
        if (!spr(c2d, isL ? "d4b.tbl_sand_l" : "d4b.tbl_sand_r", sx, sy + 2, TILE_PX, TILE_PX - 2)) {
          spr(c2d, isL ? "interior.fdr.counter.wood.1_0" : "interior.fdr.counter.wood.1_3", sx, sy, TILE_PX, TILE_PX);
        }
        /* Auvent d'étal rayé + sacs de safran, épices & balance */
        sprClean(c2d, isL ? "d4b.stall_wide_l" : "d4b.stall_wide_r", sx, sy - 18, TILE_PX, 24);
        if (isL) {
          sprClean(c2d, "d4b.sack_spice", sx + 4, sy + 1, 16, 16);
          sprClean(c2d, "d4b.pot_spice_a", sx + 17, sy + 2, 14, 13);
        } else {
          sprClean(c2d, "d4b.amph_gold", sx + 3, sy + 1, 16, 15);
          sprClean(c2d, "d4b.sack_grain", sx + 17, sy + 3, 14, 13);
        }
        return true;
      }

      /* Table des cartes du désert (c=4..5, r=10) */
      if (r === 10 && (c === 4 || c === 5)) {
        const isL = (c === 4);
        drawShadow(c2d, sx + 16, sy + 28, 15, 5, 0.26);
        spr(c2d, isL ? "d4b.tbl_wood_l" : "d4b.tbl_wood_r", sx, sy + 3, TILE_PX, TILE_PX - 3);
        sprClean(c2d, isL ? "d4b.map_dunes" : "d4b.map_oasis", sx + 2, sy - 1, 28, 20);
        if (!isL) {
          /* Repère boussole doré posé sur la carte */
          c2d.fillStyle = "#f59e0b";
          c2d.beginPath();
          c2d.arc(sx + 23, sy + 7, 3.5, 0, Math.PI * 2);
          c2d.fill();
        }
        return true;
      }

      /* Étal d'amphores & tissus nomades (c=16..17, r=10) */
      if (r === 10 && (c === 16 || c === 17)) {
        const isL = (c === 16);
        drawShadow(c2d, sx + 16, sy + 28, 15, 5, 0.26);
        spr(c2d, isL ? "d4b.tbl_sand_l" : "d4b.tbl_sand_r", sx, sy + 3, TILE_PX, TILE_PX - 3);
        if (isL) {
          sprClean(c2d, "d4b.crate_cloth", sx + 2, sy - 1, 26, 17);
          sprClean(c2d, "d4b.amph_tall", sx + 16, sy - 8, 15, 22);
        } else {
          sprClean(c2d, "d4b.amph_gold", sx + 2, sy - 3, 18, 17);
          sprClean(c2d, "d4b.pot_spice_b", sx + 15, sy - 2, 16, 17);
        }
        return true;
      }

      /* Couchettes nomades Ouest (c=3..4, r=14) & Est (c=17..18, r=14) */
      if (r === 14 && (c === 3 || c === 4 || c === 17 || c === 18)) {
        const isWest = (c <= 4);
        const isL = (c === 3 || c === 17);
        drawShadow(c2d, sx + 16, sy + 28, 16, 5, 0.26);
        const bedKey = isWest
          ? (isL ? "d4b.bed_turq_l" : "d4b.bed_turq_r")
          : (isL ? "d4b.bed_gold_l" : "d4b.bed_gold_r");
        if (!sprClean(c2d, bedKey, sx, sy - 8, TILE_PX, TILE_PX + 8)) {
          c2d.fillStyle = isWest ? "#0e7490" : "#b45309";
          c2d.fillRect(sx + 2, sy + 2, TILE_PX - 4, TILE_PX - 4);
        }
        return true;
      }
    }

    /* 3. Mur Nord intérieur en adobe (r = 2 haut, r = 3 soubassement, c = 3..18) */
    if ((r === 2 || r === 3) && c >= 3 && c <= 18) {
      const pos = (c === 3) ? "l" : ((c === 18) ? "r" : "m");
      if (r === 2) {
        if (!spr(c2d, "d4b.brick_t" + pos, sx, sy, TILE_PX, TILE_PX)) {
          spr(c2d, "interior.fdr.wall.cream.top." + pos, sx, sy, TILE_PX, TILE_PX);
        }
        /* Poutre faîtière en bois sombre */
        c2d.fillStyle = "#4a2812";
        c2d.fillRect(sx, sy, TILE_PX, 5);

        /* Moucharabiehs, cartes murales et étagères d'épices le long du mur Nord */
        if (c === 4 || c === 5) {
          sprClean(c2d, c === 4 ? "d4b.map_region" : "d4b.map_oasis", sx + 2, sy + 8, 28, 22);
        } else if (c === 7 || c === 14) {
          sprClean(c2d, "d4b.win_mouch_a", sx + 4, sy + 8, 24, 20);
        } else if (c >= 9 && c <= 12) {
          sprClean(c2d, (c & 1) ? "d4b.shelf_spice" : "d4b.shelf_jars", sx + 1, sy + 6, 30, 38);
        } else if (c === 16 || c === 17) {
          sprClean(c2d, (c === 16) ? "d4b.shelf_jars" : "d4b.shelf_spice", sx + 1, sy + 6, 30, 38);
        }
        return true;
      }

      if (!spr(c2d, "d4b.brick_b" + pos, sx, sy, TILE_PX, TILE_PX)) {
        spr(c2d, "interior.fdr.wall.cream.bot." + pos, sx, sy, TILE_PX, TILE_PX);
      }
      if (c >= 9 && c <= 12) {
        sprClean(c2d, (c & 1) ? "d4b.pot_spice_a" : "d4b.sack_spice", sx + 7, sy + 4, 18, 16);
      } else if (c === 10 || c === 11) {
        sprClean(c2d, "d4b.crest_gold", sx + 4, sy + 4, 24, 18);
      }
      return true;
    }

    /* 4. Encadrement en maçonnerie d'adobe autour de la salle (c=2, c=19, r=1, r=19 hors porte 10..11) */
    if (r >= 1 && r <= 19 && c >= 2 && c <= 19) {
      if (r === 1) {
        const k = (c === 2) ? "d4b.adobe_rtl" : ((c === 19) ? "d4b.adobe_rtr" : "d4b.adobe_rtm");
        if (spr(c2d, k, sx, sy, TILE_PX, TILE_PX)) return true;
      } else if (r === 19) {
        const k = (c === 2) ? "d4b.adobe_cfl" : ((c === 19) ? "d4b.adobe_cfr" : "d4b.adobe_cfm");
        if (spr(c2d, k, sx, sy, TILE_PX, TILE_PX)) {
          if (c === 9 || c === 12) {
            /* Montants encadrant la double sortie Sud (10..11, 19) */
            c2d.fillStyle = "#4a2812";
            c2d.fillRect(c === 9 ? sx + TILE_PX - 6 : sx, sy, 6, TILE_PX);
          }
          return true;
        }
      } else if (c === 2 || c === 19) {
        const k = (c === 2) ? "d4b.adobe_ml" : "d4b.adobe_mr";
        if (spr(c2d, k, sx, sy, TILE_PX, TILE_PX)) return true;
      }
      c2d.fillStyle = "#6e4423";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    /* 5. Vide extérieur sombre au-delà des murs d'adobe */
    c2d.fillStyle = "#120c08";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    return true;
  }

  /* ==========================================================================
     6. ATMOSPHÈRES ENRICHIES (Z7 LANTERNES CHAUDES, Z2 VEINES D'AMBRE, Z6 RAYONS SOLAIRES)
     ========================================================================== */
  function drawAtmosphere(rc, themeHint) {
    const { ctx, session, camX, camY, viewW, viewH, t } = rc;
    const lm = session && session.landmarks;

    if (themeHint === "desert_relais") {
      ctx.save();
      ctx.fillStyle = "rgba(26, 14, 6, 0.14)";
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.globalCompositeOperation = "lighter";

      /* Halos chaleureux des lanternes, moucharabiehs Nord et comptoir aux épices */
      const glowPts = [
        { x: 8,    y: 12, r: 68, col: "rgba(251, 191, 36, 0.24)" },
        { x: 13,   y: 12, r: 68, col: "rgba(251, 191, 36, 0.24)" },
        { x: 10.5, y: 7,  r: 62, col: "rgba(245, 158, 11, 0.20)" },
        { x: 7,    y: 3,  r: 48, col: "rgba(254, 240, 138, 0.18)" },
        { x: 14,   y: 3,  r: 48, col: "rgba(254, 240, 138, 0.18)" },
        { x: 10.5, y: 19, r: 64, col: "rgba(254, 243, 199, 0.22)" }
      ];
      for (let i = 0; i < glowPts.length; i++) {
        const gp = glowPts[i];
        const gx = gp.x * TILE_PX - camX + 16;
        const gy = gp.y * TILE_PX - camY + 16;
        const rad = gp.r + 5 * Math.sin(t * 3.0 + i);
        const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, rad);
        g.addColorStop(0, gp.col);
        g.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    if (themeHint === "desert_caverne") {
      ctx.save();
      ctx.fillStyle = "rgba(12, 10, 14, 0.24)";
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.globalCompositeOperation = "lighter";

      /* Brasiers souterrains + lueur turquoise de la Vasque (8,12) + lueur dorée du Caveau de l'Ambre (20,10) */
      if (lm && Array.isArray(lm.cavernProps)) {
        for (let i = 0; i < lm.cavernProps.length; i++) {
          const p = lm.cavernProps[i];
          if (p.kind !== "brazier") continue;
          const bx = p.x * TILE_PX - camX + 16;
          const by = p.y * TILE_PX - camY + 12;
          const rad = 62 + 7 * Math.sin(t * 3.4 + i);
          const g = ctx.createRadialGradient(bx, by, 4, bx, by, rad);
          g.addColorStop(0, "rgba(251, 191, 36, 0.30)");
          g.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const wc = (lm && lm.waterCenter) || { x: 14, y: 11 };
      const vx = wc.x * TILE_PX - camX + 16, vy = wc.y * TILE_PX - camY + 16;
      const vg = ctx.createRadialGradient(vx, vy, 6, vx, vy, 84);
      vg.addColorStop(0, "rgba(56, 189, 248, 0.18)");
      vg.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = vg;
      ctx.beginPath(); ctx.arc(vx, vy, 84, 0, Math.PI * 2); ctx.fill();

      const ac = (lm && lm.amberCenter) || { x: 21, y: 9 };
      const ax = ac.x * TILE_PX - camX + 16, ay = ac.y * TILE_PX - camY + 16;
      const ag = ctx.createRadialGradient(ax, ay, 8, ax, ay, 96);
      ag.addColorStop(0, "rgba(245, 158, 11, 0.20)");
      ag.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(ax, ay, 96, 0, Math.PI * 2); ctx.fill();

      ctx.restore();
      return true;
    }

    if (themeHint === "desert_temple") {
      ctx.save();
      const shimmer = 0.045 + 0.02 * Math.sin(t * 1.5);
      ctx.fillStyle = `rgba(251, 191, 36, ${shimmer.toFixed(3)})`;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.globalCompositeOperation = "lighter";

      if (lm && Array.isArray(lm.braziers)) {
        for (let i = 0; i < lm.braziers.length; i++) {
          const b = lm.braziers[i];
          const bx = b.x * TILE_PX - camX + 16;
          const by = b.y * TILE_PX - camY + 8;
          const rad = 60 + 7 * Math.sin(t * 3.6 + i);
          const g = ctx.createRadialGradient(bx, by, 4, bx, by, rad);
          g.addColorStop(0, "rgba(251, 146, 60, 0.28)");
          g.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (lm && lm.bossAltar) {
        const ax = lm.bossAltar.x * TILE_PX - camX + 16;
        const ay = lm.bossAltar.y * TILE_PX - camY + 14;
        const rad = 104 + 10 * Math.sin(t * 2.8);
        const g = ctx.createRadialGradient(ax, ay, 6, ax, ay, rad);
        g.addColorStop(0, "rgba(254, 240, 138, 0.32)");
        g.addColorStop(0.55, "rgba(245, 158, 11, 0.14)");
        g.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ax, ay, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return true;
    }

    return false;
  }

  WE.DESERT_BUILDINGS = {
    version: "V8.0-v75ab-d4b",
    ensureBuildingSheets,
    drawGroundTile,
    drawGroundDecal,
    drawWallTile,
    drawPassage,
    drawBossAltar,
    drawCaverneGround,
    drawCaverneWall,
    drawRelaisGround,
    drawRelaisDecal,
    drawRelaisRelief,
    drawRelaisWall,
    drawAtmosphere
  };

  ensureBuildingSheets();
})();
