/* ============================================================================
   BIOME 5 — VOLCAN CENDRÉ : RENDU TERRAIN, DÉCORS & AMBIANCE (v74b+v74c — B2/B3)
   9 zones Z0..Z8 via v5.* (window.VolcanAtlas / MapEngine.SpriteAtlas) + repli procédural.
   Enregistre window._WE.BIOME_RENDERERS.volcan + les 9 clés themeHint.
   Expose window._WE._volcanRenderHelpers pour v74c (décors) et v75a/v75b (bâtiments).
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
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
  const TH         = WE._terrainHelpers || {};

  const tileHash = TH.tileHash || ((r, c, salt) => {
    let h = ((r * 374761393) ^ (c * 668265263) ^ ((salt || 0) * 1442695041)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  });

  const isPathTile = TH.isPathTile || (t => (
    t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE
  ));

  const F_ASH    = ["v5.ash_fill_0","v5.ash_fill_1","v5.ash_fill_2","v5.ash_fill_3"];
  const F_BASALT = ["v5.basalt_fill_0","v5.basalt_fill_1","v5.basalt_fill_2","v5.basalt_fill_3"];
  const F_SCORIA = ["v5.scoria_0","v5.scoria_1","v5.scoria_2","v5.scoria_3"];
  const F_SLOPE  = ["v5.slope_warm_0","v5.slope_warm_1","v5.slope_warm_2","v5.slope_warm_3"];
  const F_OBSID  = ["v5.obsid_0","v5.obsid_1","v5.obsid_2","v5.basalt_fill_0"];
  const F_CAVE   = ["v5.cave_floor_0","v5.cave_floor_1","v5.cave_floor_2","v5.cave_floor_3"];
  const F_FORGE  = ["v5.forge_stone_0","v5.forge_stone_1","v5.forge_stone_2","v5.forge_stone_3"];
  const F_FORGE2 = ["v5.forge_stone_4","v5.forge_stone_5","v5.forge_stone_0","v5.forge_stone_1"];
  const P_CINDER = ["v5.path_cinder_0","v5.path_cinder_1","v5.path_cinder_2"];
  const P_OCHRE  = ["v5.path_ochre_0","v5.path_ochre_1","v5.path_ochre_2","v5.path_ochre_3"];
  const P_WOOD   = ["v5.forge_wood_0","v5.forge_wood_1","v5.forge_wood_2","v5.forge_wood_3"];

  const ZONE_PROFILES = {
    volcan_pied:        { floor: F_ASH,    alt: F_BASALT, path: P_CINDER, grass: F_SCORIA, lava: "blava", rim: null,        wall: "ash_cliff",    fc:"#3b3536", pc:"#5c4d44", gc:"#473532", wc:"#2b2426", wt:"#494042", lc:"#d94e1f" },
    volcan_avant_poste: { floor: F_BASALT, alt: F_ASH,    path: P_OCHRE,  grass: F_SCORIA, lava: "lava",  rim: null,        wall: "basalt_cliff", fc:"#343238", pc:"#6b5542", gc:"#443433", wc:"#26232a", wt:"#45414b", lc:"#f97316" },
    volcan_boyau:       { floor: F_CAVE,   alt: F_OBSID,  path: P_CINDER, grass: F_SCORIA, lava: "dlava", rim: "plava_rim", wall: "cave",         fc:"#262025", pc:"#4a3b37", gc:"#362728", wc:"#1a1419", wt:"#332830", lc:"#ea580c" },
    volcan_scories:     { floor: F_SCORIA, alt: F_ASH,    path: P_CINDER, grass: F_SLOPE,  lava: "blava", rim: null,        wall: "basalt_cliff", fc:"#3c312e", pc:"#5f4c42", gc:"#53392e", wc:"#292122", wt:"#473a38", lc:"#ea580c" },
    volcan_gorges:      { floor: F_OBSID,  alt: F_BASALT, path: P_OCHRE,  grass: F_SCORIA, lava: "lava",  rim: "dlava_rim", wall: "obsidian",     fc:"#292631", pc:"#685140", gc:"#3b2c32", wc:"#1a1724", wt:"#39334a", lc:"#fb923c" },
    volcan_caldeira:    { floor: F_SLOPE,  alt: F_SCORIA, path: P_OCHRE,  grass: F_SLOPE,  lava: "magma", rim: null,        wall: "basalt_cliff", fc:"#43312d", pc:"#70533f", gc:"#59382d", wc:"#2b1f20", wt:"#4d3835", lc:"#f97316" },
    volcan_remparts:    { floor: F_BASALT, alt: F_OBSID,  path: P_OCHRE,  grass: F_SCORIA, lava: "dlava", rim: "dlava_rim", wall: "rampart",      fc:"#312f36", pc:"#6b5645", gc:"#433434", wc:"#222029", wt:"#484452", lc:"#ea580c" },
    volcan_cratere:     { floor: F_BASALT, alt: F_OBSID,  path: P_OCHRE,  grass: F_SLOPE,  lava: "magma", rim: "dlava_rim", wall: "rampart",      fc:"#2d252b", pc:"#6d4e3d", gc:"#52322b", wc:"#1d161d", wt:"#42343f", lc:"#ff6b1a" },
    volcan_forge:       { floor: F_FORGE,  alt: F_FORGE2, path: P_WOOD,   grass: F_FORGE2, lava: "dlava", rim: "plava_rim", wall: "forge",        fc:"#3a3534", pc:"#5c4738", gc:"#332e2e", wc:"#242124", wt:"#4a4347", lc:"#f97316" }
  };
  const ZONE_IDS = Object.keys(ZONE_PROFILES);

  let _loadTriggered = false;
  let _activeTheme = "volcan_pied";
  let _activeSession = null;
  const _cleanCache = Object.create(null);
  const _spriteDims = Object.create(null);

  function getAtlas() {
    return (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas || null;
  }
  function getVolcanAtlas() {
    return window.VolcanAtlas || WE.VOLCAN_ATLAS || null;
  }
  function getVolcanDef() {
    return (WE.CONNECTED_BIOMES && WE.CONNECTED_BIOMES.volcan) || null;
  }

  function syncSpriteDims() {
    const va = getVolcanAtlas();
    if (!va || !va.COORDS) return;
    for (const sid in va.COORDS) {
      const defs = va.COORDS[sid];
      for (const k in defs) _spriteDims[k] = [defs[k][2], defs[k][3]];
    }
  }

  function ensureLoaded(session) {
    if (session) _activeSession = session;
    if (_loadTriggered) return;
    syncSpriteDims();
    const va = getVolcanAtlas();
    if (!va) return;
    _loadTriggered = true;
    if (typeof va.register === "function") va.register();
    if (typeof va.loadAll === "function") va.loadAll();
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
        entry = _cleanCache[key] = { canvas: off, sw, sh };
      }
    }
    if (!entry) return a.drawTile(c2d, key, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    c2d.imageSmoothingEnabled = false;
    c2d.drawImage(entry.canvas, 1, 1, entry.sw, entry.sh, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    return true;
  }

  function setContext(themeHint, session) {
    if (themeHint && ZONE_PROFILES[themeHint]) _activeTheme = themeHint;
    if (session) _activeSession = session;
  }

  function resolveTheme(themeHint, session) {
    if (themeHint && ZONE_PROFILES[themeHint]) return themeHint;
    if (session && session.themeHint && ZONE_PROFILES[session.themeHint]) return session.themeHint;
    if (session && session.areaId && ZONE_PROFILES[session.areaId]) return session.areaId;
    return _activeTheme && ZONE_PROFILES[_activeTheme] ? _activeTheme : "volcan_pied";
  }

  function getZoneProfile(themeHint) {
    return ZONE_PROFILES[themeHint] || ZONE_PROFILES.volcan_pied;
  }

  function getGridCell(session, r, c) {
    const g = session && session.grid;
    if (!g || r < 0 || c < 0 || r >= g.length || c >= g[r].length) return T_WALL;
    return g[r][c];
  }

  function isGridWall(session, r, c) { return getGridCell(session, r, c) === T_WALL; }
  function isLavaConn(session, r, c) { const t = getGridCell(session, r, c); return t === T_HAZARD || t === T_BRIDGE; }
  function isPathConn(session, r, c) { return isPathTile(getGridCell(session, r, c)); }

  function inBox(r, c, b) {
    if (!b) return false;
    if (Array.isArray(b)) return c >= b[0] && r >= b[1] && c <= b[2] && r <= b[3];
    if (b.x0 !== undefined && b.y0 !== undefined) return c >= b.x0 && r >= b.y0 && c <= b.x1 && r <= b.y1;
    if (b.x0 !== undefined && b.yTop !== undefined) return c >= b.x0 && r >= b.yTop && c <= b.x1 && r <= (b.yBot !== undefined ? b.yBot : b.yTop);
    if (b.x !== undefined && b.y !== undefined) return c >= b.x && r >= b.y && c < b.x + (b.w || 1) && r < b.y + (b.h || 1);
    return false;
  }

  function getLavaFrame(t) { return Math.floor((t || 0) * 3.2) & 3; }
  function getAnim3Frame(t) { return Math.floor((t || 0) * 4.0) % 3; }

  /* 1. SOLS (CENDRES / BASALTE / SCORIES / GALERIE / FORGE) */
  function drawProcFloor(c2d, sx, sy, r, c, prof, isGrass) {
    const h = tileHash(r, c, 101);
    c2d.fillStyle = isGrass ? prof.gc : prof.fc;
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    c2d.fillStyle = isGrass ? "rgba(255,115,45,0.14)" : "rgba(255,255,255,0.05)";
    c2d.fillRect(sx + 4 + (h % 18), sy + 4 + ((h >> 5) % 18), 5, 3);
    c2d.fillStyle = "rgba(0,0,0,0.16)";
    c2d.fillRect(sx + 2 + ((h >> 9) % 22), sy + 10 + ((h >> 13) % 16), 6, 3);
  }

  function drawVolcanFloor(c2d, sx, sy, r, c, themeHint, session) {
    const prof = getZoneProfile(themeHint);
    const h = tileHash(r, c, 211);
    const wave = Math.sin(r * 0.32 + c * 0.27) + Math.cos(r * 0.19 - c * 0.31);
    const arr = (wave > 0.65 || (h % 7) === 0) ? prof.alt : prof.floor;
    if (!spr(c2d, arr[h % arr.length], sx, sy, TILE_PX, TILE_PX)) {
      drawProcFloor(c2d, sx, sy, r, c, prof, false);
    }
    if (themeHint !== "volcan_forge" && themeHint !== "volcan_boyau" && session && isGridWall(session, r - 1, c)) {
      c2d.fillStyle = "rgba(12, 8, 12, 0.24)";
      c2d.fillRect(sx, sy, TILE_PX, 5);
    }
  }

  /* 2. CHEMINS VOLCANIQUES & DALLAGES */
  function drawVolcanPath(c2d, sx, sy, r, c, nb, themeHint, session) {
    const prof = getZoneProfile(themeHint);
    const h = tileHash(r, c, 317);
    if (!spr(c2d, prof.path[h % prof.path.length], sx, sy, TILE_PX, TILE_PX)) {
      c2d.fillStyle = prof.pc;
      c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "rgba(255,210,160,0.08)";
      c2d.fillRect(sx + 4 + (h % 14), sy + 6 + ((h >> 4) % 14), 8, 4);
    }
    const nP = session ? isPathConn(session, r - 1, c) : Boolean(nb && isPathTile(nb.n));
    const sP = session ? isPathConn(session, r + 1, c) : Boolean(nb && isPathTile(nb.s));
    const wP = session ? isPathConn(session, r, c - 1) : Boolean(nb && isPathTile(nb.w));
    const eP = session ? isPathConn(session, r, c + 1) : Boolean(nb && isPathTile(nb.e));
    c2d.fillStyle = themeHint === "volcan_forge" ? "rgba(18,14,16,0.35)" : "rgba(24,16,14,0.32)";
    if (!nP) c2d.fillRect(sx, sy, TILE_PX, 2);
    if (!sP) c2d.fillRect(sx, sy + TILE_PX - 2, TILE_PX, 2);
    if (!wP) c2d.fillRect(sx, sy, 2, TILE_PX);
    if (!eP) c2d.fillRect(sx + TILE_PX - 2, sy, 2, TILE_PX);
  }

  /* 3. LAVE, MAGMA ANIMÉS (4 FRAMES), DOUVES & CHUTES DE LAVE */
  function pick3x3Pos(n, s, w, e) {
    if (!n && !w) return "tl";
    if (!n && !e) return "tr";
    if (!s && !w) return "bl";
    if (!s && !e) return "br";
    if (!n) return "t";
    if (!s) return "b";
    if (!w) return "l";
    if (!e) return "r";
    return "c";
  }

  function isLavaFallTile(r, c, themeHint, session) {
    if (!session) return null;
    const lm = session.landmarks;
    const lists = lm ? (lm.lavaFalls || lm.lavafalls || lm.cascades || lm.waterfalls) : null;
    if (Array.isArray(lists)) {
      for (let i = 0; i < lists.length; i++) {
        const lf = lists[i];
        if (inBox(r, c, lf)) {
          const topY = Array.isArray(lf) ? lf[1] : (lf.yTop ?? lf.y0 ?? lf.y);
          const botY = Array.isArray(lf) ? lf[3] : (lf.yBot ?? lf.y1 ?? (lf.y + (lf.h || 1) - 1));
          const lx   = Array.isArray(lf) ? lf[0] : (lf.x0 !== undefined ? lf.x0 : lf.x);
          const rx   = Array.isArray(lf) ? lf[2] : (lf.x1 !== undefined ? lf.x1 : (lf.x + (lf.w || 1) - 1));
          return { isTop: r === topY, isBot: r === botY, isLeft: c === lx && lx < rx, isRight: c === rx && lx < rx };
        }
      }
    }
    if (themeHint === "volcan_gorges" || themeHint === "volcan_caldeira" ||
        themeHint === "volcan_boyau" || themeHint === "volcan_cratere") {
      if (getGridCell(session, r, c) !== T_HAZARD) return null;
      if ((tileHash(0, c, 709) % 3) !== 0) return null;
      const nWall = isGridWall(session, r - 1, c);
      if (nWall && getGridCell(session, r + 1, c) === T_HAZARD) {
        return { isTop: true, isBot: false, isLeft: false, isRight: false };
      }
      if (!nWall && isGridWall(session, r - 2, c) && getGridCell(session, r - 1, c) === T_HAZARD) {
        return { isTop: false, isBot: true, isLeft: false, isRight: false };
      }
    }
    return null;
  }

  function drawLavaFall(c2d, sx, sy, r, c, t, lf) {
    const f4 = getLavaFrame(t), f3 = getAnim3Frame(t);
    let key = "v5.lavafall_mid_" + f4;
    if (lf.isTop) key = "v5.lavafall_top_" + f4;
    else if (lf.isBot) key = "v5.lavafall_bot_" + f4;
    else if (lf.isLeft) key = "v5.lavafall_l_" + f4;
    else if (lf.isRight) key = "v5.lavafall_r_" + f4;

    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) {
      const shift = (f4 * 8) % TILE_PX;
      c2d.fillStyle = "#c2410c"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
      c2d.fillStyle = "#f97316"; c2d.fillRect(sx + 5, sy, TILE_PX - 10, TILE_PX);
      c2d.fillStyle = "#fde047";
      c2d.fillRect(sx + 10, sy + shift, 4, 10);
      c2d.fillRect(sx + 18, sy + ((shift + 14) % TILE_PX), 4, 10);
    } else if (lf.isTop || lf.isBot) {
      const ovKey = (lf.isTop ? "v5.cascade_t_" : "v5.cascade_b_") + ["a","b","c","d"][c & 3] + "_" + f3;
      if (ready(ovKey)) {
        c2d.save(); c2d.globalAlpha = 0.45;
        spr(c2d, ovKey, sx, sy, TILE_PX, TILE_PX);
        c2d.restore();
      }
    }
  }

  function drawProcLava(c2d, sx, sy, r, c, t, prof, pos, isDeep) {
    const f4 = getLavaFrame(t);
    const pulse = 0.5 + 0.5 * Math.sin((t || 0) * 2.6 + r * 0.7 + c * 0.5);
    c2d.fillStyle = isDeep ? "#b91c1c" : prof.lc;
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    const shift = f4 * 4;
    c2d.fillStyle = `rgba(254,240,138,${(0.35 + 0.25 * pulse).toFixed(2)})`;
    c2d.fillRect(sx + 4 + ((shift + c * 3) % 12), sy + 6, 10, 4);
    c2d.fillRect(sx + 12 - ((shift + r * 2) % 8), sy + 19, 12, 4);
    c2d.fillStyle = "#291d1c";
    if (pos.indexOf("t") >= 0) c2d.fillRect(sx, sy, TILE_PX, 4);
    if (pos.indexOf("b") >= 0) c2d.fillRect(sx, sy + TILE_PX - 4, TILE_PX, 4);
    if (pos.indexOf("l") >= 0) c2d.fillRect(sx, sy, 4, TILE_PX);
    if (pos.indexOf("r") >= 0) c2d.fillRect(sx + TILE_PX - 4, sy, 4, TILE_PX);
  }

  function drawVolcanLava(c2d, sx, sy, r, c, t, nb, themeHint, session) {
    const prof = getZoneProfile(themeHint);
    const lf = isLavaFallTile(r, c, themeHint, session);
    if (lf) { drawLavaFall(c2d, sx, sy, r, c, t, lf); return; }

    const f4 = getLavaFrame(t);
    const nL = session ? isLavaConn(session, r - 1, c) : Boolean(nb && (nb.n === T_HAZARD || nb.n === T_BRIDGE));
    const sL = session ? isLavaConn(session, r + 1, c) : Boolean(nb && (nb.s === T_HAZARD || nb.s === T_BRIDGE));
    const wL = session ? isLavaConn(session, r, c - 1) : Boolean(nb && (nb.w === T_HAZARD || nb.w === T_BRIDGE));
    const eL = session ? isLavaConn(session, r, c + 1) : Boolean(nb && (nb.e === T_HAZARD || nb.e === T_BRIDGE));
    const pos = pick3x3Pos(nL, sL, wL, eL);
    const isCenter = pos === "c";
    const h = tileHash(r, c, 433);
    const kind = prof.lava || "lava";

    let key = "v5." + kind + "_" + pos + "_" + f4;
    if (isCenter) {
      const abc = ["a","b","c"][h % 3];
      if (kind === "magma") key = ((h % 11) === 0) ? ("v5.magma_crest_" + f4) : ("v5.magma_deep_" + abc + "_" + f4);
      else if (kind === "lava") key = ((h % 9) === 0) ? ("v5.lava_flow_" + f4) : ("v5.lava_fill_" + abc + "_" + f4);
      else if (kind === "blava") key = "v5.blava_fill_" + abc + "_" + f4;
    }

    const drawn = spr(c2d, key, sx, sy, TILE_PX, TILE_PX) ||
                  spr(c2d, "v5." + kind + "_c_" + f4, sx, sy, TILE_PX, TILE_PX);
    if (!drawn) { drawProcLava(c2d, sx, sy, r, c, t, prof, pos, isCenter); return; }

    if (prof.rim && !isCenter) spr(c2d, "v5." + prof.rim + "_" + pos + "_" + f4, sx, sy, TILE_PX, TILE_PX);
    if (isCenter && session) {
      const icPrefix = (prof.rim === "plava_rim") ? "plava" : kind;
      if (!isLavaConn(session, r - 1, c - 1)) spr(c2d, "v5." + icPrefix + "_ic_l_" + f4, sx, sy, TILE_PX, TILE_PX);
      if (!isLavaConn(session, r - 1, c + 1)) spr(c2d, "v5." + icPrefix + "_ic_r_" + f4, sx, sy, TILE_PX, TILE_PX);
    }
    if (!isCenter) {
      const glow = 0.14 + 0.08 * Math.sin((t || 0) * 3.1 + r + c);
      c2d.fillStyle = `rgba(255,140,40,${glow.toFixed(2)})`;
      if (!nL) c2d.fillRect(sx, sy, TILE_PX, 3);
      if (!sL) c2d.fillRect(sx, sy + TILE_PX - 3, TILE_PX, 3);
      if (!wL) c2d.fillRect(sx, sy, 3, TILE_PX);
      if (!eL) c2d.fillRect(sx + TILE_PX - 3, sy, 3, TILE_PX);
    }
  }

  /* 4. PONTS & RAMPES */
  function drawVolcanBridge(c2d, sx, sy, r, c, t, nb, themeHint, session) {
    drawVolcanLava(c2d, sx, sy, r, c, t, nb, themeHint, session);
    const nT = session ? getGridCell(session, r - 1, c) : (nb ? nb.n : T_FLOOR);
    const sT = session ? getGridCell(session, r + 1, c) : (nb ? nb.s : T_FLOOR);
    const wT = session ? getGridCell(session, r, c - 1) : (nb ? nb.w : T_FLOOR);
    const eT = session ? getGridCell(session, r, c + 1) : (nb ? nb.e : T_FLOOR);
    const nB = nT === T_BRIDGE, sB = sT === T_BRIDGE, wB = wT === T_BRIDGE, eB = eT === T_BRIDGE;
    const nL = nT === T_HAZARD, sL = sT === T_HAZARD, wL = wT === T_HAZARD, eL = eT === T_HAZARD;
    const isVert = ((nB?2:0)+(sB?2:0)+(wL?1:0)+(eL?1:0)) > ((wB?2:0)+(eB?2:0)+(nL?1:0)+(sL?1:0));
    const h = tileHash(r, c, 541);

    if (isVert) {
      const nSolid = !nB && !nL && nT !== T_WALL, sSolid = !sB && !sL && sT !== T_WALL;
      const key = nSolid ? "v5.bridge_v_t" : (sSolid ? "v5.bridge_v_b" : "v5.bridge_v_m");
      if (sprClean(c2d, key, sx, sy, TILE_PX, TILE_PX)) {
        if (nSolid || sSolid) sprClean(c2d, "v5.ramp_" + (h % 3), sx + 2, nSolid ? sy : sy + TILE_PX - 10, TILE_PX - 4, 10);
      } else {
        c2d.fillStyle = "#5b483c"; c2d.fillRect(sx + 3, sy, TILE_PX - 6, TILE_PX);
        c2d.fillStyle = "#362b28"; c2d.fillRect(sx + 2, sy, 3, TILE_PX); c2d.fillRect(sx + TILE_PX - 5, sy, 3, TILE_PX);
        c2d.fillStyle = "#7a6353"; for (let py = 3; py < TILE_PX; py += 7) c2d.fillRect(sx + 6, sy + py, TILE_PX - 12, 3);
      }
      c2d.fillStyle = "rgba(10,6,8,0.30)";
      if (wL) c2d.fillRect(sx, sy, 3, TILE_PX);
      if (eL) c2d.fillRect(sx + TILE_PX - 3, sy, 3, TILE_PX);
    } else {
      const wSolid = !wB && !wL && wT !== T_WALL, eSolid = !eB && !eL && eT !== T_WALL;
      const key = wSolid ? "v5.bridge_h_l" : (eSolid ? "v5.bridge_h_r" : ("v5.bridge_deck_" + (h % 3)));
      if (sprClean(c2d, key, sx, sy, TILE_PX, TILE_PX)) {
        if (wSolid || eSolid) sprClean(c2d, "v5.plank_" + ["a","b","c"][h % 3], wSolid ? sx : sx + TILE_PX - 10, sy + 4, 10, TILE_PX - 8);
      } else {
        c2d.fillStyle = "#5b483c"; c2d.fillRect(sx, sy + 3, TILE_PX, TILE_PX - 6);
        c2d.fillStyle = "#362b28"; c2d.fillRect(sx, sy + 2, TILE_PX, 3); c2d.fillRect(sx, sy + TILE_PX - 5, TILE_PX, 3);
        c2d.fillStyle = "#7a6353"; for (let px = 3; px < TILE_PX; px += 7) c2d.fillRect(sx + px, sy + 6, 3, TILE_PX - 12);
      }
      if (sL) { c2d.fillStyle = "rgba(10,6,8,0.30)"; c2d.fillRect(sx, sy + TILE_PX - 3, TILE_PX, 3); }
    }
  }

  /* 5. FALAISES, REMPARTS BASALTIQUES, PAROIS OBSIDIENNE & GALERIE */
  function drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW) {
    c2d.fillStyle = !sW ? prof.wc : prof.wt;
    c2d.fillRect(sx, sy, TILE_PX, TILE_PX);
    if (!sW) {
      c2d.fillStyle = prof.wt; c2d.fillRect(sx, sy, TILE_PX, 9);
      c2d.fillStyle = "rgba(255,220,190,0.08)"; c2d.fillRect(sx, sy + 8, TILE_PX, 2);
      c2d.fillStyle = "rgba(0,0,0,0.35)"; c2d.fillRect(sx, sy + TILE_PX - 4, TILE_PX, 4);
    } else {
      c2d.fillStyle = "rgba(0,0,0,0.22)";
      if (!nW) c2d.fillRect(sx, sy, TILE_PX, 3);
      if (!wW) c2d.fillRect(sx, sy, 3, TILE_PX);
      if (!eW) c2d.fillRect(sx + TILE_PX - 3, sy, 3, TILE_PX);
    }
  }

  function drawCliffWall(c2d, sx, sy, r, c, nW, sW, wW, eW, isAsh, prof) {
    const h = tileHash(r, c, 613);
    const s2W = _activeSession ? isGridWall(_activeSession, r + 2, c) : sW;
    if (!sW) {
      const key = isAsh ? ("v5.ash_wall_" + (h % 3)) : ("v5.cliff_base_" + (h % 4));
      if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) { drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW); return true; }
      if (!nW) spr(c2d, isAsh ? "v5.ash_t" : ("v5.cliff_top_" + (h & 1)), sx, sy, TILE_PX, 12);
      return true;
    }
    if (!s2W) {
      const key = !wW ? "v5.cliff_mid_l" : (!eW ? "v5.cliff_mid_r" : ("v5.cliff_wall_" + (h % 4)));
      if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW);
      return true;
    }
    let key;
    if (!nW && !wW) key = isAsh ? "v5.ash_tl" : "v5.basalt_tl";
    else if (!nW && !eW) key = "v5.cliff_top_r";
    else if (!nW) key = isAsh ? "v5.ash_t" : ("v5.cliff_top_" + (h & 1));
    else if (!wW) key = isAsh ? "v5.ash_rim_l" : "v5.basalt_l";
    else if (!eW) key = "v5.cliff_mid_r";
    else key = isAsh ? ("v5.ash_fill_" + (h % 4)) : ("v5.basalt_fill_" + (h % 4));
    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW);
    return true;
  }

  function drawRampartWall(c2d, sx, sy, r, c, nW, sW, wW, eW, prof) {
    const h = tileHash(r, c, 739);
    const s2W = _activeSession ? isGridWall(_activeSession, r + 2, c) : sW;
    if (!sW) {
      const key = !nW ? ("v5.wall_face_" + (h % 4)) : ("v5.wall_foot_" + (h % 4));
      if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) { drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW); return true; }
      if (!nW) spr(c2d, "v5.wall_rim_" + (h % 3), sx, sy, TILE_PX, 10);
      return true;
    }
    if (!s2W) {
      const key = (h & 1) ? ("v5.wall_face_" + (h % 4)) : ("v5.wall_low_" + (h % 3));
      if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW);
      return true;
    }
    const key = !nW ? ("v5.wall_top_" + (h % 3)) : ("v5.basalt_fill_" + (h % 4));
    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW);
    if (!wW || !eW) {
      c2d.fillStyle = "rgba(10,8,14,0.28)";
      if (!wW) c2d.fillRect(sx, sy, 3, TILE_PX);
      if (!eW) c2d.fillRect(sx + TILE_PX - 3, sy, 3, TILE_PX);
    }
    return true;
  }

  function drawObsidianWall(c2d, sx, sy, r, c, nW, sW, wW, eW, prof) {
    const h = tileHash(r, c, 811);
    const key = !sW ? ("v5.obsid_wall_" + (h % 3)) : (!nW ? ("v5.cliff_top_" + (h & 1)) : ("v5.obsid_" + (h % 3)));
    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) { drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW); return true; }
    if (!sW) { c2d.fillStyle = "rgba(167,139,250,0.10)"; c2d.fillRect(sx + 4, sy + 2, TILE_PX - 8, 2); }
    return true;
  }

  function drawCaveWall(c2d, sx, sy, r, c, nW, sW, wW, eW, prof) {
    const h = tileHash(r, c, 887);
    if (!nW && !sW && !wW && !eW) {
      drawVolcanFloor(c2d, sx, sy, r, c, "volcan_boyau", _activeSession);
      if (!sprClean(c2d, (h & 1) ? "v5.cave_pillar_a" : "v5.cave_pillar_b", sx, sy, TILE_PX, TILE_PX)) {
        drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW);
      }
      return true;
    }
    const key = !sW ? ("v5.cave_wall_" + (h % 4)) : (!nW ? "v5.cave_rim" : ("v5.cave_wall_" + ((h + 1) % 4)));
    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) { drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW); return true; }
    if (sW && nW && wW && eW) { c2d.fillStyle = "rgba(10,6,12,0.42)"; c2d.fillRect(sx, sy, TILE_PX, TILE_PX); }
    return true;
  }

  function drawForgeWall(c2d, sx, sy, r, c, nW, sW, wW, eW, prof) {
    const h = tileHash(r, c, 941);
    const lm = _activeSession && _activeSession.landmarks;
    const isFurnace = lm && lm.furnaceRect && inBox(r, c, lm.furnaceRect);
    const key = isFurnace ? ("v5.forge_iron_" + (h % 6)) : (!sW ? ("v5.wall_face_" + (h % 4)) : ("v5.wall_foot_" + (h % 4)));
    if (!spr(c2d, key, sx, sy, TILE_PX, TILE_PX)) drawProcWall(c2d, sx, sy, prof, nW, sW, wW, eW);
    if (isFurnace) { c2d.fillStyle = "rgba(251,146,60,0.24)"; c2d.fillRect(sx + 3, sy + TILE_PX - 7, TILE_PX - 6, 5); }
    return true;
  }

  function drawVolcanWall(c2d, sx, sy, r, c, t, nW, sW, wW, eW, themeHint, session) {
    const vb = WE.VOLCAN_BUILDINGS;
    if (vb && vb.drawWallTile && vb.drawWallTile(c2d, sx, sy, r, c, t, nW, sW, wW, eW, themeHint, session)) return true;
    if (WE._volcanDecorHooks && WE._volcanDecorHooks.drawWallTile && WE._volcanDecorHooks.drawWallTile(c2d, sx, sy, r, c, t, nW, sW, wW, eW, themeHint, session)) return true;
    const prof = getZoneProfile(themeHint);
    const vdef = getVolcanDef();

    if (themeHint === "volcan_pied" && vdef && vdef.isLavaTubeEntranceTile && vdef.isLavaTubeEntranceTile(r, c)) {
      const colIdx = c - 13;
      const archKey = r === 34
        ? (colIdx <= 0 ? "v5.tube_arch_l" : (colIdx >= 3 ? "v5.tube_arch_r" : "v5.tube_arch_c"))
        : (colIdx <= 0 ? "v5.tube_open_l" : (colIdx >= 3 ? "v5.tube_open_r" : "v5.tube_open_c"));
      if (spr(c2d, archKey, sx, sy, TILE_PX, TILE_PX)) return true;
    }

    if (vdef && vdef.isAreaRockyWall && vdef.isAreaRockyWall(themeHint, r, c)) {
      return prof.wall === "obsidian"
        ? drawObsidianWall(c2d, sx, sy, r, c, nW, sW, wW, eW, prof)
        : drawCliffWall(c2d, sx, sy, r, c, nW, sW, wW, eW, false, prof);
    }
    switch (prof.wall) {
      case "cave":      return drawCaveWall(c2d, sx, sy, r, c, nW, sW, wW, eW, prof);
      case "forge":     return drawForgeWall(c2d, sx, sy, r, c, nW, sW, wW, eW, prof);
      case "rampart":   return drawRampartWall(c2d, sx, sy, r, c, nW, sW, wW, eW, prof);
      case "obsidian":  return drawObsidianWall(c2d, sx, sy, r, c, nW, sW, wW, eW, prof);
      case "ash_cliff": return drawCliffWall(c2d, sx, sy, r, c, nW, sW, wW, eW, true, prof);
      default:          return drawCliffWall(c2d, sx, sy, r, c, nW, sW, wW, eW, false, prof);
    }
  }

  /* 6. SCORIES DENSES & REPÈRES DE PASSAGE (SOCLE v74b) */
  function drawVolcanScoriaBase(c2d, sx, sy, r, c, themeHint) {
    const prof = getZoneProfile(themeHint);
    const h = tileHash(r, c, 977);
    if (!spr(c2d, prof.grass[h % prof.grass.length], sx, sy, TILE_PX, TILE_PX)) {
      drawProcFloor(c2d, sx, sy, r, c, prof, true);
    }
    if ((h % 3) === 0) {
      if (ready("v5.ow_ember_" + (h & 3))) {
        c2d.save(); c2d.globalAlpha = 0.45;
        sprClean(c2d, "v5.ow_ember_" + (h & 3), sx + 4, sy + 4, 24, 24);
        c2d.restore();
      } else {
        c2d.fillStyle = "rgba(251,146,60,0.25)";
        c2d.fillRect(sx + 8 + (h % 12), sy + 10 + ((h >> 4) % 10), 4, 3);
      }
    }
  }

  function drawVolcanPassageMarker(c2d, sx, sy, r, c, t, session) {
    const pulse = 0.50 + 0.30 * Math.sin((t || 0) * 3.2);
    const mapSize = (session && session.mapSize) || 36;
    let dx = 0, dy = 1;
    if (r <= 2) { dx = 0; dy = -1; }
    else if (r >= mapSize - 3) { dx = 0; dy = 1; }
    else if (c <= 2) { dx = -1; dy = 0; }
    else if (c >= mapSize - 3) { dx = 1; dy = 0; }

    c2d.save();
    c2d.strokeStyle = `rgba(251,146,60,${pulse.toFixed(2)})`;
    c2d.lineWidth = 2.2; c2d.lineCap = "round"; c2d.lineJoin = "round";
    const cx = sx + 16, cy = sy + 16;
    c2d.beginPath();
    if (dy < 0)      { c2d.moveTo(cx - 6, cy + 3); c2d.lineTo(cx, cy - 4); c2d.lineTo(cx + 6, cy + 3); }
    else if (dy > 0) { c2d.moveTo(cx - 6, cy - 3); c2d.lineTo(cx, cy + 4); c2d.lineTo(cx + 6, cy - 3); }
    else if (dx < 0) { c2d.moveTo(cx + 3, cy - 6); c2d.lineTo(cx - 4, cy); c2d.lineTo(cx + 3, cy + 6); }
    else             { c2d.moveTo(cx - 3, cy - 6); c2d.lineTo(cx + 4, cy); c2d.lineTo(cx - 3, cy + 6); }
    c2d.stroke();
    c2d.restore();
    return true;
  }

  /* 7. ENREGISTREMENT Z0..Z8 + FAÇADE window._WE.BIOME_RENDERERS.volcan */
  function createVolcanRenderer(themeId) {
    return {
      id: themeId,
      skipWallCastShadow: true,
      ensureLoaded,
      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        const session = rc && rc.session;
        const theme = resolveTheme(themeId, session);
        ensureLoaded(session);
        setContext(theme, session);
        const vb = WE.VOLCAN_BUILDINGS;
        if (vb && vb.drawGroundTile && vb.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, theme)) return true;
        const t = (rc && rc.t) || 0;
        if (tile === T_HAZARD) { drawVolcanLava(ctx, sx, sy, r, c, t, nb, theme, session); return true; }
        if (tile === T_BRIDGE) { drawVolcanBridge(ctx, sx, sy, r, c, t, nb, theme, session); return true; }
        if (tile === T_GRASS)  { drawVolcanScoriaBase(ctx, sx, sy, r, c, theme); return true; }
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        if (tile === T_PATH || tile === T_PASSAGE || tile === T_CAMP || tile === T_ALTAR || tile === T_FOUNTAIN) {
          drawVolcanPath(ctx, sx, sy, r, c, nb, theme, session);
        }
        return true;
      },
      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
        const hooks = WE._volcanDecorHooks;
        if (hooks && hooks.drawGroundDecal) hooks.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, resolveTheme(themeId, rc && rc.session));
      },
      drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
        const session = rc && rc.session;
        const theme = resolveTheme(themeId, session);
        setContext(theme, session);
        const vb = WE.VOLCAN_BUILDINGS;
        if (vb && vb.drawReliefTile && vb.drawReliefTile(ctx, sx, sy, r, c, tile, rc, theme, extra)) return true;
        const hooks = WE._volcanDecorHooks;
        if (hooks && hooks.drawReliefTile && hooks.drawReliefTile(ctx, sx, sy, r, c, tile, rc, theme, extra)) return true;
        if (tile === T_GRASS) return true;
        if (tile === T_PASSAGE) return drawVolcanPassageMarker(ctx, sx, sy, r, c, rc && rc.t, session);
        return false;
      },
      drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
        const hooks = WE._volcanDecorHooks;
        return Boolean(hooks && hooks.drawTallGrassForeground && hooks.drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving, _activeTheme));
      },
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const theme = resolveTheme(themeId, _activeSession);
        setContext(theme, _activeSession);
        return drawVolcanWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, _activeSession);
      },
      drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const vb = WE.VOLCAN_BUILDINGS;
        if (vb && vb.drawWallCanopy && vb.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeTheme, _activeSession)) return true;
        if (WE._volcanDecorHooks && WE._volcanDecorHooks.drawWallCanopy) WE._volcanDecorHooks.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeTheme, _activeSession);
        return true;
      },
      drawAtmosphere(rc) {
        const hooks = WE._volcanDecorHooks;
        if (hooks && hooks.drawAtmosphere) hooks.drawAtmosphere(rc, resolveTheme(themeId, rc && rc.session));
      }
    };
  }

  for (let i = 0; i < ZONE_IDS.length; i++) {
    WE.BIOME_RENDERERS[ZONE_IDS[i]] = createVolcanRenderer(ZONE_IDS[i]);
  }

  WE.BIOME_RENDERERS.volcan = {
    id: "volcan",
    skipWallCastShadow: true,
    zones: ZONE_IDS,
    ensureLoaded,
    resolve(session) { return WE.BIOME_RENDERERS[resolveTheme(null, session)] || WE.BIOME_RENDERERS.volcan_pied; },
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) { return this.resolve(rc && rc.session).drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc); },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc) { return this.resolve(rc && rc.session).drawGroundDecal(ctx, sx, sy, r, c, tile, rc); },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) { return this.resolve(rc && rc.session).drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra); },
    drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) { return this.resolve(_activeSession).drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving); },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) { return this.resolve(_activeSession).drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW); },
    drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW) { return this.resolve(_activeSession).drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW); },
    drawAtmosphere(rc) { return this.resolve(rc && rc.session).drawAtmosphere(rc); }
  };

  WE._volcanRenderHelpers = {
    VERSION: "V8.0-v74c", ZONE_PROFILES, ZONE_IDS,
    ensureLoaded, ready, spr, sprClean, tileHash, inBox,
    getGridCell, isGridWall, isLavaConn, isPathConn, getLavaFrame, getAnim3Frame,
    getZoneProfile, resolveTheme, setContext,
    drawVolcanFloor, drawVolcanPath, drawVolcanLava, drawLavaFall,
    drawVolcanBridge, drawVolcanWall, drawVolcanScoriaBase, drawVolcanPassageMarker
  };

  syncSpriteDims();
})();

