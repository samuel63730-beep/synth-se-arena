/* BIOME 6 — L'ARCHIPEL GLACÉ : RENDU SOCLE (v76d — Phase B2)
   10 zones Z0..Z9 via clés g6.* (window.GlacierAtlas). Hooks B3 & C1/C2 prêts. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  WE.BIOME_RENDERERS = WE.BIOME_RENDERERS || {};
  const def = (v, fb) => (v !== undefined ? v : fb);
  const T_FLOOR = def(WE.T_FLOOR, 0), T_PATH = def(WE.T_PATH, 1), T_WALL = def(WE.T_WALL, 2);
  const T_GRASS = def(WE.T_GRASS, 3), T_HAZARD = def(WE.T_HAZARD, 4), T_BRIDGE = def(WE.T_BRIDGE, 5);
  const T_CAMP = def(WE.T_CAMP, 6), T_ALTAR = def(WE.T_ALTAR, 7), T_FOUNTAIN = def(WE.T_FOUNTAIN, 8), T_PASSAGE = def(WE.T_PASSAGE, 9);
  const T = WE.TILE_PX || 32, TH = WE._terrainHelpers || {};

  const tileHash = TH.tileHash || ((r, c, salt) => {
    let h = ((r * 374761393) ^ (c * 668265263) ^ ((salt || 0) * 1442695041)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  });
  const isPathTile = TH.isPathTile || (t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE);
  const seq = (p, n) => Array.from({ length: n }, (_, i) => "g6." + p + i);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  const F_SNOW = seq("snow_", 9), F_FSNOW = seq("f_snow_", 4), F_FICE = seq("f_ice_", 4), F_FFROST = seq("f_frost_", 4);
  const F_DRIFT = seq("snow_drift_", 4), F_SPECK = seq("snow_speck_", 4);
  const F_CFLOOR = seq("cfloor_", 3), F_CFLOOR_P = seq("cfloor_p", 3);
  const F_IWOOD = seq("int_wood_", 3), F_ISTONE = seq("int_stone_", 3), F_ICHECK = ["g6.int_checker_a", "g6.int_checker_b"];

  const CLIFF_PAL = {
    scliff:   { top:"#d8eaf6", hi:"#f3f9ff", face:"#6b849e", face2:"#4b627a", rim:"#33475c", base:"#243447", edge:"rgba(56,82,110,0.34)" },
    icliff:   { top:"#a9d6f0", hi:"#e1f4ff", face:"#4f84ad", face2:"#336085", rim:"#1f4261", base:"#162e47", edge:"rgba(28,68,104,0.38)" },
    rampart:  { top:"#9fc8e6", hi:"#dcf1ff", face:"#476a8c", face2:"#2f4a68", rim:"#1e324a", base:"#152336", edge:"rgba(20,40,66,0.42)" },
    cave:     { top:"#273a4f", hi:"#5e85ad", face:"#1e3145", face2:"#162435", rim:"#0f1a28", base:"#0c1522", edge:"rgba(10,18,30,0.48)" },
    interior: { top:"#3b2920", hi:"#876145", face:"#5e412d", face2:"#422c1e", rim:"#2a1b12", base:"#1e130c", edge:"rgba(24,14,8,0.40)" }
  };

  const ZONE_PROFILES = {
    glacier_debarcadere: { floor:F_SNOW,   alt:F_FSNOW,    path:F_FFROST,   water:"water",  wall:"scliff",   bridge:"wood",  fc:"#d7e8f5", pc:"#a9c5dc", wc:"#47637e", borderCol:"rgba(54,84,116,0.22)", tint:"rgba(180,222,255,0.06)", snow:0, aurora:false },
    glacier_village:     { floor:F_FSNOW,  alt:F_SNOW,     path:F_FFROST,   water:"water",  wall:"scliff",   bridge:"wood",  fc:"#d9eaf6", pc:"#9ebcd6", wc:"#46607a", borderCol:"rgba(48,78,110,0.24)", tint:"rgba(185,224,255,0.05)", snow:0, aurora:false },
    glacier_banquise:    { floor:F_FICE,   alt:F_SNOW,     path:F_FFROST,   water:"water2", wall:"icliff",   bridge:"wood",  fc:"#b8dcf2", pc:"#92bfd9", wc:"#2f6188", borderCol:"rgba(32,76,114,0.26)", tint:"rgba(140,210,255,0.08)", snow:0, aurora:false },
    glacier_crevasses:   { floor:F_SNOW,   alt:F_FICE,     path:F_FFROST,   water:"water2", wall:"icliff",   bridge:"wood",  fc:"#cce2f2", pc:"#93b8d4", wc:"#2e5d82", borderCol:"rgba(34,70,104,0.26)", tint:"rgba(135,198,255,0.09)", snow:0, aurora:false },
    glacier_caverne:     { floor:F_CFLOOR, alt:F_CFLOOR_P, path:F_CFLOOR_P, water:"water2", wall:"cave",     bridge:"mine",  fc:"#3f5369", pc:"#56708c", wc:"#1a2838", borderCol:"rgba(14,28,46,0.34)",  tint:"rgba(48,112,175,0.14)",  snow:0, aurora:false },
    glacier_foret:       { floor:F_SNOW,   alt:F_FSNOW,    path:F_FSNOW,    water:"water",  wall:"scliff",   bridge:"wood",  fc:"#dcebf6", pc:"#abc6dc", wc:"#47627d", borderCol:"rgba(52,82,114,0.20)", tint:"rgba(165,212,250,0.08)", snow:0, aurora:false },
    glacier_corniche:    { floor:F_SNOW,   alt:F_FICE,     path:F_FFROST,   water:"water2", wall:"icliff",   bridge:"wood",  fc:"#cce0f2", pc:"#94bad6", wc:"#2d587c", borderCol:"rgba(32,68,108,0.26)", tint:"rgba(110,188,248,0.10)", snow:0, aurora:false },
    glacier_citadelle:   { floor:F_FICE,   alt:F_CFLOOR_P, path:F_FFROST,   water:"water2", wall:"rampart",  bridge:"stone", fc:"#a8cbe6", pc:"#89b2d1", wc:"#2b4561", borderCol:"rgba(22,48,78,0.30)",  tint:"rgba(105,172,235,0.10)", snow:0, aurora:false },
    glacier_chalet:      { floor:F_IWOOD,  alt:F_ISTONE,   path:F_IWOOD,    water:"water",  wall:"interior", bridge:"wood",  fc:"#8a6242", pc:"#9e4b45", wc:"#3d2b20", borderCol:"rgba(42,24,14,0.24)",  tint:"rgba(255,196,120,0.06)", snow:0, aurora:false },
    glacier_sanctuaire:  { floor:F_FICE,   alt:F_CFLOOR_P, path:F_FFROST,   water:"water2", wall:"rampart",  bridge:"stone", fc:"#9cc3e3", pc:"#c2def5", wc:"#243d59", borderCol:"rgba(32,68,112,0.30)", tint:"rgba(96,178,255,0.12)",  snow:0, aurora:false }
  };
  const ZONE_IDS = Object.keys(ZONE_PROFILES);

  let _loadTriggered = false, _activeTheme = "glacier_debarcadere", _activeSession = null;
  const _dims = Object.create(null), _cleanCache = Object.create(null);
  const getAtlas = () => (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas || null;
  const getGA = () => window.GlacierAtlas || WE.GLACIER_ATLAS || null;
  const getProf = th => ZONE_PROFILES[th] || ZONE_PROFILES.glacier_debarcadere;
  const getWaterF = t => Math.floor((t || 0) * 2.6) & 3;
  const osc = (t, s, p) => 0.5 + 0.5 * Math.sin((t || 0) * s + (p || 0));

  function syncDims() {
    const ga = getGA();
    if (!ga || !ga.COORDS) return;
    for (const sid in ga.COORDS) for (const k in ga.COORDS[sid]) _dims[k] = [ga.COORDS[sid][k][2], ga.COORDS[sid][k][3]];
  }
  function ensureLoaded(s) {
    if (s) _activeSession = s;
    if (_loadTriggered) return;
    syncDims();
    const ga = getGA();
    if (!ga) return;
    _loadTriggered = true;
    if (ga.register) ga.register();
    if (ga.loadAll) ga.loadAll();
  }
  const ready = key => { const a = getAtlas(); return Boolean(a && a.isReady && a.isReady(key || "g6.snow_0")); };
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
    let e = _cleanCache[key];
    if (!e) {
      const off = document.createElement("canvas"); off.width = dm[0] + 2; off.height = dm[1] + 2;
      const o = off.getContext("2d");
      if (o) { o.imageSmoothingEnabled = false; a.drawTile(o, key, 1, 1, dm[0], dm[1]); e = _cleanCache[key] = { c: off, w: dm[0], h: dm[1] }; }
    }
    if (!e) return spr(ctx, key, dx, dy, dw, dh);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(e.c, 1, 1, e.w, e.h, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    return true;
  }
  function drawGlow(ctx, cx, cy, rad, rgb, a0) {
    const a = Number.isFinite(a0) ? Math.max(0, Math.min(1, a0)) : 0.2;
    if (a <= 0.01) return;
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rad);
    g.addColorStop(0, `rgba(${rgb},${a.toFixed(2)})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function drawShadow(ctx, cx, cy, rx, ry, alpha) {
    ctx.fillStyle = `rgba(14,28,46,${(alpha || 0.26).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  }
  function resolveTheme(th, s) {
    if (th && ZONE_PROFILES[th]) return th;
    if (s && s.themeHint && ZONE_PROFILES[s.themeHint]) return s.themeHint;
    if (s && s.areaId && ZONE_PROFILES[s.areaId]) return s.areaId;
    return ZONE_PROFILES[_activeTheme] ? _activeTheme : "glacier_debarcadere";
  }
  const setContext = (th, s) => { if (th && ZONE_PROFILES[th]) _activeTheme = th; if (s) _activeSession = s; };
  function getCell(s, r, c) { const g = s && s.grid; return (!g || r < 0 || c < 0 || r >= g.length || c >= g[r].length) ? T_WALL : g[r][c]; }
  const isWall = (s, r, c) => getCell(s, r, c) === T_WALL;
  const isWater = (s, r, c) => { const t = getCell(s, r, c); return t === T_HAZARD || t === T_BRIDGE; };
  const isPath = (s, r, c) => isPathTile(getCell(s, r, c));
  const isWalk = (s, r, c) => { const t = getCell(s, r, c); return t !== T_WALL && t !== T_HAZARD; };
  const pick3x3 = (n, s, w, e) => !n && !w ? "tl" : !n && !e ? "tr" : !s && !w ? "bl" : !s && !e ? "br" : !n ? "t" : !s ? "b" : !w ? "l" : !e ? "r" : "c";
  const findBox = (ls, r, c) => { if (!ls) return null; for (let i = 0; i < ls.length; i++) { const b = ls[i]; if (c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1) return b; } return null; };
  const drawRim = (ctx, col, sx, sy, n, s, w, e, k) => {
    ctx.fillStyle = col;
    if (!n) ctx.fillRect(sx, sy, T, k); if (!s) ctx.fillRect(sx, sy + T - k, T, k);
    if (!w) ctx.fillRect(sx, sy, k, T); if (!e) ctx.fillRect(sx + T - k, sy, k, T);
  };

  /* 1. SOLS */
  function drawGlacierFloor(ctx, sx, sy, r, c, th, s) {
    const prof = getProf(th), h = tileHash(r, c, 409);
    if (th === "glacier_chalet") {
      const st = c >= 13 && c <= 16 && r >= 8 && r <= 12;
      const arr = st ? (r === 8 || r === 12 ? F_ICHECK : F_ISTONE) : F_IWOOD;
      if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) fr(ctx, st ? "#6e88a3" : prof.fc, sx, sy, T, T);
      if (s && isWall(s, r - 1, c)) fr(ctx, "rgba(18,12,8,0.24)", sx, sy, T, 5);
      return;
    }
    const wave = Math.sin(r * 0.29 + c * 0.22) + Math.cos(r * 0.19 - c * 0.27);
    const alt = (th === "glacier_citadelle" || th === "glacier_sanctuaire") ? ((r + c) % 5 === 0 || wave > 0.65) : wave > 0.68;
    const arr = alt ? prof.alt : prof.floor;
    if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) fr(ctx, prof.fc, sx, sy, T, T);
    if (th === "glacier_caverne") fr(ctx, "rgba(56,126,198,0.18)", sx, sy, T, T);
    else if (th === "glacier_sanctuaire") fr(ctx, ((r + c) & 1) ? "rgba(165,222,255,0.10)" : "rgba(62,132,198,0.08)", sx, sy, T, T);
    if (th !== "glacier_caverne" && h % 13 === 0) spr(ctx, F_SPECK[(h >>> 4) % 4], sx, sy, T, T);
    else if ((th === "glacier_foret" || th === "glacier_debarcadere") && h % 19 === 0) spr(ctx, F_DRIFT[(h >>> 4) % 4], sx, sy, T, T);
    if (s && isWall(s, r - 1, c)) {
      const sh = (th === "glacier_caverne" || th === "glacier_citadelle") ? 8 : 6, hs = Math.ceil(sh * 0.55);
      fr(ctx, th === "glacier_caverne" ? "rgba(8,16,28,0.36)" : "rgba(32,58,92,0.24)", sx, sy, T, hs);
      fr(ctx, th === "glacier_caverne" ? "rgba(8,16,28,0.18)" : "rgba(32,58,92,0.11)", sx, sy + hs, T, sh - hs);
    }
    if (s && th !== "glacier_chalet" && (getCell(s, r - 1, c) === T_HAZARD || getCell(s, r + 1, c) === T_HAZARD || getCell(s, r, c - 1) === T_HAZARD || getCell(s, r, c + 1) === T_HAZARD)) {
      fr(ctx, "rgba(186,232,255,0.16)", sx, sy, T, T);
    }
  }

  /* 2. ESCALIERS 2–3 CASES (0 DOUBLE BORDURE CENTRALE) */
  function drawGlacierStairs(ctx, sx, sy, r, c, st, th) {
    const ice = st.style === "ice" || th === "glacier_crevasses" || th === "glacier_citadelle";
    const row = r === st.y0 ? "t" : r === st.y1 ? "b" : "";
    if (st.x1 - st.x0 + 1 >= 3 && c > st.x0 && c < st.x1) {
      const n = st.y1 - st.y0 + 1 <= 2 ? 4 : 3, sh = T / n;
      fr(ctx, ice ? "#7db7de" : "#c6dced", sx, sy, T, T);
      for (let i = 0; i < n; i++) {
        const my = Math.round(sy + i * sh);
        fr(ctx, ice ? "#d6f0ff" : "#f2f8fd", sx, my, T, 2);
        fr(ctx, ice ? "#35668f" : "#67859e", sx, my + Math.floor(sh) - 3, T, 3);
      }
      if (r === st.y0) fr(ctx, "rgba(22,46,72,0.22)", sx, sy, T, 2);
      if (r === st.y1) fr(ctx, "rgba(235,248,255,0.24)", sx, sy + T - 2, T, 2);
      return true;
    }
    if (spr(ctx, `g6.stair_${row}${c === st.x0 ? "l" : "r"}`, sx, sy, T, T)) {
      if (ice) fr(ctx, "rgba(72,152,218,0.22)", sx, sy, T, T);
      return true;
    }
    fr(ctx, ice ? "#6ba7d1" : "#b8d2e6", sx, sy, T, T);
    ctx.fillStyle = ice ? "#35668f" : "#63819c";
    for (let i = 0; i < 3; i++) ctx.fillRect(sx + 2, sy + i * 11 + 8, T - 4, 3);
    ctx.fillRect(c === st.x0 ? sx : sx + T - 3, sy, 3, T);
    return true;
  }

  /* 3. CHEMINS, DALLES & TAPIS (Z8) */
  function drawGlacierPath(ctx, sx, sy, r, c, nb, th, s) {
    const prof = getProf(th), h = tileHash(r, c, 521);
    const st = findBox(s && s.landmarks && s.landmarks.stairs, r, c);
    if (st && drawGlacierStairs(ctx, sx, sy, r, c, st, th)) return;
    const nP = s ? isPath(s, r - 1, c) : Boolean(nb && isPathTile(nb[0]));
    const sP = s ? isPath(s, r + 1, c) : Boolean(nb && isPathTile(nb[1]));
    const wP = s ? isPath(s, r, c - 1) : Boolean(nb && isPathTile(nb[2]));
    const eP = s ? isPath(s, r, c + 1) : Boolean(nb && isPathTile(nb[3]));
    if (th === "glacier_chalet") {
      if (!spr(ctx, `g6.int_rug_${pick3x3(nP, sP, wP, eP)}`, sx, sy, T, T)) {
        fr(ctx, "#9b3d3a", sx, sy, T, T); drawRim(ctx, "#c9a45c", sx, sy, nP, sP, wP, eP, 3);
      }
      return;
    }
    const useIce = th === "glacier_citadelle" || th === "glacier_sanctuaire";
    const arr = useIce ? F_FICE : th === "glacier_caverne" ? F_CFLOOR_P : prof.path;
    if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) fr(ctx, prof.pc, sx, sy, T, T);
    if (useIce) {
      fr(ctx, th === "glacier_sanctuaire" ? "rgba(218,242,255,0.22)" : "rgba(195,228,252,0.14)", sx, sy, T, T);
      fr(ctx, "rgba(30,62,98,0.16)", sx, sy + 15, T, 1); ctx.fillRect(sx + 15, sy, 1, T);
    } else fr(ctx, th === "glacier_caverne" ? "rgba(74,152,224,0.16)" : "rgba(122,166,206,0.14)", sx, sy, T, T);
    drawRim(ctx, prof.borderCol, sx, sy, nP, sP, wP, eP, 2);
    ctx.fillStyle = "rgba(240,250,255,0.18)";
    if (!nP) ctx.fillRect(sx, sy + 2, T, 1); if (!wP) ctx.fillRect(sx + 2, sy, 1, T);
    if (h % 9 === 0 && th !== "glacier_caverne") fr(ctx, "rgba(242,250,255,0.16)", sx + 6, sy + 8, 12, 6);
  }

  /* 4. EAU GLACIALE & LAC GELÉ ANIMÉS */
  function drawGlacierWater(ctx, sx, sy, r, c, t, nb, th, s) {
    const prof = getProf(th), f = getWaterF(t);
    drawGlacierFloor(ctx, sx, sy, r, c, th, s);
    const nW = s ? isWater(s, r - 1, c) : Boolean(nb && (nb[0] === T_HAZARD || nb[0] === T_BRIDGE));
    const sW = s ? isWater(s, r + 1, c) : Boolean(nb && (nb[1] === T_HAZARD || nb[1] === T_BRIDGE));
    const wW = s ? isWater(s, r, c - 1) : Boolean(nb && (nb[2] === T_HAZARD || nb[2] === T_BRIDGE));
    const eW = s ? isWater(s, r, c + 1) : Boolean(nb && (nb[3] === T_HAZARD || nb[3] === T_BRIDGE));
    const thin = (!nW && !sW) || (!wW && !eW), pos = thin ? "c" : pick3x3(nW, sW, wW, eW);
    if (th === "glacier_foret") {
      if (!spr(ctx, `g6.lake_ice_${pos}`, sx, sy, T, T) && !spr(ctx, `g6.water_${pos}_${f}`, sx, sy, T, T)) fr(ctx, "#5ea7d6", sx, sy, T, T);
      const gl = osc(t, 1.8, r * 0.6 + c * 0.9);
      if (pos === "c" && gl > 0.68) {
        fr(ctx, `rgba(235,250,255,${((gl - 0.68) * 0.85).toFixed(2)})`, sx + 5, sy + 9, 14, 2);
        ctx.fillRect(sx + 10, sy + 14, 8, 2);
      }
      return;
    }
    const pref = prof.water || "water";
    if (!spr(ctx, `g6.${pref}_${pos}_${f}`, sx, sy, T, T) && !spr(ctx, `g6.${pref}_c_${f}`, sx, sy, T, T)) fr(ctx, pref === "water2" ? "#265c8c" : "#3b82b8", sx, sy, T, T);
    if (th === "glacier_caverne" || th === "glacier_sanctuaire" || th === "glacier_citadelle") fr(ctx, "rgba(18,52,92,0.24)", sx, sy, T, T);
    if (thin) drawRim(ctx, "rgba(218,240,255,0.45)", sx, sy, nW, sW, wW, eW, 3);
    else { ctx.fillStyle = "rgba(220,244,255,0.28)"; if (!nW) ctx.fillRect(sx, sy, T, 2); if (!wW) ctx.fillRect(sx, sy, 2, T); }
    if (pos === "c" && (r * 3 + c * 5) % 6 === 0) {
      const p = osc(t, 2.4, r * 0.8 + c * 1.1), gx = sx + 6 + (tileHash(r, c, 17) % 10), gy = sy + 8 + (tileHash(r, c, 23) % 10);
      fr(ctx, `rgba(224,246,255,${(0.12 + 0.18 * p).toFixed(2)})`, gx, gy, 10, 2);
      fr(ctx, `rgba(255,255,255,${(0.10 + 0.15 * p).toFixed(2)})`, gx + 3, gy, 4, 1);
    }
  }

  /* 5. PONTS AUTO-ORIENTÉS (BOIS, MINE, PIERRE DE GIVRE) */
  function analyzeBridgeAxis(s, r, c) {
    if (!s) return { horiz: false, nBr: false, sBr: false, wBr: false, eBr: false, nHaz: false, sHaz: false, wHaz: true, eHaz: true, meta: null };
    const nBr = getCell(s, r - 1, c) === T_BRIDGE, sBr = getCell(s, r + 1, c) === T_BRIDGE;
    const wBr = getCell(s, r, c - 1) === T_BRIDGE, eBr = getCell(s, r, c + 1) === T_BRIDGE;
    let rT = r, rB = r, cL = c, cR = c;
    while (rT > 0 && getCell(s, rT - 1, c) === T_BRIDGE && r - rT < 14) rT--;
    while (getCell(s, rB + 1, c) === T_BRIDGE && rB - r < 14) rB++;
    while (cL > 0 && getCell(s, r, cL - 1) === T_BRIDGE && c - cL < 14) cL--;
    while (getCell(s, r, cR + 1) === T_BRIDGE && cR - c < 14) cR++;
    const vB = (!isWater(s, rT - 1, c) && !isWall(s, rT - 1, c) ? 1 : 0) + (!isWater(s, rB + 1, c) && !isWall(s, rB + 1, c) ? 1 : 0);
    const hB = (!isWater(s, r, cL - 1) && !isWall(s, r, cL - 1) ? 1 : 0) + (!isWater(s, r, cR + 1) && !isWall(s, r, cR + 1) ? 1 : 0);
    const nHaz = getCell(s, r - 1, c) === T_HAZARD, sHaz = getCell(s, r + 1, c) === T_HAZARD;
    const wHaz = getCell(s, r, c - 1) === T_HAZARD, eHaz = getCell(s, r, c + 1) === T_HAZARD;
    const meta = findBox(s.landmarks && s.landmarks.bridges, r, c);
    const horiz = meta && meta.orient ? meta.orient === "h" : (vB === 2 && hB < 2 ? false : hB === 2 && vB < 2 ? true : rB - rT > cR - cL ? false : cR - cL > rB - rT ? true : (wHaz || eHaz) && !(nHaz || sHaz) ? false : (nHaz || sHaz) && !(wHaz || eHaz) ? true : hB > vB);
    return { horiz, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, meta };
  }
  function drawGlacierBridge(ctx, sx, sy, r, c, t, nb, th, s) {
    drawGlacierWater(ctx, sx, sy, r, c, t, nb, th, s);
    const { horiz, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, meta } = analyzeBridgeAxis(s, r, c);
    const style = (meta && meta.style) || getProf(th).bridge;
    if (style === "ice_stone" || style === "stone") {
      if (!spr(ctx, F_FICE[(r + c) % 4], sx, sy, T, T)) fr(ctx, "#8ab4d6", sx, sy, T, T);
      fr(ctx, "rgba(218,240,255,0.22)", sx, sy, T, T);
      fr(ctx, "rgba(28,56,88,0.24)", sx, sy + 15, T, 1); ctx.fillRect(sx + 15, sy, 1, T);
      const pH = (y, top) => { fr(ctx, "#203b57", sx, y, T, 5); fr(ctx, "#6e9dc2", sx, top ? y + 1 : y, T, 2); fr(ctx, "#d2ecff", sx + 2, top ? y + 1 : y, 10, 1); ctx.fillRect(sx + 20, top ? y + 1 : y, 10, 1); };
      const pV = (x, lf) => { fr(ctx, "#203b57", x, sy, 5, T); fr(ctx, "#6e9dc2", lf ? x + 1 : x, sy, 2, T); fr(ctx, "#d2ecff", lf ? x + 1 : x, sy + 2, 1, 10); ctx.fillRect(lf ? x + 1 : x, sy + 20, 1, 10); };
      if (nHaz) pH(sy, true); if (sHaz) pH(sy + T - 5, false); if (wHaz) pV(sx, true); if (eHaz) pV(sx + T - 5, false);
      return;
    }
    if (style === "mine" && !horiz) {
      if (spr(ctx, `g6.mbridge_${!sBr ? "b" : "t"}${!wBr ? "0" : !eBr ? "2" : "1"}`, sx, sy, T, T)) {
        ctx.fillStyle = "#243140"; if (wHaz) ctx.fillRect(sx, sy, 3, T); if (eHaz) ctx.fillRect(sx + T - 3, sy, 3, T);
        return;
      }
    }
    if (!horiz) {
      const row = !nBr ? "t" : !sBr ? "b" : "", col = !wBr ? "l" : !eBr ? "r" : (row ? "" : "c");
      if (!spr(ctx, `g6.bridge_${row}${col}`, sx, sy, T, T) && !spr(ctx, `g6.bridge_${col || "c"}`, sx, sy, T, T)) {
        fr(ctx, "#7a5335", sx, sy, T, T); ctx.fillStyle = "#9e714c";
        for (let py = 0; py < T; py += 8) ctx.fillRect(sx + 2, sy + py + 1, T - 4, 6);
      }
      if (wHaz) { fr(ctx, "#362013", sx, sy, 4, T); fr(ctx, "#a3734a", sx + 1, sy, 2, T); if (!nBr || !sBr) fr(ctx, "#52321b", sx, !nBr ? sy : sy + T - 5, 5, 5); }
      if (eHaz) { fr(ctx, "#362013", sx + T - 4, sy, 4, T); fr(ctx, "#a3734a", sx + T - 3, sy, 2, T); if (!nBr || !sBr) fr(ctx, "#52321b", sx + T - 5, !nBr ? sy : sy + T - 5, 5, 5); }
      return;
    }
    fr(ctx, "#5e3c24", sx, sy, T, T);
    for (let px = 0; px < T; px += 8) {
      fr(ctx, ((px / 8 + c) & 1) ? "#966944" : "#855b39", sx + px + 1, sy + 2, 6, T - 4);
      fr(ctx, "#c9dceb", sx + px + 1, sy + 2, 6, 2);
      fr(ctx, "#3d2516", sx + px + 2, sy + 7, 2, 2); ctx.fillRect(sx + px + 2, sy + T - 9, 2, 2);
    }
    if (nHaz) { fr(ctx, "#362013", sx, sy, T, 4); fr(ctx, "#b08256", sx, sy + 1, T, 2); fr(ctx, "#e2f2ff", sx, sy, T, 1); }
    if (sHaz) { fr(ctx, "#362013", sx, sy + T - 4, T, 4); fr(ctx, "#8a5c38", sx, sy + T - 3, T, 2); }
    if (!wBr && (nHaz || sHaz)) { ctx.fillStyle = "#4d2f1a"; if (nHaz) ctx.fillRect(sx, sy, 5, 6); if (sHaz) ctx.fillRect(sx, sy + T - 6, 5, 6); }
    if (!eBr && (nHaz || sHaz)) { ctx.fillStyle = "#4d2f1a"; if (nHaz) ctx.fillRect(sx + T - 5, sy, 5, 6); if (sHaz) ctx.fillRect(sx + T - 5, sy + T - 6, 5, 6); }
  }

  /* 6. FALAISES, GROTTE BLEUE (Z4), REMPARTS (Z7/Z9) & MURS CHALET (Z8) */
  function drawInteriorWall(ctx, sx, sy, r, c, nW, sW, wW, eW, s) {
    const pal = CLIFF_PAL.interior, pref = (r <= 2 && c >= 9 && c <= 11) ? "g6.int_swall" : "g6.int_bwall";
    const s2W = s ? isWall(s, r + 2, c) : sW;
    fr(ctx, pal.base, sx, sy, T, T);
    if (!sW) { if (!spr(ctx, `${pref}_b`, sx, sy, T, T)) { fr(ctx, pal.face2, sx, sy, T, T); fr(ctx, pal.rim, sx, sy + T - 4, T, 4); } return true; }
    if (!s2W) { if (!spr(ctx, `${pref}_m`, sx, sy, T, T)) fr(ctx, pal.face, sx, sy, T, T); return true; }
    if (!nW || !wW || !eW) {
      spr(ctx, `${pref}_t`, sx, sy, T, T); fr(ctx, "rgba(24,15,10,0.35)", sx, sy, T, T);
      ctx.fillStyle = pal.hi; if (!nW) ctx.fillRect(sx, sy, T, 2); if (!wW) ctx.fillRect(sx, sy, 2, T); if (!eW) ctx.fillRect(sx + T - 2, sy, 2, T);
      return true;
    }
    fr(ctx, "#1c130e", sx, sy, T, T); return true;
  }
  function drawCaveWall(ctx, sx, sy, r, c, nW, sW, wW, eW, s) {
    const pal = CLIFF_PAL.cave, s2W = s ? isWall(s, r + 2, c) : sW, col = !wW ? "l" : !eW ? "r" : "";
    fr(ctx, pal.base, sx, sy, T, T);
    const key = !sW ? `g6.cwall_f${col}` : !s2W ? `g6.cwall_b${col}` : !nW ? `g6.cwall_t${col}` : col ? `g6.cwall_${col}` : "g6.cwall_c";
    if (!spr(ctx, key, sx, sy, T, T)) fr(ctx, !sW ? pal.face : pal.top, sx, sy, T, T);
    fr(ctx, !sW ? "rgba(52,118,192,0.28)" : "rgba(32,78,138,0.32)", sx, sy, T, T);
    if (!sW) {
      fr(ctx, pal.rim, sx, sy + T - 3, T, 3);
      if (tileHash(r, c, 709) % 7 === 0) fr(ctx, "rgba(150,220,255,0.28)", sx + 8, sy + 10, 6, 3);
    } else if (!s2W) fr(ctx, pal.hi, sx, sy, T, 2);
    if (!nW) fr(ctx, pal.hi, sx, sy, T, 2);
    if (!wW) fr(ctx, "rgba(148,212,255,0.24)", sx, sy, 2, T);
    if (!eW) fr(ctx, "rgba(14,28,46,0.42)", sx + T - 2, sy, 2, T);
    return true;
  }
  function drawGlacierWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const gb = WE.GLACIER_BUILDINGS;
    if (gb && gb.drawWallTile && gb.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) return true;
    if (th === "glacier_chalet") return drawInteriorWall(ctx, sx, sy, r, c, nW, sW, wW, eW, s);
    if (th === "glacier_caverne") return drawCaveWall(ctx, sx, sy, r, c, nW, sW, wW, eW, s);
    const kind = getProf(th).wall || "scliff", pal = CLIFF_PAL[kind] || CLIFF_PAL.scliff;
    const isRampart = kind === "rampart", isIce = kind === "icliff" || isRampart;
    const ch = th === "glacier_village" && s && s.landmarks && s.landmarks.chaletBuilding;
    if (ch && c >= ch.x0 && c <= ch.x1 && r >= ch.y0 && r <= ch.y1) {
      drawGlacierFloor(ctx, sx, sy, r, c, th, s); fr(ctx, "rgba(68,48,36,0.18)", sx, sy, T, T); return true;
    }
    fr(ctx, pal.base, sx, sy, T, T);
    const cb = findBox(s && s.landmarks && s.landmarks.cliffHeights, r, c), hC = cb ? Math.max(1, Math.min(4, cb.h)) : 2;
    const s2W = s ? isWall(s, r + 2, c) : sW;
    const pref = isIce ? (hC >= 4 ? "g6.icliff_h" : (c % 6 >= 3 && !isRampart ? "g6.icliff_b" : "g6.icliff"))
                       : (hC >= 3 ? "g6.scliff_h" : (c % 6 >= 3 ? "g6.scliff_b" : "g6.scliff"));
    const col = !wW ? "l" : !eW ? "r" : "", row = !sW ? "f" : !s2W ? "b" : !nW ? "t" : "m";
    if (!spr(ctx, `${pref}_${row}${col}`, sx, sy, T, T) && !spr(ctx, `${pref}_m`, sx, sy, T, T)) fr(ctx, !sW ? pal.face : !s2W ? pal.face2 : pal.top, sx, sy, T, T);
    if (isRampart) {
      fr(ctx, "rgba(22,54,92,0.22)", sx, sy, T, T);
      if (!sW) {
        fr(ctx, "rgba(18,40,68,0.34)", sx, sy + 10, T, 1); ctx.fillRect(sx, sy + 21, T, 1);
        ctx.fillRect(sx + ((r & 1) ? 10 : 18), sy, 1, 10); ctx.fillRect(sx + ((r & 1) ? 20 : 8), sy + 10, 1, 11);
        fr(ctx, "rgba(220,244,255,0.28)", sx, sy, T, 2);
      }
      if (!nW || (!s2W && sW)) { fr(ctx, pal.hi, sx + 2, sy, 10, 3); ctx.fillRect(sx + 20, sy, 10, 3); }
    }
    if (!nW) fr(ctx, pal.hi, sx, sy, T, 2);
    if (!wW) fr(ctx, "rgba(235,248,255,0.36)", sx, sy, 2, T);
    if (!eW) fr(ctx, pal.edge, sx + T - 2, sy, 2, T);
    if (!sW) fr(ctx, pal.rim, sx, sy + T - 2, T, 2);
    return true;
  }

  /* 7. PASSAGE, CONGÈRES, FONTAINE GELÉE, AUTEL & AMBIANCE SOCLE */
  function drawPassageMarker(ctx, sx, sy, r, c, t, s, extra) {
    const p = osc(t, 3.2, r * 0.7 + c * 0.9), psg = extra && extra.psgInfo, kind = (psg && psg.kind) || (extra && extra.pKind) || "";
    const arrow = Boolean(psg && psg.id && psg.id.endsWith("_1"));
    const col = kind === "boss_gate" ? "165,243,252" : (kind === "cave_entry" || kind === "cave_exit") ? "147,197,253" : (kind === "door_in" || kind === "door_exit") ? "253,224,71" : "224,242,254";
    ctx.fillStyle = `rgba(${col},${((arrow ? 0.30 + 0.18 * p : 0.10) * 0.55).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 16, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    if (arrow) {
      const sz = (s && s.mapSize) || 38, oy = Math.sin((t || 0) * 4) * 1.5;
      ctx.strokeStyle = `rgba(240,249,255,${(0.5 + 0.35 * p).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath();
      if (r <= 2) { ctx.moveTo(sx + 10, sy + 19 + oy); ctx.lineTo(sx + 16, sy + 12 + oy); ctx.lineTo(sx + 22, sy + 19 + oy); }
      else if (c <= 2) { ctx.moveTo(sx + 19 + oy, sy + 10); ctx.lineTo(sx + 12 + oy, sy + 16); ctx.lineTo(sx + 19 + oy, sy + 22); }
      else if (c >= sz - 3) { ctx.moveTo(sx + 13 - oy, sy + 10); ctx.lineTo(sx + 20 - oy, sy + 16); ctx.lineTo(sx + 13 - oy, sy + 22); }
      else { ctx.moveTo(sx + 10, sy + 13 - oy); ctx.lineTo(sx + 16, sy + 20 - oy); ctx.lineTo(sx + 22, sy + 13 - oy); }
      ctx.stroke();
    }
    return true;
  }
  function drawSnowDriftBase(ctx, sx, sy, r, c, th) {
    if (th === "glacier_caverne") { ctx.fillStyle = "rgba(120,198,255,0.22)"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 14, 11, 0, 0, Math.PI * 2); ctx.fill(); return; }
    if (!spr(ctx, F_DRIFT[tileHash(r, c, 811) % 4], sx, sy, T, T)) { ctx.fillStyle = "rgba(244,250,255,0.72)"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 13, 9, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "rgba(175,214,244,0.34)"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 22, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  function drawFrozenFountain(ctx, sx, sy, t) {
    drawShadow(ctx, sx + 16, sy + 26, 18, 7, 0.30);
    if (!sprClean(ctx, "g6.fountain_sm", sx - 8, sy - 14, 48, 48)) {
      ctx.fillStyle = "#6e9dc2"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#bfe6ff"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
    drawGlow(ctx, sx + 16, sy + 14, 28, "165,232,255", 0.16 + 0.06 * osc(t, 2.2, 0));
    return true;
  }
  function drawBossAltar(ctx, sx, sy, t, extra) {
    const alive = !extra || extra.bossAlive !== false, p = osc(t, 2.8, 0.5);
    ctx.save();
    ctx.fillStyle = "rgba(120,210,255,0.20)"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 18, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = alive ? `rgba(186,238,255,${(0.55 + 0.30 * p).toFixed(2)})` : "rgba(148,184,214,0.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 14, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 7, 5, 0, 0, Math.PI * 2); ctx.stroke();
    if (alive) { sprClean(ctx, "g6.fcry_" + (Math.floor((t || 0) * 6) & 7), sx + 4, sy - 16, 24, 42); drawGlow(ctx, sx + 16, sy + 12, 34, "125,220,255", 0.22 + 0.10 * p); }
    ctx.restore(); return true;
  }
  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    if (tile === T_CAMP) {
      ctx.save(); ctx.strokeStyle = "rgba(255,226,168,0.34)"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 20, 15, 10, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    } else if (tile === T_FOUNTAIN && th === "glacier_village") drawFrozenFountain(ctx, sx, sy, (rc && rc.t) || 0);
    const gb = WE.GLACIER_BUILDINGS;
    if (gb && gb.drawGroundDecal) gb.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
  }
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx; ctx.save();
    fr(ctx, getProf(th).tint, 0, 0, rc.viewW || rc.VIEW_W || 448, rc.viewH || rc.VIEW_H || 352);
    const gb = WE.GLACIER_BUILDINGS;
    if (gb && gb.drawAtmosphere) gb.drawAtmosphere(rc, th);
    ctx.restore();
  }

  /* 8. ENREGISTREMENT DES 10 ZONES + PROXY glacier */
  function createGlacierRenderer(id) {
    return {
      id, skipWallCastShadow: true, ensureLoaded,
      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        const s = rc && rc.session, th = resolveTheme(id, s), t = (rc && rc.t) || 0, gb = WE.GLACIER_BUILDINGS;
        setContext(th, s);
        if (gb && gb.drawGroundTile && gb.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)) return true;
        if (tile === T_HAZARD) { drawGlacierWater(ctx, sx, sy, r, c, t, nb, th, s); return true; }
        if (tile === T_BRIDGE) { drawGlacierBridge(ctx, sx, sy, r, c, t, nb, th, s); return true; }
        drawGlacierFloor(ctx, sx, sy, r, c, th, s);
        if (tile === T_GRASS) { drawSnowDriftBase(ctx, sx, sy, r, c, th); return true; }
        if (tile === T_PATH || tile === T_PASSAGE || tile === T_CAMP || tile === T_ALTAR || tile === T_FOUNTAIN) drawGlacierPath(ctx, sx, sy, r, c, nb, th, s);
        return true;
      },
      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) { drawGroundDecal(ctx, sx, sy, r, c, tile, rc, resolveTheme(id, rc && rc.session)); },
      drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
        const s = rc && rc.session, th = resolveTheme(id, s), t = (rc && rc.t) || 0, gb = WE.GLACIER_BUILDINGS;
        setContext(th, s);
        if (gb && gb.drawReliefTile && gb.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, extra)) return true;
        if (tile === T_GRASS) return true;
        if (tile === T_FOUNTAIN) return drawFrozenFountain(ctx, sx, sy, t);
        if (tile === T_ALTAR) return drawBossAltar(ctx, sx, sy, t, extra);
        if (tile === T_PASSAGE) return drawPassageMarker(ctx, sx, sy, r, c, t, s, extra);
        return false;
      },
      drawTallGrassForeground() { return true; },
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const th = resolveTheme(id, _activeSession); setContext(th, _activeSession);
        return drawGlacierWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, _activeSession);
      },
      drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const gb = WE.GLACIER_BUILDINGS;
        if (gb && gb.drawWallCanopy) gb.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeTheme, _activeSession);
        return true;
      },
      drawAtmosphere(rc) { drawAtmosphere(rc, resolveTheme(id, rc && rc.session)); }
    };
  }
  ZONE_IDS.forEach(id => { WE.BIOME_RENDERERS[id] = createGlacierRenderer(id); });

  const R = { id: "glacier", skipWallCastShadow: true, zones: ZONE_IDS, ensureLoaded,
    resolve: s => WE.BIOME_RENDERERS[resolveTheme(null, s)] || WE.BIOME_RENDERERS.glacier_debarcadere };
  ["drawGroundTile","drawGroundDecal","drawReliefTile","drawTallGrassForeground","drawWallTile","drawWallCanopy","drawAtmosphere"].forEach(m => {
    R[m] = function () {
      const s = m === "drawGroundTile" ? arguments[7] && arguments[7].session
              : m === "drawGroundDecal" || m === "drawReliefTile" ? arguments[6] && arguments[6].session
              : m === "drawAtmosphere" ? arguments[0] && arguments[0].session : _activeSession;
      const fn = R.resolve(s)[m];
      return fn ? fn.apply(null, arguments) : false;
    };
  });
  WE.BIOME_RENDERERS.glacier = R;

  WE._glacierRenderHelpers = {
    VERSION: "V8.0-v76d", ZONE_PROFILES, ZONE_IDS,
    ensureLoaded, ready, spr, sprClean, tileHash, drawGlow, drawShadow,
    getCell, isWall, isWater, isPath, isWalk, osc,
    drawGlacierFloor, drawGlacierPath, drawGlacierWater, drawGlacierBridge,
    drawGlacierWall, drawPassageMarker
  };
  syncDims();
})();
