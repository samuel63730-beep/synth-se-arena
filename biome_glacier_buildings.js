/* BIOME 6 — L'ARCHIPEL GLACÉ : BÂTIMENTS, GROTTES, INTÉRIEUR & SANCTUAIRE BOSS (v76g — C2)
   Z1 Grand Chalet, arches de caverne (Z1/Z3/Z4/Z6), Grand Portail (Z7/Z9),
   Z8 Refuge Boréal intérieur (cheminée animée, meubles, 2 PNJ), Z9 Sanctuaire Boss snow_hare. */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const GH = WE._glacierRenderHelpers;
  if (!GH) return;

  const T = (window.MapEngine && window.MapEngine.CONSTANTS && window.MapEngine.CONSTANTS.TILE_PX) || 32, T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2, T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc } = GH;
  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };

  // Points d'extension internes C2 (v76g : intérieur Z8 + sanctuaire Boss Z9)
  const EXT = { drawGroundTile: null, drawGroundDecal: null, drawSolidProp: null, drawWallTile: null, drawWallCanopy: null, drawReliefTile: null, drawPoiEntity: null, drawAtmosphere: null };

  /* 1. UTILITAIRES : CHEVRON, BANNIÈRE, PNJ (Z1 & Z8) */
  function drawChevron(ctx, sx, sy, dir, t, rgb, phase) {
    const p = osc(t, 3.8, phase || 0), mv = Math.sin((t || 0) * 4.2 + (phase || 0)) * 1.5;
    ctx.save(); ctx.strokeStyle = `rgba(${rgb || "254,240,138"},${(0.70 + 0.28 * p).toFixed(2)})`;
    ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    if (dir === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
    else if (dir === "S") { ctx.moveTo(sx + 10, sy + 12 - mv); ctx.lineTo(sx + 16, sy + 19 - mv); ctx.lineTo(sx + 22, sy + 12 - mv); }
    else if (dir === "W") { ctx.moveTo(sx + 20 + mv, sy + 10); ctx.lineTo(sx + 13 + mv, sy + 16); ctx.lineTo(sx + 20 + mv, sy + 22); }
    else { ctx.moveTo(sx + 12 - mv, sy + 10); ctx.lineTo(sx + 19 - mv, sy + 16); ctx.lineTo(sx + 12 - mv, sy + 22); }
    ctx.stroke(); ctx.restore();
  }

  function drawBannerCloth(ctx, x, y, w, h, t, phase, primary, accent) {
    const w1 = Math.sin((t || 0) * 2.8 + (phase || 0)) * 1.8, w2 = Math.sin((t || 0) * 2.8 + (phase || 0) + 1.1) * 2.6;
    fr(ctx, "#2c3d52", x - 1, y - 1, w + 2, 3); fr(ctx, "#dbeafe", x - 2, y, 2, 2); fr(ctx, "#dbeafe", x + w, y, 2, 2);
    ctx.save(); ctx.fillStyle = primary || "#1e4b85"; ctx.beginPath();
    ctx.moveTo(x, y + 1); ctx.lineTo(x + w, y + 1); ctx.lineTo(x + w + w1, y + h * 0.65); ctx.lineTo(x + w + w2, y + h);
    ctx.lineTo(x + w * 0.5 + w2 * 0.8, y + h - 5); ctx.lineTo(x + w2, y + h); ctx.lineTo(x + w1, y + h * 0.65); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = accent || "#bae6fd"; ctx.lineWidth = 1; ctx.stroke();
    const cx = x + w * 0.5 + w1 * 0.5, cy = y + h * 0.42;
    ctx.fillStyle = accent || "#e0f2fe"; ctx.beginPath();
    ctx.moveTo(cx, cy - 3); ctx.lineTo(cx + 2.5, cy); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx - 2.5, cy); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* 2. Z1 — GRAND CHALET / REFUGE BORÉAL (112×128 natif ×2 = 224×256 sur 7×8 tuiles, v81n) */
  let _chaletStaticCanvas = null;
  const CP = {
    out: "#1a2232", out2: "#283548",
    sl0: "#192d45", sl1: "#244161", sl2: "#325a82", sl3: "#4678a6", slHi: "#6ba0cc",
    sn0: "#8bb8d9", sn1: "#b9dcf2", sn2: "#ddf0fc", sn3: "#f4faff", snHi: "#ffffff",
    ic0: "#3e9bd1", ic1: "#7ee0fb", ic2: "#d8f7ff",
    wd0: "#2e1a12", wd1: "#4a2a1b", wd2: "#6b3e26", wd3: "#8f5634", wd4: "#b5744a", wdHi: "#d4986a",
    pl0: "#b8a898", pl1: "#d4c6b5", pl2: "#e8dfd2", pl3: "#f5efe6",
    st0: "#2d3b4c", st1: "#43556b", st2: "#5d748f", st3: "#7f98b3", stHi: "#adc4d9",
    rd0: "#541320", rd1: "#7d1e30", rd2: "#a82a40", rd3: "#d64559",
    pn0: "#123026", pn1: "#1c4d3b", pn2: "#2c6e55", pn3: "#479173",
    gd0: "#784910", gd1: "#b57618", gd2: "#e3a72b", gd3: "#fcd34d", gdHi: "#fef9c3",
    gl0: "#d97706", gl1: "#f59e0b", gl2: "#fbbf24", gl3: "#fde68a", gl4: "#fffbeb"
  };

  function buildChaletStaticCanvas() {
    if (typeof document === "undefined") return null;
    const cvs = document.createElement("canvas"); cvs.width = 112; cvs.height = 128;
    const g = cvs.getContext("2d"); if (!g) return null;
    g.imageSmoothingEnabled = false; g.clearRect(0, 0, 112, 128);

    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };
    const stoneWall = (x0, y0, x1, y1, rowH) => {
      const rh0 = rowH || 5;
      px(x0, y0, x1 - x0 + 1, y1 - y0 + 1, CP.st1);
      let row = 0;
      for (let y = y0; y <= y1; y += rh0) {
        const rh = Math.min(rh0, y1 - y + 1), shift = (row & 1) * 4;
        px(x0, y, x1 - x0 + 1, 1, CP.st0);
        for (let x = x0 - shift; x <= x1; x += 8) {
          const ax = Math.max(x0, x), bx = Math.min(x1, x + 7);
          if (bx < ax) continue;
          const h = ((row * 29 + Math.floor((x + 16) / 8) * 13) & 7);
          const body = h < 2 ? CP.st1 : h > 5 ? CP.st3 : CP.st2;
          px(ax, y + 1, bx - ax + 1, Math.max(1, rh - 1), body);
          if (rh >= 3) px(ax, y + 1, Math.max(1, bx - ax), 1, h > 4 ? CP.stHi : CP.st3);
          if (x >= x0 && x <= x1) px(x, y, 1, rh, CP.st0);
        }
        row++;
      }
    };
    const drawPlaster = (x0, y0, x1, y1) => {
      px(x0, y0, x1 - x0 + 1, y1 - y0 + 1, CP.pl2);
      px(x0, y0, x1 - x0 + 1, 2, CP.pl0);
      for (let y = y0 + 2; y <= y1; y += 3) {
        for (let x = x0; x <= x1; x += 4) {
          const h = ((x * 17 + y * 31) & 7);
          if (h === 0) px(x, y, 1, 1, CP.pl1);
          else if (h === 5) px(x, y, 2, 1, CP.pl3);
        }
      }
    };
    const drawIcicles = (x0, x1, y, seed) => {
      for (let x = x0; x <= x1; x += 4) {
        const h = ((x * 19 + seed * 11) % 5);
        if (h === 0) continue;
        const len = 2 + (h % 4);
        px(x, y, 2, Math.max(1, len - 1), CP.ic0);
        px(x, y, 1, len, CP.ic1);
        if (len >= 3) px(x, y, 1, 2, CP.ic2);
        if (len >= 4) px(x, y + len, 1, 1, CP.ic2);
      }
    };
    const drawPineGarland = (x0, x1, y, sag) => {
      const mid = (x0 + x1) * 0.5, span = Math.max(1, (x1 - x0) * 0.5);
      for (let x = x0; x <= x1; x++) {
        const d = (x - mid) / span;
        const gy = Math.round(y + (1 - d * d) * (sag || 2));
        px(x, gy, 1, 3, CP.pn0);
        px(x, gy, 1, 2, (x & 1) ? CP.pn1 : CP.pn2);
        if ((x % 3) === 0) px(x, gy, 1, 1, CP.sn2);
        else if ((x % 4) === 1) px(x, gy + 1, 1, 1, CP.pn3);
        if ((x - x0) % 7 === 3) { px(x, gy + 1, 1, 1, CP.rd2); px(x, gy + 1, 1, 1, CP.rd3); }
      }
    };
    const drawSnowCap = (x0, x1, yTop, depth, seed) => {
      for (let x = x0; x <= x1; x++) {
        const edge = Math.min(x - x0, x1 - x);
        const wave = ((Math.sin(x * 0.52 + (seed || 0)) + 1) * 0.5) * 1.8;
        const h = Math.max(1, Math.round((edge < 2 ? depth * 0.65 : depth) + wave));
        px(x, yTop, 1, h, CP.sn1);
        px(x, yTop, 1, Math.max(1, h - 2), CP.sn2);
        px(x, yTop, 1, Math.max(1, Math.floor(h * 0.48)), CP.sn3);
        if ((x + (seed || 0)) % 5 === 0) px(x, yTop, 1, 1, CP.snHi);
        px(x, yTop + h - 1, 1, 1, CP.sn0);
      }
    };
    const drawShingleBand = (x0, x1, y0, y1, rowStep) => {
      const step = rowStep || 4;
      px(x0, y0, x1 - x0 + 1, y1 - y0 + 1, CP.sl0);
      let ri = 0;
      for (let y = y0; y <= y1; y += step) {
        const rh = Math.min(step, y1 - y + 1), shift = (ri & 1) * 3;
        for (let x = x0 - shift; x <= x1; x += 6) {
          const ax = Math.max(x0, x), bx = Math.min(x1, x + 5);
          if (bx < ax) continue;
          const alt = ((ri + Math.floor((x + 12) / 6)) & 1) === 0;
          px(ax, y, bx - ax + 1, rh, alt ? CP.sl1 : CP.sl2);
          px(ax, y, Math.max(1, bx - ax), 1, alt ? CP.sl2 : CP.sl3);
          if (((ri * 5 + x) & 7) === 0 && bx > ax) px(ax + 1, y, 1, 1, CP.slHi);
          if (x >= x0) px(x, y, 1, rh, CP.out2);
          if (y + rh <= y1) px(ax, y + rh - 1, bx - ax + 1, 1, CP.sl0);
        }
        ri++;
      }
    };
    const drawWingWindow = (wx, wy) => {
      // Volets rouge-bordeaux nordiques ouverts (G et D)
      for (const sx of [wx - 4, wx + 15]) {
        px(sx - 1, wy, 5, 16, CP.out);
        px(sx, wy + 1, 3, 14, CP.rd1);
        px(sx, wy + 1, 1, 14, CP.rd2);
        px(sx + 2, wy + 1, 1, 14, CP.rd0);
        px(sx, wy + 4, 3, 1, CP.rd0); px(sx, wy + 10, 3, 1, CP.rd0);
        px(sx + (sx < wx ? 2 : 0), wy + 3, 1, 1, CP.gd3);
        px(sx + (sx < wx ? 2 : 0), wy + 11, 1, 1, CP.gd3);
      }
      // Cadre en cèdre + vitres ambrées lumineuses
      px(wx - 1, wy - 1, 17, 18, CP.out);
      px(wx, wy, 15, 16, CP.wd2);
      px(wx, wy, 15, 1, CP.wd4);
      // Carreaux dégradés doré -> crème chaud
      px(wx + 2, wy + 2, 11, 12, CP.gl0);
      px(wx + 2, wy + 3, 11, 10, CP.gl1);
      px(wx + 3, wy + 4, 9, 8, CP.gl2);
      px(wx + 4, wy + 5, 7, 6, CP.gl3);
      px(wx + 5, wy + 6, 4, 3, CP.gl4);
      // Croisillons fins en cèdre sombre
      px(wx + 7, wy + 2, 1, 12, CP.wd1);
      px(wx + 2, wy + 7, 11, 1, CP.wd1);
      // Petit linteau enneigé au-dessus
      px(wx - 2, wy - 2, 19, 2, CP.sn2);
      px(wx - 1, wy - 3, 17, 1, CP.sn3);
      // Jardinière en bois sous la fenêtre avec sapin givré et baies rouges
      px(wx - 2, wy + 15, 19, 4, CP.out);
      px(wx - 1, wy + 16, 17, 2, CP.wd2);
      px(wx - 1, wy + 16, 17, 1, CP.wd3);
      px(wx - 1, wy + 13, 17, 3, CP.pn0);
      for (let i = 0; i < 16; i++) {
        px(wx + i, wy + 13 + (i & 1), 1, 2, (i % 3 === 0) ? CP.pn3 : CP.pn2);
        if (i % 4 === 1) px(wx + i, wy + 14, 1, 1, CP.rd3);
        if (i % 5 === 2) px(wx + i, wy + 13, 1, 1, CP.sn3);
      }
      px(wx - 2, wy + 15, 3, 1, CP.sn2);
      px(wx + 14, wy + 15, 3, 1, CP.sn2);
    };

    // 1. OMBRE PORTÉE DOUCE & CONGÈRES DE BASE
    g.fillStyle = "rgba(22,38,60,0.34)";
    g.beginPath(); g.ellipse(56, 121, 52, 5.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(18,32,52,0.22)";
    g.fillRect(5, 118, 102, 5);

    // 2. GRANDE CHEMINÉE DE PIERRE NORDIQUE (droite, x=80..95, y=4..48)
    px(81, 8, 14, 38, CP.out);
    stoneWall(82, 9, 93, 45, 5);
    px(82, 9, 2, 36, CP.st3); px(92, 9, 2, 36, CP.st0);
    // Cerclage fer & laiton riveté
    px(81, 20, 14, 3, CP.out);
    px(82, 21, 12, 1, CP.gd2);
    px(84, 21, 1, 1, CP.gdHi); px(88, 21, 1, 1, CP.gdHi); px(91, 21, 1, 1, CP.gdHi);
    // Couronne élargie en pierre + gueule sombre + bourrelet de neige
    px(79, 5, 18, 5, CP.out);
    px(80, 6, 16, 3, CP.st2);
    px(80, 6, 16, 1, CP.stHi);
    px(80, 9, 16, 1, CP.st0);
    px(83, 4, 10, 2, "#1a1418");
    px(85, 5, 6, 1, "#4d1d18");
    drawSnowCap(79, 82, 4, 2, 1);
    drawSnowCap(93, 96, 4, 2, 4);

    // 3. TOITURES DES AILES OUEST & EST (x=2..109, y=37..67)
    // Bordures noires + pentes bardeaux ardoise bleu-saphir
    px(2, 37, 108, 30, CP.out);
    drawShingleBand(3, 108, 39, 63, 4);
    // Faîtage boisé & neige épaisse sur les deux ailes
    px(3, 38, 106, 2, CP.wd2);
    px(3, 38, 106, 1, CP.wd4);
    drawSnowCap(3, 35, 36, 4, 2);
    drawSnowCap(76, 108, 36, 4, 5);
    // Congères douces descendant sur les pans de toit
    drawSnowCap(5, 15, 47, 3, 7);
    drawSnowCap(22, 34, 52, 4, 3);
    drawSnowCap(81, 95, 48, 4, 6);
    drawSnowCap(96, 106, 56, 3, 2);
    // Neige de gouttière + avant-toit en cèdre + stalactites
    drawSnowCap(2, 33, 59, 4, 9);
    drawSnowCap(78, 109, 59, 4, 4);
    px(2, 63, 108, 3, CP.wd1);
    px(2, 63, 108, 1, CP.wd3);
    px(2, 66, 108, 1, CP.out);
    drawIcicles(5, 32, 66, 3);
    drawIcicles(80, 106, 66, 7);

    // Lucarne enneigée cosy sur le toit Ouest (x=12..25, y=32..52)
    px(12, 38, 14, 13, CP.out);
    drawPlaster(13, 40, 24, 50);
    px(13, 40, 1, 11, CP.wd2); px(24, 40, 1, 11, CP.wd2);
    px(15, 42, 8, 7, CP.out);
    px(16, 43, 6, 5, CP.gl2); px(17, 44, 4, 3, CP.gl4);
    px(18, 43, 1, 5, CP.wd1); px(16, 45, 6, 1, CP.wd1);
    for (let i = 0; i < 8; i++) {
      const lx = 11 + Math.max(0, 7 - i), rw = Math.max(2, (i + 1) * 2);
      px(lx, 32 + i, rw, 1, CP.out);
      if (rw >= 4) px(lx + 1, 32 + i, rw - 2, 1, i < 5 ? CP.sn3 : CP.sl2);
      if (i <= 2) px(lx + 1, 32 + i, Math.max(1, rw - 2), 1, CP.snHi);
    }
    px(11, 39, 16, 2, CP.sn2); px(12, 38, 14, 1, CP.snHi);
    px(14, 49, 10, 2, CP.wd2); px(14, 49, 10, 1, CP.sn2);

    // 4. MURS DES AILES OUEST (6..35) & EST (76..105)
    for (const [wx0, wx1] of [[6, 35], [76, 105]]) {
      px(wx0 - 1, 66, wx1 - wx0 + 3, 54, CP.out);
      drawPlaster(wx0, 67, wx1, 103);
      // Ombre sous avant-toit
      px(wx0, 67, wx1 - wx0 + 1, 3, "rgba(26,34,50,0.22)");
      // Colombages en cèdre chaleureux
      for (const tx of [wx0, wx1 - 2]) { px(tx, 67, 3, 37, CP.wd1); px(tx + 1, 67, 1, 37, CP.wd3); }
      px(wx0, 73, wx1 - wx0 + 1, 2, CP.wd2); px(wx0, 73, wx1 - wx0 + 1, 1, CP.wd3);
      px(wx0, 100, wx1 - wx0 + 1, 2, CP.wd2); px(wx0, 100, wx1 - wx0 + 1, 1, CP.wd3);
      // Contre-fiches diagonales discrètes
      for (let i = 0; i < 6; i++) {
        px(wx0 + 3 + i, 75 + i, 2, 1, CP.wd2);
        px(wx1 - 4 - i, 75 + i, 2, 1, CP.wd2);
      }
      // Corniche pierre givrée & soubassement en pierre de taille
      px(wx0 - 1, 102, wx1 - wx0 + 3, 2, CP.out);
      px(wx0, 102, wx1 - wx0 + 1, 2, CP.st3);
      px(wx0, 102, wx1 - wx0 + 1, 1, CP.sn2);
      stoneWall(wx0, 104, wx1, 118, 5);
      px(wx0, 118, wx1 - wx0 + 1, 1, CP.st0);
    }

    // Grandes fenêtres latérales lumineuses avec volets bordeaux et jardinières
    drawWingWindow(13, 79);
    drawWingWindow(84, 79);

    // Détail gauche : bûcher de rondins empilés sous tablette enneigée
    px(7, 107, 12, 12, CP.out);
    px(8, 108, 10, 10, CP.wd0);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const lx = 8 + c * 3 + (r & 1), ly = 109 + r * 3;
        px(lx, ly, 3, 3, CP.wd2); px(lx + 1, ly + 1, 1, 1, CP.wdHi);
      }
    }
    px(6, 106, 14, 2, CP.wd2); px(6, 106, 14, 1, CP.sn3);
    // Détail gauche : skis nordiques croisés contre le mur près du porche
    for (let i = 0; i < 14; i++) {
      px(25 + Math.floor(i * 0.35), 104 + i, 2, 1, CP.rd2);
      px(31 - Math.floor(i * 0.35), 104 + i, 2, 1, CP.sl3);
    }
    px(27, 110, 3, 2, CP.gd3);

    // Détail droit : petit traîneau nordique en bois & rouge posé sous la fenêtre droite
    px(82, 113, 12, 1, CP.wd1); px(81, 112, 2, 1, CP.wd2); // patin avant recourbé
    px(83, 111, 10, 2, CP.out); px(84, 111, 8, 1, CP.rd2); px(85, 111, 6, 1, CP.rd3);
    px(84, 113, 1, 2, CP.wd1); px(91, 113, 1, 2, CP.wd1);
    px(81, 115, 13, 1, CP.st0); px(82, 114, 12, 1, CP.gd2);
    px(82, 110, 2, 1, CP.sn3); px(90, 110, 2, 1, CP.sn3);
    // Détail droit : petit tonneau cerclé & neige sur le couvercle
    px(96, 110, 9, 9, CP.out);
    px(97, 111, 7, 7, CP.wd2); px(98, 111, 2, 7, CP.wd3);
    px(97, 112, 7, 1, CP.st0); px(97, 116, 7, 1, CP.st0);
    px(97, 110, 7, 2, CP.sn2); px(98, 110, 5, 1, CP.snHi);

    // Congères blotties aux angles du soubassement
    drawSnowCap(3, 11, 116, 3, 2);
    drawSnowCap(100, 109, 116, 3, 6);

    // 5. GRAND PIGNON CENTRAL ÉLANCÉ STYLE STAVE / ALPIN ROYAL (x=26..85, y=1..66)
    // Remplissage intérieur triangulaire en crépi ivoire + colombages en chevron
    for (let y = 13; y <= 64; y++) {
      const span = Math.min(23, Math.floor((y - 13) * 0.72));
      const lx = 56 - span, rx = 55 + span;
      if (y >= 24 && rx > lx) {
        drawPlaster(lx, y, rx, y);
        if (y === 28 || y === 51) px(lx, y, rx - lx + 1, 2, CP.wd2);
      } else if (rx > lx) {
        px(lx, y, rx - lx + 1, 1, CP.wd1);
      }
    }
    // Colombages centraux du pignon (flancs + chevrons symétriques)
    for (const bx of [35, 74]) { px(bx, 34, 3, 30, CP.wd1); px(bx + 1, 34, 1, 30, CP.wd3); }
    for (let i = 0; i < 12; i++) {
      px(38 + i, 37 - Math.floor(i * 0.8), 2, 2, CP.wd2);
      px(72 - i, 37 - Math.floor(i * 0.8), 2, 2, CP.wd2);
    }

    // Grande Fenêtre Polaire en Ogive / Rosace (x=48..63, y=32..50)
    px(48, 35, 16, 16, CP.out); px(50, 33, 12, 3, CP.out); px(52, 32, 8, 2, CP.out);
    px(49, 36, 14, 14, CP.wd2); px(51, 34, 10, 3, CP.wd2); px(53, 33, 6, 2, CP.wd3);
    px(50, 36, 12, 13, CP.gd1); px(52, 34, 8, 3, CP.gd2);
    px(51, 37, 10, 11, CP.gl0); px(52, 36, 8, 11, CP.gl2); px(53, 38, 6, 8, CP.gl3); px(54, 40, 4, 4, CP.gl4);
    // Rosace/étoile en plomb
    px(55, 35, 2, 13, CP.wd1); px(51, 41, 10, 1, CP.wd1);
    px(53, 38, 1, 1, CP.wd1); px(58, 38, 1, 1, CP.wd1); px(53, 44, 1, 1, CP.wd1); px(58, 44, 1, 1, CP.wd1);
    px(55, 33, 2, 1, CP.gdHi);

    // Balconnet en bois sculpté + guirlande de sapin (x=40..71, y=51..64)
    for (const kx of [42, 50, 60, 68]) { px(kx, 61, 3, 4, CP.out); px(kx + 1, 61, 1, 3, CP.wd3); }
    px(39, 59, 34, 3, CP.out); px(40, 59, 32, 2, CP.wd2); px(40, 59, 32, 1, CP.wd4);
    px(39, 51, 34, 3, CP.out); px(40, 52, 32, 1, CP.wd3);
    for (let x = 41; x <= 70; x += 3) { px(x, 54, 2, 5, CP.wd1); px(x, 54, 1, 5, CP.wd3); }
    drawSnowCap(39, 72, 50, 2, 3);
    drawPineGarland(41, 70, 54, 3);
    px(55, 55, 2, 2, CP.gd3); px(55, 55, 1, 1, CP.gdHi);

    // Pentes du grand toit central (bardeaux ardoise bleu-saphir + poutres de rive cèdre + neige)
    for (let i = 0; i <= 36; i++) {
      const y = 9 + i;
      const spread = Math.round(i * 0.84);
      const lx = 56 - spread, rx = 55 + spread;
      // Ardoise saphir en sous-face
      if (i >= 4) {
        const alt = ((i >> 2) & 1) === 0;
        px(lx, y, 7, 1, alt ? CP.sl2 : CP.sl1);
        px(rx - 6, y, 7, 1, alt ? CP.sl1 : CP.sl2);
        if (i % 4 === 0) { px(lx + 2, y, 2, 1, CP.sl3); px(rx - 4, y, 2, 1, CP.sl3); }
      }
      // Poutres de rive sculptées en cèdre + rivets dorés
      px(lx - 2, y, 3, 2, CP.out); px(lx - 1, y, 2, 1, CP.wd3);
      px(rx, y, 3, 2, CP.out); px(rx, y, 2, 1, CP.wd2);
      if (i % 5 === 2 && i > 4) { px(lx, y, 1, 1, CP.gd2); px(rx + 1, y, 1, 1, CP.gd2); }
      // Épaisse neige sculptée couvrant le dos des pentes
      const snW = i < 4 ? 3 : 6 + ((i % 6 === 0) ? 1 : 0);
      px(lx - 3, y - 2, snW, 3, CP.sn2); px(lx - 3, y - 2, snW - 1, 1, CP.snHi); px(lx - 3, y, snW, 1, CP.sn0);
      px(rx - snW + 4, y - 2, snW, 3, CP.sn2); px(rx - snW + 5, y - 2, snW - 1, 1, CP.snHi); px(rx - snW + 4, y, snW, 1, CP.sn0);
    }
    // Croisement faîtage en cèdre + Épi en Cristal de Givre serti de laiton (signature unique!)
    px(52, 8, 8, 5, CP.out); px(53, 9, 6, 3, CP.wd3); px(54, 10, 4, 2, CP.gd2);
    px(55, 0, 2, 1, CP.out); px(54, 1, 4, 2, CP.out); px(53, 3, 6, 4, CP.out);
    px(55, 1, 2, 6, "#0ea5e9");
    px(54, 3, 4, 3, "#38bdf8");
    px(55, 2, 1, 4, "#e0f2fe"); px(55, 1, 1, 2, "#ffffff");
    px(57, 4, 1, 2, "#1e4b85");
    px(52, 7, 8, 2, CP.gd1); px(53, 7, 6, 1, CP.gd3); px(55, 7, 2, 1, CP.gdHi);
    // Pointes de glaçons aux extrémités du grand pignon
    drawIcicles(22, 29, 46, 2);
    drawIcicles(82, 89, 46, 6);

    // 6. PORCHE D'ENTRÉE MONUMENTAL & ACCUEILLANT (x=31..80, y=64..127)
    // Auvent du porche en toit pentu ardoise bleu-saphir
    px(30, 64, 52, 18, CP.out);
    drawShingleBand(31, 80, 65, 75, 3);
    drawSnowCap(30, 81, 63, 4, 8);
    drawSnowCap(31, 80, 71, 3, 5);
    // Poutre frontale sculptée en cèdre + guirlandes de sapin + médaillon Flocon Doré
    px(30, 76, 52, 5, CP.out);
    px(31, 77, 50, 3, CP.wd2);
    px(31, 77, 50, 1, CP.wd4);
    drawPineGarland(33, 51, 77, 2);
    drawPineGarland(60, 78, 77, 2);
    px(53, 75, 6, 6, CP.out); px(54, 76, 4, 4, CP.sl1);
    px(55, 76, 2, 4, CP.gd3); px(54, 77, 4, 2, CP.gd3); px(55, 77, 2, 2, CP.gdHi);
    drawIcicles(31, 49, 81, 1);
    drawIcicles(62, 80, 81, 5);

    // Fond ombré du porche (bois cèdre & pierre chaude pour faire ressortir porte & lanternes)
    px(36, 81, 40, 38, CP.out);
    px(37, 81, 38, 37, CP.wd0);
    for (let x = 39; x <= 72; x += 4) px(x, 82, 1, 36, CP.wd1);
    // Piliers de porche en cèdre massif posés sur dés de pierre givrée
    for (const px0 of [34, 74]) {
      px(px0 - 1, 81, 6, 38, CP.out);
      px(px0, 81, 4, 32, CP.wd2);
      px(px0, 81, 1, 32, CP.wd4);
      px(px0 + 3, 81, 1, 32, CP.wd1);
      px(px0, 86, 4, 2, CP.gd2); px(px0, 99, 4, 2, CP.gd2);
      // Socle pierre
      px(px0 - 1, 113, 6, 6, CP.st2); px(px0 - 1, 113, 6, 1, CP.stHi); px(px0, 118, 4, 1, CP.st0);
    }

    // Lanternes suspendues en laiton doré (gauche x=40..43, droite x=68..71)
    for (const lx of [40, 68]) {
      px(lx + 1, 81, 2, 3, CP.out);
      px(lx - 1, 84, 6, 1, CP.gd2);
      px(lx, 85, 4, 6, CP.out);
      px(lx + 1, 86, 2, 4, CP.gl2);
      px(lx + 1, 87, 2, 2, CP.gl4);
      px(lx, 91, 4, 1, CP.gd1);
    }

    // Grande double porte voûtée en chêne massif dans un arc de pierre de taille
    px(44, 90, 24, 29, CP.out); px(46, 87, 20, 4, CP.out); px(49, 85, 14, 3, CP.out);
    stoneWall(45, 91, 66, 118, 4);
    px(47, 88, 18, 4, CP.st2); px(50, 86, 12, 3, CP.st3); px(54, 85, 4, 2, CP.gd2);
    // Ouverture sombre & imposte vitrée demi-circulaire lumineuse
    px(48, 92, 16, 26, CP.out); px(50, 89, 12, 4, CP.out);
    px(49, 92, 14, 5, CP.gl1); px(51, 90, 10, 4, CP.gl3); px(53, 91, 6, 2, CP.gl4);
    px(55, 90, 2, 7, CP.wd1); px(52, 92, 1, 5, CP.wd1); px(59, 92, 1, 5, CP.wd1);
    // Deux vantaux en chêne nervuré
    px(49, 97, 14, 21, CP.wd2);
    px(55, 97, 2, 21, CP.wd0);
    for (const x of [51, 53, 58, 60]) px(x, 98, 1, 19, CP.wd1);
    px(50, 98, 1, 19, CP.wd4); px(57, 98, 1, 19, CP.wd4);
    // Pentures et poignées en laiton doré
    for (const py of [102, 112]) { px(49, py, 4, 1, CP.gd2); px(59, py, 4, 1, CP.gd2); }
    px(53, 107, 2, 2, CP.gd3); px(57, 107, 2, 2, CP.gd3);
    px(54, 107, 1, 1, CP.gdHi); px(57, 107, 1, 1, CP.gdHi);
    // Petit écusson bleu-glace & or au-dessus du vantail
    px(54, 95, 4, 3, CP.sl2); px(55, 95, 2, 2, CP.ic2);

    // Détails cosy dans le porche : banc à couverture bordeaux (G) & mini-sapin en pot (D)
    px(38, 112, 6, 6, CP.out); px(39, 113, 4, 3, CP.wd3); px(39, 112, 4, 2, CP.rd2); px(39, 116, 1, 2, CP.wd1); px(42, 116, 1, 2, CP.wd1);
    px(68, 113, 5, 5, CP.out); px(69, 114, 3, 3, CP.wd2); px(69, 114, 3, 1, CP.gd2);
    px(69, 107, 3, 6, CP.pn1); px(68, 109, 5, 4, CP.pn2); px(70, 106, 1, 2, CP.pn3); px(69, 108, 2, 1, CP.sn3);

    // 7. LARGES MARCHES D'ACCUEIL EN PIERRE & BOIS DÉNEIGÉES (x=36..75, y=118..127)
    for (let st = 0; st < 3; st++) {
      const mx = 40 - st * 2, mw = 32 + st * 4, my = 118 + st * 3;
      px(mx - 1, my, mw + 2, 3, CP.out);
      px(mx, my, mw, 2, st === 0 ? CP.st3 : st === 1 ? CP.st2 : CP.st3);
      px(mx, my, mw, 1, st === 2 ? CP.stHi : CP.sn2);
      px(mx, my + 2, mw, 1, CP.st0);
      // Tapis central bordeaux déneigé sur les marches
      px(49, my, 14, 2, CP.rd1); px(50, my, 12, 1, CP.rd2);
      px(49, my, 1, 2, CP.gd2); px(62, my, 1, 2, CP.gd2);
      // Touches de neige sur les extrémités latérales des marches
      px(mx, my, 3, 1, CP.sn3); px(mx + mw - 3, my, 3, 1, CP.sn3);
    }

    return (_chaletStaticCanvas = cvs);
  }
  const getChaletCanvas = () => _chaletStaticCanvas || buildChaletStaticCanvas();

  const CHALET_LIGHTS = [
    { x: 39, y: 89, r: 12, rgb: "255,198,86" },
    { x: 112, y: 84, r: 22, rgb: "255,200,90" },
    { x: 40, y: 173, r: 24, rgb: "255,188,72" },
    { x: 183, y: 173, r: 24, rgb: "255,188,72" },
    { x: 83, y: 175, r: 18, rgb: "255,208,108" },
    { x: 139, y: 175, r: 18, rgb: "255,208,108" },
    { x: 112, y: 184, r: 20, rgb: "255,196,88" }
  ];

  function drawChaletWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    const ch = th === "glacier_village" && s && s.landmarks && s.landmarks.chaletBuilding;
    if (!ch || c < ch.x0 || c > ch.x1 || r < ch.y0 - 1 || r > ch.y1) return false;
    const lx = c - ch.x0, ly = r - ch.y0 + 1; // 0..7
    if (r === ch.y0 - 1) {
      if (GH.drawGlacierFloor) GH.drawGlacierFloor(ctx, sx, sy, r, c, th, s);
      else fr(ctx, "#324961", sx, sy, T, T);
      spr(ctx, "g6.scliff_f", sx, sy, T, T);
    } else {
      if (GH.drawGlacierFloor) GH.drawGlacierFloor(ctx, sx, sy, r, c, th, s);
      else { fr(ctx, "#c6def0", sx, sy, T, T); spr(ctx, "g6.snow_0", sx, sy, T, T); }
    }
    const cvs = getChaletCanvas();
    if (cvs) {
      const prev = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cvs, lx * 16, ly * 16, 16, 16, sx, sy, T, T);
      ctx.imageSmoothingEnabled = prev;
    } else fr(ctx, ly <= 3 ? "#244161" : "#6b3e26", sx, sy, T, T);

    // Halos ambrés respirants
    const x0n = lx * 32, y0n = ly * 32;
    for (let i = 0; i < CHALET_LIGHTS.length; i++) {
      const L = CHALET_LIGHTS[i];
      if (L.x >= x0n - 14 && L.x <= x0n + 46 && L.y >= y0n - 14 && L.y <= y0n + 46)
        drawGlow(ctx, sx + (L.x - x0n), sy + (L.y - y0n), L.r, L.rgb, 0.14 + 0.08 * osc(t, 3.8, i * 1.1));
    }
    // Flammes animées dans les 2 lanternes de porche
    if (ly === 5 && (lx === 2 || lx === 4)) {
      const lfx = sx + (lx === 2 ? 18 : 10), lfy = sy + 14;
      const p = osc(t, 7.2, lx * 1.7);
      fr(ctx, p > 0.5 ? "#fef9c3" : "#fde68a", lfx, lfy, 4, 4);
      fr(ctx, "#ffffff", lfx + 1, lfy + 1, 2, 2);
    }
    // Scintillement boréal sur l'épi de cristal au sommet du grand pignon
    if (ly === 0 && lx === 3) {
      const p = osc(t, 2.7, 0.6), gx = sx + 16, gy = sy + 8;
      drawGlow(ctx, gx, gy, 14 + p * 4, "165,243,252", 0.22 + 0.16 * p);
      if (p > 0.45) {
        fr(ctx, "#ffffff", gx - 3, gy, 7, 1);
        fr(ctx, "#ffffff", gx, gy - 3, 1, 7);
      }
    }
    // Petits fanions nordiques bleu-nuit & or ondulant sur les piliers du porche
    if (ly === 6 && lx === 2) drawBannerCloth(ctx, sx + 1, sy - 6, 8, 18, t, 0.4, "#1e4b85", "#fcd34d");
    if (ly === 6 && lx === 4) drawBannerCloth(ctx, sx + 23, sy - 6, 8, 18, t, 1.9, "#1e4b85", "#fcd34d");
    // Éclats discrets sur 3 pointes de glaçons
    const gl = osc(t, 2.3, lx * 1.9 + ly * 2.7);
    if (gl > 0.78 && ((ly === 4 && lx === 1) || (ly === 4 && lx === 5) || (ly === 5 && lx === 3))) {
      fr(ctx, "rgba(255,255,255,0.92)", sx + 12, sy + 14, 2, 2);
    }
    void nW; void sW; void wW; void eW; return true;
  }

  function drawChaletParvisDecal(ctx, sx, sy, r, c, tile, rc, th) {
    if (th !== "glacier_village") return;
    const s = rc && rc.session, ch = s && s.landmarks && s.landmarks.chaletBuilding;
    if (!ch) return;
    const t = (rc && rc.t) || 0;
    // Ombre portée douce & reflets dorés des fenêtres latérales sur r === ch.doorY (12)
    if (r === ch.doorY && c >= ch.x0 && c <= ch.x1 && (c < ch.doorX0 || c > ch.doorX1)) {
      fr(ctx, "rgba(22,38,60,0.22)", sx, sy, T, 6);
      fr(ctx, "rgba(22,38,60,0.10)", sx, sy + 6, T, 4);
      if (c === ch.x0 + 1 || c === ch.x1 - 1) {
        drawGlow(ctx, sx + 16, sy + 8, 22, "255,192,82", 0.14 + 0.05 * osc(t, 3.4, c));
      }
    }
    // Allée de dalles polaires serties dans la neige devant l'entrée (r=13..15, c=11..13)
    if (r >= ch.doorY + 1 && r <= ch.parvisY1 && c >= ch.doorX0 && c <= ch.doorX1) {
      const mid = c === Math.round((ch.doorX0 + ch.doorX1) * 0.5);
      const drawStone = (x, y, rx, ry) => {
        ctx.fillStyle = "rgba(38,56,78,0.22)"; ctx.beginPath(); ctx.ellipse(x, y + 1.5, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#6c849f"; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#95adc6"; ctx.beginPath(); ctx.ellipse(x - 1, y - 1, rx * 0.82, ry * 0.68, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(240,249,255,0.45)"; ctx.beginPath(); ctx.ellipse(x - 2, y - 2, rx * 0.42, ry * 0.30, 0, 0, Math.PI * 2); ctx.fill();
      };
      if (mid) {
        drawStone(sx + 16, sy + 10, 12, 6);
        drawStone(sx + 15, sy + 24, 10, 5.5);
      } else if (r !== ch.parvisY1 || (c === ch.doorX0)) {
        const ox = c === ch.doorX0 ? 22 : 10;
        drawStone(sx + ox, sy + 16 + ((r & 1) ? -2 : 2), 6.5, 4);
      }
    }
    void tile;
  }

  function drawChaletDoorRelief(ctx, sx, sy, r, c, t, s) {
    const ch = s && s.landmarks && s.landmarks.chaletBuilding;
    if (!ch || r !== ch.doorY || c < ch.doorX0 || c > ch.doorX1) return false;
    const p = osc(t, 3.6, c * 0.5), isMid = c === Math.round((ch.doorX0 + ch.doorX1) * 0.5);
    const padL = c === ch.doorX0 ? 2 : 0, padR = c === ch.doorX1 ? 2 : 0;
    // Prolongement propre du dernier palier en pierre + tapis d'accueil bordeaux & or
    fr(ctx, "rgba(28,42,60,0.28)", sx + padL, sy, T - padL - padR, 11);
    fr(ctx, "#5d748f", sx + padL, sy, T - padL - padR, 8);
    fr(ctx, "#95adc6", sx + padL, sy, T - padL - padR, 5);
    fr(ctx, "#2d3b4c", sx + padL, sy + 7, T - padL - padR, 1);
    if (isMid) {
      fr(ctx, "#7d1e30", sx + 1, sy, T - 2, 12);
      fr(ctx, "#a82a40", sx + 3, sy, T - 6, 9);
      fr(ctx, "#e3a72b", sx + 1, sy, 2, 12); fr(ctx, "#e3a72b", sx + T - 3, sy, 2, 12);
      fr(ctx, "#e3a72b", sx + 1, sy + 11, T - 2, 2);
      drawGlow(ctx, sx + 16, sy + 6, 24, "255,192,84", 0.24 + 0.09 * p);
      drawChevron(ctx, sx, sy + 4, "N", t, "254,240,138", 0.3);
    } else {
      fr(ctx, "#eef6fc", sx + (c === ch.doorX0 ? 2 : T - 8), sy, 6, 3);
    }
    fr(ctx, `rgba(255,204,96,${(0.14 + 0.08 * p).toFixed(2)})`, sx + 2, sy, T - 4, 22);
    return true;
  }

  /* 3. BOUCHES DE CAVERNE DE GLACE (Z1, Z3, Z4, Z6 — N / S / E / O) */
  function matchCave(c, r, list, wallMode) {
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      const e = list[i], d = e.dir;
      if (d === "N" || d === "S") {
        if (wallMode && d === "N" && e.y >= 2) {
          if ((r === e.y - 2 || r === e.y - 1) && c >= e.x - 1 && c <= e.x + 1) {
            return { e, off: c - e.x, row: r - (e.y - 2), tall: true };
          }
          continue;
        }
        const ty = wallMode ? (d === "N" ? e.y - 1 : e.y + 1) : e.y;
        if (r === ty && c >= e.x - 1 && c <= e.x + 1) return { e, off: c - e.x, row: 0, tall: false };
      } else {
        const tx = wallMode ? (d === "W" ? e.x - 1 : e.x + 1) : e.x;
        if (c === tx && r >= e.y - 1 && r <= e.y + 1) return { e, off: r - e.y, row: 0, tall: false };
      }
    }
    return null;
  }

  let _cliffCaveArchCv = null;
  const ARCH_PAL = [
    [[229, 137, 137], [207, 149, 149]], // #cf9595 cliff highlight
    [[178, 124, 124], [160, 137, 137]], // #a08989 cliff main rock
    [[127, 102, 102], [114, 117, 117]], // #727575 cliff slate mid
    [[114,  91,  91], [ 92,  89,  89]], // #5c5959 cliff charcoal
    [[102,  71,  71], [ 92,  89,  89]], // #5c5959 cliff charcoal
    [[ 51,  30,  40], [ 46,  52,  61]], // #2e343d cliff dark outline
    [[ 38,  22,  30], [ 14,  31,  54]], // #0e1f36 cavern deep blue
    [[ 25,  15,  20], [  6,  17,  32]]  // #061120 cavern void
  ];
  const ARCH_SRC_ROWS = [0, 1, 2, 3, 4, 5, 6, 10, 11, 12, 13, 14, 15, 16, 17];
  const isArchDark = (r, g, b) =>
    (r === 46 && g === 52 && b === 61) ||
    (r === 14 && g === 31 && b === 54) ||
    (r === 6 && g === 17 && b === 32);

  function mapArchColor(r, g, b) {
    let best = ARCH_PAL[0][1], bestD = 9999;
    for (let i = 0; i < ARCH_PAL.length; i++) {
      const s = ARCH_PAL[i][0];
      const d = Math.abs(r - s[0]) + Math.abs(g - s[1]) + Math.abs(b - s[2]);
      if (d < bestD) { bestD = d; best = ARCH_PAL[i][1]; }
    }
    return best;
  }

  function getCliffCaveArchCanvas() {
    if (_cliffCaveArchCv) return _cliffCaveArchCv;
    if (typeof document === "undefined" || !(ready && ready("g6.cave_arch_rock"))) return null;
    const nw = 38, nh = 16;
    const out = document.createElement("canvas");
    out.width = nw; out.height = nh;
    const og = out.getContext("2d");
    if (!og) return null;
    og.imageSmoothingEnabled = false;

    const tmp = document.createElement("canvas");
    tmp.width = 32; tmp.height = 18;
    const tg = tmp.getContext("2d");
    if (!tg || !spr(tg, "g6.cave_arch_rock", 0, 0, 32, 18)) return null;

    try {
      const src = tg.getImageData(0, 0, 32, 18).data;
      const dstImg = og.createImageData(nw, nh);
      const dst = dstImg.data;
      for (let i = 0; i < ARCH_SRC_ROWS.length; i++) {
        const sy = ARCH_SRC_ROWS[i], ny = i + 1;
        for (let x = 0; x < nw; x++) {
          const sx = x < 16 ? x : (x < 22 ? 15 + ((x - 16) & 1) : x - 6);
          const si = (sy * 32 + sx) * 4;
          const a = src[si + 3];
          if (a === 0) continue;
          const mapped = mapArchColor(src[si], src[si + 1], src[si + 2]);
          const nr = mapped[0], ng = mapped[1], nb = mapped[2];
          const dark = isArchDark(nr, ng, nb);
          if (ny === 1 && !dark) continue;
          if ((x < 2 || x >= 36) && ny < 13 && !dark) continue;
          const di = (ny * nw + x) * 4;
          dst[di] = nr; dst[di + 1] = ng; dst[di + 2] = nb; dst[di + 3] = a;
        }
      }
      og.putImageData(dstImg, 0, 0);
    } catch (_) {
      // Fallback file:// sans getImageData : arche dessinée aux couleurs exactes des falaises
      fr(og, "#727575", 3, 4, 32, 10);
      fr(og, "#a08989", 4, 4, 30, 8);
      fr(og, "#cf9595", 6, 4, 2, 2); fr(og, "#cf9595", 30, 4, 2, 2);
      fr(og, "#5c5959", 2, 11, 34, 4);
      fr(og, "#2e343d", 2, 15, 34, 1);
      fr(og, "#2e343d", 9, 1, 20, 15);
      fr(og, "#2e343d", 7, 2, 24, 14);
      fr(og, "#061120", 10, 2, 18, 12);
      fr(og, "#061120", 8, 4, 22, 10);
      fr(og, "#0e1f36", 8, 12, 22, 4);
      fr(og, "#2e343d", 8, 15, 22, 1);
    }
    return (_cliffCaveArchCv = out);
  }

  function drawCaveArchWall(ctx, sx, sy, r, c, t, th, s) {
    const m = s && s.landmarks && matchCave(c, r, s.landmarks.caveEntries, true);
    if (!m) return false;
    const { e, off } = m, isCave = th === "glacier_caverne", fc = Math.floor((t || 0) * 4) & 3;
    if (e.dir === "N" && m.tall) {
      const profWall = GH.ZONE_PROFILES && GH.ZONE_PROFILES[th] ? GH.ZONE_PROFILES[th].wall : "scliff";
      const isIceWall = profWall === "icliff" || profWall === "rampart";
      if (GH.drawGlacierCliffBase) GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: isIceWall, hC: 3, th });
      else fr(ctx, "#2d4a66", sx, sy, T, T);

      if (m.row === 0) return true;

      const archCv = getCliffCaveArchCanvas();
      if (archCv) {
        ctx.save();
        ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        const prev = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
        ctx.drawImage(archCv, sx - (off + 1) * T + 10, sy, 76, T);
        ctx.imageSmoothingEnabled = prev;
        ctx.restore();
      } else {
        const mx = off === 0 ? sx : (off < 0 ? sx + 24 : sx);
        const mw = off === 0 ? T : 8;
        fr(ctx, "#061120", mx, sy + 6, mw, T - 6);
      }

      const p = osc(t, 2.4, off * 0.4), glowA = (0.18 + 0.07 * p).toFixed(2);
      const ag = ctx.createLinearGradient(sx, sy + 12, sx, sy + T);
      ag.addColorStop(0, "rgba(6,17,32,0)");
      ag.addColorStop(1, `rgba(56,189,248,${glowA})`);
      ctx.fillStyle = ag;
      if (off === 0) ctx.fillRect(sx, sy + 12, T, T - 12);
      else if (off < 0) ctx.fillRect(sx + 24, sy + 14, 8, T - 14);
      else ctx.fillRect(sx, sy + 14, 8, T - 14);
      return true;
    }

    if (e.dir === "N") {
      if (!isCave && GH.drawGlacierCliffBase) {
        GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: true, hC: 2, th });
      } else {
        fr(ctx, isCave ? "#16283e" : "#2d4a66", sx, sy, T, T);
        spr(ctx, isCave ? "g6.cwall_f" : "g6.icliff_f", sx, sy, T, T);
        fr(ctx, isCave ? "rgba(18,52,96,0.34)" : "rgba(52,118,186,0.22)", sx, sy, T, T);
      }
      const archCv = getCliffCaveArchCanvas();
      if (archCv) {
        ctx.save();
        ctx.beginPath(); ctx.rect(sx, sy, T, T); ctx.clip();
        const prev = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
        ctx.drawImage(archCv, sx - (off + 1) * T + 10, sy, 76, T);
        ctx.imageSmoothingEnabled = prev;
        ctx.restore();
      } else {
        if (off === 0) {
          fr(ctx, "#061120", sx, sy + 6, T, T - 6);
          fr(ctx, "#0e1f36", sx + 4, sy + 11, T - 8, T - 11);
        } else {
          const lf = off < 0;
          fr(ctx, "#061120", lf ? sx + 24 : sx, sy + 10, 8, T - 10);
        }
      }
      return true;
    }
    if (e.dir === "S") {
      fr(ctx, isCave ? "#16283e" : "#2d4a66", sx, sy, T, T);
      spr(ctx, isCave ? "g6.cwall_f" : "g6.icliff_f", sx, sy, T, T);
      fr(ctx, isCave ? "rgba(18,52,96,0.34)" : "rgba(52,118,186,0.22)", sx, sy, T, T);
      if (off === 0) {
        fr(ctx, "#071324", sx, sy, T, 22); fr(ctx, "#0e2948", sx + 4, sy, T - 8, 17);
        fr(ctx, "#3d6a92", sx, sy + 21, T, 6); fr(ctx, "#bae6fd", sx + 4, sy + 20, T - 8, 2);
      } else {
        const lf = off < 0;
        fr(ctx, "#08172b", lf ? sx + 16 : sx, sy, 16, 19); fr(ctx, "#355a7d", sx + 10, sy, 12, 24);
        sprClean(ctx, "g6.cry_wide_" + fc, lf ? sx + 1 : sx + 11, sy - 4, 20, 28);
      }
      return true;
    }
    if (e.dir === "W" || e.dir === "E") {
      const wDir = e.dir === "W";
      const p = osc(t, 2.4, off * 0.4), glowA = (0.24 + 0.08 * p).toFixed(2);
      if (isCave) {
        fr(ctx, "#142438", sx, sy, T, T);
        spr(ctx, wDir ? "g6.cwall_r" : "g6.cwall_l", sx, sy, T, T);
        fr(ctx, "rgba(18,52,96,0.28)", sx, sy, T, T);
      } else if (GH.drawGlacierCliffBase) {
        GH.drawGlacierCliffBase(ctx, sx, sy, r, c, s, { isIce: true, hC: 2, th });
      } else {
        fr(ctx, "#284664", sx, sy, T, T);
        spr(ctx, wDir ? "g6.icliff_mr" : "g6.icliff_ml", sx, sy, T, T);
      }
      const ag = ctx.createLinearGradient(wDir ? sx : sx + T, sy, wDir ? sx + T : sx, sy);
      ag.addColorStop(0, "#050e1c"); ag.addColorStop(0.62, "#0c2442"); ag.addColorStop(1, `rgba(103,232,249,${glowA})`);
      const cavX = wDir ? sx + 4 : sx, cavW = T - 4;
      const stoneOutline = "#2e343d", stoneDark = "#5c5959", stoneMid = "#a08989", lipCyan = "#56acd9", lipIce = "#bdeff4";
      if (off === 0) {
        ctx.fillStyle = ag; ctx.fillRect(cavX, sy, cavW, T);
        fr(ctx, "rgba(186,230,253,0.12)", wDir ? sx + T - 6 : sx, sy, 6, T);
      } else if (off < 0) {
        ctx.save();
        ctx.beginPath();
        if (wDir) { ctx.moveTo(sx + 4, sy + 12); ctx.quadraticCurveTo(sx + 22, sy + 12, sx + T, sy + 16); ctx.lineTo(sx + T, sy + T); ctx.lineTo(sx + 4, sy + T); }
        else { ctx.moveTo(sx + T - 4, sy + 12); ctx.quadraticCurveTo(sx + 10, sy + 12, sx, sy + 16); ctx.lineTo(sx, sy + T); ctx.lineTo(sx + T - 4, sy + T); }
        ctx.closePath(); ctx.clip();
        ctx.fillStyle = ag; ctx.fillRect(cavX, sy + 12, cavW, 20);
        ctx.restore();
        ctx.fillStyle = stoneDark;
        ctx.beginPath();
        if (wDir) { ctx.moveTo(sx, sy + 4); ctx.lineTo(sx + T, sy + 4); ctx.lineTo(sx + T, sy + 16); ctx.quadraticCurveTo(sx + 20, sy + 12, sx + 4, sy + 12); ctx.lineTo(sx, sy + 12); }
        else { ctx.moveTo(sx + T, sy + 4); ctx.lineTo(sx, sy + 4); ctx.lineTo(sx, sy + 16); ctx.quadraticCurveTo(sx + 12, sy + 12, sx + T - 4, sy + 12); ctx.lineTo(sx + T, sy + 12); }
        ctx.closePath(); ctx.fill();
        fr(ctx, stoneMid, sx, sy + 5, T, 5);
        fr(ctx, stoneOutline, sx, sy + 11, T, 1);
        fr(ctx, lipIce, sx, sy + 2, T, 2);
        fr(ctx, lipCyan, sx, sy + 4, T, 1);
        fr(ctx, "#bae6fd", wDir ? sx + 10 : sx + 18, sy + 12, 2, 5);
        fr(ctx, "#bae6fd", wDir ? sx + 22 : sx + 8, sy + 14, 2, 4);
      } else {
        ctx.save();
        ctx.beginPath();
        if (wDir) { ctx.moveTo(sx + 4, sy); ctx.lineTo(sx + T, sy); ctx.lineTo(sx + T, sy + 18); ctx.quadraticCurveTo(sx + 22, sy + 22, sx + 4, sy + 22); }
        else { ctx.moveTo(sx + T - 4, sy); ctx.lineTo(sx, sy); ctx.lineTo(sx, sy + 18); ctx.quadraticCurveTo(sx + 10, sy + 22, sx + T - 4, sy + 22); }
        ctx.closePath(); ctx.clip();
        ctx.fillStyle = ag; ctx.fillRect(cavX, sy, cavW, 22);
        ctx.restore();
        ctx.fillStyle = stoneDark;
        ctx.beginPath();
        if (wDir) { ctx.moveTo(sx, sy + 22); ctx.quadraticCurveTo(sx + 22, sy + 22, sx + T, sy + 18); ctx.lineTo(sx + T, sy + 26); ctx.lineTo(sx, sy + 26); }
        else { ctx.moveTo(sx + T, sy + 22); ctx.quadraticCurveTo(sx + 10, sy + 22, sx, sy + 18); ctx.lineTo(sx, sy + 26); ctx.lineTo(sx + T, sy + 26); }
        ctx.closePath(); ctx.fill();
        fr(ctx, stoneOutline, sx, sy + 25, T, 1);
        fr(ctx, lipCyan, sx, sy + 21, T, 1);
        fr(ctx, lipIce, sx, sy + 22, T, 1);
      }
      return true;
    }
  }

  function drawCavePassage(ctx, sx, sy, r, c, t, s) {
    const m = s && s.landmarks && matchCave(c, r, s.landmarks.caveEntries, false);
    if (!m) return false;
    const { e, off } = m, p = osc(t, 3.0, e.x * 0.4 + e.y * 0.6);
    const gr = e.dir === "N" ? ctx.createLinearGradient(sx, sy, sx, sy + T)
             : e.dir === "S" ? ctx.createLinearGradient(sx, sy + T, sx, sy)
             : e.dir === "W" ? ctx.createLinearGradient(sx, sy, sx + T, sy)
             : ctx.createLinearGradient(sx + T, sy, sx, sy);
    gr.addColorStop(0, "rgba(7,19,36,0.58)");
    gr.addColorStop(0.55, `rgba(56,189,248,${(0.15 + 0.08 * p).toFixed(2)})`);
    gr.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = gr;
    if (e.dir === "N") {
      const gx = off === -1 ? sx + 22 : sx;
      const gw = off === 0 ? T : 10;
      ctx.fillRect(gx, sy, gw, T);
    } else {
      ctx.fillRect(sx, sy, T, T);
    }
    if (off === 0) {
      drawGlow(ctx, sx + 16, sy + 16, 20, "103,232,249", 0.20 + 0.08 * p);
      drawChevron(ctx, sx, sy, e.dir, t, "186,230,253", 0.9);
    }
    return true;
  }

  /* 4. Z7 / Z9 — GRAND PORTAIL DE GIVRE MONUMENTAL (citadelGate) */
  function drawCitadelGateWall(ctx, sx, sy, r, c, t, s) {
    const cg = s && s.landmarks && s.landmarks.citadelGate;
    if (!cg) return false;
    const isSouth = cg.y >= 20, wr = isSouth ? cg.y + 1 : cg.y - 1;
    if (r !== wr || c < cg.x0 - 1 || c > cg.x1 + 1) return false;
    const off = c - cg.x0, p = osc(t, 2.4, off * 0.5), bf = Math.floor((t || 0) * 6) & 7;

    fr(ctx, "#1e344c", sx, sy, T, T); spr(ctx, "g6.icliff_f", sx, sy, T, T); fr(ctx, "rgba(18,42,74,0.34)", sx, sy, T, T);
    if (off === -1 || off === 3) {
      const lf = off === -1;
      fr(ctx, "#152538", sx + (lf ? 2 : 0), sy, T - 2, T); fr(ctx, "#355a7e", sx + (lf ? 5 : 2), sy, T - 7, T - 2);
      fr(ctx, "#6ea0c8", sx + (lf ? 7 : 4), sy + 2, 4, T - 4); fr(ctx, "#d8f0ff", sx + (lf ? 4 : 1), sy, T - 5, 3);
      fr(ctx, "#bae6fd", sx + 9, sy, 14, 4); fr(ctx, "#f0f9ff", sx + 12, sy, 8, 2);
      sprClean(ctx, "g6.brazier_" + bf, sx + (lf ? 6 : 10), sy + 5, 16, 26);
      drawBannerCloth(ctx, sx + (lf ? 20 : 1), sy + 4, 11, 24, t, lf ? 0.2 : 1.7, "#1b457a", "#bae6fd");
    } else {
      const isMid = off === 1, ag = ctx.createLinearGradient(sx, sy, sx, sy + T);
      ag.addColorStop(0, isSouth ? "rgba(15,32,56,0.92)" : "rgba(14,165,233,0.42)");
      ag.addColorStop(0.45, `rgba(45,212,191,${(0.32 + 0.16 * p).toFixed(2)})`);
      ag.addColorStop(0.82, `rgba(129,140,248,${(0.28 + 0.14 * p).toFixed(2)})`);
      ag.addColorStop(1, "rgba(12,26,48,0.88)");
      fr(ctx, "#0b192c", sx, sy, T, T); ctx.fillStyle = ag; ctx.fillRect(sx, sy + (isMid ? 5 : 8), T, T - (isMid ? 5 : 8));
      fr(ctx, "#2e5173", sx, sy, T, isMid ? 6 : 10); fr(ctx, "#86bce3", sx, sy + (isMid ? 5 : 9), T, 2); fr(ctx, "#e0f2fe", sx, sy + 1, T, 2);
      if (off === 0) { fr(ctx, "#24415e", sx, sy, 8, T); fr(ctx, "#7ab4dc", sx + 7, sy + 9, 2, T - 9); fr(ctx, "#bae6fd", sx + 4, sy + 10, 2, 12); }
      else if (off === 2) { fr(ctx, "#24415e", sx + T - 8, sy, 8, T); fr(ctx, "#7ab4dc", sx + T - 9, sy + 9, 2, T - 9); fr(ctx, "#bae6fd", sx + T - 6, sy + 10, 2, 12); }
      else {
        fr(ctx, "#1f3a56", sx + 8, sy, 16, 12); fr(ctx, "#e0f2fe", sx + 10, sy + 1, 12, 2);
        ctx.save(); ctx.fillStyle = `rgba(165,243,252,${(0.70 + 0.30 * p).toFixed(2)})`; ctx.beginPath();
        ctx.moveTo(sx + 16, sy + 2); ctx.lineTo(sx + 21, sy + 7); ctx.lineTo(sx + 16, sy + 12); ctx.lineTo(sx + 11, sy + 7);
        ctx.closePath(); ctx.fill(); ctx.restore();
      }
      fr(ctx, "#bae6fd", sx + 12, sy + (isMid ? 7 : 11), 2, 4); fr(ctx, "#e0f2fe", sx + 22, sy + (isMid ? 7 : 11), 2, 3);
    }
    return true;
  }

  function drawCitadelGatePassage(ctx, sx, sy, r, c, t, s) {
    const cg = s && s.landmarks && s.landmarks.citadelGate;
    if (!cg || r !== cg.y || c < cg.x0 || c > cg.x1) return false;
    const off = c - cg.x0, p = osc(t, 2.6, off * 0.6);
    fr(ctx, "rgba(18,42,72,0.28)", sx, sy, T, T);
    ctx.strokeStyle = `rgba(165,243,252,${(0.28 + 0.16 * p).toFixed(2)})`; ctx.lineWidth = 1.5; ctx.strokeRect(sx + 2, sy + 3, T - 4, T - 6);
    fr(ctx, `rgba(94,234,212,${(0.10 + 0.08 * p).toFixed(2)})`, sx + 2, sy + 3, T - 4, T - 6);
    if (off === 1) { drawGlow(ctx, sx + 16, sy + 14, 28, "94,234,212", 0.24 + 0.10 * p); drawChevron(ctx, sx, sy, cg.y >= 20 ? "S" : "N", t, "224,242,254", 0.1); }
    return true;
  }

  /* 5. ATMOSPHÈRE BÂTIMENTS : FUMÉE CHEMINÉE, HALOS & AURA D'AURORE */
  function drawBuildingsAtmosphere(rc, theme) {
    const ctx = rc && rc.ctx, session = rc && rc.session;
    if (!ctx || !session) return;
    const camX = rc.camX || 0, camY = rc.camY || 0, W = rc.viewW || rc.VIEW_W || 448, H = rc.viewH || rc.VIEW_H || 352;
    const t = rc.t || 0, lm = session.landmarks || {};

    if (theme === "glacier_village" && lm.chaletBuilding) {
      const ch = lm.chaletBuilding;
      const chx = (ch.x0 + 5.47) * T - camX, chy = (ch.y0 - 0.75) * T - camY;
      if (chx > -60 && chy > -90 && chx < W + 60 && chy < H + 60) {
        for (let i = 0; i < 6; i++) {
          const cyc = (t * 0.28 + i / 6) % 1;
          const sxp = chx + Math.sin(cyc * 4.4 + i) * 6 + cyc * 18, syp = chy - 3 - cyc * 52, rad = 4.5 + cyc * 11;
          ctx.fillStyle = `rgba(116,138,166,${((1 - cyc) * 0.42).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(sxp, syp, rad, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(226,236,248,${((1 - cyc) * 0.30).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(sxp - 1.5, syp - 1.5, rad * 0.58, 0, Math.PI * 2); ctx.fill();
        }
        for (let i = 0; i < 3; i++) {
          const cyc = (t * 0.65 + i * 0.33) % 1;
          ctx.fillStyle = `rgba(255,212,110,${((1 - cyc) * 0.85).toFixed(2)})`;
          ctx.fillRect(Math.round(chx + Math.sin(cyc * 8 + i * 2.1) * 5 + cyc * 3), Math.round(chy - cyc * 18), 2, 2);
        }
      }
      const fx = (ch.x0 + 3.5) * T - camX, fy = (ch.y0 - 0.65) * T - camY;
      if (fx > -60 && fy > -60 && fx < W + 60 && fy < H + 60) {
        drawGlow(ctx, fx, fy, 30, "165,243,252", 0.14 + 0.08 * osc(t, 2.2, 0.3));
        drawGlow(ctx, fx, fy - 4, 18, "216,180,254", 0.10 + 0.05 * osc(t, 1.7, 1.5));
      }
      const dx = (ch.doorX0 + 1.5) * T - camX, dy = ch.doorY * T - camY + 6;
      if (dx > -100 && dy > -100 && dx < W + 100 && dy < H + 100) drawGlow(ctx, dx, dy, 60, "255,192,84", 0.22 + 0.07 * osc(t, 3.8, 0.5));
    }
    if (lm.caveEntries) {
      for (let i = 0; i < lm.caveEntries.length; i++) {
        const e = lm.caveEntries[i], ex = (e.x + 0.5) * T - camX, ey = (e.y + 0.5) * T - camY;
        if (ex >= -70 && ey >= -70 && ex <= W + 70 && ey <= H + 70) drawGlow(ctx, ex, ey, 46, "103,232,249", 0.14 + 0.06 * osc(t, 2.8, i * 1.4));
      }
    }
    if (lm.citadelGate && theme !== "glacier_sanctuaire") {
      const cg = lm.citadelGate, gx = ((cg.x0 + cg.x1 + 1) * 0.5) * T - camX, gy = (cg.y + 0.3) * T - camY;
      if (gx > -110 && gy > -110 && gx < W + 110 && gy < H + 110) {
        const p = osc(t, 2.2, 0.4), by = (cg.y >= 20 ? cg.y + 1.4 : cg.y - 0.4) * T - camY;
        drawGlow(ctx, gx, gy, 76 + p * 12, "45,212,191", 0.18 + 0.08 * p);
        drawGlow(ctx, gx, gy - 12, 48, "129,140,248", 0.14 + 0.06 * osc(t, 1.9, 1.7));
        drawGlow(ctx, (cg.x0 - 0.5) * T - camX, by, 34, "255,176,72", 0.18 + 0.07 * p);
        drawGlow(ctx, (cg.x1 + 1.5) * T - camX, by, 34, "255,176,72", 0.18 + 0.07 * p);
        for (let i = 0; i < 6; i++) {
          const cyc = (t * 0.42 + i * 0.167) % 1;
          ctx.fillStyle = `rgba(${i & 1 ? "165,243,252" : "196,181,253"},${((1 - cyc) * 0.85).toFixed(2)})`;
          ctx.fillRect(Math.round(gx + Math.sin(cyc * 5 + i * 2.1) * 30), Math.round(gy + 18 - cyc * 46), 2, 2);
        }
      }
    }
    if (EXT.drawAtmosphere) EXT.drawAtmosphere(rc, theme);
  }

  /* 6. Z8 — INTÉRIEUR REFUGE BORÉAL : délégué à biome_glacier_refuge.js (WE.GLACIER_REFUGE, v79s) */

  /* 7. Z9 — PIC DU GARDIEN POLAIRE : délégué à biome_glacier_pic.js (WE.GLACIER_PIC, v79y) */

  EXT.drawGroundTile = (ctx, sx, sy, r, c, tile, nb, rc, th) => { const s = rc && rc.session; return th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawGroundTile(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, s)) : false; };
  EXT.drawGroundDecal = (ctx, sx, sy, r, c, tile, rc, th) => { const s = rc && rc.session; return th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, s)) : false; };
  EXT.drawSolidProp = (ctx, sx, sy, r, c, t, th, s) => th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawSolidProp && WE.GLACIER_CREVASSES.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawSolidProp && WE.GLACIER_CAVERNE.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawSolidProp && WE.GLACIER_PINEDE.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawSolidProp && WE.GLACIER_CORNICHE.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawSolidProp && WE.GLACIER_BASTION.drawSolidProp(ctx, sx, sy, r, c, t, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawSolidProp && WE.GLACIER_PIC.drawSolidProp(ctx, sx, sy, r, c, t, s)) : false;
  EXT.drawWallTile = (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : false;
  EXT.drawWallCanopy = (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_crevasses" ? Boolean(WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_foret" ? Boolean(WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_corniche" ? Boolean(WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_citadelle" ? Boolean(WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s)) : false;
  EXT.drawReliefTile = (ctx, sx, sy, r, c, tile, rc, th, extra) => { const s = rc && rc.session; return th === "glacier_chalet" ? Boolean(WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawReliefTile(ctx, sx, sy, r, c, tile, rc, s)) : th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawReliefTile(ctx, sx, sy, r, c, tile, rc, s, extra)) : th === "glacier_sanctuaire" ? Boolean(WE.GLACIER_PIC && WE.GLACIER_PIC.drawReliefTile(ctx, sx, sy, r, c, tile, rc, s, extra)) : false; };
  EXT.drawPoiEntity = (ctx, poi, sx, sy, t, th, s) => th === "glacier_caverne" ? Boolean(WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawPoiEntity && WE.GLACIER_CAVERNE.drawPoiEntity(ctx, poi, sx, sy, t, s)) : false;
  EXT.drawAtmosphere = (rc, th) => { if (th === "glacier_chalet") { if (WE.GLACIER_REFUGE && WE.GLACIER_REFUGE.drawAtmosphere) WE.GLACIER_REFUGE.drawAtmosphere(rc); } else if (th === "glacier_caverne") { if (WE.GLACIER_CAVERNE && WE.GLACIER_CAVERNE.drawAtmosphere) WE.GLACIER_CAVERNE.drawAtmosphere(rc); } else if (th === "glacier_crevasses") { if (WE.GLACIER_CREVASSES && WE.GLACIER_CREVASSES.drawAtmosphere) WE.GLACIER_CREVASSES.drawAtmosphere(rc); } else if (th === "glacier_foret") { if (WE.GLACIER_PINEDE && WE.GLACIER_PINEDE.drawAtmosphere) WE.GLACIER_PINEDE.drawAtmosphere(rc); } else if (th === "glacier_corniche") { if (WE.GLACIER_CORNICHE && WE.GLACIER_CORNICHE.drawAtmosphere) WE.GLACIER_CORNICHE.drawAtmosphere(rc); } else if (th === "glacier_citadelle") { if (WE.GLACIER_BASTION && WE.GLACIER_BASTION.drawAtmosphere) WE.GLACIER_BASTION.drawAtmosphere(rc); } else if (th === "glacier_sanctuaire") { if (WE.GLACIER_PIC && WE.GLACIER_PIC.drawAtmosphere) WE.GLACIER_PIC.drawAtmosphere(rc); } };


  /* 8. EXPORTS COMPLETS (C1 + C2 + Refuge v79s + Caverne v79t + Crevasses v79u + Pinède v79v + Corniche v79w + Bastion v79x + Pic v79y) */
  WE._glacierBldgHelpers = {
    VERSION: "V8.0-v81n", EXT, inRect, drawChevron, drawBannerCloth,
    drawChaletWall, drawChaletParvisDecal, drawChaletDoorRelief, getChaletCanvas,
    drawCaveArchWall, drawCavePassage, drawCitadelGateWall, drawCitadelGatePassage
  };
  WE.GLACIER_BUILDINGS = {
    VERSION: "V8.0-v81n",
    drawGroundTile: (ctx, sx, sy, r, c, tile, nb, rc, th) => Boolean(EXT.drawGroundTile && EXT.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)),
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
      if (EXT.drawGroundDecal) EXT.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
      if (th === "glacier_village") drawChaletParvisDecal(ctx, sx, sy, r, c, tile, rc, th);
      return false;
    },
    drawSolidProp: (ctx, sx, sy, r, c, t, th, s) => Boolean(EXT.drawSolidProp && EXT.drawSolidProp(ctx, sx, sy, r, c, t, th, s)),
    drawWallTile: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) =>
      Boolean((EXT.drawWallTile && EXT.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) ||
        drawChaletWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) ||
        drawCaveArchWall(ctx, sx, sy, r, c, t, th, s) || drawCitadelGateWall(ctx, sx, sy, r, c, t, s)),
    drawWallCanopy: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => Boolean(EXT.drawWallCanopy && EXT.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)),
    drawPoiEntity: (ctx, poi, sx, sy, t, th, s) => Boolean(EXT.drawPoiEntity && EXT.drawPoiEntity(ctx, poi, sx, sy, t, th, s)),
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, extra) {
      const s = rc && rc.session, t = (rc && rc.t) || 0;
      if (EXT.drawReliefTile && EXT.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, extra)) return true;
      if (tile === T_PASSAGE) return (th === "glacier_village" && drawChaletDoorRelief(ctx, sx, sy, r, c, t, s)) || drawCavePassage(ctx, sx, sy, r, c, t, s) || drawCitadelGatePassage(ctx, sx, sy, r, c, t, s);
      return false;
    },
    drawAtmosphere: drawBuildingsAtmosphere
  };
})();