/*===BIOME 5 VOLCAN CENDRÉ:DÉCORS&AMBIANCE (v74c — B3)===*/
(()=>{
"use strict";
const WE=(window._WE=window._WE||{}),VH=WE._volcanRenderHelpers;
if (!VH) return;
const T_FLOOR=WE.T_FLOOR??0,T_GRASS=WE.T_GRASS??3,T_HAZARD=WE.T_HAZARD??4,
T_BRIDGE=WE.T_BRIDGE??5,T_PASSAGE=WE.T_PASSAGE??9,TPX=WE.TILE_PX||32;
const {ready,sprClean,tileHash,isGridWall,isLavaConn,isPathConn,
getLavaFrame,getAnim3Frame,drawVolcanFloor,drawVolcanPassageMarker}=VH;
const ABCD="abcd",PI2=Math.PI*2,_cache=typeof WeakMap !=="undefined"?new WeakMap():null;
const ZONE_AMBIENCE={};
const _amb={
volcan_pied:[18,12,.06,.30,13,14,0,4,"56,28,20,0.06","251,146,60","214,204,198"],
volcan_avant_poste:[14,14,.05,.30,17,16,24,2,"62,34,18,0.05","249,115,22","212,198,186"],
volcan_boyau:[8,16,.08,.20,11,15,16,2,"28,12,24,0.14","234,88,12","184,160,174"],
volcan_scories:[26,18,.09,.32,9,11,22,5,"68,26,16,0.08","249,115,22","206,188,176"],
volcan_gorges:[12,18,.08,.34,12,15,10,3,"38,20,48,0.09","192,132,252","196,186,214"],
volcan_caldeira:[22,26,.14,.30,8,13,18,5,"86,26,12,0.10","255,120,30","224,196,174"],
volcan_remparts:[18,16,.07,.32,15,18,20,2,"44,24,32,0.07","251,146,60","204,196,204"],
volcan_cratere:[16,24,.12,.28,10,22,18,0,"92,20,14,0.11","255,96,24","230,192,172"],
volcan_forge:[4,14,.05,.18,0,0,0,0,"46,22,10,0.08","251,146,60","226,198,170"]
};
for (const k in _amb) {
const r=_amb[k];
ZONE_AMBIENCE[k]={ash:r[0],ember:r[1],haze:r[2],shA:r[3],crack:r[4],rock:r[5],crys:r[6],craterMax:r[7],tint:"rgba("+r[8]+")",glow:r[9],ashC:r[10]};
}
const getAmb=th=>ZONE_AMBIENCE[th]||ZONE_AMBIENCE.volcan_pied;
const ck=(r,c)=>(r<<10)|c;
const rgba=(rgb,a)=>"rgba("+rgb+","+a.toFixed(2)+")";
const osc=(t,f,ph)=>.5+.5*Math.sin((t||0)*f+(ph||0));
const fR=(ctx,x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
const fE=(ctx,x,y,rx,ry,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,PI2);ctx.fill();};
const fP=(ctx,sx,sy,p,c)=>{
ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(sx+p[0],sy+p[1]);
for (let i=2;i<p.length;i+=2) ctx.lineTo(sx+p[i],sy+p[i+1]);
ctx.closePath();ctx.fill();
};
const drawEllipseShadow=(ctx,x,y,rx,ry,a)=>fE(ctx,x,y,rx,ry,rgba("10,5,8",a));
function markRect(set,b,pad=0) {
if (!b) return;
const x0=Array.isArray(b)?b[0]:(b.x0??b.x),y0=Array.isArray(b)?b[1]:(b.y0??b.y);
const x1=Array.isArray(b)?b[2]:(b.x1??(b.x+(b.w||1) -1)),y1=Array.isArray(b)?b[3]:(b.y1??(b.y+(b.h||1) -1));
if (x0===undefined||y0===undefined) return;
for (let r=y0 -pad;r<=y1+pad;r++) for (let c=x0 -pad;c<=x1+pad;c++) if (r>=0&&c>=0) set.add(ck(r,c));
}
const markPt=(set,pt,p=0)=>pt&&pt.x !==undefined&&markRect(set,[pt.x,pt.y,pt.x,pt.y],p);
function buildSessionIndex(s,theme) {
const propMap=new Map(),propList=[],poiMap=new Map(),chestMap=new Map();
const blocked=new Set(),craterSet=new Set(),craterList=[],lm=s&&s.landmarks;
if (lm&&typeof lm==="object") {
for (const k in lm) {
const v=lm[k];
if (Array.isArray(v)&&v[0]&&typeof v[0].x==="number"&&typeof v[0].kind==="string")
for (const pr of v) {propMap.set(ck(pr.y,pr.x),pr);propList.push(pr);markPt(blocked,pr,1);}
}
if (lm.forgeBuilding) {
markRect(blocked,lm.forgeBuilding,2);
if (lm.forgeBuilding.parvisY0 !==undefined) markRect(blocked,[lm.forgeBuilding.x0 -1,lm.forgeBuilding.parvisY0,lm.forgeBuilding.x1+1,lm.forgeBuilding.parvisY1+1]);
}
markRect(blocked,lm.furnaceRect,2);markRect(blocked,lm.partitionWall,1);
markRect(blocked,lm.cliffRect,1);markRect(blocked,lm.sanctuaryEnclosure,1);
if (lm.lavaTubeMouth) markRect(blocked,[lm.lavaTubeMouth.x0 -1,lm.lavaTubeMouth.y -1,lm.lavaTubeMouth.x1+1,lm.lavaTubeMouth.y+2]);
markPt(blocked,lm.campSpot,2);markPt(blocked,lm.altarSpot,3);
if (Array.isArray(lm.npcSpots)) lm.npcSpots.forEach(n=>markPt(blocked,n,1));
}
const pois=(s&&s.pois&&s.pois.length)?s.pois:(s&&s.poiSpots);
if (Array.isArray(pois)) pois.forEach(p=>{if (p&&p.x !==undefined) {poiMap.set(ck(p.y,p.x),p);markPt(blocked,p,1);}});
const chests=(s&&s.chests&&s.chests.length)?s.chests:(s&&s.chestSpots);
if (Array.isArray(chests)) chests.forEach(ch=>{if (ch&&ch.x !==undefined) {chestMap.set(ck(ch.y,ch.x),ch);markPt(blocked,ch,1);}});
if (s) {
if (s.startX !==undefined) markPt(blocked,{x:s.startX,y:s.startY},2);
markPt(blocked,s.minibossSpot,2);markPt(blocked,s.guardianChestSpot,1);
if (s.bossX>=0&&s.bossY>=0) markPt(blocked,{x:s.bossX,y:s.bossY},3);
if (Array.isArray(s.passages)) s.passages.forEach(p=>markPt(blocked,p,2));
}
const amb=getAmb(theme),g=s&&s.grid;
if (g&&amb.craterMax>0) {
const H=g.length,W=g[0]?g[0].length:0;
for (let r=3;r<H -3&&craterList.length<amb.craterMax;r++) {
for (let c=3;c<W -3&&craterList.length<amb.craterMax;c++) {
if (g[r][c] !==T_FLOOR||(tileHash(r,c,1307) % 41) !==0||blocked.has(ck(r,c))) continue;
let ok=true;
for (let dr=-1;dr<=1&&ok;dr++) for (let dc=-1;dc<=1&&ok;dc++) {
const t=g[r+dr][c+dc];if ((t !==T_FLOOR&&t !==T_GRASS)||blocked.has(ck(r+dr,c+dc))) ok=false;
}
if (!ok||craterList.some(x=>Math.abs(x.r -r)<6&&Math.abs(x.c -c)<6)) continue;
craterSet.add(ck(r,c));craterList.push({r,c});markRect(blocked,[c -1,r -1,c+1,r+1]);
}
}
}
return {grid:g,theme,pN:pois?pois.length:0,cN:chests?chests.length:0,propMap,propList,poiMap,chestMap,blocked,craterSet,craterList};
}
function getSessionIndex(s,theme) {
if (!s) return null;
if (!_cache) return buildSessionIndex(s,theme);
const hit=_cache.get(s),pN=(s.pois&&s.pois.length)||(s.poiSpots&&s.poiSpots.length)||0,cN=(s.chests&&s.chests.length)||(s.chestSpots&&s.chestSpots.length)||0;
if (hit&&hit.grid===s.grid&&hit.theme===theme&&hit.pN===pN&&hit.cN===cN) return hit;
const idx=buildSessionIndex(s,theme);_cache.set(s,idx);return idx;
}
function drawVolcanCastShadow(ctx,sx,sy,r,c,theme,s) {
if (!s) return;
const nW=isGridWall(s,r -1,c),wW=isGridWall(s,r,c -1),nwW=isGridWall(s,r -1,c -1);
if (!nW&&!wW&&!nwW) return;
const a=getAmb(theme).shA;
if (nW) {fR(ctx,sx,sy,TPX,7,rgba("10,5,8",a));fR(ctx,sx,sy+7,TPX,4,rgba("10,5,8",a*.45));}
if (wW) {fR(ctx,sx,sy,5,TPX,rgba("10,5,8",a*.72));fR(ctx,sx+5,sy,3,TPX,rgba("10,5,8",a*.30));}
if (!nW&&!wW&&nwW) fR(ctx,sx,sy,6,6,rgba("10,5,8",a*.55));
}
const isNearLava=(s,r,c)=>isLavaConn(s,r -1,c)||isLavaConn(s,r+1,c)||isLavaConn(s,r,c -1)||isLavaConn(s,r,c+1);
const isGuarded=(s,ch)=>Boolean(ch&&ch.guarded&&s&&s.miniboss&&!s.miniboss.defeated);
function drawVolcanPoiBase(ctx,sx,sy,poi,t) {
const used=Boolean(poi&&poi.used),tp=(poi&&(poi.type==="spring"||poi.type==="stele"))?poi.type:"shrine";
const p=used?0:osc(t,3.8,poi?poi.x*1.3:0);
drawEllipseShadow(ctx,sx+16,sy+25,14,5.5,used?.28:.42);
ctx.save();fE(ctx,sx+16,sy+21,13,6,"#261e24");
ctx.strokeStyle=used?"rgba(120,108,118,0.45)":(tp==="stele"?"rgba(251,146,60,0.68)":"rgba(245,158,11,0.62)");
ctx.lineWidth=1.4;ctx.stroke();
if (!used) {
const rgb=tp==="stele"?(poi&&poi.steleTier==="rare"?"251,146,60":"216,120,255"):(tp==="spring"?"52,211,153":"253,186,116");
ctx.strokeStyle=rgba(rgb,.28+.25*p);ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(sx+16,sy+21,9.5,4,0,0,PI2);ctx.stroke();
}
ctx.restore();
}
function drawVolcanChestBase(ctx,sx,sy,ch,t,s) {
const op=Boolean(ch&&ch.opened),gd=!op&&isGuarded(s,ch),p=op?0:osc(t,4,ch?ch.x:0);
drawEllipseShadow(ctx,sx+16,sy+25,13,5,op?.25:.42);
ctx.save();fR(ctx,sx+4,sy+18,24,9,gd?"#33191d":"#292228");
ctx.strokeStyle=gd?rgba("248,113,113",.45+.35*p):(op?"rgba(100,90,98,0.40)":rgba("251,146,60",.32+.26*p));
ctx.lineWidth=1.3;ctx.strokeRect(sx+4.5,sy+18.5,23,8);
fR(ctx,sx+6,sy+20,2,2,"#524652");fR(ctx,sx+24,sy+20,2,2,"#524652");
ctx.restore();
}
function drawVolcanPoiAccent(ctx,sx,sy,poi,t) {
if (!poi||poi.used) return;
const rgb=poi.type==="stele"?"251,146,60":(poi.type==="spring"?"110,231,183":"253,224,71");
const bt=(t||0)*1.9+poi.x*1.1+poi.y*.7;
for (let i=0;i<3;i++) {
const ph=(bt+i*2.1) % 3,a=Math.sin((ph/3)*Math.PI)*.65;
if (a>.04) fR(ctx,Math.round(sx+16+Math.sin(bt*1.6+i*2.4)*7),Math.round(sy+18 -ph*7.5),2,2,rgba(rgb,a));
}
}
function drawVolcanChestAccent(ctx,sx,sy,ch,t,s) {
if (!ch||ch.opened) return;
const p=osc(t,4.4,ch.x*1.5);
if (isGuarded(s,ch)) {ctx.strokeStyle=rgba("239,68,68",.32+.28*p);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(sx+16,sy+16,11+p*1.8,0,PI2);ctx.stroke();}
else {const py=sy+8 -Math.round(p*2),col=rgba("254,215,170",.28+.25*p);fR(ctx,sx+15,py,2,4,col);fR(ctx,sx+14,py+1,4,2,col);}
}
function drawMagmaCrack(ctx,sx,sy,r,c,t,nl) {
const h=tileHash(r,c,1103),p=.45+.40*Math.sin((t||0)*2.8+r*.9+c*.7);
if (sprClean(ctx,"v5.magma_crack_"+ABCD[h&3],sx+2,sy+2,28,28)) {fR(ctx,sx+8,sy+11,16,10,rgba("255,115,28",(nl?.24:.14)*p));return;}
ctx.save();ctx.strokeStyle="#1c1214";ctx.lineWidth=3.2;ctx.beginPath();ctx.moveTo(sx+6,sy+22);ctx.lineTo(sx+14,sy+15);ctx.lineTo(sx+25,sy+10);ctx.stroke();
ctx.strokeStyle=rgba("251,146,60",.55+.35*p);ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
}
function drawGroundEmberVent(ctx,sx,sy,r,c,t) {
const h=tileHash(r,c,1181),ab=ABCD[h&3],f3=getAnim3Frame((t||0)+(h&7)*.25),p=osc(t,3.4,r+c);
if (!sprClean(ctx,"v5.ember_vent_"+ab,sx+3,sy+4,26,24)) {
drawEllipseShadow(ctx,sx+16,sy+19,10,5,.45);fE(ctx,sx+16,sy+17,8,4.5,"#261b1c");fE(ctx,sx+16,sy+17,4.5,2.2,rgba("249,115,22",.50+.35*p));
}
const lip="v5.vent_lip_"+ab+"_"+f3;
if (ready(lip)) {ctx.save();ctx.globalAlpha=.45+.25*p;sprClean(ctx,lip,sx+6,sy+2,20,18);ctx.restore();}
}
function drawMagmaCraterDecal(ctx,sx,sy,r,c,t) {
const p=osc(t,2.5,r*.6+c*.8),f3=getAnim3Frame((t||0)+r*.3);
drawEllipseShadow(ctx,sx+16,sy+20,22,14,.32);
if (!sprClean(ctx,"v5.magma_crater",sx -8,sy -8,48,48)) {
fE(ctx,sx+16,sy+16,19,13,"#2a1f22");fE(ctx,sx+16,sy+15,16,10,"#453335");
fE(ctx,sx+16,sy+16,11,6.5,"#c2410c");fE(ctx,sx+16,sy+16,6,3.2,rgba("253,224,71",.45+.35*p));return;
}
fE(ctx,sx+16,sy+16,12,8,rgba("251,146,60",.14+.12*p));
const lip="v5.vent_lip_"+ABCD[(r+c)&3]+"_"+f3;
if (ready(lip)) {ctx.save();ctx.globalAlpha=.38;sprClean(ctx,lip,sx+4,sy -2,24,20);ctx.restore();}
}
function drawSmallVolcanRock(ctx,sx,sy,r,c) {
const h=tileHash(r,c,1237),ox=(h % 7) -3,oy=((h>>3) % 5) -2;
drawEllipseShadow(ctx,sx+16+ox,sy+22+oy,7,3,.30);
const k=(h&3)===0?("v5.ow_rock_"+(h % 6)):((h&1)?("v5.rock_prop_"+(h&3)):((h&2)?"v5.basalt_rock_a":"v5.basalt_rock_b"));
if (!sprClean(ctx,k,sx+7+ox,sy+9+oy,18,16)) {fR(ctx,sx+10+ox,sy+13+oy,11,8,"#3b3238");fR(ctx,sx+11+ox,sy+13+oy,8,3,"#5c5058");}
}
function drawSmallObsidianShard(ctx,sx,sy,r,c,t) {
const h=tileHash(r,c,1291),ox=(h % 7) -3,gl=osc(t,3.1,r*2.1+c*1.7);
drawEllipseShadow(ctx,sx+16+ox,sy+23,6,2.6,.32);
if (!sprClean(ctx,(h&1)?"v5.obsidian_crys_a":"v5.obsidian_crys_b",sx+10+ox,sy+5,13,21)) fP(ctx,sx+ox,sy,[16,7,21,21,11,21],"#1e162e");
fR(ctx,sx+14+ox,sy+9,2,4,rgba("216,180,254",.35*gl));
}
function drawGroundDecal(ctx,sx,sy,r,c,tile,rc,theme) {
const s=rc&&rc.session,t=(rc&&rc.t)||0,idx=getSessionIndex(s,theme),k=ck(r,c);
if (tile !==T_HAZARD&&tile !==T_BRIDGE) drawVolcanCastShadow(ctx,sx,sy,r,c,theme,s);
if (idx) {
const poi=idx.poiMap.get(k);if (poi) {drawVolcanPoiBase(ctx,sx,sy,poi,t);return;}
const ch=idx.chestMap.get(k);if (ch) {drawVolcanChestBase(ctx,sx,sy,ch,t,s);return;}
}
if (tile !==T_FLOOR) return;
if (idx&&idx.craterSet.has(k)) {drawMagmaCraterDecal(ctx,sx,sy,r,c,t);return;}
if (idx&&idx.blocked.has(k)) return;
const amb=getAmb(theme),h=tileHash(r,c,1361),nl=s&&isNearLava(s,r,c);
if (amb.crack>0&&(h % (nl?Math.max(3,Math.floor(amb.crack*.45)):amb.crack))===0) {(((h>>8) % 5)===0?drawGroundEmberVent:drawMagmaCrack)(ctx,sx,sy,r,c,t,nl);return;}
if (amb.crys>0&&((h>>4) % amb.crys)===0) {drawSmallObsidianShard(ctx,sx,sy,r,c,t);return;}
if (amb.rock>0&&((h>>6) % amb.rock)===0&&!(s&&isPathConn(s,r -1,c)&&isPathConn(s,r+1,c))) drawSmallVolcanRock(ctx,sx,sy,r,c);
}
function drawPropBasaltRock(ctx,sx,sy,r,c) {
const h=tileHash(r,c,1423);drawEllipseShadow(ctx,sx+16,sy+26,13,5.2,.45);
if ((h % 3) !==0&&sprClean(ctx,"v5.rock_large_a",sx,sy -2,TPX,TPX)) return;
if (sprClean(ctx,(h&1)?"v5.basalt_rock_a":"v5.basalt_rock_b",sx+2,sy+4,28,24)) {sprClean(ctx,"v5.ow_rock_"+(h % 6),sx+13,sy+14,15,14);return;}
fP(ctx,sx,sy,[5,27,8,10,18,6,27,13,28,27],"#2b232a");fP(ctx,sx,sy,[9,12,18,7,25,13,17,16],"#4c404b");
}
function drawPropFumerolle(ctx,sx,sy,r,c,t) {
const h=tileHash(r,c,1487),ab=ABCD[h&3],f3=getAnim3Frame((t||0)+(h&7)*.22),p=osc(t,3.8,r+c);
drawEllipseShadow(ctx,sx+16,sy+26,14,5.5,.46);
if (!sprClean(ctx,"v5.ember_vent_"+ab,sx+1,sy+4,30,26)) {fP(ctx,sx,sy,[4,27,10,12,22,12,28,27],"#2a1e20");fE(ctx,sx+16,sy+14,5.5,2.6,rgba("255,115,24",.65+.30*p));}
sprClean(ctx,"v5.vent_lip_"+ab+"_"+f3,sx+4,sy+2,24,20);
ctx.save();ctx.globalAlpha=.80;
if (!sprClean(ctx,"v5.fumarole_b_"+ab+"_"+f3,sx+4,sy -6,24,24)) fE(ctx,sx+16,sy+8 -f3*2,7,7,rgba("210,196,190",.35+.15*p));
ctx.restore();
}
function drawPropFumerolleCanopy(ctx,sx,sy,r,c,t) {
const h=tileHash(r,c,1487),ab=ABCD[h&3],f3=getAnim3Frame((t||0)+(h&7)*.22),sw=Math.round(Math.sin((t||0)*2.4+r*.8+c)*2.5);
ctx.save();
ctx.globalAlpha=.72;const mOk=sprClean(ctx,"v5.fumarole_m_"+ab+"_"+f3,sx+3+sw,sy -24,26,24);
ctx.globalAlpha=.50;const tOk=sprClean(ctx,"v5.fumarole_t_"+ab+"_"+f3,sx+2+sw*1.4,sy -42,28,22);
if (!mOk&&!tOk) for (let i=0;i<3;i++) {const ph=((t||0)*.9+i*.33+(h&3)*.15) % 1;fE(ctx,sx+16+sw*(1+ph)+(i -1)*3,sy -6 -ph*34,5+ph*6,5+ph*6,rgba("216,204,198",(1 -ph)*.42));}
ctx.restore();
}
function drawPropObsidian(ctx,sx,sy,r,c,t,isPillar) {
const h=tileHash(r,c,1543),gl=osc(t,3,r*1.4+c*.9);
drawEllipseShadow(ctx,sx+16,sy+27,11.5,4.6,.46);
if (isPillar&&sprClean(ctx,(h&1)?"v5.cave_pillar_a":"v5.cave_pillar_b",sx+3,sy -2,26,30)) {fR(ctx,sx+12,sy+4,3,14,rgba("192,132,252",.22*gl));return;}
if (!isPillar&&sprClean(ctx,(h&1)?"v5.obsidian_crys_a":"v5.obsidian_crys_b",sx+4,sy -10,24,39)) {fR(ctx,sx+13,sy -2,2,11,rgba("216,180,254",.32*gl));return;}
fP(ctx,sx,sy,[16,-4,25,14,23,27,9,27,7,14],"#181126");fP(ctx,sx,sy,[16,-2,16,26,9,26,8,14],"#3b2762");
fR(ctx,sx+14,sy+2,2,12,rgba("216,180,254",.45*gl));
}
function drawPropStalagmite(ctx,sx,sy,r,c) {
const h=tileHash(r,c,1601);drawEllipseShadow(ctx,sx+16,sy+26,11,4.4,.44);
if (sprClean(ctx,(h&1)?"v5.cave_pillar_b":"v5.cave_pillar_a",sx+4,sy+1,24,27)) return;
fP(ctx,sx,sy,[16,2,25,26,7,26],"#32272f");fP(ctx,sx,sy,[16,3,16,26,9,26],"#52414d");
}
function drawPropBrazier(ctx,sx,sy,r,c,t) {
const f4=getLavaFrame((t||0)*1.35+(r+c)*.2),fl=osc(t,8.5,r*2.1+c*1.3);
drawEllipseShadow(ctx,sx+16,sy+26,11,4.5,.44);
if (!sprClean(ctx,"v5.brazier_"+f4,sx+3,sy+2,26,26)) {
fR(ctx,sx+10,sy+16,12,10,"#2a2326");fR(ctx,sx+7,sy+12,18,6,"#473b40");
fE(ctx,sx+16,sy+11,7,4.5,"#ea580c");fE(ctx,sx+16,sy+9 -fl*1.5,4,4.5,"#fde047");
}
fE(ctx,sx+16,sy+10,10+fl*2,10+fl*2,rgba("253,186,116",.18+.16*fl));
}
const UTIL_PROPS={
anvil_ext:["v5.forge_iron_1",3,4,26,24,"#3f3b45"],anvil:["v5.forge_iron_1",3,4,26,24,"#3f3b45"],
quench_tub:["v5.forge_quench_0",3,6,26,22,"#2f4e63"],quench:["v5.forge_quench_0",3,6,26,22,"#2f4e63"],
ore_crate:["v5.int_crate",3,10,26,18,"#5c4330"],supply_rack:["v5.int_shelf_a",4,-4,24,32,"#4e392a"],
weapon_rack:["v5.int_shelf_b",4,-4,24,32,"#4e392a"],tool_rack:["v5.int_shelf_b",4,-4,24,32,"#4e392a"],
workbench:["v5.int_table_l",2,6,28,22,"#5c4330"],table:["v5.int_table_l",2,6,28,22,"#5c4330"],
map_table:["v5.int_map_a",4,8,24,20,"#684e38"],bunk:["v5.int_bunk_l",4,2,24,28,"#5c3b36"],
bed:["v5.int_bunk_l",4,2,24,28,"#5c3b36"],pot:["v5.int_pot_a",6,10,20,18,"#6e4b3a"]
};
function drawPropUtility(ctx,sx,sy,kind) {
drawEllipseShadow(ctx,sx+16,sy+26,11,4.5,.42);
const u=UTIL_PROPS[kind];
if (u) {
if (!sprClean(ctx,u[0],sx+u[1],sy+u[2],u[3],u[4])) {fR(ctx,sx+6,sy+9,20,17,u[5]);fR(ctx,sx+8,sy+11,16,4,"rgba(255,255,255,0.14)");}
} else drawPropBasaltRock(ctx,sx,sy,0,0);
}
function drawDecorWallTile(ctx,sx,sy,r,c,t,nW,sW,wW,eW,theme,s) {
const idx=getSessionIndex(s,theme),pr=idx&&idx.propMap.get(ck(r,c));
if (!pr) return false;
drawVolcanFloor(ctx,sx,sy,r,c,theme,s);
const k=pr.kind;
if (k==="basalt_rock") drawPropBasaltRock(ctx,sx,sy,r,c);
else if (k==="fumerolle") drawPropFumerolle(ctx,sx,sy,r,c,t);
else if (k==="obsidian_spike"||k==="obsidian_pillar") drawPropObsidian(ctx,sx,sy,r,c,t,k==="obsidian_pillar");
else if (k==="stalagmite") drawPropStalagmite(ctx,sx,sy,r,c);
else if (k==="brazier") drawPropBrazier(ctx,sx,sy,r,c,t);
else if (UTIL_PROPS[k]) drawPropUtility(ctx,sx,sy,k);
else drawPropBasaltRock(ctx,sx,sy,r,c);
return true;
}
function drawDecorWallCanopy(ctx,sx,sy,r,c,t,nW,sW,wW,eW,theme,s) {
const idx=getSessionIndex(s,theme),pr=idx&&idx.propMap.get(ck(r,c));
if (pr) {
if (pr.kind==="fumerolle") drawPropFumerolleCanopy(ctx,sx,sy,r,c,t);
else if (pr.kind==="brazier") {
const bt=(t||0)*2.6+r*1.3+c;
for (let i=0;i<2;i++) {const ph=(bt+i*.5) % 1;fR(ctx,Math.round(sx+15+Math.sin(bt*3+i*2.1)*4),Math.round(sy+4 -ph*16),2,2,rgba(ph<.45?"254,240,138":"249,115,22",(1 -ph)*.85));}
} else if (pr.kind==="obsidian_spike"||pr.kind==="obsidian_pillar") {
const gl=osc(t,3.2,r*1.7+c);
if (gl>.72) {const col=rgba("233,213,255",(gl -.72)*2.2);fR(ctx,sx+15,sy -6,2,4,col);fR(ctx,sx+14,sy -5,4,2,col);}
}
return true;
}
if (!sW&&s&&(theme==="volcan_caldeira"||theme==="volcan_gorges"||theme==="volcan_scories")) {
const h=tileHash(r,c,1709);
if ((h % 7)===0&&isLavaConn(s,r+1,c)) {
const k="v5.ridge_rim_"+ABCD[h&3]+"_"+getAnim3Frame((t||0)+(h&3)*.3);
if (ready(k)) {ctx.save();ctx.globalAlpha=.42;sprClean(ctx,k,sx+2,sy -6,28,16);ctx.restore();}
}
}
return false;
}
function drawScoriaRelief(ctx,sx,sy,r,c,t,theme,ex) {
const h=tileHash(r,c,1801),sw=Math.sin((t||0)*2.2+r*.7+c*.9)*1.1;
const px=(ex&&ex.mov&&Math.abs(ex.pDx)<.85&&Math.abs(ex.pDy)<.85)?(ex.pDx>=0?-3:3):0;
if ((h % 2)===0) {ctx.save();ctx.globalAlpha=.72;sprClean(ctx,(h&4)?("v5.ow_ember_"+(h&3)):("v5.rock_prop_"+(h&3)),sx+4+(h % 6)+px*.3,sy+6+((h>>3) % 6),18,16);ctx.restore();}
const ep=osc(t,3.6,r*1.3+c*1.1),col=theme==="volcan_gorges"?"#2d2240":"#3a2524";
for (let i=0;i<3;i++) {
const bx=6+i*9+((h>>(i*2)) % 4),by=24 -((h>>(i*3+1)) % 5),tip=bx+sw+px*.45;
fP(ctx,sx,sy,[bx -3,by,tip,by -9 -(i&1)*3,bx+3,by],col);
if (((h+i)&3)===0) fR(ctx,Math.round(sx+tip -1),sy+by -5,2,2,rgba("251,146,60",.55*ep));
}
return true;
}
function drawTallGrassForeground(ctx,sx,sy,r,c,t,pDx,pDy,pMoving,theme) {
const h=tileHash(r,c,1877),push=pMoving?(pDx>=0?-3.5:3.5):0,p=osc(t,5.2,r+c),col=theme==="volcan_gorges"?"#261c38":"#301e1f";
for (let i=0;i<3;i++) {const bx=7+i*9+((h>>i)&3);fP(ctx,sx,sy,[bx -3,30,bx+push*.5,20 -(i&1)*3,bx+3,30],col);}
if (pMoving) {const ec=rgba("253,186,116",.65*p);fR(ctx,Math.round(sx+10+push),Math.round(sy+21 -p*5),2,2,ec);fR(ctx,Math.round(sx+20+push*.7),Math.round(sy+23 -p*4),2,2,ec);}
return true;
}
function drawDecorReliefTile(ctx,sx,sy,r,c,tile,rc,theme,ex) {
const t=(rc&&rc.t)||0;
if (tile===T_GRASS) return drawScoriaRelief(ctx,sx,sy,r,c,t,theme,ex);
if (tile===T_PASSAGE) {fR(ctx,sx+4,sy+4,24,24,rgba("251,146,60",(.35+.25*Math.sin(t*3+r+c))*.35));return drawVolcanPassageMarker(ctx,sx,sy,r,c,t,rc&&rc.session);}
return false;
}
function drawRadialGlow(ctx,cx,cy,rad,rgb,a0,a1) {
const g=ctx.createRadialGradient(cx,cy,2,cx,cy,rad);
g.addColorStop(0,rgba(rgb,a0));g.addColorStop(.55,rgba(rgb,a1));g.addColorStop(1,"rgba("+rgb+",0)");
ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,rad,0,PI2);ctx.fill();
}
function drawAtmosphere(rc,theme) {
if (!rc||!rc.ctx) return;
const ctx=rc.ctx,s=rc.session,vw=rc.viewW||384,vh=rc.viewH||384;
const cx=rc.camX||0,cy=rc.camY||0,t=rc.t||0,amb=getAmb(theme),idx=getSessionIndex(s,theme);
ctx.save();
if (idx) {
for (const pr of idx.propList) {
const sx=pr.x*TPX -cx+16,sy=pr.y*TPX -cy+14;
if (sx<-64||sy<-64||sx>vw+64||sy>vh+64) continue;
if (pr.kind==="brazier") drawRadialGlow(ctx,sx,sy,52*(1+.09*Math.sin(t*7.2+pr.x*1.9+pr.y)),"251,146,60",.24,.08);
else if (pr.kind==="fumerolle") drawRadialGlow(ctx,sx,sy+2,40*(1+.08*Math.sin(t*3.4+pr.x+pr.y)),"234,88,12",.18,.06);
else if ((pr.kind==="obsidian_spike"||pr.kind==="obsidian_pillar")&&(theme==="volcan_gorges"||theme==="volcan_boyau")) drawRadialGlow(ctx,sx,sy,32,"168,85,247",.12,.04);
}
for (const cr of idx.craterList) {const sx=cr.c*TPX -cx+16,sy=cr.r*TPX -cy+16;if (sx>=-64&&sy>=-64&&sx<=vw+64&&sy<=vh+64) drawRadialGlow(ctx,sx,sy,48*(1+.07*Math.sin(t*2.5+cr.r+cr.c)),"249,115,22",.20,.07);}
idx.poiMap.forEach(p=>{const sx=p.x*TPX -cx,sy=p.y*TPX -cy;if (sx>=-32&&sy>=-32&&sx<=vw+32&&sy<=vh+32) drawVolcanPoiAccent(ctx,sx,sy,p,t);});
idx.chestMap.forEach(ch=>{const sx=ch.x*TPX -cx,sy=ch.y*TPX -cy;if (sx>=-32&&sy>=-32&&sx<=vw+32&&sy<=vh+32) drawVolcanChestAccent(ctx,sx,sy,ch,t,s);});
}
if (amb.haze>0) {
const hg=ctx.createLinearGradient(0,vh*.58,0,vh);
hg.addColorStop(0,"rgba(251,146,60,0)");hg.addColorStop(1,rgba(amb.glow,amb.haze*(.85+.15*Math.sin(t*1.8))));
fR(ctx,0,vh*.58,vw,vh*.42,hg);
}
if (theme==="volcan_caldeira"||theme==="volcan_scories"||theme==="volcan_cratere") {
ctx.strokeStyle=rgba("255,180,100",amb.haze*.55);ctx.lineWidth=1.2;
for (let b=0;b<3;b++) {
const wy=((vh*(.28+b*.26)) -((t*(14+b*4)) % (vh*.35))+vh) % vh;
ctx.beginPath();for (let x=0;x<=vw;x+=32) {const y=wy+Math.sin(x*.035+t*3.6+b*2.1)*2.5;x?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke();
}
}
const sw=vw+32,sh=vh+32;
for (let i=0;i<amb.ash;i++) {
const h=tileHash(i,74,2111);
fR(ctx,Math.round((((h % sw) -cx*.45+t*(8+(h % 12))+Math.sin(t*1.1+i)*10) % sw+sw) % sw -16),
Math.round(((((h>>8) % sh) -cy*.45+t*(6+((h>>4) % 9))) % sh+sh) % sh -16),(h&3)===0?3:2,2,rgba(amb.ashC,.18+((h>>12) % 22)*.01));
}
for (let i=0;i<amb.ember;i++) {
const h=tileHash(i,74,2333),hot=(h&3)===0;
fR(ctx,Math.round((((h % sw) -cx*.6+t*(((h>>5) % 14) -7)+Math.sin(t*2.6+i*1.7)*12) % sw+sw) % sw -16),
Math.round(((((h>>7) % sh) -cy*.6 -t*(16+(h % 22))) % sh+sh) % sh -16),hot?2:3,2,rgba(hot?"254,240,138":amb.glow,(hot?.75:.68)*osc(t,6.5,i*2.3)));
}
if (amb.tint) fR(ctx,0,0,vw,vh,amb.tint);
ctx.restore();
}
WE._volcanDecorHooks={VERSION:"V8.0-v74c",ZONE_AMBIENCE,drawGroundDecal,drawReliefTile:drawDecorReliefTile,drawTallGrassForeground,drawWallTile:drawDecorWallTile,drawWallCanopy:drawDecorWallCanopy,drawAtmosphere};
Object.assign(VH,{
ZONE_AMBIENCE,getSessionIndex,drawEllipseShadow,drawVolcanCastShadow,drawMagmaCrack,drawGroundEmberVent,
drawMagmaCraterDecal,drawSmallVolcanRock,drawSmallObsidianShard,drawVolcanPoiBase,drawVolcanChestBase,
drawVolcanPoiAccent,drawVolcanChestAccent,drawPropBasaltRock,drawPropFumerolle,drawPropObsidian,drawPropStalagmite,drawPropBrazier
});
})();
