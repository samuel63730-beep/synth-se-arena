/* BIOME 7 — RUINES OUBLIÉES : RENDU COMPLET SOCLE + DÉTAILS (v77e — Phase B3)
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
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const el = (ctx, col, cx, cy, rx, ry) => {
    ctx.fillStyle = col; ctx.beginPath();
    ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill();
  };
  const inBox = (b, c, r, pad) => b && c >= b.x0 - (pad || 0) && c <= b.x1 + (pad || 0) && r >= b.y0 - (pad || 0) && r <= b.y1 + (pad || 0);

  /* TABLES DE CLÉS r7.* (pixel-vérifiées propres : 0 croix +, 0 flèche ←↑→, 0 fissure lourde) */
  const F_CF_S = ["r7.s_cf_0"], F_CF_W = ["r7.w_cf_0"];
  const F_DF_S = ["r7.df_s_0"], F_DF_B = ["r7.df_b_0"];
  const F_DF_M = ["r7.df_m_0", "r7.df_m_1", "r7.df_m_2"], F_DF_W = ["r7.df_w_0", "r7.df_w_1", "r7.df_w_2"], F_DF_BS = ["r7.df_bs_0", "r7.df_bs_1", "r7.df_bs_2"];
  const F_RD_P = ["r7.rd_fp_0"], F_RD_G = ["r7.rd_fg_0"], F_RD_D = ["r7.rd_fd_0"];
  const F_RC_S = ["r7.rc_fs_0"], F_RC_W = ["r7.rc_fw_0"];
  const F_MECH_S = ["r7.mech_s_0"], F_MECH_W = ["r7.mech_w_0"], F_MECH_B = ["r7.mech_b_0"], F_GRATE = seq("floor_grate_", 6);
  const F_IWOOD = seq("int_wood_", 3), F_ISTONE_G = F_IWOOD, F_ISTONE_B = seq("int_stone_b_", 3);
  const F_PEB = seq("pebble_", 6), F_RUB = seq("rubble_", 6);
  const F_ROCK_S = seq("rock_sm_", 4), F_ROCK_M = seq("rock_md_", 4), F_BOULD = seq("boulder_", 4);
  const F_CRATE_M = seq("crate_m_", 4), F_CRATE_O = seq("crate_o_", 4);
  const F_SIGN = seq("sign_", 3), F_CRYST = seq("crystal_", 8), F_CHAIN = seq("chain_", 5);
  const W_SF = seq("s_wall_f", 3), W_SB = seq("s_wall_b", 3), W_WF = seq("w_wall_f", 3), W_WB = seq("w_wall_b", 3);
  const R_RUNE_P = seq("rune_p_", 4), R_RUNE_DP = seq("rune_dp_", 4), R_RUNE_DPA = seq("rune_dpa_", 4);
  const R_RUNE_W = seq("rune_wing_lit_", 4), R_RUNE_A = seq("rune_arch_lit_", 4), R_RUNE_ST = seq("rune_stone_", 4), R_RUNE_GL = seq("rune_glow_", 8);
  const A_BRZ_D = seq("brazier_d_", 8), A_BRZ_L = seq("brazier_l_", 8), A_BRZ_RD = seq("brazier_rd_", 8);
  const A_BRZ_CS = seq("c_brazier_s_", 8), A_BRZ_CW = seq("c_brazier_w_", 8), A_BRZ_C = seq("brazier_c_", 8);
  const A_TRC_D = seq("torch_d_", 8), A_TRC_L = seq("torch_l_", 8), A_TRC_RD = seq("torch_rd_", 8);
  const A_BNR_SR = seq("rc_sbanner_r_", 5), A_BNR_SG = seq("rc_sbanner_g_", 5), A_BNR_WR = seq("rc_banner_r_", 5);
  const A_BNR_DR = seq("banner_r_", 4), A_BNR_DG = seq("banner_g_", 4);
  const A_PED_D = seq("ped_d_", 4), A_PED_L = seq("ped_l_", 4), A_PED_DB = seq("ped_db_", 4), A_PED_LB = seq("ped_lb_", 4);

  const WP = {
    ruined_s: { top:"#4a4d5c", hi:"#7b7e96", f:"#373a48", f2:"#2b2d39", rim:"#1d1e28", b:"#15161f", m:"rgba(16,16,24,.42)", moss:"rgba(74,98,76,.32)" },
    ruined_w: { top:"#5c534d", hi:"#94857a", f:"#463e39", f2:"#352f2b", rim:"#221d1a", b:"#171412", m:"rgba(22,16,14,.42)", moss:"rgba(84,96,68,.28)" },
    rampart:  { top:"#464a5b", hi:"#8387a3", f:"#323544", f2:"#242733", rim:"#161822", b:"#101119", m:"rgba(14,14,22,.48)", moss:"rgba(62,84,68,.22)" },
    crypt:    { top:"#2f2d3e", hi:"#6b5c8c", f:"#232130", f2:"#191824", rim:"#100f18", b:"#0b0a12", m:"rgba(8,7,14,.52)" },
    mech:     { top:"#3c3e4c", hi:"#8c7b62", f:"#2d2f3b", f2:"#20222c", rim:"#14151d", b:"#0f1016", m:"rgba(12,12,18,.5)" },
    throne:   { top:"#36314a", hi:"#9b82bd", f:"#282438", f2:"#1c1929", rim:"#120f1c", b:"#0a0812", m:"rgba(10,8,18,.52)" },
    interior: { top:"#3f322a", hi:"#8d735c", f:"#31261f", f2:"#241c17", rim:"#17110e", b:"#110c0a", m:"rgba(18,12,9,.45)" }
  };

  const ZONE_PROFILES = {
    ruines_portique:    { floor:F_CF_W, alt:F_RC_W, path:F_RD_G, w:"water",  wall:"ruined_w", br:"warm",   pil:"w", fc:"#dcd2bc", pc:"#ede5cf", wc:"#189ab4", bc:"rgba(159,143,116,.40)", tint:"rgba(255,236,184,.06)", mist:0, motes:18, mRgb:"255,238,168", gCol:"#2d8a5e", gHi:"#8ce3a8", spk:0 },
    ruines_cour:        { floor:F_CF_W, alt:F_RC_W, path:F_RD_G, w:"water",  wall:"ruined_w", br:"warm",   pil:"w", fc:"#dcd2bc", pc:"#ede5cf", wc:"#189ab4", bc:"rgba(159,143,116,.40)", tint:"rgba(255,236,184,.06)", mist:0, motes:18, mRgb:"255,238,168", gCol:"#2d8a5e", gHi:"#8ce3a8", spk:0 },
    ruines_aqueduc:     { floor:F_CF_S, alt:F_RC_S, path:F_DF_B, w:"water2", wall:"ruined_s", br:"slate",  pil:"s", fc:"#4a4e5e", pc:"#585d72", wc:"#182436", bc:"rgba(20,24,38,.34)", tint:"rgba(92,102,168,.1)",  mist:.48, motes:22, mRgb:"168,198,246", gCol:"#426661", gHi:"#7aa69f", spk:0 },
    ruines_cloitre:     { floor:F_RD_P, alt:F_RC_S, path:F_DF_B, w:"water2", wall:"ruined_s", br:"slate",  pil:"m", fc:"#464159", pc:"#5b5572", wc:"#1a2033", bc:"rgba(22,18,36,.36)", tint:"rgba(124,78,176,.13)", mist:.42, motes:26, mRgb:"202,158,252", gCol:"#594d7d", gHi:"#9280bd", spk:0 },
    ruines_cryptes:     { floor:F_DF_M, alt:F_RD_D, path:F_DF_S, w:"water2", wall:"crypt",    br:"slate",  pil:"b", fc:"#2e2d3b", pc:"#444257", wc:"#121829", bc:"rgba(12,10,22,.44)", tint:"rgba(84,48,148,.2)",   mist:.58, motes:30, mRgb:"182,134,252", gCol:"#634890", gHi:"#a886e0", spk:0 },
    ruines_remparts:    { floor:F_RC_S, alt:F_CF_W, path:F_DF_S, w:"water2", wall:"rampart",  br:"slate",  pil:"s", fc:"#494d5c", pc:"#616578", wc:"#1a2335", bc:"rgba(22,22,34,.36)", tint:"rgba(104,92,152,.1)",  mist:.44, motes:22, mRgb:"196,184,234", gCol:"#4b6a58", gHi:"#7fa18c", spk:0 },
    ruines_engrenages:  { floor:F_MECH_S, alt:F_MECH_W, path:F_MECH_B, w:"water2", wall:"mech", br:"mech",  pil:"b", fc:"#3d3f4d", pc:"#56534f", wc:"#151d2e", bc:"rgba(18,18,26,.42)", tint:"rgba(136,104,72,.11)", mist:.32, motes:22, mRgb:"236,196,130", gCol:"#586958", gHi:"#8ca382", spk:10 },
    ruines_bastion:     { floor:F_RC_S, alt:F_DF_S, path:F_RD_P, w:"water2", wall:"rampart",  br:"slate",  pil:"s", fc:"#454759", pc:"#5d5a73", wc:"#171f31", bc:"rgba(18,18,32,.38)", tint:"rgba(110,78,162,.12)", mist:.4,  motes:24, mRgb:"198,168,248", gCol:"#4f615d", gHi:"#829c94", spk:0 },
    ruines_antichambre: { floor:F_RD_P, alt:F_DF_BS, path:F_RC_S, w:"water2", wall:"rampart", br:"slate",  pil:"b", fc:"#3e3a52", pc:"#595570", wc:"#14182b", bc:"rgba(18,14,32,.4)",  tint:"rgba(128,74,184,.15)", mist:.48, motes:30, mRgb:"208,160,254", gCol:"#594d7d", gHi:"#9280bd", spk:4 },
    ruines_archives:    { floor:F_IWOOD, alt:F_ISTONE_B, path:F_ISTONE_G, w:"water", wall:"interior", br:"warm", pil:"w", fc:"#594333", pc:"#5c4a6b", wc:"#211821", bc:"rgba(28,18,14,.34)", tint:"rgba(164,124,188,.07)", mist:0, motes:14, mRgb:"244,218,158", gCol:"#4e705c", gHi:"#82a68f", spk:0 },
    ruines_trone:       { floor:F_RD_G, alt:F_DF_BS, path:F_RD_P, w:"water2", wall:"throne",  br:"throne", pil:"b", fc:"#3a354d", pc:"#564970", wc:"#0e0c1a", bc:"rgba(20,14,36,.42)", tint:"rgba(126,62,198,.18)", mist:.62, motes:38, mRgb:"222,168,255", gCol:"#6b4d96", gHi:"#bc92f0", spk:8, chasm:true }
  };
  const ZONE_IDS = Object.keys(ZONE_PROFILES);

  let _loaded = false, _theme = "ruines_portique", _sess = null;
  const _dims = Object.create(null), _clean = Object.create(null);
  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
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
  const drawShadow = (ctx, cx, cy, rx, ry, a) => el(ctx, `rgba(10,8,20,${(a || 0.3).toFixed(2)})`, cx, cy, rx, ry);
  const resTh = (th, s) => (th && ZONE_PROFILES[th] && th) || (s && s.themeHint && ZONE_PROFILES[s.themeHint] && s.themeHint) || (s && s.areaId && ZONE_PROFILES[s.areaId] && s.areaId) || (ZONE_PROFILES[_theme] ? _theme : "ruines_portique");
  const setCtx = (th, s) => { if (th && ZONE_PROFILES[th]) _theme = th; if (s) _sess = s; };
  const getCell = (s, r, c) => { const g = s && s.grid; return (!g || r < 0 || c < 0 || r >= g.length || c >= g[r].length) ? T_WALL : g[r][c]; };
  function isBorderExitOpening(s, r, c) {
    if (!s || !s.grid || !Array.isArray(s.passages) || s.themeHint === "ruines_archives") return null;
    const rows = s.grid.length, cols = s.grid[0].length, lm = s.landmarks || {};
    const ces = lm.cryptEntries, sg = lm.sovereignGate;
    for (let i = 0; i < s.passages.length; i++) {
      const p = s.passages[i], k = p.kind;
      if (k === "crypt_entry" || k === "crypt_exit" || k === "door_in" || k === "door_exit") continue;
      if (p.id && p.id.startsWith("r_z6_to_z4_")) continue;
      if (ces && ces.some(ce => (ce.dir === "W" || ce.dir === "E") ? (p.x === ce.x && Math.abs(p.y - ce.y) <= 1) : (p.y === ce.y && Math.abs(p.x - ce.x) <= 1))) continue;
      if (k === "boss_gate" && p.y <= 2) continue;
      if (sg && p.y === sg.y && p.x >= sg.x0 && p.x <= sg.x1) continue;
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
    g.addColorStop(0, "rgba(18,12,34,0.50)"); g.addColorStop(1, "rgba(18,12,34,0)");
    ctx.fillStyle = g;
    if (dir === "N") ctx.fillRect(sx, sy, T, 16);
    else if (dir === "S") ctx.fillRect(sx, sy + T - 16, T, 16);
    else if (dir === "W") ctx.fillRect(sx, sy, 16, T);
    else ctx.fillRect(sx + T - 16, sy, 16, T);
  }
  const isWall = (s, r, c) => getCell(s, r, c) === T_WALL && !isBorderExitOpening(s, r, c);
  const isWater = (s, r, c) => { const t = getCell(s, r, c); return t === T_HAZARD || t === T_BRIDGE; };
  const isPath = (s, r, c) => {
    const g = s && s.grid;
    if (g && (r < 0 || c < 0 || r >= g.length || c >= g[0].length)) {
      return Boolean(isBorderExitOpening(s, Math.max(0, Math.min(g.length - 1, r)), Math.max(0, Math.min(g[0].length - 1, c))));
    }
    return isPathTile(getCell(s, r, c)) || Boolean(isBorderExitOpening(s, r, c));
  };
  const isWalk = (s, r, c) => { const t = getCell(s, r, c); return t !== T_WALL && t !== T_HAZARD; };
  const p9 = (n, s, w, e) => !n && !w ? "tl" : !n && !e ? "tr" : !s && !w ? "bl" : !s && !e ? "br" : !n ? "t" : !s ? "b" : !w ? "l" : !e ? "r" : "c";
  const boxAt = (ls, r, c) => { if (!ls) return null; for (let i = 0; i < ls.length; i++) { if (inBox(ls[i], c, r, 0)) return ls[i]; } return null; };
  const rim = (ctx, col, x, y, n, s, w, e, k) => {
    ctx.fillStyle = col;
    if (!n) ctx.fillRect(x, y, T, k); if (!s) ctx.fillRect(x, y + T - k, T, k);
    if (!w) ctx.fillRect(x, y, k, T); if (!e) ctx.fillRect(x + T - k, y, k, T);
  };

  /* INDEX MÉMOÏSÉ DES LANDMARKS, LUMIÈRES, BARRIÈRES, ENGRENAGES & ZONES LIBRES */
  const LM_ARRAYS = [
    "pillars", "brokenColumns", "statues", "braziers", "torches", "lanterns",
    "rocks", "rubble", "signs", "banners", "fences", "props", "scrollRacks", "lecterns"
  ];
  function getLmIndex(s) {
    const lm = s && s.landmarks;
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const byKey = Object.create(null), fenceSet = Object.create(null), keepOut = Object.create(null);
    const lights = [], gears = [];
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
        if (type === "fences") fenceSet[it.x + "," + it.y] = 1;
        else if (type === "braziers") lights.push({ x: it.x, y: it.y, k: it.color === "amber" ? "fire" : "violet" });
        else if (type === "torches") lights.push({ x: it.x, y: it.y, k: it.color === "violet" ? "violet" : "fire" });
        else if (type === "lanterns") lights.push({ x: it.x, y: it.y, k: it.color === "violet" ? "vlamp" : "lamp" });
        else if (type === "pillars" || type === "brokenColumns" || type === "statues") markPad(it.x, it.y, 1);
      }
    }
    if (Array.isArray(lm.gears)) {
      for (let i = 0; i < lm.gears.length; i++) {
        const g = lm.gears[i];
        if (!g || !Number.isFinite(g.x) || !Number.isFinite(g.y)) continue;
        const rad = Number.isFinite(g.r) ? g.r : 0.95;
        gears.push({ x: g.x, y: g.y, r: rad, style: g.style || (i & 1 ? "iron" : "bronze"), dir: i & 1 ? -1 : 1, i });
        markPad(Math.round(g.x), Math.round(g.y), Math.ceil(rad));
        lights.push({ x: g.x, y: g.y, k: g.style === "bronze" ? "gear_b" : "gear_v" });
      }
    }
    if (lm.fountain && Number.isFinite(lm.fountain.x)) { markPad(lm.fountain.x, lm.fountain.y, 1); lights.push({ x: lm.fountain.x, y: lm.fountain.y, k: "cyan" }); }
    const al = lm.bossAltar || lm.altarSpot;
    if (al && Number.isFinite(al.x)) { markPad(al.x, al.y, 2); lights.push({ x: al.x, y: al.y, k: "altar" }); }
    if (s && s.campSpot && Number.isFinite(s.campSpot.x)) { markPad(s.campSpot.x, s.campSpot.y, 1); lights.push({ x: s.campSpot.x, y: s.campSpot.y, k: "camp" }); }
    if (s && s.grid) {
      for (let r = 0; r < s.grid.length; r++) for (let c = 0; c < s.grid[r].length; c++) {
        if (s.grid[r][c] === T_CAMP) { markPad(c, r, 1); lights.push({ x: c, y: r, k: "camp" }); }
      }
    }
    if (Array.isArray(lm.towers)) {
      for (let i = 0; i < lm.towers.length; i++) {
        const tw = lm.towers[i];
        if (tw && tw.style === "chasm_tower") lights.push({ x: (tw.x0 + tw.x1) * 0.5, y: (tw.y0 + tw.y1) * 0.5, k: "beacon" });
      }
    }
    const markList = (arr, rad) => { if (Array.isArray(arr)) arr.forEach(p => p && markPad(p.x, p.y, rad)); };
    markList(s.passages, 2); markList(s.chests || s.chestSpots, 1); markList(s.pois || s.poiSpots, 1);
    markList(lm.npcSpots, 1);
    if (Array.isArray(lm.bridges)) lm.bridges.forEach(b => { if (b) for (let r = b.y0 - 1; r <= b.y1 + 1; r++) for (let c = b.x0 - 1; c <= b.x1 + 1; c++) keepOut[c + "," + r] = 1; });
    if (Array.isArray(lm.stairs)) lm.stairs.forEach(b => { if (b) for (let r = b.y0 - 1; r <= b.y1 + 1; r++) for (let c = b.x0 - 1; c <= b.x1 + 1; c++) keepOut[c + "," + r] = 1; });
    if (Number.isFinite(s.startX)) markPad(s.startX, s.startY, 2);
    const out = { byKey, fenceSet, keepOut, lights, gears, lm };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  /* 1. ENGRENAGES GÉANTS ENCASTRÉS AU SOL (CLIPPÉS PAR TUILE → JOUEUR MARCHE DESSUS) */
  function drawGearWheel(ctx, cx, cy, rPx, angle, isBronze, pulse) {
    const outer = rPx, inner = rPx * 0.8, teeth = Math.max(8, Math.round(rPx / 4.8) * 2);
    // Fosse mécanique sombre sous la roue
    el(ctx, "rgba(10,10,18,.68)", cx, cy, outer + 5, outer + 5);
    ctx.save(); ctx.strokeStyle = "rgba(138,112,78,.28)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, outer + 4, 0, 6.2832); ctx.stroke(); ctx.restore();
    // Halo violet / ambre discret au cœur
    drawGlow(ctx, cx, cy, outer * 0.92, isBronze ? "196,142,255" : "148,112,238", 0.14 + 0.08 * pulse);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
    // Corps denté
    const colBody = isBronze ? "#7a5b39" : "#494d5e", colHi = isBronze ? "#c29862" : "#898fa8", colDark = isBronze ? "#3a291a" : "#222430";
    ctx.fillStyle = colDark;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * 6.2832, a1 = a0 + 0.12 / (teeth / 8), a2 = ((i + 0.5) / teeth) * 6.2832, a3 = a2 + 0.12 / (teeth / 8);
      if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
      ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
      ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
    }
    ctx.closePath(); ctx.fill();
    // Anneau principal et reflet métallique
    ctx.fillStyle = colBody; ctx.beginPath(); ctx.arc(0, 0, inner - 1, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = colHi; ctx.lineWidth = Math.max(1.5, rPx * 0.07);
    ctx.beginPath(); ctx.arc(0, 0, inner - 3, 0, 6.2832); ctx.stroke();
    // Ouvertures / rayons
    const hollow = inner * 0.62;
    ctx.fillStyle = "rgba(14,12,22,.82)";
    ctx.beginPath(); ctx.arc(0, 0, hollow, 0, 6.2832); ctx.fill();
    const spokes = teeth >= 16 ? 6 : 4;
    ctx.strokeStyle = colBody; ctx.lineWidth = Math.max(3, rPx * 0.14);
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * 6.2832;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (inner - 2), Math.sin(a) * (inner - 2)); ctx.stroke();
    }
    ctx.strokeStyle = colHi; ctx.lineWidth = 1;
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * 6.2832;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * (inner - 4), Math.sin(a) * (inner - 4)); ctx.stroke();
    }
    // Moyeu central + rune luminescente
    const hub = Math.max(5, rPx * 0.24);
    ctx.fillStyle = colDark; ctx.beginPath(); ctx.arc(0, 0, hub + 2, 0, 6.2832); ctx.fill();
    ctx.fillStyle = colHi; ctx.beginPath(); ctx.arc(0, 0, hub, 0, 6.2832); ctx.fill();
    ctx.fillStyle = isBronze ? `rgba(226,184,255,${(.62 + .28 * pulse).toFixed(2)})` : `rgba(176,142,255,${(.52 + .26 * pulse).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(0, 0, Math.max(2.5, hub * 0.5), 0, 6.2832); ctx.fill();
    // Rivets sur la jante
    ctx.fillStyle = colDark;
    for (let i = 0; i < spokes * 2; i++) {
      const a = (i / (spokes * 2)) * 6.2832;
      ctx.beginPath(); ctx.arc(Math.cos(a) * (inner - 6), Math.sin(a) * (inner - 6), 1.4, 0, 6.2832); ctx.fill();
    }
    ctx.restore();
  }
  function drawGearsInTile(ctx, sx, sy, r, c, t, s) {
    const idx = getLmIndex(s), gs = idx && idx.gears;
    if (!gs || !gs.length) return;
    for (let i = 0; i < gs.length; i++) {
      const g = gs[i], rPx = g.r * T * 0.88 + 6;
      const dist = Math.hypot(c - g.x, r - g.y) * T;
      if (dist > rPx + T * 1.1) continue;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      const cx = sx + (g.x - c) * T + 16, cy = sy + (g.y - r) * T + 16;
      const spd = g.r >= 1.8 ? 0.24 : 0.42;
      drawGearWheel(ctx, cx, cy, rPx - 6, (t || 0) * spd * g.dir + g.i * 0.7, g.style === "bronze", osc(t, 2.2, g.i * 1.4));
      ctx.restore();
    }
  }

  /* 2. SOLS */
  function drawRuinesFloor(ctx, sx, sy, r, c, th, s, t) {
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
    if (th === "ruines_engrenages" && h % 23 === 0) spr(ctx, F_GRATE[(h >>> 3) % 6], sx, sy, T, T);
    else if (th === "ruines_cryptes") fr(ctx, "rgba(22,14,38,.24)", sx, sy, T, T);
    else if (th === "ruines_cloitre") fr(ctx, "rgba(88,56,128,.1)", sx, sy, T, T);
    else if (th === "ruines_trone") fr(ctx, "rgba(74,40,124,.22)", sx, sy, T, T);
    if (h % 29 === 0 && th !== "ruines_engrenages" && th !== "ruines_trone") sprClean(ctx, (h & 1) ? F_PEB[h % 6] : F_RUB[h % 6], sx + 4, sy + 6, 20, 20);
    if (th === "ruines_antichambre" && (r === 13 || r === 17) && (c === 15 || c === 20)) sprClean(ctx, R_RUNE_GL[(Math.floor((t || 0) * 3) + c) & 7], sx, sy, T, T);
    drawGearsInTile(ctx, sx, sy, r, c, t, s);
    if (s && isWall(s, r - 1, c)) {
      const sh = (th === "ruines_cryptes" || th === "ruines_antichambre" || th === "ruines_trone") ? 9 : 7, hs = Math.ceil(sh * .55);
      fr(ctx, "rgba(10,8,20,.4)", sx, sy, T, hs); fr(ctx, "rgba(10,8,20,.18)", sx, sy + hs, T, sh - hs);
    }
  }

  /* 3. ESCALIERS 2–3 CASES (0 DOUBLE BORDURE CENTRALE) */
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

  /* 4. CHEMINS, CHAUSSÉES & TAPIS (Z9) */
  function drawRuinesPath(ctx, sx, sy, r, c, nb, th, s, t) {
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
      fr(ctx, "#52216b", sx, sy, T, T); fr(ctx, (r + c) & 1 ? "rgba(255,220,255,.04)" : "rgba(18,6,34,.08)", sx, sy, T, T);
      if (!n || !sv || !w || !e) rim(ctx, "rgba(232,196,108,.78)", sx, sy, n, sv, w, e, 2);
      return;
    }
    const arr = th === "ruines_trone" ? F_RD_P : th === "ruines_engrenages" ? F_MECH_B : P.path;
    sprT(ctx, arr[h % arr.length], sx, sy, P.pc);
    if (th === "ruines_trone") {
      fr(ctx, "rgba(136,84,210,.18)", sx, sy, T, T);
      if ((c === 14 || c === 16) && r >= 7 && r <= 29 && (r < 10 || r > 17)) fr(ctx, "rgba(232,196,112,.45)", c === 14 ? sx + 2 : sx + T - 4, sy, 2, T);
    } else if (th === "ruines_antichambre") fr(ctx, "rgba(128,86,196,.12)", sx, sy, T, T);
    else if (th === "ruines_engrenages") fr(ctx, "rgba(168,128,76,.14)", sx, sy, T, T);
    else if (th === "ruines_cryptes") fr(ctx, "rgba(92,66,154,.14)", sx, sy, T, T);
    rim(ctx, P.bc, sx, sy, nP, sP, wP, eP, 2);
    ctx.fillStyle = th === "ruines_trone" ? "rgba(224,194,255,.2)" : "rgba(212,208,232,.12)";
    if (!nP) ctx.fillRect(sx, sy + 2, T, 1); if (!wP) ctx.fillRect(sx + 2, sy, 1, T);
    drawGearsInTile(ctx, sx, sy, r, c, t, s);
  }

  /* 5. DOUVES SOMBRES (4 FRAMES ANIMÉES) & GOUFFRE Z10 */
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
    drawRuinesFloor(ctx, sx, sy, r, c, th, s, t);
    if (!spr(ctx, `r7.${P.w}_${pos}_${f}`, sx, sy, T, T) && !spr(ctx, `r7.${P.w}_c_${f}`, sx, sy, T, T)) fr(ctx, P.wc, sx, sy, T, T);
    fr(ctx, th === "ruines_cryptes" ? "rgba(18,12,42,.48)" : th === "ruines_engrenages" ? "rgba(22,26,38,.44)" : "rgba(20,22,44,.4)", sx, sy, T, T);
    shore(ctx, sx, sy, n, sv, w, e, "#232534", "#5f6278", "#1a1c28", "#484b5f", 4);
    if (pos === "c" && (r * 3 + c * 5) % 5 === 0) {
      const p = osc(t, 2, r * .9 + c * 1.2), gx = sx + 5 + (tileHash(r, c, 19) % 12), gy = sy + 8 + (tileHash(r, c, 37) % 12);
      fr(ctx, `rgba(${th === "ruines_cryptes" ? "162,132,238" : th === "ruines_engrenages" ? "196,174,132" : "162,188,236"},${(.1 + .14 * p).toFixed(2)})`, gx, gy, 10, 2);
      fr(ctx, `rgba(235,232,255,${(.06 + .1 * p).toFixed(2)})`, gx + 3, gy, 4, 1);
    }
  }

  /* 6. PONTS AUTO-ORIENTÉS (0 RAMBARDE EN TRAVERS SUR PONTS 1 RANGÉE) */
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
    else if (mech) ok = spr(ctx, F_MECH_B[(r + c) % F_MECH_B.length], sx, sy, T, T);
    else { const dk = thr ? F_RD_P : warm ? F_DF_W : F_RC_S; ok = spr(ctx, dk[(r * 3 + c) % dk.length], sx, sy, T, T); }
    if (!ok) fr(ctx, warm ? "#6f6459" : mech ? "#5a534a" : thr ? "#544870" : "#595d72", sx, sy, T, T);
    if (thr) { fr(ctx, "rgba(136,84,208,.18)", sx, sy, T, T); if (c === 14 || c === 16) fr(ctx, "rgba(232,196,112,.48)", c === 14 ? sx + 2 : sx + T - 4, sy, 2, T); }
    fr(ctx, "rgba(18,16,28,.26)", sx, sy + 15, T, 1); fr(ctx, "rgba(18,16,28,.2)", sx + 15, sy, 1, T);
    const pD = thr ? "#1c152e" : mech ? "#242228" : "#222330", pM = thr ? "#5a4685" : mech ? "#7a6852" : warm ? "#8a7b6e" : "#6c708a", pH = thr ? "#b89ee6" : mech ? "#c4ab82" : warm ? "#c2b4a4" : "#aeb4cf";
    const barH = y => { fr(ctx, pD, sx, y, T, 5); fr(ctx, pM, sx, y + 1, T, 2); fr(ctx, pH, sx + 2, y + 1, 10, 1); fr(ctx, pH, sx + 20, y + 1, 10, 1); };
    const barV = x => { fr(ctx, pD, x, sy, 5, T); fr(ctx, pM, x + 1, sy, 2, T); fr(ctx, pH, x + 1, sy + 2, 1, 10); fr(ctx, pH, x + 1, sy + 20, 1, 10); };
    if (nH) barH(sy); if (sH) barH(sy + T - 5); if (wH) barV(sx); if (eH) barV(sx + T - 5);
    const pt = (x, y) => { fr(ctx, pD, x, y, 6, 6); fr(ctx, pM, x + 1, y + 1, 4, 4); fr(ctx, pH, x + 1, y + 1, 4, 1); };
    if (h) { if (!wB && nH) pt(sx, sy); if (!wB && sH) pt(sx, sy + T - 6); if (!eB && nH) pt(sx + T - 6, sy); if (!eB && sH) pt(sx + T - 6, sy + T - 6); }
    else if (nB || sB) { if (!nB && wH) pt(sx, sy); if (!nB && eH) pt(sx + T - 6, sy); if (!sB && wH) pt(sx, sy + T - 6); if (!sB && eH) pt(sx + T - 6, sy + T - 6); }
  }

  /* 7. MURS, TOURS (Z5/Z10) & APPLIQUES MURALES DISCRÈTES */
  function drawTowerTile(ctx, sx, sy, r, c, tw, t) {
    const ch = tw.style === "chasm_tower", B = r === tw.y1, Tp = r === tw.y0, L = c === tw.x0, R = c === tw.x1;
    const mid = !L && !R && !Tp && !B, h = tileHash(r, c, 557);
    fr(ctx, ch ? "#191529" : "#252736", sx, sy, T, T);
    if (B) {
      sprT(ctx, W_SF[c % 3], sx, sy, ch ? "#2b2442" : "#3a3d52");
      fr(ctx, ch ? "rgba(62,32,110,.36)" : "rgba(30,28,44,.22)", sx, sy, T, T);
      if (L) fr(ctx, ch ? "#594382" : "#676b87", sx, sy, 3, T);
      if (R) fr(ctx, "#12101e", sx + T - 3, sy, 3, T);
      fr(ctx, ch ? "#100c1f" : "#161824", sx, sy + T - 4, T, 4);
      if (!ch && h % 2 === 0) fr(ctx, "rgba(74,98,76,.32)", sx + 6, sy + 14, 12, 14);
      if (ch && !L && !R) { fr(ctx, "#0e0a1a", sx + 10, sy + 8, 12, 18); fr(ctx, "#a87ce6", sx + 11, sy + 9, 10, 2); }
    } else if (Tp) {
      sprT(ctx, ch ? "r7.s_roof_t" : "r7.s_ramp_t", sx, sy, ch ? "#362b54" : "#494d62");
      fr(ctx, ch ? "rgba(88,48,148,.32)" : "rgba(22,22,36,.22)", sx, sy, T, T);
      // Créneaux brisés (Z5) ou intacts dorés (Z10)
      const hi = ch ? "#b896e8" : "#878ca8";
      if (ch || h % 3 !== 0) fr(ctx, hi, sx + 2, sy, 10, 5);
      if (ch || h % 2 === 0) fr(ctx, hi, sx + 20, sy, 10, 5);
      if (ch) fr(ctx, "rgba(226,192,116,.48)", sx, sy + 6, T, 2);
    } else {
      sprT(ctx, "r7.s_roof_" + (L ? "l" : R ? "r" : "c"), sx, sy, ch ? "#2b2242" : "#3a3e52");
      fr(ctx, ch ? "rgba(74,38,132,.3)" : "rgba(24,24,38,.2)", sx, sy, T, T);
      if (ch && (mid || (!L && !R && r === tw.y0 + 1))) {
        const p = osc(t, 2.5, tw.x0 * .7 + tw.y0 * .5);
        el(ctx, "rgba(18,12,32,.75)", sx + 16, sy + 16, 10, 10);
        el(ctx, `rgba(196,128,255,${(.62 + .3 * p).toFixed(2)})`, sx + 16, sy + 16, 6 + p * 2, 6 + p * 2);
        el(ctx, `rgba(255,232,168,${(.75 + .22 * p).toFixed(2)})`, sx + 16, sy + 16, 3, 3);
      } else if (!ch && mid) {
        fr(ctx, "rgba(14,14,22,.46)", sx + 5, sy + 5, 22, 22);
        sprClean(ctx, F_RUB[h % 6], sx + 6, sy + 8, 20, 20);
      }
      if (L) fr(ctx, ch ? "#7e64ad" : "#707491", sx, sy, 3, T);
      if (R) fr(ctx, "#141221", sx + T - 3, sy, 3, T);
    }
    return true;
  }
  function drawRuinesWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const rb = WE.RUINES_BUILDINGS;
    if (rb && rb.drawWallTile && rb.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) return true;
    if (s && isBorderExitOpening(s, r, c)) return true;
    if (s) { nW = isWall(s, r - 1, c); sW = isWall(s, r + 1, c); wW = isWall(s, r, c - 1); eW = isWall(s, r, c + 1); }
    const s2W = s ? isWall(s, r + 2, c) : sW;
    if (th === "ruines_archives") {
      const P = WP.interior, pf = (r <= 2 || c <= 1 || c >= 20) ? "r7.int_swall_" : "r7.int_cwall_";
      fr(ctx, P.b, sx, sy, T, T);
      if (!sW) {
        if (!spr(ctx, pf + "b", sx, sy, T, T)) { fr(ctx, P.f2, sx, sy, T, T); fr(ctx, P.rim, sx, sy + T - 4, T, 4); }
        fr(ctx, "rgba(62,40,78,.14)", sx, sy, T, T);
        if (r === 2 && (c === 8 || c === 13)) drawTorchSprite(ctx, sx, sy - 6, t, false, false);
      } else if (!s2W) sprT(ctx, pf + "m", sx, sy, P.f);
      else if (!nW || !wW || !eW) { sprT(ctx, pf + "t", sx, sy, P.top); fr(ctx, "rgba(18,12,24,.38)", sx, sy, T, T); if (!nW) fr(ctx, P.hi, sx, sy, T, 2); if (!wW) fr(ctx, P.hi, sx, sy, 2, T); if (!eW) fr(ctx, P.hi, sx + T - 2, sy, 2, T); }
      return true;
    }
    const lm = s && s.landmarks;
    const ab = th === "ruines_cour" && lm && lm.archivesBuilding;
    if (ab && inBox(ab, c, r, 0)) {
      const B = r === ab.y1, Tp = r === ab.y0, L = c === ab.x0, R = c === ab.x1;
      fr(ctx, "#232534", sx, sy, T, T);
      sprT(ctx, B ? W_SF[c % 3] : Tp ? "r7.s_roof_t" : L ? "r7.s_roof_l" : R ? "r7.s_roof_r" : "r7.s_roof_c", sx, sy, B ? "#3d4054" : "#303347");
      fr(ctx, "rgba(104,76,152,.16)", sx, sy, T, T);
      if (Tp) fr(ctx, "#7a7d9e", sx, sy, T, 2); if (B) fr(ctx, "#161722", sx, sy + T - 3, T, 3);
      return true;
    }
    const tw = lm && boxAt(lm.towers, r, c);
    if (tw && drawTowerTile(ctx, sx, sy, r, c, tw, t)) return true;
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
      // Bannières & torches murales espacées (cryptes, engrenages, antichambre, trône)
      if ((k === "throne" || th === "ruines_antichambre") && c % 6 === 2 && wW && eW) {
        const sw = Math.sin((t || 0) * 2.2 + c) * 1.4;
        fr(ctx, "#c89a4e", sx + 7, sy - 2, 18, 3);
        ctx.fillStyle = "#481f6e"; ctx.beginPath();
        ctx.moveTo(sx + 9, sy + 1); ctx.lineTo(sx + 23, sy + 1);
        ctx.lineTo(sx + 23 + sw, sy + 24); ctx.lineTo(sx + 16 + sw, sy + 29); ctx.lineTo(sx + 9 + sw, sy + 24);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#e6c06e"; ctx.lineWidth = 1.2; ctx.stroke();
        fr(ctx, "#f0ce82", sx + 15 + sw * 0.4, sy + 8, 2, 8); fr(ctx, "#f0ce82", sx + 13 + sw * 0.4, sy + 11, 6, 2);
      } else if ((k === "crypt" || k === "mech" || th === "ruines_bastion") && c % 7 === 3 && wW && eW && r > 0) {
        drawTorchSprite(ctx, sx + 2, sy - 8, t, k !== "mech", true);
      }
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

  /* 8. DÉCORS B3 : PILIERS, COLONNES BRISÉES, STATUES, BRASIERS, TORCHES, LANTERNES, PROPS */
  function drawPillar(ctx, sx, sy, r, c, th, t) {
    const P = prof(th), pk = P.pil || "s", h = tileHash(r, c, 419);
    const tall = th === "ruines_antichambre" || th === "ruines_trone" || th === "ruines_bastion";
    const k = tall ? (h % 3 === 0 ? `r7.pil_${pk}_md` : `r7.pil_${pk}_3`) : (h % 4 === 0 ? `r7.pil_${pk}_sq` : h % 2 === 0 ? `r7.pil_${pk}_3` : `r7.pil_${pk}_2`);
    const is3 = k.endsWith("_3") || k.endsWith("_md");
    const dw = 28, dh = is3 ? 52 : 40, dx = sx + 2, dy = sy + 30 - dh;
    drawShadow(ctx, sx + 16, sy + 27, 13, 6, 0.36);
    if (!sprClean(ctx, k, dx, dy, dw, dh)) {
      fr(ctx, "#2c2e3d", sx + 7, sy - 10, 18, 36); fr(ctx, "#666b85", sx + 6, sy - 12, 20, 6);
      fr(ctx, "#8c92b0", sx + 6, sy - 12, 20, 2); fr(ctx, "#1b1d28", sx + 5, sy + 24, 22, 5);
    }
    if (th === "ruines_trone" || th === "ruines_antichambre") {
      fr(ctx, `rgba(196,138,255,${(.28 + .16 * osc(t, 1.8, c)).toFixed(2)})`, sx + 12, sy + 12, 8, 2);
      fr(ctx, "rgba(222,188,108,.36)", sx + 8, dy + 4, 16, 2);
    } else if ((th === "ruines_portique" || th === "ruines_cloitre" || th === "ruines_remparts") && h % 2 === 0) {
      fr(ctx, "rgba(74,104,76,.38)", sx + 6, sy + 18, 6, 9); fr(ctx, "rgba(96,128,90,.3)", sx + 18, sy + 14, 5, 7);
    }
  }
  function drawBrokenColumn(ctx, sx, sy, r, c, th) {
    const pk = prof(th).pil || "s", h = tileHash(r, c, 331);
    const k = h % 3 === 0 ? `r7.pil_${pk}_1` : `r7.pil_${pk}_2`, dh = h % 3 === 0 ? 28 : 38;
    drawShadow(ctx, sx + 14, sy + 26, 14, 6, 0.34);
    drawShadow(ctx, sx + 23, sy + 28, 7, 4, 0.28);
    // Tambour brisé couché au sol
    el(ctx, pk === "w" ? "#453d37" : "#303342", sx + 23, sy + 26, 7, 4.5);
    el(ctx, pk === "w" ? "#8c7f74" : "#70758f", sx + 21, sy + 24, 6, 3.5);
    sprClean(ctx, k, sx + 1, sy + 29 - dh, 26, dh);
    // Éclats & mousse
    sprClean(ctx, F_PEB[h % 6], sx + 2, sy + 20, 14, 12);
    if (th !== "ruines_engrenages") fr(ctx, "rgba(78,108,76,.4)", sx + 6, sy + 21, 5, 5);
  }
  function drawStatue(ctx, sx, sy, r, c, t, it, th) {
    const kd = (it && it.kind) || "automaton", p = osc(t, 2.2, c * .9 + r * .6);
    const isGuard = kd === "sovereign_guard", isWarden = kd === "warden", isShadow = kd === "shadow";
    drawShadow(ctx, sx + 16, sy + 28, 13, 6, 0.42);
    // Socle sculpté (fdr_dungeon_animations ped_*)
    const pf = Math.floor((t || 0) * 2) & 3;
    if (!sprClean(ctx, (isShadow || isGuard ? A_PED_DB : th === "ruines_portique" ? A_PED_L : A_PED_D)[pf & 3], sx + 2, sy + 8, 28, 22)) {
      fr(ctx, "#2b2d3c", sx + 4, sy + 16, 24, 13); fr(ctx, "#727694", sx + 4, sy + 15, 24, 3);
    }
    const oy = isGuard ? -22 : -16;
    if (isShadow) {
      el(ctx, "rgba(22,16,38,.92)", sx + 16, sy + 10 + oy, 8, 11);
      fr(ctx, "#261d40", sx + 9, sy + 2 + oy, 14, 22);
      fr(ctx, "#3f2e66", sx + 11, sy - 4 + oy, 10, 9);
      fr(ctx, "#100c1c", sx + 12, sy - 1 + oy, 8, 5);
      fr(ctx, `rgba(206,136,255,${(.65 + .35 * p).toFixed(2)})`, sx + 13, sy + 1 + oy, 2, 2);
      fr(ctx, `rgba(206,136,255,${(.65 + .35 * p).toFixed(2)})`, sx + 17, sy + 1 + oy, 2, 2);
      drawGlow(ctx, sx + 16, sy + 1 + oy, 18, "178,108,255", 0.14 + 0.08 * p);
    } else if (isWarden) {
      // Cape + épée/hallebarde verticale
      fr(ctx, "#2d2c3f", sx + 8, sy + 3 + oy, 16, 21);
      fr(ctx, "#6c6f8a", sx + 10, sy + 4 + oy, 12, 11);
      fr(ctx, "#4f526b", sx + 11, sy - 4 + oy, 10, 8);
      fr(ctx, "#8e93b0", sx + 12, sy - 5 + oy, 8, 2);
      fr(ctx, `rgba(148,188,255,${(.6 + .35 * p).toFixed(2)})`, sx + 13, sy - 1 + oy, 2, 2);
      fr(ctx, `rgba(148,188,255,${(.6 + .35 * p).toFixed(2)})`, sx + 17, sy - 1 + oy, 2, 2);
      // Hallebarde antique
      fr(ctx, "#8c7656", sx + 24, sy - 8 + oy, 2, 34); fr(ctx, "#b8bfd6", sx + 22, sy - 10 + oy, 6, 6);
    } else if (isGuard) {
      // Garde du Souverain Déchu (Z8)
      fr(ctx, "#3d2254", sx + 6, sy + 6 + oy, 20, 26);
      fr(ctx, "#4e4d66", sx + 9, sy + 5 + oy, 14, 15);
      fr(ctx, "#c8a45c", sx + 10, sy + 8 + oy, 12, 2); fr(ctx, "#c8a45c", sx + 15, sy + 6 + oy, 2, 12);
      fr(ctx, "#6f7191", sx + 6, sy + 5 + oy, 5, 6); fr(ctx, "#6f7191", sx + 21, sy + 5 + oy, 5, 6);
      // Heaume couronné
      fr(ctx, "#52516e", sx + 11, sy - 4 + oy, 10, 9);
      fr(ctx, "#dfc076", sx + 10, sy - 7 + oy, 12, 3); fr(ctx, "#dfc076", sx + 15, sy - 10 + oy, 2, 4);
      fr(ctx, `rgba(218,148,255,${(.72 + .28 * p).toFixed(2)})`, sx + 13, sy + oy, 6, 2);
      // Lance runique
      fr(ctx, "#786652", sx + 25, sy - 10 + oy, 2, 40);
      el(ctx, `rgba(216,158,255,${(.75 + .22 * p).toFixed(2)})`, sx + 26, sy - 12 + oy, 3, 5);
      drawGlow(ctx, sx + 26, sy - 11 + oy, 18, "196,128,255", 0.16 + 0.08 * p);
    } else {
      // Automate ancien bronze/ardoise
      fr(ctx, "#46423d", sx + 9, sy + 6 + oy, 14, 17);
      fr(ctx, "#7d684c", sx + 6, sy + 5 + oy, 5, 8); fr(ctx, "#7d684c", sx + 21, sy + 5 + oy, 5, 8);
      fr(ctx, "#9e8560", sx + 10, sy + 6 + oy, 12, 9);
      fr(ctx, "#5e503c", sx + 11, sy - 3 + oy, 10, 9);
      fr(ctx, "#b89b6e", sx + 11, sy - 3 + oy, 10, 2);
      // Cœur runique & visière
      el(ctx, `rgba(202,138,255,${(.62 + .32 * p).toFixed(2)})`, sx + 16, sy + 10 + oy, 2.5, 2.5);
      fr(ctx, `rgba(248,204,116,${(.65 + .3 * p).toFixed(2)})`, sx + 13, sy + oy, 6, 2);
      if (th === "ruines_cour" || th === "ruines_portique") fr(ctx, "rgba(74,104,76,.36)", sx + 8, sy + 18 + oy, 6, 5);
    }
  }
  function drawTorchSprite(ctx, sx, sy, t, isViolet, isWall) {
    const f = (Math.floor((t || 0) * 9) + Math.abs(Math.round(sx + sy))) & 7;
    if (!sprClean(ctx, (isViolet ? A_TRC_D : A_TRC_RD)[f], sx + 4, sy - (isWall ? 2 : 12), 24, 42)) {
      fr(ctx, "#4b382a", sx + 14, sy + 8, 4, 16);
      el(ctx, isViolet ? "#b87cff" : "#ffaa44", sx + 16, sy + 6, 5, 7);
    }
    const p = osc(t, 6.2, sx * .1 + sy * .1);
    if (isViolet) {
      el(ctx, `rgba(184,112,255,${(.58 + .25 * p).toFixed(2)})`, sx + 16, sy + (isWall ? 7 : -2), 5 + p, 7 + p);
      el(ctx, `rgba(246,222,255,${(.68 + .24 * p).toFixed(2)})`, sx + 16, sy + (isWall ? 8 : -1), 2.5, 3.5);
    }
    drawGlow(ctx, sx + 16, sy + (isWall ? 7 : -2), 20 + p * 4, isViolet ? "178,108,255" : "255,172,76", 0.18 + 0.08 * p);
  }
  function drawBrazier(ctx, sx, sy, r, c, t, it, th) {
    const isViolet = (it && it.color === "violet") || th === "ruines_cryptes" || th === "ruines_cloitre" || th === "ruines_antichambre" || th === "ruines_trone";
    const f = (Math.floor((t || 0) * 8) + r * 3 + c) & 7, p = osc(t, 5.4, r * .9 + c * .7);
    drawShadow(ctx, sx + 16, sy + 27, 12, 5.5, 0.42);
    const arr = th === "ruines_trone" || th === "ruines_antichambre" ? A_BRZ_CS : th === "ruines_portique" ? A_BRZ_CW : th === "ruines_cryptes" ? A_BRZ_C : isViolet ? A_BRZ_D : A_BRZ_L;
    if (!sprClean(ctx, arr[f], sx + 2, sy - 14, 28, 44)) {
      if (!sprClean(ctx, A_BRZ_RD[f], sx + 4, sy + 4, 24, 24)) {
        fr(ctx, "#353747", sx + 8, sy + 16, 16, 11); fr(ctx, "#666b85", sx + 6, sy + 12, 20, 5);
      }
    }
    // Flamme violette vibrante superposée si brasier mystique
    if (isViolet) {
      el(ctx, `rgba(148,72,240,${(.62 + .24 * p).toFixed(2)})`, sx + 16, sy + 1, 8 + p * 2, 10 + p * 2);
      el(ctx, `rgba(218,162,255,${(.72 + .2 * p).toFixed(2)})`, sx + 16, sy + 3, 4.5 + p, 6 + p);
      el(ctx, "rgba(255,244,255,.85)", sx + 16, sy + 6, 2, 2.5);
    }
    drawGlow(ctx, sx + 16, sy + 4, 28 + p * 6, isViolet ? "178,108,255" : "255,168,78", 0.22 + 0.08 * p);
  }
  function drawLantern(ctx, sx, sy, r, c, t, it, th) {
    const isViolet = (it && it.color === "violet") || th === "ruines_engrenages" || th === "ruines_cryptes";
    const p = osc(t, 3.4, r * 1.1 + c * .8);
    drawShadow(ctx, sx + 16, sy + 28, 9, 4, 0.35);
    // Lampadaire ancien fer forgé + lanterne allumée
    fr(ctx, "#20222e", sx + 13, sy + 24, 6, 5); fr(ctx, "#3a3d52", sx + 14, sy + 2, 4, 23);
    fr(ctx, "#5a5f78", sx + 14, sy + 2, 1, 22); fr(ctx, "#2c2f40", sx + 11, sy + 1, 10, 3);
    // Cage & cœur lumineux
    fr(ctx, "#181a24", sx + 11, sy + 3, 10, 10);
    fr(ctx, isViolet ? `rgba(212,158,255,${(.82 + .18 * p).toFixed(2)})` : `rgba(255,222,132,${(.84 + .16 * p).toFixed(2)})`, sx + 12, sy + 4, 8, 8);
    fr(ctx, isViolet ? "#ffffff" : "#fff8d6", sx + 14, sy + 6, 4, 4);
    fr(ctx, "#2c2f40", sx + 11, sy + 12, 10, 2);
    fr(ctx, "#c8a45c", sx + 14, sy - 1, 4, 2);
    drawGlow(ctx, sx + 16, sy + 8, 22 + p * 4, isViolet ? "196,136,255" : "255,204,116", 0.2 + 0.08 * p);
  }
  function drawSign(ctx, sx, sy, r, c) {
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.34);
    const h = tileHash(r, c, 211), k = h % 3 === 0 ? "r7.sign_dir_r" : h % 3 === 1 ? "r7.sign_dir_l" : F_SIGN[h % 3];
    if (!sprClean(ctx, k, sx + 2, sy + 1, 28, 28)) {
      fr(ctx, "#4a3626", sx + 14, sy + 14, 4, 14); fr(ctx, "#78583d", sx + 5, sy + 5, 22, 12);
      fr(ctx, "#a8825d", sx + 6, sy + 6, 20, 2); fr(ctx, "#302116", sx + 5, sy + 16, 22, 2);
    }
  }
  function drawBanner(ctx, sx, sy, r, c, t, it, th) {
    drawShadow(ctx, sx + 16, sy + 28, 9, 3.5, 0.3);
    const f = Math.floor((t || 0) * 3.8 + c) % 5, warm = prof(th).br === "warm";
    fr(ctx, "#3a3d4f", sx + 14, sy - 6, 3, 34); fr(ctx, "#c8a45c", sx + 13, sy - 8, 5, 3);
    const arr = (it && it.color === "green") ? A_BNR_SG : warm ? A_BNR_WR : A_BNR_SR;
    if (!sprClean(ctx, arr[f], sx + 4, sy - 6, 24, 34)) sprClean(ctx, A_BNR_DR[f & 3], sx + 4, sy - 2, 24, 24);
  }
  function drawFence(ctx, sx, sy, r, c, idx, th) {
    const fs = idx.fenceSet, w = Boolean(fs[(c - 1) + "," + r]), e = Boolean(fs[(c + 1) + "," + r]);
    const n = Boolean(fs[c + "," + (r - 1)]), sv = Boolean(fs[c + "," + (r + 1)]);
    const warm = prof(th).br === "warm", dC = warm ? "#2b231e" : "#1f2230", mC = warm ? "#6e6156" : "#555973", hC = warm ? "#b09e8c" : "#9297b5";
    drawShadow(ctx, sx + 16, sy + 24, 15, 5, 0.28);
    if (w || e) {
      fr(ctx, dC, sx + (w ? 0 : 6), sy + 12, (w ? 16 : 10) + (e ? 16 : 10), 12);
      fr(ctx, mC, sx + (w ? 0 : 7), sy + 13, (w ? 16 : 9) + (e ? 16 : 9), 8);
      fr(ctx, hC, sx + (w ? 0 : 7), sy + 13, (w ? 16 : 9) + (e ? 16 : 9), 2);
      fr(ctx, dC, sx + 14, sy + 16, 4, 4);
    }
    if (n || sv) {
      fr(ctx, dC, sx + 11, sy + (n ? 0 : 8), 10, (n ? 16 : 8) + (sv ? 16 : 8));
      fr(ctx, mC, sx + 12, sy + (n ? 0 : 9), 8, (n ? 16 : 7) + (sv ? 16 : 7));
      fr(ctx, hC, sx + 12, sy + (n ? 0 : 9), 2, (n ? 16 : 7) + (sv ? 16 : 7));
    }
    if (!w || !e || n || sv) {
      fr(ctx, dC, sx + 10, sy + 7, 12, 19); fr(ctx, mC, sx + 11, sy + 8, 10, 16);
      fr(ctx, hC, sx + 10, sy + 6, 12, 4); fr(ctx, "#d2c8e8", sx + 11, sy + 6, 10, 1);
    }
  }
  function drawRock(ctx, sx, sy, r, c, it, th) {
    const h = tileHash(r, c, 613), big = it && (it.size === "lg" || it.kind === "boulder");
    drawShadow(ctx, sx + 16, sy + 26, big ? 15 : 11, big ? 7 : 5, 0.34);
    const k = big ? F_BOULD[h & 3] : (h & 1) ? F_ROCK_M[h & 3] : F_ROCK_S[h & 3];
    if (!sprClean(ctx, k, sx + (big ? 0 : 4), sy + (big ? 0 : 6), big ? 32 : 24, big ? 32 : 24)) {
      el(ctx, "#3d4052", sx + 16, sy + 20, 10, 8); el(ctx, "#727691", sx + 14, sy + 17, 7, 5);
    }
    if (th === "ruines_portique" || th === "ruines_cloitre") fr(ctx, "rgba(74,104,76,.32)", sx + 8, sy + 20, 6, 4);
  }
  function drawRubble(ctx, sx, sy, r, c) {
    const h = tileHash(r, c, 739);
    drawShadow(ctx, sx + 16, sy + 25, 13, 5, 0.28);
    if (!sprClean(ctx, F_RUB[h % 6], sx + 2, sy + 6, 28, 26)) {
      el(ctx, "#4a4e62", sx + 12, sy + 22, 6, 4); el(ctx, "#666b85", sx + 21, sy + 24, 5, 3);
    }
    sprClean(ctx, F_PEB[(h >>> 3) % 6], sx + 10, sy + 14, 16, 16);
  }
  function drawProp(ctx, sx, sy, r, c, t, it, th) {
    const kd = (it && it.kind) || "rubble", h = tileHash(r, c, 877), warm = prof(th).br === "warm";
    if (kd === "rubble") return drawRubble(ctx, sx, sy, r, c);
    if (kd === "crate_ruin" || kd === "crate") {
      drawShadow(ctx, sx + 16, sy + 27, 11, 5, 0.36);
      if (!sprClean(ctx, (warm ? F_CRATE_O : F_CRATE_M)[h & 3], sx + 3, sy + 3, 26, 26)) {
        fr(ctx, "#5a412e", sx + 6, sy + 8, 20, 20); fr(ctx, "#8a684a", sx + 7, sy + 9, 18, 3);
      }
      return;
    }
    if (kd === "gear_heap") {
      drawShadow(ctx, sx + 16, sy + 26, 13, 6, 0.36);
      drawGearWheel(ctx, sx + 12, sy + 21, 9, 0.3, true, osc(t, 1.5, c));
      drawGearWheel(ctx, sx + 21, sy + 17, 7, -0.4, false, osc(t, 1.5, r));
      fr(ctx, "#c29862", sx + 9, sy + 24, 6, 2); fr(ctx, "#898fa8", sx + 18, sy + 25, 5, 2);
      return;
    }
    if (kd === "tablet_stack") {
      drawShadow(ctx, sx + 16, sy + 27, 12, 5, 0.34);
      sprClean(ctx, R_RUNE_ST[h & 3], sx + 3, sy + 4, 24, 24);
      sprClean(ctx, "r7.int_scroll_a", sx + 12, sy + 14, 16, 16);
      fr(ctx, `rgba(202,146,255,${(.4 + .28 * osc(t, 2.2, r + c)).toFixed(2)})`, sx + 9, sy + 12, 8, 2);
      return;
    }
    if (kd === "crystal_cluster") {
      drawShadow(ctx, sx + 16, sy + 27, 10, 4.5, 0.34);
      sprClean(ctx, F_CRYST[(Math.floor((t || 0) * 3) + h) & 7], sx + 4, sy - 6, 24, 36);
      drawGlow(ctx, sx + 16, sy + 12, 20, "182,128,255", 0.22);
      return;
    }
    if (kd === "logs") { drawShadow(ctx, sx + 16, sy + 25, 11, 4.5, 0.3); sprClean(ctx, "r7.logs", sx + 3, sy + 6, 26, 24); return; }
    if (kd === "chains") { sprClean(ctx, F_CHAIN[h % 5], sx + 4, sy + 4, 24, 24); return; }
    if (kd === "urn" || kd === "pot") { drawShadow(ctx, sx + 16, sy + 26, 8, 4, 0.32); sprClean(ctx, "r7.int_pot", sx + 5, sy + 5, 22, 24); return; }
    drawRubble(ctx, sx, sy, r, c);
  }
  function drawInteriorFallback(ctx, sx, sy, type, it) {
    if (type === "scrollRacks") {
      drawShadow(ctx, sx + 16, sy + 27, 12, 5, 0.3);
      if (!sprClean(ctx, "r7.int_shelf_a", sx, sy - 2, 32, 32)) fr(ctx, "#523a29", sx + 4, sy + 4, 24, 24);
    } else if (type === "lecterns") {
      drawShadow(ctx, sx + 16, sy + 27, 9, 4, 0.3);
      fr(ctx, "#4a3525", sx + 12, sy + 14, 8, 13); fr(ctx, "#73543a", sx + 6, sy + 6, 20, 10);
      sprClean(ctx, "r7.int_scroll_b", sx + 8, sy + 3, 16, 16);
    }
  }
  function drawScatter(ctx, sx, sy, r, c, th, idx) {
    if (th === "ruines_archives" || (idx && idx.keepOut[c + "," + r])) return;
    const h = tileHash(r, c, 919);
    if (h % 19 === 0) sprClean(ctx, F_PEB[(h >>> 3) % 6], sx + 5 + (h % 7), sy + 7 + ((h >>> 4) % 7), 16, 16);
    else if (h % 37 === 0 && th !== "ruines_trone" && th !== "ruines_engrenages") sprClean(ctx, F_RUB[(h >>> 5) % 6], sx + 4, sy + 6, 20, 18);
    else if (h % 29 === 0 && th === "ruines_engrenages") {
      el(ctx, "rgba(22,20,28,.4)", sx + 16, sy + 18, 5, 4);
      el(ctx, "#7a5e3c", sx + 15, sy + 17, 4, 3); fr(ctx, "#222", sx + 14, sy + 16, 2, 2);
    } else if (h % 31 === 0 && (th === "ruines_portique" || th === "ruines_cloitre" || th === "ruines_remparts")) {
      fr(ctx, "rgba(74,104,76,.38)", sx + 8 + (h % 10), sy + 12 + ((h >>> 2) % 10), 4, 3);
      fr(ctx, "rgba(112,144,108,.3)", sx + 10 + (h % 8), sy + 10 + ((h >>> 3) % 10), 2, 2);
    } else if (h % 43 === 0 && (th === "ruines_cryptes" || th === "ruines_cloitre")) {
      fr(ctx, "rgba(176,128,242,.26)", sx + 13, sy + 15, 5, 2);
    }
  }

  const DECAL_FN = {
    pillars: (a) => drawPillar(a.ctx, a.sx, a.sy, a.r, a.c, a.th, a.t),
    brokenColumns: (a) => drawBrokenColumn(a.ctx, a.sx, a.sy, a.r, a.c, a.th),
    statues: (a) => drawStatue(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it, a.th),
    braziers: (a) => drawBrazier(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it, a.th),
    torches: (a) => drawTorchSprite(a.ctx, a.sx, a.sy, a.t, a.it && a.it.color === "violet", false),
    lanterns: (a) => drawLantern(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it, a.th),
    signs: (a) => drawSign(a.ctx, a.sx, a.sy, a.r, a.c),
    banners: (a) => drawBanner(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it, a.th),
    fences: (a) => drawFence(a.ctx, a.sx, a.sy, a.r, a.c, a.idx, a.th),
    rocks: (a) => drawRock(a.ctx, a.sx, a.sy, a.r, a.c, a.it, a.th),
    rubble: (a) => drawRubble(a.ctx, a.sx, a.sy, a.r, a.c),
    props: (a) => drawProp(a.ctx, a.sx, a.sy, a.r, a.c, a.t, a.it, a.th),
    scrollRacks: (a) => { if (!a.rb) drawInteriorFallback(a.ctx, a.sx, a.sy, "scrollRacks", a.it); },
    lecterns: (a) => { if (!a.rb) drawInteriorFallback(a.ctx, a.sx, a.sy, "lecterns", a.it); }
  };

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
    const s = rc && rc.session, t = (rc && rc.t) || 0, idx = getLmIndex(s), rb = WE.RUINES_BUILDINGS;
    if (tile === T_CAMP) {
      drawShadow(ctx, sx + 16, sy + 21, 17, 11, 0.34);
      el(ctx, "rgba(62,50,42,.55)", sx + 16, sy + 20, 15, 9.5);
      ctx.save(); ctx.strokeStyle = "rgba(242,202,126,.46)"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.ellipse(sx + 16, sy + 20, 15, 10, 0, 0, 6.2832); ctx.stroke(); ctx.restore();
      drawGlow(ctx, sx + 16, sy + 18, 26, "255,186,92", 0.16 + 0.06 * osc(t, 4.2, c));
    }
    const list = idx && idx.byKey[c + "," + r];
    if (list) {
      for (let i = 0; i < list.length; i++) {
        const fn = DECAL_FN[list[i].type];
        if (fn) fn({ ctx, sx, sy, r, c, t, it: list[i].item, idx, th, rb });
      }
    } else if (tile === T_FLOOR && (!idx || !idx.keepOut[c + "," + r])) drawScatter(ctx, sx, sy, r, c, th, idx);
    if (rb && rb.drawGroundDecal) rb.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
  }

  /* 9. RELIEF : MOUSSES/LIERRE VIVANTS, FONTAINE Z1, AUTEL UNIQUE Z10, PASSAGES */
  function drawGrass(ctx, sx, sy, r, c, t, th, ex) {
    const P = prof(th), pDx = (ex && ex.pDx) || 0, pDy = (ex && ex.pDy) || 0;
    const dist = Math.hypot(pDx, pDy), mov = Boolean(ex && ex.mov);
    const push = Math.max(0, 1 - dist / 1.15) * (mov ? 6.5 : 3);
    const h = tileHash(r, c, 647), wind = Math.sin((t || 0) * 1.9 + c * .7 + r * .5) * 1.8;
    // Touffe base mousse & lierre
    for (let i = 0; i < 5; i++) {
      const bx = sx + 5 + i * 5.5 + ((h + i * 7) % 3), by = sy + 22 + ((i + h) & 1) * 3.5;
      const sway = wind + (bx >= sx + 16 + pDx * 16 ? 1 : -1) * push;
      ctx.strokeStyle = (i & 1) ? P.gCol : P.gHi;
      ctx.lineWidth = i === 2 ? 2.4 : 1.9;
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + sway * 0.45, by - 5, bx + sway, by - 9 - (i % 3) * 2.5);
      ctx.stroke();
    }
    // Minuscule spore violette/fleur de mousse
    if (h % 3 === 0) {
      el(ctx, th === "ruines_cryptes" || th === "ruines_cloitre" ? "rgba(206,154,255,.7)" : "rgba(154,212,172,.58)",
        sx + 9 + (h % 14) + wind * 0.5, sy + 16 + ((h >>> 2) % 6), 1.6, 1.6);
    }
    return true;
  }
  function drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, mov) {
    const P = prof(_theme), dist = Math.hypot(pDx || 0, pDy || 0);
    const part = Math.max(0, 1 - dist / .92) * (mov ? 7 : 3.2), wind = Math.sin((t || 0) * 2.2 + c * .8) * 1.3;
    for (let i = 0; i < 4; i++) {
      const bx = sx + 6 + i * 6.5;
      ctx.strokeStyle = i % 2 === 0 ? P.gCol : P.gHi;
      ctx.globalAlpha = 0.78; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(bx, sy + 28); ctx.lineTo(bx + wind + (bx < sx + 16 ? -1 : 1) * part, sy + 19 - (i & 1) * 3);
      ctx.stroke();
    }
    // Poussière / spores soulevées quand le joueur avance
    if (mov && dist < 0.72) {
      const a = Math.max(0, 0.55 - dist * 0.7), ph = (t || 0) * 6;
      for (let i = 0; i < 3; i++) {
        const px = sx + 10 + i * 6 + Math.sin(ph + i * 2) * 3, py = sy + 22 - ((ph * 2 + i * 4) % 9);
        ctx.fillStyle = `rgba(210,188,242,${a.toFixed(2)})`;
        ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
      }
    }
    ctx.globalAlpha = 1;
    return true;
  }
  function drawFountain(ctx, sx, sy, t) {
    const p = osc(t, 2.1, 0);
    el(ctx, "rgba(14,18,30,.48)", sx + 16, sy + 22, 16.5, 11); el(ctx, "#52576b", sx + 16, sy + 18, 15.5, 10.5);
    el(ctx, "#7a809c", sx + 16, sy + 17, 13.5, 8.5); el(ctx, "#26466b", sx + 16, sy + 17, 11.2, 7);
    el(ctx, `rgba(128,198,248,${(.4 + .2 * p).toFixed(2)})`, sx + 16, sy + 17, 6.5 + p * 2.5, 4 + p);
    fr(ctx, "#8c91ab", sx + 14, sy + 8, 4, 10); el(ctx, "#c8dcf5", sx + 16, sy + 8, 3, 2);
    drawGlow(ctx, sx + 16, sy + 15, 30, "128,196,248", 0.18 + 0.08 * p);
    return true;
  }
  function drawBossAltar(ctx, sx, sy, t, ex) {
    const alive = !ex || ex.bossAlive !== false, p = osc(t, 2.6, .4), f = Math.floor((t || 0) * 5) & 3;
    el(ctx, "rgba(12,8,24,.56)", sx + 16, sy + 19, 18, 12.5);
    if (!spr(ctx, alive ? R_RUNE_DPA[f] : R_RUNE_DP[f], sx, sy, T, T)) el(ctx, "rgba(148,96,238,.24)", sx + 16, sy + 17, 15, 10);
    ctx.strokeStyle = alive ? `rgba(222,182,255,${(.62 + .3 * p).toFixed(2)})` : "rgba(130,118,162,.36)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 14.5, 10.2, 0, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? `rgba(232,196,112,${(.42 + .24 * p).toFixed(2)})` : "rgba(120,110,145,.25)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(sx + 16, sy + 17, 7.5, 5.2, 0, 0, 6.2832); ctx.stroke();
    if (alive) {
      sprClean(ctx, "r7.throne_dark", sx - 8, sy - 20, 48, 24);
      sprClean(ctx, R_RUNE_W[f], sx + 8, sy - 6, 16, 16);
      sprClean(ctx, R_RUNE_A[(f + 1) & 3], sx - 12, sy + 2, 12, 12);
      sprClean(ctx, R_RUNE_A[(f + 3) & 3], sx + 32, sy + 2, 12, 12);
      drawGlow(ctx, sx + 16, sy + 12, 44, "182,110,255", 0.26 + 0.1 * p);
    }
    return true;
  }
  function drawPassageMarker(ctx, sx, sy, r, c, t, s, ex) {
    const p = osc(t, 3, r * .7 + c * .9), psg = ex && ex.psgInfo, kd = (psg && psg.kind) || (ex && ex.pKind) || "";
    const arr = Boolean(psg && psg.id && (psg.id.endsWith("_1") || !/_\d+$/.test(psg.id)));
    const col = kd === "boss_gate" ? "212,148,255" : (kd === "crypt_entry" || kd === "crypt_exit") ? "142,174,255" : (kd === "door_in" || kd === "door_exit") ? "248,214,116" : "212,202,246";
    const gr = ctx.createRadialGradient(sx + 16, sy + 16, 2, sx + 16, sy + 16, 15);
    gr.addColorStop(0, `rgba(${col},${(arr ? .22 + .09 * p : .07).toFixed(2)})`);
    gr.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx + 16, sy + 16, 15, 0, Math.PI * 2); ctx.fill();
    if (arr) {
      const sz = (s && s.mapSize) || 38, oy = Math.sin((t || 0) * 3.8) * 1.5;
      const dir = r <= 2 ? "N" : r >= sz - 3 ? "S" : c <= 2 ? "W" : c >= sz - 3 ? "E" : (kd === "door_in" ? "N" : "S");
      const path = () => {
        ctx.beginPath();
        if (dir === "N") { ctx.moveTo(sx + 10, sy + 19 + oy); ctx.lineTo(sx + 16, sy + 12 + oy); ctx.lineTo(sx + 22, sy + 19 + oy); }
        else if (dir === "W") { ctx.moveTo(sx + 19 + oy, sy + 10); ctx.lineTo(sx + 12 + oy, sy + 16); ctx.lineTo(sx + 19 + oy, sy + 22); }
        else if (dir === "E") { ctx.moveTo(sx + 13 - oy, sy + 10); ctx.lineTo(sx + 20 - oy, sy + 16); ctx.lineTo(sx + 13 - oy, sy + 22); }
        else { ctx.moveTo(sx + 10, sy + 13 - oy); ctx.lineTo(sx + 16, sy + 20 - oy); ctx.lineTo(sx + 22, sy + 13 - oy); }
      };
      ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(18,10,34,0.65)"; ctx.lineWidth = 4.2; path(); ctx.stroke();
      ctx.strokeStyle = `rgba(246,236,255,${(.82 + .16 * p).toFixed(2)})`; ctx.lineWidth = 2.2; path(); ctx.stroke();
      ctx.restore();
    }
    return true;
  }

  /* 10. ATMOSPHÈRE : BRUME VIOLETTE, HALOS, POUSSIÈRES MYSTIQUES & ÉTINCELLES MÉCA */
  const LIGHT_CFG = {
    violet: [52, 9,  "178,108,255", 0.22, 0.08, 5.2],
    fire:   [48, 7,  "255,170,80",  0.20, 0.07, 5.0],
    lamp:   [42, 5,  "255,208,118", 0.16, 0.05, 2.6],
    vlamp:  [44, 6,  "196,136,255", 0.18, 0.06, 2.8],
    camp:   [46, 6,  "255,192,102", 0.18, 0.06, 3.2],
    cyan:   [46, 6,  "118,198,248", 0.17, 0.06, 2.6],
    altar:  [78, 12, "188,112,255", 0.26, 0.09, 2.6],
    beacon: [64, 10, "202,126,255", 0.24, 0.08, 2.2],
    gear_b: [56, 8,  "212,162,108", 0.14, 0.05, 1.8],
    gear_v: [52, 7,  "168,122,248", 0.13, 0.05, 1.9]
  };
  function drawAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const cx = rc.camX || 0, cy = rc.camY || 0, t = rc.t || 0, P = prof(th);
    ctx.save(); fr(ctx, P.tint, 0, 0, w, h);
    // Brume violette douce (0 en intérieur Z9 ruines_archives)
    if (P.mist > 0) {
      const g = ctx.createLinearGradient(0, h * .52, 0, h);
      g.addColorStop(0, "rgba(32,18,56,0)"); g.addColorStop(1, `rgba(26,14,48,${(.19 * P.mist).toFixed(2)})`);
      ctx.fillStyle = g; ctx.fillRect(0, Math.round(h * .52), w, Math.round(h * .48));
      // Volutes lentes
      for (let i = 0; i < 3; i++) {
        const my = h * (0.28 + i * 0.28) + Math.sin(t * 0.35 + i * 2) * 14;
        const mx = ((t * (8 + i * 3) + i * 190 - cx * 0.18) % (w + 260) + (w + 260)) % (w + 260) - 130;
        drawGlow(ctx, mx, my, 120 + i * 24, th === "ruines_engrenages" ? "136,112,96" : "138,88,204", 0.055 * P.mist);
      }
      // Aura royale violet-or au Trône (Z10)
      if (th === "ruines_trone") {
        const p = osc(t, 1.4, 0);
        drawGlow(ctx, w * 0.5, h * 0.18, w * 0.45, "188,112,255", 0.08 + 0.04 * p);
        drawGlow(ctx, w * 0.5, h * 0.12, w * 0.22, "238,196,112", 0.06 + 0.03 * p);
      }
    }
    const idx = getLmIndex(rc.session), L = idx ? idx.lights : [];
    for (let i = 0; i < L.length; i++) {
      const l = L[i], lx = l.x * T + 16 - cx, ly = l.y * T + 12 - cy, cfg = LIGHT_CFG[l.k];
      if (!cfg || lx < -88 || lx > w + 88 || ly < -88 || ly > h + 88) continue;
      const p = osc(t, cfg[5], l.x * .8 + l.y * .7);
      drawGlow(ctx, lx, ly, cfg[0] + p * cfg[1], cfg[2], cfg[3] + cfg[4] * p);
    }
    // Poussières mystiques flottantes
    for (let i = 0; i < P.motes; i++) {
      const sd = (i * 1597334677) >>> 0, tw = osc(t, 1.3 + (i % 5) * .35, sd & 63);
      if (tw < .24) continue;
      const x = (((sd % w) + t * (i & 1 ? 3.8 : -2.6) - cx * .3) % w + w) % w;
      const y = ((((sd >>> 10) % h) + t * (-5.2 - (i % 3) * 2.4) - cy * .3) % h + h) % h;
      const sz = i % 4 === 0 ? 2.5 : 1.5;
      ctx.fillStyle = `rgba(${P.mRgb},${Math.min(.7, (tw - .24) * .74).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), sz, sz);
    }
    // Étincelles mécaniques / braises violettes (Z6, Z8, Z10)
    for (let i = 0; i < (P.spk || 0); i++) {
      const sd = (i * 2654435761) >>> 0, life = ((t * (0.9 + (i % 4) * 0.2) + (sd & 15) * 0.17) % 1);
      if (life > 0.7) continue;
      const x = (((sd % w) - cx * .45 + life * (i & 1 ? 18 : -14)) % w + w) % w;
      const y = ((((sd >>> 9) % h) - cy * .45 - life * 24) % h + h) % h;
      ctx.fillStyle = th === "ruines_engrenages" ? `rgba(255,212,118,${(0.75 - life).toFixed(2)})` : `rgba(226,162,255,${(0.78 - life).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
    const rb = WE.RUINES_BUILDINGS; if (rb && rb.drawAtmosphere) rb.drawAtmosphere(rc, th);
    ctx.restore();
  }

  /* 11. ENREGISTREMENT DES 11 ZONES + PROXY ruines + HELPERS POUR C1/C2 */
  function mkRenderer(id) {
    const solarOf = th => { const rs = WE.RUINES_SOLAR; return (rs && rs.handles && rs.handles(th)) ? rs : null; };
    return {
      id, skipWallCastShadow: true, ensureLoaded,
      drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc) {
        const s = rc && rc.session, th = resTh(id, s), t = (rc && rc.t) || 0, rb = WE.RUINES_BUILDINGS, rs = solarOf(th);
        setCtx(th, s);
        if (rs && rs.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)) return true;
        if (rb && rb.drawGroundTile && rb.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)) return true;
        if (tile === T_WALL) {
          const ex = isBorderExitOpening(s, r, c);
          if (ex) {
            drawRuinesFloor(ctx, sx, sy, r, c, th, s, t);
            drawRuinesPath(ctx, sx, sy, r, c, null, th, s, t);
            drawExitEdgeFade(ctx, sx, sy, ex.dir);
            return true;
          }
        }
        if (tile === T_HAZARD) { drawRuinesWater(ctx, sx, sy, r, c, t, nb, th, s); return true; }
        if (tile === T_BRIDGE) { drawRuinesBridge(ctx, sx, sy, r, c, t, nb, th, s); return true; }
        drawRuinesFloor(ctx, sx, sy, r, c, th, s, t);
        if (tile === T_GRASS) {
          const mc = th === "ruines_cryptes" ? "rgba(68,52,108,.36)" : th === "ruines_engrenages" ? "rgba(74,80,68,.34)" : "rgba(56,82,66,.38)";
          fr(ctx, mc, sx + 4, sy + 14, 24, 12); fr(ctx, mc, sx + 8, sy + 11, 16, 18);
          fr(ctx, "rgba(130,174,142,.18)", sx + 7, sy + 15, 7, 5); fr(ctx, "rgba(130,174,142,.16)", sx + 18, sy + 19, 8, 5);
        } else if (isPathTile(tile)) drawRuinesPath(ctx, sx, sy, r, c, nb, th, s, t);
        return true;
      },
      drawGroundDecal(ctx, sx, sy, r, c, tile, rc) {
        const s = rc && rc.session, th = resTh(id, s), rs = solarOf(th); setCtx(th, s);
        if (rs && rs.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th)) return;
        drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
      },
      drawReliefTile(ctx, sx, sy, r, c, tile, rc, ex) {
        const s = rc && rc.session, th = resTh(id, s), t = (rc && rc.t) || 0, rb = WE.RUINES_BUILDINGS, rs = solarOf(th);
        setCtx(th, s);
        if (rs && rs.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex)) return true;
        if (rb && rb.drawReliefTile && rb.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex)) return true;
        return tile === T_GRASS ? drawGrass(ctx, sx, sy, r, c, t, th, ex)
             : tile === T_FOUNTAIN ? drawFountain(ctx, sx, sy, t)
             : tile === T_ALTAR ? drawBossAltar(ctx, sx, sy, t, ex)
             : tile === T_PASSAGE ? drawPassageMarker(ctx, sx, sy, r, c, t, s, ex) : false;
      },
      drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, mov) {
        const rs = solarOf(_theme);
        if (rs && rs.drawTallGrassForeground) return rs.drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, mov);
        return drawTallGrassForeground(ctx, sx, sy, r, c, t, pDx, pDy, mov);
      },
      drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const th = resTh(id, _sess), rs = solarOf(th); setCtx(th, _sess);
        if (rs && rs.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, _sess)) return true;
        return drawRuinesWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, _sess);
      },
      drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
        const th = resTh(id, _sess), rs = solarOf(th), rb = WE.RUINES_BUILDINGS;
        if (rs && rs.drawWallCanopy) return rs.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, _sess);
        if (rb && rb.drawWallCanopy) rb.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, _theme, _sess);
        return true;
      },
      drawAtmosphere(rc) {
        const th = resTh(id, rc && rc.session), rs = solarOf(th);
        if (rs && rs.drawAtmosphere) { rs.drawAtmosphere(rc, th); return; }
        drawAtmosphere(rc, th);
      }
    };
  }
  ZONE_IDS.forEach(id => { WE.BIOME_RENDERERS[id] = mkRenderer(id); });

  const R = { id: "ruines", skipWallCastShadow: true, zones: ZONE_IDS, ensureLoaded, resolve: s => WE.BIOME_RENDERERS[resTh(null, s)] || WE.BIOME_RENDERERS.ruines_portique };
  ["drawGroundTile", "drawGroundDecal", "drawReliefTile", "drawTallGrassForeground", "drawWallTile", "drawWallCanopy", "drawAtmosphere"].forEach(m => {
    R[m] = function () {
      const s = m === "drawGroundTile" ? arguments[7] && arguments[7].session
              : m === "drawGroundDecal" || m === "drawReliefTile" ? arguments[6] && arguments[6].session
              : m === "drawAtmosphere" ? arguments[0] && arguments[0].session : _sess;
      const fn = R.resolve(s)[m]; return fn ? fn.apply(null, arguments) : false;
    };
  });
  WE.BIOME_RENDERERS.ruines = R;

  WE._ruinesRenderHelpers = {
    VERSION: "V8.0-v77e", ZONE_PROFILES, ZONE_IDS,
    ensureLoaded, ready, spr, sprClean, tileHash, drawGlow, drawShadow,
    getCell, isWall, isWater, isPath, isWalk, getLmIndex, osc,
    drawRuinesFloor, drawRuinesPath, drawRuinesWater, drawRuinesBridge,
    drawRuinesWall, drawTowerTile, drawGearWheel, drawPillar, drawBrokenColumn,
    drawStatue, drawBrazier, drawTorchSprite, drawLantern, drawSign, drawBanner,
    drawFence, drawRock, drawRubble, drawProp, drawPassageMarker
  };
  syncDims();
})();
