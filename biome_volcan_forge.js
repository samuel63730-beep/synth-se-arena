/* ============================================================================
   BIOME 5 — VOLCAN CENDRÉ : INTÉRIEUR GRANDE FORGE DES CENDRES (Z8, v79n)
   Architecture dédiée alignée sur la Forge-Bastion volcanique (Z1) :
   - Murs périphériques coordonnées-pilotés (jamais cassés par le mobilier Nord)
   - Aile Forge Ouest (basalte, bronze, fer forgé, grand double haut-fourneau allumé)
   - Aile Quartiers Est (colombages chaleureux, plancher chêne uniforme, bibliothèque,
     lits jumeaux + chevet bougie, table rustique, établi de cartographie du Volcan)
   - Mobilier 100 % découpé par tranche (dx, dy) pour un Y-sorting parfait et zéro pop-in
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const VH = WE._volcanRenderHelpers;
  if (!VH) return;

  const T_PATH    = WE.T_PATH    !== undefined ? WE.T_PATH    : 1;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T         = WE.TILE_PX   || 32;
  const { sprClean, drawGlow, drawShadow, osc, tileHash } = VH;

  /* Palette harmonisée sur la Forge-Bastion Z1 (basalte, obsidienne, bronze, chêne, magma) */
  const FP = {
    void:  "#140e11",
    out:   "#1b1418", out2:  "#281d22",
    bas0:  "#2c2126", bas1:  "#382b31", bas2:  "#4b3b42", bas3: "#634e54", basHi: "#80686c",
    obs0:  "#1e171c", obs1:  "#2a2027", obs2:  "#3c2e36", obs3: "#52404a",
    brz0:  "#472010", brz1:  "#632f18", brz2:  "#944820", brz3: "#c76e2a", brz4:  "#e89a3e", brzHi: "#ffd475",
    irn0:  "#18151c", irn1:  "#25212b", irn2:  "#3b3644", irn3: "#595466", irnHi: "#827c92",
    wod0:  "#281611", wod1:  "#3d231a", wod2:  "#593524", wod3: "#754830", wod4:  "#94603e", wodHi: "#b37c52",
    plst0: "#7a5b44", plst1: "#947154", plst2: "#ab8766",
    flS0:  "#382f37", flS1:  "#413640", flS2:  "#4a3e49", flS3: "#574954",
    flP0:  "#524449", flP1:  "#5e4e54", flP2:  "#6b595f",
    flW0:  "#6b442a", flW1:  "#7b5032", flW2:  "#8b5d3b", flW3: "#996944",
    lav0:  "#5c0d09", lav1:  "#8c1810", lav2:  "#cc3014", lav3: "#f2641a", lav4:  "#ffa22b", lav5:  "#fff294",
    rug0:  "#4a1017", rug1:  "#6e1a22", rug2:  "#8a242c", rug3: "#a33338"
  };

  const fr = (ctx, col, x, y, w, h) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  };
  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const makeCanvas = (w, h) => {
    if (typeof document === "undefined") return null;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d");
    if (g) g.imageSmoothingEnabled = false;
    return g ? cv : null;
  };
  const pxR = (g, col, x, y, w, h) => {
    g.fillStyle = col;
    g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  };

  /* Cache de sprites découpés proprement par tuile (vitrines & bacs fdr_blacksmith) */
  let _furnaceCanvas = null;
  let _mapTableCanvas = null;
  const _atlasKeyCache = {};

  function getAtlasRect(key) {
    const atlas = (window.MapEngine && window.MapEngine.SpriteAtlas) || window.SpriteAtlas;
    if (!atlas || !atlas.isReady || !atlas.isReady(key)) return null;
    return atlas;
  }

  function drawAtlasSlice(ctx, key, dx, dy, tw, th, sx, sy, w, h, oy) {
    const cacheKey = `${key}_${tw}_${th}`;
    let cv = _atlasKeyCache[cacheKey];
    if (!cv) {
      const atlas = getAtlasRect(key);
      if (!atlas) return false;
      cv = makeCanvas(tw * T, th * T);
      if (!cv) return false;
      const g = cv.getContext("2d");
      g.imageSmoothingEnabled = false;
      sprClean(g, key, 0, 0, tw * T, th * T);
      _atlasKeyCache[cacheKey] = cv;
    }
    ctx.drawImage(cv, dx * T, dy * T, T, T, Math.round(sx), Math.round(sy + (oy || 0)), w || T, h || T);
    return true;
  }

  /* 1. DOUBLE HAUT-FOURNEAU VOLCANIQUE (128×128 = 4×3 tuiles + 32px de hotte/cheminées sur le mur Nord) */
  function getFurnaceCanvas() {
    if (_furnaceCanvas) return _furnaceCanvas;
    const cv = makeCanvas(128, 128);
    if (!cv) return null;
    const g = cv.getContext("2d");

    // 2 cheminées montant contre le mur Nord (x=14..38 et x=90..114, y=0..34)
    for (const cx of [14, 90]) {
      pxR(g, FP.out, cx - 2, 0, 28, 36);
      pxR(g, FP.obs1, cx, 0, 24, 34);
      pxR(g, FP.obs2, cx + 2, 0, 14, 34);
      pxR(g, FP.obs3, cx + 2, 0, 4, 34);
      pxR(g, FP.obs0, cx + 19, 0, 5, 34);
      // Cerclages de fer & rivets bronze (sans dépasser le bord supérieur du mur)
      for (const cy of [8, 20]) {
        pxR(g, FP.irn0, cx - 2, cy, 28, 4);
        pxR(g, FP.irn2, cx - 1, cy + 1, 26, 2);
        pxR(g, FP.brz3, cx + 2, cy + 1, 2, 2);
        pxR(g, FP.brz3, cx + 20, cy + 1, 2, 2);
      }
      // Bouche sombre de tirage au sommet du conduit
      pxR(g, FP.out, cx - 1, 0, 26, 3);
    }

    // Bandeau supérieur hotte de forge (y=26..50, x=4..124)
    pxR(g, FP.out, 2, 26, 124, 100);
    pxR(g, FP.bas1, 4, 28, 120, 96);
    // Couronne de bronze martelé
    pxR(g, FP.brz1, 3, 28, 122, 6);
    pxR(g, FP.brz3, 4, 29, 120, 2);
    pxR(g, FP.brzHi, 8, 29, 112, 1);
    for (let rx = 8; rx <= 120; rx += 12) pxR(g, FP.brz0, rx, 32, 2, 2);

    // Maçonnerie de basalte assisée (y=36..118)
    for (let row = 0; row < 10; row++) {
      const yy = 36 + row * 8;
      const sh = (row & 1) * 8;
      pxR(g, FP.out2, 4, yy, 120, 1);
      for (let bx = 4 - sh; bx < 124; bx += 16) {
        const x0 = Math.max(4, bx), x1 = Math.min(124, bx + 15);
        const h = (row * 19 + Math.floor((bx + 20) / 16) * 7) & 3;
        pxR(g, h === 0 ? FP.bas0 : (h === 3 ? FP.bas3 : FP.bas2), x0, yy + 1, x1 - x0, 7);
        pxR(g, FP.basHi, x0, yy + 1, x1 - x0 - 1, 1);
        if (bx >= 4 && bx < 124) pxR(g, FP.out2, bx, yy, 1, 8);
      }
    }

    // Pilier central en obsidienne + blason de flamme en bronze (x=54..74)
    pxR(g, FP.out, 53, 34, 22, 92);
    pxR(g, FP.obs1, 55, 36, 18, 88);
    pxR(g, FP.obs2, 57, 36, 8, 88);
    pxR(g, FP.brz2, 55, 36, 18, 3);
    pxR(g, FP.brz2, 55, 114, 18, 3);
    // Médaillon central
    pxR(g, FP.brz1, 58, 52, 12, 18);
    pxR(g, FP.brz3, 59, 53, 10, 16);
    pxR(g, FP.obs0, 61, 55, 6, 12);
    pxR(g, FP.lav3, 62, 59, 4, 6);
    pxR(g, FP.lav5, 63, 61, 2, 3);
    // Conduits bronze verticaux
    pxR(g, FP.brz0, 62, 74, 4, 38);
    pxR(g, FP.brz3, 63, 74, 2, 38);
    pxR(g, FP.brzHi, 63, 74, 1, 34);

    // 2 grandes arches de foyer (x=10..48 et x=80..118, y=58..112)
    for (const ax of [10, 80]) {
      // Cadre en fer forgé & bronze
      pxR(g, FP.out, ax - 2, 56, 42, 60);
      pxR(g, FP.irn2, ax, 58, 38, 56);
      pxR(g, FP.irn3, ax + 1, 59, 36, 2);
      pxR(g, FP.brz2, ax + 2, 60, 34, 2);
      // Rivets autour de l'arche
      for (const rx of [ax + 1, ax + 35]) {
        for (const ry of [66, 80, 94, 108]) pxR(g, FP.brz3, rx, ry, 2, 2);
      }
      // Cavité du foyer (fond sombre rempli dynamiquement par le magma)
      pxR(g, FP.lav0, ax + 5, 66, 28, 44);
      // Chanfrein d'arche en haut
      pxR(g, FP.irn2, ax + 5, 66, 5, 5);
      pxR(g, FP.irn2, ax + 28, 66, 5, 5);
      pxR(g, FP.out, ax + 4, 65, 30, 2);
      // Rebord inférieur (bouche d'alimentation + cendrier)
      pxR(g, FP.bas0, ax - 2, 110, 42, 16);
      pxR(g, FP.irn1, ax, 110, 38, 5);
      pxR(g, FP.irn3, ax + 2, 111, 34, 1);
      // Grille de cendrier sous l'arche
      for (let gx = ax + 6; gx <= ax + 30; gx += 4) pxR(g, FP.lav1, gx, 117, 2, 5);
    }

    // Pilastres latéraux gauche/droite & socle lourd
    for (const px of [4, 118]) {
      pxR(g, FP.obs1, px, 34, 6, 90);
      pxR(g, FP.obs3, px + 1, 34, 2, 90);
      pxR(g, FP.brz2, px, 52, 6, 3);
      pxR(g, FP.brz2, px, 108, 6, 3);
    }
    pxR(g, FP.out, 2, 122, 124, 6);
    pxR(g, FP.bas0, 4, 122, 120, 4);
    pxR(g, FP.bas2, 4, 122, 120, 1);

    _furnaceCanvas = cv;
    return cv;
  }

  function drawFurnaceSlice(ctx, sx, sy, dx, dy, t) {
    const cv = getFurnaceCanvas();
    if (!cv) return false;
    if (dy === 0) {
      // Tranche haute : inclut les 32px de cheminées & hotte montant devant le mur Nord
      ctx.drawImage(cv, dx * 32, 0, 32, 64, Math.round(sx), Math.round(sy - 32), 32, 64);
    } else {
      ctx.drawImage(cv, dx * 32, 32 + dy * 32, 32, 32, Math.round(sx), Math.round(sy), 32, 32);
    }
    // Animation magma & flammes dans les 2 foyers (g: x=15..43, d: x=85..113)
    if (dy === 1 || dy === 2) {
      const p0 = osc(t, 6.2, 0.4), p1 = osc(t, 7.1, 2.1);
      const fireX0 = dx === 0 ? 15 : (dx === 1 ? 0 : (dx === 2 ? 21 : 0));
      const fireW  = dx === 0 ? 17 : (dx === 1 ? 11 : (dx === 2 ? 11 : 17));
      const isLeftFire  = dx === 0 || dx === 1;
      const isRightFire = dx === 2 || dx === 3;
      if (isLeftFire || isRightFire) {
        const pulse = isLeftFire ? p0 : p1;
        const fx = sx + fireX0;
        if (dy === 1) {
          // Haut des flammes
          fr(ctx, FP.lav2, fx, sy + 10, fireW, 22);
          fr(ctx, FP.lav3, fx + 1, sy + 14, Math.max(2, fireW - 2), 18);
          for (let i = 0; i < Math.floor(fireW / 4); i++) {
            const flick = Math.sin((t || 0) * 11 + i * 1.9 + dx) * 3;
            const lh = 8 + flick + pulse * 4;
            fr(ctx, FP.lav4, fx + i * 4 + 1, sy + 32 - lh, 3, lh);
            fr(ctx, FP.lav5, fx + i * 4 + 1, sy + 32 - lh * 0.55, 2, lh * 0.55);
          }
          // Barreaux fer forgé devant le foyer
          fr(ctx, FP.irn0, fx, sy + 22, fireW, 2);
        } else {
          // Lit de braises & grille incandescente
          fr(ctx, FP.lav2, fx, sy, fireW, 14);
          fr(ctx, FP.lav4, fx, sy, fireW, 7);
          fr(ctx, pulse > 0.5 ? FP.lav5 : FP.lav4, fx + 1, sy + 1, Math.max(2, fireW - 2), 4);
          for (let gx = 0; gx < fireW; gx += 6) fr(ctx, FP.irn0, fx + gx, sy, 2, 14);
          // Cendrier chaud sous l'arche
          fr(ctx, `rgba(255, 130, 32, ${(0.35 + 0.30 * pulse).toFixed(2)})`, fx, sy + 21, fireW, 5);
        }
      }
    }
    return true;
  }

  /* 2. GRAND ÉTABLI DE CARTOGRAPHIE DU VOLCAN (96×64 = 3×2 tuiles) */
  function getMapTableCanvas() {
    if (_mapTableCanvas) return _mapTableCanvas;
    const cv = makeCanvas(96, 64);
    if (!cv) return null;
    const g = cv.getContext("2d");

    // Plateau chêne épais & chanfreins bronze
    pxR(g, FP.out, 2, 6, 92, 54);
    pxR(g, FP.wod1, 4, 8, 88, 38);
    pxR(g, FP.wod3, 4, 8, 88, 34);
    // Lattes horizontales
    for (let ly = 16; ly < 42; ly += 8) pxR(g, FP.wod2, 4, ly, 88, 1);
    pxR(g, FP.wodHi, 4, 8, 88, 2);
    // Tranche avant + 2 tiroirs à poignées laiton
    pxR(g, FP.wod0, 4, 42, 88, 10);
    pxR(g, FP.wod1, 4, 42, 88, 8);
    for (const tx of [14, 54]) {
      pxR(g, FP.wod0, tx, 44, 28, 5);
      pxR(g, FP.wod2, tx + 1, 45, 26, 3);
      pxR(g, FP.brz3, tx + 12, 46, 4, 2);
    }
    // 4 pieds épais
    for (const lx of [6, 82]) {
      pxR(g, FP.wod0, lx, 52, 8, 8);
      pxR(g, FP.brz1, lx, 56, 8, 2);
    }
    // Coins renforcés bronze
    for (const [cx, cy] of [[4, 8], [86, 8], [4, 38], [86, 38]]) {
      pxR(g, FP.brz2, cx, cy, 6, 4);
      pxR(g, FP.brzHi, cx + 1, cy + 1, 2, 1);
    }

    // Grande carte parchemin déroulée du Volcan (x=14..68, y=12..38)
    pxR(g, FP.wod0, 13, 12, 56, 28);
    pxR(g, "#dfd0a6", 15, 13, 52, 26);
    pxR(g, "#cbb885", 15, 36, 52, 3);
    pxR(g, "#efe5c6", 16, 14, 50, 2);
    // Cratère central rouge + pistes ocres
    pxR(g, "#9c3824", 36, 20, 10, 8);
    pxR(g, "#e05a2b", 38, 22, 6, 4);
    pxR(g, "#ffd475", 40, 23, 2, 2);
    pxR(g, "#8c5a34", 20, 32, 18, 2);
    pxR(g, "#8c5a34", 46, 25, 16, 2);
    pxR(g, "#594832", 26, 17, 10, 1);
    // Rose des vents minuscule
    pxR(g, "#2a1f16", 58, 17, 5, 1);
    pxR(g, "#2a1f16", 60, 15, 1, 5);
    // Punaises rubis aux angles
    for (const [px, py] of [[16, 14], [65, 14], [16, 37], [65, 37]]) pxR(g, "#b91c1c", px, py, 2, 2);

    // Rouleaux de parchemins & compas laiton (droite)
    pxR(g, "#9e8658", 74, 14, 12, 6);
    pxR(g, "#dfd0a6", 75, 15, 10, 4);
    pxR(g, "#7c2d12", 79, 14, 2, 6);
    pxR(g, FP.brz3, 74, 24, 6, 6);
    pxR(g, "#7dd3fc", 75, 25, 4, 4);
    // Lingots & cristal de roche volcanique
    pxR(g, "#c084fc", 72, 33, 5, 6);
    pxR(g, "#e9d5ff", 73, 34, 2, 3);
    pxR(g, FP.brz4, 80, 34, 7, 4);
    pxR(g, FP.brzHi, 81, 34, 5, 1);

    _mapTableCanvas = cv;
    return cv;
  }

  /* 3. MOBILIER PIXEL-ART SUR MESURE (ENCLUMES, BRASERO, BIBLIOTHÈQUE, LITS, TABLE, TONNEAUX) */
  function drawAnvilProp(ctx, sx, sy, dx, isFirst, t) {
    if (dx === 0) drawShadow(ctx, sx + 32, sy + 27, 26, 5.5, 0.36);
    if (dx === 0) {
      // Billot chêne massif cerclé de fer + corne d'enclume gauche
      fr(ctx, FP.out, sx + 6, sy + 12, 26, 16);
      fr(ctx, FP.wod1, sx + 8, sy + 14, 24, 13);
      fr(ctx, FP.wod2, sx + 10, sy + 14, 8, 12);
      fr(ctx, FP.irn2, sx + 8, sy + 20, 24, 3);
      // Enclume (corne pointue à gauche + table acier continue sur dx=1)
      fr(ctx, FP.out, sx + 3, sy + 3, 29, 12);
      fr(ctx, FP.irn1, sx + 5, sy + 5, 27, 8);
      fr(ctx, FP.irn3, sx + 10, sy + 4, 22, 4);
      fr(ctx, FP.irnHi, sx + 12, sy + 4, 20, 2);
      if (isFirst) {
        // Lame incandescente posée sur l'enclume
        const p = osc(t, 4.5, 0.5);
        fr(ctx, FP.lav3, sx + 16, sy + 1, 16, 4);
        fr(ctx, p > 0.4 ? FP.lav5 : FP.lav4, sx + 18, sy + 2, 13, 2);
      } else {
        // Petit marteau posé dessus
        fr(ctx, FP.wod2, sx + 14, sy + 2, 14, 2);
        fr(ctx, FP.irnHi, sx + 24, sy, 6, 6);
      }
    } else {
      // Côté droit du billot + talon de l'enclume + accessoire
      fr(ctx, FP.out, sx, sy + 12, 22, 16);
      fr(ctx, FP.wod1, sx, sy + 14, 20, 13);
      fr(ctx, FP.wod0, sx + 14, sy + 14, 6, 13);
      fr(ctx, FP.irn2, sx, sy + 20, 20, 3);
      fr(ctx, FP.out, sx, sy + 3, 22, 12);
      fr(ctx, FP.irn1, sx, sy + 5, 20, 8);
      fr(ctx, FP.irn3, sx, sy + 4, 18, 4);
      fr(ctx, FP.irnHi, sx, sy + 4, 16, 2);
      if (isFirst) {
        // Pinces de forgeron posées à droite
        fr(ctx, FP.irn2, sx + 6, sy + 2, 12, 2);
        fr(ctx, FP.lav4, sx, sy + 2, 5, 2);
      } else {
        // Seau d'eau de trempe posé contre le billot
        fr(ctx, FP.out, sx + 19, sy + 15, 11, 12);
        fr(ctx, FP.wod2, sx + 20, sy + 16, 9, 10);
        fr(ctx, "#38bdf8", sx + 21, sy + 17, 7, 3);
        fr(ctx, FP.irn2, sx + 20, sy + 21, 9, 2);
      }
    }
  }

  function drawForgeBrazier(ctx, sx, sy, t) {
    drawShadow(ctx, sx + 16, sy + 28, 12, 4.5, 0.38);
    // Trépied en fer forgé
    fr(ctx, FP.out, sx + 5, sy + 20, 5, 9);
    fr(ctx, FP.out, sx + 22, sy + 20, 5, 9);
    fr(ctx, FP.irn2, sx + 6, sy + 20, 3, 8);
    fr(ctx, FP.irn2, sx + 23, sy + 20, 3, 8);
    fr(ctx, FP.irn1, sx + 14, sy + 21, 4, 8);
    // Vasque bronze & fer
    fr(ctx, FP.out, sx + 3, sy + 10, 26, 13);
    fr(ctx, FP.irn1, sx + 5, sy + 12, 22, 9);
    fr(ctx, FP.brz2, sx + 5, sy + 12, 22, 3);
    fr(ctx, FP.brzHi, sx + 8, sy + 12, 16, 1);
    // Braises & flamme vivante
    const p = osc(t, 7.5, 1.3);
    fr(ctx, FP.lav1, sx + 7, sy + 7, 18, 6);
    fr(ctx, FP.lav3, sx + 9, sy + 4 - p * 3, 14, 9 + p * 3);
    fr(ctx, FP.lav4, sx + 11, sy + 1 - p * 4, 10, 10 + p * 4);
    fr(ctx, FP.lav5, sx + 13, sy + 3 - p * 2, 6, 6 + p * 2);
  }

  function drawBookshelfTile(ctx, sx, sy, dx) {
    const oy = sy - 14;
    fr(ctx, FP.out, sx, oy, T, 44);
    fr(ctx, FP.wod1, sx + 1, oy + 1, T - 2, 42);
    fr(ctx, FP.wod3, sx + 1, oy + 1, T - 2, 3);
    fr(ctx, FP.brz2, sx + 1, oy + 1, T - 2, 1);
    const cols = ["#8f1d24", "#c76e2a", "#4a2c54", "#9c4020", "#c8a048", "#324c38", "#6e221e"];
    for (let row = 0; row < 3; row++) {
      const ry = oy + 5 + row * 12;
      fr(ctx, FP.wod0, sx + 2, ry, T - 4, 9);
      for (let bx = 0; bx < 6; bx++) {
        const idx = (row * 5 + bx + dx * 3) % cols.length;
        const bh = (bx % 3 === 0) ? 8 : 7;
        fr(ctx, cols[idx], sx + 3 + bx * 4 + (bx >= 3 ? 2 : 0), ry + (9 - bh), 3, bh);
        fr(ctx, "rgba(255,228,150,0.45)", sx + 3 + bx * 4 + (bx >= 3 ? 2 : 0), ry + (9 - bh) + 2, 3, 1);
      }
      fr(ctx, FP.wod2, sx + 1, ry + 9, T - 2, 2);
    }
    fr(ctx, FP.wod0, sx + 1, oy + 41, T - 2, 3);
    if (dx === 0) {
      // Petit livre couché et fiole ambrée sur la corniche gauche (ne touche pas la fenêtre Est)
      fr(ctx, FP.brz3, sx + 6, oy - 3, 10, 3);
      fr(ctx, "#8f1d24", sx + 7, oy - 5, 8, 2);
    }
  }

  function drawBedSlice(ctx, sx, sy, dx, dy, isWarmAmber) {
    const b0 = isWarmAmber ? "#7a3b14" : "#5c161e";
    const b1 = isWarmAmber ? "#b85c1e" : "#8f242c";
    const b2 = isWarmAmber ? "#e69032" : "#b8383d";
    if (dy === 0) {
      // Lit 2×2 orienté Est-Ouest : tête de lit en chêne + oreiller à droite (mur Est)
      fr(ctx, FP.out, sx + (dx === 0 ? 2 : 0), sy + 6, dx === 0 ? 30 : 31, 26);
      fr(ctx, FP.wod1, sx + (dx === 0 ? 4 : 0), sy + 8, dx === 0 ? 28 : 29, 24);
      // Cadre bois supérieur
      fr(ctx, FP.wod3, sx + (dx === 0 ? 4 : 0), sy + 8, dx === 0 ? 28 : 24, 3);
      if (dx === 0) {
        // Couverture repliée + drap crème
        fr(ctx, b1, sx + 6, sy + 11, 18, 21);
        fr(ctx, b2, sx + 6, sy + 12, 18, 5);
        fr(ctx, "#e8dec8", sx + 24, sy + 11, 8, 21);
        fr(ctx, "#f4ecdc", sx + 25, sy + 12, 6, 17);
        // Pied de lit chêne gauche
        fr(ctx, FP.wod3, sx + 3, sy + 7, 4, 25);
        fr(ctx, FP.brz3, sx + 4, sy + 9, 2, 3);
      } else {
        // Oreiller crème + tête de lit sculptée
        fr(ctx, "#e8dec8", sx, sy + 11, 6, 21);
        fr(ctx, "#d8ccb2", sx + 6, sy + 12, 15, 19);
        fr(ctx, "#f4ecdc", sx + 8, sy + 13, 11, 13);
        fr(ctx, FP.wod2, sx + 22, sy + 2, 8, 30);
        fr(ctx, FP.wod3, sx + 23, sy + 4, 5, 28);
        fr(ctx, FP.brz3, sx + 23, sy + 3, 5, 2);
      }
      fr(ctx, b0, sx + (dx === 0 ? 6 : 0), sy + 30, dx === 0 ? 18 : 0, 2);
    } else {
      // Bas du lit : couverture tendue avec broderie dorée et ombre douce
      fr(ctx, FP.out, sx + (dx === 0 ? 2 : 0), sy, dx === 0 ? 30 : 31, 26);
      fr(ctx, FP.wod1, sx + (dx === 0 ? 4 : 0), sy, dx === 0 ? 28 : 29, 24);
      if (dx === 0) {
        fr(ctx, FP.wod3, sx + 3, sy, 4, 22);
        fr(ctx, b1, sx + 6, sy, 26, 17);
        fr(ctx, b2, sx + 6, sy + 2, 26, 4);
        fr(ctx, FP.brz4, sx + 18, sy + 8, 12, 2);
        fr(ctx, FP.brz3, sx + 15, sy + 10, 17, 2);
        fr(ctx, b0, sx + 6, sy + 15, 26, 3);
      } else {
        fr(ctx, b1, sx, sy, 22, 17);
        fr(ctx, b2, sx, sy + 2, 22, 4);
        fr(ctx, FP.brz4, sx, sy + 8, 10, 2);
        fr(ctx, FP.brz3, sx, sy + 10, 12, 2);
        fr(ctx, b0, sx, sy + 15, 22, 3);
        fr(ctx, FP.wod2, sx + 22, sy, 8, 22);
        fr(ctx, FP.wod3, sx + 23, sy, 5, 19);
        fr(ctx, FP.brz2, sx + 23, sy + 15, 5, 4);
      }
      fr(ctx, FP.wod3, sx + (dx === 0 ? 4 : 0), sy + 19, dx === 0 ? 28 : 23, 4);
      fr(ctx, "rgba(12,6,10,0.32)", sx + (dx === 0 ? 4 : 0), sy + 25, dx === 0 ? 28 : 29, 4);
    }
  }

  function drawNightstand(ctx, sx, sy, t) {
    drawShadow(ctx, sx + 16, sy + 27, 11, 4, 0.34);
    fr(ctx, FP.out, sx + 6, sy + 6, 22, 22);
    fr(ctx, FP.wod2, sx + 8, sy + 8, 18, 18);
    fr(ctx, FP.wod3, sx + 8, sy + 8, 18, 6);
    fr(ctx, FP.wod0, sx + 10, sy + 16, 14, 7);
    fr(ctx, FP.brz3, sx + 15, sy + 19, 4, 2);
    // Bougie allumée
    const p = osc(t, 8.2, 2.0);
    fr(ctx, FP.brz2, sx + 13, sy + 7, 8, 3);
    fr(ctx, "#f4ecdc", sx + 15, sy + 2, 4, 6);
    fr(ctx, FP.lav4, sx + 15, sy - 2 - p * 1.5, 4, 4);
    fr(ctx, FP.lav5, sx + 16, sy - 1 - p, 2, 3);
  }

  function drawDiningTableSlice(ctx, sx, sy, dx, t) {
    drawShadow(ctx, sx + 16, sy + 28, 15, 4.5, 0.34);
    // Tabouret rond chêne sur le devant (bas gauche/droite)
    const stX = dx === 0 ? sx + 4 : sx + 16;
    fr(ctx, FP.out, stX, sy + 22, 12, 8);
    fr(ctx, FP.wod2, stX + 1, sy + 22, 10, 5);
    fr(ctx, FP.wod0, stX + 2, sy + 27, 2, 3);
    fr(ctx, FP.wod0, stX + 8, sy + 27, 2, 3);
    // Plateau table rustique
    fr(ctx, FP.out, sx + (dx === 0 ? 1 : 0), sy - 2, dx === 0 ? 31 : 31, 24);
    fr(ctx, FP.wod3, sx + (dx === 0 ? 3 : 0), sy, dx === 0 ? 29 : 29, 14);
    fr(ctx, FP.wodHi, sx + (dx === 0 ? 3 : 0), sy, dx === 0 ? 29 : 29, 2);
    fr(ctx, FP.wod2, sx + (dx === 0 ? 3 : 0), sy + 6, dx === 0 ? 29 : 29, 1);
    fr(ctx, FP.wod1, sx + (dx === 0 ? 3 : 0), sy + 14, dx === 0 ? 29 : 29, 6);
    // Pieds
    if (dx === 0) fr(ctx, FP.wod0, sx + 5, sy + 20, 5, 6);
    else fr(ctx, FP.wod0, sx + 22, sy + 20, 5, 6);
    // Couvert & bougie
    if (dx === 0) {
      // Assiette crème + chope bronze
      fr(ctx, "#d8ccb2", sx + 10, sy + 4, 10, 7);
      fr(ctx, "#f4ecdc", sx + 12, sy + 5, 6, 4);
      fr(ctx, FP.brz2, sx + 24, sy + 3, 6, 7);
      fr(ctx, "#f4ecdc", sx + 25, sy + 2, 4, 2);
    } else {
      // Chandelier bronze + bougie allumée
      const p = osc(t, 7.6, 0.9);
      fr(ctx, FP.brz3, sx + 6, sy + 6, 7, 3);
      fr(ctx, "#f4ecdc", sx + 8, sy, 3, 6);
      fr(ctx, FP.lav4, sx + 8, sy - 4 - p * 1.5, 3, 4);
      fr(ctx, FP.lav5, sx + 9, sy - 3 - p, 2, 2);
      // Bol chaud
      fr(ctx, "#7c2d12", sx + 18, sy + 4, 8, 6);
      fr(ctx, "#e08d3c", sx + 19, sy + 5, 6, 2);
    }
  }

  function drawBarrelUnit(ctx, sx, sy, hasTopMug) {
    drawShadow(ctx, sx + 16, sy + 27, 11, 4, 0.36);
    fr(ctx, FP.out, sx + 5, sy + 2, 22, 26);
    fr(ctx, FP.wod1, sx + 7, sy + 4, 18, 22);
    fr(ctx, FP.wod3, sx + 9, sy + 4, 10, 22);
    fr(ctx, FP.wod4, sx + 10, sy + 5, 4, 20);
    // Dessus ovale du tonneau
    fr(ctx, FP.wod2, sx + 8, sy + 4, 16, 6);
    fr(ctx, FP.wod0, sx + 9, sy + 5, 14, 4);
    fr(ctx, FP.wod3, sx + 10, sy + 5, 12, 3);
    // Cerclages de fer forgé
    fr(ctx, FP.irn2, sx + 6, sy + 10, 20, 3);
    fr(ctx, FP.irn2, sx + 6, sy + 20, 20, 3);
    fr(ctx, FP.irnHi, sx + 9, sy + 10, 6, 1);
    if (hasTopMug) {
      fr(ctx, FP.brz2, sx + 12, sy - 1, 7, 6);
      fr(ctx, FP.brzHi, sx + 13, sy, 2, 4);
    }
  }

  function drawOreCratesSlice(ctx, sx, sy, dx) {
    drawShadow(ctx, sx + 16, sy + 27, 14, 4.5, 0.34);
    if (dx === 0) {
      // Caisse en bois remplie de lingots de bronze/fer
      fr(ctx, FP.out, sx + 2, sy + 4, 28, 24);
      fr(ctx, FP.wod2, sx + 4, sy + 6, 24, 20);
      fr(ctx, FP.wod3, sx + 4, sy + 6, 24, 4);
      fr(ctx, FP.wod0, sx + 4, sy + 16, 24, 2);
      // Lingots empilés
      fr(ctx, FP.brz4, sx + 7, sy + 1, 8, 5);
      fr(ctx, FP.brzHi, sx + 8, sy + 1, 6, 1);
      fr(ctx, FP.irn3, sx + 16, sy + 2, 9, 4);
      fr(ctx, FP.irnHi, sx + 17, sy + 2, 7, 1);
    } else {
      // Caisse fermée renforcée de fer
      fr(ctx, FP.out, sx + 1, sy + 6, 27, 22);
      fr(ctx, FP.wod1, sx + 3, sy + 8, 23, 18);
      fr(ctx, FP.wod3, sx + 3, sy + 8, 23, 5);
      fr(ctx, FP.irn2, sx + 3, sy + 14, 23, 2);
      fr(ctx, FP.wod0, sx + 14, sy + 8, 2, 18);
      fr(ctx, FP.brz3, sx + 13, sy + 13, 4, 4);
    }
  }

  /* 4. DISTRIBUTEUR DE MOBILIER PAR EMPLACEMENT (dx, dy) */
  function findPropAt(lm, c, r) {
    const props = lm && lm.interiorProps;
    if (!props) return null;
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      const pw = p.w || 1, ph = p.h || 1;
      if (c >= p.x && c < p.x + pw && r >= p.y && r < p.y + ph) {
        return { prop: p, dx: c - p.x, dy: r - p.y };
      }
    }
    return null;
  }

  function drawPropSlice(ctx, sx, sy, hit, t) {
    const { prop, dx, dy } = hit;
    const k = prop.kind;
    if (k === "double_furnace") return drawFurnaceSlice(ctx, sx, sy, dx, dy, t);
    if (k === "case_armor") {
      if (dy === 1) drawShadow(ctx, sx + 16, sy + 28, 15, 4.5, 0.34);
      if (!drawAtlasSlice(ctx, "v5.case_armor", dx, dy, 2, 2, sx, sy, T, T, -6)) {
        fr(ctx, FP.wod2, sx + 2, sy, T - 4, T);
      }
      return true;
    }
    if (k === "case_shield") {
      if (dy === 1) drawShadow(ctx, sx + 16, sy + 28, 15, 4.5, 0.34);
      if (!drawAtlasSlice(ctx, "v5.case_shield", dx, dy, 2, 2, sx, sy, T, T, -6)) {
        fr(ctx, FP.wod2, sx + 2, sy, T - 4, T);
      }
      return true;
    }
    if (k === "coal_bin") {
      if (dy === 1) drawShadow(ctx, sx + 16, sy + 28, 13, 4.5, 0.34);
      drawAtlasSlice(ctx, "v5.coal_bin", 0, dy, 1, 2, sx + 2, sy, 28, T, -4);
      if (dy === 0 && osc(t, 4.2, 1.1) > 0.45) {
        fr(ctx, FP.lav3, sx + 11, sy + 16, 3, 2);
        fr(ctx, FP.lav4, sx + 19, sy + 21, 2, 2);
      }
      return true;
    }
    if (k === "quench_bin") {
      if (dy === 1) drawShadow(ctx, sx + 16, sy + 28, 13, 4.5, 0.34);
      drawAtlasSlice(ctx, "v5.quench_bin", 0, dy, 1, 2, sx + 2, sy, 28, T, -4);
      const shimmer = osc(t, 3.4, 0.6);
      if (dy === 0) fr(ctx, `rgba(186, 230, 253, ${(0.20 + 0.25 * shimmer).toFixed(2)})`, sx + 8, sy + 14 + shimmer * 3, 14, 2);
      return true;
    }
    if (k === "anvil_a" || k === "anvil_b") { drawAnvilProp(ctx, sx, sy, dx, k === "anvil_a", t); return true; }
    if (k === "forge_brazier") { drawForgeBrazier(ctx, sx, sy, t); return true; }
    if (k === "sword_rack") {
      drawShadow(ctx, sx + 16, sy + 27, 15, 4, 0.32);
      drawAtlasSlice(ctx, "v5.sword_rack", dx, 0, 2, 1, sx, sy, T, T, 0);
      return true;
    }
    if (k === "ore_crates") { drawOreCratesSlice(ctx, sx, sy, dx); return true; }
    if (k === "barrel_pair") { drawBarrelUnit(ctx, sx, sy, dx === 1); return true; }
    if (k === "supply_barrel") { drawBarrelUnit(ctx, sx, sy, true); return true; }
    if (k === "forge_bookshelf") { drawBookshelfTile(ctx, sx, sy, dx); return true; }
    if (k === "bed_north") { drawBedSlice(ctx, sx, sy, dx, dy, false); return true; }
    if (k === "bed_south") { drawBedSlice(ctx, sx, sy, dx, dy, true); return true; }
    if (k === "nightstand") { drawNightstand(ctx, sx, sy, t); return true; }
    if (k === "dining_table") { drawDiningTableSlice(ctx, sx, sy, dx, t); return true; }
    if (k === "prospector_table") {
      const cv = getMapTableCanvas();
      if (cv) {
        if (dy === 1) drawShadow(ctx, sx + 16, sy + 28, 16, 4.5, 0.32);
        ctx.drawImage(cv, dx * 32, dy * 32, 32, 32, Math.round(sx), Math.round(sy), 32, 32);
      }
      return true;
    }
    return false;
  }

  /* 5. DÉCORS DE MUR NORD (FENÊTRES, APPLIQUES, BLASON) */
  function drawWallTorch(ctx, sx, sy, t, phase) {
    fr(ctx, FP.irn1, sx + 13, sy + 12, 6, 12);
    fr(ctx, FP.brz2, sx + 12, sy + 11, 8, 3);
    const p = osc(t, 7.8, phase);
    fr(ctx, FP.lav3, sx + 12, sy + 5 - p * 2, 8, 8 + p * 2);
    fr(ctx, FP.lav4, sx + 13, sy + 3 - p * 2, 6, 7 + p * 2);
    fr(ctx, FP.lav5, sx + 15, sy + 5 - p, 3, 4);
  }

  function drawWallWindow(ctx, sx, sy, warmAmber, t, phase) {
    const p = osc(t, 2.2, phase);
    fr(ctx, FP.out, sx + 5, sy - 6, 22, 26);
    fr(ctx, warmAmber ? FP.wod1 : FP.obs1, sx + 6, sy - 5, 20, 24);
    fr(ctx, warmAmber ? "#9a5420" : "#7c2d12", sx + 8, sy - 3, 16, 20);
    fr(ctx, warmAmber ? `rgba(255, 214, 122, ${(0.58 + 0.14 * p).toFixed(2)})` : `rgba(255, 168, 72, ${(0.45 + 0.18 * p).toFixed(2)})`, sx + 9, sy - 2, 14, 18);
    // Meneaux en croix
    fr(ctx, warmAmber ? FP.wod0 : FP.irn0, sx + 15, sy - 3, 2, 20);
    fr(ctx, warmAmber ? FP.wod0 : FP.irn0, sx + 8, sy + 6, 16, 2);
    // Rebord
    fr(ctx, warmAmber ? FP.wod3 : FP.bas3, sx + 4, sy + 18, 24, 3);
    fr(ctx, warmAmber ? FP.wodHi : FP.basHi, sx + 5, sy + 18, 22, 1);
  }

  /* 6. SOLS & TAPIS (Z8) */
  function drawRugTile(ctx, sx, sy, r, c, rg) {
    const isTop = r === rg.y0, isBot = r === rg.y1;
    const isLeft = c === rg.x0, isRight = c === rg.x1;
    const w = (rg.x1 - rg.x0 + 1) * T, h = (rg.y1 - rg.y0 + 1) * T;
    const lx = (c - rg.x0) * T, ly = (r - rg.y0) * T;
    const cx = w * 0.5, cy = h * 0.5;
    // Fond tissé bordeaux uniforme + légère trame horizontale
    fr(ctx, FP.rug1, sx, sy, T, T);
    for (let ty = 2; ty < T; ty += 6) fr(ctx, "rgba(138, 36, 44, 0.35)", sx, sy + ty, T, 2);
    // Double bordure géométrique or/bronze
    if (isTop) {
      fr(ctx, FP.rug0, sx, sy, T, 2);
      fr(ctx, FP.brz3, sx, sy + 3, T, 2);
      fr(ctx, FP.brz4, sx, sy + 6, T, 1);
      for (let fx = 3; fx < T; fx += 6) fr(ctx, "#c89b52", sx + fx, sy, 2, 2);
    }
    if (isBot) {
      fr(ctx, FP.brz4, sx, sy + T - 7, T, 1);
      fr(ctx, FP.brz3, sx, sy + T - 5, T, 2);
      fr(ctx, FP.rug0, sx, sy + T - 2, T, 2);
      for (let fx = 3; fx < T; fx += 6) fr(ctx, "#c89b52", sx + fx, sy + T - 2, 2, 2);
    }
    if (isLeft) { fr(ctx, FP.brz3, sx + 3, sy, 2, T); fr(ctx, FP.brz4, sx + 6, sy, 1, T); }
    if (isRight) { fr(ctx, FP.brz3, sx + T - 5, sy, 2, T); fr(ctx, FP.brz4, sx + T - 7, sy, 1, T); }
    // Médaillon losange central unique à l'échelle du tapis entier
    for (let py = 0; py < T; py += 2) {
      for (let px = 0; px < T; px += 2) {
        const d = Math.abs(lx + px - cx) + Math.abs(ly + py - cy);
        if (d >= 20 && d <= 24) fr(ctx, FP.brz3, sx + px, sy + py, 2, 2);
        else if (d >= 10 && d < 20) fr(ctx, FP.rug3, sx + px, sy + py, 2, 2);
        else if (d < 6) fr(ctx, FP.brz4, sx + px, sy + py, 2, 2);
      }
    }
  }

  function drawGroundTile(ctx, sx, sy, r, c, tile, rc, session) {
    const lm = session && session.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const splitX = (lm && lm.woodSplitX) || 13;

    // Vide extérieur propre (et seuil de porte Sud)
    if (!inRect(c, r, room)) {
      if (r === 20 && (c === 10 || c === 11)) {
        fr(ctx, FP.flP1, sx, sy, T, T);
        fr(ctx, FP.brz2, sx, sy + T - 5, T, 3);
        fr(ctx, FP.bas0, sx, sy + T - 2, T, 2);
        return true;
      }
      fr(ctx, FP.void, sx, sy, T, T);
      return true;
    }

    const h = tileHash(r, c, 211);
    if (c < splitX) {
      // Aile Forge : dalles de basalte taillées + allée d'atelier bronze/pierre
      const isPath = tile === T_PATH || tile === T_PASSAGE;
      const base = isPath ? [FP.flP0, FP.flP1, FP.flP2][h % 3] : [FP.flS0, FP.flS1, FP.flS2][h % 3];
      fr(ctx, base, sx, sy, T, T);
      // Joints fins réguliers
      fr(ctx, FP.out2, sx, sy, T, 1);
      fr(ctx, FP.out2, sx, sy, 1, T);
      fr(ctx, isPath ? "#776369" : FP.flS3, sx + 2, sy + 2, T - 4, 2);
      if (isPath && (h % 6 === 0)) {
        fr(ctx, FP.brz1, sx + 14, sy + 14, 4, 4);
        fr(ctx, FP.brz3, sx + 15, sy + 15, 2, 2);
      }
      // Fine bordure de contraste autour de l'allée dallée (y compris Sud)
      if (isPath) {
        if (c > room.x0 && VH.getCell(session, r, c - 1) !== T_PATH) fr(ctx, FP.brz2, sx, sy, 2, T);
        if (c < splitX - 1 && VH.getCell(session, r, c + 1) !== T_PATH) fr(ctx, FP.brz2, sx + T - 2, sy, 2, T);
        if (r > room.y0 && VH.getCell(session, r - 1, c) !== T_PATH) fr(ctx, FP.brz2, sx, sy, T, 2);
        if (r < room.y1 && VH.getCell(session, r + 1, c) !== T_PATH) fr(ctx, FP.brz2, sx, sy + T - 2, T, 2);
      }
    } else {
      // Aile Quartiers : plancher chêne horizontal uniforme (zéro damier !)
      fr(ctx, FP.flW1, sx, sy, T, T);
      const off = (r & 1) * 16;
      for (let py = 0; py < 4; py++) {
        const y0 = sy + py * 8;
        const shade = ((r * 3 + py + (c & 1)) % 3);
        fr(ctx, shade === 0 ? FP.flW0 : (shade === 2 ? FP.flW2 : FP.flW1), sx, y0, T, 7);
        fr(ctx, FP.flW3, sx, y0 + 1, T, 1);
        fr(ctx, FP.wod1, sx, y0 + 7, T, 1);
        const jx = (off + py * 11 + c * 7) % 28;
        fr(ctx, FP.wod1, sx + jx, y0, 1, 8);
      }
      // Seuil chêne/laiton marquant proprement la transition pierre -> bois
      if (c === splitX && r >= 9) {
        fr(ctx, FP.wod0, sx, sy, 4, T);
        fr(ctx, FP.brz3, sx + 1, sy, 2, T);
        for (let ry = 4; ry < T; ry += 8) fr(ctx, FP.brzHi, sx + 1, sy + ry, 1, 2);
      }
      // Faisceaux de lumière chaude tombant des 2 fenêtres Est (c=15, c=18)
      if ((c === 15 || c === 18) && r >= 3 && r <= 4) {
        fr(ctx, r === 3 ? "rgba(255, 224, 150, 0.14)" : "rgba(255, 224, 150, 0.06)", sx + 4, sy, T - 8, T);
      }
    }

    // Tapis tissés sur mesure
    if (lm && lm.rugs) {
      for (let i = 0; i < lm.rugs.length; i++) {
        if (inRect(c, r, lm.rugs[i])) {
          drawRugTile(ctx, sx, sy, r, c, lm.rugs[i]);
          break;
        }
      }
    }

    // Paillasson d'entrée centré devant la sortie Sud (c=10..11, r=19)
    if (r === 19 && (c === 10 || c === 11)) {
      fr(ctx, FP.wod1, sx + 1, sy + 14, T - 2, 16);
      fr(ctx, "#8c5c34", sx + 3, sy + 16, T - 6, 12);
      fr(ctx, FP.brz3, sx + 3, sy + 18, T - 6, 2);
      fr(ctx, FP.brz3, sx + 3, sy + 24, T - 6, 2);
    }

    // Lueur rasante de chaleur douce devant le double haut-fourneau et les enclumes
    if (r === 6 && c >= 6 && c <= 9) {
      const g = ctx.createLinearGradient(0, sy, 0, sy + T);
      g.addColorStop(0, "rgba(255, 168, 64, 0.24)");
      g.addColorStop(1, "rgba(255, 130, 32, 0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(sx, sy, T, T);
    }
    if (r === 9 && ((c >= 4 && c <= 5) || (c >= 7 && c <= 8) || c === 11)) {
      const g = ctx.createLinearGradient(0, sy, 0, sy + 16);
      g.addColorStop(0, "rgba(249, 115, 22, 0.14)");
      g.addColorStop(1, "rgba(249, 115, 22, 0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(sx, sy, T, 16);
    }

    // Ombres portées intérieures propres
    if (r === room.y0) fr(ctx, "rgba(12, 6, 10, 0.30)", sx, sy, T, 7);
    if (c === room.x0) fr(ctx, "rgba(12, 6, 10, 0.18)", sx, sy, 4, T);
    if (c === room.x1) fr(ctx, "rgba(12, 6, 10, 0.18)", sx + T - 4, sy, 4, T);
    if (r === 9 && c === splitX) fr(ctx, "rgba(12, 6, 10, 0.30)", sx, sy, T, 7);
    void rc;
    return true;
  }

  /* 7. MURS PÉRIPHÉRIQUES, CLOISON & MOBILIER (100 % COORDONNÉES-PILOTÉS) */
  function drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const lm = session && session.landmarks;
    const room = (lm && lm.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const splitX = (lm && lm.woodSplitX) || 13;

    // 1. Mobilier solide & cloison centrale à l'intérieur de la salle
    if (inRect(c, r, room)) {
      if (c === splitX && r >= room.y0 && r <= 8) {
        if (r < 8) {
          // Dessus propre de la cloison (bois sombre + couronne pierre/bronze)
          fr(ctx, FP.out, sx + 2, sy, T - 4, T);
          fr(ctx, FP.wod1, sx + 4, sy, T - 8, T);
          fr(ctx, FP.wod3, sx + 6, sy, T - 12, T);
          fr(ctx, FP.brz2, sx + 10, sy, 3, T);
          fr(ctx, FP.wod0, sx + 4, sy + 15, T - 8, 2);
        } else {
          // Vraie façade verticale 3/4 du pilier d'extrémité + lanterne suspendue
          fr(ctx, FP.out, sx + 1, sy - 8, T - 2, T + 8);
          fr(ctx, FP.bas1, sx + 3, sy + 14, T - 6, 18);
          fr(ctx, FP.bas3, sx + 3, sy + 14, T - 6, 3);
          fr(ctx, FP.wod2, sx + 3, sy - 6, T - 6, 20);
          fr(ctx, FP.wod3, sx + 5, sy - 4, T - 10, 16);
          fr(ctx, FP.brz3, sx + 3, sy - 6, T - 6, 2);
          fr(ctx, FP.brz3, sx + 3, sy + 11, T - 6, 2);
          // Lanterne chaude
          const p = osc(t, 6.4, 1.7);
          fr(ctx, FP.irn0, sx + 12, sy + 2, 8, 10);
          fr(ctx, FP.lav4, sx + 13, sy + 4, 6, 6);
          fr(ctx, p > 0.5 ? FP.lav5 : FP.lav4, sx + 14, sy + 5, 4, 4);
        }
        return true;
      }
      const hit = findPropAt(lm, c, r);
      if (hit) return drawPropSlice(ctx, sx, sy, hit, t);
      return true;
    }

    // 2. Mur Nord (r=0 couronne, r=1 haut, r=2 façade basse) — jamais cassé par les meubles sur r=3 !
    if (c >= room.x0 && c <= room.x1 && r >= 0 && r <= 2) {
      const isEast = c >= splitX + 1;
      const isJoin = c === splitX;
      if (r === 0) {
        fr(ctx, FP.void, sx, sy, T, T);
        fr(ctx, FP.bas0, sx, sy + 16, T, 16);
        fr(ctx, FP.bas2, sx, sy + 16, T, 3);
        fr(ctx, FP.brz2, sx, sy + 29, T, 3);
        return true;
      }
      if (isJoin) {
        // Pilier de séparation Nord bois/basalte
        fr(ctx, FP.wod1, sx, sy, T, T);
        fr(ctx, FP.wod3, sx + 4, sy, T - 8, T);
        fr(ctx, FP.brz2, sx + 4, sy + (r === 1 ? 0 : 28), T - 8, 4);
        return true;
      }
      if (!isEast) {
        // Aile Forge : maçonnerie de basalte + poutre de fer rivetée
        fr(ctx, r === 1 ? FP.bas1 : FP.bas0, sx, sy, T, T);
        for (let py = 0; py < 2; py++) {
          const yy = sy + py * 16;
          const sh = ((r + py) & 1) * 16;
          fr(ctx, FP.out2, sx, yy, T, 1);
          fr(ctx, FP.bas2, sx + 1, yy + 2, T - 2, 12);
          fr(ctx, FP.bas3, sx + 1, yy + 2, T - 2, 2);
          fr(ctx, FP.out2, sx + sh, yy, 1, 16);
        }
        if (r === 1) {
          fr(ctx, FP.irn1, sx, sy + 26, T, 6);
          fr(ctx, FP.brz3, sx + 6, sy + 28, 2, 2);
          fr(ctx, FP.brz3, sx + 24, sy + 28, 2, 2);
        } else {
          // Plinthe basalte en bas de r=2
          fr(ctx, FP.obs1, sx, sy + 24, T, 8);
          fr(ctx, FP.bas3, sx, sy + 24, T, 2);
          if (c === 3 || c === 11) drawWallWindow(ctx, sx, sy, false, t, c);
          if (c === 2 || c === 12) drawWallTorch(ctx, sx, sy, t, c * 0.9);
        }
      } else {
        // Aile Quartiers : colombages ocre-crème + lambris chêne chaleureux
        if (r === 1) {
          fr(ctx, FP.plst1, sx, sy, T, T);
          fr(ctx, FP.plst2, sx + 2, sy + 2, T - 4, T - 6);
          fr(ctx, FP.wod1, sx, sy, 4, T);
          fr(ctx, FP.wod1, sx + T - 4, sy, 4, T);
          fr(ctx, FP.wod1, sx, sy + 24, T, 8);
          fr(ctx, FP.wod3, sx, sy + 24, T, 2);
        } else {
          fr(ctx, FP.plst0, sx, sy, T, 14);
          fr(ctx, FP.wod2, sx, sy + 12, T, 20);
          fr(ctx, FP.wod3, sx, sy + 12, T, 3);
          fr(ctx, FP.wod0, sx, sy + 28, T, 4);
          for (let px = 4; px < T; px += 8) fr(ctx, FP.wod1, sx + px, sy + 15, 2, 13);
          if (c === 15 || c === 18) drawWallWindow(ctx, sx, sy, true, t, c);
          if (c === 16 || c === 17) {
            if (c === 16) {
              fr(ctx, FP.brz2, sx + 12, sy - 9, 20, 3);
              fr(ctx, FP.out, sx + 15, sy - 6, 17, 25);
              fr(ctx, FP.rug1, sx + 16, sy - 5, 16, 22);
              fr(ctx, FP.rug2, sx + 19, sy - 3, 13, 18);
              fr(ctx, FP.brz3, sx + 16, sy + 14, 16, 2);
              fr(ctx, FP.brz4, sx + 28, sy + 1, 4, 9);
              fr(ctx, FP.lav5, sx + 30, sy + 3, 2, 5);
            } else {
              fr(ctx, FP.brz2, sx, sy - 9, 20, 3);
              fr(ctx, FP.out, sx, sy - 6, 17, 25);
              fr(ctx, FP.rug1, sx, sy - 5, 16, 22);
              fr(ctx, FP.rug2, sx, sy - 3, 13, 18);
              fr(ctx, FP.brz3, sx, sy + 14, 16, 2);
              fr(ctx, FP.brz4, sx, sy + 1, 4, 9);
              fr(ctx, FP.lav5, sx, sy + 3, 2, 5);
            }
          }
          if (c === 14 || c === 19) drawWallTorch(ctx, sx, sy, t, c * 1.1);
        }
      }
      return true;
    }

    // 3. Murs latéraux Ouest/Est (c=1, c=20) & mur Sud (r=20) avec montants de porte
    const isCorner = (c === 1 || c === 20) && (r === 0 || r === 20);
    if (c === 1 && r >= 1 && r <= 19) {
      fr(ctx, FP.void, sx, sy, 18, T);
      fr(ctx, FP.bas0, sx + 18, sy, 14, T);
      fr(ctx, FP.bas2, sx + 20, sy, 9, T);
      fr(ctx, FP.basHi, sx + 28, sy, 2, T);
      fr(ctx, FP.out, sx + 30, sy, 2, T);
      return true;
    }
    if (c === 20 && r >= 1 && r <= 19) {
      fr(ctx, FP.void, sx + 14, sy, 18, T);
      fr(ctx, FP.wod1, sx, sy, 14, T);
      fr(ctx, FP.wod3, sx + 2, sy, 4, T);
      fr(ctx, FP.out, sx, sy, 2, T);
      fr(ctx, FP.bas0, sx + 12, sy, 2, T);
      return true;
    }
    if (r === 20 && c >= 2 && c <= 19) {
      if (c === 10 || c === 11) return true; // Passage ouvert
      fr(ctx, FP.void, sx, sy + 14, T, 18);
      fr(ctx, FP.bas0, sx, sy, T, 14);
      fr(ctx, FP.bas2, sx, sy + 2, T, 9);
      fr(ctx, FP.basHi, sx, sy + 2, T, 2);
      if (c === 9 || c === 12) {
        // Montants sculptés de la grande porte de sortie + lanternes
        fr(ctx, FP.wod1, sx + 4, sy - 6, 24, 24);
        fr(ctx, FP.brz2, sx + 4, sy - 6, 24, 3);
        fr(ctx, FP.brz3, sx + 4, sy + 14, 24, 3);
        const p = osc(t, 5.2, c);
        fr(ctx, FP.lav4, sx + 12, sy + 1, 8, 8);
        fr(ctx, p > 0.4 ? FP.lav5 : FP.lav4, sx + 14, sy + 3, 4, 4);
      }
      return true;
    }
    if (isCorner) {
      fr(ctx, FP.void, sx, sy, T, T);
      const bx = c === 1 ? sx + 16 : sx;
      const by = r === 0 ? sy + 16 : sy;
      fr(ctx, FP.bas1, bx, by, 16, 16);
      fr(ctx, FP.brz3, bx + 6, by + 6, 4, 4);
      return true;
    }

    fr(ctx, FP.void, sx, sy, T, T);
    void nW; void sW; void wW; void eW;
    return true;
  }

  /* 8. RELIEF DE SORTIE & AMBIANCE */
  function drawReliefTile(ctx, sx, sy, r, c, tile, rc) {
    if (tile !== T_PASSAGE || r !== 20 || (c !== 10 && c !== 11)) return false;
    const t = (rc && rc.t) || 0;
    const p = osc(t, 3.8, c * 0.6);
    fr(ctx, `rgba(255, 206, 102, ${(0.18 + 0.14 * p).toFixed(2)})`, sx + 2, sy + 2, T - 4, 22);
    if (c === 10) {
      const oy = Math.sin(t * 4.2) * 1.4;
      ctx.save();
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.78 + 0.20 * p).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(sx + 24, sy + 9 + oy);
      ctx.lineTo(sx + 32, sy + 17 + oy);
      ctx.lineTo(sx + 40, sy + 9 + oy);
      ctx.stroke();
      ctx.restore();
    }
    return true;
  }

  function drawAtmosphere(rc) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, t = rc.t || 0;
    const camX = rc.camX || 0, camY = rc.camY || 0;

    // Halos chauds synchronisés avec chaque source de feu
    const glows = [
      [7.0,  4.8, 76, "251,130,36", 0.30], // Foyer gauche haut-fourneau
      [9.0,  4.8, 76, "251,130,36", 0.30], // Foyer droit haut-fourneau
      [11.5, 8.4, 46, "251,146,60", 0.26], // Brasero d'atelier
      [2.5,  2.3, 40, "255,176,68", 0.20], // Torche mur Nord Ouest
      [12.5, 2.3, 40, "255,176,68", 0.20], // Torche mur Nord centre
      [14.5, 2.3, 38, "255,204,104", 0.18],// Lanterne mur Quartiers O
      [19.5, 2.3, 38, "255,204,104", 0.18],// Lanterne mur Quartiers E
      [13.5, 8.2, 42, "255,196,92", 0.22], // Lanterne du pilier central
      [19.5, 6.2, 34, "255,212,120", 0.18],// Bougie table de chevet
      [16.3, 10.1, 32, "255,212,120", 0.16],// Bougie table repas
      [11.0, 19.9, 52, "255,198,96", 0.18] // Seuil chaud de sortie Sud
    ];
    for (let i = 0; i < glows.length; i++) {
      const [gx, gy, rad, rgb, a] = glows[i];
      drawGlow(ctx, gx * T - camX, gy * T - camY, rad, rgb, a + 0.07 * osc(t, 5.2, i * 1.1));
    }

    // Volutes de vapeur douce montant du bac de trempe (10.5, 3.6)
    const qx = 10.5 * T - camX, qy = 3.7 * T - camY;
    for (let k = 0; k < 3; k++) {
      const cyc = (t * 0.45 + k * 0.33) % 1;
      const px = qx + Math.sin(cyc * 5 + k) * 4;
      const py = qy - cyc * 24;
      ctx.fillStyle = `rgba(226, 232, 240, ${((1 - cyc) * 0.24).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(px, py, 3 + cyc * 5, 0, Math.PI * 2); ctx.fill();
    }

    // Fine étincelles dorées au-dessus du haut-fourneau et de l'enclume chaude
    for (let s = 0; s < 5; s++) {
      const cyc = (t * 0.65 + s * 0.21) % 1;
      const baseX = (s < 3 ? 7.2 + s * 0.9 : 4.7 + (s - 3) * 0.5) * T - camX;
      const baseY = (s < 3 ? 4.4 : 8.1) * T - camY;
      ctx.fillStyle = `rgba(254, 240, 138, ${((1 - cyc) * 0.65).toFixed(2)})`;
      ctx.fillRect(Math.round(baseX + Math.sin(cyc * 7 + s) * 6), Math.round(baseY - cyc * 26), 2, 2);
    }
  }

  WE.VOLCAN_FORGE = {
    VERSION: "V8.0-v79n",
    drawGroundTile,
    drawGroundDecal() { return false; },
    drawWallTile,
    drawReliefTile,
    drawAtmosphere
  };
})();
