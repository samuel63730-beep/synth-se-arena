/* BIOME 7 — RUINES OUBLIÉES : RENDU SOCLE (v77d — Phase B2)
   11 zones Z0..Z10 via clés r7.* (window.RuinesAtlas). Hooks WE.RUINES_BUILDINGS prêts pour C1/C2. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  WE.BIOME_RENDERERS = WE.BIOME_RENDERERS || {};
  const d = (v, fb) => (v !== undefined ? v : fb);
  const T_FLOOR = d(WE.T_FLOOR, 0), T_PATH = d(WE.T_PATH, 1), T_WALL = d(WE.T_WALL, 2);
  const T_GRASS = d(WE.T_GRASS, 3), T_HAZARD = d(WE.T_HAZARD, 4), T_BRIDGE = d(WE.T_BRIDGE, 5);
  const T_CAMP = d(WE.T_CAMP, 6), T_ALTAR = d(WE.T_ALTAR, 7), T_FOUNTAIN = d(WE.T_FOUNTAIN, 8), T_PASSAGE = d(WE.T_PASSAGE, 9);
  const T = WE.TILE_PX || 32, TH = WE._terrainHelpers || {};

  const tileHash = TH.tileHash || ((r, c, s) => {
    let h = ((r * 374761393) ^ (c * 668265263) ^ ((s || 0) * 1442695041)) >>> 0;
    return ((h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) ^ (h >>> 16)) >>> 0;
  });
  const isPathTile = TH.isPathTile || (t => t === T_PATH || t === T_CAMP || t === T_ALTAR || t === T_BRIDGE || t === T_FOUNTAIN || t === T_PASSAGE);
  const seq = (p, n) => Array.from({ length: n }, (_, i) => "r7." + p + i);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
  const el = (ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); };

  const F_CF_S = seq("s_cf_", 10), F_CF_W = seq("w_cf_", 10);
  const F_DF_S = seq("df_s_", 7), F_DF_B = seq("df_b_", 7), F_DF_M = seq("df_m_", 5), F_DF_W = seq("df_w_", 5), F_DF_BS = seq("df_bs_", 5);
  const F_RD_P = seq("rd_fp_", 5), F_RD_G = seq("rd_fg_", 5), F_RD_D = seq("rd_fd_", 5);
  const F_RC_S = seq("rc_fs_", 5), F_RC_W = seq("rc_fw_", 5);
  const F_MECH_S = seq("mech_s_", 6), F_MECH_W = seq("mech_w_", 6), F_MECH_B = seq("mech_b_", 6), F_GRATE = seq("floor_grate_", 6);
  const F_IWOOD = seq("int_wood_", 3), F_ISTONE_G = seq("int_stone_g_", 3), F_ISTONE_B = seq("int_stone_b_", 3);
  const F_PEB = seq("pebble_", 6), F_RUB = seq("rubble_", 6);
  const W_SF = seq("s_wall_f", 3), W_SB = seq("s_wall_b", 3), W_WF = seq("w_wall_f", 3), W_WB = seq("w_wall_b", 3);
  const R_RUNE_P = seq("rune_p_", 4), R_RUNE_DP = seq("rune_dp_", 4), R_RUNE_DPA = seq("rune_dpa_", 4), R_RUNE_W = seq("rune_wing_lit_", 4);

  const WP = {
    ruined_s: { top:"#4a4d5c", hi:"#7b7e96", f:"#373a48", f2:"#2b2d39", rim:"#1d1e28", b:"#15161f", m:"rgba(16,16,24,.42)", moss:"rgba(74,98,76,.28)" },
    ruined_w: { top:"#5c534d", hi:"#94857a", f:"#463e39", f2:"#352f2b", rim:"#221d1a", b:"#171412", m:"rgba(22,16,14,.42)", moss:"rgba(84,96,68,.26)" },
    rampart:  { top:"#464a5b", hi:"#8387a3", f:"#323544", f2:"#242733", rim:"#161822", b:"#101119", m:"rgba(14,14,22,.48)" },
    crypt:    { top:"#2f2d3e", hi:"#6b5c8c", f:"#232130", f2:"#191824", rim:"#100f18", b:"#0b0a12", m:"rgba(8,7,14,.52)" },
    mech:     { top:"#3c3e4c", hi:"#8c7b62", f:"#2d2f3b", f2:"#20222c", rim:"#14151d", b:"#0f1016", m:"rgba(12,12,18,.5)" },
    throne:   { top:"#36314a", hi:"#9b82bd", f:"#282438", f2:"#1c1929", rim:"#120f1c", b:"#0a0812", m:"rgba(10,8,18,.52)" },
    interior: { top:"#3f322a", hi:"#8d735c", f:"#31261f", f2:"#241c17", rim:"#17110e", b:"#110c0a", m:"rgba(18,12,9,.45)" }
  };

  const ZONE_PROFILES = {
    ruines_portique:    { floor:F_CF_W, alt:F_RC_W, path:F_DF_W, w:"water",  wall:"ruined_w", br:"warm",   fc:"#544c47", pc:"#6c625b", wc:"#222938", bc:"rgba(28,22,20,.34)", tint:"rgba(116,88,158,.08)", mist:.35, motes:18, mRgb:"196,172,240" },
    ruines_cour:        { floor:F_RC_S, alt:F_CF_S, path:F_DF_S, w:"water",  wall:"ruined_s", br:"slate",  fc:"#4b4e5e", pc:"#63677a", wc:"#1e2636", bc:"rgba(24,24,36,.32)", tint:"rgba(108,86,156,.07)", mist:.25, motes:16, mRgb:"186,168,236" },
    ruines_aqueduc:     { floor:F_CF_S, alt:F_RC_S, path:F_DF_W, w:"water2", wall:"ruined_s", br:"slate",  fc:"#4a4e5e", pc:"#65636e", wc:"#182436", bc:"rgba(20,24,38,.34)", tint:"rgba(92,102,168,.09)", mist:.48, motes:20, mRgb:"162,190,242" },
    ruines_cloitre:     { floor:F_RD_P, alt:F_RC_S, path:F_DF_B, w:"water2", wall:"ruined_s", br:"slate",  fc:"#464159", pc:"#5b5572", wc:"#1a2033", bc:"rgba(22,18,36,.36)", tint:"rgba(124,78,176,.12)", mist:.4,  motes:24, mRgb:"198,152,250" },
    ruines_cryptes:     { floor:F_DF_M, alt:F_RD_D, path:F_DF_S, w:"water2", wall:"crypt",    br:"slate",  fc:"#2e2d3b", pc:"#444257", wc:"#121829", bc:"rgba(12,10,22,.44)", tint:"rgba(86,52,148,.18)",  mist:.55, motes:28, mRgb:"174,126,248" },
    ruines_remparts:    { floor:F_RC_S, alt:F_CF_W, path:F_DF_S, w:"water2", wall:"rampart",  br:"slate",  fc:"#494d5c", pc:"#616578", wc:"#1a2335", bc:"rgba(22,22,34,.36)", tint:"rgba(104,92,152,.1)",  mist:.42, motes:20, mRgb:"190,178,228" },
    ruines_engrenages:  { floor:F_MECH_S, alt:F_MECH_W, path:F_MECH_B, w:"water2", wall:"mech", br:"mech",  fc:"#3d3f4d", pc:"#56534f", wc:"#151d2e", bc:"rgba(18,18,26,.42)", tint:"rgba(136,104,72,.1)",  mist:.3,  motes:22, mRgb:"230,192,126" },
    ruines_bastion:     { floor:F_RC_S, alt:F_DF_S, path:F_RD_P, w:"water2", wall:"rampart",  br:"slate",  fc:"#454759", pc:"#5d5a73", wc:"#171f31", bc:"rgba(18,18,32,.38)", tint:"rgba(110,78,162,.11)", mist:.38, motes:22, mRgb:"192,162,246" },
    ruines_antichambre: { floor:F_RD_P, alt:F_DF_BS, path:F_RC_S, w:"water2", wall:"rampart", br:"slate",  fc:"#3e3a52", pc:"#595570", wc:"#14182b", bc:"rgba(18,14,32,.4)",  tint:"rgba(128,74,184,.14)", mist:.45, motes:28, mRgb:"204,154,252" },
    ruines_archives:    { floor:F_IWOOD, alt:F_ISTONE_B, path:F_ISTONE_G, w:"water", wall:"interior", br:"warm", fc:"#594333", pc:"#5c4a6b", wc:"#211821", bc:"rgba(28,18,14,.34)", tint:"rgba(156,120,188,.08)", mist:0, motes:12, mRgb:"242,216,154" },
    ruines_trone:       { floor:F_RD_G, alt:F_DF_BS, path:F_RD_P, w:"water2", wall:"throne",  br:"throne", fc:"#3a354d", pc:"#564970", wc:"#0e0c1a", bc:"rgba(20,14,36,.42)", tint:"rgba(124,62,196,.16)", mist:.6,  motes:36, mRgb:"212,158,255", chasm:true }
  };
  const ZONE_IDS = Object.keys(ZONE_PROFILES);

  let _loaded = false, _theme = "ruines_portique", _sess = null;
  const _dims = Object.create(null), _clean = Object.create(null);
  const _idx = typeof WeakMap === "function" ? new WeakMap() : null;
  const getAtlas = () => (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas || null;
  const getRA = () => window.RuinesAtlas || WE.RUINES_ATLAS || null;
  const prof = th => ZONE_PROFILES[th] || ZONE_PROFILES.ruines_portique;
  const osc = (t, s, p) => 0.5 + 0.5 * Math.sin((t || 0) * s + (p || 0));

  function syncDims() {
    const ra = getRA();
    if (!ra || !ra.COORDS) return;
    for (const s in ra.COORDS) for (const k in ra.COORDS[s]) _dims[k] = [ra.COORDS[s][k][2], ra.COORDS[s][k][3]];
  }
  function ensureLoaded(s) {
    if (s) _sess = s;
    if (_loaded) return;
    syncDims();
    const ra = getRA();
    if (!ra) return;
    _loaded = true;
    if (ra.register) ra.register();
    if (ra.loadAll) ra.loadAll();
  }
  const ready = k => { const a = getAtlas(); return Boolean(a && a.isReady && a.isReady(k || "r7.s_cf_0")); };
  function spr(ctx, k, x, y, w, h) {
    const a = getAtlas();
    if (!a || !a.isReady || !a.isReady(k)) return false;
    ctx.imageSmoothingEnabled = false;
    return a.drawTile(ctx, k, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  const sprT = (ctx, k, x, y, fb) => { if (!spr(ctx, k, x, y, T, T)) fr(ctx, fb, x, y, T, T); };
  function sprClean(ctx, k, x, y, w, h) {
    const a = getAtlas();
    if (!a || !a.isReady || !a.isReady(k)) return false;
    if (!_dims[k]) syncDims();
    const dm = _dims[k];
    if (!dm || typeof document === "undefined") return spr(ctx, k, x, y, w, h);
    let e = _clean[k];
    if (!e) {
      const c = document.createElement("canvas"); c.width = dm[0] + 2; c.height = dm[1] + 2;
      const o = c.getContext("2d");
      if (o) { o.imageSmoothingEnabled = false; a.drawTile(o, k, 1, 1, dm[0], dm[1]); e = _clean[k] = { c, w: dm[0], h: dm[1] }; }
    }
    if (!e) return spr(ctx, k, x, y, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(e.c, 1, 1, e.w, e.h, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    return true;
  }
  function drawGlow(ctx, cx, cy, rad, rgb, a0) {
    const a = Number.isFinite(a0) ? Math.max(0, Math.min(1, a0)) : 0.2;
    if (a <= 0.01) return;
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rad);
    g.addColorStop(0, `rgba(${rgb},${a.toFixed(2)})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 6.2832); ctx.fill(); ctx.restore();
  }
  const drawShadow = (ctx, cx, cy, rx, ry, a) => el(ctx, `rgba(10,8,20,${(a || 0.28).toFixed(2)})`, cx, cy, rx, ry);
  const resTh = (th, s) => (th && ZONE_PROFILES[th]) || (s && s.themeHint && ZONE_PROFILES[s.themeHint] && s.themeHint) || (s && s.areaId && ZONE_PROFILES[s.areaId] && s.areaId) || (ZONE_PROFILES[_theme] ? _theme : "ruines_portique");
  const setCtx = (th, s) => { if (th && ZONE_PROFILES[th]) _theme = th; if (s) _sess = s; };
  const getCell = (s, r, c) => { const g = s && s.grid; return (!g || r < 0 || c < 0 || r >= g.length || c >= g[r].length) ? T_WALL : g[r][c]; };
  const isWall = (s, r, c) => getCell(s, r, c) === T_WALL;
  const isWater = (s, r, c) => { const t = getCell(s, r, c); return t === T_HAZARD || t === T_BRIDGE; };
  const isPath = (s, r, c) => isPathTile(getCell(s, r, c));
  const isWalk = (s, r, c) => { const t = getCell(s, r, c); return t !== T_WALL && t !== T_HAZARD; };
  const p9 = (n, s, w, e) => !n && !w ? "tl" : !n && !e ? "tr" : !s && !w ? "bl" : !s && !e ? "br" : !n ? "t" : !s ? "b" : !w ? "l" : !e ? "r" : "c";
  const boxAt = (ls, r, c) => { if (!ls) return null; for (let i = 0; i < ls.length; i++) { const b = ls[i]; if (c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1) return b; } return null; };
  const rim = (ctx, col, x, y, n, s, w, e, k) => {
    ctx.fillStyle = col;
    if (!n) ctx.fillRect(x, y, T, k); if (!s) ctx.fillRect(x, y + T - k, T, k);
    if (!w) ctx.fillRect(x, y, k, T); if (!e) ctx.fillRect(x + T - k, y, k, T);
  };

  function getLights(s) {
    const lm = s && s.landmarks;
    if (!lm) return [];
    if (_idx && _idx.has(lm)) return _idx.get(lm);
    const L = [];
    (lm.braziers || []).forEach(b => b && L.push({ x: b.x, y: b.y, k: b.color === "violet" ? "violet" : "fire" }));
    (lm.lanterns || []).forEach(l => l && L.push({ x: l.x, y: l.y, k: "lamp" }));
    if (lm.fountain && Number.isFinite(lm.fountain.x)) L.push({ x: lm.fountain.x, y: lm.fountain.y, k: "cyan" });
    const al = lm.bossAltar || lm.altarSpot;
    if (al && Number.isFinite(al.x)) L.push({ x: al.x, y: al.y, k: "altar" });
    if (s && s.campSpot && Number.isFinite(s.campSpot.x)) L.push({ x: s.campSpot.x, y: s.campSpot.y, k: "camp" });
    if (_idx) _idx.set(lm, L);
    return L;
  }

  /* 1. SOLS */
  function drawRuinesFloor(ctx, sx, sy, r, c, th, s) {
    const P = prof(th), h = tileHash(r, c, 701);
    if (th === "ruines_archives") {
      const east = c >= 14 && r >= 8 && r <= 15, arr = east ? F_ISTONE_B : (c >= 4 && c <= 7 && r >= 15 && r <= 18 ? F_ISTONE_G : F_IWOOD);
      sprT(ctx, arr[h % arr.length], sx, sy, east ? "#3e4254" : P.fc);
      const cp = boxAt(s && s.landmarks && s.landmarks.carpets, r, c);
      if (cp) {
        const cs = s.landmarks.carpets, n = boxAt(cs, r - 1, c) === cp, sv = boxAt(cs, r + 1, c) === cp, w = boxAt(cs, r, c - 1) === cp, e = boxAt(cs, r, c + 1) === cp;
        const sg = cp.style === "slate_gold";
        sprT(ctx, (sg ? "r7.rug_blue_" : "r7.rug_red_") + p9(n, sv, w, e), sx, sy, sg ? "#3b476b" : "#5e3366");
        fr(ctx, sg ? "rgba(72,96,158,.2)" : "rgba(108,54,148,.28)", sx, sy, T, T);
        if (!n || !sv || !w || !e) rim(ctx, "rgba(218,184,104,.46)", sx, sy, n, sv, w, e, 2);
      }
      if (s && isWall(s, r - 1, c)) fr(ctx, "rgba(12,8,10,.34)", sx, sy, T, 6);
      return;
    }
    const wv = Math.sin(r * .27 + c * .21) + Math.cos(r * .23 - c * .29);
    const arr = wv > (th === "ruines_cloitre" || th === "ruines_antichambre" || th === "ruines_trone" ? .35 : .65) ? P.alt : P.floor;
    sprT(ctx, arr[h % arr.length], sx, sy, P.fc);
    if (th === "ruines_portique" && h % 13 === 0) spr(ctx, "r7.cf_dirt", sx, sy, T, T);
    else if (th === "ruines_engrenages" && h % 11 === 0) spr(ctx, F_GRATE[(h >>> 3) % 6], sx, sy, T, T);
    else if (th === "ruines_cryptes") fr(ctx, "rgba(22,14,38,.24)", sx, sy, T, T);
    else if (th === "ruines_cloitre") fr(ctx, "rgba(88,56,128,.1)", sx, sy, T, T);
    else if (th === "ruines_trone") fr(ctx, "rgba(74,40,124,.16)", sx, sy, T, T);
    if (h % 23 === 0 && th !== "ruines_engrenages") sprClean(ctx, (h & 1) ? F_PEB[h % 6] : F_RUB[h % 6], sx + 4, sy + 6, 22, 22);
    if (s && isWall(s, r - 1, c)) {
      const sh = (th === "ruines_cryptes" || th === "ruines_antichambre" || th === "ruines_trone") ? 9 : 7, hs = Math.ceil(sh * .55);
      fr(ctx, "rgba(10,8,20,.4)", sx, sy, T, hs); fr(ctx, "rgba(10,8,20,.18)", sx, sy + hs, T, sh - hs);
    }
  }

  /* 2. ESCALIERS 2–3 CASES (0 DOUBLE BORDURE CENTRALE) */
  function drawStairs(ctx, sx, sy, r, c, st, th) {
    const warm = prof(th).br === "warm", cr = th === "ruines_cryptes", n = st.y1 - st.y0 + 1 <= 2 ? 4 : 3, sh = T / n;
    const base = cr ? "#323045" : warm ? "#63584f" : "#515568", hi = cr ? "#6f648f" : warm ? "#a69686" : "#969cb8", ris = cr ? "#161422" : warm ? "#2b241f" : "#222432";
    fr(ctx, base, sx, sy, T, T);
    for (let i = 0; i < n; i++) {
      const my = Math.round(sy + i * sh);
      fr(ctx, hi, sx, my, T, 2); fr(ctx, ris, sx, my + Math.floor(sh) - 3, T, 3);
      if ((i + r + c) % 2 === 0) fr(ctx, "rgba(16,14,24,.18)", sx + 10 + (i * 5) % 12, my + 2, 1, Math.floor(sh) - 5);
    }
    if (c === st.x0) { fr(ctx, ris, sx, sy, 3, T); fr(ctx, hi, sx + 3, sy, 1, T); }
    if (c === st.x1) { fr(ctx, ris, sx + T - 3, sy, 3, T); fr(ctx, hi, sx + T - 4, sy, 1, T); }
    if (r === st.y0) fr(ctx, "rgba(10,8,20,.34)", sx, sy, T, 2);
    if (r === st.y1) fr(ctx, "rgba(210,200,235,.18)", sx, sy + T - 2, T, 2);
    return true;
  }

  /* 3. CHEMINS, CHAUSSÉES & TAPIS (Z9) */
  function drawRuinesPath(ctx, sx, sy, r, c, nb, th, s) {
    const P = prof(th), h = tileHash(r, c, 823), st = boxAt(s && s.landmarks && s.landmarks.stairs, r, c);
    if (st && drawStairs(ctx, sx, sy, r, c, st, th)) return;
    const nP = s ? isPath(s, r - 1, c) : Boolean(nb && isPathTile(nb[0]));
    const sP = s ? isPath(s, r + 1, c) : Boolean(nb && isPathTile(nb[1]));
    const wP = s ? isPath(s, r, c - 1) : Boolean(nb && isPathTile(nb[2]));
    const eP = s ? isPath(s, r, c + 1) : Boolean(nb && isPathTile(nb[3]));
    if (th === "ruines_archives") {
      const lmC = s && s.landmarks && s.landmarks.carpets;
      const n = s ? (nP || Boolean(boxAt(lmC, r - 1, c))) : nP, sv = s ? (sP || Boolean(boxAt(lmC, r + 1, c))) : sP;
      const w = s ? (wP || Boolean(boxAt(lmC, r, c - 1))) : wP, e = s ? (eP || Boolean(boxAt(lmC, r, c + 1))) : eP;
      sprT(ctx, "r7.rug_red_" + p9(n, sv, w, e), sx, sy, "#5b3263");
      fr(ctx, "rgba(104,48,148,.28)", sx, sy, T, T);
      if (!n || !sv || !w || !e) rim(ctx, "rgba(222,188,104,.52)", sx, sy, n, sv, w, e, 2);
      return;
    }
    const arr = th === "ruines_trone" ? F_RD_P : th === "ruines_engrenages" ? F_MECH_B : P.path;
    sprT(ctx, arr[h % arr.length], sx, sy, P.pc);
    if (th === "ruines_trone") {
      fr(ctx, "rgba(136,84,210,.18)", sx, sy, T, T);
      if ((c === 14 || c === 16) && r >= 18 && r <= 29) fr(ctx, "rgba(220,188,112,.22)", c === 14 ? sx + 2 : sx + T - 4, sy, 2, T);
    } else if (th === "ruines_antichambre") fr(ctx, "rgba(128,86,196,.12)", sx, sy, T, T);
    else if (th === "ruines_engrenages") fr(ctx, "rgba(168,128,76,.14)", sx, sy, T, T);
    else if (th === "ruines_cryptes") fr(ctx, "rgba(92,66,154,.14)", sx, sy, T, T);
    rim(ctx, P.bc, sx, sy, nP, sP, wP, eP, 2);
    ctx.fillStyle = th === "ruines_trone" ? "rgba(224,194,255,.2)" : "rgba(212,208,232,.12)";
    if (!nP) ctx.fillRect(sx, sy + 2, T, 1); if (!wP) ctx.fillRect(sx + 2, sy, 1, T);
    if ((th === "ruines_cloitre" || th === "ruines_antichambre") && h % 19 === 0) spr(ctx, R_RUNE_P[(h >>> 3) & 3], sx, sy, T, T);
  }

  /* 4. DOUVES SOMBRES (4 FRAMES ANIMÉES + BERGES N/S/O/E) & GOUFFRE Z10 */
  const shore = (ctx, x, y, n, sv, w, e, d1, h1, d2, h2, sh) => {
    if (!n) { fr(ctx, d1, x, y, T, sh); fr(ctx, h1, x, y, T, 2); fr(ctx, "rgba(0,0,0,.42)", x, y + sh, T, 3); }
    if (!sv) { fr(ctx, d2, x, y + T - 3, T, 3); fr(ctx, h2, x, y + T - 1, T, 1); }
    if (!w) { fr(ctx, d1, x, y, 3, T); fr(ctx, h1, x, y, 1, T); }
    if (!e) { fr(ctx, d2, x + T - 3, y, 3, T); fr(ctx, h2, x + T - 1, y, 1, T); }
  };
  function drawRuinesWater(ctx, sx, sy, r, c, t, nb, th, s) {
    const P = prof(th), f = Math.floor((t || 0) * 2.2) & 3;
    const n = s ? isWater(s, r - 1, c) : Boolean(nb && (nb[0] === T_HAZARD || nb[0] === T_BRIDGE));
    const sv = s ? isWater(s, r + 1, c) : Boolean(nb && (nb[1] === T_HAZARD || nb[1] === T_BRIDGE));
    const w = s ? isWater(s, r, c - 1) : Boolean(nb && (nb[2] === T_HAZARD || nb[2] === T_BRIDGE));
    const e = s ? isWater(s, r, c + 1) : Boolean(nb && (nb[3] === T_HAZARD || nb[3] === T_BRIDGE));
    const pos = ((!n && !sv) || (!w && !e)) ? "c" : p9(n, sv, w, e);
    if (P.chasm) {
      fr(ctx, "#0b0916", sx, sy, T, T);
      const p = osc(t, 1.3, r * .4 + c * .6);
      if (pos === "c") {
        fr(ctx, `rgba(74,38,136,${(.1 + .08 * p).toFixed(2)})`, sx, sy, T, T);
        if (tileHash(r, c, 313) % 7 === 0) el(ctx, `rgba(148,96,232,${(.12 + .1 * p).toFixed(2)})`, sx + 16, sy + 14 + Math.round(Math.sin(t * .9 + r + c) * 4), 12, 6);
      }
      return shore(ctx, sx, sy, n, sv, w, e, "#2c2440", "#6b5594", "#201a32", "#55437a", 5);
    }
    drawRuinesFloor(ctx, sx, sy, r, c, th, s);
    if (!spr(ctx, `r7.${P.w}_${pos}_${f}`, sx, sy, T, T) && !spr(ctx, `r7.${P.w}_c_${f}`, sx, sy, T, T)) fr(ctx, P.wc, sx, sy, T, T);
    fr(ctx, th === "ruines_cryptes" ? "rgba(18,12,42,.48)" : th === "ruines_engrenages" ? "rgba(22,26,38,.44)" : "rgba(20,22,44,.4)", sx, sy, T, T);
    shore(ctx, sx, sy, n, sv, w, e, "#232534", "#5f6278", "#1a1c28", "#484b5f", 4);
    if (pos === "c" && (r * 3 + c * 5) % 5 === 0) {
      const p = osc(t, 2, r * .9 + c * 1.2), gx = sx + 5 + (tileHash(r, c, 19) % 12), gy = sy + 8 + (tileHash(r, c, 37) % 12);
      fr(ctx, `rgba(${th === "ruines_cryptes" ? "162,132,238" : th === "ruines_engrenages" ? "196,174,132" : "162,188,236"},${(.1 + .14 * p).toFixed(2)})`, gx, gy, 10, 2);
      fr(ctx, `rgba(235,232,255,${(.06 + .1 * p).toFixed(2)})`, gx + 3, gy, 4, 1);
    }
  }

  /* 5. PONTS AUTO-ORIENTÉS (0 RAMBARDE EN TRAVERS SUR PONTS 1 RANGÉE : !nBr && !sBr) */
  function brAxis(s, r, c) {
    if (!s) return { h: true, nB: false, sB: false, wB: false, eB: false, nH: true, sH: true, wH: false, eH: false };
    const nB = getCell(s, r - 1, c) === T_BRIDGE, sB = getCell(s, r + 1, c) === T_BRIDGE;
    const wB = getCell(s, r, c - 1) === T_BRIDGE, eB = getCell(s, r, c + 1) === T_BRIDGE;
    const nH = getCell(s, r - 1, c) === T_HAZARD, sH = getCell(s, r + 1, c) === T_HAZARD;
    const wH = getCell(s, r, c - 1) === T_HAZARD, eH = getCell(s, r, c + 1) === T_HAZARD;
    const meta = boxAt(s.landmarks && s.landmarks.bridges, r, c);
    let h;
    if (!nB && !sB && (wB || eB || (!wH && !eH))) h = true;
    else if (!wB && !eB && (nB || sB)) h = false;
    else if (meta && meta.orient) h = meta.orient === "h";
    else {
      let rt = r, rb = r, cl = c, cr = c;
      while (rt > 0 && getCell(s, rt - 1, c) === T_BRIDGE && r - rt < 14) rt--;
      while (getCell(s, rb + 1, c) === T_BRIDGE && rb - r < 14) rb++;
      while (cl > 0 && getCell(s, r, cl - 1) === T_BRIDGE && c - cl < 14) cl--;
      while (getCell(s, r, cr + 1) === T_BRIDGE && cr - c < 14) cr++;
      h = (cr - cl) >= (rb - rt);
    }
    return { h, nB, sB, wB, eB, nH, sH, wH, eH };
  }
  function drawRuinesBridge(ctx, sx, sy, r, c, t, nb, th, s) {
    drawRuinesWater(ctx, sx, sy, r, c, t, nb, th, s);
    const { h, nB, sB, wB, eB, nH, sH, wH, eH } = brAxis(s, r, c);
    const bt = prof(th).br, warm = bt === "warm", mech = bt === "mech", thr = bt === "throne";
    let ok = false;
    if (!h && !mech && !thr) ok = spr(ctx, `r7.${warm ? "w" : "s"}_cbridge_${!wB && eB ? "l" : !eB && wB ? "r" : "d"}`, sx, sy, T, T);
    else if (mech) ok = spr(ctx, F_MECH_B[(r + c) % 6], sx, sy, T, T);
    else { const dk = thr ? F_RD_P : warm ? F_DF_W : F_RC_S; ok = spr(ctx, dk[(r * 3 + c) % dk.length], sx, sy, T, T); }
    if (!ok) fr(ctx, warm ? "#6f6459" : mech ? "#5a534a" : thr ? "#544870" : "#595d72", sx, sy, T, T);
    if (thr) { fr(ctx, "rgba(136,84,208,.16)", sx, sy, T, T); if (c === 14 || c === 16) fr(ctx, "rgba(222,188,108,.28)", c === 14 ? sx + 4 : sx + T - 6, sy, 2, T); }
    fr(ctx, "rgba(18,16,28,.26)", sx, sy + 15, T, 1); fr(ctx, "rgba(18,16,28,.2)", sx + 15, sy, 1, T);
    const pD = thr ? "#1c152e" : mech ? "#242228" : "#222330", pM = thr ? "#5a4685" : mech ? "#7a6852" : warm ? "#8a7b6e" : "#6c708a", pH = thr ? "#b89ee6" : mech ? "#c4ab82" : warm ? "#c2b4a4" : "#aeb4cf";
    const barH = y => { fr(ctx, pD, sx, y, T, 5); fr(ctx, pM, sx, y + 1, T, 2); fr(ctx, pH, sx + 2, y + 1, 10, 1); fr(ctx, pH, sx + 20, y + 1, 10, 1); };
    const barV = x => { fr(ctx, pD, x, sy, 5, T); fr(ctx, pM, x + 1, sy, 2, T); fr(ctx, pH, x + 1, sy + 2, 1, 10); fr(ctx, pH, x + 1, sy + 20, 1, 10); };
    if (nH) barH(sy); if (sH) barH(sy + T - 5); if (wH) barV(sx); if (eH) barV(sx + T - 5);
    const pt = (x, y) => { fr(ctx, pD, x, y, 6, 6); fr(ctx, pM, x + 1, y + 1, 4, 4); fr(ctx, pH, x + 1, y + 1, 4, 1); };
    if (h) { if (!wB && nH) pt(sx, sy); if (!wB && sH) pt(sx, sy + T - 6); if (!eB && nH) pt(sx + T - 6, sy); if (!eB && sH) pt(sx + T - 6, sy + T - 6); }
    else if (nB || sB) { if (!nB && wH) pt(sx, sy); if (!nB && eH) pt(sx + T - 6, sy); if (!sB && wH) pt(sx, sy + T - 6); if (!sB && eH) pt(sx + T - 6, sy + T - 6); }
  }

  /* 6. MURS RUINÉS, REMPARTS, CRYPTES & INTÉRIEURS (0 FALLBACK GRIS) */
  function drawRuinesWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const rb = WE.RUINES_BUILDINGS;
    if (rb && rb.drawWallTile && rb.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) return true;
    const s2W = s ? isWall(s, r + 2, c) : sW;
    if (th === "ruines_archives") {
      const P = WP.interior, pf = (r <= 2 || c <= 1 || c >= 20) ? "r7.int_swall_" : "r7.int_cwall_";
      fr(ctx, P.b, sx, sy, T, T);
      if (!sW) { if (!spr(ctx, pf + "b", sx, sy, T, T)) { fr(ctx, P.f2, sx, sy, T, T); fr(ctx, P.rim, sx, sy + T - 4, T, 4); } fr(ctx, "rgba(62,40,78,.14)", sx, sy, T, T); }
      else if (!s2W) sprT(ctx, pf + "m", sx, sy, P.f);
      else if (!nW || !wW || !eW) { sprT(ctx, pf + "t", sx, sy, P.top); fr(ctx, "rgba(18,12,24,.38)", sx, sy, T, T); if (!nW) fr(ctx, P.hi, sx, sy, T, 2); if (!wW) fr(ctx, P.hi, sx, sy, 2, T); if (!eW) fr(ctx, P.hi, sx + T - 2, sy, 2, T); }
      return true;
    }
    const ab = th === "ruines_cour" && s && s.landmarks && s.landmarks.archivesBuilding;
    if (ab && c >= ab.x0 && c <= ab.x1 && r >= ab.y0 && r <= ab.y1) {
      const B = r === ab.y1, Tp = r === ab.y0, L = c === ab.x0, R = c === ab.x1;
      fr(ctx, "#232534", sx, sy, T, T);
      sprT(ctx, B ? W_SF[c % 3] : Tp ? "r7.s_roof_t" : L ? "r7.s_roof_l" : R ? "r7.s_roof_r" : "r7.s_roof_c", sx, sy, B ? "#3d4054" : "#303347");
      fr(ctx, "rgba(104,76,152,.16)", sx, sy, T, T);
      if (Tp) fr(ctx, "#7a7d9e", sx, sy, T, 2); if (B) fr(ctx, "#161722", sx, sy + T - 3, T, 3);
      return true;
    }
    const k = prof(th).wall || "ruined_s", P = WP[k] || WP.ruined_s, wm = k === "ruined_w", h = tileHash(r, c, 947);
    const ov = k === "crypt" ? "rgba(42,26,74,.42)" : k === "throne" ? "rgba(56,30,96,.38)" : k === "mech" ? "rgba(92,70,44,.22)" : k === "rampart" ? "rgba(26,28,48,.28)" : "";
    fr(ctx, P.b, sx, sy, T, T);
    if (!sW) {
      sprT(ctx, (wm ? W_WF : W_SF)[h % 3], sx, sy, P.f); if (ov) fr(ctx, ov, sx, sy, T, T);
      fr(ctx, P.m, sx, sy + 10, T, 1); fr(ctx, P.m, sx, sy + 21, T, 1);
      fr(ctx, P.m, sx + ((r & 1) ? 10 : 18), sy, 1, 10); fr(ctx, P.m, sx + ((r & 1) ? 22 : 8), sy + 10, 1, 11);
      if (P.moss && h % 5 === 0) fr(ctx, P.moss, sx + (h % 14), sy + 14, 10, 14);
      if (k === "rampart" || k === "throne") { fr(ctx, P.hi, sx + 2, sy, 9, 2); fr(ctx, P.hi, sx + 20, sy, 9, 2); }
      fr(ctx, P.rim, sx, sy + T - 3, T, 3);
    } else if (!s2W) {
      sprT(ctx, (wm ? W_WB : W_SB)[h % 3], sx, sy, P.f2); if (ov) fr(ctx, ov, sx, sy, T, T);
      fr(ctx, P.hi, sx, sy, T, 2); if ((k === "rampart" || k === "throne") && !(c & 1)) fr(ctx, P.top, sx + 4, sy + 2, 10, 6);
    } else if (!nW || !wW || !eW) {
      sprT(ctx, (wm ? "r7.w_ramp_" : "r7.s_ramp_") + p9(nW, sW, wW, eW), sx, sy, P.top);
      fr(ctx, k === "crypt" ? "rgba(24,16,44,.52)" : k === "throne" ? "rgba(32,18,56,.46)" : "rgba(20,20,34,.34)", sx, sy, T, T);
      if (!nW) fr(ctx, P.hi, sx, sy, T, 2); if (!wW) fr(ctx, P.hi, sx, sy, 2, T); if (!eW) fr(ctx, P.rim, sx + T - 2, sy, 2, T);
    } else { sprT(ctx, wm ? "r7.w_ramp_c" : "r7.s_ramp_c", sx, sy, P.b); fr(ctx, "rgba(10,8,18,.62)", sx, sy, T, T); }
    return true;
  }

  /* 7. RELIEF SOCLE (MOUSSES, FONTAINE Z1, AUTEL UNIQUE Z10, PASSAGES) */
  function drawGrass(ctx, sx, sy, r, c, t, th, ex) {
    const pDx = (ex && ex.pDx) || 0, pDy = (ex && ex.pDy) || 0, push = Math.max(0, 1 - Math.hypot(pDx, pDy) / 1.15) * (ex && ex.mov ? 5 : 2.5);
    const h = tileHash(r, c, 647), wind = Math.sin((t || 0) * 1.9 + c * .7 + r * .5) * 1.5;
    for (let i = 0; i < 4; i++) {
      const bx = sx + 6 + i * 6 + (h % 3), by = sy + 23 + ((i + h) & 1) * 3;
      ctx.strokeStyle = th === "ruines_cryptes" ? (i & 1 ? "#6c5296" : "#a486d6") : (i & 1 ? "#4b6b57" : "#789982");
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + wind + (bx >= sx + 16 + pDx * 16 ? 1 : -1) * push, by - 8 - (i & 1) * 3); ctx.stroke();
    }
    return true;
  }
  function drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, mov) {
    const part = Math.max(0, 1 - Math.hypot(pDx || 0, pDy || 0) / .9) * (mov ? 6 : 3), wind = Math.sin((t || 0) * 2.1 + c * .8) * 1.2;
    for (let i = 0; i < 3; i++) {
      const bx = sx + 7 + i * 9; ctx.strokeStyle = i === 1 ? "rgba(138,164,146,.72)" : "rgba(76,98,86,.72)";
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, sy + 27); ctx.lineTo(bx + wind + (bx < sx + 16 ? -1 : 1) * part, sy + 20); ctx.stroke();
    }
    return true;
  }
  function drawFountain(ctx, sx, sy, t) {
    const p = osc(t, 2.1, 0);
    el(ctx, "rgba(18,22,34,.45)", sx + 16, sy + 21, 16, 11); el(ctx, "#52576b", sx + 16, sy + 18, 15, 10);
    el(ctx, "#2c4a6b", sx + 16, sy + 17, 11, 7); el(ctx, `rgba(128,196,245,${(.36 + .18 * p).toFixed(2)})`, sx + 16, sy + 17, 6 + p * 2, 4 + p);
    fr(ctx, "#8c91ab", sx + 14, sy + 9, 4, 9); drawGlow(ctx, sx + 16, sy + 15, 28, "128,192,248", .16 + .06 * p);
    return true;
  }
  function drawBossAltar(ctx, sx, sy, t, ex) {
    const alive = !ex || ex.bossAlive !== false, p = osc(t, 2.6, .4), f = Math.floor((t || 0) * 5) & 3;
    el(ctx, "rgba(12,8,24,.52)", sx + 16, sy + 19, 17, 12);
    if (!spr(ctx, alive ? R_RUNE_DPA[f] : R_RUNE_DP[f], sx, sy, T, T)) el(ctx, "rgba(148,96,238,.22)", sx + 16, sy + 17, 15, 10);
    ctx.strokeStyle = alive ? `rgba(216,174,255,${(.58 + .3 * p).toFixed(2)})` : "rgba(130,118,162,.34)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 14, 10, 0, 0, 6.2832); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 7, 5, 0, 0, 6.2832); ctx.stroke();
    if (alive) { sprClean(ctx, "r7.throne_dark", sx - 8, sy - 20, 48, 24); sprClean(ctx, R_RUNE_W[f], sx + 8, sy - 6, 16, 16); drawGlow(ctx, sx + 16, sy + 12, 38, "172,110,255", .24 + .1 * p); }
    return true;
  }
  function drawPassageMarker(ctx, sx, sy, r, c, t, s, ex) {
    const p = osc(t, 3, r * .7 + c * .9), psg = ex && ex.psgInfo, kd = (psg && psg.kind) || (ex && ex.pKind) || "";
    const arr = Boolean(psg && psg.id && (psg.id.endsWith("_1") || !/_\d+$/.test(psg.id)));
    const col = kd === "boss_gate" ? "196,132,255" : (kd === "crypt_entry" || kd === "crypt_exit") ? "142,168,255" : (kd === "door_in" || kd === "door_exit") ? "248,214,116" : "208,198,242";
    el(ctx, `rgba(${col},${((arr ? .26 + .18 * p : .1) * .55).toFixed(2)})`, sx + 16, sy + 16, 12, 8);
    if (arr) {
      const sz = (s && s.mapSize) || 38, oy = Math.sin((t || 0) * 3.8) * 1.5;
      ctx.strokeStyle = `rgba(238,228,255,${(.55 + .35 * p).toFixed(2)})`; ctx.lineWidth = 2; ctx.beginPath();
      if (r <= 2) { ctx.moveTo(sx + 10, sy + 19 + oy); ctx.lineTo(sx + 16, sy + 12 + oy); ctx.lineTo(sx + 22, sy + 19 + oy); }
      else if (c <= 2) { ctx.moveTo(sx + 19 + oy, sy + 10); ctx.lineTo(sx + 12 + oy, sy + 16); ctx.lineTo(sx + 19 + oy, sy + 22); }
      else if (c >= sz - 3) { ctx.moveTo(sx + 13 - oy, sy + 10); ctx.lineTo(sx + 20 - oy, sy + 16); ctx.lineTo(sx + 13 - oy, sy + 22); }
      else { ctx.moveTo(sx + 10, sy + 13 - oy); ctx.lineTo(sx + 16, sy + 20 - oy); ctx.lineTo(sx + 22, sy + 13 - oy); }
      ctx.stroke();
    }
    return true;
  }

  /* 8. ATMOSPHÈRE MYSTIQUE PAR ZONE */
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0, P = prof(th);
    ctx.save(); fr(ctx, P.tint, 0, 0, w, h);
    if (P.mist > 0) {
      const g = ctx.createLinearGradient(0, h * .58, 0, h);
      g.addColorStop(0, "rgba(28,18,48,0)"); g.addColorStop(1, `rgba(22,14,42,${(.16 * P.mist).toFixed(2)})`);
      ctx.fillStyle = g; ctx.fillRect(0, Math.round(h * .58), w, Math.round(h * .42));
    }
    const L = getLights(rc.session), lt = { violet:[48,8,"172,108,255",.22,.08,5.2], fire:[46,7,"255,168,78",.2,.07,5.2], lamp:[40,5,"255,204,116",.16,.05,2.6], camp:[40,5,"255,204,116",.16,.05,2.6], cyan:[44,6,"118,196,248",.16,.06,2.6], altar:[72,10,"178,108,255",.25,.09,2.6] };
    for (let i = 0; i < L.length; i++) {
      const l = L[i], lx = l.x * T + 16 - cx, ly = l.y * T + 12 - cy, cfg = lt[l.k];
      if (!cfg || lx < -76 || lx > w + 76 || ly < -76 || ly > h + 76) continue;
      const p = osc(t, cfg[5], l.x * .8 + l.y * .7);
      drawGlow(ctx, lx, ly, cfg[0] + p * cfg[1], cfg[2], cfg[3] + cfg[4] * p);
    }
    for (let i = 0; i < P.motes; i++) {
      const sd = (i * 1597334677) >>> 0, tw = osc(t, 1.3 + (i % 5) * .35, sd & 63);
      if (tw < .25) continue;
      const x = (((sd % w) + t * (i & 1 ? 3.5 : -2.5) - cx * .3) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (-5.5 - (i % 3) * 2.5) - cy * .3) % h + h) % h;
      const sz = i % 4 === 0 ? 2.5 : 1.5;
      ctx.fillStyle = `rgba(${P.mRgb},${Math.min(.68, (tw - .25) * .72).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), sz, sz);
    }
    const rb = WE.RUINES_BUILDINGS; if (rb && rb.drawAtmosphere) rb.drawAtmosphere(rc, th);
    ctx.restore();
  }

  /* 9. ENREGISTREMENT DES 11 ZONES + PROXY ruines */
  function mkRenderer(id) {
    return {
      id, skipWallCastShadow: true, ensureLoaded,
      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        const s = rc && rc.session, th = resTh(id, s), t = (rc && rc.t) || 0, rb = WE.RUINES_BUILDINGS;
        setCtx(th, s);
        if (rb && rb.drawGroundTile && rb.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)) return true;
        if (tile === T_HAZARD) { drawRuinesWater(ctx, sx, sy, r, c, t, nb, th, s); return true; }
        if (tile === T_BRIDGE) { drawRuinesBridge(ctx, sx, sy, r, c, t, nb, th, s); return true; }
        drawRuinesFloor(ctx, sx, sy, r, c, th, s);
        if (tile === T_GRASS) {
          el(ctx, th === "ruines_cryptes" ? "rgba(68,54,104,.46)" : th === "ruines_engrenages" ? "rgba(74,78,68,.42)" : "rgba(56,74,62,.5)", sx + 16, sy + 18, 13, 9);
          el(ctx, "rgba(28,36,34,.28)", sx + 16, sy + 22, 11, 5);
        } else if (isPathTile(tile)) drawRuinesPath(ctx, sx, sy, r, c, nb, th, s);
        return true;
      },
      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
        if (tile === T_CAMP) {
          ctx.save(); ctx.strokeStyle = "rgba(238,198,128,.34)"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
          ctx.beginPath(); ctx.ellipse(sx + 16, sy + 20, 15, 10, 0, 0, 6.2832); ctx.stroke(); ctx.restore();
        }
        const rb = WE.RUINES_BUILDINGS;
        if (rb && rb.drawGroundDecal) rb.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, resTh(id, rc && rc.session));
      },
      drawReliefTile(ctx, sx, sy, r, c, tile, rc, ex) {
        const s = rc && rc.session, th = resTh(id, s), t = (rc && rc.t) || 0, rb = WE.RUINES_BUILDINGS;
        setCtx(th, s);
        if (rb && rb.drawReliefTile && rb.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex)) return true;
        return tile === T_GRASS ? drawGrass(ctx, sx, sy, r, c, t, th, ex)
             : tile === T_FOUNTAIN ? drawFountain(ctx, sx, sy, t)
             : tile === T_ALTAR ? drawBossAltar(ctx, sx, sy, t, ex)
             : tile === T_PASSAGE ? drawPassageMarker(ctx, sx, sy, r, c, t, s, ex) : false;
      },
      drawTallGrassForeground,
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) { const th = resTh(id, _sess); setCtx(th, _sess); return drawRuinesWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, _sess); },
      drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW) { const rb = WE.RUINES_BUILDINGS; if (rb && rb.drawWallCanopy) rb.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _theme, _sess); return true; },
      drawAtmosphere(rc) { drawAtmosphere(rc, resTh(id, rc && rc.session)); }
    };
  }
  ZONE_IDS.forEach(id => { WE.BIOME_RENDERERS[id] = mkRenderer(id); });

  const R = { id: "ruines", skipWallCastShadow: true, zones: ZONE_IDS, ensureLoaded, resolve: s => WE.BIOME_RENDERERS[resTh(null, s)] || WE.BIOME_RENDERERS.ruines_portique };
  ["drawGroundTile","drawGroundDecal","drawReliefTile","drawTallGrassForeground","drawWallTile","drawWallCanopy","drawAtmosphere"].forEach(m => {
    R[m] = function () {
      const s = m === "drawGroundTile" ? arguments[7] && arguments[7].session : m === "drawGroundDecal" || m === "drawReliefTile" ? arguments[6] && arguments[6].session : m === "drawAtmosphere" ? arguments[0] && arguments[0].session : _sess;
      const fn = R.resolve(s)[m]; return fn ? fn.apply(null, arguments) : false;
    };
  });
  WE.BIOME_RENDERERS.ruines = R;

  WE._ruinesRenderHelpers = {
    VERSION: "V8.0-v77d", ZONE_PROFILES, ZONE_IDS,
    ensureLoaded, ready, spr, sprClean, tileHash, drawGlow, drawShadow,
    getCell, isWall, isWater, isPath, isWalk, osc,
    drawRuinesFloor, drawRuinesPath, drawRuinesWater, drawRuinesBridge,
    drawRuinesWall, drawPassageMarker
  };
  syncDims();
})();
