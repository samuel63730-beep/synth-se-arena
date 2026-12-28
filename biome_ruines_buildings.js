/* BIOME 7 — RUINES OUBLIÉES : STRUCTURES EXTÉRIEURES & PORTAILS (v77f — C1)
   Z1 Pavillon des Archives extérieur (cache hors-écran + PNJ Veilleur Kael),
   arches de cryptes (Z1/Z3/Z4/Z6), Z8 Grand Portail du Donjon (borné r=0). */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._ruinesRenderHelpers;
  if (!RH) return;

  const T = WE.TILE_PX || 32, T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc } = RH;
  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const el = (ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), rx, ry, 0, 0, 6.2832); ctx.fill(); };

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

  /* 6. EXPORTS C1 & HOOKS EXT POUR C2 (v77g) */
  WE._ruinesBldgHelpers = {
    VERSION: "V8.0-v77f", EXT, inRect, fr, el, drawChevron, drawBannerCloth, drawRuinesNpc,
    getArchivesCanvas, drawArchivesWall, drawArchivesDoorRelief,
    getCryptEntries, findCrypt, drawCryptArchWall, drawCryptPassage,
    getGate, drawSovereignGateWall, drawSovereignGatePassage, drawSovereignGateFlankBrazier
  };
  WE.RUINES_BUILDINGS = {
    VERSION: "V8.0-v77f",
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
