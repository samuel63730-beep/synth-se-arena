/* ============================================================================
   BIOME 4 — DÉSERT DES MIRAGES : HABILLAGE VISUEL 100 % TUILES FD/FDR (v71 Étape B)
   Module autonome enregistré sur window._WE.BIOME_RENDERERS pour les 8 themeHint :
     desert_porte (Z0), desert_oasis (Z1), desert_caverne (Z2), desert_erg (Z3),
     desert_canyon (Z4), desert_vallee (Z5), desert_temple (Z6), desert_relais (Z7).
   Expose window._WE._desertRenderHelpers et délègue à window._WE.DESERT_BUILDINGS (v72).
   ============================================================================ */
(() => {
  "use strict";
  const WE = window._WE = window._WE || {};
  WE.BIOME_RENDERERS = WE.BIOME_RENDERERS || {};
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
  const HALF_PX    = TILE_PX >> 1;
  const TH         = WE._terrainHelpers || {};

  const tileHash = TH.tileHash || ((r, c, salt) => {
    let h = ((r * 374761393) ^ (c * 668265263) ^ ((salt || 0) * 1442695041)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  });
  const isPathTile = TH.isPathTile || (t => (
    t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE
  ));
  const isHazardOrBridge = TH.isHazardOrBridge || (t => t === T_HAZARD || t === T_BRIDGE);

  const SHEETS_NEEDED = [
    "fd_desert",
    "fd_desert_ground",
    "fd_desert_water",
    "fd_desert_anim",
    "fdr_ground",
    "fdr_grasslands",
    "fdr_village",
    "fdr_caves"
  ];

  let _registered = false;
  let _loadTriggered = false;
  let _activeTheme = "desert_porte";
  let _activeSession = null;
  const _cleanCache = Object.create(null);
  const _spriteDims = Object.create(null);
  let _dimsSynced = false;

  function getAtlas() {
    return (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas || null;
  }

  function syncSpriteDims() {
    if (_dimsSynced) return;
    const ta = window.TileAtlas;
    if (!ta || !ta.DESERT_COORDS) return;
    const dc = ta.DESERT_COORDS;
    for (const sid in dc) {
      const defs = dc[sid];
      for (const k in defs) {
        _spriteDims[k] = [defs[k][2], defs[k][3]];
      }
    }
    _dimsSynced = true;
  }

  function registerSprites() {
    if (_registered) return true;
    syncSpriteDims();
    const ta = window.TileAtlas;
    if (ta && typeof ta.registerDesertCoords === "function") {
      if (ta.registerDesertCoords() > 0) _registered = true;
    }
    return _registered;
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

  function spr(c2d, key, dx, dy, dw, dh) {
    const a = getAtlas();
    if (!a || !a.isReady || !a.isReady(key)) return false;
    c2d.imageSmoothingEnabled = false;
    return a.drawTile(c2d, key, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  }

  /* Rendu isolé anti-bavure 1 px (marge transparente autour du sprite source) */
  function sprClean(c2d, key, dx, dy, dw, dh) {
    const a = getAtlas();
    if (!a || !a.isReady || !a.isReady(key)) return false;
    if (!_spriteDims[key]) syncSpriteDims();
    const dims = _spriteDims[key];
    if (!dims || typeof document === "undefined") {
      return a.drawTile(c2d, key, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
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
    if (!entry) return a.drawTile(c2d, key, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    c2d.imageSmoothingEnabled = false;
    c2d.drawImage(entry.canvas, 1, 1, entry.sw, entry.sh, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    return true;
  }

  function getDesertDef() {
    return (WE.CONNECTED_BIOMES && WE.CONNECTED_BIOMES.desert) || null;
  }
  function setContext(themeHint, session) {
    _activeTheme = themeHint || "desert_porte";
    if (session) _activeSession = session;
  }
  function getLandmarks(session) {
    const s = session || _activeSession;
    return (s && s.landmarks) || null;
  }
  function inBox(r, c, b) {
    return Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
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

  function findRockyRect(themeHint, r, c) {
    const dd = getDesertDef();
    const rects = dd && dd.AREA_ROCKY_RECTS && dd.AREA_ROCKY_RECTS[themeHint];
    if (!rects) return null;
    for (let i = 0; i < rects.length; i++) {
      const b = rects[i];
      if (c >= b[0] && r >= b[1] && c <= b[2] && r <= b[3]) {
        return { x0: b[0], y0: b[1], x1: b[2], y1: b[3] };
      }
    }
    return null;
  }

  function isWaterfallTile(r, c, session) {
    const lm = getLandmarks(session);
    if (!lm || !lm.waterfalls) return null;
    for (let i = 0; i < lm.waterfalls.length; i++) {
      const wf = lm.waterfalls[i];
      const y0 = wf.yTop !== undefined ? wf.yTop : wf.y0;
      const y1 = wf.yBot !== undefined ? wf.yBot : wf.y1;
      if (c >= wf.x0 && c <= wf.x1 && r >= y0 && r <= y1) {
        return { x0: wf.x0, x1: wf.x1, y0, y1 };
      }
    }
    return null;
  }

  function findLandmarkPropAt(lm, r, c) {
    if (!lm) return null;
    const keys = [
      "desertProps", "oasisProps", "cavernProps", "ruinPillars",
      "canyonProps", "royalObelisks", "templePillars", "braziers", "relayProps"
    ];
    for (let k = 0; k < keys.length; k++) {
      const arr = lm[keys[k]];
      if (!Array.isArray(arr)) continue;
      for (let i = 0; i < arr.length; i++) {
        const p = arr[i];
        if (p && p.x === c && p.y === r) return { kind: p.kind, index: i };
      }
    }
    return null;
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

  function isSpecialDoorKind(kind) {
    return kind === "cavern_mouth" || kind === "cavern_exit" || kind === "relay_door" || kind === "relay_exit";
  }

  function getPassageDir(session, p) {
    if (!p) return "east";
    const rows = (session && session.grid && session.grid.length) || 32;
    const cols = (session && session.grid && session.grid[0] && session.grid[0].length) || 32;
    if (p.y <= 3) return "north";
    if (p.y >= rows - 4) return "south";
    if (p.x <= 3) return "west";
    if (p.x >= cols - 4) return "east";
    return "south";
  }

  /* Détecte les ouvertures 2-cases aux bords de carte (centre 2-cases + 2 épaules d'encadrement) */
  function isBorderExitOpening(session, r, c) {
    const s = session || _activeSession;
    const list = s && s.passages;
    const g = s && s.grid;
    if (!list || !g) return null;
    const rows = g.length;
    const cols = g[0].length;
    let shoulderHit = null;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (isSpecialDoorKind(p.kind)) continue;
      if (p.y <= 2 && r < p.y && Math.abs(c - p.x) <= 1) {
        if (c === p.x) return { p, dir: "north", center: true };
        shoulderHit = { p, dir: "north", center: false };
      } else if (p.y >= rows - 3 && r > p.y && Math.abs(c - p.x) <= 1) {
        if (c === p.x) return { p, dir: "south", center: true };
        shoulderHit = { p, dir: "south", center: false };
      } else if (p.x <= 2 && c < p.x && Math.abs(r - p.y) <= 1) {
        if (r === p.y) return { p, dir: "west", center: true };
        shoulderHit = { p, dir: "west", center: false };
      } else if (p.x >= cols - 3 && c > p.x && Math.abs(r - p.y) <= 1) {
        if (r === p.y) return { p, dir: "east", center: true };
        shoulderHit = { p, dir: "east", center: false };
      }
    }
    return shoulderHit;
  }

  function isNearBorderPassage(session, r, c) {
    const s = session || _activeSession;
    const list = s && s.passages;
    if (!list) return false;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (isSpecialDoorKind(p.kind)) continue;
      if (Math.abs(c - p.x) <= 2 && Math.abs(r - p.y) <= 2) return true;
    }
    return false;
  }

  function isPathConn(session, r, c) {
    const s = session || _activeSession;
    const g = s && s.grid;
    if (!g) return false;
    const rows = g.length, cols = g[0].length;
    if (r < 0 || c < 0 || r >= rows || c >= cols) return true;
    if (isPathTile(g[r][c])) return true;
    const ex = isBorderExitOpening(s, r, c);
    return Boolean(ex && ex.center);
  }

  function isWaterConn(session, r, c) {
    const v = getGridCell(session, r, c);
    if (v === -1) return false;
    if (isHazardOrBridge(v)) return true;
    return Boolean(isWaterfallTile(r, c, session));
  }

  /* Autotiling générique 4 quadrants 8×8 -> 16×16 (zéro couture) */
  function drawAutotile4Quad(c2d, sx, sy, prefix, n, s, w, e, nw, ne, sw, se) {
    const kTL = (!n && !w) ? prefix + "tl" : ((!n && w) ? prefix + "t_l" : ((n && !w) ? prefix + "l_t" : (!nw ? prefix + "i_nw" : prefix + "c_tl")));
    const kTR = (!n && !e) ? prefix + "tr" : ((!n && e) ? prefix + "t_r" : ((n && !e) ? prefix + "r_t" : (!ne ? prefix + "i_ne" : prefix + "c_tr")));
    const kBL = (!s && !w) ? prefix + "bl" : ((!s && w) ? prefix + "b_l" : ((s && !w) ? prefix + "l_b" : (!sw ? prefix + "i_sw" : prefix + "c_bl")));
    const kBR = (!s && !e) ? prefix + "br" : ((!s && e) ? prefix + "b_r" : ((s && !e) ? prefix + "r_b" : (!se ? prefix + "i_se" : prefix + "c_br")));

    const ok1 = spr(c2d, kTL, sx, sy, HALF_PX, HALF_PX);
    const ok2 = spr(c2d, kTR, sx + HALF_PX, sy, HALF_PX, HALF_PX);
    const ok3 = spr(c2d, kBL, sx, sy + HALF_PX, HALF_PX, HALF_PX);
    const ok4 = spr(c2d, kBR, sx + HALF_PX, sy + HALF_PX, HALF_PX, HALF_PX);
    return ok1 && ok2 && ok3 && ok4;
  }

  /* Macro-zones organiques de sable ridé (FD_Desert_Ground) sur les vallées ambrées */
  function isDuneDriftPatch(theme, r, c, session) {
    if (theme !== "desert_canyon" && theme !== "desert_vallee") return false;
    const v = getGridCell(session, r, c);
    if (v !== T_FLOOR && v !== T_GRASS) return false;
    const n = Math.sin(c * 0.42 + r * 0.27) + Math.cos(c * 0.23 - r * 0.49);
    return n > 0.72;
  }

  /* ==========================================================================
     1. SOLS SABLEUX & DUNES UNIFIÉS PAR ZONE + PISTES DE GRÈS AUTOTILÉES
     ========================================================================== */
  function drawDesertBaseFloor(c2d, sx, sy, r, c, themeHint, session) {
    const theme = themeHint || _activeTheme;
    const h = tileHash(r, c, 107);
    if (theme === "desert_canyon" || theme === "desert_vallee" || theme === "desert_temple") {
      const lm = getLandmarks(session);
      if (theme === "desert_temple" && lm && lm.templeFloor && inBox(r, c, lm.templeFloor)) {
        const tk = ((r + c) & 1) ? "interior.fdr.floor.stone.1" : "interior.fdr.floor.stone.0";
        if (!spr(c2d, tk, sx, sy, TILE_PX, TILE_PX)) {
          spr(c2d, (h & 1) ? "d4.gsand_1" : "d4.gsand_0", sx, sy, TILE_PX, TILE_PX);
        }
        return;
      }
      const key = (h % 5 === 0) ? "d4.gsand_1" : "d4.gsand_0";
      if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) {
        c2d.fillStyle = "#e5c089";
        c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      }
      if (isDuneDriftPatch(theme, r, c, session)) {
        const dN  = isDuneDriftPatch(theme, r - 1, c, session);
        const dS  = isDuneDriftPatch(theme, r + 1, c, session);
        const dW  = isDuneDriftPatch(theme, r, c - 1, session);
        const dE  = isDuneDriftPatch(theme, r, c + 1, session);
        const dNW = isDuneDriftPatch(theme, r - 1, c - 1, session);
        const dNE = isDuneDriftPatch(theme, r - 1, c + 1, session);
        const dSW = isDuneDriftPatch(theme, r + 1, c - 1, session);
        const dSE = isDuneDriftPatch(theme, r + 1, c + 1, session);
        drawAutotile4Quad(c2d, sx, sy, "d4.dg_", dN, dS, dW, dE, dNW, dNE, dSW, dSE);
      }
      return;
    }

    /* Z0 Porte, Z1 Oasis, Z3 Grand Erg : sable doré FD_Desert (grain fin & rides éoliennes) */
    const mod = h % 16;
    let key = "d4.sand_0";
    if (mod <= 5) key = "d4.sand_0";
    else if (mod === 6 || mod === 7) key = "d4.sand_1";
    else if (mod === 8 || mod === 9) key = "d4.sand_2";
    else if (mod === 10) key = "d4.sand_3";
    else if (mod === 11) key = "d4.sand_4";
    else if (mod === 12) key = "d4.sand_5";
    else if (mod === 13) key = "d4.sand_6";
    else if (mod === 14) key = "d4.sand_7";
    else key = (theme === "desert_erg") ? "d4.sand_8" : "d4.sand_3";

    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) {
      c2d.fillStyle = "#e5e0ac";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }
  }

  function drawDesertPath(c2d, sx, sy, r, c, nb, themeHint, session) {
    const s = session || _activeSession;
    const pN  = (nb && isPathTile(nb[0])) || isPathConn(s, r - 1, c);
    const pS  = (nb && isPathTile(nb[1])) || isPathConn(s, r + 1, c);
    const pW  = (nb && isPathTile(nb[2])) || isPathConn(s, r, c - 1);
    const pE  = (nb && isPathTile(nb[3])) || isPathConn(s, r, c + 1);
    const pNW = isPathConn(s, r - 1, c - 1);
    const pNE = isPathConn(s, r - 1, c + 1);
    const pSW = isPathConn(s, r + 1, c - 1);
    const pSE = isPathConn(s, r + 1, c + 1);

    const useLightSandstone = (themeHint === "desert_caverne");
    const prefix = useLightSandstone ? "d4.ps_" : "d4.po_";
    if (!drawAutotile4Quad(c2d, sx, sy, prefix, pN, pS, pW, pE, pNW, pNE, pSW, pSE)) {
      c2d.fillStyle = useLightSandstone ? "#e5c089" : "#b28759";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }

    const th = tileHash(r, c, 193);
    const connCount = (pN ? 1 : 0) + (pS ? 1 : 0) + (pW ? 1 : 0) + (pE ? 1 : 0);
    if (connCount >= 2) {
      const gx = 6 + (th % 14);
      const gy = 6 + ((th >> 4) % 14);
      c2d.fillStyle = useLightSandstone ? "rgba(156, 112, 62, 0.24)" : "rgba(122, 82, 44, 0.24)";
      c2d.fillRect(sx + gx, sy + gy, 4, 2);
      c2d.fillStyle = "rgba(248, 226, 178, 0.24)";
      c2d.fillRect(sx + ((gx + 9) % 20) + 4, sy + ((gy + 7) % 18) + 4, 3, 2);
      if ((th % 10) === 0) {
        c2d.save();
        c2d.globalAlpha = 0.68;
        spr(c2d, (th & 2) ? "d4.peb_a" : "d4.peb_b", sx + 4, sy + 4, 24, 24);
        c2d.restore();
      }
    }
  }

  /* ==========================================================================
     2. EAU D'OASIS ANIMÉE (4 FRAMES FD_DESERT_WATER) & CASCADES DU CANYON Z4
     ========================================================================== */
  function drawOasisWaterfall(c2d, sx, sy, r, c, t, wf) {
    const isLeft = c === wf.x0;
    const isRight = c === wf.x1;
    const span = wf.x1 - wf.x0 + 1;
    const midC = (wf.x0 + wf.x1) >> 1;
    const padL = isLeft ? 5 : 0;
    const padR = isRight ? 5 : 0;
    const wx = sx + padL;
    const ww = TILE_PX - padL - padR;

    /* Paroi de grès encadrant le chenal de la grande cataracte */
    const baseKey = (r >= wf.y1) ? (isLeft ? "d4.mesa_bl" : (isRight ? "d4.mesa_br" : "d4.mesa_bm"))
                                 : (isLeft ? "d4.mesa_fl" : (isRight ? "d4.mesa_fr" : "d4.mesa_fm"));
    spr(c2d, baseKey, sx, sy, TILE_PX, TILE_PX);

    const grad = c2d.createLinearGradient(wx, sy, wx, sy + TILE_PX);
    grad.addColorStop(0, r === wf.y0 ? "#14b8a6" : "#0284c7");
    grad.addColorStop(0.52, "#38bdf8");
    grad.addColorStop(1, r === wf.y1 ? "#e0f2fe" : "#0ea5e9");
    c2d.fillStyle = grad;
    c2d.fillRect(wx, sy, ww, TILE_PX);

    /* Épaulements rocheux latéraux sur les rives de la cataracte */
    if (isLeft) {
      c2d.fillStyle = "rgba(92, 48, 18, 0.55)";
      c2d.fillRect(wx, sy, 3, TILE_PX);
    }
    if (isRight) {
      c2d.fillStyle = "rgba(92, 48, 18, 0.55)";
      c2d.fillRect(wx + ww - 3, sy, 3, TILE_PX);
    }

    const flow1 = Math.floor((t * 60) % TILE_PX);
    const flow2 = Math.floor((t * 40 + 11) % TILE_PX);
    c2d.fillStyle = "rgba(224, 247, 250, 0.50)";
    for (let i = 0; i < 3; i++) {
      const lx = wx + 3 + i * 9;
      if (lx + 4 > wx + ww) continue;
      const ly = (flow2 + i * 11 + (c * 5)) % TILE_PX;
      const lh = Math.min(14, TILE_PX - ly);
      c2d.fillRect(lx, sy + ly, 4, lh);
      if (ly + 14 > TILE_PX) c2d.fillRect(lx, sy, 4, (ly + 14) - TILE_PX);
    }
    c2d.fillStyle = "rgba(248, 253, 255, 0.85)";
    for (let i = 0; i < 3; i++) {
      const lx = wx + 5 + i * 8 + ((c + i) & 1);
      if (lx + 2 > wx + ww) continue;
      const ly = (flow1 + i * 9 + (r & 1) * 5) % TILE_PX;
      const lh = Math.min(10, TILE_PX - ly);
      c2d.fillRect(lx, sy + ly, 2, lh);
      if (ly + 10 > TILE_PX) c2d.fillRect(lx, sy, 2, (ly + 10) - TILE_PX);
    }

    /* Bec rocheux central fendant le rideau d'eau sur une grosse cataracte (span >= 5) */
    if (span >= 5 && c === midC && r === wf.y0 + 2) {
      sprClean(c2d, "d4.crock_a", sx + 4, sy + 2, 24, 22);
      const sp = 0.72 + 0.20 * Math.sin(t * 7.0);
      c2d.fillStyle = `rgba(240, 249, 255, ${sp.toFixed(2)})`;
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 24, 13, 4.5, 0, 0, Math.PI * 2);
      c2d.fill();
    }

    /* Crête de déversement haute (yTop) et ressaut médian (yTop + 3) */
    if (r === wf.y0 || r === wf.y0 + 3) {
      const crest = Math.sin(t * 6.4 + c * 1.5 + r) * 1.1;
      c2d.fillStyle = "rgba(240, 253, 250, 0.90)";
      c2d.fillRect(wx + 1, sy + 2 + Math.round(crest), ww - 2, 4);
      c2d.fillStyle = "rgba(186, 230, 253, 0.68)";
      c2d.fillRect(wx + 2, sy + 6, ww - 4, 3);
    }

    /* Gros bouillonnement d'écume et d'embruns au pied de la falaise (yBot) */
    if (r === wf.y1) {
      const bob = Math.sin(t * 7.4 + c * 1.8) * 1.8;
      c2d.fillStyle = "rgba(240, 249, 255, 0.92)";
      c2d.beginPath();
      c2d.ellipse(wx + ww * 0.5, sy + TILE_PX - 3 + bob, ww * 0.52, 6.5, 0, 0, Math.PI * 2);
      c2d.fill();
      c2d.fillStyle = "rgba(255, 255, 255, 0.80)";
      c2d.beginPath();
      c2d.ellipse(wx + ww * 0.32, sy + TILE_PX - 7 - bob * 0.6, 6, 3.6, 0, 0, Math.PI * 2);
      c2d.ellipse(wx + ww * 0.70, sy + TILE_PX - 6 + bob * 0.6, 6.2, 3.6, 0, 0, Math.PI * 2);
      c2d.fill();
    }
  }

  function drawOasisWater(c2d, sx, sy, r, c, t, nb, themeHint, session) {
    const theme = themeHint || _activeTheme;
    const s = session || _activeSession;
    const wf = (theme === "desert_canyon") ? isWaterfallTile(r, c, s) : null;
    if (wf) {
      drawOasisWaterfall(c2d, sx, sy, r, c, t, wf);
      return;
    }

    const wFrame = Math.floor(t * 2.2) & 3;
    const isDeep = (theme === "desert_caverne" || theme === "desert_vallee");
    const prefix = (isDeep ? "d4.wd" : "d4.wo") + wFrame + "_";

    const cN  = (nb && isHazardOrBridge(nb[0])) || isWaterConn(s, r - 1, c);
    const cS  = (nb && isHazardOrBridge(nb[1])) || isWaterConn(s, r + 1, c);
    const cW  = (nb && isHazardOrBridge(nb[2])) || isWaterConn(s, r, c - 1);
    const cE  = (nb && isHazardOrBridge(nb[3])) || isWaterConn(s, r, c + 1);
    const cNW = isWaterConn(s, r - 1, c - 1);
    const cNE = isWaterConn(s, r - 1, c + 1);
    const cSW = isWaterConn(s, r + 1, c - 1);
    const cSE = isWaterConn(s, r + 1, c + 1);

    if (!drawAutotile4Quad(c2d, sx, sy, prefix, cN, cS, cW, cE, cNW, cNE, cSW, cSE)) {
      c2d.fillStyle = isDeep ? "#0080e5" : "#1892f2";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }

    /* Reflets solaires scintillants au cœur des lagunes */
    const h = tileHash(r, c, 311);
    if (cN && cS && cW && cE && (h % 6) === 0) {
      const shimmer = 0.25 + 0.25 * Math.sin(t * 3.4 + (h & 7));
      const ox = 6 + (h % 14);
      const oy = 8 + ((h >> 4) % 14);
      c2d.fillStyle = `rgba(240, 253, 255, ${shimmer.toFixed(2)})`;
      c2d.fillRect(sx + ox, sy + oy, 6, 2);
      c2d.fillRect(sx + ((ox + 7) % 18) + 4, sy + ((oy + 5) % 16) + 6, 4, 2);
    }

    /* Vasque de réception animée dans l'oued au pied des cascades (Z4) */
    if (theme === "desert_canyon" && isWaterfallTile(r - 1, c, s)) {
      const bob = Math.sin(t * 6.5 + c * 1.9) * 1.8;
      const ring = 0.45 + 0.32 * Math.sin(t * 4.8 + c);
      c2d.save();
      c2d.fillStyle = "rgba(240, 249, 255, 0.80)";
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 5 + bob * 0.6, 14, 5.5, 0, 0, Math.PI * 2);
      c2d.fill();
      c2d.strokeStyle = `rgba(224, 242, 254, ${ring.toFixed(2)})`;
      c2d.lineWidth = 1.6;
      c2d.beginPath();
      c2d.ellipse(sx + 16, sy + 13, 12 + bob, 4.5, 0, 0, Math.PI * 2);
      c2d.stroke();
      c2d.restore();
    }
  }

  /* ==========================================================================
     3. PONTONS DE BOIS D'OASIS PROLONGÉS JUSQU'AUX BERGES
     ========================================================================== */
  function drawDesertBridge(c2d, sx, sy, r, c, t, nb, themeHint, session) {
    const theme = themeHint || _activeTheme;
    const bN = nb[0] === T_BRIDGE;
    const bS = nb[1] === T_BRIDGE;
    const bW = nb[2] === T_BRIDGE;
    const bE = nb[3] === T_BRIDGE;
    const s = session || _activeSession;
    let x0 = c, x1 = c, y0 = r, y1 = r;
    while (getGridCell(s, r, x0 - 1) === T_BRIDGE) x0--;
    while (getGridCell(s, r, x1 + 1) === T_BRIDGE) x1++;
    while (getGridCell(s, y0 - 1, c) === T_BRIDGE) y0--;
    while (getGridCell(s, y1 + 1, c) === T_BRIDGE) y1++;
    const leftOut = getGridCell(s, r, x0 - 1);
    const rightOut = getGridCell(s, r, x1 + 1);
    const topOut = getGridCell(s, y0 - 1, c);
    const botOut = getGridCell(s, y1 + 1, c);
    const waterWE = (leftOut === T_HAZARD || rightOut === T_HAZARD);
    const waterNS = (topOut === T_HAZARD || botOut === T_HAZARD);
    const vertical = (waterWE && !waterNS) ? true
                   : (waterNS && !waterWE) ? false
                   : ((y1 - y0) > (x1 - x0));

    const hasWaterAround = nb[0] === T_HAZARD || nb[1] === T_HAZARD || nb[2] === T_HAZARD || nb[3] === T_HAZARD;
    if (hasWaterAround || (vertical ? (bN && bS) : (bW && bE))) {
      drawOasisWater(c2d, sx, sy, r, c, t, nb, theme, session);
    } else {
      drawDesertPath(c2d, sx, sy, r, c, nb, theme, session);
    }

    c2d.fillStyle = "rgba(18, 32, 48, 0.30)";
    if (vertical) {
      c2d.fillRect(sx + (!bW ? 2 : 0), sy, TILE_PX - (!bW ? 2 : 0) - (!bE ? 2 : 0), TILE_PX + (!bS ? 3 : 0));
    } else {
      c2d.fillRect(sx - (!bW ? 2 : 0), sy + 4, TILE_PX + (!bW ? 2 : 0) + (!bE ? 2 : 0), TILE_PX - 2);
    }

    if (vertical) {
      const isSingleCol = !bW && !bE;
      const extTop = !bN ? 5 : 0;
      const extBot = !bS ? 5 : 0;
      const dy = sy - extTop;
      const dh = TILE_PX + extTop + extBot;
      if (isSingleCol) {
        const ok1 = spr(c2d, "d4.vbr_1l", sx, dy, HALF_PX, dh);
        const ok2 = spr(c2d, "d4.vbr_1r", sx + HALF_PX, dy, HALF_PX, dh);
        if (!ok1 || !ok2) {
          c2d.fillStyle = "#945d3d";
          c2d.fillRect(sx + 2, dy, TILE_PX - 4, dh);
        }
      } else {
        const key = !bW ? "d4.vbr_l" : (!bE ? "d4.vbr_r" : "d4.vbr_m");
        if (!spr(c2d, key, sx, dy, TILE_PX, dh)) {
          c2d.fillStyle = "#945d3d";
          c2d.fillRect(sx, dy, TILE_PX, dh);
        }
      }
      if (!bN && (!bW || !bE)) {
        if (!bW) {
          c2d.fillStyle = "#4d2c15"; c2d.fillRect(sx + 1, sy - 4, 6, 8);
          c2d.fillStyle = "#e0a96d"; c2d.fillRect(sx + 2, sy - 3, 4, 3);
        }
        if (!bE) {
          c2d.fillStyle = "#4d2c15"; c2d.fillRect(sx + TILE_PX - 7, sy - 4, 6, 8);
          c2d.fillStyle = "#e0a96d"; c2d.fillRect(sx + TILE_PX - 6, sy - 3, 4, 3);
        }
      }
      if (!bS && (!bW || !bE)) {
        if (!bW) {
          c2d.fillStyle = "#4d2c15"; c2d.fillRect(sx + 1, sy + TILE_PX - 3, 6, 8);
          c2d.fillStyle = "#e0a96d"; c2d.fillRect(sx + 2, sy + TILE_PX - 2, 4, 3);
        }
        if (!bE) {
          c2d.fillStyle = "#4d2c15"; c2d.fillRect(sx + TILE_PX - 7, sy + TILE_PX - 3, 6, 8);
          c2d.fillStyle = "#e0a96d"; c2d.fillRect(sx + TILE_PX - 6, sy + TILE_PX - 2, 4, 3);
        }
      }
    } else {
      const isSingleRow = !bN && !bS;
      const extL = !bW ? 5 : 0;
      const extR = !bE ? 5 : 0;
      const dx = sx - extL;
      const dw = TILE_PX + extL + extR;
      if (isSingleRow) {
        const ok1 = spr(c2d, "d4.hbr_1t", dx, sy, dw, HALF_PX);
        const ok2 = spr(c2d, "d4.hbr_1b", dx, sy + HALF_PX, dw, HALF_PX);
        if (!ok1 || !ok2) {
          c2d.fillStyle = "#945d3d";
          c2d.fillRect(dx, sy + 2, dw, TILE_PX - 4);
        }
      } else {
        const rowChar = !bN ? "t" : (!bS ? "b" : "m");
        if (!spr(c2d, "d4.hbr_" + rowChar + "m", dx, sy, dw, TILE_PX)) {
          c2d.fillStyle = "#945d3d";
          c2d.fillRect(dx, sy + 2, dw, TILE_PX - 4);
        }
      }
      if (!bW && (!bN || !bS || isSingleRow)) {
        if (!bN || isSingleRow) {
          c2d.fillStyle = "#4d2c15"; c2d.fillRect(dx, sy + 1, 6, 8);
          c2d.fillStyle = "#e0a96d"; c2d.fillRect(dx + 1, sy + 2, 4, 3);
        }
        if (!bS || isSingleRow) {
          c2d.fillStyle = "#4d2c15"; c2d.fillRect(dx, sy + TILE_PX - 9, 6, 8);
          c2d.fillStyle = "#e0a96d"; c2d.fillRect(dx + 1, sy + TILE_PX - 8, 4, 3);
        }
      }
      if (!bE && (!bN || !bS || isSingleRow)) {
        const rx = dx + dw - 6;
        if (!bN || isSingleRow) {
          c2d.fillStyle = "#4d2c15"; c2d.fillRect(rx, sy + 1, 6, 8);
          c2d.fillStyle = "#e0a96d"; c2d.fillRect(rx + 1, sy + 2, 4, 3);
        }
        if (!bS || isSingleRow) {
          c2d.fillStyle = "#4d2c15"; c2d.fillRect(rx, sy + TILE_PX - 9, 6, 8);
          c2d.fillStyle = "#e0a96d"; c2d.fillRect(rx + 1, sy + TILE_PX - 8, 4, 3);
        }
      }
    }
  }

  /* ==========================================================================
     4. DÉCORS AU SOL & HERBES ARIDES DENSES (T_GRASS + PREMIER PLAN TRIÉ Y)
     ========================================================================== */
  function drawDesertGroundDecal(c2d, sx, sy, r, c, tile, themeHint, session, t) {
    const theme = themeHint || _activeTheme;
    const db = WE.DESERT_BUILDINGS;
    if (db && db.drawGroundDecal && db.drawGroundDecal(c2d, sx, sy, r, c, tile, theme, session)) return;
    if (tile !== T_FLOOR) return;

    const h = tileHash(r, c, 547);
    const mod = h % 26;
    if (mod === 0) {
      const f = Math.floor((t || 0) * 2.4 + (h & 3)) & 3;
      sprClean(c2d, "d4.atuft_" + f, sx, sy, 32, 32);
    } else if (mod === 1) {
      sprClean(c2d, (h & 1) ? "d4.tuft_1" : "d4.tuft_2", sx, sy, 32, 32);
    } else if (mod === 2) {
      sprClean(c2d, (h & 1) ? "d4.peb_a" : "d4.peb_b", sx, sy, 32, 32);
    } else if (mod === 3 && (theme === "desert_oasis" || theme === "desert_canyon")) {
      sprClean(c2d, (h & 2) ? "d4.flw_pink" : "d4.flw_gold", sx, sy, 32, 32);
    } else if (mod === 4 && (theme === "desert_erg" || theme === "desert_porte") && (h % 52 === 4)) {
      const f = Math.floor((t || 0) * 3.0 + (h & 3)) & 3;
      sprClean(c2d, "d4.atumb_" + f, sx + 2, sy + 2, 28, 28);
    }
  }

  function getAridGrassKey(r, c) {
    const h = tileHash(r, c, 619);
    return (h % 3 === 0) ? "d4.tgrass_1" : "d4.tgrass_2";
  }

  function drawDesertTallGrass(c2d, sx, sy, r, c, t, pDx, pDy, pMoving, themeHint) {
    const h = tileHash(r, c, 619);
    const dist = Math.hypot(pDx || 0, pDy || 0);
    const prox = dist < 0.85 ? Math.max(0, 1 - dist / 0.85) : 0;
    const rustle = prox > 0 ? Math.sin(t * (pMoving ? 18 : 7) + c * 1.9 + r * 1.3) * (pMoving ? 2.2 : 0.6) * prox : 0;
    const breeze = Math.sin(t * 2.0 + c * 0.6 + r * 0.45) * 1.0;
    const ox = Math.round(breeze * 0.55 + rustle * 0.8);

    sprClean(c2d, getAridGrassKey(r, c), sx + ox, sy, TILE_PX, TILE_PX);
    if ((h % 5) === 0) {
      const fk = (themeHint === "desert_oasis") ? "d4.flw_pink" : ((h & 2) ? "d4.flw_gold" : "d4.flw_red");
      sprClean(c2d, fk, sx + ox, sy, TILE_PX, TILE_PX);
    }
    return true;
  }

  function drawDesertTallGrassForeground(c2d, sx, sy, r, c, t, pDx, pDy, pMoving) {
    const dist = Math.hypot(pDx || 0, pDy || 0);
    const prox = dist < 0.85 ? Math.max(0, 1 - dist / 0.85) : 0;
    const rustle = prox > 0 ? Math.sin(t * (pMoving ? 18 : 7) + c * 1.9 + r * 1.3) * (pMoving ? 2.2 : 0.6) * prox : 0;
    const breeze = Math.sin(t * 2.0 + c * 0.6 + r * 0.45) * 1.0;
    const ox = Math.round(breeze * 0.55 + rustle * 0.8);
    sprClean(c2d, getAridGrassKey(r, c) + "_fg", sx + ox, sy + HALF_PX, TILE_PX, HALF_PX);
    return true;
  }

  /* ==========================================================================
     5. PROPS LANDMARKS TRIÉS EN Y (PALMIERS, CACTUS, ROCHERS, COLONNES, JARRES)
     ========================================================================== */
  function drawShadow(c2d, cx, cy, rx, ry) {
    c2d.fillStyle = "rgba(48, 28, 12, 0.28)";
    c2d.beginPath();
    c2d.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    c2d.fill();
  }

  function drawPalmProp(c2d, sx, sy, r, c) {
    const h = tileHash(r, c, 733);
    const keys = ["d4.palm_a", "d4.palm_b", "d4.palm_c", "d4.palm_d", "d4.palm_e", "d4.palm_f"];
    drawShadow(c2d, sx + 16, sy + 27, 14, 5.5);
    sprClean(c2d, keys[h % keys.length], sx - 16, sy - 34, 64, 64);
  }

  function drawCactusProp(c2d, sx, sy, r, c, t) {
    const h = tileHash(r, c, 751);
    const f = Math.floor((t || 0) * 2.2 + (h & 3)) & 3;
    drawShadow(c2d, sx + 16, sy + 27, 11, 4.5);
    const m = h % 5;
    if (m === 0) sprClean(c2d, "d4.asag_" + f, sx, sy - 30, 32, 64);
    else if (m === 1) sprClean(c2d, "d4.cactus_ta", sx, sy - 30, 32, 64);
    else if (m === 2) sprClean(c2d, "d4.cactus_tb", sx, sy - 30, 32, 64);
    else {
      const cols = ["d4.acact_g", "d4.acact_p", "d4.acact_r", "d4.acact_y"];
      sprClean(c2d, cols[(h >> 3) & 3] + f, sx, sy - 2, 32, 32);
    }
  }

  const DESERT_ROCK_KEYS = ["d4.rock_a", "d4.rock_b", "d4.rock_c", "d4.rock_d", "d4.rock_e"];
  const CAVE_ROCK_KEYS   = ["d4.crock_a", "d4.crock_b", "d4.crock_c", "d4.crock_d"];

  function drawRockProp(c2d, sx, sy, r, c, isCave) {
    const h = tileHash(r, c, 769);
    drawShadow(c2d, sx + 16, sy + 26, 12, 4.5);
    const pool = isCave ? CAVE_ROCK_KEYS : DESERT_ROCK_KEYS;
    const k = pool[h % pool.length];
    sprClean(c2d, k, sx, sy - 1, 32, 32);
  }

  function drawPillarOrObelisk(c2d, sx, sy, r, c, kind) {
    drawShadow(c2d, sx + 16, sy + 28, 13, 5);
    sprClean(c2d, "d4.pillar_s", sx, sy - 42, 32, 72);
    if (kind === "obelisk") {
      /* Pyramidion solaire doré au sommet de l'obélisque (en attendant les monuments v72) */
      c2d.fillStyle = "#f59e0b";
      c2d.beginPath();
      c2d.moveTo(sx + 16, sy - 52);
      c2d.lineTo(sx + 25, sy - 40);
      c2d.lineTo(sx + 7,  sy - 40);
      c2d.closePath();
      c2d.fill();
      c2d.fillStyle = "#fde68a";
      c2d.beginPath();
      c2d.moveTo(sx + 16, sy - 52);
      c2d.lineTo(sx + 16, sy - 40);
      c2d.lineTo(sx + 7,  sy - 40);
      c2d.closePath();
      c2d.fill();
    }
  }

  function drawLandmarkProp(c2d, sx, sy, r, c, t, prop, isCave) {
    const kind = prop.kind;
    if (kind === "palm") {
      drawPalmProp(c2d, sx, sy, r, c);
    } else if (kind === "cactus") {
      drawCactusProp(c2d, sx, sy, r, c, t);
    } else if (kind === "rock") {
      drawRockProp(c2d, sx, sy, r, c, isCave);
    } else if (kind === "stalagmite") {
      drawShadow(c2d, sx + 16, sy + 27, 14, 5);
      sprClean(c2d, "d4.cbutte", sx - 8, sy - 32, 48, 60);
    } else if (kind === "jar" || kind === "jar_spice" || kind === "jar_water") {
      drawShadow(c2d, sx + 16, sy + 27, 10, 4);
      const jk = (kind === "jar_water" || (kind === "jar" && (prop.index & 1))) ? "d4.jar_water" : "d4.jar_closed";
      sprClean(c2d, jk, sx + 2, sy - 22, 28, 52);
    } else if (kind === "pillar" || kind === "obelisk") {
      drawPillarOrObelisk(c2d, sx, sy, r, c, kind);
    } else if (kind === "brazier") {
      drawShadow(c2d, sx + 16, sy + 27, 11, 4.5);
      const f = Math.floor((t || 0) * 6.0 + prop.index) & 3;
      sprClean(c2d, "d4.braz_" + f, sx, sy - 4, 32, 32);
    } else if (kind === "lantern") {
      drawShadow(c2d, sx + 16, sy + 27, 9, 3.5);
      sprClean(c2d, "d4.post_a", sx + 2, sy - 20, 28, 48);
      const pulse = 0.55 + 0.30 * Math.sin((t || 0) * 4.2 + prop.index);
      c2d.fillStyle = `rgba(253, 224, 71, ${pulse.toFixed(2)})`;
      c2d.beginPath();
      c2d.arc(sx + 16, sy - 10, 5, 0, Math.PI * 2);
      c2d.fill();
    } else if (kind === "plant") {
      drawShadow(c2d, sx + 16, sy + 27, 10, 4);
      sprClean(c2d, "d4.obush_1", sx, sy - 2, 32, 32);
    } else {
      drawRockProp(c2d, sx, sy, r, c, isCave);
    }
    return true;
  }

  /* ==========================================================================
     6. FALAISES TABULAIRES 3D CONTINUES (Z0/Z4/Z5), AFFLEUREMENTS Z3 & SOCLES BÂTIMENTS
     ========================================================================== */
  function drawTabularMesaTile(c2d, sx, sy, r, c, t, rect, themeHint, session) {
    const wf = (themeHint === "desert_canyon") ? isWaterfallTile(r, c, session) : null;
    if (wf) {
      drawOasisWaterfall(c2d, sx, sy, r, c, t, wf);
      return true;
    }

    const lm = getLandmarks(session);
    /* Vasque de source turquoise au sommet de la Grande Cataracte (Z4 : r = yTop - 1) */
    if (themeHint === "desert_canyon" && isWaterfallTile(r + 1, c, session)) {
      spr(c2d, ((r + c) & 1) ? "d4.gsand_1" : "d4.gsand_0", sx, sy, TILE_PX, TILE_PX);
      const wfBelow = isWaterfallTile(r + 1, c, session);
      const isWL = (c === wfBelow.x0), isWR = (c === wfBelow.x1);
      const padL = isWL ? 5 : 0, padR = isWR ? 5 : 0;
      c2d.fillStyle = "#0284c7";
      c2d.fillRect(sx + padL, sy + 10, TILE_PX - padL - padR, TILE_PX - 10);
      c2d.fillStyle = "#38bdf8";
      c2d.fillRect(sx + padL + 1, sy + 14, TILE_PX - padL - padR - 2, TILE_PX - 14);
      c2d.fillStyle = "rgba(120, 68, 28, 0.72)";
      c2d.fillRect(sx + padL, sy + 8, TILE_PX - padL - padR, 3);
      if (isWL) c2d.fillRect(sx + padL, sy + 8, 3, TILE_PX - 8);
      if (isWR) c2d.fillRect(sx + TILE_PX - padR - 3, sy + 8, 3, TILE_PX - 8);
      const rip = 0.55 + 0.25 * Math.sin(t * 5.0 + c);
      c2d.fillStyle = `rgba(224, 247, 255, ${rip.toFixed(2)})`;
      c2d.fillRect(sx + padL + 4, sy + 22, Math.max(6, TILE_PX - padL - padR - 8), 3);
      return true;
    }
    /* Linteau supérieur de la bouche de la Caverne des Sables (dynamique via landmarks.cavernMouth) */
    if (lm && lm.cavernMouth) {
      const cm = lm.cavernMouth;
      if (r === cm.y - 1 && (c === cm.x0 || c === cm.x1)) {
        spr(c2d, "d4.mesa_fm", sx, sy, TILE_PX, TILE_PX);
        const isL = (c === cm.x0);
        c2d.fillStyle = "#5c3314";
        c2d.fillRect(isL ? sx + 4 : sx, sy + 14, isL ? TILE_PX - 4 : TILE_PX - 4, 18);
        c2d.fillStyle = "#d99b56";
        c2d.fillRect(isL ? sx + 2 : sx, sy + 10, isL ? TILE_PX - 2 : TILE_PX - 2, 5);
        c2d.fillStyle = "#1c120c";
        c2d.beginPath();
        if (isL) {
          c2d.moveTo(sx + 7, sy + TILE_PX);
          c2d.quadraticCurveTo(sx + 8, sy + 18, sx + TILE_PX, sy + 18);
          c2d.lineTo(sx + TILE_PX, sy + TILE_PX);
        } else {
          c2d.moveTo(sx, sy + 18);
          c2d.quadraticCurveTo(sx + TILE_PX - 8, sy + 18, sx + TILE_PX - 7, sy + TILE_PX);
          c2d.lineTo(sx, sy + TILE_PX);
        }
        c2d.closePath();
        c2d.fill();
        return true;
      }
    }

    const isL = (c === rect.x0);
    const isR = (c === rect.x1);
    drawDesertBaseFloor(c2d, sx, sy, r, c, themeHint, session);

    if (r === rect.y1) {
      const k = isL ? "d4.mesa_bl" : (isR ? "d4.mesa_br" : "d4.mesa_bm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      return true;
    }
    if (r === rect.y1 - 1) {
      const k = isL ? "d4.mesa_fl" : (isR ? "d4.mesa_fr" : "d4.mesa_fm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      return true;
    }

    /* Plateau tabulaire supérieur (sable ocre chaud + corniche 9-tranches continue) */
    spr(c2d, ((r + c) & 1) ? "d4.gsand_1" : "d4.gsand_0", sx, sy, TILE_PX, TILE_PX);
    if (r === rect.y0) {
      const k = isL ? "d4.mesa_tl" : (isR ? "d4.mesa_tr" : "d4.mesa_tm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
    } else if (r === rect.y1 - 2) {
      const k = isL ? "d4.mesa_sl" : (isR ? "d4.mesa_sr" : "d4.mesa_sm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
    } else {
      if (isL) spr(c2d, "d4.mesa_ml", sx, sy, TILE_PX, TILE_PX);
      else if (isR) spr(c2d, "d4.mesa_mr", sx, sy, TILE_PX, TILE_PX);
      else {
        const h = tileHash(r, c, 811);
        if ((h % 7) === 0) sprClean(c2d, (h & 1) ? "d4.peb_a" : "d4.peb_b", sx, sy, 32, 32);
        else if ((h % 13) === 0) drawRockProp(c2d, sx, sy, r, c, false);
      }
    }
    return true;
  }

  /* Grandes Falaises Nord irrégulières continues (Z3 Erg & Z4 Canyon : cascade + grottes imbriquées) */
  function drawNorthCliffProfileTile(c2d, sx, sy, r, c, t, themeHint, session) {
    const dd = getDesertDef();
    if (!dd) return false;
    const isCanyon = (themeHint === "desert_canyon");
    const checkFn = isCanyon ? dd.isCanyonNorthCliff : dd.isErgNorthCliff;
    const botFn   = isCanyon ? dd.getCanyonNorthCliffBottom : dd.getErgNorthCliffBottom;
    if (!checkFn || !botFn || !checkFn(r, c)) return false;

    if (isCanyon) {
      const wf = isWaterfallTile(r, c, session);
      if (wf) {
        drawOasisWaterfall(c2d, sx, sy, r, c, t, wf);
        return true;
      }
      /* Vasque de source turquoise au sommet de la Grande Cataracte (Z4 : r = yTop - 1) */
      if (isWaterfallTile(r + 1, c, session)) {
        spr(c2d, ((r + c) & 1) ? "d4.gsand_1" : "d4.gsand_0", sx, sy, TILE_PX, TILE_PX);
        const wfBelow = isWaterfallTile(r + 1, c, session);
        const isWL = (c === wfBelow.x0), isWR = (c === wfBelow.x1);
        const padL = isWL ? 5 : 0, padR = isWR ? 5 : 0;
        c2d.fillStyle = "#0284c7";
        c2d.fillRect(sx + padL, sy + 10, TILE_PX - padL - padR, TILE_PX - 10);
        c2d.fillStyle = "#38bdf8";
        c2d.fillRect(sx + padL + 1, sy + 14, TILE_PX - padL - padR - 2, TILE_PX - 14);
        c2d.fillStyle = "rgba(120, 68, 28, 0.72)";
        c2d.fillRect(sx + padL, sy + 8, TILE_PX - padL - padR, 3);
        if (isWL) c2d.fillRect(sx + padL, sy + 8, 3, TILE_PX - 8);
        if (isWR) c2d.fillRect(sx + TILE_PX - padR - 3, sy + 8, 3, TILE_PX - 8);
        const rip = 0.55 + 0.25 * Math.sin(t * 5.0 + c);
        c2d.fillStyle = `rgba(224, 247, 255, ${rip.toFixed(2)})`;
        c2d.fillRect(sx + padL + 4, sy + 22, Math.max(6, TILE_PX - padL - padR - 8), 3);
        return true;
      }
    }

    const g = session && session.grid;
    const n = g ? g.length : (isCanyon ? 34 : 44);
    const yBot  = botFn(c);
    const yBotW = (c > 0) ? botFn(c - 1) : yBot;
    const yBotE = (c < n - 1) ? botFn(c + 1) : yBot;

    /* Fallback linteau de la bouche de la Caverne si DESERT_BUILDINGS est absent */
    const lm = getLandmarks(session);
    if (lm && lm.cavernMouth) {
      const cm = lm.cavernMouth;
      if (r === cm.y - 1 && (c === cm.x0 || c === cm.x1)) {
        spr(c2d, "d4.mesa_fm", sx, sy, TILE_PX, TILE_PX);
        const isL = (c === cm.x0);
        c2d.fillStyle = "#5c3314";
        c2d.fillRect(isL ? sx + 4 : sx, sy + 14, TILE_PX - 4, 18);
        c2d.fillStyle = "#d99b56";
        c2d.fillRect(isL ? sx + 2 : sx, sy + 10, TILE_PX - 2, 5);
        c2d.fillStyle = "#1c120c";
        c2d.fillRect(isL ? sx + 7 : sx, sy + 18, TILE_PX - 7, TILE_PX - 18);
        return true;
      }
    }

    const wCliff = (c > 0) ? (r <= yBotW) : true;
    const eCliff = (c < n - 1) ? (r <= yBotE) : true;
    const wPlat  = (c > 0) ? (r <= yBotW - 2) : true;
    const ePlat  = (c < n - 1) ? (r <= yBotE - 2) : true;

    /* Base Sud de la falaise (contact avec le sable) */
    if (r === yBot) {
      drawDesertBaseFloor(c2d, sx, sy, r, c, themeHint, session);
      const k = !wCliff ? "d4.mesa_bl" : (!eCliff ? "d4.mesa_br" : "d4.mesa_bm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      if (yBotW > yBot) {
        c2d.fillStyle = "rgba(36, 18, 8, 0.28)";
        c2d.fillRect(sx, sy, 4, TILE_PX);
      }
      if (yBotE > yBot) {
        c2d.fillStyle = "rgba(36, 18, 8, 0.28)";
        c2d.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX);
      }
      return true;
    }

    /* Paroi verticale intermédiaire de grès (r === yBot - 1) */
    if (r === yBot - 1) {
      drawDesertBaseFloor(c2d, sx, sy, r, c, themeHint, session);
      const k = !wCliff ? "d4.mesa_fl" : (!eCliff ? "d4.mesa_fr" : "d4.mesa_fm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      if (yBotW > yBot) {
        c2d.fillStyle = "rgba(36, 18, 8, 0.24)";
        c2d.fillRect(sx, sy, 4, TILE_PX);
      }
      if (yBotE > yBot) {
        c2d.fillStyle = "rgba(36, 18, 8, 0.24)";
        c2d.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX);
      }
      return true;
    }

    /* Plateau sommital gréseux avec corniche Sud & flancs d'éperons irréguliers */
    spr(c2d, ((r + c) & 1) ? "d4.gsand_1" : "d4.gsand_0", sx, sy, TILE_PX, TILE_PX);
    if (r === yBot - 2) {
      const k = !wPlat ? "d4.mesa_sl" : (!ePlat ? "d4.mesa_sr" : "d4.mesa_sm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
    } else if (!wPlat) {
      spr(c2d, "d4.mesa_ml", sx, sy, TILE_PX, TILE_PX);
    } else if (!ePlat) {
      spr(c2d, "d4.mesa_mr", sx, sy, TILE_PX, TILE_PX);
    } else {
      const h = tileHash(r, c, 823);
      if ((h % 7) === 0) sprClean(c2d, (h & 1) ? "d4.peb_a" : "d4.peb_b", sx, sy, 32, 32);
      else if (r >= 1 && (h % 13) === 0) drawRockProp(c2d, sx, sy, r, c, false);
    }
    return true;
  }

  function drawErgNorthCliffTile(c2d, sx, sy, r, c, t, session) {
    return drawNorthCliffProfileTile(c2d, sx, sy, r, c, t, "desert_erg", session);
  }

  /* Crêtes rocheuses elliptiques internes du Grand Erg Z3 */
  function isErgInnerOutcrop(session, r, c) {
    const g = session && session.grid;
    if (!g) return false;
    const n = g.length;
    if (c < 3 || r < 3 || c > n - 4 || r > n - 4 || g[r][c] !== T_WALL) return false;
    const dd = getDesertDef();
    if (dd && dd.isErgNorthCliff && dd.isErgNorthCliff(r, c)) return false;
    if (findRockyRect("desert_erg", r, c)) return false;
    return true;
  }

  function isErgTallOutcropCol(session, r, c) {
    if (!isErgInnerOutcrop(session, r, c)) return false;
    let top = r, bot = r;
    while (isErgInnerOutcrop(session, top - 1, c)) top--;
    while (isErgInnerOutcrop(session, bot + 1, c)) bot++;
    return (bot - top + 1) >= 3;
  }

  function drawErgOutcropTile(c2d, sx, sy, r, c, session) {
    drawDesertBaseFloor(c2d, sx, sy, r, c, "desert_erg", session);
    /* Colonne < 3 cases (pointes d'ellipse) : rocher complet plutôt qu'un pan de falaise inachevé */
    if (!isErgTallOutcropCol(session, r, c)) {
      drawRockProp(c2d, sx, sy, r, c, false);
      return true;
    }
    const nR  = isErgInnerOutcrop(session, r - 1, c);
    const sR  = isErgInnerOutcrop(session, r + 1, c);
    const s2R = isErgInnerOutcrop(session, r + 2, c);
    const wTall = isErgTallOutcropCol(session, r, c - 1);
    const eTall = isErgTallOutcropCol(session, r, c + 1);
    /* Base Sud de l'affleurement */
    if (!sR) {
      const wBase = wTall && !isErgInnerOutcrop(session, r + 1, c - 1);
      const eBase = eTall && !isErgInnerOutcrop(session, r + 1, c + 1);
      const k = !wBase ? "d4.mesa_bl" : (!eBase ? "d4.mesa_br" : "d4.mesa_bm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      return true;
    }
    /* Paroi Sud intermédiaire (juste au-dessus de la base) */
    if (!s2R) {
      const wFace = wTall && isErgInnerOutcrop(session, r + 1, c - 1) && !isErgInnerOutcrop(session, r + 2, c - 1);
      const eFace = eTall && isErgInnerOutcrop(session, r + 1, c + 1) && !isErgInnerOutcrop(session, r + 2, c + 1);
      const k = !wFace ? "d4.mesa_fl" : (!eFace ? "d4.mesa_fr" : "d4.mesa_fm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      return true;
    }
    /* Plateau sommital gréseux avec corniche propre et raccords au même étage */
    const wPlat = wTall && isErgInnerOutcrop(session, r + 2, c - 1);
    const ePlat = eTall && isErgInnerOutcrop(session, r + 2, c + 1);
    spr(c2d, ((r + c) & 1) ? "d4.gsand_1" : "d4.gsand_0", sx, sy, TILE_PX, TILE_PX);
    if (!nR) {
      const k = !wPlat ? "d4.mesa_tl" : (!ePlat ? "d4.mesa_tr" : "d4.mesa_tm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
    } else if (!isErgInnerOutcrop(session, r + 3, c)) {
      const k = !wPlat ? "d4.mesa_sl" : (!ePlat ? "d4.mesa_sr" : "d4.mesa_sm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
    } else {
      if (!wPlat) spr(c2d, "d4.mesa_ml", sx, sy, TILE_PX, TILE_PX);
      else if (!ePlat) spr(c2d, "d4.mesa_mr", sx, sy, TILE_PX, TILE_PX);
      else if (((r + c) % 4) === 0) drawRockProp(c2d, sx, sy, r, c, false);
    }
    return true;
  }

  /* Socles propres Étape B pour le Relais Z1 et l'enceinte du Temple Solaire Z6 (enrichis en v72) */
  function drawBasicRelayExteriorTile(c2d, sx, sy, r, c, b) {
    const isL = c === b.x0, isR = c === b.x1;
    if (r === b.y1) {
      c2d.fillStyle = "#c9965b";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "#8a5629";
      c2d.fillRect(sx, sy + TILE_PX - 5, TILE_PX, 5);
      if (isL) c2d.fillRect(sx, sy, 4, TILE_PX);
      if (isR) c2d.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX);
      if (c === b.x0 + 1 || c === b.x1 - 1) {
        c2d.fillStyle = "#3b2313";
        c2d.fillRect(sx + 9, sy + 6, 14, 14);
        c2d.fillStyle = "#fde68a";
        c2d.fillRect(sx + 11, sy + 8, 10, 10);
      }
      return true;
    }
    if (r === b.y1 - 1) {
      c2d.fillStyle = "#dfb076";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "#9c6230";
      c2d.fillRect(sx, sy, TILE_PX, 5);
      if (isL) c2d.fillRect(sx, sy, 4, TILE_PX);
      if (isR) c2d.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX);
      /* Auvent tissé rouge/or au-dessus de la double porte */
      if (c >= b.doorX0 - 1 && c <= b.doorX1 + 1) {
        c2d.fillStyle = ((c & 1) === 0) ? "#b91c1c" : "#f59e0b";
        c2d.fillRect(sx, sy + 18, TILE_PX, 12);
        c2d.fillStyle = "#78350f";
        c2d.fillRect(sx, sy + 29, TILE_PX, 3);
      }
      return true;
    }
    /* Terrasse plate en adobe bordée d'un parapet crénelé */
    c2d.fillStyle = "#e7c391";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    c2d.fillStyle = "#a16835";
    if (r === b.y0) c2d.fillRect(sx, sy, TILE_PX, 6);
    if (r === b.y1 - 2) c2d.fillRect(sx, sy + TILE_PX - 6, TILE_PX, 6);
    if (isL) c2d.fillRect(sx, sy, 6, TILE_PX);
    if (isR) c2d.fillRect(sx + TILE_PX - 6, sy, 6, TILE_PX);
    return true;
  }

  function drawBasicTempleWallTile(c2d, sx, sy, r, c, tw, session) {
    const sW = isGridWall(session, r + 1, c);
    const isL = c === tw.x0, isR = c === tw.x1;
    if (!sW) {
      const k = isL ? "d4.mesa_bl" : (isR ? "d4.mesa_br" : "d4.mesa_bm");
      spr(c2d, k, sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "rgba(245, 158, 11, 0.28)";
      c2d.fillRect(sx, sy + 2, TILE_PX, 4);
      return true;
    }
    spr(c2d, ((r + c) & 1) ? "d4.gsand_1" : "d4.gsand_0", sx, sy, TILE_PX, TILE_PX);
    if (r === tw.y0) spr(c2d, isL ? "d4.mesa_tl" : (isR ? "d4.mesa_tr" : "d4.mesa_tm"), sx, sy, TILE_PX, TILE_PX);
    else if (!isGridWall(session, r + 2, c)) spr(c2d, isL ? "d4.mesa_fl" : (isR ? "d4.mesa_fr" : "d4.mesa_fm"), sx, sy, TILE_PX, TILE_PX);
    else if (isL) spr(c2d, "d4.mesa_ml", sx, sy, TILE_PX, TILE_PX);
    else if (isR) spr(c2d, "d4.mesa_mr", sx, sy, TILE_PX, TILE_PX);
    return true;
  }

  function isPlainDeepBorderWall(session, theme, r, c) {
    if (!isGridWall(session, r, c)) return false;
    if (!isGridWall(session, r - 1, c) || !isGridWall(session, r + 1, c) ||
        !isGridWall(session, r, c - 1) || !isGridWall(session, r, c + 1)) return false;
    if (isBorderExitOpening(session, r, c)) return false;
    const lm = getLandmarks(session);
    if (findLandmarkPropAt(lm, r, c)) return false;
    if (theme === "desert_oasis" && lm && lm.relayBuilding && inBox(r, c, lm.relayBuilding)) return false;
    if (theme === "desert_temple" && lm && lm.templeWalls && inBox(r, c, lm.templeWalls)) return false;
    const dd = getDesertDef();
    if (theme === "desert_erg" && dd && dd.isErgNorthCliff && dd.isErgNorthCliff(r, c)) return false;
    if (theme === "desert_canyon" && dd && dd.isCanyonNorthCliff && dd.isCanyonNorthCliff(r, c)) return false;
    if (findRockyRect(theme, r, c)) return false;
    if (theme === "desert_erg" && isErgInnerOutcrop(session, r, c)) return false;
    return true;
  }

  function isGiantBorderRock(session, theme, r, c) {
    if (theme !== "desert_erg" && theme !== "desert_porte" && theme !== "desert_canyon") return false;
    if (!isPlainDeepBorderWall(session, theme, r, c)) return false;
    if ((tileHash(r, c, 911) % 20) !== 7) return false;
    if (!isPlainDeepBorderWall(session, theme, r, c + 1)) return false;
    if ((tileHash(r, c - 1, 911) % 20) === 7 && isPlainDeepBorderWall(session, theme, r, c - 1)) return false;
    return true;
  }

  function drawDesertWallTile(c2d, sx, sy, r, c, t, nW, sW, wW, eW, themeHint, session) {
    const theme = themeHint || _activeTheme;
    const lm = getLandmarks(session);
    const db = WE.DESERT_BUILDINGS;
    if (db && db.drawWallTile && db.drawWallTile(c2d, sx, sy, r, c, t, nW, sW, wW, eW, theme, session)) {
      return true;
    }

    /* 1. Ouvertures de bord de carte (les 2 cases de route filent hors écran) */
    const exitOpen = isBorderExitOpening(session, r, c);
    if (exitOpen) {
      drawDesertBaseFloor(c2d, sx, sy, r, c, theme, session);
      if (exitOpen.center) {
        const isV = (exitOpen.dir === "north" || exitOpen.dir === "south");
        const nbFake = [
          isV ? T_PATH : T_FLOOR,
          isV ? T_PATH : T_FLOOR,
          !isV ? T_PATH : T_FLOOR,
          !isV ? T_PATH : T_FLOOR
        ];
        drawDesertPath(c2d, sx, sy, r, c, nbFake, theme, session);
      } else {
        const h = tileHash(r, c, 839);
        if (theme === "desert_oasis" || (h & 1)) {
          drawShadow(c2d, sx + 16, sy + 27, 11, 4);
          sprClean(c2d, "d4.obush_0", sx, sy - 2, 32, 32);
        } else {
          drawRockProp(c2d, sx, sy, r, c, false);
        }
      }
      return true;
    }

    /* 2. Props solides déclarés dans landmarks (triés en Y ligne par ligne ; sol déjà peint en passe 1) */
    const prop = findLandmarkPropAt(lm, r, c);
    if (prop) {
      return drawLandmarkProp(c2d, sx, sy, r, c, t, prop, false);
    }

    /* 3. Bâtiments extérieurs (Relais Z1 & Enceinte Temple Solaire Z6) */
    if (theme === "desert_oasis" && lm && lm.relayBuilding && inBox(r, c, lm.relayBuilding)) {
      return drawBasicRelayExteriorTile(c2d, sx, sy, r, c, lm.relayBuilding);
    }
    if (theme === "desert_temple" && lm && lm.templeWalls && inBox(r, c, lm.templeWalls)) {
      return drawBasicTempleWallTile(c2d, sx, sy, r, c, lm.templeWalls, session);
    }

    /* 4. Grandes Falaises Nord irrégulières Z3/Z4 & Falaises tabulaires 3D continues (Z0 / Z4 / Z5) */
    if ((theme === "desert_erg" || theme === "desert_canyon") && drawNorthCliffProfileTile(c2d, sx, sy, r, c, t, theme, session)) {
      return true;
    }
    const rockyRect = findRockyRect(theme, r, c);
    if (rockyRect) {
      return drawTabularMesaTile(c2d, sx, sy, r, c, t, rockyRect, theme, session);
    }

    /* 5. Crêtes rocheuses internes de l'Erg Z3 */
    if (theme === "desert_erg" && isErgInnerOutcrop(session, r, c)) {
      return drawErgOutcropTile(c2d, sx, sy, r, c, session);
    }

    /* 6. Bordures naturelles du désert (sol déjà peint en passe 1 ; gros rochers 64×64 jamais coupés) */
    if (isGiantBorderRock(session, theme, r, c - 1)) {
      return true;
    }
    const h = tileHash(r, c, 911);
    const belowGiant = isGiantBorderRock(session, theme, r - 1, c - 1) ||
                       isGiantBorderRock(session, theme, r - 1, c) ||
                       isGiantBorderRock(session, theme, r - 1, c + 1);

    if (nW && sW && wW && eW) {
      /* Intérieur profond de bordure : cordon dense sans jamais trancher le coin bas-droit d'un gros rocher */
      if (isGiantBorderRock(session, theme, r, c)) {
        drawShadow(c2d, sx + 16, sy + 28, 22, 6.5);
        sprClean(c2d, (theme === "desert_canyon") ? "d4.acacia_r" : "d4.acacia_g", sx - 16, sy - 32, 64, 64);
        return true;
      }
      const m = h % 10;
      if (!belowGiant && (m === 0 || m === 5) && (theme === "desert_oasis" || theme === "desert_canyon")) {
        drawPalmProp(c2d, sx, sy, r, c);
      } else if (m <= 3 || theme === "desert_temple") {
        drawRockProp(c2d, sx, sy, r, c, false);
      } else if (!belowGiant && m <= 6) {
        drawCactusProp(c2d, sx, sy, r, c, t);
      } else {
        drawShadow(c2d, sx + 16, sy + 27, 11, 4);
        sprClean(c2d, "d4.obush_" + (h & 3), sx, sy - 2, 32, 32);
      }
      return true;
    }

    if (isNearBorderPassage(session, r, c)) {
      if (theme === "desert_oasis" || (h & 1)) {
        drawShadow(c2d, sx + 16, sy + 27, 11, 4);
        sprClean(c2d, "d4.obush_" + (h & 3), sx, sy - 2, 32, 32);
      } else {
        drawRockProp(c2d, sx, sy, r, c, false);
      }
      return true;
    }

    if (theme === "desert_oasis") {
      if (!belowGiant && (h % 3) !== 0) drawPalmProp(c2d, sx, sy, r, c);
      else {
        const f = Math.floor(t * 2.2 + (h & 3)) & 3;
        drawShadow(c2d, sx + 16, sy + 27, 11, 4);
        sprClean(c2d, ((h & 2) ? "d4.abush_r" : "d4.abush_g") + f, sx, sy - 2, 32, 32);
      }
      return true;
    }

    if (theme === "desert_temple" || theme === "desert_vallee") {
      const m = h % 10;
      if (m <= 4) {
        drawRockProp(c2d, sx, sy, r, c, false);
      } else if (!belowGiant && m <= 6 && theme !== "desert_temple") {
        drawCactusProp(c2d, sx, sy, r, c, t);
      } else if (!belowGiant && m === 7 && theme === "desert_vallee") {
        drawPalmProp(c2d, sx, sy, r, c);
      } else {
        const f = Math.floor(t * 2.2 + (h & 3)) & 3;
        drawShadow(c2d, sx + 16, sy + 27, 11, 4);
        sprClean(c2d, "d4.abush_g" + f, sx, sy - 2, 32, 32);
      }
      return true;
    }

    const m = h % 10;
    if (m <= 3) {
      drawRockProp(c2d, sx, sy, r, c, false);
    } else if (!belowGiant && m <= 6) {
      drawCactusProp(c2d, sx, sy, r, c, t);
    } else if (!belowGiant && m === 7) {
      drawPalmProp(c2d, sx, sy, r, c);
    } else {
      const f = Math.floor(t * 2.2 + (h & 3)) & 3;
      drawShadow(c2d, sx + 16, sy + 27, 11, 4);
      sprClean(c2d, "d4.abush_g" + f, sx, sy - 2, 32, 32);
    }
    return true;
  }

  /* ==========================================================================
     7. PASSAGES 2-CASES, BOUCHE DE CAVERNE Z0, PORTE DU RELAIS Z1 & AUTEL BOSS Z6
     ========================================================================== */
  function drawDesertTrailGate(c2d, sx, sy, t, dir, isFirstOfPair) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
    c2d.save();

    /* Un seul panneau bois sur l'épaule extérieure de la paire 2-cases (jamais au milieu de la piste) */
    if (isFirstOfPair) {
      const signKey = (dir === "west") ? "d4.sign_l" : "d4.sign_r";
      let signX = sx - 18, signY = sy - 6;
      if (dir === "west") { signX = sx + 6; signY = sy - 22; }
      else if (dir === "east") { signX = sx + 2; signY = sy - 22; }
      else if (dir === "south") { signX = sx - 18; signY = sy - 10; }
      drawShadow(c2d, signX + 12, signY + 22, 8, 3.5);
      sprClean(c2d, signKey, signX, signY, 24, 24);
    }

    const cx = sx + 16, cy = sy + 16;
    const grad = c2d.createRadialGradient(cx, cy, 2, cx, cy, 15);
    grad.addColorStop(0, `rgba(254, 243, 199, ${(0.32 + 0.14 * pulse).toFixed(2)})`);
    grad.addColorStop(0.65, `rgba(245, 158, 11, ${(0.16 + 0.08 * pulse).toFixed(2)})`);
    grad.addColorStop(1, "rgba(245, 158, 11, 0)");
    c2d.fillStyle = grad;
    c2d.beginPath();
    c2d.arc(cx, cy, 15, 0, Math.PI * 2);
    c2d.fill();

    const bob = Math.sin(t * 3.4) * 2.0;
    c2d.strokeStyle = `rgba(254, 249, 195, ${(0.74 + 0.22 * pulse).toFixed(2)})`;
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

  function drawCavernMouthPassage(c2d, sx, sy, c, cm, t) {
    const isL = (c === cm.x0);
    const pulse = 0.25 + 0.14 * Math.sin(t * 2.6);
    spr(c2d, "d4.mesa_bm", sx, sy, TILE_PX, TILE_PX);
    c2d.save();
    c2d.fillStyle = "#5c3314";
    if (isL) c2d.fillRect(sx + 2, sy, 5, TILE_PX - 2);
    else c2d.fillRect(sx + TILE_PX - 7, sy, 5, TILE_PX - 2);
    c2d.fillStyle = "#120c08";
    c2d.fillRect(isL ? sx + 7 : sx, sy, isL ? TILE_PX - 7 : TILE_PX - 7, TILE_PX - 2);

    const gx = isL ? sx + TILE_PX : sx;
    const g = c2d.createRadialGradient(gx, sy + 18, 2, gx, sy + 18, 22);
    g.addColorStop(0, `rgba(56, 189, 248, ${pulse.toFixed(2)})`);
    g.addColorStop(0.6, `rgba(245, 158, 11, ${(pulse * 0.45).toFixed(2)})`);
    g.addColorStop(1, "rgba(56, 189, 248, 0)");
    c2d.fillStyle = g;
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);

    const bob = Math.sin(t * 3.2) * 1.6;
    c2d.strokeStyle = "rgba(254, 243, 199, 0.85)";
    c2d.lineWidth = 2.0;
    c2d.beginPath();
    c2d.moveTo(sx + 11, sy + 20 - bob);
    c2d.lineTo(sx + 16, sy + 14 - bob);
    c2d.lineTo(sx + 21, sy + 20 - bob);
    c2d.stroke();
    c2d.restore();
    return true;
  }

  function drawRelayDoorPassage(c2d, sx, sy, isLeft, t) {
    const pulse = 0.42 + 0.24 * Math.sin(t * 2.8);
    c2d.fillStyle = "#8a5629";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    const dk = isLeft ? "interior.fdr.frame.wood.door_l" : "interior.fdr.frame.wood.door_r";
    if (!spr(c2d, dk, sx, sy, TILE_PX, TILE_PX)) {
      c2d.fillStyle = "#4a2812";
      c2d.fillRect(sx + (isLeft ? 4 : 0), sy + 4, TILE_PX - 4, TILE_PX - 4);
    }
    c2d.fillStyle = `rgba(253, 224, 71, ${(pulse * 0.45).toFixed(2)})`;
    c2d.fillRect(sx + (isLeft ? 6 : 2), sy + 8, TILE_PX - 8, TILE_PX - 10);
    return true;
  }

  function drawDesertPassage(c2d, sx, sy, r, c, t, themeHint, session) {
    const theme = themeHint || _activeTheme;
    const lm = getLandmarks(session);
    const db = WE.DESERT_BUILDINGS;
    if (db && db.drawPassage && db.drawPassage(c2d, sx, sy, r, c, t, theme, session)) return true;

    if (lm && lm.cavernMouth && r === lm.cavernMouth.y &&
        (c === lm.cavernMouth.x0 || c === lm.cavernMouth.x1)) {
      return drawCavernMouthPassage(c2d, sx, sy, c, lm.cavernMouth, t);
    }
    if (theme === "desert_oasis" && lm && lm.relayBuilding && r === lm.relayBuilding.doorY &&
        (c === lm.relayBuilding.doorX0 || c === lm.relayBuilding.doorX1)) {
      return drawRelayDoorPassage(c2d, sx, sy, c === lm.relayBuilding.doorX0, t);
    }

    const p = findPassageAt(session, r, c);
    const dir = getPassageDir(session, p || { x: c, y: r });
    const isFirst = Boolean(!p || !p.id || p.id.endsWith("_0"));
    drawDesertTrailGate(c2d, sx, sy, t, dir, isFirst);
    return true;
  }

  function drawDesertBossAltar(c2d, sx, sy, bossAlive, t) {
    const db = WE.DESERT_BUILDINGS;
    if (db && db.drawBossAltar && db.drawBossAltar(c2d, sx, sy, bossAlive, t)) return true;
    const pulse = 0.5 + 0.35 * Math.sin(t * 3.0);
    c2d.save();
    c2d.fillStyle = "#b4783c";
    c2d.fillRect(sx + 2, sy + 2, TILE_PX - 4, TILE_PX - 4);
    c2d.fillStyle = "#e7c38a";
    c2d.fillRect(sx + 5, sy + 5, TILE_PX - 10, TILE_PX - 10);
    c2d.strokeStyle = bossAlive ? `rgba(245, 158, 11, ${pulse.toFixed(2)})` : "rgba(56, 189, 248, 0.75)";
    c2d.lineWidth = 2.2;
    c2d.beginPath();
    c2d.arc(sx + 16, sy + 16, 9, 0, Math.PI * 2);
    c2d.stroke();
    c2d.restore();
    return true;
  }

  /* ==========================================================================
     8. ANNEXE SOUTERRAINE Z2 (CAVERNE DES SABLES) & ANNEXE INTÉRIEURE Z7 (RELAIS)
     ========================================================================== */
  function drawCaverneFloor(c2d, sx, sy, r, c) {
    const h = tileHash(r, c, 947);
    const key = (h % 4 === 0) ? "d4.ochre_1" : "d4.ochre_0";
    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) {
      c2d.fillStyle = "#8c653e";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }
    c2d.fillStyle = "rgba(18, 12, 8, 0.24)";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
  }

  function drawCaverneWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const db = WE.DESERT_BUILDINGS;
    if (db && db.drawCaverneWall && db.drawCaverneWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, session)) return true;

    const lm = getLandmarks(session);
    const prop = findLandmarkPropAt(lm, r, c);
    if (prop) {
      drawCaverneFloor(c2d, sx, sy, r, c);
      return drawLandmarkProp(c2d, sx, sy, r, c, t, prop, true);
    }

    const s2W = isGridWall(session, r + 2, c);
    if (!sW) {
      if (!wW || !eW) drawCaverneFloor(c2d, sx, sy, r, c);
      const bk = (!wW && eW) ? "d4.cwall_bl" : ((wW && !eW) ? "d4.cwall_br" : "d4.cwall_bm");
      spr(c2d, bk, sx, sy, TILE_PX, TILE_PX);
      return true;
    }
    if (!s2W) {
      if (!wW || !eW) drawCaverneFloor(c2d, sx, sy, r, c);
      const fk = (!wW && eW) ? "d4.cwall_fl" : ((wW && !eW) ? "d4.cwall_fr" : "d4.cwall_fm");
      spr(c2d, fk, sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "#1a130e";
      c2d.fillRect(sx, sy, TILE_PX, 4);
      return true;
    }

    c2d.fillStyle = "#1a130e";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    if (!wW) { c2d.fillStyle = "#5c4932"; c2d.fillRect(sx, sy, 4, TILE_PX); }
    if (!eW) { c2d.fillStyle = "#5c4932"; c2d.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX); }
    if (!nW) { c2d.fillStyle = "#5c4932"; c2d.fillRect(sx, sy, TILE_PX, 4); }
    return true;
  }

  function drawCaverneSouthExit(c2d, sx, sy, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.6);
    c2d.save();
    const cone = c2d.createLinearGradient(sx, sy + TILE_PX, sx, sy - 6);
    cone.addColorStop(0, `rgba(254, 243, 199, ${(0.56 + 0.14 * pulse).toFixed(2)})`);
    cone.addColorStop(0.6, `rgba(245, 158, 11, ${(0.22 + 0.08 * pulse).toFixed(2)})`);
    cone.addColorStop(1, "rgba(245, 158, 11, 0)");
    c2d.fillStyle = cone;
    c2d.fillRect(sx - 2, sy - 6, TILE_PX + 4, TILE_PX + 6);
    const bob = Math.sin(t * 3.2) * 1.8;
    c2d.strokeStyle = `rgba(254, 252, 232, ${(0.74 + 0.22 * pulse).toFixed(2)})`;
    c2d.lineWidth = 2.2;
    c2d.beginPath();
    c2d.moveTo(sx + 11, sy + 13 + bob);
    c2d.lineTo(sx + 16, sy + 19 + bob);
    c2d.lineTo(sx + 21, sy + 13 + bob);
    c2d.stroke();
    c2d.restore();
    return true;
  }

  function drawRelaisGround(c2d, sx, sy, r, c, tile, session) {
    const db = WE.DESERT_BUILDINGS;
    if (db && db.drawRelaisGround && db.drawRelaisGround(c2d, sx, sy, r, c, tile, session)) return true;

    const fk = ((r + c) & 1) ? "interior.fdr.floor.stone.1" : "interior.fdr.floor.stone.0";
    if (!spr(c2d, fk, sx, sy, TILE_PX, TILE_PX)) {
      c2d.fillStyle = ((r + c) & 1) ? "#c8a474" : "#bc9868";
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    }
    if (tile === T_PATH && c >= 9 && c <= 12 && r >= 10 && r <= 17) {
      const rl = c === 9 ? "l" : (c === 12 ? "r" : "");
      const tb = r === 10 ? "t" : (r === 17 ? "b" : "");
      const sl = (tb + rl) || "c";
      spr(c2d, "interior.fdr.carpet.amber." + sl, sx, sy, TILE_PX, TILE_PX);
    } else if (tile === T_PASSAGE) {
      const mk = (c === 10) ? "interior.fdr.exit_mat.l" : "interior.fdr.exit_mat.r";
      spr(c2d, mk, sx, sy, TILE_PX, TILE_PX);
    }
    return true;
  }

  function drawRelaisWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const db = WE.DESERT_BUILDINGS;
    if (db && db.drawRelaisWall && db.drawRelaisWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, session)) return true;

    const lm = getLandmarks(session);
    const prop = findLandmarkPropAt(lm, r, c);
    if (prop) {
      drawRelaisGround(c2d, sx, sy, r, c, T_FLOOR, session);
      return drawLandmarkProp(c2d, sx, sy, r, c, t, prop, false);
    }

    /* Mobilier intérieur (comptoir aux épices, tables et couchettes nomades) */
    if (r >= 4 && r <= 18 && c >= 3 && c <= 18) {
      drawRelaisGround(c2d, sx, sy, r, c, T_FLOOR, session);
      c2d.fillStyle = (r === 14) ? "#991b1b" : "#7c4a21";
      c2d.fillRect(sx + 2, sy + 4, TILE_PX - 4, TILE_PX - 6);
      c2d.fillStyle = (r === 14) ? "#fbbf24" : "#c99255";
      c2d.fillRect(sx + 4, sy + 6, TILE_PX - 8, TILE_PX - 12);
      return true;
    }

    if (r === 3 && c >= 3 && c <= 18) {
      const pos = c === 3 ? "l" : (c === 18 ? "r" : "m");
      if (spr(c2d, "interior.fdr.wall.cream.bot." + pos, sx, sy, TILE_PX, TILE_PX)) return true;
    }
    if (r === 2 && c >= 3 && c <= 18) {
      const pos = c === 3 ? "l" : (c === 18 ? "r" : "m");
      if (spr(c2d, "interior.fdr.wall.cream.top." + pos, sx, sy, TILE_PX, TILE_PX)) return true;
    }

    const isVoid = r < 2 || r > 19 || c < 2 || c > 19;
    c2d.fillStyle = isVoid ? "#140e09" : "#5c3b20";
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    return true;
  }

  /* ==========================================================================
     9. ATMOSPHÈRES THERMIQUES, BRASIERS & HALOS D'OASIS
     ========================================================================== */
  function drawDesertAtmosphere(rc, themeHint) {
    const { ctx, session, camX, camY, viewW, viewH, t } = rc;
    const lm = getLandmarks(session);
    const db = WE.DESERT_BUILDINGS;
    if (db && db.drawAtmosphere && db.drawAtmosphere(rc, themeHint)) return;

    if (themeHint === "desert_caverne") {
      ctx.save();
      ctx.fillStyle = "rgba(12, 10, 14, 0.24)";
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.globalCompositeOperation = "lighter";
      if (lm && lm.cavernProps) {
        for (let i = 0; i < lm.cavernProps.length; i++) {
          const p = lm.cavernProps[i];
          if (p.kind !== "brazier") continue;
          const bx = p.x * TILE_PX - camX + 16;
          const by = p.y * TILE_PX - camY + 12;
          const rad = 60 + 7 * Math.sin(t * 3.4 + i);
          const g = ctx.createRadialGradient(bx, by, 4, bx, by, rad);
          g.addColorStop(0, "rgba(251, 191, 36, 0.30)");
          g.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    if (themeHint === "desert_relais") {
      ctx.save();
      ctx.fillStyle = "rgba(28, 16, 8, 0.12)";
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
      return;
    }

    /* Voile solaire ambré léger + halos des cascades Z4 et brasiers Z4/Z5/Z6 */
    ctx.save();
    const shimmer = 0.04 + 0.02 * Math.sin(t * 1.4);
    ctx.fillStyle = `rgba(251, 191, 36, ${shimmer.toFixed(3)})`;
    ctx.fillRect(0, 0, viewW, viewH);

    if (themeHint === "desert_canyon" && lm && lm.waterfalls) {
      for (let i = 0; i < lm.waterfalls.length; i++) {
        const wf = lm.waterfalls[i];
        const yBot = wf.yBot !== undefined ? wf.yBot : wf.y1;
        const wx = ((wf.x0 + wf.x1 + 1) * 0.5) * TILE_PX - camX;
        const wy = (yBot + 0.6) * TILE_PX - camY;
        const span = Math.max(3, (wf.x1 - wf.x0 + 1));
        const rad = Math.max(56, span * 17) + 7 * Math.sin(t * 2.5 + i);
        const g = ctx.createRadialGradient(wx, wy, 4, wx, wy, rad);
        g.addColorStop(0, "rgba(224, 242, 254, 0.25)");
        g.addColorStop(1, "rgba(186, 230, 253, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(wx, wy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (lm) {
      const firePts = [];
      const lists = [lm.canyonProps, lm.royalObelisks, lm.braziers];
      for (let l = 0; l < lists.length; l++) {
        const arr = lists[l];
        if (!Array.isArray(arr)) continue;
        for (let i = 0; i < arr.length; i++) {
          if (arr[i] && arr[i].kind === "brazier") firePts.push(arr[i]);
        }
      }
      if (lm.bossAltar) firePts.push({ x: lm.bossAltar.x, y: lm.bossAltar.y, isAltar: true });
      if (firePts.length > 0) {
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < firePts.length; i++) {
          const pt = firePts[i];
          const px = pt.x * TILE_PX - camX + 16;
          const py = pt.y * TILE_PX - camY + 12;
          const rad = (pt.isAltar ? 88 : 56) + 7 * Math.sin(t * 3.5 + i);
          const g = ctx.createRadialGradient(px, py, 5, px, py, rad);
          g.addColorStop(0, pt.isAltar ? "rgba(253, 224, 71, 0.28)" : "rgba(251, 146, 60, 0.24)");
          g.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  /* ==========================================================================
     10. ENREGISTREMENT DES 8 RENDERERS Z0..Z7 SUR window._WE.BIOME_RENDERERS
     ========================================================================== */
  function createOutdoorDesertRenderer(themeId) {
    return {
      id: themeId,
      skipWallCastShadow: true,
      ensureLoaded,
      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        ensureLoaded(rc && rc.session);
        if (!ready("d4.sand_0") || !ready("d4.po_c_tl")) return false;
        const session = rc && rc.session;
        setContext(themeId, session);
        const db = WE.DESERT_BUILDINGS;
        if (db && db.drawGroundTile && db.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, themeId)) return true;

        drawDesertBaseFloor(ctx, sx, sy, r, c, themeId, session);
        if (tile === T_PATH || tile === T_CAMP || tile === T_ALTAR || tile === T_FOUNTAIN || tile === T_PASSAGE) {
          drawDesertPath(ctx, sx, sy, r, c, nb, themeId, session);
        } else if (tile === T_HAZARD) {
          drawOasisWater(ctx, sx, sy, r, c, rc.t, nb, themeId, session);
        } else if (tile === T_BRIDGE) {
          drawDesertBridge(ctx, sx, sy, r, c, rc.t, nb, themeId, session);
        }
        return true;
      },
      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
        if (!ready("d4.sand_0")) return;
        const session = rc && rc.session;
        setContext(themeId, session);
        drawDesertGroundDecal(ctx, sx, sy, r, c, tile, themeId, session, rc && rc.t);
      },
      drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
        if (!ready("d4.sand_0")) return false;
        const session = rc && rc.session;
        setContext(themeId, session);
        const db = WE.DESERT_BUILDINGS;
        if (db && db.drawReliefTile && db.drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra, themeId)) return true;

        if (tile === T_GRASS) {
          return drawDesertTallGrass(ctx, sx, sy, r, c, rc.t, extra ? extra.pDx : 0, extra ? extra.pDy : 0, Boolean(extra && extra.mov), themeId);
        }
        if (tile === T_PASSAGE) {
          return drawDesertPassage(ctx, sx, sy, r, c, rc.t, themeId, session);
        }
        if (tile === T_ALTAR) {
          return drawDesertBossAltar(ctx, sx, sy, Boolean(extra && extra.bossAlive), rc.t);
        }
        return false;
      },
      drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
        if (!ready("d4.tgrass_1_fg")) return false;
        setContext(themeId, _activeSession);
        return drawDesertTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving);
      },
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        if (!ready("d4.palm_a")) return false;
        setContext(themeId, _activeSession);
        return drawDesertWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, themeId, _activeSession);
      },
      drawWallCanopy() {
        return true;
      },
      drawAtmosphere(rc) {
        if (!ready("d4.sand_0")) return;
        setContext(themeId, rc && rc.session);
        drawDesertAtmosphere(rc, themeId);
      }
    };
  }

  WE.BIOME_RENDERERS.desert_porte  = createOutdoorDesertRenderer("desert_porte");
  WE.BIOME_RENDERERS.desert_oasis  = createOutdoorDesertRenderer("desert_oasis");
  WE.BIOME_RENDERERS.desert_erg    = createOutdoorDesertRenderer("desert_erg");
  WE.BIOME_RENDERERS.desert_canyon = createOutdoorDesertRenderer("desert_canyon");
  WE.BIOME_RENDERERS.desert_vallee = createOutdoorDesertRenderer("desert_vallee");
  WE.BIOME_RENDERERS.desert_temple = createOutdoorDesertRenderer("desert_temple");

  WE.BIOME_RENDERERS.desert_caverne = {
    id: "desert_caverne",
    skipWallCastShadow: true,
    ensureLoaded,
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
      ensureLoaded(rc && rc.session);
      if (!ready("d4.ochre_0") || !ready("d4.ps_c_tl")) return false;
      const session = rc && rc.session;
      setContext("desert_caverne", session);
      const db = WE.DESERT_BUILDINGS;
      if (db && db.drawCaverneGround && db.drawCaverneGround(ctx, sx, sy, r, c, tile, nb, rc)) return true;

      drawCaverneFloor(ctx, sx, sy, r, c);
      if (tile === T_PATH || tile === T_PASSAGE || tile === T_FOUNTAIN) {
        drawDesertPath(ctx, sx, sy, r, c, nb, "desert_caverne", session);
      } else if (tile === T_HAZARD) {
        drawOasisWater(ctx, sx, sy, r, c, rc.t, nb, "desert_caverne", session);
      } else if (tile === T_BRIDGE) {
        drawDesertBridge(ctx, sx, sy, r, c, rc.t, nb, "desert_caverne", session);
      }
      return true;
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
      if (!ready("d4.crock_a") || tile !== T_FLOOR) return;
      const h = tileHash(r, c, 983);
      if ((h % 18) === 0) sprClean(ctx, (h & 1) ? "d4.peb_a" : "d4.peb_b", sx + 4, sy + 4, 24, 24);
    },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc) {
      if (!ready("d4.ochre_0")) return false;
      const session = rc && rc.session;
      setContext("desert_caverne", session);
      if (tile === T_PASSAGE) return drawCaverneSouthExit(ctx, sx, sy, rc.t);
      return false;
    },
    drawTallGrassForeground() {
      return false;
    },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
      if (!ready("d4.cwall_bm")) return false;
      setContext("desert_caverne", _activeSession);
      return drawCaverneWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeSession);
    },
    drawWallCanopy() {
      return true;
    },
    drawAtmosphere(rc) {
      if (!ready("d4.ochre_0")) return;
      setContext("desert_caverne", rc && rc.session);
      drawDesertAtmosphere(rc, "desert_caverne");
    }
  };

  WE.BIOME_RENDERERS.desert_relais = {
    id: "desert_relais",
    skipWallCastShadow: true,
    ensureLoaded,
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
      ensureLoaded(rc && rc.session);
      const session = rc && rc.session;
      setContext("desert_relais", session);
      return drawRelaisGround(ctx, sx, sy, r, c, tile, session);
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
      const db = WE.DESERT_BUILDINGS;
      if (db && db.drawRelaisDecal) db.drawRelaisDecal(ctx, sx, sy, r, c, tile, rc);
    },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc) {
      const db = WE.DESERT_BUILDINGS;
      if (db && db.drawRelaisRelief && db.drawRelaisRelief(ctx, sx, sy, r, c, tile, rc)) return true;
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
      setContext("desert_relais", _activeSession);
      return drawRelaisWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeSession);
    },
    drawWallCanopy() {
      return true;
    },
    drawAtmosphere(rc) {
      setContext("desert_relais", rc && rc.session);
      drawDesertAtmosphere(rc, "desert_relais");
    }
  };

  WE._desertRenderHelpers = {
    SHEETS_NEEDED,
    ensureLoaded,
    ready,
    spr,
    sprClean,
    tileHash,
    inBox,
    drawDesertBaseFloor,
    drawDesertPath,
    drawOasisWater,
    drawDesertBridge,
    drawDesertTrailGate,
    drawLandmarkProp
  };

  registerSprites();
})();
