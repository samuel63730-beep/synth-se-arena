/* ============================================================================
   BIOME 6 — GLACIER : PINÈDE DU BLIZZARD (Z5, v79v Grand Arc)
   Forêt dense de sapins enneigés (38×38) :
   - Grand Lac Gelé stratifié (glace profonde, veines, bulles figées, berges)
   - Grand Pont de Rondins Enneigé (planches cèdre, clous, rambardes, poteaux)
   - Abri du Blizzard en rondins (canvas offscreen 64×48, cheminée, fumée, halo)
   - Massifs de forêt de sapins enneigés (sous-bois, troncs lisière, cimes canopy)
   - Foyer chaleureux de campement & props dédiés (Grand Sapin, cairns, skis, traîneau)
   - Atmosphère : rafales diagonales de blizzard, brume du lac & halo chaud de l'Abri
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = WE.TILE_PX || 32;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;

  const { spr, sprClean, drawGlow, drawShadow, osc, tileHash, isWall, getCell, drawLantern } = GH;

  const P = {
    // Glace du Grand Lac Gelé
    lkDeep: "#14426b", lkMid: "#246694", lkEdge: "#4c96c2", lkHi: "#c7ecff",
    lkCrack: "rgba(218,244,255,0.40)", lkVein: "rgba(10,36,64,0.42)",
    // Neige & ciel
    sn0: "#f4faff", sn1: "#d5e9f8", sn2: "#9fc5e3", snSh: "rgba(26,56,88,0.28)",
    // Bois & rondins
    wd0: "#2b1910", wd1: "#4f311e", wd2: "#734b2e", wd3: "#996944", wdHi: "#bc8a60",
    // Sapins profonds
    pn0: "#0e2a2d", pn1: "#1a4245", pn2: "#285e5f", pn3: "#3a7d79",
    // Toit & pierre
    rf0: "#1e324a", rf1: "#2e4b6b", rf2: "#446a90",
    st0: "#2a3b4d", st1: "#455d75", st2: "#6b859e",
    // Chaleur foyer / fenêtres
    wm0: "#78350f", wm1: "#d97706", wm2: "#fbbf24", wmHi: "#fef08a",
    cryHi: "#e0fbff", cry: "#67e8f9", iron: "#1d2530"
  };

  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
  const el = (ctx, col, x, y, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  const tri = (ctx, col, x1, y1, x2, y2, x3, y3) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); };
  const inBox = (b, c, r) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const findBox = (ls, r, c) => {
    if (!ls) return null;
    for (let i = 0; i < ls.length; i++) if (inBox(ls[i], c, r)) return ls[i];
    return null;
  };
  const isLake = (s, r, c) => {
    const t = getCell(s, r, c);
    return t === T_HAZARD || t === T_BRIDGE;
  };

  // Ouvertures exactes vers Z1 (S), Z3 (O) et Z6 (N) — laissées au fondu de sortie standard
  function isEdgeOpening(s, r, c) {
    if (!s || !s.grid) return false;
    const last = s.grid.length - 1;
    if (r === last && c >= 9 && c <= 11) return true;  // Sud -> Z1 Hameau Boréal
    if (c === 0 && r >= 19 && r <= 21) return true;    // Ouest -> Z3 Crevasses Givrées
    if (r === 0 && c >= 13 && c <= 15) return true;    // Nord -> Z6 Corniche des Aurores
    return false;
  }

  const _idxCache = typeof WeakMap === "function" ? new WeakMap() : null;
  function getPinedeIdx(lm) {
    if (!lm) return null;
    if (_idxCache && _idxCache.has(lm)) return _idxCache.get(lm);
    const props = Object.create(null);
    const arr = lm.pinedeProps || [];
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i];
      if (!it || !Number.isFinite(it.x) || !Number.isFinite(it.y)) continue;
      (props[it.x + "," + it.y] = props[it.x + "," + it.y] || []).push(it);
    }
    const out = { props };
    if (_idxCache) _idxCache.set(lm, out);
    return out;
  }

  /* 1. GRAND LAC GELÉ STRATIFIÉ (T_HAZARD) */
  function drawFrozenLakeTile(ctx, sx, sy, r, c, t, s) {
    const nL = isLake(s, r - 1, c), sL = isLake(s, r + 1, c);
    const wL = isLake(s, r, c - 1), eL = isLake(s, r, c + 1);
    const pos = (!nL && !wL) ? "tl" : (!nL && !eL) ? "tr" : (!sL && !wL) ? "bl" : (!sL && !eL) ? "br"
      : !nL ? "t" : !sL ? "b" : !wL ? "l" : !eL ? "r" : "c";
    const h = tileHash(r, c, 389), p = osc(t, 1.5, r * 0.55 + c * 0.42);
    const deep = nL && sL && wL && eL && isLake(s, r - 2, c) && isLake(s, r + 2, c);

    // Base glace du lac (atlas g6.lake_ice_* + teinte stratifiée)
    if (!spr(ctx, "g6.lake_ice_" + pos, sx, sy, T, T) && !spr(ctx, "g6.lake_ice_c", sx, sy, T, T)) {
      fr(ctx, deep ? P.lkDeep : pos === "c" ? P.lkMid : P.lkEdge, sx, sy, T, T);
    }
    if (deep) fr(ctx, "rgba(14,50,86,0.34)", sx, sy, T, T);
    else if (pos === "c") fr(ctx, "rgba(32,96,144,0.18)", sx, sy, T, T);
    else fr(ctx, "rgba(145,212,246,0.16)", sx, sy, T, T);

    // Fissures & veines fines sous la surface glacée
    if ((h % 4) === 0) {
      ctx.strokeStyle = P.lkCrack; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 4 + (h % 9), sy + 5 + ((h >>> 3) % 7));
      ctx.lineTo(sx + 15 + ((h >>> 2) % 6), sy + 16);
      ctx.lineTo(sx + 25 - (h % 6), sy + 13 + ((h >>> 4) % 9));
      ctx.stroke();
    } else if ((h % 7) === 0 && pos === "c") {
      ctx.strokeStyle = P.lkVein; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 3, sy + 20); ctx.lineTo(sx + 14, sy + 12); ctx.lineTo(sx + 29, sy + 18);
      ctx.stroke();
    }

    // Bulles d'air figées sous la glace
    if ((h % 3) === 0 && nL && sL) {
      const bx = sx + 6 + (h % 18), by = sy + 6 + ((h >>> 5) % 18);
      el(ctx, "rgba(218,244,255,0.28)", bx, by, 2.5, 1.8);
      el(ctx, "rgba(255,255,255,0.42)", bx - 0.5, by - 0.5, 1, 0.7);
      if ((h & 1) === 0) el(ctx, "rgba(205,238,255,0.22)", bx + 6, by + 4, 1.4, 1);
    }

    // Reflets spéculaires lents glissant sur la glace
    if (pos === "c" && p > 0.64) {
      const a = ((p - 0.64) * 0.92).toFixed(2);
      fr(ctx, `rgba(235,250,255,${a})`, sx + 5 + (h % 8), sy + 9 + ((h >>> 4) % 8), 11, 2);
      fr(ctx, `rgba(255,255,255,${a})`, sx + 9 + (h % 6), sy + 13 + ((h >>> 4) % 6), 6, 1);
    }

    // Berges enneigées nettes & tranche de glace
    if (!nL) {
      fr(ctx, P.sn0, sx, sy, T, 3);
      fr(ctx, P.sn1, sx, sy + 3, T, 2);
      fr(ctx, P.lkHi, sx, sy + 5, T, 2);
      fr(ctx, "rgba(18,52,86,0.34)", sx, sy + 7, T, 4);
    }
    if (!sL) {
      fr(ctx, "rgba(18,52,86,0.28)", sx, sy + T - 7, T, 2);
      fr(ctx, P.lkHi, sx, sy + T - 5, T, 2);
      fr(ctx, P.sn1, sx, sy + T - 3, T, 3);
    }
    if (!wL) {
      fr(ctx, P.sn0, sx, sy, 3, T);
      fr(ctx, P.lkHi, sx + 3, sy, 2, T);
      fr(ctx, "rgba(18,52,86,0.22)", sx + 5, sy, 3, T);
    }
    if (!eL) {
      fr(ctx, "rgba(18,52,86,0.22)", sx + T - 8, sy, 3, T);
      fr(ctx, P.lkHi, sx + T - 5, sy, 2, T);
      fr(ctx, P.sn1, sx + T - 3, sy, 3, T);
    }
  }

  /* 2. GRAND PONT DE RONDINS ENNEIGÉ (T_BRIDGE) */
  function drawPinedeBridge(ctx, sx, sy, r, c, t, s) {
    const nHaz = getCell(s, r - 1, c) === T_HAZARD, sHaz = getCell(s, r + 1, c) === T_HAZARD;
    const wBr = getCell(s, r, c - 1) === T_BRIDGE, eBr = getCell(s, r, c + 1) === T_BRIDGE;
    const h = tileHash(r, c, 541);

    // Ombre portée du pont sur la glace
    fr(ctx, "rgba(8,26,48,0.40)", sx, sy + 4, T, T - 3);
    // Longerons de support sous les planches
    fr(ctx, P.wd0, sx, sy + 3, T, 4);
    fr(ctx, P.wd0, sx, sy + T - 7, T, 4);

    // Planches de cèdre verticales enneigées + têtes de clous
    for (let px = 0; px < T; px += 8) {
      const alt = ((px / 8 + c) & 1);
      fr(ctx, P.wd0, sx + px, sy + 2, 8, T - 4);
      fr(ctx, alt ? P.wd3 : P.wd2, sx + px + 1, sy + 3, 6, T - 6);
      fr(ctx, P.wdHi, sx + px + 1, sy + 3, 2, T - 8);
      // Têtes de clous
      fr(ctx, P.iron, sx + px + 3, sy + 7, 2, 2);
      fr(ctx, P.iron, sx + px + 3, sy + T - 9, 2, 2);
      // Traces de neige accumulée sur les bords des planches
      if (((h + px) % 3) !== 0) fr(ctx, P.sn0, sx + px + 1, sy + 3, 6, 3);
      if (sHaz && ((h + px) & 1)) fr(ctx, P.sn1, sx + px + 1, sy + T - 6, 5, 2);
    }

    // Rambardes de rondins enneigées côté Nord & Sud donnant sur la glace
    if (nHaz) {
      fr(ctx, P.wd0, sx, sy, T, 5);
      fr(ctx, P.wd2, sx, sy + 1, T, 3);
      fr(ctx, P.sn0, sx, sy, T, 2);
    }
    if (sHaz) {
      fr(ctx, P.wd0, sx, sy + T - 5, T, 5);
      fr(ctx, P.wd2, sx, sy + T - 4, T, 3);
      fr(ctx, P.sn1, sx, sy + T - 5, T, 1);
    }

    // Poteaux d'ancrage aux extrémités et tous les 4 pas
    const drawPost = (px, py) => {
      fr(ctx, "rgba(186,232,255,0.34)", px - 1, py + 5, 9, 3);
      fr(ctx, P.wd0, px, py, 7, 8);
      fr(ctx, P.wd3, px + 1, py + 1, 5, 6);
      fr(ctx, P.sn0, px + 1, py, 5, 2);
    };
    if (nHaz && (!wBr || c % 4 === 0)) drawPost(sx, sy);
    if (nHaz && (!eBr || (c + 1) % 4 === 0)) drawPost(sx + T - 7, sy);
    if (sHaz && (!wBr || c % 4 === 0)) drawPost(sx, sy + T - 8);
    if (sHaz && (!eBr || (c + 1) % 4 === 0)) drawPost(sx + T - 7, sy + T - 8);

    // Lanternes éventuelles sur la tuile de pont
    const idx = GH.getLmIndex && GH.getLmIndex(s), list = idx && idx.byKey[c + "," + r];
    if (list) {
      for (let i = 0; i < list.length; i++) if (list[i].type === "lanterns") drawLantern(ctx, sx, sy, r, c, t, "glacier_foret");
    }
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s) {
    if (!s || (tile !== T_HAZARD && tile !== T_BRIDGE)) return false;
    const t = (rc && rc.t) || 0;
    drawFrozenLakeTile(ctx, sx, sy, r, c, t, s);
    if (tile === T_BRIDGE) drawPinedeBridge(ctx, sx, sy, r, c, t, s);
    void nb;
    return true;
  }

  /* 3. ABRI DU BLIZZARD (canvas offscreen pixel-art 64×48 = 4×3 tuiles) */
  let _shelterCanvas = null;
  function buildShelterCanvas() {
    if (typeof document === "undefined") return null;
    const cvs = document.createElement("canvas");
    cvs.width = 64; cvs.height = 48;
    const g = cvs.getContext("2d");
    if (!g) return null;
    g.imageSmoothingEnabled = false;
    const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };

    // Ombre au sol & soubassement en pierre
    px(2, 43, 60, 5, P.snSh);
    px(4, 38, 56, 8, P.st0);
    px(5, 39, 54, 6, P.st1);
    for (let x = 6; x < 58; x += 7) px(x, 39, 5, 2, P.st2);

    // Murs en rondins horizontaux crantés
    px(5, 21, 54, 18, P.wd1);
    for (let y = 21; y < 39; y += 4) {
      px(5, y, 54, 1, P.wd0);
      px(5, y + 1, 54, 1, P.wd3);
      px(5, y + 2, 54, 1, P.wd2);
      // Encoches d'angle
      px(3, y + 1, 3, 2, P.wd2);
      px(58, y + 1, 3, 2, P.wd2);
    }

    // Cheminée de pierre à droite
    px(47, 1, 9, 20, P.st0);
    px(48, 2, 7, 18, P.st1);
    for (let y = 4; y < 19; y += 4) px(48, y, 7, 1, P.st2);
    px(46, 0, 11, 3, P.sn0);
    px(48, 0, 7, 2, "#1c222a");

    // Grand toit pentu enneigé avec bardeaux ardoise sous l'avant-toit
    for (let y = 3; y <= 23; y++) {
      const hw = Math.round(9 + ((y - 3) / 20) * 23);
      const lx = 32 - hw, rx = 32 + hw;
      px(lx - 1, y, rx - lx + 2, 1, P.wd0);
      if (y > 19) {
        px(lx, y, rx - lx, 1, P.rf0);
        for (let sx = lx + 1; sx < rx - 2; sx += 5) px(sx, y, 3, 1, (y & 1) ? P.rf2 : P.rf1);
      } else {
        px(lx, y, rx - lx, 1, y < 10 ? P.sn0 : y < 16 ? P.sn1 : P.sn2);
        px(lx, y, 4, 1, P.sn2);
        px(rx - 4, y, 4, 1, P.sn2);
        if (y % 4 === 0) px(lx + 5, y, Math.max(4, rx - lx - 10), 1, P.sn0);
      }
    }
    // Poutre faîtière & liseré de neige ondulant + stalactites
    px(28, 1, 8, 3, P.wd2); px(29, 0, 6, 2, P.sn0);
    for (let x = 2; x < 62; x++) {
      const d = (x * 5 + (x >> 2)) % 4 === 0 ? 2 : (x % 6 < 3 ? 1 : 0);
      px(x, 18, 1, 3 + d, P.sn0);
      if ((x % 8) === 2) { px(x, 21 + d, 2, 1, P.cryHi); px(x, 22 + d, 1, 2 + (x & 1), "#9bd8f7"); }
    }

    // Fenêtre ambrée chaleureuse à gauche
    px(10, 26, 11, 10, P.wd0);
    px(11, 27, 9, 8, P.wm0);
    px(12, 28, 7, 6, P.wm1);
    px(13, 29, 5, 4, P.wm2);
    px(13, 29, 3, 2, P.wmHi);
    px(15, 27, 1, 8, P.wd0);
    px(11, 31, 9, 1, P.wd0);
    px(9, 36, 13, 2, P.sn0);

    // Porche abrité & porte centrale en cèdre
    px(25, 23, 14, 5, P.rf0);
    px(24, 22, 16, 2, P.sn0);
    px(27, 28, 10, 18, P.wd0);
    px(28, 29, 8, 16, P.wd2);
    px(29, 30, 6, 6, P.wd3);
    px(29, 38, 6, 6, P.wd3);
    px(30, 31, 4, 3, P.wm2);
    px(30, 31, 2, 2, P.wmHi);
    px(34, 37, 2, 2, P.wmHi);
    px(26, 44, 12, 3, P.st2);
    // Lanterne suspendue à gauche du porche
    px(24, 28, 3, 4, P.iron);
    px(25, 29, 1, 2, P.wmHi);

    // Petit bûcher de bois rangé sous l'auvent droit
    px(44, 32, 12, 12, P.wd0);
    for (let y = 33; y < 43; y += 3) {
      for (let x = 45; x < 55; x += 3) {
        px(x, y, 2, 2, ((x + y) & 1) ? P.wd3 : P.wd2);
      }
    }
    px(43, 31, 14, 2, P.sn0);
    // Congères aux coins du soubassement
    px(4, 42, 12, 4, P.sn1); px(6, 41, 8, 2, P.sn0);
    px(48, 42, 12, 4, P.sn1); px(50, 41, 8, 2, P.sn0);

    return (_shelterCanvas = cvs);
  }
  const getShelterCanvas = () => _shelterCanvas || buildShelterCanvas();

  function drawShelterWall(ctx, sx, sy, r, c, t, sh) {
    const lx = c - sh.x0, ly = r - sh.y0;
    // Fond neige sous les coins du toit
    fr(ctx, P.sn2, sx, sy, T, T);
    spr(ctx, "g6.snow_0", sx, sy, T, T);
    const cvs = getShelterCanvas();
    if (cvs) {
      const prev = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cvs, lx * 16, ly * 16, 16, 16, sx, sy, T, T);
      ctx.imageSmoothingEnabled = prev;
    } else {
      fr(ctx, ly === 0 ? P.sn0 : P.wd2, sx, sy, T, T);
    }
    // Halo ambré fenêtre (tuile lx=0..1, ly=1..2) & lanterne porche (lx=1, ly=1..2)
    const p = osc(t, 4.2, 0.5);
    if (lx === 0 && ly === 2) drawGlow(ctx, sx + 28, sy + 12, 18 + p * 3, "255,190,78", 0.24 + 0.08 * p);
    if (lx === 1 && ly === 1) drawGlow(ctx, sx + 16, sy + 26, 14 + p * 2, "255,210,104", 0.20 + 0.07 * p);
    // Volutes de fumée diagonales au vent au-dessus de la cheminée (lx=3, ly=0)
    if (lx === 3 && ly === 0) {
      for (let i = 0; i < 4; i++) {
        const ph = ((t || 0) * 0.65 + i * 0.25) % 1;
        const fx = sx + 6 + ph * 22 + Math.sin(ph * 5 + i) * 3;
        const fy = sy - 2 - ph * 24;
        const a = (1 - ph) * 0.42;
        el(ctx, `rgba(232,240,248,${a.toFixed(2)})`, fx, fy, 4 + ph * 5, 3 + ph * 3.5);
      }
    }
    return true;
  }

  /* 4. MASSIFS DE FORÊT DE SAPINS ENNEIGÉS (T_WALL hors cliffHeights et shelterBuilding) */
  function drawForestWallTile(ctx, sx, sy, r, c, s) {
    const h = tileHash(r, c, 761);
    const wn = isWall(s, r - 1, c), ws = isWall(s, r + 1, c);
    const ww = isWall(s, r, c - 1), we = isWall(s, r, c + 1);

    // Sous-bois neigeux ombragé
    fr(ctx, P.pn0, sx, sy, T, T);
    if (!ws) {
      fr(ctx, P.sn2, sx, sy + T - 10, T, 10);
      fr(ctx, P.sn1, sx, sy + T - 5, T, 5);
      // Troncs de cèdre ancrés dans la neige
      fr(ctx, P.wd0, sx + 6, sy + T - 14, 5, 11);
      fr(ctx, P.wd2, sx + 7, sy + T - 14, 3, 10);
      fr(ctx, P.wd0, sx + 21, sy + T - 13, 5, 10);
      fr(ctx, P.wd2, sx + 22, sy + T - 13, 3, 9);
      fr(ctx, P.sn0, sx + 2, sy + T - 4, 12, 3);
      fr(ctx, P.sn0, sx + 18, sy + T - 4, 12, 3);
    }

    // Couche de sapins dense avec sprite atlas ou silhouette vectorielle riche
    const sprKey = ((h % 3) === 0) ? ("g6.pine_lg_" + "abcd"[h % 4]) : ("g6.pine_round_" + "abcdef"[h % 6]);
    const ox = ((h >>> 2) % 7) - 3, oy = ((h >>> 5) % 5) - 2;
    if (!sprClean(ctx, sprKey, sx - 6 + ox, sy - 10 + oy, 44, 44)) {
      tri(ctx, P.pn1, sx + 16, sy - 6, sx + 30, sy + 20, sx + 2, sy + 20);
      tri(ctx, P.pn2, sx + 16, sy - 2, sx + 26, sy + 14, sx + 6, sy + 14);
      tri(ctx, P.sn1, sx + 16, sy - 6, sx + 23, sy + 6, sx + 9, sy + 6);
    }
    // Touches supplémentaires d'ombre/neige pour fondre le sous-bois sans couture
    if (wn && ws && ww && we) {
      fr(ctx, "rgba(10,30,36,0.28)", sx, sy, T, T);
      tri(ctx, P.pn2, sx + 16 + ox, sy + 1, sx + 26 + ox, sy + 18, sx + 6 + ox, sy + 18);
      tri(ctx, P.sn1, sx + 16 + ox, sy + 1, sx + 22 + ox, sy + 9, sx + 10 + ox, sy + 9);
    }
    if (!wn) {
      fr(ctx, "rgba(235,248,255,0.24)", sx, sy, T, 2);
      tri(ctx, P.sn0, sx + 16, sy - 3, sx + 22, sy + 5, sx + 10, sy + 5);
    }
    if (!ww) fr(ctx, "rgba(220,240,255,0.20)", sx, sy, 2, T);
    if (!we) fr(ctx, "rgba(10,26,34,0.38)", sx + T - 2, sy, 2, T);
    return true;
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c)) return false;
    const lm = s.landmarks || {};
    if (lm.shelterBuilding && inBox(lm.shelterBuilding, c, r)) {
      return drawShelterWall(ctx, sx, sy, r, c, t, lm.shelterBuilding);
    }
    if (findBox(lm.cliffHeights, r, c)) return false; // Falaises Nord/SW laissées à g6.scliff*
    void nW; void sW; void wW; void eW;
    return drawForestWallTile(ctx, sx, sy, r, c, s);
  }

  function drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    if (!s || isEdgeOpening(s, r, c)) return false;
    const lm = s.landmarks || {};
    const sh = lm.shelterBuilding;
    // Crête neigeuse supérieure quand le joueur passe juste derrière l'Abri du Blizzard
    if (sh && c >= sh.x0 && c <= sh.x1 && r === sh.y0) {
      fr(ctx, P.sn0, sx + 1, sy - 3, T - 2, 5);
      fr(ctx, P.sn1, sx, sy + 2, T, 2);
      return false;
    }
    // Sommets de sapins enneigés sur les falaises hautes (h >= 3)
    const cb = findBox(lm.cliffHeights, r, c);
    if (cb) {
      if (cb.h >= 3 && !isWall(s, r - 1, c) && isWall(s, r + 1, c) && (tileHash(r, c, 787) % 3) === 0) {
        tri(ctx, P.pn1, sx + 6, sy + 3, sx + 16, sy - 11, sx + 26, sy + 3);
        tri(ctx, P.sn0, sx + 10, sy - 1, sx + 16, sy - 11, sx + 22, sy - 1);
      }
      return false;
    }
    // Cimes enneigées dépassant quand le joueur passe derrière la lisière Nord d'un massif
    if (!isWall(s, r - 1, c) && isWall(s, r + 1, c)) {
      const ox = (tileHash(r, c, 797) % 7) - 3;
      tri(ctx, P.pn1, sx + 5 + ox, sy + 4, sx + 16 + ox, sy - 12, sx + 27 + ox, sy + 4);
      tri(ctx, P.sn0, sx + 9 + ox, sy - 1, sx + 16 + ox, sy - 12, sx + 23 + ox, sy - 1);
    }
    void t; void nW; void sW; void wW; void eW;
    return false;
  }

  /* 5. FOYER CHALEUREUX & PROPS DÉDIÉS À LA PINÈDE */
  function drawCampHearth(ctx, sx, sy, t) {
    const cx = sx + 16, cy = sy + 18, p = osc(t, 6.4, 0.4);
    // Neige fondue autour du foyer
    el(ctx, "rgba(74,60,52,0.38)", cx, cy, 18, 12);
    el(ctx, "rgba(42,30,24,0.45)", cx, cy, 12, 8);
    // Bancs de rondins visuels à gauche et à droite (100% marchable)
    fr(ctx, P.wd0, sx - 12, sy + 14, 12, 6); fr(ctx, P.wd2, sx - 11, sy + 15, 10, 4); fr(ctx, P.sn0, sx - 11, sy + 14, 10, 1);
    fr(ctx, P.wd0, sx + 32, sy + 14, 12, 6); fr(ctx, P.wd2, sx + 33, sy + 15, 10, 4); fr(ctx, P.sn0, sx + 33, sy + 14, 10, 1);
    // Cercle de pierres givrées
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4);
      el(ctx, (i & 1) ? P.st1 : P.st2, cx + Math.cos(a) * 10, cy + Math.sin(a) * 6.5, 3, 2.2);
    }
    // Bûches croisées & braises
    fr(ctx, P.wd0, cx - 7, cy - 2, 14, 4);
    fr(ctx, "#7c2d12", cx - 5, cy - 2, 10, 3);
    // Flammes dansantes
    const fh = 9 + p * 4;
    tri(ctx, "#f97316", cx - 6, cy, cx + Math.sin(t * 9) * 1.5, cy - fh, cx + 6, cy);
    tri(ctx, "#fde047", cx - 3.5, cy - 1, cx - Math.sin(t * 11) * 1, cy - fh * 0.68, cx + 3.5, cy - 1);
    drawGlow(ctx, cx, cy - 4, 38 + p * 8, "255,172,72", 0.24 + 0.08 * p);
  }

  function drawPinedeProp(ctx, sx, sy, r, c, t, it) {
    const k = it && it.kind;
    if (k === "giant_pine") {
      const p = osc(t, 2.0, 0.7);
      drawShadow(ctx, sx + 16, sy + 28, 22, 8, 0.36);
      drawGlow(ctx, sx + 16, sy + 2, 34, "103,232,249", 0.14 + 0.06 * p);
      // Tronc massif
      fr(ctx, P.wd0, sx + 10, sy + 12, 12, 18);
      fr(ctx, P.wd2, sx + 12, sy + 12, 8, 17);
      fr(ctx, P.wdHi, sx + 13, sy + 12, 2, 16);
      // Couronne majestueuse à 4 étages chargée de neige
      const tiers = [
        { y: 18, w: 30, h: 18 }, { y: 8, w: 24, h: 16 },
        { y: -2, w: 18, h: 15 }, { y: -12, w: 12, h: 14 }
      ];
      for (let i = 0; i < tiers.length; i++) {
        const tr = tiers[i];
        tri(ctx, P.pn0, sx + 16 - tr.w, sy + tr.y, sx + 16, sy + tr.y - tr.h, sx + 16 + tr.w, sy + tr.y);
        tri(ctx, P.pn2, sx + 16 - tr.w + 3, sy + tr.y - 1, sx + 16, sy + tr.y - tr.h + 1, sx + 16 + tr.w - 3, sy + tr.y - 1);
        tri(ctx, P.sn1, sx + 16 - tr.w * 0.72, sy + tr.y - tr.h * 0.35, sx + 16, sy + tr.y - tr.h, sx + 16 + tr.w * 0.72, sy + tr.y - tr.h * 0.35);
        tri(ctx, P.sn0, sx + 16 - tr.w * 0.48, sy + tr.y - tr.h * 0.52, sx + 16, sy + tr.y - tr.h, sx + 16 + tr.w * 0.48, sy + tr.y - tr.h * 0.52);
      }
      // Éclats de givre cyan scintillants
      for (let i = 0; i < 4; i++) {
        const a = t * 1.4 + i * 1.57;
        const gx = sx + 16 + Math.cos(a) * (10 + i * 3), gy = sy - 8 + i * 7 + Math.sin(a * 1.3) * 2;
        fr(ctx, `rgba(165,243,252,${(0.42 + 0.42 * osc(t, 3.5, i)).toFixed(2)})`, gx, gy, 2, 2);
      }
    } else if (k === "wood_chop") {
      drawShadow(ctx, sx + 16, sy + 26, 10, 4, 0.28);
      el(ctx, P.wd0, sx + 16, sy + 23, 8, 4.5);
      fr(ctx, P.wd2, sx + 8, sy + 14, 16, 9);
      el(ctx, P.wdHi, sx + 16, sy + 14, 8, 4);
      // Hache plantée dans le billot
      fr(ctx, "#94a3b8", sx + 14, sy + 6, 6, 7);
      fr(ctx, "#e2e8f0", sx + 14, sy + 6, 2, 7);
      fr(ctx, P.wd3, sx + 18, sy + 1, 2, 13);
      fr(ctx, P.sn0, sx + 9, sy + 23, 5, 2);
    } else if (k === "skis_rack") {
      drawShadow(ctx, sx + 16, sy + 27, 10, 3.5, 0.26);
      // Congère + paire de skis croisés + bâtons
      el(ctx, P.sn1, sx + 16, sy + 25, 11, 4.5);
      ctx.save(); ctx.strokeStyle = "#b91c3c"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx + 10, sy + 26); ctx.lineTo(sx + 14, sy + 4); ctx.stroke();
      ctx.strokeStyle = "#1d4ed8";
      ctx.beginPath(); ctx.moveTo(sx + 21, sy + 26); ctx.lineTo(sx + 18, sy + 5); ctx.stroke();
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(sx + 7, sy + 25); ctx.lineTo(sx + 9, sy + 9); ctx.moveTo(sx + 24, sy + 25); ctx.lineTo(sx + 22, sy + 9); ctx.stroke();
      ctx.restore();
    } else if (k === "snow_sled") {
      drawShadow(ctx, sx + 16, sy + 26, 14, 4.5, 0.28);
      fr(ctx, P.wd0, sx + 3, sy + 23, 25, 3);
      fr(ctx, P.wd3, sx + 3, sy + 22, 22, 2);
      fr(ctx, P.wd0, sx + 25, sy + 19, 3, 5);
      fr(ctx, P.wd2, sx + 5, sy + 15, 19, 8);
      fr(ctx, "#d97706", sx + 6, sy + 11, 8, 5);
      fr(ctx, "#0ea5e9", sx + 15, sy + 12, 7, 4);
      fr(ctx, P.sn0, sx + 6, sy + 10, 8, 2);
    } else if (k === "trail_cairn") {
      const fl = Math.sin((t || 0) * 4.5 + c) * 2.2;
      drawShadow(ctx, sx + 16, sy + 27, 8, 3.2, 0.26);
      el(ctx, P.st0, sx + 16, sy + 23, 7, 4); el(ctx, P.st2, sx + 15, sy + 22, 5.5, 2.8);
      el(ctx, P.st1, sx + 16, sy + 17, 5, 3.2); el(ctx, P.sn0, sx + 15, sy + 14, 4.5, 2);
      fr(ctx, P.wd0, sx + 15, sy + 3, 2, 12);
      tri(ctx, "#f59e0b", sx + 17, sy + 3, sx + 26 + fl, sy + 6, sx + 17, sy + 9);
    } else if (k === "frozen_reed") {
      const sw = Math.sin((t || 0) * 2.6 + c * 0.9 + r * 0.4) * 1.6;
      ctx.save(); ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const bx = sx + 7 + i * 6;
        ctx.strokeStyle = (i & 1) ? "#6489a3" : "#b8dcf2";
        ctx.beginPath(); ctx.moveTo(bx, sy + 26); ctx.lineTo(bx + sw, sy + 11 + (i % 2) * 3); ctx.stroke();
        fr(ctx, P.sn0, bx + sw - 1, sy + 10 + (i % 2) * 3, 3, 2);
      }
      ctx.restore();
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s) {
    if (!s || tile === T_WALL || tile === T_HAZARD || tile === T_BRIDGE) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {}, sh = lm.shelterBuilding;
    // Lèvre neigeuse surplombant le bord Nord du Grand Lac Gelé
    if (getCell(s, r + 1, c) === T_HAZARD) {
      fr(ctx, "rgba(244,250,255,0.68)", sx, sy + T - 3, T, 3);
      fr(ctx, "rgba(28,68,108,0.32)", sx, sy + T - 1, T, 1);
    }
    // Foyer chaleureux de l'Abri du Blizzard
    if (sh && c === sh.hearthX && r === sh.hearthY) drawCampHearth(ctx, sx, sy, t);
    // Props dédiés
    const idx = getPinedeIdx(lm), list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) drawPinedeProp(ctx, sx, sy, r, c, t, list[i]);
    void tile;
    return false;
  }

  /* 6. ATMOSPHÈRE : RAFALES DE BLIZZARD, BRUME DU LAC & HALO DE L'ABRI */
  function drawAtmosphere(rc) {
    const ctx = rc && rc.ctx, s = rc && rc.session;
    if (!ctx || !s) return;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const camX = rc.camX || 0, camY = rc.camY || 0, t = rc.t || 0, lm = s.landmarks || {};

    ctx.save();
    // Brume glacée douce rasant la surface du Grand Lac Gelé
    const lk = lm.frozenLake;
    if (lk) {
      const lx = (lk.cx + 0.5) * T - camX, ly = (lk.cy + 0.5) * T - camY;
      for (let i = -1; i <= 1; i++) {
        const mx = lx + i * 74 + Math.sin(t * 0.55 + i) * 18;
        const my = ly + Math.cos(t * 0.4 + i * 1.4) * 14;
        if (mx < -110 || mx > w + 110 || my < -110 || my > h + 110) continue;
        drawGlow(ctx, mx, my, 82, "196,232,255", 0.08 + 0.03 * osc(t, 1.3, i));
      }
    }

    // Halo chaleureux ambré contrastant autour de l'Abri du Blizzard & flammèches
    const sh = lm.shelterBuilding;
    if (sh) {
      const hx = (sh.hearthX + 0.5) * T - camX, hy = (sh.hearthY + 0.5) * T - camY;
      if (hx > -140 && hx < w + 140 && hy > -140 && hy < h + 140) {
        drawGlow(ctx, hx, hy - 14, 124, "255,176,84", 0.11 + 0.04 * osc(t, 2.8, 0.2));
        for (let i = 0; i < 5; i++) {
          const ph = (t * 0.8 + i * 0.2) % 1;
          const ex = hx + Math.sin(t * 3 + i * 1.9) * 8 + ph * 12;
          const ey = hy - 4 - ph * 38;
          fr(ctx, `rgba(255,212,118,${((1 - ph) * 0.78).toFixed(2)})`, ex, ey, 2, 2);
        }
      }
    }

    // Rafales diagonales de blizzard (poudrerie vive mais lisible)
    ctx.strokeStyle = "rgba(236,248,255,0.18)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const sd = (i * 2654435761) >>> 0;
      const spd = 128 + (i % 4) * 32;
      const px = (((sd % w) + t * spd - camX * 0.45) % (w + 140) + (w + 140)) % (w + 140) - 70;
      const py = ((((sd >>> 11) % h) + t * (spd * 0.28) - camY * 0.25) % (h + 80) + (h + 80)) % (h + 80) - 40;
      const len = 18 + (i % 3) * 14;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + len, py + len * 0.26); ctx.stroke();
    }
    ctx.restore();
  }

  WE.GLACIER_PINEDE = {
    VERSION: "V8.0-v79v",
    drawGroundTile,
    drawGroundDecal,
    drawWallTile,
    drawWallCanopy,
    drawAtmosphere
  };
})();
