/* ============================================================================
   BIOME 5 — VOLCAN CENDRÉ : CŒUR DU CRATÈRE (Z7 — ARÈNE DU BOSS MAGMA_BRUTE)
   Module dédié (v79m) branché sur window._WE.VOLCAN_BOSS :
   - Monolithe Couronne d'Obsidienne (cache hors-écran 160×144, 5 flèches + cœur ardent)
   - 2 grandes cascades de lave Nord + 4 cascades latérales + aiguilles basaltiques
   - Pont des Titans (parapets d'obsidienne & bronze, tapis carmin-basalte, braseros)
   - Arène octogonale du Creuset (8 conduits radiaux de magma, 2 anneaux bronze, dais)
   - 8 obélisques runiques, 12 braseros, 4 stèles d'orbes en lévitation, 4 bannières
   - Grand Creuset Rituel animé sous magma_brute & atmosphère vivante
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const VH = WE._volcanRenderHelpers;
  if (!VH) return;

  const T_FLOOR   = WE.T_FLOOR   !== undefined ? WE.T_FLOOR   : 0;
  const T_PATH    = WE.T_PATH    !== undefined ? WE.T_PATH    : 1;
  const T_WALL    = WE.T_WALL    !== undefined ? WE.T_WALL    : 2;
  const T_HAZARD  = WE.T_HAZARD  !== undefined ? WE.T_HAZARD  : 4;
  const T_BRIDGE  = WE.T_BRIDGE  !== undefined ? WE.T_BRIDGE  : 5;
  const T_ALTAR   = WE.T_ALTAR   !== undefined ? WE.T_ALTAR   : 7;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T = WE.TILE_PX || 32;

  const {
    spr, sprClean, ready, drawGlow, drawShadow, osc, getCell, tileHash,
    drawVolcanLava, getLavaF, getBrazF, F_DFLOOR, F_DFLR2, F_BASALT
  } = VH;

  const ARENA_CX = 15.5;
  const ARENA_CY = 13.5;

  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const el = (ctx, col, cx, cy, rx, ry) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  function findInList(list, c, r) {
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      if (list[i].x === c && list[i].y === r) return list[i];
    }
    return null;
  }
  function findFall(list, c, r) {
    if (!Array.isArray(list)) return null;
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (c >= f.x0 && c <= f.x1 && r >= f.yTop && r <= f.yBot) return f;
    }
    return null;
  }
  function isBossAlive(session, extra) {
    if (extra && extra.bossAlive !== undefined) return Boolean(extra.bossAlive);
    return !(session && session.bossEntity && session.bossEntity.defeated);
  }
  function isWallAt(session, r, c) {
    return getCell(session, r, c) === T_WALL;
  }
  function isHazardAt(session, r, c) {
    return getCell(session, r, c) === T_HAZARD;
  }
  function isLavaSplashTile(lm, r, c) {
    if (!lm) return false;
    if (lm.lavaFalls) {
      for (let i = 0; i < lm.lavaFalls.length; i++) {
        const f = lm.lavaFalls[i];
        if (r === f.yBot + 1 && c >= f.x0 && c <= f.x1) return "N";
      }
    }
    if (lm.sideCascades) {
      for (let i = 0; i < lm.sideCascades.length; i++) {
        const sc = lm.sideCascades[i];
        const tc = sc.side === "W" ? sc.x + 1 : sc.x - 1;
        if (r === sc.y && c === tc) return sc.side;
      }
    }
    return false;
  }

  /* 1. CACHE HORS-ÉCRAN : MONOLITHE COURONNE D'OBSIDIENNE (160×144 = 5×4 + 16px) */
  let _monolithCache = null;

  function drawObsidianSpire(o, cx, topY, baseY, halfBase, isMain) {
    const h = baseY - topY;
    // Silhouette sombre déchiquetée
    o.fillStyle = "#160d12";
    o.beginPath();
    o.moveTo(cx, topY);
    o.lineTo(cx + halfBase * 0.48, topY + h * 0.28);
    o.lineTo(cx + halfBase * 0.72, topY + h * 0.52);
    o.lineTo(cx + halfBase, baseY);
    o.lineTo(cx - halfBase, baseY);
    o.lineTo(cx - halfBase * 0.76, topY + h * 0.55);
    o.lineTo(cx - halfBase * 0.44, topY + h * 0.26);
    o.closePath();
    o.fill();
    // Face éclairée Ouest (reflet chaud basalte-prune)
    o.fillStyle = isMain ? "#342228" : "#2c1c22";
    o.beginPath();
    o.moveTo(cx, topY + 2);
    o.lineTo(cx - 2, baseY - 2);
    o.lineTo(cx - halfBase + 2, baseY - 2);
    o.lineTo(cx - halfBase * 0.68, topY + h * 0.55);
    o.lineTo(cx - halfBase * 0.36, topY + h * 0.27);
    o.closePath();
    o.fill();
    // Arête claire latérale gauche
    o.fillStyle = "#543a40";
    o.beginPath();
    o.moveTo(cx, topY + 3);
    o.lineTo(cx - halfBase * 0.30, topY + h * 0.28);
    o.lineTo(cx - halfBase * 0.54, topY + h * 0.56);
    o.lineTo(cx - halfBase * 0.72, baseY - 8);
    o.lineTo(cx - halfBase * 0.62, baseY - 8);
    o.lineTo(cx - halfBase * 0.44, topY + h * 0.56);
    o.lineTo(cx - halfBase * 0.20, topY + h * 0.30);
    o.closePath();
    o.fill();
    // Nervure de magma verticale au cœur de chaque flèche
    fr(o, "#7c140e", cx - 2, topY + Math.round(h * 0.22), 4, Math.round(h * 0.72));
    fr(o, "#f25c19", cx - 1, topY + Math.round(h * 0.28), 2, Math.round(h * 0.64));
    fr(o, "#ff9c2a", cx - 1, topY + Math.round(h * 0.42), 2, Math.round(h * 0.42));
    if (isMain) fr(o, "#fff08a", cx, topY + Math.round(h * 0.56), 1, Math.round(h * 0.22));
    // Cerclages en bronze forgé
    const bands = isMain ? [0.46, 0.70] : [0.56];
    for (let i = 0; i < bands.length; i++) {
      const by = Math.round(topY + h * bands[i]);
      const bw = Math.max(8, Math.round(halfBase * (0.45 + bands[i] * 0.52)));
      fr(o, "#472010", cx - bw, by, bw * 2, 5);
      fr(o, "#c8964e", cx - bw + 1, by + 1, bw * 2 - 2, 3);
      fr(o, "#f0ce82", cx - bw + 2, by + 1, bw * 2 - 4, 1);
    }
  }

  function getMonolithCanvas() {
    if (typeof document === "undefined") return null;
    if (_monolithCache) return _monolithCache;
    const w = 160, h = 144;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const o = cv.getContext("2d");
    if (!o) return null;
    o.imageSmoothingEnabled = false;

    // Socle massif rocheux d'obsidienne encastré dans la falaise Nord (y=84..144)
    fr(o, "#1a1014", 6, 86, 148, 58);
    fr(o, "#2c1d22", 10, 90, 140, 50);
    fr(o, "#3d282e", 16, 94, 128, 12);
    // Strates horizontales sculptées
    fr(o, "#1e1217", 10, 110, 140, 3);
    fr(o, "#4d3339", 14, 113, 132, 2);
    fr(o, "#1e1217", 10, 128, 140, 3);
    fr(o, "#c8964e", 18, 92, 124, 2);
    fr(o, "#f0ce82", 24, 92, 112, 1);

    // 5 flèches déchiquetées en couronne derrière le socle
    drawObsidianSpire(o, 22,  46, 108, 18, false);
    drawObsidianSpire(o, 138, 46, 108, 18, false);
    drawObsidianSpire(o, 48,  24, 110, 22, false);
    drawObsidianSpire(o, 112, 24, 110, 22, false);
    drawObsidianSpire(o, 80,  4,  114, 28, true);

    // Fissures latérales incandescentes sur le soubassement
    const drawCrack = (pts) => {
      o.strokeStyle = "#7c140e"; o.lineWidth = 4; o.beginPath();
      pts.forEach((pt, i) => i ? o.lineTo(pt[0], pt[1]) : o.moveTo(pt[0], pt[1])); o.stroke();
      o.strokeStyle = "#f25c19"; o.lineWidth = 2; o.stroke();
      o.strokeStyle = "#ffd670"; o.lineWidth = 1; o.stroke();
    };
    drawCrack([[22, 98], [32, 108], [28, 120], [38, 136]]);
    drawCrack([[138, 98], [128, 108], [132, 120], [122, 136]]);

    // Grand médaillon solaire / volcanique central en bronze (x=80, y=80)
    el(o, "#1c1012", 80, 82, 22, 22);
    el(o, "#8c5228", 80, 82, 20, 20);
    el(o, "#c8964e", 80, 82, 17, 17);
    el(o, "#f0ce82", 80, 82, 14, 14);
    el(o, "#2b1210", 80, 82, 11, 11);
    el(o, "#c42814", 80, 82, 9, 9);
    el(o, "#ff9c2a", 80, 82, 5.5, 5.5);
    el(o, "#fff08a", 80, 82, 3, 3);
    // Pointes de couronne bronze autour du médaillon
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rx = 80 + Math.cos(a) * 19, ry = 82 + Math.sin(a) * 19;
      fr(o, "#f0ce82", rx - 2, ry - 2, 4, 4);
    }

    // 2 bouches de lave à la base (x=36..52 et x=108..124, y=118..144)
    [36, 108].forEach(bx => {
      fr(o, "#1a0e10", bx - 2, 116, 20, 28);
      fr(o, "#8c5228", bx - 4, 114, 24, 4);
      fr(o, "#c8964e", bx - 3, 114, 22, 2);
      fr(o, "#7c140e", bx, 118, 16, 26);
      fr(o, "#c42814", bx + 2, 118, 12, 26);
      fr(o, "#f25c19", bx + 4, 120, 8, 24);
      fr(o, "#ff9c2a", bx + 6, 122, 4, 22);
    });

    // Rebord bronze inférieur au ras de la mer de lave
    fr(o, "#140b0e", 4, 140, 152, 4);
    fr(o, "#8c5228", 12, 138, 22, 3);
    fr(o, "#8c5228", 54, 138, 52, 3);
    fr(o, "#8c5228", 126, 138, 22, 3);
    fr(o, "#c8964e", 58, 138, 44, 1);

    _monolithCache = cv;
    return cv;
  }

  /* 2. AIGUILLES BASALTIQUES DANS LA LAVE (lavaSpires) */
  function drawLavaSpire(ctx, sx, sy, sp, t) {
    const h = sp.h || 1;
    const p = osc(t, 2.8, sp.x * 0.7 + sp.y * 0.4);
    const cx = sx + 16, baseY = sy + 24;
    const topY = h >= 2 ? sy - 20 : sy - 6;
    const hw = h >= 2 ? 12 : 9;
    // Halo de lave agitée autour de la base
    el(ctx, `rgba(255,140,40,${(0.24 + 0.14 * p).toFixed(2)})`, cx, baseY + 2, hw + 5, 6);
    el(ctx, `rgba(255,232,128,${(0.20 + 0.12 * p).toFixed(2)})`, cx, baseY + 3, hw + 1, 3.5);
    // Piton rocheux sombre
    ctx.fillStyle = "#180f14";
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + hw * 0.65, topY + (baseY - topY) * 0.45);
    ctx.lineTo(cx + hw, baseY);
    ctx.lineTo(cx - hw, baseY);
    ctx.lineTo(cx - hw * 0.58, topY + (baseY - topY) * 0.40);
    ctx.closePath();
    ctx.fill();
    // Face éclairée gauche
    ctx.fillStyle = "#3a272c";
    ctx.beginPath();
    ctx.moveTo(cx, topY + 2);
    ctx.lineTo(cx - 1, baseY - 2);
    ctx.lineTo(cx - hw + 2, baseY - 2);
    ctx.lineTo(cx - hw * 0.5, topY + (baseY - topY) * 0.42);
    ctx.closePath();
    ctx.fill();
    // Reflet orange rasant sur le pied du piton
    ctx.fillStyle = `rgba(249,115,22,${(0.26 + 0.14 * p).toFixed(2)})`;
    ctx.fillRect(Math.round(cx - hw + 2), baseY - 5, hw * 2 - 4, 4);
    fr(ctx, `rgba(255,224,130,${(0.32 + 0.14 * p).toFixed(2)})`, cx - hw + 4, baseY - 2, hw * 2 - 8, 2);
    // Fine fissure de braise sur les grandes aiguilles
    if (h >= 2) {
      fr(ctx, "#f25c19", cx - 1, topY + 18, 2, 12);
      fr(ctx, "#ffd670", cx, topY + 22, 1, 6);
    }
  }

  /* 3. DÉCORS MONUMENTAUX DE Z7 (OBÉLISQUES, BRASEROS, ORBES, BANNIÈRES) */
  function drawObeliskPillar(ctx, sx, sy, t, ph) {
    const p = osc(t, 3.0, ph);
    drawShadow(ctx, sx + 16, sy + 28, 14, 5.5, 0.46);
    // Socle étagé obsidienne & bronze
    fr(ctx, "#160d12", sx + 1, sy + 18, 30, 13);
    fr(ctx, "#352429", sx + 3, sy + 19, 26, 10);
    fr(ctx, "#52383e", sx + 3, sy + 19, 26, 3);
    fr(ctx, "#c8964e", sx + 3, sy + 17, 26, 2);
    fr(ctx, "#f0ce82", sx + 5, sy + 17, 22, 1);
    // Fût d'obsidienne facetté (haut de 38px au-dessus de la tuile)
    fr(ctx, "#140b10", sx + 5, sy - 30, 22, 48);
    fr(ctx, "#2c1d22", sx + 7, sy - 28, 18, 45);
    fr(ctx, "#463036", sx + 7, sy - 28, 7, 45);
    fr(ctx, "#66494e", sx + 7, sy - 28, 2, 45);
    // Rainure runique incandescente verticale
    fr(ctx, "#5c120d", sx + 14, sy - 22, 4, 34);
    fr(ctx, `rgba(242,92,25,${(0.76 + 0.22 * p).toFixed(2)})`, sx + 15, sy - 20, 2, 30);
    fr(ctx, `rgba(255,224,130,${(0.45 + 0.40 * p).toFixed(2)})`, sx + 15, sy - 10 + Math.round(Math.sin((t || 0) * 2.2 + ph) * 3), 2, 8);
    // Colliers bronze doré
    fr(ctx, "#8c5228", sx + 5, sy - 4, 22, 4);
    fr(ctx, "#c8964e", sx + 6, sy - 4, 20, 2);
    fr(ctx, "#f0ce82", sx + 7, sy - 4, 18, 1);
    // Chapiteau sculpté & flamme sommitale
    fr(ctx, "#140b10", sx + 3, sy - 38, 26, 10);
    fr(ctx, "#472010", sx + 5, sy - 36, 22, 7);
    fr(ctx, "#c8964e", sx + 4, sy - 36, 24, 3);
    fr(ctx, "#f0ce82", sx + 6, sy - 36, 20, 1);
    // Pointe pyramide sombre / vasque de flamme
    const fh = 8 + Math.round(p * 4);
    ctx.fillStyle = `rgba(242,92,25,${(0.84 + 0.14 * p).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy - 36);
    ctx.lineTo(sx + 16, sy - 36 - fh - 3);
    ctx.lineTo(sx + 22, sy - 36);
    ctx.closePath();
    ctx.fill();
    fr(ctx, "#ffcf54", sx + 13, sy - 39 - Math.round(fh * 0.45), 6, Math.round(fh * 0.5) + 2);
    fr(ctx, "#fff6b8", sx + 15, sy - 39 - Math.round(fh * 0.2), 2, 4);
  }

  function drawCraterBrazier(ctx, sx, sy, t, ph) {
    const f = getBrazF((t || 0) + ph);
    const p = osc(t, 4.4, ph);
    drawShadow(ctx, sx + 16, sy + 27, 11, 4.2, 0.44);
    // Pied basalte + cerclage bronze martelé
    fr(ctx, "#180f12", sx + 6, sy + 20, 20, 8);
    fr(ctx, "#3d292a", sx + 8, sy + 20, 16, 6);
    fr(ctx, "#5c3f3d", sx + 8, sy + 20, 16, 2);
    fr(ctx, "#1c1214", sx + 9, sy + 12, 14, 9);
    fr(ctx, "#4f3634", sx + 10, sy + 12, 12, 7);
    // Vasque évasée bronze
    fr(ctx, "#472010", sx + 5, sy + 8, 22, 6);
    fr(ctx, "#c8964e", sx + 6, sy + 9, 20, 3);
    fr(ctx, "#f0ce82", sx + 8, sy + 9, 16, 1);
    if (!sprClean(ctx, "v5.rc_braz_" + f, sx + 3, sy - 14, 26, 36)) {
      fr(ctx, "#ea580c", sx + 10, sy - 4, 12, 14);
      fr(ctx, "#ffcf54", sx + 12, sy - 1, 8, 9);
    }
    el(ctx, `rgba(255,232,128,${(0.32 + 0.16 * p).toFixed(2)})`, sx + 16, sy + 4, 5, 3);
  }

  function drawMagmaOrbPedestal(ctx, sx, sy, t, ph, alive) {
    const p = osc(t, 2.8, ph);
    const bob = Math.round(Math.sin((t || 0) * 3.0 + ph) * 3.2);
    drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.44);
    // Pylône d'obsidienne sculpté
    fr(ctx, "#160d12", sx + 4, sy + 18, 24, 12);
    fr(ctx, "#352429", sx + 6, sy + 19, 20, 9);
    fr(ctx, "#c8964e", sx + 6, sy + 18, 20, 2);
    fr(ctx, "#1c1216", sx + 9, sy + 4, 14, 15);
    fr(ctx, "#3c282e", sx + 11, sy + 5, 10, 13);
    fr(ctx, "#583c42", sx + 11, sy + 5, 3, 13);
    fr(ctx, "#c8964e", sx + 8, sy + 3, 16, 3);
    fr(ctx, "#f0ce82", sx + 10, sy + 3, 12, 1);
    // Petite griffe de maintien en bronze
    fr(ctx, "#8c5228", sx + 7, sy - 1, 3, 6);
    fr(ctx, "#8c5228", sx + 22, sy - 1, 3, 6);
    // Cristal / Orbe de magma en lévitation
    const ox = sx + 16, oy = sy - 12 + bob;
    if (alive) {
      drawGlow(ctx, ox, oy, 24, "255,112,32", 0.34 + 0.14 * p);
      ctx.fillStyle = "#c42814";
      ctx.beginPath(); ctx.moveTo(ox, oy - 11); ctx.lineTo(ox + 8, oy); ctx.lineTo(ox, oy + 11); ctx.lineTo(ox - 8, oy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ff9c2a";
      ctx.beginPath(); ctx.moveTo(ox, oy - 8); ctx.lineTo(ox + 5.5, oy); ctx.lineTo(ox, oy + 8); ctx.lineTo(ox - 5.5, oy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff4a8";
      ctx.beginPath(); ctx.moveTo(ox, oy - 4.5); ctx.lineTo(ox + 2.8, oy - 1); ctx.lineTo(ox, oy + 3.5); ctx.lineTo(ox - 2.8, oy - 1); ctx.closePath(); ctx.fill();
    } else {
      drawGlow(ctx, ox, oy, 16, "251,191,36", 0.18 + 0.06 * p);
      ctx.fillStyle = "#78512c";
      ctx.beginPath(); ctx.moveTo(ox, oy - 9); ctx.lineTo(ox + 6.5, oy); ctx.lineTo(ox, oy + 9); ctx.lineTo(ox - 6.5, oy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f0c264";
      ctx.beginPath(); ctx.moveTo(ox, oy - 5.5); ctx.lineTo(ox + 3.5, oy); ctx.lineTo(ox, oy + 5.5); ctx.lineTo(ox - 3.5, oy); ctx.closePath(); ctx.fill();
    }
  }

  function drawWarBanner(ctx, sx, sy, t, ph) {
    const sway = Math.round(Math.sin((t || 0) * 3.4 + ph) * 2.0);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.36);
    // Hampe de fer forgé + traverse bronze
    fr(ctx, "#160e12", sx + 14, sy - 26, 4, 54);
    fr(ctx, "#4f4654", sx + 15, sy - 25, 2, 52);
    fr(ctx, "#c8964e", sx + 5, sy - 22, 22, 3);
    fr(ctx, "#f0ce82", sx + 13, sy - 29, 6, 4);
    // Étoffe pourpre-or ondulante
    ctx.fillStyle = "#4d1216";
    ctx.beginPath();
    ctx.moveTo(sx + 7, sy - 19);
    ctx.lineTo(sx + 25, sy - 19);
    ctx.lineTo(sx + 25 + sway, sy + 6);
    ctx.lineTo(sx + 16 + sway, sy + 14);
    ctx.lineTo(sx + 7 + sway, sy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#9b1f26";
    ctx.beginPath();
    ctx.moveTo(sx + 9, sy - 17);
    ctx.lineTo(sx + 23, sy - 17);
    ctx.lineTo(sx + 23 + sway, sy + 4);
    ctx.lineTo(sx + 16 + sway, sy + 11);
    ctx.lineTo(sx + 9 + sway, sy + 4);
    ctx.closePath();
    ctx.fill();
    // Emblème flamme dorée brodé
    fr(ctx, "#f0ce82", sx + 15 + Math.round(sway * 0.4), sy - 12, 2, 12);
    fr(ctx, "#ffae38", sx + 13 + Math.round(sway * 0.4), sy - 8, 6, 5);
    fr(ctx, "#c8964e", sx + 8, sy - 18, 16, 2);
  }

  /* 4. CASCADES DE LAVE (NORD 2×4 & LATÉRALES) — FLUX CONTINU (ZÉRO EFFET ÉCHELLE) */
  function drawNorthLavaFall(ctx, sx, sy, r, c, f, t) {
    const isL = c === f.x0;
    const isR = c === f.x1;
    fr(ctx, "#180d11", sx, sy, T, T);
    if (r === f.yTop) {
      fr(ctx, "#322026", sx, sy, T, 12);
      fr(ctx, "#472010", sx, sy + 10, T, 5);
      fr(ctx, "#c8964e", sx, sy + 11, T, 2);
      fr(ctx, "#f0ce82", sx, sy + 11, T, 1);
      if (isL) fr(ctx, "#23151a", sx, sy, 6, T);
      if (isR) fr(ctx, "#23151a", sx + T - 6, sy, 6, T);
    }
    const x0 = isL ? sx + 5 : sx;
    const w  = T - (isL ? 5 : 0) - (isR ? 5 : 0);
    const y0 = r === f.yTop ? sy + 14 : sy;
    const h  = r === f.yTop ? T - 14 : T;
    // Fond de magma profond en dégradé latéral continu
    const bg = ctx.createLinearGradient(isL ? sx + 5 : sx - T + 5, 0, isR ? sx + T - 5 : sx + 2 * T - 5, 0);
    bg.addColorStop(0.0, "#6e100a");
    bg.addColorStop(0.18, "#b82412");
    bg.addColorStop(0.50, "#f25c19");
    bg.addColorStop(0.82, "#b82412");
    bg.addColorStop(1.0, "#6e100a");
    ctx.fillStyle = bg;
    ctx.fillRect(x0, y0, w, h);

    // Rubans continus sinueux de lave en fusion défilant vers le bas
    const fallBaseX = f.x0 * T + 5;
    const tileWorldX = c * T;
    const tileWorldY = r * T;
    const drawRibbon = (offX, rw, col, speed, amp, freq, phase) => {
      ctx.fillStyle = col;
      for (let ly = y0; ly < y0 + h; ly += 2) {
        const wy = tileWorldY + (ly - sy);
        const rx = fallBaseX + offX + Math.sin(wy * freq - (t || 0) * speed + phase) * amp;
        const lx = rx - tileWorldX + sx;
        const cx0 = Math.max(x0, lx);
        const cx1 = Math.min(x0 + w, lx + rw);
        if (cx1 > cx0) ctx.fillRect(Math.round(cx0), ly, Math.ceil(cx1 - cx0), 2);
      }
    };
    drawRibbon(9,  10, "#ff8b24", 3.6, 2.0, 0.055, 0.0);
    drawRibbon(24, 12, "#ffae32", 4.5, 2.4, 0.045, 1.8);
    drawRibbon(40, 10, "#ff8b24", 3.9, 2.0, 0.060, 3.2);
    drawRibbon(18, 4,  "#ffe885", 5.8, 1.6, 0.075, 0.7);
    drawRibbon(31, 4,  "#fff4ba", 6.4, 1.8, 0.068, 2.4);
    drawRibbon(44, 3,  "#ffe270", 5.2, 1.4, 0.082, 4.1);

    // Éclats incandescents verticaux rapides
    for (let i = 0; i < 3; i++) {
      const sp = 56 + i * 18;
      const wy = ((Math.floor((t || 0) * sp + i * 37) % 128));
      const syDot = sy + (wy - tileWorldY);
      if (syDot >= y0 && syDot + 8 <= y0 + h) {
        const wx = fallBaseX + 12 + i * 15 + Math.sin(wy * 0.08 + i) * 2;
        const dx = wx - tileWorldX + sx;
        if (dx >= x0 && dx + 2 <= x0 + w) fr(ctx, "rgba(255,252,216,0.75)", dx, syDot, 2, 8);
      }
    }

    // Pilastres latéraux en obsidienne & filet bronze chaud
    if (isL) { fr(ctx, "#1e1217", sx, sy, 5, T); fr(ctx, "#52363c", sx + 3, sy, 2, T); fr(ctx, "rgba(255,148,48,0.34)", sx + 5, sy, 1, T); }
    if (isR) { fr(ctx, "#1e1217", sx + T - 5, sy, 5, T); fr(ctx, "#52363c", sx + T - 5, sy, 2, T); fr(ctx, "rgba(255,148,48,0.34)", sx + T - 6, sy, 1, T); }
  }

  function drawSideCascade(ctx, sx, sy, sc, t) {
    const isW = sc.side === "W";
    if (!spr(ctx, "v5.cliff_basalt_f0", sx, sy, T, T)) fr(ctx, "#322226", sx, sy, T, T);
    fr(ctx, "rgba(18,8,12,0.44)", sx, sy, T, T);
    fr(ctx, "#140a0e", sx + (isW ? 10 : 0), sy + 7, 22, 18);
    const gx = ctx.createLinearGradient(sx, sy + 9, sx, sy + 23);
    gx.addColorStop(0.0, "#7c140e");
    gx.addColorStop(0.35, "#f25c19");
    gx.addColorStop(0.55, "#ffcf54");
    gx.addColorStop(1.0, "#7c140e");
    ctx.fillStyle = gx;
    ctx.fillRect(sx + (isW ? 12 : 0), sy + 9, 20, 14);
    const sh = Math.floor((t || 0) * 44) % 14;
    const fx = isW ? sx + 12 + sh : sx + 18 - sh;
    fr(ctx, "#fff6c4", Math.max(sx, Math.min(sx + T - 6, fx)), sy + 14, 6, 4);
    fr(ctx, "#8c5228", sx + (isW ? 8 : 20), sy + 6, 4, 20);
    fr(ctx, "#c8964e", sx + (isW ? 9 : 21), sy + 7, 2, 18);
  }

  /* 4b. MER DE MAGMA RICHE & PROFONDE (REMPLACE LE DAMIER CLAIR BLAVA) */
  function drawMoltenLavaTile(ctx, sx, sy, r, c, t, session) {
    const f = getLavaF(t);
    const wx = c * T, wy = r * T;
    // Fond profond rouge-magma animé (trame officielle dlava assombrie ou dégradé riche)
    fr(ctx, "#8f1d10", sx, sy, T, T);
    if (spr(ctx, "v5.dlava_c_" + f, sx, sy, T, T)) {
      fr(ctx, "rgba(116,18,10,0.42)", sx, sy, T, T);
    }
    // Ondes organiques de lave en fusion continues entre les tuiles (sinusoïdes en coordonnées monde)
    const p1 = Math.sin(wx * 0.042 + wy * 0.025 + (t || 0) * 1.45);
    const p2 = Math.cos(wx * 0.031 - wy * 0.048 + (t || 0) * 1.10);
    const heat = 0.5 + 0.5 * (p1 * 0.58 + p2 * 0.42);
    if (heat > 0.45) {
      fr(ctx, `rgba(242,92,25,${((heat - 0.42) * 0.56).toFixed(2)})`, sx, sy, T, T);
    }
    // Veines lumineuses continues & croûte refroidie discrète
    const h = tileHash(r, c, 947);
    for (let i = 0; i < 2; i++) {
      const lx = wx + ((h + i * 17) % 24) + 4;
      const ly = wy + (((h >> 3) + i * 13) % 24) + 4;
      const pulse = 0.5 + 0.5 * Math.sin((t || 0) * 2.2 + lx * 0.09 + ly * 0.07);
      if (pulse > 0.35 && ((h + i) % 3) !== 0) {
        const rx = sx + (lx - wx) - 4, ry = sy + (ly - wy) - 2;
        fr(ctx, `rgba(255,176,56,${((pulse - 0.25) * 0.62).toFixed(2)})`, rx, ry, 10, 4);
        fr(ctx, `rgba(255,238,148,${((pulse - 0.30) * 0.58).toFixed(2)})`, rx + 2, ry + 1, 5, 2);
      } else if (((h + i) % 4) === 0) {
        // Petite plaque de croûte basaltique sombre flottant sur le magma
        const rx = sx + ((h + i * 11) % 18) + 3;
        const ry = sy + (((h >> 5) + i * 15) % 18) + 3;
        const drift = Math.round(Math.sin((t || 0) * 0.9 + h) * 1.2);
        el(ctx, "rgba(44,18,16,0.58)", rx + 5 + drift, ry + 3, 7, 3.5);
        el(ctx, "rgba(68,30,24,0.48)", rx + 4 + drift, ry + 2.5, 4.5, 2);
      }
    }
    // Ombre chaude rasante & liseré braise contre les falaises / bordures de pierre
    const nSolid = !isHazardAt(session, r - 1, c);
    const sSolid = !isHazardAt(session, r + 1, c);
    const wSolid = !isHazardAt(session, r, c - 1);
    const eSolid = !isHazardAt(session, r, c + 1);
    if (nSolid) { fr(ctx, "rgba(26,6,8,0.55)", sx, sy, T, 5); fr(ctx, "rgba(255,148,48,0.28)", sx, sy + 5, T, 2); }
    if (sSolid) { fr(ctx, "rgba(255,168,58,0.34)", sx, sy + T - 3, T, 3); }
    if (wSolid) { fr(ctx, "rgba(26,6,8,0.40)", sx, sy, 4, T); fr(ctx, "rgba(255,140,42,0.24)", sx + 4, sy, 2, T); }
    if (eSolid) { fr(ctx, "rgba(26,6,8,0.40)", sx + T - 4, sy, 4, T); fr(ctx, "rgba(255,140,42,0.24)", sx + T - 6, sy, 2, T); }
  }

  /* 4c. CACHE HORS-ÉCRAN DU DIAGRAMME CONTINU DE L'ARÈNE DU CREUSET (544×448) */
  let _arenaDiagramCache = null;
  const DIAG_X0 = 7, DIAG_Y0 = 7; // couvre c=7..23 (17×32=544), r=7..20 (14×32=448)

  function getArenaDiagramCanvas() {
    if (typeof document === "undefined") return null;
    if (_arenaDiagramCache) return _arenaDiagramCache;
    const w = 17 * T, h = 14 * T;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const o = cv.getContext("2d");
    if (!o) return null;
    const cx = (ARENA_CX - DIAG_X0) * T;
    const cy = (ARENA_CY - DIAG_Y0) * T;

    // 1. 8 conduits radiaux continus de magma (rainure sombre + cœur rouge/orange/or)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const rIn = 3.15 * T, rOut = 6.75 * T;
      const x1 = cx + Math.cos(a) * rIn, y1 = cy + Math.sin(a) * rIn;
      const x2 = cx + Math.cos(a) * rOut, y2 = cy + Math.sin(a) * rOut;
      o.lineCap = "round";
      o.strokeStyle = "rgba(18,8,10,0.84)"; o.lineWidth = 10;
      o.beginPath(); o.moveTo(x1, y1); o.lineTo(x2, y2); o.stroke();
      o.strokeStyle = "#8c5228"; o.lineWidth = 7; o.stroke();
      o.strokeStyle = "#7c140e"; o.lineWidth = 4.5; o.stroke();
      o.strokeStyle = "#f25c19"; o.lineWidth = 2.6; o.stroke();
      o.strokeStyle = "#ffd670"; o.lineWidth = 1.0; o.stroke();
    }

    // 2. Deux anneaux rituels continus en bronze forgé & liseré braise
    [[6.65 * T, 10, 6, 2.2], [4.40 * T, 9, 5.5, 2.0]].forEach(([rad, wDark, wBrz, wGlow]) => {
      o.strokeStyle = "rgba(18,8,10,0.78)"; o.lineWidth = wDark;
      o.beginPath(); o.arc(cx, cy, rad, 0, Math.PI * 2); o.stroke();
      o.strokeStyle = "#c8964e"; o.lineWidth = wBrz; o.stroke();
      o.strokeStyle = "#f25c19"; o.lineWidth = wGlow; o.stroke();
      o.strokeStyle = "rgba(255,232,148,0.68)"; o.lineWidth = 1.0; o.stroke();
    });

    // Petits rivets de bronze réguliers sur l'anneau extérieur
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rx = cx + Math.cos(a) * 6.65 * T;
      const ry = cy + Math.sin(a) * 6.65 * T;
      el(o, "#231214", rx, ry, 3.2, 3.2);
      el(o, "#f0ce82", rx, ry, 1.8, 1.8);
    }

    // 3. Dais octogonal surélevé du Creuset au centre (obsidienne polie & bordure bronze)
    const drawOct = (rad) => {
      o.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        i ? o.lineTo(px, py) : o.moveTo(px, py);
      }
      o.closePath();
    };
    drawOct(3.40 * T); o.fillStyle = "rgba(12,6,10,0.58)"; o.fill();
    drawOct(3.22 * T); o.fillStyle = "#26181c"; o.fill();
    o.strokeStyle = "#c8964e"; o.lineWidth = 3.5; o.stroke();
    drawOct(2.96 * T); o.fillStyle = "#2e1c20"; o.fill();
    o.strokeStyle = "rgba(242,92,25,0.62)"; o.lineWidth = 1.8; o.stroke();
    drawOct(2.42 * T); o.strokeStyle = "rgba(200,150,78,0.34)"; o.lineWidth = 1.2; o.stroke();

    _arenaDiagramCache = cv;
    return cv;
  }

  /* 5. SOL DE Z7 — MER DE LAVE, PONT DES TITANS & ARÈNE OCTOGONALE */
  function drawVolcanArenaFloor(ctx, sx, sy, r, c, tile, session, t) {
    const h = tileHash(r, c, 709);
    const dx = c + 0.5 - ARENA_CX;
    const dy = r + 0.5 - ARENA_CY;
    const dist = Math.hypot(dx, dy);
    const isPath = tile === T_PATH || tile === T_ALTAR || tile === T_PASSAGE;

    // Base dalles obsidienne-basalte harmonisées (même pierre sombre que le Pont des Titans)
    const baseArr = isPath ? F_DFLR2 : ((h & 1) ? F_DFLR2 : F_BASALT);
    if (!spr(ctx, baseArr[h % baseArr.length], sx, sy, T, T)) {
      fr(ctx, isPath ? "#322224" : "#352527", sx, sy, T, T);
    }
    fr(ctx, isPath ? "rgba(38,14,14,0.34)" : "rgba(22,12,16,0.36)", sx, sy, T, T);

    // Joints de dalles taillées
    if ((h % 3) === 0 && dist > 3.2) {
      fr(ctx, "rgba(18,8,12,0.26)", sx, sy + 15, T, 1);
      fr(ctx, "rgba(18,8,12,0.20)", sx + ((r & 1) ? 16 : 8), sy, 1, 15);
    }

    // Tapis / chaussée cérémonielle carmin-bronze continue (axe N-S r=7..30 & axe E-O c=5..25)
    if (isPath && c === 15 && r >= 7 && r <= 30) {
      fr(ctx, "rgba(138,28,24,0.52)", sx + 3, sy, T - 6, T);
      fr(ctx, "#c8964e", sx + 2, sy, 2, T);
      fr(ctx, "#c8964e", sx + T - 4, sy, 2, T);
      if ((r & 1) === 0 && r !== 13) fr(ctx, "rgba(240,206,130,0.24)", sx + 12, sy + 12, 8, 8);
    } else if (isPath && r === 13 && c >= 5 && c <= 25 && Math.abs(c - 15) >= 3) {
      fr(ctx, "rgba(138,28,24,0.46)", sx, sy + 3, T, T - 6);
      fr(ctx, "#c8964e", sx, sy + 2, T, 2);
      fr(ctx, "#c8964e", sx, sy + T - 4, T, 2);
    }

    // Diagramme continu de l'Arène du Creuset (anneaux bronze + 8 conduits magma + dais octogonal)
    if (c >= DIAG_X0 && c <= DIAG_X0 + 16 && r >= DIAG_Y0 && r <= DIAG_Y0 + 13) {
      const diag = getArenaDiagramCanvas();
      if (diag) {
        ctx.drawImage(diag, (c - DIAG_X0) * T, (r - DIAG_Y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      }
    }
    void t;

    // Margelle sculptée d'obsidienne & bronze sur chaque rebord adjacent à la lave
    const nH = isHazardAt(session, r - 1, c);
    const sH = isHazardAt(session, r + 1, c);
    const wH = isHazardAt(session, r, c - 1);
    const eH = isHazardAt(session, r, c + 1);
    if (nH) { fr(ctx, "#1b1115", sx, sy, T, 5); fr(ctx, "#52383e", sx, sy + 1, T, 2); fr(ctx, "rgba(255,132,38,0.34)", sx, sy, T, 1); }
    if (sH) { fr(ctx, "#1b1115", sx, sy + T - 5, T, 5); fr(ctx, "#c8964e", sx, sy + T - 5, T, 1); fr(ctx, "rgba(255,132,38,0.32)", sx, sy + T - 1, T, 1); }
    if (wH) { fr(ctx, "#1b1115", sx, sy, 5, T); fr(ctx, "#52383e", sx + 1, sy, 2, T); fr(ctx, "rgba(255,132,38,0.32)", sx, sy, 1, T); }
    if (eH) { fr(ctx, "#1b1115", sx + T - 5, sy, 5, T); fr(ctx, "#52383e", sx + T - 3, sy, 2, T); fr(ctx, "rgba(255,132,38,0.32)", sx + T - 1, sy, 1, T); }
    if (isWallAt(session, r - 1, c) && !nH) {
      fr(ctx, "rgba(14,6,10,0.34)", sx, sy, T, 6);
    }
  }

  function drawTitansBridge(ctx, sx, sy, r, c, t, nb, session) {
    const isW = c === 13, isE = c === 17, isCenter = c === 15;
    if (isW || isE) drawMoltenLavaTile(ctx, sx, sy, r, c, t, session);
    if (!spr(ctx, F_DFLR2[(r + c) % F_DFLR2.length], sx, sy, T, T)) fr(ctx, "#2c1e21", sx, sy, T, T);
    fr(ctx, "rgba(22,10,14,0.38)", sx, sy, T, T);
    fr(ctx, "rgba(18,8,12,0.34)", sx, sy + 15, T, 1);
    fr(ctx, "rgba(255,212,168,0.06)", sx, sy, T, 1);
    if (isCenter) {
      fr(ctx, "rgba(138,28,24,0.52)", sx + 3, sy, T - 6, T);
      fr(ctx, "#c8964e", sx + 2, sy, 2, T);
      fr(ctx, "#c8964e", sx + T - 4, sy, 2, T);
      if ((r & 1) === 0) fr(ctx, "rgba(240,206,130,0.24)", sx + 12, sy + 12, 8, 8);
    }
    if (isW) {
      fr(ctx, "#140b10", sx, sy, 8, T);
      fr(ctx, "#463036", sx + 2, sy, 5, T);
      if ((r & 1) === 0) fr(ctx, "#66494e", sx + 2, sy + 3, 5, 16);
      fr(ctx, "#c8964e", sx + 7, sy, 2, T);
      fr(ctx, "#f0ce82", sx + 3, sy + 10, 3, 3);
      fr(ctx, "rgba(255,148,48,0.44)", sx, sy, 1, T);
    }
    if (isE) {
      fr(ctx, "#140b10", sx + T - 8, sy, 8, T);
      fr(ctx, "#463036", sx + T - 7, sy, 5, T);
      if ((r & 1) === 0) fr(ctx, "#66494e", sx + T - 7, sy + 3, 5, 16);
      fr(ctx, "#c8964e", sx + T - 9, sy, 2, T);
      fr(ctx, "#f0ce82", sx + T - 6, sy + 10, 3, 3);
      fr(ctx, "rgba(255,148,48,0.44)", sx + T - 1, sy, 1, T);
    }
    void nb;
  }

  function drawZ7GroundTile(ctx, sx, sy, r, c, tile, nb, rc, session) {
    const t = (rc && rc.t) || 0;
    const lm = (session && session.landmarks) || {};
    // 1. Mer de magma riche & profonde + éclaboussures des cascades + aiguilles basaltiques
    if (tile === T_HAZARD) {
      drawMoltenLavaTile(ctx, sx, sy, r, c, t, session);
      const splash = isLavaSplashTile(lm, r, c);
      if (splash) {
        const p = osc(t, 6.2, c * 1.1 + r * 0.6);
        const ex = splash === "W" ? sx + 8 : (splash === "E" ? sx + 24 : sx + 16);
        const ey = splash === "N" ? sy + 8 : sy + 16;
        el(ctx, `rgba(255,176,58,${(0.52 + 0.30 * p).toFixed(2)})`, ex, ey, 16 + p * 3, 9 + p * 2);
        el(ctx, `rgba(255,248,196,${(0.56 + 0.32 * p).toFixed(2)})`, ex, ey, 8 + p * 2, 4.5 + p);
      }
      const sp = findInList(lm.lavaSpires, c, r);
      if (sp) drawLavaSpire(ctx, sx, sy, sp, t);
      return true;
    }

    // 2. Pont des Titans (T_BRIDGE)
    if (tile === T_BRIDGE) {
      drawTitansBridge(ctx, sx, sy, r, c, t, nb, session);
      return true;
    }

    // 3. Sol sous les décors solides posés sur le pont (braseros latéraux y=22, 25)
    if (r >= 21 && r <= 26 && c >= 13 && c <= 17) {
      drawTitansBridge(ctx, sx, sy, r, c, t, nb, session);
      return true;
    }

    // 4. Sols de l'arène, bastions, parvis Sud & sortie Sud (r=31, c=14..16)
    if (tile === T_FLOOR || tile === T_PATH || tile === T_ALTAR || tile === T_PASSAGE ||
        (tile === T_WALL && (findInList(lm.bossPillars, c, r) || findInList(lm.bossBraziers, c, r) ||
                             findInList(lm.bossOrbs, c, r) || findInList(lm.bossBanners, c, r)))) {
      drawVolcanArenaFloor(ctx, sx, sy, r, c, tile, session, t);
      return true;
    }
    return false;
  }

  /* 6. MURS, FALAISES DE CALDEIRA, MONOLITHE, CASCADES & DÉCORS Y-SORTED */
  function drawZ7WallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const lm = (session && session.landmarks) || {};
    const alive = isBossAlive(session, null);

    // A. Monolithe Couronne d'Obsidienne (5×4 tuiles, x=13..17, y=0..3)
    const mn = lm.monolith;
    if (mn && inRect(c, r, mn)) {
      if (!spr(ctx, "v5.cliff_basalt_f" + ((r + c) & 1), sx, sy, T, T)) fr(ctx, "#261a1e", sx, sy, T, T);
      fr(ctx, "rgba(14,6,10,0.46)", sx, sy, T, T);
      const cv = getMonolithCanvas();
      if (cv) {
        const dx = c - mn.x0, dy = r - mn.y0;
        ctx.imageSmoothingEnabled = false;
        if (dy === 0) {
          ctx.drawImage(cv, dx * 32, 0, 32, 48, Math.round(sx), Math.round(sy - 16), 32, 48);
        } else {
          ctx.drawImage(cv, dx * 32, 48 + (dy - 1) * 32, 32, 32, Math.round(sx), Math.round(sy), 32, 32);
        }
        // Cœur volcanique pulsant sur le médaillon central (dx=2, dy=2)
        if (dx === 2 && dy === 2) {
          const p = osc(t, 3.2, 0.4);
          el(ctx, `rgba(255,232,128,${(0.34 + 0.30 * p).toFixed(2)})`, sx + 16, sy + 2, alive ? 7 + p * 2 : 4, alive ? 7 + p * 2 : 4);
        }
        // Coulées de lave continues dans les 2 bouches de base débordant sur la mer de magma
        if ((dx === 1 || dx === 3) && dy === 3) {
          const p = osc(t, 5.2, dx);
          fr(ctx, "#b82412", sx + 7, sy + 8, 18, 28);
          fr(ctx, "#f25c19", sx + 9, sy + 10, 14, 26);
          fr(ctx, "#ffcf54", sx + 12, sy + 12, 8, 24);
          fr(ctx, "rgba(255,250,205,0.8)", sx + 14, sy + 14 + (Math.floor((t || 0) * 36) % 10), 4, 8);
          el(ctx, `rgba(255,196,72,${(0.45 + 0.25 * p).toFixed(2)})`, sx + 16, sy + 34, 14 + p * 2, 6);
        }
      }
      return true;
    }

    // B. 2 Grandes Cascades de Lave Nord
    const nf = findFall(lm.lavaFalls, c, r);
    if (nf) {
      drawNorthLavaFall(ctx, sx, sy, r, c, nf, t);
      return true;
    }

    // C. 4 Cascades latérales Est / Ouest
    const sc = findInList(lm.sideCascades, c, r);
    if (sc) {
      drawSideCascade(ctx, sx, sy, sc, t);
      return true;
    }

    // D. Décors solides Y-sorted posés sur l'arène / le pont
    const pl = findInList(lm.bossPillars, c, r);
    if (pl) { drawObeliskPillar(ctx, sx, sy, t, pl.x * 0.7 + pl.y * 0.4); return true; }
    const bz = findInList(lm.bossBraziers, c, r);
    if (bz) { drawCraterBrazier(ctx, sx, sy, t, bz.x * 0.8 + bz.y * 0.5); return true; }
    const ob = findInList(lm.bossOrbs, c, r);
    if (ob) { drawMagmaOrbPedestal(ctx, sx, sy, t, ob.x * 0.9 + ob.y * 0.6, alive); return true; }
    const bn = findInList(lm.bossBanners, c, r);
    if (bn) { drawWarBanner(ctx, sx, sy, t, bn.x * 0.6 + bn.y); return true; }

    // E. Falaises périphériques de la Caldeira (basalte sombre façon obsidienne)
    const h = tileHash(r, c, 821);
    const sIsWall = isWallAt(session, r + 1, c);
    const nIsWall = isWallAt(session, r - 1, c);
    const key = !sIsWall
      ? ("v5.cliff_basalt_b" + (h & 1))
      : (!nIsWall ? ("v5.cliff_basalt_t" + (h & 1)) : ("v5.cliff_basalt_f" + (h & 1)));
    if (!spr(ctx, key, sx, sy, T, T)) fr(ctx, "#2c1e22", sx, sy, T, T);
    // Assombrissement obsidienne & légère strate chaude vers la lave
    fr(ctx, "rgba(16,8,14,0.34)", sx, sy, T, T);
    if (!sIsWall && isHazardAt(session, r + 1, c)) {
      const p = osc(t, 2.6, c * 0.5);
      fr(ctx, `rgba(249,115,22,${(0.18 + 0.10 * p).toFixed(2)})`, sx, sy + T - 7, T, 7);
      fr(ctx, `rgba(255,224,130,${(0.20 + 0.10 * p).toFixed(2)})`, sx, sy + T - 2, T, 2);
    }
    // Fine fissure de braise occasionnelle dans la falaise
    if (sIsWall && (h % 19) === 0) {
      fr(ctx, "rgba(242,92,25,0.44)", sx + 10, sy + 6, 2, 16);
      fr(ctx, "rgba(255,224,130,0.36)", sx + 11, sy + 10, 1, 8);
    }
    void nW; void sW; void wW; void eW;
    return true;
  }

  /* 7. AUTEL DU CREUSET (SOUS MAGMA_BRUTE) & SEUIL SUD */
  function drawZ7ReliefTile(ctx, sx, sy, r, c, tile, rc, extra, session) {
    const t = (rc && rc.t) || 0;
    if (tile === T_ALTAR) {
      const alt = (session && session.landmarks && session.landmarks.altarSpot) || { x: 15, y: 13 };
      if (c !== alt.x || r !== alt.y) return false;
      const alive = isBossAlive(session, extra);
      const p = osc(t, 2.6, 0.4);
      const cx = sx + 16, cy = sy + 16;

      ctx.save();
      el(ctx, "rgba(12,4,8,0.64)", cx, cy + 4, 58, 41);
      el(ctx, alive ? "rgba(196,42,18,0.32)" : "rgba(92,58,28,0.24)", cx, cy + 2, 52, 36);
      // Double anneau elliptique bronze & magma
      ctx.strokeStyle = alive ? `rgba(240,206,130,${(0.68 + 0.24 * p).toFixed(2)})` : "rgba(180,142,88,0.44)";
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(cx, cy + 2, 54, 38, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = alive ? `rgba(255,112,32,${(0.62 + 0.28 * p).toFixed(2)})` : "rgba(156,112,58,0.34)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(cx, cy + 2, 46, 32, 0, 0, Math.PI * 2); ctx.stroke();

      // 12 runes volcaniques (sens horaire)
      const a1 = (t || 0) * (alive ? 0.34 : 0.08);
      for (let i = 0; i < 12; i++) {
        const a = a1 + (i / 12) * Math.PI * 2;
        const rx = cx + Math.cos(a) * 50, ry = cy + 2 + Math.sin(a) * 35;
        fr(ctx, alive ? (i & 1 ? "#ffcf54" : "#f25c19") : "#a07e4a", rx - 2, ry - 2, 4, 4);
        if (alive && i % 3 === 0) fr(ctx, "#fff6c8", rx - 1, ry - 1, 2, 2);
      }

      // Anneau intérieur ardent & 8 glyphes contre-rotatifs
      ctx.strokeStyle = alive ? `rgba(255,180,68,${(0.74 + 0.20 * p).toFixed(2)})` : "rgba(162,126,74,0.36)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx, cy + 2, 32, 22, 0, 0, Math.PI * 2); ctx.stroke();
      const a2 = -(t || 0) * (alive ? 0.54 : 0.10);
      for (let i = 0; i < 8; i++) {
        const a = a2 + (i / 8) * Math.PI * 2;
        fr(ctx, alive ? "#fff08a" : "#8c6e44", cx + Math.cos(a) * 32 - 2, cy + 2 + Math.sin(a) * 22 - 1.5, 4, 3);
      }

      // Étoile volcanique centrale à 8 branches
      ctx.save();
      ctx.translate(cx, cy + 2);
      ctx.scale(1, 0.70);
      ctx.rotate((t || 0) * (alive ? 0.42 : 0.05));
      ctx.strokeStyle = alive ? "#f0ce82" : "rgba(176,142,88,0.45)";
      ctx.lineWidth = 1.8;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = k * (Math.PI / 4) + i * (Math.PI / 2);
          const x = Math.cos(a) * 19, y = Math.sin(a) * 19;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath(); ctx.stroke();
      }
      el(ctx, alive ? "#f25c19" : "#6e4e2a", 0, 0, 7, 7);
      el(ctx, alive ? "#fff4b0" : "#b89658", 0, 0, 3, 3);
      ctx.restore();

      if (alive) {
        drawGlow(ctx, cx, cy, 88, "255,88,20", 0.28 + 0.12 * p);
        drawGlow(ctx, cx, cy, 42, "255,212,96", 0.20 + 0.08 * p);
      } else {
        drawGlow(ctx, cx, cy, 52, "251,191,36", 0.18 + 0.06 * p);
      }
      ctx.restore();
      return true;
    }

    // Seuil Sud propre (bornes bronze sur c=14, 16 + unique chevron doré centré sur c=15)
    if (tile === T_PASSAGE && r === 30) {
      const p = osc(t, 3.6, 0.2);
      if (c === 14 || c === 16) {
        fr(ctx, "#1a1014", c === 14 ? sx + 4 : sx + T - 14, sy + 6, 10, 20);
        fr(ctx, "#4f3634", c === 14 ? sx + 5 : sx + T - 13, sy + 8, 8, 16);
        fr(ctx, "#c8964e", c === 14 ? sx + 4 : sx + T - 14, sy + 6, 10, 3);
        fr(ctx, `rgba(255,158,56,${(0.45 + 0.35 * p).toFixed(2)})`, c === 14 ? sx + 7 : sx + T - 11, sy + 12, 4, 6);
        return true;
      }
      if (c === 15) {
        drawGlow(ctx, sx + 16, sy + 16, 26, "255,148,48", 0.20 + 0.08 * p);
        const oy = Math.sin((t || 0) * 4.2) * 1.4;
        ctx.save();
        ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.strokeStyle = "rgba(24,10,8,0.62)"; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(sx + 10, sy + 13 - oy); ctx.lineTo(sx + 16, sy + 20 - oy); ctx.lineTo(sx + 22, sy + 13 - oy); ctx.stroke();
        ctx.strokeStyle = `rgba(254,240,138,${(0.80 + 0.20 * p).toFixed(2)})`; ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
        return true;
      }
      return true;
    }
    return false;
  }

  /* 8. ATMOSPHÈRE & DRAMATURGIE VIVANTE DE Z7 */
  function drawZ7Atmosphere(rc) {
    const ctx = rc && rc.ctx, s = rc && rc.session;
    if (!ctx || !s) return;
    const camX = rc.camX || 0, camY = rc.camY || 0;
    const W = rc.viewW || rc.VIEW_W || 448, H = rc.viewH || rc.VIEW_H || 352;
    const t = rc.t || 0;
    const lm = s.landmarks || {};
    const alive = isBossAlive(s, null);

    // Monolithe Couronne d'Obsidienne
    if (lm.monolith) {
      drawGlow(ctx, 15.5 * T - camX, 2.2 * T - camY, 130, "255,96,24", 0.24 + 0.08 * osc(t, 2.8, 0.3));
      drawGlow(ctx, 15.5 * T - camX, 2.2 * T - camY, 54, "255,212,96", 0.16 + 0.06 * osc(t, 3.2, 0.9));
    }
    // 2 Grandes Cascades de Lave Nord (+ impacts & panaches d'étincelles)
    if (lm.lavaFalls) {
      for (let i = 0; i < lm.lavaFalls.length; i++) {
        const f = lm.lavaFalls[i];
        const fx = ((f.x0 + f.x1 + 1) * 0.5) * T - camX;
        const fy = (f.yBot + 1.1) * T - camY;
        drawGlow(ctx, fx, fy - 24, 92, "255,108,28", 0.22 + 0.07 * osc(t, 4.0, i * 1.4));
        drawGlow(ctx, fx, fy, 68, "255,196,72", 0.24 + 0.10 * osc(t, 5.2, i * 0.8));
        for (let k = 0; k < 5; k++) {
          const cyc = (t * 0.65 + k * 0.20 + i * 0.3) % 1;
          const ex = fx + Math.sin(cyc * 6.0 + k + i * 2) * 18;
          const ey = fy - cyc * 44;
          fr(ctx, k & 1 ? `rgba(255,240,138,${((1 - cyc) * 0.90).toFixed(2)})` : `rgba(251,146,60,${((1 - cyc) * 0.85).toFixed(2)})`, ex, ey, 2, 2);
        }
      }
    }
    // 12 Braseros
    if (lm.bossBraziers) {
      for (let i = 0; i < lm.bossBraziers.length; i++) {
        const bz = lm.bossBraziers[i];
        const bx = bz.x * T + 16 - camX, by = bz.y * T + 4 - camY;
        if (bx > -50 && by > -50 && bx < W + 50 && by < H + 50) {
          drawGlow(ctx, bx, by, 44, "255,142,40", 0.22 + 0.07 * osc(t, 4.6, i * 0.9));
        }
      }
    }
    // 4 Orbes de Magma + flux de braises vers le boss vivant
    const ax = 15.5 * T - camX, ay = 13.5 * T - camY;
    if (lm.bossOrbs) {
      for (let i = 0; i < lm.bossOrbs.length; i++) {
        const ob = lm.bossOrbs[i];
        const ox = ob.x * T + 16 - camX, oy = ob.y * T - 10 - camY;
        drawGlow(ctx, ox, oy, alive ? 46 : 26, alive ? "255,104,28" : "251,191,36", alive ? 0.24 + 0.08 * osc(t, 3.0, i) : 0.14);
        if (alive) {
          for (let k = 0; k < 3; k++) {
            const p = (t * 0.58 + k * 0.33 + i * 0.18) % 1;
            const px = ox + (ax - ox) * p;
            const py = oy + (ay - oy) * p - Math.sin(p * Math.PI) * 14;
            fr(ctx, k === 0 ? `rgba(255,244,172,${(Math.sin(p * Math.PI) * 0.92).toFixed(2)})` : `rgba(255,132,36,${(Math.sin(p * Math.PI) * 0.88).toFixed(2)})`, px, py, 3, 3);
          }
        }
      }
    }
    // 4 éclats de magma orbitants autour de l'autel du boss vivant
    if (alive) {
      drawGlow(ctx, ax, ay, 240, "255,78,20", 0.12 + 0.04 * osc(t, 2.4, 0.5));
      for (let i = 0; i < 4; i++) {
        const a = t * 1.1 + i * (Math.PI * 0.5);
        const ex = ax + Math.cos(a) * 46, ey = ay + Math.sin(a) * 28 - 4 + Math.sin(t * 3.0 + i) * 2.5;
        drawGlow(ctx, ex, ey, 14, "255,120,32", 0.28);
        ctx.fillStyle = "#f25c19";
        ctx.beginPath(); ctx.moveTo(ex, ey - 6); ctx.lineTo(ex + 3.5, ey); ctx.lineTo(ex, ey + 6); ctx.lineTo(ex - 3.5, ey); ctx.closePath(); ctx.fill();
        fr(ctx, "#fff4b0", ex - 1, ey - 2, 2, 4);
      }
    }
    // Légère vignette volcanique chaude en bord d'écran
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.34, W * 0.5, H * 0.5, Math.max(W, H) * 0.76);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(26,6,8,0.34)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  /* 9. EXPORT PUBLIC BRANCHÉ SUR biome_volcan_buildings.js */
  WE.VOLCAN_BOSS = {
    VERSION: "V8.0-v79m",
    drawGroundTile: drawZ7GroundTile,
    drawGroundDecal() {},
    drawWallTile: drawZ7WallTile,
    drawReliefTile: drawZ7ReliefTile,
    drawAtmosphere: drawZ7Atmosphere
  };
})();
