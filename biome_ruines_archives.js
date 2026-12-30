/* ============================================================================
   BIOME 7 — RUINES OUBLIÉES : Z9 SALLE DES ARCHIVES & HORLOGERIE (v80c — 3/11)
   Intérieur « Cité Solaire Engloutie » (22×22), relié à la Cour des Automates (S) :
   - Calcaire ivoire, bois de cèdre chaud, tapis émeraude & or, eau/verre turquoise,
     laiton/bronze, grande rosace horloge astronomique & 4 vitraux lancettes
   - Astrolabe solaire incrusté au sol, fosse d'engrenages vitrée & mobilier tranché
   - Archiviste Solène & Mécanicien Orin Y-sortés et solides
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  const RS = WE.RUINES_SOLAR;
  if (!RH || !RS) return;

  const T = WE.TILE_PX || 32;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const { drawGlow, drawShadow, osc, tileHash } = RH;
  const S = RS.SOLAR_PAL;
  const fr = RS.fr || ((ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); });
  const el = RS.el || ((ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); });
  const drawBrassGear = RS.drawBrassGear;

  /* Palette étendue (Cité Solaire + bois de cèdre chaud + émeraude profond) */
  const P = Object.assign({}, S, {
    void: "#161310",
    w0: "#3c2418", w1: "#593724", w2: "#7a4d33", w3: "#9e6844", wHi: "#bf875d",
    em0: "#144b33", em1: "#1f6e4b", em2: "#2f9465",
    teal0: "#0c4b5a", teal1: "#136f82",
    ink: "#261c14", paper: "#f8ecd0", paper2: "#e8d2a2",
    redBk: "#9e3b33", blueBk: "#1e6e85"
  });

  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const mkCv = (w, h) => {
    if (typeof document === "undefined") return null;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const g = cv.getContext("2d"); if (!g) return null;
    g.imageSmoothingEnabled = false; return cv;
  };
  const rc = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const cel = (g, col, cx, cy, rx, ry) => { g.fillStyle = col; g.beginPath(); g.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); g.fill(); };

  let _readingCv = null, _blueprintCv = null, _clockCv = null;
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

  /* === 1. CANVASES PIXEL-ART HORS-ÉCRAN (3 TABLES 96×64) === */
  function drawTableBase(g, topCol, trimCol, edgeCol) {
    // Ombre au sol + 4 pieds en bois de cèdre & sabots laiton
    rc(g, "rgba(22,16,12,0.34)", 3, 52, 90, 10);
    [7, 81].forEach(lx => {
      rc(g, P.w0, lx, 42, 8, 18); rc(g, P.w2, lx + 1, 42, 4, 17);
      rc(g, P.br, lx - 1, 56, 10, 4); rc(g, P.brHi, lx, 56, 8, 1);
    });
    // Tablier frontal sculpté
    rc(g, P.ink, 1, 40, 94, 12);
    rc(g, P.w1, 3, 41, 90, 9);
    rc(g, P.w2, 4, 41, 88, 3);
    rc(g, P.br, 3, 49, 90, 2);
    // Plateau avec lames de cèdre + équerres laiton
    rc(g, P.ink, 0, 4, 96, 38);
    rc(g, topCol, 2, 6, 92, 34);
    for (let py = 12; py < 39; py += 7) {
      rc(g, "rgba(28,16,10,0.16)", 2, py, 92, 1);
      rc(g, "rgba(255,228,184,0.12)", 2, py + 1, 92, 1);
    }
    rc(g, trimCol, 2, 6, 92, 2); rc(g, edgeCol, 2, 38, 92, 2);
    // Ferrures d'angle en laiton
    [[2, 6], [86, 6], [2, 34], [86, 34]].forEach(([bx, by]) => {
      rc(g, P.brDk, bx, by, 8, 6); rc(g, P.brLt, bx + 1, by + 1, 6, 4); rc(g, P.brHi, bx + 2, by + 1, 2, 1);
    });
  }

  function getReadingTableCv() {
    if (_readingCv) return _readingCv;
    const cv = mkCv(96, 64); if (!cv) return null;
    const g = cv.getContext("2d");
    drawTableBase(g, P.w2, P.wHi, P.br);
    // Tapis de lecture émeraude au centre
    rc(g, P.br, 24, 11, 48, 24); rc(g, P.em1, 26, 13, 44, 20); rc(g, P.brLt, 27, 14, 42, 1);
    // Manuscrit enluminé ouvert
    rc(g, P.w0, 31, 14, 34, 18); rc(g, P.paper, 33, 15, 14, 16); rc(g, P.paper, 49, 15, 14, 16);
    rc(g, P.brDk, 47, 15, 2, 16);
    for (let i = 0; i < 4; i++) {
      rc(g, P.w1, 35, 18 + i * 3, 10, 1);
      rc(g, P.w1, 51, 18 + i * 3, i === 3 ? 7 : 10, 1);
    }
    rc(g, P.brLt, 35, 17, 3, 3); rc(g, P.wat, 58, 24, 3, 4);
    // Pile de livres émeraude & terre cuite (gauche)
    rc(g, P.em0, 8, 12, 14, 18); rc(g, P.em2, 9, 13, 12, 14); rc(g, P.brLt, 9, 17, 12, 2); rc(g, P.paper, 10, 27, 10, 2);
    rc(g, P.terraDk, 10, 20, 12, 13); rc(g, P.terra, 11, 21, 10, 9); rc(g, P.brHi, 11, 24, 10, 1);
    // Encrier turquoise & plume ivoire
    rc(g, P.brDk, 70, 26, 7, 7); rc(g, P.wat, 71, 27, 5, 5); rc(g, P.watHi, 72, 27, 2, 2);
    rc(g, P.ivoryHi, 76, 17, 3, 11); rc(g, "#fff", 78, 13, 2, 6);
    // Lampe de banquier en laiton & abat-jour turquoise (haut droite)
    rc(g, P.brDk, 76, 10, 12, 6); rc(g, P.brLt, 78, 6, 8, 5);
    rc(g, P.teal1, 75, 1, 14, 6); rc(g, P.watLt, 77, 2, 10, 3); rc(g, P.watHi, 78, 2, 4, 1);
    return (_readingCv = cv);
  }

  function getBlueprintTableCv() {
    if (_blueprintCv) return _blueprintCv;
    const cv = mkCv(96, 64); if (!cv) return null;
    const g = cv.getContext("2d");
    drawTableBase(g, P.w1, P.w3, P.brLt);
    // Grand parchemin architectural de la Cité Solaire
    rc(g, P.brDk, 9, 10, 72, 27);
    rc(g, P.paper2, 10, 11, 70, 25);
    rc(g, P.paper, 12, 13, 66, 21);
    // Canaux turquoise tracés sur le plan
    rc(g, P.watLt, 18, 20, 52, 4);
    rc(g, P.wat, 42, 14, 4, 19);
    // Blocs calcaire & dômes solaires dessinés
    rc(g, P.ivoryDk, 18, 14, 12, 5); rc(g, P.terra, 20, 15, 8, 3);
    rc(g, P.ivoryDk, 54, 25, 14, 7); rc(g, P.em2, 56, 27, 10, 3);
    rc(g, P.br, 39, 18, 10, 8); rc(g, P.brHi, 42, 20, 4, 4);
    // Rose des vents en laiton
    cel(g, P.brDk, 22, 29, 4.5, 4.5); cel(g, P.brLt, 22, 29, 3, 3);
    rc(g, P.redBk, 21, 24, 2, 5);
    // Compas d'architecte & loupe turquoise (droite)
    rc(g, P.brLt, 82, 12, 2, 16); rc(g, P.brLt, 86, 12, 2, 16); rc(g, P.brHi, 83, 10, 4, 4);
    cel(g, P.brDk, 76, 30, 5, 5); cel(g, P.watHi, 76, 30, 3.2, 3.2); rc(g, P.w0, 80, 32, 6, 2);
    return (_blueprintCv = cv);
  }

  function getClockworkBenchCv() {
    if (_clockCv) return _clockCv;
    const cv = mkCv(96, 64); if (!cv) return null;
    const g = cv.getContext("2d");
    drawTableBase(g, "#4f3728", P.w3, P.brLt);
    // Schéma technique bleu-turquoise (gauche)
    rc(g, P.teal0, 8, 11, 26, 22); rc(g, P.teal1, 10, 13, 22, 18);
    rc(g, P.watHi, 12, 16, 16, 1); rc(g, P.watHi, 12, 20, 12, 1); rc(g, P.watHi, 12, 24, 18, 1);
    cel(g, P.brHi, 26, 19, 3.5, 3.5);
    // Socle central sombre pour les engrenages animés
    rc(g, P.ivorySh, 36, 10, 28, 25); rc(g, P.teal0, 38, 12, 24, 21);
    rc(g, P.br, 36, 10, 28, 2); rc(g, P.br, 36, 33, 28, 2);
    // Bobines de cuivre & outils de laiton (droite)
    rc(g, P.terraDk, 70, 10, 9, 14); rc(g, P.terra, 71, 11, 7, 10);
    for (let ry = 12; ry < 21; ry += 3) rc(g, P.brLt, 71, ry, 7, 1);
    rc(g, P.brDk, 82, 12, 4, 16); rc(g, P.brHi, 81, 10, 6, 4);
    // Socle de cristal turquoise
    cel(g, P.brDk, 76, 30, 6, 4); cel(g, P.brLt, 76, 29, 5, 3);
    return (_clockCv = cv);
  }

  /* === 2. TAPIS ÉMERAUDE/OR & TURQUOISE/LAITON === */
  function drawRugTile(ctx, sx, sy, r, c, rg) {
    const isT = r === rg.y0, isB = r === rg.y1, isL = c === rg.x0, isR = c === rg.x1;
    const turq = rg.style === "turquoise_brass";
    fr(ctx, turq ? P.teal0 : P.em0, sx, sy, T, T);
    fr(ctx, turq ? P.teal1 : P.em1, sx + (isL ? 3 : 0), sy + (isT ? 3 : 0),
      T - (isL ? 3 : 0) - (isR ? 3 : 0), T - (isT ? 3 : 0) - (isB ? 3 : 0));
    // Texture tissée discrète
    if ((r + c) & 1) fr(ctx, turq ? "rgba(168,240,247,0.06)" : "rgba(140,227,168,0.07)", sx + 2, sy + 2, T - 4, T - 4);
    // Double galon doré / bronze
    const gc = turq ? P.brLt : P.brHi, gd = turq ? P.br : P.brLt;
    if (isT) { fr(ctx, gc, sx, sy + 1, T, 2); fr(ctx, gd, sx, sy + 5, T, 1); }
    if (isB) { fr(ctx, gc, sx, sy + T - 3, T, 2); fr(ctx, gd, sx, sy + T - 6, T, 1); }
    if (isL) { fr(ctx, gc, sx + 1, sy, 2, T); fr(ctx, gd, sx + 5, sy, 1, T); }
    if (isR) { fr(ctx, gc, sx + T - 3, sy, 2, T); fr(ctx, gd, sx + T - 6, sy, 1, T); }
    // Petit losange central or & turquoise
    if (!isT && !isB && !isL && !isR) {
      fr(ctx, gd, sx + 14, sy + 11, 4, 10); fr(ctx, gd, sx + 11, sy + 14, 10, 4);
      fr(ctx, turq ? P.watHi : P.emHi, sx + 15, sy + 15, 2, 2);
    } else if (isL && rg.x1 - rg.x0 >= 2 && !isT && !isB) {
      fr(ctx, "rgba(255,240,184,0.34)", sx + 14, sy + 14, 4, 4);
    }
  }

  /* === 3. MOSAÏQUE ASTROLABE SOLAIRE & FOSSE D'ENGRENAGES VITRÉE === */
  function drawAstrolabeInTile(ctx, sx, sy, r, c, t, ast) {
    const rPx = (ast.r || 2.35) * T;
    if (Math.hypot(c + 0.5 - ast.x, r + 0.5 - ast.y) * T > rPx + T) return;
    const cx = sx + (ast.x - c) * T, cy = sy + (ast.y - r) * T;
    const p = osc(t, 1.9, 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    el(ctx, P.ivoryHi, cx, cy, rPx, rPx);
    ctx.strokeStyle = P.ivoryDk; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 2, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 6, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rPx - 6, 0, 6.2832); ctx.stroke();
    // Anneau turquoise pulsant
    ctx.strokeStyle = `rgba(66,198,217,${(0.45 + 0.25 * p).toFixed(2)})`; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, rPx * 0.76, 0, 6.2832); ctx.stroke();
    // 8 rayons solaires dorés
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832, maj = (i % 2 === 0);
      ctx.strokeStyle = maj ? P.br : P.brLt;
      ctx.lineWidth = maj ? 3.0 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rPx * 0.26, cy + Math.sin(a) * rPx * 0.26);
      ctx.lineTo(cx + Math.cos(a) * rPx * (maj ? 0.90 : 0.74), cy + Math.sin(a) * rPx * (maj ? 0.90 : 0.74));
      ctx.stroke();
    }
    // Bague d'astrolabe tournante en laiton
    ctx.save(); ctx.translate(cx, cy); ctx.rotate((t || 0) * 0.24);
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 2.0; ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(0, 0, rPx * 0.52, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.2832;
      el(ctx, P.brDk, Math.cos(a) * rPx * 0.52, Math.sin(a) * rPx * 0.52, 3.8, 3.8);
      el(ctx, P.watHi, Math.cos(a) * rPx * 0.52, Math.sin(a) * rPx * 0.52, 2.0, 2.0);
    }
    ctx.restore();
    // Médaillon solaire central
    el(ctx, P.brDk, cx, cy, rPx * 0.24, rPx * 0.24);
    el(ctx, P.brLt, cx, cy, rPx * 0.20, rPx * 0.20);
    el(ctx, P.wat, cx, cy, rPx * 0.13, rPx * 0.13);
    el(ctx, `rgba(255,248,204,${(0.70 + 0.25 * p).toFixed(2)})`, cx, cy, rPx * 0.08, rPx * 0.08);
    drawGlow(ctx, cx, cy, rPx * 0.56, "66,198,217", 0.10 + 0.06 * p);
    ctx.restore();
  }

  function drawGearPitInTile(ctx, sx, sy, r, c, t, gp) {
    const rPx = (gp.r || 1.45) * T;
    if (Math.hypot(c + 0.5 - gp.x, r + 0.5 - gp.y) * T > rPx + T) return;
    const cx = sx + (gp.x - c) * T, cy = sy + (gp.y - r) * T;
    const p = osc(t, 2.2, 0.7);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    // Fosse turquoise vitrée marchable
    el(ctx, P.ivorySh, cx, cy, rPx + 4, rPx + 4);
    el(ctx, P.brLt, cx, cy, rPx + 2, rPx + 2);
    el(ctx, P.watDeep, cx, cy, rPx - 1, rPx - 1);
    el(ctx, "rgba(8,52,66,0.72)", cx, cy, rPx - 4, rPx - 4);
    if (drawBrassGear) {
      drawBrassGear(ctx, cx - 10, cy - 4, rPx * 0.58, (t || 0) * 0.48, 0.94, p);
      drawBrassGear(ctx, cx + 15, cy + 12, rPx * 0.44, -(t || 0) * 0.64 + 0.4, 0.92, 1 - p);
    }
    // Reflet diagonal de la dalle de verre turquoise
    ctx.fillStyle = "rgba(168,240,247,0.16)";
    ctx.beginPath(); ctx.moveTo(cx - rPx * 0.8, cy + rPx * 0.2); ctx.lineTo(cx + rPx * 0.2, cy - rPx * 0.8);
    ctx.lineTo(cx + rPx * 0.55, cy - rPx * 0.55); ctx.lineTo(cx - rPx * 0.45, cy + rPx * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, rPx + 1, 0, 6.2832); ctx.stroke();
    ctx.restore();
  }

  /* === 4. SOLS (BOIS CHAUD, CALCAIRE IVOIRE, ATELIER) === */
  function drawGroundTile(ctx, sx, sy, r, c, tile, nb, rcArg, th) {
    const s = rcArg && rcArg.session, t = (rcArg && rcArg.t) || 0, lm = s && s.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const h = tileHash(r, c, 709);
    void nb; void th;

    if (!inRect(c, r, room)) {
      if (r === 20 && (c === 10 || c === 11)) {
        fr(ctx, P.ivoryHi, sx, sy, T, T);
        fr(ctx, P.brLt, sx, sy, T, 2);
      } else {
        fr(ctx, P.void, sx, sy, T, T);
      }
      return true;
    }

    if (c <= 8) {
      // Aile des Archives (Ouest) : parquet de cèdre chaud
      const base = (h % 3 === 0) ? P.w1 : (h % 3 === 1) ? P.w2 : P.w3;
      fr(ctx, base, sx, sy, T, T);
      for (let py = 0; py < T; py += 8) {
        fr(ctx, "rgba(38,20,10,0.22)", sx, sy + py, T, 1);
        fr(ctx, "rgba(255,224,172,0.10)", sx, sy + py + 1, T, 1);
        const jx = (((r + (py >> 3)) * 13 + c * 7) % 24) + 4;
        fr(ctx, "rgba(38,20,10,0.18)", sx + jx, sy + py, 1, 8);
      }
      if (c === 2) { fr(ctx, P.ivoryMid, sx, sy, 5, T); fr(ctx, P.br, sx + 5, sy, 1, T); }
      if (c === 8) { fr(ctx, P.ivoryDk, sx + T - 3, sy, 3, T); fr(ctx, P.brLt, sx + T - 4, sy, 1, T); }
    } else if (c <= 12) {
      // Nef centrale de l'Astrolabe : dalles calcaire ivoire & rails de laiton
      fr(ctx, ((r + c) & 1) ? P.ivoryHi : P.ivory, sx, sy, T, T);
      fr(ctx, "rgba(159,143,116,0.26)", sx, sy + T - 1, T, 1);
      fr(ctx, "rgba(159,143,116,0.24)", sx + T - 1, sy, 1, T);
      fr(ctx, "rgba(255,250,232,0.34)", sx + 1, sy + 1, T - 2, 2);
      if (c === 9) { fr(ctx, P.brDk, sx + 1, sy, 3, T); fr(ctx, P.brHi, sx + 2, sy, 1, T); }
      if (c === 12) { fr(ctx, P.brDk, sx + T - 4, sy, 3, T); fr(ctx, P.brHi, sx + T - 3, sy, 1, T); }
    } else {
      // Atelier d'Horlogerie (Est) : dalles calcaire clair quadrillées de laiton
      fr(ctx, ((r + c) & 1) ? "#e8e0cc" : P.ivory, sx, sy, T, T);
      fr(ctx, "rgba(184,137,61,0.24)", sx, sy + 15, T, 1);
      fr(ctx, "rgba(184,137,61,0.24)", sx + 15, sy, 1, T);
      fr(ctx, "rgba(159,143,116,0.22)", sx, sy + T - 1, T, 1);
      fr(ctx, "rgba(159,143,116,0.22)", sx + T - 1, sy, 1, T);
      if (c === 13) { fr(ctx, P.brLt, sx, sy, 2, T); fr(ctx, P.brDk, sx + 2, sy, 1, T); }
      if (c === 19) { fr(ctx, P.ivoryMid, sx + T - 4, sy, 4, T); fr(ctx, P.br, sx + T - 5, sy, 1, T); }
    }

    // Faisceaux de lumière douce sous les 4 lancettes et la rosace solaire
    if ((c === 4 || c === 6 || c === 15 || c === 17) && r >= 3 && r <= 4) {
      fr(ctx, r === 3 ? "rgba(255,232,168,0.20)" : "rgba(168,240,247,0.09)", sx + 3, sy, T - 6, T);
    } else if ((c === 10 || c === 11) && r >= 3 && r <= 5) {
      fr(ctx, r === 3 ? "rgba(255,240,180,0.22)" : "rgba(255,228,150,0.10)", sx, sy, T, T);
    }

    // Tapis tissés émeraude/or & turquoise/laiton
    if (lm && Array.isArray(lm.rugs)) {
      for (let i = 0; i < lm.rugs.length; i++) {
        if (inRect(c, r, lm.rugs[i])) { drawRugTile(ctx, sx, sy, r, c, lm.rugs[i]); break; }
      }
    }

    // Mosaïque astrolabe solaire & fosse d'engrenages vitrée
    if (lm && lm.astrolabe) drawAstrolabeInTile(ctx, sx, sy, r, c, t, lm.astrolabe);
    if (lm && lm.gearPit) drawGearPitInTile(ctx, sx, sy, r, c, t, lm.gearPit);

    // Paillasson solaire devant la sortie Sud
    if (r === 19 && (c === 10 || c === 11)) {
      fr(ctx, P.brDk, sx + 1, sy + 14, T - 2, 16);
      fr(ctx, P.em1, sx + 3, sy + 16, T - 6, 12);
      fr(ctx, P.brHi, sx + 3, sy + 17, T - 6, 2);
      fr(ctx, P.brHi, sx + 3, sy + 25, T - 6, 2);
    }

    // Ombres de contact au pied des murs périphériques
    if (r === room.y0) fr(ctx, "rgba(38,26,18,0.28)", sx, sy, T, 6);
    if (c === room.x0) fr(ctx, "rgba(38,26,18,0.18)", sx, sy, 4, T);
    if (c === room.x1) fr(ctx, "rgba(38,26,18,0.18)", sx + T - 4, sy, 4, T);
    void tile;
    return true;
  }

  /* === 5. HABITANTS : SOLÈNE (ARCHIVISTE) & ORIN (MÉCANICIEN) === */
  function drawNpc(ctx, sx, sy, np, t) {
    const ph = np.x * 1.7 + np.y * 0.9;
    const bob = Math.sin((t || 0) * 2.5 + ph) > 0.36 ? -1 : 0;
    const p = osc(t, 2.3, ph);
    const x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    const ex = np.dir === "right" ? 1 : np.dir === "left" ? -1 : 0;
    const f = (col, ox, oy, w, h) => fr(ctx, col, x + ox, y + oy, w, h);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.32);
    f("#3a2618", 3, 25, 5, 5); f("#3a2618", 12, 25, 5, 5);

    if (np.role === "scholar") {
      // Archiviste Solène : robe émeraude & ivoire bordée or, diadème turquoise, grimoire doré
      const gb = Math.round(Math.sin((t || 0) * 2.9) * 0.8);
      f(P.emDk, 2, 12, 16, 15); f(P.em, 4, 13, 12, 13); f(P.ivoryHi, 7, 13, 6, 13);
      f(P.brLt, 2, 11, 16, 2); f(P.brLt, 3, 25, 14, 1); f(P.brHi, 9, 12, 2, 13);
      f(P.br, 1, 12, 3, 7); f(P.br, 16, 12, 3, 7);
      f("#f2d4be", 5, 4, 10, 8); f("#231c16", 6 + ex, 7, 2, 2); f("#231c16", 12 + ex, 7, 2, 2);
      f("#d48a7e", 5, 9, 2, 1); f("#d48a7e", 13, 9, 2, 1);
      f("#5c3222", 3, 1, 14, 5); f("#422216", 2, 3, 3, 6); f("#422216", 15, 3, 3, 6); f("#5c3222", 7, -2, 6, 4);
      f(P.brHi, 4, 3, 12, 1); f(P.watLt, 9, 2, 2, 2);
      // Grimoire solaire ouvert flottant
      f(P.w0, 15, 14 + gb, 8, 6); f(P.paper, 16, 15 + gb, 6, 4); f(P.w2, 19, 15 + gb, 1, 4);
      f(p > 0.5 ? P.brHi : P.watLt, 17, 16 + gb, 2, 1);
      drawGlow(ctx, x + 19, y + 17 + gb, 13, "255,224,132", 0.20 + 0.08 * p);
    } else if (np.role === "mechanic") {
      // Mécanicien Orin : tunique ivoire, tablier cèdre-cuir, lunettes laiton/turquoise, clé dorée
      const wr = Math.round(Math.sin((t || 0) * 2.8) * 0.7);
      f(P.ivoryDk, 2, 12, 16, 14); f(P.ivoryHi, 3, 13, 14, 11);
      f(P.w1, 5, 12, 10, 13); f(P.w2, 6, 14, 8, 8); f(P.brLt, 5, 18, 10, 2); f(P.brHi, 9, 18, 2, 2);
      f("#f0cfb6", 5, 4, 10, 8); f("#231c16", 6 + ex, 8, 2, 2); f("#231c16", 12 + ex, 8, 2, 2);
      // Cheveux cuivre & lunettes d'horloger turquoise
      f("#6b3f24", 4, 0, 12, 4); f("#8c5736", 5, 1, 10, 2);
      f(P.br, 4, 3, 12, 4); f(P.wat, 5, 4, 4, 2); f(P.wat, 11, 4, 4, 2);
      f(P.watHi, 5, 4, 1, 1); f(P.watHi, 11, 4, 1, 1);
      // Clé d'horloger en laiton animée
      f(P.brDk, -3, 10 + wr, 3, 12); f(P.brLt, -4, 8 + wr, 5, 4); f(P.ink, -2, 8 + wr, 1, 2);
      // Engrenage doré à la ceinture
      f(P.brLt, 16, 18, 4, 4); f(P.w0, 17, 19, 2, 2);
      if (p > 0.6) drawGlow(ctx, x - 2, y + 9 + wr, 10, "255,228,148", 0.22);
    }
  }

  /* === 6. MOBILIER TRANCHÉ (dx, dy) === */
  function drawBookshelfSlice(ctx, sx, sy, k, dx, isTall) {
    const f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h);
    const h = isTall ? 38 : 28, oy = isTall ? -8 : 2;
    drawShadow(ctx, sx + 16, sy + 28, 16, 4.5, 0.28);
    f(P.ink, 0, oy, T, h);
    f(P.w1, 1, oy + 2, T - 2, h - 4);
    f(P.w3, 0, oy, T, 3); f(P.brLt, 0, oy, T, 1);
    const rows = isTall ? 4 : 3;
    const cols = [P.em1, P.em2, P.wat, P.terra, P.brLt, P.redBk, P.blueBk];
    for (let ry = 0; ry < rows; ry++) {
      const yy = oy + 5 + ry * 8;
      f(P.w0, 2, yy, T - 4, 6); f(P.w2, 1, yy + 6, T - 2, 2);
      for (let bx = 3; bx < T - 4; bx += 4) {
        const idx = (dx * 7 + ry * 5 + bx) % cols.length;
        const bh = 4 + ((dx + ry + bx) & 1);
        f(cols[idx], bx, yy + 6 - bh, 3, bh);
        if ((bx + ry) % 8 === 3) f(P.brHi, bx, yy + 3, 3, 1);
      }
    }
    f(P.br, 0, oy + h - 3, T, 2);
    void k;
  }

  function drawPropSlice(ctx, sx, sy, cell, t) {
    const { it, dx, dy } = cell, k = it.kind;
    const f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h);

    // 3 grandes tables pré-rendues hors-écran
    if (k === "reading_table" || k === "blueprint_table" || k === "clockwork_bench") {
      const cv = k === "reading_table" ? getReadingTableCv() : k === "blueprint_table" ? getBlueprintTableCv() : getClockworkBenchCv();
      if (cv) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cv, dx * T, dy * T, T, T, Math.round(sx), Math.round(sy), T, T);
      } else {
        f(P.w2, 0, 2, T, T - 4); f(P.brLt, 0, 2, T, 2);
      }
      // Détails animés en direct
      if (k === "reading_table" && dx === 2 && dy === 0) {
        drawGlow(ctx, sx + 18, sy + 6, 18, "168,240,247", 0.16 + 0.06 * osc(t, 2.2, 0));
      } else if (k === "clockwork_bench") {
        if (dx === 1 && dy === 0 && drawBrassGear) {
          drawBrassGear(ctx, sx + 16, sy + 20, 10, (t || 0) * 1.1, 1, osc(t, 2.4, 0.2));
        } else if (dx === 2 && dy === 0) {
          const p = osc(t, 2.6, 0.8);
          el(ctx, P.wat, sx + 12, sy + 24, 4, 6); el(ctx, P.watHi, sx + 11, sy + 22, 1.8, 3);
          drawGlow(ctx, sx + 12, sy + 24, 15, "66,198,217", 0.24 + 0.10 * p);
        }
      }
      return true;
    }

    if (k === "solar_clock_altar") {
      // Horloge-autel solaire Nord (4×1) avec pendule doré oscillant
      drawShadow(ctx, sx + 16, sy + 28, 16, 4, 0.30);
      f(P.ivorySh, 0, -4, T, 34); f(P.ivory, 0, -2, T, 30);
      f(P.ivoryHi, 0, -2, T, 4); f(P.brLt, 0, 2, T, 2); f(P.br, 0, 26, T, 3);
      if (dx === 0 || dx === 3) {
        f(P.brDk, 10, 6, 12, 18); f(P.em1, 12, 8, 8, 14); f(P.brHi, 14, 12, 4, 6);
      } else {
        f(P.watDeep, 0, 6, T, 19); f(P.brLt, dx === 1 ? 2 : 0, 6, T - 2, 2);
        if (dx === 1) {
          const sw = Math.sin((t || 0) * 2.1) * 10;
          ctx.save(); ctx.strokeStyle = P.brHi; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(sx + T, sy + 8); ctx.lineTo(sx + T + sw, sy + 22); ctx.stroke();
          el(ctx, P.brLt, sx + T + sw, sy + 22, 4.5, 4.5); el(ctx, P.watHi, sx + T + sw, sy + 22, 2, 2);
          ctx.restore();
        }
      }
      return true;
    }
    if (k === "tall_bookshelf_w" || k === "tall_bookshelf_e") { drawBookshelfSlice(ctx, sx, sy, k, dx, true); return true; }
    if (k === "low_bookshelf_sw") { drawBookshelfSlice(ctx, sx, sy, k, dx, false); return true; }
    if (k === "scroll_rack") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 4.5, 0.28);
      f(P.ink, 3, dy === 0 ? -4 : 0, 26, 30); f(P.w1, 4, dy === 0 ? -2 : 0, 24, 28);
      f(P.brLt, 3, dy === 0 ? -4 : 26, 26, 2);
      for (let ry = 4; ry < 24; ry += 7) {
        f(P.w0, 6, ry, 20, 5);
        for (let i = 0; i < 4; i++) {
          f(i & 1 ? P.paper : P.paper2, 7 + i * 5, ry + 1, 4, 3);
          f(i & 1 ? P.em : P.wat, 8 + i * 5, ry + 2, 2, 1);
        }
      }
      return true;
    }
    if (k === "study_lectern") {
      drawShadow(ctx, sx + 16, sy + 28, 10, 4, 0.30);
      f(P.w0, 11, 14, 10, 13); f(P.w2, 12, 14, 8, 11); f(P.brLt, 9, 24, 14, 3);
      f(P.w1, 5, 4, 22, 13); f(P.em1, 7, 6, 18, 9); f(P.paper, 9, 5, 14, 9);
      f(P.w2, 15, 5, 2, 9); f(P.wat, 11, 8, 3, 1); f(P.br, 18, 10, 3, 1);
      drawGlow(ctx, sx + 16, sy + 9, 14, "255,228,152", 0.16 + 0.06 * osc(t, 2.2, it.x));
      return true;
    }
    if (k === "reading_bench") {
      drawShadow(ctx, sx + 16, sy + 25, 15, 4, 0.28);
      f(P.ink, dx === 0 ? 2 : 0, 11, T - 2, 14);
      f(P.w2, dx === 0 ? 4 : 0, 13, T - 4, 7); f(P.wHi, dx === 0 ? 4 : 0, 13, T - 4, 2);
      f(P.w0, dx === 0 ? 5 : 23, 22, 4, 5);
      f(P.em1, dx === 0 ? 8 : 4, 12, 18, 6); f(P.brHi, dx === 0 ? 8 : 4, 14, 18, 1);
      return true;
    }
    if (k === "tool_cabinet" || k === "gear_rack") {
      drawShadow(ctx, sx + 16, sy + 27, 13, 4.5, 0.28);
      f(P.ink, 3, dy === 0 ? -4 : 0, 26, 30); f(P.ivoryMid, 5, dy === 0 ? -2 : 0, 22, 28);
      f(P.brLt, 3, dy === 0 ? -4 : 26, 26, 2);
      if (k === "tool_cabinet") {
        for (let ry = 4; ry < 24; ry += 7) {
          f(P.w1, 6, ry, 20, 6); f(P.brHi, 14, ry + 2, 4, 2);
        }
      } else {
        if (dy === 0 && drawBrassGear) drawBrassGear(ctx, sx + 16, sy + 14, 9, (t || 0) * 0.6, 1, 0.7);
        else { f(P.brDk, 7, 6, 4, 16); f(P.brLt, 13, 4, 4, 18); f(P.watLt, 20, 8, 4, 14); }
      }
      return true;
    }
    if (k === "solar_orrery") {
      // Sphère armillaire solaire en laiton & cœur turquoise
      const p = osc(t, 2.0, 0.4);
      if (dy === 0) {
        drawShadow(ctx, sx + 16, sy + 30, 11, 4, 0.22);
        ctx.save(); ctx.translate(sx + 16, sy + 16);
        ctx.strokeStyle = P.brLt; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 12, 0, 0, 6.2832); ctx.stroke();
        ctx.rotate((t || 0) * 0.9);
        ctx.strokeStyle = P.brHi; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 5, 0, 0, 6.2832); ctx.stroke();
        ctx.rotate(1.1);
        ctx.beginPath(); ctx.ellipse(0, 0, 10, 4, 0, 0, 6.2832); ctx.stroke();
        ctx.restore();
        el(ctx, P.wat, sx + 16, sy + 16, 4.5, 4.5); el(ctx, P.brHi, sx + 15, sy + 15, 2, 2);
        drawGlow(ctx, sx + 16, sy + 16, 20, "66,198,217", 0.22 + 0.10 * p);
      } else {
        f(P.brDk, 13, 0, 6, 18); f(P.brLt, 14, 0, 3, 18);
        el(ctx, P.ivorySh, sx + 16, sy + 22, 11, 6); el(ctx, P.ivoryHi, sx + 16, sy + 20, 10, 5);
        f(P.brLt, 8, 19, 16, 2);
      }
      return true;
    }
    if (k === "ivory_lantern_pil") {
      // Pilier de colonnade en calcaire ivoire surmonté d'une lanterne en laiton
      const p = osc(t, 3.0, it.x + it.y);
      drawShadow(ctx, sx + 16, sy + 28, 11, 4.5, 0.30);
      f(P.ivorySh, 7, 10, 18, 18); f(P.ivoryHi, 9, 10, 14, 15); f(P.ivoryMid, 12, 11, 2, 13); f(P.ivoryMid, 18, 11, 2, 13);
      f(P.br, 6, 24, 20, 3); f(P.brLt, 6, 9, 20, 3);
      // Lanterne vitrée chaude
      f(P.brDk, 10, -2, 12, 11); f(p > 0.45 ? P.brHi : "#ffd47e", 12, 0, 8, 7);
      f(P.brLt, 9, -4, 14, 2); f(P.brDk, 14, -6, 4, 2);
      drawGlow(ctx, sx + 16, sy + 3, 24, "255,216,120", 0.22 + 0.08 * p);
      return true;
    }
    if (k === "emerald_planter") {
      drawShadow(ctx, sx + 16, sy + 27, 12, 4.5, 0.28);
      f(P.terraDk, 7, 14, 18, 14); f(P.terra, 9, 16, 14, 10); f(P.brLt, 6, 13, 20, 3);
      el(ctx, P.emDk, sx + 16, sy + 9, 11, 9);
      el(ctx, P.em, sx + 14, sy + 8, 8, 7);
      el(ctx, P.emLt, sx + 19, sy + 6, 5, 5);
      el(ctx, P.emHi, sx + 13, sy + 5, 3, 2.5);
      return true;
    }
    if (k === "brass_brazier") {
      const p = osc(t, 5.2, it.x * 0.7 + it.y);
      drawShadow(ctx, sx + 16, sy + 27, 11, 4.2, 0.30);
      f(P.brDk, 8, 18, 16, 9); f(P.br, 6, 13, 20, 6); f(P.brLt, 5, 11, 22, 3);
      f(P.ink, 8, 10, 16, 2);
      el(ctx, "#ea8a2e", sx + 16, sy + 6, 5.5 + p, 6.5 + p);
      el(ctx, P.brHi, sx + 16, sy + 5, 3.2, 4.2);
      el(ctx, "#fffef0", sx + 16, sy + 4, 1.6, 2);
      drawGlow(ctx, sx + 16, sy + 6, 26, "255,204,104", 0.24 + 0.08 * p);
      return true;
    }
    return false;
  }

  /* === 7. VITRAUX LANCETTES, ROSACE HORLOGE & MURS PÉRIPHÉRIQUES === */
  function drawLancetWindow(ctx, sx, sy, isTop, t, ph) {
    const p = osc(t, 1.8, ph);
    fr(ctx, P.ivorySh, sx + 3, sy + (isTop ? 2 : 0), 26, isTop ? 30 : 25);
    fr(ctx, P.ivoryHi, sx + 4, sy + (isTop ? 3 : 0), 24, isTop ? 29 : 23);
    const g = ctx.createLinearGradient(sx, sy + (isTop ? 6 : 0), sx, sy + (isTop ? 32 : 22));
    if (isTop) {
      g.addColorStop(0, P.watHi); g.addColorStop(0.45, P.wat); g.addColorStop(1, P.brLt);
      ctx.save(); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(sx + 16, sy + 18, 10, Math.PI, 0);
      ctx.lineTo(sx + 26, sy + 32); ctx.lineTo(sx + 6, sy + 32); ctx.closePath(); ctx.fill();
      fr(ctx, P.brDk, sx + 15, sy + 8, 2, 24); fr(ctx, P.brDk, sx + 6, sy + 20, 20, 2);
      fr(ctx, `rgba(255,252,232,${(0.36 + 0.14 * p).toFixed(2)})`, sx + 9, sy + 13, 3, 18);
      ctx.restore();
    } else {
      g.addColorStop(0, P.brLt); g.addColorStop(0.55, P.brHi); g.addColorStop(1, "#fff8e0");
      ctx.fillStyle = g; ctx.fillRect(sx + 6, sy, 20, 22);
      fr(ctx, P.brDk, sx + 15, sy, 2, 22); fr(ctx, P.brDk, sx + 6, sy + 10, 20, 2);
      fr(ctx, P.br, sx + 2, sy + 22, 28, 3); fr(ctx, P.brHi, sx + 3, sy + 22, 26, 1);
      drawGlow(ctx, sx + 16, sy + 12, 26, "255,228,148", 0.22 + 0.08 * p);
    }
  }

  function drawRoseClock(ctx, sx, sy, c, isTop, t) {
    // Grande rosace-horloge astronomique centrée sur la jointure c=10|11, r=1|2
    const rx = c === 10 ? sx + T : sx, ry = isTop ? sy + T : sy;
    const p = osc(t, 1.9, 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
    el(ctx, P.ivorySh, rx, ry, 23, 23);
    el(ctx, P.brLt, rx, ry, 20, 20);
    el(ctx, P.wat, rx, ry, 16.5, 16.5);
    el(ctx, P.watHi, rx, ry, 11, 11);
    el(ctx, P.brHi, rx, ry, 6.5, 6.5);
    // Graduations et aiguilles tournantes d'horloge solaire
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.2832;
      fr(ctx, P.brDk, rx + Math.cos(a) * 14 - 1, ry + Math.sin(a) * 14 - 1, 2, 2);
    }
    ctx.save(); ctx.translate(rx, ry);
    ctx.strokeStyle = P.brDk; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.rotate((t || 0) * 0.25); ctx.lineTo(0, -13); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(rx, ry);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.rotate((t || 0) * 0.06 + 1.1); ctx.lineTo(0, -9); ctx.stroke();
    ctx.restore();
    el(ctx, P.brDk, rx, ry, 2.5, 2.5);
    ctx.restore();
    if (!isTop && c === 10) drawGlow(ctx, rx, ry, 42, "255,232,156", 0.20 + 0.08 * p);
  }

  function drawBanner(ctx, x, y, w, h, t, ph) {
    const sw = Math.sin((t || 0) * 2.4 + ph) * 1.4;
    fr(ctx, P.brDk, x - 1, y - 1, w + 2, 2); fr(ctx, P.brHi, x - 2, y - 1, 2, 2); fr(ctx, P.brHi, x + w, y - 1, 2, 2);
    ctx.save(); ctx.fillStyle = P.em;
    ctx.beginPath();
    ctx.moveTo(x, y + 1); ctx.lineTo(x + w, y + 1);
    ctx.lineTo(x + w + sw, y + h); ctx.lineTo(x + w * 0.5 + sw * 0.7, y + h - 4);
    ctx.lineTo(x + sw, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = P.brLt; ctx.lineWidth = 1.1; ctx.stroke();
    fr(ctx, P.brHi, x + w * 0.5 - 2 + sw * 0.4, y + h * 0.35, 4, 4);
    ctx.restore();
  }

  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const lm = s && s.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const f = (col, x, y, w, h) => fr(ctx, col, sx + x, sy + y, w, h);
    void nW; void sW; void wW; void eW; void th;

    // 1. Intérieur : PNJ solides & mobilier tranché
    if (inRect(c, r, room)) {
      const idx = getArchIdx(lm), key = c + "," + r;
      if (idx && idx.npcs[key]) { drawNpc(ctx, sx, sy, idx.npcs[key], t); return true; }
      if (idx && idx.props[key]) { drawPropSlice(ctx, sx, sy, idx.props[key], t); return true; }
      return true;
    }

    // 2. Mur Nord (r=0 corniche, r=1..2 calcaire ivoire + lambris cèdre + rosace + vitraux)
    if (c >= room.x0 && c <= room.x1 && r >= 0 && r <= 2) {
      if (r === 0) {
        f(P.void, 0, 0, T, T); f(P.ivoryMid, 0, 15, T, 17);
        f(P.ivoryHi, 0, 15, T, 3); f(P.brLt, 0, 29, T, 3);
        return true;
      }
      // Appareil calcaire ivoire lumineux
      f(P.ivory, 0, 0, T, T);
      for (let py = 0; py < T; py += 8) {
        const off = ((py / 8 + r) & 1) * 8;
        f(P.ivoryDk, 0, py, T, 1); f(P.ivoryHi, 0, py + 1, T, 1);
        f(P.ivoryDk, off, py, 1, 8); f(P.ivoryDk, off + 16, py, 1, 8);
      }
      // Pilastres de laiton/ivoire
      if (c === 2 || c === 8 || c === 13 || c === 19) { f(P.ivoryHi, 11, 0, 10, T); f(P.brLt, 10, 0, 1, T); f(P.brLt, 21, 0, 1, T); }
      // Lambris de cèdre chaud en bas du mur Nord
      if (r === 2) {
        f(P.w1, 0, 22, T, 10); f(P.w2, 0, 23, T, 3);
        f(P.br, 0, 20, T, 2); f(P.brHi, 0, 20, T, 1);
      }
      // Grande rosace-horloge & 4 vitraux lancettes
      if (c === 10 || c === 11) drawRoseClock(ctx, sx, sy, c, r === 1, t);
      else if (c === 4 || c === 6 || c === 15 || c === 17) drawLancetWindow(ctx, sx, sy, r === 1, t, c * 0.6);
      else if (r === 2 && (c === 8 || c === 13)) drawBanner(ctx, sx + 9, sy + 2, 14, 24, t, c * 0.5);
      else if (r === 2 && (c === 3 || c === 7 || c === 14 || c === 18)) {
        const p = osc(t, 4.4, c);
        f(P.brDk, 13, 8, 6, 9); f(P.brHi, 14, 9, 4, 5);
        drawGlow(ctx, sx + 16, sy + 11, 18, "255,216,120", 0.18 + 0.08 * p);
      }
      return true;
    }

    // 3. Murs latéraux Ouest (c=1) & Est (c=20) en coupe
    if ((c === 1 || c === 20) && r >= 1 && r <= 20) {
      const isW = c === 1;
      f(P.void, 0, 0, T, T);
      f(P.ivory, isW ? 18 : 0, 0, 14, T);
      f(P.ivoryHi, isW ? 20 : 8, 0, 4, T);
      f(P.w1, isW ? 26 : 0, 0, 6, T);
      f(P.brLt, isW ? 26 : 5, 0, 1, T);
      if (r === 6 || r === 11 || r === 16) {
        const lx = isW ? 22 : 4;
        f(P.brDk, lx, 8, 6, 12); f(P.watLt, lx + 1, 10, 4, 8); f(P.watHi, lx + 1, 10, 2, 4);
      }
      return true;
    }

    // 4. Mur Sud (r=20) encadrant la double porte vers la Cour des Automates
    if (r === 20 && c >= 2 && c <= 19) {
      if (c === 10 || c === 11) return true;
      f(P.void, 0, 14, T, 18); f(P.ivoryDk, 0, 0, T, 14);
      f(P.ivoryHi, 0, 2, T, 9); f(P.brLt, 0, 2, T, 2); f(P.w1, 0, 11, T, 3);
      if (c === 9 || c === 12) {
        f(P.ivory, 4, -6, 24, 24); f(P.brLt, 4, -6, 24, 3); f(P.br, 4, 14, 24, 3);
        f(P.brHi, 12, 1, 8, 8); f(osc(t, 4.6, c) > 0.4 ? "#fffbe0" : P.brLt, 14, 3, 4, 4);
      }
      return true;
    }

    f(P.void, 0, 0, T, T);
    return true;
  }

  /* === 8. SORTIE SUD & AMBIANCE INTÉRIEURE SOLAIRE === */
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
    // Découpe stricte à l'intérieur de la salle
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

  /* === 9. ENREGISTREMENT & EXPORT === */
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
    VERSION: "V8.0-v80c",
    drawGroundTile,
    drawGroundDecal() { return true; },
    drawWallTile,
    drawWallCanopy() { return true; },
    drawReliefTile,
    drawAtmosphere
  };
})();
