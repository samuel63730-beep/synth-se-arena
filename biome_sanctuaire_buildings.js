/* BIOME 8 — SANCTUAIRE ASTRAL : BÂTIMENTS BLEU NUIT & OR (v79d)
   Z1 Temple de l'Observatoire ext. (+ Héraut Caelum), arches astrales / voûtes (Z1, Z3, Z4, Z6),
   Z9 Grand Portail Solaire (borné r=0), Z10 Observatoire intérieur, Z11 Cœur d'Éther (Boss). */
(() => {
  "use strict";
  const WE = (window._WE = window._WE || {});
  const RH = WE._sanctuaireRenderHelpers;
  if (!RH) return;

  const T = (window.MapEngine && window.MapEngine.CONSTANTS && window.MapEngine.CONSTANTS.TILE_PX) || 32, T_PASSAGE = WE.T_PASSAGE !== undefined ? WE.T_PASSAGE : 9;
  const T_PATH = WE.T_PATH !== undefined ? WE.T_PATH : 1, T_WALL = WE.T_WALL !== undefined ? WE.T_WALL : 2;
  const T_HAZARD = WE.T_HAZARD !== undefined ? WE.T_HAZARD : 4, T_BRIDGE = WE.T_BRIDGE !== undefined ? WE.T_BRIDGE : 5, T_ALTAR = WE.T_ALTAR !== undefined ? WE.T_ALTAR : 7;
  const { spr, sprClean, ready, drawGlow, drawShadow, osc } = RH;
  const inRect = (c, r, b) => Boolean(b && c >= b.x0 && c <= b.x1 && r >= b.y0 && r <= b.y1);
  const fr = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const el = (ctx, col, cx, cy, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(Math.round(cx), Math.round(cy), Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, 6.2832); ctx.fill(); };
  const star4 = (ctx, cx, cy, rad, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(cx - rad), Math.round(cy - 0.6), Math.round(rad * 2), 1.4);
    ctx.fillRect(Math.round(cx - 0.6), Math.round(cy - rad), 1.4, Math.round(rad * 2));
  };

  // Hooks d'extension internes pour C2 (v78g : Z10 Observatoire intérieur + Z11 Cœur d'Éther Boss)
  const EXT = {
    drawGroundTile: null, drawGroundDecal: null, drawWallTile: null,
    drawWallCanopy: null, drawReliefTile: null, drawAtmosphere: null, drawNpc: null
  };

  /* 1. UTILITAIRES : CHEVRON, BANNIÈRE SOLAIRE, HÉRAUT CAELUM (Z1) */
  function drawChevron(ctx, sx, sy, dir, t, rgb, ph) {
    const p = osc(t, 3.4, ph || 0), mv = Math.sin((t || 0) * 3.8 + (ph || 0)) * 1.3;
    ctx.save();
    ctx.strokeStyle = `rgba(${rgb || "255,238,176"},${(0.70 + 0.28 * p).toFixed(2)})`;
    ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    if (dir === "N") { ctx.moveTo(sx + 10, sy + 20 + mv); ctx.lineTo(sx + 16, sy + 13 + mv); ctx.lineTo(sx + 22, sy + 20 + mv); }
    else if (dir === "S") { ctx.moveTo(sx + 10, sy + 12 - mv); ctx.lineTo(sx + 16, sy + 19 - mv); ctx.lineTo(sx + 22, sy + 12 - mv); }
    else if (dir === "W") { ctx.moveTo(sx + 20 + mv, sy + 10); ctx.lineTo(sx + 13 + mv, sy + 16); ctx.lineTo(sx + 20 + mv, sy + 22); }
    else { ctx.moveTo(sx + 12 - mv, sy + 10); ctx.lineTo(sx + 19 - mv, sy + 16); ctx.lineTo(sx + 12 - mv, sy + 22); }
    ctx.stroke();
    ctx.restore();
  }

  function drawBannerCloth(ctx, x, y, w, h, t, ph, pri, trim, emb, maxY) {
    const w1 = Math.sin((t || 0) * 2.5 + (ph || 0)) * 1.2, w2 = Math.sin((t || 0) * 2.5 + (ph || 0) + 1.1) * 1.8;
    const bot = maxY !== undefined ? Math.min(y + h, maxY) : y + h;
    const mid = Math.min(y + h * 0.62, bot - 3);
    fr(ctx, "#3c3252", x - 1, y - 1, w + 2, 2);
    fr(ctx, trim || "#e8c468", x - 2, y - 1, 2, 2); fr(ctx, trim || "#e8c468", x + w, y - 1, 2, 2);
    ctx.save(); ctx.fillStyle = pri || "#2b56a8";
    ctx.beginPath();
    ctx.moveTo(x, y + 1); ctx.lineTo(x + w, y + 1);
    ctx.lineTo(x + w + w1, mid); ctx.lineTo(x + w + w2, bot);
    ctx.lineTo(x + w * 0.5 + w2 * 0.7, bot - 4); ctx.lineTo(x + w2, bot); ctx.lineTo(x + w1, mid);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = trim || "#e8c468"; ctx.lineWidth = 1; ctx.stroke();
    star4(ctx, x + w * 0.5 + w1 * 0.4, y + (bot - y) * 0.42, 2.8, emb || "#fff1b8");
    ctx.restore();
  }

  function drawSanctuaireNpc(ctx, sx, sy, npc, t) {
    if (!npc) return;
    if (npc.role !== "herald" && EXT.drawNpc && EXT.drawNpc(ctx, sx, sy, npc, t)) return;
    const ph = npc.x * 1.6 + npc.y * 0.8, bob = Math.sin((t || 0) * 2.4 + ph) > 0.38 ? -1 : 0, p = osc(t, 2.5, ph);
    const ex = npc.dir === "right" ? 1 : npc.dir === "left" ? -1 : 0;
    const x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.34);
    const f = (c, ox, oy, w, h) => fr(ctx, c, x + ox, y + oy, w, h);
    // Héraut Caelum (Z1) : robe ivoire-azur brodée d'or, étole solaire, diadème & sceptre astral
    f("#31426b", 3, 25, 5, 5); f("#31426b", 12, 25, 5, 5);
    f("#dfe9fa", 2, 12, 16, 14); f("#f7f4eb", 4, 13, 12, 12);
    f("#2f68ba", 7, 13, 6, 12); f("#6db8ff", 9, 13, 2, 11);
    f("#e0b858", 2, 11, 16, 2); f("#fff0b5", 8, 11, 4, 2);
    f("#e0b858", 3, 24, 14, 2); f("#d9a944", 1, 12, 3, 6); f("#d9a944", 16, 12, 3, 6);
    f("#243f75", 2, 20, 16, 2); f("#f5cf6e", 8, 20, 4, 2);
    f("#f2d5be", 5, 4, 10, 8); f("#1e2644", 6 + ex, 7, 2, 2); f("#1e2644", 12 + ex, 7, 2, 2);
    f("#d99a94", 5, 9, 2, 1); f("#d99a94", 13, 9, 2, 1);
    f("#f2e4c2", 4, 0, 12, 5); f("#fff4d8", 5, 1, 10, 3);
    f("#d4c094", 3, 3, 2, 6); f("#d4c094", 15, 3, 2, 6);
    f("#e8be5a", 4, 3, 12, 2); f("#82d4ff", 9, 1, 2, 3);
    // Sceptre d'aube doré avec cristal azur-or animé
    const sw = Math.round(Math.sin((t || 0) * 2.0) * 0.5);
    f("#c89e48", 18, 6, 2, 23); f("#f5d982", 17, 4, 4, 2);
    f("#3a69b8", 17 + sw, 0, 4, 5); f(p > 0.45 ? "#fff6c8" : "#96e0ff", 18 + sw, 1, 2, 3);
    drawGlow(ctx, x + 19 + sw, y + 3, 13, p > 0.5 ? "255,232,148" : "138,214,255", 0.22 + 0.10 * p);
  }

  /* 2. Z1 — TEMPLE DE L'OBSERVATOIRE EXTÉRIEUR (CACHE HORS-ÉCRAN 7×7 = 224×224) */
  let _obsCache = null;

  function drawStarWindow(o, x, y, w, h) {
    fr(o, "#0e1734", x - 2, y + 4, w + 4, h - 2);
    fr(o, "#f5d378", x - 1, y + 3, w + 2, h - 2);
    fr(o, "#fff4c4", x - 2, y + h, w + 4, 2);
    fr(o, "#c99c38", x - 2, y + h + 2, w + 4, 1);
    o.save();
    o.fillStyle = "#0e1734";
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 + 1, Math.PI, 0);
    o.lineTo(x + w + 1, y + h); o.lineTo(x - 1, y + h); o.closePath(); o.fill();
    const g = o.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#7dd4ff"); g.addColorStop(0.45, "#265cb2"); g.addColorStop(0.82, "#f0c86e"); g.addColorStop(1, "#fff4c4");
    o.fillStyle = g;
    o.beginPath(); o.arc(x + w * 0.5, y + w * 0.5, w * 0.5 - 1, Math.PI, 0);
    o.lineTo(x + w - 1, y + h - 1); o.lineTo(x + 1, y + h - 1); o.closePath(); o.fill();
    fr(o, "#f5d378", x + Math.floor(w * 0.5) - 1, y + 2, 2, h - 2);
    fr(o, "#f5d378", x + 1, y + Math.floor(h * 0.54), w - 2, 2);
    star4(o, x + w * 0.5, y + 10, 3.2, "#fffbe0");
    fr(o, "rgba(255,252,232,0.52)", x + 3, y + 7, 2, h - 13);
    o.restore();
  }

  function drawGoldColumn(o, x, y, w, h) {
    // Chapiteau en or brillant
    fr(o, "#a87e28", x - 2, y - 2, w + 4, 5);
    fr(o, "#f5d378", x - 2, y - 1, w + 4, 3);
    fr(o, "#fff4c4", x - 1, y - 1, w + 2, 1);
    // Fût bleu nuit cannelé à reflet azur
    fr(o, "#162448", x, y + 3, w, h - 9);
    fr(o, "#22376a", x + 1, y + 3, w - 2, h - 9);
    for (let fx = 3; fx < w - 2; fx += 4) fr(o, "#0d1630", x + fx, y + 4, 1, h - 11);
    fr(o, "#4d73b8", x + 1, y + 3, 2, h - 10);
    // Bague médiane & base dorées
    fr(o, "#f5d378", x - 1, y + Math.floor(h * 0.52), w + 2, 2);
    fr(o, "#fff4c4", x - 1, y + Math.floor(h * 0.52), w + 2, 1);
    fr(o, "#f5d378", x - 1, y + h - 7, w + 2, 2);
    fr(o, "#a87e28", x - 2, y + h - 5, w + 4, 4);
    fr(o, "#fff4c4", x - 2, y + h - 5, w + 4, 1);
    fr(o, "#0d1630", x - 3, y + h - 2, w + 6, 2);
  }

  function getObservatoryCanvas(b) {
    if (!b || typeof document === "undefined") return null;
    const w = (b.x1 - b.x0 + 1) * T, h = (b.y1 - b.y0 + 1) * T;
    const rdy = ready("s8.cf_s_0");
    const sig = `v79d,${b.x0},${b.y0},${b.x1},${b.y1},${rdy ? 1 : 0}`;
    if (_obsCache && _obsCache.sig === sig) return _obsCache.canvas;

    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const o = cv.getContext("2d"); if (!o) return null; o.imageSmoothingEnabled = false;
    const cx = Math.floor(w * 0.5), rBot = 104, eY = 108, fTop = eY + 14;

    // 1. Maçonnerie pierre céleste bleu nuit & saphir profond (strictement contenue dans 224×224)
    fr(o, "#162344", 0, rBot, w, h - rBot);
    for (let ty = rBot; ty < h; ty += 32) for (let tx = 0; tx < w; tx += 32) {
      const ki = ((tx / 32 | 0) + (ty / 32 | 0)) & 3;
      if (!spr(o, "s8.cf_s_" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? "#1d2e58" : "#18274c", tx, ty, 32, 32);
    }
    fr(o, "rgba(14,24,56,0.52)", 0, rBot, w, h - rBot);
    fr(o, "rgba(125,211,252,0.08)", 0, rBot, w, 14);
    for (let ry = rBot + 12; ry < h; ry += 12) fr(o, "rgba(6,10,26,0.42)", 0, ry, w, 1);
    for (let ry = rBot + 12; ry < h; ry += 24) for (let sx = 12; sx < w; sx += 28) fr(o, "rgba(6,10,26,0.34)", sx, ry, 1, 12);

    // 2. Toit-terrasse bleu nuit cosmique à double corniche dorée
    fr(o, "#0f1b38", 0, 28, w, rBot - 24);
    for (let ty = 32; ty < rBot; ty += 32) for (let tx = 0; tx < w; tx += 32) {
      const ki = ((tx / 32 | 0) + (ty / 32 | 0)) & 3;
      if (!spr(o, "s8.cf_s_" + ki, tx, ty, 32, 32)) fr(o, ki & 1 ? "#182b56" : "#122146", tx, ty, 32, 32);
    }
    fr(o, "rgba(10,18,44,0.58)", 0, 28, w, rBot - 24);
    for (let ry = 36; ry < rBot - 4; ry += 8) {
      fr(o, ry % 16 === 0 ? "rgba(125,211,252,0.16)" : "rgba(6,10,26,0.38)", 4, ry, w - 8, 2);
      for (let sx = (ry % 16 === 0 ? 12 : 4); sx < w - 8; sx += 16) fr(o, "rgba(6,10,26,0.42)", sx, ry, 1, 8);
    }
    fr(o, "#c99c38", 0, 28, w, 3); fr(o, "#f5d378", 0, 28, w, 2); fr(o, "#fff4c4", 0, 28, w, 1);
    fr(o, "#0e1734", 0, rBot - 4, w, 4); fr(o, "#c99c38", 0, rBot - 3, w, 3); fr(o, "#f5d378", 0, rBot - 2, w, 2); fr(o, "#fff4c4", 0, rBot - 1, w, 1);

    // 3. Coupole astrale bleu nuit → azur lumineux, méridiens dorés, tambour bleu nuit & astrolabe
    const dW = 114, dH = 62, dB = 90;
    o.save();
    o.fillStyle = "#0a1332"; o.beginPath(); o.ellipse(cx, dB, dW * 0.5 + 4, dH + 2, 0, Math.PI, 0); o.fill();
    const dg = o.createRadialGradient(cx - 20, dB - 36, 8, cx, dB - 12, 70);
    dg.addColorStop(0, "#6dd0ff"); dg.addColorStop(0.40, "#265cb2"); dg.addColorStop(0.80, "#132456"); dg.addColorStop(1, "#0a1332");
    o.fillStyle = dg; o.beginPath(); o.ellipse(cx, dB, dW * 0.5, dH, 0, Math.PI, 0); o.fill();
    // Étoiles fines incrustées dans le verre de la coupole
    [[-26, -24], [-10, -40], [18, -32], [30, -16], [4, -18], [-34, -12]].forEach(([dx, dy], idx) => {
      star4(o, cx + dx, dB + dy, idx % 2 === 0 ? 2.4 : 1.6, "rgba(255,248,210,0.88)");
    });
    // Méridiens dorés
    [-0.78, -0.45, -0.15, 0.15, 0.45, 0.78].forEach(f => {
      o.strokeStyle = Math.abs(f) < 0.2 ? "#fff0b5" : "#f5d378";
      o.lineWidth = Math.abs(f) < 0.2 ? 2.4 : 1.6;
      o.beginPath(); o.moveTo(cx, dB - dH);
      o.quadraticCurveTo(cx + f * dW * 0.62, dB - dH * 0.56, cx + f * dW * 0.49, dB); o.stroke();
    });
    // Anneau équatorial d'astrolabe
    o.strokeStyle = "#f5d378"; o.lineWidth = 1.6;
    o.beginPath(); o.ellipse(cx, dB - 20, dW * 0.47, 8, 0, 0.15, Math.PI - 0.15); o.stroke();
    // Tambour de la coupole bleu nuit à double filet or & lucarnes cyan-or
    fr(o, "#1a2a52", cx - dW * 0.5 - 4, dB - 2, dW + 8, 12);
    fr(o, "#e8c058", cx - dW * 0.5 - 5, dB - 3, dW + 10, 3);
    fr(o, "#fff4c4", cx - dW * 0.5 - 5, dB - 3, dW + 10, 1);
    fr(o, "#e8c058", cx - dW * 0.5 - 5, dB + 9, dW + 10, 2);
    [-34, -12, 10, 32].forEach(dx => {
      fr(o, "#0d1632", cx + dx - 3, dB + 1, 6, 7);
      fr(o, dx === -12 || dx === 10 ? "#ffe99a" : "#7dd4ff", cx + dx - 2, dB + 2, 4, 5);
    });
    // Pinacle & flèche lumineuse (y >= 4, strictement dans le canvas 224×224)
    fr(o, "#f5d378", cx - 9, dB - dH - 3, 18, 4);
    fr(o, "#fff4c4", cx - 2, dB - dH - 21, 4, 18);
    el(o, "#3a84e8", cx, dB - dH - 22, 6, 6);
    el(o, "#fff6c8", cx - 1, dB - dH - 23, 3, 3);
    o.restore();

    // 4. Tourelles/lucarnes latérales bleu nuit & or + frise étoilée + soubassement
    [22, w - 42].forEach(lx => {
      fr(o, "#111c3c", lx - 2, 48, 22, 22); fr(o, "#223668", lx, 50, 18, 18);
      fr(o, "#f5d378", lx - 2, 48, 22, 2); fr(o, "#fff4c4", lx - 2, 48, 22, 1);
      fr(o, "#f5d378", lx - 1, 68, 20, 2);
      fr(o, "#7dd4ff", lx + 4, 54, 10, 10); fr(o, "#f5d378", lx + 8, 54, 2, 10);
      fr(o, "#f5d378", lx + 4, 58, 10, 2);
      star4(o, lx + 9, 57, 2.0, "#fffbe0");
    });
    fr(o, "#14234a", 0, eY, w, 12); fr(o, "#f5d378", 0, eY + 11, w, 2); fr(o, "#fff4c4", 0, eY + 11, w, 1); fr(o, "#a87e28", 0, eY + 13, w, 1);
    for (let gx = 10; gx < w - 10; gx += 16) {
      fr(o, "#f5d378", gx, eY + 2, 9, 7);
      fr(o, gx % 32 === 10 ? "#7dd4ff" : "#fff2bd", gx + 2, eY + 4, 5, 3);
    }
    fr(o, "#121d3b", 0, h - 18, w, 18); fr(o, "#223462", 0, h - 16, w, 13);
    fr(o, "#e8c058", 0, h - 18, w, 2); fr(o, "#fff4c4", 0, h - 18, w, 1);
    fr(o, "#0a1026", 0, h - 3, w, 3);

    // 5. 4 grands vitraux étoilés & 4 colonnes cannelées bleu nuit & or
    drawStarWindow(o, 18, fTop + 14, 16, 44); drawStarWindow(o, 44, fTop + 18, 14, 38);
    drawStarWindow(o, w - 58, fTop + 18, 14, 38); drawStarWindow(o, w - 34, fTop + 14, 16, 44);
    [2, 62, w - 74, w - 14].forEach(colX => drawGoldColumn(o, colX, fTop - 2, 12, h - fTop));

    // 6. Avant-corps central saphir sombre, rosace solaire & grande porte double alignée sur doorX0..doorX1
    const pX0 = (b.doorX0 - b.x0) * T, pW = (b.doorX1 - b.doorX0 + 1) * T, pCx = pX0 + pW * 0.5;
    fr(o, "#1c2f5c", pX0 + 6, fTop + 1, pW - 12, h - fTop - 1);
    fr(o, "rgba(125,211,252,0.08)", pX0 + 8, fTop + 1, pW - 16, 28);
    fr(o, "#e8c058", pX0 + 5, fTop + 1, 2, h - fTop - 1);
    fr(o, "#e8c058", pX0 + pW - 7, fTop + 1, 2, h - fTop - 1);
    el(o, "#0e1734", pCx, fTop + 18, 13, 13);
    el(o, "#f5d378", pCx, fTop + 18, 11, 11);
    el(o, "#2c74d8", pCx, fTop + 18, 9, 9);
    el(o, "#fff4c4", pCx, fTop + 18, 4.8, 4.8);
    star4(o, pCx, fTop + 18, 9, "#f5d378");

    const dX = pX0 + 18, dW2 = pW - 36, dY = fTop + 34, dH2 = h - dY;
    const arc = (col, pad) => {
      o.fillStyle = col; o.beginPath();
      o.arc(pCx, dY + 18, dW2 * 0.5 + pad, Math.PI, 0);
      o.lineTo(dX + dW2 + pad, h); o.lineTo(dX - pad, h); o.closePath(); o.fill();
    };
    o.save();
    arc("#0e1734", 8); arc("#f5d378", 4); arc("#fff4c4", 1);
    const ig = o.createLinearGradient(pCx, dY + 4, pCx, h);
    ig.addColorStop(0, "#7dd4ff"); ig.addColorStop(0.50, "#2f74d8"); ig.addColorStop(1, "#ffe89e");
    arc(ig, -1);
    // Battants double-porte entrouverts bleu nuit profond moulurés d'or
    fr(o, "#111e42", dX + 1, dY + 12, 16, dH2 - 12);
    fr(o, "#203a76", dX + 3, dY + 14, 12, dH2 - 16);
    fr(o, "#f5d378", dX + 3, dY + 14, 12, 2); fr(o, "#f5d378", dX + 3, dY + dH2 - 6, 12, 2);
    fr(o, "#fff4c4", dX + 13, dY + Math.floor(dH2 * 0.55), 3, 6);
    fr(o, "#111e42", dX + dW2 - 17, dY + 12, 16, dH2 - 12);
    fr(o, "#203a76", dX + dW2 - 15, dY + 14, 12, dH2 - 16);
    fr(o, "#f5d378", dX + dW2 - 15, dY + 14, 12, 2); fr(o, "#f5d378", dX + dW2 - 15, dY + dH2 - 6, 12, 2);
    fr(o, "#fff4c4", dX + dW2 - 16, dY + Math.floor(dH2 * 0.55), 3, 6);
    fr(o, "#f5d378", pCx - 4, dY - 6, 8, 9); star4(o, pCx, dY - 2, 3, "#fffdf0");
    o.restore();

    _obsCache = { sig, canvas: cv };
    return cv;
  }

  function drawObservatoryWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) {
    if (th !== "sanctuaire_colonnes") return false;
    const b = s && s.landmarks && s.landmarks.observatoryBuilding;
    if (!inRect(c, r, b)) return false;
    const cv = getObservatoryCanvas(b); if (!cv) return false;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(cv, (c - b.x0) * T, (r - b.y0) * T, T, T, Math.round(sx), Math.round(sy), T, T);
    // Bannières solaires bleu nuit & or animées flanquant l'entrée sur la façade (r = b.y1 - 2)
    if (r === b.y1 - 2 && (c === b.doorX0 - 1 || c === b.doorX1 + 1)) {
      drawBannerCloth(ctx, sx + 10, sy + 12, 12, 20, t, c * 0.8, "#193678", "#f5d378", "#fff6d2");
    }
    // Astrolabe doré animé subtil sur la pointe de la coupole (centre x, r = b.y0)
    if (r === b.y0 && c === Math.floor((b.x0 + b.x1) * 0.5)) {
      const p = osc(t, 2.2, 0.4), ang = (t || 0) * 0.85;
      const cx = sx + 16, cy = sy + 6;
      ctx.save();
      ctx.strokeStyle = `rgba(255,232,148,${(0.55 + 0.30 * p).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(cx, cy, 10, 3.6, ang, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy, 10, 3.6, -ang * 0.7, 0, 6.2832); ctx.stroke();
      star4(ctx, cx, cy, 3.5 + p * 1.4, "#fffbe0");
      ctx.restore();
    }
    void nW; void sW; void wW; void eW;
    return true;
  }

  function drawObservatoryDoorRelief(ctx, sx, sy, r, c, t, s) {
    const b = s && s.landmarks && s.landmarks.observatoryBuilding;
    if (!b || r !== b.doorY || c < b.doorX0 || c > b.doorX1) return false;
    const mid = Math.floor((b.doorX0 + b.doorX1) / 2), p = osc(t, 2.6, c * 0.4);
    fr(ctx, "rgba(10,16,42,0.52)", sx, sy, T, 4);
    fr(ctx, "#1b2c54", sx, sy + 4, T, 7); fr(ctx, "#2b4276", sx, sy + 4, T, 2);
    fr(ctx, "#f5d378", sx + (c === b.doorX0 ? 4 : 0), sy + 11, T - (c === b.doorX0 || c === b.doorX1 ? 4 : 0), 2);
    fr(ctx, "#fff4c4", sx + (c === b.doorX0 ? 4 : 0), sy + 11, T - (c === b.doorX0 || c === b.doorX1 ? 4 : 0), 1);
    if (c === mid) {
      fr(ctx, `rgba(255,226,138,${(0.28 + 0.14 * p).toFixed(2)})`, sx + 2, sy + 2, T - 4, T - 6);
      drawGlow(ctx, sx + 16, sy + 11, 32, "255,226,138", 0.28 + 0.10 * p);
      drawGlow(ctx, sx + 16, sy + 5, 22, "128,208,255", 0.24 + 0.08 * p);
      drawChevron(ctx, sx, sy + 4, "N", t, "255,244,196", 0.2);
    } else {
      fr(ctx, `rgba(125,211,252,${(0.16 + 0.10 * p).toFixed(2)})`, sx + 4, sy + 4, T - 8, 12);
    }
    return true;
  }

  /* 3. ARCHES ASTRALES & ENTRÉES DE VOÛTES (Z1, Z3, Z4, Z6) */
  function getVaultEntries(s) {
    if (!s || !s.landmarks) return [];
    const out = Array.isArray(s.landmarks.vaultEntries) ? s.landmarks.vaultEntries.slice() : [];
    if (Array.isArray(s.passages)) {
      for (let i = 0; i < s.passages.length; i++) {
        if (s.passages[i].id === "s_z6_to_z4_1") {
          out.push({ x: s.passages[i].x, y: s.passages[i].y, dir: "S", style: "astral_vault" });
        }
      }
    }
    return out;
  }

  function findVault(s, r, c, wall) {
    const list = getVaultEntries(s), d = wall ? 1 : 0;
    for (let i = 0; i < list.length; i++) {
      const ve = list[i];
      if (ve.dir === "W" && c === ve.x - d && r >= ve.y - 1 && r <= ve.y + 1) return ve;
      if (ve.dir === "E" && c === ve.x + d && r >= ve.y - 1 && r <= ve.y + 1) return ve;
      if (ve.dir === "N" && r === ve.y - d && c >= ve.x - 1 && c <= ve.x + 1) return ve;
      if (ve.dir === "S" && r === ve.y + d && c >= ve.x - 1 && c <= ve.x + 1) return ve;
    }
    return null;
  }

  function drawVaultArchWall(ctx, sx, sy, r, c, t, th, s) {
    const ve = findVault(s, r, c, true); if (!ve) return false;
    const p = osc(t, 2.4, c * 0.5 + r * 0.7), bf = Math.floor((t || 0) * 6 + c + r) & 3;
    const of = Math.floor((t || 0) * 3.5 + c) & 3;
    fr(ctx, "#23305e", sx, sy, T, T);
    if (!spr(ctx, "s8.marble_v_c", sx, sy, T, T)) fr(ctx, "#304278", sx, sy, T, T);
    fr(ctx, "rgba(28,44,96,0.34)", sx, sy, T, T);
    // Sur r=0, strictement borné dans [sy, sy+T]
    if (ve.dir === "W" || ve.dir === "E") {
      const isW = ve.dir === "W", eX = isW ? sx + T - 10 : sx;
      if (r === ve.y) {
        fr(ctx, "#101a38", eX, sy + 2, 10, T - 4);
        fr(ctx, "#e8c468", eX + (isW ? -2 : 10), sy, 2, T);
        fr(ctx, `rgba(132,208,255,${(0.38 + 0.24 * p).toFixed(2)})`, eX + 2, sy + 4, 6, T - 8);
        fr(ctx, `rgba(255,232,148,${(0.28 + 0.18 * p).toFixed(2)})`, eX + 4, sy + 8, 2, T - 16);
      } else {
        const bx = isW ? sx + 4 : sx + 12;
        fr(ctx, "#465a96", eX, sy, 10, T);
        fr(ctx, "#e8c468", eX + (isW ? 8 : 0), sy + (r < ve.y ? T - 3 : 0), 2, 3);
        fr(ctx, "#35467a", bx + 2, sy + 18, 12, 8); fr(ctx, "#e8c468", bx + 1, sy + 17, 14, 2);
        if (!sprClean(ctx, "s8.braz_vb_" + bf, bx, sy + 4, 16, 16)) el(ctx, "#86d6ff", bx + 8, sy + 11, 5, 5);
        sprClean(ctx, "s8.orb_vb_" + of, bx + 2, sy + (r < ve.y ? 2 : 0), 12, 12);
        drawGlow(ctx, bx + 8, sy + 11, 16, "148,214,255", 0.24 + 0.08 * p);
      }
    } else {
      const isN = ve.dir === "N";
      if (c === ve.x) {
        fr(ctx, "#101a38", sx + 1, sy + (isN ? 8 : 0), T - 2, 22);
        fr(ctx, "#586fae", sx, sy + (isN ? 3 : 20), T, 5);
        fr(ctx, "#e8c468", sx + 3, sy + (isN ? 2 : 24), T - 6, 2);
        if (!sprClean(ctx, "s8.alc_vb_" + bf, sx + 8, sy + (isN ? 4 : 2), 16, 26)) {
          fr(ctx, `rgba(148,216,255,${(0.4 + 0.2 * p).toFixed(2)})`, sx + 10, sy + (isN ? 10 : 4), 12, 16);
        }
      } else {
        const bx = c < ve.x ? sx + 6 : sx + 10;
        fr(ctx, "#465a96", sx, sy, T, T);
        fr(ctx, "#6f86c8", sx + (c < ve.x ? T - 8 : 0), sy + 2, 8, T - 4);
        fr(ctx, "#e8c468", sx + (c < ve.x ? T - 2 : 0), sy + 2, 2, T - 4);
        fr(ctx, "#35467a", bx + 2, sy + 18, 12, 9); fr(ctx, "#e8c468", bx + 1, sy + 17, 14, 2);
        if (!sprClean(ctx, "s8.braz_vg_" + bf, bx, sy + 4, 16, 16)) el(ctx, "#ffe69e", bx + 8, sy + 11, 5, 5);
        if (r > 0) drawGlow(ctx, bx + 8, sy + 11, 16, "255,222,138", 0.22 + 0.08 * p);
      }
    }
    void th;
    return true;
  }

  function drawVaultPassage(ctx, sx, sy, r, c, t, th, s) {
    const ve = findVault(s, r, c, false); if (!ve) return false;
    const p = osc(t, 2.7, c * 0.5 + r * 0.7);
    const isH = ve.dir === "W" || ve.dir === "E", isMid = isH ? r === ve.y : c === ve.x;
    fr(ctx, "rgba(18,30,68,0.44)", sx, sy, T, T);
    const g = isH
      ? ctx.createLinearGradient(ve.dir === "W" ? sx : sx + T, sy, ve.dir === "W" ? sx + T : sx, sy)
      : ctx.createLinearGradient(sx, ve.dir === "N" ? sy : sy + T, sx, ve.dir === "N" ? sy + T : sy);
    g.addColorStop(0, `rgba(116,196,255,${(0.62 + 0.16 * p).toFixed(2)})`);
    g.addColorStop(0.55, `rgba(255,224,142,${(0.28 + 0.12 * p).toFixed(2)})`);
    g.addColorStop(1, "rgba(42,72,148,0.08)");
    ctx.fillStyle = g; ctx.fillRect(sx, sy, T, T);
    // Cadre doré latéral discret
    if (!isMid) {
      fr(ctx, "rgba(232,196,104,0.48)", sx + (isH ? 0 : c < ve.x ? 2 : T - 4), sy + (isH ? r < ve.y ? 2 : T - 4 : 0), isH ? T : 2, isH ? 2 : T);
    } else {
      sprClean(ctx, "s8.dorb_v_o", sx, sy + 2, T, 24);
      const gx = sx + (ve.dir === "W" ? 8 : ve.dir === "E" ? 24 : 16);
      const gy = sy + (ve.dir === "N" ? 8 : ve.dir === "S" ? 24 : 16);
      drawGlow(ctx, gx, gy, 24, "148,214,255", 0.24 + 0.10 * p);
      drawChevron(ctx, sx, sy, ve.dir, t, "255,240,180", isH ? 0.4 : 0.7);
    }
    void th;
    return true;
  }

  /* 4. Z9 — GRAND PORTAIL SOLAIRE (VESTIBULE DES ASTRES, STRICTEMENT BORNÉ r=0) */
  const getSolarGate = s => (s && s.landmarks && s.landmarks.solarGate) || null;

  function drawSolarGateWall(ctx, sx, sy, r, c, t, s) {
    const sg = getSolarGate(s);
    if (!sg || r !== 0 || c < sg.x0 - 2 || c > sg.x1 + 2) return false;
    const p = osc(t, 2.1, c * 0.4), mid = Math.floor((sg.x0 + sg.x1) / 2), cf = Math.floor((t || 0) * 3.2) % 5;
    // Fond pierre royale bleu nuit bordée or (STRICTEMENT dans [sy, sy + T])
    fr(ctx, "#0e1734", sx, sy, T, T);
    if (c < sg.x0 || c > sg.x1) {
      const inner = c === sg.x0 - 1 || c === sg.x1 + 1, isL = c === sg.x0 - 1;
      fr(ctx, inner ? "#1f3264" : "#142044", sx, sy + 2, T, T - 4);
      fr(ctx, inner ? "#2c4480" : "#1b2e5e", sx + 2, sy + 5, T - 4, T - 8);
      fr(ctx, "#c99c38", sx, sy, T, 3); fr(ctx, "#f5d378", sx, sy, T, 2); fr(ctx, "#fff4cc", sx, sy + 1, T, 1);
      fr(ctx, "#f5d378", sx, sy + T - 3, T, 2); fr(ctx, "#8f6f2a", sx, sy + T - 1, T, 1);
      if (inner) {
        fr(ctx, `rgba(255,232,148,${(0.65 + 0.32 * p).toFixed(2)})`, isL ? sx + T - 4 : sx + 2, sy + 4, 2, T - 7);
        drawBannerCloth(ctx, isL ? sx + 6 : sx + 13, sy + 4, 13, 22, t, isL ? 0.3 : 1.8, "#193678", "#f5d378", "#fff6d2", sy + T - 2);
      } else {
        fr(ctx, "#1f3264", sx + 8, sy + 4, 16, T - 7);
        fr(ctx, "#0d1632", sx + 12, sy + 5, 2, T - 9);
        fr(ctx, "#0d1632", sx + 18, sy + 5, 2, T - 9);
        fr(ctx, "#f5d378", sx + 6, sy + 14, 20, 2);
        star4(ctx, sx + 16, sy + 10, 2.5, "#fff4cc");
      }
    } else {
      // Linteau central monumental bleu nuit & or (strictement [sy, sy+T])
      fr(ctx, "#131f42", sx, sy + 2, T, 19);
      fr(ctx, "#213772", sx, sy + 5, T, 13);
      fr(ctx, "#c99c38", sx, sy, T, 3); fr(ctx, "#f5d378", sx, sy, T, 2); fr(ctx, "#fff6d2", sx, sy + 1, T, 1);
      fr(ctx, "#f5d378", sx, sy + 18, T, 3); fr(ctx, "#fff4cc", sx, sy + 18, T, 1);
      fr(ctx, "#0b1534", sx, sy + 21, T, 11);
      fr(ctx, `rgba(255,218,118,${(0.40 + 0.22 * p).toFixed(2)})`, sx, sy + 22, T, 10);
      if (c === mid) {
        fr(ctx, "#132656", sx + 4, sy + 3, 24, 15);
        fr(ctx, "#f5d378", sx + 4, sy + 3, 24, 1);
        if (!sprClean(ctx, "s8.crest_w_" + cf, sx + 8, sy + 3, 16, 15)) {
          el(ctx, "#f5d378", sx + 16, sy + 11, 6, 5);
        }
        star4(ctx, sx + 16, sy + 11, 7.5 + p * 1.5, `rgba(255,248,200,${(0.70 + 0.26 * p).toFixed(2)})`);
      } else {
        fr(ctx, "#f5d378", c === sg.x0 ? sx + 4 : sx + 8, sy + 7, 20, 9);
        fr(ctx, "#162d68", c === sg.x0 ? sx + 6 : sx + 10, sy + 8, 16, 7);
        fr(ctx, "#7dd4ff", c === sg.x0 ? sx + 12 : sx + 16, sy + 9, 4, 5);
        star4(ctx, c === sg.x0 ? sx + 14 : sx + 18, sy + 11, 2.2, "#fffdf0");
      }
    }
    return true;
  }

  function drawSolarGatePassage(ctx, sx, sy, r, c, t, s) {
    const sg = getSolarGate(s);
    if (!sg || r !== sg.y || c < sg.x0 || c > sg.x1) return false;
    const mid = Math.floor((sg.x0 + sg.x1) / 2), p = osc(t, 2.5, c * 0.55), wave = (t || 0) * 2.6;
    fr(ctx, "#0b1534", sx, sy, T, T);
    // Piliers de la porte ouverte dorés sur les bords extérieurs
    if (c === sg.x0) { fr(ctx, "#f5d378", sx, sy, 5, T); fr(ctx, "#fff6d2", sx + 1, sy, 2, T); }
    if (c === sg.x1) { fr(ctx, "#f5d378", sx + T - 5, sy, 5, T); fr(ctx, "#fff6d2", sx + T - 3, sy, 2, T); }
    const xL = c === sg.x0 ? 5 : 0, wC = T - (c === sg.x0 ? 5 : 0) - (c === sg.x1 ? 5 : 0);
    const vg = ctx.createLinearGradient(sx, sy, sx, sy + T);
    vg.addColorStop(0, `rgba(255,238,158,${(0.76 + 0.16 * p).toFixed(2)})`);
    vg.addColorStop(0.5, `rgba(116,198,255,${(0.54 + 0.16 * p).toFixed(2)})`);
    vg.addColorStop(1, "rgba(32,64,148,0.28)");
    ctx.fillStyle = vg; ctx.fillRect(sx + xL, sy, wC, T);
    for (let i = 0; i < 3; i++) {
      const rx = sx + xL + 4 + i * 8 + Math.sin(wave + i * 1.5 + c) * 1.4;
      const ry = T - ((wave * 11 + i * 12 + c * 6) % (T + 8));
      fr(ctx, i & 1 ? "rgba(255,248,200,0.62)" : "rgba(182,232,255,0.58)", rx, sy + Math.max(0, ry), 2, Math.min(9, T - Math.max(0, ry)));
    }
    fr(ctx, "#f5d378", sx, sy + T - 3, T, 2); fr(ctx, "#fff6d2", sx, sy + T - 3, T, 1);
    if (c === mid) {
      drawGlow(ctx, sx + 16, sy + 12, 34, "255,226,134", 0.32 + 0.12 * p);
      drawChevron(ctx, sx, sy + 2, "N", t, "255,248,196", 0.1);
    }
    return true;
  }

  function drawSolarGateFlankBrazier(ctx, sx, sy, r, c, t, s) {
    const sg = getSolarGate(s);
    if (!sg || r !== sg.y || (c !== sg.x0 - 1 && c !== sg.x1 + 1)) return;
    const bf = Math.floor((t || 0) * 7 + c * 2) & 7, p = osc(t, 3.0, c);
    drawShadow(ctx, sx + 16, sy + 26, 11, 4.2, 0.38);
    fr(ctx, "#1a2a54", sx + 6, sy + 18, 20, 9);
    fr(ctx, "#2a427c", sx + 8, sy + 20, 16, 5);
    fr(ctx, "#f5d378", sx + 5, sy + 17, 22, 2);
    fr(ctx, "#fff4cc", sx + 6, sy + 17, 20, 1);
    fr(ctx, "#c99c38", sx + 5, sy + 25, 22, 2);
    if (!sprClean(ctx, "s8.cbraz_w_" + bf, sx + 8, sy - 6, 16, 28)) {
      el(ctx, "#ffe488", sx + 16, sy + 9, 6, 7);
    }
    drawGlow(ctx, sx + 16, sy + 6, 26, "255,218,118", 0.30 + 0.10 * p);
  }

  /* 5. AMBIANCE : LUEURS CHAUDES/AZUR & POUSSIÈRES D'ÉTOILES ASCENDANTES */
  function drawBuildingsAtmosphere(rc, th) {
    if (!rc || !rc.ctx) return;
    if (th === "sanctuaire_observatoire") {
      if (EXT.drawAtmosphere) EXT.drawAtmosphere(rc, th);
      return;
    }
    const ctx = rc.ctx, s = rc.session, t = rc.t || 0, camX = rc.camX || 0, camY = rc.camY || 0, lm = s && s.landmarks;
    if (th === "sanctuaire_colonnes" && lm && lm.observatoryBuilding) {
      const b = lm.observatoryBuilding, bx = b.x0 * T - camX, by = b.y0 * T - camY, pw = (b.x1 - b.x0 + 1) * T, p = osc(t, 2.0, 0.3);
      // Vitraux étoilés, coupole/astrolabe, rosace & porte double
      [26, 51, pw - 51, pw - 26].forEach((ox, i) => {
        drawGlow(ctx, bx + ox, by + 158, 26, i & 1 ? "255,224,132" : "138,214,255", 0.17 + 0.07 * osc(t, 2.2, i * 0.8));
      });
      drawGlow(ctx, bx + pw * 0.5, by + 44, 52, "148,214,255", 0.12 + 0.05 * p);
      drawGlow(ctx, bx + pw * 0.5, by + 6, 26, "255,232,148", 0.20 + 0.09 * p);
      drawGlow(ctx, bx + pw * 0.5, by + 140, 22, "255,224,136", 0.18 + 0.07 * p);
      drawGlow(ctx, bx + pw * 0.5, by + 214, 48, "255,222,126", 0.20 + 0.08 * osc(t, 2.5, 1.0));
      for (let i = 0; i < 6; i++) {
        const l = (t * 0.26 + i * 0.167) % 1;
        fr(ctx, `rgba(${i & 1 ? "255,240,176" : "164,224,255"},${((1 - l) * 0.70).toFixed(2)})`, bx + 26 + i * 34 + Math.sin(l * 5 + i) * 7, by + 236 - l * 96, 2, 2);
      }
    }
    const vaults = getVaultEntries(s);
    for (let i = 0; i < vaults.length; i++) {
      const ve = vaults[i], cx = (ve.x + 0.5) * T - camX, cy = (ve.y + 0.5) * T - camY, p = osc(t, 2.3, i * 1.1);
      drawGlow(ctx, cx, cy, 42 + p * 6, "142,208,255", 0.20 + 0.08 * p);
      drawGlow(ctx, cx, cy, 24, "255,226,142", 0.12 + 0.06 * p);
      for (let k = 0; k < 2; k++) {
        const l = (t * 0.34 + k * 0.5 + i * 0.2) % 1;
        fr(ctx, `rgba(${k & 1 ? "255,238,176" : "172,226,255"},${((1 - l) * 0.65).toFixed(2)})`, cx - 8 + k * 16 + Math.sin(l * 4 + i) * 4, cy + 12 - l * 30, 2, 2);
      }
    }
    const sg = getSolarGate(s);
    if (th === "sanctuaire_vestibule" && sg) {
      const gx = (sg.x0 + sg.x1 + 1) * 0.5 * T - camX, gy = (sg.y + 0.4) * T - camY, p = osc(t, 1.9, 0.4);
      drawGlow(ctx, gx, gy + 10, 96 + p * 12, "255,220,122", 0.24 + 0.09 * p);
      drawGlow(ctx, gx, gy, 56, "148,216,255", 0.15 + 0.06 * osc(t, 2.8, 1.2));
      for (let i = 0; i < 8; i++) {
        const l = (t * 0.40 + i * 0.125) % 1;
        fr(ctx, `rgba(${i % 3 === 0 ? "172,228,255" : "255,242,178"},${((1 - l) * 0.85).toFixed(2)})`, gx + (i - 3.5) * 14 + Math.sin(l * 6 + i) * 5, gy + 38 - l * 50, 2, 2);
      }
    }
    if (EXT.drawAtmosphere) EXT.drawAtmosphere(rc, th);
  }

  /* 6. EXTENSION C2 (v78g) : Z10 OBSERVATOIRE CÉLESTE & Z11 CŒUR D'ÉTHER (BOSS) */
  const hasKey = (arr, c, r) => {
    if (!Array.isArray(arr)) return false;
    for (let i = 0; i < arr.length; i++) if (arr[i].x === c && arr[i].y === r) return true;
    return false;
  };
  const inBoxList = (arr, c, r) => {
    if (!Array.isArray(arr)) return false;
    for (let i = 0; i < arr.length; i++) if (inRect(c, r, arr[i])) return true;
    return false;
  };
  const isBossAlive = (s, ex) =>
    ex && typeof ex.bossAlive === "boolean"
      ? ex.bossAlive
      : Boolean(s && s.bossEntity ? !s.bossEntity.defeated : (!s || !("bossEntity" in s)));

  function drawCandle(ctx, x, y, t, ph) {
    const p = osc(t, 6.2, ph || 0), sway = Math.sin((t || 0) * 5.1 + (ph || 0)) * 0.6;
    fr(ctx, "#c89e44", x - 3, y + 3, 6, 2);
    fr(ctx, "#f7f0dc", x - 1.5, y - 2, 3, 5);
    fr(ctx, "#ffcf68", x - 1.5 + sway, y - 6, 3, 4);
    fr(ctx, "#fffbe0", x - 0.8 + sway, y - 5, 1.6, 2.6);
    drawGlow(ctx, x, y - 4, 13 + p * 3, "255,214,124", 0.24 + 0.08 * p);
  }

  function drawObsWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s) {
    const rm = s && s.landmarks && s.landmarks.room;
    const x0 = rm ? rm.x0 : 2, y0 = rm ? rm.y0 : 3, x1 = rm ? rm.x1 : 19, y1 = rm ? rm.y1 : 19;
    const isNorthFace = !sW && r === y0 - 1 && c >= x0 - 1 && c <= x1 + 1;
    const isSideL = !eW && c === x0 - 1 && r >= y0 - 1 && r <= y1 + 1;
    const isSideR = !wW && c === x1 + 1 && r >= y0 - 1 && r <= y1 + 1;
    const isSouthWall = r === y1 + 1 && c >= x0 - 1 && c <= x1 + 1;

    // Plafond bleu nuit profond (aucune lumière extérieure)
    fr(ctx, "#101834", sx, sy, T, T);
    if (r < y0 - 1 && c >= x0 && c <= x1) {
      fr(ctx, "#142044", sx, sy + 2, T, T - 4);
      if (r === y0 - 2) { fr(ctx, "#c99c38", sx, sy + T - 3, T, 2); fr(ctx, "#fff2c2", sx, sy + T - 3, T, 1); }
      else if ((c & 3) === 0) star4(ctx, sx + 16, sy + 14, 1.8, "rgba(182,216,255,0.28)");
      return true;
    }
    if (isNorthFace) {
      if (!spr(ctx, "s8.obs_wall_bb", sx, sy, T, T)) {
        fr(ctx, "#18264e", sx, sy, T, 12); fr(ctx, "#22366b", sx, sy + 12, T, 17);
      }
      // Lambris bleu nuit & doubles moulures or
      fr(ctx, "#18264e", sx, sy, T, 10);
      fr(ctx, "#f5d378", sx, sy, T, 2); fr(ctx, "#fff2c2", sx, sy + 1, T, 1);
      fr(ctx, "#22366b", sx, sy + 10, T, 19);
      fr(ctx, "#f5d378", sx, sy + 10, T, 2);
      fr(ctx, "#c99c38", sx, sy + 24, T, 2);
      fr(ctx, "#131d3d", sx, sy + 26, T, 6);
      fr(ctx, "#0b1228", sx, sy + 30, T, 2);
      // Grands vitraux étoilés (décalés des bibliothèques 3..5 et 16..18)
      if (c === 7 || c === 10 || c === 11 || c === 14) {
        fr(ctx, "#0e1734", sx + 4, sy + 3, 24, 22);
        fr(ctx, "#f5d378", sx + 5, sy + 4, 22, 20);
        const wg = ctx.createLinearGradient(sx, sy + 5, sx, sy + 23);
        wg.addColorStop(0, "#7dd4ff"); wg.addColorStop(0.55, "#265cb2"); wg.addColorStop(1, "#f2cf78");
        ctx.fillStyle = wg; ctx.fillRect(sx + 7, sy + 6, 18, 16);
        fr(ctx, "#f5d378", sx + 15, sy + 5, 2, 18); fr(ctx, "#f5d378", sx + 7, sy + 13, 18, 2);
        star4(ctx, sx + 16, sy + 10, 2.6 + osc(t, 2.1, c) * 0.7, "#fffbe0");
      } else if (c === 9 || c === 12) {
        drawBannerCloth(ctx, sx + 9, sy + 3, 14, 26, t, c * 0.9, "#193678", "#f5d378", "#fff6d2");
      } else if (c === 6 || c === 15) {
        drawCandle(ctx, sx + 16, sy + 18, t, c * 0.7);
      }
      return true;
    }
    if (isSideL || isSideR) {
      fr(ctx, "#162348", sx, sy, T, T);
      const ex = isSideL ? sx + T - 8 : sx;
      fr(ctx, "#243970", ex, sy, 8, T);
      fr(ctx, "#f5d378", isSideL ? sx + T - 3 : sx + 1, sy, 2, T);
      if (r === 7 || r === 13) drawCandle(ctx, isSideL ? sx + T - 6 : sx + 6, sy + 16, t, r * 0.8 + c);
      if (r === 10) fr(ctx, "#72c4ff", isSideL ? sx + T - 7 : sx + 2, sy + 8, 5, 16);
      return true;
    }
    if (isSouthWall) {
      fr(ctx, "#131d3d", sx, sy, T, T);
      fr(ctx, "#c99c38", sx, sy, T, 2); fr(ctx, "#1f3264", sx, sy + 2, T, 8);
      if (c === 9 || c === 12) {
        fr(ctx, "#f5d378", c === 9 ? sx + T - 4 : sx, sy, 4, T);
        fr(ctx, "#fff2c2", c === 9 ? sx + T - 3 : sx + 1, sy, 1, T);
      }
      return true;
    }
    // Coins & épaisseur extérieure
    if (!nW) fr(ctx, "#2b4278", sx, sy, T, 2);
    if (!wW) fr(ctx, "#2b4278", sx, sy, 2, T);
    if (!eW) fr(ctx, "#2b4278", sx + T - 2, sy, 2, T);
    return true;
  }

  function drawObsGround(ctx, sx, sy, r, c, tile, rc, s) {
    if (tile === T_WALL || tile === T_HAZARD) return false;
    const lm = s && s.landmarks, sp = lm && lm.astralSphere;
    const near = sp && Math.hypot(c - (sp.x + 0.5), r - (sp.y + 0.5)) < 3.5;
    if (near) {
      // Dais central en marbre céleste bleu nuit & anneau astronomique doré
      const alt = (c + r) & 1;
      fr(ctx, alt ? "#1a2952" : "#142042", sx, sy, T, T);
      fr(ctx, "rgba(182,216,255,0.08)", sx, sy, T, 1);
      fr(ctx, "rgba(6,10,24,0.28)", sx, sy + T - 1, T, 1);
      const dist = Math.hypot(c - (sp.x + 0.5), r - (sp.y + 0.5));
      if (dist > 2.4 && dist < 3.05) fr(ctx, "rgba(245,211,120,0.34)", sx, sy, T, T);
    } else if (r <= 5 || c <= 3 || c >= 18) {
      // Bordure périphérique en marbre bleu nuit profond à filet or continu
      const alt = (c + r) & 1;
      fr(ctx, alt ? "#162244" : "#121c3a", sx, sy, T, T);
      fr(ctx, "rgba(245,211,120,0.08)", sx, sy, T, 1);
      fr(ctx, "rgba(6,10,24,0.28)", sx, sy + T - 1, T, 1);
      if (r === 5 && c >= 4 && c <= 17) fr(ctx, "rgba(245,211,120,0.48)", sx, sy + T - 2, T, 2);
      if (c === 3 && r >= 5 && r <= 19) fr(ctx, "rgba(245,211,120,0.48)", sx + T - 2, sy, 2, T);
      if (c === 18 && r >= 5 && r <= 19) fr(ctx, "rgba(245,211,120,0.48)", sx, sy, 2, T);
    } else {
      // Hall principal : dalles lisses ardoise-indigo incrustées de fines étoiles d'or
      const pAlt = ((r + c) & 1) === 0;
      fr(ctx, pAlt ? "#1d2b52" : "#182447", sx, sy, T, T);
      fr(ctx, "rgba(148,200,255,0.07)", sx, sy, T, 1);
      fr(ctx, "rgba(6,10,24,0.30)", sx, sy + T - 1, T, 1);
      fr(ctx, "rgba(6,10,24,0.24)", sx + ((r & 1) ? 16 : 0), sy, 1, T);
      if (((r * 11 + c * 7) % 13) === 0) {
        star4(ctx, sx + 16, sy + 16, 1.8, "rgba(245,211,120,0.42)");
      }
    }
    // Tapis royal bleu roi profond avec double bordure or continue (fusion de lm.carpets)
    if (lm && (inBoxList(lm.carpets, c, r) || (r === 20 && (c === 10 || c === 11)))) {
      const has = (x, y) => inBoxList(lm.carpets, x, y) || (y === 20 && (x === 10 || x === 11));
      const n = has(c, r - 1), sv = has(c, r + 1), w = has(c - 1, r), e = has(c + 1, r);
      fr(ctx, "#183570", sx, sy, T, T);
      fr(ctx, "rgba(35,74,148,0.68)", sx + (w ? 0 : 4), sy + (n ? 0 : 4), T - (w ? 0 : 4) - (e ? 0 : 4), T - (n ? 0 : 4) - (sv ? 0 : 4));
      if (!n) { fr(ctx, "#f5d378", sx, sy, T, 3); fr(ctx, "#fff4c8", sx, sy + 1, T, 1); }
      if (!sv) { fr(ctx, "#f5d378", sx, sy + T - 3, T, 3); fr(ctx, "#fff4c8", sx, sy + T - 2, T, 1); }
      if (!w) { fr(ctx, "#f5d378", sx, sy, 3, T); fr(ctx, "#fff4c8", sx + 1, sy, 1, T); }
      if (!e) { fr(ctx, "#f5d378", sx + T - 3, sy, 3, T); fr(ctx, "#fff4c8", sx + T - 2, sy, 1, T); }
      if (!n && !w) fr(ctx, "#fff6d4", sx + 2, sy + 2, 3, 3);
      if (!n && !e) fr(ctx, "#fff6d4", sx + T - 5, sy + 2, 3, 3);
      if (!sv && !w) fr(ctx, "#fff6d4", sx + 2, sy + T - 5, 3, 3);
      if (!sv && !e) fr(ctx, "#fff6d4", sx + T - 5, sy + T - 5, 3, 3);
    }
    void rc;
    return true;
  }

  function drawBookshelfTile(ctx, sx, sy, bs, c, r, t) {
    const horiz = bs.x1 > bs.x0, idx = horiz ? c - bs.x0 : r - bs.y0;
    const isL = horiz ? c === bs.x0 : r === bs.y0, isR = horiz ? c === bs.x1 : r === bs.y1;
    const cols = ["#2c60b8", "#b44254", "#328668", "#f5d378", "#7c5ac2", "#cfd8ee"];
    if (horiz) {
      drawShadow(ctx, sx + 16, sy + 27, 16, 4.5, 0.40);
      fr(ctx, "#121830", sx, sy - 14, T, 42);
      fr(ctx, "#1d274c", sx + (isL ? 2 : 0), sy - 11, T - (isL ? 2 : 0) - (isR ? 2 : 0), 36);
      fr(ctx, "#f5d378", sx, sy - 14, T, 3); fr(ctx, "#fff2c0", sx, sy - 14, T, 1);
      fr(ctx, "#c99c38", sx, sy + 24, T, 2);
      [0, 12].forEach((oy, row) => {
        fr(ctx, "#0b1022", sx + (isL ? 3 : 0), sy - 9 + oy, T - (isL ? 3 : 0) - (isR ? 3 : 0), 10);
        for (let i = 0; i < 6; i++) {
          const bx = sx + 3 + i * 4.5, bh = 7 + ((i + idx + row) % 3);
          if (row === 0 && idx === 1 && i === 3) {
            el(ctx, "#86d8ff", bx + 2, sy - 3, 2.2, 2.8);
            drawGlow(ctx, bx + 2, sy - 3, 9, "148,220,255", 0.24 + 0.08 * osc(t, 2.4, c));
          } else fr(ctx, cols[(i * 3 + idx + row * 2) % cols.length], bx, sy + 1 + oy - bh, 3.6, bh);
        }
        fr(ctx, "#2d3b68", sx, sy + 1 + oy, T, 2);
      });
      fr(ctx, "#232e54", sx + (isL ? 2 : 0), sy + 14, T - (isL ? 2 : 0) - (isR ? 2 : 0), 10);
      fr(ctx, "#f5d378", sx + 12, sy + 18, 8, 2);
    } else {
      const left = c < 10;
      drawShadow(ctx, sx + 16, sy + 26, 14, 5, 0.38);
      fr(ctx, "#121830", sx + 2, sy - 8, 28, 38);
      fr(ctx, "#1d274c", sx + 4, sy - 6, 24, 34);
      if (isL) { fr(ctx, "#f5d378", sx + 2, sy - 8, 28, 3); fr(ctx, "#fff2c0", sx + 2, sy - 8, 28, 1); }
      if (isR) fr(ctx, "#c99c38", sx + 2, sy + 28, 28, 2);
      fr(ctx, "#f5d378", left ? sx + 28 : sx + 2, sy - 6, 2, 34);
      for (let i = 0; i < 4; i++) {
        fr(ctx, "#0b1022", sx + 5, sy - 3 + i * 7, 22, 5);
        for (let k = 0; k < 4; k++) fr(ctx, cols[(k + i + idx) % cols.length], sx + 6 + k * 5, sy - 2 + i * 7, 4, 4);
      }
      if (idx === 1) drawCandle(ctx, sx + 16, sy - 9, t, r * 0.9);
    }
  }

  function drawStudyTable(ctx, sx, sy, tb, c, t) {
    if (tb.style === "lectern") {
      drawShadow(ctx, sx + 16, sy + 26, 11, 4.5, 0.38);
      if (!sprClean(ctx, "s8.d_lectern_w", sx + 4, sy - 10, 24, 36)) {
        fr(ctx, "#1d2a54", sx + 11, sy + 8, 10, 16);
        fr(ctx, "#f5d378", sx + 8, sy + 22, 16, 4);
        fr(ctx, "#2b3e72", sx + 6, sy, 20, 10);
      }
      // Codex céleste ouvert sans quadrillage dur
      fr(ctx, "#f8f0d8", sx + 9, sy + 1, 14, 9);
      fr(ctx, "#265cb2", sx + 15.5, sy + 1, 1, 9);
      ctx.strokeStyle = "rgba(72,126,216,0.68)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(sx + 12.5, sy + 5.5, 2.2, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx + 18, sy + 4); ctx.lineTo(sx + 21, sy + 7); ctx.stroke();
      drawGlow(ctx, sx + 16, sy + 4, 15, "148,216,255", 0.22 + 0.08 * osc(t, 2.2, c));
      return;
    }
    // Grande table d'étude 2×1 en ébène bleu nuit laqué & or avec carte céleste CONTINUE
    if (c !== tb.x0) return;
    const tw = (tb.x1 - tb.x0 + 1) * T;
    drawShadow(ctx, sx + tw * 0.5, sy + 26, tw * 0.46, 5.5, 0.42);
    // Pieds sculptés & plateau bleu nuit laqué bordé d'or
    fr(ctx, "#121830", sx + 6, sy + 17, 6, 11); fr(ctx, "#121830", sx + tw - 12, sy + 17, 6, 11);
    fr(ctx, "#171e38", sx + 2, sy + 1, tw - 4, 18);
    fr(ctx, "#232e54", sx + 4, sy + 3, tw - 8, 12);
    fr(ctx, "#f5d378", sx + 2, sy + 1, tw - 4, 2); fr(ctx, "#fff2c0", sx + 2, sy + 1, tw - 4, 1);
    fr(ctx, "#f5d378", sx + 2, sy + 17, tw - 4, 2);
    // Parchemin continu de carte céleste (courbes orbitales & constellations, ZÉRO quadrillage!)
    const px = sx + 10, py = sy + 4, pw = tw - 28, ph = 11;
    fr(ctx, "#efe3c2", px, py, pw, ph); fr(ctx, "#c9a85e", px, py + ph - 1, pw, 1);
    ctx.save();
    ctx.strokeStyle = "rgba(38,92,178,0.68)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(px + pw * 0.48, py + ph * 0.5, pw * 0.38, ph * 0.36, -0.08, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = "rgba(182,132,38,0.72)";
    ctx.beginPath(); ctx.ellipse(px + pw * 0.48, py + ph * 0.5, pw * 0.22, ph * 0.24, 0.14, 0, 6.2832); ctx.stroke();
    [[0.22, 0.35], [0.48, 0.50], [0.74, 0.38], [0.64, 0.72]].forEach(([fx, fy]) => {
      fr(ctx, "#265cb2", px + pw * fx, py + ph * fy, 1.8, 1.8);
    });
    ctx.restore();
    // Bougeoir doré animé à l'extrémité droite
    drawCandle(ctx, sx + tw - 11, sy + 6, t, tb.x0 * 0.7);
  }

  function drawAstralSphereBase(ctx, sx, sy, sp, r, c, t) {
    if (!sp || r !== sp.y1 || c !== sp.x1) return;
    // Ancré au coin central partagé des 4 tuiles (10..11, 10..11) → 0 écrasement de tuile
    const cx = sx, cy = sy, p = osc(t, 2.0, 0.3);
    drawShadow(ctx, cx, cy + 16, 28, 14, 0.46);
    // Socle octogonal en marbre bleu nuit & or à degrés
    el(ctx, "#121b38", cx, cy + 14, 26, 12);
    el(ctx, "#223464", cx, cy + 12, 24, 11);
    el(ctx, "#f5d378", cx, cy + 12, 22, 9.5);
    el(ctx, "#1b3878", cx, cy + 10, 18, 7.5);
    el(ctx, "#fff4cc", cx, cy + 10, 14.5, 6.0);
    el(ctx, "#162d64", cx, cy + 10, 12.5, 5.0);
    fr(ctx, "#c99c38", cx - 3, cy - 2, 6, 12);
    fr(ctx, "#fff4cc", cx - 1, cy - 2, 2, 11);
    // Globe céleste étoilé (verre indigo-azur)
    const gy = cy - 12, gr = 17;
    ctx.save();
    const gg = ctx.createRadialGradient(cx - 5, gy - 6, 2, cx, gy, gr);
    gg.addColorStop(0, "#9be2ff"); gg.addColorStop(0.38, "#3a7ce0"); gg.addColorStop(0.78, "#182d6a"); gg.addColorStop(1, "#0d183e");
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(cx, gy, gr, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "#f5d378"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, gy, gr + 0.5, 0, 6.2832); ctx.stroke();
    // Étoiles scintillantes dans le globe
    [[-6, -5], [5, -7], [-8, 4], [7, 3], [0, -1], [-2, 8], [3, -2]].forEach(([ox, oy], i) => {
      const tw = 0.45 + 0.55 * osc(t, 2.2 + (i % 3) * 0.4, i * 1.1);
      star4(ctx, cx + ox, gy + oy, i % 3 === 0 ? 2.2 : 1.4, `rgba(255,248,208,${tw.toFixed(2)})`);
    });
    // Flèche & calotte dorées
    el(ctx, "#f5d378", cx, gy - gr - 1, 4, 2.2);
    fr(ctx, "#fff4cc", cx - 1, gy - gr - 5, 2, 4);
    ctx.restore();
    drawGlow(ctx, cx, gy, 36 + p * 6, "132,208,255", 0.24 + 0.10 * p);
  }

  function drawObsNpc(ctx, sx, sy, npc, t) {
    if (!npc || (npc.role !== "oracle" && npc.role !== "guardian")) return false;
    const ph = npc.x * 1.4 + npc.y * 0.7, bob = Math.sin((t || 0) * 2.3 + ph) > 0.35 ? -1 : 0, p = osc(t, 2.5, ph);
    const ex = npc.dir === "right" ? 1 : npc.dir === "left" ? -1 : 0;
    const x = Math.round(sx + 6), y = Math.round(sy - 4 + bob);
    drawShadow(ctx, sx + 16, sy + 27, 9, 3.8, 0.35);
    const f = (c, ox, oy, w, h) => fr(ctx, c, x + ox, y + oy, w, h);
    if (npc.role === "oracle") {
      // Oracle Aeliana : robe violette-nuit & ivoire brodée or, diadème lunaire, orbe astral flottant
      f("#281f48", 3, 25, 5, 5); f("#281f48", 12, 25, 5, 5);
      f("#3f3276", 2, 12, 16, 14); f("#6252a8", 4, 13, 12, 12);
      f("#f5f0e2", 7, 13, 6, 12); f("#9ce0ff", 9, 14, 2, 10);
      f("#e8c468", 2, 11, 16, 2); f("#e8c468", 3, 24, 14, 2);
      f("#f2d6c4", 5, 4, 10, 8); f("#222648", 6 + ex, 7, 2, 2); f("#222648", 12 + ex, 7, 2, 2);
      f("#dce2f8", 4, 0, 12, 5); f("#f4f6ff", 5, 1, 10, 3);
      f("#c4cce8", 3, 3, 2, 9); f("#c4cce8", 15, 3, 2, 9);
      f("#e8f0ff", 6, 2, 8, 1.5); f("#88dcff", 9, 0, 2, 3);
      const oy = Math.round(Math.sin((t || 0) * 3.0) * 1.4);
      el(ctx, "#88dcff", x + 19, y + 10 + oy, 3.6, 3.6);
      el(ctx, "#fffbe4", x + 18, y + 9 + oy, 1.6, 1.6);
      drawGlow(ctx, x + 19, y + 10 + oy, 14, "148,218,255", 0.26 + 0.12 * p);
    } else {
      // Gardien Lyros : armure ivoire-or, cape azur royale, heaume empanaché & lance solaire
      f("#31426b", 3, 25, 5, 5); f("#31426b", 12, 25, 5, 5);
      f("#244c98", 1, 12, 18, 14); // Cape azur
      f("#e6dec8", 4, 12, 12, 12); f("#f7f2e4", 6, 13, 8, 10);
      f("#e8c468", 2, 11, 16, 3); f("#e8c468", 4, 21, 12, 2);
      f("#4d8be0", 8, 13, 4, 7);
      f("#f0d4be", 5, 5, 10, 7); f("#1e2644", 6 + ex, 7, 2, 2); f("#1e2644", 12 + ex, 7, 2, 2);
      f("#d8cfba", 4, 1, 12, 5); f("#e8c468", 4, 4, 12, 2); f("#4d8be0", 8, -2, 4, 4);
      // Lance solaire à lame azur-or
      f("#8c6e3a", 1, 2, 2, 27); f("#f5d982", 0, -1, 4, 4);
      f("#9ce2ff", 1, -4, 2, 4);
      drawGlow(ctx, x + 2, y - 1, 11, "255,228,136", 0.22 + 0.10 * p);
    }
    return true;
  }

  function drawObsRelief(ctx, sx, sy, r, c, tile, t, s) {
    if (tile !== T_PASSAGE) return false;
    const ps = s && s.passages;
    if (!hasKey(ps, c, r) && !(r === 20 && (c === 10 || c === 11))) return false;
    const p = osc(t, 2.8, c * 0.4);
    fr(ctx, "#1c2d56", sx, sy + 20, T, 12);
    fr(ctx, "#2c447c", sx, sy + 20, T, 3);
    fr(ctx, "#f5d378", sx, sy + 19, T, 2);
    fr(ctx, "#fff4cc", sx, sy + 19, T, 1);
    fr(ctx, `rgba(255,228,142,${(0.22 + 0.12 * p).toFixed(2)})`, sx, sy, T, 20);
    if (c === 10 || c === 11) drawChevron(ctx, sx, sy + 4, "S", t, "255,246,198", c * 0.3);
    drawGlow(ctx, sx + 16, sy + 14, 26, "255,226,142", 0.22 + 0.08 * p);
    return true;
  }

  function drawCoeurWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW) {
    if (r === 31 && c >= 14 && c <= 16) return false;
    if (r === 31 && c === 13) eW = false;
    if (r === 31 && c === 17) wW = false;
    // Bastions flottants d'angle bleu nuit-indigo & or lumineux (strictement bornés r=0)
    fr(ctx, "#131b42", sx, sy, T, T);
    fr(ctx, "#1b2758", sx + 1, sy + 2, T - 2, T - 4);
    if (!sW) {
      fr(ctx, "#1b2758", sx, sy + 10, T, 18); fr(ctx, "#101738", sx, sy + 26, T, 6);
      fr(ctx, "#f5d378", sx, sy + 9, T, 2); fr(ctx, "#fff4cc", sx, sy + 10, T, 1);
      if ((c & 1) === 0) {
        fr(ctx, "#0b112c", sx + 10, sy + 14, 12, 11);
        fr(ctx, "#f5d378", sx + 10, sy + 13, 12, 1);
        fr(ctx, `rgba(${c % 4 === 0 ? "125,211,252" : "255,224,132"},${(0.58 + 0.30 * osc(t, 2.1, c + r)).toFixed(2)})`, sx + 12, sy + 16, 8, 7);
      }
    }
    if (!nW) { fr(ctx, "#f5d378", sx, sy, T, 2); fr(ctx, "#fff4cc", sx, sy + 1, T, 1); }
    if (!wW) fr(ctx, "#f5d378", sx, sy, 2, T);
    if (!eW) fr(ctx, "#f5d378", sx + T - 2, sy, 2, T);
    return true;
  }

  function drawCoeurGround(ctx, sx, sy, r, c, tile, t) {
    if (tile === T_WALL || tile === T_HAZARD || tile === T_BRIDGE) return false;
    const dx = c - 15.0, dy = r - 13.0, dist = Math.hypot(dx, dy);
    const ring1 = dist < 4.3, ring2 = dist > 7.2 && dist < 8.6, onAxis = c >= 14 && c <= 16 && r >= 13;
    const gold = ring2 || tile === T_ALTAR || (onAxis && (tile === T_PATH || tile === T_PASSAGE));
    if (ring1) {
      // Dais intérieur bleu nuit royal lisse autour de l'autel solaire
      const alt = (c + r) & 1;
      fr(ctx, alt ? "#222964" : "#1b2054", sx, sy, T, T);
      fr(ctx, "rgba(182,216,255,0.08)", sx, sy, T, 1);
      if (dist > 3.2) {
        fr(ctx, `rgba(245,211,120,${(0.11 + 0.05 * osc(t, 1.8, dist)).toFixed(2)})`, sx, sy, T, T);
        fr(ctx, "rgba(255,244,196,0.22)", sx, sy, T, 1);
      }
    } else if (gold) {
      // Chaussée royale bleu-indigo & rails d'or (raccord fluide avec drawSanctuairePath sur r=31)
      if (onAxis && !ring2) {
        fr(ctx, (c + r) & 1 ? "#323c6e" : "#3b4272", sx, sy, T, T);
        fr(ctx, "rgba(255,248,218,0.12)", sx, sy, T, 1);
        fr(ctx, "rgba(8,14,32,0.24)", sx, sy + T - 1, T, 1);
        if (r >= 17 && c === 14) { fr(ctx, "#f5d378", sx, sy, 3, T); fr(ctx, "#fff4cc", sx + 1, sy, 1, T); }
        if (r >= 17 && c === 16) { fr(ctx, "#f5d378", sx + T - 3, sy, 3, T); fr(ctx, "#fff4cc", sx + T - 2, sy, 1, T); }
        if (r >= 17 && c === 15) fr(ctx, "rgba(253,224,71,0.18)", sx + 11, sy, 10, T);
      } else {
        // Anneau astronomique extérieur saphir royal profond à léger reflet or/azur
        const alt2 = (c + r) & 1;
        fr(ctx, alt2 ? "#283978" : "#22316b", sx, sy, T, T);
        fr(ctx, "rgba(125,211,252,0.12)", sx, sy, T, 1);
        fr(ctx, "rgba(245,211,120,0.28)", sx, sy + 1, T, 1);
        fr(ctx, "rgba(8,14,32,0.28)", sx, sy + T - 1, T, 1);
        if (Math.hypot(dx, dy) > 8.0) fr(ctx, "rgba(245,211,120,0.24)", sx + 2, sy + T - 3, T - 4, 2);
      }
    } else {
      // Sol cosmique bleu nuit-indigo profond (zéro rayures horizontales)
      const alt = ((r + c) & 1) === 0;
      fr(ctx, alt ? "#1a204b" : "#151a40", sx, sy, T, T);
      fr(ctx, "rgba(176,192,255,0.07)", sx, sy, T, 1);
      fr(ctx, "rgba(6,8,24,0.26)", sx, sy + T - 1, T, 1);
      fr(ctx, "rgba(6,8,24,0.18)", sx + ((r & 1) ? 16 : 0), sy, 1, T);
      if (((r * 13 + c * 7) % 11) === 0) {
        star4(ctx, sx + 16, sy + 16, 1.5 + osc(t, 1.7, r + c) * 0.9, "rgba(255,232,162,0.48)");
      }
    }
    return true;
  }

  function drawCoeurAltar(ctx, sx, sy, t, alive) {
    const p = osc(t, 2.2, 0.2);
    // Dais gradué bleu nuit obsidienne & or centré exactement sous solar_eye (zéro halo noir parasite)
    el(ctx, alive ? "rgba(255,212,112,0.26)" : "rgba(148,200,255,0.22)", sx + 16, sy + 16, 28 + p * 3, 18 + p * 2);
    el(ctx, "#131a3d", sx + 16, sy + 18, 22, 13);
    el(ctx, alive ? "#f5d378" : "#8ea4c8", sx + 16, sy + 17, 20, 11.5);
    el(ctx, alive ? "#fff4cc" : "#dce6f8", sx + 16, sy + 16, 15.5, 8.8);
    el(ctx, alive ? "#131a3d" : "#1f3258", sx + 16, sy + 16, 13.5, 7.6);
    el(ctx, alive ? "#274890" : "#2e466e", sx + 16, sy + 16, 10.5, 5.8);
    if (alive) {
      drawGlow(ctx, sx + 16, sy + 12, 42 + p * 6, "255,218,120", 0.28 + 0.10 * p);
    } else {
      el(ctx, "#a8d8ff", sx + 16, sy + 16, 5, 3.5);
      drawGlow(ctx, sx + 16, sy + 14, 26, "148,208,255", 0.22 + 0.06 * p);
    }
    return true;
  }

  function drawCoeurAtmosphere(rc) {
    const ctx = rc.ctx, s = rc.session, t = rc.t || 0, camX = rc.camX || 0, camY = rc.camY || 0;
    const w = rc.viewW || rc.VIEW_W || 448, h = rc.viewH || rc.VIEW_H || 352;
    const lm = s && s.landmarks, al = lm && (lm.bossAltar || lm.altarSpot) || { x: 15, y: 13 };
    const alive = isBossAlive(s, null), p = osc(t, 2.0, 0.3);
    const ax = (al.x + 0.5) * T - camX, ay = (al.y + 0.5) * T - camY;
    // Double cercle runique doré-azur contre-rotatif (12 runes célestes + étoile radiante + 4 éclats orbitants)
    ctx.save();
    ctx.translate(ax, ay);
    const rO = 50, rOy = 33, rI = 29, rIy = 19;
    ctx.strokeStyle = alive ? `rgba(255,222,126,${(0.62 + 0.24 * p).toFixed(2)})` : "rgba(176,204,238,0.42)";
    ctx.lineWidth = 2.0; ctx.beginPath(); ctx.ellipse(0, 0, rO, rOy, 0, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = alive ? `rgba(138,208,255,${(0.55 + 0.24 * p).toFixed(2)})` : "rgba(156,192,226,0.34)";
    ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, 0, rI, rIy, 0, 0, 6.2832); ctx.stroke();
    // 12 runes célestes tournant dans le sens horaire
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832 + t * (alive ? 0.38 : 0.12);
      const rx = Math.cos(a) * ((rO + rI) * 0.5), ry = Math.sin(a) * ((rOy + rIy) * 0.5);
      star4(ctx, rx, ry, i % 3 === 0 ? 3.1 : 1.9, alive ? (i & 1 ? "#9ce2ff" : "#fff2b5") : "#c8dff8");
    }
    // 6 marques intérieures contre-rotatives
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832 - t * (alive ? 0.58 : 0.18);
      fr(ctx, alive ? "rgba(255,232,148,0.78)" : "rgba(182,212,248,0.42)", Math.cos(a) * rI - 1.5, Math.sin(a) * rIy - 1.5, 3, 3);
    }
    // Étoile solaire radiante centrale
    star4(ctx, 0, -2, alive ? 14 + p * 3 : 8, alive ? `rgba(255,238,162,${(0.75 + 0.2 * p).toFixed(2)})` : "rgba(182,224,255,0.46)");
    // 4 éclats solaires orbitants si le boss est vivant
    if (alive) {
      for (let i = 0; i < 4; i++) {
        const a = (i * 1.5708) + t * 1.15;
        const ex = Math.cos(a) * 44, ey = Math.sin(a) * 26 - 10 + Math.sin(t * 3 + i) * 3;
        ctx.fillStyle = "#ffe07e";
        ctx.beginPath(); ctx.moveTo(ex, ey - 6); ctx.lineTo(ex + 4, ey); ctx.lineTo(ex, ey + 6); ctx.lineTo(ex - 4, ey); ctx.closePath(); ctx.fill();
        fr(ctx, "#fffbe4", ex - 1, ey - 3, 2, 4);
        drawGlow(ctx, ex, ey, 16, "255,222,126", 0.30);
      }
    }
    ctx.restore();
    // Poussières d'étoiles dorées-azur supplémentaires en atmosphère
    for (let i = 0; i < 12; i++) {
      const lx = ((i * 73 + t * (i & 1 ? 6 : -5)) % w + w) % w;
      const ly = ((i * 97 - t * (7 + (i % 3) * 3)) % h + h) % h;
      star4(ctx, lx, ly, i % 3 === 0 ? 2.2 : 1.3, `rgba(${i & 1 ? "255,238,168" : "164,224,255"},${(0.35 + 0.35 * osc(t, 1.8, i)).toFixed(2)})`);
    }
  }

  function drawObsAtmosphere(rc) {
    const ctx = rc.ctx, s = rc.session, t = rc.t || 0, camX = rc.camX || 0, camY = rc.camY || 0;
    const lm = s && s.landmarks, sp = lm && lm.astralSphere;
    if (sp) {
      const cx = (sp.x0 + sp.x1 + 1) * 0.5 * T - camX, cy = (sp.y0 + sp.y1 + 1) * 0.5 * T - camY - 12;
      const p = osc(t, 2.0, 0.4);
      ctx.save();
      ctx.translate(cx, cy);
      // 3 anneaux orbitaux dorés tournants & planètes miniatures
      [[27, 9, 0.25, 0.85, "#ffe488"], [23, 8, -0.58, -0.68, "#9ce2ff"], [31, 6, 0.04, 0.45, "#fff4cc"]].forEach(([rx, ry, tilt, spd, col], i) => {
        ctx.strokeStyle = i === 1 ? "rgba(156,220,255,0.72)" : "rgba(240,204,108,0.82)";
        ctx.lineWidth = i === 0 ? 1.8 : 1.3;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, tilt + Math.sin(t * 0.25 + i) * 0.08, 0, 6.2832); ctx.stroke();
        const a = t * spd + i * 2.1, px = Math.cos(a) * rx, py = Math.sin(a) * ry;
        const rot = tilt + Math.sin(t * 0.25 + i) * 0.08;
        const fx = px * Math.cos(rot) - py * Math.sin(rot), fy = px * Math.sin(rot) + py * Math.cos(rot);
        el(ctx, col, fx, fy, 2.6, 2.6);
      });
      ctx.restore();
      drawGlow(ctx, cx, cy, 56 + p * 8, "148,214,255", 0.20 + 0.08 * p);
      drawGlow(ctx, cx, cy, 28, "255,228,142", 0.14 + 0.06 * p);
    }
    // Halos doux des vitraux Nord (intérieur strict)
    [7, 10, 11, 14].forEach((vc, i) => {
      drawGlow(ctx, (vc + 0.5) * T - camX, 2.5 * T - camY, 34, i & 1 ? "255,226,142" : "138,214,255", 0.14 + 0.06 * osc(t, 2.1, i));
    });
  }

  EXT.drawNpc = drawObsNpc;
  EXT.drawGroundTile = (ctx, sx, sy, r, c, tile, nb, rc, th) => {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    void nb;
    if (th === "sanctuaire_observatoire") return drawObsGround(ctx, sx, sy, r, c, tile, rc, s);
    if (th === "sanctuaire_coeur") return drawCoeurGround(ctx, sx, sy, r, c, tile, t);
    return false;
  };
  EXT.drawWallTile = (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) => {
    if (th === "sanctuaire_observatoire") return drawObsWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, s);
    if (th === "sanctuaire_coeur") return drawCoeurWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW);
    return false;
  };
  EXT.drawGroundDecal = (ctx, sx, sy, r, c, tile, rc, th) => {
    const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
    void tile;
    if (th === "sanctuaire_observatoire" && lm) {
      if (Array.isArray(lm.bookshelves)) {
        for (let i = 0; i < lm.bookshelves.length; i++) if (inRect(c, r, lm.bookshelves[i])) drawBookshelfTile(ctx, sx, sy, lm.bookshelves[i], c, r, t);
      }
      if (Array.isArray(lm.tables)) {
        for (let i = 0; i < lm.tables.length; i++) if (inRect(c, r, lm.tables[i])) drawStudyTable(ctx, sx, sy, lm.tables[i], c, t);
      }
      if (lm.astralSphere) drawAstralSphereBase(ctx, sx, sy, lm.astralSphere, r, c, t);
    } else if (th === "sanctuaire_coeur" && lm) {
      if (hasKey(lm.pillars, c, r)) {
        const p = osc(t, 1.8, c + r);
        el(ctx, "rgba(232,196,104,0.22)", sx + 16, sy + 27, 15, 6);
        fr(ctx, `rgba(255,232,148,${(0.45 + 0.35 * p).toFixed(2)})`, sx + 8, sy - 20, 16, 3);
        drawGlow(ctx, sx + 16, sy - 18, 16, "255,226,136", 0.22 + 0.08 * p);
      }
      if (hasKey(lm.obelisks, c, r)) {
        const p = osc(t, 2.1, c * 0.7 + r);
        el(ctx, "rgba(182,224,255,0.20)", sx + 16, sy + 27, 16, 7);
        star4(ctx, sx + 16, sy - 20, 3.8 + p * 1.4, "#fffbe0");
        drawGlow(ctx, sx + 16, sy - 18, 22, "255,222,126", 0.26 + 0.10 * p);
      }
      if (hasKey(lm.braziers, c, r)) {
        const p = osc(t, 4.6, c + r * 0.5);
        el(ctx, "rgba(232,196,104,0.30)", sx + 16, sy + 26, 12, 4.5);
        drawGlow(ctx, sx + 16, sy + 5, 22, "255,212,112", 0.26 + 0.10 * p);
      }
    }
  };
  EXT.drawReliefTile = (ctx, sx, sy, r, c, tile, rc, th, ex) => {
    const s = rc && rc.session, t = (rc && rc.t) || 0;
    if (th === "sanctuaire_observatoire") return drawObsRelief(ctx, sx, sy, r, c, tile, t, s);
    if (th === "sanctuaire_coeur") {
      if (tile === T_ALTAR) return drawCoeurAltar(ctx, sx, sy, t, isBossAlive(s, ex));
      if (tile === T_PASSAGE) { if (c === 15) drawChevron(ctx, sx, sy + 2, "S", t, "255,240,180", 0.2); return true; }
    }
    return false;
  };
  EXT.drawAtmosphere = (rc, th) => {
    if (th === "sanctuaire_observatoire") drawObsAtmosphere(rc);
    else if (th === "sanctuaire_coeur") drawCoeurAtmosphere(rc);
  };

  /* 7. EXPORTS & HOOKS WE.SANCTUAIRE_BUILDINGS */
  WE._sanctuaireBldgHelpers = {
    VERSION: "V8.0-v79d", EXT, inRect, fr, el, star4, drawChevron, drawBannerCloth, drawSanctuaireNpc,
    getObservatoryCanvas, drawObservatoryWall, drawObservatoryDoorRelief,
    getVaultEntries, findVault, drawVaultArchWall, drawVaultPassage,
    getSolarGate, drawSolarGateWall, drawSolarGatePassage, drawSolarGateFlankBrazier,
    drawObsWall, drawObsGround, drawBookshelfTile, drawStudyTable, drawAstralSphereBase, drawObsNpc, drawObsRelief,
    drawCoeurWall, drawCoeurGround, drawCoeurAltar, drawCoeurAtmosphere, drawObsAtmosphere
  };
  WE.SANCTUAIRE_BUILDINGS = {
    VERSION: "V8.0-v79d",
    drawGroundTile: (ctx, sx, sy, r, c, tile, nb, rc, th) => Boolean(EXT.drawGroundTile && EXT.drawGroundTile(ctx, sx, sy, r, c, tile, nb, rc, th)),
    drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th) {
      const s = rc && rc.session, t = (rc && rc.t) || 0, lm = s && s.landmarks;
      if (EXT.drawGroundDecal) EXT.drawGroundDecal(ctx, sx, sy, r, c, tile, rc, th);
      if (th === "sanctuaire_vestibule") drawSolarGateFlankBrazier(ctx, sx, sy, r, c, t, s);
      if (lm && Array.isArray(lm.npcSpots)) {
        for (let i = 0; i < lm.npcSpots.length; i++) {
          if (lm.npcSpots[i].x === c && lm.npcSpots[i].y === r) drawSanctuaireNpc(ctx, sx, sy, lm.npcSpots[i], t);
        }
      }
      return false;
    },
    drawWallTile: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) =>
      Boolean((EXT.drawWallTile && EXT.drawWallTile(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)) ||
        drawObservatoryWall(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) ||
        drawSolarGateWall(ctx, sx, sy, r, c, t, s) ||
        drawVaultArchWall(ctx, sx, sy, r, c, t, th, s)),
    drawWallCanopy: (ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s) =>
      Boolean(EXT.drawWallCanopy && EXT.drawWallCanopy(ctx, sx, sy, r, c, t, nW, sW, wW, eW, th, s)),
    drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex) {
      const s = rc && rc.session, t = (rc && rc.t) || 0;
      if (EXT.drawReliefTile && EXT.drawReliefTile(ctx, sx, sy, r, c, tile, rc, th, ex)) return true;
      if (tile === T_PASSAGE) {
        return (th === "sanctuaire_colonnes" && drawObservatoryDoorRelief(ctx, sx, sy, r, c, t, s)) ||
          (th === "sanctuaire_vestibule" && drawSolarGatePassage(ctx, sx, sy, r, c, t, s)) ||
          drawVaultPassage(ctx, sx, sy, r, c, t, th, s);
      }
      return false;
    },
    drawAtmosphere: drawBuildingsAtmosphere
  };
})();
