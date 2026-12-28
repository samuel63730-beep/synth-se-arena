/* BIOME 7 — RUINES OUBLIÉES : STRUCTURES, INTÉRIEURS & BOSS (v77g — C1+C2)
   Z1 Pavillon des Archives ext., arches cryptes, Z8 Grand Portail,
   Z9 Salle des Archives int. (+2 PNJ), Z10 Salle du Souverain Déchu (Boss). */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  if (!RH) return;

  const T = WE.TILE_PX || 32, T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T_FLOOR = WE.T_FLOOR !== undefined ? WE.T_FLOOR : 0, T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1;
  const T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2, T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc } = RH;
  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const el = (ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); };
  const sprT = (ctx, k, x, y, fb) => { if (!spr(ctx, k, x, y, T, T)) fr(ctx, fb, x, y, T, T); };
  const h2 = (r, c, sd) => (((r * 73856093) ^ (c * 19349663) ^ ((sd || 1) * 83492791)) >>> 0);
  const getC = (s, r, c) => (s && s.grid && s.grid[r] && s.grid[r][c] !== undefined) ? s.grid[r][c] : T_WALL;

  // Hooks d'extension internes pour C2 (v77g : Z9 Archives + Z10 Salle du Trône Boss)
  const EXT = { drawGroundTile: null, drawGroundDecal: null, drawWallTile: null, drawWallCanopy: null, drawReliefTile: null, drawAtmosphere: null };

  /* 1. UTILITAIRES : CHEVRON, BANNIÈRE, PNJ */
  function drawChevron(ctx, sx, sy, dir, t, rgb, ph) {
    const p = osc(t, 3.6, ph || 0), mv = Math.sin((t || 0) * 4.0 + (ph || 0)) * 1.4;
    ctx.save(); ctx.strokeStyle = `rgba(${rgb || "244,224,255"},${(0.68 + 0.30 * p).toFixed(2)})`;
    ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
    if (dir === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
    else if (dir === "S") { ctx.moveTo(sx + 10, sy + 12 - mv); ctx.lineTo(sx + 16, sy + 19 - mv); ctx.lineTo(sx + 22, sy + 12 - mv); }
    else if (dir === "W") { ctx.moveTo(sx + 20 + mv, sy + 10); ctx.lineTo(sx + 13 + mv, sy + 16); ctx.lineTo(sx + 20 + mv, sy + 22); }
    else { ctx.moveTo(sx + 12 - mv, sy + 10); ctx.lineTo(sx + 19 - mv, sy + 16); ctx.lineTo(sx + 12 - mv, sy + 22); }
    ctx.stroke(); ctx.restore();
  }

  function drawBannerCloth(ctx, x, y, w, h, t, ph, pri, trim, emb) {
    const w1 = Math.sin((t || 0) * 2.6 + (ph || 0)) * 1.4, w2 = Math.sin((t || 0) * 2.6 + (ph || 0) + 1.0) * 2.2;
    fr(ctx, "#2c2438", x - 1, y - 1, w + 2, 2); fr(ctx, trim || "#e3b868", x - 2, y - 1, 2, 2); fr(ctx, trim || "#e3b868", x + w, y - 1, 2, 2);
    ctx.save(); ctx.fillStyle = pri || "#4b266e"; ctx.beginPath();
    ctx.moveTo(x, y + 1); ctx.lineTo(x + w, y + 1); ctx.lineTo(x + w + w1, y + h * 0.62); ctx.lineTo(x + w + w2, y + h);
    ctx.lineTo(x + w * 0.5 + w2 * 0.75, y + h - 4); ctx.lineTo(x + w2, y + h); ctx.lineTo(x + w1, y + h * 0.62);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = trim || "#e3b868"; ctx.lineWidth = 1; ctx.stroke();
    const cx = x + w * 0.5 + w1 * 0.45, cy = y + h * 0.42;
    ctx.fillStyle = emb || "#f3d9ff"; ctx.beginPath();
    ctx.moveTo(cx, cy - 3); ctx.lineTo(cx + 2.3, cy); ctx.lineTo(cx, cy + 3); ctx.lineTo(cx - 2.3, cy); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawRuinesNpc(ctx, sx, sy, npc, t) {
    if (!npc) return;
    const ph = npc.x * 1.7 + npc.y * 0.9, bob = Math.sin((t || 0) * 2.6 + ph) > 0.35 ? -1 : 0, p = osc(t, 2.4, ph);
    const x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.38);
    const f = (c, ox, oy, w, h) => fr(ctx, c, x + ox, y + oy, w, h);
    f("#171324", 3, 25, 5, 5); f("#171324", 12, 25, 5, 5);
    if (npc.role === "guide") {
      // Veilleur Kael (Z1) : manteau ardoise-violet bordé bronze, capuche, bâton-lanterne
      const ex = npc.dir === "right" ? 1 : npc.dir === "left" ? -1 : 0, sw = Math.round(Math.sin((t || 0) * 2.2) * 0.6);
      f("#2e2445", 2, 12, 16, 14); f("#46356b", 4, 13, 12, 11); f("#684f96", 8, 13, 4, 11);
      f("#c89d54", 2, 11, 16, 2); f("#e8c87a", 9, 11, 2, 3); f("#261d36", 2, 20, 16, 2); f("#d4ab62", 8, 20, 4, 2); f("#c89d54", 3, 24, 14, 1);
      f("#efd0b8", 5, 4, 10, 8); f("#1e1a2e", 6 + ex, 7, 2, 2); f("#1e1a2e", 12 + ex, 7, 2, 2);
      f("#35294f", 3, 0, 14, 5); f("#523f7a", 4, 1, 12, 3); f("#2a2040", 3, 4, 3, 6); f("#2a2040", 14, 4, 3, 6); f("#c89d54", 5, 3, 10, 1);
      f("#6e5132", 18, 6, 2, 23); f("#c89d54", 17, 4, 4, 2); f("#342a44", 16 + sw, 5, 6, 5); f(p > 0.45 ? "#f5d08a" : "#d8a8ff", 17 + sw, 6, 4, 3);
      drawGlow(ctx, x + 19 + sw, y + 7, 13, "212,158,255", 0.20 + 0.10 * p);
    } else if (npc.role === "scholar") {
      // Archiviste Solène (Z9) : robe d'érudite prune-or, chignon, diadème bronze, grimoire ouvert lumineux
      const ex = npc.dir === "right" ? 1 : npc.dir === "left" ? -1 : 0, gb = Math.round(Math.sin((t || 0) * 3.0) * 0.8);
      f("#3b1d52", 2, 12, 16, 15); f("#5e2f7d", 4, 13, 12, 13); f("#8b4ab0", 8, 13, 4, 13);
      f("#e6bf6e", 2, 11, 16, 2); f("#e6bf6e", 3, 25, 14, 1); f("#f5dc96", 9, 12, 2, 12);
      f("#d9b060", 1, 12, 3, 7); f("#d9b060", 16, 12, 3, 7);
      f("#f2d4be", 5, 4, 10, 8); f("#2a1936", 6 + ex, 7, 2, 2); f("#2a1936", 12 + ex, 7, 2, 2);
      f("#c98a82", 5, 9, 2, 1); f("#c98a82", 13, 9, 2, 1);
      f("#4a2940", 3, 1, 14, 5); f("#361c2e", 2, 3, 3, 6); f("#361c2e", 15, 3, 3, 6); f("#4a2940", 7, -2, 6, 4);
      f("#e6bf6e", 4, 3, 12, 1); f("#c488ff", 9, 2, 2, 2);
      // Grimoire flottant / tenu ouvert + halo chaud
      f("#3d204d", 15, 14 + gb, 8, 6); f("#fcf2d4", 16, 15 + gb, 6, 4); f("#8a684a", 19, 15 + gb, 1, 4);
      f(p > 0.5 ? "#f8df94" : "#ddb0ff", 17, 16 + gb, 2, 1);
      drawGlow(ctx, x + 19, y + 17 + gb, 12, "238,196,120", 0.16 + 0.08 * p);
    } else if (npc.role === "mechanic") {
      // Mécanicien Orin (Z9) : tunique ardoise, tablier cuir, lunettes en laiton, clé/engrenage doré
      const ex = npc.dir === "right" ? 1 : npc.dir === "left" ? -1 : 0, wr = Math.round(Math.sin((t || 0) * 2.8) * 0.7);
      f("#2e354d", 2, 12, 16, 14); f("#465170", 3, 13, 14, 11);
      f("#6b4428", 5, 12, 10, 13); f("#8c5c36", 6, 14, 8, 8); f("#c89d54", 5, 18, 10, 2); f("#f0ce82", 9, 18, 2, 2);
      f("#efd0b8", 5, 4, 10, 8); f("#1e1a2e", 6 + ex, 8, 2, 2); f("#1e1a2e", 12 + ex, 8, 2, 2);
      // Cheveux brun-cuivre & lunettes de laiton
      f("#593723", 4, 0, 12, 4); f("#784c30", 5, 1, 10, 2);
      f("#c89a4e", 4, 3, 12, 4); f("#58b6e8", 5, 4, 4, 2); f("#58b6e8", 11, 4, 4, 2); f("#a8e8ff", 5, 4, 1, 1); f("#a8e8ff", 11, 4, 1, 1);
      // Clé plate en acier/or animée
      f("#9aa4c2", -3, 10 + wr, 3, 12); f("#d4ab62", -4, 8 + wr, 5, 4); f("#262238", -2, 8 + wr, 1, 2);
      // Petit engrenage flottant à la ceinture
      f("#d4ab62", 16, 18, 4, 4); f("#40311d", 17, 19, 2, 2);
      if (p > 0.65) drawGlow(ctx, x - 2, y + 9 + wr, 9, "245,212,130", 0.22);
    } else {
      f("#3a3254", 2, 12, 16, 14); f("#564878", 4, 13, 12, 11); f("#efd0b8", 5, 4, 10, 8);
      f("#1a1628", 6, 7, 2, 2); f("#1a1628", 12, 7, 2, 2); f("#463966", 3, 1, 14, 4);
    }
  }

  /* 2. Z1 — PAVILLON DES ARCHIVES EXTÉRIEUR (CACHE HORS-ÉCRAN) */
  let _archCache = null;

  function drawStainedWindow(o, x, y, w, h) {
    fr(o, "#1d182b", x - 2, y + 4, w + 4, h - 2); fr(o, "#7d769c", x - 1, y + 3, w + 2, h - 2); fr(o, "#c49650", x - 2, y + h, w + 4, 3);
    o.save(); o.fillStyle = "#1f1930"; o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 + 1, Math.PI, 0);
    o.lineTo(x + w + 1, y + h); o.lineTo(x - 1, y + h); o.closePath(); o.fill();
    const g = o.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#d08aff"); g.addColorStop(0.45, "#a368d8"); g.addColorStop(0.82, "#f0b45a"); g.addColorStop(1, "#ffdfa0");
    o.fillStyle = g; o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 - 1, Math.PI, 0);
    o.lineTo(x + w - 1, y + h - 1); o.lineTo(x + 1, y + h - 1); o.closePath(); o.fill();
    fr(o, "#231c33", x + Math.floor(w * 0.5) - 1, y + 2, 2, h - 2);
    fr(o, "#231c33", x + 1, y + Math.floor(h * 0.52), w - 2, 2);
    fr(o, "rgba(255,248,224,0.45)", x + 3, y + 7, 2, h - 12); o.restore();
  }

  function drawFlutedColumn(o, x, y, w, h) {
    fr(o, "#1a1628", x - 2, y - 2, w + 4, 5); fr(o, "#968eb5", x - 2, y - 1, w + 4, 3); fr(o, "#c49650", x - 1, y + 2, w + 2, 2);
    fr(o, "#2e2940", x, y + 4, w, h - 10); fr(o, "#6e688c", x + 1, y + 4, w - 2, h - 10);
    for (let fx = 2; fx < w - 2; fx += 4) fr(o, "#3e3954", x + fx, y + 5, 2, h - 12);
    fr(o, "#a7a0c4", x + 1, y + 4, 1, h - 11); fr(o, "#c49650", x - 1, y + Math.floor(h * 0.55), w + 2, 2);
    fr(o, "#c49650", x - 1, y + h - 7, w + 2, 2); fr(o, "#595373", x - 2, y + h - 5, w + 4, 4); fr(o, "#1d182b", x - 3, y + h - 2, w + 6, 3);
  }

  function getArchivesCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("r7.s_wall_f0") && ready("r7.s_roof_c"), sig = `${b.x0},${b.y0},${b.x1},${b.y1},${rdy ? 1 : 0}`;
    if (_archCache && _archCache.sig === sig) return _archCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null; o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 104, eY = 108, fTop = eY + 15;

    // Maçonnerie d'ardoise-violette
    fr(o, "#231e33", 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) for (let tx = 0; tx < w; tx += 32) {
      const ki = ((tx / 32 | 0) + (ty / 32 | 0)) % 3;
      if (!spr(o, "r7.s_wall_f" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? "#352f4b" : "#3b3454", tx, ty, 32, 32);
    }
    fr(o, "rgba(54,42,84,0.44)", 0, rBot, w, h - rBot);
    for (let ry = rBot + 12; ry < h; ry += 12) fr(o, "rgba(18,14,28,0.42)", 0, ry, w, 1);

    // Toit à tuiles d'ardoise + corniches bronze + mousses
    fr(o, "#1a1628", 0, 26, w, rBot - 22);
    for (let tx = 0; tx < w; tx += 32) for (let ty = 32; ty < rBot; ty += 32)
      spr(o, ty === 32 ? "r7.s_roof_t" : ty + 32 >= rBot ? "r7.s_roof_b" : "r7.s_roof_c", tx, ty, 32, 32);
    fr(o, "rgba(62,42,96,0.48)", 0, 28, w, rBot - 24);
    for (let ry = 36; ry < rBot - 4; ry += 8) {
      fr(o, ry % 16 === 0 ? "rgba(148,132,196,0.22)" : "rgba(22,18,36,0.34)", 6, ry, w - 12, 2);
      for (let sx = (ry % 16 === 0 ? 12 : 4); sx < w - 8; sx += 16) fr(o, "rgba(16,12,28,0.32)", sx, ry, 1, 8);
    }
    fr(o, "rgba(74,108,82,0.26)", 18, 56, 22, 6); fr(o, "rgba(74,108,82,0.24)", w - 42, 74, 24, 5);
    fr(o, "#9e7a42", 0, 28, w, 3); fr(o, "#d9b266", 0, 28, w, 1);
    fr(o, "#171324", 0, rBot - 4, w, 4); fr(o, "#9a92b8", 2, rBot - 3, w - 4, 2);
    fr(o, "#c49650", 0, rBot, w, 3); fr(o, "#f0ce82", 0, rBot, w, 1);

    // Dôme central à nervures de bronze + tambour à lucarnes + flèche cristal
    const dW = 112, dH = 68, dB = 92; o.save();
    o.fillStyle = "#1a1529"; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 4, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 18, dB - 40, 8, cx, dB - 14, 68);
    dg.addColorStop(0, "#755ca8"); dg.addColorStop(0.55, "#423468"); dg.addColorStop(1, "#211b36");
    o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
    [-0.78, -0.45, -0.15, 0.15, 0.45, 0.78].forEach(f => {
      o.strokeStyle = Math.abs(f) < 0.2 ? "#ecc672" : "#b88948"; o.lineWidth = Math.abs(f) < 0.2 ? 2.6 : 1.8;
      o.beginPath(); o.moveTo(cx, dB - dH); o.quadraticCurveTo(cx + f * dW * 0.62, dB - dH * 0.55, cx + f * dW * 0.49, dB); o.stroke();
    });
    fr(o, "#2c2440", cx - dW * 0.5 - 4, dB - 2, dW + 8, 12);
    fr(o, "#c49650", cx - dW * 0.5 - 5, dB - 3, dW + 10, 3); fr(o, "#c49650", cx - dW * 0.5 - 5, dB + 9, dW + 10, 2);
    [-34, -12, 10, 32].forEach(dx => { fr(o, "#1a1428", cx + dx - 3, dB + 1, 6, 7); fr(o, "#d8a0ff", cx + dx - 2, dB + 2, 4, 5); });
    fr(o, "#c49650", cx - 8, dB - dH - 3, 16, 4); fr(o, "#ecc672", cx - 2, dB - dH - 18, 4, 16);
    el(o, "#a76bff", cx, dB - dH - 20, 5, 5); el(o, "#f3dcff", cx - 1, dB - dH - 21, 2, 2); o.restore();

    // Lucarnes latérales + frise runique + soubassement
    [32, w - 50].forEach(lx => {
      fr(o, "#1d182b", lx - 2, 48, 22, 22); fr(o, "#544a70", lx, 50, 18, 18); fr(o, "#c49650", lx - 2, 48, 22, 2);
      fr(o, "#e8b468", lx + 4, 54, 10, 10); fr(o, "#231c33", lx + 8, 54, 2, 10);
    });
    fr(o, "#262038", 0, eY, w, 12); fr(o, "#7d769c", 0, eY + 11, w, 2); fr(o, "#c49650", 0, eY + 13, w, 2);
    for (let gx = 10; gx < w - 10; gx += 16) { fr(o, "#473c66", gx, eY + 2, 10, 7); fr(o, gx % 32 === 10 ? "#cca4f8" : "#d9b266", gx + 3, eY + 4, 4, 3); }
    fr(o, "#211c30", 0, h - 18, w, 18); fr(o, "#4c4666", 0, h - 18, w, 3); fr(o, "#141120", 0, h - 3, w, 3);

    // 4 vitraux lancettes & 4 colonnes cannelées
    drawStainedWindow(o, 18, fTop + 14, 16, 44); drawStainedWindow(o, 44, fTop + 18, 14, 38);
    drawStainedWindow(o, w - 58, fTop + 18, 14, 38); drawStainedWindow(o, w - 34, fTop + 14, 16, 44);
    [2, 62, w - 74, w - 14].forEach(colX => drawFlutedColumn(o, colX, fTop - 2, 12, h - fTop));

    // Avant-corps central, rosace & portail double aligné sur doorX0..doorX1
    const pX0 = (b.doorX0 - b.x0) * T, pW = (b.doorX1 - b.doorX0 + 1) * T, pCx = pX0 + pW * 0.5;
    fr(o, "#2c2540", pX0 + 8, fTop + 2, pW - 16, h - fTop - 2);
    el(o, "#1d182b", pCx, fTop + 18, 13, 13); el(o, "#c49650", pCx, fTop + 18, 11, 11);
    el(o, "#8e58d4", pCx, fTop + 18, 9, 9); el(o, "#f0c878", pCx, fTop + 18, 5, 5);
    fr(o, "#241d36", pCx - 1, fTop + 8, 2, 20); fr(o, "#241d36", pCx - 10, fTop + 17, 20, 2);

    const dX = pX0 + 18, dW2 = pW - 36, dY = fTop + 34, dH2 = h - dY;
    const arc = (col, pad) => {
      o.fillStyle = col; o.beginPath(); o.arc(pCx, dY + 18, dW2 * 0.5 + pad, Math.PI, 0);
      o.lineTo(dX + dW2 + pad, h); o.lineTo(dX - pad, h); o.closePath(); o.fill();
    };
    o.save(); arc("#171324", 8); arc("#6e688c", 5); arc("#c49650", 1);
    const ig = o.createLinearGradient(pCx, dY + 6, pCx, h);
    ig.addColorStop(0, "#5c3382"); ig.addColorStop(0.5, "#a664c4"); ig.addColorStop(1, "#f2c478");
    arc(ig, -1);
    fr(o, "#3b2833", dX + 1, dY + 12, 16, dH2 - 12); fr(o, "#543a48", dX + 3, dY + 14, 12, dH2 - 16); fr(o, "#c49650", dX + 13, dY + Math.floor(dH2 * 0.56), 3, 6);
    fr(o, "#3b2833", dX + dW2 - 17, dY + 12, 16, dH2 - 12); fr(o, "#543a48", dX + dW2 - 15, dY + 14, 12, dH2 - 16); fr(o, "#c49650", dX + dW2 - 16, dY + Math.floor(dH2 * 0.56), 3, 6);
    fr(o, "#ecc672", pCx - 4, dY - 6, 8, 9); fr(o, "#9d62f0", pCx - 2, dY - 3, 4, 4); o.restore();

    _archCache = { sig, canvas: cv };
    return cv;
  }

  function drawArchivesWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    if (th !== "ruines_cour") return false;
    const b = s && s.landmarks && s.landmarks.archivesBuilding;
    if (!inRect(c, r, b)) return false;
    const cv = getArchivesCanvas(b); if (!cv) return false;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
    if (r === b.y1 - 2 && (c === b.doorX0 - 1 || c === b.doorX1 + 1))
      drawBannerCloth(ctx, sx + 10, sy + 14, 12, 20, t, c * 0.7, "#4c2670", "#d9b266", "#f0d6ff");
    void nW; void sW; void wW; void eW;
    return true;
  }

  function drawArchivesDoorRelief(ctx, sx, sy, r, c, t, s) {
    const b = s && s.landmarks && s.landmarks.archivesBuilding;
    if (!b || r !== b.doorY || c < b.doorX0 || c > b.doorX1) return false;
    const mid = Math.floor((b.doorX0 + b.doorX1) / 2), p = osc(t, 2.8, c * 0.4);
    fr(ctx, "rgba(14,10,24,0.44)", sx, sy, T, 5); fr(ctx, "#3d3752", sx, sy + 5, T, 6); fr(ctx, "#6b6388", sx, sy + 5, T, 2);
    fr(ctx, "#c49650", sx + (c === b.doorX0 ? 4 : 0), sy + 11, T - (c === b.doorX0 || c === b.doorX1 ? 4 : 0), 2);
    if (c === mid) {
      fr(ctx, `rgba(244,202,118,${(0.24 + 0.14 * p).toFixed(2)})`, sx + 2, sy + 2, T - 4, T - 6);
      sprClean(ctx, "r7.ddoor_p_o", sx, sy - 6, T, T);
      drawGlow(ctx, sx + 16, sy + 10, 30, "244,196,112", 0.24 + 0.10 * p);
      drawGlow(ctx, sx + 16, sy + 4, 22, "188,122,255", 0.18 + 0.08 * p);
      drawChevron(ctx, sx, sy + 4, "N", t, "255,232,168", 0.2);
    } else fr(ctx, `rgba(182,130,245,${(0.14 + 0.08 * p).toFixed(2)})`, sx + 4, sy + 4, T - 8, 12);
    return true;
  }

  /* 3. ARCHES DE CRYPTES & PORTES DE DONJON (Z1, Z3, Z4, Z6) */
  function getCryptEntries(s) {
    if (!s || !s.landmarks) return [];
    const out = s.landmarks.cryptEntries ? s.landmarks.cryptEntries.slice() : [];
    if (s.passages) for (let i = 0; i < s.passages.length; i++)
      if (s.passages[i].id === "r_z6_to_z4_1") out.push({ x: s.passages[i].x, y: s.passages[i].y, dir: "S", style: "crypt" });
    return out;
  }

  function findCrypt(s, r, c, wall) {
    const list = getCryptEntries(s), d = wall ? 1 : 0;
    for (let i = 0; i < list.length; i++) {
      const ce = list[i];
      if (ce.dir === "W" && c === ce.x - d && r >= ce.y - 1 && r <= ce.y + 1) return ce;
      if (ce.dir === "E" && c === ce.x + d && r >= ce.y - 1 && r <= ce.y + 1) return ce;
      if (ce.dir === "N" && r === ce.y - d && c >= ce.x - 1 && c <= ce.x + 1) return ce;
      if (ce.dir === "S" && r === ce.y + d && c >= ce.x - 1 && c <= ce.x + 1) return ce;
    }
    return null;
  }

  function drawCryptArchWall(ctx, sx, sy, r, c, t, th, s) {
    const ce = findCrypt(s, r, c, true); if (!ce) return false;
    const p = osc(t, 2.5, c * 0.6 + r * 0.8), bf = Math.floor((t || 0) * 7 + c + r) & 7;
    fr(ctx, "#1b1829", sx, sy, T, T); spr(ctx, "r7.s_wall_b" + ((c + r) % 3), sx, sy, T, T); fr(ctx, "rgba(38,28,64,0.48)", sx, sy, T, T);
    if (ce.dir === "W" || ce.dir === "E") {
      const isW = ce.dir === "W", eX = isW ? sx + T - 10 : sx;
      if (r === ce.y) {
        fr(ctx, "#0b0816", eX, sy + 2, 10, T - 4); fr(ctx, "#584e78", eX + (isW ? -3 : 10), sy, 3, T);
        fr(ctx, "#8c72b8", eX + (isW ? 0 : 8), sy + 4, 2, T - 8);
        fr(ctx, `rgba(148,128,255,${(0.30 + 0.20 * p).toFixed(2)})`, eX + 2, sy + 6, 6, T - 12);
      } else {
        const bx = isW ? sx + 4 : sx + 12;
        fr(ctx, "#463e63", eX, sy, 10, T); fr(ctx, "#736996", eX + (isW ? 1 : 6), sy + 2, 3, T - 4);
        fr(ctx, "#c49650", eX + (isW ? 8 : 0), sy + (r < ce.y ? T - 3 : 0), 2, 3);
        sprClean(ctx, "r7.brazier_d_" + bf, bx, sy, 16, 30); drawGlow(ctx, bx + 8, sy + 10, 18, "178,122,255", 0.22 + 0.08 * p);
      }
    } else {
      const isN = ce.dir === "N";
      if (c === ce.x) {
        fr(ctx, "#0c0918", sx + 1, sy + (isN ? 10 : 0), T - 2, 22);
        fr(ctx, "#665c8a", sx, sy + (isN ? 4 : 20), T, 5); fr(ctx, "#b88948", sx + 4, sy + (isN ? 2 : 24), T - 8, 2);
        sprClean(ctx, (isN ? "r7.rune_arch_lit_" : "r7.rune_dots_lit_") + (Math.floor(t * 4) & 3), sx + 8, sy + (isN ? 8 : 4), 16, 16);
      } else {
        const bx = c < ce.x ? sx + 6 : sx + 10;
        fr(ctx, "#463e63", sx, sy, T, T); fr(ctx, "#736996", sx + (c < ce.x ? T - 8 : 0), sy + 2, 8, T - 4);
        fr(ctx, "#c49650", sx + (c < ce.x ? T - 2 : 0), sy + 4, 2, T - 8);
        sprClean(ctx, "r7.brazier_d_" + bf, bx, sy + 2, 16, 28); drawGlow(ctx, bx + 8, sy + 11, 18, "178,122,255", 0.22 + 0.08 * p);
      }
    }
    void th; return true;
  }

  function drawCryptPassage(ctx, sx, sy, r, c, t, th, s) {
    const ce = findCrypt(s, r, c, false); if (!ce) return false;
    const p = osc(t, 2.8, c * 0.5 + r * 0.7), isH = ce.dir === "W" || ce.dir === "E", isMid = isH ? r === ce.y : c === ce.x;
    fr(ctx, "rgba(12,8,24,0.48)", sx, sy, T, T);
    const g = isH
      ? ctx.createLinearGradient(ce.dir === "W" ? sx : sx + T, sy, ce.dir === "W" ? sx + T : sx, sy)
      : ctx.createLinearGradient(sx, ce.dir === "N" ? sy : sy + T, sx, ce.dir === "N" ? sy + T : sy);
    g.addColorStop(0, "rgba(14,10,28,0.88)"); g.addColorStop(0.55, `rgba(116,86,204,${(0.26 + 0.12 * p).toFixed(2)})`); g.addColorStop(1, "rgba(48,38,76,0.08)");
    ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T);
    if (isMid) {
      const k = ce.dir === "W" ? "r7.grate_p_o" : ce.dir === "E" ? "r7.grate_s_o" : ce.dir === "N" ? "r7.darch_p" : "r7.grate_p_o";
      sprClean(ctx, k, sx, sy, T, T);
      drawGlow(ctx, sx + (ce.dir === "W" ? 6 : ce.dir === "E" ? 26 : 16), sy + (ce.dir === "N" ? 8 : ce.dir === "S" ? 24 : 16), 24, "148,122,255", 0.22 + 0.10 * p);
      drawChevron(ctx, sx, sy, ce.dir, t, "196,178,255", isH ? 0.5 : 0.7);
    }
    void th; return true;
  }

  /* 4. Z8 — GRAND PORTAIL DU DONJON (ANTICAMBRE, BORNÉ r=0) */
  const getGate = s => (s && s.landmarks && s.landmarks.dungeonGate) || null;

  function drawSovereignGateWall(ctx, sx, sy, r, c, t, s) {
    const dg = getGate(s); if (!dg || r !== 0 || c < dg.x0 - 2 || c > dg.x1 + 2) return false;
    const p = osc(t, 2.2, c * 0.45), rf = Math.floor((t || 0) * 4.5) & 3, mid = Math.floor((dg.x0 + dg.x1) / 2);
    fr(ctx, "#161224", sx, sy, T, T);
    if (c < dg.x0 || c > dg.x1) {
      const inner = c === dg.x0 - 1 || c === dg.x1 + 1, isL = c === dg.x0 - 1;
      fr(ctx, inner ? "#382f54" : "#28223d", sx, sy, T, T); fr(ctx, "#5b4f82", sx + 2, sy + 4, T - 4, T - 6);
      fr(ctx, "#c89a4e", sx, sy + 1, T, 3); fr(ctx, "#f0d08a", sx, sy + 1, T, 1); fr(ctx, "#c89a4e", sx, sy + T - 3, T, 2);
      if (inner) {
        fr(ctx, `rgba(196,126,255,${(0.55 + 0.35 * p).toFixed(2)})`, isL ? sx + T - 5 : sx + 3, sy + 5, 2, T - 9);
        drawBannerCloth(ctx, isL ? sx + 6 : sx + 12, sy + 6, 13, 24, t, isL ? 0.2 : 1.7, "#521d7a", "#e8c470", "#f8dcff");
      } else {
        fr(ctx, "#7a6fa3", sx + 8, sy + 4, 16, T - 7); fr(ctx, "#32294a", sx + 12, sy + 5, 2, T - 9);
        fr(ctx, "#32294a", sx + 18, sy + 5, 2, T - 9); fr(ctx, "#e8c470", sx + 6, sy + 14, 20, 2);
      }
    } else {
      fr(ctx, "#261f3d", sx, sy, T, T); fr(ctx, "#4b3e72", sx, sy + 4, T, 16);
      fr(ctx, "#c89a4e", sx, sy, T, 3); fr(ctx, "#f5dc96", sx, sy + 1, T, 1); fr(ctx, "#c89a4e", sx, sy + 18, T, 3);
      fr(ctx, "#0b0718", sx, sy + 21, T, 11); fr(ctx, `rgba(176,102,255,${(0.28 + 0.16 * p).toFixed(2)})`, sx, sy + 22, T, 10);
      if (c === mid) {
        fr(ctx, "#3d275c", sx + 4, sy + 2, 24, 19); fr(ctx, "#f0d08a", sx + 4, sy + 2, 24, 2);
        sprClean(ctx, "r7.rune_wing_lit_" + rf, sx + 8, sy + 4, 16, 15);
        drawGlow(ctx, sx + 16, sy + 14, 22, "212,138,255", 0.25 + 0.12 * p);
      } else {
        fr(ctx, "#8a7bb8", c === dg.x0 ? sx + 4 : sx + 8, sy + 6, 20, 10);
        fr(ctx, "#d8a8ff", c === dg.x0 ? sx + 12 : sx + 16, sy + 9, 4, 4);
      }
    }
    return true;
  }

  function drawSovereignGatePassage(ctx, sx, sy, r, c, t, s) {
    const dg = getGate(s); if (!dg || r !== dg.y || c < dg.x0 || c > dg.x1) return false;
    const mid = Math.floor((dg.x0 + dg.x1) / 2), p = osc(t, 2.8, c * 0.6), wave = (t || 0) * 2.4;
    fr(ctx, "#140f24", sx, sy, T, T);
    if (c === dg.x0) sprClean(ctx, "r7.s_cgate_o", sx, sy, 14, T);
    if (c === dg.x1) sprClean(ctx, "r7.s_cgate_o", sx + 18, sy, 14, T);
    const vg = ctx.createLinearGradient(sx, sy, sx, sy + T);
    vg.addColorStop(0, `rgba(220,148,255,${(0.68 + 0.18 * p).toFixed(2)})`);
    vg.addColorStop(0.5, `rgba(148,74,238,${(0.50 + 0.16 * p).toFixed(2)})`);
    vg.addColorStop(1, "rgba(68,30,128,0.22)");
    ctx.fillStyle = vg; ctx.fillRect(sx + (c === dg.x0 ? 4 : 0), sy, T - (c === dg.x0 || c === dg.x1 ? 4 : 0), T);
    for (let i = 0; i < 3; i++) {
      const rx = sx + 5 + i * 10 + Math.sin(wave + i * 1.6 + c) * 1.5, ry = ((wave * 10 + i * 13 + c * 7) % (T + 10)) - 10;
      fr(ctx, "rgba(248,220,255,0.48)", rx, sy + Math.max(0, ry), 2, Math.min(10, T - Math.max(0, ry)));
    }
    fr(ctx, "#c89a4e", sx, sy + T - 3, T, 2);
    if (c === mid) { drawGlow(ctx, sx + 16, sy + 12, 34, "202,118,255", 0.30 + 0.12 * p); drawChevron(ctx, sx, sy + 2, "N", t, "255,232,168", 0.1); }
    return true;
  }

  function drawSovereignGateFlankBrazier(ctx, sx, sy, r, c, t, s) {
    const dg = getGate(s); if (!dg || r !== dg.y || (c !== dg.x0 - 1 && c !== dg.x1 + 1)) return;
    const bf = Math.floor((t || 0) * 8 + c * 2) & 7, p = osc(t, 3.2, c);
    drawShadow(ctx, sx + 16, sy + 26, 11, 4.2, 0.42);
    fr(ctx, "#231c36", sx + 6, sy + 18, 20, 9); fr(ctx, "#c89a4e", sx + 5, sy + 17, 22, 2); fr(ctx, "#594e7d", sx + 8, sy + 19, 16, 6);
    sprClean(ctx, "r7.brazier_d_" + bf, sx + 5, sy - 6, 22, 29); drawGlow(ctx, sx + 16, sy + 6, 26, "196,120,255", 0.26 + 0.10 * p);
  }

  /* 5. AMBIANCE : HALOS & BRAISES/POUSSIÈRES VIOLETTES */
  function drawBuildingsAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    const ctx = rc.ctx, s = rc.session, t = rc.t || 0, camX = rc.camX || 0, camY = rc.camY || 0, lm = s && s.landmarks;
    if (th === "ruines_cour" && lm && lm.archivesBuilding) {
      const b = lm.archivesBuilding, bx = b.x0 * T - camX, by = b.y0 * T - camY, pw = (b.x1 - b.x0 + 1) * T, p = osc(t, 2.1, 0.3);
      [26, 51, pw - 51, pw - 26].forEach((ox, i) => drawGlow(ctx, bx + ox, by + 160, 26, i & 1 ? "244,196,112" : "196,128,255", 0.18 + 0.08 * osc(t, 2.3, i * 0.9)));
      drawGlow(ctx, bx + pw * 0.5, by + 141, 24, "198,136,255", 0.20 + 0.09 * p);
      drawGlow(ctx, bx + pw * 0.5, by + 214, 48, "244,194,112", 0.18 + 0.08 * osc(t, 2.6, 1.1));
      for (let i = 0; i < 6; i++) {
        const l = (t * 0.28 + i * 0.167) % 1;
        fr(ctx, `rgba(${i & 1 ? "250,224,158" : "212,158,255"},${((1 - l) * 0.65).toFixed(2)})`, bx + 28 + i * 34 + Math.sin(l * 5 + i) * 7, by + 240 - l * 88, 2, 2);
      }
    }
    const crypts = getCryptEntries(s);
    for (let i = 0; i < crypts.length; i++) {
      const ce = crypts[i], cx = (ce.x + 0.5) * T - camX, cy = (ce.y + 0.5) * T - camY, p = osc(t, 2.4, i * 1.1);
      drawGlow(ctx, cx, cy, 42 + p * 6, "156,112,255", 0.18 + 0.08 * p);
      for (let k = 0; k < 2; k++) {
        const l = (t * 0.35 + k * 0.5 + i * 0.2) % 1;
        fr(ctx, `rgba(202,162,255,${((1 - l) * 0.6).toFixed(2)})`, cx - 8 + k * 16 + Math.sin(l * 4 + i) * 4, cy + 12 - l * 28, 2, 2);
      }
    }
    const dg = getGate(s);
    if (th === "ruines_antichambre" && dg) {
      const gx = (dg.x0 + dg.x1 + 1) * 0.5 * T - camX, gy = (dg.y + 0.35) * T - camY, p = osc(t, 2.0, 0.4);
      drawGlow(ctx, gx, gy + 12, 92 + p * 12, "188,108,255", 0.22 + 0.09 * p);
      drawGlow(ctx, gx, gy, 54, "245,204,122", 0.12 + 0.06 * osc(t, 2.9, 1.3));
      for (let i = 0; i < 8; i++) {
        const l = (t * 0.42 + i * 0.125) % 1;
        fr(ctx, `rgba(${i % 3 === 0 ? "252,226,154" : "222,148,255"},${((1 - l) * 0.85).toFixed(2)})`, gx + (i - 3.5) * 14 + Math.sin(l * 6 + i) * 5, gy + 38 - l * 48, 2, 2);
      }
    }
    if (EXT.drawAtmosphere) EXT.drawAtmosphere(rc, th);
  }

  /* 6. Z9 — SALLE DES ARCHIVES ANCIENNES (INTÉRIEUR & 2 PNJ) */
  const Z9_WOOD = ["r7.int_wood_0", "r7.int_wood_1", "r7.int_wood_2"], Z9_ST_B = ["r7.int_stone_b_0", "r7.int_stone_b_1", "r7.int_stone_b_2"], Z9_ST_G = Z9_WOOD;
  const Z10_FL = ["r7.rd_fg_0"], Z10_BS = ["r7.df_bs_0", "r7.df_bs_1", "r7.df_bs_2"], Z10_PT = ["r7.rd_fp_0"];
  const p9Key = (n, s, w, e) => (!n && !w ? "tl" : !n && !e ? "tr" : !s && !w ? "bl" : !s && !e ? "br" : !n ? "t" : !s ? "b" : !w ? "l" : !e ? "r" : "c");
  const carpetAt = (lm, r, c) => { if (!lm || !lm.carpets) return null; for (let i = 0; i < lm.carpets.length; i++) if (inRect(c, r, lm.carpets[i])) return lm.carpets[i]; return null; };

  function drawArchivesGroundTile(ctx, sx, sy, r, c, tile, s) {
    if (tile !== T_FLOOR && tile !== T_PATH) return false;
    const lm = s && s.landmarks, h = h2(r, c, 709);
    const eastBay = c >= 14 && c <= 19 && r >= 6 && r <= 17, swBay = c >= 3 && c <= 7 && r >= 14 && r <= 18;
    sprT(ctx, (eastBay ? Z9_ST_B : swBay ? Z9_ST_G : Z9_WOOD)[h % 3], sx, sy, eastBay ? "#393d50" : "#5e4330");
    if (!eastBay) { fr(ctx, "rgba(255,222,168,.06)", sx, sy + (r & 1 ? 6 : 14), T, 2); fr(ctx, "rgba(26,16,10,.2)", sx, sy + 15, T, 1); fr(ctx, "rgba(26,16,10,.18)", sx, sy + 31, T, 1); }
    else {
      fr(ctx, "rgba(42,36,68,.22)", sx, sy, T, T);
      if (c === 14) fr(ctx, "rgba(208,168,94,.34)", sx, sy, 2, T);
      if (r === 6 || r === 17) fr(ctx, "rgba(208,168,94,.3)", sx, r === 6 ? sy : sy + T - 2, T, 2);
    }
    const cp = carpetAt(lm, r, c);
    if (cp || tile === T_PATH) {
      const same = (rr, cc) => { const o = carpetAt(lm, rr, cc); return Boolean(o && (!cp || o.style === cp.style)) || (getC(s, rr, cc) === T_PATH && (!cp || cp.style === "violet_gold")); };
      const n = same(r - 1, c), sv = same(r + 1, c), w = same(r, c - 1), e = same(r, c + 1), sl = cp && cp.style === "slate_gold";
      fr(ctx, sl ? "#363c66" : "#5a2373", sx, sy, T, T);
      fr(ctx, (r + c) & 1 ? (sl ? "rgba(180,200,255,.04)" : "rgba(255,212,255,.04)") : "rgba(12,6,26,.09)", sx, sy, T, T);
      const gc = sl ? "#d4af64" : "#f0ca72", gd = "rgba(220,178,92,.48)";
      if (!n) { fr(ctx, gc, sx, sy + 1, T, 2); fr(ctx, gd, sx, sy + 4, T, 1); }
      if (!sv) { fr(ctx, gc, sx, sy + T - 3, T, 2); fr(ctx, gd, sx, sy + T - 5, T, 1); }
      if (!w) { fr(ctx, gc, sx + 1, sy, 2, T); fr(ctx, gd, sx + 4, sy, 1, T); }
      if (!e) { fr(ctx, gc, sx + T - 3, sy, 2, T); fr(ctx, gd, sx + T - 5, sy, 1, T); }
      if (tile === T_PATH && (c === 10 || c === 11) && r % 3 === 1 && r >= 7 && r <= 18) {
        const dx = c === 10 ? sx + T - 1 : sx + 1;
        fr(ctx, "rgba(244,206,118,.58)", dx - 2, sy + 12, 4, 8); fr(ctx, "rgba(228,178,255,.62)", dx - 1, sy + 14, 2, 4);
      }
      if (sl && c === 15 && r === 11) { ctx.save(); ctx.strokeStyle = "rgba(232,196,112,.48)"; ctx.lineWidth = 1.2; ctx.strokeRect(sx + 6, sy + 6, 20, 20); ctx.restore(); }
    }
    if (getC(s, r - 1, c) === T_WALL) { fr(ctx, "rgba(14,10,22,.38)", sx, sy, T, 6); fr(ctx, "rgba(14,10,22,.16)", sx, sy + 6, T, 5); }
    if (getC(s, r, c - 1) === T_WALL) fr(ctx, "rgba(14,10,22,.22)", sx, sy, 4, T);
    if (getC(s, r, c + 1) === T_WALL) fr(ctx, "rgba(14,10,22,.22)", sx + T - 4, sy, 4, T);
    return true;
  }

  function drawInteriorLancet(ctx, sx, sy, isTop, t, ph) {
    const p = osc(t, 1.9, ph);
    fr(ctx, "#1b1629", sx + 3, sy + (isTop ? 2 : 0), 26, isTop ? 30 : 26); fr(ctx, "#665e85", sx + 4, sy + (isTop ? 3 : 0), 24, isTop ? 29 : 24);
    const g = ctx.createLinearGradient(sx, sy + (isTop ? 6 : 0), sx, sy + (isTop ? 32 : 22));
    if (isTop) {
      g.addColorStop(0, "#d89cff"); g.addColorStop(0.55, "#9c62d8"); g.addColorStop(1, "#f2b862");
      ctx.save(); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx + 16, sy + 18, 10, Math.PI, 0); ctx.lineTo(sx + 26, sy + 32); ctx.lineTo(sx + 6, sy + 32); ctx.closePath(); ctx.fill();
      fr(ctx, "#231c33", sx + 15, sy + 8, 2, 24); fr(ctx, "#231c33", sx + 6, sy + 20, 20, 2); fr(ctx, `rgba(255,248,224,${(0.32 + 0.16 * p).toFixed(2)})`, sx + 9, sy + 13, 3, 18); ctx.restore();
    } else {
      g.addColorStop(0, "#efba68"); g.addColorStop(0.6, "#ffdea0"); g.addColorStop(1, "#fff2cf");
      ctx.fillStyle = g; ctx.fillRect(sx + 6, sy, 20, 22);
      fr(ctx, "#231c33", sx + 15, sy, 2, 22); fr(ctx, "#231c33", sx + 6, sy + 10, 20, 2);
      fr(ctx, "#c89a4e", sx + 2, sy + 22, 28, 3); fr(ctx, "#f5dc96", sx + 3, sy + 22, 26, 1);
      drawGlow(ctx, sx + 16, sy + 12, 26, "255,212,138", 0.20 + 0.08 * p);
    }
  }

  function drawArchivesInteriorWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    if (th !== "ruines_archives") return false;
    const s2W = s ? getC(s, r + 2, c) === T_WALL : sW, isN = r <= 2 && c >= 2 && c <= 19, pf = (isN || c <= 1 || c >= 20) ? "r7.int_swall_" : "r7.int_cwall_";
    fr(ctx, "#14101f", sx, sy, T, T);
    if (!sW) {
      sprT(ctx, pf + "b", sx, sy, "#2f2740"); fr(ctx, "rgba(48,30,74,.34)", sx, sy, T, T);
      fr(ctx, "#4a3328", sx, sy + 22, T, 10); fr(ctx, "#6b4b38", sx, sy + 22, T, 2); fr(ctx, "#c89a4e", sx, sy + 20, T, 2); fr(ctx, "#f0ce82", sx, sy + 20, T, 1);
      if (isN && r === 2) {
        if (c === 4 || c === 6 || c === 15 || c === 17) drawInteriorLancet(ctx, sx, sy, false, t, c * 0.6);
        else if (c === 10 || c === 11) { const rx = c === 10 ? sx + T : sx; fr(ctx, "#231b36", sx, sy, T, 22); fr(ctx, "#c89a4e", sx, sy + 19, T, 3); el(ctx, "#a868e8", rx, sy + 1, 14, 14); el(ctx, "#f6d88a", rx, sy + 1, 8, 8); }
        else if (c === 8 || c === 13) drawBannerCloth(ctx, sx + 9, sy + 2, 14, 26, t, c * 0.5, "#4c2270", "#e6c06e", "#f7dcff");
      }
      if (!wW || !eW) { fr(ctx, "#3d2a22", !wW ? sx : sx + T - 3, sy, 3, T); fr(ctx, "#c89a4e", !wW ? sx + 3 : sx + T - 4, sy, 1, T); }
    } else if (!s2W) {
      sprT(ctx, pf + "m", sx, sy, "#261f38"); fr(ctx, "rgba(38,24,62,.38)", sx, sy, T, T); fr(ctx, "#c89a4e", sx, sy, T, 2); fr(ctx, "#2d2038", sx, sy + 2, T, 3);
      if (isN && r === 1) {
        if (c === 4 || c === 6 || c === 15 || c === 17) drawInteriorLancet(ctx, sx, sy, true, t, c * 0.6);
        else if (c === 10 || c === 11) {
          const rx = c === 10 ? sx + T : sx;
          el(ctx, "#1b152a", rx, sy + 30, 18, 18); el(ctx, "#c89a4e", rx, sy + 30, 16, 16); el(ctx, "#9c5ee0", rx, sy + 30, 13, 13); el(ctx, "#ffdda0", rx, sy + 30, 7, 7);
          fr(ctx, "#241b36", rx - 1, sy + 14, 2, 18); fr(ctx, "#241b36", sx + (c === 10 ? 16 : 0), sy + 29, 16, 2);
          drawGlow(ctx, rx, sy + 28, 34, "222,158,255", 0.20 + 0.08 * osc(t, 2.0, 0.2));
        }
      }
    } else {
      sprT(ctx, pf + "t", sx, sy, "#171226"); fr(ctx, "rgba(14,10,24,.58)", sx, sy, T, T);
      if (!nW) fr(ctx, "#685c8a", sx, sy, T, 2);
      if (!wW) { fr(ctx, "#4a3e66", sx, sy, 3, T); fr(ctx, "#c89a4e", sx + 3, sy, 1, T); }
      if (!eW) { fr(ctx, "#4a3e66", sx + T - 3, sy, 3, T); fr(ctx, "#c89a4e", sx + T - 4, sy, 1, T); }
      if ((c === 1 || c === 20) && (r === 6 || r === 10 || r === 14)) drawBannerCloth(ctx, c === 1 ? sx + 14 : sx + 6, sy + 4, 12, 22, t, r * 0.4 + c, "#482269", "#dfb868", "#f3d9ff");
    }
    return true;
  }

  function drawArchivesBookshelf(ctx, sx, sy, r, c, bs) {
    const tall = bs.style === "tall_oak", oy = tall ? -12 : -2, h = tall ? 40 : 30, isL = c === bs.x0, isR = c === bs.x1, hS = h2(r, c, 313);
    drawShadow(ctx, sx + 16, sy + 28, 16, 5, 0.36); fr(ctx, "#231510", sx, sy + oy, T, h);
    if (!sprClean(ctx, (tall ? "r7.arch_shelf_o" : "r7.arch_shelf_m") + ((c - bs.x0) % 3), sx, sy + oy, T, h)) {
      fr(ctx, "#4a2e20", sx + 1, sy + oy + 2, T - 2, h - 4);
      const bk = ["#8c2d42", "#4e2d7d", "#2d527d", "#3d6b4a", "#b88a3c", "#6e2c59"];
      for (let row = 0; row < (tall ? 4 : 3); row++) {
        const ry = sy + oy + 5 + row * 8; fr(ctx, "#241611", sx + 2, ry, T - 4, 7); fr(ctx, "#6b442d", sx + 1, ry + 6, T - 2, 2);
        for (let bx = 3; bx < T - 4; bx += 4) { const bh = 5 + ((hS + bx + row) & 1); fr(ctx, bk[(hS + bx + row * 7) % 6], sx + bx, ry + 6 - bh, 3, bh); if ((bx + row) % 8 === 3) fr(ctx, "#e8c87a", sx + bx, ry + 3, 3, 1); }
      }
    }
    fr(ctx, "#5c3b28", sx, sy + oy, T, 3); fr(ctx, "#c89a4e", sx, sy + oy, T, 1);
    if (isL) { fr(ctx, "#3d2519", sx, sy + oy, 3, h); fr(ctx, "#c89a4e", sx + 1, sy + oy + 2, 1, h - 4); }
    if (isR) { fr(ctx, "#3d2519", sx + T - 3, sy + oy, 3, h); fr(ctx, "#c89a4e", sx + T - 2, sy + oy + 2, 1, h - 4); }
    fr(ctx, "#c89a4e", sx + (isL ? 2 : 0), sy + 26, T - (isL || isR ? 2 : 0), 2);
  }

  function drawArchivesScrollRack(ctx, sx, sy, r, c) {
    drawShadow(ctx, sx + 16, sy + 27, 13, 5, 0.34);
    fr(ctx, "#241712", sx + 3, sy - 4, 26, 31); fr(ctx, "#593927", sx + 4, sy - 3, 24, 29);
    fr(ctx, "#c89a4e", sx + 3, sy - 4, 26, 2); fr(ctx, "#c89a4e", sx + 3, sy + 25, 26, 2);
    const cols = ["#f2dfb6", "#e3c993", "#edd6a4", "#d9b880"];
    for (let row = 0; row < 3; row++) {
      const ry = sy + row * 9; fr(ctx, "#261812", sx + 6, ry, 20, 7); fr(ctx, "#734a33", sx + 5, ry + 7, 22, 2);
      for (let i = 0; i < 4; i++) { fr(ctx, cols[(row * 3 + i + r + c) & 3], sx + 7 + i * 5, ry + 1, 4, 5); fr(ctx, i & 1 ? "#7d3ca8" : "#c89a4e", sx + 8 + i * 5, ry + 3, 2, 1); }
    }
  }

  function drawArchivesTable(ctx, sx, sy, r, c, tb, t) {
    const isT = r === tb.y0, isB = r === tb.y1, isL = c === tb.x0, isR = c === tb.x1, tx = c - tb.x0, ty = r - tb.y0, p = osc(t, 2.3, c * 0.7 + r);
    const isClk = tb.kind === "clockwork_table", isMap = tb.kind === "map_table";
    drawShadow(ctx, sx + 16, sy + (isB ? 27 : 20), 16, isB ? 6 : 4, 0.32);
    sprT(ctx, isClk ? "r7.arch_table_o" : isMap ? "r7.int_table_dark" : "r7.int_table_wood", sx, sy, isMap ? "#3b2c38" : "#5e3c28");
    fr(ctx, isClk ? "rgba(69,58,79,.72)" : isMap ? "rgba(69,48,66,.70)" : "rgba(110,71,47,.62)", sx, sy, T, T);
    fr(ctx, isClk ? "rgba(102,85,115,.55)" : isMap ? "rgba(92,66,87,.52)" : "rgba(138,92,62,.48)", sx + (isL ? 2 : 0), sy + (isT ? 2 : 0), T - (isL ? 2 : 0) - (isR ? 2 : 0), T - (isT ? 2 : 0) - (isB ? 6 : 0));
    if (isT) fr(ctx, "#c89a4e", sx + (isL ? 1 : 0), sy, T - (isL ? 1 : 0) - (isR ? 1 : 0), 2);
    if (isL) fr(ctx, "#3d2518", sx, sy, 2, T); if (isR) fr(ctx, "#3d2518", sx + T - 2, sy, 2, T);
    if (isB) {
      fr(ctx, "#331f15", sx, sy + T - 7, T, 7); fr(ctx, "#c89a4e", sx + (isL ? 1 : 0), sy + T - 7, T - (isL ? 1 : 0) - (isR ? 1 : 0), 2);
      if (isL) fr(ctx, "#21140e", sx + 3, sy + T - 4, 5, 5); if (isR) fr(ctx, "#21140e", sx + T - 8, sy + T - 4, 5, 5);
    }
    if (tb.kind === "reading_table") {
      if (!tx && !ty) { sprClean(ctx, "r7.int_scroll_a", sx + 4, sy + 6, 16, 16); fr(ctx, "#8c2d42", sx + 18, sy + 10, 10, 12); fr(ctx, "#f0ce82", sx + 18, sy + 14, 10, 1); }
      else if (tx === 1 && !ty) { fr(ctx, "#c89a4e", sx + 11, sy + 14, 8, 5); fr(ctx, "#402c1e", sx + 14, sy + 8, 2, 7); el(ctx, "#ffe494", sx + 15, sy + 7, 4, 4); el(ctx, "#fffbe0", sx + 15, sy + 6, 2, 2); drawGlow(ctx, sx + 15, sy + 8, 18, "255,204,116", 0.24 + 0.08 * p); }
      else if (!tx && ty === 1) { fr(ctx, "#fcf2d4", sx + 8, sy + 6, 18, 14); fr(ctx, "#6b4730", sx + 16, sy + 6, 2, 14); fr(ctx, "#4e3422", sx + 10, sy + 9, 5, 1); fr(ctx, "#4e3422", sx + 19, sy + 11, 5, 1); }
      else { fr(ctx, "#2e354d", sx + 6, sy + 10, 10, 12); fr(ctx, "#e8c87a", sx + 18, sy + 12, 5, 5); fr(ctx, "#ffffff", sx + 22, sy + 6, 2, 8); }
    } else if (isMap) {
      const pL = isL ? 4 : 0, pR = isR ? 4 : 0, pT = isT ? 5 : 0, pB = isB ? 8 : 0;
      const mw = T - pL - pR, mh = T - pT - pB;
      if (isL) fr(ctx, "#523524", sx + pL - 2, sy + pT - (isT ? 2 : 0), 2, mh + (isT ? 2 : 0) + (isB ? 2 : 0));
      if (isR) fr(ctx, "#523524", sx + T - pR, sy + pT - (isT ? 2 : 0), 2, mh + (isT ? 2 : 0) + (isB ? 2 : 0));
      if (isT) fr(ctx, "#523524", sx + pL, sy + pT - 2, mw, 2);
      if (isB) fr(ctx, "#523524", sx + pL, sy + T - pB, mw, 2);
      fr(ctx, "#d8bc86", sx + pL, sy + pT, mw, mh);
      fr(ctx, "#ecd6a8", sx + pL + (isL ? 1 : 0), sy + pT + (isT ? 1 : 0), Math.max(0, mw - (isL ? 1 : 0) - (isR ? 1 : 0)), Math.max(0, mh - (isT ? 1 : 0) - (isB ? 1 : 0)));
      if (!ty && !tx) {
        fr(ctx, "#7fa0ba", sx + 6, sy + 9, 18, 14); fr(ctx, "#b8a074", sx + 12, sy + 12, 12, 8);
        el(ctx, "#c89a4e", sx + 22, sy + 15, 2, 2); fr(ctx, "#6b4730", sx + 6, sy + 8, 22, 1);
      } else if (!ty && tx === 1) {
        fr(ctx, "#7fa0ba", sx + 2, sy + 19, 28, 7); fr(ctx, "#c2aa7c", sx + 4, sy + 9, 24, 12);
        fr(ctx, "#5c4a36", sx + 9, sy + 13, 3, 2); fr(ctx, "#5c4a36", sx + 14, sy + 11, 4, 2); fr(ctx, "#5c4a36", sx + 20, sy + 13, 3, 2);
        fr(ctx, "#7e3ca8", sx + 6, sy + 17, 22, 2);
      } else if (!ty && tx === 2) {
        fr(ctx, "#c2aa7c", sx + 2, sy + 8, 26, 15); fr(ctx, "#7e3ca8", sx + 2, sy + 17, 16, 2);
        el(ctx, "#8c2d42", sx + 20, sy + 15, 4, 4); el(ctx, "#f0ce82", sx + 20, sy + 15, 2, 2);
        fr(ctx, "#5c3b28", sx + 2, sy + 22, 26, 2);
      } else if (!ty && tx === 3) {
        el(ctx, "#c89a4e", sx + 16, sy + 14, 6, 6); el(ctx, "#d8f0ff", sx + 16, sy + 14, 3.5, 3.5);
        fr(ctx, "#5c3b28", sx + 5, sy + 21, 14, 2);
      } else if (ty === 1 && !tx) {
        el(ctx, "#c89a4e", sx + 16, sy + 12, 7, 7); el(ctx, "#f4e0b4", sx + 16, sy + 12, 4.5, 4.5);
        fr(ctx, "#a8384a", sx + 15, sy + 6, 2, 6); fr(ctx, "#2e354d", sx + 15, sy + 12, 2, 5); fr(ctx, "#5c4a36", sx + 11, sy + 11, 10, 2);
      } else if (ty === 1 && tx === 1) {
        fr(ctx, "#7fa0ba", sx + 2, sy + 2, 18, 12); fr(ctx, "#8c6d46", sx + 12, sy + 8, 18, 8);
        fr(ctx, "#c89a4e", sx + 6, sy + 17, 20, 2);
      } else if (ty === 1 && tx === 2) {
        fr(ctx, "#8c6d46", sx + 2, sy + 6, 22, 10); fr(ctx, "#a8384a", sx + 14, sy + 10, 3, 3);
        fr(ctx, "#5c4a36", sx + 6, sy + 16, 16, 1);
      } else if (ty === 1 && tx === 3) sprClean(ctx, "r7.int_scroll_b", sx + 6, sy + 4, 16, 16);
    } else if (isClk) {
      if (!tx && !ty) { fr(ctx, "#e6d2a4", sx + 5, sy + 6, 22, 20); fr(ctx, "#2c4c7d", sx + 7, sy + 8, 18, 16); fr(ctx, "#e6f2ff", sx + 9, sy + 11, 14, 1); fr(ctx, "#e6f2ff", sx + 9, sy + 15, 10, 1); }
      else if (tx >= 1 && !ty) {
        const big = tx === 1, n = big ? 8 : 6, rr = big ? 10 : 8, ox = big ? sx + 16 : sx + 13, oy = big ? sy + 16 : sy + 18;
        ctx.save(); ctx.translate(ox, oy); ctx.rotate((t || 0) * (big ? 1.4 : -1.9));
        el(ctx, big ? "#d4a654" : "#b87c42", 0, 0, rr, rr);
        for (let i = 0; i < n; i++) { const a = i * (6.2832 / n); fr(ctx, big ? "#f0ce82" : "#e8b472", Math.cos(a) * (rr - 1) - 2, Math.sin(a) * (rr - 1) - 2, 4, 4); }
        el(ctx, "#2b201a", 0, 0, big ? 4 : 3, big ? 4 : 3); ctx.restore();
        if (big) drawGlow(ctx, ox, oy, 16, "238,196,112", 0.16);
      } else if (tx === 1 && ty === 1) { el(ctx, "#3a2952", sx + 16, sy + 12, 8, 6); el(ctx, "#b46cff", sx + 16, sy + 10, 5, 7); el(ctx, "#f5dcff", sx + 15, sy + 8, 2, 3); drawGlow(ctx, sx + 16, sy + 11, 20, "196,120,255", 0.28 + 0.12 * p); }
      else if (!tx && ty === 1) { fr(ctx, "#9aa4c2", sx + 8, sy + 10, 14, 3); fr(ctx, "#d4a654", sx + 6, sy + 8, 5, 7); }
      else { fr(ctx, "#b86b3a", sx + 8, sy + 6, 8, 12); fr(ctx, "#e6a468", sx + 10, sy + 8, 4, 8); fr(ctx, "#c89a4e", sx + 18, sy + 12, 6, 4); }
    }
  }

  function drawArchivesLectern(ctx, sx, sy, t, ph) {
    drawShadow(ctx, sx + 16, sy + 28, 10, 4.2, 0.36);
    fr(ctx, "#261812", sx + 11, sy + 14, 10, 14); fr(ctx, "#5c3b28", sx + 12, sy + 14, 8, 12); fr(ctx, "#c89a4e", sx + 9, sy + 25, 14, 3); fr(ctx, "#c89a4e", sx + 12, sy + 18, 8, 1);
    fr(ctx, "#3b2419", sx + 5, sy + 4, 22, 13); fr(ctx, "#682d85", sx + 7, sy + 6, 18, 9); fr(ctx, "#fcf2d4", sx + 9, sy + 5, 14, 9); fr(ctx, "#6e4e35", sx + 15, sy + 5, 2, 9);
    fr(ctx, "#7e3ca8", sx + 11, sy + 8, 3, 1); fr(ctx, "#7e3ca8", sx + 18, sy + 10, 3, 1); drawGlow(ctx, sx + 16, sy + 9, 14, "250,224,158", 0.16 + 0.08 * osc(t, 2.2, ph));
  }

  function drawArchivesExitDoor(ctx, sx, sy, r, c, t) {
    const p = osc(t, 2.6, c * 0.4), ox = c === 10 ? 2 : 0;
    fr(ctx, "#171124", sx, sy, T, T); fr(ctx, "#4a3022", sx + ox, sy + 4, T - 2, 22); fr(ctx, "#c89a4e", sx + ox, sy + 2, T - 2, 3);
    const sg = ctx.createLinearGradient(sx, sy + 6, sx, sy + T);
    sg.addColorStop(0, `rgba(255,228,158,${(0.45 + 0.18 * p).toFixed(2)})`); sg.addColorStop(1, "rgba(182,130,245,.22)");
    ctx.fillStyle = sg; ctx.fillRect(sx + (c === 10 ? 4 : 0), sy + 5, T - 4, T - 7);
    fr(ctx, "#e6c06e", sx + (c === 10 ? 2 : T - 4), sy + 2, 2, T - 2);
    if (c === 10) { drawGlow(ctx, sx + T, sy + 16, 40, "250,214,132", 0.22 + 0.10 * p); drawChevron(ctx, sx + 16, sy + 2, "S", t, "255,238,176", 0.2); }
    void r; return true;
  }

  /* 7. Z10 — SALLE DU SOUVERAIN DÉCHU (TRÔNE SCULPTÉ & AUTEL BOSS UNIFIÉ) */
  let _throneCache = null;

  function drawThroneGroundTile(ctx, sx, sy, r, c, tile, s) {
    if (tile !== T_FLOOR && tile !== T_PATH && tile !== T_ALTAR) return false;
    const h = h2(r, c, 977), dais = r >= 4 && r <= 6 && c >= 12 && c <= 19;
    const dx = c + 0.5 - 15.5, dy = r + 0.5 - 13.5, dist = Math.hypot(dx, dy);
    if (tile === T_PATH) {
      sprT(ctx, Z10_PT[h % Z10_PT.length], sx, sy, "#473763"); fr(ctx, "rgba(96,38,148,.46)", sx, sy, T, T);
      if (getC(s, r, c - 1) !== T_PATH) { fr(ctx, "#d8b060", sx + 1, sy, 2, T); fr(ctx, "rgba(244,218,148,.48)", sx + 5, sy, 1, T); }
      if (getC(s, r, c + 1) !== T_PATH) { fr(ctx, "#d8b060", sx + T - 3, sy, 2, T); fr(ctx, "rgba(244,218,148,.48)", sx + T - 6, sy, 1, T); }
      if (c === 15 && r >= 18 && r <= 29 && r % 3 === 0) { fr(ctx, "rgba(232,192,104,.46)", sx + 10, sy + 10, 12, 12); fr(ctx, "rgba(188,122,255,.56)", sx + 13, sy + 13, 6, 6); }
      if (c === 15 && r >= 7 && r <= 29) fr(ctx, "rgba(188,122,255,.22)", sx + 15, sy, 2, T);
    } else {
      const alt = ((r + c) & 1) ? Z10_BS : Z10_FL;
      sprT(ctx, alt[h % alt.length], sx, sy, "#2f2a42");
      fr(ctx, dais ? "rgba(64,34,98,.48)" : (((r + c) & 1) ? "rgba(38,24,68,.38)" : "rgba(56,36,92,.36)"), sx, sy, T, T);
    }
    if (dais) {
      if (r === 6) { fr(ctx, "#c89a4e", sx, sy + T - 4, T, 2); fr(ctx, "#140e24", sx, sy + T - 2, T, 2); }
      if (c === 12) fr(ctx, "#c89a4e", sx + 1, sy, 2, T); if (c === 19) fr(ctx, "#c89a4e", sx + T - 3, sy, 2, T);
      if (c >= 14 && c <= 17 && r >= 5) fr(ctx, "rgba(116,32,128,.42)", sx, sy, T, T);
    }
    if (dist > 3.9 && dist < 9.4 && r >= 6) {
      if (Math.abs(dist - 8.55) < 0.28 || Math.abs(dist - 4.35) < 0.24) fr(ctx, "rgba(232,196,112,.34)", sx, sy, T, T);
      else if (Math.abs(dist - 6.35) < 0.16) fr(ctx, "rgba(188,122,255,.26)", sx, sy, T, T);
      if (Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) < 0.09 && dist > 4.4 && dist < 8.4) fr(ctx, "rgba(232,196,112,.22)", sx + 12, sy + 12, 8, 8);
    }
    if (getC(s, r - 1, c) === T_WALL) { fr(ctx, "rgba(10,8,20,.48)", sx, sy, T, 7); fr(ctx, "rgba(10,8,20,.2)", sx, sy + 7, T, 4); }
    return true;
  }

  function getThroneCanvas(th) {
    if (!th || typeof document === "undefined") return null;
    const w = (th.x1 - th.x0 + 1) * T, h = (th.y1 - th.y0 + 1) * T, sig = `${th.x0},${th.y0},${th.x1},${th.y1}`;
    if (_throneCache && _throneCache.sig === sig) return _throneCache.canvas;
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null; o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5);
    fr(o, "#161126", 8, h - 22, w - 16, 22); fr(o, "#322a4a", 12, h - 20, w - 24, 18); fr(o, "#c89a4e", 8, h - 22, w - 16, 2); fr(o, "#c89a4e", 14, h - 10, w - 28, 2);
    fr(o, "#4c1b66", cx - 22, h - 32, 44, 32); fr(o, "#6e268c", cx - 18, h - 32, 36, 32); fr(o, "#e6c06e", cx - 22, h - 32, 2, 32); fr(o, "#e6c06e", cx + 20, h - 32, 2, 32);
    fr(o, "#141021", cx - 34, 10, 68, h - 30); fr(o, "#383052", cx - 30, 14, 60, h - 34); fr(o, "#544975", cx - 26, 18, 52, h - 38);
    [-34, -22, 16, 28].forEach((ox, i) => { const sh = i === 1 || i === 2 ? 2 : 12; fr(o, "#231d36", cx + ox, sh, 8, h - 24 - sh); fr(o, "#7d72a3", cx + ox + 1, sh + 2, 3, h - 28 - sh); fr(o, "#e6c06e", cx + ox + 2, sh - 4, 4, 5); });
    fr(o, "#261f3a", cx - 12, 2, 24, 16); fr(o, "#e6c06e", cx - 12, 10, 24, 3);
    [-10, -4, 2, 8].forEach((ox, i) => fr(o, "#f5dc96", cx + ox, i === 1 || i === 2 ? 1 : 4, 4, i === 1 || i === 2 ? 9 : 6));
    el(o, "#a85cf5", cx, 8, 4, 4); el(o, "#f5dcff", cx - 1, 7, 1.5, 1.5);
    fr(o, "#3d124a", cx - 18, 22, 36, 38); fr(o, "#6e1f6e", cx - 14, 25, 28, 32); fr(o, "#96338c", cx - 9, 28, 18, 24);
    fr(o, "#e6c06e", cx - 18, 22, 36, 2); fr(o, "#e6c06e", cx - 4, 34, 8, 8); fr(o, "#c478ff", cx - 2, 36, 4, 4);
    fr(o, "#211b33", cx - 26, 52, 52, 20); fr(o, "#6e1f6e", cx - 18, 54, 36, 12);
    fr(o, "#e6c06e", cx - 26, 50, 10, 4); fr(o, "#e6c06e", cx + 16, 50, 10, 4); fr(o, "#c89a4e", cx - 24, 62, 6, 6); fr(o, "#c89a4e", cx + 18, 62, 6, 6);
    _throneCache = { sig, canvas: cv }; return cv;
  }

  function drawThroneDecals(ctx, sx, sy, r, c, t, s) {
    const lm = s && s.landmarks; if (!lm) return;
    if (lm.throne && inRect(c, r, lm.throne)) {
      const th = lm.throne, cv = getThroneCanvas(th);
      if (cv) ctx.drawImage(cv, (c - th.x0) * T, (r - th.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
      if (r === th.y0 && (c === th.x0 || c === th.x1)) drawBannerCloth(ctx, c === th.x0 ? sx + 4 : sx + 14, sy + 16, 14, 36, t, c * 0.7, "#42165c", "#e6c06e", "#f3d4ff");
      if (r === th.y0 + 1 && c === th.x0 + 1) drawGlow(ctx, sx + T, sy + 10, 38, "188,112,255", 0.20 + 0.10 * osc(t, 1.8, 0.5));
    }
    if (lm.pillars) for (let i = 0; i < lm.pillars.length; i++) if (lm.pillars[i].x === c && lm.pillars[i].y === r) { fr(ctx, "#c89a4e", sx + 6, sy + 26, 20, 2); fr(ctx, `rgba(212,158,255,${(0.32 + 0.2 * osc(t, 2, i * 0.8)).toFixed(2)})`, sx + 10, sy + 28, 12, 2); }
    if (lm.braziers) for (let i = 0; i < lm.braziers.length; i++) if (lm.braziers[i].x === c && lm.braziers[i].y === r) { fr(ctx, "#c89a4e", sx + 5, sy + 24, 22, 2); fr(ctx, "#231c36", sx + 6, sy + 26, 20, 3); drawGlow(ctx, sx + 16, sy + 16, 28, "196,118,255", 0.22 + 0.10 * osc(t, 3, i * 0.65)); }
  }

  function drawUnifiedBossAltar(ctx, sx, sy, t, ex) {
    const alive = !ex || ex.bossAlive !== false, cx = sx + 16, cy = sy + 16, p = osc(t, 2.2, 0.3), f = Math.floor((t || 0) * 5) & 3;
    ctx.save(); el(ctx, "rgba(10,6,22,.62)", cx, cy + 4, 60, 43); el(ctx, alive ? "rgba(74,28,128,.34)" : "rgba(38,30,58,.28)", cx, cy + 2, 54, 38);
    ctx.strokeStyle = alive ? `rgba(232,196,112,${(0.62 + 0.24 * p).toFixed(2)})` : "rgba(142,130,172,.36)"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 52, 37, 0, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? `rgba(196,126,255,${(0.55 + 0.25 * p).toFixed(2)})` : "rgba(116,104,148,.28)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 46, 32, 0, 0, 6.2832); ctx.stroke();
    const a1 = (t || 0) * (alive ? 0.36 : 0.08), a2 = -(t || 0) * (alive ? 0.62 : 0.10);
    for (let i = 0; i < 12; i++) { const a = a1 + i * 0.5236, rx = cx + Math.cos(a) * 49, ry = cy + 2 + Math.sin(a) * 34.5; fr(ctx, alive ? (i & 1 ? "#f5dc96" : "#dba8ff") : "#8478a6", rx - 2, ry - 2, 4, 4); if (alive && i % 3 === 0) fr(ctx, "#ffffff", rx - 1, ry - 1, 2, 2); }
    ctx.strokeStyle = alive ? `rgba(222,162,255,${(0.76 + 0.20 * p).toFixed(2)})` : "rgba(130,118,162,.34)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy + 2, 31, 22, 0, 0, 6.2832); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = a2 + i * 0.7854; fr(ctx, alive ? "#f5dc96" : "#706691", cx + Math.cos(a) * 31 - 2, cy + Math.sin(a) * 22, 3, 3); }
    spr(ctx, (alive ? "r7.rune_dpa_" : "r7.rune_dp_") + f, sx, sy, T, T);
    ctx.save(); ctx.translate(cx, cy + 2); ctx.scale(1, 0.72); ctx.rotate((t || 0) * (alive ? 0.55 : 0.05));
    ctx.strokeStyle = alive ? "#f5dc96" : "rgba(150,140,180,.45)"; ctx.lineWidth = 1.8;
    for (let s = 0; s < 2; s++) { ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = s * 1.0472 + i * 2.0944; i ? ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18) : ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); } ctx.closePath(); ctx.stroke(); }
    el(ctx, alive ? "#d48cff" : "#5e5478", 0, 0, 6, 6); el(ctx, alive ? "#fff5d6" : "#968cb0", 0, 0, 2.5, 2.5); ctx.restore();
    if (alive) {
      drawGlow(ctx, cx, cy, 68, "186,104,255", 0.24 + 0.10 * p); drawGlow(ctx, cx, cy, 34, "245,204,118", 0.20 + 0.08 * p);
      for (let i = 0; i < 4; i++) {
        const oa = (t || 0) * 1.15 + i * 1.5708, ox = cx + Math.cos(oa) * 38, oy = cy - 4 + Math.sin(oa) * 24 + Math.sin((t || 0) * 3 + i) * 3;
        drawGlow(ctx, ox, oy, 14, "222,158,255", 0.26);
        ctx.fillStyle = "#e6c06e"; ctx.beginPath(); ctx.moveTo(ox, oy - 7); ctx.lineTo(ox + 4, oy); ctx.lineTo(ox, oy + 7); ctx.lineTo(ox - 4, oy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#f7dcff"; ctx.beginPath(); ctx.moveTo(ox, oy - 4); ctx.lineTo(ox + 2, oy); ctx.lineTo(ox, oy + 4); ctx.lineTo(ox - 2, oy); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore(); return true;
  }

  function drawArchivesAndThroneAtmosphere(rc, th) {
    const ctx = rc.ctx, s = rc.session, t = rc.t || 0, cx = rc.camX || 0, cy = rc.camY || 0;
    if (th === "ruines_archives") {
      ctx.save();
      [4, 6, 15, 17].forEach((col, i) => {
        const lx = (col + 0.5) * T - cx, ly = 2.6 * T - cy, bg = ctx.createLinearGradient(lx, ly, lx + 26, ly + 170);
        bg.addColorStop(0, `rgba(255,222,148,${(0.15 + 0.05 * osc(t, 1.5, i * 0.9)).toFixed(2)})`); bg.addColorStop(0.65, "rgba(214,162,255,.07)"); bg.addColorStop(1, "rgba(255,220,148,0)");
        ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(lx - 10, ly); ctx.lineTo(lx + 10, ly); ctx.lineTo(lx + 42, ly + 170); ctx.lineTo(lx - 2, ly + 170); ctx.closePath(); ctx.fill();
      });
      drawGlow(ctx, 11 * T - cx, 2.2 * T - cy + 56, 86, "245,204,132", 0.10 + 0.04 * osc(t, 1.8, 0));
      for (let i = 0; i < 12; i++) { const l = (t * 0.16 + i * 0.083) % 1; fr(ctx, `rgba(255,236,178,${(Math.sin(l * Math.PI) * 0.62).toFixed(2)})`, ((i * 53 + 96) % 520) + T * 2 - cx + Math.sin(t + i) * 8, 4 * T + l * 13 * T - cy, 2, 2); }
      ctx.restore();
    } else if (th === "ruines_trone") {
      const alive = !(s && s.bossEntity && s.bossEntity.defeated), tx = 16 * T - cx, ty = 5.2 * T - cy, p = osc(t, 1.6, 0.2);
      drawGlow(ctx, tx, ty, 130 + p * 16, "182,102,255", alive ? 0.18 + 0.07 * p : 0.10); drawGlow(ctx, tx, ty - 14, 72, "244,202,118", alive ? 0.14 + 0.06 * p : 0.08);
      if (alive) drawGlow(ctx, 15.5 * T - cx, 13.5 * T - cy, 110, "198,118,255", 0.10 + 0.05 * p);
      for (let i = 0; i < 18; i++) { const l = (t * (0.24 + (i % 3) * 0.05) + i * 0.056) % 1; fr(ctx, `rgba(${i % 3 === 0 ? "252,222,148" : "216,154,255"},${(Math.sin(l * Math.PI) * 0.8).toFixed(2)})`, 7 * T + ((i * 67) % (18 * T)) + Math.sin(l * 6 + i) * 12 - cx, 26 * T - l * 21 * T - cy, 2, 2); }
    }
  }

  /* 8. BRANCHEMENT DES HOOKS EXT (C2) & EXPORTS */
  EXT.drawGroundTile = (ctx, sx, sy, r, c, tile, nb, rc, th) => {
    const s = rc && rc.session; void nb;
    if (th === "ruines_archives") return drawArchivesGroundTile(ctx, sx, sy, r, c, tile, s);
    if (th === "ruines_trone") return drawThroneGroundTile(ctx, sx, sy, r, c, tile, s);
    return false;
  };
  EXT.drawGroundDecal = (ctx, sx, sy, r, c, tile, rc, th) => {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks; void tile;
    if (th === "ruines_archives" && lm) {
      if (lm.bookshelves) for (let i = 0; i < lm.bookshelves.length; i++) if (inRect(c, r, lm.bookshelves[i])) drawArchivesBookshelf(ctx, sx, sy, r, c, lm.bookshelves[i]);
      if (lm.scrollRacks) for (let i = 0; i < lm.scrollRacks.length; i++) if (lm.scrollRacks[i].x === c && lm.scrollRacks[i].y === r) drawArchivesScrollRack(ctx, sx, sy, r, c);
      if (lm.tables) for (let i = 0; i < lm.tables.length; i++) if (inRect(c, r, lm.tables[i])) drawArchivesTable(ctx, sx, sy, r, c, lm.tables[i], t);
      if (lm.lecterns) for (let i = 0; i < lm.lecterns.length; i++) if (lm.lecterns[i].x === c && lm.lecterns[i].y === r) drawArchivesLectern(ctx, sx, sy, t, i * 0.9);
    } else if (th === "ruines_trone") drawThroneDecals(ctx, sx, sy, r, c, t, s);
  };
  EXT.drawWallTile = drawArchivesInteriorWall;
  EXT.drawReliefTile = (ctx, sx, sy, r, c, tile, rc, th, ex) => {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (th === "ruines_archives" && tile === T_PASSAGE) return drawArchivesExitDoor(ctx, sx, sy, r, c, t, s);
    if (th === "ruines_trone" && tile === T_ALTAR) return drawUnifiedBossAltar(ctx, sx, sy, t, ex);
    if (th === "ruines_trone" && tile === T_PASSAGE) {
      fr(ctx, "rgba(18,12,32,0.72)", sx, sy, T, T); fr(ctx, "#d8b060", sx, sy + 2, T, 2);
      drawGlow(ctx, sx + 16, sy + 16, 26, "202,126,255", 0.22 + 0.08 * osc(t, 2.4, 0.2));
      drawChevron(ctx, sx, sy + 2, "S", t, "255,232,168", 0.2); return true;
    }
    return false;
  };
  EXT.drawAtmosphere = drawArchivesAndThroneAtmosphere;

  WE._ruinesBldgHelpers = {
    VERSION: "V8.0-v77g", EXT, inRect, fr, el, drawChevron, drawBannerCloth, drawRuinesNpc,
    getArchivesCanvas, drawArchivesWall, drawArchivesDoorRelief,
    getCryptEntries, findCrypt, drawCryptArchWall, drawCryptPassage,
    getGate, drawSovereignGateWall, drawSovereignGatePassage, drawSovereignGateFlankBrazier,
    drawArchivesGroundTile, drawArchivesInteriorWall, drawArchivesBookshelf, drawArchivesScrollRack,
    drawArchivesTable, drawArchivesLectern, drawArchivesExitDoor,
    drawThroneGroundTile, getThroneCanvas, drawUnifiedBossAltar
  };
  WE.RUINES_BUILDINGS = {
    VERSION: "V8.0-v77g",
    drawGroundTile: (ctx, sx, sy, r, c, tile, nb, rc, th) => Boolean(EXT.drawGroundTile && EXT.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)),
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
      const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
      if (EXT.drawGroundDecal) EXT.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
      if (th === "ruines_antichambre") drawSovereignGateFlankBrazier(ctx, sx, sy, r, c, t, s);
      if (lm && lm.npcSpots) for (let i = 0; i < lm.npcSpots.length; i++) if (lm.npcSpots[i].x === c && lm.npcSpots[i].y === r) drawRuinesNpc(ctx, sx, sy, lm.npcSpots[i], t);
      return false;
    },
    drawWallTile: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) =>
      Boolean((EXT.drawWallTile && EXT.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) ||
        drawArchivesWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) ||
        drawSovereignGateWall(ctx, sx, sy, r, c, t, s) || drawCryptArchWall(ctx, sx, sy, r, c, t, th, s)),
    drawWallCanopy: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => Boolean(EXT.drawWallCanopy && EXT.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)),
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
      const s = rc && rc.session, t = (rc && rc.t) || 0;
      if (EXT.drawReliefTile && EXT.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex)) return true;
      if (tile === T_PASSAGE) return (th === "ruines_cour" && drawArchivesDoorRelief(ctx, sx, sy, r, c, t, s)) || (th === "ruines_antichambre" && drawSovereignGatePassage(ctx, sx, sy, r, c, t, s)) || drawCryptPassage(ctx, sx, sy, r, c, t, th, s);
      return false;
    },
    drawAtmosphere: drawBuildingsAtmosphere
  };
})();
