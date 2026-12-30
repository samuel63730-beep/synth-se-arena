/* ============================================================================
   BIOME 7 — RUINES OUBLIÉES : Z9 SALLE DES ARCHIVES & HORLOGERIE (v80v — 2/7)
   Intérieur « Cité Solaire Engloutie » (22×22), 100 % vraies tuiles r7.* + char.* :
   - Sols, tapis 3×3, murs périphériques en grès/ivoire, vitraux lancettes &
     grande rosace-horloge en vraies tuiles clippées
   - Astrolabe solaire incrusté (sol_dais_lg + crests) & fosse d'engrenages vitrée
   - Tout le mobilier tranché en vraies tuiles pour un Y-sorting parfait
   - Archiviste Solène (npc_enclosure) & Mécanicien Orin (npc_forge) en sprites RPG
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = WE.TILE_PX || 32;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const { spr, sprClean, drawGlow, drawShadow, osc, tileHash } = RH;
  const S = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const drawBrassGear = RS.drawBrassGear;

  const P = Object.assign({}, S, {
    void: "#161310",
    w0: "#3c2418", w1: "#593724", w2: "#7a4d33",
    em0: "#144b33", em1: "#1f6e4b",
    teal0: "#0c4b5a", teal1: "#136f82",
    ink: "#261c14"
  });

  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const put = (ctx, key, x, y, w, h, fb) => {
    if (!spr(ctx, key, x, y, w, h) && fb) fr(ctx, fb, x, y, w, h);
  };
  const putC = (ctx, key, x, y, w, h, fb) => {
    if (!sprClean(ctx, key, x, y, w, h) && fb) fr(ctx, fb, x, y, w, h);
  };
  const torchKey = (t, seed) => "r7.torch_l_" + (Math.floor((t || 0) * 7 + seed) & 7);
  const brazKey = (t, seed) => "r7.c_brazier_w_" + (Math.floor((t || 0) * 8 + seed) & 7);
  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;

  function getArchIdx(lm) {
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

  /* === 1. TAPIS 3×3 EN VRAIES TUILES (centres unis *_m + glacis) === */
  function drawRugTile(ctx, sx, sy, r, c, rg) {
    const isT = r === rg.y0, isB = r === rg.y1, isL = c === rg.x0, isR = c === rg.x1;
    const turq = rg.style === "turquoise_brass";
    const ry = isT ? "t" : isB ? "b" : "";
    const rx = isL ? "l" : isR ? "r" : "";
    const pos = (ry + rx) || "m";
    const pre = turq ? "r7.rug_blue_" : "r7.rug_dark_";
    put(ctx, pre + pos, sx, sy, T, T, turq ? P.teal1 : P.em1);
    fr(ctx, turq ? "rgba(24,154,180,0.18)" : "rgba(31,110,75,0.34)", sx, sy, T, T);
    if (isT) fr(ctx, "rgba(226,188,107,0.45)", sx, sy + 1, T, 1);
    if (isB) fr(ctx, "rgba(226,188,107,0.38)", sx, sy + T - 2, T, 1);
  }

  /* === 2. MOSAÏQUE ASTROLABE SOLAIRE & FOSSE D'ENGRENAGES VITRÉE === */
  function drawAstrolabeInTile(ctx, sx, sy, r, c, t, ast) {
    const rPx = (ast.r || 2.35) * T;
    if (Math.hypot(c + 0.5 - ast.x, r + 0.5 - ast.y) * T > rPx + T) return;
    const cx = sx + (ast.x - c) * T, cy = sy + (ast.y - r) * T;
    const p = osc(t, 1.9, 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Socle calcaire sculpté réel clippé sur le disque
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    if (!sprClean(ctx, "r7.sol_dais_lg", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    fr(ctx, "rgba(255,246,218,0.22)", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    ctx.restore();
    // 4 blasons sculptés aux points cardinaux
    const card = [[0, -1, "r7.crest_w_0"], [1, 0, "r7.crest_w_1"], [0, 1, "r7.crest_w_2"], [-1, 0, "r7.crest_w_3"]];
    for (let i = 0; i < 4; i++) {
      sprClean(ctx, card[i][2], cx + card[i][0] * rPx * 0.72 - 10, cy + card[i][1] * rPx * 0.72 - 10, 20, 20);
    }
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 4, 0, 6.2832); ctx.stroke();
    // Anneau turquoise pulsant
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.74, 0, 6.2832); ctx.stroke();
    // Bague d'astrolabe tournante en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.24);
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 2.0; ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.50, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.50, Math.sin(a) * rPx * 0.50, 3.6, 3.6);
      el(ctx, P.watHi, Math.cos(a) * rPx * 0.50, Math.sin(a) * rPx * 0.50, 2.0, 2.0);
    }
    ctx.restore();
    // Médaillon solaire central
    el(ctx, P.brDk, cx, cy, rPx * 0.22, rPx * 0.22);
    el(ctx, P.brLt, cx, cy, rPx * 0.18, rPx * 0.18);
    el(ctx, P.wat, cx, cy, rPx * 0.11, rPx * 0.11);
    el(ctx, `rgba(255,248,204,${(0.70 + 0.25 * p).toFixed(2)})`, cx, cy, rPx * 0.06, rPx * 0.06);
    drawGlow(ctx, cx, cy, rPx * 0.54, "66,198,217", 0.10 + 0.06 * p);
    ctx.restore();
  }

  function drawGearPitInTile(ctx, sx, sy, r, c, t, gp) {
    const rPx = (gp.r || 1.45) * T;
    if (Math.hypot(c + 0.5 - gp.x, r + 0.5 - gp.y) * T > rPx + T) return;
    const cx = sx + (gp.x - c) * T, cy = sy + (gp.y - r) * T;
    const p = osc(t, 2.2, 0.7);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 6.2832); ctx.clip();
    el(ctx, P.watDeep, cx, cy, rPx, rPx);
    el(ctx, "rgba(8,52,66,0.74)", cx, cy, rPx - 2, rPx - 2);
    if (drawBrassGear) {
      drawBrassGear(ctx, cx - 10, cy - 4, rPx * 0.58, (t || 0) * 0.48, 0.94, p);
      drawBrassGear(ctx, cx + 15, cy + 12, rPx * 0.44, -(t || 0) * 0.64 + 0.4, 0.92, 1 - p);
    }
    ctx.globalAlpha = 0.50;
    if (!sprClean(ctx, "r7.clk_grid", cx - rPx, cy - rPx, rPx * 2, rPx * 2)) {
      sprClean(ctx, "r7.floor_grate_0", cx - rPx, cy - rPx, rPx * 2, rPx * 2);
    }
    ctx.globalAlpha = 1;
    // Reflet diagonal de la dalle de verre turquoise
    ctx.fillStyle = "rgba(168,240,247,0.16)";
    ctx.beginPath(); ctx.moveTo(cx - rPx * 0.8, cy + rPx * 0.2); ctx.lineTo(cx + rPx * 0.2, cy - rPx * 0.8);
    ctx.lineTo(cx + rPx * 0.55, cy - rPx * 0.55); ctx.lineTo(cx - rPx * 0.45, cy + rPx * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.arc(cx, cy, rPx + 0.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx + 0.5, 0, 6.2832); ctx.stroke();
    ctx.restore();
  }

  /* === 3. SOLS EN VRAIES TUILES (PARQUET CÈDRE, CALCAIRE IVOIRE, ATELIER) === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rcArg, th) {
    const s = rcArg && rcArg.session, t = (rcArg && rcArg.t) || 0, lm = s && s.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const h = tileHash(r, c, 709);
    void nb; void th;

    if (!inRect(c, r, room)) {
      if (r === 20 && (c === 10 || c === 11)) {
        put(ctx, "r7.sol_plaza_c", sx, sy, T, T, P.ivoryHi);
        fr(ctx, P.brLt, sx, sy, T, 2);
      } else {
        fr(ctx, P.void, sx, sy, T, T);
      }
      return true;
    }

    if (c <= 8) {
      // Aile des Archives (Ouest) : vrai parquet de cèdre chaud
      put(ctx, "r7.int_wood_" + (h % 3), sx, sy, T, T, P.w2);
      fr(ctx, "rgba(89,55,36,0.12)", sx, sy, T, T);
      if (c === 2) { fr(ctx, P.ivoryMid, sx, sy, 4, T); fr(ctx, P.br, sx + 4, sy, 1, T); }
      if (c === 8) { fr(ctx, P.ivoryDk, sx + T - 3, sy, 3, T); fr(ctx, P.brLt, sx + T - 4, sy, 1, T); }
    } else if (c <= 12) {
      // Nef centrale de l'Astrolabe : vraies dalles calcaire ivoire & rails laiton
      put(ctx, ((r + c) & 1) ? "r7.sol_plaza_c" : "r7.sol_light_c", sx, sy, T, T, P.ivoryHi);
      fr(ctx, "rgba(255,248,228,0.16)", sx, sy, T, T);
      if (c === 9) { fr(ctx, P.brDk, sx + 1, sy, 3, T); fr(ctx, P.brHi, sx + 2, sy, 1, T); }
      if (c === 12) { fr(ctx, P.brDk, sx + T - 4, sy, 3, T); fr(ctx, P.brHi, sx + T - 3, sy, 1, T); }
    } else {
      // Atelier d'Horlogerie (Est) : vraies dalles pierre chaude / atelier
      const wk = ((r + c) & 1) ? ("r7.rc_fw_" + (h % 5)) : (h % 3 === 0 ? "r7.sol_warm_c" : "r7.int_stone_g_" + (h % 3));
      put(ctx, wk, sx, sy, T, T, P.ivory);
      fr(ctx, "rgba(255,244,214,0.14)", sx, sy, T, T);
      if (c === 13) { fr(ctx, P.brLt, sx, sy, 2, T); fr(ctx, P.brDk, sx + 2, sy, 1, T); }
      if (c === 19) { fr(ctx, P.ivoryMid, sx + T - 4, sy, 4, T); fr(ctx, P.br, sx + T - 5, sy, 1, T); }
    }

    // Faisceaux de lumière douce sous les 4 lancettes et la rosace solaire
    if ((c === 4 || c === 6 || c === 15 || c === 17) && r >= 3 && r <= 4) {
      fr(ctx, r === 3 ? "rgba(255,232,168,0.18)" : "rgba(168,240,247,0.08)", sx + 3, sy, T - 6, T);
    } else if ((c === 10 || c === 11) && r >= 3 && r <= 5) {
      fr(ctx, r === 3 ? "rgba(255,240,180,0.20)" : "rgba(255,228,150,0.09)", sx, sy, T, T);
    }

    // Tapis 3×3 en vraies tuiles
    if (lm && Array.isArray(lm.rugs)) {
      for (let i = 0; i < lm.rugs.length; i++) {
        if (inRect(c, r, lm.rugs[i])) { drawRugTile(ctx, sx, sy, r, c, lm.rugs[i]); break; }
      }
    }

    // Mosaïque astrolabe solaire & fosse d'engrenages vitrée
    if (lm && lm.astrolabe) drawAstrolabeInTile(ctx, sx, sy, r, c, t, lm.astrolabe);
    if (lm && lm.gearPit) drawGearPitInTile(ctx, sx, sy, r, c, t, lm.gearPit);

    // Paillasson d'entrée devant la sortie Sud (vraies tuiles tapis rouge & or)
    if (r === 19 && (c === 10 || c === 11)) {
      putC(ctx, c === 10 ? "r7.rug_red_l" : "r7.rug_red_r", sx, sy + 12, T, 20, P.terra);
    }

    // Ombres de contact au pied des murs périphériques
    if (r === room.y0) fr(ctx, "rgba(38,26,18,0.26)", sx, sy, T, 5);
    if (c === room.x0) fr(ctx, "rgba(38,26,18,0.16)", sx, sy, 4, T);
    if (c === room.x1) fr(ctx, "rgba(38,26,18,0.16)", sx + T - 4, sy, 4, T);
    void tile;
    return true;
  }

  /* === 4. HABITANTS : SOLÈNE & ORIN (VRAIS SPRITES RPG char.*) === */
  const ARCH_CHAR_IDS = { scholar: "npc_enclosure", mechanic: "npc_forge" };
  function drawNpc(ctx, sx, sy, np, t) {
    if (!np) return;
    const MR = window.MapRenderer, TA = window.TileAtlas;
    const charId = ARCH_CHAR_IDS[np.role] || "scholar";
    const dir = np.dir || "down";
    const p = osc(t, 2.3, np.x * 1.7 + np.y * 0.9);
    if (MR && typeof MR.drawNpc === "function") {
      const atlasKey = (TA && typeof TA.getCharKey === "function") ? TA.getCharKey(charId, dir, 1) : ("char." + charId + "." + dir + ".1");
      MR.drawNpc(ctx, sx + T * 0.5, sy + T * 0.5, np, {
        coordMode: "center", tilePx: T, atlasKey, t: t || 0, idleBob: true
      });
    } else {
      drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.30);
      fr(ctx, np.role === "mechanic" ? P.w2 : P.em, sx + 10, sy + 10, 12, 16);
      fr(ctx, "#f2d2b6", sx + 11, sy + 2, 10, 8);
    }
    if (np.role === "mechanic") drawGlow(ctx, sx + 16, sy + 14, 16 + p * 3, "66,198,217", 0.16 + 0.06 * p);
    else drawGlow(ctx, sx + 16, sy + 14, 16 + p * 3, "255,224,132", 0.16 + 0.06 * p);
  }

  /* === 5. MOBILIER EN VRAIES TUILES, TRANCHÉ PAR (dx, dy) === */
  function drawTableSlice(ctx, sx, sy, pre, dx, dy) {
    const k = pre + (dy === 0 ? ["tl", "t", "tr"][dx] : ["bl", "b", "br"][dx]);
    if (dy === 1) drawShadow(ctx, sx + 16, sy + 27, 15, 4.5, 0.24);
    putC(ctx, k, sx, sy, T, T, P.w2);
  }

  function drawPropSlice(ctx, sx, sy, cell, t) {
    const { it, dx, dy } = cell, k = it.kind;

    if (k === "reading_table") {
      drawTableSlice(ctx, sx, sy, "r7.int_wt_", dx, dy);
      if (dy === 0) {
        if (dx === 0) putC(ctx, "r7.int_scroll_a", sx + 6, sy + 8, 18, 18);
        else if (dx === 1) putC(ctx, "r7.int_map_a", sx + 4, sy + 6, 24, 22);
        else {
          putC(ctx, "r7.int_scroll_b", sx + 6, sy + 10, 18, 18);
          drawGlow(ctx, sx + 18, sy + 8, 18, "168,240,247", 0.16 + 0.06 * osc(t, 2.2, 0));
        }
      }
      return true;
    }
    if (k === "blueprint_table") {
      drawTableSlice(ctx, sx, sy, "r7.int_dt_", dx, dy);
      if (dy === 0) {
        if (dx === 0) putC(ctx, "r7.int_map_a", sx + 5, sy + 6, 24, 22);
        else if (dx === 1) putC(ctx, "r7.int_map_b", sx + 4, sy + 6, 24, 22);
        else putC(ctx, "r7.int_scroll_b", sx + 6, sy + 8, 18, 18);
      }
      return true;
    }
    if (k === "clockwork_bench") {
      drawTableSlice(ctx, sx, sy, "r7.int_at_", dx, dy);
      if (dy === 0) {
        if (dx === 0) putC(ctx, "r7.clk_cons_0", sx + 1, sy + 8, 30, 18);
        else if (dx === 1) {
          putC(ctx, "r7.clk_grid", sx + 4, sy + 4, 24, 24);
          if (drawBrassGear) drawBrassGear(ctx, sx + 16, sy + 16, 10, (t || 0) * 1.1, 1, osc(t, 2.4, 0.2));
        } else {
          const p = osc(t, 2.6, 0.8);
          putC(ctx, "r7.clk_coil_g", sx + 7, sy - 6, 18, 30);
          drawGlow(ctx, sx + 16, sy + 12, 16, "66,198,217", 0.22 + 0.08 * p);
        }
      }
      return true;
    }
    if (k === "solar_clock_altar") {
      drawShadow(ctx, sx + 16, sy + 28, 16, 4, 0.28);
      put(ctx, "r7.w_wall_f" + (dx % 3), sx, sy, T, T, P.ivory);
      fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      fr(ctx, P.brLt, sx, sy, T, 2);
      fr(ctx, P.br, sx, sy + T - 3, T, 3);
      if (dx === 0 || dx === 3) {
        putC(ctx, dx === 0 ? "r7.crest_w_0" : "r7.crest_w_2", sx + 4, sy + 4, 24, 24);
      } else {
        putC(ctx, dx === 1 ? "r7.clk_grid" : "r7.clk_cons_0", sx + 1, sy + 4, 30, 24);
        if (dx === 1) {
          const sw = Math.sin((t || 0) * 2.1) * 10;
          ctx.save(); ctx.strokeStyle = P.brHi; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(sx + T, sy + 6); ctx.lineTo(sx + T + sw, sy + 22); ctx.stroke();
          el(ctx, P.brLt, sx + T + sw, sy + 22, 4.5, 4.5);
          el(ctx, P.watHi, sx + T + sw, sy + 22, 2.0, 2.0);
          ctx.restore();
        }
      }
      return true;
    }
    if (k === "tall_bookshelf_w" || k === "tall_bookshelf_e") {
      drawShadow(ctx, sx + 16, sy + 28, 16, 4.5, 0.28);
      putC(ctx, ["r7.int_book_0", "r7.int_book_1", "r7.int_book_2"][dx % 3], sx, sy - 14, T, 46, P.w1);
      return true;
    }
    if (k === "low_bookshelf_sw") {
      drawShadow(ctx, sx + 16, sy + 28, 16, 4.5, 0.26);
      putC(ctx, ["r7.arch_shelf_o0", "r7.arch_shelf_o1", "r7.arch_shelf_o2"][dx % 3], sx, sy - 2, T, 34, P.w1);
      return true;
    }
    if (k === "scroll_rack") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 4.5, 0.26);
      if (dy === 0) {
        putC(ctx, "r7.int_cabinet", sx, sy - 2, T, 34, P.w1);
        putC(ctx, "r7.int_scroll_a", sx + 7, sy + 2, 18, 18);
      } else {
        putC(ctx, "r7.shelf_o_1", sx, sy, T, T, P.w1);
        putC(ctx, "r7.int_scroll_b", sx + 7, sy + 6, 18, 18);
      }
      return true;
    }
    if (k === "study_lectern") {
      drawShadow(ctx, sx + 16, sy + 28, 11, 4, 0.28);
      putC(ctx, "r7.desk_o", sx + 1, sy, 30, 30, P.w1);
      putC(ctx, "r7.int_scroll_a", sx + 8, sy + 2, 16, 16);
      drawGlow(ctx, sx + 16, sy + 8, 14, "255,228,152", 0.16 + 0.06 * osc(t, 2.2, it.x));
      return true;
    }
    if (k === "reading_bench") {
      drawShadow(ctx, sx + 16, sy + 26, 14, 4, 0.24);
      putC(ctx, dx === 0 ? "r7.int_bench_l" : "r7.int_bench_r", sx, sy - 4, T, 34, P.w2);
      return true;
    }
    if (k === "tool_cabinet") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 4.5, 0.26);
      putC(ctx, dy === 0 ? "r7.clk_rack_0" : "r7.clk_rack_1", sx, sy - 2, T, 34, P.ivoryMid);
      return true;
    }
    if (k === "gear_rack") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 4.5, 0.26);
      if (dy === 0) {
        putC(ctx, "r7.clk_rack_2", sx, sy - 2, T, 34, P.ivoryMid);
        if (drawBrassGear) drawBrassGear(ctx, sx + 16, sy + 14, 9, (t || 0) * 0.65, 0.96, osc(t, 2.1, 0.5));
      } else {
        putC(ctx, "r7.clk_pipe_box", sx + 2, sy + 1, 28, 28, P.brDk);
        putC(ctx, "r7.clk_coil_g", sx + 8, sy - 2, 16, 28);
      }
      return true;
    }
    if (k === "solar_orrery") {
      const p = osc(t, 2.0, 0.4);
      if (dy === 0) {
        putC(ctx, "r7.rd_orb_b", sx + 4, sy - 8, 24, 42);
        ctx.save(); ctx.translate(sx + 16, sy + 14);
        ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 12, 0, 0, 6.2832); ctx.stroke();
        ctx.rotate((t || 0) * 0.9);
        ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, 0, 0, 6.2832); ctx.stroke();
        ctx.restore();
        drawGlow(ctx, sx + 16, sy + 14, 22, "66,198,217", 0.22 + 0.10 * p);
      } else {
        drawShadow(ctx, sx + 16, sy + 27, 12, 4.5, 0.26);
        putC(ctx, "r7.ped_lb_" + (Math.floor((t || 0) * 3) & 3), sx + 2, sy + 2, 28, 28, P.ivoryMid);
      }
      return true;
    }
    if (k === "ivory_lantern_pil") {
      const p = osc(t, 3.0, it.x + it.y);
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.28);
      putC(ctx, "r7.pil_w_3", sx + 2, sy - 16, 28, 46, P.ivory);
      putC(ctx, (it.x & 1) ? "r7.sol_lantern_l" : "r7.sol_lantern_r", sx + 2, sy - 14, 28, 30);
      drawGlow(ctx, sx + 16, sy + 2, 24, "255,216,120", 0.20 + 0.08 * p);
      return true;
    }
    if (k === "emerald_planter") {
      drawShadow(ctx, sx + 16, sy + 27, 12, 4.5, 0.26);
      putC(ctx, (it.x + it.y) & 1 ? "r7.int_plant_0" : "r7.int_plant_1", sx + 2, sy - 12, 28, 42, P.em1);
      return true;
    }
    if (k === "brass_brazier") {
      const p = osc(t, 5.2, it.x * 0.7 + it.y);
      drawShadow(ctx, sx + 16, sy + 27, 11, 4.2, 0.28);
      putC(ctx, brazKey(t, it.x + it.y), sx + 2, sy - 12, 28, 42, P.brDk);
      drawGlow(ctx, sx + 16, sy + 4, 26, "255,204,104", 0.24 + 0.08 * p);
      return true;
    }
    return false;
  }

  /* === 6. VITRAUX LANCETTES, ROSACE-HORLOGE & MURS EN VRAIES TUILES === */
  function drawLancetWindow(ctx, sx, sy, isTop, t, ph) {
    const p = osc(t, 1.8, ph);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    if (!sprClean(ctx, (ph > 6 ? "r7.sol_win_2" : "r7.int_win_a"), sx + 3, isTop ? sy + 6 : sy - 26, 26, 52)) {
      fr(ctx, P.ivorySh, sx + 4, sy + (isTop ? 6 : 0), 24, isTop ? 26 : 22);
      fr(ctx, P.wat, sx + 6, sy + (isTop ? 8 : 0), 20, isTop ? 24 : 20);
    }
    fr(ctx, `rgba(255,248,216,${(0.14 + 0.08 * p).toFixed(2)})`, sx + 7, sy + (isTop ? 10 : 0), 18, isTop ? 22 : 20);
    ctx.restore();
    if (!isTop) drawGlow(ctx, sx + 16, sy + 12, 26, "255,228,148", 0.20 + 0.08 * p);
  }

  function drawRoseClock(ctx, sx, sy, c, isTop, t) {
    // Grande rosace-horloge centrée sur la jointure (c=10|11, r=1|2), clippée par tuile
    const rx = c === 10 ? sx + T : sx, ry = isTop ? sy + T : sy;
    const p = osc(t, 1.9, 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    if (!sprClean(ctx, "r7.crest_w_0", rx - 24, ry - 24, 48, 48)) {
      el(ctx, P.ivorySh, rx, ry, 23, 23);
      el(ctx, P.brLt, rx, ry, 20, 20);
    }
    sprClean(ctx, "r7.sol_rose_win", rx - 18, ry - 18, 36, 36);
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(rx, ry, 19, 0, 6.2832); ctx.stroke();
    // Aiguilles tournantes dorées
    ctx.save(); ctx.translate(rx, ry); ctx.rotate((t || 0) * 0.25);
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -13); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(rx, ry); ctx.rotate((t || 0) * 0.06 + 1.1);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -9); ctx.stroke();
    ctx.restore();
    el(ctx, P.brDk, rx, ry, 2.5, 2.5);
    el(ctx, P.brHi, rx, ry, 1.2, 1.2);
    ctx.restore();
    if (!isTop && c === 10) drawGlow(ctx, rx, ry, 42, "255,232,156", 0.20 + 0.08 * p);
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    void nW; void sW; void wW; void eW; void th;

    // 1. Intérieur : PNJ solides & mobilier tranché
    if (inRect(c, r, room)) {
      const idx = getArchIdx(lm), key = c + "," + r;
      if (idx && idx.npcs[key]) { drawNpc(ctx, sx, sy, idx.npcs[key], t); return true; }
      if (idx && idx.props[key]) { drawPropSlice(ctx, sx, sy, idx.props[key], t); return true; }
      return true;
    }

    // 2. Angles du cadre périphérique en grès/ivoire
    if (r === 0 && (c === 1 || c === 20)) {
      put(ctx, c === 1 ? "r7.int_iwf_tl" : "r7.int_iwf_tr", sx, sy, T, T, P.ivoryMid);
      return true;
    }
    if (r === 20 && (c === 1 || c === 20)) {
      put(ctx, c === 1 ? "r7.int_iwf_bl" : "r7.int_iwf_br", sx, sy, T, T, P.ivoryMid);
      return true;
    }

    // 3. Mur Nord (r=0 corniche, r=1..2 calcaire ivoire + lambris cèdre + rosace + vitraux)
    if (c >= room.x0 && c <= room.x1 && r >= 0 && r <= 2) {
      if (r === 0) {
        fr(ctx, P.void, sx, sy, T, T);
        put(ctx, "r7.int_iwf_t", sx, sy, T, T, P.ivoryMid);
        return true;
      }
      const v = c % 3;
      put(ctx, (r === 1 ? "r7.w_wall_b" : "r7.w_wall_f") + v, sx, sy, T, T, P.ivory);
      fr(ctx, "rgba(255,244,218,0.18)", sx, sy, T, T);
      // Pilastres de laiton/ivoire
      if (c === 2 || c === 8 || c === 13 || c === 19) {
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        putC(ctx, "r7.w_cpillar_v", sx + 4, r === 1 ? sy : sy - 20, 24, 56);
        ctx.restore();
      }
      // Fin lambris cèdre en bas du mur Nord
      if (r === 2) {
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy + 24, T, 8); ctx.clip();
        put(ctx, "r7.int_wood_0", sx, sy, T, T, P.w1);
        ctx.restore();
        fr(ctx, P.brLt, sx, sy + 23, T, 1);
      }
      // Grande rosace-horloge & 4 vitraux lancettes (clippés par ligne)
      if (c === 10 || c === 11) drawRoseClock(ctx, sx, sy, c, r === 1, t);
      else if (c === 4 || c === 6 || c === 15 || c === 17) drawLancetWindow(ctx, sx, sy, r === 1, t, c * 0.6);
      else if (r === 2 && (c === 8 || c === 13)) {
        const sw = Math.round(Math.sin((t || 0) * 2.4 + c * 0.5) * 1.1);
        putC(ctx, "r7.rc_banner_g_2", sx + 6 + sw, sy - 2, 20, 30);
      } else if (r === 2 && (c === 3 || c === 7 || c === 14 || c === 18)) {
        putC(ctx, torchKey(t, c * 0.7), sx + 6, sy - 4, 20, 32);
        drawGlow(ctx, sx + 16, sy + 8, 18, "255,216,120", 0.18 + 0.08 * osc(t, 4.4, c));
      }
      return true;
    }

    // 4. Murs latéraux Ouest (c=1) & Est (c=20)
    if ((c === 1 || c === 20) && r >= 1 && r <= 19) {
      const isW = c === 1;
      put(ctx, isW ? "r7.int_iwf_l" : "r7.int_iwf_r", sx, sy, T, T, P.ivory);
      if (r === 6 || r === 11 || r === 16) {
        const tx = isW ? sx + 14 : sx - 2;
        putC(ctx, torchKey(t, r * 0.9), tx, sy - 2, 20, 30);
        drawGlow(ctx, tx + 10, sy + 8, 18, "168,240,247", 0.16 + 0.06 * osc(t, 3.4, r));
      }
      return true;
    }

    // 5. Mur Sud (r=20) encadrant la double porte vers la Cour des Automates
    if (r === 20 && c >= 2 && c <= 19) {
      if (c === 10 || c === 11) return true;
      put(ctx, "r7.int_iwf_b", sx, sy, T, T, P.ivoryDk);
      if (c === 9 || c === 12) {
        putC(ctx, brazKey(t, c * 0.9), sx + 4, sy - 10, 24, 34);
        drawGlow(ctx, sx + 16, sy + 4, 20, "255,220,128", 0.18 + 0.06 * osc(t, 4.6, c));
      }
      return true;
    }

    fr(ctx, P.void, sx, sy, T, T);
    return true;
  }

  /* === 7. SORTIE SUD & AMBIANCE INTÉRIEURE SOLAIRE === */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rcArg) {
    if (tile !== T_PASSAGE || r !== 20 || (c !== 10 && c !== 11)) return false;
    const t = (rcArg && rcArg.t) || 0, p = osc(t, 3.2, c * 0.4);
    const g = ctx.createLinearGradient(sx, sy, sx, sy + T);
    g.addColorStop(0, `rgba(255,232,164,${(0.32 + 0.14 * p).toFixed(2)})`);
    g.addColorStop(1, "rgba(255,244,200,0.85)");
    ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T);
    fr(ctx, P.brLt, sx, sy + 1, T, 2);
    fr(ctx, P.w1, c === 10 ? sx : sx + T - 3, sy, 3, T);
    if (c === 10) {
      const oy = Math.sin(t * 4.0) * 1.4;
      ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(92,64,28,0.68)"; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(sx + 24, sy + 9 + oy); ctx.lineTo(sx + 32, sy + 17 + oy); ctx.lineTo(sx + 40, sy + 9 + oy); ctx.stroke();
      ctx.strokeStyle = `rgba(255,250,224,${(0.86 + 0.14 * p).toFixed(2)})`; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(sx + 24, sy + 9 + oy); ctx.lineTo(sx + 32, sy + 17 + oy); ctx.lineTo(sx + 40, sy + 9 + oy); ctx.stroke();
      ctx.restore();
    }
    return true;
  }

  function drawAtmosphere(rcArg) {
    if (!rcArg || !rcArg.ctx) return;
    const ctx = rcArg.ctx, t = rcArg.t || 0, cx = rcArg.camX || 0, cy = rcArg.camY || 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(2 * T - cx, 2.1 * T - cy, 18 * T, 18.0 * T);
    ctx.clip();

    // Faisceaux de soleil doré & turquoise des 4 lancettes + grande rosace
    [4, 6, 15, 17].forEach((col, i) => {
      const lx = (col + 0.5) * T - cx, ly = 2.3 * T - cy, p = osc(t, 1.5, i * 0.9);
      const bg = ctx.createLinearGradient(lx, ly, lx + 28, ly + 175);
      bg.addColorStop(0, `rgba(255,232,164,${(0.16 + 0.05 * p).toFixed(2)})`);
      bg.addColorStop(0.55, "rgba(168,240,247,0.07)");
      bg.addColorStop(1, "rgba(255,232,164,0)");
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.moveTo(lx - 10, ly); ctx.lineTo(lx + 10, ly);
      ctx.lineTo(lx + 44, ly + 175); ctx.lineTo(lx - 2, ly + 175); ctx.closePath(); ctx.fill();
    });
    const rx = 11 * T - cx, ry = 2.2 * T - cy;
    const rg = ctx.createLinearGradient(rx, ry, rx, ry + 210);
    rg.addColorStop(0, "rgba(255,240,180,0.20)"); rg.addColorStop(0.6, "rgba(66,198,217,0.06)"); rg.addColorStop(1, "rgba(255,240,180,0)");
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.moveTo(rx - 22, ry); ctx.lineTo(rx + 22, ry);
    ctx.lineTo(rx + 56, ry + 210); ctx.lineTo(rx - 56, ry + 210); ctx.closePath(); ctx.fill();

    // Halos doux : lanternes, brasiers, orrery, astrolabe, fosse d'engrenages & sortie
    const glows = [
      [8.5, 4.3, 44, "255,216,120", 0.16], [13.5, 4.3, 44, "255,216,120", 0.16],
      [8.5, 14.3, 44, "255,216,120", 0.15], [13.5, 14.3, 44, "255,216,120", 0.15],
      [7.5, 18.2, 42, "255,204,104", 0.16], [14.5, 18.2, 42, "255,204,104", 0.16],
      [18.5, 18.2, 42, "255,204,104", 0.16], [11.0, 20.1, 64, "255,230,154", 0.18],
      [10.5, 11.5, 72, "66,198,217", 0.12],  [16.5, 12.5, 50, "66,198,217", 0.14],
      [18.5, 11.5, 38, "66,198,217", 0.14],  [17.4, 15.7, 30, "66,198,217", 0.12],
      [6.5, 11.4, 28, "255,224,132", 0.12]
    ];
    for (let i = 0; i < glows.length; i++) {
      const [gx, gy, rad, rgb, a] = glows[i];
      drawGlow(ctx, gx * T - cx, gy * T - cy, rad, rgb, a + 0.04 * osc(t, 2.8, i * 0.7));
    }

    // 14 poussières d'or flottantes à l'intérieur
    for (let i = 0; i < 14; i++) {
      const l = (t * 0.14 + i * 0.071) % 1;
      const mx = 2.5 * T + ((i * 47 + 60) % (17 * T)) + Math.sin(t * 0.9 + i) * 10 - cx;
      const my = 3.5 * T + l * 15 * T - cy;
      fr(ctx, `rgba(255,240,184,${(Math.sin(l * Math.PI) * 0.65).toFixed(2)})`, mx, my, 2, 2);
    }
    ctx.restore();
  }

  /* === 8. ENREGISTREMENT & EXPORT === */
  RS.registerZone("ruines_archives", {
    drawGroundTile,
    drawGroundDecal() { return true; },
    drawWallTile,
    drawWallCanopy() { return true; },
    drawReliefTile,
    drawAtmosphere,
    replaceAtmosphere: true
  });

  WE.RUINES_ARCHIVES = {
    VERSION: "V8.0-v80v",
    drawGroundTile,
    drawGroundDecal() { return true; },
    drawWallTile,
    drawWallCanopy() { return true; },
    drawReliefTile,
    drawAtmosphere
  };
})();
