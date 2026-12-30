/* ============================================================================
   BIOME 6 — GLACIER : INTÉRIEUR REFUGE BORÉAL (Z8, v80n — 100 % Vraies Tuiles)
   Intérieur chaleureux du Grand Chalet (22×22), aligné sur la façade Z1 :
   - Sols, tapis 3×3, murs périphériques, cloisons, fenêtres, cheminée et
     tous les meubles en vraies tuiles (fdr_interior + fdr_blacksmith +
     fd_winter_village + fdr_caves) via GH.spr / GH.sprClean
   - 3 habitants solides Y-sortés (Freya, Torvald, Halvar) et animations
   - Mobilier découpé par tranche (dx, dy) pour un Y-sorting parfait
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T = WE.TILE_PX || 32;
  const { spr, sprClean, drawGlow, drawShadow, osc, tileHash } = GH;

  const P = {
    void: "#111824", out: "#1b1412",
    w0: "#311e16", w1: "#4a2e20", w2: "#6b442d", w3: "#8a5a3a",
    fl0: "#6e492e", stW0: "#4e3322", s1: "#2e3f52", s3: "#668099",
    br3: "#eab308", br4: "#fbbf24",
    ice0: "#1e4b85", ice1: "#3b82b6", ice2: "#7dd3fc", ice3: "#bae6fd", iceHi: "#f0f9ff",
    crm: "#f5efe6", crm2: "#e2d6c5", iron: "#1e2530",
    red0: "#541622", red1: "#7c2233", red2: "#a83248",
    nav0: "#13294a", nav2: "#2c5694",
    pine0: "#173c2e", pine1: "#235c45", pine2: "#347d5e",
    fir0: "#ea580c", fir1: "#fb923c", fir2: "#fde047", fir3: "#fef9c3"
  };

  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const put = (ctx, key, x, y, w, h, fb) => {
    if (!spr(ctx, key, x, y, w, h) && fb) fr(ctx, fb, x, y, w, h);
  };
  const putC = (ctx, key, x, y, w, h, fb) => {
    if (!sprClean(ctx, key, x, y, w, h) && fb) fr(ctx, fb, x, y, w, h);
  };
  const brazKey = (t, seed) => "g6.brazier_sm_" + (Math.floor((t || 0) * 7 + seed) & 7);

  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;

  function getRefugeIdx(lm) {
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const props = Object.create(null), npcs = Object.create(null);
    const arr = lm.interiorProps || [];
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i], w = it.w || 1, h = it.h || 1;
      for (let oy = 0; oy < h; oy++) for (let ox = 0; ox < w; ox++)
        props[(it.x + ox) + "," + (it.y + oy)] = { it, dx: ox, dy: oy, w, h };
    }
    const ns = lm.npcSpots || [];
    for (let i = 0; i < ns.length; i++) npcs[ns[i].x + "," + ns[i].y] = ns[i];
    const out = { props, npcs };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  /* 1. TAPIS NORDIQUES EN VRAIES TUILES 3×3 */
  function drawRugTile(ctx, sx, sy, r, c, rg) {
    const pre = rg.style === "hearth" ? "g6.int_rug_red_"
      : rg.style === "entry" ? "g6.int_rug_dark_"
      : "g6.int_rug_";
    const ry = r === rg.y0 ? "t" : r === rg.y1 ? "b" : "";
    const rx = c === rg.x0 ? "l" : c === rg.x1 ? "r" : "";
    const pos = (ry + rx) || "c";
    const fb = rg.style === "hearth" ? P.red1 : rg.style === "entry" ? "#262d38" : P.nav2;
    put(ctx, pre + pos, sx, sy, T, T, fb);
  }

  /* 2. SOL INTÉRIEUR EN VRAIES TUILES (dessiné même sous T_WALL dans room) */
  function drawGroundTile(ctx, sx, sy, r, c, tile, rcArg, session) {
    const lm = session && session.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const splitX = (lm && lm.dividerX) || 13;
    if (!inRect(c, r, room)) {
      if (r === 20 && (c === 10 || c === 11)) {
        put(ctx, "g6.int_stone_" + (c & 1), sx, sy, T, T, P.s1);
        fr(ctx, P.s3, sx, sy, T, 3);
        fr(ctx, P.ice2, sx, sy + T - 7, T, 7);
        fr(ctx, P.iceHi, sx + 2, sy + T - 4, T - 4, 3);
        return true;
      }
      fr(ctx, P.void, sx, sy, T, T); return true;
    }
    const h = tileHash(r, c, 419);
    const isHearth = c >= 7 && c <= 12 && r >= 3 && r <= 6;
    const isStudy = c >= splitX + 1 && r <= 12;
    if (isHearth) {
      put(ctx, "g6.int_stone_0", sx, sy, T, T, P.s1);
      if (r === 6) fr(ctx, "rgba(20,26,34,0.34)", sx, sy + T - 2, T, 2);
      if (c === 7) fr(ctx, "rgba(20,26,34,0.28)", sx, sy, 2, T);
      if (c === 12) fr(ctx, "rgba(20,26,34,0.28)", sx + T - 2, sy, 2, T);
    } else if (isStudy) {
      put(ctx, "g6.int_study_0", sx, sy, T, T, P.stW0);
    } else {
      put(ctx, "g6.int_wood_0", sx, sy, T, T, P.fl0);
    }
    void h;

    // Seuil laiton entre Foyer et Cabinet des Cartes
    if (c === splitX && r >= 8 && r <= 12) {
      fr(ctx, P.w0, sx, sy, 4, T); fr(ctx, P.br3, sx + 1, sy, 2, T);
      for (let ry = 4; ry < T; ry += 8) fr(ctx, P.fir2, sx + 1, sy + ry, 1, 2);
    }
    // Faisceaux bleutés des 3 fenêtres givrées Nord (c=4, 15, 18)
    if ((c === 4 || c === 15 || c === 18) && r >= 3 && r <= 4) {
      fr(ctx, r === 3 ? "rgba(186,230,253,0.17)" : "rgba(186,230,253,0.07)", sx + 4, sy, T - 8, T);
    }
    // Tapis tissés 3×3
    if (lm && Array.isArray(lm.rugs)) {
      for (let i = 0; i < lm.rugs.length; i++) {
        if (inRect(c, r, lm.rugs[i])) { drawRugTile(ctx, sx, sy, r, c, lm.rugs[i]); break; }
      }
    }
    // Paillasson d'entrée devant la sortie Sud (vraies tuiles tapis rouge & or)
    if (r === 19 && (c === 10 || c === 11)) {
      putC(ctx, c === 10 ? "g6.int_rug_red_l" : "g6.int_rug_red_r", sx, sy + 12, T, 20, P.red1);
    }
    // Lueur rasante chaude devant la cheminée
    if (r === 5 && c >= 8 && c <= 11) {
      const g = ctx.createLinearGradient(0, sy, 0, sy + T);
      g.addColorStop(0, "rgba(255,168,68,0.28)"); g.addColorStop(1, "rgba(255,120,30,0)");
      ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T);
    }
    // Ombres portées douces au pied des murs & cloisons
    if (r === room.y0) fr(ctx, "rgba(12,16,24,0.28)", sx, sy, T, 5);
    if (c === room.x0) fr(ctx, "rgba(12,16,24,0.18)", sx, sy, 4, T);
    if (c === room.x1) fr(ctx, "rgba(12,16,24,0.18)", sx + T - 4, sy, 4, T);
    if (r === 8 && c === splitX) fr(ctx, "rgba(12,16,24,0.26)", sx, sy, T, 5);
    if (r === 14 && c >= 15 && c <= 19) fr(ctx, "rgba(12,16,24,0.20)", sx, sy, T, 5);
    void tile; void rcArg; return true;
  }

  /* 3. HABITANTS DU REFUGE (3 PNJ Y-SORTÉS : Freya, Torvald, Halvar) */
  function drawNpc(ctx, sx, sy, np, t) {
    const bob = Math.sin((t || 0) * 2.6 + np.x * 1.4 + np.y) > 0.38 ? -1 : 0;
    const x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    const f = (c, ox, oy, w, h) => fr(ctx, c, x + ox, y + oy, w, h);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.38);
    f("#221714", 3, 25, 5, 5); f("#221714", 12, 25, 5, 5);
    if (np.role === "keeper") {
      // Gardienne Freya : robe bordeaux/or, tablier crème, tresse, tasse fumante
      const st = ((t || 0) * 1.35) % 1;
      f(P.red0, 2, 12, 16, 14); f(P.red2, 4, 13, 12, 11);
      f(P.crm, 5, 15, 10, 10); f(P.crm2, 6, 16, 8, 1); f(P.br3, 9, 13, 2, 2);
      f("#e8edf2", 2, 11, 16, 3); f(P.w1, 2, 19, 16, 2);
      f("#f5d0b5", 5, 4, 10, 8); f("#1e293b", 6, 7, 2, 2); f("#1e293b", 12, 7, 2, 2);
      f("#f29a92", 5, 9, 2, 1); f("#f29a92", 13, 9, 2, 1);
      f("#783f1d", 3, 0, 14, 5); f("#9a562c", 5, 1, 10, 2); f(P.ice2, 3, 4, 3, 2);
      f("#693416", 14, 6, 3, 8); f("#4a2c1c", -2, 15, 5, 5); f(P.crm, -1, 16, 3, 1);
      fr(ctx, `rgba(255,250,240,${((1 - st) * 0.65).toFixed(2)})`, Math.round(x - 1 + Math.sin(st * 5) * 1.4), Math.round(y + 13 - st * 6), 2, 2);
    } else if (np.role === "scholar") {
      // Cartographe Torvald : manteau bleu nuit, lunettes cyan, barbe, rouleau de carte
      f(P.nav0, 2, 12, 16, 14); f(P.nav2, 4, 13, 12, 11);
      f("#cbd5e1", 2, 11, 16, 3); f(P.w2, 3, 18, 14, 2); f(P.br3, 9, 15, 2, 2); f(P.br3, 9, 21, 2, 2);
      f("#f1c29b", 5, 4, 10, 8); f("#1e293b", 7, 7, 2, 2); f("#1e293b", 12, 7, 2, 2);
      f(P.ice2, 6, 6, 4, 1); f(P.ice2, 11, 6, 4, 1);
      f("#64748b", 5, 10, 10, 3); f("#94a3b8", 6, 10, 8, 2);
      f(P.ice0, 3, 0, 14, 5); f("#3b82b6", 3, 3, 14, 2); f(P.br4, 13, 1, 2, 2);
      f(P.crm, 16, 14, 5, 8); f("#bfa775", 17, 15, 3, 6); f(P.ice1, 16, 17, 5, 2);
    } else {
      // Trappeur Halvar : parka fourrée vert sapin, bonnet laine, barbe rousse, lanterne
      f(P.pine0, 1, 12, 18, 14); f(P.pine1, 3, 13, 14, 11); f(P.pine2, 5, 14, 10, 8);
      f("#e8edf2", 1, 11, 18, 3); f("#e8edf2", 3, 24, 14, 2); f(P.w1, 2, 19, 16, 2);
      f("#ebb896", 5, 4, 10, 8); f("#1e293b", 5, 7, 2, 2); f("#1e293b", 11, 7, 2, 2);
      f("#9a3412", 4, 9, 12, 5); f("#c2410c", 5, 10, 10, 3);
      f("#7c2d12", 3, 0, 14, 5); f("#e2e8f0", 3, 3, 14, 2); f(P.crm, 8, -2, 4, 2);
      f(P.iron, -2, 17, 4, 6); f(P.br4, -1, 19, 2, 3);
      drawGlow(ctx, x, y + 20, 12, "255,196,88", 0.22 + 0.08 * osc(t, 4.4, 1.3));
    }
  }

  /* 4. PETITE FLAMME ANIMÉE (bougies, lampe à huile, âtre) */
  function drawCandleFlame(ctx, fx, fy, t, phase) {
    const p = osc(t, 5.6, phase);
    fr(ctx, P.fir1, fx, fy - (p > 0.5 ? 1 : 0), 4, 4);
    fr(ctx, P.fir3, fx + 1, fy + 1, 2, 2);
  }

  /* 5. MOBILIER EN VRAIES TUILES, TRANCHÉ PAR (dx, dy) */
  function drawPropSlice(ctx, sx, sy, hit, t) {
    const { it, dx, dy } = hit, k = it.kind;
    if (k === "pantry_shelf") {
      putC(ctx, ["g6.int_pantry_0", "g6.int_pantry_1", "g6.int_pantry_2"][dx % 3], sx, sy - 16, 32, 48, P.w1);
      return true;
    }
    if (k === "study_bookshelf") {
      putC(ctx, ["g6.int_book_0", "g6.int_book_1", "g6.int_book_2"][dx % 3], sx, sy - 16, 32, 48, P.w1);
      return true;
    }
    if (k === "cooking_kettle") {
      if (dx === 0 && dy === 0) putC(ctx, "g6.bs_stove_t", sx, sy, 32, 32, P.s1);
      else if (dx === 0 && dy === 1) {
        putC(ctx, "g6.bs_stove_b", sx, sy, 32, 32, P.s1);
        const p = osc(t, 6.8, 0.4);
        fr(ctx, `rgba(255,148,48,${(0.32 + 0.16 * p).toFixed(2)})`, sx + 8, sy + 16, 16, 8);
      } else {
        putC(ctx, dy === 0 ? "g6.int_sink_t" : "g6.int_sink_b", sx, sy, 32, 32, P.w2);
      }
      return true;
    }
    if (k === "wood_barrels") {
      drawShadow(ctx, sx + 16, sy + 27, 11, 4, 0.30);
      putC(ctx, dy === 0 ? "g6.barrel_a" : "g6.barrel_b", sx, sy, 32, 32, P.w2);
      return true;
    }
    if (k === "firewood_rack") {
      if (dy === 1) putC(ctx, "g6.logs_stack_a", sx, sy - 16, 32, 48, P.w1);
      return true;
    }
    if (k === "grand_fireplace") {
      if (dx === 0 || dx === 3) {
        if (dy === 0) {
          put(ctx, "g6.bs_swall_b" + (dx & 1), sx, sy, 32, 32, P.s1);
          putC(ctx, brazKey(t, dx * 2.1), sx + 8, sy - 2, 16, 16);
        } else {
          put(ctx, "g6.int_stone_0", sx, sy, 32, 32, P.s1);
          if (dx === 0) putC(ctx, "g6.logs_a", sx + 1, sy + 6, 30, 22);
          else putC(ctx, "g6.crate_a", sx + 4, sy + 6, 24, 24);
        }
      } else if (dy === 0) {
        putC(ctx, dx === 1 ? "g6.bs_hearth_tl" : "g6.bs_hearth_tr", sx, sy - 32, 32, 32, P.s1);
        putC(ctx, dx === 1 ? "g6.bs_hearth_ml" : "g6.bs_hearth_mr", sx, sy, 32, 32, P.s1);
      } else {
        putC(ctx, dx === 1 ? "g6.bs_hearth_bl" : "g6.bs_hearth_br", sx, sy, 32, 32, P.s1);
        const p1 = osc(t, 8.2, dx * 0.7), p2 = osc(t, 11.4, dx * 1.9), sw = Math.sin((t || 0) * 6.4 + dx) * 1.6;
        const base = dx === 1 ? 6 : 2;
        const fl = (col, pts) => {
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(sx + pts[0], sy + pts[1]);
          for (let i = 2; i < pts.length; i += 2) ctx.lineTo(sx + pts[i], sy + pts[i + 1]);
          ctx.closePath(); ctx.fill();
        };
        fl(P.fir0, [base, 22, base + 6 + sw * 0.4, 8 - p1 * 4, base + 12 + sw, 4 - p2 * 5, base + 18, 10 - p1 * 3, base + 22, 22]);
        fl(P.fir1, [base + 3, 22, base + 9 + sw * 0.4, 11 - p2 * 3, base + 15, 9 - p1 * 3, base + 19, 22]);
        fl(P.fir2, [base + 6, 22, base + 11 + sw * 0.3, 14 - p1 * 2, base + 16, 22]);
        fr(ctx, P.fir3, sx + base + 8, sy + 18, 6, 4);
      }
      return true;
    }
    if (k === "hearth_armchair") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 5, 0.32);
      putC(ctx, "g6.int_armchair_red", sx - 2, sy - 4, 36, 36, P.red1);
      return true;
    }
    if (k === "globe_stand") {
      if (dy === 1) drawShadow(ctx, sx + 16, sy + 27, 10, 4, 0.28);
      putC(ctx, dy === 0 ? "g6.int_plant_t" : "g6.int_plant_b", sx, sy, 32, 32, P.pine1);
      return true;
    }
    if (k === "polar_map_table") {
      if (dy === 0) {
        putC(ctx, ["g6.int_mt_tl", "g6.int_mt_t", "g6.int_mt_tr"][dx], sx, sy, 32, 32, P.nav0);
        if (dx === 1) putC(ctx, "g6.int_map_a", sx + 3, sy + 6, 26, 22);
        else if (dx === 2) putC(ctx, "g6.int_map_b", sx + 2, sy + 8, 22, 18);
        else drawCandleFlame(ctx, sx + 8, sy + 18, t, 1.1);
      } else {
        putC(ctx, ["g6.int_mt_bl", "g6.int_mt_b", "g6.int_mt_br"][dx], sx, sy, 32, 32, P.nav0);
      }
      return true;
    }
    if (k === "chart_rack") {
      putC(ctx, dy === 0 ? "g6.bs_cab_t" : "g6.bs_cab_b", sx, sy, 32, 32, P.stW0);
      return true;
    }
    if (k === "study_stool") {
      drawShadow(ctx, sx + 16, sy + 26, 9, 3.5, 0.28);
      putC(ctx, "g6.int_stool_a", sx + 2, sy - 6, 28, 38, P.w2);
      return true;
    }
    if (k === "chair_nw" || k === "chair_ne") {
      drawShadow(ctx, sx + 16, sy + 26, 9, 3.5, 0.26);
      putC(ctx, "g6.int_chair_s", sx + 2, sy + 2, 28, 28, P.w2);
      return true;
    }
    if (k === "chair_sw" || k === "chair_se") {
      drawShadow(ctx, sx + 16, sy + 26, 9, 3.5, 0.26);
      putC(ctx, "g6.int_chair_n", sx + 2, sy, 28, 28, P.w2);
      return true;
    }
    if (k === "banquet_table") {
      if (dy === 0) {
        putC(ctx, ["g6.int_bt_tl", "g6.int_bt_t", "g6.int_bt_tr"][dx], sx, sy, 32, 32, P.red1);
        if (dx === 1) {
          fr(ctx, P.br3, sx + 13, sy + 14, 6, 4);
          fr(ctx, P.crm, sx + 14, sy + 8, 4, 7);
          drawCandleFlame(ctx, sx + 14, sy + 4, t, 0.3);
        }
      } else {
        putC(ctx, ["g6.int_bt_bl", "g6.int_bt_b", "g6.int_bt_br"][dx], sx, sy, 32, 32, P.red1);
      }
      return true;
    }
    if (k === "coat_rack") {
      putC(ctx, dy === 0 ? "g6.int_cup_t" : "g6.int_cup_b", sx, sy, 32, 32, P.w1);
      return true;
    }
    if (k === "welcome_bench") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 4, 0.26);
      putC(ctx, dx === 0 ? "g6.int_bench_l" : "g6.int_bench_r", sx, sy - 4, 32, 36, P.w2);
      return true;
    }
    if (k === "log_basket") {
      drawShadow(ctx, sx + 16, sy + 27, 12, 4, 0.24);
      putC(ctx, "g6.logs_a", sx, sy + 4, 32, 24, P.w2);
      return true;
    }
    if (k === "bed_crimson") {
      putC(ctx, ["g6.int_bedr_tl", "g6.int_bedr_tr", "g6.int_bedr_bl", "g6.int_bedr_br"][dy * 2 + dx], sx, sy, 32, 32, P.red1);
      return true;
    }
    if (k === "bed_teal") {
      putC(ctx, ["g6.int_bedb_tl", "g6.int_bedb_tr", "g6.int_bedb_bl", "g6.int_bedb_br"][dy * 2 + dx], sx, sy, 32, 32, P.ice1);
      return true;
    }
    if (k === "nightstand_a" || k === "nightstand_b") {
      drawShadow(ctx, sx + 16, sy + 28, 10, 3.5, 0.26);
      putC(ctx, "g6.int_drawer", sx, sy - 8, 32, 40, P.w2);
      fr(ctx, P.crm, sx + 14, sy + 2, 4, 6);
      drawCandleFlame(ctx, sx + 14, sy - 2, t, it.y);
      return true;
    }
    if (k === "foot_trunk") {
      drawShadow(ctx, sx + 16, sy + 27, 11, 4, 0.26);
      putC(ctx, dx === 0 ? "g6.chest_0" : "g6.chest_1", sx, sy, 32, 32, P.w2);
      return true;
    }
    return false;
  }

  /* 6. MURS PÉRIPHÉRIQUES & CLOISONS 100 % VRAIES TUILES */
  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const lm = session && session.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const splitX = (lm && lm.dividerX) || 13, dEndY = (lm && lm.dividerEndY) || 7;
    const dormY = (lm && lm.dormWallY) || 13, dormX0 = (lm && lm.dormWallX0) || 15;

    // 1. Intérieur : cloisons, PNJ solides, mobilier tranché, niche droite cheminée
    if (inRect(c, r, room)) {
      if (c === splitX && r >= room.y0 && r <= dEndY) {
        const wk = r === room.y0 ? "g6.int_wf_v0" : r === dEndY ? "g6.int_wf_v2" : "g6.int_wf_v1";
        put(ctx, wk, sx, sy, T, T, P.w1);
        if (r === dEndY) putC(ctx, brazKey(t, 1.4), sx + 8, sy + 2, 16, 16);
        return true;
      }
      if (r === dormY && c >= dormX0 && c <= room.x1) {
        const wk = c === dormX0 ? "g6.int_wf_h0" : c === room.x1 ? "g6.int_wf_h2" : "g6.int_wf_h1";
        put(ctx, wk, sx, sy, T, T, P.w1);
        if (c === dormX0) putC(ctx, brazKey(t, 3.2), sx + 4, sy - 4, 16, 16);
        return true;
      }
      const idx = getRefugeIdx(lm), key = c + "," + r;
      if (idx && idx.npcs[key]) { drawNpc(ctx, sx, sy, idx.npcs[key], t); return true; }
      if (idx && idx.props[key]) return drawPropSlice(ctx, sx, sy, idx.props[key], t);
      if (c === 12 && (r === 3 || r === 4)) {
        if (r === 4) putC(ctx, "g6.logs_stack_a", sx, sy - 16, 32, 48, P.s1);
      }
      return true;
    }

    // 2. Mur Nord (r=0 corniche, r=1..2 murs bois/ardoise + fenêtres + tableaux + bouclier)
    if (c >= room.x0 && c <= room.x1 && r >= 0 && r <= 2) {
      if (r === 0) {
        fr(ctx, P.void, sx, sy, T, T);
        put(ctx, "g6.int_wf_t", sx, sy, T, T, P.w0);
        return true;
      }
      const isHearthWall = c >= 8 && c <= 11;
      const v = c % 3;
      if (r === 1) {
        put(ctx, (isHearthWall ? "g6.bs_swall_u" : "g6.bs_wall_u") + v, sx, sy, T, T, isHearthWall ? P.s1 : P.w1);
        if (c === 4 || c === 15 || c === 18) {
          putC(ctx, "g6.int_win_a", sx + 1, sy + 4, 30, 44);
        } else if (c === 2) {
          putC(ctx, "g6.int_pic_aurora", sx + 4, sy + 2, 24, 20);
        } else if (c === 6) {
          putC(ctx, "g6.int_pic_peak", sx + 4, sy + 2, 24, 20);
        } else if (c === 16) {
          putC(ctx, "g6.int_map_b", sx + 4, sy + 2, 24, 20);
        } else if (c === 10) {
          // Bouclier centré à cheval sur la hotte (c=9..10) — dessiné sur c=10 pour ne pas être écrasé
          putC(ctx, "g6.bs_shield_b", sx - 14, sy + 4, 28, 28);
        }
      } else {
        put(ctx, (isHearthWall ? "g6.bs_swall_b" : "g6.bs_wall_b") + v, sx, sy, T, T, isHearthWall ? P.s1 : P.w1);
        if (c === 7 || c === 12 || c === 16) {
          putC(ctx, brazKey(t, c * 0.7), sx + 8, sy + 4, 16, 16);
        }
      }
      return true;
    }

    // 3. Angles & murs latéraux Ouest (c=1) / Est (c=20)
    if (r === 0 && (c === 1 || c === 20)) {
      put(ctx, c === 1 ? "g6.int_wf_tl" : "g6.int_wf_tr", sx, sy, T, T, P.w0);
      return true;
    }
    if (r === 20 && (c === 1 || c === 20)) {
      put(ctx, c === 1 ? "g6.int_wf_bl" : "g6.int_wf_br", sx, sy, T, T, P.w0);
      return true;
    }
    if ((c === 1 || c === 20) && r >= 1 && r <= 19) {
      const isW = c === 1;
      put(ctx, isW ? "g6.int_wf_l" : "g6.int_wf_r", sx, sy, T, T, P.w1);
      if (r === 9 || r === 15) {
        const lx = isW ? sx + 22 : sx + 4;
        fr(ctx, P.iron, lx, sy + 8, 6, 12);
        fr(ctx, P.ice2, lx + 1, sy + 10, 4, 8);
        fr(ctx, P.iceHi, lx + 1, sy + 10, 2, 4);
      }
      return true;
    }

    // 4. Mur Sud (r=20) avec lanternes de porche
    if (r === 20 && c >= 2 && c <= 19) {
      if (c === 10 || c === 11) return true;
      put(ctx, "g6.int_wf_b", sx, sy, T, T, P.w0);
      if (c === 9 || c === 12) putC(ctx, brazKey(t, c * 0.9), sx + 8, sy + 2, 16, 16);
      return true;
    }

    fr(ctx, P.void, sx, sy, T, T);
    void nW; void sW; void wW; void eW; return true;
  }

  /* 7. RELIEF DE SORTIE & AMBIANCE CHALEUREUSE */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rcArg) {
    if (tile !== T_PASSAGE || r !== 20 || (c !== 10 && c !== 11)) return false;
    const t = (rcArg && rcArg.t) || 0, p = osc(t, 3.6, c * 0.5);
    const g = ctx.createLinearGradient(sx, sy, sx, sy + T);
    g.addColorStop(0, `rgba(186,230,253,${(0.24 + 0.12 * p).toFixed(2)})`); g.addColorStop(1, "rgba(186,230,253,0.78)");
    ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T); fr(ctx, P.br3, sx, sy + 1, T, 2);
    if (c === 10) {
      const oy = Math.sin(t * 4.2) * 1.4;
      ctx.save(); ctx.strokeStyle = `rgba(240,249,255,${(0.82 + 0.18 * p).toFixed(2)})`;
      ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
      ctx.moveTo(sx + 24, sy + 9 + oy); ctx.lineTo(sx + 32, sy + 17 + oy); ctx.lineTo(sx + 40, sy + 9 + oy); ctx.stroke(); ctx.restore();
    }
    return true;
  }

  function drawAtmosphere(rcArg) {
    if (!rcArg || !rcArg.ctx) return;
    const ctx = rcArg.ctx, t = rcArg.t || 0, cx = rcArg.camX || 0, cy = rcArg.camY || 0;
    const glows = [
      [10.0, 4.3, 128, "255,154,52", 0.27], [10.0, 4.1, 62, "255,218,120", 0.22],
      [5.5, 4.4, 48, "255,168,68", 0.18],   [5.5, 11.4, 52, "255,196,88", 0.18],
      [15.4, 8.0, 56, "255,212,110", 0.20], [13.5, 7.2, 46, "255,196,92", 0.20],
      [7.5, 2.3, 38, "255,190,88", 0.18],   [12.5, 2.3, 38, "255,190,88", 0.18],
      [16.5, 2.3, 38, "255,190,88", 0.18],  [19.5, 14.2, 34, "255,212,120", 0.18],
      [19.5, 17.2, 34, "255,212,120", 0.18],[15.2, 13.0, 34, "255,198,96", 0.16],
      [11.0, 20.1, 66, "125,211,252", 0.18],[4.5, 2.4, 40, "147,197,253", 0.14],
      [15.5, 2.4, 40, "147,197,253", 0.14], [18.5, 2.4, 40, "147,197,253", 0.14]
    ];
    for (let i = 0; i < glows.length; i++) {
      const [gx, gy, rad, rgb, a] = glows[i];
      drawGlow(ctx, gx * T - cx, gy * T - cy, rad, rgb, a + 0.06 * osc(t, 4.8, i * 0.9));
    }
    // Braises dorées montant du grand foyer
    for (let i = 0; i < 6; i++) {
      const c = (t * 0.52 + i * 0.167) % 1;
      fr(ctx, `rgba(254,240,138,${((1 - c) * 0.85).toFixed(2)})`, Math.round(10 * T - cx + Math.sin(c * 7 + i * 2.1) * 24), Math.round(4.4 * T - cy - c * 42), 2, 2);
    }
    // Volutes de vapeur du chaudron
    for (let i = 0; i < 3; i++) {
      const c = (t * 0.44 + i * 0.33) % 1;
      ctx.fillStyle = `rgba(241,245,249,${((1 - c) * 0.28).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(5.5 * T - cx + Math.sin(c * 5 + i) * 4, 4.2 * T - cy - c * 22, 3 + c * 4, 0, Math.PI * 2); ctx.fill();
    }
  }

  WE.GLACIER_REFUGE = {
    VERSION: "V8.0-v80n",
    drawGroundTile,
    drawGroundDecal() { return false; },
    drawWallTile,
    drawReliefTile,
    drawAtmosphere
  };
})();
