/* ============================================================================
   BIOME 6 — GLACIER : PIC DU GARDIEN POLAIRE (Z9, v81v Monumental)
   Arène circulaire grandiose du Boss snow_hare (32×32) suspendue au-dessus
   de l'Abîme Boréal : Cathédrale-Couronne Polaire (224×128, 7×4 vraies tuiles),
   4 Tours-Relais d'angle (128×128), 2 éperons cristallins, îlots flottants,
   cascades de glace, chaînes alpines continues, Grand Sceau Polaire clippé
   par tuile, 8 conduits runiques, faisceaux boréaux & 4 éclats en orbite 3D.
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = (window.MapEngine && window.MapEngine.CONSTANTS && window.MapEngine.CONSTANTS.TILE_PX) || 32;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;
  const T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc, tileHash, isWall, getCell, drawCrystal } = GH;

  const RC_FS = ["g6.rc_fs_0", "g6.rc_fs_1", "g6.rc_fs_2", "g6.rc_fs_3", "g6.rc_fs_4"];
  const CS_CF = ["g6.cs_cf_0", "g6.cs_cf_1", "g6.cs_cf_2", "g6.cs_cf_3", "g6.cs_cf_4", "g6.cs_cf_5", "g6.cs_cf_6"];
  const CS_WF = ["g6.cs_wall_f0", "g6.cs_wall_f1", "g6.cs_wall_f2"];
  const CS_WB = ["g6.cs_wall_b0", "g6.cs_wall_b1", "g6.cs_wall_b2"];
  const BAN_B = ["g6.rc_ban_b0", "g6.rc_ban_b1", "g6.rc_ban_b2", "g6.rc_ban_b3", "g6.rc_ban_b4"];
  const CRESTS = ["g6.rc_crest_0", "g6.rc_crest_1", "g6.rc_crest_2", "g6.rc_crest_3", "g6.rc_crest_4"];
  const SPIRES = ["g6.spire_a", "g6.spire_b", "g6.spire_c", "g6.spire_d", "g6.spire_e", "g6.spire_f"];
  const BOULDERS = ["g6.boulder_a", "g6.boulder_b", "g6.boulder_c", "g6.boulder_d", "g6.boulder_e", "g6.boulder_f"];
  const CRY_T = ["g6.cry_tall_0", "g6.cry_tall_1", "g6.cry_tall_2", "g6.cry_tall_3"];
  const CRY_W = ["g6.cry_wide_0", "g6.cry_wide_1", "g6.cry_wide_2", "g6.cry_wide_3"];

  const P = {
    sky0: "#030816", sky1: "#081a38", sky2: "#102e56", sky3: "#194574",
    mtn0: "#07152c", mtn1: "#112b4f", mtnHi: "#9cd8f5",
    auG: "#34d399", auC: "#22d3ee", auV: "#a78bfa",
    sn0: "#f4faff", sn1: "#d6eaf8", snSh: "rgba(8,20,42,0.48)",
    ic0: "#9edaf8", ic1: "#529ed4", ic2: "#2c6191", ic3: "#163554", icHi: "#eaf8ff",
    st0: "#152436", st1: "#253b54", st2: "#3f5d7e", st3: "#6486aa", stHi: "#b8d6ee",
    iron: "#17202c", gold: "#eab308", goldHi: "#fef08a", goldDk: "#9a6c12",
    ry0: "#163a70", ry1: "#245aa3",
    wm1: "#ea580c", wmHi: "#fef08a"
  };

  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
  const el = (ctx, col, x, y, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const tri = (ctx, col, x1, y1, x2, y2, x3, y3) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); };
  const inBox = (b, c, r) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const findBox = (ls, r, c) => { if (!ls) return null; for (let i = 0; i < ls.length; i++) if (inBox(ls[i], c, r)) return ls[i]; return null; };
  const isAbyss = (s, r, c) => getCell(s, r, c) === T_HAZARD;
  const isWalk = (s, r, c) => { const t = GH.getFloorTile ? GH.getFloorTile(s, r, c) : getCell(s, r, c); return t !== T_WALL && t !== T_HAZARD; };
  const isBossAlive = (s, extra) => (extra && extra.bossAlive !== undefined) ? Boolean(extra.bossAlive) : !(s && s.bossEntity && s.bossEntity.defeated);

  function star4(ctx, x, y, r, col) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.28, y - r * 0.28);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + r * 0.28, y + r * 0.28);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.28, y + r * 0.28);
    ctx.lineTo(x - r, y);
    ctx.lineTo(x - r * 0.28, y - r * 0.28);
    ctx.closePath();
    ctx.fill();
  }

  function drawIcicles(g, x0, x1, y, step, maxLen, seed) {
    for (let x = x0; x < x1; x += step) {
      const h = Math.abs((x * 13 + seed * 7) % 100);
      const len = 4 + (h % maxLen);
      fr(g, P.ic2, x, y, 3, len);
      fr(g, P.ic0, x, y, 2, Math.max(2, len - 1));
      fr(g, P.icHi, x, y, 1, Math.max(2, len - 3));
      if (h % 3 === 0) fr(g, P.ic0, x + 3, y - 1, 2, Math.max(2, len - 3));
    }
  }

  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
  function getPicIdx(lm) {
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const props = Object.create(null), crystals = Object.create(null);
    const islets = Object.create(null), cascades = Object.create(null);
    for (const it of lm.peakProps || []) if (it && Number.isFinite(it.x) && Number.isFinite(it.y)) (props[it.x + "," + it.y] = props[it.x + "," + it.y] || []).push(it);
    for (const it of lm.crystals || []) if (it && Number.isFinite(it.x) && Number.isFinite(it.y)) (crystals[it.x + "," + it.y] = crystals[it.x + "," + it.y] || []).push(it);
    for (const it of lm.abyssIslets || []) if (it && Number.isFinite(it.x) && Number.isFinite(it.y)) islets[it.x + "," + it.y] = it;
    for (const ca of lm.iceCascades || []) {
      if (!ca || !Number.isFinite(ca.x) || !Number.isFinite(ca.y)) continue;
      const len = Math.max(1, ca.len || 2);
      for (let i = 0; i < len; i++) cascades[ca.x + "," + (ca.y + i)] = { ca, seg: i, len };
    }
    const out = { props, crystals, islets, cascades };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  function drawChevron(ctx, sx, sy, dir, t, rgb, phase) {
    const oy = Math.sin((t || 0) * 4.2 + (phase || 0)) * 2;
    const p = osc(t, 3.0, phase || 0);
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const path = () => {
      ctx.beginPath();
      if (dir === "N") { ctx.moveTo(sx + 9, sy + 20 + oy); ctx.lineTo(sx + 16, sy + 12 + oy); ctx.lineTo(sx + 23, sy + 20 + oy); }
      else { ctx.moveTo(sx + 9, sy + 12 - oy); ctx.lineTo(sx + 16, sy + 20 - oy); ctx.lineTo(sx + 23, sy + 12 - oy); }
    };
    ctx.strokeStyle = "rgba(8,22,42,0.72)"; ctx.lineWidth = 4.6; path(); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb || "224,242,254"},${(0.78 + 0.22 * p).toFixed(2)})`; ctx.lineWidth = 2.2; path(); ctx.stroke();
    ctx.restore();
  }

  /* Helper : tour ardoise givrée en cache local (pour la Cathédrale et les 4 Tours-Relais) */
  function stampFrostedTower(g, x, y, w, h, withCrest) {
    const tc = document.createElement("canvas");
    tc.width = w; tc.height = h;
    const tg = tc.getContext("2d");
    if (!tg) { sprClean(g, "g6.cs_tower_full", x, y, w, h); return; }
    tg.imageSmoothingEnabled = false;
    if (!sprClean(tg, "g6.cs_tower_full", 0, 0, w, h)) return;
    tg.save();
    tg.globalCompositeOperation = "source-atop";
    tg.fillStyle = "rgba(154,218,252,0.16)";
    tg.fillRect(0, 0, w, h);
    tg.fillStyle = "rgba(244,250,255,0.22)";
    tg.fillRect(0, 0, w, Math.round(h * 0.14));
    tg.strokeStyle = P.sn0;
    tg.lineWidth = 2.5;
    tg.beginPath();
    tg.ellipse(w * 0.5, h * 0.16, w * 0.36, h * 0.08, 0, Math.PI * 1.1, Math.PI * 1.9);
    tg.stroke();
    tg.restore();
    g.drawImage(tc, x, y);
    // Fenêtres ambrées cintrées
    const wy = y + Math.round(h * 0.48), ww = Math.max(10, Math.round(w * 0.18)), wh = Math.max(12, Math.round(h * 0.15));
    const lx = x + Math.round(w * 0.14), rx = x + w - Math.round(w * 0.14) - ww;
    sprClean(g, "g6.cs_win_2", lx, wy, ww, wh);
    sprClean(g, "g6.cs_win_2", rx, wy, ww, wh);
    fr(g, "rgba(255,186,72,0.78)", lx + 3, wy + 3, Math.max(4, ww - 6), Math.max(5, wh - 6));
    fr(g, "rgba(255,186,72,0.78)", rx + 3, wy + 3, Math.max(4, ww - 6), Math.max(5, wh - 6));
    fr(g, "rgba(254,240,138,0.9)", lx + 4, wy + 4, Math.max(2, ww - 8), Math.max(2, wh - 10));
    fr(g, "rgba(254,240,138,0.9)", rx + 4, wy + 4, Math.max(2, ww - 8), Math.max(2, wh - 10));
    // Meurtrière cyan boréale centrale
    const mx = x + Math.round(w * 0.5) - 5, my = y + Math.round(h * 0.29);
    fr(g, P.st0, mx, my, 10, 15);
    fr(g, P.auC, mx + 2, my + 2, 6, 11);
    fr(g, P.icHi, mx + 3, my + 3, 4, 7);
    if (withCrest) {
      sprClean(g, "g6.rc_ban_b2", x + Math.round(w * 0.5) - 10, y + Math.round(h * 0.62), 20, 26);
      sprClean(g, "g6.rc_crest_1", x + Math.round(w * 0.5) - 9, y + Math.round(h * 0.08), 18, 18);
    }
  }

  /* 1. CACHE HORS-ÉCRAN : CATHÉDRALE-COURONNE POLAIRE NORD (224×128 = 7×4 tuiles) */
  let _crownCanvas = null;
  function buildCrownCanvas() {
    if (typeof document === "undefined" || !(ready && ready("g6.spire_a") && ready("g6.cs_tower_full") && ready("g6.cs_arch_wall") && ready("g6.cs_wall_f0"))) return null;
    const cvs = document.createElement("canvas");
    cvs.width = 224; cvs.height = 128;
    const g = cvs.getContext("2d");
    if (!g) return null;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 224, 128);

    // 7 grandes aiguilles hivernales étagées formant une couronne gothique
    sprClean(g, "g6.spire_e", 0, 48, 42, 58);
    sprClean(g, "g6.spire_f", 182, 48, 42, 58);
    sprClean(g, "g6.spire_d", 24, 24, 52, 74);
    sprClean(g, "g6.spire_d", 148, 24, 52, 74);
    sprClean(g, "g6.spire_b", 58, 18, 52, 80);
    sprClean(g, "g6.spire_c", 114, 18, 52, 80);
    sprClean(g, "g6.spire_a", 78, 2, 68, 96);

    // Façade centrale monumentale en vraies tuiles ardoise (x=60..164, y=72..120)
    for (let x = 56; x < 168; x += 32) {
      const i = (x / 32) | 0;
      spr(g, CS_WF[i % 3], x, 72, 32, 24);
      spr(g, CS_WF[(i + 1) % 3], x, 92, 32, 16);
      spr(g, CS_WB[i % 3], x, 106, 32, 14);
    }
    // Créneaux sommitaux clippés + patine givre + neige + double liseré d'or
    g.save(); g.beginPath(); g.rect(56, 64, 112, 12); g.clip();
    for (let x = 56; x < 168; x += 32) spr(g, "g6.cs_ramp_t", x, 64, 32, 32);
    g.restore();
    fr(g, "rgba(154,218,252,0.12)", 56, 64, 112, 56);
    fr(g, P.sn0, 56, 64, 112, 3);
    fr(g, P.goldDk, 60, 74, 104, 3); fr(g, P.gold, 62, 75, 100, 1);
    fr(g, P.goldDk, 56, 114, 112, 2); fr(g, P.gold, 60, 114, 104, 1);

    // Arche royale centrale
    sprClean(g, "g6.cs_arch_wall", 84, 52, 56, 66);
    fr(g, "rgba(8,22,42,0.52)", 98, 66, 28, 42);
    fr(g, P.ic3, 100, 68, 24, 38);
    fr(g, P.goldDk, 96, 64, 32, 2); fr(g, P.goldHi, 98, 64, 28, 1);

    // 4 piliers cannelés + bannières royales + blasons sculptés
    sprClean(g, "g6.cs_pillar", 62, 48, 18, 68);
    sprClean(g, "g6.cs_pillar", 80, 54, 16, 62);
    sprClean(g, "g6.cs_pillar", 128, 54, 16, 62);
    sprClean(g, "g6.cs_pillar", 144, 48, 18, 68);
    sprClean(g, "g6.rc_ban_b0", 68, 82, 16, 24);
    sprClean(g, "g6.rc_ban_b2", 140, 82, 16, 24);
    sprClean(g, "g6.rc_crest_0", 102, 44, 20, 18);
    sprClean(g, "g6.rc_crest_2", 78, 92, 16, 16);
    sprClean(g, "g6.rc_crest_2", 130, 92, 16, 16);

    // Triple couronne dorée souveraine au-dessus de l'alcôve
    fr(g, P.goldDk, 92, 42, 40, 4);
    fr(g, P.gold, 93, 42, 38, 2);
    tri(g, P.gold, 94, 42, 98, 30, 104, 42);
    tri(g, P.goldHi, 104, 42, 112, 22, 120, 42);
    tri(g, P.gold, 120, 42, 126, 30, 130, 42);
    fr(g, P.auC, 110, 32, 4, 5); fr(g, P.icHi, 111, 33, 2, 3);

    // 2 grandes tours de citadelle latérales givrées
    stampFrostedTower(g, 10, 22, 54, 94, true);
    stampFrostedTower(g, 160, 22, 54, 94, true);

    // 2 grilles de déversoirs glaciaires sur les flancs (x=40 et x=172 -> cascades x=13 et x=17)
    [34, 174].forEach(dx => {
      fr(g, P.st0, dx, 106, 16, 14);
      fr(g, P.ic3, dx + 2, 108, 12, 10);
      fr(g, P.auC, dx + 3, 110, 10, 8);
      fr(g, P.icHi, dx + 5, 111, 6, 4);
      fr(g, P.goldDk, dx - 1, 105, 18, 2);
      for (let bx = dx + 4; bx < dx + 13; bx += 4) fr(g, P.st1, bx, 108, 1, 10);
    });

    // Base rocheuse taillée + frange dense de stalactites
    fr(g, P.st0, 12, 116, 200, 4);
    fr(g, P.goldDk, 18, 115, 188, 1);
    drawIcicles(g, 14, 210, 118, 7, 8, 11);
    return (_crownCanvas = cvs);
  }
  const getCrownCanvas = () => _crownCanvas || buildCrownCanvas();

  function drawCrownWallTile(ctx, sx, sy, r, c, t, cr) {
    const lx = c - cr.x0, ly = r - cr.y0, cvs = getCrownCanvas();
    const f8 = Math.floor((t || 0) * 5.2) & 7;
    const bf = Math.floor((t || 0) * 7.8 + lx) & 7;
    drawAbyssBg(ctx, sx, sy, r, c, t);
    if (cvs) {
      const prev = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cvs, lx * 32, ly * 32, 32, 32, sx, sy, T, T);
      ctx.imageSmoothingEnabled = prev;
    } else {
      fr(ctx, ly <= 1 ? P.ic2 : P.ic1, sx, sy, T, T);
    }
    const p = osc(t, 2.2, lx * 0.4 + ly * 0.25);
    // Cœur de Givre géant pulsant au centre (lx=3, ly=2)
    if (lx === 3 && ly === 2) {
      drawGlow(ctx, sx + 16, sy + 14, 42 + p * 10, "34,211,238", 0.34 + 0.14 * p);
      drawGlow(ctx, sx + 16, sy + 12, 28 + p * 6, "52,211,153", 0.24 + 0.1 * p);
      sprClean(ctx, "g6.fcry_" + f8, sx + 2, sy - 10, 28, 44);
      star4(ctx, sx + 16, sy + 4, 4 + p * 2.2, "rgba(254,240,138,0.88)");
    } else if ((lx === 1 || lx === 5) && ly === 2) {
      // 2 braseros ardents sur les balcons
      sprClean(ctx, "g6.rc_braz_s" + bf, sx + 8, sy + 2, 16, 24);
      drawGlow(ctx, sx + 16, sy + 10, 22 + p * 5, "255,180,74", 0.28 + 0.1 * p);
    } else if ((lx === 1 || lx === 5) && ly === 0) {
      // 2 cristaux-balises au sommet des tours latérales
      const bob = Math.sin((t || 0) * 2.4 + lx) * 2;
      sprClean(ctx, "g6.fcry_" + ((f8 + lx) & 7), sx + 8, sy + 4 + bob, 16, 24);
      drawGlow(ctx, sx + 16, sy + 14 + bob, 20 + p * 4, "34,211,238", 0.26 + 0.1 * p);
    } else if (lx === 3 && ly === 0) {
      // Rayonnement boréal au sommet central
      drawGlow(ctx, sx + 16, sy + 10, 40 + p * 8, "167,139,250", 0.26 + 0.1 * p);
      drawGlow(ctx, sx + 16, sy + 8, 28 + p * 6, "52,211,153", 0.24 + 0.08 * p);
      star4(ctx, sx + 16, sy + 6, 4.5 + p * 2, "#e0f9ff");
    }
    return true;
  }

  /* 2. CACHE HORS-ÉCRAN : 4 TOURS-RELAIS POLAIRES D'ANGLE (128×128 = 4×4 tuiles) */
  let _bossTowerCanvas = null;
  function buildBossTowerCanvas() {
    if (typeof document === "undefined" || !(ready && ready("g6.cs_tower_full") && ready("g6.spire_e"))) return null;
    const cvs = document.createElement("canvas");
    cvs.width = 128; cvs.height = 128;
    const g = cvs.getContext("2d");
    if (!g) return null;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 128, 128);
    // Flèches de glace flanquant la tour
    sprClean(g, "g6.spire_e", 0, 52, 34, 62);
    sprClean(g, "g6.spire_f", 94, 52, 34, 62);
    // Grande tour ronde ardoise givrée
    stampFrostedTower(g, 14, 6, 100, 114, true);
    // Corniche dorée & neige + stalactites sous la base suspendue
    fr(g, P.st0, 14, 116, 100, 4);
    fr(g, P.goldDk, 18, 115, 92, 2); fr(g, P.gold, 22, 115, 84, 1);
    fr(g, P.sn0, 14, 114, 16, 3); fr(g, P.sn0, 98, 114, 16, 3);
    drawIcicles(g, 16, 112, 118, 8, 9, 23);
    return (_bossTowerCanvas = cvs);
  }
  const getBossTowerCanvas = () => _bossTowerCanvas || buildBossTowerCanvas();

  function drawBossTowerTile(ctx, sx, sy, r, c, t, tw, s) {
    const lx = c - tw.x0, ly = r - tw.y0, cvs = getBossTowerCanvas();
    const alive = isBossAlive(s);
    const f8 = Math.floor((t || 0) * 5.2 + tw.x0) & 7;
    const bf = Math.floor((t || 0) * 7.6 + lx + tw.y0) & 7;
    const p = osc(t, 2.3, tw.x0 * 0.25 + tw.y0 * 0.15);
    drawAbyssBg(ctx, sx, sy, r, c, t);
    if (cvs) {
      const prev = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cvs, lx * 32, ly * 32, 32, 32, sx, sy, T, T);
      ctx.imageSmoothingEnabled = prev;
    } else {
      fr(ctx, P.st1, sx, sy, T, T);
    }
    // Cristal-relais lévitant au sommet de la tour (lx=1..2, ly=0)
    if (ly === 0 && lx === 1) {
      const bob = Math.sin((t || 0) * 2.6 + tw.x0 * 0.5) * 2.2;
      drawGlow(ctx, sx + 32, sy + 12 + bob, alive ? 36 + p * 8 : 18, alive ? "52,211,153" : "148,184,214", alive ? 0.34 + 0.12 * p : 0.14);
      sprClean(ctx, "g6.fcry_" + f8, sx + 20, sy - 6 + bob, 24, 34);
      if (alive) star4(ctx, sx + 32, sy + 2 + bob, 3.8 + p * 1.6, "#fef08a");
    }
    // 2 braseros sur les corniches inférieures
    if (ly === 3 && (lx === 0 || lx === 3)) {
      sprClean(ctx, "g6.rc_braz_s" + bf, sx + (lx === 0 ? 12 : 4), sy - 2, 16, 22);
      drawGlow(ctx, sx + (lx === 0 ? 20 : 12), sy + 4, 20 + p * 4, "255,180,74", 0.25 + 0.08 * p);
    }
    return true;
  }

  /* 3. ABÎME BORÉAL CONTINU (MONTAGNES ALPINES, ÉTOILES, ÎLOTS & CASCADES) */
  function drawAbyssBg(ctx, sx, sy, r, c, t) {
    const gr = ctx.createLinearGradient(sx, sy, sx, sy + T);
    const k = Math.min(1, r / 31);
    const top = k < 0.35 ? P.sky0 : k < 0.72 ? P.sky1 : P.sky2;
    const bot = k < 0.32 ? P.sky1 : k < 0.70 ? P.sky2 : P.sky3;
    gr.addColorStop(0, top); gr.addColorStop(1, bot);
    ctx.fillStyle = gr; ctx.fillRect(sx, sy, T, T);

    const h = tileHash(r, c, 313);
    // Reflets ondulants d'aurores boréales
    const au = Math.sin(c * 0.34 + r * 0.14 + (t || 0) * 0.58) * 0.5 + 0.5;
    if (au > 0.34 && r < 27) {
      const rgb = (c + Math.floor(r * 0.5)) % 3 === 0 ? "52,211,153" : (c % 3 === 1 ? "34,211,238" : "167,139,250");
      fr(ctx, `rgba(${rgb},${((au - 0.34) * (r < 12 ? 0.26 : 0.12)).toFixed(3)})`, sx, sy, T, T);
    }
    // Étoiles scintillantes + étoiles polaires 4 branches
    if ((h % 3) === 0) {
      const tw = osc(t, 1.3 + (h % 5) * 0.32, h & 63);
      const ex = sx + 3 + (h % 24), ey = sy + 3 + ((h >>> 5) % 24);
      if ((h % 21) === 0 && tw > 0.55) star4(ctx, ex, ey, 2.4 + tw, `rgba(232,250,255,${(0.45 + 0.45 * tw).toFixed(2)})`);
      else fr(ctx, `rgba(232,248,255,${(0.28 + 0.62 * tw).toFixed(2)})`, ex, ey, tw > 0.8 ? 2 : 1, tw > 0.8 ? 2 : 1);
    }
    // 2 chaînes alpines continues multi-tuiles calculées en coordonnées monde
    if (r >= 4 && r <= 23) {
      const tileTop = r * T, tileBot = tileTop + T;
      const drawRidge = (baseY, a1, f1, a2, f2, col, snowCol) => {
        if (tileBot < baseY - a1 - a2 - 8) return;
        ctx.beginPath();
        ctx.moveTo(sx, sy + T);
        const pts = [];
        for (let px = 0; px <= T; px += 8) {
          const wx = c * T + px;
          const ry = baseY - (Math.abs(Math.sin(wx * f1)) * a1 + Math.abs(Math.sin(wx * f2 + 1.3)) * a2);
          pts.push([sx + px, sy + Math.max(0, Math.min(T, ry - tileTop))]);
        }
        for (let i = 0; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.lineTo(sx + T, sy + T);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
        // Liseré neigeux lunaire uniquement sur les crêtes traversant cette tuile
        ctx.strokeStyle = snowCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        let started = false;
        for (let px = 0; px <= T; px += 8) {
          const wx = c * T + px;
          const ry = baseY - (Math.abs(Math.sin(wx * f1)) * a1 + Math.abs(Math.sin(wx * f2 + 1.3)) * a2);
          if (ry >= tileTop - 2 && ry <= tileBot + 2) {
            if (!started) { ctx.moveTo(sx + px, sy + (ry - tileTop)); started = true; }
            else ctx.lineTo(sx + px, sy + (ry - tileTop));
          } else started = false;
        }
        if (started) ctx.stroke();
      };
      drawRidge(360, 128, 0.0052, 52, 0.0135, P.mtn0, "rgba(156,216,245,0.22)");
      drawRidge(520, 118, 0.0068, 46, 0.0165, P.mtn1, "rgba(196,236,255,0.26)");
    }
    // Brumes polaires dérivantes
    const drift = ((t || 0) * 6 + c * 11 + r * 5) % 64;
    if ((r & 3) === 2 && drift > 10 && drift < 46) {
      el(ctx, "rgba(196,236,255,0.07)", sx + 16 + (drift - 28) * 0.45, sy + 18, 20, 6);
    }
  }

  function drawAbyssIslet(ctx, sx, sy, t, it) {
    const bob = Math.sin((t || 0) * 1.45 + it.x * 0.9 + it.y * 0.6) * 3.0;
    const by = sy + Math.round(bob);
    const f8 = Math.floor((t || 0) * 4.5 + it.x + it.y) & 7;
    const p = osc(t, 2.0, it.x * 0.6 + it.y * 0.3);
    drawGlow(ctx, sx + 16, by + 18, 24 + p * 5, "34,211,238", 0.14 + 0.06 * p);
    // Roche suspendue + stalactites
    sprClean(ctx, BOULDERS[(it.x + it.y) % 6], sx + 2, by + 8, 28, 24);
    drawIcicles(ctx, sx + 6, sx + 26, by + 27, 6, 7, it.x + it.y);
    if (it.kind === "spire") {
      sprClean(ctx, SPIRES[(it.x * 3 + it.y) % 6], sx, by - 14, 32, 30);
      sprClean(ctx, "g6.fcry_" + f8, sx + 9, by - 8, 14, 22);
    } else {
      sprClean(ctx, CRY_T[(it.x + it.y) & 3], sx + 8, by - 6, 16, 22);
    }
    fr(ctx, P.sn0, sx + 7, by + 10, 18, 2);
  }

  function drawIceCascade(ctx, sx, sy, t, info) {
    const { ca, seg, len } = info;
    const flow = ((t || 0) * 28 + ca.x * 7) % 16;
    const p = osc(t, 3.0, ca.x * 0.8 + seg);
    // Flux turquoise-blanc vertical animé
    fr(ctx, "rgba(34,160,218,0.44)", sx + 8, sy, 16, T);
    fr(ctx, "rgba(154,226,252,0.58)", sx + 10, sy, 12, T);
    fr(ctx, "rgba(232,250,255,0.72)", sx + 13, sy, 6, T);
    for (let y = -16 + flow; y < T; y += 16) {
      fr(ctx, "rgba(255,255,255,0.88)", sx + 11, sy + Math.max(0, y), 3, 6);
      fr(ctx, "rgba(224,248,255,0.78)", sx + 17, sy + Math.max(0, (y + 8) % T), 2, 5);
    }
    if (seg === 0) {
      fr(ctx, P.sn0, sx + 6, sy, 20, 3);
      el(ctx, `rgba(232,250,255,${(0.75 + 0.2 * p).toFixed(2)})`, sx + 16, sy + 2, 11, 3.5);
    }
    if (seg === len - 1) {
      el(ctx, `rgba(186,238,255,${(0.28 + 0.14 * p).toFixed(2)})`, sx + 16, sy + T - 4, 15 + p * 3, 7);
      el(ctx, `rgba(240,252,255,${(0.42 + 0.16 * p).toFixed(2)})`, sx + 16, sy + T - 6, 9 + p * 2, 4);
      drawGlow(ctx, sx + 16, sy + T - 4, 24 + p * 4, "165,243,252", 0.22 + 0.08 * p);
    }
  }

  function drawAbyssTile(ctx, sx, sy, r, c, t, s) {
    drawAbyssBg(ctx, sx, sy, r, c, t);
    const nW = isWalk(s, r - 1, c), sW = isWalk(s, r + 1, c), wW = isWalk(s, r, c - 1), eW = isWalk(s, r, c + 1);
    if (nW) {
      // Falaise suspendue 3D profonde (26px) : neige -> ardoise -> or -> glace -> stalactites -> ombre
      fr(ctx, P.st0, sx, sy, T, 21);
      fr(ctx, P.st2, sx, sy + 2, T, 7);
      fr(ctx, P.st1, sx, sy + 9, T, 5);
      for (let x = 0; x < T; x += 8) fr(ctx, P.st0, sx + x, sy + 2, 1, 12);
      fr(ctx, P.sn0, sx, sy, T, 2);
      fr(ctx, P.goldDk, sx, sy + 13, T, 2); fr(ctx, P.gold, sx, sy + 13, T, 1);
      fr(ctx, P.ic2, sx, sy + 15, T, 6);
      fr(ctx, P.ic1, sx, sy + 15, T, 3);
      fr(ctx, P.icHi, sx, sy + 15, T, 1);
      drawIcicles(ctx, sx + 2, sx + T - 2, sy + 20, 6, 7, r * 31 + c);
      fr(ctx, "rgba(3,10,24,0.50)", sx, sy + 21, T, 5);
    } else if (isWalk(s, r - 2, c)) {
      fr(ctx, "rgba(186,238,255,0.08)", sx, sy, T, 10);
      fr(ctx, "rgba(4,12,26,0.22)", sx, sy, T, 5);
    }
    if (sW) {
      fr(ctx, "rgba(4,12,26,0.34)", sx, sy + T - 6, T, 2);
      fr(ctx, P.auC, sx, sy + T - 4, T, 1);
      fr(ctx, P.sn1, sx, sy + T - 3, T, 3);
    }
    if (wW) {
      fr(ctx, P.st0, sx, sy, 4, T); fr(ctx, P.gold, sx + 4, sy, 1, T);
      fr(ctx, P.ic1, sx + 5, sy, 4, T); fr(ctx, "rgba(4,12,26,0.32)", sx + 9, sy, 3, T);
    }
    if (eW) {
      fr(ctx, "rgba(4,12,26,0.32)", sx + T - 12, sy, 3, T); fr(ctx, P.ic1, sx + T - 9, sy, 4, T);
      fr(ctx, P.gold, sx + T - 5, sy, 1, T); fr(ctx, P.st0, sx + T - 4, sy, 4, T);
    }
    const idx = getPicIdx(s.landmarks);
    if (idx) {
      const ca = idx.cascades[c + "," + r];
      if (ca) drawIceCascade(ctx, sx, sy, t, ca);
      const isl = idx.islets[c + "," + r];
      if (isl) drawAbyssIslet(ctx, sx, sy, t, isl);
    }
  }

  /* 4. CHAUSSÉE SACRÉE (T_BRIDGE, c=14..16, r=23..28) */
  function drawCarpetCenter(ctx, sx, sy, r) {
    fr(ctx, P.goldDk, sx + 3, sy, T - 6, T);
    fr(ctx, P.gold, sx + 4, sy, T - 8, T);
    if (!spr(ctx, "g6.int_rug_c", sx + 6, sy, T - 12, T)) {
      fr(ctx, P.ry0, sx + 6, sy, T - 12, T);
      fr(ctx, P.ry1, sx + 8, sy, T - 16, T);
    } else fr(ctx, "rgba(22,58,112,0.34)", sx + 6, sy, T - 12, T);
    if ((r & 1) === 0) {
      tri(ctx, P.goldHi, sx + 16, sy + 9, sx + 21, sy + 16, sx + 16, sy + 23);
      tri(ctx, P.gold, sx + 16, sy + 9, sx + 11, sy + 16, sx + 16, sy + 23);
      fr(ctx, P.icHi, sx + 15, sy + 15, 2, 2);
    } else {
      fr(ctx, "rgba(254,240,138,0.34)", sx + 14, sy + 14, 4, 4);
    }
  }
  const drawFinial = (ctx, x, y) => { fr(ctx, P.st0, x, y, 8, 8); fr(ctx, P.gold, x + 1, y + 1, 6, 6); fr(ctx, P.icHi, x + 2, y + 2, 4, 4); };

  function drawCausewayBridgeTile(ctx, sx, sy, r, c, t, s) {
    drawAbyssBg(ctx, sx, sy, r, c, t);
    if (!spr(ctx, RC_FS[tileHash(r, c, 709) % 5], sx, sy, T, T)) fr(ctx, P.st3, sx, sy, T, T);
    fr(ctx, "rgba(198,234,255,0.22)", sx, sy, T, T);
    if (c === 15) drawCarpetCenter(ctx, sx, sy, r);
    else if (c === 14) { fr(ctx, "rgba(234,179,8,0.30)", sx + T - 3, sy, 2, T); fr(ctx, "rgba(12,26,48,0.22)", sx + 6, sy, 3, T); }
    else if (c === 16) { fr(ctx, "rgba(234,179,8,0.30)", sx + 1, sy, 2, T); fr(ctx, "rgba(12,26,48,0.22)", sx + T - 9, sy, 3, T); }

    const wH = isAbyss(s, r, c - 1), eH = isAbyss(s, r, c + 1);
    const vEnd = r === 23 || r === 28;
    const p = osc(t, 5.4, r * 0.9 + c * 1.1);
    const bf = Math.floor((t || 0) * 7.5 + r + c) & 7;
    const drawSconce = (x, y) => {
      if (!sprClean(ctx, "g6.rc_braz_s" + bf, x - 8, y - 16, 16, 22)) {
        fr(ctx, P.iron, x - 3, y - 3, 7, 7); fr(ctx, P.gold, x - 2, y - 2, 5, 5);
        el(ctx, P.wm1, x + 0.5, y - 1, 2.8, 3.2 + p);
      }
      drawGlow(ctx, x, y - 6, 22 + p * 4, "255,180,76", 0.28 + 0.09 * p);
    };
    if (wH) {
      fr(ctx, P.st0, sx, sy, 7, T); fr(ctx, P.st2, sx + 1, sy, 5, T);
      fr(ctx, P.goldDk, sx + 6, sy, 1, T); fr(ctx, P.gold, sx + 5, sy, 1, T);
      fr(ctx, P.stHi, sx + 1, sy + 2, 2, 10); fr(ctx, P.stHi, sx + 1, sy + 20, 2, 10);
      fr(ctx, P.sn0, sx + 1, sy, 5, 2);
      if (vEnd) drawFinial(ctx, sx, r === 23 ? sy : sy + T - 8);
      if (r === 24 || r === 26 || r === 28) drawSconce(sx + 4, sy + 16);
    }
    if (eH) {
      fr(ctx, P.st0, sx + T - 7, sy, 7, T); fr(ctx, P.st2, sx + T - 6, sy, 5, T);
      fr(ctx, P.goldDk, sx + T - 7, sy, 1, T); fr(ctx, P.gold, sx + T - 6, sy, 1, T);
      fr(ctx, P.stHi, sx + T - 3, sy + 2, 2, 10); fr(ctx, P.stHi, sx + T - 3, sy + 20, 2, 10);
      fr(ctx, P.sn0, sx + T - 6, sy, 5, 2);
      if (vEnd) drawFinial(ctx, sx + T - 8, r === 23 ? sy : sy + T - 8);
      if (r === 24 || r === 26 || r === 28) drawSconce(sx + T - 4, sy + 16);
    }
  }

  /* 5. GRAND SCEAU POLAIRE CLIPPÉ PAR TUILES (TOUJOURS VISIBLE SOUS BOSS/JOUEUR) */
  function drawArenaSealInTile(ctx, sx, sy, r, c, t, ba, alive) {
    const rPx = 4.25 * T;
    if (Math.hypot(c - ba.x, r - ba.y) * T > rPx + T * 1.15) return;
    const cx = sx + (ba.x - c) * T + 16, cy = sy + (ba.y - r) * T + 16;
    const p = osc(t, alive ? 2.2 : 1.0, 0.35), rot = (t || 0) * (alive ? 0.24 : 0.05);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();

    // Disque givré miroir + triple cerclage ardoise/or/cyan
    el(ctx, alive ? "rgba(10,48,84,0.34)" : "rgba(24,42,64,0.28)", cx, cy, rPx, rPx);
    ctx.strokeStyle = P.st0; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, rPx - 3, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.goldDk; ctx.lineWidth = 4.2; ctx.beginPath(); ctx.arc(cx, cy, rPx - 8.5, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? P.goldHi : "#94a3b8"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(cx, cy, rPx - 8.5, 0, 6.2832); ctx.stroke();
    // Anneau boréal animé
    ctx.strokeStyle = alive ? `rgba(34,211,238,${(0.54 + 0.26 * p).toFixed(2)})` : "rgba(148,184,214,0.30)";
    ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.81, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? `rgba(224,248,255,${(0.68 + 0.24 * p).toFixed(2)})` : "rgba(186,214,236,0.32)";
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.81, 0, 6.2832); ctx.stroke();

    // 4 blasons cardinaux + 4 rosaces cristallines diagonales
    const card = [[0, -1, CRESTS[0]], [1, 0, CRESTS[1]], [0, 1, CRESTS[2]], [-1, 0, CRESTS[3]]];
    for (let i = 0; i < 4; i++) {
      sprClean(ctx, card[i][2], cx + card[i][0] * rPx * 0.81 - 11, cy + card[i][1] * rPx * 0.81 - 11, 22, 22);
    }
    const diag = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (let i = 0; i < 4; i++) {
      const dx = cx + diag[i][0] * rPx * 0.72 * 0.707, dy = cy + diag[i][1] * rPx * 0.72 * 0.707;
      el(ctx, P.st0, dx, dy, 8, 8);
      el(ctx, alive ? "rgba(34,211,238,0.65)" : "rgba(148,184,214,0.4)", dx, dy, 6, 6);
      star4(ctx, dx, dy, 6.5, alive ? P.goldHi : "#cbd5e1");
    }

    // Bague externe contra-rotative (horaire) + 12 runes
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.strokeStyle = alive ? `rgba(103,232,249,${(0.65 + 0.25 * p).toFixed(2)})` : "rgba(148,184,214,0.36)";
    ctx.lineWidth = 2.0; ctx.setLineDash([10, 6]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.62, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832;
      ctx.save(); ctx.translate(Math.cos(a) * rPx * 0.62, Math.sin(a) * rPx * 0.62); ctx.rotate(a + Math.PI / 2);
      ctx.strokeStyle = alive ? (i & 1 ? "#cffafe" : P.goldHi) : "#94a3b8"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -4.5); ctx.lineTo(0, 4.5); ctx.moveTo(-2.5, -1); ctx.lineTo(2.5, 1); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Étoile polaire interne à 8 branches (anti-horaire)
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-rot * 1.25);
    ctx.strokeStyle = alive ? `rgba(253,224,71,${(0.68 + 0.24 * p).toFixed(2)})` : "rgba(148,163,184,0.34)";
    ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, rPx * 0.43, 0, 6.2832); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, len = (i & 1) ? rPx * 0.38 : rPx * 0.56;
      ctx.strokeStyle = alive ? ((i & 1) ? "rgba(125,211,252,0.72)" : "rgba(254,240,138,0.82)") : "rgba(148,163,184,0.28)";
      ctx.lineWidth = (i & 1) ? 1.4 : 2.1;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
    }
    ctx.restore();

    // Plinthe hexagonale centrale en cristal de givre cerclé d'or
    ctx.fillStyle = alive ? "rgba(14,116,144,0.52)" : "rgba(51,65,85,0.38)";
    ctx.strokeStyle = alive ? P.goldHi : "#94a3b8"; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + Math.PI / 6;
      ctx[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * 38, cy + Math.sin(a) * 34);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    drawGlow(ctx, cx, cy, rPx * 0.65, alive ? "52,211,153" : "148,184,214", alive ? 0.14 + 0.06 * p : 0.06);
    ctx.restore();
  }

  /* 6. SOL DE L'ARÈNE, 8 CONDUITS LEY-LINES & ANNEAU BOUSSOLE */
  function drawArenaGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s) {
    if (!s || tile === T_WALL) return false;
    const t = (rc && rc.t) || 0;
    if (tile === T_HAZARD) { drawAbyssTile(ctx, sx, sy, r, c, t, s); return true; }
    if (tile === T_BRIDGE) { drawCausewayBridgeTile(ctx, sx, sy, r, c, t, s); return true; }

    const lm = s.landmarks || {}, ba = lm.bossAltar || { x: 15, y: 13 };
    const alive = isBossAlive(s);
    const dx = c - ba.x, dy = r - ba.y, d = Math.hypot(dx, dy);
    const chk = ((r + c) & 1) === 0;
    const h = tileHash(r, c, 811);
    const p = osc(t, 2.4, d * 0.5);

    if (!spr(ctx, chk ? RC_FS[h % 5] : CS_CF[h % 7], sx, sy, T, T)) {
      fr(ctx, chk ? "#9cb6cf" : "#b8d0e6", sx, sy, T, T);
    }
    fr(ctx, chk ? "rgba(182,224,252,0.18)" : "rgba(216,242,255,0.16)", sx, sy, T, T);
    // Nuance radiale froide vers le bord pour dramatiser le centre
    if (d > 5.8) fr(ctx, "rgba(14,34,62,0.12)", sx, sy, T, T);
    if ((tileHash(r, c, 919) % 7) === 0) fr(ctx, "rgba(255,255,255,0.26)", sx + 4, sy + 3, 10, 2);

    // Anneau boussole périphérique doré-cyan (r ≈ 7.2..7.8)
    if (d >= 7.1 && d <= 7.9 && r >= 6 && r <= 21) {
      fr(ctx, "rgba(234,179,8,0.22)", sx, sy, T, T);
      fr(ctx, `rgba(34,211,238,${(alive ? 0.24 + 0.12 * p : 0.10).toFixed(2)})`, sx + 6, sy + 6, T - 12, T - 12);
    }

    // 8 conduits ley-lines (4 cardinaux + 4 diagonaux) convergeant vers le dais
    const isCard = (c === ba.x && Math.abs(dy) >= 2 && Math.abs(dy) <= 8) || (r === ba.y && Math.abs(dx) >= 2 && Math.abs(dx) <= 9);
    const isDiag = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 0 && Math.abs(dx) >= 3 && Math.abs(dx) <= 6;
    if (isCard && tile !== T_FLOOR) {
      const horiz = r === ba.y;
      fr(ctx, `rgba(34,211,238,${(alive ? 0.26 + 0.12 * p : 0.12).toFixed(2)})`, horiz ? sx : sx + 12, horiz ? sy + 12 : sy, horiz ? T : 8, horiz ? 8 : T);
      fr(ctx, `rgba(254,240,138,${(alive ? 0.42 + 0.18 * p : 0.18).toFixed(2)})`, horiz ? sx : sx + 15, horiz ? sy + 15 : sy, horiz ? T : 2, horiz ? 2 : T);
    } else if (isDiag && tile === T_FLOOR) {
      const sgn = dx * dy > 0 ? 1 : -1;
      ctx.save();
      ctx.strokeStyle = alive ? `rgba(34,211,238,${(0.28 + 0.16 * p).toFixed(2)})` : "rgba(148,184,214,0.16)";
      ctx.lineWidth = 4; ctx.beginPath();
      ctx.moveTo(sx + (sgn > 0 ? 0 : T), sy); ctx.lineTo(sx + (sgn > 0 ? T : 0), sy + T); ctx.stroke();
      ctx.strokeStyle = alive ? `rgba(254,240,138,${(0.40 + 0.18 * p).toFixed(2)})` : "rgba(148,184,214,0.18)";
      ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
    }

    const inParvis = lm.parvis ? inBox(lm.parvis, c, r) : (c >= 13 && c <= 17 && r >= 29 && r <= 30);
    const inAvenue = c >= 14 && c <= 16 && r >= 17 && r <= 22;
    if (tile !== T_FLOOR) {
      if (inParvis || inAvenue) {
        fr(ctx, "rgba(224,246,255,0.20)", sx, sy, T, T);
        if (c === 15) drawCarpetCenter(ctx, sx, sy, r);
        else if (c === 14) { fr(ctx, P.st1, sx, sy, 2, T); fr(ctx, P.gold, sx + 2, sy, 2, T); }
        else if (c === 16) { fr(ctx, P.gold, sx + T - 4, sy, 2, T); fr(ctx, P.st1, sx + T - 2, sy, 2, T); }
        else if (inParvis) {
          if (c === 13) fr(ctx, P.goldDk, sx, sy, 3, T);
          if (c === 17) fr(ctx, P.goldDk, sx + T - 3, sy, 3, T);
        }
      } else if (d > 4.4) {
        fr(ctx, "rgba(218,242,255,0.22)", sx, sy, T, T);
        fr(ctx, "rgba(234,179,8,0.22)", sx + 1, sy + 1, T - 2, 1);
        fr(ctx, "rgba(234,179,8,0.22)", sx + 1, sy + T - 2, T - 2, 1);
      }
    }

    // Grand Sceau Polaire clippé par tuile (toujours visible même si le centre sort de l'écran)
    if (d <= 5.3) drawArenaSealInTile(ctx, sx, sy, r, c, t, ba, alive);

    // Bordure sculptée pierre-or-neige-cyan longeant l'abîme
    const nH = isAbyss(s, r - 1, c), sH = isAbyss(s, r + 1, c), wH = isAbyss(s, r, c - 1), eH = isAbyss(s, r, c + 1);
    if (nH) { fr(ctx, P.st0, sx, sy, T, 2); fr(ctx, P.gold, sx, sy + 2, T, 1); fr(ctx, P.auC, sx, sy + 3, T, 1); fr(ctx, P.sn0, sx, sy + 4, T, 2); }
    if (sH) { fr(ctx, P.sn0, sx, sy + T - 6, T, 2); fr(ctx, P.auC, sx, sy + T - 4, T, 1); fr(ctx, P.gold, sx, sy + T - 3, T, 1); fr(ctx, P.st0, sx, sy + T - 2, T, 2); }
    if (wH) { fr(ctx, P.st0, sx, sy, 2, T); fr(ctx, P.gold, sx + 2, sy, 1, T); fr(ctx, P.auC, sx + 3, sy, 1, T); fr(ctx, P.sn0, sx + 4, sy, 2, T); }
    if (eH) { fr(ctx, P.sn0, sx + T - 6, sy, 2, T); fr(ctx, P.auC, sx + T - 4, sy, 1, T); fr(ctx, P.gold, sx + T - 3, sy, 1, T); fr(ctx, P.st0, sx + T - 2, sy, 2, T); }
    void nb; return true;
  }

  /* 7. GRAND PORTAIL SUD (r=31, c=12..18) & ÉPERONS CRISTALLINS LATÉRAUX */
  function drawSouthPortalWall(ctx, sx, sy, r, c, t) {
    const off = c - 15, p = osc(t, 2.3, off * 0.45), bf = Math.floor((t || 0) * 7) & 7;
    if (off === -3 || off === 3) {
      if (!spr(ctx, "g6.cs_wall_f0", sx, sy, T, T)) fr(ctx, P.st1, sx, sy, T, T);
      sprClean(ctx, "g6.cs_pillar", sx + 6, sy - 8, 20, 40);
      star4(ctx, sx + 16, sy + 7, 4 + p * 1.4, `rgba(125,211,252,${(0.76 + 0.22 * p).toFixed(2)})`);
      fr(ctx, P.sn0, sx, sy, T, 2);
      fr(ctx, P.st0, sx, sy + T - 3, T, 3); fr(ctx, P.goldDk, sx, sy + T - 4, T, 1);
      return true;
    }
    if (off === -2 || off === 2) {
      if (!spr(ctx, "g6.cs_wall_f1", sx, sy, T, T)) fr(ctx, P.st2, sx, sy, T, T);
      fr(ctx, P.goldDk, sx + 1, sy, T - 2, 3); fr(ctx, P.sn0, sx, sy, T, 2);
      sprClean(ctx, "g6.rc_ban_b2", sx + (off < 0 ? 1 : 18), sy + 4, 13, 20);
      sprClean(ctx, "g6.rc_braz_s" + bf, sx + (off < 0 ? 15 : 2), sy + 4, 15, 24);
      drawGlow(ctx, sx + (off < 0 ? 22 : 9), sy + 12, 24 + p * 4, "255,184,78", 0.26 + 0.08 * p);
      fr(ctx, P.st0, sx, sy + T - 3, T, 3); fr(ctx, P.goldDk, sx, sy + T - 4, T, 1);
      return true;
    }
    const ag = ctx.createLinearGradient(sx, sy, sx, sy + T);
    ag.addColorStop(0, "rgba(8,22,44,0.94)");
    ag.addColorStop(0.4, `rgba(52,211,153,${(0.40 + 0.18 * p).toFixed(2)})`);
    ag.addColorStop(0.78, `rgba(129,140,248,${(0.36 + 0.16 * p).toFixed(2)})`);
    ag.addColorStop(1, "rgba(8,20,40,0.94)");
    fr(ctx, "#071426", sx, sy, T, T);
    ctx.fillStyle = ag; ctx.fillRect(sx, sy + (off === 0 ? 5 : 9), T, T - (off === 0 ? 5 : 9));
    if (off === 0) sprClean(ctx, "g6.rc_door_sa", sx - 8, sy + 6, T + 16, T - 6);
    const lh = off === 0 ? 6 : 10;
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, lh); ctx.clip();
    if (!spr(ctx, "g6.cs_ramp_t", sx, sy, T, T)) fr(ctx, P.st2, sx, sy, T, lh);
    ctx.restore();
    fr(ctx, P.gold, sx, sy + lh - 1, T, 2); fr(ctx, P.sn0, sx, sy, T, 2);
    if (off === -1) { sprClean(ctx, "g6.rc_pil_sl", sx - 2, sy, 14, T - 3); fr(ctx, P.gold, sx + 10, sy + lh, 2, T - lh - 3); }
    else if (off === 1) { sprClean(ctx, "g6.rc_pil_sr", sx + T - 12, sy, 14, T - 3); fr(ctx, P.gold, sx + T - 12, sy + lh, 2, T - lh - 3); }
    else {
      sprClean(ctx, "g6.rc_crest_0", sx + 8, sy - 1, 16, 15);
      star4(ctx, sx + 16, sy + 7, 5 + p * 1.5, P.goldHi);
      drawGlow(ctx, sx + 16, sy + 12, 32 + p * 6, "52,211,153", 0.30 + 0.1 * p);
    }
    fr(ctx, P.st0, sx, sy + T - 3, T, 3); fr(ctx, P.goldDk, sx, sy + T - 4, T, 1);
    void r; return true;
  }

  function isAbyssBorderWall(s, r, c) {
    if (!s || !s.grid) return false;
    if (r !== 0 && r !== 31 && c !== 0 && c !== 31) return false;
    if (r <= 3 && c >= 12 && c <= 18) return false;
    if (r === 31 && c >= 12 && c <= 18) return false;
    const ir = r === 0 ? 1 : r === 31 ? 30 : r, ic = c === 0 ? 1 : c === 31 ? 30 : c;
    return getCell(s, ir, ic) === T_HAZARD;
  }

  function drawIcePeakWall(ctx, sx, sy, r, c, t, s, idx) {
    const wn = isWall(s, r - 1, c), ws = isWall(s, r + 1, c);
    const lm = s.landmarks || {};
    const cb = findBox(lm.cliffHeights, r, c), hC = cb ? Math.max(2, Math.min(4, cb.h)) : 3;
    const sp = findBox(lm.lateralSpires, r, c);
    if (GH.drawGlacierCliffBase) GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: true, hC, th: "glacier_sanctuaire" });
    else fr(ctx, !ws ? P.ic2 : P.ic0, sx, sy, T, T);
    if (!wn && isWall(s, r, c - 1) && isWall(s, r, c + 1)) fr(ctx, "rgba(52,211,153,0.18)", sx + 2, sy + 8, T - 4, 2);

    // Éperons cristallins latéraux toujours visibles (sans dépendre de drawWallCanopy)
    if (sp) {
      const f8 = Math.floor((t || 0) * 5 + r + c) & 7;
      const p = osc(t, 2.2, r * 0.4 + c * 0.3);
      if (r === sp.y0 || r === sp.y0 + 1) {
        sprClean(ctx, SPIRES[(r + c) % 6], sx - 2, sy - 14, 36, 38);
      } else if (c === (sp.id === "w" ? sp.x1 : sp.x0) && ((r - sp.y0) & 1) === 0) {
        sprClean(ctx, CRY_T[(r + c) & 3], sx + 4, sy - 8, 22, 34);
        drawGlow(ctx, sx + 16, sy + 8, 22 + p * 4, "34,211,238", 0.20 + 0.08 * p);
      } else if ((r + c) % 3 === 0) {
        sprClean(ctx, "g6.fcry_" + f8, sx + 6, sy - 6, 20, 30);
        drawGlow(ctx, sx + 16, sy + 10, 18 + p * 4, "52,211,153", 0.18 + 0.08 * p);
      }
      if (r === sp.y0 + 3 && c === Math.floor((sp.x0 + sp.x1) * 0.5)) {
        sprClean(ctx, CRY_W[0], sx - 2, sy + 2, 36, 28);
      }
    }

    const crys = idx && idx.crystals[c + "," + r];
    if (crys) for (let i = 0; i < crys.length; i++) drawCrystal(ctx, sx, sy, r, c, t, crys[i], "glacier_sanctuaire");
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s) return false;
    const lm = s.landmarks || {};
    if (r === 31 && c >= 12 && c <= 18) return drawSouthPortalWall(ctx, sx, sy, r, c, t);
    const cr = lm.peakCrown || { x0: 12, y0: 0, x1: 18, y1: 3 };
    if (inBox(cr, c, r)) return drawCrownWallTile(ctx, sx, sy, r, c, t, cr);
    const tw = findBox(lm.bossTowers, r, c);
    if (tw) return drawBossTowerTile(ctx, sx, sy, r, c, t, tw, s);
    if (isAbyssBorderWall(s, r, c)) { drawAbyssBg(ctx, sx, sy, r, c, t); return true; }
    void nW; void sW; void wW; void eW;
    return drawIcePeakWall(ctx, sx, sy, r, c, t, s, getPicIdx(lm));
  }

  function drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isAbyssBorderWall(s, r, c)) return false;
    const lm = s.landmarks || {}, cr = lm.peakCrown || { x0: 12, y0: 0, x1: 18, y1: 3 };
    if (inBox(cr, c, r) || findBox(lm.bossTowers, r, c)) return false;
    if (r >= 1 && r <= 28 && !isWall(s, r - 1, c) && (tileHash(r, c, 211) % 3) === 0) {
      sprClean(ctx, SPIRES[tileHash(r, c, 223) % 6], sx - 2, sy - 20, 36, 30);
    }
    void t; void nW; void sW; void wW; void eW; return false;
  }

  /* 8. RELIEF CENTRAL DE L'AUTEL DU BOSS & PASSAGE DU PORTAIL SUD */
  function drawBossAltarRelief(ctx, sx, sy, r, c, t, s, extra) {
    const ba = (s && s.landmarks && s.landmarks.bossAltar) || { x: 15, y: 13 };
    if (c !== ba.x || r !== ba.y) { fr(ctx, "rgba(186,238,255,0.12)", sx, sy, T, T); return true; }
    const alive = isBossAlive(s, extra);
    const cx = sx + 16, cy = sy + 16, p = osc(t, 2.6, 0.4);
    ctx.save();
    if (alive) {
      drawGlow(ctx, cx, cy - 2, 54 + p * 8, "34,211,238", 0.30 + 0.12 * p);
      drawGlow(ctx, cx, cy - 2, 34 + p * 6, "254,240,138", 0.24 + 0.10 * p);
      ctx.strokeStyle = `rgba(254,240,138,${(0.76 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(cx, cy + 2, 22, 14, 0, 0, 6.2832); ctx.stroke();
      ctx.strokeStyle = `rgba(125,211,252,${(0.65 + 0.25 * p).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(cx, cy + 2, 14, 9, 0, 0, 6.2832); ctx.stroke();
    } else {
      drawGlow(ctx, cx, cy, 32, "148,184,214", 0.18 + 0.06 * p);
      star4(ctx, cx, cy, 5 + p, "rgba(224,248,255,0.65)");
    }
    ctx.restore(); return true;
  }

  function drawSouthPortalPassage(ctx, sx, sy, r, c, t, s) {
    const cg = s && s.landmarks && s.landmarks.citadelGate;
    if (!cg || r !== cg.y || c < cg.x0 || c > cg.x1) return false;
    const off = c - cg.x0, p = osc(t, 2.6, off * 0.6);
    fr(ctx, "rgba(14,36,64,0.28)", sx, sy, T, T);
    ctx.strokeStyle = `rgba(165,243,252,${(0.32 + 0.16 * p).toFixed(2)})`; ctx.lineWidth = 1.5; ctx.strokeRect(sx + 2, sy + 3, T - 4, T - 6);
    fr(ctx, `rgba(52,211,153,${(0.12 + 0.08 * p).toFixed(2)})`, sx + 2, sy + 3, T - 4, T - 6);
    if (off === 1) { drawGlow(ctx, sx + 16, sy + 14, 30, "52,211,153", 0.24 + 0.10 * p); drawChevron(ctx, sx, sy, "S", t, "224,242,254", 0.1); }
    return true;
  }

  function drawReliefTile(ctx, sx, sy, r, c, tile, rc, s, extra) {
    const t = (rc && rc.t) || 0;
    if (tile === T_ALTAR) return drawBossAltarRelief(ctx, sx, sy, r, c, t, s, extra);
    if (tile === T_PASSAGE) return drawSouthPortalPassage(ctx, sx, sy, r, c, t, s);
    return false;
  }

  /* 9. PROPS DÉDIÉS DU PIC (100 % vraies tuiles transparentes vérifiées) */
  function drawPeakProp(ctx, sx, sy, r, c, t, it) {
    const k = it && it.kind, p = osc(t, 2.6, c * 0.7 + r * 0.5);
    const f8 = Math.floor((t || 0) * 5.2 + c + r) & 7;
    if (k === "runic_pillar") {
      const bob = Math.sin((t || 0) * 2.5 + c * 0.9) * 2.4;
      drawShadow(ctx, sx + 16, sy + 29, 13, 5, 0.38);
      if (!sprClean(ctx, "g6.pil_stone_t", sx + 3, sy - 22, 26, 52)) {
        fr(ctx, P.ic3, sx + 7, sy - 20, 18, 40); fr(ctx, P.ic1, sx + 9, sy - 20, 14, 38);
      }
      fr(ctx, "rgba(158,218,248,0.16)", sx + 3, sy - 22, 26, 50);
      fr(ctx, P.goldDk, sx + 4, sy + 22, 24, 3); fr(ctx, P.gold, sx + 5, sy + 22, 22, 1);
      fr(ctx, P.goldDk, sx + 4, sy - 16, 24, 3); fr(ctx, P.goldHi, sx + 5, sy - 16, 22, 1);
      star4(ctx, sx + 16, sy - 27 + bob, 6 + p * 1.5, P.icHi);
      drawGlow(ctx, sx + 16, sy - 27 + bob, 22, "52,211,153", 0.28 + 0.1 * p);
    } else if (k === "aurora_brazier") {
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.38);
      if (!sprClean(ctx, "g6.rc_crest_0", sx + 6, sy + 16, 20, 14)) { fr(ctx, P.st0, sx + 6, sy + 18, 20, 10); fr(ctx, P.gold, sx + 6, sy + 17, 20, 2); }
      const bf = Math.floor((t || 0) * 8 + c + r) & 7;
      if (!sprClean(ctx, "g6.rc_braz_s" + bf, sx + 4, sy - 10, 24, 34)) sprClean(ctx, "g6.brazier_" + bf, sx + 4, sy - 14, 24, 38);
      drawGlow(ctx, sx + 16, sy + 2, 32 + p * 5, "255,180,74", 0.28 + 0.1 * p);
      drawGlow(ctx, sx + 16, sy + 1, 22, "34,211,238", 0.15 + 0.06 * p);
    } else if (k === "guardian_statue") {
      const bob = Math.sin((t || 0) * 2.8 + c * 0.8 + r * 0.4) * 2.0;
      drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.38);
      if (!sprClean(ctx, "g6.rc_crest_4", sx + 5, sy + 14, 22, 16)) { fr(ctx, P.st0, sx + 7, sy + 20, 18, 9); fr(ctx, P.gold, sx + 8, sy + 19, 16, 2); }
      fr(ctx, P.gold, sx + 9, sy + 14, 14, 2);
      if (!sprClean(ctx, "g6.pil_orb_b", sx + 3, sy - 18, 26, 40)) { fr(ctx, P.st2, sx + 10, sy - 2, 12, 20); el(ctx, P.auC, sx + 16, sy - 8, 6, 6); }
      drawGlow(ctx, sx + 16, sy - 10, 26 + p * 5, "56,214,248", 0.28 + 0.12 * p);
      star4(ctx, sx + 16, sy - 22 + bob, 4.8 + p * 1.4, P.goldHi);
    } else if (k === "aurora_banner") {
      const sw = Math.sin((t || 0) * 3.0 + c * 0.8 + r * 0.5) * 2.6;
      drawShadow(ctx, sx + 16, sy + 28, 8, 3, 0.30);
      fr(ctx, P.iron, sx + 14, sy - 18, 4, 46); fr(ctx, P.gold, sx + 7, sy - 16, 18, 3);
      fr(ctx, P.goldHi, sx + 15, sy - 20, 2, 4);
      if (!sprClean(ctx, BAN_B[(c + r) % 5], Math.round(sx + 6 + sw * 0.45), sy - 13, 20, 26)) {
        fr(ctx, P.ry0, sx + 10, sy - 12, 12, 22);
      }
    } else if (k === "crystal_obelisk") {
      const isNorthMain = (c === 15 && r === 7);
      drawShadow(ctx, sx + 16, sy + 28, isNorthMain ? 13 : 10, 4.5, 0.36);
      fr(ctx, P.st0, sx + 7, sy + 20, 18, 8); fr(ctx, P.gold, sx + 8, sy + 19, 16, 2);
      if (!sprClean(ctx, SPIRES[(c + r) % 6], sx - 3, sy - 16, 38, 42)) tri(ctx, P.ic2, sx + 9, sy + 20, sx + 16, sy - 15, sx + 23, sy + 20);
      sprClean(ctx, "g6.fcry_" + f8, sx + 5, sy - 14, 22, 36);
      drawGlow(ctx, sx + 16, sy + 2, (isNorthMain ? 34 : 24) + p * 6, isNorthMain ? "254,240,138" : "52,211,153", (isNorthMain ? 0.28 : 0.24) + 0.1 * p);
      if (isNorthMain) star4(ctx, sx + 16, sy - 18, 5.5 + p * 2, P.goldHi);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s) {
    if (!s || tile === T_WALL || tile === T_HAZARD) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {};
    const idx = getPicIdx(lm), list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) drawPeakProp(ctx, sx, sy, r, c, t, list[i]);
    return false;
  }

  /* 10. ATMOSPHÈRE BORÉALE ÉPIQUE : RIDEAUX, 5 FAISCEAUX & 4 ÉCLATS EN ORBITE 3D */
  function drawEnergyBeam(ctx, x1, y1, x2, y2, rgb, t, phase, width) {
    const p = osc(t, 2.8, phase);
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = `rgba(${rgb},${(0.08 + 0.05 * p).toFixed(3)})`;
    ctx.lineWidth = width * 2.8;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb},${(0.22 + 0.12 * p).toFixed(3)})`;
    ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = `rgba(232,250,255,${(0.45 + 0.22 * p).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, width * 0.34);
    ctx.stroke();
    // Pulsation lumineuse glissant du relais vers l'autel
    const u = ((t || 0) * 0.42 + phase * 0.2) % 1;
    const px = x1 + (x2 - x1) * u, py = y1 + (y2 - y1) * u;
    drawGlow(ctx, px, py, 14 + p * 4, rgb, 0.48);
    star4(ctx, px, py, 3.2 + p * 1.2, "#fef9c3");
    ctx.restore();
  }

  function drawAtmosphere(rc) {
    const ctx = rc && rc.ctx, s = rc && rc.session;
    if (!ctx || !s) return;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const camX = rc.camX || 0, camY = rc.camY || 0, t = rc.t || 0, lm = s.landmarks || {};
    const alive = isBossAlive(s);
    const ba = lm.bossAltar || { x: 15, y: 13 };
    const ax = (ba.x + 0.5) * T - camX, ay = (ba.y + 0.5) * T - camY;
    ctx.save();

    // Rideaux verticaux soyeux d'aurores boréales
    const bands = [
      { rgb: "52,211,153", a: 0.13, y: 0.07, amp: 13, spd: 0.48, ph: 0.2 },
      { rgb: "34,211,238", a: 0.11, y: 0.14, amp: 15, spd: 0.36, ph: 1.9 },
      { rgb: "167,139,250", a: 0.09, y: 0.21, amp: 11, spd: 0.54, ph: 3.7 }
    ];
    for (let b = 0; b < bands.length; b++) {
      const bd = bands[b];
      for (let x = 0; x < w; x += 14) {
        const cy = h * bd.y + Math.sin(x * 0.012 + t * bd.spd + bd.ph) * bd.amp;
        const sh = 0.62 + 0.38 * Math.sin(x * 0.042 + t * 1.45 + bd.ph);
        const gr = ctx.createLinearGradient(0, cy - 22, 0, cy + 62);
        gr.addColorStop(0, `rgba(${bd.rgb},0)`);
        gr.addColorStop(0.38, `rgba(${bd.rgb},${(bd.a * sh).toFixed(3)})`);
        gr.addColorStop(1, `rgba(${bd.rgb},0)`);
        ctx.fillStyle = gr;
        ctx.fillRect(x, Math.max(0, Math.round(cy - 22)), 15, 84);
      }
    }

    // 5 Faisceaux d'énergie boréale (4 Tours-Relais + Pilier de Lumière de la Couronne Nord)
    if (alive) {
      const towers = lm.bossTowers || [];
      for (let i = 0; i < towers.length; i++) {
        const tw = towers[i];
        const tx = ((tw.x0 + tw.x1 + 1) * 0.5) * T - camX;
        const ty = (tw.y0 + 0.35) * T - camY;
        drawEnergyBeam(ctx, tx, ty, ax, ay - 6, i & 1 ? "34,211,238" : "52,211,153", t, i * 1.35, 3.0);
      }
      // Pilier de lumière principal du Cœur de la Cathédrale-Couronne Nord vers l'Autel
      const mx = 15.5 * T - camX, my = 2.2 * T - camY;
      drawEnergyBeam(ctx, mx, my, ax, ay - 8, "125,211,252", t, 0.4, 5.2);
    }

    // Rayonnement derrière la Cathédrale-Couronne Nord
    const cmx = 15.5 * T - camX, cmy = 1.6 * T - camY;
    if (cmx > -240 && cmx < w + 240 && cmy > -180 && cmy < h + 180) {
      const p = osc(t, 1.9, 0.3);
      drawGlow(ctx, cmx, cmy, 180 + p * 22, "52,211,153", 0.18 + 0.06 * p);
      drawGlow(ctx, cmx, cmy - 14, 130, "167,139,250", 0.13 + 0.04 * p);
    }

    // Halo de l'Autel + 4 éclats de cristal polaire en orbite 3D + particules ascendantes
    if (ax > -240 && ax < w + 240 && ay > -240 && ay < h + 240) {
      const p = osc(t, 2.1, 0.4);
      drawGlow(ctx, ax, ay, 190 + p * 22, alive ? "52,211,153" : "148,184,214", alive ? 0.13 + 0.05 * p : 0.06);
      drawGlow(ctx, ax, ay - 22, 132, alive ? "129,140,248" : "148,184,214", alive ? 0.09 + 0.04 * p : 0.04);
      if (alive) {
        const f4 = Math.floor(t * 4) & 3;
        for (let i = 0; i < 4; i++) {
          const a = i * 1.5708 + t * 1.1;
          const ox = ax + Math.cos(a) * 50, oy = ay + Math.sin(a) * 28 - 8;
          const depth = 0.5 + 0.5 * Math.sin(a);
          const sz = 5 + depth * 3.5;
          ctx.save(); ctx.globalAlpha = 0.55 + depth * 0.42;
          drawGlow(ctx, ox, oy, 12 + depth * 6, i & 1 ? "254,240,138" : "34,211,238", 0.36);
          star4(ctx, ox, oy, sz, i & 1 ? P.goldHi : "#e0f9ff");
          if (f4 === i) star4(ctx, ox, oy, sz * 1.35, "rgba(255,255,255,0.72)");
          ctx.restore();
        }
      }
      const count = alive ? 14 : 6;
      for (let i = 0; i < count; i++) {
        const cyc = (t * (alive ? 0.36 : 0.18) + i / count) % 1;
        const px = Math.round(ax + Math.cos(i * 1.3 + cyc * 3.2) * (38 + (i % 4) * 20));
        const py = Math.round(ay + (alive ? 32 - cyc * 96 : -54 + cyc * 96));
        fr(ctx, `rgba(${i & 1 ? "254,240,138" : "165,243,252"},${((1 - cyc) * 0.88).toFixed(2)})`, px, py, 2, 2);
      }
    }

    // Halo du Portail Sud
    const gx = 15.5 * T - camX, gy = 30.5 * T - camY;
    if (gx > -160 && gx < w + 160 && gy > -120 && gy < h + 120) {
      drawGlow(ctx, gx, gy, 114, "52,211,153", 0.18 + 0.06 * osc(t, 2.2, 0.5));
    }

    // Halos des braseros et obélisques (culling caméra)
    const props = lm.peakProps || [];
    for (let i = 0; i < props.length; i++) {
      const it = props[i];
      if (!it || (it.kind !== "aurora_brazier" && it.kind !== "crystal_obelisk")) continue;
      const lx = (it.x + 0.5) * T - camX, ly = (it.y + 0.35) * T - camY;
      if (lx < -80 || lx > w + 80 || ly < -80 || ly > h + 80) continue;
      const p = osc(t, it.kind === "aurora_brazier" ? 5.2 : 2.3, it.x * 0.8 + it.y * 0.5);
      if (it.kind === "aurora_brazier") drawGlow(ctx, lx, ly, 52 + p * 6, "255,176,74", 0.14 + 0.05 * p);
      else drawGlow(ctx, lx, ly, 46 + p * 6, "52,211,153", 0.13 + 0.05 * p);
    }

    // Fine poussière de diamant scintillante sur tout l'écran
    for (let i = 0; i < 20; i++) {
      const sd = (i * 1597334677) >>> 0, tw = osc(t, 1.4 + (i % 5) * 0.3, sd & 63);
      if (tw < 0.35) continue;
      const sx2 = (((sd % w) + t * (i & 1 ? 3.5 : -2.6) - camX * 0.2) % w + w) % w;
      const sy2 = ((((sd >>> 10) % h) - t * (3.2 + (i % 3) * 1.6) - camY * 0.2) % h + h) % h;
      const col = `rgba(${i & 1 ? "254,240,138" : "186,242,255"},${Math.min(0.78, (tw - 0.32) * 1.1).toFixed(2)})`;
      if (i % 4 === 0 && tw > 0.62) star4(ctx, sx2, sy2, 2.1, col);
      else fr(ctx, col, sx2, sy2, 1.5, 1.5);
    }

    ctx.restore();
  }

  function drawSolidProp(ctx, sx, sy, r, c, t, s) {
    if (!s) return false;
    const idx = getPicIdx(s.landmarks), list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) drawPeakProp(ctx, sx, sy, r, c, t, list[i]);
    return true;
  }

  WE.GLACIER_PIC = {
    VERSION: "V8.0-v81v",
    drawGroundTile: drawArenaGroundTile,
    drawGroundDecal,
    drawSolidProp,
    drawWallTile,
    drawWallCanopy,
    drawReliefTile,
    drawAtmosphere
  };
})();
