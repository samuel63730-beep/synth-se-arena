/* ============================================================================
   BIOME 5 — L'ASCENSION DU VOLCAN CENDRÉ : RENDU PROPRE (v75aq — Refonte Phase 1)
   9 zones Z0..Z8 via clés pixel-vérifiées v5.* (window.VolcanAtlas).
   Zéro trou noir dans la lave, zéro trait vertical, zéro toit rouge au sol, zéro eau bleue.
   Enregistre window._WE.BIOME_RENDERERS.volcan + les 9 clés themeHint.
   Expose window._WE._volcanRenderHelpers pour biome_volcan_buildings.js.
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
  const T          = WE.TILE_PX || 32;
  const TH         = WE._terrainHelpers || {};

  const tileHash = TH.tileHash || ((r, c, salt) => {
    let h = ((r * 374761393) ^ (c * 668265263) ^ ((salt || 0) * 1442695041)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  });
  const isPathTile = TH.isPathTile || (t => (
    t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE
  ));

  const F_WARM   = ["v5.warm_soil_0", "v5.warm_soil_1", "v5.warm_soil_2"];
  const F_OCHRE  = ["v5.ochre_mesa_0", "v5.ochre_mesa_1", "v5.ochre_mesa_2", "v5.ochre_mesa_3"];
  const F_ASH    = ["v5.ash_rose_0", "v5.ash_rose_1", "v5.ash_rose_2"];
  const F_DSOIL  = ["v5.dark_soil_0", "v5.dark_soil_1", "v5.dark_soil_2"];
  const F_APLAT  = ["v5.ash_plat_0", "v5.ash_plat_1", "v5.ash_plat_2"];
  const F_BASALT = ["v5.basalt_0", "v5.basalt_1", "v5.basalt_2", "v5.basalt_3"];
  const F_BTOP   = ["v5.basalt_top_0", "v5.basalt_top_1", "v5.basalt_top_2", "v5.basalt_top_3"];
  const F_CDARK  = ["v5.cave_dark_0", "v5.cave_dark_1", "v5.cave_dark_2", "v5.cave_dark_3", "v5.cave_dark_4"];
  const F_CMID   = ["v5.cave_mid_0", "v5.cave_mid_1", "v5.cave_mid_2"];
  const F_DFLOOR = ["v5.dfloor_0", "v5.dfloor_1", "v5.dfloor_2"];
  const F_DFLR2  = ["v5.dfloor_3", "v5.dfloor_4", "v5.dfloor_5"];
  const F_FSTONE = ["v5.fstone_0", "v5.fstone_1", "v5.fstone_2"];
  const F_FWOOD  = ["v5.fwood_0", "v5.fwood_1", "v5.fwood_2"];
  const PEBBLES  = ["v5.pebble_0", "v5.pebble_1", "v5.pebble_2", "v5.pebble_3", "v5.pebble_4"];
  const ROCKS    = ["v5.rock_0", "v5.rock_1", "v5.rock_2", "v5.rock_3"];

  const ZONE_PROFILES = {
    volcan_piemont:   { floor: F_OCHRE,  alt: F_WARM,  path: F_ASH,   lava: "magma", wall: "cliff_ochre",  fc:"#a0644a", pc:"#8f6b5f", wc:"#5e382a", bridge:"wood",  tint:"rgba(255,140,60,0.04)",  embers:14, ash:10 },
    volcan_forgerons: { floor: F_OCHRE,  alt: F_BASALT,path: F_APLAT, lava: "magma", wall: "cliff_ochre",  fc:"#8c5d49", pc:"#7e746a", wc:"#543428", bridge:"wood",  tint:"rgba(255,130,45,0.05)",  embers:16, ash:8  },
    volcan_galeries:  { floor: F_CDARK,  alt: F_CMID,  path: F_CMID,  lava: "dlava", wall: "cave",         fc:"#574436", pc:"#6e5744", wc:"#2d221c", bridge:"mine",  tint:"rgba(25,14,18,0.12)",    embers:10, ash:4  },
    volcan_faille:    { floor: F_BASALT, alt: F_DSOIL, path: F_APLAT, lava: "blava", wall: "cliff_basalt", fc:"#5d4343", pc:"#8b7c74", wc:"#38292b", bridge:"wood",  tint:"rgba(240,95,30,0.06)",   embers:22, ash:12 },
    volcan_fumeurs:   { floor: F_ASH,    alt: F_DSOIL, path: F_APLAT, lava: "blava", wall: "cliff_ash",    fc:"#8f6666", pc:"#998f86", wc:"#5c3e3e", bridge:"wood",  tint:"rgba(210,130,110,0.06)", embers:14, ash:22 },
    volcan_citadelle: { floor: F_DFLOOR, alt: F_DFLR2, path: F_DFLR2, lava: "dlava", wall: "dungeon",      fc:"#59483b", pc:"#4c3a32", wc:"#2e2422", bridge:"stone", tint:"rgba(60,24,20,0.07)",    embers:18, ash:8  },
    volcan_crete:     { floor: F_BASALT, alt: F_BTOP,  path: F_ASH,   lava: "blava", wall: "cliff_basalt", fc:"#584040", pc:"#8a6c64", wc:"#342527", bridge:"stone", tint:"rgba(255,95,28,0.08)",   embers:28, ash:16 },
    volcan_cratere:   { floor: F_DFLR2,  alt: F_BASALT,path: F_DFLOOR,lava: "dlava", wall: "dungeon",      fc:"#4e3b35", pc:"#6e5a4c", wc:"#291e1e", bridge:"stone", tint:"rgba(255,80,20,0.09)",   embers:32, ash:10 },
    volcan_forge:     { floor: F_FSTONE, alt: F_FWOOD, path: F_FWOOD, lava: "dlava", wall: "forge",        fc:"#4b4c5e", pc:"#8f6a44", wc:"#26232d", bridge:"wood",  tint:"rgba(255,130,45,0.05)",  embers:6,  ash:0  }
  };
  const ZONE_IDS = Object.keys(ZONE_PROFILES);

  let _loadTriggered = false;
  let _activeTheme = "volcan_piemont";
  let _activeSession = null;
  const _dims = Object.create(null);
  const _cleanCache = Object.create(null);

  const getAtlas = () => (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas || null;
  const getVA = () => window.VolcanAtlas || WE.VOLCAN_ATLAS || null;
  const getProf = th => ZONE_PROFILES[th] || ZONE_PROFILES.volcan_piemont;
  const getLavaF = t => Math.floor((t || 0) * 3.2) & 3;
  const getBrazF = t => Math.floor((t || 0) * 7.5) & 7;
  const osc = (t, s, p) => 0.5 + 0.5 * Math.sin((t || 0) * s + (p || 0));

  function syncDims() {
    const va = getVA();
    if (!va || !va.COORDS) return;
    for (const sid in va.COORDS) {
      const defs = va.COORDS[sid];
      for (const k in defs) _dims[k] = [defs[k][2], defs[k][3]];
    }
  }

  function ensureLoaded(session) {
    if (session) _activeSession = session;
    if (_loadTriggered) return;
    syncDims();
    const va = getVA();
    if (!va) return;
    _loadTriggered = true;
    if (typeof va.register === "function") va.register();
    if (typeof va.loadAll === "function") va.loadAll();
  }

  function ready(key) {
    const a = getAtlas();
    return Boolean(a && a.isReady && a.isReady(key || "v5.basalt_0"));
  }

  function spr(ctx, key, dx, dy, dw, dh) {
    const a = getAtlas();
    if (!a || !a.isReady || !a.isReady(key)) return false;
    ctx.imageSmoothingEnabled = false;
    return a.drawTile(ctx, key, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
  }

  function sprClean(ctx, key, dx, dy, dw, dh) {
    const a = getAtlas();
    if (!a || !a.isReady || !a.isReady(key)) return false;
    if (!_dims[key]) syncDims();
    const dm = _dims[key];
    if (!dm || typeof document === "undefined") return spr(ctx, key, dx, dy, dw, dh);
    let ent = _cleanCache[key];
    if (!ent) {
      const off = document.createElement("canvas");
      off.width = dm[0] + 2; off.height = dm[1] + 2;
      const octx = off.getContext("2d");
      if (octx) {
        octx.imageSmoothingEnabled = false;
        a.drawTile(octx, key, 1, 1, dm[0], dm[1]);
        ent = _cleanCache[key] = { canvas: off, sw: dm[0], sh: dm[1] };
      }
    }
    if (!ent) return spr(ctx, key, dx, dy, dw, dh);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(ent.canvas, 1, 1, ent.sw, ent.sh, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    return true;
  }

  function resolveTheme(themeHint, session) {
    if (themeHint && ZONE_PROFILES[themeHint]) return themeHint;
    if (session && session.themeHint && ZONE_PROFILES[session.themeHint]) return session.themeHint;
    if (session && session.areaId && ZONE_PROFILES[session.areaId]) return session.areaId;
    return _activeTheme && ZONE_PROFILES[_activeTheme] ? _activeTheme : "volcan_piemont";
  }
  function setContext(th, session) {
    if (th && ZONE_PROFILES[th]) _activeTheme = th;
    if (session) _activeSession = session;
  }
  function getCell(s, r, c) {
    const g = s && s.grid;
    if (!g || r < 0 || c < 0 || r >= g.length || c >= g[r].length) return T_WALL;
    return g[r][c];
  }
  const isWall = (s, r, c) => getCell(s, r, c) === T_WALL;
  const isLava = (s, r, c) => { const t = getCell(s, r, c); return t === T_HAZARD || t === T_BRIDGE; };
  const isPath = (s, r, c) => isPathTile(getCell(s, r, c));

  /* 1. SOLS 100 % OPAQUES (0 trou, 0 trait vertical) */
  function drawVolcanFloor(ctx, sx, sy, r, c, theme, session) {
    const prof = getProf(theme);
    const h = tileHash(r, c, 211);
    if (theme === "volcan_forge") {
      const splitX = (session && session.landmarks && session.landmarks.woodSplitX) || 13;
      const arr = c >= splitX ? F_FWOOD : F_FSTONE;
      if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) {
        ctx.fillStyle = c >= splitX ? "#7a583b" : "#4e5062";
        ctx.fillRect(sx, sy, T, T);
      }
      return;
    }
    const wave = Math.sin(r * 0.28 + c * 0.24) + Math.cos(r * 0.17 - c * 0.29);
    const arr = (wave > 0.72) ? prof.alt : prof.floor;
    if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) {
      ctx.fillStyle = prof.fc;
      ctx.fillRect(sx, sy, T, T);
    }
    // Ombre douce au pied des falaises Nord (profondeur 2.5D)
    if (session && isWall(session, r - 1, c)) {
      ctx.fillStyle = "rgba(14, 8, 10, 0.26)";
      ctx.fillRect(sx, sy, T, 6);
    }
  }

  /* 2. CHEMINS, DALLAGES & ESCALIERS */
  function findStair(session, r, c) {
    const st = session && session.landmarks && session.landmarks.stairs;
    if (!st) return null;
    for (let i = 0; i < st.length; i++) {
      const b = st[i];
      if (c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1) return b;
    }
    return null;
  }

  function drawVolcanPath(ctx, sx, sy, r, c, nb, theme, session) {
    const prof = getProf(theme);
    const h = tileHash(r, c, 317);
    const stair = findStair(session, r, c);
    if (stair) {
      const pref = stair.style === "dark" ? "v5.stair_dark" : "v5.stair_ochre";
      const side = (c === stair.x0) ? "l" : "r";
      const row = Math.min(2, r - stair.y0);
      if (spr(ctx, `${pref}_${side}${row}`, sx, sy, T, T)) return;
    }
    if (theme === "volcan_forge") {
      if (!spr(ctx, F_FWOOD[h % F_FWOOD.length], sx, sy, T, T)) {
        ctx.fillStyle = prof.pc; ctx.fillRect(sx, sy, T, T);
      }
    } else if (!spr(ctx, prof.path[h % prof.path.length], sx, sy, T, T)) {
      ctx.fillStyle = prof.pc; ctx.fillRect(sx, sy, T, T);
    }
    // Fine bordure de contraste douce le long du sol
    const nP = session ? isPath(session, r - 1, c) : Boolean(nb && isPathTile(nb.n));
    const sP = session ? isPath(session, r + 1, c) : Boolean(nb && isPathTile(nb.s));
    const wP = session ? isPath(session, r, c - 1) : Boolean(nb && isPathTile(nb.w));
    const eP = session ? isPath(session, r, c + 1) : Boolean(nb && isPathTile(nb.e));
    ctx.fillStyle = "rgba(28, 16, 14, 0.24)";
    if (!nP) ctx.fillRect(sx, sy, T, 2);
    if (!sP) ctx.fillRect(sx, sy + T - 2, T, 2);
    if (!wP) ctx.fillRect(sx, sy, 2, T);
    if (!eP) ctx.fillRect(sx + T - 2, sy, 2, T);
  }

  /* 3. LAVE ANIMÉE 4 FRAMES — 100 % OPAQUE (ZÉRO TROU NOIR) */
  function pick3x3(n, s, w, e) {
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

  function drawVolcanLava(ctx, sx, sy, r, c, t, nb, theme, session) {
    const prof = getProf(theme);
    // Toujours dessiner le sol opaque sous la lave pour éliminer tout coin transparent
    drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
    const f = getLavaF(t);
    const nL = session ? isLava(session, r - 1, c) : Boolean(nb && (nb.n === T_HAZARD || nb.n === T_BRIDGE));
    const sL = session ? isLava(session, r + 1, c) : Boolean(nb && (nb.s === T_HAZARD || nb.s === T_BRIDGE));
    const wL = session ? isLava(session, r, c - 1) : Boolean(nb && (nb.w === T_HAZARD || nb.w === T_BRIDGE));
    const eL = session ? isLava(session, r, c + 1) : Boolean(nb && (nb.e === T_HAZARD || nb.e === T_BRIDGE));
    const pref = prof.lava;
    const thin = (!nL && !sL) || (!wL && !eL);
    const pos = thin ? "c" : pick3x3(nL, sL, wL, eL);
    const key = `v5.${pref}_${pos}_${f}`;
    if (!spr(ctx, key, sx, sy, T, T)) {
      if (!spr(ctx, `v5.${pref}_c_${f}`, sx, sy, T, T)) {
        ctx.fillStyle = "#ea580c"; ctx.fillRect(sx, sy, T, T);
      }
    }
    if (thin) {
      ctx.fillStyle = "rgba(42, 22, 18, 0.72)";
      if (!nL) ctx.fillRect(sx, sy, T, 3);
      if (!sL) ctx.fillRect(sx, sy + T - 3, T, 3);
      if (!wL) ctx.fillRect(sx, sy, 3, T);
      if (!eL) ctx.fillRect(sx + T - 3, sy, 3, T);
    }
    // Lueur orange subtile qui respire sur la lave pleine
    if (pos === "c" && ((r + c) % 5 === 0)) {
      const a = 0.08 + 0.08 * osc(t, 3.4, r * 0.7 + c * 1.1);
      ctx.fillStyle = `rgba(255, 220, 110, ${a.toFixed(2)})`;
      ctx.fillRect(sx + 6 + (tileHash(r, c, 9) % 10), sy + 8 + (tileHash(r, c, 13) % 10), 8, 5);
    }
  }

  /* 4. PONTS (BOIS / MINE / PIERRE SOMBRE) AUTO-ORIENTÉS */
  function drawVolcanBridge(ctx, sx, sy, r, c, t, nb, theme, session) {
    drawVolcanLava(ctx, sx, sy, r, c, t, nb, theme, session);
    const prof = getProf(theme);
    const nB = session && (getCell(session, r - 1, c) === T_BRIDGE || isPath(session, r - 1, c));
    const sB = session && (getCell(session, r + 1, c) === T_BRIDGE || isPath(session, r + 1, c));
    const wB = session && (getCell(session, r, c - 1) === T_BRIDGE || isPath(session, r, c - 1));
    const eB = session && (getCell(session, r, c + 1) === T_BRIDGE || isPath(session, r, c + 1));
    const horiz = (wB || eB) && !(nB && sB && getCell(session, r - 1, c) === T_BRIDGE);
    if (prof.bridge === "stone") {
      if (!spr(ctx, F_DFLOOR[(r + c) % F_DFLOOR.length], sx, sy, T, T)) {
        ctx.fillStyle = "#5c4d45"; ctx.fillRect(sx, sy, T, T);
      }
      ctx.fillStyle = "#261e20";
      if (!nB || horiz) ctx.fillRect(sx, sy, T, 3);
      if (!sB || horiz) ctx.fillRect(sx, sy + T - 3, T, 3);
      if (!horiz && !wB) ctx.fillRect(sx, sy, 3, T);
      if (!horiz && !eB) ctx.fillRect(sx + T - 3, sy, 3, T);
      ctx.fillStyle = "#8c7a6e";
      if (horiz) { ctx.fillRect(sx, sy + 2, T, 1); ctx.fillRect(sx, sy + T - 3, T, 1); }
      else { ctx.fillRect(sx + 2, sy, 1, T); ctx.fillRect(sx + T - 3, sy, 1, T); }
      return;
    }
    if (prof.bridge === "mine") {
      const k = horiz ? "v5.mbridge_t1" : "v5.mbridge_b1";
      if (spr(ctx, k, sx, sy, T, T)) return;
    }
    const key = horiz ? "v5.wood_bridge_c" : "v5.wood_bridge_l";
    if (!spr(ctx, "v5.wood_bridge_c", sx, sy, T, T)) {
      ctx.fillStyle = "#8a5c38"; ctx.fillRect(sx, sy, T, T);
    }
    // Garde-corps latéraux propres
    ctx.fillStyle = "#4d2f1a";
    if (horiz) {
      if (!nB) { ctx.fillRect(sx, sy, T, 3); ctx.fillStyle = "#a87344"; ctx.fillRect(sx, sy + 1, T, 1); }
      if (!sB) { ctx.fillStyle = "#4d2f1a"; ctx.fillRect(sx, sy + T - 3, T, 3); }
    } else {
      if (!wB) { ctx.fillRect(sx, sy, 3, T); ctx.fillStyle = "#a87344"; ctx.fillRect(sx + 1, sy, 1, T); }
      if (!eB) { ctx.fillStyle = "#4d2f1a"; ctx.fillRect(sx + T - 3, sy, 3, T); }
    }
    void key;
  }

  /* 5. FALAISES & MURS 2.5D (BLOCS 4×5 PIXEL-VÉRIFIÉS, 0 TRAIT PARASITE) */
  function drawVolcanWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session) {
    const vb = WE.VOLCAN_BUILDINGS;
    if (vb && vb.drawWallTile && vb.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session)) return true;
    const prof = getProf(theme);
    const h = tileHash(r, c, 409);

    // Murs grotte sombre (Z2 Galeries Minières)
    if (prof.wall === "cave") {
      if (!sW) {
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        const col = (!wW) ? "l" : (!eW ? "r" : "c");
        const k = nW ? ("v5.cwall_foot_" + col) : ("v5.cwall_f" + (col === "c" ? "" : col));
        if (!spr(ctx, k, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
        return true;
      }
      const ssW = !session || isWall(session, r + 2, c);
      if (!ssW) {
        const col = (!wW) ? "fl" : (!eW ? "fr" : "f");
        if (!spr(ctx, "v5.cwall_" + col, sx, sy, T, T)) { ctx.fillStyle = "#3a2c24"; ctx.fillRect(sx, sy, T, T); }
        return true;
      }
      const col = (!nW) ? (!wW ? "tl" : (!eW ? "tr" : "t")) : (!wW ? "l" : (!eW ? "r" : "c"));
      if (!spr(ctx, "v5.cwall_" + col, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
      return true;
    }

    // Murs forteresse sombre (Z5 Citadelle, Z7 Cratère)
    if (prof.wall === "dungeon" || prof.wall === "forge") {
      const k = !sW ? "v5.dwall_base" : (!nW ? "v5.dwall_top" : (!wW ? "v5.dwall_l" : (!eW ? "v5.dwall_r" : "v5.dwall_mid")));
      if (!spr(ctx, k, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
      return true;
    }

    // Falaises extérieures 4x5 (cliff_ochre, cliff_ash, cliff_basalt)
    const cp = prof.wall;
    // Rocher isolé : dessiner un vrai rocher sombre sur le sol
    if (!nW && !sW && !wW && !eW) {
      drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
      if (!sprClean(ctx, ROCKS[h % ROCKS.length], sx + 2, sy + 2, T - 4, T - 4)) {
        ctx.fillStyle = prof.wc; ctx.fillRect(sx + 4, sy + 6, T - 8, T - 10);
      }
      return true;
    }
    const ssW = !session || isWall(session, r + 2, c);
    const sssW = !session || isWall(session, r + 3, c);
    const mid = (h & 1) ? "1" : "0";
    let suf;
    if (!sW) {
      // Pied de falaise : sol en dessous pour arrondir proprement les coins
      drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
      suf = (!wW) ? "bl" : (!eW ? "br" : ("b" + mid));
    } else if (!ssW) {
      suf = (!wW) ? "fl" : (!eW ? "fr" : ("f" + mid));
    } else if (!sssW) {
      suf = (!wW) ? "ll" : (!eW ? "lr" : ("l" + mid));
    } else if (!nW) {
      drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
      suf = (!wW) ? "tl" : (!eW ? "tr" : ("t" + mid));
    } else {
      suf = (!wW) ? "ml" : (!eW ? "mr" : ("m" + mid));
    }
    if (!spr(ctx, `v5.${cp}_${suf}`, sx, sy, T, T)) {
      ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T);
    }
    return true;
  }

  /* 6. ZONES DE RENCONTRES (T_GRASS) : SCORIES & BRAISES ORGANIQUES */
  function drawVolcanScoriaBase(ctx, sx, sy, r, c, theme, session) {
    drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
    const h = tileHash(r, c, 701);
    ctx.fillStyle = "rgba(28, 16, 16, 0.30)";
    ctx.fillRect(sx + 4 + (h % 8), sy + 6 + ((h >> 4) % 8), 16, 14);
    if ((h % 3) === 0) sprClean(ctx, PEBBLES[h % PEBBLES.length], sx + 4, sy + 6, 22, 22);
  }

  function drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving, theme) {
    const h = tileHash(r, c, 1201);
    const push = pMoving ? (pDx >= 0 ? -2.5 : 2.5) : 0;
    const p = osc(t, 4.2, r * 0.9 + c * 1.1);
    const base = theme === "volcan_fumeurs" ? "#4b3838" : "#2b1d1d";
    ctx.fillStyle = base;
    for (let i = 0; i < 3; i++) {
      const bx = sx + 6 + i * 8 + ((h >> (i * 3)) % 4) + push;
      const bh = 8 + ((h >> (i * 2)) % 5);
      ctx.fillRect(Math.round(bx), sy + 24 - bh, 4, bh);
    }
    // Braise chaude qui respire doucement
    if ((h % 2) === 0) {
      const ea = 0.45 + 0.45 * p;
      ctx.fillStyle = `rgba(251, 146, 60, ${ea.toFixed(2)})`;
      ctx.fillRect(sx + 9 + (h % 12), sy + 14 + ((h >> 5) % 8), 3, 3);
      ctx.fillStyle = `rgba(254, 240, 138, ${(ea * 0.85).toFixed(2)})`;
      ctx.fillRect(sx + 10 + (h % 12), sy + 15 + ((h >> 5) % 8), 1, 1);
    }
    return true;
  }

  /* 7. MARQUEURS DE PASSAGE & DÉCORS PAR TUILE (RAILS, WAGONNETS, CÔNES, BRASIERS) */
  function drawPassageMarker(ctx, sx, sy, r, c, t, session) {
    const p = osc(t, 4.0, r + c);
    if (session && session.areaId === "volcan_forgerons" && r === 12) {
      ctx.fillStyle = `rgba(255, 200, 90, ${(0.12 + 0.10 * p).toFixed(2)})`;
      ctx.fillRect(sx + 2, sy + 20, T - 4, T - 20);
      return true;
    }
    ctx.fillStyle = `rgba(251, 191, 36, ${(0.14 + 0.12 * p).toFixed(2)})`;
    ctx.fillRect(sx + 3, sy + 3, T - 6, T - 6);
    if (session && session.passages) {
      for (let i = 0; i < session.passages.length; i++) {
        const ps = session.passages[i];
        if (ps.x === c && ps.y === r) {
          ctx.fillStyle = `rgba(255, 230, 140, ${(0.45 + 0.30 * p).toFixed(2)})`;
          ctx.fillRect(sx + 13, sy + 13, 6, 6);
          break;
        }
      }
    }
    return true;
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, theme) {
    const session = rc && rc.session;
    const lm = session && session.landmarks;
    if (lm && lm.mineRails) {
      let has = false, nR = false, sR = false, wR = false, eR = false;
      for (let i = 0; i < lm.mineRails.length; i++) {
        const rl = lm.mineRails[i];
        if (rl.x === c && rl.y === r) has = true;
        else if (rl.x === c && rl.y === r - 1) nR = true;
        else if (rl.x === c && rl.y === r + 1) sR = true;
        else if (rl.x === c - 1 && rl.y === r) wR = true;
        else if (rl.x === c + 1 && rl.y === r) eR = true;
      }
      if (has) {
        const horiz = (wR || eR) && !(nR || sR);
        const vert = (nR || sR) && !(wR || eR);
        const key = (horiz ? "v5.rail_h" : (vert ? "v5.rail_v" : "v5.rail_x"));
        sprClean(ctx, key, sx, sy, T, T);
      }
    }
    if (tile === T_FLOOR && ((tileHash(r, c, 911) % 13) === 0) && theme !== "volcan_forge") {
      sprClean(ctx, PEBBLES[tileHash(r, c, 919) % PEBBLES.length], sx + 4, sy + 4, 22, 22);
    }
  }

  function drawReliefDecor(ctx, sx, sy, r, c, tile, rc, theme) {
    const session = rc && rc.session;
    const t = (rc && rc.t) || 0;
    const lm = session && session.landmarks;
    if (!lm) return false;
    const f4 = getLavaF(t), f8 = getBrazF(t);
    if (lm.minecarts) {
      for (let i = 0; i < lm.minecarts.length; i++) {
        const m = lm.minecarts[i];
        if (m.x === c && m.y === r) { sprClean(ctx, "v5.minecart", sx + 1, sy - 2, 30, 30); return true; }
      }
    }
    if (lm.braziers) {
      for (let i = 0; i < lm.braziers.length; i++) {
        const b = lm.braziers[i];
        if (b.x === c && b.y === r) {
          sprClean(ctx, "v5.brazier_" + f8, sx + 2, sy - 20, 28, 52);
          return true;
        }
      }
    }
    if (lm.torches) {
      for (let i = 0; i < lm.torches.length; i++) {
        const tr = lm.torches[i];
        if (tr.x === c && tr.y === r) {
          sprClean(ctx, "v5.dtorch_" + f8, sx + 3, sy - 22, 26, 52);
          return true;
        }
      }
    }
    if (lm.banners) {
      for (let i = 0; i < lm.banners.length; i++) {
        const bn = lm.banners[i];
        if (bn.x === c && bn.y === r) {
          sprClean(ctx, "v5.banner_" + (i & 3), sx + 2, sy - 22, 28, 52);
          return true;
        }
      }
    }
    if (lm.orbs) {
      for (let i = 0; i < lm.orbs.length; i++) {
        const ob = lm.orbs[i];
        if (ob.x === c && ob.y === r) {
          sprClean(ctx, "v5.orb_fire", sx + 2, sy - 24, 28, 54);
          return true;
        }
      }
    }
    if (lm.crystals) {
      for (let i = 0; i < lm.crystals.length; i++) {
        const cr = lm.crystals[i];
        if (cr.x === c && cr.y === r) {
          sprClean(ctx, "v5.crystal_" + ((f8 + i) & 7), sx + 2, sy - 20, 28, 52);
          return true;
        }
      }
    }
    if (lm.boulders) {
      for (let i = 0; i < lm.boulders.length; i++) {
        const bd = lm.boulders[i];
        if (bd.x === c && bd.y === r) {
          sprClean(ctx, "v5." + bd.kind, sx - 8, sy - 14, 48, 48);
          return true;
        }
      }
    }
    if (lm.volcanoCones) {
      for (let i = 0; i < lm.volcanoCones.length; i++) {
        const vc = lm.volcanoCones[i];
        if (vc.x === c && vc.y === r) {
          sprClean(ctx, `v5.${vc.kind}_${f4}`, sx - 4, sy - 6, 40, 40);
          return true;
        }
      }
    }
    if (lm.signs) {
      for (let i = 0; i < lm.signs.length; i++) {
        const sg = lm.signs[i];
        if (sg.x === c && sg.y === r) {
          sprClean(ctx, "v5.sign_0", sx + 4, sy - 2, 24, 28);
          return true;
        }
      }
    }
    void theme; void tile;
    return false;
  }

  /* 8. AMBIANCE VOLCANIQUE LÉGÈRE (BRAISES & CENDRES FLOTTANTES) */
  function drawAtmosphere(rc, theme) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, prof = getProf(theme);
    const W = rc.VIEW_W || rc.w || 640, H = rc.VIEW_H || rc.h || 480, t = rc.t || 0;
    ctx.save();
    ctx.fillStyle = prof.tint;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < prof.embers; i++) {
      const sp = 18 + (i % 5) * 9;
      const x = ((i * 97.3 + Math.sin(t * 0.9 + i) * 18) % W + W) % W;
      const y = ((H - ((t * sp + i * 53.7) % H)) + H) % H;
      const a = 0.35 + 0.45 * osc(t, 4.5, i);
      ctx.fillStyle = (i & 1) ? `rgba(251,146,60,${a.toFixed(2)})` : `rgba(254,240,138,${(a * 0.8).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), (i % 3 === 0) ? 3 : 2, (i % 3 === 0) ? 3 : 2);
    }
    for (let j = 0; j < prof.ash; j++) {
      const x = ((j * 131.7 + t * 14 + Math.cos(t * 0.6 + j) * 20) % W + W) % W;
      const y = ((j * 83.1 + t * 9) % H + H) % H;
      ctx.fillStyle = "rgba(220,210,205,0.25)";
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    ctx.restore();
  }

  function createVolcanRenderer(themeId) {
    return {
      id: themeId, skipWallCastShadow: true, ensureLoaded,
      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        const session = rc && rc.session;
        const theme = resolveTheme(themeId, session);
        setContext(theme, session);
        const t = (rc && rc.t) || 0;
        const vb = WE.VOLCAN_BUILDINGS;
        if (vb && vb.drawGroundTile && vb.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, theme)) return true;
        if (tile === T_HAZARD) { drawVolcanLava(ctx, sx, sy, r, c, t, nb, theme, session); return true; }
        if (tile === T_BRIDGE) { drawVolcanBridge(ctx, sx, sy, r, c, t, nb, theme, session); return true; }
        if (tile === T_GRASS)  { drawVolcanScoriaBase(ctx, sx, sy, r, c, theme, session); return true; }
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        if (tile === T_PATH || tile === T_PASSAGE || tile === T_CAMP || tile === T_ALTAR || tile === T_FOUNTAIN) {
          drawVolcanPath(ctx, sx, sy, r, c, nb, theme, session);
        }
        return true;
      },
      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
        drawGroundDecal(ctx, sx, sy, r, c, tile, rc, resolveTheme(themeId, rc && rc.session));
      },
      drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
        const session = rc && rc.session;
        const theme = resolveTheme(themeId, session);
        setContext(theme, session);
        const vb = WE.VOLCAN_BUILDINGS;
        if (vb && vb.drawReliefTile && vb.drawReliefTile(ctx, sx, sy, r, c, tile, rc, theme, extra)) return true;
        if (drawReliefDecor(ctx, sx, sy, r, c, tile, rc, theme)) return true;
        if (tile === T_PASSAGE) return drawPassageMarker(ctx, sx, sy, r, c, rc && rc.t, session);
        return false;
      },
      drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
        return drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving, _activeTheme);
      },
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const theme = resolveTheme(themeId, _activeSession);
        setContext(theme, _activeSession);
        return drawVolcanWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, _activeSession);
      },
      drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const vb = WE.VOLCAN_BUILDINGS;
        if (vb && vb.drawWallCanopy && vb.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeTheme, _activeSession)) return true;
        return false;
      },
      drawAtmosphere(rc) { drawAtmosphere(rc, resolveTheme(themeId, rc && rc.session)); }
    };
  }

  for (let i = 0; i < ZONE_IDS.length; i++) WE.BIOME_RENDERERS[ZONE_IDS[i]] = createVolcanRenderer(ZONE_IDS[i]);

  WE.BIOME_RENDERERS.volcan = {
    id: "volcan", skipWallCastShadow: true, zones: ZONE_IDS, ensureLoaded,
    resolve(session) { return WE.BIOME_RENDERERS[resolveTheme(null, session)] || WE.BIOME_RENDERERS.volcan_piemont; },
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) { return this.resolve(rc && rc.session).drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc); },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc) { return this.resolve(rc && rc.session).drawGroundDecal(ctx, sx, sy, r, c, tile, rc); },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) { return this.resolve(rc && rc.session).drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra); },
    drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) { return this.resolve(_activeSession).drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving); },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) { return this.resolve(_activeSession).drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW); },
    drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW) { return this.resolve(_activeSession).drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW); },
    drawAtmosphere(rc) { return this.resolve(_activeSession).drawAtmosphere(rc); }
  };

  WE._volcanRenderHelpers = {
    VERSION: "V8.0-v75aq", ZONE_PROFILES, ZONE_IDS,
    ensureLoaded, ready, spr, sprClean, tileHash,
    getCell, isWall, isLava, isPath, getLavaF, getBrazF, osc,
    drawVolcanFloor, drawVolcanPath, drawVolcanLava, drawVolcanBridge, drawVolcanWall, drawPassageMarker
  };

  syncDims();
})();
