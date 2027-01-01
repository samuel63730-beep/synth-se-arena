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

  const T = (window.MapEngine && window.MapEngine.CONSTANTS && window.MapEngine.CONSTANTS.TILE_PX) || 32;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4;
  const T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5;

  const { spr, sprClean, ready, drawGlow, drawShadow, osc, tileHash, isWall, getCell, drawLantern } = GH;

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

  /* 1. GRAND LAC GELÉ STRATIFIÉ (T_HAZARD) — rivages arrondis & raccords neige */
  function traceRoundedLake(ctx, sx, sy, inset, rad, n, s, w, e) {
    const x0 = sx + (w ? 0 : inset), y0 = sy + (n ? 0 : inset);
    const x1 = sx + T - (e ? 0 : inset), y1 = sy + T - (s ? 0 : inset);
    const rTL = (!n && !w) ? rad : 0, rTR = (!n && !e) ? rad : 0;
    const rBR = (!s && !e) ? rad : 0, rBL = (!s && !w) ? rad : 0;
    ctx.beginPath();
    ctx.moveTo(x0 + rTL, y0); ctx.lineTo(x1 - rTR, y0);
    if (rTR) ctx.quadraticCurveTo(x1, y0, x1, y0 + rTR);
    ctx.lineTo(x1, y1 - rBR);
    if (rBR) ctx.quadraticCurveTo(x1, y1, x1 - rBR, y1);
    ctx.lineTo(x0 + rBL, y1);
    if (rBL) ctx.quadraticCurveTo(x0, y1, x0, y1 - rBL);
    ctx.lineTo(x0, y0 + rTL);
    if (rTL) ctx.quadraticCurveTo(x0, y0, x0 + rTL, y0);
    ctx.closePath();
  }
  function strokeLakeEdges(ctx, sx, sy, inset, rad, n, s, w, e) {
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
  function drawConcaveSnow(ctx, sx, sy, cx, cy, a0, a1) {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, 8, a0, a1); ctx.closePath(); ctx.clip();
    if (!spr(ctx, "g6.snow_0", sx, sy, T, T)) fr(ctx, P.sn0, sx, sy, T, T);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = "rgba(232,248,255,0.82)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 7.5, a0, a1); ctx.stroke();
    ctx.restore();
  }
  function drawFrozenLakeTile(ctx, sx, sy, r, c, t, s, isBridge) {
    if (isBridge) {
      if (!spr(ctx, "g6.lake_ice_c", sx, sy, T, T)) fr(ctx, P.lkMid, sx, sy, T, T);
      fr(ctx, "rgba(24,72,114,0.18)", sx, sy, T, T);
      return;
    }
    const nL = isLake(s, r - 1, c), sL = isLake(s, r + 1, c);
    const wL = isLake(s, r, c - 1), eL = isLake(s, r, c + 1);
    const nwL = isLake(s, r - 1, c - 1), neL = isLake(s, r - 1, c + 1);
    const swL = isLake(s, r + 1, c - 1), seL = isLake(s, r + 1, c + 1);
    const isShore = !nL || !sL || !wL || !eL;
    const deep = nL && sL && wL && eL && isLake(s, r - 2, c) && isLake(s, r + 2, c);
    const h = tileHash(r, c, 389), p = osc(t, 1.5, r * 0.55 + c * 0.42);
    if (isShore) {
      if (!spr(ctx, "g6.snow_0", sx, sy, T, T)) fr(ctx, P.sn0, sx, sy, T, T);
    }
    ctx.save();
    if (isShore) { traceRoundedLake(ctx, sx, sy, 3, 10, nL, sL, wL, eL); ctx.clip(); }
    if (!spr(ctx, "g6.lake_ice_c", sx, sy, T, T)) {
      fr(ctx, deep ? P.lkDeep : !isShore ? P.lkMid : P.lkEdge, sx, sy, T, T);
    }
    if (deep) fr(ctx, "rgba(14,50,86,0.30)", sx, sy, T, T);
    else if (!isShore) fr(ctx, "rgba(28,86,134,0.16)", sx, sy, T, T);
    else fr(ctx, "rgba(176,228,255,0.14)", sx, sy, T, T);

    if ((h % 4) === 0) {
      ctx.strokeStyle = P.lkCrack; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 4 + (h % 9), sy + 5 + ((h >>> 3) % 7));
      ctx.lineTo(sx + 15 + ((h >>> 2) % 6), sy + 16);
      ctx.lineTo(sx + 25 - (h % 6), sy + 13 + ((h >>> 4) % 9));
      ctx.stroke();
    } else if ((h % 7) === 0 && !isShore) {
      ctx.strokeStyle = P.lkVein; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx + 3, sy + 20); ctx.lineTo(sx + 14, sy + 12); ctx.lineTo(sx + 29, sy + 18);
      ctx.stroke();
    }
    if ((h % 3) === 0 && nL && sL) {
      const bx = sx + 6 + (h % 18), by = sy + 6 + ((h >>> 5) % 18);
      el(ctx, "rgba(218,244,255,0.28)", bx, by, 2.5, 1.8);
      el(ctx, "rgba(255,255,255,0.42)", bx - 0.5, by - 0.5, 1, 0.7);
      if ((h & 1) === 0) el(ctx, "rgba(205,238,255,0.22)", bx + 6, by + 4, 1.4, 1);
    }
    if (!isShore && p > 0.64) {
      const a = ((p - 0.64) * 0.92).toFixed(2);
      fr(ctx, `rgba(235,250,255,${a})`, sx + 5 + (h % 8), sy + 9 + ((h >>> 4) % 8), 11, 2);
      fr(ctx, `rgba(255,255,255,${a})`, sx + 9 + (h % 6), sy + 13 + ((h >>> 4) % 6), 6, 1);
    }
    if (!nL) {
      fr(ctx, "rgba(18,52,86,0.22)", sx, sy + 3, T, 3);
      fr(ctx, "rgba(232,248,255,0.52)", sx, sy + 3, T, 1);
    }
    ctx.restore();
    if (isShore) {
      ctx.save();
      ctx.strokeStyle = "rgba(116,166,204,0.32)"; ctx.lineWidth = 3.5;
      strokeLakeEdges(ctx, sx, sy, 3, 10, nL, sL, wL, eL);
      ctx.strokeStyle = "rgba(236,249,255,0.88)"; ctx.lineWidth = 2;
      strokeLakeEdges(ctx, sx, sy, 3, 10, nL, sL, wL, eL);
      ctx.restore();
    }
    if (nL && wL && !nwL) drawConcaveSnow(ctx, sx, sy, sx, sy, 0, Math.PI * 0.5);
    if (nL && eL && !neL) drawConcaveSnow(ctx, sx, sy, sx + T, sy, Math.PI * 0.5, Math.PI);
    if (sL && eL && !seL) drawConcaveSnow(ctx, sx, sy, sx + T, sy + T, Math.PI, Math.PI * 1.5);
    if (sL && wL && !swL) drawConcaveSnow(ctx, sx, sy, sx, sy + T, Math.PI * 1.5, Math.PI * 2);
  }

  /* 2. GRAND PONT DE RONDINS ENNEIGÉ (T_BRIDGE — vraies tuiles d'hiver) */
  function drawPinedeBridge(ctx, sx, sy, r, c, t, s) {
    const nBr = getCell(s, r - 1, c) === T_BRIDGE, sBr = getCell(s, r + 1, c) === T_BRIDGE;
    const wBr = getCell(s, r, c - 1) === T_BRIDGE, eBr = getCell(s, r, c + 1) === T_BRIDGE;
    const nHaz = getCell(s, r - 1, c) === T_HAZARD, sHaz = getCell(s, r + 1, c) === T_HAZARD;
    if (GH.drawTileBridge) GH.drawTileBridge(ctx, sx, sy, r, c, { horiz: true, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz: false, eHaz: false });
    else fr(ctx, P.wd2, sx, sy, T, T);
    const idx = GH.getLmIndex && GH.getLmIndex(s), list = idx && idx.byKey[c + "," + r];
    if (list) {
      for (let i = 0; i < list.length; i++) if (list[i].type === "lanterns") drawLantern(ctx, sx, sy, r, c, t, "glacier_foret");
    }
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s) {
    if (!s) return false;
    if (tile === T_WALL && !isEdgeOpening(s, r, c)) {
      const lm = s.landmarks || {};
      if (!(lm.shelterBuilding && inBox(lm.shelterBuilding, c, r)) && !findBox(lm.cliffHeights, r, c)) {
        const isInner = isWall(s, r - 1, c) && isWall(s, r + 1, c) && isWall(s, r, c - 1) && isWall(s, r, c + 1);
        if (isInner) fr(ctx, "#2a648c", sx, sy, T, T);
        else if (!spr(ctx, "g6.snow_0", sx, sy, T, T)) fr(ctx, P.sn1, sx, sy, T, T);
        return true;
      }
    }
    if (tile !== T_HAZARD && tile !== T_BRIDGE) return false;
    const t = (rc && rc.t) || 0;
    drawFrozenLakeTile(ctx, sx, sy, r, c, t, s, tile === T_BRIDGE);
    if (tile === T_BRIDGE) drawPinedeBridge(ctx, sx, sy, r, c, t, s);
    void nb;
    return true;
  }

  /* 3. ABRI DU BLIZZARD (128×112 = 4×3 tuiles + faîte 16px, vraie tuile g6.cabin_slate_e) */
  let _shelterCanvas = null;
  function buildShelterCanvas() {
    if (typeof document === "undefined" || !(ready && ready("g6.cabin_slate_e"))) return null;
    const cvs = document.createElement("canvas");
    cvs.width = 128; cvs.height = 112;
    const g = cvs.getContext("2d");
    if (!g) return null;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 128, 112);

    // Ombre douce au sol
    g.fillStyle = P.snSh;
    g.beginPath(); g.ellipse(64, 108, 60, 4, 0, 0, Math.PI * 2); g.fill();
    // Vrai chalet en rondins enneigé à toit ardoise (fd_winter_village)
    if (!spr(g, "g6.cabin_slate_e", 0, 0, 128, 110)) return null;
    // Léger glacis ambré chaud sur la fenêtre droite
    g.fillStyle = "rgba(255,196,82,0.34)";
    g.fillRect(106, 86, 14, 14);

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
      if (ly === 0) ctx.drawImage(cvs, lx * 32, 0, 32, 48, sx, sy - 16, T, 48);
      else if (ly === 1) ctx.drawImage(cvs, lx * 32, 48, 32, 32, sx, sy, T, T);
      else ctx.drawImage(cvs, lx * 32, 80, 32, 32, sx, sy, T, T);
      ctx.imageSmoothingEnabled = prev;
    } else {
      fr(ctx, ly === 0 ? P.sn0 : P.wd2, sx, sy, T, T);
    }
    // Halos ambrés fenêtre droite (lx=3, ly=2) & seuil (lx=1, ly=2)
    const p = osc(t, 4.2, 0.5);
    if (lx === 3 && ly === 2) drawGlow(ctx, sx + 16, sy + 14, 18 + p * 3, "255,190,78", 0.24 + 0.08 * p);
    if (lx === 1 && ly === 2) drawGlow(ctx, sx + 24, sy + 18, 15 + p * 2, "255,210,104", 0.20 + 0.07 * p);
    // Volutes de fumée diagonales au-dessus de la double cheminée droite (lx=3, ly=0)
    if (lx === 3 && ly === 0) {
      for (let i = 0; i < 4; i++) {
        const ph = ((t || 0) * 0.65 + i * 0.25) % 1;
        const fx = sx + 12 + ph * 22 + Math.sin(ph * 5 + i) * 3;
        const fy = sy + 4 - ph * 24;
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
    const isInner = wn && ws && ww && we;

    if (!isInner) {
      // Lisière forestière : fond peint en Passe 1 (0 coupure sur les cimes voisines)
      const ox = ((r & 1) ? 4 : -4) + ((h % 5) - 2);
      const oy = (((h >>> 3) % 5) - 2);
      if (!ws && h % 5 === 0) {
        drawShadow(ctx, sx + 16 + ox * 0.4, sy + 27, 9, 4, 0.24);
        sprClean(ctx, "g6.pine_sm_" + ((h & 1) ? "a" : "b"), sx + 2 + ox, sy - 8 + oy, 28, 40);
      } else if (h % 3 === 0) {
        drawShadow(ctx, sx + 16 + ox * 0.4, sy + 28, 15, 5.5, 0.26);
        sprClean(ctx, "g6.pine_lg_" + "abcd"[h & 3], sx - 8 + ox, sy - 16 + oy, 48, 48);
      } else {
        drawShadow(ctx, sx + 16 + ox * 0.4, sy + 28, 14, 5, 0.25);
        sprClean(ctx, "g6.pine_round_" + "abcd"[h & 3], sx - 6 + ox, sy - 12 + oy, 44, 44);
      }
      return true;
    }

    // Intérieur profond : fond peint en Passe 1 + canopée dense et régulière
    const ox = ((r & 1) ? 5 : -5) + ((h % 5) - 2);
    const oy = ((h >>> 3) % 5) - 4;
    if ((h & 1) === 0) sprClean(ctx, "g6.pine_lg_" + "abcd"[h & 3], sx - 11 + ox, sy - 18 + oy, 54, 54);
    else sprClean(ctx, "g6.pine_round_" + "abcd"[h & 3], sx - 8 + ox, sy - 14 + oy, 48, 48);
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
      const cvs = getShelterCanvas();
      if (cvs) {
        const prev = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cvs, (c - sh.x0) * 32, 0, 32, 20, sx, sy - 16, T, 20);
        ctx.imageSmoothingEnabled = prev;
      } else {
        fr(ctx, P.sn0, sx + 1, sy - 3, T - 2, 5);
        fr(ctx, P.sn1, sx, sy + 2, T, 2);
      }
      return false;
    }
    void t; void nW; void sW; void wW; void eW;
    return false;
  }

  /* 5. PROPS DÉDIÉS À LA PINÈDE (100 % vraies tuiles) */
  function drawPinedeProp(ctx, sx, sy, r, c, t, it) {
    const k = it && it.kind;
    if (k === "giant_pine") {
      const p = osc(t, 2.0, 0.7);
      drawShadow(ctx, sx + 16, sy + 28, 22, 8, 0.34);
      drawGlow(ctx, sx + 16, sy, 34, "103,232,249", 0.14 + 0.06 * p);
      sprClean(ctx, "g6.pine_lg_a", sx - 18, sy - 38, 68, 68);
    } else if (k === "wood_chop") {
      drawShadow(ctx, sx + 16, sy + 24, 13, 4.5, 0.24);
      sprClean(ctx, "g6.stump_snow", sx - 2, sy + 8, 36, 18);
    } else if (k === "skis_rack") {
      drawShadow(ctx, sx + 16, sy + 27, 10, 3.5, 0.26);
      sprClean(ctx, "g6.firewood", sx + 2, sy - 10, 28, 40);
    } else if (k === "snow_sled") {
      drawShadow(ctx, sx + 16, sy + 27, 12, 4.5, 0.28);
      sprClean(ctx, "g6.crate_snow_b", sx, sy + 6, 32, 24);
    } else if (k === "frozen_reed") {
      sprClean(ctx, "g6.flower_" + ((r + c) % 6), sx + 6, sy - 4, 20, 32);
    }
  }

  function drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s) {
    if (!s || tile === T_WALL || tile === T_HAZARD || tile === T_BRIDGE) return false;
    const t = (rc && rc.t) || 0, lm = s.landmarks || {};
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

  function drawSolidProp(ctx, sx, sy, r, c, t, s) {
    if (!s) return false;
    if (getCell(s, r + 1, c) === T_HAZARD) {
      fr(ctx, "rgba(244,250,255,0.68)", sx, sy + T - 3, T, 3);
      fr(ctx, "rgba(28,68,108,0.32)", sx, sy + T - 1, T, 1);
    }
    const idx = getPinedeIdx(s.landmarks), list = idx && idx.props[c + "," + r];
    if (list) for (let i = 0; i < list.length; i++) if (list[i].kind !== "frozen_reed") drawPinedeProp(ctx, sx, sy, r, c, t, list[i]);
    return true;
  }

  WE.GLACIER_PINEDE = {
    VERSION: "V8.0-v81l",
    drawGroundTile,
    drawGroundDecal,
    drawSolidProp,
    drawWallTile,
    drawWallCanopy,
    drawAtmosphere
  };
})();
