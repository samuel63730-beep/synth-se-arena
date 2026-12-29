/* ============================================================================
   BIOME 5 — L'ASCENSION DU VOLCAN CENDRÉ : BÂTIMENTS, ARCHES & PNJ (v75ay)
   100 % pixel-art haute précision (fdr_blacksmith, fdr_caves, fdr_dungeon, fdr_interior
   + Forge-Bastion volcanique unique 112×128 en basalte, obsidienne, bronze & magma) :
   - Z1 : Grande Forge-Bastion volcanique (7×8 natif sur cache hors-écran + animations
          de lave, oculus, torches, fenêtres, fumées & braises) + Apprenti Forgeron
   - Z1 / Z2 / Z3 / Z5 : Arches de Mine orientées (Nord / Est / Sud) avec lanternes
   - Z5 / Z6 : Grands Portails d'Obsidienne (dgate_open) centrés sur 3 cases
   - Z7 : Autel circulaire du Boss magma_brute (double cercle runique + 4 glyphes)
   - Z8 : Intérieur Grande Forge (murs fwall_*, double haut-fourneau, bacs charbon/trempe,
          enclumes, vitrines, râtelier, établi/cartes, étagères, table, couchettes,
          Maître-Forgeron Brann & Cheffe Prospectrice Ysolde animés)
   ============================================================================ */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const VH = WE._volcanRenderHelpers;
  if (!VH) return;

  const T_WALL    = WE.T_WALL    !== undefined ? WE.T_WALL    : 2;
  const T_HAZARD  = WE.T_HAZARD  !== undefined ? WE.T_HAZARD  : 4;
  const T_BRIDGE  = WE.T_BRIDGE  !== undefined ? WE.T_BRIDGE  : 5;
  const T_ALTAR   = WE.T_ALTAR   !== undefined ? WE.T_ALTAR   : 7;
  const T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T       = WE.TILE_PX || 32;
  const {
    spr, sprClean, drawGlow, drawShadow, osc, drawVolcanFloor, isWall,
    getCell, tileHash, getProf, F_DFLOOR, F_DFLR2, F_BASALT, F_CDARK, CRUST_SLABS
  } = VH;

  function inRect(c, r, b) {
    return Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  }

  /* 1. PNJ PIXEL-ART ANIMÉS (FORGERON, PROSPECTRICE, APPRENTI) */
  function drawVolcanNpc(ctx, sx, sy, npc, t) {
    const bob = Math.sin((t || 0) * 3.1 + npc.x * 1.7 + npc.y * 0.9) > 0.35 ? -1 : 0;
    const x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.38);

    if (npc.role === "smith") {
      // Maître-Forgeron Brann : tablier cuir brun, barbe rousse, marteau de forge
      ctx.fillStyle = "#1c1315"; ctx.fillRect(x + 2, y + 25, 6, 5); ctx.fillRect(x + 12, y + 25, 6, 5); // bottes
      ctx.fillStyle = "#5c3422"; ctx.fillRect(x + 2, y + 13, 16, 13); // tablier
      ctx.fillStyle = "#8c5234"; ctx.fillRect(x + 5, y + 14, 10, 10);
      ctx.fillStyle = "#b45309"; ctx.fillRect(x + 1, y + 11, 18, 4);  // épaules/tunique
      ctx.fillStyle = "#f1c29b"; ctx.fillRect(x + 4, y + 3, 12, 9);   // visage
      ctx.fillStyle = "#1c1315"; ctx.fillRect(x + 6, y + 6, 2, 2); ctx.fillRect(x + 12, y + 6, 2, 2); // yeux
      ctx.fillStyle = "#9a3412"; ctx.fillRect(x + 3, y + 9, 14, 5);   // barbe rousse
      ctx.fillStyle = "#4a2511"; ctx.fillRect(x + 3, y + 1, 14, 4);   // bandeau/cheveux
      // Marteau tenu à droite
      ctx.fillStyle = "#78350f"; ctx.fillRect(x + 18, y + 12, 3, 12);
      ctx.fillStyle = "#94a3b8"; ctx.fillRect(x + 16, y + 9, 7, 5);
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(x + 16, y + 9, 7, 2);
    } else if (npc.role === "prospector") {
      // Cheffe Prospectrice Ysolde : chapeau d'exploratrice, cape grenat, lampe chaude
      ctx.fillStyle = "#291c1e"; ctx.fillRect(x + 3, y + 25, 5, 5); ctx.fillRect(x + 12, y + 25, 5, 5);
      ctx.fillStyle = "#7f1d1d"; ctx.fillRect(x + 2, y + 12, 16, 14); // manteau grenat
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(x + 4, y + 13, 12, 11);
      ctx.fillStyle = "#d97706"; ctx.fillRect(x + 2, y + 19, 16, 2);  // ceinture
      ctx.fillStyle = "#f5d0b0"; ctx.fillRect(x + 5, y + 4, 10, 8);   // visage
      ctx.fillStyle = "#1c1315"; ctx.fillRect(x + 6, y + 7, 2, 2); ctx.fillRect(x + 12, y + 7, 2, 2);
      ctx.fillStyle = "#78350f"; ctx.fillRect(x + 1, y + 2, 18, 3);   // bord chapeau
      ctx.fillStyle = "#92400e"; ctx.fillRect(x + 4, y - 2, 12, 5);   // haut chapeau
      // Lanterne ambrée
      ctx.fillStyle = "#3f2e21"; ctx.fillRect(x - 3, y + 14, 5, 7);
      ctx.fillStyle = "#fde047"; ctx.fillRect(x - 2, y + 15, 3, 5);
    } else {
      // Apprenti forgeron / mineur à l'extérieur (Z1) : casque + pelle/pioche
      ctx.fillStyle = "#1e1b24"; ctx.fillRect(x + 3, y + 25, 5, 5); ctx.fillRect(x + 12, y + 25, 5, 5);
      ctx.fillStyle = "#475569"; ctx.fillRect(x + 3, y + 13, 14, 13);
      ctx.fillStyle = "#78350f"; ctx.fillRect(x + 5, y + 15, 10, 10);
      ctx.fillStyle = "#f1c29b"; ctx.fillRect(x + 5, y + 5, 10, 8);
      ctx.fillStyle = "#1c1315"; ctx.fillRect(x + 6, y + 8, 2, 2); ctx.fillRect(x + 12, y + 8, 2, 2);
      ctx.fillStyle = "#b45309"; ctx.fillRect(x + 3, y + 1, 14, 5);   // casque de mineur
      ctx.fillStyle = "#fef08a"; ctx.fillRect(x + 8, y + 2, 4, 3);    // lampe frontale
    }
  }

  /* 2. Z1 — GRANDE FORGE-BASTION VOLCANIQUE (112×128 natif = 7×8 tuiles) */
  let _forgeStaticCanvas = null;

  const FP = {
    out:   "#1b1418", out2:  "#281d22",
    bas0:  "#33252a", bas1:  "#3b2d31", bas2:  "#4f3d40", bas3: "#665052", basHi: "#826968",
    obs0:  "#1e171c", obs1:  "#261e24", obs2:  "#382b33", obs3: "#4d3b42", obsHi: "#6b535a",
    brz0:  "#472010", brz1:  "#5c2c18", brz2:  "#8c4420", brz3: "#bf6528", brz4:  "#e69138", brzHi: "#ffd070",
    irn0:  "#18151c", irn1:  "#1e1b22", irn2:  "#35323d", irn3: "#524f5e", irnHi: "#787587",
    wod0:  "#241614", wod1:  "#36211c", wod2:  "#4d2f26", wod3: "#633d30",
    lav0:  "#5c0d09", lav1:  "#7c140e", lav2:  "#c42814", lav3: "#f25c19", lav4:  "#ff9c2a", lav5:  "#fff08a"
  };

  function buildForgeStaticCanvas() {
    if (typeof document === "undefined") return null;
    const cvs = document.createElement("canvas");
    cvs.width = 112;
    cvs.height = 128;
    const g = cvs.getContext("2d");
    if (!g) return null;
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, 112, 128);

    const px = (x, y, w, h, col) => {
      g.fillStyle = col;
      g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
    };
    const pxMir = (x, y, w, h, col) => {
      px(x, y, w, h, col);
      px(112 - x - w, y, w, h, col);
    };
    const drawRivets = (x0, x1, y, step, col) => {
      for (let rx = x0; rx <= x1; rx += step) px(rx, y, 1, 1, col);
    };
    const drawStoneWall = (x0, y0, x1, y1) => {
      px(x0, y0, x1 - x0 + 1, y1 - y0 + 1, FP.bas1);
      let row = 0;
      for (let y = y0; y <= y1; y += 6) {
        const rh = Math.min(6, y1 - y + 1);
        const shift = (row & 1) * 5;
        px(x0, y, x1 - x0 + 1, 1, FP.out2);
        for (let x = x0 - shift; x <= x1; x += 10) {
          const bx0 = Math.max(x0, x);
          const bx1 = Math.min(x1, x + 9);
          if (bx1 <= bx0) continue;
          const hash = ((row * 31 + Math.floor((x + 20) / 10) * 17) & 7);
          const body = hash < 2 ? FP.bas0 : (hash > 5 ? FP.bas3 : FP.bas2);
          px(bx0, y + 1, bx1 - bx0 + 1, Math.max(1, rh - 1), body);
          if (rh >= 3) px(bx0, y + 1, bx1 - bx0, 1, hash > 4 ? FP.basHi : FP.bas3);
          if (x >= x0 && x <= x1) px(x, y, 1, rh, FP.out2);
          if (hash === 3 && rh >= 4 && bx1 - bx0 >= 5) {
            px(bx0 + 2, y + 2, 1, 2, FP.out);
            px(bx0 + 3, y + 3, 2, 1, FP.out);
          }
        }
        row++;
      }
    };

    // 1. GRANDE CHEMINÉE-VOLCAN GAUCHE (x=11..30, y=0..24)
    for (let y = 2; y <= 23; y++) {
      const spread = Math.floor((y - 2) * 0.16);
      const lx = 15 - spread;
      const rx = 26 + spread;
      const w = rx - lx + 1;
      px(lx - 1, y, w + 2, 1, FP.out);
      px(lx, y, w, 1, y < 10 ? FP.bas1 : FP.bas2);
      px(lx, y, 2, 1, FP.bas3);
      px(lx + 1, y, 1, 1, FP.basHi);
      px(rx - 2, y, 3, 1, FP.bas0);
      if (y % 5 === 0) px(lx, y, w, 1, FP.out2);
      else if (y % 5 === 2) px(lx + 4 + ((y & 1) * 3), y, 1, 3, FP.out2);
    }
    // Bouche crantée façon cratère
    px(13, 0, 16, 4, FP.out);
    px(14, 1, 14, 3, FP.bas1);
    px(14, 1, 4, 1, FP.basHi);
    px(16, 0, 2, 2, FP.bas2);
    px(22, 0, 3, 2, FP.bas2);
    px(19, 1, 2, 1, FP.out);
    px(16, 2, 10, 2, FP.lav1);
    px(17, 2, 8, 2, FP.lav2);
    px(18, 2, 6, 1, FP.lav3);
    px(19, 2, 4, 1, FP.lav4);
    px(20, 2, 2, 1, FP.lav5);
    px(14, 4, 14, 1, FP.basHi);
    // Deux cerclages fer/bronze rivetés
    for (const by of [7, 15]) {
      const sp = Math.floor((by - 2) * 0.16);
      const bx0 = 14 - sp, bw = 14 + sp * 2;
      px(bx0, by, bw, 3, FP.out);
      px(bx0 + 1, by + 1, bw - 2, 1, FP.irn2);
      px(bx0 + 1, by, bw - 2, 1, FP.brz3);
      px(bx0 + 2, by, bw - 4, 1, FP.brz4);
      drawRivets(bx0 + 2, bx0 + bw - 3, by + 1, 3, FP.brzHi);
    }
    // Fente d'aération incandescente
    px(19, 10, 4, 5, FP.out);
    px(20, 11, 2, 3, FP.lav2);
    px(20, 12, 2, 2, FP.lav4);
    px(20, 12, 1, 1, FP.lav5);

    // 2. CHEMINÉE MÉTALLIQUE SECONDAIRE DROITE (x=82..94, y=4..24)
    px(82, 4, 13, 2, FP.out);
    px(83, 4, 11, 1, FP.irnHi);
    px(83, 5, 11, 1, FP.irn3);
    px(81, 6, 15, 1, FP.out);
    // Grille rougeoyante sous le chapeau
    px(84, 7, 9, 3, FP.out);
    px(85, 7, 7, 2, FP.lav2);
    px(86, 7, 5, 1, FP.lav4);
    px(87, 7, 1, 3, FP.irn0);
    px(90, 7, 1, 3, FP.irn0);
    // Conduit en fonte sombre
    px(83, 10, 11, 14, FP.out);
    px(84, 10, 9, 14, FP.irn1);
    px(84, 10, 2, 14, FP.irn3);
    px(85, 10, 1, 14, FP.irnHi);
    px(91, 10, 2, 14, FP.irn0);
    // Collerette bronze
    px(82, 14, 13, 3, FP.out);
    px(83, 14, 11, 1, FP.brz4);
    px(83, 15, 11, 1, FP.brz2);
    drawRivets(84, 92, 15, 4, FP.brzHi);

    // 3. TOITURE BLINDÉE EN ÉCAILLES D'OBSIDIENNE (y=19..51, x=2..109)
    for (let y = 19; y <= 50; y++) {
      const k = y - 19;
      const lx = Math.max(2, 19 - Math.floor(k * 0.62));
      const rx = 111 - lx;
      const w = rx - lx + 1;
      px(lx - 1, y, w + 2, 1, FP.out);
      px(lx, y, w, 1, FP.obs1);
    }
    // 5 rangées d'écailles/plaques d'obsidienne imbriquées
    const rowsY = [22, 27, 32, 37, 42, 47];
    for (let ri = 0; ri < rowsY.length; ri++) {
      const ry = rowsY[ri];
      const k = ry - 19;
      const lx = Math.max(3, 19 - Math.floor(k * 0.62));
      const rx = 111 - lx;
      const shift = (ri & 1) * 4;
      for (let tx = lx - shift; tx <= rx; tx += 8) {
        const ax = Math.max(lx, tx);
        const bx = Math.min(rx, tx + 7);
        const tw = bx - ax + 1;
        if (tw < 2) continue;
        const alt = ((ri + Math.floor((tx + 16) / 8)) & 1) === 0;
        px(ax, ry, tw, 4, alt ? FP.obs2 : FP.obs3);
        px(ax, ry, Math.max(1, tw - 1), 1, alt ? FP.obs3 : FP.obsHi);
        px(ax, ry + 3, tw, 1, FP.obs0);
        if (tx >= lx) px(tx, ry, 1, 5, FP.out);
        if (tw >= 5) {
          px(ax + 2, ry + 4, tw - 4, 1, FP.out);
          px(ax + 3, ry + 1, 1, 1, FP.obsHi);
        }
      }
      // Ligne d'ombre sous chaque recouvrement d'écailles
      px(lx, ry + 4, rx - lx + 1, 1, FP.out2);
    }
    // Faîtage bronze martelé sur les pans latéraux
    px(18, 18, 76, 4, FP.out);
    px(19, 19, 74, 2, FP.brz2);
    px(19, 19, 74, 1, FP.brz4);
    drawRivets(22, 90, 20, 6, FP.brzHi);
    // Rives inclinées bronze des bords gauche/droite
    for (let y = 19; y <= 49; y++) {
      const k = y - 19;
      const lx = Math.max(2, 19 - Math.floor(k * 0.62));
      pxMir(lx, y, 2, 1, FP.brz2);
      pxMir(lx + 1, y, 1, 1, FP.brz4);
    }
    // Cornes d'angle courbées en bronze (x=0..6 et x=105..111, y=43..50)
    pxMir(1, 44, 5, 5, FP.out);
    pxMir(2, 45, 4, 3, FP.brz2);
    pxMir(2, 45, 3, 1, FP.brz4);
    pxMir(0, 42, 3, 4, FP.out);
    pxMir(1, 43, 2, 2, FP.brz3);
    pxMir(1, 42, 1, 1, FP.brzHi);
    pxMir(0, 41, 1, 2, FP.brzHi);
    // Pointes de crête secondaires
    pxMir(29, 15, 4, 4, FP.out);
    pxMir(30, 16, 2, 2, FP.brz3);
    pxMir(30, 15, 1, 1, FP.brzHi);

    // 4. PIGNON CENTRAL EN « SOMMET DE VOLCAN » (x=34..77, y=9..52)
    // Fond obsidienne triangulaire
    for (let y = 13; y <= 50; y++) {
      const hw = Math.min(22, 3 + Math.floor((y - 13) * 0.62));
      const lx = 56 - hw;
      px(lx - 1, y, hw * 2 + 2, 1, FP.out);
      px(lx, y, hw * 2, 1, FP.obs1);
      // Motif écailles/pierres internes du pignon
      if (y >= 17 && y <= 46 && (y % 4 === 0)) {
        px(lx + 3, y, Math.max(0, hw * 2 - 6), 1, FP.out2);
        for (let bx = lx + 4 + ((y >> 2) & 1) * 3; bx < 56 + hw - 4; bx += 6) {
          px(bx, y + 1, 4, 2, FP.obs2);
          px(bx, y + 1, 3, 1, FP.obs3);
        }
      }
      // Poutres diagonales cuivre-bronze rivetées
      px(lx, y, 3, 1, FP.brz2);
      px(lx + 1, y, 1, 1, FP.brz4);
      px(56 + hw - 3, y, 3, 1, FP.brz2);
      px(56 + hw - 2, y, 1, 1, FP.brz4);
      if (y % 5 === 0) {
        px(lx + 1, y, 1, 1, FP.brzHi);
        px(56 + hw - 2, y, 1, 1, FP.brzHi);
      }
    }
    // Nervures de braise diagonales vers l'avant-toit
    for (let i = 0; i < 12; i++) {
      const vy = 35 + i;
      const vx = 47 - Math.floor(i * 0.85);
      pxMir(vx, vy, 2, 1, FP.lav1);
      pxMir(vx, vy, 1, 1, (i % 3 === 0) ? FP.lav4 : FP.lav3);
    }
    // Maçonnerie en basalte & petit évent de feu losange sous l'oculus
    px(44, 38, 24, 1, FP.out2);
    px(42, 42, 28, 1, FP.out2);
    for (let bx = 46; bx <= 64; bx += 5) {
      px(bx, 39, 4, 2, FP.obs2);
      px(bx, 39, 3, 1, FP.obs3);
    }
    for (let bx = 43; bx <= 66; bx += 5) {
      px(bx, 43, 4, 3, FP.obs2);
      px(bx, 43, 3, 1, FP.obs3);
    }
    // Contreforts bronze sous l'oculus encadrant le losange de braise
    pxMir(49, 37, 2, 10, FP.brz2);
    pxMir(49, 37, 1, 10, FP.brz4);
    px(54, 39, 4, 7, FP.out);
    px(53, 41, 6, 3, FP.out);
    px(54, 41, 4, 3, FP.brz3);
    px(55, 40, 2, 5, FP.lav2);
    px(54, 42, 4, 1, FP.lav3);
    px(55, 41, 2, 3, FP.lav4);
    px(55, 42, 1, 1, FP.lav5);
    // Couronne de faîte volcanique + gemme de feu (x=55..56, y=11..13)
    px(50, 10, 12, 5, FP.out);
    px(52, 8, 8, 4, FP.out);
    px(54, 6, 4, 3, FP.out);
    px(51, 11, 10, 3, FP.brz2);
    px(53, 9, 6, 3, FP.brz3);
    px(55, 7, 2, 2, FP.brzHi);
    px(51, 10, 2, 2, FP.brz4);
    px(59, 10, 2, 2, FP.brz4);
    px(54, 11, 4, 3, FP.lav2);
    px(55, 11, 2, 2, FP.lav4);
    px(55, 12, 1, 1, FP.lav5);
    // Petite traverse bronze au pied du pignon
    px(33, 47, 46, 3, FP.out);
    px(34, 48, 44, 1, FP.brz3);
    drawRivets(36, 76, 48, 4, FP.brzHi);

    // Oculus circulaire de fonderie centré en (56, 28) rayon 7
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d2 = dx * dx + dy * dy;
        const ox = 56 + dx, oy = 28 + dy;
        if (d2 <= 81 && d2 > 64) px(ox, oy, 1, 1, FP.out);
        else if (d2 <= 64 && d2 > 46) px(ox, oy, 1, 1, dy < -2 ? FP.brz4 : (dy > 3 ? FP.brz1 : FP.brz2));
        else if (d2 <= 46 && d2 > 34) px(ox, oy, 1, 1, FP.irn2);
        else if (d2 <= 34 && d2 > 22) px(ox, oy, 1, 1, FP.lav1);
        else if (d2 <= 22 && d2 > 12) px(ox, oy, 1, 1, FP.lav2);
        else if (d2 <= 12 && d2 > 5) px(ox, oy, 1, 1, FP.lav4);
        else if (d2 <= 5) px(ox, oy, 1, 1, FP.lav5);
      }
    }
    // Rivets sur le cerclage de l'oculus + grille croisée en fer
    for (const [rx, ry] of [[56,20],[56,36],[48,28],[64,28],[50,22],[62,22],[50,34],[62,34]]) {
      px(rx, ry, 1, 1, FP.brzHi);
    }
    px(55, 22, 2, 13, FP.irn0);
    px(50, 27, 13, 2, FP.irn0);
    px(55, 27, 2, 2, FP.brz3);
    px(55, 27, 1, 1, FP.brzHi);

    // 5. AVANT-TOIT CRÉNELÉ BASALTE & BRONZE (y=49..54)
    px(1, 49, 110, 6, FP.out);
    px(2, 50, 108, 3, FP.bas2);
    px(2, 50, 108, 1, FP.basHi);
    px(2, 53, 108, 1, FP.brz2);
    for (let cx = 4; cx <= 104; cx += 6) {
      px(cx, 51, 3, 2, FP.obs0);
      px(cx + 3, 50, 3, 2, FP.bas3);
      px(cx + 4, 53, 1, 1, FP.brz4);
    }
    px(3, 54, 106, 1, FP.out);

    // 6. FAÇADE EN GROS BLOCS DE BASALTE (x=4..107, y=54..111)
    drawStoneWall(4, 55, 107, 111);
    // Ombre portée sous l'avant-toit
    px(4, 55, 104, 2, FP.out);
    px(4, 57, 104, 2, "rgba(27,20,24,0.48)");

    // Soubassement volcanique massif (y=98..111)
    px(4, 98, 104, 1, FP.out);
    px(4, 99, 104, 1, FP.basHi);
    for (let sx = 4; sx <= 104; sx += 8) {
      const w = Math.min(8, 108 - sx);
      px(sx, 100, w, 11, ((sx >> 3) & 1) ? FP.obs2 : FP.bas0);
      px(sx, 100, Math.max(1, w - 1), 2, FP.bas2);
      px(sx, 105, w, 1, FP.out);
      px(sx, 100, 1, 11, FP.out);
    }
    px(4, 110, 104, 2, FP.out);

    // 2 contreforts d'angle en obsidienne (x=3..11 et x=100..108, évasés dès y=92)
    for (let y = 54; y <= 111; y++) {
      const flare = y >= 92 ? Math.min(2, Math.floor((y - 92) / 6)) : 0;
      const bw = 9 + flare;
      pxMir(3 - flare * 0.5, y, bw, 1, FP.out);
      pxMir(4 - flare * 0.5, y, bw - 2, 1, FP.obs2);
      pxMir(4 - flare * 0.5, y, 2, 1, FP.obsHi);
      pxMir(10 - flare * 0.5, y, 1, 1, FP.obs0);
      if (y % 7 === 0) pxMir(4 - flare * 0.5, y, bw - 2, 1, FP.out);
    }
    // Cerclages en bronze sur les contreforts
    for (const by of [63, 83, 99]) {
      const flare = by >= 92 ? 1 : 0;
      const bw = 10 + flare;
      pxMir(2, by, bw, 3, FP.out);
      pxMir(3, by + 1, bw - 2, 1, FP.brz2);
      pxMir(3, by, bw - 2, 1, FP.brz4);
      pxMir(5, by + 1, 1, 1, FP.brzHi);
      pxMir(9, by + 1, 1, 1, FP.brzHi);
    }

    // 7. DEUX RIGOLES DE LAVE + GARGOUILLE BRONZE + CREUSETS (gauche x=15..20, droite x=91..96)
    const drawChuteSide = (cx0, basinX0) => {
      // Reflet chaud discret et progressif sur les pierres voisines (zéro bloc rectangulaire dur)
      px(cx0 - 2, 60, 10, 38, "rgba(242,92,25,0.10)");
      px(cx0 - 1, 59, 8, 39, "rgba(255,156,42,0.08)");
      px(basinX0 - 1, 97, 14, 14, "rgba(242,92,25,0.12)");
      px(basinX0 - 2, 99, 16, 10, "rgba(242,92,25,0.08)");
      // Goulotte verticale en pierre sombre
      px(cx0 - 1, 57, 8, 43, FP.out);
      px(cx0, 57, 6, 43, FP.bas0);
      px(cx0 + 1, 58, 4, 42, FP.lav1);
      px(cx0 + 2, 58, 2, 42, FP.lav3);
      for (let ly = 60; ly < 99; ly += 6) {
        px(cx0 + 2, ly, 2, 3, FP.lav4);
        px(cx0 + 2, ly + 1, 1, 2, FP.lav5);
      }
      // Petites brides bronze sur la rigole
      for (const gy of [70, 84]) {
        px(cx0 - 1, gy, 8, 2, FP.out);
        px(cx0, gy, 6, 1, FP.brz3);
        px(cx0 + 2, gy, 2, 1, FP.lav3);
      }
      // Gargouille bronze sous l'avant-toit
      px(cx0 - 2, 54, 10, 6, FP.out);
      px(cx0 - 1, 55, 8, 4, FP.brz2);
      px(cx0 - 1, 55, 8, 1, FP.brz4);
      px(cx0, 57, 6, 2, FP.brz1);
      px(cx0 + 1, 58, 4, 2, FP.lav3);
      px(cx0 + 2, 58, 2, 1, FP.lav5);
      px(cx0 - 2, 56, 2, 2, FP.brzHi);
      px(cx0 + 6, 56, 2, 2, FP.brzHi);
      // Vasque-creuset en pierre remplie de magma (y=98..110)
      px(basinX0, 98, 12, 13, FP.out);
      px(basinX0 + 1, 99, 10, 11, FP.bas2);
      px(basinX0 + 1, 104, 10, 6, FP.bas1);
      px(basinX0 + 2, 107, 8, 3, FP.bas0);
      // Rebords du creuset + reflets bronze
      px(basinX0 + 1, 98, 10, 1, FP.brz4);
      px(basinX0 + 1, 103, 10, 1, FP.brz2);
      px(basinX0 + 1, 103, 10, 1, FP.brz3);
      px(basinX0 + 2, 105, 8, 1, FP.obs0);
      // Surface de magma dans le creuset
      px(basinX0 + 1, 99, 10, 4, FP.lav2);
      px(basinX0 + 2, 100, 8, 2, FP.lav3);
      px(basinX0 + 3, 100, 6, 2, FP.lav4);
      px(basinX0 + 4, 100, 4, 1, FP.lav5);
      // Pieds du creuset
      px(basinX0 + 1, 108, 3, 3, FP.obs2);
      px(basinX0 + 8, 108, 3, 3, FP.obs2);
    };
    drawChuteSide(15, 12);
    drawChuteSide(91, 88);

    // 8. DEUX FENÊTRES CINTRÉES DE FORGE (x=25..34 et x=77..86, y=65..83)
    const drawForgeWindow = (wx) => {
      // Halo discret autour du vitrail
      px(wx - 1, 69, 12, 12, "rgba(242,92,25,0.10)");
      // Arc de pierre en basalte arrondi (biseau 2px aux coins hauts)
      px(wx + 2, 65, 6, 1, FP.out);
      px(wx + 1, 66, 8, 2, FP.out);
      px(wx, 68, 10, 14, FP.out);
      px(wx + 2, 66, 6, 1, FP.basHi);
      px(wx + 1, 67, 8, 2, FP.bas3);
      px(wx + 2, 67, 6, 1, FP.basHi);
      // Intérieur incandescent arrondi sous l'arc
      px(wx + 2, 68, 6, 1, FP.lav1);
      px(wx + 1, 69, 8, 12, FP.lav1);
      px(wx + 2, 70, 6, 10, FP.lav2);
      px(wx + 2, 72, 6, 8, FP.lav3);
      px(wx + 3, 74, 4, 6, FP.lav4);
      px(wx + 4, 76, 2, 4, FP.lav5);
      // Grille en fer noir
      px(wx + 4, 68, 2, 13, FP.irn0);
      px(wx + 1, 73, 8, 2, FP.irn0);
      px(wx + 1, 78, 8, 1, FP.irn0);
      // Appui bronze
      px(wx - 1, 81, 12, 3, FP.out);
      px(wx, 81, 10, 1, FP.brz4);
      px(wx, 82, 10, 1, FP.brz2);
      px(wx + 1, 83, 8, 1, FP.out);
    };
    drawForgeWindow(25);
    drawForgeWindow(77);

    // 9. BLASON-ENSEIGNE CENTRAL : ENCLUME DORÉE + FLAMME (x=43..68, y=55..67)
    px(42, 55, 28, 13, FP.out);
    px(43, 55, 26, 12, FP.brz2);
    px(44, 56, 24, 10, FP.brz4);
    px(45, 57, 22, 8, FP.out);
    px(46, 58, 20, 6, FP.obs1);
    // Clous d'angle dorés
    px(44, 56, 1, 1, FP.brzHi); px(67, 56, 1, 1, FP.brzHi);
    px(44, 65, 1, 1, FP.brzHi); px(67, 65, 1, 1, FP.brzHi);
    // Enclume dorée centrée
    px(51, 61, 10, 2, FP.brzHi);
    px(49, 61, 3, 1, FP.brz4);
    px(60, 61, 2, 1, FP.brz4);
    px(53, 62, 6, 2, FP.brz3);
    px(52, 63, 8, 1, FP.brz4);
    // Flamme au-dessus de l'enclume
    px(55, 58, 2, 3, FP.lav3);
    px(54, 59, 4, 2, FP.lav3);
    px(55, 59, 2, 2, FP.lav4);
    px(55, 60, 1, 1, FP.lav5);

    // 10. PORTAIL MONUMENTAL DE LA FORGE (x=39..72, y=69..111)
    // Halo d'ambiance autour de l'arche
    px(37, 70, 38, 41, "rgba(242,92,25,0.12)");
    // Piliers latéraux massifs
    px(38, 70, 6, 42, FP.out);
    px(68, 70, 6, 42, FP.out);
    px(39, 71, 4, 41, FP.bas2);
    px(69, 71, 4, 41, FP.bas2);
    px(39, 71, 1, 41, FP.basHi);
    px(69, 71, 1, 41, FP.basHi);
    px(42, 71, 1, 41, FP.obs0);
    px(72, 71, 1, 41, FP.obs0);
    // Bagues bronze sur piliers
    for (const py of [76, 91, 104]) {
      pxMir(39, py, 4, 2, FP.brz3);
      pxMir(39, py, 4, 1, FP.brz4);
    }
    // Grande arche à claveaux alternés basalte/bronze
    for (let dx = -17; dx <= 17; dx++) {
      const ad = Math.abs(dx);
      const topY = 69 + Math.floor((ad * ad) / 38);
      const archH = 7;
      px(56 + dx, topY, 1, archH, FP.out);
      const isBronze = (Math.floor((dx + 17) / 4) & 1) === 1;
      px(56 + dx, topY + 1, 1, archH - 2, isBronze ? FP.brz3 : FP.bas3);
      if (isBronze) px(56 + dx, topY + 1, 1, 1, FP.brzHi);
      else px(56 + dx, topY + 1, 1, 1, FP.basHi);
      if ((dx + 17) % 4 === 0) px(56 + dx, topY + 1, 1, archH - 2, FP.out);
    }
    // Clé de voûte en bronze doré
    px(54, 68, 4, 7, FP.out);
    px(55, 69, 2, 5, FP.brz4);
    px(55, 69, 2, 1, FP.brzHi);
    px(55, 71, 2, 2, FP.lav4);
    // Fond sombre + imposte grillagée lumineuse (y=76..82)
    px(43, 75, 26, 37, FP.out);
    px(44, 76, 24, 6, FP.lav2);
    px(46, 77, 20, 5, FP.lav3);
    px(48, 78, 16, 4, FP.lav4);
    px(51, 79, 10, 2, FP.lav5);
    for (let gx = 44; gx <= 67; gx += 4) px(gx, 76, 1, 7, FP.irn0);
    px(43, 82, 26, 2, FP.irn0);
    px(44, 82, 24, 1, FP.irn3);

    // Double porte en bois carbonisé & ferrures rivetées (x=44..67, y=83..111)
    px(44, 84, 24, 28, FP.wod1);
    for (let dx = 45; dx <= 66; dx += 3) {
      if (dx === 54 || dx === 57) continue;
      px(dx, 84, 2, 27, (dx % 6 === 0) ? FP.wod2 : FP.wod3);
      px(dx + 2, 84, 1, 27, FP.wod0);
    }
    // Bandes de ferrures horizontales rivetées
    for (const fy of [88, 97, 106]) {
      px(44, fy, 11, 3, FP.irn1);
      px(57, fy, 11, 3, FP.irn1);
      px(44, fy, 11, 1, FP.irn3);
      px(57, fy, 11, 1, FP.irn3);
      drawRivets(45, 53, fy + 1, 3, FP.irnHi);
      drawRivets(58, 66, fy + 1, 3, FP.irnHi);
    }
    // Fente lumineuse centrale (x=55..56)
    px(55, 84, 2, 28, FP.lav2);
    px(55, 86, 2, 24, FP.lav3);
    px(55, 92, 1, 14, FP.lav4);
    px(55, 109, 2, 3, FP.lav5);
    // Deux anneaux de fer
    px(51, 95, 3, 4, FP.out);
    px(52, 96, 2, 2, FP.brz4);
    px(58, 95, 3, 4, FP.out);
    px(58, 96, 2, 2, FP.brz4);

    // Deux appliques-torches murales (x=36..38 et x=73..75, y=78..86)
    pxMir(36, 82, 3, 5, FP.out);
    pxMir(37, 83, 1, 3, FP.irn3);
    pxMir(36, 81, 3, 2, FP.brz3);
    pxMir(36, 77, 3, 4, FP.lav2);
    pxMir(36, 78, 3, 3, FP.lav3);
    pxMir(37, 78, 1, 3, FP.lav4);
    pxMir(37, 79, 1, 2, FP.lav5);

    // 11. RANGÉE oy=7 (y=112..127) : MARCHES BASALTE & LIMONS OBSIDIENNE
    // Côtés (ox=0,1,5,6) : ombre de contact + léger reflet orangé sous les creusets sur y=112..117 UNIQUEMENT
    px(4, 112, 30, 3, "rgba(18,10,14,0.42)");
    px(78, 112, 30, 3, "rgba(18,10,14,0.42)");
    px(12, 112, 12, 4, "rgba(242,92,25,0.12)");
    px(88, 112, 12, 4, "rgba(242,92,25,0.12)");
    px(14, 112, 8, 2, "rgba(255,156,42,0.14)");
    px(90, 112, 8, 2, "rgba(255,156,42,0.14)");
    // Centre (x=34..77) : 2 murets-limons latéraux + 3 marches descendantes en basalte
    px(34, 112, 44, 15, FP.out);
    px(35, 112, 42, 14, FP.bas1);
    // 3 marches
    px(40, 112, 32, 4, FP.bas2);
    px(40, 112, 32, 1, FP.basHi);
    px(40, 115, 32, 1, FP.out);
    px(40, 116, 32, 4, FP.bas2);
    px(40, 116, 32, 1, FP.bas3);
    px(40, 119, 32, 1, FP.out);
    px(40, 120, 32, 5, FP.bas1);
    px(40, 120, 32, 1, FP.bas2);
    px(40, 124, 32, 2, FP.out);
    // Chaleur douce issue de la fente de la porte sur les marches
    px(45, 112, 22, 11, "rgba(242,92,25,0.16)");
    px(49, 112, 14, 7, "rgba(255,156,42,0.18)");
    px(52, 112, 8, 3, "rgba(255,240,138,0.22)");
    // Murets-limons bas (x=34..39 et x=72..77) coiffés de pierres de braise
    pxMir(34, 112, 6, 15, FP.out);
    pxMir(35, 112, 4, 13, FP.obs2);
    pxMir(35, 112, 1, 13, FP.obsHi);
    pxMir(35, 118, 4, 2, FP.brz3);
    pxMir(35, 118, 4, 1, FP.brz4);
    pxMir(35, 112, 4, 3, FP.brz2);
    pxMir(36, 112, 2, 2, FP.lav3);
    pxMir(36, 112, 1, 1, FP.lav5);
    // Petite ombre sous la dernière marche
    px(36, 126, 40, 2, "rgba(18,10,14,0.38)");

    return cvs;
  }

  function getForgeStaticCanvas() {
    if (!_forgeStaticCanvas) _forgeStaticCanvas = buildForgeStaticCanvas();
    return _forgeStaticCanvas;
  }

  function drawForgeAnimRect(ctx, ox, oy, sx, sy, x, y, w, h, col) {
    const tx0 = ox * 16, ty0 = oy * 16;
    const ix0 = Math.max(tx0, x), iy0 = Math.max(ty0, y);
    const ix1 = Math.min(tx0 + 16, x + w), iy1 = Math.min(ty0 + 16, y + h);
    if (ix1 <= ix0 || iy1 <= iy0) return;
    const scale = T / 16;
    ctx.fillStyle = col;
    ctx.fillRect(
      Math.round(sx + (ix0 - tx0) * scale),
      Math.round(sy + (iy0 - ty0) * scale),
      Math.max(1, Math.round((ix1 - ix0) * scale)),
      Math.max(1, Math.round((iy1 - iy0) * scale))
    );
  }

  function drawForgeDynamicSlice(ctx, sx, sy, ox, oy, t) {
    const tt = t || 0;
    const r = (x, y, w, h, col) => drawForgeAnimRect(ctx, ox, oy, sx, sy, x, y, w, h, col);
    const p1 = osc(tt, 4.6, 0.2);
    const p2 = osc(tt, 5.4, 1.9);

    // Feu du cratère de la cheminée gauche (ox=1, oy=0)
    if (ox === 1 && oy === 0) {
      const f = Math.round(p1 * 1.5);
      r(17 + f, 1, 5, 2, FP.lav3);
      r(19 + (f & 1), 1, 3, 2, FP.lav4);
      r(20, 2, 2, 1, p2 > 0.45 ? FP.lav5 : FP.lav4);
    }

    // Oculus central & nervures de braise du toit (ox=2..4, oy=1..2)
    if (ox >= 2 && ox <= 4 && (oy === 1 || oy === 2)) {
      const pulseCol = p1 > 0.5 ? FP.lav4 : FP.lav3;
      const coreCol = p2 > 0.4 ? FP.lav5 : FP.lav4;
      r(51, 24, 3, 3, pulseCol);
      r(58, 24, 3, 3, pulseCol);
      r(51, 30, 3, 3, pulseCol);
      r(58, 30, 3, 3, pulseCol);
      r(52, 25, 2, 2, coreCol);
      r(58, 30, 2, 2, coreCol);
      // Veines de magma respirantes
      const step = Math.floor(tt * 3.5) % 12;
      const vy = 35 + step;
      const vx = 47 - Math.floor(step * 0.85);
      r(vx, vy, 2, 2, FP.lav4);
      r(110 - vx, vy, 2, 2, FP.lav4);
    }

    // Flots de magma animés dans les 2 rigoles verticales (ox=1 et ox=5, oy=3..5)
    if ((ox === 1 || ox === 5) && oy >= 3 && oy <= 5) {
      const cx = ox === 1 ? 17 : 93;
      const shift = Math.floor(tt * 14 + (ox === 5 ? 4 : 0)) % 9;
      for (let ly = 59 + shift; ly < 99; ly += 9) {
        r(cx, ly, 2, 3, FP.lav4);
        r(cx + (ox === 1 ? 0 : 1), ly + 1, 1, 2, FP.lav5);
      }
    }

    // Bouillonnement dans les 2 creusets en pied de mur (ox=0,1,5,6, oy=6)
    if ((ox <= 1 || ox >= 5) && oy === 6) {
      const bx = ox <= 1 ? 14 : 90;
      const bShift = Math.floor(tt * 4.5 + (ox >= 5 ? 2 : 0)) % 6;
      r(bx + bShift, 100, 3, 1, FP.lav5);
      r(bx + ((bShift + 3) % 6), 101, 2, 1, FP.lav4);
    }

    // Lueur vivante des 2 fenêtres cintrées (ox=1,2,4,5, oy=4..5)
    if ((ox === 1 || ox === 2 || ox === 4 || ox === 5) && (oy === 4 || oy === 5)) {
      const wx = ox <= 2 ? 25 : 77;
      const wc = p1 > 0.55 ? FP.lav5 : FP.lav4;
      r(wx + 2, 74, 2, 3, wc);
      r(wx + 6, 75, 2, 2, p2 > 0.5 ? FP.lav4 : FP.lav3);
    }

    // Appliques-torches murales animées (ox=2,4, oy=4..5)
    if ((ox === 2 || ox === 4) && (oy === 4 || oy === 5)) {
      const tx = ox === 2 ? 36 : 73;
      const flick = Math.floor(tt * 8 + (ox === 4 ? 3 : 0)) & 1;
      r(tx, 77 + flick, 3, 2, FP.lav3);
      r(tx + 1, 76 + flick, 1, 3, FP.lav4);
      r(tx + 1, 78, 1, 2, FP.lav5);
    }

    // Imposte & fente lumineuse de la double porte (ox=2..4, oy=4..6)
    if (ox >= 2 && ox <= 4 && oy >= 4 && oy <= 6) {
      const pulse = p1 > 0.45 ? FP.lav5 : FP.lav4;
      r(50, 78, 3, 2, pulse);
      r(58, 78, 3, 2, pulse);
      r(55, 88 + (Math.floor(tt * 5) % 14), 2, 4, FP.lav4);
      r(55, 108, 2, 3, p2 > 0.5 ? FP.lav5 : FP.lav4);
    }
  }

  function drawForgeSlice(ctx, sx, sy, ox, oy, t) {
    const cvs = getForgeStaticCanvas();
    if (!cvs) {
      if (spr(ctx, `v5.forge_s_${ox}_${oy}`, sx, sy, T, T)) return true;
      ctx.fillStyle = (oy < 3) ? FP.obs2 : FP.bas2;
      ctx.fillRect(sx, sy, T, T);
      return true;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cvs, ox * 16, oy * 16, 16, 16, Math.round(sx), Math.round(sy), T, T);
    drawForgeDynamicSlice(ctx, Math.round(sx), Math.round(sy), ox, oy, t);
    return true;
  }

  function drawForgeParvisTile(ctx, sx, sy, r, c, fb) {
    if (!spr(ctx, (r + c) & 1 ? "v5.dfloor_1" : "v5.dfloor_0", sx, sy, T, T)) {
      if (!spr(ctx, (r + c) & 1 ? "v5.fstone_1" : "v5.fstone_0", sx, sy, T, T)) {
        ctx.fillStyle = "#3a3136"; ctx.fillRect(sx, sy, T, T);
      }
    }
    // Patine basaltique sombre et joints nettes entre dalles
    ctx.fillStyle = "rgba(28, 16, 20, 0.24)";
    ctx.fillRect(sx, sy, T, T);
    ctx.fillStyle = "rgba(14, 10, 14, 0.34)";
    ctx.fillRect(sx, sy, T, 1);
    ctx.fillRect(sx, sy, 1, T);
    // Bordure extérieure en obsidienne sombre rivetée
    if (c === fb.parvisX0) {
      ctx.fillStyle = FP.obs1; ctx.fillRect(sx, sy, 4, T);
      ctx.fillStyle = FP.brz2; ctx.fillRect(sx + 1, sy + 6, 2, 2); ctx.fillRect(sx + 1, sy + 22, 2, 2);
    }
    if (c === fb.parvisX1) {
      ctx.fillStyle = FP.obs1; ctx.fillRect(sx + T - 4, sy, 4, T);
      ctx.fillStyle = FP.brz2; ctx.fillRect(sx + T - 3, sy + 6, 2, 2); ctx.fillRect(sx + T - 3, sy + 22, 2, 2);
    }
    if (r === fb.parvisY1) {
      ctx.fillStyle = FP.obs1; ctx.fillRect(sx, sy + T - 4, T, 4);
      ctx.fillStyle = FP.brz2; ctx.fillRect(sx + 6, sy + T - 3, 2, 2); ctx.fillRect(sx + 22, sy + T - 3, 2, 2);
    }
    // Allée centrale vers les marches avec fines rainures ambrées chaudes
    if (c >= fb.doorX0 && c <= fb.doorX1 && r >= fb.doorY) {
      ctx.fillStyle = "rgba(242, 92, 25, 0.14)";
      ctx.fillRect(sx, sy, T, T);
      if (c === fb.doorX0) {
        ctx.fillStyle = "rgba(255, 156, 42, 0.55)"; ctx.fillRect(sx + 2, sy, 2, T);
        ctx.fillStyle = "rgba(255, 240, 138, 0.45)"; ctx.fillRect(sx + 2, sy + 4, 1, T - 8);
      }
      if (c === fb.doorX1) {
        ctx.fillStyle = "rgba(255, 156, 42, 0.55)"; ctx.fillRect(sx + T - 4, sy, 2, T);
        ctx.fillStyle = "rgba(255, 240, 138, 0.45)"; ctx.fillRect(sx + T - 3, sy + 4, 1, T - 8);
      }
    }
    return true;
  }

  function drawForgeExtWall(ctx, sx, sy, r, c, t, theme, session) {
    const fb = session && session.landmarks && session.landmarks.forgeBuilding;
    if (!fb || !inRect(c, r, fb)) return false;
    drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
    return drawForgeSlice(ctx, sx, sy, c - fb.x0, r - fb.y0, t);
  }

  /* 3. Z8 — INTÉRIEUR GRANDE FORGE DES CENDRES (murs fwall_* + mobilier riche) */
  function drawZ8GroundTile(ctx, sx, sy, r, c, tile, rc, session) {
    const lm = session && session.landmarks;
    if (!lm) return false;
    drawVolcanFloor(ctx, sx, sy, r, c, "volcan_forge", session);
    if (tile === T_WALL && !(VH.isSolidDecor && VH.isSolidDecor(session, r, c))) return true;
    // Reflet de chaleur orangée devant le double haut-fourneau (lien visuel avec la façade)
    if (r === 6 && c >= 6 && c <= 9) {
      ctx.fillStyle = "rgba(249, 115, 22, 0.16)";
      ctx.fillRect(sx, sy, T, T);
      ctx.fillStyle = "rgba(254, 215, 170, 0.10)";
      ctx.fillRect(sx, sy, T, 8);
    }
    // Tapis rouges décoratifs (fdr_interior int_rug_*)
    if (lm.rugs) {
      for (let i = 0; i < lm.rugs.length; i++) {
        const rg = lm.rugs[i];
        if (!inRect(c, r, rg)) continue;
        const ry = r === rg.y0 ? "t" : (r === rg.y1 ? "b" : "m");
        const rx = c === rg.x0 ? "l" : (c === rg.x1 ? "r" : "m");
        if (!sprClean(ctx, `v5.int_rug_${ry}${rx}`, sx, sy, T, T)) {
          ctx.fillStyle = "#7f1d1d"; ctx.fillRect(sx, sy, T, T);
        }
        return true;
      }
    }
    void rc;
    return true;
  }

  function drawZ8FurnAnchor(ctx, sx, sy, r, c, session) {
    const lm = session && session.landmarks;
    const fur = lm && lm.interiorProps;
    if (!fur) return false;
    for (let i = 0; i < fur.length; i++) {
      const f = fur[i];
      if (f.x === c && f.y === r) {
        if (f.kind === "workbench_maps") {
          sprClean(ctx, "v5.workbench", sx, sy, 96, 64);
          sprClean(ctx, "v5.int_map_a", sx + 10, sy + 16, 26, 20);
          sprClean(ctx, "v5.int_map_b", sx + 42, sy + 14, 26, 20);
          sprClean(ctx, "v5.int_map_c", sx + 66, sy + 20, 22, 16);
        } else if (f.kind === "bunk_pair") {
          sprClean(ctx, "v5.int_bunk_l", sx, sy - 6, 32, 54);
          sprClean(ctx, "v5.int_bunk_r", sx + 32, sy - 6, 32, 54);
        } else if (f.kind === "bunk_alt_pair") {
          sprClean(ctx, "v5.int_bunk_alt_l", sx, sy - 6, 32, 54);
          sprClean(ctx, "v5.int_bunk_alt_r", sx + 32, sy - 6, 32, 54);
        } else if (f.kind === "shelf_pair") {
          sprClean(ctx, "v5.int_shelf_a", sx, sy - 10, 32, 46);
          sprClean(ctx, "v5.int_shelf_b", sx + 32, sy - 10, 32, 46);
        } else if (f.kind === "table_pair") {
          sprClean(ctx, "v5.int_table_l", sx, sy, 32, 32);
          sprClean(ctx, "v5.int_table_r", sx + 32, sy, 32, 32);
        } else {
          const dw = f.w || 32, dh = f.h || 32;
          const ox = f.ox || 0, oy = f.oy || 0;
          sprClean(ctx, "v5." + f.kind, sx + ox, sy + oy, dw, dh);
        }
        return true;
      }
    }
    return false;
  }

  function drawZ8Wall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session) {
    const splitX = (session && session.landmarks && session.landmarks.woodSplitX) || 13;
    const room = (session && session.landmarks && session.landmarks.room) || { x0: 2, y0: 3, x1: 19, y1: 19 };
    const isInterior = c >= room.x0 && c <= room.x1 && r >= room.y0 && r <= room.y1;

    // Mobilier à empreinte solide (sol déjà peint en passe 1 par drawZ8GroundTile)
    if (isInterior && !(c === splitX && r <= 7)) {
      drawZ8FurnAnchor(ctx, sx, sy, r, c, session);
      void t;
      return true;
    }

    // Cloison basse centrale (pierre/bois)
    if (c === splitX && r >= room.y0 && r <= 7) {
      drawVolcanFloor(ctx, sx, sy, r, c, "volcan_forge", session);
      const key = (r === room.y0) ? "v5.fwall_t" : (r === 7 ? "v5.fwall_b" : "v5.fwall_m");
      if (!spr(ctx, key, sx, sy, T, T)) { ctx.fillStyle = "#5a4232"; ctx.fillRect(sx, sy, T, T); }
      ctx.fillStyle = "rgba(110, 68, 38, 0.22)";
      ctx.fillRect(sx, sy, T, T);
      return true;
    }

    // Vrais murs intérieurs pixel-art fwall_* tout autour de la salle
    const ssW = !session || isWall(session, r + 2, c);
    const hcol = (!wW) ? "l" : (!eW ? "r" : "");
    let k;
    if (!sW) k = "v5.fwall_b" + hcol;
    else if (!ssW) k = "v5.fwall_f" + hcol;
    else if (!nW) k = "v5.fwall_t" + hcol;
    else k = "v5.fwall_m" + hcol;
    if (!spr(ctx, k, sx, sy, T, T)) {
      ctx.fillStyle = c >= splitX ? "#4a3326" : "#2d2a34";
      ctx.fillRect(sx, sy, T, T);
    }
    // Teinte subtilement plus chaude côté quartiers bois
    if (c >= splitX) {
      ctx.fillStyle = "rgba(120, 68, 32, 0.16)";
      ctx.fillRect(sx, sy, T, T);
    } else if (r <= 1) {
      ctx.fillStyle = "rgba(22, 18, 28, 0.28)";
      ctx.fillRect(sx, sy, T, T);
    }
    return true;
  }

  /* 4. ARCHES DE MINE ORIENTÉES & PORTAILS DE CITADELLE (Z1, Z2, Z3, Z5, Z6) */
  function mineCliffStyle(theme) {
    if (theme === "volcan_faille" || theme === "volcan_crete") return { cp: "cliff_basalt", fb: "#4f3b3c", hi: "#7b6260", dk: "#2a1e20" };
    if (theme === "volcan_galeries") return { cp: "cwall", fb: "#3a2e28", hi: "#5c4a3e", dk: "#1d1614" };
    return { cp: "cliff_ochre", fb: "#8e5136", hi: "#c78663", dk: "#5b3222" };
  }

  function drawMineEntriesWall(ctx, sx, sy, r, c, theme, session) {
    const me = session && session.landmarks && session.landmarks.mineEntries;
    if (!me) return false;
    const st = mineCliffStyle(theme);
    const drawSideRock = (x, y) => {
      if (st.cp === "cwall") {
        if (!spr(ctx, "v5.cwall_c", x, y, T, T)) { ctx.fillStyle = st.fb; ctx.fillRect(x, y, T, T); }
      } else if (!spr(ctx, "v5." + st.cp + "_m" + ((c & 1) ? "1" : "0"), x, y, T, T)) {
        ctx.fillStyle = st.fb; ctx.fillRect(x, y, T, T);
      }
    };
    for (let i = 0; i < me.length; i++) {
      const m = me[i];
      if ((m.dir === "E" && c === m.x + 1) || (m.dir === "W" && c === m.x - 1)) {
        if (r < m.y - 1 || r > m.y + 1) continue;
        const isE = m.dir === "E";
        drawSideRock(sx, sy);
        if (r === m.y - 1) {
          // Linteau supérieur de galerie creusé dans la paroi
          const ox = isE ? sx : sx + 14;
          ctx.fillStyle = st.dk; ctx.fillRect(isE ? sx : sx + 12, sy + 4, 20, 28);
          ctx.fillStyle = "#110b0f"; ctx.fillRect(ox, sy + 14, 18, 18);
          ctx.fillStyle = "#26150c"; ctx.fillRect(isE ? sx : sx + 10, sy + 6, 22, 11);
          ctx.fillStyle = "#6e4427"; ctx.fillRect(isE ? sx : sx + 11, sy + 7, 20, 8);
          ctx.fillStyle = "#9a653c"; ctx.fillRect(isE ? sx : sx + 11, sy + 7, 20, 2);
          ctx.fillStyle = "#3f2616"; ctx.fillRect(isE ? sx : sx + 11, sy + 13, 20, 2);
          // Contrefiche bois verticale
          const px = isE ? sx + 14 : sx + 12;
          ctx.fillStyle = "#26150c"; ctx.fillRect(px, sy + 16, 6, 16);
          ctx.fillStyle = "#5c3720"; ctx.fillRect(px + 1, sy + 16, 4, 16);
        } else if (r === m.y) {
          // Fond sombre du tunnel + étai intérieur bois DERRIÈRE les rails
          const grad = ctx.createLinearGradient(isE ? sx : sx + T, sy, isE ? sx + T : sx, sy);
          grad.addColorStop(0, "#120c10"); grad.addColorStop(0.55, "#090609"); grad.addColorStop(1, "#050305");
          ctx.fillStyle = grad;
          ctx.fillRect(isE ? sx : sx + 10, sy, 22, T);
          const ex = isE ? sx + 10 : sx + 17;
          ctx.fillStyle = "#352014"; ctx.fillRect(ex, sy, 5, 5); ctx.fillRect(ex, sy + 26, 5, 6);
          ctx.fillStyle = "#1f120b"; ctx.fillRect(ex + 3, sy, 2, 5); ctx.fillRect(ex + 3, sy + 26, 2, 6);
          // Rails continuant librement dans la pénombre côté entrée
          ctx.save(); ctx.beginPath(); ctx.rect(isE ? sx : sx + 16, sy, 16, T); ctx.clip();
          sprClean(ctx, "v5.rail_h", sx, sy, T, T);
          ctx.fillStyle = "rgba(8,5,9,0.62)";
          ctx.fillRect(isE ? sx : sx + 16, sy, 16, T);
          ctx.restore();
          ctx.fillStyle = st.dk; ctx.fillRect(isE ? sx + 22 : sx + 8, sy, 2, T);
        } else {
          // Bas de l'ouverture sombre + sablière/poteau inférieur + socle pierre
          const ox = isE ? sx : sx + 14;
          ctx.fillStyle = st.dk; ctx.fillRect(isE ? sx : sx + 12, sy, 20, 26);
          ctx.fillStyle = "#110b0f"; ctx.fillRect(ox, sy, 18, 16);
          ctx.fillStyle = "#26150c"; ctx.fillRect(isE ? sx : sx + 10, sy + 14, 22, 10);
          ctx.fillStyle = "#5c3720"; ctx.fillRect(isE ? sx : sx + 11, sy + 15, 20, 6);
          ctx.fillStyle = "#8a5a35"; ctx.fillRect(isE ? sx : sx + 11, sy + 15, 20, 2);
          ctx.fillStyle = "#5a5368"; ctx.fillRect(isE ? sx + 10 : sx + 14, sy + 20, 8, 6);
          ctx.fillStyle = "#8c84a0"; ctx.fillRect(isE ? sx + 11 : sx + 15, sy + 21, 6, 2);
        }
        return true;
      }
      if (m.dir === "N" && r === m.y - 1 && c >= m.x - 1 && c <= m.x + 1) {
        drawSideRock(sx, sy);
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        sprClean(ctx, "v5.mine_open", sx - (c - (m.x - 1)) * T, sy, T * 3, T * 2);
        ctx.restore();
        return true;
      }
      if (m.dir === "S") {
        if (r === m.y + 1 && (c === m.x - 2 || c === m.x + 2)) {
          if (!spr(ctx, "v5.cliff_basalt_b" + (c & 1), sx, sy, T, T)) { ctx.fillStyle = "#3c2b29"; ctx.fillRect(sx, sy, T, T); }
          sprClean(ctx, "v5.boulder_b", sx + (c < m.x ? 4 : -4), sy + 2, 28, 28);
          return true;
        }
        if (r === m.y + 2 && c >= m.x - 1 && c <= m.x + 1) {
          if (!spr(ctx, "v5.cliff_basalt_m" + (c & 1), sx, sy, T, T)) { ctx.fillStyle = "#2c2020"; ctx.fillRect(sx, sy, T, T); }
          if (c === m.x - 1) {
            ctx.fillStyle = "#0d080b"; ctx.fillRect(sx + 10, sy, 22, T);
            ctx.fillStyle = "#26150c"; ctx.fillRect(sx + 8, sy, 6, T);
            ctx.fillStyle = "#5c3720"; ctx.fillRect(sx + 9, sy, 4, T);
          } else if (c === m.x) {
            const tg = ctx.createLinearGradient(sx, sy, sx, sy + T);
            tg.addColorStop(0, "#120b0f"); tg.addColorStop(1, "#050305");
            ctx.fillStyle = tg; ctx.fillRect(sx, sy, T, T);
            ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, 18); ctx.clip();
            sprClean(ctx, "v5.rail_v", sx, sy, T, T);
            ctx.fillStyle = "rgba(8,5,9,0.62)"; ctx.fillRect(sx, sy, T, 18);
            ctx.restore();
          } else {
            ctx.fillStyle = "#0d080b"; ctx.fillRect(sx, sy, 22, T);
            ctx.fillStyle = "#26150c"; ctx.fillRect(sx + 19, sy, 6, T);
            ctx.fillStyle = "#5c3720"; ctx.fillRect(sx + 20, sy, 4, T);
          }
          return true;
        }
      }
    }
    return false;
  }

  function drawMineEntriesPassage(ctx, sx, sy, r, c, t, session) {
    const me = session && session.landmarks && session.landmarks.mineEntries;
    if (!me) return false;
    const p = osc(t, 3.8, 0.5);
    const drawChev = (cx, cy, dir) => {
      const o = Math.sin((t || 0) * 4.2) * 1.6;
      ctx.save();
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.78 + 0.22 * p).toFixed(2)})`;
      ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath();
      if (dir === "E") { ctx.moveTo(cx - 3 + o, cy - 5); ctx.lineTo(cx + 3 + o, cy); ctx.lineTo(cx - 3 + o, cy + 5); }
      else if (dir === "W") { ctx.moveTo(cx + 3 - o, cy - 5); ctx.lineTo(cx - 3 - o, cy); ctx.lineTo(cx + 3 - o, cy + 5); }
      else if (dir === "S") { ctx.moveTo(cx - 5, cy - 3 + o); ctx.lineTo(cx, cy + 3 + o); ctx.lineTo(cx + 5, cy - 3 + o); }
      else { ctx.moveTo(cx - 5, cy + 3 + o); ctx.lineTo(cx, cy - 3 + o); ctx.lineTo(cx + 5, cy + 3 + o); }
      ctx.stroke(); ctx.restore();
    };
    for (let i = 0; i < me.length; i++) {
      const m = me[i];
      if ((m.dir === "E" || m.dir === "W") && c === m.x && r >= m.y - 1 && r <= m.y + 1) {
        const isE = m.dir === "E";
        const edgeX = isE ? sx + 16 : sx;
        if (r === m.y - 1) {
          // Ombre sous le linteau + poteau avancé bois côté tunnel
          ctx.fillStyle = "rgba(10,6,10,0.34)";
          ctx.fillRect(edgeX, sy + 20, 16, 12);
          ctx.fillStyle = "#26150c"; ctx.fillRect(isE ? sx + 22 : sx, sy + 4, 10, 28);
          ctx.fillStyle = "#6e4427"; ctx.fillRect(isE ? sx + 23 : sx + 1, sy + 5, 8, 26);
          ctx.fillStyle = "#9a653c"; ctx.fillRect(isE ? sx + 23 : sx + 1, sy + 5, 2, 24);
          // Linteau avancé
          ctx.fillStyle = "#26150c"; ctx.fillRect(isE ? sx + 15 : sx, sy + 6, 17, 10);
          ctx.fillStyle = "#784c2b"; ctx.fillRect(isE ? sx + 16 : sx, sy + 7, 16, 8);
          ctx.fillStyle = "#a87043"; ctx.fillRect(isE ? sx + 16 : sx, sy + 7, 16, 2);
          // Petite lanterne suspendue sous le linteau
          ctx.fillStyle = "#241e2e"; ctx.fillRect(isE ? sx + 18 : sx + 10, sy + 16, 4, 5);
          ctx.fillStyle = "#fde047"; ctx.fillRect(isE ? sx + 19 : sx + 11, sy + 17, 2, 3);
        } else if (r === m.y) {
          // Dégradé progressif d'entrée de tunnel par-dessus le rail (le rail plonge dans le noir !)
          const g = ctx.createLinearGradient(isE ? sx + 14 : sx + 18, sy, isE ? sx + T : sx, sy);
          g.addColorStop(0, "rgba(10,6,10,0)");
          g.addColorStop(0.55, "rgba(10,6,10,0.48)");
          g.addColorStop(1, "rgba(8,5,9,0.88)");
          ctx.fillStyle = g;
          ctx.fillRect(edgeX, sy, 16, T);
          drawGlow(ctx, isE ? sx + 16 : sx + 16, sy + 16, 20, "251,146,60", 0.16 + 0.08 * p);
          drawChev(isE ? sx + 12 : sx + 20, sy + 16, m.dir);
        } else {
          // Poteau avancé bois + socle pierre côté tunnel
          ctx.fillStyle = "rgba(10,6,10,0.30)";
          ctx.fillRect(edgeX, sy, 16, 12);
          ctx.fillStyle = "#26150c"; ctx.fillRect(isE ? sx + 22 : sx, sy, 10, 24);
          ctx.fillStyle = "#6e4427"; ctx.fillRect(isE ? sx + 23 : sx + 1, sy, 8, 22);
          ctx.fillStyle = "#9a653c"; ctx.fillRect(isE ? sx + 23 : sx + 1, sy, 2, 20);
          ctx.fillStyle = "#5a5368"; ctx.fillRect(isE ? sx + 20 : sx, sy + 20, 12, 7);
          ctx.fillStyle = "#8c84a0"; ctx.fillRect(isE ? sx + 21 : sx + 1, sy + 21, 10, 2);
        }
        return true;
      }
      if (m.dir === "N" && r === m.y && c >= m.x - 1 && c <= m.x + 1) {
        ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        sprClean(ctx, "v5.mine_open", sx - (c - (m.x - 1)) * T, sy - T, T * 3, T * 2);
        ctx.restore();
        if (c === m.x) {
          // Laisser le rail vertical transparaître dans le bas de l'ouverture
          ctx.save(); ctx.beginPath(); ctx.rect(sx, sy + 16, T, 16); ctx.clip();
          sprClean(ctx, "v5.rail_v", sx, sy, T, T);
          ctx.fillStyle = "rgba(10,6,10,0.32)"; ctx.fillRect(sx, sy + 16, T, 16);
          ctx.restore();
          drawGlow(ctx, sx + 16, sy + 16, 18, "251,146,60", 0.16 + 0.08 * p);
          drawChev(sx + 16, sy + 18, "N");
        }
        return true;
      }
      if (m.dir === "S" && r === m.y + 1 && c >= m.x - 1 && c <= m.x + 1) {
        const g = ctx.createLinearGradient(sx, sy, sx, sy + T);
        g.addColorStop(0, "rgba(10,6,10,0)");
        g.addColorStop(1, "rgba(10,6,10,0.65)");
        ctx.fillStyle = g;
        ctx.fillRect(sx, sy, T, T);
        if (c === m.x) {
          drawGlow(ctx, sx + 16, sy + 14, 20, "251,146,60", 0.16 + 0.08 * p);
          drawChev(sx + 16, sy + 18, "S");
        }
        return true;
      }
    }
    return false;
  }

  function drawMineEntriesAt(ctx, sx, sy, r, c, session) {
    const me = session && session.landmarks && session.landmarks.mineEntries;
    if (!me) return false;
    for (let i = 0; i < me.length; i++) {
      const m = me[i];
      if (m.dir === "S" && m.x === c && m.y === r) {
        sprClean(ctx, "v5.boulder_a", sx - 38, sy + 24, 28, 24);
        sprClean(ctx, "v5.boulder_b", sx + 42, sy + 24, 28, 24);
        sprClean(ctx, "v5.mine_arch", sx - 32, sy - 6, 96, 68);
        ctx.fillStyle = "#241e2e"; ctx.fillRect(sx + 14, sy + 22, 4, 5);
        ctx.fillStyle = "#fde047"; ctx.fillRect(sx + 15, sy + 23, 2, 3);
        return true;
      }
    }
    return false;
  }

  function drawCitadelGateAt(ctx, sx, sy, r, c, session) {
    const cg = session && session.landmarks && session.landmarks.citadelGate;
    if (!cg || cg.style === "boss_skull" || cg.x !== c || cg.y !== r) return false;
    const key = (session.areaId === "volcan_citadelle") ? "v5.rc_grate_o" : "v5.dgate_open";
    sprClean(ctx, key, sx - 32, sy - 8, 96, 64);
    return true;
  }

  function drawBossLairGateWall(ctx, sx, sy, r, c, t, session) {
    const cg = session && session.landmarks && session.landmarks.citadelGate;
    if (!cg || cg.style !== "boss_skull") return false;
    if (r === cg.y - 1 && c >= cg.x - 1 && c <= cg.x + 1) {
      if (!spr(ctx, "v5.cliff_basalt_l" + (c & 1), sx, sy, T, T)) { ctx.fillStyle = "#4f3b3c"; ctx.fillRect(sx, sy, T, T); }
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      sprClean(ctx, "v5.cave_skull", sx - (c - (cg.x - 1)) * T, sy, T * 3, T * 2);
      ctx.restore();
      if (c === cg.x) {
        const p = osc(t, 3.2, 0.7);
        ctx.fillStyle = `rgba(255,90,24,${(0.75 + 0.25 * p).toFixed(2)})`;
        ctx.fillRect(sx + 9, sy + 15, 5, 4);
        ctx.fillRect(sx + 19, sy + 15, 5, 4);
        ctx.fillStyle = `rgba(254,240,138,${(0.65 + 0.30 * p).toFixed(2)})`;
        ctx.fillRect(sx + 10, sy + 16, 3, 2);
        ctx.fillRect(sx + 20, sy + 16, 3, 2);
      }
      return true;
    }
    return false;
  }

  function drawBossLairGatePassage(ctx, sx, sy, r, c, t, session) {
    const cg = session && session.landmarks && session.landmarks.citadelGate;
    if (!cg || cg.style !== "boss_skull") return false;
    if (r === cg.y && c >= cg.x - 1 && c <= cg.x + 1) {
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
      sprClean(ctx, "v5.cave_skull", sx - (c - (cg.x - 1)) * T, sy - T, T * 3, T * 2);
      ctx.restore();
      if (c === cg.x) {
        const p = osc(t, 3.0, 0.4);
        drawGlow(ctx, sx + 16, sy + 18, 28, "255,72,24", 0.24 + 0.10 * p);
        ctx.fillStyle = `rgba(255,112,32,${(0.32 + 0.16 * p).toFixed(2)})`;
        ctx.fillRect(sx + 4, sy + 27, 24, 3);
        const oy = Math.sin((t || 0) * 4.2) * 1.4;
        ctx.save();
        ctx.strokeStyle = `rgba(254,240,138,${(0.78 + 0.22 * p).toFixed(2)})`;
        ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(sx + 10, sy + 21 + oy);
        ctx.lineTo(sx + 16, sy + 15 + oy);
        ctx.lineTo(sx + 22, sy + 21 + oy);
        ctx.stroke(); ctx.restore();
      }
      return true;
    }
    return false;
  }

  /* 5. AUTEL DU BOSS Z7 (DOUBLE CERCLE RUNIQUE & 4 GLYPHES) */
  function drawZ7Altar(ctx, sx, sy, r, c, t, session) {
    const alt = (session && session.landmarks && session.landmarks.altarSpot) || { x: 15, y: 13 };
    if (c !== alt.x || r !== alt.y) return false;
    const p = osc(t, 3.2, 1);
    const cx = sx + 16, cy = sy + 16;
    drawGlow(ctx, cx, cy, 82, "255,96,24", 0.34 + 0.14 * p);
    ctx.save();
    ctx.strokeStyle = `rgba(251, 146, 60, ${(0.60 + 0.30 * p).toFixed(2)})`;
    ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(254, 240, 138, ${(0.45 + 0.30 * p).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.stroke();
    // 4 glyphes cardinaux pulsants
    const ang = (t || 0) * 0.4;
    for (let i = 0; i < 4; i++) {
      const a = ang + i * Math.PI * 0.5;
      const gx = cx + Math.cos(a) * 24.5;
      const gy = cy + Math.sin(a) * 24.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.55 + 0.40 * p).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return true;
  }

  /* 6. EFFETS ATMOSPHÉRIQUES DES BÂTIMENTS (FUMÉE FORGE, FOURNEAUX, HALO CRATÈRE) */
  function drawBuildingsAtmosphere(rc, theme) {
    const ctx = rc && rc.ctx;
    const session = rc && rc.session;
    if (!ctx || !session) return;
    const camX = rc.camX || 0, camY = rc.camY || 0;
    const W = rc.viewW || 448, H = rc.viewH || 352;
    const t = rc.t || 0;
    const lm = session.landmarks || {};

    if (theme === "volcan_forgerons" && lm.forgeBuilding) {
      const fb = lm.forgeBuilding;
      // Lueur chaleureuse de la double porte + marches
      const dx = (fb.doorX0 + (fb.doorX1 - fb.doorX0 + 1) * 0.5) * T - camX;
      const dy = fb.doorY * T - camY + 8;
      if (dx > -120 && dy > -120 && dx < W + 120 && dy < H + 120) {
        drawGlow(ctx, dx, dy, 60, "251,146,60", 0.30 + 0.08 * osc(t, 5.2, 1));
        // Halo doux sur l'oculus central du pignon
        drawGlow(ctx, (fb.x0 + 3.5) * T - camX, (fb.y0 + 1.75) * T - camY, 34, "255,156,42", 0.24 + 0.08 * osc(t, 4.6, 0.2));
        // Halos chauds des 2 creusets de lave latéraux
        drawGlow(ctx, (fb.x0 + 1.1) * T - camX, (fb.y0 + 6.35) * T - camY, 32, "242,92,25", 0.26 + 0.08 * osc(t, 4.2, 0.6));
        drawGlow(ctx, (fb.x0 + 5.9) * T - camX, (fb.y0 + 6.35) * T - camY, 32, "242,92,25", 0.26 + 0.08 * osc(t, 4.2, 2.3));
      }
      // Panache de fumée principal + braises sortant de la cheminée-volcan gauche
      const chx = (fb.x0 + 1) * T + 10 - camX;
      const chy = fb.y0 * T + 2 - camY;
      if (chx > -60 && chy > -90 && chx < W + 60 && chy < H + 60) {
        for (let i = 0; i < 5; i++) {
          const cyc = (t * 0.38 + i * 0.20) % 1;
          const px = chx + Math.sin(cyc * 4.8 + i) * 7 + cyc * 12;
          const py = chy - 4 - cyc * 46;
          const rad = 6 + cyc * 13;
          ctx.fillStyle = `rgba(218, 206, 202, ${((1 - cyc) * 0.34).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
        }
        // 3 petites braises orange/or qui jaillissent doucement de la bouche
        for (let i = 0; i < 3; i++) {
          const cyc = (t * 0.62 + i * 0.33) % 1;
          const ex = chx + Math.sin(cyc * 6.5 + i * 2.1) * 7 + (i - 1) * 3;
          const ey = chy - 3 - cyc * 24;
          const ea = (1 - cyc) * 0.92;
          ctx.fillStyle = i === 1
            ? `rgba(255, 240, 138, ${ea.toFixed(2)})`
            : `rgba(251, 146, 60, ${ea.toFixed(2)})`;
          ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
        }
      }
      // Second filet de fumée plus fin sur la cheminée droite
      const ch2x = (fb.x0 + 5) * T + 14 - camX;
      const ch2y = fb.y0 * T + 10 - camY;
      if (ch2x > -50 && ch2y > -80 && ch2x < W + 50 && ch2y < H + 50) {
        for (let i = 0; i < 3; i++) {
          const cyc = (t * 0.34 + i * 0.33 + 0.15) % 1;
          const px = ch2x + Math.sin(cyc * 5.2 + i) * 4 + cyc * 8;
          const py = ch2y - 3 - cyc * 32;
          const rad = 3.5 + cyc * 7;
          ctx.fillStyle = `rgba(210, 200, 198, ${((1 - cyc) * 0.25).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    if (theme === "volcan_forge") {
      // Lueurs chaudes des 2 hauts-fourneaux + petit fourneau
      const glowPts = [[7, 4.8, 72], [9, 4.8, 72], [11.5, 9.5, 42]];
      for (let i = 0; i < glowPts.length; i++) {
        const [gx, gy, rad] = glowPts[i];
        drawGlow(ctx, gx * T - camX, gy * T - camY, rad, "251,146,60", 0.28 + 0.10 * osc(t, 6.0, i));
      }
    }

    if (theme === "volcan_crete") {
      const cx = 19.5 * T - camX, cy = 19.5 * T - camY;
      drawGlow(ctx, cx, cy, 340, "255,95,28", 0.14 + 0.05 * osc(t, 2.2, 0));
      drawGlow(ctx, 19.5 * T - camX, 1.4 * T - camY, 72, "255,75,24", 0.20 + 0.08 * osc(t, 3.0, 2));
    }

    if (theme === "volcan_cratere") {
      const cx = 16 * T - camX, cy = 14.5 * T - camY;
      drawGlow(ctx, cx, cy, 290, "255,80,24", 0.16 + 0.06 * osc(t, 2.6, 1));
    }

    if ((theme === "volcan_citadelle" || theme === "volcan_chateau") && WE.VOLCAN_CASTLE && WE.VOLCAN_CASTLE.drawAtmosphere) {
      WE.VOLCAN_CASTLE.drawAtmosphere(rc, theme);
    }
  }

  /* 6b. ENTRÉES DE GROTTES VOLCANIQUES CREUSÉES DANS LA FALAISE (Z0, Z1, Z4) */
  function drawCaveEntriesWall(ctx, sx, sy, r, c, theme, session) {
    const ces = session && session.landmarks && session.landmarks.caveEntries;
    if (!ces || !ces.length) return false;
    for (let i = 0; i < ces.length; i++) {
      const ce = ces[i];
      const st = ce.style || "ochre";
      const cp = st === "ash" ? "cliff_ash" : (st === "basalt" ? "cliff_basalt" : "cliff_ochre");
      const fb = st === "ash" ? "#7d5b5b" : (st === "basalt" ? "#4f3b3c" : "#8e5136");
      const archKey = "v5.cave_arch_" + st;
      if (r === ce.y - 2 && c >= ce.x - 1 && c <= ce.x + 1) {
        if (!spr(ctx, "v5." + cp + "_m" + ((c & 1) ? "1" : "0"), sx, sy, T, T)) {
          ctx.fillStyle = fb; ctx.fillRect(sx, sy, T, T);
        }
        return true;
      }
      if (r === ce.y - 1 && c >= ce.x - 1 && c <= ce.x + 1) {
        if (!spr(ctx, "v5." + cp + "_l" + ((c & 1) ? "1" : "0"), sx, sy, T, T)) {
          ctx.fillStyle = fb; ctx.fillRect(sx, sy, T, T);
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, sy, T, T);
        ctx.clip();
        sprClean(ctx, archKey, sx - (c - (ce.x - 1)) * T, sy, T * 3, T * 2);
        ctx.restore();
        return true;
      }
      if (r === ce.y && (c === ce.x - 2 || c === ce.x + 2)) {
        drawVolcanFloor(ctx, sx, sy, r, c, theme, session);
        if (!spr(ctx, "v5." + cp + "_b" + ((c & 1) ? "1" : "0"), sx, sy, T, T)) {
          ctx.fillStyle = fb; ctx.fillRect(sx, sy, T, T);
        }
        return true;
      }
    }
    return false;
  }

  function drawCaveEntriesPassage(ctx, sx, sy, r, c, t, theme, session) {
    const ces = session && session.landmarks && session.landmarks.caveEntries;
    if (!ces || !ces.length) return false;
    void theme;
    for (let i = 0; i < ces.length; i++) {
      const ce = ces[i];
      if (r === ce.y && c >= ce.x - 1 && c <= ce.x + 1) {
        const archKey = "v5.cave_arch_" + (ce.style || "ochre");
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx, sy, T, T);
        ctx.clip();
        sprClean(ctx, archKey, sx - (c - (ce.x - 1)) * T, sy - T, T * 3, T * 2);
        ctx.restore();
        if (c === ce.x) {
          drawGlow(ctx, sx + 16, sy + 14, 18, "251,146,60", 0.16 + 0.08 * osc(t, 3.2, 0));
          const oy = Math.sin((t || 0) * 4.2) * 1.4;
          ctx.save();
          ctx.strokeStyle = `rgba(254, 240, 138, ${(0.72 + 0.22 * osc(t, 3.8, 0)).toFixed(2)})`;
          ctx.lineWidth = 2.2;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(sx + 10, sy + 22 + oy);
          ctx.lineTo(sx + 16, sy + 16 + oy);
          ctx.lineTo(sx + 22, sy + 22 + oy);
          ctx.stroke();
          ctx.restore();
        }
        return true;
      }
    }
    return false;
  }

  /* 6c. PONTS 100 % PIXEL-ART VOLCANIQUES & ARCHES 2.5D AU-DESSUS DE LA LAVE (v78l) */
  const CBRICK = ["v5.cbrick_a", "v5.cbrick_b"];
  const FSTONE_BR = ["v5.fstone_0", "v5.fstone_1", "v5.fstone_2"];

  function drawBridgeChain(ctx, sx, yBase, w) {
    // Chaîne de fer forgé sombre + maillons bronze tendus en caténaire
    for (let x = 3; x < w - 3; x += 3) {
      const u = (x - w * 0.5) / (w * 0.5);
      const sag = Math.round((1 - u * u) * 3);
      const yy = yBase + sag;
      ctx.fillStyle = "#1a1416";
      ctx.fillRect(sx + x, yy, 3, 3);
      ctx.fillStyle = (x % 6 === 0) ? "#9c7556" : "#6c5244";
      ctx.fillRect(sx + x, yy + 1, 2, 1);
    }
  }

  function drawVolcanBridgeDetail(ctx, sx, sy, r, c, t, nb, theme, session, bx) {
    const prof = getProf(theme);
    const style = prof.bridge;
    const h = tileHash(r, c, 701);
    const { horiz, nBr, sBr, wBr, eBr, nHaz, sHaz, wHaz, eHaz, cLeft, cRight, rTop, rBot } = bx;
    const wide = horiz ? (rBot - rTop + 1 >= 2) : (cRight - cLeft + 1 >= 2);
    const pMagma = 0.24 + 0.08 * osc(t, 3.0, r * 0.5 + c * 0.7);

    // 1. Tablier 100 % sprites pixel-art harmonisés au thème de chaque zone
    if (style === "volcan_stone") {
      if (!spr(ctx, CBRICK[(r + c) & 1], sx, sy, T, T)) {
        ctx.fillStyle = "#6e5344"; ctx.fillRect(sx, sy, T, T);
      }
      ctx.fillStyle = "rgba(96, 52, 28, 0.14)";
      ctx.fillRect(sx, sy, T, T);
    } else if (style === "cave_arch") {
      if (!spr(ctx, CBRICK[(r + c) & 1], sx, sy, T, T)) {
        ctx.fillStyle = "#4b3b34"; ctx.fillRect(sx, sy, T, T);
      }
      ctx.fillStyle = "rgba(28, 14, 14, 0.28)";
      ctx.fillRect(sx, sy, T, T);
    } else if (style === "basalt") {
      if (!spr(ctx, FSTONE_BR[h % 3], sx, sy, T, T)) {
        ctx.fillStyle = "#3c3033"; ctx.fillRect(sx, sy, T, T);
      }
      ctx.fillStyle = "rgba(54, 24, 22, 0.42)";
      ctx.fillRect(sx, sy, T, T);
      if ((h % 7) === 0) {
        const gp = 0.20 + 0.14 * osc(t, 2.7, r + c);
        ctx.fillStyle = `rgba(249, 115, 22, ${gp.toFixed(2)})`;
        ctx.fillRect(sx + 8, sy + 15, 10, 2);
        ctx.fillRect(sx + 16, sy + 17, 5, 1);
      }
    } else if (style === "suspended") {
      if (!spr(ctx, "v5.cdeck_w0", sx, sy, T, T)) {
        ctx.fillStyle = "#8a7068"; ctx.fillRect(sx, sy, T, T);
      }
      ctx.fillStyle = "rgba(104, 64, 48, 0.30)";
      ctx.fillRect(sx, sy, T, T);
    } else {
      if (!spr(ctx, FSTONE_BR[h % 3], sx, sy, T, T)) {
        ctx.fillStyle = "#4c4044"; ctx.fillRect(sx, sy, T, T);
      }
      ctx.fillStyle = "rgba(42, 20, 24, 0.46)";
      ctx.fillRect(sx, sy, T, T);
      // Liseré de bronze forgé discret en retrait des parapets
      if (horiz) {
        ctx.fillStyle = "rgba(208, 142, 76, 0.42)";
        if (nHaz) ctx.fillRect(sx, sy + 10, T, 2);
        if (sHaz) ctx.fillRect(sx, sy + T - 12, T, 2);
      } else {
        ctx.fillStyle = "rgba(208, 142, 76, 0.42)";
        if (wHaz) ctx.fillRect(sx + 10, sy, 2, T);
        if (eHaz) ctx.fillRect(sx + T - 12, sy, 2, T);
      }
    }

    // 2. Seuils d'ancrage discrets aux berges (jamais côté lave)
    if (!nBr && !nHaz) {
      ctx.fillStyle = "rgba(22, 12, 10, 0.42)"; ctx.fillRect(sx, sy, T, 2);
      ctx.fillStyle = "rgba(225, 190, 155, 0.20)"; ctx.fillRect(sx, sy + 2, T, 1);
    }
    if (!sBr && !sHaz) {
      ctx.fillStyle = "rgba(22, 12, 10, 0.42)"; ctx.fillRect(sx, sy + T - 2, T, 2);
      ctx.fillStyle = "rgba(225, 190, 155, 0.16)"; ctx.fillRect(sx, sy + T - 3, T, 1);
    }
    if (!wBr && !wHaz) {
      ctx.fillStyle = "rgba(22, 12, 10, 0.38)"; ctx.fillRect(sx, sy, 2, T);
      ctx.fillStyle = "rgba(225, 190, 155, 0.18)"; ctx.fillRect(sx + 2, sy, 1, T);
    }
    if (!eBr && !eHaz) {
      ctx.fillStyle = "rgba(22, 12, 10, 0.38)"; ctx.fillRect(sx + T - 2, sy, 2, T);
      ctx.fillStyle = "rgba(225, 190, 155, 0.14)"; ctx.fillRect(sx + T - 3, sy, 1, T);
    }

    // 3. Parapets / garde-corps 100 % pixel-art uniquement sur les bords touchant la lave
    const magmaGlow = `rgba(255, 118, 36, ${pMagma.toFixed(2)})`;
    const drawCurbEdge = (curbKey, tintCol) => {
      if (wHaz) {
        spr(ctx, curbKey + "_v", sx, sy, 8, T);
        if (tintCol) { ctx.fillStyle = tintCol; ctx.fillRect(sx, sy, 8, T); }
        ctx.fillStyle = "rgba(22, 10, 8, 0.28)"; ctx.fillRect(sx + 8, sy, 2, T);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx, sy, 1, T);
      }
      if (eHaz) {
        spr(ctx, curbKey + "_v", sx + T - 8, sy, 8, T);
        if (tintCol) { ctx.fillStyle = tintCol; ctx.fillRect(sx + T - 8, sy, 8, T); }
        ctx.fillStyle = "rgba(22, 10, 8, 0.28)"; ctx.fillRect(sx + T - 10, sy, 2, T);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx + T - 1, sy, 1, T);
      }
      if (nHaz) {
        spr(ctx, curbKey + "_h", sx, sy, T, 9);
        if (tintCol) { ctx.fillStyle = tintCol; ctx.fillRect(sx, sy, T, 9); }
        ctx.fillStyle = "rgba(22, 10, 8, 0.24)"; ctx.fillRect(sx, sy + 9, T, 2);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx, sy, T, 1);
      }
      if (sHaz) {
        spr(ctx, curbKey + "_h", sx, sy + T - 9, T, 9);
        if (tintCol) { ctx.fillStyle = tintCol; ctx.fillRect(sx, sy + T - 9, T, 9); }
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx, sy + T - 1, T, 1);
      }
    };

    const drawCornerPlinth = (sz) => {
      if (!wide) return;
      const put = (x, y) => sprClean(ctx, "v5.dplinth", x, y, sz, sz);
      if (!nBr && !nHaz && wHaz) put(sx - 1, sy - 1);
      if (!nBr && !nHaz && eHaz) put(sx + T - sz + 1, sy - 1);
      if (!sBr && !sHaz && wHaz) put(sx - 1, sy + T - sz + 1);
      if (!sBr && !sHaz && eHaz) put(sx + T - sz + 1, sy + T - sz + 1);
      if (!wBr && !wHaz && nHaz) put(sx - 1, sy - 1);
      if (!wBr && !wHaz && sHaz) put(sx - 1, sy + T - sz + 1);
      if (!eBr && !eHaz && nHaz) put(sx + T - sz + 1, sy - 1);
      if (!eBr && !eHaz && sHaz) put(sx + T - sz + 1, sy + T - sz + 1);
    };

    if (style === "volcan_stone") {
      drawCurbEdge("v5.wcurb", null);
      drawCornerPlinth(12);
    } else if (style === "cave_arch") {
      drawCurbEdge("v5.dcurb", "rgba(24, 14, 14, 0.14)");
    } else if (style === "basalt") {
      if (wHaz) {
        ctx.fillStyle = "rgba(18, 10, 10, 0.30)"; ctx.fillRect(sx + 7, sy, 3, T);
        sprClean(ctx, "v5.sfence_vt", sx - 1, sy, 10, T);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx, sy, 1, T);
      }
      if (eHaz) {
        ctx.fillStyle = "rgba(18, 10, 10, 0.30)"; ctx.fillRect(sx + T - 10, sy, 3, T);
        sprClean(ctx, "v5.sfence_vt", sx + T - 9, sy, 10, T);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx + T - 1, sy, 1, T);
      }
      if (nHaz) {
        sprClean(ctx, "v5.sfence_h", sx, sy - 2, T, 12);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx, sy, T, 1);
      }
      if (sHaz) {
        sprClean(ctx, "v5.sfence_h", sx, sy + T - 10, T, 12);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx, sy + T - 1, T, 1);
      }
      if (wide) {
        const putP = (x, y) => sprClean(ctx, "v5.sfence_pt", x, y, 10, 14);
        if (!nBr && !nHaz && wHaz) putP(sx - 1, sy - 3);
        if (!nBr && !nHaz && eHaz) putP(sx + T - 9, sy - 3);
        if (!sBr && !sHaz && wHaz) putP(sx - 1, sy + T - 11);
        if (!sBr && !sHaz && eHaz) putP(sx + T - 9, sy + T - 11);
        if (!wBr && !wHaz && nHaz) putP(sx - 1, sy - 3);
        if (!wBr && !wHaz && sHaz) putP(sx - 1, sy + T - 11);
        if (!eBr && !eHaz && nHaz) putP(sx + T - 9, sy - 3);
        if (!eBr && !eHaz && sHaz) putP(sx + T - 9, sy + T - 11);
      }
    } else if (style === "suspended") {
      if (nHaz) {
        spr(ctx, "v5.dcurb_h", sx, sy, T, 7);
        drawBridgeChain(ctx, sx, sy + 1, T);
        if (!wBr) sprClean(ctx, "v5.afence_p", sx - 1, sy - 3, 8, 12);
        if (!eBr || (c % 2 === 1)) sprClean(ctx, "v5.afence_p", sx + T - 7, sy - 3, 8, 12);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx, sy, T, 1);
      }
      if (sHaz) {
        spr(ctx, "v5.dcurb_h", sx, sy + T - 7, T, 7);
        drawBridgeChain(ctx, sx, sy + T - 8, T);
        if (!wBr) sprClean(ctx, "v5.afence_p", sx - 1, sy + T - 10, 8, 12);
        if (!eBr || (c % 2 === 1)) sprClean(ctx, "v5.afence_p", sx + T - 7, sy + T - 10, 8, 12);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx, sy + T - 1, T, 1);
      }
      if (wHaz) {
        ctx.fillStyle = "rgba(22, 12, 12, 0.28)"; ctx.fillRect(sx + 7, sy, 2, T);
        sprClean(ctx, "v5.afence_v", sx - 1, sy, 10, T);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx, sy, 1, T);
      }
      if (eHaz) {
        ctx.fillStyle = "rgba(22, 12, 12, 0.28)"; ctx.fillRect(sx + T - 9, sy, 2, T);
        sprClean(ctx, "v5.afence_v", sx + T - 9, sy, 10, T);
        ctx.fillStyle = magmaGlow; ctx.fillRect(sx + T - 1, sy, 1, T);
      }
    } else {
      // Citadel (Z5–Z8) : pierre sombre obsidienne + créneaux réguliers sur les grands viaducs
      drawCurbEdge("v5.dcurb", "rgba(22, 16, 26, 0.25)");
      drawCornerPlinth(11);
      if (wide && horiz && ((c - cLeft) > 0 && (cRight - c) > 0 && (c % 3 === 0))) {
        if (nHaz) sprClean(ctx, "v5.dplinth", sx + 10, sy - 1, 11, 10);
        if (sHaz) sprClean(ctx, "v5.dplinth", sx + 10, sy + T - 10, 11, 10);
      }
      if (wide && !horiz && ((r - rTop) > 0 && (rBot - r) > 0 && (r % 3 === 0))) {
        if (wHaz) sprClean(ctx, "v5.dplinth", sx - 1, sy + 10, 10, 11);
        if (eHaz) sprClean(ctx, "v5.dplinth", sx + T - 10, sy + 10, 10, 11);
      }
    }
    void nb;
  }

  function drawBridgeOverLava(ctx, sx, sy, r, c, t, theme, session) {
    if (!session) return;
    const nBr = getCell(session, r - 1, c) === T_BRIDGE;
    const sBr = getCell(session, r + 1, c) === T_BRIDGE;
    const wBr = getCell(session, r, c - 1) === T_BRIDGE;
    const eBr = getCell(session, r, c + 1) === T_BRIDGE;
    if (!nBr && !sBr && !wBr && !eBr) return;

    const prof = getProf(theme);
    const style = prof.bridge;
    const wa = (0.28 + 0.12 * osc(t, 3.4, r * 0.6 + c * 0.9)).toFixed(2);

    // Arches 2.5D plongeant dans la lave au Sud d'un pont
    if (nBr) {
      let cL = c, cR = c;
      while (cL > 0 && getCell(session, r - 1, cL - 1) === T_BRIDGE && (c - cL) < 16) cL--;
      while (getCell(session, r - 1, cR + 1) === T_BRIDGE && (cR - c) < 16) cR++;
      const w = cR - cL + 1, idx = c - cL;
      let role = "c";
      if (w === 1) role = "p";
      else if (w === 2) role = idx === 0 ? "l" : "r";
      else if (w === 4) role = idx === 0 ? "l" : (idx === 3 ? "r" : "c");
      else if (w === 6) role = (idx % 3 === 0) ? "l" : ((idx % 3 === 2) ? "r" : "c");
      else if (idx === 0) role = "l";
      else if (idx === w - 1) role = "r";
      else role = (idx & 1) === 1 ? "c" : "p";

      // Ombre portée sur le magma sous le tablier
      ctx.fillStyle = "rgba(18, 6, 4, 0.44)"; ctx.fillRect(sx, sy, T, 14);
      ctx.fillStyle = "rgba(18, 6, 4, 0.22)"; ctx.fillRect(sx, sy + 14, T, 8);

      const isCastle = (style === "suspended" || style === "citadel");
      const pf = style === "volcan_stone" ? "v5.warch"
        : (isCastle ? "v5.cwbr" : "v5.darch");
      const topK = isCastle
        ? (role === "l" ? pf + "_m0" : (role === "r" ? pf + "_m2" : pf + "_m1"))
        : (role === "l" ? pf + "_l0" : (role === "r" ? pf + "_r0" : pf + "_c0"));
      spr(ctx, topK, sx, sy, T, 12);

      // Piliers immergés (l = gauche, r = droite, p = pilier central, c = voûte ouverte)
      const pierL = isCastle ? pf + "_b0" : pf + "_l1";
      const pierR = isCastle ? pf + "_b2" : pf + "_r1";
      if (role === "l") {
        sprClean(ctx, pierL, sx, sy + 12, 22, 12);
        ctx.fillStyle = `rgba(255, 130, 38, ${wa})`; ctx.fillRect(sx, sy + 22, 18, 2);
      } else if (role === "r") {
        sprClean(ctx, pierR, sx + 10, sy + 12, 22, 12);
        ctx.fillStyle = `rgba(255, 130, 38, ${wa})`; ctx.fillRect(sx + 14, sy + 22, 18, 2);
      } else if (role === "p") {
        sprClean(ctx, pierR, sx, sy + 12, 16, 12);
        sprClean(ctx, pierL, sx + 16, sy + 12, 16, 12);
        ctx.fillStyle = `rgba(255, 130, 38, ${wa})`; ctx.fillRect(sx + 6, sy + 22, 20, 2);
      }
      if (style === "citadel") {
        ctx.fillStyle = theme === "volcan_citadelle" ? "rgba(38, 20, 22, 0.10)" : "rgba(38, 20, 22, 0.34)";
        ctx.fillRect(sx, sy, T, role === "c" ? 12 : 24);
      }
    }

    // Contreforts rocheux & ombres latérales sur les côtés Ouest/Est des ponts verticaux
    if (wBr) {
      ctx.fillStyle = "#2b1d1c"; ctx.fillRect(sx, sy, 3, T);
      ctx.fillStyle = "rgba(18, 6, 4, 0.36)"; ctx.fillRect(sx + 3, sy, 4, T);
      ctx.fillStyle = `rgba(255, 130, 38, ${wa})`; ctx.fillRect(sx + 2, sy, 1, T);
    }
    if (eBr) {
      ctx.fillStyle = "#2b1d1c"; ctx.fillRect(sx + T - 3, sy, 3, T);
      ctx.fillStyle = "rgba(18, 6, 4, 0.36)"; ctx.fillRect(sx + T - 7, sy, 4, T);
      ctx.fillStyle = `rgba(255, 130, 38, ${wa})`; ctx.fillRect(sx + T - 3, sy, 1, T);
    }
    if (sBr && !nBr) {
      ctx.fillStyle = "rgba(22, 8, 6, 0.34)";
      ctx.fillRect(sx, sy + T - 3, T, 3);
    }
  }

  /* 7. API PUBLIQUE BRANCHÉE SUR BIOME_RENDERERS.volcan */
  WE.VOLCAN_BUILDINGS = {
    VERSION: "V8.0-v78o",
    drawBridge: drawVolcanBridgeDetail,
    drawBridgeOverLava: drawBridgeOverLava,
    drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, theme) {
      const session = rc && rc.session;
      const vc = WE.VOLCAN_CASTLE;
      if ((theme === "volcan_citadelle" || theme === "volcan_chateau") && vc && vc.drawGroundTile && vc.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, theme)) return true;
      if (theme === "volcan_forge") return drawZ8GroundTile(ctx, sx, sy, r, c, tile, rc, session);
      if (theme === "volcan_forgerons" && session && session.landmarks && session.landmarks.forgeBuilding) {
        const fb = session.landmarks.forgeBuilding;
        if (r === fb.parvisY0 && c >= fb.x0 && c <= fb.x1) {
          drawForgeParvisTile(ctx, sx, sy, r, c, fb);
          // Tranche basse (marches basalte & limons obsidienne) par-dessus le parvis pavé
          drawForgeSlice(ctx, sx, sy, c - fb.x0, 7, (rc && rc.t) || 0);
          return true;
        }
        if (c >= fb.parvisX0 && c <= fb.parvisX1 && r >= fb.parvisY0 && r <= fb.parvisY1) {
          return drawForgeParvisTile(ctx, sx, sy, r, c, fb);
        }
      }
      return false;
    },
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc, theme) {
      const session = rc && rc.session;
      if (!session) return false;
      const t = (rc && rc.t) || 0;
      const lm = session.landmarks;
      // Arches de mine et portails posés sur tuiles sol/passage
      drawMineEntriesAt(ctx, sx, sy, r, c, session);
      drawCitadelGateAt(ctx, sx, sy, r, c, session);
      if ((theme === "volcan_citadelle" || theme === "volcan_chateau") && WE.VOLCAN_CASTLE && WE.VOLCAN_CASTLE.drawGroundDecal) {
        WE.VOLCAN_CASTLE.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, theme);
      }
      // Dessin des PNJ vivants (secours uniquement si non géré en passe Y-sorted solide)
      if (lm && lm.npcSpots && !(VH.isSolidDecor && VH.isSolidDecor(session, r, c))) {
        for (let i = 0; i < lm.npcSpots.length; i++) {
          const np = lm.npcSpots[i];
          if (np.x === c && np.y === r) {
            if (!(WE.VOLCAN_CASTLE && WE.VOLCAN_CASTLE.drawNpcAt && WE.VOLCAN_CASTLE.drawNpcAt(ctx, sx, sy, r, c, t, session))) {
              drawVolcanNpc(ctx, sx, sy, np, t);
            }
          }
        }
      }
      void tile; void theme;
      return false;
    },
    drawNpcAt(ctx, sx, sy, r, c, t, session) {
      if (WE.VOLCAN_CASTLE && WE.VOLCAN_CASTLE.drawNpcAt && WE.VOLCAN_CASTLE.drawNpcAt(ctx, sx, sy, r, c, t, session)) return true;
      const lm = session && session.landmarks;
      if (!lm || !lm.npcSpots) return false;
      for (let i = 0; i < lm.npcSpots.length; i++) {
        const np = lm.npcSpots[i];
        if (np.x === c && np.y === r) { drawVolcanNpc(ctx, sx, sy, np, t); return true; }
      }
      return false;
    },
    drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session) {
      if (drawCaveEntriesWall(ctx, sx, sy, r, c, theme, session)) return true;
      if (drawMineEntriesWall(ctx, sx, sy, r, c, theme, session)) return true;
      if (drawBossLairGateWall(ctx, sx, sy, r, c, t, session)) return true;
      if ((theme === "volcan_citadelle" || theme === "volcan_chateau") && WE.VOLCAN_CASTLE && WE.VOLCAN_CASTLE.drawWallTile && WE.VOLCAN_CASTLE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, theme, session)) return true;
      if (theme === "volcan_forge") return drawZ8Wall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, session);
      if (theme === "volcan_forgerons") return drawForgeExtWall(ctx, sx, sy, r, c, t, theme, session);
      return false;
    },
    drawWallDecor(ctx, sx, sy, r, c, t, theme, session) {
      drawMineEntriesAt(ctx, sx, sy, r, c, session);
      drawCitadelGateAt(ctx, sx, sy, r, c, session);
      void t; void theme;
    },
    drawWallCanopy() { return false; },
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, theme) {
      const session = rc && rc.session;
      const t = (rc && rc.t) || 0;
      if ((theme === "volcan_citadelle" || theme === "volcan_chateau") && WE.VOLCAN_CASTLE && WE.VOLCAN_CASTLE.drawReliefTile && WE.VOLCAN_CASTLE.drawReliefTile(ctx, sx, sy, r, c, tile, rc, theme)) return true;
      if (theme === "volcan_forgerons" && session && session.landmarks && session.landmarks.forgeBuilding) {
        const fb = session.landmarks.forgeBuilding;
        if (r === fb.doorY && c >= fb.doorX0 && c <= fb.doorX1) {
          const p = osc(t, 3.8, c * 0.6);
          ctx.fillStyle = `rgba(255, 168, 56, ${(0.12 + 0.10 * p).toFixed(2)})`;
          ctx.fillRect(sx + 2, sy + 18, T - 4, T - 18);
          if (c === Math.round((fb.doorX0 + fb.doorX1) * 0.5)) {
            drawGlow(ctx, sx + 16, sy + 20, 18, "251,146,60", 0.16 + 0.08 * p);
            const oy = Math.sin(t * 4.2) * 1.4;
            ctx.save();
            ctx.strokeStyle = `rgba(254, 240, 138, ${(0.76 + 0.22 * p).toFixed(2)})`;
            ctx.lineWidth = 2.2;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.beginPath();
            ctx.moveTo(sx + 10, sy + 25 + oy);
            ctx.lineTo(sx + 16, sy + 19 + oy);
            ctx.lineTo(sx + 22, sy + 25 + oy);
            ctx.stroke();
            ctx.restore();
          }
          return true;
        }
      }
      if (tile === T_PASSAGE && drawCaveEntriesPassage(ctx, sx, sy, r, c, t, theme, session)) return true;
      if (tile === T_PASSAGE && drawMineEntriesPassage(ctx, sx, sy, r, c, t, session)) return true;
      if (tile === T_PASSAGE && drawBossLairGatePassage(ctx, sx, sy, r, c, t, session)) return true;
      if (theme === "volcan_cratere" && tile === T_ALTAR) return drawZ7Altar(ctx, sx, sy, r, c, t, session);
      return false;
    },
    drawAtmosphere: drawBuildingsAtmosphere
  };
})();
