/* ============================================================================
   BIOME 6 — GLACIER : INTÉRIEUR REFUGE BORÉAL (Z8, v79s Grand Arc)
   Intérieur chaleureux du Grand Chalet (22×22), aligné sur la façade Z1 :
   - Murs périphériques 100 % coordonnées-pilotés (jamais cassés par le mobilier)
   - Salle du Foyer & Cuisine/Garde-manger, Banquet, Cabinet des Cartes Polaires,
     Dortoir du Refuge, et 3 habitants solides (Freya, Torvald, Halvar)
   - Mobilier découpé par tranche (dx, dy) pour un Y-sorting parfait sans pop-in
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T = WE.TILE_PX || 32;
  const { drawGlow, drawShadow, osc, tileHash } = GH;

  const P = {
    void: "#111824", out: "#1b1412", out2: "#281c16",
    w0: "#311e16", w1: "#4a2e20", w2: "#6b442d", w3: "#8a5a3a", wHi: "#ab744c",
    fl0: "#6e492e", fl1: "#7f5637", fl2: "#906441", fl3: "#a2734d",
    stW0: "#4e3322", stW1: "#5d3e29", stW2: "#6d4a31", stW3: "#7e573b",
    s0: "#223040", s1: "#2e3f52", s2: "#465d75", s3: "#668099", sHi: "#98b4cc",
    br0: "#78350f", br1: "#b45309", br2: "#d97706", br3: "#eab308", br4: "#fbbf24", brHi: "#fef08a",
    ice0: "#1e4b85", ice1: "#3b82b6", ice2: "#7dd3fc", ice3: "#bae6fd", iceHi: "#f0f9ff",
    crm: "#f5efe6", crm2: "#e2d6c5", iron: "#1e2530", ir2: "#3b4759",
    red0: "#541622", red1: "#7c2233", red2: "#a83248",
    nav0: "#13294a", nav1: "#1d3d6e", nav2: "#2c5694",
    tel0: "#154045", tel1: "#1e5e63", tel2: "#2d868c",
    pine0: "#173c2e", pine1: "#235c45", pine2: "#347d5e",
    fir0: "#ea580c", fir1: "#fb923c", fir2: "#fde047", fir3: "#fef9c3"
  };

  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const mkCv = (w, h) => {
    if (typeof document === "undefined") return null;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const g = cv.getContext("2d"); if (!g) return null;
    g.imageSmoothingEnabled = false; return cv;
  };
  const rc = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };

  let _fireplaceCv = null, _banquetCv = null, _mapTableCv = null;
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

  /* 1. CANVASES PIXEL-ART HORS-ÉCRAN (Cheminée, Banquet, Table des Cartes) */
  function getFireplaceCv() {
    if (_fireplaceCv) return _fireplaceCv;
    const cv = mkCv(128, 96); if (!cv) return null;
    const g = cv.getContext("2d");
    // Conduit pierre d'ardoise montant sur le mur Nord
    rc(g, P.out, 2, 0, 124, 94);
    rc(g, P.s1, 6, 2, 116, 90);
    for (let y = 2, row = 0; y < 90; y += 8, row++) {
      const sh = (row & 1) * 10;
      rc(g, P.out2, 6, y, 116, 1);
      for (let x = 6 - sh; x < 122; x += 20) {
        const bx = Math.max(6, x), bw = Math.min(122, x + 19) - bx; if (bw <= 0) continue;
        const v = (row * 7 + Math.floor((x + 20) / 20) * 5) & 3;
        rc(g, v === 0 ? P.s3 : v === 1 ? P.s2 : P.s1, bx, y + 1, bw, 7);
        rc(g, v === 0 ? P.sHi : P.s3, bx, y + 1, bw, 1);
        if (bx > 6) rc(g, P.out2, bx, y + 1, 1, 7);
      }
    }
    // Blason nordique sur la hotte (flocon azur + cerclage or + bois de cerf)
    rc(g, P.w0, 44, 6, 40, 26); rc(g, P.nav0, 47, 9, 34, 20);
    rc(g, P.br3, 46, 8, 36, 2); rc(g, P.br3, 46, 28, 36, 2);
    rc(g, P.ice2, 63, 12, 2, 14); rc(g, P.ice2, 57, 18, 14, 2);
    rc(g, P.iceHi, 62, 17, 4, 4); rc(g, P.ice3, 59, 14, 2, 2); rc(g, P.ice3, 67, 14, 2, 2);
    rc(g, P.ice3, 59, 22, 2, 2); rc(g, P.ice3, 67, 22, 2, 2);
    // Bois de cerf décoratifs
    rc(g, P.crm2, 26, 15, 18, 3); rc(g, P.crm, 28, 9, 3, 7); rc(g, P.crm, 34, 7, 3, 9);
    rc(g, P.crm2, 84, 15, 18, 3); rc(g, P.crm, 97, 9, 3, 7); rc(g, P.crm, 91, 7, 3, 9);
    // Manteau en cèdre massif sculpté
    rc(g, P.out, 0, 34, 128, 12); rc(g, P.w2, 2, 36, 124, 8);
    rc(g, P.wHi, 2, 36, 124, 2); rc(g, P.w0, 2, 43, 124, 2);
    rc(g, P.br3, 14, 38, 10, 3); rc(g, P.br3, 104, 38, 10, 3);
    // Colonnes de pierre encadrant l'âtre sombre
    rc(g, P.out, 2, 46, 22, 42); rc(g, P.s2, 4, 46, 18, 40); rc(g, P.sHi, 6, 48, 3, 36);
    rc(g, P.out, 104, 46, 22, 42); rc(g, P.s2, 106, 46, 18, 40); rc(g, P.sHi, 108, 48, 3, 36);
    // Âtre en voûte sombre
    rc(g, "#0e0a0b", 24, 46, 80, 42); rc(g, "#1d1210", 28, 50, 72, 36);
    rc(g, P.s2, 24, 46, 80, 4); rc(g, P.s3, 28, 46, 72, 2);
    // Bûches empilées sur chenets de fer
    rc(g, P.iron, 38, 72, 4, 14); rc(g, P.iron, 86, 72, 4, 14); rc(g, P.iron, 36, 78, 56, 3);
    rc(g, P.w1, 36, 68, 36, 9); rc(g, P.w2, 38, 69, 32, 3);
    rc(g, P.w0, 56, 70, 36, 8); rc(g, P.w2, 58, 71, 32, 3);
    rc(g, P.br1, 44, 78, 40, 6); rc(g, P.fir0, 48, 80, 32, 3);
    // Dalle d'âtre en pierre saillante
    rc(g, P.out, 0, 86, 128, 10); rc(g, P.s2, 2, 87, 124, 6); rc(g, P.sHi, 4, 87, 120, 2); rc(g, P.s0, 2, 92, 124, 3);
    return (_fireplaceCv = cv);
  }

  function getBanquetCv() {
    if (_banquetCv) return _banquetCv;
    const cv = mkCv(96, 64); if (!cv) return null;
    const g = cv.getContext("2d");
    // Ombre + pieds chêne massif
    rc(g, "rgba(18,12,8,0.34)", 3, 52, 90, 11);
    rc(g, P.out, 8, 44, 9, 17); rc(g, P.w2, 10, 44, 5, 16);
    rc(g, P.out, 79, 44, 9, 17); rc(g, P.w2, 81, 44, 5, 16);
    rc(g, P.w0, 17, 50, 62, 4); rc(g, P.w2, 17, 50, 62, 2);
    // Plateau bois épais 3/4
    rc(g, P.out, 2, 8, 92, 38); rc(g, P.w1, 4, 36, 88, 8); rc(g, P.w2, 4, 10, 88, 27);
    rc(g, P.w3, 4, 10, 88, 5); rc(g, P.wHi, 6, 10, 84, 2);
    rc(g, P.w1, 4, 22, 88, 1); rc(g, P.w1, 4, 30, 88, 1);
    rc(g, P.ir2, 4, 10, 3, 34); rc(g, P.ir2, 89, 10, 3, 34);
    // Chemin de table nordique crème & bleu nuit
    rc(g, P.crm, 2, 17, 92, 13); rc(g, P.ice0, 2, 18, 92, 2); rc(g, P.ice0, 2, 27, 92, 2);
    for (let x = 8; x < 88; x += 12) { rc(g, P.red1, x, 22, 4, 3); rc(g, P.br3, x + 5, 23, 2, 1); }
    // Soupière fumante, miche de pain, fromage, chopes & assiettes
    rc(g, P.out, 14, 12, 18, 13); rc(g, P.iron, 15, 13, 16, 11); rc(g, P.br2, 17, 15, 12, 7); rc(g, P.fir2, 19, 16, 6, 3);
    rc(g, P.br1, 62, 13, 16, 10); rc(g, P.br3, 64, 14, 12, 6); rc(g, P.brHi, 66, 15, 6, 2);
    rc(g, P.crm, 12, 30, 11, 6); rc(g, P.crm2, 14, 31, 7, 4);
    rc(g, P.crm, 72, 29, 11, 6); rc(g, P.br4, 74, 30, 7, 3);
    rc(g, P.w0, 32, 30, 6, 7); rc(g, P.br3, 33, 31, 4, 4);
    rc(g, P.w0, 58, 10, 6, 7); rc(g, P.ice2, 59, 11, 4, 4);
    // Base candélabre doré au centre
    rc(g, P.br1, 43, 19, 10, 9); rc(g, P.br3, 44, 20, 8, 6); rc(g, P.br4, 47, 14, 2, 6);
    rc(g, P.crm, 46, 10, 4, 5);
    return (_banquetCv = cv);
  }

  function getMapTableCv() {
    if (_mapTableCv) return _mapTableCv;
    const cv = mkCv(96, 64); if (!cv) return null;
    const g = cv.getContext("2d");
    rc(g, "rgba(18,12,8,0.34)", 3, 52, 90, 11);
    rc(g, P.out, 8, 44, 8, 17); rc(g, P.stW2, 10, 44, 4, 16);
    rc(g, P.out, 80, 44, 8, 17); rc(g, P.stW2, 82, 44, 4, 16);
    rc(g, P.stW0, 16, 49, 64, 4); rc(g, P.br2, 16, 50, 64, 1);
    // Plateau noyer + coins laiton
    rc(g, P.out, 2, 7, 92, 39); rc(g, P.stW0, 4, 36, 88, 8); rc(g, P.stW1, 4, 9, 88, 28); rc(g, P.stW3, 4, 9, 88, 4);
    rc(g, P.br3, 3, 8, 5, 5); rc(g, P.br3, 88, 8, 5, 5); rc(g, P.br3, 3, 39, 5, 5); rc(g, P.br3, 88, 39, 5, 5);
    // Grande carte parcheminée de l'Archipel Glacé
    rc(g, "#bfa775", 13, 12, 64, 29); rc(g, "#e8d9b5", 15, 13, 60, 27);
    rc(g, "#2a5d8f", 18, 16, 54, 21); rc(g, "#3d7ab3", 20, 17, 50, 19);
    // Îlots enneigés + itinéraire Grand Arc en pointillés or/rouge
    rc(g, "#eef6fc", 21, 29, 10, 6); rc(g, "#eef6fc", 34, 25, 11, 7); rc(g, "#eef6fc", 49, 26, 12, 7);
    rc(g, "#d8ebf8", 41, 18, 13, 6); rc(g, "#f0f9ff", 58, 19, 10, 6);
    rc(g, P.br3, 27, 29, 3, 2); rc(g, P.br3, 32, 27, 3, 2); rc(g, P.br3, 46, 28, 3, 2); rc(g, P.br3, 52, 23, 3, 2);
    // Épingles rouges d'expédition + rose des vents
    rc(g, "#dc2626", 25, 30, 3, 3); rc(g, "#dc2626", 54, 28, 3, 3); rc(g, "#dc2626", 62, 20, 3, 3);
    rc(g, P.br4, 24, 18, 5, 5); rc(g, P.nav0, 26, 19, 1, 3); rc(g, P.nav0, 25, 20, 3, 1);
    // Compas laiton, encrier et rouleau sur le bord Est
    rc(g, P.br2, 79, 15, 8, 8); rc(g, P.crm, 81, 17, 4, 4); rc(g, "#dc2626", 82, 17, 2, 2);
    rc(g, P.iron, 80, 28, 6, 7); rc(g, P.ice2, 81, 29, 4, 2); rc(g, P.crm, 84, 23, 2, 6);
    rc(g, P.crm2, 10, 14, 4, 24); rc(g, P.br2, 10, 24, 4, 3);
    // Pied lampe à huile
    rc(g, P.br1, 6, 30, 7, 8); rc(g, P.br3, 7, 31, 5, 4);
    return (_mapTableCv = cv);
  }

  /* 2. TAPIS NORDIQUES SUR MESURE */
  function drawRugTile(ctx, sx, sy, r, c, rg) {
    const nE = r === rg.y0, sE = r === rg.y1, wE = c === rg.x0, eE = c === rg.x1;
    const pal = rg.style === "hearth" ? [P.red0, P.red1, P.br3, P.brHi]
      : rg.style === "feast" ? [P.nav0, P.nav1, P.br3, P.ice3]
      : rg.style === "study" ? [P.nav0, P.nav2, P.br3, P.ice2]
      : rg.style === "dorm" ? [P.tel0, P.tel1, P.crm2, P.ice3]
      : [P.nav0, P.nav1, P.br3, P.ice3];
    const x0 = wE ? 3 : 0, y0 = nE ? 3 : 0, ww = T - (wE ? 3 : 0) - (eE ? 3 : 0), hh = T - (nE ? 3 : 0) - (sE ? 3 : 0);
    fr(ctx, pal[0], sx + x0, sy + y0, ww, hh);
    fr(ctx, pal[1], sx + (wE ? 5 : 0), sy + (nE ? 5 : 0), T - (wE ? 5 : 0) - (eE ? 5 : 0), T - (nE ? 5 : 0) - (sE ? 5 : 0));
    if (nE) { fr(ctx, pal[2], sx + x0, sy + 2, ww, 3); fr(ctx, pal[3], sx + x0, sy + 6, ww, 1); for (let x = 2; x < T; x += 6) fr(ctx, P.crm2, sx + x, sy, 2, 2); }
    if (sE) { fr(ctx, pal[2], sx + x0, sy + T - 5, ww, 3); fr(ctx, pal[3], sx + x0, sy + T - 7, ww, 1); for (let x = 2; x < T; x += 6) fr(ctx, P.crm2, sx + x, sy + T - 2, 2, 2); }
    if (wE) { fr(ctx, pal[2], sx + 2, sy + y0, 3, hh); fr(ctx, pal[3], sx + 6, sy + y0, 1, hh); }
    if (eE) { fr(ctx, pal[2], sx + T - 5, sy + y0, 3, hh); fr(ctx, pal[3], sx + T - 7, sy + y0, 1, hh); }
    if (!nE && !sE && !wE && !eE) {
      if (!((r + c) & 1)) {
        ctx.fillStyle = "rgba(254,240,138,0.18)";
        ctx.beginPath(); ctx.moveTo(sx + 16, sy + 8); ctx.lineTo(sx + 24, sy + 16); ctx.lineTo(sx + 16, sy + 24); ctx.lineTo(sx + 8, sy + 16); ctx.closePath(); ctx.fill();
        fr(ctx, "rgba(234,179,8,0.34)", sx + 14, sy + 14, 4, 4);
      } else {
        fr(ctx, "rgba(224,242,254,0.15)", sx + 15, sy + 11, 2, 10);
        fr(ctx, "rgba(224,242,254,0.15)", sx + 11, sy + 15, 10, 2);
      }
    }
  }

  /* 3. SOL INTÉRIEUR (dessiné même sous T_WALL dans room pour 0 trou noir) */
  function drawPlanks(ctx, sx, sy, r, c, study) {
    const arr = study ? [P.stW0, P.stW1, P.stW2, P.stW3] : [P.fl0, P.fl1, P.fl2, P.fl3];
    const off = (r & 1) * 16;
    for (let py = 0; py < 4; py++) {
      const y0 = sy + py * 8, sh = (r * 3 + py + (c & 1)) % 3;
      fr(ctx, arr[sh], sx, y0, T, 7);
      fr(ctx, arr[3], sx, y0 + 1, T, 1);
      fr(ctx, P.w0, sx, y0 + 7, T, 1);
      fr(ctx, P.w0, sx + ((off + py * 11 + c * 7) % 28), y0, 1, 8);
    }
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, rcArg, session) {
    const lm = session && session.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const splitX = (lm && lm.dividerX) || 13;
    if (!inRect(c, r, room)) {
      if (r === 20 && (c === 10 || c === 11)) {
        fr(ctx, P.s1, sx, sy, T, T); fr(ctx, P.s3, sx, sy, T, 4);
        fr(ctx, P.ice2, sx, sy + T - 8, T, 8); fr(ctx, P.iceHi, sx + 2, sy + T - 4, T - 4, 4);
        return true;
      }
      fr(ctx, P.void, sx, sy, T, T); return true;
    }
    const h = tileHash(r, c, 419);
    const isHearth = c >= 7 && c <= 12 && r >= 3 && r <= 6;
    const isStudy = c >= splitX + 1 && r <= 12;
    if (isHearth) {
      fr(ctx, [P.s1, P.s2, "#3a4d62"][h % 3], sx, sy, T, T);
      fr(ctx, P.out2, sx, sy, T, 1); fr(ctx, P.out2, sx, sy, 1, T);
      fr(ctx, "rgba(180,206,226,0.16)", sx + 2, sy + 2, T - 4, 2);
      if (r === 6) fr(ctx, "rgba(20,26,34,0.34)", sx, sy + T - 2, T, 2);
      if (c === 7) fr(ctx, "rgba(20,26,34,0.28)", sx, sy, 2, T);
      if (c === 12) fr(ctx, "rgba(20,26,34,0.28)", sx + T - 2, sy, 2, T);
    } else drawPlanks(ctx, sx, sy, r, c, isStudy);

    // Seuil laiton entre Foyer et Cabinet des Cartes
    if (c === splitX && r >= 8 && r <= 12) {
      fr(ctx, P.w0, sx, sy, 4, T); fr(ctx, P.br3, sx + 1, sy, 2, T);
      for (let ry = 4; ry < T; ry += 8) fr(ctx, P.brHi, sx + 1, sy + ry, 1, 2);
    }
    // Faisceaux bleutés des 3 fenêtres givrées Nord (c=4, 15, 18)
    if ((c === 4 || c === 15 || c === 18) && r >= 3 && r <= 4) {
      fr(ctx, r === 3 ? "rgba(186,230,253,0.17)" : "rgba(186,230,253,0.07)", sx + 4, sy, T - 8, T);
    }
    // Tapis tissés
    if (lm && Array.isArray(lm.rugs)) {
      for (let i = 0; i < lm.rugs.length; i++) {
        if (inRect(c, r, lm.rugs[i])) { drawRugTile(ctx, sx, sy, r, c, lm.rugs[i]); break; }
      }
    }
    // Paillasson d'entrée devant la sortie Sud
    if (r === 19 && (c === 10 || c === 11)) {
      fr(ctx, P.w0, sx + 1, sy + 13, T - 2, 17); fr(ctx, P.nav1, sx + 3, sy + 15, T - 6, 13);
      fr(ctx, P.br3, sx + 3, sy + 16, T - 6, 2); fr(ctx, P.br3, sx + 3, sy + 25, T - 6, 2);
    }
    // Lueur rasante chaude devant la cheminée
    if (r === 5 && c >= 8 && c <= 11) {
      const g = ctx.createLinearGradient(0, sy, 0, sy + T);
      g.addColorStop(0, "rgba(255,168,68,0.28)"); g.addColorStop(1, "rgba(255,120,30,0)");
      ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T);
    }
    // Ombres portées au pied des murs & cloisons
    if (r === room.y0) fr(ctx, "rgba(12,16,24,0.32)", sx, sy, T, 6);
    if (c === room.x0) fr(ctx, "rgba(12,16,24,0.20)", sx, sy, 4, T);
    if (c === room.x1) fr(ctx, "rgba(12,16,24,0.20)", sx + T - 4, sy, 4, T);
    if (r === 8 && c === splitX) fr(ctx, "rgba(12,16,24,0.28)", sx, sy, T, 6);
    if (r === 14 && c >= 15 && c <= 19) fr(ctx, "rgba(12,16,24,0.22)", sx, sy, T, 5);
    void tile; void rcArg; return true;
  }

  /* 4. HABITANTS DU REFUGE (3 PNJ Y-SORTÉS : Freya, Torvald, Halvar) */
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
      f(P.ice0, 3, 0, 14, 5); f("#3b82f6", 3, 3, 14, 2); f(P.br4, 13, 1, 2, 2);
      f(P.crm, 16, 14, 5, 8); f("#bfa775", 17, 15, 3, 6); f(P.ice1, 16, 17, 5, 2);
    } else {
      // Trappeur Halvar : parka fourrée vert sapin, bonnet laine, barbe rousse, lanterne de ceinture
      f(P.pine0, 1, 12, 18, 14); f(P.pine1, 3, 13, 14, 11); f(P.pine2, 5, 14, 10, 8);
      f("#e8edf2", 1, 11, 18, 3); f("#e8edf2", 3, 24, 14, 2); f(P.w1, 2, 19, 16, 2);
      f("#ebb896", 5, 4, 10, 8); f("#1e293b", 5, 7, 2, 2); f("#1e293b", 11, 7, 2, 2);
      f("#9a3412", 4, 9, 12, 5); f("#c2410c", 5, 10, 10, 3);
      f("#7c2d12", 3, 0, 14, 5); f("#e2e8f0", 3, 3, 14, 2); f(P.crm, 8, -2, 4, 2);
      f(P.iron, -2, 17, 4, 6); f(P.br4, -1, 19, 2, 3);
      drawGlow(ctx, x, y + 20, 12, "255,196,88", 0.22 + 0.08 * osc(t, 4.4, 1.3));
    }
  }

  /* 5. MOBILIER TRANCHÉ PAR (dx, dy) */
  function drawPropSlice(ctx, sx, sy, hit, t) {
    const { it, dx, dy } = hit, k = it.kind;
    const f = (c, x, y, w, h) => fr(ctx, c, sx + x, sy + y, w, h);
    if (k === "grand_fireplace") {
      const cv = getFireplaceCv();
      if (cv) ctx.drawImage(cv, dx * 32, dy === 0 ? 0 : 64, 32, dy === 0 ? 64 : 32, sx, dy === 0 ? sy - 32 : sy, 32, dy === 0 ? 64 : 32);
      if (dy === 1 && (dx === 1 || dx === 2)) {
        const p1 = osc(t, 8.2, dx * 0.7), p2 = osc(t, 11.4, dx * 1.9), sw = Math.sin((t || 0) * 6.4 + dx) * 2;
        const base = dx === 1 ? 4 : -2;
        const fl = (col, pts) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(sx + pts[0], sy + pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(sx + pts[i], sy + pts[i + 1]); ctx.closePath(); ctx.fill(); };
        fl(P.fir0, [base, 20, base + 8 + sw * 0.5, 2 - p1 * 5, base + 16 + sw, -4 - p2 * 6, base + 24, 6 - p1 * 3, base + 30, 20]);
        fl(P.fir1, [base + 4, 20, base + 12 + sw * 0.4, 6 - p2 * 4, base + 20, 4 - p1 * 4, base + 26, 20]);
        fl(P.fir2, [base + 8, 20, base + 15 + sw * 0.3, 10 - p1 * 3, base + 22, 20]);
        f(P.fir3, base + 11, 16, 9, 4);
      }
      return true;
    }
    if (k === "banquet_table") {
      const cv = getBanquetCv();
      if (cv) ctx.drawImage(cv, dx * 32, dy * 32, 32, 32, sx, sy, 32, 32);
      if (dx === 1 && dy === 0) {
        const p = osc(t, 6.2, 0.3);
        f(P.fir1, 14, 6 - (p > 0.5 ? 1 : 0), 4, 4); f(P.fir3, 15, 7, 2, 2);
      }
      return true;
    }
    if (k === "polar_map_table") {
      const cv = getMapTableCv();
      if (cv) ctx.drawImage(cv, dx * 32, dy * 32, 32, 32, sx, sy, 32, 32);
      if (dx === 0 && dy === 0) {
        const p = osc(t, 5.1, 1.1);
        f(P.fir1, 8, 25 - (p > 0.5 ? 1 : 0), 3, 4); f(P.fir3, 9, 26, 1, 2);
      }
      return true;
    }
    if (k === "pantry_shelf" || k === "study_bookshelf") {
      const isF = k === "pantry_shelf";
      f(P.out, 1, -8, 30, 38); f(P.w1, 3, -6, 26, 34); f(P.w3, 2, -9, 28, 3);
      const cols = isF ? [P.br3, P.ice2, P.red2, P.crm] : [P.nav2, P.red2, P.pine2, P.br2, "#6d28d9"];
      for (let row = 0; row < 3; row++) {
        const ry = -3 + row * 10; f(P.w0, 3, ry + 7, 26, 2);
        for (let b = 0; b < (isF ? 3 : 5); b++) {
          const bx = 5 + b * (isF ? 8 : 4.5);
          f(cols[(b + row + dx) % cols.length], bx, ry + (isF ? 1 : 0), isF ? 6 : 3.5, isF ? 6 : 7);
          if (isF) f(P.crm, bx + 1, ry, 4, 2);
        }
      }
      return true;
    }
    if (k === "cooking_kettle") {
      if (dy === 0) {
        f(P.out, 0, -4, T, 36); f(P.s1, 0, -2, T, 32); f(P.s3, 0, -2, T, 2);
        if (dx === 0) { f(P.w2, 6, 4, 20, 6); f(P.br3, 8, 12, 6, 10); f(P.red2, 18, 12, 5, 10); }
        else { f(P.iron, 14, 0, 4, 30); f(P.br3, 6, 8, 6, 8); f(P.w2, 20, 6, 6, 10); }
      } else {
        f(P.s2, 0, 0, T, 30); f(P.s0, 0, 26, T, 4);
        if (dx === 0) {
          f(P.out, 4, 4, 24, 22); f(P.iron, 6, 6, 20, 18); f(P.fir0, 8, 22, 16, 3); f(P.fir2, 11, 22, 10, 2);
          f(P.br2, 8, 8, 16, 6); f(P.fir2, 10, 9, 10, 3);
        } else {
          f(P.w1, 4, 6, 24, 20); f(P.w3, 5, 7, 22, 4); f(P.crm, 8, 12, 10, 8); f(P.br3, 20, 14, 5, 6);
        }
      }
      return true;
    }
    if (k === "wood_barrels" || k === "chart_rack" || k === "coat_rack") {
      if (k === "wood_barrels") {
        f(P.out, 5, 2, 22, 26); f(P.w2, 7, 4, 18, 22); f(P.w3, 9, 6, 4, 18);
        f(P.ir2, 6, 9, 20, 2); f(P.ir2, 6, 19, 20, 2);
        if (dy === 0) f(P.w3, 8, 4, 16, 4);
        else f(P.br3, 18, 14, 4, 4);
      } else if (k === "chart_rack") {
        f(P.out, 4, dy === 0 ? -4 : 0, 24, 30); f(P.stW1, 6, 2, 20, 26);
        f(P.crm, 9, 6, 5, 18); f(P.crm2, 16, 4, 5, 20); f(P.ice1, 9, 13, 5, 2); f(P.red2, 16, 12, 5, 2);
      } else {
        if (dy === 0) {
          f(P.w0, 13, -6, 6, 36); f(P.w3, 14, -6, 2, 36); f(P.br3, 6, 0, 20, 3);
          f(P.red1, 6, 3, 9, 22); f(P.crm, 6, 3, 9, 3); f(P.pine1, 17, 5, 9, 20); f(P.crm, 17, 5, 9, 3);
        } else {
          f(P.w0, 13, 0, 6, 24); f(P.w2, 6, 22, 20, 5);
          // Raquettes à neige appuyées
          f(P.w3, 2, 6, 7, 18); f(P.crm2, 4, 9, 3, 11);
        }
      }
      return true;
    }
    if (k === "firewood_rack") {
      f(P.out, 2, dy === 0 ? -6 : 0, 28, dy === 0 ? 36 : 30); f(P.w0, 4, dy === 0 ? -4 : 0, 24, dy === 0 ? 34 : 28);
      for (let ly = dy === 0 ? -2 : 2; ly < 26; ly += 6) {
        for (let lx = 5; lx < 26; lx += 7) {
          f(P.w3, lx, ly, 6, 5); f(P.crm2, lx + 1, ly + 1, 4, 3); f(P.w1, lx + 2, ly + 2, 2, 1);
        }
      }
      return true;
    }
    if (k === "hearth_armchair") {
      f(P.out, 3, 2, 26, 26); f(P.red0, 5, 4, 22, 20); f(P.red2, 7, 6, 18, 12);
      f(P.w2, 3, 14, 5, 13); f(P.w2, 24, 14, 5, 13); f(P.crm, 8, 8, 16, 4); f(P.w0, 6, 25, 4, 5); f(P.w0, 22, 25, 4, 5);
      return true;
    }
    if (k === "globe_stand") {
      if (dy === 0) {
        f(P.br2, 6, 2, 20, 26); f(P.nav1, 8, 4, 16, 20); f(P.ice2, 11, 6, 8, 5); f(P.crm, 14, 15, 7, 5);
        f(P.br4, 6, 12, 20, 2); f(P.br3, 15, 24, 2, 8);
      } else {
        f(P.w0, 13, 0, 6, 20); f(P.w2, 7, 18, 18, 8); f(P.br3, 10, 20, 12, 2);
      }
      return true;
    }
    if (k === "study_stool" || k.startsWith("chair_")) {
      const north = k === "chair_nw" || k === "chair_ne";
      if (k === "study_stool") {
        f(P.out, 8, 12, 16, 10); f(P.w3, 10, 13, 12, 7); f(P.w0, 10, 21, 3, 6); f(P.w0, 19, 21, 3, 6);
      } else if (north) {
        f(P.out, 7, 2, 18, 24); f(P.w2, 9, 4, 14, 12); f(P.w3, 9, 4, 14, 3); f(P.ice0, 9, 16, 14, 6); f(P.w0, 9, 22, 3, 5); f(P.w0, 20, 22, 3, 5);
      } else {
        f(P.out, 7, 8, 18, 19); f(P.ice0, 9, 10, 14, 8); f(P.w2, 8, 18, 16, 4); f(P.w0, 8, 22, 3, 5); f(P.w0, 21, 22, 3, 5);
      }
      return true;
    }
    if (k === "welcome_bench") {
      f(P.out, dx === 0 ? 2 : 0, 10, T - 2, 15); f(P.w3, dx === 0 ? 4 : 0, 12, T - 4, 7);
      f(P.w1, dx === 0 ? 4 : 0, 19, T - 4, 4); f(P.w0, dx === 0 ? 5 : 23, 23, 4, 5);
      if (dx === 1) { f(P.red1, 6, 11, 14, 8); f(P.br3, 6, 13, 14, 2); }
      return true;
    }
    if (k === "log_basket") {
      f(P.out, dx === 0 ? 4 : 0, 8, T - 4, 20); f(P.br1, dx === 0 ? 6 : 0, 10, T - 6, 16);
      f(P.br2, dx === 0 ? 6 : 0, 15, T - 6, 2); f(P.w3, 6, 8, 8, 6); f(P.crm2, 8, 9, 4, 3);
      if (dx === 0) { f(P.w2, 18, 7, 9, 7); f(P.crm2, 20, 8, 5, 4); }
      return true;
    }
    if (k === "bed_crimson" || k === "bed_teal") {
      const alt = k === "bed_teal", x0 = dx === 0 ? 3 : 0, ww = dx === 0 ? T - 3 : T - 2;
      if (dy === 0) {
        f(P.out, dx === 0 ? 1 : 0, 2, T - (dx === 0 ? 1 : 0), 30);
        f(P.w2, x0, 4, ww, 10); f(P.wHi, x0, 4, ww, 3);
        f(P.crm, x0, 14, ww, 16); f("#fff", dx === 0 ? 6 : 2, 16, 22, 9); f(P.crm2, dx === 0 ? 6 : 2, 24, 22, 2);
        f(alt ? P.tel1 : P.red1, x0, 28, ww, 4);
      } else {
        f(P.out, dx === 0 ? 1 : 0, 0, T - (dx === 0 ? 1 : 0), 28);
        f(alt ? P.tel1 : P.red1, x0, 0, ww, 21); f(alt ? P.tel2 : P.red2, dx === 0 ? 5 : 2, 2, 22, 12);
        f(alt ? P.ice3 : P.brHi, x0, 0, ww, 3); f(alt ? P.ice3 : P.brHi, x0, 16, ww, 2);
        f(P.w1, dx === 0 ? 2 : 0, 21, T - 2, 6); f(P.w3, dx === 0 ? 3 : 0, 22, T - 4, 2);
      }
      return true;
    }
    if (k === "nightstand_a" || k === "nightstand_b") {
      const p = osc(t, 5.6, it.y);
      f(P.out, 5, 9, 22, 19); f(P.w2, 7, 11, 18, 15); f(P.wHi, 7, 11, 18, 2); f(P.br3, 15, 19, 2, 2);
      f(P.crm, 14, 3, 4, 8); f(P.fir1, 14, 0 - (p > 0.5 ? 1 : 0), 4, 4); f(P.fir3, 15, 1, 2, 2);
      return true;
    }
    if (k === "foot_trunk") {
      f(P.out, dx === 0 ? 2 : 0, 8, T - 2, 20); f(P.w2, dx === 0 ? 4 : 0, 10, T - 4, 16);
      f(P.w3, dx === 0 ? 4 : 0, 10, T - 4, 5); f(P.ir2, dx === 0 ? 4 : 0, 15, T - 4, 2);
      f(P.br3, dx === 0 ? 28 : 0, 14, 4, 5);
      return true;
    }
    return false;
  }

  /* 6. FENÊTRE GIVRÉE & MURS PÉRIPHÉRIQUES 100 % COORDONNÉES-PILOTÉS */
  function drawFrostedWin(ctx, sx, sy, t, ph) {
    const f = (c, x, y, w, h) => fr(ctx, c, sx + x, sy + y, w, h);
    const g = ctx.createLinearGradient(sx + 5, sy + 4, sx + 5, sy + 24);
    g.addColorStop(0, "#1d3b66"); g.addColorStop(0.55, "#4679ad"); g.addColorStop(1, P.ice3);
    f(P.w0, 3, 2, 26, 23); f(P.w2, 4, 3, 24, 21);
    ctx.fillStyle = g; ctx.fillRect(sx + 6, sy + 5, 20, 17);
    f(`rgba(224,242,254,${(0.52 + 0.34 * osc(t, 1.9, ph)).toFixed(2)})`, 8, 7, 5, 2);
    f("rgba(255,255,255,0.5)", 19, 8, 2, 2); f("rgba(232,248,255,0.72)", 6, 19, 20, 3);
    f(P.w1, 15, 5, 2, 17); f(P.w1, 6, 13, 20, 2); f(P.w3, 2, 23, 28, 3); f(P.iceHi, 4, 22, 24, 2);
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const lm = session && session.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const splitX = (lm && lm.dividerX) || 13, dEndY = (lm && lm.dividerEndY) || 7;
    const dormY = (lm && lm.dormWallY) || 13, dormX0 = (lm && lm.dormWallX0) || 15;
    const f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h);

    // 1. Intérieur : cloisons, PNJ solides, mobilier tranché, niche droite cheminée
    if (inRect(c, r, room)) {
      if (c === splitX && r >= room.y0 && r <= dEndY) {
        if (r < dEndY) {
          f(P.out, 2, 0, T - 4, T); f(P.w1, 4, 0, T - 8, T); f(P.w3, 6, 0, T - 12, T);
          f(P.br2, 10, 0, 3, T); f(P.w0, 4, 15, T - 8, 2);
        } else {
          f(P.out, 1, -8, T - 2, T + 8); f(P.s1, 3, 14, T - 6, 18); f(P.s3, 3, 14, T - 6, 3);
          f(P.w2, 3, -6, T - 6, 20); f(P.w3, 5, -4, T - 10, 16); f(P.br3, 3, -6, T - 6, 2); f(P.br3, 3, 11, T - 6, 2);
          f(P.iron, 12, 2, 8, 10); f(P.br4, 13, 4, 6, 6); f(osc(t, 5.8, 1.4) > 0.5 ? P.fir3 : P.br4, 14, 5, 4, 4);
        }
        return true;
      }
      if (r === dormY && c >= dormX0 && c <= room.x1) {
        f(P.out, c === dormX0 ? 1 : 0, 4, T - (c === dormX0 ? 1 : 0), 26);
        f(P.w1, c === dormX0 ? 3 : 0, 6, T - (c === dormX0 ? 3 : 0), 22);
        f(P.w3, c === dormX0 ? 3 : 0, 6, T - (c === dormX0 ? 3 : 0), 5);
        f(P.wHi, c === dormX0 ? 4 : 0, 7, T - (c === dormX0 ? 4 : 0), 2);
        if (c === dormX0) { f(P.br3, 2, 5, 10, 3); f(P.iron, 4, -2, 6, 7); f(P.br4, 5, -1, 4, 5); }
        else if (c === 17) { f(P.tel1, 5, 6, 22, 16); f(P.tel2, 7, 8, 18, 10); f(P.ice3, 5, 19, 22, 2); }
        else f(P.w0, 4, 15, 24, 10);
        return true;
      }
      const idx = getRefugeIdx(lm), key = c + "," + r;
      if (idx && idx.npcs[key]) { drawNpc(ctx, sx, sy, idx.npcs[key], t); return true; }
      if (idx && idx.props[key]) return drawPropSlice(ctx, sx, sy, idx.props[key], t);
      if (c === 12 && (r === 3 || r === 4)) {
        // Niche bois / contrefort droit assorti à la cheminée
        f(P.out, 0, r === 3 ? -6 : 0, 28, r === 3 ? 38 : 30); f(P.s1, 2, r === 3 ? -4 : 0, 24, r === 3 ? 34 : 28);
        for (let ly = 4; ly < 24; ly += 6) { f(P.w3, 5, ly, 8, 5); f(P.crm2, 7, ly + 1, 4, 3); f(P.w2, 14, ly, 9, 5); f(P.crm2, 16, ly + 1, 5, 3); }
      }
      return true;
    }

    // 2. Mur Nord (r=0 corniche, r=1..2 façade rondins + cheminée + fenêtres + guirlandes)
    if (c >= room.x0 && c <= room.x1 && r >= 0 && r <= 2) {
      if (r === 0) { f(P.void, 0, 0, T, T); f(P.w0, 0, 16, T, 16); f(P.w2, 0, 16, T, 3); f(P.br2, 0, 29, T, 3); return true; }
      if (c >= 8 && c <= 11) {
        f(P.s1, 0, 0, T, T);
        for (let py = 0; py < T; py += 8) {
          const off = ((py / 8 + r) & 1) * 8;
          f(P.out2, 0, py, T, 1); f("rgba(162,184,204,0.22)", 0, py + 1, T, 1);
          f(P.out2, off, py, 1, 8); f(P.out2, off + 16, py, 1, 8);
        }
        if (c === 8) f(P.out, 0, 0, 3, T); if (c === 11) f(P.out, T - 3, 0, 3, T);
        return true;
      }
      // Rondins horizontaux chaleureux + soubassement pierre sur r=2
      f(P.w1, 0, 0, T, T);
      for (let py = 0; py < T; py += 8) {
        f(P.out, 0, py, T, 1); f(P.w3, 0, py + 1, T, 2); f(P.w2, 0, py + 3, T, 4);
      }
      if (c === 2 || c === splitX || c === 19) { f(P.w0, 12, 0, 8, T); f(P.w3, 13, 0, 5, T); }
      if (r === 1 && (c === 4 || c === 15 || c === 18)) drawFrostedWin(ctx, sx, sy + 5, t, c * 0.7);
      if (r === 2) {
        f(P.s1, 0, 22, T, 10); f(P.s3, 0, 22, T, 2); f(P.w3, 0, 19, T, 3);
        if (c >= 3 && c <= 18 && (c < 8 || c > 11)) {
          f(P.pine1, 0, 2, T, 4);
          if (!(c & 1)) { f(P.red2, 7, 3, 3, 2); f(P.br3, 21, 3, 3, 2); }
        }
        if (c === 7 || c === 12 || c === 16) {
          f(P.iron, 13, 8, 6, 10); f(P.br4, 14, 9, 4, 6); f(P.fir3, 15, 10, 2, 2);
        } else if (c === 2 || c === 14) {
          f(P.w0, 4, 6, 24, 12); f(c === 2 ? P.ice0 : P.pine1, 6, 8, 20, 8); f(P.ice3, 10, 10, 12, 3);
        }
      }
      return true;
    }

    // 3. Murs latéraux Ouest (c=1) et Est (c=20)
    if ((c === 1 || c === 20) && r >= 2 && r <= 20) {
      const isW = c === 1;
      f(P.void, 0, 0, T, T); f(P.w1, isW ? 18 : 0, 0, 14, T); f(P.w3, isW ? 20 : 8, 0, 4, T);
      f(P.s2, isW ? 26 : 0, 0, 6, T); f(P.sHi, isW ? 26 : 5, 0, 1, T);
      if (r === 9 || r === 15) {
        const lx = isW ? 22 : 4; f(P.iron, lx, 8, 6, 12); f(P.ice2, lx + 1, 10, 4, 8); f(P.iceHi, lx + 1, 10, 2, 4);
      }
      return true;
    }

    // 4. Mur Sud (r=20) avec montants sculptés et lanternes de porche
    if (r === 20 && c >= 2 && c <= 19) {
      if (c === 10 || c === 11) return true;
      f(P.void, 0, 14, T, 18); f(P.w0, 0, 0, T, 14); f(P.w2, 0, 2, T, 9); f(P.w3, 0, 2, T, 2);
      if (c === 9 || c === 12) {
        f(P.w1, 4, -6, 24, 24); f(P.br3, 4, -6, 24, 3); f(P.br3, 4, 14, 24, 3);
        f(P.br4, 12, 1, 8, 8); f(osc(t, 5.2, c) > 0.4 ? P.fir3 : P.br4, 14, 3, 4, 4);
      }
      return true;
    }

    f(P.void, 0, 0, T, T);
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
    VERSION: "V8.0-v79s",
    drawGroundTile,
    drawGroundDecal() { return false; },
    drawWallTile,
    drawReliefTile,
    drawAtmosphere
  };
})();
