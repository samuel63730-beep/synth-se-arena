/* ============================================================================
   BIOME 5 — L'ASCENSION DU VOLCAN CENDRÉ : RENDU COMPLET (v75au — Croûte & Braises)
   9 zones Z0..Z8 via clés pixel-vérifiées v5.* (window.VolcanAtlas).
   - Ponts auto-orientés ignifugés (basalte, fer forgé, pierre sombre) sans bordure parasite
   - Escaliers 2/3 cases sans double bordure centrale
   - Falaises 4×5 lissées (2 cases, bords fins, murs grotte Z2, remparts Z5/Z7)
   - Tous les décors réellement dessinés (rails auto-connectés, dalles runiques,
     brasiers, torches, bannières, cônes, orbes, cristaux, piliers, lanternes,
     clôtures, stèles, rochers, panneaux, accessoires de mine/forge)
   - Lueurs dynamiques, fumées volcaniques & croûte de basalte fissurée de braises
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
  const PEBBLES      = ["v5.pebble_0", "v5.pebble_1", "v5.pebble_2", "v5.pebble_3", "v5.pebble_4", "v5.pebble_5", "v5.pebble_6"];
  const PEBBLES_ASH  = ["v5.pebble_ash_0", "v5.pebble_ash_1", "v5.pebble_ash_2", "v5.pebble_ash_3"];
  const CRUST_SLABS  = ["v5.crust_slab_0", "v5.crust_slab_1", "v5.crust_slab_2", "v5.crust_cobble"];
  const CRACK_PLATES = ["v5.crack_plate_0", "v5.crack_plate_1", "v5.crack_plate_2", "v5.crack_plate_3"];
  const ROCKS        = ["v5.rock_0", "v5.rock_1", "v5.rock_2", "v5.rock_3", "v5.rock_4", "v5.rock_5"];
  const ROCKS_ASH    = ["v5.rock_ash_0", "v5.rock_ash_1", "v5.rock_ash_2", "v5.rock_ash_3", "v5.rock_ash_4", "v5.rock_ash_5"];
  const BOULDERS     = ["v5.boulder_a", "v5.boulder_b", "v5.boulder_c", "v5.boulder_d", "v5.boulder_e"];
  const BOULDERS_ASH = ["v5.boulder_ash_a", "v5.boulder_ash_b", "v5.boulder_ash_c", "v5.boulder_ash_d"];
  const CLIFF_PAL    = {
    cliff_ochre:  { rim: "#5b3222", face: "#8e5136", hi: "#c78663", top: "#9e6248", shadow: "rgba(26,12,8,0.34)" },
    cliff_ash:    { rim: "#50393b", face: "#7d5b5b", hi: "#b89691", top: "#936c6b", shadow: "rgba(24,14,16,0.32)" },
    cliff_basalt: { rim: "#2a1e20", face: "#4f3b3c", hi: "#7b6260", top: "#5c4545", shadow: "rgba(12,6,10,0.38)" }
  };

  const ZONE_PROFILES = {
    volcan_piemont:   { floor: F_OCHRE,  alt: F_WARM,   path: F_ASH,    lava: "magma", wall: "cliff_ochre",  fc:"#a0644a", pc:"#8f6b5f", wc:"#5e382a", bridge:"basalt", tint:"rgba(255,140,60,0.04)",  embers:14, ash:10 },
    volcan_forgerons: { floor: F_OCHRE,  alt: F_BASALT, path: F_APLAT,  lava: "magma", wall: "cliff_ochre",  fc:"#8c5d49", pc:"#7e746a", wc:"#543428", bridge:"iron",   tint:"rgba(255,130,45,0.05)",  embers:16, ash:8  },
    volcan_galeries:  { floor: F_CDARK,  alt: F_CMID,   path: F_CMID,   lava: "blava", wall: "cave",         fc:"#574436", pc:"#6e5744", wc:"#2d221c", bridge:"iron",   tint:"rgba(28,14,16,0.13)",    embers:10, ash:4  },
    volcan_faille:    { floor: F_BASALT, alt: F_DSOIL,  path: F_APLAT,  lava: "blava", wall: "cliff_basalt", fc:"#5d4343", pc:"#8b7c74", wc:"#38292b", bridge:"basalt", tint:"rgba(240,95,30,0.06)",   embers:22, ash:12 },
    volcan_fumeurs:   { floor: F_ASH,    alt: F_DSOIL,  path: F_APLAT,  lava: "blava", wall: "cliff_ash",    fc:"#8f6666", pc:"#998f86", wc:"#5c3e3e", bridge:"iron",   tint:"rgba(210,130,110,0.06)", embers:14, ash:24 },
    volcan_citadelle: { floor: F_DFLOOR, alt: F_DFLR2,  path: F_DFLR2,  lava: "dlava", wall: "dungeon",      fc:"#59483b", pc:"#4c3a32", wc:"#2e2422", bridge:"stone",  tint:"rgba(60,24,20,0.07)",    embers:18, ash:8  },
    volcan_crete:     { floor: F_BASALT, alt: F_BTOP,   path: F_ASH,    lava: "blava", wall: "cliff_basalt", fc:"#584040", pc:"#8a6c64", wc:"#342527", bridge:"stone",  tint:"rgba(255,95,28,0.08)",   embers:28, ash:16 },
    volcan_cratere:   { floor: F_DFLR2,  alt: F_BASALT, path: F_DFLOOR, lava: "dlava", wall: "dungeon",      fc:"#4e3b35", pc:"#6e5a4c", wc:"#291e1e", bridge:"stone",  tint:"rgba(255,80,20,0.09)",   embers:32, ash:10 },
    volcan_forge:     { floor: F_FSTONE, alt: F_FWOOD,  path: F_FWOOD,  lava: "dlava", wall: "forge",        fc:"#4b4c5e", pc:"#8f6a44", wc:"#26232d", bridge:"iron",   tint:"rgba(255,130,45,0.05)",  embers:6,  ash:0  }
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

  function drawGlow(ctx, cx, cy, rad, rgb, a0) {
    const a = Number.isFinite(a0) ? Math.max(0, Math.min(1, a0)) : 0.22;
    if (a <= 0.01) return;
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rad);
    g.addColorStop(0, `rgba(${rgb},${a.toFixed(2)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShadow(ctx, cx, cy, rx, ry, alpha) {
    ctx.fillStyle = `rgba(12, 6, 10, ${(alpha || 0.34).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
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
  const getSolidDecorFloor = (s, r, c) => {
    const m = s && s.landmarks && s.landmarks.solidDecorFloor;
    return m ? m[c + "," + r] : undefined;
  };
  const isSolidDecor = (s, r, c) => getSolidDecorFloor(s, r, c) !== undefined;
  const isCliffWall = (s, r, c) => isWall(s, r, c) && !isSolidDecor(s, r, c);
  const getFloorTile = (s, r, c) => {
    const o = getSolidDecorFloor(s, r, c);
    return o !== undefined ? o : getCell(s, r, c);
  };
  const isLava = (s, r, c) => { const t = getCell(s, r, c); return t === T_HAZARD || t === T_BRIDGE; };
  const isPath = (s, r, c) => isPathTile(getFloorTile(s, r, c));
  const isWalk = (s, r, c) => { const t = getCell(s, r, c); return t !== T_WALL && t !== T_HAZARD; };
  const isCrust = (s, r, c) => getFloorTile(s, r, c) === T_GRASS;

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
      if (session && isCliffWall(session, r - 1, c)) {
        ctx.fillStyle = "rgba(12, 8, 14, 0.24)";
        ctx.fillRect(sx, sy, T, 5);
      }
      return;
    }
    const wave = Math.sin(r * 0.28 + c * 0.24) + Math.cos(r * 0.17 - c * 0.29);
    const arr = (wave > 0.72) ? prof.alt : prof.floor;
    if (!spr(ctx, arr[h % arr.length], sx, sy, T, T)) {
      ctx.fillStyle = prof.fc;
      ctx.fillRect(sx, sy, T, T);
    }
    // Ombre douce au pied des falaises Nord (proportionnelle à la hauteur 1..4, rentrée sous les biseaux 45°)
    if (session && isCliffWall(session, r - 1, c)) {
      const above = getCliffColInfo(session, r - 1, c, theme);
      if (above && above.faceH > 0 && above.layer !== "plat") {
        const fh = above.faceH;
        const sh = fh >= 4 ? 10 : (fh === 3 ? 8 : (fh === 2 ? 6 : 4));
        const a0 = fh >= 4 ? 0.34 : (fh === 3 ? 0.29 : (fh === 2 ? 0.24 : 0.18));
        const isLeftBevel = isCliffBevelFoot(session, r - 1, c, above, "l", theme);
        const isRightBevel = isCliffBevelFoot(session, r - 1, c, above, "r", theme);
        const ox = isLeftBevel ? 8 : 0;
        const ow = T - ox - (isRightBevel ? 8 : 0);
        ctx.fillStyle = `rgba(14, 8, 10, ${a0.toFixed(2)})`;
        ctx.fillRect(sx + ox, sy, ow, Math.ceil(sh * 0.55));
        ctx.fillStyle = `rgba(14, 8, 10, ${(a0 * 0.5).toFixed(2)})`;
        ctx.fillRect(sx + ox, sy + Math.ceil(sh * 0.55), ow, Math.ceil(sh * 0.45));
      }
    }
    // Légère lueur chaude rasante le long des berges de lave
    if (session && (getCell(session, r - 1, c) === T_HAZARD || getCell(session, r + 1, c) === T_HAZARD ||
        getCell(session, r, c - 1) === T_HAZARD || getCell(session, r, c + 1) === T_HAZARD)) {
      ctx.fillStyle = "rgba(249, 115, 22, 0.10)";
      ctx.fillRect(sx, sy, T, T);
    }
  }

  /* 2. CHEMINS, DALLAGES & ESCALIERS (2 ou 3 cases sans double bordure) */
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
      const row = (r === stair.y1) ? 2 : (r === stair.y0 ? 0 : 1);
      const w = stair.x1 - stair.x0 + 1;
      if (stair.style === "wood") {
        const rx = r === stair.y0 ? "t" : (r === stair.y1 ? "b" : "");
        const cx = c === stair.x0 ? "l" : (c === stair.x1 ? "r" : "");
        const suf = (rx + cx) || "c";
        if (spr(ctx, `v5.wood_stair_${suf}`, sx, sy, T, T)) return;
      } else {
        const isDark = stair.style === "dark";
        const pref = isDark ? "v5.stair_dark" : "v5.stair_ochre";
        if (w >= 3 && c > stair.x0 && c < stair.x1) {
          // Colonne centrale sans bordure dupliquée : vraies marches assorties
          const tread = isDark ? "#5d4f49" : "#9c6d4d";
          const riser = isDark ? "#2d2323" : "#5e3d28";
          const hi    = isDark ? "#87756a" : "#bf8c66";
          ctx.fillStyle = tread;
          ctx.fillRect(sx, sy, T, T);
          for (let s = 0; s < 3; s++) {
            const my = sy + s * 11;
            ctx.fillStyle = hi;    ctx.fillRect(sx, my, T, 2);
            ctx.fillStyle = tread; ctx.fillRect(sx, my + 2, T, 6);
            ctx.fillStyle = riser; ctx.fillRect(sx, my + 8, T, 3);
          }
          if (r === stair.y0) { ctx.fillStyle = "rgba(18,10,10,0.28)"; ctx.fillRect(sx, sy, T, 2); }
          if (r === stair.y1) { ctx.fillStyle = "rgba(255,220,170,0.16)"; ctx.fillRect(sx, sy + T - 2, T, 2); }
          return;
        }
        const side = (c === stair.x0) ? "l" : "r";
        if (spr(ctx, `${pref}_${side}${row}`, sx, sy, T, T)) return;
      }
    }
    if (theme === "volcan_forge") {
      if (!spr(ctx, F_FWOOD[h % F_FWOOD.length], sx, sy, T, T)) {
        ctx.fillStyle = prof.pc; ctx.fillRect(sx, sy, T, T);
      }
    } else if (!spr(ctx, prof.path[h % prof.path.length], sx, sy, T, T)) {
      ctx.fillStyle = prof.pc; ctx.fillRect(sx, sy, T, T);
    }
    // Fine bordure de contraste douce le long du sol
    const nP = session ? isPath(session, r - 1, c) : Boolean(nb && isPathTile(nb[0]));
    const sP = session ? isPath(session, r + 1, c) : Boolean(nb && isPathTile(nb[1]));
    const wP = session ? isPath(session, r, c - 1) : Boolean(nb && isPathTile(nb[2]));
    const eP = session ? isPath(session, r, c + 1) : Boolean(nb && isPathTile(nb[3]));
    ctx.fillStyle = "rgba(28, 16, 14, 0.22)";
    if (!nP) ctx.fillRect(sx, sy, T, 2);
    if (!sP) ctx.fillRect(sx, sy + T - 2, T, 2);
    if (!wP) ctx.fillRect(sx, sy, 2, T);
    if (!eP) ctx.fillRect(sx + T - 2, sy, 2, T);
    // Petite dalle claire subtile pour rythmer les chaussées
    if ((h % 11) === 0 && theme !== "volcan_forge") {
      ctx.fillStyle = "rgba(255, 224, 190, 0.08)";
      ctx.fillRect(sx + 6, sy + 6, 14, 10);
    }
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
    drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
    const f = getLavaF(t);
    const nL = session ? isLava(session, r - 1, c) : Boolean(nb && (nb[0] === T_HAZARD || nb[0] === T_BRIDGE));
    const sL = session ? isLava(session, r + 1, c) : Boolean(nb && (nb[1] === T_HAZARD || nb[1] === T_BRIDGE));
    const wL = session ? isLava(session, r, c - 1) : Boolean(nb && (nb[2] === T_HAZARD || nb[2] === T_BRIDGE));
    const eL = session ? isLava(session, r, c + 1) : Boolean(nb && (nb[3] === T_HAZARD || nb[3] === T_BRIDGE));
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
    // Bulles & lueur jaune/orange qui respirent sur la lave pleine
    if (pos === "c" && ((r * 3 + c * 5) % 7 === 0)) {
      const a = 0.08 + 0.11 * osc(t, 3.2, r * 0.7 + c * 1.1);
      const bx = sx + 6 + (tileHash(r, c, 9) % 12);
      const by = sy + 8 + (tileHash(r, c, 13) % 12);
      ctx.fillStyle = `rgba(255, 228, 130, ${a.toFixed(2)})`;
      ctx.fillRect(bx, by, 8, 5);
      ctx.fillStyle = `rgba(255, 250, 205, ${(a * 0.7).toFixed(2)})`;
      ctx.fillRect(bx + 2, by + 1, 3, 2);
    }
  }

  /* 4. PONTS (BOIS / MINE / PIERRE SOMBRE) — VRAIE DÉTECTION D'AXE */
  function analyzeBridgeAxis(session, r, c) {
    if (!session) return { horiz: false, nBr: false, sBr: false, wBr: false, eBr: false };
    const nBr = getCell(session, r - 1, c) === T_BRIDGE;
    const sBr = getCell(session, r + 1, c) === T_BRIDGE;
    const wBr = getCell(session, r, c - 1) === T_BRIDGE;
    const eBr = getCell(session, r, c + 1) === T_BRIDGE;
    let rTop = r, rBot = r, cLeft = c, cRight = c;
    while (rTop > 0 && getCell(session, rTop - 1, c) === T_BRIDGE && (r - rTop) < 12) rTop--;
    while (getCell(session, rBot + 1, c) === T_BRIDGE && (rBot - r) < 12) rBot++;
    while (cLeft > 0 && getCell(session, r, cLeft - 1) === T_BRIDGE && (c - cLeft) < 12) cLeft--;
    while (getCell(session, r, cRight + 1) === T_BRIDGE && (cRight - c) < 12) cRight++;
    const vSpan = rBot - rTop + 1;
    const hSpan = cRight - cLeft + 1;
    const vBanks = (!isLava(session, rTop - 1, c) && !isWall(session, rTop - 1, c) ? 1 : 0) +
                   (!isLava(session, rBot + 1, c) && !isWall(session, rBot + 1, c) ? 1 : 0);
    const hBanks = (!isLava(session, r, cLeft - 1) && !isWall(session, r, cLeft - 1) ? 1 : 0) +
                   (!isLava(session, r, cRight + 1) && !isWall(session, r, cRight + 1) ? 1 : 0);
    const nHaz = getCell(session, r - 1, c) === T_HAZARD;
    const sHaz = getCell(session, r + 1, c) === T_HAZARD;
    const wHaz = getCell(session, r, c - 1) === T_HAZARD;
    const eHaz = getCell(session, r, c + 1) === T_HAZARD;
    let horiz;
    if (vBanks === 2 && hBanks < 2) horiz = false;
    else if (hBanks === 2 && vBanks < 2) horiz = true;
    else if (vSpan > hSpan) horiz = false;
    else if (hSpan > vSpan) horiz = true;
    else if ((wHaz || eHaz) && !(nHaz || sHaz)) horiz = false;
    else if ((nHaz || sHaz) && !(wHaz || eHaz)) horiz = true;
    else horiz = hBanks > vBanks;
    return { horiz, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, cLeft, cRight, rTop, rBot };
  }

  function drawVolcanBridge(ctx, sx, sy, r, c, t, nb, theme, session) {
    drawVolcanLava(ctx, sx, sy, r, c, t, nb, theme, session);
    const prof = getProf(theme);
    const bx = analyzeBridgeAxis(session, r, c);
    const { horiz, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz } = bx;

    if (prof.bridge === "stone") {
      if (!spr(ctx, F_DFLOOR[(r + c) % F_DFLOOR.length], sx, sy, T, T)) {
        ctx.fillStyle = "#5c4d45"; ctx.fillRect(sx, sy, T, T);
      }
      ctx.fillStyle = "rgba(24, 18, 20, 0.25)";
      ctx.fillRect(sx, sy + 15, T, 1);
      ctx.fillRect(sx + 15, sy, 1, T);
      // Parapets crénelés + reflet chaud côté lave (jamais à l'entrée/sortie !)
      const drawParaH = (y, top) => {
        ctx.fillStyle = "#261e20"; ctx.fillRect(sx, y, T, 5);
        ctx.fillStyle = "#6e5f56"; ctx.fillRect(sx, top ? y + 1 : y, T, 2);
        ctx.fillStyle = "#918075"; ctx.fillRect(sx + 2, top ? y + 1 : y, 10, 1); ctx.fillRect(sx + 20, top ? y + 1 : y, 10, 1);
        ctx.fillStyle = "rgba(255, 110, 30, 0.24)"; ctx.fillRect(sx, top ? y : y + 4, T, 1);
      };
      const drawParaV = (x, left) => {
        ctx.fillStyle = "#261e20"; ctx.fillRect(x, sy, 5, T);
        ctx.fillStyle = "#6e5f56"; ctx.fillRect(left ? x + 1 : x, sy, 2, T);
        ctx.fillStyle = "#918075"; ctx.fillRect(left ? x + 1 : x, sy + 2, 1, 10); ctx.fillRect(left ? x + 1 : x, sy + 20, 1, 10);
        ctx.fillStyle = "rgba(255, 110, 30, 0.24)"; ctx.fillRect(left ? x : x + 4, sy, 1, T);
      };
      if (nHaz) drawParaH(sy, true);
      if (sHaz) drawParaH(sy + T - 5, false);
      if (wHaz) drawParaV(sx, true);
      if (eHaz) drawParaV(sx + T - 5, false);
      return;
    }

    if (prof.bridge === "basalt") {
      // Pont de basalte & pierre volcanique (Z0 Piémont, Z3 Faille du Magma)
      ctx.fillStyle = "#2d2428"; ctx.fillRect(sx, sy, T, T);
      spr(ctx, F_FSTONE[(r + c) % F_FSTONE.length], sx, sy, T, T);
      ctx.fillStyle = "rgba(26, 20, 24, 0.30)"; ctx.fillRect(sx, sy, T, T);

      const drawClamp = (cx, cy) => {
        ctx.fillStyle = "#1d2026"; ctx.fillRect(cx, cy, 4, 3);
        ctx.fillStyle = "#6c7485"; ctx.fillRect(cx + 1, cy + 1, 2, 1);
      };
      if (!horiz) {
        // Assises horizontales de lourdes dalles basaltiques
        [0, 11, 21].forEach((oy, i) => {
          const h = i === 1 ? 10 : 11;
          ctx.fillStyle = ((r + i) & 1) ? "rgba(75, 62, 66, 0.45)" : "rgba(56, 45, 49, 0.45)";
          ctx.fillRect(sx + 1, sy + oy + 1, T - 2, h - 2);
          ctx.fillStyle = "#615257"; ctx.fillRect(sx + 1, sy + oy + 1, T - 2, 1);
          ctx.fillStyle = "#1a1316"; ctx.fillRect(sx, sy + oy, T, 1);
          const jx = ((r + i) & 1) ? 11 : 21;
          ctx.fillRect(sx + jx, sy + oy, 1, h);
          drawClamp(sx + jx - 1, sy + oy + (h > 8 ? 3 : 2));
        });
        // Bordures de basalte massif côté lave + reflet magma + bornes d'ancrage
        const drawWallV = (x, left) => {
          ctx.fillStyle = "#191316"; ctx.fillRect(x, sy, 5, T);
          ctx.fillStyle = "#4b3e42"; ctx.fillRect(left ? x + 1 : x, sy, 3, T);
          ctx.fillStyle = "#75656b";
          ctx.fillRect(left ? x + 1 : x + 1, sy + 2, 2, 11);
          ctx.fillRect(left ? x + 1 : x + 1, sy + 18, 2, 11);
          ctx.fillStyle = "rgba(255, 118, 36, 0.30)";
          ctx.fillRect(left ? x : x + 4, sy, 1, T);
        };
        if (wHaz) drawWallV(sx, true);
        if (eHaz) drawWallV(sx + T - 5, false);
        const bollard = (x, y) => {
          ctx.fillStyle = "#191316"; ctx.fillRect(x, y, 6, 6);
          ctx.fillStyle = "#5c4d52"; ctx.fillRect(x + 1, y + 1, 4, 4);
          ctx.fillStyle = "#8a787e"; ctx.fillRect(x + 1, y + 1, 4, 1);
        };
        if (!nBr && wHaz) bollard(sx, sy);
        if (!sBr && wHaz) bollard(sx, sy + T - 6);
        if (!nBr && eHaz) bollard(sx + T - 6, sy);
        if (!sBr && eHaz) bollard(sx + T - 6, sy + T - 6);
      } else {
        // Assises verticales de lourdes dalles basaltiques
        [0, 11, 21].forEach((ox, i) => {
          const w = i === 1 ? 10 : 11;
          ctx.fillStyle = ((c + i) & 1) ? "rgba(75, 62, 66, 0.45)" : "rgba(56, 45, 49, 0.45)";
          ctx.fillRect(sx + ox + 1, sy + 1, w - 2, T - 2);
          ctx.fillStyle = "#615257"; ctx.fillRect(sx + ox + 1, sy + 1, 1, T - 2);
          ctx.fillStyle = "#1a1316"; ctx.fillRect(sx + ox, sy, 1, T);
          const jy = ((c + i) & 1) ? 11 : 21;
          ctx.fillRect(sx + ox, sy + jy, w, 1);
          drawClamp(sx + ox + 2, sy + jy - 1);
        });
        const drawWallH = (y, top) => {
          ctx.fillStyle = "#191316"; ctx.fillRect(sx, y, T, 5);
          ctx.fillStyle = "#4b3e42"; ctx.fillRect(sx, top ? y + 1 : y, T, 3);
          ctx.fillStyle = "#75656b";
          ctx.fillRect(sx + 2, top ? y + 1 : y + 1, 11, 2);
          ctx.fillRect(sx + 18, top ? y + 1 : y + 1, 11, 2);
          ctx.fillStyle = "rgba(255, 118, 36, 0.30)";
          ctx.fillRect(sx, top ? y : y + 4, T, 1);
        };
        if (nHaz) drawWallH(sy, true);
        if (sHaz) drawWallH(sy + T - 5, false);
        const bollard = (x, y) => {
          ctx.fillStyle = "#191316"; ctx.fillRect(x, y, 6, 6);
          ctx.fillStyle = "#5c4d52"; ctx.fillRect(x + 1, y + 1, 4, 4);
          ctx.fillStyle = "#8a787e"; ctx.fillRect(x + 1, y + 1, 4, 1);
        };
        if (!wBr && nHaz) bollard(sx, sy);
        if (!eBr && nHaz) bollard(sx + T - 6, sy);
        if (!wBr && sHaz) bollard(sx, sy + T - 6);
        if (!eBr && sHaz) bollard(sx + T - 6, sy + T - 6);
      }
      return;
    }

    // Passerelle en fer forgé & acier riveté (Z1 Forgerons, Z2 Galeries, Z4 Pont Suspendu, Z8 Forge)
    ctx.fillStyle = "#20232b"; ctx.fillRect(sx, sy, T, T);
    const drawPost = (x, y) => {
      ctx.fillStyle = "#13151b"; ctx.fillRect(x, y, 6, 6);
      ctx.fillStyle = "#4e5666"; ctx.fillRect(x + 1, y + 1, 4, 4);
      ctx.fillStyle = "#f97316"; ctx.fillRect(x + 2, y + 2, 2, 2);
      ctx.fillStyle = "#fde047"; ctx.fillRect(x + 2, y + 2, 1, 1);
    };
    if (!horiz) {
      for (let py = 0; py < T; py += 8) {
        // Fin reflet de lave filtrant sous la grille d'acier
        ctx.fillStyle = "rgba(255, 120, 35, 0.22)";
        ctx.fillRect(sx + 4, sy + py, T - 8, 1);
        ctx.fillStyle = ((py / 8 + r) & 1) ? "#3a404d" : "#313642";
        ctx.fillRect(sx + 1, sy + py + 1, T - 2, 6);
        ctx.fillStyle = "#5f6778"; ctx.fillRect(sx + 1, sy + py + 1, T - 2, 1);
        ctx.fillStyle = "#14161c";
        ctx.fillRect(sx + 6, sy + py + 3, 2, 2);
        ctx.fillRect(sx + T - 8, sy + py + 3, 2, 2);
      }
      const drawRailV = (x, left) => {
        ctx.fillStyle = "#13151b"; ctx.fillRect(x, sy, 5, T);
        ctx.fillStyle = "#4e5666"; ctx.fillRect(left ? x + 1 : x, sy, 3, T);
        ctx.fillStyle = "#8892a6"; ctx.fillRect(left ? x + 2 : x + 1, sy, 1, T);
        ctx.fillStyle = "rgba(255, 115, 30, 0.26)"; ctx.fillRect(left ? x : x + 4, sy, 1, T);
      };
      if (wHaz) drawRailV(sx, true);
      if (eHaz) drawRailV(sx + T - 5, false);
      if (!nBr && wHaz) drawPost(sx, sy);
      if (!sBr && wHaz) drawPost(sx, sy + T - 6);
      if (!nBr && eHaz) drawPost(sx + T - 6, sy);
      if (!sBr && eHaz) drawPost(sx + T - 6, sy + T - 6);
      return;
    }
    for (let px = 0; px < T; px += 8) {
      ctx.fillStyle = "rgba(255, 120, 35, 0.22)";
      ctx.fillRect(sx + px, sy + 4, 1, T - 8);
      ctx.fillStyle = ((px / 8 + c) & 1) ? "#3a404d" : "#313642";
      ctx.fillRect(sx + px + 1, sy + 1, 6, T - 2);
      ctx.fillStyle = "#5f6778"; ctx.fillRect(sx + px + 1, sy + 1, 1, T - 2);
      ctx.fillStyle = "#14161c";
      ctx.fillRect(sx + px + 3, sy + 6, 2, 2);
      ctx.fillRect(sx + px + 3, sy + T - 8, 2, 2);
    }
    const drawRailH = (y, top) => {
      ctx.fillStyle = "#13151b"; ctx.fillRect(sx, y, T, 5);
      ctx.fillStyle = "#4e5666"; ctx.fillRect(sx, top ? y + 1 : y, T, 3);
      ctx.fillStyle = "#8892a6"; ctx.fillRect(sx, top ? y + 2 : y + 1, T, 1);
      ctx.fillStyle = "rgba(255, 115, 30, 0.26)"; ctx.fillRect(sx, top ? y : y + 4, T, 1);
    };
    if (nHaz) drawRailH(sy, true);
    if (sHaz) drawRailH(sy + T - 5, false);
    if (!wBr && nHaz) drawPost(sx, sy);
    if (!eBr && nHaz) drawPost(sx + T - 6, sy);
    if (!wBr && sHaz) drawPost(sx, sy + T - 6);
    if (!eBr && sHaz) drawPost(sx + T - 6, sy + T - 6);
  }

  /* 5. DÉCORS POSÉS SUR LES MURS (cônes sur crêtes, arches de mine, bannières) */
  function drawWallDecor(ctx, sx, sy, r, c, t, theme, session) {
    const lm = session && session.landmarks;
    if (!lm) return;
    const f4 = getLavaF(t), f8 = getBrazF(t);
    if (lm.volcanoCones) {
      for (let i = 0; i < lm.volcanoCones.length; i++) {
        const vc = lm.volcanoCones[i];
        if (vc.x === c && vc.y === r) {
          sprClean(ctx, `v5.${vc.kind}_${f4}`, sx - 4, sy - 6, 40, 40);
          return;
        }
      }
    }
    if (lm.torches) {
      for (let i = 0; i < lm.torches.length; i++) {
        const tr = lm.torches[i];
        if (tr.x === c && tr.y === r) {
          sprClean(ctx, "v5.dtorch_" + ((f8 + i) & 7), sx + 3, sy - 16, 26, 48);
          return;
        }
      }
    }
    if (lm.banners) {
      for (let i = 0; i < lm.banners.length; i++) {
        const bn = lm.banners[i];
        if (bn.x === c && bn.y === r) {
          sprClean(ctx, "v5.banner_" + (i & 3), sx + 2, sy - 8, 28, 48);
          return;
        }
      }
    }
    if (lm.tatteredBanners) {
      for (let i = 0; i < lm.tatteredBanners.length; i++) {
        const bn = lm.tatteredBanners[i];
        if (bn.x === c && bn.y === r) {
          sprClean(ctx, "v5.banner_t" + (i & 3), sx + 2, sy - 8, 28, 48);
          return;
        }
      }
    }
    const vb = WE.VOLCAN_BUILDINGS;
    if (vb && vb.drawWallDecor) vb.drawWallDecor(ctx, sx, sy, r, c, t, theme, session);
  }

  /* 6. FALAISES & MURS 2.5D MULTI-HAUTEURS (1→4 CASES, BISEAUX 45°, ANGLES RENTRANTS) */
  function isForgeFootprint(session, r, c) {
    const fb = session && session.landmarks && session.landmarks.forgeBuilding;
    return Boolean(fb && c >= fb.x0 && c <= fb.x1 && r >= fb.y0 && r <= fb.y1);
  }

  function getCliffTargetHeight(session, r, c, rFoot, theme) {
    const boxes = session && session.landmarks && session.landmarks.cliffHeights;
    if (boxes && boxes.length) {
      let found = 0;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        const hitFoot = c >= b.x0 && c <= b.x1 && rFoot >= b.y0 && rFoot <= b.y1;
        const hitTile = c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1;
        if (hitFoot || hitTile) found = b.h;
      }
      if (found > 0) return Math.max(1, Math.min(4, found));
    }
    const N = (session && session.grid) ? session.grid.length : 40;
    const band = Math.floor(c / 6);
    const bh = tileHash(band, Math.floor(rFoot / 6), 557) % 3;
    if (theme === "volcan_galeries") return bh === 0 ? 3 : 2;
    if (theme === "volcan_citadelle" || theme === "volcan_cratere") {
      return rFoot <= 10 ? (bh === 0 ? 4 : 3) : (bh === 0 ? 3 : 2);
    }
    if (rFoot <= Math.floor(N * 0.25)) return bh === 0 ? 4 : 3;
    if (rFoot >= Math.floor(N * 0.72)) return bh === 0 ? 2 : 1;
    return bh === 0 ? 3 : 2;
  }

  function getCliffColInfo(session, r, c, theme) {
    if (!session || !session.grid || !isCliffWall(session, r, c)) return null;
    if (theme === "volcan_forgerons" && isForgeFootprint(session, r, c)) return null;
    const N = session.grid.length;
    let distS = 0, distN = 0;
    while (distS < 8 && (r + distS + 1) < N && isCliffWall(session, r + distS + 1, c) &&
           !(theme === "volcan_forgerons" && isForgeFootprint(session, r + distS + 1, c))) distS++;
    while (distN < 8 && (r - distN - 1) >= 0 && isCliffWall(session, r - distN - 1, c) &&
           !(theme === "volcan_forgerons" && isForgeFootprint(session, r - distN - 1, c))) distN++;
    const rFoot = r + distS;
    const rTop = r - distN;
    const span = rFoot - rTop + 1;
    const touchesBottom = (rFoot >= N - 1);
    const prof = getProf(theme);

    if (touchesBottom) {
      return { rFoot, rTop, span, distS, distN, faceH: 0, faceIdx: -1, layer: distN === 0 ? "top" : "plat" };
    }
    if (span <= 1) {
      return { rFoot, rTop, span, distS, distN, faceH: 1, faceIdx: 0, layer: "rock" };
    }
    const targetH = getCliffTargetHeight(session, r, c, rFoot, theme);
    let maxFace;
    if (prof.wall === "cave") maxFace = Math.min(3, span - 1);
    else if (prof.wall === "dungeon" || prof.wall === "forge") maxFace = Math.min(4, span - 1);
    else if (span === 2) maxFace = 1;
    else if (rTop === 0) maxFace = Math.min(4, span - 1);
    else maxFace = Math.min(4, span - 2);
    const faceH = Math.max(1, Math.min(targetH, maxFace));

    let layer, faceIdx = -1;
    if (distS === 0) layer = "base";
    else if (distS < faceH) { layer = "face"; faceIdx = distS - 1; }
    else if (distS === faceH) layer = "lip";
    else if (distN === 0) layer = "top";
    else layer = "plat";
    return { rFoot, rTop, span, distS, distN, faceH, faceIdx, layer };
  }

  function isCliffBevelFoot(session, r, c, info, side, theme) {
    if (!session || !info || info.layer !== "base" || info.faceH < 2) return false;
    if (side === "l") {
      if (isCliffWall(session, r, c - 1) || !isCliffWall(session, r, c + 1) || !isCliffWall(session, r - 1, c) || isCliffWall(session, r - 1, c - 1)) return false;
      const infoE = getCliffColInfo(session, r, c + 1, theme);
      return Boolean(infoE && infoE.rFoot === info.rFoot);
    }
    if (isCliffWall(session, r, c + 1) || !isCliffWall(session, r, c - 1) || !isCliffWall(session, r - 1, c) || isCliffWall(session, r - 1, c + 1)) return false;
    const infoW = getCliffColInfo(session, r, c - 1, theme);
    return Boolean(infoW && infoW.rFoot === info.rFoot);
  }

  function drawCliffStrata(ctx, sx, sy, distS, faceH) {
    if (faceH < 3) return;
    // Assombrissement subtil vers la base pour donner du volume aux hautes falaises (sans trait horizontal parasite)
    if (distS === 0) {
      ctx.fillStyle = "rgba(18, 8, 10, 0.14)";
      ctx.fillRect(sx, sy + 18, T, T - 18);
    } else if (distS === 1) {
      ctx.fillStyle = "rgba(18, 8, 10, 0.07)";
      ctx.fillRect(sx, sy, T, T);
    }
  }

  function drawVolcanWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session) {
    const vb = WE.VOLCAN_BUILDINGS;
    if (session && isSolidDecor(session, r, c)) {
      drawStandingDecor(ctx, sx, sy, r, c, T_WALL, { session, t }, theme);
      if (vb && vb.drawNpcAt) vb.drawNpcAt(ctx, sx, sy, r, c, t, session);
      return true;
    }
    if (vb && vb.drawWallTile && vb.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session)) return true;
    if (session) {
      nW = isCliffWall(session, r - 1, c);
      sW = isCliffWall(session, r + 1, c);
      wW = isCliffWall(session, r, c - 1);
      eW = isCliffWall(session, r, c + 1);
    }
    const prof = getProf(theme);
    const h = tileHash(r, c, 409);
    const info = getCliffColInfo(session, r, c, theme);
    const infoW = (session && wW) ? getCliffColInfo(session, r, c - 1, theme) : null;
    const infoE = (session && eW) ? getCliffColInfo(session, r, c + 1, theme) : null;

    // Murs grotte sombre (Z2 Galeries Minières — hauteurs variées 2..3, bordure Sud sans mur retourné)
    if (prof.wall === "cave") {
      const col = (!wW) ? "l" : (!eW ? "r" : "c");
      const hcol = (!wW) ? "l" : (!eW ? "r" : "");
      if (info && info.faceH === 0) {
        if (!nW) {
          drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
          if (!spr(ctx, "v5.cwall_t" + hcol, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
        } else if (!spr(ctx, "v5.cwall_c", sx, sy, T, T)) {
          ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T);
        }
        drawWallDecor(ctx, sx, sy, r, c, t, theme, session);
        return true;
      }
      if (info && info.layer === "rock") {
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        if (!spr(ctx, "v5.cwall_foot_c", sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
        drawWallDecor(ctx, sx, sy, r, c, t, theme, session);
        return true;
      }
      const ds = info ? info.distS : (sW ? 2 : 0);
      const fh = info ? info.faceH : 2;
      if (!sW || ds === 0) {
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        if (!spr(ctx, "v5.cwall_foot_" + col, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
      } else if (ds < fh) {
        if (!spr(ctx, "v5.cwall_f" + hcol, sx, sy, T, T)) { ctx.fillStyle = "#5a4236"; ctx.fillRect(sx, sy, T, T); }
        if (ds >= 1 && fh >= 3) { ctx.fillStyle = "rgba(18, 10, 12, 0.14)"; ctx.fillRect(sx, sy, T, T); }
      } else if (ds === fh) {
        if (!spr(ctx, "v5.cwall_b" + hcol, sx, sy, T, T)) { ctx.fillStyle = "#3a2c24"; ctx.fillRect(sx, sy, T, T); }
      } else if (!nW) {
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        if (!spr(ctx, "v5.cwall_t" + hcol, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
      } else {
        if (!spr(ctx, "v5.cwall_" + col, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
      }
      drawWallDecor(ctx, sx, sy, r, c, t, theme, session);
      return true;
    }

    // Murs forteresse sombre (Z5 Citadelle, Z7 Cratère — hauteurs variées 2..4, bordure Sud sans mur retourné)
    if (prof.wall === "dungeon" || prof.wall === "forge") {
      const hcol = (!wW) ? "l" : (!eW ? "r" : "");
      if (info && info.faceH === 0) {
        if (!nW) {
          drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
          if (!spr(ctx, "v5.dwall_t" + hcol, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
        } else if (!spr(ctx, "v5.dwall_m" + hcol, sx, sy, T, T)) {
          ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T);
        }
        drawWallDecor(ctx, sx, sy, r, c, t, theme, session);
        return true;
      }
      const ds = info ? info.distS : (sW ? 2 : 0);
      const fh = info ? info.faceH : 2;
      if (!sW || ds === 0) {
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        if (!spr(ctx, "v5.dwall_b" + hcol, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
      } else if (ds < fh) {
        if (!spr(ctx, "v5.dwall_f" + hcol, sx, sy, T, T)) { ctx.fillStyle = "#4d3a31"; ctx.fillRect(sx, sy, T, T); }
        if (theme === "volcan_citadelle" && hcol === "" && ds === 1 && (h % 4) === 0) {
          sprClean(ctx, (h & 8) ? "v5.dwin_a" : ((h & 16) ? "v5.dwin_b" : "v5.dwin_c"), sx + 4, sy + 2, 24, 24);
        }
        if (fh >= 3 && ds >= 2) { ctx.fillStyle = "rgba(14, 8, 12, 0.16)"; ctx.fillRect(sx, sy, T, T); }
      } else if (ds === fh) {
        if (!spr(ctx, "v5.dwall_l" + hcol, sx, sy, T, T)) { ctx.fillStyle = "#413028"; ctx.fillRect(sx, sy, T, T); }
      } else if (!nW) {
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        if (!spr(ctx, "v5.dwall_t" + hcol, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
      } else {
        if (!spr(ctx, "v5.dwall_m" + hcol, sx, sy, T, T)) { ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T); }
      }
      drawWallDecor(ctx, sx, sy, r, c, t, theme, session);
      return true;
    }

    // Falaises extérieures 4x5 multi-hauteurs (cliff_ochre, cliff_ash, cliff_basalt)
    const cp = prof.wall;
    const isAsh = (cp === "cliff_ash");
    const rockList = isAsh ? ROCKS_ASH : ROCKS;
    const boulderList = isAsh ? BOULDERS_ASH : BOULDERS;
    const nwW = !session || isCliffWall(session, r - 1, c - 1);
    const neW = !session || isCliffWall(session, r - 1, c + 1);
    const swW = !session || isCliffWall(session, r + 1, c - 1);
    const seW = !session || isCliffWall(session, r + 1, c + 1);
    const isEdge = !nW || !sW || !wW || !eW;
    if (isEdge) drawVolcanFloor(ctx, sx, sy, r, c, theme, session);

    // Blocs isolés 1x1 ou bandes fines de 1 case : rochers/boulders adaptés à la palette
    if ((!nW && !sW) || (!wW && !eW)) {
      if (!nW && !sW && !wW && !eW) {
        drawShadow(ctx, sx + 16, sy + 26, 13, 5, 0.34);
        const bk = boulderList[h % boulderList.length];
        const wide = bk.endsWith("_d") || bk.endsWith("_e");
        if (!sprClean(ctx, bk, wide ? sx - 6 : sx - 2, sy - 4, wide ? 44 : 36, 36)) {
          ctx.fillStyle = prof.wc; ctx.fillRect(sx + 4, sy + 6, T - 8, T - 10);
        }
      } else {
        drawShadow(ctx, sx + 16, sy + 26, 11, 4.5, 0.32);
        if (!sprClean(ctx, rockList[h % rockList.length], sx + 1, sy, T - 2, T - 2)) {
          ctx.fillStyle = prof.wc; ctx.fillRect(sx + 3, sy + 4, T - 6, T - 8);
        }
      }
      drawWallDecor(ctx, sx, sy, r, c, t, theme, session);
      return true;
    }

    const layer = info ? info.layer : (!sW ? "base" : (!nW ? "top" : "plat"));
    const faceH = info ? info.faceH : 2;
    const distS = info ? info.distS : 0;
    const mid = ((h + Math.max(0, distS)) & 1) ? "1" : "0";
    let suf;

    if (layer === "base" || layer === "rock") {
      if (isCliffBevelFoot(session, r, c, info, "l", theme)) suf = "dbl";
      else if (isCliffBevelFoot(session, r, c, info, "r", theme)) suf = "dbr";
      else suf = (!wW) ? "bl" : (!eW ? "br" : ("b" + mid));
    } else if (layer === "face") {
      suf = (!wW) ? "fl" : (!eW ? "fr" : ("f" + mid));
    } else if (layer === "lip") {
      suf = (!wW) ? "ll" : (!eW ? "lr" : ("l" + mid));
    } else if (layer === "top") {
      if (!wW && eW && sW && !swW && seW && (!infoE || infoE.layer === "top")) suf = "ctl";
      else if (!eW && wW && sW && !seW && swW && (!infoW || infoW.layer === "top")) suf = "ctr";
      else suf = (!wW) ? "tl" : (!eW ? "tr" : ("t" + mid));
    } else {
      suf = (!wW) ? "ml" : (!eW ? "mr" : ("m" + mid));
    }

    // Fond de raccord doux derrière les coins arrondis/biseautés
    if (suf === "ctl" || suf === "ctr" || suf === "dbl" || suf === "dbr") {
      drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
    }
    if (!spr(ctx, `v5.${cp}_${suf}`, sx, sy, T, T)) {
      ctx.fillStyle = prof.wc; ctx.fillRect(sx, sy, T, T);
    }

    // Assombrissement progressif sur les hautes falaises (h >= 3)
    if (layer === "base" || layer === "face") {
      drawCliffStrata(ctx, sx, sy, distS, faceH);
    }

    // Habillage discret des grands plateaux profonds (jamais sur un bord)
    if (layer === "plat" && wW && eW && nW && sW && nwW && neW && swW && seW &&
        infoW && infoW.layer === "plat" && infoE && infoE.layer === "plat") {
      if ((h % 13) === 0) sprClean(ctx, PEBBLES[h % PEBBLES.length], sx + 6, sy + 6, 20, 20);
      else if ((h % 29) === 0) sprClean(ctx, rockList[h % rockList.length], sx + 4, sy + 4, 24, 24);
    }

    drawWallDecor(ctx, sx, sy, r, c, t, theme, session);
    return true;
  }

  /* 7. ZONES DE RENCONTRES (T_GRASS) : CROÛTE DE BASALTE & FISSURES DE BRAISE */
  const CRUST_PAL = {
    warm:     { rim: "rgba(24,12,12,0.34)", base: "#322121", slab: "#432d2d", hi: "#604340", crack: "#1a0e10", ember: "249,115,22", core: "254,215,102", ash: "205,186,178", useAshPeb: false, useCrackPlate: false },
    ash:      { rim: "rgba(32,20,22,0.32)", base: "#433234", slab: "#574244", hi: "#7b6262", crack: "#24171a", ember: "251,146,60", core: "254,240,138", ash: "225,212,208", useAshPeb: true,  useCrackPlate: false },
    cave:     { rim: "rgba(14,10,12,0.38)", base: "#2c211e", slab: "#3d2f2a", hi: "#59463e", crack: "#160e0d", ember: "249,115,22", core: "253,224,71",  ash: "185,170,162", useAshPeb: false, useCrackPlate: true  },
    obsidian: { rim: "rgba(14,6,10,0.40)",  base: "#271b1e", slab: "#38272b", hi: "#543d42", crack: "#13090c", ember: "255,102,32", core: "254,232,120", ash: "198,180,176", useAshPeb: false, useCrackPlate: true  }
  };
  function getCrustPal(theme) {
    if (theme === "volcan_fumeurs") return CRUST_PAL.ash;
    if (theme === "volcan_galeries") return CRUST_PAL.cave;
    if (theme === "volcan_faille" || theme === "volcan_citadelle" || theme === "volcan_crete" || theme === "volcan_cratere") return CRUST_PAL.obsidian;
    return CRUST_PAL.warm;
  }
  const clampA = v => Math.max(0, Math.min(1, v));

  function getCrustBounds(r, c, session) {
    const nG = session ? isCrust(session, r - 1, c) : false;
    const sG = session ? isCrust(session, r + 1, c) : false;
    const wG = session ? isCrust(session, r, c - 1) : false;
    const eG = session ? isCrust(session, r, c + 1) : false;
    const h = tileHash(r, c, 701);
    const mt = nG ? 0 : (3 + (h % 3));
    const mb = sG ? 0 : (3 + ((h >> 2) % 3));
    const ml = wG ? 0 : (3 + ((h >> 4) % 3));
    const mr = eG ? 0 : (3 + ((h >> 6) % 3));
    return { nG, sG, wG, eG, mt, mb, ml, mr, h };
  }

  function fillCrustPoly(ctx, sx, sy, ml, mt, w, h, cTL, cTR, cBR, cBL) {
    ctx.beginPath();
    ctx.moveTo(sx + ml + cTL, sy + mt);
    ctx.lineTo(sx + ml + w - cTR, sy + mt);
    ctx.lineTo(sx + ml + w, sy + mt + cTR);
    ctx.lineTo(sx + ml + w, sy + mt + h - cBR);
    ctx.lineTo(sx + ml + w - cBR, sy + mt + h);
    ctx.lineTo(sx + ml + cBL, sy + mt + h);
    ctx.lineTo(sx + ml, sy + mt + h - cBL);
    ctx.lineTo(sx + ml, sy + mt + cTL);
    ctx.closePath();
    ctx.fill();
  }

  function drawBasaltSlab(ctx, x, y, w, h, pal) {
    ctx.fillStyle = pal.crack;
    ctx.fillRect(x, y + 1, w, h);
    ctx.fillStyle = pal.slab;
    ctx.fillRect(x, y, w, h - 1);
    ctx.fillStyle = pal.hi;
    ctx.fillRect(x + 1, y, Math.max(2, w - 2), 1);
    ctx.fillRect(x, y + 1, 1, Math.max(1, h - 3));
  }

  function drawVolcanBasaltCrustBase(ctx, sx, sy, r, c, theme, session) {
    drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
    const pal = getCrustPal(theme);
    const b = getCrustBounds(r, c, session);
    const ix = b.ml, iy = b.mt, iw = T - b.ml - b.mr, ih = T - b.mt - b.mb;
    const hasOpen = !b.nG || !b.sG || !b.wG || !b.eG;
    const cTL = (!b.nG && !b.wG) ? 4 : 0;
    const cTR = (!b.nG && !b.eG) ? 4 : 0;
    const cBR = (!b.sG && !b.eG) ? 4 : 0;
    const cBL = (!b.sG && !b.wG) ? 4 : 0;
    if (hasOpen) {
      ctx.fillStyle = pal.rim;
      const rx = b.wG ? ix : Math.max(0, ix - 2);
      const ry = b.nG ? iy : Math.max(0, iy - 2);
      const rw = iw + (b.wG ? 0 : 2) + (b.eG ? 0 : 2);
      const rh = ih + (b.nG ? 0 : 2) + (b.sG ? 0 : 2);
      fillCrustPoly(ctx, sx, sy, rx, ry, Math.min(T - rx, rw), Math.min(T - ry, rh), cTL, cTR, cBR, cBL);
    }
    ctx.fillStyle = pal.base;
    fillCrustPoly(ctx, sx, sy, ix, iy, iw, ih, cTL, cTR, cBR, cBL);

    // 2 à 3 plaques de basalte biseautées à l'intérieur des marges
    const v = b.h & 3;
    if (v === 0) {
      drawBasaltSlab(ctx, sx + ix + 2, sy + iy + 2, Math.max(6, iw - 14), Math.max(5, Math.floor(ih * 0.44)), pal);
      drawBasaltSlab(ctx, sx + ix + 10, sy + iy + Math.floor(ih * 0.50), Math.max(6, iw - 13), Math.max(5, ih - Math.floor(ih * 0.50) - 2), pal);
    } else if (v === 1) {
      drawBasaltSlab(ctx, sx + ix + 3, sy + iy + 2, Math.max(6, Math.floor(iw * 0.48)), Math.max(6, ih - 10), pal);
      drawBasaltSlab(ctx, sx + ix + Math.floor(iw * 0.54), sy + iy + 4, Math.max(5, iw - Math.floor(iw * 0.54) - 2), Math.max(6, ih - 8), pal);
    } else if (v === 2) {
      drawBasaltSlab(ctx, sx + ix + 2, sy + iy + 3, Math.max(8, iw - 6), Math.max(5, Math.floor(ih * 0.36)), pal);
      drawBasaltSlab(ctx, sx + ix + 3, sy + iy + Math.floor(ih * 0.48), 9, 8, pal);
      drawBasaltSlab(ctx, sx + ix + iw - 12, sy + iy + Math.floor(ih * 0.46), 9, 9, pal);
    } else {
      drawBasaltSlab(ctx, sx + ix + 5, sy + iy + 2, Math.max(6, iw - 10), Math.max(5, ih - 13), pal);
      drawBasaltSlab(ctx, sx + ix + 2, sy + iy + ih - 10, Math.max(6, iw - 6), 8, pal);
    }

    // Texture réelle issue du tileset (dalle craquelée ou caillou volcanique)
    const mod = b.h % 3;
    if (mod === 0) {
      const sz = Math.max(14, Math.min(20, Math.min(iw, ih) - 2));
      const ox = sx + ix + Math.round((iw - sz) * 0.5);
      const oy = sy + iy + Math.round((ih - sz) * 0.5);
      if (pal.useCrackPlate) {
        ctx.save(); ctx.globalAlpha = 0.70;
        sprClean(ctx, CRACK_PLATES[b.h % CRACK_PLATES.length], ox, oy, sz, sz);
        ctx.restore();
      } else {
        sprClean(ctx, CRUST_SLABS[b.h % CRUST_SLABS.length], ox, oy, sz, sz);
      }
    } else if (mod === 1) {
      const pebs = pal.useAshPeb ? PEBBLES_ASH : PEBBLES;
      sprClean(ctx, pebs[(b.h >> 2) % pebs.length], sx + ix + 3 + (b.h % 5), sy + iy + 3 + ((b.h >> 3) % 5), 16, 16);
    }
  }

  function fissureSegs(ctx, segs, x0, y0, x1, y1, color, lw) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i];
      ctx.moveTo(Math.max(x0, Math.min(x1, s[0])), Math.max(y0, Math.min(y1, s[1])));
      ctx.lineTo(Math.max(x0, Math.min(x1, s[2])), Math.max(y0, Math.min(y1, s[3])));
    }
    ctx.stroke();
  }

  function drawVolcanEmberFissures(ctx, sx, sy, r, c, t, pDx, pDy, pMoving, theme, session) {
    const pal = getCrustPal(theme);
    const b = getCrustBounds(r, c, session);
    const x0 = sx + b.ml + 2, y0 = sy + b.mt + 2, x1 = sx + T - b.mr - 2, y1 = sy + T - b.mb - 2;
    const cx = sx + 16, cy = sy + 16;
    const p = osc(t, 2.3, r * 0.85 + c * 1.15);
    const dist = Math.hypot(pDx || 0, pDy || 0);
    const heat = dist < 1.15 ? (1 - dist / 1.15) * (pMoving ? 0.42 : 0.22) : 0;

    // 4 motifs de fissures brisées pixel-art
    const v = b.h & 3;
    const segs = [];
    if (v === 0) {
      segs.push([cx - 7, cy - 6, cx - 1, cy - 1], [cx - 1, cy - 1, cx + 8, cy - 5], [cx - 1, cy - 1, cx + 2, cy + 8]);
    } else if (v === 1) {
      segs.push([cx - 8, cy - 5, cx - 2, cy - 3], [cx - 2, cy - 3, cx + 1, cy + 2], [cx + 1, cy + 2, cx + 8, cy + 6]);
    } else if (v === 2) {
      segs.push([cx - 8, cy - 2, cx - 2, cy - 5], [cx - 2, cy - 5, cx + 3, cy + 3], [cx + 3, cy + 3, cx + 8, cy + 1]);
    } else {
      segs.push([cx - 1, cy - 7, cx + 1, cy + 1], [cx + 1, cy + 1, cx - 2, cy + 7], [cx + 1, cy + 1, cx + 7, cy + 2]);
    }
    // Raccords symétriques déterministes vers les tuiles T_GRASS voisines
    if (b.nG && ((tileHash(r - 1, c, 709) + tileHash(r, c, 709)) & 1) === 0) segs.push([cx, sy, cx + (v & 1 ? 1 : -1), cy - 4]);
    if (b.sG && ((tileHash(r, c, 709) + tileHash(r + 1, c, 709)) & 1) === 0) segs.push([cx, cy + 4, cx, sy + T]);
    if (b.wG && ((tileHash(r, c - 1, 719) + tileHash(r, c, 719)) & 1) === 0) segs.push([sx, cy, cx - 4, cy]);
    if (b.eG && ((tileHash(r, c, 719) + tileHash(r, c + 1, 719)) & 1) === 0) segs.push([cx + 4, cy, sx + T, cy]);

    const ex0 = b.wG ? sx : x0, ey0 = b.nG ? sy : y0, ex1 = b.eG ? sx + T : x1, ey1 = b.sG ? sy + T : y1;
    ctx.save();
    ctx.lineCap = "square";
    fissureSegs(ctx, segs, ex0, ey0, ex1, ey1, `rgba(${pal.ember},${clampA(0.14 + 0.12 * p + heat * 0.24).toFixed(2)})`, 4);
    fissureSegs(ctx, segs, ex0, ey0, ex1, ey1, pal.crack, 2);
    fissureSegs(ctx, segs, ex0, ey0, ex1, ey1, `rgba(${pal.ember},${clampA(0.56 + 0.30 * p + heat * 0.30).toFixed(2)})`, 1.3);
    ctx.restore();

    // Nœuds brûlants dorés aux jonctions
    ctx.fillStyle = `rgba(${pal.core},${clampA(0.45 + 0.40 * p + heat * 0.35).toFixed(2)})`;
    ctx.fillRect(Math.round(cx - 1), Math.round(cy - 1), 2, 2);
    if (v === 0 || v === 3) ctx.fillRect(Math.round(cx + 3), Math.round(cy + 1), 2, 2);

    // Minuscule flammèche montante sur ~35 % des tuiles
    if ((b.h % 3) === 0) {
      const cyc = ((t || 0) * 0.55 + (b.h % 17) * 0.19) % 1;
      const fx = Math.round(cx - 5 + ((b.h >> 3) % 11) + Math.sin(cyc * 6.2 + b.h) * 2);
      const fy = Math.round(cy + 2 - cyc * 8);
      const fa = (1 - cyc) * (0.65 + 0.35 * p);
      ctx.fillStyle = `rgba(${pal.ember},${fa.toFixed(2)})`;
      ctx.fillRect(fx, fy, 2, 2);
      ctx.fillStyle = `rgba(${pal.core},${(fa * 0.9).toFixed(2)})`;
      ctx.fillRect(fx, fy, 1, 1);
    }
    return true;
  }

  function drawVolcanFootstepAsh(ctx, sx, sy, r, c, t, pDx, pDy, pMoving, theme) {
    const pal = getCrustPal(theme);
    const fx = sx + 16 + Math.max(-10, Math.min(10, (pDx || 0) * 12));
    const fy = sy + 24 + Math.max(-6, Math.min(5, (pDy || 0) * 8));
    const ph = (t || 0) * 3.8 + r * 0.7 + c * 1.1;

    drawGlow(ctx, fx, fy, pMoving ? 13 : 9, pal.ember, pMoving ? 0.16 : 0.10);
    if (pMoving) {
      const tx = -Math.sign(pDx || 0) * 3;
      for (let i = 0; i < 4; i++) {
        const cyc = (ph * 0.45 + i * 0.25) % 1;
        const ax = Math.round(fx + tx * cyc - 7 + i * 5 + Math.sin(cyc * 5 + i) * 2);
        const ay = Math.round(fy - cyc * 8 + (i & 1));
        ctx.fillStyle = `rgba(${pal.ash},${((1 - cyc) * 0.56).toFixed(2)})`;
        ctx.fillRect(ax, ay, i === 1 ? 4 : 3, 3);
      }
      for (let j = 0; j < 2; j++) {
        const cyc = (ph * 0.6 + j * 0.5) % 1;
        const ex = Math.round(fx + tx * cyc + (j === 0 ? -5 : 5));
        const ey = Math.round(fy - 2 - cyc * 11);
        ctx.fillStyle = `rgba(${pal.ember},${((1 - cyc) * 0.90).toFixed(2)})`;
        ctx.fillRect(ex, ey, 2, 2);
        ctx.fillStyle = `rgba(${pal.core},${((1 - cyc) * 0.92).toFixed(2)})`;
        ctx.fillRect(ex, ey, 1, 1);
      }
    } else {
      const cyc = (ph * 0.24) % 1;
      ctx.fillStyle = `rgba(${pal.ash},${((1 - cyc) * 0.34).toFixed(2)})`;
      ctx.fillRect(Math.round(fx - 4 + Math.sin(ph) * 2), Math.round(fy - cyc * 5), 3, 2);
      ctx.fillRect(Math.round(fx + 3), Math.round(fy - 2 - ((cyc + 0.5) % 1) * 4), 2, 2);
      const sp = (ph * 0.35) % 1;
      ctx.fillStyle = `rgba(${pal.core},${((1 - sp) * 0.72).toFixed(2)})`;
      ctx.fillRect(Math.round(fx + 2), Math.round(fy - 3 - sp * 7), 1, 1);
    }
    return true;
  }

  /* 8. MARQUEURS DE PASSAGE DISCRETS & ÉLÉGANTS */
  function drawPassageMarker(ctx, sx, sy, r, c, t, session, extra) {
    const p = osc(t, 3.8, r * 0.7 + c * 0.9);
    const psg = extra && extra.psgInfo;
    const kind = (psg && psg.kind) || (extra && extra.pKind) || "";
    if (session && session.areaId === "volcan_forgerons" && r === 12) {
      ctx.fillStyle = `rgba(255, 196, 86, ${(0.12 + 0.10 * p).toFixed(2)})`;
      ctx.fillRect(sx + 2, sy + 20, T - 4, T - 20);
      return true;
    }
    if (session && session.areaId === "volcan_forge" && r === 20) {
      ctx.fillStyle = `rgba(255, 210, 110, ${(0.16 + 0.12 * p).toFixed(2)})`;
      ctx.fillRect(sx + 2, sy + 18, T - 4, 12);
      return true;
    }
    // Petit chevron directionnel discret au lieu d'un carré fluo
    const isCenter = Boolean(psg && psg.id && psg.id.endsWith("_1"));
    const baseA = isCenter ? (0.34 + 0.22 * p) : (0.12 + 0.08 * p);
    const col = (kind === "mine_entry" || kind === "mine_exit") ? "196,181,253" :
                (kind === "boss_gate" || kind === "gate_boss") ? "251,113,133" : "251,191,36";
    ctx.fillStyle = `rgba(${col}, ${(baseA * 0.45).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(sx + 16, sy + 16, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isCenter) {
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.45 + 0.35 * p).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const oy = Math.sin((t || 0) * 4.5) * 1.6;
      if (r <= 2) { ctx.moveTo(sx + 10, sy + 19 + oy); ctx.lineTo(sx + 16, sy + 12 + oy); ctx.lineTo(sx + 22, sy + 19 + oy); }
      else if (c <= 2) { ctx.moveTo(sx + 19 + oy, sy + 10); ctx.lineTo(sx + 12 + oy, sy + 16); ctx.lineTo(sx + 19 + oy, sy + 22); }
      else if (c >= (session.mapSize || 38) - 3) { ctx.moveTo(sx + 13 - oy, sy + 10); ctx.lineTo(sx + 20 - oy, sy + 16); ctx.lineTo(sx + 13 - oy, sy + 22); }
      else { ctx.moveTo(sx + 10, sy + 13 - oy); ctx.lineTo(sx + 16, sy + 20 - oy); ctx.lineTo(sx + 22, sy + 13 - oy); }
      ctx.stroke();
    }
    return true;
  }

  /* 9. RAILS AUTO-CONNECTÉS, DALLES RUNIQUES & TOUS LES DÉCORS DE SOL */
  function drawRailBuffer(ctx, sx, sy, side) {
    // Heurtoir/butoir compact bois & fer côté terminus fermé
    if (side === "w" || side === "e") {
      const bx = side === "w" ? sx + 1 : sx + 23;
      ctx.fillStyle = "rgba(12,6,10,0.34)";
      ctx.fillRect(bx - 1, sy + 24, 10, 4);
      ctx.fillStyle = "#2a1912";
      ctx.fillRect(bx, sy + 4, 8, 23);
      ctx.fillStyle = "#6e4427";
      ctx.fillRect(bx + 1, sy + 5, 6, 21);
      ctx.fillStyle = "#9a653c";
      ctx.fillRect(bx + 1, sy + 5, 2, 20);
      ctx.fillStyle = "#7c748c";
      ctx.fillRect(bx, sy + 6, 8, 3);
      ctx.fillRect(bx, sy + 20, 8, 3);
      ctx.fillStyle = "#b4acc4";
      ctx.fillRect(bx + 1, sy + 6, 2, 2);
      ctx.fillRect(bx + 1, sy + 20, 2, 2);
    } else {
      const by = side === "n" ? sy + 1 : sy + 23;
      ctx.fillStyle = "rgba(12,6,10,0.34)";
      ctx.fillRect(sx + 4, by + 6, 24, 4);
      ctx.fillStyle = "#2a1912";
      ctx.fillRect(sx + 4, by, 24, 8);
      ctx.fillStyle = "#6e4427";
      ctx.fillRect(sx + 5, by + 1, 22, 6);
      ctx.fillStyle = "#9a653c";
      ctx.fillRect(sx + 5, by + 1, 22, 2);
      ctx.fillStyle = "#7c748c";
      ctx.fillRect(sx + 6, by, 3, 8);
      ctx.fillRect(sx + 23, by, 3, 8);
    }
  }

  function drawRailAt(ctx, sx, sy, r, c, rails, tile) {
    let has = false, nR = false, sR = false, wR = false, eR = false;
    for (let i = 0; i < rails.length; i++) {
      const rl = rails[i];
      if (rl.x === c && rl.y === r) has = true;
      else if (rl.x === c && rl.y === r - 1) nR = true;
      else if (rl.x === c && rl.y === r + 1) sR = true;
      else if (rl.x === c - 1 && rl.y === r) wR = true;
      else if (rl.x === c + 1 && rl.y === r) eR = true;
    }
    if (!has) return;
    const deg = (nR ? 1 : 0) + (sR ? 1 : 0) + (wR ? 1 : 0) + (eR ? 1 : 0);
    if (deg === 4) {
      sprClean(ctx, "v5.rail_x", sx, sy, T, T);
    } else if (deg === 3) {
      if (wR && eR) {
        sprClean(ctx, "v5.rail_h", sx, sy, T, T);
        ctx.save(); ctx.beginPath(); ctx.rect(sx, nR ? sy : sy + 16, T, 16); ctx.clip();
        sprClean(ctx, "v5.rail_v", sx, sy, T, T); ctx.restore();
      } else {
        sprClean(ctx, "v5.rail_v", sx, sy, T, T);
        ctx.save(); ctx.beginPath(); ctx.rect(wR ? sx : sx + 16, sy, 16, T); ctx.clip();
        sprClean(ctx, "v5.rail_h", sx, sy, T, T); ctx.restore();
      }
      ctx.fillStyle = "#9d94b2";
      ctx.fillRect(sx + 5, sy + 5, 4, 4); ctx.fillRect(sx + 23, sy + 5, 4, 4);
      ctx.fillRect(sx + 5, sy + 20, 4, 4); ctx.fillRect(sx + 23, sy + 20, 4, 4);
    } else if (sR && eR) sprClean(ctx, "v5.rail_tl", sx, sy, T, T);
    else if (sR && wR) sprClean(ctx, "v5.rail_tr", sx, sy, T, T);
    else if (nR && eR) sprClean(ctx, "v5.rail_bl", sx, sy, T, T);
    else if (nR && wR) sprClean(ctx, "v5.rail_br", sx, sy, T, T);
    else if (deg === 1) {
      if (tile === T_PASSAGE) {
        sprClean(ctx, (nR || sR) ? "v5.rail_v" : "v5.rail_h", sx, sy, T, T);
      } else if (eR) {
        sprClean(ctx, "v5.rail_end_w", sx, sy, T, T); drawRailBuffer(ctx, sx, sy, "w");
      } else if (wR) {
        sprClean(ctx, "v5.rail_end_e", sx, sy, T, T); drawRailBuffer(ctx, sx, sy, "e");
      } else if (sR) {
        sprClean(ctx, "v5.rail_end_n", sx, sy, T, T); drawRailBuffer(ctx, sx, sy, "n");
      } else {
        sprClean(ctx, "v5.rail_end_s", sx, sy, T, T); drawRailBuffer(ctx, sx, sy, "s");
      }
    } else if (nR || sR) sprClean(ctx, "v5.rail_v", sx, sy, T, T);
    else sprClean(ctx, "v5.rail_h", sx, sy, T, T);
  }

  function drawHorizMinecart(ctx, sx, sy, t, idx) {
    const x = Math.round(sx), y = Math.round(sy);
    // Ombre douce sous le châssis, calée sur les rails
    ctx.fillStyle = "rgba(12,6,10,0.40)";
    ctx.fillRect(x + 3, y + 24, 26, 4);
    // Roues fer cerclées posées sur les rails (y+21..27)
    for (const wx of [x + 6, x + 20]) {
      ctx.fillStyle = "#241e2e"; ctx.fillRect(wx, y + 21, 6, 6);
      ctx.fillStyle = "#7b728c"; ctx.fillRect(wx + 1, y + 22, 4, 4);
      ctx.fillStyle = "#b8b0c8"; ctx.fillRect(wx + 2, y + 23, 2, 2);
    }
    // Minerai sombre & petites braises qui luisent
    ctx.fillStyle = "#2a2026";
    ctx.fillRect(x + 5, y + 4, 22, 6);
    ctx.fillRect(x + 8, y + 2, 16, 4);
    const p = osc(t, 3.6, idx * 1.7);
    ctx.fillStyle = `rgba(249,115,22,${(0.68 + 0.28 * p).toFixed(2)})`;
    ctx.fillRect(x + 10, y + 4, 3, 2);
    ctx.fillRect(x + 17, y + 3, 3, 2);
    ctx.fillStyle = `rgba(254,240,138,${(0.55 + 0.35 * p).toFixed(2)})`;
    ctx.fillRect(x + 14, y + 5, 2, 2);
    // Caisse métallique gris-violet assortie aux rails fdr_caves + renforts bois
    ctx.fillStyle = "#282232"; ctx.fillRect(x + 2, y + 7, 28, 16);
    ctx.fillStyle = "#5a5368"; ctx.fillRect(x + 3, y + 9, 26, 12);
    ctx.fillStyle = "#363042"; ctx.fillRect(x + 3, y + 18, 26, 3);
    ctx.fillStyle = "#8c84a0"; ctx.fillRect(x + 2, y + 7, 28, 3);
    ctx.fillStyle = "#6e4427";
    ctx.fillRect(x + 3, y + 10, 4, 10);
    ctx.fillRect(x + 14, y + 10, 4, 10);
    ctx.fillRect(x + 25, y + 10, 4, 10);
    ctx.fillStyle = "#9a653c";
    ctx.fillRect(x + 4, y + 10, 1, 9);
    ctx.fillRect(x + 15, y + 10, 1, 9);
    ctx.fillRect(x + 26, y + 10, 1, 9);
    // Tampons/crochets latéraux
    ctx.fillStyle = "#3b3448";
    ctx.fillRect(x + 1, y + 19, 2, 3);
    ctx.fillRect(x + 29, y + 19, 2, 3);
  }

  function isCartHoriz(m, rails) {
    if (m.dir === "h") return true;
    if (m.dir === "v") return false;
    if (!rails) return false;
    let h = false, v = false;
    for (let i = 0; i < rails.length; i++) {
      const rl = rails[i];
      if (rl.y === m.y && Math.abs(rl.x - m.x) === 1) h = true;
      else if (rl.x === m.x && Math.abs(rl.y - m.y) === 1) v = true;
    }
    return h && !v;
  }

  function drawStandingDecor(ctx, sx, sy, r, c, tile, rc, theme) {
    const session = rc && rc.session;
    const t = (rc && rc.t) || 0;
    const lm = session && session.landmarks;
    if (!lm) return;
    const f4 = getLavaF(t), f8 = getBrazF(t);

    if (lm.minecarts) {
      for (let i = 0; i < lm.minecarts.length; i++) {
        const m = lm.minecarts[i];
        if (m.x === c && m.y === r) {
          if (isCartHoriz(m, lm.mineRails)) drawHorizMinecart(ctx, sx, sy, t, i);
          else {
            drawShadow(ctx, sx + 16, sy + 27, 12, 4.5, 0.36);
            sprClean(ctx, "v5.minecart", sx + 1, sy - 2, 30, 30);
          }
        }
      }
    }
    if (lm.fences) {
      for (let i = 0; i < lm.fences.length; i++) {
        const fn = lm.fences[i];
        if (fn.x === c && fn.y === r) {
          let hasW = false, hasE = false, hasS = false;
          for (let j = 0; j < lm.fences.length; j++) {
            const o = lm.fences[j];
            if (o.y === r && o.x === c - 1) hasW = true;
            else if (o.y === r && o.x === c + 1) hasE = true;
            else if (o.x === c && o.y === r + 1) hasS = true;
          }
          let fk = "sfence_p";
          if (hasW && hasE) fk = "sfence_h";
          else if (hasE && hasS) fk = "sfence_tl";
          else if (hasW && hasS) fk = "sfence_tr";
          else if (hasE) fk = "sfence_bl";
          else if (hasW) fk = "sfence_br";
          else if (hasS) fk = "sfence_v";
          drawShadow(ctx, sx + 16, sy + 27, 11, 3.6, 0.28);
          sprClean(ctx, "v5." + fk, sx, sy - 2, T, T);
        }
      }
    }
    if (lm.props) {
      for (let i = 0; i < lm.props.length; i++) {
        const pr = lm.props[i];
        if (pr.x === c && pr.y === r) {
          const k = "v5." + pr.kind;
          const dw = pr.w || 28, dh = pr.h || 28;
          const ox = pr.ox !== undefined ? pr.ox : Math.round((T - dw) / 2);
          const oy = pr.oy !== undefined ? pr.oy : Math.round(T - dh - 2);
          drawShadow(ctx, sx + 16, sy + 27, Math.min(18, dw * 0.42), 4.5, 0.32);
          sprClean(ctx, k, sx + ox, sy + oy, dw, dh);
        }
      }
    }
    if (lm.steles) {
      for (let i = 0; i < lm.steles.length; i++) {
        const st = lm.steles[i];
        if (st.x === c && st.y === r) {
          drawShadow(ctx, sx + 16, sy + 28, 10, 4, 0.36);
          sprClean(ctx, "v5." + (st.kind || "stele_a"), sx + 4, sy - 16, 24, 46);
        }
      }
    }
    if (lm.pillars) {
      for (let i = 0; i < lm.pillars.length; i++) {
        const pl = lm.pillars[i];
        if (pl.x === c && pl.y === r) {
          drawShadow(ctx, sx + 16, sy + 28, 11, 4.5, 0.38);
          sprClean(ctx, "v5." + (pl.kind || "dpillar"), sx + 3, sy - 20, 26, 50);
        }
      }
    }
    if (lm.lanterns) {
      for (let i = 0; i < lm.lanterns.length; i++) {
        const ln = lm.lanterns[i];
        if (ln.x === c && ln.y === r) {
          drawShadow(ctx, sx + (ln.kind === "lantern_r" ? 24 : 8), sy + 27, 8, 3.4, 0.30);
          sprClean(ctx, "v5." + (ln.kind || "lantern_l"), sx - 2, sy - 6, 36, 36);
        }
      }
    }
    if (lm.braziers) {
      for (let i = 0; i < lm.braziers.length; i++) {
        const b = lm.braziers[i];
        if (b.x === c && b.y === r) {
          drawShadow(ctx, sx + 16, sy + 28, 10, 4, 0.36);
          sprClean(ctx, "v5.brazier_" + ((f8 + i) & 7), sx + 2, sy - 18, 28, 48);
        }
      }
    }
    if (lm.torches) {
      for (let i = 0; i < lm.torches.length; i++) {
        const tr = lm.torches[i];
        if (tr.x === c && tr.y === r) {
          drawShadow(ctx, sx + 16, sy + 28, 8, 3.5, 0.32);
          sprClean(ctx, "v5.dtorch_" + ((f8 + i) & 7), sx + 4, sy - 20, 24, 50);
        }
      }
    }
    if (lm.banners) {
      for (let i = 0; i < lm.banners.length; i++) {
        const bn = lm.banners[i];
        if (bn.x === c && bn.y === r) {
          drawShadow(ctx, sx + 16, sy + 28, 8, 3.5, 0.30);
          sprClean(ctx, "v5.banner_" + (bn.idx !== undefined ? bn.idx : (i & 3)), sx + 2, sy - 20, 28, 50);
        }
      }
    }
    if (lm.tatteredBanners) {
      for (let i = 0; i < lm.tatteredBanners.length; i++) {
        const bn = lm.tatteredBanners[i];
        if (bn.x === c && bn.y === r) {
          drawShadow(ctx, sx + 16, sy + 28, 8, 3.5, 0.30);
          sprClean(ctx, "v5.banner_t" + (bn.idx !== undefined ? bn.idx : (i & 3)), sx + 2, sy - 20, 28, 50);
        }
      }
    }
    if (lm.orbs) {
      for (let i = 0; i < lm.orbs.length; i++) {
        const ob = lm.orbs[i];
        if (ob.x === c && ob.y === r) {
          drawShadow(ctx, sx + 16, sy + 28, 10, 4, 0.36);
          sprClean(ctx, "v5.orb_fire", sx + 2, sy - 22, 28, 52);
        }
      }
    }
    if (lm.crystals) {
      for (let i = 0; i < lm.crystals.length; i++) {
        const cr = lm.crystals[i];
        if (cr.x === c && cr.y === r) {
          drawShadow(ctx, sx + 16, sy + 28, 10, 4, 0.34);
          sprClean(ctx, "v5.crystal_" + ((f8 + i) & 7), sx + 2, sy - 18, 28, 48);
        }
      }
    }
    if (lm.boulders) {
      for (let i = 0; i < lm.boulders.length; i++) {
        const bd = lm.boulders[i];
        if (bd.x === c && bd.y === r) {
          drawShadow(ctx, sx + 16, sy + 28, 18, 6, 0.34);
          sprClean(ctx, "v5." + bd.kind, sx - 8, sy - 14, 48, 48);
        }
      }
    }
    if (lm.volcanoCones) {
      for (let i = 0; i < lm.volcanoCones.length; i++) {
        const vc = lm.volcanoCones[i];
        if (vc.x === c && vc.y === r) {
          drawShadow(ctx, sx + 16, sy + 27, 15, 5.5, 0.34);
          sprClean(ctx, `v5.${vc.kind}_${f4}`, sx - 4, sy - 6, 40, 40);
        }
      }
    }
    if (lm.signs) {
      for (let i = 0; i < lm.signs.length; i++) {
        const sg = lm.signs[i];
        if (sg.x === c && sg.y === r) {
          drawShadow(ctx, sx + 16, sy + 26, 9, 3.5, 0.32);
          sprClean(ctx, "v5." + (sg.kind || "sign_0"), sx + 4, sy - 2, 24, 28);
        }
      }
    }
    void theme; void tile;
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, theme) {
    const session = rc && rc.session;
    const lm = session && session.landmarks;
    // 1. Petits cailloux & fissures discrètes sur le sol nu
    if (tile === T_FLOOR && theme !== "volcan_forge") {
      const h = tileHash(r, c, 911);
      if ((h % 11) === 0) {
        sprClean(ctx, PEBBLES[tileHash(r, c, 919) % PEBBLES.length], sx + 5, sy + 6, 20, 20);
      } else if ((h % 23) === 0 && (theme === "volcan_faille" || theme === "volcan_crete" || theme === "volcan_cratere")) {
        // Fine fissure de braise dans la roche volcanique
        const p = osc(rc && rc.t, 2.8, r + c);
        ctx.fillStyle = `rgba(249, 115, 22, ${(0.22 + 0.16 * p).toFixed(2)})`;
        ctx.fillRect(sx + 8, sy + 14, 12, 2);
        ctx.fillRect(sx + 16, sy + 16, 6, 2);
        ctx.fillStyle = "rgba(254, 240, 138, 0.25)";
        ctx.fillRect(sx + 10, sy + 14, 6, 1);
      }
    }
    // 2. Cercle de pierres volcaniques autour du bivouac T_CAMP
    if (tile === T_CAMP) {
      ctx.save();
      ctx.strokeStyle = "rgba(251, 191, 36, 0.34)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(sx + 16, sy + 20, 15, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    // 3. Dalles runiques (Z3 îlot miniboss, Z5 cour, Z7 arène boss)
    if (lm && lm.runeTiles) {
      for (let i = 0; i < lm.runeTiles.length; i++) {
        const rt = lm.runeTiles[i];
        if (rt.x === c && rt.y === r) {
          sprClean(ctx, (i & 1) ? "v5.drune_1" : "v5.drune_0", sx, sy, T, T);
          const p = osc(rc && rc.t, 2.6, i);
          ctx.fillStyle = `rgba(251, 146, 60, ${(0.10 + 0.10 * p).toFixed(2)})`;
          ctx.fillRect(sx + 4, sy + 4, T - 8, T - 8);
          break;
        }
      }
    }
    // 4. Rails de mine auto-connectés
    if (lm && lm.mineRails) drawRailAt(ctx, sx, sy, r, c, lm.mineRails, tile);
    // 5. Décors debout désormais rendus en passe Y-sorted (drawVolcanWall) pour tri Y + collisions
    // 6. Hook bâtiments (arches de mine, PNJ secours, etc.)
    const vb = WE.VOLCAN_BUILDINGS;
    if (vb && vb.drawGroundDecal) vb.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, theme);
  }

  /* 10. AMBIANCE VOLCANIQUE (LUEURS DYNAMIQUES, FUMÉES, BRAISES & CENDRES) */
  function drawAtmosphere(rc, theme) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, prof = getProf(theme);
    const session = rc.session;
    const lm = session && session.landmarks;
    const W = rc.viewW || rc.VIEW_W || 448;
    const H = rc.viewH || rc.VIEW_H || 352;
    const camX = rc.camX || 0, camY = rc.camY || 0;
    const t = rc.t || 0;

    ctx.save();
    ctx.fillStyle = prof.tint;
    ctx.fillRect(0, 0, W, H);

    // Lueurs chaudes dynamiques autour des sources lumineuses visibles
    if (lm) {
      const glowList = (list, rad, rgb, aBase, offY) => {
        if (!list) return;
        for (let i = 0; i < list.length; i++) {
          const it = list[i];
          const gx = it.x * T - camX + 16;
          const gy = it.y * T - camY + offY;
          if (gx < -rad || gy < -rad || gx > W + rad || gy > H + rad) continue;
          drawGlow(ctx, gx, gy, rad, rgb, aBase + 0.06 * osc(t, 5.1, i * 1.3));
        }
      };
      glowList(lm.braziers, 44, "251,146,60", 0.22, 6);
      glowList(lm.torches,  40, "251,146,60", 0.20, 4);
      glowList(lm.orbs,     46, "255,110,40", 0.24, 4);
      glowList(lm.crystals, 38, "192,132,252", 0.20, 8);
      glowList(lm.lanterns, 36, "253,224,71", 0.16, 8);
      // Fumées volcaniques qui montent des cônes / fumerolles
      if (lm.volcanoCones) {
        for (let i = 0; i < lm.volcanoCones.length; i++) {
          const vc = lm.volcanoCones[i];
          const vx = vc.x * T - camX + 16;
          const vy = vc.y * T - camY + 6;
          if (vx < -50 || vy < -80 || vx > W + 50 || vy > H + 50) continue;
          drawGlow(ctx, vx, vy + 8, 30, "249,115,22", 0.16 + 0.06 * osc(t, 3.8, i));
          if (vc.kind && (vc.kind.includes("vent") || vc.kind.includes("cone"))) {
            for (let k = 0; k < 3; k++) {
              const cyc = (t * 0.42 + k * 0.33 + i * 0.17) % 1;
              const px = vx + Math.sin(cyc * 5.2 + i + k) * 5;
              const py = vy - 4 - cyc * 28;
              const rr = 4 + cyc * 8;
              const sa = (1 - cyc) * (vc.kind.includes("ash") ? 0.26 : 0.20);
              ctx.fillStyle = vc.kind.includes("ash")
                ? `rgba(225,212,208,${sa.toFixed(2)})`
                : `rgba(145,130,126,${sa.toFixed(2)})`;
              ctx.beginPath(); ctx.arc(px, py, rr, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }
    }

    // Hook bâtiments (fumée cheminée Grande Forge Z1, lueur porte Z1, hauts-fourneaux Z8, halo cratère Z6/Z7)
    const vb = WE.VOLCAN_BUILDINGS;
    if (vb && vb.drawAtmosphere) vb.drawAtmosphere(rc, theme);

    // Braises ascendantes
    for (let i = 0; i < prof.embers; i++) {
      const sp = 18 + (i % 5) * 9;
      const x = ((i * 97.3 + Math.sin(t * 0.9 + i) * 18) % W + W) % W;
      const y = ((H - ((t * sp + i * 53.7) % H)) + H) % H;
      const a = 0.34 + 0.44 * osc(t, 4.5, i);
      ctx.fillStyle = (i & 1) ? `rgba(251,146,60,${a.toFixed(2)})` : `rgba(254,240,138,${(a * 0.82).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), (i % 3 === 0) ? 3 : 2, (i % 3 === 0) ? 3 : 2);
    }
    // Cendres flottantes
    for (let j = 0; j < prof.ash; j++) {
      const x = ((j * 131.7 + t * 14 + Math.cos(t * 0.6 + j) * 20) % W + W) % W;
      const y = ((j * 83.1 + t * 9) % H + H) % H;
      ctx.fillStyle = "rgba(225,215,210,0.24)";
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
        const isSD = tile === T_WALL && isSolidDecor(session, r, c);
        const effTile = isSD ? getFloorTile(session, r, c) : tile;
        const vb = WE.VOLCAN_BUILDINGS;
        const handled = vb && vb.drawGroundTile && vb.drawGroundTile(ctx, sx, sy, r, c, effTile, nb, rc, theme);
        if (!handled) {
          if (effTile === T_HAZARD) drawVolcanLava(ctx, sx, sy, r, c, t, nb, theme, session);
          else if (effTile === T_BRIDGE) drawVolcanBridge(ctx, sx, sy, r, c, t, nb, theme, session);
          else if (effTile === T_GRASS) drawVolcanBasaltCrustBase(ctx, sx, sy, r, c, theme, session);
          else {
            drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
            if (effTile === T_PATH || effTile === T_PASSAGE || effTile === T_CAMP || effTile === T_ALTAR || effTile === T_FOUNTAIN) {
              drawVolcanPath(ctx, sx, sy, r, c, nb, theme, session);
            }
          }
        }
        if (isSD) {
          const lm = session && session.landmarks;
          if (lm && lm.mineRails) drawRailAt(ctx, sx, sy, r, c, lm.mineRails, effTile);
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
        if (tile === T_GRASS) {
          const t = (rc && rc.t) || 0;
          return drawVolcanEmberFissures(ctx, sx, sy, r, c, t, extra ? extra.pDx : 0, extra ? extra.pDy : 0, Boolean(extra && extra.mov), theme, session);
        }
        const vb = WE.VOLCAN_BUILDINGS;
        if (vb && vb.drawReliefTile && vb.drawReliefTile(ctx, sx, sy, r, c, tile, rc, theme, extra)) return true;
        if (tile === T_PASSAGE) return drawPassageMarker(ctx, sx, sy, r, c, rc && rc.t, session, extra);
        return false;
      },
      drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, pMoving) {
        return drawVolcanFootstepAsh(ctx, sx, sy, r, c, t, pDx, pDy, pMoving, _activeTheme);
      },
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const theme = resolveTheme(themeId, _activeSession);
        setContext(theme, _activeSession);
        return drawVolcanWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, _activeSession);
      },
      drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const vb = WE.VOLCAN_BUILDINGS;
        if (vb && vb.drawWallCanopy) vb.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _activeTheme, _activeSession);
        return true; // Bloquer définitivement le fallback gris procédural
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
    VERSION: "V8.0-v78k", ZONE_PROFILES, ZONE_IDS,
    ensureLoaded, ready, spr, sprClean, tileHash, drawGlow, drawShadow,
    getCell, isWall, isSolidDecor, isCliffWall, isLava, isPath, isWalk, getLavaF, getBrazF, osc, getCliffColInfo,
    drawVolcanFloor, drawVolcanPath, drawVolcanLava, drawVolcanBridge, drawVolcanWall, drawPassageMarker
  };

  syncDims();
})();
