/* BIOME 6 — L'ARCHIPEL GLACÉ : RENDU COMPLET (v76e — Phase B3)
   10 zones Z0..Z9 via clés g6.* (window.GlacierAtlas). Socle B2 + décors B3.
   Hooks WE.GLACIER_BUILDINGS prêts pour C1/C2. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  WE.BIOME_RENDERERS = WE.BIOME_RENDERERS || {};
  const def = (v, fb) => (v !== undefined ? v : fb);
  const T_FLOOR = def(WE.T_FLOOR, 0), T_PATH = def(WE.T_PATH, 1), T_WALL = def(WE.T_WALL, 2);
  const T_GRASS = def(WE.T_GRASS, 3), T_HAZARD = def(WE.T_HAZARD, 4), T_BRIDGE = def(WE.T_BRIDGE, 5);
  const T_CAMP = def(WE.T_CAMP, 6), T_ALTAR = def(WE.T_ALTAR, 7), T_FOUNTAIN = def(WE.T_FOUNTAIN, 8), T_PASSAGE = def(WE.T_PASSAGE, 9);
  const T = (window.MapEngine && window.MapEngine.CONSTANTS && window.MapEngine.CONSTANTS.TILE_PX) || 32, TH = WE._terrainHelpers || {};

  const tileHash = TH.tileHash || ((r, c, salt) => {
    let h = ((r * 374761393) ^ (c * 668265263) ^ ((salt || 0) * 1442695041)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  });
  const isPathTile = TH.isPathTile || (t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE);
  const seq = (p, n) => Array.from({ length: n }, (_, i) => "g6." + p + i);
  const abc = (p, s) => s.split("").map(c => "g6." + p + c);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  const F_SNOW = seq("snow_", 9), F_FSNOW = seq("f_snow_", 4), F_FICE = seq("f_ice_", 4), F_FFROST = seq("f_frost_", 4);
  const F_DRIFT = seq("snow_drift_", 4), F_SPECK = seq("snow_speck_", 4);
  const F_CFLOOR = seq("cfloor_", 3), F_CFLOOR_P = seq("cfloor_p", 3);
  const F_IWOOD = seq("int_wood_", 3), F_ISTONE = seq("int_stone_", 3), F_ICHECK = abc("int_checker_", "ab");
  const F_SROCK = seq("snow_rock_", 6), F_IROCK = seq("ice_rock_", 6), F_CROCK = seq("crock_", 4);
  const F_PEB = seq("pebble_", 6), F_SPEB = seq("snow_peb_", 6);
  const F_BOULDER = abc("boulder_", "abcdef"), F_SPIRE = abc("spire_", "abcdef");
  const F_PINE_R = abc("pine_round_", "abcdef"), F_PINE_L = abc("pine_lg_", "abcd"), F_PINE_S = abc("pine_sm_", "ab");
  const F_TREE_I = abc("tree_ice_", "ab"), F_TREE_B = abc("tree_bare_", "ab");
  const F_BUSH = seq("bush_snow_", 4), F_FLOWER = seq("flower_", 6);
  const F_LAMP_D = ["g6.lamp_0","g6.lamp_3","g6.lamp_4"], F_LAMP_S = ["g6.lamp_1","g6.lamp_2","g6.lamp_5"], F_LAMP_T = ["g6.lamp_tall_2","g6.lamp_tall_3"];
  const F_SIGN = abc("sign_board_", "abc"), F_SIGN_S = abc("sign_snow_", "abc");
  const F_BAR_D = abc("barrel_", "ab"), F_BAR_S = ["g6.barrel_c","g6.barrel_snow_b"], F_CRT_D = abc("crate_stack_", "ab"), F_CRT_S = abc("crate_snow_", "ab");
  const F_STALL = abc("stall_", "ab");

  const CLIFF_PAL = {
    scliff: { top:"#fefefe", hi:"#f3f9ff", face:"#6b849e", face2:"#4b627a", rim:"#33475c", base:"#243447", edge:"rgba(56,82,110,0.34)" },
    icliff: { top:"#bdeff4", hi:"#e1f4ff", face:"#4f84ad", face2:"#336085", rim:"#1f4261", base:"#162e47", edge:"rgba(28,68,104,0.38)" },
    rampart: { top:"#bdeff4", hi:"#dcf1ff", face:"#476a8c", face2:"#2f4a68", rim:"#1e324a", base:"#152336", edge:"rgba(20,40,66,0.42)" },
    cave: { top:"#273a4f", hi:"#5e85ad", face:"#1e3145", face2:"#162435", rim:"#0f1a28", base:"#0c1522", edge:"rgba(10,18,30,0.48)" },
    interior: { top:"#3b2920", hi:"#876145", face:"#5e412d", face2:"#422c1e", rim:"#2a1b12", base:"#1e130c", edge:"rgba(24,14,8,0.40)" }
  };

  const ZONE_PROFILES = {
    glacier_debarcadere: { floor:F_SNOW, alt:F_FSNOW, path:F_FFROST, water:"water", wall:"scliff", bridge:"wood", fc:"#d7e8f5", pc:"#a9c5dc", wc:"#47637e", borderCol:"rgba(54,84,116,0.22)", tint:"rgba(180,222,255,0.06)", snow:0.45, wind:14, aurora:false, sparkle:false },
    glacier_village: { floor:F_FSNOW, alt:F_SNOW, path:F_FFROST, water:"water", wall:"scliff", bridge:"wood", fc:"#d9eaf6", pc:"#9ebcd6", wc:"#46607a", borderCol:"rgba(48,78,110,0.24)", tint:"rgba(185,224,255,0.05)", snow:0.25, wind:8, aurora:false, sparkle:false },
    glacier_banquise: { floor:F_FICE, alt:F_SNOW, path:F_FFROST, water:"water2", wall:"icliff", bridge:"wood", fc:"#b8dcf2", pc:"#92bfd9", wc:"#2f6188", borderCol:"rgba(32,76,114,0.26)", tint:"rgba(140,210,255,0.08)", snow:0.50, wind:18, aurora:false, sparkle:false },
    glacier_crevasses: { floor:F_SNOW, alt:F_FICE, path:F_FFROST, water:"water2", wall:"icliff", bridge:"wood", fc:"#cce2f2", pc:"#93b8d4", wc:"#2e5d82", borderCol:"rgba(34,70,104,0.26)", tint:"rgba(135,198,255,0.09)", snow:0.65, wind:22, aurora:false, sparkle:false },
    glacier_caverne: { floor:F_CFLOOR, alt:F_CFLOOR_P, path:F_CFLOOR_P, water:"water2", wall:"cave", bridge:"mine", fc:"#3f5369", pc:"#56708c", wc:"#1a2838", borderCol:"rgba(14,28,46,0.34)", tint:"rgba(42,102,168,0.16)", snow:0, wind:0, aurora:false, sparkle:true },
    glacier_foret: { floor:F_SNOW, alt:F_FSNOW, path:F_FSNOW, water:"water", wall:"scliff", bridge:"wood", fc:"#dcebf6", pc:"#abc6dc", wc:"#47627d", borderCol:"rgba(52,82,114,0.20)", tint:"rgba(165,212,250,0.08)", snow:0.90, wind:19, aurora:false, sparkle:false },
    glacier_corniche: { floor:F_SNOW, alt:F_FICE, path:F_FFROST, water:"water2", wall:"icliff", bridge:"wood", fc:"#cce0f2", pc:"#94bad6", wc:"#2d587c", borderCol:"rgba(32,68,108,0.26)", tint:"rgba(90,168,236,0.12)", snow:1, wind:26, aurora:true, sparkle:false },
    glacier_citadelle: { floor:F_FICE, alt:F_FSNOW, path:F_FFROST, water:"water2", wall:"rampart", bridge:"stone", fc:"#a8cbe6", pc:"#89b2d1", wc:"#2b4561", borderCol:"rgba(22,48,78,0.22)", tint:"rgba(96,162,226,0.08)", snow:0.45, wind:14, aurora:false, sparkle:false },
    glacier_chalet: { floor:F_IWOOD, alt:F_ISTONE, path:F_IWOOD, water:"water", wall:"interior", bridge:"wood", fc:"#8a6242", pc:"#9e4b45", wc:"#3d2b20", borderCol:"rgba(42,24,14,0.24)", tint:"rgba(255,196,120,0.07)", snow:0, wind:0, aurora:false, sparkle:false },
    glacier_sanctuaire: { floor:F_FICE, alt:F_FSNOW, path:F_FFROST, water:"water2", wall:"rampart", bridge:"stone", fc:"#9cc3e3", pc:"#c2def5", wc:"#243d59", borderCol:"rgba(32,68,112,0.20)", tint:"rgba(84,160,242,0.10)", snow:0.55, wind:12, aurora:true, sparkle:true }
  };
  const ZONE_IDS = Object.keys(ZONE_PROFILES);

  let _loadTriggered = false, _activeTheme = "glacier_debarcadere", _activeSession = null;
  const _dims = Object.create(null), _cleanCache = Object.create(null);
  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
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
  function isBorderExitOpening(s, r, c) {
    if (!s || !s.grid || !Array.isArray(s.passages) || s.themeHint === "glacier_chalet") return null;
    const rows = s.grid.length, cols = s.grid[0].length, lm = s.landmarks || {};
    const ces = lm.caveEntries, cg = lm.citadelGate;
    for (let i = 0; i < s.passages.length; i++) {
      const p = s.passages[i], k = p.kind;
      if (k === "cave_entry" || k === "cave_exit" || k === "door_in" || k === "door_exit") continue;
      if (ces && ces.some(ce => (ce.dir === "W" || ce.dir === "E") ? (p.x === ce.x && Math.abs(p.y - ce.y) <= 1) : (p.y === ce.y && Math.abs(p.x - ce.x) <= 1))) continue;
      if (cg && p.y === cg.y && p.x >= cg.x0 && p.x <= cg.x1) continue;
      if (p.y <= 2 && r < p.y && c === p.x) return { p, dir: "N" };
      if (p.y >= rows - 3 && r > p.y && c === p.x) return { p, dir: "S" };
      if (p.x <= 2 && c < p.x && r === p.y) return { p, dir: "W" };
      if (p.x >= cols - 3 && c > p.x && r === p.y) return { p, dir: "E" };
    }
    return null;
  }
  function drawExitEdgeFade(ctx, sx, sy, dir) {
    const g = dir === "N" ? ctx.createLinearGradient(sx, sy, sx, sy + 16)
            : dir === "S" ? ctx.createLinearGradient(sx, sy + T, sx, sy + T - 16)
            : dir === "W" ? ctx.createLinearGradient(sx, sy, sx + 16, sy)
            : ctx.createLinearGradient(sx + T, sy, sx + T - 16, sy);
    g.addColorStop(0, "rgba(22,48,78,0.36)"); g.addColorStop(1, "rgba(22,48,78,0)");
    ctx.fillStyle = g;
    if (dir === "N") ctx.fillRect(sx, sy, T, 16);
    else if (dir === "S") ctx.fillRect(sx, sy + T - 16, T, 16);
    else if (dir === "W") ctx.fillRect(sx, sy, 16, T);
    else ctx.fillRect(sx + T - 16, sy, 16, T);
  }
  function isOceanBorderWall(s, r, c, th) {
    const k = th || _activeTheme;
    if (!s || !s.grid || (k !== "glacier_debarcadere" && k !== "glacier_village" && k !== "glacier_banquise")) return false;
    const g = s.grid, H = g.length, W = g[0].length;
    if (r < 0 || c < 0 || r >= H || c >= W || (r !== 0 && r !== H - 1 && c !== 0 && c !== W - 1) || g[r][c] !== T_WALL || isBorderExitOpening(s, r, c)) return false;
    if (findBox(s.landmarks && s.landmarks.cliffHeights, r, c)) return false;
    const ir = r === 0 ? 1 : r === H - 1 ? H - 2 : r, ic = c === 0 ? 1 : c === W - 1 ? W - 2 : c;
    return g[ir][ic] !== T_WALL || isSolidDecor(s, ir, ic);
  }
  const getSolidDecorFloor=(s,r,c)=>{const m=s&&s.landmarks&&s.landmarks.solidDecorFloor;return m?m[c+","+r]:undefined;};
  const isSolidDecor=(s,r,c)=>getSolidDecorFloor(s,r,c)!==undefined;
  const getFloorTile=(s,r,c)=>{const f=getSolidDecorFloor(s,r,c);return f!==undefined?f:getCell(s,r,c);};
  const isWall = (s, r, c) => getCell(s, r, c) === T_WALL && !isSolidDecor(s, r, c) && !isBorderExitOpening(s, r, c) && !isOceanBorderWall(s, r, c);
  const isWater = (s, r, c) => {
    const g = s && s.grid;
    if (g && (r < 0 || c < 0 || r >= g.length || c >= g[0].length)) return isOceanBorderWall(s, Math.max(0, Math.min(g.length - 1, r)), Math.max(0, Math.min(g[0].length - 1, c)));
    const t = getCell(s, r, c); return t === T_HAZARD || t === T_BRIDGE || isOceanBorderWall(s, r, c);
  };
  const isPath = (s, r, c) => {
    const g = s && s.grid;
    if (g && (r < 0 || c < 0 || r >= g.length || c >= g[0].length)) {
      return Boolean(isBorderExitOpening(s, Math.max(0, Math.min(g.length - 1, r)), Math.max(0, Math.min(g[0].length - 1, c))));
    }
    return isPathTile(getFloorTile(s, r, c)) || Boolean(isBorderExitOpening(s, r, c));
  };
  const isWalk = (s, r, c) => { const t = getFloorTile(s, r, c); return t !== T_WALL && t !== T_HAZARD; };
  const pick3x3 = (n, s, w, e) => !n && !w ? "tl" : !n && !e ? "tr" : !s && !w ? "bl" : !s && !e ? "br" : !n ? "t" : !s ? "b" : !w ? "l" : !e ? "r" : "c";
  const findBox = (ls, r, c) => { if (!ls) return null; for (let i = 0; i < ls.length; i++) { const b = ls[i]; if (c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1) return b; } return null; };
  const drawRim = (ctx, col, sx, sy, n, s, w, e, k) => {
    ctx.fillStyle = col;
    if (!n) ctx.fillRect(sx, sy, T, k); if (!s) ctx.fillRect(sx, sy + T - k, T, k);
    if (!w) ctx.fillRect(sx, sy, k, T); if (!e) ctx.fillRect(sx + T - k, sy, k, T);
  };
  const inBox = (b, c, r, pad) => { const p = pad || 0; return Boolean(b && c >= b.x0 - p && c <= b.x1 + p && r >= b.y0 - p && r <= b.y1 + p); };

  /* INDEX O(1) DES LANDMARKS PAR TUILE (WeakMap par session.landmarks) */
  const LM_ARRAYS = [
    "trees","pines","bushes","snowFlowers","boulders","rocks","iceBlocks","pebbles","snowdrifts","spikes",
    "crystals","minerals","lanterns","braziers","signs","fences","guardrails","logs","crates","barrels",
    "stalls","banners","pillars","icebergs","auroraViewpoints","props","interiorProps"
  ];
  function getLmIndex(s) {
    const lm = s && s.landmarks;
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const byKey = Object.create(null), fenceSet = Object.create(null), keepOut = Object.create(null);
    const lights = [];
    const push = (x, y, type, item) => {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const k = x + "," + y;
      (byKey[k] = byKey[k] || []).push({ type, item });
      keepOut[k] = 1;
    };
    const markPad = (x, y, rad) => {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) keepOut[(x + dx) + "," + (y + dy)] = 1;
    };
    for (let i = 0; i < LM_ARRAYS.length; i++) {
      const type = LM_ARRAYS[i], arr = lm[type];
      if (!Array.isArray(arr)) continue;
      for (let j = 0; j < arr.length; j++) {
        const it = arr[j];
        if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y)) continue;
        push(it.x, it.y, type, it);
        if (type === "fences" || type === "guardrails") fenceSet[it.x + "," + it.y] = 1;
        if (type === "lanterns") lights.push({ x: it.x, y: it.y, kind: "lamp" });
        else if (type === "braziers") lights.push({ x: it.x, y: it.y, kind: "fire" });
        else if (type === "crystals" || type === "minerals") lights.push({ x: it.x, y: it.y, kind: it.color === "gold" ? "gold" : "cry" });
        else if (type === "auroraViewpoints") lights.push({ x: it.x, y: it.y, kind: "aurora" });
        else if (type === "props" && it.kind === "crystal_cluster") lights.push({ x: it.x, y: it.y, kind: "cry" });
        else if (type === "props" && it.kind === "tent_snow") lights.push({ x: it.x, y: it.y, kind: "camp" });
        else if (type === "interiorProps" && it.kind === "fireplace_lit") lights.push({ x: it.x + 1, y: it.y + 1, kind: "fire" });
      }
    }
    if (lm.well && Number.isFinite(lm.well.x)) { push(lm.well.x, lm.well.y, "well", lm.well); }
    if (lm.campSpot && Number.isFinite(lm.campSpot.x)) { push(lm.campSpot.x, lm.campSpot.y, "campSpot", lm.campSpot); lights.push({ x: lm.campSpot.x, y: lm.campSpot.y, kind: "camp" }); }
    if (lm.bossAltar && Number.isFinite(lm.bossAltar.x)) lights.push({ x: lm.bossAltar.x, y: lm.bossAltar.y, kind: "altar" });
    else if (lm.altarSpot && Number.isFinite(lm.altarSpot.x)) lights.push({ x: lm.altarSpot.x, y: lm.altarSpot.y, kind: "altar" });
    if (lm.fountain && Number.isFinite(lm.fountain.x)) lights.push({ x: lm.fountain.x, y: lm.fountain.y, kind: "cry" });
    const markList = (arr, rad) => { if (Array.isArray(arr)) arr.forEach(p => p && markPad(p.x, p.y, rad)); };
    markList(s.passages, 2); markList(s.chests || s.chestSpots, 1); markList(s.pois || s.poiSpots, 1);
    markList(lm.npcSpots, 1);
    if (Number.isFinite(s.startX)) markPad(s.startX, s.startY, 2);
    if (s.campX !== undefined) markPad(s.campX, s.campY, 1);
    if (s.fountainX !== undefined) markPad(s.fountainX, s.fountainY, 1);
    const out = { byKey, fenceSet, keepOut, lights, lm };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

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
    const alt = (th === "glacier_citadelle" || th === "glacier_sanctuaire") ? wave > 0.45 : wave > 0.72;
    const arr = alt ? prof.alt : prof.floor;
    if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) fr(ctx, prof.fc, sx, sy, T, T);
    if (th === "glacier_caverne") fr(ctx, "rgba(56,126,198,0.18)", sx, sy, T, T);
    else if (th === "glacier_sanctuaire") fr(ctx, "rgba(180,224,255,0.08)", sx, sy, T, T);
    if (th !== "glacier_caverne" && h % 23 === 0) {
      el(ctx, "rgba(196,224,244,0.22)", sx + 10 + (h % 12), sy + 14 + ((h >>> 4) % 10), 7, 2.5);
    }
    if (s && isWall(s, r - 1, c)) {
      const xL = isWall(s, r - 1, c - 1) ? 0 : 6, xR = isWall(s, r - 1, c + 1) ? 0 : 6;
      const sh = (th === "glacier_caverne" || th === "glacier_citadelle") ? 8 : 6, hs = Math.ceil(sh * 0.55);
      fr(ctx, th === "glacier_caverne" ? "rgba(8,16,28,0.36)" : "rgba(32,58,92,0.24)", sx + xL, sy, T - xL - xR, hs);
      fr(ctx, th === "glacier_caverne" ? "rgba(8,16,28,0.18)" : "rgba(32,58,92,0.11)", sx + xL, sy + hs, T - xL - xR, sh - hs);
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

  function traceRoundedCell(ctx, sx, sy, inset, rad, n, s, w, e) {
    const x0 = sx + (w ? 0 : inset), y0 = sy + (n ? 0 : inset);
    const x1 = sx + T - (e ? 0 : inset), y1 = sy + T - (s ? 0 : inset);
    const rTL = (!n && !w) ? rad : 0, rTR = (!n && !e) ? rad : 0;
    const rBR = (!s && !e) ? rad : 0, rBL = (!s && !w) ? rad : 0;
    ctx.beginPath();
    ctx.moveTo(x0 + rTL, y0);
    ctx.lineTo(x1 - rTR, y0);
    if (rTR) ctx.quadraticCurveTo(x1, y0, x1, y0 + rTR);
    ctx.lineTo(x1, y1 - rBR);
    if (rBR) ctx.quadraticCurveTo(x1, y1, x1 - rBR, y1);
    ctx.lineTo(x0 + rBL, y1);
    if (rBL) ctx.quadraticCurveTo(x0, y1, x0, y1 - rBL);
    ctx.lineTo(x0, y0 + rTL);
    if (rTL) ctx.quadraticCurveTo(x0, y0, x0 + rTL, y0);
    ctx.closePath();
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
    const nC = s ? getFloorTile(s, r - 1, c) : -1, sC = s ? getFloorTile(s, r + 1, c) : -1;
    const wC = s ? getFloorTile(s, r, c - 1) : -1, eC = s ? getFloorTile(s, r, c + 1) : -1;
    const nJoin = nP || nC === T_BRIDGE || nC === T_PASSAGE, sJoin = sP || sC === T_BRIDGE || sC === T_PASSAGE;
    const wJoin = wP || wC === T_BRIDGE || wC === T_PASSAGE, eJoin = eP || eC === T_BRIDGE || eC === T_PASSAGE;
    const useIce = th === "glacier_citadelle" || th === "glacier_sanctuaire";
    const arr = useIce ? F_FICE : th === "glacier_caverne" ? F_CFLOOR_P : prof.path;
    const round = !useIce && (!nJoin || !sJoin || !wJoin || !eJoin);
    if (round) { ctx.save(); traceRoundedCell(ctx, sx, sy, 0, 5, nJoin, sJoin, wJoin, eJoin); ctx.clip(); }
    if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) fr(ctx, prof.pc, sx, sy, T, T);
    if (useIce) {
      fr(ctx, th === "glacier_sanctuaire" ? "rgba(218,242,255,0.26)" : "rgba(195,228,252,0.18)", sx, sy, T, T);
      fr(ctx, "rgba(30,62,98,0.08)", sx, sy + T - 1, T, 1); ctx.fillRect(sx + T - 1, sy, 1, T);
    } else fr(ctx, th === "glacier_caverne" ? "rgba(74,152,224,0.14)" : "rgba(148,194,232,0.18)", sx, sy, T, T);
    if (h % 9 === 0 && th !== "glacier_caverne") fr(ctx, "rgba(242,250,255,0.16)", sx + 6, sy + 8, 12, 6);
    if (round) ctx.restore();
    const nEdge = !nJoin && nC !== T_HAZARD, sEdge = !sJoin && sC !== T_HAZARD;
    const wEdge = !wJoin && wC !== T_HAZARD, eEdge = !eJoin && eC !== T_HAZARD;
    if (nEdge || sEdge || wEdge || eEdge) {
      ctx.fillStyle = "rgba(68,108,142,0.12)";
      if (nEdge) ctx.fillRect(sx + (wJoin ? 0 : 4), sy, T - (wJoin ? 0 : 4) - (eJoin ? 0 : 4), 1);
      if (sEdge) ctx.fillRect(sx + (wJoin ? 0 : 4), sy + T - 1, T - (wJoin ? 0 : 4) - (eJoin ? 0 : 4), 1);
      if (wEdge) ctx.fillRect(sx, sy + (nJoin ? 0 : 4), 1, T - (nJoin ? 0 : 4) - (sJoin ? 0 : 4));
      if (eEdge) ctx.fillRect(sx + T - 1, sy + (nJoin ? 0 : 4), 1, T - (nJoin ? 0 : 4) - (sJoin ? 0 : 4));
      ctx.fillStyle = "rgba(236,248,255,0.22)";
      if (nEdge) ctx.fillRect(sx + (wJoin ? 0 : 4), sy + 1, T - (wJoin ? 0 : 4) - (eJoin ? 0 : 4), 2);
      if (sEdge) ctx.fillRect(sx + (wJoin ? 0 : 4), sy + T - 3, T - (wJoin ? 0 : 4) - (eJoin ? 0 : 4), 2);
      if (wEdge) ctx.fillRect(sx + 1, sy + (nJoin ? 0 : 4), 2, T - (nJoin ? 0 : 4) - (sJoin ? 0 : 4));
      if (eEdge) ctx.fillRect(sx + T - 3, sy + (nJoin ? 0 : 4), 2, T - (nJoin ? 0 : 4) - (sJoin ? 0 : 4));
    }
  }

  /* 4. EAU GLACIALE, LAC GELÉ & ICEBERGS */
  function drawIceberg(ctx, sx, sy, r, c, t, it) {
    const bob = Math.round(Math.sin((t || 0) * 1.4 + r * 0.7 + c * 0.5) * 1.2);
    const kind = (it && it.kind) || "berg_md";
    const sc = kind === "berg_lg" ? 46 : kind === "berg_sm" ? 28 : 36;
    const h = tileHash(r, c, 913), key = kind === "berg_lg" ? F_BOULDER[h % 6] : F_SPIRE[h % 6];
    ctx.fillStyle = "rgba(215,244,255,0.34)";
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 22, sc * 0.44, sc * 0.20, 0, 0, Math.PI * 2); ctx.fill();
    drawShadow(ctx, sx + 16, sy + 20, sc * 0.36, sc * 0.16, 0.28);
    if (!sprClean(ctx, key, sx + 16 - sc / 2, sy + 20 - sc * 0.78 + bob, sc, sc)) {
      ctx.fillStyle = "#d9f1ff"; ctx.beginPath(); ctx.moveTo(sx + 16, sy + 4 + bob); ctx.lineTo(sx + 16 + sc * 0.38, sy + 22 + bob); ctx.lineTo(sx + 16 - sc * 0.38, sy + 22 + bob); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "rgba(232,248,255,0.38)";
    ctx.fillRect(Math.round(sx + 16 - sc * 0.3), sy + 23, Math.round(sc * 0.6), 2);
  }
  function drawInnerCornerCap(ctx, col, x, y, r, a0, a1) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a0, a1); ctx.closePath(); ctx.fill();
  }
  function strokeShoreEdges(ctx, sx, sy, inset, rad, n, s, w, e) {
    const x0 = sx + (w ? 0 : inset), y0 = sy + (n ? 0 : inset);
    const x1 = sx + T - (e ? 0 : inset), y1 = sy + T - (s ? 0 : inset);
    const rTL = (!n && !w) ? rad : 0, rTR = (!n && !e) ? rad : 0;
    const rBR = (!s && !e) ? rad : 0, rBL = (!s && !w) ? rad : 0;
    ctx.beginPath();
    if (!n) { ctx.moveTo(x0 + rTL, y0); ctx.lineTo(x1 - rTR, y0); }
    if (rTR) { ctx.moveTo(x1 - rTR, y0); ctx.quadraticCurveTo(x1, y0, x1, y0 + rTR); }
    if (!e) { ctx.moveTo(x1, y0 + rTR); ctx.lineTo(x1, y1 - rBR); }
    if (rBR) { ctx.moveTo(x1, y1 - rBR); ctx.quadraticCurveTo(x1, y1, x1 - rBR, y1); }
    if (!s) { ctx.moveTo(x1 - rBR, y1); ctx.lineTo(x0 + rBL, y1); }
    if (rBL) { ctx.moveTo(x0 + rBL, y1); ctx.quadraticCurveTo(x0, y1, x0, y1 - rBL); }
    if (!w) { ctx.moveTo(x0, y1 - rBL); ctx.lineTo(x0, y0 + rTL); }
    if (rTL) { ctx.moveTo(x0, y0 + rTL); ctx.quadraticCurveTo(x0, y0, x0 + rTL, y0); }
    ctx.stroke();
  }
  function drawGlacierWater(ctx, sx, sy, r, c, t, nb, th, s, isBridge) {
    const prof = getProf(th), f = getWaterF(t), pref = prof.water || "water";
    const tint = (th === "glacier_caverne" || th === "glacier_sanctuaire" || th === "glacier_citadelle");
    if (isBridge) {
      if (th === "glacier_foret") { if (!spr(ctx, "g6.lake_ice_c", sx, sy, T, T)) fr(ctx, "#5ea7d6", sx, sy, T, T); }
      else if (!spr(ctx, `g6.${pref}_c_${f}`, sx, sy, T, T)) fr(ctx, pref === "water2" ? "#265c8c" : "#3b82b8", sx, sy, T, T);
      if (tint) fr(ctx, "rgba(18,52,92,0.22)", sx, sy, T, T);
      return;
    }
    drawGlacierFloor(ctx, sx, sy, r, c, th, s);
    const nW = s ? isWater(s, r - 1, c) : Boolean(nb && (nb[0] === T_HAZARD || nb[0] === T_BRIDGE));
    const sW = s ? isWater(s, r + 1, c) : Boolean(nb && (nb[1] === T_HAZARD || nb[1] === T_BRIDGE));
    const wW = s ? isWater(s, r, c - 1) : Boolean(nb && (nb[2] === T_HAZARD || nb[2] === T_BRIDGE));
    const eW = s ? isWater(s, r, c + 1) : Boolean(nb && (nb[3] === T_HAZARD || nb[3] === T_BRIDGE));
    const nwW = s ? isWater(s, r - 1, c - 1) : nW && wW, neW = s ? isWater(s, r - 1, c + 1) : nW && eW;
    const swW = s ? isWater(s, r + 1, c - 1) : sW && wW, seW = s ? isWater(s, r + 1, c + 1) : sW && eW;
    const isShore = !nW || !sW || !wW || !eW;
    ctx.save();
    if (isShore) { traceRoundedCell(ctx, sx, sy, 3, 9, nW, sW, wW, eW); ctx.clip(); }
    if (th === "glacier_foret") {
      if (!spr(ctx, "g6.lake_ice_c", sx, sy, T, T)) fr(ctx, "#5ea7d6", sx, sy, T, T);
      const gl = osc(t, 1.8, r * 0.6 + c * 0.9);
      if (!isShore && gl > 0.68) {
        fr(ctx, `rgba(235,250,255,${((gl - 0.68) * 0.85).toFixed(2)})`, sx + 5, sy + 9, 14, 2);
        ctx.fillRect(sx + 10, sy + 14, 8, 2);
      }
      if (!isShore && tileHash(r, c, 377) % 11 === 0) {
        ctx.strokeStyle = "rgba(220,244,255,0.28)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sx + 5, sy + 6); ctx.lineTo(sx + 16, sy + 15); ctx.lineTo(sx + 25, sy + 12); ctx.stroke();
      }
    } else {
      if (!spr(ctx, `g6.${pref}_c_${f}`, sx, sy, T, T)) fr(ctx, pref === "water2" ? "#265c8c" : "#3b82b8", sx, sy, T, T);
      if (tint) fr(ctx, "rgba(18,52,92,0.22)", sx, sy, T, T);
      if (!isShore && (r * 3 + c * 5) % 6 === 0) {
        const p = osc(t, 2.4, r * 0.8 + c * 1.1), gx = sx + 6 + (tileHash(r, c, 17) % 10), gy = sy + 8 + (tileHash(r, c, 23) % 10);
        fr(ctx, `rgba(224,246,255,${(0.12 + 0.18 * p).toFixed(2)})`, gx, gy, 10, 2);
        fr(ctx, `rgba(255,255,255,${(0.10 + 0.15 * p).toFixed(2)})`, gx + 3, gy, 4, 1);
      }
    }
    if (!nW) { fr(ctx, "rgba(210,242,255,0.42)", sx, sy + 3, T, 2); fr(ctx, "rgba(20,56,92,0.20)", sx, sy + 5, T, 3); }
    if (!sW) fr(ctx, "rgba(210,242,255,0.34)", sx, sy + T - 5, T, 2);
    if (!wW) fr(ctx, "rgba(210,242,255,0.38)", sx + 3, sy, 2, T);
    if (!eW) fr(ctx, "rgba(210,242,255,0.30)", sx + T - 5, sy, 2, T);
    ctx.restore();
    if (isShore) {
      ctx.save(); ctx.strokeStyle = "rgba(232,248,255,0.62)"; ctx.lineWidth = 2;
      strokeShoreEdges(ctx, sx, sy, 3, 9, nW, sW, wW, eW); ctx.restore();
    }
    const drawConcave = (cx, cy, a0, a1) => {
      drawInnerCornerCap(ctx, "rgba(224,246,255,0.38)", cx, cy, 8, a0, a1);
      drawInnerCornerCap(ctx, prof.fc, cx, cy, 6.5, a0, a1);
    };
    if (nW && wW && !nwW) drawConcave(sx, sy, 0, Math.PI * 0.5);
    if (nW && eW && !neW) drawConcave(sx + T, sy, Math.PI * 0.5, Math.PI);
    if (sW && eW && !seW) drawConcave(sx + T, sy + T, Math.PI, Math.PI * 1.5);
    if (sW && wW && !swW) drawConcave(sx, sy + T, Math.PI * 1.5, Math.PI * 2);
  }

  /* 5. PONTS AUTO-ORIENTÉS (BOIS UNIFIÉ, MINE, PIERRE DE GIVRE) */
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
    const thinH = horiz && (rB - rT === 1);
    return { horiz, thinH, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, meta };
  }
  function drawTileBridge(ctx, sx, sy, r, c, opts) {
    const o = opts || {};
    const { horiz, thinH, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, mine, rope } = o;
    const pref = horiz ? (mine ? "g6.mbridge_h_" : "g6.bridge_") : (mine ? "g6.mbridge_v_" : "g6.stair_");
    const ry = horiz ? (nHaz ? "t" : sHaz ? "b" : "") : ((!sBr && !sHaz) ? "b" : "");
    const rx = horiz ? ((!wBr && !wHaz) ? "l" : (!eBr && !eHaz) ? "r" : "") : (wHaz ? "l" : eHaz ? "r" : "");
    const pos = (ry + rx) || "c";
    if (horiz && thinH && (nHaz || sHaz)) {
      if (!spr(ctx, pref + (rx || "c"), sx, sy, T, T)) fr(ctx, "#7a5638", sx, sy, T, T);
      const clipH = 7, clipY = nHaz ? sy : sy + T - clipH;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, clipY, T, clipH); ctx.clip();
      spr(ctx, pref + (nHaz ? "t" : "b") + rx, sx, sy, T, T);
      ctx.restore();
      if (nHaz) fr(ctx, "rgba(42,38,28,0.55)", sx, sy + clipH, T, 1);
      if (sHaz) fr(ctx, "rgba(42,38,28,0.45)", sx, sy + T - clipH - 1, T, 1);
    } else if (!spr(ctx, pref + pos, sx, sy, T, T)) fr(ctx, "#7a5638", sx, sy, T, T);
    if (!horiz && !nBr && !nHaz) {
      fr(ctx, mine ? "rgba(42,30,22,0.42)" : "rgba(232,248,255,0.52)", sx + (wHaz ? 4 : 0), sy, T - (wHaz ? 4 : 0) - (eHaz ? 4 : 0), 2);
    }
    if (mine) fr(ctx, "rgba(110,185,240,0.12)", sx, sy, T, T);
    else if (!horiz) fr(ctx, "rgba(190,226,248,0.10)", sx, sy, T, T);
    if (rope) {
      if (horiz) {
        if (nHaz) { fr(ctx, "#c79e6b", sx, sy + 1, T, 2); fr(ctx, "#ebd0a4", sx, sy + 1, T, 1); }
        if (sHaz) { fr(ctx, "#c79e6b", sx, sy + T - 3, T, 2); fr(ctx, "#ebd0a4", sx, sy + T - 3, T, 1); }
      } else {
        if (wHaz) { fr(ctx, "#c79e6b", sx + 1, sy, 2, T); fr(ctx, "#ebd0a4", sx + 1, sy, 1, T); }
        if (eHaz) { fr(ctx, "#c79e6b", sx + T - 3, sy, 2, T); fr(ctx, "#ebd0a4", sx + T - 3, sy, 1, T); }
      }
    }
    void r; void c;
  }
  function drawWoodDeck(ctx, sx, sy, r, c, horiz, thinH, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz) {
    drawTileBridge(ctx, sx, sy, r, c, { horiz, thinH, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, mine: false, rope: false });
  }
  function drawGlacierBridge(ctx, sx, sy, r, c, t, nb, th, s) {
    drawGlacierWater(ctx, sx, sy, r, c, t, nb, th, s, true);
    const { horiz, thinH, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, meta } = analyzeBridgeAxis(s, r, c);
    const style = (meta && meta.style) || getProf(th).bridge;
    const useMine = style === "wood" && th === "glacier_banquise";
    drawTileBridge(ctx, sx, sy, r, c, { horiz, thinH, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, mine: useMine, rope: false });
  }

  /* 6. FALAISES PROPRES (SOMMET UNI, PAROI EN BAS), GROTTE BLEUE, REMPARTS & CHALET */
  function drawCliffInnerCorner(ctx, corner, sx, sy, isIce) {
    const cy1 = "#56acd9", cy2 = isIce ? "#82dae8" : "#bdeff4";
    const isR = corner === "ne" || corner === "se", isB = corner === "se" || corner === "sw";
    const pts = isB
      ? [[0,0,cy1],[1,0,cy1],[2,0,cy2],[3,0,cy2],[0,1,cy2],[1,1,cy2],[2,1,cy2]]
      : [[0,0,"#2e343d"],[1,0,"#5c5959"],[0,1,"#5c5959"],[1,1,"#727575"],[2,0,"#727575"],[0,2,"#727575"],[2,1,cy1],[1,2,cy1],[3,0,cy1],[0,3,cy1],[2,2,cy2],[3,1,cy2],[1,3,cy2],[4,0,cy2],[0,4,cy2]];
    for (let i = 0; i < pts.length; i++) {
      const [dx, dy, col] = pts[i];
      fr(ctx, col, isR ? sx + T - 2 - dx * 2 : sx + dx * 2, isB ? sy + T - 2 - dy * 2 : sy + dy * 2, 2, 2);
    }
  }
  function drawGlacierCliffBase(ctx, sx, sy, r, c, s, opts) {
    const o = opts || {}, th = o.th || _activeTheme, isIce = Boolean(o.isIce), hC = o.hC || 2;
    const pal = o.pal || CLIFF_PAL[isIce ? (o.isRampart ? "rampart" : "icliff") : "scliff"];
    const g = s && s.grid, H = g ? g.length : 0, W = H ? g[0].length : 0;
    const nW = s ? isWall(s, r - 1, c) : true, sW = s ? isWall(s, r + 1, c) : true;
    const wW = s ? isWall(s, r, c - 1) : true, eW = s ? isWall(s, r, c + 1) : true;
    const s2W = s ? isWall(s, r + 2, c) : true;
    const nwW = !s || r <= 0 || c <= 0 ? true : isWall(s, r - 1, c - 1);
    const neW = !s || r <= 0 || c >= W - 1 ? true : isWall(s, r - 1, c + 1);
    const swW = !s || r + 1 >= H || c <= 0 ? true : isWall(s, r + 1, c - 1);
    const seW = !s || r + 1 >= H || c >= W - 1 ? true : isWall(s, r + 1, c + 1);
    const sw2W = !s || r + 2 >= H || c <= 0 ? true : isWall(s, r + 2, c - 1);
    const se2W = !s || r + 2 >= H || c >= W - 1 ? true : isWall(s, r + 2, c + 1);
    const pref = isIce ? (hC >= 4 ? "g6.icliff_h" : "g6.icliff") : (hC >= 4 ? "g6.scliff_h" : "g6.scliff");
    const drawHalf = (kL, kR) => {
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, 16, T); ctx.clip();
      if (!spr(ctx, kL, sx, sy, T, T)) fr(ctx, !sW ? pal.face : pal.top, sx, sy, 16, T);
      ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(sx + 16, sy, 16, T); ctx.clip();
      if (!spr(ctx, kR, sx, sy, T, T)) fr(ctx, !sW ? pal.face : pal.top, sx + 16, sy, 16, T);
      ctx.restore();
    };
    const drawTopStrip = h => {
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, h); ctx.clip();
      if (!wW && !eW) drawHalf(pref + "_tl", pref + "_tr");
      else if (!spr(ctx, pref + (!wW ? "_tl" : !eW ? "_tr" : "_t"), sx, sy, T, T)) fr(ctx, pal.top, sx, sy, T, h);
      ctx.restore();
    };
    if (!sW) {
      drawGlacierFloor(ctx, sx, sy, r, c, th, s);
      if (!wW && !eW) drawHalf(pref + "_fl", pref + "_fr");
      else if (!spr(ctx, pref + (!wW ? "_fl" : !eW ? "_fr" : "_f"), sx, sy, T, T)) fr(ctx, pal.face, sx, sy, T, T);
      if (!nW) drawTopStrip(10);
    } else if (!s2W) {
      if (!nW || !wW || !eW) drawGlacierFloor(ctx, sx, sy, r, c, th, s);
      else fr(ctx, pal.top, sx, sy, T, T);
      if (!wW && !eW) drawHalf(pref + "_bl", pref + "_br");
      else if (!spr(ctx, pref + (!wW ? "_bl" : !eW ? "_br" : "_b"), sx, sy, T, T)) fr(ctx, pal.top, sx, sy, T, T);
      if (!nW) drawTopStrip(14);
      if (nW && wW && !nwW) drawCliffInnerCorner(ctx, "nw", sx, sy, isIce);
      if (nW && eW && !neW) drawCliffInnerCorner(ctx, "ne", sx, sy, isIce);
    } else if (!nW) {
      drawGlacierFloor(ctx, sx, sy, r, c, th, s);
      if (!wW && !eW) drawHalf(pref + "_tl", pref + "_tr");
      else if (!spr(ctx, pref + (!wW ? "_tl" : !eW ? "_tr" : "_t"), sx, sy, T, T)) fr(ctx, pal.top, sx, sy, T, T);
    } else if (!wW || !eW) {
      drawGlacierFloor(ctx, sx, sy, r, c, th, s);
      if (!wW && !eW) drawHalf(pref + "_ml", pref + "_mr");
      else if (!spr(ctx, pref + (!wW ? "_ml" : "_mr"), sx, sy, T, T)) fr(ctx, pal.top, sx, sy, T, T);
    } else if (!seW || !swW) {
      if (!spr(ctx, pref + "_f", sx, sy, T, T)) fr(ctx, pal.face, sx, sy, T, T);
      if (!swW && !seW) drawHalf(pref + "_ml", pref + "_mr");
      else if (!spr(ctx, pref + (!seW ? "_mr" : "_ml"), sx, sy, T, T)) fr(ctx, pal.top, sx, sy, T, T);
    } else {
      fr(ctx, pal.top, sx, sy, T, T);
      if (!neW) drawCliffInnerCorner(ctx, "ne", sx, sy, isIce);
      if (!nwW) drawCliffInnerCorner(ctx, "nw", sx, sy, isIce);
      if (!se2W) drawCliffInnerCorner(ctx, "se", sx, sy, isIce);
      if (!sw2W) drawCliffInnerCorner(ctx, "sw", sx, sy, isIce);
      if (nwW && neW && se2W && sw2W && tileHash(r, c, 739) % 11 === 0) {
        fr(ctx, isIce ? "rgba(255,255,255,0.28)" : "rgba(189,239,244,0.38)", sx + 8 + (tileHash(r, c, 19) % 12), sy + 9 + (tileHash(r, c, 31) % 12), 4, 2);
      }
    }
    return { nW, sW, wW, eW, pal };
  }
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
      const ch = tileHash(r, c, 709);
      if (ch % 7 === 0) fr(ctx, "rgba(150,220,255,0.30)", sx + 8, sy + 10, 6, 3);
    } else if (!s2W) fr(ctx, pal.hi, sx, sy, T, 2);
    if (!nW) fr(ctx, pal.hi, sx, sy, T, 2);
    if (!wW) fr(ctx, "rgba(148,212,255,0.24)", sx, sy, 2, T);
    if (!eW) fr(ctx, "rgba(14,28,46,0.42)", sx + T - 2, sy, 2, T);
    return true;
  }
  function drawGlacierWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const gb = WE.GLACIER_BUILDINGS;
    if (s && isSolidDecor(s, r, c)) {
      if(gb&&gb.drawSolidProp)gb.drawSolidProp(ctx,sx,sy,r,c,t,th,s);
      const idx=getLmIndex(s),list=idx&&idx.byKey[c+","+r];
      if(list)for(let i=0;i<list.length;i++){const fn=DECAL_FN[list[i].type];if(fn)fn({ctx,sx,sy,r,c,t,it:list[i].item,idx,th,gb,s});}
      return true;
    }
    if (gb && gb.drawWallTile && gb.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) return true;
    if (s && isBorderExitOpening(s, r, c)) return true;
    if (isOceanBorderWall(s, r, c, th)) { drawGlacierWater(ctx, sx, sy, r, c, t, null, th, s, false); return true; }
    if (s) { nW = isWall(s, r - 1, c); sW = isWall(s, r + 1, c); wW = isWall(s, r, c - 1); eW = isWall(s, r, c + 1); }
    if (th === "glacier_chalet") return drawInteriorWall(ctx, sx, sy, r, c, nW, sW, wW, eW, s);
    if (th === "glacier_caverne") return drawCaveWall(ctx, sx, sy, r, c, nW, sW, wW, eW, s);
    const kind = getProf(th).wall || "scliff", isRampart = kind === "rampart", isIce = kind === "icliff" || isRampart;
    const ch = th === "glacier_village" && s && s.landmarks && s.landmarks.chaletBuilding;
    if (ch && c >= ch.x0 && c <= ch.x1 && r >= ch.y0 && r <= ch.y1) {
      drawGlacierFloor(ctx, sx, sy, r, c, th, s); fr(ctx, "rgba(68,48,36,0.18)", sx, sy, T, T); return true;
    }
    const cb = findBox(s && s.landmarks && s.landmarks.cliffHeights, r, c), hC = cb ? Math.max(1, Math.min(4, cb.h)) : 2;
    drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce, isRampart, hC, th, pal: CLIFF_PAL[kind] || CLIFF_PAL.scliff });
    if (isRampart && !sW) {
      fr(ctx, "rgba(22,54,92,0.22)", sx, sy, T, T);
      fr(ctx, "rgba(18,40,68,0.34)", sx, sy + 10, T, 1); ctx.fillRect(sx, sy + 21, T, 1);
      fr(ctx, "rgba(220,244,255,0.28)", sx, sy, T, 2);
    }
    const idx = getLmIndex(s), list = idx && idx.byKey[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) if (list[i].type === "crystals") drawCrystal(ctx, sx, sy, r, c, t, list[i].item, th);
    return true;
  }

  /* 7. DÉCORS B3 : ROCHERS, SAPINS, CRISTAUX, MOBILIER, POIS */
  function drawRock(ctx, sx, sy, r, c, it, th, kindOverride) {
    const h = tileHash(r, c, 613), k = kindOverride || (it && it.kind) || "";
    if (k === "pebble") {
      const p = (th === "glacier_caverne" ? F_CROCK : (h & 1) ? F_SPEB : F_PEB);
      sprClean(ctx, p[h % p.length], sx + 4, sy + 6, 24, 24); return;
    }
    if (k === "snowdrift") {
      if (!spr(ctx, F_DRIFT[h % 4], sx, sy + 2, T, T)) {
        ctx.fillStyle = "rgba(240,249,255,0.78)"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 20, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    if (k === "spike" || k === "ice_rock_b") {
      drawShadow(ctx, sx + 16, sy + 27, 12, 5, 0.28);
      if (!sprClean(ctx, F_SPIRE[h % 6], sx - 2, sy - 10, 36, 40)) {
        ctx.fillStyle = "#8cd0f2"; ctx.beginPath(); ctx.moveTo(sx + 16, sy - 4); ctx.lineTo(sx + 26, sy + 26); ctx.lineTo(sx + 6, sy + 26); ctx.closePath(); ctx.fill();
      }
      return;
    }
    if (k === "ice_rock_a" || k === "iceblock") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 5, 0.28);
      if (!sprClean(ctx, F_BOULDER[h % 6], sx - 2, sy - 4, 36, 36)) sprClean(ctx, F_IROCK[h % 6], sx + 2, sy + 2, 28, 28);
      return;
    }
    drawShadow(ctx, sx + 16, sy + 26, 11, 4.5, 0.26);
    const pool = th === "glacier_caverne" ? F_CROCK : (th === "glacier_banquise" || th === "glacier_crevasses") ? F_IROCK : F_SROCK;
    if (!sprClean(ctx, pool[h % pool.length], sx + 1, sy + 1, 30, 30)) {
      ctx.fillStyle = "#6c87a3"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  function drawTree(ctx, sx, sy, r, c, it, th, kindOverride, s) {
    const h = tileHash(r, c, 727), k = kindOverride || (it && it.kind) || "pine_snow";
    let nearWall = false;
    if (s && s.grid && k !== "flower" && k !== "bush") {
      const H = s.grid.length, W = s.grid[0].length, cell = s.grid[r] && s.grid[r][c];
      if (r <= 1 || c <= 1 || r >= H - 2 || c >= W - 2 || (cell === T_WALL && !isSolidDecor(s, r, c)) || cell === T_HAZARD) return;
      nearWall = isWall(s, r - 1, c) || isWall(s, r, c - 1) || isWall(s, r, c + 1);
    }
    if (k === "bush") {
      drawShadow(ctx, sx + 16, sy + 26, 10, 4, 0.22);
      if (!sprClean(ctx, F_BUSH[h % 4], sx + 2, sy + 2, 28, 28)) {
        ctx.fillStyle = "#3f6d6b"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 18, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e8f5ff"; ctx.beginPath(); ctx.ellipse(sx + 16, sy + 13, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
      }
      return;
    }
    if (k === "flower") {
      sprClean(ctx, F_FLOWER[h % 6], sx + 6, sy - 6, 20, 36); return;
    }
    if (k === "tree_ice" || (th === "glacier_crevasses" && h % 3 === 0)) {
      const isB = (h & 1) === 1;
      drawShadow(ctx, sx + 16, sy + 27, 13, 5, 0.26);
      if (isB) sprClean(ctx, "g6.tree_ice_b", sx - 2, sy - 2, 36, 30);
      else sprClean(ctx, "g6.tree_ice_a", sx - 3, sy - 14, 38, 44);
      return;
    }
    if (k === "tree_bare") {
      drawShadow(ctx, sx + 16, sy + 27, 11, 4.5, 0.22);
      sprClean(ctx, F_TREE_B[h % 2], sx - 2, sy - 8, 36, 36); return;
    }
    if (nearWall || k === "pine_sm") {
      drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.24);
      if (sprClean(ctx, F_PINE_S[h % 2], sx + 4, sy - 6, 24, 38)) return;
    }
    const mode = th === "glacier_foret" ? (h % 3 === 0 ? 2 : 1) : (h % 4 === 0 ? 2 : h % 5 === 0 ? 0 : 1);
    if (mode === 2) {
      drawShadow(ctx, sx + 16, sy + 29, 17, 6.5, 0.30);
      if (sprClean(ctx, F_PINE_L[h % 4], sx - 12, sy - 26, 56, 56)) return;
    }
    if (mode === 0) {
      drawShadow(ctx, sx + 16, sy + 28, 9, 4, 0.24);
      if (sprClean(ctx, F_PINE_S[h % 2], sx + 3, sy - 12, 26, 44)) return;
    }
    drawShadow(ctx, sx + 16, sy + 29, 14, 5.5, 0.28);
    if (!sprClean(ctx, F_PINE_R[h % 6], sx - 6, sy - 14, 44, 44)) {
      ctx.fillStyle = "#5c3f28"; ctx.fillRect(sx + 13, sy + 18, 6, 10);
      ctx.fillStyle = "#2c5b63"; ctx.beginPath(); ctx.moveTo(sx + 16, sy - 6); ctx.lineTo(sx + 29, sy + 22); ctx.lineTo(sx + 3, sy + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e6f4ff"; ctx.beginPath(); ctx.moveTo(sx + 16, sy - 6); ctx.lineTo(sx + 23, sy + 8); ctx.lineTo(sx + 9, sy + 8); ctx.closePath(); ctx.fill();
    }
  }
  function drawCrystal(ctx, sx, sy, r, c, t, it, th) {
    const h = tileHash(r, c, 829), f = Math.floor((t || 0) * 3.8 + (h & 7)) & 3;
    const f8 = Math.floor((t || 0) * 5.2 + (h & 7)) & 7;
    const col = (it && it.color) || (th === "glacier_sanctuaire" && h % 3 === 0 ? "gold" : th === "glacier_caverne" && h % 5 === 0 ? "slate" : "cyan");
    const glowRgb = col === "gold" ? "255,212,118" : col === "slate" ? "165,205,245" : "105,218,255";
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.26);
    drawGlow(ctx, sx + 16, sy + 16, 20, glowRgb, 0.14 + 0.08 * osc(t, 2.5, r * 0.7 + c * 0.5));
    let key;
    if (col === "gold") key = "g6.ore_gold_" + f;
    else if (col === "slate") key = (h & 1) ? "g6.ore_slate_" + f : "g6.ore_rock_" + f;
    else if (th === "glacier_sanctuaire" && (h % 2 === 0)) key = "g6.fcry_" + f8;
    else key = ["g6.cry_tall_", "g6.cry_talla_", "g6.cry_wide_", "g6.cry_widea_", "g6.ore_cyan_", "g6.ore_cw_"][h % 6] + f;
    if (!sprClean(ctx, key, sx + 4, sy - 14, 24, 44)) {
      ctx.fillStyle = col === "gold" ? "#fbbf24" : "#38bdf8";
      ctx.beginPath(); ctx.moveTo(sx + 16, sy - 2); ctx.lineTo(sx + 23, sy + 22); ctx.lineTo(sx + 16, sy + 27); ctx.lineTo(sx + 9, sy + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(sx + 14, sy + 3, 2, 16);
    }
  }
  function drawLantern(ctx, sx, sy, r, c, t, th) {
    const h = tileHash(r, c, 311), p = osc(t, 4.6, r * 1.1 + c * 0.7);
    const lp = (th === "glacier_citadelle" || th === "glacier_sanctuaire") ? F_LAMP_T : th === "glacier_caverne" ? F_LAMP_D : F_LAMP_S;
    const key = lp[h % lp.length];
    drawShadow(ctx, sx + 16, sy + 27, 7, 3, 0.28);
    if (!sprClean(ctx, key, sx + 5, sy - 12, 22, 42)) {
      fr(ctx, "#3d4f63", sx + 14, sy + 2, 4, 25); fr(ctx, "#fcd34d", sx + 12, sy - 2, 8, 7);
    }
    fr(ctx, "rgba(255,236,153,0.92)", sx + 13, sy - 5, 6, 4);
    fr(ctx, "rgba(255,255,230,0.90)", sx + 14, sy - 4, 4, 2);
    drawGlow(ctx, sx + 16, sy - 2, 22 + p * 4, "255,204,112", 0.26 + 0.08 * p);
  }
  function drawBrazier(ctx, sx, sy, r, c, t, th) {
    const f = Math.floor((t || 0) * 8 + (r * 3 + c * 5)) & 7, p = osc(t, 6.2, r * 0.9 + c * 1.3);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.32);
    const isCit = th === "glacier_citadelle" || th === "glacier_sanctuaire";
    const isSm = th === "glacier_sanctuaire" && ((r + c) & 1);
    const drawn = (isCit && sprClean(ctx, "g6.rc_braz_s" + f, sx + 4, sy - 2, 24, 34))
      || sprClean(ctx, isSm ? "g6.brazier_sm_" + f : "g6.brazier_" + f, sx + (isSm ? 5 : 4), sy + (isSm ? 6 : -14), isSm ? 22 : 24, isSm ? 22 : 42);
    if (!drawn) {
      fr(ctx, "#334155", sx + 10, sy + 14, 12, 12); fr(ctx, "#fb923c", sx + 12, sy + 6, 8, 10); fr(ctx, "#fef08a", sx + 14, sy + 8, 4, 6);
    }
    drawGlow(ctx, sx + 16, sy + 8, 26, "255,168,68", 0.22 + 0.10 * p);
  }
  function drawSign(ctx, sx, sy, r, c, th) {
    const h = tileHash(r, c, 443), pool = th === "glacier_caverne" ? F_SIGN : F_SIGN_S;
    drawShadow(ctx, sx + 16, sy + 27, 8, 3.2, 0.26);
    if (!sprClean(ctx, pool[h % pool.length], sx + 3, sy + 1, 26, 26)) {
      fr(ctx, "#5b3b24", sx + 14, sy + 12, 4, 15); fr(ctx, "#8c613d", sx + 7, sy + 4, 18, 11); fr(ctx, "#eaf5ff", sx + 7, sy + 4, 18, 2);
    }
  }
  function drawFence(ctx, sx, sy, r, c, idx, th) {
    const fs = idx.fenceSet, w = Boolean(fs[(c - 1) + "," + r]), e = Boolean(fs[(c + 1) + "," + r]);
    const n = Boolean(fs[c + "," + (r - 1)]), s = Boolean(fs[c + "," + (r + 1)]);
    const pref = th === "glacier_corniche" ? "g6.sfence" : "g6.swfence";
    let key;
    if (!w && e && !n && s) key = pref + "_tl";
    else if (w && !e && !n && s) key = pref + "_tr";
    else if (!w && e && n && !s) key = pref + "_bl";
    else if (w && !e && n && !s) key = pref + "_br";
    else if (n || s) key = pref + "_v";
    else key = pref + "_h";
    if (!sprClean(ctx, key, sx, sy, T, T)) {
      fr(ctx, "#593b24", sx + 2, sy + 10, 4, 18); fr(ctx, "#593b24", sx + 26, sy + 10, 4, 18);
      if (n || s) { fr(ctx, "#7d5637", sx + 14, sy, 4, T); fr(ctx, "#dceeff", sx + 14, sy, 4, 3); }
      else { fr(ctx, "#7d5637", sx, sy + 12, T, 4); fr(ctx, "#7d5637", sx, sy + 20, T, 4); fr(ctx, "#e6f4ff", sx, sy + 10, T, 3); }
    }
  }
  const el = (ctx, col, x, y, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const tri = (ctx, col, x1, y1, x2, y2, x3, y3) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); };
  function drawPillar(ctx, sx, sy, r, c, th, t) {
    if (th === "glacier_caverne") {
      const p = osc(t || 0, 2.6, r * 0.7 + c * 0.9);
      drawShadow(ctx, sx + 16, sy + 27, 10, 4, 0.34);
      if (sprClean(ctx, "g6.pil_orb_b", sx + 4, sy - 10, 24, 38)) {
        drawGlow(ctx, sx + 16, sy - 3, 18 + p * 4, "80,195,255", 0.22 + 0.08 * p); return;
      }
    } else {
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.34);
      if (sprClean(ctx, "g6.pil_stone_t", sx + 3, sy - 20, 26, 50)) {
        drawGlow(ctx, sx + 16, sy + 14, 18, "120,210,255", 0.10); return;
      }
    }
    fr(ctx, "#5c7088", sx + 8, sy - 12, 16, 38); fr(ctx, "#9db2c8", sx + 10, sy - 12, 12, 36);
    fr(ctx, "#dce9f5", sx + 6, sy - 14, 20, 5); fr(ctx, "#7187a1", sx + 6, sy + 22, 20, 6);
  }
  function drawBanner(ctx, sx, sy, r, c, t) {
    const sw = Math.sin((t || 0) * 2.5 + c * 0.9 + r * 0.4) * 2.2;
    drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.26);
    fr(ctx, "#33475c", sx + 14, sy - 16, 4, 44); fr(ctx, "#e2f2ff", sx + 8, sy - 14, 16, 3);
    if (sprClean(ctx, "g6.rc_ban_b1", Math.round(sx + 6 + sw * 0.45), sy - 12, 20, 26)) return;
    ctx.fillStyle = "#2563a8";
    ctx.beginPath(); ctx.moveTo(sx + 10, sy - 11); ctx.lineTo(sx + 22, sy - 11);
    ctx.lineTo(sx + 22 + sw, sy + 12); ctx.lineTo(sx + 16 + sw * 0.7, sy + 6); ctx.lineTo(sx + 10 + sw, sy + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#bae6fd"; ctx.lineWidth = 1.5; ctx.stroke();
    fr(ctx, "#f0f9ff", Math.round(sx + 15 + sw * 0.3), sy - 5, 2, 7); ctx.fillRect(Math.round(sx + 12 + sw * 0.3), sy - 2, 8, 2);
  }
  function drawDockTile(ctx, sx, sy, r, c, dock) {
    const rx = c === dock.x0 ? "l" : c === dock.x1 ? "r" : "";
    const ry = r === dock.y1 ? "b" : "";
    const pos = (ry + rx) || "c";
    if (!spr(ctx, "g6.mbridge_v_" + pos, sx, sy, T, T)) fr(ctx, "#7a5638", sx, sy, T, T);
    fr(ctx, "rgba(190,226,248,0.16)", sx, sy, T, T);
    if (r === dock.y0) fr(ctx, "rgba(232,248,255,0.48)", sx + 2, sy, T - 4, 2);
  }
  function drawProp(ctx, sx, sy, r, c, t, it, th) {
    const h = tileHash(r, c, 557), k = (it && it.kind) || "", dry = th === "glacier_caverne" || th === "glacier_chalet";
    if (k === "tent_snow") { drawShadow(ctx, sx + 16, sy + 27, 16, 5.5, 0.28); return sprClean(ctx, "g6.stall_a", sx - 2, sy - 16, 36, 48); }
    if (k === "banner_ice") return drawBanner(ctx, sx, sy, r, c, t);
    if (k === "crystal_cluster") return drawCrystal(ctx, sx, sy, r, c, t, it, th);
    if (k === "ice_rock_a" || k === "ice_rock_b") return drawRock(ctx, sx, sy, r, c, it, th, k);
    if (k === "rope_post") {
      drawShadow(ctx, sx + 16, sy + 27, 6, 3, 0.25);
      if (!sprClean(ctx, (c & 1) ? "g6.hpost_l" : "g6.hpost_r", sx + 2, sy - 2, 28, 30)) { fr(ctx, "#5c3a22", sx + 13, sy + 8, 6, 18); fr(ctx, "#e8f4ff", sx + 13, sy + 7, 6, 2); }
      return;
    }
    if (k === "firewood" || k === "logs") { drawShadow(ctx, sx + 16, sy + 27, 11, 4, 0.24); return sprClean(ctx, dry ? "g6.logs_stack_a" : "g6.logs_stack_b", sx + 2, sy + 2, 28, 28); }
    if (k === "barrel_ice" || k === "barrel") { drawShadow(ctx, sx + 16, sy + 27, 8, 3.5, 0.26); return sprClean(ctx, (dry ? F_BAR_D : F_BAR_S)[h & 1], sx + 5, sy + 5, 22, 22); }
    if (k === "crate_snow" || k === "crate") { drawShadow(ctx, sx + 16, sy + 27, 11, 4, 0.26); return sprClean(ctx, (dry ? F_CRT_D : F_CRT_S)[h & 1], sx, sy + 6, 32, 24); }
    if (k === "stall") { drawShadow(ctx, sx + 16, sy + 27, 15, 5, 0.28); return sprClean(ctx, F_STALL[h % 2], sx - 2, sy - 16, 36, 48); }
    if (k === "well") { drawShadow(ctx, sx + 16, sy + 27, 13, 5, 0.28); return sprClean(ctx, "g6.well_ice", sx, sy - 4, 32, 32); }
    if (k === "stump") { drawShadow(ctx, sx + 16, sy + 24, 13, 4.5, 0.24); return sprClean(ctx, "g6.stump_snow", sx - 2, sy + 8, 36, 18); }
    if (k === "pot") return sprClean(ctx, "g6.pot_snow", sx + 6, sy + 6, 20, 20);
  }
  function drawInteriorPropFallback(ctx, sx, sy, t, it) {
    const k = it && it.kind;
    if (k === "fireplace_lit") {
      const p = osc(t, 7.2, 0.2);
      fr(ctx, "#4a3c36", sx - 2, sy - 6, 98, 48); fr(ctx, "#211815", sx + 20, sy + 12, 54, 28);
      fr(ctx, "#f97316", sx + 30, sy + 20 - p * 4, 34, 18 + p * 4); fr(ctx, "#fde047", sx + 38, sy + 25 - p * 3, 18, 12 + p * 3);
      drawGlow(ctx, sx + 47, sy + 28, 56, "255,176,82", 0.24 + 0.08 * p);
    } else if (k === "bed_wood") sprClean(ctx, "g6.int_bed_a", sx, sy - 4, 36, 36);
    else if (k === "bookshelf" || k === "shelf_food") sprClean(ctx, k === "bookshelf" ? "g6.int_shelf_a" : "g6.int_shelf_b", sx, sy - 8, 32, 32);
    else if (k === "crate_snow") sprClean(ctx, "g6.crate_stack_a", sx, sy + 6, 32, 24);
    else if (k === "barrel_ice") sprClean(ctx, "g6.barrel_a", sx + 5, sy + 5, 22, 22);
    else if (k === "chair") sprClean(ctx, "g6.int_stool", sx + 7, sy + 8, 18, 18);
    else if (k === "long_table" || k === "map_table") {
      const w = (it.w || 2) * T, h = (it.h || 1) * T;
      fr(ctx, "#4d311f", sx + 2, sy + 4, w - 4, h - 6); fr(ctx, "#8c5c38", sx + 4, sy + 4, w - 8, h - 12);
      if (k === "map_table") fr(ctx, "#d9e8f5", sx + 12, sy + 10, w - 24, h - 22);
    }
  }
  function drawAuroraViewpoint(ctx, sx, sy, t) {
    const p = osc(t, 2.1, 0.5);
    ctx.strokeStyle = `rgba(110,231,183,${(0.32 + 0.24 * p).toFixed(2)})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 16, 12, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + 16, sy + 6); ctx.lineTo(sx + 16, sy + 26); ctx.moveTo(sx + 6, sy + 16); ctx.lineTo(sx + 26, sy + 16); ctx.stroke();
    drawGlow(ctx, sx + 16, sy + 16, 24, "82,226,214", 0.14 + 0.08 * p);
  }
  function drawScatter(ctx, sx, sy, r, c, th, s, idx) {
    if (th === "glacier_chalet" || th === "glacier_sanctuaire") return;
    const ch = th === "glacier_village" && s && s.landmarks && s.landmarks.chaletBuilding;
    if (ch && (inBox(ch, c, r, 1) || (c >= ch.parvisX0 && c <= ch.parvisX1 && r >= ch.parvisY0 && r <= ch.parvisY1))) return;
    const h = tileHash(r, c, 991);
    if (th === "glacier_caverne") {
      const mh = s && s.landmarks && s.landmarks.crystalHeart;
      if (mh && c >= mh.x0 - 2 && c <= mh.x1 + 2 && r >= mh.y0 - 2 && r <= mh.y1 + 2) return;
      if (h % 29 === 0) sprClean(ctx, F_CROCK[h % 4], sx + 4, sy + 6, 22, 22);
      return;
    }
    if (h % 37 === 0) sprClean(ctx, (h & 1) ? F_SPEB[h % 6] : F_PEB[h % 6], sx + 6, sy + 8, 20, 20);
    else if (h % 53 === 0 && th !== "glacier_citadelle") sprClean(ctx, F_FLOWER[h % 6], sx + 8, sy - 2, 16, 28);
    else if (h % 97 === 0 && (th === "glacier_banquise" || th === "glacier_sanctuaire")) sprClean(ctx, "g6.ice_circle", sx + 6, sy + 6, 20, 20);
    void idx;
  }

  /* 8. PASSAGE, CONGÈRES VIVANTES, FONTAINE & AUTEL */
  function drawPassageMarker(ctx, sx, sy, r, c, t, s, extra) {
    const p = osc(t, 3.2, r * 0.7 + c * 0.9), psg = extra && extra.psgInfo, kind = (psg && psg.kind) || (extra && extra.pKind) || "";
    const arrow = Boolean(psg && psg.id && (psg.id.endsWith("_1") || !/_\d+$/.test(psg.id)));
    const col = kind === "boss_gate" ? "165,243,252" : (kind === "cave_entry" || kind === "cave_exit") ? "147,197,253" : (kind === "door_in" || kind === "door_exit") ? "253,224,71" : "125,211,252";
    const gr = ctx.createRadialGradient(sx + 16, sy + 16, 2, sx + 16, sy + 16, 15);
    gr.addColorStop(0, `rgba(${col},${(arrow ? 0.22 + 0.08 * p : 0.07).toFixed(2)})`);
    gr.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx + 16, sy + 16, 15, 0, Math.PI * 2); ctx.fill();
    if (arrow) {
      const sz = (s && s.mapSize) || 38, oy = Math.sin((t || 0) * 4) * 1.5;
      const dir = r <= 2 ? "N" : r >= sz - 3 ? "S" : c <= 2 ? "W" : c >= sz - 3 ? "E" : (kind === "door_in" ? "N" : "S");
      const path = () => {
        ctx.beginPath();
        if (dir === "N") { ctx.moveTo(sx + 10, sy + 19 + oy); ctx.lineTo(sx + 16, sy + 12 + oy); ctx.lineTo(sx + 22, sy + 19 + oy); }
        else if (dir === "W") { ctx.moveTo(sx + 19 + oy, sy + 10); ctx.lineTo(sx + 12 + oy, sy + 16); ctx.lineTo(sx + 19 + oy, sy + 22); }
        else if (dir === "E") { ctx.moveTo(sx + 13 - oy, sy + 10); ctx.lineTo(sx + 20 - oy, sy + 16); ctx.lineTo(sx + 13 - oy, sy + 22); }
        else { ctx.moveTo(sx + 10, sy + 13 - oy); ctx.lineTo(sx + 16, sy + 20 - oy); ctx.lineTo(sx + 22, sy + 13 - oy); }
      };
      ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(14,38,68,0.65)"; ctx.lineWidth = 4.2; path(); ctx.stroke();
      ctx.strokeStyle = `rgba(240,250,255,${(0.84 + 0.14 * p).toFixed(2)})`; ctx.lineWidth = 2.2; path(); ctx.stroke();
      ctx.restore();
    }
    return true;
  }
  function drawSnowDriftBase(ctx, sx, sy, r, c, th) {
    if (th === "glacier_caverne") return el(ctx, "rgba(120,198,255,0.22)", sx + 16, sy + 17, 14, 11);
    el(ctx, "rgba(220,240,253,0.48)", sx + 16, sy + 20, 14, 9);
    el(ctx, "rgba(246,251,255,0.72)", sx + 16, sy + 17, 12, 7.5);
    el(ctx, "rgba(175,214,244,0.34)", sx + 16, sy + 22, 12, 5);
    void r; void c;
  }
  function drawGrassTufts(ctx, sx, sy, r, c, t, th, extra) {
    const pDx = (extra && extra.pDx) || 0, pDy = (extra && extra.pDy) || 0, mov = Boolean(extra && extra.mov);
    const dist = Math.hypot(pDx, pDy), push = dist < 1.15 ? (1 - dist / 1.15) * (mov ? 5.5 : 2.5) : 0;
    const h = tileHash(r, c, 647), wind = Math.sin((t || 0) * 2.1 + c * 0.8 + r * 0.5) * 1.8;
    const colA = th === "glacier_caverne" ? "#56b5e8" : "#6ca8c7", colB = th === "glacier_caverne" ? "#a8e6ff" : "#eaf6ff";
    if (dist < 0.85) el(ctx, "rgba(116,158,196,0.26)", sx + 14 + pDx * 6, sy + 22 + pDy * 4, 3.5, 2);
    for (let i = 0; i < 4; i++) {
      const bx = sx + 5 + i * 7 + (h % 3) - 1, by = sy + 22 + ((i + h) & 1) * 3;
      ctx.strokeStyle = (i & 1) ? colA : colB; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + wind + (bx >= sx + 16 + pDx * 16 ? 1 : -1) * push, by - 9 - (i % 2) * 3); ctx.stroke();
    }
    if (osc(t, 3.1, h * 0.1) > 0.72) fr(ctx, "rgba(255,255,255,0.85)", sx + 8 + (h % 16), sy + 9 + ((h >>> 3) % 10), 2, 2);
    return true;
  }
  function drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
    const dist = Math.hypot(pDx || 0, pDy || 0), part = dist < 0.9 ? (1 - dist / 0.9) * (pMoving ? 7 : 3.5) : 0;
    const h = tileHash(r, c, 653), wind = Math.sin((t || 0) * 2.4 + c * 0.9) * 1.4;
    if (pMoving) {
      const px = sx + 16 + Math.max(-10, Math.min(10, (pDx || 0) * 12)), py = sy + 24 + Math.max(-6, Math.min(5, (pDy || 0) * 8)), pf = (t * 6) % 1;
      el(ctx, "rgba(110,152,190,0.28)", px - Math.sign(pDx || 0) * 3, py, 3, 1.8);
      fr(ctx, "rgba(244,250,255,0.75)", Math.round(px - 6 - pf * 3), Math.round(py - 2 - pf * 5), 2, 2);
      ctx.fillRect(Math.round(px + 5 + pf * 3), Math.round(py - 1 - pf * 4), 2, 2);
    }
    for (let i = 0; i < 3; i++) {
      const bx = sx + 7 + i * 9;
      ctx.strokeStyle = i === 1 ? "rgba(240,250,255,0.82)" : "rgba(162,212,242,0.78)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, sy + 27); ctx.lineTo(bx + wind + (bx < sx + 16 ? -1 : 1) * part, sy + 19 - (h & 1) * 2); ctx.stroke();
    }
    return true;
  }
  function drawFrozenFountain(ctx, sx, sy, t, extra) {
    const used = Boolean(extra && extra.used);
    drawShadow(ctx, sx + 16, sy + 24, 21, 8.5, 0.30);
    if (!sprClean(ctx, "g6.fountain_sm_st", sx - 12, sy - 16, 56, 56) && !sprClean(ctx, "g6.fountain_sm", sx - 12, sy - 16, 56, 56)) {
      ctx.strokeStyle = "rgba(218,242,255,0.45)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 19, 18, 12, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (!used) {
      drawGlow(ctx, sx + 16, sy + 6, 30, "125,224,255", 0.22 + 0.08 * osc(t, 2.4, 0));
      for (let i = 0; i < 3; i++) {
        const ph = ((t || 0) * 0.9 + i * 0.33) % 1;
        const fx = sx + 12 + i * 4 + Math.sin(ph * 5 + i) * 2.5, fy = sy - 2 - ph * 14;
        fr(ctx, `rgba(224,247,255,${((1 - ph) * 0.85).toFixed(2)})`, Math.round(fx), Math.round(fy), 2, 2);
      }
    } else fr(ctx, "rgba(186,230,253,0.10)", sx - 4, sy - 4, 40, 34);
    return true;
  }
  function drawBossAltar(ctx, sx, sy, t, extra) {
    const alive = !extra || extra.bossAlive !== false, p = osc(t, 2.8, 0.5);
    el(ctx, "rgba(120,210,255,0.20)", sx + 16, sy + 17, 18, 13);
    ctx.strokeStyle = alive ? `rgba(186,238,255,${(0.55 + 0.30 * p).toFixed(2)})` : "rgba(148,184,214,0.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 14, 10, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 7, 5, 0, 0, Math.PI * 2); ctx.stroke();
    if (alive) { sprClean(ctx, "g6.fcry_" + (Math.floor((t || 0) * 6) & 7), sx + 4, sy - 16, 24, 42); drawGlow(ctx, sx + 16, sy + 12, 34, "125,220,255", 0.22 + 0.10 * p); }
    return true;
  }

  function drawGlacierCamp(ctx, sx, sy, r, c, t, th) {
    const f = Math.floor((t || 0) * 8 + (r * 3 + c * 5)) & 7, p = osc(t, 6.0, r * 0.7 + c * 1.1);
    drawShadow(ctx, sx + 16, sy + 26, 11, 4.2, 0.30);
    if (th === "glacier_citadelle") {
      if (!sprClean(ctx, "g6.rc_braz_s" + f, sx + 4, sy - 3, 24, 34)) sprClean(ctx, "g6.brazier_" + f, sx + 5, sy - 8, 22, 36);
    } else {
      sprClean(ctx, "g6.logs_a", sx + 3, sy + 18, 26, 11);
      sprClean(ctx, "g6.brazier_" + f, sx + 5, sy - 8, 22, 36);
    }
    drawGlow(ctx, sx + 16, sy + 8, 34 + p * 6, "255,176,78", 0.24 + 0.08 * p);
    return true;
  }

  /* 9. RENDU DES DÉCALS & OBJETS SUR CHAQUE TUILE */
  const DECAL_FN = {
    fences: (a) => drawFence(a.ctx, a.sx, a.sy, a.r, a.c, a.idx, a.th),
    guardrails: (a) => drawFence(a.ctx, a.sx, a.sy, a.r, a.c, a.idx, a.th),
    trees: (a) => drawTree(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th, null, a.s),
    pines: (a) => drawTree(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th, null, a.s),
    bushes: (a) => drawTree(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th, "bush", a.s),
    snowFlowers: (a) => drawTree(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th, "flower", a.s),
    boulders: (a) => drawRock(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th),
    rocks: (a) => drawRock(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th),
    iceBlocks: (a) => drawRock(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th, "iceblock"),
    spikes: (a) => drawRock(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th, "spike"),
    pebbles: (a) => drawRock(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th, "pebble"),
    snowdrifts: (a) => drawRock(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th, "snowdrift"),
    crystals: (a) => drawCrystal(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it, a.th),
    minerals: (a) => drawCrystal(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it, a.th),
    lanterns: (a) => drawLantern(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.th),
    braziers: (a) => drawBrazier(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.th),
    signs: (a) => drawSign(a.ctx, a.sx, a.sy, a.r, a.c, a.th),
    pillars: (a) => drawPillar(a.ctx, a.sx, a.sy, a.r, a.c, a.th, a.t),
    auroraViewpoints: (a) => drawAuroraViewpoint(a.ctx, a.sx, a.sy, a.t),
    logs: (a) => drawProp(a.ctx, a.sx, a.sy, a.r, a.c, a.t, { kind: "logs" }, a.th),
    crates: (a) => drawProp(a.ctx, a.sx, a.sy, a.r, a.c, a.t, { kind: "crate_snow" }, a.th),
    barrels: (a) => drawProp(a.ctx, a.sx, a.sy, a.r, a.c, a.t, { kind: "barrel_ice" }, a.th),
    stalls: (a) => drawProp(a.ctx, a.sx, a.sy, a.r, a.c, a.t, { kind: "stall" }, a.th),
    banners: (a) => drawBanner(a.ctx, a.sx, a.sy, a.r, a.c, a.t),
    well: (a) => drawProp(a.ctx, a.sx, a.sy, a.r, a.c, a.t, { kind: "well" }, a.th),
    props: (a) => drawProp(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it, a.th),
    interiorProps: (a) => { if (!a.gb) drawInteriorPropFallback(a.ctx, a.sx, a.sy, a.t, a.it); }
  };
  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, idx = getLmIndex(s), gb = WE.GLACIER_BUILDINGS;
    const list = idx && idx.byKey[c + "," + r];
    if (list) {
      for (let i = 0; i < list.length; i++) {
        const fn = DECAL_FN[list[i].type];
        if (fn) fn({ ctx, sx, sy, r, c, t, it: list[i].item, idx, th, gb, s });
      }
    } else if (tile === T_FLOOR && (!idx || !idx.keepOut[c + "," + r])) drawScatter(ctx, sx, sy, r, c, th, s, idx);
    if (gb && gb.drawGroundDecal) gb.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
  }
  function drawHazardDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, idx = getLmIndex(s), list = idx && idx.byKey[c + "," + r];
    if (!list) return;
    for (let i = 0; i < list.length; i++) {
      const ty = list[i].type;
      if (tile === T_BRIDGE) { if (ty === "lanterns") drawLantern(ctx, sx, sy, r, c, t, th); }
      else if (ty === "icebergs") drawIceberg(ctx, sx, sy, r, c, t, list[i].item);
      else if (ty === "crystals" || ty === "minerals") drawCrystal(ctx, sx, sy, r, c, t, list[i].item, th);
    }
  }

  /* 10. ATMOSPHÈRE : NEIGE, AURORES BORÉALES (Z6/Z9), ÉTINCELLES (Z4/Z9), HALOS */
  function drawAurora(ctx, w, h, t, isPeak) {
    ctx.save();
    const topH = Math.round(h * (isPeak ? 0.56 : 0.48));
    const bands = isPeak
      ? [{ rgb:"45,212,191", a:0.20, y:0.16, amp:18, spd:0.55, ph:0 }, { rgb:"96,165,250", a:0.16, y:0.26, amp:22, spd:0.42, ph:2.1 }, { rgb:"167,139,250", a:0.13, y:0.10, amp:14, spd:0.68, ph:4.2 }]
      : [{ rgb:"52,211,153", a:0.18, y:0.14, amp:16, spd:0.50, ph:0.4 }, { rgb:"34,211,238", a:0.15, y:0.24, amp:20, spd:0.38, ph:1.9 }];
    for (let b = 0; b < bands.length; b++) {
      const bd = bands[b], step = 16;
      for (let x = 0; x < w; x += step) {
        const wave = Math.sin(x * 0.011 + t * bd.spd + bd.ph) + 0.5 * Math.cos(x * 0.023 - t * bd.spd * 0.7);
        const shimmer = 0.65 + 0.35 * Math.sin(x * 0.04 + t * 1.6 + bd.ph);
        const cy = h * bd.y + wave * bd.amp, bh = 54 + 26 * shimmer;
        const g = ctx.createLinearGradient(0, cy - bh * 0.4, 0, cy + bh);
        g.addColorStop(0, `rgba(${bd.rgb},0)`);
        g.addColorStop(0.35, `rgba(${bd.rgb},${(bd.a * shimmer).toFixed(3)})`);
        g.addColorStop(1, `rgba(${bd.rgb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x, Math.max(0, Math.round(cy - bh * 0.4)), step + 1, Math.min(topH, Math.round(bh * 1.4)));
      }
    }
    ctx.restore();
  }
  function drawSnowfall(ctx, w, h, camX, camY, t, density, wind) {
    const count = Math.round(28 + density * 68);
    ctx.save();
    for (let i = 0; i < count; i++) {
      const seed = (i * 2654435761) >>> 0, layer = i % 3;
      const spdY = 18 + layer * 14 + ((seed >>> 8) % 14);
      const sway = Math.sin(t * (1.1 + layer * 0.4) + (seed & 63)) * (8 + layer * 5);
      const px = ((seed % w) + t * (wind + layer * 5) + sway - camX * (0.25 + layer * 0.25)) % w;
      const py = (((seed >>> 12) % h) + t * spdY - camY * (0.2 + layer * 0.2)) % h;
      const x = px < 0 ? px + w : px, y = py < 0 ? py + h : py;
      const sz = layer === 2 ? 3 : layer === 1 ? 2 : 1.5;
      ctx.fillStyle = `rgba(244,250,255,${(0.34 + layer * 0.22).toFixed(2)})`;
      if (layer === 2) { ctx.beginPath(); ctx.arc(x, y, sz * 0.55, 0, Math.PI * 2); ctx.fill(); }
      else ctx.fillRect(Math.round(x), Math.round(y), sz, sz);
    }
    ctx.restore();
  }
  function drawFrostSparkles(ctx, w, h, camX, camY, t, isCave) {
    const n = isCave ? 26 : 18;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const seed = (i * 1597334677) >>> 0, tw = osc(t, 1.8 + (i % 5) * 0.4, seed & 63);
      if (tw < 0.35) continue;
      const x = (((seed % w) - camX * 0.35 + t * 4 * ((i & 1) ? 1 : -1)) % w + w) % w;
      const y = ((((seed >>> 10) % h) - camY * 0.35 - t * 6) % h + h) % h;
      const a = (tw - 0.35) * 1.15;
      ctx.fillStyle = isCave ? `rgba(148,232,255,${a.toFixed(2)})` : `rgba(232,250,255,${a.toFixed(2)})`;
      ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); ctx.fillRect(Math.round(x), Math.round(y) - 1, 1, 3);
    }
    ctx.restore();
  }
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const camX = rc.camX || 0, camY = rc.camY || 0, t = rc.t || 0, prof = getProf(th);
    ctx.save();
    fr(ctx, prof.tint, 0, 0, w, h);
    if (prof.aurora) drawAurora(ctx, w, h, t, th === "glacier_sanctuaire");
    const idx = getLmIndex(rc.session);
    if (idx && idx.lights.length) {
      for (let i = 0; i < idx.lights.length; i++) {
        const l = idx.lights[i], lx = l.x * T + 16 - camX, ly = l.y * T + 10 - camY;
        if (lx < -72 || lx > w + 72 || ly < -72 || ly > h + 72) continue;
        const p = osc(t, l.kind === "fire" ? 5.8 : 2.8, l.x * 0.9 + l.y * 0.7);
        if (l.kind === "fire") drawGlow(ctx, lx, ly, 52 + p * 8, "255,172,72", 0.22 + 0.08 * p);
        else if (l.kind === "lamp" || l.kind === "camp") drawGlow(ctx, lx, ly, 42 + p * 5, "255,204,112", 0.17 + 0.06 * p);
        else if (l.kind === "gold") drawGlow(ctx, lx, ly, 34 + p * 5, "255,216,118", 0.15 + 0.06 * p);
        else if (l.kind === "aurora") drawGlow(ctx, lx, ly, 44 + p * 6, "72,226,206", 0.14 + 0.07 * p);
        else if (l.kind === "altar") drawGlow(ctx, lx, ly, 68 + p * 10, "120,220,255", 0.22 + 0.08 * p);
        else drawGlow(ctx, lx, ly, 32 + p * 4, "105,218,255", 0.13 + 0.05 * p);
      }
    }
    if (prof.sparkle) drawFrostSparkles(ctx, w, h, camX, camY, t, th === "glacier_caverne");
    if (prof.snow > 0) drawSnowfall(ctx, w, h, camX, camY, t, prof.snow, prof.wind);
    const gb = WE.GLACIER_BUILDINGS;
    if (gb && gb.drawAtmosphere) gb.drawAtmosphere(rc, th);
    ctx.restore();
  }

  /* 11. ENREGISTREMENT DES 10 ZONES + PROXY glacier */
  function createGlacierRenderer(id) {
    return {
      id, skipWallCastShadow: true, ensureLoaded,
      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        const s = rc && rc.session, th = resolveTheme(id, s), t = (rc && rc.t) || 0, gb = WE.GLACIER_BUILDINGS;
        setContext(th, s);
        const eff=(tile===T_WALL&&isSolidDecor(s,r,c))?getSolidDecorFloor(s,r,c):tile;
        const lm=s&&s.landmarks,dk=lm&&lm.dock&&inBox(lm.dock,c,r,0)?lm.dock:null;
        if (gb && gb.drawGroundTile && gb.drawGroundTile(ctx, sx, sy, r, c, eff, nb, rc, th)) { if (dk) drawDockTile(ctx, sx, sy, r, c, dk); return true; }
        if (eff === T_WALL) {
          const ex = isBorderExitOpening(s, r, c);
          if (ex) {
            drawGlacierFloor(ctx, sx, sy, r, c, th, s);
            drawGlacierPath(ctx, sx, sy, r, c, null, th, s);
            drawExitEdgeFade(ctx, sx, sy, ex.dir);
            return true;
          }
        }
        if (eff === T_HAZARD) { drawGlacierWater(ctx, sx, sy, r, c, t, nb, th, s); return true; }
        if (eff === T_BRIDGE) { drawGlacierBridge(ctx, sx, sy, r, c, t, nb, th, s); return true; }
        drawGlacierFloor(ctx, sx, sy, r, c, th, s);
        if (eff === T_GRASS) { drawSnowDriftBase(ctx, sx, sy, r, c, th); return true; }
        if (eff === T_PATH || eff === T_PASSAGE || eff === T_ALTAR || eff === T_FOUNTAIN || (eff === T_CAMP && (isPath(s, r - 1, c) || isPath(s, r + 1, c) || isPath(s, r, c - 1) || isPath(s, r, c + 1)))) drawGlacierPath(ctx, sx, sy, r, c, nb, th, s);
        if (dk) drawDockTile(ctx, sx, sy, r, c, dk);
        return true;
      },
      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) { drawGroundDecal(ctx, sx, sy, r, c, tile, rc, resolveTheme(id, rc && rc.session)); },
      drawHazardDecal(ctx, sx, sy, r, c, tile, rc) { drawHazardDecal(ctx, sx, sy, r, c, tile, rc, resolveTheme(id, rc && rc.session)); },
      drawReliefTile(ctx, sx, sy, r, c, tile, rc, extra) {
        const s = rc && rc.session, th = resolveTheme(id, s), t = (rc && rc.t) || 0, gb = WE.GLACIER_BUILDINGS;
        setContext(th, s);
        if (gb && gb.drawReliefTile && gb.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, extra)) return true;
        if (tile === T_GRASS) return drawGrassTufts(ctx, sx, sy, r, c, t, th, extra);
        if (tile === T_CAMP) return drawGlacierCamp(ctx, sx, sy, r, c, t, th);
        if (tile === T_FOUNTAIN) return drawFrozenFountain(ctx, sx, sy, t, extra);
        if (tile === T_ALTAR) return drawBossAltar(ctx, sx, sy, t, extra);
        if (tile === T_PASSAGE) return drawPassageMarker(ctx, sx, sy, r, c, t, s, extra);
        return false;
      },
      drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
        return drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving);
      },
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const th = resolveTheme(id, _activeSession); setContext(th, _activeSession);
        return drawGlacierWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, _activeSession);
      },
      drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        if (_activeSession && isSolidDecor(_activeSession, r, c)) return true;
        const gb = WE.GLACIER_BUILDINGS;
        if (gb && gb.drawWallCanopy) gb.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeTheme, _activeSession);
        return true;
      },
      drawPoiEntity(ctx, poi, sx, sy, t, s) {
        const gb = WE.GLACIER_BUILDINGS;
        return Boolean(gb && gb.drawPoiEntity && gb.drawPoiEntity(ctx, poi, sx, sy, t, resolveTheme(id, s), s));
      },
      drawAtmosphere(rc) { drawAtmosphere(rc, resolveTheme(id, rc && rc.session)); }
    };
  }
  ZONE_IDS.forEach(id => { WE.BIOME_RENDERERS[id] = createGlacierRenderer(id); });

  const R = { id: "glacier", skipWallCastShadow: true, zones: ZONE_IDS, ensureLoaded,
    resolve: s => WE.BIOME_RENDERERS[resolveTheme(null, s)] || WE.BIOME_RENDERERS.glacier_debarcadere };
  ["drawGroundTile","drawGroundDecal","drawHazardDecal","drawReliefTile","drawTallGrassForeground","drawWallTile","drawWallCanopy","drawPoiEntity","drawAtmosphere"].forEach(m => {
    R[m] = function () {
      const s = m === "drawGroundTile" ? arguments[7] && arguments[7].session
              : m === "drawGroundDecal" || m === "drawHazardDecal" || m === "drawReliefTile" ? arguments[6] && arguments[6].session
              : m === "drawPoiEntity" ? (arguments[5] || _activeSession)
              : m === "drawAtmosphere" ? arguments[0] && arguments[0].session : _activeSession;
      const fn = R.resolve(s)[m];
      return fn ? fn.apply(null, arguments) : false;
    };
  });
  WE.BIOME_RENDERERS.glacier = R;

  WE._glacierRenderHelpers = {
    VERSION: "V8.0-v81p", ZONE_PROFILES, ZONE_IDS,
    ensureLoaded, ready, spr, sprClean, tileHash, drawGlow, drawShadow,
    getCell, isWall, isSolidDecor, getFloorTile, isWater, isPath, isWalk, osc, getLmIndex,
    traceRoundedCell, strokeShoreEdges, drawInnerCornerCap, drawTileBridge, drawWoodDeck, drawGlacierCliffBase,
    drawGlacierFloor, drawGlacierPath, drawGlacierWater, drawGlacierBridge,
    drawGlacierWall, drawPassageMarker, drawRock, drawTree, drawCrystal,
    drawLantern, drawBrazier, drawSign, drawFence, drawPillar, drawProp
  };
  syncDims();
})();
